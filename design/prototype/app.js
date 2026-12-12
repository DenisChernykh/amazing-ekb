import {el,els,btn,two,icon,label,esc} from './assets/core.js';
import {at,mount,more,picture,section,view} from './assets/studio.js';
import {directions} from './concepts/directions.js';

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
 ['research/','Как изменился гид','Путь к месту в прежней и новой версиях, состав архива, 22 продукта и 12 ситуаций выбора.'],
 ['references/','Визуальные ориентиры','Городская фотография, печатные издания и кириллица. Десять разборов и пять набросков.'],
 ['concepts/#verdict','Почему журнал','Сильные стороны пяти вариантов, разбор по 16 критериям и решение после независимой оценки.'],
 ['design-system/','Дизайн-система','Типографика, сетки, живые компоненты, состояния и токены для переноса.'],
 ['gallery/','Галерея экранов','Телефон и десктоп в 50 состояниях. Списки и отложенные обзоры можно попробовать на примерах.'],
 ['verification/','Проверка и правки','Снимки до и после, результаты Playwright, замечания по доступности и ограничения прототипа.']
];
let n=0;
mount('',`<section class="opening" aria-label="Финальный прототип"><div class="intro">
 <span class="d-code">Amazing EKB · Городской гид</span>
 <h1>Екатеринбург <em>глазами Тани</em></h1>
 <p>Журнал по публикациям Тани Стрельчук. Найди место по одной детали из обзора, сохрани её и позови друзей.</p>
 <div class="launches">${at('final/','Открыть журнал '+icon('ArrowUpRight'),'launch')+more('concepts/','Сравнить пять концепций')}</div>
 </div><div class="showcase">
 <div id="preview"></div><div class="captions">
 <div class="scene-list" role="group" aria-label="Экраны журнала">${scenes.map(([s,t],i)=>btn('sample',t,'',`data-n="${i}" aria-pressed="${!i}"`)).join('')}</div>
 <span id="counter" aria-live="polite"></span></div></div></section>
 <section id="five"><div class="heading"><h2>Пять <em>концепций</em></h2>${more('concepts/#live','Сравнить в действии')}</div>
 <div class="shelf">${directions.map((d,i)=>at('concepts/'+two(i+1)+'/',`<div class="concept-name"><span>${two(i+1)}</span>${esc(d.name)}${icon('ArrowUpRight',19)}</div>
 <div class="top-shot">${picture('screenshots/concepts/'+two(i+1)+'-home-390.jpg','')}</div><p>${esc(d.headline)}</p>`)).join('')}</div></section>
 <section id="start" class="runs">${section('Попробуй','От одной фразы <em>до встречи</em>','В этих трёх шагах можно проверить главное отличие журнала от ленты. Ссылки работают здесь, на компьютере с запущенным прототипом.')}
 <div class="walk">${[
 ['search?q=пармезан+вафли','Пармезан и вафли','В выдаче найдётся отзыв, в котором Таня рассказывает о доставке из Engels.'],
 ['post/telegram-791?line=2&pen=1','Тот самый абзац','Нажми на плюс рядом с блюдом. Позже запись можно будет открыть из «Мои → Цитаты».'],
 ['invite/engels,sky,gussi?refs=telegram-791.2','Позвать друзей','Открой приглашение глазами друга. Проверь, что в нём сохранилась нужная деталь, и выбери место.']
 ].map(([p,t,d],i)=>at('final/#'+p,`<span>${two(i+1)} ${icon('ArrowUpRight',22)}</span><h3>${t}</h3><p>${d}</p>`)).join('')}</div>
 </section>
 <section id="material">${section('Содержание','От исследования <em>до разработки</em>')}
 <div class="index">${guides.map(([path,name,summary],i)=>at(path,`<span class="d-code">${two(i+1)}</span><h3>${name}</h3><p>${summary}</p>${icon('ArrowUpRight',24)}`)).join('')}</div>
 <div class="d-actions">${more('research/#build','План внедрения')+more('README.md','Запуск и файлы')}</div></section>
 <p class="d-note footnote">Локальная версия на данных каталога от 23 октября 2026 года. Время публикации и актуальность условий могут различаться. Личные записи сохраняются в этом браузере. Карта с вымышленными точками вынесена в отдельную демонстрацию.</p>`);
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
render();
