// Exercises the study, the design system, gallery and QA views as actual documents.
// No external navigation, clipboard write or persistent profile is used.
const {base,launch,localPage,settle}=require('./browser.cjs');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const examples=require('../gallery/items.json');
const dirs=['','research/','references/','concepts/','gallery/','design-system/','verification/'];
const sizes=[[320,568],[360,740],[390,844],[430,932],[680,861],[768,1024],[900,700],[1024,768],[1051,780],[1280,720],[1440,960],[1920,1080]];
const two=n=>String(n).padStart(2,'0');
const step=p=>p.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});
async function run(engine){
 const b=await launch(engine);
 const results={engine,version:b.version(),sizes,pages:[],tests:[],problems:[]};
 const urls=new Set(),ids=new Map();
 const want=(ok,issue)=>{if(!ok){console.log(engine,issue);results.problems.push(issue)}};
 const tab=async(w=390,h=844)=>{
  const p=await localPage(b,w,h,{reducedMotion:'reduce'});
  await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>window.copied=t}}));
  p.on('pageerror',e=>want(false,String(e)+' '+p.url()));
  p.on('request',r=>want(r.url().startsWith(base)||r.url().startsWith('data:'),'Запрос за границы гида'));
  p.on('response',r=>want(r.status()<400,r.status()+' '+r.url()));
  return p;
 };
 const open=async(p,dir)=>{
   const r=await p.goto(base+dir);
   if(r)assert.ok(r.ok(),dir+' '+r.status());
   await p.waitForSelector('#main h1,main h1',{state:'attached'});await settle(p,60);
 };
 const visit=async(p,dir)=>{
  await open(p,dir);
  const info=await p.evaluate(async()=>{
   const arr=[...document.querySelectorAll('[id]')].map(n=>n.id);
   const images=[...document.images];
   for(const i of images)i.loading='eager';
   const broken=(await Promise.all(images.map(i=>i.decode().then(()=>null,()=>i.src)))).filter(Boolean);
   return {ids:arr,distinct:new Set(arr).size,broken,images:images.length,links:[...document.links].map(n=>n.href),title:document.querySelector('h1')?.innerText};
  });
  ids.set(dir,new Set(info.ids));
  want(info.ids.length===info.distinct,'Повтор ID · '+dir+' '+info.ids.filter((x,i)=>i!==info.ids.indexOf(x)));
  want(!info.broken.length,'Изображения · '+info.broken);
  for(const href of info.links)if(href.startsWith(base))urls.add(href.slice(base.length));
  const data={page:dir||'/',title:info.title,images:info.images,links:info.links.length,widths:[]};
  for(const [w,h] of sizes){
   await p.setViewportSize({width:w,height:h});
   await step(p);
   const {over,details,menu}=await p.evaluate(()=>{
     const details=[];
     for(const el of document.querySelectorAll('#masthead a,button:not([hidden]),.d-lead h1,.sect h2,.doc-link,#footer a,select')){
       if(el.offsetWidth<1||el.closest('[hidden],dialog:not([open])'))continue;
       const r=el.getBoundingClientRect();
       if(r.left< -1||r.right>innerWidth+1){
        const a=el.parentElement.closest('.d-table,[tabindex="0"]');
        if(!a&&el.getClientRects().length)details.push((el.innerText||el.className)+' ('+Math.round(r.left)+'–'+Math.round(r.right)+')');
       }
     }
     return {over:document.documentElement.scrollWidth-innerWidth,details:details.slice(0,4),menu:!!document.querySelector('#masthead .d-menu')?.offsetHeight};
   });
   want(over<=1&&!details.length,dir+' · '+w+' · '+over+' · '+details);
   want(menu===(w<=1050),'Переход меню '+dir+w);
   data.widths.push({w,h,over});
  }
  results.pages.push(data);
 };
 async function test(dir,name,action,w=390,h=844){
  const p=await tab(w,h);
  try{
   await open(p,dir);
   const one=s=>p.locator(s).first(),btn=(a,v)=>one('[data-act="'+a+'"]'+(v!=null?'[data-val="'+v+'"]':'')+':visible');
   const click=async n=>{await (typeof n==='string'?one(n):n).click();await step(p)};
   const act=(a,v)=>click(btn(a,v));
   const visible=async selector=>assert.ok(await one(selector).isVisible(),selector);
   const viewer=async src=>{
    await click(src);await visible('#viewer[open]');
    const shot=one('#viewer img');
    const first=await shot.getAttribute('src');await shot.evaluate(i=>i.decode());
    await p.keyboard.press('ArrowRight');await step(p);
    assert.notEqual(await shot.getAttribute('src'),first);
    await p.keyboard.press('ArrowLeft');await step(p);
    assert.equal(await shot.getAttribute('src'),first);
    await click('#viewer [data-act=size]');
    await visible('#viewer .v-image.actual');
    await p.keyboard.press('Escape');await step(p);
    assert.equal(await one('#viewer').isVisible(),false);
   };
   const observed=await action({p,one,click,act,btn,viewer,visible});
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   results.tests.push({name,pass:true,observed});console.log(engine,'OK',name);
  }catch(e){const issue=name+' · '+String(e).slice(0,460)+' · '+e.stack?.split('\n').find(s=>s.includes('check-docs.cjs'))?.split('check-docs.cjs').at(-1);want(false,issue);results.tests.push({name,pass:false})}
  finally{await p.close()}
 }
 try{
  const p=await tab();
  for(const dir of dirs)await visit(p,dir);
  await p.close();
  const roots=new Set();
  for(const href of urls){
   const u=new URL(base+href),file=decodeURIComponent(u.pathname.slice(1));
   const disk=path.resolve(file||'.');
   if(!disk.startsWith(process.cwd()))throw Error('Недопустимый локальный адрес');
   if(file==='final/'){roots.add(href);continue}
   if(file.endsWith('/')||!file){
    want(fs.existsSync(path.join(disk,'index.html')),'Страница '+file);
    if(u.hash&&ids.has(file))want(ids.get(file).has(decodeURIComponent(u.hash.slice(1))),'Якорь '+href);
   }else if(!process.env.PRELIMINARY||!file.endsWith('.md'))want(fs.existsSync(disk),'Файл '+file);
  }
  results.localLinks=urls.size;
  await test('','Начальная страница и меню',async({p,act,click,visible,viewer,one})=>{
   await act('d-menu');await visible('#mobileMenu');await p.keyboard.press('Escape');
   assert.ok(await p.evaluate(()=>document.activeElement.dataset.act==='d-menu'));
   for(let i=0;i<5;i++){
    await click('[data-act=sample][data-n="'+i+'"]');
    assert.ok((await one('#counter').innerText()).startsWith(two(i+1)));
   }
   await viewer('[data-act=zoom]:visible');
   await act('d-up');assert.ok(await p.evaluate(()=>scrollY<2));
   return 'Все 5 экранов и обе ширины';
  });
  await test('research/','Исследование и реальный поиск',async({p,one,act,viewer})=>{
   await one('#chapter').selectOption('market');
   await act('scope','global');assert.equal(await p.locator('[data-scope]:not([hidden])').count(),12);
   await act('unfold');assert.equal(await p.locator('[data-scope]:not([hidden])[open]').count(),12);
   await act('scope','ru');assert.equal(await p.locator('[data-scope]:not([hidden])').count(),10);
   await act('scope','all');await one('#question').fill('доставка вафель');
   assert.match(await one('#sample').innerText(),/Engels/);
   await act('baseline','1');await viewer('[data-act=audit-old]');
   return '22 продукта, 12 исходных кадров, запрос Engels';
  });
  await test('references/','Доска и эскизы',async({p,viewer})=>{
   assert.equal(await p.locator('#board a').count(),10);
   await viewer('[data-act=inspect]');await viewer('[data-act=sketch]');
   return 'Увеличение, клавиатура и закрытие';
  });
  await test('concepts/','Сравнение и пять встроенных версий',async({p,one,act,viewer})=>{
   await act('gray');assert.ok(await p.evaluate(()=>document.body.classList.contains('achromatic')));
   await act('screen','list');await act('size','1440');
   assert.ok((await one('#wall img').getAttribute('src')).includes('-list-1440.jpg'));
   await viewer('#wall .snap');await act('screen','place');await act('size','390');
   for(let i=0;i<5;i++){
    await act('current',String(i));
    await one('#trial iframe').scrollIntoViewIfNeeded();
    const content=p.frameLocator('#trial iframe');
    await content.locator('h1').first().waitFor({state:'attached'});
    assert.match(await content.locator('h1').first().textContent(),/Сандуны/);
    assert.ok((await one('#trial iframe').getAttribute('src')).includes('/'+two(i+1)+'/'));
   }
   await act('reload');assert.equal(await p.locator('#wall .snap').count(),5);
   return 'Белый и чёрный, два размера, пять реальных iframe';
  },1440,960);
  await test('design-system/','Образцы компонентов, состояние и поиск',async({p,one,act,viewer,click,visible})=>{
   await one('#test-type').fill('Тёплые вафли · ABC');
   assert.match(await one('.font-sample').textContent(),/вафли/);
   await click('.ds-reading label:has([value=book])');
   await click('.ds-reading label:has([value=large])');
   assert.equal(await one('.ds-reading .prose').getAttribute('data-face'),'book');
   assert.equal(await one('.ds-reading .prose').getAttribute('data-size'),'large');
   await one('#width').evaluate(n=>{n.value='320';n.dispatchEvent(new Event('input',{bubbles:true}))});
   await visible('.blueprint[data-hand=true]');await act('grid','article');
   await one('#sample-query').fill('доставка вафель');assert.match(await one('#results').innerText(),/Engels/);
   await click('#results button[data-act=save]');
   assert.equal(await one('#results [data-act=save]').getAttribute('aria-pressed'),'true');
   await one('#sample-query').fill('');await click('.samples [data-act=filters].secondary');
   await visible('#sheet[open]');await click('#sheet input[type=checkbox]');await click('#sheet [type=submit]');
   await p.waitForSelector('#sheet[open]',{state:'hidden'});
   assert.match(await one('#results-note').innerText(),/15 мест/);
   const states=await p.locator('[data-act=state]').evaluateAll(nodes=>nodes.map(b=>b.dataset.val));
   for(const v of states){await act('state',v);assert.ok((await one('#demo-state').innerText()).length)}
   await act('state','error');await click('#demo-state [data-act=again-demo]');await p.waitForSelector('#demo-state .place-card');
   await click('#album [data-act=gallery]');await visible('#sheet[open]');await p.keyboard.press('Escape');
   await p.waitForSelector('#sheet[open]',{state:'hidden'});
   await act('swatch');assert.match(await p.evaluate(()=>window.copied),/^#[0-9a-f]+$/i);
   assert.equal(await p.evaluate(()=>localStorage.getItem('amazing-ekb.journal.v1')),null);
   const oneLine=()=>one('#media-sample .seal-caption strong').evaluate(n=>n.getBoundingClientRect().height<parseFloat(getComputedStyle(n).lineHeight)+1);
   assert.ok(await oneLine());
   await act('medium','dzen-aSm65JjKb2jWhxpF');
   assert.ok(await oneLine());
   assert.match(await one('#media-sample .source-seal').innerText(),/Дзене/);
   await click('#media-sample [data-act=later]');
   assert.equal(await one('#media-sample [data-act=later]').getAttribute('aria-pressed'),'true');
   await act('medium','telegram-823');
   assert.equal(await one('#media-sample [data-act=later]').getAttribute('aria-pressed'),'false');
   await click('.ds-reading label:has(input[value=book])');await click('.ds-reading label:has(input[value=large])');
   assert.deepEqual(await one('.read-preview .prose').evaluate(e=>[e.dataset.face,e.dataset.size]),['book','large']);
   return 'Состояний карточки — '+states.length+'. Дополнительно проверены настройки чтения и два вида внешних публикаций.';
  });
  await test('design-system/#sources','Внешняя публикация в двух контекстах',async({p,act})=>{
   const widths=[320,321,339,345,346,352,360,372,375,386,390,393,400,412,420,429,456,480,500,536,544,590,640,680,715,748,768,790,799,800,801,820,850,899,900,901,910,920,999,1024,1025,1110,1140,1180,1210,1280,1340,1366,1400,1440,1560,1720,1810,1920,2160];
   const inspect=async context=>{
    await p.waitForSelector('.source-seal');await step(p);
    for(const width of widths){
     await p.setViewportSize({width,height:844});
     const ok=await p.evaluate(()=>{
      const source=document.querySelector('.source-seal'),caption=source.querySelector('strong');
      const box=source.getBoundingClientRect(),r=caption.getBoundingClientRect();
      return r.height<parseFloat(getComputedStyle(caption).lineHeight)+1&&
       r.right<box.right-8&&source.scrollWidth<=source.clientWidth+1;
     });
     assert.ok(ok,context+' · '+width);
    }
   };
   await inspect('Пример видео');
   await act('medium','dzen-aSm65JjKb2jWhxpF');
   await inspect('Пример статьи');
   await open(p,'final/#post/telegram-823');await inspect('Видеокружок');
   await open(p,'final/#post/dzen-aSm65JjKb2jWhxpF');await inspect('Статья на Дзене');
   return 'Видео и статья в гиде и в дизайн-системе. По '+widths.length+' размеров от 320 до 2160 пикселей. Подпись и стрелка помещаются в одну строку.';
  });
  await test('gallery/','Галерея и переходы в примеры',async({p,one,act,viewer})=>{
   assert.equal(await p.locator('figure').count(),examples.length);
   assert.equal(await p.locator('.shot').count(),examples.length*2);
   await one('#set').selectOption('friends');await act('mode','390');assert.equal(await p.locator('.w1440').count(),0);
   await viewer('.shot');await act('mode','1440');await one('#set').selectOption('all');
   assert.equal(await p.locator('.w1440').count(),examples.length);
   return 'Все состояния и фильтр встречи';
  });
  await test('verification/','Отчёт, сравнение сборок и журналы',async({p,one,act,viewer})=>{
   const fixes=await p.locator('#variants option').count();
   for(let i=1;i<fixes;i++){
    await act('next-fix');assert.equal(await one('#variants').inputValue(),String(i));
    await p.evaluate(async()=>{for(const t of document.querySelectorAll('#edit img')){t.loading='eager';await t.decode()}});
   }
   await viewer('#edit [data-act=frame]');await one('#variants').selectOption('0');
   await act('engine','firefox');await act('width','1440');assert.match(await one('#checks h3').innerText(),/Firefox .*1440/);
   assert.equal(await p.locator('#checks>.log li').count(),require('../verification/flows-firefox.json').screens[1].checks.length);
   assert.match(await one('#ports h3').innerText(),/Firefox/);
   await viewer('.fail-shots button');
   return 'Сравнение сборок, размеры, движки и масштаб. Пар снимков — '+fixes;
  },320,660);
  const checkLinks=await tab();
  const demo=JSON.stringify({saved:['sky'],remember:false,notes:{sky:'Моя запись'}});
  await checkLinks.addInitScript(value=>{if(location.protocol==='http:')localStorage.setItem('amazing-ekb.journal.v1',value)},demo);
  const pages=[...roots];
  const covered=examples.map(x=>'final/'+(x.example?'?example='+x.example+(x.show?'&show='+x.show:''):'')+'#'+x.path);
  for(const v of covered)want(roots.has(new URL(base+v).href.slice(base.length)),'В галерее нет '+v);
  for(const href of pages){
   const u=new URL(base+href);
   try{
    // A separate document for each address, including modals and isolated diary examples.
    await checkLinks.goto('about:blank');
    await checkLinks.goto(base+href);
    await checkLinks.waitForSelector('main h1',{state:'attached'});
    await step(checkLinks);
    const report=await checkLinks.evaluate(()=>({
      title:document.querySelector('main h1')?.textContent,
      error:document.body.innerText.match(/Такой страницы нет|Список недоступен|Журнал не открылся|Материал не найден/),
      over:document.documentElement.scrollWidth-innerWidth,
      overlay:!!document.querySelector('#sheet[open]'),
      value:localStorage.getItem('amazing-ekb.journal.v1')
    }));
    want(report.title&&!report.error&&report.over<=1,'Цель '+href+' · '+report.title);
    if(u.searchParams.has('show'))want(report.overlay,'Не открылась панель '+href);
    if(u.searchParams.has('example'))want(report.value===demo,'Запись в хранилище демо '+href);
   }catch(e){want(false,'Переход '+href+' '+String(e).slice(0,190))}
  }
  results.guideLinks=pages.length;results.galleryExamples=covered.length;
  await checkLinks.close();
 }finally{
  await b.close();results.pass=!results.problems.length&&results.tests.length===8&&results.pages.length===dirs.length;
  const file=(process.env.PRELIMINARY?'.lab/':'verification/')+'docs-'+engine+'.json';
  fs.writeFileSync(file,JSON.stringify(results,null,1)+'\n');
  console.log(engine,results.pass,'links',results.localLinks,results.guideLinks,'problems',results.problems.length);
  if(!results.pass)process.exitCode=1;
 }
}
(async()=>{for(const engine of process.argv.slice(2).length?process.argv.slice(2):['chromium','webkit','firefox'])await run(engine)})().catch(e=>{console.error(e);process.exitCode=1});
