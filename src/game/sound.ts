class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  setMuted(muted: boolean): void {
    this.muted = muted;
  }

  isMuted(): boolean {
    return this.muted;
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    delay = 0
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const jitter = 1 + (Math.random() - 0.5) * 0.08;

    osc.type = type;
    osc.frequency.setValueAtTime(freqStart * jitter, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd * jitter), now + duration);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playSelect(): void {
    this.tone(420, 560, 0.08, 'triangle', 0.06);
  }

  playCard(): void {
    this.tone(180, 110, 0.12, 'triangle', 0.11);
    this.tone(360, 520, 0.14, 'sine', 0.07, 0.03);
  }

  playSpell(): void {
    this.tone(520, 880, 0.18, 'sine', 0.09);
    this.tone(260, 140, 0.22, 'sawtooth', 0.06, 0.04);
  }

  playAttack(heavy = false): void {
    this.tone(heavy ? 140 : 210, heavy ? 52 : 78, heavy ? 0.24 : 0.15, 'sawtooth', heavy ? 0.14 : 0.1);
    this.tone(heavy ? 95 : 150, 48, heavy ? 0.22 : 0.12, 'triangle', 0.12, 0.02);
  }

  playHeal(): void {
    this.tone(440, 660, 0.18, 'sine', 0.08);
    this.tone(660, 880, 0.22, 'sine', 0.07, 0.08);
  }

  playTurn(): void {
    this.tone(330, 440, 0.12, 'triangle', 0.07);
    this.tone(440, 554, 0.16, 'triangle', 0.06, 0.07);
  }

  playVictory(): void {
    const notes = [392, 493.88, 587.33, 783.99];
    notes.forEach((n, idx) => {
      this.tone(n, n * 1.01, 0.26, 'triangle', 0.09, idx * 0.11);
    });
  }

  playDefeat(): void {
    const notes = [329.63, 293.66, 246.94, 196];
    notes.forEach((n, idx) => {
      this.tone(n, n * 0.98, 0.28, 'sawtooth', 0.07, idx * 0.13);
    });
  }
}

export const soundFx = new SoundEngine();
