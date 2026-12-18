import type { GarmentId, InterestId } from '../data/portfolio';

export const STAGE_W = 1672;
export const STAGE_H = 941;

export interface GarmentSceneNode {
  id: GarmentId;
  src: string;
  /** Center X position along the stage [0..1] */
  centerX: number;
  /** Normalized width of the garment sprite relative to STAGE_W */
  width: number;
  /** Exact aspect ratio (width / height) from extracted WebP sprite */
  aspect: number;
  /** Normalized peg pin X coordinates inside sprite [0..1] */
  pegLeftX: number;
  pegRightX: number;
  /** Normalized Y inside sprite where the rope passes through the clothespin grip */
  pegGripY: number;
  /** Fabric physics: higher stiffness = heavier drape */
  stiffness: number;
  flutter: number;
  phase: number;
  tagAlign?: 'center' | 'right';
}

/**
 * Freestanding clothesline rack normalized geometry.
 * Split into left leg, right leg, and stretchable wooden top bar so widening
 * the rack for 6 garments preserves true A-frame leg proportions.
 */
export const RACK_CONFIG = {
  leftX: 0.362,
  rightX: 0.968,
  topY: 0.242,
  bottomY: 0.914,
  /** True aspect width of each leg slice (97x475 -> 0.2042) relative to STAGE_W at h=0.672 */
  legWidthNorm: 0.0772,
  barHeightNorm: 0.0566,
  /** Exact normalized rope anchor endpoints inside the two A-frame posts */
  ropeLeft: { x: 0.383, y: 0.304 },
  ropeRight: { x: 0.946, y: 0.304 },
  ropeSag: 0.022,
};

export const PROP_CONFIG = {
  palm: {
    src: '/assets/prop-palm.webp',
    x: 0.538,
    y: 0.082,
    w: 0.372,
    aspect: 0.9202,
    /** Normalized Y below which pot & soil remain completely stationary on the teak floor */
    anchorY: 0.74,
  },
  bougainvillea: {
    src: '/assets/prop-bougainvillea.webp',
    x: 0.715,
    y: -0.025,
    w: 0.305,
    aspect: 1.4871,
  },
  basket: {
    src: '/assets/prop-basket.webp',
    x: 0.408,
    y: 0.706,
    w: 0.128,
    aspect: 1.0566,
  },
  foregroundPalm: {
    src: '/assets/prop-palm.webp',
    x: -0.115,
    y: 0.54,
    w: 0.2,
    aspect: 0.9202,
  },
  careLabel: {
    /** Hanging on a linen cord near the right-end post for clear visibility against warm plaster */
    x: 0.935,
    y: 0.304,
  },
};

/**
 * Six garments arranged cleanly left-to-right on the single weighted catenary line,
 * leaving generous breathing room and zero overlap with the left hero typography.
 */
export const GARMENT_NODES: GarmentSceneNode[] = [
  {
    id: 'trunks',
    src: '/assets/garment-trunks.webp',
    centerX: 0.434,
    width: 0.075,
    aspect: 1.1235,
    pegLeftX: 0.1772,
    pegRightX: 0.8269,
    pegGripY: 0.092,
    stiffness: 0.84,
    flutter: 1.05,
    phase: 0.0,
  },
  {
    id: 'briefs',
    src: '/assets/garment-briefs.webp',
    centerX: 0.517,
    width: 0.077,
    aspect: 1.0952,
    pegLeftX: 0.188,
    pegRightX: 0.8069,
    pegGripY: 0.088,
    stiffness: 0.88,
    flutter: 0.98,
    phase: 0.82,
  },
  {
    id: 'vest',
    src: '/assets/garment-vest.webp',
    centerX: 0.598,
    width: 0.071,
    aspect: 0.5363,
    pegLeftX: 0.1912,
    pegRightX: 0.8008,
    pegGripY: 0.052,
    stiffness: 1.24,
    flutter: 0.72,
    phase: 1.64,
  },
  {
    id: 'boxers',
    src: '/assets/garment-boxers.webp',
    centerX: 0.686,
    width: 0.082,
    aspect: 1.0475,
    pegLeftX: 0.2172,
    pegRightX: 0.7816,
    pegGripY: 0.070,
    stiffness: 0.68,
    flutter: 1.24,
    phase: 2.42,
  },
  {
    id: 'tee',
    src: '/assets/garment-tee.webp',
    centerX: 0.785,
    width: 0.094,
    aspect: 0.8197,
    pegLeftX: 0.3063,
    pegRightX: 0.6863,
    pegGripY: 0.048,
    stiffness: 1.32,
    flutter: 0.68,
    phase: 3.18,
  },
  {
    id: 'socks',
    src: '/assets/garment-socks.webp',
    centerX: 0.873,
    width: 0.062,
    aspect: 0.6792,
    pegLeftX: 0.4241,
    pegRightX: 0.6931,
    pegGripY: 0.058,
    stiffness: 0.74,
    flutter: 1.18,
    phase: 3.95,
    tagAlign: 'right',
  },
];

export function getGarmentHeightNorm(node: GarmentSceneNode): number {
  return (node.width * STAGE_W) / node.aspect / STAGE_H;
}

export function getPropHeightNorm(wNorm: number, aspect: number): number {
  return (wNorm * STAGE_W) / aspect / STAGE_H;
}

/* ===================== AFTER HOURS (NIGHT) SCENE CONFIG ===================== */

export interface NightPropNode {
  id: InterestId;
  src: string;
  x: number;
  y: number;
  w: number;
  aspect: number;
  /** Render depth order (smaller renders further back) */
  z: number;
  /** Animation hint: 'scarf' | 'postcards' | 'lantern' | 'vinyl' | 'rigid' */
  motion: 'scarf' | 'postcards' | 'lantern' | 'vinyl' | 'rigid';
  /** Contact shadow ellipse parameters relative to prop rect */
  shadowRx: number;
  shadowRy: number;
  shadowYFrac: number;
  /** Label chip placement relative to prop button */
  labelPos: 'top' | 'bottom' | 'left' | 'right';
  /** Optional hitbox trim fractions [top, bottom] so overlapping perspective props don't occlude each other */
  hitTrimTop?: number;
  hitTrimBottom?: number;
}

export const NIGHT_ENV_CONFIG = {
  palm: {
    src: '/assets/night/prop-palm.webp',
    /** Registered to match the daytime palm pot base (centerX ~ 0.724, bottom ~ 0.800) */
    x: 0.569,
    y: 0.080,
    w: 0.310,
    aspect: 0.764,
    anchorY: 0.74,
  },
  bougainvillea: {
    src: '/assets/night/prop-bougainvillea.webp',
    x: 0.745,
    y: -0.055,
    w: 0.275,
    aspect: 1.0556,
  },
  screen: {
    rollerSrc: '/assets/night/prop-screen-roller.webp',
    clothSrc: '/assets/night/prop-screen-cloth.webp',
    x: 0.616,
    y: 0.274,
    w: 0.324,
    fullAspect: 1.5381,
    rollerFrac: 0.0888,
  },
  /** Festoon string light sagging line across the repurposed rack top */
  festoonTop: {
    left: { x: 0.382, y: 0.272 },
    right: { x: 0.946, y: 0.272 },
    sag: 0.028,
    bulbCount: 11,
  },
};

/**
 * Six independently selectable After Hours props arranged in x = 0.34..0.98
 * so the left 28-33% stays dark and clear for ivory hero typography.
 * Note: 'movies' projector stand is grouped logically with the retractable screen.
 */
export const NIGHT_PROP_NODES: NightPropNode[] = [
  {
    id: 'music',
    src: '/assets/night/prop-music.webp',
    x: 0.430,
    y: 0.556,
    w: 0.194,
    aspect: 1.3731,
    z: 1,
    motion: 'vinyl',
    shadowRx: 0.46,
    shadowRy: 0.020,
    shadowYFrac: 0.92,
    labelPos: 'top',
    hitTrimBottom: 0.40,
  },
  {
    id: 'movies',
    src: '/assets/night/prop-projector.webp',
    x: 0.692,
    y: 0.625,
    w: 0.102,
    aspect: 0.8209,
    z: 2,
    motion: 'rigid',
    shadowRx: 0.42,
    shadowRy: 0.015,
    shadowYFrac: 0.95,
    labelPos: 'top',
  },
  {
    id: 'photography',
    src: '/assets/night/prop-camera.webp',
    x: 0.342,
    y: 0.678,
    w: 0.122,
    aspect: 0.9203,
    z: 3,
    motion: 'postcards',
    shadowRx: 0.45,
    shadowRy: 0.018,
    shadowYFrac: 0.95,
    labelPos: 'top',
  },
  {
    id: 'food',
    src: '/assets/night/prop-food.webp',
    x: 0.494,
    y: 0.696,
    w: 0.186,
    aspect: 1.4862,
    z: 4,
    motion: 'lantern',
    shadowRx: 0.46,
    shadowRy: 0.022,
    shadowYFrac: 0.92,
    labelPos: 'bottom',
    hitTrimTop: 0.16,
  },
  {
    id: 'united',
    src: '/assets/night/prop-united.webp',
    x: 0.768,
    y: 0.594,
    w: 0.212,
    aspect: 1.0526,
    z: 5,
    motion: 'scarf',
    shadowRx: 0.44,
    shadowRy: 0.024,
    shadowYFrac: 0.95,
    labelPos: 'bottom',
  },
  {
    id: 'travel',
    src: '/assets/night/prop-suitcase.webp',
    x: 0.618,
    y: 0.752,
    w: 0.162,
    aspect: 1.4881,
    z: 6,
    motion: 'postcards',
    shadowRx: 0.48,
    shadowRy: 0.020,
    shadowYFrac: 0.91,
    labelPos: 'bottom',
  },
];
