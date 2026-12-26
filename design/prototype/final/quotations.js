import {esc,el,btn,icon,date,nums,place,pubFor,highlight,fragment,terms,contains,texts,clip,listFrom} from '../assets/core.js';
import {lib,parseRef,invitation,lines,flush,adoptInvite,inviteFields} from './state.js';
import {small} from './ui.js';

// Preview is a portable snapshot. Changing a quote on a different preview
// must never overwrite an unrelated plan in this browser.
export function previewPlan(r){
 const ids=listFrom(r.id,3),refs=(r.params.get('refs')||'').split(',');
 const keys=Object.fromEntries(ids.flatMap(s=>{
  const ref=refs.find(key=>parseRef(place[s],key));
  return ref?[[s,ref]]:[];
 }));
 const same=ids.join(',')===lib.plan.join(',')&&ids.every(s=>keys[s]===lib.planRefs[s])
  &&inviteFields(ids,r,'link').toString()===inviteFields(ids,r,'plan').toString();
 return {ids,keys,same};
}
export function adoptPlan(r){
 const {ids,keys}=previewPlan(r);
 if(!ids.length||r.page!=='invite'||r.params.get('preview')!=='1')return;
 lib.plan=ids;lib.planRefs=keys;adoptInvite(r,ids);flush();
}
export function withQuote(r,slug,ref){
 const {ids,keys,same}=previewPlan(r);
 if(r.page!=='invite'||r.params.get('preview')!=='1'||!ids.includes(slug)||!parseRef(place[slug],ref))return;
 keys[slug]=ref;
 if(same||!lib.plan.length){lib.plan=ids;lib.planRefs={...keys};adoptInvite(r,ids);flush()}
 return invitation(ids,Object.values(keys),true);
}

export function selectText(d){
 const p=place[d.slug];
 return `<div class="phrase-tools">
   <p>${esc(p.title)} · Выбери абзац, чтобы добавить его к приглашению.</p>
   <div class="input-row">${icon('Search',20)}<input type="search" autocomplete="off" id="phrase-query" enterkeyhint="search" maxlength="96" placeholder="Слово в обзорах" aria-label="Поиск по абзацам о месте ${esc(p.title)}">${small('phrase-reset','X','Очистить поиск по абзацам','hidden')}</div>
   <div class="phrase-count" role="status"></div>
  </div>
  <div id="phrase-results" role="group" aria-label="Абзацы Тани"></div>`;
}
function paragraphs(p){
 return pubFor(p).filter(a=>texts[a.id]).flatMap(a=>lines(a).map((text,i)=>({
  ref:a.id+'.'+i,article:a,text,saved:lib.clips.includes(a.id+'/'+i)
 })));
}
export function displayQuotes(d){
 const query=el('#phrase-query'),q=query.value.trim(),words=terms(q),box=el('#phrase-results');
 const initial=parseRef(place[d.slug],d.ref),current=initial?.article.id||d.primary;
 const selected=initial?.quote?d.ref:'';
 el('[data-act=phrase-reset]').hidden=!q;
 const matches=paragraphs(place[d.slug])
   .filter(x=>words.every(w=>contains(x.text,w)))
   .sort((x,y)=>Number(y.ref===selected)-Number(x.ref===selected)||Number(y.saved)-Number(x.saved)||Number(y.article.id===current)-Number(x.article.id===current));
 el('.phrase-count').textContent=nums(matches.length,'абзац','абзаца','абзацев')+' · '+nums(new Set(matches.map(x=>x.article.id)).size,'обзор','обзора','обзоров');
 const initialRow=selected&&!q?btn('select-line',icon('RotateCcw',17)+' Вернуть цитату из журнала','paper-link',`data-ref="${esc(current)}"`):'';
 const panels=matches.map(x=>paragraphButton(x,selected,q)).join('');
 box.innerHTML=initialRow+panels||(`<p class="no-phrase">Таких слов в одном абзаце нет. Попробуй одно слово или его часть.</p>`+btn('phrase-reset','Все абзацы','paper-link'));
 box.scrollTop=0;
}
function paragraphButton({article:a,ref,text,saved},selected,q){
 const include=ref===selected,long=text.length>248;
 const short=long?(q?fragment(text,q,202):clip(text,202)):text;
 const snippet=long?(text.startsWith(short)||short.startsWith('…')?'':'… ')+short+(text.endsWith(short)||short.endsWith('…')?'':' …'):short;
 const tag=include?'В приглашении':saved?'Из моих цитат':'';
 const heading=`<span class="phrase-by">${esc(date(a.date,true))}${tag?' <b>· '+tag+'</b>':''}${/₽|руб/iu.test(short)?' · Из архива':''}</span>`;
 const label=long?'Весь абзац · '+nums(text.length,'знак','знака','знаков'):'';
 const attrs=long?'aria-expanded="false"':`aria-pressed="${include}"`;
 return btn(long?'show-phrase':'select-line',`${heading}
  <span class="phrase-copy">${highlight(snippet,q)}</span>${long?`<span class="unfold-label">${label}</span>`:''}${icon(long?'ChevronDown':include?'Check':'Plus',19)}`,'phrase',`data-ref="${esc(ref)}" ${attrs}`);
}
// Long paragraphs can put words into a different context than the snippet.
// Read the full paragraph before attaching it.
export function expandQuote(d,b){
 const ref=b.dataset.ref,record=parseRef(place[d.slug],ref);
 if(!record?.quote)return;
 const q=el('#phrase-query').value.trim();
 const body=document.createElement('div');
 body.className='whole-phrase';
 const caption=el('.phrase-by',b).outerHTML;
 body.innerHTML=`${caption}<span tabindex="-1" class="phrase-copy">${highlight(record.quote,q)}</span>
 <div>${btn('fold-phrase','Свернуть','paper-link')}${btn('select-line','В приглашение','secondary',`data-ref="${esc(ref)}"`)}</div>`;
 b.hidden=true;
 b.setAttribute('aria-expanded','true');
 b.after(body);
 const content=el('.phrase-copy',body);
 content.focus({preventScroll:true});
 body.scrollIntoView({block:'start',behavior:'instant'});
}
export function foldQuote(b){
 const body=b.closest('.whole-phrase'),open=body.previousElementSibling;
 body.remove();open.hidden=false;open.setAttribute('aria-expanded','false');
 open.focus({preventScroll:true});open.scrollIntoView({block:'nearest',behavior:'instant'});
}
