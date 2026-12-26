// Test only the new cover and text drawn on photos. The shared probe
// measures rendered colour under each glyph using three Chromium passes.
const fs=require('node:fs');
const {launch,localPage}=require('./browser.cjs');
const {measure}=require('./contrast.cjs');
const {places}=require('../data/catalogue.json');
const views=[[320,568],[390,844],[430,932],[720,990],[721,990],[768,1024],[901,690],[1080,760],[1280,720],[1440,960],[1920,1080],[2560,1440]];
async function test(b,[w,h]){
 const p=await localPage(b,w,h,{reducedMotion:'reduce'});
 const results=[];
 async function run(page,...targets){
  const data=await measure(p,'guide/'+page,targets);
  results.push(...data);
 }
 try{
  await run('', '.welcome h1 em','.by-tanya span','.try span','.try a');
  await run('', '.winter-caption h3','.winter-caption span');
  await run('?example=invite#plan','.stub-caption');
  const covers=places.filter(p=>p.cover);
  for(const place of [390,1440].includes(w)?covers:covers.slice(0,1))await run('#place/'+place.slug,'.zoom-label span');
  console.log(w,results.length,results.filter(r=>!r.pass).length,Math.min(...results.map(v=>v.contrast)));
  return {w,h,results};
 }finally{await p.close()}
}
async function main(){
 const b=await launch();
 const data=[];
 fs.mkdirSync('.lab/guide',{recursive:true});
 try{
  for(let i=0;i<views.length;i+=2){
   data.push(...await Promise.all(views.slice(i,i+2).map(v=>test(b,v))));
   fs.writeFileSync('.lab/guide/contrast.json',JSON.stringify({release:b.version(),data},null,1)+'\n');
  }
  if(data.some(s=>s.results.some(r=>!r.pass)))process.exitCode=1;
 }finally{await b.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
