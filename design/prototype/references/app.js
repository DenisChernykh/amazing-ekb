import {el,els,json,icon,label,esc,two,btn,external} from '../assets/core.js';
import {head,section,mount,more,picture,view,fail} from '../assets/studio.js';

const lessons=[
 ['Крупный план','Утро в GUSSi занимает всю ширину мобильной обложки. На соседней обложке вместо еды в центре кадра человек на фоне города. На широком экране для двух сюжетов заданы разные точки кадрирования.','gallery/#issue'],
 ['Полоса выбора','Соседство одной большой фотографии и компактного списка уместно на десктопе. На правом поле разместились пять рубрик и быстрый выбор следующего места.','final/'],
 ['Листать вручную','Вместо автоматической карусели у выпуска есть постоянный счётчик, две кнопки, свайп и клавиши. Подпись открывает страницу места.','final/#home?issue=vecher-vdvoem'],
 ['Фото как память','Стопка кадров помогает узнать личный список. Название и число мест читаются отдельно от миниатюры. В четвёртой концепции весь поиск начинается с фотостены.','final/?example=diary#my/lists'],
 ['Два голоса','Прямое и курсивное начертания Playfair создают паузу внутри названия. Onest оставляет текст публикации спокойным, выделенное слово видно отдельно от цитаты.','design-system/#type'],
 ['От указателя к развороту','Номер места связывает три варианта в приглашении с их порядком в тексте для чата. Его нельзя принять за пользовательскую оценку.','final/#invite/engels,sky,gussi'],
 ['Неподвижная опора','Выпуск меняется внутри рамки, навигация остаётся. При уменьшенном движении в системе фотография переключается без заметного перехода.','final/#home?issue=poprobovat-novoe'],
 ['Портрет автора','На странице Тани есть снимок из Pankoff Bakery с чашкой в кадре. Обложка в гиде и фото на весь экран решают разные задачи.','final/#about'],
 ['Место под пальцем','При переборе идей кнопки остаются в привычном порядке. Нижнее меню одинаково в журнале и в архиве.','final/#ideas'],
 ['Контекст под панелью','Фильтры открываются поверх списка. Жест возврата и кнопка закрытия сохраняют исходный список. В галерее за панелью остаётся место.','final/?example=empty&show=filters#category/baths']
];
const variants=['Журнал','Указатель','Ещё идея','Помню, там…','Куда пойдём?'];
const source=(link,title)=>external(link,esc(title)+icon('ArrowUpRight',18),'doc-link');
const images=[];
const figure=(v,key,css='')=>{
 const alt=key==='image'?v.name:v.name+' · '+v.alternateLabel;
 const src='references/'+v[key],n=images.push({src,title:alt})-1;
 return btn('inspect',picture(src,alt)+'<i>'+icon('ZoomIn',19)+'</i>','art '+css,'data-n="'+n+'" '+label('Увеличить · '+alt));
};
const art=(v,i)=>{
 const [title,lesson,route]=lessons[i];
 const cls=[2,9].includes(i)?'phones':[5,6].includes(i)?'duet':v.alternate?'pair':'single';
 return `<article id="case-${i+1}" class="case">
 <div class="intro"><span class="d-code">${two(i+1)} · ${esc(v.type)}</span><h3>${esc(v.name)}</h3>
 <p class="d-note">${esc(v.credit)}</p>
 <div class="d-actions">${source(v.url,'Источник')}${v.creditUrl?source(v.creditUrl,'По теме'):''}</div></div>
 <figure class="${cls}">
 ${figure(v,'image')}${v.alternate?figure(v,'alternate','alt'):''}
 ${v.alternate?'<figcaption>'+esc(v.alternateLabel)+'</figcaption>':''}</figure>
 <div class="notes">
 <div><h4>Что видно</h4><p>${esc(v.observation)}</p></div>
 <div class="art-result"><h4>${title}</h4><p>${lesson}</p>${more(route,'В Amazing EKB')}</div>
 <details><summary>Идея и ограничения</summary><p>${esc(v.idea)}</p><p>${esc(v.limit)}</p></details>
 </div></article>`;
};
async function start(){
 const list=await json('references/references.json');
 const sketch=variants.map((t,i)=>({src:'screenshots/sketches/'+two(i+1)+'.png',title:'Эскиз · '+t,link:'concepts/'+two(i+1)+'/'}));
 const boards=list.map((v,i)=>art(v,i));
 const grid=[1,2,5,7,4,0,8,6,3,9].map(i=>`<a href="#case-${i+1}" class="pin p${i}" aria-label="${esc(list[i].name)}">${picture('references/'+list[i].image,list[i].name)}<span>${two(i+1)}</span></a>`).join('');
 mount('references',
 head('02 / Визуальное исследование','Город, свет <em>и шрифт</em>','Десять ориентиров для гида. Нажми на фрагмент, чтобы рассмотреть исходный экран и увидеть, какая идея дошла до журнала.')+
 `<nav id="board" aria-label="Доска референсов">${grid}</nav>
 <div class="key">${list.map((v,i)=>`<a href="#case-${i+1}"><span>${two(i+1)}</span>${esc(v.name)}</a>`).join('')}</div>
 <div class="d-actions">${more('references/#sketch','Перейти к эскизам')}${more('references/#language','Фирменные детали')}</div>
 <section id="gallery">${section('01—10','От наблюдения <em>к решению</em>','Для исследования сохранены 19 снимков сайтов и опубликованных примеров. В каждой паре можно увеличить оба изображения. У изображений сохранены имена авторов и ссылки на оригиналы.')+boards.join('')}</section>
 <section id="sketch">${section('Варианты','Пять первых <em>набросков</em>','На этом этапе проверялись пропорции и характер обложки. Эскизы сгенерированы в ImageGen, в текстах возможны ошибки. Все работающие экраны свёрстаны заново на материалах проекта.')}
 <div class="sketches">${sketch.map((s,i)=>`<figure>${btn('sketch',picture(s.src,s.title),'sketch','data-n="'+i+'" '+label(s.title))}<figcaption>${more(s.link,variants[i])}</figcaption></figure>`).join('')}</div>
 ${more('concepts/','Сравнить пять работающих версий')}</section>
 <section id="language">${section('Знаки','То, что осталось <em>на полях</em>','Фотографии в гиде сохраняют документальную роль. Для печати и панорамы ориентиром послужило изображение Екатеринбурга из проекта. Рисунок стаканов маркирует приглашение.')}
 <div class="artwork"><figure>${picture('assets/brand/panorama.webp','Синяя панорама')}<figcaption>${more('concepts/02/','Панорама указателя')}</figcaption></figure>
 <figure>${picture('assets/brand/stamp.webp','Печать Екатеринбурга')}<figcaption>${more('final/','Печать выпуска')}</figcaption></figure>
 <figure>${picture('assets/brand/cups.webp','Стаканы в руках')}<figcaption>${more('final/#plan','Встреча')}</figcaption></figure></div>
 <div class="d-actions">${more('design-system/','Правила оформления')}${more('assets/ORIGINS.md','Шрифты и происхождение графики')}</div></section>`);
 el('#main').onclick=e=>{
   const button=e.target.closest('button');if(!button)return;
   if(button.dataset.act==='inspect'||button.dataset.act==='sketch')view(button.dataset.act==='sketch'?sketch:images,Number(button.dataset.n));
 };
}
start().catch(fail);
