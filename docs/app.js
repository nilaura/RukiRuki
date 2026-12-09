// RukiRuki site ❄ tabs, live status, games, showcases, recommendations, owner corner + shirayuki sounds
const API = "https://rukiruki.apps.bot-hosting.cloud";
const RAW = "https://raw.githubusercontent.com/nilaura/RukiRuki/main/";
const APP_ID = "1579710588408569878";
const INVITE = "https://discord.com/invite/XjuznVzQ6p";
const ADD = {
  server: `https://discord.com/oauth2/authorize?client_id=${APP_ID}&integration_type=0&scope=bot+applications.commands&permissions=8`,
  dm: `https://discord.com/oauth2/authorize?client_id=${APP_ID}&integration_type=1&scope=applications.commands`,
};
const LOADER_DEFAULT = `loadstring(game:HttpGet("${RAW}RukiLoader.luau"))()`;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/`([^`]+)`/g, "<code>$1</code>");
const safe = u => (typeof u === "string" && /^https:\/\//.test(u) ? u : "");
const lower = s => String(s ?? "").toLowerCase();

function ago(t, bare) {
  if (!t) return bare ? "a while" : "a while ago";
  const s = Math.max(0, Date.now() / 1000 - t);
  const u = [[31536000, "year"], [2592000, "month"], [604800, "week"], [86400, "day"], [3600, "hour"], [60, "min"]];
  for (const [n, w] of u) if (s >= n) { const k = Math.floor(s / n); return `${k} ${w}${k > 1 && w !== "min" ? "s" : ""}${bare ? "" : " ago"}`; }
  return bare ? "a moment" : "just now";
}
function toast(msg, bad) {
  const t = $("#toast");
  t.textContent = msg; t.classList.toggle("bad", !!bad); t.classList.add("show");
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 2600);
}

// ❄ sounds: the hub's own chimes + icy ones made right here in the browser (nothing extra to download)
const SFX = (() => {
  let ctx, master, echo, wind, ready = false, on = localStorage.getItem("ruki-sound") !== "off";
  const bufs = {}, files = { open: "open", close: "close", click: "click", toggle: "toggle", cmdOpen: "cmd_open", cmdClose: "cmd_close" };
  const N = n => 440 * Math.pow(2, (n - 69) / 12);
  function init() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC(); master = ctx.createGain(); master.gain.value = .55; master.connect(ctx.destination);
    const d = ctx.createDelay(); d.delayTime.value = .19; const fb = ctx.createGain(); fb.gain.value = .3;
    const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 5200; const wet = ctx.createGain(); wet.gain.value = .32;
    echo = ctx.createGain(); echo.connect(d); d.connect(lp); lp.connect(fb); fb.connect(d); lp.connect(wet); wet.connect(master);
    for (const [k, f] of Object.entries(files)) fetch(`assets/${f}.m4a`).then(r => r.arrayBuffer()).then(a => ctx.decodeAudioData(a)).then(b => (bufs[k] = b)).catch(() => {});
  }
  const unlock = () => { init(); if (ctx && ctx.state === "suspended") ctx.resume(); ready = !!ctx; };
  ["pointerdown", "keydown", "touchstart"].forEach(e => addEventListener(e, unlock, { passive: true }));
  function bell(f, t, dur = 1.1, vol = .16, wetOn = true) {
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), g2 = ctx.createGain();
    o.type = "sine"; o2.type = "triangle"; o.frequency.value = f; o2.frequency.value = f * 2.01; g2.gain.value = .22;
    o.connect(g); o2.connect(g2); g2.connect(g);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    g.connect(master); if (wetOn) g.connect(echo);
    o.start(t); o2.start(t); o.stop(t + dur + .05); o2.stop(t + dur + .05);
  }
  function hiss(t, dur, f1, f2, vol = .06, type = "bandpass") {
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur)), b = ctx.createBuffer(1, len, ctx.sampleRate), ch = b.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = b; f.type = type; f.Q.value = 1.1; f.frequency.setValueAtTime(f1, t); f.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dur * .25); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(master); g.connect(echo); s.start(t); s.stop(t + dur);
  }
  const play = (k, vol = .5) => { const b = bufs[k]; if (!b) return false; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; g.gain.value = vol; s.connect(g); g.connect(master); s.start(); return true; };
  const PENTA = [76, 78, 81, 83, 85, 88, 90, 93, 95, 97];
  const S = {
    hover: t => bell(N(100 + 2 * Math.floor(Math.random() * 3)), t, .16, .022, false),
    key: t => bell(N(96 + Math.floor(Math.random() * 4)), t, .06, .012, false),
    tab: t => [88, 92, 95, 100].forEach((n, i) => bell(N(n), t + i * .045, .7, .06)), // tsukishiro, a quick rising circle
    copy: t => { hiss(t, .15, 2500, 9500, .045); bell(N(105), t + .05, .5, .06); }, // shirafune, a little slice of ice
    success: t => { [85, 88, 92, 97].forEach((n, i) => bell(N(n), t + i * .07, 1.4, .075)); hiss(t + .05, .9, 6000, 12000, .02, "highpass"); }, // hakuren
    error: t => { hiss(t, .09, 1800, 500, .12, "lowpass"); bell(N(57), t, .25, .1, false); bell(N(52), t + .08, .3, .09, false); }, // ice cracking
    snow: t => { const n = PENTA[Math.floor(Math.random() * PENTA.length)]; bell(N(n), t, 1.2, .085); bell(N(n + 12), t + .09, .9, .035); },
    dance: t => { hiss(t, 1.3, 300, 9000, .045); [76, 83, 88, 92, 95, 100, 104].forEach((n, i) => bell(N(n), t + .1 + i * .06, 1.6, .065)); },
    whoosh: t => hiss(t, .32, 500, 2600, .045),
    open: t => play("open", .45) || S.tab(t), close: t => play("close", .4) || S.whoosh(t),
    click: t => play("click", .45) || bell(N(98), t, .08, .02, false), toggle: t => play("toggle", .45) || S.snow(t),
    cmdOpen: t => play("cmdOpen", .4) || S.tab(t), cmdClose: t => play("cmdClose", .4) || S.whoosh(t),
  };
  function fire(name) {
    if (!on || !ready || !ctx || ctx.state !== "running" || !S[name]) return;
    try { S[name](ctx.currentTime + .005); } catch (e) { /* a sound should never break the page */ }
  }
  function ambient(v) {
    unlock();
    if (!ctx) return;
    if (v && !wind) {
      const len = ctx.sampleRate * 4, b = ctx.createBuffer(1, len, ctx.sampleRate), ch = b.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) { last = (last + .02 * (Math.random() * 2 - 1)) / 1.02; ch[i] = last * 3.5; }
      const fade = Math.floor(ctx.sampleRate * .25); // smooth the loop seam
      for (let i = 0; i < fade; i++) { const k = i / fade; ch[i] = ch[i] * k + ch[len - fade + i] * (1 - k); }
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
      s.buffer = b; s.loop = true; s.loopEnd = (len - fade) / ctx.sampleRate; f.type = "bandpass"; f.frequency.value = 520; f.Q.value = .5; g.gain.value = 0;
      lfo.frequency.value = .07; lg.gain.value = 260; lfo.connect(lg); lg.connect(f.frequency);
      s.connect(f); f.connect(g); g.connect(master); s.start(); lfo.start();
      g.gain.linearRampToValueAtTime(.32, ctx.currentTime + 2);
      wind = { s, g, lfo };
    } else if (!v && wind) {
      const w = wind; wind = null;
      w.g.gain.linearRampToValueAtTime(0, ctx.currentTime + .8);
      setTimeout(() => { try { w.s.stop(); w.lfo.stop(); } catch (e) { } }, 900);
    }
  }
  return { fire, ambient, get on() { return on; }, set(v) { on = v; localStorage.setItem("ruki-sound", v ? "on" : "off"); if (!v) ambient(false); } };
})();

// soft hover chimes (mouse only, never spammy)
let lastHover = 0, lastEl = null;
addEventListener("pointerover", e => {
  if (e.pointerType !== "mouse") return;
  const el = e.target.closest(".btn, .tabs a, .fchip, .card, .gcard, .scard, .faq summary, .side a, .icon-btn");
  if (!el || el === lastEl) return;
  lastEl = el;
  const now = performance.now();
  if (now - lastHover > 70) { lastHover = now; SFX.fire("hover"); }
});
addEventListener("pointerout", e => { if (lastEl && !lastEl.contains(e.relatedTarget)) lastEl = null; });

// snow
(() => {
  const c = $("#snow");
  if (!c || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const x = c.getContext("2d");
  let w, h, dpr, flakes = [], run = true, raf = 0;
  const size = () => {
    dpr = Math.min(2, devicePixelRatio || 1);
    w = c.width = innerWidth * dpr; h = c.height = innerHeight * dpr;
    const n = Math.min(110, Math.round(innerWidth / (innerWidth < 700 ? 18 : 13)));
    flakes = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, r: (Math.random() * 1.9 + .5) * dpr,
      s: (Math.random() * .55 + .25) * dpr, d: Math.random() * 6.3, o: Math.random() * .55 + .25 }));
  };
  size(); addEventListener("resize", size);
  document.addEventListener("visibilitychange", () => { run = !document.hidden; cancelAnimationFrame(raf); if (run) raf = requestAnimationFrame(tick); });
  function tick() {
    if (!run) return;
    x.clearRect(0, 0, w, h); x.fillStyle = "#e3f0ff";
    for (const f of flakes) {
      f.y += f.s; f.d += .012; f.x += Math.sin(f.d) * .35 * dpr;
      if (f.y > h + 5) { f.y = -5; f.x = Math.random() * w; }
      x.globalAlpha = f.o; x.beginPath(); x.arc(f.x, f.y, f.r, 0, 6.3); x.fill();
    }
    raf = requestAnimationFrame(tick);
  }
  raf = requestAnimationFrame(tick);
})();

// links + buttons that live everywhere
$$("[data-add]").forEach(a => (a.href = ADD[a.dataset.add]));
$$('[data-link="discord"]').forEach(a => (a.href = INVITE));
const addMenu = $("#addMenu");
$("#addBtn").onclick = e => { e.stopPropagation(); addMenu.classList.toggle("open"); SFX.fire(addMenu.classList.contains("open") ? "cmdOpen" : "cmdClose"); };
addEventListener("click", e => { if (!e.target.closest(".addwrap") && addMenu.classList.contains("open")) addMenu.classList.remove("open"); });
const soundBtn = $("#soundBtn");
const paintSound = () => (soundBtn.textContent = SFX.on ? "🔔" : "🔕");
paintSound();
soundBtn.onclick = () => { SFX.set(!SFX.on); paintSound(); SFX.fire("toggle"); toast(SFX.on ? "sounds on ♡" : "sounds off"); };
$("#ambient").onchange = e => SFX.ambient(e.target.checked && SFX.on);
$("#secret").onclick = () => (location.hash = "#/owner");

document.addEventListener("click", e => {
  const b = e.target.closest("[data-copy], [data-copy-text]");
  if (b) {
    const src = b.dataset.copyText ?? ($(b.dataset.copy)?.textContent || "");
    navigator.clipboard.writeText(src).then(() => { toast("Copied ♡ now paste it in your executor"); SFX.fire("copy"); }, () => toast("Couldn't copy, select it by hand", true));
    return;
  }
  const z = e.target.closest("[data-zoom]");
  if (z) { openModal(`<img class="big" src="${esc(safe(z.dataset.zoom))}" alt="">`); return; }
  const v = e.target.closest("[data-vid]");
  if (v) { openVideo(v.dataset.vid, v.dataset.title || ""); return; }
  const j = e.target.closest('a[href^="#"]:not([href^="#/"])');
  if (j) { e.preventDefault(); document.getElementById(j.getAttribute("href").slice(1))?.scrollIntoView({ behavior: "smooth" }); }
});

// modal (videos + pics)
const modal = $("#modal");
function openModal(html) { $("#mbox").innerHTML = html; modal.classList.add("open"); SFX.fire("open"); document.body.style.overflow = "hidden"; }
function closeModal() {
  if (!modal.classList.contains("open")) return;
  modal.classList.remove("open"); SFX.fire("close"); document.body.style.overflow = "";
  setTimeout(() => { if (!modal.classList.contains("open")) $("#mbox").innerHTML = ""; }, 300);
}
modal.addEventListener("click", e => { if (e.target === modal || e.target.closest("[data-close]")) closeModal(); });
addEventListener("keydown", e => { if (e.key === "Escape") { closeModal(); addMenu.classList.remove("open"); } });
function openVideo(id, title) {
  if (!/^[\w-]{11}$/.test(id)) return;
  openModal(`<div class="vid"><iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0" title="${esc(title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>
    <div class="mtitle"><span>${esc(title)}</span><span><a class="btn sm" href="https://youtu.be/${id}" target="_blank" rel="noopener">YouTube ↗</a> <button class="btn sm" data-close>Close</button></span></div>`);
}

// reveal on scroll
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .1 });
const watchReveal = () => $$(".view.on .rv:not(.in)").forEach(e => io.observe(e));

// tabs (each one is its own page, no scrolling down to find stuff)
const VIEWS = ["home", "games", "showcases", "commands", "updates", "recommend", "owner"];
const ALIAS = { ask: "recommend", recommendations: "recommend", suggest: "recommend", docs: "commands", cmds: "commands", videos: "showcases", scripts: "games" };
const TITLES = { home: "RukiRuki ❄ your little snow spirit", games: "Games ❄ RukiRuki", showcases: "Showcases ❄ RukiRuki",
  commands: "Commands ❄ RukiRuki", updates: "Updates ❄ RukiRuki", recommend: "Recommend ❄ RukiRuki", owner: "Owner ❄ RukiRuki" };
let cur = null;
function moveInd() {
  const a = $("#tabs a.on"), ind = $("#tabs .ind");
  if (!ind) return;
  if (!a || !a.offsetWidth) { ind.style.width = "0"; return; }
  ind.style.left = a.offsetLeft + "px"; ind.style.width = a.offsetWidth + "px";
}
function route() {
  let v = location.hash.replace(/^#\/?/, "").split(/[/?#]/)[0].toLowerCase();
  v = ALIAS[v] || v;
  if (!VIEWS.includes(v)) v = "home";
  if (v === cur) return;
  const first = cur === null;
  cur = v;
  $$(".view").forEach(s => s.classList.toggle("on", s.dataset.view === v));
  $$("[data-tab]").forEach(a => a.classList.toggle("on", a.dataset.tab === v));
  document.body.classList.toggle("inner", v !== "home");
  document.title = TITLES[v];
  moveInd();
  if (!first) { scrollTo({ top: 0 }); SFX.fire("tab"); }
  if (v === "commands") initDocs();
  if (v === "updates") renderUpdates();
  if (v === "owner") initOwner();
  watchReveal();
}
addEventListener("hashchange", route);
addEventListener("resize", moveInd);
document.fonts?.ready.then(moveInd);
addEventListener("keydown", e => {
  if (e.key !== "/" || /input|textarea|select/i.test(document.activeElement?.tagName)) return;
  const q = { games: "#gq", showcases: "#sq", commands: "#cq" }[cur];
  if (q) { e.preventDefault(); $(q).focus(); }
});

// data: live from Rukia herself, or straight from github if she's asleep
let D = { games: { universal: [], games: [] }, shows: { items: [] }, times: {}, botlog: [], live: false };
async function getJSON(url, ms = 7000) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
  try { const r = await fetch(url, { signal: c.signal, cache: "no-store" }); if (!r.ok) throw new Error(r.status); return await r.json(); }
  finally { clearTimeout(t); }
}
function tidy() {
  D.games ||= {}; D.games.universal ||= []; D.games.games ||= []; D.shows ||= {}; D.shows.items ||= []; D.times ||= {};
}
async function load() {
  try {
    D = { ...(await getJSON(API + "/api/site")), live: true };
  } catch (e) {
    const fresh = Date.now();
    const [g, s] = await Promise.all([getJSON(RAW + "games.json?t=" + fresh).catch(() => null), getJSON(RAW + "showcases.json?t=" + fresh).catch(() => null)]);
    if (g) D.games = g;
    if (s) D.shows = s;
    D.live = false;
  }
  tidy();
  renderAll();
}
const entries = () => [...D.games.universal.map(e => ({ ...e, uni: true })), ...D.games.games];
const findEntry = id => entries().find(e => e.id === id);
const STL = { working: "working", updating: "updating", testing: "testing", patched: "patched" };
const scriptsTime = () => D.times.scripts || Math.max(0, ...entries().map(e => e.updated || 0)) || null;

function renderStatus() {
  const s = $("#status"), txt = $(".txt", s), up = !!(D.live && D.online);
  s.classList.toggle("on", up); s.classList.toggle("off", !up);
  txt.textContent = up ? `online · ${D.ping ?? "?"}ms` : "sleeping…";
  s.title = up ? `awake for ${ago(Date.now() / 1000 - (D.up || 0), true)} · in ${D.servers} servers` : "the bot isn't answering right now";
}
function renderTimes() {
  const t = { bot: D.times.bot || botTime, scripts: scriptsTime() };
  $$("[data-ago]").forEach(e => (e.textContent = t[e.dataset.ago] ? ago(t[e.dataset.ago], !!e.closest(".since2")) : "…"));
}
function renderAll() {
  renderStatus(); renderTimes();
  const set = (k, v) => $$(`[data-n="${k}"]`).forEach(e => (e.textContent = v));
  if (D.version) set("version", "v" + D.version);
  if (D.servers != null) set("servers", D.servers);
  const n = D.games.games.length;
  set("games", n ? `${n} game${n === 1 ? "" : "s"}` : "more games soon");
  $$("[data-loader]").forEach(e => (e.textContent = D.loader || D.games.loader || LOADER_DEFAULT));
  $("#miniGames").innerHTML = entries().slice(0, 8).map(e => `<span class="chip"><span class="badge st-${STL[e.status] ? e.status : "working"}" style="padding:0;background:none;border:0"></span>${esc(e.name)}</span>`).join("")
    || `<span class="chip">more games coming soon ♡</span>`;
  renderGames(); renderShows();
  if (cur === "updates") renderUpdates();
  if (cur === "owner" && ownerOn) renderOwner();
  watchReveal();
}
setInterval(renderTimes, 30000);
setInterval(async () => {
  if (document.hidden) return;
  try {
    const d = await getJSON(API + "/api/site", 6000);
    const changed = JSON.stringify(d.games) !== JSON.stringify(D.games) || JSON.stringify(d.shows) !== JSON.stringify(D.shows);
    D = { ...d, live: true }; tidy();
    changed ? renderAll() : (renderStatus(), renderTimes());
  } catch (e) { D.live = false; renderStatus(); }
}, 45000);

// games
let gFilter = "all";
function gameCard(e) {
  const st = STL[e.status] ? e.status : "working";
  const pics = (e.pics || []).map(safe).filter(Boolean);
  const thumb = safe(e.thumb) || pics[0] || "assets/splash.jpg";
  const url = e.root ? `https://www.roblox.com/games/${Number(e.root)}` : "";
  const sub = e.uni ? "works in every game" : esc(e.game_name || "Roblox");
  const text = lower([e.name, e.game_name, e.about, ...(e.features || [])].join(" "));
  return `<article class="gcard rv${e.uni ? " uni" : ""}" data-st="${st}" data-s="${esc(text)}">
    <div class="gthumb"><img src="${esc(thumb)}" alt="" loading="lazy"><span class="badge st-${st}">${STL[st]}</span></div>
    <div class="gbody">
      <div class="ghead"><img class="gicon" src="${esc(safe(e.icon) || "assets/icon.webp")}" alt="" loading="lazy"><div><h3>${esc(e.name)}</h3><small>v${esc(e.version || "?")} · ${sub} · updated ${ago(e.updated)}</small></div></div>
      ${e.note ? `<div class="note">⚠ ${esc(e.note)}</div>` : ""}
      ${e.about ? `<p>${esc(e.about)}</p>` : ""}
      ${(e.features || []).length ? `<ul class="feats">${e.features.slice(0, 8).map(f => `<li>${esc(f)}</li>`).join("")}</ul>` : ""}
      ${pics.length ? `<div class="shots">${pics.map(p => `<img src="${esc(p)}" data-zoom="${esc(p)}" alt="" loading="lazy">`).join("")}</div>` : ""}
      <div class="gbtns"><button class="btn sm main" data-copy-text="${esc(e.load || "")}">📋 Copy this script</button>${url ? `<a class="btn sm" href="${url}" target="_blank" rel="noopener">🎮 Play</a>` : ""}</div>
    </div></article>`;
}
function renderGames() {
  const list = entries();
  $("#ggrid").innerHTML = list.length ? list.map(gameCard).join("") + `<p class="empty hide" id="noGame"><span class="em">🔍</span>Nothing like that yet… <a class="grad" href="#/recommend">ask for it</a>?</p>`
    : `<div class="empty"><span class="em">❄</span>No game scripts yet, flusterchan is cooking.<br><a class="grad" href="#/recommend">Tell us which game you want first</a></div>`;
  filterGames();
}
function filterGames() {
  const q = lower($("#gq").value.trim());
  let shown = 0;
  $$("#ggrid .gcard").forEach(c => { const ok = (gFilter === "all" || c.dataset.st === gFilter) && (!q || c.dataset.s.includes(q)); c.classList.toggle("hide", !ok); if (ok) { shown++; c.classList.add("in"); } });
  $("#noGame")?.classList.toggle("hide", shown > 0);
}
$("#gq").addEventListener("input", filterGames);
$("#gf").addEventListener("click", e => {
  const b = e.target.closest(".fchip"); if (!b) return;
  gFilter = b.dataset.f; $$("#gf .fchip").forEach(x => x.classList.toggle("on", x === b)); SFX.fire("click"); filterGames();
});

// showcases (every link is its own card, keyed by its video id, so 2 links never turn into 1)
function showCard(x) {
  if (!/^[\w-]{11}$/.test(x.id)) return "";
  const tag = x.script ? findEntry(x.script) : null;
  const s = lower(`${x.title} ${x.author} ${tag ? tag.name : ""}`);
  return `<button class="scard rv" data-vid="${x.id}" data-title="${esc(x.title)}" data-s="${esc(s)}"><div class="sthumb"><img src="https://i.ytimg.com/vi/${x.id}/hqdefault.jpg" alt="" loading="lazy"><span class="play">▶</span></div>
    <div class="sinfo"><b>${esc(x.title || "showcase")}</b><small>${esc(x.author || "")}${tag ? ` · ❄ ${esc(tag.name)}` : ""}${x.added ? ` · ${ago(x.added)}` : ""}</small></div></button>`;
}
function renderShows() {
  const items = D.shows.items;
  $("#sgrid").innerHTML = items.length ? items.map(showCard).join("") + `<p class="empty hide" id="noShow"><span class="em">🔍</span>No showcase like that…</p>`
    : `<div class="empty"><span class="em">🎬</span>No showcases yet. They're coming, promise ♡</div>`;
  $("#showsLatest").innerHTML = items.slice(0, 3).map(showCard).join("");
  $("#homeShows").classList.toggle("hide", !items.length);
  filterShows();
}
function filterShows() {
  const q = lower($("#sq").value.trim());
  let shown = 0;
  $$("#sgrid .scard").forEach(c => { const ok = !q || c.dataset.s.includes(q); c.classList.toggle("hide", !ok); if (ok) { shown++; c.classList.add("in"); } });
  $("#noShow")?.classList.toggle("hide", shown > 0);
}
$("#sq").addEventListener("input", filterShows);

// updates
let rtLog = null, botJson = null, botTime = null;
const getBotJson = () => (botJson ||= getJSON("data/bot.json").catch(() => ({ commands: [], actions: [], modes: {}, botlog: [] })));
async function renderUpdates() {
  const bl = D.botlog?.length ? D.botlog : (await getBotJson()).botlog || [];
  const bt = D.times.bot || botTime;
  $("#botlog").innerHTML = bl.slice(0, 6).map((l, i) => `<div class="tli"><h4>v${esc(l.v)}${i === 0 && bt ? ` <small>${ago(bt)}</small>` : ""}</h4><ul>${l.lines.map(x => `<li>${md(x.replace(/^-\s*/, ""))}</li>`).join("")}</ul></div>`).join("")
    || `<div class="empty">Couldn't load the bot log right now.</div>`;
  if (!rtLog) {
    rtLog = [];
    try {
      const t = await (await fetch(RAW + "changelogs/RukiTranslate.txt?t=" + Date.now())).text();
      for (const m of t.matchAll(/<b>v([\d.]+)<\/b>\s*([\s\S]*?)(?=<b>v|$)/g)) {
        rtLog.push({ name: "RukiTranslate", v: m[1], t: 0, lines: m[2].split("\n").filter(x => x.trim().startsWith("-")).map(x => x.replace(/^\s*-\s*/, "")) });
        if (rtLog.length >= 3) break;
      }
    } catch (e) { }
  }
  const logs = [];
  for (const e of entries()) for (const l of e.log || []) logs.push({ name: e.name, v: l.v, t: l.t, lines: l.lines || [] });
  for (const r of rtLog) if (!logs.some(l => l.name === r.name && l.v === r.v)) logs.push(r);
  logs.sort((a, b) => (b.t || 0) - (a.t || 0));
  $("#scriptlog").innerHTML = logs.slice(0, 10).map(l => `<div class="tli"><h4>${esc(l.name)} v${esc(l.v)}${l.t ? ` <small>${ago(l.t)}</small>` : ""}</h4>${l.lines.length ? `<ul>${l.lines.slice(0, 8).map(x => `<li>${md(x)}</li>`).join("")}</ul>` : ""}</div>`).join("")
    || `<div class="empty">No script updates yet.</div>`;
  watchReveal();
}

// modes (a taste of how she talks in each one)
const MODE_LINES = {
  normal: "hm? oh, it's you. what do you need?",
  flirty: "you came back to talk to me again~ i knew you would",
  nurture: "come here. did you eat today? you're doing so well, okay?",
  mommy: "come here. did you eat today? you're doing so well, okay?",
  tsundere: "i-it's not like i was waiting for you or anything… baka",
};
const modeCards = modes => Object.entries(modes).map(([k, v]) => `<div class="card mode rv"><div class="big">${esc(v.emoji)}</div><h3>${esc(k)}</h3><p>${esc(v.desc)}</p>${MODE_LINES[k] ? `<div class="bubble">“${esc(MODE_LINES[k])}”</div>` : ""}</div>`).join("");
const HIDDEN = c => c.group === "owner" || String(c.group || "").startsWith("owner ") || ["postscript"].includes(c.name);
getBotJson().then(d => {
  if (d.modes && Object.keys(d.modes).length) $("#modes").innerHTML = modeCards(d.modes);
  const n = (d.commands || []).filter(c => !HIDDEN(c)).length;
  if (n) $$('[data-n="cmds"]').forEach(e => (e.textContent = n));
  if (d.actions?.length) $$('[data-n="actions"]').forEach(e => (e.textContent = d.actions.length));
  if (d.bot_t) { botTime = d.bot_t; renderTimes(); }
  watchReveal();
});

// commands
const CATS = [
  ["start", "🌙", "Rukia & you", "The basics: help, settings, modes, your profile and levels",
    ["help", "rukia", "mode", "settings", "profile", "rank", "lb", "daily", "give", "afk", "remind", "birthday", "status", "stats", "suggest", "changelog"]],
  ["interact", "💗", "Interact", "Hug, kiss, cuddle and 50+ more. Works on anyone, even Rukia herself",
    ["interact", "hug", "kiss", "cuddle", "pat", "holdhands", "dropkick", "slap", "beatup", "poke", "bite", "highfive", "cry", "blush", "pout", "marry", "divorce", "ship", "seduce", "thirst", "nsfwinteract", "neckbite", "lick", "spank", "hickey", "pindown", "lapsit"]],
  ["scripts", "❄", "Scripts", "RukiLoader, the game list, and other Roblox script stuff", ["loadstring", "games", "script", "scriptsearch", "generatescript", "translate"], ["roblox"]],
  ["music", "🎵", "Music", "Play songs in voice chat", [], ["music"]],
  ["fun", "🎀", "Fun & games", "Mini games, trivia, 8ball, roasts, confessions and other silly stuff",
    ["8ball", "rate", "roast", "dailyrukia", "whoisthegoat", "coinflip", "choose", "trivia", "confess", "snipe", "osome", "watch", "poll"], ["fun", "play", "snow", "stalk"]],
  ["anime", "🌸", "Anime & pics", "Pfps, banners, matching sets, waifus and game character cards",
    ["anime", "waifu", "zzz", "hsr", "genshin", "fortnite", "pinterest", "pfp", "banner", "pfpbanner", "matchingpfp"]],
  ["tools", "🛠", "Tools", "Obfuscate, minify and other script tools", [], ["tools"]],
  ["server", "🛡", "Server & mods", "Moderation, setup, giveaways and server info",
    ["setup", "honeypot", "perms", "persona", "ban", "kick", "timeout", "untimeout", "unban", "warn", "say", "purge", "slowmode", "userinfo", "serverinfo", "color"], ["giveaway"]],
  ["apps", "🖱", "Right-click apps", "Things you can do from a message or a user's right-click menu", [], ["apps"]],
];
function cmdHTML(c) {
  const perms = c.perms ? `<span class="tagp">needs ${esc(c.perms.join(", ").replaceAll("_", " "))}</span>` : "";
  const opts = (c.options || []).length ? `<div class="opts">${c.options.map(o => `<span class="opt${o.required ? " req" : ""}"><b>${esc(o.name)}</b>${o.desc ? " · " + esc(o.desc) : ""}</span>`).join("")}</div>` : "";
  const s = lower(c.name + " " + c.desc + " " + (c.options || []).map(o => o.name + " " + o.desc).join(" "));
  return `<div class="c" data-s="${esc(s)}"><div class="h"><span class="n">${c.ctx ? "" : "/"}${esc(c.name)}</span>${perms}</div><div class="d">${esc(c.desc)}</div>${opts}</div>`;
}
let docsDone = false;
async function initDocs() {
  if (docsDone) return;
  docsDone = true;
  const d = await getBotJson();
  const cmds = (d.commands || []).filter(c => !HIDDEN(c));
  const used = new Set();
  const secs = CATS.map(([id, ico, title, about, names, groups = []]) => {
    const list = cmds.filter(c => !used.has(c) && ((!c.group && names.includes(c.name)) || groups.includes(c.group)));
    list.forEach(c => used.add(c));
    return { id, ico, title, about, list };
  });
  const rest = cmds.filter(c => !used.has(c));
  if (rest.length) secs.push({ id: "more", ico: "✦", title: "Everything else", about: "", list: rest });
  const real = secs.filter(s => s.list.length);
  $("#cmdnav").innerHTML = real.map(s => `<a href="#c-${s.id}">${s.ico} ${esc(s.title)} <small>${s.list.length}</small></a>`).join("");
  $("#cmdsecs").innerHTML = real.map(s => `<div class="dsec" id="c-${s.id}"><h3>${s.ico} ${esc(s.title)}</h3><p>${esc(s.about)}</p><div class="cmds">${s.list.map(cmdHTML).join("")}</div></div>`).join("");
  $("#modes2").innerHTML = modeCards(d.modes || {});
  $("#acts").innerHTML = (d.actions || []).map(a => `<span class="chip" title="${esc(a.desc)}">${esc(a.emoji || "")} ${esc(a.name)}</span>`).join("");
  const all = $$("#cmdsecs .c");
  $("#cq").addEventListener("input", () => {
    const v = lower($("#cq").value.trim()).replace(/^\//, "");
    all.forEach(c => c.classList.toggle("hide", !!v && !c.dataset.s.includes(v)));
    $$("#cmdsecs .dsec").forEach(s => s.classList.toggle("hide", !$$(".c:not(.hide)", s).length));
    $("#noCmd").classList.toggle("hide", !v || all.some(c => !c.classList.contains("hide")));
  });
  const links = $$(".side a");
  const spy = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id)); }), { rootMargin: "-20% 0px -70% 0px" });
  $$("[data-view=commands] .dsec").forEach(s => spy.observe(s));
  watchReveal();
}

// recommend
let kind = "game", lastKey = 0;
$("#kinds").addEventListener("click", e => {
  const b = e.target.closest(".fchip"); if (!b) return;
  kind = b.dataset.k; $$("#kinds .fchip").forEach(x => x.classList.toggle("on", x === b)); $("#gameField").classList.toggle("hide", kind !== "game"); SFX.fire("click");
});
const askText = $("#askForm [name=text]");
askText.addEventListener("input", () => { $("#cnt").textContent = askText.value.length; const n = performance.now(); if (n - lastKey > 45) { lastKey = n; SFX.fire("key"); } });
$("#askForm").addEventListener("submit", async e => {
  e.preventDefault();
  const body = Object.fromEntries(new FormData(e.target).entries());
  body.kind = kind;
  if ((body.text || "").trim().length < 4) { toast("Write a little more than that ♡", true); SFX.fire("error"); return; }
  const btn = $("#askBtn"); btn.disabled = true; btn.textContent = "Sending…";
  try {
    const r = await fetch(API + "/api/recommend", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || "couldn't send it");
    e.target.reset(); $("#cnt").textContent = "0";
    $("#askForm").classList.add("hide"); $("#askDone").classList.remove("hide"); SFX.fire("success");
  } catch (err) {
    toast(err.message === "Failed to fetch" ? "Rukia's asleep right now… try /suggest in Discord" : err.message, true); SFX.fire("error");
  } finally { btn.disabled = false; btn.textContent = "✉ Send it"; }
});
$("#askAgain").onclick = () => { $("#askDone").classList.add("hide"); $("#askForm").classList.remove("hide"); };

// owner corner
let KEY = localStorage.getItem("ruki-owner") || "", ownerOn = false, ownerBusy = false;
async function own(path, body) {
  const r = await fetch(`${API}/api/owner/${path}`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + KEY }, body: JSON.stringify(body || {}) });
  const j = await r.json().catch(() => ({}));
  return { ...j, ok: r.ok && j.ok !== false, status: r.status };
}
async function initOwner() {
  if (ownerOn) return renderOwner();
  if (!KEY) return;
  try { const r = await own("check"); if (r.ok) unlockOwner(r); else { KEY = ""; localStorage.removeItem("ruki-owner"); } } catch (e) { toast("Rukia's not answering right now", true); }
}
function unlockOwner(r) {
  ownerOn = true; $("#ownLogin").classList.add("hide"); $("#ownPanel").classList.remove("hide"); renderOwner();
  if (r && r.token === false) toast("Heads up: the bot has no GitHub token yet, so changes won't save to GitHub", true);
}
$("#ownGo").onclick = async () => {
  KEY = $("#ownKey").value.trim(); if (!KEY) return;
  try {
    const r = await own("check");
    if (r.ok) { localStorage.setItem("ruki-owner", KEY); $("#ownKey").value = ""; unlockOwner(r); if (r.token !== false) toast("Welcome back ♡"); SFX.fire("success"); }
    else { toast(r.error || "That key didn't work", true); SFX.fire("error"); }
  } catch (e) { toast("Rukia's not answering right now", true); }
};
$("#ownKey").addEventListener("keydown", e => { if (e.key === "Enter") $("#ownGo").click(); });
$("#ownOut").onclick = () => { KEY = ""; ownerOn = false; localStorage.removeItem("ruki-owner"); $("#ownPanel").classList.add("hide"); $("#ownLogin").classList.remove("hide"); toast("Locked"); };
function renderOwner() {
  if (!ownerOn) return;
  $("#ownGames").innerHTML = entries().map(e => `<div class="orow" data-id="${esc(e.id)}"><span class="nm">${esc(e.name)} <span class="dim">v${esc(e.version || "?")}</span></span>
    <select>${Object.keys(STL).map(s => `<option${s === e.status ? " selected" : ""}>${s}</option>`).join("")}</select><input placeholder="note (optional)" value="${esc(e.note || "")}">
    <button class="btn xs" data-act="status">Save</button><button class="btn xs danger" data-act="remove">Remove</button></div>`).join("") || `<p class="muted">No scripts yet. Push one above ♡</p>`;
  $("#ownShowFor").innerHTML = `<option value="">no script</option>` + entries().map(e => `<option value="${esc(e.id)}">${esc(e.name)}</option>`).join("");
  $("#ownShows").innerHTML = D.shows.items.map(x => `<div class="orow" data-id="${esc(x.id)}"><span class="nm">${esc(x.title)}</span><a class="btn xs" href="https://youtu.be/${esc(x.id)}" target="_blank" rel="noopener">Watch</a><button class="btn xs danger" data-act="unshow">Remove</button></div>`).join("");
}
async function ownDo(path, body, okMsg) {
  if (ownerBusy) return;
  ownerBusy = true;
  try {
    const r = await own(path, body);
    toast((r.msg || r.error || okMsg || "done").replace(/\*\*/g, "").split("\n")[0], !r.ok); SFX.fire(r.ok ? "success" : "error");
    if (r.status === 401) $("#ownOut").click();
    if (r.ok) await load();
    return r;
  } catch (e) { toast("Rukia's not answering right now", true); SFX.fire("error"); }
  finally { ownerBusy = false; }
}
$("#ownGames").addEventListener("click", async e => {
  const b = e.target.closest("[data-act]"); if (!b) return;
  const row = b.closest(".orow"), id = row.dataset.id;
  if (b.dataset.act === "status") await ownDo("status", { game: id, status: $("select", row).value, note: $("input", row).value });
  if (b.dataset.act === "remove" && confirm("Take this script out of RukiLoader?")) await ownDo("remove", { game: id });
});
$("#ownShows").addEventListener("click", async e => {
  const b = e.target.closest('[data-act="unshow"]'); if (!b) return;
  if (confirm("Remove this showcase?")) await ownDo("shows/remove", { id: b.closest(".orow").dataset.id });
});
let ownPics = [];
async function shrink(file) {
  const img = await createImageBitmap(file), s = Math.min(1, 1600 / Math.max(img.width, img.height));
  const c = document.createElement("canvas"); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
  c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); return c.toDataURL("image/jpeg", .86);
}
$("#ownPics").onchange = async e => {
  try { ownPics = await Promise.all([...e.target.files].slice(0, 4).map(shrink)); } catch (err) { ownPics = []; toast("One of those pictures couldn't be read", true); }
  $("#ownPicks").innerHTML = ownPics.map(p => `<img src="${p}" alt="">`).join("");
};
$("#ownPush").onclick = async () => {
  const card = $("#ownCard").value.trim();
  if (!card) return toast("Paste the card first", true);
  const r = await ownDo("script", { card, pics: ownPics, quiet: $("#ownQuiet").checked });
  if (r && r.ok) { $("#ownCard").value = ""; $("#ownPics").value = ""; ownPics = []; $("#ownPicks").innerHTML = ""; }
};
$("#ownShowAdd").onclick = async () => {
  const links = $("#ownLinks").value.trim();
  if (!links) return toast("Paste some YouTube links first", true);
  const r = await ownDo("shows", { links, script: $("#ownShowFor").value });
  if (r && r.ok) $("#ownLinks").value = "";
};

// the lil spirit + the hero easter egg
const LINES = ["hm? did you need something?", "don't poke me so much… baka", "the snow's really pretty today, isn't it", "try /mode if you're brave enough",
  "i'm not cute. …okay, maybe a little", "flusterchan made me, so be nice", "have you eaten today? go eat something", "you should add me to your DMs. just saying",
  "RukiLoader finds your game by itself. pretty cool, right?", "found a bug? tell flusterchan in the Recommend tab ♡", "…", "hey. hey. hi.", "i can translate chat into any language, you know",
  "click the big picture up top. go on", "stop staring and go play something"];
let lineI = -1, sayT;
$("#mascot").onclick = e => {
  let i; do { i = Math.floor(Math.random() * LINES.length); } while (i === lineI && LINES.length > 1);
  lineI = i;
  const s = $("#say"); s.textContent = LINES[i]; s.classList.add("show");
  clearTimeout(sayT); sayT = setTimeout(() => s.classList.remove("show"), 3200);
  SFX.fire("snow"); burst(e.clientX, e.clientY, 8);
};
function burst(x, y, n = 14) {
  for (let i = 0; i < n; i++) {
    const f = document.createElement("span");
    f.className = "flake"; f.textContent = Math.random() > .4 ? "❄" : "✦";
    const a = Math.random() * Math.PI * 2, d = 40 + Math.random() * 90;
    f.style.left = x + "px"; f.style.top = y + "px";
    f.style.setProperty("--dx", Math.cos(a) * d + "px"); f.style.setProperty("--dy", Math.sin(a) * d + "px"); f.style.setProperty("--rot", (Math.random() * 360 - 180) + "deg");
    document.body.append(f); setTimeout(() => f.remove(), 1000);
  }
}
const DANCES = ["some no mai, tsukishiro", "tsugi no mai, hakuren", "san no mai, shirafune"];
let danceI = 0;
$("#heroFrame").onclick = e => {
  const fr = $("#heroFrame");
  const r = document.createElement("span"); r.className = "burst"; fr.append(r); setTimeout(() => r.remove(), 900);
  const t = document.createElement("span"); t.className = "dance"; t.textContent = DANCES[danceI++ % DANCES.length]; fr.append(t); setTimeout(() => t.remove(), 1800);
  burst(e.clientX, e.clientY, 18); SFX.fire("dance");
};

route();
load();
