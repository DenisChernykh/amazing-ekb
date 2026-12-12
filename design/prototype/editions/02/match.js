import {el,els,link,btn,label,icon,place,places,esc,date,hrefFor,two,count,nums,pubCount,toast,locationOf,search,listFrom} from '../../assets/core.js';
import {lib,flush,invitation} from '../../final/state.js';
import {textLink,primary,placeImage,placeURL,saveButton,empty} from '../../final/ui.js';
import {getQuery,patchLink} from '../../final/library.js';
import {topics,topic,points,evidence,facts,comparisonRows,suitable,presets,topicKeys} from './evidence.js';

const valid=slug=>typeof slug==='string'&&Object.hasOwn(place,slug);
export const shortlist=()=>Array.isArray(lib.extra.compare)?[...new Set(lib.extra.compare.filter(valid))].slice(0,3):[];
const shared=r=>r.id&&listFrom(r.id,3).filter(valid).length;
const idsFor=r=>shared(r)?listFrom(r.id,3).filter(valid):shortlist();
const comparisonKeys=()=>topicKeys(typeof lib.extra.compareTopics==='string'?lib.extra.compareTopics:'');
const refsFor=r=>r.page==='compare'&&!shared(r)&&!r.params.has('tags')?comparisonKeys():topicKeys(r.params.get('tags'));
// Retain the question that brought the reader here. Only keep the subjects
// present in the remaining places, so unrelated additions don't get labelled.
function rememberComparison(ids,keys){
 lib.extra.compare=ids;
 lib.extra.compareTopics=keys.filter(k=>ids.some(id=>evidence(place[id],k))).join(',');
 flush();
}
const values=ids=>ids.map(s=>place[s]);
const comparePath=(ids,filters=[])=>hrefFor('compare/'+ids.join(','),{tags:filters.join(',')});
const selectedFor=(p,keys)=>points(p,keys)[0]||facts(p)[0];
const baseLink=(p,f)=>f?placeURL(p,f.article,'',f.number):placeURL(p);
const source=f=>'post/'+f.article.id+'?line='+f.number;
const sortedByName=(a,b)=>a.title.localeCompare(b.title,'ru',{numeric:true});
const groupButton=(a,t,other='')=>btn(a,t,'paper-link d-small',other);
const emptyText='Если мы не нашли деталь в тексте Тани, уточни её у самого места. Даты относятся к обзорам.';
function markerContent(active){
 return icon(active?'CheckCheck':'ArrowLeftRight',19);
}
const markerName=(p,active)=>(active?'Убрать из сравнения · ':'Сравнить · ')+p.title;
export function compButton(p,full=false){
 const active=shortlist().includes(p.slug);
 return btn('d-mark',markerContent(active)+(full?`<span>${active?'В сравнении':'Сравнить'}</span>`:''),'d-mark'+(full?' d-mark-full':''),`data-slug="${p.slug}" aria-pressed="${active}" ${label(markerName(p,active))}`);
}
export function updateMarks(){
 const ids=shortlist();
 for(const b of els('.d-my-count'))b.textContent=ids.length?' · '+ids.length:'';
 for(const b of els('.d-mark')){
  const p=place[b.dataset.slug];if(!p)continue;
  const pressed=ids.includes(p.slug);
  if((b.getAttribute('aria-pressed')==='true')===pressed)continue;
  b.setAttribute('aria-pressed',String(pressed));b.title=markerName(p,pressed);b.setAttribute('aria-label',b.title);
  b.innerHTML=markerContent(pressed)+(b.classList.contains('d-mark-full')?`<span>${pressed?'В сравнении':'Сравнить'}</span>`:'');
 }
 for(const b of els('.d-comp-num')){b.hidden=!ids.length;b.textContent=String(ids.length)}
 for(const b of els('.d-inline-board')){b.hidden=ids.length===0;b.querySelector('span').textContent=String(ids.length)}
}
export const compLink=()=>link('compare',`К сравнению <span>${shortlist().length}</span>${icon('ArrowRight',15)}`,'paper-link d-inline-board',shortlist().length?'':'hidden');
export function addMarkers(){
 for(const root of els('.place-card[data-place]')){
  if(!valid(root.dataset.place)||!el('.marker',root)||el('.d-mark',root))continue;
  root.insertAdjacentHTML('beforeend',compButton(place[root.dataset.place]));
 }
}
function pressMarker(s,keys){
 if(!valid(s))return;
 const ids=shortlist();
 if(ids.includes(s)){
  rememberComparison(ids.filter(x=>x!==s),comparisonKeys());
  toast('Убрано из сравнения','d-to-compare','Открыть');
 }else if(ids.length===3){
  toast('Уже выбрано три места','d-replace','Заменить');pending={slug:s,keys};return;
 }else{
  rememberComparison([...ids,s],keys.length?keys:comparisonKeys());
  toast('В сравнении · '+(ids.length+1)+' из 3','d-to-compare','Открыть');
 }
 updateMarks();
}
let pending;
const countLabel=n=>nums(n,'условие','условия','условий');
function ticketOptions(view='pick'){
 return `<div class="d-itineraries">${presets.map(([id,t,tags,slugs,copy],i)=>{
  const ids=slugs.split(','),keys=tags.split(',');
  return link(view==='pick'?hrefFor('pick',{tags}):comparePath(ids,keys),`<div class="d-rail-art">${ids.map(s=>`<span>${placeImage(place[s],'',true,i<2)}</span>`).join('')}</div>
   <div><span class="eyebrow">${view==='pick'?keys.map(k=>topic.get(k)[1]).join(' + '):esc(t)+' · '+count(ids.length)}</span>
   <h3>${esc(copy)}</h3></div>${icon('ArrowRight',22)}`,'d-itin');
 }).join('')}</div>`;
}
export function factLink(f,more=true,context=''){
 return link(source(f),`<span>${esc(f.title)}${more?`<small>${date(f.article.date,true)}</small>`:''}</span>${icon('ArrowUpRight',16)}`,'d-source',label('К абзацу · '+(context?context+' · ':'')+f.title+' · '+date(f.article.date,true)));
}
function traitRows(keys,expanded){
 const active=new Set(keys),visible=expanded?topics:topics.filter(([k],i)=>i<8||active.has(k));
 return `<div class="d-traits">${visible.map(([key,title,glyph])=>{
 const on=active.has(key),total=places.filter(p=>suitable(p,on?keys.filter(k=>k!==key):[...keys,key])).length;
 return btn('d-trait',icon(on?'Check':glyph,18)+`<span>${title}</span><small>${on?'×':total}</small>`,'d-trait',`aria-pressed="${on}" data-code="${key}" ${label((on?'Убрать условие · ':'Добавить условие · ')+title+(on?'':' · '+count(total)))}`);
 }).join('')}</div>`;
}
function details(p,keys){
 const hits=points(p,keys),f=hits[0];
 return `<article class="d-suitable">
  <div class="d-suitable-head">${link(baseLink(p,f),`<span class="d-round-pic">${placeImage(p)}</span>
    <span><h3>${esc(p.title)}</h3><small>${pubCount(p.publicationIds.length)}</small></span>`,'d-match-place')}
   ${compButton(p)}${saveButton(p)}</div>
  <div class="d-results-why">${hits.map(a=>factLink(a)).join('')}</div>
 </article>`;
}
function pickResult(keys,items){
 if(!keys.length)return `<div class="d-match-head"><h2>Готовые сочетания</h2>${icon('ArrowDownRight',23)}</div>${ticketOptions()}`;
 if(!items.length){
  const less=keys.map(k=>({k,rest:keys.filter(x=>x!==k)})).map(v=>({...v,n:places.filter(p=>suitable(p,v.rest)).length})).filter(v=>v.n);
  return `<div class="d-none">${icon('SearchX',30)}<h2>Всё сразу не нашлось</h2><p>В обзорах Тани нет места со всеми этими условиями. ${less.length?'Попробуй убрать одно.':'Оставь только самое важное.'}</p>
   ${less.map(({k,n})=>groupButton('d-trait',icon('Minus',17)+' Без «'+topic.get(k)[1]+'» · '+count(n),`data-code="${k}"`)).join('')}
   ${btn('d-reset','Сбросить условия','secondary')}</div>`;
 }
 const first=items.slice(0,3).map(p=>p.slug);
 return `<div class="d-match-head"><h2>${count(items.length)}</h2>
  ${first.length>1?textLink(comparePath(first,keys),items.length>3?'Сравнить первые три':'Сравнить места','ArrowLeftRight'):textLink(invitation(first,[selectedFor(items[0],keys).key],true),'Позвать сюда','UsersRound')}</div>
  <p class="d-source-note">Дата рядом с каждой деталью ведёт к абзацу Тани.</p>
  ${items.map(p=>details(p,keys)).join('')}`;
}
export function pick(r){
 const keys=refsFor(r),expanded=r.params.get('all')==='1';
 const hiddenCount=topics.slice(8).filter(([key])=>!keys.includes(key)).length;
 const items=places.filter(p=>suitable(p,keys)).sort(sortedByName);
 return `<div class="d-match" id="d-picker">
 <section class="d-pick-aside"><div class="eyebrow">По обзорам Тани</div><h1>Что важно?</h1>
 <p>Выбери одно или несколько условий. Найдём места, где Таня упоминала все эти детали.</p>
 ${traitRows(keys,expanded)}
 <div class="d-filter-end">${hiddenCount?groupButton('d-more',expanded?'Меньше условий '+icon('ChevronUp',16):'Ещё '+countLabel(hiddenCount)+' '+icon('ChevronDown',16),`aria-expanded="${expanded}"`):''}${keys.length?groupButton('d-reset','Сбросить '+icon('X',15)):''}</div>
 <div class="d-end-actions">${keys.length?btn('d-jump',items.length?'Смотреть '+count(items.length)+' '+icon('ArrowDown',18):'Как изменить выбор '+icon('ArrowDown',18),'primary d-show'):''}
 ${compLink()}</div>
 </section>
 <section id="d-matches" tabindex="-1"><span class="sr" role="status">${keys.length?count(items.length):'Предложенные сочетания'}</span>${pickResult(keys,items)}</section></div>`;
}
function searchNames(r){
 const q=getQuery(r).trim(),ids=idsFor(r);
 const pool=places.filter(p=>!ids.includes(p.slug)),wanted=new Set(ids.flatMap(s=>place[s].categorySlugs));
 if(!q)pool.sort((a,b)=>Number(lib.saved.includes(b.slug))-Number(lib.saved.includes(a.slug))||Number(b.categorySlugs.some(k=>wanted.has(k)))-Number(a.categorySlugs.some(k=>wanted.has(k))));
 const found=search(q,pool);
 return `<div class="d-candidate-info" role="status">${q?'Нашлось · '+count(found.length):ids.length?'Можно добавить · '+count(found.length):'Все '+count(found.length)}</div>
  <div class="d-candidates">${found.map(({p},i)=>btn('d-add',`<span class="d-round-pic">${placeImage(p,'',true,i<4)}</span>
  <span>${esc(p.title)}<small>${esc(p.description)}</small></span>${icon('Plus',21)}`,'d-option',`data-slug="${p.slug}" ${label('Добавить к сравнению · '+p.title)}`)).join('')}</div>
  ${found.length?'':empty('Нет новых совпадений','Попробуй другое название или деталь из обзора.',btn('d-reset-name','Очистить поиск','secondary'),'SearchX')}`;
}
function arrange(r,ids){
 const swap=r.params.get('swap'),replace=ids.includes(swap);
 return `<section id="d-arrange"><div class="d-choice-top">
  <h2>${replace?'Вместо «'+esc(place[swap].title)+'»':'Выбери место'}</h2>
  ${ids.length?groupButton('d-close-add',icon('X',16)+' Закрыть'):''}</div>
  <div class="input-row">${icon('Search',20)}<input id="d-names" type="search" value="${esc(getQuery(r))}" maxlength="96" autocomplete="off" placeholder="Место или деталь из обзора" aria-label="Место или деталь из обзора">${btn('d-reset-name',icon('X',18),'mini',label('Очистить поиск')+(getQuery(r)?'':' hidden'))}</div>
  <div id="d-options">${searchNames(r)}</div></section>`;
}
function columnHeader(p,i){
 return `<article class="d-spot-head">${link('place/'+p.slug,`<div class="d-board-photo">${placeImage(p,'',false,true)}<b>${two(i+1)}</b></div>`,'',label('О месте · '+p.title))}
 <div>${groupButton('d-change',icon('ArrowLeftRight',16)+'<span>Заменить</span>',`data-slug="${p.slug}" ${label('Заменить · '+p.title)}`)}
 ${btn('d-remove',icon('X',18),'mini',`data-slug="${p.slug}" ${label('Убрать из сравнения · '+p.title)}`)}</div></article>`;
}
function compareRow(title,cells,key='',picked=false,action=''){
 return `<div class="d-feature"><div class="d-cross-title">${key?icon(topic.get(key)[2],17):''}${title}${picked?icon('Check',17):''}${action}</div>
 <div class="d-columns">${cells.map(s=>`<div>${s}</div>`).join('')}</div></div>`;
}
// A recipient can compare within the invitation. Every jump stays anchored
// to its original option, without touching the recipient's private selection.
function station(p,i,guest){
 const title=`<b>${two(i+1)}</b><span>${esc(p.title)}</span>`;
 return guest?btn('d-stop',title+icon('ArrowDown',15),'',`data-i="${i}" ${label('К варианту · '+p.title)}`):link('place/'+p.slug,title);
}
export function board(r,ids){
 const guest=r.page==='invite';
 const keys=refsFor(r),items=values(ids),sections=comparisonRows(items,keys);
 const sharedOnly=items.length>1&&r.params.get('view')==='same';
 const filtered=sections.filter(t=>!sharedOnly||t.proof.every(Boolean)).sort((a,b)=>
  Number(keys.includes(b.k))-Number(keys.includes(a.k))||b.proof.filter(Boolean).length-a.proof.filter(Boolean).length);
 const cells=filtered.map(({k,labels,proof})=>{
  const name=labels.map(key=>topic.get(key)[1]).join(' + ');
  const action=!guest&&ids.length>1&&proof.every(Boolean)?
   link(invitation(ids,proof.map(f=>f.key),true),icon('UsersRound',16)+'Позвать с цитатами','d-from-row',label('Позвать друзей с цитатами · '+name)):'';
  return compareRow(name,proof.map((a,i)=>a?factLink(a,true,items[i].title+' · '+name):'<span class="d-unsure">Нет отметки</span>'),k,keys.includes(k),action);
 }).join('');
 const rows=items.map(p=>facts(p)[0]?factLink(facts(p)[0]):link('post/'+p.publicationIds[0],esc(p.description)+' '+icon('ArrowUpRight',15),'d-source'));
 const heading=items.length>1?`<div class="d-check-mode">${btn('d-view','Все детали','',`aria-pressed="${!sharedOnly}" data-mode="all"`)+btn('d-view','Только общее','',`aria-pressed="${sharedOnly}" data-mode="same"`)}</div>`:'';
 const sources=items.map(p=>link(baseLink(p,selectedFor(p,keys)),pubCount(p.publicationIds.length)+icon('ArrowRight',17),'d-source'));
 const intro=!sharedOnly&&(!sections.length||items.some(p=>!sections.some(t=>evidence(p,t.k))))?compareRow('Из обзора',rows):'';
 return `<div id="d-board" style="--cols:${ids.length}">${heading}
  ${guest?'':`<div class="d-columns d-snapshots">${items.map((p,i)=>columnHeader(p,i)).join('')}</div>`}
  <div class="d-columns d-stations">${items.map((p,i)=>station(p,i,guest)).join('')}</div>
  ${intro+cells}${sharedOnly&&!cells?`<div class="d-no-common"><p>В этих обзорах нет общих отметок.</p>${groupButton('d-view','Показать все детали','data-mode="all"')}</div>`:''}
  ${sharedOnly?'':compareRow('Публикации Тани',sources)}
  <p class="d-source-note">${emptyText}</p></div>`;
}
function invitationLink(ids,keys){
 const refs=values(ids).map(p=>selectedFor(p,keys)?.key).filter(Boolean);
 return primary(invitation(ids,refs,true),'Позвать друзей','UsersRound');
}
export function compare(r){
 const ids=idsFor(r),keys=refsFor(r),adder=!ids.length||r.params.get('add')==='1'&&ids.length<3||ids.includes(r.params.get('swap'));
 const specific=shared(r)&&(ids.join(',')!==shortlist().join(',')||keys.join(',')!==comparisonKeys().join(','));
 const add=ids.length<3?groupButton('d-change',icon('Plus',19)+'Добавить место'):'';
 const pendingPlace=r.params.get('instead'),full=ids.length===3&&valid(pendingPlace)&&!ids.includes(pendingPlace);
 const options=full?`<section class="d-swap"><h2>Что заменить на «${esc(place[pendingPlace].title)}»?</h2>${values(ids).map(p=>groupButton('d-swap',esc(p.title)+icon('ArrowLeftRight',17),`data-slug="${p.slug}"`)).join('')}${groupButton('d-close-add','Отмена')}</section>`:'';
 return `<div class="d-match d-compare">
 <aside class="d-pick-aside">
 <div class="eyebrow">${specific?'Набор мест':'Мой выбор'} · ${ids.length} из 3</div>
 <h1>Сравнение</h1><p>${!ids.length?'Выбери до трёх мест или открой готовое сравнение.':ids.length===1?'Добавь ещё одно место, чтобы увидеть отличия.':'Нажми на деталь, чтобы прочитать слова Тани.'}</p>
 ${ids.length?`<div class="d-match-acts">${invitationLink(ids,keys)}${add}</div>`:''}
 ${specific?`<div class="d-keep">${groupButton('d-adopt',icon('BookmarkPlus',17)+(shortlist().length?'Заменить моё сравнение':'Оставить в сравнении'))}${shortlist().length?textLink('compare','К моему сравнению'):''}</div>`:''}
 ${pickShortcut()}
 ${!ids.length?`<section class="d-bundles"><h2>С чего начать</h2>${ticketOptions('compare')}</section>`:''}
 </aside>
 <section class="d-match-board" tabindex="-1">${options}${adder?arrange(r,ids):ids.length?board(r,ids):''}</section>
 </div>`;
}
function pickShortcut(){return textLink('pick','Подобрать по условиям','ListChecks','d-quick')}
function moveTo(target,focus=true){
 const t=el(target);
 if(!t)return;
 if(focus)t.focus({preventScroll:true});
 t.scrollIntoView({block:'start',behavior:'instant'});
}
export function choiceInput(node,ctx){
 if(node.id!=='d-names')return false;
 const r=locationOf();
 ctx.route.textEntry(patchLink(r,{q:node.value}));
 el('#d-arrange .input-row button').hidden=!node.value;
 el('#d-options').innerHTML=searchNames(locationOf());
 return true;
}
export function choiceAction(a,b,ctx){
 const r=locationOf(),s=b.dataset.slug,k=b.dataset.code,keys=refsFor(r);
 if(a==='d-mark'){pressMarker(s,r.page==='pick'?keys:[]);return true}
 if(a==='d-to-compare'){ctx.route.go('compare');return true}
 if(a==='d-replace'&&valid(pending?.slug)){
  ctx.route.go(hrefFor('compare',{instead:pending.slug,tags:pending.keys.join(',')}));pending=null;return true;
 }
 if(r.page==='pick'){
  if(a==='d-jump'){moveTo('#d-matches');return true}
  if(!['d-trait','d-reset','d-more'].includes(a))return false;
  const next=a==='d-reset'?[]:a==='d-more'?keys:keys.includes(k)?keys.filter(x=>x!==k):topic.has(k)?[...keys,k]:keys;
  const expanded=r.params.get('all')==='1';
  ctx.route.update(hrefFor('pick',{tags:next.join(','),all:(a==='d-more'?!expanded:expanded)?'1':''}));
  ctx.refresh(a==='d-more'?'[data-act=d-more]':k?'[data-code="'+k+'"]':'.d-trait');
  if(a==='d-reset'||b.closest('.d-none'))moveTo('#d-picker',false);
  return true;
 }
 if(r.page==='invite'&&a==='d-matrix'){
  const open=b.getAttribute('aria-expanded')!=='true';
  ctx.route.update(patchLink(r,{matrix:open?'1':'',view:''}));
  ctx.refresh('[data-act=d-matrix]');
  if(open)moveTo('.d-stopbar',false);
  return true;
 }
 if(r.page==='invite'&&a==='d-view'){
  ctx.route.update(patchLink(r,{view:b.dataset.mode==='same'?'same':''}));
  ctx.refresh('[data-mode="'+b.dataset.mode+'"]');return true;
 }
 if(r.page!=='compare')return false;
 const ids=idsFor(r);
 const update=(patch,target)=>{
  ctx.route.update(patchLink(r,patch));ctx.refresh();
  if(target)moveTo(target);
 };
 if(a==='d-reset-name'){
  const field=el('#d-names');field.value='';choiceInput(field,ctx);field.focus();return true;
 }
 if(a==='d-view'){
  update({view:b.dataset.mode==='same'?'same':''});
  el('[data-mode="'+b.dataset.mode+'"]')?.focus({preventScroll:true});return true;
 }
 if(a==='d-close-add'){update({swap:'',add:'',q:'',instead:''},'.d-match-board');return true}
 if(a==='d-change'){
  update({swap:s||'',add:s?'':'1',q:'',instead:''},'#d-arrange');
  el('#d-names').focus({preventScroll:true});return true;
 }
 const finish=(next,keep=false)=>{
  const clean=[...new Set(next.filter(valid))].slice(0,3);
  const temporary=shared(r)&&!keep&&clean.length;
  if(!temporary)rememberComparison(clean,keys);
  ctx.route.update(hrefFor(temporary?'compare/'+clean.join(','):'compare',{tags:temporary?keys.join(','):''}));
  ctx.refresh();
  window.scrollTo({top:0,behavior:'instant'});el('#content').focus({preventScroll:true});
 };
 if(a==='d-add'||a==='d-swap'){
  const old=a==='d-swap'?s:r.params.get('swap');
  const target=a==='d-swap'?r.params.get('instead'):s;
  if(valid(target))finish(ids.includes(old)?ids.map(x=>x===old?target:x):[...ids,target]);
  return true;
 }
 if(a==='d-remove'){
  if(shared(r)&&ids.length===1){ctx.route.go('compare');return true}
  finish(ids.filter(x=>x!==s));return true;
 }
 if(a==='d-adopt'){finish(ids,true);toast('Сравнение сохранено');return true}
 return false;
}
