// Modular Weapon Crafting & Equipment Generator
const Crafting = {
  uid() {
    return 'itm_' + Math.random().toString(36).substring(2, 9);
  },

  createWeapon(typeId, bladeId, handleId, coreId, forcedRarity = null) {
    const wType = DATA.weaponTypes[typeId] || DATA.weaponTypes.sword;
    const blade = DATA.materials[bladeId] || DATA.materials.iron_ore;
    const handle = DATA.materials[handleId] || DATA.materials.oak_wood;
    const core = DATA.materials[coreId] || DATA.materials.mana_stone;

    const rarity = forcedRarity || this.rollRarity((blade.tier + handle.tier + core.tier) / 3);
    const rMult = DATA.rarities[rarity].mult;

    const baseAtk = (12 + blade.atk * 1.4) * wType.atkMult * rMult;
    const atkSpd = +(wType.spdMult + handle.spd).toFixed(2);
    const crit = +(0.05 + handle.crit + (rarity === 'Legendary' || rarity === 'Mythic' ? 0.08 : 0)).toFixed(2);
    const range = Math.round(wType.range + blade.range);

    const elemName = DATA.elements[blade.element].name;
    const prefix = blade.element === 'none' ? '' : elemName.replace('属性', '') + 'の';
    const name = `${prefix}${wType.name}【${core.name.slice(0, 2)}】`;

    return {
      id: this.uid(),
      slot: 'weapon',
      name,
      type: typeId,
      bladeId,
      handleId,
      coreId,
      rarity,
      element: blade.element,
      atk: Math.round(baseAtk),
      atkSpd,
      crit,
      range,
      skillType: core.skillType,
      skillPower: +(core.skillPower * rMult).toFixed(2),
      upgradeLv: 0
    };
  },

  rollRarity(avgTier = 1) {
    const bonus = (avgTier - 1) * 8;
    const roll = Math.random() * 100 - bonus;
    if (roll < 3) return 'Mythic';
    if (roll < 10) return 'Legendary';
    if (roll < 25) return 'Epic';
    if (roll < 55) return 'Rare';
    return 'Common';
  },

  generateRandomLoot(areaIndex) {
    const r = Math.random();
    const rarities = ['Common', 'Rare', 'Epic', 'Legendary', 'Mythic'];
    const maxR = Math.min(4, Math.floor(areaIndex / 1.5) + 2);
    const rarity = rarities[Math.min(maxR, Math.floor(Math.pow(Math.random(), 1.8) * (maxR + 1)))];
    const rMult = DATA.rarities[rarity].mult;

    if (r < 0.45) {
      // Weapon
      const wKeys = Object.keys(DATA.weaponTypes);
      const bKeys = Object.keys(DATA.materials).filter(k => DATA.materials[k].part === 'blade');
      const hKeys = Object.keys(DATA.materials).filter(k => DATA.materials[k].part === 'handle');
      const cKeys = Object.keys(DATA.materials).filter(k => DATA.materials[k].part === 'core');
      return this.createWeapon(
        wKeys[Math.floor(Math.random() * wKeys.length)],
        bKeys[Math.min(bKeys.length - 1, Math.floor(Math.random() * (areaIndex + 2)))],
        hKeys[Math.min(hKeys.length - 1, Math.floor(Math.random() * (areaIndex + 2)))],
        cKeys[Math.min(cKeys.length - 1, Math.floor(Math.random() * (areaIndex + 2)))],
        rarity
      );
    } else if (r < 0.75) {
      // Armor
      const prefixes = ['鋼鉄の', '竜鱗の', '精霊の', '暗黒の', '聖騎士の'];
      const elemKeys = Object.keys(DATA.elements);
      return {
        id: this.uid(),
        slot: 'armor',
        name: `${prefixes[Math.min(4, areaIndex)]}胸当て`,
        rarity,
        def: Math.round((8 + areaIndex * 5) * rMult),
        hp: Math.round((30 + areaIndex * 20) * rMult),
        resist: elemKeys[Math.floor(Math.random() * elemKeys.length)]
      };
    } else {
      // Accessory
      const names = ['疾風の護符', '狂戦士の腕輪', '賢者の首飾り', '吸血の指輪', '幸運のタリスマン'];
      const idx = Math.floor(Math.random() * names.length);
      return {
        id: this.uid(),
        slot: 'accessory',
        name: names[idx],
        rarity,
        atk: Math.round((4 + areaIndex * 3) * rMult),
        crit: +(0.04 + areaIndex * 0.015).toFixed(2),
        bonus: ['攻撃速度+10%', 'クリティカル倍率+20%', 'スキルCD-12%', '攻撃時HP+2回復', 'ドロップ率+15%'][idx]
      };
    }
  },

  canCraft(state, bladeId, handleId, coreId, goldCost) {
    if (state.gold < goldCost) return false;
    const req = {};
    [bladeId, handleId, coreId].forEach(id => req[id] = (req[id] || 0) + 1);
    return Object.keys(req).every(id => (state.materials[id] || 0) >= req[id]);
  },

  executeCraft(state, typeId, bladeId, handleId, coreId) {
    const forgeLv = state.baseLevels.forge;
    const goldCost = Math.max(20, 60 - forgeLv * 8);
    if (!this.canCraft(state, bladeId, handleId, coreId, goldCost)) return null;

    state.gold -= goldCost;
    state.materials[bladeId]--;
    state.materials[handleId]--;
    state.materials[coreId]--;

    // Higher forge level grants rarity boost chance
    let forced = null;
    if (forgeLv >= 4 && Math.random() < 0.25) forced = 'Legendary';
    else if (forgeLv >= 2 && Math.random() < 0.35) forced = 'Epic';

    const wpn = this.createWeapon(typeId, bladeId, handleId, coreId, forced);
    state.inventory.weapons.push(wpn);
    return wpn;
  },

  upgradeWeapon(state, wpn) {
    const maxLv = state.baseLevels.forge * 3;
    if (wpn.upgradeLv >= maxLv) return false;
    const cost = (wpn.upgradeLv + 1) * 75;
    if (state.gold < cost) return false;
    state.gold -= cost;
    wpn.upgradeLv++;
    wpn.atk = Math.round(wpn.atk * 1.12 + 3);
    return true;
  }
};
