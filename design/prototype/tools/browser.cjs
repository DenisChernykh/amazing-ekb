// Use a previously installed Playwright. No dependency is installed by the guide.
const fs=require('node:fs'), path=require('node:path'), os=require('node:os');
const readable=p=>!!p && fs.existsSync(p);
const dirs=p=>readable(p)?fs.readdirSync(p).sort().reverse().map(x=>path.join(p,x)):[];
const installed=()=> {
  if(process.env.PLAYWRIGHT_MODULE) return require(process.env.PLAYWRIGHT_MODULE);
  try { return require('playwright'); } catch {}
  for (const p of dirs(path.join(os.homedir(),'.npm/_npx'))) {
    const candidate=path.join(p,'node_modules/playwright');
    if(readable(candidate))return require(candidate);
  }
  throw Error('Укажите путь к Playwright в PLAYWRIGHT_MODULE');
};
const playwright=installed();
async function launch(engine='chromium') {
  const type=playwright[engine];
  let executablePath=process.env[engine.toUpperCase()+'_EXECUTABLE'];
  if(!executablePath && !readable(type.executablePath()) && process.platform==='darwin') {
    const folder=dirs(path.join(os.homedir(),'Library/Caches/ms-playwright'))
    const options={chromium:['chromium_headless_shell','chrome-headless-shell-mac-'+os.arch()+'/chrome-headless-shell'], webkit:['webkit','pw_run.sh'],firefox:['firefox','firefox/Nightly.app/Contents/MacOS/firefox']};
    const [name,target]=options[engine];
    executablePath=folder.filter(p=>path.basename(p).startsWith(name+'-')).map(p=>path.join(p,target)).find(readable);
  }
  return type.launch({headless:true,executablePath});
}
async function settle(page,wait=300) {
  await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].filter(i=>i.getBoundingClientRect().width>0&&i.getBoundingClientRect().top<=innerHeight&&i.getBoundingClientRect().bottom>=0).map(i=>Promise.race([i.decode().catch(()=>{}),new Promise(r=>setTimeout(r,3000))])))});
  if(wait)await page.waitForTimeout(wait);
}
const base=process.env.AE_BASE||'http://127.0.0.1:48272/';
async function localPage(browser,width=390,height=844,opts={}) {
  const page=await browser.newPage({viewport:{width,height},locale:'ru-RU',timezoneId:'Asia/Yekaterinburg',...opts});
  await page.context().route('**/*',route=>['127.0.0.1','localhost'].includes(new URL(route.request().url()).hostname)?route.continue():route.abort());
  page.setDefaultTimeout(6500);
  return page;
}
module.exports={launch,localPage,settle,base};
