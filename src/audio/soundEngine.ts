class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private musicActive = false;
  private musicTimer: number | null = null;
  private melodyStep = 0;

  // Cheerful C-major pentatonic kid-friendly marimba melody (Hz)
  private readonly melodyNotes = [
    523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 659.25, 587.33,
    523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 0,
  ];

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock(): void {
    this.ensureContext();
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private rainSource: AudioBufferSourceNode | null = null;
  private rainGain: GainNode | null = null;
  private rainActive = false;

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (mute) {
      this.stopMusicLoop();
      this.stopRainNode();
    } else {
      if (this.musicActive) {
        this.startMusicLoop();
      }
      if (this.rainActive) {
        this.startRainNode();
      }
    }
  }

  public setMusicPlaying(active: boolean): void {
    this.musicActive = active;
    if (active && !this.muted) {
      this.startMusicLoop();
    } else {
      this.stopMusicLoop();
    }
  }

  public setRainAmbiance(active: boolean): void {
    if (this.rainActive === active) return;
    this.rainActive = active;
    if (active && !this.muted) {
      this.startRainNode();
    } else {
      this.stopRainNode();
    }
  }

  private startRainNode(): void {
    if (this.rainSource || this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const length = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 950;
      filter.Q.value = 0.7;

      const gain = ctx.createGain();
      gain.gain.value = 0.022;

      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      source.start();

      this.rainSource = source;
      this.rainGain = gain;
    } catch {
      // ignore audio graph errors
    }
  }

  private stopRainNode(): void {
    if (this.rainSource) {
      try {
        this.rainSource.stop();
        this.rainSource.disconnect();
      } catch {
        // ignore
      }
      this.rainSource = null;
    }
    if (this.rainGain) {
      try {
        this.rainGain.disconnect();
      } catch {
        // ignore
      }
      this.rainGain = null;
    }
  }

  private startMusicLoop(): void {
    if (this.musicTimer !== null || this.muted) return;
    this.musicTimer = window.setInterval(() => {
      if (!this.musicActive || this.muted) return;
      const freq = this.melodyNotes[this.melodyStep % this.melodyNotes.length];
      this.melodyStep++;
      if (freq > 0) {
        this.playTone(freq, 0.19, 'triangle', 0.035, 0.01);
      }
    }, 340);
  }

  private stopMusicLoop(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.12,
    delay = 0
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.001, volume), now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // ignore audio graph errors
    }
  }

  public playStep(): void {
    const jitter = 0.92 + Math.random() * 0.16;
    this.playTone(170 * jitter, 0.055, 'sine', 0.045);
  }

  public playJump(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.13);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.16);
    } catch {
      // ignore
    }
  }

  public playPickup(): void {
    const jitter = 0.96 + Math.random() * 0.08;
    this.playTone(587.33 * jitter, 0.12, 'triangle', 0.14, 0);
    this.playTone(880.0 * jitter, 0.18, 'triangle', 0.14, 0.07);
  }

  public playVestPickup(): void {
    this.playTone(659.25, 0.12, 'triangle', 0.14, 0);
    this.playTone(880.0, 0.13, 'triangle', 0.14, 0.07);
    this.playTone(1174.66, 0.22, 'triangle', 0.15, 0.14);
  }

  public playBikeBell(): void {
    this.playTone(1318.51, 0.11, 'sine', 0.12, 0);
    this.playTone(1760.0, 0.15, 'sine', 0.12, 0.08);
  }

  public playLookAround(): void {
    this.playTone(523.25, 0.11, 'sine', 0.11, 0);
    this.playTone(659.25, 0.12, 'sine', 0.11, 0.11);
    this.playTone(783.99, 0.16, 'triangle', 0.12, 0.22);
  }

  public playGreenLightBeep(): void {
    this.playTone(987.77, 0.08, 'sine', 0.07, 0);
    this.playTone(987.77, 0.08, 'sine', 0.07, 0.12);
  }

  public playWarningAlert(): void {
    this.playTone(392.0, 0.14, 'sawtooth', 0.065, 0);
    this.playTone(311.13, 0.22, 'sawtooth', 0.065, 0.12);
  }

  public playCarHorn(): void {
    this.playTone(349.23, 0.2, 'sawtooth', 0.075, 0);
    this.playTone(440.0, 0.2, 'sawtooth', 0.075, 0);
    this.playTone(349.23, 0.22, 'sawtooth', 0.07, 0.24);
    this.playTone(440.0, 0.22, 'sawtooth', 0.07, 0.24);
  }

  public playDecisionCorrect(): void {
    this.playTone(523.25, 0.14, 'triangle', 0.14, 0);
    this.playTone(659.25, 0.14, 'triangle', 0.14, 0.08);
    this.playTone(783.99, 0.16, 'triangle', 0.14, 0.16);
    this.playTone(1046.5, 0.28, 'triangle', 0.15, 0.24);
  }

  public playDecisionWrong(): void {
    this.playTone(329.63, 0.18, 'triangle', 0.12, 0);
    this.playTone(261.63, 0.28, 'triangle', 0.12, 0.15);
  }

  public playVictoryFanfare(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    const times = [0, 0.1, 0.2, 0.32, 0.48, 0.62];
    notes.forEach((n, idx) => {
      this.playTone(n, idx === notes.length - 1 ? 0.45 : 0.16, 'triangle', 0.15, times[idx]);
    });
  }

  public playDefeatTone(): void {
    this.playTone(392.0, 0.2, 'triangle', 0.12, 0);
    this.playTone(349.23, 0.2, 'triangle', 0.12, 0.18);
    this.playTone(293.66, 0.35, 'triangle', 0.12, 0.36);
  }

  public playCoin(): void {
    const jitter = 0.97 + Math.random() * 0.06;
    this.playTone(987.77 * jitter, 0.09, 'sine', 0.12, 0);
    this.playTone(1318.51 * jitter, 0.16, 'triangle', 0.13, 0.06);
  }

  public playWheelTick(): void {
    this.playTone(620, 0.035, 'triangle', 0.06, 0);
  }

  public playMagnetPickup(): void {
    this.playTone(440, 0.09, 'sine', 0.12, 0);
    this.playTone(659.25, 0.1, 'triangle', 0.13, 0.06);
    this.playTone(880, 0.16, 'triangle', 0.13, 0.12);
  }

  public playAchievement(): void {
    this.playTone(587.33, 0.12, 'triangle', 0.14, 0);
    this.playTone(783.99, 0.12, 'triangle', 0.14, 0.09);
    this.playTone(987.77, 0.14, 'triangle', 0.14, 0.18);
    this.playTone(1174.66, 0.28, 'triangle', 0.15, 0.27);
  }

  public playQuestStart(): void {
    this.playTone(523.25, 0.1, 'triangle', 0.13, 0);
    this.playTone(659.25, 0.11, 'triangle', 0.13, 0.08);
    this.playTone(880.0, 0.2, 'triangle', 0.14, 0.16);
  }

  public playQuestComplete(): void {
    const notes = [587.33, 739.99, 880.0, 1174.66];
    notes.forEach((n, idx) => {
      this.playTone(n, idx === notes.length - 1 ? 0.34 : 0.13, 'triangle', 0.15, idx * 0.09);
    });
  }

  public playComboUp(): void {
    this.playTone(783.99, 0.09, 'sine', 0.11, 0);
    this.playTone(1046.5, 0.15, 'triangle', 0.13, 0.07);
  }

  public playSkateboardMount(): void {
    this.playTone(392.0, 0.08, 'triangle', 0.12, 0);
    this.playTone(523.25, 0.1, 'triangle', 0.13, 0.06);
    this.playTone(783.99, 0.14, 'sine', 0.13, 0.12);
    this.playTone(1046.5, 0.18, 'triangle', 0.14, 0.18);
  }

  public playSpringBounce(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.16);
      osc.frequency.exponentialRampToValueAtTime(540, now + 0.24);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.27);
    } catch {
      // ignore
    }
  }

  public playBoostEnd(): void {
    this.playTone(523.25, 0.1, 'sine', 0.08, 0);
    this.playTone(392.0, 0.14, 'sine', 0.07, 0.09);
  }

  public playPatrolWhistle(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(2450, now);
      osc.frequency.linearRampToValueAtTime(2720, now + 0.08);
      osc.frequency.setValueAtTime(2600, now + 0.22);

      lfo.frequency.value = 34;
      lfoGain.gain.value = 110;
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.085, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);

      osc.connect(gain);
      gain.connect(ctx.destination);
      lfo.start(now);
      osc.start(now);
      lfo.stop(now + 0.35);
      osc.stop(now + 0.35);
    } catch {
      // ignore
    }
  }

  public playBasketballSwish(): void {
    this.playTone(523.25, 0.08, 'triangle', 0.11, 0);
    this.playTone(783.99, 0.11, 'triangle', 0.12, 0.06);
    this.playTone(1046.5, 0.18, 'sine', 0.13, 0.12);
  }

  public playGoalCheer(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((n, idx) => {
      this.playTone(n, idx === notes.length - 1 ? 0.36 : 0.12, 'triangle', 0.14, idx * 0.075);
    });
  }

  public playNeighborGift(): void {
    this.playTone(587.33, 0.1, 'sine', 0.12, 0);
    this.playTone(783.99, 0.12, 'triangle', 0.13, 0.07);
    this.playTone(987.77, 0.14, 'triangle', 0.13, 0.14);
    this.playTone(1174.66, 0.24, 'triangle', 0.14, 0.21);
  }

  public playRankUp(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
    const times = [0, 0.08, 0.16, 0.25, 0.36, 0.48];
    notes.forEach((n, idx) => {
      this.playTone(n, idx === notes.length - 1 ? 0.48 : 0.14, 'triangle', 0.15, times[idx]);
    });
  }

  public playHelmetClick(): void {
    this.playTone(880, 0.06, 'sine', 0.11, 0);
    this.playTone(1318.51, 0.11, 'triangle', 0.12, 0.055);
  }

  public playSecretProximityChime(): void {
    this.playTone(1396.91, 0.12, 'sine', 0.04, 0);
    this.playTone(1760.0, 0.18, 'sine', 0.038, 0.08);
  }

  public playSecretStarFound(): void {
    const notes = [659.25, 880.0, 1174.66, 1567.98, 2093.0];
    notes.forEach((n, idx) => {
      this.playTone(n, idx === notes.length - 1 ? 0.45 : 0.16, 'triangle', 0.14, idx * 0.07);
    });
  }

  public dispose(): void {
    this.stopMusicLoop();
    this.stopRainNode();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}

export const soundEngine = new SoundEngine();
