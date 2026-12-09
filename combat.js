// Combat Resolution, Weapon Skills, Projectiles, Particles & Floating Numbers
const Combat = {
  projectiles: [],
  particles: [],
  texts: [],
  slashEffects: [],

  clear() {
    this.projectiles = [];
    this.particles = [];
    this.texts = [];
    this.slashEffects = [];
  },

  playerAttack(player, enemies, state) {
    if (player.attackCd > 0) return;
    const wpn = player.equipped.weapon;
    const wType = wpn ? wpn.type : 'sword';
    const elem = wpn ? wpn.element : 'none';
    const elemColor = DATA.elements[elem].color;

    player.attackDuration = Math.max(0.12, 0.24 / player.atkSpd);
    player.attackTimer = player.attackDuration;
    player.attackCd = Math.max(0.14, 0.34 / player.atkSpd);

    const cx = player.x + player.w / 2;
    const cy = player.y + player.h / 2;

    if (wType === 'bow') {
      Sound.playSlash();
      this.spawnProjectile(cx, cy - 4, player.facing * 560, 0, player.atk, true, elemColor, 8, elem);
    } else if (wType === 'staff') {
      Sound.playSkill();
      this.spawnProjectile(cx, cy - 4, player.facing * 420, 0, player.atk * 1.15, true, elemColor, 13, elem, true);
    } else {
      Sound.playSlash();
      const range = wpn ? wpn.range : 58;
      const hx = player.facing > 0 ? cx : cx - range;
      const hy = player.y - 10;
      const hh = player.h + 18;
      this.slashEffects.push({ x: hx, y: hy, w: range, h: hh, color: elemColor, life: 0.14 });
      this.hitEnemiesInBox(hx, hy, range, hh, player.atk, elem, player, enemies, state);
    }
  },

  playerHeavy(player, enemies, state) {
    if (player.heavyCd > 0) return;
    player.heavyCd = 2.4;
    player.attackDuration = 0.32;
    player.attackTimer = 0.32;
    Sound.playHeavy();

    const wpn = player.equipped.weapon;
    const elem = wpn ? wpn.element : 'none';
    const elemColor = DATA.elements[elem].color;
    const range = (wpn ? wpn.range : 60) * 1.35;
    const cx = player.x + player.w / 2;
    const hx = player.facing > 0 ? cx - 10 : cx - range + 10;

    this.slashEffects.push({ x: hx, y: player.y - 20, w: range, h: player.h + 28, color: '#fbbf24', life: 0.22 });
    this.hitEnemiesInBox(hx, player.y - 20, range, player.h + 28, player.atk * 1.75, elem, player, enemies, state, true);
  },

  playerSkill(player, enemies, state) {
    if (player.skillCd > 0) return;
    const cData = state.characters[player.classId];
    const skUlt = cData.skills.ultimate || 0;
    const cdMult = player.classId === 'mage' ? 0.85 : 1.0;
    player.skillCd = 4.5 * cdMult;

    Sound.playSkill();
    const wpn = player.equipped.weapon;
    const skillType = wpn ? wpn.skillType : 'wave';
    const elem = wpn ? wpn.element : 'none';
    const elemColor = DATA.elements[elem].color;
    const mult = (wpn ? wpn.skillPower : 1.6) * (1 + skUlt * 0.2) * (player.classId === 'mage' ? 1.25 : 1.0);
    const dmg = player.atk * mult;
    const cx = player.x + player.w / 2;
    const cy = player.y + player.h / 2;

    if (skillType === 'fire_nova') {
      this.spawnProjectile(cx, cy, player.facing * 460, 0, dmg, true, '#f97316', 16, 'fire', true);
      this.hitEnemiesInBox(cx - 85, player.y - 30, 170, player.h + 45, dmg * 0.8, 'fire', player, enemies, state);
      this.spawnParticles(cx, cy, '#f97316', 22);
    } else if (skillType === 'ice_lance') {
      [-70, 0, 70].forEach(vy => {
        this.spawnProjectile(cx, cy, player.facing * 520, vy, dmg * 0.75, true, '#38bdf8', 11, 'ice');
      });
    } else if (skillType === 'chain_bolt') {
      let count = 0;
      enemies.forEach(e => {
        if (count < 4 && Math.abs(e.x - player.x) < 420) {
          this.applyDamageToEnemy(e, dmg, 'thunder', player, state, true);
          this.spawnParticles(e.x + e.w / 2, e.y + e.h / 2, '#facc15', 14);
          count++;
        }
      });
      if (count === 0) this.spawnProjectile(cx, cy, player.facing * 540, 0, dmg, true, '#facc15', 14, 'thunder');
    } else if (skillType === 'void_slash') {
      this.spawnProjectile(cx, cy, player.facing * 440, 0, dmg * 1.1, true, '#a855f7', 20, 'dark', true);
      const heal = Math.round(player.maxHp * 0.12);
      player.hp = Math.min(player.maxHp, player.hp + heal);
      this.spawnDamageText(cx, player.y - 12, `+${heal}`, '#34d399', false);
    } else {
      // Default Energy Wave
      this.spawnProjectile(cx, cy, player.facing * 480, 0, dmg, true, elemColor, 14, elem);
    }
  },

  hitEnemiesInBox(bx, by, bw, bh, baseDmg, elem, player, enemies, state, heavyKnock = false) {
    enemies.forEach(e => {
      if (bx < e.x + e.w && bx + bw > e.x && by < e.y + e.h && by + bh > e.y) {
        this.applyDamageToEnemy(e, baseDmg, elem, player, state, heavyKnock);
      }
    });
  },

  applyDamageToEnemy(e, rawDmg, elem, player, state, heavyKnock = false) {
    const buffMult = player.tempBuffTimer > 0 ? 1.35 : 1.0;
    const comboCrit = (player.classId === 'swordsman' && player.comboCount >= 3) ? 0.08 : 0;
    const isCrit = Math.random() < (player.crit + comboCrit);
    const critMult = isCrit ? (player.classId === 'thief' ? 2.2 : 1.75) : 1.0;

    const curseMult = e.status.curse > 0 ? 1.2 : 1.0;
    const finalDmg = Math.max(1, Math.round((rawDmg * buffMult * critMult * curseMult) - e.def * 0.45));

    e.hp -= finalDmg;
    e.hitFlash = 0.12;
    player.comboCount++;
    player.comboTimer = 3.0;

    // Knockback (less on bosses)
    const kb = (heavyKnock ? 180 : 75) * (e.boss ? 0.15 : 1.0);
    e.x += player.facing * kb * 0.15;

    // Apply Elemental Status
    if (elem === 'fire') e.status.burn = 3.5;
    else if (elem === 'ice' && Math.random() < 0.35 && !e.boss) e.status.freeze = 1.6;
    else if (elem === 'thunder') e.status.shock = 2.5;
    else if (elem === 'dark') e.status.curse = 4.0;

    if (isCrit) Sound.playCrit();
    else Sound.playHit();

    const color = isCrit ? '#fbbf24' : DATA.elements[elem || 'none'].color;
    this.spawnDamageText(e.x + e.w / 2, e.y, isCrit ? `${finalDmg}!` : finalDmg, color, isCrit);
    this.spawnParticles(e.x + e.w / 2, e.y + e.h / 2, color, isCrit ? 10 : 5);
  },

  checkEnemyHitbox(bx, by, bw, bh, rawAtk, player) {
    if (player.invuln > 0) return;
    if (bx < player.x + player.w && bx + bw > player.x && by < player.y + player.h && by + bh > player.y) {
      this.damagePlayer(rawAtk, player);
    }
  },

  damagePlayer(rawAtk, player) {
    if (player.invuln > 0) return;
    let dmg = Math.max(1, Math.round(rawAtk - player.def * 0.55));
    if (player.classId === 'knight') {
      dmg = Math.round(dmg * (player.hp < player.maxHp * 0.3 ? 0.5 : 0.85));
    }
    player.hp = Math.max(0, player.hp - dmg);
    player.invuln = 0.75;
    Sound.playHurt();
    this.spawnDamageText(player.x + player.w / 2, player.y - 8, `-${dmg}`, '#ef4444', true);
    this.spawnParticles(player.x + player.w / 2, player.y + player.h / 2, '#ef4444', 10);
  },

  spawnProjectile(x, y, vx, vy, dmg, fromPlayer, color, radius = 8, elem = 'none', splash = false) {
    this.projectiles.push({ x, y, vx, vy, dmg, fromPlayer, color, radius, elem, splash, life: 1.6 });
  },

  spawnParticles(x, y, color, count = 8) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 140;
      this.particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 40,
        color,
        life: 0.25 + Math.random() * 0.25
      });
    }
  },

  spawnDamageText(x, y, text, color, big = false) {
    this.texts.push({ x, y, text: String(text), color, big, life: 0.75 });
  },

  update(dt, player, enemies, state) {
    // Update Projectiles
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;
      pr.life -= dt;
      if (pr.life <= 0) {
        this.projectiles.splice(i, 1);
        continue;
      }

      if (pr.fromPlayer) {
        for (const e of enemies) {
          if (pr.x + pr.radius > e.x && pr.x - pr.radius < e.x + e.w &&
              pr.y + pr.radius > e.y && pr.y - pr.radius < e.y + e.h) {
            this.applyDamageToEnemy(e, pr.dmg, pr.elem, player, state, pr.splash);
            if (pr.splash) {
              this.hitEnemiesInBox(pr.x - 55, pr.y - 55, 110, 110, pr.dmg * 0.5, pr.elem, player, enemies, state);
              this.spawnParticles(pr.x, pr.y, pr.color, 14);
            }
            this.projectiles.splice(i, 1);
            break;
          }
        }
      } else {
        if (pr.x + pr.radius > player.x && pr.x - pr.radius < player.x + player.w &&
            pr.y + pr.radius > player.y && pr.y - pr.radius < player.y + player.h) {
          this.damagePlayer(pr.dmg, player);
          this.projectiles.splice(i, 1);
        }
      }
    }

    // Contact Damage Check
    for (const e of enemies) {
      if (player.invuln <= 0 &&
          player.x < e.x + e.w - 4 && player.x + player.w > e.x + 4 &&
          player.y < e.y + e.h - 4 && player.y + player.h > e.y + 4) {
        this.damagePlayer(e.atk * 0.85, player);
      }
    }

    // Update Particles & Floating Texts
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 300 * dt;
      pt.life -= dt;
      if (pt.life <= 0) this.particles.splice(i, 1);
    }

    for (let i = this.texts.length - 1; i >= 0; i--) {
      const tx = this.texts[i];
      tx.y -= 32 * dt;
      tx.life -= dt;
      if (tx.life <= 0) this.texts.splice(i, 1);
    }

    for (let i = this.slashEffects.length - 1; i >= 0; i--) {
      this.slashEffects[i].life -= dt;
      if (this.slashEffects[i].life <= 0) this.slashEffects.splice(i, 1);
    }
  },

  render(ctx, camX) {
    // Slash Arcs
    this.slashEffects.forEach(s => {
      ctx.fillStyle = s.color;
      ctx.globalAlpha = Math.min(0.65, s.life * 4);
      ctx.fillRect(s.x - camX, s.y, s.w, s.h);
      ctx.globalAlpha = 1;
    });

    // Projectiles
    this.projectiles.forEach(pr => {
      ctx.fillStyle = pr.color;
      ctx.beginPath();
      ctx.arc(pr.x - camX, pr.y, pr.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(pr.x - camX - 3, pr.y - 3, 6, 6);
    });

    // Particles
    this.particles.forEach(pt => {
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x - camX, pt.y, 4, 4);
    });

    // Floating Damage Texts
    this.texts.forEach(tx => {
      ctx.font = tx.big ? 'bold 16px monospace' : 'bold 13px monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#000000';
      ctx.fillText(tx.text, tx.x - camX + 1, tx.y + 1);
      ctx.fillStyle = tx.color;
      ctx.fillText(tx.text, tx.x - camX, tx.y);
    });
  }
};
