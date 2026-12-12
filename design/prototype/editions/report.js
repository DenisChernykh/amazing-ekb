import {el,els,icon,esc,two} from '../assets/core.js';
import {address,scene} from './scene.mjs';
const trials=[
 ['remember','01','02','Помню слово «пихта»','Найди «Сандуны Урал» и проверь, какую процедуру описала Таня. Сколько раз пришлось вернуться назад?'],
 ['place','02','03','Мы нашли место','Посмотри фотографии и открой обзор. Можно ли понять, откуда взялся совет и когда он был написан?'],
 ['pen','03','04','Эту строчку хочется сохранить','Выдели понравившийся абзац и найди его в «Мои». Получилось вернуться к тому же месту в тексте?'],
 ['compose','04','05','Хочу позвать друзей','Поменяй цитату в первом варианте. Открой «Поделиться». Достаточно ли того, что увидит собеседник?'],
 ['invite','05','01','Мне прислали три варианта','Выбери Sky и подготовь ответ. Что помогло решиться? И ясно ли, кому и как передать выбор?']
];
const profiles={
 '01':{
  name:'Читать как журнал',font:'Playfair и Onest',colors:['#fffaf2','#251e19','#922014'],
  strength:'Танина интонация слышна уже на обложке. В выпуске короткий фрагмент ведёт в полный обзор. Из понравившихся абзацев можно собрать и передать свой номер до 12 страниц.',
  cost:'Каждый новый выпуск требует редакторского отбора. Проверь, легко ли сразу перейти к конкретному месту, когда читать некогда.',
  design:'Тёплая бумага, крупный курсив и узкая колонка для чтения. Фотография и цитата задают ритм разворота.'},
 '02':{
  name:'Сверить детали',font:'Onest',colors:['#faf8ef','#1233c3','#182966'],
  strength:'Выбери бассейн и сауну одновременно. Для каждого совпадения можно открыть исходный абзац, сравнить до трёх мест и позвать друзей прямо из строки сравнения.',
  cost:'Если Таня о чём-то не написала, гид этого не знает. Сопоставь условия с текстом перед поездкой.',
  design:'Кобальтовый указатель, линейки и короткие подписи. Выравнивание по колонкам помогает сверять признаки.'},
 '03':{
  name:'Сделать выбор вдвоём',font:'Onest',colors:['#0e1a17','#f9fcf7','#e1ff42'],
  strength:'Смешай до трёх тем, сравни варианты в парах или передай телефон спутнику. Каждый выбирает по очереди, после чего гид показывает совпадения.',
  cost:'На экране по одной идее. Заметь, легко ли вернуться на три шага назад и найти фотографию, которая понравилась первой.',
  design:'Тёмное поле даёт место большому кадру. Лайм отмечает главное действие, затемнение помогает читать текст поверх фотографии.'},
 '04':{
  name:'Вспомнить по фотографии',font:'Caveat, Playfair и Onest',colors:['#f1eaff','#211b31','#5032ac'],
  strength:'Введи «жёлтые кресла». Сохрани отдельный снимок, проверь его происхождение и приложи к приглашению именно тот ракурс, по которому ты узнал место.',
  cost:'Поиск использует ручные подписи и цвета. Без разметки он пропустит деталь. Не у каждой фотографии известна конкретная публикация.',
  design:'Сиреневый фон, белые поля и подписи от руки. Лента сохраняет пропорции фотографий, а текст помогает узнать место.'},
 '05':{
  name:'Договориться о встрече',font:'Oswald и Onest',colors:['#ffe88e','#2b0f34','#9f2515'],
  strength:'Выбери повод, цвет билета и до трёх вариантов времени по Екатеринбургу. Гость выбирает место и время, копирует ответ и может сохранить предварительную встречу в календарь.',
  cost:'Общего счётчика голосов нет. Ответ нужно отправить вручную, а окончательный выбор подтвердить в чате.',
  design:'Афишная типографика, тёплый жёлтый, перфорация и рисунок двух чашек. Важные детали остаются на билете.'}
};
const figure=v=>`<span class="index" data-id="${v.id}">${v.id}</span>`;
const out=(url,title,css='')=>`<a href="${esc(url)}" class="${css}">${esc(title)} ${icon('ArrowUpRight',17)}</a>`;
async function data(path){
 const result=await fetch(path);
 if(!result.ok)throw Error(path);
 return result.json();
}
function show(v,steps){
 const p=profiles[v.id],find=k=>steps.find(s=>s.id===k);
 const key=v.id==='05'?'third':v.id==='03'?'second':'focus';
 const choices=['focus','second','third'].map(k=>out(address(v,find(k)),scene(v,find(k)).label)).join('');
 for(const b of els('#choose-style button'))b.setAttribute('aria-pressed',String(b.dataset.version===v.id));
 el('#design-preview').innerHTML=`<article data-v="${v.id}" style="--bg:${p.colors[0]};--fg:${p.colors[1]};--high:${p.colors[2]}">
  <div class="prototype"><a href="${esc(address(v,find(key)))}"><img src="frames/${v.id}-${key}-390.jpg" width="390" height="844" alt="${esc(scene(v,find(key)).label)}"></a></div>
  <div class="style-copy"><span class="edition-label">${v.id} / ${v.name}</span><h3>${p.name}</h3>
   <p>${p.strength}</p><p>${p.cost}</p>
   <div class="marks">${p.colors.map(c=>`<span><i style="background:${c}"></i>${c}</span>`).join('')}<b>${p.font}</b></div>
   <p class="technique">${p.design}</p>
   <div class="try-links">${choices}</div>
   ${out(v.id+'/','Открыть гид','enter-book')}
  </div></article>`;
}
function proof(q){
 const num=n=>n.toLocaleString('ru-RU');
 const rows=q.browsers.map(b=>`<tr><th scope="row">${b.name}<small>${esc(b.release)}</small></th><td>${num(b.sizes.length)}</td><td>${num(b.views)}</td><td>${num(b.flows)}</td><td>${num(b.exports)}</td></tr>`).join('');
 el('#measures').innerHTML=`<table><caption>Повторная проверка пяти гидов</caption>
 <thead><tr><th scope="col">Движок</th><th scope="col">Размеры</th><th scope="col">Экраны</th><th scope="col">Проверки</th><th scope="col">PNG</th></tr></thead>
 <tbody>${rows}</tbody></table>
 <p class="caption">Экран здесь означает одну позицию в одном размере в одном гиде. В столбце «Проверки» посчитаны шаги в поиске, чтении обзоров, работе с приглашениями и личными данными. Общие шаги повторяются во всех пяти гидах, а три у каждого свои. Сохранённые PNG сверены с предпросмотром по SHA-256.</p>
 <p class="caption">В Chromium проверили ${num(q.audit.views)} состояний с помощью axe-core ${esc(q.audit.version)}. По выбранным правилам WCAG ошибок не найдено. Контраст на фотографиях стоит оценивать вручную. Геометрию самого сравнения проверили в ${num(q.comparison.layouts)} сочетаниях. Автоматические тесты не заменяют проверку с читателями.</p>`;
}
async function start(){
 const {versions,steps}=await data('./steps.json');
 el('#artwork').innerHTML=versions.map(v=>`<a href="../screenshots/invitations/${v.id}.png" download="Amazing-EKB-${v.id}.png" aria-label="Скачать PNG · ${v.name}">
 <img src="../screenshots/invitations/${v.id}.png" alt="${v.name}" width="1080" height="1350">
 <div>${figure(v)}<span>${v.short}</span>${icon('ArrowDown',19)}</div></a>`).join('');
 el('#prompts').innerHTML=trials.map(([step,a,b,title,body],i)=>`<a href="./?mode=pair&amp;step=${step}&amp;left=${a}&amp;right=${b}&amp;fit=1">
 <span class="point">${two(i+1)}</span><h3>${esc(title)}</h3><p>${esc(body)}</p><span class="paired">${[a,b].map(k=>figure(versions.find(v=>v.id===k))).join('')}${icon('ArrowUpRight',20)}</span></a>`).join('');
 el('#choose-style').innerHTML=versions.map(v=>`<button data-version="${v.id}">${figure(v)}${v.name}</button>`).join('');
 el('#choose-style').onclick=e=>{
  const v=versions.find(v=>v.id===e.target.closest('button')?.dataset.version);if(!v)return;
  show(v,steps);history.replaceState(null,'','?v='+v.id+'#styles');
 };
 show(versions.find(v=>v.id===new URLSearchParams(location.search).get('v'))||versions[0],steps);
 try{proof(await data('../verification/editions.json'))}
 catch{el('#measures').textContent='Для повторной проверки открой инструкцию внизу страницы.'}
 await document.fonts.ready;
 const target=['#cards','#styles','#trials','#tests'].includes(location.hash)&&el(location.hash);
 if(target)target.scrollIntoView({behavior:'instant'});
}
start().catch(e=>{console.error(e);el('#artwork').textContent='Проверь, запущен ли локальный сервер.'});
