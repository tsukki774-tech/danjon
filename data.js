// Game Master Data: Classes, Weapons, Materials, Areas, Enemies, Rarities
const DATA = {
  rarities: {
    Common:    { name: 'Common',    mult: 1.0, color: '#cbd5e1', weight: 50 },
    Rare:      { name: 'Rare',      mult: 1.25, color: '#38bdf8', weight: 28 },
    Epic:      { name: 'Epic',      mult: 1.55, color: '#c084fc', weight: 14 },
    Legendary: { name: 'Legendary', mult: 1.95, color: '#fbbf24', weight: 6 },
    Mythic:    { name: 'Mythic',    mult: 2.5,  color: '#f43f5e', weight: 2 }
  },

  elements: {
    none:    { name: '無属性', color: '#e2e8f0', status: null },
    fire:    { name: '炎属性', color: '#f97316', status: 'burn' },
    ice:     { name: '氷属性', color: '#38bdf8', status: 'freeze' },
    thunder: { name: '雷属性', color: '#facc15', status: 'shock' },
    dark:    { name: '闇属性', color: '#a855f7', status: 'curse' },
    holy:    { name: '光属性', color: '#fef08a', status: 'smite' }
  },

  classes: {
    swordsman: {
      id: 'swordsman', name: '剣士', role: '攻守のバランス型', cost: 0,
      color: '#3b82f6', hair: '#1e293b',
      baseStats: { hp: 120, atk: 16, def: 8, spd: 230, crit: 0.10, atkSpd: 1.0 },
      passives: ['剣技の心得：攻撃力+10%', '闘志：コンボ継続でクリティカル率+8%'],
      defaultWeapon: 'sword'
    },
    knight: {
      id: 'knight', name: '騎士', role: '防御・耐久型', cost: 300,
      color: '#eab308', hair: '#f8fafc',
      baseStats: { hp: 180, atk: 14, def: 16, spd: 195, crit: 0.06, atkSpd: 0.9 },
      passives: ['鉄壁の加護：被ダメージ15%軽減', '不屈：HP30%以下で防御力2倍'],
      defaultWeapon: 'greatsword'
    },
    mage: {
      id: 'mage', name: '魔法使い', role: '魔法・範囲攻撃型', cost: 450,
      color: '#8b5cf6', hair: '#e0e7ff',
      baseStats: { hp: 95, atk: 22, def: 5, spd: 215, crit: 0.14, atkSpd: 1.05 },
      passives: ['魔力増幅：属性・スキルダメージ+25%', 'マナ循環：スキルCD短縮15%'],
      defaultWeapon: 'staff'
    },
    thief: {
      id: 'thief', name: '盗賊', role: '速度・クリティカル型', cost: 500,
      color: '#10b981', hair: '#064e3b',
      baseStats: { hp: 105, atk: 15, def: 6, spd: 280, crit: 0.25, atkSpd: 1.3 },
      passives: ['急所狙い：クリティカル倍率2.2倍', '軽業：回避無敵時間延長＆移動速度UP'],
      defaultWeapon: 'dagger'
    },
    hunter: {
      id: 'hunter', name: '狩人', role: '遠距離攻撃型', cost: 600,
      color: '#84cc16', hair: '#713f12',
      baseStats: { hp: 110, atk: 18, def: 7, spd: 245, crit: 0.18, atkSpd: 1.15 },
      passives: ['鷹の目：遠距離攻撃の威力+20%', '離脱射撃：回避直後の攻撃が確定クリティカル'],
      defaultWeapon: 'bow'
    },
    priest: {
      id: 'priest', name: '僧侶', role: '回復・支援型', cost: 650,
      color: '#f472b6', hair: '#fef08a',
      baseStats: { hp: 130, atk: 15, def: 10, spd: 220, crit: 0.10, atkSpd: 1.0 },
      passives: ['聖なる祈り：ステージ移動時にHP20%回復', '浄化の光：状態異常耐性+50%＆光属性強化'],
      defaultWeapon: 'scythe'
    }
  },

  weaponTypes: {
    sword:      { id: 'sword',      name: '片手剣', atkMult: 1.0, spdMult: 1.1, range: 58,  type: 'melee',  desc: '素早い連撃と扱いやすいリーチ' },
    greatsword: { id: 'greatsword', name: '大剣',   atkMult: 1.55,spdMult: 0.72,range: 84,  type: 'melee',  desc: '広範囲・高威力・強ノックバック' },
    dagger:     { id: 'dagger',     name: '双剣',   atkMult: 0.78,spdMult: 1.55,range: 46,  type: 'melee',  desc: '超高速の2連斬撃と高クリティカル' },
    spear:      { id: 'spear',      name: '槍',     atkMult: 1.15,spdMult: 1.0, range: 96,  type: 'melee',  desc: '長い突きリーチで安全圏から攻撃' },
    axe:        { id: 'axe',        name: '斧',     atkMult: 1.4, spdMult: 0.82,range: 68,  type: 'melee',  desc: '装甲貫通と高クリティカルダメージ' },
    bow:        { id: 'bow',        name: '弓',     atkMult: 1.05,spdMult: 1.1, range: 380, type: 'ranged', desc: '高速の矢を放つ遠距離武器' },
    staff:      { id: 'staff',      name: '杖',     atkMult: 1.25,spdMult: 0.92,range: 340, type: 'magic',  desc: '爆発する魔力弾を放つ魔法武器' },
    scythe:     { id: 'scythe',     name: '鎌',     atkMult: 1.3, spdMult: 0.95,range: 82,  type: 'melee',  desc: '広角の薙ぎ払いとHP吸収適性' }
  },

  // Craftable Materials (Blade / Handle / Core)
  materials: {
    // BLADE PARTS (刃)
    iron_ore:      { id: 'iron_ore',      name: '鉄鉱石',     part: 'blade', tier: 1, atk: 6,  range: 0,  element: 'none',    price: 40,  color: '#94a3b8', desc: '標準的な鋼の刃' },
    flame_fang:    { id: 'flame_fang',    name: '炎竜の牙',   part: 'blade', tier: 2, atk: 12, range: 8,  element: 'fire',    price: 110, color: '#f97316', desc: '炎を纏い火傷を与える刃' },
    frost_shard:   { id: 'frost_shard',   name: '氷晶の欠片', part: 'blade', tier: 2, atk: 11, range: 6,  element: 'ice',     price: 110, color: '#38bdf8', desc: '冷気で敵を凍結させる刃' },
    thunder_horn:  { id: 'thunder_horn',  name: '雷獣の角',   part: 'blade', tier: 3, atk: 16, range: 10, element: 'thunder', price: 180, color: '#facc15', desc: '連鎖する雷撃を放つ刃' },
    abyss_obsidian:{ id: 'abyss_obsidian',name: '深淵の黒曜石',part:'blade', tier: 4, atk: 24, range: 14, element: 'dark',    price: 300, color: '#a855f7', desc: '闇の波動で敵を蝕む魔刃' },
    sun_adamant:   { id: 'sun_adamant',   name: '太陽神の聖鋼',part:'blade', tier: 5, atk: 34, range: 18, element: 'holy',    price: 500, color: '#fef08a', desc: '聖なる閃光で邪悪を討つ神刃' },

    // HANDLE PARTS (柄)
    oak_wood:      { id: 'oak_wood',      name: '樫の古木',   part: 'handle', tier: 1, spd: 0.05, crit: 0.02, price: 35,  color: '#a16207', desc: '握りやすい頑丈な柄' },
    wind_feather:  { id: 'wind_feather',  name: '疾風の羽根', part: 'handle', tier: 2, spd: 0.22, crit: 0.06, price: 100, color: '#34d399', desc: '攻撃速度が大幅に上がる軽い柄' },
    shadow_leather:{ id: 'shadow_leather',name: '影豹の革',   part: 'handle', tier: 3, spd: 0.15, crit: 0.14, price: 170, color: '#6366f1', desc: '急所を突きやすくなる柄' },
    dragon_bone:   { id: 'dragon_bone',   name: '古竜の脊椎', part: 'handle', tier: 4, spd: 0.28, crit: 0.18, price: 290, color: '#f43f5e', desc: '圧倒的な速度と精度を生む柄' },

    // CORE PARTS (コア - 武器スキル変化)
    mana_stone:    { id: 'mana_stone',    name: '魔力石',     part: 'core', tier: 1, skillType: 'wave',      skillPower: 1.6, price: 50,  color: '#60a5fa', desc: 'スキル：前方にエネルギー波を放つ' },
    blaze_core:    { id: 'blaze_core',    name: '業火の核',   part: 'core', tier: 2, skillType: 'fire_nova', skillPower: 2.1, price: 140, color: '#ea580c', desc: 'スキル：炎の斬撃波＆周囲爆炎' },
    glacier_core:  { id: 'glacier_core',  name: '絶対零度核', part: 'core', tier: 2, skillType: 'ice_lance', skillPower: 2.0, price: 140, color: '#0284c7', desc: 'スキル：貫通する氷柱3連射＆凍結' },
    storm_core:    { id: 'storm_core',    name: '迅雷の宝珠', part: 'core', tier: 3, skillType: 'chain_bolt',skillPower: 2.3, price: 220, color: '#eab308', desc: 'スキル：敵から敵へ連鎖する落雷' },
    void_heart:    { id: 'void_heart',    name: '魔王の心臓', part: 'core', tier: 4, skillType: 'void_slash',skillPower: 2.9, price: 380, color: '#9333ea', desc: 'スキル：闇の巨大斬撃＋HP吸収' }
  },

  areas: [
    {
      id: 'forest', name: '1. 迷いの森林', lvReq: 1,
      skyTop: '#132a1c', skyBot: '#244730', ground: '#3b2d1f', grass: '#22c55e',
      drops: ['iron_ore', 'oak_wood', 'wind_feather', 'mana_stone'],
      enemies: ['slime', 'goblin', 'wolf'],
      midBoss: 'treant', boss: 'forest_dragon',
      bgmTempo: 130, bgmScale: [261.6, 293.7, 329.6, 392.0, 440.0]
    },
    {
      id: 'cave', name: '2. 地底の晶洞', lvReq: 3,
      skyTop: '#141829', skyBot: '#232942', ground: '#334155', grass: '#64748b',
      drops: ['iron_ore', 'frost_shard', 'oak_wood', 'mana_stone'],
      enemies: ['bat', 'skeleton', 'golem'],
      midBoss: 'crystal_golem', boss: 'cave_wyrm',
      bgmTempo: 120, bgmScale: [220.0, 246.9, 261.6, 329.6, 349.2]
    },
    {
      id: 'volcano', name: '3. 灼熱の火山', lvReq: 6,
      skyTop: '#2b0d0d', skyBot: '#5c1916', ground: '#451a03', grass: '#ea580c',
      drops: ['flame_fang', 'blaze_core', 'wind_feather', 'shadow_leather'],
      enemies: ['fire_imp', 'lava_slime', 'orc_warrior'],
      midBoss: 'magma_knight', boss: 'inferno_ifrit',
      bgmTempo: 145, bgmScale: [293.7, 311.1, 370.0, 440.0, 466.2]
    },
    {
      id: 'ice', name: '4. 氷雪の霊峰', lvReq: 9,
      skyTop: '#0c2438', skyBot: '#1e496b', ground: '#cbd5e1', grass: '#38bdf8',
      drops: ['frost_shard', 'glacier_core', 'shadow_leather', 'thunder_horn'],
      enemies: ['ice_spirit', 'yeti', 'frost_archer'],
      midBoss: 'ice_valkyrie', boss: 'blizzard_fenrir',
      bgmTempo: 125, bgmScale: [246.9, 277.2, 293.7, 370.0, 440.0]
    },
    {
      id: 'castle', name: '5. 呪われた廃城', lvReq: 12,
      skyTop: '#1c1326', skyBot: '#322045', ground: '#27272a', grass: '#71717a',
      drops: ['thunder_horn', 'storm_core', 'dragon_bone', 'abyss_obsidian'],
      enemies: ['dark_knight', 'necromancer', 'gargoyle'],
      midBoss: 'dullahan', boss: 'vampire_lord',
      bgmTempo: 138, bgmScale: [220.0, 261.6, 311.1, 329.6, 415.3]
    },
    {
      id: 'demon', name: '6. 終焉の魔界', lvReq: 16,
      skyTop: '#1a0510', skyBot: '#3b0a24', ground: '#18181b', grass: '#e11d48',
      drops: ['abyss_obsidian', 'void_heart', 'dragon_bone', 'sun_adamant'],
      enemies: ['demon_guard', 'arch_mage', 'chaos_beast'],
      midBoss: 'abyss_general', boss: 'demon_king',
      bgmTempo: 155, bgmScale: [196.0, 207.7, 246.9, 293.7, 311.1]
    }
  ],

  enemies: {
    slime:       { name: 'フォレストスライム', hp: 42,  atk: 8,  def: 1, spd: 85,  exp: 14, gold: 12, ai: 'chase',  color: '#22c55e', w: 28, h: 24 },
    goblin:      { name: 'ゴブリン兵',         hp: 58,  atk: 11, def: 3, spd: 130, exp: 20, gold: 18, ai: 'melee',  color: '#65a30d', w: 28, h: 36 },
    wolf:        { name: 'ダイアウルフ',       hp: 52,  atk: 13, def: 2, spd: 185, exp: 22, gold: 20, ai: 'dash',   color: '#94a3b8', w: 38, h: 26 },
    bat:         { name: 'ケイブバット',       hp: 48,  atk: 14, def: 2, spd: 165, exp: 25, gold: 22, ai: 'fly',    color: '#a855f7', w: 30, h: 22 },
    skeleton:    { name: 'スケルトンアーチャー',hp: 68, atk: 16, def: 4, spd: 100, exp: 30, gold: 26, ai: 'ranged', color: '#e2e8f0', w: 28, h: 38 },
    golem:       { name: 'ロックゴーレム',     hp: 120, atk: 20, def: 10,spd: 65,  exp: 42, gold: 35, ai: 'melee',  color: '#64748b', w: 40, h: 46 },
    fire_imp:    { name: 'フレイムインプ',     hp: 85,  atk: 22, def: 5, spd: 150, exp: 48, gold: 40, ai: 'ranged', color: '#f97316', w: 28, h: 32 },
    lava_slime:  { name: 'マグマスライム',     hp: 105, atk: 24, def: 6, spd: 95,  exp: 50, gold: 42, ai: 'chase',  color: '#dc2626', w: 32, h: 26 },
    orc_warrior: { name: 'オーク重戦士',       hp: 145, atk: 28, def: 9, spd: 110, exp: 62, gold: 52, ai: 'dash',   color: '#b45309', w: 36, h: 44 },
    ice_spirit:  { name: 'フロストスピリット', hp: 115, atk: 30, def: 7, spd: 140, exp: 70, gold: 60, ai: 'fly',    color: '#38bdf8', w: 30, h: 34 },
    yeti:        { name: 'スノーイエティ',     hp: 190, atk: 35, def: 12,spd: 95,  exp: 85, gold: 72, ai: 'melee',  color: '#f1f5f9', w: 42, h: 48 },
    frost_archer:{ name: '氷結の狙撃手',       hp: 125, atk: 33, def: 8, spd: 120, exp: 78, gold: 68, ai: 'ranged', color: '#0284c7', w: 28, h: 38 },
    dark_knight: { name: 'ダークナイト',       hp: 230, atk: 42, def: 16,spd: 125, exp: 110,gold: 95, ai: 'dash',   color: '#4c1d95', w: 34, h: 44 },
    necromancer: { name: 'ネクロマンサー',     hp: 170, atk: 46, def: 10,spd: 100, exp: 115,gold: 100,ai: 'ranged', color: '#9333ea', w: 30, h: 40 },
    gargoyle:    { name: 'ガーゴイル',         hp: 195, atk: 40, def: 14,spd: 175, exp: 105,gold: 90, ai: 'fly',    color: '#52525b', w: 36, h: 36 },
    demon_guard: { name: '魔界近衛兵',         hp: 310, atk: 54, def: 20,spd: 135, exp: 160,gold: 140,ai: 'melee',  color: '#be123c', w: 36, h: 46 },
    arch_mage:   { name: 'アークデーモン',     hp: 260, atk: 60, def: 15,spd: 120, exp: 175,gold: 155,ai: 'ranged', color: '#e11d48', w: 34, h: 44 },
    chaos_beast: { name: 'カオスビースト',     hp: 290, atk: 58, def: 16,spd: 210, exp: 170,gold: 150,ai: 'dash',   color: '#881337', w: 44, h: 34 },

    // MID BOSSES & BOSSES
    treant:          { name: '【中ボス】古樹の守護者トレント', hp: 320,  atk: 18, def: 6,  spd: 75,  exp: 100, gold: 100, boss: true, color: '#15803d', w: 56, h: 68 },
    forest_dragon:   { name: '【ボス】翠緑の翼竜ヴェルドラ',   hp: 650,  atk: 24, def: 8,  spd: 130, exp: 260, gold: 250, boss: true, final: true, color: '#10b981', w: 72, h: 64 },
    crystal_golem:   { name: '【中ボス】晶洞の巨兵',           hp: 520,  atk: 26, def: 12, spd: 80,  exp: 160, gold: 150, boss: true, color: '#38bdf8', w: 58, h: 68 },
    cave_wyrm:       { name: '【ボス】地底の魔竜バジリスク',   hp: 980,  atk: 32, def: 12, spd: 145, exp: 380, gold: 350, boss: true, final: true, color: '#6366f1', w: 76, h: 62 },
    magma_knight:    { name: '【中ボス】業火の重騎士',         hp: 780,  atk: 36, def: 15, spd: 110, exp: 240, gold: 220, boss: true, color: '#ea580c', w: 54, h: 66 },
    inferno_ifrit:   { name: '【ボス】炎帝イフリート',         hp: 1450, atk: 44, def: 16, spd: 155, exp: 550, gold: 500, boss: true, final: true, color: '#ef4444', w: 74, h: 72 },
    ice_valkyrie:    { name: '【中ボス】氷刃の戦乙女',         hp: 1100, atk: 46, def: 16, spd: 165, exp: 340, gold: 320, boss: true, color: '#0ea5e9', w: 50, h: 64 },
    blizzard_fenrir: { name: '【ボス】絶対零度の魔狼フェンリル',hp:1950, atk: 54, def: 18, spd: 195, exp: 760, gold: 700, boss: true, final: true, color: '#7dd3fc', w: 80, h: 58 },
    dullahan:        { name: '【中ボス】首なし騎士デュラハン', hp: 1550, atk: 58, def: 22, spd: 150, exp: 480, gold: 450, boss: true, color: '#7e22ce', w: 56, h: 68 },
    vampire_lord:    { name: '【ボス】真祖吸血鬼ドラキュラ',   hp: 2650, atk: 68, def: 22, spd: 180, exp: 1050,gold: 950, boss: true, final: true, color: '#a21caf', w: 64, h: 72 },
    abyss_general:   { name: '【中ボス】魔界四天王アバドン',   hp: 2200, atk: 74, def: 26, spd: 165, exp: 700, gold: 650, boss: true, color: '#be123c', w: 62, h: 72 },
    demon_king:      { name: '【ラスボス】終焉の魔王ゾディアック',hp:3800,atk: 88, def: 30, spd: 185, exp: 2000,gold: 2000,boss: true, final: true, color: '#f43f5e', w: 86, h: 84 }
  }
};
