import {el,hrefFor} from '../../assets/core.js';
import {decorate,routeStops,updateGroup} from './inside.js';
import {linkIndex} from './evidence.js';
import {shortlist,updateMarks,addMarkers,pick,compare,choiceAction,choiceInput} from './match.js';
import {memory} from '../../final/state.js';
import {transit,landing,alpha,collections,homeInput,peek} from './directory.js';

export function setup(){
 linkIndex();
 document.addEventListener('pointerover',peek);
 document.addEventListener('focusin',peek);
}
export function title(r,name){
 return r.page==='home'?'Amazing EKB · Гид Тани Стрельчук по Екатеринбургу':name;
}
export function chrome(r,parts){
 return transit(r,parts,shortlist().length);
}
export function screen(r){
 if(r.page==='home')return landing(r,shortlist().length);
 if(r.page==='pick')return pick(r);
 if(r.page==='compare')return compare(r);
 if(r.page==='alpha')return alpha(r);
 if(r.page==='collections')return collections();
}
export function mounted(r){
 decorate(r);updated(r);
}
export function updated(r){
 addMarkers();updateMarks();updateGroup(r);
 // The platform restores focus to the toggle. Here the same position
 // becomes the link to the draft, also for a second press of Enter.
 if(r.page==='place'&&document.activeElement?.matches('.d-spot-propose[aria-pressed=true]')){
  el('a.d-draft-link')?.focus({preventScroll:true});
 }
}
export function input(node,ctx){
 if(choiceInput(node,ctx))return true;
 if(node.id==='d-query'){homeInput(node,ctx);addMarkers();return true}
}
export function action(act,b,ctx){
 if(act==='d-stop'){routeStops(b);return true}
 if(choiceAction(act,b,ctx))return true;
 if(act==='d-clear'){
  const node=el('#d-query');
  node.value='';input(node,ctx);node.focus();return true;
 }
}
export function keydown(e,ctx){
 if((e.metaKey||e.ctrlKey)&&e.code==='KeyK'&&el('#d-query')){
  e.preventDefault();el('#d-query').focus();el('#d-query').select();return true;
 }
 if(e.target.id==='d-names'&&!e.isComposing){
  if(e.key==='Escape'&&e.target.value){e.preventDefault();choiceAction('d-reset-name',e.target,ctx);return true}
  if(e.key==='Enter'||e.key==='ArrowDown'){
   e.preventDefault();el('.d-candidates button,#d-options .empty button')?.focus();return true;
  }
 }
 if(e.target.id!=='d-query')return;
 if(e.key==='Enter'&&!e.isComposing){
  e.preventDefault();const q=e.target.value.trim();memory('',q);
  ctx.route.go(hrefFor('search',{q}));return true;
 }
 if(e.key==='Escape'&&e.target.value){e.preventDefault();action('d-clear',e.target,ctx);return true}
}
