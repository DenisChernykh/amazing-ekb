import {addJumps} from '../jumps.js';
import {el,els,esc,btn,icon,link,label,two,count,place,places,asset,cat,inCat,sets,owner,post,type,photo,distinct,locationOf,hrefFor,toast} from '../../assets/core.js';
import {lib,selected,flush,propose,pinpoint,parseRef} from '../../final/state.js';
import {placeImage,textLink,small,setArt,goBack,categoryThumb} from '../../final/ui.js';
import {prepare,mountMeeting,whenPage,planStrip,stashButton,pocketPage,meetingAction,clockInput,enrichPreview,color} from './meeting.js';
export {inviteParams,adoptInvite,outgoing,printEvent} from './meeting.js';

const tour=['engels','sanduny-ural','ogni','muru','sky','privet-livan','gussi','tribu','bani-sedelniki','simba','pankoff-bakery','leto-na-zavode'];
export const title=(r,name)=>'Куда пойдём? · '+name;
export const setup=prepare;
const navLinks=[['home','Афиша','House'],['catalog','Места','LayoutGrid'],['plan','Встреча','Ticket'],['archive','Обзоры','BookOpen'],['my','Мои','Bookmark']];
const counter=()=>`<i class="e-number" ${lib.plan.length?'':'hidden'}>${lib.plan.length}</i>`;
function ribbon(active){
 return `<nav aria-label="Основное меню" class="main-nav bottom e-bottom">${navLinks.map(([k,n,i])=>link(k,`<i class="e-tab-icon">${icon(i,21)}${k==='plan'?counter():''}</i><span>${n}</span>`,'',k===active?'aria-current="page"':'')).join('')}</nav>`;
}
export function chrome(r,{current,back,footer}){
 const home=r.page==='home';
 const active=['when','plan','invite'].includes(r.page)?'plan':r.page==='meetings'?'my':current==='collections'?'catalog':current;
 const withBack=!home&&r.page!=='search';
 const logo=`<div class="e-brand">${link('home','amazing ekb','e-word',label('На главную · Amazing EKB'))}${link('about','Гид Тани Стрельчук','e-credit')}</div>`;
 const find=link('search',icon('Search',23),'e-find',label('Поиск'));
 const plan=link('plan',icon('Ticket',23)+'<span>Встреча</span>'+counter(),'e-meet',label('Собрать приглашение'));
 const opts=(links)=>links.map(([k,n])=>link(k,n,'',k===current?'aria-current="page"':'')).join('');
 const header=`<header class="e-header${home?' e-front':''}">
 <div class="e-north">${withBack?goBack(r.page==='when'?'plan':r.page==='meetings'?'my':back):find}
 <nav aria-label="Разделы">${opts([['catalog','Места'],['collections','Подборки'],['archive','Обзоры']])}</nav></div>
 ${logo}
 <div class="e-north e-north-right">${withBack?find:''}${plan}${link('my',icon('Bookmark',22)+'<i class="saved-count" hidden></i>','e-saved',label('Мои места'))}</div></header>`;
 return {header,top:'',bottom:ribbon(active),footer:footer.replace('Все публикации','Все обзоры')};
}
function item(p){
 const on=selected(p);
 return `<div class="e-mate">
 ${link('place/'+p.slug,`<span class="e-print">${placeImage(p,'',true,true)}</span><span><strong>${esc(p.title)}</strong><small>${esc(type(p))}</small></span>`)}
 ${btn('e-toggle',icon(on?'Check':'Plus',26),'e-ring',`data-slug="${p.slug}" aria-pressed="${on}" ${label((on?'Убрать из приглашения':'В приглашение')+' · '+p.title)}`)}
 </div>`;
}
function home(r){
 const deck=distinct([...tour,...places.map(p=>p.slug)]).filter(id=>place[id]);
 const i=Number(r.params.get('pair'));
 const start=Number.isInteger(i)&&i>=0&&i<deck.length/2?i:0;
 const pair=deck.slice(2*start,2*start+2);
 const has=lib.plan.length;
 const big=(path,t)=>link(path,t+icon('ArrowUpRight',25),'e-cta');
 return `<div class="e-bill">
 <section class="e-splash">
 <div class="e-sign"><h1>Куда<br>пойдём?</h1><img src="${asset('cups')}" class="e-cups" alt=""></div>
 <p>Выбери до трёх мест для встречи</p></section>
 <section class="e-block" aria-label="Идеи для встречи"><div class="e-stock e-admission">
 <div class="e-pair" aria-live="polite">${pair.map(s=>item(place[s])).join('')}</div>
 <div class="e-tear">${btn('e-more',icon('RefreshCw',19)+' Ещё пара идей','','data-pair="'+((start+1)%Math.ceil(deck.length/2))+'"')}
 ${start?small('e-more','RotateCcw','Предыдущая пара','data-pair="'+(start-1)+'"','e-prev'):''}
 <span aria-live="polite">${has} из 3</span></div></div>
 ${has?big('plan','Моя встреча · '+has):big('catalog/all','Все '+count(places.length))}
 ${has?`<div class="e-actions">${textLink('catalog/all','Все места','Search')+textLink('when','Повод и время','CalendarDays')}</div>`:''}</section></div>
 <section class="e-program"><div class="section-head"><h2>Есть повод</h2>${textLink('collections','Все подборки')}</div>
 <div class="e-bills">${sets.map((s,i)=>{
  const art=setArt(s);
  return link('collection/'+s.slug,`<span class="e-bphoto">${photo(art.photo,'','',true,false,art.pos)}</span><span class="e-playbill"><span>${two(i+1)} / ${count(s.placeSlugs.length)}</span><b>${esc(s.title)}</b>${icon('ArrowUpRight',22)}</span>`,'e-billboard');
 }).join('')}</div></section>
 <section class="e-program"><div class="section-head"><h2>Куда позвать?</h2>${textLink('catalog','Все категории')}</div>
 <div class="e-agenda">${['coffee','restaurants','baths','family','workshops','countryside'].map(c=>link('category/'+c,`<span class="e-print">${placeImage(place[categoryThumb[c]])}</span><strong>${esc(cat[c].title)}</strong><span>${two(inCat(c).length)}</span>${icon('ArrowUpRight',22)}`)).join('')}</div></section>
 <div class="e-program e-credits">${link('meetings',icon('TicketCheck',25)+'Мои встречи'+icon('ArrowRight',24))}${link('quiz',icon('Dices',25)+'Узнать город'+icon('ArrowRight',24))}${link('about',icon('HeartHandshake',25)+'О Тане и гиде'+icon('ArrowRight',24))}</div>`;
}
function placeFocus(root,p){
 const ctrl=root.querySelector('.personal-line [data-act=propose]'),ctas=root.querySelector('.spot-ctas');
 if(!ctrl||!ctas||!p)return;
 ctrl.className='primary e-invite-here';
 const on=selected(p);
 ctrl.innerHTML=icon(on?'Check':'Plus',20)+(on?'В приглашении':'В приглашение');
 ctas.querySelector('.read-link')?.classList.replace('primary','paper-link');
 ctas.prepend(ctrl);
 if(locationOf().params.get('q')||locationOf().params.has('line')){
  const read=ctas.querySelector('.read-link');
  ctrl.className='secondary e-invite-here';read?.classList.replace('paper-link','primary');ctas.prepend(read);
 }
 if(on)ctrl.insertAdjacentHTML('afterend',link('plan','К встрече'+icon('ArrowUpRight',18),'paper-link'));
 const title=root.querySelector('.spot-info h1');
 if(title)title.setAttribute('data-length',p.title.length>25?'long':'short');
}
function postFocus(root,r){
 const p=owner[r.id],a=post[r.id];
 if(!p||!a)return;
 const ref=pinpoint(a,r.params.get('q'),r.params.get('line'));
 const choice=selected(p)?textLink('plan','В приглашении','Check'):btn('propose',icon('TicketPlus',19)+'Позвать сюда','paper-link',`data-slug="${p.slug}" data-ref="${esc(ref)}" aria-pressed="false"`);
 root.querySelector('.column-head')?.insertAdjacentHTML('beforeend',`<div class="e-post-call">${choice}</div>`);
}
export function screen(r,base){
 if(r.page==='home')return home(r);
 if(r.page==='when')return whenPage();
 if(r.page==='meetings')return pocketPage();
 if(!['place','post','plan','invite','my','catalog'].includes(r.page))return;
 const template=document.createElement('template');const page=base(r);if(!page)return;template.innerHTML=page;
 const root=template.content;
 if(r.page==='place')placeFocus(root,place[r.id]);
 if(r.page==='post')postFocus(root,r);
 if(r.page==='plan')root.querySelector('.invite-title')?.insertAdjacentHTML('beforeend',planStrip());
 if(r.page==='invite')enrichPreview(r,root);
 if(r.page==='my')root.querySelector('.notebook-title')?.insertAdjacentHTML('afterend',link('meetings',icon('TicketCheck',21)+'Мои встречи'+icon('ArrowUpRight',18),'e-notebook'));
 if(r.page==='catalog')root.querySelector('.catalog-tools .subnav')?.insertAdjacentHTML('beforeend',link('collections','Подборки','e-scenarios'));
 return template.innerHTML;
}
export function updated(r){
 for(const el of els('.e-number')){el.textContent=lib.plan.length;el.hidden=!lib.plan.length}
 const pin=el('#e-pin');
 if(pin)pin.innerHTML=stashButton(r);
 for(const card of els('.place-card[data-place]')){
  const p=place[card.dataset.place];if(!p||el('.e-summon',card))continue;
  const match=el('.card-link',card);
  const params=match?new URLSearchParams(match.getAttribute('href').split('?')[1]):null;
  const article=parseRef(p,params?.get('ref'))?.article;
  const key=pinpoint(article,params?.get('q'));
  const on=selected(p);
  card.insertAdjacentHTML('beforeend',btn('e-toggle',icon(on?'Check':'Plus',20),'e-summon',`data-slug="${p.slug}" data-ref="${esc(key)}" aria-pressed="${on}" ${label((on?'Убрать из приглашения':'Добавить в приглашение')+' · '+p.title)}`));
 }
}
export function mounted(r){
 document.body.dataset.tone=color(r);
 mountMeeting(r);addJumps(r);updated(r);
}
export const input=clockInput;
export function action(act,b,ctx){
 if(meetingAction(act,b,ctx))return true;
 if(act==='e-more'){
  const next=Number(b.dataset.pair);
  ctx.route.update(hrefFor('home',{pair:next||''}));
  ctx.refresh(b.classList.contains('e-prev')&&next?'.e-prev':'[data-act=e-more]');
  el('.e-pair')?.classList.add('e-rustle');
  return true;
 }
 if(act==='e-toggle'){
  const s=b.dataset.slug;
  const i=lib.plan.indexOf(s);
  if(i<0&&lib.plan.length===3){ctx.layerAction('replace',b);return true}
  if(i<0)propose(s,b.dataset.ref);
  else{lib.plan.splice(i,1);delete lib.planRefs[s]}
  flush();
  if(locationOf().page==='home')ctx.refresh('[data-act=e-toggle][data-slug="'+s+'"]');
  else{
   b.innerHTML=icon(i>=0?'Plus':'Check',20);b.setAttribute('aria-pressed',i<0);
   b.title=(i>=0?'Добавить в приглашение':'Убрать из приглашения')+' · '+place[s].title;
   b.setAttribute('aria-label',b.title);
   updated(locationOf());
   toast(i<0?'Добавлено в приглашение':'Убрано из приглашения','to-plan','Открыть');
  }
  return true;
 }
}
