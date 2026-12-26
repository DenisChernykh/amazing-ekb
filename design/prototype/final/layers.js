import {btn,date,el,els,label,esc,icon,locationOf,photo,place,post,places,setBy,search,distinct,listFrom,count,nums,type,two,copy,link,toast,dismissToast,gestures} from '../assets/core.js';
import {small,control,placeImage,empty,placeURL} from './ui.js';
import {lib,list,inLists,addList,toggle,objects,publicLink,invitation,invitationText,formatInvite,propose,parseRef,pinpoint,temporary,flush} from './state.js';
import {entries,sortOptions,patchLink,getQuery,popFilters,candidates,cleanSort} from './library.js';
import {album,mediaOf,lines,paragraphLink} from './reader.js';
import {selectText,expandQuote,foldQuote,displayQuotes,withQuote,adoptPlan} from './quotations.js';
import {readingOptions,previewType,applyType} from './reading.js';
import {hostBack} from './telegram.js';

const sheet=el('#sheet');
const drafts=new Map();
let removedNote;
function memoState(){
 const field=el('#memo',sheet),v=field.value,old=lib.notes[current.slug]||'';
 const changed=v!==old;
 if(changed)drafts.set(current.slug,v);else drafts.delete(current.slug);
 el('#sheet-title').textContent=changed?'Черновик заметки':'Моя заметка';
 el('[data-act=cancel-edit]',sheet).hidden=!changed;
 el('[data-act=erase-note]',sheet).hidden=changed||!old;
 el('button[type=submit]',sheet).disabled=!v.trim();
}
function deleteNote(){
 const {slug}=current;
 if(drafts.has(slug)||!lib.notes[slug])return;
 const i=els('main [data-act=memo]').findIndex(n=>n.dataset.slug===slug);
 removedNote={slug,value:lib.notes[slug]};
 delete lib.notes[slug];flush();
 close(()=>{
  ctx.refresh();
  const rows=els('main [data-act=memo]');
  const target=rows.find(n=>n.dataset.slug===slug)||rows[Math.min(i,rows.length-1)]||el('.notebook-panel .empty a');
  target?.focus({preventScroll:true});target?.scrollIntoView({block:'nearest',behavior:'instant'});
  toast('Заметка удалена','recover-note','Вернуть');
 });
}
let ctx,current,opener,afterClose,leaving=false,slides=[],selection=[],shareText='';
const dialogActions=['filters','gallery','choose-list','new-list','copy-set','copy-shared','rename-list','drop-list','add-places','memo','share','share-post','share-quote','share-set','share-list','share-invite','answer','replace','clear-recent','choose-quote','change-plan','reading'];
const closeControl=()=>small('close-layer','X','Закрыть');
const frame=(title,body,actions='')=>`<form class="paper-form">
 <div class="sheet-top"><h2 id="sheet-title">${esc(title)}</h2>${closeControl()}</div>
 <div class="sheet-page">${body}</div>${actions?`<div class="sheet-foot">${actions}</div>`:''}</form>`;
const apply=(text,attrs='')=>`<button type="submit" class="primary" ${attrs}>${esc(text)}</button>`;
const cancel=()=>btn('close-layer','Отмена','secondary');
const aside=s=>`<p class="sheet-hint">${esc(s)}</p>`;
const describe=p=>`<div class="mini-venue"><span class="tiny-pic">${placeImage(p)}</span><div>${esc(p.title)}<small>${esc(type(p))}</small></div></div>`;
const box=(key,title,sub,checked,name='options')=>`<label class="option-line"><input type="checkbox" name="${name}" value="${esc(key)}" ${checked?'checked':''}><span>${esc(title)}${sub?`<small>${esc(sub)}</small>`:''}</span></label>`;
const checked=()=>els('input[name="options"]:checked',sheet).map(n=>n.value);
const feedback=message=>toast(temporary?'До перезагрузки · '+message:message);

function filters(){
 const r=locationOf(),keys=popFilters(r.params),sort=cleanSort(r.params);
 const first=getQuery(r)?'По совпадению':r.page==='collection'?'Как в подборке':r.page==='category'?'Как в категории':'По алфавиту';
 return frame('Фильтры',`<label class="sheet-label">Сортировка<select id="sort">
 ${sortOptions.filter(([k])=>!(first==='По алфавиту'&&k==='az'&&sort!=='az')).map(([k,t])=>`<option value="${k}" ${sort===k?'selected':''}>${k?t:first}</option>`).join('')}</select></label>
 <fieldset><legend class="sr">Подходят все выбранные условия</legend>${entries.map(([k,t,d])=>box(k,t,d,keys.includes(k))).join('')}</fieldset>`,
 btn('clear-options','Сбросить','paper-link')+apply('Показать','aria-live="polite"'));
}
function tally(){
 const n=candidates(locationOf(),checked(),el('#sort').value).length;
 const button=el('button[type=submit]',sheet);
 button.textContent=n?'Показать '+count(n):'Нет совпадений';
 button.disabled=!n;
}
function gallery(d){
 const p=place[d.id];
 slides=d.post?mediaOf(post[d.post],p):album(p);
 if(!slides.length)return '';
 return `<div class="viewer"><div class="viewer-top"><h2 id="sheet-title">${esc(p.title)}</h2><span class="folio-no" aria-live="polite"></span>${closeControl()}</div>
 <div class="projection"><div class="light"></div>
 ${slides.length>1?small('slide-back','ChevronLeft','Предыдущая фотография')+small('slide-next','ChevronRight','Следующая фотография'):''}</div>
 ${slides.length>1?`<div class="slide-strip" role="group" aria-label="Кадры">${slides.map((s,i)=>btn('slide-to',photo(s,'','',true),'',`data-no="${i}" ${label('Фото '+(i+1)+' из '+slides.length)}`)).join('')}</div>`:''}
 </div>`;
}
function project(index){
 const n=slides.length;
 if(!n)return;
 const i=((index%n)+n)%n;
 const changed=Number(current.no)!==i;
 current.no=i;
 if(changed)history.replaceState({...history.state,layer:current},'');
 el('.light',sheet).innerHTML=photo(slides[i],place[current.id].title+' · '+(i+1)+' из '+n,'',false,true);
 el('.folio-no',sheet).textContent=(i+1)+' / '+n;
 els('.slide-strip button',sheet).forEach((b,k)=>{
  b.setAttribute('aria-pressed',i===k);
  if(k===i){const rail=b.parentElement;rail.scrollLeft=b.offsetLeft-rail.clientWidth/2+b.offsetWidth/2}
 });
}
const turn=d=>project(Number(current.no)+d);

function manage(d){
 const l=list(d.id);
 if(d.name==='drop-list'){
  return frame('Удалить список?',`<p>«${esc(l.name)}» исчезнет с этого устройства. Отдельные закладки, отметки посещения и заметки останутся.</p>`,cancel()+apply('Удалить'));
 }
 if(d.name==='clear-recent')return frame('Очистить историю?',`<p>Удалим с этого устройства недавние запросы и просмотренные места. Закладки и заметки останутся.</p>`,cancel()+apply('Очистить'));
 if(d.name==='memo'){
  const note=drafts.get(d.slug)??lib.notes[d.slug]??'';
  return frame(drafts.has(d.slug)?'Черновик заметки':'Моя заметка',describe(place[d.slug])+`<label class="sheet-label">Что стоит запомнить?<textarea id="memo" maxlength="800" rows="5" placeholder="Например, спросить столик у окна">${esc(note)}</textarea></label>`+
  aside('Видна только в этом браузере. В приглашение или ссылку заметка не попадёт.'),btn('cancel-edit','Сбросить правки','paper-link','hidden')+btn('erase-note','Удалить запись','paper-link','hidden')+apply('Сохранить'));
 }
 const choose=d.name==='choose-list',rename=d.name==='rename-list',collection=d.name==='copy-set'?setBy[d.id]:null;
 const source=collection?collection.placeSlugs:listFrom(d.slugs);
 const pre=rename?l.name:collection?.title||'';
 const preface=choose?describe(place[d.slug])+`<fieldset><legend class="sr">Отметь нужные списки</legend>${lib.lists.map(row=>box(row.id,row.name,count(row.slugs.length),row.slugs.includes(d.slug))).join('')}</fieldset>`:
  source.length?aside('Скопируем '+count(source.length)+' в отдельный список. Дальше можно менять его состав и порядок по своему усмотрению.'):'';
 const title=choose?'В какие списки?':rename?'Название списка':source.length?'Сохранить себе':'Новый список';
 return frame(title,preface+`<label class="sheet-label">${choose&&lib.lists.length?'Или создай ещё один список':'Название'}<input type="text" id="list-name" maxlength="52" autocomplete="off" placeholder="Например, Завтраки с друзьями" value="${esc(pre)}" ${choose&&lib.lists.length?'':'required'}></label><p class="form-error" role="alert"></p>`+aside('Списки сохраняются в этом браузере.'),cancel()+apply(choose||rename?'Сохранить':'Создать'));
}
function pickRows(){
 const input=el('#pick-query');
 const q=input.value.trim();
 el('[data-act=pick-clear]',sheet).hidden=!input.value;
 const results=q?search(q).map(m=>m.p):objects(distinct([...selection,...lib.saved,...lib.recent,...places.map(p=>p.slug)]));
 el('.pick-options',sheet).innerHTML=results.length?results.map(p=>`<label class="pick-option">${describe(p)}<input type="checkbox" name="picked" value="${p.slug}" ${selection.includes(p.slug)?'checked':''}></label>`).join(''):aside('Ничего не нашли. Попробуй название места или деталь из обзора.');
 el('.pick-options',sheet).scrollTop=0;
 updatePicks();
}
function updatePicks(){
 el('[type=submit]',sheet).textContent=selection.length?'Сохранить · '+selection.length:'Оставить пустым';
}
function picker(d){
 const row=list(d.id);selection=[...row.slugs];
 return frame(row.name,`<div class="pick-tools"><label class="input-row">${icon('Search',19)}<input type="search" id="pick-query" placeholder="Найти место" maxlength="96" aria-label="Найти место">
 </label>${small('pick-clear','X','Очистить поиск','hidden')}</div><div class="pick-options"></div>`,cancel()+apply('Сохранить'));
}
function handoff(d){
 const l=list(d.id),p=place[d.slug],a=post[d.id],s=setBy[d.id];
 let path='',intro='',title='Поделиться',explain='';
 if(d.name==='share'){
  const ref=parseRef(p,d.ref);
  path=placeURL(p,ref?.article,undefined,ref?.number);intro=p.title;
 }
 if(d.name==='share-post'||d.name==='share-quote'){
  const r=locationOf();
  const n=d.num??pinpoint(a,getQuery(r),r.params.get('line')).split('.')[1];
  const quote=n!=null&&/^\d+$/.test(n)?lines(a)[Number(n)]:null;
  path=quote?paragraphLink(a,n):'post/'+a.id;
  intro=quote&&d.name==='share-quote'?'«'+quote+'»\nТаня Стрельчук · '+date(a.date)+'\n'+a.title:a.title;
  if(quote)title='Ссылка на абзац';
 }
 if(d.name==='share-set'){path='collection/'+s.slug;intro=s.title}
 if(d.name==='share-list'){
  path='shared/'+l.slugs.join(',');intro='Мой выбор в Amazing EKB · '+count(l.slugs.length);
  explain='В ссылке только места. Название списка и личные заметки останутся у тебя.';
 }
 if(d.name==='share-invite'){
  const ids=listFrom(d.slugs||lib.plan,3);
  const refs=d.refs==null?Object.values(lib.planRefs):d.refs.split(',');
  path=invitation(ids,refs);
  const solo=ids.length===1;
  const suggestions=objects(ids).map((item,i)=>{
   const selection=refs.map(key=>parseRef(item,key)).find(Boolean);
   const name=solo?'Предлагаю «'+item.title+'».':(i+1)+'. '+item.title;
   if(!selection?.quote)return name;
   const {quote,article}=selection;
   return name+'\n«'+quote+'»\nТаня Стрельчук · '+date(article.date);
  });
  intro=(solo?'Пойдём вместе? ':'Куда пойдём?\n')+suggestions.join('\n\n');
  title='Приглашение';
 }
 if(d.name==='answer'){
  title='Мой ответ';intro='Давай в «'+p.title+'»!';explain='Скопируй ответ и отправь его в свой чат самостоятельно.';
 }
 if(d.name==='share-invite'||d.name==='answer')intro=invitationText(d,intro);
 shareText=path?publicLink(path):intro;
 const message=path?intro+'\n'+shareText:intro;
 return frame(title,`<label class="sheet-label">${path?'Предпросмотр':'Текст ответа'}<textarea id="share-text" rows="${d.name==='share-invite'||d.name==='share-quote'?6:3}" readonly>${esc(message)}</textarea></label>`+(explain?aside(explain):'')+
 (path?aside('Ссылка для проверки на этом компьютере. Прототип ничего не отправляет.'):'')+`<span id="copy-result" role="status"></span>`,
 (path?btn('copy-url',icon('Link',17)+' Ссылка','secondary'):'')+btn('copy-text',icon('Copy',17)+' '+(path?'Весь текст':'Скопировать ответ'),'primary'));
}
function replace(d){
 return frame('Что заменим?',aside('Для встречи можно выбрать до трёх мест. Вместо одного из них добавим «'+place[d.slug].title+'».')+
 objects(lib.plan).map(p=>btn('swap-idea',describe(p)+icon('ArrowLeftRight',19),'swap-choice',`data-slug="${p.slug}"`)).join(''),cancel());
}
function markup(d){
 switch(d.name){
 case 'gallery':return gallery(d);
 case 'filters':return filters();
 case 'add-places':return picker(d);
 case 'share':case 'share-post':case 'share-quote':case 'share-set':case 'share-list':case 'share-invite':case 'answer':return handoff(d);
 case 'reading':return post[d.id]?frame('Настроить чтение',readingOptions(d.id),cancel()+apply('Применить')):'';
 case 'choose-quote':return frame('Цитата для друзей',selectText(d));
 case 'change-plan':return frame('Сменить план?',aside('В твоём плане сейчас '+objects(lib.plan).map(p=>p.title).join(', ')+'. Если продолжить, в нём останутся только места и цитаты из этого приглашения.'),cancel()+apply('Сменить план'));
 case 'replace':return replace(d);
 default:return manage(d);
 }
}

const selector=d=>'[data-act="'+CSS.escape(d.name)+'"]'+(d.slug?'[data-slug="'+CSS.escape(d.slug)+'"]':d.id?'[data-id="'+CSS.escape(d.id)+'"]':'');
// The history entry above a modal's parent can be revisited via Forward.
 // Keep it in step with a replacement URL while Back still targets the original parent.
function updateForward(key,patch={}){
 if(!current||!history.state?.layer)return;
 history.replaceState({...history.state,key,layer:{...current,...patch,key}},'','#'+key);
}
function close(after){
 if(!current||leaving)return;
 afterClose=typeof after==='function'?after:null;
 leaving=true;
 if(history.state?.layer)history.back();else hide();
}
function hide(){
 const d=current,returnTo=opener,callback=afterClose;
 current=null;afterClose=null;opener=null;leaving=false;
 sheet.close();sheet.replaceChildren();sheet.className='';
 if(d?.name==='gallery'&&!d.post&&locationOf().id===d.id&&el('.inline-gallery'))ctx.cycleFrame(0,d.no);
 const target=returnTo?.isConnected?returnTo:d&&el(selector(d));
 if(target){
  target.focus({preventScroll:true});
  const box=target.getBoundingClientRect(),bottom=el('.bottom')?.getBoundingClientRect().top||innerHeight;
  if(box.top<0||box.bottom>bottom)target.scrollIntoView({block:'nearest',behavior:'instant'});
 }
 hostBack();callback?.();
}
function present(data,target,push){
 const r=locationOf();
 let html;
 try{html=markup(data)}catch(e){if(push)throw e}
 if(!html){if(history.state?.layer)history.replaceState({...history.state,layer:null},'');return}
 dismissToast();
 opener=target||el(selector(data));current={...data,key:r.key};leaving=false;
 if(push){ctx.route.track();history.pushState({...history.state,layer:current},'')}
 sheet.className=data.name==='gallery'?'lightbox':'paper-sheet mode-'+data.name;
 sheet.innerHTML=html;
 sheet.showModal();hostBack();
 if(current.name==='gallery'){
  project(Number(data.no)||0);gestures(el('.projection'),turn);
 }
 if(current.name==='filters')tally();
 if(current.name==='share-invite')formatInvite(sheet,shareText,current.art);
 if(current.name==='memo')memoState();
 if(current.name==='add-places')pickRows();
 if(current.name==='choose-quote')displayQuotes(current);
 const input=el('#memo,#list-name,#pick-query,#phrase-query',sheet);
 if(input&&current.name!=='choose-list'&&matchMedia('(min-width: 700px)').matches)input.focus({preventScroll:true});
}
export function layerAction(name,b,props={}){
 if(name==='recover-note'&&removedNote){
  const {slug,value}=removedNote;removedNote=null;
  if(!lib.notes[slug])lib.notes[slug]=value;
  flush();const sel='[data-act=memo][data-slug="'+slug+'"]';
  ctx.refresh(sel);el(sel)?.scrollIntoView({block:'nearest',behavior:'instant'});feedback('Заметка возвращена');return true;
 }
 if(!dialogActions.includes(name))return false;
 if(!current)present({...b?.dataset,...props,name},b,true);
 return true;
}
export function dismissLayer(){
 if(!current)return false;
 close();return true;
}
function commit(d,message,where){
 flush();
 close(()=>{if(where)ctx.route.go(where);else ctx.refresh(selector(d));feedback(message)});
}
function invalid(input,message){
 const error=el('.form-error',sheet);
 error.textContent=message;input.focus();input.setAttribute('aria-invalid','true');
 requestAnimationFrame(()=>error.scrollIntoView({block:'nearest',behavior:'instant'}));
}
function submit(){
 const d=current;
 if(d.name==='reading'){
  const prefs=previewType(sheet);
  close(()=>{applyType(prefs);if(temporary)feedback('Настройки чтения')});
  return;
 }
 if(d.name==='change-plan'){adoptPlan(locationOf());close(()=>ctx.route.go('plan'));return}
 if(d.name==='choose-quote'){
  const target=el('#phrase-results .phrase:not([hidden]),#phrase-results .whole-phrase [data-act=select-line]');
  if(target){target.focus({preventScroll:true});target.scrollIntoView({block:'nearest',behavior:'instant'})}
  return;
 }
 if(d.name==='filters'){
  const f=checked().join(','),sort=el('#sort').value;
  if(locationOf().page!=='layout'&&locationOf().page!=='controls')updateForward(patchLink(locationOf(),{f,sort,take:''}));
  close(()=>ctx.revise({f,sort,take:''},'[data-act=filters]'));return;
 }
 if(d.name==='memo'){
  const value=el('#memo').value.trim();if(!value)return;
  drafts.delete(d.slug);lib.notes[d.slug]=value;
  commit(d,'Заметка сохранена');return;
 }
 if(d.name==='add-places'){
  list(d.id).slugs=selection.slice();
  commit(d,'Список обновлён');return;
 }
 if(d.name==='drop-list'){
  lib.lists=lib.lists.filter(v=>v.id!==d.id);flush();
  close(()=>{ctx.route.go('my/lists',true);feedback('Список удалён')});return;
 }
 if(d.name==='clear-recent'){
  lib.queries=[];lib.recent=[];commit(d,'История очищена');return;
 }
 const input=el('#list-name',sheet);if(!input)return;
 const title=input.value.trim();
 const choose=d.name==='choose-list',rename=d.name==='rename-list';
 if(!title&&(!choose||!lib.lists.length))return invalid(input,'Введи название списка.');
 if(title&&lib.lists.some(l=>l.name.toLowerCase()===title.toLowerCase()&&(!rename||l.id!==d.id)))return invalid(input,'Такой список уже есть. Укажи другое название.');
 if(choose){
  const wanted=checked();
  for(const row of lib.lists){
   if(row.slugs.includes(d.slug)!==wanted.includes(row.id))toggle(row.slugs,d.slug);
  }
  if(title)addList(title,[d.slug]);commit(d,'Списки обновлены');return;
 }
 if(rename){list(d.id).name=title;commit(d,'Название сохранено');return}
 const row=addList(title,d.name==='copy-set'?setBy[d.id].placeSlugs:listFrom(d.slugs));
 commit(d,'Список создан','list/'+row.id);
}
async function layerClick(e){
 const b=e.target.closest('[data-act]');
 if(!b){
  if(e.target===sheet){
   const box=sheet.getBoundingClientRect();
   if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)close();
  }
  return;
 }
 const name=b.dataset.act;
 if(name==='close-layer')close();
 if(name==='slide-next'||name==='slide-back'){turn(name==='slide-next'?1:-1);b.focus({preventScroll:true})}
 if(name==='slide-to')project(Number(b.dataset.no));
 if(name==='clear-options'){
  els('[name=options]',sheet).forEach(n=>n.checked=false);el('#sort').value='';tally();
 }
 if(name==='pick-clear'){el('#pick-query').value='';pickRows();el('#pick-query').focus()}
 if(name==='cancel-edit'){
  const field=el('#memo',sheet);field.value=lib.notes[current.slug]||'';memoState();field.focus();
 }
 if(name==='show-phrase')expandQuote(current,b);
 if(name==='fold-phrase')foldQuote(b);
 if(name==='phrase-reset'){
  const field=el('#phrase-query');field.value='';displayQuotes(current);field.focus();
 }
 if(name==='select-line'){
  const d=current,ref=b.dataset.ref;
  const url=withQuote(locationOf(),d.slug,ref);
  if(!url)return;
  updateForward(url,{ref,primary:ref.split('.')[0]});
  close(()=>{
   ctx.route.update(url);ctx.refresh(selector(d));
   el(selector(d))?.scrollIntoView({block:'nearest',behavior:'instant'});
   feedback('Цитата обновлена');
  });
 }
 if(name==='erase-note')deleteNote();
 if(name==='copy-text'||name==='copy-url'){
  const field=el('#share-text'),value=name==='copy-text'?field.value:shareText;
  const success=await copy(value);if(!field.isConnected)return;
  if(!success){
   field.focus();field.setSelectionRange(field.value.length-value.length,field.value.length);
  }
  el('#copy-result').textContent=success?(name==='copy-text'?'Текст скопирован':'Ссылка скопирована'):'Текст выделен. Скопируй его вручную.';
 }
 if(name==='swap-idea'){
  const d=current,i=lib.plan.indexOf(b.dataset.slug);
  if(i>=0&&!lib.plan.includes(d.slug))propose(d.slug,d.ref,b.dataset.slug);
  commit({...d,name:'propose'},'Место заменено',d.origin==='invite'?'plan':undefined);
 }
}
export function bindLayers(api){
 ctx=api;
 sheet.addEventListener('click',layerClick);
 sheet.addEventListener('submit',e=>{e.preventDefault();submit()});
 sheet.addEventListener('input',e=>{
  const t=e.target;
  if(current.name==='reading')previewType(sheet);
  if(current.name==='filters')tally();
  if(t.id==='pick-query')pickRows();
  if(t.id==='phrase-query')displayQuotes(current);
  if(t.name==='picked'){if(t.checked)selection.push(t.value);else selection.splice(selection.indexOf(t.value),1);updatePicks()}
  if(t.id==='memo')memoState()
  if(t.id==='list-name'){t.removeAttribute('aria-invalid');el('.form-error',sheet).textContent=''}
 });
 sheet.addEventListener('cancel',e=>{e.preventDefault();close()});
 sheet.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&e.target.id==='pick-query'){
   e.preventDefault();const first=el('.pick-options input',sheet);
   if(first)first.focus();return;
  }
  if(current?.name!=='gallery')return;
  const d=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;
  if(d){e.preventDefault();turn(d);if(e.target.matches('[data-act=slide-to]'))el('.slide-strip [aria-pressed=true]')?.focus({preventScroll:true})}
 });
 window.addEventListener('popstate',e=>{
  const layer=e.state?.layer,here=locationOf().key;
  if(current){
   const local=current.key===here;
   if(local)e.stopImmediatePropagation();
   if(!local)afterClose=null;
   hide();return;
  }
  if(!layer||layer.key!==here)return;
  if(ctx.screenKey()===here){e.stopImmediatePropagation();present(layer,null,false)}
  else queueMicrotask(()=>present(layer,null,false));
 },true);
}
export function resumeLayer(){
 const d=history.state?.layer;
 if(d?.key===locationOf().key)present(d,null,false);
}
