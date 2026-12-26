// End-to-end review of the comparison tool, using its public controls and real iframes.
const assert=require('node:assert/strict'),fs=require('node:fs');
const {launch,localPage,base,settle}=require('./browser.cjs');
const {findAxe,checkAccess}=require('./editions-checks.cjs');
const {versions,steps}=require('../editions/steps.json');
const {address,scene}=require('../editions/scene.mjs');
const args=process.argv.slice(2),engine=args.find(k=>['chromium','webkit','firefox'].includes(k))||'chromium';
const sizes={320:568,360:740,390:844,430:932,540:700,600:840,760:940,761:920,768:1024,820:1080,900:960,901:720,920:820,921:820,1024:768,1090:720,1091:790,1190:720,1191:720,1280:720,1320:800,1321:800,1440:960,1536:1024,1920:1080};
const enabled=w=>!Object.keys(sizes).some(k=>args.includes(k))||args.includes(String(w));
const root=base+'editions/',key='amazing-ekb.comparison.v1';
async function setup(b,w,h){
 const p=await localPage(b,w,h,{hasTouch:w<700,reducedMotion:'reduce'});
 const output={width:w,errors:[],checks:[],audits:[],issues:[]};
 p.on('response',r=>{if(r.status()>=400)output.errors.push(r.status()+' '+r.url())});
 p.on('pageerror',e=>output.errors.push(e.message+' '+(e.stack||'').slice(0,200)));
 p.setDefaultTimeout(5300);
 await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async v=>window.copied=v}}));
 if(args.includes('--axe'))await p.addInitScript({path:findAxe()});
 const one=s=>p.locator(s).first();
 const ready=async()=>{await one('#stage[data-mode]').waitFor({state:'visible'});await settle(p,135)};
 const open=async(q='')=>{await p.goto(root+q);await ready()};
 const pause=async(ms=90)=>{await p.waitForTimeout(ms);await p.evaluate(()=>new Promise(r=>requestAnimationFrame(r)))};
 const click=async s=>{await one(s).click();await pause()};
 const act=(v,x)=>click('[data-act="'+v+'"]'+(x?'[data-val="'+x+'"]':'')+':visible');
 const press=async k=>{await p.keyboard.press(k);await pause()};
 const copied=()=>p.evaluate(()=>window.copied);
 const book=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 const param=k=>new URL(p.url()).searchParams.get(k);
 const frame=k=>p.frameLocator('.live-tile[data-side='+k+'] iframe');
 const frameReady=async(k,slug)=>{await frame(k).locator('main h1').first().waitFor({state:'attached'});if(slug)await frame(k).locator('#app[data-page="'+slug+'"]').waitFor({state:'attached'})};
 const test=async name=>{
  await pause(35);
  const data=await p.evaluate(measure);
  if(data.length)output.issues.push({name,data});
  if(args.includes('--axe')){
   const a=await checkAccess(p);
   output.audits.push({name,rules:a.release,review:a.review,violations:a.violations});
  }
  output.checks.push(name);
 };
 return {p,one,open,click,act,press,ready,book,copied,test,param,pause,frame,frameReady,output};
}
function measure(){
 const visible=s=>[...document.querySelectorAll(s)].filter(n=>n.getClientRects().length);
 const problems=[];
 if(document.documentElement.scrollWidth>innerWidth+1)problems.push('page '+document.documentElement.scrollWidth+' / '+innerWidth);
 for(const n of visible('h1,h2,h3,.tile-name,.lead,.console,.quick,.switch,.mast,.live-header,.zoom-rail,.cap,.demo,.pick,.directory,.on-stage,.sheet-pad,.position,.v-row,.pair-switch,.display')){
  if(!n.classList.contains('sr')&&n.scrollWidth>n.clientWidth+3)problems.push(n.className+' +'+(n.scrollWidth-n.clientWidth));
 }
 for(const n of visible('.console button,.display button,.mast a,.mast button,.demo button,.live-header a,.live-header button,.live-header select')){
  const r=n.getBoundingClientRect();
  if(r.left<-1||r.right>innerWidth+1)problems.push(n.outerHTML.slice(0,65));
 }
 for(const group of visible('.quick,.position,.switch,.live-header,.on-stage,.zoom-actions,.tile-name,.display,.console,.mast')){
  const rows=[...group.children].map(n=>n.getBoundingClientRect()).filter(r=>r.width);
  for(let i=1;i<rows.length;i++){
   const a=rows[i-1],b=rows[i];
   if(a.right-b.left>2&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>2)problems.push('overlap '+group.className+' '+i);
  }
 }
 for(const n of visible('.canvas')){
  const f=n.querySelector('iframe'),r=n.getBoundingClientRect(),k=f.getBoundingClientRect();
  if(Math.abs(r.width-k.width)>1.1||Math.abs(r.height-k.height)>1.1)problems.push('scale '+[r.width,k.width,r.height,k.height].map(Math.round));
  if(document.body.classList.contains('studio-focus')&&r.bottom>innerHeight+1)problems.push('canvas bottom '+r.bottom+' / '+innerHeight);
 }
 for(const n of visible('dialog[open]')){
  if(n.clientHeight<180)problems.push('dialog '+n.clientHeight);
 }
 return problems;
}
async function flows(t,w){
 const {p,one,open,click,act,press,ready,book,copied,test,param,pause,frame,frameReady}=t;
 const mobile=w<=760;
 await open();
 assert.equal(await p.locator('.rack .tile').count(),5);assert.equal(await p.locator('.directory .v-row').count(),5);
 const liveLinks=await p.locator('.tile-foot .launch').evaluateAll(links=>links.map(a=>a.href));
 assert.deepEqual(liveLinks,versions.map(v=>root+v.id+'/'));
 await test('Пять равноправных входов');
 if(mobile){
  await act('scroll','04');await pause(280);
  assert.equal(param('left'),'04');assert.equal(await one('.film-strip [aria-pressed=true]').getAttribute('data-val'),'04');
  await act('scroll','01');await pause(250);
 }
 await click('.chooser');await test('Указатель экранов');
 assert.equal(await p.locator('.groups button').count(),steps.length);
 await click('.groups button[data-val=home]');assert.equal(await p.locator('dialog[open]').count(),0);
 await click('.chooser');await one('#filter').fill('небывалыйэкран');await one('#no-results').waitFor({state:'visible'});
 await act('empty-filter');await one('#filter').fill('глазами');await click('.groups [data-val=invite]');
 assert.equal(param('step'),'invite');await test('Поиск и переход к приглашениям');
 await click('.tile-image[data-val="01"]');await test('Рассмотрение снимка');
 await press('ArrowRight');assert.equal(await one('.zoom-rail .index').textContent(),'02');
 await act('magnify');assert.ok(await one('#sheet.big').isVisible());await act('magnify');
 await click('.zoom-actions .star');await press('Escape');assert.deepEqual((await book()).marks,['invite.02']);
 await click('#notes');const note='Идея для нас <сюда> & потом';
 await one('textarea[data-ver="02"]').fill(note);await test('Мои отметки');
 await act('copy-notes');const cp=await copied();assert.ok(cp.includes(note)&&cp.includes('/02/#invite/'));
 await act('reset-notes');await act('clear-cancel');assert.equal((await book()).notes['02'],note);
 await act('reset-notes');await act('clear-ok');assert.deepEqual((await book()).marks,[]);
 await act('undo-notes');assert.deepEqual((await book()).marks,['invite.02']);
 await p.reload();await ready();await click('#notes');assert.equal(await one('textarea[data-ver="02"]').inputValue(),note);
 await act('see-mark','02');assert.equal(await one('.zoom-rail .index').textContent(),'02');await press('Escape');
 await test('Запись, копирование, отмена очистки, перезапуск и возврат к кадру');
 await act('mono');assert.equal(param('mono'),'1');await act('mono');
 await act('mode','pair');await frameReady('left','invite');await frameReady('right','invite');
 await test('Два приглашения');
 const swap=async(k,v)=>{await one('.version-picker select[data-side='+k+']').selectOption(v);await pause(180);await frameReady(k,'invite')};
 await swap('left','01');if(mobile)await act('side','right');await swap('right','05');
 if(mobile)await act('side','left');
 await act('fit');await pause(220);assert.equal(param('fit'),'1');
 await test('Развёрнутая пара');
 const vote=async(k,s)=>{
  await frame(k).locator('[data-act=vote][data-slug='+s+']').click();
  await frame(k).locator('.answer-box').waitFor({state:'visible'});await pause();
 };
 await vote('left','engels');
 if(mobile)await act('side','right');
 await vote('right','sky');
 assert.match(await frame('left').locator('.answer-box').textContent(),/Engels/iu);
 assert.match(await frame('right').locator('.answer-box').textContent(),/Sky/iu);
 assert.equal(await p.evaluate(()=>Object.keys(localStorage).filter(k=>k.includes('edition.')).length),0);
 await test('Независимые ответы гостя');
 await act('fit');await pause(200);
 await act('reset','right');await frameReady('right','invite');
 assert.equal(await frame('right').locator('.answer-box').count(),0);
 assert.match(await frame('left').locator('.answer-box').textContent(),/Engels/iu);
 await act('copy');assert.ok((await copied()).includes('right=05'));
 await act('device','1440');await frameReady('right');await frameReady('left');
 await test('Смена ширины и сброс одного окна');
 await act('mode','solo');await frameReady('left');
 assert.equal(await p.locator('iframe').count(),1);
 await test('Один настольный гид');
 await act('mode','all');await act('prev');assert.equal(param('step'),'picked-phrase');await act('next');
 assert.equal(param('step'),'invite');await test('Назад и вперёд');
 await click('.chooser');await click('[data-group=unique] [data-val=focus]');
 await test('Индивидуальные возможности');
 await click('.direct-task[data-val=card]');assert.equal(param('step'),'card');await test('Открытки');
 await click('.direct-task[data-val=invite]');assert.equal(param('step'),'invite');
}

async function geometry(t){
 const {p,open,click,act,test,pause,frameReady}=t;
 const visit=async label=>{
  for(const [w,height] of Object.entries(sizes)){
   if(!enabled(w))continue;
   await p.setViewportSize({width:Number(w),height});await pause(150);
   await test(label+' '+w);
  }
 };
 await open();await visit('Главная');
 await click('.chooser');await visit('Все экраны');
 await click('.groups [data-val=second]');await visit('Нестандартный заголовок');
 await act('device','1440');await visit('Большие экраны');
 await open('?mode=pair&fit=1&step=invite&right=05');await frameReady('left');await frameReady('right');await visit('Развёрнутые окна');
 await act('fit');await visit('Окна в макете');
 await open('?mode=pair&fit=1&w=1440&step=focus&left=02&right=04');await frameReady('left');await frameReady('right');await visit('Настольные версии');
}
async function wall(t){
 const {p,open,act,param,one,pause,output}=t;
 await open();
 for(const w of [390,1440]){
  await act('device',String(w));
  for(const s of steps){
   assert.equal(param('step')||'home',s.id);
   const images=p.locator('.rack .tile-image img');
   assert.deepEqual(await images.evaluateAll(nodes=>nodes.map(n=>n.getAttribute('src'))),versions.map(v=>'frames/'+v.id+'-'+s.id+'-'+w+'.jpg'));
   const links=await p.locator('.tile-foot .launch').evaluateAll(a=>a.map(n=>n.getAttribute('href')));
   assert.deepEqual(links,versions.map(v=>address(v,s)));
   assert.equal(await images.evaluateAll(async(nodes,w)=>{
    await Promise.all(nodes.map(i=>i.decode()));
    return nodes.filter(n=>n.naturalWidth===w&&n.naturalHeight===(w===390?844:960)).length;
   },w),5);
   const data=await p.evaluate(measure);
   if(data.length)output.issues.push({name:s.id+' '+w,data});
   output.checks.push(s.id+' '+w);
   await p.locator('.position [data-act=next]').click();await pause(35);
  }
 }
}
async function main(){
 const browser=await launch(engine);
 const report={engine,release:browser.version(),results:[]};
 const path=process.env.ED_LOG||'.lab/compare-'+engine+'.json';
 const pages=args.includes('--geometry')||args.includes('--frames')?[1440]:Object.keys(sizes).map(Number).filter(w=>args.some(x=>/^\d+$/.test(x))?enabled(w):[320,390,901,1440].includes(w));
 try{
  for(const w of pages){
   const t=await setup(browser,w,sizes[w]);
   const r=t.output;
   try{
    if(args.includes('--geometry'))await geometry(t);
    else if(args.includes('--frames'))await wall(t);
    else await flows(t,w);
   }catch(e){
    r.errors.push(e.stack.slice(0,760));
    await t.p.screenshot({path:'.lab/compare-'+engine+'-'+w+'.jpg',timeout:3000}).catch(()=>{});
   }finally{await t.p.close()}
   const failures=r.audits.filter(a=>a.violations.length);
   report.results.push(r);
   fs.writeFileSync(path,JSON.stringify(report,null,1)+'\n');
   console.log(engine,w,'checks',r.checks.length,'issues',r.issues.length,'axe',failures.length,'errors',r.errors.length,r.errors[0]?.slice(0,160)||'');
   if(failures.length||r.errors.length||r.issues.length)process.exitCode=1;
  }
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
