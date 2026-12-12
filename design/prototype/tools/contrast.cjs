// Sample rendered background immediately beneath actual glyphs, including
// the gradient and the crop. The black and white passes locate glyph pixels
// independently of the underlying photograph, even when the colours coincide.
const fs=require('node:fs'), path=require('node:path');
const sharp=require(require.resolve('sharp',{paths:[path.dirname(require.resolve('next/package.json'))]}));
const {launch,localPage,settle,base}=require('./browser.cjs');
const {seed}=require('./examples.cjs');
const {collections,places}=require('../data/catalogue.json');
const quick=process.argv.includes('--quick');
const viewports=[[320,568],[390,844],[768,1024],[1280,720],[1440,960]];
const luminance=(r,g,b)=>[r,g,b].reduce((L,n,i)=>{
 const c=n/255;
 return L+[.2126,.7152,.0722][i]*(c<=.04045?c/12.92:((c+.055)/1.055)**2.4);
},0);
const ratio=(a,b)=>(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
const raw=buf=>sharp(buf).removeAlpha().raw().toBuffer({resolveWithObject:true});
async function measure(p,route,selectors){
 await p.goto(base+route);
 await p.waitForSelector(selectors[0],{state:'attached'});
 await p.evaluate(sels=>{
   const nodes=sels.flatMap(sel=>[...document.querySelectorAll(sel)]).filter(n=>n.offsetHeight&&n.offsetWidth);
   if(nodes.length===1)nodes[0].scrollIntoView({block:'center',behavior:'instant'});
 },selectors);
 await settle(p,70);
 const targets=await p.evaluate(async sels=>{
   const out=[];
   document.querySelectorAll('[data-sample]').forEach(n=>n.removeAttribute('data-sample'));
   for(const sel of sels){
    for(const n of document.querySelectorAll(sel)){
     const style=getComputedStyle(n),b=n.getBoundingClientRect();
     if(!b.height||!b.width)continue;
     const color=style.color.match(/\d+/g).slice(0,3).map(Number);
     const size=parseFloat(style.fontSize),min=size>=24||size>=18.67&&parseInt(style.fontWeight,10)>=700?3:4.5;
     out.push({sel,txt:n.innerText.trim().slice(0,54),color,min,box:[Math.floor(b.left+scrollX),Math.floor(b.top+scrollY),Math.ceil(b.right+scrollX),Math.ceil(b.bottom+scrollY)]});
     n.setAttribute('data-sample','');
    }
   }
   return out;
 },selectors);
 if(!targets.length)return [];
 const x=Math.max(0,Math.min(...targets.map(v=>v.box[0]))),y=Math.max(0,Math.min(...targets.map(v=>v.box[1])));
 const width=Math.max(...targets.map(v=>v.box[2]))-x,height=Math.max(...targets.map(v=>v.box[3]))-y;
 const tag=await p.addStyleTag({content:'[data-sample],[data-sample] *{-webkit-text-fill-color:var(--test-ink) !important;text-shadow:none!important}'});
 async function sample(colour){
   await p.evaluate(c=>document.documentElement.style.setProperty('--test-ink',c),colour);
   return raw(await p.screenshot({fullPage:true,clip:{x,y,width,height},animations:'disabled'}));
 }
 const bg=await sample('transparent'),dark=await sample('black'),light=await sample('white');
 await tag.evaluate(t=>t.remove());
 const results=[];
 for(const {sel,txt,color,min,box:[x1,y1,x2,y2]} of targets){
   const fg=luminance(...color);
   let worst=22,n=0;
   for(let j=Math.max(y,y1);j<Math.min(y2,y+bg.info.height);j++){
    for(let i=Math.max(x,x1);i<Math.min(x2,x+bg.info.width);i++){
     const k=3*((j-y)*bg.info.width+(i-x));
     if(light.data[k]-dark.data[k]<100)continue;
     n++;
     worst=Math.min(worst,ratio(fg,luminance(bg.data[k],bg.data[k+1],bg.data[k+2])));
    }
   }
   if(!n)throw Error(width+'×'+height+' '+route+' · No glyphs in '+sel+': '+txt+' at '+[x,y,width,height]+' '+JSON.stringify(bg.info));
   results.push({route,selector:sel,sample:txt,min,pixels:n,contrast:Math.floor(worst*100)/100,pass:worst>=min});
 }
 return results;
}
async function check(b,[width,height]){
 const p=await localPage(b,width,height,{reducedMotion:'reduce'});
 await seed(p);
 const results=[];
 const run=async(route,...sels)=>results.push(...await measure(p,route,sels));
 for(const c of collections)await run('final/#home?issue='+c.slug,'.folio-pic figcaption a');
 await run('final/#plan','.stub-caption');
 await run('final/#place/sanduny-ural','.zoom-label span');
 await run('concepts/01/','.main-shot span');
 for(let i=1;i<=5;i++)await run('concepts/0'+i+'/#place/sanduny-ural','.shot-count');
 for(const place of quick?places.slice(0,4).concat(places.filter(p=>p.slug==='gussi'||p.title.length>28)):places){
   const theme=place.categorySlugs[0],k=places.filter(p=>p.categorySlugs.includes(theme)).indexOf(place);
   await run('concepts/03/#home?theme='+theme+'&n='+k,'.details-c h1 a','.details-c p','.theme a','.theme>span','.mobile-signature .profile','.key-descriptor','.reel .types>a','.top-mobile .brand');
 }
 await p.close();
 const failures=results.filter(r=>!r.pass);
 console.log(width,results.length,failures.length,Object.fromEntries([...new Set(results.map(r=>r.selector))].map(s=>[s,Math.min(...results.filter(r=>r.selector===s).map(r=>r.contrast))])));
 return {width,height,results};
}
module.exports={measure};
if(require.main===module)(async()=>{
 const browser=await launch();
 try{
  const data=[];
  for(let n=0;n<viewports.length;n+=3)data.push(...await Promise.all(viewports.slice(n,n+3).map(v=>check(browser,v))));
  const out=quick?'.lab/contrast.json':'verification/contrast.json';
  fs.writeFileSync(out,JSON.stringify({engine:browser.version(),data},null,1)+'\n');
  if(data.some(x=>x.results.some(r=>!r.pass)))process.exitCode=1;
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
