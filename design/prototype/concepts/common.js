import {esc,icon,two,btn,link,label,external,place,cat,setBy,posts,texts,owner,pubFor,pubCount,photo,pictures,read,write,distinct,copy,toast,el,els,locationOf,router,load,gestures,asset,src,imageAt,date,search,hrefFor,post,highlight} from '../assets/core.js';

export let route;
export const ns='ekb.study.'+document.body.dataset.app+'.';
export const brand=(name,cls='brand')=>link('home',name,cls,label('Amazing EKB — главная'));
export const back=(title='Назад',fallback='home')=>btn('back',icon('ArrowLeft',20)+title,'go-back',`data-fallback="${esc(fallback)}"`);
export const art=(key,cls='')=>`<img class="${cls}" alt="" src="${asset(key)}">`;
export const portrait=(cls='')=>photo(imageAt(place['pankoff-bakery'],4),'Таня Стрельчук',cls,true,true,'50% 24%');
export const profile=()=>btn('author',portrait('avatar')+'<span>Гид Тани Стрельчук</span>','profile');
export const byline=(a)=>esc(a.platform)+' · '+(a.type==='видео'?'Видео':'Статья')+(a.date?' · '+date(a.date,true):'');
export const noResult=()=>`<div class="empty-msg"><h2>Мест не нашлось</h2><p>Попробуй «вафли» или «Сандуны».</p>${btn('clear','Сбросить поиск','go-back')}</div>`;
export const outside=p=>p.mapsUrl?external(p.mapsUrl,icon('MapPin',18)+'Яндекс Карты'+icon('ArrowUpRight',16),'maplink'):'';
export const cover=p=>['gussi','pankoff-bakery','sky','privet-livan','tanuki','breadway','bani-sedelniki','muru','apart-seasons-home'].includes(p.slug)?imageAt(p,({gussi:5,'pankoff-bakery':3,sky:7,'privet-livan':4,tanuki:2,breadway:1,'bani-sedelniki':5,muru:5,'apart-seasons-home':3})[p.slug]):p.cover;
export const setPic=s=>({'utro-bez-speshki':imageAt(place.gussi,5),'den-dlya-sebya':imageAt(place.sky,7),'vecher-vdvoem':imageAt(place.breadway,1),'za-gorod':imageAt(place['bani-sedelniki'],5),'poprobovat-novoe':place.ogni.cover}[s.slug]||s.cover);
export const photoKey=(p,key)=>Math.max(0,pictures(p).indexOf(key));
const main=el('main'),dlg=el('#detail');
let saved=[],opts,opener,slide=0,current;
export const savedPlaces=()=>saved.map(s=>place[s]).filter(Boolean);
export const isSaved=p=>saved.includes(p.slug);
export const mark=(p,text=false)=>btn('save',icon('Bookmark',22)+(text?`<span>${isSaved(p)?'Сохранено':'Сохранить'}</span>`:''),'mark',`data-id="${p.slug}" aria-pressed="${isSaved(p)}" ${label((isSaved(p)?'Убрать из избранного — ':'Сохранить — ')+p.title)}`);
export const placeLink=(p,contents,cls='',extra='')=>{
 const {params,page}=locationOf(),q=page!=='place'&&params.get('q')||'';
 const hit=q?search(q,[p])[0]?.hit?.id:'';
 return link(hrefFor('place/'+p.slug,{q,id:hit})+extra,contents,cls,`data-place="${p.slug}"`);
};
export const chosenPost=p=>{
 const id=locationOf().params.get('id');return p.publicationIds.includes(id)?post[id]:pubFor(p)[0];
};
export function pubList(p,heading='Публикации Тани'){
 const id=locationOf().params.get('id');
 const all=pubFor(p).sort((a,b)=>Number(b.id===id)-Number(a.id===id));
 return `<section class="publications"><h2>${esc(heading)}</h2>${all.map((a,i)=>btn('read',`<small>${two(i+1)}</small><span><span class="meta">${a.id===id?'Из поиска · ':''}${byline(a)}</span><strong>${esc(a.title)}</strong></span>${icon('ArrowUpRight')}`,'pub',`data-id="${a.id}"`)).join('')}</section>`;
}
export function thumbnails(p,limit=10){
 const all=pictures(p);
 return all.length>1?`<div class="thumbs">${all.slice(0,limit).map((s,i)=>btn('gallery',photo(s,'','',true),'',`data-id="${p.slug}" data-no="${i}" ${label('Фото '+(i+1)+' из '+all.length)}`)).join('')}</div>`:'';
}
export const shot=(p,s=p.cover,cls='')=>s?btn('gallery',photo(s,p.title,'',false,true)+`<span class="shot-count">${icon('Expand',16)} ${pictures(p).length}</span>`,'shot '+cls,`data-id="${p.slug}" data-no="${photoKey(p,s)}" ${label('Открыть фото '+p.title)}`):photo(null,'',cls);
export const reviewBtn=p=>btn('read',icon('BookOpen',18)+' Обзор','go-back',`data-id="${chosenPost(p).id}"`);
export function modal(content,cls=''){
 const active=dlg.open?document.activeElement?.dataset?.act:'';
 if(!dlg.open){
   opener=document.activeElement;
   route.track();
   if(!history.state?.studyLayer)history.pushState({...history.state,studyLayer:true},'');
 }
 history.replaceState({...history.state,studyLayer:true,layerData:{content,cls,id:current?.slug,slide}},'');
 dlg.innerHTML=`<div class="modal-body">${btn('close',icon('X'),'modal-close',label('Закрыть'))}${content}</div>`;dlg.className=cls;
 if(!dlg.open)dlg.showModal();
 const keep=['prev','next'].includes(active)&&el('[data-act='+active+']',dlg);
 (keep||el('.modal-close',dlg)).focus({preventScroll:true});dlg.scrollTop=0;
}
function shut(){
 if(!dlg.open)return;
 dlg.close();dlg.replaceChildren();opener?.focus?.({preventScroll:true});current=null;
}
let closing=false;
export function close(){
 if(!dlg.open)return;
 shut();
 if(history.state?.studyLayer){closing=true;history.back()}
}
function reopen(){
 const info=history.state?.layerData;if(!info)return;
 current=place[info.id];slide=info.slide;modal(info.content,info.cls);
}
window.addEventListener('popstate',e=>{
 if((dlg.open||closing)&&!history.state?.studyLayer){
   closing=false;shut();e.stopImmediatePropagation();
 }else if(history.state?.studyLayer&&route){e.stopImmediatePropagation();reopen()}
},true);
function showPhoto(p,i){
 current=p;const all=pictures(p);slide=(i+all.length)%all.length;
 modal(`<h2 id="modal-title" aria-live="polite">${esc(p.title)} · ${slide+1} / ${all.length}</h2>${photo(all[slide],p.title,'',false,true)}${all.length>1?`<div class="gallery-ctrl">${btn('prev',icon('ChevronLeft'),'',label('Предыдущее фото'))}${btn('next',icon('ChevronRight'),'',label('Следующее фото'))}</div>`:''}`,'photo-modal');
}
function readPub(a) {
 const text=texts[a.id],q=locationOf().params.get('q')||'',id=locationOf().params.get('id');
 modal(`<span class="meta">${a.id===id?'Из поиска · ':''}${byline(a)}</span><h2 id="modal-title">${esc(a.title)}</h2>${text?`<p class="modal-disclaimer">Из архива канала. Условия относятся ко времени публикации.</p><div class="modal-text">${highlight(text.startsWith(a.title)?text.slice(a.title.length).trim()||text:text,q)}</div>`:`<p>${esc(a.subject)}</p>`}${external(a.url,(a.type==='видео'?'Смотреть в ':'Открыть в ')+(a.platform==='Дзен'?'Дзене':a.platform)+' '+icon('ArrowUpRight',19),'maplink')} ${owner[a.id]?outside(owner[a.id]):''}`);
 if(q)el('mark',dlg)?.scrollIntoView({block:'center',behavior:'instant'});
}
function doSave(slug){
 const p=place[slug],add=!isSaved(p);
 saved=add?[slug,...saved]:saved.filter(s=>s!==slug);
 const ok=write(ns+'saved',saved);
 els('.mark[data-id="'+slug+'"]').forEach(node=>{
   const title=(add?'Убрать из избранного — ':'Сохранить — ')+p.title;
   node.setAttribute('aria-pressed',add);node.setAttribute('aria-label',title);node.title=title;
   if(el('span',node))el('span',node).textContent=add?'Сохранено':'Сохранить';
 });
 toast(ok?(add?'В избранном':'Убрано из избранного'):'Сохранено до перезагрузки',add?'saved':'',add?'Открыть':'');
 opts.saved?.(p,add);
}
function action(e){
 const b=e.target.closest('[data-act]');if(!b)return;
 const {act,id,no,fallback}=b.dataset;
 switch(act){
 case 'close': close();break;
 case 'back':route.back(fallback);break;
 case 'save':doSave(id);break;
 case 'saved':route.go('saved');break;
 case 'gallery':showPhoto(place[id],Number(no)||0);break;
 case 'prev':case 'next':showPhoto(current,slide+(act==='prev'?-1:1));break;
 case 'read':readPub(posts.find(a=>a.id===id));break;
 case 'author':modal(`<div class="author-pop">${portrait()}<h2 id="modal-title">Таня Стрельчук</h2><p>В проекте «Стрельчук в Екатеринбурге» Таня рассказывает о своих поездках, встречах, кафе и любимых уголках города. Здесь собраны публикации из Telegram и Дзена. Подборки составлены редакцией гида.</p>${external('https://t.me/tanya_strelchuk_blog_ekb','Открыть канал '+icon('ArrowUpRight',18),'maplink')}</div>`);break;
 default:opts.action?.(act,b,e);
 }
}
export function refresh(focus){
 const y=scrollY;draw(locationOf(),'same',history.state);window.scrollTo({top:y,behavior:'instant'});if(focus)el(focus)?.focus({preventScroll:true})
}
function draw(r,kind,state){
 close();
 const html=opts.render(r);
 main.innerHTML=html??`<div class="boot"><h1>Такой страницы нет</h1>${brand('На главную')}</div>`;
 document.title=(el('h1',main)?.innerText||opts.name).replace(/\n/g,' ')+' · Amazing EKB';
 if(kind!=='same'&&kind!=='reload')main.focus({preventScroll:true});
 main.dataset.motion=kind;opts.after?.(r,kind,state);
 if(kind==='back'&&state?.focus)el('a[href="'+CSS.escape(state.focus)+'"]')?.focus({preventScroll:true});
}
export async function init(options){
 opts=options;
 try{await load()}catch(error){console.error(error);main.innerHTML=`<div class="boot"><h1>Не удалось открыть гид</h1><p>Проверь связь с локальным сервером.</p><button>Попробовать снова</button></div>`;el('button').onclick=()=>location.reload();return}
 saved=distinct([].concat(read(ns+'saved',[])).filter(s=>place[s]));
 route=router(draw,()=>({focus:document.activeElement?.closest('a')?.getAttribute('href')||''}));
 document.addEventListener('click',action);
 document.addEventListener('input',e=>opts.input?.(e.target));
 document.addEventListener('keydown',e=>{
  if(dlg.open&&current&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();showPhoto(current,slide+(e.key==='ArrowLeft'?-1:1));return}
  if(!dlg.open)opts.key?.(e);
 });
 dlg.addEventListener('cancel',e=>{e.preventDefault();close()});
 dlg.addEventListener('click',e=>{if(e.target===dlg)close()});
 gestures(dlg,delta=>{if(current)showPhoto(current,slide+delta)});
 route.start();if(history.state?.studyLayer)reopen();
}
