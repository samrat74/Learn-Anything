/* Settings from the Claude account: old ones with Opus are moved once; ones saved by 41.1 are kept. Usage: node pull.js page.html */
const {chromium}=require('playwright');const path=require('path');const PAGE='file://'+path.resolve(process.argv[2]||'../web/index.html');
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.route(/fonts\./,r=>r.abort());await p.addInitScript({path:path.join(__dirname,'mock-tutor.js')});
await p.goto(PAGE);await p.waitForTimeout(300);
const pull=d=>p.evaluate(async d=>{S.settings.artist='sonnet';S.setMs=0;S.setSig='';CLOUD.setPulled=false;
  CL={col:{doc:()=>({get:async()=>({data:()=>d}),set:async x=>{window.__pushed=x}})}};const n=await pullSettings();return {n,artist:S.settings.artist,changed:settingsSig()!==S.setSig}},d);
let r=await pull({kind:'learn-anything/settings',savedMs:Date.now(),settings:{artist:'opus'}});ok(r.n===1&&r.artist==='sonnet'&&r.changed,'account settings from 41 with Opus: moved, and marked to push back '+JSON.stringify(r));
await p.evaluate(()=>pushSettings());ok(await p.evaluate(()=>window.__pushed?.up===5&&window.__pushed.settings.artist==='sonnet'),'push sends up 5 with Sonnet');
r=await pull({kind:'learn-anything/settings',savedMs:Date.now(),up:5,settings:{artist:'opus'}});ok(r.artist==='opus','account settings from 41.1 with Opus: kept '+JSON.stringify(r));
await b.close();console.log(fails?`${fails} FAILED`:'ALL PASSED');process.exit(fails?1:0)})();
