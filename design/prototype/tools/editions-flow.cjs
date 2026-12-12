// Exercise the actual controls on independent, persistent copies of the five guides.
// No outside navigation, clipboard write, social action or calendar import is performed.
const {launch,localPage,settle,base}=require('./browser.cjs');
const assert=require('node:assert/strict'), fs=require('node:fs');
const {versions}=require('../editions/steps.json');
const args=process.argv.slice(2);
const engine=args.find(x=>['chromium','webkit','firefox'].includes(x))||'chromium';
const kinds=['common','features'];
const include=(collection,x)=>!collection.some(y=>args.includes(String(y)))||args.includes(String(x));
const dimensions={320:568,390:844,901:720,1280:720,1440:960};
const sizes=Object.keys(dimensions).filter(w=>include(Object.keys(dimensions),w)).map(Number);
const selected=args.includes('guide')?['guide']:versions.map(v=>v.id).filter(id=>include(versions.map(v=>v.id),id));
const isMobile=w=>w<700;
async function harness(browser,id,w,kind){
 const p=await localPage(browser,w,dimensions[w],{reducedMotion:'reduce',hasTouch:isMobile(w)});
 p.setDefaultTimeout(4500);
 const checks=[],errors=[],root=base+(id==='guide'?'guide/':'editions/'+id+'/'),key='amazing-ekb.edition.'+id+'.v1';
 p.on('pageerror',e=>errors.push(String(e)));
 p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
 p.on('request',r=>{if(!r.url().startsWith(base)&&! /^(data|blob):/.test(r.url()))errors.push('external '+r.url())});
 await p.addInitScript(()=>{
  Object.defineProperty(navigator,'share',{configurable:true,value:undefined});
  Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async s=>window.copied=s}});
 });
 const one=s=>p.locator(s).first();
 const visible=s=>one(s).waitFor({state:'visible'});
 const ready=async()=>{await one('#app[data-page] main h1').waitFor({state:'attached'});await settle(p,135)};
 const go=async(h='home',query='')=>{await p.goto(root+query+'#'+h);await ready()};
 const state=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k))||{},key);
 const route=s=>assert.ok(decodeURI(new URL(p.url()).hash).startsWith('#'+s),s+' expected in '+p.url());
 const wait=async()=>{await p.waitForTimeout(120);await p.evaluate(()=>new Promise(r=>requestAnimationFrame(r)))};
 const click=async s=>{await (typeof s==='string'?one(s):s).click();await wait()};
 const act=(a,x='')=>click('[data-act="'+a+'"]'+x+':visible');
 const fill=async(s,v)=>{await one(s).fill(v);await wait()};
 const submit=()=>click('#sheet [type=submit]');
 const closed=()=>one('#sheet[open]').waitFor({state:'hidden'});
 const close=async()=>{await act('close-layer');await closed()};
 const press=async k=>{await p.keyboard.press(k);await wait()};
 const back=async()=>{await p.goBack();await ready()};
 const copied=()=>p.evaluate(()=>window.copied);
 const mark=async name=>{
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'page overflow');
  checks.push(name);
 };
 const test={p,one,visible,ready,go,state,route,wait,click,act,fill,submit,closed,close,press,back,copied,mark,root,key,id,w};
 try{
  if(kind==='common')await common(test);
  else if(id==='guide')await require('./guide-flow.cjs')(test);
  else await features[id](test);
 }catch(e){
  errors.push(decodeURI(p.url())+' · '+e.stack.slice(0,740));
  await p.screenshot({path:'.lab/flow-'+[kind,engine,id,w].join('-')+'.jpg',timeout:3000}).catch(()=>{});
 }finally{await p.close()}
 console.log(engine,w,id,kind,checks.length,errors.length===0?'OK':errors.join(' ').slice(0,430));
 if(errors.length)process.exitCode=1;
 return {version:id,width:w,kind,checks,errors};
}
async function common({p,one,visible,ready,go,state,route,wait,click,act,fill,submit,closed,close,press,back,copied,mark,root,key,id,w}){
 await go();
 const entrance='a[href="#plan"]:visible';
 if(!await p.locator(entrance).count())await click('a[href="#my"]:visible');
 await click(entrance);await visible('#lookup');
 await fill('#lookup','Sky');await act('propose','[data-slug=sky]');
 await click('.ticket-actions a[href^="#invite"]');await visible('.letter-title');
 await act('choose-quote','[data-slug=sky]');await fill('#phrase-query','сауны');
 await act('select-line','[data-ref="telegram-214.5"]');await closed();
 const own=await state();
 assert.deepEqual(own.plan,['sky']);assert.equal(own.planRefs.sky,'telegram-214.5');
 await mark('Создание приглашения от главной и выбор цитаты');
 const memo='Сюрприз <личное> & чай';
 await go('place/engels');await act('save','[data-slug=engels]');
 await act('been');await act('memo');await fill('#memo',memo);await submit();await closed();
 await p.reload();await ready();
 const saved=await state();assert.ok(saved.saved.includes('engels'));assert.ok(saved.been.includes('engels'));assert.equal(saved.notes.engels,memo);
 await mark('Заметка, посещение и сохранение между сеансами');
 await go('my/lists');await act('new-list');await fill('#list-name','Секретный список');await submit();
 await act('add-places');await fill('#pick-query','Engels');await press('Enter');await press('Space');
 await act('pick-clear');const gussi=one('input[name=picked][value=gussi]');
 // Scroll first. Check the browser's actual hit target in the nested list, then tap or click it.
 await gussi.scrollIntoViewIfNeeded();await wait();
 const region=await gussi.boundingBox();assert.ok(region.y>0&&region.y+region.height<dimensions[w]);
 const x=region.x+region.width/2,y=region.y+region.height/2;
 assert.ok(await gussi.evaluate((node,{x,y})=>document.elementFromPoint(x,y)===node,{x,y}),'list control is covered');
 if(isMobile(w))await p.touchscreen.tap(x,y);
 else await p.mouse.click(x,y);
 await wait();
 assert.ok(await gussi.isChecked());await submit();
 assert.deepEqual((await state()).lists[0].slugs,['engels','gussi']);
 await mark('Личный список из двух мест');
 await go('invite/engels,gussi?preview=1&refs=telegram-791.2');
 await act('choose-quote','[data-slug=engels]');await fill('#phrase-query','круассан');
 await act('select-line','[data-ref="telegram-791.6"]');await closed();
 assert.deepEqual((await state()).planRefs,own.planRefs);
 await act('edit-plan');await visible('#sheet.mode-change-plan');await close();
 await mark('Другое приглашение и отмена замены своего плана');
 await act('share-invite');
 let text,url;
 if(id==='guide'){
  await act('as-message');await act('copy-plain');text=await copied();
  await act('copy-url');url=await copied();
 }else{
  await visible('#share-text');await act('copy-text');text=await copied();url=text.trim().split('\n').at(-1);
 }
 if(id==='guide'){
  assert.equal(url,'https://denischernykh.github.io/amazing-ekb/guide/#invite/engels,gussi?refs=telegram-791');
  assert.ok(text.endsWith(url));
 }else{
  assert.ok(url.startsWith(root+'#invite/'));assert.match(url,/telegram-791\.6/);
 }
 assert.match(text,/круассан/iu);
 assert.doesNotMatch(text,/Секретный|Сюрприз|Список|личное|preview|example|telegram-214|#plan/iu);
 await close();
 await mark('В сообщении только выбранная цитата и гостевая ссылка');
 await p.goto(id==='guide'?root+new URL(url).hash:url);await ready();await act('vote','[data-slug=gussi]');await act('answer');
 const answer=await one('#share-text').inputValue();
 assert.match(answer,/GUSSi/iu);assert.doesNotMatch(answer,/Секретный|Сюрприз|личное/iu);await close();
 await go('plan');assert.deepEqual((await state()).plan,own.plan);assert.deepEqual((await state()).planRefs,own.planRefs);
 await mark('Ответ гостя без перезаписи черновика');
 await go();
 if(id==='guide'){
  await fill('#clue','пихта');await press('Enter');await visible('#query');
 }else if(id==='02'&&await p.locator('#d-query:visible').count()){
  await fill('#d-query','пихта');await press('Enter');await visible('#query');
 }else{
  await click('a[href="#search"]:visible,button[data-act=search]:visible');
  await fill('#query','пихта');
 }
 await click('#dynamic a[href*="place/sanduny-ural"]');await click('a[href^="#post/telegram-270"]:visible');
 const phrase=one('.paragraph:has-text("Мойка с пихтовой лапой")');
 await visible('.paragraph mark');
 if(await p.locator('[data-act=jump]:visible').count())await act('jump');
 const line=await phrase.getAttribute('data-line');
 await act('pen');await click(phrase.locator('[data-act=underline]'));
 assert.equal(await phrase.locator('[data-act=underline]').getAttribute('aria-pressed'),'true');
 await act('pen');await back();route('place');await back();route('search');
 assert.equal(await one('#query').inputValue(),'пихта');
 await mark('Поиск по слову, место, текст, подчёркивание и возврат');
 await click('[data-act=part][data-value=posts]:visible');await click('#dynamic a[href^="#post/telegram-270"]');
 await back();assert.equal(await one('#query').inputValue(),'пихта');
 await go('my/quotes');
 const row=one('.saved-quote');
 await click(row.locator('a[href^="#invite/"]').first());route('invite/sanduny-ural');
 assert.ok(p.url().includes('telegram-270.'+line));
 assert.match(await one('.choice blockquote').innerText(),/Мойка с пихтовой лапой/iu);
 await back();await click(row.locator('a[href^="#post/"]').first());await visible('.paragraph.underlined');
 assert.equal(await one('.paragraph.underlined').getAttribute('data-line'),line);
 await mark('Ссылка на точный абзац и приглашение с ним');
 await go('post/telegram-270?q=пихта&line='+line);await act('jump');
 const hit=await phrase.locator('mark').first().evaluate(n=>{
  const r=n.getBoundingClientRect(),bar=document.querySelector('.reading-bar'),bt=document.querySelector('.bottom');
  return [r.top,r.bottom,bar.getBoundingClientRect().bottom,bt?.getBoundingClientRect().top||innerHeight];
 });
 assert.ok(hit[0]>=hit[2]-1&&hit[1]<=hit[3]+1,'highlight outside visible reader '+hit.join(' '));
 await mark('Искомое слово между панелями чтения');
 await go('plan');await fill('#lookup','Gussi');await act('propose','[data-slug=gussi]');
 await fill('#lookup','Engels');await act('propose','[data-slug=engels]');
 await fill('#lookup','Сандуны');await act('propose','[data-slug=sanduny-ural]');
 await visible('#sheet[open]');await close();assert.deepEqual((await state()).plan,['sky','gussi','engels']);
 await act('propose','[data-slug=sanduny-ural]');await act('swap-idea','[data-slug=gussi]');
 assert.deepEqual((await state()).plan,['sky','sanduny-ural','engels']);
 assert.equal((await state()).planRefs.sky,'telegram-214.5');
 await mark('Переполненный план, отмена и подтверждённая замена');
 const mine=await state();
 await go('plan','?example=empty');await fill('#lookup','Engels');await act('propose','[data-slug=engels]');
 await visible('.ticket-actions a[href^="#invite"]');
 assert.deepEqual(await state(),mine);
 await go('my/lists');assert.equal((await state()).lists[0].name,'Секретный список');
 const keys=await p.evaluate(()=>Object.keys(localStorage).filter(s=>s.includes('amazing-ekb.')));
 assert.deepEqual(keys,[key]);
 await mark('Изоляция примеров, пяти версий и первого журнала');
}

const features={
 async '01'({p,go,click,act,visible,route,state,mark,one,press,wait,copied,root,ready}){
  await go();await click('.headline .primary');route('issue/');
  await act('j-clip');assert.equal((await state()).clips.length,1);
  await click('.j-tail');const before=await one('.j-prose h1').innerText();
  await press('ArrowRight');const after=await one('.j-prose h1').innerText();assert.notEqual(before,after);
  await p.reload();await ready();assert.equal(await one('.j-prose h1').innerText(),after);
  await mark('Выпуск, цитата, листание с клавиатуры и продолжение');
  const ref=await one('[data-act=j-meet]').getAttribute('data-ref');
  await act('j-meet');await click('.j-in-plan');await click('.ticket-actions .primary');
  route('invite/');assert.ok(ref&&p.url().includes(ref));
  await mark('Приглашение из журнала со ссылкой на исходный текст');
  await go('desk');await act('j-put');await click('[data-key=archive]');
  await click('.j-piece [data-act=j-put][data-ref="telegram-270.0"]');await act('j-drop');
  await one('#j-cover').selectOption('sunday');await wait();
  await act('j-copy');const link=await copied();
  assert.ok(link.startsWith(root+'#issue/read/telegram-270.0,'));assert.ok(link.endsWith('?cover=sunday'));
  await click('.j-proof .primary');route('issue/mine');
  await p.goto(link);await ready();assert.match(await one('.j-prose h1').innerText(),/Сандуны/iu);
  await click('.j-index summary');await click('.j-index button:last-of-type');
  assert.match(await one('.j-prose h1').innerText(),/Engels/iu);
  await mark('Сборка выпуска, перестановка, обложка и чтение по ссылке');
 },
 async '02'({p,go,act,click,visible,route,back,mark,one}){
  await go('pick');await act('d-trait','[data-code=pool]');await act('d-trait','[data-code=steam]');
  assert.equal(await p.locator('.d-suitable').count(),6);
  await act('d-trait','[data-code=coffee]');await visible('.d-none');
  await click('.d-none [data-code=coffee]');assert.equal(await p.locator('.d-suitable').count(),6);
  await mark('Пересечение признаков, пустой результат и отмена условия');
  await go('compare/sky,sanduny-ural,ramada?tags=pool,steam');
  await click('.d-feature:has-text("Баня или сауна") .d-from-row');
  route('invite/');assert.match(decodeURIComponent(p.url()),/telegram-270\.1/);
  await act('d-matrix');await visible('.d-guest .d-stations');await act('d-view','[data-mode=same]');
  assert.equal(await p.locator('.d-guest .d-feature').count(),2);
  await mark('Приглашение из строки сравнения с двумя общими признаками');
  await click('.d-guest [href*="post/telegram-270?line=1"]');route('post/telegram-270?line=1');await back();
  await visible('.d-guest .d-stations');assert.match(p.url(),/matrix=1/);assert.match(p.url(),/view=same/);
  await click('.d-guest .d-stations [data-i="1"]');await click('.choice:nth-child(2) .d-item-title');
  route('place/sanduny-ural');assert.match(await one('h1').innerText(),/Сандуны/iu);
  await mark('Чтение источника и возврат к сравнению в приглашении');
 },
 async '03'({p,go,act,click,visible,route,mark,press,state,one,ready}){
  await go('mix');await click('.r-mood[data-key=den-dlya-sebya]');await click('.r-mood[data-key=utro-bez-speshki]');
  await act('r-condition','[data-key=map]');await act('r-pin-feed');await p.reload();await ready();
  assert.equal((await state()).extra.mix.map,'1');await go('my');await click('.r-personal-mix a');await visible('.r-scene');
  assert.match(p.url(),/map=1/);await mark('Своя лента, сохранение условий и возврат');
  await go('duel');await press('1');await click('.bout-vote[data-side="1"]');
  assert.match(p.url(),/moves=01/);await press('Backspace');assert.match(p.url(),/moves=0$/);
  for(let i=0;i<3;i++)await press('1');
  await visible('.bout-result');await click('.bout-both');await visible('.choices.x2');
  assert.equal(await p.locator('.choice').count(),2);assert.match(p.url(),/preview=1/);
  await mark('Выбор в парах с отменой и приглашением двух финалистов');
  await go('invite/engels,gussi?refs=telegram-791.2');await click('.r-together');await act('r-like','[data-key=engels]');await act('r-advance');
  await visible('.two-pass');assert.equal(await p.locator('.two-choice').count(),0);
  await act('r-advance');await act('r-like','[data-key=gussi]');await act('r-like','[data-key=engels]');await act('r-advance');
  assert.equal(await p.locator('.two-match').count(),1);await click('.two-match');route('invite/');assert.ok(p.url().includes('pick=engels'));
  await act('answer');assert.match(await one('#share-text').inputValue(),/Engels/iu);
  await mark('По очереди на одном телефоне, совпадение и ответ');
 },
 async '04'({p,go,act,click,visible,ready,route,mark,press,one,fill,back,copied,root,state,closed}){
  await go();await fill('#memory','Помню, там были жёлтые кресла');
  assert.equal(await p.locator('.neg-piece').count(),3);
  await fill('#memory','жёлтые кресла');await press('Enter');await press('Enter');
  route('frame/pankoff-bakery/0');await press('ArrowRight');route('frame/khinkalny-tsekh/');
  await press('ArrowLeft');route('frame/pankoff-bakery/0');
  await mark('Деталь интерьера, открытие и перелистывание снимков');
  await act('gallery');await visible('#sheet[open]');await press('Escape');await closed();
  await act('neg-pin');assert.ok((await state()).extra.prints.includes('pankoff-bakery.0'));
  await back();assert.equal(await one('#memory').inputValue(),'жёлтые кресла');
  await click('.neg-open-album');route('prints');
  await mark('Полный кадр, сохранение фотографии и личный альбом');
  await go('invite/engels,sanduny-ural?preview=1&refs=telegram-791.2');
  await act('neg-picture','[data-slug=sanduny-ural][data-dir="1"]');await act('choose-quote','[data-slug=engels]');
  await fill('#phrase-query','круассан');await act('select-line','[data-ref="telegram-791.6"]');await closed();
  await act('share-invite');await act('copy-text');const link=(await copied()).trim().split('\n').at(-1);
  assert.ok(link.startsWith(root+'#invite/'));assert.match(link,/photos=/);assert.match(link,/791\.6/);
  await p.goto(link);await ready();await visible('.choices.x2');assert.match(await one('.choice blockquote').innerText(),/круассан/iu);
  await mark('Выбор снимка и абзаца для гостевой ссылки');
 },
 async '05'({p,go,act,click,visible,route,mark,one,fill,closed,close,ready}){
  await go();await click('.e-ring');await click('.e-cta');await click('.e-to-when');route('when');
  await click('[data-val="friends"]');await click('[data-val="blue"]');
  await fill('#e-day','2032-01-24');
  await click('[data-val="13:00"]');await click('#e-add');await click('[data-val="19:00"]');await click('#e-add');await act('e-commit');
  await act('e-stash');await click('.ticket-actions a');route('invite/');await act('share-invite');
  const link=(await one('#share-text').inputValue()).trim().split('\n').at(-1);
  assert.match(link,/paper=blue/);assert.match(link,/occasion=friends/);
  assert.match(decodeURIComponent(link),/20320124-1300,20320124-1900/);await close();
  await mark('Повод, цвет, два времени, сохранение и ссылка');
  await p.goto(link);await ready();await act('e-choose-time');await act('vote');await act('answer');
  const reply=await one('#share-text').inputValue();assert.match(reply,/Engels/iu);assert.match(reply,/13:00/);await close();
  await mark('Выбор времени и места в одном ответе');
  const dl=p.waitForEvent('download');await act('e-calendar');const file=await dl;
  const data=fs.readFileSync(await file.path(),'utf-8');
  assert.match(file.suggestedFilename(),/\.ics$/);assert.ok(data.includes('DTSTART:20320124T080000Z\r\n'));
  assert.ok(data.includes('STATUS:TENTATIVE\r\n'));assert.match(data,/LOCATION:Engels/iu);
  await go('meetings');await visible('.e-shelf');assert.match(await one('.e-shelf').innerText(),/Engels/iu);
  await mark('Файл календаря в UTC, предварительный статус и сохранённая встреча');
 }
};

async function run(){
 const b=await launch(engine);
 const report={engine,release:b.version(),results:[]};
 const path=process.env.ED_LOG||'.lab/flows-'+(args.includes('guide')?'guide':'editions')+'-'+engine+'.json';
 try{
  for(const w of sizes){
   for(const kind of kinds.filter(k=>include(kinds,k))){
    for(let i=0;i<selected.length;i+=2){
     report.results.push(...await Promise.all(selected.slice(i,i+2).map(id=>harness(b,id,w,kind))));
     fs.writeFileSync(path,JSON.stringify(report,null,1)+'\n');
    }
   }
  }
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
