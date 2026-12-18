import type { GarmentId } from '../data/portfolio';
import {
  GARMENT_NODES,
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
  uniform float u_mode;      // 0=garment, 1=palm, 2=bougainvillea, 3=basket, 4=rigid
  uniform float u_hover;     // 0..1 smooth hover state
  uniform float u_anchorY;   // for palm (pot/trunk pin)
  uniform vec2 u_pegX;       // left/right peg normalized u
  uniform float u_pegGripY;  // normalized v where rope grips peg
  uniform vec2 u_pegDeltaY;  // dynamic delta y (in stage norm) at left & right pegs
  uniform vec2 u_parallax;   // stage-norm parallax offset
  uniform vec4 u_shadow;     // (isShadow, offsetX, offsetY, shearX)
  uniform float u_scale;     // uniform scale around center

  varying vec2 v_uv;
  varying float v_shade;
  varying float v_sunRim;

  void main() {
    v_uv = a_uv;
    v_shade = 0.0;
    v_sunRim = (1.0 - a_uv.x) * 0.5 + 0.25;

    vec2 uv = a_uv;
    vec2 localOffset = vec2(0.0);

    // Optional hover scale slightly around top-center for garments, bottom-center for basket
    float hoverScale = 1.0 + u_hover * (u_mode < 0.5 ? 0.042 : (u_mode > 2.5 && u_mode < 3.5 ? 0.032 : 0.0));
    float totalScale = u_scale * hoverScale;
    vec2 pivot = u_mode < 0.5 ? vec2(0.5, u_pegGripY) : (u_mode > 2.5 && u_mode < 3.5 ? vec2(0.5, 0.92) : vec2(0.5, 0.5));
    vec2 scaledUv = pivot + (uv - pivot) * totalScale;

    if (u_mode < 0.5) {
      // ===== GARMENT: 2.5D top-pinned cloth mesh =====
      float t = u_time;
      float invStiff = 1.0 / max(0.45, u_stiffness);

      // Interpolate exact rope height tilt between the two clothespins
      float pegSpan = max(0.05, u_pegX.y - u_pegX.x);
      float pegT = clamp((uv.x - u_pegX.x) / pegSpan, 0.0, 1.0);
      float ropeDy = mix(u_pegDeltaY.x, u_pegDeltaY.y, pegT);

      // Pin weight: 0 at and above peg grip line; smoothly increases downward
      float vBelow = max(0.0, (uv.y - u_pegGripY) / max(0.1, 1.0 - u_pegGripY));
      float dLeft = abs(uv.x - u_pegX.x);
      float dRight = abs(uv.x - u_pegX.y);
      float nearPeg = 1.0 - smoothstep(0.0, 0.14, min(dLeft, dRight));
      // Lock pixels directly inside peg jaws strictly to rope
      float pegLock = nearPeg * (1.0 - smoothstep(0.0, 0.09, vBelow));
      float bend = pow(vBelow, 1.48) * (1.0 - pegLock);
      float hemWeight = pow(vBelow, 2.35);

      // Subtle lateral pendulum drift in prevailing breeze
      float sway = (u_wind * 0.022 + sin(t * 1.15 * invStiff + u_phase) * 0.009) * invStiff;
      // Traveling diagonal cloth wave (gives organic fabric billow & twist)
      float wavePhase1 = uv.y * 5.2 - t * (2.35 + u_gust * 1.1) * invStiff + uv.x * 2.1 + u_phase;
      float wavePhase2 = uv.x * 6.8 - t * 3.4 * invStiff - uv.y * 3.0 + u_phase * 1.7;
      float w1 = sin(wavePhase1);
      float w2 = sin(wavePhase2);
      float dw1 = cos(wavePhase1);

      float gustBoost = 1.0 + u_gust * 0.95;
      float dx = (sway * bend) + (w1 * 0.0075 * bend + w2 * 0.0038 * hemWeight) * u_flutter * gustBoost;
      // Slight gentle vertical billow/lift when gusts push cloth back-and-forth
      float dy = ropeDy + (-abs(sway) * 0.18 * bend + w1 * 0.0024 * hemWeight * u_flutter * gustBoost);

      // Subtle hover float toward viewer
      dy -= u_hover * 0.0065 * (1.0 - u_shadow.x);

      // Slight perspective foreshortening when cloth tilts with breeze
      float edgeCurl = (uv.x - 0.5) * (w2 * 0.012 * hemWeight * u_flutter * gustBoost);
      dx += edgeCurl;

      localOffset = vec2(dx, dy);
      // Analytical normal lighting cue for warm golden-hour folds
      v_shade = (dw1 * 0.55 + w2 * 0.3) * bend * (0.045 + u_gust * 0.045) * u_flutter;
    } else if (u_mode < 1.5) {
      // ===== PALM: pot & soil firmly pinned; fronds sway & tips flutter =====
      float t = u_time;
      float abovePot = clamp((u_anchorY - uv.y) / max(0.1, u_anchorY), 0.0, 1.0);
      float heightFactor = pow(abovePot, 1.55);
      // Distance from central trunk (u ~ 0.52) so outer frond tips flutter more than inner stalks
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
    } else if (u_mode < 3.5) {
      // ===== BASKET: base grounded, folded clothes at top center gently lift on hover =====
      float topMask = smoothstep(0.46, 0.16, uv.y) * smoothstep(0.44, 0.16, abs(uv.x - 0.5));
      localOffset = vec2(0.0, -u_hover * 0.026 * topMask);
    }

    vec2 stagePos = u_rect.xy + scaledUv * u_rect.zw + vec2(localOffset.x * u_rect.z * 6.5, localOffset.y) + u_parallax;

    // Directional golden-hour wall/floor shadow projection
    if (u_shadow.x > 0.5) {
      float drop = uv.y;
      stagePos.x += u_shadow.y + drop * u_shadow.w;
      stagePos.y += u_shadow.z;
    }

    // Convert normalized stage [0..1] (top-left origin) to WebGL clip space [-1..1]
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
  uniform vec4 u_shadow; // x = isShadow
  uniform vec3 u_warmth; // subtle golden-hour grade

  varying vec2 v_uv;
  varying float v_shade;
  varying float v_sunRim;

  void main() {
    vec4 tex = texture2D(u_tex, v_uv);
    float a = tex.a * u_opacity;
    if (a < 0.004) discard;

    if (u_shadow.x > 0.5) {
      // Warm deep golden-hour terracotta-charcoal shadow (premultiplied)
      vec3 sc = vec3(0.22, 0.13, 0.08);
      gl_FragColor = vec4(sc * a, a);
      return;
    }

    // Un-premultiply safely for clean color grading, then re-premultiply
    vec3 rgb = tex.rgb / max(tex.a, 0.004);

    if (u_mode < 3.5) {
      // Subtle golden-hour sunlit left rim + cloth fold shading
      rgb *= u_warmth;
      float light = 1.0 + v_shade + (v_sunRim - 0.5) * 0.065 + u_hover * 0.045;
      rgb *= light;
    }

    // Dim non-focused objects gently when a garment is hovered/active
    rgb *= (1.0 - u_dim * 0.18);
    rgb = clamp(rgb, 0.0, 1.0);

    gl_FragColor = vec4(rgb * a, a);
  }
`;

const SHAPE_VS = `
  precision highp float;
  attribute vec2 a_pos; // stage norm [0..1]
  attribute vec2 a_uv;  // local uv [-1..1] for ellipse, [0..1] for rope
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
  uniform float u_kind; // 0 = soft radial ellipse shadow, 1 = twine rope
  varying vec2 v_uv;
  void main() {
    if (u_kind < 0.5) {
      float r = length(v_uv);
      float a = smoothstep(1.0, 0.08, r);
      a = a * a * u_color.a;
      if (a < 0.003) discard;
      gl_FragColor = vec4(u_color.rgb * a, a);
    } else {
      // Cylindrical shaded linen twine
      float across = v_uv.y; // 0 = top edge, 1 = bottom edge
      float edge = smoothstep(0.0, 0.18, across) * smoothstep(1.0, 0.82, across);
      float twist = 0.92 + 0.08 * sin(v_uv.x * 160.0);
      vec3 topCol = vec3(0.84, 0.74, 0.58) * twist;
      vec3 botCol = vec3(0.46, 0.36, 0.25) * twist;
      vec3 col = mix(topCol, botCol, across);
      float a = edge * u_color.a;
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

export interface RenderState {
  wind: WindSample;
  hoveredGarment: GarmentId | null;
  hoveredBasket: boolean;
  hiddenGarment: GarmentId | null;
  entrance: number; // 0..1 eased entrance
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
  private hoverValues = new Map<string, number>();
  private disposed = false;

  // Cached mesh uniform locations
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
      'u_rect',
      'u_time',
      'u_wind',
      'u_gust',
      'u_stiffness',
      'u_flutter',
      'u_phase',
      'u_mode',
      'u_hover',
      'u_anchorY',
      'u_pegX',
      'u_pegGripY',
      'u_pegDeltaY',
      'u_parallax',
      'u_shadow',
      'u_scale',
      'u_tex',
      'u_opacity',
      'u_dim',
      'u_warmth',
    ];
    for (const name of meshUniformNames) {
      this.uMesh[name] = gl.getUniformLocation(this.meshProg, name);
    }

    this.aShapePos = gl.getAttribLocation(this.shapeProg, 'a_pos');
    this.aShapeUv = gl.getAttribLocation(this.shapeProg, 'a_uv');
    this.uShape.u_color = gl.getUniformLocation(this.shapeProg, 'u_color');
    this.uShape.u_kind = gl.getUniformLocation(this.shapeProg, 'u_kind');

    // Build 26x26 subdivided unit grid for smooth cloth & frond deformation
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

  public async loadAssets(onPlateReady?: () => void): Promise<void> {
    // Load background plate first so frame 1 is painted immediately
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

  private loadTexture(url: string): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.textures.has(url)) {
        resolve();
        return;
      }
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
    const next = cur + (goal - cur) * (1 - Math.exp(-9.5 * Math.min(0.05, dt)));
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
  }): void {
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

    gl.drawElements(gl.TRIANGLES, this.gridIndexCount, gl.UNSIGNED_SHORT, 0);
  }

  private drawEllipseShadow(cx: number, cy: number, rx: number, ry: number, alpha: number, px = 0, py = 0): void {
    const gl = this.gl;
    const x0 = cx - rx + px;
    const x1 = cx + rx + px;
    const y0 = cy - ry + py;
    const y1 = cy + ry + py;
    const data = new Float32Array([
      x0, y0, -1, -1,
      x0, y1, -1, 1,
      x1, y0, 1, -1,
      x1, y1, 1, 1,
    ]);
    gl.useProgram(this.shapeProg);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.shapeVbo);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(this.aShapePos);
    gl.vertexAttribPointer(this.aShapePos, 2, gl.FLOAT, false, 16, 0);
    gl.enableVertexAttribArray(this.aShapeUv);
    gl.vertexAttribPointer(this.aShapeUv, 2, gl.FLOAT, false, 16, 8);
    gl.uniform4f(this.uShape.u_color, 0.19, 0.11, 0.06, alpha);
    gl.uniform1f(this.uShape.u_kind, 0.0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  private drawRope(wind: WindSample, px: number, py: number, alpha: number): void {
    const gl = this.gl;
    const segs = 52;
    const halfThick = 0.00175;
    const verts = new Float32Array((segs + 1) * 2 * 4);
    const { ropeLeft, ropeRight, ropeSag } = RACK_CONFIG;

    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const pt = evaluateRopePoint(t, ropeLeft.x, ropeLeft.y, ropeRight.x, ropeRight.y, ropeSag, wind.ropeSway, wind.time);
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

    gl.useProgram(this.shapeProg);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.shapeVbo);
    gl.bufferData(gl.ARRAY_BUFFER, verts, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(this.aShapePos);
    gl.vertexAttribPointer(this.aShapePos, 2, gl.FLOAT, false, 16, 0);
    gl.enableVertexAttribArray(this.aShapeUv);
    gl.vertexAttribPointer(this.aShapeUv, 2, gl.FLOAT, false, 16, 8);
    gl.uniform4f(this.uShape.u_color, 0.72, 0.61, 0.45, alpha);
    gl.uniform1f(this.uShape.u_kind, 1.0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, (segs + 1) * 2);
  }

  public render(state: RenderState, dt: number): void {
    const gl = this.gl;
    gl.clear(gl.COLOR_BUFFER_BIT);
    const { wind, hoveredGarment, hoveredBasket, hiddenGarment, entrance } = state;

    // Gentle parallax depths (subtle, never disorienting)
    const driftScale = entrance;
    const bgPx = -wind.pointerX * 0.004 * driftScale;
    const bgPy = -wind.pointerY * 0.0025 * driftScale;
    const midPx = wind.pointerX * 0.003 * driftScale;
    const midPy = wind.pointerY * 0.0018 * driftScale;
    const rackPx = wind.pointerX * 0.006 * driftScale;
    const rackPy = wind.pointerY * 0.0025 * driftScale;
    const fgPx = wind.pointerX * 0.014 * driftScale;
    const fgPy = wind.pointerY * 0.006 * driftScale;

    // 1. Clean terrace background plate (overscanned 2% so parallax never shows edges)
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
    });

    // 2. Contact & dappled shadows on wall and floor (sun from low left -> shadows cast gently right & down)
    const palm = PROP_CONFIG.palm;
    const palmH = getPropHeightNorm(palm.w, palm.aspect);

    // Dappled palm wall shadow (sways in sync with palm!)
    this.drawMesh({
      texUrl: palm.src,
      x: palm.x,
      y: palm.y,
      w: palm.w,
      h: palmH,
      mode: 1,
      wind,
      anchorY: palm.anchorY,
      phase: 0.4,
      parallax: [midPx * 0.6, midPy * 0.6],
      shadow: [1, 0.048, 0.032, 0.038],
      opacity: 0.14 * entrance,
    });

    // Palm pot grounded contact shadow on teak floor
    this.drawEllipseShadow(palm.x + palm.w * 0.515, palm.y + palmH * 0.985, 0.068, 0.022, 0.42 * entrance, midPx, midPy);
    this.drawEllipseShadow(palm.x + palm.w * 0.56, palm.y + palmH * 0.99, 0.11, 0.028, 0.16 * entrance, midPx, midPy);

    // Rack feet grounded contact shadows
    const rackH = RACK_CONFIG.bottomY - RACK_CONFIG.topY;
    this.drawEllipseShadow(RACK_CONFIG.leftX + 0.028, RACK_CONFIG.bottomY - 0.004, 0.052, 0.018, 0.45 * entrance, rackPx, rackPy);
    this.drawEllipseShadow(RACK_CONFIG.rightX - 0.028, RACK_CONFIG.bottomY - 0.004, 0.052, 0.018, 0.45 * entrance, rackPx, rackPy);
    // Long soft cast shadow from rack & garments across teak floor
    this.drawEllipseShadow(0.66, 0.885, 0.29, 0.034, 0.12 * entrance, rackPx, rackPy);

    // 3. Potted Areca Palm (behind rack, pot anchored)
    this.drawMesh({
      texUrl: palm.src,
      x: palm.x,
      y: palm.y,
      w: palm.w,
      h: palmH,
      mode: 1,
      wind,
      anchorY: palm.anchorY,
      phase: 0.4,
      parallax: [midPx, midPy],
      opacity: entrance,
      warmth: [1.02, 0.99, 0.94],
    });

    // 4. Bougainvillea cascading from top-right wall (right-edge anchored)
    const boug = PROP_CONFIG.bougainvillea;
    const bougH = getPropHeightNorm(boug.w, boug.aspect);
    // Soft bougainvillea shadow on plaster wall
    this.drawMesh({
      texUrl: boug.src,
      x: boug.x,
      y: boug.y,
      w: boug.w,
      h: bougH,
      mode: 2,
      wind,
      phase: 1.9,
      parallax: [midPx * 0.5, midPy * 0.5],
      shadow: [1, 0.018, 0.028, 0.012],
      opacity: 0.18 * entrance,
    });
    this.drawMesh({
      texUrl: boug.src,
      x: boug.x,
      y: boug.y,
      w: boug.w,
      h: bougH,
      mode: 2,
      wind,
      phase: 1.9,
      parallax: [midPx, midPy],
      opacity: entrance,
      warmth: [1.03, 0.98, 0.95],
    });

    // 5. Soft swaying garment shadows projected onto the rear warm lime-plaster wall
    for (const node of GARMENT_NODES) {
      if (node.id === hiddenGarment) continue;
      // Garments near the right wall (boxers, tee, socks) cast clearer wall shadows; left ones sit over open sky so very faint/skip
      if (node.centerX < 0.68) continue;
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
        opacity: 0.11 * wallFade * entrance,
      });
    }

    // 6. Freestanding A-frame rack (left leg, stretchable wooden top bar, right leg)
    const legW = RACK_CONFIG.legWidthNorm;
    const barH = RACK_CONFIG.barHeightNorm;
    const barX = RACK_CONFIG.leftX + legW * 0.92;
    const barW = RACK_CONFIG.rightX - RACK_CONFIG.leftX - legW * 1.84;

    this.drawMesh({
      texUrl: '/assets/prop-rack-bar.webp',
      x: barX,
      y: RACK_CONFIG.topY,
      w: barW,
      h: barH,
      mode: 4,
      wind,
      parallax: [rackPx, rackPy],
      opacity: entrance,
      warmth: [1.02, 0.99, 0.95],
    });
    this.drawMesh({
      texUrl: '/assets/prop-rack-left.webp',
      x: RACK_CONFIG.leftX,
      y: RACK_CONFIG.topY,
      w: legW,
      h: rackH,
      mode: 4,
      wind,
      parallax: [rackPx, rackPy],
      opacity: entrance,
      warmth: [1.02, 0.99, 0.95],
    });
    this.drawMesh({
      texUrl: '/assets/prop-rack-right.webp',
      x: RACK_CONFIG.rightX - legW,
      y: RACK_CONFIG.topY,
      w: legW,
      h: rackH,
      mode: 4,
      wind,
      parallax: [rackPx, rackPy],
      opacity: entrance,
      warmth: [1.02, 0.99, 0.95],
    });

    // 7. Animated weighted catenary clothesline rope (drawn behind the garments' front clothespin jaws)
    this.drawRope(wind, rackPx, rackPy, 0.92 * entrance);

    // 8. Six garments (draw non-hovered first, then hovered on top for subtle depth lift)
    const anyHovered = hoveredGarment !== null;
    const ordered = [...GARMENT_NODES].sort((a, b) => {
      if (a.id === hoveredGarment) return 1;
      if (b.id === hoveredGarment) return -1;
      return 0;
    });

    for (const node of ordered) {
      if (node.id === hiddenGarment) continue;
      const isHov = hoveredGarment === node.id;
      const hovVal = this.smoothHover(node.id, isHov, dt);
      const layout = this.computeGarmentLayout(node, wind);
      const dim = anyHovered && !isHov ? 0.55 : 0;

      // Subtle soft drop shadow right behind garment when hovered to lift perceived depth
      if (hovVal > 0.02) {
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
          hover: hovVal,
          pegX: [node.pegLeftX, node.pegRightX],
          pegGripY: node.pegGripY,
          pegDeltaY: layout.pegDeltaY,
          parallax: [rackPx, rackPy],
          shadow: [1, 0.006 * hovVal, 0.014 * hovVal, 0.004 * hovVal],
          opacity: 0.22 * hovVal * entrance,
        });
      }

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
        hover: hovVal,
        pegX: [node.pegLeftX, node.pegRightX],
        pegGripY: node.pegGripY,
        pegDeltaY: layout.pegDeltaY,
        parallax: [rackPx, rackPy],
        opacity: entrance,
        dim,
        warmth: [1.04, 0.99, 0.91],
      });
    }

    // 9. Woven laundry basket on teak floor + grounded contact shadow
    const basket = PROP_CONFIG.basket;
    const basketH = getPropHeightNorm(basket.w, basket.aspect);
    const basketHov = this.smoothHover('basket', hoveredBasket, dt);
    this.drawEllipseShadow(
      basket.x + basket.w * 0.51,
      basket.y + basketH * 0.945,
      basket.w * 0.44,
      0.022,
      0.46 * entrance,
      rackPx,
      rackPy,
    );
    this.drawEllipseShadow(
      basket.x + basket.w * 0.62,
      basket.y + basketH * 0.96,
      basket.w * 0.48,
      0.024,
      0.18 * entrance,
      rackPx,
      rackPy,
    );
    this.drawMesh({
      texUrl: basket.src,
      x: basket.x,
      y: basket.y,
      w: basket.w,
      h: basketH,
      mode: 3,
      wind,
      hover: basketHov,
      parallax: [rackPx, rackPy],
      opacity: entrance,
      dim: anyHovered ? 0.35 : 0,
      warmth: [1.03, 0.99, 0.92],
    });

    // 10. Subtle foreground palm frond peek at far bottom-left (depth framing, pointer-events none)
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
      opacity: 0.92 * entrance,
      warmth: [1.0, 0.96, 0.9],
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

    // Base Y puts the garment's peg grip line right on top of the rope midpoint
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
