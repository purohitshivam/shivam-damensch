export interface WindSample {
  /** Elapsed simulation time in seconds */
  time: number;
  /** Primary smooth wind scalar roughly in [-0.25, 1.35] (positive = left-to-right golden-hour breeze) */
  wind: number;
  /** Smooth eased gust pulse in [0, 1] */
  gust: number;
  /** Subtle normalized pointer offset [-1, 1], heavily damped */
  pointerX: number;
  pointerY: number;
  /** Gentle dynamic horizontal/vertical rope sway scalar */
  ropeSway: number;
}

/**
 * Shared time-varying wind field for garments, rope, palm fronds, bougainvillea, and shadows.
 * Produces realistic calm-breeze -> soft gust -> settle cycles without frantic loops.
 */
export class WindController {
  private time = 0;
  private targetPointerX = 0;
  private targetPointerY = 0;
  private pointerX = 0;
  private pointerY = 0;
  private pointerImpulse = 0;
  private lastPointerX = 0;

  // Gust envelope state
  private nextGustAt = 3.8;
  private gustStart = -10;
  private gustDuration = 3.6;
  private gustStrength = 0.65;

  public setPointer(normX: number, normY: number): void {
    const cx = Math.max(-1, Math.min(1, normX));
    const cy = Math.max(-1, Math.min(1, normY));
    const dx = cx - this.lastPointerX;
    this.lastPointerX = cx;
    // Very subtle breeze nudge from horizontal pointer motion
    this.pointerImpulse = Math.max(-0.28, Math.min(0.28, this.pointerImpulse + dx * 0.45));
    this.targetPointerX = cx;
    this.targetPointerY = cy;
  }

  public resetPointer(): void {
    this.targetPointerX = 0;
    this.targetPointerY = 0;
  }

  public step(dtSeconds: number, reducedMotion: boolean): WindSample {
    if (reducedMotion) {
      return {
        time: 0,
        wind: 0,
        gust: 0,
        pointerX: 0,
        pointerY: 0,
        ropeSway: 0,
      };
    }

    const dt = Math.min(0.05, Math.max(0.001, dtSeconds));
    this.time += dt;

    // Schedule occasional gentle gust pulses (every ~7 to 12 seconds)
    if (this.time >= this.nextGustAt) {
      this.gustStart = this.time;
      const hash = Math.abs(Math.sin(this.time * 1.732 + 0.5));
      this.gustDuration = 3.2 + hash * 2.2;
      this.gustStrength = 0.42 + hash * 0.38;
      this.nextGustAt = this.time + 7.5 + (1 - hash) * 5.0;
    }

    let gust = 0;
    const gustElapsed = this.time - this.gustStart;
    if (gustElapsed >= 0 && gustElapsed <= this.gustDuration) {
      const u = gustElapsed / this.gustDuration;
      // Smooth asymmetric rise (faster) and settle (slower)
      const rise = Math.sin(Math.min(1, u / 0.38) * (Math.PI / 2));
      const fall = Math.cos(Math.max(0, (u - 0.38) / 0.62) * (Math.PI / 2));
      gust = rise * fall * this.gustStrength;
    }

    // Damp pointer parallax & impulse smoothly
    const damp = 1 - Math.exp(-3.2 * dt);
    this.pointerX += (this.targetPointerX - this.pointerX) * damp;
    this.pointerY += (this.targetPointerY - this.pointerY) * damp;
    this.pointerImpulse *= Math.exp(-2.6 * dt);

    // Layered smooth continuous breeze (prevailing golden-hour breeze from left to right)
    const t = this.time;
    const base =
      0.28 +
      0.16 * Math.sin(t * 0.52) +
      0.09 * Math.sin(t * 1.13 + 1.4) +
      0.05 * Math.sin(t * 2.07 + 2.9);

    const wind = base + gust * 0.85 + this.pointerImpulse;
    const ropeSway = Math.sin(t * 0.85 + 0.4) * 0.25 + gust * 0.65 + this.pointerImpulse * 0.35;

    return {
      time: t,
      wind,
      gust,
      pointerX: this.pointerX,
      pointerY: this.pointerY,
      ropeSway,
    };
  }
}

/**
 * Evaluate the weighted catenary clothesline Y position (in normalized stage Y [0..1])
 * at horizontal parameter t in [0..1] along the rope.
 */
export function evaluateRopePoint(
  t: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  baseSag: number,
  ropeSway: number,
  time: number,
): { x: number; y: number } {
  const clamped = Math.max(0, Math.min(1, t));
  const x = x0 + (x1 - x0) * clamped;
  // Parabolic approximation to shallow catenary with grounded endpoints (0 at t=0, t=1)
  const arch = 4 * clamped * (1 - clamped);
  // Subtle asymmetric wind flutter along the line
  const dynamic =
    arch * (ropeSway * 0.0028 + Math.sin(time * 1.65 + clamped * Math.PI * 2) * 0.00055 * (0.4 + Math.abs(ropeSway)));
  const y = y0 + (y1 - y0) * clamped + arch * baseSag + dynamic;
  return { x, y };
}
