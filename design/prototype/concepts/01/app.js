import {init,route,brand,back,profile,art,pubList,shot,thumbnails,mark,savedPlaces,placeLink,cover,outside,noResult,reviewBtn,setPic,byline,refresh,chosenPost} from '../common.js';
import {esc,btn,icon,label,link,place,places,cat,cats,sets,setBy,inSet,inCat,pubFor,photo,two,search,el,count,locationOf,hrefFor,fragment,texts,imageAt,paired} from '../../assets/core.js';

const name='Городской журнал';
function header(current){
 const nav=[['home','Журнал','BookOpen'],['categories','Категории','LayoutGrid'],['collections','Подборки','Layers'],['saved','Избранное','Bookmark']];
 return `<header class="mast">${profile()}${brand('Amazing EKB')}<div class="head-side">${link('search',icon('Search')+'<span>Поиск</span>','icon',label('Поиск'))}${link('saved',icon('Bookmark'),'icon',label('Избранное'))}</div></header>
 <nav class="nav-a" aria-label="Основное меню">${nav.map(([to,t,i])=>link(to,icon(i)+t,'',current===to?'aria-current="page"':'')).join('')}</nav>`;
}
const pointer=()=>`<span class="red-arrow">${icon('ArrowUpRight',22)}</span>`;
const stripe=(title,url,text,source)=>link(url,`<span class="stripe-shot">${photo(source,'','',true,true)}</span><span><small>${esc(text)}</small><strong>${esc(title)}</strong></span>${icon('ArrowUpRight',19)}`,'stripe');
function home(){
 return `<article class="issue">
 <div class="cover-text">
   ${art('stamp','stamp')}
   <div class="eyebrow">Завтраки · 7 мест</div>
   <h1>${link('collection/utro-bez-speshki','Утро <em>без спешки</em>')}</h1>
   <p>Вафли в Engels, кофе в GUSSi и ещё пять поводов встретиться за завтраком.</p>
   ${link('collection/utro-bez-speshki','Открыть подборку '+icon('ArrowRight',25),'red-link')}
 </div>
 ${link('collection/utro-bez-speshki',photo(imageAt(place.gussi,5),'На завтрак в GUSSi','',false,true)+'<span>Фото · GUSSi</span>','main-shot')}
 <aside><h2 class="index-name">Ещё в выпуске</h2>
 ${stripe('Бани и термы','category/baths','4 места',place['sanduny-ural'].cover)}
 ${stripe('Вечер вдвоём','collection/vecher-vdvoem','Подборка',imageAt(place.breadway,1))}
 ${stripe('За городом','category/countryside','5 мест',place['leto-na-zavode'].cover)}
 ${link('categories','Все категории '+icon('ArrowRight',18),'more')}
 </aside></article>
 <section class="notes"><div class="eyebrow">Из записок Тани</div><h2>Место <em>в деталях</em></h2>
 <div class="features">${['pankoff-bakery','sanduny-ural','ogni'].map(slug=>{const p=place[slug];return placeLink(p,photo(slug==='pankoff-bakery'?imageAt(p,4):cover(p),'')+`<div class="row"><h3>${esc(p.title)}</h3>${pointer()}</div><p>${esc(pubFor(p)[0].title)}</p>`)}).join('')}</div></section>`
}
function listing(rows,q=''){
 return rows.length?rows.map(({p,hit,bodyHit},i)=>{
 const a=hit||pubFor(p)[0];
 return `<div class="article-row"><span class="ord">${two(i+1)}</span>${placeLink(p,`<div class="article-thumb">${photo(cover(p),'','',true,i<3)}</div><div><h2>${esc(p.title)}</h2><p>${esc(q?(bodyHit?fragment(texts[a.id],q):a.title):p.description)}</p><small>${byline(a)}</small></div>`)}${mark(p)}</div>`}).join(''):noResult()
}
function render({page,id,params}){
 let view='',cur=page;
 const p=place[id],q=params.get('q')||'';
 if(page==='home')view=home();
 else if(page==='categories'||page==='collections'){
  const c=page==='categories';
  view=`<section class="inside">${back()}<div class="intro-a"><div><small>По Екатеринбургу и окрестностям</small><h1>${c?'Категории':'Подборки'}</h1></div>${art('stamp')}</div>
  <div class="directories">${(c?cats:sets).map((s,i)=>stripe(s.title,(c?'category/':'collection/')+s.slug,count((c?inCat(s.slug):inSet(s.slug)).length),c?cover(inCat(s.slug)[0]):setPic(s))).join('')}</div></section>`
 }else if((page==='category'&&cat[id])||(page==='collection'&&setBy[id])){
  const c=page==='category',s=c?cat[id]:setBy[id],items=c?inCat(id):inSet(id);
  cur=c?'categories':'collections';
  view=`<section class="inside">${back('Назад',cur)}<div class="intro-a"><div><small>${count(items.length)} · ${c?'Категория':s.eyebrow}</small><h1>${esc(s.title)}</h1><p>${esc(s.description)}</p></div>${art('stamp')}</div><div class="articles">${listing(items.map(p=>({p})))}</div></section>`
 }else if(page==='place'&&p){
  const a=chosenPost(p);const s=paired(p)[0];
  view=`<section class="inside">${back('Назад','category/'+p.categorySlugs[0])}<article class="place-a"><div>${shot(p,cover(p))}${thumbnails(p)}</div>
  <div><div class="row">${link('category/'+p.categorySlugs[0],cat[p.categorySlugs[0]].title,'eyebrow')}${mark(p)}</div><h1>${esc(p.title)}</h1><p>${esc(p.description)}</p>
  <div class="inline-a">${reviewBtn(p)}${outside(p)}</div>
  ${texts[a.id]?`<blockquote>«${esc(q?fragment(texts[a.id],q):texts[a.id].split('\n').filter(s=>s.trim()&&s.length<225&&s.length>44&&!s.startsWith(a.title.slice(0,30)))[0]||a.title)}»<cite>Таня Стрельчук · ${byline(a)}</cite></blockquote>`:''}
  ${pubList(p)}${s?stripe(s.title,'collection/'+s.slug,'В подборке',setPic(s)):''}</div></article></section>`
 }else if(page==='search'||page==='saved'){
  const fav=page==='saved';
  view=`<section class="inside">${back()}<h1>${fav?'Избранное':'Поиск'}</h1>
  ${fav?'':`<div class="finder">${icon('Search')}<input type="search" placeholder="Место или деталь обзора" aria-label="Поиск" value="${esc(q)}">${btn('clear',icon('X'),'icon',label('Очистить'))}</div>`}
  <div class="articles" id="hits">${fav&&!savedPlaces().length?`<div class="empty-msg">Сохраняй места из журнала, чтобы вернуться к ним позже. ${link('home','К журналу '+icon('ArrowRight'),'red-link')}</div>`:listing(search(q,fav?savedPlaces():places),q)}</div></section>`
 }else return;
 return header(cur)+view;
}
function input(b){
 if(b.type!=='search')return;
 const q=b.value;route.update(hrefFor('search',{q}));el('#hits').innerHTML=listing(search(q),q);
}
init({name,render,after(r,kind){if(r.page==='search'&&kind==='forward')el('input')?.focus({preventScroll:true})},input,action(act){if(act==='clear'){const b=el('input');b.value='';input(b);b.focus()}},saved(){if(locationOf().page==='saved')refresh()}});
