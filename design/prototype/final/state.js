import {read,write,locationOf,listFrom,place,post,distinct,texts,terms,contains} from '../assets/core.js';

// A concept is a standalone app. Never migrate or modify data from a different version.
const id=document.body.dataset.edition;
export const edition=id==='guide'||/^0[1-5]$/.test(id)?id:'';
export const key=edition?'amazing-ekb.edition.'+edition+'.v1':'amazing-ekb.journal.v1';
export const readingPrefs=p=>({
 face:p?.face==='book'?'book':'plain',
 size:['larger','large'].includes(p?.size)?p.size:'normal'
});
const empty=()=>({...(edition?{extra:{}}:{}),reading:readingPrefs(),saved:[],later:[],clips:[],been:[],recent:[],lists:[],notes:{},plan:[],planRefs:{},queries:[],remember:true});
export const lib=empty();
export let temporary=false;
const text=(v,max)=>typeof v==='string'?v.trim().slice(0,max):'';
const scene=new URLSearchParams(location.search).get('example');
export const example=['diary','empty','invite'].includes(scene);
export async function restore(){
 let value;
 if(!example)value=read(key,null);
 else if(scene!=='empty'){
  const response=await fetch(new URL('../gallery/diary.json',import.meta.url));
  if(!response.ok)throw Error('Недоступен пример блокнота');
  value=await response.json();
  if(scene==='invite'){value.plan=['engels','sky','gussi'];value.planRefs={engels:'telegram-791'}}
 }
 if(!value||typeof value!=='object'){Object.assign(lib,empty());return}
 if(edition)lib.extra=value.extra&&typeof value.extra==='object'&&!Array.isArray(value.extra)?value.extra:{};
 lib.later=distinct([].concat(value.later).filter(id=>typeof id==='string'&&Object.hasOwn(post,id)));
 lib.clips=distinct([].concat(value.clips).filter(k=>typeof k==='string'&&/^telegram-\d+\/\d{1,4}$/.test(k)&&lines(post[k.split('/')[0]])[Number(k.split('/')[1])]));
 lib.saved=listFrom(value.saved);lib.been=listFrom(value.been);lib.plan=listFrom(value.plan,3);
 lib.planRefs=Object.fromEntries(lib.plan.flatMap(s=>parseRef(place[s],value.planRefs?.[s])?[[s,value.planRefs[s]]]:[]));
 lib.reading=readingPrefs(value.reading);
 lib.remember=value.remember!==false;
 lib.recent=lib.remember?listFrom(value.recent,18):[];
 lib.queries=lib.remember?distinct([].concat(value.queries).map(q=>text(q,96))).slice(0,7):[];
 lib.notes=Object.fromEntries(Object.entries(value.notes||{}).filter(([s,n])=>place[s]&&text(n,800)).map(([s,n])=>[s,text(n,800)]));
 const ids=new Set();
 lib.lists=[].concat(value.lists).filter(v=>{
  if(!v||typeof v.id!=='string'||!/^[a-z0-9-]{2,44}$/.test(v.id)||ids.has(v.id)||!text(v.name,52))return false;
  ids.add(v.id);return true;
 }).map(v=>({id:v.id,name:text(v.name,52),slugs:listFrom(v.slugs)}));
}
export const flush=()=>{temporary=!example&&!write(key,lib);return !temporary};
export const bookmarkCount=()=>lib.saved.length+lib.later.length;
export const saved=p=>lib.saved.includes(p.slug);
export const been=p=>lib.been.includes(p.slug);
export const selected=p=>lib.plan.includes(p.slug);
export const list=id=>lib.lists.find(l=>l.id===id);
export const inLists=p=>lib.lists.filter(l=>l.slugs.includes(p.slug));
export const objects=ids=>ids.map(s=>place[s]).filter(Boolean);
export function memory(slug,query){
 if(!lib.remember)return;
 let update=false;
 if(place[slug]&&lib.recent[0]!==slug){lib.recent=distinct([slug,...lib.recent]).slice(0,18);update=true}
 const q=text(query,96);
 if(q&&lib.queries[0]!==q){lib.queries=distinct([q,...lib.queries]).slice(0,7);update=true}
 if(update)flush();
}
export function toggle(ids,id){
 const i=ids.indexOf(id);
 if(i>=0)ids.splice(i,1);else ids.unshift(id);
 return i<0;
}
export function addList(name,slugs=[]){
 const l={id:'l-'+crypto.getRandomValues(new Uint32Array(2)).join('-'),name:name.trim().slice(0,52),slugs:listFrom(slugs)};
 lib.lists.unshift(l);flush();return l;
}
export const publicLink=(route)=>new URL('./#'+route,edition?location.href:import.meta.url).href;
export function lines(a){
 const body=texts[a?.id]||'';
 const clean=body.startsWith(a?.title)?body.slice(a.title.length).trim():body;
 return clean.split(/\r?\n\s*\n/).flatMap(s=>s.length>720?s.split(/\r?\n/):s).map(x=>x.trim()).filter(Boolean);
}
// Only a verified, public article and an optional paragraph index may travel with a place.
// Neither the search string nor a private note becomes part of the link.
export function parseRef(p,key){
 if(!p||typeof key!=='string')return null;
 const [id,n,extra]=key.split('.');
 if(extra!==undefined)return null;
 const article=activePost(p,id);
 if(!article)return null;
 if(n==null)return {article,number:null,quote:''};
 if(!/^(0|[1-9]\d{0,3})$/.test(n))return null;
 const quote=lines(article)[Number(n)];
 return quote?{article,number:Number(n),quote}:null;
}
export function pinpoint(a,q,number){
 if(!a)return '';
 const paragraphs=lines(a);
 if(number!=null&&/^\d{1,4}$/.test(number)&&paragraphs[Number(number)])return a.id+'.'+Number(number);
 if(!q?.trim())return a.id;
 const words=terms(q);
 const i=words.length?paragraphs.findIndex(s=>words.every(w=>contains(s,w))):-1;
 return i>=0?a.id+'.'+i:a.id;
}
// Editions may add an explicitly whitelisted visual choice or time to a public
// invitation. When forwarding an existing link, use that link's choices alone.
let extension={},editionContext={};
export function setEdition(api,context){extension=api;editionContext=context}
export const featuredLine=(a,body)=>editionContext.passage?.(a,body);
export function inviteFields(ids,r,origin){
 const query=new URLSearchParams();
 const options=extension.inviteParams?.(ids,r,origin)||{};
 const allowed={'04':['photos'],'05':['occasion','when','paper']}[edition]||[];
 for(const field of allowed){
  const value=options[field];
  if(typeof value==='string'&&value.length>0&&value.length<=240&&/^[a-z0-9.,:_-]+$/.test(value))query.set(field,value);
 }
 return query;
}
export const adoptInvite=(r,ids)=>extension.adoptInvite?.(r,ids);
export const formatInvite=(sheet,guest,art)=>(extension.delivery||editionContext.delivery)?.(sheet,guest,extension,art);
export const invitationText=(d,text)=>extension.outgoing?.(d,text,locationOf())??text;
export function invitation(ids,reviewIds=Object.values(lib.planRefs),preview=false,source){
 const selected=listFrom(ids,3);
 const refs=selected.map(s=>reviewIds.find(id=>parseRef(place[s],id))).filter(Boolean);
 const query=new URLSearchParams();
 if(preview)query.set('preview','1');
 if(refs.length)query.set('refs',refs.join(','));
 if(extension.inviteParams){
  const r=locationOf(),match=selected.join(',');
  const origin=source||(r.page==='invite'&&listFrom(r.id,3).join(',')===match?'link':
   lib.plan.join(',')===match?'plan':'other');
  for(const [key,value] of inviteFields(selected,r,origin))query.set(key,value);
 }
 return 'invite/'+selected.join(',')+(query.size?'?'+query:'');
}
export function propose(slug,ref,old){
 if(old){delete lib.planRefs[old];lib.plan[lib.plan.indexOf(old)]=slug}
 else if(lib.plan.length<3&&!lib.plan.includes(slug))lib.plan.push(slug);
 if(parseRef(place[slug],ref))lib.planRefs[slug]=ref;else delete lib.planRefs[slug];
}
export const safeIds=ids=>listFrom(ids);
export const activePost=(p,id)=>p?.publicationIds.includes(id)?post[id]:null;
