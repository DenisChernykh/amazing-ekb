import {el,els,link,label,btn,esc,icon,photo,src,listFrom,locationOf,place,toast,hrefFor} from '../../assets/core.js';
import {lib,flush,selected,invitation} from '../../final/state.js';
import {album} from '../../final/reader.js';
import {small,textLink,coverCrops} from '../../final/ui.js';
import {planAction} from '../../final/invite.js';
import {previewPlan,adoptPlan} from '../../final/quotations.js';
import {photosOf,pins,frameFor,byKey,num} from './frames.js';

// A card carries only catalogue slugs and a checked position in the public
// album. A pasted link must never pick up the viewer's saved photographs.
function validMap(ids,raw){
 const map=Object.create(null);
 for(const id of ids){
  const n=raw?.[id];
  if(Number.isInteger(n)&&n>0&&n<album(place[id]).length)map[id]=n;
 }
 return map;
}
const fromLink=(r,ids)=>{
 const raw=Object.create(null);
 for(const token of (r.params.get('photos')||'').slice(0,240).split(',')){
  const m=token.match(/^([a-z\d-]+)\.(\d{1,2})$/u);
  if(m&&ids.includes(m[1]))raw[m[1]]=Number(m[2]);
 }
 return validMap(ids,raw);
};
function encode(ids,map){
 return ids.filter(id=>map[id]).map(id=>id+'.'+map[id]).join(',');
}
export function initCards(){lib.extra.cardShots=validMap(lib.plan,lib.extra.cardShots)}
export function inviteParams(ids,r,origin){
 const map=origin==='link'?fromLink(r,ids):origin==='plan'?validMap(ids,lib.extra.cardShots):{};
 return {photos:encode(ids,map)};
}
export function adoptInvite(r,ids){lib.extra.cardShots=fromLink(r,ids)}

const currentFrame=p=>frameFor(album(p)[lib.extra.cardShots[p.slug]||0]);
export const replacesPhoto=f=>selected(f.p)&&currentFrame(f.p)!==f;
const plane=()=>`<svg class="neg-plane" viewBox="0 0 222 118" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
 <path stroke-dasharray="5 8" d="M4 109Q119 105 78 63C54 42 28 70 63 84Q112 104 155 50"/><path d="M123 40 212 8 181 87 161 58 146 73 147 50Z" fill="var(--prints)"/><path d="m147 51 64-42-50 50-15 14"/>
</svg>`;
const choicesFor=p=>album(p).map(frameFor).filter(Boolean);
const galleryButtons=(p,f)=>`<div class="neg-art-nav" role="group" aria-label="Снимок для приглашения · ${esc(p.title)}">
 ${small('neg-picture','ChevronLeft','Предыдущее фото · '+p.title,`data-slug="${p.slug}" data-dir="-1"`)}
 <span>Кадр ${f.index+1} из ${photosOf(p).length}</span>
 ${small('neg-picture','ChevronRight','Следующее фото · '+p.title,`data-slug="${p.slug}" data-dir="1"`)}
</div>`;

function designLetter(r){
 const ids=listFrom(r.id,3),preview=r.params.get('preview')==='1';
 const map=fromLink(r,ids);
 const top=el('.letter-title');if(!top)return;
 top.querySelector('.cups')?.remove();
 top.querySelector('h1').insertAdjacentHTML('afterend',plane());
 const intro=el('.letter-title p');
 const multiple=ids.some(id=>photosOf(place[id]).length>1);
 if(preview&&multiple)intro.textContent='Выбери фото и цитату Тани для приглашения.';
 if(!preview&&ids.length>1)intro.textContent='Выбери место и скопируй ответ.';
 const list=el('.choices');
 if(ids.length>1&&list){
  const tabs=ids.map((slug,k)=>{
   const p=place[slug];
   return btn('neg-jump',`<b>${String(k+1).padStart(2,'0')}</b><span>${esc(p.title)}</span>${icon('ArrowDown',16)}`,'neg-card-tab',
    `data-slug="${slug}" aria-controls="neg-post-${slug}" ${label('К месту · '+p.title)}`);
  });
  list.insertAdjacentHTML('beforebegin',`<nav class="neg-post-index" aria-label="К местам в приглашении">${tabs.join('')}</nav>`);
 }
 els('.choices .choice').forEach((row,i)=>{
  const p=place[ids[i]],f=frameFor(album(p)[map[p.slug]||0]);
  row.id='neg-post-'+p.slug;row.dataset.slug=p.slug;
  if(!f)return;
  const art=el('.choice-art',row),image=el('.photo',art),to=art.closest('a');
  if(image)image.outerHTML=photo(f.src,f.caption,'',false,true,f.index===0?coverCrops[p.slug]:'');
  if(f.index)to.setAttribute('href',to.getAttribute('href')+(to.hash.includes('?')?'&':'?')+'frame='+f.index);
  const canEdit=preview&&photosOf(p).length>1;
  const info=`<div class="neg-photo-detail"><span class="neg-art-title" aria-live="polite">${esc(f.caption)}</span>
   ${canEdit?galleryButtons(p,f):`<span class="neg-numbered">№ ${num(f.number)}</span>`}</div>`;
  to.insertAdjacentHTML('afterend',info);

 });
}

function shelfMarkup(){
 const list=pins();
 return `<div class="neg-pick-title"><h2>Из моего альбома</h2>${textLink('prints','Все кадры')}</div>
 <div class="neg-pick-roll">${list.map(f=>btn('neg-pick',photo(f.src,'','',true)+`<span>${esc(f.p.title)}</span><i></i>`,'neg-pick',
  `data-slug="${f.p.slug}" data-key="${f.key}" data-ref="${f.a?.id||''}"`)).join('')}</div>`;
}
export function mountCards(r){
 if(r.page==='invite')designLetter(r);
 if(r.page!=='plan')return;
 el('.invite-title .cups')?.remove();
 el('.invite-title h1')?.insertAdjacentHTML('afterend',plane());
 const intro=el('.invite-title p');
 if(intro)intro.textContent='Выбери до трёх мест. Подберём к ним фотографии и цитаты Тани.';
 if(pins().length)el('.proposal-panel')?.insertAdjacentHTML('afterbegin',`<section class="neg-pick-section">${shelfMarkup()}</section>`);
}
export function updateCards(r){
 if(r.page!=='plan')return;
 for(const stub of els('.ticket button.stub')){
  const f=currentFrame(place[stub.dataset.slug]),img=el('.photo',stub);
  if(f&&img?.tagName==='IMG'&&img.src!==src(f.src,true)){
   img.src=src(f.src,true);img.style.objectPosition='center';img.alt=f.caption;
  }
 }
 for(const option of els('.neg-pick')){
  const f=byKey.get(option.dataset.key),active=selected(f.p)&&currentFrame(f.p)===f;
  option.setAttribute('aria-pressed',String(active));
  option.setAttribute('aria-label',(active?'Убрать из приглашения':'Взять для приглашения')+' · '+f.p.title+' · '+f.caption);
  el('i',option).innerHTML=icon(active?'Check':'Plus',17);
 }
}

function changeFrame(r,b,ctx){
 const {ids,same}=previewPlan(r);
 const p=place[b.dataset.slug];
 if(!p||!ids.includes(p.slug)||r.params.get('preview')!=='1')return;
 const shots=fromLink(r,ids),n=shots[p.slug]||0,roll=choicesFor(p);
 const next=roll[(roll.length+n+Number(b.dataset.dir))%roll.length];
 if(!next)return;
 if(next.index)shots[p.slug]=next.index;else delete shots[p.slug];
 if(same||!lib.plan.length){
  if(!same)adoptPlan(r);
  lib.extra.cardShots=shots;flush();
 }
 const params={preview:'1',refs:r.params.get('refs')||'',photos:encode(ids,shots)};
 const dest=hrefFor('invite/'+ids.join(','),params);
 const top=b.getBoundingClientRect().top;
 ctx.route.update(dest);
 const selector=`[data-act=neg-picture][data-slug="${p.slug}"][data-dir="${b.dataset.dir}"]`;
 ctx.refresh(selector);
 const button=el(selector);
 if(button)window.scrollBy({top:button.getBoundingClientRect().top-top,behavior:'instant'});
 const status=el('.choice[data-slug="'+p.slug+'"] .neg-art-title');
 if(status){
  const report=document.createElement('span');report.className='sr';report.setAttribute('role','status');
  status.after(report);requestAnimationFrame(()=>{report.textContent=next.caption});
 }
}
function rememberChoice(s,f){
 if(f?.p?.slug===s&&f.index)lib.extra.cardShots[s]=f.index;
 else delete lib.extra.cardShots[s];
}
function pickPhoto(b,ctx){
 const f=byKey.get(b.dataset.key),p=f?.p;if(!p)return;
 const was=selected(p);
 if(was&&currentFrame(p)!==f){
  rememberChoice(p.slug,f);flush();
  el('.ticket-actions a')?.setAttribute('href','#'+invitation(lib.plan,undefined,true,'plan'));
  updateCards(locationOf());
  toast('В приглашении новый снимок');
  return;
 }
 // Delegate the three-place limit, replacement dialog and draft to the
 // same handlers as every other way of picking a place in the city guide.
 rememberChoice(p.slug,was?null:f);
 planAction('propose',b,ctx);
 updateCards(locationOf());
 const dot=el('[data-plan]');
 if(dot){dot.hidden=!lib.plan.length;dot.textContent=lib.plan.length}
}
export function cardAction(act,b,ctx){
 const r=locationOf(),slug=b.dataset.slug;
 if(act==='neg-jump'&&r.page==='invite'){
  const target=document.getElementById('neg-post-'+slug);
  const top=el('.neg-post-index');
  if(target&&top){
   const margin=top.offsetHeight+(parseFloat(getComputedStyle(top).top)||0)+10;
   el('a',target)?.focus({preventScroll:true});
   window.scrollBy({top:target.getBoundingClientRect().top-margin,behavior:'instant'});
  }
  return true;
 }
 if(act==='neg-picture'&&r.page==='invite'){changeFrame(r,b,ctx);return true}
 if(act==='neg-pick'){pickPhoto(b,ctx);return true}
 if(act==='clear-plan')lib.extra.cardShots={};
 if(act==='merge-quote'&&r.page==='invite'&&place[slug]){
  const raw=fromLink(r,[slug]);
  if(raw[slug]!=null)lib.extra.cardShots[slug]=raw[slug];else delete lib.extra.cardShots[slug];
 }
 if(act==='propose'&&place[slug]){
  const p=place[slug];
  const frame=byKey.get(b.dataset.photo)||(r.page==='place'?frameFor(album(p)[Number(el('.inline-gallery')?.dataset.no)||0]):null);
  if(b.dataset.photo&&frame&&replacesPhoto(frame)){
   rememberChoice(slug,frame);flush();ctx.refresh('.neg-frame-tools [data-act=propose]');
   toast('В приглашении новый снимок','to-plan','Открыть');
   return true;
  }
  rememberChoice(slug,selected(p)?null:frame);
 }
 return false;
}
