/* Diagram model: Sonnet by default, a saved Opus choice is kept, and a usage limit offers the next lighter model. Usage: node artist.js page.html */
const {chromium}=require('playwright');const path=require('path');const PAGE='file://'+path.resolve(process.argv[2]||'../web/index.html');
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
async function lessonPage(b,pre){const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.route(/fonts\./,r=>r.abort());
  if(pre)await p.addInitScript(pre);await p.addInitScript({path:path.join(__dirname,'mock-tutor.js')});await p.goto(PAGE);await p.waitForTimeout(300);
  await p.fill('#topic','Test topic');await p.press('#topic','Enter');await p.waitForTimeout(200);await p.waitForFunction(()=>!G.busy,null,{timeout:30000});
  await p.click('[data-act="create"]');await p.evaluate(()=>{const c=S.courses.find(c=>!c.sample);go('unit',{cid:c.id,uid:c.units[0].id,tab:'lesson'})});
  await p.waitForTimeout(400);await p.click('[data-act="genLesson"]');await p.waitForFunction(()=>!!cur().u?.lesson&&!G.busy,null,{timeout:20000});await p.waitForTimeout(1500);return {p,errs}}
const figModels=p=>p.evaluate(()=>window.__tutorLog.filter(r=>r.k==='diagram').map(r=>r.model));
(async()=>{const b=await chromium.launch();
{const {p,errs}=await lessonPage(b);const m=await figModels(p);ok(m.length>=1&&m.every(x=>x==='claude-sonnet-5-5'),'new learner: diagram drawn by Sonnet '+m);
 ok(/Drawn by Sonnet/.test(await p.textContent('#fig0')),'caption says Drawn by Sonnet');ok(!errs.length,'no page errors '+errs);await p.close()}
{const {p,errs}=await lessonPage(b,()=>{localStorage.setItem('learn-anything:v1',JSON.stringify({v:1,up:5,settings:{artist:'opus'}}))});
 const m=await figModels(p);ok(m.length>=1&&m.every(x=>x==='claude-opus-5-5'),'saved Opus choice is kept '+m);ok(!errs.length,'no page errors '+errs);await p.close()}
{// usage limit on Sonnet: the page offers the tutor model, and that button draws with it
 const {p,errs}=await lessonPage(b,()=>{window.__failKind='diagram'});
 const t=await p.textContent('#fig0');ok(/usage limit/i.test(t)&&/Draw it with Haiku 5\.5 now/.test(t),'limit on Sonnet offers Haiku: '+t.replace(/\s+/g,' ').slice(0,160));
 await p.evaluate(()=>{window.__failKind=''});await p.click('#fig0 [data-m="tutor"]');await p.waitForTimeout(1200);
 const m=await figModels(p);ok(m[m.length-1]==='claude-haiku-5-5','the button draws with Haiku '+m);ok(!errs.length,'no page errors '+errs);await p.close()}
{// usage limit on Opus: the page offers Sonnet, as before
 const {p}=await lessonPage(b,()=>{window.__failKind='diagram';localStorage.setItem('learn-anything:v1',JSON.stringify({v:1,up:5,settings:{artist:'opus'}}))});
 ok(/Draw it with Sonnet now/.test(await p.textContent('#fig0')),'limit on Opus offers Sonnet');await p.close()}
{// tutor model Opus and a limit on Sonnet: no heavier model is offered
 const {p}=await lessonPage(b,()=>{window.__failKind='diagram';localStorage.setItem('learn-anything:v1',JSON.stringify({v:1,up:5,settings:{model:'claude-opus-5-5'}}))});
 const t=await p.textContent('#fig0');ok(/usage limit/i.test(t)&&!/Draw it with/.test(t),'limit on Sonnet with Opus tutor: no heavier offer');await p.close()}
{// one-time move: a learner saved by an earlier version with Opus moves to Sonnet once; picking Opus again then sticks
 const p=await b.newPage();await p.route(/fonts\./,r=>r.abort());await p.addInitScript({path:path.join(__dirname,'mock-tutor.js')});
 await p.goto(PAGE);await p.evaluate(()=>{localStorage.setItem('learn-anything:v1',JSON.stringify({v:1,up:4,settings:{artist:'opus'}}))});
 await p.reload();await p.waitForTimeout(300);ok(await p.evaluate(()=>S.settings.artist==='sonnet'&&S.up===5),'old saved Opus moves to Sonnet once (up 5)');
 await p.evaluate(()=>{S.settings.artist='opus';save()});await p.reload();await p.waitForTimeout(300);ok(await p.evaluate(()=>S.settings.artist==='opus'),'Opus picked again is kept after reload');
 // a fresh learner who picks Opus keeps it
 await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(300);await p.evaluate(()=>{S.settings.artist='opus';save()});await p.reload();await p.waitForTimeout(300);
 ok(await p.evaluate(()=>S.settings.artist==='opus'),'fresh learner who picks Opus keeps it');
 // a backup file from version 41 with Opus moves; one from 41.1 with Opus does not
 const imp=async d=>p.evaluate(async d=>{S.settings.artist='sonnet';const f=new File([JSON.stringify(d)],'b.json',{type:'application/json'});await C.import({files:[f],value:""});await new Promise(r=>setTimeout(r,300));return S.settings.artist},d);
 ok(await imp({app:'learn-anything',v:1,settings:{artist:'opus'},courses:[],cards:[]})==='sonnet','backup from version 41 with Opus: moved to Sonnet');
 ok(await imp({app:'learn-anything',v:1,up:5,settings:{artist:'opus'},courses:[],cards:[]})==='opus','backup from 41.1 with Opus: kept');
 await p.close()}
await b.close();console.log(fails?`${fails} FAILED`:'ALL PASSED');process.exit(fails?1:0)})();
