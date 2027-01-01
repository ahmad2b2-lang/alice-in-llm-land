import {
  BIOMES,
  CHARMS,
  LORE_TOKENS,
  QUEST_DEFINITIONS,
  TEMPERATURE_MODES,
  getDialogueTree,
} from './data.js';

export class StorybookUI {
  constructor(callbacks) {
    this.cb = callbacks;

    this.el = {
      titleScreen: document.getElementById('title-screen'),
      btnStart: document.getElementById('btn-start-game'),
      btnTitleControls: document.getElementById('btn-title-controls'),
      hud: document.getElementById('hud'),
      screenFx: document.getElementById('screen-fx'),
      floatLayer: document.getElementById('floating-text-layer'),
      toastStack: document.getElementById('toast-stack'),

      level: document.getElementById('hud-level'),
      xpFill: document.getElementById('hud-xp-fill'),
      hpFill: document.getElementById('hud-hp-fill'),
      mpFill: document.getElementById('hud-mp-fill'),

      tempBtn: document.getElementById('btn-temp-cycle'),
      tempVal: document.getElementById('hud-temp-val'),
      slotTempSub: document.getElementById('slot-temp-sub'),

      pipCoherence: document.getElementById('shard-pip-coherence'),
      pipMeaning: document.getElementById('shard-pip-meaning'),
      pipMemory: document.getElementById('shard-pip-memory'),
      tokenText: document.getElementById('hud-token-text'),

      compassTape: document.getElementById('compass-tape'),
      biomeBanner: document.getElementById('biome-banner'),
      biomeBannerTitle: document.getElementById('biome-banner-title'),

      minimapCanvas: document.getElementById('minimap-canvas'),
      questTitle: document.getElementById('hud-quest-title'),
      questDist: document.getElementById('hud-quest-dist'),

      btnJournal: document.getElementById('btn-open-journal'),
      btnAudio: document.getElementById('btn-toggle-audio'),
      audioLabel: document.getElementById('audio-btn-label'),
      btnTouchToggle: document.getElementById('btn-toggle-touch'),
      btnHelp: document.getElementById('btn-open-help'),

      bossHud: document.getElementById('boss-hud'),
      bossPhase: document.getElementById('boss-phase'),
      bossHpFill: document.getElementById('boss-hp-fill'),

      interactPrompt: document.getElementById('interact-prompt'),
      interactPromptKey: document.getElementById('interact-prompt-key'),
      interactPromptText: document.getElementById('interact-prompt-text'),

      cdDash: document.getElementById('cd-dash'),
      cdHeal: document.getElementById('cd-heal'),
      cdPulse: document.getElementById('cd-pulse'),

      mobileControls: document.getElementById('mobile-controls'),
      touchTempBtn: document.getElementById('touch-btn-temp'),
      touchTempSub: document.getElementById('touch-temp-sub'),
      touchCdDash: document.getElementById('touch-cd-dash'),
      touchCdHeal: document.getElementById('touch-cd-heal'),
      touchCdPulse: document.getElementById('touch-cd-pulse'),

      dialogueOverlay: document.getElementById('dialogue-overlay'),
      dialogueBox: document.querySelector('.dialogue-box'),
      dialoguePortrait: document.getElementById('dialogue-portrait'),
      dialogueSpeaker: document.getElementById('dialogue-speaker-name'),
      dialogueText: document.getElementById('dialogue-text'),
      dialogueChoices: document.getElementById('dialogue-choices'),

      journalModal: document.getElementById('journal-modal'),
      btnCloseJournal: document.getElementById('btn-close-journal'),
      codexCount: document.getElementById('codex-count'),
      tabQuests: document.getElementById('journal-tab-quests'),
      tabCodex: document.getElementById('journal-tab-codex'),
      tabCharms: document.getElementById('journal-tab-charms'),

      controlsModal: document.getElementById('controls-modal'),
      btnCloseControls: document.getElementById('btn-close-controls'),
      btnControlsOk: document.getElementById('btn-controls-ok'),

      victoryOverlay: document.getElementById('victory-overlay'),
      victoryStats: document.getElementById('victory-stats'),
      btnContinue: document.getElementById('btn-continue-exploring'),
      btnReplay: document.getElementById('btn-replay-game'),
    };

    this.minimapCtx = this.el.minimapCanvas.getContext('2d');
    this.bannerTimer = null;
    this.fxTimer = null;

    this.dialogueOpen = false;
    this.currentTree = null;
    this.currentNode = null;
    this.typewriterTimer = null;
    this.fullLineText = '';
    this.typingDone = true;

    this.journalOpen = false;
    this.controlsOpen = false;
    this.victoryOpen = false;
    this.activeTab = 'quests';
    this.touchMode = false;

    this._bindEvents();
  }

  setTouchMode(enabled) {
    this.touchMode = Boolean(enabled);
    document.body.classList.toggle('touch-mode', this.touchMode);
    if (this.el.mobileControls) {
      this.el.mobileControls.classList.toggle('hidden', !this.touchMode);
    }
    if (this.el.interactPromptKey) {
      this.el.interactPromptKey.textContent = this.touchMode ? 'Tap' : 'E';
    }
  }

  isModalBlocking() {
    return this.dialogueOpen || this.journalOpen || this.controlsOpen || this.victoryOpen;
  }

  _bindEvents() {
    this.el.btnStart.addEventListener('click', () => {
      this.el.titleScreen.classList.add('hidden');
      this.el.hud.classList.remove('hidden');
      this.cb.onStart();
    });

    this.el.btnTitleControls.addEventListener('click', () => this.openControls());
    this.el.btnHelp.addEventListener('click', () => this.openControls());
    this.el.btnCloseControls.addEventListener('click', () => this.closeControls());
    this.el.btnControlsOk.addEventListener('click', () => this.closeControls());

    this.el.btnJournal.addEventListener('click', () => this.cb.onToggleJournal());
    this.el.btnCloseJournal.addEventListener('click', () => this.closeJournal());

    this.el.btnAudio.addEventListener('click', () => {
      const muted = this.cb.onToggleAudio();
      this.el.audioLabel.textContent = muted ? '🔇' : '🔊';
    });

    if (this.el.btnTouchToggle) {
      this.el.btnTouchToggle.addEventListener('click', () => {
        this.setTouchMode(!this.touchMode);
      });
    }

    this.el.tempBtn.addEventListener('click', () => this.cb.onCycleTemp());
    this.el.interactPrompt.addEventListener('click', () => this.cb.onInteractClick());

    document.getElementById('slot-bolt').addEventListener('click', () => this.cb.onAbility('bolt'));
    document.getElementById('slot-dash').addEventListener('click', () => this.cb.onAbility('dash'));
    document.getElementById('slot-temp').addEventListener('click', () => this.cb.onCycleTemp());
    document.getElementById('slot-heal').addEventListener('click', () => this.cb.onAbility('heal'));
    document.getElementById('slot-pulse').addEventListener('click', () => this.cb.onAbility('pulse'));

    if (this.el.dialogueBox) {
      this.el.dialogueBox.addEventListener('click', (e) => {
        if (!e.target.closest('button') && !this.typingDone) {
          this._finishTypingNow();
        }
      });
    }

    document.querySelectorAll('.journal-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.activeTab = btn.dataset.tab;
        document.querySelectorAll('.journal-tab').forEach((b) => {
          const active = b.dataset.tab === this.activeTab;
          b.classList.toggle('active', active);
          b.setAttribute('aria-selected', String(active));
        });
        this.el.tabQuests.classList.toggle('hidden', this.activeTab !== 'quests');
        this.el.tabCodex.classList.toggle('hidden', this.activeTab !== 'codex');
        this.el.tabCharms.classList.toggle('hidden', this.activeTab !== 'charms');
      });
    });

    this.el.btnContinue.addEventListener('click', () => {
      this.victoryOpen = false;
      this.el.victoryOverlay.classList.add('hidden');
    });

    this.el.btnReplay.addEventListener('click', () => {
      window.location.reload();
    });
  }

  // ==========================
  // DIALOGUE CONTROLLER
  // ==========================
  openDialogue(npcId, state, sound) {
    const tree = getDialogueTree(npcId, state);
    if (!tree) return;
    this.dialogueOpen = true;
    this.currentTree = tree;
    this.el.dialoguePortrait.innerHTML = tree.portrait;
    this.el.dialogueSpeaker.textContent = tree.speaker;
    this.el.dialogueOverlay.classList.remove('hidden');
    this._showNode('start', sound);
  }

  _showNode(nodeKey, sound) {
    const node = this.currentTree.nodes[nodeKey];
    if (!node) {
      this.closeDialogue();
      return;
    }
    this.currentNode = node;
    if (node.onEnter) {
      this.cb.onDialogueAction(node.onEnter);
    }

    if (this.typewriterTimer) {
      clearInterval(this.typewriterTimer);
      this.typewriterTimer = null;
    }

    this.fullLineText = node.text;
    this.typingDone = false;
    this.el.dialogueText.textContent = '';
    this.el.dialogueChoices.innerHTML = '';

    let charIdx = 0;
    const plain = node.text.replace(/\*\*/g, '');
    this.typewriterTimer = window.setInterval(() => {
      charIdx += 10;
      if (charIdx >= plain.length) {
        this._finishTypingNow();
      } else {
        this.el.dialogueText.textContent = plain.slice(0, charIdx);
        if (sound && charIdx % 20 === 0) {
          sound.playDialogueBlip(this.currentTree.pitch || 460);
        }
      }
    }, 12);
  }

  _finishTypingNow() {
    if (this.typewriterTimer) {
      clearInterval(this.typewriterTimer);
      this.typewriterTimer = null;
    }
    if (!this.currentNode) return;
    this.typingDone = true;
    const escaped = this.fullLineText
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    this.el.dialogueText.innerHTML = escaped;
    this._renderChoices();
  }

  _renderChoices() {
    this.el.dialogueChoices.innerHTML = '';
    (this.currentNode.choices || []).forEach((choice, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dialogue-choice-btn';
      if (this.touchMode) {
        btn.textContent = choice.label;
      } else {
        btn.innerHTML = `<kbd>${idx + 1}</kbd><span></span>`;
        btn.querySelector('span').textContent = choice.label;
      }
      btn.addEventListener('click', () => this.selectDialogueChoice(idx));
      this.el.dialogueChoices.appendChild(btn);
    });
  }

  selectDialogueChoice(index, sound) {
    if (!this.dialogueOpen || !this.currentNode) return;
    if (!this.typingDone) {
      this._finishTypingNow();
      return;
    }
    const choice = (this.currentNode.choices || [])[index];
    if (!choice) return;
    if (choice.close) {
      this.closeDialogue();
    } else if (choice.next) {
      this._showNode(choice.next, sound);
    }
  }

  closeDialogue() {
    if (this.typewriterTimer) {
      clearInterval(this.typewriterTimer);
      this.typewriterTimer = null;
    }
    this.dialogueOpen = false;
    this.currentTree = null;
    this.currentNode = null;
    this.el.dialogueOverlay.classList.add('hidden');
  }

  // ==========================
  // JOURNAL / CODEX / CHARMS
  // ==========================
  toggleJournal(state) {
    if (this.journalOpen) {
      this.closeJournal();
    } else {
      this.openJournal(state);
    }
  }

  openJournal(state) {
    if (this.dialogueOpen) return;
    this.journalOpen = true;
    this.renderJournal(state);
    this.el.journalModal.classList.remove('hidden');
  }

  closeJournal() {
    this.journalOpen = false;
    this.el.journalModal.classList.add('hidden');
  }

  renderJournal(state) {
    if (!state) return;
    this.el.codexCount.textContent = `${state.collectedTokens.size}/${LORE_TOKENS.length}`;

    const statuses = {
      'q-rabbit': state.flags.metRabbit ? 'done' : 'active',
      'q-tea': state.shards.coherence ? 'done' : state.flags.teaStarted ? 'active' : 'open',
      'q-forest': state.shards.meaning ? 'done' : state.flags.forestStarted ? 'active' : 'open',
      'q-canyon': state.shards.memory ? 'done' : state.flags.canyonStarted ? 'active' : 'open',
      'q-queen': state.queenDefeated ? 'done' : state.shardsCount >= 3 ? 'active' : 'open',
    };
    const progressNotes = {
      'q-tea': `${state.teaCubesCollected}/3 Cubes`,
      'q-forest': `${state.forestAnchorsPurged}/3 Anchors`,
      'q-canyon': `${state.canyonObelisksLit}/3 Obelisks`,
      'q-queen': `${state.shardsCount}/3 Shards`,
    };

    this.el.tabQuests.innerHTML = '';
    for (const q of QUEST_DEFINITIONS) {
      const st = statuses[q.id];
      const div = document.createElement('div');
      div.className = `journal-entry ${st === 'done' ? 'completed' : ''}`;
      const badgeLabel =
        st === 'done' ? '✓' : progressNotes[q.id] || q.biome;
      div.innerHTML = `
        <div class="journal-entry-head">
          <span class="journal-entry-title">${q.title}</span>
          <span class="status-pill ${st === 'done' ? 'done' : ''}">${badgeLabel}</span>
        </div>
        <p class="journal-entry-desc">${q.description}</p>
      `;
      this.el.tabQuests.appendChild(div);
    }

    const grid = document.createElement('div');
    grid.className = 'codex-grid';
    for (const tok of LORE_TOKENS) {
      const found = state.collectedTokens.has(tok.id);
      const card = document.createElement('div');
      card.className = `codex-card ${found ? '' : 'locked'}`;
      card.innerHTML = `
        <div class="codex-token-name">${found ? tok.token : '???'}</div>
        <div class="codex-note">${found ? tok.note : tok.biome}</div>
      `;
      grid.appendChild(card);
    }
    this.el.tabCodex.innerHTML = '';
    this.el.tabCodex.appendChild(grid);

    this.el.tabCharms.innerHTML = '';
    for (const ch of CHARMS) {
      const unlocked = state.unlockedCharms.has(ch.id);
      const equipped = state.equippedCharms.has(ch.id);
      const row = document.createElement('div');
      row.className = `charm-card ${equipped ? 'equipped' : ''}`;
      row.innerHTML = `
        <div>
          <div class="journal-entry-title">${ch.name}</div>
          <p class="journal-entry-desc">${unlocked ? ch.effect : `🔒 ${ch.unlockedBy}`}</p>
        </div>
      `;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = equipped ? 'btn-primary' : 'btn-secondary';
      btn.style.padding = '6px 12px';
      btn.style.fontSize = '12px';
      btn.disabled = !unlocked;
      btn.textContent = !unlocked ? '🔒' : equipped ? 'On' : 'Equip';
      if (unlocked) {
        btn.addEventListener('click', () => {
          this.cb.onToggleCharm(ch.id);
          this.renderJournal(state);
        });
      }
      row.appendChild(btn);
      this.el.tabCharms.appendChild(row);
    }
  }

  openControls() {
    this.controlsOpen = true;
    this.el.controlsModal.classList.remove('hidden');
  }

  closeControls() {
    this.controlsOpen = false;
    this.el.controlsModal.classList.add('hidden');
  }

  openVictory(state) {
    this.victoryOpen = true;
    this.el.victoryStats.innerHTML = `
      <div class="victory-stat"><strong>${state.level}</strong><span>Level</span></div>
      <div class="victory-stat"><strong>${state.collectedTokens.size}/${LORE_TOKENS.length}</strong><span>Tokens</span></div>
      <div class="victory-stat"><strong>${state.foesAligned}</strong><span>Aligned</span></div>
    `;
    this.el.victoryOverlay.classList.remove('hidden');
  }

  // ==========================
  // HUD UPDATES & FEEDBACK
  // ==========================
  updateVitals(state) {
    this.el.level.textContent = String(state.level);
    const xpPct = Math.min(100, (state.xp / state.xpToNext) * 100);
    this.el.xpFill.style.width = `${xpPct.toFixed(1)}%`;

    const hpPct = Math.max(0, Math.min(100, (state.hp / state.maxHp) * 100));
    this.el.hpFill.style.width = `${hpPct.toFixed(1)}%`;

    const mpPct = Math.max(0, Math.min(100, (state.mp / state.maxMp) * 100));
    this.el.mpFill.style.width = `${mpPct.toFixed(1)}%`;

    const mode = TEMPERATURE_MODES[state.tempIndex];
    this.el.tempBtn.className = `temp-orb ${mode.badgeClass}`;
    this.el.tempVal.textContent = mode.value;
    this.el.slotTempSub.textContent = mode.value;
    if (this.el.touchTempBtn) {
      this.el.touchTempBtn.className = `touch-btn touch-btn-sm touch-btn-temp ${mode.badgeClass}`;
      this.el.touchTempSub.textContent = mode.value;
    }

    this.el.pipCoherence.classList.toggle('collected', state.shards.coherence);
    this.el.pipMeaning.classList.toggle('collected', state.shards.meaning);
    this.el.pipMemory.classList.toggle('collected', state.shards.memory);
    this.el.tokenText.textContent = String(state.collectedTokens.size);
  }

  updateCooldowns(cdDashRatio, cdHealRatio, cdPulseRatio) {
    const dashPct = `${Math.max(0, Math.min(100, cdDashRatio * 100))}%`;
    const healPct = `${Math.max(0, Math.min(100, cdHealRatio * 100))}%`;
    const pulsePct = `${Math.max(0, Math.min(100, cdPulseRatio * 100))}%`;
    this.el.cdDash.style.height = dashPct;
    this.el.cdHeal.style.height = healPct;
    this.el.cdPulse.style.height = pulsePct;
    if (this.el.touchCdDash) this.el.touchCdDash.style.height = dashPct;
    if (this.el.touchCdHeal) this.el.touchCdHeal.style.height = healPct;
    if (this.el.touchCdPulse) this.el.touchCdPulse.style.height = pulsePct;
  }

  updateObjective(obj, playerX, playerZ) {
    if (!obj) return;
    this.el.questTitle.textContent = obj.title;
    const d = Math.round(Math.hypot(obj.x - playerX, obj.z - playerZ));
    this.el.questDist.textContent = `${d}m`;
  }

  setInteractPrompt(text) {
    if (!text) {
      this.el.interactPrompt.classList.add('hidden');
    } else {
      this.el.interactPromptText.textContent = text;
      this.el.interactPrompt.classList.remove('hidden');
    }
  }

  showBiomeBanner(biome) {
    this.el.biomeBannerTitle.textContent = biome.name;
    this.el.biomeBanner.classList.remove('hidden');
    if (this.bannerTimer) clearTimeout(this.bannerTimer);
    this.bannerTimer = window.setTimeout(() => {
      this.el.biomeBanner.classList.add('hidden');
    }, 1800);
  }

  updateBossHud(boss) {
    if (!boss || !boss.active) {
      this.el.bossHud.classList.add('hidden');
      return;
    }
    this.el.bossHud.classList.remove('hidden');
    const pct = Math.max(0, Math.min(100, (boss.hp / boss.maxHp) * 100));
    this.el.bossHpFill.style.width = `${pct.toFixed(1)}%`;
    this.el.bossPhase.textContent = boss.phase === 1 ? 'I' : boss.phase === 2 ? 'II' : 'III';
  }

  flashScreen(type) {
    this.el.screenFx.classList.remove('hurt', 'heal');
    if (type) this.el.screenFx.classList.add(type);
    if (this.fxTimer) clearTimeout(this.fxTimer);
    this.fxTimer = window.setTimeout(() => {
      this.el.screenFx.classList.remove('hurt', 'heal');
    }, 260);
  }

  addToast(text) {
    if (!text) return;
    while (this.el.toastStack.children.length >= 2) {
      this.el.toastStack.firstElementChild.remove();
    }
    const item = document.createElement('div');
    item.className = 'toast-item';
    item.textContent = text;
    this.el.toastStack.appendChild(item);
    window.setTimeout(() => {
      item.style.opacity = '0';
      item.style.transition = 'opacity 0.28s ease';
      window.setTimeout(() => item.remove(), 300);
    }, 1900);
  }

  spawnFloatingText(screenX, screenY, text, kind = 'dmg') {
    const pop = document.createElement('div');
    pop.className = `float-pop ${kind}`;
    pop.textContent = text;
    pop.style.left = `${screenX}px`;
    pop.style.top = `${screenY}px`;
    this.el.floatLayer.appendChild(pop);
    window.setTimeout(() => pop.remove(), 980);
  }

  updateCompass(lookYawRad, playerX, playerZ, objective) {
    const tape = this.el.compassTape;
    const width = tape.clientWidth || 204;
    const marks = [
      { label: 'N', angle: 0, cls: 'cardinal' },
      { label: 'NE', angle: Math.PI * 0.25, cls: '' },
      { label: 'E', angle: Math.PI * 0.5, cls: 'cardinal' },
      { label: 'SE', angle: Math.PI * 0.75, cls: '' },
      { label: 'S', angle: Math.PI, cls: 'cardinal' },
      { label: 'SW', angle: -Math.PI * 0.75, cls: '' },
      { label: 'W', angle: -Math.PI * 0.5, cls: 'cardinal' },
      { label: 'NW', angle: -Math.PI * 0.25, cls: '' },
    ];
    if (objective) {
      const objAngle = Math.atan2(objective.x - playerX, -(objective.z - playerZ));
      marks.push({ label: '◆', angle: objAngle, cls: 'objective' });
    }

    let html = '';
    for (const m of marks) {
      let diff = m.angle - lookYawRad;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      if (Math.abs(diff) <= Math.PI * 0.62) {
        const px = width * 0.5 + (diff / (Math.PI * 0.55)) * (width * 0.48);
        html += `<span class="compass-mark ${m.cls}" style="left:${px.toFixed(1)}px">${m.label}</span>`;
      }
    }
    tape.innerHTML = html;
  }

  drawMinimap(playerX, playerZ, playerHeading, npcs, enemies, objective, interactables) {
    const ctx = this.minimapCtx;
    const w = this.el.minimapCanvas.width;
    const h = this.el.minimapCanvas.height;
    const scale = w / 192;
    const toMap = (wx, wz) => [w / 2 + wx * scale, h / 2 + wz * scale];

    ctx.clearRect(0, 0, w, h);

    ctx.fillStyle = '#ddebe8';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#8cc284';
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 86 * scale, 0, Math.PI * 2);
    ctx.fill();

    const regions = [
      [BIOMES.teaGarden, 22],
      [BIOMES.embeddingForest, 25],
      [BIOMES.contextCanyon, 24],
      [BIOMES.queensCourt, 22],
    ];
    for (const [b, r] of regions) {
      const [bx, bz] = toMap(b.center.x, b.center.z);
      ctx.fillStyle = b.mapColor;
      ctx.beginPath();
      ctx.arc(bx, bz, r * scale, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.strokeStyle = 'rgba(244, 232, 204, 0.85)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(w / 2, h / 2 - 54 * scale);
    ctx.lineTo(w / 2, h / 2 + 54 * scale);
    ctx.moveTo(w / 2 - 54 * scale, h / 2);
    ctx.lineTo(w / 2 + 54 * scale, h / 2);
    ctx.stroke();

    ctx.fillStyle = '#d49422';
    for (const it of interactables) {
      if (it.active && it.type === 'loreToken') {
        const [tx, tz] = toMap(it.x, it.z);
        ctx.fillRect(tx - 1.2, tz - 1.2, 2.4, 2.4);
      }
    }

    ctx.fillStyle = '#bf302c';
    for (const e of enemies) {
      if (!e.alive) continue;
      const [ex, ez] = toMap(e.x, e.z);
      ctx.beginPath();
      ctx.arc(ex, ez, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const n of npcs) {
      const [nx, nz] = toMap(n.x, n.z);
      ctx.fillStyle = '#fffaf0';
      ctx.strokeStyle = '#3b2e21';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(nx, nz, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    if (objective) {
      const [ox, oz] = toMap(objective.x, objective.z);
      const pulse = 5.5 + Math.sin(performance.now() * 0.006) * 2;
      ctx.strokeStyle = '#d98a12';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ox, oz, pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#f5c242';
      ctx.beginPath();
      ctx.arc(ox, oz, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    const [px, pz] = toMap(playerX, playerZ);
    ctx.save();
    ctx.translate(px, pz);
    ctx.rotate(playerHeading);
    ctx.fillStyle = '#1d68a3';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(4.4, 4.5);
    ctx.lineTo(0, 2.2);
    ctx.lineTo(-4.4, 4.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}
