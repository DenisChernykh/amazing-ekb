const fs=require('node:fs'),assert=require('node:assert/strict');
const {base,launch,localPage,settle}=require('./browser.cjs');
const {diary}=require('./examples.cjs');
const {places,categories,collections,publications}=require('../data/catalogue.json');
const {join}=require('node:path');
const key='amazing-ekb.journal.v1',root=base+'final/';
const step=async p=>p.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});
async function audit(engine){
 const b=await launch(engine),report={engine,version:b.version(),checks:[],problems:[]};
 async function test(name,fn,normal=true,w=320,h=568,reducedMotion='reduce'){
  const p=await localPage(b,w,h,{hasTouch:w<700,reducedMotion});
  const errors=[];
  p.on('pageerror',e=>errors.push(String(e)));
  p.on('request',r=>{if(!r.url().startsWith(base)&&!r.url().startsWith('data:'))errors.push('Внешний запрос · '+r.url())});
  if(normal)p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
  const one=s=>p.locator(s).first(),act=a=>one('[data-act="'+a+'"]:visible');
  const ready=async()=>{await p.waitForSelector('main h1',{state:'attached'});await step(p)};
  const go=async s=>{await p.goto(root+'#'+s);await ready()};
  const click=async s=>{await (typeof s==='string'?one(s):s).click();await step(p)};
  const run=a=>click(act(a));
  const shut=async()=>{await p.waitForSelector('#sheet[open]',{state:'hidden'});await step(p)};
  const snap=async label=>{if(engine==='webkit'&&process.env.KEEP_STATES==='1'){
   await settle(p,190);
   await p.screenshot({path:'screenshots/iterations/guide-edge-'+label+'-'+p.viewportSize().width+'.jpg',quality:91});
  }};
  const state=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  try{
   const observed=await fn({p,act,one,click,run,go,ready,shut,snap,state});
   assert.equal(errors.length,0,errors.slice(0,4).join('\n'));
   report.checks.push({name,observed,pass:true});console.log(engine,'OK',name);
  }catch(e){
   const problem=String(e).slice(0,550);
   report.checks.push({name,observed:problem,pass:false});report.problems.push(...errors,problem);
   console.log(engine,'FAIL',name,problem,errors.slice(0,3));
  }finally{await p.close()}
 }
 try{
  await test('Поисковые слова и формы',async({go,p})=>{
   await go('search');
   const result=await p.evaluate(async()=>{
    const {search,searchPosts,highlight,terms}=await import('../assets/core.js');
    const queries=['дети','с ребёнком','баня','спа','пихта','люстра','вафли лосось','вафли с лососем','доставка вафель','пенное облако','гусси','энгелс','пихта краб','вафли с инжиром','лисички вафли','пармезан вафли','видеокружок 823'];
    return {matches:Object.fromEntries(queries.map(q=>[q,search(q).map(m=>[m.p.slug,m.hit?.id])])),
     names:searchPosts('гусси').map(a=>a.id),falseText:['дети','баня','спа','вафли'].map(q=>highlight('сидеть будет зайдёт детали банкет спасибо вафельный халат',q))};
   });
   const a=result.matches;
   assert.deepEqual(a['дети'],a['с ребёнком']);
   assert.ok(result.falseText.every(t=>!t.includes('<mark>')));
   assert.deepEqual(a['вафли лосось'],a['вафли с лососем']);
   assert.deepEqual(a['пармезан вафли'],[['engels','telegram-791']]);
   assert.equal(a['лисички вафли'][0][0],'engels');
   assert.equal(await p.evaluate(async()=>{const {searchPosts}=await import('../assets/core.js');return searchPosts('видеокружок 823')[0].id}),'telegram-823');
   assert.deepEqual(a['доставка вафель'],[['engels','telegram-791']]);
   assert.equal(a['пихта'].length,3);assert.equal(a['люстра'][0][0],'gussi');assert.equal(a['пихта краб'][0][0],'sanduny-ural');
   assert.equal(a['вафли с инжиром'][0][1],'telegram-809');assert.equal(a['пенное облако'][0][0],'sanduny-ural');
   assert.ok(!a['баня'].some(([s])=>s==='art-banket'));
   assert.ok(result.names.length>=2);return Object.fromEntries(Object.entries(a).map(([q,v])=>[q,v.length]));
  });
  await test('Весь локальный каталог, все ссылки и фотографии',async({go,p})=>{
   await go('home');
   const result=await p.evaluate(async()=>{
    const c=await import('../assets/core.js');
    const {venue,story}=await import('./reader.js'),{directory}=await import('./library.js');
    const screen=(page,id)=>({page,id,key:page+'/'+id,params:new URLSearchParams()});
    const bucket=document.createElement('template');
    const urls=new Set(),covers=new Set(),bad=[],paths=new Set(),missing=[];
    let n=0;
    function check(s,html,origin){
     n++;bucket.innerHTML=html;const dom=bucket.content;
     if(!dom.querySelector('h1')||dom.querySelector('h1').textContent.length<1)missing.push(s.id);
     if(origin&&dom.querySelector('a.original')?.getAttribute('href')!==origin)bad.push(s.id);
     for(const a of dom.querySelectorAll('a')){
      const href=a.getAttribute('href');
      if(href.startsWith('#')){paths.add(href);continue}
      urls.add(href);
      if(!href.startsWith('https://')||!a.rel.includes('noopener')||!a.rel.includes('noreferrer')||a.target!=='_blank')bad.push(href);
     }
     for(const img of dom.querySelectorAll('img')){covers.add(img.getAttribute('src'));if(!img.hasAttribute('alt'))bad.push('alt '+s.id)}
    }
    for(const p of c.places){const r=screen('place',p.slug);check(r,venue(r));if(p.mapsUrl&&bucket.content.querySelector('.spot-ctas a[target]')?.getAttribute('href')!==p.mapsUrl)bad.push(p.slug)}
    for(const a of c.posts){const r=screen('post',a.id);check(r,story(r),a.url)}
    for(const k of c.cats){const r=screen('category',k.slug);check(r,directory(r))}
    for(const s of c.sets){const r=screen('collection',s.slug);check(r,directory(r))}
    for(const href of paths){
     const [page,id]=href.slice(1).split('?')[0].split('/');
     const owner={place:c.place,post:c.post,category:c.cat,collection:c.setBy}[page];
     if(owner&&!owner[id])bad.push(href);
    }
    for(const k of Object.keys(c.db.files)){covers.add(c.src(k));covers.add(c.src(k,true))}
    const images=[...covers];
    for(let i=0;i<images.length;i+=7){
     await Promise.all(images.slice(i,i+7).map(async src=>{
      const img=new Image;img.src=src;
      try{await img.decode();if(!img.naturalWidth)bad.push(src)}catch{bad.push(src)}
     }));
    }
    return {rendered:n,urls:urls.size,images:images.length,paths:paths.size,bad,missing};
   });
   assert.equal(result.rendered,places.length+publications.length+categories.length+collections.length);
   assert.deepEqual(result.bad,[]);assert.deepEqual(result.missing,[]);
   return result;
  },true,390,844);
  await test('Имитатор Telegram, безопасные поля и кнопка Назад',async({p,go,run,click,one,shut,snap,state})=>{
   await p.addInitScript(()=>{
    window.Telegram={WebApp:{
     safeAreaInset:{top:32,bottom:24,left:0,right:0},contentSafeAreaInset:{top:24},
     BackButton:{show:()=>window.visibleBack=true,hide:()=>window.visibleBack=false,onClick:cb=>window.hostClick=cb},
     ready:()=>window.initReady=true,onEvent:(ev,cb)=>{window[ev]=cb}
    }};
   });
   await go('home');
   assert.ok(await p.evaluate(()=>window.initReady&&!window.visibleBack));
   assert.ok((await one('.brand-line').boundingBox()).y>=56);
   await click('a[href="#category/baths"]');await click('.card-link[data-ref=sanduny-ural]');
   await run('gallery');await run('slide-next');await p.evaluate(()=>window.hostClick());await shut();
   assert.equal(await one('.inline-gallery').getAttribute('data-no'),'1');
   await p.evaluate(()=>window.hostClick());await p.waitForURL('**/#category/baths');
   await go('place/sanduny-ural');await run('memo');await one('#memo').fill('Черновик с клавиатурой');
   await p.setViewportSize({width:320,height:330});await settle(p,320);await snap('keyboard');
   const rect=await one('#memo').boundingBox(),foot=await one('.sheet-foot').boundingBox();
   assert.ok(rect.y>=46&&rect.y+rect.height<=foot.y+2,'Размер поля '+JSON.stringify({rect,foot}));
   await p.evaluate(()=>window.hostClick());await shut();
   await p.setViewportSize({width:320,height:568});await run('choose-list');await one('#list-name').fill('Какой долгий и очень интересный день в городе');
   await p.setViewportSize({width:320,height:330});await settle(p,210);await snap('input');
   const name=await one('#list-name').boundingBox(),foot2=await one('.sheet-foot').boundingBox();
   assert.ok(name.y>=45&&name.y+name.height<=foot2.y+2,JSON.stringify({name,foot2}));
   await p.setViewportSize({width:320,height:568});await click('#sheet button[type=submit]');await shut();
   await go('list/'+(await state()).lists[0].id);await run('add-places');await one('#pick-query').fill('Engels');
   await p.setViewportSize({width:320,height:330});await settle(p,210);await snap('picker');
   const row=await one('.pick-option').boundingBox(),foot3=await one('.sheet-foot').boundingBox();
   assert.ok(row.y>=48&&row.y+36<foot3.y,'Список '+JSON.stringify({row,foot3}));
   return 'Служебные поля 56/24 px, окно 320 × 568 → 320 × 330, три формы';
  });

  await test('Нет сети, недоступное хранилище и ошибка фотографии',async({go,one,p,state,snap,run})=>{
   await p.addInitScript(()=>{Storage.prototype.setItem=function(){throw new DOMException('Локальный тест квоты','QuotaExceededError')}});
   await p.route('**/assets/photos/*',r=>r.abort());
   await go('place/sanduny-ural');await run('save');
   await p.waitForSelector('.hero-photo .no-photo');
   await p.context().setOffline(true);await p.waitForFunction(()=>!navigator.onLine);
   await p.waitForFunction(()=>document.getElementById('status-line').textContent.includes('Нет сети'));
   const text=await one('#status-line').innerText();
   assert.ok(text.includes('до перезагрузки'));await snap('offline');
   await p.context().setOffline(false);await p.waitForFunction(()=>navigator.onLine);await step(p);
   assert.ok(!(await one('#status-line').innerText()).includes('Нет сети'));
   return text;
  },false,390,844);
  await test('Запуск, сбой данных и повторная попытка',async({p,run,one,ready,snap})=>{
   let answer=null;
   await p.route('**/data/catalogue.json',async r=>{if(answer===null){answer=r;return}await r.continue()});
   await p.goto(root,{waitUntil:'domcontentloaded'});
   await p.waitForSelector('.boot [role=status]');await snap('loading');
   if(!answer)await p.waitForTimeout(500);
   await answer.fulfill({status:503,contentType:'application/json',body:'{}'});
   await p.waitForSelector('[data-act=retry]');await snap('failure');
   await run('retry');await p.waitForSelector('#issue');await ready();
   assert.ok(await one('.headline').isVisible());return 'Имитирован HTTP 503 для локального JSON, затем повторный запрос к серверу';
  },false,390,844);
  await test('Содержимое и навигация на очень коротком экране',async({p,go,one,run,click,state})=>{
   await p.addInitScript(({key,d})=>localStorage.setItem(key,JSON.stringify(d)),{key,d:diary});
   await go('my');const last=p.locator('.notebook-panel .marker').last();
   await last.focus();await p.keyboard.press('Enter');await step(p);
   const info=await p.evaluate(()=>{
    const t=document.activeElement,b=t.getBoundingClientRect(),f=document.querySelector('.bottom').getBoundingClientRect();
    return {act:t.dataset.act,top:b.top,bottom:b.bottom,bar:f.top};
   });
   assert.ok(info.act==='save'&&info.top>=0&&info.bottom<=info.bar+1,JSON.stringify(info));
   await go('plan');await run('clear-plan');assert.ok(await one('#lookup').evaluate(n=>n===document.activeElement));
   await go('place/sanduny-ural');await one('.related-places .card-link').focus();
   await p.keyboard.press('ArrowRight');assert.ok(!p.url().includes('frame='));
   await go('my/lists');await run('new-list');
   await one('#list-name').fill('Я'.repeat(52));await click('#sheet button[type=submit]');await p.waitForSelector('.personal-list h1');await step(p);
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);
   return 'Соседняя закладка видна, фокус в поиске, 52 буквы без пробелов';
  });
  await test('Черновик, сброс правок и отмена удаления записи',async({go,p,run,one,shut,state,click,act,snap})=>{
   await go('place/engels');await run('memo');
   await one('#memo').fill('Сохранённая запись');await click('#sheet button[type=submit]');await shut();
   await run('memo');await one('#memo').fill('Поправка');await p.goBack();await shut();await run('memo');
   assert.equal(await one('#memo').inputValue(),'Поправка');assert.equal(await act('erase-note').count(),0);
   await snap('draft');await run('cancel-edit');assert.equal(await one('#memo').inputValue(),'Сохранённая запись');
   await one('#memo').fill('');assert.ok(await one('#sheet button[type=submit]').isDisabled());
   await run('cancel-edit');await p.keyboard.press('Escape');await shut();
   await go('my/notes');await run('memo');await run('erase-note');await shut();
   assert.equal((await state()).notes.engels,undefined);
   assert.ok(await one('.notebook-panel .empty a').evaluate(n=>n===document.activeElement));
   await run('recover-note');assert.equal((await state()).notes.engels,'Сохранённая запись');
   assert.ok(await act('memo').evaluate(n=>n===document.activeElement));
   return '«Сбросить правки» вернуло прежний текст. После удаления доступно «Вернуть».';
  });
  await test('Абзац вместе с местом и приглашением',async({p,go,act,run,one,shut,click,snap})=>{
   await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async v=>{window.copy=v}},configurable:true}));
   await go('search?q=пармезан+вафли');await click('.card-link[data-ref=engels]');await run('share');
   await run('copy-url');const placeUrl=await p.evaluate(()=>window.copy);
   assert.equal(placeUrl,root+'#place/engels?ref=telegram-791&line=2');await run('close-layer');await shut();
   await run('propose');await go('plan');await click('.ticket a');await run('share-invite');await run('copy-url');
   const invite=await p.evaluate(()=>window.copy);
   assert.equal(invite,root+'#invite/engels?refs=telegram-791.2');
   const other=await localPage(b,390,844);
   try{
    await other.goto(invite);await other.waitForSelector('.mini-review');
    assert.match(await other.locator('.mini-review').innerText(),/пармезаном/);
    await other.locator('.reply-buttons a').click();await other.waitForSelector('[data-line="2"].outlined');
    assert.match(other.url(),/telegram-791\?line=2/);await step(other);
    const rect=await other.locator('.outlined').boundingBox();assert.ok(rect.y>70&&rect.y+rect.height<776,JSON.stringify(rect));
    await other.goto(placeUrl);await other.waitForSelector('.passage');
    assert.match(await other.locator('.passage').innerText(),/пармезаном/);
    assert.equal(await other.locator('.read-link').getAttribute('href'),'#post/telegram-791?line=2');
    assert.ok(!other.url().includes('q='));
   }finally{await other.close()}
   return 'Место, приглашение и публикация № 791 открывают вафли с лисичками. Внешние запросы отключены.';
  },true,390,844);
  await test('Поиск и фокус после уменьшения высоты',async({p,go,one,run,click,shut,snap})=>{
   await p.addInitScript(({key,diary})=>{localStorage.setItem(key,JSON.stringify(diary));window.Telegram={WebApp:{safeAreaInset:{top:32,bottom:24},contentSafeAreaInset:{top:24}}}},{key,diary});
   await go('search');await one('#query').fill('пихта');
   await p.setViewportSize({width:320,height:330});await settle(p,115);await p.keyboard.press('Enter');await settle(p,220);
   const check=async()=>{
    const [box,q]=await Promise.all([one('#dynamic .card-link').boundingBox(),one('.query-shell').boundingBox()]);
    assert.ok(box.y>=q.y+q.height-1,JSON.stringify({box,q}));
   };
   await check();await snap('enter');await p.keyboard.press('Enter');await p.waitForSelector('.location-page');
   await p.setViewportSize({width:320,height:568});await p.goBack();await p.waitForSelector('.query-shell');await settle(p,250);await check();
   await go('place/engels');await run('choose-list');await one('#list-name').fill(diary.lists[0].name);
   await p.setViewportSize({width:320,height:330});await settle(p,180);await p.keyboard.press('Enter');await settle(p,220);
   const rect=await one('.form-error').boundingBox(),bottom=await one('.sheet-foot').boundingBox();
   assert.ok(rect.height>0&&rect.y+rect.height<=bottom.y+2,JSON.stringify({rect,bottom}));await snap('duplicate');
   return 'Первая строка выдачи ниже поля поиска с отступами 56/24. Ошибка совпадения имён открыта над кнопками.';
  });
  await test('Фокус при изменении списков и цитат',async({p,go,one,run,act,click,shut})=>{
   await p.addInitScript(({key,diary})=>localStorage.setItem(key,JSON.stringify({...diary,clips:Array.from({length:7},(_,i)=>'telegram-270/'+i)})),{key,diary});
   await go('my/quotes');const last=p.locator('[data-act=remove-quote]').last();
   await last.focus();await p.keyboard.press('Enter');await settle(p,90);
   const focused=async i=>{
    const info=await p.evaluate(()=>{const n=document.activeElement,r=n.getBoundingClientRect();return [n.dataset.index,r.y,r.bottom,document.querySelector('.bottom').getBoundingClientRect().top]});
    assert.ok(info[0]===String(i)&&info[1]>=0&&info[2]<=info[3]+1,JSON.stringify(info));
   };
   await focused(5);await run('restore-quote');await focused(6);
   await go('list/ex-slow');await click('.card-link[data-ref=gussi]');await run('choose-list');
   await one('input[value=ex-slow]').uncheck();await click('#sheet button[type=submit]');await shut();
   await p.goBack();await p.waitForSelector('.personal-list');await settle(p,170);
   assert.equal(await p.evaluate(()=>document.activeElement.dataset.ref),'pankoff-bakery');
   await run('reorder');await run('unlist');await run('restore-row');
   assert.equal(await p.evaluate(()=>document.activeElement.dataset.act),'unlist');
   return 'Удаление седьмой цитаты, восстановление, исключение места из открытого списка с возвратом на соседнюю запись.';
  });
  await test('Встреча без фото и выбор на коротком экране',async({go,p,click,run,act,one,snap})=>{
   await go('plan?q=Donna');await click('.proposal [data-slug=donna-olivia]');await run('ticket-peek');
   assert.match(await one('#tickets').innerText(),/Donna Olivia/);await run('ticket-peek');await click('.ticket a');
   const image=await one('.choice-art .no-photo').boundingBox();assert.ok(image.width>240,JSON.stringify(image));
   await snap('nophoto');
   for(const [width,height] of [[320,568],[1280,720],[1366,768]]){
    await p.setViewportSize({width,height});await go('invite/engels,novo-tikhvinsky,bani-sedelniki');await run('vote');await settle(p,100);
    const r=await act('answer').boundingBox();
    assert.ok(r.y>=0&&r.y+r.height<height-(width<800?49:0),JSON.stringify(r));
    const next=one('[data-act=vote][data-slug=novo-tikhvinsky]');await click(next);
    assert.ok(p.url().includes('pick=novo-tikhvinsky'));
    if(width>=1280){
     await go('plan?q=доставка+вафель');
     const a=await one('.ticket a').boundingBox();assert.ok(a.y+a.height<=height,JSON.stringify({a,width,height}));
    }
   }
   return 'Состав виден на 320 px, Donna Olivia без фото. Выбор работает при 320 × 568, 1280 × 720 и 1366 × 768.';
  });
  await test('Новая цитата после «Вперёд» и фокус плана',async({p,go,run,one,click,shut,state,snap})=>{
   await go('plan');
   for(const s of ['engels','sky','gussi'])await click('.proposal button[data-slug='+s+']');
   await click('.ticket a');
   async function choose(q,again=false){
    if(!again)await run('choose-quote');
    await one('#phrase-query').fill(q);
    await p.keyboard.press('Enter');
    const selected=await p.evaluate(()=>document.activeElement.dataset.ref);
    assert.ok(selected,'Нет абзаца для '+q);
    await p.keyboard.press('Enter');await shut();
    assert.ok(p.url().includes(selected),p.url());
    assert.equal((await state()).planRefs.engels,selected);
    assert.ok((await one('.mini-review').innerText()).includes(q),q);
    return selected;
   }
   assert.equal(await choose('пармезан'),'telegram-791.2');
   assert.equal(await choose('лояльности'),'telegram-791.0');
   await p.evaluate(()=>history.forward());await p.waitForSelector('#sheet[open]');
   const ref=await one('.phrase[aria-pressed=true]').getAttribute('data-ref');
   assert.equal(ref,'telegram-791.0');assert.ok(p.url().includes(ref),p.url());
   const next=await choose('упаковку',true);
   await run('back');await p.waitForSelector('#lookup');await step(p);
   const focus=await one('.ticket-actions a').evaluate(el=>[document.activeElement===el,el.getBoundingClientRect().top,el.getBoundingClientRect().bottom,document.querySelector('.bottom')?.getBoundingClientRect().top||innerHeight]);
   assert.ok(focus[0]&&focus[1]>=0&&focus[2]<=focus[3]+1,JSON.stringify(focus));await snap('back-plan');
   await click('.ticket a');assert.ok(p.url().includes(next));
   assert.deepEqual((await state()).plan,['engels','sky','gussi']);
   return 'Смена абзаца, повторное открытие выбора через «Вперёд», новый абзац и «Назад» к ссылке плана. Все три места сохранены.';
  });
  await test('Длинный абзац и первый план из моих цитат',async({p,go,run,one,click,shut,state,snap})=>{
   await p.addInitScript(({k,d})=>localStorage.setItem(k,JSON.stringify(d)),{k:key,d:{...diary,plan:[],planRefs:{}}});
   await go('my/quotes');await click('.quote-actions a');
   assert.deepEqual((await state()).plan,['sanduny-ural']);
   assert.equal((await state()).planRefs['sanduny-ural'],'telegram-270.9');
   assert.equal(await p.locator('.aside-plan').count(),0);await run('choose-quote');
   await one('#phrase-query').fill('пихта');
   const row=one('.phrase[data-ref="telegram-270.2"]');
   assert.equal(await row.getAttribute('data-act'),'show-phrase');
   const before=await row.innerText();assert.match(before,/Весь абзац/);
   await click(row);const paragraph=await one('.whole-phrase .phrase-copy').textContent();
   assert.ok(paragraph.length>400&&before.includes(String(paragraph.length)));
   assert.equal((await state()).planRefs['sanduny-ural'],'telegram-270.9');
   await snap('whole');await run('fold-phrase');
   assert.ok(await row.evaluate(el=>document.activeElement===el));
   await click(row);await click('.whole-phrase [data-act=select-line]');await shut();
   assert.equal((await state()).planRefs['sanduny-ural'],'telegram-270.2');
   assert.ok((await one('.mini-review').textContent()).includes(paragraph));
   await go('plan');await click('.ticket a');
   assert.ok((await one('.mini-review').textContent()).includes(paragraph));
   return 'До добавления доступен полный текст длиной в '+paragraph.length+' знак. На экране плана и в приглашении один и тот же абзац.';
  },true,390,700);
  await test('Другой план, слияние и замена одной цитаты',async({p,go,run,one,click,shut,state,snap})=>{
   await p.addInitScript(({k,d})=>localStorage.setItem(k,JSON.stringify(d)),{k:key,d:diary});
   await go('my/quotes');await click('.quote-actions a');
   assert.deepEqual((await state()).plan,diary.plan);
   assert.match(await one('.aside-plan').innerText(),/Engels/);await snap('merge');
   await run('merge-quote');
   const combined=[...diary.plan,'sanduny-ural'];
   assert.deepEqual((await state()).plan,combined);
   assert.equal((await state()).planRefs['sanduny-ural'],'telegram-270.9');
   assert.equal(await p.locator('.choices .choice').count(),3);
   await go('my/quotes');await click(p.locator('.quote-actions a').last());
   assert.match(await one('.aside-plan').innerText(),/Обновить/);await run('merge-quote');
   assert.deepEqual((await state()).plan,combined);
   assert.equal((await state()).planRefs.engels,'telegram-791.4');
   assert.equal((await state()).planRefs['sanduny-ural'],'telegram-270.9');
   await go('invite/sky?preview=1');await run('merge-quote');
   await click('[data-act=swap-idea][data-slug=pankoff-bakery]');await shut();
   assert.deepEqual((await state()).plan,['engels','sky','sanduny-ural']);
   assert.equal((await state()).planRefs['sanduny-ural'],'telegram-270.9');
   assert.equal((await state()).planRefs.engels,'telegram-791.4');
   return 'Проверены отдельное приглашение, добавление третьего места, обновление цитаты и выбор места для замены.';
  });
  await test('Возврат из прямой ссылки на выбор цитаты',async({p,one,shut,snap})=>{
   await p.goto(root+'?example=invite&show=choose-quote#invite/engels,sky,gussi?preview=1&refs=telegram-791');
   await p.waitForSelector('#sheet[open]');await p.keyboard.press('Escape');await shut();
   await step(p);
   const origin=await one('[data-act=choose-quote]').evaluate(el=>[document.activeElement===el,el.getBoundingClientRect().top,el.getBoundingClientRect().bottom,document.querySelector('.bottom')?.getBoundingClientRect().top||innerHeight]);
   await snap('close-link');assert.ok(origin[0]&&origin[1]>=0&&origin[2]<=origin[3]+1,JSON.stringify(origin));
   assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),null);
   return 'Escape возвращает фокус в видимую область. Демонстрация не записывает данные.';
  });
  await test('Открытка на одно место и текст для чата',async({go,p,run,one,shut,snap,state})=>{
   await p.addInitScript(({k,d})=>{
    localStorage.setItem(k,JSON.stringify(d));
    Object.defineProperty(navigator,'clipboard',{value:{writeText:async v=>{window.copy=v}},configurable:true});
   },{k:key,d:diary});
   const path='invite/engels?refs=telegram-791.2';
   await go(path);
   for(const [width,height] of [[1280,720],[1440,960],[390,844],[320,568]]){
    await p.setViewportSize({width,height});await step(p);
    const pos=await p.evaluate(()=>{
     const box=s=>document.querySelector(s).getBoundingClientRect();
     return [box('.choice-art').right,box('.mini-review').x,box('.mini-review').bottom,document.documentElement.scrollWidth,box('h1').height];
    });
    if(width>=1280)assert.ok(pos[0]<pos[1]&&pos[2]<height,JSON.stringify(pos));
    if(width>350&&width<600)assert.ok(pos[2]<height-60,JSON.stringify(pos));
    assert.ok(pos[3]<=width+1,JSON.stringify(pos));
   }
   await run('vote');await run('answer');
   assert.match(await one('#share-text').inputValue(),/Engels/);
   await run('close-layer');await shut();
   await go('invite/engels?preview=1&refs=telegram-791.2');
   await run('share-invite');await run('copy-text');
   const message=await p.evaluate(()=>window.copy);
   assert.equal(message,await one('#share-text').inputValue());
   assert.match(message,/Пойдём вместе/);assert.match(message,/лисичками/);
   assert.match(message,/Таня Стрельчук · 3 августа 2026/);assert.ok(message.endsWith(root+'#'+path));
   await snap('postcard');
   await run('close-layer');await shut();
   await go('invite/engels,sky,sanduny-ural?preview=1&refs=telegram-270.9,telegram-791.2');
   await run('share-invite');await run('copy-text');
   const combined=await p.evaluate(()=>window.copy);
   assert.match(combined,/1\. Engels[\s\S]+лисичками[\s\S]+2\. Sky[\s\S]+3\. Сандуны Урал[\s\S]+пропитана/);
   assert.ok(combined.includes('refs=telegram-791.2%2Ctelegram-270.9'));
   for(const value of [...diary.queries,...Object.values(diary.notes),...diary.lists.map(l=>l.name)])assert.ok(!message.includes(value)&&!combined.includes(value),value);
   assert.deepEqual((await state()).plan,diary.plan);
   return 'На 1280 × 720 видны фото, вся цитата о вафлях и ответ. Текст берёт только выбранные абзацы с автором и датой, личное остаётся в блокноте.';
  },true,1280,720);
  await test('Длинный абзац и точное слово на экране 320 × 568',async({p,go,run,click,one,act,state,shut,snap})=>{
   await go('home');
   await go('post/telegram-270?line=2');
   await p.waitForSelector('[data-line="2"].outlined');await settle(p,370);
   const start=await one('.outlined').boundingBox();
   assert.ok(start.height>550&&start.y>=52&&start.y<104,JSON.stringify(start));
   await snap('start');
   await go('post/telegram-270?q=пихта');
   await run('jump');await settle(p,200);
   const hit=()=>one('.current-hit').evaluate(m=>m.getBoundingClientRect().top);
   const tap=async control=>{
    const box=await control.boundingBox();
    await p.touchscreen.tap(box.x+box.width/2,box.y+box.height/2);
    await step(p);
   };
   const before=await hit();await tap(act('reading'));
   await p.waitForSelector('#sheet[open]');await settle(p,400);
   await click('#sheet label:has([value=book])');
   await click('#sheet label:has([value=large])');
   await click('#sheet [type=submit]');await shut();
   const after=await hit();await snap('big-word');
   await tap(act('pen'));await step(p);
   const pen=await hit();await snap('big-pen');
   for(const value of [before,after,pen]){
    assert.ok(value>115&&value<370&&Math.abs(value-before)<4,JSON.stringify([before,after,pen]));
   }
   assert.equal(await one('.reading-bar').evaluate(el=>el.offsetHeight),52);
   await tap(one('.paragraph:has(.current-hit) button'));
   assert.ok((await state()).clips.includes('telegram-270/2'));
   assert.ok(Math.abs(await hit()-before)<4);
   assert.ok(await one('.reading-bar').evaluate(el=>parseFloat(el.style.getPropertyValue('--read-fraction'))>0));
   await go('post/telegram-823');assert.equal(await p.locator('.reading-bar').count(),0);
   return 'Верхняя граница найденного слова после касаний, в пикселях — '+[before,after,pen].map(Math.round).join(' → ')+'. У видео без текста параметры чтения скрыты.';
  });
  await test('Шрифт всех местных обзоров и короткая клавиатура',async({p,go,run,click,one,shut,state})=>{
   await go('post/telegram-791');
   await run('reading');await p.setViewportSize({width:320,height:356});
   await click('#sheet label:has([value=book])');await click('#sheet label:has([value=large])');
   await click('#sheet [type=submit]');await shut();
   assert.deepEqual((await state()).reading,{face:'book',size:'large'});
   const issues=[];
   for(const [width,height] of [[320,568],[375,812],[901,720],[1440,960]]){
    await p.setViewportSize({width,height});
    const result=await p.evaluate(async()=>{
     const {story}=await import('./reader.js'),{texts}=await import('../assets/core.js');
     const saved=document.querySelector('.reading');
     const C=document.createElement('div');C.className='reading local';saved.replaceWith(C);
     const errors=[];
     for(const id of Object.keys(texts)){
      const r={id,page:'post',params:new URLSearchParams('pen=1&q=я')};
      const node=document.createElement('template');node.innerHTML=story(r);
      const column=node.content.querySelector('.column');
      column.querySelectorAll('img, .post-gallery,.original-row').forEach(n=>n.remove());
      C.replaceChildren(column);
      const bar=column.querySelector('.reading-bar');
      if(bar.offsetHeight>65||column.scrollWidth>column.clientWidth+4||[...column.querySelectorAll('.paragraph')].some(n=>n.scrollWidth>n.clientWidth+3))errors.push([id,bar.offsetHeight,column.scrollWidth,column.clientWidth]);
     }
     C.replaceWith(saved);
     return errors;
    });
    if(result.length)issues.push([width,result]);
   }
   assert.deepEqual(issues,[],JSON.stringify(issues).slice(0,320));
   return 'Все 66 текстов в самом крупном книжном начертании с кнопками абзацев. Проверены четыре ширины и панель на экране высотой 356 пикселей.';
  });
  await test('Обложки 178 внешних публикаций и закладки без места',async({go,p,run,one,click,state,snap})=>{
   await go('post/telegram-823');
   await run('later');await go('my');
   assert.equal(await p.locator('.notebook-panel .article-line').count(),1);
   assert.equal(await one('.notebook-panel .article-line').getAttribute('data-post'),'telegram-823');
   await snap('single-later');
   await click('.later-row');await click('.article-line');
   assert.equal(await one('main .read-later').getAttribute('aria-pressed'),'true');
   await run('later');assert.deepEqual((await state()).later,[]);
   await p.evaluate(k=>localStorage.setItem(k,JSON.stringify({later:['unknown','constructor',{},null,'telegram-823','telegram-823','telegram-270']})),key);
   await p.reload();await p.waitForSelector('main .read-later');
   await run('later');assert.deepEqual((await state()).later,['telegram-270']);
   const faults=[];
   for(const [width,height] of [[320,568],[390,844],[901,720],[1440,960]]){
    await p.setViewportSize({width,height});
    const report=await p.evaluate(async()=>{
     const {story}=await import('./reader.js'),{texts,posts,owner}=await import('../assets/core.js');
     const saved=document.querySelector('.reading');
     const frame=document.createElement('div');saved.replaceWith(frame);
     const ids=posts.filter(a=>!texts[a.id]);
     const issues=[];let unknown=0;
     for(const a of ids){
      const node=document.createElement('template');
      node.innerHTML=story({id:a.id,page:'post',params:new URLSearchParams()});
      const root=node.content.querySelector('.reading');
      for(const img of root.querySelectorAll('img'))img.removeAttribute('src');
      frame.replaceChildren(root);
      const seal=root.querySelector('a.original'),area=seal.getBoundingClientRect(),caption=seal.querySelector('strong').getBoundingClientRect();
      const tooWide=['.byline','.column','.source-seal','.seal-caption','h1'].filter(s=>{const el=root.querySelector(s);return el.scrollWidth>el.clientWidth+2});
      if(!owner[a.id])unknown++;
      if(root.querySelector('.reading-bar')||root.querySelectorAll('a.original').length!==1||
       (!!owner[a.id]!==!!root.querySelector('.at-place'))||seal.href!==a.url||
       root.textContent.includes('требуется прослушивание')||caption.right>area.right+1||
       caption.height>parseFloat(getComputedStyle(seal.querySelector('strong')).lineHeight)+1||caption.bottom>area.bottom-6||tooWide.length||document.documentElement.scrollWidth>innerWidth+1)
       issues.push([a.id,tooWide,seal.href===a.url]);
     }
     frame.replaceWith(saved);
     return {unknown,issues,total:ids.length};
    });
    assert.equal(report.total,178);assert.equal(report.unknown,125);
    if(report.issues.length)faults.push([width,report.issues.length,report.issues.slice(0,3)]);
   }
   assert.deepEqual(faults,[],JSON.stringify(faults).slice(0,300));
   return 'Точные ссылки на 178 оригиналов на четырёх ширинах. У 125 публикаций не подставляется чужое место. Неверные и повторные идентификаторы в отложенных отброшены.';
  });
  await test('Сниженное движение',async({go,run,p})=>{
   await go('home');await run('next-issue');
   const ms=await p.evaluate(()=>Math.max(...document.getAnimations().map(a=>a.effect.getComputedTiming().duration),0));
   assert.ok(ms<2);return 'Длительность до '+ms+' мс';
  });
  await test('Обычное движение, кадры до и после',async({go,p,run,one})=>{
   await go('home');await settle(p,100);
   const previous=await one('.folio-pic img').getAttribute('src');
   const duration=await p.evaluate(()=>{
    document.querySelector('[data-act=next-issue]').click();
    return getComputedStyle(document.querySelector('.folio-pic img')).animationDuration;
   });
   await settle(p,620);
   assert.notEqual(await one('.folio-pic img').getAttribute('src'),previous);
   assert.ok(parseFloat(duration)>0.1);return 'Переход обложки '+duration;
  },true,1440,960,'no-preference');
 }finally{await b.close()}
 const failed=report.checks.filter(t=>!t.pass).length;
 fs.writeFileSync('verification/edges-'+engine+'.json',JSON.stringify(report,null,1)+'\n');
 if(failed)process.exitCode=1;
}
(async()=>{for(const e of process.argv.slice(2).length?process.argv.slice(2):['webkit','chromium','firefox'])await audit(e)})().catch(e=>{console.error(e);process.exitCode=1});
