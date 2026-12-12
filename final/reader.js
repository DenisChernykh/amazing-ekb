import {el,els,esc,icon,btn,link,label,place,cat,setBy,post,owner,texts,paired,related,pubFor,latest,imageAt,pictures,distinct,photo,asset,clip,highlight,fragment,hrefFor,locationOf,two,date,norm,terms,contains,pubCount,nums,external} from '../assets/core.js';
import {lib,objects,activePost,featuredLine,lines,pinpoint,parseRef,been,saved,inLists,selected} from './state.js';
import {markCity,avatar,author,cover,coverCrops,placeImage,setArt,placeURL,postURL,goBack,textLink,primary,control,small,saveButton,sharePlace,raw,mapLink,meta,uncaptioned,eyebrow,heading,articleLine,card,compactPlace,empty} from './ui.js';
import {getQuery} from './library.js';

export const album=p=>distinct([cover(p),...pictures(p)]);
export function lens(p,n=0){
 const imgs=album(p);
 if(!imgs.length)return `<div class="blank-cover">${icon('ImageOff',28)}<p>В архиве нет фотографии</p></div>`;
 const i=(n%imgs.length+imgs.length)%imgs.length;
 const image=imgs[i];
 return `<div class="inline-gallery" data-slug="${p.slug}" data-no="${i}">
 <div class="hero-photo">
 ${btn('gallery',photo(image,p.title,'',false,true,i===0?coverCrops[p.slug]:'')+
 `<span class="zoom-label">${icon('Expand',16)} <span aria-live="polite">${imgs.length>1?(i+1)+' / '+imgs.length:'Открыть'}</span></span>`,'photo-lens',`data-id="${p.slug}" data-no="${i}" ${label('Увеличить фото · '+p.title)}`)}
 ${imgs.length>1?`<div class="frame-turn">${small('frame-prev','ChevronLeft','Предыдущий кадр')}${small('frame-next','ChevronRight','Следующий кадр')}</div>`:''}
 </div>
 ${imgs.length>1?`<div class="negatives">${imgs.map((src,k)=>btn('frame',photo(src,'','',true),'',`data-no="${k}" aria-pressed="${k===i}" ${label('Кадр '+(k+1)+' из '+imgs.length)}`)).join('')}</div>`:''}
 </div>`;
}
function asideText(p,a,q,precise){
 const body=texts[a.id]||a.title;if(!body)return '';
 let quote=precise?.quote?clip(precise.quote,225):excerpt(a,q);
 if(!quote)return '';
 return `<section class="passage"><div class="passage-by">${avatar()}<span>Таня Стрельчук<small>${esc(a.platform)} · ${date(a.date,true)}</small></span></div>
 ${link(precise?.quote?paragraphLink(a,precise.number):postURL(a,q),`<blockquote>«${highlight(quote,q)}»</blockquote>`,'quoted',label('Открыть обзор · '+quote))}
 </section>`;
}
export function excerpt(a,q){
 const body=texts[a.id]||a.title;if(!body)return '';
 if(!texts[a.id])return a.title;
 if(q&&terms(q).some(w=>contains(body,w)))return fragment(body,q,225);
 const curated=!q&&featuredLine(a,body);
 if(curated)return curated;
 const lines=body.split(/\n/).map(s=>s.trim()).filter(s=>s.length>36&&s.length<206&&!s.includes('₽')&&!s.includes('http')&&!a.title.includes(s)&&!s.startsWith(a.title.slice(0,23)));
 const special={'telegram-270':'Теперь дома пахнет пихтой','telegram-320':'Хочется наслаждаться жизнью','telegram-809':'Зато малиновый чай','telegram-791':'Отдельно отмечу упаковку','telegram-440':'Я давно мечтала'};
 const line=lines.find(s=>s.includes(special[a.id]||'\u0001'))||lines.find(s=>/ (мне|я|себя|люблю|мы|очень|мой) /iu.test(' '+s+' ')&&!s.match(/[0-9]{3}/u))||lines[0];
 return line||'';
}
function privatePanel(p,ref){
 const lists=inLists(p),n=lib.notes[p.slug];
 return `<section class="personal-fields"><h2>Мои пометки</h2>
 <div class="personal-line">
 ${btn('choose-list',icon('FolderPlus',18)+(lists.length?'В списках · '+lists.length:'В список'),'personal-btn',`data-slug="${p.slug}"`)}
 ${btn('been',icon(been(p)?'CircleCheck':'CircleDashed',18)+(been(p)?'Посещено':'Здесь бывали?'),'personal-btn',`aria-pressed="${been(p)}" data-slug="${p.slug}"`)}
 ${btn('memo',icon('NotebookPen',18)+(n?'Изменить заметку':'Заметка'),'personal-btn',`data-slug="${p.slug}"`)}
 ${btn('propose',icon(selected(p)?'Check':'UsersRound',18)+(selected(p)?'В приглашении':'Позвать друзей'),'personal-btn',`data-slug="${p.slug}" data-ref="${esc(ref)}" aria-pressed="${selected(p)}"`)}
 ${selected(p)?textLink('plan','К приглашению','ArrowRight'):''}</div>
 ${n?`<p class="journal-memo">${esc(n)}</p>`:''}
 ${lists.length?`<div class="my-list-names">${lists.map(l=>textLink('list/'+l.id,l.name,'ArrowUpRight')).join('')}</div>`:''}
 </section>`;
}
export function venue(r){
 const p=place[r.id];if(!p)return;
 const q=getQuery(r),pubs=pubFor(p),ref=activePost(p,r.params.get('ref'));
 const a=ref||pubs.find(v=>texts[v.id])||pubs[0];
 const pointer=pinpoint(ref,q,r.params.get('line'));
 const precise=ref&&r.params.has('line')?parseRef(p,pointer):null;
 const more=related(p).slice(0,3),sets=paired(p);
 const frame=Number(r.params.get('frame'))||0;
 const act=a.type==='видео'?'К видео':'К обзору';
 return `<article class="location-page">
 <div class="spot-layout"><div class="spot-gallery">${lens(p,Number.isSafeInteger(frame)?frame:0)}</div>
 <div class="spot-info">
 <div class="spot-labels"><div>${p.categorySlugs.map(c=>link('category/'+c,esc(cat[c].title))).join('<span>·</span>')}</div><div>${sharePlace(p,pointer)}${saveButton(p)}</div></div>
 <h1>${esc(p.title)}</h1><p class="description">${esc(p.description)}</p>
 ${ref&&q?`<div class="direct-match">${icon('Search',17)} Найдено по запросу «${esc(clip(q,66))}»</div>`:''}
 <div class="spot-ctas">${primary(precise?.quote?paragraphLink(a,precise.number):postURL(a,q),act,'BookOpen','read-link')}${mapLink(p)}</div>
 ${asideText(p,a,q,precise)}
 <section class="all-writings" id="writings">
 ${heading('Публикации Тани','<span class="qty">'+two(pubs.length)+'</span>')}
 ${pubs.map(v=>articleLine(v,{q:v===ref?q:'',compact:true,picture:false})).join('')}
 </section>
 ${privatePanel(p,pointer)}
 ${sets.length?`<div class="in-collection">${eyebrow('В подборке')}${sets.map(s=>link('collection/'+s.slug,`<span>${esc(s.title)}</span>${icon('ArrowUpRight',22)}`)).join('')}</div>`:''}
 </div></div>
 ${more.length?`<section class="in-print related-places">${heading('Похожие <em>места</em>',textLink('category/'+p.categorySlugs[0],'К рубрике'))}
 <div class="card-stack tiles">${more.map(x=>card(x,{mode:'grid-card'})).join('')}</div></section>`:''}
 </article>`;
}
export {lines};
export const clipKey=(a,n)=>a.id+'/'+n;
export const selectedQuote=(a,n)=>lib.clips.includes(clipKey(a,n));
export function paragraph(a,text,n,q,edit){
 const active=selectedQuote(a,n);
 const body=`<span><span class="line-words">${highlight(text,q)}</span></span>`;
 const action=btn('underline',icon(active?'Check':'Plus',18),'pin-quote',`aria-pressed="${active}" data-num="${n}" data-id="${a.id}" ${label((active?'Убрать абзац ':'Сохранить абзац ')+(n+1))}`);
 return `<p class="paragraph ${active?'underlined':''}" data-line="${n}">${body}${edit||active?action:''}</p>`;
}
export const paragraphLink=(a,n)=>hrefFor('post/'+a.id,{line:n});
export function laterButton(a){
 const added=lib.later.includes(a.id);
 return btn('later',icon(added?'Check':'Clock3',18)+(added?'Отложено':'На потом'),'paper-link read-later',`data-id="${a.id}" aria-pressed="${added}" ${label(added?'Убрать из отложенных':'Отложить публикацию на потом')}`);
}
function articleHead(a,q){
 const bare=uncaptioned(a);
 const title=bare?highlight(bare[1],q)+' <em>№ '+highlight(a.id.replace('telegram-',''),q)+'</em>':highlight(a.title,q);
 return `<div class="column-head">
 ${meta(a)}
 <h1>${title}</h1>
 <div class="byline">${author()}${laterButton(a)}${small('share-post','Share','Поделиться публикацией',`data-id="${a.id}"`)}</div>
 </div>`;
}
// Printed sleeve for media without a playable local file. It is one external
// link. A city stamp identifies the guide only and never impersonates a still.
export function originalMedia(a,p,q){
 const film=a.type==='видео',bare=uncaptioned(a);
 const topic=bare||a.subject===a.title?'':`<p class="topic">${highlight(a.subject?.replaceAll('; ',' · '),q)}</p>`;
 const platform=a.platform==='Дзен'?'Дзене':a.platform;
 const label=film?'Смотреть в ':'Читать в ';
 const info=bare?'У ролика нет подписи. Для просмотра нужен интернет.':
  film?'Для просмотра нужен интернет.':'Архивная запись. Условия могли измениться.';
 return topic+external(a.url,`<span class="seal-symbol">${icon(film?'Play':'BookOpen',26)}</span>
 <span class="seal-caption"><small>${bare?highlight(bare[2],q)+' · ':''}${film?'Видео':'Публикация'}</small><strong>${label}<span class="platform">${platform} ${icon('ArrowUpRight',19)}</span></strong></span>
 <span class="seal-stamp" aria-hidden="true">${markCity()}</span>`,'source-seal original')+
 `<p class="out-info">${info}</p>${p?mapLink(p):''}`;
}
function fromJournal(a){
 const film=a.type==='видео';
 const picks=film?['telegram-742','dzen-69b713010013571238862453']:['telegram-791','telegram-270'];
 const onwards=picks.map(id=>{
  const p=owner[id],item=post[id];
  if(!p||!item)return '';
  return link(postURL(item),`<span class="tiny-pic">${placeImage(p)}</span><span>${esc(p.title)}<small>${film?'Видео':'Обзор'} · ${esc(item.platform)}</small></span>${icon('ArrowUpRight',19)}`,'line-place');
 }).join('');
 return `<section class="journal-picks"><h2>${film?'Видео о местах':'Обзоры в гиде'}</h2>${onwards}
 ${textLink('archive?format='+(film?'video':'linked'),film?'Все видео':'Обзоры мест')}</section>`;
}
function mediaOf(a,p){
 if(!p)return [];
 const id=a.id.match(/^telegram-(\d+)$/)?.[1];
 return id?album(p).filter(src=>src.startsWith('/images/post-'+id+'-')):[];
}
export function story(r){
 const a=post[r.id];if(!a)return;
 const p=owner[a.id],q=getQuery(r),body=lines(a),available=!!texts[a.id];
 const hit=getQuery(r)&&q.trim(),edit=r.params.get('pen')==='1';
 const gallery=mediaOf(a,p);
 const ref=p?link(placeURL(p,a,q,r.params.get('line')),`<div class="tiny-pic">${placeImage(p)}</div><span>${esc(p.title)}<small>К странице места</small></span>${icon('ArrowUpRight',20)}`,'line-place'):'';
 const selected=Number(r.params.get('line'));
 const pin=r.params.has('line')&&body[selected];
 const jump=hit&&terms(q).some(w=>contains(texts[a.id],w));
 const other=p?pubFor(p).filter(v=>v!==a):[];
 return `<article class="reading ${available?'local':'external-only'}${pin?' anchored':''}">
 <div class="column">
 ${articleHead(a,q)}
 ${available?`<div class="from-archive">Из архива. Цены и условия относятся ко времени публикации.</div>
 <div class="reading-bar">
 ${btn('reading','Аа','mini type-control',`data-id="${a.id}" aria-haspopup="dialog" ${label('Настроить чтение')}`)}<span class="sr read-status" role="status"></span>
 ${btn('pen',icon(edit?'Check':'PenLine',18)+(edit?'Готово':'Выделить абзац'),'paper-link',`aria-pressed="${edit}"`)}
 ${pin?btn('jump','К закладке '+icon('ArrowDown',16),'paper-link'):jump?btn('jump','К совпадению '+icon('ArrowDown',16),'paper-link'):mapLink(p)}
 </div>
 ${edit?'<p class="pin-intro">Нажми на плюс у абзаца. Его можно будет открыть в разделе «Мои → Цитаты».</p>':''}
 <div class="prose" data-face="${lib.reading.face}" data-size="${lib.reading.size}">
 ${body.map((t,i)=>paragraph(a,t,i,q,edit)).join('')}
 </div>`:
 originalMedia(a,p,q)}
 ${available?`<div class="original-row">${raw(a,'primary original')}${p?mapLink(p):''}</div>`:''}
 ${gallery.length?`<section class="post-gallery">${heading('Фото из обзора',`<span class="qty">${two(gallery.length)}</span>`)}
 <div>${gallery.map((s,i)=>btn('gallery',photo(s,'','',true),'',`data-id="${p.slug}" data-post="${a.id}" data-no="${i}" ${label('Увеличить фото '+(i+1))}`)).join('')}</div></section>`:''}
 </div>
 <aside class="margins">
 ${p?`<div class="at-place">${ref}${saveButton(p,true)}</div>`:fromJournal(a)}
 ${other.length?`<section class="more-by">${eyebrow('Об этом же месте')}${other.map(v=>articleLine(v,{compact:true,picture:false})).join('')}</section>`:''}
 ${p?textLink('archive','Все публикации'):''}
 </aside>
 </article>`;
}
export {mediaOf};
