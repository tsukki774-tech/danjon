// Main Game Loop, Input Handling (Keyboard + Multi-Touch) & State Coordinator
const Input = {
  keys: {},
  touchX: 0,

  init() {
    window.addEventListener('keydown', e => {
      this.keys[e.code] = true;
      if (Game.mode === 'combat' && !UI.currentModal) {
        if (e.code === 'Space' || e.code === 'KeyW') Player.jump();
        if (e.code === 'KeyJ') Combat.playerAttack(Player, Game.enemies, Game.state);
        if (e.code === 'KeyU') Combat.playerHeavy(Player, Game.enemies, Game.state);
        if (e.code === 'KeyK') Combat.playerSkill(Player, Game.enemies, Game.state);
        if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
          Player.dodge(Game.state.characters[Player.classId].skills.dodge);
        }
        if (e.code === 'KeyE') Game.interact();
        if (e.code === 'Digit1') this.triggerAction('potion');
        if (e.code === 'Digit2') this.triggerAction('elixir');
        if (e.code === 'Escape') UI.openMenu('status');
      } else if (e.code === 'Escape' && UI.currentModal && UI.currentModal !== 'result') {
        UI.closeModal();
      }
    });

    window.addEventListener('keyup', e => {
      this.keys[e.code] = false;
    });

    // Multi-Touch Joystick
    const zone = document.getElementById('joystick-zone');
    const stick = document.getElementById('joystick-stick');
    let joyTouchId = null;

    zone.addEventListener('touchstart', e => {
      e.preventDefault();
      const t = e.changedTouches[0];
      joyTouchId = t.identifier;
      this.updateJoystick(t, zone, stick);
    }, { passive: false });

    zone.addEventListener('touchmove', e => {
      e.preventDefault();
      for (const t of e.changedTouches) {
        if (t.identifier === joyTouchId) this.updateJoystick(t, zone, stick);
      }
    }, { passive: false });

    const resetJoy = e => {
      for (const t of e.changedTouches) {
        if (t.identifier === joyTouchId) {
          joyTouchId = null;
          this.touchX = 0;
          stick.style.left = '24px';
        }
      }
    };
    zone.addEventListener('touchend', resetJoy);
    zone.addEventListener('touchcancel', resetJoy);

    // Multi-Touch Action Buttons
    document.querySelectorAll('.touch-btn').forEach(btn => {
      btn.addEventListener('touchstart', e => {
        e.preventDefault();
        this.triggerAction(btn.dataset.act);
      }, { passive: false });
    });
  },

  updateJoystick(touch, zone, stick) {
    const rect = zone.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const dx = Math.max(-32, Math.min(32, touch.clientX - cx));
    stick.style.left = (24 + dx) + 'px';
    this.touchX = dx / 32;
  },

  getAxisX() {
    let x = this.touchX;
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) x -= 1;
    if (this.keys['KeyD'] || this.keys['ArrowRight']) x += 1;
    return Math.max(-1, Math.min(1, x));
  },

  triggerAction(act) {
    if (Game.mode !== 'combat' || UI.currentModal) return;
    if (act === 'attack') Combat.playerAttack(Player, Game.enemies, Game.state);
    else if (act === 'heavy') Combat.playerHeavy(Player, Game.enemies, Game.state);
    else if (act === 'skill') Combat.playerSkill(Player, Game.enemies, Game.state);
    else if (act === 'jump') Player.jump();
    else if (act === 'dodge') Player.dodge(Game.state.characters[Player.classId].skills.dodge);
    else if (act === 'interact') Game.interact();
    else if (act === 'potion') {
      if (Game.state.consumables.potion > 0 && Player.hp < Player.maxHp) {
        Game.state.consumables.potion--;
        const heal = Math.round(Player.maxHp * 0.45);
        Player.hp = Math.min(Player.maxHp, Player.hp + heal);
        Sound.playCoin();
        Combat.spawnDamageText(Player.x + Player.w / 2, Player.y - 10, `+${heal}`, '#34d399', true);
      }
    } else if (act === 'elixir') {
      if (Game.state.consumables.elixir > 0) {
        Game.state.consumables.elixir--;
        Player.tempBuffTimer = 15;
        Sound.playLevelUp();
        Combat.spawnDamageText(Player.x + Player.w / 2, Player.y - 14, '攻撃力UP!', '#fbbf24', true);
      }
    }
  }
};

const Game = {
  canvas: null,
  ctx: null,
  state: null,
  mode: 'title', // title, base, combat
  enemies: [],
  camX: 0,
  lastTime: 0,

  init() {
    this.canvas = document.getElementById('gameCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.state = SaveSystem.load() || SaveSystem.createDefaultState();
    Input.init();
    UI.showScreen('title');
    requestAnimationFrame(t => this.loop(t));
  },

  startNewGame() {
    Sound.init();
    this.state = SaveSystem.createDefaultState();
    this.saveGame();
    this.mode = 'base';
    Sound.startBGM([261.6, 329.6, 392.0, 523.3], 105);
    UI.showScreen('base');
  },

  continueGame() {
    Sound.init();
    const loaded = SaveSystem.load();
    if (loaded) this.state = loaded;
    this.mode = 'base';
    Sound.startBGM([261.6, 329.6, 392.0, 523.3], 105);
    UI.showScreen('base');
  },

  saveGame(notify = false) {
    SaveSystem.save(this.state);
    if (notify) alert('セーブデータを保存しました！');
  },

  toggleSound(val) {
    this.state.settings.sound = val;
    Sound.enabled = val;
    this.saveGame();
  },

  toggleBGM(val) {
    this.state.settings.bgm = val;
    Sound.bgmEnabled = val;
    if (!val) Sound.stopBGM();
    this.saveGame();
  },

  enterDungeon(areaIdx) {
    UI.closeModal();
    this.mode = 'combat';
    UI.showScreen('combat');
    Dungeon.startRun(areaIdx);
    Player.initFromState(this.state);
    Combat.clear();
    this.enemies = Dungeon.generateStage();
    const area = DATA.areas[areaIdx];
    Sound.startBGM(area.bgmScale, area.bgmTempo);
  },

  returnToBase(victory) {
    Sound.stopBGM();
    this.mode = 'base';
    if (victory) {
      const areaId = DATA.areas[Dungeon.areaIndex].id;
      if (!this.state.clearedAreas.includes(areaId)) {
        this.state.clearedAreas.push(areaId);
      }
    }
    this.saveGame();
    UI.showRunResult(victory);
    Sound.startBGM([261.6, 329.6, 392.0, 523.3], 105);
  },

  interact() {
    const px = Player.x + Player.w / 2;
    for (const obj of Dungeon.objects) {
      if (Math.abs(px - (obj.x + obj.w / 2)) < 48) {
        if (obj.type === 'portal') {
          if (!Dungeon.cleared) {
            Combat.spawnDamageText(px, Player.y - 16, '敵を全滅させよ！', '#f87171', false);
            return;
          }
          if (Dungeon.stageIndex >= 7) {
            this.returnToBase(true);
          } else {
            Dungeon.stageIndex++;
            if (Player.classId === 'priest') {
              Player.hp = Math.min(Player.maxHp, Player.hp + Math.round(Player.maxHp * 0.2));
            }
            Player.resetPosition();
            Combat.clear();
            this.enemies = Dungeon.generateStage();
            Sound.playLevelUp();
          }
          return;
        } else if (!obj.opened) {
          obj.opened = true;
          Sound.playCoin();
          if (obj.type === 'chest' || obj.type === 'secret') {
            const loot = Crafting.generateRandomLoot(Dungeon.areaIndex);
            if (loot.slot === 'weapon') this.state.inventory.weapons.push(loot);
            else if (loot.slot === 'armor') this.state.inventory.armors.push(loot);
            else this.state.inventory.accessories.push(loot);
            Combat.spawnDamageText(obj.x, obj.y - 16, `入手: ${loot.name}!`, DATA.rarities[loot.rarity].color, true);
          } else if (obj.type === 'node') {
            const area = DATA.areas[Dungeon.areaIndex];
            const matId = area.drops[Math.floor(Math.random() * area.drops.length)];
            const amt = 1 + Math.floor(Math.random() * 2);
            this.state.materials[matId] = (this.state.materials[matId] || 0) + amt;
            Dungeon.runStats.materials[matId] = (Dungeon.runStats.materials[matId] || 0) + amt;
            Combat.spawnDamageText(obj.x, obj.y - 16, `${DATA.materials[matId].name}×${amt}`, '#38bdf8', true);
          } else if (obj.type === 'shrine') {
            const heal = Math.round(Player.maxHp * 0.5);
            Player.hp = Math.min(Player.maxHp, Player.hp + heal);
            Combat.spawnDamageText(obj.x, obj.y - 16, `HP +${heal} 回復!`, '#34d399', true);
          }
        }
      }
    }
  },

  updateCombat(dt) {
    if (UI.currentModal) return;

    Player.update(dt, { x: Input.getAxisX() });
    EnemySystem.updateAll(dt, this.enemies, Player);
    Combat.update(dt, Player, this.enemies, this.state);

    // Handle Enemy Deaths & Drops
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (e.hp <= 0) {
        const expMult = 1 + (this.state.baseLevels.guild - 1) * 0.1;
        const goldMult = 1 + (this.state.baseLevels.storage - 1) * 0.1;
        const expGain = Math.round(e.exp * expMult);
        const goldGain = Math.round(e.gold * goldMult);

        this.state.gold += goldGain;
        Dungeon.runStats.gold += goldGain;
        Dungeon.runStats.exp += expGain;
        Dungeon.runStats.kills++;

        const cData = this.state.characters[Player.classId];
        if (SkillTree.addExp(cData, expGain)) {
          Sound.playLevelUp();
          Combat.spawnDamageText(Player.x + Player.w / 2, Player.y - 24, 'LEVEL UP!', '#fbbf24', true);
          Player.hp = Player.maxHp;
        }

        // Material Drop
        if (Math.random() < (e.boss ? 1.0 : 0.45)) {
          const area = DATA.areas[Dungeon.areaIndex];
          const matId = area.drops[Math.floor(Math.random() * area.drops.length)];
          this.state.materials[matId] = (this.state.materials[matId] || 0) + 1;
          Dungeon.runStats.materials[matId] = (Dungeon.runStats.materials[matId] || 0) + 1;
        }

        // Boss Equipment Drop
        if (e.boss) {
          const loot = Crafting.generateRandomLoot(Dungeon.areaIndex + 1);
          if (loot.slot === 'weapon') this.state.inventory.weapons.push(loot);
          else if (loot.slot === 'armor') this.state.inventory.armors.push(loot);
          else this.state.inventory.accessories.push(loot);
          Combat.spawnDamageText(e.x, e.y - 24, `BOSS DROP: ${loot.name}`, '#fbbf24', true);
        }

        Combat.spawnParticles(e.x + e.w / 2, e.y + e.h / 2, e.color, 18);
        this.enemies.splice(i, 1);
      }
    }

    if (this.enemies.length === 0) {
      Dungeon.cleared = true;
    }

    // Check Player Death
    if (Player.hp <= 0) {
      this.returnToBase(false);
      return;
    }

    // Camera Follow
    this.camX = Math.max(0, Math.min(Dungeon.width - this.canvas.width, Player.x - this.canvas.width * 0.35));

    this.updateHUD();
  },

  updateHUD() {
    const cls = DATA.classes[Player.classId];
    const cData = this.state.characters[Player.classId];
    const needed = SkillTree.getExpNeeded(cData.lv);

    document.getElementById('hud-char-name').textContent = cls.name;
    document.getElementById('hud-char-lv').textContent = cData.lv;
    document.getElementById('hud-hp-bar').style.width = `${(Player.hp / Player.maxHp) * 100}%`;
    document.getElementById('hud-hp-text').textContent = `${Player.hp} / ${Player.maxHp}`;
    document.getElementById('hud-exp-bar').style.width = `${(cData.exp / needed) * 100}%`;
    document.getElementById('hud-exp-text').textContent = `EXP ${cData.exp}/${needed}`;

    document.getElementById('hud-area-name').textContent = DATA.areas[Dungeon.areaIndex].name;
    document.getElementById('hud-stage-num').textContent = `${Dungeon.stageIndex + 1}/8`;
    document.getElementById('hud-gold').textContent = this.state.gold;
    document.getElementById('hud-potion-cnt').textContent = this.state.consumables.potion;
    document.getElementById('hud-elixir-cnt').textContent = this.state.consumables.elixir;

    // Cooldown Overlays
    const skCd = document.getElementById('hud-skill-cd');
    if (Player.skillCd > 0) {
      skCd.style.display = 'flex';
      skCd.textContent = Player.skillCd.toFixed(1);
    } else skCd.style.display = 'none';

    const hvCd = document.getElementById('hud-heavy-cd');
    if (Player.heavyCd > 0) {
      hvCd.style.display = 'flex';
      hvCd.textContent = Player.heavyCd.toFixed(1);
    } else hvCd.style.display = 'none';

    // Boss HP Bar
    const boss = this.enemies.find(e => e.boss);
    const bossHud = document.getElementById('hud-boss-area');
    if (boss) {
      bossHud.classList.remove('hidden');
      document.getElementById('hud-boss-name').textContent = `${boss.name} (Phase ${boss.phase})`;
      document.getElementById('hud-boss-bar').style.width = `${Math.max(0, (boss.hp / boss.maxHp) * 100)}%`;
    } else {
      bossHud.classList.add('hidden');
    }

    // Interact Prompt
    const px = Player.x + Player.w / 2;
    const nearObj = Dungeon.objects.find(o => Math.abs(px - (o.x + o.w / 2)) < 48 && (!o.opened || o.type === 'portal'));
    const promptEl = document.getElementById('hud-interact-prompt');
    if (nearObj) {
      promptEl.classList.remove('hidden');
      promptEl.textContent = `[E] ${nearObj.label}`;
    } else {
      promptEl.classList.add('hidden');
    }

    // Minimap
    const mCanvas = document.getElementById('minimapCanvas');
    const mCtx = mCanvas.getContext('2d');
    mCtx.fillStyle = '#090d16';
    mCtx.fillRect(0, 0, mCanvas.width, mCanvas.height);
    const scale = mCanvas.width / Dungeon.width;
    mCtx.fillStyle = '#22c55e';
    mCtx.fillRect(Player.x * scale, 14, 4, 8);
    this.enemies.forEach(e => {
      mCtx.fillStyle = e.boss ? '#f43f5e' : '#ef4444';
      mCtx.fillRect(e.x * scale, 14, e.boss ? 6 : 3, 8);
    });
    mCtx.fillStyle = Dungeon.cleared ? '#38bdf8' : '#64748b';
    mCtx.fillRect((Dungeon.width - 110) * scale, 10, 4, 14);
  },

  renderCombat() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    Dungeon.renderBackground(ctx, this.camX, this.canvas.width, this.canvas.height);

    // Draw Enemies
    this.enemies.forEach(e => {
      ctx.save();
      ctx.translate(-this.camX, 0);
      PixelArt.drawEnemy(ctx, e);
      ctx.restore();
    });

    // Draw Player
    ctx.save();
    ctx.translate(-this.camX, 0);
    PixelArt.drawPlayer(ctx, Player);
    ctx.restore();

    // Draw Effects
    Combat.render(ctx, this.camX);
  },

  loop(timestamp) {
    const dt = Math.min(0.05, (timestamp - this.lastTime) / 1000 || 0.016);
    this.lastTime = timestamp;

    if (this.mode === 'combat') {
      this.updateCombat(dt);
      this.renderCombat();
    }
    requestAnimationFrame(t => this.loop(t));
  }
};

window.addEventListener('DOMContentLoaded', () => Game.init());
