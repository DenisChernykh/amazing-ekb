import {place,listFrom,src,type,withBodies,two,pubFor} from '../assets/core.js';
import {cover,coverCrops} from '../final/ui.js';
import {parseRef} from '../final/state.js';
import {quote,sourceLabel} from './season.js';

// Rebuild the card from the public guest link. Never touch the owner's local
// lists, notes or search history. A signature lives in the open sheet only.
export function details(guest){
 const [page,query]=new URL(guest).hash.slice(1).split('?');
 const ids=listFrom(page.split('/')[1],3);
 const refs=(new URLSearchParams(query).get('refs')||'').split(',');
 const items=ids.map((id,n)=>{
  const p=place[id],ref=refs.map(k=>parseRef(p,k)).find(Boolean);
  const a=ref?.article||withBodies(p)[0]||pubFor(p)[0];
  const excerpt=ref?.quote||quote(a);
  const [x,y]=(coverCrops[id]||'50% 50%').split(' ').map(s=>parseFloat(s)/100);
  return {label:p.title,number:two(n+1),photo:src(cover(p)),x,y,category:type(p),excerpt,credit:sourceLabel(a,excerpt)};
 });
 if(!items.length)throw Error('Не выбрано место');
 const solo=items.length===1;
 return {items,solo,ask:solo?'Пойдём вместе?':'Куда пойдём?',question:solo?'Когда тебе удобно?':'Какой вариант тебе нравится?'};
}
async function loadImage(url){
 if(!url)return;
 const pic=new Image();
 if(new URL(url).origin!==location.origin)pic.crossOrigin='anonymous';
 pic.src=url;
 try{await pic.decode();return pic}catch{return null}
}
const local=name=>new URL(name,import.meta.url).href;
const fonts=['690 90px Onest','italic 560 95px Playfair','560 48px Caveat'];
export async function artwork(data){
 const [city,logo,...photos]=await Promise.all([local('tram.webp'),local('emblem.svg'),...data.items.map(i=>i.photo)].map(loadImage));
 await Promise.all(fonts.map(font=>document.fonts.load(font,'Пойдём вместе?')));
 return {city,logo,photos};
}
const ink='#112e49',accent='#c9331d',paper='#fcf5e9',muted='#51606a';
const W=1080,H=1350;
function typesetter(c){
 let shortened=false;
 const font=(size,style='620 Onest')=>{c.font=style.replace(/ ([a-z]+)$/i,' '+size+'px $1')+', sans-serif'};
 function one(s,x,y,w,size,style,color=ink,align='left'){
  font(size,style);
  const measured=c.measureText(s).width;
  if(measured>w)font(Math.max(24,Math.floor(size*w/measured)),style);
  c.fillStyle=color;c.textBaseline='middle';c.textAlign=align;c.fillText(s,x,y,w);
 }
 function lines(s,w){
  const output=[];
  let row='';
  for(const token of s.trim().split(/\s+/u)){
   const next=row?row+' '+token:token;
   if(!row||c.measureText(next).width<=w)row=next;
   else{output.push(row);row=token}
  }
  if(row)output.push(row);
  return output;
 }
 function wrap(s,x,y,w,h,size,min,style,color=ink,center=false){
  let rows,step;
  for(;size>=min;size-=2){
   font(size,style);
   step=Math.ceil(size*1.21);
   rows=lines(s,w);
   if(step*rows.length<=h||size<=min+1)break;
  }
  const limit=Math.max(1,Math.floor(h/step));
  if(rows.length>limit){
   shortened=true;
   // End a short quote on a complete thought if one fits.
   const visible=rows.slice(0,limit).join(' ');
   const sentence=visible.match(/^(.{18,}[.!?…])(?=\s|$)/u)?.[1];
   rows=sentence?lines(sentence,w).slice(0,limit):rows.slice(0,limit);
   let end=rows.at(-1);
   const tail=s.endsWith('»')?'…»':'…';
   while(c.measureText(end+tail).width>w&&end.includes(' '))end=end.slice(0,end.lastIndexOf(' '));
   rows[rows.length-1]=end.replace(/(?:[.,;:!?–—•\s]|✔️?|✅|☑️?)+$/gu,'')+tail;
  }
  const offset=(h-step*rows.length)/2;
  rows.forEach((row,i)=>one(row,center?x+w/2:x,y+offset+(i+.5)*step,w,size,style,color,center?'center':'left'));
 }
 function image(item,pic,x,y,w,h){
  c.save();c.beginPath();c.roundRect(x,y,w,h,24);c.clip();
  if(pic){
   const scale=Math.max(w/pic.naturalWidth,h/pic.naturalHeight);
   const sw=w/scale,sh=h/scale;
   c.drawImage(pic,(pic.naturalWidth-sw)*item.x,(pic.naturalHeight-sh)*item.y,sw,sh,x,y,w,h);
  }else{
   c.fillStyle=ink;c.fillRect(x,y,w,h);
   one(item.label[0],x+w/2,y+h/2,w-30,h*.63,'italic 540 Playfair',paper,'center');
  }
  c.restore();
 }
 function line(y,dash=[]){
  c.save();c.setLineDash(dash);c.strokeStyle='#b1b7b5';c.lineWidth=2;
  c.beginPath();c.moveTo(54,y);c.lineTo(W-54,y);c.stroke();c.restore();
 }
 return {one,wrap,image,line,truncated:()=>shortened};
}
export function compose(canvas,data,art,signature=''){
 const c=canvas.getContext('2d'),{one,wrap,image,line,truncated}=typesetter(c);
 const {solo,items,question}=data;
 c.fillStyle=paper;c.fillRect(0,0,W,H);
 if(art.city){
  c.drawImage(art.city,340,0,740,370);
  const wash=c.createLinearGradient(340,0,697,0);
  wash.addColorStop(0,paper);wash.addColorStop(.45,'#fcf5e9db');wash.addColorStop(1,'#fcf5e900');
  c.fillStyle=wash;c.fillRect(340,0,360,370);
 }
 if(art.logo)c.drawImage(art.logo,50,44,49,49);
 one('Amazing EKB',111,71,345,41,'775 Onest');
 one(solo?'Пойдём':'Куда',50,172,485,103,'710 Onest');
 one(solo?'вместе?':'пойдём?',48,282,475,110,'italic 560 Playfair',accent);
 const attribution=item=>item.excerpt?item.credit:'Из гида Тани Стрельчук';
 if(solo){
  const item=items[0];
  image(item,art.photos[0],54,400,972,410);
  one(item.label,54,888,972,75,'690 Onest');
  wrap(item.excerpt?'«'+item.excerpt+'»':item.category,54,943,963,149,50,40,'italic 530 Playfair');
  one(attribution(item),54,1136,970,32,'485 Onest',muted);
 }else{
  const three=items.length===3;
  const height=three?260:390,w=three?220:300;
  items.forEach((item,i)=>{
   const top=390+i*height,x=54+w+38;
   if(i)line(top);
   image(item,art.photos[i],54,top+19,w,height-38);
   const space=W-x-54;
   one(item.number,x,top+(three?46:68),53,36,'570 Onest',accent);
   one(item.label,x+68,top+(three?44:66),space-68,three?49:57,'665 Onest');
   wrap(item.excerpt?'«'+item.excerpt+'»':item.category,x,top+(three?69:115),space,three?133:192,three?38:44,34,'italic 520 Playfair');
   one(attribution(item),x,top+height-(three?34:51),space,29,'470 Onest',muted);
  });
 }
 canvas.dataset.short=String(truncated());
 line(1184,[12,11]);
 wrap(signature||question,54,1190,972,137,62,38,'600 Caveat',accent,true);
 canvas.setAttribute('aria-label',[data.ask,...items.map(t=>[t.label,t.excerpt,attribution(t)].join(' ')),signature||question].join(' · '));
 return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('PNG')),'image/png'));
}
