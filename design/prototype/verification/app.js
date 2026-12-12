import {el,els,json,esc,two,btn,icon,label,nums} from '../assets/core.js';
import {mount,head,section,more,at,picture,toggle,view,fail} from '../assets/studio.js';
import {pairs,roles} from './review.js';

const engines=[['chromium','Chromium'],['webkit','WebKit'],['firefox','Firefox']];
const sets=['flows','edges','concepts','layout','docs'];
const fold=(name,html)=>`<details class="d-details"><summary>${esc(name)}</summary><div>${html}</div></details>`;
const file=(key,text)=>at('verification/'+key+'.json',text,'raw');
const format=n=>n.toLocaleString('ru-RU');
const overall=(pass,of)=>`<span class="result ${pass===of?'':'failed'}">${pass===of?icon('Check',17):'!'} ${format(pass)} из ${format(of)}</span>`;
const describe=c=>typeof c.observed==='string'?esc(c.observed):c.observed?.rendered?
 `Открыто ${c.observed.rendered} экранов. Сверены адреса ${c.observed.urls} внешних ссылок и загрузка ${c.observed.images} файлов двух размеров. Внешние сайты не открывались.`:
 `Число найденных мест для контрольных запросов. ${Object.entries(c.observed||{}).map(([k,n])=>'«'+esc(k)+'» — '+n).join(', ')}. У запроса «видеокружок 823» одна запись в архиве без места.`;
const logs=checks=>`<ol class="log">${checks.map(c=>`<li><div><strong>${esc(c.name)}</strong>${c.observed?'<p>'+describe(c)+'</p>':''}</div><span class="result ${c.pass?'':'failed'}">${c.pass?'Пройдено':'Ошибка'}</span></li>`).join('')}</ol>`;
const part=(id,n,h,p,html)=>`<section id="${id}">${section(n,h,p)}${html}</section>`;
const figures=[
 ['loading-390','Ожидание каталога'],['failure-390','Ошибка загрузки и повтор'],['offline-390','Без сети, хранилища и фото'],['enter-320','Результат над клавиатурой'],
 ['duplicate-320','Занятое имя списка'],['draft-320','Черновик после возврата'],['picker-320','Добавление в список'],['nophoto-320','Приглашение без фото'],
 ['whole-390','Полный текст цитаты'],['merge-320','Другой план на встречу'],['close-link-320','Фокус при возврате'],['postcard-320','Состав приглашения'],
 ['start-320','Верх длинного абзаца'],['big-word-320','Увеличенное чтение'],['big-pen-320','То же слово при выделении'],['single-later-320','Одно видео без места']
].map(([x,title])=>({src:'screenshots/iterations/guide-edge-'+x+'.jpg',title}));
let engine='chromium',width=390,ix=0,docs;
const rows=()=>docs.filter(d=>d.engine===engine)[0];
const select=(x,v)=>els('[data-act="'+x+'"]').forEach(n=>n.setAttribute('aria-pressed',String(n.dataset.val===String(v))));
function updateTables(){
 const {flows,edges,layout,concepts,docs:materials}=rows();
 const screen=flows.screens.find(s=>s.width===width);
 const set=concepts.tests.filter(s=>s.width===width);
 el('#checks').innerHTML=`<div class="v-label"><h3>${engines.find(e=>e[0]===engine)[1]} ${esc(flows.version)} · ${screen.width} × ${screen.height}</h3>
  ${overall(screen.checks.filter(c=>c.pass).length,screen.checks.length)}</div>
  ${logs(screen.checks)}
  <p class="d-note">Ошибок выполнения — ${screen.errors.length}. Обращений к внешним узлам — ${screen.network.length}. ${file('flows-'+engine,'Открыть журнал')}</p>
  ${fold('Проверки особых условий · '+edges.checks.length,logs(edges.checks)+file('edges-'+engine,'Подробный результат'))}
  ${fold('Пять концепций на этой ширине',set.map(s=>`<div class="clog"><strong>${s.key}</strong><div>${s.log.map(l=>'<p>'+esc(l)+'</p>').join('')}</div></div>`).join('')+file('concepts-'+engine,'Проверки ранних версий'))}
  ${fold('Материалы проекта · '+materials.pages.length+' разделов',
   `<p class="d-note">${materials.sizes.length} размеров окна. Проверены ссылки внутри проекта, включая ${materials.guideLinks} переходов в гид и ${materials.galleryExamples} примеров галереи.${materials.pass?'':' Требуют внимания переходы или размеры.'}</p>`+
   logs(materials.tests)+file('docs-'+engine,'Журнал переходов'))}`;
 el('#ports').innerHTML=`<div class="v-label"><h3>${engines.find(e=>e[0]===engine)[1]} · ${layout.screens} состояний</h3>
  ${overall(layout.states-layout.problems.length,layout.screens*layout.widths.length)}</div>
  <div class="sizes">${layout.widths.map(w=>{
   const good=Object.values(layout.measures).filter(series=>series.some(row=>row[0]===w&&row[2]<=1)).length;
   return `<div><strong>${w} × ${layout.heights[w]}</strong> ${overall(good,layout.screens)}</div>`;
  }).join('')}</div><p class="d-note">Для каждого размера указано число состояний без горизонтального выхода страницы за окно с допуском 1 пиксель. В отдельном проходе проверены подписи к двум небольшим флажкам. Нажатие по строке тоже меняет состояние. ${file('layout-'+engine,'Размеры всех страниц')}</p>`;
 select('engine',engine);select('width',width);
}
const pairItems=()=>{
 const [name,,,before,after,link]=pairs[ix];
 return [before,after].map((f,n)=>({src:'screenshots/iterations/guide-'+f+'.jpg',title:name+' · '+(n?'после':'до'),link:n?link:''}));
};
function display(i){
 ix=(i+pairs.length)%pairs.length;
 const [name,title,note,,,link]=pairs[ix],items=pairItems();
 el('#variants').value=String(ix);
 el('#edit').innerHTML=`<div class="q-text"><span class="d-code">${two(ix+1)} / ${two(pairs.length)} · ${name}</span><h3>${title}</h3><p>${note}</p>${more(link,link.startsWith('design-system/')?'Смотреть компонент':'Проверить в гиде')}</div>
 <div class="pair ${/-[34]\d\d$/.test(pairs[ix][3])?'phones':''}">${items.map((item,k)=>btn('frame',`<span>${k?'После':'До'} ${icon('Expand',18)}</span>${picture(item.src,item.title)}`,'',`data-id="${k}"`)).join('')}</div>`;
}
function scenarios(c){
 const total=c.flatMap(d=>d.flows.screens.flatMap(s=>s.checks));
 const edges=c.flatMap(d=>d.edges.checks);
 const a=c.flatMap(d=>d.concepts.tests),logs=a.flatMap(v=>v.log),size=a.flatMap(v=>v.size);
 const stats=c.reduce((n,d)=>n+d.layout.states,0);
 const errors=c.reduce((n,d)=>n+d.docs.problems.length+d.layout.problems.length+d.edges.problems.length+d.flows.screens.filter(s=>!s.pass).length,0)+size.filter(s=>s.overflow>1).length+a.reduce((n,r)=>n+r.errors.length,0);
 return `<div class="numbers">
  <a href="#checks-group">${overall(total.filter(c=>c.pass).length,total.length)}<span>Проходы по гиду</span></a>
  <a href="#checks-group">${overall(edges.filter(c=>c.pass).length,edges.length)}<span>Особые условия</span></a>
  <a href="#layout">${overall(stats-c.flatMap(d=>d.layout.problems).length,stats)}<span>Проверки вёрстки</span></a>
  <a href="#checks-group">${overall(size.filter(s=>s.overflow<=1).length,size.length)}<span>Ранние концепции</span></a>
 </div><p class="d-note">Итоги Playwright за 12 декабря 2026 года. Один сценарий на двух размерах и в трёх движках даёт шесть проходов. Для пяти концепций отдельно пройдены ${logs.length} цепочек действий. ${errors?'<b>Требуют внимания '+errors+' проверок.</b>':''}</p>`;
}
function scaleTable(old,now){
 const [one,ten]=now.samples,prev=old.samples.at(-1);
 const series=[one,ten];
 const last=(s,route)=>s.pages.filter(p=>p.route===route).at(-1).now;
 return `<div class="readout"><div><h3>Заложенные пределы</h3>
 <p>В изолированной вкладке Playwright собрали десять копий каждой записи с разными ключами. Все копии ссылаются на те же фотографии. Записи в каталог не добавляли.</p>
 <p>Номер последней видимой строки остановился на 270, а сохранённый список обрезался при запуске. Обе границы теперь зависят от длины данных. При продолжении списка добавляются только новые строки. Фокус переходит на первую из них.</p>
 <div class="d-table"><table><thead><tr><th scope="col">Что проверили</th><th scope="col">До</th><th scope="col">После</th></tr></thead><tbody>
 <tr><th scope="row">Места</th><td>${last(prev,'catalog/all')}</td><td>${last(ten,'catalog/all')} из ${ten.places}</td></tr>
 <tr><th scope="row">Публикации</th><td>${last(prev,'archive')}</td><td>${format(last(ten,'archive'))} из ${format(ten.posts)}</td></tr>
 <tr><th scope="row">Закладки</th><td>${prev.counts.restored}</td><td>${ten.counts.restored} из ${ten.counts.expected}</td></tr></tbody></table></div></div>
 <div><h3>Отклик поиска</h3>
 <p>По десять запросов с разной длиной выдачи, один прогрев и четыре повтора. Chromium, окно 390 × 844 на компьютере. Показано время работы обработчика ввода, включая изменение HTML. В выдаче сначала до 18 строк.</p>
 <div class="d-table"><table><thead><tr><th scope="col">Мест</th><th scope="col">Медиана</th><th scope="col">95-й процентиль</th></tr></thead><tbody>
 ${series.map(s=>`<tr><th scope="row">${s.places}</th><td>${format(s.searchInputMs.median)} мс</td><td>${format(s.searchInputMs.p95)} мс</td></tr>`).join('')}</tbody></table></div>
 <p class="d-note">Время зависит от прогрева и нагрузки компьютера. Тест не измеряет скорость реального телефона, передачу по сети или запуск индекса. В рабочей версии нужны выдача по частям с сервера и стабильный порядок для возврата к месту.</p>
 <div class="d-actions">${file('scale-before','Замер до правок')}${file('scale','Повторный замер')}</div></div></div>`;
}
function contrast(old,now){
 const all=now.data.flatMap(d=>d.results);
 const smallest=(data)=>Math.min(...data.data.flatMap(d=>d.results.filter(r=>r.selector==='.folio-pic figcaption a'&&r.route.endsWith('utro-bez-speshki')).map(r=>r.contrast)));
 return `<div class="readout"><div><h3>Буквы на фотографии</h3>
 <p>На мобильном кадре тарелка оказывалась прямо под подписью «Завтрак в GUSSi». Усилили затемнение у нижнего края. В «Ещё идея» начало тени следует за текстом, даже если заголовок занял две строки.</p>
 <p>В пяти размерах худшее отношение яркости под подписью первого выпуска изменилось с ${format(smallest(old))} до ${format(smallest(now))} к 1. Проверены пять выпусков, подписи в приглашении и галерее, а также все 58 мест в третьей концепции.</p>
 <p>${overall(all.filter(x=>x.pass).length,all.length)} <span class="d-note">замеров в Chromium</span></p>
 <p class="d-note">Для каждого блока нашли пиксели букв на двух кадрах с чёрным и белым текстом. Сопоставили цвет текста и фон в этих точках на кадре без букв. Порог 4,5 к 1 для обычного кегля и 3 к 1 для крупного. <a href="https://www.w3.org/TR/WCAG22/#contrast-minimum" target="_blank" rel="noopener noreferrer">Критерий WCAG 1.4.3</a>.</p>
 <div class="d-actions">${file('contrast-before','Начальная выборка')}${file('contrast','Все замеры')}</div></div>
 <div><h3>Сценарии с клавиатурой</h3><p>После закрытия фотографии фокус возвращается к вызвавшему её элементу. После удаления записи он переходит к соседней. При сужении окна строка поиска больше не закрывает название места.</p>
 <p>Уточнили подписи кнопок, семантику прогресса и заголовки диалогов. Проверили снижение движения и повторный ввод. В форме выбора цитаты Enter по запросу переносит фокус на первый подходящий абзац.</p>
 <div id="axe-result"></div><p class="d-note">Автоматические проверки не устанавливают соответствие всему стандарту. Остаются ручное чтение с VoiceOver и TalkBack, масштабирование системного шрифта и использование одной рукой на настоящем телефоне.</p></div></div>`;
}
async function render(){
 const load=k=>json('verification/'+k+'.json');
 docs=await Promise.all(engines.map(async([engine])=>({engine,...Object.fromEntries(await Promise.all(sets.map(async name=>[name,await load(name+'-'+engine)])))})));
 const [before,now,early,late,axe,content]=await Promise.all(['scale-before','scale','contrast-before','contrast','accessibility','content'].map(load));
 const inspections=axe.flatMap(r=>r.report);
 const errors=inspections.reduce((sum,s)=>sum+s.violations.length,0);
 const problemSigns=axe.flatMap(r=>r.errors).length;
 const browserControls=toggle('engine',engines,engine,'','Движок браузера');
 mount('verification',
  head('Первая сборка журнала · 12 декабря 2026','Проверка <em>в деле</em>','Что мешало выбрать место, прочитать обзор и договориться о встрече. Сравните снимки двух версий или повторите сценарий в браузере.')+
  `<nav class="local" aria-label="Разделы отчёта">${[['fixes','До и после'],['checks-group','Сценарии'],['layout','Размеры'],['scale','Каталог × 10'],['access','Доступность'],['review','Критика'],['limits','Границы проверки']].map(([id,t])=>`<a href="#${id}">${t}</a>`).join('')}</nav>`+
  scenarios(docs)+
  part('fixes','01','Что изменилось','Три независимых агента-рецензента прошли пять концепций в браузере. После выбора направления провели два раунда критики гида и отдельно проверили обновлённую работу с цитатами. На снимках ниже показаны промежуточные сборки. Нажмите на кадр, чтобы открыть его крупно.',
  `<div class="d-toolbar q-tools"><select id="variants" aria-label="Проблема">${pairs.map(([name],i)=>`<option value="${i}">${two(i+1)} · ${name}</option>`).join('')}</select><div>${btn('prev-fix',icon('ChevronLeft'),'d-menu',label('Предыдущее изменение'))}${btn('next-fix',icon('ChevronRight'),'d-menu',label('Следующее изменение'))}</div></div><div id="edit" aria-live="polite"></div>`)+
  part('checks-group','02','Проверка сценариев','Выберите версию браузера и размер окна. «Назад», обновление страницы, перехват внешней ссылки и проверка полученной строки входят в сценарии. Отдельно разобраны особые условия.',
   `<div class="d-toolbar">${browserControls}${toggle('width',[[390,'Телефон'],[1440,'Компьютер']],width,'','Размер окна')}</div><div id="checks"></div>`)+
  part('layout','03','От 320 до 1920 пикселей','Проверяли промежуточные ширины, переход у 900 пикселей, работу с уменьшенной высотой, считываемость и прокрутку. У каждой проверки своя область. Отсутствие переполнения страницы само по себе не гарантирует удачную композицию.',
   `<div class="d-toolbar">${browserControls}${more('gallery/','Сравнить мобильный и широкий экран')}</div><div id="ports"></div>
    <h3 class="sub">Сбои и короткое окно</h3><p class="d-note">Кадры из прогона WebKit. Для имитации клавиатуры уменьшили высоту окна. Выберите снимок для просмотра.</p>
    <div class="fail-shots">${figures.map(({src,title},i)=>btn('edge',`<div>${picture(src,title)}</div>${title}`,'',`data-id="${i}"`)).join('')}</div>${more('design-system/#states','Испытать состояния компонентов')}`)+
  part('scale','04','Если мест в десять раз больше','Сравнение исходного набора с 580 местами и 2 440 публикациями. Данные для эксперимента синтетические.',scaleTable(before,now))+
  part('access','05','Доступность','Часть вопросов можно проверить программно. Остальные требуют просмотра поверх изображений и работы с клавиатурой.',contrast(early,late))+
  part('review','06','Семь точек зрения','Итог редакторского, продуктового и технического разбора. Предположения о поведении аудитории ещё нужно проверить с читателями.',roles.map(([name,s,r])=>fold(name,'<p>'+s+'</p><p>'+r+'</p>')).join('')+
   `<div class="d-actions end">${more('verification/design-qa.md','Замечания по приоритету')}${more('research/#pilot','План проверки с читателями')}${more('concepts/#verdict','Почему выбрали журнал')}</div>`)+
  part('limits','07','Границы проверки','Гид работает на этом компьютере с локальными фотографиями и срезом публикаций. Любой экран можно открыть без входа.',
  `<div class="readout"><div><h3>Устройство и хранение</h3>
    <p>Telegram проверен с имитатором кнопки «Назад», отступов и высоты. До запуска нужны реальные клиенты iOS и Android. Вход через Telegram, синхронизацию, резервные копии и работу сервиса при нагрузке не проверяли.</p>
    <p>Проверено поведение во время потери сети и при сбое загрузки. Для холодного запуска нужен работающий локальный сервер. Данные «Моих» хранятся только в данном браузере. Примеры из галереи открываются в отдельном режиме.</p></div>
    <div><h3>Внешний переход</h3>
    <p>Тесты сверяют адрес кнопки с исходными данными, останавливая переход до внешней площадки. Доступность оригинала и актуальность условий заведения требуют отдельной проверки. Координат нет. У схемы шесть вымышленных точек.</p>
    <p>Скопированный текст и отказ в доступе к буферу проверены в браузере с имитацией буфера. Сообщения не отправлялись. Ссылку на локальный прототип можно открыть в другой вкладке этого компьютера.</p></div></div>
    <div class="sources-log"><h3>От каталога до фотографии</h3>
    <p>Сверили контрольные суммы SHA-256 для ${content.dataFiles} файлов с данными и ${content.originalImages} исходных изображений. У каждого снимка проверили наличие обложки и миниатюры, всего ${content.webpCopies} файлов WebP.</p>
    <p>Сравнили ${content.textsCompared} текстов с записями по тем же адресам Telegram из местной выгрузки. Перед сравнением одинаково обработали пробелы по краям и скрыли телефонные номера. Ссылки на места есть у ${content.checked.linked} публикаций из ${content.checked.publications}. Срез от 23 октября 2026 года.</p>
    ${file('content','Проверка исходных файлов и связей')}</div>
    <div class="d-actions end">${more('README.md','Инструкция по запуску')}${more('WORKLOG.md','Дневник работы')}${more('final/','Попробовать гид')}</div>`)
 );
 el('#axe-result').innerHTML=`<p>axe-core ${esc(axe[0].axe)} · проверено ${inspections.length} состояний в Chromium. Нарушений по применённым правилам — ${errors}. Ошибок выполнения — ${problemSigns}. ${file('accessibility','Результаты и пункты для ручной проверки')}</p>`;
 display(ix);updateTables();
 el('#variants').onchange=e=>display(Number(e.target.value));
 el('#main').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  const {act,id,val}=b.dataset;
  if(act==='engine'){engine=val;updateTables()}
  if(act==='width'){width=Number(val);updateTables()}
  if(act==='frame')view(pairItems(),Number(id));
  if(act==='edge')view(figures,Number(id));
  if(act==='next-fix')display(ix+1);
  if(act==='prev-fix')display(ix-1);
 });
}
render().catch(fail);
