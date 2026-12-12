// Reserve the exact space for documentary frames before lazy loading.
// This keeps deep links stable in WebKit and diagrams aligned across sizes.
const fs=require('node:fs'),path=require('node:path');
const sharp=require(require.resolve('sharp',{paths:[path.dirname(require.resolve('next/package.json'))]}));
(async()=>{
 const dimensions={};
 for(const folder of ['references','screenshots/before','screenshots/concepts','screenshots/final','screenshots/sketches','assets/brand','screenshots/iterations']){
  for(const filename of fs.readdirSync(folder).sort()){
   if(!/\.(?:png|jpe?g|webp)$/i.test(filename))continue;
   const src=folder+'/'+filename;
   const {width,height}=await sharp(src).metadata();
   dimensions[src]=[width,height];
  }
 }
 fs.writeFileSync('assets/frames.js','// Rebuild with node tools/picture-sizes.cjs after updating frames.\nexport const sizes='+JSON.stringify(dimensions,null,1).replace(/\[\s*(\d+),\s*(\d+)\s*\]/g,'[$1,$2]')+';\n');
 console.log('frames',Object.keys(dimensions).length);
})().catch(e=>{console.error(e);process.exitCode=1});
