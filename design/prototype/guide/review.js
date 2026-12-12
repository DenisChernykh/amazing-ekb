import {el,els,esc,icon,btn,label,two,copy} from '../assets/core.js';
import {groups,library,getLink,captures} from './states.mjs';
const modes=[['pair','Рядом','PanelsTopLeft'],['phone','Телефон','Smartphone'],['wide','Компьютер','Monitor']];
const stage=el('#stage'),toc=el('#state-list');
const mode=new URL(location.href).searchParams.get('mode');
let layout=modes.some(([id])=>id===mode)?mode:innerWidth>=1070?'pair':innerWidth<800?'phone':'wide';
let states=[],index=0;
const number=id=>states.findIndex(s=>s.id===id);
function init(){
 for(const ink of els('.inks button')){
  const hex=el('code',ink);
  ink.insertAdjacentHTML('beforeend',icon('Copy',16));
  ink.onclick=async()=>{
   const copied=await copy(hex.textContent);
   if(!copied){
    const selection=window.getSelection();
    selection.selectAllChildren(hex);
   }
   el('#ink-feedback').textContent=copied?'Скопирован цвет '+hex.textContent:'Код '+hex.textContent+' выделен. Скопируйте его вручную.';
  };
 }
 el('#amount').textContent=states.length;
 toc.innerHTML=groups.map(([title,ids])=>`<details><summary>${esc(title)}${icon('ChevronDown',16)}</summary>${ids.map(id=>{
  const i=number(id);
  return `<a href="#${id}" data-i="${i}"><span>${two(i+1)}</span>${esc(states[i].title)}</a>`;
 }).join('')}</details>`).join('');
 const jump=groups.map(([title,ids])=>`<optgroup label="${esc(title)}">${ids.map(id=>`<option value="${id}">${two(number(id)+1)}  ·  ${esc(states[number(id)].title)}</option>`).join('')}</optgroup>`).join('');
 el('#nav').innerHTML=btn('prev',icon('ChevronLeft',21),'',label('Предыдущий экран'))+`<label class="jump"><select id="goto" aria-label="Выбрать экран">${jump}</select>${icon('ChevronDown',16)}</label>`+btn('next',icon('ChevronRight',21),'',label('Следующий экран'));
 el('#modes').innerHTML=modes.map(([id,title,name])=>btn(id,icon(name,18)+'<span>'+esc(title)+'</span>','',label(title))).join('');
 el('#goto').onchange=e=>select(number(e.target.value));
 el('.toolbar').onclick=e=>{
  const button=e.target.closest('[data-act]');if(!button)return;
  const key=button.dataset.act;
  if(key==='prev'||key==='next'){select(index+(key==='next'?1:-1));return}
  if(key==='again'){paint();return}
  if(layout!==key){
   layout=key;
   const url=new URL(location.href);url.searchParams.set('mode',key);
   history.replaceState(null,'',url);paint();
  }
 };
 toc.onclick=e=>{
  const item=e.target.closest('[data-i]');if(!item)return;
  e.preventDefault();select(Number(item.dataset.i));
 };
}
function select(i){
 index=(i+states.length)%states.length;
 const state=states[index];
 if(location.hash!=='#'+state.id)history.replaceState(null,'','#'+state.id);
 paint();
}
function fit(){
 const room=el('#surfaces');
 if(!room)return;
 const phones=layout==='phone',pair=layout==='pair';
 const maxH=Math.max(400,Math.min(960,innerHeight-(innerWidth<770?219:235)));
 const maxW=room.clientWidth;
 const stack=pair&&innerWidth<=760;
 const h=phones?Math.min(844,maxH,maxW*844/390):Math.min(maxH,(maxW-(pair?24:0))/(1.5+(pair?390/844:0)));
 for(const box of els('.viewport',room)){
  const frame=el('iframe',box);
  const scale=stack?Math.min(1,maxW/Number(frame.width),maxH/Number(frame.height)):Math.min(1,h/Number(frame.height));
  box.style.width=Math.floor(Number(frame.width)*scale)+'px';
  box.style.height=Math.floor(Number(frame.height)*scale)+'px';
  frame.style.transform=`scale(${scale})`;
 }
}
function paint(){
 const state=states[index];
 document.title=state.title+' · Экраны Amazing EKB';
 for(const a of els('a[data-i]',toc)){
  if(Number(a.dataset.i)===index){
   a.setAttribute('aria-current','page');
   const section=a.closest('details');section.open=true;
   const rect=a.getBoundingClientRect(),list=toc.getBoundingClientRect();
   if(rect.bottom>list.bottom||rect.top<list.top)toc.scrollTop+=rect.top-list.top-50;
  }else a.removeAttribute('aria-current');
 }
 el('#goto').value=state.id;
 for(const button of els('#modes button'))button.setAttribute('aria-pressed',String(layout===button.dataset.act));
 const src=getLink(state),href=getLink(state,false);
 const devices=layout==='pair'?['wide','phone']:[layout];
 if(!el('#actions .standalone'))el('#actions').innerHTML=btn('again',icon('RotateCcw',18),'',label('Вернуть начальный экран'))+
  `<a href="${esc(href)}" class="standalone" target="_blank" rel="noopener noreferrer">Открыть экран ${icon('ArrowUpRight',17)}</a>`;
 el('#actions .standalone').href=href;
 stage.innerHTML=`<div id="surfaces">${devices.map(v=>{
  const [w,h,what]=v==='phone'?[390,844,'Телефон']:[1440,960,'Компьютер'];
  const photo=captures.includes(state.id)?`<a href="../screenshots/guide/${state.id}-${w}.jpg" target="_blank" rel="noopener noreferrer" aria-label="Снимок · ${what}">Снимок ${icon('ArrowUpRight',14)}</a>`:'';
  return `<figure><figcaption><span>${what} · ${w} × ${h}</span>${photo}</figcaption>
   <div class="viewport"><iframe width="${w}" height="${h}" title="${esc(state.title)} · ${what}" src="${esc(src)}"></iframe></div></figure>`;
 }).join('')}</div>`;
 fit();
}
function change(){
 const i=number(location.hash.slice(1));
 if(i<0)return;
 index=i;paint();
 if(el('#workbench').getBoundingClientRect().top<0)el('#workbench').scrollIntoView({block:'start'});
}
async function main(){
 const res=await fetch('../editions/steps.json');
 if(!res.ok)throw new Error('Каталог примеров');
 states=library((await res.json()).steps);
 init();index=Math.max(0,number(location.hash.slice(1)));paint();
 window.addEventListener('hashchange',change);
 el('.details').addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]');
  if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||number(a.hash.slice(1))<0)return;
  e.preventDefault();
  if(location.hash!==a.hash)history.pushState(null,'',a.hash);
  select(number(a.hash.slice(1)));
  el('#goto').focus({preventScroll:true});
  el('#workbench').scrollIntoView({block:'start'});
 });
 new ResizeObserver(fit).observe(stage);
 window.addEventListener('resize',fit);
 window.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||e.target.matches('select,input,summary')||el('#workbench').getBoundingClientRect().bottom<150)return;
  if(!['ArrowRight','ArrowLeft'].includes(e.key))return;
  e.preventDefault();select(index+(e.key==='ArrowRight'?1:-1));
 });
}
main().catch(()=>{stage.innerHTML='<p>Не удалось открыть примеры. <a href="./">Перейти в гид</a></p>'});
