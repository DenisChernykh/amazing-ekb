export {delivery} from './letter.js';
export {passage} from './passages.js';
import {el,els,post,owner,esc,date,icon,link,texts} from '../assets/core.js';
import {selectedQuote} from '../final/reader.js';

const price=/₽|(?:^|[^\p{L}])руб(?:л(?:ей|я|ь))?(?!\p{L})/iu;
function quoteMeta(){
 for(const q of els('.saved-quote blockquote,.mini-review blockquote,.passage .quoted blockquote')){
  if(!price.test(q.textContent))continue;
  const time=q.closest('.saved-quote,.mini-review,.passage')?.querySelector('time');
  const note=document.createElement('small');
  note.className='price-context';
  note.textContent='Цены на дату обзора'+(time?.dateTime?' · '+date(time.dateTime,true):'');
  q.before(note);
 }
}
export function updateAnchor(r){
 if(r.page!=='post'||!r.params.has('line'))return;
 const a=post[r.id],button=el('.reading-bar [data-act=jump]');
 if(!a||!button)return;
 const n=Number(r.params.get('line'));
 button.innerHTML=(selectedQuote(a,n)?'К закладке':'К абзацу')+' '+icon('ArrowDown',16);
}
export function afterPaint(r){
 if(['my','place','invite'].includes(r.page))quoteMeta();
 if(r.page!=='post'||!r.params.has('line'))return;
 const a=post[r.id],p=owner[r.id],bar=el('.reading.anchored .reading-bar');
 if(!a||!texts[a.id]||!bar)return;
 updateAnchor(r);
 const source=p?link('place/'+p.slug,esc(p.title)):'Таня Стрельчук';
 bar.insertAdjacentHTML('afterbegin',`<div class="source-strip">${source}<span>${date(a.date,true)}</span></div>`);
}
