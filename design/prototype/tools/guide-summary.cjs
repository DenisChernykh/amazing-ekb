// Publish the compact report only after all browser jobs have completed.
const assert=require('node:assert/strict'),fs=require('node:fs');
const {library,captures}=require('../guide/states.mjs');
const {steps}=require('../editions/steps.json');
const get=name=>JSON.parse(fs.readFileSync('.lab/'+name+'.json','utf8'));
const read=id=>get('guide/'+id);
const ids=library(steps).map(s=>s.id);
const clean=r=>{for(const k of ['issues','errors','audit'])if(r[k])assert.deepEqual(r[k],[])};
const report={
 snapshot:read('review-chromium').content,
 states:ids.length,layouts:0,actions:0,tools:{},journeys:{},gallery:{},
 limitations:[
  'Локальные сессии в браузерах Playwright. Без реальных устройств, отправки сообщений и открытия внешних площадок.',
  'Буфер обмена подменён в тесте. Экспорт PNG проходит через обработчик скачивания браузера.',
  'Проверки axe-core не гарантируют полной доступности. Контраст на отдельных подложках проверен дополнительно.'
 ]
};
assert.equal(new Set(ids).size,65);
for(const engine of ['chromium','webkit','firefox']){
 const layout=read('layout-'+engine),flows=get('flows-guide-'+engine),review=read('review-'+engine);
 clean(layout);assert.deepEqual(review.issues,[]);
 assert.equal(layout.release,flows.release);assert.equal(layout.release,review.release);
 assert.deepEqual(layout.steps,ids);
 assert.equal(layout.widths.length,{chromium:19,webkit:6,firefox:5}[engine]);
 assert.equal(layout.states,layout.widths.length*ids.length);
 report.layouts+=layout.states;
 const widths=[...new Set(flows.results.map(r=>r.width))];
 assert.deepEqual(widths,{chromium:[320,390,901,1440],webkit:[320,390,1440],firefox:[390,1440]}[engine]);
 for(const width of widths)for(const kind of ['common','features']){
  const rows=flows.results.filter(r=>r.width===width&&r.kind===kind&&r.version==='guide');
  assert.equal(rows.length,1);
  const r=rows[0];clean(r);assert.equal(r.checks.length,kind==='common'?11:12);
  if(!report.journeys[kind])report.journeys[kind]=r.checks;
  assert.deepEqual(r.checks,report.journeys[kind]);report.actions+=r.checks.length;
 }
 assert.equal(review.layout.length,15);assert.ok(review.checks.length>=5);
 report.tools[engine]={release:layout.release,layoutWidths:layout.widths,layoutCases:layout.states,journeyWidths:widths,galleryCases:review.layout.length};
 if(engine==='chromium')report.gallery={checks:review.checks,sizes:review.layout,automaticChecks:review.audit.length};
}
const audit=read('axe-chromium');clean(audit);assert.deepEqual(audit.steps,ids);
assert.deepEqual(audit.widths,[320,390,1440]);assert.equal(audit.states,195);
report.accessibility={engine:'chromium',axe:audit.axe,states:audit.states,widths:audit.widths,violations:audit.audit.length,needsReview:audit.review};
const contrast=read('contrast').data;
assert.equal(contrast.length,12);
const all=contrast.flatMap(v=>v.results);
assert.ok(all.every(r=>r.pass&&r.contrast>=r.min));
for(const w of [390,1440]){
 const tested=contrast.find(v=>v.w===w).results;
 assert.equal(new Set(tested.filter(r=>r.selector==='.zoom-label span').map(r=>r.route)).size,57);
}
report.contrast={widths:contrast.map(v=>v.w),count:all.length,measurementsBySelector:{}};
for(const selector of new Set(all.map(v=>v.selector))){
 const group=all.filter(r=>r.selector===selector);
 const lowest=group.reduce((a,b)=>a.contrast<b.contrast?a:b);
 report.contrast.measurementsBySelector[selector]={count:group.length,lowestContrast:lowest.contrast,thresholdAtLowest:lowest.min};
}
const prev=read('previous');clean(prev);assert.equal(Object.keys(prev.counts).length,5);
report.previous=prev.counts;
const frames=read('frames-chromium');clean(frames);assert.equal(frames.states,captures.length*2);
report.screenshots={byWidth:frames.steps,widths:frames.widths,count:frames.states,card:'screenshots/guide/otkrytka.png'};
const bytes=fs.readFileSync(report.screenshots.card);assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20)],[1080,1350]);
fs.writeFileSync('verification/guide.json',JSON.stringify(report,null,2)+'\n');
console.log(report.layouts,'layouts,',report.actions,'journey checks,',report.contrast.count,'contrast samples');
