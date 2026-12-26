// Capture the real application in an isolated iframe. Keep the old five-guide
// review intact, including its own fixtures, routes, history and storage.
const {launch}=require('./browser.cjs');
const {studio}=require('./editions-frames.cjs');
const {checkAccess,inspect,findAxe}=require('./editions-checks.cjs');
const {guide,library,captures}=require('../guide/states.mjs');
const fs=require('node:fs');
const args=process.argv.slice(2);
const engine=['webkit','firefox','chromium'].find(v=>args.includes(v))||'chromium';
const axe=args.includes('--axe'),shoot=args.includes('--frames');
const sizes={320:568,360:740,375:812,390:844,430:932,480:780,568:320,600:890,720:875,721:1024,768:1024,820:1180,900:940,901:690,1024:768,1280:720,1440:960,1920:1080,2560:1440};
const all=library(require('../editions/steps.json').steps);
const choose=(items,id)=>!items.some(x=>args.includes(String(x)))||args.includes(String(id));
const widths=Object.keys(sizes).filter(w=>choose(Object.keys(sizes),w)&&(!shoot||['390','1440'].includes(w))).map(Number);
const selected=all.filter(s=>choose(all.map(s=>s.id),s.id)&&(!shoot||captures.includes(s.id)));
const out=process.env.GUIDE_LOG||'.lab/guide/'+(shoot?'frames':axe?'axe':'layout')+'-'+engine+'.json';
const size=w=>({width:w,height:sizes[w]});
async function run(){
 fs.mkdirSync('.lab/guide',{recursive:true});
 if(shoot)fs.mkdirSync('screenshots/guide',{recursive:true});
 const b=await launch(engine);
 const {p,open,errors}=await studio(b,widths[0],sizes[widths[0]]);
 const report={engine,release:b.version(),widths,steps:selected.map(s=>s.id),states:0,issues:[],audit:[],review:{},errors};
 const save=()=>fs.writeFileSync(out,JSON.stringify(report,null,1)+'\n');
 await p.emulateMedia({reducedMotion:'reduce'});
 if(axe)await p.addInitScript({path:findAxe()});
 try{
  for(const [i,s] of selected.entries()){
   try{
    if(shoot)console.log('Capturing',s.id);
    const {f}=await open(guide,s);
    if(s.id==='message')await f.locator('.delivery-text textarea').waitFor({state:'visible'});
    if(s.id==='proof')await f.locator('#sheet.proof').waitFor({state:'visible'});
    if(s.id==='suggestions')await f.locator('#quick-results .suggestion').first().waitFor({state:'visible'});
    if(s.id==='signature')await f.locator('.paper-art[data-ready=true]').waitFor();
    for(const w of i%2?[...widths].reverse():widths){
     await p.setViewportSize(size(w));
     await f.evaluate(async()=>{await document.fonts.ready;await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(done))))});
     const m=await f.evaluate(inspect);
     if(m.over>1||m.cuts.length||m.off.length||m.invalid||m.broken)report.issues.push({id:s.id,w,...m});
     if(axe){
      const a=await checkAccess(f);
      report.axe=a.release;
      for(const k of a.review)report.review[k]=(report.review[k]||0)+1;
      if(a.violations.length)report.audit.push({id:s.id,w,issues:a.violations});
     }
     if(shoot){
      await f.evaluate(async()=>{
       const visible=[...document.images].filter(n=>{
        const r=n.getBoundingClientRect();
        return r.width>0&&r.height>0&&r.top<innerHeight&&r.bottom>0&&r.left<innerWidth&&r.right>0;
       });
       const timedOut=new Promise((_,reject)=>setTimeout(()=>reject(Error('Visible image timeout')),5000));
       await Promise.race([Promise.all(visible.map(im=>im.decode())),timedOut]);
       await document.fonts.ready;
       await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
      });
      await p.waitForTimeout(140);
      await p.screenshot({path:'screenshots/guide/'+s.id+'-'+w+'.jpg',quality:93,animations:'disabled'});
     }
     report.states++;
    }
   }catch(e){errors.push(s.id+' '+e.message.slice(0,400))}
   if(i%5===0){save();console.log(engine,s.id,report.states,report.issues.length,report.audit.length,errors.length)}
  }
 }finally{await b.close();save()}
 const {issues,audit,states}=report;
 console.log({engine,states,geometry:issues.length,audit:audit.length,errors:errors.length});
 if(issues.length||audit.length||errors.length||states!==selected.length*widths.length)process.exitCode=1;
}
run().catch(e=>{console.error(e);process.exitCode=1});
