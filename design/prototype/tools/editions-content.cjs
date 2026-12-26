// Check annotations against the version of the data actually loaded by the browser.
const fs=require('node:fs'),assert=require('node:assert/strict');
const {launch,localPage,base}=require('./browser.cjs');
const {scene}=require('../editions/scene.mjs');
const {versions,steps}=require('../editions/steps.json');
async function verify(){
 const b=await launch('chromium'),issues=[];
 const counts={};
 try{
  const p=await localPage(b,390,844);
  p.on('pageerror',e=>issues.push(e.message));
  for(const {id} of versions){
   await p.goto(base+'editions/'+id+'/?example=empty#home');
   await p.waitForSelector('#app[data-page] main h1',{state:'attached'});
   const result=await p.evaluate(async id=>{
    const core=await import('../../assets/core.js');
    const {texts,post,owner,places,pictures}=core;
    const {passage}=await import('../passages.js');
    const {edition,key,parseRef}=await import('../../final/state.js');
    const ensure=(v,s)=>{if(!v)throw Error(id+' · '+s)};
    ensure(edition===id&&key==='amazing-ekb.edition.'+id+'.v1','edition key');
    const check={places:places.length,publications:Object.keys(post).length,texts:Object.keys(texts).length};
    for(const [k,body] of Object.entries(texts)){
     const excerpt=passage(post[k],body);
     ensure(excerpt&&body.includes(excerpt),k);
     ensure(!passage(post[k],''),'unavailable '+k);
    }
    const common=places.flatMap(p=>pictures(p));
    ensure(new Set(common).size===common.length,'duplicate image');
    check.images=common.length;
    if(id==='02'){
     const {topics,facts,points,presets,suitable}=await import('./evidence.js');
     const proofs=places.flatMap(p=>facts(p));
     const covered=places.filter(p=>facts(p).length);
     for(const p of covered)for(const f of facts(p)){
      const r=parseRef(p,f.key);
      ensure(r?.quote&&f.quote===r.quote&&owner[f.article.id]===p,'source '+f.key);
      ensure(!parseRef(places.find(x=>x!==p),f.key),'cross-place '+f.key);
     }
     for(const [tag] of topics)ensure(proofs.some(f=>f.groups.includes(tag)),tag);
     for(const [,title,filters,options] of presets){
      const codes=filters.split(',');
      for(const place of options.split(','))ensure(suitable(core.place[place],codes),title+' '+place);
     }
     check.filters=topics.length;check.evidence=proofs.length;check.paragraphs=places.flatMap(p=>points(p)).length;check.covered=covered.length;
    }
    if(id==='04'){
     const {inks,indexCards}=await import('./negatives.js');
     const {frames,photosOf}=await import('./frames.js');
     ensure(inks.length===10,'colours');
     for(const p of places)ensure((indexCards[p.slug]?.length||0)===pictures(p).length&&photosOf(p).length===pictures(p).length,p.slug);
     for(const f of frames){
      ensure(f.caption&&f.colors&&Array.from(f.colors).every(c=>inks.some(t=>t[0]===c)),'caption '+f.key);
      ensure(pictures(f.p)[f.no]===f.src&&f.index>=0,'picture '+f.key);
      if(f.a)ensure(owner[f.a.id]===f.p&&f.src.includes('/post-'+f.a.id.slice('telegram-'.length)+'-'),'credit '+f.key);
     }
     check.captions=new Set(frames.map(f=>f.src)).size;
     check.postPhotos=frames.filter(f=>f.a).length;
    }
    return check;
   },id);
   counts[id]=result;
   console.log(id,JSON.stringify(result));
   assert.deepEqual([result.places,result.publications,result.texts,result.images],[58,244,66,166]);
  }
  const d=counts['02'],f=counts['04'];
  assert.deepEqual([d.filters,d.evidence,d.paragraphs,d.covered],[18,111,102,57]);
  assert.deepEqual([f.captions,f.postPhotos],[166,116]);
  const end=steps.find(s=>s.id==='third'),v=versions.find(x=>x.id==='05');
  // Local midnight in Yekaterinburg. Friday changes to Saturday in the sample.
  const dates=t=>scene(v,end,new Date(t)).hash;
  assert.match(dates('2026-12-25T18:59:59Z'),/when=20261226-1300,20261227-1900/);
  assert.match(dates('2026-12-25T19:00:00Z'),/when=20270102-1300,20270103-1900/);
  assert.deepEqual(issues,[]);
  fs.writeFileSync(process.env.ED_LOG||'.lab/ed-content.json',JSON.stringify({counts,issues},null,1)+'\n');
 }finally{await b.close()}
}
verify().catch(e=>{console.error(String(e).slice(0,390));process.exitCode=1});
