// Character Skill Tree & Passive Progression
const SkillTree = {
  nodes: [
    { id: 'atk',      branch: '武勇ルート', name: '剛力鍛錬',     max: 5, desc: '攻撃力 +10% / Lv' },
    { id: 'crit',     branch: '武勇ルート', name: '急所看破',     max: 5, desc: 'クリティカル率 +4% / Lv' },
    { id: 'spd',      branch: '疾風ルート', name: '神速の連撃',   max: 5, desc: '攻撃速度 +7% / Lv' },
    { id: 'dodge',    branch: '疾風ルート', name: '幻影ステップ', max: 5, desc: '回避CD短縮＆無敵延長 / Lv' },
    { id: 'hp',       branch: '守護ルート', name: '生命の奔流',   max: 5, desc: '最大HP +15% / Lv' },
    { id: 'def',      branch: '守護ルート', name: '金剛の構え',   max: 5, desc: '防御力 +12% / Lv' },
    { id: 'passive',  branch: '奥義ルート', name: '職業パッシブ極意', max: 3, desc: '職業固有パッシブ効果強化 / Lv' },
    { id: 'ultimate', branch: '奥義ルート', name: '武器スキル覚醒',   max: 3, desc: '武器スキル威力 +20% / Lv' }
  ],

  getExpNeeded(lv) {
    return Math.round(50 * Math.pow(1.28, lv - 1));
  },

  addExp(charData, amount) {
    charData.exp += amount;
    let leveledUp = false;
    while (charData.exp >= this.getExpNeeded(charData.lv)) {
      charData.exp -= this.getExpNeeded(charData.lv);
      charData.lv++;
      charData.sp++;
      leveledUp = true;
    }
    return leveledUp;
  },

  upgradeNode(charData, nodeId) {
    const node = this.nodes.find(n => n.id === nodeId);
    if (!node) return false;
    const cur = charData.skills[nodeId] || 0;
    if (cur >= node.max || charData.sp <= 0) return false;
    charData.sp--;
    charData.skills[nodeId] = cur + 1;
    return true;
  }
};
