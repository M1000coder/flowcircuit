// Dependency-free checks for FlowCircuit. Run: node tests/test.mjs
import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let failures = 0;
const check = (name, ok) => { console.log((ok ? "ok   " : "FAIL ") + name); if (!ok) failures++; };

for (const f of ["index.html", "README.md", "LICENSE", "docs/PARITY_AND_LIMITS.md", "assets/logo.svg"])
  check("exists: " + f, existsSync(join(root, f)));

const html = readFileSync(join(root, "index.html"), "utf8");
const readme = readFileSync(join(root, "README.md"), "utf8");
const parity = readFileSync(join(root, "docs/PARITY_AND_LIMITS.md"), "utf8");
const license = readFileSync(join(root, "LICENSE"), "utf8");
const logo = readFileSync(join(root, "assets/logo.svg"), "utf8");

check("doctype + lang", /^<!doctype html>/i.test(html) && html.includes('lang="en"'));
check("responsive viewport", html.includes('name="viewport"'));
check("skip link for accessibility", html.includes('class="skip"'));
check("aria-live regions present", (html.match(/aria-live/g) || []).length >= 2);
check("keyboard shortcuts wired", html.includes("addEventListener(\"keydown\""));
check("import/export present", html.includes("Export") && html.includes("Import") && html.includes("application/json"));
check("no external resources (local-first)", !/(src|href)="https?:\/\//.test(html));
check("no eval()", !/\beval\s*\(/.test(html));
for (const needle of [
  'localStorage',
  'Run simulation',
  'Connect from selected',
  'Global variables',
  'topological',
  'fail'
]) check("feature present: " + needle, html.includes(needle));

const script = html.match(/<script>([\s\S]*?)<\/script>/)?.[1] ?? "";
check("inline script found", script.length > 1000);
try { new vm.Script(script); check("inline script parses", true); }
catch (e) { check("inline script parses (" + e.message + ")", false); }

check("README is a real guide", readme.length > 2500 && readme.includes("Quick start") && readme.includes("Keyboard shortcuts"));
check("parity doc is honest about backend", parity.includes("Honest limits") && parity.toLowerCase().includes("backend"));
check("MIT licence", license.includes("MIT License") && license.includes("Permission is hereby granted"));
check("logo is original inline SVG", logo.includes("<svg") && logo.includes("FlowCircuit"));
check("no personal data markers", !/(@gmail\.com|@icloud\.com)/i.test(html + readme));


check("hero artwork in README", readme.includes("assets/hero.png"));
check("whats-new v2 documented", readme.includes("What's new in v2"));
for (const [f,w,h] of [["assets/hero.png",1600,900],["assets/social-preview.png",1280,640],["assets/logo.png",512,512]]) {
  const buf = readFileSync(join(root, f));
  const isPng = buf.length > 24 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  check("valid PNG: " + f, isPng);
  check("dimensions " + w + "x" + h + ": " + f, isPng && buf.readUInt32BE(16) === w && buf.readUInt32BE(20) === h);
}
check("v2 feature present: Validate workflow", html.includes("Validate workflow"));
check("v2 feature present: health score", html.includes("health score"));
check("v2 feature present: Undo", html.includes("Undo"));
check("v2 feature present: branch", html.includes("branch"));
check("v2 feature present: Pinned test payload", html.includes("Pinned test payload"));
check("v2 feature present: Mermaid", html.includes("Mermaid"));
check("v2 feature present: nextCronRuns", html.includes("nextCronRuns"));
check("v2 feature present: validateWorkflow", html.includes("validateWorkflow"));

// --- v2 pure-core unit tests (extracted, no DOM) ---
const core = html.match(/\/\*PRO-CORE-START\*\/([\s\S]*?)\/\*PRO-CORE-END\*\//)?.[1] ?? "";
check("pro core extracted", core.length > 500);
const ctx = {}; vm.createContext(ctx); vm.runInContext(core, ctx);
const wf = {nodes:[{id:"a",type:"Trigger",label:"Start",config:""},{id:"b",type:"Condition",label:"Ok?",config:"{{missing}}"},
  {id:"c",type:"Notify",label:"Ping",config:"api_key=abc"}],links:[["a","b"],["b","a"]]};
const report = ctx.validateWorkflow(wf, {});
check("validator catches cycle", report.issues.some(i=>/Cycle/.test(i.msg)));
check("validator catches unknown variable", report.issues.some(i=>/Unknown variable/.test(i.msg)));
check("validator catches secret-looking config", report.issues.some(i=>/secret/.test(i.msg)));
check("health score penalises errors", report.score < 60);
const clean = ctx.validateWorkflow({nodes:[{id:"a",type:"Trigger",label:"S",config:""},{id:"b",type:"Notify",label:"N",config:"hi {{name}}"}],links:[["a","b"]]}, {name:"x"});
check("clean workflow scores 100", clean.score === 100 && clean.issues.length === 0);
const cron = ctx.nextCronRuns("0 8 * * 1-5", new Date("2026-12-19T09:00:00"), 3);
check("cron preview returns runs", Array.isArray(cron.runs) && cron.runs.length === 3);
check("cron rejects garbage", !!ctx.nextCronRuns("banana", new Date(), 1).error);
check("cron step syntax", ctx.nextCronRuns("*/15 * * * *", new Date("2026-12-19T09:02:00"), 1).runs[0].getMinutes() === 15);
const mm = ctx.toMermaid({nodes:[{id:"a",type:"Trigger",label:"S"},{id:"b",type:"Notify",label:"N"}],links:[["a","b","true"]]});
check("mermaid export has labelled edge", mm.includes("flowchart LR") && mm.includes("|true|"));


// --- v3 execution-engine unit tests ---
check("whats-new v3 documented", readme.includes("What's new in v3"));
for (const needle of ["Execution engine","runWithData","executeWorkflow","batchExecute","evalExpr","sanitizeFlowState","netPill"])
  check("v3 feature present: " + needle, html.includes(needle));
const core3 = html.match(/\/\*V3-CORE-START\*\/([\s\S]*?)\/\*V3-CORE-END\*\//)?.[1] ?? "";
check("v3 core extracted", core3.length > 2000);
const ctx3 = {}; vm.createContext(ctx3); vm.runInContext(core3, ctx3);
check("expr arithmetic + precedence", ctx3.evalExpr("2 + 3 * 4", {}) === 14);
check("expr string + contains", ctx3.evalExpr('lower(email) contains "@"', {payload:{email:"ADA@EXAMPLE.COM"}}) === true);
check("expr paths + vars", ctx3.evalExpr("payload.customer.plan == vars.plan", {payload:{customer:{plan:"pro"}},vars:{plan:"pro"}}) === true);
check("expr default + division by zero is null", ctx3.evalExpr("default(missing, 7)", {}) === 7 && ctx3.evalExpr("1/0", {}) === null);
let exprThrew=false; try{ctx3.evalExpr("evil()",{})}catch{exprThrew=true}
check("expr rejects unknown functions (no eval)", exprThrew);
const tr = ctx3.applyTransform("email = lower(email)\ntotal = price * qty", {email:"A@B.COM",price:10,qty:3}, {});
check("transform assigns fields", tr.data.email==="a@b.com" && tr.data.total===30);
const flow = {nodes:[
  {id:"t",type:"Trigger",label:"Start",config:""},
  {id:"c",type:"Condition",label:"Big?",config:"amount > 100"},
  {id:"y",type:"Notify",label:"Big order",config:"channel=#sales"},
  {id:"n",type:"Send Email",label:"Small order",config:"to={{email}}"},
  {id:"j",type:"Database",label:"Save",config:"table=orders"}],
  links:[["t","c"],["c","y","true"],["c","n","false"],["y","j"],["n","j"]]};
const big = ctx3.executeWorkflow(flow,{amount:250,email:"a@b.com"},{});
check("branch true prunes false node", big.status==="success" &&
  big.steps.find(s=>s.id==="y").status==="success" && big.steps.find(s=>s.id==="n").status==="skipped" &&
  big.steps.find(s=>s.id==="j").status==="success");
const small = ctx3.executeWorkflow(flow,{amount:5,email:"a@b.com"},{});
check("branch false prunes true node, join still runs", small.steps.find(s=>s.id==="n").status==="success" &&
  small.steps.find(s=>s.id==="y").status==="skipped" && small.steps.find(s=>s.id==="j").status==="success");
check("actions recorded locally", big.actions.length===2 && big.actions.every(a=>a.simulated));
const flaky = {nodes:[{id:"t",type:"Trigger",label:"S",config:""},
  {id:"f",type:"HTTP Request",label:"Fetch",config:"GET https://example.invalid/x failTimes=1",retries:2}],
  links:[["t","f"]]};
const flakyRun = ctx3.executeWorkflow(flaky,{},{});
check("failTimes recovers within retries", flakyRun.status==="success" && flakyRun.steps[1].attempts===2);
const cyc = ctx3.executeWorkflow({nodes:[{id:"a",type:"Transform",label:"A",config:"x = 1"},
  {id:"b",type:"Transform",label:"B",config:"y = 2"}],links:[["a","b"],["b","a"]]},{},{});
check("cycle nodes never execute", cyc.status==="failed" && cyc.cycle.length===2);
const batch = ctx3.batchExecute(flow,[{amount:1,email:"a@b.c"},{amount:999,email:"a@b.c"}],{});
check("batch aggregates", batch.total===2 && batch.succeeded===2);
check("csv report", ctx3.runReportCsv(big).split("\n").length===6);
let uidN=0; const cleanState = ctx3.sanitizeFlowState({workflows:[{id:'x"><script>',name:"W",
  nodes:[{id:"a",type:"Trigger",label:"S",x:99999},{id:"a",type:"Notify",label:"N"}],
  links:[["a","a"],["a","missing"]]}],vars:{ok:"v","bad-key!":"w"},runs:"nope"},()=>"u"+(++uidN));
check("import sanitizer dedupes ids, clamps, drops bad links",
  cleanState.workflows[0].nodes[0].x===920 && cleanState.workflows[0].links.length===0 &&
  cleanState.workflows[0].nodes[0].id!==cleanState.workflows[0].nodes[1].id && !/[<"]/.test(cleanState.workflows[0].id));
check("cron DOM/DOW either-match semantics",
  ctx.nextCronRuns("0 0 1 * 1", new Date("2026-12-19T00:00:00"), 1).runs[0].getDay()===1);
check("validator no-workflow shape", ctx.validateWorkflow(null,{}).score===0);

check("no secret-shaped strings", !/(sk_live_|ghp_[A-Za-z0-9]{20,}|AKIA[A-Z0-9]{16}|-----BEGIN)/.test(html + readme + parity));

console.log(failures ? `\n${failures} check(s) failed` : "\nAll checks passed");
process.exit(failures ? 1 : 0);
