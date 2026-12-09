// Modal Windows, Base Facilities, Crafting UI, Skill Tree UI, Inventory & Result Screens
const UI = {
  currentModal: null,
  currentTab: null,

  showScreen(name) {
    document.querySelectorAll('.overlay-screen').forEach(el => el.classList.remove('active'));
    document.getElementById('hud-combat').classList.remove('active');
    if (name === 'title') {
      document.getElementById('screen-title').classList.add('active');
      document.getElementById('btn-continue').disabled = !SaveSystem.hasSave();
    } else if (name === 'base') {
      document.getElementById('screen-base').classList.add('active');
      this.refreshBase();
    } else if (name === 'combat') {
      document.getElementById('hud-combat').classList.add('active');
    }
  },

  refreshBase() {
    const st = Game.state;
    const cls = DATA.classes[st.selectedClass];
    const cData = st.characters[st.selectedClass];
    const totalRank = Math.floor((st.baseLevels.forge + st.baseLevels.shop + st.baseLevels.guild + st.baseLevels.storage) / 4);

    document.getElementById('base-rank-badge').textContent = `Rank.${totalRank}`;
    document.getElementById('ui-base-gold').textContent = st.gold;
    document.getElementById('ui-base-char').textContent = cls.name;
    document.getElementById('ui-base-lv').textContent = cData.lv;

    document.getElementById('f-lv-forge').textContent = `Lv.${st.baseLevels.forge}`;
    document.getElementById('f-lv-shop').textContent = `Lv.${st.baseLevels.shop}`;
    document.getElementById('f-lv-guild').textContent = `Lv.${st.baseLevels.guild}`;
    document.getElementById('f-lv-storage').textContent = `Lv.${st.baseLevels.storage}`;

    const bCanvas = document.getElementById('baseCanvas');
    PixelArt.drawBaseScene(bCanvas.getContext('2d'), bCanvas.width, bCanvas.height, st.baseLevels);
  },

  openFacility(type) {
    this.currentModal = type;
    const backdrop = document.getElementById('modal-backdrop');
    const title = document.getElementById('modal-title');
    const tabs = document.getElementById('modal-tabs');
    backdrop.classList.remove('hidden');
    tabs.innerHTML = '';

    if (type === 'forge') {
      title.textContent = `⚒️ 武器工房 (Lv.${Game.state.baseLevels.forge})`;
      this.setTabs([
        { id: 'craft', label: '武器クラフト' },
        { id: 'upgrade', label: '武器強化' },
        { id: 'materials', label: '所持素材一覧' }
      ], 'craft');
    } else if (type === 'shop') {
      title.textContent = `⚖️ 道具屋 (Lv.${Game.state.baseLevels.shop})`;
      this.setTabs([
        { id: 'consumables', label: '回復・補助アイテム' },
        { id: 'buy_mat', label: 'クラフト素材購入' }
      ], 'consumables');
    } else if (type === 'guild') {
      title.textContent = `🛡️ 冒険者ギルド (Lv.${Game.state.baseLevels.guild})`;
      this.setTabs([
        { id: 'chars', label: '職業選択・解放' },
        { id: 'skills', label: 'スキルツリー強化' }
      ], 'chars');
    } else if (type === 'storage') {
      title.textContent = `📦 倉庫・装備編成 (Lv.${Game.state.baseLevels.storage})`;
      this.setTabs([
        { id: 'equip_wpn', label: '武器' },
        { id: 'equip_arm', label: '防具' },
        { id: 'equip_acc', label: 'アクセサリー' }
      ], 'equip_wpn');
    } else if (type === 'upgrade') {
      title.textContent = '🏰 拠点の発展・施設拡張';
      this.renderFacilityUpgrade();
    } else if (type === 'dungeon') {
      title.textContent = '🔥 ダンジョン出発 - エリア選択';
      this.renderDungeonSelect();
    }
  },

  openMenu(defaultTab = 'status') {
    this.currentModal = 'menu';
    document.getElementById('modal-backdrop').classList.remove('hidden');
    document.getElementById('modal-title').textContent = 'メニュー';
    const tabs = [
      { id: 'status', label: 'ステータス' },
      { id: 'equip_wpn', label: '装備変更' },
      { id: 'skills', label: 'スキルツリー' },
      { id: 'materials', label: '素材・アイテム' },
      { id: 'settings', label: '設定' }
    ];
    if (Game.mode === 'combat') {
      tabs.push({ id: 'retreat', label: '拠点へ帰還' });
    }
    this.setTabs(tabs, defaultTab);
  },

  openModal(modalId) {
    document.getElementById('modal-backdrop').classList.remove('hidden');
    document.getElementById('modal-tabs').innerHTML = '';
    if (modalId === 'modal-settings') {
      document.getElementById('modal-title').textContent = '⚙️ 設定 / 操作説明';
      this.renderSettings();
    } else if (modalId === 'modal-savedata') {
      document.getElementById('modal-title').textContent = '💾 セーブデータ管理';
      this.renderSaveData();
    }
  },

  closeModal() {
    document.getElementById('modal-backdrop').classList.add('hidden');
    this.currentModal = null;
    if (Game.mode === 'base') this.refreshBase();
    if (Game.mode === 'combat') Player.initFromState(Game.state);
  },

  setTabs(tabList, activeId) {
    const tabsEl = document.getElementById('modal-tabs');
    tabsEl.innerHTML = '';
    tabList.forEach(t => {
      const btn = document.createElement('button');
      btn.className = 'tab-btn' + (t.id === activeId ? ' active' : '');
      btn.textContent = t.label;
      btn.onclick = () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.renderTab(t.id);
      };
      tabsEl.appendChild(btn);
    });
    this.renderTab(activeId);
  },

  renderTab(tabId) {
    this.currentTab = tabId;
    if (tabId === 'craft') this.renderCraft();
    else if (tabId === 'upgrade') this.renderWeaponUpgrade();
    else if (tabId === 'materials') this.renderMaterials();
    else if (tabId === 'consumables') this.renderShopConsumables();
    else if (tabId === 'buy_mat') this.renderShopMaterials();
    else if (tabId === 'chars') this.renderCharacters();
    else if (tabId === 'skills') this.renderSkillTree();
    else if (tabId.startsWith('equip_')) this.renderEquipment(tabId.replace('equip_', ''));
    else if (tabId === 'status') this.renderStatus();
    else if (tabId === 'settings') this.renderSettings();
    else if (tabId === 'retreat') this.renderRetreat();
  },

  renderCraft() {
    const st = Game.state;
    const body = document.getElementById('modal-body');
    const blades = Object.values(DATA.materials).filter(m => m.part === 'blade');
    const handles = Object.values(DATA.materials).filter(m => m.part === 'handle');
    const cores = Object.values(DATA.materials).filter(m => m.part === 'core');
    const cost = Math.max(20, 60 - st.baseLevels.forge * 8);

    body.innerHTML = `
      <p style="margin-bottom:8px;color:#94a3b8;">武器種と3つのパーツ（刃・柄・コア）を組み合わせてオリジナル武器を作成します（費用: <b style="color:#fbbf24">${cost} G</b>）</p>
      <div class="grid-2">
        <div class="card">
          <label>1. 武器種を選択</label>
          <select id="craft-type" onchange="UI.updateCraftPreview()">
            ${Object.values(DATA.weaponTypes).map(w => `<option value="${w.id}">${w.name} (${w.desc})</option>`).join('')}
          </select>
          <label>2. 刃パーツ（攻撃力・属性・リーチ）</label>
          <select id="craft-blade" onchange="UI.updateCraftPreview()">
            ${blades.map(m => `<option value="${m.id}">${m.name} [所持:${st.materials[m.id]||0}] - ${m.desc}</option>`).join('')}
          </select>
          <label>3. 柄パーツ（攻撃速度・クリティカル）</label>
          <select id="craft-handle" onchange="UI.updateCraftPreview()">
            ${handles.map(m => `<option value="${m.id}">${m.name} [所持:${st.materials[m.id]||0}] - ${m.desc}</option>`).join('')}
          </select>
          <label>4. コアパーツ（固有武器スキル変化）</label>
          <select id="craft-core" onchange="UI.updateCraftPreview()">
            ${cores.map(m => `<option value="${m.id}">${m.name} [所持:${st.materials[m.id]||0}] - ${m.desc}</option>`).join('')}
          </select>
        </div>
        <div class="card" id="craft-preview"></div>
      </div>
    `;
    this.updateCraftPreview();
  },

  updateCraftPreview() {
    const st = Game.state;
    const typeId = document.getElementById('craft-type').value;
    const bladeId = document.getElementById('craft-blade').value;
    const handleId = document.getElementById('craft-handle').value;
    const coreId = document.getElementById('craft-core').value;
    const sample = Crafting.createWeapon(typeId, bladeId, handleId, coreId, 'Common');
    const core = DATA.materials[coreId];
    const cost = Math.max(20, 60 - st.baseLevels.forge * 8);
    const ok = Crafting.canCraft(st, bladeId, handleId, coreId, cost);

    document.getElementById('craft-preview').innerHTML = `
      <h3 style="color:#fbbf24;">完成予想スペック</h3>
      <div class="stat-row"><span>名称</span><b>${sample.name}</b></div>
      <div class="stat-row"><span>属性</span><b style="color:${DATA.elements[sample.element].color}">${DATA.elements[sample.element].name}</b></div>
      <div class="stat-row"><span>基本攻撃力</span><b>${sample.atk} 〜 ${Math.round(sample.atk * 1.9)}</b></div>
      <div class="stat-row"><span>攻撃速度 / 射程</span><b>${sample.atkSpd} / ${sample.range}px</b></div>
      <div class="stat-row"><span>クリティカル率</span><b>${Math.round(sample.crit * 100)}%</b></div>
      <div style="font-size:12px;color:#38bdf8;margin-top:4px;">${core.desc}</div>
      <button class="pixel-btn primary" style="margin-top:auto;" ${ok ? '' : 'disabled'} onclick="UI.doCraft()">
        ${ok ? `クラフト実行 (${cost} G)` : '素材またはゴールド不足'}
      </button>
    `;
  },

  doCraft() {
    const st = Game.state;
    const wpn = Crafting.executeCraft(
      st,
      document.getElementById('craft-type').value,
      document.getElementById('craft-blade').value,
      document.getElementById('craft-handle').value,
      document.getElementById('craft-core').value
    );
    if (wpn) {
      Sound.playLevelUp();
      st.equipped.weaponId = wpn.id;
      Game.saveGame();
      alert(`【${wpn.rarity}】${wpn.name} を作成し、装備しました！`);
      this.renderCraft();
    }
  },

  renderWeaponUpgrade() {
    const st = Game.state;
    const maxLv = st.baseLevels.forge * 3;
    const body = document.getElementById('modal-body');
    body.innerHTML = `<p style="margin-bottom:8px;">工房レベル ${st.baseLevels.forge} により最大 <b>+${maxLv}</b> まで強化可能</p>
      <div class="grid-2">
        ${st.inventory.weapons.map(w => {
          const cost = (w.upgradeLv + 1) * 75;
          const can = w.upgradeLv < maxLv && st.gold >= cost;
          return `<div class="card rarity-${w.rarity}">
            <b>${w.name} +${w.upgradeLv} [${w.rarity}]</b>
            <div>攻撃力: ${w.atk} / 属性: ${DATA.elements[w.element].name}</div>
            <button class="pixel-btn small" ${can ? '' : 'disabled'} onclick="UI.doUpgradeWpn('${w.id}')">
              ${w.upgradeLv >= maxLv ? '上限到達' : `強化する (${cost} G)`}
            </button>
          </div>`;
        }).join('')}
      </div>`;
  },

  doUpgradeWpn(id) {
    const w = Game.state.inventory.weapons.find(x => x.id === id);
    if (w && Crafting.upgradeWeapon(Game.state, w)) {
      Sound.playCoin();
      Game.saveGame();
      this.renderWeaponUpgrade();
    }
  },

  renderMaterials() {
    const st = Game.state;
    const body = document.getElementById('modal-body');
    body.innerHTML = `
      <div style="margin-bottom:10px;">
        <b>消耗品:</b> 回復薬 ×${st.consumables.potion} / 秘薬 ×${st.consumables.elixir}
      </div>
      <div class="grid-3">
        ${Object.values(DATA.materials).map(m => `
          <div class="card">
            <b style="color:${m.color}">${m.name}</b>
            <div>所持数: <b>${st.materials[m.id] || 0}</b></div>
            <div style="font-size:11px;color:#94a3b8;">${m.desc}</div>
          </div>
        `).join('')}
      </div>`;
  },

  renderShopConsumables() {
    const st = Game.state;
    const body = document.getElementById('modal-body');
    body.innerHTML = `
      <p style="margin-bottom:10px;">所持ゴールド: <b style="color:#fbbf24">${st.gold} G</b></p>
      <div class="grid-2">
        <div class="card">
          <b>🧪 回復薬 (所持: ${st.consumables.potion})</b>
          <p>ダンジョン内でHPを45%即時回復する。</p>
          <button class="pixel-btn" ${st.gold >= 40 ? '' : 'disabled'} onclick="UI.buyItem('potion', 40)">購入 (40 G)</button>
        </div>
        <div class="card">
          <b>⚡ 戦神の秘薬 (所持: ${st.consumables.elixir})</b>
          <p>15秒間、攻撃力を35%上昇させる。</p>
          <button class="pixel-btn" ${st.gold >= 90 ? '' : 'disabled'} onclick="UI.buyItem('elixir', 90)">購入 (90 G)</button>
        </div>
      </div>`;
  },

  renderShopMaterials() {
    const st = Game.state;
    const maxTier = st.baseLevels.shop + 1;
    const list = Object.values(DATA.materials).filter(m => m.tier <= maxTier);
    document.getElementById('modal-body').innerHTML = `
      <p style="margin-bottom:8px;">所持ゴールド: <b style="color:#fbbf24">${st.gold} G</b>（道具屋Lvを上げると上位素材が入荷）</p>
      <div class="grid-3">
        ${list.map(m => `
          <div class="card">
            <b style="color:${m.color}">${m.name} (所持:${st.materials[m.id]||0})</b>
            <div style="font-size:11px;color:#94a3b8;">${m.desc}</div>
            <button class="pixel-btn small" ${st.gold >= m.price ? '' : 'disabled'} onclick="UI.buyMat('${m.id}', ${m.price})">購入 (${m.price} G)</button>
          </div>
        `).join('')}
      </div>`;
  },

  buyItem(type, price) {
    if (Game.state.gold < price) return;
    Game.state.gold -= price;
    Game.state.consumables[type]++;
    Sound.playCoin();
    Game.saveGame();
    this.renderShopConsumables();
  },

  buyMat(id, price) {
    if (Game.state.gold < price) return;
    Game.state.gold -= price;
    Game.state.materials[id] = (Game.state.materials[id] || 0) + 1;
    Sound.playCoin();
    Game.saveGame();
    this.renderShopMaterials();
  },

  renderCharacters() {
    const st = Game.state;
    document.getElementById('modal-body').innerHTML = `
      <p style="margin-bottom:8px;">所持ゴールド: <b style="color:#fbbf24">${st.gold} G</b></p>
      <div class="grid-2">
        ${Object.values(DATA.classes).map(cls => {
          const cData = st.characters[cls.id];
          const isSel = st.selectedClass === cls.id;
          return `<div class="card ${isSel ? 'selected' : ''}">
            <div style="display:flex;justify-content:space-between;">
              <b style="color:${cls.color};font-size:15px;">${cls.name} (Lv.${cData.lv})</b>
              <span>${cls.role}</span>
            </div>
            <div style="font-size:11px;color:#cbd5e1;">${cls.passives.join(' / ')}</div>
            ${cData.unlocked
              ? `<button class="pixel-btn small ${isSel ? 'primary' : ''}" onclick="UI.selectClass('${cls.id}')">${isSel ? '出撃メンバー選択中' : 'この職業に変更'}</button>`
              : `<button class="pixel-btn small" ${st.gold >= cls.cost ? '' : 'disabled'} onclick="UI.unlockClass('${cls.id}')">解放する (${cls.cost} G)</button>`
            }
          </div>`;
        }).join('')}
      </div>`;
  },

  selectClass(cid) {
    Game.state.selectedClass = cid;
    Game.saveGame();
    this.renderCharacters();
  },

  unlockClass(cid) {
    const cls = DATA.classes[cid];
    if (Game.state.gold < cls.cost) return;
    Game.state.gold -= cls.cost;
    Game.state.characters[cid].unlocked = true;
    Game.state.selectedClass = cid;
    Sound.playLevelUp();
    Game.saveGame();
    this.renderCharacters();
  },

  renderSkillTree() {
    const st = Game.state;
    const cls = DATA.classes[st.selectedClass];
    const cData = st.characters[st.selectedClass];
    document.getElementById('modal-body').innerHTML = `
      <div style="display:flex;justify-content:space-between;margin-bottom:10px;">
        <b>${cls.name} Lv.${cData.lv} (EXP: ${cData.exp}/${SkillTree.getExpNeeded(cData.lv)})</b>
        <b style="color:#38bdf8;">残りスキルポイント: ${cData.sp} SP</b>
      </div>
      <div class="grid-2">
        ${SkillTree.nodes.map(n => {
          const cur = cData.skills[n.id] || 0;
          const can = cData.sp > 0 && cur < n.max;
          return `<div class="card">
            <div style="display:flex;justify-content:space-between;">
              <span style="color:#fbbf24;font-size:11px;">[${n.branch}]</span>
              <b>Lv.${cur} / ${n.max}</b>
            </div>
            <b>${n.name}</b>
            <div style="font-size:11px;color:#94a3b8;">${n.desc}</div>
            <button class="pixel-btn small" ${can ? '' : 'disabled'} onclick="UI.upgradeSkill('${n.id}')">
              ${cur >= n.max ? 'MAX' : 'SPを消費して強化 (1 SP)'}
            </button>
          </div>`;
        }).join('')}
      </div>`;
  },

  upgradeSkill(nodeId) {
    const cData = Game.state.characters[Game.state.selectedClass];
    if (SkillTree.upgradeNode(cData, nodeId)) {
      Sound.playCoin();
      Game.saveGame();
      this.renderSkillTree();
    }
  },

  renderEquipment(slot) {
    const st = Game.state;
    const list = slot === 'wpn' ? st.inventory.weapons : slot === 'arm' ? st.inventory.armors : st.inventory.accessories;
    const eqKey = slot === 'wpn' ? 'weaponId' : slot === 'arm' ? 'armorId' : 'accessoryId';

    document.getElementById('modal-body').innerHTML = `
      <div class="grid-2">
        ${list.map(item => {
          const isEq = st.equipped[eqKey] === item.id;
          let detail = '';
          if (slot === 'wpn') detail = `攻撃:${item.atk} / 速度:${item.atkSpd} / 属性:${DATA.elements[item.element].name}`;
          else if (slot === 'arm') detail = `防御:${item.def} / HP+${item.hp} / 耐性:${DATA.elements[item.resist].name}`;
          else detail = `攻撃+${item.atk} / 会心+${Math.round(item.crit * 100)}% / ${item.bonus}`;

          return `<div class="card rarity-${item.rarity} ${isEq ? 'selected' : ''}">
            <b>${item.name} ${item.upgradeLv ? '+' + item.upgradeLv : ''} [${item.rarity}]</b>
            <div style="font-size:12px;">${detail}</div>
            <button class="pixel-btn small" onclick="UI.equipItem('${eqKey}', '${item.id}', '${slot}')">
              ${isEq ? '装備中' : '装備する'}
            </button>
          </div>`;
        }).join('')}
      </div>`;
  },

  equipItem(eqKey, id, slot) {
    Game.state.equipped[eqKey] = id;
    Game.saveGame();
    this.renderEquipment(slot);
  },

  renderFacilityUpgrade() {
    const st = Game.state;
    const facilities = [
      { id: 'forge', name: '武器工房', desc: 'クラフト費用軽減＆武器強化上限UP＆高レア率UP' },
      { id: 'shop', name: '道具屋', desc: '販売される上位クラフト素材のラインナップ解放' },
      { id: 'guild', name: '冒険者ギルド', desc: 'ダンジョン獲得経験値 +10% / Lv' },
      { id: 'storage', name: '倉庫', desc: 'ダンジョン獲得ゴールド +10% / Lv' }
    ];
    document.getElementById('modal-body').innerHTML = `
      <p style="margin-bottom:8px;">所持ゴールド: <b style="color:#fbbf24">${st.gold} G</b>（発展すると拠点の外観も豪華になります）</p>
      <div class="grid-2">
        ${facilities.map(f => {
          const lv = st.baseLevels[f.id];
          const cost = lv * 220;
          return `<div class="card">
            <b>${f.name} (現在 Lv.${lv})</b>
            <div style="font-size:12px;color:#94a3b8;">${f.desc}</div>
            <button class="pixel-btn" ${st.gold >= cost ? '' : 'disabled'} onclick="UI.upgradeBase('${f.id}', ${cost})">
              拡張する (${cost} G)
            </button>
          </div>`;
        }).join('')}
      </div>`;
  },

  upgradeBase(id, cost) {
    if (Game.state.gold < cost) return;
    Game.state.gold -= cost;
    Game.state.baseLevels[id]++;
    Sound.playLevelUp();
    Game.saveGame();
    this.refreshBase();
    this.renderFacilityUpgrade();
  },

  renderDungeonSelect() {
    const st = Game.state;
    const cls = DATA.classes[st.selectedClass];
    document.getElementById('modal-body').innerHTML = `
      <p style="margin-bottom:8px;">出撃キャラクター: <b style="color:${cls.color}">${cls.name} (Lv.${st.characters[st.selectedClass].lv})</b></p>
      <div class="grid-2">
        ${DATA.areas.map((a, idx) => {
          const cleared = st.clearedAreas.includes(a.id);
          return `<div class="card">
            <div style="display:flex;justify-content:space-between;">
              <b style="color:#fbbf24;">${a.name}</b>
              <span>推奨Lv.${a.lvReq} ${cleared ? '👑制覇済' : ''}</span>
            </div>
            <div style="font-size:11px;color:#94a3b8;">ドロップ素材: ${a.drops.map(d => DATA.materials[d].name).join(', ')}</div>
            <button class="pixel-btn primary small" onclick="Game.enterDungeon(${idx})">このエリアへ出発</button>
          </div>`;
        }).join('')}
      </div>`;
  },

  renderStatus() {
    Player.initFromState(Game.state);
    const cls = DATA.classes[Game.state.selectedClass];
    document.getElementById('modal-body').innerHTML = `
      <div class="card">
        <h3 style="color:${cls.color}">${cls.name} - ${cls.role}</h3>
        <div class="stat-row"><span>最大HP</span><b>${Player.maxHp}</b></div>
        <div class="stat-row"><span>攻撃力</span><b>${Player.atk}</b></div>
        <div class="stat-row"><span>防御力</span><b>${Player.def}</b></div>
        <div class="stat-row"><span>攻撃速度</span><b>${Player.atkSpd}</b></div>
        <div class="stat-row"><span>クリティカル率</span><b>${Math.round(Player.crit * 100)}%</b></div>
        <div class="stat-row"><span>移動速度</span><b>${Player.spd}</b></div>
        <div style="margin-top:8px;color:#38bdf8;">固有パッシブ: ${cls.passives.join(' / ')}</div>
      </div>`;
  },

  renderSettings() {
    const s = Game.state.settings;
    document.getElementById('modal-body').innerHTML = `
      <div class="card">
        <label><input type="checkbox" ${s.sound ? 'checked' : ''} onchange="Game.toggleSound(this.checked)"> 効果音 (SE) を有効にする</label>
        <label><input type="checkbox" ${s.bgm ? 'checked' : ''} onchange="Game.toggleBGM(this.checked)"> BGM を有効にする</label>
        <hr style="border-color:#334155;margin:8px 0;">
        <b>PC操作キー割り当て</b>
        <div style="font-size:12px;color:#cbd5e1;">
          移動: A / D | ジャンプ: Space | 通常攻撃: J | 強攻撃: U | 武器スキル: K | 回避: Shift | 調べる: E | メニュー: Esc
        </div>
      </div>`;
  },

  renderSaveData() {
    document.getElementById('modal-body').innerHTML = `
      <div class="card">
        <p>ブラウザのローカルストレージに進行状況が自動保存されます。</p>
        <button class="pixel-btn" onclick="Game.saveGame(true)">手動セーブを実行</button>
        <button class="pixel-btn danger" onclick="if(confirm('セーブデータを完全に初期化しますか？')){SaveSystem.reset();location.reload();}">セーブデータ初期化</button>
      </div>`;
  },

  renderRetreat() {
    document.getElementById('modal-body').innerHTML = `
      <div class="card">
        <p>ダンジョン探索を中断して拠点へ帰還します（獲得した経験値・ゴールド・素材は保持されます）。</p>
        <button class="pixel-btn primary" onclick="Game.returnToBase(false)">拠点へ帰還する</button>
      </div>`;
  },

  showRunResult(victory) {
    this.currentModal = 'result';
    document.getElementById('modal-backdrop').classList.remove('hidden');
    document.getElementById('modal-tabs').innerHTML = '';
    document.getElementById('modal-title').textContent = victory ? '🎉 ダンジョン制覇！' : '💀 力尽きた…';
    const rs = Dungeon.runStats;
    const mats = Object.keys(rs.materials).map(k => `${DATA.materials[k].name}×${rs.materials[k]}`).join(', ') || 'なし';
    document.getElementById('modal-body').innerHTML = `
      <div class="card">
        <h3 style="color:${victory ? '#fbbf24' : '#f87171'}">${victory ? 'エリアボスを討伐し、凱旋しました！' : '進行状況はリセットされましたが、成長と戦利品は引き継がれます。'}</h3>
        <div class="stat-row"><span>討伐数</span><b>${rs.kills} 体</b></div>
        <div class="stat-row"><span>獲得経験値</span><b>+${rs.exp} EXP</b></div>
        <div class="stat-row"><span>獲得ゴールド</span><b>+${rs.gold} G</b></div>
        <div class="stat-row"><span>獲得素材</span><b>${mats}</b></div>
        <button class="pixel-btn primary" style="margin-top:12px;" onclick="UI.closeModal();UI.showScreen('base');">拠点へ戻る</button>
      </div>`;
  }
};
