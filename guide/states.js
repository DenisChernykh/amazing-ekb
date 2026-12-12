const sections=[
 ['Знакомство',[
  ['home','Главная','home'],['suggestions','Живые подсказки','home','suggestions'],['remember','Поиск «пихта»','search?q=пихта'],
  ['fir','Место из подсказки','place/sanduny-ural?q=пихта&ref=telegram-270'],['story','Обзор «Сандунов»','post/telegram-270'],
  ['instant','Позвать из карточки','place/sanduny-ural?ref=telegram-270','postcard'],['about','Об авторе','about']
 ]],
 ['Подборки',[
  ['collections','Подборки','collections'],['warm','Где согреться','winter/warmth'],['breakfast','Долгие завтраки','winter/morning'],
  ['handmade','Своими руками','winter/workshops'],['outside','За город на выходные','winter/outdoors'],['morning','Утро без спешки','collection/utro-bez-speshki'],['ideas','Ещё идея','ideas']
 ]],
 ['Места и обзоры',[
  ['all','Все места','catalog/all'],['baths','Бани и термы','category/baths'],['photos','Фотографии','catalog/all?view=frames'],['engels','Несколько публикаций','place/engels'],
  ['donna','Место без фото','place/donna-olivia'],['archive','Обзоры','archive'],['video','Видео','archive?format=video'],['miss','Пустая выдача','search?q=пряничная+башня']
 ]],
 ['Приглашение',[
  ['plan','План встречи','plan'],['signature','Своя фраза','invite/ogni?preview=1','signature'],['letter','Выбор из двух','invite/ogni,sky?preview=1','postcard'],
  ['card','Три места','invite/engels,sky,gussi?preview=1','postcard'],['message','Текст для чата','invite/ogni?preview=1','message'],
  ['longnames','Длинные названия','invite/novo-tikhvinsky,kulturnye-tsennosti,world-class?preview=1'],['invite','У получателя','invite/engels,sky,gussi']
 ]],
 ['Личное',[['my','Мои места','my'],['lists','Списки','my/lists'],['quiz','Викторина','quiz']]]
];
export const groups=sections.map(([label,rows])=>[label,rows.map(row=>row[0])]);
export const library=()=>sections.flatMap(([,rows])=>rows.map(([id,title,path,show])=>({id,title,path,show})));
export const captures=[];
export function getLink({path,show},inside=true){
 const query=new URLSearchParams();
 if(inside)query.set('inside','1');
 if(inside||show)query.set('example','empty');
 if(show)query.set(show==='postcard'?'show':'sample',show);
 return './'+(query.size?'?'+query:'')+'#'+path;
}
