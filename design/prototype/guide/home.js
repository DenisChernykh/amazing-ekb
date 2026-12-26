import {esc,place,places,post,posts,texts,owner,cat,catIcons,inCat,icon,link,btn,label,photo,imageAt,hrefFor,date,count,search,searchPosts,fragment,highlight,el} from '../assets/core.js';
import {avatar,placeImage,primary,saveButton,textLink,articleLine,eyebrow} from '../final/ui.js';
import {memory} from '../final/state.js';
import {mail,quote,winterTiles} from './season.js';

const clues=['вафли','пихта','бассейн на крыше'];
const weather=()=>Array.from({length:19},(_,i)=>`<i style="--x:${i*39%100}%;--y:${(i*21)%82}%;--wait:${(i%5)*130}ms;--size:${3+i%5}px"></i>`).join('');
function welcome(){
 return `<section class="welcome">
 <div class="cityscape" aria-hidden="true">
  <picture><source media="(max-width:720px)" srcset="street.webp"><img src="tram.webp" fetchpriority="high" width="1774" height="887" alt=""></picture>
  <div class="flurry">${weather()}</div>
 </div>
 <div class="welcome-copy">
  ${link('about',avatar()+'<span>Гид по обзорам <b>Тани Стрельчук</b></span>'+icon('ArrowUpRight',16),'by-tanya')}
  <h1>Куда сходить<br><em>в Екатеринбурге?</em></h1>
  <div class="ask-city">
   <form role="search" class="look" aria-label="Поиск по гиду">
   ${icon('Search',24)}
   <input type="search" id="clue" aria-label="Место или деталь из обзора" placeholder="Место или деталь из обзора" enterkeyhint="search" autocomplete="off" maxlength="96" aria-controls="quick-results">
   ${btn('wipe',icon('X',18),'mini',label('Очистить запрос')+' hidden')}
   <button class="find-go" type="submit" aria-label="Найти">${icon('ArrowRight',24)}</button>
   </form>
   <div id="quick-results" hidden></div>
   <span class="sr" id="quick-voice" role="status"></span>
  </div>
  <div class="try"><span>Например</span>${clues.map(q=>link(hrefFor('search',{q}),q)).join('')}</div>
 </div>
 </section>`;
}
const titleRow=(name,path,title,mark='')=>`<div class="town-title"><h2>${mark}${name}</h2>${textLink(path,title)}</div>`;
export const seasonFront=()=>`<section class="season">${titleRow('Декабрь в городе','collections','Все подборки',icon('Snowflake',34))}${winterTiles()}</section>`;
function index(){
 const shortcuts=['coffee','restaurants','baths','workshops','family','countryside'];
 return `<section class="paths">${titleRow('Места','catalog','Все '+count(places.length))}
 <div class="topics">${shortcuts.map(slug=>link('category/'+slug,icon(catIcons[slug],24)+'<span>'+esc(cat[slug].title)+'</span><small>'+inCat(slug).length+'</small>','town-topic')).join('')}</div></section>`;
}
const deck=[440,270,288,733,128,838,214,541,186,174,150,320,847,303,235,312,223,180,421,648];
let cardNo=0;
function idea(){
 const a=post['telegram-'+deck[cardNo]],p=owner[a.id],path=hrefFor('place/'+p.slug,{ref:a.id});
 return `<div class="idea-photo">${link(path,placeImage(p,'',false), '','aria-label="'+esc(p.title)+'"')}${saveButton(p)}</div>
 <div class="idea-text">
 ${eyebrow('Идея из архива')}
 <div aria-live="polite" aria-atomic="true"><h2>${link(path,esc(p.title))}</h2>
 <blockquote>«${esc(quote(a))}»</blockquote>
 ${link('post/'+a.id,'Таня Стрельчук · '+esc(date(a.date,true))+icon('ArrowUpRight',16),'winter-source')}</div>
 <div class="tools">${mail(p,a.id)}${textLink(path,'О месте')}</div>
 ${btn('another-idea',icon('Shuffle',19)+'Другая идея','paper-link next-idea')}
 </div>`;
}
function updates(){
 const items=posts.filter(a=>a.date&&owner[a.id]&&texts[a.id]).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,4);
 return `<section class="from-blog">${titleRow('Из блога Тани','archive','Все обзоры')}
 <div class="recent-rows">${items.map(a=>articleLine(a)).join('')}</div></section>`;
}
function portrait(){
 return `<section class="portrait-footer">
 <figure>${photo(imageAt(place['pankoff-bakery'],4),'Таня в Pankoff Bakery','',false,false,'50% 27%')}</figure>
 <div>${eyebrow('Об авторе')}<h2>Таня Стрельчук</h2>
 <p>Таня пишет о Екатеринбурге и окрестностях. В её обзорах можно узнать, какие вафли она заказывает в Engels и как они с Денисом лепили кружки в форме кокоса.</p>
 ${textLink('about','О Тане и проекте')}</div>
 </section>`;
}
export const home=()=>welcome()+seasonFront()+index()+'<section class="idea" id="random-place">'+idea()+'</section>'+updates()+portrait();
export function nextCard(){
 cardNo=(cardNo+1)%deck.length;
 const stage=el('#random-place'),action=el('.next-idea',stage),y=action.getBoundingClientRect().top;
 stage.innerHTML=idea();
 const next=el('.next-idea',stage);
 next.focus({preventScroll:true});
 window.scrollBy({top:next.getBoundingClientRect().top-y,behavior:'instant'});
}
function suggest(showExamples=false){
 const field=el('#clue'),q=field.value.trim(),box=el('#quick-results');
 el('[data-act=wipe]').hidden=!field.value;
 box.hidden=!q;
 if(!q){
  box.replaceChildren();el('#quick-voice').textContent='';
  if(showExamples&&matchMedia('(max-width:720px)').matches){
   box.innerHTML=clues.map(word=>link(hrefFor('search',{q:word}),icon('Search',16)+'<span>'+esc(word)+'</span>'+icon('ArrowRight',16),'suggestion example-search')).join('');
   box.hidden=false;
  }
  return;
 }
 const results=search(q),articles=searchPosts(q);
 const hits=results.slice(0,3).map(({p,hit,bodyHit})=>{
  const clue=hit&&bodyHit?fragment(texts[hit.id],q,53):p.description;
  return link(hrefFor('place/'+p.slug,{q,ref:hit?.id}),`<span class="tiny-pic">${placeImage(p)}</span><span><b>${highlight(p.title,q)}</b><small>${highlight(clue,q)}</small></span>${icon('ChevronRight',17)}`,'suggestion');
 });
 if(!hits.length){
  for(const a of articles.slice(0,2)){
   hits.push(link(hrefFor('post/'+a.id,{q}),icon('BookOpen',20)+'<span><b>'+highlight(a.title,q)+'</b><small>'+esc(a.platform)+'</small></span>'+icon('ChevronRight',17),'suggestion'));
  }
 }
 const explain=hits.length?count(results.length)+' · '+articles.length+' в архиве':'Совпадений нет. Попробуй «вафли» или «пихта».';
 el('#quick-voice').textContent=explain;
 box.innerHTML=hits.join('')+(hits.length?textLink(hrefFor('search',{q}),'Все результаты · '+explain):`<p>${explain}</p>${textLink('catalog','Посмотреть все места')}`);
}
// If the keyboard covers the next result, keep both the question and
// the scrollable list above it. Don't move an unfocused page on resize.
function fitSearch(){
 const field=el('#clue'),box=el('#quick-results');
 if(!field||document.activeElement!==field||!box||box.hidden)return;
 const height=window.visualViewport?.height||innerHeight;
 const offset=window.visualViewport?.offsetTop||0;
 const nav=el('.bottom')?.getBoundingClientRect().height||0;
 const form=field.form.getBoundingClientRect();
 const room=Math.max(75,height-nav-form.height-30);
 box.style.setProperty('--search-room',Math.floor(room)+'px');
 const buried=box.getBoundingClientRect().bottom-(height+offset-nav-10);
 const shift=Math.min(form.top-offset-10,buried);
 if(shift>1)window.scrollBy({top:Math.ceil(shift),behavior:'instant'});
}
export function setupSearch(){
 window.visualViewport?.addEventListener('resize',()=>requestAnimationFrame(fitSearch));
 // On a touch in WebKit, blur can land on <main> before a link receives click.
 // Keep the hit target in place until the user taps or tabs outside the search.
 document.addEventListener('pointerdown',e=>{
  const box=el('#quick-results');
  if(box&&!e.target.closest('.ask-city'))box.hidden=true;
 },{passive:true});
 document.addEventListener('focusin',e=>{
  const box=el('#quick-results');
  if(box&&!e.target.closest('.ask-city,main[tabindex="-1"]:focus')&&e.target!==document.body)box.hidden=true;
 });
}
export function mountHome(route,kind){
 const field=el('#clue'),box=el('#quick-results'),shell=el('.ask-city');
 const remember=()=>history.replaceState({...history.state,clue:field.value.trim()},'');
 if(kind==='back'&&typeof history.state?.clue==='string'){
  field.value=history.state.clue.slice(0,96);
  suggest(true);
 }
 box.onclick=e=>{if(e.target.closest('a'))remember()};
 el('.look').onsubmit=e=>{
  e.preventDefault();
  const q=field.value.trim();
  remember();if(q)memory('',q);
  route.go(hrefFor('search',{q}));
 };
 const refresh=()=>{suggest(true);requestAnimationFrame(fitSearch)};
 field.oninput=refresh;
 field.onfocus=field.onclick=()=>{if(box.hidden)refresh()};
 shell.onkeydown=e=>{
  const options=[...box.querySelectorAll('a')];
  if(e.key==='Escape'){
   e.preventDefault();
   field.focus();
   if(box.hidden){field.value='';suggest()}else box.hidden=true;
  }
  if(e.key==='Tab'){
   if(e.shiftKey&&e.target===field)box.hidden=true;
   return;
  }
  if(!['ArrowDown','ArrowUp'].includes(e.key)||!options.length)return;
  e.preventDefault();
  box.hidden=false;
  const direction=e.key==='ArrowDown'?1:-1;
  const next=options.indexOf(e.target)+direction;
  (next<0||next>=options.length?field:options[next]).focus();
 };
}
export function wipe(){
 const field=el('#clue');
 field.value='';suggest(true);field.focus();
}
