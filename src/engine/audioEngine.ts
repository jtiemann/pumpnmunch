// Lightweight synthesized Web Audio engine for tactile studio & bistro cues
// Zero external asset dependencies; gracefully handles autoplay & mute toggle.

class StudioAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
  }

  public isMuted() {
    return this.muted;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.09,
    delay = 0
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playSoftClick() {
    this.playTone(520, 0.07, 'triangle', 0.06);
  }

  public playBreathChime() {
    this.playTone(392, 0.45, 'sine', 0.07, 0);
    this.playTone(493.88, 0.55, 'sine', 0.06, 0.12);
    this.playTone(587.33, 0.65, 'sine', 0.06, 0.24);
  }

  public playGoodRep() {
    this.playTone(440, 0.16, 'triangle', 0.08, 0);
    this.playTone(554.37, 0.22, 'sine', 0.07, 0.08);
  }

  public playPerfectRep() {
    // Warm sunlit major 9th arpeggio
    this.playTone(523.25, 0.18, 'triangle', 0.09, 0);
    this.playTone(659.25, 0.22, 'sine', 0.08, 0.07);
    this.playTone(783.99, 0.3, 'sine', 0.08, 0.14);
    this.playTone(1174.66, 0.35, 'sine', 0.05, 0.21);
  }

  public playHighFive() {
    this.playTone(587.33, 0.12, 'triangle', 0.09, 0);
    this.playTone(880, 0.22, 'sine', 0.08, 0.06);
  }

  public playSwapChime() {
    this.playTone(493.88, 0.16, 'sine', 0.07, 0);
    this.playTone(659.25, 0.24, 'sine', 0.07, 0.09);
  }

  public playCadenceTick() {
    this.playTone(340, 0.06, 'triangle', 0.05, 0);
  }

  public playBistroBell() {
    // Warm brass café chime
    this.playTone(1046.5, 0.55, 'sine', 0.07, 0);
    this.playTone(1567.98, 0.65, 'sine', 0.05, 0.05);
    this.playTone(2093, 0.75, 'sine', 0.03, 0.12);
  }

  public playCelebration() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.4, 'triangle', 0.08, idx * 0.09);
    });
  }
}

export const studioAudio = new StudioAudioEngine();
