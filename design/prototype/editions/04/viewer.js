import {esc,el,link,btn,icon,label,photo,highlight,pubFor,texts,type,search,locationOf,gestures,hrefFor} from '../../assets/core.js';
import {saveButton,small,primary,textLink,meta,empty} from '../../final/ui.js';
import {excerpt} from '../../final/reader.js';
import {selected,pinpoint} from '../../final/state.js';
import {hits,validFrame,placeOf,filters,urlOf,paramsFor,num,photosOf,tone,memoryQuery} from './frames.js';
import {pinButton} from './wall.js';
import {replacesPhoto} from './postcards.js';

const square=(f,on)=>btn('neg-see',photo(f.src,'','',true),'neg-tiny',`data-key="${f.key}" aria-pressed="${on}" ${label(f.p.title+' · '+f.caption)}`);
const pool=r=>{
 const f=validFrame(r);
 if(!f)return [];
 if(r.params.get('roll')==='place')return photosOf(f.p);
 const series=hits(filters(r)).map(h=>h.f);
 return series.includes(f)?series:[f,...series];
};
export function viewer(r){
 const f=validFrame(r);
 if(!f)return `<h1>Кадр не найден</h1>${empty('Выбрать другой?','Введи в поиске знакомую деталь.',primary('home','К фотографиям'),'ImageOff')}`;
 const s=filters(r),p=f.p,series=pool(r);
 const i=series.indexOf(f),hasNext=series.length>1,local=r.params.get('roll')==='place';
 const query=memoryQuery(s.q);
 const found=query&&search(query,[p])[0];
 const original=found?.bodyHit&&found.hit||f.a||pubFor(p).find(a=>texts[a.id])||pubFor(p)[0];
 const ref=pinpoint(original,query),line=ref.split('.')[1];
 const snippet=excerpt(original,query);
 const change=replacesPhoto(f),on=selected(p)&&!change;
 const inviteLabel=change?'Взять этот кадр':on?'В приглашении':'Позвать сюда';
 const range=series.slice(Math.max(0,Math.min(i-3,series.length-7)),Math.max(7,i+4));
 const position=String(i+1).padStart(2,'0')+' / '+String(series.length).padStart(2,'0');
 return `<article class="neg-viewer">
   <section class="neg-stage" aria-label="Просмотр фотографий">
    <div class="neg-counter"><span>${local?esc(p.title):s.saved?'Мой альбом':s.q?'Поиск · '+esc(s.q):s.ink?tone(s.ink)[1]+' цвет':'Фотоархив'}</span><span aria-live="polite" aria-atomic="true">${position}</span></div>
    <div class="neg-slide">
     ${btn('gallery',photo(f.src,f.caption,'',false,true)+icon('Expand',19),'neg-enlarge',`data-id="${p.slug}" data-no="${f.index}" ${label('Увеличить · '+f.caption)}`)}
     ${hasNext?small('neg-prev','ChevronLeft','Предыдущий кадр')+small('neg-next','ChevronRight','Следующий кадр'):''}
    </div>
    ${hasNext?`<div class="neg-strip" role="group" aria-label="Соседние кадры">${range.map(k=>square(k,f===k)).join('')}</div>`:''}
   </section>
   <div class="neg-mount">
    <div class="neg-number"><span>№ ${num(f.number)} · ${esc(type(p))}</span>${saveButton(p)}</div>
    <h1>${esc(f.caption)}</h1>
    ${textLink(placeOf(f,s.q,original),p.title,'ArrowUpRight','neg-venue')}
    <div class="neg-frame-tools">${pinButton(f,true)}
     ${btn('propose',icon(on?'Check':change?'RefreshCw':'UsersRound',19)+inviteLabel,'primary',`data-slug="${p.slug}" data-ref="${esc(ref)}" data-photo="${f.key}" aria-pressed="${on}" ${label(on?'В приглашении · Убрать место':inviteLabel)}`)}
    </div>
    ${selected(p)?textLink('plan','К приглашению'):''}
    ${snippet?link(hrefFor('post/'+original.id,{q:s.q,line}),`<blockquote>«${highlight(snippet,s.q)}»</blockquote><span>Таня Стрельчук · ${meta(original,false)} ${icon('ArrowUpRight',18)}</span>`,'neg-extract',label('К обзору · '+snippet)):''}
    <div class="neg-extras">${textLink(placeOf(f,s.q,original),'О месте','ArrowUpRight')}${!local&&photosOf(p).length>1?textLink(urlOf(f,{roll:'place'}),'Фото места · '+photosOf(p).length,'Images'):''}
    ${f.colors?link(hrefFor('home',{color:f.colors[0]}),`<i style="background:${tone(f.colors[0])[2]}"></i>Похожий цвет`,'paper-link'):''}
    </div>
   </div>
 </article>`;
}

function navigate(step,ctx,key){
 const r=locationOf(),current=validFrame(r),photos=pool(r),n=photos.length;
 if(!current||!n)return;
 const i=photos.indexOf(current);
 const f=key?photos.find(k=>k.key===key):photos[(n+i+step)%n];
 if(!f||f===current)return;
 const focus=document.activeElement?.dataset.act;
 const params=r.params.get('roll')==='place'?{roll:'place'}:paramsFor(filters(r));
 ctx.route.update(urlOf(f,params));
 ctx.refresh(focus==='neg-see'?'.neg-tiny[aria-pressed=true]':['neg-prev','neg-next','gallery'].includes(focus)?`.neg-stage [data-act="${focus}"]`:'.neg-enlarge');
}
export function viewMounted(ctx){
 const slide=el('.neg-slide');
 const strip=el('.neg-strip'),active=el('.neg-tiny[aria-pressed=true]');
 if(active&&strip&&strip.scrollWidth>strip.clientWidth){
  strip.scrollLeft+=active.getBoundingClientRect().left-strip.getBoundingClientRect().left+(active.clientWidth-strip.clientWidth)/2;
 }
 if(slide)gestures(slide,step=>navigate(step,ctx));
}
export function viewKeys(e,ctx){
 if(!el('.neg-slide')||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||!['ArrowLeft','ArrowRight'].includes(e.key))return false;
 if(!e.target.closest('.neg-stage')&&!e.target.matches('body,#content'))return false;
 e.preventDefault();navigate(e.key==='ArrowLeft'?-1:1,ctx);return true;
}
export function viewAction(act,b,ctx){
 if(!['neg-prev','neg-next','neg-see'].includes(act))return false;
 navigate(act==='neg-prev'?-1:1,ctx,b.dataset.key);
 return true;
}
