import {esc,el,els,btn,link,icon,label,asset,place,places,search,count,pubFor,type,listFrom,two,distinct,texts,clip,toast,locationOf} from '../assets/core.js';
import {lib,objects,edition,invitation,selected,flush,propose,parseRef,pinpoint} from './state.js';
import {eyebrow,small,primary,textLink,placeImage,empty,meta,control,placeURL,postURL} from './ui.js';
import {getQuery,shell,patchLink} from './library.js';
import {excerpt,paragraphLink} from './reader.js';
import {previewPlan,adoptPlan} from './quotations.js';
import {layerAction} from './layers.js';

const cups=()=>`<img src="${asset('cups')}" class="cups" alt="">`;
const baseChoice=['engels','gussi','sky','sanduny-ural','takie-istorii','pankoff-bakery','leto-na-zavode','ogni'];
function options(r){
 const q=getQuery(r).trim(),mode=['mine','all'].includes(r.params.get('from'))?r.params.get('from'):'ideas';
 const initial=mode==='mine'?objects(lib.saved):mode==='all'?places:objects(distinct([...lib.saved.slice(0,3),...lib.recent.slice(0,2),...baseChoice])).slice(0,10);
 const results=q?search(q):[];
 const refs=new Map(results.map(m=>[m.p.slug,m.hit]));
 const available=q?results.map(v=>v.p):initial;
 const header=q?`<span class="plan-counter" role="status">По всему гиду · ${count(available.length)}</span>`:`<div class="subnav" role="group" aria-label="Откуда выбрать место">${[['ideas','Идеи'],['mine','Закладки'],['all','Все места']].map(([k,t])=>btn('from',t,'',`aria-pressed="${mode===k}" data-key="${k}"`)).join('')}</div>`;
 const none=q?empty('Ничего не нашли','Проверь название или посмотри все места.',control('clear-lookup','Очистить поиск','','secondary'),'SearchX'):empty('Закладок пока нет','Места с закладкой появятся здесь.',control('from','Показать все','','secondary','data-key="all"'),'Bookmark');
 return header+(available.length?`<div class="pick-lines">${available.map(p=>`<div class="proposal">
  ${link(placeURL(p,refs.get(p.slug),q),`<span class="tiny-pic">${placeImage(p)}</span><span>${esc(p.title)}<small>${esc(type(p))}</small></span>`,'proposal-body')}
  ${small('propose',selected(p)?'Check':'Plus',(selected(p)?'Убрать · ':'Предложить · ')+p.title,`aria-pressed="${selected(p)}" data-slug="${p.slug}" data-ref="${esc(pinpoint(refs.get(p.slug),q))}"`)}
 </div>`).join('')}</div>`:none);
}
function slots(){
 const n=lib.plan.length;
 return `<div class="ticket-top"><span aria-live="polite">${n?btn('ticket-peek','Выбрано '+n+' из 3'+icon('ChevronDown',17),'ticket-peek','aria-expanded="false" aria-controls="tickets"'):''}<span class="ticket-count">Выбрано ${n} из 3</span></span>${n?btn('clear-plan','Очистить','paper-link'):''}</div>
 ${n?'<div id="tickets" hidden>'+objects(lib.plan).map(p=>btn('propose',esc(p.title)+icon('X',18),'ticket-item',`data-slug="${p.slug}" ${label('Убрать из приглашения · '+p.title)}`)).join('')+'</div>':''}
 <div class="ticket-roll">${Array.from({length:3},(_,i)=>{
  const p=place[lib.plan[i]];
  return p?btn('propose',placeImage(p,'',true,true)+`<span class="stub-caption">${esc(p.title)}</span><i>${icon('X',17)}</i>`,'stub',`data-slug="${p.slug}" ${label('Убрать из приглашения · '+p.title)}`):`<div class="stub vacant" aria-hidden="true"><span>${two(i+1)}</span></div>`;
 }).join('')}</div>
 <div class="ticket-actions">${n?primary(invitation(lib.plan,undefined,true),'К приглашению','ArrowRight'):'<button type="button" class="primary" disabled>К приглашению</button>'}
 ${n?small('share-invite','Share','Скопировать приглашение'):''}</div>`;
}
export function compose(r){
 const q=getQuery(r);
 return shell(`<div class="invite-grid">
 <div class="invite-title">${cups()}${eyebrow('Планы на встречу')}<h1>Куда <em>пойдём?</em></h1><p>Добавь до трёх мест. Для каждого в приглашении будет обзор Тани.</p></div>
 <aside class="ticket">${slots()}</aside>
 <section class="proposal-panel"><h2 class="sr">Выбор мест</h2><div class="input-row">${icon('Search',20)}<input type="search" id="lookup" aria-label="Найти место во всём гиде" placeholder="Поиск по всему гиду" maxlength="96" value="${esc(q)}">${small('clear-lookup','X','Очистить поиск',q?'':'hidden')}</div>
 <div id="proposals">${options(r)}</div></section></div>`,'plan-page');
}
function choice(p,i,chosen,preview,refs){
 const ref=refs.map(k=>parseRef(p,k)).find(Boolean);
 const posts=pubFor(p),a=ref?.article||posts.find(v=>texts[v.id])||posts[0];
 const quote=ref?.quote||excerpt(a,'');
 const path=ref?.quote?paragraphLink(a,ref.number):postURL(a);
 const quoteAction=preview&&posts.some(item=>texts[item.id])?control('choose-quote',ref?.quote?'Сменить цитату':'Выбрать цитату','Quote','paper-link',`data-slug="${p.slug}" data-primary="${esc(a.id)}" data-ref="${esc(ref?.article?ref.article.id+(ref.number!=null?'.'+ref.number:''):'')}"`):'';
 const choose=btn('vote',icon(chosen?'Check':'Heart',18)+(chosen?'Мой выбор':'Хочу сюда'),chosen?'primary':'secondary',`aria-pressed="${chosen}" data-slug="${p.slug}"`);
 const myLink=placeURL(p,ref?.article,undefined,ref?.number);
 return `<article class="choice ${chosen?'chosen':''}">
  ${link(myLink,`<div class="choice-art">${placeImage(p,'',false,true)}<span class="choice-number">${two(i+1)}</span></div><div class="cap">${esc(type(p))}</div><h2>${esc(p.title)} ${icon('ArrowUpRight',21)}</h2>`)}
  <div class="reply-buttons">${textLink(path,texts[a.id]?'Обзор':a.type==='видео'?'Видео':'Публикация','BookOpen')+(preview?quoteAction:choose)}</div>
  ${chosen?`<div class="answer-box"><span>${icon('Check',18)} ${esc(p.title)}</span>${control('answer','Мой ответ','MessageCircle','primary',`data-slug="${p.slug}"`)}</div>`:''}
  <p>${esc(p.description)}</p>
  ${quote?link(path,`<blockquote>«${esc(ref?.quote?quote:clip(quote,160))}»</blockquote><span>Таня Стрельчук · ${meta(a,false)}${!edition&&/₽|руб/iu.test(quote)?' · Цены на дату обзора':''}</span>`,'mini-review',label('К обзору · '+a.title)):''}
 </article>`;
}
export function invitationPage(r){
 const ids=listFrom(r.id,3);
 if(!ids.length)return empty('Не нашли эти места','Проверь ссылку или составь своё приглашение.',primary('plan','Выбрать места'),'UsersRound');
 const refs=(r.params.get('refs')||'').split(',').filter(id=>ids.some(s=>parseRef(place[s],id)));
 const preview=r.params.get('preview')==='1',answer=!preview&&ids.includes(r.params.get('pick'))?place[r.params.get('pick')]:null;
 const sharable=invitation(ids,refs);
 const separate=preview&&lib.plan.length&&!previewPlan(r).same;
 const slug=ids[0],already=lib.plan.includes(slug);
 const mergeLabel=already?'Обновить в плане':lib.plan.length===3?'Заменить одно место':'Добавить к плану';
 const reminder=edition&&separate&&ids.length>1?`<aside class="aside-plan distinct-plan"><div><b>Отдельное приглашение</b><p>Твой текущий план остаётся без изменений.</p></div>${textLink('plan','К моему плану','ArrowRight')}</aside>`:'';
 const merge=separate&&ids.length===1?`<aside class="aside-plan"><div><b>Отдельное приглашение</b><p>В твоём плане — ${objects(lib.plan).map(p=>esc(p.title)).join(', ')}.</p></div>
  ${control('merge-quote',mergeLabel,already?'RefreshCw':'Plus','paper-link',`data-slug="${esc(slug)}" data-origin="invite" data-ref="${esc(refs[0]||'')}"`)}</aside>`:'';
 const solo=ids.length===1;
 const hint=edition&&preview?'Проверь места и цитаты. Для чата можно выбрать текст или открытку.':preview?(solo?'Проверь приглашение и скопируй его для чата.':'Проверь места и цитаты Тани. Скопируй приглашение для чата.'):
  solo?'Загляни в обзор Тани. Если место нравится, подготовь ответ.':'Выбери одно место и скопируй ответ для чата.';
 return shell(`<div class="letter-title${solo?' solo':''}"><div>${eyebrow(preview?'Твоё приглашение':'Приглашение на встречу')}<h1>${solo?'Пойдём <em>вместе?</em>':'Куда <em>пойдём?</em>'}</h1>
 <p>${hint}</p></div>
 ${cups()}<div class="letter-buttons">${preview?control('share-invite',edition?'Поделиться':'Скопировать','Share','primary',`data-slugs="${esc(ids.join(','))}" data-refs="${esc(refs.join(','))}"`)+control('edit-plan','Изменить места','PenLine','paper-link'):''}</div></div>
 ${reminder}${merge}<section class="choices x${ids.length}" aria-label="Предложения">${objects(ids).map((p,i)=>choice(p,i,answer===p,preview,refs)).join('')}</section>
 <div class="letter-end">${preview?textLink(sharable,'Посмотреть глазами получателя','Eye'):textLink('plan','Собрать своё приглашение','Plus')}</div>`,'invite-page');
}
export function planInput(value,route){
 const r=locationOf();if(r.page!=='plan')return;
 route.textEntry(patchLink(r,{q:value}));
 el('.proposal-panel [data-act=clear-lookup]').hidden=!value;
 el('#proposals').innerHTML=options(locationOf());
}
function updateComposer(focus){
 const ticket=el('.ticket');
 const first=els('.proposal').find(n=>n.getBoundingClientRect().bottom>ticket.getBoundingClientRect().bottom);
 const scrollAnchor=first?.getBoundingClientRect().top;
 const tray=el('#tickets'),shown=tray&&!tray.hidden;
 const slotIndex=els('.ticket-item').indexOf(focus);
 ticket.innerHTML=slots();
 if(shown&&lib.plan.length){
  el('#tickets').hidden=false;el('.ticket-peek').setAttribute('aria-expanded','true');
  if(slotIndex>=0)focus=els('.ticket-item')[Math.min(slotIndex,lib.plan.length-1)];
 }else ticket.classList.remove('expanded');
 for(const b of els('.proposal button')){
  const active=lib.plan.includes(b.dataset.slug),p=place[b.dataset.slug];
  b.innerHTML=icon(active?'Check':'Plus');
  b.setAttribute('aria-pressed',active);
  b.title=(active?'Убрать · ':'Предложить · ')+p.title;
  b.setAttribute('aria-label',b.title);
 }
 if(first&&scrollY>180)window.scrollBy({top:first.getBoundingClientRect().top-scrollAnchor,behavior:'instant'});
 if(focus?.isConnected)focus.focus({preventScroll:true});
 else el('#lookup')?.focus();
}
export function planAction(name,b,{route,refresh}){
 const r=locationOf(),s=b.dataset.slug;
 if(name==='ticket-peek'){
  const tray=el('#tickets');tray.hidden=!tray.hidden;
  b.setAttribute('aria-expanded',String(!tray.hidden));el('.ticket').classList.toggle('expanded',!tray.hidden);
 }
 if(name==='clear-lookup'){
  const input=el('#lookup');input.value='';input.focus();planInput('',route);
 }
 if(name==='from'){
  const k=b.dataset.key;
  route.update(patchLink(r,{from:k==='ideas'?'':k}));
  el('#proposals').innerHTML=options(locationOf());el('[data-act=from][aria-pressed=true]')?.focus({preventScroll:true});
 }
 if(name==='merge-quote'&&place[s]){
  if(lib.plan.length===3&&!lib.plan.includes(s)){layerAction('replace',b);return}
  propose(s,b.dataset.ref);flush();
  route.update(invitation(lib.plan,undefined,true,'plan'));refresh('[data-act=share-invite]');
  el('.letter-title')?.scrollIntoView({block:'start',behavior:'instant'});
  toast('Приглашение обновлено');
 }
 if(name==='edit-plan'){
  const {same}=previewPlan(r);
  if(!same&&lib.plan.length){layerAction('change-plan',b);return}
  if(!same)adoptPlan(r);
  route.go('plan');
 }
 if(name==='clear-plan'){lib.plan=[];lib.planRefs={};flush();updateComposer()}
 if(name==='propose'&&place[s]){
  const i=lib.plan.indexOf(s);
  if(i<0&&lib.plan.length===3){layerAction('replace',b);return}
  if(i<0)propose(s,b.dataset.ref);else{lib.plan.splice(i,1);delete lib.planRefs[s]}
  flush();
  if(r.page==='plan')updateComposer(b);
  else{refresh('[data-act=propose]');toast(i<0?'Добавлено в приглашение':'Убрано из приглашения','to-plan','Открыть')}
 }
 if(name==='to-plan')route.go('plan');
 if(name==='vote'){
  const chosen=r.params.get('pick')!==s;
  const y=b.getBoundingClientRect().top;
  const control='[data-act=vote][data-slug="'+s+'"]';
  route.update(patchLink(r,{pick:chosen?s:''}));refresh(control);
  window.scrollBy({top:el(control).getBoundingClientRect().top-y,behavior:'instant'});
  if(chosen){
   const box=el('.answer-box');
   el('button',box).focus({preventScroll:true});
   box.scrollIntoView({block:'nearest',behavior:'instant'});
  }
 }
}
