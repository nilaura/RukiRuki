// RukiRuki site: snow, flipbook art, copy buttons, reveal, docs rendering
const REPO = "https://raw.githubusercontent.com/nilaura/RukiRuki/main/";
const APP_ID = "1579710588408569878";
const ADD_BOT = `https://discord.com/oauth2/authorize?client_id=${APP_ID}`;
const SUPPORT = "https://discord.com/invite/XjuznVzQ6p";
const LOADSTRING = 'loadstring(game:HttpGet("https://raw.githubusercontent.com/nilaura/RukiRuki/main/RukiTranslate.luau"))()';

document.querySelectorAll("[data-add]").forEach(a => (a.href = ADD_BOT));
document.querySelectorAll("[data-support]").forEach(a => (a.href = SUPPORT));
document.querySelectorAll("[data-loadstring]").forEach(e => (e.textContent = LOADSTRING));
const burger = document.querySelector(".burger");
if (burger) burger.onclick = () => document.querySelector(".links").classList.toggle("open");

// snow
(() => {
  const c = document.getElementById("snow");
  if (!c || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const x = c.getContext("2d");
  let w, h, flakes = [];
  const size = () => {
    w = c.width = innerWidth * devicePixelRatio; h = c.height = innerHeight * devicePixelRatio;
    const n = Math.min(110, Math.round(innerWidth / 13));
    flakes = Array.from({ length: n }, () => ({
      x: Math.random() * w, y: Math.random() * h, r: (Math.random() * 1.8 + .5) * devicePixelRatio,
      s: (Math.random() * .5 + .25) * devicePixelRatio, d: Math.random() * Math.PI * 2, o: Math.random() * .5 + .25,
    }));
  };
  size(); addEventListener("resize", size);
  (function tick() {
    x.clearRect(0, 0, w, h);
    for (const f of flakes) {
      f.y += f.s; f.d += .01; f.x += Math.sin(f.d) * .35 * devicePixelRatio;
      if (f.y > h + 5) { f.y = -5; f.x = Math.random() * w; }
      x.beginPath(); x.arc(f.x, f.y, f.r, 0, 7); x.fillStyle = `rgba(220,236,255,${f.o})`; x.fill();
    }
    requestAnimationFrame(tick);
  })();
})();

// bankai flipbook (the same frames the script uses)
document.querySelectorAll("[data-flip]").forEach(img => {
  const [dir, count, fps] = img.dataset.flip.split(",");
  const frames = Array.from({ length: +count }, (_, i) => `${REPO}gifs/${dir}/${String(i + 1).padStart(2, "0")}.jpg`);
  let loaded = 0, i = 0;
  frames.forEach(src => { const p = new Image(); p.onload = () => loaded++; p.src = src; });
  img.src = frames[0];
  setInterval(() => { if (loaded < +count * .8) return; i = (i + 1) % frames.length; img.src = frames[i]; }, 1000 / +fps);
});

// copy
const toast = msg => {
  let t = document.querySelector(".toast");
  if (!t) { t = document.createElement("div"); t.className = "toast"; document.body.append(t); }
  t.textContent = msg; t.classList.add("show"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 1600);
};
document.addEventListener("click", e => {
  const b = e.target.closest("[data-copy]");
  if (!b) return;
  const src = document.querySelector(b.dataset.copy);
  navigator.clipboard.writeText(src ? src.textContent : b.dataset.copy).then(() => toast("copied ♡"));
});

// reveal on scroll
const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && (e.target.classList.add("in"), io.unobserve(e.target))), { threshold: .12 });
const watchReveal = () => document.querySelectorAll(".rv:not(.in)").forEach(e => io.observe(e));
watchReveal();

const esc = s => String(s ?? "").replace(/[&<>"]/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");

// home: numbers + latest updates from the bot data
async function botData() {
  const r = await fetch("data/bot.json", { cache: "no-cache" });
  return r.json();
}
async function home() {
  try {
    const d = await botData();
    const set = (k, v) => document.querySelectorAll(`[data-n="${k}"]`).forEach(e => (e.textContent = v));
    set("cmds", d.commands.filter(c => !HIDDEN.has(c.name)).length);
    set("actions", d.actions.length);
    set("modes", Object.keys(d.modes).length);
    set("version", "v" + d.version);
    const m = document.getElementById("modes");
    if (m) m.innerHTML = Object.entries(d.modes).map(([k, v]) =>
      `<div class="card mode rv"><div class="big">${v.emoji}</div><h3>${esc(k)}</h3><p>${esc(v.desc)}</p></div>`).join("");
    const l = document.getElementById("botlog");
    if (l && d.botlog[0]) l.innerHTML = `<h4>BOT v${esc(d.botlog[0].v)}</h4><ul>${d.botlog[0].lines.map(x => `<li>${md(x.replace(/^- /, ""))}</li>`).join("")}</ul>`;
    watchReveal();
  } catch (e) { /* page still works without numbers */ }
  try {
    const t = await (await fetch(REPO + "changelogs/RukiTranslate.txt", { cache: "no-cache" })).text();
    const m = t.match(/<b>v([\d.]+)<\/b>\s*([\s\S]*?)(?=<b>v|$)/);
    const box = document.getElementById("rtlog");
    if (m && box) {
      const lines = m[2].trim().split("\n").filter(x => x.trim().startsWith("-")).slice(0, 6);
      box.innerHTML = `<h4>RUKITRANSLATE v${esc(m[1])}</h4><ul>${lines.map(x => `<li>${md(x.replace(/^-\s*/, ""))}</li>`).join("")}</ul>`;
      document.querySelectorAll('[data-n="rtv"]').forEach(e => (e.textContent = "v" + m[1]));
    }
  } catch (e) { }
}

// docs
const HIDDEN = new Set(["addlog", "removelog", "scriptinfo", "editbotprofile"]);
const CATS = [
  ["start", "🌙", "Rukia & you", "the basics: help, your settings, modes, profile and levels",
    ["help", "rukia", "mode", "settings", "profile", "rank", "lb", "daily", "give", "afk", "remind", "birthday", "status", "stats", "suggest", "changelog"]],
  ["interact", "💗", "Interact", "hug, kiss, cuddle and 50+ more. works on anyone, even rukia herself",
    ["interact", "hug", "kiss", "cuddle", "pat", "holdhands", "dropkick", "slap", "beatup", "poke", "bite", "highfive", "cry", "blush", "pout", "marry", "divorce", "ship", "seduce", "thirst", "nsfwinteract", "neckbite", "lick", "spank", "hickey", "pindown", "lapsit"]],
  ["scripts", "❄", "Scripts", "grab flusterchans roblox scripts, search others, or have one written for you",
    ["script", "postscript", "scriptsearch", "generatescript", "translate"], ["roblox"]],
  ["music", "🎵", "Music", "play songs in voice chat from soundcloud, spotify links and more", [], ["music"]],
  ["fun", "🎀", "Fun & games", "mini games, trivia, 8ball, roasts, confessions and other silly stuff",
    ["8ball", "rate", "roast", "dailyrukia", "whoisthegoat", "coinflip", "choose", "trivia", "confess", "snipe", "osome", "watch", "poll"], ["fun", "play", "snow", "stalk"]],
  ["anime", "🌸", "Anime & pics", "pfps, banners, matching sets, waifus and game character cards",
    ["anime", "waifu", "zzz", "hsr", "genshin", "fortnite", "pinterest", "pfp", "banner", "pfpbanner", "matchingpfp"]],
  ["tools", "🛠", "Tools", "obfuscate, minify and other script tools", [], ["tools"]],
  ["server", "🛡", "Server & mods", "moderation, setup, giveaways and server info",
    ["setup", "honeypot", "perms", "persona", "ban", "kick", "timeout", "untimeout", "unban", "warn", "say", "purge", "slowmode", "userinfo", "serverinfo", "color"], ["giveaway"]],
  ["apps", "🖱", "Right-click apps", "things you can do from a message or user's right-click menu", [], ["apps"]],
];

function cmdHTML(c) {
  const perms = c.perms ? `<span class="badge p">needs ${esc(c.perms.join(", ").replaceAll("_", " "))}</span>` : "";
  const opts = c.options.length ? `<div class="opts">${c.options.map(o =>
    `<span class="opt${o.required ? " req" : ""}" title="${esc(o.desc)}"><b>${esc(o.name)}</b>${o.desc ? " · " + esc(o.desc) : ""}</span>`).join("")}</div>` : "";
  return `<div class="c" data-s="${esc((c.name + " " + c.desc + " " + c.options.map(o => o.name + " " + o.desc).join(" ")).toLowerCase())}">
    <div class="h"><span class="n">${c.ctx ? "" : "/"}${esc(c.name)}</span>${perms}</div><div class="d">${esc(c.desc)}</div>${opts}</div>`;
}

async function docs() {
  const main = document.getElementById("docmain");
  if (!main) return;
  const d = await botData();
  const cmds = d.commands.filter(c => !HIDDEN.has(c.name));
  const used = new Set();
  const sections = CATS.map(([id, ico, title, about, names, groups = []]) => {
    const list = cmds.filter(c => (!c.group && names.includes(c.name)) || groups.includes(c.group));
    list.forEach(c => used.add(c.name));
    return { id, ico, title, about, list };
  });
  const rest = cmds.filter(c => !used.has(c.name));
  if (rest.length) sections.push({ id: "more", ico: "✦", title: "Everything else", about: "", list: rest });
  document.getElementById("cmdnav").innerHTML = sections.filter(s => s.list.length)
    .map(s => `<a href="#${s.id}">${s.ico} ${esc(s.title)} <small>${s.list.length}</small></a>`).join("");
  document.getElementById("cmdsecs").innerHTML = sections.filter(s => s.list.length).map(s =>
    `<div class="dsec" id="${s.id}"><h2>${s.ico} ${esc(s.title)}</h2><p>${esc(s.about)}</p><div class="cmds">${s.list.map(cmdHTML).join("")}</div></div>`).join("");
  document.getElementById("modelist").innerHTML = Object.entries(d.modes).map(([k, v]) =>
    `<div class="card mode"><div class="big">${v.emoji}</div><h3>${esc(k)}</h3><p>${esc(v.desc)}</p></div>`).join("");
  document.getElementById("actlist").innerHTML = d.actions.map(a => `<span class="chip" title="${esc(a.desc)}">${esc(a.emoji || "")} ${esc(a.name)}</span>`).join("");
  document.getElementById("loglist").innerHTML = d.botlog.map(l =>
    `<div class="log"><h4>v${esc(l.v)}</h4><ul>${l.lines.map(x => `<li>${md(x.replace(/^- /, ""))}</li>`).join("")}</ul></div>`).join("");
  document.querySelectorAll('[data-n="cmds"]').forEach(e => (e.textContent = cmds.length));

  // search
  const q = document.getElementById("q");
  const all = [...document.querySelectorAll("#cmdsecs .c")];
  q.addEventListener("input", () => {
    const v = q.value.trim().toLowerCase().replace(/^\//, "");
    all.forEach(c => (c.style.display = !v || c.dataset.s.includes(v) ? "" : "none"));
    document.querySelectorAll("#cmdsecs .dsec").forEach(s => (s.style.display = [...s.querySelectorAll(".c")].some(c => c.style.display !== "none") ? "" : "none"));
    document.getElementById("noresult").style.display = v && !all.some(c => c.style.display !== "none") ? "" : "none";
    if (v) document.getElementById("cmdsecs").scrollIntoView({ block: "start" });
  });
  addEventListener("keydown", e => { if (e.key === "/" && document.activeElement !== q) { e.preventDefault(); q.focus(); } });

  // highlight where u are
  const links = [...document.querySelectorAll(".side a")];
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    links.forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id));
  }), { rootMargin: "-20% 0px -70% 0px" });
  document.querySelectorAll(".dsec").forEach(s => spy.observe(s));
  if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
}

if (document.body.dataset.page === "home") home();
if (document.body.dataset.page === "docs") docs();
