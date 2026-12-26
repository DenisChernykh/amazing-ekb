// Test the independent review page, provenance, exported example and old entry points.
// All browser traffic is restricted to the local server by browser.cjs.
const fs=require('node:fs'),assert=require('node:assert/strict');
const {launch,localPage,base,settle}=require('./browser.cjs');
const {findAxe,checkAccess}=require('./editions-checks.cjs');
const {steps,versions}=require('../editions/steps.json');
const {library,getLink,captures,groups}=require('../guide/states.mjs');
const states=library(steps);
const engine=process.argv.find(k=>['chromium','webkit','firefox'].includes(k))||'chromium';
const out='.lab/guide/review-'+engine+'.json';
const gallery=base+'guide/review.html';
const report={engine,layout:[],audit:[],issues:[],checks:[]};
const ok=name=>{report.checks.push(name);console.log(engine,name)};
const actions=page=>key=>page.locator('[data-act="'+key+'"]').first();
const ready=async p=>p.locator('#app[data-page] main h1').first().waitFor({state:'attached'});
async function measure(p,w,h){
 await p.setViewportSize({width:w,height:h});await settle(p,120);
 const m=await p.evaluate(()=>{
  const off=[...document.querySelectorAll('.toolbar button,.toolbar a,.top a,.details a')].filter(n=>{
   const r=n.getBoundingClientRect();return r.width>1&&(r.left<-1||r.right>innerWidth+1);
  }).map(n=>n.textContent);
  const frames=[...document.querySelectorAll('.viewport')].map(n=>{
   const a=n.getBoundingClientRect(),b=n.firstElementChild.getBoundingClientRect();
   return a.left>=-1&&a.right<=innerWidth+1&&a.width>85&&Math.abs(a.width-b.width)<1.1&&Math.abs(a.height-b.height)<1.1;
  });
  return {off,frames,mode:document.querySelector('#modes [aria-pressed=true]').dataset.act,extra:document.documentElement.scrollWidth-innerWidth};
 });
 if(m.off.length||m.extra>1||m.frames.length!==(m.mode==='pair'?2:1)||!m.frames.every(Boolean))report.issues.push({w,h,...m});
 report.layout.push([w,h,m.mode]);
 if(engine==='chromium'&&[320,390,1440].includes(w)){
  const result=await checkAccess(p);
  report.audit.push({w,mode:m.mode,manual:result.review});
  if(result.violations.length)report.issues.push({w,axe:result.violations});
 }
}
async function content(p){
 await p.goto(base+'guide/');await ready(p);
 report.content=await p.evaluate(async()=>{
  const {post,texts,places,owner,pictures,sets,cats,db}=await import('../assets/core.js');
  const {season,quote}=await import('./season.js');
  const {key}=await import('../final/state.js');
  const stops=season.flatMap(s=>s.stops.map(([id])=>'telegram-'+id));
  const distinct=new Set(stops.map(k=>owner[k].slug));
  const ensure=(v,k)=>{if(!v)throw Error(k)};
  for(const [id,body] of Object.entries(texts)){
   const sample=quote(post[id]);ensure(sample&&body.includes(sample),id);
  }
  for(const s of season){
   ensure(s.stops.some(([n])=>owner['telegram-'+n].slug===s.image[0]),'cover '+s.slug);
   for(const [n] of s.stops){
    const id='telegram-'+n;
    ensure(post[id]?.date&&texts[id]&&owner[id]&&quote(post[id]),'stop '+id);
   }
  }
  ensure(key==='amazing-ekb.edition.guide.v1','storage');
  return {date:db.importedOn,places:places.length,posts:Object.keys(post).length,linked:Object.keys(owner).length,texts:Object.keys(texts).length,photos:new Set(places.flatMap(pictures)).size,withMap:places.filter(p=>p.mapsUrl).length,categories:cats.length,collections:sets.length,winter:season.length,stops:stops.length,distinct:distinct.size};
 });
 const c=report.content;
 assert.deepEqual([c.places,c.posts,c.linked,c.texts,c.photos,c.withMap,c.categories,c.collections,c.winter,c.stops,c.distinct],[58,244,119,66,166,15,22,5,4,14,14]);
 ok('Источники всех выдержек, четыре подборки и 14 разных мест');
 for(const item of ['final/',...versions.map(x=>'editions/'+x.id+'/')]){
  await p.goto(base+item+'?example=empty#home');await ready(p);
  assert.doesNotMatch(await p.locator('main h1').first().textContent(),/не открылся|страницы нет/iu);
  await p.goto(base+item+'?example=empty#invite/engels,sky,gussi');
  await p.locator('.choice').first().waitFor();assert.equal(await p.locator('.choice').count(),3);
 }
 ok('Первая сборка и пять прежних гидов, главные и полученные приглашения');
}
async function postcard(p){
 const sample=states.find(s=>s.id==='signature');
 await p.goto(new URL(getLink(sample,false),gallery).href);
 await p.locator('.paper-art[data-ready="true"] canvas').waitFor();
 assert.equal(await p.locator('#sign').inputValue(),'Маш, давай в субботу в 11?');
 assert.ok(!p.url().includes('Маш'));
 const d=p.waitForEvent('download');await p.locator('.art-save').click();
 const file=await d;
 const buffer=fs.readFileSync(await file.path());
 assert.deepEqual([buffer.readUInt32BE(16),buffer.readUInt32BE(20)],[1080,1350]);
 if(process.argv.includes('--export'))await file.saveAs('screenshots/guide/otkrytka.png');
 ok('Открытка с личной строкой, выгрузка PNG 1080 × 1350');
}
async function tour(p){
 await p.goto(base);
 await p.locator('.launches a[href$="/guide/"]').first().waitFor();
 await p.goto(gallery+'?mode=pair#home');
 const act=actions(p),select=p.locator('#goto');
 const row=n=>p.frameLocator('#surfaces iframe').nth(n);
 const waitFrames=async(n=2,selector='#app[data-page] main h1')=>{
  await Promise.all(Array.from({length:n},(_,i)=>row(i).locator(selector).first().waitFor({state:'attached'})));
 };
 await waitFrames();
 assert.equal(await select.locator('option').count(),states.length);
 const ids=await select.locator('option').evaluateAll(nodes=>nodes.map(n=>n.value));
 assert.deepEqual(ids,states.map(a=>a.id));
 assert.equal(new Set(ids).size,65);
 assert.equal(await p.locator('#state-list details').count(),groups.length);
 assert.ok(states.every(s=>s.id&&s.title&&s.path));
 for(const id of captures)for(const w of [390,1440])assert.ok(fs.statSync('screenshots/guide/'+id+'-'+w+'.jpg').size>5000);
 ok('Все группы, пункты меню и 26 снимков');
 await act('next').click();
 await waitFrames(2,'.suggestion mark');
 assert.equal(await select.inputValue(),'suggestions');
 await row(0).locator('.suggestion').first().click();
 await row(0).locator('.spot-ctas').waitFor();
 assert.equal(await row(1).locator('#clue').inputValue(),'пихта');
 await act('again').click();await waitFrames(2,'.suggestion mark');
 assert.equal(await row(0).locator('#clue').inputValue(),'пихта');
 await act('prev').click();await waitFrames(2,'.winter-tile');
 await act('prev').press('ArrowLeft');
 assert.equal(await select.inputValue(),states.at(-1).id);
 await act('next').click();await waitFrames(2,'.winter-tile');
 assert.equal(await select.inputValue(),'home');
 ok('Окна независимы, сброс, стрелки, переход с первого на последний и обратно');
 await p.locator('#state-list [href="#fir"]').click();await waitFrames(2,'.spot-ctas');
 await p.locator('.top a[href="#why"]').click();
 await p.locator('.situations a[href="#signature"]').click();
 await waitFrames(2,'.paper-art[data-ready=true]');
 assert.match(await p.locator('.standalone').getAttribute('href'),/sample=signature/);
 for(const [w,h] of [[1440,960],[1321,850],[1080,760],[941,650],[901,780],[768,1024],[568,320],[390,844],[320,568]])await measure(p,w,h);
 for(const mode of ['phone','wide']){
  await act(mode).click();await waitFrames(1,'.paper-art[data-ready=true]');
  for(const [w,h] of [[320,568],[390,844],[1440,960]])await measure(p,w,h);
 }
 await select.selectOption('warm');await waitFrames(1,'.winter-stop');
 assert.equal(await row(0).locator('.winter-stop').count(),4);
 await select.selectOption('home');await waitFrames(1,'.winter-tile');
 assert.equal(await row(0).locator('footer a[href="review.html"]').getAttribute('target'),'_top');
 ok('Переход из описания к открытке, все режимы, нативный выбор и размеры');
 await p.locator('.top a[href="#styles"]').click();
 for(const chip of await p.locator('.inks button').all()){
  await chip.click();
  assert.equal(await p.evaluate(()=>window.copied),await chip.locator('code').textContent());
 }
 await p.locator('.type-pair a[href="#fir"]').click();await waitFrames(1,'.passage mark');
 assert.equal(await select.inputValue(),'fir');
 await p.goBack();assert.equal(new URL(p.url()).hash,'#styles');
 ok('Палитра, переход от примера шрифта к цитате и возврат к дизайну');
}
async function main(){
 fs.mkdirSync('.lab/guide',{recursive:true});
 const b=await launch(engine);report.release=b.version();
 try{
  const p=await localPage(b,1440,960,{reducedMotion:'reduce'});
  p.on('pageerror',e=>report.issues.push(e.message));
  p.on('response',r=>{if(r.status()>=400)report.issues.push(r.status()+' '+r.url())});
  await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async s=>window.copied=s}}));
  if(engine==='chromium')await p.addInitScript({path:findAxe()});
  await postcard(p);
  if(engine==='chromium')await content(p);
  await tour(p);
  assert.deepEqual(report.issues,[]);
 }catch(e){report.issues.push(e.message.slice(0,760));throw e}
 finally{await b.close();fs.writeFileSync(out,JSON.stringify(report,null,1)+'\n')}
}
main().catch(e=>{console.error(e.stack.slice(0,900));process.exitCode=1});
