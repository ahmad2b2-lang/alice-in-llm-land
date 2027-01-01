// Procedural Web Audio API soundscape, 3-phase Queen of Weights boss soundtrack & SFX synthesizer (zero external assets)

const BIOME_SCALES = {
  meadow: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25], // C major pentatonic/lydian
  teaGarden: [293.66, 329.63, 369.99, 440.0, 493.88, 587.33, 659.25], // Whimsical D major
  embeddingForest: [293.66, 329.63, 349.23, 440.0, 523.25, 587.33, 698.46], // Dreamy D dorian
  contextCanyon: [261.63, 311.13, 349.23, 392.0, 466.16, 523.25], // Airy C minor/dorian bells
  queensCourt: [220.0, 246.94, 261.63, 329.63, 349.23, 415.3, 440.0], // Regal A harmonic minor
};

// Pitch lookup table for D Harmonic Minor boss composition ("Waltz of the Overfit Queen")
const N = {
  G1: 49.0,
  A1: 55.0,
  Bb1: 58.27,
  C2: 65.41,
  Cs2: 69.3,
  D2: 73.42,
  E2: 82.41,
  F2: 87.31,
  G2: 98.0,
  A2: 110.0,
  Bb2: 116.54,
  C3: 130.81,
  Cs3: 138.59,
  D3: 146.83,
  E3: 164.81,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  Bb3: 233.08,
  C4: 261.63,
  Cs4: 277.18,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  Fs4: 369.99,
  G4: 392.0,
  A4: 440.0,
  Bb4: 466.16,
  B4: 493.88,
  C5: 523.25,
  Cs5: 554.37,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  Fs5: 739.99,
  G5: 783.99,
  A5: 880.0,
  Bb5: 932.33,
  Cs6: 1108.73,
  D6: 1174.66,
};

// 8-bar baroque boss progression: Dm -> Bb -> Gm -> A7 | Dm -> C -> Bb -> A7
const BOSS_BARS = [
  { bass: N.D2, fifth: N.A2, arp: [N.D3, N.F3, N.A3, N.D4], chord: [N.D3, N.F3, N.A3], bell: N.D6 },
  { bass: N.Bb1, fifth: N.F2, arp: [N.Bb2, N.D3, N.F3, N.Bb3], chord: [N.Bb2, N.D3, N.F3], bell: N.Bb5 },
  { bass: N.G1, fifth: N.D2, arp: [N.G2, N.Bb2, N.D3, N.G3], chord: [N.G2, N.Bb2, N.D3], bell: N.G5 },
  { bass: N.A1, fifth: N.E2, arp: [N.A2, N.Cs3, N.E3, N.G3], chord: [N.A2, N.Cs3, N.E3], bell: N.Cs6 },
  { bass: N.D2, fifth: N.A2, arp: [N.D3, N.F3, N.A3, N.D4], chord: [N.D3, N.F3, N.A3], bell: N.D6 },
  { bass: N.C2, fifth: N.G2, arp: [N.C3, N.E3, N.G3, N.C4], chord: [N.C3, N.E3, N.G3], bell: N.A5 },
  { bass: N.Bb1, fifth: N.F2, arp: [N.Bb2, N.D3, N.F3, N.Bb3], chord: [N.Bb2, N.D3, N.F3], bell: N.F5 },
  { bass: N.A1, fifth: N.E2, arp: [N.A2, N.Cs3, N.E3, N.A3], chord: [N.A2, N.Cs3, N.E3], bell: N.Cs6 },
];

// 64-step dramatic baroque boss lead melody (0 = rest)
const BOSS_MELODY_MAIN = [
  // Bar 0 (Dm)
  N.D5, 0, N.F5, N.E5, N.D5, 0, N.A4, 0,
  // Bar 1 (Bb)
  N.Bb4, 0, N.D5, N.C5, N.Bb4, N.A4, N.G4, N.F4,
  // Bar 2 (Gm)
  N.G4, 0, N.Bb4, N.A4, N.G4, 0, N.D5, 0,
  // Bar 3 (A7)
  N.Cs5, 0, N.E5, N.D5, N.Cs5, N.A4, N.E4, 0,
  // Bar 4 (Dm)
  N.D5, N.E5, N.F5, 0, N.A5, N.G5, N.F5, N.E5,
  // Bar 5 (C)
  N.G5, 0, N.E5, N.D5, N.C5, 0, N.G5, 0,
  // Bar 6 (Bb)
  N.F5, N.E5, N.D5, 0, N.Bb4, N.C5, N.D5, N.F5,
  // Bar 7 (A7 turnaround)
  N.E5, 0, N.Cs5, N.A4, N.A4, N.Bb4, N.Cs5, N.E5,
];

// Phase II & III urgent counter-melody variation on alternating loops
const BOSS_MELODY_INTENSE = [
  // Bar 0 (Dm)
  N.A5, N.F5, N.D5, N.F5, N.A5, 0, N.G5, N.F5,
  // Bar 1 (Bb)
  N.F5, N.D5, N.Bb4, N.D5, N.F5, N.E5, N.D5, N.C5,
  // Bar 2 (Gm)
  N.D5, N.Bb4, N.G4, N.Bb4, N.D5, 0, N.F5, N.E5,
  // Bar 3 (A7)
  N.E5, N.Cs5, N.A4, N.Cs5, N.E5, N.G5, N.F5, N.E5,
  // Bar 4 (Dm)
  N.D6, 0, N.A5, N.F5, N.D5, N.E5, N.F5, N.A5,
  // Bar 5 (C)
  N.G5, N.E5, N.C5, N.E5, N.G5, 0, N.A5, N.G5,
  // Bar 6 (Bb)
  N.F5, N.D5, N.Bb4, N.D5, N.F5, N.G5, N.A5, N.Bb5,
  // Bar 7 (A7 finale run)
  N.A5, N.G5, N.F5, N.E5, N.Cs5, N.E5, N.A5, N.Cs6,
];

const ARP_ORDER = [0, 2, 1, 3, 2, 3, 1, 2];

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.compressor = null;
    this.musicBus = null;
    this.sfxBus = null;
    this._noiseBuffer = null;

    this.muted = false;
    this.started = false;
    this.currentBiome = 'meadow';
    this.bossActive = false;
    this.bossPhase = 1;
    this._musicTimer = null;
    this._stepIdx = 0;
    this._bossStep = 0;
    this._victoryPauseUntil = 0;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();

      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -14;
      this.compressor.knee.value = 18;
      this.compressor.ratio.value = 4;
      this.compressor.attack.value = 0.005;
      this.compressor.release.value = 0.16;

      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.36;

      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = 0.82;

      this.sfxBus = this.ctx.createGain();
      this.sfxBus.gain.value = 1.0;

      this.musicBus.connect(this.master);
      this.sfxBus.connect(this.master);
      this.master.connect(this.compressor);
      this.compressor.connect(this.ctx.destination);

      this._createNoiseBuffer();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.started && this.ctx) {
      this.started = true;
      this._scheduleNextTick(this.bossActive ? 120 : 550);
    }
  }

  _createNoiseBuffer() {
    if (!this.ctx) return;
    const len = Math.floor(this.ctx.sampleRate * 0.35);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this._noiseBuffer = buf;
  }

  setBiome(biomeId) {
    if (BIOME_SCALES[biomeId]) {
      this.currentBiome = biomeId;
    }
  }

  setBossMusic(active, phase = 1) {
    const nextActive = Boolean(active);
    const nextPhase = Math.max(1, Math.min(3, Math.round(phase)));
    const wasActive = this.bossActive;

    this.bossActive = nextActive;
    this.bossPhase = nextPhase;

    if (nextActive) {
      this.unlock();
      if (!wasActive) {
        this._bossStep = 0;
        this._victoryPauseUntil = 0;
        this._scheduleNextTick(140);
      }
    } else if (wasActive) {
      this._bossStep = 0;
      this._scheduleNextTick(900);
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.36, this.ctx.currentTime, 0.05);
    }
    return this.muted;
  }

  _scheduleNextTick(delayMs) {
    if (this._musicTimer) {
      clearTimeout(this._musicTimer);
      this._musicTimer = null;
    }
    if (!this.started) return;
    this._musicTimer = window.setTimeout(() => this._tickMusic(), delayMs);
  }

  _tickMusic() {
    if (this.bossActive) {
      if (this.ctx && !this.muted && this.ctx.state === 'running') {
        this._playBossStep(this._bossStep);
        this._bossStep++;
      }
      // Escalating tempo across the 3 Queen of Weights boss phases:
      // Phase I: ~136 BPM (220ms) | Phase II: ~154 BPM (195ms) | Phase III: ~172 BPM (174ms)
      const stepMs = this.bossPhase === 1 ? 220 : this.bossPhase === 2 ? 195 : 174;
      this._scheduleNextTick(stepMs);
      return;
    }

    // Calm ambient biome music-box / harpsichord exploration loop
    if (
      this.ctx &&
      !this.muted &&
      this.ctx.state === 'running' &&
      this.ctx.currentTime >= this._victoryPauseUntil
    ) {
      const pattern = [0, 2, 4, 2, 5, 3, 1, 4];
      const scale = BIOME_SCALES[this.currentBiome] || BIOME_SCALES.meadow;
      const idx = pattern[this._stepIdx % pattern.length];
      const freq = scale[idx % scale.length];

      if (this.currentBiome === 'queensCourt') {
        // Foreboding regal harpsichord motif inside the Crimson Court before battle
        this._harpsichord(freq, 0.55, 0.052, 0);
        if (this._stepIdx % 4 === 0) {
          this._bass(scale[0] * 0.5, 0.9, 0.065, 0);
        }
      } else {
        this._tone(freq, 0.9, 'triangle', 0.048, null, 0, this.musicBus);
        this._tone(freq * 2, 0.45, 'sine', 0.018, null, 0.01, this.musicBus);
        if (this._stepIdx % 4 === 0) {
          this._tone(scale[0] * 0.5, 1.4, 'sine', 0.05, null, 0, this.musicBus);
        }
      }
      this._stepIdx++;
    }

    const tempo = this.currentBiome === 'queensCourt' ? 440 : 620;
    this._scheduleNextTick(tempo);
  }

  // ======================================================
  // 3-PHASE BOSS SEQUENCER ("Waltz of the Overfit Queen")
  // ======================================================
  _playBossStep(step) {
    const stepInLoop = step % 64;
    const barIdx = Math.floor(stepInLoop / 8);
    const beat = stepInLoop % 8; // 8 eighth-notes per 4/4 bar
    const bar = BOSS_BARS[barIdx];
    const phase = this.bossPhase;
    const stepSec = (phase === 1 ? 220 : phase === 2 ? 195 : 174) / 1000;

    // 1. ORCHESTRAL TIMPANI & MARCHING PERCUSSION
    if (beat === 0) {
      this._timpani(bar.bass * 1.5, 0.24, phase === 3 ? 0.24 : 0.2);
    } else if (beat === 3 || beat === 6) {
      this._timpani(bar.bass * 1.5, 0.16, phase >= 2 ? 0.14 : 0.1);
    } else if (phase === 3 && (beat === 2 || beat === 5)) {
      this._timpani(bar.fifth, 0.13, 0.11);
    }

    // Driving royal snare & hi-hat march (Phase II & III)
    if (phase >= 2) {
      if (beat === 2 || beat === 6) {
        this._snare(phase === 3 ? 0.13 : 0.095, 0);
      } else if (beat % 2 === 1) {
        this._hihat(phase === 3 ? 0.048 : 0.032, 0);
      }
      // Dramatic turnaround snare roll at end of 4-bar phrases!
      if ((barIdx === 3 || barIdx === 7) && beat >= 6) {
        this._snare(0.085, stepSec * 0.5);
      }
    } else if (beat === 4) {
      // Subtle rim accent in Phase I
      this._hihat(0.028, 0);
    }

    // 2. CELLO / SUB-BASS OSTINATO
    const bassFreq = beat === 0 || beat === 4 ? bar.bass : beat % 2 === 0 ? bar.fifth : bar.bass * 2;
    if (beat % 2 === 0 || phase >= 2) {
      this._bass(bassFreq, stepSec * (beat % 2 === 0 ? 1.5 : 0.85), phase === 3 ? 0.145 : 0.125, 0);
    }

    // 3. BAROQUE HARPSICHORD ARPEGGIO ENGINE
    const arpFreq = bar.arp[ARP_ORDER[beat]];
    this._harpsichord(arpFreq, stepSec * 1.35, phase === 1 ? 0.075 : 0.082, 0);
    // Double-time 16th-note baroque ornaments in Phase II & III!
    if (phase >= 2 && (beat % 2 === 1 || phase === 3)) {
      const ornament = bar.arp[(ARP_ORDER[beat] + 1) % 4] * (phase === 3 && beat >= 4 ? 2 : 1);
      this._harpsichord(ornament, stepSec * 0.75, 0.052, stepSec * 0.5);
    }

    // 4. SOARING ROYAL LEAD MELODY (Violin / Brass Synth)
    const useIntense = phase === 3 || (phase === 2 && Math.floor(step / 64) % 2 === 1);
    const melodyArr = useIntense ? BOSS_MELODY_INTENSE : BOSS_MELODY_MAIN;
    const leadFreq = melodyArr[stepInLoop];
    if (leadFreq > 0) {
      // Sustain into the next step if followed by a rest
      const nextIsRest = melodyArr[(stepInLoop + 1) % 64] === 0;
      const leadDur = nextIsRest ? stepSec * 1.85 : stepSec * 0.96;
      this._lead(leadFreq, leadDur, phase === 3 ? 0.115 : 0.095, 0);

      // Phase III heroic lower-octave / fifth power layer on strong beats
      if (phase === 3 && beat % 2 === 0) {
        this._lead(leadFreq * 0.5, leadDur * 0.9, 0.055, 0);
      }
    }

    // 5. PHASE II BIAS-CRYSTAL CHIMES & PHASE III CATHEDRAL ORGAN SWELLS
    if (phase === 2 && beat === 0) {
      this._tone(bar.bell, stepSec * 2.2, 'sine', 0.048, null, 0, this.musicBus);
      this._tone(bar.bell * 1.5, stepSec * 1.2, 'triangle', 0.02, null, 0.02, this.musicBus);
    }
    if (phase === 3 && beat === 0) {
      this._organChord(bar.chord, stepSec * 5.2, 0.042, 0);
    }
  }

  // ======================================================
  // SYNTHESIZED INSTRUMENTS (MUSIC BUS)
  // ======================================================
  _harpsichord(freq, duration, vol = 0.08, delay = 0) {
    if (!this.ctx || !this.musicBus || this.muted) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(4200, freq * 7.5), now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(320, freq * 1.6), now + duration);
    filter.Q.value = 1.6;

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicBus);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  _bass(freq, duration, vol = 0.13, delay = 0) {
    if (!this.ctx || !this.musicBus || this.muted) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const sub = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, now);
    sub.type = 'triangle';
    sub.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, now);
    filter.frequency.exponentialRampToValueAtTime(160, now + duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    sub.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicBus);

    osc.start(now);
    sub.start(now);
    osc.stop(now + duration + 0.03);
    sub.stop(now + duration + 0.03);
  }

  _lead(freq, duration, vol = 0.1, delay = 0) {
    if (!this.ctx || !this.musicBus || this.muted) return;
    const now = this.ctx.currentTime + delay;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(freq, now);
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 1.0035, now); // Warm string chorus detune

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(3400, freq * 4.2), now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(700, freq * 2.1), now + duration);
    filter.Q.value = 1.2;

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.022);
    gain.gain.setValueAtTime(vol * 0.82, now + Math.max(0.03, duration * 0.65));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicBus);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration + 0.03);
    osc2.stop(now + duration + 0.03);
  }

  _organChord(freqs, duration, vol = 0.04, delay = 0) {
    if (!this.ctx || !this.musicBus || this.muted) return;
    const now = this.ctx.currentTime + delay;
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(920, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    filter.connect(gain);
    gain.connect(this.musicBus);

    for (const f of freqs) {
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now);
      osc.connect(filter);
      osc.start(now);
      osc.stop(now + duration + 0.04);
    }
  }

  _timpani(pitch = 110, duration = 0.24, vol = 0.2, delay = 0) {
    if (!this.ctx || !this.musicBus || this.muted) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(Math.max(85, pitch * 1.45), now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(44, pitch * 0.62), now + duration * 0.7);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.musicBus);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  _snare(vol = 0.1, delay = 0) {
    if (!this.ctx || !this.musicBus || !this._noiseBuffer || this.muted) return;
    const now = this.ctx.currentTime + delay;

    const src = this.ctx.createBufferSource();
    src.buffer = this._noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1900, now);
    bp.Q.value = 0.9;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);

    src.connect(bp);
    bp.connect(gain);
    gain.connect(this.musicBus);
    src.start(now);
    src.stop(now + 0.13);

    // Snare body snap
    this._tone(195, 0.06, 'triangle', vol * 0.55, 110, delay, this.musicBus);
  }

  _hihat(vol = 0.035, delay = 0) {
    if (!this.ctx || !this.musicBus || !this._noiseBuffer || this.muted) return;
    const now = this.ctx.currentTime + delay;
    const src = this.ctx.createBufferSource();
    src.buffer = this._noiseBuffer;

    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(6400, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);

    src.connect(hp);
    hp.connect(gain);
    gain.connect(this.musicBus);
    src.start(now);
    src.stop(now + 0.06);
  }

  // ======================================================
  // GENERAL TONE HELPER & GAMEPLAY SFX
  // ======================================================
  _tone(freq, duration, type = 'sine', vol = 0.2, slideTo = null, delay = 0, dest = null) {
    if (!this.ctx || !this.master || this.muted) return;
    const target = dest || this.sfxBus || this.master;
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
    gain.connect(target);
    osc.start(now);
    osc.stop(now + duration + 0.02);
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

  playBossPhase(phase = 1) {
    // Dramatic royal timpani + brass fanfare sting when entering a boss phase
    const root = phase === 1 ? N.D3 : phase === 2 ? N.E3 : N.F3;
    this._timpani(N.D2 * 1.6, 0.32, 0.24, 0);
    this._timpani(N.A1 * 1.6, 0.38, 0.26, 0.14);
    this._tone(root, 0.48, 'sawtooth', 0.14, root * 0.92, 0.04);
    this._tone(root * 1.5, 0.52, 'triangle', 0.13, root * 2, 0.12);
  }

  playShieldBreak() {
    // Shimmering Bias-Crystal shatter + heroic chord
    const shatter = [N.D6, N.A5, N.F5, N.D5, N.A5];
    shatter.forEach((f, i) => this._tone(f, 0.26, 'sine', 0.14, f * 0.92, i * 0.045));
    this._snare(0.14, 0);
  }

  playBossVictory() {
    // Triumphant D-Major royal alignment fanfare resolving D Harmonic Minor!
    if (this.ctx) {
      this._victoryPauseUntil = this.ctx.currentTime + 2.5;
    }
    const fanfare = [
      { f: N.D4, t: 0.0, d: 0.22 },
      { f: N.Fs4, t: 0.14, d: 0.22 },
      { f: N.A4, t: 0.28, d: 0.24 },
      { f: N.D5, t: 0.44, d: 0.42 },
      { f: N.B4, t: 0.78, d: 0.22 },
      { f: N.Cs5, t: 0.96, d: 0.24 },
      { f: N.D5, t: 1.16, d: 0.95 },
      { f: N.Fs5, t: 1.16, d: 0.95 },
      { f: N.A5, t: 1.16, d: 0.95 },
    ];
    for (const n of fanfare) {
      this._tone(n.f, n.d, 'triangle', 0.14, null, n.t);
      this._tone(n.f * 2, n.d * 0.65, 'sine', 0.055, null, n.t + 0.01);
    }
    this._timpani(N.D2 * 1.6, 0.42, 0.22, 1.16);
  }

  playDialogueBlip(pitch = 480) {
    this._tone(pitch + (Math.random() * 50 - 25), 0.045, 'triangle', 0.045);
  }
}
