// Capture the same demo that is shown in the comparison. One new document
// per state. An iframe hides the demo banner using the real embedded mode.
const {launch,base,localPage}=require('./browser.cjs');
const {versions,steps}=require('../editions/steps.json');
const fs=require('node:fs'),path=require('node:path');
const options=new Set(process.argv.slice(2));
const dest=process.env.ED_FRAMES||'editions/frames';
const host=base+'__local_frame_studio__';
const {address}=require('../editions/scene.mjs');
function link(ver,step){return base+(ver.id==='guide'?'':'editions/')+address(ver,step,true)}
async function studio(b,w,h){
 const p=await localPage(b,w,h,{hasTouch:w<600});
 p.setDefaultTimeout(7500);
 const errors=[];let url='';
 p.on('pageerror',e=>errors.push(url+' · '+e.message+' '+(e.stack||'').slice(0,480)));
 p.on('response',r=>{if(r.status()>=400)errors.push(String(r.status())+' '+r.url())});
 await p.route(host,r=>r.fulfill({status:200,contentType:'text/html;charset=utf-8',body:'<!doctype html><style>*{margin:0;border:0}iframe{display:block;width:100vw;height:100vh}</style><iframe title="Проверка версий"></iframe>'}));
 await p.goto(host);
 const frame=p.frameLocator('iframe');
 async function open(ver,step){
  url=link(ver,step);
  await p.evaluate(()=>{document.querySelector('iframe').remove();const f=document.createElement('iframe');f.title='Проверка версий';document.body.append(f)});
  await p.locator('iframe').evaluate((f,url)=>f.src=url,url);
  await frame.locator('main h1').first().waitFor({state:'attached'});
  await frame.locator('#app[data-page]').waitFor({state:'visible'});
  if(step.show&&step.show!=='suggestions')await frame.locator('dialog[open]').waitFor({state:'visible'});
  if(step.show==='postcard')await frame.locator('.paper-art[data-ready=true] canvas').waitFor({state:'visible'});
  const f=p.frames().find(f=>f.url()===url)||p.frames().at(-1);
  await f.evaluate(async()=>{
   await document.fonts.ready;
   const visible=Array.from(document.images).filter(i=>i.getBoundingClientRect().width&&i.getBoundingClientRect().top<innerHeight&&i.getBoundingClientRect().bottom>0);
   await Promise.all(visible.map(i=>i.decode().catch(()=>{})));
   const once=document.getAnimations().filter(a=>a.effect.getTiming().iterations!==Infinity);
   await Promise.race([Promise.allSettled(once.map(a=>a.finished)),new Promise(resolve=>setTimeout(resolve,950))]);
   await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  });
  if(step.id==='pen')await p.waitForTimeout(420);
  await p.waitForTimeout(115);
  const report=await f.evaluate(()=>({
   title:document.querySelector('main h1')?.innerText,
   page:document.querySelector('#app').dataset.page,
   viewport:innerWidth,width:document.documentElement.scrollWidth,height:document.body.scrollHeight,
   bad:[...document.images].filter(i=>i.complete&&!i.naturalWidth).length,
   hint:!!document.querySelector('#status-line:not([hidden]) .example-hint'),
   dialog:document.querySelector('dialog[open] h2')?.innerText
  }));
  if(report.width>report.viewport+1||!report.title||report.bad||report.hint||/Такой страницы нет|не открылся/iu.test(report.title))errors.push(url+' · '+JSON.stringify(report));
  return {f,report};
 }
 return {p,frame,open,errors};
}
async function shoot(browser,width,height){
 const {p,open,errors}=await studio(browser,width,height);
 const picked=(id,set)=>!set.some(item=>options.has(item.id))||options.has(id);
 const todo=steps.filter(s=>picked(s.id,steps));
 const jobs=versions.filter(v=>picked(v.id,versions));
 const reports=[];
 try{
  for(const step of todo){
   for(const v of jobs){
    const name=v.id+'-'+step.id+'-'+width;
    const file=path.join(dest,name+'.jpg');
    if(options.has('missing')&&fs.existsSync(file))continue;
    try{
     const {report}=await open(v,step);if(report.viewport!==width)throw Error('Unexpected viewport '+report.viewport);reports.push({name,...report});
     await p.screenshot({path:file,quality:88,scale:'css',type:'jpeg'});
    }catch(e){errors.push(name+' '+String(e).slice(0,360));console.error('ERR',name,String(e).slice(0,180))}
   }
   console.log(width,step.id,reports.length,errors.length);
  }
 }finally{await p.close()}
 if(fs.existsSync('.lab'))fs.writeFileSync('.lab/frames-'+width+'.json',JSON.stringify({reports,errors},null,1));
 if(errors.length)throw new Error(errors.slice(0,10).join('\n'));
}
module.exports={studio,link};
if(require.main===module)(async()=>{
 fs.mkdirSync(dest,{recursive:true});
 const b=await launch('chromium');
 try{
  const list=await Promise.allSettled([[390,844],[1440,960]].filter(([w])=>!(options.has('390')||options.has('1440'))||options.has(String(w))).map(v=>shoot(b,...v)));
  for(const t of list)if(t.status==='rejected'){console.error(t.reason);process.exitCode=1}
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
