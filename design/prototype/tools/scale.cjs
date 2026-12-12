// Deterministic synthetic catalogue. Only Playwright's isolated page sees it.
// No clone is ever saved to data/ or offered as a real place.
const fs=require('node:fs');
const {launch,localPage,base,settle}=require('./browser.cjs');
const source=require('../data/catalogue.json'),copy=require('../data/texts.json');
const before=process.argv.includes('--baseline');
const requests=['ва','вафли','пихта','пармезан вафли','гусси','кофе','баня','дети','неттакогоместа','доставка вафель'];
function sample(factor){
 const db=structuredClone(source);
 const texts={...copy};
 for(let i=2;i<=factor;i++){
  const key=id=>id+'-'+i;
  for(const p of source.places)db.places.push({...p,slug:key(p.slug),title:p.title+' · '+i,publicationIds:p.publicationIds.map(key)});
  for(const a of source.publications)db.publications.push({...a,id:key(a.id)});
  for(const [id,text] of Object.entries(copy))texts[key(id)]=text;
 }
 return {db,texts};
}
const stats=values=>{
 const sorted=values.slice().sort((a,b)=>a-b);
 const select=q=>+sorted[Math.max(0,Math.ceil(sorted.length*q)-1)].toFixed(1);
 return {n:sorted.length,median:select(.5),p95:select(.95),max:select(1)};
};
async function check(b,factor){
 const {db,texts}=sample(factor),errors=[];
 const p=await localPage(b,390,844,{reducedMotion:'reduce'});
 p.on('pageerror',err=>errors.push(err.message));
 await p.route('**/data/catalogue.json',route=>route.fulfill({json:db}));
 await p.route('**/data/texts.json',route=>route.fulfill({json:texts}));
 const saved=db.places.slice(0,72).map(p=>p.slug);
 await p.addInitScript(slugs=>localStorage.setItem('amazing-ekb.journal.v1',JSON.stringify({saved:slugs})),saved);
 const open=async route=>{
  await p.goto(base+'final/#'+route);
  await p.waitForSelector('h1',{state:'attached'});
  await settle(p,130);
 };
 await open('search');
 const actual=await p.evaluate(async()=>{const {posts,places}=await import('../assets/core.js');return [places.length,posts.length]});
 if(actual[0]!==db.places.length||actual[1]!==db.publications.length)throw Error('Unmatched sample');
 const samples=await p.evaluate(async requests=>{
   const results=[];
   const query=document.querySelector('#query');
   const wait=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
   for(let i=0;i<5;i++)for(const q of requests){
     const t=performance.now();
     query.value=q;
     query.dispatchEvent(new Event('input',{bubbles:true}));
     const sync=performance.now()-t;
     await wait();
     const frame=performance.now()-t;
     if(i)results.push({q,sync,frame,visible:document.querySelectorAll('#dynamic .place-card,#dynamic .article-line').length,excess:document.documentElement.scrollWidth-innerWidth});
   }
   return results;
 },requests);
 const pages=[];
 for(const [route,selector,total] of [['catalog/all','.place-card',db.places.length],['archive','.article-line',db.publications.length]]){
  for(const count of factor===1?[18]:[18,270,total-12]){
   await open(route+'?take='+count);
   const response=await p.evaluate(async selector=>{
    const elements=()=>[...document.querySelectorAll('#dynamic '+selector)];
    const old=elements();
    const button=document.querySelector('[data-act=more]');
    if(!button)throw Error('Expected more');
    button.scrollIntoView({behavior:'instant',block:'center'});
    const t=performance.now();
    button.click();
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    const time=Math.round(performance.now()-t);
    const rows=elements();
    return {old:old.length,now:rows.length,retained:rows[0]===old[0],focused:!!rows[old.length]?.contains(document.activeElement),time};
   },selector);
   const row={route,requested:count,total,...response,pass:(before||response.retained)&&response.old===count&&response.now===Math.min(total,count+18)&&response.focused};
   pages.push(row);
  }
 }
 await open('my');
 const restored=await p.evaluate(async()=>(await import('./state.js')).lib.saved.length);
 const counts={expected:saved.length,restored,pass:saved.length===restored};
 const hits=Object.fromEntries(samples.map(x=>[x.q,x.visible]));
 const excess=Math.max(...samples.map(x=>x.excess));
 const results={factor,places:actual[0],posts:actual[1],textCount:Object.keys(texts).length,searchInputMs:stats(samples.map(x=>x.sync)),twoFramesMs:stats(samples.map(x=>x.frame)),hits,excess,counts,pages,errors};
 results.pass=pages.every(x=>x.pass)&&counts.pass&&!excess&&!errors.length&&Object.values(hits).every(n=>n<=18)&&hits['доставка вафель']===factor&&hits['неттакогоместа']===0;
 await p.close();
 console.log(factor,results.pass,results.searchInputMs,results.twoFramesMs,counts,pages.map(x=>[x.route,x.old,x.now,x.focused,x.time]));
 return results;
}
(async()=>{
 const b=await launch();
 try{
  const samples=[];
  for(const f of [1,10])samples.push(await check(b,f));
  const results={engine:b.version(),requests,width:390,height:844,samples};
  fs.writeFileSync(before?'verification/scale-before.json':'verification/scale.json',JSON.stringify(results,null,1)+'\n');
  if(!before&&samples.some(s=>!s.pass))process.exitCode=1;
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
