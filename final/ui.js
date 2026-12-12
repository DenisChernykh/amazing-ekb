import {btn,link,esc,photo,icon,label,external,asset,type,cat,place,post,texts,owner,places,cats,sets,catIcons,pubFor,latest,imageAt,pictures,hrefFor,count,pubCount,nums,fragment,highlight,terms,contains,clip,date,two,locationOf} from '../assets/core.js';
import {lib,saved,bookmarkCount,been,selected,activePost,temporary,lines} from './state.js';

export const markCity=(cls='')=>`<img class="city-mark ${cls}" src="${asset('stamp')}" alt="Екатеринбург">`;
export const avatar=(cls='')=>photo(imageAt(place['pankoff-bakery'],4),'','avatar '+cls,true,true,'50% 24%');
export const author=(cls='')=>link('about',avatar()+'<span>Таня <b>Стрельчук</b></span>','signature '+cls,label('О проекте Тани Стрельчук'));
export const idText='Amazing EKB';
export const logo=(front=false)=>link('home',idText+(front?'<small>Гид по Екатеринбургу</small>':''),'wordmark',label('Amazing EKB · Журнал'));
export const img=(p,no)=>no==null?p.cover:imageAt(p,no);
const focusImage={gussi:1,sky:7,'pankoff-bakery':3,'privet-livan':4,'bani-sedelniki':5,tanuki:2,ramada:2,breadway:1,muru:5,'apart-seasons-home':3,'takie-istorii':3,'grigoryevskie-sady':1};
export const cover=p=>img(p,focusImage[p.slug]);
export const setImage=s=>setArt(s).photo;
export const coverCrops={'gussi':'50% 52%','pankoff-bakery':'50% 72%','bani-sedelniki':'50% 47%',sky:'50% 61%',simba:'50% 35%',breadway:'50% 72%','grigoryevskie-sady':'50% 32%',loginovo:'50% 62%',muru:'50% 59%'};
export const placeImage=(p,cls='',small=true,eager=false)=>photo(cover(p),'',cls,small,eager,coverCrops[p.slug]);
export const stories={
 'utro-bez-speshki':['Утро','без спешки','gussi',1,'Завтрак в GUSSi','Вафли в Engels, кофе в GUSSi и ещё пять поводов встретиться за завтраком.','50% 54%'],
 'den-dlya-sebya':['День','для себя','sky',7,'Sky Infinity Pool','Посмотреть на город из бассейна на крыше или уйти на пару часов в баню.','50% 61%'],
 'vecher-vdvoem':['Вечер','вдвоём','breadway',1,'За столиком в Breadway','Столик на двоих, десерт и время для разговора. Шесть мест из обзоров Тани.','50% 68%'],
 'za-gorod':['За город,','за впечатлениями','bani-sedelniki',5,'Бани в Седельниках','Завод в Сысерти, дом за городом или баня. Пять поводов уехать на день.','50% 48%'],
 'poprobovat-novoe':['Попробовать','новое','ogni',0,'Мастерская «Огни»','Сесть за гончарный круг, взяться за кисть или познакомиться с альпаками.','50% 55%']
};
export function setArt(s){
 const [a,b,slug,no,caption,copy,pos]=stories[s.slug]||[s.title,'',s.placeSlugs[0],null,'',s.description,''];
 const p=place[slug];
 return {a,b,slug,p,photo:img(p,no),caption,copy,pos};
}
export const raw=(a,cls='paper-link')=>external(a.url,(a.type==='видео'?'Смотреть в ':'Открыть в ')+(a.platform==='Дзен'?'Дзене':a.platform)+icon('ArrowUpRight',19),cls);
export const mapLink=(p,cls='paper-link')=>p.mapsUrl?external(p.mapsUrl,icon('MapPin',18)+'Яндекс Карты'+icon('ArrowUpRight',17),cls,label('Открыть «'+p.title+'» в Яндекс Картах в новой вкладке')):'';
export const meta=(a,showType=true)=>`<span class="meta">${showType&&a.type==='видео'?icon('CirclePlay',16)+' Видео · ':''}${esc(a.platform)}${a.date?' · <time datetime="'+esc(a.date)+'">'+date(a.date,true)+'</time>':' · Без даты'}</span>`;
export const small=(action,name,title,extra='',cls='')=>btn(action,icon(name),'mini '+cls,label(title)+' '+extra);
export const goBack=(fallback='home',title='Назад')=>btn('back',icon('ArrowLeft',21)+`<span>${esc(title)}</span>`,'back',`data-fallback="${esc(fallback)}" ${label(title)}`);
export const placeURL=(p,article,q,line)=>hrefFor('place/'+p.slug,{ref:article?.id,q,line});
export const postURL=(a,q)=>hrefFor('post/'+a.id,{q});
export const listURL=(s,params)=>hrefFor('list/'+s,params);
export const saveButton=(p,text=false,cls='')=>btn('save',icon('Bookmark',22)+(text?`<span>${saved(p)?'В моих местах':'Сохранить'}</span>`:''),'marker '+(text?'labeled ':'')+cls,`data-slug="${p.slug}" aria-pressed="${saved(p)}" ${label((saved(p)?'Убрать из сохранённых · ':'Сохранить · ')+p.title)}`);
export const sharePlace=(p,ref='')=>small('share','Share','Поделиться местом',`data-slug="${p.slug}" data-ref="${esc(ref)}"`);
export const primary=(s,t,name='ArrowRight',cls='')=>link(s,esc(t)+(name?icon(name,21):''),'primary '+cls);
export const textLink=(s,t,name='ArrowRight',cls='')=>link(s,esc(t)+(name?icon(name,19):''),'paper-link '+cls);
export const control=(act,t,name='',css='primary',data='')=>btn(act,(name?icon(name,19):'')+esc(t),css,data);
export const eyebrow=s=>`<div class="eyebrow">${esc(s)}</div>`;
export const qty=(n,text='')=>`<span class="qty">${two(n)}${text?' '+esc(text):''}</span>`;
export const tag=(act,t,on=false,data='',ico='')=>btn(act,(ico?icon(ico,17):'')+esc(t),'tag',`aria-pressed="${!!on}" ${data}`);
export const heading=(s,action='',attrs='')=>`<div class="section-head" ${attrs}><h2>${s}</h2>${action}</div>`;
export const empty=(title,description,action='',glyph='BookOpen')=>`<div class="empty">${icon(glyph,33)}<h2>${esc(title)}</h2><p>${esc(description)}</p>${action}</div>`;
export const field=(q,placeholder='Место или деталь из обзора',id='query')=>`<div class="input-row">${icon('Search',21)}<input type="search" autocomplete="off" id="${id}" enterkeyhint="search" maxlength="96" placeholder="${esc(placeholder)}" value="${esc(q)}" aria-label="${esc(placeholder)}">${small('clear-query','X','Очистить запрос',q?'':'hidden')}</div>`;
export const navItems=[['home','Журнал','BookOpen'],['catalog','Места','LayoutGrid'],['collections','Подборки','Layers'],['archive','Обзоры','FileText'],['my','Мои','Bookmark']];
export const groupFor=page=>({category:'catalog',place:'catalog',collection:'collections',post:'archive',list:'my',shared:'my',plan:'my',invite:'my',about:'home',quiz:'home',ideas:'collections',map:'catalog'})[page]||page;
export const nav=(current,mobile=false)=>`<nav class="main-nav ${mobile?'bottom':'top-nav'}" aria-label="Основное меню">${navItems.map(([page,t,i])=>link(page,(mobile?icon(i,21):'')+`<span>${page==='my'&&!mobile?'Мои места':t}</span>`+(page==='my'?`<b class="saved-count" aria-hidden="true" ${!bookmarkCount()?'hidden':''}>${bookmarkCount()}</b>`:''),'',current===page?'aria-current="page"':'')).join('')}</nav>`;
export const searchDoor=(cls='')=>link('search',icon('Search',20)+'<span>Место или деталь из обзора</span><kbd>⌘ K</kbd>','search-door '+cls,label('Поиск по месту и деталям из обзоров'));
export function mast(page,current,fallback){
 const home=page==='home',find=page==='search';
 return `<header class="masthead ${home?'front':'inner'} ${find?'finder':''}">
 <div class="brand-line">${author()}${home?'':goBack(fallback)}${logo(home)}${find?'<span class="search-hint">Поиск по архиву</span>':searchDoor()}
 ${home?'':link('search',icon('Search'),'mini',label('Поиск'))}</div>
 ${nav(current)}
 </header>`;
}
export const footer=()=>`<footer class="folio">
 ${author('folio-author')}<div>${link('about','О проекте')+link('archive','Все публикации')+link('quiz','Викторина')}<a href="../">О прототипе ${icon('ArrowUpRight',15)}</a></div>${small('up','ArrowUp','В начало страницы')}
 </footer>`;
export const categoryThumb={coffee:'engels',restaurants:'viva',baths:'sanduny-ural',countryside:'leto-na-zavode',spa:'bani-sedelniki',pools:'sky',pastry:'pankoff-bakery',workshops:'ogni',family:'simba',active:'loginovo',animals:'grigoryevskie-sady',hotels:'ramada',culture:'vishnevy-sad',walks:'novo-tikhvinsky',delivery:'makume',fitness:'world-class',beauty:'ton',flowers:'the-more-flowers',shops:'gabbiano',bars:'taboo-lounge',foodhalls:'glavny',catering:'art-banket'};
export const catRow=(c,mode='photo')=>{
 const p=place[categoryThumb[c.slug]],n=places.filter(p=>p.categorySlugs.includes(c.slug)).length;
 return link('category/'+c.slug,`<span class="tiny-pic">${mode==='photo'?placeImage(p):icon(catIcons[c.slug],24)}</span><span>${esc(c.title)}</span>${qty(n)}${icon('ArrowUpRight',19)}`,'category-row');
};
export const compactPlace=p=>link('place/'+p.slug,`<span class="tiny-pic">${placeImage(p)}</span><span>${esc(p.title)}<small>${esc(type(p))}</small></span>${icon('ArrowUpRight',19)}`,'line-place',`data-place="${p.slug}"`);
export function card(p,{q='',hit,bodyHit,order='',eager=false,mode='',note='',origin='',action='',letter=''}={}){
 const item=hit||pubFor(p)[0];
 const excerpt=q&&hit?fragment(bodyHit?texts[item.id]:item.title+' · '+item.subject,q,148):'';
 return `<article class="place-card ${mode}" data-place="${p.slug}">
  ${link(placeURL(p,hit,q),`<div class="picture">${placeImage(p,'',true,eager)}${been(p)?'<span class="was">'+icon('Check',14)+' Посещено</span>':''}</div>
  <div class="card-text"><span class="cap">${order?'<span>'+esc(order)+' · </span>':''}${esc(type(p))}</span>
  <h3>${highlight(p.title,q)}</h3><p>${highlight(excerpt||p.description,q)}</p>
  <div class="facts">${excerpt?meta(item):`<span>${pubCount(p.publicationIds.length)}</span>${p.mapsUrl?'<span>'+icon('MapPin',15)+' С картой</span>':''}`}</div>
  ${note?`<p class="note-preview">${icon('NotebookPen',15)} ${esc(clip(note,110))}</p>`:''}</div>`,'card-link',`data-ref="${p.slug}"`)}
  ${action||saveButton(p)}
 </article>`;
}
// If the heading already explains part of a query, show the other words
// from the body. Never repeat the heading or pull in an unrelated passage.
function supportingLine(a,q){
 if(!q||!texts[a.id])return '';
 const words=terms(q),extra=words.filter(w=>!contains(a.title,w));
 const body=lines(a).join('\n');
 if(!words.some(w=>contains(body,w)))return '';
 const priority=extra.some(w=>contains(body,w))?extra.join(' '):q;
 return fragment(body,priority,154);
}
export const uncaptioned=a=>a.title.match(/^(Видеокружок|Видео) без подписи \((\d+:\d\d)\)$/u);
export function articleLine(a,{q='',compact=false,picture=true}={}){
 const p=owner[a.id],copy=compact?'':supportingLine(a,q),bare=uncaptioned(a);
 const title=bare?highlight(bare[1],q)+' № '+highlight(a.id.replace('telegram-',''),q):highlight(a.title,q);
 return link(postURL(a,q),`${picture?(p?`<span class="tiny-pic">${placeImage(p)}</span>`:`<span class="tiny-pic missing">${icon(a.type==='видео'?'Play':'FileText',22)}</span>`):''}
  <div>${meta(a,!bare)}<h3>${title}</h3>
  ${bare?`<span class="line-name">${highlight('Без подписи',q)} · ${highlight(bare[2],q)}</span>`:''}
  ${!compact&&copy&&copy!==a.title?`<p>${highlight(copy,q)}</p>`:''}
  ${!compact&&p?'<span class="line-name">'+esc(p.title)+'</span>':''}</div>${icon('ArrowUpRight',19)}`,'article-line '+(picture?'pictured':'plain'),`data-post="${a.id}"`);
}
