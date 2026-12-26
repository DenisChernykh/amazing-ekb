// Synthetic examples for isolated Playwright contexts and the gallery.
const diary=require('../gallery/diary.json');
async function seed(p){
 await p.addInitScript(({book})=>{
  if(!location.href.includes('/final/')||sessionStorage.getItem('testSeed'))return;
  sessionStorage.setItem('testSeed','yes');
  localStorage.setItem('amazing-ekb.journal.v1',JSON.stringify(book));
 },{book:diary});
}
module.exports={diary,seed};
