import {init,ns,route,refresh,brand,back,mark,art,profile,portrait,shot,thumbnails,pubList,savedPlaces,outside,placeLink,cover,modal} from '../common.js';
import {place,places,cat,cats,sets,setBy,inSet,post,type,icon,btn,label,link,esc,photo,pubFor,search,locationOf,hrefFor,el,els,count,two,copy,read,write,toast,distinct,listFrom} from '../../assets/core.js';

const name='Куда пойдём?';
const starting=['engels','sanduny-ural','ogni','muru','sky','privet-livan','gussi','tribu','bani-sedelniki','simba','pankoff-bakery','leto-na-zavode'];
let picks,batch=0,chosen='',pair=starting.slice(0,2);
function getSelection(){
 if(!picks)picks=listFrom(read(ns+'picks',[]),3);
 return picks;
}
const picked=p=>getSelection().includes(p.slug);
function header(){
 return `<header>${link('explore',icon('Search',24),'icon',label('Выбрать место'))}<div>${brand('amazing ekb')}${btn('author','Гид Тани Стрельчук','credit')}</div>${link('saved',icon('Bookmark',24),'icon',label('Избранное'))}</header>`;
}
function change(p,wide=false){
 const on=picked(p),title=on?'Убрать из приглашения':'В приглашение';
 return btn('pick',icon(on?'Check':'Plus',wide?23:26)+(wide?title:''),wide?'pick fill':'pick',`data-id="${p.slug}" aria-pressed="${on}" ${label(title+' · '+p.title)}`)
}
function row(p,recipient=false){
 const on=chosen===p.slug;
 return `<div class="idea-e">${placeLink(p,`<span class="halftone">${photo(cover(p),'','',true,true)}</span><span><strong>${esc(p.title)}</strong><small>${esc(type(p))}</small></span>`)}
 ${recipient?btn('vote',icon(on?'Check':'Heart',23),'pick',`data-id="${p.slug}" aria-pressed="${on}" ${label('Мой выбор · '+p.title)}`):change(p)}</div>`;
}
const inviteKey=(ids=picks)=>'invite/'+ids.join(',');
const shelf=()=>`<div class="slots" aria-label="Выбрано мест из трёх"><span>${picks.length} из 3</span>${[0,1,2].map(i=>picks[i]?btn('pick',photo(cover(place[picks[i]]),'','',true,true)+icon('X',14),'token',`data-id="${picks[i]}" ${label('Убрать '+place[picks[i]].title)}`):'<span class="token hole"></span>').join('')}</div>`;
const make=()=>link(inviteKey(),`Приглашение · ${picks.length} ${icon('ArrowUpRight',25)}`,'cta-e');
const openExplore=()=>link('explore','Все '+count(places.length)+icon('ArrowUpRight',26),'cta-e');
const title=()=>`<div class="gig"><h1>Куда<br>пойдём?</h1>${art('cups','cheers')}</div>`;
function nextStep(){return (picks.length?make():openExplore())+(picks.length===1?link('explore',icon('Search',18)+' Выбрать из каталога','go-back'):'')}
function chooseMore(){
 return (picks.length<2?btn('shuffle',icon('RefreshCw',20)+(picks.length?' Другая идея':' Ещё пара идей')):link('explore',icon('Search',20)+' Выбрать из каталога'))+`<span aria-live="polite">${picks.length} из 3</span>`;
}
function home(){
 const options=distinct([...pair,...picks,...starting.slice(batch),...starting]).filter(s=>!picks.length||picks.includes(s)||picks.length<3);
 const selected=options.filter(s=>picks.includes(s)||options.filter(x=>!picks.includes(x)).indexOf(s)<Math.max(0,2-picks.length));
 pair=selected;
 return `<div class="board">${header()}
 <div class="poster-e"><section>${title()}<p>Выбери до трёх мест для встречи</p></section>
 <section><div class="paper">${selected.map(s=>row(place[s])).join('')}
 <div class="tear">${chooseMore()}</div></div>
 <div class="ticket-next">${nextStep()}</div></section></div></div>`;
}
function results(){
 const {page,params}=locationOf();
 const q=params.get('q')||'',tag=params.get('tag')||'';
 const pool=page==='saved'?savedPlaces():places;
 const hits=search(q,pool.filter(p=>cat[tag]?p.categorySlugs.includes(tag):setBy[tag]?setBy[tag].placeSlugs.includes(p.slug):true));
 if(!hits.length)return `<div class="empty-msg"><h2>${pool.length?'Ничего не нашли':'Пока пусто'}</h2>${pool.length?btn('reset','Сбросить поиск и фильтр','go-back'):link('explore','Выбрать из всех мест '+icon('ArrowRight'),'go-back')}</div>`;
 return `<div class="paper">${hits.map(({p})=>row(p)).join('')}</div>`;
}
function searchPage({page,params}){
 const tag=params.get('tag')||'',fav=page==='saved';
 return `<div class="board catalogue">${header()}<div class="grid-e"><aside>${back('К выбору')}
 <h1>${fav?'Избранное':'Где встретимся?'}</h1>
 <div class="entry-e">${icon('Search',19)}<input type="search" id="query" aria-label="Поиск по местам" placeholder="Название или деталь обзора" value="${esc(params.get('q'))}">${btn('clear',icon('X',19),'icon',label('Очистить поиск'))}</div>
 <label class="select-e"><select id="tag" aria-label="Категория или подборка"><option value="">Все места</option>${[['Подборки',sets],['Категории',cats]].map(([title,group])=>`<optgroup label="${title}">${group.map(g=>`<option value="${g.slug}" ${g.slug===tag?'selected':''}>${esc(g.title)}</option>`).join('')}</optgroup>`).join('')}</select>${icon('ChevronDown',20)}</label>
 <div class="panel-e">${shelf()}${picks.length?make():''}</div></aside>
 <section id="results-e">${results()}</section></div></div>`;
}
function updateSearch(){
 const {page}=locationOf();
 route.update(hrefFor(page,{q:el('#query').value,tag:el('#tag').value}));
 el('#results-e').innerHTML=results();
 if(scrollY>180)window.scrollTo(0,0);
}
function venue(p){
 return `<div class="board">${header()}<div class="line-e">${back()}${mark(p,true)}</div>
 <div class="grid-e place-e"><aside>${shot(p,cover(p))}${thumbnails(p)}</aside>
 <article><p>${esc(type(p))}</p><h1>${esc(p.title)}</h1><p>${esc(p.description)}</p>
 <div class="venue-ctrl">${change(p,true)}${picks.length?link(inviteKey(),'Приглашение '+icon('ArrowUpRight'),'go-back'):''}</div>
 ${outside(p)}
 <div class="paper">${pubList(p,'Обзоры Тани')}</div>${profile()}</article></div></div>`;
}
function invitation(ids){
 if(!ids.length)return;
 if(!ids.includes(chosen))chosen='';
 const equal=ids.join()===picks.join();
 return `<div class="board invitation">${header()}<div class="poster-e"><section>
 ${title()}<p>${ids.length===1?'Как тебе это место?':'Отметь свой вариант сердечком'}</p>
 </section><section><div class="paper">${ids.map(s=>row(place[s],true)).join('')}
 <div class="tear">${equal?link('explore',icon('Pencil',19)+' Изменить места'):link('home',icon('Plus',20)+' Своя встреча')}<span>${count(ids.length)}</span></div></div>
 ${btn('copy-invite',icon('Copy',22)+(chosen?'Скопировать ответ':'Скопировать приглашение'),'cta-e')}
 ${chosen?btn('unvote','Вернуться к приглашению','go-back'):''}
 <p class="footnote">${chosen?'Твой выбор виден только здесь. Ответ можно вставить в переписку.':'В тексте будут названия и локальная ссылка. Она откроется только на этом компьютере.'}</p>
 </section></div></div>`;
}
function render(r){
 getSelection();
 if(r.page==='home')return home();
 if(['explore','saved'].includes(r.page))return searchPage(r);
 if(r.page==='invite')return invitation(listFrom(r.id,3));
 if(r.page==='place'&&place[r.id])return venue(place[r.id]);
}
function toggle(p){
 if(!picked(p)&&picks.length>=3){
  modal(`<h2 id="modal-title">Какое место заменить?</h2><p>В приглашении уже три варианта. Выбери, вместо какого добавить «${esc(p.title)}».</p>${picks.map(s=>btn('replace',esc(place[s].title)+icon('ArrowLeftRight',20),'replace-e',`data-id="${s}" data-new="${p.slug}"`)).join('')}`);return
 }
 picks=picked(p)?picks.filter(s=>s!==p.slug):[...picks,p.slug];
 sync(p.slug);
}
function sync(slug){
 const ok=write(ns+'picks',picks);
 const selector='.pick[data-id="'+slug+'"]';
 if(locationOf().page==='home'&&el(selector)){
  el(selector).outerHTML=change(place[slug]);
  el('.tear').innerHTML=chooseMore();el('.ticket-next').innerHTML=nextStep();
  el(selector)?.focus({preventScroll:true});
 }else refresh(selector);
 if(!ok)toast('Выбор сохранится до перезагрузки');
}
async function handoff(){
 const ids=listFrom(locationOf().id,3);
 const text=chosen?'Я за «'+place[chosen].title+'»!':('Куда пойдём?\n'+ids.map((s,i)=>(i+1)+'. '+place[s].title+' · '+type(place[s])).join('\n')+'\n'+location.href);
 if(await copy(text))return toast(chosen?'Ответ скопирован':'Приглашение скопировано');
 modal(`<h2 id="modal-title">Скопируй текст</h2><textarea class="copy-e" aria-label="Текст для копирования" readonly>${esc(text)}</textarea>`);
 el('.copy-e').select();
}
init({name,render,action(act,b){
 if(act==='pick')toggle(place[b.dataset.id]);
 if(act==='replace'){picks=picks.map(s=>s===b.dataset.id?b.dataset.new:s);sync(b.dataset.new)}
 if(act==='shuffle'){batch=(batch+2)%starting.length;const available=[...starting.slice(batch),...starting].filter(s=>!picks.includes(s)&&!pair.includes(s));pair=pair.map(s=>picks.includes(s)?s:available.shift());refresh('[data-act=shuffle]')}
 if(act==='vote'||act==='unvote'){const ref=b.dataset.id||chosen;chosen=act==='unvote'||chosen===b.dataset.id?'':b.dataset.id;refresh('.pick[data-id="'+ref+'"]')}
 if(act==='copy-invite')handoff();
 if(act==='clear'||act==='reset'){el('#query').value='';if(act==='reset')el('#tag').value='';updateSearch();el('#query').focus()}
},input(node){if(['query','tag'].includes(node.id))updateSearch()},key(e){if(e.key==='Enter'&&e.target.id==='query')el('.idea-e a')?.focus()}});
