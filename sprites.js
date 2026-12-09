// Pixel Art Procedural Renderer for Characters, Weapons, Enemies, Bosses & Environments
const PixelArt = {
  drawPixelRect(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  },

  drawPlayer(ctx, p) {
    ctx.save();
    const cx = Math.round(p.x + p.w / 2);
    const cy = Math.round(p.y + p.h / 2);
    ctx.translate(cx, cy);
    if (p.facing < 0) ctx.scale(-1, 1);

    // Invincibility blink
    if (p.invuln > 0 && Math.floor(p.invuln * 20) % 2 === 0) {
      ctx.globalAlpha = 0.45;
    }

    const cls = DATA.classes[p.classId];
    const walkBob = (Math.abs(p.vx) > 10 && p.grounded) ? Math.sin(p.animTime * 16) * 2 : 0;
    const legSwing = (Math.abs(p.vx) > 10 && p.grounded) ? Math.sin(p.animTime * 16) * 5 : 0;

    // Shadow
    this.drawPixelRect(ctx, -12, p.h / 2 - 2, 24, 4, 'rgba(0,0,0,0.45)');

    // Cape / Cloak
    this.drawPixelRect(ctx, -11, -6 + walkBob, 6, 18, cls.color);

    // Legs
    this.drawPixelRect(ctx, -7 + legSwing, 8, 5, 10, '#1e293b');
    this.drawPixelRect(ctx, 2 - legSwing, 8, 5, 10, '#334155');

    // Torso Armor
    this.drawPixelRect(ctx, -8, -6 + walkBob, 16, 15, cls.color);
    this.drawPixelRect(ctx, -5, -4 + walkBob, 10, 9, '#e2e8f0');

    // Head
    this.drawPixelRect(ctx, -7, -18 + walkBob, 14, 12, '#fed7aa');
    // Hair / Helmet
    this.drawPixelRect(ctx, -8, -20 + walkBob, 16, 5, cls.hair);
    this.drawPixelRect(ctx, -8, -16 + walkBob, 4, 8, cls.hair);
    // Eye
    this.drawPixelRect(ctx, 3, -14 + walkBob, 3, 3, '#0f172a');

    // Weapon Rendering with Swing Animation
    const wpn = p.equipped.weapon;
    const elemColor = wpn ? DATA.elements[wpn.element].color : '#cbd5e1';
    const wType = wpn ? wpn.type : 'sword';

    ctx.save();
    ctx.translate(4, 0 + walkBob);
    let swingAngle = -0.35;
    if (p.attackTimer > 0) {
      const prog = 1 - (p.attackTimer / p.attackDuration);
      swingAngle = -1.3 + prog * 2.5;
    }
    ctx.rotate(swingAngle);

    // Handle
    this.drawPixelRect(ctx, -2, -2, 8, 4, '#78350f');
    // Blade / Head based on weapon type
    if (wType === 'greatsword') {
      this.drawPixelRect(ctx, 6, -5, 34, 10, elemColor);
      this.drawPixelRect(ctx, 8, -2, 28, 4, '#ffffff');
    } else if (wType === 'dagger') {
      this.drawPixelRect(ctx, 6, -2, 16, 4, elemColor);
      this.drawPixelRect(ctx, 2, 5, 14, 3, elemColor);
    } else if (wType === 'spear') {
      this.drawPixelRect(ctx, -6, -1, 36, 3, '#92400e');
      this.drawPixelRect(ctx, 30, -4, 12, 8, elemColor);
    } else if (wType === 'axe') {
      this.drawPixelRect(ctx, 6, -2, 22, 4, '#78350f');
      this.drawPixelRect(ctx, 20, -10, 10, 16, elemColor);
    } else if (wType === 'bow') {
      this.drawPixelRect(ctx, 8, -14, 4, 28, '#92400e');
      this.drawPixelRect(ctx, 6, -13, 2, 26, elemColor);
    } else if (wType === 'staff') {
      this.drawPixelRect(ctx, -4, -2, 30, 3, '#713f12');
      this.drawPixelRect(ctx, 25, -5, 8, 8, elemColor);
    } else if (wType === 'scythe') {
      this.drawPixelRect(ctx, -4, -2, 32, 3, '#334155');
      this.drawPixelRect(ctx, 26, -14, 6, 16, elemColor);
    } else {
      // Sword
      this.drawPixelRect(ctx, 6, -3, 24, 6, elemColor);
      this.drawPixelRect(ctx, 8, -1, 20, 2, '#ffffff');
    }
    ctx.restore();
    ctx.restore();
  },

  drawEnemy(ctx, e) {
    ctx.save();
    const cx = Math.round(e.x + e.w / 2);
    const cy = Math.round(e.y + e.h / 2);
    ctx.translate(cx, cy);
    if (e.facing < 0) ctx.scale(-1, 1);

    if (e.hitFlash > 0) {
      ctx.filter = 'brightness(2.5)';
    }

    const bob = Math.sin(e.animTime * 8) * 2;
    // Shadow
    this.drawPixelRect(ctx, -e.w * 0.4, e.h / 2 - 2, e.w * 0.8, 4, 'rgba(0,0,0,0.45)');

    // Body
    this.drawPixelRect(ctx, -e.w / 2, -e.h / 2 + bob, e.w, e.h - bob, e.color);
    // Inner armor / core detail
    this.drawPixelRect(ctx, -e.w * 0.3, -e.h * 0.25 + bob, e.w * 0.6, e.h * 0.5, 'rgba(0,0,0,0.28)');

    // Horns / Crown for Boss or Elite
    if (e.boss || e.elite) {
      this.drawPixelRect(ctx, -e.w * 0.35, -e.h / 2 - 8 + bob, 6, 10, '#fbbf24');
      this.drawPixelRect(ctx, e.w * 0.2, -e.h / 2 - 8 + bob, 6, 10, '#fbbf24');
    }

    // Glowing Eyes
    const eyeColor = e.telegraph > 0 ? '#ffffff' : '#fef08a';
    this.drawPixelRect(ctx, e.w * 0.12, -e.h * 0.2 + bob, 5, 5, eyeColor);
    this.drawPixelRect(ctx, e.w * 0.14, -e.h * 0.18 + bob, 2, 2, '#dc2626');

    // Telegraph Warning Indicator
    if (e.telegraph > 0) {
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(-4, -e.h / 2 - 20, 8, 12);
      ctx.fillRect(-4, -e.h / 2 - 6, 8, 4);
    }

    ctx.restore();

    // Status Effect Badges & Mini HP Bar (for non-bosses)
    if (!e.boss) {
      const bw = Math.max(28, e.w);
      const bx = e.x + e.w / 2 - bw / 2;
      const by = e.y - 10;
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(bx, by, bw, 5);
      ctx.fillStyle = e.elite ? '#f59e0b' : '#ef4444';
      ctx.fillRect(bx, by, bw * Math.max(0, e.hp / e.maxHp), 5);
    }
  },

  drawBaseScene(ctx, w, h, baseLevels) {
    // Sky
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#0f172a');
    grad.addColorStop(1, '#1e293b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Stars & Moon
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(820, 35, 32, 32);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(812, 30, 22, 22);

    // Distant Mountains
    ctx.fillStyle = '#172033';
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 180 - 40, 240);
      ctx.lineTo(i * 180 + 70, 110 + (i % 2) * 30);
      ctx.lineTo(i * 180 + 180, 240);
      ctx.fill();
    }

    // Ground
    ctx.fillStyle = '#292524';
    ctx.fillRect(0, 240, w, h - 240);
    ctx.fillStyle = '#15803d';
    ctx.fillRect(0, 236, w, 8);

    // Draw Buildings evolving with facility levels
    const drawBuilding = (x, bw, bh, color, roofColor, lv, label) => {
      const extraH = (lv - 1) * 14;
      const totalH = bh + extraH;
      const y = 236 - totalH;
      // Wall
      ctx.fillStyle = color;
      ctx.fillRect(x, y, bw, totalH);
      // Roof
      ctx.fillStyle = roofColor;
      ctx.beginPath();
      ctx.moveTo(x - 10, y);
      ctx.lineTo(x + bw / 2, y - 28 - lv * 3);
      ctx.lineTo(x + bw + 10, y);
      ctx.fill();
      // Windows
      ctx.fillStyle = '#fbbf24';
      for (let r = 0; r < lv; r++) {
        ctx.fillRect(x + 18, y + 16 + r * 24, 14, 14);
        ctx.fillRect(x + bw - 32, y + 16 + r * 24, 14, 14);
      }
      // Door
      ctx.fillStyle = '#451a03';
      ctx.fillRect(x + bw / 2 - 12, 236 - 32, 24, 32);
      // Label
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 12px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${label} Lv.${lv}`, x + bw / 2, 262);
    };

    drawBuilding(70,  120, 75, '#475569', '#991b1b', baseLevels.forge, '武器工房');
    drawBuilding(240, 115, 70, '#57534e', '#b45309', baseLevels.shop, '道具屋');
    drawBuilding(415, 140, 90, '#334155', '#1d4ed8', baseLevels.guild, '冒険者ギルド');
    drawBuilding(610, 115, 72, '#44403c', '#047857', baseLevels.storage, '倉庫');

    // Dungeon Portal on Right
    ctx.fillStyle = '#1e1b4b';
    ctx.fillRect(790, 146, 90, 90);
    ctx.fillStyle = '#7c3aed';
    ctx.fillRect(802, 158, 66, 78);
    ctx.fillStyle = '#c4b5fd';
    ctx.fillRect(816, 172, 38, 64);
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('ダンジョン門', 835, 262);
  }
};
