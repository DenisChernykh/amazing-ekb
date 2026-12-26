import {addJumps} from '../jumps.js';
import {esc,el,els,icon,link,label,sets,place,asset,post} from '../../assets/core.js';
import {lib,selected} from '../../final/state.js';
import {goBack,textLink,primary} from '../../final/ui.js';
import {reader,desk,prepare,mount,issueLabel,issuePath,bookshelf,deskLink,addButton,scraps} from './book.js';
export {action,input,keydown} from './book.js';

export const title=(r,name)=>'Городской журнал · '+name;
export const setup=prepare;
const planLink=(mobile=false)=>link('plan',icon('UsersRound',19)+'<span>'+(mobile?'Позвать':'Позвать друзей')+'</span>'+`<i class="j-count" ${lib.plan.length?'':'hidden'}>${lib.plan.length}</i>`,'j-to-plan',label('Собрать приглашение'));
export function chrome(r,{top,header}){
 const issue=r.page==='issue',desk=r.page==='desk';
 const fallback=issue?(r.id==='mine'?'desk':'collections'):'my/quotes';
 header=header.replace('</nav>',planLink()+'</nav>');
 if(desk||issue){
  header=header.replace('data-fallback="home"','data-fallback="'+fallback+'"');
  if(issue)top='';else top='<div class="overline">'+goBack('my/quotes')+'</div>';
 }
 if(issue)return {header:`<header class="j-mast">${goBack(fallback)}${link('home','Amazing EKB','wordmark')}${planLink(true)}</header>`,top};
 return {header,top};
}
export function screen(r,base){
 if(r.page==='issue')return reader(r);
 if(r.page==='desk')return desk(r);
 if(!['home','collection','collections','my','place','post','plan','invite'].includes(r.page))return;
 const dom=document.createElement('template'),page=base(r);
 if(!page)return;
 dom.innerHTML=page;
 const root=dom.content;
 if(r.page==='home'){
  root.querySelector('.mobile-search .search-door span').textContent='Место или деталь';
  root.querySelector('.mobile-search').insertAdjacentHTML('beforeend',planLink(true));
  root.querySelector('.cover-layout').insertAdjacentHTML('afterend',bookshelf());
 }
 if(r.page==='plan'||r.page==='invite'){
  const mark=root.querySelector('.cups');
  if(mark){mark.src=asset('stamp');mark.classList.add('j-postmark')}
  const title=root.querySelector('.invite-title h1');
  if(title){
   title.innerHTML='Позвать <em>друзей</em>';
   root.querySelector('.invite-title .eyebrow').textContent='Письмо из Екатеринбурга';
   root.querySelector('.invite-title p').textContent='Предложи до трёх мест. Приложи любимый абзац из обзора Тани к каждому.';
   root.querySelector('.invite-title').insertAdjacentHTML('beforeend','<div class="j-fragments">'+scraps()+'</div>');
  }
  const hint=root.querySelector('.letter-title .eyebrow');
  if(hint)hint.textContent=r.params.get('preview')==='1'?'Черновик письма':'Письмо из Екатеринбурга';
 }
 if(r.page==='place'&&place[r.id]){
  const ctrl=root.querySelector('.personal-line [data-act=propose]'),ctas=root.querySelector('.spot-ctas');
  if(ctrl&&ctas){
   ctrl.className='secondary j-ask';ctas.querySelector('.read-link').after(ctrl);
   if(selected(place[r.id]))ctrl.insertAdjacentHTML('afterend',textLink('plan','К приглашению'));
  }
 }
 if(r.page==='post'&&post[r.id]){
  root.querySelector('.margins')?.insertAdjacentHTML('beforeend',link('desk',icon('BookOpen',17)+'Свой журнал из цитат'+icon('ArrowUpRight',16),'j-post-desk'));
 }
 if(r.page==='collection'){
  const s=sets.find(v=>v.slug===r.id);
  if(s)root.querySelector('.dir-actions')?.insertAdjacentHTML('beforebegin',primary(issuePath(s),issueLabel(s),'BookOpen','j-to-book'));
 }
 if(r.page==='collections'){
  const intro=root.querySelector('.section-intro');
  if(intro){
   intro.querySelector('p').textContent='Пять выпусков журнала Тани. В каждом можно листать развороты с цитатами или выбрать место из списка.';
   intro.insertAdjacentHTML('beforeend',deskLink());
  }
 }
 if(r.page==='my'){
  root.querySelector('.notebook-nav')?.insertAdjacentHTML('afterend',deskLink());
  root.querySelectorAll('.quote-actions').forEach(row=>{
   const b=row.querySelector('[data-act=share-quote]');
   if(b)row.insertAdjacentHTML('beforeend',addButton(b.dataset.id+'.'+b.dataset.num));
  });
 }
 return dom.innerHTML;
}
export function updated(r){
 for(const n of els('.j-count')){n.textContent=lib.plan.length;n.hidden=!lib.plan.length}
 if(r.page==='plan'&&el('.j-fragments')&&!el('.j-scraps[open]'))el('.j-fragments').innerHTML=scraps();
 if(r.page!=='home')return;
 const issue=el('.main-story'),open=el('.headline .primary');
 if(!issue||!open)return;
 const s=sets[Number(issue.dataset.issue)];
 open.href='#'+issuePath(s);
 open.innerHTML=issueLabel(s)+icon('ArrowRight',20);
 open.setAttribute('aria-label',issueLabel(s)+' · '+s.title);
 if(!el('.j-index-link',issue)){
  open.insertAdjacentHTML('afterend',textLink('collection/'+s.slug,'Все места','List','j-index-link'));
 }
}
export function mounted(r,kind,ctx){
 mount(r,ctx);addJumps(r);updated(r);
}
