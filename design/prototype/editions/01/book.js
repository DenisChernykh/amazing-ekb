import {esc,el,els,btn,link,icon,label,place,sets,setBy,post,owner,pubFor,clip,photo,type,hrefFor,distinct,copy,toast,two,nums,gestures,locationOf,asset} from '../../assets/core.js';
import {lib,publicLink,flush,temporary,toggle,parseRef,lines,selected,propose} from '../../final/state.js';
import {placeImage,saveButton,avatar,eyebrow,meta,textLink,primary,small,placeURL,postURL,empty,setArt} from '../../final/ui.js';
import {paragraphLink,selectedQuote,clipKey} from '../../final/reader.js';

// Chosen by hand from the local posts. The text itself stays in the archive,
// so a saved clipping, a link to the paragraph and a shared issue all agree.
const spreads=[
 ['engels',791,4,'Вафли с лисичками'],['comunale',847,4,'Маритоццо с фисташкой'],
 ['muru',223,5,'В гостях у друзей'],['simple-coffee',467,0,'В привычной кофейне'],
 ['gussi',320,11,'Время для себя'],['pankoff-bakery',288,0,'С видом на Плотинку'],['duo',550,2,'Шапочка на какао'],
 ['sanduny-ural',270,0,'Как в детстве'],['eco-float',648,9,'Комната для двоих'],
 ['tvoy-tai',610,5,'Звуки природы'],['sky',214,2,'Город в тумане'],['ramada',235,1,'Много света'],
 ['viva',633,0,'Знакомое здание'],['tribu',421,15,'Послевкусие'],
 ['breadway',133,0,'Роспись на стенах'],['takie-istorii',128,1,'Когда зажигают свечи'],
 ['khinkalny-tsekh',526,10,'Мини-хачапури'],
 ['five-elements',838,0,'Маленькая годовщина'],['bani-sedelniki',312,1,'Второй заход'],
 ['belaya-loshad',623,1,'О ремонте и честности'],['apart-seasons-home',180,0,'Встреча фотошколы'],
 ['leto-na-zavode',401,4,'Сысерть с воды'],['ogni',440,11,'Круг и глина'],
 ['kulturnye-tsennosti',174,2,'Два часа за мольбертом'],['turba-karting',619,7,'После заезда'],
 ['simba',733,2,'Летние стрижки'],['sinara',673,4,'В своём темпе']
];
const refs=()=>spreads.map(([,id,n])=>'telegram-'+id+'.'+n);
const personal=new Map([['city','Мой Екатеринбург'],['sunday','Планы на выходной'],['table','За одним столом'],['two','Мы вдвоём'],['guest','Покажу тебе город']]);
const cap=12;
const count=n=>nums(n,'страница','страницы','страниц');
const quoteKey=k=>k.replace('/','.');
function source(key){
 if(typeof key!=='string'||!/^telegram-\d+\.\d{1,4}$/.test(key))return;
 const p=owner[key.split('.')[0]],ref=parseRef(p,key);
 return ref?.quote?{key,p,a:ref.article,n:ref.number,q:ref.quote}:null;
}
function readKeys(v){
 return distinct((Array.isArray(v)?v:[]).slice(0,150).filter(k=>source(k))).slice(0,cap);
}
export function prepare(){
 const last=lib.extra.read;
 lib.extra.read=Object.fromEntries(sets.flatMap(s=>s.placeSlugs.includes(last?.[s.slug])?[[s.slug,last[s.slug]]]:[]));
 lib.extra.book=readKeys(lib.extra.book);
 if(!personal.has(lib.extra.cover))lib.extra.cover='city';
}
const chosen=()=>lib.extra.book;
const title=()=>lib.extra.cover;
const copyURL=()=>publicLink(hrefFor('issue/read/'+chosen().join(','),{cover:title()}));
const savedLines=()=>lib.clips.map(quoteKey).filter(source);
function entry(s){
 const p=place[s],picked=spreads.find(([id])=>id===s);
 if(picked){
  const ref=source('telegram-'+picked[1]+'.'+picked[2]);
  if(ref?.p===p)return {...ref,kicker:picked[3]};
 }
 const a=pubFor(p)[0];
 return {p,a,q:'',n:null,key:'',kicker:type(p)};
}
export function issuePath(s){
 const seen=lib.extra.read[s.slug];
 return 'issue/'+s.slug+(seen?'?page='+(1+s.placeSlugs.indexOf(seen)):'');
}
export function issueLabel(s){
 const current=lib.extra.read[s.slug];
 return current&&s.placeSlugs.indexOf(current)>0?'Продолжить выпуск':'Листать выпуск';
}
function publication(r){
 const own=r.id==='mine',shared=r.id==='read';
 let key='issue/'+r.id,slug='',titleText,cover='',all,number='';
 if(shared||own){
  const list=own?chosen():readKeys((r.sub||'').slice(0,600).split(','));
  all=list.map(source);if(!all.length)return;
  cover=own?title():personal.has(r.params.get('cover'))?r.params.get('cover'):'city';
  titleText=personal.get(cover);
  if(shared)key+='/'+list.join(',');
 }else{
  const s=sets.find(s=>s.slug===r.id);
  if(!s)return;
  slug=s.slug;titleText=s.title;all=s.placeSlugs.map(entry);number=two(sets.indexOf(s)+1);
 }
 const index=Number(r.params.get('page'))-1;
 const i=Number.isSafeInteger(index)&&index>=0&&index<all.length?index:0;
 return {key,cover,title:titleText,i,page:all[i],all,number,own,shared,slug};
}
const pagePath=(u,i)=>hrefFor(u.key,{page:i?i+1:'',cover:u.shared?u.cover:''});
const backPath=u=>u.own?'desk':u.shared?'collections':'collection/'+u.slug;
function visit(u){
 if(u?.slug&&lib.extra.read[u.slug]!==u.page.p.slug){
  lib.extra.read[u.slug]=u.page.p.slug;
  lib.extra.latest=u.slug;
  flush();
 }
}
const refsLabel=(u)=>u.number?'Выпуск № '+u.number:u.own?'Свой выпуск':'Выбор читателя';

function onPhoto(u){
 if(u.all.length===1)return '';
 return `<div class="j-float-turn">
 ${small('j-flip','ChevronLeft','Предыдущий разворот',`data-to="${u.i-1}" ${u.i?'':'disabled'}`)}
 <span>${u.i+1} / ${u.all.length}</span>
 ${small('j-flip','ChevronRight','Следующий разворот',`data-to="${u.i+1}" ${u.i+1===u.all.length?'disabled':''}`)}
 </div>`;
}
function controls(u){
 const final=u.i===u.all.length-1;
 const pages=u.all.map((a,i)=>btn('j-flip','<i></i>','j-dot',`data-to="${i}" ${label((i+1)+' · '+a.p.title)} ${i===u.i?'aria-current="page"':''}`)).join('');
 const right=final?link(u.own?'desk':u.shared?'collections':backPath(u),(u.own?'К сборке':u.shared?'Выпуски':'Все места')+icon('ArrowUpRight',18),'j-tail'):
  btn('j-flip','Дальше'+icon('ArrowRight',20),'j-tail',`data-to="${u.i+1}" ${label('Дальше · '+u.all[u.i+1].p.title)}`);
 return `<div class="j-pagination"><div class="j-leaf-number" aria-live="polite"><b>${two(u.i+1)}</b><i></i>${two(u.all.length)}</div>
 <div class="j-track">${pages}</div>
 <div class="j-turns">${small('j-flip','ArrowLeft','Предыдущая страница',`data-to="${u.i-1}" ${!u.i?'disabled':''}`,'j-prev')}${right}</div></div>`;
}
function toc(u){
 return `<details class="j-index"><summary aria-label="Содержание">${icon('List',19)}<span>Содержание</span>${icon('ChevronDown',16)}</summary>
 <div>${u.all.map(({p,kicker},i)=>btn('j-flip',`<span>${two(i+1)}</span><strong>${esc(p.title)}</strong>${i===u.i?icon('Check',18):icon('ArrowUpRight',17)}`,'',`data-to="${i}" ${i===u.i?'aria-current="page"':''}`)).join('')}
 ${textLink(backPath(u),u.own?'В редактор':u.shared?'Другие выпуски':'Открыть подборку','ArrowRight')}</div></details>`;
}
const goThrough=(v)=>v.q?paragraphLink(v.a,v.n):postURL(v.a);
function textOf(v){
 if(!v.q)return `<div class="j-record"><p>${esc(v.p.description)}</p><p>В архиве есть ссылка на публикацию. Текст можно прочитать у автора.</p></div>`;
 const display=clip(v.q,245);
 return `<div class="j-byline">${avatar()}<div><b>Таня Стрельчук</b>${meta(v.a,false)}</div></div>
 ${link(goThrough(v),`<blockquote>«${esc(display)}»</blockquote>`,'j-extract',label('К этому абзацу в обзоре'))}
 ${display!==v.q||/₽|руб/iu.test(v.q)?`<p class="j-caption">${[display!==v.q?'Фрагмент абзаца':'',/₽|руб/iu.test(v.q)?'Цены на дату обзора':''].filter(Boolean).join(' · ')}</p>`:''}`;
}
function actions(v){
 const on=selected(v.p),mark=v.q&&selectedQuote(v.a,v.n);
 const has=on&&(!v.key||lib.planRefs[v.p.slug]===v.key);
 const ask=has?textLink('plan','В приглашении','Check','j-in-plan'):btn('j-meet',icon('UsersRound',18)+(on?'Сменить цитату':lib.plan.length?'Добавить к плану':'Позвать сюда'),'paper-link',`data-slug="${v.p.slug}" data-ref="${v.key}"`);
 return `<div class="j-actions">${primary(goThrough(v),v.q?'Читать обзор':'К публикации','ArrowUpRight')}
 ${v.q?btn('j-clip',icon(mark?'Check':'Quote',19)+(mark?'В цитатах':'В цитаты'),'secondary',`aria-pressed="${mark}" data-ref="${v.key}"`):''}
 ${ask}</div>`;
}
function picture(v){
 if(!v.p.cover&&!v.p.images.length)return `<div class="j-unprinted"><img src="${asset('stamp')}" alt="Екатеринбург"><span>В архиве пока нет фотографии</span></div>`;
 return placeImage(v.p,'',false,true);
}
export function reader(r){
 const u=publication(r);
 if(!u)return empty('Этот выпуск пока пуст','Собери свои страницы из абзацев Тани или начни с готовой подборки.',primary('desk','Собрать выпуск'),'BookOpen').replace('<h2>','<h1>').replace('</h2>','</h1>');
 const v=u.page,{p,a,n,key}=v,path=placeURL(p,a,undefined,n);
 return `<article class="j-reader">
 <div class="j-runner"><div>${eyebrow(refsLabel(u))}${link(backPath(u),esc(u.title))}</div>${toc(u)}</div>
 <div class="j-opening" id="j-leaf" data-page="${u.i}">
 <div class="j-frame">${link(path,picture(v),'j-plate',label('К описанию · '+p.title))}
 ${saveButton(p)}<span class="j-chapter" aria-hidden="true">${two(u.i+1)}</span>${onPhoto(u)}</div>
 <div class="j-prose">
 <div class="j-section">${esc(v.kicker||type(p))}</div>
 <h1 class="${p.title.length>20?'j-long':''}">${link(path,esc(p.title)+icon('ArrowUpRight',24), '',label('О месте · '+p.title))}</h1>
 ${textOf(v)}${actions(v)}
 </div></div>
 ${controls(u)}
 <div class="j-end">${u.own?textLink('desk','Изменить свой выпуск','PenLine'):textLink('desk','Собрать свой выпуск','PenLine')}${textLink('my/quotes','Мои цитаты','Quote')}${textLink('plan',lib.plan.length?'Приглашение · '+lib.plan.length:'Позвать друзей','UsersRound')}</div>
 </article>`;
}
function turn(next,ctx,focus){
 const u=publication(locationOf());
 if(!u||next<0||next>=u.all.length)return;
 const y=el('.j-reader').getBoundingClientRect().top;
 ctx.route.update(pagePath(u,next));
 ctx.refresh(typeof focus==='string'?focus:focus&&next!==u.all.length-1?'.j-tail':'#content');
 const opening=el('.j-opening');
 opening.dataset.step=next>=u.i?'forward':'back';
 if(y<-6)el('.j-reader').scrollIntoView({block:'start',behavior:'instant'});
}
export function mount(r,ctx){
 if(r.page!=='issue')return;
 const u=publication(r),target=el('#j-leaf');
 if(!u||!target)return;
 visit(u);
 gestures(target,d=>turn(u.i+d,ctx));
}
export function keydown(e,ctx){
 if(locationOf().page!=='issue'||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey)return false;
 const u=publication(locationOf());if(!u)return;
 if(e.key==='Escape'&&el('.j-index[open]')){el('.j-index').open=false;el('.j-index summary').focus();return true}
 if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
 e.preventDefault();turn(u.i+(e.key==='ArrowRight'?1:-1),ctx);return true;
}
function continueBlock(s){
 const active=lib.extra.read[s.slug],art=setArt(s);
 const p=active?place[active]:art.p;
 return link(issuePath(s),`<span class="j-resume-image">${active?placeImage(p):photo(art.photo,'','',true)}</span><span><small>${active?'Страница '+two(s.placeSlugs.indexOf(active)+1)+' из '+two(s.placeSlugs.length):count(s.placeSlugs.length)}</small><b>${esc(s.title)}</b></span>${icon('ArrowUpRight',19)}`,'j-resume');
}
export function bookshelf(){
 const last=sets.find(v=>v.slug===lib.extra.latest);
 return `<section class="j-shelf"><div><div class="eyebrow">Личный журнал</div><h2>Собери <em>свой выпуск</em></h2>
 <p>Возьми любимые абзацы из обзоров Тани. Расставь страницы и поделись ссылкой на свой журнал.</p>
 ${textLink('desk',chosen().length?'Продолжить сборку · '+count(chosen().length):'Начать сборку','ArrowRight')}</div>
 ${last?continueBlock(last):link('my/quotes',icon('Quote',23)+'Мои цитаты'+icon('ArrowUpRight',17),'j-resume')}</section>`;
}
export function deskLink(){
 return link('desk',icon('BookOpen',19)+'Свой выпуск'+(chosen().length?' · '+chosen().length:'')+icon('ArrowUpRight',17),'j-desk-link');
}
export function addButton(key){
 const on=chosen().includes(key);
 return btn('j-put',icon(on?'Check':'Plus',19)+(on?'В выпуске':'В свой выпуск'),'paper-link',`aria-pressed="${on}" data-ref="${key}"`);
}
function material(r){
 const part=r.params.get('pool')==='archive'?'archive':r.params.get('pool')==='saved'?'saved':savedLines().length?'saved':'archive';
 const list=part==='saved'?savedLines():refs();
 return `<section class="j-material"><h2>Выбери абзацы</h2><div class="subnav">${[['saved','Мои цитаты · '+savedLines().length],['archive','Выбор редакции']].map(([k,v])=>btn('j-pool',v,'',`data-key="${k}" aria-pressed="${k===part}"`)).join('')}</div>
 ${list.length?list.map(k=>{
  const v=source(k);if(!v)return '';
  return `<article class="j-piece"><div>${link(goThrough(v),`<b>${esc(v.p.title)} ${icon('ArrowUpRight',16)}</b><span>${meta(v.a,false)}</span><p>«${esc(clip(v.q,168))}»</p>`)}${addButton(v.key)}</div><span class="j-pc">${placeImage(v.p)}</span></article>`;
 }).join(''):empty('Тут будут твои цитаты','В обзоре нажми «Выделить абзац». Добавь понравившиеся строки в «Мои» и вернись сюда.',primary('archive?format=reading','Выбрать обзор'),'Quote')}
 </section>`;
}
function slot(k,i){
 const v=source(k);
 return `<div class="j-arrange"><span class="j-pos">${two(i+1)}</span>
 ${link('issue/mine?page='+(i+1),`<b>${esc(v.p.title)}</b><span>${esc(clip(v.q,50))}</span>`)}
 <div>${small('j-rise','ArrowUp','Поднять · '+v.p.title,`data-pos="${i}" ${i===0?'disabled':''}`)}
 ${small('j-drop','ArrowDown','Опустить · '+v.p.title,`data-pos="${i}" ${i===chosen().length-1?'disabled':''}`)}
 ${small('j-put','X','Убрать страницу · '+v.p.title,`data-ref="${k}"`)}</div></div>`;
}
function proof(){
 const current=chosen(),v=current.length?source(current[0]):null;
 return `<aside class="j-proof">
 <div class="j-print">
 <div><strong>Amazing EKB</strong><span>Читательский выпуск</span><h2 data-cover="${title()}">${esc(personal.get(title()))}</h2></div>
 ${v?placeImage(v.p,'',true,true):'<img class="j-stamp" src="'+asset('stamp')+'" alt="Екатеринбург">'}</div>
 <div class="j-setup"><label>На обложке<select id="j-cover">${Array.from(personal,([k,v])=>`<option value="${k}" ${title()===k?'selected':''}>${v}</option>`).join('')}</select></label>
 <b aria-live="polite">${current.length} из ${cap}</b></div>
 <div class="j-order">${current.map(slot).join('')||'<p>Добавь первый абзац. Снимок места украсит обложку.</p>'}</div>
 ${v?`<div class="j-proof-cta">${primary('issue/mine','Листать','BookOpen')}${btn('j-copy',icon('Link',18)+'Ссылка','secondary')}</div>
 <div id="j-paste" role="status"></div><p class="j-fine">Ссылка откроется на этом компьютере. В неё войдут заголовок и выбранные абзацы из архива.</p>`:''}
 </aside>`;
}
export function desk(r){
 return `<div class="j-workbench">
 <div class="j-desk-title">${eyebrow('Читательский выпуск')}<h1>Свой <em>журнал</em></h1>
 <p>Один абзац — одна страница. Выбери до двенадцати, задай порядок и название обложки. Черновик сохраняется в этом браузере.</p></div>
 ${proof()}${material(r)}</div>`;
}
function patchDesk(ctx,b,focus){
 const absolute=window.scrollY,from=b.getBoundingClientRect().top;
 const tray=el('.j-proof'),inside=tray?.contains(b),y=tray?.scrollTop;
 ctx.refresh();
 const next=el(focus)||el('.j-material .subnav [aria-pressed=true]');
 const t=el('.j-proof');if(t&&y)t.scrollTop=y;
 next?.focus({preventScroll:true});
 if(next&&!inside)window.scrollTo({top:absolute+next.getBoundingClientRect().top-from,behavior:'instant'});
 if(next&&inside)next.scrollIntoView({block:'nearest',behavior:'instant'});
}
export function input(n,ctx){
 if(n.id!=='j-cover'||!personal.has(n.value))return false;
 lib.extra.cover=n.value;flush();
 el('.j-print h2').textContent=personal.get(title());el('.j-print h2').dataset.cover=title();
 el('#j-paste')?.replaceChildren();
 return true;
}
let removed;
function storeChange(b,ctx,key,adding){
 const selector='.j-material [data-ref="'+key+'"]';
 if(locationOf().page==='desk'){
  const from=!!b.closest('.j-proof');
  patchDesk(ctx,b,from?(chosen().length?'.j-order [data-act=j-put]':'#j-cover'):selector);
 }else ctx.refresh('.quote-actions [data-ref="'+key+'"]');
 const msg=temporary?'Изменение до перезагрузки':adding?'Страница добавлена · '+count(chosen().length):'Страница убрана';
 if(adding)toast(msg,'j-proof','К выпуску');
 else toast(msg,'j-undo','Вернуть');
}
export function action(act,b,ctx){
 if(!act.startsWith('j-'))return false;
 const {route,refresh}=ctx,r=locationOf();
 const key=b.dataset.ref,i=Number(b.dataset.pos),v=source(key);
 if(act==='j-flip'){const to=Number(b.dataset.to),u=publication(r);
  const selector=b.closest('.j-float-turn')?'.j-float-turn [data-to="'+(to+(to===0?1:to===u.all.length-1||to<u.i?-1:1))+'"]':b.closest('.j-turns');
  turn(to,ctx,selector);return true}
 if(act==='j-clip'&&v){
  const on=toggle(lib.clips,clipKey(v.a,v.n));flush();
  refresh('[data-act=j-clip]');
  toast(temporary?'До перезагрузки':on?'Цитата сохранена':'Цитата убрана','j-quotes','Мои цитаты');return true;
 }
 if(act==='j-meet'&&place[b.dataset.slug]){
  const slug=b.dataset.slug;
  if(!lib.plan.includes(slug)&&lib.plan.length===3){ctx.layerAction('replace',b);return true}
  propose(slug,key);flush();refresh('.j-in-plan');
  toast(key?'Место и цитата в приглашении':'Место в приглашении','to-plan','Открыть');return true;
 }
 if(act==='j-quotes')route.go('my/quotes');
 if(act==='j-proof'){
  if(r.page!=='desk')route.go('desk');
  else{el('#j-cover').focus({preventScroll:true});el('.j-proof').scrollIntoView({block:'start',behavior:'instant'})}
 }
 if(act==='j-pool'){
  route.update(hrefFor('desk',{pool:b.dataset.key}));patchDesk(ctx,b,'[data-act=j-pool][aria-pressed=true]');
 }
 if(act==='j-put'&&v){
  const list=chosen(),at=list.indexOf(key),adding=at<0;
  if(adding&&list.length>=cap){toast('Уже 12 страниц. Убери одну, чтобы добавить другую.','j-proof','К выпуску');return true}
  if(adding)list.push(key);else{removed={key,at};list.splice(at,1)}
  flush();storeChange(b,ctx,key,adding);
 }
 if(act==='j-undo'&&removed&&!chosen().includes(removed.key)&&chosen().length<cap){
  chosen().splice(removed.at,0,removed.key);removed=null;flush();refresh();toast('Страница возвращена');
 }
 if(['j-rise','j-drop'].includes(act)){
  const list=chosen(),j=i+(act==='j-drop'?1:-1);
  if(list[i]&&list[j]){
   [list[i],list[j]]=[list[j],list[i]];flush();
   const same=j!==0&&j!==list.length-1;
   patchDesk(ctx,b,'[data-act='+(same?act:j===0?'j-drop':'j-rise')+'][data-pos="'+j+'"]');
  }
 }
 if(act==='j-copy'){
  const address=copyURL();
  copy(address).then(ok=>{
   const result=el('#j-paste');
   if(!result||address!==copyURL())return;
   if(ok)result.textContent='Ссылка скопирована';
   else{result.innerHTML='<label>Скопируй ссылку вручную<input readonly value="'+esc(address)+'"></label>';el('input',result).select()}
  });
 }
 return true;
}

export function scraps(){
 const candidates=distinct([...savedLines(),...chosen()]);
 const list=candidates.map(source).filter(v=>v&&lib.planRefs[v.p.slug]!==v.key);
 const heading='Из моих цитат';
 if(!list.length)return textLink('my/quotes',candidates.length?'Мои цитаты':'Как добавить цитату','Quote','j-scraps-link');
 return `<details class="j-scraps">
  <summary>${icon('Quote',17)} ${heading} · ${list.length} ${icon('ChevronDown',16)}</summary>
  <div>${list.map(v=>btn('j-meet',`<span><b>${esc(v.p.title)}</b><small>«${esc(clip(v.q,95))}»</small></span>${icon(selected(v.p)?'RefreshCw':'Plus',20)}`,'',`data-slug="${v.p.slug}" data-ref="${v.key}" ${label((selected(v.p)?'Сменить цитату':'Добавить с цитатой')+' · '+v.p.title)}`)).join('')}</div>
 </details>`;
}
