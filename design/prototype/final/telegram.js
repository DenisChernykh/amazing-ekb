// Read an optional host only. No SDK download, user data, sign-in, storage or bot calls.
import {el,locationOf} from '../assets/core.js';
const tg=window.Telegram?.WebApp;
const root=document.documentElement;
let router,cb;
function geometry(){
 const safe=tg?.safeAreaInset||{},inside=tg?.contentSafeAreaInset||{};
 const edge=x=>Math.max(0,Number(safe[x]||0))+Math.max(0,Number(inside[x]||0));
 if(tg){
  for(const [css,key] of [['--safeT','top'],['--safeB','bottom']])
    root.style.setProperty(css,`max(env(safe-area-inset-${key},0px), ${edge(key)}px)`);
  root.style.setProperty('--safeX',`max(env(safe-area-inset-left,0px),env(safe-area-inset-right,0px),${Math.max(edge('left'),edge('right'))}px)`);
 }
 const vv=window.visualViewport;
 const active=document.activeElement?.matches('input,textarea,select');
 const low=(vv&&innerHeight-vv.height>120)||innerHeight<490;
 root.classList.toggle('typing',!!(active&&low));
 root.style.setProperty('--keyboard-h',Math.max(0,Math.round(innerHeight-(vv?.height||innerHeight)-(vv?.offsetTop||0)))+'px');
 if(active&&low&&document.activeElement?.closest('#sheet')){
  const field=document.activeElement;
  requestAnimationFrame(()=>{if(field===document.activeElement)field.scrollIntoView({block:'nearest',behavior:'instant'})});
 }
}
export function hostBack(){
 try{
  if(!tg?.BackButton)return;
  if(el('#sheet')?.open||locationOf().page!=='home'||history.state?.level>0)tg.BackButton.show();
  else tg.BackButton.hide();
 }catch{}
}
export function bindHost(nav,back){
 router=nav;cb=back;
 for(const e of ['resize','focusin','focusout'])window.addEventListener(e,()=>requestAnimationFrame(geometry));
 window.visualViewport?.addEventListener('resize',geometry);
 geometry();
 try{
  if(!tg)return;
  tg.BackButton?.onClick(cb);
  for(const e of ['safeAreaChanged','contentSafeAreaChanged','viewportChanged'])tg.onEvent?.(e,geometry);
  tg.ready?.();hostBack();
 }catch{}
}
