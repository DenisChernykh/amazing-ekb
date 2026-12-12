// A single routing contract for screenshots, live comparisons and the directory.
// Resolve demo dates only at the entrance to a demo. A real link keeps the chosen dates.
function weekend(hash,now){
 if(!hash.includes('{sat}'))return hash;
 const units=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Yekaterinburg',day:'2-digit',month:'2-digit',year:'numeric'}).formatToParts(now);
 const local=Object.fromEntries(units.map(v=>[v.type,v.value]));
 const day=new Date(Date.UTC(+local.year,+local.month-1,+local.day));
 const delta=(6-day.getUTCDay()+7)%7||7;
 const stamp=n=>new Date(day.getTime()+86400000*n).toISOString().slice(0,10).replaceAll('-','');
 return hash.replaceAll('{sat}',stamp(delta)).replaceAll('{sun}',stamp(delta+1));
}
export function scene(v,s,now=Date.now()){
 const feature=s.feature!=null?v.features[s.feature]:null;
 return {label:feature?.[0]||s.title,hash:weekend(feature?.[1]||s.path,now),example:feature?.[2]||s.example||'',show:s.show};
}
export function address(v,s,embedded=false){
 const {hash,example,show}=scene(v,s);
 const query=new URLSearchParams();
 if(embedded)query.set('inside','1');
 if(embedded||example||show)query.set('example',example||'empty');
 if(show)query.set(v.id==='guide'&&['message','signature','proof','suggestions'].includes(show)?'sample':'show',show);
 return v.id+'/'+(query.size?'?'+query:'')+(hash==='home'&&!embedded?'':'#'+hash);
}
