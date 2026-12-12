import {esc,btn,icon,two,el,els,external} from '../assets/core.js';
import {at,more,toggle} from '../assets/studio.js';
import {chunk,points,detail} from './product.js';
const row=(x,i)=>{
 const source=x.links.map(l=>external(l.url,esc(l.title)+icon('ArrowUpRight',16),'underlined')).join('');
 return detail(`<span>${two(i+1)}<small>${esc(x.group)}</small></span><b>${esc(x.name)}</b>`,`
 <div class="facts"><b>Наблюдение</b><p>${esc(x.evidence)}</p><div class="market-links">${source}</div></div>
 <h4>Продуктовая оценка</h4>${points([['Задача',x.job],['Сильная сторона',x.good],['Риск',x.friction],['Что попробовать',x.take],['Граница',x.skip]].map(([k,v])=>[k,esc(v)]))}`,
 `id="product-${i+1}" data-scope="${x.scope}"${!i?' open':''}`);
};
export function market(ru,global){
 const all=ru.map(x=>({...x,scope:'ru'})).concat(global.map(x=>({...x,scope:'global'})));
 const example=(n,t)=>`<a href="#product-${n}" class="underlined" data-case="${n}">${esc(t)}</a>`;
 return chunk('market','Что предлагают <em>другие гиды</em>',`
 <p class="proposition">У кого-то хорошо получается описать вечер за одним столом. У кого-то — сохранить тысячу адресов. Нам нужны и авторская деталь, и короткий путь обратно к ней.</p>
 ${points([
 ['Доверие','В '+example(11,'citylikeyou')+' рассказ про конкретный обед помогает понять вкус автора. В '+example(5,'GreatList')+' важна рекомендация отдельных блюд. В нашем гиде в карточке показывается короткая цитата Тани с датой.'],
 ['Повод','В '+example(13,'The Infatuation')+' можно выбрать место для свидания, а в '+example(6,'Restoclub')+' начать с приметы. У нас это два разных входа. Тематический выпуск помогает без цели, поисковая фраза работает при воспоминании.'],
 ['Возврат','В '+example(9,'2ГИС')+' и '+example(19,'Beli')+' удобно оставить причину, по которой выбрано место. Издательский эквивалент этой функции — сохранённая цитата. Идея отдельной отметки о посещении перекликается с '+example(22,'Letterboxd')+'.'],
 ['Выбор вдвоём','Обмен наборами в '+example(17,'Google Картах')+', механика '+example(1,'ммм.пермь')+' и пример '+example(21,'DinePoll')+' подсказали форму приглашения. В первой версии хватает подготовленного ответа для обычного чата.'],
 ['География','В '+example(2,'Ураловеде')+' и проекте '+example(4,'о семи районах')+' маршрут требует конкретных ориентиров и пути. Список загородных мест оставили подборкой, пока таких данных нет.']
 ])}
 <h3>Разбор по продуктам</h3>
 <p>В выборке ${all.length} примера и ${all.flatMap(x=>x.links).length} ссылок. У каждого разбора указан способ наблюдения. Если были доступны только справка, опубликованные экраны или описание разработчика, это отмечено в тексте. Оценки удобства и перенос идей — экспертные предположения.</p>
 <div class="d-toolbar">${toggle('scope',[['all','Все 22'],['ru','Локальные 10'],['global','Мировые 12']],'all','','Выборка')}${btn('unfold','Раскрыть все','d-action','aria-expanded="false"')}</div>
 <div class="market">${all.map(row).join('')}</div>`);
}
export function people(jobs){
 return chunk('people','Двенадцать поводов <em>открыть гид</em>',`
 <p class="proposition">Постоянный читатель, организатор встречи, семья и гость города могут быть одним человеком в разных обстоятельствах. Для каждого случая важны разные сведения.</p>
 <p>Это предполагаемые ситуации использования. Формулировки от первого лица описывают задачу. Это не цитаты участников интервью. Из каждого примера можно перейти к рабочему экрану.</p>
 <div class="jobs">${jobs.map((j,i)=>detail(`<span>${two(i+1)}<small>${esc(j.person)}</small></span><b>${esc(j.question)}</b>`,
 points([['Первый шаг',j.entry],['Действия',j.steps],['Затруднение',j.issue],['Результат',j.result]])+more(j.id==='back'?'final/?example=diary#'+j.path:'final/#'+j.path,'Проверить сценарий'),
 `id="job-${j.id}"${i===1?' open':''}`)).join('')}</div>`);
}
const criteria=['Польза','Частота','Соответствие','Возврат','Простота','Данные','Разработка','Поддержка','Масштаб'];
const groups=['Уже в приложении','Новые возможности на текущих данных','Понадобятся сервер или новые данные','Гипотезы для проверки'];
const rating=(score,j)=>j===5?['','нужны','частично','есть'][score]:j===2?['','слабое','среднее','сильное'][score]:[3,8].includes(j)?['','низкий','средний','высокий'][score]:['','низкая','средняя','высокая'][score];
function score(x,i){
 const title=esc(x.name);
 return detail(`<span class="decision"><span>${two(i+1)}</span>${title}</span>
 <span class="scores">${x.values.map((v,j)=>`<span data-rating="${v}" class="${j===6||j===7?'cost':''}" title="${criteria[j]} · ${v}"><span class="sr">${criteria[j]} </span>${v}</span>`).join('')}</span>`,
 `<p>${esc(x.decision)}</p><div class="scale">${x.values.map((v,j)=>`<div><span>${criteria[j]}</span><b>${v} · ${rating(v,j)}</b></div>`).join('')}</div>${x.path?more('final/#'+x.path,'Открыть в гиде'):''}`,'id="f-'+(i+1)+'"');
}
export function priorities(features){
 return chunk('priorities','Что входит <em>в первый выпуск</em>',`
 <p class="proposition">Сначала поиск, чтение, источник и закладка. Следом — точная цитата и выбор вдвоём. Общий профиль и карта подождут подтверждённых данных.</p>
 <p>В прототипе можно проверить больше функций, чем предлагается в MVP. Раскрой строку для обоснования. Девять оценок показывают компромиссы, без суммарного балла. Это гипотезы о масштабе работы и ценности, без утверждений о реальной частоте.</p>
 <div class="legend"><p><b>1 / 2 / 3</b> Низкая, средняя и высокая оценка. У простоты 3 означает, что действие почти не загромождает экран. У данных 3 означает, что для обозначенной функции уже есть всё необходимое.</p>
 <p><b>Цена решения</b> В колонках «Разработка» и «Поддержка» 3 означает большие затраты. «Масштаб» оценивает, как решение перенесёт рост каталога в десять раз.</p></div>
 <div class="d-actions">${more('research/#f-7','Новые функции')+more('research/#build','Порядок реализации')}</div>
 <div class="scoreboard">${groups.map((group,i)=>`<div class="score-group">
 <h3>${esc(group)}</h3>
 <div class="guide-criteria" aria-hidden="true"><b>Функция</b><div>${criteria.map(t=>`<span>${t}</span>`).join('')}</div></div>
 ${features.map((x,k)=>x.group===i?score(x,k):'').join('')}</div>`).join('')}</div>`);
}
export function bindMarket(){
 function setMode(k){
  els('[data-scope]').forEach(d=>{d.hidden=k!=='all'&&d.dataset.scope!==k});
  els('[data-act=scope]').forEach(b=>b.setAttribute('aria-pressed',k===b.dataset.val));sync();
 }
 const unfold=el('[data-act=unfold]');
 function sync(){
  const all=els('[data-scope]:not([hidden])').every(d=>d.open);
  unfold.textContent=all?'Свернуть все':'Раскрыть все';
  unfold.setAttribute('aria-expanded',all);
 }
 els('[data-scope]').forEach(d=>d.addEventListener('toggle',sync));
 el('#main').addEventListener('click',e=>{
  const d=e.target.closest('button,a')?.dataset;
  if(d?.case){setMode('all');el('#product-'+d.case).open=true}
  if(d?.act==='scope')setMode(d.val);
  if(d?.act==='unfold'){
   const open=unfold.getAttribute('aria-expanded')!=='true';
   els('[data-scope]:not([hidden])').forEach(d=>d.open=open);sync();
  }
 });
}
