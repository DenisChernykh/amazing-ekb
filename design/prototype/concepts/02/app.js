import {init,route,refresh,brand,back,art,mark,profile,pubList,placeLink,shot,cover,savedPlaces,outside,reviewBtn,thumbnails,noResult} from '../common.js';
import {esc,two,icon,btn,link,label,place,places,cats,cat,sets,setBy,catIcons,inCat,inSet,photo,count,type,pubCount,el,els,search,hrefFor,locationOf,fragment,texts,highlight,distinct} from '../../assets/core.js';

const name='Указатель';
const criterion=(p,filter)=>filter==='map'?!!p.mapsUrl:filter==='series'?p.publicationIds.length>1:true;
const categories=()=>['coffee','restaurants','baths','countryside','family','culture','workshops','spa','walks','pools','pastry','animals','active','hotels','delivery','foodhalls','bars','fitness','beauty','flowers','shops','catering'].map(s=>cat[s]);
const allAlpha=()=>[...places].sort((a,b)=>a.title.localeCompare(b.title,'ru',{numeric:true}));
function mast(page){
 return `<div class="top">${brand('amazing<span>ekb</span>')}${link('saved',icon('Bookmark')+'<span>Избранное</span>','icon',label('Избранное'))}</div>`;
}
function ribbon(){
 return `<section class="cover-b">${mast()}${art('panorama','skyline')}${btn('author',`Гид Тани Стрельчук <span>${icon('TramFront',22)}</span>`,'by')}</section>`
}
function searchbox(q=''){
 return `<div class="search-b">${icon('Search',24)}<input type="search" aria-label="Найти место или обзор" placeholder="Найти место или обзор" value="${esc(q)}">${btn('clear',q?icon('X'):'<kbd>⌘ K</kbd>','icon',label(q?'Очистить':'К поиску'))}</div>`;
}
function filters(f=''){
 return `<div class="filter-b">${[['','Все'],['map','С картой'],['series','2+ обзора']].map(([v,t])=>btn('filter',t,'',`aria-pressed="${f===v}" data-filter="${v}"`)).join('')}</div>`;
}
function tabbar(page){
 return `<nav class="b-nav">${[['home','Категории'],['alpha','А–Я'],['collections','Подборки']].map(([to,t])=>link(to,t,'',page===to?'aria-current="page"':'')).join('')}</nav>`;
}
function directory(page){
 const isSet=page==='collections';
 return `<div class="dir">${(isSet?sets:categories()).map((item,i)=>{
  const matches=isSet?inSet(item.slug):inCat(item.slug);
  const img=isSet?photo(item.cover,'','',true):icon(catIcons[item.slug],32);
  return link((isSet?'collection/':'category/')+item.slug,`<span class="sign">${img}</span><span class="dir-title">${esc(item.title)}</span><span class="dir-no">${two(matches.length)}</span>${icon('ArrowRight',25)}`,'dir-line',`data-preview="${item.slug}"`)
 }).join('')}</div>`;
}
function suggestions(slug,isSet=false){
 const items=isSet?inSet(slug):inCat(slug);
 return items.slice(0,3).map(p=>placeLink(p,photo(cover(p),'','',true)+`<span>${esc(p.title)}</span>`)).join('');
}
function hits(page,id,q,filter){
 let pool=page==='category'?inCat(id):page==='collection'?inSet(id):page==='saved'?savedPlaces():allAlpha();
 if(page==='saved'&&!pool.length)return `<div class="empty-msg"><h2>Здесь пока пусто</h2><p>Нажми на закладку у названия места.</p>${link('home','К указателю '+icon('ArrowRight'),'go-back')}</div>`;
 const hits=search(q,pool.filter(p=>criterion(p,filter)));
 if(!hits.length&&q&&['category','collection','saved'].includes(page))return `<div class="empty-msg"><h2>В этом разделе нет совпадений</h2>${link(hrefFor('home',{q}),'Искать по всему гиду '+icon('ArrowRight'),'go-back')}${btn('clear','Очистить поиск и фильтр','go-back')}</div>`;
 if(!hits.length)return filter?`<div class="empty-msg"><h2>Нет совпадений</h2><p>Сними фильтр, чтобы увидеть больше мест.</p>${btn('filter','Сбросить фильтр','go-back','data-filter=""')}</div>`:noResult();
 let prev='';
 return `<div class="loc-count">${count(hits.length)}</div>`+hits.map(({p,hit,bodyHit},i)=>{
  const first=p.title[0].toUpperCase(),initial=page==='alpha'&&!q&&first!==prev?`<h2 class="letter">${first}</h2>`:'';
  prev=first;
  return initial+`<div class="item-b">${placeLink(p,photo(cover(p),'','',true,i<4)+`<div><h3>${esc(p.title)}</h3><p>${q&&hit?highlight(fragment(bodyHit?texts[hit.id]:hit.title,q,105),q):esc(p.description)}</p><small>${pubCount(p.publicationIds.length)} ${p.mapsUrl?' · С картой':''}</small></div>`)}${mark(p)}</div>`
 }).join('')
}
function catalogue({page,id,params}){
 const q=params.get('q')||'',f=params.get('f')||'';
 const home=page==='home'||page==='collections'||page==='alpha',isSet=page==='collections';
 const first=isSet?sets[0]:categories()[0];
 const intro=home?'Указатель':page==='saved'?'Избранное':(page==='collection'?setBy[id]:cat[id])?.title;
 if(!intro)return;
 return `<div class="index-layout ${home?'':'sub-b'}"><aside>${home?ribbon():mast()}
   ${home?'':back('Назад',page==='collection'?'collections':'home')}
   <h1 class="${home?'sr':''}">${esc(intro)}</h1>${searchbox(q)}
   ${home?`<div id="peek" ${page==='alpha'||q?'hidden':''}><div class="ticker">${icon('ArrowDownRight',18)} <span>${esc(first.title)}</span></div><div class="peeks">${suggestions(first.slug,isSet)}</div></div>`:`<p class="hint-b">${esc((setBy[id]||cat[id])?.description||'Сохранённые места доступны в этом браузере.')}</p>${art('panorama','endline')}`}
  </aside><section class="entries">${home?tabbar(page):''}
  <div id="facets" ${home&&!q&&page!=='alpha'?'hidden':''}>${filters(f)}</div>
  <div id="results">${home&&page!=='alpha'&&!q?directory(page):hits(page,id,q,f)}</div>
 </section></div>`;
}
function render(r){
 if(r.page!=='place')return catalogue(r);
 const p=place[r.id]; if(!p)return;
 return `<div class="object-b">${mast()}<div class="bar-b">${back('Назад','category/'+p.categorySlugs[0])}${mark(p,true)}</div>
 <article><section><div class="ticket">${link('category/'+p.categorySlugs[0],icon(catIcons[p.categorySlugs[0]],24)+' '+esc(type(p)))}<span>${pubCount(p.publicationIds.length)}</span></div><h1>${esc(p.title)}</h1><p>${esc(p.description)}</p>
 <div class="acts-b">${reviewBtn(p)}${outside(p)}</div>
 <div class="mobile-pic">${shot(p)}${thumbnails(p)}</div>
 ${pubList(p)}
 </section><div class="desktop-pic">${shot(p)}${thumbnails(p)}</div></article></div>`;
}
function update(filter){
 const {page,id,params}=locationOf(),q=el('.search-b input').value,f=filter??params.get('f')??'';
 const dir=['home','collections'].includes(page)&&!q;
 route.update(hrefFor(page+(id?'/'+id:''),{q,f:dir?'':f}));
 const clear=el('.search-b button');
 clear.innerHTML=q?icon('X'):'<kbd>⌘ K</kbd>';clear.title=q?'Очистить':'К поиску';clear.setAttribute('aria-label',clear.title);
 const facets=el('#facets');
 facets.hidden=dir;els('[data-filter]',facets).forEach(b=>b.setAttribute('aria-pressed',b.dataset.filter===f));
 el('#results').innerHTML=dir?directory(page):hits(page,id,q,f);
 if(el('#peek'))el('#peek').hidden=!dir;
 if(scrollY>80&&innerWidth>=870)scrollTo(0,0)
}
function peek(e){
 const slug=e.target.closest('[data-preview]')?.dataset.preview;
 const row=el('#peek');
 if(!row||!slug||slug===row.dataset.key)return;
 row.dataset.key=slug;
 el('.ticker span',row).textContent=(cat[slug]||setBy[slug]).title;
 el('.peeks',row).innerHTML=suggestions(slug,!!setBy[slug])
}
document.addEventListener('pointerover',e=>{if(e.pointerType==='mouse')peek(e)});
document.addEventListener('focusin',peek);
init({name,render,action(act,node){
 if(act==='filter')update(node.dataset.filter);
 if(act==='clear'){const i=el('input');i.value='';update('');i.focus()}
},input(i){if(i.type==='search')update()},key(e){
 if((e.metaKey||e.ctrlKey)&&e.code==='KeyK'&&el('input')){e.preventDefault();el('input').focus()}
 if(e.key==='Escape'&&el('input:focus')){el('input').value='';update('')}
},saved(){if(locationOf().page==='saved')refresh()}});
