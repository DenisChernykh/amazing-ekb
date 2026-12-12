// The same states used by the comparison, in a real browser document.
// Screens are always isolated. All outbound requests are blocked in browser.cjs.
const fs=require('node:fs'),path=require('node:path');
const {launch,base}=require('./browser.cjs');
const {studio}=require('./editions-frames.cjs');
const {versions,steps}=require('../editions/steps.json');
const args=process.argv.slice(2),engine=args.find(v=>['chromium','firefox','webkit'].includes(v))||'chromium';
const a11y=args.includes('--axe');
function findAxe(){
 if(process.env.AXE_MODULE)return require.resolve(process.env.AXE_MODULE);
 try{return require.resolve('axe-core')}catch{}
 const modules=path.join(__dirname,'../../../node_modules/.pnpm');
 const v=fs.readdirSync(modules).find(name=>name.startsWith('axe-core@'));
 if(v)return path.join(modules,v,'node_modules/axe-core/axe.min.js');
 throw Error('Укажите путь к axe.min.js в AXE_MODULE');
}

const tags=['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa'];

const heights={320:568,360:740,375:812,390:844,430:932,540:700,600:840,660:840,768:1024,820:1180,900:960,901:720,1024:768,1170:820,1280:720,1440:960,1920:1080};
const pick=(collection,v)=>!collection.some(k=>args.includes(String(k)))||args.includes(String(v));
const widths=Object.keys(heights).map(Number).filter(v=>pick(Object.keys(heights),v));
const jobs=versions.filter(v=>pick(versions.map(x=>x.id),v.id));
const todo=steps.filter(s=>pick(steps.map(x=>x.id),s.id));
const size=w=>({width:w,height:heights[w]});
function inspect(){
 const all=s=>[...document.querySelectorAll(s)];
 const visible=n=>n.getClientRects().length&&n.getBoundingClientRect().width>2;
 const title=document.querySelector('main h1')?.textContent;
 const name=n=>(n.dataset.act||n.classList[0]||n.id||n.tagName)+' '+(n.textContent||n.title||n.ariaLabel||'').trim().slice(0,30);
 const seen=s=>all(s).filter(visible);
 function carousel(node){
  for(let p=node.parentElement;p&&p!==document.body;p=p.parentElement){
   if(/auto|scroll/.test(getComputedStyle(p).overflowX)&&p.scrollWidth>p.clientWidth+1)return true;
  }
  return false;
 }
 const interactive=seen('header a,header button,nav a,main a,main button,main input,main select,#sheet button,#sheet input,#sheet a,#sheet select');
 const off=interactive.filter(n=>{
  const r=n.getBoundingClientRect();return (r.left<-1||r.right>innerWidth+1)&&!carousel(n);
 }).map(name);
 const cuts=seen('h1:not(.sr),h2:not(.sr),h3,button.primary,a.primary,button.secondary,a.secondary,button.tag,button.paper-link,a.paper-link,.e-mate strong').filter(n=>n.scrollWidth-n.clientWidth>4&&n.clientWidth>0&&!/auto|scroll/.test(getComputedStyle(n).overflowX)).map(name);
 const media=seen('img'),broken=media.filter(n=>n.complete&&!n.naturalWidth).length;
 const over=document.documentElement.scrollWidth-innerWidth;
 const pg=document.querySelector('#app').dataset.page;
 const invalid=!title||title==='Такой страницы нет'||!pg;
 return {over,off,cuts,broken,invalid,controls:interactive.length,pictures:media.length};
}
async function checkAccess(f){
 return f.evaluate(async values=>{
  const axe=window.axe;
  if(!axe)throw Error('axe-core missing');
  const out=await axe.run(document,{runOnly:{type:'tag',values},iframes:false});
  if(!out.passes.length)throw Error('No rules ran');
  return {release:axe.version,review:out.incomplete.map(a=>a.id),
   violations:out.violations.map(({id,nodes,impact})=>({id,impact,total:nodes.length,sample:nodes.slice(0,3).map(n=>[n.target.join(' '),n.failureSummary?.slice(0,350)])}))};
 },tags);
}
async function survey(b,v){
 const {p,open,errors}=await studio(b,widths[0],heights[widths[0]]);
 await p.emulateMedia({reducedMotion:'reduce'});
 if(a11y)await p.addInitScript({path:findAxe()});
 const result={version:v.id,states:0,photos:0,controls:0,issues:[],auditProblems:[],review:{},errors};
 try{
  for(const [n,s] of todo.entries()){
   try{
    const {f}=await open(v,s);
    const order=n%2?widths.slice().reverse():widths;
    for(const w of order){
     await p.setViewportSize(size(w));
     await f.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r))))});
     const m=await f.evaluate(inspect);
     if(m.over>1||m.cuts.length||m.off.length||m.invalid||m.broken)result.issues.push({step:s.id,w,...m});
     if(a11y){
      const info=await checkAccess(f);
      result.axe=info.release;
      for(const k of info.review)result.review[k]=(result.review[k]||0)+1;
      if(info.violations.length)result.auditProblems.push({step:s.id,w,issues:info.violations});
     }
     result.states++;result.controls+=m.controls;result.photos+=m.pictures;
    }
   }catch(e){errors.push(s.id+' '+String(e).slice(0,410))}
   if(n%10===9||n===todo.length-1)console.log(engine,v.id,s.id,result.states,'layout',result.issues.length,'axe',result.auditProblems.length,'errors',errors.length);
  }
 }finally{await p.close()}
 return result;
}
async function run(){
 const b=await launch(engine);
 const report={engine,release:b.version(),widths,heights,scenes:todo.map(s=>s.id),axe:a11y?tags:false,guides:[]};
 const out=process.env.ED_LOG||'.lab/'+(a11y?'axe-':'layout-')+'editions-'+engine+'.json';
 try{
  for(const v of jobs){
   const result=await survey(b,v);
   report.guides.push(result);
   fs.writeFileSync(out,JSON.stringify(report,null,1)+'\n');
   if(result.states!==todo.length*widths.length||result.issues.length||result.auditProblems.length||result.errors.length)process.exitCode=1;
  }
 }finally{await b.close()}
}
module.exports={findAxe,checkAccess,inspect};
if(require.main===module)run().catch(e=>{console.error(e);process.exitCode=1});
