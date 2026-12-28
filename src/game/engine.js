import * as THREE from 'three';
import { BIOMES, TEMPERATURE_MODES, detectBiome } from './data.js';
import { createWorldTextures } from './textures.js';
import { buildLLMWorld } from './world.js';
import {
  buildAllNPCs,
  buildInitialEnemies,
  createAliceModel,
  spawnEnemy,
} from './entities.js';
import { SoundEngine } from './audio.js';
import { StorybookUI } from './ui.js';

export class AliceGameEngine {
  constructor(container) {
    this.container = container;
    this.sound = new SoundEngine();

    // Three.js Scene & Renderer
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(BIOMES.meadow.fogColor, BIOMES.meadow.fogDensity);

    this.camera = new THREE.PerspectiveCamera(
      56,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.2,
      360
    );

    const isMobileHint =
      window.matchMedia?.('(pointer: coarse)')?.matches ||
      'ontouchstart' in window ||
      (navigator.maxTouchPoints || 0) > 0 ||
      window.innerWidth <= 840;

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobileHint ? 1.5 : 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;
    container.appendChild(this.renderer.domElement);
    this.isMobileHint = isMobileHint;

    // Build textures, world, Alice, NPCs, Enemies
    this.textures = createWorldTextures();
    this.world = buildLLMWorld(this.scene, this.textures);
    this.alice = createAliceModel(this.textures);
    this.scene.add(this.alice.mesh);

    this.npcs = buildAllNPCs(this.scene, this.world.getTerrainHeight, this.textures);
    this.enemies = buildInitialEnemies(this.scene, this.textures, this.world.getTerrainHeight);

    // Game progression & RPG State
    this.started = false;
    this.elapsed = 0;
    this.currentBiome = BIOMES.meadow;
    this.targetFogColor = new THREE.Color(BIOMES.meadow.fogColor);

    this.state = {
      level: 1,
      xp: 0,
      xpToNext: 100,
      hp: 100,
      maxHp: 100,
      mp: 100,
      maxMp: 100,
      tempIndex: 1, // Balanced 0.7
      shards: { coherence: false, meaning: false, memory: false },
      get shardsCount() {
        return (
          (this.shards.coherence ? 1 : 0) +
          (this.shards.meaning ? 1 : 0) +
          (this.shards.memory ? 1 : 0)
        );
      },
      teaCubesCollected: 0,
      forestAnchorsPurged: 0,
      canyonObelisksLit: 0,
      collectedTokens: new Set(),
      unlockedCharms: new Set(),
      equippedCharms: new Set(),
      flags: {
        metRabbit: false,
        teaStarted: false,
        forestStarted: false,
        canyonStarted: false,
      },
      queenDefeated: false,
      foesAligned: 0,
    };

    // Player physics & movement state (spawn facing Rabbit & Token Well in Prompt Meadow)
    this.player = {
      x: 0,
      y: this.world.getSurfaceHeight(0, 6) + 0.05,
      z: 6,
      vx: 0,
      vy: 0,
      vz: 0,
      facing: Math.PI, // Facing North (-Z) toward the Token Well & Signpost
      grounded: true,
      jumpsUsed: 0,
      dashTimer: 0,
      dashCooldown: 0,
      castCooldown: 0,
      healCooldown: 0,
      pulseCooldown: 0,
      shieldTimer: 0,
      invulnTimer: 0,
    };

    // Camera orbit angles (yaw=0 looks North toward -Z)
    this.cam = {
      yaw: 0,
      pitch: 0.34,
      distance: 10.5,
      targetPos: new THREE.Vector3(0, 2, 6),
    };

    // Combat pools
    this.projectiles = [];
    this.particles = [];
    this.waveRings = [];

    // Boss Encounter State (Queen of Weights)
    this.boss = {
      active: false,
      npc: this.npcs.find((n) => n.id === 'queen'),
      hp: 420,
      maxHp: 420,
      phase: 1,
      attackTimer: 1.5,
      waveTimer: 3.5,
      stunTimer: 0,
      shielded: false,
      crystals: [],
      crystalsRemaining: 0,
      orbitAngle: 0,
    };

    // Input Tracking
    this.keys = new Set();
    this.dragging = false;
    this.dragMoved = false;
    this.lastMouse = { x: 0, y: 0 };
    this.nearestInteractable = null;

    // Mobile multi-touch state
    this.touchJoy = { active: false, id: null, x: 0, z: 0, originX: 0, originY: 0, maxR: 42 };
    this.touchCam = { id: null, lastX: 0, lastY: 0, moved: false, pinchDist: null };
    this.touchBoltHeld = false;

    // UI Controller
    this.ui = new StorybookUI({
      onStart: () => this.startGame(),
      onDialogueAction: (act) => this.handleDialogueAction(act),
      onCycleTemp: () => this.cycleTemperature(),
      onAbility: (name) => this.triggerAbility(name),
      onToggleAudio: () => {
        this.sound.unlock();
        return this.sound.toggleMute();
      },
      onToggleJournal: () => this.ui.toggleJournal(this.state),
      onInteractClick: () => this.tryInteract(),
      onToggleCharm: (id) => this.toggleCharm(id),
    });

    if (this.isMobileHint) {
      this.ui.setTouchMode(true);
    }

    this._bindInputs();
    this._bindTouchControls();
    this._placeAliceMesh();
    this.ui.updateVitals(this.state);

    // Start render loop
    this.lastFrame = performance.now();
    this._loop = this._loop.bind(this);
    requestAnimationFrame(this._loop);
  }

  startGame() {
    this.started = true;
    this.sound.unlock();
    this.sound.playShrineActivate();
    this.ui.showBiomeBanner(BIOMES.meadow);
    this.ui.addToast(
      'Welcome to LLM Land!',
      this.ui.touchMode
        ? 'Steer with the thumbstick, swipe the screen to look around, and tap Speak near the White Rabbit!'
        : 'Speak with the White Rabbit [E] right ahead near the Token Well.'
    );
  }

  _bindInputs() {
    window.addEventListener('resize', () => {
      const w = this.container.clientWidth;
      const h = Math.max(1, this.container.clientHeight);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    });

    window.addEventListener('keydown', (e) => {
      const code = e.code;
      this.keys.add(code);

      if (!this.started) {
        if (code === 'Enter' && !this.ui.controlsOpen) {
          document.getElementById('btn-start-game').click();
        }
        return;
      }

      this.sound.unlock();

      if (code === 'Escape') {
        if (this.ui.dialogueOpen) this.ui.closeDialogue();
        else if (this.ui.journalOpen) this.ui.closeJournal();
        else if (this.ui.controlsOpen) this.ui.closeControls();
        return;
      }

      if (this.ui.dialogueOpen) {
        if (code === 'Digit1') this.ui.selectDialogueChoice(0, this.sound);
        else if (code === 'Digit2') this.ui.selectDialogueChoice(1, this.sound);
        else if (code === 'Digit3') this.ui.selectDialogueChoice(2, this.sound);
        else if (code === 'Space' || code === 'KeyE' || code === 'Enter') {
          if (!this.ui.typingDone) this.ui._finishTypingNow();
          else this.ui.selectDialogueChoice(0, this.sound);
        }
        return;
      }

      if (code === 'KeyM') {
        this.ui.toggleJournal(this.state);
        return;
      }
      if (code === 'KeyH') {
        if (this.ui.controlsOpen) this.ui.closeControls();
        else this.ui.openControls();
        return;
      }
      if (code === 'KeyN') {
        const muted = this.sound.toggleMute();
        document.getElementById('audio-btn-label').textContent = muted ? 'Muted' : 'Sound On';
        return;
      }

      if (this.ui.isModalBlocking()) return;

      if (code === 'Space') {
        e.preventDefault();
        this.tryJump();
      } else if (code === 'ShiftLeft' || code === 'ShiftRight') {
        this.triggerAbility('dash');
      } else if (code === 'KeyE') {
        this.tryInteract();
      } else if (code === 'KeyJ' || code === 'KeyF') {
        this.triggerAbility('bolt');
      } else if (code === 'Digit1') {
        this.cycleTemperature();
      } else if (code === 'Digit2') {
        this.triggerAbility('heal');
      } else if (code === 'Digit3') {
        this.triggerAbility('pulse');
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });

    // Camera drag + quick-click to cast Ground-Truth Bolt
    const canvasEl = this.renderer.domElement;
    canvasEl.addEventListener('mousedown', (e) => {
      if (!this.started || this.ui.isModalBlocking()) return;
      this.sound.unlock();
      this.dragging = true;
      this.dragMoved = false;
      this.lastMouse.x = e.clientX;
      this.lastMouse.y = e.clientY;
      this.container.classList.add('dragging');
    });

    window.addEventListener('mousemove', (e) => {
      if (!this.dragging) return;
      const dx = e.clientX - this.lastMouse.x;
      const dy = e.clientY - this.lastMouse.y;
      if (Math.abs(dx) + Math.abs(dy) > 3) this.dragMoved = true;
      this.cam.yaw += dx * 0.0065;
      this.cam.pitch = THREE.MathUtils.clamp(this.cam.pitch + dy * 0.005, 0.1, 1.05);
      this.lastMouse.x = e.clientX;
      this.lastMouse.y = e.clientY;
    });

    window.addEventListener('mouseup', (e) => {
      if (!this.dragging) return;
      this.dragging = false;
      this.container.classList.remove('dragging');
      if (!this.dragMoved && e.button === 0 && this.started && !this.ui.isModalBlocking()) {
        this.triggerAbility('bolt');
      }
    });

    canvasEl.addEventListener('contextmenu', (e) => e.preventDefault());

    canvasEl.addEventListener(
      'wheel',
      (e) => {
        if (!this.started || this.ui.isModalBlocking()) return;
        this.cam.distance = THREE.MathUtils.clamp(this.cam.distance + e.deltaY * 0.008, 6.5, 17);
      },
      { passive: true }
    );
  }

  _bindTouchControls() {
    const canvasEl = this.renderer.domElement;
    const joyEl = document.getElementById('touch-joystick');
    const knobEl = document.getElementById('touch-joystick-knob');

    // Auto-enable Touch Mode on first real touch interaction
    window.addEventListener(
      'touchstart',
      () => {
        this.sound.unlock();
        if (!this.ui.touchMode) {
          this.ui.setTouchMode(true);
        }
      },
      { passive: true, once: true }
    );

    const updateJoyFromPoint = (clientX, clientY) => {
      const dx = clientX - this.touchJoy.originX;
      const dy = clientY - this.touchJoy.originY;
      const dist = Math.hypot(dx, dy);
      const maxR = this.touchJoy.maxR;
      const clamped = Math.min(dist, maxR);
      const angle = Math.atan2(dy, dx);
      const kx = Math.cos(angle) * clamped;
      const ky = Math.sin(angle) * clamped;
      if (knobEl) {
        knobEl.style.transform = `translate(${kx.toFixed(1)}px, ${ky.toFixed(1)}px)`;
      }
      // Deadzone of 12%
      const norm = clamped / maxR;
      if (norm < 0.12) {
        this.touchJoy.x = 0;
        this.touchJoy.z = 0;
      } else {
        this.touchJoy.x = kx / maxR;
        this.touchJoy.z = -ky / maxR; // Up on screen = forward (+Z input)
      }
    };

    const resetJoy = () => {
      this.touchJoy.active = false;
      this.touchJoy.id = null;
      this.touchJoy.x = 0;
      this.touchJoy.z = 0;
      if (knobEl) knobEl.style.transform = 'translate(0px, 0px)';
    };

    if (joyEl) {
      joyEl.addEventListener(
        'touchstart',
        (e) => {
          if (!this.started || this.ui.isModalBlocking()) return;
          e.preventDefault();
          this.sound.unlock();
          const t = e.changedTouches[0];
          const rect = joyEl.getBoundingClientRect();
          this.touchJoy.active = true;
          this.touchJoy.id = t.identifier;
          this.touchJoy.originX = rect.left + rect.width / 2;
          this.touchJoy.originY = rect.top + rect.height / 2;
          updateJoyFromPoint(t.clientX, t.clientY);
        },
        { passive: false }
      );

      joyEl.addEventListener(
        'touchmove',
        (e) => {
          if (!this.touchJoy.active) return;
          e.preventDefault();
          for (const t of e.changedTouches) {
            if (t.identifier === this.touchJoy.id) {
              updateJoyFromPoint(t.clientX, t.clientY);
              break;
            }
          }
        },
        { passive: false }
      );

      const endJoyTouch = (e) => {
        for (const t of e.changedTouches) {
          if (t.identifier === this.touchJoy.id) {
            resetJoy();
            break;
          }
        }
      };
      joyEl.addEventListener('touchend', endJoyTouch, { passive: true });
      joyEl.addEventListener('touchcancel', endJoyTouch, { passive: true });

      // Mouse support for joystick when Touch Mode is toggled on desktop
      joyEl.addEventListener('mousedown', (e) => {
        if (!this.started || this.ui.isModalBlocking()) return;
        e.stopPropagation();
        const rect = joyEl.getBoundingClientRect();
        this.touchJoy.active = true;
        this.touchJoy.id = 'mouse';
        this.touchJoy.originX = rect.left + rect.width / 2;
        this.touchJoy.originY = rect.top + rect.height / 2;
        updateJoyFromPoint(e.clientX, e.clientY);
      });
      window.addEventListener('mousemove', (e) => {
        if (this.touchJoy.active && this.touchJoy.id === 'mouse') {
          updateJoyFromPoint(e.clientX, e.clientY);
        }
      });
      window.addEventListener('mouseup', () => {
        if (this.touchJoy.active && this.touchJoy.id === 'mouse') {
          resetJoy();
        }
      });
    }

    // Touch Camera Orbit & Two-Finger Pinch-to-Zoom on 3D Canvas
    canvasEl.addEventListener(
      'touchstart',
      (e) => {
        if (!this.started || this.ui.isModalBlocking()) return;
        e.preventDefault();
        this.sound.unlock();
        if (e.touches.length === 2) {
          const [t0, t1] = e.touches;
          this.touchCam.pinchDist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
          this.touchCam.id = null;
          return;
        }
        if (this.touchCam.id === null) {
          const t = e.changedTouches[0];
          this.touchCam.id = t.identifier;
          this.touchCam.lastX = t.clientX;
          this.touchCam.lastY = t.clientY;
          this.touchCam.moved = false;
        }
      },
      { passive: false }
    );

    canvasEl.addEventListener(
      'touchmove',
      (e) => {
        if (!this.started || this.ui.isModalBlocking()) return;
        e.preventDefault();
        if (e.touches.length === 2 && this.touchCam.pinchDist !== null) {
          const [t0, t1] = e.touches;
          const d = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
          const delta = this.touchCam.pinchDist - d;
          this.cam.distance = THREE.MathUtils.clamp(this.cam.distance + delta * 0.03, 6.5, 17);
          this.touchCam.pinchDist = d;
          return;
        }
        for (const t of e.changedTouches) {
          if (t.identifier === this.touchCam.id) {
            const dx = t.clientX - this.touchCam.lastX;
            const dy = t.clientY - this.touchCam.lastY;
            if (Math.abs(dx) + Math.abs(dy) > 4) this.touchCam.moved = true;
            this.cam.yaw += dx * 0.0085;
            this.cam.pitch = THREE.MathUtils.clamp(this.cam.pitch + dy * 0.006, 0.1, 1.05);
            this.touchCam.lastX = t.clientX;
            this.touchCam.lastY = t.clientY;
            break;
          }
        }
      },
      { passive: false }
    );

    const endCamTouch = (e) => {
      if (e.touches.length < 2) this.touchCam.pinchDist = null;
      for (const t of e.changedTouches) {
        if (t.identifier === this.touchCam.id) {
          if (!this.touchCam.moved && this.started && !this.ui.isModalBlocking()) {
            this.triggerAbility('bolt');
          }
          this.touchCam.id = null;
          break;
        }
      }
    };
    canvasEl.addEventListener('touchend', endCamTouch, { passive: true });
    canvasEl.addEventListener('touchcancel', endCamTouch, { passive: true });

    // Ergonomic Right-Thumb Touch Action Buttons
    const bindTapBtn = (id, fn) => {
      const btn = document.getElementById(id);
      if (!btn) return;
      btn.addEventListener(
        'touchstart',
        (e) => {
          e.preventDefault();
          e.stopPropagation();
          this.sound.unlock();
          btn.classList.add('pressed');
          fn();
        },
        { passive: false }
      );
      const release = () => btn.classList.remove('pressed');
      btn.addEventListener('touchend', release, { passive: true });
      btn.addEventListener('touchcancel', release, { passive: true });
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (e.detail > 0) fn();
      });
    };

    bindTapBtn('touch-btn-jump', () => this.tryJump());
    bindTapBtn('touch-btn-dash', () => this.triggerAbility('dash'));
    bindTapBtn('touch-btn-temp', () => this.cycleTemperature());
    bindTapBtn('touch-btn-heal', () => this.triggerAbility('heal'));
    bindTapBtn('touch-btn-pulse', () => this.triggerAbility('pulse'));

    // Primary Cast Bolt button supports both single tap and hold-to-auto-cast!
    const boltBtn = document.getElementById('touch-btn-bolt');
    if (boltBtn) {
      boltBtn.addEventListener(
        'touchstart',
        (e) => {
          e.preventDefault();
          e.stopPropagation();
          this.sound.unlock();
          boltBtn.classList.add('pressed');
          this.touchBoltHeld = true;
          this.triggerAbility('bolt');
        },
        { passive: false }
      );
      const endBolt = () => {
        boltBtn.classList.remove('pressed');
        this.touchBoltHeld = false;
      };
      boltBtn.addEventListener('touchend', endBolt, { passive: true });
      boltBtn.addEventListener('touchcancel', endBolt, { passive: true });
      boltBtn.addEventListener('mousedown', (e) => {
        e.stopPropagation();
        this.touchBoltHeld = true;
        this.triggerAbility('bolt');
      });
      window.addEventListener('mouseup', () => {
        this.touchBoltHeld = false;
      });
    }
  }

  // ==========================
  // RPG STATS & CHARMS
  // ==========================
  hasCharm(id) {
    return this.state.equippedCharms.has(id);
  }

  recalcMaxStats() {
    const levelBonusHp = (this.state.level - 1) * 14;
    const charmHp = this.hasCharm('charm-tweedle') ? 35 : 0;
    const oldMax = this.state.maxHp;
    this.state.maxHp = 100 + levelBonusHp + charmHp;
    if (this.state.maxHp > oldMax) {
      this.state.hp += this.state.maxHp - oldMax;
    }
    this.state.hp = Math.min(this.state.hp, this.state.maxHp);
    this.state.maxMp = 100 + (this.state.level - 1) * 10;
    this.ui.updateVitals(this.state);
  }

  unlockCharm(id, name) {
    if (this.state.unlockedCharms.has(id)) return;
    this.state.unlockedCharms.add(id);
    this.state.equippedCharms.add(id);
    this.recalcMaxStats();
    this.ui.addToast('Wonderland Charm Earned!', `${name} equipped automatically.`);
  }

  toggleCharm(id) {
    if (!this.state.unlockedCharms.has(id)) return;
    if (this.state.equippedCharms.has(id)) {
      this.state.equippedCharms.delete(id);
    } else {
      this.state.equippedCharms.add(id);
    }
    this.recalcMaxStats();
  }

  grantXP(amount, worldPos = null) {
    const bonus = this.hasCharm('charm-cheshire') ? 1.25 : 1.0;
    const total = Math.round(amount * bonus);
    this.state.xp += total;
    if (worldPos) {
      this.spawnWorldText(worldPos, `+${total} XP`, 'xp');
    }
    while (this.state.xp >= this.state.xpToNext) {
      this.state.xp -= this.state.xpToNext;
      this.state.level += 1;
      this.state.xpToNext = Math.round(this.state.xpToNext * 1.32);
      this.recalcMaxStats();
      this.state.hp = this.state.maxHp;
      this.state.mp = this.state.maxMp;
      this.sound.playLevelUp();
      this.spawnParticles(
        new THREE.Vector3(this.player.x, this.player.y + 1.2, this.player.z),
        0xf7cf56,
        24,
        6
      );
      this.ui.addToast(`Context Level ${this.state.level}!`, 'Max Coherence, Attention & Bolt Power increased!');
    }
    this.ui.updateVitals(this.state);
  }

  // ==========================
  // ABILITIES & TEMPERATURE
  // ==========================
  cycleTemperature() {
    this.state.tempIndex = (this.state.tempIndex + 1) % TEMPERATURE_MODES.length;
    const mode = TEMPERATURE_MODES[this.state.tempIndex];
    this.alice.setTempColor(mode.boltColor);
    this.sound.playCast(mode.id);
    this.spawnParticles(
      new THREE.Vector3(this.player.x, this.player.y + 1.4, this.player.z),
      mode.boltColor,
      12,
      3.5
    );
    this.ui.updateVitals(this.state);
    this.ui.addToast(`Temperature: ${mode.label}`, mode.desc);
  }

  tryJump() {
    const mode = TEMPERATURE_MODES[this.state.tempIndex];
    const maxJumps = 2;
    if (this.player.grounded || this.player.jumpsUsed < maxJumps) {
      const isDouble = !this.player.grounded;
      this.player.vy = (isDouble ? 9.6 : 10.6) * mode.jumpMul;
      this.player.grounded = false;
      this.player.jumpsUsed += 1;
      this.sound.playJump(isDouble);
      this.spawnParticles(
        new THREE.Vector3(this.player.x, this.player.y + 0.25, this.player.z),
        isDouble ? mode.boltColor : 0xfaf3df,
        10,
        3.2
      );
    }
  }

  triggerAbility(name) {
    if (this.ui.isModalBlocking()) return;

    if (name === 'dash') {
      if (this.player.dashCooldown > 0 || this.state.mp < 12) return;
      this.state.mp -= 12;
      this.player.dashTimer = 0.22;
      this.player.dashCooldown = this.hasCharm('charm-rabbit') ? 0.85 : 1.25;
      this.player.invulnTimer = Math.max(this.player.invulnTimer, 0.35);
      this.sound.playDash();
      this.spawnParticles(
        new THREE.Vector3(this.player.x, this.player.y + 1.0, this.player.z),
        0x66c4eb,
        14,
        4.5
      );
      this.ui.updateVitals(this.state);
      return;
    }

    if (name === 'heal') {
      if (this.player.healCooldown > 0 || this.state.mp < 30) return;
      this.state.mp -= 30;
      const healAmt = Math.round(this.state.maxHp * 0.45);
      this.state.hp = Math.min(this.state.maxHp, this.state.hp + healAmt);
      this.player.shieldTimer = this.hasCharm('charm-tweedle') ? 8.0 : 6.0;
      this.player.healCooldown = 8.0;
      this.sound.playHeal();
      this.ui.flashScreen('heal');
      this.spawnWorldText(
        new THREE.Vector3(this.player.x, this.player.y + 2.4, this.player.z),
        `+${healAmt} Coherence`,
        'heal'
      );
      this.spawnParticles(
        new THREE.Vector3(this.player.x, this.player.y + 1.2, this.player.z),
        0x52c79a,
        20,
        4.5
      );
      this.ui.updateVitals(this.state);
      return;
    }

    if (name === 'pulse') {
      if (this.player.pulseCooldown > 0 || this.state.mp < 35) return;
      this.state.mp -= 35;
      this.player.pulseCooldown = 6.5;
      this.alice.triggerSwing();
      this.sound.playPulse();

      // Expanding visual Alignment shockwave ring
      const ringGeo = new THREE.TorusGeometry(1.0, 0.14, 8, 32);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xf4c855,
        transparent: true,
        opacity: 0.9,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(this.player.x, this.player.y + 0.55, this.player.z);
      this.scene.add(ring);
      this.waveRings.push({
        mesh: ring,
        mat: ringMat,
        friendly: true,
        radius: 1.0,
        maxRadius: 9.5,
        speed: 22,
        damage: 34 + this.state.level * 5,
        hitSet: new Set(),
      });

      this.ui.updateVitals(this.state);
      return;
    }

    if (name === 'bolt') {
      if (this.player.castCooldown > 0) return;
      const mode = TEMPERATURE_MODES[this.state.tempIndex];
      this.player.castCooldown = 0.28;
      this.alice.triggerSwing();
      this.sound.playCast(mode.id);

      // Compute aim direction (soft lock onto nearest live enemy/boss/crystal in front!)
      const forward = new THREE.Vector3(Math.sin(this.cam.yaw), 0, -Math.cos(this.cam.yaw)).normalize();
      let aimDir = forward.clone();
      let bestTarget = null;
      let bestScore = 24;

      const candidates = [];
      for (const e of this.enemies) {
        if (e.alive) candidates.push({ pos: new THREE.Vector3(e.x, e.y + 1.3, e.z) });
      }
      if (this.boss.active) {
        for (const cr of this.boss.crystals) {
          if (cr.alive) candidates.push({ pos: cr.mesh.position.clone() });
        }
        candidates.push({
          pos: new THREE.Vector3(
            this.boss.npc.mesh.position.x,
            this.boss.npc.mesh.position.y + 2.2,
            this.boss.npc.mesh.position.z
          ),
        });
      }

      const origin = new THREE.Vector3(this.player.x, this.player.y + 1.45, this.player.z);
      for (const c of candidates) {
        const toC = c.pos.clone().sub(origin);
        const dist = toC.length();
        if (dist < bestScore) {
          const flatDir = new THREE.Vector3(toC.x, 0, toC.z).normalize();
          if (flatDir.dot(forward) > 0.35 || dist < 6.5) {
            bestScore = dist;
            bestTarget = c.pos;
          }
        }
      }
      if (bestTarget) {
        aimDir = bestTarget.clone().sub(origin).normalize();
        this.player.facing = Math.atan2(aimDir.x, aimDir.z);
      } else {
        this.player.facing = Math.atan2(forward.x, forward.z);
      }

      const baseDmg = (18 + (this.state.level - 1) * 4) * (this.hasCharm('charm-hatter') ? 1.25 : 1.0);
      const count = mode.boltCount;
      const spreadStep = this.hasCharm('charm-hatter') ? 0.16 : 0.13;

      for (let i = 0; i < count; i++) {
        const offsetAngle = count === 1 ? 0 : (i - 1) * spreadStep;
        const dir = aimDir.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), offsetAngle).normalize();

        const mesh = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.26, 0),
          new THREE.MeshBasicMaterial({ color: mode.boltColor })
        );
        mesh.position.copy(origin).addScaledVector(dir, 0.9);
        this.scene.add(mesh);

        this.projectiles.push({
          mesh,
          friendly: true,
          vel: dir.multiplyScalar(28 * mode.boltSpeedMul),
          damage: Math.round(baseDmg * mode.boltDamageMul),
          color: mode.boltColor,
          life: 1.4,
        });
      }
    }
  }

  // ==========================
  // INTERACTIONS & QUEST EVENTS
  // ==========================
  tryInteract() {
    if (!this.nearestInteractable) return;
    const target = this.nearestInteractable;

    if (target.kind === 'npc') {
      this.ui.openDialogue(target.npc.id, this.state, this.sound);
      return;
    }

    const it = target.item;
    if (!it || !it.active) return;

    if (it.type === 'shrine') {
      this.state.hp = this.state.maxHp;
      this.state.mp = this.state.maxMp;
      this.sound.playHeal();
      this.ui.flashScreen('heal');
      this.spawnParticles(new THREE.Vector3(it.x, it.y + 0.5, it.z), 0x52c79a, 24, 5);
      this.ui.updateVitals(this.state);
      this.ui.addToast('Elixir Restored!', 'Coherence and Attention are completely full.');
    } else if (it.type === 'teaKettle') {
      if (this.state.shards.coherence) {
        this.ui.addToast('Kettle Balanced', 'The Tea Kettle is purring calmly at Temperature 0.7.');
      } else if (this.state.teaCubesCollected >= 3) {
        this.handleDialogueAction('completeTeaQuest');
      } else {
        this.ui.addToast(
          'Kettle Too Hot (T = 2.5)!',
          `Gather all 3 Calibration Sugar Cubes on the Tea Garden saucers (${this.state.teaCubesCollected}/3).`
        );
      }
    } else if (it.type === 'cosineAnchor' && !it.purged) {
      it.purged = true;
      it.active = false;
      it.gemMat.color.setHex(0x63e6cf);
      it.gemMat.emissive.setHex(0x289984);
      this.state.forestAnchorsPurged += 1;
      this.sound.playShrineActivate();
      this.spawnParticles(new THREE.Vector3(it.x, it.y, it.z), 0x63e6cf, 28, 6);
      this.grantXP(65, new THREE.Vector3(it.x, it.y + 1.2, it.z));
      this.ui.addToast(
        `Cosine Anchor Restored (${this.state.forestAnchorsPurged}/3)`,
        this.state.forestAnchorsPurged >= 3
          ? 'All 3 Anchors shine true! Climb the colossal crimson mushroom to speak with the Hookah Caterpillar.'
          : 'Vector alignment improving across the Embedding Forest.'
      );
    } else if (it.type === 'qkvObelisk' && !it.lit) {
      it.lit = true;
      it.active = false;
      it.tipMat.color.setHex(0xf7cf5c);
      it.tipMat.emissive.setHex(0xd48e1a);
      it.tipMat.emissiveIntensity = 0.85;
      it.beam.visible = true;
      this.state.canyonObelisksLit += 1;
      this.sound.playShrineActivate();
      this.spawnParticles(new THREE.Vector3(it.x, it.y + 2, it.z), 0xf7cf5c, 28, 6);
      this.grantXP(70, new THREE.Vector3(it.x, it.y + 2, it.z));
      this.ui.addToast(
        `Attention Obelisk Lit (${this.state.canyonObelisksLit}/3)`,
        this.state.canyonObelisksLit >= 3
          ? 'Query, Key, and Value are united! Return to Tweedle-Encode & Decode at the Canyon Gate.'
          : 'A golden beam of attention locks onto the Canyon Spire!'
      );
    }
  }

  handleDialogueAction(action) {
    if (action === 'completeRabbitIntro') {
      if (!this.state.flags.metRabbit) {
        this.state.flags.metRabbit = true;
        this.unlockCharm('charm-rabbit', "Latency Hare's Pocket Watch");
        this.grantXP(45, new THREE.Vector3(this.player.x, this.player.y + 2.2, this.player.z));
      }
    } else if (action === 'fullRestore') {
      this.state.hp = this.state.maxHp;
      this.state.mp = this.state.maxMp;
      this.sound.playHeal();
      this.ui.flashScreen('heal');
      this.ui.updateVitals(this.state);
    } else if (action === 'startTeaQuest') {
      this.state.flags.teaStarted = true;
    } else if (action === 'completeTeaQuest') {
      if (!this.state.shards.coherence) {
        this.state.shards.coherence = true;
        const kettle = this.world.interactables.find((i) => i.id === 'tea-kettle');
        if (kettle && kettle.steamMat) {
          kettle.steamMat.color.setHex(0x6bd4bd);
          kettle.steamMat.emissive.setHex(0x2d8a78);
        }
        this.sound.playQuestComplete();
        this.unlockCharm('charm-hatter', "Mad Sampler's Brass Spoon");
        this.grantXP(140, new THREE.Vector3(this.player.x, this.player.y + 2.4, this.player.z));
        this.ui.addToast('Shard of Coherence Obtained!', '1 of 3 System Prompt Shards restored.');
        this.ui.updateVitals(this.state);
      }
    } else if (action === 'startForestQuest') {
      this.state.flags.forestStarted = true;
    } else if (action === 'completeForestQuest') {
      if (!this.state.shards.meaning) {
        this.state.shards.meaning = true;
        this.sound.playQuestComplete();
        this.unlockCharm('charm-cheshire', "Cheshire's Cosine Compass");
        this.grantXP(160, new THREE.Vector3(this.player.x, this.player.y + 2.4, this.player.z));
        this.ui.addToast('Shard of Meaning Obtained!', 'The Embedding Forest constellations sing in harmony!');
        this.ui.updateVitals(this.state);
      }
    } else if (action === 'startCanyonQuest') {
      this.state.flags.canyonStarted = true;
    } else if (action === 'completeCanyonQuest') {
      if (!this.state.shards.memory) {
        this.state.shards.memory = true;
        this.sound.playQuestComplete();
        this.unlockCharm('charm-tweedle', 'Tweedle KV-Cache Brooch');
        this.grantXP(160, new THREE.Vector3(this.player.x, this.player.y + 2.4, this.player.z));
        this.ui.addToast('Shard of Memory Obtained!', 'Context Canyon remembers every footstep!');
        this.ui.updateVitals(this.state);
      }
    } else if (action === 'startQueenBoss') {
      this.startBossEncounter();
    }
  }

  // ==========================
  // 3-PHASE QUEEN OF WEIGHTS BOSS
  // ==========================
  startBossEncounter() {
    this.boss.active = true;
    this.boss.hp = this.state.shardsCount >= 3 ? 420 : 560; // Slightly tougher if challenging early!
    this.boss.maxHp = this.boss.hp;
    this.boss.phase = 1;
    this.boss.attackTimer = 1.4;
    this.boss.waveTimer = 3.0;
    this.boss.stunTimer = 0;
    this.boss.shielded = false;
    this.boss.npc.shieldBubble.visible = false;
    this.boss.npc.beacon.visible = false;
    this._clearBossCrystals();
    this.sound.playBossPhase();
    this.ui.updateBossHud(this.boss);
    this.ui.addToast('Boss Battle Begun!', 'Rebalance Her Majesty, The Queen of Weights!');
  }

  _clearBossCrystals() {
    for (const cr of this.boss.crystals) {
      this.scene.remove(cr.mesh);
    }
    this.boss.crystals = [];
    this.boss.crystalsRemaining = 0;
  }

  _spawnBiasCrystals() {
    this._clearBossCrystals();
    const crystalMat = new THREE.MeshStandardMaterial({
      color: 0xf05142,
      emissive: 0xa81d18,
      emissiveIntensity: 0.75,
      roughness: 0.2,
    });
    for (let i = 0; i < 3; i++) {
      const mesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.85, 0), crystalMat.clone());
      mesh.castShadow = true;
      this.scene.add(mesh);
      this.boss.crystals.push({
        mesh,
        angleOffset: (i / 3) * Math.PI * 2,
        hp: 45,
        alive: true,
      });
    }
    this.boss.crystalsRemaining = 3;
    this.boss.shielded = true;
    this.boss.npc.shieldBubble.visible = true;

    // Summon 2 Card Knight minions in the Colosseum
    for (const side of [-8, 8]) {
      const knight = spawnEnemy(
        this.scene,
        this.textures,
        {
          id: `boss-card-${Date.now()}-${side}`,
          type: 'cardKnight',
          name: 'Royal Guard',
          x: side,
          z: -62,
          maxHp: 55,
          xp: 45,
          damage: 13,
          speed: 4.8,
          aggroRange: 25,
        },
        this.world.getTerrainHeight
      );
      knight.isSummon = true;
      this.enemies.push(knight);
    }
  }

  damageBoss(amount, worldPos) {
    if (!this.boss.active) return;
    const actual = this.boss.shielded ? Math.max(3, Math.round(amount * 0.22)) : amount;
    this.boss.hp = Math.max(0, this.boss.hp - actual);
    this.sound.playHit();
    this.spawnWorldText(worldPos, `${actual}${this.boss.shielded ? ' (Shielded)' : ''}`, 'dmg');

    const ratio = this.boss.hp / this.boss.maxHp;
    if (this.boss.phase === 1 && ratio <= 0.66) {
      this.boss.phase = 2;
      this._spawnBiasCrystals();
      this.sound.playBossPhase();
      this.ui.addToast('Phase II: Mode Collapse!', 'Shatter the 3 orbiting Bias Crystals!');
    } else if (this.boss.phase === 2 && ratio <= 0.33) {
      this.boss.phase = 3;
      this.boss.shielded = false;
      this.boss.npc.shieldBubble.visible = false;
      this._clearBossCrystals();
      this.sound.playBossPhase();
      this.ui.addToast('Phase III: Overfit Finale!', 'Hold steady and finish the Alignment!');
    }

    if (this.boss.hp <= 0) {
      this._finishBossVictory();
    }
    this.ui.updateBossHud(this.boss);
  }

  _finishBossVictory() {
    this.boss.active = false;
    this.boss.shielded = false;
    this.boss.npc.shieldBubble.visible = false;
    this.boss.npc.beacon.visible = true;
    this._clearBossCrystals();
    this.state.queenDefeated = true;
    this.state.foesAligned += 1;

    // Warm golden glow for Rebalanced Queen
    if (this.boss.npc.gownMat) this.boss.npc.gownMat.color.setHex(0xfff4d9);
    this.boss.npc.mesh.position.set(0, 2.24, -78);
    this.boss.npc.mesh.rotation.set(0, 0, 0);

    // Clear remaining summons
    this.enemies = this.enemies.filter((e) => {
      if (e.isSummon) {
        this.scene.remove(e.mesh);
        return false;
      }
      return true;
    });

    this.sound.playQuestComplete();
    this.grantXP(350, new THREE.Vector3(0, 5.5, -72));
    for (let i = 0; i < 4; i++) {
      this.spawnParticles(
        new THREE.Vector3((i - 1.5) * 4, 5.5, -68 + (i % 2) * 4),
        i % 2 === 0 ? 0xf7cf56 : 0x52c79a,
        28,
        8
      );
    }
    this.ui.updateBossHud(this.boss);
    this.ui.openVictory(this.state);
  }

  _updateBoss(dt, t) {
    if (!this.boss.active) return;
    const q = this.boss.npc.mesh;
    const standee = this.boss.npc.standeeMesh;

    // Keep Queen porcelain figurine facing camera cleanly
    q.rotation.y = 0;
    if (standee) {
      standee.rotation.y = Math.atan2(
        this.camera.position.x - q.position.x,
        this.camera.position.z - q.position.z
      );
    }

    // Gently glide around Colosseum center (0, -68)
    if (this.boss.stunTimer > 0) {
      this.boss.stunTimer -= dt;
      q.rotation.z = Math.sin(t * 25) * 0.08;
      return;
    }
    q.rotation.z = 0;

    const orbitSpeed = this.boss.phase === 3 ? 0.8 : 0.45;
    this.boss.orbitAngle += dt * orbitSpeed;
    const targetX = Math.sin(this.boss.orbitAngle) * 7.5;
    const targetZ = -69 + Math.cos(this.boss.orbitAngle * 0.7) * 5.2;
    q.position.x = THREE.MathUtils.lerp(q.position.x, targetX, dt * 1.8);
    q.position.z = THREE.MathUtils.lerp(q.position.z, targetZ, dt * 1.8);
    q.position.y = 2.24 + Math.sin(t * 2.5) * 0.12;

    // Orbit Bias Crystals in Phase 2
    for (const cr of this.boss.crystals) {
      if (!cr.alive) continue;
      const a = t * 1.5 + cr.angleOffset;
      cr.mesh.position.set(
        q.position.x + Math.cos(a) * 4.4,
        q.position.y + 2.1 + Math.sin(t * 3 + cr.angleOffset) * 0.35,
        q.position.z + Math.sin(a) * 4.4
      );
      cr.mesh.rotation.y = t * 2.4;
    }

    // Fire crimson loss bolts toward Alice
    this.boss.attackTimer -= dt;
    if (this.boss.attackTimer <= 0) {
      this.boss.attackTimer = this.boss.phase === 3 ? 1.55 : 2.25;
      const origin = new THREE.Vector3(q.position.x, q.position.y + 2.4, q.position.z);
      const toPlayer = new THREE.Vector3(
        this.player.x - origin.x,
        this.player.y + 1.1 - origin.y,
        this.player.z - origin.z
      ).normalize();

      const shots = this.boss.phase === 3 ? [-0.22, 0, 0.22] : [0];
      for (const ang of shots) {
        const dir = toPlayer.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), ang);
        const orb = new THREE.Mesh(
          new THREE.SphereGeometry(0.38, 10, 8),
          new THREE.MeshBasicMaterial({ color: 0xe33a32 })
        );
        orb.position.copy(origin);
        this.scene.add(orb);
        this.projectiles.push({
          mesh: orb,
          friendly: false,
          vel: dir.multiplyScalar(14.5),
          damage: 14,
          color: 0xe33a32,
          life: 3.2,
        });
      }
    }

    // Expanding Crimson Loss Wave Ring (Jump over it!)
    this.boss.waveTimer -= dt;
    if (this.boss.waveTimer <= 0) {
      this.boss.waveTimer = this.boss.phase === 3 ? 3.8 : 5.2;
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xd9362e,
        transparent: true,
        opacity: 0.92,
      });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.2, 8, 40), ringMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(q.position.x, 2.55, q.position.z);
      this.scene.add(ring);
      this.waveRings.push({
        mesh: ring,
        mat: ringMat,
        friendly: false,
        radius: 1.0,
        maxRadius: 19.5,
        speed: this.boss.phase === 3 ? 11.5 : 8.5,
        damage: 18,
        hitPlayer: false,
      });
    }
  }

  // ==========================
  // ACTIVE OBJECTIVE RESOLVER
  // ==========================
  getCurrentObjective() {
    if (!this.state.flags.metRabbit) {
      const r = this.npcs.find((n) => n.id === 'rabbit');
      return {
        title: 'Follow the Latency Hare',
        step: 'Speak with the White Rabbit near the Token Well.',
        x: r.x,
        z: r.z,
      };
    }
    if (!this.state.shards.coherence) {
      const cube = this.world.interactables.find((i) => i.type === 'sugarCube' && i.active);
      if (cube) {
        return {
          title: 'The Perpetual Tea Party (East)',
          step: `Collect Calibration Sugar Cubes (${this.state.teaCubesCollected}/3) in the Tea Garden.`,
          x: cube.x,
          z: cube.z,
        };
      }
      const h = this.npcs.find((n) => n.id === 'hatter');
      return {
        title: 'The Perpetual Tea Party (East)',
        step: 'Return to the Mad Hatter or touch the Brass Tea Kettle!',
        x: h.x,
        z: h.z,
      };
    }
    if (!this.state.shards.meaning) {
      const anchor = this.world.interactables.find((i) => i.type === 'cosineAnchor' && i.active);
      if (anchor) {
        return {
          title: 'Cosine Constellations (South)',
          step: `Purge Corrupted Cosine Anchors (${this.state.forestAnchorsPurged}/3) in the Embedding Forest.`,
          x: anchor.x,
          z: anchor.z,
        };
      }
      const cat = this.npcs.find((n) => n.id === 'caterpillar');
      return {
        title: 'Cosine Constellations (South)',
        step: 'Climb the giant crimson mushroom & answer the Hookah Caterpillar.',
        x: cat.x,
        z: cat.z,
      };
    }
    if (!this.state.shards.memory) {
      const ob = this.world.interactables.find((i) => i.type === 'qkvObelisk' && i.active);
      if (ob) {
        return {
          title: 'Bridges of Forgotten Context (West)',
          step: `Light the 3 Q-K-V Obelisks (${this.state.canyonObelisksLit}/3) in Context Canyon.`,
          x: ob.x,
          z: ob.z,
        };
      }
      const tw = this.npcs.find((n) => n.id === 'tweedles');
      return {
        title: 'Bridges of Forgotten Context (West)',
        step: 'Return to Tweedle-Encode & Decode at the Canyon Gate.',
        x: tw.x,
        z: tw.z,
      };
    }
    if (!this.state.queenDefeated) {
      const q = this.npcs.find((n) => n.id === 'queen');
      return {
        title: 'Court of the Queen of Weights (North)',
        step: 'March North to the Crimson Colosseum and rebalance Her Majesty!',
        x: q.x,
        z: q.z,
      };
    }
    // Post-victory free exploration: point to any uncollected Lore Token!
    const tok = this.world.interactables.find((i) => i.type === 'loreToken' && i.active);
    if (tok) {
      return {
        title: 'LLM Land Harmonized!',
        step: `Optional: Discover remaining Lore Tokens (${this.state.collectedTokens.size}/15).`,
        x: tok.x,
        z: tok.z,
      };
    }
    return {
      title: 'Grand Archivist of LLM Land',
      step: 'All Shards restored & all 15 Lore Tokens collected!',
      x: 0,
      z: 0,
    };
  }

  // ==========================
  // VISUAL PARTICLES & WORLD TEXT
  // ==========================
  spawnParticles(pos, colorHex, count = 12, speed = 4) {
    const geo = new THREE.OctahedronGeometry(0.14, 0);
    const mat = new THREE.MeshBasicMaterial({ color: colorHex });
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(geo, mat);
      m.position.copy(pos);
      this.scene.add(m);
      const a = Math.random() * Math.PI * 2;
      const up = (Math.random() * 0.8 + 0.3) * speed;
      const rad = Math.random() * speed;
      this.particles.push({
        mesh: m,
        vx: Math.cos(a) * rad,
        vy: up,
        vz: Math.sin(a) * rad,
        life: 0.45 + Math.random() * 0.35,
      });
    }
  }

  spawnWorldText(worldPos, text, kind = 'dmg') {
    const p = worldPos.clone().project(this.camera);
    if (p.z > 1) return;
    const x = (p.x * 0.5 + 0.5) * this.container.clientWidth;
    const y = (-p.y * 0.5 + 0.5) * this.container.clientHeight;
    this.ui.spawnFloatingText(x, y, text, kind);
  }

  damagePlayer(rawDamage) {
    if (this.player.invulnTimer > 0) return;
    const dmg = this.player.shieldTimer > 0 ? Math.max(2, Math.round(rawDamage * 0.48)) : rawDamage;
    this.state.hp = Math.max(0, this.state.hp - dmg);
    this.player.invulnTimer = 0.65;
    this.sound.playPlayerHurt();
    this.ui.flashScreen('hurt');
    this.spawnWorldText(
      new THREE.Vector3(this.player.x, this.player.y + 2.3, this.player.z),
      `-${dmg}`,
      'dmg'
    );
    this.ui.updateVitals(this.state);

    if (this.state.hp <= 0) {
      // Gentle storybook return to Prompt Meadow Token Well
      this.state.hp = this.state.maxHp;
      this.state.mp = this.state.maxMp;
      this.player.x = 0;
      this.player.z = 6;
      this.player.y = this.world.getSurfaceHeight(0, 6) + 0.1;
      this.player.vx = 0;
      this.player.vy = 0;
      this.player.vz = 0;
      if (this.boss.active) {
        this.boss.active = false;
        this.boss.npc.beacon.visible = true;
        this.boss.npc.shieldBubble.visible = false;
        this._clearBossCrystals();
        this.ui.updateBossHud(this.boss);
      }
      this.ui.updateVitals(this.state);
      this.ui.addToast('Tumbled Back to [BOS]!', 'Your Coherence has been restored at the Token Well.');
    }
  }

  _placeAliceMesh() {
    this.alice.mesh.position.set(this.player.x, this.player.y, this.player.z);
    this.alice.mesh.rotation.y = this.player.facing;
  }

  // ==========================
  // MAIN SIMULATION LOOP
  // ==========================
  _loop(now) {
    requestAnimationFrame(this._loop);
    const dt = Math.min(0.05, (now - this.lastFrame) / 1000);
    this.lastFrame = now;
    this.elapsed += dt;

    // Animate world props, NPCs & sky dome
    const playerVec = new THREE.Vector3(this.player.x, this.player.y, this.player.z);
    for (const fn of this.world.animatedObjects) {
      fn(this.elapsed, dt, playerVec);
    }
    for (const n of this.npcs) {
      if (n.id === 'queen' && this.boss.active) continue;
      n.update(this.elapsed, dt, this.camera.position);
    }

    // Title Screen scenic orbit
    if (!this.started) {
      const a = this.elapsed * 0.16;
      this.camera.position.set(Math.sin(a) * 28, 12.5 + Math.sin(a * 1.4) * 2, Math.cos(a) * 28 - 4);
      this.camera.lookAt(0, 2.2, -5);
      this.alice.animate(this.elapsed, dt, 0, true, this.camera.position, this.player.facing);
      this.renderer.render(this.scene, this.camera);
      return;
    }

    if (!this.ui.isModalBlocking()) {
      this._updatePlayer(dt);
      this._updateInteractables();
      this._updateEnemies(dt);
      this._updateBoss(dt, this.elapsed);
      this._updateProjectiles(dt);
      this._updateWaveRings(dt);
    } else if (this.touchJoy.active || this.touchBoltHeld) {
      this.touchJoy.active = false;
      this.touchJoy.id = null;
      this.touchJoy.x = 0;
      this.touchJoy.z = 0;
      this.touchBoltHeld = false;
      const knob = document.getElementById('touch-joystick-knob');
      if (knob) knob.style.transform = 'translate(0px, 0px)';
    }
    this._updateParticles(dt);
    this._updateCamera(dt);
    this._updateBiomeAtmosphere(dt);

    // Refresh Alice standee facing after camera update (also handles paused/dialogue camera orientation)
    if (this.ui.isModalBlocking()) {
      this.alice.animate(this.elapsed, dt, 0, this.player.grounded, this.camera.position, this.player.facing);
    }

    // Update UI indicators
    const objective = this.getCurrentObjective();
    this.ui.updateObjective(objective, this.player.x, this.player.z);
    this.ui.updateCompass(this.cam.yaw, this.player.x, this.player.z, objective);
    this.ui.drawMinimap(
      this.player.x,
      this.player.z,
      this.player.facing,
      this.npcs,
      this.enemies,
      objective,
      this.world.interactables
    );
    this.ui.updateCooldowns(
      this.player.dashCooldown / (this.hasCharm('charm-rabbit') ? 0.85 : 1.25),
      this.player.healCooldown / 8.0,
      this.player.pulseCooldown / 6.5
    );

    this.renderer.render(this.scene, this.camera);
  }

  _updatePlayer(dt) {
    const p = this.player;
    p.dashCooldown = Math.max(0, p.dashCooldown - dt);
    p.castCooldown = Math.max(0, p.castCooldown - dt);
    p.healCooldown = Math.max(0, p.healCooldown - dt);
    p.pulseCooldown = Math.max(0, p.pulseCooldown - dt);
    p.shieldTimer = Math.max(0, p.shieldTimer - dt);
    p.invulnTimer = Math.max(0, p.invulnTimer - dt);

    this.alice.shieldMesh.visible = p.shieldTimer > 0;
    if (p.shieldTimer > 0) {
      this.alice.shieldMesh.rotation.y = this.elapsed * 1.4;
    }

    // Regenerate Attention & gentle out-of-combat Coherence
    const mpRegen = this.hasCharm('charm-cheshire') ? 14 : 10.5;
    if (this.state.mp < this.state.maxMp) {
      this.state.mp = Math.min(this.state.maxMp, this.state.mp + mpRegen * dt);
    }
    if (!this.boss.active && this.state.hp < this.state.maxHp && p.invulnTimer <= 0) {
      this.state.hp = Math.min(this.state.maxHp, this.state.hp + 2.2 * dt);
    }
    this.ui.updateVitals(this.state);

    // Keyboard camera turn support (Arrow Left / Right / Q)
    if (this.keys.has('ArrowLeft')) this.cam.yaw -= 2.1 * dt;
    if (this.keys.has('ArrowRight')) this.cam.yaw += 2.1 * dt;

    // Hold-to-cast Bolt on touch devices
    if (this.touchBoltHeld && p.castCooldown <= 0) {
      this.triggerAbility('bolt');
    }

    // Movement Input relative to camera yaw (yaw=0 looks along -Z North)
    let inX = 0;
    let inZ = 0;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) inZ += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) inZ -= 1;
    if (this.keys.has('KeyA')) inX -= 1;
    if (this.keys.has('KeyD')) inX += 1;
    if (this.touchJoy.active) {
      inX += this.touchJoy.x;
      inZ += this.touchJoy.z;
    }

    const baseSpeed = this.hasCharm('charm-rabbit') ? 13.8 : 11.4;
    let moveMag = 0;

    const fwdX = Math.sin(this.cam.yaw);
    const fwdZ = -Math.cos(this.cam.yaw);
    const rightX = Math.cos(this.cam.yaw);
    const rightZ = Math.sin(this.cam.yaw);

    if (p.dashTimer > 0) {
      p.dashTimer -= dt;
      const dashSpeed = 27;
      p.vx = Math.sin(p.facing) * dashSpeed;
      p.vz = Math.cos(p.facing) * dashSpeed;
      moveMag = dashSpeed;
    } else if (inX !== 0 || inZ !== 0) {
      const len = Math.hypot(inX, inZ);
      const speedScale = Math.min(1, len);
      const nx = inX / len;
      const nz = inZ / len;
      const wx = fwdX * nz + rightX * nx;
      const wz = fwdZ * nz + rightZ * nx;
      p.vx = wx * baseSpeed * speedScale;
      p.vz = wz * baseSpeed * speedScale;
      moveMag = baseSpeed * speedScale;

      // Smoothly turn Alice to face movement direction
      const targetFacing = Math.atan2(wx, wz);
      let diff = targetFacing - p.facing;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      p.facing += diff * Math.min(1, dt * 13);
    } else {
      p.vx *= Math.pow(0.001, dt);
      p.vz *= Math.pow(0.001, dt);
    }

    // Apply horizontal motion
    p.x += p.vx * dt;
    p.z += p.vz * dt;

    // Keep inside island boundary radius (87 units)
    const rFromOrigin = Math.hypot(p.x, p.z);
    if (rFromOrigin > 87) {
      const clamp = 87 / rFromOrigin;
      p.x *= clamp;
      p.z *= clamp;
    }

    // Keep inside Crimson Colosseum during Boss Battle
    if (this.boss.active) {
      const dxB = p.x;
      const dzB = p.z + 68;
      const distB = Math.hypot(dxB, dzB);
      if (distB > 18.2) {
        p.x = (dxB / distB) * 18.2;
        p.z = -68 + (dzB / distB) * 18.2;
      }
    }

    // Circle colliders pushout
    const playerRadius = 0.55;
    for (const c of this.world.colliders) {
      const dx = p.x - c.x;
      const dz = p.z - c.z;
      const dist = Math.hypot(dx, dz);
      const minD = c.r + playerRadius;
      if (dist < minD && dist > 0.0001) {
        const push = (minD - dist) / dist;
        p.x += dx * push;
        p.z += dz * push;
      }
    }

    // Gravity & surface landing (supports jumping onto platforms, saucers, mushrooms!)
    p.vy -= 26.5 * dt;
    p.y += p.vy * dt;
    const floorY = this.world.getSurfaceHeight(p.x, p.z, p.y);
    if (p.y <= floorY) {
      p.y = floorY;
      p.vy = 0;
      p.grounded = true;
      p.jumpsUsed = 0;
    } else {
      p.grounded = false;
    }

    this._placeAliceMesh();
    this.alice.animate(this.elapsed, dt, moveMag, p.grounded, this.camera.position, p.facing);
  }

  _updateInteractables() {
    let closest = null;
    let bestD = Infinity;

    // Check NPCs
    for (const npc of this.npcs) {
      if (npc.id === 'queen' && this.boss.active) continue;
      const d = Math.hypot(this.player.x - npc.x, this.player.z - npc.z);
      if (d < npc.radius && d < bestD) {
        bestD = d;
        closest = { kind: 'npc', npc, label: npc.label };
      }
    }

    // Check world interactables & auto-collectibles
    for (const it of this.world.interactables) {
      if (!it.active) continue;
      const d = Math.hypot(this.player.x - it.x, this.player.z - it.z);
      const dy = Math.abs(this.player.y + 1.0 - it.y);

      if (it.autoCollect && d < it.radius && dy < 2.6) {
        it.active = false;
        it.mesh.visible = false;
        if (it.type === 'loreToken') {
          this.state.collectedTokens.add(it.tokenData.id);
          this.sound.playTokenPickup();
          this.spawnParticles(new THREE.Vector3(it.x, it.y, it.z), 0xf7cf56, 20, 5);
          this.spawnWorldText(new THREE.Vector3(it.x, it.y + 0.8, it.z), `Token: ${it.tokenData.token}`, 'token');
          this.grantXP(35);
          this.ui.addToast(`Lore Token: ${it.tokenData.token}`, it.tokenData.note);
        } else if (it.type === 'sugarCube') {
          this.state.teaCubesCollected += 1;
          this.sound.playTokenPickup();
          this.spawnParticles(new THREE.Vector3(it.x, it.y, it.z), 0xfffae8, 22, 5);
          this.spawnWorldText(
            new THREE.Vector3(it.x, it.y + 0.8, it.z),
            `Sugar Cube (${this.state.teaCubesCollected}/3)`,
            'token'
          );
          this.grantXP(55);
          this.ui.addToast(
            `Calibration Sugar Cube (${this.state.teaCubesCollected}/3)`,
            this.state.teaCubesCollected >= 3
              ? 'All 3 cubes found! Return to the Mad Hatter or touch the Brass Kettle.'
              : 'Keep checking the Tea Garden saucers!'
          );
        }
        continue;
      }

      if (!it.autoCollect && d < it.radius && d < bestD) {
        bestD = d;
        closest = { kind: 'item', item: it, label: it.label };
      }
    }

    this.nearestInteractable = closest;
    this.ui.setInteractPrompt(closest ? closest.label : null);
  }

  _updateEnemies(dt) {
    for (const e of this.enemies) {
      if (!e.alive) {
        if (!e.isSummon) {
          e.respawnTimer -= dt;
          if (e.respawnTimer <= 0) {
            e.alive = true;
            e.hp = e.maxHp;
            e.x = e.homeX;
            e.z = e.homeZ;
            e.mesh.visible = true;
            e.hpBar.wrap.visible = false;
          }
        }
        continue;
      }

      e.attackCooldown = Math.max(0, e.attackCooldown - dt);
      if (e.hitFlash > 0) {
        e.hitFlash -= dt;
        for (const fm of e.hitFlashMeshes) {
          fm.scale.setScalar(e.hitFlash > 0 ? 1.14 : 1.0);
        }
      }

      const dx = this.player.x - e.x;
      const dz = this.player.z - e.z;
      const distPlayer = Math.hypot(dx, dz);
      const distHome = Math.hypot(e.x - e.homeX, e.z - e.homeZ);

      // Move toward player if within aggro range, else gently patrol near home
      if (distPlayer < e.aggroRange && distHome < 26) {
        if (distPlayer > 1.75) {
          const coolSlow =
            TEMPERATURE_MODES[this.state.tempIndex].id === 'cool' && e.type === 'noiseSprite'
              ? 0.72
              : 1.0;
          e.x += (dx / distPlayer) * e.speed * coolSlow * dt;
          e.z += (dz / distPlayer) * e.speed * coolSlow * dt;
        } else if (e.attackCooldown <= 0) {
          e.attackCooldown = 1.35;
          this.damagePlayer(e.damage);
        }
        e.mesh.rotation.y = Math.atan2(dx, dz);
      } else {
        e.patrolPhase += dt * 0.85;
        const px = e.homeX + Math.cos(e.patrolPhase) * 3.0;
        const pz = e.homeZ + Math.sin(e.patrolPhase) * 3.0;
        e.x = THREE.MathUtils.lerp(e.x, px, dt * 1.4);
        e.z = THREE.MathUtils.lerp(e.z, pz, dt * 1.4);
        e.mesh.rotation.y = e.patrolPhase + Math.PI / 2;
      }

      e.y = Math.max(-0.5, this.world.getSurfaceHeight(e.x, e.z, e.y + 1));
      e.mesh.position.set(e.x, e.y, e.z);
      e.bodyGroup.position.y = Math.sin(this.elapsed * 3.4 + e.patrolPhase) * 0.14;
      if (e.bodyGroup.userData.spinRing) {
        e.bodyGroup.userData.spinRing.rotation.x = this.elapsed * 2.2;
        e.bodyGroup.userData.spinRing.rotation.y = this.elapsed * 1.7;
      }

      if (e.hpBar.wrap.visible) {
        e.hpBar.wrap.lookAt(this.camera.position);
      }
    }
  }

  _damageEnemy(e, dmg) {
    if (!e.alive) return;
    e.hp -= dmg;
    e.hitFlash = 0.12;
    e.hpBar.wrap.visible = true;
    e.hpBar.fill.scale.x = Math.max(0.001, e.hp / e.maxHp);
    this.sound.playHit();
    this.spawnWorldText(new THREE.Vector3(e.x, e.y + 2.4, e.z), `${dmg}`, 'dmg');
    this.spawnParticles(new THREE.Vector3(e.x, e.y + 1.3, e.z), 0xf4c353, 8, 4);

    if (e.hp <= 0) {
      e.alive = false;
      e.mesh.visible = false;
      e.respawnTimer = 28;
      this.state.foesAligned += 1;
      this.sound.playEnemyDefeat();
      this.spawnParticles(new THREE.Vector3(e.x, e.y + 1.4, e.z), 0x66d9be, 18, 5.5);
      this.grantXP(e.xp, new THREE.Vector3(e.x, e.y + 2.2, e.z));
      // Small Attention reward per aligned enemy
      this.state.mp = Math.min(this.state.maxMp, this.state.mp + 14);
      this.ui.updateVitals(this.state);
    }
  }

  _updateProjectiles(dt) {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.life -= dt;
      pr.mesh.position.addScaledVector(pr.vel, dt);
      pr.mesh.rotation.y += dt * 9;

      let remove = pr.life <= 0;

      if (!remove && pr.friendly) {
        // Check enemies
        for (const e of this.enemies) {
          if (!e.alive) continue;
          const d = Math.hypot(pr.mesh.position.x - e.x, pr.mesh.position.z - e.z);
          if (d < e.radius + 0.55 && Math.abs(pr.mesh.position.y - (e.y + 1.3)) < 1.8) {
            this._damageEnemy(e, pr.damage);
            remove = true;
            break;
          }
        }

        // Check Boss Bias Crystals
        if (!remove && this.boss.active) {
          for (const cr of this.boss.crystals) {
            if (!cr.alive) continue;
            if (pr.mesh.position.distanceTo(cr.mesh.position) < 1.35) {
              cr.hp -= pr.damage;
              this.sound.playHit();
              this.spawnWorldText(cr.mesh.position, `${pr.damage}`, 'crit');
              this.spawnParticles(cr.mesh.position, 0xf7cf56, 10, 4);
              if (cr.hp <= 0) {
                cr.alive = false;
                cr.mesh.visible = false;
                this.boss.crystalsRemaining -= 1;
                this.sound.playShrineActivate();
                this.spawnParticles(cr.mesh.position, 0x63e6cf, 22, 6);
                if (this.boss.crystalsRemaining <= 0) {
                  this.boss.shielded = false;
                  this.boss.npc.shieldBubble.visible = false;
                  this.boss.stunTimer = 4.0;
                  this.ui.addToast('Hallucination Shield Shattered!', 'The Queen is stunned — strike now!');
                }
                this.ui.updateBossHud(this.boss);
              }
              remove = true;
              break;
            }
          }
        }

        // Check Boss Queen body
        if (!remove && this.boss.active) {
          const qp = this.boss.npc.mesh.position;
          const d = Math.hypot(pr.mesh.position.x - qp.x, pr.mesh.position.z - qp.z);
          if (d < 1.85 && Math.abs(pr.mesh.position.y - (qp.y + 2.3)) < 2.6) {
            this.damageBoss(pr.damage, pr.mesh.position);
            this.spawnParticles(pr.mesh.position, pr.color, 10, 4);
            remove = true;
          }
        }
      } else if (!remove && !pr.friendly) {
        // Boss projectile hitting Alice
        const d = Math.hypot(pr.mesh.position.x - this.player.x, pr.mesh.position.z - this.player.z);
        if (d < 0.95 && Math.abs(pr.mesh.position.y - (this.player.y + 1.15)) < 1.35) {
          this.damagePlayer(pr.damage);
          remove = true;
        }
      }

      if (remove) {
        this.scene.remove(pr.mesh);
        this.projectiles.splice(i, 1);
      }
    }
  }

  _updateWaveRings(dt) {
    for (let i = this.waveRings.length - 1; i >= 0; i--) {
      const w = this.waveRings[i];
      w.radius += w.speed * dt;
      w.mesh.scale.set(w.radius, w.radius, 1);
      w.mat.opacity = Math.max(0, 1 - w.radius / w.maxRadius);

      if (w.friendly) {
        // Alice Alignment Burst hitting nearby enemies & boss!
        for (const e of this.enemies) {
          if (!e.alive || w.hitSet.has(e.id)) continue;
          const d = Math.hypot(e.x - w.mesh.position.x, e.z - w.mesh.position.z);
          if (Math.abs(d - w.radius) < 1.8) {
            w.hitSet.add(e.id);
            this._damageEnemy(e, w.damage);
          }
        }
        if (this.boss.active && !w.hitSet.has('queen')) {
          const qp = this.boss.npc.mesh.position;
          const d = Math.hypot(qp.x - w.mesh.position.x, qp.z - w.mesh.position.z);
          if (Math.abs(d - w.radius) < 2.2) {
            w.hitSet.add('queen');
            this.damageBoss(w.damage, new THREE.Vector3(qp.x, qp.y + 2.5, qp.z));
          }
        }
      } else if (!w.hitPlayer) {
        // Queen's Crimson Loss Wave (player can jump cleanly over it!)
        const d = Math.hypot(this.player.x - w.mesh.position.x, this.player.z - w.mesh.position.z);
        const heightOverFloor = this.player.y - 2.24;
        if (Math.abs(d - w.radius) < 0.85 && heightOverFloor < 0.95) {
          w.hitPlayer = true;
          this.damagePlayer(w.damage);
        }
      }

      if (w.radius >= w.maxRadius) {
        this.scene.remove(w.mesh);
        this.waveRings.splice(i, 1);
      }
    }
  }

  _updateParticles(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      pt.vy -= 11 * dt;
      pt.mesh.position.x += pt.vx * dt;
      pt.mesh.position.y += pt.vy * dt;
      pt.mesh.position.z += pt.vz * dt;
      pt.mesh.scale.setScalar(Math.max(0.01, pt.life * 1.4));
      if (pt.life <= 0) {
        this.scene.remove(pt.mesh);
        this.particles.splice(i, 1);
      }
    }
  }

  _updateCamera(dt) {
    const desiredTarget = new THREE.Vector3(this.player.x, this.player.y + 1.85, this.player.z);
    this.cam.targetPos.lerp(desiredTarget, Math.min(1, dt * 10));

    const horiz = Math.cos(this.cam.pitch) * this.cam.distance;
    const vert = Math.sin(this.cam.pitch) * this.cam.distance;
    const cx = this.cam.targetPos.x - Math.sin(this.cam.yaw) * horiz;
    const cz = this.cam.targetPos.z + Math.cos(this.cam.yaw) * horiz;
    const groundAtCam = this.world.getTerrainHeight(cx, cz);
    const cy = Math.max(groundAtCam + 1.1, this.cam.targetPos.y + vert);

    this.camera.position.set(cx, cy, cz);
    this.camera.lookAt(this.cam.targetPos);
  }

  _updateBiomeAtmosphere(dt) {
    const biome = detectBiome(this.player.x, this.player.z);
    if (biome.id !== this.currentBiome.id) {
      this.currentBiome = biome;
      this.targetFogColor.setHex(biome.fogColor);
      this.sound.setBiome(biome.id);
      this.ui.showBiomeBanner(biome);
    }
    this.scene.fog.color.lerp(this.targetFogColor, dt * 2.2);
    this.scene.fog.density = THREE.MathUtils.lerp(
      this.scene.fog.density,
      this.currentBiome.fogDensity,
      dt * 2.0
    );
  }
}
