/* 战斗页交互：阶段转盘、职业筛选、饰品原句索引与坐骑轨道。无外部依赖。 */
(function () {
  'use strict';
  const C = window.TFG_COMBAT, KITS = window.TFG_KITS, CONTENT = window.TFG_CONTENT, PROG = window.TFG_PROGRESSION || {};
  if (!C || !C.KIT_META || !KITS || !CONTENT) { window.TFG_COMBAT_UI = { mount: function () { return null; } }; return; }
  const CLASS_ORDER = CONTENT.CLASS_ORDER, CLASSES = CONTENT.CLASSES;
  const esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  const pad = function (n) { return String(n).padStart(2, '0'); };
  const MODE_INFO = {
    weapons: { label: '武器', accent: '#ffb45d', icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.2 4.2L20 4l-.2 5.8-8.6 8.6-5.6-5.6z"/><path d="M6.2 14.2l3.6 3.6M5 19l-2 2"/></svg>' },
    armor: { label: '护甲', accent: '#68d7cd', icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l8 3v6c0 4.6-3.1 7.3-8 9-4.9-1.7-8-4.4-8-9V6z"/><path d="M8.5 12l2.4 2.4 4.6-5"/></svg>' },
    accessories: { label: '饰品', accent: '#e3b2ff', icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="14" r="5.5"/><path d="M8.5 8L12 4l3.5 4L12 12z"/></svg>' },
    mounts: { label: '坐骑', accent: '#9ed9f2', icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 15c4-1 6-4 8-7 2 4 5 6 10 7-4 2-7 2-10 1-3 1-6 1-8-1z"/><path d="M8 8c2 0 4 2 6 4"/></svg>' }
  };
  const MODES = ['weapons', 'armor', 'accessories', 'mounts'];

  const weaponMap = new Map();
  let totalSlots = 0;
  Object.keys(KITS).filter(function (key) { return /^kit\d+$/.test(key); }).forEach(function (kitKey) {
    CLASS_ORDER.forEach(function (cls) {
      const slot = KITS[kitKey] && KITS[kitKey][cls];
      if (!slot) return;
      [slot.weapon].concat(slot.alts || []).forEach(function (w, index) {
        totalSlots++;
        const id = String(w.id);
        if (!weaponMap.has(id)) weaponMap.set(id, { id: id, name: w.name });
      });
    });
  });
  const subLabels = {
    weapons: weaponMap.size + ' 件 · 主推与备选',
    armor: Object.keys(C.ARMORS).length + ' 组 · 套装配方',
    accessories: C.ACCESSORIES.length + ' 张 · 来路速查',
    mounts: C.MOUNTS.length + ' 只 · 获取轨道'
  };

  const aliasKeys = Object.keys(C.ALIASES || {}).sort(function (a, b) { return b.length - a.length; });
  const aliasRe = new RegExp(aliasKeys.map(function (s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|'), 'g');

  function annotate(text) {
    let out = '', last = 0, m;
    aliasRe.lastIndex = 0;
    while ((m = aliasRe.exec(text))) {
      const id = C.ALIASES[m[0]];
      out += esc(text.slice(last, m.index));
      out += '<button type="button" class="acc-hit" data-acc-target="' + esc(id) + '" aria-label="查看' + esc(m[0]) + '的获取方式">' + esc(m[0]) + '</button>';
      last = m.index + m[0].length;
    }
    return out + esc(text.slice(last));
  }

  const state = { mode: 'weapons', kit: 0, cls: CLASS_ORDER[0] };
  let root = null;

  function shellHtml() {
    const tabs = MODES.map(function (mode, i) {
      const info = MODE_INFO[mode];
      return '<button type="button" class="combat-tab' + (mode === state.mode ? ' is-active' : '') + '" data-combat-mode="' + mode + '" aria-pressed="' + (mode === state.mode) + '" style="--tab-accent:' + info.accent + '">' +
        '<span class="combat-tab-index">' + pad(i + 1) + '</span><span class="combat-tab-icon">' + info.icon + '</span><span class="combat-tab-copy"><strong>' + info.label + '</strong><small>' + subLabels[mode] + '</small></span></button>';
    }).join('');
    return '<section class="combat-page" aria-labelledby="combat-title">' +
      '<div class="combat-top"><header class="combat-hero"><div class="combat-hero-main"><span class="combat-eyebrow"><i></i>ARMORY / 战斗准备台</span><h1 id="combat-title">装备别猜，<em>点开看它从哪来。</em></h1></div>' +
      '<div class="combat-hero-side"><p>武器看替代、防具看配方、饰品看底材。只收这本手册里真正推荐过的东西，不把整个物品库倒给你。</p><div class="combat-hero-tags"><span>PC 原版 1.4.4.9</span><span>主推 + 备选 ' + totalSlots + ' 个推荐位</span><span>点词可查来路</span></div></div></header>' +
      '</div><div class="combat-switch-dock"><div class="combat-switch" role="group" aria-label="战斗准备分类">' + tabs + '</div></div>' +
      '<div class="combat-main" id="combat-main"></div></section>';
  }

  function dialHtml() {
    const meta = C.KIT_META[state.kit];
    const total = C.KIT_META.length;
    const ticks = C.KIT_META.map(function (item, i) {
      const deg = i * 36;
      return '<button type="button" class="dial-tick' + (i === state.kit ? ' is-active' : '') + '" data-dial-kit="' + i + '" aria-pressed="' + (i === state.kit) + '" aria-label="第 ' + (i + 1) + ' 档：' + esc(item.name) + '" title="' + pad(i) + ' · ' + esc(item.name) + '" style="--a:' + deg + 'deg;--b:' + (-deg) + 'deg">' + pad(i) + '</button>';
    }).join('');
    return '<aside class="combat-dial-col" aria-label="阶段选择">' +
      '<div class="dial-heading"><span>STAGE DIAL</span><b>阶段转盘</b><small>点外圈刻度 · 键盘 ← →</small></div>' +
      '<div class="stage-dial" style="--sweep:' + ((state.kit + 1) * 36) + 'deg"><div class="dial-ring" aria-hidden="true"></div>' + ticks +
      '<div class="dial-core" aria-live="polite"><span>KIT ' + pad(state.kit) + ' / ' + pad(total - 1) + '</span><strong>' + esc(meta.short) + '</strong><small>' + esc(meta.name) + '</small></div></div>' +
      '<div class="dial-controls"><button type="button" data-dial-step="-1" aria-label="上一档装备阶段">← 上一档</button><span>' + pad(state.kit + 1) + ' / ' + pad(total) + '</span><button type="button" data-dial-step="1" aria-label="下一档装备阶段">下一档 →</button></div>' +
      '<p class="dial-note"><i></i>' + esc(meta.note) + '</p></aside>';
  }

  function weaponsHtml() {
    const kitKey = 'kit' + state.kit, cls = state.cls, info = CLASSES[cls], slot = KITS[kitKey][cls];
    const items = [slot.weapon].concat(slot.alts || []);
    const filters = CLASS_ORDER.map(function (key) {
      const c = CLASSES[key], count = 1 + ((KITS[kitKey][key].alts || []).length);
      return '<button type="button" class="combat-class-btn' + (key === cls ? ' is-active' : '') + '" data-combat-class="' + key + '" aria-pressed="' + (key === cls) + '" style="--cc:' + c.color + '"><i></i><span>' + esc(c.name) + '</span><b>' + pad(count) + '</b></button>';
    }).join('');
    const cards = items.map(function (w, index) {
      const source = (PROG.weaponSources && PROG.weaponSources[String(w.id)]) || {};
      const isMain = index === 0;
      return '<article class="weapon-card' + (isMain ? ' is-main' : '') + '" style="--wc:' + info.color + '">' +
        '<div class="weapon-card-top"><div class="weapon-art"><img src="assets/items/' + esc(w.id) + '.png" alt="' + esc(w.name) + '" width="64" height="64" loading="lazy"></div>' +
        '<div class="weapon-title"><span class="weapon-role">' + (isMain ? '首选 · 主推' : '同阶段 · 备选') + '</span><h3>' + esc(w.name) + '</h3></div><span class="weapon-no" aria-hidden="true">' + pad(index + 1) + '</span></div>' +
        '<p class="weapon-why">' + esc(w.why) + '</p>' +
        '<a class="weapon-source" href="' + esc(source.href || '#basics/resources') + '" title="查看获取途径：' + esc(source.label || '装备出处') + '"><span class="weapon-source-k">去哪拿</span><span class="weapon-source-v">' + esc(source.label || '查看获取途径') + '</span><span class="weapon-source-arrow" aria-hidden="true">→</span></a></article>';
    }).join('');
    return '<div class="combat-board combat-results">' +
      '<header class="combat-board-head"><div><span class="combat-board-kicker">WEAPON RACK / ' + esc(info.name) + '武器架</span><h2>' + esc(C.KIT_META[state.kit].name) + ' · 拿什么打</h2></div><p>先选阶段，再切职业。每张卡下面的“去哪拿”都是真链接，主推不合适就沿备选换。</p></header>' +
      '<div class="combat-class-filter" role="group" aria-label="筛选职业">' + filters + '</div>' +
      '<div class="weapon-grid">' + cards + '</div>' +
      '<p class="combat-board-foot"><span>' + esc(info.name) + ' · 第 ' + (state.kit + 1) + ' 档</span>共 ' + items.length + ' 件推荐，' + esc(slot.weapon.name) + '是这一档的首选。<a href="#classes">回四职业总览 →</a></p></div>';
  }

  function armorHtml() {
    const kitKey = 'kit' + state.kit, plan = C.ARMOR_PLAN[kitKey];
    const cards = CLASS_ORDER.map(function (key) {
      const c = CLASSES[key];
      const ids = plan[key] || [];
      const route = ids.map(function (id, index) {
        const a = C.ARMORS[id];
        return (index ? '<div class="armor-arrow" aria-hidden="true"><span></span><b>↓</b></div>' : '') +
          '<article class="armor-piece"><header><span class="armor-no">' + pad(index + 1) + '</span><h3>' + esc(a.name) + '</h3><small>' + esc(a.phase) + '</small></header>' +
          '<p>' + esc(a.how) + '</p><div class="armor-place"><span>怎么拿 / 在哪做</span><b>' + esc(a.station) + '</b></div></article>';
      }).join('');
      return '<article class="armor-class-card" style="--cc:' + c.color + '"><header class="armor-class-head"><i></i><strong>' + esc(c.name) + '</strong><small>' + ids.length + ' 段路线</small></header><div class="armor-route">' + route + '</div></article>';
    }).join('');
    return '<div class="combat-board combat-results">' +
      '<header class="combat-board-head"><div><span class="combat-board-kicker">ARMOR WORKS / 四职业防具路线</span><h2>' + esc(C.KIT_META[state.kit].name) + ' · 穿什么扛</h2></div><p>同样跟着转盘走。四职业并排看：箭头是升级先后，不是每个世界都要从第一行硬穿到底。</p></header>' +
      '<div class="armor-grid">' + cards + '</div>' +
      '<p class="combat-board-foot"><span>配装原标签</span>同一行里用斜杠分开的，通常是同档二选一或同阶段替代。<a href="#basics/resources/resource-armor">看防具换装原则 →</a></p></div>';
  }

  function accessoriesHtml() {
    const kitKey = 'kit' + state.kit;
    const cards = CLASS_ORDER.map(function (key) {
      const c = CLASSES[key], text = KITS[kitKey][key].acc, warning = C.ACC_WARN[state.kit + '|' + key];
      return '<article class="acc-class-card" style="--cc:' + c.color + '"><header><span class="acc-class-mark"><i></i><strong>' + esc(c.name) + '</strong></span><small>配装原句 · 可点词</small></header><p class="acc-sentence">' + annotate(text) + '</p>' +
        (warning ? '<p class="acc-warn"><span>顺手纠偏</span>' + esc(warning) + '</p>' : '') + '</article>';
    }).join('');
    const index = C.ACCESSORIES.map(function (a, i) {
      return '<article class="acc-card" id="acc-card-' + esc(a.id) + '" tabindex="-1" data-acc-id="' + esc(a.id) + '"><div class="acc-card-top"><span class="acc-kind">' + esc(a.kind) + '</span><span class="acc-no">' + pad(i + 1) + '</span></div><h3>' + esc(a.name) + '</h3>' +
        '<dl><div><dt>作用</dt><dd>' + esc(a.effect) + '</dd></div><div><dt>来路</dt><dd>' + esc(a.how) + '</dd></div></dl></article>';
    }).join('');
    return '<div class="combat-board combat-results accessories-board">' +
      '<header class="combat-board-head"><div><span class="combat-board-kicker">TRINKET ATLAS / 配饰放大镜</span><h2>' + esc(C.KIT_META[state.kit].name) + ' · 戴什么保命</h2></div><p>上面保留四职业的配装原句，提到的词已经点亮。点任意一个，下面会翻到它的具体作用、底材与获取方式。</p></header>' +
      '<div class="acc-class-grid">' + cards + '</div>' +
      '<section class="acc-index" aria-labelledby="acc-index-title"><header class="acc-index-head"><div><span>FIELD NOTES / 来路索引</span><h2 id="acc-index-title">这些名字，到底是谁？</h2></div><p>黄色下划线是可点的词；旧称不等于错物，但合成材料以卡片里的现行配方为准。</p></header><div class="acc-grid">' + index + '</div></section></div>';
  }

  function mountsHtml() {
    const rows = C.MOUNTS.map(function (m, i) {
      return '<div class="mount-row" style="--mc:' + m.color + ';--i:' + i + '"><div class="mount-card"><div class="mount-seal" aria-hidden="true">' + esc(m.name.charAt(0)) + '</div><div class="mount-copy"><div class="mount-meta"><span>' + esc(m.phase) + '</span><i>' + esc(m.stage) + '</i></div><h3>' + esc(m.name) + '<small>' + esc(m.short) + '</small></h3><p>' + esc(m.effect) + '</p><div class="mount-source"><span>获取</span>' + esc(m.source) + '</div></div></div><div class="mount-marker" aria-hidden="true"><span>' + pad(i + 1) + '</span></div></div>';
    }).join('');
    return '<div class="combat-board combat-results mounts-board">' +
      '<header class="combat-board-head"><div><span class="combat-board-kicker">MOBILITY LINE / 坐骑获取轨道</span><h2>能飞能跑的东西，顺着进度找。</h2></div><p>不是每个阶段都硬塞一只坐骑。按你当前推进到哪、打的 boss 和事件，挑最近能用上的那一个。</p></header>' +
      '<div class="mount-track">' + rows + '</div>' +
      '<aside class="mount-caption"><span>选坐骑只盯两件</span><p><strong>先拿到手：</strong>常规掉落和专家限定分开写。&nbsp; <strong>再看场合：</strong>打 Boss 要的是飞行、悬停或保命，不是收藏数量。部分坐骑碰到液体或换场景会解除。</p></aside></div>';
  }

  function renderBody() {
    const main = root && root.querySelector('#combat-main');
    if (!main) return;
    if (state.mode === 'mounts') { main.innerHTML = mountsHtml(); return; }
    let board;
    if (state.mode === 'armor') board = armorHtml();
    else if (state.mode === 'accessories') board = accessoriesHtml();
    else board = weaponsHtml();
    main.innerHTML = '<div class="combat-layout">' + dialHtml() + board + '</div>';
  }

  function setMode(mode) {
    if (!MODE_INFO[mode] || mode === state.mode) return;
    state.mode = mode;
    root.querySelectorAll('[data-combat-mode]').forEach(function (btn) {
      const on = btn.getAttribute('data-combat-mode') === mode;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', String(on));
    });
    renderBody();
  }

  function setKit(n) {
    const len = C.KIT_META.length;
    state.kit = ((n % len) + len) % len;
    renderBody();
  }

  function onClick(e) {
    const mode = e.target.closest('[data-combat-mode]');
    if (mode) { setMode(mode.getAttribute('data-combat-mode')); return; }
    const tick = e.target.closest('[data-dial-kit]');
    if (tick) { setKit(Number(tick.getAttribute('data-dial-kit'))); return; }
    const step = e.target.closest('[data-dial-step]');
    if (step) { setKit(state.kit + Number(step.getAttribute('data-dial-step'))); return; }
    const cls = e.target.closest('[data-combat-class]');
    if (cls) { state.cls = cls.getAttribute('data-combat-class'); renderBody(); return; }
    const hit = e.target.closest('[data-acc-target]');
    if (hit) {
      const id = hit.getAttribute('data-acc-target'), target = root.querySelector('#acc-card-' + id);
      if (!target) return;
      root.querySelectorAll('.acc-card.is-target').forEach(function (card) { card.classList.remove('is-target'); });
      target.classList.add('is-target');
      const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
      try { target.focus({ preventScroll: true }); } catch (err) { target.focus(); }
    }
  }

  function onKey(e) {
    if (state.mode === 'mounts' || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const active = document.activeElement;
    if (active && active !== document.body && !active.closest('.stage-dial,.dial-controls')) return;
    if (!root.isConnected) return;
    e.preventDefault();
    setKit(state.kit + (e.key === 'ArrowRight' ? 1 : -1));
  }

  function mount(host) {
    root = host;
    state.mode = 'weapons'; state.kit = 0; state.cls = CLASS_ORDER[0];
    root.innerHTML = shellHtml();
    renderBody();
    root.addEventListener('click', onClick);
    window.addEventListener('keydown', onKey);
    return function () { root.removeEventListener('click', onClick); window.removeEventListener('keydown', onKey); };
  }

  window.TFG_COMBAT_UI = { mount: mount };
})();
