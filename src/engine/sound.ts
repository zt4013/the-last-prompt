/**
 * Zero-asset Web Audio API tactical SFX synthesizer.
 * Safe no-op in headless/test environments without AudioContext.
 */

class TacticalAudio {
  private ctx: AudioContext | null = null;
  public muted = false;

  private ensure(): AudioContext | null {
    if (this.muted || typeof window === "undefined") return null;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) this.ctx = new AudioCtx();
    if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
    return this.ctx;
  }

  private beep(freq: number, duration: number, type: OscillatorType, gainVal: number, delay = 0): void {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playKey(): void {
    this.beep(620, 0.025, "square", 0.015);
  }

  playEffect(kind?: "ok" | "evidence" | "alert" | "error" | "ending-good" | "ending-bad"): void {
    if (!kind) return;
    switch (kind) {
      case "ok":
        this.beep(480, 0.04, "sine", 0.02);
        break;
      case "error":
        this.beep(190, 0.12, "sawtooth", 0.045);
        break;
      case "evidence":
        this.beep(523.25, 0.09, "triangle", 0.05, 0);
        this.beep(783.99, 0.14, "triangle", 0.05, 0.08);
        break;
      case "alert":
        this.beep(880, 0.11, "sawtooth", 0.06, 0);
        this.beep(622.25, 0.18, "sawtooth", 0.06, 0.11);
        break;
      case "ending-good":
        this.beep(440, 0.14, "triangle", 0.06, 0);
        this.beep(554.37, 0.14, "triangle", 0.06, 0.12);
        this.beep(659.25, 0.25, "triangle", 0.06, 0.24);
        break;
      case "ending-bad":
        this.beep(220, 0.22, "sawtooth", 0.06, 0);
        this.beep(164.81, 0.38, "sawtooth", 0.06, 0.2);
        break;
    }
  }
}

export const tacticalAudio = new TacticalAudio();
