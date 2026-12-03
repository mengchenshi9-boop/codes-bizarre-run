import fs from "fs";
const read=(p)=>fs.readFileSync(p,"utf8"), write=(p,s)=>fs.writeFileSync(p,s);
const walk=(o,f)=>{for(const k in o){const v=o[k];if(typeof v==="string")o[k]=f(v);else if(v&&typeof v==="object")walk(v,f);}};

// ---------- A. home.json: flip six rows to Expired per the table's own rule + counts + copy ----------
{
const h=JSON.parse(read("content/home.json"));
const sec=h.sections.find(s=>s.id==="working-codes");
let tbl=null;
const findRows=(o)=>{if(tbl)return;if(Array.isArray(o)){if(o.length&&o[0]&&Array.isArray(o[0].cells)){tbl=o;return;}for(const x of o)findRows(x);}else if(o&&typeof o==="object"){for(const k in o)findRows(o[k]);}};
findRows(sec);
if(!tbl) throw new Error("NO ROWS in working-codes: keys="+JSON.stringify(Object.keys(sec)));
const flip={"RELEASE":"2026-11-16","SHUTDOWNSORRY2":"2026-11-22","SHUTDOWNSORRY":"2026-11-22","SUPPLYPACKAGE":"2026-11-16","D4C":"2026-11-16","150KLIKES":"2026-11-16"};
const wiki="https://a-bizarre-run.wiki/codes/";
const thg="[Try Hard Guides, Nov 27 still lists it](https://tryhardguides.com/a-bizarre-run-codes/)";
let flipped=[];
for(const r of tbl){
  const code=r.cells[0];
  if(!flip[code]) continue;
  const exp=(code==="SHUTDOWNSORRY"||code==="SHUTDOWNSORRY2")
    ? "[Pro Game Guides marked it inactive Nov 21 and Pocket Tactics dropped it Nov 22 (the wiki's Nov 21 check)]("+wiki+")"
    : "[Expired Nov 16 — Destructoid, Pro Game Guides and Pocket Tactics (the wiki's Nov 21 check)]("+wiki+")";
  r.cells[2]="expired";
  r.cells[3]=exp+" · "+thg;
  r.status="expired"; r.observedAt=flip[code]; r.sourceUrl=wiki;
  flipped.push(code);
}
const t10=tbl.find(r=>r.cells[0]==="10MINDELAY");
t10.cells[3]="[Try Hard Guides](https://tryhardguides.com/a-bizarre-run-codes/) · [Wiki, Nov 21: 2,000 Cash](https://a-bizarre-run.wiki/codes/)";
h.heroText=h.heroText.replace("15 working, 1 expired, 1 unconfirmed right now.","9 working, 7 expired, 1 unconfirmed right now.");
h.ctas[0].label="Copy all 9 working codes";
const conf=h.sections.find(s=>s.id==="when-sources-disagree");
if(!conf) throw new Error("NO CONFLICT SECTION");
conf.body="Every row carries its own dated claims instead of hiding them. The Nov 27 check settles all eight rows the two big lists disagree on. 300KLIKES and WIRED keep Working: the newest full list (Try Hard Guides, Nov 27) names them, and their only contrary claim is Pocket Tactics' lone Nov 22 retirement. RELEASE, SHUTDOWNSORRY2, SHUTDOWNSORRY, SUPPLYPACKAGE, D4C and 150KLIKES are marked Expired: Destructoid, Pro Game Guides and Pocket Tactics had already marked the RELEASE-family rows dead on Nov 16, Pocket Tactics' Nov 22 rewrite dropped the two SHUTDOWNSORRY codes as well, and one stale list carrying a code does not outvote dated expiry marks. Each of the eight rows still links both pages so you can judge it yourself.";
const thgItem=(conf.items||[]).find(i=>(i.title||"").includes("Try Hard Guides"));
if(thgItem) thgItem.body="Lists 15 codes as working, including six rows that three dated sources had already marked expired by Nov 16.";
const nine="Nine right now: 100KINTERESTED, 350KLIKES, QOLUPD, 10MINDELAY, 200KLIKES, 250KLIKES, SCARYMONSTERS, 300KLIKES and WIRED.";
let faqHits=0;
walk(h,(s)=>{ if(/Fifteen right now:[^.]+\./.test(s)){faqHits++; return s.replace(/Fifteen right now:[^.]+\./, nine);} return s; });
write("content/home.json", JSON.stringify(h,null,2)+"\n");
JSON.parse(read("content/home.json"));
const counts={working:0,expired:0,unconfirmed:0}; for(const r of tbl) counts[r.status]++;
console.log("HOME flipped:",flipped.join(","),"| counts:",JSON.stringify(counts),"| faqHits:",faqHits);
console.log("HOME leftover 15-refs:", (JSON.stringify(h).match(/15 working|Fifteen right now/g)||[]).length);
}

// ---------- B. updates.json: the-log item 1 settlement ----------
{
const u=JSON.parse(read("content/updates.json"));
let hit=null;
const findIn=(o)=>{if(hit)return;if(Array.isArray(o)){for(const x of o)findIn(x);}else if(o&&typeof o==="object"){for(const k in o){const v=o[k];if(k==="body"&&typeof v==="string"&&v.includes("The same rule settles")){hit=o;return;}findIn(v);}}};
findIn(u);
const NEWBODY="The same check settles all eight disputed rows. 300KLIKES and WIRED come back as Working: the newest full list names them, and their only contrary claim is Pocket Tactics' lone Nov 22 retirement. The other six \u2014 RELEASE, SHUTDOWNSORRY2, SHUTDOWNSORRY, SUPPLYPACKAGE, D4C and 150KLIKES \u2014 stay Expired: Destructoid, Pro Game Guides and Pocket Tactics had already marked the RELEASE-family rows dead on Nov 16 (the wiki's Nov 21 check records all three marks), Pocket Tactics' Nov 22 rewrite dropped the two SHUTDOWNSORRY codes as well, and one stale list carrying a code does not outvote dated expiry marks. Each disputed row links both claims. Statuses this check: 9 working, 7 expired, 1 unconfirmed.";
if(hit){const b=hit.body;const i=b.indexOf("The same rule settles");const j=b.indexOf("[tryhardguides.com]");
  hit.body = j>i ? b.slice(0,i)+NEWBODY+" "+b.slice(j) : b.slice(0,i)+NEWBODY;
  write("content/updates.json", JSON.stringify(u,null,2)+"\n");
  console.log("UPDATES ok, body len:",hit.body.length);
} else console.log("UPDATES MISS — head:", read("content/updates.json").slice(0,300));
}

// ---------- C. items.json: revert my wrong Three→Five, print bodies for the sentence pass ----------
{
const it=JSON.parse(read("content/items.json"));
it.heroText=it.heroText.replace("Three items","Five items");
for(const s of it.sections) if(s.title==="The three items") s.title="The five items";
write("content/items.json", JSON.stringify(it,null,2)+"\n");
console.log("ITEMS hero:",it.heroText.slice(0,26));
const bodies=it.sections.flatMap(s=>(s.items||[]).map(x=>x.title+" :: "+x.body));
console.log("ITEMS bodies:\n"+bodies.join("\n---\n").slice(0,2000));
}

// ---------- D. CodeBoard.tsx: copy-state machine (failed/rowFailed + timed reset + error hooks) ----------
{
let s=read("components/native/CodeBoard.tsx"); const miss=[];
const rep=(o,n,label)=>{ if(!s.includes(o)){const i=s.indexOf(label);miss.push(label+" REGION: "+JSON.stringify(i<0?"?":s.slice(Math.max(0,i-60), i+240)).slice(0,320)); return false;} s=s.replace(o,n); return true; };
rep('type CopyState = { kind: "all"; n: number } | { kind: "shown"; n: number } | { kind: "nothing" } | null',
    'type CopyState = { kind: "all"; n: number } | { kind: "shown"; n: number } | { kind: "nothing" } | { kind: "failed" } | { kind: "rowFailed" } | null',"type CopyState");
rep('const [copyState, setCopyState] = useState<CopyState>(null);',
    'const [copyState, setCopyState] = useState<CopyState>(null);\n  // Every terminal copy state returns to idle on its own; a sticky message mislabels later states (B1/B2/B12/B19).\n  const scheduleCopyStateReset = useCallback(() => {\n    timersRef.current.push(window.setTimeout(() => setCopyState(null), 2600));\n  }, []);',"useState<CopyState>");
rep('    if (copyCodes.length === 0) {\n      setCopyState({ kind: "nothing" });\n      return;\n    }',
    '    if (copyCodes.length === 0) {\n      setCopyState({ kind: "nothing" });\n      scheduleCopyStateReset();\n      return;\n    }',"copyCodes.length === 0");
rep('    if (!ok) {\n      setManualCopy(copyCodes[0]);\n      return;\n    }',
    '    if (!ok) {\n      setCopyState({ kind: "failed" });\n      setManualCopy(copyCodes[0]);\n      scheduleCopyStateReset();\n      return;\n    }',"setManualCopy(copyCodes[0])");
{
  const i=s.indexOf('copyCodes.join("\\n")');
  if(i<0) miss.push("JOINMISS");
  else { const j=s.indexOf("setManualCopy(null);", i); if(j<0) miss.push("SUCCESS-SETMISS"); else s=s.slice(0,j)+"setManualCopy(null);\n    scheduleCopyStateReset();"+s.slice(j+20); }
}
rep('setManualCopy(code);','setCopyState({ kind: "rowFailed" });\n        setManualCopy(code);\n        scheduleCopyStateReset();',"setManualCopy(code)");
rep('data-state={copyState?.kind === "nothing" ? "error" : "success"}',
    'data-state={copyState && (copyState.kind === "nothing" || copyState.kind === "failed" || copyState.kind === "rowFailed") ? "error" : copyState ? "success" : "idle"}','data-state={');
rep('data-copied={copyState && copyState.kind !== "nothing" ? "true" : undefined}',
    'data-copied={copyState && (copyState.kind === "all" || copyState.kind === "shown") ? "true" : undefined}\n            data-copy-error={copyState && (copyState.kind === "nothing" || copyState.kind === "failed" || copyState.kind === "rowFailed") ? "true" : undefined}',"data-copied={");
rep('tool-output${copyState?.kind === "nothing" ? " tool-output--error" : ""}',
    'tool-output${copyState && (copyState.kind === "nothing" || copyState.kind === "failed" || copyState.kind === "rowFailed") ? " tool-output--error" : ""}',"tool-output${");
rep('copyState?.kind === "nothing" ? ui.copyNothing : copyState ?',
    'copyState?.kind === "nothing" ? ui.copyNothing : copyState && (copyState.kind === "failed" || copyState.kind === "rowFailed") ? ui.copyFailedHint : copyState ?','ui.copyNothing');
write("components/native/CodeBoard.tsx", s);
console.log("CODEBOARD misses:", miss.length ? "\n"+miss.join("\n") : "none");
console.log("CODEBOARD schedule refs:", (s.match(/scheduleCopyStateReset\(\)/g)||[]).length);
}

// ---------- E. recipe-styles.ts: closing grid override + hover ring + state colors ----------
{
let s=read("components/native/recipe-styles.ts"); const miss=[];
const rep=(o,n,label)=>{ if(!s.includes(o)){const i=s.indexOf(label);miss.push(label+" REGION: "+JSON.stringify(i<0?"?":s.slice(Math.max(0,i-60), i+240)).slice(0,300)); return false;} s=s.split(o).join(n); return true; };
rep(".closing-inner{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:24px;align-items:center}.closing-inner .btn-primary{justify-self:start}",
    ".section .closing-inner{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:24px;align-items:center}.section .closing-inner .btn-primary{justify-self:start}","closing-inner{display:grid");
rep(".btn-primary:hover{background:#D99C14}",
    ".btn-primary:hover{background:#D99C14;box-shadow:0 0 0 3px rgba(217,156,20,.45)}","btn-primary:hover");
{
  const i=s.indexOf(".tool-output--error{color:var(--expired)}");
  if(i<0) miss.push("TOOL-OUT MISS");
  else{
    const add='.btn-primary[data-copied=true]{background:var(--working);color:#0B211A}.btn-primary[data-copy-error=true]{background:var(--expired);color:#142823;box-shadow:0 0 0 2px rgba(238,147,132,.55)}';
    s=s.slice(0,i)+'.tool-output--error{color:var(--expired);font-weight:600}'+add+s.slice(i+42);
  }
}
write("components/native/recipe-styles.ts", s);
console.log("STYLES misses:", miss.length ? "\n"+miss.join("\n") : "none");
}

// ---------- F. cross-checks + redeem image context ----------
console.log("site-config status-embed check:", (read("lib/site-config.json").match(/"status": "(working|expired)"/g)||[]).length);
const other=["discord","about","why-codes-not-working","contact","redeem"].map(p=>"content/"+p+".json").map(p=>p+":"+(read(p).match(/15 working|Fifteen right now|all eight as working|marked Working/g)||[]).length).join(" ");
console.log("cross-page stale refs:", other);
const img=(JSON.parse(read("content/home.json")).sections.flatMap(s=>s.image?[s.image]:[])[0])||null;
console.log("IMG SHAPE:", JSON.stringify(img).slice(0,260));
const rd=JSON.parse(read("content/redeem.json"));
const steps=rd.sections.flatMap(s=>s.steps? s.steps.map(st=>st.title) : []);
console.log("REDEEM steps:", JSON.stringify(steps));
