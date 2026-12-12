import {verdict} from "./verdict.js";
import {btn,icon,esc,two,el,els,label,url} from '../assets/core.js';
import {at,head,section,mount,picture,more,toggle,view} from '../assets/studio.js';
import {directions} from './directions.js';
const titles={home:'Главная',list:'Выбор места',place:'Сандуны Урал'};
const params=new URLSearchParams(location.search);
let screen=titles[params.get('page')]?params.get('page'):'home',size=params.get('w')==='1440'?1440:390,gray=params.get('mono')==='1',current=Math.max(0,Math.min((Number(params.get('v'))||1)-1,4));
const linkFor=(d,i)=>'concepts/'+two(i+1)+'/'+(screen==='home'?'':'#'+(screen==='place'?'place/sanduny-ural':d.to));
const shots=()=>directions.map((d,i)=>({src:'screenshots/concepts/'+two(i+1)+'-'+screen+'-'+size+'.jpg',title:d.name+' · '+titles[screen]+' · '+size+' px',link:linkFor(d,i),gray}));
mount('concepts',`<div class="compare-title">${head('Этап 1 · Первые прототипы','Пять ранних <em>эскизов</em>')}<p>Здесь сохранены первые экраны. Все пять идей уже выросли в самостоятельные гиды.<br>${more('editions/','Сравнить полные версии')}</p></div>
 <div class="d-toolbar">${toggle('screen',Object.entries(titles),screen,'','Какой экран')}
 <div class="d-actions">${toggle('size',[[390,icon('Smartphone',17)+' Мобильный'],[1440,icon('Monitor',19)+' Десктоп']],size,'','Размер окна')}${btn('gray','<i></i> Ч/Б','achro','aria-pressed="'+gray+'" '+label('Чёрно-белый режим'))}</div></div>
 <div id="wall"></div>
 <div class="d-note minor">Снимки из Chromium, чистый профиль. Все места и связи с обзорами взяты из одного локального каталога. В каждой версии отдельное избранное.</div>
 <section id="live">${section('01 / 02','Попробовать <em>в действии</em>')}
 <div class="d-toolbar">${toggle('current',directions.map((d,i)=>[i,two(i+1)+'<span>'+d.name+'</span>']),current,'which','Концепция')}
 ${btn('reload',icon('RefreshCw',18)+' Сначала','d-action')}</div>
 <div id="trial"></div></section>
 <section id="verdict"><p class="d-note">Это разбор ранних эскизов. С тех пор появились пять полных гидов. ${more(`editions/`,`Сравнить их сейчас`)}</p>${verdict()}</section>`);
function wall(){
 el('#wall').className=size===390?'phones':'desks';
 el('#wall').innerHTML=directions.map((d,i)=>`<article><div class="wall-label"><span>${two(i+1)}</span><h2>${esc(d.name)}</h2></div>
  ${btn('zoom',picture(shots()[i].src,shots()[i].title)+'<span>'+icon('ZoomIn',19)+'</span>','snap',`data-i="${i}" ${label('Увеличить · '+d.name)}`)}
  <div class="wall-actions">${btn('try','Попробовать','d-action',`data-i="${i}"`)}
  ${at(linkFor(d,i),'Открыть '+icon('ArrowUpRight',17),'open-it',label('Открыть «'+d.name+'»'))}</div></article>`).join('');
}
const scale=()=>{const frame=el('#trial iframe');if(!frame)return;frame.style.transform='scale('+frame.parentElement.clientWidth/size+')'};
const observer=new ResizeObserver(scale);
function live(){
 const d=directions[current],dest=linkFor(d,current);
 el('#trial').className=size===390?'tall':'wide';
 el('#trial').innerHTML=`<div class="editorial"><span class="slug">${two(current+1)} / 05 · ${d.name}</span>
  <h3>${esc(d.headline)}</h3><p>${esc(d.copy)}</p><p class="d-note">${esc(d.visual)}</p>
  <div><strong>Что попробовать</strong><p>${esc(d.task)}</p></div>${more(dest,'Открыть отдельно')}</div>
  <div class="desk"><div class="canvas"><iframe title="${esc(d.name)}" src="${url(dest)}" width="${size}" height="${size===390?844:960}" loading="lazy"></iframe></div></div>`;
 observer.disconnect();observer.observe(el('.canvas'));scale();
}
function update(redraw){
 if(redraw){wall();live()}
 els('.toggle button').forEach(b=>b.setAttribute('aria-pressed',String({screen,size,current}[b.dataset.act])===b.dataset.val));
 el('[data-act=gray]').setAttribute('aria-pressed',gray);
 document.body.classList.toggle('achromatic',gray);
 history.replaceState(null,'','?'+new URLSearchParams({page:screen,w:size,v:current+1,mono:gray?1:0})+(location.hash||''));
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]');if(!b||b.closest('dialog'))return;
 const {act,val,i}=b.dataset;
 if(act==='zoom')return view(shots(),Number(i));
 if(act==='screen')screen=val;
 else if(act==='size')size=Number(val);
 else if(act==='gray')gray=!gray;
 else if(act==='try'||act==='current')current=Number(i??val);
 else if(act!=='reload')return;
 if(act==='try'||act==='current'||act==='reload')live();
 update(act==='screen'||act==='size');
 if(act==='try'){el('#live').scrollIntoView({block:'start'});el('[data-act=current][aria-pressed=true]').focus({preventScroll:true})}
});
wall();live();update(false);
