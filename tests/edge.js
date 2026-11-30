/* Edge cases for background source search. Usage: node edge.js page.html */
const {chromium}=require('playwright');const path=require('path');const PAGE='file://'+path.resolve(process.argv[2]||'../web/index.html');
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
async function setup(b,{mcpDelay=0,mcpFail=false,sources=true}={}){const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.route(/fonts\./,r=>r.abort());
  await p.addInitScript(([d,f])=>{window.__tutorDelay=300;window.__mcpDelay=d;window.__mcpFail=f},[mcpDelay,mcpFail]);
  await p.addInitScript({path:path.join(__dirname,'mock-tutor.js')});
  if(mcpFail)await p.addInitScript(()=>{const u=window.claude.use;window.claude.use=async n=>n==='mcp'?{callTool:async()=>{window.__mcpLog.push({fail:!window.__srcOk});if(!window.__srcOk)throw {code:'unavailable'};return {content:[{type:'text',text:JSON.stringify({results:[{url:'https://example.org/a',title:'Example source',excerpts:['An excerpt about the test topic.']}]})}]}}}:u(n)});
  await p.goto(PAGE);await p.waitForTimeout(300);
  if(!sources)await p.evaluate(()=>{S.settings.sources=false;save()});
  await p.fill('#topic','Test topic');await p.press('#topic','Enter');await p.waitForTimeout(200);await p.waitForFunction(()=>!G.busy,null,{timeout:30000});
  await p.click('[data-act="create"]');await p.waitForTimeout(200);
  await p.evaluate(()=>{const c=S.courses.find(c=>!c.sample);go('unit',{cid:c.id,uid:c.units[0].id,tab:'lesson'})});return {p,errs}}
const mcpN=p=>p.evaluate(()=>window.__mcpLog.length);
(async()=>{const b=await chromium.launch();
{ // 1. Stop while waiting for the background search, then write again: the search is reused, not repeated
  const {p,errs}=await setup(b,{mcpDelay:3000});const m0=await mcpN(p);
  await p.waitForTimeout(400);await p.click('[data-act="genLesson"]');await p.waitForFunction(()=>/sources/i.test(G.busy||''),null,{timeout:5000});
  await p.click('[data-act="stop"]');await p.waitForFunction(()=>!G.busy,null,{timeout:5000});
  const s=await p.evaluate(()=>({err:G.err,lesson:!!cur().u.lesson}));ok(!s.err&&!s.lesson,'stop during search: no error, no lesson '+JSON.stringify(s));
  await p.click('[data-act="genLesson"]');await p.waitForFunction(()=>!!cur().u?.lesson,null,{timeout:20000});
  ok((await mcpN(p))-m0===2,'second try reuses the background search (searches for lesson: '+((await mcpN(p))-m0)+')');ok(!errs.length,'no page errors '+errs.join(';'));await p.close()}
{ // 2. search service fails: the lesson is still written, with a note, as before
  const {p,errs}=await setup(b,{mcpFail:true});await p.waitForTimeout(500);await p.click('[data-act="genLesson"]');
  await p.waitForFunction(()=>!!cur().u?.lesson,null,{timeout:20000});const n=await p.evaluate(()=>cur().u.lesson.notes);
  ok(n.length===2,'failed search: lesson written with 2 notes '+JSON.stringify(n));ok(!errs.length,'no page errors '+errs.join(';'));await p.close()}
{ // 3. rewrite of an existing lesson: a fresh search, as before
  const {p,errs}=await setup(b);await p.waitForTimeout(500);await p.click('[data-act="genLesson"]');await p.waitForFunction(()=>!!cur().u?.lesson&&!G.busy,null,{timeout:20000});
  const m0=await mcpN(p);await p.evaluate(()=>A.genWrite({dataset:{v:'simpler'}}));await p.waitForFunction(()=>!G.busy,null,{timeout:20000});await p.waitForTimeout(300);
  ok((await mcpN(p))-m0===2,'rewrite runs a fresh search ('+((await mcpN(p))-m0)+' calls)');ok(!errs.length,'no page errors '+errs.join(';'));await p.close()}
{ // 4. sources switched off: no searches at all
  const {p,errs}=await setup(b,{sources:false});await p.waitForTimeout(500);await p.click('[data-act="genLesson"]');await p.waitForFunction(()=>!!cur().u?.lesson,null,{timeout:20000});
  ok((await mcpN(p))===0,'sources off: no searches');ok(!errs.length,'no page errors '+errs.join(';'));await p.close()}
{ // 5. web and Oak searches start together
  const {p}=await setup(b,{mcpDelay:1000});const log=await p.evaluate(()=>window.__mcpLog.slice(0,2));ok(log.length===2&&Math.abs(log[1].t-log[0].t)<300,'web and Oak searches start together (gap '+(log[1]?.t-log[0]?.t)+' ms)');await p.close()}
{ // 6. background search failed (for example offline), service back at Write lesson: a fresh search is made and its sources are used
  const {p,errs}=await setup(b,{mcpFail:true});await p.waitForTimeout(600);const m0=await mcpN(p);
  await p.evaluate(()=>{window.__srcOk=true});await p.click('[data-act="genLesson"]');await p.waitForFunction(()=>!!cur().u?.lesson,null,{timeout:20000});
  const n=await p.evaluate(()=>cur().u.lesson.notes);ok((await mcpN(p))-m0===2&&n.length===0,'failed background search is tried again at Write lesson (calls '+((await mcpN(p))-m0)+', notes '+n.length+')');ok(!errs.length,'no page errors '+errs.join(';'));await p.close()}
{ // 7. Save usage on: no background search; the search runs at Write lesson
  const {p,errs}=await setup(b);await p.evaluate(()=>{S.settings.saver=true;save();render()});const m0=await mcpN(p);await p.waitForTimeout(800);
  ok((await mcpN(p))-m0===0,'save usage: no background search');await p.click('[data-act="genLesson"]');await p.waitForFunction(()=>!!cur().u?.lesson,null,{timeout:20000});
  ok((await mcpN(p))-m0===2,'save usage: search runs at Write lesson');ok(!errs.length,'no page errors '+errs.join(';'));await p.close()}
await b.close();console.log(fails?`${fails} FAILED`:'ALL PASSED');process.exit(fails?1:0)})();
