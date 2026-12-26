const {base,launch,localPage,settle}=require('./browser.cjs');
const fs=require('node:fs'),path=require('node:path');
const [engine='chromium',prefix='sample',viewport='390,1440',...screens]=process.argv.slice(2);
const heights={320:660,360:740,375:812,390:844,412:860,430:932,560:850,768:1024,820:1100,1024:850,1280:850,1440:960,1920:1080};
(async()=>{
 const b=await launch(engine);try{
  for(const v of viewport.split(',')){
    const [width,height=heights[width]||900]=v.split('x').map(Number);
    const page=await localPage(b,width,height,{hasTouch:width<600});
    page.on('pageerror',err=>{console.error('PAGE',err.stack);process.exitCode=1});
    page.on('console',msg=>{if(msg.type()==='error')console.error('CONSOLE',msg.text().slice(0,230))});
    for(const pair of screens){
      const name=pair.slice(0,pair.indexOf('=')),hash=pair.slice(pair.indexOf('=')+1);
      const dest=base+hash;
      await page.goto(dest,{waitUntil:'domcontentloaded'});
      await page.waitForLoadState('load');
      await page.waitForTimeout(400);
      await settle(page,145);
      if(name.endsWith('full')) {
       await page.evaluate(async()=>{document.querySelectorAll('img').forEach(i=>i.loading='eager');await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})))});
      }
      const report=await page.evaluate(()=>[document.documentElement.scrollWidth,document.body.scrollHeight,document.querySelector('h1')?.innerText.replace(/\n/g,' / ')||document.title,[...document.images].filter(i=>i.complete&&!i.naturalWidth).length]);
      if(report[0]>width+1||report[3])process.exitCode=1;
      const target=prefix+'-'+name+'-'+width+'.jpg';
      fs.mkdirSync(path.dirname(target),{recursive:true});
      console.log(target, ...report);
      await page.screenshot({path:target,fullPage:name.endsWith('full'),quality:89});
    }
    await page.close();
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
