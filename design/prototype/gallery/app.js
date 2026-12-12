import {el,els,json,icon,label,btn,two,esc,nums} from '../assets/core.js';
import {at,mount,head,more,toggle,picture,view,fail} from '../assets/studio.js';
const tabs=[['all','Все разделы'],['journal','Журнал'],['catalog','Поиск и каталог'],['reader','Места и обзоры'],['notebook','Мои места'],['friends','Встреча'],['trial','Макет карты'],['page','Страницы целиком']];
const modes=[['mix','Рядом'],['390','Телефон'],['1440','Десктоп']];
const params=new URLSearchParams(location.search);
let mode=modes.find(([v])=>v===params.get('w'))?.[0]||'mix';
let group=tabs.find(([v])=>v===params.get('part'))?.[0]||'all';
let all=[],slides=[];
const link=x=>'final/'+(x.example?'?example='+x.example+(x.show?'&show='+x.show:''):'')+'#'+x.path;
const shot=(x,w)=>{
 const title=x.title+' · '+w+' px';
 const src='screenshots/final/'+x.id+'-'+w+'.jpg';
 const i=slides.push({title,src,link:link(x)})-1;
 return btn('shot',picture(src,title)+'<span>'+icon('ZoomIn',20)+'</span>','shot w'+w,'data-i="'+i+'" '+label('Увеличить · '+title));
};
function caption(x){
 const extra=x.example==='diary'||x.example==='invite'?'Вымышленные записи':x.group==='trial'?'Тестовые точки':x.group==='page'?'Длинный снимок':'';
 return `<figcaption><div class="frame-name"><span class="d-code">${two(all.indexOf(x)+1)}</span><h3>${esc(x.title)}</h3></div>
 ${extra?'<span class="d-note">'+extra+'</span>':''}${more(link(x),x.example?'В примере':'В гиде')}</figcaption>`;
}
function render(){
 slides=[];
 const active=all.filter(x=>group==='all'||group===x.group);
 const parts=tabs.slice(1).filter(([k])=>group==='all'||k===group);
 const html=parts.map(([k,title])=>{
  const rows=active.filter(x=>x.group===k);
  return `<section id="set-${k}"><h2>${title}<sup>${two(rows.length)}</sup></h2>
  <div class="frames">${rows.map(x=>`<figure id="${x.id}">${caption(x)}<div class="pair">${mode==='mix'?shot(x,390)+shot(x,1440):shot(x,Number(mode))}</div></figure>`).join('')}</div></section>`;
 }).join('');
 const sets=el('#sets');
 sets.className='mode-'+mode;
 sets.innerHTML=html;
 el('#amount').textContent=active.length+' из '+all.length;
 els('[data-act=mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.val===mode));
}
function sync(){
 const changes=new URLSearchParams();
 if(mode!=='mix')changes.set('w',mode);
 if(group!=='all')changes.set('part',group);
 history.replaceState(null,'',location.pathname+(changes.size?'?'+changes:''));
 render();
}
async function start(){
 all=await json('gallery/items.json');
 const match=all.find(x=>x.id===location.hash.slice(1));
 if(match&&group!=='all')group=match.group;
 mount('gallery',head('Первая сборка · Галерея','Экраны <em>журнала</em>',`${nums(all.length,'состояние','состояния','состояний')} в двух размерах. Увеличь любой кадр или открой тот же экран в работающем журнале.`)+
 `<div class="d-toolbar" id="bar">${toggle('mode',modes,mode,'','Сравнить размеры')}<div class="choose-frames"><span id="amount" aria-live="polite"></span><label><select id="set" aria-label="Раздел">${tabs.map(([v,t])=>`<option value="${v}" ${v===group?'selected':''}>${t}</option>`).join('')}</select>${icon('ChevronDown',18)}</label></div></div>
 <div class="d-note explain"><p>Chromium · 390 × 844 и 1440 × 960. Листай увеличенные снимки стрелками или свайпом.</p><p>«В примере» открывает отдельную копию в памяти вкладки. Изменения исчезнут при перезагрузке. Твои записи останутся в обычном гиде.</p></div>
 <div id="sets"></div><p class="d-note">На длинных снимках браузер показывает закреплённую навигацию один раз. Поведение при прокрутке удобнее смотреть в самом гиде.</p>
 <div class="d-actions">${more('design-system/#states','Проверить состояния')}${more('verification/','Как проверяли экраны')}</div>`);
 render();
 el('#set').onchange=e=>{group=e.target.value;sync();el('#bar').scrollIntoView({block:'start'})};
 el('#main').onclick=e=>{
  const action=e.target.closest('button')?.dataset;
  if(action?.act==='mode'){
   const anchor=els('#sets figure').find(f=>f.getBoundingClientRect().bottom>110);
   const pin=el('#bar').getBoundingClientRect().top<=2&&anchor;
   mode=action.val;sync();
   if(pin)document.getElementById(anchor.id)?.scrollIntoView({block:'start'});
  }
  if(action?.act==='shot')view(slides,Number(action.i));
 };
}
start().catch(fail);
