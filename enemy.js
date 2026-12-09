// Enemy Entities, AI Behaviors & Multi-Phase Boss Logic
const EnemySystem = {
  create(id, x, y, scaleMult = 1.0, elite = false) {
    const tpl = DATA.enemies[id];
    const eliteMult = elite ? 1.65 : 1.0;
    const maxHp = Math.round(tpl.hp * scaleMult * eliteMult);
    return {
      id,
      name: (elite ? '【エリート】' : '') + tpl.name,
      x, y,
      w: tpl.w, h: tpl.h,
      vx: 0, vy: 0,
      facing: -1,
      hp: maxHp, maxHp,
      atk: Math.round(tpl.atk * scaleMult * (elite ? 1.3 : 1.0)),
      def: Math.round(tpl.def * scaleMult),
      spd: tpl.spd * (elite ? 1.15 : 1.0),
      exp: Math.round(tpl.exp * scaleMult * (elite ? 1.8 : 1.0)),
      gold: Math.round(tpl.gold * scaleMult * (elite ? 1.8 : 1.0)),
      ai: tpl.ai || 'boss',
      boss: !!tpl.boss,
      final: !!tpl.final,
      elite,
      color: tpl.color,
      animTime: Math.random() * 5,
      hitFlash: 0,
      atkCd: 1.0 + Math.random(),
      telegraph: 0,
      pendingAttack: null,
      status: { burn: 0, freeze: 0, shock: 0, curse: 0 },
      phase: 1
    };
  },

  updateAll(dt, enemies, player) {
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      e.animTime += dt;
      if (e.hitFlash > 0) e.hitFlash -= dt;

      // Status Effects
      if (e.status.burn > 0) {
        e.status.burn -= dt;
        if (Math.random() < dt * 3) {
          const dot = Math.max(2, Math.round(player.atk * 0.25));
          e.hp -= dot;
          Combat.spawnDamageText(e.x + e.w / 2, e.y, dot, '#f97316', false);
        }
      }
      if (e.status.curse > 0) e.status.curse -= dt;
      if (e.status.shock > 0) e.status.shock -= dt;
      if (e.status.freeze > 0) {
        e.status.freeze -= dt;
        continue; // Frozen enemies skip movement & attacks
      }

      // Boss Phase Transitions
      if (e.boss) {
        const hpRatio = e.hp / e.maxHp;
        if (hpRatio < 0.35 && e.phase < 3) {
          e.phase = 3;
          e.spd *= 1.25;
          Combat.spawnDamageText(e.x + e.w / 2, e.y - 20, 'PHASE 3: 狂乱化!', '#f43f5e', true);
        } else if (hpRatio < 0.70 && e.phase < 2) {
          e.phase = 2;
          e.spd *= 1.15;
          Combat.spawnDamageText(e.x + e.w / 2, e.y - 20, 'PHASE 2: 覚醒!', '#fbbf24', true);
        }
      }

      const dx = (player.x + player.w / 2) - (e.x + e.w / 2);
      const dist = Math.abs(dx);
      e.facing = dx >= 0 ? 1 : -1;

      if (e.atkCd > 0) e.atkCd -= dt;

      // Telegraphing Enemy Attack
      if (e.telegraph > 0) {
        e.telegraph -= dt;
        e.vx = 0;
        if (e.telegraph <= 0 && e.pendingAttack) {
          this.executeAttack(e, player);
          e.pendingAttack = null;
        }
      } else {
        // Movement & Attack Decision
        if (e.ai === 'ranged') {
          if (dist > 290) e.vx = e.facing * e.spd;
          else if (dist < 160) e.vx = -e.facing * e.spd * 0.8;
          else e.vx = 0;

          if (dist < 360 && e.atkCd <= 0) {
            e.telegraph = 0.45;
            e.pendingAttack = 'shot';
            e.atkCd = 2.0;
          }
        } else if (e.ai === 'dash') {
          e.vx = e.facing * e.spd;
          if (dist < 180 && e.atkCd <= 0) {
            e.telegraph = 0.4;
            e.pendingAttack = 'dash';
            e.atkCd = 2.2;
          }
        } else if (e.boss) {
          e.vx = dist > 75 ? e.facing * e.spd : 0;
          if (e.atkCd <= 0) {
            e.telegraph = 0.5;
            if (e.phase === 3) e.pendingAttack = 'boss_nova';
            else if (e.phase === 2 && dist > 140) e.pendingAttack = 'boss_volley';
            else e.pendingAttack = 'boss_smash';
            e.atkCd = Math.max(1.1, 2.2 - e.phase * 0.35);
          }
        } else {
          e.vx = dist > 36 ? e.facing * e.spd : 0;
          if (dist < 52 && e.atkCd <= 0) {
            e.telegraph = 0.38;
            e.pendingAttack = 'melee';
            e.atkCd = 1.5;
          }
        }
      }

      // Gravity (except flyers)
      if (e.ai !== 'fly') {
        e.vy += 1200 * dt;
      } else {
        const targetY = player.y - 20 + Math.sin(e.animTime * 4) * 20;
        e.vy = (targetY - e.y) * 2.5;
      }

      e.x += e.vx * dt;
      e.y += e.vy * dt;
      e.x = Math.max(10, Math.min(Dungeon.width - e.w - 10, e.x));
      if (e.y + e.h >= Dungeon.groundY) {
        e.y = Dungeon.groundY - e.h;
        e.vy = 0;
      }
    }
  },

  executeAttack(e, player) {
    const cx = e.x + e.w / 2;
    const cy = e.y + e.h / 2;

    if (e.pendingAttack === 'shot') {
      Combat.spawnProjectile(cx, cy, e.facing * 310, 0, e.atk, false, e.color, 9);
    } else if (e.pendingAttack === 'dash') {
      e.x += e.facing * 95;
      Combat.checkEnemyHitbox(e.x - 10, e.y, e.w + 20, e.h, e.atk * 1.25, player);
    } else if (e.pendingAttack === 'melee') {
      const hx = e.facing > 0 ? e.x + e.w - 10 : e.x - 32;
      Combat.checkEnemyHitbox(hx, e.y, 42, e.h, e.atk, player);
    } else if (e.pendingAttack === 'boss_smash') {
      const hx = e.facing > 0 ? e.x + e.w - 15 : e.x - 65;
      Combat.checkEnemyHitbox(hx, e.y - 10, 80, e.h + 10, e.atk * 1.2, player);
      Combat.spawnParticles(hx + 40, Dungeon.groundY, e.color, 14);
    } else if (e.pendingAttack === 'boss_volley') {
      [-90, 0, 90].forEach(vy => {
        Combat.spawnProjectile(cx, cy, e.facing * 330, vy, e.atk, false, e.color, 11);
      });
    } else if (e.pendingAttack === 'boss_nova') {
      [-340, -180, 180, 340].forEach(vx => {
        Combat.spawnProjectile(cx, Dungeon.groundY - 22, vx, 0, e.atk * 1.15, false, '#f43f5e', 13);
      });
    }
  }
};
