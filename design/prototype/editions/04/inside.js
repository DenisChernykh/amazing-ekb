import {el,els,esc,icon,photo,link,label,btn,hrefFor,cat,cats,sets,place,owner,post,count,inSet,inCat,two,locationOf,gestures} from '../../assets/core.js';
import {selected} from '../../final/state.js';
import {album,mediaOf} from '../../final/reader.js';
import {small,textLink,eyebrow,categoryThumb,setArt} from '../../final/ui.js';
import {frameFor,photosOf,pickFor,pins,printCount,num,tone,urlOf,hits,filters} from './frames.js';
import {pinButton,printCard,layout} from './wall.js';

const rangeOf=p=>photosOf(p);
const rollLink=f=>urlOf(f,{roll:'place'});
const pictureIndex=(p,k)=>frameFor(album(p)[Number(k)||0]);
const coverFrames={
 coffee:'gussi.5',restaurants:'privet-livan.4',baths:'sanduny-ural.0',countryside:'leto-na-zavode.0',spa:'bani-sedelniki.5',
 pools:'sky.7',family:'simba.0',workshops:'ogni.0',hotels:'hyatt-regency.4',pastry:'pankoff-bakery.3',active:'loginovo.5',
 delivery:'makume.0',culture:'sinara.0',walks:'novo-tikhvinsky.0',animals:'grigoryevskie-sady.1',beauty:'ton.0'
};
function catPrint(c){
 const all=inCat(c.slug);
 const f=all.flatMap(rangeOf).find(k=>k.key===coverFrames[c.slug])||pickFor(place[categoryThumb[c.slug]])||all.map(pickFor).find(Boolean);
 return link('category/'+c.slug,
  `<span class="neg-tab-art">${photo(f?.src,'','',true)}<b>${two(all.length)}</b></span>
   <span class="neg-tab-title">${esc(c.title)} ${icon('ArrowUpRight',18)}</span>`,
  'category-row neg-tab',label(c.title+' · '+count(all.length)));
}
function catalogue(){
 const index=el('.catalog-index');if(!index)return;
 const groups=els('a',index).map(link=>cat[link.hash.split('/')[1]]).filter(Boolean);
 index.innerHTML=(groups.length===cats.length?groups:cats).map(catPrint).join('');
}
export function collections(){
 return `<section class="neg-collections"><div class="neg-heading">
   <div>${eyebrow('Город по настроению')}<h1>Подборки</h1></div>
   ${textLink('ideas','Предложить место','Shuffle')}</div>
   <div class="neg-volumes">${sets.map((set,i)=>{
    const a=setArt(set);
    const stack=[frameFor(a.photo),...inSet(set.slug).filter(p=>p!==a.p).map(pickFor)].filter(Boolean).slice(0,3);
    return link('collection/'+set.slug,`<div class="neg-series">${stack.map((f,k)=>`<i>${photo(f.src,'','',i>2,i===0)}<small>№ ${num(f.number)}</small></i>`).join('')}</div>
     <div><small>${two(i+1)} &nbsp; / &nbsp; ${count(set.placeSlugs.length)}</small><h2>${esc(set.title)}</h2><p>${esc(a.copy)}</p></div>${icon('ArrowUpRight',28)}`,'neg-volume');
   }).join('')}</div></section>`;
}

let watcher;
function venue(r){
 const info=el('.spot-info'),g=el('.spot-gallery'),p=place[r.id];
 if(!p||!g||!info)return;
 const frame=document.createElement('div');
 frame.className='neg-board';
 g.before(frame);frame.append(g);
 const details=document.createElement('div');details.className='neg-details';frame.append(details);
 const propose=el('[data-act=propose]',info),cta=el('.spot-ctas',info),privatePanel=el('.personal-fields',info);
 if(propose&&cta){propose.classList.add('secondary');cta.append(propose)}
 if(privatePanel)el('.all-writings',info)?.before(privatePanel);
 if(selected(p))cta?.insertAdjacentHTML('afterend',textLink('plan','К приглашению','UsersRound','neg-current-plan'));
 if(!el('.inline-gallery'))return;
 const update=()=>{
  const wrap=el('.inline-gallery',g);
  const f=pictureIndex(p,wrap?.dataset.no);if(!f)return;
  const img=el('.hero-photo .photo',g);
  if(img?.tagName==='IMG')img.alt=f.caption;
  details.innerHTML=`<div>${link(rollLink(f),`<span>№ ${num(f.number)}</span> ${esc(f.caption)} ${icon('ArrowUpRight',17)}`,'neg-details-caption',label('К снимку · '+f.caption))}${pinButton(f)}</div>
   <div>${[...f.colors].map(c=>link(hrefFor('home',{color:c}),`<i style="background:${tone(c)[2]}"></i> ${tone(c)[1]}`,'paper-link',label(tone(c)[1]+' · Найти похожие кадры'))).join('')}${textLink('prints','Весь альбом','Heart')}</div>`;
 };
 watcher=new MutationObserver(update);
 watcher.observe(g,{childList:true});
 update();
}
const relatedRoll=(id,p)=>photosOf(p).filter(f=>f.a?.id===id);
function reelPhotos(r){
 const p=owner[r.id];if(!p)return [];
 const related=relatedRoll(r.id,p);
 return related.length?related:photosOf(p);
}
function reelBody(r,idx){
 const photos=reelPhotos(r);if(!photos.length)return '';
 const f=photos[idx];
 return `<div class="neg-reel-main">
  ${link(rollLink(f),photo(f.src,f.caption,'',false,true),'neg-reel-link',label('К снимку · '+f.caption))}
  ${photos.length>1?small('neg-reel-prev','ChevronLeft','Предыдущее фото')+small('neg-reel-next','ChevronRight','Следующее фото'):''}
 </div><div class="neg-reel-end">
  <span role="status">${photos.length>1?(idx+1)+' / '+photos.length+' · ':''}${esc(f.caption)}</span>${pinButton(f)}
 </div>`;
}
function turnReel(r,d,focus){
 const dock=el('.neg-reel');if(!dock)return;
 const n=reelPhotos(r).length;if(!n)return;
 const idx=(n+Number(dock.dataset.index)+d)%n;
 dock.dataset.index=idx;
 dock.innerHTML=reelBody(r,idx);if(focus)el('[data-act="'+focus+'"]',dock)?.focus({preventScroll:true});
}
export function insideAction(act){
 if(act==='neg-pictures'||act==='neg-paragraphs'){
  const pictures=act==='neg-pictures';
  const target=el(pictures?'#neg-post-photos':'.neg-photo-jump');
  const control=pictures&&target?el('button[data-act=gallery],a.neg-reel-link',target):target;
  if(target&&control){
   const safe=parseFloat(getComputedStyle(document.body).paddingTop)||0;
   const toolbar=el('.reading-bar');
   control.focus({preventScroll:true});
   const head=12+safe+(pictures&&toolbar?toolbar.offsetHeight:0);
   window.scrollBy({top:target.getBoundingClientRect().top-head,behavior:'instant'});
  }
  return true;
 }
 if(!['neg-reel-prev','neg-reel-next'].includes(act))return false;
 turnReel(locationOf(),act==='neg-reel-prev'?-1:1,act);return true;
}
function story(r){
 const a=post[r.id],p=owner[r.id],aside=el('.reading .margins');
 if(!p||!aside)return;
 const roll=reelPhotos(r);
 if(!roll.length)return;
 const direct=roll[0].a===a;
 const intro=`<section class="neg-reel-section">
  <h2>${direct?'Из обзора':'Фото места'}</h2>
  <div class="neg-reel" data-index="0">${reelBody(r,0)}</div>
 </section>`;
 aside.insertAdjacentHTML('afterbegin',intro);
 gestures(el('.neg-reel'),d=>turnReel(r,d));
 const destination=direct&&el('.post-gallery')||el('.neg-reel-section');
 destination.id='neg-post-photos';
 const text=direct?'Фото из обзора':'Фото места';
 const thumb=roll.slice(0,3).map(f=>photo(f.src,'','',true)).join('');
 const quick=btn('neg-pictures',`<span class="neg-corners">${thumb}</span><span>${text} · ${roll.length}</span>${icon('ArrowDown',18)}`,
  'neg-photo-jump','aria-controls="neg-post-photos"');
 el('.column-head')?.insertAdjacentHTML('beforeend',quick);
 const returnToText=btn('neg-paragraphs','К тексту '+icon('ArrowUp',15),'paper-link neg-up');
 const heading=el('.section-head',destination);
 if(heading)heading.insertAdjacentHTML('beforeend',returnToText);
 else el('h2',destination)?.insertAdjacentHTML('beforeend',returnToText);
 // The reel belongs to the margin when reading on a large screen. On a
 // phone the same photographs follow the article, with the place link.
 if(direct&&el('.post-gallery')){
  const target=el('.post-gallery');
  target.classList.add('neg-linked-media');
  const photos=mediaOf(a,p);
  for(const button of els('[data-act=gallery]',target)){
   const f=frameFor(photos[Number(button.dataset.no)]);if(!f)continue;
   button.setAttribute('aria-label','Увеличить · '+f.caption);
   const card=document.createElement('div');card.className='neg-still';
   button.before(card);card.append(button);
   card.insertAdjacentHTML('beforeend',`<div>${link(rollLink(f),'№ '+num(f.number),'',label('К снимку · '+f.caption))}${pinButton(f)}</div>`);
  }
 }
}

function personal(){
 const side=el('.notebook>aside');if(!side)return;
 const pack=pins();
 const view=pack.length?pack.slice(0,3):[pickFor(place.ogni),pickFor(place.sky),pickFor(place.gussi)];
 const intro=link('prints',`<span class="neg-corners">${view.map(f=>photo(f.src,'','',true)).join('')}</span><span><strong>Мой альбом</strong><small>${pack.length?printCount(pack.length):'Сохраняй фото сердечком'}</small></span>${icon('ArrowUpRight',19)}`,'neg-pocket');
 el('.notebook-nav')?.insertAdjacentHTML('afterend',intro);
 const mark=el('.paper-cut');
 const samples=[pickFor(place['pankoff-bakery']),pickFor(place['sanduny-ural']),pickFor(place['leto-na-zavode'])];
 if(mark)mark.innerHTML=`<div class="neg-corners">${samples.map(f=>photo(f.src,'','',true)).join('')}</div>`;
}

function directory(r){
 const c=cat[r.id],set=sets.find(s=>s.slug===r.id),section=el('.directory-intro');
 if(!section)return;
 if(c)el('.dir-actions',section)?.insertAdjacentHTML('beforeend',textLink(hrefFor('home',{category:c.slug}),'Кадры · '+inCat(c.slug).flatMap(rangeOf).length,'Images'));
 if(set){
  const series=inSet(set.slug).map(pickFor).filter(Boolean);
  section.insertAdjacentHTML('beforeend',`<div class="neg-directory-roll" role="group" aria-label="Фотографии подборки">${series.map(f=>link(rollLink(f),photo(f.src,'','',true),'',label(f.p.title+' · '+f.caption))).join('')}</div>`);
 }
}
function searchBridge(r){
 const root=el('.search-page #dynamic');if(!root)return;
 const q=(r.params.get('q')||'').slice(0,96).trim();
 const state=filters(r);
 const data=q?hits({...state,saved:false}).filter(hit=>hit.visible):[];
 const current=el('.neg-bridge',root);
 if(current?.dataset.q===q)return;
 current?.remove();
 if(q&&!data.length)return;
 const imgs=data.length?data.slice(0,4).map(({f})=>f):[pickFor(place.ogni),pickFor(place['pankoff-bakery']),pickFor(place.sky)];
 const intro=q?'На фото · '+printCount(data.length):'Найти по детали на фото';
 // Keep the selected photo all the way from search to the venue. Only
 // a positive visual match may replace a venue's default cover.
 for(const card of els('.card-link[data-ref]',root)){
  const f=data.find(({f})=>f.p.slug===card.dataset.ref)?.f;
  if(!f)continue;
  const image=el('.picture img',card);
  if(image)image.outerHTML=photo(f.src,f.caption,'',true,true);
  if(f.index&&!card.hash.includes('frame=')){
   card.setAttribute('href',card.hash+(card.hash.includes('?')?'&':'?')+'frame='+f.index);
  }
 }
 const dest=data.length===1?urlOf(data[0].f,{q}):hrefFor('home',{q});
 const teaser=link(dest,`<span class="neg-bridge-pics">${imgs.map(f=>photo(f.src,'','',true)).join('')}</span><span>${intro}</span>${icon('ArrowUpRight',20)}`,'neg-bridge',`data-q="${esc(q)}"`);
 const absent=el('.empty',root);
 if(q&&absent){
  el('h2',absent).textContent='В текстах совпадений нет';
  const prints=data.slice(0,6).map((row,n)=>printCard(row,n,state)).join('');
  root.insertAdjacentHTML('afterbegin',teaser+'<div class="neg-found-photos"><div class="neg-stack">'+prints+'</div></div>');
  layout();
 }else if(q)root.insertAdjacentHTML('afterbegin',teaser);
 else el('.clues',root)?.insertAdjacentHTML('afterend',teaser);
}
export function mountInside(r){
 watcher?.disconnect();watcher=null;
 switch(r.page){
  case 'catalog':catalogue();break;
  case 'place':venue(r);break;
  case 'post':story(r);break;
  case 'category':case 'collection':directory(r);break;
  case 'my':personal();break;
  case 'archive':el('.archive-page .directory-intro')?.insertAdjacentHTML('beforeend',textLink('home?view=lines','Листать по абзацам','Quote','neg-archive-shortcut'));break;
  case 'about':el('.about-guide>div')?.insertAdjacentHTML('afterbegin','<h3>Как найти снимок?</h3><p>На главной выбери цвет или опиши деталь, например жёлтые кресла. В подписях к кадрам отмечены видимые детали. В разделе «Тексты» ищи слова из обзоров Тани.</p>');break;
 }
}
export function insideUpdated(r){
 if(r.page==='search')searchBridge(r);
}
