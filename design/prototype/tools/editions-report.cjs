// Review the field guide to the comparison, including all five design examples.
const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto');
const {launch,localPage,settle,base}=require('./browser.cjs');
const {findAxe,checkAccess}=require('./editions-checks.cjs');
const {versions,steps}=require('../editions/steps.json');
const {address}=require('../editions/scene.mjs');
const args=process.argv.slice(2),engine=args.find(n=>['chromium','webkit','firefox'].includes(n))||'chromium';
const sizes={320:568,360:740,369:720,370:720,390:844,430:932,540:760,615:864,616:864,768:1024,830:830,831:820,900:960,901:720,1024:768,1040:780,1041:780,1280:720,1440:960,1920:1080};
const widths=Object.keys(sizes).map(Number).filter(w=>args.some(s=>/^\d+$/.test(s))?args.includes(String(w)):true);
const run=async()=>{
 const b=await launch(engine);
 const pre=args.includes('--prepare');
 const out={engine,release:b.version(),widths,views:0,links:0,downloads:0,checks:[],problems:[],audits:[]};
 const local=base+'editions/',url=local+'report.html',links=new Set();
 const record=value=>out.checks.push(value);
 try{
  const p=await localPage(b,390,844,{acceptDownloads:true,reducedMotion:'reduce'});
  p.on('response',r=>{if(r.status()>=400)out.problems.push([r.status(),r.url()])});
  p.on('pageerror',e=>out.problems.push(String(e)));
  if(args.includes('--axe'))await p.addInitScript({path:findAxe()});
  await p.goto(url+'?v=04#styles');await p.waitForSelector('#design-preview article[data-v="04"]');await settle(p,120);
  const anchor=await p.locator('#styles').evaluate(e=>({
   top:e.getBoundingClientRect().top,
   inset:parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)+parseFloat(getComputedStyle(e).scrollMarginTop)
  }));
  assert.ok(anchor.top>=-1&&anchor.top<=anchor.inset+2,JSON.stringify(anchor));
  assert.equal(await p.locator('#artwork img').count(),5);
  assert.equal(await p.locator('#prompts a').count(),5);
  if(!pre)assert.equal(await p.locator('#measures tbody tr').count(),3);
  record('Ссылка на конкретный дизайн, число гидов и заданий');
  for(const w of widths){
   await p.setViewportSize({width:w,height:sizes[w]});
   for(const v of versions){
    const button=p.locator('#choose-style [data-version="'+v.id+'"]');
    await button.click();await p.waitForSelector('#design-preview [data-v="'+v.id+'"]');
    await p.evaluate(async()=>{await Promise.all([...document.images].map(n=>n.decode()));await document.fonts.ready});
    assert.equal(await button.getAttribute('aria-pressed'),'true');
    assert.equal(await p.locator('[aria-pressed=true]').count(),1);
    assert.equal(new URL(p.url()).searchParams.get('v'),v.id);
    const urls=await p.locator('.try-links a').evaluateAll(all=>all.map(a=>a.getAttribute('href')));
    assert.deepEqual(urls,steps.filter(s=>s.group==='unique').map(s=>address(v,s)));
    assert.equal(await p.locator('.enter-book').getAttribute('href'),v.id+'/');
    const issues=await p.evaluate(()=>{
     const cuts=[];
     const all=s=>[...document.querySelectorAll(s)];
     if(document.documentElement.scrollWidth>innerWidth+1)cuts.push('viewport');
     for(const n of all('main h1,main h2,main h3,main p,main a,main button,main th,main td,main img,.marks')){
      if(!n.clientWidth)continue;
      const r=n.getBoundingClientRect();
      if(r.x<-1||r.right>innerWidth+1||n.scrollWidth-n.clientWidth>3)cuts.push([n.tagName,(n.textContent||n.alt||'').trim().slice(0,42),n.scrollWidth,n.clientWidth]);
     }
     if(all('img').some(n=>!n.complete||!n.naturalWidth))cuts.push('images');
     if(!document.fonts.check('500 16px Onest','Екатеринбург'))cuts.push('Onest');
     const pic=document.querySelector('.prototype').getBoundingClientRect();
     for(const tag of all('.style-copy p,.style-copy h3')){
      const range=new Range();range.selectNodeContents(tag);
      for(const r of range.getClientRects())if(r.top<pic.bottom-2&&r.bottom>pic.top+2&&r.left<pic.right-2&&r.right>pic.left+2)cuts.push(['overlap',tag.textContent.slice(0,32)]);
     }
     return cuts;
    });
    if(issues.length)out.problems.push([w,v.id,issues]);
    if(w===widths[0]){
     for(const href of await p.locator('a[href]').evaluateAll(nodes=>nodes.map(n=>n.href)))links.add(href);
    }
    if(args.includes('--axe')&&[320,390,1440].includes(w)){
     const a=await checkAccess(p);
     if(a.violations.length)out.problems.push([w,v.id,a.violations]);
     out.audits.push({w,id:v.id,review:a.review});
    }
    out.views++;
   }
  }
  record('Смена направления, три функции каждого гида, изображения, шрифты, переносы и размеры');
  for(const link of links){
   const dst=new URL(link);assert.equal(dst.origin,new URL(base).origin);
   if(dst.pathname.endsWith('/report.html')&&dst.hash)assert.equal(await p.locator(dst.hash).count(),1);
   if(dst.searchParams.has('step'))assert.ok(steps.some(s=>s.id===dst.searchParams.get('step')));
   dst.hash='';const r=await p.request.head(dst.href);assert.equal(r.status(),200,link);out.links++;
  }
  record('Внутренние ссылки и переходы к разделам');
  if(!pre){
   const data=require('../verification/editions.json');
   for(const v of versions){
    const ready=p.waitForEvent('download',{timeout:7000});
    await p.locator('#artwork a').nth(+v.id-1).click();
    const dl=await ready;
    const digest=crypto.createHash('sha256').update(fs.readFileSync(await dl.path())).digest('hex');
    assert.equal(digest,data.samples[v.id].sha256);
    assert.equal(dl.suggestedFilename(),'Amazing-EKB-'+v.id+'.png');out.downloads++;
    await dl.delete();
   }
   record('Загрузка образца по каждому из пяти сохранённых SHA-256');
   await p.goto(url+'#tests');await p.waitForSelector('#measures table');
   assert.ok(await p.locator('#tests h2').first().isVisible());
  }
 }catch(e){out.problems.push(e.stack.slice(0,700))}
 finally{await b.close()}
 console.log(engine,out.views,'views',out.links,'links',out.downloads,'png',out.problems.length,'issues');
 if(out.problems.length){console.log(JSON.stringify(out.problems.slice(0,2)).slice(0,590));process.exitCode=1}
 fs.writeFileSync(process.env.ED_LOG||'.lab/report-'+engine+'.json',JSON.stringify(out,null,1)+'\n');
};
run().catch(e=>{console.error(e);process.exitCode=1});
