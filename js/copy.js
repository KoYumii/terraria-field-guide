/* 站内改字：全局按原文匹配，重绘后自动重新套用；数据保存在本地服务。 */
(function(){
'use strict';
var DEFAULT={version:1,updatedAt:null,text:{},placeholder:{}};
var LS_KEY='tfg-copy-overrides-v1';
var data=DEFAULT;
var resolveReady;
var ready=new Promise(function(r){resolveReady=r;});
var state={active:false,editing:null,historyOpen:false,saving:false,dirty:false,saveTimer:null,statusText:'',statusKind:'normal',resetArmed:false,resetTimer:null,hoverRaf:0,pointer:null,lastSaved:null};
var textRecords=new WeakMap(),byText=new Map(),placeholderRecords=new WeakMap(),placeholderEls=[];
var SKIP_SELECTOR='[data-copy-ui],script,style,noscript,template,textarea,svg,canvas,[data-copy-skip]';
var ui=null,els={},observer=null;

function normalize(j){
  var out={version:1,updatedAt:null,text:{},placeholder:{}};
  if(!j||typeof j!=='object')return out;
  if(typeof j.updatedAt==='string')out.updatedAt=j.updatedAt;
  ['text','placeholder'].forEach(function(k){
    if(j[k]&&typeof j[k]==='object'&&!Array.isArray(j[k])){
      Object.keys(j[k]).forEach(function(orig){if(orig&&typeof j[k][orig]==='string')out[k][orig]=j[k][orig];});
    }
  });
  return out;
}
function serialize(){
  return {version:1,updatedAt:data.updatedAt||new Date().toISOString(),text:Object.assign({},data.text),placeholder:Object.assign({},data.placeholder)};
}
function changeCount(){return Object.keys(data.text).length+Object.keys(data.placeholder).length;}
function timeLabel(d){return d?d.toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',hour12:false}):'';}
function isEditableText(node){
  if(!node||node.nodeType!==3)return false;
  var raw=node.nodeValue;
  if(!textRecords.has(node)&&(!raw||!raw.trim()))return false;
  var p=node.parentElement;
  if(!p||p.closest(SKIP_SELECTOR))return false;
  return true;
}
function makeTextRecord(raw,original){
  var i=raw.indexOf(original);
  return {original:original,lead:raw.slice(0,i),trail:raw.slice(i+original.length),raw:raw,last:raw};
}
function applyTextNode(node){
  if(!isEditableText(node))return;
  var raw=node.nodeValue,rec=textRecords.get(node);
  if(rec&&raw!==rec.last&&raw!==rec.raw){textRecords.delete(node);rec=null;}
  if(!rec&&(!raw||!raw.trim()))return;
  if(!rec){
    var original=raw.trim();
    rec=makeTextRecord(raw,original);
    textRecords.set(node,rec);
    var set=byText.get(original);
    if(!set){set=new Set();byText.set(original,set);}
    set.add(node);
  }
  var nv=data.text[rec.original];
  var desired=rec.lead+(nv!==undefined?nv:rec.original)+rec.trail;
  if(raw!==desired)node.nodeValue=desired;
  rec.last=desired;
}
function refreshText(original){
  var set=byText.get(original);if(!set)return 0;
  var n=0;
  set.forEach(function(node){
    if(!node.isConnected||!isEditableText(node)){set.delete(node);return;}
    applyTextNode(node);n++;
  });
  return n;
}
function isCopyInput(el){return el&&el.nodeType===1&&el.matches('input[placeholder],textarea[placeholder]')&&!el.closest('[data-copy-ui]');}
function applyPlaceholder(el){
  if(!isCopyInput(el))return;
  var raw=el.getAttribute('placeholder');if(raw===null)return;
  var rec=placeholderRecords.get(el);
  if(rec&&raw!==rec.last&&raw!==rec.original){placeholderRecords.delete(el);rec=null;}
  if(!rec){rec={original:raw,last:raw};placeholderRecords.set(el,rec);placeholderEls.push(el);}
  var nv=data.placeholder[rec.original];
  var desired=nv!==undefined?nv:rec.original;
  if(raw!==desired)el.setAttribute('placeholder',desired);
  rec.last=desired;
}
function refreshPlaceholders(original){
  var n=0;
  placeholderEls.forEach(function(el){
    if(!el.isConnected||!isCopyInput(el))return;
    var rec=placeholderRecords.get(el);
    if(rec&&rec.original===original){applyPlaceholder(el);n++;}
  });
  return n;
}
function processSubtree(root){
  if(!root)return;
  if(root.nodeType===3){applyTextNode(root);return;}
  if(root.nodeType!==1&&root.nodeType!==9&&root.nodeType!==11)return;
  if(root.nodeType===1&&root.closest('[data-copy-ui],script,style,noscript,template,svg,canvas'))return;
  var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null,false),node;
  while((node=w.nextNode()))applyTextNode(node);
  if(root.nodeType===1&&isCopyInput(root))applyPlaceholder(root);
  if(root.querySelectorAll){var list=root.querySelectorAll('input[placeholder],textarea[placeholder]');for(var i=0;i<list.length;i++)applyPlaceholder(list[i]);}
}
function applyAll(){
  processSubtree(document.body);
  var list=document.querySelectorAll('input[placeholder],textarea[placeholder]');
  for(var i=0;i<list.length;i++)if(isCopyInput(list[i]))applyPlaceholder(list[i]);
}
function onMutations(mutations){
  for(var i=0;i<mutations.length;i++){
    var m=mutations[i];
    if(m.type==='characterData'){if(isEditableText(m.target))applyTextNode(m.target);}
    else if(m.type==='childList'){for(var j=0;j<m.addedNodes.length;j++)processSubtree(m.addedNodes[j]);}
    else if(m.type==='attributes'){if(isCopyInput(m.target))applyPlaceholder(m.target);}
  }
}
function setStatus(text,kind){
  state.statusText=text;state.statusKind=kind||'normal';
  if(!els.status)return;
  els.statusText.textContent=text;
  els.status.classList.toggle('is-saving',state.statusKind==='saving');
  els.status.classList.toggle('is-error',state.statusKind==='error');
}
function updateUi(){
  if(!els.dock)return;
  var n=changeCount();
  els.count.textContent=String(n);
  els.resetAll.disabled=n===0;
  if(n===0&&state.resetArmed){state.resetArmed=false;clearTimeout(state.resetTimer);els.resetAll.textContent='还原全部';els.resetAll.classList.remove('is-armed');}
  els.dock.setAttribute('aria-hidden',String(!state.active));
  els.toggle.setAttribute('aria-pressed',String(state.active));
  els.toggleLabel.textContent=state.active?'改字中':'改字';
  updateEditorMeta();
}
function scheduleSave(){
  state.dirty=true;setStatus('正在保存…','saving');
  clearTimeout(state.saveTimer);
  state.saveTimer=setTimeout(function(){state.saveTimer=null;saveNow();},320);
}
function saveNow(){
  if(state.saving){state.dirty=true;return;}
  clearTimeout(state.saveTimer);state.saveTimer=null;
  state.saving=true;state.dirty=false;
  var payload=serialize();setStatus('正在保存…','saving');
  fetch('/api/copy',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)})
    .then(function(res){if(!res.ok)throw new Error('HTTP '+res.status);return res.json();})
    .then(function(){
      state.lastSaved=payload.updatedAt?new Date(payload.updatedAt):new Date();state.serverOnline=true;
      try{localStorage.setItem(LS_KEY,JSON.stringify(payload));}catch(e){}
      if(!state.dirty)setStatus('已自动保存到本地 · '+timeLabel(state.lastSaved),'normal');
    })
    .catch(function(){
      state.serverOnline=false;
      try{localStorage.setItem(LS_KEY,JSON.stringify(payload));}catch(e){}
      setStatus('已暂存到浏览器，可导出备份','error');
    })
    .then(function(){
      state.saving=false;
      if(state.dirty){state.dirty=false;saveNow();}
    });
}
function markChanged(){data.updatedAt=new Date().toISOString();}
function flushSave(){if(state.dirty){clearTimeout(state.saveTimer);state.saveTimer=null;saveNow();}}

function resolveHit(e){
  var t=e.target&&e.target.nodeType===1?e.target:null;
  if(t&&t.closest('[data-copy-ui]'))return null;
  // 原生下拉框的文字由浏览器绘制，caretRangeFromPoint 命中不到 option；直接按当前选中项定位文字节点。
  if(t&&t.closest('select')){
    var sel=t.closest('select'),opt=sel.options[sel.selectedIndex];
    if(opt){var sw=document.createTreeWalker(opt,NodeFilter.SHOW_TEXT,null,false),sn;while((sn=sw.nextNode())){if(isEditableText(sn)){applyTextNode(sn);var sr=textRecords.get(sn);if(sr)return {type:'text',original:sr.original,node:sn,select:sel};}}}
  }
  if(t){var inp=t.closest('input[placeholder],textarea[placeholder]');if(inp&&!inp.closest('[data-copy-ui]')){applyPlaceholder(inp);var ir=placeholderRecords.get(inp);if(ir&&ir.original)return {type:'placeholder',original:ir.original,element:inp};}}
  var node=null,x=e.clientX,y=e.clientY;
  if(typeof x==='number'&&typeof y==='number'){
    try{
      if(document.caretRangeFromPoint){var r=document.caretRangeFromPoint(x,y);if(r)node=r.startContainer;}
      else if(document.caretPositionFromPoint){var p=document.caretPositionFromPoint(x,y);if(p)node=p.offsetNode;}
    }catch(err){}
  }
  if((!node||node.nodeType!==3||!isEditableText(node))&&t){
    var leaf=t.closest('h1,h2,h3,h4,h5,h6,p,li,span,strong,em,b,small,a,button,label,blockquote,figcaption,kbd');
    if(!leaf&&t.matches('button'))leaf=t;
    if(leaf&&!leaf.closest('[data-copy-ui]')){
      var w=document.createTreeWalker(leaf,NodeFilter.SHOW_TEXT,null,false),n;
      while((n=w.nextNode())){if(isEditableText(n)){node=n;break;}}
    }
  }
  if(node&&node.nodeType===3&&isEditableText(node)){applyTextNode(node);var rec=textRecords.get(node);if(rec)return {type:'text',original:rec.original,node:node};}
  return null;
}
function countOccurrences(type,original){
  if(type==='placeholder'){
    var n=0;placeholderEls.forEach(function(el){if(el.isConnected&&isCopyInput(el)){var r=placeholderRecords.get(el);if(r&&r.original===original)n++;}});return n;
  }
  var set=byText.get(original);if(!set)return 0;var c=0;set.forEach(function(node){if(node.isConnected)c++;});return c;
}
function updateEditorMeta(){
  if(!state.editing||!els.editor)return;
  var e=state.editing,store=e.type==='placeholder'?data.placeholder:data.text;
  var edited=Object.prototype.hasOwnProperty.call(store,e.original);
  var occ=countOccurrences(e.type,e.original);
  els.editorKind.textContent=e.type==='placeholder'?'正在改 · 输入框提示':'正在改 · 页面文案';
  els.occurrence.textContent=occ>1?('同样的写法共 '+occ+' 处，会一起更新。'):(e.type==='placeholder'?'只改这个输入框里显示的提示文字。':'保留原文，改错可随时还原。');
  els.revertOne.disabled=!edited;
  renderSelectPalette();
}
function renderSelectPalette(){
  if(!els.selPalette||!els.selOpts)return;
  var sel=state.editing&&state.editing.select;
  if(!sel||!sel.isConnected){els.selPalette.hidden=true;els.selOpts.textContent='';return;}
  els.selPalette.hidden=false;els.selOpts.textContent='';
  Array.prototype.forEach.call(sel.options,function(opt){
    var w=document.createTreeWalker(opt,NodeFilter.SHOW_TEXT,null,false),n=w.nextNode();
    while(n&&!isEditableText(n))n=w.nextNode();
    if(!n)return;applyTextNode(n);var rec=textRecords.get(n);if(!rec)return;
    var b=document.createElement('button');b.type='button';b.className='copy-select-opt'+(rec.original===state.editing.original?' is-active':'');
    b.textContent=n.nodeValue.trim();b.title='改这一项：'+rec.original;
    b.addEventListener('click',function(){openEditor({type:'text',original:rec.original,node:n,select:sel});});
    els.selOpts.appendChild(b);
  });
}
function autoSizeInput(){
  if(!els.input)return;
  els.input.style.height='auto';
  var h=Math.max(82,Math.min(180,els.input.scrollHeight));
  els.input.style.height=h+'px';
}
function openEditor(hit){
  if(!state.active||!hit||!hit.original)return;
  state.editing={type:hit.type,original:hit.original,select:hit.select||null};
  var store=hit.type==='placeholder'?data.placeholder:data.text;
  var existing=Object.prototype.hasOwnProperty.call(store,hit.original);
  els.input.value=existing?store[hit.original]:hit.original;
  els.orig.textContent=hit.original;
  els.editor.classList.add('is-open');els.editor.setAttribute('aria-hidden','false');
  state.pointer=null;if(state.hoverRaf){cancelAnimationFrame(state.hoverRaf);state.hoverRaf=0;}hideHover();updateEditorMeta();autoSizeInput();
  setTimeout(function(){
    if(!state.editing)return;
    try{els.input.focus({preventScroll:true});if(existing){var L=els.input.value.length;els.input.setSelectionRange(L,L);}else els.input.select();}catch(e){}
  },45);
}
function closeEditor(){
  if(!els.editor)return;
  els.editor.classList.remove('is-open');els.editor.setAttribute('aria-hidden','true');
  state.editing=null;
  try{els.input.blur();}catch(e){}
  flushSave();
}
function onInputEdit(){
  if(!state.editing)return;
  var e=state.editing,store=e.type==='placeholder'?data.placeholder:data.text;
  var val=els.input.value;
  if(val===e.original)delete store[e.original];else store[e.original]=val;
  markChanged();
  if(e.type==='placeholder')refreshPlaceholders(e.original);else refreshText(e.original);
  autoSizeInput();updateUi();scheduleSave();
}
function revertCurrent(){
  if(!state.editing)return;
  var e=state.editing,store=e.type==='placeholder'?data.placeholder:data.text;
  if(!Object.prototype.hasOwnProperty.call(store,e.original))return;
  delete store[e.original];markChanged();
  els.input.value=e.original;
  if(e.type==='placeholder')refreshPlaceholders(e.original);else refreshText(e.original);
  autoSizeInput();updateUi();scheduleSave();
}
function hideHover(){if(els.hover)els.hover.style.display='none';}
function showHover(hit){
  if(!state.active||!hit){hideHover();return;}
  var rect=null;
  if(hit.type==='placeholder'&&hit.element){rect=hit.element.getBoundingClientRect();}
  else if(hit.select&&hit.select.isConnected){rect=hit.select.getBoundingClientRect();}
  else if(hit.node&&hit.node.isConnected){var range=document.createRange();range.setStart(hit.node,0);range.setEnd(hit.node,hit.node.nodeValue.length);rect=range.getBoundingClientRect();}
  if(!rect||(!rect.width&&!rect.height)){hideHover();return;}
  els.hover.style.display='block';
  els.hover.style.left=(rect.left-3)+'px';els.hover.style.top=(rect.top-2)+'px';
  els.hover.style.width=(rect.width+6)+'px';els.hover.style.height=(rect.height+4)+'px';
  els.hover.classList.toggle('flip',rect.top<30);
}
function onPointerMove(e){
  if(!state.active||state.editing)return;
  state.pointer={clientX:e.clientX,clientY:e.clientY,target:e.target};
  if(state.hoverRaf)return;
  state.hoverRaf=requestAnimationFrame(function(){state.hoverRaf=0;if(!state.active||state.editing)return;var p=state.pointer;if(!p)return;showHover(resolveHit(p));});
}
function renderHistory(){
  var list=els.historyList;if(!list)return;
  list.textContent='';
  var groups=[['text','页面文案','正文',''],['placeholder','输入框提示','输入框提示',' placeholder']];
  var total=0;
  groups.forEach(function(g){
    var store=data[g[0]];
    Object.keys(store).forEach(function(orig){
      total++;
      var item=document.createElement('div');item.className='copy-hist-item';
      var top=document.createElement('div');top.className='copy-hist-top';
      var kind=document.createElement('span');kind.className='copy-hist-kind'+g[3];kind.textContent=g[2];top.appendChild(kind);
      var btn=document.createElement('button');btn.type='button';btn.className='copy-hist-revert';btn.textContent='还原';btn.setAttribute('aria-label','还原这一条原文');
      btn.addEventListener('click',function(){restoreEntry(g[0],orig);});top.appendChild(btn);item.appendChild(top);
      var o=document.createElement('div');o.className='copy-hist-orig';o.textContent='原文：'+orig;item.appendChild(o);
      var n=document.createElement('div');n.className='copy-hist-new';n.textContent='你的：'+store[orig];item.appendChild(n);
      list.appendChild(item);
    });
  });
  if(!total){
    var empty=document.createElement('div');empty.className='copy-history-empty';
    var mark=document.createElement('b');mark.textContent='改';empty.appendChild(mark);
    var txt=document.createElement('div');txt.textContent='还没有改过文案。关掉这里，点页面上任意一句话就能开始。';empty.appendChild(txt);list.appendChild(empty);
  }
}
function restoreEntry(type,orig){
  var store=type==='placeholder'?data.placeholder:data.text;
  if(!Object.prototype.hasOwnProperty.call(store,orig))return;
  delete store[orig];markChanged();
  if(type==='placeholder')refreshPlaceholders(orig);else refreshText(orig);
  updateUi();renderHistory();scheduleSave();
}
function openHistory(){
  if(!state.active)return;closeEditor();renderHistory();
  els.scrim.classList.add('is-open');els.history.classList.add('is-open');els.history.setAttribute('aria-hidden','false');state.historyOpen=true;hideHover();
}
function closeHistory(){
  if(!els.history)return;
  els.scrim.classList.remove('is-open');els.history.classList.remove('is-open');els.history.setAttribute('aria-hidden','true');state.historyOpen=false;
}
function disarmReset(){state.resetArmed=false;clearTimeout(state.resetTimer);els.resetAll.textContent='还原全部';els.resetAll.classList.remove('is-armed');}
function onResetAll(){
  if(!changeCount())return;
  if(!state.resetArmed){
    state.resetArmed=true;els.resetAll.textContent='再点一次确认';els.resetAll.classList.add('is-armed');setStatus('再点一次，全部文案回到原文','normal');
    clearTimeout(state.resetTimer);state.resetTimer=setTimeout(disarmReset,3600);return;
  }
  disarmReset();closeEditor();data.text={};data.placeholder={};markChanged();applyAll();updateUi();if(state.historyOpen)renderHistory();scheduleSave();
}
function exportBackup(){
  var payload=serialize();payload.app='terraria-field-guide';payload.exportedAt=new Date().toISOString();
  var blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json;charset=utf-8'});
  var url=URL.createObjectURL(blob);var now=new Date();var pad=function(n){return String(n).padStart(2,'0');};
  var name='terraria-copy-backup-'+now.getFullYear()+pad(now.getMonth()+1)+pad(now.getDate())+'-'+pad(now.getHours())+pad(now.getMinutes())+'.json';
  var a=document.createElement('a');a.href=url;a.download=name;a.style.display='none';ui.appendChild(a);a.click();setTimeout(function(){try{ui.removeChild(a);}catch(e){}URL.revokeObjectURL(url);},800);
  flushSave();setStatus('备份已导出，文件在浏览器的下载位置','normal');
}
function setActive(v){
  if(state.active===v)return;
  state.active=v;
  document.body.classList.toggle('copy-editing',v);
  if(!v){hideHover();closeEditor();closeHistory();if(els.hover)els.hover.style.display='none';}
  else{if(!state.statusText)setStatus('点页面上的一句话开始改','normal');}
  updateUi();
}
function isUiEvent(e){return e.target&&e.target.nodeType===1&&e.target.closest('[data-copy-ui]');}
function onCaptureClick(e){
  if(!state.active||isUiEvent(e))return;
  e.preventDefault();e.stopPropagation();if(e.stopImmediatePropagation)e.stopImmediatePropagation();
  var hit=resolveHit(e);
  if(hit)openEditor(hit);else{closeEditor();hideHover();}
}
function onCaptureKey(e){
  if(!state.active)return;
  var inside=isUiEvent(e);
  if((e.ctrlKey||e.metaKey)&&(e.key==='s'||e.key==='S')){e.preventDefault();if(e.stopImmediatePropagation)e.stopImmediatePropagation();flushSave();return;}
  if(e.key==='Escape'){
    if(state.historyOpen||state.editing){e.preventDefault();if(e.stopImmediatePropagation)e.stopImmediatePropagation();if(state.historyOpen)closeHistory();else closeEditor();}
    return;
  }
  if(inside)return;
  if(e.key==='Tab'||e.ctrlKey||e.metaKey||e.altKey)return;
  e.stopPropagation();if(e.stopImmediatePropagation)e.stopImmediatePropagation();
  if(e.key===' '||e.key==='Enter')e.preventDefault();
}
function bindUi(){
  els.toggle.addEventListener('click',function(){setActive(!state.active);});
  els.done.addEventListener('click',function(){setActive(false);});
  els.changedBtn.addEventListener('click',openHistory);
  els.historyClose.addEventListener('click',closeHistory);
  els.scrim.addEventListener('click',closeHistory);
  els.resetAll.addEventListener('click',onResetAll);
  els.exportBtn.addEventListener('click',exportBackup);
  els.input.addEventListener('input',onInputEdit);
  els.editorClose.addEventListener('click',closeEditor);
  els.revertOne.addEventListener('click',revertCurrent);
  els.apply.addEventListener('click',function(){flushSave();closeEditor();});
  window.addEventListener('click',onCaptureClick,true);
  window.addEventListener('keydown',onCaptureKey,true);
  window.addEventListener('pointermove',onPointerMove,{passive:true});
  window.addEventListener('scroll',hideHover,true);
  observer=new MutationObserver(onMutations);
  observer.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['placeholder']});
}
function mountUi(){
  ui=document.createElement('div');ui.id='copy-ui';ui.setAttribute('data-copy-ui','');
  ui.innerHTML=[
    '<button type="button" class="copy-toggle" id="copy-toggle" aria-pressed="false" aria-label="打开改字模式" title="把页面上的文字改成你自己的说法"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg><span id="copy-toggle-label">改字</span></button>',
    '<div class="copy-hover" id="copy-hover" aria-hidden="true"><span>点一下改这句</span></div>',
    '<div class="copy-dock" id="copy-dock" role="region" aria-label="改字工具条" aria-hidden="true">',
      '<div class="copy-status" id="copy-status" role="status" aria-live="polite"><i class="dot"></i><span id="copy-status-text">点页面上的一句话开始改</span></div>',
      '<button type="button" class="copy-chip" id="copy-changed-btn" title="查看全部改过的文案"><span>已改</span><b id="copy-count">0</b><span>处</span></button>',
      '<div class="copy-actions"><button type="button" id="copy-reset-all">还原全部</button><button type="button" id="copy-export">导出备份</button><button type="button" class="primary" id="copy-done">完成改字</button></div>',
    '</div>',
    '<div class="copy-scrim" id="copy-scrim"></div>',
    '<aside class="copy-history" id="copy-history" role="dialog" aria-label="改过的文案" aria-hidden="true">',
      '<div class="copy-history-head"><div><small>YOUR VERSION</small><h2>改过的文案</h2></div><button type="button" class="copy-x" id="copy-history-close" aria-label="关闭改动清单">×</button></div>',
      '<p class="copy-history-note">每条都留着原文。点「还原」就回到原来的说法，其他修改不受影响。</p>',
      '<div class="copy-history-list" id="copy-history-list"></div>',
    '</aside>',
    '<section class="copy-editor" id="copy-editor" role="dialog" aria-label="修改这段文字" aria-hidden="true">',
      '<div class="copy-editor-head"><div class="copy-editor-kicker"><i></i><span id="copy-editor-kind">正在改 · 页面文案</span></div><button type="button" class="copy-x" id="copy-editor-close" aria-label="收好修改面板">×</button></div>',
      '<div class="copy-orig-wrap"><span class="lab">原文</span><p id="copy-editor-orig"></p></div>',
      '<div class="copy-select-palette" id="copy-select-palette" hidden><div class="copy-select-head"><span>下拉框里的选项</span><small>点一项，换成改那一条</small></div><div class="copy-select-opts" id="copy-select-opts"></div></div>',
      '<label class="copy-field-label" for="copy-input">你的写法</label>',
      '<textarea id="copy-input" rows="2" spellcheck="false" autocomplete="off" aria-describedby="copy-occurrence"></textarea>',
      '<div class="copy-editor-foot"><span class="copy-occurrence" id="copy-occurrence"></span><div class="copy-editor-btns"><button type="button" class="ghost-danger" id="copy-revert-one">还原这条</button><button type="button" class="primary" id="copy-apply">收好</button></div></div>',
    '</section>'
  ].join('');
  document.body.appendChild(ui);
  ['toggle','toggle-label','hover','dock','status','status-text','count','reset-all','export','done','changed-btn','scrim','history','history-close','history-list','editor','editor-kind','editor-close','editor-orig','input','occurrence','revert-one','apply'].forEach(function(n){
    var camel=n.split('-').map(function(p,i){return i?p[0].toUpperCase()+p.slice(1):p;}).join('');
    els[camel]=document.getElementById('copy-'+n);
  });
  els.revertOne=document.getElementById('copy-revert-one');els.resetAll=document.getElementById('copy-reset-all');els.exportBtn=document.getElementById('copy-export');els.editorClose=document.getElementById('copy-editor-close');els.historyClose=document.getElementById('copy-history-close');els.toggleLabel=document.getElementById('copy-toggle-label');els.statusText=document.getElementById('copy-status-text');els.orig=document.getElementById('copy-editor-orig');
  els.selPalette=document.getElementById('copy-select-palette');els.selOpts=document.getElementById('copy-select-opts');
  bindUi();applyAll();updateUi();
}
function loadData(){
  function fetchCopyStore(url){
    return fetch(url,{cache:'no-store'}).then(function(r){
      if(!r.ok)throw new Error('HTTP '+r.status);
      var type=r.headers.get('content-type')||'';
      if(type.toLowerCase().indexOf('json')<0)throw new Error('not json');
      return r.json();
    });
  }
  fetchCopyStore('/api/copy')
    .catch(function(){return fetchCopyStore('./copy-overrides.json');}).then(function(j){data=normalize(j);})
    .catch(function(){try{var raw=localStorage.getItem(LS_KEY);if(raw)data=normalize(JSON.parse(raw));}catch(e){}})
    .then(function(){mountUi();if(changeCount())setStatus('已载入 '+changeCount()+' 处修改','normal');resolveReady();});
}
window.TFG_COPY={ready:ready,getData:serialize,isActive:function(){return state.active;},setActive:setActive,applyAll:applyAll};
loadData();
})();
