// Visual integrity across responsive breakpoints. Read alongside the actual reference screenshots.
const {launch,localPage,settle,base}=require('./browser.cjs');
const {seed}=require('./examples.cjs');
const fs=require('node:fs');
const assert=require('node:assert/strict');
const widths=[320,360,390,430,540,600,660,768,820,900,901,1024,1170,1280,1440,1920];
const heights={320:568,360:740,390:844,430:932,540:700,600:840,660:840,768:1024,820:1180,900:960,901:720,1024:768,1170:820,1280:800,1440:960,1920:1080};
const screens=['home','home?issue=vecher-vdvoem','home?issue=den-dlya-sebya','home?issue=za-gorod','home?issue=poprobovat-novoe','collections','collection/utro-bez-speshki','collection/za-gorod','catalog','catalog/all','catalog/all?f=text,map&sort=newest&view=frames','category/baths','category/beauty','ideas','ideas?theme=za-gorod','search','search?q=пихта','search?q=доставка+вафель&part=posts','search?q=zz-ноль-00000','archive','archive?format=video','archive?source=dz','place/sanduny-ural','place/engels','place/donna-olivia','place/privet-livan','place/novo-tikhvinsky','place/powerhouse','archive?format=later','post/telegram-823','post/telegram-742','post/dzen-aSm65JjKb2jWhxpF','post/telegram-270','post/telegram-270?q=пихта','post/telegram-270?line=2','post/telegram-791?pen=1','post/telegram-865','my','my/lists','my/quotes','my/notes','my/been','my/recent','list/ex-slow','list/ex-slow?edit=1','shared/sky,engels','plan','invite/engels,sky,gussi?preview=1','invite/sanduny-ural,donna-olivia?preview=1&refs=telegram-270.2','invite/engels?preview=1&refs=telegram-791.2','invite/sanduny-ural?preview=1&refs=telegram-270.9','invite/engels?refs=telegram-791.2','invite/engels,sky,gussi?pick=sky','map','map?point=t3&geo=off','about','quiz','quiz?a=1&reveal=1','quiz?a=1032&done=1','bad-route'];
const step=async p=>p.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});
async function run(engine){
 const b=await launch(engine);
 const p=await localPage(b,390,844,{reducedMotion:'reduce'});
 await seed(p);
 const issues=[],measures={},tools=new Set(),notes=new Map();
 let n=0,nchecks=0,nimages=0;
 p.on('pageerror',e=>issues.push('Страница · '+e.message));
 p.on('response',r=>{if(r.status()>=400)issues.push(r.status()+' '+r.url().slice(base.length))});
 try{
  await p.goto(base+'final/');
  await p.waitForSelector('main h1',{state:'attached'});
  await settle(p,0);
  for(const screen of screens){
   await p.evaluate(s=>location.hash=s,screen);
   await step(p);
   await p.waitForSelector('main h1',{state:'attached'});
   measures[screen]=[];
   const index=screens.indexOf(screen);
   for(const w of (index%2?widths.slice().reverse():widths)){
    await p.setViewportSize({width:w,height:heights[w]});await step(p);
    const m=await p.evaluate(()=>{
     const doc=document.documentElement;
     const seen=selector=>Array.from(document.querySelectorAll(selector)).filter(v=>v.getClientRects().length&&v.getBoundingClientRect().width);
     const controls=seen('main button,main a,main input,main select,.main-nav a,.brand-line a,.brand-line button');
     const key=v=>(v.getAttribute('data-act')||v.id||v.classList[0]||v.parentElement?.classList[0]||v.tagName)+' '+(v.textContent||v.title||'').trim().slice(0,25);
     const out=controls.filter(v=>{
      if(v.closest('.negatives,.slide-strip,.sr'))return false;
      const r=v.getBoundingClientRect();
      return r.left< -1||r.right>innerWidth+1;
     }).map(key);
     const clipped=seen('main h1:not(.sr),main h2:not(.sr),main h3,button.primary,button.secondary,a.primary,a.secondary,main .was,main .subnav a,main .subnav button').filter(v=>v.scrollWidth>v.clientWidth+3&&v.clientWidth>0&&getComputedStyle(v).overflowX!=='auto').map(key);
     const tiny=controls.filter(v=>{const r=v.getBoundingClientRect();return r.width<23.5||r.height<23.5}).map(key);
     return {overflow:doc.scrollWidth-innerWidth,height:doc.scrollHeight,controls:controls.length,clipped,out,tiny,broken:seen('img').filter(t=>t.complete&&!t.naturalWidth).length,photos:seen('img').length,h1:document.querySelector('main h1')?.textContent};
    });
    ++n;nchecks+=m.controls;nimages+=m.photos;
    if(m.overflow>1||m.broken||m.out.length||m.clipped.length||!m.h1||(!screen.startsWith('bad-route')&&m.h1==='Такой страницы нет'))issues.push({screen,w,...m});
    if(m.tiny.length)for(const t of m.tiny){
     const k=t.split(' ')[0];notes.set(k,notes.get(k)||[screen,w,t]);
    }
    measures[screen].push([w,m.height,m.overflow]);
   }
   if(index%10===9)console.log(engine,index+1,issues.length);
  }
 }catch(e){issues.push(String(e).split('\n')[0]+' '+p.url())}
 finally{await b.close()}
 for(const seq of Object.values(measures))seq.sort((a,b)=>a[0]-b[0]);
 const out={engine,version:b.version(),screens:screens.length,widths,heights,states:n,visibleControls:nchecks,photoSlots:nimages,problems:issues,small:[...notes.values()],legend:['ширина','высота документа','горизонтальное переполнение'],measures};
 fs.writeFileSync('verification/layout-'+engine+'.json',JSON.stringify(out)+'\n');
 console.log(engine,n,'issues',issues.length,JSON.stringify(issues.slice(0,3)).slice(0,1450),'small',JSON.stringify(out.small).slice(0,800));
 if(issues.length||n!==screens.length*widths.length)process.exitCode=1;
}
(async()=>{for(const engine of process.argv.slice(2).length?process.argv.slice(2):['chromium','webkit','firefox'])await run(engine)})().catch(e=>{console.error(e);process.exitCode=1});
