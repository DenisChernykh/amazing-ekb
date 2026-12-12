import {load,place,cat,norm,post,sets,places,texts,owner,esc,two,el,els,link,btn,label,icon,router,locationOf,hrefFor,toast,dismissToast,gestures} from '../assets/core.js';
import {setEdition,edition,restore,example,lib,flush,temporary,memory,toggle,saved,bookmarkCount,been,selected,list} from './state.js';
import {mast,nav,footer,groupFor,goBack,empty,textLink} from './ui.js';
import {hostBack,bindHost} from './telegram.js';
import {home,collections,issue,featureIndex,ideaPage,ideaState} from './journal.js';

import {catalogue,directory,searchPage,archivePage,appendPage,renderQuery,getQuery,popFilters,patchLink,cleanSort} from './library.js';

import {venue,story,lines,paragraph,lens,clipKey,laterButton} from './reader.js';
import {watchReading,jumpToText,keepLine,updateProgress} from './reading.js';
import {adoptPlan} from './quotations.js';
import {bindLayers,layerAction,dismissLayer,resumeLayer} from './layers.js';
import {my,personalList,myAction,rememberChange} from './my.js';
import {compose,invitationPage,planAction,planInput} from './invite.js';
import {about,quiz,authorAction} from './about.js';
import {town,mapAction} from './map.js';
let pageKey='',undoSave;
const shell=el('#app');
let route;
let version={},editionContext={};
const context={get route(){return route},refresh,revise,cycleFrame,nextIssue,moveIdea,mark,layerAction,renderBase:screen,draw};
const editionUpdate=()=>version.updated?.(locationOf(),context);
const fallback=r=>({place:'catalog',category:'catalog',collection:'collections',post:'archive',list:'my/lists',shared:'my/lists',invite:'plan',plan:'my',quiz:'about',ideas:'collections',map:'catalog'})[r.page]||'home';
function screen(r){
 switch(r.page){
 case 'home':return home(r);
 case 'collections':return collections();
 case 'ideas':return ideaPage(r);
 case 'place':return venue(r);
 case 'post':return story(r);
 case 'catalog':return catalogue(r);
 case 'category':case 'collection':return directory(r);
 case 'search':return searchPage(r);
 case 'my':return my(r);
 case 'list':case 'shared':return personalList(r);
 case 'plan':return compose(r);
 case 'invite':return invitationPage(r);
 case 'about':return about();
 case 'quiz':return quiz(r);
 case 'map':return town(r);
 case 'archive':return archivePage(r);
 }
}
const rowSelector='.notebook-panel .article-line,#dynamic .article-line,.private-cards a[href^="#place/"],.notebook-panel a[href^="#place/"],#dynamic .card-link,.notebook-panel .saved-quote > a';
function info(source){
 const target=source?.matches?.('a')?source:document.activeElement?.closest('a');
 if(!target)return {focus:'',index:0,row:-1,ticket:false};
 const href=target.getAttribute('href');
 return {focus:href,ticket:target.matches('.ticket-actions a'),row:els(rowSelector).indexOf(target),index:els('a').filter(a=>a.getAttribute('href')===href).indexOf(target)};
}
function restoreFocus(state){
 if(!state?.focus)return;
 const matches=els('a').filter(a=>a.getAttribute('href')===state.focus);
 let target=matches.filter(a=>a.getClientRects().length).includes(matches[state.index])?matches[state.index]:matches.find(a=>a.getClientRects().length);
 if(!target&&state.ticket)target=el('.ticket-actions a')||el('#lookup');
 if(!target&&state.row>=0){
  const rows=els(rowSelector);
  target=rows[Math.min(state.row,rows.length-1)]||el('main .empty a,main .empty button,main [data-act=add-places]');
 }
 target?.focus({preventScroll:true});
 if(target&&(state.row>=0||state.ticket))requestAnimationFrame(()=>requestAnimationFrame(()=>{
  if(document.activeElement!==target)return;
  const r=target.getBoundingClientRect(),q=el('.search-page .query-shell');
  const top=q&&getComputedStyle(q).position==='sticky'?q.getBoundingClientRect().bottom:0;
  const bottom=el('.bottom')?.getBoundingClientRect().top||innerHeight;
  if(r.bottom<top+32||r.top>bottom-32)target.scrollIntoView({block:'nearest',behavior:'instant'});
 }));
}
function draw(r,kind,state){
 pageKey=r.key;
 dismissToast();
 // “Позвать сюда” is an explicit start. Incoming links alone never replace a local draft.
 if(kind==='forward'&&r.page==='invite'&&state?.from?.split('?')[0]==='my/quotes'&&!lib.plan.length)adoptPlan(r);
 if(r.page==='place'&&place[r.id])memory(r.id,getQuery(r));
 if(r.page==='post'&&post[r.id])memory(owner[r.id]?.slug,getQuery(r));
 const main=version.screen?.(r,screen,context)??screen(r),current=groupFor(r.page),back=fallback(r);
 const top=!['home','search'].includes(r.page)?`<div class="overline">${goBack(back)}</div>`:'';
 const app=main??empty('Такой страницы нет','Возможно, ссылка устарела.',textLink('home','Вернуться в журнал'),'Compass').replace('<h2>','<h1>').replace('</h2>','</h1>');
 const parts={current,back,top,header:mast(r.page,current,back),bottom:nav(current,true),footer:edition?footer().replace('О прототипе','Сравнить версии'):footer()};
 const chrome={...parts,...version.chrome?.(r,parts,context)};
 shell.innerHTML=chrome.header+`<main id="content" tabindex="-1" data-draw="${kind}">${chrome.top}${app}</main>`+chrome.bottom+chrome.footer;
 shell.dataset.page=r.page;
 document.title=(r.page==='home'?'Гид Тани Стрельчук':el('main h1')?.innerText?.replace(/\n/g,' ')||'Городской гид')+' · Amazing EKB';
 if(version.title)document.title=version.title(r,document.title);
 version.mounted?.(r,kind,context);
 editionContext.afterPaint?.(r);
 if(kind==='back')restoreFocus(state);else if(kind!=='reload'&&kind!=='same')el('#content').focus({preventScroll:true});
 if(r.page==='place'&&el('.spot-gallery'))gestures(el('.spot-gallery'),cycleFrame);
 if(r.page==='post'){
  updateProgress();
  if(r.params.has('line')&&!['same','back'].includes(kind)&&!state.layer){
   const column=el('.column');
   requestAnimationFrame(()=>document.fonts.ready.then(()=>requestAnimationFrame(()=>{
    if(column?.isConnected)jumpToText(r);
   })));
  }
 }
 if(r.page==='search'&&kind==='forward'&&!getQuery(r))el('#query').focus({preventScroll:true});
 if(r.page==='home'&&el('#issue'))gestures(el('#issue'),nextIssue);
 if(r.page==='ideas'&&el('#idea-stage'))gestures(el('#idea-stage'),moveIdea);
 statusLine();hostBack();
}
function refresh(focus){
 const y=scrollY;draw(locationOf(),'same',history.state);window.scrollTo({top:y,behavior:'instant'});if(focus)el(focus)?.focus({preventScroll:true});
}
function nextIssue(d){
 const index=(featureIndex(locationOf().params)+d+sets.length)%sets.length;
 route.update(hrefFor('home',{issue:index?sets[index].slug:''}));
 if(!el('#issue'))return;
 const panel=el('#issue'),act=document.activeElement?.dataset.act,idx=els('a',panel).indexOf(document.activeElement);
 panel.innerHTML=issue(index);panel.dataset.turn=d>0?'next':'prev';editionUpdate();
 if(act)el('[data-act="'+act+'"]',panel)?.focus({preventScroll:true});
 else if(idx>=0)els('a',panel)[idx]?.focus({preventScroll:true});
}
function ideaUpdate(data,focus){
 const r=locationOf();route.update(hrefFor('ideas',{...Object.fromEntries(r.params),...data}));refresh(focus)
}
function moveIdea(d){
 const {entries,index}=ideaState(locationOf().params);
 if(entries.length<2)return;
 const jump=d||1+Math.floor(Math.random()*(entries.length-1));
 const p=entries[(index+jump+entries.length)%entries.length];
 const a=document.activeElement?.dataset.act;
 ideaUpdate({p:p.slug},a?'[data-act="'+a+'"]':'');
}
function revise(patch={},focus='',preserve=false,typing=false){
 const r=locationOf();
 const first=preserve?els('#dynamic [data-place]').find(n=>n.getBoundingClientRect().bottom>80):null;
 const anchor=first?{s:first.dataset.place,y:first.getBoundingClientRect().top}:null;
 const y=scrollY;
 (typing?route.textEntry:route.update)(patchLink(r,patch));
 const next=locationOf(),query=el('#query');
 if(query){
  if(query.value!==getQuery(next))query.value=getQuery(next);
  el('.input-row [data-act=clear-query]').hidden=!query.value;
 }
 if(el('#source'))el('#source').value=next.params.get('source')||'';
 els('[data-act=format]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.value===(next.params.get('format')||'')));
 const region=el('#dynamic');
 if(!region)return;
 region.innerHTML=version.query?.(next,renderQuery,context)??renderQuery(next);
 editionUpdate();
 if(focus)el(focus)?.focus({preventScroll:true});
 const newFirst=anchor&&el('#dynamic [data-place="'+anchor.s+'"]');
 if(newFirst&&y>90)window.scrollBy({top:newFirst.getBoundingClientRect().top-anchor.y,behavior:'instant'});
 else if(!preserve&&y>150)window.scrollTo({top:0,behavior:'instant'});
}
function queryAction(act,b){
 const r=locationOf(),v=b.dataset.value;
 if(act==='suggest'){revise({q:b.dataset.q,take:'',part:''});return}
 if(act==='clear-query')revise({q:'',take:'',part:''},'#query');
 if(act==='clear-history'||act==='forget-query'){
  if(act==='clear-history')lib.queries=[];else lib.queries.splice(Number(b.dataset.i),1);
  flush();revise({},'#query');
 }
 if(act==='layout')revise({view:v==='rows'?'':v},'[data-act=layout][data-value="'+v+'"]',true);
 if(act==='part')revise({part:v==='places'?'':v,take:''},'[data-act=part][data-value="'+v+'"]');
 if(act==='format')revise({format:v,take:''});
 if(act==='more'){
  route.update(patchLink(r,{take:b.dataset.count}));
  const node=appendPage(locationOf(),b);editionUpdate();
  if(node){node.focus({preventScroll:true});node.scrollIntoView({block:'nearest',behavior:'instant'})}
 }
 if(act==='reset-all')revise({q:'',take:'',part:'',sort:'',f:'',format:'',source:''},'#query');
 if(act==='reset-filters')revise({sort:'',f:'',take:''});
 if(act==='remove-filter')revise({f:popFilters(r.params).filter(k=>k!==v).join(','),sort:cleanSort(r.params)===v?'':cleanSort(r.params),take:''});
}
function cycleFrame(delta,specific){
 const wrap=el('.inline-gallery');if(!wrap)return;
 const p=place[wrap.dataset.slug],no=specific??Number(wrap.dataset.no)+delta;
 const active=document.activeElement?.dataset.act;
 el('.spot-gallery').innerHTML=lens(p,no);
 const next=el('.inline-gallery');
 route.update(patchLink(locationOf(),{frame:Number(next.dataset.no)||''}));
 if(active)el('[data-act='+CSS.escape(active)+']'+(active==='frame'?'[aria-pressed=true]':''),next)?.focus({preventScroll:true});
 const thumb=el('.negatives [aria-pressed=true]',next);
 if(thumb)thumb.parentElement.scrollLeft=thumb.offsetLeft-thumb.parentElement.clientWidth/2+thumb.offsetWidth/2;
}
function readingAction(act,b){
 const r=locationOf();
 if(act==='frame-prev'||act==='frame-next'||act==='frame')cycleFrame(act==='frame-prev'?-1:1,act==='frame'?Number(b.dataset.no):undefined);
 if(act==='jump')jumpToText(r);
 if(act==='later'){
  const a=post[b.dataset.id],added=toggle(lib.later,a.id);
  flush();statusLine();
  b.outerHTML=laterButton(a);
  el('[data-act=later]').focus({preventScroll:true});
  toast(added?'Отложено в «Мои»':'Убрано из отложенных',added?'go-later':'',added?'Открыть':'');
 }
 if(act==='go-later')route.go('archive?format=later');
 if(act==='pen'){
  const active=r.params.get('pen')!=='1';
  const anchor=keepLine();
  route.update(patchLink(r,{pen:active?'1':''}));
  refresh('[data-act=pen]');
  anchor();updateProgress();
 }
 if(act==='underline'){
  const a=post[b.dataset.id],n=Number(b.dataset.num);
  const added=toggle(lib.clips,clipKey(a,n));flush();editionContext.updateAnchor?.(r);
  const row=b.closest('[data-line]'),anchor=keepLine();
  row.outerHTML=paragraph(a,lines(a)[n],n,getQuery(r),r.params.get('pen')==='1');
  const target=el('[data-line="'+n+'"]');
  anchor();updateProgress();
  (el('button',target)||el('[data-act=pen]')).focus({preventScroll:true});
  toast(temporary?'Сохранил до перезагрузки':added?'Абзац в «Моих цитатах»':'Убрано из цитат',added?'quotes':'',added?'Открыть':'');
 }
 if(act==='quotes')route.go('my/quotes');
 if(act==='been'){
  const added=toggle(lib.been,b.dataset.slug);flush();
  refresh('[data-act=been]');toast(temporary?'Сохранится до перезагрузки':added?'Отмечено как посещённое':'Отметка снята');
 }
}
function mark(slug,undo=false){
 const pos=lib.saved.indexOf(slug);
 const added=toggle(lib.saved,slug);
 if(added&&undo&&undoSave?.index>0){lib.saved.shift();lib.saved.splice(undoSave.index,0,slug)}
 flush();
 const r=locationOf();
 if(['my','plan','invite','list'].includes(r.page)||popFilters(r.params).includes('saved')){
  const before=els('main .marker').findIndex(v=>v.dataset.slug===slug);
  refresh();
  const markers=els('main .marker');
  const stay=markers.find(v=>v.dataset.slug===slug)||markers[Math.min(before,markers.length-1)]||el('.first-bookmark .primary,.empty button,.empty a,.proposal button');
  stay?.focus({preventScroll:true});
  if(stay&&!added)stay.scrollIntoView({block:'nearest',behavior:'instant'});
 }else{
  els('.marker[data-slug="'+slug+'"]').forEach(x=>{
   const title=(added?'Убрать из сохранённых · ':'Сохранить · ')+place[slug].title;
   x.setAttribute('aria-pressed',added);x.setAttribute('aria-label',title);x.title=title;
   if(el('span',x))el('span',x).textContent=added?'В моих местах':'Сохранить';
   x.classList.toggle('stowing',added);
  });
 }
 statusLine();editionUpdate();
 undoSave=added?null:{slug,index:pos};
 toast(temporary?'Изменение до перезагрузки':added?'Сохранено в «Мои»':'Убрано из сохранённых',added?'open-saved':'undo-save',added?'Открыть':'Вернуть');
}
function statusLine(){
 const total=bookmarkCount();
 els('.saved-count').forEach(x=>{x.hidden=!total;x.textContent=total});
 const offline=!navigator.onLine;
 const n=el('#status-line');
 const showExample=example&&!(edition&&window!==window.top&&new URLSearchParams(location.search).get('inside')==='1');
 n.hidden=!offline&&!temporary&&!showExample;
 n.innerHTML=(showExample?'<div class="example-hint"><span>Пример · Изменения до перезагрузки</span><a href="'+(edition==='guide'?'./review.html':edition?'../':'../gallery/')+'">К экранам</a><a href="./">Мой гид</a></div>':'')+(offline?'<span>'+icon('WifiOff',17)+' Нет сети. Внешние ссылки и новые фотографии могут быть недоступны.</span>':'')+(temporary?'<span>'+icon('CloudOff',17)+' Хранилище недоступно. Изменения останутся до перезагрузки.</span>':'');
}
function action(act,b){
 if(b.closest('#sheet')||version.action?.(act,b,context)||layerAction(act,b))return;
 mapAction(act,b,route);
 authorAction(act,b,{route,refresh});
 planAction(act,b,{route,refresh});
 if(['propose','from','clear-plan','clear-lookup','ticket-peek','merge-quote'].includes(act))editionUpdate();
 myAction(act,b,{route,refresh});
 queryAction(act,b);readingAction(act,b);
 const {slug}=b.dataset;
 if(act==='up'){window.scrollTo(0,0);el('#content').focus({preventScroll:true})}
 if(act==='back')route.back(b.dataset.fallback);
 if(act==='prev-issue'||act==='next-issue')nextIssue(act==='prev-issue'?-1:1);
 if(act==='idea-prev'||act==='idea-next'||act==='random')moveIdea(act==='random'?0:act==='idea-prev'?-1:1);
 if(act==='reset-ideas')ideaUpdate({fresh:''});
 if(act==='save')mark(slug);
 if(act==='undo-save'&&undoSave)mark(undoSave.slug,true);
 if(act==='open-saved')route.go('my');
}
function input(node){
 if(node.closest?.('#sheet')||version.input?.(node,context))return;
 if(node.id==='lookup'){planInput(node.value,route);editionUpdate()}
 if(node.id==='remember')rememberChange(node,refresh);
 if(node.id==='query')revise({q:node.value,take:'',part:''},'',false,true);
 if(node.id==='source')revise({source:node.value,take:''});
 if(node.id==='idea-theme')ideaUpdate({theme:node.value,p:''},'#idea-theme');
 if(node.id==='fresh')ideaUpdate({fresh:node.checked?'1':'',p:''},'#fresh');
}
function keydown(e){
 if(el('#sheet').open||version.keydown?.(e,context))return;
 if((e.ctrlKey||e.metaKey)&&e.code==='KeyK'){e.preventDefault();if(locationOf().page!=='search')route.go('search');el('#query')?.focus();return}
 if(e.target.id==='query'){
  if(e.key==='Escape'){e.preventDefault();if(e.target.value)revise({q:'',part:'',take:''},'#query');else route.back()}
  if(e.key==='Enter'){
   e.preventDefault();const q=e.target.value.trim();
   memory('',q);
   const result=el('#dynamic .card-link,#dynamic .article-line,#dynamic .empty button');
   if(result){result.focus({preventScroll:true});result.scrollIntoView({block:'nearest'})}
  }
  return
 }
 if(e.target.matches('input,select,textarea'))return;
 const dir=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;
 const within=s=>{const host=el(s);if(!host)return false;const box=host.getBoundingClientRect();return box.bottom>52&&box.top<innerHeight-52&&(host.contains(e.target)||e.target.matches('#content,body,html'))};
 if(dir&&locationOf().page==='home'&&within('#issue')){e.preventDefault();nextIssue(dir)}
 if(dir&&locationOf().page==='place'&&within('.inline-gallery')){e.preventDefault();cycleFrame(dir)}
 if(dir&&locationOf().page==='ideas'&&within('#idea-stage')){e.preventDefault();moveIdea(dir)}
}
async function start(){
 try{await load();await restore();if(edition)[version,editionContext]=await Promise.all([edition==='guide'?import('../guide/view.js'):import('../editions/'+edition+'/view.js'),import('../editions/context.js')])}catch(e){el('#content').innerHTML=`<div class="boot"><h1>${edition?'Гид':'Журнал'} не открылся</h1><p>Проверь соединение с интернетом и повтори попытку.</p>${btn('retry','Попробовать снова','primary')}</div>`;el('[data-act=retry]').onclick=()=>location.reload();return}
 const first=!history.state?.guide;
 // A modal consumes its own history entry first. Chromium can otherwise
 // redraw the underlying page on Escape and undo the focus scroll.
 bindLayers({get route(){return route},revise,refresh,cycleFrame,screenKey:()=>pageKey});
 route=router(draw,info,dismissLayer);
 for(const ev of ['online','offline'])window.addEventListener(ev,statusLine);
 document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b&&!b.disabled)action(b.dataset.act,b)});
 document.addEventListener('input',e=>input(e.target));
 document.addEventListener('keydown',keydown);
 setEdition(version,editionContext);
 await version.setup?.(context);
 bindHost(route,()=>route.back(fallback(locationOf())));
 watchReading();route.start();resumeLayer();
 if(first&&example){
  const show=new URLSearchParams(location.search).get('show');
  const art=!!edition&&show==='postcard';
  const open=art?'share-invite':show;
  if(['filters','gallery','memo','share-quote','add-places','share-invite','answer','choose-quote','reading'].includes(open)){
   const button=el('main [data-act="'+open+'"]');
   if(button&&!button.disabled)layerAction(open,button,art?{art:true}:{});
  }
 }
}
start();
