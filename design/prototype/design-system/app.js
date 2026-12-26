import {mount,head,section,at,more,picture,toggle as switcher,fail,view} from '../assets/studio.js';
import {btn,icon,link,label,esc,el,els,load,copy,toast,url,photo,asset,places,place,post,cat,search,locationOf,hrefFor,count,terms,highlight,two,imageAt,gestures} from '../assets/core.js';
import {paths} from '../assets/icons/paths.js';
import {lib,toggle,saved,bookmarkCount} from '../final/state.js';
import {logo,avatar,markCity,tag,small,field,control,placeImage,meta,card,articleLine,catRow,nav,heading,saveButton,empty,eyebrow,searchDoor,goBack} from '../final/ui.js';
import {readingOptions,previewType} from '../final/reading.js';
import {lens,laterButton,originalMedia} from '../final/reader.js';
import {candidates,entries,sortOptions} from '../final/library.js';
import {bindLayers,layerAction,resumeLayer} from '../final/layers.js';

const palette={paper:'Страница',leaf:'Второй фон',surface:'Поверхность',ink:'Основной текст',muted:'Второй текст',accent:'Действие',hover:'Наведение',blush:'Выбор',rule:'Разделитель',binding:'Контур',focus:'Фокус',redaction:'Выделение',success:'Успех',error:'Ошибка',lime:'Подсветка'};
const sizes={title:'Заголовок страницы',section:'Раздел',sub:'Заголовок карточки',lead:'Вводный текст',text:'Текст обзора',medium:'Кнопка или подпись',small:'Метаданные',tiny:'Метка'};
const css=key=>getComputedStyle(document.documentElement).getPropertyValue('--'+key).trim();
const sample=()=>`<div class="guide identity">
 <div>${logo(true)}</div>${markCity()}<img src="${asset('cups')}" alt="Две руки со стаканчиками кофе">
 </div>`;
const demoMsg=txt=>btn('message',txt,'secondary');
const testMenu=[['normal','Обычно'],['wait','Загрузка'],['error','Ошибка'],['offline','Нет сети'],['empty','Пусто'],['no-photo','Без фото'],['long','Длинный текст'],['none','Нет совпадений'],['geo','Геолокация'],['guest','Без входа'],['done','Успех']];
const labelled=(id,n,t,p='')=>`<div id="${id}">${section(n,t,p)}</div>`;
const note=s=>`<p class="d-note">${s}</p>`;
const chip=(key,name)=>{
 const value=css(key);
 const lum=hex=>{
  const c=hex.slice(1).match(/../g).map(n=>parseInt(n,16)/255).map(n=>n<.04045?n/12.92:Math.pow((n+.055)/1.055,2.4));
  return .2126*c[0]+.7152*c[1]+.0722*c[2];
 };
 const ratio=((Math.max(lum(value),lum(css('paper')))+.05)/(Math.min(lum(value),lum(css('paper')))+.05)).toFixed(2);
 return btn('swatch',`<i style="background:var(--${key})"></i><b>${name}</b><code>--${key} <span>${value.toUpperCase()}</span></code><small>${ratio} ∶ 1 на бумаге</small>`,'swatch',`data-key="${key}" ${label(name+' · скопировать '+value)}`);
};
const rows=()=>Object.entries(sizes).map(([k,name],i)=>`<div class="font-row"><div class="spec"><b>${name}</b><code>--${k} <output></output></code></div><div class="font-sample" style="font-size:var(--${k});font-family:var(--${i<3?'serif':'body'});font-weight:${i<3?560:i>5?510:430}">${['Утро <em>без спешки</em>','Куда <em>пойдём?</em>','GUSSi и Pankoff Bakery','Таня Стрельчук о городе','Завтрак в Engels или прогулка по Плотинке?','Подобрать место','Telegram · 16 апреля 2025','ПОДБОРКА · 07 МЕСТ'][i]}</div></div>`).join('');
function system(){
 return head('Первая сборка · Городской журнал','Дизайн<em>-система</em>','Как собрать новый экран в стиле журнала. Здесь работают те же компоненты, что в гиде. Пробные закладки живут до перезагрузки этой страницы.')+
 `<nav class="anchors" aria-label="Перейти к разделу">${[['identity','Знак'],['color','Цвет'],['type','Шрифт'],['layout','Сетка'],['controls','Компоненты'],['states','Состояния'],['media','Фото'],['motion','Движение'],['transfer','Перенос']].map(([k,t])=>link(k,t)).join('')}</nav>
 <section id="identity">${sample()}
 <div class="spec-3"><p><b>Название.</b> Playfair 760 с плотным набором. На обложке под ним стоит город, на внутренних страницах остаётся короткое название. Минимальный размер в шапке — 25 px.</p>
 <p><b>Печать.</b> Городская деталь на полях. Оставь вокруг неё свободное место. Не перекрывай ею текст и лица, не превращай её в кнопку.</p>
 <p><b>Приглашение.</b> Встречу обозначают два стакана. Знак появляется рядом с заголовком или в конце рассказа и не заменяет фотографию.</p></div></section>
 ${labelled('color','01','Цвет и <em>контраст</em>','Нажми на образец, чтобы скопировать цвет. Число показывает контраст с фоном страницы. Светлые оттенки служат фоном и разделителями.')}
 <div class="swatches">${Object.entries(palette).map(([k,t])=>chip(k,t)).join('')}</div>
 <div class="ink-test"><span>Основной текст</span><span>Второй текст</span><span>Действие</span><span>Активная кнопка</span><span>Клавиатурный фокус</span></div>
 ${labelled('type','02','Кириллица <em>и латиница</em>','Playfair держит заголовок и прямую речь. Onest отвечает за чтение, поиск и действия. В реплике «Помню, там…» появляется рукописный Caveat.')}
 <label class="spec-field">Свой текст для проверки<input id="test-type" type="text" placeholder="Пельмени, Phở и crème brûlée" maxlength="95"></label>
 <div class="font-rack">${rows()}</div>
 <div class="hand-note">Помню, там… <small>Caveat · 600</small></div>
 ${note('Фактический размер в пикселях пересчитывается вместе с окном. Заголовок выпуска использует ширину собственной колонки. У длинных названий «За город, за впечатлениями» и «Попробовать новое» отдельный масштаб.')}
 <div class="ds-reading"><div><h3>Чтение обзоров</h3><p>В тексте обзора можно выбрать один из двух шрифтов и трёх размеров. Размер меняется только у текста статьи. Заголовки и кнопки сохраняют своё место.</p><p>При смене шрифта в середине обзора гид удерживает на экране найденное слово или видимую строку. Полоса под кнопками показывает, сколько осталось до конца текста.</p>
 ${more('final/?example=empty&show=reading#post/telegram-270','Попробовать в обзоре')}</div>
 <div class="guide">${readingOptions('telegram-270')}</div></div>
 ${labelled('layout','03','Пропорции <em>и ритм</em>')}
 <div class="d-toolbar">${switcher('grid',[['cover','Журнал'],['article','Обзор'],['place','Место']],'cover','','Вид страницы')}
 <label class="grid-label">Ширина <input type="range" id="width" min="320" max="1920" step="10" value="1440"><output>1440 px</output></label></div>
 <div id="grid-panel"></div>
 <div class="spec-3"><div><b>Шаг 4 px</b><div class="ladder">${[1,2,3,4,5,6,8,10,12,16,20].map(n=>`<div><code>--s${n}</code><i style="width:var(--s${n})"></i><span>${4*n}</span></div>`).join('')}</div></div>
 <div><b>Переплёт</b><div class="rulers"><span>Разделитель · 1 px</span><span>Контур · 1 px</span><span>Шапка · 1 px</span></div><p>На карточках достаточно линии и воздуха. Тень помогает отличить временный слой. Угол кнопки 5 px, у круглой иконки 99 px.</p></div>
 <div><b>Лист поверх журнала</b><div class="lift"><strong>Фильтры</strong><div class="guide tools">${control('filters','Проверить','SlidersHorizontal')}</div></div><code>--shadow</code>${note(css('shadow'))}</div>
 </div>
 ${labelled('controls','04','Действия <em>и списки</em>','Клавиша Tab показывает фокус, Enter активирует выбор. Закладки, фильтры и поиск можно попробовать прямо здесь. Ссылки карточек ведут в гид.')}
 <div class="guide samples">
 <div class="tools">${control('primary-demo','Основное действие','ArrowRight')}${demoMsg('Уведомление')}${at('final/#archive','Архив Тани '+icon('ArrowRight',19),'paper-link')}${btn('off','Недоступно','primary','disabled')}${saveButton(place.engels,true)}</div>
 <div class="tools">${control('filters','Фильтры','SlidersHorizontal','secondary')}<span id="results-note" role="status"></span></div>
 <div class="spec-components">
 <section><h3>Поиск по детали</h3>${field('пихта','Название или слово','sample-query')}<div id="results"></div></section>
 <section><h3>Строки каталога</h3>${catRow(cat.baths)+catRow(cat.coffee)+articleLine(post['telegram-288'])}</section></div>
 <div class="bar-example">${nav('catalog',false)+nav('catalog',true)}</div></div>
 ${note('До 900 px разделы закреплены снизу с учётом безопасной зоны. С 901 px они в шапке. На этой странице панель оставлена в потоке, чтобы можно было рассмотреть оба варианта.')}
 <div class="symbol-cabinet">${['BookOpen','LayoutGrid','Layers','FileText','Bookmark','ArrowLeft','ArrowRight','Search','SlidersHorizontal','MapPin','Shuffle','UsersRound','Share','Copy','PenLine','Check','X','Images','Expand','ArrowUpRight','NotebookPen','FolderPlus','CircleCheck','History'].map(id=>btn('copy-icon',icon(id,24)+`<span>${id}</span>`,'',`data-icon="${id}" ${label('Скопировать имя · '+id)}`)).join('')}</div>
 ${note('Пиктограммы Lucide адаптированы к 24 × 24. Основной штрих 1,78. Нажатие на образец копирует его имя. Минимальный размер основных сенсорных кнопок 44 × 44.')}
 ${labelled('states','05','Проверка <em>состояний</em>','Выбери состояние, чтобы увидеть его на карточке и проверить следующее действие. Сбой, ожидание и отсутствие сети здесь имитируются локально.')}
 <div class="state-grid">${switcher('state',testMenu,'normal','state-nav','Состояние')}<div id="demo-state" class="guide samples" aria-live="polite"></div></div>
 ${labelled('media','06','Документальные <em>фотографии</em>')}
 <div class="media-grid guide samples"><div class="spot-gallery" id="album"></div><div><p>На обложке допустима кадрировка вокруг лица, блюда или детали интерьера. По нажатию открывается полный кадр. Листай стрелками или жестом, Escape закроет просмотр.</p>
 ${switcher('photo',[['sanduny-ural','Галерея'],['engels','Один кадр'],['donna-olivia','Нет фото']],'sanduny-ural','','Тип фотоматериала')}
 <p>У места собственная обложка, у материала конкретного дня только его снимки. Рисунок не подменяет документальное фото. В библиотеке два размера WebP для 166 исходных файлов.</p>${more('data/sources.json','Происхождение фотографий')}</div></div>
 <div class="media-grid guide samples ds-source" id="sources"><div><h3>Публикация у автора</h3>
 <p>Внешняя ссылка показывает формат и площадку. Если у видео нет подписи, в заголовке остаётся номер, а на ссылке — известная длительность.</p>
 ${switcher('medium',[['telegram-823','Видео'],['dzen-aSm65JjKb2jWhxpF','Статья']],'telegram-823','','Тип публикации')}
 <p>«На потом» сохраняет конкретную публикацию, даже если у места нет страницы. Здесь можно проверить только отклик кнопки. Личные закладки останутся без изменений.</p>
 ${more('final/?example=diary#archive?format=later','Посмотреть отложенные')}</div>
 <div class="external-only" id="media-sample"></div></div>
 ${labelled('motion','07','Движение <em>с назначением</em>','Короткий отклик подтверждает действие. При смене выпуска двигается только выбранный материал. При запросе на уменьшение движения переходы почти мгновенные.')}
 <div class="motion-board guide">${[['fast','Отклик кнопки','160 мс'],['turn','Выбор закладки','340 мс'],['shutter','Смена фотографии','500 мс']].map(([k,t,d])=>btn('play',`<span>${k==='shutter'?placeImage(place.gussi):icon(k==='turn'?'Bookmark':'ArrowRight',38)}</span><b>${t}</b><code>--${k} · ${d}</code>`,'motion-probe',`data-speed="${k}"`)).join('')}</div>${note('Нажми любой образец для повтора.')}
 ${labelled('transfer','08','Для дизайнера <em>и разработчика</em>','Исходные переменные задаёт CSS. JSON перечисляет базовые значения и изменения по ширине окна. Для Figma перенеси цвета как Variables, размеры как Number, составные значения clamp() оставь в описании адаптивного поведения.')}
 <div class="d-actions">${more('final/tokens.css','CSS')+more('design-system/tokens.json','Токены в JSON')+more('final/ui.js','Компоненты')+more('assets/ORIGINS.md','Шрифты и иллюстрации')+more('research/#build','План внедрения')}</div>`;
}

function pointLinks(){
 els('.samples a[href^="#"],.identity a[href^="#"]').forEach(a=>a.href=url('final/'+a.getAttribute('href')));
}
const pressed=(b)=>els('button',b.parentElement).forEach(a=>a.setAttribute('aria-pressed',b===a));
const updateSizes=()=>els('.font-row').forEach(n=>el('output',n).textContent=Math.round(parseFloat(getComputedStyle(el('.font-sample',n)).fontSize))+' px');
let layout='cover',samplePage='normal',selection='sanduny-ural',filter={},timer;
function grid(){
 const w=Number(el('#width').value),narrow=w<=900,hand=w<=660;
 const labels={cover:['Выпуск','Кадр','Категории'],place:['Галерея','Место и обзор'],article:['Текст','По теме']}[layout];
 const ratio=hand?'1fr':narrow?layout==='cover'?'1fr 1fr':'1fr':{cover:'.91fr 1fr .76fr',place:'1fr .95fr',article:'2fr 1fr'}[layout];
 const pad=w<=360?16:narrow?Math.min(44,Math.max(17,w*.051)):Math.min(92,Math.max(18,w*.0455)),outer=Math.max(pad,(w-1570)/2);
 el('.grid-label output').value=w+' px';
 el('#grid-panel').innerHTML=`<div class="blueprint" style="--width:${w};--out:${(outer/w)*100}%;--cols:${ratio}" data-narrow="${narrow}" data-hand="${hand}">
 <div class="bp-top">${narrow?'Шапка':'Шапка и разделы'}</div><div class="bp-body">${labels.map(t=>'<div>'+t+'</div>').join('')}</div>${narrow?'<div class="bp-nav">Разделы</div>':''}
 </div><div class="bp-data">${note('Схема пропорций · '+w+' px')}${note('От края до контента ≈ '+Math.round(outer)+' px')}${more('final/#'+({cover:'home',article:'post/telegram-270',place:'place/sanduny-ural'}[layout]),'Проверить в гиде')}</div>`;
}
function sampleResults(){
 const q=el('#sample-query').value;
 const r={page:'catalog',id:'all',params:new URLSearchParams({...filter,q})};
 const matches=candidates(r);
 el('.spec-components [data-act=clear-query]').hidden=!q;
 const names=entries.filter(([k])=>filter.f?.split(',').includes(k)).map(([,t])=>t);
 if(filter.sort)names.push(sortOptions.find(([k])=>k===filter.sort)[1]);
 el('#results-note').innerHTML=esc(names.join(' · '))+(names.length?' · ':'')+count(matches.length)+(names.length?' '+btn('lab-reset','Сбросить','paper-link'):'');
 el('#results').innerHTML=matches.length?matches.slice(0,2).map(({p,hit,bodyHit})=>card(p,{q,hit,bodyHit})).join('')+(matches.length>2?more('final/#'+hrefFor('catalog/all',{...filter,q}),'Все результаты'):''):empty('Совпадений нет','Измени запрос или сбрось фильтры.',control('lab-reset','Начать заново'),'SearchX');
 pointLinks();
}
let restoreTimer;
function sampleState(key){
 clearTimeout(restoreTimer);samplePage=key;
 const slot=el('#demo-state');
 const retry=control('again-demo','Попробовать снова','RotateCcw');
 const p=place['pankoff-bakery'];
 let value='';
 switch(key){
 case 'wait':value=`<div class="boot"><span role="status">Открываем журнал…</span>${control('reveal','Завершить загрузку','','secondary')}</div>`;break;
 case 'error':value=empty('Журнал не открылся','Проверь подключение и локальный сервер.',retry,'CircleAlert');break;
 case 'offline':value=empty('Нет сети','Внешние ссылки и новые фотографии могут быть недоступны.',retry,'WifiOff');break;
 case 'empty':value=empty('Закладок пока нет','У любого места можно нажать на закладку.',control('reveal','Показать пример'),'Bookmark');break;
 case 'no-photo':value=card(place['donna-olivia'])+note('У Donna Olivia в каталоге нет снимка. Название и обзор остаются доступны.');break;
 case 'long':value=articleLine(post['telegram-421'],{picture:false})+card(place['grigoryevskie-sady']);break;
 case 'none':value=empty('Совпадений нет','Измени слово или попробуй поиск по каталогу.',control('reveal','Показать место'),'SearchX');break;
 case 'geo':value=empty('Геопозиция недоступна','Выбери точку вручную на демонстрационной схеме.',at('final/#map?geo=off','Открыть схему','secondary'),'MapPinOff');break;
 case 'guest':value=empty('Можно без входа','Для чтения гида и локальных закладок не нужен аккаунт. На другом устройстве эти записи не появятся.',at('final/#my','Мои места','secondary'),'UserRound');break;
 case 'done':value=empty('Место сохранено','Пример сообщения после нажатия на закладку.',demoMsg('Показать уведомление'),'CircleCheck');break;
 default:value=card(p)+articleLine(post['telegram-288'],{compact:true,picture:false});
 }
 slot.innerHTML=value;els('[data-act=state]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.val===key));pointLinks();
}
function lensAt(i){
 const b=el('#album');
 b.innerHTML=lens(place[selection],i);
 const active=el('[aria-pressed=true]',b);
 if(active)active.parentElement.scrollLeft=active.offsetLeft-active.parentElement.clientWidth/2;
}
function publicationSample(id){
 const a=post[id];
 el('#media-sample').innerHTML=`<div class="post-actions">${meta(a)}${laterButton(a)}</div>`+originalMedia(a,null,'');
}
function sampleCount(){
 const total=bookmarkCount();
 els('.saved-count').forEach(b=>{b.hidden=!total;b.textContent=total});
}
function updateDemoSave(b){
 const s=b.dataset.slug,added=toggle(lib.saved,s);const context=b.closest('section')?.className;
 els('[data-act=save][data-slug="'+s+'"]').forEach(n=>n.outerHTML=saveButton(place[s],n.classList.contains('labeled')));
 if(filter.f?.includes('saved'))sampleResults();
 el('[data-act=save][data-slug="'+s+'"]')?.focus({preventScroll:true});
 toast(added?'В примере место сохранено':'В примере закладка снята');
}
async function clicked(e){
 const b=e.target.closest('[data-act]');if(!b||b.closest('#sheet'))return;
 const {act,val}=b.dataset;
 switch(act){
 case 'state':sampleState(val);break;
 case 'reveal':sampleState('normal');break;
 case 'again-demo':sampleState('wait');restoreTimer=setTimeout(()=>{sampleState('normal');toast('Журнал открыт')},750);break;
 case 'photo':selection=val;pressed(b);lensAt(0);break;
 case 'grid':layout=val;pressed(b);grid();break;
 case 'primary-demo':sampleState('done');toast('Действие выполнено');break;
 case 'message':toast('Сохранено в «Мои»','dismiss-demo','Готово');break;
 case 'dismiss-demo':el('#toast').classList.remove('on');break;
 case 'save':updateDemoSave(b);sampleCount();break;
 case 'medium':pressed(b);publicationSample(val);break;
 case 'later':{
  const a=post[b.dataset.id];
  toggle(lib.later,a.id);sampleCount();
  b.outerHTML=laterButton(a);
  el('#media-sample [data-act=later]').focus({preventScroll:true});break;
 }
 case 'frame':case 'frame-next':case 'frame-prev':{
  const i=Number(el('#album .inline-gallery').dataset.no);
  lensAt(act==='frame'?Number(b.dataset.no):i+(act==='frame-next'?1:-1));
  el(act==='frame'?'#album [aria-pressed=true]':'#album [data-act='+act+']')?.focus({preventScroll:true});break;
 }
 case 'swatch':case 'copy-icon':{
  const value=act==='swatch'?css(b.dataset.key):b.dataset.icon;
  toast((await copy(value)?'Скопировано · ':'')+value);break;
 }
 case 'gallery':layerAction(act,b);break;
 case 'filters':{
  const id=b.closest('.lift')?'layout':'controls';
  const q=el('#sample-query').value;
  history.replaceState(null,'','#'+hrefFor(id,{q,...filter}));layerAction(act,b);break;
 }
 case 'lab-reset':filter={};el('#sample-query').value='';sampleResults();break;
 case 'clear-query':el('#sample-query').value='';el('#sample-query').focus();sampleResults();break;
 case 'play':{
  const anim={fast:'press-sample',turn:'stow',shutter:'turn'};
  const el1=el('span',b);
  el1.style.animation='none';el1.getBoundingClientRect();
  el1.style.animation=anim[b.dataset.speed]+' var(--'+b.dataset.speed+') var(--ease) both';break;
 }
 }
}
async function start(){
 await load();
 mount('design-system',system());
 els('.font-sample').forEach(n=>n.dataset.initial=n.innerHTML);
 el('#test-type').addEventListener('input',e=>els('.font-sample').forEach(n=>n.innerHTML=e.target.value?esc(e.target.value):n.dataset.initial));
 el('.ds-reading').oninput=e=>previewType(e.currentTarget);
 el('#sample-query').oninput=sampleResults;el('#width').oninput=grid;
 window.addEventListener('resize',updateSizes);
 document.addEventListener('click',clicked);
 bindLayers({route:{track:()=>{}},screenKey:()=>locationOf().key,cycleFrame:(_,n)=>lensAt(n),revise:d=>{filter=d;sampleResults()},refresh:()=>{}});
 grid();sampleResults();sampleState('normal');lensAt(0);publicationSample('telegram-823');pointLinks();
 gestures(el('#album'),delta=>{const g=el('#album .inline-gallery');if(g)lensAt(Number(g.dataset.no)+delta)});
 await document.fonts.ready;updateSizes();resumeLayer();
}
start().catch(fail);
