// Persistent Save / Load & State Management
const SaveSystem = {
  KEY: 'dungeon_slasher_chronicles_v1',

  createDefaultState() {
    const chars = {};
    Object.keys(DATA.classes).forEach(cid => {
      chars[cid] = {
        unlocked: cid === 'swordsman',
        lv: 1,
        exp: 0,
        sp: 1,
        skills: { atk: 0, def: 0, hp: 0, spd: 0, crit: 0, dodge: 0, passive: 0, ultimate: 0 }
      };
    });

    const starterSword = Crafting.createWeapon('sword', 'iron_ore', 'oak_wood', 'mana_stone', 'Common');
    const starterArmor = { id: 'armor_init', name: '見習いの革鎧', slot: 'armor', rarity: 'Common', def: 5, hp: 20, resist: 'none' };
    const starterAcc   = { id: 'acc_init',   name: '冒険者の指輪', slot: 'accessory', rarity: 'Common', crit: 0.04, atk: 3, bonus: '獲得ゴールド+10%' };

    return {
      gold: 150,
      selectedClass: 'swordsman',
      characters: chars,
      materials: {
        iron_ore: 4,
        oak_wood: 4,
        mana_stone: 2,
        flame_fang: 1,
        wind_feather: 1
      },
      consumables: {
        potion: 3,
        elixir: 1
      },
      inventory: {
        weapons: [starterSword],
        armors: [starterArmor],
        accessories: [starterAcc]
      },
      equipped: {
        weaponId: starterSword.id,
        armorId: starterArmor.id,
        accessoryId: starterAcc.id
      },
      baseLevels: {
        forge: 1,
        shop: 1,
        guild: 1,
        storage: 1
      },
      clearedAreas: [],
      settings: {
        sound: true,
        bgm: true,
        keys: { left: 'KeyA', right: 'KeyD', jump: 'Space', attack: 'KeyJ', skill: 'KeyK', heavy: 'KeyU', dodge: 'ShiftLeft', interact: 'KeyE' }
      }
    };
  },

  save(state) {
    try {
      localStorage.setItem(this.KEY, JSON.stringify(state));
      return true;
    } catch (e) {
      console.error('Save failed', e);
      return false;
    }
  },

  load() {
    try {
      const raw = localStorage.getItem(this.KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      const def = this.createDefaultState();
      return Object.assign(def, parsed);
    } catch (e) {
      return null;
    }
  },

  hasSave() {
    return !!localStorage.getItem(this.KEY);
  },

  reset() {
    localStorage.removeItem(this.KEY);
  }
};
