/* 泰拉瑞亚 · 四职业冒险手册 — 单页应用（无外部依赖） */
(function(){
  'use strict';
  const { TFG_STAGES: STAGES, TFG_THEMES: THEMES } = window;
  const KITS = window.TFG_KITS, CONTENT = window.TFG_CONTENT, CODEX = window.TFG_CODEX;
  const EVENTS = window.TFG_EVENTS || [];
  const PROG = window.TFG_PROGRESSION || {};
  const { CLASS_ORDER, CLASSES, BASICS } = CONTENT;
  const N = STAGES.length;
  const app = document.getElementById('app');
  const navRoot = document.getElementById('site-nav');
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const pad = n => String(n).padStart(2, '0');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const DEPTHS = [0,120,360,640,760,980,1120,1600,2400,2580,3000,3240,3480,4000,4440,4580,4720,5100,6666];
  const ART_CLASS = {
    'assets/bosses/1.png':'art-slime','assets/bosses/5.png':'art-eye','assets/bosses/20.png':'art-deer',
    'assets/bosses/61.png':'art-cult','assets/bosses/golem.png':'art-golem','assets/bosses/66.png':'art-moon'
  };
  const state = { stageIndex: -1, activeTab: null, classTab: 'melee', codex: null };
  let cleanups = [];
  let currentRoute = { name: 'main', param: null };

  const ICONS = {
    main: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M15.8 8.2l-2.2 5.4-5.4 2.2 2.2-5.4z"/></svg>',
    classes: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 4.5l5 5M13 6l5 5M4 20l4.5-1 10-10-3.5-3.5-10 10z"/><path d="M8 16l-3.5 3.5M18 12l2-8-8 2"/></svg>',
    codex: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5c3-1 5.8-.6 8 1.2 2.2-1.8 5-2.2 8-1.2v13c-3-1-5.8-.6-8 1.2-2.2-1.8-5-2.2-8-1.2z"/><path d="M12 6.7v13"/></svg>',
    basics: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/></svg>',
    camp: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 11L12 4l8.5 7"/><path d="M5.5 9.5V20h13V9.5"/><path d="M9.5 20v-6h5v6"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
    grid: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="6" height="6"/><rect x="14" y="4" width="6" height="6"/><rect x="4" y="14" width="6" height="6"/><rect x="14" y="14" width="6" height="6"/></svg>',
    event: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.8"/><path d="M12 2.8v3.1M12 18.1v3.1M2.8 12h3.1M18.1 12h3.1M5.5 5.5l2.2 2.2M16.3 16.3l2.2 2.2M18.5 5.5l-2.2 2.2M7.7 16.3l-2.2 2.2"/></svg>',
    biomes: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.2c-4.5.2-6.6 2.6-7 6.3 3.9-.2 6.2-2.3 7-6.3zM6 18l5-5"/></svg>',
    combat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.2 4.2L20 4l-.2 5.8-8.6 8.6-5.6-5.6z"/><path d="M6.2 14.2l3.6 3.6M5 19l-2 2M16.5 15l3.5 3.5M20 15l-3.5 3.5"/></svg>',
    fishing: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 16.5c2.3-1.6 4.6-1.6 7 0s4.7 1.6 7 0 4.5-1.6 6 0M5 20c2-1.2 4-1.2 6 0M12.5 4v6.5M12.5 10.5v3"/><circle cx="12.5" cy="15.5" r="1.8"/></svg>'
  };
  const NAV_ITEMS = [
    { id:'main', label:'主线', sub:'19 站下潜', icon:ICONS.main },
    { id:'classes', label:'四职业', sub:'四种活法', icon:ICONS.classes },
    { id:'biomes', label:'群系', sub:'世界怎么活', icon:ICONS.biomes },
    { id:'codex', label:'图鉴', sub:'谁住在这里', icon:ICONS.codex },
    { id:'basics', label:'基础', sub:'第一次下地', icon:ICONS.basics },
    { id:'combat', label:'战斗', sub:'装备与来路', icon:ICONS.combat },
    { id:'fishing', label:'钓鱼', sub:'竿饵与宝箱', icon:ICONS.fishing },
    { id:'camp', label:'安家', sub:'小屋与存储', icon:ICONS.camp }
  ];
  function hexToRgb(hex){
    let h=hex.replace('#',''); if(h.length===3) h=h.split('').map(x=>x+x).join('');
    return [parseInt(h.slice(0,2),16), parseInt(h.slice(2,4),16), parseInt(h.slice(4,6),16)];
  }
  function isLight(hex){ const [r,g,b]=hexToRgb(hex); return (r*299+g*587+b*114)/1000 > 150; }
  function renderNav(active){
    navRoot.innerHTML = '<div class="nav-shell">' +
      '<a class="brand" href="#main" aria-label="泰拉瑞亚四职业冒险手册，回到主线"><span class="brand-mark" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="brand-text"><strong>泰拉瑞亚</strong><small>四职业冒险手册</small></span></a>' +
      '<nav class="primary-nav" aria-label="主要章节">' + NAV_ITEMS.map(it => '<a class="nav-link'+(active===it.id?' is-active':'')+'" href="#'+it.id+'"'+(active===it.id?' aria-current="page"':'')+'><span class="nav-ico">'+it.icon+'</span><span class="nav-copy"><b>'+it.label+'</b><small>'+it.sub+'</small></span></a>').join('') + '</nav>' +
      '<button class="nav-more" id="nav-camp-shortcut" type="button" aria-label="打开安家与存储" title="安家与存储">'+ICONS.camp+'</button>' +
      '</div>';
    const btn=$('#nav-camp-shortcut',navRoot); if(btn){ btn.style.display='none'; }
    if(active==='main'){ const brand=$('.brand',navRoot); if(brand) brand.addEventListener('click',function(e){ if(currentRoute.name==='main'){ e.preventDefault(); window.scrollTo({top:0,behavior:'smooth'}); } }); }
  }
  function parseHash(){
    let h=location.hash.replace(/^#\/?/,''); h=h.split('?')[0];
    const parts=h.split('/').filter(Boolean); let name=parts[0]||'main';
    if(!['main','classes','biomes','codex','basics','combat','fishing','camp'].includes(name)) name='main';
    let param=parts[1]||null;
    if(name==='basics' && parts[1]==='resources' && parts.length>2) param=parts.slice(1).join('/');
    try{param=param==null?null:decodeURIComponent(param);}catch(e){}
    return {name:name,param:param};
  }
  function runCleanups(){ const list=cleanups; cleanups=[]; for(const fn of list){ try{fn();}catch(e){} } const keepCopy=document.body.classList.contains('copy-editing'); document.body.className=''; if(keepCopy)document.body.classList.add('copy-editing'); }
  function route(){
    runCleanups();
    const r=parseHash(); currentRoute=r;
    renderNav(r.name);
    document.body.dataset.view=r.name;
    state.stageIndex=-1; state.activeTab=null;
    if(r.name==='main'){ mountMain(r.param); }
    else if(r.name==='classes'){ window.scrollTo(0,0); mountClasses(); }
    else if(r.name==='biomes'){ mountBiomes(r.param); }
    else if(r.name==='codex'){ window.scrollTo(0,0); mountCodex(); }
    else if(r.name==='basics'){ window.scrollTo(0,0); mountBasics(r.param); }
    else if(r.name==='combat'){ window.scrollTo(0,0); mountCombat(); }
    else if(r.name==='fishing'){ window.scrollTo(0,0); mountFishing(); }
    else if(r.name==='camp'){ window.scrollTo(0,0); mountCamp(); }
  }
  /* ═══════════════ 主线：滚动下潜 ═══════════════ */
  function tickLabel(s){ const i=STAGES.indexOf(s); return i===0 ? '00' : pad(i); }
  function kitTabsHtml(s, compact, activeTab){
    const kit=KITS[s.kit];
    let html='<button type="button" class="kit-tab tab-overview'+(activeTab==='overview'?' is-active':'')+'" data-tab="overview" role="tab" aria-selected="'+(activeTab==='overview')+'"><span class="tab-ico tab-ico-svg">'+ICONS.main+'</span><span class="tab-copy"><b>'+(compact?'速览':'怎么打')+'</b><small>'+(compact?'':'准备 · 实战')+'</small></span></button>';
    for(const key of CLASS_ORDER){
      const c=CLASSES[key], w=kit[key].weapon;
      html+='<button type="button" class="kit-tab tab-'+key+(activeTab===key?' is-active':'')+'" data-tab="'+key+'" role="tab" aria-selected="'+(activeTab===key)+'" style="--c:'+c.color+'"><span class="tab-ico"><img src="assets/items/'+w.id+'.png" alt="" draggable="false"></span><span class="tab-copy"><b>'+c.name+'</b><small>'+esc(w.name)+'</small></span></button>';
    }
    return html;
  }
  function starterOrbitHtml(){
    const items=[
      {id:65,name:'星怒',cls:'melee',pos:'p1'},
      {id:98,name:'迷你鲨',cls:'ranged',pos:'p2'},
      {id:744,name:'钻石法杖',cls:'magic',pos:'p3'},
      {id:4281,name:'雀杖',cls:'summon',pos:'p4'}
    ];
    return '<div class="starter-orbit" role="img" aria-label="四职业开局代表武器：星怒、迷你鲨、钻石法杖、雀杖">' +
      '<div class="orbit-sun"></div><div class="orbit-ring"></div>' +
      items.map(it => '<div class="starter-item '+it.pos+'" style="--c:'+CLASSES[it.cls].color+'"><span class="starter-ico"><img src="assets/items/'+it.id+'.png" alt="" draggable="false"></span><span class="starter-name">'+it.name+'</span></div>').join('') + '</div>';
  }
  function briefItems(s){
    const isStart=s.id==='start';
    return [
      {k:isStart?'出发':'01 · 怎么遇到它', t:s.summon, ico:'◆'},
      {k:isStart?'先准备':'02 · 开打前准备', t:s.prep, ico:'▲'},
      {k:isStart?'第一天怎么过':'03 · 实战要点', t:s.fight, ico:'✦'},
      {k:isStart?'阶段目标':'04 · 打完之后', t:s.reward, ico:'★'}
    ];
  }
  const ARMOR_MARK = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M22 8l10 6 10-6 12 8-5 11-6-3v30H21V24l-6 3-5-11z" fill="currentColor" fill-opacity=".1" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M22 8l6 10h8l6-10M21 36h22M32 18v28" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" opacity=".68"/></svg>';
  function armorName(kitId,key){
    const row=PROG.armorLabels&&PROG.armorLabels[kitId];
    return row&&row[CLASS_ORDER.indexOf(key)]||'这一阶段的防具';
  }
  function summonGuideHtml(s){
    const g=PROG.summons&&PROG.summons[s.id];
    if(!g)return '';
    let body='';
    if(g.steps){
      body='<div class="summon-steps">'+g.steps.map(st=>'<div class="summon-step"><div class="summon-step-head"><b>'+esc(st.label)+'</b><span class="summon-station">'+esc(st.station)+'</span></div><p>'+esc(st.recipe)+'</p></div>').join('')+'</div>';
    }else{
      body='<div class="summon-route">'+(g.station?'<span class="summon-station">'+esc(g.station)+'</span>':'')+'<p>'+esc(g.how)+'</p></div>';
    }
    return '<div class="summon-guide is-'+g.mode+'"><div class="summon-title"><span class="summon-kind">'+esc(g.badge)+'</span><strong>'+esc(g.title)+'</strong><small>'+esc(g.when)+'</small></div>'+body+(g.tip?'<p class="summon-tip"><b>顺手记</b>'+esc(g.tip)+'</p>':'')+'</div>';
  }
  function overviewHtml(s){
    const guide=summonGuideHtml(s);
    if(!guide)return '<div class="brief-grid">' + briefItems(s).map(b => '<section class="brief-item"><div class="brief-head"><span class="brief-mark">'+b.ico+'</span><h4>'+esc(b.k)+'</h4></div><p>'+esc(b.t)+'</p></section>').join('') + '<div class="dock-source-note">主线节奏与奖励按原版流程整理 · 卡关时先看「开打前准备」和「实战要点」</div></div>';
    const rest=briefItems(s).slice(1).map(b => '<section class="brief-item"><div class="brief-head"><span class="brief-mark">'+b.ico+'</span><h4>'+esc(b.k)+'</h4></div><p>'+esc(b.t)+'</p></section>').join('');
    return '<div class="summon-overview"><section class="brief-item summon-feature"><div class="brief-head"><span class="brief-mark">◆</span><h4>'+(s.id==='start'?'出发 · 落地先做什么':'01 · 召唤物 / 怎么遇到它')+'</h4></div>'+guide+'</section><div class="summon-rest">'+rest+'</div><div class="dock-source-note">主线节奏与奖励按原版流程整理 · 召唤物一条条写清材料与制作站 · 卡关时先看「开打前准备」和「实战要点」</div></div>';
  }
  function kitHtml(s, key){
    const c=CLASSES[key], k=KITS[s.kit][key];
    const w=k.weapon;
    const sources=PROG.weaponSources||{};
    const src=sources[w.id];
    const title=src?'<a class="gear-name-link" href="'+esc(src.href)+'" title="查看获取途径">'+esc(w.name)+'<span class="link-arrow" aria-hidden="true">↗</span></a>':esc(w.name);
    const alts=k.alts.map(a => {
      const asrc=sources[a.id];
      const aname=asrc?'<a class="alt-name-link" href="'+esc(asrc.href)+'" title="查看获取途径：'+esc(asrc.label)+'">'+esc(a.name)+'<span class="link-arrow" aria-hidden="true">↗</span></a>':esc(a.name);
      return '<div class="alt-item"><span class="alt-ico"><img src="assets/items/'+a.id+'.png" alt="" draggable="false"></span><div class="alt-text"><strong>'+aname+'</strong><p>'+esc(a.why)+'</p></div></div>';
    }).join('');
    const role=s.roles&&s.roles[key]?s.roles[key]:'';
    const armor=armorName(s.kit,key), armorHref='#basics/resources/resource-armor';
    return '<div class="prog-loadout" style="--c:'+c.color+'">' +
      '<div class="loadout-pair">' +
      '<section class="loadout-card loadout-weapon"><div class="dock-eyebrow">主推武器 <span class="dock-rule"></span><small>'+c.name+' · 这一阶段</small></div>' +
        '<div class="hero-weapon"><span class="hero-ico"><img src="assets/items/'+w.id+'.png" alt="" draggable="false"></span><div><h3>'+title+'</h3><small>'+c.en+' / WEAPON</small></div></div>' +
        '<p class="hero-why">'+esc(w.why)+'</p>' +
        (src?'<a class="gear-source" href="'+esc(src.href)+'" title="查看获取途径"><span>去哪拿</span>'+esc(src.label)+'<b aria-hidden="true">→</b></a>':'') +
      '</section>' +
      '<section class="loadout-card loadout-armor"><div class="dock-eyebrow">本阶段防具 <span class="dock-rule"></span><small>和武器同级查看</small></div>' +
        '<div class="hero-weapon"><span class="hero-ico armor-ico">'+ARMOR_MARK+'</span><div><h3><a class="gear-name-link" href="'+armorHref+'">'+esc(armor)+'<span class="link-arrow" aria-hidden="true">↗</span></a></h3><small>ARMOR / '+c.name+'</small></div></div>' +
        '<p class="hero-why">'+esc(k.armor)+'</p>' +
        '<a class="gear-source" href="'+armorHref+'"><span>怎么选</span>防具路线与换装节点<b aria-hidden="true">→</b></a>' +
      '</section></div>' +
      (role?'<div class="role-note loadout-role"><span>这一战你负责</span><p>'+esc(role)+'</p></div>':'') +
      '<div class="loadout-more">' +
        '<section class="prog-block prog-alts"><div class="dock-eyebrow">也可以带 <small>'+k.alts.length+' 个备选 · 可点的看获取途径</small></div><div class="alts-list">'+alts+'</div></section>' +
        '<section class="prog-block prog-gear"><div class="dock-eyebrow">饰品 · 药水 <small>按阶段补齐，不必样样顶配</small></div>' +
          '<div class="gear-row"><span class="gear-tag">饰品</span><p>'+esc(k.acc)+'</p></div>' +
          '<div class="gear-row"><span class="gear-tag">药水</span><p>'+esc(k.potion)+'</p></div>' +
        '</section>' +
      '</div></div>';
  }
  function mountMain(param){
    const layersHtml=STAGES.map((s,i)=>'<div class="theme-layer" data-i="'+i+'" style="background:'+THEMES[s.theme].bg+'"></div>').join('');
    const slidesHtml=STAGES.map((s,i)=>{
      const tm=THEMES[s.theme];
      const isStart=s.id==='start';
      const title=isStart?'往下挖，<br>就是向前走。':esc(s.name);
      const art=isStart ? starterOrbitHtml() : '<div class="stage-art" aria-hidden="true"><div class="art-halo"></div><div class="art-move"><img class="stage-art-img '+(ART_CLASS[s.icon]||'art-tiny')+'" src="'+s.icon+'" alt="'+esc(s.name)+'的像素形象" draggable="false"></div></div>';
      const metaBits='<span class="stage-no">STAGE '+tickLabel(s)+' / '+pad(N-1)+'</span><span class="meta-dot"></span><span class="stage-locale">'+esc(s.locale)+'</span>'+(s.optional?'<span class="opt-badge">可选支线</span>':'');
      return '<article class="stage-slide'+(isStart?' is-start':'')+'" data-i="'+i+'" style="--ink:'+tm.ink+';--soft:'+tm.soft+';--line:'+tm.line+';--accent:'+tm.accent+';--chip:'+tm.chip+';--glow:'+tm.glow+'">' +
        '<div class="stage-copy"><div class="stage-meta">'+metaBits+'</div><h1>'+title+'</h1><div class="stage-en">'+esc(s.en)+'</div><p class="stage-tagline">'+esc(s.tagline)+'</p>' +
        '<div class="stage-hint">选一个职业，打开它的阶段配装 <span class="hint-arrow">↓</span></div><div class="kit-tabs" role="tablist" aria-label="'+esc(s.name)+'的阶段攻略">'+kitTabsHtml(s,false,null)+'</div></div>' + art + '</article>';
    }).join('');
    const drawerItems=STAGES.map((s,i)=>'<button type="button" class="drawer-item'+(i===0?' is-start':'')+'" data-go="'+i+'"><span class="drawer-no">'+tickLabel(s)+'</span><span class="drawer-name">'+esc(s.name)+'<small>'+esc(s.phase)+'</small></span>'+(s.optional?'<span class="drawer-opt">可选</span>':'')+'</button>').join('');
    const eventCards=EVENTS.map((ev,i)=>{const id='event-body-'+ev.id; return '<article class="event-card'+(i===0?' is-open':'')+'" style="--ec:'+ev.accent+'"><button type="button" class="event-toggle" aria-expanded="'+(i===0?'true':'false')+'" aria-controls="'+id+'"><span class="event-no">'+ev.no+'</span><span class="event-title"><strong>'+esc(ev.name)+'</strong><small>'+esc(ev.en)+'</small></span><span class="event-era">'+esc(ev.era)+'</span><span class="event-plus" aria-hidden="true"></span></button><div class="event-body" id="'+id+'"><div class="event-inner"><div class="event-row"><span>怎么开</span><p>'+esc(ev.trigger)+'</p></div><div class="event-row loot"><span>收益</span><p>'+esc(ev.loot)+'</p></div><div class="event-tip"><i>提示</i>'+esc(ev.tip)+'</div></div></div></article>';}).join('');
    app.innerHTML='<section class="main-view" id="main-view">' +
      '<div class="theme-layers">'+layersHtml+'<canvas id="dust" aria-hidden="true"></canvas></div>' +
      '<div class="main-track" id="main-track" style="height:'+(N*100)+'svh"><div class="main-sticky" id="main-sticky">' + slidesHtml +
        '<footer class="main-progress" aria-label="主线进度"><div class="progress-depth"><small>DEPTH / 下潜深度</small><div><span id="depth-val">0000</span><em>m</em></div></div>' +
          '<div class="progress-mid"><div class="progress-cap"><strong id="progress-name">序章</strong><span id="progress-count">00 / '+pad(N-1)+'</span></div><div class="progress-rail"><div class="progress-track"><div class="progress-fill" id="progress-fill"></div></div><div class="progress-dots">'+STAGES.map((s,i)=>'<button type="button" class="progress-dot" data-go="'+i+'" aria-label="跳到 '+esc(s.name)+'" title="'+esc(s.name)+'"></button>').join('')+'</div></div><div class="progress-hint">滚轮下潜<span class="hint-sep">·</span>点职业看配装<span class="hint-sep">·</span>键盘 1–5</div></div>' +
          '<div class="progress-actions"><button type="button" class="stage-index-btn event-index-btn" id="events-index-btn"><span>支线事件</span>'+ICONS.event+'</button><button type="button" class="stage-index-btn" id="stage-index-btn"><span>全部站点</span>'+ICONS.grid+'</button></div></footer>' +
      '</div></div>' +
      '<div class="drawer-scrim" id="drawer-scrim"></div><aside class="stage-drawer" id="stage-drawer" aria-label="冒险路线" aria-hidden="true"><div class="drawer-head"><div><small id="drawer-kicker">JOURNEY MAP</small><strong id="drawer-title">主线站点</strong></div><button type="button" class="icon-btn" id="drawer-close" aria-label="关闭路线面板">'+ICONS.close+'</button></div><div class="drawer-switch" role="tablist" aria-label="切换主线与支线"><button type="button" class="drawer-switch-btn is-active" role="tab" aria-selected="true" data-drawer-mode="stages">主线 · '+pad(N-1)+' 站</button><button type="button" class="drawer-switch-btn" role="tab" aria-selected="false" data-drawer-mode="events">支线事件 · '+pad(EVENTS.length)+' 项</button></div><div class="drawer-list">'+drawerItems+'</div><div class="drawer-events"><p class="events-intro">可选，不是通关必经。想刷装备或换口味时再来；它们不计入下方的主线下潜进度。</p>'+eventCards+'</div></aside>' +
      '<div class="dock" id="main-dock" aria-hidden="true"><div class="dock-inner"><div class="dock-head"><div class="dock-title" id="dock-title"></div><div class="dock-tabs" id="dock-tabs" role="tablist" aria-label="切换阶段攻略"></div><button type="button" class="icon-btn dock-close" id="dock-close" aria-label="收起攻略">'+ICONS.close+'</button></div><div class="dock-body" id="dock-body"></div></div></div>' +
    '</section>';
    const mainView=$('#main-view'), sticky=$('#main-sticky'), track=$('#main-track'), dock=$('#main-dock'), dockBody=$('#dock-body'), dockTabs=$('#dock-tabs'), dockTitle=$('#dock-title'), drawer=$('#stage-drawer'), scrim=$('#drawer-scrim'), depthVal=$('#depth-val'), progressFill=$('#progress-fill'), progressName=$('#progress-name'), progressCount=$('#progress-count');
    const slides=$$('.stage-slide',mainView), layers=$$('.theme-layer',mainView), dots=$$('.progress-dot',mainView), drawerButtons=$$('.drawer-item',mainView);

    /* —— 粒子层：轻量 canvas，不依赖任何库 —— */
    const canvas=$('#dust',mainView), ctx=canvas.getContext('2d');
    let cw=0,ch=0,tint='237,245,255',raf=0,last=0; const reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dotsArr=Array.from({length:window.innerWidth<760?22:52},()=>({x:Math.random(),y:Math.random(),r:1+Math.floor(Math.random()*3),vx:(Math.random()-.5)*.00022,vy:-.00004-Math.random()*.00014,a:.12+Math.random()*.42,ph:Math.random()*6.283}));
    function resizeCanvas(){ cw=window.innerWidth; ch=window.innerHeight; const dpr=Math.min(window.devicePixelRatio||1,2); canvas.width=Math.floor(cw*dpr); canvas.height=Math.floor(ch*dpr); ctx.setTransform(dpr,0,0,dpr,0,0); }
    function paint(now){
      if(!last) last=now; const dt=Math.min(40,now-last); last=now; ctx.clearRect(0,0,cw,ch);
      for(const d of dotsArr){ d.x+=d.vx*dt; d.y+=d.vy*dt; if(d.x<-.01)d.x=1.01; if(d.x>1.01)d.x=-.01; if(d.y<-.01)d.y=1.01; const tw=.55+.45*Math.sin(now*.0012+d.ph); ctx.fillStyle='rgba('+tint+','+(d.a*tw).toFixed(3)+')'; ctx.fillRect(Math.round(d.x*cw),Math.round(d.y*ch),d.r,d.r); }
      if(!reduce) raf=requestAnimationFrame(paint);
    }
    resizeCanvas(); raf=requestAnimationFrame(paint);

    function updateKitTabs(){
      const slide=slides[state.stageIndex]; if(!slide)return;
      $$('.kit-tab',slide).forEach(b=>{ const on=state.activeTab===b.dataset.tab; b.classList.toggle('is-active',on); b.setAttribute('aria-selected',String(on)); });
      if(state.activeTab){ $$('.kit-tab',dockTabs).forEach(b=>{ const on=state.activeTab===b.dataset.tab; b.classList.toggle('is-active',on); b.setAttribute('aria-selected',String(on)); }); }
    }
    function renderDock(){
      if(!state.activeTab)return; const s=STAGES[state.stageIndex], tm=THEMES[s.theme], tab=state.activeTab;
      dockTabs.innerHTML=kitTabsHtml(s,true,tab);
      dockTitle.innerHTML='<small>STAGE '+tickLabel(s)+' · '+esc(s.phase)+'</small><strong>'+esc(s.name)+'</strong>';
      dockBody.innerHTML = tab==='overview' ? overviewHtml(s) : kitHtml(s,tab);
      dock.style.setProperty('--dock-c', tab==='overview' ? '#ffd27d' : CLASSES[tab].color);
      dockBody.classList.remove('swap'); void dockBody.offsetWidth; dockBody.classList.add('swap');
      updateKitTabs();
      const activeBtn=$('.kit-tab.is-active',dockTabs);
      if(activeBtn&&dockTabs.scrollWidth>dockTabs.clientWidth){ const a=activeBtn.getBoundingClientRect(), d=dockTabs.getBoundingClientRect(); dockTabs.scrollLeft+=(a.left+a.width/2)-(d.left+d.width/2); }
    }
    function openTab(tab){ if(!['overview','melee','ranged','magic','summon'].includes(tab))return; state.activeTab=tab; dock.classList.add('is-open'); dock.setAttribute('aria-hidden','false'); document.body.classList.add('dock-open'); renderDock(); }
    function closeDock(){ if(!state.activeTab&&!dock.classList.contains('is-open'))return; state.activeTab=null; dock.classList.remove('is-open'); dock.setAttribute('aria-hidden','true'); document.body.classList.remove('dock-open'); updateKitTabs(); }
    function setDrawerMode(mode){
      const showEvents=mode==='events'; drawer.classList.toggle('show-events',showEvents);
      $$('.drawer-switch-btn',drawer).forEach(b=>{ const on=b.dataset.drawerMode===(showEvents?'events':'stages'); b.classList.toggle('is-active',on); b.setAttribute('aria-selected',String(on)); });
      $('#drawer-kicker').textContent=showEvents?'OPTIONAL ROUTES':'JOURNEY MAP'; $('#drawer-title').textContent=showEvents?'支线事件':'主线站点';
      drawer.setAttribute('aria-label',showEvents?'可选支线事件':'全部主线站点');
    }
    function openDrawer(mode){ setDrawerMode(mode); drawer.classList.add('is-open'); scrim.classList.add('is-open'); drawer.setAttribute('aria-hidden','false'); document.body.classList.add('drawer-open'); }
    function closeDrawer(){ drawer.classList.remove('is-open'); scrim.classList.remove('is-open'); drawer.setAttribute('aria-hidden','true'); document.body.classList.remove('drawer-open'); }

    function applyStage(idx){
      if(idx===state.stageIndex)return; state.stageIndex=idx;
      slides.forEach((el,i)=>el.classList.toggle('is-active',i===idx));
      layers.forEach((el,i)=>el.classList.toggle('is-on',i===idx));
      const s=STAGES[idx], tm=THEMES[s.theme];
      sticky.style.setProperty('--ink',tm.ink); sticky.style.setProperty('--soft',tm.soft); sticky.style.setProperty('--line',tm.line); sticky.style.setProperty('--accent',tm.accent); sticky.style.setProperty('--chip',tm.chip);
      sticky.style.setProperty('--onink',isLight(tm.ink)?'#071923':'#fffaf0');
      tint=isLight(tm.ink)?hexToRgb(tm.ink).join(','):'255,246,226';
      dots.forEach((d,i)=>d.classList.toggle('is-active',i===idx)); drawerButtons.forEach((d,i)=>d.classList.toggle('is-active',i===idx));
      progressName.textContent=s.name; progressCount.textContent=tickLabel(s)+' / '+pad(N-1);
      if(state.activeTab) renderDock();
      const want='#main/'+s.id; if(location.hash!==want) history.replaceState(null,'',want);
    }
    let ticking=false;
    function updateProgress(){
      ticking=false; const max=track.offsetHeight-window.innerHeight; const p=max>0?Math.min(1,Math.max(0,window.scrollY/max)):0;
      const pos=p*(N-1); const idx=Math.min(N-1,Math.max(0,Math.round(pos)));
      applyStage(idx);
      const a=Math.min(N-2,Math.floor(pos)), fr=Math.min(1,pos-a); const depth=a>=N-1?DEPTHS[N-1]:Math.round(DEPTHS[a]+(DEPTHS[a+1]-DEPTHS[a])*fr);
      depthVal.textContent=String(depth).padStart(4,'0'); progressFill.style.width=(p*100).toFixed(2)+'%';
    }
    function requestProgress(){ if(ticking)return; ticking=true; requestAnimationFrame(updateProgress); }
    function scrollToIndex(i,smooth){ if(i<0||i>=N)return; const max=track.offsetHeight-window.innerHeight; window.scrollTo({top:max*i/(N-1),behavior:smooth?'smooth':'auto'}); }
    function onViewClick(e){
      const go=e.target.closest('[data-go]'); if(go){ e.preventDefault(); const i=Number(go.dataset.go); closeDrawer(); closeDock(); scrollToIndex(i,true); return; }
      const tab=e.target.closest('[data-tab]'); if(tab){ e.preventDefault(); openTab(tab.dataset.tab); return; }
      if(e.target.closest('#stage-index-btn')){ openDrawer('stages'); return; }
      if(e.target.closest('#events-index-btn')){ openDrawer('events'); return; }
      const modeBtn=e.target.closest('.drawer-switch-btn'); if(modeBtn){ setDrawerMode(modeBtn.dataset.drawerMode); return; }
      const evToggle=e.target.closest('.event-toggle'); if(evToggle){ const card=evToggle.closest('.event-card'); const willOpen=!card.classList.contains('is-open'); $$('.event-card',drawer).forEach(c=>{ if(c!==card) c.classList.remove('is-open'); }); card.classList.toggle('is-open',willOpen); $$('.event-toggle',drawer).forEach(b=>b.setAttribute('aria-expanded',String(b.closest('.event-card').classList.contains('is-open')))); return; }
      if(e.target.closest('#drawer-close')||e.target.id==='drawer-scrim'){ closeDrawer(); return; }
      if(e.target.closest('#dock-close')){ closeDock(); return; }
    }
    let mx=0,my=0,mraf=0;
    function onPointerMove(e){ mx=(e.clientX/window.innerWidth-.5)*2; my=(e.clientY/window.innerHeight-.5)*2; if(mraf)return; mraf=requestAnimationFrame(()=>{ mraf=0; sticky.style.setProperty('--mx',mx.toFixed(3)); sticky.style.setProperty('--my',my.toFixed(3)); }); }
    function onKeyDown(e){
      if(e.key==='Escape'){ if(drawer.classList.contains('is-open')){ closeDrawer(); e.preventDefault(); } else if(state.activeTab){ closeDock(); e.preventDefault(); } return; }
      if(e.ctrlKey||e.metaKey||e.altKey)return;
      if(e.target&&/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;
      const map={'1':'overview','2':'melee','3':'ranged','4':'magic','5':'summon'};
      if(map[e.key]){ openTab(map[e.key]); e.preventDefault(); }
    }
    function onResize(){ resizeCanvas(); requestProgress(); }
    mainView.addEventListener('click',onViewClick);
    window.addEventListener('scroll',requestProgress,{passive:true});
    window.addEventListener('resize',onResize,{passive:true});
    window.addEventListener('keydown',onKeyDown);
    window.addEventListener('pointermove',onPointerMove,{passive:true});
    cleanups.push(()=>{ cancelAnimationFrame(raf); if(mraf)cancelAnimationFrame(mraf); window.removeEventListener('scroll',requestProgress); window.removeEventListener('resize',onResize); window.removeEventListener('keydown',onKeyDown); window.removeEventListener('pointermove',onPointerMove); document.body.classList.remove('dock-open','drawer-open'); });
    let start=0; if(param){ const found=STAGES.findIndex(s=>s.id===param); if(found>=0)start=found; }
    applyStage(start); updateProgress();
    if(start>0){ const max=track.offsetHeight-window.innerHeight; window.scrollTo(0,max*start/(N-1)); updateProgress(); }
  }
  /* ═══════════════ 四职业 ═══════════════ */
  function mountClasses(){
    document.body.dataset.view='classes';
    app.innerHTML='<section class="classes-view" id="classes-view"><div class="classes-inner"><header class="classes-hero"><div class="kicker"><span class="k-tag">FOUR WAYS TO PLAY</span><span class="k-line"></span><span>四职业总览</span></div><h1>没有开局职业，<br>只有<span class="grad-text">四种活法</span>。</h1><p class="classes-lead">近战、远程、魔法、召唤不是四个存档，而是四种配装方向。选一个你顺眼的，看看它的强项、要留心的地方，以及从开荒到终章大概会握着哪些武器。</p></header><div class="class-picker" id="class-picker" role="tablist" aria-label="选择职业"></div><div class="class-detail-wrap" id="class-detail"></div><div class="class-foot-note"><div><strong>拿不定主意？</strong><p>第一次玩不用一次选定。捡到好武器就先用，活过早期再专精完全来得及；四种路线都能走完主线。</p></div><a class="ghost-cta" href="#main">去主线看每站怎么配 <span class="arrow-inline">'+ICONS.arrow+'</span></a></div></div></section>';
    const root=$('#classes-view'), picker=$('#class-picker'), detail=$('#class-detail'); let active=CLASSES[state.classTab]?state.classTab:'melee';
    function paint(animate){
      const c=CLASSES[active]; const rgb=hexToRgb(c.color).join(',');
      root.style.setProperty('--c',c.color); root.style.setProperty('--c-rgb',rgb); root.dataset.cls=active;
      picker.innerHTML=CLASS_ORDER.map(k=>{ const x=CLASSES[k]; return '<button type="button" role="tab" aria-selected="'+(k===active)+'" class="class-card'+(k===active?' is-active':'')+'" data-class="'+k+'" style="--c:'+x.color+';--cr:'+hexToRgb(x.color).join(',')+'"><span class="class-card-ico"><img src="assets/items/'+x.icon+'.png" alt="" draggable="false"></span><span class="class-card-copy"><b>'+x.name+'</b><small>'+x.en+'</small></span><span class="class-card-go">'+ICONS.arrow+'</span></button>'; }).join('');
      const strong=c.strengths.map(t=>'<li><span class="li-mark plus">+</span><span>'+esc(t)+'</span></li>').join('');
      const watch=c.watch.map(t=>'<li><span class="li-mark bang">!</span><span>'+esc(t)+'</span></li>').join('');
      const path=c.weapons.map((w,i)=>'<div class="path-item"><div class="path-node"><span class="path-ico"><img src="assets/items/'+w.id+'.png" alt="" draggable="false"></span></div><div class="path-copy"><div class="path-top"><span class="path-step">'+pad(i+1)+'</span><span class="path-stage">'+esc(w.stage)+'</span><h4>'+esc(w.name)+'</h4></div><p>'+esc(w.note)+'</p></div></div>').join('');
      detail.innerHTML='<div class="class-detail'+(animate?' swap-in':'')+'" style="--c:'+c.color+';--cr:'+rgb+'"><div class="class-main"><div class="class-eyebrow"><span class="e-line"></span>'+c.en+' / '+c.name+'</div><h2>'+esc(c.title)+'</h2><p class="class-intro">'+esc(c.intro)+'</p><div class="trait-grid"><section class="trait trait-good"><h3><span>+</span> 强在哪</h3><ul>'+strong+'</ul></section><section class="trait trait-watch"><h3><span>!</span> 要留心</h3><ul>'+watch+'</ul></section></div></div><aside class="class-path"><div class="path-head"><small>REPRESENTATIVE LOADOUT</small><h3>一条代表性的成长路线</h3><p>不是唯一答案，只是让你知道每一段大概长什么样。</p></div><div class="path-list">'+path+'</div></aside></div>';
    }
    paint(false);
    root.addEventListener('click',function(e){ const b=e.target.closest('[data-class]'); if(!b)return; const k=b.dataset.class; if(k===active||!CLASSES[k])return; active=k; state.classTab=k; paint(true); });
  }

  /* ═══════════════ 新手基础章 ═══════════════ */
  function stationGuideHtml(){
    const g=CONTENT.STATION_GUIDE; if(!g) return '';
    const cards=g.stations.map(st => '<article class="sg-card sg-'+st.cls+'"><div class="sg-card-top"><span class="sg-era">'+esc(st.era)+'</span><span class="sg-en">'+esc(st.en)+'</span></div><h4>'+esc(st.name)+'</h4><p><b>怎么拿</b>'+esc(st.get)+'</p><p><b>做什么</b>'+esc(st.use)+'</p></article>').join('');
    const rows=g.shimmer.rows.map(r => '<div class="sg-sh-row"><b>'+esc(r.label)+'</b><p>'+esc(r.text)+'</p></div>').join('');
    return '<section class="station-guide" aria-label="制作站获取速查"><div class="sg-head"><div><small>'+esc(g.eyebrow)+'</small><h3>'+esc(g.title)+'</h3></div><p>'+esc(g.intro)+'</p></div><div class="sg-grid">'+cards+'</div><div class="sg-diff"><span class="sg-diff-mark">WORLD TYPE</span><div><h4>'+esc(g.diffTitle)+'</h4><p>'+esc(g.diff)+'</p></div></div><div class="sg-shimmer"><div class="sg-sh-head"><small>'+esc(g.shimmer.kicker)+'</small><h4>'+esc(g.shimmer.title)+'</h4></div><div class="sg-sh-grid">'+rows+'</div></div></section>';
  }
  function craftGuidesHtml(){
    return (PROG.craftGuides||[]).map(function(g){
      const parts=g.final.formula.map(function(f){
        return '<button type="button" class="cg-part" data-craft-jump="'+esc(f.target)+'" title="查看'+esc(f.name)+'的获取路线"><span class="cg-part-code" aria-hidden="true">'+esc(f.code)+'</span><span class="cg-part-name">'+esc(f.name)+'</span><b>'+esc(f.qty)+'</b><small>点开下方支线 ↓</small></button>';
      }).join('<span class="cg-plus" aria-hidden="true">+</span>');
      const route=(g.route||[]).map(function(r,i){
        return '<div class="cg-stop"><span class="cg-stop-no">0'+(i+1)+'</span><div><small>'+esc(r.when)+'</small><strong>'+esc(r.what)+'</strong></div></div>';
      }).join('');
      const branches=g.branches.map(function(b){
        const steps=b.steps.map(function(s){
          const items=s.items.map(function(it){
            return '<div class="cg-item"><div class="cg-item-name"><strong>'+esc(it.name)+'</strong>'+(it.or?'<span class="cg-or">'+esc(it.or)+'</span>':'')+'</div><p>'+esc(it.detail)+'</p></div>';
          }).join('');
          return '<li class="cg-step"><div class="cg-step-head"><div class="cg-step-name"><small>'+esc(s.label)+'</small><h5>'+esc(s.title)+(s.qty?' <em>'+esc(s.qty)+'</em>':'')+'</h5></div><div class="cg-station"><small>'+(b.tone==='eclipse'?'获取方式':'制作站')+'</small><strong>'+esc(s.station)+'</strong></div></div>'+(s.lead?'<p class="cg-lead">'+esc(s.lead)+'</p>':'')+'<div class="cg-items">'+items+'</div></li>';
        }).join('');
        return '<article class="cg-branch is-'+esc(b.tone)+'" id="'+esc(b.id)+'"><header class="cg-branch-head"><span class="cg-code" aria-hidden="true">'+esc(b.code)+'</span><div><small>支线 '+esc(b.code)+' / '+esc(b.tag)+'</small><h4>'+esc(b.title)+'</h4><p>'+esc(b.subtitle)+'</p></div></header><ol class="cg-steps">'+steps+'</ol><p class="cg-foot"><span>小提醒</span>'+esc(b.footer)+'</p></article>';
      }).join('');
      return '<section class="prog-section craft-guide" id="'+esc(g.id)+'" aria-label="'+esc(g.title)+'"><div class="prog-title"><small>'+esc(g.eyebrow)+'</small><h3>'+esc(g.title)+'</h3><p>'+esc(g.intro)+'</p></div>'+
        '<div class="cg-forge"><div class="cg-forge-top"><div class="cg-final"><span class="cg-final-icon"><img src="'+esc(g.final.img)+'" width="62" height="62" alt=""></span><div><small>FINAL FORGE / 最终成品</small><h4>'+esc(g.final.item)+'</h4><p>'+esc(g.final.caption)+'</p></div></div><div class="cg-final-station"><small>最后在这里合</small><strong>'+esc(g.final.station)+'</strong></div></div><div class="cg-equation-head"><span>最终配方</span><small>点任意材料，直接跳到对应支线 ↓</small></div><div class="cg-equation">'+parts+'</div></div>'+
        '<div class="cg-rule"><span>'+esc(g.ruleTitle)+'</span><p><strong>版本别弄混</strong>'+esc(g.rule)+'</p></div>'+
        '<div class="cg-route"><div class="cg-route-head"><small>TIME LINE / 推进顺序</small><strong>做到哪一步，拿哪一段材料</strong></div><div class="cg-route-track">'+route+'</div></div>'+branches+'</section>';
    }).join('');
  }
  function progressionHtml(){
    if(!PROG.minerals)return '';
    const ores=list=>'<div class="prog-ores">'+list.map(o=>'<div class="prog-ore is-'+o.tone+'"><div class="prog-ore-top"><span>'+esc(o.no)+'</span><h4>'+esc(o.name)+'</h4></div><small>'+esc(o.era)+'</small><p>'+esc(o.note)+'</p></div>').join('')+'</div>';
    const early=PROG.minerals.filter(o=>o.tone!=='hard'&&o.tone!=='end');
    const hard=PROG.minerals.filter(o=>o.tone==='hard'||o.tone==='end');
    const gems=PROG.gems.map(g=>'<div class="prog-gem'+(g.special?' is-special':'')+'"><span class="prog-gem-stone" style="--stone:'+g.color+'" aria-hidden="true"></span><div><h4>'+esc(g.name)+(g.special?'<small>沙漠特例</small>':'')+'</h4><p>'+esc(g.note)+'</p></div></div>').join('');
    const armor=PROG.armorGuide.map((g,i)=>'<div class="prog-armor-tip"><span>0'+(i+1)+'</span><div><h4>'+esc(g.title)+'</h4><p>'+esc(g.text)+'</p></div></div>').join('');
    const names={};
    for(const k of Object.values(KITS))for(const r of Object.values(k))for(const it of [r.weapon,...r.alts])names[it.id]=it.name;
    const arsenal=Object.entries(PROG.weaponSources||{}).filter(([id,s])=>s.href==='#basics/resources/resource-arsenal').map(([id,s])=>'<li><strong>'+esc(names[id]||id)+'</strong><span>'+esc(s.label)+'</span></li>').join('');
    return '<div class="progression">' +
      '<section class="prog-section prog-minerals" id="resource-minerals"><div class="prog-title"><small>MINING LADDER / 采掘顺序</small><h3>先认清，你现在挖的是哪一档。</h3><p>从最浅的铜锡到月亮领主的夜明矿，每个档位只多认一个名字、多记一条门槛，不用一次背完。</p></div>' +
        '<div class="prog-rule"><b>同档二选一</b><span>普通世界每档只自然生成一种：有铜就没锡，有金就没铂金。困难模式的三档新矿也一样；锭和装备的强度对等。</span></div>' +
        '<div class="prog-era-head"><span>01—07</span><div><small>PRE-HARDMODE</small><h4>肉前 · 先凑齐开局与地狱门槛</h4></div></div>'+ores(early)+
        '<div class="prog-era-head is-hard"><span>08—12</span><div><small>HARDMODE & BEYOND</small><h4>肉后 · 先升镐，再谈下一档装备</h4></div></div>'+ores(hard)+
        '<div class="prog-craft-note"><b>别把锭当成矿</b><p>'+esc(PROG.mineralNote)+'</p></div>' +
      '</section>' +
      '<section class="prog-section prog-gems" id="resource-gems"><div class="prog-title"><small>GEMS / 宝石的等级</small><h3>七种宝石，六个普通档位加一个沙漠特例。</h3><p>普通宝石从常见到稀有按下面排序；越靠右价值越高，法杖的基础伤害也越高。红玉另有做王冠的用途。</p></div>' +
        '<div class="prog-gems-grid">'+gems+'</div><div class="prog-mini-note"><b>去哪找</b><span>'+esc(PROG.gemNote)+'</span></div>' +
      '</section>' +
      '<section class="prog-section prog-armor" id="resource-armor"><div class="prog-title"><small>ARMOR / 防具怎么换</small><h3>武器看这一战，防具看这个阶段。</h3><p>主线的每个职业页现在都有一张与武器并排的防具主卡。回到任意一站，点职业标签就能同时比较「拿什么打」和「穿什么顶」。</p></div>' +
        '<div class="prog-armor-guide">'+armor+'</div>' +
      '</section>' +
      '<section class="prog-section prog-arsenal" id="resource-arsenal"><div class="prog-title"><small>WHERE IT COMES FROM / 装备出处索引</small><h3>商人的货、合成的配方、事件的掉落，都记在这。</h3><p>推荐武器里可以直达群系、Boss 或矿物小节的，卡片按钮会直接把你送过去；其余零散来源收在这张速查里；复杂的泰拉刃已经在上面单独拆成锻造图。</p></div>' +
        '<ul class="prog-arsenal-list">'+arsenal+'</ul>' +
      '</section>' + craftGuidesHtml() +
    '</div>';
  }
  function mountBasics(param){
    document.body.dataset.view='basics';
    const allBasics=BASICS.concat(PROG.article?[PROG.article]:[]);
    const toc=allBasics.map(b=>'<button type="button" class="toc-item" data-target="'+b.id+'"><span class="toc-no">'+b.no+'</span><span class="toc-label">'+esc(b.tag)+'</span></button>').join('');
    const arts=allBasics.map((b,i)=>'<article class="basic-article" id="basic-'+b.id+'"><div class="basic-head"><div class="basic-no-wrap"><span class="basic-no">'+b.no+'</span><span class="basic-no-line"></span></div><div><div class="basic-tag">'+esc(b.tag)+'</div><h2>'+esc(b.title)+'</h2></div></div><p class="basic-lead">'+esc(b.lead)+'</p><ul class="basic-points">'+b.points.map(p=>'<li><span class="point-bullet">◆</span><p>'+esc(p)+'</p></li>').join('')+'</ul><div class="basic-note"><span class="note-mark">✦</span><div><small>顺手记一笔</small><p>'+esc(b.note)+'</p></div></div>'+(b.id==='craft'?stationGuideHtml():'')+(b.id==='resources'?progressionHtml():'')+(b.link?'<a class="inline-cta" href="'+b.link.href+'">'+esc(b.link.label)+' <span class="arrow-inline">'+ICONS.arrow+'</span></a>':'')+'</article>').join('');
    const count=['零','一','二','三','四','五','六','七','八','九','十'][allBasics.length]||String(allBasics.length);
    app.innerHTML='<section class="basics-view"><div class="basics-sun" aria-hidden="true"></div><div class="basics-inner"><header class="basics-hero"><div class="kicker dark"><span class="k-tag">START HERE</span><span class="k-line"></span><span>写给第一次下地的你</span></div><h1>第一次进泰拉瑞亚，<br><em>先懂这'+count+'件事。</em></h1><p class="basics-lead">不背 Wiki，也不默认你玩过原版。从红心蓝星、镐力到职业、矿物装备与困难模式，先把新人最常卡住的地方说清楚。主线里看不懂的词，随时回这里查。</p><div class="basics-meta"><span><i></i> 零基础友好</span><span><i></i> '+allBasics.length+' 个短章节</span><span><i></i> 含术语白话解释</span></div></header><div class="basics-layout"><aside class="basics-toc"><div class="toc-cap"><small>CONTENTS</small><strong>本章目录</strong></div><nav class="toc-list" aria-label="基础章目录">'+toc+'</nav><a class="toc-back" href="#main"><span class="arrow-inline back">'+ICONS.arrow+'</span> 去主线实战</a></aside><div class="basics-articles">'+arts+'<div class="basics-end"><div><small>NEXT STEP</small><h3>基础懂了，挑个职业上路。</h3><p>不知道近战、远程、魔法、召唤怎么选？看它们的差别，再回到主线按站查配装。</p></div><div class="basics-end-links"><a href="#classes" class="solid-cta">看四职业 '+ICONS.arrow+'</a><a href="#main" class="line-cta">从主线第一站开始</a></div></div><footer class="basics-foot">粉丝向新手手册 · 内容基于《泰拉瑞亚》官方 Wiki 与原版流程整理 · 与 Re-Logic 无关联</footer></div></div></div></section>';
    const root=$('.basics-view',app); let tocButtons=$$('.toc-item',root); let sections=$$('.basic-article',root); let current='';
    function setActive(id){ if(current===id)return; current=id; tocButtons.forEach(b=>b.classList.toggle('is-active',b.dataset.target===id)); }
    function jump(id,instant){ const el=document.getElementById('basic-'+id); if(!el)return; setActive(id); try{ history.replaceState(null,'','#basics/'+id); }catch(e){} el.scrollIntoView({behavior:instant?'auto':'smooth',block:'start'}); }
    root.addEventListener('click',function(e){ const b=e.target.closest('[data-target]'); if(b){ jump(b.dataset.target,false); return; } const c=e.target.closest('[data-craft-jump]'); if(c){ const el=document.getElementById(c.dataset.craftJump); if(el&&el.closest('#basic-resources')){ el.classList.remove('is-arrived'); void el.offsetWidth; el.classList.add('is-arrived'); el.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'}); setTimeout(function(){el.classList.remove('is-arrived');},2200); } } });
    let observer=null;
    if('IntersectionObserver' in window){
      observer=new IntersectionObserver(function(entries){ for(const en of entries){ if(en.isIntersecting){ setActive(en.target.id.replace('basic-','')); } } },{rootMargin:'-22% 0px -62% 0px',threshold:0});
      sections.forEach(s=>observer.observe(s));
    }
    setActive(allBasics[0].id);
    const wanted=String(param||'').split('/'); const target=wanted[0], sub=wanted[1]||'';
    if(target && allBasics.some(b=>b.id===target)){ setTimeout(()=>{ const anchor=sub?document.getElementById(sub):null; const art=anchor&&anchor.closest('.basic-article'); if(anchor&&art&&art.id==='basic-'+target){ setActive(target); try{history.replaceState(null,'','#basics/'+target);}catch(e){} anchor.scrollIntoView({behavior:'auto',block:'start'}); }else jump(target,true); },30); }
    cleanups.push(()=>{ if(observer)observer.disconnect(); });
  }
  /* ═══════════════ 生物图鉴 ═══════════════ */
  function mountCodex(){
    if(!state.codex) state.codex={kind:'enemy',q:'',biome:'all',event:'all',rel:'all',acc:false,hard:'all',shown:36};
    const st=state.codex; if(!['enemy','npc','special'].includes(st.kind)) st.kind='enemy';
    const enemyAll=CODEX.filter(e=>e.kind==='enemy');
    const counts={enemy:enemyAll.length,npc:CODEX.filter(e=>e.kind==='npc').length,special:CODEX.filter(e=>e.kind==='special').length};
    const biomes=Array.from(new Set(enemyAll.flatMap(e=>e.biomes||[])));
    const events=Array.from(new Set(enemyAll.flatMap(e=>e.events||[])));
    const tabs=[['enemy','敌怪与 Boss','小怪、事件怪与首领'],['npc','城镇 NPC','会住下来的伙伴'],['special','特殊生物','有用的小动物，只收这两位']];
    const opts=(arr)=>'<option value="all">全部</option>'+arr.map(x=>'<option value="'+esc(x)+'">'+esc(x)+'</option>').join('');
    app.innerHTML='<section class="codex-view"><div class="codex-hero"><div class="codex-hero-glow"></div><div class="codex-watermark" aria-hidden="true">BESTIARY</div><div class="codex-hero-inner"><div class="kicker codex-kicker"><span class="k-tag">THE BESTIARY</span><span class="k-line"></span><span>生物图鉴</span></div><h1>你遇到的，<br><em>都记在这。</em></h1><p class="codex-lead">从第一只绿史莱姆到月亮领主，再到愿意搬进你家的 NPC。按难度、群落、事件和掉落来翻，不用背名字，想找谁就筛谁。</p><div class="codex-tally"><div><b>'+counts.enemy+'</b><span>敌怪与 Boss</span></div><i></i><div><b>'+counts.npc+'</b><span>城镇 NPC</span></div><i></i><div><b>'+counts.special+'</b><span>特殊生物</span></div></div></div></div>' +
      '<div class="codex-inner"><div class="codex-panel"><div class="codex-panel-top"><div class="codex-tabs" role="tablist" aria-label="图鉴类别">'+tabs.map(t=>'<button type="button" role="tab" class="codex-tab'+(st.kind===t[0]?' is-active':'')+'" data-kind="'+t[0]+'" aria-selected="'+(st.kind===t[0])+'"><span class="ct-name">'+t[1]+'</span><span class="ct-count">'+counts[t[0]]+'</span><small>'+t[2]+'</small></button>').join('')+'</div>' +
        '<div class="codex-search-row"><label class="cx-search"><span class="search-ico">'+ICONS.search+'</span><input id="codex-search" type="search" autocomplete="off" spellcheck="false" placeholder="搜名字、英文名，或饰品名" aria-label="搜索图鉴" value="'+esc(st.q)+'"><kbd>Ctrl K</kbd></label><button type="button" class="cx-acc-toggle'+(st.acc?' is-on':'')+'" id="codex-acc-toggle" aria-pressed="'+st.acc+'"><span class="acc-mark"></span>只看有饰品掉落<small>'+enemyAll.filter(e=>e.accessories&&e.accessories.length).length+' 种</small></button></div>' +
        '<div class="codex-filters" id="codex-filters"><div class="cx-filter"><span class="cx-label">难度时期</span><div class="cx-chips" id="cx-hard">'+[['all','不限'],['pre','困难模式前'],['hard','困难模式后']].map(x=>'<button type="button" class="cx-chip'+(st.hard===x[0]?' is-active':'')+'" data-hard="'+x[0]+'">'+x[1]+'</button>').join('')+'</div></div>' +
          '<div class="cx-filter"><span class="cx-label">身份</span><div class="cx-chips" id="cx-rel">'+[['all','不限'],['boss','Boss'],['common','普通敌怪']].map(x=>'<button type="button" class="cx-chip'+(st.rel===x[0]?' is-active':'')+'" data-rel="'+x[0]+'">'+x[1]+'</button>').join('')+'</div></div>' +
          '<div class="cx-filter cx-filter-selects"><label class="cx-select-wrap"><span class="cx-label">生物群系</span><select class="cx-select" id="cx-biome" aria-label="按生物群系筛选">'+opts(biomes)+'</select></label><label class="cx-select-wrap"><span class="cx-label">事件 / 天气</span><select class="cx-select" id="cx-event" aria-label="按事件或天气筛选">'+opts(events)+'</select></label><span class="cx-hint">可叠条件，也可直接搜饰品名反查来源</span></div>' +
        '</div></div>' +
        '<div class="codex-result-bar"><div><span id="codex-count"></span><small>资料按官方 Wiki 图鉴分类整理 · 游戏版本更新时以当前 Wiki 为准</small></div><button type="button" class="cx-reset" id="codex-reset">清空筛选</button></div>' +
        '<div class="codex-grid" id="codex-grid"></div><div class="codex-more-wrap"><button type="button" class="codex-more" id="codex-more"></button></div>' +
        '<div class="codex-foot">敌人名称与图像来自 Terraria Wiki · 普通小动物不收入 · 松露虫与七彩草蛉因有特殊用途单独列出</div>' +
      '</div></div></section>';
    const root=$('.codex-view',app), grid=$('#codex-grid',root), countEl=$('#codex-count',root), moreBtn=$('#codex-more',root), resetBtn=$('#codex-reset',root), filters=$('#codex-filters',root), accToggle=$('#codex-acc-toggle',root);
    const biomeSel=$('#cx-biome',root), eventSel=$('#cx-event',root); biomeSel.value=st.biome; eventSel.value=st.event;
    function filtered(){
      const q=st.q.trim().toLowerCase();
      if(st.kind!=='enemy') return CODEX.filter(e=>{ if(e.kind!==st.kind)return false; if(!q)return true; const hay=[e.zh,e.en,e.role||'',e.desc||''].join(' ').toLowerCase(); return hay.includes(q); });
      return enemyAll.filter(e=>{
        if(st.hard==='hard'&&!e.hard)return false; if(st.hard==='pre'&&e.hard)return false;
        if(st.rel==='boss'&&!e.boss)return false; if(st.rel==='common'&&e.boss)return false;
        if(st.acc&&!(e.accessories&&e.accessories.length))return false;
        if(st.biome!=='all'&&!(e.biomes||[]).includes(st.biome))return false;
        if(st.event!=='all'&&!(e.events||[]).includes(st.event))return false;
        if(q){ const hay=[e.zh,e.en,(e.variants||[]).join(' '),(e.accessories||[]).join(' ')].join(' ').toLowerCase(); if(!hay.includes(q))return false; }
        return true;
      });
    }
    function cardHtml(e){
      if(e.kind==='npc') return '<article class="cx-card is-npc"><div class="cx-art"><img loading="lazy" decoding="async" src="'+e.img+'" alt="'+esc(e.zh)+'的像素图" draggable="false"><span class="cx-corner">NPC</span></div><div class="cx-card-body"><div class="cx-badges"><span class="cx-badge npc">城镇 NPC</span></div><h3>'+esc(e.zh)+'</h3><div class="cx-en">'+esc(e.en)+'</div><p class="cx-role">'+esc(e.role)+'</p></div></article>';
      if(e.kind==='special') return '<article class="cx-card is-special"><div class="cx-art"><img loading="lazy" decoding="async" src="'+e.img+'" alt="'+esc(e.zh)+'的像素图" draggable="false"><span class="cx-corner">SPECIAL</span></div><div class="cx-card-body"><div class="cx-badges"><span class="cx-badge special">'+esc(e.role)+'</span></div><h3>'+esc(e.zh)+'</h3><div class="cx-en">'+esc(e.en)+'</div><p class="cx-role">'+esc(e.desc)+'</p></div></article>';
      const badges=[]; if(e.boss) badges.push('<span class="cx-badge boss">Boss</span>'); else badges.push('<span class="cx-badge common">敌怪</span>'); badges.push('<span class="cx-badge '+(e.hard?'hard':'pre')+'">'+(e.hard?'困难模式后':'困难模式前')+'</span>');
      let tags=(e.biomes||[]).slice(0,4).map(t=>'<span class="cx-tag">'+esc(t)+'</span>'); if((e.biomes||[]).length>4) tags.push('<span class="cx-tag more">+'+(e.biomes.length-4)+'</span>');
      let evs=(e.events||[]).slice(0,3).map(t=>'<span class="cx-tag event">'+esc(t)+'</span>'); if((e.events||[]).length>3) evs.push('<span class="cx-tag event more">+'+(e.events.length-3)+'</span>');
      let acc=''; if(e.accessories&&e.accessories.length){ acc='<div class="cx-acc"><span class="acc-k">饰品掉落</span><div class="acc-v">'+e.accessories.map(a=>'<span>'+esc(a)+'</span>').join('')+'</div></div>'; }
      return '<article class="cx-card'+(e.boss?' is-boss':'')+'"><div class="cx-art"><img loading="lazy" decoding="async" src="'+e.img+'" alt="'+esc(e.zh)+'的像素图" draggable="false"><span class="cx-corner">'+String(CODEX.indexOf(e)).padStart(3,'0')+'</span></div><div class="cx-card-body"><div class="cx-badges">'+badges.join('')+'</div><h3>'+esc(e.zh)+'</h3><div class="cx-en">'+esc(e.en)+'</div><div class="cx-tags">'+tags.join('')+evs.join('')+'</div>'+acc+'</div></article>';
    }
    function render(){
      // 同步控件外观
      $$('.codex-tab',root).forEach(b=>{ const on=b.dataset.kind===st.kind; b.classList.toggle('is-active',on); b.setAttribute('aria-selected',String(on)); });
      $$('[data-hard]',root).forEach(b=>b.classList.toggle('is-active',b.dataset.hard===st.hard));
      $$('[data-rel]',root).forEach(b=>b.classList.toggle('is-active',b.dataset.rel===st.rel));
      accToggle.classList.toggle('is-on',st.acc); accToggle.setAttribute('aria-pressed',String(st.acc));
      filters.classList.toggle('is-off',st.kind!=='enemy'); accToggle.classList.toggle('is-hidden',st.kind!=='enemy'); biomeSel.value=st.biome; eventSel.value=st.event;
      const searchInp=$('#codex-search',root); if(searchInp) searchInp.placeholder = st.kind==='npc' ? '搜 NPC 名字、英文名或服务' : (st.kind==='special' ? '搜特殊生物名字或用途' : '搜名字、英文名，或饰品名');
      const list=filtered(); const show=list.slice(0,st.shown);
      grid.innerHTML=show.length?show.map(cardHtml).join(''):'<div class="codex-empty"><div class="empty-mark">?</div><h3>这一格暂时是空的</h3><p>换个关键词，或者放宽一两个筛选条件试试。</p></div>';
      countEl.innerHTML='共找到 <b>'+list.length+'</b> 条'+(list.length>st.shown?'，已显示前 '+st.shown+' 条':'');
      moreBtn.style.display=list.length>st.shown?'inline-flex':'none'; moreBtn.innerHTML='再看 '+(list.length-st.shown)+' 条 <span class="arrow-down">↓</span>';
      resetBtn.disabled=!st.q&&st.biome==='all'&&st.event==='all'&&st.rel==='all'&&st.hard==='all'&&!st.acc;
    }
    function refresh(){ st.shown=36; render(); }
    root.addEventListener('click',function(e){
      const tab=e.target.closest('[data-kind]'); if(tab){ st.kind=tab.dataset.kind; refresh(); return; }
      const hb=e.target.closest('[data-hard]'); if(hb){ st.hard=hb.dataset.hard; if(st.kind!=='enemy')st.kind='enemy'; refresh(); return; }
      const rb=e.target.closest('[data-rel]'); if(rb){ st.rel=rb.dataset.rel; if(st.kind!=='enemy')st.kind='enemy'; refresh(); return; }
      if(e.target.closest('#codex-acc-toggle')){ st.acc=!st.acc; if(st.kind!=='enemy')st.kind='enemy'; refresh(); return; }
      if(e.target.closest('#codex-more')){ st.shown+=36; render(); return; }
      if(e.target.closest('#codex-reset')){ st.q=''; st.biome='all'; st.event='all'; st.rel='all'; st.hard='all'; st.acc=false; const inp=$('#codex-search',root); if(inp)inp.value=''; refresh(); return; }
    });
    root.addEventListener('input',function(e){ if(e.target.id==='codex-search'){ st.q=e.target.value||''; st.shown=36; render(); } });
    function onCodexKey(e){ if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){ const inp=$('#codex-search',root); if(inp){ e.preventDefault(); inp.focus(); inp.select(); } } }
    window.addEventListener('keydown',onCodexKey); cleanups.push(()=>window.removeEventListener('keydown',onCodexKey));
    root.addEventListener('change',function(e){ if(e.target===biomeSel){ st.biome=biomeSel.value; st.kind='enemy'; refresh(); } else if(e.target===eventSel){ st.event=eventSel.value; st.kind='enemy'; refresh(); } });
    render();
  }
  /* ═══════════════ 安家与魔法存储 ═══════════════ */
  function mountCamp(){
    document.body.dataset.view='camp';
    app.innerHTML='<section class="camp-view"><div class="camp-sky" aria-hidden="true"></div><div class="camp-wrap"><header class="camp-hero"><div class="kicker camp-kicker"><span class="k-tag">MAKE YOURSELF AT HOME</span><span class="k-line"></span><span>前期安家</span></div><h1>先有个家，<br><em>再谈远征。</em></h1><p class="camp-lead">前期最值得早懂的三件事：给 NPC 盖一间能住的屋，把箱子升级成魔法存储，再用「更好的体验」省掉摆站台、翻药水的杂活。两张图加一份随身清单，照着用就行。</p><div class="camp-modline"><span class="camp-mod-label">本手册的舒适性模组</span><b>更好的体验</b><small>ImproveGame</small><i>＋</i><b>魔法存储</b><small>MagicStorage</small><span class="camp-mod-note">不改原版 Boss 顺序</span></div><div class="camp-quick"><a href="#camp-house" class="camp-quick-link"><span>01</span> NPC 小屋</a><a href="#camp-storage" class="camp-quick-link storage"><span>02</span> 魔法存储 · 最小网络</a><a href="#camp-improve" class="camp-quick-link improve"><span>03</span> 更好的体验 · 省事清单</a></div></header>' +
      '<section class="camp-chapter camp-house" id="camp-house"><div class="camp-chapter-head"><div class="camp-ch-no">01</div><div><div class="camp-ch-kicker">SHELTER FIRST</div><h2>NPC 小屋：先照抄这一间。</h2><p>给向导一个落脚处。之后每住进来一位 NPC，都会带来新的商店、服务或配方；一间有效房对应一位居民，想请更多人就照同样的规格再盖。</p></div></div>' +
        '<figure class="camp-plate"><div class="plate-btn plate-live" role="button" tabindex="0" data-live-board="npc" data-caption="NPC 小屋 · 官方 Wiki 最小有效示例（活字标注版）" aria-label="放大查看 NPC 小屋标注图"><div class="plate-live-host" data-plate="npc"></div><span class="plate-zoom">点击看大图 <i>＋</i></span></div><figcaption><span>官方 Wiki 的「最小有效房屋」示例，最近邻放大 6 倍后加了中文标注。</span><small>原图来源：terraria.wiki.gg · House</small></figcaption></figure>' +
        '<div class="camp-notes"><div class="camp-note-card"><span class="note-index">A</span><div><h3>怎么确认它算有效？</h3><p>盖好后打开背包里的房屋菜单，点「?」再用光标点房间内部。房屋查询结果合格、NPC 头像能被分配进来，就说明成了。</p></div></div><div class="camp-note-card accent"><span class="note-index">B</span><div><h3>最容易漏掉的两处</h3><p>内部要铺满玩家放置的背景墙，露着天然土墙不算；外框要封闭的实心方块，别留缝。先老老实实照图做，通过以后再玩花样。</p></div></div></div></section>' +
      '<section class="camp-chapter camp-storage-chapter" id="camp-storage"><div class="camp-storage-bg" aria-hidden="true"></div><div class="camp-chapter-head"><div class="camp-ch-no">02</div><div><div class="camp-ch-kicker">HOME, BUT MAGIC</div><h2>魔法存储：最小网络，只要两块贴在一起。</h2><p>把散落一地的箱子收进一面墙。最容易上手的网络只需要<strong>一块存储中枢</strong>和<strong>一块存储单元</strong>；两块都是 2×2 格，直接边贴边并排摆，不用连接器。</p></div></div>' +
        '<figure class="camp-plate dark"><div class="plate-btn plate-live" role="button" tabindex="0" data-live-board="storage" data-caption="魔法存储 · 最小网络与合成材料标注板（活字版）" aria-label="放大查看魔法存储标注图"><div class="plate-live-host" data-plate="storage"></div><span class="plate-zoom">点击看大图 <i>＋</i></span></div><figcaption><span>模组自带像素贴图拼成的示意图（非实机截图），已附合成账。</span><small>规则与贴图：MagicStorage 源码 · 1.4.4 分支</small></figcaption></figure>' +
        '<div class="camp-steps"><div class="camp-step"><span class="step-no">1</span><h3>先攒出两块组件</h3><p>在工作台做 2 份<strong>存储组件</strong>。总共要任意木材 20、铁锭或铅锭 4；剩下的分别用来做中枢和单元。</p></div><div class="camp-step"><span class="step-no">2</span><h3>拼出中枢和单元</h3><p>中枢还要钻石 ×2、绿宝石 ×3；单元还要任意箱子 ×1、银锭或钨锭 ×10。宝石早挖早留，别全卖了。</p></div><div class="camp-step"><span class="step-no">3</span><h3>并排放，贴紧边</h3><p>找块平地，把两块 2×2 的方块紧挨着摆。左右顺序无所谓；只碰一个角不算连接。</p></div><div class="camp-step"><span class="step-no">4</span><h3>右键中枢，开始存</h3><p>右键点击绿色核心的<strong>存储中枢</strong>打开界面。物品实际放进相连的<strong>存储单元</strong>里；每块单元最多存 40 组，以后再加单元继续贴着扩。</p></div></div>' +
        '<div class="camp-callout"><span class="callout-mark">!</span><div><strong>对一下名字</strong><p>当前官方源码的中文名是「存储中枢」「存储单元」「存储组件」「存储连接器」；旧攻略常把 Heart 直译成「存储核心」。游戏里若翻译略有不同，认图形：绿色发光十字核心的就是中枢。</p></div></div></section>' +
'<section class="camp-chapter camp-improve" id="camp-improve"><div class="improve-glow" aria-hidden="true"></div><div class="camp-chapter-head"><div class="camp-ch-no">03</div><div><div class="camp-ch-kicker">IMPROVEGAME · QUALITY OF LIFE</div><h2>更好的体验：把杂活缩掉，把时间留给冒险。</h2><p>它不新增 Boss，也不改主线，只把原版反复做的琐事变轻。这里只讲前期最常用的几样：<strong>药水袋、旗帜盒、便携制作站与无限续杯</strong>；数值按 ImproveGame 1.8.3 默认配置整理。</p></div></div>' +
              '<div class="improve-grid">' +
                '<article class="improve-card"><div class="improve-top"><div class="improve-art"><img src="assets/improve/PotionBag.png" alt="药水袋"></div><div class="improve-title"><h3>药水袋</h3><div class="en">POTION BAG · 存增益药水</div></div></div><div class="improve-facts"><div class="improve-fact"><b>装什么</b><span>只收<strong>增益类药水</strong>，最多 <strong>200 组</strong>；治疗药、魔力药不往里放。</span></div><div class="improve-fact"><b>怎么存</b><span>右键打开；手持药水对着袋子左键存入。背包里排第一的药水袋会自动收纳新进背包的药水。</span></div></div></article>' +
                '<article class="improve-card"><div class="improve-top"><div class="improve-art"><img src="assets/improve/BannerChest.png" alt="旗帜盒"></div><div class="improve-title"><h3>旗帜盒</h3><div class="en">BANNER CHEST · 收怪物旗帜</div></div></div><div class="improve-facts"><div class="improve-fact"><b>装什么</b><span>专收怪物旗帜，最多 <strong>500 组</strong>；右键打开，手持旗帜左键存入，背包里第一个盒子也会自动收纳。</span></div><div class="improve-fact"><b>旗有用</b><span>原版里通常累计击杀同类敌怪 50 次掉旗。放在附近会给你<strong>针对这类敌怪的增伤、减伤增益</strong>，它不阻止刷怪。默认开着「随身增益站：旗帜」，带在身上的旗帜盒里的旗帜就会生效，不必把墙挂满。</span></div></div></article>' +
              '</div>' +
              '<div class="improve-craft"><div class="improve-block-head"><div><span class="improve-eyebrow">CRAFTING · 制作站不用摆一地</span><h3>三种做法，按你装了哪一层来用。</h3></div><span class="improve-flag">制作接口配魔法存储</span></div><div class="improve-ways">' +
                '<div class="improve-way"><span class="way-tag">纯原版</span><h4>站在站台旁边</h4><p>工作台、熔炉、铁砧或炼药桌要摆出来，人物靠近才能翻开对应配方；所以原版爱把工坊集中在一处。</p></div>' +
                '<div class="improve-way hot"><span class="way-tag">更好的体验 · 默认开启</span><h4>站台带在身上就生效</h4><p><strong>便携制作站</strong>让你不用摆放：背包或便携存储里有工作台就能做木活，有熔炉就能烧矿，有炼药桌就能调药。水桶、熔岩桶和蜂蜜桶也能充当对应液体源。</p></div>' +
                '<div class="improve-way magic"><span class="way-tag">魔法存储 · 制作接口</span><h4>把站台放进界面里</h4><p><strong>制作接口（Crafting Access）</strong>是蓝色十字核心的 2×2 存储模块，直接贴进存储网络即可。打开它，把当前要用的站台物品放进槽位（例如工作台、熔炉或炼药桌），就能直接用网络里的材料合成，不用在身旁摆实体站台。</p></div>' +
              '</div></div>' +
              '<div class="improve-potion"><div class="improve-block-head"><div><span class="improve-eyebrow">POTIONS · 药水从空瓶开始</span><h3>怎么酿，怎么让它一直生效？</h3></div><span class="improve-flag blue">默认无限续杯 · 门槛 30 瓶</span></div><div class="improve-flow">' +
                '<div><span class="flow-no">01</span><h4>先装瓶装水</h4><p>拿空玻璃瓶对着水源装成瓶装水；没有现成瓶装水，后面的配方都无从谈起。</p></div>' +
                '<div><span class="flow-no">02</span><h4>在瓶子或炼药桌旁合成</h4><p>瓶装水加对应草药、材料，才能酿成指定药水。炼药桌是更高级的调配站；配方以制作栏显示为准。</p></div>' +
                '<div><span class="flow-no">03</span><h4>带足数量，交给模组常驻</h4><p>默认开启「随身增益站」与「无限续杯」：带在背包或便携存储里的增益药水会直接生效；同种药水堆到至少 30 瓶后不再消耗。门槛可在设置调整，未达门槛仍会正常消耗。</p></div>' +
              '</div></div>' +
              '<div class="camp-callout improve-note"><span class="callout-mark">i</span><div><strong>先看自己的设置</strong><p>「便携制作站」「随身增益站」「药剂无限续杯」默认开启，续杯门槛默认 30 瓶；别人给的整合包可能改过开关。本页按 ImproveGame 1.8.3 的默认值与中文提示整理，游戏内以你实际安装的版本和配置为准。</p></div></div></section>' +
            '<footer class="camp-foot"><div><strong>杂活少一点，冒险多一点。</strong><span>小屋、存储与省事工具都在这一页，需要时回来查。</span></div><a class="solid-cta" href="#main">回到主线 '+ICONS.arrow+'</a></footer></div>' +
      '<div class="camp-lightbox" id="camp-lightbox" role="dialog" aria-modal="true" aria-label="放大查看教学图"><button type="button" class="lightbox-close" id="lightbox-close" aria-label="关闭放大图">'+ICONS.close+'</button><figure><div id="lightbox-board" class="lightbox-board"></div><figcaption id="lightbox-cap"></figcaption></figure></div></section>';
    const root=$('.camp-view',app), lightbox=$('#camp-lightbox',root), lbCap=$('#lightbox-cap',root), lbHost=$('#lightbox-board',root); document.body.appendChild(lightbox);
    const liveHosts=Array.from(root.querySelectorAll('.plate-live-host'));
    function fitLiveHost(host){ if(!host) return; const board=host.querySelector('.tfb-board'); const w=host.clientWidth; if(!board||!w) return; board.style.transform='scale('+(w/1600)+')'; }
    if(window.TFG_PLATES){ for(const host of liveHosts){ const key=host.dataset.plate; const board=document.createElement('div'); board.className='tfb-board tfb-'+key; board.dataset.plateRoot=key; board.innerHTML=window.TFG_PLATES[key]||''; host.appendChild(board); } }
    if(window.ResizeObserver){ var liveObserver=new ResizeObserver(function(entries){ for(const ent of entries){ fitLiveHost(ent.target); if(lightbox.classList.contains('is-open')) fitLightboard(); } }); liveHosts.forEach(function(h){ liveObserver.observe(h); }); }
    liveHosts.forEach(fitLiveHost);
    function fitLightboard(){ const clone=lbHost.firstElementChild; if(!clone) return; const narrow=window.innerWidth<=600; const availW=Math.min(window.innerWidth-(narrow?24:60),1600); const availH=Math.max(120,window.innerHeight-(narrow?170:124)); const s=Math.min(availW/1600,availH/1040,1); lbHost.style.width=Math.round(1600*s)+'px'; lbHost.style.height=Math.round(1040*s)+'px'; clone.style.transform='scale('+s+')'; }
    function closeLightbox(){ lightbox.classList.remove('is-open'); document.body.classList.remove('lightbox-open'); }
    function openLightboard(btn){ const src=btn.querySelector('.tfb-board'); if(!src) return; const clone=src.cloneNode(true); clone.style.transform='none'; lbHost.innerHTML=''; lbHost.appendChild(clone); lbCap.textContent=btn.dataset.caption||''; lightbox.classList.add('is-open'); document.body.classList.add('lightbox-open'); requestAnimationFrame(fitLightboard); }
    function onRootClick(e){ const btn=e.target.closest('[data-live-board]'); if(btn){ openLightboard(btn); return; } }
    function onLightboxClick(e){ if(e.target===lightbox||e.target.closest('#lightbox-close')) closeLightbox(); }
    function onRootKey(e){ const btn=e.target.closest && e.target.closest('[data-live-board]'); if(btn && (e.key==='Enter'||e.key===' ')){ e.preventDefault(); openLightboard(btn); } }
    root.addEventListener('click',onRootClick);
    root.addEventListener('keydown',onRootKey);
    lightbox.addEventListener('click',onLightboxClick);
    function onKey(e){ if(e.key==='Escape')closeLightbox(); }
    function onResize(){ fitLightboard(); }
    window.addEventListener('keydown',onKey);
    window.addEventListener('resize',onResize);
    cleanups.push(()=>{ window.removeEventListener('keydown',onKey); window.removeEventListener('resize',onResize); root.removeEventListener('click',onRootClick); root.removeEventListener('keydown',onRootKey); lightbox.removeEventListener('click',onLightboxClick); if(window.ResizeObserver && typeof liveObserver!=='undefined') liveObserver.disconnect(); document.body.classList.remove('lightbox-open'); lightbox.remove(); });
  }

  /* ═══════════════ 群系：把世界摊开看 ═══════════════ */
  function atlasList(items){ return '<ul class="b-list">'+items.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>'; }
  function mountBiomes(param){
    const W=window.TFG_WORLD;
    if(!W||!W.biomes){ app.innerHTML='<section class="atlas-view"><div class="atlas-shell"><p style="padding-top:160px">群系笔记正在整理，请刷新页面重试。</p></div></section>'; return; }
    const B=W.biomes;
    const byId={}; for(const b of B.biomes) byId[b.id]=b;
    const routes=B.routes.map(function(r,i){
      return '<article class="atlas-route"><div class="atlas-route-copy"><span class="atlas-route-no">路线 0'+(i+1)+'</span><h3>'+esc(r.label)+'</h3><p>'+esc(r.text)+'</p></div><div class="atlas-route-jumps">'+r.ids.map(function(id){ const b=byId[id]; return b?'<button type="button" class="atlas-jump" data-atlas-jump="'+esc(id)+'"><span aria-hidden="true">'+esc(b.seal)+'</span>'+esc(b.name)+'</button>':''; }).join('')+'</div></article>';
    }).join('');
    const index=B.biomes.map(function(b){ return '<button type="button" class="atlas-index-item" data-atlas-jump="'+esc(b.id)+'"><span class="ai-no">'+esc(b.no)+'</span><span class="ai-seal" aria-hidden="true">'+esc(b.seal)+'</span><span class="ai-name">'+esc(b.name)+'</span><span class="ai-kind">'+esc(b.kind)+'</span></button>'; }).join('');
    const cards=B.biomes.map(function(b){
      const isSky=b.id==='sky';
      const loot=b.loot.map(function(it){ return '<li><div class="loot-pip" aria-hidden="true"></div><div><strong>'+esc(it.name)+'</strong><p>'+esc(it.desc)+'</p></div></li>'; }).join('');
      return '<article class="biome-card biome-'+esc(b.id)+'" id="biome-'+esc(b.id)+'" data-biome="'+esc(b.id)+'" style="--b-accent:'+esc(b.accent)+';--b-accent2:'+esc(b.accent2)+'">' +
        '<div class="biome-contour" aria-hidden="true"></div>' +
        '<header class="biome-head"><div class="biome-identity"><div class="biome-seal" aria-hidden="true"><span>'+esc(b.seal)+'</span></div><div class="biome-heading"><div class="biome-meta"><span class="biome-no">'+(isSky?'FIELD NOTE':'BIOME')+' '+esc(b.no)+'</span><span>'+esc(b.en)+'</span></div><h2>'+esc(b.name)+'</h2><p class="biome-tagline">'+esc(b.tagline)+'</p></div></div><div class="biome-aside"><span class="biome-kind">'+esc(b.kind)+'</span><div class="biome-era"><span class="biome-era-dot" aria-hidden="true"></span>'+esc(b.era)+'</div><div class="biome-tags">'+b.tags.map(function(t){return '<span>'+esc(t)+'</span>';}).join('')+'</div></div></header>' +
        '<p class="biome-lead">'+esc(b.lead)+'</p>' +
        '<div class="biome-grid">' +
          '<section class="b-panel b-find"><div class="b-panel-head"><span class="b-step">01</span><h3>怎么找到</h3><span class="b-rule" aria-hidden="true"></span></div>'+atlasList(b.find)+'</section>' +
          '<section class="b-panel b-look"><div class="b-panel-head"><span class="b-step">02</span><h3>长什么样</h3><span class="b-rule" aria-hidden="true"></span></div>'+atlasList(b.look)+'</section>' +
          '<section class="b-panel b-loot"><div class="b-panel-head"><span class="b-step">03</span><h3>能拿什么</h3><span class="b-rule" aria-hidden="true"></span><span class="b-count">'+b.loot.length+' 项值得留意</span></div><ul class="loot-list">'+loot+'</ul></section>' +
          '<section class="b-panel b-hard"><div class="b-panel-head"><span class="b-step">04</span><h3>肉后变化</h3><span class="b-rule" aria-hidden="true"></span></div>'+atlasList(b.hardmode)+'</section>' +
          '<section class="b-panel b-avoid"><div class="b-panel-head"><span class="b-step">05</span><h3>别踩的坑</h3><span class="b-rule" aria-hidden="true"></span></div>'+atlasList(b.avoid)+'</section>' +
        '</div>' +
        '<button type="button" class="biome-back" data-atlas-top><span aria-hidden="true">↑</span>回到群系索引</button>' +
      '</article>';
    }).join('');
    app.innerHTML='<section class="atlas-view" aria-labelledby="atlas-title"><div class="atlas-shell">' +
      '<header class="atlas-hero"><div class="atlas-hero-top"><span class="atlas-kicker"><i aria-hidden="true"></i>'+esc(B.eyebrow)+' / '+esc(B.titleEn)+'</span><span class="atlas-edition">'+esc(B.ver)+'</span></div>' +
      '<h1 id="atlas-title"><span>'+esc(B.titleA)+'</span><em>'+esc(B.titleEm)+'</em></h1>' +
      '<p class="atlas-lead">'+esc(B.lead)+'</p>' +
      '<ul class="atlas-meta" aria-label="内容规模">'+B.meta.map(function(m,i){return '<li><span aria-hidden="true">0'+(i+1)+'</span>'+esc(m)+'</li>';}).join('')+'</ul>' +
      '<div class="atlas-routes" aria-label="按目标找群系">'+routes+'</div>' +
      '</header>' +
      '<nav class="atlas-index" aria-label="群系与探索篇索引"><span class="atlas-index-label">INDEX<br><small>全部条目</small></span><div class="atlas-index-items">'+index+'</div></nav>' +
      '<div class="atlas-list">'+cards+'</div>' +
      '<footer class="atlas-foot"><div><span>WORLD ATLAS / END OF NOTES</span><strong>先找对地方，再谈带什么装备。</strong></div><div class="atlas-foot-links"><a href="#fishing">去钓鱼专题 '+ICONS.arrow+'</a><a href="#main">回主线 '+ICONS.arrow+'</a></div></footer>' +
    '</div></section>';
    const root=$('.atlas-view',app);
    function jumpTo(id){ const target=document.getElementById('biome-'+id); if(!target) return; $$('.biome-card',root).forEach(function(c){c.classList.toggle('is-lit',c===target);}); target.scrollIntoView({behavior:'smooth',block:'start'}); }
    function onAtlasClick(e){ const go=e.target.closest('[data-atlas-jump]'); if(go){ jumpTo(go.getAttribute('data-atlas-jump')); return; } if(e.target.closest('[data-atlas-top]')){ $$('.biome-card',root).forEach(function(c){c.classList.remove('is-lit');}); const idx=$('.atlas-index',root); if(idx) idx.scrollIntoView({behavior:'smooth',block:'start'}); } }
    root.addEventListener('click',onAtlasClick);
    cleanups.push(function(){ root.removeEventListener('click',onAtlasClick); });
    if(param && byId[param]){ requestAnimationFrame(function(){ jumpTo(param); }); }
  }

  /* ═══════════════ 战斗：四件装备与来路 ═══════════════ */
  function mountCombat(){
    const UI=window.TFG_COMBAT_UI; app.innerHTML='<div id="combat-app"></div>';
    if(!UI || !window.TFG_COMBAT){ app.innerHTML='<section class="combat-page"><p style="padding:180px 28px">战斗笔记正在整理，请刷新页面重试。</p></section>'; return; }
    const stop=UI.mount($('#combat-app')); if(typeof stop==='function') cleanups.push(stop);
  }

  /* ═══════════════ 钓鱼：先看水，再选竿 ═══════════════ */
  function mountFishing(){
    const W=window.TFG_WORLD; const F=W&&W.fishing;
    if(!F){ app.innerHTML='<section class="cast-view"><div class="cast-shell"><p style="padding-top:160px">钓鱼笔记正在整理，请刷新页面重试。</p></div></section>'; return; }
    const steps=F.steps.map(function(s){ return '<article class="cast-step"><div class="cast-step-top"><span class="cast-step-no">'+esc(s.no)+'</span><i aria-hidden="true"></i></div><h3>'+esc(s.title)+'</h3><p>'+esc(s.text)+'</p></article>'; }).join('');
    const rules=F.rules.map(function(r,i){ return '<article class="cast-rule"><div class="cast-rule-head"><span class="cast-rule-no">'+pad(i+1)+'</span><span class="cast-rule-tag">'+esc(r.tag)+'</span></div><h3>'+esc(r.title)+'</h3><p>'+esc(r.text)+'</p></article>'; }).join('');
    const A=F.auto;
    const recipe=A.recipe.map(function(x,i){ return '<li><span>'+pad(i+1)+'</span><b>'+esc(x)+'</b></li>'; }).join('');
    const how=A.how.map(function(x,i){ return '<li><span>'+pad(i+1)+'</span><p>'+esc(x)+'</p></li>'; }).join('');
    const boosts=A.boosts.map(function(b){ return '<div class="cast-boost-item"><div><span>'+esc(b.label)+'</span><strong>'+esc(b.value)+'</strong></div><small>'+esc(b.note)+'</small></div>'; }).join('');
    const notes=A.notes.map(function(n){ return '<li>'+esc(n)+'</li>'; }).join('');
    app.innerHTML='<section class="cast-view" aria-labelledby="cast-title"><div class="cast-shell">' +
      '<header class="cast-hero"><div class="cast-kicker"><span class="cast-kicker-rule" aria-hidden="true"></span>'+esc(F.kicker)+'</div><div class="cast-hero-grid"><h1 id="cast-title">'+esc(F.title)+'</h1><p class="cast-lead">'+esc(F.lead)+'</p></div><div class="cast-waterline" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span><span></span><b>CAST</b></div></header>' +
      '<section class="cast-section cast-flow" aria-labelledby="cast-steps-title"><div class="cast-section-head"><div><span class="cast-overline">THE BASICS / 四步起竿</span><h2 id="cast-steps-title">从抛竿到收竿</h2></div><p>先把每一次抛竿做对，再研究稀有渔获。</p></div><div class="cast-steps">'+steps+'</div></section>' +
      '<section class="cast-section cast-rules" aria-labelledby="cast-rules-title"><div class="cast-section-head"><div><span class="cast-overline">FIELD RULES / '+esc(String(F.rules.length).padStart(2,'0'))+' 条经验</span><h2 id="cast-rules-title">决定你钓上来什么的，不只有运气。</h2></div><p>水、渔力、鱼饵、地点与时间，每次只盯一个变量。</p></div><div class="cast-rule-grid">'+rules+'</div></section>' +
      '<section class="cast-auto" aria-labelledby="auto-title"><div class="cast-auto-head"><div><span class="cast-auto-kicker">'+esc(A.kicker)+'</span><h2 id="auto-title">'+esc(A.name)+'</h2></div><span class="cast-auto-stamp">省事清单</span></div><p class="cast-auto-intro">'+esc(A.intro)+'</p><div class="cast-auto-cols"><div class="cast-recipe"><h3><span>01</span>先做一台</h3><ul>'+recipe+'</ul></div><div class="cast-how"><h3><span>02</span>放下去，让它自己干</h3><ol>'+how+'</ol></div></div><div class="cast-speed"><div class="cast-speed-head"><h3><span>03</span>机器能跑多快？</h3><small>相对手动钓鱼的效率加成 · 按模组默认说明</small></div><div class="cast-boost-grid">'+boosts+'</div><ul class="cast-auto-notes">'+notes+'</ul></div></section>' +
      '<aside class="cast-duke"><span class="cast-duke-label">HARDMODE TARGET<br>肉后目标</span><div><h2>'+esc(F.duke.title)+'</h2><p>'+esc(F.duke.text)+'</p></div></aside>' +
      '<footer class="cast-foot"><div><span>LINE IN. THINK LESS.</span><strong>水找对了，剩下的交给浮标。</strong></div><div class="cast-foot-links"><a href="#biomes/ocean">去海洋群系 '+ICONS.arrow+'</a><a href="#basics/craft">查制作站 '+ICONS.arrow+'</a></div></footer>' +
    '</div></section>';
  }

  /* ═══════════════ 启动 ═══════════════ */
  window.addEventListener('hashchange',route);
  function boot(){ route(); window.TFG_APP_READY=true; }
  if(window.TFG_COPY && window.TFG_COPY.ready){ window.TFG_COPY.ready.then(boot, boot); } else if(document.readyState==='loading'){ document.addEventListener('DOMContentLoaded',boot,{once:true}); } else { boot(); }
})();
