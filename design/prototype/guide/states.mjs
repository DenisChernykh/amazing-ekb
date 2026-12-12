import {address} from '../editions/scene.mjs';
export const guide={id:'guide'};
const newStates=[
 ['warm','Где согреться','winter/warmth'],
 ['handmade','Своими руками','winter/workshops'],
 ['outside','За город на выходные','winter/outdoors'],
 ['breakfast','Долгие завтраки','winter/morning'],
 ['fir','Место из подсказки','place/sanduny-ural?q=пихта&ref=telegram-270'],
 ['delivery','Поиск «пармезан»','place/engels?q=пармезан&ref=telegram-791'],
 ['instant','Позвать из карточки','place/sanduny-ural?ref=telegram-270','postcard'],
 ['letter','Два варианта','invite/ogni,sky?preview=1','postcard'],
 ['long','Большой абзац','invite/sanduny-ural?preview=1&refs=telegram-270.2','postcard'],
 ['longnames','Длинные названия','invite/novo-tikhvinsky,kulturnye-tsennosti,world-class?preview=1'],
 ['signature','Своя фраза на открытке','invite/ogni?preview=1','postcard'],
 ['proof','Крупный просмотр','invite/engels,sky,gussi?preview=1&refs=telegram-791.2','postcard'],
 ['suggestions','Живые подсказки','home'],
 ['startplan','Пустой план','plan'],
 ['example','Гость с выбранной цитатой','invite/engels,sky,gussi?refs=telegram-791.2']
];
export const groups=[
 ['Знакомство',['home','suggestions','remember','fir','story','instant','about']],
 ['Подборки',['collections','warm','breakfast','handmade','outside','morning','ideas']],
 ['Каталог',['catalog','all','baths','photos','filters','place','lightbox','engels','donna']],
 ['Обзоры',['archive','video','waffles','delivery','miss','reading','pen','standalone','elsewhere']],
 ['Приглашение',['startplan','plan','compose','phrase','card','letter','signature','message','solo-art','proof','long','longnames','merge']],
 ['Вид получателя',['invite','example','picked-phrase','answer','shared']],
 ['Личное',['clean','my','later','lists','list','order','edit','quotes','notes','memo','been','recent']],
 ['Другие сценарии',['quiz','map','nogeo']]
];
export function library(common){
 const index=new Map(common.filter(s=>s.feature==null).map(s=>[s.id,{...s}]));
 for(const [id,title,path,show] of newStates)index.set(id,{id,title,path,show,example:'empty'});
 const message=index.get('message');
 message.show='message';
 for(const name of ['signature','proof','suggestions'])index.get(name).show=name;
 return groups.flatMap(([group,ids])=>ids.map(id=>({...index.get(id),group})));
}
export const getLink=(state,inside=true)=>'../'+address(guide,state,inside);
export const captures=['home','warm','suggestions','fir','story','instant','plan','signature','card','invite','collections','my','about'];
