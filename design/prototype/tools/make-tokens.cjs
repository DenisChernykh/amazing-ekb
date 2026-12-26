// Snapshot CSS definitions, including responsive overrides, for design handoff.
const fs=require('node:fs');
const css=fs.readFileSync('final/tokens.css','utf8');
const base=css.split('@media')[0];
const group=v=>/^#[a-fA-F0-9]{6}$/.test(v)?'color':/^[0-9.]+px$/.test(v)?'dimension':/^[0-9.]+m?s$/.test(v)?'duration':'css';
const rows=part=>Object.fromEntries([...part.matchAll(/--([\w-]+):([^;}\n]+)/g)].map(([,k,v])=>[k,{type:group(v),value:v}]));
const variants=Object.fromEntries(css.split('@media').slice(1).map(part=>[part.split('{')[0].trim(),rows(part)]));
const content={source:'../final/tokens.css',default:rows(base),overrides:variants};
fs.writeFileSync('design-system/tokens.json',JSON.stringify(content,null,2)+'\n');
