// Supplementary local accessibility audit. Browser-only, no external hosts or telemetry.
const fs=require('node:fs'),path=require('node:path');
const {launch,localPage,settle,base}=require('./browser.cjs');
const {seed}=require('./examples.cjs');
function findAxe(){
 if(process.env.AXE_MODULE)return require.resolve(process.env.AXE_MODULE);
 try{return require.resolve('axe-core')}catch{}
 const modules=path.join(__dirname,'../../../node_modules/.pnpm');
 const v=fs.readdirSync(modules).find(name=>name.startsWith('axe-core@'));
 if(v)return path.join(modules,v,'node_modules/axe-core/axe.min.js');
 throw Error('Укажите путь к axe.min.js в AXE_MODULE');
}
const source=findAxe();
const tags=['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa'];
const docs=['','concepts/','design-system/','references/','research/','gallery/','verification/'];
const examples=Array.from({length:5},(_,i)=>['','place/sanduny-ural'].map(p=>'concepts/0'+(i+1)+'/'+(p?'#'+p:''))).flat();
const screens=['home','catalog','catalog/all','category/baths','collections','collection/utro-bez-speshki','place/sanduny-ural','place/donna-olivia','post/telegram-823','post/dzen-aSm65JjKb2jWhxpF','archive?format=later','post/telegram-270','post/telegram-270!reading','post/telegram-270?q=пихта!jump','post/telegram-791?pen=1','search','search?q=пихта','search?q=вафли&part=posts','search?q=нигденет','archive','ideas','plan','invite/sanduny-ural?preview=1&refs=telegram-270.9','invite/engels?refs=telegram-791.2','invite/engels,sky,gussi?pick=sky','map','my','my/quotes','my/lists','my/recent','list/ex-slow?edit=1','about','quiz','place/engels!memo','place/sanduny-ural!gallery','invite/engels,sky,gussi?preview=1&refs=telegram-791!choose-quote','invite/sanduny-ural?preview=1&refs=telegram-270.9!choose-quote!whole','catalog/all!filters','list/ex-slow!add-places'].map(k=>'final/#'+k);
const args=process.argv.slice(2),local=args.includes('--product');
const pages=(local?examples.concat(screens):[...docs,...examples,...screens]).filter(x=>!process.env.ONLY||new RegExp(process.env.ONLY).test(x));
async function check(b,w,h){
 const p=await localPage(b,w,h,{reducedMotion:'reduce'});
 const report=[],errors=[];
 await seed(p);await p.addInitScript({path:source});
 p.on('pageerror',e=>errors.push(String(e)));
 p.on('request',r=>{if(!r.url().startsWith(base)&&!r.url().startsWith('data:'))errors.push('Запрос вне прототипа')});
 let version;
 for(const item of pages){
  const [target,act,special]=item.split('!');
  await p.goto(base+target);
  await p.waitForSelector('h1',{state:'attached'});
  await settle(p,120);
  if(act==='jump'){await p.locator('[data-act=jump]').click();await p.waitForSelector('.current-hit')}
  else if(act){await p.locator('main [data-act="'+act+'"]:visible').first().click();await p.waitForSelector('#sheet[open]');await settle(p,80)}
  if(special==='whole'){
   await p.locator('#phrase-query').fill('пихта');
   await p.locator('[data-act=show-phrase][data-ref="telegram-270.2"]').click();
   await p.waitForSelector('.whole-phrase');
  }
  const result=await p.evaluate(async values=>{
   const axe=window.axe;
   if(!axe)throw Error('Не удалось подключить axe-core');
   const out=await axe.run(document,{runOnly:{type:'tag',values},iframes:false});
   const summary=groups=>groups.map(({id,nodes,impact,help})=>({id,impact,count:nodes.length,help,samples:nodes.slice(0,3).map(n=>({target:n.target,reason:n.failureSummary?.slice(0,286)}))}));
   return {version:axe.version,passRules:out.passes.length,incomplete:summary(out.incomplete),violations:summary(out.violations)};
  },tags);
  if(!result.passRules)throw Error(item+' · No results');
  version=result.version;delete result.version;
  report.push({page:item,...result});
  if(result.violations.length)console.log(w,item,JSON.stringify(result.violations.map(x=>[x.id,x.count,x.samples[0]?.target])));
  if(act&&act!=='jump')await p.keyboard.press('Escape');
  if(act)await p.waitForSelector('#sheet[open]',{state:'hidden'});
 }
 const all=report.flatMap(x=>x.violations);
 console.log(w,'pages',report.length,'violations',all.length,'errors',errors.length,'manual',Array.from(new Set(report.flatMap(x=>x.incomplete).map(x=>x.id))));
 await p.close();
 return {width:w,height:h,taggedRules:tags,axe:version,engine:b.version(),errors,report};
}
(async()=>{
 const b=await launch();
 try{
  const result=await Promise.all([check(b,390,844),check(b,1440,960)]);
  const out=local||process.env.ONLY?'.lab/axe.json':'verification/accessibility.json';
  fs.writeFileSync(out,JSON.stringify(result,null,1)+'\n');
  if(result.some(x=>x.errors.length||x.report.some(v=>v.violations.length)))process.exitCode=1;
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
