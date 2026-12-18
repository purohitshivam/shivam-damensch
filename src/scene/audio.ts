import type { SiteMode } from '../data/portfolio';

/**
 * Ultra-lightweight, opt-in Web Audio ambient rooftop breeze synthesizer.
 * Adapts gently between By Day (brighter breeze + distant birds) and
 * After Hours (warmer, deeper evening breeze + soft distant night ambiance).
 * Default OFF. Never autoplays. Fades smoothly in/out when toggled by the user.
 */
export class AmbientAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private ambientTimer: number | null = null;
  private enabled = false;
  private mode: SiteMode = 'day';

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setMode(next: SiteMode): void {
    this.mode = next;
    if (this.ctx && this.filter) {
      const now = this.ctx.currentTime;
      this.filter.frequency.setTargetAtTime(next === 'night' ? 230 : 340, now, 0.8);
    }
  }

  public setEnabled(next: boolean): void {
    if (next === this.enabled) return;
    this.enabled = next;

    if (next) {
      this.start();
    } else {
      this.stop();
    }
  }

  private start(): void {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) {
        this.enabled = false;
        return;
      }
      if (!this.ctx) {
        this.ctx = new AudioCtx();
        const master = this.ctx.createGain();
        master.gain.value = 0.0001;
        master.connect(this.ctx.destination);
        this.masterGain = master;

        // Soft pink-ish filtered noise for rooftop golden-hour breeze
        const bufferSize = this.ctx.sampleRate * 3;
        const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        let b0 = 0;
        let b1 = 0;
        let b2 = 0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.997 * b0 + white * 0.029;
          b1 = 0.985 * b1 + white * 0.032;
          b2 = 0.95 * b2 + white * 0.048;
          output[i] = (b0 + b1 + b2 + white * 0.04) * 0.25;
        }
        const noise = this.ctx.createBufferSource();
        noise.buffer = noiseBuffer;
        noise.loop = true;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = this.mode === 'night' ? 230 : 340;
        filter.Q.value = 0.7;
        this.filter = filter;

        // Very slow LFO modulating wind tone
        const lfo = this.ctx.createOscillator();
        lfo.frequency.value = 0.11;
        const lfoGain = this.ctx.createGain();
        lfoGain.gain.value = 120;
        lfo.connect(lfoGain);
        lfoGain.connect(filter.frequency);
        lfo.start();

        const windGain = this.ctx.createGain();
        windGain.gain.value = 0.22;

        noise.connect(filter);
        filter.connect(windGain);
        windGain.connect(master);
        noise.start();
      }

      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      if (this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
        this.masterGain.gain.exponentialRampToValueAtTime(0.42, now + 1.2);
      }

      this.scheduleAmbientAccent();
    } catch {
      this.enabled = false;
    }
  }

  private scheduleAmbientAccent(): void {
    if (!this.enabled) return;
    const delay = this.mode === 'night' ? 6800 + Math.random() * 8200 : 5200 + Math.random() * 6800;
    this.ambientTimer = window.setTimeout(() => {
      if (this.mode === 'night') {
        this.playSoftNightPulse();
      } else {
        this.playSoftChirp();
      }
      this.scheduleAmbientAccent();
    }, delay);
  }

  private playSoftNightPulse(): void {
    if (!this.ctx || !this.masterGain || !this.enabled) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(3850, now);
    gain.gain.setValueAtTime(0.0001, now);
    for (let i = 0; i < 3; i++) {
      const s = now + i * 0.08;
      gain.gain.linearRampToValueAtTime(0.007, s + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, s + 0.065);
    }
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.28);
  }

  private playSoftChirp(): void {
    if (!this.ctx || !this.masterGain || !this.enabled) return;
    const now = this.ctx.currentTime;
    const notes = Math.random() > 0.45 ? 2 : 1;
    const baseFreq = 2200 + Math.random() * 900;

    for (let i = 0; i < notes; i++) {
      const start = now + i * 0.14;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, start);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.18, start + 0.055);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.94, start + 0.11);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.018, start + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.115);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(start);
      osc.stop(start + 0.12);
    }
  }

  private stop(): void {
    if (this.ambientTimer !== null) {
      window.clearTimeout(this.ambientTimer);
      this.ambientTimer = null;
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
    }
  }

  public dispose(): void {
    this.stop();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.masterGain = null;
    }
  }
}
