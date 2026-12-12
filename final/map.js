import {esc,el,els,btn,icon,label,two,locationOf} from '../assets/core.js';
import {small,control,tag,textLink,eyebrow} from './ui.js';
import {shell,patchLink} from './library.js';

// Only fictional places. x and y are fractions of an illustration, with no geographic projection.
export const pins=[
 ['t1','Две ложки','Завтраки','Coffee',21,14,'Кофейня у сквера'],
 ['t2','Дом на полке','Культура','BookOpen',43,22,'Книжная лавка'],
 ['t3','Акварельный причал','Культура','Palette',73,27,'Художественная студия'],
 ['t4','Тихий остров','Прогулки','Trees',26,67,'Парк на берегу'],
 ['t5','Лесенка','Завтраки','Croissant',61,53,'Маленькая пекарня'],
 ['t6','Смотровая башня','Прогулки','Landmark',82,78,'Площадка с видом на реку']
].map(([key,name,group,symbol,x,y,note],i)=>({key,name,group,symbol,x,y,note,i}));
const filters=[['','Все'],['Завтраки','Еда'],['Культура','Культура'],['Прогулки','Прогулки']];
const board=`<svg aria-hidden="true" viewBox="0 0 680 500" preserveAspectRatio="none" class="art-map">
 <defs>
 <pattern id="paper-grid" patternUnits="userSpaceOnUse" width="144" height="108" patternTransform="rotate(-14)">
  <rect width="144" height="108" fill="#fffaf2"/>
  <rect x="8" y="7" width="128" height="94" fill="#e8dfd0" stroke="#d2c5b0" stroke-width="1.5"/>
  <path d="M23 86V22H78M92 23H121V53M122 65V87H69M45 87H39" fill="none" stroke="#d8cbb7" stroke-width="16"/>
  <path d="M37 68V36H78M111 52V33M113 58V76H67" stroke="#f3ede1" stroke-width="4" fill="none"/>
 </pattern>
 <pattern id="forest" width="41" height="39" patternUnits="userSpaceOnUse" patternTransform="rotate(12)">
  <rect width="41" height="39" fill="#d4dbb5"/>
  <circle cx="8" cy="8" r="5" fill="#aebc8a"/><circle cx="27" cy="26" r="7" fill="#bccd95"/>
 </pattern>
 </defs>
 <rect width="680" height="500" fill="url(#paper-grid)"/>
 <path fill="url(#forest)" stroke="#fffaf2" stroke-width="12" d="M-20 258L156 218L272 390L240 538H-13Z M473 44L673 -13L719 99L495 144Z"/>
 <g stroke="#fffaf2" stroke-width="15" fill="none"><path d="M-20 358L700 172 M368 -20L521 542M140 -10L278 513 M-20 184L700 7 M9 489Q113 453 190 309"/></g>
 <path id="blue" d="M-30 70C130 80,184 214,258 249S370 408,479 349S624 221,728 285" fill="none" stroke="#fffbf4" stroke-width="64"/>

 <path d="M-30 70C130 80,184 214,258 249S370 408,479 349S624 221,728 285" fill="none" stroke="#add1d4" stroke-width="47"/>
 <g fill="none" stroke="#a9977f" stroke-width="19"><path d="M154 253L283 161M402 300L437 418M508 234L589 341"/></g>
 <g fill="none" stroke="#fdf6e9" stroke-width="13"><path d="M154 254L283 160M401 299L438 419M507 233L590 342"/></g>

 </svg>`;
function selection(r){
 const group=filters.find(([k])=>k===r.params.get('group'))?.[0]||'';
 const items=group?pins.filter(v=>v.group===group):pins;
 const p=items.find(v=>v.key===r.params.get('point'))||items[0];
 return {p,group,items};
}
const controlAttrs=(v,p)=>`data-key="${v.key}" aria-pressed="${p===v}" ${label(two(v.i+1)+' · '+v.name+' · '+v.note)}`;
function contents(r){
 const {p,items,group}=selection(r);
 const denied=r.params.get('geo')==='off';
 return `<div class="map-controls" role="group" aria-label="Типы мест">${filters.map(([k,t])=>tag('district',t,k===group,`data-key="${k}"`)).join('')}</div>
 <div class="board">
 <section class="pinboard" aria-label="Условная схема квартала">${board}
 ${items.map(v=>btn('pin',two(v.i+1),'map-dot',`style="left:${v.x}%;top:${v.y}%" ${controlAttrs(v,p)}`)).join('')}
 <span class="proof-mark">Макет</span>${small('geo-test','LocateFixed','Проверить отказ в геолокации',`aria-pressed="${denied}"`,'geo')}
 </section>
 <section class="map-index"><div class="map-outcome" aria-live="polite">${denied?`<div class="map-error">${icon('MapPinOff',22)}<p><strong>Геопозиция недоступна</strong>Выбери метку или строку вручную.</p>${small('geo-test','X','Скрыть уведомление')}</div>`:''}
 <div class="pin-caption"><div>${eyebrow('№ '+two(p.i+1)+' · '+p.group)}<h2>${p.name}</h2><p>${p.note}</p></div>
 <div>${small('prev-point','ChevronLeft','Предыдущее место')}${small('next-point','ChevronRight','Следующее место')}</div></div></div>
 <div class="pin-list">${items.map(v=>btn('at-point',`<span>${two(v.i+1)}</span>${icon(v.symbol,20)}${v.name}${v===p?icon('Check',18):''}`,'',controlAttrs(v,p))).join('')}</div>
 </section></div>`;
}
export function town(r){
 return shell(`<div class="town-header"><div>${eyebrow('Тестовый квартал')}<h1>Карта <em>мест</em></h1></div><p>Места и улицы вымышлены. Геолокация не запрашивается. Кнопка с прицелом показывает, что произойдёт при отказе в доступе.</p></div>
 <div id="map-demo">${contents(r)}</div>
 <div class="return-to-data">${textLink('catalog/all?f=map','К реальным местам со ссылкой на карту','ArrowUpRight')}</div>`,'town');
}
export function mapAction(name,b,route){
 const r=locationOf();
 if(r.page!=='map')return;
 const {p,items}=selection(r),delta=name==='prev-point'?-1:1;
 const key=b.dataset.key;
 let changes;
 switch(name){
  case 'pin':case 'at-point':changes={point:key};break;
  case 'district':changes={group:key,point:''};break;
  case 'geo-test':changes={geo:r.params.get('geo')?'':'off'};break;
  case 'prev-point':case 'next-point':changes={point:items[(items.indexOf(p)+delta+items.length)%items.length].key};break;
  default:return;
 }
 route.update(patchLink(r,changes));
 el('#map-demo').innerHTML=contents(locationOf());
 const focus=el('[data-act="'+name+'"]'+(key!=null?'[data-key="'+key+'"]':''));
 focus?.focus({preventScroll:true});
 if((['pin','at-point','district','geo-test'].includes(name))&&matchMedia('(max-width:800px)').matches){
  const box=el('.map-outcome').getBoundingClientRect();
  if(box.top<40||box.bottom>innerHeight-72)el('.map-outcome').scrollIntoView({block:'nearest',behavior:'instant'});
 }
}
