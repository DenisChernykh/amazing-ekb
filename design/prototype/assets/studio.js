import {sizes} from './frames.js';
import {el,els,url,icon,esc,btn,label,two,gestures} from './core.js';

const nav=[['research','Исследование'],['references','Референсы'],['editions','Пять гидов'],['design-system','Дизайн-система'],['gallery','Экраны'],['verification','Проверка']];
const main=el('#main'),dialog=el('#viewer');
export const at=(path,text,cls='',attrs='')=>`<a class="${cls}" href="${url(path)}" ${attrs}>${text}</a>`;
export const more=(path,text,cls='')=>at(path,esc(text)+' '+icon('ArrowUpRight',20),'doc-link '+cls);
export const section=(index,title,desc='')=>`<div class="sect"><span>${esc(index)}</span><div><h2>${title}</h2>${desc?'<p>'+desc+'</p>':''}</div></div>`;
export const head=(index,title,desc='')=>`<div class="d-lead"><span class="slug">${esc(index)}</span><h1>${title}</h1>${desc?'<p>'+desc+'</p>':''}</div>`;
export const picture=(src,txt,attr='')=>{
 const dims=sizes[src];
 const size=dims?`width="${dims[0]}" height="${dims[1]}"`:'';
 return `<img src="${url(src)}" alt="${esc(txt)}" ${size} loading="lazy" decoding="async" ${attr}>`;
};
export const toggle=(key,options,value,cls='',aria='Режим')=>`<div class="toggle ${cls}" role="group" aria-label="${esc(aria)}">${options.map(([v,t])=>btn(key,t,'',`data-val="${esc(v)}" aria-pressed="${String(value)===String(v)}"`)).join('')}</div>`;
export function mast(active){
 const entries=nav.map(([k,v])=>at(k+'/',v,'',active===k?'aria-current="page"':'')).join('');
 el('#masthead').innerHTML=`${at('','amazing ekb','d-logo',label('Обзор проекта'))}
  <nav aria-label="Материалы">${entries}</nav>${active?at('editions/?step=invite','Приглашения '+icon('ArrowUpRight',18),'d-cta'):at('#start','С чего начать '+icon('ArrowDown',18),'d-cta')}
  ${btn('d-menu',icon('Menu'),'d-menu',label('Меню')+' aria-controls="mobileMenu" aria-expanded="false"')}
  <nav id="mobileMenu" hidden aria-label="Мобильное меню">${at('','Обзор проекта')}${entries}</nav>`;
 el('#footer').innerHTML=`<div>${at('','amazing ekb','d-logo')}<p>Екатеринбург · Декабрь 2026</p></div><nav aria-label="Все материалы">${entries}${at('final/','Первый журнал '+icon('ArrowUpRight',18))}</nav>${btn('d-up',icon('ArrowUp',20),'d-menu',label('К началу'))}`;
 const menu=el('#mobileMenu'),button=el('[data-act=d-menu]');
 function display(show){
   menu.hidden=!show;button.setAttribute('aria-expanded',show);button.innerHTML=icon(show?'X':'Menu');
 }
 button.onclick=()=>display(menu.hidden);
 document.addEventListener('click',e=>{if(!menu.hidden&&!button.contains(e.target))display(false)});
 document.addEventListener('keydown',e=>{if(!menu.hidden&&e.key==='Escape'){display(false);button.focus()}});
 el('[data-act=d-up]').onclick=()=>{window.scrollTo(0,0);el('.d-logo').focus()};
}
export function mount(active,html){
 mast(active);main.innerHTML=html;
 if(['verification','design-system','gallery'].includes(active)){
  const see=active==='verification'?['editions/report.html','Проверки пяти гидов']:active==='gallery'?['editions/','Все экраны пяти гидов']:['editions/report.html#styles','Пять визуальных систем'];
  el('.d-lead',main)?.insertAdjacentHTML('beforeend','<div class="d-actions">'+more(...see)+'</div>');
 }
 if(location.hash)requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView());
}
export function fail(e){
 console.error(e);
 main.innerHTML=`<div class="boot"><h1>Не удалось загрузить материалы</h1><p>Проверь, запущен ли локальный сервер.</p>${btn('again','Попробовать ещё раз')}</div>`;
 el('[data-act=again]').onclick=()=>location.reload();
}
let index=0,items=[],opener;
export function view(group,n=0){
 if(!group.length)return;
 if(!dialog.open)opener=document.activeElement;
 items=group;index=(n+group.length)%group.length;
 const item=items[index];
 dialog.innerHTML=`<div class="v-head"><span class="v-controls">${btn('prev',icon('ChevronLeft'),'d-menu',label('Назад'))}<small>${two(index+1)} / ${two(items.length)}</small>${btn('next',icon('ChevronRight'),'d-menu',label('Дальше'))}</span>
 <h2 id="viewer-title">${esc(item.title)}</h2><div>${item.link?more(item.link,'Открыть','v-link'):''}${btn('size',icon('ZoomIn'),'d-menu',label('Изменить масштаб'))}${btn('close',icon('X'),'d-menu',label('Закрыть'))}</div></div>
 <div class="v-image ${item.gray?'mono':''}"><img src="${url(item.src)}" alt="${esc(item.title)}"></div>`;
 if(!dialog.open)dialog.showModal();
 el('[data-act=close]',dialog).focus({preventScroll:true});
}
if(dialog){
 const skip=d=>view(items,index+d);
 const exit=()=>{dialog.close();dialog.replaceChildren();opener?.focus?.({preventScroll:true})};
 function resize(){const big=el('.v-image').classList.toggle('actual');el('[data-act=size]').innerHTML=icon(big?'ZoomOut':'ZoomIn')}
 dialog.onclick=e=>{
  const action=e.target.closest('button')?.dataset.act;
  if(action==='close'||e.target.classList.contains('v-image'))exit();
  if(action==='prev'||action==='next')skip(action==='prev'?-1:1);
  if(action==='size'||e.target.matches('.v-image img'))resize();
 };
 dialog.oncancel=e=>{e.preventDefault();exit()};
 dialog.onkeydown=e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();skip(e.key==='ArrowLeft'?-1:1)}};
 gestures(dialog,d=>{if(!el('.v-image.actual'))skip(d)});
}
