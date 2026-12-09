// Procedural 8-Stage Dungeon Generator & Interactive Room Objects
const Dungeon = {
  areaIndex: 0,
  stageIndex: 0, // 0..7 (8 stages total)
  // Fixed structure: 0:Normal, 1:Normal, 2:MidBoss, 3:Normal, 4:Event/Elite, 5:MidBoss, 6:FinalArea, 7:Boss
  stagePlan: ['normal', 'normal', 'midboss', 'normal', 'event', 'midboss', 'elite_gauntlet', 'boss'],
  width: 1800,
  groundY: 450,
  platforms: [],
  objects: [], // chests, shrines, portals, merchants, secret walls
  cleared: false,
  runStats: { exp: 0, gold: 0, kills: 0, materials: {} },

  startRun(areaIdx) {
    this.areaIndex = areaIdx;
    this.stageIndex = 0;
    this.runStats = { exp: 0, gold: 0, kills: 0, materials: {} };
    this.generateStage();
  },

  generateStage() {
    const area = DATA.areas[this.areaIndex];
    const type = this.stagePlan[this.stageIndex];
    this.cleared = false;
    this.platforms = [];
    this.objects = [];

    const isBossRoom = (type === 'midboss' || type === 'boss');
    this.width = isBossRoom ? 1100 : 1850 + Math.floor(Math.random() * 450);

    // Generate elevated platforms for vertical platforming action
    const platCount = isBossRoom ? 3 : 6 + Math.floor(Math.random() * 4);
    for (let i = 0; i < platCount; i++) {
      const px = 260 + i * ((this.width - 520) / platCount);
      const py = 270 + (i % 3) * 55;
      const pw = 130 + Math.floor(Math.random() * 60);
      this.platforms.push({ x: px, y: py, w: pw, h: 16 });
    }

    // Populate Interactive Objects (Chests, Material Nodes, Healing Shrines, Secret Room)
    if (!isBossRoom) {
      // Treasure Chest
      this.objects.push({
        type: 'chest', x: 520 + Math.random() * 400, y: this.groundY - 28, w: 32, h: 28,
        opened: false, label: '宝箱を開ける'
      });

      // Material Harvesting Node
      this.objects.push({
        type: 'node', x: 950 + Math.random() * 400, y: this.groundY - 32, w: 30, h: 32,
        opened: false, label: '鉱脈・素材を採取'
      });

      // Special Event / Healing Shrine / Secret Room
      if (type === 'event' || Math.random() < 0.55) {
        const evType = Math.random() < 0.5 ? 'shrine' : 'secret';
        this.objects.push({
          type: evType, x: 1350 + Math.random() * 250, y: this.groundY - 36, w: 34, h: 36,
          opened: false, label: evType === 'shrine' ? '回復の泉を調べる' : '隠し部屋の扉を開く'
        });
      }
    }

    // Exit Portal (unlocks when all enemies in stage are defeated)
    this.objects.push({
      type: 'portal', x: this.width - 110, y: this.groundY - 56, w: 44, h: 56,
      opened: false, label: this.stageIndex === 7 ? '拠点へ凱旋する' : '次のステージへ進む'
    });

    // Spawn Enemies based on Stage Type
    const enemies = [];
    const scaleMult = 1 + this.stageIndex * 0.14 + this.areaIndex * 0.25;

    if (type === 'midboss') {
      enemies.push(EnemySystem.create(area.midBoss, this.width - 280, this.groundY - 70, scaleMult, false));
    } else if (type === 'boss') {
      enemies.push(EnemySystem.create(area.boss, this.width - 300, this.groundY - 84, scaleMult, false));
    } else {
      const count = (type === 'elite_gauntlet' ? 6 : 4) + Math.floor(Math.random() * 3);
      for (let i = 0; i < count; i++) {
        const eid = area.enemies[Math.floor(Math.random() * area.enemies.length)];
        const ex = 420 + (i / count) * (this.width - 620);
        const isElite = (type === 'event' && i === count - 1) || (type === 'elite_gauntlet' && i % 2 === 0);
        enemies.push(EnemySystem.create(eid, ex, this.groundY - 48, scaleMult, isElite));
      }
    }

    return enemies;
  },

  renderBackground(ctx, camX, viewW, viewH) {
    const area = DATA.areas[this.areaIndex];
    const grad = ctx.createLinearGradient(0, 0, 0, viewH);
    grad.addColorStop(0, area.skyTop);
    grad.addColorStop(1, area.skyBot);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, viewW, viewH);

    // Parallax Distant Pillars / Trees / Peaks
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    for (let i = 0; i < 14; i++) {
      const px = ((i * 220 - camX * 0.35) % (viewW + 240) + (viewW + 240)) % (viewW + 240) - 120;
      ctx.fillRect(px, 120 + (i % 3) * 35, 64, viewH - 120);
    }

    // Platforms
    this.platforms.forEach(p => {
      const sx = p.x - camX;
      if (sx + p.w < 0 || sx > viewW) return;
      ctx.fillStyle = area.ground;
      ctx.fillRect(sx, p.y, p.w, p.h);
      ctx.fillStyle = area.grass;
      ctx.fillRect(sx, p.y, p.w, 4);
    });

    // Main Ground
    ctx.fillStyle = area.ground;
    ctx.fillRect(0, this.groundY, viewW, viewH - this.groundY);
    ctx.fillStyle = area.grass;
    ctx.fillRect(0, this.groundY, viewW, 8);

    // Interactive Objects
    this.objects.forEach(obj => {
      const sx = obj.x - camX;
      if (sx + obj.w < -40 || sx > viewW + 40) return;

      if (obj.type === 'chest') {
        ctx.fillStyle = obj.opened ? '#475569' : '#d97706';
        ctx.fillRect(sx, obj.y, obj.w, obj.h);
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(sx + 4, obj.y + 8, obj.w - 8, 4);
      } else if (obj.type === 'node') {
        ctx.fillStyle = obj.opened ? '#334155' : '#38bdf8';
        ctx.beginPath();
        ctx.moveTo(sx + obj.w / 2, obj.y);
        ctx.lineTo(sx + obj.w, obj.y + obj.h);
        ctx.lineTo(sx, obj.y + obj.h);
        ctx.fill();
      } else if (obj.type === 'shrine') {
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(sx + 4, obj.y + 12, obj.w - 8, obj.h - 12);
        ctx.fillStyle = obj.opened ? '#475569' : '#34d399';
        ctx.fillRect(sx + 8, obj.y + 2, obj.w - 16, 12);
      } else if (obj.type === 'secret') {
        ctx.fillStyle = obj.opened ? '#1e1b4b' : '#9333ea';
        ctx.fillRect(sx, obj.y, obj.w, obj.h);
        ctx.strokeStyle = '#facc15';
        ctx.strokeRect(sx + 2, obj.y + 2, obj.w - 4, obj.h - 4);
      } else if (obj.type === 'portal') {
        ctx.fillStyle = this.cleared ? '#22d3ee' : '#334155';
        ctx.fillRect(sx, obj.y, obj.w, obj.h);
        if (this.cleared) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(sx + 10, obj.y + 10, obj.w - 20, obj.h - 14);
        }
      }
    });
  }
};
