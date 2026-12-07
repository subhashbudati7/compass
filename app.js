/* ---------- basics ---------- */
const CFG = window.COMPASS_CONFIG || {};
const DEMO = !(CFG.supabaseUrl && CFG.supabaseAnonKey);
const NAME = CFG.name || "there";
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pad = (n) => String(n).padStart(2, "0");
const iso = (d) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
const parse = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const today = () => iso(new Date());
const num = (v) => (v === null || v === undefined || v === "" || isNaN(Number(v)) ? null : Number(v));
const r2 = (v) => Math.round(v * 100) / 100;
const fmtL = (v) => String(r2(v));
const money = (v) => (v < 0 ? "-$" : "$") + Math.abs(Math.round(v)).toLocaleString("en-US");
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const short = (s) => { const d = parse(s); return MON[d.getMonth()] + " " + d.getDate(); };
function toast(msg) { const t = $("#toast"); t.textContent = msg; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => (t.hidden = true), 2600); }

/* ---------- your plans (from your chats) ---------- */
const PLAN_START = "2026-12-01";
const START_KG = 130, GOAL_KG = 75, MILES = [120, 110, 95, 75];
const STEP_GOAL = 4000;
const SUPPS = [
  { k: "d3", n: "Vitamin D3", s: "1000 IU · Nature Made" },
  { k: "b12", n: "Vitamin B12", s: "1000 mcg · Nature Made" },
  { k: "omega3", n: "Omega-3, algae", s: "Sports Research · vegan" },
  { k: "creatine", n: "Creatine", s: "In the Birdman scoop" },
  { k: "electrolytes", n: "Electrolytes", s: "Optional · sweaty days", opt: true },
];
const CORE = SUPPS.filter((s) => !s.opt).map((s) => s.k);
const SKIN_AM = [["Rinse with lukewarm water"], ["Vitamin C 12% (The Ordinary)", 4], ["Niacinamide 10%, every other day", 3], ["COSRX Snail Mucin"], ["CeraVe PM lotion, on damp skin"], ["Reginald Men SPF 50+, face and neck", 0, "must"]];
const SKIN_PM = [["CeraVe Hydrating Cleanser"], ["Salicylic Acid 2%, 1 to 2 nights a week", 5], ["Adapalene 0.1% (to buy), 2 nights a week", 6], ["COSRX Snail Mucin"], ["CeraVe PM lotion"]];
const WORKOUTS = ["Upper A", "Lower A", "Upper B", "Lower B", "Cardio + core", "Trail ride", "Walk / rest"];
const CATS = ["Groceries", "Eating out", "Utilities", "Subscriptions", "Shopping", "Transport", "Health", "Family", "Debt payment", "Other"];
const ROADMAP = [
  { n: 1, t: "Python on your own", d: "Dec 1 - 7", s: "2026-12-01", ship: "Expense tracker CLI that saves to JSON, with pytest tests", k: [["L", "Functions, lists, dicts, loops (no AI writing code)"], ["B", "Add / list / delete expenses, save to JSON file"], ["B", "Write 5 pytest tests"], ["S", "Push to GitHub with README"], ["I", "LeetCode: 3 easy (arrays, hash map)"], ["I", "5-min recording explaining the code"]] },
  { n: 2, t: "FastAPI service", d: "Dec 8 - 14", s: "2026-12-08", ship: "FastAPI service wrapping a public API, two endpoints and tests", k: [["L", "HTTP basics, Pydantic models, async def"], ["B", "Pick a free public API (e.g. an F1 data API) and wrap 2 endpoints"], ["B", "Tests with TestClient, run with uvicorn"], ["S", "README with curl examples, push"], ["I", "LeetCode: 3 easy (two pointers, strings)"], ["I", "5-min recording"]] },
  { n: 3, t: "First LLM calls", d: "Dec 15 - 21", s: "2026-12-15", ship: "Streaming chatbot that shows token count and cost for every reply", k: [["L", "Claude API: messages, system prompt, temperature, streaming"], ["B", "Set a spend limit on API credits"], ["B", "Stream replies, print input/output tokens and dollar cost"], ["S", "README with a cost table from 10 real chats"], ["I", "LeetCode: 3 easy (stack, sliding window)"], ["I", "5-min recording"]] },
  { n: 0, t: "Holiday buffer", d: "Dec 22 - 28", s: "2026-12-22", ship: "Catch up on any unfinished ship", k: [["B", "Finish anything rolled over from weeks 1 to 3"], ["L", "Watch Karpathy's 1-hr Intro to Large Language Models"], ["L", "Re-read your 3 READMEs; fix anything you can't explain"]] },
  { n: 4, t: "Structured output", d: "Dec 29 - Jan 4", s: "2026-12-29", ship: "Resume or invoice to JSON extractor, validated and tested on 20 files", k: [["L", "JSON schemas, tool use, Pydantic validation"], ["B", "Extract fields into a Pydantic model, retry on invalid output"], ["B", "Hand-label 20 files, score accuracy per field"], ["S", "README with the accuracy table"], ["I", "LeetCode: 3 (binary search, linked list)"], ["I", "5-min recording"]] },
  { n: 5, t: "RAG v1", d: "Jan 5 - 11", s: "2027-01-05", ship: "Chat-with-your-notes app that answers with citations", k: [["L", "Chunking, embeddings, cosine similarity"], ["B", "Load notes, chunk, embed, store in Chroma or pgvector"], ["B", "Retrieve top-k and cite the chunk each answer used"], ["S", "README with 5 example Q&As"], ["I", "LeetCode: 3 (trees)"], ["I", "5-min recording"]] },
  { n: 6, t: "RAG v2: better retrieval", d: "Jan 12 - 18", s: "2027-01-12", ship: "Hybrid search plus reranking, with before / after scores on 30 questions", k: [["L", "BM25, hybrid search, rerankers, recall@k"], ["B", "Write 30 questions with known source chunks"], ["B", "Add BM25 + reranker, measure recall@5 before and after"], ["S", "README with the comparison"], ["I", "LLM system design #1: RAG over company docs"], ["I", "LeetCode: 3 (trees, heaps)"]] },
  { n: 7, t: "Evals and tracing", d: "Jan 19 - 25", s: "2027-01-19", ship: "Eval harness and tracing for your RAG app, run on every change", k: [["L", "LLM-as-judge with a rubric, golden sets, tracing"], ["B", "Eval script on the 30 questions, runs in GitHub Actions"], ["B", "Log every request: prompt, chunks, tokens, latency"], ["B", "Read production-rag-evals line by line; keep, rewrite or archive it"], ["I", "LeetCode: 3 (graphs, BFS/DFS)"], ["I", "5-min recording"]] },
  { n: 8, t: "Agents by hand", d: "Jan 26 - Feb 1", s: "2027-01-26", ship: "Research agent with search and calculator tools, a step limit and full traces", k: [["L", "Tool calling loop, stop conditions, failure modes"], ["B", "Write the agent loop yourself, no framework"], ["B", "Step limit, saved traces of 5 runs"], ["S", "README with one annotated trace"], ["I", "LeetCode: 3 (graphs, backtracking)"], ["I", "5-min recording"]] },
  { n: 9, t: "MCP", d: "Feb 2 - 8", s: "2027-02-02", ship: "MCP server for a real API, used by an agent that asks before it acts", k: [["L", "MCP spec basics: tools, resources, transports"], ["B", "Build the server, connect your week 8 agent"], ["B", "Add a confirm step before any write action"], ["B", "Read opspilot line by line; keep, rewrite or archive it"], ["I", "LLM system design #2: support agent with guardrails"], ["I", "LeetCode: 3 medium (DP intro)"]] },
  { n: 10, t: "Ship it to the internet", d: "Feb 9 - 15", s: "2027-02-09", ship: "Dockerised RAG app at a public URL with a cost and latency log", k: [["L", "Dockerfile, env secrets, a free/cheap host"], ["B", "Containerise the RAG app and deploy"], ["B", "Log cost and p50/p95 latency per request; add a rate limit"], ["S", "Public link in README"], ["I", "LeetCode: 3 medium"], ["I", "5-min recording"]] },
  { n: 11, t: "Capstone polish", d: "Feb 16 - 22", s: "2027-02-16", ship: "Capstone README with architecture diagram, eval numbers and a 2-min demo video", k: [["B", "Architecture diagram and design decisions in README"], ["B", "Record a 2-min demo"], ["B", "Tailor resume with real numbers from your projects"], ["I", "LLM system design #3: chatbot at scale (cost, caching, latency)"], ["I", "LeetCode: 3 medium"]] },
  { n: 12, t: "Job push", d: "Feb 23 - Mar 1", s: "2027-02-23", ship: "Capstone live, 3 posts published, 30 applications sent", k: [["I", "2 mock interviews with Claude explaining your projects"], ["S", "Write 3 short posts about what you built"], ["S", "Send 30 applications for AI engineer roles"], ["I", "LeetCode: 3 medium"], ["L", "Plan the next 3 months from what interviews exposed"]] },
];
const KIND = { L: "Learn", B: "Build", S: "Ship", I: "Interview" };
const APP_STATUS = ["Applied", "Recruiter screen", "Tech screen", "Onsite", "Offer", "Rejected"];

/* ---------- storage: Supabase or this browser (demo) ---------- */
let sb = null, uid = null;
const Local = {
  _k: "compass-demo",
  _r() { try { return JSON.parse(localStorage.getItem(this._k)) || { daily: {}, items: [], kv: {} }; } catch { return { daily: {}, items: [], kv: {} }; } },
  _w(d) { localStorage.setItem(this._k, JSON.stringify(d)); },
  async daily(from) { const d = this._r(); return Object.entries(d.daily).map(([k, data]) => { const [day, kind] = k.split("|"); return { day, kind, data }; }).filter((r) => r.day >= from); },
  async setDay(kind, day, data) { const d = this._r(); d.daily[day + "|" + kind] = data; this._w(d); },
  async items() { return this._r().items; },
  async addItem(kind, data) { const d = this._r(); const row = { id: crypto.randomUUID(), kind, data, created_at: new Date().toISOString() }; d.items.push(row); this._w(d); return row; },
  async updateItem(id, data) { const d = this._r(); const it = d.items.find((x) => x.id === id); if (it) it.data = data; this._w(d); },
  async delItem(id) { const d = this._r(); d.items = d.items.filter((x) => x.id !== id); this._w(d); },
  async kv() { return Object.entries(this._r().kv).map(([key, value]) => ({ key, value })); },
  async setKv(key, value) { const d = this._r(); d.kv[key] = value; this._w(d); },
};
const Remote = {
  async daily(from) { const { data, error } = await sb.from("daily").select("day,kind,data").gte("day", from).order("day"); if (error) throw error; return data; },
  async setDay(kind, day, data) { const { error } = await sb.from("daily").upsert({ user_id: uid, day, kind, data, updated_at: new Date().toISOString() }, { onConflict: "user_id,day,kind" }); if (error) throw error; },
  async items() { const { data, error } = await sb.from("items").select("id,kind,data,created_at").order("created_at"); if (error) throw error; return data; },
  async addItem(kind, data) { const { data: row, error } = await sb.from("items").insert({ user_id: uid, kind, data }).select("id,kind,data,created_at").single(); if (error) throw error; return row; },
  async updateItem(id, data) { const { error } = await sb.from("items").update({ data }).eq("id", id); if (error) throw error; },
  async delItem(id) { const { error } = await sb.from("items").delete().eq("id", id); if (error) throw error; },
  async kv() { const { data, error } = await sb.from("kv").select("key,value"); if (error) throw error; return data; },
  async setKv(key, value) { const { error } = await sb.from("kv").upsert({ user_id: uid, key, value }, { onConflict: "user_id,key" }); if (error) throw error; },
};
const DB = DEMO ? Local : Remote;

/* ---------- state ---------- */
const S = { daily: {}, items: [], kv: {} };
const day = (kind, d = today()) => (S.daily[kind] && S.daily[kind][d]) || {};
const items = (kind) => S.items.filter((i) => i.kind === kind);
const kv = (k, dflt) => (S.kv[k] === undefined ? dflt : S.kv[k]);
async function load() {
  const from = iso(addDays(new Date(), -400));
  const [dl, it, k] = await Promise.all([DB.daily(from), DB.items(), DB.kv()]);
  S.daily = {}; dl.forEach((r) => { (S.daily[r.kind] ||= {})[r.day] = r.data || {}; });
  S.items = it || []; S.kv = {}; (k || []).forEach((r) => (S.kv[r.key] = r.value));
}
async function save(fn, undo) { try { await fn(); } catch (e) { console.error(e); if (undo) undo(); toast("That wasn't saved. Check your connection and try again."); render(); } }
function setDay(kind, d, data) { const prev = day(kind, d); (S.daily[kind] ||= {})[d] = data; save(() => DB.setDay(kind, d, data), () => (S.daily[kind][d] = prev)); }
async function addItem(kind, data) { try { const row = await DB.addItem(kind, data); S.items.push(row); } catch (e) { console.error(e); toast("That wasn't saved. Try again."); } render(); }
function updItem(id, data) { const it = S.items.find((x) => x.id === id); if (!it) return; const prev = it.data; it.data = data; save(() => DB.updateItem(id, data), () => (it.data = prev)); }
function delItem(id) { const i = S.items.findIndex((x) => x.id === id); if (i < 0) return; const [gone] = S.items.splice(i, 1); save(() => DB.delItem(id), () => S.items.splice(i, 0, gone)); }
function setKv(k, v) { const prev = S.kv[k]; S.kv[k] = v; save(() => DB.setKv(k, v), () => (S.kv[k] = prev)); }

/* ---------- derived numbers ---------- */
function weights() { return Object.entries(S.daily.day || {}).map(([d, v]) => ({ d, w: num(v.weight) })).filter((x) => x.w > 0).sort((a, b) => (a.d < b.d ? -1 : 1)); }
function weightStats() {
  const w = weights(); const cur = w.length ? w[w.length - 1] : null;
  let ch7 = null;
  if (cur) { const cut = iso(addDays(parse(cur.d), -7)); const prev = w.filter((x) => x.d <= cut); if (prev.length) ch7 = r2(cur.w - prev[prev.length - 1].w); }
  const curW = cur ? cur.w : null; const lost = curW === null ? null : Math.round((START_KG - curW) * 10) / 10;
  return { cur: curW, ch7, lost, pct: lost === null ? 0 : Math.max(0, Math.min(100, (lost / (START_KG - GOAL_KG)) * 100)), next: curW === null ? MILES[0] : MILES.find((m) => m < curW), best: w.length ? Math.min(...w.map((x) => x.w)) : null };
}
function gymFor(dstr) {
  const d = parse(dstr), start = parse(PLAN_START), wd = d.getDay();
  if (d < start) return null;
  const ramp = (d - start) / 864e5 < 21;
  if (wd === 0) return { n: "Trail ride", k: "ride", t: "Morning", ic: "ti-bike" };
  if (ramp) {
    if ([2, 4, 6].includes(wd)) return { n: "20 to 30 min walk", k: "walk", t: "Any time", ic: "ti-walk" };
    let c = 0; for (let x = new Date(start); x < d; x = addDays(x, 1)) if ([1, 3, 5].includes(x.getDay())) c++;
    return { n: WORKOUTS[c % 4], k: "lift", t: "11:00 AM", ic: "ti-barbell" };
  }
  const full = { 1: "Upper A", 2: "Lower A", 3: "Cardio + core", 4: "Upper B", 5: "Lower B", 6: "Cardio + core" };
  return { n: full[wd], k: full[wd].startsWith("Cardio") ? "cardio" : "lift", t: "11:00 AM", ic: full[wd].startsWith("Cardio") ? "ti-run" : "ti-barbell" };
}
const isGym = (w) => /Upper|Lower|Cardio/.test(w || "");
function waterTarget(d) { return (parse(d).getDay() === 0 ? 3.5 : 3) + (isGym(day("day", d).workout) ? 0.5 : 0); }
function waterOf(d) { const w = day("water", d); return r2((num(w.b1) || 0) + (num(w.b2) || 0) + (num(w.b3) || 0)); }
function suppCount(d) { const s = day("supps", d); return CORE.filter((k) => s[k]).length; }
function suppStreak() { let i = suppCount(today()) === 4 ? 0 : 1, n = 0; while (suppCount(iso(addDays(new Date(), -i))) === 4) { n++; i++; } return n; }
function finance() {
  const f = kv("finance", { income: 6000, fixed: [{ n: "Rent", a: 767 }, { n: "Tuition (installments)", a: 1350 }, { n: "Phone + internet", a: 73 }] });
  const ym = today().slice(0, 7);
  const tx = items("txn").filter((t) => String(t.data.date || "").startsWith(ym));
  const spent = tx.reduce((a, t) => a + (num(t.data.amount) || 0), 0);
  const fixed = f.fixed.reduce((a, x) => a + (num(x.a) || 0), 0);
  const byCat = {}; tx.forEach((t) => (byCat[t.data.cat] = (byCat[t.data.cat] || 0) + (num(t.data.amount) || 0)));
  const debts = items("debt"); const debtTotal = debts.reduce((a, d) => a + (num(d.data.balance) || 0), 0);
  return { f, spent, fixed, left: (num(f.income) || 0) - fixed - spent, byCat, tx, debts, debtTotal };
}
function roadmap() {
  const ticks = kv("roadmap", {}); let cur = 0; const t = today();
  ROADMAP.forEach((w, i) => { if (t >= w.s) cur = i; });
  let tot = 0, dn = 0; ROADMAP.forEach((w, i) => w.k.forEach((_, j) => { tot++; if (ticks["w" + i + "t" + j]) dn++; }));
  const w = ROADMAP[cur]; const wd = w.k.filter((_, j) => ticks["w" + cur + "t" + j]).length;
  return { ticks, cur, w, wd, pct: Math.round((dn / tot) * 100), dn, tot };
}
function skinWeek() { return Math.max(1, Math.floor((parse(today()) - parse(PLAN_START)) / (7 * 864e5)) + 1); }
function routine() {
  const t = today(), d = day("day", t), g = gymFor(t), s = day("skin", t);
  const rows = [
    { id: "weigh", ic: "ti-scale", t: "Weigh-in", m: d.weight ? d.weight + " kg logged" : "Step on the scale before breakfast", w: "Morning", done: !!d.weight },
    { id: "supps", ic: "ti-pill", t: "Supplements", m: suppCount(t) + " of 4 with the morning smoothie", w: "Breakfast", done: suppCount(t) === 4 },
    { id: "skinam", ic: "ti-sun", t: "Skincare AM", m: "Rinse, snail mucin, lotion, SPF 50+", w: "After brushing", done: !!s.am },
  ];
  if (g) rows.push({ id: "gym", ic: g.ic, t: g.k === "lift" || g.k === "cardio" ? "Gym" : g.k === "ride" ? "Ride" : "Walk", m: d.workout ? d.workout + " · logged" : g.n, w: g.t, done: !!d.workout });
  rows.push({ id: "water", ic: "ti-droplet", t: "Water", m: fmtL(waterOf(t)) + " of " + fmtL(waterTarget(t)) + " L", w: "By 9:00 PM", done: waterOf(t) >= waterTarget(t) });
  const rm = roadmap();
  rows.push({ id: "study", ic: "ti-code", t: "AI engineer hour", m: (rm.w.n ? "Week " + rm.w.n + ": " : "") + rm.w.t, w: "1 hr", done: !!d.study });
  rows.push({ id: "skinpm", ic: "ti-moon", t: "Skincare PM", m: "Cleanser, snail mucin, lotion", w: "Before bed", done: !!s.pm });
  return rows;
}

/* ---------- chart ---------- */
function smooth(pts) {
  if (pts.length < 2) return pts.length ? `M${pts[0][0]},${pts[0][1]}` : "";
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${p2[0]},${p2[1]}`;
  }
  return d;
}
function drawChart(el, { labels, a, b, fmt, aName, bName }) {
  const W = Math.max(el.clientWidth, 280), H = 200, m = { t: 10, r: 8, b: 24, l: 44 };
  const vals = [...a, ...b].filter((v) => v !== null && v !== undefined);
  if (!vals.length) { el.innerHTML = `<p class="small" style="padding:40px 0;text-align:center">Nothing logged in this range yet.</p>`; return; }
  let lo = Math.min(...vals), hi = Math.max(...vals); if (lo === hi) { lo -= 1; hi += 1; }
  const padv = (hi - lo) * 0.15; lo = Math.max(0, lo - padv); hi = hi + padv;
  const x = (i) => m.l + (labels.length < 2 ? (W - m.l - m.r) / 2 : (i * (W - m.l - m.r)) / (labels.length - 1));
  const y = (v) => m.t + (1 - (v - lo) / (hi - lo)) * (H - m.t - m.b);
  const pts = (arr) => arr.map((v, i) => (v === null || v === undefined ? null : [r2(x(i)), r2(y(v))])).filter(Boolean);
  const pa = pts(a), pb = pts(b);
  let g = "";
  for (let k = 0; k <= 5; k++) { const v = lo + ((hi - lo) * k) / 5; g += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(v)}" y2="${y(v)}" stroke="#c3d0da" stroke-width="1"/><text x="${m.l - 8}" y="${y(v) + 4}" text-anchor="end">${esc(fmt(v))}</text>`; }
  const every = Math.max(1, Math.ceil(labels.length / Math.max(2, Math.floor(W / 80))));
  labels.forEach((l, i) => { if (i % every === 0 || i === labels.length - 1) g += `<text x="${x(i)}" y="${H - 4}" text-anchor="middle">${esc(l)}</text>`; });
  const area = pa.length > 1 ? `<path d="${smooth(pa)} L${pa[pa.length - 1][0]},${H - m.b} L${pa[0][0]},${H - m.b} Z" fill="#0c1114" opacity=".07"/>` : "";
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" height="${H}" role="img" aria-label="${esc(aName)} over time">${g}${area}
    <path d="${smooth(pb)}" fill="none" stroke="#7f909c" stroke-width="2" stroke-dasharray="${bName && bName.includes("goal") ? "5 4" : "0"}"/>
    <path d="${smooth(pa)}" fill="none" stroke="#0c1114" stroke-width="2.4"/>
    ${pa.map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="${pa.length < 20 ? 3 : 0}" fill="#0c1114"/>`).join("")}
    <line class="hl" y1="${m.t}" y2="${H - m.b}" stroke="#0c1114" stroke-width="1" opacity="0"/></svg><div class="tip" hidden></div>`;
  const svg = $("svg", el), tip = $(".tip", el), hl = $(".hl", el);
  svg.addEventListener("pointermove", (e) => {
    const rect = svg.getBoundingClientRect(); const px = ((e.clientX - rect.left) / rect.width) * W;
    const i = Math.max(0, Math.min(labels.length - 1, Math.round(((px - m.l) / (W - m.l - m.r)) * (labels.length - 1))));
    hl.setAttribute("x1", x(i)); hl.setAttribute("x2", x(i)); hl.setAttribute("opacity", ".25");
    tip.hidden = false; tip.style.left = (x(i) / W) * 100 + "%"; tip.style.top = (a[i] != null ? y(a[i]) : m.t + 20) + "px";
    tip.textContent = `${labels[i]} · ${aName}: ${a[i] == null ? "—" : fmt(a[i])}${bName ? " · " + bName + ": " + (b[i] == null ? "—" : fmt(b[i])) : ""}`;
  });
  svg.addEventListener("pointerleave", () => { tip.hidden = true; hl.setAttribute("opacity", "0"); });
}
const UI = { metric: "weight", range: 30, addTask: false };
function chartData() {
  const n = UI.range, labels = [], a = [], b = [];
  const ws = weights();
  for (let k = n - 1; k >= 0; k--) {
    const d = iso(addDays(new Date(), -k)); labels.push(short(d));
    if (UI.metric === "weight") { const w = num(day("day", d).weight); a.push(w > 0 ? w : null); const nx = MILES.find((x) => x < (ws.length ? ws[ws.length - 1].w : START_KG)); b.push(nx ?? GOAL_KG); }
    else if (UI.metric === "water") { a.push(waterOf(d)); b.push(waterTarget(d)); }
    else { const s = num(day("day", d).steps); a.push(s); b.push(STEP_GOAL); }
  }
  if (UI.metric === "weight") return { labels, a, b, fmt: (v) => v.toFixed(1), aName: "Weight", bName: "Next goal" };
  if (UI.metric === "water") return { labels, a, b, fmt: (v) => fmtL(v) + " L", aName: "Water", bName: "Daily goal" };
  return { labels, a, b, fmt: (v) => Math.round(v).toLocaleString("en-US"), aName: "Steps", bName: "Step goal" };
}

/* ---------- views ---------- */
function header(title, sub) {
  const h = new Date().getHours(); const g = h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
  const d = new Date(); const ds = DAYS[d.getDay()].replace("Sun", "Sunday").replace("Mon", "Monday").replace("Tue", "Tuesday").replace("Wed", "Wednesday").replace("Thu", "Thursday").replace("Fri", "Friday").replace("Sat", "Saturday") + ", " + ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][d.getMonth()] + " " + d.getDate();
  const open = routine().filter((r) => !r.done).length + items("task").filter((t) => !t.data.done && t.data.due && t.data.due <= today()).length;
  return `${DEMO ? `<div class="demo"><b>Demo mode.</b> Data is saved in this browser only. Add your Supabase keys to config.js to sign in from anywhere.</div>` : ""}
  <header class="head"><div><h1>${esc(title || g + ", " + NAME + "!")}</h1><p>${esc(ds)} · ${sub || `<b>${open} thing${open === 1 ? "" : "s"}</b> need you today`}</p></div>
  <div class="head-r"><a class="ibtn" href="#tasks" aria-label="Calendar"><i class="ti ti-calendar"></i></a><a class="ibtn" href="#tasks" aria-label="To-dos"><i class="ti ti-checklist"></i>${open ? '<span class="dot"></span>' : ""}</a><a class="ibtn" href="#health" aria-label="Health"><i class="ti ti-bell"></i></a><div class="avatar" aria-hidden="true">${esc(NAME[0] || "S")}</div></div></header>`;
}
function kpi(icon, v, l, href) { return `<div class="card kpi"><i class="ti ${icon} ic"></i><a class="more" href="${href}" aria-label="Open ${esc(l)}"><i class="ti ti-dots"></i></a><div class="v">${v}</div><div class="l">${l}</div></div>`; }

function viewHome() {
  const ws = weightStats(), fi = finance(), rm = roadmap(), t = today();
  const tasks = items("task").sort((a, b) => (a.data.done - b.data.done) || String(a.data.due || "9").localeCompare(String(b.data.due || "9")));
  const ev = items("event").filter((e) => e.data.at && new Date(e.data.at) > new Date()).sort((a, b) => (a.data.at < b.data.at ? -1 : 1))[0];
  const wdone = rm.w.k.length ? Math.round((rm.wd / rm.w.k.length) * 100) : 0;
  return header() + `<div class="home"><div class="col">
  <div class="kpis">
    ${kpi("ti-scale", ws.cur === null ? "—" : ws.cur.toFixed(1) + " kg", "Current<br>weight", "#health")}
    ${kpi("ti-droplet", fmtL(waterOf(t)) + " / " + fmtL(waterTarget(t)) + " L", "Water<br>today", "#health")}
    ${kpi("ti-pill", suppCount(t) + " / 4", "Supplements<br>today", "#health")}
    ${kpi("ti-wallet", money(fi.left), "Left this<br>month", "#money")}
    ${kpi("ti-route", rm.pct + "%", "AI engineer<br>roadmap", "#career")}
  </div>
  <div class="row2"><div class="stack">
    <div class="card"><h2>Lost so far</h2><div class="big" style="margin-top:6px">${ws.lost === null ? "—" : ws.lost.toFixed(1)}<span style="font-size:20px"> kg</span>${ws.ch7 === null ? "" : `<span class="badge ${ws.ch7 <= 0 ? "ok" : "bad"}">${ws.ch7 > 0 ? "+" : ""}${ws.ch7} kg / 7d</span>`}</div>
      <div class="bar"><i style="width:${ws.pct}%"></i></div><div class="small"><b>${ws.cur === null ? "—" : r2(ws.cur - GOAL_KG)} kg</b> to ${GOAL_KG} · next milestone ${ws.next ?? GOAL_KG} kg</div></div>
    <div class="card"><h2>Spent this month</h2><div class="big" style="margin-top:6px">${money(fi.spent)}${fi.debtTotal ? `<span class="badge bad">${money(fi.debtTotal)} debt</span>` : ""}</div>
      <div class="small" style="margin-top:8px">${money(fi.fixed)} fixed bills · ${fi.tx.length} expense${fi.tx.length === 1 ? "" : "s"} logged</div></div>
  </div>
  <div class="card"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><div><h2>${{ weight: "Weight", water: "Water", steps: "Steps" }[UI.metric]}</h2>
    <div class="small">${UI.metric === "weight" ? (ws.best ? "lowest so far " + ws.best + " kg" : "log a weigh-in to start") : UI.metric === "water" ? "litres a day vs goal" : "daily steps vs " + STEP_GOAL.toLocaleString() + " goal"}</div></div>
    <div class="small" style="color:var(--ink)">Last ${UI.range} days</div></div>
    <div class="ctl"><div class="pills">${["weight", "water", "steps"].map((k) => `<button data-act="metric" data-v="${k}" class="${UI.metric === k ? "on" : ""}">${k[0].toUpperCase() + k.slice(1)}</button>`).join("")}</div>
    <div class="pills">${[7, 30, 90].map((k) => `<button data-act="range" data-v="${k}" class="${UI.range === k ? "on" : ""}">${k}D</button>`).join("")}</div></div>
    <div class="chart" id="chart"></div></div>
  </div>
  <div class="card"><div style="display:flex;justify-content:space-between"><h2>Today's routine</h2><span class="small">tap a row to tick it off</span></div>
    <div class="list" style="margin-top:8px">${routine().map((r) => `<div class="li ${r.done ? "done" : ""}" data-act="routine" data-v="${r.id}" role="button" tabindex="0"><span class="ico"><i class="ti ${r.done ? "ti-check" : r.ic}"></i></span><span class="t">${esc(r.t)}<span class="dot"></span></span><span class="m">${esc(r.m)}</span><span class="w">${esc(r.w)}</span></div>`).join("")}</div></div>
  </div>

  <div class="col">
    <div class="dark"><h2>${rm.w.n ? "Week " + rm.w.n + ": " : ""}${esc(rm.w.t)}</h2><p class="sub">${esc(rm.w.d)} · this week's ship</p>
      <div class="bar"><i style="width:${wdone}%"></i></div><div class="c">${esc(rm.w.ship)}</div><div class="cs">${rm.wd} of ${rm.w.k.length} tasks · ${rm.pct}% of the roadmap</div>
      <a class="btn light" href="#career">Open roadmap</a></div>
    <div><div class="todo-h"><h3>Your to-do list</h3><span class="small"><b>${tasks.filter((x) => x.data.done).length}</b> done</span></div>
      ${tasks.slice(0, 5).map((x) => `<div class="todo ${x.data.done ? "done" : ""}"><button class="sq" data-act="task" data-v="${x.id}" aria-label="Mark ${esc(x.data.title)} ${x.data.done ? "not done" : "done"}"><i class="ti ${x.data.done ? "ti-check" : "ti-clipboard-text"}"></i></button><div><div class="tt">${esc(x.data.title)}</div><div class="td ${!x.data.done && x.data.due && x.data.due < t ? "late" : ""}">${x.data.due ? (x.data.due < t && !x.data.done ? "Overdue · " : "") + short(x.data.due) : "No date"}</div></div></div>`).join("") || `<p class="small">Nothing on the list.</p>`}
      ${UI.addTask ? `<form class="inline" data-form="quicktask"><input name="title" placeholder="New task" required maxlength="120"><input name="due" type="date" style="max-width:150px"><button class="btn dark sm">Add</button></form>` : `<button class="chip" data-act="addtask"><i class="ti ti-plus"></i>Add a task</button>`}</div>
    ${ev ? eventCard(ev) : `<div class="dark"><h2>No upcoming events</h2><p class="sub">Add exams, interviews, rent day or a check-in.</p><a class="btn light" href="#tasks">Add an event</a></div>`}
  </div></div>`;
}
function eventCard(ev) {
  const ms = Math.max(0, new Date(ev.data.at) - new Date()); const dd = Math.floor(ms / 864e5), hh = Math.floor((ms % 864e5) / 36e5), mm = Math.floor((ms % 36e5) / 6e4);
  const at = new Date(ev.data.at);
  return `<div class="dark"><h2><span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:#3fbf6a;margin-right:8px"></span>${esc(ev.data.title)}</h2>
  <p class="sub">${MON[at.getMonth()]} ${at.getDate()} at ${at.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}</p>${ev.data.note ? `<p class="sub" style="color:#c9d2d8">${esc(ev.data.note)}</p>` : ""}
  <div class="count"><div><b>${dd}</b><span>days</span></div><div><b>${hh}</b><span>hrs</span></div><div><b>${mm}</b><span>min</span></div></div>
  <div class="pair"><a class="btn light" style="margin:0" href="#tasks">Details</a><button class="btn ghost" data-act="delevent" data-v="${ev.id}">Remove</button></div></div>`;
}

function viewHealth() {
  const t = today(), d = day("day", t), ws = weightStats(), s = day("supps", t), sk = day("skin", t), wk = skinWeek();
  const w = day("water", t);
  const rows = Object.entries(S.daily.day || {}).sort((a, b) => (a[0] < b[0] ? 1 : -1)).slice(0, 14);
  const weekStart = addDays(new Date(), -((new Date().getDay() + 6) % 7));
  return header("Health", `${ws.cur === null ? "No weigh-in yet" : ws.cur.toFixed(1) + " kg"} · goal ${GOAL_KG} kg · 2,100 kcal, 115 g protein a day`) + `
  <div class="grid2">
    <div class="card"><h2>Log today</h2><form class="form" data-form="day">
      <label>Date<input type="date" name="date" value="${t}" required></label>
      <label>Weight (kg)<input type="number" name="weight" step="0.1" min="40" max="250" placeholder="${ws.cur ?? 129.4}"></label>
      <label>Steps<input type="number" name="steps" min="0" max="100000" placeholder="4200"></label>
      <label>Workout<select name="workout"><option value="">None</option>${WORKOUTS.map((x) => `<option>${x}</option>`).join("")}</select></label>
      <button class="btn dark">Save</button></form><p class="small" style="margin-top:8px">Saving the same date again updates that day. Empty fields keep what's there.</p></div>
    <div class="card"><div style="display:flex;justify-content:space-between"><h2>Water</h2><span class="small"><b>${fmtL(waterOf(t))}</b> of ${fmtL(waterTarget(t))} L</span></div>
      <div class="bar"><i style="width:${Math.min(100, (waterOf(t) / waterTarget(t)) * 100)}%"></i></div>
      <div class="bottles">${[1, 2, 3].map((i) => { const v = num(w["b" + i]) || 0; return `<div><div class="tm">${["12:30 PM", "4:30 PM", "9:00 PM"][i - 1]}</div>
        <svg viewBox="0 0 44 120" width="40" height="110" aria-hidden="true" style="margin:6px auto 0;display:block"><rect x="16" y="2" width="12" height="8" rx="2" fill="none" stroke="#5b6872"/><clipPath id="bc${i}"><rect x="6" y="14" width="32" height="104" rx="10"/></clipPath><rect clip-path="url(#bc${i})" x="6" y="${118 - 104 * v}" width="32" height="104" fill="#2f6fd6" opacity=".8"/><rect x="6" y="14" width="32" height="104" rx="10" fill="none" stroke="#5b6872"/></svg>
        <div class="amt">${fmtL(v)} L</div><div class="step"><button data-act="water" data-v="${i}" data-d="-1" aria-label="Remove a quarter litre from bottle ${i}">−</button><button data-act="water" data-v="${i}" data-d="1" aria-label="Add a quarter litre to bottle ${i}">+</button></div></div>`; }).join("")}</div>
      <p class="small" style="margin-top:12px">3 L a day, 3.5 L Sundays, +0.5 L on gym days. Max about 1 L an hour; sips only after 9 PM.</p></div>
    <div class="card"><div style="display:flex;justify-content:space-between"><h2>Supplements</h2><span class="small">streak <b>${suppStreak()}</b> days</span></div>
      <div class="tiles">${SUPPS.map((x) => `<button class="tile ${s[x.k] ? "on" : ""} ${x.opt ? "opt" : ""}" data-act="supp" data-v="${x.k}" aria-pressed="${!!s[x.k]}"><b>${x.n}</b><span>${x.s}</span><span class="st">${s[x.k] ? "Taken ✓" : "Tap when taken"}</span></button>`).join("")}</div>
      <p class="small" style="margin-top:10px">All four with the morning smoothie. Missed the morning? Take them with dinner, and don't double up the next day.</p></div>
    <div class="card" style="grid-column:1/-1"><div style="display:flex;justify-content:space-between"><h2>Skincare</h2><span class="small">week <b>${wk}</b> of the slow start</span></div>
      <div class="pair"><button class="btn ${sk.am ? "dark" : "ghost"}" data-act="skin" data-v="am"><i class="ti ti-sun"></i>Morning ${sk.am ? "done" : ""}</button><button class="btn ${sk.pm ? "dark" : "ghost"}" data-act="skin" data-v="pm"><i class="ti ti-moon"></i>Night ${sk.pm ? "done" : ""}</button></div>
      <div class="grid2" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin-top:6px">
        <ol class="steps">${SKIN_AM.map((x, i) => `<li><span class="n">${i + 1}</span>${esc(x[0])}${x[2] ? '<span class="tag must">Every day</span>' : x[1] ? `<span class="tag ${wk < x[1] ? "later" : ""}">${wk < x[1] ? "Week " + x[1] : "Active"}</span>` : ""}</li>`).join("")}</ol>
        <ol class="steps">${SKIN_PM.map((x, i) => `<li><span class="n">${i + 1}</span>${esc(x[0])}${x[1] ? `<span class="tag ${wk < x[1] ? "later" : ""}">${wk < x[1] ? "Week " + x[1] : "Active"}</span>` : ""}</li>`).join("")}</ol></div>
      <p class="small">Salicylic acid and adapalene on different nights. Results show in 8 to 12 weeks.</p></div>
  </div>
  <div class="sect">THIS WEEK'S TRAINING</div>
  <div class="card"><h2>Crunch at 11 AM · Sunday trail ride</h2><div class="week">${[0, 1, 2, 3, 4, 5, 6].map((k) => { const dd = iso(addDays(weekStart, k)); const g = gymFor(dd); const lg = day("day", dd).workout; return `<div class="${dd === t ? "today" : ""}"><b>${DAYS[parse(dd).getDay()]}</b>${esc(g ? g.n : "Rest")}${lg ? `<br><span style="opacity:.7">✓ ${esc(lg)}</span>` : ""}</div>`; }).join("")}</div>
    <p class="small" style="margin-top:10px">Weeks 1 to 3: lift Mon, Wed and Fri, walk the other days. From week 4: four lifting days plus cardio Wed and Sat. 2 to 3 reps left in the tank.</p></div>
  <div class="sect">RECENT DAYS</div>
  <div class="card"><table class="t"><thead><tr><th>Date</th><th class="r">Weight</th><th class="r">Steps</th><th>Workout</th><th class="r">Water</th><th class="r">Supps</th></tr></thead><tbody>
  ${rows.map(([dd, v]) => `<tr><td>${DAYS[parse(dd).getDay()]} ${short(dd)}</td><td class="r">${num(v.weight) ? num(v.weight).toFixed(1) : "—"}</td><td class="r">${num(v.steps) !== null ? num(v.steps).toLocaleString() : "—"}</td><td>${esc(v.workout || "—")}</td><td class="r">${fmtL(waterOf(dd))} L</td><td class="r">${suppCount(dd)}/4</td></tr>`).join("") || `<tr><td colspan="6" class="small">No entries yet. Use Log today to add your first weigh-in.</td></tr>`}
  </tbody></table></div>`;
}

function viewMoney() {
  const fi = finance(), t = today();
  const cats = Object.entries(fi.byCat).sort((a, b) => b[1] - a[1]); const mx = cats.length ? cats[0][1] : 1;
  return header("Money", `Take-home ${money(fi.f.income)}/month, paid every 15 days`) + `
  <div class="kpis">${kpi("ti-cash", money(fi.f.income), "Take-home<br>per month", "#money")}${kpi("ti-home", money(fi.fixed), "Fixed bills<br>per month", "#money")}${kpi("ti-shopping-cart", money(fi.spent), "Spent<br>this month", "#money")}${kpi("ti-wallet", money(fi.left), "Left this<br>month", "#money")}${kpi("ti-credit-card", money(fi.debtTotal), "Total<br>debt", "#money")}</div>
  <div class="grid2" style="margin-top:18px">
    <div class="card"><h2>Add an expense</h2><form class="form" data-form="txn"><label>Date<input type="date" name="date" value="${t}" required></label><label>Amount ($)<input type="number" name="amount" step="0.01" min="0" required></label><label>Category<select name="cat">${CATS.map((c) => `<option>${c}</option>`).join("")}</select></label><label>Note<input name="note" maxlength="80" placeholder="Trader Joe's"></label><button class="btn dark">Add</button></form></div>
    <div class="card"><h2>This month by category</h2>${cats.map(([c, v]) => `<div class="catbar"><span>${esc(c)}</span><div class="bar"><i style="width:${(v / mx) * 100}%"></i></div><span class="r" style="text-align:right">${money(v)}</span></div>`).join("") || `<p class="small" style="margin-top:10px">No expenses logged this month yet.</p>`}</div>
    <div class="card"><h2>Monthly income and fixed bills</h2><form class="form" data-form="finance" style="grid-template-columns:1fr 1fr">
      <label>Take-home per month ($)<input type="number" name="income" value="${esc(fi.f.income)}" min="0" step="1"></label><span></span>
      ${fi.f.fixed.map((x, i) => `<label>Bill name<input name="fn${i}" value="${esc(x.n)}" maxlength="40"></label><label>Amount ($)<input type="number" name="fa${i}" value="${esc(x.a)}" min="0" step="0.01"></label>`).join("")}
      <label>New bill<input name="fnNew" maxlength="40" placeholder="Utilities"></label><label>Amount ($)<input type="number" name="faNew" min="0" step="0.01"></label>
      <button class="btn dark">Save</button></form><p class="small" style="margin-top:8px">Clear a bill's name to remove it.</p></div>
    <div class="card"><h2>Debts</h2><form class="form" data-form="debt"><label>Name<input name="name" required maxlength="40" placeholder="Credit card"></label><label>Balance ($)<input type="number" name="balance" min="0" step="0.01" required></label><label>APR %<input type="number" name="apr" min="0" step="0.01"></label><label>Min / month<input type="number" name="min" min="0" step="0.01"></label><button class="btn dark">Add</button></form>
      <table class="t"><thead><tr><th>Debt</th><th class="r">Balance</th><th class="r">APR</th><th class="r">Min</th><th></th></tr></thead><tbody>${fi.debts.sort((a, b) => (num(b.data.apr) || 0) - (num(a.data.apr) || 0)).map((d) => `<tr><td>${esc(d.data.name)}</td><td class="r">${money(num(d.data.balance) || 0)}</td><td class="r">${num(d.data.apr) ?? "—"}%</td><td class="r">${num(d.data.min) !== null ? money(num(d.data.min)) : "—"}</td><td class="r"><button class="x" data-act="del" data-v="${d.id}" aria-label="Delete ${esc(d.data.name)}"><i class="ti ti-x"></i></button></td></tr>`).join("") || `<tr><td colspan="5" class="small">Add debts one at a time as you find them. They're sorted highest interest first, the order to pay them off.</td></tr>`}</tbody></table></div>
  </div>
  <div class="sect">EXPENSES THIS MONTH</div>
  <div class="card"><table class="t"><thead><tr><th>Date</th><th>Category</th><th>Note</th><th class="r">Amount</th><th></th></tr></thead><tbody>${fi.tx.sort((a, b) => (a.data.date < b.data.date ? 1 : -1)).map((x) => `<tr><td>${short(x.data.date)}</td><td>${esc(x.data.cat)}</td><td>${esc(x.data.note || "")}</td><td class="r">${money(num(x.data.amount) || 0)}</td><td class="r"><button class="x" data-act="del" data-v="${x.id}" aria-label="Delete expense"><i class="ti ti-x"></i></button></td></tr>`).join("") || `<tr><td colspan="5" class="small">Nothing yet.</td></tr>`}</tbody></table></div>`;
}

function viewTasks() {
  const t = today();
  const tasks = items("task").sort((a, b) => (a.data.done - b.data.done) || String(a.data.due || "9").localeCompare(String(b.data.due || "9")));
  const evs = items("event").sort((a, b) => (a.data.at < b.data.at ? -1 : 1));
  return header("Tasks and calendar", `${tasks.filter((x) => !x.data.done).length} open tasks · ${evs.filter((e) => new Date(e.data.at) > new Date()).length} upcoming events`) + `
  <div class="grid2">
    <div class="card"><h2>To-dos</h2><form class="form" data-form="task"><label style="grid-column:span 2">Task<input name="title" required maxlength="120" placeholder="Pay rent"></label><label>Due<input type="date" name="due"></label><button class="btn dark">Add</button></form>
      <div style="margin-top:10px">${tasks.map((x) => `<div class="todo ${x.data.done ? "done" : ""}"><button class="sq" data-act="task" data-v="${x.id}" aria-label="Toggle ${esc(x.data.title)}"><i class="ti ${x.data.done ? "ti-check" : "ti-clipboard-text"}"></i></button><div style="flex:1"><div class="tt">${esc(x.data.title)}</div><div class="td ${!x.data.done && x.data.due && x.data.due < t ? "late" : ""}">${x.data.due ? (!x.data.done && x.data.due < t ? "Overdue · " : "") + short(x.data.due) : "No date"}</div></div><button class="x" data-act="del" data-v="${x.id}" aria-label="Delete task"><i class="ti ti-x"></i></button></div>`).join("") || `<p class="small">No tasks yet.</p>`}</div></div>
    <div class="card"><h2>Events</h2><form class="form" data-form="event"><label style="grid-column:span 2">Event<input name="title" required maxlength="80" placeholder="Google interview"></label><label>When<input type="datetime-local" name="at" required></label><label style="grid-column:span 2">Note<input name="note" maxlength="140"></label><button class="btn dark">Add</button></form>
      <table class="t" style="margin-top:12px"><tbody>${evs.map((e) => { const at = new Date(e.data.at); const past = at < new Date(); return `<tr style="${past ? "opacity:.5" : ""}"><td><b style="font-weight:600">${esc(e.data.title)}</b>${e.data.note ? `<div class="small">${esc(e.data.note)}</div>` : ""}</td><td class="r">${MON[at.getMonth()]} ${at.getDate()}, ${at.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}</td><td class="r"><button class="x" data-act="del" data-v="${e.id}" aria-label="Delete event"><i class="ti ti-x"></i></button></td></tr>`; }).join("") || `<tr><td class="small">No events yet. The next one shows as a countdown on Home.</td></tr>`}</tbody></table></div>
  </div>`;
}

function viewCareer() {
  const rm = roadmap(); const apps = items("app").sort((a, b) => (a.data.date < b.data.date ? 1 : -1));
  return header("Career and study", `Road to AI engineer · ${rm.dn} of ${rm.tot} tasks · ${rm.pct}%`) + `
  <div class="card" style="margin-bottom:18px"><div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap"><div><h2>Zero to AI engineer by March 1</h2><div class="small">Mon to Wed build · Thu learn · Fri LeetCode · weekend: finish the ship, push, 5-minute recording</div></div><div class="big">${rm.pct}%</div></div><div class="bar"><i style="width:${rm.pct}%"></i></div></div>
  <div class="weeks">${ROADMAP.map((w, i) => `<div class="wk ${i === rm.cur ? "now" : ""}"><div style="display:flex;justify-content:space-between;gap:8px"><h3>${w.n ? "Week " + w.n + ": " : ""}${esc(w.t)}</h3><span class="dt">${esc(w.d)}</span></div><div class="ship">Ship: ${esc(w.ship)}</div>
    ${w.k.map((k, j) => `<label><input type="checkbox" data-act="tick" data-v="w${i}t${j}" ${rm.ticks["w" + i + "t" + j] ? "checked" : ""}><span><span class="kind">${KIND[k[0]]}</span>${esc(k[1])}</span></label>`).join("")}</div>`).join("")}</div>
  <div class="sect">JOB APPLICATIONS</div>
  <div class="card"><form class="form" data-form="app"><label>Company<input name="company" required maxlength="60"></label><label>Role<input name="role" maxlength="80"></label><label>Status<select name="status">${APP_STATUS.map((s) => `<option>${s}</option>`).join("")}</select></label><label>Date<input type="date" name="date" value="${today()}"></label><button class="btn dark">Add</button></form>
    <table class="t" style="margin-top:12px"><thead><tr><th>Company</th><th>Role</th><th>Status</th><th>Date</th><th></th></tr></thead><tbody>${apps.map((a) => `<tr><td>${esc(a.data.company)}</td><td>${esc(a.data.role || "")}</td><td><select data-act="appstatus" data-v="${a.id}" aria-label="Status for ${esc(a.data.company)}" style="padding:4px 8px">${APP_STATUS.map((s) => `<option ${s === a.data.status ? "selected" : ""}>${s}</option>`).join("")}</select></td><td>${a.data.date ? short(a.data.date) : ""}</td><td class="r"><button class="x" data-act="del" data-v="${a.id}" aria-label="Delete application"><i class="ti ti-x"></i></button></td></tr>`).join("") || `<tr><td colspan="5" class="small">Add the roles you've applied to.</td></tr>`}</tbody></table></div>`;
}

function viewSettings() {
  return header("Settings", DEMO ? "Demo mode" : "Signed in") + `<div class="grid2"><div class="card"><h2>Account</h2><p class="small" style="margin:8px 0 14px">${DEMO ? "Running without Supabase: your data is stored in this browser only." : "Your data is stored in your Supabase project and only your account can read it."}</p>
  ${DEMO ? "" : `<button class="btn dark" data-act="signout">Sign out</button>`}</div>
  <div class="card"><h2>Your data</h2><p class="small" style="margin:8px 0 14px">Download everything as a JSON file, for backup.</p><button class="btn ghost" data-act="export"><i class="ti ti-download"></i>Export JSON</button></div></div>`;
}

const VIEWS = { home: viewHome, health: viewHealth, money: viewMoney, tasks: viewTasks, career: viewCareer, settings: viewSettings };
function render() {
  const v = (location.hash || "#home").slice(1); const fn = VIEWS[v] || viewHome;
  document.querySelectorAll(".rail a").forEach((a) => a.classList.toggle("on", a.dataset.view === (VIEWS[v] ? v : "home")));
  const y = window.scrollY; $("#main").innerHTML = fn(); window.scrollTo(0, y);
  const c = $("#chart"); if (c) drawChart(c, chartData());
}
window.addEventListener("hashchange", () => { render(); window.scrollTo(0, 0); });
let rw; window.addEventListener("resize", () => { clearTimeout(rw); rw = setTimeout(() => { const c = $("#chart"); if (c) drawChart(c, chartData()); }, 150); });
setInterval(() => { if ((location.hash || "#home") === "#home" && !document.activeElement?.closest("form")) render(); }, 60000);

/* ---------- actions ---------- */
function act(a, v, el) {
  const t = today();
  if (a === "metric") { UI.metric = v; return render(); }
  if (a === "range") { UI.range = +v; return render(); }
  if (a === "addtask") { UI.addTask = true; render(); return $("[data-form=quicktask] input")?.focus(); }
  if (a === "water") { const w = { ...day("water", t) }; const k = "b" + v; const nv = Math.round(((num(w[k]) || 0) + 0.25 * +el.dataset.d) * 4) / 4; if (nv < 0 || nv > 1) return; w[k] = nv; w.water = r2((num(w.b1) || 0) + (num(w.b2) || 0) + (num(w.b3) || 0)); setDay("water", t, w); return render(); }
  if (a === "supp") { const s = { ...day("supps", t) }; s[v] = !s[v]; setDay("supps", t, s); return render(); }
  if (a === "skin") { const s = { ...day("skin", t) }; s[v] = !s[v]; setDay("skin", t, s); return render(); }
  if (a === "task") { const it = S.items.find((x) => x.id === v); if (it) updItem(v, { ...it.data, done: !it.data.done }); return render(); }
  if (a === "del" || a === "delevent") { delItem(v); return render(); }
  if (a === "tick") { const tk = { ...kv("roadmap", {}) }; tk[v] = el.checked; if (!el.checked) delete tk[v]; setKv("roadmap", tk); return render(); }
  if (a === "signout") { sb.auth.signOut().then(() => location.reload()); return; }
  if (a === "export") { const blob = new Blob([JSON.stringify(S, null, 2)], { type: "application/json" }); const u = URL.createObjectURL(blob); const l = document.createElement("a"); l.href = u; l.download = "compass-" + t + ".json"; l.click(); URL.revokeObjectURL(u); return; }
  if (a === "routine") {
    const d = { ...day("day", t) };
    if (v === "weigh" || v === "water") { location.hash = "#health"; return; }
    if (v === "supps") { const s = { ...day("supps", t) }; const all = CORE.every((k) => s[k]); CORE.forEach((k) => (s[k] = !all)); setDay("supps", t, s); }
    if (v === "skinam" || v === "skinpm") { const s = { ...day("skin", t) }; const k = v.slice(4); s[k] = !s[k]; setDay("skin", t, s); }
    if (v === "gym") { const g = gymFor(t); d.workout = d.workout ? "" : g.k === "walk" ? "Walk / rest" : g.n; setDay("day", t, d); }
    if (v === "study") { d.study = !d.study; setDay("day", t, d); }
    return render();
  }
}
document.addEventListener("click", (e) => { const el = e.target.closest("[data-act]"); if (!el || el.tagName === "SELECT" || (el.tagName === "INPUT")) return; e.preventDefault(); act(el.dataset.act, el.dataset.v, el); });
document.addEventListener("change", (e) => { const el = e.target.closest("[data-act]"); if (!el) return; if (el.dataset.act === "tick") act("tick", el.dataset.v, el); if (el.dataset.act === "appstatus") { const it = S.items.find((x) => x.id === el.dataset.v); if (it) updItem(it.id, { ...it.data, status: el.value }); } });
document.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && e.target.matches(".li[data-act]")) { e.preventDefault(); act("routine", e.target.dataset.v, e.target); } });
document.addEventListener("submit", (e) => {
  const f = e.target.closest("[data-form]"); if (!f) return; e.preventDefault();
  const fd = Object.fromEntries(new FormData(f)); const kind = f.dataset.form;
  if (kind === "day") { if (!/^\d{4}-\d{2}-\d{2}$/.test(fd.date)) return; const d = { ...day("day", fd.date) }; if (fd.weight) d.weight = +fd.weight; if (fd.steps) d.steps = +fd.steps; if (fd.workout) d.workout = fd.workout; setDay("day", fd.date, d); toast("Saved"); return render(); }
  if (kind === "task" || kind === "quicktask") { UI.addTask = false; return addItem("task", { title: fd.title.trim(), due: fd.due || "", done: false }); }
  if (kind === "event") return addItem("event", { title: fd.title.trim(), at: fd.at, note: fd.note || "" });
  if (kind === "txn") return addItem("txn", { date: fd.date, amount: +fd.amount, cat: fd.cat, note: fd.note || "" });
  if (kind === "debt") return addItem("debt", { name: fd.name.trim(), balance: +fd.balance, apr: fd.apr === "" ? null : +fd.apr, min: fd.min === "" ? null : +fd.min });
  if (kind === "app") return addItem("app", { company: fd.company.trim(), role: fd.role || "", status: fd.status, date: fd.date || "" });
  if (kind === "finance") {
    const cur = finance().f; const fixed = [];
    cur.fixed.forEach((_, i) => { const n = (fd["fn" + i] || "").trim(); if (n) fixed.push({ n, a: +fd["fa" + i] || 0 }); });
    if ((fd.fnNew || "").trim()) fixed.push({ n: fd.fnNew.trim(), a: +fd.faNew || 0 });
    setKv("finance", { income: +fd.income || 0, fixed }); toast("Saved"); return render();
  }
});

/* ---------- start ---------- */
async function start() {
  if (DEMO) { $("#app").hidden = false; await load(); return render(); }
  const { createClient } = await import("https://esm.sh/@supabase/supabase-js@2.45.4");
  sb = createClient(CFG.supabaseUrl, CFG.supabaseAnonKey);
  const { data } = await sb.auth.getSession();
  if (!data.session) {
    $("#login").hidden = false;
    $("#loginForm").addEventListener("submit", async (e) => {
      e.preventDefault(); const fd = new FormData(e.target); const err = $("#loginErr"); err.hidden = true;
      const { data: d, error } = await sb.auth.signInWithPassword({ email: fd.get("email"), password: fd.get("password") });
      if (error) { err.textContent = "That email and password don't match."; err.hidden = false; return; }
      uid = d.user.id; $("#login").hidden = true; $("#app").hidden = false; await boot();
    });
    return;
  }
  uid = data.session.user.id; $("#app").hidden = false; await boot();
}
async function boot() { try { await load(); } catch (e) { console.error(e); toast("Couldn't load your data. Check that schema.sql was run."); } render(); }
start();
