/* Shared engine for the Arnstack explainers.
 * Every visual is a pure function of one clock, so a scene can be played, paused, skipped to or
 * rendered at an exact time (window.__explainer.setT) without drifting.
 * Each explainer supplies its text, its scenes and a build(api) function that lays out the diagram.
 */
(() => {
"use strict";
const NS = "http://www.w3.org/2000/svg";
const clamp = x => Math.max(0, Math.min(1, x));
const ease = x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
const INF = 1e12;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

const ICON = {
  ai: "M0-12 3-3 12 0 3 3 0 12-3 3-12 0-3-3Z",
  server: "M-10-10H10V-2H-10ZM-10 2H10V10H-10ZM-6-6h2M-6 6h2",
  window: "M-12-9H12V9H-12ZM-12-3H12M-8-6h1",
  test: "M-4-11H4M-3-11V-2L-10 10H10L3-2V-11",
  ops: "M-9-3A10 10 0 0 1 7-7M7-7 8-12M7-7 2-6M9 3A10 10 0 0 1-7 7M-7 7-8 12M-7 7-2 6",
  merge: "M-11-10C-5-8 0-4 0 3M11-10C5-8 0-4 0 3M0 3V12",
  funnel: "M-11-9H11L3 0V9L-3 6V0Z",
  stage: "M-10-6H4V8H-10ZM-4-10H10V4",
  person: "M-4-5a4 4 0 1 0 8 0a4 4 0 1 0-8 0M-8 10Q0-3 8 10",
  globe: "M-11 0a11 11 0 1 0 22 0a11 11 0 1 0-22 0M-11 0H11M0-11C-8-4-8 4 0 11M0-11C8-4 8 4 0 11",
  eye: "M-12 0Q0-11 12 0Q0 11-12 0ZM-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0",
  layers: "M-9-4 0-9 9-4 0 1ZM-9 1 0 6 9 1M-9 6 0 11 9 6",
  doc: "M-8-11H3L9-5V11H-8ZM3-11V-5H9M-4 0H5M-4 5H5",
  list: "M-10-8H10M-10 0H10M-10 8H4",
  check: "M-10 1 -3 8 10-8",
  bug: "M-5-4a5 6 0 1 0 10 0a5 6 0 1 0-10 0M0-10V-4M-9-6 -5-4M9-6 5-4M-10 3H-5M10 3H5M-9 10-5 6M9 10 5 6",
  pr: "M-8-9a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M-8 9a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M8 9a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M-5.5-6.5V6.5M10.5 6.5V-3H3M6-6 3-3 6 0",
  mail: "M-11-8H11V8H-11ZM-11-8 0 1 11-8",
  seal: "M0-11 3-7 8-8 8-3 12 0 8 3 8 8 3 7 0 11-3 7-8 8-8 3-12 0-8-3-8-8-3-7Z",
  git: "M-8-9a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M-8 9a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M-5.5-6.5V6.5M-5.5 0C-5.5-4 5-2 5 3",
};

function start(cfg) {
  const root = document.documentElement;
  try {
    const theme = localStorage.getItem("theme");
    if (theme === "dark") root.classList.add("dark");
    else if (theme === "light") root.classList.add("light");
  } catch {}
  // The docs site embeds an explainer in a frame (?embed) and shares its light/dark choice.
  const embed = new URLSearchParams(location.search).has("embed");
  if (embed) root.classList.add("embed");
  addEventListener("storage", e => {
    if (e.key !== "theme") return;
    root.classList.toggle("dark", e.newValue === "dark");
    root.classList.toggle("light", e.newValue === "light");
  });
  const reduce = matchMedia("(prefers-reduced-motion:reduce)");
  const SC = cfg.scenes;
  const S = []; let TOTAL = 0;
  SC.forEach(s => { S.push(TOTAL); TOTAL += s[2] * 1000; });
  const at = (i, s) => S[i] + s * 1000;
  const sceneAt = t => { let i = 0; while (i < S.length - 1 && t >= S[i + 1]) i++; return i; };

  const app = document.getElementById("app");
  const vb = cfg.viewBox || [760, 690];
  app.innerHTML = `<div class="wrap">
  <div class="top"><p class="eyebrow"><i></i>Arnstack explainer</p><a href="../">&larr; Arnstack docs</a></div>
  <h1>${cfg.title}</h1>
  <p class="lede">${cfg.lede}</p>
  <div class="stage">
  <svg id="svg" viewBox="0 0 ${vb[0]} ${vb[1]}" role="img" aria-labelledby="svgT svgD" preserveAspectRatio="xMidYMid meet">
    <title id="svgT">${esc(cfg.svgTitle)}</title>
    <desc id="svgD">${esc(cfg.svgDesc)}</desc>
    <defs>
      <pattern id="mesh" width="64" height="36" patternUnits="userSpaceOnUse"><path d="M0 0L64 36M64 0L0 36" stroke="currentColor" opacity=".07" fill="none"/></pattern>
      <radialGradient id="fade"><stop offset=".45" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></radialGradient>
      <mask id="floor"><ellipse cx="${vb[0] / 2}" cy="${vb[1] / 2}" rx="${vb[0] / 2}" ry="${vb[1] / 2}" fill="url(#fade)"/></mask>
    </defs>
    <rect width="${vb[0]}" height="${vb[1]}" fill="url(#mesh)" mask="url(#floor)" style="color:var(--ink)"/>
    <g id="geo" style="visibility:hidden"></g>
    <g id="lines"></g>
    <g id="nodes"></g>
    <g id="pkts"></g>
    <g id="pops"></g>
  </svg>
  </div>
  <div class="panel" aria-live="polite" aria-atomic="true">
    <p class="step" id="stepNo"></p>
    <h2 id="stepLabel"></h2>
    <p class="cap" id="cap"></p>
  </div>
  <div class="controls" role="group" aria-label="Playback controls">
    <button class="btn" id="prev" type="button" aria-label="Previous scene"><svg viewBox="0 0 16 16"><path d="M12 3 5 8l7 5zM3 3v10"/></svg><span class="lbl">Back</span></button>
    <button class="btn main" id="play" type="button" aria-label="Pause"><svg id="playIc" viewBox="0 0 16 16"></svg><span class="lbl" id="playTx">Pause</span></button>
    <button class="btn" id="next" type="button" aria-label="Next scene"><span class="lbl">Next</span><svg viewBox="0 0 16 16"><path d="m4 3 7 5-7 5zM13 3v10"/></svg></button>
    <button class="btn" id="replay" type="button" aria-label="Replay from the start"><svg viewBox="0 0 16 16"><path d="M13.5 8a5.5 5.5 0 1 1-1.8-4.1M13 2v3.5H9.5"/></svg><span class="lbl">Replay</span></button>
    <span class="hint">space = play/pause &middot; arrows = back/next</span>
  </div>
  <ol class="segs" id="segs" aria-label="Scene progress"></ol>
  <ol class="chain" id="chain" aria-label="The whole journey">${cfg.chain.map(c => `<li${c.loop ? ' class="loop"' : ""}><b>${esc(c.t)}</b></li>`).join("")}</ol>
  <noscript><p>${cfg.noscript}</p></noscript>
</div>`;

  const $ = s => document.querySelector(s);
  const E = (tag, a, p) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };

  const fns = [];
  const gGeo = $("#geo"), gLines = $("#lines"), gNodes = $("#nodes"), gPk = $("#pkts"), gPops = $("#pops");
  const geoC = {};
  function geo(d) { return geoC[d] || (() => { const el = E("path", { d, fill: "none" }, gGeo); return geoC[d] = { el, len: el.getTotalLength() }; })(); }

  /* A group that fades in at T, fades out at U (optional) and dims when the current scene is not in `hot`. */
  function L(T, hot, parent = gNodes, U) {
    const o = E("g", {}, parent), i = E("g", { class: "dm" }, o); let ld = null, lo = -1;
    fns.push((t, sc) => {
      let op = T == null ? 1 : clamp((t - T) / 450);
      if (U != null) op = Math.min(op, 1 - clamp((t - U) / 450));
      if (op !== lo) { o.style.opacity = op; lo = op; }
      const d = !!hot && !hot.includes(sc); if (d !== ld) { i.classList.toggle("dim", d); ld = d; }
    });
    return i;
  }
  function line(d, T, dur, hot, cls = "", o = {}) {
    const g = L(null, hot, gLines, o.U), len = geo(d).len;
    const p = E("path", { d, class: "ln " + cls }, g); p.style.strokeDasharray = len + " " + (len + 2);
    let f = null; if (o.flow !== false) { f = E("path", { d, class: "fl " + cls }, g); f.style.strokeDasharray = "5 15"; }
    if (o.tf) { p.setAttribute("transform", o.tf); f && f.setAttribute("transform", o.tf); }
    fns.push((t, sc) => {
      const q = clamp((t - T) / dur); p.style.strokeDashoffset = len * (1 - ease(q)); p.style.opacity = q > 0 ? 1 : 0;
      if (f) { const on = q >= 1 && (!hot || hot.includes(sc)); f.style.opacity = on ? 1 : 0; if (on) f.style.strokeDashoffset = -t * .02; }
    });
    return p;
  }
  function pk(d, T, dur, cls = "", type = "dot", rev = false) {
    const { el, len } = geo(d), g = E("g", { class: "pk " + cls, style: "display:none" }, gPk);
    let tr = null;
    if (type === "card") E("rect", { class: "card", x: -6, y: -7, width: 12, height: 14, rx: 2.5 }, g);
    else if (type === "doc") E("rect", { class: "card", x: -8, y: -10, width: 16, height: 20, rx: 2.5 }, g);
    else { tr = E("circle", { class: "tr", r: 3.5 }, g); E("circle", { r: 5 }, g); }
    let vis = false;
    fns.push(t => {
      const q = (t - T) / dur;
      if (q < 0 || q > 1) { if (vis) { g.style.display = "none"; vis = false; } return; }
      const f = ease(q), pt = el.getPointAtLength(len * (rev ? 1 - f : f));
      g.setAttribute("transform", "translate(" + pt.x + " " + pt.y + ")");
      if (tr) { const f2 = ease(clamp(q - .07)), p2 = el.getPointAtLength(len * (rev ? 1 - f2 : f2)); tr.setAttribute("cx", p2.x - pt.x); tr.setAttribute("cy", p2.y - pt.y); }
      if (!vis) { g.style.display = ""; vis = true; }
    });
    return T + dur;
  }
  const reg = {};
  /* o: icon, shape (c circle | d diamond | w window | p pill | sq square | none), label, sub, ly, r, T, U, hot, planned, text */
  function node(id, x, y, o) {
    const g = L(o.T ?? null, o.hot, gNodes, o.U), n = E("g", { class: "node" + (o.planned ? " planned" : "") + (o.optional ? " optional" : ""), transform: `translate(${x} ${y})` }, g);
    const r = o.r || 26;
    if (o.shape === "d") E("path", { class: "shape", d: `M0-${r + 4} ${r + 4} 0 0 ${r + 4} -${r + 4} 0Z` }, n);
    else if (o.shape === "w") E("rect", { class: "shape", x: -13, y: -12, width: 26, height: 24, rx: 7 }, n);
    else if (o.shape === "p") { const w = o.pw || 192; E("rect", { class: "shape", x: -w / 2, y: -26, width: w, height: 52, rx: 14 }, n); }
    else if (o.shape === "sq") E("rect", { class: "shape", x: -18, y: -18, width: 36, height: 36, rx: 9 }, n);
    else if (o.shape !== "none") E("circle", { class: "shape", r }, n);
    if (o.icon) { const ic = E("path", { class: "ic", d: ICON[o.icon] }, n); if (o.ix) ic.setAttribute("transform", `translate(${o.ix} 0)`); }
    if (o.shape === "w") E("path", { class: "ic", d: "M-5-3h.01M5-3h.01M-4 5H4", "stroke-width": 3 }, n);
    if (o.shape === "sq" && o.text) E("text", { class: "mini", y: 5 }, n).textContent = o.text;
    if (o.label && o.side) {
      const right = o.side === "r", x = (right ? 1 : -1) * (o.sx ?? r + 14), style = "text-anchor:" + (right ? "start" : "end");
      E("text", { class: "t", x, y: o.sy ?? -2, style }, n).textContent = o.label;
      if (o.sub) E("text", { class: "s", x, y: (o.sy ?? -2) + 19, style }, n).textContent = o.sub;
    } else if (o.label) {
      const ly = o.ly ?? r + 24;
      E("text", { class: "t", y: ly, x: o.lx || 0 }, n).textContent = o.label;
      if (o.sub) E("text", { class: "s", y: ly + 19, x: o.lx || 0 }, n).textContent = o.sub;
    }
    if (o.shape === "p" && o.text) E("text", { class: "o", x: o.tx ?? 16, y: 6, style: "font-size:17px" }, n).textContent = o.text;
    n.segs = []; reg[id] = n;
    fns.push(t => {
      let s = ""; for (const q of n.segs) if (t >= q[0] && t < q[1]) s = q[2];
      if (n._s !== s) { n._s = s; s ? n.setAttribute("data-st", s) : n.removeAttribute("data-st"); }
    });
    return n;
  }
  const st = (id, a, b, s) => reg[id].segs.push([a, b, s]);
  function pop(txt, x, y, a, b, cls = "", anchor = "end") {
    const e = E("text", { class: "pop " + cls, x, y, "text-anchor": anchor }, gPops); e.textContent = txt;
    fns.push(t => { e.style.opacity = clamp(Math.min((t - a) / 300, (b - t) / 300)); });
  }
  /* Static or timed text. Use for labels that are not tied to a node. */
  function text(txt, x, y, T, hot, cls = "cl", anchor = "middle", U) {
    const g = L(T, hot, gNodes, U); const e = E("text", { class: cls, x, y, "text-anchor": anchor }, g); e.textContent = txt; return e;
  }
  function chain(T, segs, cls = "ok", type = "dot") {
    let t = T; for (const s of segs) {
      const e = t + s.dur * 1000; pk(s.d, t, s.dur * 1000, s.cls || cls, s.type || type);
      if (s.node) st(s.node, e - 150, e + s.hold * 1000 || e + 700, s.st || "on"); t = e;
    }
    return t;
  }

  const api = { at, S, TOTAL, INF, E, L, line, pk, node, st, pop, text, chain, fns, clamp, ease, reg, geo, ICON, gNodes, gLines };
  cfg.build(api);

  /* ---------- renderer ---------- */
  let t = 0, playing = false, staticView = false, lastTs = 0, curScene = -1, raf = 0, dirty = true;
  const staticT = i => S[i] + SC[i][2] * 1000 * .92;
  const segsEl = $("#segs"), chainEls = [...document.querySelectorAll("#chain li")];
  SC.forEach((s, i) => {
    const li = document.createElement("li"), b = document.createElement("button");
    b.type = "button"; b.setAttribute("aria-label", "Go to scene " + (i + 1) + ": " + s[0]); b.innerHTML = "<span>" + (i + 1) + "</span>";
    b.onclick = () => seek(i); li.appendChild(b); segsEl.appendChild(li);
  });
  const segBtns = [...segsEl.querySelectorAll("button")];
  function setScene(i) {
    if (i === curScene) return; curScene = i;
    $("#stepNo").textContent = "Step " + (i + 1) + " of " + SC.length;
    $("#stepLabel").textContent = SC[i][0]; $("#cap").textContent = SC[i][1];
    segBtns.forEach((b, k) => { k === i ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current"); });
    chainEls.forEach((li, k) => li.classList.toggle("done", k < cfg.chainUpTo[i]));
  }
  function render() {
    const sc = sceneAt(t); setScene(sc);
    for (const f of fns) f(t, sc);
    segBtns.forEach((b, k) => b.style.setProperty("--p", k < sc ? 1 : k > sc ? 0 : clamp((t - S[sc]) / (SC[sc][2] * 1000))));
  }
  function frame(ts) {
    raf = 0;
    if (playing) { const dt = Math.min(100, ts - lastTs); lastTs = ts; t += dt; if (t >= TOTAL) { t = TOTAL - 1; playing = false; ui(); } render(); }
    else if (dirty) render();
    dirty = false;
    if (playing) raf = requestAnimationFrame(frame);
  }
  function kick() { dirty = true; if (!raf) { lastTs = performance.now(); raf = requestAnimationFrame(frame); } }
  const PLAY = '<path d="M4 2.5v11l9-5.5z"/>', PAUSE = '<path d="M5 3v10M11 3v10"/>';
  function ui() {
    const p = $("#play");
    if (reduce.matches) { p.hidden = true; $("#replay").querySelector(".lbl").textContent = "Restart"; return; }
    const ended = !playing && t >= TOTAL - 1;
    $("#playIc").innerHTML = playing ? PAUSE : PLAY;
    const lab = playing ? "Pause" : ended ? "Play again" : "Play";
    $("#playTx").textContent = lab; p.setAttribute("aria-label", lab);
  }
  function seek(i, andPlay) {
    i = Math.max(0, Math.min(SC.length - 1, i));
    if (playing || andPlay) { t = S[i]; staticView = false; if (andPlay) playing = true; }
    else { t = staticT(i); staticView = true; }
    setScene(i); ui(); kick();
  }
  function play() {
    if (reduce.matches) return;
    if (playing) { playing = false; ui(); kick(); return; }
    if (t >= TOTAL - 1) t = 0; else if (staticView) t = S[curScene];
    staticView = false; playing = true; ui(); kick();
  }
  $("#play").onclick = play;
  $("#replay").onclick = () => seek(0, !reduce.matches);
  $("#prev").onclick = () => seek(curScene - 1);
  $("#next").onclick = () => seek(curScene + 1);
  addEventListener("keydown", e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === "ArrowRight") { e.preventDefault(); seek(curScene + 1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); seek(curScene - 1); }
    else if (e.key === " " && !(e.target instanceof HTMLButtonElement)) { e.preventDefault(); reduce.matches ? seek(curScene + 1) : play(); }
  });
  reduce.addEventListener?.("change", () => { playing = false; ui(); seek(Math.max(curScene, 0)); });
  if (reduce.matches) seek(0);
  else { t = 0; playing = true; ui(); kick(); }
  if (embed && parent !== window && "ResizeObserver" in window) {
    const wrap = document.querySelector(".wrap");
    new ResizeObserver(() => parent.postMessage({ arnstackHeight: wrap.offsetHeight + 8 }, location.origin === "null" ? "*" : location.origin)).observe(wrap);
  }
  window.__explainer = {
    at: (i, f) => { playing = false; staticView = true; t = S[i] + f * SC[i][2] * 1000; ui(); kick(); },
    setT: ms => { playing = false; staticView = true; t = Math.max(0, Math.min(TOTAL - 1, ms)); render(); },
    seek, play, get t() { return t; }, TOTAL, S, scenes: SC.length,
  };
}
window.Explainer = { start };
})();
