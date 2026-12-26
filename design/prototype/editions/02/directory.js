import {esc,el,icon,btn,label,link,asset,places,cat,catIcons,inCat,inSet,sets,search,searchPosts,hrefFor,two,count,pubCount,photo,date,texts} from '../../assets/core.js';
import {bookmarkCount,lib,pinpoint} from '../../final/state.js';
import {author,placeImage,setArt,primary,textLink,articleLine,card,empty,goBack} from '../../final/ui.js';
import {getQuery} from '../../final/library.js';

const order='coffee restaurants baths countryside family culture workshops spa walks pools pastry animals active hotels delivery foodhalls bars fitness beauty flowers shops catering'.split(' ');
const split=[['home','Категории'],['alpha','А–Я'],['collections','Подборки'],['archive','Обзоры']];
const timetable=[['home','Указатель','List'],['search','Поиск','Search'],['compare','Сравнить','ArrowLeftRight'],['plan','Позвать','UsersRound'],['my','Мои','Bookmark']];
const sections=[['catalog','Места'],['collections','Подборки'],['archive','Обзоры'],['pick','Подобрать'],['compare','Сравнить'],['plan','Позвать'],['my','Мои']];
const ticket=()=>link('about','<span>Гид Тани Стрельчук</span>'+icon('TramFront',23),'d-ticket',label('Гид Тани Стрельчук · Об авторе'));
const bigLogo=()=>`<h1 class="d-logo" aria-label="Amazing EKB · Гид по Екатеринбургу">amazing<span>ekb</span></h1>`;
const smallLogo=()=>link('home','amazing ekb','d-small-logo',label('Amazing EKB · Указатель'));
const panorama=()=>`<img class="d-sky" src="${asset('panorama')}" alt="Екатеринбург. Панорама городского пруда" fetchpriority="high">`;
const savedNum=()=>`<b class="saved-count" aria-hidden="true" ${bookmarkCount()?'':'hidden'}>${bookmarkCount()}</b>`;
const planCount=()=>`<b class="d-plan-num" aria-hidden="true" ${lib.plan.length?'':'hidden'}>${lib.plan.length}</b>`;
const number=n=>`<b class="d-comp-num" aria-hidden="true" ${n?'':'hidden'}>${n}</b>`;
const attrs=(s,q)=>s===q?'aria-current="page"':'';
export const categories=()=>order.map(k=>cat[k]).filter(Boolean);
export function transit(r,{current,back,footer},n){
 const index=r.page==='home';
 const active=r.page==='invite'||r.page==='plan'?'plan':r.page==='alpha'?'catalog':current;
 const selected=active==='catalog'||active==='collections'||active==='archive'||active==='pick'?'home':active;
 const countFor=k=>k==='my'?savedNum():k==='compare'?number(n):k==='plan'?planCount():'';
 const action=link('search',icon('Search',21),'mini',label('Поиск'));
 const top=`<header class="d-top">${goBack(back)}${smallLogo()}
  <nav class="main-nav d-desktop" aria-label="Указатель">${sections.map(([k,t])=>link(k,t+countFor(k),'',attrs(active,k))).join('')}</nav>
  ${action}${link('about',icon('UserRound',20),'mini d-profile',label('Об авторе'))}</header>`;
 const bottom=`<nav class="main-nav bottom d-mobile" aria-label="Основное меню">${timetable.map(([k,t,i])=>link(k,icon(i,21)+`<span>${t}</span>`+countFor(k),'',attrs(selected,k))).join('')}</nav>`;
 const returnTo=index?'':`<div class="d-ret"><div>${goBack(back)}${link('home',icon('List',17)+' Указатель')}</div>${author()}</div>`;
 return {header:index?'':top,top:returnTo,bottom,footer:footer.replace('Все публикации','Архив обзоров')};
}
const access=()=>link('catalog/all','Все '+places.length+icon('ArrowUpRight',15),'d-all',label('Все '+count(places.length)));
export const tabs=active=>`<nav class="d-tabs" aria-label="Разделы гида">${split.map(([k,t])=>link(k,t,'',attrs(active,k))).join('')}${active==='home'?access():''}</nav>`;
export const pickLink=()=>link('pick',icon('ListChecks',22)+'<strong>Подобрать по условиям</strong>'+icon('ArrowUpRight',19),'d-pick-link');
function directory(){
 return categories().map(c=>link('category/'+c.slug,`<span class="d-sign">${icon(catIcons[c.slug],32)}</span><span>${esc(c.title)}</span><small>${two(inCat(c.slug).length)}</small>${icon('ArrowRight',23)}`,'d-row',`data-peek="${c.slug}"`)).join('');
}
function thumbnails(slug){
 const list=inCat(slug);
 return `<div class="d-peek-head">${link('category/'+slug,icon('ArrowDownRight',17)+esc(cat[slug].title))}${list.length>1?link('compare/'+list.slice(0,3).map(p=>p.slug).join(','),(list.length===2?'Сравнить два':'Сравнить три')+' '+icon('ArrowLeftRight',16),'d-three'):''}</div>
 <div class="d-samples">${list.slice(0,3).map(p=>link('place/'+p.slug,`<span>${placeImage(p,'',true,true)}</span>${esc(p.title)}`)).join('')}</div>`;
}
const navigation=()=>`<div class="d-nav-tail">${textLink('catalog/all','Все '+count(places.length),'ArrowRight')+textLink('ideas','Случайное место','Shuffle')}</div>`;
function directoryTitle(){
 return `<div class="d-banner"><div class="d-logoline">${bigLogo()}<span class="d-city">Екатеринбург</span><div class="d-home-nav">
 ${link('my',icon('Bookmark',21)+'<span>Мои места</span>'+savedNum(),'d-eye',label('Мои места'))}
 ${link('plan',icon('UsersRound',21)+'<span>Позвать</span>'+planCount(),'d-eye',label('Позвать друзей'))}
 </div></div>${panorama()}${ticket()}</div>`;
}
function simpleSearch(q){
 return `<div class="d-find input-row">${icon('Search',23)}<input type="search" id="d-query" aria-label="Найти место или обзор" autocomplete="off" maxlength="96" enterkeyhint="search" placeholder="Найти место или обзор" value="${esc(q)}">
 ${btn('d-clear',icon('X',19),'mini',label('Очистить поиск')+(q?'':' hidden'))}<kbd ${q?'hidden':''}>⌘ K</kbd></div>`;
}
// A result has two distinct destinations. Its title and picture lead to the
// venue. The dated link after it goes straight to the author's words.
function matchingCard(m,q,i){
 const row=card(m.p,{...m,q,eager:i<3});
 const a=m.hit;
 if(!a)return row;
 const line=pinpoint(a,q).split('.')[1];
 const caption=texts[a.id]?'Обзор':a.type==='видео'?'Видео':'Публикация';
 const labelText=caption+' · '+(a.date?date(a.date,true):a.platform);
 const jump=link(hrefFor('post/'+a.id,{q,line}),icon(texts[a.id]?'BookOpen':'ArrowUpRight',16)+esc(labelText)+icon('ArrowRight',15),'d-inline-post',label(labelText+' · '+m.p.title));
 return row.replace('</article>',jump+'</article>');
}
function matching(q){
 const hits=search(q),reviews=searchPosts(q);
 const categoriesFound=categories().filter(c=>c.title.toLowerCase().includes(q.toLowerCase()));
 const related=categoriesFound.length?`<div class="d-chips">${categoriesFound.slice(0,3).map(c=>textLink('category/'+c.slug,c.title,'ArrowUpRight')).join('')}</div>`:'';
 if(!hits.length&&!reviews.length)return related+empty('Совпадений нет','Попробуй короче. Например, «вафли» или «бассейн».',btn('d-clear','Очистить поиск','secondary'),'SearchX');
 const all=hrefFor('search',{q}),posts=hrefFor('search',{q,part:'posts'});
 const amount=reviews.length?link(posts,'<span>'+pubCount(reviews.length)+'</span>'+icon('ArrowUpRight',15),'d-review-count'):pubCount(0);
 return `<div class="d-lookup">${related}<div class="d-result-caption"><span role="status">${count(hits.length)} · ${amount}</span>${textLink(all,'Все результаты')}</div>
 ${hits.slice(0,5).map((m,i)=>matchingCard(m,q,i)).join('')}
 ${reviews.length?`<div class="d-section-label">${textLink(posts,'В обзорах · '+reviews.length)}</div>${reviews.slice(0,3).map(a=>articleLine(a,{q})).join('')}`:''}
 ${hits.length>5||reviews.length>3?primary(all,'Ещё результаты'):''}</div>`;
}
const indexContent=q=>q.trim()?matching(q.trim()):tabs('home')+directory()+navigation();
export function landing(r,n){
 const q=getQuery(r);
 return `<div class="d-index">
 <div class="d-left">${directoryTitle()}${simpleSearch(q)}
 <div class="d-route-bar">${pickLink()}${access()}${link('compare',icon('ArrowLeftRight',19)+'<span>Сравнить</span>'+number(n),'d-c-link')}</div>
 <div id="d-peek" ${q.trim()?'hidden':''}>${thumbnails(order[0])}</div>
 </div><section class="d-right" aria-label="Каталог" id="d-results">${indexContent(q)}</section>
 </div>`;
}
export function homeInput(node,ctx){
 const q=node.value.slice(0,96);
 ctx.route.textEntry(hrefFor('home',{q}));
 el('.d-find .mini').hidden=!q;
 el('.d-find kbd').hidden=!!q;
 el('#d-peek').hidden=!!q.trim();
 el('#d-results').innerHTML=indexContent(q);
}
export function peek(e){
 const a=e.target.closest?.('[data-peek]'),box=el('#d-peek');
 if(!a||!box||box.hidden||box.dataset.slug===a.dataset.peek||!matchMedia('(min-width:901px)').matches)return;
 box.dataset.slug=a.dataset.peek;
 box.innerHTML=thumbnails(a.dataset.peek);
}
const compareName=(a,b)=>a.title.localeCompare(b.title,'ru',{numeric:true});
const initial=p=>p.title[0].toUpperCase();
export function alpha(r){
 const sorted=places.slice().sort(compareName);
 const groups=[...new Set(sorted.map(initial))];
 const letter=groups.find(k=>encodeURIComponent(k)===r.id)||'';
 const subset=letter?sorted.filter(p=>initial(p)===letter):sorted;
 const alphabet=(regex,title)=>`<span class="d-abc-line">${title?`<small>${title}</small>`:link('alpha','Все','',attrs('',letter))}${groups.filter(k=>regex.test(k)).map(k=>link('alpha/'+encodeURIComponent(k),k,'',attrs(k,letter)+' '+label(title?title+' · '+k:k))).join('')}</span>`;
 const letters=alphabet(/\d/,'')+alphabet(/[А-ЯЁ]/,'А–Я')+alphabet(/[A-Z]/,'A–Z');
 return `<div class="d-split"><aside class="d-board">${tabs('alpha')}
 <header><div class="eyebrow">${count(places.length)} · Екатеринбург</div><h1>По алфавиту</h1></header>
 <nav class="d-abc" aria-label="Начальная буква">${letters}</nav>
 ${textLink('catalog/all','Фильтры и сортировка','SlidersHorizontal')+pickLink()}</aside>
 <section class="d-ab-list"><div class="d-section-label"><span>${esc(letter?letter+(/[A-Z]/.test(letter)?' · латиница':/[А-ЯЁ]/.test(letter)?' · кириллица':''):'Все места')}</span><span>${count(subset.length)}</span></div>
 ${subset.map((p,i)=>`<div class="d-ab-line"><span>${i&&initial(subset[i-1])===initial(p)?'':esc(initial(p))}</span>${card(p,{eager:i<4})}</div>`).join('')}
 ${letter?textLink('alpha','Показать все буквы','ArrowLeft'):''}</section></div>`;
}
export function collections(){
 return `<div class="d-split"><aside class="d-board">${tabs('collections')}
 <header><div class="eyebrow">По обзорам Тани Стрельчук</div><h1>Подборки</h1></header>
 <div class="d-jumps">${sets.map((s,i)=>link('collection/'+s.slug,`<span>${two(i+1)}</span> ${esc(s.title)} ${icon('ArrowRight',19)}`)).join('')}</div>
 ${textLink('ideas','Случайное место','Shuffle')+pickLink()}</aside>
 <div class="d-collections">${sets.map((s,i)=>{
 const a=setArt(s),members=inSet(s.slug);
 return `<article>${link('collection/'+s.slug,`<div class="d-set-art">${photo(a.photo,'','',false,i===0,a.pos)}<span>${two(i+1)}</span></div>
 <div class="d-set-header"><h2>${esc(s.title)}</h2>${icon('ArrowUpRight',26)}</div><p>${esc(a.copy)}</p>`)}
 <div class="d-footer-line">${textLink('collection/'+s.slug,'Все '+count(members.length))}${textLink('compare/'+members.slice(0,3).map(p=>p.slug).join(','),'Сравнить три места','ArrowLeftRight')}</div></article>`;
 }).join('')}</div></div>`;
}
