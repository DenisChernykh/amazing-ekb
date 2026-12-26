import {load,json,el,els,two} from '../assets/core.js';
import {mount,head,more,fail} from '../assets/studio.js';
import {toc,product,structure,build,pilot} from './product.js';
import {market,people,priorities,bindMarket} from './market.js';
import {audit,coverage,bindAudit} from './audit.js';
async function start(){
 const [ru,intl,jobs,features]=await Promise.all(['ru','global','jobs','features'].map(f=>json('research/'+f+'.json')).concat(load()));
 const chapters=[audit(),coverage(),market(ru,intl),people(jobs),product(),structure(),priorities(features),build(),pilot()];
 mount('research',head('01 / Продуктовое исследование','Зачем городу <em>ещё один гид?</em>','Карты помогут дойти до кофейни. В записях Тани можно вспомнить, ради каких вафель туда собирались. Этот проект соединяет авторскую историю, личную закладку и приглашение на встречу.')+
 `<div class="r-layout"><aside class="r-toc"><nav aria-label="Содержание">${toc.map(([id,title],i)=>`<a href="#${id}"><span>${two(i+1)}</span>${title}</a>`).join('')}</nav></aside>
 <div class="r-select"><label>Раздел<select id="chapter" aria-label="Перейти к разделу">${toc.map(([id,t],i)=>`<option value="${id}">${two(i+1)} · ${t}</option>`).join('')}</select></label></div><article id="book">${chapters.join('')}</article></div>`);
 bindAudit();bindMarket();
 const index=el('#chapter'),links=els('.r-toc a'),shown=els('.chapter');
 index.onchange=()=>{location.hash=index.value;el('#'+index.value).scrollIntoView({behavior:'instant'})};
 let active=-1,queued=false;
 function current(){
  queued=false;
  let i=shown.findLastIndex(s=>s.getBoundingClientRect().top<=Math.min(innerHeight*.38,170));
  if(i<0)i=0;
  if(active===i)return;
  active=i;
  links.forEach((a,n)=>{if(i===n)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
  if(index!==document.activeElement)index.value=toc[i][0];
 }
 function mark(){if(!queued){requestAnimationFrame(current);queued=true}}
 window.addEventListener('scroll',mark,{passive:true});window.addEventListener('resize',mark);current();
 const open=()=>{const target=document.getElementById(location.hash.slice(1));if(target instanceof HTMLDetailsElement){target.open=true;requestAnimationFrame(()=>target.scrollIntoView())}};
 window.addEventListener('hashchange',open);open();
}
start().catch(fail);
