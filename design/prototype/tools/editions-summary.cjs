// Rebuild the public review from complete browser runs. A partial run cannot
// replace the report. No sample text, notes or private browser state is included.
const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto');
const {versions,steps}=require('../editions/steps.json');
const get=name=>JSON.parse(fs.readFileSync('.lab/'+name+'.json','utf8'));
const files=versions.map(v=>v.id),scenes=steps.map(s=>s.id),names=['Chromium','WebKit','Firefox'];
const empty=(items,label)=>assert.deepEqual(items,[],label);
const sum=(items,k)=>items.reduce((n,row)=>n+row[k],0);
const hash=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const keys=(list,expected)=>assert.deepEqual([...list].sort(),[...expected].sort());
assert.equal(files.length,5);assert.equal(scenes.length,53);
const groups={common:null,features:{},comparison:null};
const comparison={frames:0,links:0,layouts:0,tests:0,audits:0};
const samples={},picked={},gallery={};
function clean(row){
 for(const k of ['errors','issues','auditProblems'])if(row[k])empty(row[k],k);
 for(const a of row.audits||[])empty(a.violations,a.name);
}
function inspect(row,ids,axis){
 assert.deepEqual(row.scenes,ids);assert.deepEqual(row.guides.map(g=>g.version),files);
 assert.equal(row.widths.length,axis);assert.equal(new Set(row.widths).size,axis);
 for(const g of row.guides){clean(g);assert.equal(g.states,ids.length*axis)}
 return sum(row.guides,'states');
}
const auditLog=get('ed-axe');
const audit={engine:auditLog.engine,version:auditLog.guides[0].axe,views:inspect(auditLog,scenes,3),
 rules:auditLog.axe,widths:auditLog.widths,violations:0,manualReview:{}};
for(const g of auditLog.guides){
 assert.equal(g.axe,audit.version);
 for(const [key,value] of Object.entries(g.review))audit.manualReview[key]=(audit.manualReview[key]||0)+value;
}
for(const width of [390,1440]){
 const run=get('frames-'+width);empty(run.errors,'frames');
 keys(run.reports.map(r=>r.name),scenes.flatMap(s=>files.map(f=>f+'-'+s+'-'+width)));
 for(const row of run.reports){
  assert.equal(row.viewport,width);assert.ok(row.title&&!row.bad&&!row.hint);
  assert.ok(fs.statSync('editions/frames/'+row.name+'.jpg').size>2000);
 }
 comparison.frames+=run.reports.length;
}
const wall=get('ed-wall').results[0];clean(wall);
keys(wall.checks,[390,1440].flatMap(w=>scenes.map(s=>s+' '+w)));
comparison.links=wall.checks.length*files.length;
const layout=get('geometry2').results[0];clean(layout);
assert.equal(new Set(layout.checks).size,175);comparison.layouts=layout.checks.length;
const browsers=names.map((name,i)=>{
 const engine=name.toLowerCase(),view=get('ed-layout-'+engine),flow=get('ed-flow-'+engine),
  pair=get('ed-compare-'+engine),png=get('print-'+engine+'-'+[390,320,1440][i]+'/summary'),
  pick=get('ed-picks-'+engine),docs=get('docs-'+engine);
 for(const r of [view,flow,pair,png,pick]){assert.equal(r.engine,engine);assert.equal(r.release,view.release)}
 const views=inspect(view,scenes,[17,6,5][i]);
 picked[name]={states:inspect(pick,['edit'],17),widths:pick.widths};
 if(i===0)assert.ok(pick.axe);
 assert.equal(docs.pass,true);empty(docs.problems,'docs');
 gallery[name]={links:docs.localLinks,examples:docs.guideLinks};
 assert.equal(flow.results.length,files.length*4);
 const flowWidths=[390,1440];
 for(const id of files)for(const width of flowWidths)for(const kind of ['common','features']){
  const row=flow.results.find(r=>r.version===id&&r.width===width&&r.kind===kind);
  assert.ok(row,engine+' '+id+' '+width+' '+kind);clean(row);
  assert.equal(row.checks.length,kind==='common'?11:3);
  if(kind==='common'){groups.common??=row.checks;assert.deepEqual(row.checks,groups.common)}
  else{groups.features[id]??=row.checks;assert.deepEqual(row.checks,groups.features[id])}
 }
 clean(png);
 keys(png.cases.map(x=>x.version+x.tag),files.flatMap(f=>['one','two','three','long'].map(t=>f+t)));
 for(const c of png.cases){
  assert.match(c.hash,/^[a-f0-9]{64}$/);assert.ok(c.size>8000);
  if(!i&&c.tag==='three'){
   const file='screenshots/invitations/'+c.version+'.png';
   assert.equal(hash(file),c.hash,file);
   samples[c.version]={file,sha256:c.hash};
  }
 }
 assert.equal(pair.results.length,[4,3,2][i]);
 for(const r of pair.results){
  clean(r);groups.comparison??=r.checks;assert.deepEqual(r.checks,groups.comparison);assert.equal(r.checks.length,14);
  comparison.tests+=r.checks.length;comparison.audits+=r.audits.length;
  if(!i)assert.equal(r.checks.length,r.audits.length);
 }
 return {name,release:view.release,sizes:view.widths.map(w=>w+'×'+view.heights[w]),views,
  flows:flow.results.reduce((n,r)=>n+r.checks.length,0),flowWidths,exports:png.cases.length,exportWidth:png.width,
  comparisonWidths:pair.results.map(r=>r.width)};
});
const record={
 checked:new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Yekaterinburg'}).format(new Date()),
 guideCount:files.length,common:steps.filter(s=>s.group!=='unique').length,
 distinct:steps.filter(s=>s.group==='unique').length,
 browsers,totals:{views:sum(browsers,'views'),flows:sum(browsers,'flows'),exports:sum(browsers,'exports')},
 audit,comparison,checks:groups,pickListRetest:picked,projectLinks:gallery,samples,
 limits:[
 'Каждое состояние считается один раз на сочетание размера, версии гида и движка. Повторная проверка списка не входит в итог.',
 'В сценариях считаются пройденные контрольные точки. Один и тот же путь повторяется в нескольких движках и размерах.',
 'Автоматическая проверка доступности охватывает только правила axe-core на выбранных страницах. Контраст на фотографиях требует ручной оценки.',
 'Проверены локальные HTML-страницы в Playwright. Отправки в соцсети, испытаний на телефонах и проверки доступности мест не было.'
 ]
};
const extra=get('ed-flow-small-webkit');
assert.equal(extra.results.length,files.length*2);
for(const width of [320,1280])for(const id of files){
 const r=extra.results.find(k=>k.width===width&&k.version===id&&k.kind==='common');
 assert.ok(r);clean(r);assert.deepEqual(r.checks,groups.common);
}
record.additionalWebKit={widths:[320,1280],commonChecks:extra.results.reduce((n,r)=>n+r.checks.length,0)};
const data=get('ed-content');
empty(data.issues,'edition annotations');keys(Object.keys(data.counts),files);
record.content=data.counts;
if(process.argv.includes('--include-report')){
 record.report=names.map((name,i)=>{
  const row=get('ed-report-'+name.toLowerCase());
  empty(row.problems,name+' guide to the comparison');
  assert.equal(row.release,browsers[i].release);assert.equal(row.widths.length,20);
  assert.equal(row.views,row.widths.length*files.length);assert.equal(row.downloads,files.length);
  if(!i)assert.equal(row.audits.length,15);
  return {name,sizes:row.widths.length,views:row.views,links:row.links,downloads:row.downloads,audits:row.audits.length};
 });
}
const dst='verification/editions.json';
fs.writeFileSync(dst,JSON.stringify(record,null,2)+'\n');
console.log(dst,record.totals,comparison);
