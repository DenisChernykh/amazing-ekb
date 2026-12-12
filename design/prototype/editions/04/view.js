import {el,link,label,icon,locationOf} from '../../assets/core.js';
import {lib,bookmarkCount} from '../../final/state.js';
import {goBack,nav,author} from '../../final/ui.js';
import {initFrames} from './frames.js';
import {wallPage,wallKeys,wallInput,wallAction,countPins,layout} from './wall.js';
import {viewer,viewMounted,viewAction,viewKeys} from './viewer.js';

import {mountInside,collections,insideUpdated,insideAction} from './inside.js';
import {initCards,cardAction,mountCards,updateCards} from './postcards.js';
export {inviteParams,adoptInvite} from './postcards.js';

export function setup(){initFrames();initCards();matchMedia("(max-width:620px)").addEventListener("change",updated)}
export const title=(r,raw)=>r.page==='home'?'Помню, там… · Фотоархив Amazing EKB':raw;

function menus(current,bottom=false){
 const items=[['home','Images','Фотоархив'],['catalog','LayoutGrid','Места'],['collections','Layers','Подборки'],['archive','BookOpen','Обзоры'],['my','Bookmark','Мои']];
 return `<nav class="main-nav ${bottom?'bottom':'top-nav'}" aria-label="Основные разделы">${items.map(([path,glyph,text])=>link(path,
  (bottom?icon(glyph,21):'')+'<span>'+text+'</span>'+(path==='my'?`<b class="saved-count" aria-hidden="true" ${bookmarkCount()?'':'hidden'}>${bookmarkCount()}</b>`:''),
  '',current===path?'aria-current="page"':'')).join('')}</nav>`;
}
export function chrome(r,{current,back}){
 const home=r.page==='home',group=r.page==='frame'?'home':r.page==='prints'?'my':current;
 const left=home||r.page==='search'?'':goBack(r.page==='prints'?'my':back);
 const mark=link('home','amazing ekb','neg-brand',label('Amazing EKB · Фотоархив'));
 const album=link('prints',icon('Heart',21)+'<b data-prints hidden></b>','mini neg-open-album','data-album '+label('Мой фотоальбом'));
 const plan=link('plan',icon('UsersRound',21)+'<b data-plan hidden></b>','mini neg-plan',label('Позвать друзей'));
 const find=link('search',icon('Search',21),'mini neg-find',label('Поиск по всему гиду'));
 const header=`<header class="neg-head ${home?'neg-main':'neg-inside'}">
  <div class="neg-logo">${left}${mark}</div>${menus(group)}
  <div class="neg-header-tools">${find}${album}${plan}${author()}</div></header>`;
 return {header,top:'',bottom:menus(group,true)};
}
export function screen(r){
 if(['home','prints'].includes(r.page))return wallPage(r);
 if(r.page==='frame')return viewer(r);
 if(r.page==='collections')return collections();
}
export function mounted(r,kind,ctx){
 layout();
 viewMounted(ctx);
 mountInside(r);
 mountCards(r);
 updated(r,ctx);
}
export function updated(){
 countPins();
 insideUpdated(locationOf());
 updateCards(locationOf());
 const total=el('.neg-wall:not(.neg-personal) #neg-total');
 const prompt=el('.neg-prompt'),toolbar=el('.neg-toolbar');
 if(total&&prompt&&toolbar){
  if(window.innerWidth<=620&&!prompt.contains(total))prompt.append(total);
  else if(window.innerWidth>620&&!toolbar.contains(total))toolbar.prepend(total);
 }
 const dot=el('[data-plan]');if(dot){dot.hidden=!lib.plan.length;dot.textContent=lib.plan.length}
}
export function action(act,b,ctx){
 return insideAction(act,b)||cardAction(act,b,ctx)||wallAction(act,b,ctx)||viewAction(act,b,ctx);
}
export const input=(node,ctx)=>wallInput(node,ctx);
export const keydown=(e,ctx)=>wallKeys(e,ctx)||viewKeys(e,ctx);
