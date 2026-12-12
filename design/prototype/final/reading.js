// Typography controls and navigation within the verified local body of an article.
import {el,els,esc,icon,post,clip,terms,contains} from '../assets/core.js';
import {lib,flush,lines,readingPrefs,edition} from './state.js';

const radio=(key,val,html,selected)=>`<label>
 <input type="radio" class="sr" name="${key}" value="${val}" ${selected===val?'checked':''}>
 <span>${html}</span></label>`;
export function readingOptions(id){
 const {size,face}=lib.reading,passage=lines(post[id]).find(p=>p.length>55)||post[id]?.title||'';
 return `<div class="read-options">
  <fieldset><legend>Шрифт</legend><div class="read-faces">
  ${radio('face','plain','Без засечек',face)}${radio('face','book','Книжный',face)}
  </div></fieldset>
  <fieldset><legend>Размер текста</legend><div class="read-sizes" data-face="${face}">
  ${[['normal','Обычный'],['larger','Больше'],['large','Крупный']].map(([value,name])=>radio('size',value,'<i aria-hidden="true">Аа</i>'+name,size)).join('')}
  </div></fieldset>
  <div class="read-preview"><p class="prose" data-size="${size}" data-face="${face}">${esc(clip(passage,138))}</p></div>
 </div>`;
}
export function previewType(root){
 const prefs=readingPrefs({size:el('[name=size]:checked',root)?.value,face:el('[name=face]:checked',root)?.value});
 for(const el of els('.read-preview .prose,.read-sizes',root))Object.assign(el.dataset,prefs);
 return prefs;
}
const belowBar=()=>{
 const bar=el('.reading-bar');
 if(!bar||getComputedStyle(bar).position!=='sticky')return 12;
 return (parseFloat(getComputedStyle(bar).top)||0)+bar.offsetHeight+17;
};
const aboveNav=()=>Math.min(innerHeight,el('.bottom')?.getBoundingClientRect().top||innerHeight)-16;

// A change in type or in the annotation gutter can double the height of a
// paragraph. Track a character offset, not the percentage down the page.
function wordsOf(row){
 const span=el('span',row);
 const walker=document.createTreeWalker(span,NodeFilter.SHOW_TEXT);
 const words=[];
 for(let n=walker.nextNode();n;n=walker.nextNode()){
  for(const match of n.data.matchAll(/\S+/gu))words.push({node:n,start:match.index});
 }
 return words;
}
function wordY(word){
 const r=document.createRange();
 r.setStart(word.node,word.start);r.setEnd(word.node,word.start+1);
 return r.getBoundingClientRect().top;
}
export function keepLine(){
 const limit=belowBar(),bottom=aboveNav();
 const hit=el('.paragraph .current-hit'),marker=hit?.getBoundingClientRect();
 const index=hit?els('.paragraph mark').indexOf(hit):-1;
 const follow=marker&&marker.top>=limit-8&&marker.bottom<=bottom+8;
 const cursor=el('[data-act=jump]')?.dataset.cursor;
 const reading=el('.reading-bar')?.getBoundingClientRect().bottom<=limit+1;
 const row=reading&&!follow&&els('.paragraph').find(p=>p.getBoundingClientRect().bottom>limit+20);
 const words=row?wordsOf(row):[];
 const n=words.findIndex(w=>wordY(w)>=limit);
 const y=n>=0?wordY(words[n]):0;
 return ()=>{
  if(index>=0){
   const hits=els('.paragraph mark'),now=hits[index];
   if(now){
    now.classList.add('current-hit');
    if(cursor)advanceLabel(el('[data-act=jump]'),Number(cursor),hits.length);
    if(follow){
     const r=now.getBoundingClientRect(),adjusted=Math.max(belowBar(),Math.min(marker.top,aboveNav()-r.height));
     window.scrollBy({top:r.top-adjusted,behavior:'instant'});
     return;
    }
   }
  }
  if(n<0)return;
  const now=el('[data-line="'+row.dataset.line+'"]');
  if(!now)return;
  const word=wordsOf(now)[n];
  if(word)window.scrollBy({top:wordY(word)-y,behavior:'instant'});
 };
}
function advanceLabel(button,n,total){
 if(total<2||!button)return;
 button.dataset.cursor=String(n);
 const word=n===total?'Сначала':'Дальше';
 button.innerHTML=word+' · '+n+'/'+total+' '+icon(n===total?'ArrowUp':'ArrowDown',16);
 button.setAttribute('aria-label',word+'. Совпадение '+n+' из '+total);
}
export function applyType(prefs){
 const prose=el('main .reading .prose');
 if(!prose)return;
 const restore=keepLine();
 lib.reading=prefs;flush();
 Object.assign(prose.dataset,prefs);
 // WebKit finishes the dialog's history traversal after the popstate listener.
 // Reposition the reading anchor at the first paint following that traversal.
 requestAnimationFrame(()=>{if(prose.isConnected){restore();updateProgress()}});
}

let raf=0,outlineTimer;
function progress(){
 raf=0;
 const bar=el('.reading-bar');
 if(!bar)return;
 const body=el('.reading .prose'),r=body.getBoundingClientRect();
 const top=belowBar(),bottom=aboveNav(),travel=r.height-bottom+top;
 // A decorative hairline is shown only after the heading has scrolled past.
 const value=travel>0?Math.max(0,Math.min(1,(top-r.top)/travel)):0;
 bar.style.setProperty('--read-fraction',value.toFixed(4));
}
export function updateProgress(){
 if(!raf)raf=requestAnimationFrame(progress);
}
export function watchReading(){
 for(const e of ['resize','scroll'])window.addEventListener(e,()=>{
  if(el('#app')?.dataset.page==='post')updateProgress();
 },{passive:true});
}

export function jumpToText(r){
 const bar=el('.reading-bar'),button=el('[data-act=jump]');
 if(!bar||!button)return;
 const pin=r.params.get('line'),q=r.params.get('q')||'';
 let node=pin!==null&&el('[data-line="'+CSS.escape(pin)+'"]'),target=node;
 // A paragraph can be taller than the entire screen. Bring the hit into view.
 if(edition&&node&&q){
  target=el('mark',node)||node;
  if(target!==node)target.classList.add('current-hit');
 }
 if(!node&&q){
  const words=terms(q);
  const score=n=>words.filter(t=>contains(el('span',n).textContent,t)).length;
  const hits=els('.paragraph mark');
  if(!hits.length){
   const heading=el('.column-head mark');if(heading)heading.scrollIntoView({block:'center',behavior:'instant'});
   return;
  }
  const first=els('.paragraph:has(mark)').sort((a,b)=>score(b)-score(a))[0];
  const initial=hits.findIndex(m=>first.contains(m));
  const cursor=Number(button.dataset.cursor||0)%hits.length;
  target=hits[(initial+cursor)%hits.length];node=target.closest('.paragraph');
  el('.paragraph mark.current-hit')?.classList.remove('current-hit');
  target.classList.add('current-hit');
  advanceLabel(button,cursor+1,hits.length);
  el('.read-status',bar).textContent='Совпадение '+(cursor+1)+' из '+hits.length+'. '+target.textContent;
 }
 if(!node)return;
 const top=belowBar(),bottom=aboveNav(),room=bottom-top;
 const box=target.getBoundingClientRect(),h=box.height;
 const offset=h>room?top:top+(room-h)*(node===target ? .5 : .45);
 window.scrollBy({top:box.top-offset,behavior:'instant'});
 clearTimeout(outlineTimer);
 el('.paragraph.outlined')?.classList.remove('outlined');
 node.classList.add('outlined');outlineTimer=setTimeout(()=>node.classList.remove('outlined'),2800);
 updateProgress();
}
