import {el,els,link,esc,icon,btn,asset,two,hrefFor,count,catIcons,place,post,owner,inCat,inSet,distinct,listFrom} from '../../assets/core.js';
import {lib,list,invitation} from '../../final/state.js';
import {textLink,placeImage,primary} from '../../final/ui.js';
import {compButton,compLink,factLink,shortlist,board} from './match.js';
import {topic,points} from './evidence.js';
import {tabs,pickLink} from './directory.js';

function insert(node,html,at='beforeend'){if(node&&html)node.insertAdjacentHTML(at,html)}
function convertText(node,from,to){
 if(!node)return;
 const walk=document.createTreeWalker(node,NodeFilter.SHOW_TEXT);
 while(walk.nextNode())if(walk.currentNode.data.includes(from))walk.currentNode.data=walk.currentNode.data.replaceAll(from,to);
}
const cityStrip=(cls='')=>`<div aria-hidden="true" class="d-strip ${cls}"><img src="${asset('panorama')}" alt=""></div>`;
const pass=(text,symbol='TramFront')=>`<div class="d-pass">${icon(symbol,19)}<span>${esc(text)}</span></div>`;
const compareGroup=(slugs,title='Сравнить')=>{
 const ids=slugs.slice(0,3);
 return ids.length<2?'':textLink('compare/'+ids.join(','),title+(slugs.length>3?' первые три':' '+count(ids.length)),'ArrowLeftRight','d-group');
};
const topicLink=k=>link(hrefFor('pick',{tags:k}),icon(topic.get(k)[2],18)+esc(topic.get(k)[1]),'d-topic-link');
function insideVenue(r){
 const p=place[r.id],card=el('.spot-info');if(!p||!card)return;
 const category=p.categorySlugs[0],clue=points(p);
 const labelBlock=el('.spot-labels>div',card);
 insert(labelBlock,icon(catIcons[category],21),'afterbegin');
 const label=el('.spot-labels',card);
 insert(el('div:last-child',label),compButton(p),'beforeend');
 const more=el('.spot-ctas',card);
 const ask=el('.personal-line [data-act=propose]',card);
 const draft=el('.personal-line a[href="#plan"]',card);
 if(ask){
  // After a tap, a second tap in the same spot continues to the draft.
  // Keeping removal separate also avoids accidentally toggling the place off.
  const main=draft||ask;
  main.className='secondary d-draft-link';
  el('.read-link',more).after(main);
  if(draft){
   draft.setAttribute('href','#'+invitation(lib.plan,undefined,true,'plan'));
   ask.className='paper-link';
   ask.innerHTML=icon('Minus',17)+'Убрать из плана';
   ask.setAttribute('aria-label','Убрать из плана · '+p.title);
   more.append(ask);
  }
  ask.classList.add('d-spot-propose');
 }
 insert(more,compLink());
 const show=el('.spot-gallery');
 // Natural keyboard order follows the mobile layout. The gallery is also a
 // separate grid item on wide screens, where it stays in view while reading.
 more.after(show);
 if(clue.length){
  const keys=distinct(clue.flatMap(f=>f.groups)).slice(0,3);
  const branch=`<section class="d-venue-facts"><div class="d-inside-label">${icon('ListChecks',19)} Детали из обзоров</div>
   ${clue.map(f=>factLink(f)).join('')}
   ${keys.length?`<div class="d-more-like"><span>Где ещё</span>${keys.map(topicLink).join('')}</div>`:''}</section>`;
  insert(el('.all-writings',card),branch,'beforebegin');
 }
 const use=el('.personal-fields',card);
 const overview=el('.passage',card);
 if(use&&overview)overview.after(use);
 if(use&&!overview)show.after(use);
 const near=el('.related-places');
 if(near){
  const ids=els('.place-card',near).map(v=>v.dataset.place).filter(Boolean);
  insert(el('.section-head',near),compareGroup([p.slug,...ids.slice(0,2)]),'afterend');
 }
}
function insideReading(r){
 const p=owner[r.id],column=el('.reading .column');if(!column)return;
 const head=el('.column-head',column),meta=el('.meta',head);
 // Deep links can land several screens below the page header.
 const bar=el('.anchored .reading-bar');
 if(bar)insert(bar,btn('back',icon('ArrowLeft',20),'mini d-source-back','aria-label="Назад" data-fallback="archive"'),'afterbegin');
 const a=post[r.id];
 const number=a?.platform==='Telegram'&&/^telegram-\d+$/.test(r.id)?'№ '+r.id.slice(9):'';
 if(number&&!a.title.includes('без подписи'))insert(meta,`<span class="d-inside-no">${esc(number)}</span>`);
 if(!p)return;
 const group=el('.at-place'),clues=points(p).filter(v=>v.article.id===r.id);
 if(group){
  const save=el('.marker',group);
  const controls=document.createElement('div');controls.className='d-reader-actions';
  if(save)controls.append(save);
  controls.insertAdjacentHTML('beforeend',compButton(p,true)+compLink());group.append(controls);
 }
 if(clues.length){
  const rail=`<details class="d-chapters"><summary>${icon('ListChecks',18)}<b>В этом обзоре</b><span>${two(clues.length)}</span>${icon('ChevronDown',17)}</summary>
   <nav aria-label="К абзацу">${clues.map(f=>factLink(f,false)).join('')}</nav></details>`;
  insert(el('.reading-bar',column),rail,'beforebegin');
 }
 const articleRef=el('.at-place .line-place');
 if(articleRef){
  const target=articleRef.getAttribute('href');
  insert(head,`<a class="d-article-place" href="${esc(target)}">${icon(catIcons[p.categorySlugs[0]],18)} ${esc(p.title)} ${icon('ArrowUpRight',16)}</a>`,'afterbegin');
 }
}
function catalogue(){
 const tab=el('.catalog-tools .subnav');
 if(tab)insert(tab,link('alpha','А–Я'));
 const index=el('.catalog-index');
 insert(el('.catalog-tools'),`<div class="d-walk">${pickLink()}${compLink()}</div>`,'afterend');
 if(!index)return;
 const lines=new Map(els('.category-row',index).map(a=>[a.getAttribute('href').split('/').pop(),a]));
 const groups=[['За столом','coffee restaurants pastry bars foodhalls delivery catering'],['На воздухе и в городе','walks countryside animals family workshops active culture'],['Отдых и спорт','baths spa pools hotels fitness'],['Для себя и в подарок','beauty shops flowers']];
 index.replaceChildren();
 for(const [name,entries] of groups){
  const block=document.createElement('section');
  block.innerHTML=`<h2>${esc(name)}</h2>`;
  for(const id of entries.split(' ')){
   const a=lines.get(id);if(!a)continue;
   insert(el('.tiny-pic',a),icon(catIcons[id],21));block.append(a);lines.delete(id);
  }
  index.append(block);
 }
 for(const a of lines.values())index.append(a);
}
function inDirectory(r){
 const area=el('.directory-intro');if(!area)return;
 const category=r.page==='category';
 const members=category?inCat(r.id):inSet(r.id);
 const root=el('.eyebrow',area);
 if(category&&catIcons[r.id])insert(root,icon(catIcons[r.id],18),'afterbegin');
 insert(el('.dir-actions',area),`<div class="d-onward">${compareGroup(members.map(p=>p.slug))}${compLink()}</div>`,'afterend');
 if(members.length>1){
  const art=el('.dir-cover',area);
  if(art){
   const preview=members.filter(p=>p.cover&&art.getAttribute('href')!=='#place/'+p.slug).slice(0,2);
   if(preview.length){
    const holder=document.createElement('div');holder.className='d-windows';art.before(holder);holder.append(art);
    insert(holder,`<div class="d-window-b">${preview.map(p=>link('place/'+p.slug,placeImage(p)+`<span>${esc(p.title)}</span>`)).join('')}</div>`);
   }
  }
 }
}
function personal(r){
 const left=el('.notebook>aside');if(!left)return;
 const h=el('.notebook-title h1');
 if(h)h.textContent='Мой гид';
 const count=shortlist().length;
 const library=el('.notebook-nav',left);
 const files=r.id==='been'?lib.been:r.id==='recent'?lib.recent:!r.id?lib.saved:[];
 insert(library,`<div class="d-my-choices">${link('compare',`<span>Сравнение<span class="d-my-count">${count?' · '+count:''}</span></span>`+icon('ArrowLeftRight',18),'paper-link')}${files.length>1?compareGroup(files):textLink('pick','Подобрать','ListChecks')}</div>`,'afterend');
 const empty=el('.first-bookmark');
 if(empty){
  const art=el('.paper-cut',empty);
  if(art)art.outerHTML=cityStrip();
  const start=el('.primary',empty);
  if(start)start.outerHTML=primary('pick','Подобрать место','ListChecks');
 }
 const title=el('.notebook-title',left);
 if(title)insert(title,pass('В этом браузере','Bookmark'),'beforebegin');
 convertText(el('.notebook-panel'),'из журнала','из гида');
}
function listPage(r){
 const row=el('.personal-list>aside');if(!row)return;
 const contents=r.page==='shared'?listFrom(r.id):list(r.id)?.slugs||[];
 if(contents.length>1)insert(row,compareGroup(contents));
}
function archive(){
 const left=el('.archive-page .directory-intro');if(!left)return;
 insert(left,tabs('archive'),'afterbegin');insert(left,cityStrip());
 const h=el('h1',left);if(h)h.textContent='Обзоры Тани';
}
function guideSearch(){
 const node=el('.search-page');if(!node)return;
 const title=el('h1',node);
 const rail=document.createElement('aside');rail.className='d-search-rail';
 if(title){title.classList.remove('sr');rail.append(title)}
 const toolbar=el('.query-shell',node);
 if(toolbar){el('.back',toolbar)?.remove();rail.append(toolbar)}
 insert(rail,`<div class="d-shortcuts">${pickLink()}${textLink('alpha','По алфавиту','List')}${compLink()}</div>${cityStrip()}`);
 node.prepend(rail);
}
function plan(){
 const area=el('.invite-title');if(!area)return;
 const old=el('.cups',area);
 if(old)old.remove();
 insert(area,cityStrip(),'afterbegin');
 insert(area,`<div class="d-plan-actions">${shortlist().length>1?textLink('compare','Моё сравнение','ArrowLeftRight'):textLink('pick','Подобрать места','ListChecks')}${textLink('my/quotes','Мои цитаты','Quote')}</div>`);
}
function invite(r){
 const title=el('.letter-title'),choices=el('.choices');if(!title||!choices)return;
 const list=listFrom(r.id,3);
 el('.cups',title)?.remove();
 insert(title,cityStrip('d-meet-sky'),'afterbegin');
 const rail=list.map((id,i)=>btn('d-stop',`<b>${two(i+1)}</b>${esc(place[id].title)}`,'',`data-i="${i}"`)).join('');
 if(list.length>1){
  const open=r.params.get('matrix')==='1';
  const compare=btn('d-matrix',icon('ArrowLeftRight',17)+(open?'Скрыть сравнение':'Сравнить '+count(list.length)),'d-group',`aria-expanded="${open}" aria-controls="d-guest"`);
  insert(choices,`<nav class="d-stopbar" aria-label="Варианты">${rail}${compare}</nav>
   <section class="d-guest" aria-label="Сравнение мест" id="d-guest" ${open?'':'hidden'}>${open?board(r,list):''}</section>`,'beforebegin');
 }
 for(const [i,item] of els('.choice',choices).entries()){
  item.tabIndex=-1;
  const root=el('a',item);
  if(!root)continue;
  const photo=el('.choice-art',root);
  if(!photo)continue;
  const heading=document.createElement('a');heading.className='d-item-title';heading.setAttribute('href',root.getAttribute('href'));
  for(const n of els('.cap,h2',root))heading.append(n);
  root.classList.add('d-item-image');root.setAttribute('aria-label','Подробнее · '+place[list[i]].title);
  root.after(heading);
 }
}
export function decorate(r){
 switch(r.page){
  case 'place':insideVenue(r);break;
  case 'post':insideReading(r);break;
  case 'catalog':catalogue();break;
  case 'category':case 'collection':inDirectory(r);break;
  case 'search':guideSearch();break;
  case 'archive':archive();break;
  case 'my':personal(r);break;
  case 'list':case 'shared':listPage(r);break;
  case 'invite':invite(r);break;
  case 'plan':plan();break;
  case 'about':insert(el('.about-guide'),pickLink(),'beforebegin');break;
 }
 convertText(el('main'),'Вернуться в журнал','Вернуться к указателю');
}
// Filters, sorting and incremental loading can all change the leading rows.
export function updateGroup(r){
 for(const badge of els('.d-plan-num')){
  badge.hidden=!lib.plan.length;
  badge.textContent=String(lib.plan.length);
 }
 if(r.page!=='category'&&r.page!=='collection')return;
 const root=el('.d-onward');
 if(!root)return;
 const ids=els('#dynamic .card-link[data-ref]').map(a=>a.dataset.ref);
 const key=ids.slice(0,4).join(',');
 if(root.dataset.rows===key)return;
 root.dataset.rows=key;
 el('.d-group',root)?.remove();
 insert(root,compareGroup(ids),'afterbegin');
}
export function routeStops(b){
 const n=Number(b.dataset.i),item=els('.choices .choice')[n];
 if(item){item.focus({preventScroll:true});item.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})}
}
