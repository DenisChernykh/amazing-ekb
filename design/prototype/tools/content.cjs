// Verify an existing, portable snapshot. Only the optional report is written.
// Run in a full checkout to also compare all original source bytes.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const crypto=require('node:crypto');
const dir=path.join(__dirname,'..'),root=path.join(dir,'..','..');
const read=p=>fs.readFileSync(p);
const local=n=>JSON.parse(read(path.join(dir,n)));
const hash=data=>crypto.createHash('sha256').update(data).digest('hex');
const {sources,images}=local('data/sources.json');
const data=local('data/catalogue.json'),texts=local('data/texts.json');
const {places,categories,collections,publications,files,counts}=data;
const original={},missing=[];
const expectRoot=process.argv.includes('--originals');
const report={snapshot:data.importedOn,algorithm:'SHA-256',dataFiles:0,originalImages:0,webpCopies:0,textsCompared:0,missing};
function compare(key,digest){
 const p=path.join(root,key);
 if(!fs.existsSync(p)){missing.push(key);return}
 const bytes=read(p);
 assert.equal(hash(bytes),digest,'Изменился источник '+key);
 return bytes;
}
function index(rows,key){
 const map=new Map(rows.map(r=>[r[key],r]));
 assert.equal(map.size,rows.length,'Повторяющийся ключ '+key);
 return map;
}
for(const [file,digest] of Object.entries(sources)){
 assert.match(file,/^(?:src\/content\/catalogue\/[a-z-]+|src\/app\/quiz\/data|output\/playwright\/telegram\/posts)\.json$/);
 const bytes=compare(file,digest);
 if(bytes){original[path.basename(file,'.json')]=JSON.parse(bytes);report.dataFiles++}
}
const byPlace=index(places,'slug'),byPub=index(publications,'id'),byCategory=index(categories,'slug');
index(collections,'slug');index(publications,'url');
const refs=new Set(),used=new Set();
for(const v of collections){
 for(const slug of v.placeSlugs)assert(byPlace.has(slug),'Нет места '+slug);
 if(v.cover)used.add(v.cover);
}
for(const p of places){
 assert(p.publicationIds.length>0,p.slug);
 for(const k of p.categorySlugs)assert(byCategory.has(k),k);
 for(const id of p.publicationIds){
  assert(byPub.has(id),id);assert(!refs.has(id),id);refs.add(id);
 }
 for(const image of [p.cover,...p.images])if(image)used.add(image);
}
assert.deepEqual(used,new Set(Object.keys(files)));
assert.deepEqual(used,new Set(Object.keys(images)));
assert.equal(used.size,new Set(Object.values(files)).size);
for(const [src,info] of Object.entries(images)){
 assert.match(src,/^\/(?:guide|images)\/(?:[\w-]+\/)*[\w.-]+$/);
 assert(!src.includes('..'));
 assert.equal(files[src],info.name);
 assert.match(info.name,/^[\w.-]+\.webp$/);
 assert(info.name.endsWith('-'+info.sha256.slice(0,6)+'.webp'));
 if(compare('public'+src,info.sha256))report.originalImages++;
 for(const group of ['photos','thumbs']){
  const photo=read(path.join(dir,'assets',group,info.name));
  assert.equal(photo.subarray(8,12).toString(),'WEBP',info.name);
  report.webpCopies++;
 }
}
// Compare public fields, excluding rejected URLs, legacy identifiers and category graphics.
if(original.places)assert.deepEqual(places,original.places.map(({legacyIds,rejectedMapUrls,...p})=>p));
if(original.categories)assert.deepEqual(categories,original.categories.map(({image,...c})=>c));
if(original.collections)assert.deepEqual(collections,original.collections);
if(original.publications)assert.deepEqual(publications,original.publications);
if(original.provenance)assert.equal(data.importedOn,original.provenance.importedOn);
if(original.data)assert.deepEqual(data.quiz,original.data.questions);
const raw=original.posts&&index(original.posts.posts,'url');
const bodyIds=new Set(Object.keys(texts)),clean=s=>s.trim().replace(/(?:\+7|8)[-\s()]*[0-9][-\s()0-9]{7,}[0-9]/g,'[номер в оригинале]');
for(const a of publications){
 assert.equal(new URL(a.url).protocol,'https:');
 assert.equal(new URL(a.url).hostname,{'Telegram':'t.me','Дзен':'dzen.ru'}[a.platform]);
 const source=raw?.get(a.url);
 if(raw)assert.equal(bodyIds.has(a.id),!!(refs.has(a.id)&&source?.text.trim()),a.id);
 if(bodyIds.has(a.id)&&source){
  assert.equal(a.id,'telegram-'+source.id);
  if(a.date)assert.equal(a.date,source.date);
  assert(clean(source.text)===texts[a.id],'Слова не совпадают с источником '+a.id);
  report.textsCompared++;
 }
}
for(const id of bodyIds)assert(refs.has(id)&&texts[id]?.trim()&&byPub.get(id).platform==='Telegram',id);
const measures={places:byPlace.size,categories:byCategory.size,collections:collections.length,publications:byPub.size,linked:refs.size,unlinked:byPub.size-refs.size,bodyCount:bodyIds.size,photos:used.size,mapped:places.filter(p=>p.mapsUrl).length,dated:publications.filter(a=>a.date).length,placesWithBody:places.filter(p=>p.publicationIds.some(id=>bodyIds.has(id))).length};
for(const [name,value] of Object.entries(measures))assert.equal(counts[name],value,name);
report.checked=measures;
report.complete=missing.length===0;
if(expectRoot)assert(report.complete,'Доступны не все исходные материалы. Для автономной сверки запустите без --originals.');
if(process.argv.includes('--report')){
 assert(report.complete,'Для полной записи нужен каталог и выгрузка, из которых собран этот срез.');
 fs.writeFileSync(path.join(dir,'verification/content.json'),JSON.stringify(report,null,1)+'\n');
}
console.log('Структура, фото и связи проверены.',JSON.stringify({...report,missing:missing.length}));
