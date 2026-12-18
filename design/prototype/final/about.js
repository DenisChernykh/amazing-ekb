import {db,esc,btn,el,link,icon,asset,external,post,places,place,posts,photo,imageAt,hrefFor,locationOf,two,count,pubCount,nums,cat} from '../assets/core.js';
import {eyebrow,avatar,heading,markCity,textLink,primary,control,small,tag,compactPlace,meta} from './ui.js';
import {lines} from './reader.js';
import {shell,patchLink} from './library.js';

const channel='https://t.me/tanya_strelchuk_blog_ekb';
export function about(){
 const source=post['telegram-288'];
 const quote=lines(source).find(t=>t.includes('подругой Надей'));
 return shell(`<div class="profile">
 <div class="profile-title">${eyebrow('О проекте Amazing EKB')}<h1>Таня <em>Стрельчук</em></h1></div>
 <figure><div class="portrait">${photo(imageAt(place['pankoff-bakery'],4),'Таня с чашкой кофе в Pankoff Bakery','',false,true,'50% 26%')}${markCity()}</div>
 <figcaption>${textLink('place/pankoff-bakery','Pankoff Bakery','ArrowUpRight')}${meta(source,false)}</figcaption></figure>
 <div class="profile-copy"><p>Этот гид собран по публикациям из проекта «Стрельчук в Екатеринбурге». Таня пишет о городе через маленькие подробности. О чае с клубникой и мятой, запахе пихты после бани, встречах с подругой за кофе.</p>
 ${quote?link('post/telegram-288',`<blockquote>«${esc(quote)}»</blockquote><span>Из обзора Pankoff Bakery ${icon('ArrowUpRight',17)}</span>`,'portrait-quote'):''}
 <div class="tools">${external(channel,'Канал Тани '+icon('ArrowUpRight',18),'primary')}${textLink('archive','Архив обзоров')}</div>
 </div></div>
 <section class="in-print about-guide">${heading('Как читать <em>гид</em>')}<div>
 <h3>Где слова автора?</h3><p>В цитатах и текстах из архива. Короткие описания мест и названия подборок помогают ориентироваться в каталоге. У каждой публикации есть ссылка на оригинал в Telegram или Дзене.</p>
 <h3>Что проверить перед выходом?</h3><p>Цены, акции, расписание и другие условия могли измениться. Сверь их у самого места. Даты в подписях относятся к публикациям.</p>
 <h3>Что сохранится?</h3><p>Закладки, списки, цитаты, посещённые места и заметки видны в этом браузере. Историю можно очистить и отключить.</p>${textLink('my/recent','Управление историей')}
 <div class="about-info">${icon('Info',19)}<p>Локальная версия на материалах каталога от 23 октября 2026 года. В ней ${count(places.length)} и ${pubCount(posts.length)}. Часть материалов доступна только по ссылке на оригинал.</p></div>
 </div></section>
 <section class="quiz-door"><div>${eyebrow('Четыре вопроса от Тани')}<h2>Давно читаешь <em>канал?</em></h2></div>${primary('quiz','Пройти викторину')}</section>`,'about-page');
}

const answersFor=r=>(r.params.get('a')||'').replace(/[^0-3]/g,'').slice(0,db.quiz.length).split('').map(Number);
const relatedPost=['telegram-128','telegram-150','telegram-133','telegram-254'];
const wording=s=>s.replace('Кафу Muru','Кафе Muru').replace('Бистро такие истории','Бистро «Такие истории»');
export function quiz(r){
 const data=db.quiz,answers=answersFor(r),finish=answers.length===data.length&&r.params.get('done')==='1';
 const reveal=answers.length>0&&r.params.get('reveal')==='1'||answers.length===data.length;
 const i=answers.length-(reveal?1:0);
 const correct=(a,index)=>data[index].options[a]===data[index].correctAnswer;
 const score=answers.filter(correct).length;
 const question=data[i],selected=answers[i];
 const header=`<div class="quiz-intro">${avatar()}${eyebrow('Викторина из архива Тани')}</div>`;
 if(finish){
  return shell(header+`<div class="quiz-result"><div>${markCity()}<h1>${score} <em>из ${data.length}</em></h1><p>${score===data.length?'Все ответы верны. Отличная память!':'Четыре повода вернуться к старым публикациям.'}</p>${control('replay','Ещё раз','RotateCcw','secondary')}</div>
  <div>${heading('Что почитать')}${data.map((v,k)=>link('post/'+relatedPost[k],
  `${icon(correct(answers[k],k)?'CircleCheck':'CircleDashed',23)}<span>${esc(v.question)}<b>${esc(wording(v.correctAnswer))}</b></span>${icon('ArrowUpRight',20)}`,'answer-row')).join('')}</div></div>`,'quiz-page');
 }
 return shell(header+`<div class="quiz-progress" role="progressbar" aria-label="Вопросы викторины" aria-valuemin="1" aria-valuemax="${data.length}" aria-valuenow="${i+1}" aria-valuetext="Вопрос ${i+1} из ${data.length}">${data.map((q,n)=>`<i class="${n<=i?'lit':''}"></i>`).join('')}</div>
 <div class="quiz-body"><div><span class="cap">${two(i+1)} / ${two(data.length)}</span><h1>${esc(question.question)}</h1></div>
 <div><div class="quiz-options">${question.options.map((v,n)=>{
  const right=reveal&&correct(n,i),wrong=reveal&&selected===n&&!right;
  return btn('quiz-choice',`<span>${'АБВГ'[n]}</span>${esc(wording(v))}${right||wrong?icon(right?'Check':'X',21):''}`,right?'right':wrong?'wrong':'',`data-n="${n}" ${reveal?'disabled':''}`);
 }).join('')}</div>
 ${reveal?`<div class="quiz-note"><p role="status">${correct(selected,i)?'Верно!':'Ответ Тани — '+esc(wording(question.correctAnswer))+'.'}</p>
 <div class="tools">${control('quiz-next',answers.length===data.length?'Итоги':'Следующий вопрос','ArrowRight')}${textLink('post/'+relatedPost[i],'К обзору','BookOpen')}</div></div>`:''}</div></div>`,'quiz-page');
}
export function authorAction(name,b,{route,refresh}){
 const r=locationOf();
 if(r.page!=='quiz')return;
 const a=answersFor(r);
 if(name==='replay'){route.update('quiz');refresh('[data-act=quiz-choice]');window.scrollTo(0,0)}
 if(name==='quiz-choice'){
  a.push(Number(b.dataset.n));route.update(hrefFor('quiz',{a:a.join(''),reveal:1}));refresh('[data-act=quiz-next]');
  el('.quiz-note').scrollIntoView({block:'nearest',behavior:'instant'});
 }
 if(name==='quiz-next'){
  const end=a.length===db.quiz.length;
  route.update(hrefFor('quiz',{a:a.join(''),done:end?'1':''}));refresh(end?'[data-act=replay]':'[data-act=quiz-choice]');window.scrollTo(0,0);
 }
}
