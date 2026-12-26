import {btn,icon,link,label,esc,el,els,asset,toast,two,distinct,place,listFrom,locationOf,hrefFor} from '../../assets/core.js';
import {lib,invitation,parseRef,flush,example,temporary} from '../../final/state.js';
import {previewPlan} from '../../final/quotations.js';
import {placeImage,small,empty,primary,textLink} from '../../final/ui.js';

const occasions=new Map([['together','Встреча'],['breakfast','Завтрак'],['date','Свидание'],['friends','С друзьями'],['family','Семейный выходной'],['birthday','День рождения'],['escape','Выезд за город'],['evening','Вечер вдвоём']]);
const papers=new Map([['sun','Лимон'],['coral','Персик'],['blue','Небо'],['leaf','Мята']]);
const zone='Asia/Yekaterinburg';
const format=(date,options)=>new Intl.DateTimeFormat('ru-RU',{timeZone:zone,...options}).format(date);
const clock=new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hourCycle:'h23',hour:'2-digit',minute:'2-digit'});
const townTime=(value=Date.now())=>{
 const p=Object.fromEntries(clock.formatToParts(value).map(({type,value})=>[type,value]));
 return p.year+p.month+p.day+'-'+p.hour+p.minute;
};
const rawDate=s=>s.slice(0,4)+'-'+s.slice(4,6)+'-'+s.slice(6,8);
const rawTime=s=>s.slice(9,11)+':'+s.slice(11);
const utc=s=>Date.parse(rawDate(s)+'T'+rawTime(s)+':00Z');
// Resolve a local wall time using the browser's time zone database. Check the
// round trip as well so that malformed or impossible calendar dates drop out.
function instant(s){
 if(typeof s!=='string'||!/^20\d{6}-[0-2]\d[0-5]\d$/.test(s))return NaN;
 const guess=utc(s);
 if(!Number.isFinite(guess))return NaN;
 const actual=guess+(guess-utc(townTime(guess)));
 return townTime(actual)===s?actual:NaN;
}
const valid=s=>Number.isFinite(instant(s));
const dayPlus=(n,stamp=Date.now())=>townTime(stamp+86400000*n).slice(0,8);
const title=e=>occasions.get(e.occasion);
const full=s=>format(instant(s),{day:'numeric',month:'long',...(s.slice(0,4)!==townTime().slice(0,4)?{year:'numeric'}:{})})+' в '+rawTime(s);
const day=s=>format(instant(s),{weekday:'short',day:'numeric',month:'short'}).replace(/\.$/,'');
const sanitize=(o={})=>({
 occasion:occasions.has(o?.occasion)?o.occasion:'together',
 paper:papers.has(o?.paper)?o.paper:'sun',
 when:distinct([].concat(o?.when||[]).slice(0,12).filter(valid)).sort().slice(0,3)
});
const fromLink=r=>sanitize({occasion:r.params.get('occasion'),paper:r.params.get('paper'),when:(r.params.get('when')||'').slice(0,128).split(',')});
const event=()=>sanitize(lib.extra.event);
const fields=e=>({occasion:e.occasion==='together'?'':e.occasion,when:e.when.join(','),paper:e.paper==='sun'?'':e.paper});
export const inviteParams=(ids,r,origin)=>fields(origin==='link'?fromLink(r):origin==='plan'?event():sanitize());
export const adoptInvite=r=>{lib.extra.event=fromLink(r)};
export function printEvent(params){
 const e=fromLink({params});
 return {title:e.occasion==='together'?'':title(e),color:e.paper,
  times:e.when.map(s=>s.slice(6,8)+'.'+s.slice(4,6)+'.'+s.slice(2,4)+' · '+rawTime(s)+(s<=townTime()?' (прошло)':''))};
}
export function outgoing(d,text,r){
 const e=r.page==='invite'?fromLink(r):event();
 if(d.name==='answer'){
  const t=r.params.get('time');
  return text+(e.when.includes(t)&&t>townTime()?' Мне удобно '+full(t)+' по Екатеринбургу.':e.when.length?' Давай уточним время.':'');
 }
 return (e.occasion==='together'?'':title(e)+'\n')+text+(e.when.length?'\n\n'+(e.when.length===1?'Когда':'Варианты времени')+' по Екатеринбургу\n'+e.when.map(full).join('\n'):'');
}
function cleanEntry(entry){
 const ids=listFrom(entry?.ids,3);
 if(!ids.length)return;
 const refs=ids.map(s=>[].concat(entry?.refs).find(id=>parseRef(place[s],id))).filter(Boolean);
 return {ids,refs,event:sanitize(entry?.event)};
}
const entries=()=>[].concat(lib.extra.pocket||[]).map(cleanEntry).filter(Boolean).slice(0,80);
export function prepare(){
 if(example&&new URLSearchParams(location.search).get('example')==='invite'){
  if(['when','meetings'].includes(locationOf().page))lib.extra.event=sanitize({occasion:'friends',when:[dayPlus(2)+'-1800',dayPlus(3)+'-1930']});
  lib.extra.pocket=[{ids:['engels','gussi'],refs:['telegram-791.2'],event:{occasion:'breakfast',when:[dayPlus(1)+'-1000'],paper:'blue'}},{ids:['sky','sanduny-ural'],event:{occasion:'family',paper:'coral'}}];
 }
 lib.extra.event=event();
 lib.extra.pocket=entries();
}
function snapshot(r){
 const link=r.page==='invite',{ids,keys}=link?previewPlan(r):{ids:lib.plan,keys:lib.planRefs};
 return cleanEntry({ids,refs:Object.values(keys),event:link?fromLink(r):event()});
}
const signature=o=>JSON.stringify(o);
const exists=o=>entries().some(k=>signature(k)===signature(o));
function address(o){
 const [base,q]=invitation(o.ids,o.refs,true,'other').split('?');
 return hrefFor(base,{...Object.fromEntries(new URLSearchParams(q)),...fields(o.event)});
}
let draft,dateCode,timeCode,undo;
const pickClass=(v,active)=>'e-option'+(v===active?' on':'');
const pattern=(k,n,v,s,attrs='')=>btn('e-'+k,n,pickClass(v,s),`data-val="${v}" aria-pressed="${v===s}" ${attrs}`);
const caption=e=>e.when.length?full(e.when[0])+(e.when.length>1?' и ещё '+(e.when.length-1):''):'Время решим позже';
const feedback=s=>toast(temporary?'До перезагрузки · '+s:s);
const notice=msg=>{const n=el('#e-alert');if(n)n.textContent=msg};
const defaultHour='19:00';
const future=()=>dateCode+'-'+timeCode.replace(':','');
const addLabel=()=>icon('Plus',19)+'Добавить'+(valid(future())?' · '+full(future()):' время');
function showTime(){el('#e-add').innerHTML=addLabel();notice('')}
function startDraft(){
 draft=event();dateCode=dayPlus(1);timeCode=defaultHour;
}
const mini=e=>`<span class="e-mini" data-tone="${e.paper}"><b>${title(e)}</b><span>${esc(caption(e))}</span></span>`;
function dateChoices(){
 return Array.from({length:7},(_,i)=>{
  const s=dayPlus(i),t=instant(s+'-1200');
  return pattern('date',`<span>${i===0?'Сегодня':i===1?'Завтра':format(t,{weekday:'short'})}</span><b>${Number(s.slice(-2))}</b>`,s,dateCode,label(format(t,{weekday:'long',day:'numeric',month:'long'})));
 }).join('');
}
function timetable(){
 return draft.when.map((s,i)=>`<li class="e-time-row">
  <span>${icon('CalendarDays',18)} <strong>${full(s)}</strong>${s<=townTime()?'<small>Уже прошло</small>':''}</span>
  ${small('e-remove','X','Убрать '+full(s),'data-pos="'+i+'"')}</li>`).join('');
}
export function whenPage(){
 if(!draft)startDraft();
 return `<div class="e-studio page-content">
 <div class="e-studio-top"><h1>Повод и время</h1><p>Для приглашения можно предложить до трёх вариантов. Время екатеринбургское.</p></div>
 <section class="e-where"><h2>Какой повод?</h2><div class="e-opts">${Array.from(occasions,([k,v])=>pattern('occasion',v,k,draft.occasion)).join('')}</div>
 <h2>Цвет билета</h2><div class="e-papers">${Array.from(papers,([k,v])=>pattern('paper',`<i>${draft.paper===k?icon('Check',18):''}</i>${v}`,k,draft.paper,'data-tone="'+k+'"')).join('')}</div></section>
 <section class="e-clock"><h2>Когда удобно?</h2><div class="e-days">${dateChoices()}</div>
 <div class="e-fields"><label>Дата<input type="date" id="e-day" min="${rawDate(dayPlus(0))}" max="2099-12-31" value="${rawDate(dateCode)}"></label>
 <label>Время<input id="e-hour" type="time" value="${esc(timeCode)}"></label></div>
 <div class="e-opts e-hours">${['10:00','13:00','17:00','19:00','20:00'].map(h=>pattern('hour',h,h,timeCode)).join('')}</div>
 ${btn('e-add',addLabel(),'secondary','id="e-add"')}
 <div id="e-alert" role="status"></div></section>
 <aside class="e-review e-stock" data-tone="${draft.paper}"><div class="e-eyeline">${icon('Ticket',21)} Приглашение</div><h2>${title(draft)}</h2>
 <div class="e-stubs">${lib.plan.length?'':'<img class="e-soon" src="'+asset('cups')+'" alt="">'}${lib.plan.map(s=>`<span>${placeImage(place[s])}${esc(place[s].title)}</span>`).join('')}</div>
 <ul aria-live="polite">${timetable()||'<li>Время решим позже</li>'}</ul>
 ${btn('e-commit',icon('Check',19)+'Готово','primary')}${btn('back','Отмена','paper-link','data-fallback="plan"')}</aside></div>`;
}
export function stashButton(r){
 const entry=snapshot(r);
 if(!entry)return '';
 return exists(entry)?textLink('meetings','В моих встречах','TicketCheck','e-pocket-link'):btn('e-stash',icon('TicketPlus',20)+'Сохранить встречу','paper-link e-pocket-link');
}
export function planStrip(){
 const e=event();
 return `<div class="e-almanac">
 ${link('when',icon('CalendarDays',23)+mini(e)+icon('PenLine',18),'e-to-when',label('Изменить повод, время и цвет билета'))}
 <div class="e-plan-tools">${textLink('meetings','Мои встречи','Ticket')}<span id="e-pin">${stashButton(locationOf())}</span></div></div>`;
}
export function previewHeader(r){
 const e=fromLink(r),preview=r.params.get('preview')==='1',t=r.params.get('time'),pick=r.params.get('pick');
 const times=e.when.map(s=>{
  const passed=s<=townTime(),active=t===s&&!passed;
  const message=`<span>${day(s)}</span><b>${rawTime(s)}</b>${passed?'<span>Прошло</span>':active?icon('Check',20):''}`;
  return preview||passed?`<span class="e-choice-time${passed?' gone':''}">${message}</span>`:btn('e-choose-time',message,'e-choice-time',`aria-pressed="${active}" data-val="${s}" ${label(full(s))}`);
 }).join('');
 return `<div class="e-invite-times e-stock${!times&&e.occasion==='together'&&!preview?' e-undated':''}" data-tone="${e.paper}">
 <div class="e-invite-caption"><b>${title(e)}</b><small>${times?(preview?'Время Екатеринбурга':e.when.some(s=>s>townTime())?'Выбери время, если подходит · Екатеринбург':'Время прошло. Предложи другое в чате.'):'О времени договоримся в чате'}</small></div>
 ${times?`<div class="e-choices">${times}</div>`:''}
 ${preview?`<div class="e-opts">${previewPlan(r).same?textLink('when','Повод и время','CalendarDays'):''}${stashButton(r)}</div>`:listFrom(r.id,3).includes(pick)&&e.when.includes(t)&&t>townTime()?btn('e-find-answer','К ответу'+icon('ArrowDown',18),'secondary'):''}
 </div>`;
}
export function color(r){
 const e=r.page==='invite'?fromLink(r):r.page==='when'&&draft?draft:event();
 return ['invite','plan','when'].includes(r.page)?e.paper:'sun';
}
export function enrichPreview(r,node){
 const titleEl=node.querySelector('.letter-title');
 if(!titleEl)return;
 titleEl.insertAdjacentHTML('afterend',previewHeader(r));
 const main=node.querySelector('.answer-box');
 if(main){
  const t=r.params.get('time'),e=fromLink(r);
  if(e.when.includes(t)&&t>townTime())main.querySelector('span').insertAdjacentHTML('beforeend','<small>'+full(t)+'</small>');
  else if(e.when.length)main.querySelector('span').insertAdjacentHTML('beforeend','<small>Время уточним</small>');
  if(e.when.includes(t)&&t>townTime())main.insertAdjacentHTML('afterend',btn('e-calendar',icon('CalendarDays',18)+'В календарь · .ics','paper-link'));
  else if(e.when.some(s=>s>townTime()))main.insertAdjacentHTML('afterend',btn('e-find-time',icon('Clock3',18)+'Указать время','paper-link'));
 }
}
export function pocketPage(){
 const all=entries();
 return `<section class="page-content e-meetings"><div class="e-meet-title"><div><h1>Мои встречи</h1><p>Копии приглашений в этом браузере. Изменения в черновике их не затронут.</p></div>${primary('plan',lib.plan.length?'Мой черновик':'Собрать приглашение','ArrowRight')}</div>
 ${all.length?`<div class="e-shelf">${all.map((entry,i)=>`<article class="e-keep e-stock" data-tone="${entry.event.paper}">
 <div class="e-eyeline">${icon('Ticket',22)} Билет № ${two(all.length-i)} ${small('e-remove-meeting','Trash2','Убрать встречу · '+title(entry.event),'data-pos="'+i+'"')}</div>
 ${link(address(entry),`<h2>${title(entry.event)}</h2><p>${esc(caption(entry.event))}</p>
 <div class="e-kept">${entry.ids.map(s=>`<span>${placeImage(place[s])}<b>${esc(place[s].title)}</b></span>`).join('')}</div>
 <div class="e-open">Посмотреть билет ${icon('ArrowUpRight',20)}</div>`)}</article>`).join('')}</div>`:empty('Ни одной встречи','Собери приглашение и нажми «Сохранить встречу». Билет появится здесь.',primary('plan','Выбрать места'),'TicketPlus')}
 </section>`;
}
function downloadCalendar(r){
 const time=r.params.get('time'),id=r.params.get('pick'),e=fromLink(r);
 if(!e.when.includes(time)||time<=townTime()||!listFrom(r.id,3).includes(id))return;
 const stamp=d=>new Date(d).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
 const safe=t=>String(t).replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/([,;])/g,'\\$1');
 const fold=l=>{
  let n=0,s='';
  for(const c of l){
   const len=new TextEncoder().encode(c).length;
   if(n+len>72){s+='\r\n ';n=1}
   s+=c;n+=len;
  }
  return s;
 };
 // A tentative local file. No booking, attendee list or online calendar access.
 const payload=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Amazing EKB//RU','BEGIN:VEVENT',
  'UID:'+id+'-'+time+'@amazing-ekb.local','DTSTAMP:'+stamp(Date.now()),'DTSTART:'+stamp(instant(time)),
  'SUMMARY:'+safe(title(e)+' · '+place[id].title),'LOCATION:'+safe(place[id].title),'STATUS:TENTATIVE','END:VEVENT','END:VCALENDAR',''];
 const url=URL.createObjectURL(new Blob([payload.map(fold).join('\r\n')],{type:'text/calendar;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download='amazing-ekb-'+id+'-'+time+'.ics';a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);
 toast('Файл .ics с предварительной датой');
}
export function mountMeeting(r){
 if(r.page!=='when')draft=null;
 else{
  const maxed=draft.when.length>=3;
  el('#e-add').disabled=maxed;
  if(maxed)notice('Уже три варианта. Чтобы добавить другой, убери один из списка.');
 }
}
function highlight(group,value){
 els('[data-act="e-'+group+'"]').forEach(b=>{
  const same=b.dataset.val===value;b.setAttribute('aria-pressed',same);b.classList.toggle('on',same);
 });
}
export function clockInput(node){
 if(node.id==='e-hour'){timeCode=node.value;highlight('hour',timeCode);showTime();return true}
 if(node.id==='e-day'){dateCode=node.value.replaceAll('-','');highlight('date',dateCode);showTime();return true}
}
export function meetingAction(act,b,{refresh,route}){
 const r=locationOf(),v=b.dataset.val,i=Number(b.dataset.pos);
 if(act==='e-choose-time'){
  const selected=r.params.get('time')===v;
  route.update(hrefFor('invite/'+listFrom(r.id,3).join(','),{...Object.fromEntries(r.params),time:selected?'':v}));
  refresh('[data-act=e-choose-time][data-val="'+v+'"]');
  return true;
 }
 if(act==='e-find-answer'||act==='e-find-time'){
  const target=el(act==='e-find-answer'?'.answer-box [data-act=answer]':'[data-act=e-choose-time]');
  target?.focus({preventScroll:true});target?.scrollIntoView({behavior:'instant',block:'center'});
  return true;
 }
 if(act==='e-calendar'){downloadCalendar(r);return true}
 if(act==='e-stash'){
  const entry=snapshot(r);if(!entry)return true;
  const all=entries();if(exists(entry)){route.go('meetings');return true}
  if(all.length>=80){toast('Уже 80 встреч. Сначала убери ненужную.','e-show-pocket','К встречам');return true}
  lib.extra.pocket=[entry,...all];flush();refresh('.e-pocket-link');
  toast(temporary?'Встреча до перезагрузки':'Встреча сохранена','e-show-pocket','Открыть');
  return true;
 }
 if(act==='e-show-pocket'){route.go('meetings');return true}
 if(act==='e-remove-meeting'){
  const all=entries();if(!all[i])return true;
  undo={entry:all[i],i};all.splice(i,1);lib.extra.pocket=all;flush();refresh('[data-act=e-remove-meeting],.e-meet-title a');toast('Встреча убрана','e-undo','Вернуть');return true;
 }
 if(act==='e-undo'&&undo){
  const all=entries();if(!exists(undo.entry))all.splice(undo.i,0,undo.entry);
  lib.extra.pocket=all;undo=null;flush();refresh('[data-act=e-remove-meeting]');feedback('Встреча возвращена');return true;
 }
 if(r.page!=='when'||!draft)return false;
 if(act==='e-date'){dateCode=v;el('#e-day').value=rawDate(v);highlight('date',v);showTime();return true}
 if(act==='e-hour'){timeCode=v;el('#e-hour').value=v;highlight('hour',v);showTime();return true}
 if(act==='e-occasion')draft.occasion=v;
 else if(act==='e-paper')draft.paper=v;
 else if(act==='e-remove')draft.when.splice(i,1);
 else if(act==='e-add'){
  const t=future();
  if(!valid(t)){notice('Проверь дату и время.');return true}
  if(t<=townTime()){notice('Это время уже прошло. Предложи более позднее.');return true}
  if(draft.when.includes(t)){notice('Этот вариант уже в приглашении.');return true}
  if(draft.when.length>=3)return true;
  draft.when.push(t);draft.when.sort();
 }else if(act==='e-commit'){
  lib.extra.event=sanitize(draft);draft=null;flush();
  const prev=history.state?.from||'';
  if(prev.startsWith('invite/')&&lib.plan.length)route.go(invitation(lib.plan,undefined,true,'plan'),true);
  else if(prev.split('?')[0]==='plan')route.back('plan');
  else route.go('plan',true);
  return true;
 }else return false;
 const focus=['e-paper','e-occasion'].includes(act)?'[data-act='+act+'][data-val="'+v+'"]':draft.when.length>=3?'[data-act=e-remove]':'#e-add';
 refresh(focus);
 if(act==='e-add'&&draft.when.length<3)notice('Добавлено · '+full(dateCode+'-'+timeCode.replace(':','')));
 return true;
}
