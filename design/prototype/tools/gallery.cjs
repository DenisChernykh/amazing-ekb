// Actual browser frames only. Overlays are opened via their visible, real controls.
const assert=require('node:assert/strict');
const {launch,base,localPage,settle}=require('./browser.cjs');
const items=require('../gallery/items.json'),{diary}=require('./examples.cjs');
const fs=require('node:fs');
const selected=process.argv.slice(2);
const dir='screenshots/final/';
fs.mkdirSync(dir,{recursive:true});
async function save(b,w,h){
 const p=await localPage(b,w,h,{hasTouch:w<600});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('response',r=>{if(r.status()>=400)errors.push(String(r.status())+' '+r.url())});
 await p.goto(base+'gallery/items.json');
 for(const {id,path,example,show} of items.filter(x=>!selected.length||selected.includes(x.id))){
  const mock=example==='invite'?{...diary,plan:['engels','sky','gussi'],planRefs:{engels:'telegram-791'}}:example==='diary'?diary:null;
  await p.evaluate(state=>{
   const k='amazing-ekb.journal.v1';
   if(state)localStorage.setItem(k,JSON.stringify(state));else localStorage.removeItem(k);
  },mock);
  // A new document prevents leaks across scenarios and preserves single-screen deep links.
  await p.goto(base+'final/#'+path);
  await p.waitForSelector('main h1',{state:'attached'});
  await settle(p,450);
  if(show){
   const button=p.locator('main [data-act="'+show+'"]:visible').first();
   await button.click();
   await p.waitForSelector('dialog[open]');
   await settle(p,400);
  }
  const fullPage=id.endsWith('-full');
  if(fullPage)await p.evaluate(async()=>{
   document.querySelectorAll('img').forEach(i=>i.loading='eager');
   await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})));
  });
  const result=await p.evaluate(()=>[document.querySelector('main h1').textContent.trim(),document.documentElement.scrollWidth,[...document.images].filter(t=>t.complete&&!t.naturalWidth).length]);
  console.log(w,id,...result);
  assert.ok(result[0]&&!['Такой страницы нет','Список недоступен','Журнал не открылся'].includes(result[0]));
  assert.ok(result[1]<=w+1);assert.equal(result[2],0);assert.deepEqual(errors,[]);
  await p.screenshot({path:dir+id+'-'+w+'.jpg',quality:92,fullPage});
  await p.goto(base+'gallery/items.json');
 }
 await p.close();
}
(async()=>{
 const b=await launch('chromium');
 try{await Promise.all([save(b,390,844),save(b,1440,960)])}
 finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
