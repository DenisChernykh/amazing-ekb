import {paths} from './icons/paths.js';

export const url = path => new URL('../'+path,import.meta.url).href;
export const esc = x => String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const icon=(id,size=22,extra='')=>{
 if(!paths[id])throw Error('Неизвестный значок '+id);
 return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" class="ico ${extra}" aria-hidden="true" focusable="false">${paths[id]}</svg>`;
};
export const nums=(n,a,b,c)=>n+' '+(n%100>=11&&n%100<=14?c:n%10===1?a:n%10>=2&&n%10<=4?b:c);
export const count=n=>nums(n,'место','места','мест');
export const pubCount=n=>nums(n,'публикация','публикации','публикаций');
export const two=n=>String(n).padStart(2,'0');
export const date=(d,short=false)=>d?new Date(d).toLocaleDateString('ru-RU',{day:'numeric',month:short?'short':'long',year:'numeric',timeZone:'Asia/Yekaterinburg'}).replace(/ г\.$/,''):'Без даты';
export const distinct=a=>[...new Set(a.filter(Boolean))];
export const cssId=s=>CSS.escape(s);
export const byId=s=>document.getElementById(s);
export const el=(s,from=document)=>from.querySelector(s);
export const els=(s,from=document)=>[...from.querySelectorAll(s)];
export const link=(href,text,cls='',attrs='')=>`<a class="${cls}" href="#${esc(href)}" ${attrs}>${text}</a>`;
export const btn=(action,text,cls='',attrs='')=>`<button type="button" data-act="${esc(action)}" class="${cls}" ${attrs}>${text}</button>`;
export const label=(s)=>`aria-label="${esc(s)}" title="${esc(s)}"`;
export const external=(href,body,cls='',attrs='')=>`<a href="${esc(href)}" target="_blank" rel="noopener noreferrer" class="${cls}" ${attrs}>${body}</a>`;
export const catIcons={restaurants:'Utensils',coffee:'Coffee',baths:'Waves',countryside:'Trees',spa:'Flower2',pools:'WavesLadder',pastry:'Croissant',workshops:'Palette',family:'Baby',active:'Bike',animals:'Rabbit',hotels:'Bed',culture:'Landmark',walks:'Footprints',delivery:'Truck',fitness:'Dumbbell',beauty:'Sparkles',flowers:'Flower',shops:'ShoppingBag',bars:'Martini',foodhalls:'Store',catering:'Soup'};
const dict={engels:'энгельс энгелс enгельс',gussi:'гусси гуси',duo:'дуо',muru:'муру',comunale:'комунале коммунале','simple-coffee':'симпл кофе','pankoff-bakery':'панкофф панков панкоф бейкери','sanduny-ural':'сандуны сандунах сандунов','u-coffee':'кофейня ю','bani-sedelniki':'седельники седельниках седелники','privet-livan':'привет ливан',sky:'скай инфинити пул',tribu:'трибу',viva:'вива',tanuki:'тануки',breadway:'брэдвей бредвей','donna-olivia':'донна оливия',simba:'симба альпаки','five-elements':'пять элемент 5 элемент',ogni:'глина гончарная гончарный', 'hyatt-regency':'хаятт хаят',teikaboom:'тейкабум','la-maison':'ла мезон'};
const stems=[[/^доставк[ауеои]+$/u,'доставк'],[/^вафел[ьяеи]+$/u,'вафл'],[/^люстр[аыоуей]+$/u,'люстр'],[/^вафл[ияюеьямихй]+$/u,'вафл'],[/^пихт[аыуеой]+$/u,'пихт'],[/^глин[аеуыой]+$/u,'глин'],[/^завтрак[иаемуов]*$/u,'завтрак'],[/^кофейн[яиехюаый]*$/u,'кофейн'],[/^кофейням$/u,'кофейн'],[/^детьм[иь]$|^дете[йм]$|^дети$/u,'дет'],[/^краб[ауыом]*$/u,'краб'],[/^инжир[аоему]*$/u,'инжир'],[/^ресторан[аеиуынов]*$/u,'ресторан'],[/^бан[иеяюьмх]+$/u,'бан'],[/^облак[оаеуи]+$/u,'облак'],[/^пенн[оеаяуюым]+$/u,'пенн'],[/^десерт[аыеуов]*$/u,'десерт'],[/^альпак[аиуеойм]*$/u,'альпак']];
export const norm=value=>String(value??'').toLocaleLowerCase('ru').replace(/ё/g,'е').replace(/ü/g,'u').replace(/é/g,'e').replace(/[^\p{L}\p{N}]+/gu,' ').trim();

// Use the same token rules for indexing, snippets, highlighting and heading anchors.
// Short roots are not substrings: the words банкет and детали are not matches for баня or дети.
const specific=[
 [/^(?:дет(?:и|ьми|ей|ям|ях|кам|ки|ок|ишки)|детск[а-я]+|ребен(?:ок|ка|ку|ком|ке))$/u,'дет'],
 [/^бан(?:[ияеью]|ей|ям|ях|ями|ек|ька|ьки|н(?:ый|ое|ая|ые|ых|ого|ой|ому|ым|ыми|ую|ом))$/u,'бан'],
 [/^лосос(?:ь|я|ем|ю|е|и|ей)?$/u,'лосос'],
 [/^бассейн(?:ы|а|у|е|ом|ов|ам|ах|ами)?$/u,'бассейн'],
 [/^кофейн(?:и|я|е|ю|ях|ями|ям|ей)$/u,'кофейн'],
 [/^вафельн[а-я]+$/u,'вафельн'],
 [/^(?:спа|spa)$/u,'спа'],
 [/^бар(?:а|ы|у|ах|ам|ов|е|ом)?$/u,'бар'],
 [/^ча(?:й|я|е|ю|ем)$/u,'чай'],
 [/^доставк(?:а|у|ой|е|и|ам|ах)$/u,'доставк'],
 [/^пихт(?:[ауые]|ой|ов[а-я]+)$/u,'пихт'],
 [/^массаж(?:а|у|е|и|ем|ей|н[а-я]+)?$/u,'массаж'],
 [/^прогул(?:ок|к[а-я]+)$/u,'прогулк'],
 [/^блин(?:ы|а|ами|ов|чики|чиков)?$/u,'блин'],
 [/^подруг(?:и|а|ой|ами|е|у)?$/u,'подруг'],
 [/^сырник(?:и|а|ам|ов|ами)?$/u,'сырник'],
 [/^кревет(?:ок|к[а-я]+)$/u,'креветк'],
 [/^терм(?:ы|ах|ам|ами|альн[а-я]+)$/u,'термы'],
 [/^цвет(?:ы|ами|ов|очные|очный|ах)$/u,'цветы'],
 [/^мастерск(?:ая|ой|ую|ие|их|ими|им)$/u,'мастерск'],
 [/^гончарн[а-я]+$/u,'гончарн'],
 [/^загород(?:ом|н[а-я]+)?$/u,'загород'],
 [/^завтрака(?:ми|х|м)$/u,'завтрак'],
 [/^лисич(?:ек|к(?:а|и|у|е|ой|ам|ах|ами))$/u,'лисичк'],
 [/^пармезан(?:а|у|ом|е)?$/u,'пармезан'],
 [/^пельмен(?:и|ей|ям|ями|ях|ь|я)$/u,'пельмен'],
 [/^круассан(?:ы|а|у|ов|ом|ами|ах|е)?$/u,'круассан'],
 [/^капуч(?:ч)?ино$/u,'капучино'],
 [/^картош(?:к[а-я]+|ечк[а-я]+)$/u,'картошк'],
 [/^лошад(?:и|ь|ей|ям|ях|ьми|ка|ки|ок|ками)$/u,'лошад'],
 [/^(?:веган|веганск[а-я]+)$/u,'веган'],
 [/^овсянк(?:а|ой|и|е|у)$/u,'овсянк']
];
const rules=specific.concat(stems);
const exactRoots=new Set(rules.map(([,s])=>s));
const asStem=t=>rules.find(([re])=>re.test(t))?.[1]??t;
const words=s=>norm(s).split(' ').filter(Boolean);
const token=(s,t)=>s===t||asStem(s)===t||(!exactRoots.has(t)&&t.length>=3&&s.startsWith(t));
const wordIndex=raw=>{
 const list=words(raw);
 const keys=new Set(list.flatMap(w=>[w,asStem(w)]));
 return (t,named=false)=>keys.has(t)||(!exactRoots.has(t)&&(t.length>=3||named&&t.length>0)&&list.some(w=>w.startsWith(t)));
};
export const contains=(source,t)=>words(source).some(s=>token(s,t));
export function terms(q) {
 const words=norm(q).split(/\s+/g);
 const real=words.filter(Boolean);
 const result=distinct(real.map(asStem).filter(x=>real.length===1||!['в','и','с','у','на','где','а','по','из','для','про','как','я','там','были','было','со','об','от','к','о','или'].includes(x)));
 return result.length?result:real;
}
export const matches=(q,s)=>terms(q).every(w=>contains(s,w));
export const clip=(s,len=120)=>s?.length>len?s.slice(0,len-1).replace(/\s+\S*$/,'')+'…':s||'';
export function fragment(text,q,length=149){
 const tt=terms(q);
 const parts=String(text||'').trim().split(/(?:\r?\n)+|(?<=[.?!…])\s+/u).map(t=>t.trim().replace(/\s+/g,' ')).filter(Boolean);
 if(!parts.length)return '';
 let best=parts[0],score=0;
 for(const part of parts){
  const match=wordIndex(part),found=tt.filter(t=>match(t)).length;
  if(found>score){best=part;score=found}
  if(found===tt.length)break;
 }
 const hit=[...best.matchAll(/[\p{L}\p{N}]+/gu)].find(m=>tt.some(t=>token(norm(m[0]),t)))?.index;
 if(best.length>length&&hit>length*.55&&isFinite(hit))best='…'+best.slice(Math.max(0,hit-Math.floor(length/3))).replace(/^\S+\s/,'');
 return clip(best,length);
}
export function highlight(text,q){
 const needles=terms(q).filter(t=>t.length>1);
 if(!needles.length)return esc(text);
 return String(text??'').split(/([\p{L}\p{N}]+)/gu).map(w=>needles.some(t=>token(norm(w),t))?'<mark>'+esc(w)+'</mark>':esc(w)).join('');
}

export async function json(file) {
 const response=await fetch(url(file));
 if(!response.ok) throw Error('Файл недоступен '+file);
 return await response.json();
}
export let db,places,cats,sets,posts,texts,place,cat,setBy,post,owner;
export const pictures=p=>distinct([p?.cover,...p?.images||[]]);
export const inCat=slug=>places.filter(p=>p.categorySlugs.includes(slug));
export const inSet=slug=>setBy[slug]?.placeSlugs.map(s=>place[s])||[];
export const pubFor=p=>p.publicationIds.map(id=>post[id]).sort((a,b)=>(b.date||'').localeCompare(a.date||''));
export const latest=p=>pubFor(p)[0]?.date||'';
export const withBodies=p=>pubFor(p).filter(x=>x.platform==='Telegram'&&x.type!=='видео');
export const paired=p=>sets.filter(s=>s.placeSlugs.includes(p.slug));
export const type=p=>cat[p.categorySlugs[0]].title;
export const imageAt=(p,n)=>p?.images?.[n]||p?.cover||null;
export const asset=source=>url('assets/brand/'+source+'.webp');
const publicBase="https://raw.githubusercontent.com/DenisChernykh/amazing-ekb/463713328ef5b1f823c8b32dbe2381ed4dcd5d67/";
const telegramName='tanya_strelchuk_blog_ekb';
export const channel='https://t.me/'+telegramName;
export const src=source=>typeof source==='string'&&/^\/(guide|images)\/[\w./-]+$/i.test(source)?publicBase+"public"+source:"";
const readPublished=async key=>{
 const response=await fetch(publicBase+'src/'+key+'.json',{credentials:'omit'});
 if(!response.ok)throw Error('Не удалось загрузить открытые данные гида');
 return response.json();
};
export function photo(source,alt='',cls='',small=false,eager=false,position='') {
 const target=src(source,small);
 return target?`<img class="photo ${cls}" src="${target}" alt="${esc(alt)}" ${position?'style="object-position:'+position+'"':''} loading="${eager?'eager':'lazy'}" decoding="async">`:
 `<span class="no-photo ${cls}" role="img" aria-label="Нет фотографии">${icon('ImageOff',30)}<span>Без фото</span></span>`;
}
export function replaceBroken(event){
 const image=event.target;
 if(image instanceof HTMLImageElement&&image.classList.contains('photo')){
  const box=document.createElement('span');
  box.className=image.className+' no-photo';box.setAttribute('role','img');box.setAttribute('aria-label',image.alt||'Фотография недоступна');
  box.innerHTML=icon('ImageOff',28)+'<span>Без фото</span>';image.replaceWith(box);
 }
}
document.addEventListener('error',replaceBroken,true);

let index,articles;
export async function load(){
 const [published,categories,collections,publications,quiz]=await Promise.all([
  ...['places','categories','collections','publications'].map(name=>readPublished('content/catalogue/'+name)),readPublished('app/quiz/data')
 ]);
 // The pinned catalogue predates the channel rename. Keep its post numbers and other platforms.
 for(const item of publications){
  if(item.platform==='Telegram')item.url=item.url.replace(/^https:\/\/t\.me\/tanya_strelchuk_blog\/(?=\d+$)/,channel+'/');
  item.title=item.title.replace(/@tanya_strelchuk_blog\b/g,'@'+telegramName);
 }
 db={places:published.map(({slug,title,categorySlugs,description,publicationIds,images,cover,mapsUrl})=>({slug,title,categorySlugs,description,publicationIds,images,cover,mapsUrl})),categories,collections,publications,quiz:quiz.questions};
 texts=Object.create(null);
 ({places,categories:cats,collections:sets,publications:posts}=db);
 const table=(all,key='slug')=>Object.assign(Object.create(null),Object.fromEntries(all.map(x=>[x[key],x])));
 place=table(places);cat=table(cats);setBy=table(sets);post=table(posts,'id');owner=Object.create(null);
 for(const p of places)for(const id of p.publicationIds)owner[id]=p;
 articles=posts.map(a=>({a,meta:wordIndex([a.title,a.subject,/^telegram-\d+$/.test(a.id)?a.id.slice(9):'',...a.categories].join(' ')),body:wordIndex(texts[a.id]),at:wordIndex([owner[a.id]?.title,owner[a.id]?.slug,dict[owner[a.id]?.slug]].join(' '))}));
 const lookup=new Map(articles.map(v=>[v.a.id,v]));
 index=places.map(p=>{
  const name=norm(p.title), aliases=norm([p.slug,dict[p.slug]].join(' '));
  const category=norm(p.categorySlugs.flatMap(c=>[cat[c].title,...cat[c].aliases]).join(' '));
  const about=norm(p.description);
  const items=pubFor(p).map(a=>lookup.get(a.id));
  return{p,name,titled:wordIndex(name),aliases:wordIndex(aliases),category:wordIndex(category),about:wordIndex(about),items};
 });
 return db;
}
export function search(q,within=places){
 const w=terms(q),clean=norm(q); if(!w.length)return within.map(p=>({p,score:0}));
 const pool=new Set(within);
 return index.filter(i=>pool.has(i.p)).flatMap(({p,name,titled,aliases,category,about,items})=>{
  const field=t=>titled(t,true)?50:aliases(t,true)?44:category(t)?18:about(t)?14:0;
  const best=items.map(({a,meta,body})=>{
    const scores=w.map(t=>field(t)||(meta(t)?11:body(t)?5:0));
    const direct=w.filter(t=>meta(t)||body(t)).length;
    if(scores.includes(0))return null;
    return {p,score:(name===clean?80:name.startsWith(clean)?55:0)+scores.reduce((sum,x)=>sum+x,0)+direct/w.length,
        hit:direct?a:undefined,bodyHit:w.some(t=>body(t))};
  }).filter(Boolean).sort((a,b)=>b.score-a.score)[0];
  return best?[best]:[];
 }).sort((a,b)=>b.score-a.score);
}
export function searchPosts(q,within=posts){
 const pool=new Set(within), w=terms(q);
 return articles.filter(({a,meta,body,at})=>pool.has(a)&&w.every(t=>meta(t)||body(t)||at(t,true))).map(r=>r.a);
}
export const isValid=slug=>!!place?.[slug];
export const related=p=>places.filter(x=>x!==p).map(x=>({x,points:p.categorySlugs.filter(k=>x.categorySlugs.includes(k)).length*3+paired(p).filter(s=>s.placeSlugs.includes(x.slug)).length*2})).filter(i=>i.points).sort((a,b)=>b.points-a.points).map(i=>i.x);
export const hrefFor=(page,params={})=>{const query=new URLSearchParams(Object.entries(params).filter(([,v])=>v!==''&&v!=null));return page+(query.size?'?'+query:'')};
// Render the new search immediately. Commit its URL after a short pause or on navigation.
let typing;
export const locationOf=()=>{const [path,query]=(typing?.base===location.hash?typing.key:location.hash.slice(1)).split('?');const [page,id,sub]=path.split('/');return {page:page||'home',id,sub,params:new URLSearchParams(query),key:(path||'home')+(query?'?'+query:'')}};
export const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
export const write=(key,v)=>{try{localStorage.setItem(key,JSON.stringify(v));return true}catch{return false}};
export const listFrom=(value,limit=places.length)=>distinct(String(value||'').split(',').filter(isValid)).slice(0,limit);
export let toastTimer;
export function toast(message,action='',text=''){
 const box=byId('toast'); if(!box)return;
 box.innerHTML=`<span>${esc(message)}</span>${action&&text?btn(action,esc(text)):''}`;
 box.classList.add('on');clearTimeout(toastTimer);
 function hideWhenIdle(){
  if(box.matches(':focus-within')||(matchMedia('(hover:hover)').matches&&box.matches(':hover')))toastTimer=setTimeout(hideWhenIdle,400);
  else dismissToast();
 }
 toastTimer=setTimeout(hideWhenIdle,4000);
}
export function dismissToast(){clearTimeout(toastTimer);const t=byId('toast');if(t){t.classList.remove('on');t.replaceChildren()}}
export async function copy(text){try{await navigator.clipboard.writeText(text);return true}catch{return false}}
export function gestures(node,handler) {
 let start=null;
 node.addEventListener('touchstart',e=>{start=e.touches.length===1&&e.touches[0].clientX>24?e.touches[0]:null},{passive:true});
 node.addEventListener('touchcancel',()=>{start=null});
 node.addEventListener('touchend',e=>{if(!start||e.touches.length)return;
  const t=e.changedTouches[0],dx=t.clientX-start.clientX,dy=t.clientY-start.clientY;start=null;
  if(Math.abs(dx)>54&&Math.abs(dx)>Math.abs(dy)*1.65)handler(dx<0?1:-1);
 },{passive:true});
}
// History entries own the scroll anchor. A reload preserves the current entry.
export function router(render,observe=()=>({}),beforeBack=()=>false){
 history.scrollRestoration='manual';
 const init=history.state?.guide?history.state:{guide:true,level:0,key:locationOf().key,y:0};
 if(!history.state?.guide)history.replaceState(init,'');
 let timer,writeTimer,activeKey=init.key;
 const applySearch=()=>{
  clearTimeout(writeTimer);
  const pending=typing;typing=null;
  if(pending?.base===location.hash)update(pending.key);
 };
 const textEntry=key=>{
  clearTimeout(writeTimer);typing={key,base:location.hash};writeTimer=setTimeout(applySearch,225);
 };
 const track=source=>{applySearch();if(activeKey!==locationOf().key||!history.state?.guide)return;
   const next={...observe(source),y:window.scrollY},prev=history.state;
   if(Object.keys(next).every(k=>prev[k]===next[k]))return;
   history.replaceState({...prev,...next},'')};
 const draw=(kind)=>{
   clearTimeout(timer);activeKey=locationOf().key;
   const state=history.state||{};
   render(locationOf(),kind,state);
   const top=state.y||0;
   window.scrollTo({top,behavior:'instant'});
   if(kind==='back'||kind==='reload'){
     requestAnimationFrame(()=>{if(state.key===locationOf().key&&Math.abs(window.scrollY-top)>2) window.scrollTo({top,behavior:'instant'})});
   }
 };
 const go=(key,replace=false,source=null)=>{
   track(source); const from=locationOf().key;
   history[replace?'replaceState':'pushState']({guide:true,level:(history.state?.level||0)+(replace?0:1),from:replace?history.state?.from:from,key,y:0},'','#'+key);
   draw(replace?'replace':'forward');
 };
 const update=(key,data={})=>{
   clearTimeout(writeTimer);typing=null;
   activeKey=key;
   const prev=history.state;
   if(prev?.key===key&&Object.entries(data).every(([k,v])=>prev[k]===v))return;
   history.replaceState({...prev,...data,key},'','#'+key)
 };
 const back=(fallback='home')=>{applySearch();if(beforeBack())return;if(history.state?.level>0)history.back();else go(fallback,true)};
 window.addEventListener('scroll',()=>{clearTimeout(timer);timer=setTimeout(track,240)},{passive:true});
 window.addEventListener('pagehide',track);
 document.addEventListener('focusout',applySearch);
 document.addEventListener('click',applySearch,true);
 window.addEventListener('popstate',()=>{
  typing=null;clearTimeout(writeTimer);clearTimeout(timer);
  // A pasted hash is a new destination, not a restoration of a previous scroll position.
  const fresh=!history.state?.guide;
  if(fresh)history.replaceState({guide:true,level:0,key:locationOf().key,y:0},'');
  draw(fresh?'forward':'back')
 });
 document.addEventListener('click',e=>{
   if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
   const a=e.target.closest('a[href^="#"]'); if(!a||a.target)return;
   if(a.classList.contains('skip')){e.preventDefault();byId('content')?.focus();return}
   if(a.hasAttribute('data-native'))return;
   const to=a.getAttribute('href').slice(1);if(!to)return;
   e.preventDefault();if(to===locationOf().key){window.scrollTo(0,0);return}go(to,false,a);
 });
 return {go,back,update,track,textEntry,start:()=>draw('reload')};
}
