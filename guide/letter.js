import {el,btn,icon,copy} from '../assets/core.js';
import {details,artwork,compose} from './postcard.js';

export function delivery(sheet,guest){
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
 <p class="art-caption">PNG · 1080 × 1350 · Без заметок и ссылок</p>
 <div class="letter-link" hidden><p>Друг сможет выбрать место по ссылке. Личная подпись останется в тексте и на открытке.</p>${btn('copy-url',icon('Link',17)+'Ссылка','paper-link')}</div>
 <span id="copy-result" role="status"></span>`;
 foot.innerHTML=`<a class="primary art-save" aria-disabled="true" download="Amazing-EKB.png">Сохранить открытку ${icon('ArrowDown',19)}</a>${btn('copy-plain',icon('Copy',17)+'Скопировать текст','primary','hidden')}`;
 const find=s=>el(s,sheet),act=n=>find('[data-act="'+n+'"]');
 const paper=find('.paper-art'),canvas=find('canvas'),hint=find('.art-frame p'),save=find('.art-save');
 const sign=find('#sign'),field=find('#share-text'),status=find('#copy-result');
 const message=act('as-message'),print=act('as-print'),simple=act('copy-plain');
 const zoom=act('enlarge');
 const caption=find('.art-caption');
 const fullSize=caption.textContent;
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
 let url='',revision=0,timer,assets;
 const revoke=()=>{if(url)URL.revokeObjectURL(url);url=''};
 function free(){++revision;clearTimeout(timer);revoke()}
 sheet.addEventListener('close',free,{once:true});
 const current=rev=>rev===revision&&sheet.open&&canvas.isConnected;
 async function render(rev){
  if(!current(rev))return;
  try{
   const atlas=await (assets??=artwork(data));
   if(!current(rev))return;
   const blob=await compose(canvas,data,atlas,sign.value.trim());
   if(!current(rev))return;
   url=URL.createObjectURL(blob);
   save.href=url;save.removeAttribute('aria-disabled');
   hint.hidden=true;canvas.hidden=false;paper.dataset.ready='true';
   zoom.disabled=false;
   caption.textContent=canvas.dataset.short==='true'?'В PNG цитата сокращена. Полный текст есть в сообщении.':fullSize;
  }catch{
   if(!current(rev))return;
   assets=null;
   hint.hidden=false;canvas.hidden=true;
   hint.textContent='Не удалось собрать открытку. Можно скопировать сообщение или попробовать ещё раз.';
  }finally{if(current(rev))paper.removeAttribute('aria-busy')}
 }
 function update(delay=0){
  free();
  const rev=revision;
  status.textContent='';
  field.value=intro+'\n\n'+(sign.value.trim()||data.question);
  act('unsign').hidden=!sign.value;
  paper.setAttribute('aria-busy','true');delete paper.dataset.ready;
  save.removeAttribute('href');save.setAttribute('aria-disabled','true');
  if(!paper.hidden)timer=setTimeout(()=>render(rev),delay);
 }
 function activate(on){
  print.setAttribute('aria-pressed',String(on));message.setAttribute('aria-pressed',String(!on));
  paper.hidden=save.hidden=caption.hidden=zoom.hidden=!on;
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
  status.textContent=ok?'Текст скопирован':'Текст выделен. Скопируй его вручную.';
 };
 // A failed clipboard request must let users select exactly the requested link.
 act('copy-url').onclick=async e=>{
  e.stopPropagation();
  const ok=await copy(guest);
  if(!field.isConnected)return;
  status.textContent=ok?'Ссылка скопирована':'Выдели ссылку и скопируй её вручную.';
  if(!ok){
   let fallback=find('#manual-url');
   if(!fallback){
    fallback=document.createElement('input');fallback.id='manual-url';fallback.readOnly=true;
    fallback.setAttribute('aria-label','Ссылка на приглашение');
    find('.letter-link').append(fallback);
   }
   fallback.value=guest;fallback.focus();fallback.select();
  }
 };
 update();
}
