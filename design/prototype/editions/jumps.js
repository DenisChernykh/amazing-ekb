import {el,els,btn,esc,listFrom,place,two,icon,label} from '../assets/core.js';

// The navigation moves to a choice without voting for it or editing the URL.
export function addJumps(r){
 if(r.page!=='invite')return;
 const ids=listFrom(r.id,3),choices=els('.choices .choice');
 const title=el('.letter-title');
 if(ids.length<2||!title||choices.length!==ids.length)return;
 const body=ids.map((id,i)=>{
  const name=place[id].title,picked=choices[i].classList.contains('chosen');
  return btn('jump-to-place',`<i>${picked?icon('Check',16):two(i+1)}</i>${esc(name)}`,'',`data-choice="${i}" ${label('К варианту «'+name+'»'+(picked?' · мой выбор':''))}`);
 }).join('');
 const box=el('.e-invite-times')||title;
 box.insertAdjacentHTML('afterend',`<nav class="pick-index" aria-label="Места в приглашении">${body}</nav>`);
 const nav=el('.pick-index');
 nav.addEventListener('click',e=>{
  const b=e.target.closest('[data-choice]');if(!b)return;
  const target=choices[Number(b.dataset.choice)];
  el('a',target)?.focus({preventScroll:true});
  target.scrollIntoView({block:'start',behavior:'instant'});
 });
}
