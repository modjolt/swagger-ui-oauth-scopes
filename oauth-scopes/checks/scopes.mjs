// Drives the built Swagger UI bundle in headless Chrome against a fixed test API (specs.mjs),
// as OpenAPI 3.0 and as Swagger 2.0, and reads what a person sees in each operation row.
//
//   node scopes.mjs shown      every secured OAuth2 operation shows exactly its required scopes per
//                              scheme next to its padlock, visible, collapsed and expanded     (proof)
//   node scopes.mjs narrow     on a phone-sized page the scopes are shown and the path of the operation
//                              stays on one line, as in stock                                  (proof)
//   node scopes.mjs unchanged  the operation without security and the apiKey-only operation (collapsed
//                              and expanded) and the Authorize dialogs are DOM-identical to stock
//                              v5.36.0 (stock-dom.json)                                           (guard)
//   node scopes.mjs record     writes stock-dom.json (run on stock only)
//
// Needs the bundle built into $MODJOLT_BUILD/app (the build command does that) and Google Chrome
// or Chromium (set CHROME to its path if it is somewhere unusual).
import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { oas3, swagger2, expected, unchanged } from "./specs.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const mode = process.argv[2];
if (!["shown", "narrow", "unchanged", "record"].includes(mode)) {
  console.error("usage: node scopes.mjs shown|narrow|unchanged|record");
  process.exit(2);
}
const ROOT = path.join(process.env.MODJOLT_BUILD || process.env.APEX_BUILD || "", "app");
if (!fs.existsSync(path.join(ROOT, "swagger-ui-bundle.js"))) {
  console.error(`no built bundle at ${ROOT} (run the build first)`);
  process.exit(2);
}
const BASELINE = path.join(HERE, "stock-dom.json");

const findChrome = () => {
  const found = [
    process.env.CHROME,
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser",
  ].filter(Boolean).find((c) => fs.existsSync(c));
  if (!found) { console.error("no Chrome/Chromium found; set CHROME"); process.exit(2); }
  return found;
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let done = false;
const fail = (msg) => { console.error(`FAIL: ${msg}`); cleanup(); process.exit(1); };

// ---- a tiny static server: the built bundle, a test page and the two specs ----------------
const PAGE = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Swagger UI</title>
<link rel="stylesheet" href="/swagger-ui.css"></head><body><div id="swagger-ui"></div>
<script src="/swagger-ui-bundle.js"></script><script>
const spec = new URLSearchParams(location.search).get("spec");
window.ui = SwaggerUIBundle({ url: "/specs/" + spec + ".json", dom_id: "#swagger-ui",
  presets: [SwaggerUIBundle.presets.apis], layout: "BaseLayout", deepLinking: false });
</script></body></html>`;
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".map": "application/json" };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (p === "/check.html") { res.writeHead(200, { "content-type": "text/html" }); return res.end(PAGE); }
  if (p === "/specs/oas3.json" || p === "/specs/swagger2.json") {
    res.writeHead(200, { "content-type": "application/json" });
    return res.end(JSON.stringify(p.includes("oas3") ? oas3 : swagger2));
  }
  const file = path.join(ROOT, path.normalize(p));
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "content-type": TYPES[path.extname(file)] || "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const origin = `http://127.0.0.1:${server.address().port}`;

// ---- headless Chrome over the DevTools protocol ----------------------------------------
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "scopes-chrome-"));
const chrome = spawn(findChrome(), [
  // --no-sandbox: the check already runs inside the operating-system sandbox
  "--headless=new", "--no-sandbox", "--disable-gpu", "--disable-crash-reporter", "--disable-breakpad",
  "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--disable-background-networking",
  "--disable-sync", "--hide-scrollbars", "--force-device-scale-factor=1", "--window-size=1200,900",
  `--user-data-dir=${profile}`, "--remote-debugging-port=0", "about:blank",
], { stdio: ["ignore", "ignore", "pipe"] });
let chromeErr = "";
chrome.stderr.on("data", (d) => (chromeErr += d));
function cleanup() {
  done = true;
  try { chrome.kill("SIGKILL"); } catch {}
  try { server.close(); } catch {}
  try { fs.rmSync(profile, { recursive: true, force: true }); } catch {}
}
process.on("exit", cleanup);
process.on("unhandledRejection", (e) => fail(String(e?.stack || e)));
process.on("uncaughtException", (e) => fail(String(e?.stack || e)));
setTimeout(() => fail("timed out"), 280_000);
chrome.on("exit", (code, sig) => { if (!done) fail(`Chrome stopped (${code ?? sig}): ${chromeErr.slice(-800)}`); });

let port;
for (let i = 0; i < 300 && !port; i++) {
  const f = path.join(profile, "DevToolsActivePort");
  if (fs.existsSync(f)) port = fs.readFileSync(f, "utf8").split("\n")[0].trim() || undefined;
  if (!port) await sleep(100);
}
if (!port) fail(`Chrome did not start: ${chromeErr.slice(-500)}`);
const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
const page = targets.find((t) => t.type === "page");
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
let nextId = 1;
const pending = new Map();
ws.onmessage = (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject } = pending.get(msg.id);
    pending.delete(msg.id);
    msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result);
  }
};
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = nextId++;
  const timer = setTimeout(() => { pending.delete(id); reject(new Error(`no answer from Chrome to ${method}`)); }, 20_000);
  pending.set(id, { resolve: (v) => { clearTimeout(timer); resolve(v); }, reject: (e) => { clearTimeout(timer); reject(e); } });
  ws.send(JSON.stringify({ id, method, params }));
});
const evaluate = async (expr) => {
  const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true, userGesture: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result.value;
};
const waitFor = async (expr, what, ms = 60_000) => {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    try { if (await evaluate(expr)) return; } catch {}
    await sleep(200);
  }
  let state = "";
  try { state = await evaluate(`location.href + " | " + document.querySelectorAll(".opblock").length + " operations | " + (document.body.innerText || "").replace(/\\s+/g, " ").slice(0, 300)`); } catch (e) { state = String(e); }
  fail(`waited ${ms / 1000}s for ${what} (page: ${state})`);
};
const click = async (x, y) => {
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", x, y });
  await send("Input.dispatchMouseEvent", { type: "mousePressed", x, y, button: "left", clickCount: 1 });
  await send("Input.dispatchMouseEvent", { type: "mouseReleased", x, y, button: "left", clickCount: 1 });
  await sleep(400);
};
const clickEl = async (elExpr, what) => {
  const box = await evaluate(`(() => { const el = (${elExpr}); if (!el) return null;
    el.scrollIntoView({ block: "center" }); const r = el.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`);
  if (!box) fail(`could not find ${what}`);
  await click(box.x, box.y);
};
await send("Page.enable");
await send("Runtime.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1200, height: 900, deviceScaleFactor: 1, mobile: false });

// helpers that run in the page: find an operation row by its method and path as shown
const H = `
  const norm = (s) => (s || "").replace(/[\\s,\\u200b]+/g, " ").trim();
  const ops = () => [...document.querySelectorAll(".opblock")];
  const label = (op) => norm(op.querySelector(".opblock-summary-method")?.textContent) + " " +
    norm(op.querySelector(".opblock-summary-path")?.textContent).replace(/ /g, "");
  const findOp = (k) => ops().find((op) => label(op) === k);
`;
const load = async (spec) => {
  await send("Page.navigate", { url: `${origin}/check.html?spec=${spec}` });
  await waitFor(`(() => { ${H} return ops().length === 6 && !!document.querySelector(".btn.authorize"); })()`, `the ${spec} operations`);
  await sleep(500);
};
const opHtml = (k) => evaluate(`(() => { ${H} const op = findOp(${JSON.stringify(k)}); return op ? op.outerHTML : null; })()`);
const toggle = async (k) => clickEl(`(() => { ${H} return findOp(${JSON.stringify(k)}).querySelector(".opblock-summary-control"); })()`, `the summary of ${k}`);

// What the operation row shows beyond stock's method, path and summary, plus where each word is.
const extra = (k) => evaluate(`(() => { ${H}
  const op = findOp(${JSON.stringify(k)}); if (!op) return { missing: true };
  const sum = op.querySelector(".opblock-summary");
  const known = [".opblock-summary-control", ".copy-to-clipboard", ".authorization__btn", ".view-line-link", ".opblock-control-arrow"];
  const words = [];
  const walk = document.createTreeWalker(sum, NodeFilter.SHOW_TEXT);
  for (let n; (n = walk.nextNode());) {
    if (known.some((s) => n.parentElement.closest(s))) continue;
    if (!n.textContent.trim()) continue;
    const range = document.createRange(); range.selectNodeContents(n);
    const r = range.getBoundingClientRect(); const cs = getComputedStyle(n.parentElement);
    const hit = r.width > 0 ? document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) : null;
    words.push({ text: n.textContent, w: r.width, h: r.height, top: r.top, bottom: r.bottom,
      shown: cs.visibility === "visible" && cs.display !== "none" && Number(cs.opacity) > 0 && r.width > 0 && r.height > 0,
      onTop: !!hit && (hit === n.parentElement || n.parentElement.contains(hit) || hit.contains(n.parentElement)) });
  }
  const sr = sum.getBoundingClientRect(); const pad = op.querySelector(".authorization__btn");
  const pr = pad && pad.getBoundingClientRect();
  return { text: norm(words.map((w) => w.text).join(" ")), words, sum: { top: sr.top, bottom: sr.bottom },
    padlock: pad ? { label: pad.getAttribute("aria-label"), top: pr.top, bottom: pr.bottom, w: pr.width } : null };
})()`);


const dialogHtml = async (opener, what) => {
  await clickEl(opener, what);
  await waitFor(`!!document.querySelector(".dialog-ux .modal-ux")`, `the ${what} dialog`, 15_000);
  await sleep(300);
  const html = await evaluate(`document.querySelector(".dialog-ux").outerHTML`);
  await clickEl(`document.querySelector(".dialog-ux .close-modal")`, "the dialog's close button");
  await waitFor(`!document.querySelector(".dialog-ux")`, "the dialog to close", 15_000);
  return html;
};
const snapshot = async () => {
  const out = {};
  for (const spec of ["oas3", "swagger2"]) {
    await load(spec);
    for (const k of unchanged) {
      out[`${spec} ${k} collapsed`] = await opHtml(k);
      await toggle(k);
      await waitFor(`(() => { ${H} return findOp(${JSON.stringify(k)}).classList.contains("is-open") && !!findOp(${JSON.stringify(k)}).querySelector(".opblock-body"); })()`, `${k} to expand`);
      await sleep(300);
      out[`${spec} ${k} expanded`] = await opHtml(k);
      await toggle(k);
      await waitFor(`(() => { ${H} return !findOp(${JSON.stringify(k)}).classList.contains("is-open"); })()`, `${k} to collapse`);
    }
    out[`${spec} Authorize dialog`] = await dialogHtml(`document.querySelector(".btn.authorize")`, "Authorize");
    out[`${spec} GET /inventory padlock dialog`] = await dialogHtml(`(() => { ${H} return findOp("GET /inventory").querySelector(".authorization__btn"); })()`, "GET /inventory padlock");
    out[`${spec} POST /pets padlock dialog`] = await dialogHtml(`(() => { ${H} return findOp("POST /pets").querySelector(".authorization__btn"); })()`, "POST /pets padlock");
  }
  return out;
};

if (mode === "record" || mode === "unchanged") {
  const got = await snapshot();
  if (mode === "record") {
    fs.writeFileSync(BASELINE, JSON.stringify(got, null, 1) + "\n");
    console.log(`recorded ${Object.keys(got).length} stock DOM snapshots in ${BASELINE}`);
    cleanup(); process.exit(0);
  }
  const base = JSON.parse(fs.readFileSync(BASELINE, "utf8"));
  const bad = [];
  for (const [k, html] of Object.entries(base)) {
    if (got[k] !== html) {
      const a = got[k] || ""; let i = 0;
      while (i < a.length && a[i] === html[i]) i++;
      bad.push(`${k}: differs from stock at char ${i}: stock "${html.slice(Math.max(0, i - 60), i + 80)}" vs now "${a.slice(Math.max(0, i - 60), i + 80)}"`);
    }
  }
  if (bad.length) fail(bad.join("\n"));
  console.log(`ok: ${Object.keys(base).length} DOM snapshots equal stock v5.36.0 (no-security and apiKey-only operations collapsed and expanded, Authorize and padlock dialogs; OpenAPI 3.0 and Swagger 2.0)`);
  cleanup(); process.exit(0);
}

// ---- narrow ----
if (mode === "narrow") {
  await send("Emulation.setDeviceMetricsOverride", { width: 375, height: 812, deviceScaleFactor: 1, mobile: false });
  for (const spec of ["oas3", "swagger2"]) {
    await load(spec);
    for (const [k, want] of Object.entries(expected)) {
      await evaluate(`(() => { ${H} findOp(${JSON.stringify(k)}).scrollIntoView({ block: "center" }); })()`);
      await sleep(150);
      const e = await extra(k);
      if (e.missing) fail(`${spec}: no operation ${k}`);
      if (e.text !== want) fail(`${spec} ${k}: it shows "${e.text}", expected "${want}"`);
      for (const w of e.words) {
        if (!w.shown || !w.onTop) fail(`${spec} ${k}: "${w.text}" cannot be seen`);
        if (w.top < e.sum.top - 1 || w.bottom > e.sum.bottom + 1) fail(`${spec} ${k}: "${w.text}" spills out of the operation row`);
      }
      const lines = await evaluate(`(() => { ${H} const el = findOp(${JSON.stringify(k)}).querySelector(".opblock-summary-path");
        return Math.round(el.getBoundingClientRect().height / (parseFloat(getComputedStyle(el).fontSize) * 1.2)); })()`);
      if (lines > 1) fail(`${spec} ${k}: the path is squeezed into ${lines} lines`);
    }
    console.log(`ok ${spec}: at 375px every path is on one line and the scopes are visible`);
  }
  cleanup(); process.exit(0);
}

// ---- shown ----
for (const spec of ["oas3", "swagger2"]) {
  await load(spec);
  for (const state of ["collapsed", "expanded"]) {
    for (const [k, want] of Object.entries(expected)) {
      await evaluate(`(() => { ${H} findOp(${JSON.stringify(k)}).scrollIntoView({ block: "center" }); })()`);
      await sleep(150);
      const e = await extra(k);
      if (e.missing) fail(`${spec}: no operation ${k}`);
      if (!e.padlock) fail(`${spec} ${state} ${k}: the padlock is gone`);
      if (e.text !== want) fail(`${spec} ${state} ${k}: next to the padlock it shows "${e.text}", expected "${want}"`);
      for (const w of e.words) {
        if (!w.shown) fail(`${spec} ${state} ${k}: "${w.text}" is in the page but not visible`);
        if (!w.onTop) fail(`${spec} ${state} ${k}: "${w.text}" is covered by something else`);
        if (w.top < e.sum.top - 1 || w.bottom > e.sum.bottom + 1) fail(`${spec} ${state} ${k}: "${w.text}" spills out of the operation row`);
      }
    }
    // operations that must not show anything extra
    for (const k of unchanged) {
      const e = await extra(k);
      if (e.text) fail(`${spec} ${state} ${k}: shows "${e.text}" but should show nothing extra`);
    }
    if (state === "collapsed") {
      for (const k of Object.keys(expected)) {
        await toggle(k);
        await waitFor(`(() => { ${H} return findOp(${JSON.stringify(k)}).classList.contains("is-open"); })()`, `${k} to expand`);
      }
      await sleep(300);
    }
  }
  console.log(`ok ${spec}: ${Object.entries(expected).map(([k, v]) => `${k} -> "${v}"`).join("; ")} (visible, collapsed and expanded)`);
}
cleanup();
process.exit(0);
