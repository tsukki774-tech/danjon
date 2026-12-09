// Player Entity, Stats Calculation, Movement & Combat Actions
const Player = {
  x: 100, y: 380, w: 26, h: 38,
  vx: 0, vy: 0,
  facing: 1,
  grounded: false,
  jumpsLeft: 2,
  hp: 100, maxHp: 100,
  atk: 15, def: 8, spd: 230, crit: 0.1, atkSpd: 1.0,
  classId: 'swordsman',
  equipped: { weapon: null, armor: null, accessory: null },

  // Timers & States
  animTime: 0,
  invuln: 0,
  dodgeTimer: 0,
  dodgeCd: 0,
  attackTimer: 0,
  attackDuration: 0.22,
  attackCd: 0,
  heavyCd: 0,
  skillCd: 0,
  comboCount: 0,
  comboTimer: 0,
  tempBuffTimer: 0, // From Elixir

  initFromState(state) {
    this.classId = state.selectedClass;
    const cls = DATA.classes[this.classId];
    const cData = state.characters[this.classId];
    const sk = cData.skills;

    const wpn = state.inventory.weapons.find(w => w.id === state.equipped.weaponId) || state.inventory.weapons[0];
    const arm = state.inventory.armors.find(a => a.id === state.equipped.armorId);
    const acc = state.inventory.accessories.find(a => a.id === state.equipped.accessoryId);
    this.equipped = { weapon: wpn, armor: arm, accessory: acc };

    // Base + Level Scaling + Skill Tree + Gear
    const lvScale = 1 + (cData.lv - 1) * 0.08;
    const rawHp = (cls.baseStats.hp * lvScale + (arm ? arm.hp : 0)) * (1 + sk.hp * 0.15);
    const rawAtk = ((cls.baseStats.atk * lvScale + (wpn ? wpn.atk : 10) + (acc ? acc.atk : 0)) * (1 + sk.atk * 0.10)) * (this.classId === 'swordsman' ? 1.1 : 1.0);
    const rawDef = (cls.baseStats.def * lvScale + (arm ? arm.def : 0)) * (1 + sk.def * 0.12);

    this.maxHp = Math.round(rawHp);
    this.hp = this.maxHp;
    this.atk = Math.round(rawAtk);
    this.def = Math.round(rawDef);
    this.spd = Math.round(cls.baseStats.spd * (this.classId === 'thief' ? 1.12 : 1.0));
    this.crit = +(cls.baseStats.crit + (wpn ? wpn.crit : 0) + (acc ? acc.crit : 0) + sk.crit * 0.04).toFixed(2);
    this.atkSpd = +(cls.baseStats.atkSpd * (wpn ? wpn.atkSpd : 1.0) * (1 + sk.spd * 0.07)).toFixed(2);

    this.resetPosition();
    this.invuln = 0;
    this.dodgeCd = 0;
    this.skillCd = 0;
    this.heavyCd = 0;
    this.tempBuffTimer = 0;
  },

  resetPosition() {
    this.x = 90;
    this.y = Dungeon.groundY - this.h;
    this.vx = 0;
    this.vy = 0;
    this.grounded = true;
    this.jumpsLeft = 2;
  },

  update(dt, input) {
    this.animTime += dt;
    if (this.invuln > 0) this.invuln -= dt;
    if (this.dodgeCd > 0) this.dodgeCd -= dt;
    if (this.attackTimer > 0) this.attackTimer -= dt;
    if (this.attackCd > 0) this.attackCd -= dt;
    if (this.heavyCd > 0) this.heavyCd -= dt;
    if (this.skillCd > 0) this.skillCd -= dt;
    if (this.tempBuffTimer > 0) this.tempBuffTimer -= dt;
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.comboCount = 0;
    }

    // Dodge movement override
    if (this.dodgeTimer > 0) {
      this.dodgeTimer -= dt;
      this.vx = this.facing * (this.spd * 2.3);
    } else {
      const moveX = input.x;
      this.vx = moveX * this.spd;
      if (moveX > 0.1) this.facing = 1;
      else if (moveX < -0.1) this.facing = -1;
    }

    // Gravity
    this.vy += 1250 * dt;
    const prevBottom = this.y + this.h;
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Horizontal Bounds
    this.x = Math.max(10, Math.min(Dungeon.width - this.w - 10, this.x));

    // Platform One-Way Collision
    this.grounded = false;
    if (this.vy >= 0) {
      for (const p of Dungeon.platforms) {
        if (this.x + this.w > p.x && this.x < p.x + p.w && prevBottom <= p.y + 8 && this.y + this.h >= p.y) {
          this.y = p.y - this.h;
          this.vy = 0;
          this.grounded = true;
          this.jumpsLeft = 2;
        }
      }
    }

    // Ground Collision
    if (this.y + this.h >= Dungeon.groundY) {
      this.y = Dungeon.groundY - this.h;
      this.vy = 0;
      this.grounded = true;
      this.jumpsLeft = 2;
    }
  },

  jump() {
    if (this.jumpsLeft > 0) {
      this.vy = -510;
      this.grounded = false;
      this.jumpsLeft--;
      Sound.playJump();
      Combat.spawnParticles(this.x + this.w / 2, this.y + this.h, '#cbd5e1', 5);
    }
  },

  dodge(skDodgeLv = 0) {
    if (this.dodgeCd > 0) return;
    this.dodgeTimer = 0.2;
    this.invuln = 0.34 + skDodgeLv * 0.04 + (this.classId === 'thief' ? 0.08 : 0);
    this.dodgeCd = Math.max(0.45, 0.9 - skDodgeLv * 0.08);
    Sound.playDodge();
    Combat.spawnParticles(this.x + this.w / 2, this.y + this.h / 2, '#38bdf8', 8);
  }
};
