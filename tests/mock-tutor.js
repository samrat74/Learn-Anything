/* A fake tutor for tests. It stands in for window.claude, records every request and gives back sample replies.
   It never calls a real AI. Load it before the page (Playwright addInitScript). */
(()=>{
const KINDS=[[/You plan one lesson before it is written/,'plan'],[/Write the lesson for unit/,'lesson'],[/Write a check for the unit/,'check'],[/point by point/,'mark'],[/checking quiz questions/,'scope'],[/went beyond what the lesson taught/,'fix'],[/drawing one teaching diagram/,'diagram'],[/strict reviewer of teaching/,'figreview'],[/You check a draft plan/,'plancheck'],[/You check the answer keys/,'keycheck'],[/planner is now stricter/,'unitcheck'],[/During a lesson the learner answered these questions/,'asks'],[/Check the order of this course/,'order'],[/explain the main idea in their own words/,'explain'],[/even after a hint/,'reteach'],[/Set one homework task/,'hw'],[/connection dropped/,'finish'],[/Plan a course on:/,'outline'],[/TOPIC:/,'topics']];
const kindOf=t=>typeof t!=='string'?'chat':(KINDS.find(([r])=>r.test(t))||[0,'other'])[1];
const mcq=(q,a='2')=>`Q: ${q}\nOPT: First option\nOPT: Second option\nOPT: Third option\nOPT: Fourth option\nANS: ${a}\nWHY: The second option is right because of the rule.`;
const units=n=>Array.from({length:n},(_,i)=>`UNIT: Test unit ${i+1}\nGOAL: Explain idea ${i+1} clearly.\nMETHOD: explain\nMINUTES: 8\nNEEDS: ${i?i:'none'}\nLEVEL: ${i+1}\nWHY: The goal needs it.\nSTATUS: new`).join('\n\n');
const lesson=`Q: A warm-up guess?\nOPT: Yes\nOPT: No\nOPT: Maybe\nANS: 1\nWHY: Because yes.

SECTION: First idea

A plain paragraph that teaches the first idea with an example. It has a second sentence.

KEY: Term one = the meaning of term one.

ASK: Why does the first idea work?

ANSWER: Because of the rule, as shown.

DIAGRAM: A labelled box shows the idea = draw a box labelled A with an arrow to B

${mcq('Section check one')}

${mcq('Section check two')}

${mcq('Section check three')}

SECTION: Second idea

Another paragraph about the second idea. It builds on the first.

TRAP: Bigger is always better = size alone does not decide it.

ASK: By hand: sketch the second idea.

ANSWER: A sketch with two labels.

EXAMPLE: Work out 2 + 3.

STEP: Add the numbers.

WHY: Addition combines them.

NUMBER: What is 4 + 4? = 8

WHY: Four plus four is eight.

ASK: Explain the link between the ideas.

ANSWER: The second uses the first.

${mcq('Section check four')}

${mcq('Section check five')}

${mcq('Section check six')}

RECAP: One.

RECAP: Two.

RECAP: Three.

EXPLAIN: Explain the main idea to a friend.`;
const svg=`<!-- plan: box and arrow --><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 200"><rect x="20" y="60" width="120" height="80" fill="none" stroke="#000"/><text x="80" y="105" text-anchor="middle">A</text><line x1="140" y1="100" x2="260" y2="100" stroke="#000"/><text x="320" y="105" text-anchor="middle">B</text></svg>`;
const REPLY={
  outline:()=>`NORM: Basic arithmetic\nNORM: Reading graphs\n\nCOURSE: Test course\nABOUT: You will be able to explain the test topic.\nUNITS: 3\n\n${units(3)}`,
  plancheck:p=>{const n=(p.match(/^\d+\./gm)||[1,2,3]).length||3;return Array.from({length:3},(_,i)=>`CHECK: ${i+1}\nSTATUS: new\nWHY: Not shown yet.`).join('\n\n')},
  plan:()=>`NEEDS: adding numbers = known\nSECTION: First idea = teaches the first idea\nSECTION: Second idea = builds on it`,
  lesson:()=>lesson, finish:()=>`RECAP: Extra.`,
  diagram:()=>svg, figreview:()=>`SCORE: 9`,
  check:()=>[1,2,3,4].map(i=>`${mcq('Check question '+i)}\nHINT: Think again.\nFROM: First idea`).join('\n\n')+`\n\nQ: Explain the first idea.\nHINT: Use the rule.\nMODEL: It works because of the rule.\nPOINTS: names the rule; gives an example\nFROM: First idea`,
  scope:()=>[1,2,3,4,5].map(i=>`VERDICT: ${i} = IN`).join('\n'),
  keycheck:p=>{const n=(p.match(/^\d+[.)]/gm)||[]).length||8;return Array.from({length:n},(_,i)=>`CHECK: ${i+1}\nWORK: worked it out\nANS: B`).join('\n\n')},
  mark:()=>`WORK: my own answer\nPOINT: 1 = yes\nPOINT: 2 = yes\nFEEDBACK: Good answer, with the rule and an example.`,
  asks:p=>{const n=(p.match(/^\d+[.)]/gm)||[1,2,3]).length;return Array.from({length:Math.max(n,3)},(_,i)=>`MARK: ${i+1}\nFEEDBACK: Right, and well explained.`).join('\n')},
  topics:()=>`TOPIC: Test topic = because it is a test`,
  other:()=>`REPLY: OK.`,chat:()=>`WORK: think\nREPLY: Here is a short answer.`,
};
const log=window.__tutorLog=[];
window.__tutorDelay=window.__tutorDelay??0;window.__mcpDelay=window.__mcpDelay??0;
async function sample(input,o={}){const text=typeof input==='string'?input:JSON.stringify(input),k=kindOf(text);
  const rec={k,model:o.model,effort:o.effort||'',chars:text.length,images:(o.images||[]).length,imgKB:Math.round((o.images||[]).reduce((a,b)=>a+(b?.size||0),0)/1024),t:Date.now()};log.push(rec);
  if(o.signal?.aborted)throw {code:'cancelled'};
  if(window.__failKind===k){rec.failed='rate_limited';throw {code:'rate_limited',message:'limit'}}
  const out=(REPLY[k]||REPLY.other)(text);rec.out=out.length;
  if(window.__tutorDelay)await new Promise(r=>setTimeout(r,window.__tutorDelay));
  try{o.onText?.({text:out})}catch{}
  return {text:out,usage:{in:Math.round(text.length/4),out:Math.round(out.length/4)},modelApplied:o.model}}
sample.limits=async()=>({images:{maxCount:2,mediaTypes:['image/png','image/jpeg','image/webp','image/gif']}});
const mcpLog=window.__mcpLog=[];
const mcp={callTool:async(server,tool,input)=>{mcpLog.push({server,tool,t:Date.now()});if(window.__mcpDelay)await new Promise(r=>setTimeout(r,window.__mcpDelay));return {content:[{type:'text',text:JSON.stringify({results:[]})}]}}};
window.claude={use:async n=>n==='sample'?sample:n==='mcp'?mcp:null};
})();
