import {init,route,brand,back,mark,profile,portrait,shot,thumbnails,pubList,savedPlaces,refresh,outside,placeLink,cover,reviewBtn} from '../common.js';
import {place,places,cat,cats,catIcons,type,two,imageAt,photo,icon,btn,label,link,esc,texts,pubFor,fragment,highlight,search,locationOf,hrefFor,el,els,count,post,distinct,related,date} from '../../assets/core.js';
const name='Помню, там…';
const first=['gussi','sky','ogni','sanduny-ural','pankoff-bakery','leto-na-zavode','engels','bani-sedelniki','privet-livan','simba','v-svoey-atmosfere','vishnevy-sad','la-maison','loginovo','muru','simple-coffee'];
const alt={gussi:1,sky:7,'pankoff-bakery':4,'leto-na-zavode':0,'bani-sedelniki':5,'privet-livan':0,'sanduny-ural':0,ogni:0,muru:0,loginovo:4};
const pic=p=>alt[p.slug]!=null?imageAt(p,alt[p.slug]):cover(p);
const number=p=>String(places.indexOf(p)+1).padStart(3,'0');
const studio=()=>`<header>${brand('amazing ekb')}<div>${btn('author',portrait('avatar')+'<span>Таня Стрельчук</span>','icon header-profile',label('Таня Стрельчук'))}${btn('focus',icon('Search'),'icon',label('Начать поиск'))}${link('saved',icon('Bookmark'),'icon',label('Избранное'))}</div></header>`;
const hints=['пихта','вафли','глина','альпаки','инжир','люстра'];
const hitText=(hit,q)=>{const a=hit.hit;if(!a)return esc(hit.p.description);const body=texts[a.id];return highlight(fragment(body&&hit.bodyHit?body:a.title+' · '+a.subject,q,160),q)};
function ordered(){return distinct([...first.map(s=>place[s]),...places])}
function renderResults({q='',catKey='',mode='photos',fav=false}){
 const pool=fav?savedPlaces():ordered();
 const hits=search(q,pool.filter(p=>!catKey||p.categorySlugs.includes(catKey)));
 const top=`<div class="count-d"><span role="status">${count(hits.length)}</span>${catKey?btn('all',esc(cat[catKey].title)+' '+icon('X',16),'remove-filter'):''}</div>`;
 if(!hits.length)return top+`<div class="empty-msg"><h2>${fav&&!pool.length?'Альбом пока пуст':'Не вспомнили с первого раза'}</h2><p>${fav&&!pool.length?'Добавь место в избранное, чтобы его было проще найти.':'Введи другое слово из обзора или выбери рубрику.'}</p>${fav&&!pool.length?link('home','Открыть альбом '+icon('ArrowRight'),'go-back'):btn('reset','Очистить поиск','go-back')}</div>`;
 const cards=hits.map((hit,i)=>{
   const p=hit.p,href=hrefFor('place/'+p.slug,{q,id:hit.hit?.id});
   const head=`<small><span>${esc(type(p))}</span><span class="frame-no">№ ${number(p)}</span></small>`;
   const body=`<div class="print">${photo(pic(p),'','',mode==='photos'&&i>=2||mode==='words',i<5)}</div><div class="desc"><strong>${esc(p.title)}</strong>${mode==='words'||q?`<p>${q?hitText(hit,q):esc(pubFor(p)[0].title)}</p>${q&&hit.hit?`<span class="found-date">${esc(hit.hit.platform)} · ${date(hit.hit.date,true)}</span>`:''}`:''}</div>`;
   return link(href,head+body,'frame-d',`data-place="${p.slug}"`);
 });
 return top+`<div class="film-${mode} ${q?'with-query':''}">${cards.join('')}</div>`
}
function nav(mode){
 return `<nav class="modes" aria-label="Вид архива">${[['photos','Images','Кадры'],['words','AlignLeft','Тексты']].map(([to,ico,title])=>btn('view',icon(ico,19)+title,'',`data-mode="${to}" aria-pressed="${mode===to}"`)).join('')}</nav>`;
}
function condition(){
 const {page,params}=locationOf();
 return {q:params.get('q')||'',catKey:cat[params.get('cat')]?.slug||'',mode:params.get('mode')==='words'?'words':'photos',fav:page==='saved'};
}
function index(){
 const {q,catKey,mode,fav}=condition();
 return `<div class="memory"><aside>${studio()}
 ${fav?back():''}
 <div class="prompt"><h1>${fav?'Мой альбом':'Помню, там…'}</h1>
 <div class="find-d"><input type="search" id="query" aria-label="Что было в обзоре?" placeholder="Что было в обзоре?" value="${esc(q)}">${btn('erase',icon(q?'X':'ArrowRight'),'icon',label(q?'Очистить':'Начать поиск'))}</div>
 <div class="hints">${hints.map(w=>btn('hint',w,q===w?'inked':'',`data-word="${w}"`)).join('')}</div>
 <label class="categories-d">${icon('SlidersHorizontal',17)}<select id="filter" aria-label="Категория"><option value="">Все категории</option>${cats.map(c=>`<option value="${c.slug}" ${catKey===c.slug?'selected':''}>${esc(c.title)}</option>`).join('')}</select>${icon('ChevronDown',16)}</label>
 </div>
 <div class="low-d">${profile()}${nav(mode)}</div></aside>
 <section id="matches">${renderResults({q,catKey,mode,fav})}</section></div>`;
}
function detail(p,params){
 const q=params.get('q')||'',a=p.publicationIds.includes(params.get('id'))?post[params.get('id')]:pubFor(p)[0];
 const source=texts[a.id];
 return `<div class="proof">${studio()}<div class="controls-d">${back()}${mark(p,true)}</div>
  <section class="print-page"><div><div class="photo-label">${esc(type(p))}<span class="frame-no">№ ${number(p)}</span></div>${shot(p,pic(p))}${thumbnails(p)}</div>
  <article><h1>${esc(p.title)}</h1><p>${esc(p.description)}</p>
   <div class="actions-d">${btn('read',icon('BookOpen',19)+' Читать обзор','go-back',`data-id="${a.id}"`)} ${outside(p)}</div>
  <figure><div class="hand">${q?'Вспомнили?':'Из обзора'}</div><blockquote>«${highlight(fragment(source||a.title,q,245),q)}»</blockquote><figcaption>Таня Стрельчук · ${esc(a.platform)}${a.date?' · '+date(a.date,true):''}</figcaption></figure>
  ${pubList(p)}</article></section>
  ${related(p).length?`<section class="related-d"><h2>Из той же рубрики</h2><div>${related(p).slice(0,4).map(k=>placeLink(k,photo(pic(k),'','',true)+esc(k.title))).join('')}</div></section>`:''}
 </div>`;
}
const wall=new ResizeObserver(records=>requestAnimationFrame(()=>{for(const rec of records)if(rec.target.isConnected)size(rec.target)}));
function size(node){
 const rows=Math.ceil(node.offsetHeight/4);
 if(rows>0&&node.style.gridRowEnd!=='span '+rows)node.style.gridRowEnd='span '+rows;
}
function arrange(){
 wall.disconnect();
 els('.film-photos .frame-d').forEach(card=>{size(card);wall.observe(card)});
}
function update(patch={}){
 const keep=patch.mode&&scrollY>120?els('.frame-d').find(node=>node.getBoundingClientRect().bottom>42):null;
 const anchor=keep&&{slug:keep.dataset.place,top:Math.max(0,keep.getBoundingClientRect().top)};
 const data={...condition(),...patch};
 const {q,mode,catKey,fav}=data;
 route.update(hrefFor(fav?'saved':'home',{q,mode:mode==='words'?mode:'',cat:catKey}));
 el('#query').value=q;el('#filter').value=catKey;
 els('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',mode===b.dataset.mode));
 el('#matches').innerHTML=renderResults(data);arrange();
 const button=el('[data-act=erase]');button.innerHTML=icon(q?'X':'ArrowRight');
 button.title=q?'Очистить':'Начать поиск';button.setAttribute('aria-label',button.title);
 els('[data-word]').forEach(b=>b.classList.toggle('inked',b.dataset.word===q));
 if(anchor){
  const target=el('.frame-d[data-place="'+anchor.slug+'"]');
  if(target)window.scrollBy({top:target.getBoundingClientRect().top-anchor.top,behavior:'instant'});
 }else if(scrollY>240)window.scrollTo({top:0,behavior:'instant'});
}
function render({page,id,params}){
 if(['home','results','saved'].includes(page))return index();
 if(page==='place'&&place[id])return detail(place[id],params)
}
init({name,render,after:arrange,input(node){if(node.id==='query')update({q:node.value});if(node.id==='filter')update({catKey:node.value})},
 action(act,node){
  if(act==='focus'){if(!el('#query'))route.go('home');el('#query').focus()}
  if(act==='erase'){update({q:''});el('#query').focus()}
  if(act==='hint')update({q:node.dataset.word});
  if(act==='view')update({mode:node.dataset.mode});
  if(act==='reset')update({q:'',catKey:''});
  if(act==='all')update({catKey:''});
 },key(e){
  if(e.key==='Enter'&&e.target.id==='query'){e.preventDefault();el('.frame-d')?.focus()}
  if(e.key==='Escape'&&e.target.id==='query'){e.preventDefault();update({q:''})}
 }});
