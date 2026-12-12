// Run under design/prototype. All pages are intercepted outside loopback.
const {base,launch,localPage,settle}=require('./browser.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs');
const engines=process.argv.slice(2);
const layouts=[320,360,390,430,540,700,768,851,900,1024,1160,1280,1440,1920];
const paths=['','collection/utro-bez-speshki','category/baths','explore','results?q=пихта','explore'];
const height=w=>w===320?568:w<700?844:w===768?1024:940;
const waitDraw=page=>page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});
async function check(b,id,w,report){
 const key=String(id).padStart(2,'0');
 const p=await localPage(b,w,height(w),{hasTouch:w<700,reducedMotion:'reduce'});
 const errors=[],log=[],size=[];
 const get=s=>p.locator(s).first(),act=a=>get('[data-act="'+a+'"]:visible');
 const goto=async(h='')=>{await p.goto(base+'concepts/'+key+'/'+(h?'#'+h:''));await p.waitForSelector('main h1',{state:'attached'});await waitDraw(p)};
 p.setDefaultTimeout(4500);
 p.on('pageerror',e=>{errors.push(e.message)});
 p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
 await p.addInitScript(()=>{Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>window.captured=text}})});
 try{
  if(w===390){
   for(const path of ['',paths[id],'place/sanduny-ural']){
    await goto(path);
    for(const width of layouts){
     await p.setViewportSize({width,height:height(width)});
     await waitDraw(p);
     const overflow=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
     if(overflow>1)errors.push('overflow '+path+' '+width+' +'+overflow);
     size.push({screen:path||'home',width,overflow})
    }
   }
   await p.setViewportSize({width:w,height:height(w)});
  }
  await goto();
  if(id===1){await get('.red-link').click();await get('a[data-place=engels]:visible').click();assert.equal(await p.locator('.publications .pub').count(),4);await act('back').click();await p.waitForURL('**/#collection/utro-bez-speshki');log.push('Утро → 4 публикации → подборка')}
  if(id===2){await get('a[href="#category/baths"]').click();await get('[data-filter=map]').click();await get('input').fill('Engels');await get('.empty-msg a').click();assert(await get('[data-place=engels]:visible').isVisible());log.push('Нет в категории → глобальная выдача')}
  if(id===3){await act('another').click();await p.keyboard.press('ArrowRight');const saved=p.url();assert(saved.endsWith('n=2'));await get('.secondary').click();await act('back').click();await p.waitForURL(saved);await p.keyboard.press('ArrowLeft');assert(p.url().endsWith('n=1'));log.push('Смена идей, возврат к третьей, стрелки')}
  if(id===4){await get('#filter').selectOption('baths');await get('[data-word=пихта]').click();assert.equal(await get('#filter').inputValue(),'baths');assert.equal(await p.locator('.frame-d').count(),1);await get('[data-mode=words]').click();assert.equal(await get('.film-words a').getAttribute('data-place'),'sanduny-ural');log.push('Рубрика + подсказка + тексты')}
  if(id===5){
   const second=get('[data-act=pick][data-id=sanduny-ural]');await settle(p,140);const before=await second.boundingBox();await second.click();await waitDraw(p);assert(Math.abs(before.y-(await second.boundingBox()).y)<4,'second moved');
   await act('shuffle').click();assert(await second.isVisible());await get('.poster-e a[href="#explore"]').click();for(const slug of ['engels','duo','comunale'])await get('.idea-e [data-id="'+slug+'"]').click();
   await get('[data-act=replace][data-id=duo]').click();await p.waitForFunction(()=>!document.querySelector('dialog').open&&!history.state.studyLayer);
   await get('.panel-e .cta-e').click();
   assert(p.url().endsWith('invite/sanduny-ural,engels,comunale'));
   await act('copy-invite').click();assert.match(await p.evaluate(()=>window.captured),/engels,comunale/);
   await get('[data-act=vote][data-id=engels]').click();await act('copy-invite').click();assert.equal(await p.evaluate(()=>window.captured),'Я за «Engels»!');
   await act('unvote').click();assert.equal(await p.evaluate(()=>document.activeElement.dataset.id),'engels');
   log.push('Стабильность строки, замена четвёртым, приглашение и ответ без отправки')
  }
  await goto();
  if(id===1)await get('[href="#search"]').click();
  if(id===3||id===5)await get('[href="#explore"]:visible').click();
  await get('input[type=search]').fill('тестнесуществующий88');
  assert(await get('.empty-msg').isVisible());
  await get('input[type=search]').fill('доставка вафель');
  await get('a[data-place=engels]:visible').click();
  assert(p.url().includes('telegram-791'),p.url());
  assert.equal(await p.locator('.maplink').count(),0);
  const first=act('read');assert.equal(await first.getAttribute('data-id'),'telegram-791');await first.click();
  await p.waitForSelector('dialog[open]');
  assert.match(await get('dialog h2').textContent(),/доставку/);assert((await get('dialog a').getAttribute('href')).endsWith('/791'));
  await p.evaluate(()=>history.back());await p.waitForSelector('dialog[open]',{state:'detached'});assert(p.url().includes('#place/engels'));
  await act('back').click();await p.waitForSelector('input[type=search]');assert.equal(await get('input[type=search]').inputValue(),'доставка вафель');
  log.push('Пустой поиск → доставка вафель → Engels без карты → точный обзор 791 → два возврата');
  await get('input[type=search]').fill('Сандуны');
  await get('a[data-place=sanduny-ural]:visible').click();await act('save').click();await p.reload();await p.waitForSelector('.mark[aria-pressed=true]');
  await act('save').click();assert.equal(await act('save').getAttribute('aria-pressed'),'false');
  log.push('Закладка, перезагрузка, удаление');
  await get('.shot:visible').click();await act('next').focus();await p.keyboard.press('Enter');
  assert.equal(await p.evaluate(()=>document.activeElement.dataset.act),'next');
  const title=await get('dialog h2').textContent();await p.keyboard.press('ArrowRight');assert.notEqual(await get('dialog h2').textContent(),title);
  await p.evaluate(()=>history.back());await p.waitForSelector('dialog[open]',{state:'detached'});
  assert(p.url().includes('place/sanduny-ural'));
  await get('.shot:visible').click();await p.keyboard.press('Escape');await p.waitForFunction(()=>!document.querySelector('dialog').open&&!history.state.studyLayer);
  await act('read').click();assert.match(await get('dialog a[href*="yandex.ru/maps"]').getAttribute('href'),/^https:\/\//);
  await act('close').click();await p.waitForFunction(()=>!document.querySelector('dialog').open&&!history.state.studyLayer);
  log.push('Галерея, клавиатура, Back, Escape, обзор и ссылка на карту');
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
 }catch(err){errors.push(err.message.slice(0,660)+' '+p.url().slice(-125));console.error(key,w,err.stack?.slice(0,620))}
 finally{report.tests.push({key,width:w,log,size,errors});console.log(report.engine,key,w,log.length,size.length,JSON.stringify(errors).slice(0,900));await p.close()}
}
async function run(engine){
 const b=await launch(engine),report={engine,version:b.version(),tests:[]};
 try{for(const id of [1,2,3,4,5])await Promise.all([390,1440].map(w=>check(b,id,w,report)))}
 finally{await b.close();report.tests.sort((a,b)=>a.key.localeCompare(b.key)||a.width-b.width);
 fs.writeFileSync('verification/concepts-'+engine+'.json',JSON.stringify(report,null,1)+'\n')}
 if(report.tests.some(t=>t.errors.length))process.exitCode=1;
}
(async()=>{for(const engine of engines.length?engines:['chromium','webkit','firefox'])await run(engine)})().catch(e=>{console.error(e);process.exitCode=1});
