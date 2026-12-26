import {btn,el,icon,copy} from '../assets/core.js';
import {edition} from '../final/state.js';

// Two ways of taking an invitation out of a local prototype. Share an ordinary
// message or save a PNG. Copying a localhost link is a separate explicit action.
export function delivery(sheet,guest,extension,startArt){
 const page=el('.sheet-page',sheet),foot=el('.sheet-foot',sheet),field=el('#share-text',page);
 const plain=field.value.slice(0,-guest.length).trimEnd();
 const text=el('.sheet-label',page),status=el('#copy-result',page),link=el('[data-act=copy-url]',foot);
 const all=el('[data-act=copy-text]',foot);
 all.className='secondary';all.textContent='Со ссылкой';
 link.className='paper-link';link.innerHTML=icon('Link',16)+' Только ссылка';
 const switcher=document.createElement('div');
 switcher.className='delivery-tabs';switcher.setAttribute('role','group');switcher.setAttribute('aria-label','Формат приглашения');
 switcher.innerHTML=btn('as-message',icon('MessageCircle',18)+' Сообщение','','aria-pressed="true"')+
  btn('as-print',icon('Image',18)+' Открытка','','aria-pressed="false"');
 page.before(switcher);
 const message=el('[data-act=as-message]',switcher),print=el('[data-act=as-print]',switcher);
 const normal=document.createElement('div');normal.className='delivery-text';
 normal.innerHTML='<div class="delivery-tip"><p>Ссылка работает на этом компьютере. Для чата с друзьями скопируй текст без неё.</p></div>';
 normal.prepend(text);el('.delivery-tip',normal).append(link);normal.append(status);
 const art=document.createElement('div');
 art.className='paper-art';art.hidden=true;
 art.innerHTML='<div class="art-frame"><canvas width="1080" height="1350" role="img" hidden></canvas><p role="status">Собираем открытку…</p></div><p class="art-caption">PNG · 1080 × 1350 · Без личных заметок и ссылок</p>';
 page.replaceChildren(normal,art);
 const canvas=el('canvas',art),hint=el('[role=status]',art);
 foot.insertAdjacentHTML('beforeend',btn('copy-plain',icon('Copy',18)+' Без ссылки','primary')+
  '<a class="primary art-save" hidden download="Amazing-EKB-'+edition+'.png">Сохранить PNG '+icon('ArrowDown',18)+'</a>');
 const simple=el('[data-act=copy-plain]',foot),download=el('a.art-save',foot);
 let url='',busy=false;
 const clean=()=>{if(url){URL.revokeObjectURL(url);url=''}};
 sheet.addEventListener('close',clean,{once:true});
 async function render(){
  if(url||busy)return;
  busy=true;hint.textContent='Собираем открытку…';art.setAttribute('aria-busy','true');
  try{
   const {details,compose}=await import('./poster.js');
   const data=details(guest,edition,extension);
   canvas.setAttribute('aria-label',[data.theme.title||data.ask,...data.items.map(i=>i.n+'. '+i.label),...data.theme.times||[],data.answer].join(' · '));
   const blob=await compose(canvas,data);
   if(!canvas.isConnected||!sheet.open)return;
   url=URL.createObjectURL(blob);download.href=url;
   hint.hidden=true;canvas.hidden=false;download.hidden=art.hidden;
   art.dataset.ready='true';
  }catch{
   hint.textContent='Открытка не собралась. Вернись к сообщению или открой открытку ещё раз.';
  }finally{busy=false;art.removeAttribute('aria-busy')}
 }
 function activate(on){
  message.setAttribute('aria-pressed',String(!on));print.setAttribute('aria-pressed',String(on));
  if(on){
   page.tabIndex=0;page.setAttribute('role','region');page.setAttribute('aria-label','Предпросмотр открытки');
  }else for(const k of ['tabindex','role','aria-label'])page.removeAttribute(k);
  art.hidden=!on;normal.hidden=on;simple.hidden=on;all.hidden=on;download.hidden=!on||!url;
  page.scrollTop=0;
  if(on)render();
 }
 message.onclick=()=>activate(false);
 print.onclick=()=>activate(true);
 simple.onclick=async()=>{
  const ok=await copy(plain);
  if(!field.isConnected)return;
  if(!ok){field.focus();field.setSelectionRange(0,plain.length)}
  status.textContent=ok?'Текст без ссылки скопирован':'Текст выделен. Скопируй его вручную.';
 };
 activate(!!startArt);
}
