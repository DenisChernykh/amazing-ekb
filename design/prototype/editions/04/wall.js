import {esc,el,els,icon,btn,link,label,cats,date,photo,highlight,hrefFor,type,fragment,nums,clip,place,locationOf,toast} from '../../assets/core.js';
import {lib,flush,toggle,memory,temporary,pinpoint} from '../../final/state.js';
import {saveButton,small,empty,primary,textLink,meta} from '../../final/ui.js';
import {frames,byKey,photosOf,printCount,num,inks,tone,pickFor,hasPhoto,pins,hits,wordHits,placeOf,urlOf,filters,paramsFor,noteFor,noAlbum,memoryQuery} from './frames.js';

const inputHints=['жёлтые кресла','пихта','глина','люстра','вафли','бассейн на крыше','кабина самолёта'];
const snippetHints=['пихта','пармезан','альпаки','инжир','глина','доставка вафель'];
const rollPages=['home','prints'];
const range=32;
const viewLimit=r=>Math.max(range,Math.min(1400,Math.trunc(+r.params.get('limit'))||range));
const paragraphCount=n=>nums(n,'отрывок','отрывка','отрывков');
const categoryMenu=s=>`<label class="neg-filter">${icon('SlidersHorizontal',17)}<select id="neg-category" aria-label="Рубрика мест"><option value="">Все рубрики</option>${cats.map(c=>`<option value="${esc(c.slug)}" ${s.category===c.slug?'selected':''}>${esc(c.title)}</option>`).join('')}</select>${icon('ChevronDown',15)}</label>`;
const iconFor=t=>icon(t==='lines'?'AlignLeft':'Images',18);
const modeButton=(v,t,on)=>btn('neg-mode',iconFor(v)+t,'',`aria-pressed="${on}" data-mode="${v}"`);
const modes=s=>`<div class="neg-modes" role="group" aria-label="Где искать">${modeButton('photos','Кадры',!s.words)}${modeButton('lines','Тексты',s.words)}</div>`;
const pencils=s=>inks.map(([code,name,color])=>btn('neg-tone',`<span style="--chip:${color}">${icon('Check',15)}</span>`,'neg-swatch',label(name)+` data-color="${code}" aria-pressed="${s.ink===code}"`)).join('');
const handLine=()=>`<svg viewBox="0 0 195 26" class="neg-stroke" aria-hidden="true"><path d="M4,21 Q66,-2 177,8 C209,12 174,15 153,15 L91,17" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="4.2"/></svg>`;
const pinLabel=f=>hasPhoto(f)?'Убрать кадр из альбома':'Сохранить кадр в альбом';
export const pinButton=(f,full=false)=>btn('neg-pin',icon('Heart',full?20:18)+(full?`<span>${hasPhoto(f)?'В альбоме':'В альбом'}</span>`:''),`neg-pin ${full?'secondary neg-pin-large':''}`,label(pinLabel(f)+' · '+f.p.title+' · '+f.caption)+` data-key="${f.key}" aria-pressed="${hasPhoto(f)}"`);
export function countPins(){
 const n=pins().length;
 els('[data-prints]').forEach(b=>{b.hidden=!n;b.textContent=n});
 els('[data-album]').forEach(b=>b.setAttribute('aria-label','Мой фотоальбом · '+printCount(n)));
}
const swatchName=s=>s.ink?tone(s.ink)[1]:'Любой';
function sidebar(s){
 return `<aside class="neg-side">
  <div class="neg-prompt">
   <h1>${s.saved?'Мой <span>альбом':'Помню, <span>там…'}${handLine()}</span></h1>
   ${!s.saved?'<p>Вспомни, что было на фото или в обзоре Тани.</p>':'<p>Из любимых кадров можно собрать приглашение.</p>'}
  </div>
  <div class="neg-input">
   ${icon('Search',22)}
   <input type="search" autocomplete="off" maxlength="96" id="memory" enterkeyhint="search" aria-label="${s.saved?'Поиск по фотоальбому':'Что было на фото или в обзоре?'}" placeholder="${s.saved?'Найти в моих кадрах':'Например, жёлтые кресла'}" value="${esc(s.q)}">
   ${small('neg-erase','X','Очистить поиск',s.q?'':'hidden')}
   ${small('neg-submit','ArrowRight','К результатам поиска')}
  </div>
  <div class="neg-hints" ${s.saved?'hidden':''}>${suggestions(s)}</div>
  <div class="neg-inks" role="group" aria-label="Цвет на фотографии" ${s.words?'hidden':''}>
   <div><span>Помню цвет</span>${btn('neg-any',swatchName(s)+' '+icon('X',15),'',s.ink?label('Убрать цвет · '+swatchName(s)):'hidden')}</div>
   <div class="neg-palette">${pencils(s)}</div>
  </div>
  <div class="neg-tools">${categoryMenu(s)}${btn('neg-reset','Сбросить','paper-link',s.ink||s.q||s.category?'':'hidden')}</div>
  <div class="neg-access">${s.saved?textLink('home','Искать ещё кадры','Images'):link('prints',icon('Heart',18)+'Мой альбом <span data-prints></span>','paper-link','data-album')}${textLink('plan','Позвать друзей','UsersRound')}</div>
 </aside>`;
}
function suggestions(s){
 return (s.words?snippetHints:inputHints).map(t=>btn('neg-hint',esc(t),'',`data-q="${esc(t)}" aria-pressed="${s.q===t}"`)).join('');
}
const ratios=[.86,1.13,.8,.96,1.21,.94,.85,.94,1.12,.75,.85,1.13];
export const paper=(f,position=0,alt='',eager=false)=>`<span class="neg-image" style="--ratio:${ratios[position%ratios.length]}">${photo(f.src,alt,'',position>8,eager)}</span>`;
export function printCard(hit,i,s){
 const {f,entry,visible}=hit;
 const snippet=noteFor(hit,s.q);
 const where=urlOf(f,paramsFor(s)), details=placeOf(f,s.q,entry?.hit||f.a);
 const review=entry?.hit,reference=pinpoint(review,memoryQuery(s.q));
 const line=reference?.split('.')[1];
 const source=review&&(line!=null||!visible)?link(hrefFor('post/'+review.id,{q:s.q,line}),`<b>${line!=null?'К абзацу':'К обзору'} ${icon('ArrowUpRight',13)}</b><small>${date(review.date,true)}</small>${visible?'':' '+highlight(snippet,s.q)}`,'neg-proof-source',label('Таня Стрельчук · '+review.title)):'';
 return `<article class="neg-piece" data-photo="${f.key}" style="--d:${Math.min(i,5)*45}ms">
  <div class="neg-proof">
   ${link(where,paper(f,i,f.caption,i<6)+`<span class="neg-caption"><span>${esc(type(f.p))}</span><small>№ ${num(f.number)}</small></span>`,'neg-front',label('Рассмотреть · '+f.caption+' · '+f.p.title))}
   <div class="neg-foot">${link(details,esc(f.p.title),'neg-where')}${pinButton(f)}</div>
  </div>
  ${s.q?`<p class="neg-match">${visible||!snippet?'<b>На фото</b> '+highlight(f.caption,s.q):''}${source}</p>`:''}
 </article>`;
}
function wordCard({a,p,n,text},i,s){
 const f=photosOf(p).find(x=>x.a===a)||pickFor(p);
 const ref=hrefFor('post/'+a.id,{q:s.q,line:n});
 const snip=s.q?fragment(text,s.q,236):clip(text,212);
 return `<article class="neg-quote">
  ${link(ref,`<div class="neg-meta">${meta(a)}<span>${n!=null?'Абзац '+(n+1):'Публикация'}</span></div>
   <blockquote>${n!=null?'«':''}${highlight(snip,s.q)}${n!=null?'»':''} ${icon('ArrowUpRight',20)}</blockquote>${/₽|рубл/iu.test(snip)?'<small class="neg-old">Цена на момент публикации</small>':''}`,'article-line',`data-post="${a.id}" ${label((n!=null?'К абзацу · ':'Открыть · ')+snip)}`)}
  <div class="neg-by">${link(hrefFor('place/'+p.slug,{ref:a.id,q:s.q,line:n}),(f?photo(f.src,'','',true):icon('ImageOff',22))+'<span>'+esc(p.title)+'</span>','neg-owner')}${saveButton(p)}</div>
 </article>`;
}
function roll(s,limit){
 if(s.saved&&!pins().length)return {amount:'',html:`<div class="neg-blank"><div>${frames.length?['gussi.1','ogni.0','sky.7'].map(k=>{const f=byKey.get(k);return f?link(urlOf(f),paper(f,0,f.caption,true)) :''}).join(''):''}</div>${empty('Любимые кадры','Нажми на сердечко под фотографией. Снимки останутся в этом браузере, отдельно от закладок мест.',primary('home','К фотографиям'),'Heart')}</div>`};
 const rows=s.words?wordHits(s):hits(s);
 const withoutPhotos=noAlbum(s).map(({p,hit})=>link(
  hrefFor('place/'+p.slug,{q:s.q,ref:hit?.id}),
  icon('ImageOff',24)+`<span><strong>${esc(p.title)}</strong>В архиве есть публикация, пока без снимков</span>`+icon('ArrowUpRight',20),'neg-paper-entry')).join('');
 const amount=s.words?paragraphCount(rows.length):printCount(rows.length);
 if(!rows.length&&withoutPhotos)return {amount,html:withoutPhotos};
 if(!rows.length){
  const alt=s.saved?textLink(hrefFor('home',{q:s.q}),'Искать во всём архиве'):s.words?textLink(hrefFor('search',{q:s.q}),'Искать во всех публикациях'):btn('neg-mode','Искать в текстах','secondary','data-mode="lines"');
  return {amount,html:empty('Не вспомнили с первого раза',s.ink||s.category?'Попробуй снять фильтр или изменить запрос.':'Попробуй другое слово или выбери рубрику.',alt+btn('neg-reset','Сбросить всё','paper-link'),'SearchX')};
 }
 const html=`${withoutPhotos}<div class="${s.words?'neg-lines':'neg-stack'}">${rows.slice(0,limit).map((row,i)=>s.words?wordCard(row,i,s):printCard(row,i,s)).join('')}</div>
  ${rows.length>limit?btn('neg-more','Показать ещё · '+Math.min(range,rows.length-limit)+' '+icon('ArrowDown',17),'secondary neg-more'):''}
  ${!s.saved?`<div class="neg-after">${textLink(hrefFor('search',{q:s.q}),'Поиск по всему гиду','Search')}${textLink('catalog/all','Все места','ArrowRight')}</div>`:''}`;
 return {amount,html};
}
export function wallPage(r){
 const s=filters(r),result=roll(s,viewLimit(r));
 return `<div class="neg-wall ${s.saved?'neg-personal':''}">${sidebar(s)}
 <section class="neg-sheet" aria-label="Снимки и тексты">
  <div class="neg-toolbar"><span role="status" id="neg-total">${result.amount}</span>
   ${s.saved?textLink('plan',lib.plan.length?'К приглашению · '+lib.plan.length:'Позвать друзей','UsersRound'):modes(s)}
  </div>
  <div id="neg-results">${result.html}</div>
 </section></div>`;
}

// Read all card heights together. Span writes may affect other observed items.
// Delay observer updates until the next frame to avoid re-entering layout.
function arrange(pieces){
 const heights=pieces.map(el=>el.offsetHeight);
 pieces.forEach((target,i)=>{
  const span='span '+Math.ceil(heights[i]/3);
  if(heights[i]>0&&target.style.gridRowEnd!==span)target.style.gridRowEnd=span;
 });
}
let pending=0;
const observer=new ResizeObserver(()=>{
 if(!pending)pending=requestAnimationFrame(()=>{
  pending=0;
  arrange(els('.neg-stack>.neg-piece'));
 });
});
export function layout(){
 observer.disconnect();
 if(pending)cancelAnimationFrame(pending);
 pending=0;
 const pieces=els('.neg-stack>.neg-piece');
 arrange(pieces);
 for(const el of pieces)observer.observe(el);
}
function update(ctx,patch={},focus,typing=false){
 const r=locationOf(),prev=filters(r),s={...prev,...patch};
 const limit=patch.limit||range;
 const key=hrefFor(r.page,{q:s.q,color:s.ink,category:s.category,view:s.words?'lines':'',limit:limit>range?limit:''});
 (typing?ctx.route.textEntry:ctx.route.update)(key);
 const result=roll(s,limit),query=el('#memory');
 if(query.value!==s.q)query.value=s.q;
 el('#neg-category').value=s.category;
 el('#neg-total').textContent=result.amount;
 el('#neg-results').innerHTML=result.html;
 el('.neg-inks').hidden=s.words;
 if(s.words!==prev.words)el('.neg-hints').innerHTML=suggestions(s);
 for(const b of els('[data-act=neg-mode]'))b.setAttribute('aria-pressed',String(s.words===(b.dataset.mode==='lines')));
 for(const b of els('[data-act=neg-hint]'))b.setAttribute('aria-pressed',String(s.q===b.dataset.q));
 for(const b of els('[data-act=neg-tone]'))b.setAttribute('aria-pressed',String(s.ink===b.dataset.color));
 const any=el('[data-act=neg-any]');any.hidden=!s.ink;any.title='Убрать цвет · '+swatchName(s);any.setAttribute('aria-label',any.title);any.innerHTML=swatchName(s)+' '+icon('X',15);
 el('[data-act=neg-erase]').hidden=!s.q;
 el('.neg-tools [data-act=neg-reset]').hidden=!(s.ink||s.q||s.category);
 layout();
 if(focus)el(focus)?.focus({preventScroll:true});
 if(!patch.limit&&scrollY>180&&matchMedia('(min-width:901px)').matches)window.scrollTo({top:0,behavior:'instant'});
 if(patch.limit>viewLimit(r)){
  const target=els('#neg-results .neg-front,#neg-results .article-line')[viewLimit(r)];
  target?.focus({preventScroll:true});target?.scrollIntoView({block:'nearest'});
 }
}
function focusFirst(){
 memory('',el('#memory').value);
 const first=el('#neg-results .neg-paper-entry,#neg-results .neg-front,#neg-results .article-line,#neg-results .empty button,#neg-results .empty a');
 if(first){first.focus({preventScroll:true});first.scrollIntoView({block:'nearest',behavior:'instant'})}
}
export function wallInput(node,ctx){
 if(node.id==='memory'){update(ctx,{q:node.value},null,true);return true}
 if(node.id==='neg-category'){update(ctx,{category:node.value});return true}
}
export function wallKeys(e,ctx){
 if(e.target.id!=='memory'||e.isComposing)return false;
 if(e.key==='Enter'){e.preventDefault();focusFirst();return true}
 if(e.key==='Escape'){e.preventDefault();if(e.target.value)update(ctx,{q:''},'#memory');else e.target.blur();return true}
}
export function wallAction(act,b,ctx){
 const r=locationOf();
 if(act==='neg-pin'){
  const f=byKey.get(b.dataset.key);if(!f)return true;
  const added=toggle(lib.extra.prints,f.key);flush();
  const cards=els('.neg-piece [data-act=neg-pin]'),i=cards.indexOf(b);
  if(r.page==='prints'&&!added){
   update(ctx,{limit:viewLimit(r)});
   const after=els('.neg-piece [data-act=neg-pin]');
   const item=after[Math.min(i,after.length-1)]||el('#neg-results .primary,#neg-results .empty a');
   item?.focus({preventScroll:true});item?.scrollIntoView({block:'nearest'});
  }else{
   els('[data-act=neg-pin]').filter(el=>el.dataset.key===f.key).forEach(el=>{
    el.setAttribute('aria-pressed',String(added));el.title=pinLabel(f);
    el.setAttribute('aria-label',pinLabel(f)+' · '+f.p.title+' · '+f.caption);
    const s=el.querySelector('span');if(s)s.textContent=added?'В альбоме':'В альбом';
   });
  }
  countPins();
  toast(temporary?'До перезагрузки':added?'Кадр в моём альбоме':'Кадр убран из альбома',added?'neg-album':'',added?'Открыть':'');
  return true;
 }
 if(act==='neg-album'){ctx.route.go('prints');return true}
 if(!rollPages.includes(r.page))return false;
 const s=filters(r);
 switch(act){
  case 'neg-mode':
   update(ctx,{words:b.dataset.mode==='lines',ink:''},`.neg-modes button[data-mode="${b.dataset.mode}"]`);break;
  case 'neg-erase':update(ctx,{q:''},'#memory');break;
  case 'neg-submit':focusFirst();break;
  case 'neg-tone':update(ctx,{ink:s.ink===b.dataset.color?'':b.dataset.color});break;
  case 'neg-any':update(ctx,{ink:''},'.neg-swatch');break;
  case 'neg-hint':update(ctx,{q:s.q===b.dataset.q?'':b.dataset.q,ink:''});break;
  case 'neg-reset':update(ctx,{q:'',ink:'',category:''},'#memory');break;
  case 'neg-more':update(ctx,{limit:viewLimit(r)+range});break;
  default:return false;
 }
 return true;
}
