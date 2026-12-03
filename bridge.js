// The page's side of the Worker bridge (v1.69, P-5). The page never runs the engine: it posts answers and
// receives requests. P-6 wires the screens to this; here only the test page uses it.
//   const b = new CWBridge({workerURL, indexURL, bundleURL, path});   await b.ready;
//   b.onrequest = (req, raw) => b.answer(req.suggested);              b.ondone = (summary) => ...
//   b.start("historical", 7);   const save = await b.save();   b.start(save.preset, save.seed, {answers: save.answers});
class CWBridge {
  constructor(o) {
    this.w = new Worker(o.workerURL || "worker.mjs", { type: "module" });
    this.onrequest = null; this.ondone = null; this.onpass = null; this.onerror = null; this.onremoval = null;
    this.info = null; this._saved = null;
    this.ready = new Promise((res, rej) => { this._ready = res; this._fail = rej; });
    this.w.onmessage = (e) => this._msg(e.data);
    this.w.onerror = (e) => this._err(e.message || "the worker failed to load");
    this.w.postMessage({ type: "init", indexURL: o.indexURL, bundleURL: o.bundleURL, path: o.path || "auto" });
  }
  _err(m) { if (!this.info) this._fail(new Error(m)); if (this.onerror) this.onerror(m); }
  _msg(m) {
    if (m.type === "ready") { this.info = m; return this._ready(m); }
    if (m.type === "request") return this.onrequest && this.onrequest(JSON.parse(m.payload), m.payload, m.n);
    if (m.type === "done") return this.ondone && this.ondone(m.summary, m.hashes, m.heapMB);
    if (m.type === "pass") return this.onpass && this.onpass(m.n, m.ms);
    if (m.type === "removal") return this.onremoval && this.onremoval(m.k, m.how);
    if (m.type === "saved") { const r = this._saved; this._saved = null; return r && r(m.save); }
    if (m.type === "converted") { const r = this._conv; this._conv = null; return r && r(m.save); }   // v1.75: an old save
    if (m.type === "error") return this._err(m.message);
  }
  start(preset, seed, o = {}) { this.w.postMessage({ type: "start", preset, seed, text: !!o.text, answers: o.answers || [] }); }
  play(cfg) { this.w.postMessage({ type: "play", cfg }); }                 // v1.70 (P-6a): a live game
  remove(how) { this.w.postMessage({ type: "remove", how }); }              // v1.70: Remove the President
  // v1.75 (Fix3 §7 item 1): a save from before v1.74, converted to this build (the single-bill asks answered "push it")
  convert(cfg) { return new Promise((res) => { this._conv = res; this.w.postMessage({ type: "convert", cfg }); }); }
  answer(value) { this.w.postMessage({ type: "answer", value: value === undefined ? null : value }); }
  save() { return new Promise((res) => { this._saved = res; this.w.postMessage({ type: "save" }); }); }
  stop() { this.w.terminate(); }
}
if (typeof window !== "undefined") window.CWBridge = CWBridge;
