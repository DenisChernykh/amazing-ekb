import {el,els,btn,two,icon,label,esc} from './assets/core.js';
import {at,mount,more,fail,picture,section,view} from './assets/studio.js';


const scenes=[
 ['home','Выпуск','Открыть журнал',''],
 ['remember','Поиск','Вспомнить по слову','search?q=пихта'],
 ['place','Место','Заглянуть в Сандуны','place/sanduny-ural'],
 ['lists','Блокнот','Изменить свой список','my/lists'],
 ['invite','Встреча','Выбрать место вместе','invite/engels,sky,gussi?refs=telegram-791']
];
const urlOf=([id,,,path])=>'final/'+(id==='lists'?'?example=diary':'')+(path?'#'+path:'');
const shots=scene=>[1440,390].map(w=>({title:scenes[scene][1]+' · '+w+' px',src:'screenshots/final/'+scenes[scene][0]+'-'+w+'.jpg',link:urlOf(scenes[scene])}));
const guides=[
 ['guide/review.html','Новый авторский гид','От выбора места до своей открытки. Телефон и компьютер рядом в 65 примерах.'],
 ['editions/report.html','Как сравнивать гиды','Общие возможности, различия и результаты проверок пяти версий.'],
 ['research/','Как изменился гид','Путь к месту, состав архива, 22 продукта и 12 ситуаций выбора.'],
 ['references/','Визуальные ориентиры','Городская фотография, печатные издания и кириллица. Десять разборов и пять набросков.'],
 ['concepts/','Ранние эскизы','Пять коротких прототипов. Из них выросли самостоятельные гиды.'],
 ['design-system/','Дизайн-система журнала','Шрифты, сетки, живые компоненты и состояния первой сборки.'],
 ['gallery/','Экраны журнала','Телефон и компьютер в 50 состояниях. Списки и отложенные обзоры можно попробовать на примерах.'],
 ['verification/','Проверки первой сборки','Снимки до и после, результаты Playwright и ограничения первого журнала.']
];
let n=0;
async function start(){
const result=await fetch('./editions/steps.json');
if(!result.ok)throw Error('Каталог версий');
const {versions}=await result.json();
mount('',`<section id="five" aria-label="Пять самостоятельных версий">
 <div class="issue-lead">
 <div class="intro">
  <span class="d-code">Amazing EKB · Пять версий гида</span>
  <h1>Екатеринбург <em>глазами Тани</em></h1>
 </div>
 <div class="invitation-lead">
  <p>В каждом гиде 58 мест и 244 публикации Тани Стрельчук. Выбери место, сохрани цитату и позови друзей.</p>
  <div class="launches">${at('editions/','Сравнить пять гидов '+icon('ArrowUpRight',20),'launch')+more('guide/','Новый авторский гид')+more('editions/?step=invite','Приглашения')}</div>
 </div>
 </div>
 <div class="shelf">${versions.map(v=>at('editions/'+v.id+'/',`<div class="concept-name"><span>${v.id}</span>${esc(v.name)}${icon('ArrowUpRight',19)}</div>
  <div class="top-shot">${picture('editions/frames/'+v.id+'-home-390.jpg','','width="390" height="844"')}</div>
  <p>${esc(v.body)}</p>`,'visit',label('Открыть гид · '+v.name))).join('')}</div>
 </section>
 <section id="start" class="runs">${section('С чего начать','Из обзора <em>на встречу</em>','Сравни пять вариантов на одном примере. В режиме «Рядом» можно проверить одну и ту же задачу в любых двух гидах.')}
 <div class="walk">${[
 ['editions/?step=remember','Вспомнить по слову','Открой результаты по слову «пихта». Посмотри, как каждый гид находит баню и фразу из обзора.'],
 ['editions/?step=phrase','Подобрать цитату','К приглашению можно приложить тот самый абзац. Попробуй найти деталь, по которой было бы легко выбрать место.'],
 ['editions/?step=invite&mode=pair&left=01&right=05&fit=1','Выбрать вместе','Открой два приглашения глазами гостя. Выбери место и составь ответ. Отправлять ничего не нужно.']
 ].map(([p,t,d],i)=>at(p,`<span>${two(i+1)} ${icon('ArrowUpRight',22)}</span><h3>${t}</h3><p>${d}</p>`)).join('')}</div>
 </section>
 <section class="opening" id="journal" aria-label="Первая сборка журнала"><div class="intro">
 <span class="d-code">История проекта · Первая сборка</span>
 <h2>Городской <em>журнал</em></h2>
 <p>Журнал стал первым полным прототипом. Здесь можно посмотреть, с чего он начинался. В обновлённом журнале появились выпуски и редактор своего номера.</p>
 <div class="launches">${more('final/','Первая сборка')+at('editions/01/','Новый журнал '+icon('ArrowUpRight',18),'launch')}</div>
 </div><div class="showcase">
 <div id="preview"></div><div class="captions">
 <div class="scene-list" role="group" aria-label="Экраны журнала">${scenes.map(([s,t],i)=>btn('sample',t,'',`data-n="${i}" aria-pressed="${!i}"`)).join('')}</div>
 <span id="counter" aria-live="polite"></span></div></div></section>
 <section id="material">${section('Содержание','От исследования <em>до разработки</em>')}
 <div class="index">${guides.map(([path,name,summary],i)=>at(path,`<span class="d-code">${two(i+1)}</span><h3>${name}</h3><p>${summary}</p>${icon('ArrowUpRight',24)}`)).join('')}</div>
 <div class="d-actions">${more('research/#build','План внедрения')+more('README.md','Запуск и файлы')}</div></section>
 <p class="d-note footnote">Локальная версия на данных каталога от 23 октября 2026 года. Время публикации и актуальность условий могут различаться. Личные записи сохраняются в этом браузере. Карта с вымышленными точками вынесена в отдельную демонстрацию.</p>`);
render();
}
function render(){
 const scene=scenes[n],items=shots(n);
 el('#preview').className='frame scene-'+scene[0];
 el('#preview').innerHTML=items.map(({title,src},i)=>btn('zoom',picture(src,title,'fetchpriority="high"'),'panel p'+i,`data-n="${i}" ${label('Увеличить · '+title)}`)).join('')+
 (n?at(urlOf(scene),esc(scene[2])+icon('ArrowUpRight',18),'open-frame'):btn('zoom',icon('ZoomIn',18)+' Увеличить снимки','open-frame','data-n="0"'));
 els('[data-act=sample]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.n)===n));
 el('#counter').textContent=two(n+1)+' / 05';
}
el('#main').addEventListener('click',e=>{
 const d=e.target.closest('button')?.dataset;
 if(d?.act==='sample'){n=Number(d.n);render()}
 if(d?.act==='zoom')view(shots(n),Number(d.n));
});
start().catch(fail);
