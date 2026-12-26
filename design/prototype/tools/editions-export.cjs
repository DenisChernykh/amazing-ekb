// Verify the actual PNG downloaded from Chromium / Firefox / WebKit, including
// its bytes, dimensions and the state of the independent message view.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {launch,base,localPage,settle}=require('./browser.cjs');
const {versions}=require('../editions/steps.json');
const {places}=require('../data/catalogue.json');
const names=Object.fromEntries(places.map(p=>[p.slug,p.title]));
const args=process.argv.slice(2);
const engine=args.find(v=>['chromium','firefox','webkit'].includes(v))||'chromium';
const samples=[
 ['one','sanduny-ural','refs=telegram-270.9'],
 ['two','donna-olivia,world-class',''],
 ['three','engels,sky,gussi','refs=telegram-791.2'],
 ['long','novo-tikhvinsky,kulturnye-tsennosti,world-class','']
];
const width=Number(args.find(v=>/^\d+$/u.test(v))||390),height=width===320?568:width>900?960:844;
const root=process.env.ED_ART||'.lab/print-'+engine+'-'+width;
const out=process.env.ED_LOG||root+'/summary.json';
const store=engine==='chromium'&&args.includes('--samples');
async function run(){
 const report={engine,width,cases:[],errors:[]};
 fs.mkdirSync(root,{recursive:true});
 if(store)fs.mkdirSync('screenshots/invitations',{recursive:true});
 const browser=await launch(engine);
 report.release=browser.version();
 try{
  for(const v of versions){
   const id=v.id,home=base+'editions/'+id+'/';
   const p=await localPage(browser,width,height,{hasTouch:width<700,reducedMotion:'reduce'});
   const one=selector=>p.locator(selector).first();
   p.on('pageerror',e=>report.errors.push(id+' · '+e.message));
   p.on('response',r=>{if(r.status()>=400)report.errors.push(r.status()+' '+r.url())});
   await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async s=>{window.copied=s}}}));
   const act=async name=>{await one('[data-act='+name+']:visible').click();await p.waitForTimeout(110)};
   const copied=()=>p.evaluate(()=>window.copied);
   try{
    for(const [tag,slugs,refs] of samples){
     const chosen=slugs.split(',');
     const variant=id==='05'&&tag==='long'?'&paper=blue&when=20320124-1100,20320124-1300,20320125-1900&occasion=family':
      id==='04'&&tag==='three'?'&photos=sky.2,gussi.3':'';
     await p.goto(home+'#invite/'+slugs+'?preview=1&'+refs+variant);
     await one('main .letter-title').waitFor();await settle(p,120);
     await act('share-invite');await one('#share-text').waitFor();
     await act('copy-plain');const msg=await copied();
     assert.ok(chosen.every(k=>msg.includes(names[k])));assert.doesNotMatch(msg,/127\.0\.0\.1|localhost|#invite\//u);
     if(variant&&id==='05')assert.ok(msg.includes('19:00')&&msg.includes('Семейный выходной'));
     if(tag==='three')assert.ok(msg.includes('лисичками')&&msg.includes('Стрельчук'));
     await act('copy-url');const url=await copied();assert.ok(url.startsWith(home+'#invite/'+slugs));assert.ok(!url.includes('preview'));
     if(variant&&id==='04')assert.match(decodeURIComponent(url),/photos=sky\.2,gussi\.3/u);
     await act('copy-text');assert.equal(await copied(),msg+'\n'+url);
     await act('as-print');
     const canvas=one('.paper-art[data-ready=true] canvas');await canvas.waitFor();
     await settle(p,70);
     const description=await canvas.getAttribute('aria-label');
     assert.ok(chosen.every(k=>description.includes(names[k])));
     if(variant&&id==='05')assert.ok(description.includes('Семейный выходной')&&description.includes('19:00'));
     if(id==='04'&&variant)assert.ok(await p.evaluate(async url=>{
      const {details}=await import('../poster.js');
      const {album}=await import('../../final/reader.js');
      const {place,src}=await import('../../assets/core.js');
      const selected=details(url,'04',{}).items;
      return selected[1].url===src(album(place.sky)[2])&&selected[2].url===src(album(place.gussi)[3]);
     },url));
     const src=await one('.art-save').getAttribute('href');
     assert.ok(src.startsWith('blob:'));
     assert.equal(await one('#sheet').evaluate(n=>n.scrollWidth-n.clientWidth),0);
     assert.ok(await one('.art-save').evaluate(n=>n.getBoundingClientRect().bottom<=innerHeight+1));
     const pending=p.waitForEvent('download',{timeout:8000});
     await one('.art-save').click();
     const download=await pending;
     const file=path.join(root,id+'-'+tag+'.png');
     assert.equal(download.suggestedFilename(),'Amazing-EKB-'+id+'.png');
     await download.saveAs(file);
     const image=fs.readFileSync(file);
     assert.equal(image.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
     assert.equal(image.readUInt32BE(16),1080);assert.equal(image.readUInt32BE(20),1350);
     assert.ok(image.length>18000);
     const hash=crypto.createHash('sha256').update(image).digest('hex');
     const expected=await canvas.evaluate(async c=>{
      const png=await new Promise(resolve=>c.toBlob(resolve,'image/png'));
      const digest=await crypto.subtle.digest('SHA-256',await png.arrayBuffer());
      return [...new Uint8Array(digest)].map(n=>n.toString(16).padStart(2,'0')).join('');
     });
     assert.equal(expected,hash,'The saved PNG must match the canvas preview');
     if(store&&tag==='three')fs.copyFileSync(file,'screenshots/invitations/'+id+'.png');
     await p.screenshot({path:path.join(root,id+'-'+tag+'.jpg'),type:'jpeg',quality:84});
     await act('as-message');assert.equal(await one('#share-text').inputValue(),msg+'\n'+url);
     await act('as-print');assert.equal(await one('.art-save').getAttribute('href'),src);
     await act('close-layer');await one('dialog[open]').waitFor({state:'hidden'});
     assert.equal(await p.evaluate(()=>Object.keys(localStorage).filter(k=>k.includes('comparison')).length),0);
     report.cases.push({version:id,tag,size:image.length,hash});
    }
   }catch(e){
    report.errors.push(id+' '+p.url()+' · '+e.stack.slice(0,700));
    await p.screenshot({path:path.join(root,id+'-failure.jpg')}).catch(()=>{});
   }finally{await p.close()}
   console.log(engine,id,report.cases.length,report.errors.length,report.errors.at(-1)?.slice(0,165)||'');
   fs.writeFileSync(out,JSON.stringify(report,null,1)+'\n');
  }
 }finally{await browser.close()}
 assert.equal(new Set(report.cases.map(r=>r.hash)).size,samples.length*versions.length);
 assert.deepEqual(report.errors,[]);
}
run().catch(e=>{console.error(String(e).slice(0,300));process.exitCode=1});
