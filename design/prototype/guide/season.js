import {esc,place,post,texts,imageAt,photo,count,link,btn,icon,date,hrefFor,owner,terms,contains} from '../assets/core.js';
import {saveButton,placeImage,textLink,eyebrow} from '../final/ui.js';
import {passage} from '../editions/passages.js';
import {lines} from '../final/state.js';

// Each stop points at one specific review, even for venues visited more than once.
export const season=[
 {slug:'morning',name:'Долгие завтраки',image:['gussi',1,'50% 50%'],
  intro:'Брускетта с лососем, кофе с видом на Плотинку или столик у окна. Четыре места, чтобы провести утро вместе.',
  stops:[[320,'За брускеттой с лососем'],[288,'За видом на Плотинку'],[593,'За боулом с креветками'],[847,'За итальянской выпечкой']]},
 {slug:'warmth',name:'Где согреться',image:['bani-sedelniki',5,'50% 51%'],
  intro:'Баня с запахом пихты, бассейн над городом и горячий чан под открытым небом.',
  stops:[[214,'Бассейн над городом'],[270,'Мойка с пихтовой лапой'],[312,'Чан на свежем воздухе'],[235,'Спа с ночёвкой']]},
 {slug:'workshops',name:'Своими руками',image:['v-svoey-atmosfere',null,'50% 48%'],
  intro:'Сделать кружки в форме кокоса, написать картину маслом или собрать композицию из хвойных веток и шишек.',
  stops:[[541,'Ветки ели и свечи'],[440,'Свидание за гончарным кругом'],[174,'Масло и холст']]},
 {slug:'outdoors',name:'За город на выходные',image:['grigoryevskie-sady',1,'50% 51%'],
  intro:'Заглянуть к пони по пути, уехать вдвоём в глэмпинг или позвать всю компанию в большой дом.',
  stops:[[186,'Паста и пони'],[838,'Глэмпинг для двоих'],[180,'Дом для большой компании']]}
];
export const quote=a=>a&&texts[a.id]?passage(a,texts[a.id]):'';
export function foundRef(a,q,explicitLine=null){
 if(!a)return '';
 const paragraphs=lines(a);
 if(explicitLine!=null&&/^\d+$/.test(explicitLine)&&paragraphs[Number(explicitLine)])return a.id+'.'+Number(explicitLine);
 if(!q||!paragraphs.length)return a.id;
 const words=terms(q).filter(t=>contains(texts[a.id],t));
 const caption=quote(a);
 if(words.every(t=>contains(caption,t)))return a.id;
 const choices=paragraphs.map((line,i)=>({i,len:line.length,score:words.filter(t=>contains(line,t)).length}));
 const best=choices.sort((a,b)=>b.score-a.score||(a.len>180)-(b.len>180)||a.i-b.i)[0];
 return best?.score?a.id+'.'+best.i:a.id;
}
export function sourceLabel(a,value){
 const delivery=a?.id==='telegram-791',price=/₽|рубл/iu.test(value);
 const context=delivery?'о доставке':price?'цена из обзора':'';
 return ['Таня Стрельчук',context,a?.date&&date(a.date,true)].filter(Boolean).join(' · ');
}
export const mail=(p,ref='',title='Позвать сюда',css='primary')=>btn('share-invite',icon('Send',19)+esc(title),css+' send-here',`data-slugs="${p.slug}" data-refs="${esc(ref)}" data-art="1"`);
export function winterTiles(){
 return `<div class="winter-list">${season.map(({slug,name,image:[s,n,pos],stops})=>{
   const p=place[s];
   return link('winter/'+slug,`<figure>${photo(n==null?p.cover:imageAt(p,n),'','',false,true,pos)}</figure><div class="winter-caption"><h3>${esc(name)}</h3><span>${count(stops.length)}</span></div>`,'winter-tile');
 }).join('')}</div>`;
}
export function winterPage(slug){
 const i=season.findIndex(v=>v.slug===slug);
 if(i<0)return;
 const s=season[i],next=season[(i+1)%season.length];
 return `<div class="winter-page">
 <div class="winter-intro">${link('collections',icon('Snowflake',19)+'Декабрь в городе','to-season')}<h1>${esc(s.name)}</h1><p>${esc(s.intro)}</p>
 <p class="winter-note">Из архива Тани. Перед визитом уточни цены и расписание.</p></div>
 <div class="winter-stops">${s.stops.map(([id,why],n)=>{
   const a=post['telegram-'+id],p=owner[a.id],ref=hrefFor('place/'+p.slug,{ref:a.id});
   return `<article class="winter-stop">
    <div class="winter-pic">${link(ref,placeImage(p,'',false,n<2),'','aria-label="'+esc(p.title)+'"')}${saveButton(p)}</div>
    <div>${eyebrow(why)}<h2>${link(ref,esc(p.title))}</h2>
    <blockquote>«${esc(quote(a))}»</blockquote>
    ${link('post/'+a.id,'Обзор Тани · '+esc(date(a.date,true))+icon('ArrowUpRight',17),'winter-source')}
    <div class="tools">${textLink(ref,'О месте')}${mail(p,a.id,'Позвать сюда','secondary')}</div></div>
   </article>`;
 }).join('')}</div>
 <div class="winter-next">${textLink('collections','Все подборки','Layers')}${textLink('winter/'+next.slug,next.name)}</div>
 </div>`;
}
