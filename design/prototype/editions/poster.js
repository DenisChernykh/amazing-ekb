// Local print compositions. No DOM screenshot, external assets or URL in a PNG.
import {place,src,type,asset,listFrom,two} from '../assets/core.js';
import {album} from '../final/reader.js';
import {coverCrops} from '../final/ui.js';
const W=1080,H=1350;
const cream='#fff9ec',wine='#922419',ink='#241b18',blue='#173cbc';
const moss='#0a1a18',lime='#dffe44',ice='#f1e8ff',plum='#231834',purple='#553398';
const fonts={
 '01':['650 64px Playfair','italic 540 84px Playfair'],
 '02':['800 86px Onest'],
 '03':['800 94px Onest'],
 '04':['680 96px Caveat','italic 600 56px Playfair'],
 '05':['650 84px Oswald']
};
async function load(url){
 if(!url)return null;
 const image=new Image();image.src=url;
 try{await image.decode();return image}catch{return null}
}
export function details(guest,style,extension){
 const hash=new URL(guest).hash.slice(1),[key,query]=hash.split('?');
 const ids=listFrom(key.split('/')[1],3),params=new URLSearchParams(query);
 const pics=(params.get('photos')||'').split(',');
 const theme=extension.printEvent?.(params)||{};
 const items=ids.map((id,i)=>{
  const p=place[id],images=album(p);
  const ref=style==='04'&&pics.find(k=>k.startsWith(id+'.'));
  const no=ref?Number(ref.split('.')[1]):0;
  const image=images[no]||images[0];
  const [x,y]=(!no&&coverCrops[id]||'50% 50%').split(' ').map(s=>parseFloat(s)/100);
  return {label:p.title,n:two(i+1),kind:type(p),url:src(image),x,y};
 });
 if(!items.length)throw Error('Пустое приглашение');
 const single=items.length===1;
 const ask=single?'Пойдём вместе?':'Куда пойдём?';
 const answer=single?'Что скажешь?':'Пришли номер в ответ';
 return {items,ask,answer,single,theme,style};
}
function pen(ctx){
 const rect=(x,y,w,h,c,r=0)=>{
  ctx.fillStyle=c;ctx.beginPath();
  if(r&&ctx.roundRect)ctx.roundRect(x,y,w,h,r);else ctx.rect(x,y,w,h);
  ctx.fill();
 };
 const dot=(x,y,r,c)=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill()};
 const rule=(x,y,X,Y,color,size=2,dash=[])=>{
  ctx.save();ctx.setLineDash(dash);ctx.strokeStyle=color;ctx.lineWidth=size;
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke();ctx.restore();
 };
 const text=(str,x,y,max,px,color,font='600 Onest',align='left')=>{
  const spec=s=>font.replace(/ ([A-Za-z]+)$/,' '+s+'px $1')+', sans-serif';
  ctx.font=spec(px);
  const width=ctx.measureText(str).width;
  if(width>max)ctx.font=spec(Math.max(24,Math.floor(px*max/width)));
  ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=color;
  ctx.fillText(str,x,y,max);
 };
 const print=(item,x,y,w,h,r=0,letter=cream,paper=wine)=>{
  const im=item.im;
  if(!im){
   rect(x,y,w,h,paper,r);
   text(item.label.slice(0,1),x+w/2,y+h/2,w*.72,Math.min(w,h)*.67,letter,'italic 560 Playfair','center');
   return;
  }
  const k=Math.max(w/im.width,h/im.height),a=w/k,b=h/k;
  ctx.save();ctx.beginPath();
  if(r&&ctx.roundRect)ctx.roundRect(x,y,w,h,r);else ctx.rect(x,y,w,h);
  ctx.clip();
  ctx.drawImage(im,(im.width-a)*item.x,(im.height-b)*item.y,a,b,x,y,w,h);
  ctx.restore();
 };
 const sticker=(im,x,y,w,h,angle=0)=>{
  if(!im)return;
  const k=Math.min(w/im.width,h/im.height);
  ctx.save();ctx.translate(x+w/2,y+h/2);ctx.rotate(angle);
  ctx.drawImage(im,-im.width*k/2,-im.height*k/2,im.width*k,im.height*k);ctx.restore();
 };
 return {ctx,rect,dot,rule,text,print,sticker};
}
function journal({rect,rule,text,print,dot,sticker},{items,ask,single,art,answer}){
 rect(0,0,W,H,cream);
 text('Amazing EKB',60,83,630,66,wine,'730 Playfair');
 text('ЕКАТЕРИНБУРГ',1020,89,380,28,ink,'590 Onest','right');
 rule(60,152,1020,152,wine,4);
 text(ask,53,239,780,101,ink,'italic 540 Playfair');
 sticker(art,852,168,166,143,.12);
 const n=items.length,w=(960-(n-1)*13)/n;
 const h=single?652:n===2?591:505;
 items.forEach((item,i)=>{
  const x=60+(w+13)*i;
  print(item,x,344,w,h);
  if(!single){
   dot(x+58,403,37,cream);
   text(item.n,x+58,403,61,35,wine,'italic 660 Playfair','center');
  }
 });
 const gap=(1187-371-h)/n;
 items.forEach((item,i)=>{
  const y=371+h+gap*i;
  if(!single){
   rule(60,y,1020,y,'#b8a794',2);
   text(item.n,64,y+gap/2,73,37,wine,'italic 650 Playfair');
   text(item.label,168,y+gap/2,838,62,ink,'630 Playfair');
  }else{
   text(item.label,56,y+50,956,84,ink,'650 Playfair');
   text(item.kind,62,y+131,940,33,wine,'540 Onest');
  }
 });
 rule(60,1210,1020,1210,wine,3);
 text(answer,60,1272,750,36,wine,'620 Onest');
 text('Екб',1020,1271,166,46,wine,'italic 640 Playfair','right');
}
function directory({ctx,rect,rule,text,print,sticker},{items,ask,single,art,answer}){
 const paper='#fbf9ee';
 rect(0,0,W,H,paper);text('amazing',54,90,570,93,blue,'840 Onest');
 text('ekb',54,177,260,93,blue,'840 Onest');
 ctx.save();ctx.globalCompositeOperation='multiply';sticker(art,493,40,555,184);ctx.restore();rule(54,241,1026,241,blue,4);
 text(ask,51,326,972,89,blue,'750 Onest');rule(54,410,1026,410,blue,3,[11,8]);
 const step=762/items.length;
 items.forEach((item,i)=>{
  const y=410+step*i;
  if(single){
   print(item,54,y+30,972,511,0,paper,blue);
   text(item.kind.toUpperCase(),54,y+603,900,30,blue);
   text(item.label,53,y+684,960,77,blue,'770 Onest');
  }else{
   const ih=step-58;
   print(item,54,y+29,ih,ih,0,paper,blue);
   rect(54,y+29,78,65,blue);
   text(item.n,93,y+63,64,34,paper,'720 Onest','center');
   const x=ih+99;
   text(item.kind,x,y+step/2-44,1015-x,31,blue,'510 Onest');
   text(item.label,x,y+step/2+29,1015-x,62,blue,'770 Onest');
  }
  rule(54,y+step,1026,y+step,blue,2,[8,7]);
 });
 rect(54,1213,972,87,blue);
 text(answer,80,1260,567,32,paper,'620 Onest');
 text('Екатеринбург',998,1260,339,30,paper,'520 Onest','right');
}
function reel({ctx,rect,text,print},{items,ask,single,answer}){
 rect(0,0,W,H,moss);
 text('amazing ekb',53,76,525,57,lime,'850 Onest');
 text('ЕКАТЕРИНБУРГ',1025,76,380,27,'#e2eeeb','570 Onest','right');
 text(ask,48,198,983,107,'#ffffff','800 Onest');
 const n=items.length,w=(970-(n-1)*14)/n;
 items.forEach((_,i)=>rect(55+i*(w+14),285,w,6,lime,3));
 const h=(922-16*(n-1))/n;
 items.forEach((item,i)=>{
  const y=319+(h+16)*i;
  print(!single&&item.label==='Sky Infinity Pool'?{...item,y:.687}:item,55,y,970,h,31,lime,'#425e55');
  const g=ctx.createLinearGradient(0,y,0,y+h);
  g.addColorStop(0,'rgba(1,12,8,.03)');g.addColorStop(.39,'rgba(2,15,11,.26)');g.addColorStop(.53,'rgba(1,14,10,.69)');g.addColorStop(.74,'rgba(0,14,10,.86)');g.addColorStop(1,'#05130e');
  rect(55,y,970,h,g,31);
  if(!single){
   rect(85,y+26,87,56,lime,28);text(item.n,128,y+55,65,31,moss,'800 Onest','center');
  }
  text(item.kind.toUpperCase(),89,y+h-125,879,28,lime,'700 Onest');
  text(item.label,86,y+h-62,887,71,'white','770 Onest');
 });
 text(answer,540,1293,946,38,lime,'650 Onest','center');
}
function archive({ctx,rect,dot,rule,text,print},{items,ask,single,answer}){
 rect(0,0,W,H,ice);
 text('amazing ekb',53,70,446,62,plum,'400 Apfel');
 text('Екатеринбург',1024,70,445,32,plum,'530 Onest','right');
 text(ask,40,185,830,122,plum,'680 Caveat');
 // A paper plane and a dashed trail, drawn again for the large print.
 ctx.save();ctx.translate(847,155);ctx.rotate(-.1);
 ctx.beginPath();ctx.moveTo(-40,80);ctx.quadraticCurveTo(10,78,59,35);
 ctx.strokeStyle=purple;ctx.lineWidth=3;ctx.setLineDash([9,10]);ctx.stroke();
 ctx.beginPath();ctx.moveTo(0,8);ctx.lineTo(165,-39);ctx.lineTo(117,74);
 ctx.lineTo(81,43);ctx.lineTo(54,65);ctx.lineTo(55,35);ctx.closePath();ctx.fillStyle='#fff';ctx.fill();
 ctx.setLineDash([]);ctx.stroke();rule(55,35,165,-39,purple,3);rule(81,43,165,-39,purple,3);ctx.restore();
 const n=items.length;
 items.forEach((item,i)=>{
  const centers=single?[[540,747,-.038]]:n===2?[[535,519,-.048],[547,991,.044]]:[[517,435,-.042],[566,755,.041],[517,1070,-.027]];
  const [x,y,angle]=centers[i],h=single?900:n===2?436:296;
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);
  ctx.shadowColor='#16083823';ctx.shadowBlur=24;ctx.shadowOffsetY=8;
  rect(-454,-h/2,908,h,'#fffefa');ctx.shadowColor='transparent';
  if(single){
   print(item,-427,-423,854,690,0,ice,purple);
   text(item.label,-413,329,830,69,plum,'italic 640 Playfair');
   text(item.kind,-411,403,810,38,purple,'600 Caveat');
  }else{
   const w=n===2?402:305;
   print(item,-434,20-h/2,w,h-40,0,ice,purple);
   const left=w-390,right=398;
   text(item.n,left,-h*.27,150,47,purple,'650 Caveat');
   text(item.label,left,-2,right-left+15,55,plum,'italic 690 Playfair');
   text(item.kind,left,h*.26,right-left,31,purple,'510 Onest');
  }
  ctx.restore();
 });
 text(single?'Как тебе идея?':answer,540,1291,985,59,purple,'680 Caveat','center');
}
function ticket({rect,dot,rule,text,print,sticker},{items,ask,single,theme,answer,art}){
 const paints={sun:['#ffe88e','#fff8e1'],blue:['#a1c8fb','#eaf3ff'],leaf:['#99d6a3','#e9fbeb'],coral:['#ffa385','#ffeddf']};
 const [paper,stock]=paints[theme.color]||paints.sun;
 const c='#290f34',red='#ae2918',times=theme.times||[];
 rect(0,0,W,H,paper);text('amazing ekb',50,70,490,61,c,'400 Apfel');
 text('ЕКАТЕРИНБУРГ',1024,73,380,28,c,'600 Onest','right');
 rule(52,124,1028,124,c,2);sticker(art,782,155,246,145,.045);
 text(theme.title||ask,47,216,692,110,c,'680 Oswald');
 const y0=333,bottom=times.length?969:1084;
 const step=(bottom-y0)/items.length;
 rect(51,y0,978,bottom-y0,stock);
 items.forEach((item,i)=>{
  const y=y0+step*i;
  if(single){
   print(item,76,y+25,928,step-202,0,stock,red);
   text(item.label,83,y+step-108,916,80,c,'650 Oswald');
   text(item.kind,84,y+step-43,900,29,c,'540 Onest');
  }else{
   const size=step-64;
   print(item,84,y+32,size,size,0,stock,red);
   const x=size+118;
   text(item.label,x,y+step/2-24,886-x,62,c,'650 Oswald');
   text(item.kind,x,y+step/2+43,886-x,29,c,'500 Onest');
   dot(954,y+step/2,41,red);text(item.n,954,y+step/2,72,37,stock,'700 Oswald','center');
  }
  if(i)rule(65,y,1015,y,c,2,[11,10]);
 });
 for(const x of [51,1029])for(let i=0;i<=17;i++)dot(x,y0+(bottom-y0)*i/17,11,paper);
 if(times.length){
  text('Время Екатеринбурга',55,1026,488,30,c,'530 Onest');
  const cell=970/times.length;
  times.forEach((s,i)=>text(s,55+cell*i,1103,cell-22,44,c,'620 Oswald'));
 }else{
  text('О времени договоримся в чате',54,1152,949,37,c,'520 Onest');
 }
 rule(52,1210,1028,1210,c,2,[10,9]);
 text(times.length?(single?'Какое время подойдёт?':'Пришли номер и время в ответ'):answer,53,1276,946,48,c,'630 Oswald');
}
export async function compose(canvas,data){
 const {style,items}=data;
 const label={'01':'stamp','02':'panorama','05':'cups'}[style];
 const faces=[...fonts[style],'520 44px Onest','400 44px Apfel'];
 const [pictures,art]=await Promise.all([Promise.all(items.map(item=>load(item.url))),label&&load(asset(label)),
  Promise.all(faces.map(font=>document.fonts.load(font,'Екатеринбург Amazing EKB')))]);
 const rows=items.map((item,i)=>({...item,im:pictures[i]}));
 canvas.width=W;canvas.height=H;
 const ctx=canvas.getContext('2d',{alpha:false});
 ctx.imageSmoothingQuality='high';
 const artboard={'01':journal,'02':directory,'03':reel,'04':archive,'05':ticket}[style];
 artboard(pen(ctx),{...data,art,items:rows});
 return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error('PNG')),'image/png'));
}
