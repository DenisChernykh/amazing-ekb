import {scene,address} from './scene.mjs';
import {el,els,esc,btn,icon,label,two,read,write,toast,copy,norm,gestures} from '../assets/core.js';
const key='amazing-ekb.comparison.v1';
const id=(set,k)=>set.find(v=>v.id===k);
const offset=(a,s,d)=>a[(a.indexOf(s)+a.length+d)%a.length];
const modeLabels={all:'Все пять',pair:'Рядом',solo:'По одной'};
const modeIcons={all:'Grid2X2',pair:'PanelsTopLeft',solo:'Square'};
const stage=el('#stage'),dialog=el('#sheet');
const mobile=matchMedia('(max-width:760px)');
const tabs=['home','place','remember','story','plan','invite','card','focus'];
const tabLabels=['Главная','Место','Поиск','Обзор','Встреча','Приглашение','Открытка','Особенности'];
const book=read(key,{});
const marks=Array.isArray(book.marks)?book.marks.filter(k=>typeof k==='string'):[];
const notes=book.notes&&typeof book.notes==='object'?book.notes:{};
const width=()=>state.w;
let versions,steps,groups,step,state,activeBox='left',selected,opener,screenFit,modeSheet='',undo=null;
const pressed=on=>'aria-pressed="'+!!on+'"';
const val=v=>'data-val="'+esc(v)+'"';
const action=(a,t,v,on,cls='',attrs='')=>btn(a,t,cls,val(v)+' '+(on==null?'':pressed(on))+' '+attrs);
function parse(){
 const params=new URLSearchParams(location.search);
 const c=k=>params.get(k),v=k=>id(versions,c(k));
 step=id(steps,c('step'))||steps[0];
 const left=v('left')||versions[0],right=v('right')||versions[1];
 activeBox=c('side')==='right'&&c('mode')==='pair'?'right':'left';
 state={fit:c('fit')==='1'&&['pair','solo'].includes(c('mode')),w:c('w')==='1440'?1440:390,mode:Object.hasOwn(modeLabels,c('mode'))?c('mode'):'all',left,right:left===right?offset(versions,left,1):right,mono:c('mono')==='1'};
}
function path(other={}){
 const s={...state,...other};
 const q=new URLSearchParams();
 if((s.step||step).id!=='home')q.set('step',(s.step||step).id);
 if(s.w!==390)q.set('w',s.w);
 if(s.mode!=='all')q.set('mode',s.mode);
 if(s.left!==versions[0])q.set('left',s.left.id);
 if(s.right!==versions[1])q.set('right',s.right.id);
 if(s.mode==='pair'&&activeBox==='right')q.set('side','right');
 if(s.mode!=='all'&&s.fit)q.set('fit','1');
 if(s.mono)q.set('mono','1');
 return location.pathname+(q.size?'?'+q:'');
}
const remember=()=>history.replaceState(null,'',path());
const countMarks=()=>marks.filter(k=>steps.some(s=>k.startsWith(s.id+'.'))&&versions.some(v=>k.endsWith('.'+v.id))).length;
const marked=(v,s=step)=>marks.includes(s.id+'.'+v.id);
function persist(){
 const result=write(key,{marks,notes});
 el('#notes').innerHTML=icon('Star',18)+'<span>Отметки</span><b>'+countMarks()+'</b>';
 el('#notes').setAttribute('aria-label','Мои отметки · '+countMarks());
 if(!result)toast('Отметки останутся до перезагрузки');
}
const route=(v,s=step)=>scene(v,s);
const uri=(v,s=step,embedded=false)=>address(v,s,embedded);
const shot=(v,s=step,w=width())=>'frames/'+v.id+'-'+s.id+'-'+w+'.jpg';
const external=(href,t,css='',attrs='')=>`<a href="${esc(href)}" target="_blank" rel="noopener" class="${css}" ${attrs}>${t}</a>`;
const tab=(v,s=step,arrow=17)=>external(uri(v,s),(s===steps[0]?'Открыть гид':'Открыть экран')+icon('ArrowUpRight',arrow),'launch',label('Открыть отдельно · '+v.name+' · '+route(v,s).label));
const thumb=(v,s=step,w=width())=>`<img src="${shot(v,s,w)}" alt="${esc(v.name+' · '+route(v,s).label)}" width="${w}" height="${w===390?844:960}" draggable="false">`;
const fig=v=>`<span class="index" data-id="${v.id}">${v.id}</span>`;
function star(v,s=step){
 const on=marked(v,s);
 return action('mark',icon('Star',18),v.id,on,'star',`data-for="${s.id}" ${label((on?'Снять отметку':'Отметить экран')+' · '+v.name+' · '+route(v,s).label)}`);
}
function display(){
 el('#display').innerHTML=`<div class="switch modes" role="group" aria-label="Способ сравнения">${Object.entries(modeLabels).map(([k,name])=>action('mode',icon(modeIcons[k],17)+name,k,state.mode===k)).join('')}</div>
 <div class="switch dimensions" role="group" aria-label="Ширина экрана">${[[390,'Smartphone','Телефон'],[1440,'Monitor','Компьютер']].map(([w,i,name])=>action('device',icon(i,18)+'<span>'+name+'</span>',w,width()===w,'',label(name+' · '+w+' пикселей'))).join('')}</div>`;
}
function consoleRow(){
 const active=tabs.includes(step.id),next=offset(steps,step,1),prev=offset(steps,step,-1);
 el('#console').innerHTML=`<div class="task"><button type="button" class="chooser" data-act="index" aria-haspopup="dialog">
 ${icon('Rows3',18)} <span>Все экраны</span><b>${steps.length}</b>${icon('ChevronDown',16)}</button>
 <div class="quick" role="group" aria-label="Быстрый выбор">${tabs.map((k,i)=>action('step',tabLabels[i],k,k===step.id)).join('')}</div></div>
 <div class="position${active?'':' custom'}">
 ${btn('prev',icon('ChevronLeft',18),'plain',label('Назад · '+prev.title))}${btn('index','<span>'+two(steps.indexOf(step)+1)+' / '+steps.length+'</span><b>'+esc(step.title)+'</b>','posname',label('Выбрать экран · '+step.title))}
 ${btn('next',icon('ChevronRight',18),'plain',label('Дальше · '+next.title))}</div>`;
}
function card(v){
 const current=step.feature!=null;
 return `<article class="tile" data-ver="${v.id}">
 <div class="tile-name">${fig(v)}<h2>${external(v.id+'/',esc(v.name),'',label('Открыть гид · '+v.name))}</h2>${external(uri(v),'Открыть'+icon('ArrowUpRight',15),'top-open',label('Открыть отдельно · '+v.name+' · '+route(v).label))}${star(v)}</div>
 ${current?`<div class="per-step">${esc(route(v).label)}</div>`:''}
 ${action('zoom',thumb(v)+'<span class="loupe">'+icon('Maximize2',18)+'</span>',v.id,null,'tile-image',label('Увеличить · '+v.name+' · '+route(v).label))}
 <div class="tile-foot">${tab(v)}${action('play',icon('MousePointer2',18),v.id,null,'enter',label('Попробовать здесь · '+v.name))}</div>
 </article>`;
}
function picker(v,side){
 return `<label class="version-picker">${fig(v)}
 <select data-side="${side}" aria-label="${side==='left'?'Первый гид':'Второй гид'}">${versions.map(x=>`<option value="${x.id}" ${x===v?'selected':''}>${esc(x.name)}</option>`).join('')}</select>${icon('ChevronDown',18)}</label>`;
}
function live(v,side){
 const uriOf=uri(v,step,true);
 return `<article class="live-tile" data-side="${side}">
 <div class="live-header">${picker(v,side)}${star(v)}${btn('reset',icon('RotateCcw',17),'plain',val(side)+' '+label('Начать пример заново · '+v.name))}
 ${external(uri(v),icon('ArrowUpRight',20),'exit',label('Открыть отдельно · '+v.name))}</div>
 ${step.feature==null?'':`<p class="per-step">${esc(route(v).label)}</p>`}
 <div class="canvas">
  <iframe title="${esc(v.name+' · '+route(v).label)}" width="${width()}" height="${width()===390?844:960}" src="${esc(uriOf)}" allow="clipboard-write" referrerpolicy="no-referrer"></iframe>
 </div>
 <div class="tile-foot">${tab(v)}${external(v.id+'/','С начала '+icon('ArrowUpRight',17),'go-home',label('Открыть свой гид с начала · '+v.name))}</div>
 </article>`;
}
function strip(){
 return `<nav class="film-strip" aria-label="Перейти к гиду">${versions.map(v=>action('scroll',thumb(v)+'<span>'+v.id+'</span>',v.id,v===state.left)).join('')}</nav>`;
}
function resize(){
 if(state.mode==='all')return;
 const windows=el('.windows',stage);
 if(!windows)return;
 const boxes=els('.canvas',windows).filter(box=>box.clientWidth);
 if(!boxes.length)return;
 const native=width()===390?844:960;
 // In the expanded view keep both phones at exactly the same scale, independent
 // of their captions. Only the phone on a narrow device may use a shorter screen.
 const top=Math.max(...boxes.map(box=>box.getBoundingClientRect().top+scrollY));
 const room=Math.max(230,innerHeight-top-12-(parseInt(getComputedStyle(document.body).paddingBottom)||0));
 const flexible=mobile.matches&&width()===390;
 const limit=state.fit&&!flexible?Math.floor(room*width()/native):width();
 const maxWidth=Math.min(width(),Math.max(limit,width()===390?265:680))+'px';
 if(windows.style.getPropertyValue('--limit')!==maxWidth)windows.style.setProperty('--limit',maxWidth);
 for(const canvas of boxes){
  const frame=el('iframe',canvas);
  const factor=canvas.clientWidth/width();
  const h=state.fit&&flexible?Math.max(455,Math.min(native,Math.floor(room/factor))):native;
  if(Number(frame.height)!==h)frame.height=h;
  const height=state.fit?Math.floor(h*factor)+'px':'';
  if(canvas.style.height!==height)canvas.style.height=height;
  frame.style.transform='scale('+factor+')';
 }
}
let fitFrame;
function nextResize(){
 if(!fitFrame)fitFrame=requestAnimationFrame(()=>{fitFrame=null;resize()});
}
function focusBar(){
 const toggle=el('[data-act=fit]',stage);
 document.body.classList.toggle('studio-focus',state.fit);
 if(!toggle)return;
 toggle.setAttribute('aria-pressed',String(state.fit));
 toggle.innerHTML=icon(state.fit?'Minimize2':'Maximize2',17)+(state.fit?'Свернуть':'Развернуть');
}
function toggleFit(){
 state.fit=!state.fit;
 focusBar();remember();resize();
 if(state.fit)scrollTo({top:0,behavior:'instant'});
 else stage.scrollIntoView({block:'start',behavior:'instant'});
 el('[data-act=fit]',stage).focus({preventScroll:true});
 nextResize();
}
function activeTab(v){
 for(const b of els('.film-strip button',stage))b.setAttribute('aria-pressed',String(b.dataset.val===v.id));
}
function activeSide(){
 stage.dataset.active=activeBox;
 for(const b of els('.pair-switch button',stage))b.setAttribute('aria-pressed',String(b.dataset.val===activeBox));
 nextResize();
}
function renderStage(){
 screenFit?.disconnect();
 stage.dataset.mode=state.mode;
 if(state.mode==='all')state.fit=false;
 document.body.classList.toggle('studio-focus',state.fit);
 stage.dataset.width=width();stage.dataset.active=activeBox;
 stage.classList.toggle('mono',state.mono&&state.mode==='all');
 if(state.mode==='all'){
  stage.innerHTML=strip()+`<div class="rack">${versions.map(card).join('')}</div>`;
  const rack=el('.rack',stage);let ticking=false;
  if(mobile.matches)rack.scrollLeft=el('[data-ver="'+state.left.id+'"]',rack).offsetLeft;
  rack.addEventListener('scroll',()=>{
   if(!mobile.matches||ticking)return;ticking=true;
   requestAnimationFrame(()=>{
    ticking=false;
    const nearest=els('.tile',rack).sort((a,b)=>Math.abs(a.offsetLeft-rack.scrollLeft)-Math.abs(b.offsetLeft-rack.scrollLeft))[0];
    if(nearest&&rack.isConnected){const v=id(versions,nearest.dataset.ver);activeTab(v);state.left=v;if(state.right===v)state.right=offset(versions,v,1);remember()}
   });
  },{passive:true});
 }else{
  const pair=state.mode==='pair';
  stage.innerHTML=`<h1 class="focus-heading sr">${esc(step.title)} · Сравнение гидов</h1><div class="demo"><span>${icon('MousePointer2',17)} Пример до смены экрана</span>
  <div class="on-stage">${btn('prev',icon('ChevronLeft',19),'plain',label('Предыдущий экран'))}${btn('index',esc(step.title),'plain',label('Выбрать экран · '+step.title))}${btn('next',icon('ChevronRight',19),'plain',label('Следующий экран'))}</div>
  <div class="demo-actions">${btn('restart',icon('RefreshCw',16)+'Сначала','plain',label('Заново открыть этот шаг'))}${btn('fit','','plain expand')}</div></div>
  ${pair?`<div class="pair-switch" role="group" aria-label="Какой гид показать">${['left','right'].map(k=>action('side',fig(state[k])+esc(state[k].short),k,k===activeBox)).join('')}</div>`:''}
  <div class="windows">${live(state.left,'left')}${pair?live(state.right,'right'):''}</div>`;
  focusBar();screenFit=new ResizeObserver(nextResize);
  els('.canvas',stage).forEach(n=>screenFit.observe(n));resize();
 }
 el('#footline').innerHTML=`<p>${state.mode==='all'?icon('Maximize2',16)+' Нажми на снимок, чтобы увеличить.':icon('Info',16)+' Для своих закладок открой гид отдельно.'} ${width()} × ${width()===390?844:960}</p><div>${state.mode==='all'?action('mono','<i></i> Ч/б','',state.mono,'mono-btn',label('Чёрно-белый режим')):''}${btn('copy',icon('Link',17)+'Ссылка на сравнение','plain')}</div>`;
}
function footer(){
 el('#guides').innerHTML=`<h2>Попробовать в деле</h2>
 <p>Открой любой гид отдельно. Закладки, цитаты и планы хранятся в каждой версии независимо.</p>
 <div class="directory">${versions.map(v=>`<article class="v-row" data-v="${v.id}">
 ${fig(v)}<div><h3>${external(v.id+'/',esc(v.name)+icon('ArrowUpRight',20))}</h3><p>${esc(v.body)}</p></div>
 <div class="v-paths">${v.features.map(([label,route,ex],i)=>external(uri(v,id(steps,['focus','second','third'][i])),label+icon('ArrowUpRight',15))).join('')}</div>
 ${external(v.id+'/','Открыть гид'+icon('ArrowUpRight',18),'wide-button')}</article>`).join('')}</div>`;
}
function render(focus=''){
 document.title=step.title+' · Пять версий Amazing EKB';
 display();consoleRow();renderStage();remember();
 if(focus){
  const target=state.fit?el('.on-stage [data-act=index]'):el(focus);
  (target?.offsetWidth?target:el('.chooser'))?.focus({preventScroll:true});
 }
}

function panel(kind,body,label,focus=''){
 modeSheet=kind;
 if(!dialog.open)opener=document.activeElement;
 dialog.className='panel '+kind;
 dialog.innerHTML=`<div class="cap"><h2 id="panel-title">${label}</h2>${btn('close',icon('X',21),'plain',labelText('Закрыть'))}</div>`+body;
 if(!dialog.open)dialog.showModal();
 if(focus)el(focus,dialog)?.focus({preventScroll:true});
}
const labelText=label;
function close(){
 if(!dialog.open)return;
 dialog.close();modeSheet='';
 if(opener?.isConnected)opener.focus({preventScroll:true});
}
function index(){
 panel('directory-index',`<div class="sheet-pad">
 <label class="find">${icon('Search',18)}<input type="search" id="filter" placeholder="Найти экран" aria-label="Найти экран" autocomplete="off">${btn('empty-filter',icon('X',18),'plain','hidden '+label('Очистить поле'))}</label>
 <div class="groups">${groups.map(g=>`<section data-group="${g.id}"><h3>${g.title}</h3><p>${g.help}</p>
 <div>${steps.filter(s=>s.group===g.id).map(s=>action('step','<span>'+two(steps.indexOf(s)+1)+'</span>'+esc(s.title)+(s===step?icon('Check',17):versions.some(v=>marked(v,s))?icon('Star',15):''),s.id,s===step)).join('')}</div></section>`).join('')}</div>
 <p id="no-results" role="status" hidden>Такого экрана нет. Попробуй «обзор», «план» или «цитата».</p></div>`,'Все экраны <span>'+steps.length+'</span>',mobile.matches?'[data-act=close]':'#filter');
 el('.sheet-pad',dialog).scrollTop=0;
}
function filter(input){
 const q=norm(input.value),parts=q.split(' ');
 for(const group of els('[data-group]',dialog)){
  const meta=id(groups,group.dataset.group);
  let total=0;
  for(const b of els('[data-act=step]',group)){
   const s=id(steps,b.dataset.val);
   const extra=s.feature!=null?versions.map(v=>v.features[s.feature][0]).join(' '):'';
   const terms=norm(meta.title+' '+two(steps.indexOf(s)+1)+' '+s.title+' '+extra);
   b.hidden=!parts.every(k=>terms.includes(k));if(!b.hidden)total++;
  }
  group.hidden=total===0;
 }
 el('#no-results').hidden=!!el('[data-act=step]:not([hidden])',dialog);
 el('[data-act=empty-filter]').hidden=!input.value;
 el('.sheet-pad',dialog).scrollTop=0;
}
function zoom(v,keep=false){
 selected=v;
 const body=`<div class="zoom-area"><div class="large"><div class="scrollbox">${thumb(v)}</div>
 ${btn('magnify',icon('ZoomIn',20),'magnifier',label('Рассмотреть в исходном размере')+' aria-pressed="false"')}</div>
 <div class="zoom-rail"><h3>${fig(v)}${esc(v.name)}</h3>
 <p>${esc(route(v).label)}</p>
 <div class="zoom-turn">
 ${btn('back-v',icon('ArrowLeft',20),'plain',label('Предыдущий гид'))}
 <div class="reel">${versions.map(a=>action('zoom',thumb(a),a.id,v===a,'',label(a.name))).join('')}</div>
 ${btn('next-v',icon('ArrowRight',20),'plain',label('Следующий гид'))}</div>
 <div class="zoom-actions">${action('play','Попробовать здесь'+icon('MousePointer2',18),v.id,null,'wide-button')}${star(v)}</div>
 ${tab(v)}<p class="tip">Листай стрелками на клавиатуре или свайпом по снимку.</p>
 </div></div>`;
 const prior=keep?document.activeElement?.dataset.act:null;
 panel('viewer',body,esc(step.title),prior==='next-v'||prior==='back-v'?'[data-act='+prior+']':'[data-act=close]');
 dialog.dataset.width=state.w;
 dialog.classList.toggle('grey',state.mono);
 gestures(el('.scrollbox',dialog),d=>{
  if(!dialog.classList.contains('big'))zoom(offset(versions,selected,d),true);
 });
}
function openNotes(scroll=0){
 const body=`<div class="sheet-pad"><p class="explain">Звезда отмечает конкретный экран. Здесь можно записать, что стоит перенести в будущий гид. Всё хранится только в этом браузере.</p>
 <div class="records">${versions.map(v=>{
 const all=steps.filter(s=>marked(v,s));
 return `<section class="record">
 <h3>${fig(v)}${v.name}</h3>
 <div class="tags">${all.map(s=>`<div>${action('see-mark',esc(route(v,s).label),v.id,null,'','data-for="'+s.id+'"')+action('mark',icon('X',16),v.id,null,'','data-for="'+s.id+'" '+label('Снять отметку · '+s.title))}</div>`).join('')}</div>
 <label><span class="sr">Мои заметки · ${v.name}</span><textarea maxlength="1600" rows="2" data-ver="${v.id}" placeholder="Что хочется сохранить?">${esc(notes[v.id]||'')}</textarea></label></section>`;
 }).join('')}</div>
 <div class="note-actions">${btn('copy-notes',icon('Copy',17)+'Скопировать заметки','wide-button')+btn('reset-notes',icon('Eraser',18)+'Очистить','plain')}</div><p id="note-result" role="status"></p></div>`;
 panel('notebook',body,'Мои отметки <span>'+countMarks()+'</span>');
 el('.sheet-pad',dialog).scrollTop=scroll;
}
function plainText(){
 return 'Amazing EKB · Сравнение пяти гидов\n\n'+versions.map(v=>{
  const bits=steps.filter(s=>marked(v,s)).map(s=>'★ '+route(v,s).label+' — '+new URL(uri(v,s),location.href).href);
  if(notes[v.id])bits.push(notes[v.id]);
  return [v.id+' · '+v.name,...bits].join('\n');
 }).join('\n\n');
}
function updateMarks(){
 for(const b of els('.star')){
  const v=id(versions,b.dataset.val),s=id(steps,b.dataset.for);
  const on=marked(v,s);b.setAttribute('aria-pressed',String(on));
  b.title=(on?'Снять отметку':'Отметить экран')+' · '+v.name+' · '+route(v,s).label;
  b.setAttribute('aria-label',b.title);
 }
}
function selectVersion(v,side){
 const other=side==='left'?'right':'left';
 const swapped=v===state[other];
 if(swapped)state[other]=state[side];
 state[side]=v;activeBox=side;
 const slots=els('.live-tile',stage);
 for(const n of slots){
  const k=n.dataset.side;
  if(k===side||swapped)n.outerHTML=live(state[k],k);
 }
 if(el('.pair-switch',stage))for(const k of ['left','right']){
  el('.pair-switch [data-val='+k+']',stage).innerHTML=fig(state[k])+esc(state[k].short);
 }
 screenFit?.disconnect();els('.canvas',stage).forEach(n=>screenFit.observe(n));
 activeSide();resize();remember();
 el('select[data-side='+side+']',stage)?.focus({preventScroll:true});
}
function startStep(s,focus){
 close();step=s;render(focus||'[data-act=index]');
 if(state.fit)scrollTo({top:0,behavior:'instant'});
 else if(el('#console').getBoundingClientRect().top<0)el('#console').scrollIntoView({block:'start',behavior:'instant'});
}
function launchInside(v){
 close();state.mode='solo';state.left=v;if(state.right===v)state.right=offset(versions,v,1);
 activeBox='left';render();el('#console').scrollIntoView({block:'start',behavior:'instant'});
}
async function click(b){
 const {act,val:v,for:s}=b.dataset;
 const ver=id(versions,v);
 if(act==='index')index();
 if(act==='empty-filter'){const f=el('#filter');f.value='';filter(f);f.focus()}
 if(act==='close')close();
 if(act==='notes')openNotes();
 if(act==='mark'){
  const k=s+'.'+v,i=marks.indexOf(k);if(i<0)marks.push(k);else marks.splice(i,1);
  persist();updateMarks();
  if(modeSheet==='notebook'){openNotes(el('.sheet-pad',dialog).scrollTop);el('textarea[data-ver="'+v+'"]',dialog)?.focus({preventScroll:true})}
 }
 if(act==='see-mark'){step=id(steps,s);close();state.mode='all';state.left=ver;render();zoom(ver)}
 if(act==='reset-notes'){
  const n=el('#note-result');n.innerHTML='Убрать звёздочки и записи для всех версий? '+btn('clear-ok','Очистить','plain')+btn('clear-cancel','Оставить','plain');el('[data-act=clear-cancel]',n).focus();
 }
 if(act==='clear-cancel'){el('#note-result').replaceChildren();el('[data-act=reset-notes]',dialog).focus({preventScroll:true})}
 if(act==='clear-ok'){
  undo={marks:[...marks],notes:{...notes}};marks.length=0;for(const v of versions)delete notes[v.id];
  persist();updateMarks();openNotes();el('#note-result').innerHTML='Отметки убраны. '+btn('undo-notes','Вернуть','plain');el('#note-result').scrollIntoView({block:'nearest'});
 }
 if(act==='undo-notes'&&undo){
  marks.splice(0,marks.length,...undo.marks);Object.assign(notes,undo.notes);undo=null;
  persist();updateMarks();openNotes();
 }
 if(act==='copy-notes'){
  const body=plainText(),ok=await copy(body),n=el('#note-result');
  if(n)n.innerHTML=ok?'Заметки скопированы.':'<textarea aria-label="Скопируй заметки вручную" readonly>'+esc(body)+'</textarea>';
 }
 if(act==='copy'){
  const url=new URL(path(),location.origin).href;
  if(await copy(url))toast('Ссылка скопирована');
  else panel('copy-panel','<div class="sheet-pad"><label>Скопируй адрес вручную<input readonly value="'+esc(url)+'"></label></div>','Ссылка на сравнение','input');
 }
 if(act==='fit')toggleFit();
 if(act==='mode'&&state.mode!==v){state.mode=v;activeBox='left';render('[data-act=mode][aria-pressed=true]')}
 if(act==='device'&&state.w!==Number(v)){state.w=Number(v);render('[data-act=device][aria-pressed=true]')}
 if(act==='mono'){
  state.mono=!state.mono;stage.classList.toggle('mono',state.mono);b.setAttribute('aria-pressed',String(state.mono));remember();
 }
 if(act==='step'){
  if(step.id!==v)startStep(id(steps,v),mobile.matches?'.chooser':'.quick [aria-pressed=true]');
  else close();
  if(b.classList.contains('direct-task'))el('#console').scrollIntoView({block:'start',behavior:'instant'});
 }
 if(act==='next'||act==='prev')startStep(offset(steps,step,act==='next'?1:-1),'[data-act='+act+']');
 if(act==='zoom')zoom(ver,dialog.open);
 if(act==='next-v'||act==='back-v')zoom(offset(versions,selected,act==='next-v'?1:-1),true);
 if(act==='magnify'){
  const big=dialog.classList.toggle('big');
  b.innerHTML=icon(big?'ZoomOut':'ZoomIn',19);b.title=big?'Вписать в окно':'Рассмотреть в исходном размере';b.setAttribute('aria-pressed',big);b.setAttribute('aria-label',b.title);
 }
 if(act==='play')launchInside(ver);
 if(act==='side'){activeBox=v;activeSide();remember()}
 if(act==='restart')renderStage();
 if(act==='reset'){
  const frame=el('article[data-side='+v+'] iframe');
  frame.replaceWith(frame.cloneNode(false));resize();
 }
 if(act==='scroll'){
  const rack=el('.rack'),target=el('[data-ver="'+v+'"]',rack);
  rack.scrollTo({left:target.offsetLeft,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  activeTab(ver);
 }
}
function bind(){
 window.addEventListener('resize',nextResize,{passive:true});
 document.fonts.ready.then(nextResize);
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-act]');if(b)click(b);
  if(e.target===dialog){
   const {left,right,top,bottom}=dialog.getBoundingClientRect();
   if(e.clientX<left||e.clientX>right||e.clientY<top||e.clientY>bottom)close();
  }
 });
 dialog.addEventListener('cancel',e=>{e.preventDefault();close()});
 document.addEventListener('input',e=>{
  if(e.target.id==='filter')filter(e.target);
  if(e.target.matches('textarea[data-ver]')){notes[e.target.dataset.ver]=e.target.value;persist()}
 });
 stage.addEventListener('change',e=>{
  if(e.target.matches('select[data-side]'))selectVersion(id(versions,e.target.value),e.target.dataset.side);
 });
 mobile.addEventListener('change',()=>{
  activeSide();if(mobile.matches&&state.mode==='all'){
   const rack=el('.rack');rack.scrollLeft=el('[data-ver="'+state.left.id+'"]',rack).offsetLeft;
  }
 });
 document.addEventListener('keydown',e=>{
  if(state.fit&&!dialog.open&&e.key==='Escape'&&!e.target.matches('select')){e.preventDefault();toggleFit();return}
  if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.target.matches('input,textarea,select'))return;
  const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;
  if(!d)return;
  if(dialog.open&&modeSheet==='viewer'&&!dialog.classList.contains('big')){e.preventDefault();zoom(offset(versions,selected,d),true)}
  else if(!dialog.open&&state.mode==='all'){e.preventDefault();startStep(offset(steps,step,d))}
 });
}
async function main(){
 const r=await fetch('./steps.json');if(!r.ok)throw Error('steps');
 ({versions,groups,steps}=await r.json());
 parse();bind();render();footer();
 el('#notes').innerHTML=icon('Star',18)+'<span>Отметки</span><b>'+countMarks()+'</b>';
 el('#notes').setAttribute('aria-label','Мои отметки · '+countMarks());
}
main().catch(err=>{
 stage.innerHTML='<h2>Не удалось открыть сравнение</h2><p>Запусти локальный сервер Amazing EKB и обнови страницу.</p>';console.error(err);
});
