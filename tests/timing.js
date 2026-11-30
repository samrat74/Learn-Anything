/* Times "Write lesson" with a slow fake tutor (2 s a request) and slow source search (2.5 s a call). Usage: node timing.js page.html waitBeforeClickMs */
const {chromium}=require('playwright');const path=require('path');
const PAGE='file://'+path.resolve(process.argv[2]);const WAIT=+process.argv[3]||0;
(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.route(/fonts\./,r=>r.abort());
await p.addInitScript(()=>{window.__tutorDelay=2000;window.__mcpDelay=2500});
await p.addInitScript({path:path.join(__dirname,'mock-tutor.js')});await p.goto(PAGE);await p.waitForTimeout(300);
const idle=async()=>{await p.waitForFunction(()=>!G.busy&&!G.planning,null,{timeout:60000});await p.waitForTimeout(200)};
await p.fill('#topic','Test topic');let t=Date.now();await p.press('#topic','Enter');await p.waitForTimeout(200);await idle();const tPlan=Date.now()-t;
await p.click('[data-act="create"]');await idle();
await p.evaluate(()=>{const c=S.courses.find(c=>!c.sample);go('unit',{cid:c.id,uid:c.units[0].id,tab:'lesson'})});
await p.waitForTimeout(WAIT);t=Date.now();await p.click('[data-act="genLesson"]');
await p.waitForFunction(()=>!!cur().u?.lesson,null,{timeout:60000});const tLesson=Date.now()-t;
const n=await p.evaluate(()=>({req:window.__tutorLog.length,mcp:window.__mcpLog.length,blocks:blocks(cur().u.lesson.text).length,srcNotes:cur().u.lesson.notes}));
console.log(path.basename(PAGE),'wait',WAIT,'| course plan ms',tPlan,'| write lesson ms',tLesson,JSON.stringify(n));await b.close()})();
