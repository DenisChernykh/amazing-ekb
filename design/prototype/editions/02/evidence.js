import {owner} from '../../assets/core.js';
import {parseRef} from '../../final/state.js';

// Each point is attached to a particular paragraph, not a guess from a category
// or from a word match. Hide any entry that has lost its source fragment.
// No entry means there is no evidence here, not that the place lacks a service.
export const topics=[
 ['breakfast','Завтрак или бранч','Sunrise'],['kids','С детьми','Baby'],
 ['pool','Бассейн','WavesLadder'],['steam','Баня или сауна','Flame'],
 ['view','С видом','Building2'],['coffee','Кофе','Coffee'],
 ['sweet','Десерт','CakeSlice'],['workshop','Мастер-класс','Palette'],
 ['massage','Массаж','Hand'],['overnight','Домик или номер','Bed'],
 ['animals','Животные','Rabbit'],['pets','С питомцем','PawPrint'],
 ['waffle','Вафли','Croissant'],['salmon','Лосось','Utensils'],
 ['matcha','Матча','CupSoda'],['roll','Роллы','UtensilsCrossed'],
 ['art','Искусство','Landmark'],['wedding','К свадьбе','Heart']
];
export const topic=new Map(topics.map(t=>[t[0],t]));
export const presets=[
 ['coffee','Завтраки','breakfast,sweet','duo,simple-coffee,takie-istorii','Где начать день с десерта?'],
 ['baths','Бассейны','pool,steam','sky,sanduny-ural,ramada','В бассейн, а потом в парную'],
 ['family','С детьми','kids,workshop','ogni,babkin-tort','Что смастерить вместе?'],
 ['salmon','Вафли','waffle,salmon','engels,duo','За вафлями с лососем'],
 ['hotels','За городом','overnight,steam','five-elements,apart-seasons-home,belaya-loshad','Баня и домик на выходные']
];

// Format: post, zero-based paragraph, fragment to verify against the archive,
// short index entry, one or more subject keys. The first entry becomes the
// individual pointer in an otherwise unrelated group of places.
const index=[
 [270,2,'бассейн с прохладной','Прохладный бассейн','pool'],
 [270,1,'два парения','Парения с ароматерапией','steam'],
 [270,4,'мойка головы с массажем','Массаж головы','massage'],
 [791,2,'вафли с лисичками','Вафли с лисичками','waffle'],
 [593,5,'лососем','О любимой вафле с лососем','waffle salmon'],
 [791,6,'круассан с кокосом','Шоколадный круассан','sweet'],
 [642,6,'вафли с лососем','Вафли с лососем','waffle salmon'],
 [642,6,'комбо-завтрак','Два комбо-завтрака','breakfast'],
 [565,4,'солёной карамелью','Макаруны с карамелью','sweet'],
 [642,3,'матча','Матча с малиной','matcha'],
 [822,0,'латте','Лимонный латте','coffee'],
 [705,1,'матчевая','«Супер матча»','matcha'],
 [847,1,'завтраки','Завтраки и бизнес-ланчи','breakfast'],
 [847,10,'фисташковый латте','Латте с фисташкой','coffee'],
 [847,13,'десерты','Десерты с витрины','sweet'],
 [816,0,'съёмка с фотографом','Съёмка с фотографом'],
 [467,8,'миндальный латте','Латте с миндалём','coffee'],
 [476,2,'с видом на улицу','На Ленина, 10 · вид на улицу','view'],
 [467,25,'предложение завтраков','Предложение до полудня','breakfast'],
 [467,15,'эклеры','Эклер с солёной карамелью','sweet'],
 [467,4,'матча','«Фисташка-малина»','matcha'],
 [223,4,'Бейлис','Пирожное «Картошка»','sweet'],
 [223,7,'завтраков','Место для завтрака','breakfast'],
 [320,3,'брускетта с лососем','Брускетта с лососем','salmon'],
 [320,4,'баунти','Раф «Баунти»','coffee'],
 [320,5,'фундучное печенье','Печенье с фундуком','sweet'],
 [320,12,'можно с животными','Можно с животными','pets'],
 [288,0,'видом на Плотинку','Вид на Плотинку','view'],
 [288,6,'трюфельный раф','Трюфельный раф','coffee'],
 [288,7,'Дубайская тарталетка','Дубайская тарталетка','sweet'],
 [587,6,'густой раф','Раф с вишнёвым сиропом','coffee'],
 [633,8,'детская зона','Игровая зона и меню','kids'],
 [633,8,'завтраки','Завтраки в будни и выходные','breakfast'],
 [526,2,'лосось','Салат с лососем','salmon'],
 [506,5,'шашлык куриный','Куриный шашлык'],
 [482,24,'семей с детьми','Таня видела семьи с детьми','kids'],
 [482,13,'вишнёвый десерт','Вишнёвый десерт','sweet'],
 [482,17,'роллы','Роллы в меню','roll'],
 [421,10,'уральскими ягодами','Конфеты с уральскими ягодами','sweet'],
 [303,1,'бранчи','Бранчи в ливанском кафе','breakfast'],
 [133,2,'Чиа-пудинг','Чиа-пудинг с ягодами','sweet'],
 [128,2,'к завтраку','Завтрак с напитком','breakfast'],
 [128,2,'фильтр-кофе','Капучино и фильтр','coffee'],
 [128,4,'три шоколада','«Три шоколада»','sweet'],
 [838,4,'баня и бочка','Баня и бочка фурако','steam'],
 [838,9,'домик до 4','Домик до четырёх человек','overnight'],
 [312,4,'типа бани','Три типа бани','steam'],
 [312,4,'с детьми','Семейный отдых в бане','kids'],
 [623,9,'в бассейне','Артезианская вода','pool'],
 [623,15,'сауна','Сауна с видом','steam view'],
 [623,21,'детская игровая','Игровая для малышей','kids'],
 [623,24,'массажи','Массажи и спа-программы','massage'],
 [623,24,'домик','Аренда домика','overnight'],
 [623,24,'лошадях','Лошади и зоопарк','animals'],
 [180,8,'русской бани','Русская баня','steam'],
 [180,5,'полноценной кухни','Дом с кухней','overnight'],
 [180,7,'можно отдыхать с животными','Можно с животными','pets'],
 [648,28,'парный массаж','Парный массаж','massage'],
 [610,3,'массаж ног','Массаж ног, лица и головы','massage'],
 [214,5,'два бассейна','Два бассейна на улице','pool'],
 [214,5,'3 сауны','Три сауны и хаммам','steam'],
 [214,2,'виды на город','Панорама города','view'],
 [235,3,'термальном бассейне','Открытый термальный','pool'],
 [235,3,'финскую сауну','Фитосауна и хаммам','steam'],
 [235,1,'стандарт плюс','Номер «Стандарт Плюс»','overnight'],
 [235,5,'семей с детьми','Таня видела семьи с детьми','kids'],
 [150,0,'номер люкс','Номер люкс','overnight'],
 [150,3,'панорамным видом','Вид из ванной','view'],
 [150,4,'на завтрак','Шведский стол','breakfast'],
 [150,12,'бассейном','Бассейн за доплату','pool'],
 [150,6,'масел для массажа','Массаж с маслами','massage'],
 [440,0,'глиной','Глина для двоих','workshop'],
 [440,12,'с ребёнком','Идея для занятия с ребёнком','kids'],
 [174,2,'рисовала','Рисование в группе','workshop'],
 [541,1,'композиция','Композиция из ели','workshop'],
 [733,2,'альпак','Парк альпак','animals'],
 [733,18,'для детей','Парк для детей и взрослых','kids'],
 [517,1,'ребёнка','Билет для ребёнка','kids'],
 [186,4,'пони','Знакомство с пони','animals'],
 [619,8,'с детьми','Семейный зал в кафе','kids'],
 [330,0,'свидание в самолёте','Свидание в самолёте'],
 [673,1,'выставке цифрового','Цифровое искусство','art'],
 [401,2,'арт-объектов','Завод и арт-объекты','art'],
 [401,2,'мастер-классы','На территории завода','workshop'],
 [376,1,'уютный сад','Впечатление от пространства'],
 [865,2,'архитектура','Прогулка по монастырю'],
 [491,5,'лавандовый десерт','Лавандовый десерт','sweet'],
 [491,3,'бенто-тортам','Бенто-торты','workshop'],
 [500,7,'для детей','Занятие с детьми','kids'],
 [385,4,'белый кролик','Десерт «Белый кролик»','sweet'],
 [556,4,'филадельфия','С авокадо','roll'],
 [450,7,'филадельфия','С персиком','roll'],
 [241,6,'доставку роллов','Доставка роллов','roll'],
 [658,9,'25 м','25 м · 4 дорожки','pool'],
 [658,11,'хаммам','Баня, сауна и хаммам','steam'],
 [658,15,'для детей','Занятия для детей','kids'],
 [782,18,'20 метров','20 м · 3 дорожки','pool'],
 [782,23,'сауна','Сауна в женской душевой','steam'],
 [782,13,'детский клуб','Клуб с игровой комнатой','kids'],
 [856,3,'японский маникюр','Японский маникюр'],
 [751,10,'детская игровая','Детская игровая','kids'],
 [751,12,'массажный кабинет','Массажный кабинет','massage'],
 [706,0,'свадебный макияж','Макияж и причёска','wedding'],
 [715,4,'букеты','Цветочные букеты'],
 [760,0,'свадьбы','Свадебное платье','wedding'],
 [724,2,'оба телефона','Выбор телефонов'],
 [694,0,'костюм жениху','Костюм жениху','wedding'],
 [824,5,'видом на город','Места с видом на город','view'],
 [824,11,'шоколадный фондан','Шоколадный фондан','sweet'],
 [394,8,'Моти','Моти в шоколаде','sweet'],
 [800,0,'кейтеринг','Кейтеринг']
];
const book=new Map();
export function linkIndex(){
 book.clear();
 for(const [id,n,needle,title,groups=''] of index){
  const article='telegram-'+id,p=owner[article],key=article+'.'+n,ref=parseRef(p,key);
  if(!ref?.quote?.toLowerCase().includes(needle.toLowerCase()))continue;
  if(!book.has(p.slug))book.set(p.slug,[]);
  book.get(p.slug).push({key,title,groups:groups.split(' ').filter(k=>topic.has(k)),...ref});
 }
}
export const facts=p=>book.get(p.slug)||[];
// One paragraph can contain several facts. Use only one link to the text and
// choose the paragraph covering the most requested criteria for the invitation.
export function points(p,keys=[]){
 const grouped=new Map();
 for(const fact of facts(p)){
  if(keys.length&&!keys.some(k=>fact.groups.includes(k)))continue;
  const entry=grouped.get(fact.key);
  if(entry){
   entry.title+=' · '+fact.title;
   entry.groups.push(...fact.groups);
  }else grouped.set(fact.key,{...fact,groups:[...fact.groups]});
 }
 const items=[...grouped.values()];
 if(!keys.length)return items;
 const weight=f=>keys.filter(k=>f.groups.includes(k)).length;
 const ranked=items.sort((a,b)=>weight(b)-weight(a));
 const hits=keys.map(k=>ranked.find(f=>f.groups.includes(k))).filter(Boolean);
 return [...new Set(hits)].sort((a,b)=>weight(b)-weight(a));
}
export const evidence=(p,k)=>facts(p).find(f=>f.groups.includes(k));
// Some details are part of the same observation, e.g. waffles with salmon.
// Where possible use that shared paragraph even when another post mentions
// just one of them. Keep separate rows for different facts in one paragraph.
export function comparisonRows(items,keys){
 const subjects=[...keys,...topics.map(t=>t[0]).filter(k=>!keys.includes(k))];
 const picks=items.map(p=>keys.length?points(p,keys):[]);
 const rows=[];
 for(const k of subjects){
  const preferred=keys.includes(k);
  const proof=items.map((p,i)=>{
   const hit=preferred&&picks[i].find(f=>f.groups.includes(k));
   return (hit&&facts(p).find(f=>f.key===hit.key&&f.groups.includes(k)))||evidence(p,k);
  });
  if(!proof.some(Boolean))continue;
  const twin=preferred&&proof.every(Boolean)&&rows.find(row=>keys.includes(row.k)&&proof.every((f,i)=>row.proof[i]===f));
  if(twin)twin.labels.push(k);
  else rows.push({k,labels:[k],proof});
 }
 return rows;
}
export const suitable=(p,tags)=>tags.every(k=>evidence(p,k));
export function topicKeys(value){
 const selected=new Set(String(value||'').split(','));
 return topics.map(([k])=>k).filter(k=>selected.has(k));
}
