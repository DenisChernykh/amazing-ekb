import {esc,btn,link,el,els,photo,icon,cat,cats,places,place,setBy,sets,texts,owner,posts,post,label,pubFor,hrefFor,count,pubCount,two,asset,imageAt,inSet,inCat,clip,locationOf,fragment,date,search,searchPosts,norm,matches,highlight,latest,nums,distinct} from '../assets/core.js';
import {lib,objects,saved,been,list,selected} from './state.js';
import {markCity,author,avatar,stories,setArt,placeImage,cover,categoryThumb,catRow,primary,textLink,small,articleLine,compactPlace,saveButton,field,eyebrow,heading,searchDoor,postURL,placeURL,meta,goBack,empty,card,tag,control} from './ui.js';
import {wordLinks,prompts,discover} from './journal.js';

export const entries=[['map','С картой','Открыть место в Яндекс Картах'],['text','С текстом','Есть сохранённый текст обзора'],['video','С видео','Есть ссылка на видео'],['series','Несколько обзоров','Две публикации или больше'],['saved','Сохранённые','Уже есть в моих местах'],['new','Ещё не бывали','Без отметки о посещении']];
export const sortOptions=[['','Как в подборке'],['az','По алфавиту'],['newest','Сначала свежие обзоры'],['many','Больше публикаций']];
const tests={map:p=>!!p.mapsUrl,text:p=>p.publicationIds.some(id=>texts[id]),video:p=>pubFor(p).some(a=>a.type==='видео'),series:p=>p.publicationIds.length>1,saved,new:p=>!been(p)};
const step=18;
export const getQuery=r=>(r.params.get('q')||'').slice(0,96);
export const popFilters=params=>entries.filter(([k])=>params.get('f')?.split(',').includes(k)).map(([k])=>k);
export const pathOf=r=>r.page+(r.id?'/'+r.id:'');
export const patchLink=(r,patch={})=>hrefFor(pathOf(r),{...Object.fromEntries(r.params),...patch});
export const cleanSort=params=>sortOptions.find(([k])=>k===params.get('sort'))?.[0]||'';
const buttonVal=(act,value,t,active)=>btn(act,t,'',`data-value="${esc(value)}" aria-pressed="${active}"`);
export const subnav=(links,active,name='Разделы')=>`<nav class="subnav" aria-label="${esc(name)}">${links.map(([target,t])=>link(target,t,'',active===target?'aria-current="page"':'')).join('')}</nav>`;
const seed=(r)=>r.page==='category'?inCat(r.id):r.page==='collection'?inSet(r.id):places;
export function candidates(r,filters=popFilters(r.params),sort=cleanSort(r.params)){
 const rows=search(getQuery(r),seed(r).filter(p=>filters.every(k=>tests[k](p))));
 if(sort==='az'||(!sort&&!getQuery(r)&&r.page==='catalog'))rows.sort((a,b)=>a.p.title.localeCompare(b.p.title,'ru',{numeric:true}));
 if(sort==='newest')rows.sort((a,b)=>latest(b.p).localeCompare(latest(a.p)));
 if(sort==='many')rows.sort((a,b)=>b.p.publicationIds.length-a.p.publicationIds.length);
 return rows;
}
export function modeSwitch(mode='rows'){
 return `<div class="modes" role="group" aria-label="Вид мест">${[['rows','List','Список'],['frames','Grid2X2','Фотографии']].map(([v,i,t])=>btn('layout',icon(i,21),'mini',`data-value="${v}" aria-pressed="${mode===v}" ${label(t)}`)).join('')}</div>`;
}
export const pageSize=r=>Math.min(Math.max(places.length,posts.length),Math.max(step,Math.trunc(Number(r.params.get('take')))||step));
export function moreRows(len,cap,chunk=step){
 if(len<=cap)return '';
 return `<div class="show-next">${btn('more','Показать ещё '+Math.min(chunk,len-cap)+icon('ChevronDown',17),'secondary',`data-count="${cap+chunk}"`)}<span class="cap">${cap} из ${len}</span></div>`;
}
export const shell=(inner,cls='')=>`<section class="page-content ${cls}">${inner}</section>`;
const controls=(r,amount,mode)=>{
 const filters=popFilters(r.params),sort=cleanSort(r.params);
 return `<div class="refine"><span role="status">${count(amount)}</span>
 <div>${btn('filters',icon('SlidersHorizontal',18)+' Фильтры'+(filters.length?' · '+filters.length:''),'paper-link',label('Фильтры и сортировка'))}${modeSwitch(mode)}</div></div>
 ${filters.length||sort?`<div class="active-filters">
 ${[...entries.filter(([k])=>filters.includes(k)),...sortOptions.filter(([k])=>k&&k===sort)].map(([k,t])=>btn('remove-filter',t+' '+icon('X',14),'tag',`data-value="${k}" ${label('Убрать · '+t)}`)).join('')}
 ${btn('reset-filters','Сбросить','paper-link')}</div>`:''}`;
};
function cardBatch(hits,start,cap,{q='',mode='rows',numbers=false,action,notes=false}={}){
 return hits.slice(start,cap).map(({p,hit,bodyHit},i)=>card(p,{q,hit,bodyHit,eager:start+i<3,mode:mode==='frames'?'grid-card':'',order:numbers?two(start+i+1):'',action:action?.(p),note:notes?lib.notes[p.slug]:''})).join('');
}
export function renderCards(hits,options={}){
 const {mode='rows',cap=hits.length}=options;
 return `<div class="card-stack ${mode==='frames'?'tiles':'lines'}">${cardBatch(hits,0,cap,options)}</div>${moreRows(hits.length,cap)}`;
}
const modeOf=r=>r.params.get('view')==='frames'?'frames':'rows';
export function filtered(r){
 const q=getQuery(r),items=candidates(r),mode=modeOf(r),cap=pageSize(r),inSection=r.page!=='catalog';
 const no=empty('Здесь нет совпадений',q?'Попробуй другое слово или продолжи поиск по всему гиду.':'Сними один из фильтров или начни заново.',
  btn('reset-all','Очистить поиск и фильтры','primary')+(q&&inSection?textLink(hrefFor('search',{q}),'Искать по всему гиду'):''),'SearchX');
 return controls(r,items.length,mode)+(items.length?renderCards(items,{q,mode,numbers:r.page==='collection',cap}):no);
}
const catOrder=['coffee','restaurants','baths','countryside','family','workshops','culture','spa','pools','walks','pastry','animals','active','hotels','delivery','foodhalls','fitness','bars','beauty','shops','flowers','catering'];
const categoryIndex=()=>`<div class="catalog-index">${catOrder.map(s=>catRow(cat[s])).join('')}</div>`;
export function catalogue(r){
 if(r.id&&r.id!=='all')return;
 const all=r.id==='all';
 return shell(`<div class="page-top"><div>${eyebrow('Екатеринбург и окрестности')}<h1>Места</h1></div>
 ${textLink('ideas','Ещё идея','Shuffle')}</div>
 <div class="catalog-tools">${subnav([['catalog','Категории'],['catalog/all','Все '+count(places.length)]],all?'catalog/all':'catalog')}
 ${all?field(getQuery(r),'Поиск по местам'):searchDoor()}</div>
 ${all?`<div id="dynamic">${filtered(r)}</div>`:categoryIndex()+`<div class="prototype-link">${textLink('map','Попробовать карту','Map')}<p>Отдельная демонстрация с вымышленными местами</p></div>`}`,'catalog-page');
}
export function directory(r){
 const isSet=r.page==='collection',c=isSet?setBy[r.id]:cat[r.id];
 if(!c)return;
 const a=isSet?setArt(c):null;
 const owners=seed(r);
 const coverPlace=a?.p||place[categoryThumb[r.id]];
 return shell(`<div class="directory-grid">
  <aside class="directory-intro">
  ${eyebrow((isSet?'Подборка':'Категория')+' · '+count(owners.length))}
  <h1>${isSet?esc(a.a)+' <em>'+esc(a.b)+'</em>':esc(c.title)}</h1>
  <p>${esc(isSet?a.copy:c.description)}</p>
  <div class="dir-actions">${isSet?control('copy-set','В мои списки','FolderPlus','paper-link',`data-id="${c.slug}"`):textLink('catalog','Другие категории','LayoutGrid')}
  ${isSet?small('share-set','Share','Поделиться подборкой',`data-id="${c.slug}"`):''}</div>
  ${link('place/'+coverPlace.slug,`<div class="photo-lens">${photo(a?.photo||cover(coverPlace),'','',false,true,a?.pos||'')}</div><span>${esc(coverPlace.title)} ${icon('ArrowUpRight',17)}</span>`,'dir-cover')}
  </aside>
  <div>${owners.length>8||getQuery(r)?field(getQuery(r),'Поиск в этом разделе'):''}
  <div id="dynamic">${filtered(r)}</div></div>
 </div>`,'directory');
}

function initialSearch(){
 return `<div class="discovery">
 <div>${lib.queries.length?`<div class="recent-searches">${heading('Искали недавно',btn('clear-history','Очистить','paper-link'))}
 ${lib.queries.map((q,i)=>`<div>${btn('suggest',icon('History',18)+esc(q),'',`data-q="${esc(q)}"`)}${small('forget-query','X','Убрать запрос «'+q+'»',`data-i="${i}"`)}</div>`).join('')}</div>`:''}
 <div class="clues"><h2>Помню, там…</h2>
 <p>Введи название, блюдо или фразу из публикации Тани. Например, «пенное облако».</p>
 <div>${prompts.map(q=>btn('suggest',esc(q),'word-link',`data-q="${esc(q)}"`)).join('')}</div></div></div>
 <div>${heading('По рубрикам',textLink('catalog','Все'))}
 ${['coffee','baths','workshops','countryside'].map(s=>catRow(cat[s])).join('')}</div></div>`;
}
const matchRefs=(q,rows)=>distinct([...rows.map(m=>m.hit),...searchPosts(q)]);
export function searchResults(r){
 const q=getQuery(r).trim();if(!q)return initialSearch();
 const rows=search(q),found=matchRefs(q,rows),mode=modeOf(r),cap=pageSize(r);
 const related=cats.filter(c=>matches(q,c.title)).map(c=>['category/'+c.slug,c.title]).concat(sets.filter(c=>matches(q,c.title)).map(c=>['collection/'+c.slug,c.title]));
 if(!rows.length&&!found.length&&!related.length)return empty('Совпадений нет','Другие формы слов иногда помогают. Попробуй «вафли», «баня» или название на другом языке.',btn('clear-query','Очистить поиск','primary')+textLink('catalog','Все места'),'SearchX');
 const showPosts=r.params.get('part')==='posts'||(!rows.length&&found.length);
 return `<div class="search-response">
 <div class="hit-nav">
 <div class="subnav" role="group" aria-label="Результаты поиска">${rows.length?buttonVal('part','places','Места · '+rows.length,!showPosts):''}${found.length?buttonVal('part','posts','Обзоры · '+found.length,showPosts):''}</div>
 ${!showPosts&&rows.length?modeSwitch(mode):''}</div>
 <div role="status" class="sr">${count(rows.length)} · ${pubCount(found.length)}</div>
 ${related.length?`<div class="inline-matches">${related.map(([s,n])=>textLink(s,n,'ArrowUpRight')).join('')}</div>`:''}
 ${showPosts?found.slice(0,cap).map(a=>articleLine(a,{q,picture:false})).join('')+moreRows(found.length,cap):renderCards(rows,{q,mode,cap})}
 ${!showPosts&&found.length?btn('part','Смотреть обзоры · '+found.length+' '+icon('ArrowRight',19),'paper-link end-results','data-value="posts"'):''}
 </div>`;
}
export function searchPage(r){
 const q=getQuery(r);
 return `<section class="search-page">
 <div class="query-shell">${goBack()}${field(q)}</div>
 <h1 class="sr">Поиск</h1>
 <div id="dynamic">${searchResults(r)}</div></section>`;
}
export const archiveTypes=[['','Все'],['reading','С текстом'],['video','Видео'],['linked','С местом']];
const depth=a=>owner[a.id]?2:/без подписи/i.test(a.title)?0:1;
const datedDesc=(a,b)=>(b.date||'').localeCompare(a.date||'')||depth(b)-depth(a);
function archivePool(r){
 const q=getQuery(r),format=r.params.get('format'),platform=r.params.get('source');
 const selected=(format==='later'?lib.later.map(id=>post[id]):posts).filter(a=>(platform==='tg'?a.platform==='Telegram':platform==='dz'?a.platform==='Дзен':true)&&(format==='video'?a.type==='видео':format==='reading'?texts[a.id]:format==='linked'?owner[a.id]:true));
 if(format==='later'){
  const matching=new Set(q?searchPosts(q,selected):selected);
  return selected.filter(a=>matching.has(a));
 }
 selected.sort(datedDesc);
 return q?searchPosts(q,selected).sort(datedDesc):selected;
}
const month=new Intl.DateTimeFormat('ru-RU',{month:'long',year:'numeric',timeZone:'Asia/Yekaterinburg'});
const periodOf=a=>a.date?month.format(new Date(a.date)).replace(/ г\.$/,''):'Дата не указана';
function archiveBatch(pool,start,cap,q,format){
 if(format==='later')return pool.slice(start,cap).map(a=>articleLine(a,{q,picture:!q})).join('');
 let last=start>0?periodOf(pool[start-1]):'';
 return pool.slice(start,cap).map(a=>{
  const period=periodOf(a);
  const head=period===last?'':`<h2 class="month">${esc(period[0].toUpperCase()+period.slice(1))}</h2>`;
  last=period;
  return head+articleLine(a,{q,picture:!q});
 }).join('');
}
export function archiveHits(r){
 const q=getQuery(r),format=r.params.get('format'),platform=r.params.get('source');
 const cap=pageSize(r),pool=archivePool(r);
 if(format==='later'&&!lib.later.length)return empty('Здесь пока пусто','Открой публикацию и нажми «На потом». Сюда можно отложить видео или длинный обзор.',btn('reset-all','Ко всем публикациям','primary'),'Clock3');
 return `<div class="arch-meta"><span role="status">${pubCount(pool.length)}</span>${q||format||platform?btn('reset-all','Сбросить','paper-link'):''}</div>`+
 (!pool.length?empty('Нет таких публикаций','Проверь запрос или измени фильтры.',btn('reset-all','Показать весь архив','primary'),'SearchX'):archiveBatch(pool,0,cap,q,format)+moreRows(pool.length,cap));
}

// Keep previously rendered rows intact. Reopening a URL renders the same
// prefix of the same result set in one pass, including monthly headings.
export function appendPage(r,button){
 const root=button.closest('#dynamic'),end=button.closest('.show-next');
 if(!root||!end)return;
 const stack=el('.card-stack',root);
 const start=els(stack?'.place-card':'.article-line',root).length;
 const q=getQuery(r),cap=pageSize(r);
 let html,total;
 if(r.page==='archive'){
  const pool=archivePool(r);
  total=pool.length;html=archiveBatch(pool,start,cap,q,r.params.get('format'));
 }else if(!stack){
  const refs=matchRefs(q,search(q));
  total=refs.length;html=refs.slice(start,cap).map(a=>articleLine(a,{q,picture:false})).join('');
 }else{
  const rows=r.page==='search'?search(q):candidates(r);
  total=rows.length;html=cardBatch(rows,start,cap,{q,mode:modeOf(r),numbers:r.page==='collection'});
 }
 if(stack)stack.insertAdjacentHTML('beforeend',html);
 else end.insertAdjacentHTML('beforebegin',html);
 end.outerHTML=moreRows(total,cap);
 return els('.place-card .card-link,.article-line',root)[start];
}
export function archivePage(r){
 const q=getQuery(r),source=r.params.get('source');
 return shell(`<div class="directory-grid"><aside class="directory-intro">
 ${eyebrow('Telegram и Дзен')}<h1>Архив <em>Тани</em></h1>
 <p>${pubCount(posts.length)}. Часть материалов можно прочитать здесь, остальные откроются у автора.</p>
 ${field(q,'Найти в публикациях')}
 <div class="arch-filter">${archiveTypes.map(([k,t])=>tag('format',t,(r.params.get('format')||'')===k,`data-value="${k}"`)).join('')}${lib.later.length||r.params.get('format')==='later'?tag('format','На потом · '+lib.later.length,r.params.get('format')==='later','data-value="later"','Clock3'):''}</div>
 <label class="under-select"><select id="source" aria-label="Площадка"><option value="">Все площадки</option><option value="tg" ${source==='tg'?'selected':''}>Telegram</option><option value="dz" ${source==='dz'?'selected':''}>Дзен</option></select>${icon('ChevronDown',17)}</label>
 </aside><section id="dynamic">${archiveHits(r)}</section></div>`,'archive-page');
}
export function renderQuery(r){
 if(r.page==='search')return searchResults(r);
 if(r.page==='archive')return archiveHits(r);
 return filtered(r);
}
