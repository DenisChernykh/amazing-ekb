import {esc,btn,link,el,els,photo,icon,cat,cats,places,place,setBy,sets,texts,owner,posts,post,label,pubFor,hrefFor,count,pubCount,two,asset,imageAt,inSet,clip,locationOf,fragment,date} from '../assets/core.js';
import {lib,objects,been} from './state.js';
import {markCity,author,avatar,stories,setArt,placeImage,cover,categoryThumb,catRow,primary,textLink,small,articleLine,compactPlace,saveButton,field,eyebrow,heading,searchDoor,postURL,placeURL,meta,goBack,empty} from './ui.js';

const leadCats=['baths','coffee','restaurants','countryside','family'];
export function featureIndex(params){
 const i=sets.findIndex(s=>s.slug===params.get('issue'));return Math.max(i,0);
}
export function issue(i=0){
 const s=sets[i],{a,b,photo:src,caption,copy,pos,slug}=setArt(s);
 const path='collection/'+s.slug;
 return `<div class="main-story" data-issue="${i}">
 <div class="headline">
 ${markCity()}
 ${eyebrow((s.slug==='za-gorod'?'Поездки':s.eyebrow)+' · '+count(s.placeSlugs.length))}
 <h1 class="title-${i}">${link(path,esc(a)+' <em>'+esc(b)+'</em>')}</h1>
 <p>${esc(copy)}</p>
 ${primary(path,'Открыть подборку')}
 </div>
 <figure class="folio-pic">
 ${link(path,photo(src,caption,'',false,true,pos),'photo-lens',label('Открыть «'+s.title+'»'))}
 <figcaption>${link('place/'+slug,esc(caption)+' '+icon('ArrowUpRight',15))}</figcaption>
 </figure>
 <div class="folio-nav" role="group" aria-label="Листать подборки">
 ${small('prev-issue','ChevronLeft','Предыдущая подборка')}
 <span class="sheets" aria-live="polite"><b>${two(i+1)}</b><i></i>${two(sets.length)}<span class="sr"> · ${esc(s.title)}</span></span>
 ${small('next-issue','ChevronRight','Следующая подборка')}
 </div>
 </div>`;
}
export const prompts=['вафли с инжиром','пихта','альпаки','глина','люстра','пенное облако'];
export const wordLinks=(number=5)=>prompts.slice(0,number).map(t=>link(hrefFor('search',{q:t}),esc(t),'word-link')).join('');
export function discover(){
 return link('ideas',`<span>${icon('Shuffle',19)} Ещё идея</span>${icon('ArrowRight',19)}`,'shuffle-belt',label('Предложить одно место наугад'));
}
export function home({params}){
 const i=featureIndex(params);
 return `<div class="cover-layout">
 <div class="mobile-search">${searchDoor()}</div>
 <section id="issue" aria-label="Тема журнала">${issue(i)}</section>
 <aside class="index-rail">
 ${heading('Куда сходить',textLink('catalog','Все '+cats.length))}
 ${leadCats.map(s=>catRow(cat[s])).join('')}
 ${discover()}
 </aside>
 </div>
 <section class="remember-home"><h2>Помню, там…</h2><div>
 <p>Иногда от целого обзора в памяти остаётся одно слово. Попробуй найти его в записях Тани.</p>
 <div>${wordLinks(4)}</div></div>${link('search',icon('Search',27),'round-search',label('Поиск по архиву'))}</section>
 ${lib.recent.length?`<section class="in-print">${heading('Смотрели <em>недавно</em>',textLink('my/recent','История'))}<div class="shortlist">${objects(lib.recent.slice(0,3)).map(compactPlace).join('')}</div></section>`:''}
 <section class="in-print readings">${heading('Из записок <em>Тани</em>',textLink('archive','Все обзоры'))}
 <div class="spreads">${[['ogni','telegram-440'],['sky','telegram-214'],['simba','telegram-733']].map(([slug,id])=>{
   const p=place[slug],a=post[id];return link(postURL(a),`<div class="photo-lens">${placeImage(p,'',false)}</div><div>${meta(a)}<h3>${esc(a.title)}</h3><span>${esc(p.title)} ${icon('ArrowUpRight',18)}</span></div>`,'excerpt')
 }).join('')}</div></section>
 <section class="in-print invitation-belt"><img alt="" src="${asset('cups')}"><div>${eyebrow('Для встречи')}<h2>Куда <em>пойдём?</em></h2><p>Предложи друзьям до трёх мест. К каждому варианту можно открыть обзор Тани и подготовить ответ.</p></div>${textLink('plan','Собрать приглашение')}</section>
 <section class="in-print">${heading('Из архива <em>канала</em>',textLink('archive','К архиву'))}
 <div class="first-posts">${posts.filter(a=>owner[a.id]&&a.date).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,4).map(a=>articleLine(a,{compact:true})).join('')}</div></section>`;
}
export function collections(){
 return `<section class="page-content">
 <div class="section-intro">${eyebrow('Пять поводов выйти из дома')}<h1>Подборки</h1><p>Встреча за завтраком, загородная прогулка или новый опыт. Внутри — места и обзоры Тани.</p></div>
 <div class="occasions">${sets.map((s,i)=>{
 const a=setArt(s);
 return link('collection/'+s.slug,`<figure class="photo-lens">${photo(a.photo,'','',false,i<2,a.pos)}</figure><div>${eyebrow(two(i+1)+' / '+count(s.placeSlugs.length))}<h2>${esc(a.a)} <em>${esc(a.b)}</em></h2><p>${esc(a.copy)}</p></div>${icon('ArrowUpRight',26)}`,'occasion')
 }).join('')}</div>
 ${discover()}</section>`;
}
const picks=['sky','ogni','gussi','sanduny-ural','privet-livan','simba','leto-na-zavode','loginovo','pankoff-bakery','breadway','bani-sedelniki','ramada','vishnevy-sad','grigoryevskie-sady','v-svoey-atmosfere','hyatt-regency','engels'];
export function ideaState(params){
 const theme=setBy[params.get('theme')];
 const pool=(theme?inSet(theme.slug):objects(picks)).filter(p=>p.cover);
 const fresh=params.get('fresh')==='1',entries=fresh?pool.filter(p=>!been(p)):pool;
 const index=Math.max(0,entries.findIndex(p=>p.slug===params.get('p')));
 return {entries,index,p:entries[index],theme,fresh};
}
export function ideaPage({params}){
 const {entries,index,p,theme,fresh}=ideaState(params);
 return `<div class="ideas-page"><div class="idea-switch"><h1>Ещё <em>идея</em></h1>
 <label class="under-select"><select id="idea-theme" aria-label="Выбрать повод"><option value="">Все поводы</option>${sets.map(s=>`<option value="${s.slug}" ${theme===s?'selected':''}>${esc(s.title)}</option>`).join('')}</select>${icon('ChevronDown',18)}</label>
 ${lib.been.length?`<label class="tick"><input type="checkbox" id="fresh" ${fresh?'checked':''}> Только где ещё не бывали</label>`:''}
 </div>
 <div id="idea-stage" aria-live="polite">${p?`<article class="idea-page">
  ${link(placeURL(p),placeImage(p,'',false,true),'photo-lens',label('Подробнее · '+p.title))}
  <div><div class="line">${eyebrow(cat[p.categorySlugs[0]].title+' · '+two(index+1)+' / '+two(entries.length))}${saveButton(p)}</div>
  <h2>${link(placeURL(p),esc(p.title))}</h2><p>${esc(p.description)}</p>
  ${textLink(placeURL(p),'О месте')}
  <div class="tools">${entries.length>1?small('idea-prev','ArrowLeft','Предыдущая идея')+btn('idea-next',icon('ArrowRight',19)+' Следующая','primary')+small('random','Shuffle','Случайная идея'):''}</div>
  ${textLink(theme?'collection/'+theme.slug:'collections',theme?'Все места подборки':'Посмотреть подборки')}
  </div></article>`:empty('Здесь уже всё знакомо','Выбери другой повод или верни знакомые места.',btn('reset-ideas','Показать все идеи','primary'),'Sparkles')}</div></div>`;
}
