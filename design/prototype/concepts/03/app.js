import {init,route,refresh,brand,back,profile,mark,shot,pubList,thumbnails,cover,placeLink,savedPlaces,outside,reviewBtn,setPic,noResult,chosenPost} from '../common.js';
import {esc,two,icon,btn,link,label,place,places,cat,cats,sets,setBy,inCat,inSet,imageAt,photo,el,els,search,count,type,hrefFor,locationOf,gestures,pubFor,fragment,texts} from '../../assets/core.js';

const name='Ещё идея';
const word=()=>brand('amazing<span>ekb</span>');
const storyItems=key=>setBy[key]?inSet(key):cat[key]?inCat(key):inSet('den-dlya-sebya');
function active(){
 const {params}=locationOf();
 const wanted=params.get('theme'),theme=(cat[wanted]||setBy[wanted])?.slug||'den-dlya-sebya',items=storyItems(theme);
 const n=Math.abs(parseInt(params.get('n'),10)%items.length)||0;
 return {n,items,p:items[n],theme,title:(setBy[theme]||cat[theme]).title}
}
function top(){
 return `<header>${word()}<nav>${link('explore',icon('Search',23)+'<span>Найти</span>','icon',label('Поиск мест'))}${link('saved',icon('BookMarked',23)+'<span>Избранное</span>','icon',label('Избранное'))}</nav></header>`
}
const situation=(key,current=false)=>{
 const s=setBy[key]||cat[key],items=storyItems(key);
 return link(hrefFor('home',{theme:key}),`<div>${photo(setBy[key]?setPic(s):cover(items[0]),'','',true)}</div><span>${esc(s.title)}<small>${count(items.length)}</small></span>${icon(current?'Check':'ArrowUpRight',20)}`,'situation',current?'aria-current="true"':'')
};
function content(){
 const {p,items,n,title,theme}=active();
 return `<section class="reel" aria-label="Идеи для отдыха">
   <div class="cover-c ${['eco-float','tvoy-tai'].includes(p.slug)?'inset':''}">${p.cover?photo(cover(p),p.title,'',false,true):'<div class="without-photo">Без фото</div>'}</div>
   <div class="c-layer">
    <div class="segments" role="progressbar" aria-label="Идеи" aria-valuemin="1" aria-valuemax="${items.length}" aria-valuenow="${n+1}" aria-valuetext="${n+1} из ${items.length}">${items.map((_,i)=>`<i class="${i<=n?'lit':''}"></i>`).join('')}</div>
    <div class="top-mobile">${top()}</div>
    <div class="theme">${link('explore',esc(title)+' '+icon('ChevronDown'),'choose',label('Сменить тему — '+title))}
      <span>${two(n+1)} / ${two(items.length)}</span></div>
    <div class="spacer"></div>
    <div class="details-c" aria-live="polite"><div class="types"><div class="mobile-signature">${profile()}</div>${link('home?theme='+p.categorySlugs[0],esc(type(p)))} ${mark(p)}</div><span class="key-descriptor">${esc(type(p))}</span>
     <h1>${placeLink(p,esc(p.title))}</h1><p>${esc(p.description)}</p>
    </div>
    <div class="keys">${items.length>1?btn('earlier',icon('ArrowLeft',21),'disc',label('Предыдущая идея'))+btn('another',icon('RefreshCw',19)+'Ещё идея','primary'):link('explore','Другая тема','primary')}
     ${placeLink(p,'О месте'+icon('ArrowUpRight',20),'secondary')}</div>
  </div></section>
  <aside><div class="top-desktop">${top()}</div>
  <div class="moods"><h2>Сменить планы</h2>
   ${sets.map(x=>situation(x.slug,x.slug===theme)).join('')}
   ${link('explore','Все темы '+icon('ArrowRight'),'all-themes')}
  </div>${profile()}</aside>`;
}
function resultCards(value){
 const hits=search(value);
 return hits.length?hits.map(({p,hit,bodyHit})=>placeLink(p,photo(cover(p),'','',true)+`<span>${esc(p.title)}<small>${esc(hit?fragment(bodyHit?texts[hit.id]:hit.title,value,93):type(p))}</small></span>${icon('ArrowUpRight',21)}`,'situation')).join(''):noResult();
}
function choices(){
 return `<div class="choices-c"><div><h2>Подборки</h2>${sets.map(x=>situation(x.slug)).join('')}</div><div><h2>Категории</h2><div class="types-list">${cats.map(c=>link('home?theme='+c.slug,esc(c.title))).join('')}</div></div></div>`
}
function render({page,id,params}){
 if(page==='home')return `<div class="experience">${content()}</div>`;
 const q=params.get('q')||'',p=place[id];
 let inner='';
 if(page==='explore')inner=`<h1>Что в планах?</h1><div class="search-c">${icon('Search')}<input value="${esc(q)}" aria-label="Искать" placeholder="Место или деталь из обзора" type="search">${btn('clear',icon('X'),'icon',label('Очистить'))}</div><section id="results">${q?resultCards(q):choices()}</section>${profile()}`;
 else if(page==='saved')inner=`<h1>Избранное</h1><div class="saved-c">${savedPlaces().map(p=>`<div>${placeLink(p,photo(cover(p),'','',true)+'<strong>'+esc(p.title)+'</strong>')}${mark(p)}</div>`).join('')||link('home','Здесь пока пусто. К идеям '+icon('ArrowRight'),'all-themes')}</div>`;
 else if(page==='place'&&p){
  const a=chosenPost(p);
  inner=`<article class="place-c"><div>${shot(p,cover(p))}${thumbnails(p)}</div><section><div class="types"><span>${esc(type(p))}</span>${mark(p,true)}</div><h1>${esc(p.title)}</h1><p>${esc(p.description)}</p>
   <div class="actions">${reviewBtn(p)}${outside(p)}</div>
   ${texts[a.id]?`<blockquote>${fragment(texts[a.id],q,165).split('\n').map(esc).join('<br>')}</blockquote>`:''}${pubList(p)}</section></article>`;
 }else return;
 return `<div class="inside-c">${top()}${back()}${inner}</div>`
}
function cycle(delta){
 const {n,items,theme}=active();
 if(items.length<2)return;
 const focus=document.activeElement?.dataset.act;
 route.update(hrefFor('home',{theme,n:(n+delta+items.length)%items.length}));
 const exp=el('.experience');if(!exp)return;
 exp.classList.toggle('reverse',delta<0);
 const fragment=document.createElement('template');fragment.innerHTML=content();
 el('.reel').replaceWith(el('.reel',fragment.content));
 document.title=active().p.title+' · Amazing EKB';
 if(focus)el('[data-act="'+CSS.escape(focus)+'"]')?.focus({preventScroll:true});
}
function input(node){
 if(node.type!=='search')return;const q=node.value;
 route.update(hrefFor('explore',{q}));el('#results').innerHTML=q?resultCards(q):choices()
}
init({name,render,input,after(r){
 if(r.page==='home')gestures(el('.experience'),cycle)
},key(e){if(locationOf().page==='home'&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();cycle(e.key==='ArrowLeft'?-1:1)}},
 action(act){if(act==='earlier'||act==='another')cycle(act==='earlier'?-1:1);if(act==='clear'){const i=el('input');i.value='';input(i);i.focus()}},
 saved(){if(locationOf().page==='saved')refresh()}});
