// Procedural Web Audio API soundscape and SFX synthesizer (zero external assets)

const BIOME_SCALES = {
  meadow: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25], // C major pentatonic/lydian
  teaGarden: [293.66, 329.63, 369.99, 440.0, 493.88, 587.33, 659.25], // Whimsical D major
  embeddingForest: [293.66, 329.63, 349.23, 440.0, 523.25, 587.33, 698.46], // Dreamy D dorian
  contextCanyon: [261.63, 311.13, 349.23, 392.0, 466.16, 523.25], // Airy C minor/dorian bells
  queensCourt: [220.0, 246.94, 261.63, 329.63, 349.23, 415.3, 440.0], // Regal A harmonic minor
};

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.started = false;
    this.currentBiome = 'meadow';
    this._musicTimer = null;
    this._stepIdx = 0;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.34;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.started && this.ctx) {
      this.started = true;
      this._startMusicLoop();
    }
  }

  setBiome(biomeId) {
    if (BIOME_SCALES[biomeId]) {
      this.currentBiome = biomeId;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.34, this.ctx.currentTime, 0.05);
    }
    return this.muted;
  }

  _tone(freq, duration, type = 'sine', vol = 0.2, slideTo = null, delay = 0) {
    if (!this.ctx || !this.master || this.muted) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + Math.min(0.02, duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  _startMusicLoop() {
    const pattern = [0, 2, 4, 2, 5, 3, 1, 4];
    const playStep = () => {
      if (this.ctx && !this.muted && this.ctx.state === 'running') {
        const scale = BIOME_SCALES[this.currentBiome] || BIOME_SCALES.meadow;
        const idx = pattern[this._stepIdx % pattern.length];
        const freq = scale[idx % scale.length];
        // Soft music-box / celesta note
        this._tone(freq, 0.9, 'triangle', 0.048);
        this._tone(freq * 2, 0.45, 'sine', 0.018, null, 0.01);
        if (this._stepIdx % 4 === 0) {
          this._tone(scale[0] * 0.5, 1.4, 'sine', 0.05);
        }
        this._stepIdx++;
      }
      const tempo = this.currentBiome === 'queensCourt' ? 460 : 620;
      this._musicTimer = window.setTimeout(playStep, tempo);
    };
    this._musicTimer = window.setTimeout(playStep, 700);
  }

  playJump(isDouble = false) {
    const base = isDouble ? 420 : 310;
    this._tone(base, 0.16, 'triangle', 0.14, base * 1.65);
    this._tone(base * 1.5, 0.12, 'sine', 0.07, base * 2.1, 0.03);
  }

  playDash() {
    this._tone(680, 0.18, 'sine', 0.14, 290);
    this._tone(920, 0.14, 'triangle', 0.08, 1320, 0.02);
  }

  playCast(tempMode = 'balanced') {
    if (tempMode === 'cool') {
      this._tone(880, 0.14, 'sine', 0.13, 1320);
      this._tone(1320, 0.1, 'triangle', 0.07, 990, 0.03);
    } else if (tempMode === 'creative') {
      this._tone(520, 0.16, 'triangle', 0.13, 860);
      this._tone(660, 0.14, 'sine', 0.08, 1080, 0.03);
    } else {
      this._tone(640, 0.13, 'triangle', 0.12, 980);
    }
  }

  playHit() {
    this._tone(210, 0.12, 'sawtooth', 0.11, 95);
    this._tone(480, 0.08, 'triangle', 0.07, 260);
  }

  playEnemyDefeat() {
    this._tone(440, 0.14, 'triangle', 0.13, 587);
    this._tone(587, 0.18, 'sine', 0.11, 880, 0.08);
  }

  playTokenPickup() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => this._tone(n, 0.22, 'triangle', 0.13, null, i * 0.055));
  }

  playShrineActivate() {
    const notes = [392.0, 493.88, 587.33, 783.99];
    notes.forEach((n, i) => this._tone(n, 0.38, 'sine', 0.15, null, i * 0.08));
  }

  playQuestComplete() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, i) => this._tone(n, 0.42, 'triangle', 0.16, null, i * 0.09));
  }

  playLevelUp() {
    const notes = [440, 554.37, 659.25, 880, 1108.73];
    notes.forEach((n, i) => this._tone(n, 0.35, 'triangle', 0.15, null, i * 0.075));
  }

  playHeal() {
    this._tone(440, 0.3, 'sine', 0.12, 660);
    this._tone(554, 0.35, 'triangle', 0.1, 880, 0.08);
  }

  playPulse() {
    this._tone(260, 0.35, 'triangle', 0.18, 620);
    this._tone(520, 0.4, 'sine', 0.12, 1040, 0.04);
  }

  playPlayerHurt() {
    this._tone(180, 0.22, 'sawtooth', 0.15, 78);
  }

  playBossPhase() {
    this._tone(146.83, 0.65, 'sawtooth', 0.14, 110);
    this._tone(293.66, 0.55, 'triangle', 0.12, 220, 0.06);
  }

  playDialogueBlip(pitch = 480) {
    this._tone(pitch + (Math.random() * 50 - 25), 0.045, 'triangle', 0.045);
  }
}
