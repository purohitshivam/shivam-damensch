import type { GarmentId, InterestId } from '../data/portfolio';
import {
  GARMENT_NODES,
  NIGHT_ENV_CONFIG,
  NIGHT_PROP_NODES,
  PROP_CONFIG,
  RACK_CONFIG,
  STAGE_H,
  STAGE_W,
  getGarmentHeightNorm,
  getPropHeightNorm,
  type GarmentSceneNode,
} from './config';
import { evaluateRopePoint, type WindSample } from './wind';

const MESH_VS = `
  precision highp float;
  attribute vec2 a_uv;

  uniform vec4 u_rect;       // x, y, w, h in normalized stage [0..1]
  uniform float u_time;
  uniform float u_wind;
  uniform float u_gust;
  uniform float u_stiffness;
  uniform float u_flutter;
  uniform float u_phase;
  // 0=garment, 1=palm, 2=bougainvillea, 4=rigid, 5=scarf-chair, 6=postcards-prop, 7=screen-cloth, 8=vinyl-console
  uniform float u_mode;
  uniform float u_hover;     // 0..1 smooth hover state
  uniform float u_anchorY;   // for palm (pot/trunk pin)
  uniform vec2 u_pegX;       // left/right peg normalized u
  uniform float u_pegGripY;  // normalized v where rope grips peg
  uniform vec2 u_pegDeltaY;  // dynamic delta y (in stage norm) at left & right pegs
  uniform vec2 u_parallax;   // stage-norm parallax offset
  uniform vec4 u_shadow;     // (isShadow, offsetX, offsetY, shearX)
  uniform float u_scale;     // uniform scale around pivot
  uniform float u_uvScaleY;  // clip/unfold vertical UV [0..1] for retractable screen

  varying vec2 v_uv;
  varying float v_shade;
  varying float v_sunRim;

  void main() {
    v_uv = vec2(a_uv.x, a_uv.y * u_uvScaleY);
    v_shade = 0.0;
    v_sunRim = (1.0 - a_uv.x) * 0.5 + 0.25;

    vec2 uv = a_uv;
    vec2 localOffset = vec2(0.0);

    bool isNightProp = (u_mode > 4.5 && u_mode < 6.5) || u_mode > 7.5;
    float hoverScale = 1.0 + u_hover * (u_mode < 0.5 ? 0.042 : (isNightProp ? 0.024 : 0.0));
    float totalScale = u_scale * hoverScale;
    vec2 pivot = u_mode < 0.5 ? vec2(0.5, u_pegGripY) : (isNightProp ? vec2(0.5, 0.92) : (u_mode > 6.5 && u_mode < 7.5 ? vec2(0.5, 0.0) : vec2(0.5, 0.5)));
    vec2 scaledUv = pivot + (uv - pivot) * totalScale;

    if (u_mode < 0.5) {
      // ===== GARMENT: 2.5D top-pinned cloth mesh =====
      float t = u_time;
      float invStiff = 1.0 / max(0.45, u_stiffness);

      float pegSpan = max(0.05, u_pegX.y - u_pegX.x);
      float pegT = clamp((uv.x - u_pegX.x) / pegSpan, 0.0, 1.0);
      float ropeDy = mix(u_pegDeltaY.x, u_pegDeltaY.y, pegT);

      float vBelow = max(0.0, (uv.y - u_pegGripY) / max(0.1, 1.0 - u_pegGripY));
      float dLeft = abs(uv.x - u_pegX.x);
      float dRight = abs(uv.x - u_pegX.y);
      float nearPeg = 1.0 - smoothstep(0.0, 0.14, min(dLeft, dRight));
      float pegLock = nearPeg * (1.0 - smoothstep(0.0, 0.09, vBelow));
      float bend = pow(vBelow, 1.48) * (1.0 - pegLock);
      float hemWeight = pow(vBelow, 2.35);

      float sway = (u_wind * 0.022 + sin(t * 1.15 * invStiff + u_phase) * 0.009) * invStiff;
      float wavePhase1 = uv.y * 5.2 - t * (2.35 + u_gust * 1.1) * invStiff + uv.x * 2.1 + u_phase;
      float wavePhase2 = uv.x * 6.8 - t * 3.4 * invStiff - uv.y * 3.0 + u_phase * 1.7;
      float w1 = sin(wavePhase1);
      float w2 = sin(wavePhase2);
      float dw1 = cos(wavePhase1);

      float gustBoost = 1.0 + u_gust * 0.95;
      float dx = (sway * bend) + (w1 * 0.0075 * bend + w2 * 0.0038 * hemWeight) * u_flutter * gustBoost;
      float dy = ropeDy + (-abs(sway) * 0.18 * bend + w1 * 0.0024 * hemWeight * u_flutter * gustBoost);
      dy -= u_hover * 0.0065 * (1.0 - u_shadow.x);
      dx += (uv.x - 0.5) * (w2 * 0.012 * hemWeight * u_flutter * gustBoost);

      localOffset = vec2(dx, dy);
      v_shade = (dw1 * 0.55 + w2 * 0.3) * bend * (0.045 + u_gust * 0.045) * u_flutter;
    } else if (u_mode < 1.5) {
      // ===== PALM: pot & soil firmly pinned; fronds sway & tips flutter =====
      float t = u_time;
      float abovePot = clamp((u_anchorY - uv.y) / max(0.1, u_anchorY), 0.0, 1.0);
      float heightFactor = pow(abovePot, 1.55);
      float dxCenter = uv.x - 0.52;
      float radial = clamp(abs(dxCenter) * 2.1, 0.0, 1.0);
      float tipFactor = heightFactor * (0.38 + 0.85 * pow(radial, 1.25));

      float frondAnglePhase = dxCenter * 7.5 + uv.y * 4.2 + u_phase;
      float mainSway = (u_wind * 0.014 + sin(t * 0.92 + frondAnglePhase * 0.35) * 0.0065) * (1.0 + u_gust * 0.7);
      float tipFlutter = sin(t * 2.65 + frondAnglePhase) * 0.0042 * radial * (0.55 + u_gust * 0.9);
      float tipBob = cos(t * 2.15 + frondAnglePhase) * 0.0028 * tipFactor * (0.55 + u_gust * 0.8);

      localOffset = vec2((mainSway + tipFlutter) * tipFactor, tipBob);
      v_shade = sin(t * 2.2 + frondAnglePhase) * 0.025 * tipFactor;
    } else if (u_mode < 2.5) {
      // ===== BOUGAINVILLEA: anchored on right wall edge, cascading branches oscillate =====
      float t = u_time;
      float fromWall = clamp((0.92 - uv.x) / 0.92, 0.0, 1.0);
      float reach = pow(fromWall, 1.45);
      float branchPhase = uv.y * 8.0 - uv.x * 3.5 + u_phase;
      float swayX = (u_wind * 0.008 + sin(t * 1.1 + branchPhase) * 0.0055) * reach * (1.0 + u_gust * 0.65);
      float swayY = cos(t * 1.45 + branchPhase) * 0.0048 * reach * (0.65 + u_gust * 0.7);
      localOffset = vec2(swayX, swayY);
      v_shade = sin(t * 1.4 + branchPhase) * 0.02 * reach;
    } else if (u_mode > 4.5 && u_mode < 5.5) {
      // ===== SCARF-DRAPED CHAIR: chair & football stay grounded; draped red scarf fringe sways =====
      float t = u_time;
      float maskX = smoothstep(0.42, 0.56, uv.x) * smoothstep(0.84, 0.70, uv.x);
      float maskY = smoothstep(0.38, 0.56, uv.y) * smoothstep(0.74, 0.62, uv.y);
      float tail = smoothstep(0.38, 0.68, uv.y);
      float m = maskX * maskY * tail;
      float wave = sin(t * 1.85 + uv.y * 6.0 + uv.x * 3.5 + u_phase);
      float dx = (u_wind * 0.0055 + wave * 0.0032 * (1.0 + u_gust * 0.65)) * m;
      float dy = (-u_hover * 0.009 + cos(t * 1.6 + uv.x * 4.0) * 0.0014) * m;
      localOffset = vec2(dx, dy);
      v_shade = wave * 0.04 * m;
    } else if (u_mode > 5.5 && u_mode < 6.5) {
      // ===== POSTCARDS / PRINTS PROP: body rigid, subtle paper corner flutter =====
      float t = u_time;
      float paperMask = smoothstep(0.56, 0.14, uv.y) * smoothstep(0.14, 0.32, uv.x) * smoothstep(0.88, 0.68, uv.x);
      float flutter = sin(t * 2.2 + uv.x * 9.0 + u_phase) * (0.4 + u_gust * 0.9);
      float dy = (-0.0016 * abs(flutter) - u_hover * 0.006 * smoothstep(0.45, 0.15, uv.y)) * paperMask;
      localOffset = vec2(flutter * 0.0008 * paperMask, dy);
    } else if (u_mode > 6.5 && u_mode < 7.5) {
      // ===== PROJECTOR SCREEN CLOTH: top pinned to roller, very gentle anchored ripple =====
      float t = u_time;
      float hang = sin(uv.y * 3.14159) * 0.65 + pow(uv.y, 1.8) * 0.35;
      float wave = sin(t * 1.35 + uv.x * 3.8 + uv.y * 2.4 + u_phase);
      float dx = (u_wind * 0.002 + wave * 0.0012 * (1.0 + u_gust * 0.45)) * hang;
      localOffset = vec2(dx, 0.0);
      v_shade = wave * 0.015 * hang;
    }

    vec2 stagePos = u_rect.xy + scaledUv * u_rect.zw + vec2(localOffset.x * u_rect.z * 6.5, localOffset.y) + u_parallax;

    if (u_shadow.x > 0.5) {
      float drop = uv.y;
      stagePos.x += u_shadow.y + drop * u_shadow.w;
      stagePos.y += u_shadow.z;
    }

    vec2 clip = vec2(stagePos.x * 2.0 - 1.0, 1.0 - stagePos.y * 2.0);
    gl_Position = vec4(clip, 0.0, 1.0);
  }
`;

const MESH_FS = `
  precision highp float;
  uniform sampler2D u_tex;
  uniform float u_opacity;
  uniform float u_dim;
  uniform float u_hover;
  uniform float u_mode;
  uniform float u_time;
  uniform vec4 u_shadow; // x = isShadow
  uniform vec3 u_warmth; // ambient color grade

  varying vec2 v_uv;
  varying float v_shade;
  varying float v_sunRim;

  void main() {
    vec4 tex = texture2D(u_tex, v_uv);
    float a = tex.a * u_opacity;
    if (a < 0.004) discard;

    if (u_shadow.x > 0.5) {
      vec3 sc = vec3(0.20, 0.12, 0.07);
      gl_FragColor = vec4(sc * a, a);
      return;
    }

    vec3 rgb = tex.rgb / max(tex.a, 0.004);
    rgb *= u_warmth;

    if (u_mode < 3.5 || u_mode > 4.5) {
      float light = 1.0 + v_shade + (v_sunRim - 0.5) * (u_mode < 3.5 ? 0.065 : 0.03) + u_hover * 0.06;
      rgb *= light;
    }

    // Subtle rotating specular glint across the vinyl turntable platter when hovered (mode 8)
    if (u_mode > 7.5 && u_hover > 0.02) {
      vec2 platter = (v_uv - vec2(0.56, 0.43)) / vec2(0.16, 0.055);
      float r = length(platter);
      if (r < 1.0 && r > 0.18) {
        float ang = atan(platter.y, platter.x) + u_time * 2.2;
        float glint = pow(max(0.0, cos(ang * 2.0)), 6.0) * (1.0 - r) * u_hover * 0.32;
        rgb += vec3(0.95, 0.80, 0.56) * glint;
      }
    }

    rgb *= (1.0 - u_dim * 0.24);
    rgb = clamp(rgb, 0.0, 1.0);
    gl_FragColor = vec4(rgb * a, a);
  }
`;

const SHAPE_VS = `
  precision highp float;
  attribute vec2 a_pos; // stage norm [0..1]
  attribute vec2 a_uv;  // local uv
  varying vec2 v_uv;
  void main() {
    v_uv = a_uv;
    vec2 clip = vec2(a_pos.x * 2.0 - 1.0, 1.0 - a_pos.y * 2.0);
    gl_Position = vec4(clip, 0.0, 1.0);
  }
`;

const SHAPE_FS = `
  precision highp float;
  uniform vec4 u_color;
  // 0 = radial shadow, 1 = twine rope, 2 = soft glow/bulb, 3 = dark festoon wire, 4 = projector beam, 5 = woven jute rug
  uniform float u_kind;
  varying vec2 v_uv;
  void main() {
    if (u_kind < 0.5) {
      float r = length(v_uv);
      float a = smoothstep(1.0, 0.08, r);
      a = a * a * u_color.a;
      if (a < 0.003) discard;
      gl_FragColor = vec4(u_color.rgb * a, a);
    } else if (u_kind < 1.5) {
      float across = v_uv.y;
      float edge = smoothstep(0.0, 0.18, across) * smoothstep(1.0, 0.82, across);
      float twist = 0.92 + 0.08 * sin(v_uv.x * 160.0);
      vec3 col = mix(vec3(0.84, 0.74, 0.58), vec3(0.46, 0.36, 0.25), across) * twist;
      float a = edge * u_color.a;
      if (a < 0.003) discard;
      gl_FragColor = vec4(col * a, a);
    } else if (u_kind < 2.5) {
      // Warm soft radial light halo
      float r = length(v_uv);
      float core = smoothstep(0.42, 0.0, r);
      float halo = pow(smoothstep(1.0, 0.0, r), 2.4);
      float a = (halo * 0.72 + core * 0.55) * u_color.a;
      if (a < 0.002) discard;
      vec3 col = mix(u_color.rgb, vec3(1.0, 0.97, 0.88), core * 0.85);
      gl_FragColor = vec4(col * a, a);
    } else if (u_kind < 3.5) {
      float edge = smoothstep(0.0, 0.25, v_uv.y) * smoothstep(1.0, 0.75, v_uv.y);
      float a = edge * u_color.a;
      if (a < 0.003) discard;
      gl_FragColor = vec4(u_color.rgb * a, a);
    } else if (u_kind < 4.5) {
      // Soft trapezoidal projector light beam (v_uv.x: 0..1 across width, v_uv.y: 0=lens, 1=screen)
      float side = smoothstep(0.0, 0.28, v_uv.x) * smoothstep(1.0, 0.72, v_uv.x);
      float len = smoothstep(0.0, 0.12, v_uv.y) * smoothstep(1.0, 0.18, v_uv.y);
      float a = side * len * u_color.a;
      if (a < 0.002) discard;
      gl_FragColor = vec4(u_color.rgb * a, a);
    } else {
      // Subtle perspective woven jute rug
      float edgeX = smoothstep(0.0, 0.045, v_uv.x) * smoothstep(1.0, 0.955, v_uv.x);
      float edgeY = smoothstep(0.0, 0.08, v_uv.y) * smoothstep(1.0, 0.92, v_uv.y);
      float weave = 0.91 + 0.05 * sin(v_uv.x * 210.0) * sin(v_uv.y * 85.0) + 0.04 * sin(v_uv.y * 42.0);
      float border = 1.0 - 0.14 * (smoothstep(0.09, 0.05, min(v_uv.x, 1.0 - v_uv.x)) + smoothstep(0.14, 0.08, min(v_uv.y, 1.0 - v_uv.y)));
      // Warm amber pool brighter toward the center snack table
      float centerWarm = smoothstep(0.75, 0.05, length((v_uv - vec2(0.52, 0.42)) * vec2(1.0, 1.4)));
      vec3 base = mix(vec3(0.32, 0.21, 0.13), vec3(0.56, 0.37, 0.21), centerWarm * 0.85);
      vec3 col = base * weave * clamp(border, 0.75, 1.0);
      float a = edgeX * edgeY * u_color.a;
      if (a < 0.003) discard;
      gl_FragColor = vec4(col * a, a);
    }
  }
`;

function compileShader(gl: WebGLRenderingContext, type: number, src: string): WebGLShader {
  const s = gl.createShader(type);
  if (!s) throw new Error('Failed to create shader');
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(s);
    gl.deleteShader(s);
    throw new Error(`Shader compile error: ${info}`);
  }
  return s;
}

function createProgram(gl: WebGLRenderingContext, vsSrc: string, fsSrc: string): WebGLProgram {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
  const p = gl.createProgram();
  if (!p) throw new Error('Failed to create program');
  gl.attachShader(p, vs);
  gl.attachShader(p, fs);
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    const info = gl.getProgramInfoLog(p);
    gl.deleteProgram(p);
    throw new Error(`Program link error: ${info}`);
  }
  return p;
}

function smoothRange(x: number, edge0: number, edge1: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / Math.max(0.0001, edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export interface RenderState {
  wind: WindSample;
  hoveredGarment: GarmentId | null;
  hoveredInterest: InterestId | null;
  hiddenGarment: GarmentId | null;
  entrance: number; // 0..1 eased entrance
  nightProgress: number; // 0 = By Day, 1 = After Hours
  reducedMotion: boolean;
}

export class TerraceWebGLRenderer {
  private gl: WebGLRenderingContext;
  private meshProg: WebGLProgram;
  private shapeProg: WebGLProgram;
  private gridVbo: WebGLBuffer;
  private gridIbo: WebGLBuffer;
  private gridIndexCount: number;
  private shapeVbo: WebGLBuffer;
  private textures = new Map<string, WebGLTexture>();
  private loadingPromises = new Map<string, Promise<void>>();
  private hoverValues = new Map<string, number>();
  private disposed = false;

  private uMesh: Record<string, WebGLUniformLocation | null> = {};
  private aMeshUv = 0;
  private uShape: Record<string, WebGLUniformLocation | null> = {};
  private aShapePos = 0;
  private aShapeUv = 0;

  constructor(canvas: HTMLCanvasElement, onContextLost: () => void) {
    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: true,
      premultipliedAlpha: true,
      powerPreference: 'default',
    });
    if (!gl) {
      throw new Error('WebGL unavailable');
    }
    this.gl = gl;

    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      onContextLost();
    });

    this.meshProg = createProgram(gl, MESH_VS, MESH_FS);
    this.shapeProg = createProgram(gl, SHAPE_VS, SHAPE_FS);

    this.aMeshUv = gl.getAttribLocation(this.meshProg, 'a_uv');
    const meshUniformNames = [
      'u_rect', 'u_time', 'u_wind', 'u_gust', 'u_stiffness', 'u_flutter', 'u_phase',
      'u_mode', 'u_hover', 'u_anchorY', 'u_pegX', 'u_pegGripY', 'u_pegDeltaY',
      'u_parallax', 'u_shadow', 'u_scale', 'u_uvScaleY', 'u_tex', 'u_opacity',
      'u_dim', 'u_warmth',
    ];
    for (const name of meshUniformNames) {
      this.uMesh[name] = gl.getUniformLocation(this.meshProg, name);
    }

    this.aShapePos = gl.getAttribLocation(this.shapeProg, 'a_pos');
    this.aShapeUv = gl.getAttribLocation(this.shapeProg, 'a_uv');
    this.uShape.u_color = gl.getUniformLocation(this.shapeProg, 'u_color');
    this.uShape.u_kind = gl.getUniformLocation(this.shapeProg, 'u_kind');

    const cols = 26;
    const rows = 26;
    const verts: number[] = [];
    const indices: number[] = [];
    for (let r = 0; r <= rows; r++) {
      for (let c = 0; c <= cols; c++) {
        verts.push(c / cols, r / rows);
      }
    }
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const i0 = r * (cols + 1) + c;
        const i1 = i0 + 1;
        const i2 = i0 + (cols + 1);
        const i3 = i2 + 1;
        indices.push(i0, i2, i1, i1, i2, i3);
      }
    }
    const vbo = gl.createBuffer();
    const ibo = gl.createBuffer();
    const svbo = gl.createBuffer();
    if (!vbo || !ibo || !svbo) throw new Error('Failed to create WebGL buffers');
    this.gridVbo = vbo;
    this.gridIbo = ibo;
    this.shapeVbo = svbo;
    this.gridIndexCount = indices.length;

    gl.bindBuffer(gl.ARRAY_BUFFER, this.gridVbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.gridIbo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0.92, 0.85, 0.74, 1.0);
  }

  public async loadDayAssets(onPlateReady?: () => void): Promise<void> {
    await this.loadTexture('/assets/terrace-plate.webp');
    if (this.disposed) return;
    onPlateReady?.();

    const urls = [
      PROP_CONFIG.palm.src,
      PROP_CONFIG.bougainvillea.src,
      PROP_CONFIG.basket.src,
      '/assets/prop-rack-left.webp',
      '/assets/prop-rack-bar.webp',
      '/assets/prop-rack-right.webp',
      ...GARMENT_NODES.map((g) => g.src),
    ];
    await Promise.all(urls.map((u) => this.loadTexture(u)));
  }

  public async loadNightAssets(): Promise<void> {
    const urls = [
      '/assets/night/terrace-plate.webp',
      NIGHT_ENV_CONFIG.palm.src,
      NIGHT_ENV_CONFIG.bougainvillea.src,
      NIGHT_ENV_CONFIG.screen.rollerSrc,
      NIGHT_ENV_CONFIG.screen.clothSrc,
      ...NIGHT_PROP_NODES.map((n) => n.src),
    ];
    await Promise.all(urls.map((u) => this.loadTexture(u).catch(() => undefined)));
  }

  private loadTexture(url: string): Promise<void> {
    if (this.textures.has(url)) return Promise.resolve();
    const existing = this.loadingPromises.get(url);
    if (existing) return existing;

    const promise = new Promise<void>((resolve, reject) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        if (this.disposed) {
          resolve();
          return;
        }
        const gl = this.gl;
        const tex = gl.createTexture();
        if (!tex) {
          resolve();
          return;
        }
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 1);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        this.textures.set(url, tex);
        resolve();
      };
      img.onerror = () => reject(new Error(`Failed to load ${url}`));
      img.src = url;
    });
    this.loadingPromises.set(url, promise);
    return promise;
  }

  public resize(cssWidth: number, cssHeight: number): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(cssWidth * dpr));
    const h = Math.max(1, Math.round(cssHeight * dpr));
    const canvas = this.gl.canvas as HTMLCanvasElement;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      this.gl.viewport(0, 0, w, h);
    }
  }

  private smoothHover(key: string, target: boolean, dt: number): number {
    const cur = this.hoverValues.get(key) ?? 0;
    const goal = target ? 1 : 0;
    const next = cur + (goal - cur) * (1 - Math.exp(-8.5 * Math.min(0.05, dt)));
    this.hoverValues.set(key, next);
    return next;
  }

  private drawMesh(opts: {
    texUrl: string;
    x: number;
    y: number;
    w: number;
    h: number;
    mode: number;
    wind: WindSample;
    stiffness?: number;
    flutter?: number;
    phase?: number;
    hover?: number;
    anchorY?: number;
    pegX?: [number, number];
    pegGripY?: number;
    pegDeltaY?: [number, number];
    parallax?: [number, number];
    shadow?: [number, number, number, number];
    opacity?: number;
    dim?: number;
    warmth?: [number, number, number];
    scale?: number;
    uvScaleY?: number;
  }): void {
    if ((opts.opacity ?? 1) <= 0.004) return;
    const tex = this.textures.get(opts.texUrl);
    if (!tex) return;
    const gl = this.gl;

    gl.useProgram(this.meshProg);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.gridVbo);
    gl.enableVertexAttribArray(this.aMeshUv);
    gl.vertexAttribPointer(this.aMeshUv, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.gridIbo);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.uniform1i(this.uMesh.u_tex, 0);
    gl.uniform4f(this.uMesh.u_rect, opts.x, opts.y, opts.w, opts.h);
    gl.uniform1f(this.uMesh.u_time, opts.wind.time);
    gl.uniform1f(this.uMesh.u_wind, opts.wind.wind);
    gl.uniform1f(this.uMesh.u_gust, opts.wind.gust);
    gl.uniform1f(this.uMesh.u_stiffness, opts.stiffness ?? 1.0);
    gl.uniform1f(this.uMesh.u_flutter, opts.flutter ?? 1.0);
    gl.uniform1f(this.uMesh.u_phase, opts.phase ?? 0.0);
    gl.uniform1f(this.uMesh.u_mode, opts.mode);
    gl.uniform1f(this.uMesh.u_hover, opts.hover ?? 0.0);
    gl.uniform1f(this.uMesh.u_anchorY, opts.anchorY ?? 0.7);
    gl.uniform2f(this.uMesh.u_pegX, opts.pegX?.[0] ?? 0.2, opts.pegX?.[1] ?? 0.8);
    gl.uniform1f(this.uMesh.u_pegGripY, opts.pegGripY ?? 0.08);
    gl.uniform2f(this.uMesh.u_pegDeltaY, opts.pegDeltaY?.[0] ?? 0, opts.pegDeltaY?.[1] ?? 0);
    gl.uniform2f(this.uMesh.u_parallax, opts.parallax?.[0] ?? 0, opts.parallax?.[1] ?? 0);
    gl.uniform4f(
      this.uMesh.u_shadow,
      opts.shadow?.[0] ?? 0,
      opts.shadow?.[1] ?? 0,
      opts.shadow?.[2] ?? 0,
      opts.shadow?.[3] ?? 0,
    );
    gl.uniform1f(this.uMesh.u_opacity, opts.opacity ?? 1.0);
    gl.uniform1f(this.uMesh.u_dim, opts.dim ?? 0.0);
    gl.uniform3f(this.uMesh.u_warmth, opts.warmth?.[0] ?? 1.03, opts.warmth?.[1] ?? 0.99, opts.warmth?.[2] ?? 0.93);
    gl.uniform1f(this.uMesh.u_scale, opts.scale ?? 1.0);
    gl.uniform1f(this.uMesh.u_uvScaleY, opts.uvScaleY ?? 1.0);

    gl.drawElements(gl.TRIANGLES, this.gridIndexCount, gl.UNSIGNED_SHORT, 0);
  }

  private drawShapeQuad(
    verts: Float32Array,
    color: [number, number, number, number],
    kind: number,
    additive = false,
  ): void {
    if (color[3] <= 0.002) return;
    const gl = this.gl;
    if (additive) gl.blendFunc(gl.ONE, gl.ONE);
    gl.useProgram(this.shapeProg);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.shapeVbo);
    gl.bufferData(gl.ARRAY_BUFFER, verts, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(this.aShapePos);
    gl.vertexAttribPointer(this.aShapePos, 2, gl.FLOAT, false, 16, 0);
    gl.enableVertexAttribArray(this.aShapeUv);
    gl.vertexAttribPointer(this.aShapeUv, 2, gl.FLOAT, false, 16, 8);
    gl.uniform4f(this.uShape.u_color, color[0], color[1], color[2], color[3]);
    gl.uniform1f(this.uShape.u_kind, kind);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, verts.length / 4);
    if (additive) gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }

  private drawEllipse(
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    color: [number, number, number, number],
    kind: number,
    px = 0,
    py = 0,
    additive = false,
  ): void {
    if (color[3] <= 0.002) return;
    const x0 = cx - rx + px;
    const x1 = cx + rx + px;
    const y0 = cy - ry + py;
    const y1 = cy + ry + py;
    this.drawShapeQuad(new Float32Array([x0, y0, -1, -1, x0, y1, -1, 1, x1, y0, 1, -1, x1, y1, 1, 1]), color, kind, additive);
  }

  private drawCatenary(
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    sag: number,
    halfThick: number,
    wind: WindSample,
    px: number,
    py: number,
    color: [number, number, number, number],
    kind: number,
  ): void {
    if (color[3] <= 0.002) return;
    const segs = 50;
    const verts = new Float32Array((segs + 1) * 2 * 4);
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const pt = evaluateRopePoint(t, x0, y0, x1, y1, sag, wind.ropeSway, wind.time);
      const base = i * 8;
      verts[base + 0] = pt.x + px;
      verts[base + 1] = pt.y + py - halfThick;
      verts[base + 2] = t;
      verts[base + 3] = 0;
      verts[base + 4] = pt.x + px;
      verts[base + 5] = pt.y + py + halfThick;
      verts[base + 6] = t;
      verts[base + 7] = 1;
    }
    this.drawShapeQuad(verts, color, kind);
  }

  public render(state: RenderState, dt: number): void {
    const gl = this.gl;
    const { wind, hoveredGarment, hoveredInterest, hiddenGarment, entrance, nightProgress, reducedMotion } = state;
    const p = Math.max(0, Math.min(1, nightProgress));

    // Choreographed reversible day <-> night curves
    const skyMix = smoothRange(p, 0.0, 0.48);
    const dayOut = 1 - smoothRange(p, 0.14, 0.46);
    const basketOut = 1 - smoothRange(p, 0.18, 0.44);
    const rugIn = smoothRange(p, 0.28, 0.62);
    const screenRollerIn = smoothRange(p, 0.36, 0.56);
    const screenUnfold = smoothRange(p, 0.44, 0.80);
    const lightsIn = smoothRange(p, 0.44, 0.86);
    const propsIn = smoothRange(p, 0.36, 0.80);

    // Clear color interpolates from exact Soft Ivory (#F5F1EC) to Black (#000000)
    gl.clearColor(lerp(0.961, 0.0, skyMix), lerp(0.945, 0.0, skyMix), lerp(0.925, 0.0, skyMix), 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    const driftScale = entrance;
    const bgPx = -wind.pointerX * 0.004 * driftScale;
    const bgPy = -wind.pointerY * 0.0022 * driftScale;
    const midPx = wind.pointerX * 0.003 * driftScale;
    const midPy = wind.pointerY * 0.0016 * driftScale;
    const rackPx = wind.pointerX * 0.0055 * driftScale;
    const rackPy = wind.pointerY * 0.0022 * driftScale;
    const fgPx = wind.pointerX * 0.012 * driftScale;
    const fgPy = wind.pointerY * 0.005 * driftScale;

    const moviesHov = this.smoothHover('int-movies', hoveredInterest === 'movies', dt);
    const unitedHov = this.smoothHover('int-united', hoveredInterest === 'united', dt);
    const cinemaDim = moviesHov * 0.72;

    // 1. Registered terrace background plates (day -> night crossfade)
    if (1 - skyMix > 0.004) {
      this.drawMesh({
        texUrl: '/assets/terrace-plate.webp',
        x: -0.012,
        y: -0.012,
        w: 1.024,
        h: 1.024,
        mode: 4,
        wind,
        parallax: [bgPx, bgPy],
        warmth: [1, 1, 1],
        opacity: 1,
      });
    }
    if (skyMix > 0.004) {
      this.drawMesh({
        texUrl: '/assets/night/terrace-plate.webp',
        x: -0.012,
        y: -0.012,
        w: 1.024,
        h: 1.024,
        mode: 4,
        wind,
        parallax: [bgPx, bgPy],
        warmth: [1, 1, 1],
        opacity: skyMix,
        dim: cinemaDim * 0.65,
      });
    }

    // 2. Night ambient woven jute rug & warm floor light pools
    if (rugIn > 0.004) {
      const rugVerts = new Float32Array([
        0.375 + rackPx, 0.785 + rackPy, 0, 0, // back-left
        0.255 + rackPx, 0.935 + rackPy, 0, 1, // front-left
        0.925 + rackPx, 0.790 + rackPy, 1, 0, // back-right
        0.992 + rackPx, 0.960 + rackPy, 1, 1, // front-right
      ]);
      // Soft drop shadow beneath rug edge
      this.drawEllipse(0.64, 0.895, 0.36, 0.075, [0.06, 0.03, 0.02, 0.38 * rugIn], 0, rackPx, rackPy);
      this.drawShapeQuad(rugVerts, [1, 1, 1, 0.88 * rugIn], 5);

      // Subtle warm amber bounce light on teak floor & palm corner
      const lanternFlicker = reducedMotion ? 1 : 0.96 + 0.04 * Math.sin(wind.time * 2.1 + 0.7);
      this.drawEllipse(0.58, 0.82, 0.24, 0.11, [0.85, 0.56, 0.24, 0.14 * rugIn * lanternFlicker], 2, rackPx, rackPy, true);
      if (unitedHov > 0.02) {
        // Gentle warm ambient glow when hovering the Red Corner (keeps scarf natural red, no extra UI red glow)
        this.drawEllipse(0.87, 0.78, 0.15, 0.18, [0.98, 0.56, 0.2, 0.2 * unitedHov * rugIn], 2, rackPx, rackPy, true);
      }
    }

    // 3. Potted Areca Palm (day -> night crossfade, exact grounded pot coordinates)
    const dayPalm = PROP_CONFIG.palm;
    const dayPalmH = getPropHeightNorm(dayPalm.w, dayPalm.aspect);
    const nightPalm = NIGHT_ENV_CONFIG.palm;
    const nightPalmH = getPropHeightNorm(nightPalm.w, nightPalm.aspect);

    // Palm pot grounded contact shadow
    this.drawEllipse(0.724, 0.794, 0.068, 0.022, [0.14, 0.08, 0.04, 0.48 * entrance], 0, midPx, midPy);
    if (1 - skyMix > 0.004) {
      this.drawMesh({
        texUrl: dayPalm.src,
        x: dayPalm.x,
        y: dayPalm.y,
        w: dayPalm.w,
        h: dayPalmH,
        mode: 1,
        wind,
        anchorY: dayPalm.anchorY,
        phase: 0.4,
        parallax: [midPx * 0.6, midPy * 0.6],
        shadow: [1, 0.048, 0.032, 0.038],
        opacity: 0.14 * (1 - skyMix) * entrance,
      });
      this.drawMesh({
        texUrl: dayPalm.src,
        x: dayPalm.x,
        y: dayPalm.y,
        w: dayPalm.w,
        h: dayPalmH,
        mode: 1,
        wind,
        anchorY: dayPalm.anchorY,
        phase: 0.4,
        parallax: [midPx, midPy],
        opacity: (1 - skyMix) * entrance,
        warmth: [1.02, 0.99, 0.94],
      });
    }
    if (skyMix > 0.004) {
      this.drawMesh({
        texUrl: nightPalm.src,
        x: nightPalm.x,
        y: nightPalm.y,
        w: nightPalm.w,
        h: nightPalmH,
        mode: 1,
        wind,
        anchorY: nightPalm.anchorY,
        phase: 0.4,
        parallax: [midPx, midPy],
        opacity: skyMix * entrance,
        warmth: [1.0, 0.96, 0.88],
        dim: cinemaDim * 0.75,
      });
    }

    // 4. Bougainvillea cascading from top-right wall (day -> night crossfade)
    const dayBoug = PROP_CONFIG.bougainvillea;
    const dayBougH = getPropHeightNorm(dayBoug.w, dayBoug.aspect);
    const nightBoug = NIGHT_ENV_CONFIG.bougainvillea;
    const nightBougH = getPropHeightNorm(nightBoug.w, nightBoug.aspect);
    if (1 - skyMix > 0.004) {
      this.drawMesh({
        texUrl: dayBoug.src,
        x: dayBoug.x,
        y: dayBoug.y,
        w: dayBoug.w,
        h: dayBougH,
        mode: 2,
        wind,
        phase: 1.9,
        parallax: [midPx * 0.5, midPy * 0.5],
        shadow: [1, 0.018, 0.028, 0.012],
        opacity: 0.18 * (1 - skyMix) * entrance,
      });
      this.drawMesh({
        texUrl: dayBoug.src,
        x: dayBoug.x,
        y: dayBoug.y,
        w: dayBoug.w,
        h: dayBougH,
        mode: 2,
        wind,
        phase: 1.9,
        parallax: [midPx, midPy],
        opacity: (1 - skyMix) * entrance,
        warmth: [1.03, 0.98, 0.95],
      });
    }
    if (skyMix > 0.004) {
      this.drawMesh({
        texUrl: nightBoug.src,
        x: nightBoug.x,
        y: nightBoug.y,
        w: nightBoug.w,
        h: nightBougH,
        mode: 2,
        wind,
        phase: 1.9,
        parallax: [midPx, midPy],
        opacity: skyMix * entrance,
        warmth: [0.92, 0.80, 0.72],
        dim: cinemaDim * 0.75,
      });
    }

    // 5. Rack feet grounded contact shadows + stationary A-frame rack (exact same coordinates in both modes!)
    const rackH = RACK_CONFIG.bottomY - RACK_CONFIG.topY;
    this.drawEllipse(RACK_CONFIG.leftX + 0.028, RACK_CONFIG.bottomY - 0.004, 0.052, 0.018, [0.15, 0.09, 0.05, 0.45 * entrance], 0, rackPx, rackPy);
    this.drawEllipse(RACK_CONFIG.rightX - 0.028, RACK_CONFIG.bottomY - 0.004, 0.052, 0.018, [0.15, 0.09, 0.05, 0.45 * entrance], 0, rackPx, rackPy);
    if (dayOut > 0.004) {
      this.drawEllipse(0.66, 0.885, 0.29, 0.034, [0.19, 0.11, 0.06, 0.12 * dayOut * entrance], 0, rackPx, rackPy);
    }

    // Day garment wall shadows (fade out with dayOut)
    if (dayOut > 0.004) {
      for (const node of GARMENT_NODES) {
        if (node.id === hiddenGarment || node.centerX < 0.68) continue;
        const layout = this.computeGarmentLayout(node, wind);
        const wallFade = Math.min(1, (node.centerX - 0.66) / 0.14);
        this.drawMesh({
          texUrl: node.src,
          x: layout.x,
          y: layout.y,
          w: node.width,
          h: layout.h,
          mode: 0,
          wind,
          stiffness: node.stiffness,
          flutter: node.flutter,
          phase: node.phase,
          pegX: [node.pegLeftX, node.pegRightX],
          pegGripY: node.pegGripY,
          pegDeltaY: layout.pegDeltaY,
          parallax: [midPx * 0.4, midPy * 0.4],
          shadow: [1, 0.036, 0.055, 0.028],
          opacity: 0.11 * wallFade * dayOut * entrance,
        });
      }
    }

    const rackWarmth: [number, number, number] = [
      lerp(1.02, 0.72, skyMix),
      lerp(0.99, 0.62, skyMix),
      lerp(0.95, 0.56, skyMix),
    ];
    const legW = RACK_CONFIG.legWidthNorm;
    const barH = RACK_CONFIG.barHeightNorm;
    const barX = RACK_CONFIG.leftX + legW * 0.92;
    const barW = RACK_CONFIG.rightX - RACK_CONFIG.leftX - legW * 1.84;

    this.drawMesh({ texUrl: '/assets/prop-rack-bar.webp', x: barX, y: RACK_CONFIG.topY, w: barW, h: barH, mode: 4, wind, parallax: [rackPx, rackPy], opacity: entrance, warmth: rackWarmth, dim: cinemaDim * 0.5 });
    this.drawMesh({ texUrl: '/assets/prop-rack-left.webp', x: RACK_CONFIG.leftX, y: RACK_CONFIG.topY, w: legW, h: rackH, mode: 4, wind, parallax: [rackPx, rackPy], opacity: entrance, warmth: rackWarmth, dim: cinemaDim * 0.5 });
    this.drawMesh({ texUrl: '/assets/prop-rack-right.webp', x: RACK_CONFIG.rightX - legW, y: RACK_CONFIG.topY, w: legW, h: rackH, mode: 4, wind, parallax: [rackPx, rackPy], opacity: entrance, warmth: rackWarmth, dim: cinemaDim * 0.5 });

    // 6. DAY: Animated catenary clothesline rope + 6 garments
    if (dayOut > 0.004) {
      this.drawCatenary(
        RACK_CONFIG.ropeLeft.x,
        RACK_CONFIG.ropeLeft.y,
        RACK_CONFIG.ropeRight.x,
        RACK_CONFIG.ropeRight.y,
        RACK_CONFIG.ropeSag,
        0.00175,
        wind,
        rackPx,
        rackPy,
        [0.72, 0.61, 0.45, 0.92 * dayOut * entrance],
        1,
      );

      const anyHovered = hoveredGarment !== null && p < 0.05;
      const ordered = [...GARMENT_NODES].sort((a, b) => (a.id === hoveredGarment ? 1 : b.id === hoveredGarment ? -1 : 0));
      for (let i = 0; i < ordered.length; i++) {
        const node = ordered[i];
        if (node.id === hiddenGarment) continue;
        const isHov = anyHovered && hoveredGarment === node.id;
        const hovVal = this.smoothHover(node.id, isHov, dt);
        const layout = this.computeGarmentLayout(node, wind);
        const dim = anyHovered && !isHov ? 0.55 : 0;
        const liftOut = (1 - dayOut) * -0.022;

        if (hovVal > 0.02) {
          this.drawMesh({
            texUrl: node.src,
            x: layout.x,
            y: layout.y + liftOut,
            w: node.width,
            h: layout.h,
            mode: 0,
            wind,
            stiffness: node.stiffness,
            flutter: node.flutter,
            phase: node.phase,
            hover: hovVal,
            pegX: [node.pegLeftX, node.pegRightX],
            pegGripY: node.pegGripY,
            pegDeltaY: layout.pegDeltaY,
            parallax: [rackPx, rackPy],
            shadow: [1, 0.006 * hovVal, 0.014 * hovVal, 0.004 * hovVal],
            opacity: 0.22 * hovVal * dayOut * entrance,
          });
        }

        this.drawMesh({
          texUrl: node.src,
          x: layout.x,
          y: layout.y + liftOut,
          w: node.width,
          h: layout.h,
          mode: 0,
          wind,
          stiffness: node.stiffness,
          flutter: node.flutter,
          phase: node.phase,
          hover: hovVal,
          pegX: [node.pegLeftX, node.pegRightX],
          pegGripY: node.pegGripY,
          pegDeltaY: layout.pegDeltaY,
          parallax: [rackPx, rackPy],
          opacity: dayOut * entrance,
          dim,
          warmth: [1.04, 0.99, 0.91],
        });
      }
    }

    // 7. DAY: Purely decorative woven laundry basket (no hover/click/focus interaction!)
    if (basketOut > 0.004) {
      const basket = PROP_CONFIG.basket;
      const basketH = getPropHeightNorm(basket.w, basket.aspect);
      this.drawEllipse(basket.x + basket.w * 0.51, basket.y + basketH * 0.945, basket.w * 0.44, 0.022, [0.19, 0.11, 0.06, 0.46 * basketOut * entrance], 0, rackPx, rackPy);
      this.drawEllipse(basket.x + basket.w * 0.62, basket.y + basketH * 0.96, basket.w * 0.48, 0.024, [0.19, 0.11, 0.06, 0.18 * basketOut * entrance], 0, rackPx, rackPy);
      this.drawMesh({
        texUrl: basket.src,
        x: basket.x,
        y: basket.y + (1 - basketOut) * 0.014,
        w: basket.w,
        h: basketH,
        mode: 4,
        wind,
        parallax: [rackPx, rackPy],
        opacity: basketOut * entrance,
        warmth: [1.03, 0.99, 0.92],
      });
    }

    // 8. NIGHT: Retractable outdoor projector screen (fixed roller + unfurling cloth)
    if (screenRollerIn > 0.004) {
      const scr = NIGHT_ENV_CONFIG.screen;
      const fullH = getPropHeightNorm(scr.w, scr.fullAspect);
      const rollerH = fullH * scr.rollerFrac;
      const clothMaxH = fullH * (1 - scr.rollerFrac);
      const clothH = Math.max(0.002, clothMaxH * screenUnfold);

      if (screenUnfold > 0.01) {
        this.drawMesh({
          texUrl: scr.clothSrc,
          x: scr.x,
          y: scr.y + rollerH * 0.88,
          w: scr.w,
          h: clothH,
          mode: 7,
          wind,
          phase: 1.1,
          parallax: [rackPx, rackPy],
          opacity: Math.min(1, screenUnfold * 2.5) * entrance,
          warmth: [lerp(0.95, 1.04, moviesHov), lerp(0.90, 0.99, moviesHov), lerp(0.84, 0.94, moviesHov)],
          uvScaleY: Math.max(0.05, screenUnfold),
        });
      }
      this.drawMesh({
        texUrl: scr.rollerSrc,
        x: scr.x,
        y: scr.y,
        w: scr.w,
        h: rollerH,
        mode: 4,
        wind,
        parallax: [rackPx, rackPy],
        opacity: screenRollerIn * entrance,
        warmth: [0.95, 0.90, 0.85],
      });
    }

    // 9. NIGHT: Animated sagging festoon string lights along rack top + warm bulbs down both legs
    if (lightsIn > 0.004) {
      const ft = NIGHT_ENV_CONFIG.festoonTop;
      const wireAlpha = smoothRange(lightsIn, 0.0, 0.35);
      this.drawCatenary(ft.left.x, ft.left.y, ft.right.x, ft.right.y, ft.sag, 0.0014, wind, rackPx, rackPy, [0.12, 0.09, 0.07, 0.85 * wireAlpha], 3);

      // Progressive left-to-right bulb warm-up
      for (let i = 0; i < ft.bulbCount; i++) {
        const t = (i + 0.5) / ft.bulbCount;
        const pt = evaluateRopePoint(t, ft.left.x, ft.left.y, ft.right.x, ft.right.y, ft.sag, wind.ropeSway, wind.time);
        const bulbOn = smoothRange(lightsIn, t * 0.52, t * 0.52 + 0.32);
        const shimmer = reducedMotion ? 1 : 0.91 + 0.09 * Math.sin(wind.time * 1.9 + i * 1.43);
        const dimFactor = 1 - cinemaDim * 0.45;
        const intensity = bulbOn * shimmer * dimFactor;
        if (intensity > 0.005) {
          // Outer soft Edison amber halo
          this.drawEllipse(pt.x, pt.y + 0.010, 0.022, 0.038, [0.96, 0.62, 0.18, 0.36 * intensity], 2, rackPx, rackPy, true);
          // Warm golden filament bulb core
          this.drawEllipse(pt.x, pt.y + 0.009, 0.0054, 0.0094, [1.0, 0.78, 0.36, 1.0 * intensity], 2, rackPx, rackPy, true);
        }
      }

      // 4 subtle vertical bulbs along each rack leg
      for (let side = 0; side < 2; side++) {
        for (let j = 0; j < 4; j++) {
          const frac = 0.08 + j * 0.14;
          const bx = side === 0 ? lerp(0.382, 0.369, frac) : lerp(0.946, 0.959, frac);
          const by = RACK_CONFIG.topY + 0.04 + frac * rackH * 0.72;
          const delay = 0.25 + j * 0.1;
          const bulbOn = smoothRange(lightsIn, delay, delay + 0.28);
          const shimmer = reducedMotion ? 1 : 0.92 + 0.08 * Math.sin(wind.time * 1.7 + j * 2.1 + side * 3.0);
          const intensity = bulbOn * shimmer * (1 - cinemaDim * 0.45);
          if (intensity > 0.005) {
            this.drawEllipse(bx, by, 0.017, 0.029, [0.96, 0.62, 0.18, 0.30 * intensity], 2, rackPx, rackPy, true);
            this.drawEllipse(bx, by, 0.0044, 0.0076, [1.0, 0.78, 0.36, 0.98 * intensity], 2, rackPx, rackPy, true);
          }
        }
      }
    }

    // 10. NIGHT: Subtle projector light beam when Movies is hovered (or very faint when fully settled)
    if (screenUnfold > 0.5 && propsIn > 0.4) {
      const beamAlpha = (0.04 + moviesHov * 0.14) * propsIn * screenUnfold;
      const beamVerts = new Float32Array([
        0.718 + rackPx, 0.680 + rackPy, 0, 0, // lens left
        0.625 + rackPx, 0.320 + rackPy, 0, 1, // screen top-left
        0.730 + rackPx, 0.680 + rackPy, 1, 0, // lens right
        0.928 + rackPx, 0.610 + rackPy, 1, 1, // screen bottom-right
      ]);
      this.drawShapeQuad(beamVerts, [0.98, 0.90, 0.76, beamAlpha], 4, true);
    }

    // 11. NIGHT: Six independently selectable personal interest props (back-to-front)
    if (propsIn > 0.004) {
      const anyIntHov = hoveredInterest !== null && p > 0.92;
      const sorted = [...NIGHT_PROP_NODES].sort((a, b) => a.z - b.z);
      for (let i = 0; i < sorted.length; i++) {
        const node = sorted[i];
        const stagger = i * 0.08;
        const alpha = smoothRange(propsIn, stagger * 0.5, stagger * 0.5 + 0.55);
        if (alpha <= 0.004) continue;
        const h = getPropHeightNorm(node.w, node.aspect);
        const slideY = (1 - alpha) * 0.016;
        const isHov = anyIntHov && hoveredInterest === node.id;
        const hovVal = this.smoothHover(`int-prop-${node.id}`, isHov, dt);
        const dim = node.id === 'movies' ? 0 : anyIntHov && !isHov ? 0.38 : cinemaDim * 0.65;

        // Grounded dark warm contact shadow
        this.drawEllipse(
          node.x + node.w * 0.5,
          node.y + h * node.shadowYFrac + slideY,
          node.w * node.shadowRx,
          node.shadowRy,
          [0.05, 0.03, 0.02, 0.56 * alpha],
          0,
          rackPx,
          rackPy,
        );

        const shaderMode =
          node.motion === 'scarf' ? 5 : node.motion === 'postcards' ? 6 : node.motion === 'vinyl' ? 8 : 4;

        this.drawMesh({
          texUrl: node.src,
          x: node.x,
          y: node.y + slideY,
          w: node.w,
          h,
          mode: shaderMode,
          wind,
          phase: i * 1.15,
          hover: hovVal,
          parallax: [rackPx, rackPy],
          opacity: alpha * entrance,
          dim,
          warmth: [1.0, 0.96, 0.91],
        });

        // Subtle warm flickering lantern halo on the Food table
        if (node.motion === 'lantern') {
          const flick = reducedMotion ? 1 : 0.92 + 0.08 * Math.sin(wind.time * 2.6 + 0.5);
          this.drawEllipse(
            node.x + node.w * 0.32,
            node.y + h * 0.36 + slideY,
            0.036,
            0.056,
            [0.98, 0.66, 0.24, (0.22 + hovVal * 0.14) * alpha * flick],
            2,
            rackPx,
            rackPy,
            true,
          );
        }
        // Subtle warm glow on projector lens
        if (node.id === 'movies') {
          this.drawEllipse(
            node.x + node.w * 0.29,
            node.y + h * 0.24 + slideY,
            0.018,
            0.028,
            [1.0, 0.84, 0.54, (0.26 + moviesHov * 0.32) * alpha],
            2,
            rackPx,
            rackPy,
            true,
          );
        }
      }
    }

    // 12. Subtle foreground palm frond peek at far bottom-left (depth framing, pointer-events none)
    const fg = PROP_CONFIG.foregroundPalm;
    const fgH = getPropHeightNorm(fg.w, fg.aspect);
    this.drawMesh({
      texUrl: fg.src,
      x: fg.x,
      y: fg.y,
      w: fg.w,
      h: fgH,
      mode: 1,
      wind,
      anchorY: 0.92,
      phase: 2.7,
      parallax: [fgPx, fgPy],
      opacity: 0.9 * entrance,
      warmth: [lerp(1.0, 0.36, skyMix), lerp(0.96, 0.38, skyMix), lerp(0.9, 0.44, skyMix)],
    });
  }

  private computeGarmentLayout(node: GarmentSceneNode, wind: WindSample) {
    const h = getGarmentHeightNorm(node);
    const x = node.centerX - node.width / 2;
    const { ropeLeft, ropeRight, ropeSag } = RACK_CONFIG;
    const span = ropeRight.x - ropeLeft.x;

    const tLeft = (x + node.width * node.pegLeftX - ropeLeft.x) / span;
    const tRight = (x + node.width * node.pegRightX - ropeLeft.x) / span;
    const tMid = (node.centerX - ropeLeft.x) / span;

    const pLeft = evaluateRopePoint(tLeft, ropeLeft.x, ropeLeft.y, ropeRight.x, ropeRight.y, ropeSag, wind.ropeSway, wind.time);
    const pRight = evaluateRopePoint(tRight, ropeLeft.x, ropeLeft.y, ropeRight.x, ropeRight.y, ropeSag, wind.ropeSway, wind.time);
    const pMid = evaluateRopePoint(tMid, ropeLeft.x, ropeLeft.y, ropeRight.x, ropeRight.y, ropeSag, wind.ropeSway, wind.time);

    const y = pMid.y - node.pegGripY * h;
    const pegDeltaY: [number, number] = [pLeft.y - pMid.y, pRight.y - pMid.y];
    return { x, y, h, pegDeltaY };
  }

  public dispose(): void {
    this.disposed = true;
    const gl = this.gl;
    for (const tex of this.textures.values()) {
      gl.deleteTexture(tex);
    }
    this.textures.clear();
    gl.deleteBuffer(this.gridVbo);
    gl.deleteBuffer(this.gridIbo);
    gl.deleteBuffer(this.shapeVbo);
    gl.deleteProgram(this.meshProg);
    gl.deleteProgram(this.shapeProg);
  }
}

export { STAGE_W, STAGE_H };
