import {place,post,owner,link,el,els,icon,label,withBodies,listFrom,highlight,clip} from '../assets/core.js';
import {bookmarkCount,lib,parseRef,example} from '../final/state.js';
import {goBack,small,placeImage} from '../final/ui.js';
import {home,nextCard,mountHome,wipe,setupSearch} from './home.js';
import {addJumps} from '../editions/jumps.js';
import {winterTiles,winterPage,mail,quote,foundRef,sourceLabel} from './season.js';

const menu=[['home','Гид','House'],['catalog','Места','MapPin'],['collections','Подборки','Layers'],['archive','Обзоры','BookOpen'],['my','Мои','Bookmark']];
const symbol=`<img class="emblem" alt="" src="emblem.svg" width="36" height="36">`;
const stamp=link('home',symbol+'<span>Amazing EKB</span>','identity',label('Amazing EKB · Главная'));
const counter=()=>`<b class="saved-count" aria-hidden="true" ${bookmarkCount()?'':'hidden'}>${bookmarkCount()}</b>`;
const inviteTitle=()=>icon('Send',19)+'<span>Позвать<span> друзей</span></span>'+(lib.plan.length?'<b>'+lib.plan.length+'</b>':'');
export function chrome(r,{current,back,top}){
 const inner=r.page!=='home';
 const group=r.page==='winter'?'collections':r.page==='about'?'about':r.page==='plan'||r.page==='invite'?'plan':current;
 const previous=r.page==='winter'?'collections':back;
 const active=page=>group===page?'aria-current="page"':'';
 const header=`<header class="town-head ${inner?'inner':''}">
 <div>${inner?goBack(previous):''}${stamp}
 <nav class="town-nav" aria-label="Разделы">
 ${[...menu.slice(1,4),['about','О Тане']].map(([page,title])=>link(page,title,'',active(page))).join('')}</nav>
 <div class="town-actions">
 ${inner&&r.page!=='search'?link('search',icon('Search',21),'mini door',label('Поиск')):''}
 ${link('my',icon('Bookmark',20)+'<span>Мои</span>'+counter(),'my-link',active('my'))}
 ${link('plan',inviteTitle(),'call',active('plan'))}</div></div>
 </header>`;
 const bottom=`<nav class="main-nav bottom" aria-label="Разделы">${menu.map(([page,title,i])=>link(page,icon(i,21)+'<span>'+title+'</span>'+(page==='my'?counter():''),'',active(page))).join('')}</nav>`;
 const footer=`<footer class="folio">${stamp}<div>${link('about','О Тане')}${link('archive','Все публикации')}${link('plan','Позвать друзей')}<a href="review.html" target="_top">О дизайне ${icon('ArrowUpRight',16)}</a></div>${small('up','ArrowUp','В начало страницы')}</footer>`;
 return {header,bottom,footer,top:r.page==='winter'?'<div class="overline">'+goBack(previous)+'</div>':top};
}
export function title(r,original){
 return r.page==='home'?'Куда сходить в Екатеринбурге? Гид Тани Стрельчук · Amazing EKB':original;
}
export function screen(r,base){
 if(r.page==='home')return home();
 if(r.page==='winter')return winterPage(r.id);
 if(!['collections','place','post','about','plan','invite'].includes(r.page))return;
 const html=base(r);
 if(!html)return;
 const template=document.createElement('template');
 template.innerHTML=html;
 const get=s=>el(s,template.content);
 if(r.page==='collections'){
  const covers=['engels','sanduny-ural'];
  els('.occasion .photo-lens',template.content).slice(0,2).forEach((figure,n)=>{figure.innerHTML=placeImage(place[covers[n]],'',false)});
  get('.section-intro').innerHTML=`<h1>Подборки</h1><p>Выбирай, как провести день. Внутри каждой подборки есть места, фотографии и обзоры Тани.</p>`;
  get('.occasions').insertAdjacentHTML('beforebegin',`<section class="all-winter"><h2>${icon('Snowflake',30)}Декабрь в городе</h2>${winterTiles()}</section><h2 class="evergreen">На круглый год</h2>`);
 }
 if(r.page==='place'){
  const p=place[r.id],button=get('[data-act=propose]');
  const selected=button.getAttribute('aria-pressed')==='true';
  button.innerHTML=icon(selected?'Check':'Plus',18)+(selected?'В приглашении':'Добавить к другим местам');
  const match=parseRef(p,button.dataset.ref),q=r.params.get('q');
  const a=match?.article||withBodies(p)[0];
  const ref=foundRef(a,q,r.params.get('line'));
  const selectedLine=parseRef(p,ref);
  if(ref)button.dataset.ref=ref;
  if(q&&a&&get('.quoted blockquote')){
   const excerpt=selectedLine?.quote||quote(a);
   if(excerpt){
    const shown=clip(excerpt,225);
    const words=get('.quoted blockquote');
    if(highlight(shown,q).includes('<mark>')){
     words.innerHTML='«'+highlight(shown,q)+'»';
     const about='Открыть обзор · '+shown;
     get('.quoted').setAttribute('aria-label',about);
     get('.quoted').title=about;
    }
   }
  }
  if(a?.id==='telegram-791'&&get('.passage-by small'))get('.passage-by small').prepend('О доставке · ');
  get('.read-link').insertAdjacentHTML('afterend',mail(p,ref,'Позвать сюда','secondary'));
  const map=get('.spot-ctas .paper-link');
  if(map){
   const row=document.createElement('div');row.className='useful-map';
   row.append(map);
   get('.spot-ctas').after(row);
  }
 }
 if(r.page==='post'&&owner[r.id]){
   const p=owner[r.id];
   get('.at-place').insertAdjacentHTML('beforeend',mail(p,foundRef(post[r.id],r.params.get('q'),r.params.get('line'))));
 }
 if(r.page==='plan'){
  get('.invite-title p').textContent='Выбери до трёх мест. Гид соберёт открытку с фотографиями и цитатами Тани. Останется добавить пару слов от себя.';
 }
 if(r.page==='about'){
  const line=get('.profile-copy p');
  line.textContent='Таня Стрельчук пишет о местах Екатеринбурга и окрестностей в блоге «Стрельчук в Екатеринбурге». Она пробует вафли с лисичками, лепит кружки и рассказывает, ради чего готова вернуться.';
  get('.about-guide>div:last-child').insertAdjacentHTML('afterbegin','<h3>С чего начать?</h3><p>Выбери место в подборке или найди обзор по запомнившейся детали. В карточке места можно прочитать впечатления Тани, сохранить идею на потом или сделать открытку для друзей.</p>');
 }
 const send=get('.letter-buttons [data-act=share-invite]');
 if(send){
  send.dataset.art='1';
  send.innerHTML=icon('Send',18)+'Открытка и текст';
  const edit=get('.letter-buttons [data-act=edit-plan]');
  edit.setAttribute('aria-label','Изменить места');
  edit.innerHTML=icon('PenLine',17)+'Изменить';
  const last=send.cloneNode(true);
  last.classList.add('finish-card');
  get('.letter-end').prepend(last);
 }else if(r.page==='invite'&&get('.letter-title p')){
  const total=els('.choice',template.content).length;
  if(total>1)get('.letter-title p').textContent='Выбери одно из '+(total===2?'двух':'трёх')+' мест. Гид подготовит ответ, который можно отправить в чат.';
 }
 for(const name of els('.choice .mini-review[href^="#post/telegram-791"]>span',template.content)){
  name.prepend('Обзор доставки · ');
 }
 return template.innerHTML;
}
export function setup(){setupSearch()}
export function mounted(r,kind,ctx){
 if(example&&kind==='reload'){
  const scene=new URLSearchParams(location.search).get('sample');
  if(scene==='suggestions'&&r.page==='home')requestAnimationFrame(()=>{
   const field=el('#clue');
   if(!field)return;
   field.value='пихта';field.focus({preventScroll:true});field.dispatchEvent(new Event('input'));
  });
  if(scene==='message'||scene==='signature'||scene==='proof')queueMicrotask(()=>{
   const button=el('main [data-act=share-invite]');
   if(button&&!el('#sheet').open)ctx.layerAction('share-invite',button);
   if(scene==='message')el('#sheet [data-act=as-message]')?.click();
   if(scene==='signature'){
    const sign=el('#sign');
    if(sign){sign.value='Маш, давай в субботу в 11?';sign.dispatchEvent(new Event('input'))}
   }
   if(scene==='proof'){
    const zoom=el('#sheet [data-act=enlarge]');
    if(zoom){
     const watch=new MutationObserver(()=>{
      if(!zoom.disabled){watch.disconnect();zoom.click()}
     });
     watch.observe(zoom,{attributes:true,attributeFilter:['disabled']});
    }
   }
  });
 }
 if(r.page==='home')mountHome(ctx.route,kind);
 if(r.page==='invite')addJumps(r);
}
export function updated(){
 const invite=el('.town-actions .call');
 if(invite)invite.innerHTML=inviteTitle();
}
export function action(name){
 if(name==='another-idea'){nextCard();return true}
 if(name==='wipe'){wipe();return true}
}
export function outgoing(d,original){
 if(d.name!=='share-invite')return original;
 const ids=listFrom(d.slugs||lib.plan,3),refs=d.refs==null?Object.values(lib.planRefs):d.refs.split(',');
 const lines=ids.map((id,i)=>{
  const p=place[id],ref=refs.map(key=>parseRef(p,key)).find(Boolean);
  const a=ref?.article||withBodies(p)[0];
  const excerpt=ref?.quote||quote(a);
  const prefix=ids.length===1?'':(i+1)+'. ';
  return prefix+p.title+(excerpt?'\n«'+excerpt+'»\n'+sourceLabel(a,excerpt):'');
 });
 return (ids.length===1?'Пойдём вместе?':'Куда пойдём вместе?')+'\n\n'+lines.join('\n\n')+'\n\n'+(ids.length===1?'Когда тебе удобно?':'Какой вариант тебе нравится?');
}
export {delivery} from './letter.js';
