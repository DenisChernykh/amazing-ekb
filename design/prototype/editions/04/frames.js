import {pictures,places,place,texts,owner,post,posts,search,searchPosts,distinct,fragment,terms,contains,norm,type,nums,hrefFor,cat} from '../../assets/core.js';
import {album} from '../../final/reader.js';
import {lib,example,lines} from '../../final/state.js';
import {inks,indexCards} from './negatives.js';

export {inks};
export const tone = code => inks.find(ink=>ink[0]===code);
export const frames = [];
export const byKey = new Map();
export const byPlace = new Map();
const byPhoto = new Map();
export const frameFor = src => byPhoto.get(src);
export const photosOf = p => byPlace.get(p?.slug)||[];
export const printCount = n => nums(n,'кадр','кадра','кадров');
export const num = n => String(n).padStart(3,'0');
export const pickFor = p => photosOf(p).find(f=>f.no===opening[p.slug])||photosOf(p)[0];
export const pins = () => lib.extra.prints.map(k=>byKey.get(k)).filter(Boolean);
export const hasPhoto = f => lib.extra.prints.includes(f.key);
export const urlOf = (f,params={}) => hrefFor('frame/'+f.p.slug+'/'+f.no,params);
export const placeOf = (f,q='',a=f.a) => hrefFor('place/'+f.p.slug,{frame:f.index||'',ref:a?.id,q});
export const validFrame=(r)=>byKey.get(r.id+'.'+r.sub);
const order=['gussi','sky','ogni','pankoff-bakery','sanduny-ural','leto-na-zavode','bani-sedelniki','privet-livan','loginovo','duo','la-maison','engels','v-svoey-atmosfere','vishnevy-sad','simba','muru','hyatt-regency','breadway'];
const opening={gussi:1,sky:7,'sanduny-ural':0,'pankoff-bakery':0,'bani-sedelniki':5,'privet-livan':4,loginovo:5,muru:0,'hyatt-regency':3,breadway:1,tanuki:2,ramada:2,'grigoryevskie-sady':1,'takie-istorii':3,'apart-seasons-home':4};
const stop=new Set(['помню','там','где','как','был','было','были','была','это','этот','эти','такой','такие','кажется','что','фото','фотография','кадр','очень','видела','видел','цвета','вроде','ещё','еще']);
const stem=s=>s.length>4?s.replace(/(?:иями|ями|ами|ого|его|ыми|ими|ую|юю|ая|ое|ые|ый|ей|ой|ов|их|ых|ие|ий|ия|ах|ам|ям|е|и|у|а|ы|ь|я|ю|о)$/u,''):s;
const words=s=>terms(s).map(stem).filter(Boolean);
const tags = new Map();
const names = {
 y:'жёлтые золотые лимонные жёлтый',o:'оранжевые янтарные рыжие',r:'красные алые бордовые',
 p:'розовые',v:'фиолетовые сиреневые лиловые',b:'синие',c:'голубые бирюзовые',
 g:'зелёные',w:'белые светлые',k:'чёрные тёмные'
};
const synonyms={
 'собак':'пёс собачка песик','щенок':'собака','пёс':'собака','пес':'собака',
 'рук':'руки рука','шаровидн':'круглая','цветок':'цветы','цвет':'цветы',
 'кресел':'кресла','кресл':'кресла','стул':'стулья','персиков':'розовый',
 'шар':'круглый','девушек':'девушки','круг':'круглый','высотк':'высота',
 'окошк':'окно','окон':'окно','свеч':'свеча','огоньк':'огни','пузыри':'пузырьки',
 'клуб':'спорт','пихтов':'пихта','рыж':'оранжевый','цветам':'цветы',
 'син':'синий','голуб':'голубой','елочк':'елка','белоснежн':'белый'
};
let ordered=[],passages=[];
export function initFrames(){
 for(const p of places){
  const selection=album(p);
  byPlace.set(p.slug,pictures(p).map((src,no)=>{
   const raw=indexCards[p.slug]?.[no]||(':'+p.title);
   const [colors,body]=raw.split(':');
   const [caption,extra='']=body.split('|');
   const id=src.match(/^\/images\/post-(\d+)-/u)?.[1];
   const a=id&&post['telegram-'+id];
   const frame={src,no,p,caption,colors,key:p.slug+'.'+no,number:frames.length+1,index:selection.indexOf(src),a:owner[a?.id]===p?a:null};
   // A reference to the post is only made when the asset path and owner agree.
   tags.set(frame,new Set(words(caption+' '+extra+' '+[...colors].map(c=>names[c]+' '+tone(c)[1]).join(' '))));
   frames.push(frame);byKey.set(frame.key,frame);byPhoto.set(src,frame);
   return frame;
  }));
 }
 const ranked=distinct([...order.map(s=>place[s]),...places]);
 const first=ranked.map(pickFor).filter(Boolean);
 const others=ranked.map(p=>photosOf(p).filter(f=>!first.includes(f)));
 ordered=first.concat(...Array.from({length:Math.max(...others.map(row=>row.length))},(_,i)=>others.map(row=>row[i]).filter(Boolean)));
 const saved=lib.extra.prints;
 const demo=example&&new URLSearchParams(location.search).get('example')==='diary';
 lib.extra.prints=Array.isArray(saved)?distinct(saved.filter(k=>typeof k==='string'&&byKey.has(k))):demo?['gussi.1','sky.7','ogni.0','breadway.2','loginovo.5','pankoff-bakery.0']:[];
 passages=posts.filter(a=>texts[a.id]&&owner[a.id]).flatMap(a=>lines(a).map((text,n)=>({a,p:owner[a.id],n,text,tokens:new Set(terms(text))})));
}

export function filters(r){
 const q=(r.params.get('q')||'').slice(0,96);
 const ink=tone(r.params.get('color'))?.[0]||'';
 const category=cat[r.params.get('category')]?.slug||'';
 const words=r.params.get('view')==='lines'&&!ink;
 const saved=r.page==='prints'||r.page==='frame'&&r.params.has('prints');
 return {q,ink,category,words:words&&!saved,saved};
}
export const paramsFor=s=>({q:s.q,category:s.category,color:s.ink,view:s.words?'lines':'',prints:s.saved?'1':''});
const wordVariants=t=>[t,...words(synonyms[t]||'')];
export function memoryQuery(q){
 const clean=norm(q).split(' ').filter(t=>!stop.has(t)).join(' ');
 return clean||q.trim();
}
export function noAlbum(s){
 if(!s.q.trim()||s.saved||s.ink||s.words)return [];
 const missing=places.filter(p=>!photosOf(p).length&&(!s.category||p.categorySlugs.includes(s.category)));
 return search(memoryQuery(s.q),missing);
}
export function hits(s){
 const {q,ink,category,saved}=s;
 const pool=(saved?pins():ordered).filter(f=>(!ink||f.colors.includes(ink))&&(!category||f.p.categorySlugs.includes(category)));
 if(!q.trim())return pool.map(f=>({f}));
 const clean=memoryQuery(q);
 const look=search(clean);
 const direct=new Map(look.map(x=>[x.p.slug,x]));
 const needles=terms(clean).map(t=>wordVariants(stem(t)));
 const visible=[],seen=new Set(),maybe=[];
 for(const f of pool){
  const labels=tags.get(f);
  const match=needles.map(group=>group.some(t=>labels.has(t)||(t.length>=3&&[...labels].some(w=>w.startsWith(t)))));
  const exact=match.every(Boolean);
  const entry=direct.get(f.p.slug);
  if(exact||(match.some(Boolean)&&needles.every((group,i)=>match[i]||group.some(t=>contains(f.p.title+' '+type(f.p),t))))){
   visible.push({f,entry,visible:true});seen.add(f.p.slug);
  }else if(entry)maybe.push({f,entry});
 }
 // A phrase in an article isn't proof it can be seen in an image.
 // Show one representative image for a text-only match. A place name
 // or a rubric, by contrast, can legitimately return the whole roll.
 const found=maybe.filter(({f,entry})=>{
  if(!entry.hit)return true;
  if(seen.has(f.p.slug))return false;
  seen.add(f.p.slug);return true;
 }).sort((a,b)=>b.entry.score-a.entry.score);
 return [...visible,...found];
}
export function wordHits(s){
 const q=memoryQuery(s.q);
 const articles=searchPosts(q).filter(a=>owner[a.id]&&(!s.category||owner[a.id].categorySlugs.includes(s.category)));
 const wanted=new Set(articles);
 const w=terms(q);
 const matches=passages.filter(x=>wanted.has(x.a)&&w.every(t=>x.tokens.has(t)||contains(x.text,t)));
 const present=new Set(matches.map(x=>x.a));
 const outside=articles.filter(a=>!present.has(a)).map(a=>({a,p:owner[a.id],text:a.title}));
 return q?[...matches,...outside]:articles.map(a=>{
  const first=matches.find(x=>x.a===a&&x.text.length>37&&x.text.length<230&&!x.text.includes('₽'));
  return first||{a,p:owner[a.id],text:a.title};
 });
}
export function noteFor({entry},q){
 if(!entry?.hit)return '';
 const a=entry.hit;
 return fragment(entry.bodyHit?texts[a.id]:a.title+' '+a.subject,q,123);
}
