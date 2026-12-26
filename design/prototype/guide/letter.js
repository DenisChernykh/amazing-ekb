import {el,btn,icon,copy} from '../assets/core.js';
import {details,artwork,compose} from './postcard.js';

// The editing tab may be a local prototype. Only public place and post IDs
// should travel to another device. The public catalogue has no paragraph text.
function recipient(guest){
 const url=new URL(guest);
 if(url.protocol==='https:'&&!['127.0.0.1','localhost','[::1]'].includes(url.hostname))return url.href;
 const live=new URL('https://denischernykh.github.io/amazing-ekb/guide/');
 live.hash=url.hash.replace(/(telegram-\d+)\.\d+/g,'$1');
 return live.href;
}

function telegramDraft(link,text,data,closing){
 const encode=message=>'https://t.me/share/url?'+new URLSearchParams({url:link,text:message}).toString().replace(/\+/g,'%20');
 const full=encode(text);
 // Do not truncate a signature or cut a percent-encoded character mid-URL.
 if(full.length<=1900)return full;
 return encode([data.ask,...data.items.map(item=>item.label),'',closing].join('\n'));
}

function shareable(blob,text){
 if(typeof navigator.share!=='function'||typeof navigator.canShare!=='function')return null;
 try{
  const files=[new File([blob],'Amazing-EKB.png',{type:'image/png'})];
  const payload={files,text};
  return navigator.canShare({files})&&navigator.canShare(payload)?payload:null;
 }catch{return null}
}

const actionLabel=(symbol,title,note)=>`<span>${icon(symbol,18)}${title}</span><small>${note}</small>`;

export function delivery(sheet,guest){
 const link=recipient(guest);
 const page=el('.sheet-page',sheet),foot=el('.sheet-foot',sheet),data=details(guest);
 const body=el('#share-text',page).value.slice(0,-guest.length).trimEnd();
 const intro=body.slice(0,body.lastIndexOf('\n')).trimEnd();
 const tabs=document.createElement('div');
 tabs.className='delivery-tabs';
 tabs.setAttribute('role','group');
 tabs.setAttribute('aria-label','Формат приглашения');
 tabs.innerHTML=btn('as-print',icon('Image',18)+'Открытка','','aria-pressed="true"')+
  btn('as-message',icon('MessageCircle',18)+'Сообщение','','aria-pressed="false"');
 page.before(tabs);
 page.insertAdjacentHTML('beforebegin','<p class="proof-note">'+icon('ArrowLeftRight',17)+'Сдвигай открытку, чтобы прочитать</p>');
 const focusButton=el('[data-act=close-layer]',sheet);
 focusButton.insertAdjacentHTML('beforebegin',btn('enlarge',icon('ZoomIn',22),'mini','aria-label="Увеличить открытку" aria-expanded="false" disabled'));
 page.innerHTML=`<div class="paper-art"><div class="art-frame">
 <canvas width="1080" height="1350" role="img" hidden></canvas><p role="status">Собираем открытку…</p>
 </div></div>
 <div class="delivery-text" hidden><label class="sheet-label">Текст для чата<textarea id="share-text" readonly rows="8"></textarea></label></div>
 <label class="sign-card">${icon('PencilLine',19)}<input id="sign" aria-label="Своя фраза на открытке и в сообщении" type="text" autocomplete="off" maxlength="56" placeholder="Добавить свою фразу" enterkeyhint="done">
 ${btn('unsign',icon('X',17),'mini','aria-label="Убрать свою фразу" hidden')}</label>
 <p class="art-caption"></p>
 <div class="letter-link" hidden><p>В ссылке только места и обзоры.</p>${btn('copy-url',icon('Link',17)+'Только ссылка','paper-link')}</div>
 <span id="copy-result" role="status"></span>`;
 foot.innerHTML=`
  <a class="primary to-telegram" target="_blank" rel="noopener noreferrer" data-native>${actionLabel('Send','В Telegram','Текст и ссылка')}</a>
  ${btn('share-card',actionLabel('Share','Поделиться','Открытка и ссылка'),'secondary','hidden disabled')}
  <a class="secondary art-save" aria-disabled="true" download="Amazing-EKB.png">${actionLabel('ArrowDown','Сохранить','Открытка PNG')}</a>
  ${btn('copy-plain',actionLabel('Copy','Скопировать','Текст и ссылка'),'secondary','hidden')}`;
 const find=s=>el(s,sheet),act=n=>find('[data-act="'+n+'"]');
 const paper=find('.paper-art'),canvas=find('canvas'),hint=find('.art-frame p'),save=find('.art-save');
 const sign=find('#sign'),field=find('#share-text'),status=find('#copy-result');
 const message=act('as-message'),print=act('as-print'),simple=act('copy-plain');
 const zoom=act('enlarge');
 const caption=find('.art-caption');
 const telegram=find('.to-telegram'),share=act('share-card');
 let payload=null,sending=false,url='',revision=0,timer,assets;
 const current=rev=>rev===revision&&sheet.open&&canvas.isConnected;
 function showActions(){
  share.hidden=paper.hidden||!payload;
  share.disabled=sending||!payload||!url;
  save.hidden=paper.hidden;
  // On phones with file sharing, keep the original PNG download in the header.
  if(payload&&!save.classList.contains('mini')){
   save.className='mini art-save';
   save.innerHTML=icon('ArrowDown',21);
   save.title='Сохранить открытку PNG';
   save.setAttribute('aria-label',save.title);
   zoom.before(save);
  }else if(!payload&&save.classList.contains('mini')){
   save.className='secondary art-save';
   save.innerHTML=actionLabel('ArrowDown','Сохранить','Открытка PNG');
   save.removeAttribute('aria-label');save.removeAttribute('title');simple.before(save);
  }
 }
 function feedback(text){
  status.textContent=text;
  if(text)status.scrollIntoView({block:'nearest',behavior:'instant'});
 }
 // Capture the File before the tap. iOS needs share() in the user gesture itself.
 share.onclick=async()=>{
  if(!payload||sending||paper.hidden||!url||!sheet.open)return;
  const rev=revision;
  sending=share.disabled=true;
  status.textContent='';
  try{
   await navigator.share(payload);
  }catch(error){
   if(!current(rev)||error?.name==='AbortError')return;
   payload=null;
   feedback('Не удалось открыть меню. Сохрани открытку или отправь текст со ссылкой в Telegram.');
  }finally{
   sending=false;
   if(sheet.open&&canvas.isConnected)showActions();
  }
 };
 function expand(open){
  sheet.classList.toggle('proof',open);
  zoom.setAttribute('aria-expanded',String(open));
  zoom.setAttribute('aria-label',open?'Уменьшить открытку':'Увеличить открытку');
  zoom.innerHTML=icon(open?'ZoomOut':'ZoomIn',21);
  if(open){
   page.tabIndex=0;
   page.setAttribute('role','region');
   page.setAttribute('aria-label','Увеличенная открытка');
   page.focus({preventScroll:true});
  }else{
   page.removeAttribute('tabindex');
   page.removeAttribute('role');
   page.removeAttribute('aria-label');
   zoom.focus({preventScroll:true});
  }
  page.scrollTo(0,0);
 }
 const toggle=()=>expand(!sheet.classList.contains('proof'));
 zoom.onclick=toggle;
 canvas.onclick=toggle;
 el('.paper-form',sheet).onkeydown=e=>{
  if(e.key==='Escape'&&sheet.classList.contains('proof')){e.preventDefault();expand(false)}
 };
 const revoke=()=>{if(url)URL.revokeObjectURL(url);url=''};
 function free(){++revision;clearTimeout(timer);revoke()}
 sheet.addEventListener('close',()=>{free();payload=null;telegram.removeAttribute('href')},{once:true});
 async function render(rev){
  if(!current(rev))return;
  try{
   const atlas=await (assets??=artwork(data));
   if(!current(rev))return;
   const blob=await compose(canvas,data,atlas,sign.value.trim());
   if(!current(rev))return;
   url=URL.createObjectURL(blob);
   payload=shareable(blob,(sign.value.trim()||data.ask)+'\n'+link);
   showActions();
   save.href=url;save.removeAttribute('aria-disabled');
   hint.hidden=true;canvas.hidden=false;paper.dataset.ready='true';
   zoom.disabled=false;
   caption.textContent=canvas.dataset.short==='true'?'На открытке цитата сокращена. Полный текст есть в сообщении.':'';
  }catch{
   if(!current(rev))return;
   assets=payload=null;showActions();save.hidden=true;
   hint.hidden=false;canvas.hidden=true;
   hint.textContent='Не удалось собрать открытку. Текст и ссылка готовы для Telegram.';
  }finally{if(current(rev))paper.removeAttribute('aria-busy')}
 }
 function update(delay=0){
  free();
  const rev=revision;
  status.textContent='';
  const closing=sign.value.trim()||data.question;
  const text=intro+'\n\n'+closing;
  telegram.href=telegramDraft(link,text,data,closing);
  field.value=text+'\n\n'+link;
  share.disabled=true;
  zoom.disabled=true;
  act('unsign').hidden=!sign.value;
  paper.setAttribute('aria-busy','true');delete paper.dataset.ready;
  save.removeAttribute('href');save.setAttribute('aria-disabled','true');
  if(!paper.hidden)timer=setTimeout(()=>render(rev),delay);
 }
 function activate(on){
  print.setAttribute('aria-pressed',String(on));message.setAttribute('aria-pressed',String(!on));
  paper.hidden=caption.hidden=zoom.hidden=!on;
  showActions();
  find('.letter-link').hidden=find('.delivery-text').hidden=simple.hidden=on;
  page.scrollTop=0;
  status.textContent='';
  if(on&&!url)update();
 }
 sign.oninput=()=>update(135);
 sign.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();sign.blur();update()}};
 act('unsign').onclick=()=>{sign.value='';update();sign.focus()};
 message.onclick=()=>activate(false);print.onclick=()=>activate(true);
 simple.onclick=async()=>{
  const ok=await copy(field.value);
  if(!field.isConnected)return;
  if(!ok){field.focus();field.select()}
  feedback(ok?'Текст и ссылка скопированы':'Текст выделен. Скопируй его вручную.');
 };
 // A failed clipboard request must let users select exactly the requested link.
 act('copy-url').onclick=async e=>{
  e.stopPropagation();
  const ok=await copy(link);
  if(!field.isConnected)return;
  feedback(ok?'Ссылка скопирована':'Скопируй выделенную ссылку вручную.');
  if(!ok){
   let fallback=find('#manual-url');
   if(!fallback){
    fallback=document.createElement('input');fallback.id='manual-url';fallback.readOnly=true;
    fallback.setAttribute('aria-label','Ссылка на приглашение');
    find('.letter-link').append(fallback);
   }
   fallback.value=link;fallback.focus();fallback.select();
  }
 };
 update();
}
