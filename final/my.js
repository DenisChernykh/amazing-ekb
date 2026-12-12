import {esc,btn,link,icon,asset,post,owner,place,setBy,photo,places,distinct,count,pubCount,two,clip,nums,hrefFor,listFrom,el,toast,locationOf} from '../assets/core.js';
import {small,control,markCity,saveButton,heading,eyebrow,meta,textLink,primary,placeImage,compactPlace,empty,card,qty,articleLine} from './ui.js';
import {lib,list,bookmarkCount,objects,invitation,selected,inLists,temporary,flush} from './state.js';
import {renderCards,shell,patchLink} from './library.js';
import {lines,paragraphLink} from './reader.js';

const sections=()=>[
 ['','Закладки',bookmarkCount(),'Bookmark'],['lists','Списки',lib.lists.length,'Folders'],
 ['quotes','Цитаты',lib.clips.length,'Quote'],['notes','Заметки',Object.keys(lib.notes).length,'NotebookPen'],
 ['been','Посещено',lib.been.length,'CircleCheck'],['recent','История',lib.recent.length,'History']
];
const path=k=>k?'my/'+k:'my';
const nav=key=>`<nav class="notebook-nav" aria-label="Личный раздел">${sections().map(([k,t,n,i])=>link(path(k),icon(i,18)+'<span>'+t+'</span><small>'+(n?two(n):'')+'</small>','',k===key?'aria-current="page"':'')).join('')}</nav>`;
const privacy=()=>`<p class="privacy">${icon('LockKeyhole',16)}<span>${temporary?'Хранилище недоступно. Изменения действуют до перезагрузки.':'Только в этом браузере. Личные пометки остаются на устройстве.'}</span></p>`;
const planLink=()=>link('plan',icon('UsersRound',18)+'<span>'+(lib.plan.length?'Приглашение · '+lib.plan.length:'Позвать друзей')+'</span>','paper-link plan-link');
const stack=(ids,size=3)=>{
 const items=objects(ids).slice(0,size);
 return `<div class="fold" aria-hidden="true">${items.length?items.map(p=>`<div>${placeImage(p,'',true,true)}</div>`).reverse().join(''):'<div class="blank">'+icon('FolderOpen',26)+'</div>'}</div>`;
};
function shelves(){
 const create=control('new-list','Новый список','Plus','secondary');
 if(!lib.lists.length)return empty('Для разных поводов','Создай свой список или сохрани готовую подборку из журнала. Порядок мест можно изменить.',create+textLink('collections','Выбрать подборку'),'Folders');
 return heading('Мои списки',create)+`<div class="shelves">${lib.lists.map(l=>link('list/'+l.id,
 `${stack(l.slugs)}<div><h3>${esc(l.name)}</h3><span>${count(l.slugs.length)}</span></div>${icon('ArrowUpRight',22)}`,'shelf')).join('')}</div>`;
}
function quotes(){
 if(!lib.clips.length)return empty('Строки, которые хочется запомнить','Открой обзор, нажми «Выделить абзац» и выбери отрывок. Из цитаты можно будет вернуться прямо к нему.',primary('archive?format=reading','Выбрать обзор'),'TextQuote');
 return heading('Из обзоров Тани',qty(lib.clips.length))+`<div class="quote-book">${lib.clips.map((key,i)=>{
  const [id,n]=key.split('/'),a=post[id],p=owner[id],text=lines(a)[Number(n)];
  if(!p||!text)return '';
  return `<article class="saved-quote">
   ${link(paragraphLink(a,n),`<div>${meta(a)}<span>${esc(p.title)}</span></div><blockquote>«${esc(text)}»</blockquote><span>К абзацу в обзоре ${icon('ArrowUpRight',18)}</span>`)}
   <div class="quote-actions">${control('share-quote','Цитата со ссылкой','Share','paper-link',`data-id="${id}" data-num="${n}"`)}
   ${textLink(invitation([p.slug],[id+'.'+n],true),'Позвать сюда','UsersRound')}</div>
   ${small('remove-quote','X','Убрать цитату из «'+p.title+'»',`data-index="${i}"`)}
   </article>`;
 }).join('')}</div>`;
}
function notes(){
 const data=objects(Object.keys(lib.notes).reverse());
 if(!data.length)return empty('Здесь будут твои записи','На странице места нажми «Заметка». Запиши, что заказать или о чём спросить при бронировании.',primary('catalog','К местам'),'NotebookPen');
 return heading('Мои заметки',qty(data.length))+`<div class="note-grid">${data.map(p=>`<article class="written-note">
 ${compactPlace(p)}<p>${esc(lib.notes[p.slug])}</p>${control('memo','Изменить','PenLine','paper-link',`data-slug="${p.slug}"`)}</article>`).join('')}</div>`;
}
function historyPanel(){
 const controls=`<div class="history-toggle"><label><input id="remember" type="checkbox" ${lib.remember?'checked':''}> Запоминать историю</label>${lib.queries.length||lib.recent.length?control('clear-recent','Очистить','Trash2','paper-link'):''}<span class="history-guide">При выключении очистятся история мест и недавние запросы.</span></div>`;
 const words=lib.queries.length?`<div class="history-words">${lib.queries.map(q=>link(hrefFor('search',{q}),esc(q),'tag')).join('')}</div>`:'';
 return controls+words+(lib.recent.length?heading('Недавние места')+renderCards(objects(lib.recent).map(p=>({p})),{notes:true}):
 empty(lib.remember?'История просмотров пуста':'Запись истории выключена',lib.remember?'Здесь появятся до 18 последних мест и 7 поисковых запросов.':'Можно открывать места и искать по гиду без сохранения истории в разделе «Мои».',primary('search','Поиск по гиду'),'History'));
}
function marks(visited){
 const items=objects(visited?lib.been:lib.saved);
 if(!items.length&&visited)return empty('Отметь знакомое место','Нажми «Здесь бывали?» на странице места. В следующий раз можно будет выбрать только новые для тебя места.',primary('catalog','Найти знакомые места'),'CircleCheck');
 if(!items.length&&lib.later.length)return lib.later.slice(0,3).map(id=>articleLine(post[id])).join('')+
 (lib.later.length>3?textLink('archive?format=later','Все отложенные','ArrowRight','all-later'):'')+
 `<div class="few-places"><p>Чтобы запомнить место целиком, нажми на закладку в его карточке.</p>${textLink('catalog','К местам')}</div>`;
 if(!items.length)return `<div class="first-bookmark"><div class="paper-cut" aria-hidden="true">${markCity()}${icon('Bookmark',40)}</div>
 <h2>Что хочется <em>попробовать?</em></h2><p>Нажми на закладку у любого места. Здесь соберутся идеи для следующей прогулки.</p>
 ${primary('ideas','Подобрать место','Shuffle')}${textLink('catalog','Весь каталог')}</div>`;
 return heading(visited?'Здесь бывали':'Сохранённые места',visited?textLink('ideas?fresh=1','Куда ещё?','Shuffle'):qty(items.length))+
 renderCards(items.map(p=>({p})),{notes:true});
}
export function my(r){
 const k=r.id||'';
 if(!sections().some(([s])=>s===k))return;
 const later=!k&&lib.later.length?link('archive?format=later',icon('Clock3',20)+'<span>На потом</span>'+qty(lib.later.length)+icon('ArrowRight',18),'later-row'):'';
 const panel=k==='lists'?shelves():k==='notes'?notes():k==='recent'?historyPanel():k==='quotes'?quotes():marks(k==='been');
 return shell(`<div class="notebook">
  <aside><div class="notebook-title"><h1>Мои <em>места</em></h1>${planLink()}</div>${nav(k)}${privacy()}</aside>
  <section class="notebook-panel">${later}${panel}${privacy()}</section>
 </div>`,'personal-page');
}
const sortActions=(p,i,len)=>`<div class="place-edit">
 ${small('raise','ArrowUp','Выше · '+p.title,`data-at="${i}" ${i?'':'disabled'}`)}
 ${small('lower','ArrowDown','Ниже · '+p.title,`data-at="${i}" ${i===len-1?'disabled':''}`)}
 ${small('unlist','X','Убрать из списка · '+p.title,`data-at="${i}"`)}
 </div>`;
export function personalList(r){
 const incoming=r.page==='shared',l=incoming?{slugs:listFrom(r.id),name:'Места для тебя'}:list(r.id);
 if(!l||incoming&&!l.slugs.length)return empty('Список недоступен',incoming?'В этой ссылке нет знакомых гиду мест.':'Личные списки открываются в браузере, в котором их создали.',primary('my/lists','К спискам'),'Folders');
 const items=objects(l.slugs),attr=`data-id="${l.id||''}"`,edit=!incoming&&r.params.get('edit')==='1';
 const add=control('add-places',items.length?'Состав списка':'Добавить места','Plus','secondary',attr);
 const rename=small('rename-list','PenLine','Переименовать',attr);
 const share=small('share-list','Share','Поделиться списком',attr);
 const drop=small('drop-list','Trash2','Удалить список',attr);
 const copyList=control('copy-shared','В мои списки','FolderPlus','primary',`data-slugs="${esc(l.slugs.join(','))}"`);
 const reorder=control('reorder',edit?'Готово':'Изменить порядок',edit?'Check':'ArrowUpDown',edit?'primary':'paper-link');
 return shell(`<div class="personal-list"><aside>
 ${eyebrow((incoming?'Прислали из гида':'Мой список')+' · '+count(items.length))}
 <h1>${esc(l.name)}</h1>
 <div class="line-actions">${incoming?copyList:add+rename+(items.length?share:'')+drop}</div>
 ${items.length&&items.length<4?textLink('invite/'+l.slugs.join(','),'Посмотреть приглашение','UsersRound'):''}
 ${!incoming?textLink('my/lists','Все мои списки','Folders'):''}
 </aside><section class="private-cards">${!incoming&&items.length?heading('В списке',reorder):''}
 ${!items.length?empty('Список готов','Добавь места с помощью кнопки «Добавить места» или открой любую карточку в гиде.',textLink('catalog','Выбрать из категорий'),'FolderOpen'):
 edit?`<div class="order-items">${items.map((p,i)=>`<div class="order-line"><span class="qty">${two(i+1)}</span>${compactPlace(p)}${sortActions(p,i,items.length)}</div>`).join('')}</div>`:
 renderCards(items.map(p=>({p})),{numbers:true,notes:!incoming})}
 </section></div>`,'private-list-page');
}
let removed=null;
export function myAction(name,b,{route,refresh}){
 const r=locationOf();
 if(name==='remove-quote'){
  const i=Number(b.dataset.index),key=lib.clips.splice(i,1)[0];
  const target=lib.clips.length?'[data-act=remove-quote][data-index="'+Math.min(i,lib.clips.length-1)+'"]':'.notebook-panel .empty a';
  removed={i,key};flush();refresh(target);el(target)?.scrollIntoView({block:'nearest',behavior:'instant'});
  toast('Цитата убрана','restore-quote','Вернуть');
 }
 if(name==='restore-quote'&&removed){
  const {i,key}=removed;if(!lib.clips.includes(key))lib.clips.splice(i,0,key);
  removed=null;flush();
  const target='[data-act=remove-quote][data-index="'+lib.clips.indexOf(key)+'"]';
  refresh(target);el(target)?.scrollIntoView({block:'nearest',behavior:'instant'});toast('Цитата возвращена');
 }
 if(r.page!=='list'||!list(r.id))return;
 const l=list(r.id);
 if(name==='reorder'){
  route.update(patchLink(r,{edit:r.params.get('edit')?'':'1'}));refresh('[data-act=reorder]');
 }
 if(['raise','lower','unlist'].includes(name)){
  const i=Number(b.dataset.at),[slug]=l.slugs.splice(i,1);
  let next=i;
  if(name==='unlist'){
   removed={i,slug};if(!l.slugs.length)route.update(patchLink(r,{edit:''}));
  }else{
   next=i+(name==='raise'?-1:1);l.slugs.splice(next,0,slug);
  }
  flush();
  const button=next===0&&name==='raise'?'lower':next===l.slugs.length-1&&name==='lower'?'raise':name;
  const sel=`[data-act="${button}"][data-at="${Math.min(next,l.slugs.length-1)}"]`;
  refresh(l.slugs.length?sel:'[data-act=add-places]');
  el(sel)?.scrollIntoView({block:'nearest',behavior:'instant'});
  if(name==='unlist')toast('Убрано из списка','restore-row','Вернуть');
  else toast(place[slug].title+' · '+(next+1)+' из '+l.slugs.length);
 }
 if(name==='restore-row'&&removed?.slug){
  const {i,slug}=removed;
  if(!l.slugs.includes(slug))l.slugs.splice(i,0,slug);
  removed=null;flush();
  const target=r.params.get('edit')?'[data-act=unlist][data-at="'+l.slugs.indexOf(slug)+'"]':'.private-cards .card-link[data-ref="'+slug+'"]';
  refresh(target);el(target)?.scrollIntoView({block:'nearest',behavior:'instant'});toast('Место возвращено');
 }
}
export function rememberChange(node,refresh){
 lib.remember=node.checked;
 if(!lib.remember){lib.queries=[];lib.recent=[]}
 flush();refresh('#remember');toast(lib.remember?'История включена':'История очищена и выключена');
}
