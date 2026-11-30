/* Drives the learner journey with the fake tutor and prints every request. Usage: node journey.js [page.html] */
const {chromium}=require('playwright');const path=require('path');
const PAGE='file://'+path.resolve(process.argv[2]||path.join(__dirname,'../web/index.html'));
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1180,height:820}});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text().slice(0,200))});
await p.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
await p.addInitScript({path:path.join(__dirname,'mock-tutor.js')});
await p.goto(PAGE);await p.waitForTimeout(400);
const idle=async(ms=20000)=>{await p.waitForFunction(()=>!G.busy&&!G.planning,null,{timeout:ms}).catch(()=>{});await p.waitForTimeout(300)};
const state=()=>p.evaluate(()=>({view:S.ui.view,tab:S.ui.tab,busy:G.busy,err:G.err}));
const acts=()=>p.evaluate(()=>[...new Set([...document.querySelectorAll('[data-act]')].map(e=>e.dataset.act))].join(','));
const act=async(a,sel)=>{const el=await p.$(sel||`[data-act="${a}"]`);if(!el){console.log('  MISSING',a,'| have:',await acts());return false}await el.click();await idle();const s=await state();console.log('step',a,JSON.stringify(s));return true};
const steps=[];
// 1. new course
await p.fill('#topic','Test topic');await p.dispatchEvent('#topic','input');
await p.press('#topic','Enter');await idle(30000);console.log('step start',JSON.stringify(await state()));
await act('create');
// 2. open first unit and write its lesson
const u=await p.evaluate(()=>{const c=S.courses.find(c=>!c.sample);return {cid:c.id,uid:c.units[0].id,n:c.units.length}});console.log('course units',u.n);
await p.evaluate(({cid,uid})=>go('unit',{cid,uid,tab:'lesson'}),u);await idle();
await act('genLesson');
// plan card may need confirming
if(await p.$('[data-act="planGo"]'))await act('planGo');
await idle(30000);await p.waitForTimeout(1500);await idle(30000);
const L=await p.evaluate(()=>{const {u}=cur();return {lesson:!!u.lesson,blocks:u.lesson?blocks(u.lesson.text).length:0,figs:Object.keys(u.lesson?.figs||{}).length}});console.log('lesson',JSON.stringify(L));
// 3. answer the lesson questions and mark them together
await p.evaluate(()=>{const {u}=cur();blocks(u.lesson.text).filter(b=>b.t==='ask').forEach((b,i)=>{const el=document.querySelector(`[data-in="ask${i}"]`)||document.getElementById('ask'+i);if(el){el.value='Because of the rule, for example two plus two.';el.dispatchEvent(new Event('input',{bubbles:true}))}})});
const ab=await p.$('[data-act="askBatch"]');if(ab)await act('askBatch');else console.log('  no askBatch button');
// 4. the check
await p.evaluate(()=>{const {c,u}=cur();go('unit',{cid:c.id,uid:u.id,tab:'check'})});await idle();console.log('  check tab acts:',await acts());
await act('genCheck');
await idle(30000);
const K=await p.evaluate(()=>{const {u}=cur();return {check:(u.check?.qs||[]).length}});console.log('check',JSON.stringify(K));
const log=await p.evaluate(()=>window.__tutorLog);const mcp=await p.evaluate(()=>window.__mcpLog);
console.log('\nREQUESTS');let tc=0;for(const r of log){tc+=r.chars;console.log(`${r.k.padEnd(10)} ${String(r.model||'').padEnd(18)} eff=${(r.effort||'-').padEnd(6)} in=${String(r.chars).padStart(6)} out=${String(r.out||0).padStart(5)} img=${r.images}`)}
console.log('total requests',log.length,'input chars',tc,'mcp calls',mcp.length);
console.log('errors',JSON.stringify(errs.slice(0,10)));
require('fs').writeFileSync(path.join(__dirname,'last-run.json'),JSON.stringify({log,mcp,errs},null,1));
await p.screenshot({path:path.join(__dirname,'last-run.png')});await b.close()})();
