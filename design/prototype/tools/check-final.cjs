// Run from design/prototype after starting serve.py. Only loopback requests may leave the page.
const fs=require('node:fs'),assert=require('node:assert/strict');
const {base,launch,localPage,settle}=require('./browser.cjs');
const {diary}=require('./examples.cjs');
const {places,publications,collections,categories,quiz}=require('../data/catalogue.json');
const known=Object.fromEntries(places.map(p=>[p.slug,p]));
const key='amazing-ekb.journal.v1';
const root=base+'final/';
const settled=p=>p.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});
async function prepare(browser,w,h,opts={}){
 const p=await localPage(browser,w,h,{reducedMotion:'reduce',hasTouch:w<700,...opts});
 p.setDefaultTimeout(5500);
 const errors=[],network=[];
 p.on('pageerror',e=>errors.push(String(e)));
 p.on('console',msg=>{if(msg.type()==='error'&&!/failed to load resource|load failed|net::ERR|NS_ERROR/i.test(msg.text()))errors.push(msg.text().slice(0,210))});
 p.on('request',r=>{if(!r.url().startsWith(base)&&!r.url().startsWith('data:'))network.push(r.url())});
 p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
 await p.addInitScript(()=>{
  // Exercise handoffs without browser clipboard permissions or actual navigation.
  Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{if(window.refuseCopy)throw Error('Тест отказа');window.copied=text}}});
  document.addEventListener('click',e=>{const a=e.target.closest('a[target=_blank]');if(a){e.preventDefault();window.handoff={url:a.href,rel:a.rel,target:a.target}}},true);
 });
 const one=s=>p.locator(s).first(),act=a=>one('[data-act="'+a+'"]:visible');
 const say=(what,condition)=>assert.ok(condition,what);
 const ready=async()=>{await p.waitForSelector('#app main h1',{state:'attached'});await settled(p)};
 const go=async(h='home')=>{await p.goto(root+'#'+h);await ready()};
 // Keep tests paced like distinct taps. Do not alter or disable the browser's native history limits.
 const next=async item=>{await (typeof item==='string'?one(item):item).click();await settled(p);await p.waitForTimeout(145)};
 const run=a=>next(act(a));
 const jump=s=>next('a[href="#'+s+'"]:visible');
 const route=prefix=>assert.ok(decodeURI(p.url()).includes('#'+prefix),'Ожидается '+prefix+' · '+decodeURI(p.url()));
 const state=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k))||{},key);
 const back=async()=>{const old=p.url();await run('back');await p.waitForFunction(s=>location.href!==s,old);await settled(p)};
 const closed=async()=>{await p.waitForSelector('#sheet[open]',{state:'hidden'});await settled(p)};
 const submit=async()=>{await next('#sheet [type=submit]');await closed()};
 const hit=async k=>{await p.keyboard.press(k);await settled(p)};
 const y=()=>p.evaluate(()=>scrollY);
 const save=s=>next('.marker[data-slug="'+s+'"]:visible');
 const inspect=async()=>{const delta=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);assert.ok(delta<=1,'Переполнение на '+delta)};
 return {p,errors,network,one,act,say,ready,go,next,run,jump,route,state,back,closed,submit,hit,y,save,inspect};
}
async function exercise(browser,w,h){
 const {p,errors,network,one,act,say,ready,go,next,run,jump,route,state,back,closed,submit,hit,y,save,inspect}=await prepare(browser,w,h);
 const checks=[];
 async function test(name,body){
  try{
   const result=await body();await inspect();
   checks.push({name,pass:true,observed:result||''});
  }catch(e){
   const problem=String(e).split('Call log:')[0].slice(0,500);
   console.log('FAILED',w,name,p.url(),problem);
   checks.push({name,pass:false,observed:problem,url:p.url().replace(root,'')});
   await p.goto('about:blank').catch(()=>{});
  }
 }
 const content=s=>one(s).innerText();
 const mainPlace=s=>next('main .card-link[data-ref="'+s+'"]');
 const openLayer=async name=>{await run(name);await p.waitForSelector('#sheet[open]')};
 const scrollAnchor=async s=>{await one(s).evaluate(n=>n.scrollIntoView({block:'center',behavior:'instant'}));await settled(p);return y()};
 const layoutFocus=()=>p.evaluate(()=>{const t=document.activeElement.getBoundingClientRect();return {y:t.top,ok:t.bottom>0&&t.top>=-1&&t.bottom<=Math.min(window.innerHeight,document.querySelector('.main-nav.bottom').getBoundingClientRect().top||window.innerHeight)+1}});
 await test('Журнал → Бани и термы → Сандуны Урал → обзор → карта',async()=>{
  await go();await jump('category/baths');await mainPlace('sanduny-ural');route('place/sanduny-ural');
  await next('.read-link');route('post/telegram-270');say('Архивный обзор',(await content('.prose')).includes('парения'));
  await next('main a[href*="yandex.ru/maps"]:visible');
  const {url,rel}=await p.evaluate(()=>window.handoff);
  assert.equal(url,known['sanduny-ural'].mapsUrl);assert.ok(rel.includes('noopener'));
  return 'Телеграм № 270, нажатие перехвачено до перехода на Яндекс Карты';
 });
 await test('Журнал → Утро без спешки → Engels → все публикации',async()=>{
  await go();await next('.headline .primary');await mainPlace('engels');
  assert.equal(await p.locator('#writings .article-line').count(),4);
  assert.equal(await p.locator('main a[href*="yandex.ru/maps"]').count(),0);
  await next('#writings [data-post=telegram-791]');route('post/telegram-791');
  await back();route('place/engels');return '4 материала, нет кнопки карты';
 });
 await test('Категория → место → прежний список и положение',async()=>{
  await go();await jump('catalog');await jump('category/coffee');
  await next('[data-act=layout][data-value=frames]');const sel='#dynamic .place-card:last-child .card-link';
  const old=p.url(),start=await scrollAnchor(sel);await next(sel);route('place/');
  await back();assert.equal(p.url(),old);assert.ok(Math.abs(await y()-start)<4,'Потеря прокрутки '+start+' / '+await y());
  return 'Вид фотографий, прокрутка '+Math.round(start)+' px';
 });
 await test('Подборки → подборка → место → прежняя подборка',async()=>{
  await go();await jump('collections');await next('.occasion[href="#collection/utro-bez-speshki"]');
  const sel='#dynamic .place-card:last-child .card-link',start=await scrollAnchor(sel);
  await next(sel);route('place/');await p.goBack();await settled(p);route('collection/utro-bez-speshki');
  assert.ok(Math.abs(await y()-start)<4,'Было '+start+', стало '+await y());
  return 'Назад через историю браузера, '+Math.round(start)+' px';
 });
 await test('Галерея, стрелки, жест, Escape, Back и Forward',async()=>{
  await go('place/sanduny-ural');await openLayer('gallery');await run('slide-next');
  await hit('ArrowRight');assert.match(await content('.folio-no'),/3\s*\/\s*10/);
  if(w<700){
   await p.evaluate(()=>{
    const n=document.querySelector('.projection');
    for(const [event,x] of [['touchstart',254],['touchend',46]]){
     const e=new Event(event,{bubbles:true});
     const finger={clientX:x,clientY:230};
     Object.assign(e,{touches:event==='touchend'?[]:[finger],changedTouches:[finger]});n.dispatchEvent(e);
    }
   });
   assert.match(await content('.folio-no'),/^4/);
  }
  await hit('Escape');await closed();assert.equal(await one('.inline-gallery').getAttribute('data-no'),w<700?'3':'2');
  await openLayer('gallery');await p.goBack();await closed();route('place/sanduny-ural');
  await p.goForward();await p.waitForSelector('#sheet[open] .projection');await run('close-layer');await closed();
  await run('frame-next');
  if(w<700){await openLayer('gallery');await next('.slide-strip [data-no="1"]')}
  else{await next('.negatives [data-no="1"]');await openLayer('gallery')}
  await p.reload();await ready();await p.waitForSelector('#sheet[open] .projection');
  await run('close-layer');await closed();assert.equal(await one('.inline-gallery').getAttribute('data-no'),'1');
  return '10 фотографий, возврат и перезагрузка'+(w<700?', синтетический свайп':'');
 });
 await test('Поиск → точный обзор → подсветка и возврат',async()=>{
  await go();await next('.search-door:visible');await one('#query').fill('доставка вафель');await mainPlace('engels');
  assert.match(p.url(),/ref=telegram-791/);await next('.read-link');route('post/telegram-791');
  assert.ok(await p.locator('main mark').count()>0);await back();await back();
  assert.equal(await one('#query').inputValue(),'доставка вафель');
  await next('[data-act=part][data-value=posts]');await next('.article-line[data-post=telegram-791]');
  route('post/telegram-791');return '3 августа 2026 года, № 791';
 });
 await test('Нет результатов, другой язык, история запросов',async()=>{
  await go('search');await one('#query').fill('зззфыва12');assert.ok(await one('.empty').isVisible());
  await run('clear-query');await one('#query').fill('энгельс');await hit('Enter');
  assert.ok(await one('.card-link[data-ref=engels]').isVisible());
  await next('main .card-link[data-ref=engels]');await back();await run('clear-query');
  assert.ok((await content('.recent-searches')).includes('энгельс'));await run('forget-query');return 'Сохранение и удаление запроса';
 });
 await test('Фильтры, пустая комбинация, сортировка, сброс',async()=>{
  await go('catalog/all');await openLayer('filters');
  await one('input[value=map]').check();await one('#sort').selectOption('many');await submit();
  assert.match(await content('.refine'),/15 мест/);
  const ids=await p.locator('#dynamic .place-card').evaluateAll(list=>list.map(x=>x.dataset.place));
  assert.ok(ids.length&&ids.every(id=>known[id].mapsUrl));assert.ok(ids.every((s,i)=>!i||known[ids[i-1]].publicationIds.length>=known[s].publicationIds.length));
  await next('[data-act=remove-filter][data-value=map]');await run('reset-filters');
  assert.match(await content('.refine'),/58 мест/);await one('#query').fill('Engels');
  await openLayer('filters');await one('input[value=map]').check();
  assert.ok(await one('#sheet [type=submit]').isDisabled());await run('clear-options');await submit();
  assert.ok(await one('[data-place=engels]').isVisible());return '58 → 15 → 58, у Engels доступность карты проверена отдельно';
 });
 await test('Сохранить, перезапустить, убрать и вернуть',async()=>{
  await go('place/engels');await save('engels');await p.reload();await ready();
  assert.equal(await one('[data-act=save][data-slug=engels]').getAttribute('aria-pressed'),'true');
  await jump('my');await save('engels');assert.ok(!(await state()).saved.includes('engels'));
  await run('undo-save');assert.ok((await state()).saved.includes('engels'));await save('engels');
  await p.reload();await ready();assert.ok(!(await state()).saved.includes('engels'));
 });
 await test('Цитата → сохранение → возврат к точному абзацу',async()=>{
  await go('post/telegram-270');await run('pen');
  await next('[data-act=underline][data-num="4"]');await run('quotes');route('my/quotes');
  await next('.saved-quote a');route('post/telegram-270?line=4');await settled(p);
  const pos=await one('[data-line="4"]').boundingBox();
  assert.ok(pos.y<h-70&&pos.y+pos.height>0,'Абзац вне окна');
  await back();await run('remove-quote');assert.equal((await state()).clips.length,0);await run('restore-quote');
  return 'Абзац 5 · '+(await state()).clips[0];
 });
 await test('Заметка, временный черновик, посещение',async()=>{
  await go('place/gussi');await run('been');await openLayer('memo');
  const value='Взять с собой книгу. <дом> & кофе';
  await one('#memo').fill(value);await p.goBack();await closed();await openLayer('memo');
  assert.equal(await one('#memo').inputValue(),value);
  await submit();await p.reload();await ready();
  assert.equal(await content('.journal-memo'),value);
  await jump('my');await jump('my/notes');assert.ok((await content('.written-note')).includes(value));
  await jump('my/been');assert.ok(await one('[data-place=gussi]').isVisible());
  await mainPlace('gussi');await openLayer('memo');await run('erase-note');await closed();
  assert.ok(!(await state()).notes.gussi);return 'Перезагрузка, безопасное отображение текста, удаление';
 });
 await test('Цитата со ссылкой, закрытые заметки, отказ буфера',async()=>{
  await go('my/quotes');await openLayer('share-quote');await run('copy-text');
  assert.ok((await p.evaluate(()=>window.copied)).includes('#post/telegram-270?line=4'));
  await p.evaluate(()=>window.refuseCopy=true);await run('copy-url');
  assert.ok((await content('#copy-result')).includes('вручную'));assert.ok(await one('#share-text').evaluate(x=>x.selectionEnd>x.selectionStart));
  await p.evaluate(()=>window.refuseCopy=false);await hit('Escape');await closed();
 });
 await test('Список, поиск по клавиатуре, состав, порядок, название',async()=>{
  await go('my/lists');await openLayer('new-list');await one('#list-name').fill('Личное имя <номер>');await submit();route('list/');
  await openLayer('add-places');await one('#pick-query').fill('Engels');await hit('Enter');
  assert.ok(await one('#sheet').isVisible());assert.equal(await p.evaluate(()=>document.activeElement.value),'engels');
  await hit('Space');await run('pick-clear');await one('input[name=picked][value=gussi]').check();await submit();
  assert.deepEqual((await state()).lists[0].slugs,['engels','gussi']);
  await run('reorder');await run('lower');await run('unlist');await run('restore-row');await run('reorder');
  assert.deepEqual((await state()).lists[0].slugs,['gussi','engels']);
  await openLayer('rename-list');await one('#list-name').fill('Название только у меня');await submit();
  await p.reload();await ready();assert.equal(await content('main h1'),'Название только у меня');
  await openLayer('share-list');await run('copy-url');
  const path=await p.evaluate(()=>window.copied);
  assert.equal(path,root+'#shared/gussi,engels');await run('close-layer');await closed();
  await p.goto(path);await ready();assert.equal(await p.locator('main .place-card').count(),2);assert.ok(!(await content('main')).includes('Название только'));
  await openLayer('copy-shared');await one('#list-name').fill('Копия');await submit();
  await openLayer('drop-list');await submit();assert.equal((await state()).lists.length,1);
  return 'В ссылке только идентификаторы мест';
 });
 await test('Добавление в список с карточки и копия подборки',async()=>{
  await go('place/sanduny-ural');await openLayer('choose-list');await one('input[name=options]').check();await submit();
  assert.ok((await state()).lists[0].slugs.includes('sanduny-ural'));
  await go('collection/utro-bez-speshki');await openLayer('copy-set');await submit();
  assert.equal((await state()).lists[0].slugs.length,7);
 });
 await test('История, приватный режим и возврат к поиску',async()=>{
  await go('my/recent');assert.ok((await state()).recent.length);
  await openLayer('clear-recent');await submit();assert.equal((await state()).recent.length,0);
  await one('#remember').uncheck();await go('place/engels');assert.equal((await state()).recent.length,0);
  await go('my/recent');await one('#remember').check();
 });
 await test('Ещё идея, пропуск посещённых, похожее место',async()=>{
  await go('ideas');const a=await content('#idea-stage h2');await run('idea-next');const b=await content('#idea-stage h2');assert.notEqual(a,b);
  await run('random');assert.notEqual(await content('#idea-stage h2'),b);
  await one('#idea-theme').selectOption('utro-bez-speshki');await one('#fresh').check();
  const from=p.url();assert.ok(!from.includes('p=gussi'));await next('.idea-page .photo-lens');route('place/');
  await next('.related-places .card-link');await back();await back();assert.equal(p.url(),from);
 });
 await test('План встречи, четвёртый вариант, точный обзор, ответ',async()=>{
  await go('plan');await one('#lookup').fill('доставка вафель');
  await next('.proposal button[data-slug=engels]');await run('clear-lookup');
  for(const s of ['gussi','sky','sanduny-ural'])await next('.proposal button[data-slug='+s+']');
  await next('[data-act=swap-idea][data-slug=gussi]');await closed();
  assert.deepEqual((await state()).plan,['engels','sanduny-ural','sky']);
  await next('.ticket a');route('invite/');assert.equal(await p.locator('[data-act=vote]').count(),0);
  await openLayer('share-invite');await run('copy-url');const url=await p.evaluate(()=>window.copied);
  assert.equal(url,root+'#invite/engels,sanduny-ural,sky?refs=telegram-791');await run('close-layer');await closed();
  const other=await prepare(browser,w,h);
  try{
   await other.p.goto(url);await other.ready();
   assert.equal(await other.one('.choice .reply-buttons a').getAttribute('href'),'#post/telegram-791');
   await other.run('vote');await other.run('answer');await other.run('copy-text');
   assert.match(await other.p.evaluate(()=>window.copied),/Engels/);assert.ok(!(await other.state()).saved?.length);
   assert.deepEqual(other.network,[]);assert.deepEqual(other.errors,[]);
  }finally{await other.p.close()}
  await back();await run('clear-plan');assert.equal((await state()).plan.length,0);
  return 'Ссылка открыта в чистом сеансе. Без отправки и записи в системный буфер';
 });
 await test('Свой абзац в приглашении, смена плана и личные записи',async()=>{
  await go('search?q=доставка+вафель&part=posts');
  const result=one('#dynamic [data-post=telegram-791]');
  assert.match(await result.innerText(),/доставку/i);assert.match(await result.innerText(),/лисичками/i);
  await go('plan');
  await one('#lookup').fill('доставка вафель');
  await next('.proposal button[data-slug=engels]');await next('.ticket a');
  await openLayer('choose-quote');
  await one('#phrase-query').fill('неттакогоабзаца');
  assert.ok(await one('.no-phrase').isVisible());
  await run('phrase-reset');await one('#phrase-query').fill('пармезан');
  await hit('Enter');
  const selected=one('[data-ref="telegram-791.2"].phrase');
  assert.ok(await selected.evaluate(n=>n===document.activeElement));
  await hit('Enter');await closed();
  assert.ok(p.url().includes('refs=telegram-791.2'));
  assert.equal((await state()).planRefs.engels,'telegram-791.2');
  assert.match(await content('.mini-review'),/лисичками/);
  await openLayer('share-invite');await run('copy-url');
  const url=await p.evaluate(()=>window.copied);
  assert.equal(url,root+'#invite/engels?refs=telegram-791.2');
  await run('close-layer');await closed();
  await p.reload();await ready();
  await openLayer('choose-quote');await next('.phrase[data-ref="telegram-809.1"]');await closed();
  assert.match(await content('.mini-review'),/инжиром/i);
  await run('edit-plan');route('plan');await next('.ticket a');
  assert.ok(p.url().includes('refs=telegram-809.1'));
  await go('my/quotes');await next('.quote-actions a');
  assert.ok(p.url().includes('invite/sanduny-ural?preview=1&refs=telegram-270.4'));
  await openLayer('edit-plan');await run('close-layer');await closed();
  assert.deepEqual((await state()).plan,['engels']);
  await openLayer('edit-plan');await submit();route('plan');
  assert.deepEqual((await state()).plan,['sanduny-ural']);
  assert.equal((await state()).planRefs['sanduny-ural'],'telegram-270.4');
  await run('clear-plan');
  return 'Из 54 абзацев Engels выбран абзац с лисичками. Ссылка содержит только место и ключ абзаца. Новый план заменил первый только после подтверждения.';
 });
 await test('Демонстрационная карта, типы мест и отсутствие геопозиции',async()=>{
  await go('catalog');await jump('map');await next('.map-dot[data-key=t3]');assert.equal(await content('.pin-caption h2'),'Акварельный причал');
  await next('.pin-list [data-key=t4]');assert.equal(await one('.map-dot[data-key=t4]').getAttribute('aria-pressed'),'true');
  await next('[data-act=district][data-key="Прогулки"]');assert.equal(await p.locator('.map-dot').count(),2);
  await run('next-point');assert.equal(await content('.pin-caption h2'),'Смотровая башня');await run('geo-test');
  assert.ok(await one('.map-error').isVisible());await run('geo-test');assert.ok(!await one('.map-error').isVisible());
 });
 await test('Архив, источники, видео, нет текста или фотографии',async()=>{
  await go();await jump('archive');await next('[data-act=format][data-value=reading]');assert.match(await content('.arch-meta'),/66 /);
  await one('#source').selectOption('dz');assert.ok(await one('.empty').isVisible());
  await run('reset-all');assert.match(await content('.arch-meta'),/244 /);const n=await p.locator('.article-line').count();
  await run('more');assert.ok(await p.locator('.article-line').count()>n);
  await next('[data-act=format][data-value=video]');await next('main .article-line');
  assert.ok(await one('.external-only').isVisible());assert.match(await one('.original').getAttribute('href'),/^https:\/\//);
  await go('place/donna-olivia');assert.ok(await one('.blank-cover').isVisible());await next('.read-link');assert.ok(await one('.external-only').isVisible());
  return '244 публикации, 66 текстов, отдельный сценарий Donna Olivia';
 });
 await test('Продолжение списка с клавиатуры, выдача и возврат',async()=>{
  for(const [page,kind] of [['catalog/all?view=frames','.place-card .card-link'],['search?q=дети','.place-card .card-link'],['search?q=дети&part=posts','.article-line'],['archive','.article-line']]){
   await go(page);
   const nodes=p.locator('#dynamic '+kind);
   assert.equal(await nodes.count(),18);
   await nodes.first().evaluate(n=>window.previousRow=n);
   await act('more').focus();await hit('Enter');await settled(p);
   const length=await nodes.count();
   assert.ok(length>18&&length<=36);
   assert.ok(await nodes.first().evaluate(n=>n===window.previousRow));
   const row=nodes.nth(18),to=await row.getAttribute('href');
   assert.ok(await row.evaluate(n=>document.activeElement===n));
   assert.ok((await layoutFocus()).ok,JSON.stringify(await layoutFocus()));
   await hit('Enter');await ready();
   assert.ok(p.url().includes(to.split('?')[0]));
   await back();
   assert.equal(await nodes.count(),length);
   assert.equal(await nodes.nth(18).getAttribute('href'),to);
   assert.ok(await nodes.nth(18).evaluate(n=>document.activeElement===n));
   const actual=await nodes.evaluateAll(items=>items.map(n=>n.getAttribute('href')));
   const monthly=await p.locator('.month').allTextContents();
   assert.equal(new Set(actual).size,actual.length);
   await p.reload();await ready();
   assert.deepEqual(await nodes.evaluateAll(items=>items.map(n=>n.getAttribute('href'))),actual);
   assert.deepEqual(await p.locator('.month').allTextContents(),monthly);
  }
  return 'В каталоге, поиске мест, поиске публикаций и архиве фокус остался на 19-й ссылке. Строки и заголовки сохранились после перезагрузки.';
 });
 await test('Автор и викторина, повторная попытка',async()=>{
  await go();await next('.signature:visible');route('about');await jump('quiz');
  for(const q of quiz){const i=q.options.indexOf(q.correctAnswer);await next('[data-act=quiz-choice][data-n="'+i+'"]');assert.ok(await one('.right').isVisible());await run('quiz-next')}
  assert.match(await content('.quiz-result h1'),/4 из 4/);await run('replay');await run('quiz-choice');assert.ok(await one('.wrong').isVisible());
 });
 await test('Клавиатура, дублирующиеся ссылки и фокус',async()=>{
  await go();await one('.headline .primary').focus();await hit('ArrowRight');
  assert.ok(await one('.headline .primary').evaluate(n=>n===document.activeElement));
  await hit('Control+k');route('search');assert.ok(await one('#query').evaluate(n=>n===document.activeElement));
  await go('place/sanduny-ural');const link='#writings .article-line[data-post=telegram-270]';
  await scrollAnchor(link);await one(link).focus();await hit('Enter');await back();assert.ok(await one(link).evaluate(n=>n===document.activeElement));
  assert.ok((await layoutFocus()).ok);assert.equal(await p.getByRole('link',{name:/Открыть обзор · Лайфхак/}).count(),1);
 });

 await test('Чтение, все совпадения, сохранение позиции и настроек',async()=>{
  await go('post/telegram-270?q=пихта');await run('jump');
  const first=await one('mark.current-hit').textContent();
  assert.match(first,/пихт/iu);
  const count=await p.locator('.paragraph mark').count();assert.equal(count,5);
  const top=()=>one('mark.current-hit').evaluate(m=>m.getBoundingClientRect().top);
  const start=await top();
  await openLayer('reading');await next('#sheet label:has([value=book])');await next('#sheet label:has([value=large])');
  assert.equal(await one('.read-preview .prose').getAttribute('data-size'),'large');
  await submit();
  assert.ok(Math.abs(await top()-start)<32);
  assert.deepEqual((await state()).reading,{size:'large',face:'book'});
  assert.ok(await one('.reading .prose').evaluate(el=>getComputedStyle(el).fontFamily.includes('Playfair')&&parseFloat(getComputedStyle(el).fontSize)>=25));
  await run('pen');assert.equal(await one('mark.current-hit').textContent(),first);
  assert.equal(await act('jump').getAttribute('data-cursor'),'1');
  const visible=await one('.paragraph:has(.current-hit) button').evaluate(el=>{
   const r=el.getBoundingClientRect(),bar=document.querySelector('.reading-bar').getBoundingClientRect();
   return r.top>=bar.bottom-1&&r.bottom<(document.querySelector('.bottom')?.getBoundingClientRect().top||innerHeight);
  });
  assert.ok(visible,'Кнопка закрепления длинного абзаца осталась за экраном');
  await next('.paragraph:has(.current-hit) button');
  assert.match(await one('.current-hit').textContent(),/пихт/iu);
  for(let j=1;j<=count;j++){
   await run('jump');
   assert.equal(await act('jump').getAttribute('data-cursor'),String(j%count+1));
   const y=await top();assert.ok(y>58&&y<h-75,String(y));
  }
  assert.equal(await one('mark.current-hit').textContent(),first);
  await p.reload();await ready();
  assert.equal(await one('.reading .prose').getAttribute('data-face'),'book');
  await openLayer('reading');await next('#sheet label:has([value=plain])');
  await hit('Escape');await closed();assert.equal((await state()).reading.face,'book');
  await openLayer('reading');await next('#sheet label:has([value=plain])');
  await next('#sheet label:has([value=normal])');await submit();
  assert.deepEqual((await state()).reading,{size:'normal',face:'plain'});
  return 'Все пять вхождений в тексте. Чтение с увеличением и сохранение абзаца с того же места. Шрифт восстановлен после перезагрузки, отмена не меняет его.';
 });

 await test('На потом, видео без места и возврат в архив',async()=>{
  await go('post/telegram-823');
  assert.equal(await p.locator('.reading-bar,.at-place').count(),0);
  assert.match(await content('main h1'),/823/);assert.match(await content('.original'),/0:59/);
  assert.doesNotMatch(await content('main'),/требуется прослушивание/);
  await next('.original');assert.equal((await p.evaluate(()=>window.handoff)).url,'https://t.me/tanya_strelchuk_blog_ekb/823');
  const verifyCount=async()=>{const s=await state(),n=s.later.length+s.saved.length;
   assert.deepEqual(await p.locator('.main-nav .saved-count').evaluateAll(xs=>xs.map(e=>e.hidden?'':e.textContent)),[0,1].map(()=>n?String(n):''));
  };
  await run('later');await verifyCount();await run('go-later');await ready();
  route('archive?format=later');
  assert.deepEqual((await state()).later,['telegram-823']);
  await go('post/telegram-270');await run('later');await p.reload();await ready();
  assert.equal(await act('later').getAttribute('aria-pressed'),'true');
  assert.deepEqual((await state()).later,['telegram-270','telegram-823']);
  await go('my');await verifyCount();await next('.later-row');await ready();
  assert.deepEqual(await p.locator('#dynamic .article-line').evaluateAll(xs=>xs.map(x=>x.dataset.post)),['telegram-270','telegram-823']);
  await one('#source').selectOption('dz');assert.ok(await one('.empty').isVisible());
  await one('#source').selectOption('');await one('#query').fill('823');await settled(p);
  assert.equal(await p.locator('.article-line').count(),1);
  await run('clear-query');await next('.article-line[data-post="telegram-823"]');
  await run('later');await back();
  await p.waitForSelector('.article-line:focus');assert.equal(await one('.article-line:focus').getAttribute('data-post'),'telegram-270');
  await next('.article-line');await run('later');await back();
  assert.equal(await one('[data-act=reset-all]').isVisible(),true);
  assert.deepEqual((await state()).later,[]);await verifyCount();
  await run('reset-all');assert.match(await content('.arch-meta'),/244 /);
  return 'Из двух публикаций можно выбрать одну по номеру. После снятия последней закладки доступен весь архив. Переход наружу перехвачен до навигации.';
 });

 await p.close();
 return {width:w,height:h,checks,errors,network,pass:!errors.length&&!network.length&&checks.every(x=>x.pass)};
}
async function run(engine){
 const browser=await launch(engine);
 const report={engine,version:browser.version(),screens:[]};
 try{
  for(const dimensions of [[390,844],[1440,960]]){
   const result=await exercise(browser,...dimensions);
   report.screens.push(result);
   console.log(engine,dimensions,result.checks.filter(x=>x.pass).length+'/'+result.checks.length,JSON.stringify(result.errors).slice(0,350),result.network);
  }
 }finally{await browser.close()}
 fs.writeFileSync('verification/flows-'+engine+'.json',JSON.stringify(report,null,1)+'\n');
 if(report.screens.some(r=>!r.pass))process.exitCode=1;
}
(async()=>{for(const engine of process.argv.slice(2).length?process.argv.slice(2):['chromium','webkit','firefox'])await run(engine)})().catch(e=>{console.error(e);process.exitCode=1});
