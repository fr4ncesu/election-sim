// The Worker bridge (v1.69, P-5): Pyodide in a module Web Worker. The engine runs here, never on the page's thread.
// Protocol (all messages are plain objects; requests and answers travel as JSON strings or plain values):
//   page -> worker  {type:"init", indexURL, bundleURL, path:"auto"|"jspi"|"replay"}
//                   {type:"start", preset, seed, text, answers}   answers: a save's answers (replayed silently)
//                   {type:"answer", value}                         the page's answer to the open request
//                   {type:"save"}
//                   v1.70 (P-6a): {type:"play", cfg}   a live game: cfg {preset, seed, contingency, settings, answers, removals}
//                   v1.75: {type:"convert", cfg}   a save from before v1.74, converted (play.convert) -> {type:"converted", save}
//                   {type:"remove", how}                  Remove the President (resigns | incapacitated | dies), queued at
//                                                         the open request; it takes effect at the next turn of the year
//   worker -> page  {type:"ready", path, jspi, ms:{load, engine, total}, heapMB}
//                   {type:"request", n, payload}                   payload: the request as a JSON string
//                   {type:"done", summary, hashes, heapMB}
//                   {type:"saved", save}   {type:"pass", n, ms}   (replay: one re-run's time)   {type:"error", message}
let py = null, bridge = null, path = "jspi", jspi = false;
let game = null;          // {preset, seed, text, answers: [...], hashes: [...], resolve}; live play: also cfg, removals
let play = null;          // v1.70: live play's module (ui/bridge/play.py), imported on the first live game

const post = (m) => self.postMessage(m);
const heapMB = () => (py && py._module && py._module.HEAP8) ? +(py._module.HEAP8.length / 1048576).toFixed(1) : null;

async function init(m) {
  const t0 = performance.now();
  const { loadPyodide } = await import(m.indexURL + "pyodide.mjs");
  py = await loadPyodide({ indexURL: m.indexURL });
  const t1 = performance.now();
  const bundle = await (await fetch(m.bundleURL)).json();
  for (const [p, src] of Object.entries(bundle.files)) {
    const dir = p.split("/").slice(0, -1).join("/");
    if (dir) py.FS.mkdirTree("/home/pyodide/" + dir);
    py.FS.writeFile("/home/pyodide/" + p, src);
  }
  py.runPython("import sys\nif '/home/pyodide' not in sys.path: sys.path.insert(0, '/home/pyodide')\nimport bridge");
  bridge = py.globals.get("bridge");
  jspi = typeof WebAssembly.Suspending === "function";
  path = m.path === "replay" || (m.path !== "jspi" && !jspi) ? "replay" : "jspi";
  if (path === "jspi" && !jspi) throw new Error("this browser has no JSPI; use the replay path");
  const t2 = performance.now();
  post({ type: "ready", path, jspi, tree: bundle.tree, ms: { load: Math.round(t1 - t0), engine: Math.round(t2 - t1), total: Math.round(t2 - t0) }, heapMB: heapMB() });
}

function ask(s) {                       // JSPI: Python waits on this promise through run_sync
  const n = game.answers.length;
  post({ type: "request", n, payload: s });
  return new Promise((res) => { game.resolve = res; });
}

function cfgOf(g) { return JSON.stringify(Object.assign({}, g.cfg, { answers: g.answers, removals: g.removals })); }
async function startPlayJspi() {
  const g = game;
  const out = await play.play_jspi.callPromising(cfgOf(g), ask, () => JSON.stringify(g.removals));
  finish(JSON.parse(out));
}
function playPass() {                   // live play's replay pass: as replayPass, with the removals
  const g = game, t0 = performance.now();
  const r = JSON.parse(play.play_json(cfgOf(g)));
  post({ type: "pass", n: g.answers.length, ms: Math.round(performance.now() - t0) });
  const prev = g.hashes;
  for (let i = 0; i < Math.min(prev.length, r.hashes.length); i++)
    if (prev[i] !== r.hashes[i]) throw new Error(`replay diverged at request ${i}`);
  g.hashes = r.hashes;
  if (r.state === "done") return finish(r);
  post({ type: "request", n: g.answers.length, payload: JSON.stringify(r.data) });
}

async function startJspi() {
  const g = game;
  const out = await bridge.play_jspi.callPromising(g.preset, g.seed, JSON.stringify(g.answers), g.text, ask);
  finish(JSON.parse(out));
}

function replayPass() {                 // replay: run from the seed with the answers so far, to the next request
  const g = game, t0 = performance.now();
  const r = JSON.parse(bridge.play_json(g.preset, g.seed, JSON.stringify(g.answers), g.text));
  post({ type: "pass", n: g.answers.length, ms: Math.round(performance.now() - t0) });
  const prev = g.hashes;
  for (let i = 0; i < Math.min(prev.length, r.hashes.length); i++)
    if (prev[i] !== r.hashes[i]) throw new Error(`replay diverged at request ${i}`);
  g.hashes = r.hashes;
  if (r.state === "done") return finish(r);
  post({ type: "request", n: g.answers.length, payload: JSON.stringify(r.data) });
}

let lastSave = null;      // v1.70: a finished live game stays saveable
function finish(r) {
  const s = r.data;
  if (game.live) lastSave = Object.assign({}, game.cfg, { answers: game.answers.slice(), removals: game.removals.slice() });
  if (game.text) s.answers = undefined;
  post({ type: "done", summary: s, hashes: r.hashes, heapMB: heapMB() });
  game = null;
}

self.onmessage = async (e) => {
  const m = e.data;
  try {
    if (m.type === "init") return await init(m);
    if (m.type === "start") {
      game = { preset: m.preset, seed: m.seed | 0, text: !!m.text, answers: (m.answers || []).slice(), hashes: [], resolve: null };
      return path === "jspi" ? await startJspi() : replayPass();
    }
    if (m.type === "play") {
      if (!play) { py.runPython("import play"); play = py.globals.get("play"); }
      const c = m.cfg;
      lastSave = null;
      // v1.75 (Fix3 §7 item 1): every save stamped with this build; a converted save's answers under v1.73's rules kept
      const cf = { preset: c.preset, seed: c.seed | 0, contingency: c.contingency || 1, settings: c.settings || {}, build: play.BUILD };
      if (c.legacy) cf.legacy = c.legacy;
      // v1.77 (R3, R12): a save made before v1.77 replays its own answers under v1.76's convention rules
      const bv = String(c.build || '').replace(/^v/, '').split('-')[0].split('.').map(Number);
      const pre77 = (c.answers || []).length && (!c.build || bv[0] < 1 || (bv[0] === 1 && bv[1] < 77));
      if (pre77 && !(c.legacy && c.legacy.r77 !== undefined)) cf.legacy = Object.assign({}, c.legacy || {}, { r77: c.answers.length });
      // v1.78 (the identity build): a save made before v1.78 replays under v1.77's rules: no v1.78 question for its answers,
      // and the engine's v1.78 pieces off for the whole game (play.game reads legacy.id78)
      const pre78 = (c.answers || []).length && (!c.build || bv[0] < 1 || (bv[0] === 1 && bv[1] < 78));
      if (pre78 && !(c.legacy && c.legacy.id78 !== undefined)) cf.legacy = Object.assign({}, cf.legacy || c.legacy || {}, { r78: c.answers.length, id78: 1 });
      // v1.83 (page fix A, fault c): every later build's keys too (play.legacy_keys: id79 to nom82, and the program pick's),
      // from the save's own stamp; the save's own keys win. Before v1.83 a save made before v1.79 replayed with those pieces on.
      if ((c.answers || []).length) cf.legacy = Object.assign({}, JSON.parse(play.legacy_json(c.build || '', c.answers.length)), cf.legacy || c.legacy || {});
      if (c.hist_at !== undefined && c.hist_at !== null) cf.hist_at = c.hist_at;   // v1.75: a loaded game's first question carries its past files
      game = { preset: c.preset, seed: c.seed | 0, text: false, live: true, cfg: cf,
               answers: (c.answers || []).slice(), removals: (c.removals || []).slice(), hashes: [], resolve: null };
      return path === "jspi" ? await startPlayJspi() : playPass();
    }
    if (m.type === "convert") {   // v1.75: an old save, converted before it is played
      if (!play) { py.runPython("import play"); play = py.globals.get("play"); }
      return post({ type: "converted", save: JSON.parse(play.convert_json(JSON.stringify(m.cfg))) });
    }
    if (m.type === "remove") {
      if (!game || !game.live) throw new Error("no live game");
      game.removals.push([game.answers.length, m.how]);
      return post({ type: "removal", k: game.answers.length, how: m.how });
    }
    if (m.type === "answer") {
      if (!game) throw new Error("no game is waiting");
      game.answers.push(m.value);
      if (path === "jspi") { const r = game.resolve; game.resolve = null; return r(JSON.stringify(m.value)); }
      return game.live ? playPass() : replayPass();
    }
    if (m.type === "save") {
      if (game && game.live) return post({ type: "saved", save: Object.assign({}, game.cfg, { answers: game.answers.slice(), removals: game.removals.slice() }) });
      if (!game && lastSave) return post({ type: "saved", save: lastSave });
      return post({ type: "saved", save: game ? { preset: game.preset, seed: game.seed, text: game.text, answers: game.answers.slice() } : null });
    }
  } catch (err) {
    post({ type: "error", message: String(err && err.message || err) });
  }
};
