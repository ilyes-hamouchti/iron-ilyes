// ============================================================
//  IRON ILYES — app principale (vanilla JS, aucune dépendance)
// ============================================================
import { GYM, ZONES, MACHINES, EXERCISES, SPLITS, TIPS, MUSCLES } from "./data.js";
import { createAvatar } from "./avatar.js";
import { mountHero3D } from "./three-hero.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const EX = Object.fromEntries(EXERCISES.map((e) => [e.id, e]));
const MA = Object.fromEntries(MACHINES.map((m) => [m.id, m]));
const DAYS_FR = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];
const DAYS_LONG = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
const ICS_DAYS = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];
const DEFAULT_WEEKDAYS = { 3: [1, 3, 5], 4: [1, 2, 4, 5], 5: [1, 2, 3, 5, 6], 6: [1, 2, 3, 4, 5, 6] };

// ---------------- État ----------------
const KEY = "iron-ilyes-v1";
const blank = () => ({
  profile: null, machines: {}, overrides: {}, logs: [], weights: [], steps: {}, water: {}, protein: {},
  xp: 0, nextDay: 0, active: null, rest: null,
  settings: { stepGoal: 8000, sound: true, weekdays: [1, 3, 5], time: "18:30", lastNotif: {}, bonus: {} },
});
let S;
try { S = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || "{}")); } catch { S = blank(); }
S.settings = Object.assign(blank().settings, S.settings || {});
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };

// ---------------- Utilitaires ----------------
const pad = (n) => String(n).padStart(2, "0");
const dkey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fmt = (n, d = 0) => Number(n || 0).toLocaleString("fr-FR", { maximumFractionDigits: d, minimumFractionDigits: d });
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const e1rm = (w, r) => (w > 0 && r > 0 ? w * (1 + r / 30) : 0);
const mmss = (s) => `${Math.floor(s / 60)}:${pad(Math.max(0, Math.floor(s % 60)))}`;
function monday(d = new Date()) { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; }

// ---------------- Calculs nutrition ----------------
function nutrition(p = S.profile) {
  if (!p) return null;
  const bmr = 10 * p.weight + 6.25 * p.height - 5 * p.age + (p.sex === "f" ? -161 : 5);
  const days = S.settings.weekdays.length;
  const act = { 3: 1.45, 4: 1.5, 5: 1.55, 6: 1.6 }[clamp(days, 3, 6)];
  const tdee = bmr * act;
  const surplus = { debutant: 400, inter: 300, avance: 200 }[p.level] ?? 300;
  const adj = p.kcalAdj || 0;
  const kcal = Math.round((tdee + surplus + adj) / 10) * 10;
  const protein = Math.round(p.weight * 2);
  const fat = Math.round(p.weight * 0.9);
  const carbs = Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4));
  const water = Math.round((p.weight * 35) / 50) * 50;
  const gainLo = +(p.weight * 0.0025).toFixed(2), gainHi = +(p.weight * 0.005).toFixed(2);
  return { bmr: Math.round(bmr), tdee: Math.round(tdee), surplus, adj, kcal, protein, fat, carbs, water, gainLo, gainHi, act };
}

// ---------------- Programme ----------------
const mState = (id) => S.machines[id] || {};
const exAvailable = (ex) => ex.eq.every((m) => !mState(m).missing);
const exFav = (ex) => ex.eq.some((m) => mState(m).fav);

function program() {
  const n = clamp(S.settings.weekdays.length, 3, 6);
  const split = SPLITS[n];
  const lvl = S.profile?.level || "inter";
  const prio = S.profile?.priorities || [];
  return {
    name: split.name,
    days: split.days.map((d, di) => ({
      ...d, idx: di,
      items: d.slots.map((slot, si) => {
        const ok = slot.ids.map((id) => EX[id]).filter(exAvailable);
        let ex = EX[S.overrides[`${d.key}:${si}`]];
        if (!ex || !exAvailable(ex)) ex = ok.find(exFav) || ok[0] || EX[slot.ids[0]];
        let sets = slot.sets;
        if (lvl === "debutant") sets = Math.max(2, sets - 1);
        if (prio.includes(ex.m) || prio.includes(ex.sub)) sets = Math.min(5, sets + 1);
        return { ex, sets, slot: si };
      }),
    })),
  };
}
function muscleKey(ex) {
  if (ex.m === "bras") return ex.sub === "triceps" ? "triceps" : "biceps";
  if (ex.m === "jambes") return ex.sub === "mollets" ? "mollets" : ex.sub === "quads" ? "quads" : "ischios";
  return ex.m;
}
const VOL_LABELS = { pecs: "Pecs", dos: "Dos", epaules: "Épaules", biceps: "Biceps", triceps: "Triceps", quads: "Quadriceps", ischios: "Ischios/Fess.", mollets: "Mollets", abdos: "Abdos" };

// ---------------- Historique / progression ----------------
function lastSetsFor(exId) {
  for (let i = S.logs.length - 1; i >= 0; i--) {
    const s = S.logs[i].sets.filter((x) => x.ex === exId);
    if (s.length) return { date: S.logs[i].date, sets: s };
  }
  return null;
}
function bestFor(exId, exceptLogId) {
  let b = 0;
  for (const l of S.logs) if (l.id !== exceptLogId) for (const s of l.sets) if (s.ex === exId) b = Math.max(b, e1rm(s.w, s.r));
  return b;
}
function suggestion(ex) {
  const last = lastSetsFor(ex.id);
  if (!last) return { w: 0, r: ex.r[0], txt: `Premier essai : prends une charge qui te laisse 2 reps en réserve à ${ex.r[0]}-${ex.r[1]} reps.` };
  const top = last.sets.reduce((a, s) => (s.w > a.w ? s : a), last.sets[0]);
  const allMax = last.sets.every((s) => s.r >= ex.r[1]);
  const inc = ex.eq.includes("halteres") ? 2 : 2.5;
  if (allMax) return { w: +(top.w + inc).toFixed(1), r: ex.r[0], txt: `Tu as fait ${ex.r[1]} reps partout → <b>+${inc} kg</b> : vise <b>${fmt(top.w + inc, 1)} kg × ${ex.r[0]}+</b>` };
  const minR = Math.min(...last.sets.map((s) => s.r));
  return { w: top.w, r: Math.min(ex.r[1], minR + 1), txt: `Même charge, <b>+1 rep</b> : vise <b>${fmt(top.w, 1)} kg × ${Math.min(ex.r[1], minR + 1)}</b> sur toutes les séries` };
}

// ---------------- Animation du perso selon l'exo ----------------
function animFor(ex) {
  if (ex.m === "bras") return ex.sub === "triceps" ? "ext" : "curl";
  if (ex.m === "epaules") return /elev|reverse|face/.test(ex.id) ? "raise" : "press";
  if (ex.m === "pecs") return /fly|pecdeck/.test(ex.id) ? "raise" : "press";
  if (ex.m === "dos") return "pull";
  if (ex.m === "jambes") return ex.sub === "mollets" ? "calf" : "squat";
  return "calf";
}

// ---------------- XP / niveau ----------------
const levelOf = (xp) => Math.floor(Math.sqrt(xp / 120)) + 1;
const levelStart = (l) => 120 * (l - 1) ** 2;
const avatarMass = () => 1 + Math.min(0.4, (levelOf(S.xp) - 1) * 0.025 + S.logs.length * 0.002);
function addXP(n, x, y) {
  const before = levelOf(S.xp);
  S.xp += n; save();
  if (x != null) floatText(`+${n} XP`, x, y);
  updateLevelChip();
  if (levelOf(S.xp) > before) {
    setTimeout(() => checkBadges(2600), 0);
    setTimeout(() => { notify("🆙", "Niveau " + levelOf(S.xp) + " !", "Ton perso prend du muscle. Continue comme ça.", "pr"); confetti(); avatars.forEach((a) => { a.setMass(avatarMass()); a.react("flex", 2500); }); }, 600);
  }
}
function floatText(t, x, y) {
  const el = document.createElement("div"); el.className = "xp-float"; el.textContent = t;
  el.style.left = x - 30 + "px"; el.style.top = y - 20 + "px"; document.body.appendChild(el);
  setTimeout(() => el.remove(), 1200);
}

// ---------------- Badges ----------------
const totalPRs = () => S.logs.reduce((a, l) => a + (l.prs?.length || 0), 0);
const BADGES = [
  { id: "first", icon: "🥇", name: "Premier pas", desc: "Termine ta 1re séance", ok: () => S.logs.length >= 1 },
  { id: "s5", icon: "🔥", name: "Lancé", desc: "5 séances", ok: () => S.logs.length >= 5 },
  { id: "s10", icon: "💪", name: "Régulier", desc: "10 séances", ok: () => S.logs.length >= 10 },
  { id: "s25", icon: "🦾", name: "Machine", desc: "25 séances", ok: () => S.logs.length >= 25 },
  { id: "s50", icon: "👑", name: "Roi du Park", desc: "50 séances", ok: () => S.logs.length >= 50 },
  { id: "pr1", icon: "🏆", name: "Record !", desc: "Bats ton 1er record", ok: () => totalPRs() >= 1 },
  { id: "pr10", icon: "💎", name: "Collectionneur", desc: "10 records battus", ok: () => totalPRs() >= 10 },
  { id: "ton", icon: "🏗️", name: "Une tonne", desc: "1 000 kg en une séance", ok: () => S.logs.some((l) => l.volume >= 1000) },
  { id: "ton5", icon: "🚛", name: "Camion", desc: "5 000 kg en une séance", ok: () => S.logs.some((l) => l.volume >= 5000) },
  { id: "week", icon: "📅", name: "Semaine parfaite", desc: "Toutes tes séances de la semaine", ok: () => streakWeeks() >= 1 },
  { id: "week4", icon: "⚡", name: "Inarrêtable", desc: "4 semaines parfaites d'affilée", ok: () => streakWeeks() >= 4 },
  { id: "steps", icon: "👟", name: "Marcheur", desc: "10 000 pas en un jour", ok: () => Object.values(S.steps).some((v) => v >= 10000) },
  { id: "water", icon: "💧", name: "Hydraté", desc: "Objectif d'eau atteint", ok: () => Object.keys(S.settings.bonus).some((k) => k.startsWith("water")) },
  { id: "prot", icon: "🍗", name: "Protéiné", desc: "Objectif protéines atteint", ok: () => Object.keys(S.settings.bonus).some((k) => k.startsWith("prot")) },
  { id: "explorer", icon: "🧭", name: "Explorateur", desc: "5 machines repérées à la salle", ok: () => Object.values(S.machines).filter((m) => m.found).length >= 5 },
  { id: "early", icon: "🌅", name: "Lève-tôt", desc: "Séance finie avant 9h", ok: () => S.logs.some((l) => new Date(l.date).getHours() < 9) },
  { id: "night", icon: "🌙", name: "Oiseau de nuit", desc: "Séance finie après 21h30", ok: () => S.logs.some((l) => { const d = new Date(l.date); return d.getHours() * 60 + d.getMinutes() >= 1290; }) },
  { id: "lvl5", icon: "⭐", name: "Niveau 5", desc: "Atteins le niveau 5", ok: () => levelOf(S.xp) >= 5 },
  { id: "lvl10", icon: "🌟", name: "Niveau 10", desc: "Atteins le niveau 10", ok: () => levelOf(S.xp) >= 10 },
  { id: "gain", icon: "📈", name: "Ça pousse", desc: "+2 kg depuis le début", ok: () => S.weights.length > 1 && S.weights.at(-1).w - S.weights[0].w >= 2 },
];
let badgeQueue = [], badgeShowing = false;
function checkBadges(delay = 700) {
  S.badges = S.badges || {};
  const fresh = BADGES.filter((b) => !S.badges[b.id] && b.ok());
  if (!fresh.length) return;
  fresh.forEach((b) => (S.badges[b.id] = dkey())); save();
  badgeQueue.push(...fresh);
  setTimeout(showNextBadge, delay);
}
function showNextBadge() {
  if (badgeShowing || !badgeQueue.length) return;
  badgeShowing = true;
  const b = badgeQueue.shift();
  const el = document.createElement("div"); el.className = "badge-pop";
  el.innerHTML = `<div class="badge-rays"></div><div class="badge-card"><p class="eyebrow">Badge débloqué</p>
    <div class="coin"><div class="coin-face">${b.icon}</div><div class="coin-face back">${b.icon}</div></div>
    <h3>${b.name}</h3><p>${b.desc}</p><button class="btn primary">Trop bien 🔥</button></div>`;
  document.body.appendChild(el);
  confetti(120); fanfare();
  systemNotify("🏅 Badge débloqué : " + b.name, b.desc);
  const close = () => { el.classList.add("out"); setTimeout(() => { el.remove(); badgeShowing = false; showNextBadge(); }, 380); };
  el.addEventListener("click", close);
}

// ---------------- Sons ----------------
let actx;
function beep(freq = 880, dur = 0.12, vol = 0.18, type = "sine") {
  if (!S.settings.sound) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = type; o.frequency.value = freq; g.gain.value = vol;
    o.connect(g); g.connect(actx.destination);
    g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + dur);
    o.start(); o.stop(actx.currentTime + dur + 0.02);
  } catch {}
}
const fanfare = () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => beep(f, 0.18, 0.16, "triangle"), i * 110));

// ---------------- Notifications ----------------
function notify(icon, title, body, cls = "", ms = 4200) {
  const st = $("#notif-stack");
  const n = document.createElement("div");
  n.className = "notif " + cls;
  n.innerHTML = `<div class="app-ico">${icon}</div><div class="nb"><div class="nh"><span>IRON ILYES</span><span>maintenant</span></div><b>${title}</b><p>${body}</p></div>`;
  st.appendChild(n);
  let sy = null;
  const close = () => { if (n.classList.contains("out")) return; n.classList.add("out"); setTimeout(() => n.remove(), 400); };
  n.addEventListener("pointerdown", (e) => (sy = e.clientY));
  n.addEventListener("pointerup", (e) => { if (sy != null && sy - e.clientY > 15) close(); sy = null; });
  n.addEventListener("click", close);
  setTimeout(close, ms);
  while (st.children.length > 3) st.firstChild.remove();
}
async function systemNotify(title, body) {
  try {
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    const reg = await navigator.serviceWorker?.getRegistration();
    if (reg) reg.showNotification(title, { body, icon: "icons/icon-192.png", badge: "icons/icon-192.png", tag: "iron", renotify: true });
    else new Notification(title, { body });
  } catch {}
}
function onceToday(key) {
  const d = dkey();
  if (S.settings.lastNotif[key] === d) return false;
  S.settings.lastNotif[key] = d; save(); return true;
}
function smartReminders() {
  if (!S.profile) return;
  const now = new Date(), h = now.getHours(), q = [];
  const todayPlan = todaySession();
  if (todayPlan && !todayPlan.done && !S.active && onceToday("seance"))
    q.push(["🏋️", `Séance ${todayPlan.day.name} aujourd'hui`, `Prévue à ${S.settings.time} au Fitness Park. ${todayPlan.day.items.length} exos, ~${estDuration(todayPlan.day)} min.`]);
  const lastW = S.weights[S.weights.length - 1];
  if ((!lastW || (Date.now() - new Date(lastW.d)) / 864e5 >= 7) && onceToday("poids"))
    q.push(["⚖️", "Pesée de la semaine", "Pèse-toi le matin à jeun, après les toilettes. Onglet Suivi."]);
  const st = S.steps[dkey()] || 0;
  if (h >= 19 && st < S.settings.stepGoal && onceToday("pas"))
    q.push(["🚶", `Encore ${fmt(S.settings.stepGoal - st)} pas`, "Une petite marche de 20 min après manger et c'est plié."]);
  const nu = nutrition(), pr = S.protein[dkey()] || 0;
  if (nu && h >= 15 && pr < nu.protein * 0.5 && onceToday("prot"))
    q.push(["🍗", "Protéines en retard", `${pr} g sur ${nu.protein} g. Un skyr, des œufs ou du poulet ce soir ?`]);
  if (h >= 8 && h < 13 && onceToday("crea")) q.push(["🧂", "Créatine", "3 à 5 g avec un grand verre d'eau. Tous les jours, même au repos."]);
  q.forEach((n, i) => setTimeout(() => notify(...n), 1400 + i * 1600));
}

// ---------------- Confettis ----------------
function confetti(n = 140) {
  const c = $("#confetti"), ctx = c.getContext("2d");
  const W = (c.width = innerWidth * devicePixelRatio), H = (c.height = innerHeight * devicePixelRatio);
  const cols = ["#ffd60a", "#ff8a1f", "#7c5cff", "#2ee6a6", "#ffffff", "#ff4d5e"];
  const ps = Array.from({ length: n }, () => ({
    x: W / 2 + (Math.random() - 0.5) * W * 0.3, y: H * 0.45, vx: (Math.random() - 0.5) * 26 * devicePixelRatio,
    vy: (-Math.random() * 22 - 8) * devicePixelRatio, s: (5 + Math.random() * 7) * devicePixelRatio, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4,
    c: cols[(Math.random() * cols.length) | 0], life: 0,
  }));
  let f = 0;
  (function loop() {
    ctx.clearRect(0, 0, W, H);
    for (const p of ps) {
      p.vy += 0.55 * devicePixelRatio; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.globalAlpha = Math.max(0, 1 - f / 150);
      ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore();
    }
    if (++f < 150) requestAnimationFrame(loop); else ctx.clearRect(0, 0, W, H);
  })();
}

// ---------------- Rings / charts ----------------
function ringSVG(pct, color, big, small, size = 116) {
  const r = 46, C = 2 * Math.PI * r;
  return `<div class="ring" style="width:${size}px;height:${size}px"><svg viewBox="0 0 110 110"><circle class="trk" cx="55" cy="55" r="${r}"/>
  <circle class="val" cx="55" cy="55" r="${r}" stroke="${color}" style="color:${color}" stroke-dasharray="${C}" stroke-dashoffset="${C}" data-off="${C * (1 - clamp(pct, 0, 1))}"/></svg>
  <div class="center"><b>${big}</b><small>${small}</small></div></div>`;
}
function animateRings(root) {
  requestAnimationFrame(() => requestAnimationFrame(() => $$(".ring .val", root).forEach((c) => (c.style.strokeDashoffset = c.dataset.off))));
}
function countUp(el, to, dur = 1100, dec = 0) {
  const t0 = performance.now();
  (function f(t) {
    const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4);
    el.textContent = fmt(to * e, dec);
    if (k < 1) requestAnimationFrame(f);
  })(t0);
}
function lineChart(pts, { unit = "kg", target } = {}) {
  if (pts.length < 2) return `<p class="muted small" style="margin:12px 0 0">Ajoute au moins 2 pesées pour voir ta courbe.</p>`;
  const W = 320, H = 170, P = 26;
  const ys = pts.map((p) => p.v), lo = Math.min(...ys) - 0.6, hi = Math.max(...ys) + 0.6;
  const X = (i) => P + (i * (W - P - 8)) / (pts.length - 1), Y = (v) => H - 22 - ((v - lo) / (hi - lo)) * (H - 40);
  let d = "";
  pts.forEach((p, i) => { const x = X(i), y = Y(p.v); d += i ? ` L${x.toFixed(1)} ${y.toFixed(1)}` : `M${x.toFixed(1)} ${y.toFixed(1)}`; });
  const area = d + ` L${X(pts.length - 1)} ${H - 22} L${X(0)} ${H - 22} Z`;
  const grid = [0, 0.5, 1].map((k) => { const v = lo + (hi - lo) * k, y = Y(v); return `<line class="grid" x1="${P}" x2="${W}" y1="${y}" y2="${y}"/><text x="0" y="${y + 3}">${fmt(v, 1)}</text>`; }).join("");
  const lbl = [0, pts.length - 1].map((i) => `<text x="${X(i) - (i ? 24 : 0)}" y="${H - 6}">${pts[i].l}</text>`).join("");
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd60a" stop-opacity=".35"/><stop offset="1" stop-color="#ffd60a" stop-opacity="0"/></linearGradient></defs>
  ${grid}<path d="${area}" fill="url(#ag)" opacity=".9"/><path class="line draw" d="${d}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
  ${pts.map((p, i) => `<circle class="dot" cx="${X(i)}" cy="${Y(p.v)}" r="3"/>`).join("")}${lbl}</svg>`;
}

// ---------------- Silhouette musculaire ----------------
function heat(n) {
  if (!n) return "rgba(255,255,255,.07)";
  const k = clamp(n / 20, 0, 1);
  const c1 = [255, 214, 10], c2 = [255, 77, 30];
  const c = c1.map((v, i) => Math.round(v + (c2[i] - v) * k));
  return `rgba(${c.join(",")},${(0.35 + 0.65 * Math.min(1, n / 10)).toFixed(2)})`;
}
function bodySVG(side, vol) {
  const f = (k) => `fill="${heat(vol[k] || 0)}" class="mu ${vol[k] >= 10 ? "hot" : ""}"`;
  const base = `<ellipse cx="60" cy="20" rx="13" ry="15" fill="rgba(255,255,255,.12)"/><rect x="54" y="33" width="12" height="9" rx="3" fill="rgba(255,255,255,.1)"/>
    <path d="M38 44 Q60 38 82 44 L84 120 Q60 130 36 120 Z" fill="rgba(255,255,255,.05)"/>
    <path d="M27 50 L20 104 L15 150 L22 152 L31 106 L37 60 Z M93 50 L100 104 L105 150 L98 152 L89 106 L83 60 Z" fill="rgba(255,255,255,.06)"/>
    <path d="M38 124 L58 128 L56 200 L52 246 L42 246 L40 200 Z M82 124 L62 128 L64 200 L68 246 L78 246 L80 200 Z" fill="rgba(255,255,255,.05)"/>`;
  if (side === "front") return `<svg viewBox="0 0 120 256">${base}
    <ellipse cx="33" cy="52" rx="9" ry="10" ${f("epaules")}/><ellipse cx="87" cy="52" rx="9" ry="10" ${f("epaules")}/>
    <path d="M41 48 Q51 44 59 48 L59 68 Q49 74 40 66 Z" ${f("pecs")}/><path d="M79 48 Q69 44 61 48 L61 68 Q71 74 80 66 Z" ${f("pecs")}/>
    <ellipse cx="27" cy="78" rx="6" ry="14" ${f("biceps")}/><ellipse cx="93" cy="78" rx="6" ry="14" ${f("biceps")}/>
    <rect x="49" y="74" width="22" height="44" rx="6" ${f("abdos")}/><path d="M60 76 V116 M50 88 H70 M50 100 H70" stroke="#07070a" stroke-width="1.2"/>
    <path d="M41 130 Q49 126 57 132 L55 182 Q47 186 42 178 Z" ${f("quads")}/><path d="M79 130 Q71 126 63 132 L65 182 Q73 186 78 178 Z" ${f("quads")}/>
    <ellipse cx="46" cy="214" rx="4" ry="16" ${f("mollets")}/><ellipse cx="74" cy="214" rx="4" ry="16" ${f("mollets")}/></svg>`;
  return `<svg viewBox="0 0 120 256">${base}
    <path d="M48 40 L60 36 L72 40 L66 52 L54 52 Z" ${f("dos")}/>
    <ellipse cx="33" cy="52" rx="9" ry="10" ${f("epaules")}/><ellipse cx="87" cy="52" rx="9" ry="10" ${f("epaules")}/>
    <path d="M41 54 L59 56 L59 100 Q48 96 42 82 Z" ${f("dos")}/><path d="M79 54 L61 56 L61 100 Q72 96 78 82 Z" ${f("dos")}/>
    <ellipse cx="27" cy="80" rx="6" ry="14" ${f("triceps")}/><ellipse cx="93" cy="80" rx="6" ry="14" ${f("triceps")}/>
    <path d="M40 112 Q50 104 59 112 L59 132 Q48 138 40 128 Z" ${f("ischios")}/><path d="M80 112 Q70 104 61 112 L61 132 Q72 138 80 128 Z" ${f("ischios")}/>
    <path d="M42 138 L56 138 L54 184 L45 184 Z" ${f("ischios")}/><path d="M78 138 L64 138 L66 184 L75 184 Z" ${f("ischios")}/>
    <ellipse cx="47" cy="210" rx="6" ry="17" ${f("mollets")}/><ellipse cx="73" cy="210" rx="6" ry="17" ${f("mollets")}/></svg>`;
}

// ---------------- Planning ----------------
function estDuration(day) { return Math.round(day.items.reduce((a, it) => a + it.sets * (it.ex.rest + 45), 0) / 60 + 8); }
function todaySession() {
  if (!S.profile) return null;
  const wd = new Date().getDay();
  const prog = program();
  const doneToday = S.logs.find((l) => l.date.slice(0, 10) === dkey());
  if (doneToday) return { done: true, log: doneToday, day: prog.days.find((d) => d.key === doneToday.key) || prog.days[0] };
  if (!S.settings.weekdays.includes(wd)) return null;
  return { done: false, day: prog.days[S.nextDay % prog.days.length] };
}
function weekSessions() { const m = monday(); return S.logs.filter((l) => new Date(l.date) >= m); }

// ============================================================
//  NAVIGATION
// ============================================================
const TABS = ["home", "plan", "workout", "gym", "stats"];
let curTab = "home";
function go(tab) {
  if (!TABS.includes(tab)) return;
  curTab = tab;
  $$(".view").forEach((v) => v.classList.toggle("active", v.dataset.view === tab));
  $$("#tabbar button").forEach((b) => b.classList.toggle("on", b.dataset.tab === tab));
  const i = TABS.indexOf(tab), bar = $("#tabbar");
  const w = (bar.clientWidth - 12) / 5;
  $(".tab-blob").style.transform = `translateX(${i * w}px)`;
  $(".tab-blob").style.opacity = tab === "workout" ? 0 : 1;
  window.scrollTo({ top: 0 });
  ({ home: renderHome, plan: renderPlan, workout: renderWorkout, gym: renderGym, stats: renderStats })[tab]();
}
$$("#tabbar button").forEach((b) => b.addEventListener("click", () => { go(b.dataset.tab); beep(1200, 0.03, 0.05); }));

// Ripple sur boutons
document.addEventListener("pointerdown", (e) => {
  const b = e.target.closest(".btn, .chip, .opt, .trk-btns button");
  if (!b) return;
  const r = b.getBoundingClientRect(), s = Math.max(r.width, r.height);
  const rp = document.createElement("span"); rp.className = "ripple";
  rp.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
  if (getComputedStyle(b).position === "static") b.style.position = "relative";
  b.appendChild(rp); setTimeout(() => rp.remove(), 650);
});

// Sheet
function openSheet(html, onMount) {
  $("#sheet-body").innerHTML = html;
  $("#sheet").classList.add("on"); $("#sheet-backdrop").classList.add("on");
  onMount && onMount($("#sheet-body"));
}
function askConfirm(title, text, yesLabel, onYes) {
  openSheet(`<h3>${title}</h3><p class="explain">${text}</p><div class="grid-2" style="margin-top:16px"><button class="btn ghost" id="c-no">Annuler</button><button class="btn primary" id="c-yes">${yesLabel}</button></div>`, (b) => {
    $("#c-no", b).onclick = closeSheet;
    $("#c-yes", b).onclick = () => { closeSheet(); onYes(); };
  });
}
function closeSheet() { $("#sheet").classList.remove("on"); $("#sheet-backdrop").classList.remove("on"); }
$("#sheet-backdrop").addEventListener("click", closeSheet);
(() => { // swipe-down pour fermer
  let y0 = null; const sh = $("#sheet");
  sh.addEventListener("touchstart", (e) => { if (sh.scrollTop <= 0) y0 = e.touches[0].clientY; }, { passive: true });
  sh.addEventListener("touchmove", (e) => { if (y0 == null) return; const dy = e.touches[0].clientY - y0; if (dy > 0) sh.style.transform = `translateY(${dy}px)`; }, { passive: true });
  sh.addEventListener("touchend", (e) => { if (y0 == null) return; const dy = e.changedTouches[0].clientY - y0; sh.style.transform = ""; if (dy > 110) closeSheet(); y0 = null; });
})();

// ============================================================
//  ACCUEIL
// ============================================================
const avatars = new Set();
let homeAvatar, hero3d;
const PHRASES = ["On lâche rien 💪", "Mange, dors, soulève.", "Aujourd'hui on bat un record.", "La masse se construit à la cuisine aussi 🍚",
  "Pas d'excuse, que des reps.", "Contrôle la descente !", "T'as bu ton eau ?", "Créatine prise ? 😏", "Progressive overload, frère."];

function updateLevelChip() {
  const l = levelOf(S.xp), a = levelStart(l), b = levelStart(l + 1);
  $("#lvl").textContent = l;
  $("#xptxt").textContent = `${fmt(S.xp)} XP`;
  requestAnimationFrame(() => ($("#xpfill").style.width = `${((S.xp - a) / (b - a)) * 100}%`));
}

function renderHome() {
  const p = S.profile; if (!p) return;
  const now = new Date();
  $("#home-date").textContent = now.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
  $("#home-name").textContent = p.name || "champion";
  if (!homeAvatar) {
    homeAvatar = createAvatar($("#home-avatar"), { mass: avatarMass() }); avatars.add(homeAvatar);
    homeAvatar.react("wave", 2200, false);
    $("#home-avatar").addEventListener("click", () => {
      homeAvatar.react(Math.random() < 0.7 ? "flex" : "celebrate", 1800);
      hero3d?.pump(); beep(660, 0.08); setTimeout(() => beep(990, 0.1), 90);
      const b = $("#avatar-bubble"); b.textContent = PHRASES[(Math.random() * PHRASES.length) | 0];
      b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump");
    });
    const css3d = buildCss3D($(".hero-fallback"));
    hero3d = css3d;
    mountHero3D($("#hero-canvas"), { onReady: () => { $(".hero3d").classList.add("has-webgl"); css3d.stop(); } }).then((h) => { if (h) hero3d = h; else $(".hero3d").classList.add("no3d"); });
  }
  homeAvatar.setMass(avatarMass());
  updateLevelChip();

  // Séance du jour
  const ts = todaySession(), nu = nutrition();
  const tc = $("#today-card");
  if (S.active) {
    const day = program().days.find((d) => d.key === S.active.key);
    const done = S.active.list.reduce((a, it) => a + it.done.filter((s) => s.ok).length, 0);
    const tot = S.active.list.reduce((a, it) => a + it.done.length, 0);
    tc.innerHTML = `<p class="eyebrow">Séance en cours</p><h3>${esc(day?.name || S.active.name)}</h3><p class="focus">${done} / ${tot} séries faites</p>
      <div class="bar" style="margin-bottom:16px"><i style="width:${(done / tot) * 100}%;background:var(--accent)"></i></div>
      <button class="btn primary block" data-go="workout">Reprendre ▶</button>`;
  } else if (ts && ts.done) {
    tc.innerHTML = `<p class="eyebrow">Aujourd'hui</p><h3>SÉANCE FAITE ✅</h3><p class="focus">${esc(ts.log.name)} · ${ts.log.sets.length} séries · ${fmt(ts.log.volume)} kg soulevés</p>
      <div class="meta"><span class="tag g">+${ts.log.xp || 0} XP</span><span class="tag">${ts.log.duration} min</span>${ts.log.prs?.length ? `<span class="tag y">🏆 ${ts.log.prs.length} record(s)</span>` : ""}</div>
      <p class="muted small" style="margin:0">Maintenant : mange ${nu.protein} g de protéines dans la journée et dors 8 h. La croissance se fait au repos.</p>`;
  } else if (ts) {
    const d = ts.day;
    tc.innerHTML = `<p class="eyebrow">Aujourd'hui · ${S.settings.time}</p><h3>${esc(d.name.toUpperCase())}</h3><p class="focus">${esc(d.focus)}</p>
      <div class="meta"><span class="tag y">⏱ ~${estDuration(d)} min</span><span class="tag">${d.items.length} exos</span><span class="tag">${d.items.reduce((a, i) => a + i.sets, 0)} séries</span></div>
      <div class="mini-list">${d.items.map((i) => `<span>${esc(i.ex.name)}</span>`).join("")}</div>
      <button class="btn primary block" data-start="${d.idx}">Lancer la séance 🔥</button>`;
  } else {
    const next = nextTrainingDay();
    tc.innerHTML = `<p class="eyebrow">Aujourd'hui</p><h3>JOUR DE REPOS 😴</h3><p class="focus">Les muscles grossissent maintenant. Mange ton surplus, marche, dors.</p>
      <div class="meta"><span class="tag v">Prochaine séance : ${next}</span></div>
      <button class="btn ghost block" data-go="workout">Faire une séance quand même</button>`;
  }
  $$("[data-go]", tc).forEach((b) => b.addEventListener("click", () => go(b.dataset.go)));
  $$("[data-start]", tc).forEach((b) => b.addEventListener("click", () => startWorkout(+b.dataset.start)));

  // Anneaux
  const ws = weekSessions().length, planned = S.settings.weekdays.length;
  $("#ring-kcal").innerHTML = ringSVG(ws / planned, "#ffd60a", `${ws}/${planned}`, "séances") + `<p>Cette semaine</p>`;
  const st = S.steps[dkey()] || 0;
  $("#ring-steps").innerHTML = ringSVG(st / S.settings.stepGoal, "#2ee6a6", st >= 1000 ? fmt(st / 1000, 1) + "k" : fmt(st), `/ ${fmt(S.settings.stepGoal / 1000, 0)}k pas`) + `<p>Pas aujourd'hui</p>`;
  $("#ring-steps").onclick = () => go("stats");
  animateRings($("#view-home"));

  // Trackers eau / protéines
  renderTrackers();

  // Tip
  let tipI = Math.floor(Date.now() / 864e5) % TIPS.length;
  const drawTip = () => {
    const t = TIPS[tipI];
    $("#tip-card").innerHTML = `<div class="ico">${t.icon}</div><div><p class="eyebrow">Tip · ${t.cat}</p><h4>${t.title}</h4><p>${t.text}</p></div><button class="next" aria-label="Tip suivant">›</button>`;
    $("#tip-card .next").onclick = () => { tipI = (tipI + 1) % TIPS.length; $("#tip-card").animate([{ opacity: 0, transform: "translateX(30px)" }, { opacity: 1, transform: "none" }], { duration: 400, easing: "cubic-bezier(.16,1,.3,1)" }); drawTip(); };
  };
  drawTip();

  // Semaine / streak
  const m = monday(), todayIdx = (now.getDay() + 6) % 7;
  const dots = [1, 2, 3, 4, 5, 6, 0].map((wd, i) => {
    const d = new Date(m); d.setDate(m.getDate() + i);
    const done = S.logs.some((l) => l.date.slice(0, 10) === dkey(d));
    const plan = S.settings.weekdays.includes(wd);
    return `<span class="${done ? "done" : plan ? "plan" : ""} ${i === todayIdx ? "today" : ""}">${DAYS_FR[wd][0]}</span>`;
  }).join("");
  $("#streak-card").innerHTML = `<div class="flame">🔥</div><div style="flex:1"><b style="font-size:17px">${streakWeeks()} semaine(s) de suite</b>
    <div class="muted small">${S.logs.length} séances au total · objectif ${planned}/sem.</div><div class="week-dots">${dots}</div></div>`;
}
// Haltère 3D en CSS (transforms 3D) : affiché pendant le chargement de WebGL ou s'il échoue
function buildCss3D(host) {
  host.innerHTML = "";
  const scene = document.createElement("div"); scene.className = "cdb";
  const rot = document.createElement("div"); rot.className = "cdb-rot"; scene.appendChild(rot);
  for (let i = 0; i < 8; i++) { const b = document.createElement("i"); b.className = "cdb-bar"; b.style.transform = `translate(-50%,-50%) rotateX(${i * 22.5}deg)`; rot.appendChild(b); }
  const plates = [{ r: 86, w: 18, c: "#ffd60a" }, { r: 70, w: 14, c: "#1d1d24" }, { r: 54, w: 12, c: "#ffd60a" }];
  [-1, 1].forEach((side) => {
    let x = side * 58;
    plates.forEach((p) => {
      for (let l = 0; l <= p.w; l += 2) {
        const d = document.createElement("i"); d.className = "cdb-disc";
        const edge = l === 0 || l >= p.w - 1;
        d.style.cssText = `width:${p.r * 2}px;height:${p.r * 2}px;background:${edge ? p.c : `color-mix(in srgb, ${p.c} 70%, #000)`};transform:translate(-50%,-50%) translateX(${x + side * l}px) rotateY(90deg)`;
        if (edge) d.innerHTML = "<b></b>";
        rot.appendChild(d);
      }
      x += side * (p.w + 4);
    });
  });
  host.appendChild(scene);
  let ry = 30, rx = -16, v = 0.45, drag = false, lx = 0, ly = 0, run = true, boost = 0;
  host.addEventListener("pointerdown", (e) => { drag = true; lx = e.clientX; ly = e.clientY; });
  addEventListener("pointermove", (e) => { if (!drag) return; v = (e.clientX - lx) * 0.4; rx = clamp(rx - (e.clientY - ly) * 0.3, -60, 60); lx = e.clientX; ly = e.clientY; }, { passive: true });
  addEventListener("pointerup", () => (drag = false));
  (function loop(t) {
    if (!run) return;
    if (!drag) v += (0.45 + boost * 6 - v) * 0.03; boost *= 0.97;
    ry += v; rot.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) translateY(${Math.sin((t || 0) / 600) * 6}px)`;
    requestAnimationFrame(loop);
  })();
  return { pump() { boost = 1; v += 12; }, stop() { run = false; } };
}
function renderTrackers() {
  const nu = nutrition(), d = dkey();
  const set = (id, v, g) => { const el = $(id); $(".v", el).textContent = fmt(v); $(".g", el).textContent = fmt(g); $(".bar i", el).style.width = `${clamp(v / g, 0, 1) * 100}%`; };
  set("#trk-water", S.water[d] || 0, nu.water);
  set("#trk-prot", S.protein[d] || 0, nu.protein);
}
$$("#trk-water button").forEach((b) => b.addEventListener("click", (e) => {
  const d = dkey(), nu = nutrition(), before = S.water[d] || 0;
  S.water[d] = Math.max(0, before + +b.dataset.add); save(); renderTrackers(); beep(500 + S.water[d] / 10, 0.05, 0.08);
  if (before < nu.water && S.water[d] >= nu.water && !S.settings.bonus["water" + d]) { S.settings.bonus["water" + d] = 1; notify("💧", "Hydratation OK !", `${fmt(nu.water)} ml atteints. +20 XP`); addXP(20, e.clientX, e.clientY); checkBadges(); }
}));
$$("#trk-prot button").forEach((b) => b.addEventListener("click", (e) => {
  const d = dkey(), nu = nutrition(), before = S.protein[d] || 0;
  S.protein[d] = Math.max(0, before + +b.dataset.add); save(); renderTrackers(); beep(400 + S.protein[d] * 2, 0.05, 0.08);
  if (before < nu.protein && S.protein[d] >= nu.protein && !S.settings.bonus["prot" + d]) { S.settings.bonus["prot" + d] = 1; notify("🍗", "Protéines OK !", `${nu.protein} g atteints. Les muscles disent merci. +20 XP`); addXP(20, e.clientX, e.clientY); checkBadges(); }
}));
function nextTrainingDay() {
  const wd = new Date().getDay();
  for (let i = 1; i <= 7; i++) { const d = (wd + i) % 7; if (S.settings.weekdays.includes(d)) return i === 1 ? "demain" : DAYS_LONG[d]; }
  return "—";
}
function streakWeeks() {
  const planned = S.settings.weekdays.length; let n = 0;
  const m = monday();
  for (let w = 0; w < 104; w++) {
    const a = new Date(m); a.setDate(m.getDate() - 7 * w); const b = new Date(a); b.setDate(a.getDate() + 7);
    const c = S.logs.filter((l) => { const d = new Date(l.date); return d >= a && d < b; }).length;
    if (w === 0) { if (c >= planned) n++; continue; }
    if (c >= planned) n++; else break;
  }
  return n;
}
// Tilt 3D sur la carte du jour
(() => {
  const c = $("#today-card");
  c.addEventListener("pointermove", (e) => { const r = c.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; c.style.transform = `perspective(700px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`; });
  c.addEventListener("pointerleave", () => (c.style.transform = ""));
})();
$("#btn-settings").addEventListener("click", openSettings);

// ============================================================
//  PROGRAMME
// ============================================================
let planSeg = "week";
$$("#plan-seg button").forEach((b, i) => b.addEventListener("click", () => {
  planSeg = b.dataset.seg;
  $$("#plan-seg button").forEach((x) => x.classList.toggle("on", x === b));
  $(".seg-pill").style.transform = `translateX(${i * 100}%)`;
  $$("#view-plan .seg-pane").forEach((p) => p.classList.toggle("on", p.id === "plan-" + planSeg));
  renderPlan();
}));
function renderPlan() {
  if (!S.profile) return;
  if (planSeg === "week") renderWeek(); else if (planSeg === "nutri") renderNutri(); else renderTips();
}
function renderWeek() {
  const prog = program(), root = $("#plan-week");
  const nextIdx = S.nextDay % prog.days.length;
  const wds = [...S.settings.weekdays].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7));
  const vol = {};
  prog.days.forEach((d) => d.items.forEach((it) => { const k = muscleKey(it.ex); vol[k] = (vol[k] || 0) + it.sets; }));
  root.innerHTML = `<div class="split-head"><div><p class="eyebrow">Split</p><h3>${prog.name}</h3></div><span class="tag y">${wds.map((d) => DAYS_FR[d]).join(" · ")}</span></div>
  ${prog.days.map((d, i) => `<div class="card day-card ${i === nextIdx ? "next open" : ""}" style="animation:rise .5s ${i * 0.07}s both">
    <button class="day-top"><div class="day-num">${i + 1}</div><div><h4>${esc(d.name)} ${i === nextIdx ? '<span class="tag y" style="margin-left:6px">Prochaine</span>' : ""}</h4><p>${esc(d.focus)} · ~${estDuration(d)} min</p></div><span class="chev">›</span></button>
    <div class="day-body"><div>
      ${d.items.map((it, j) => `<div class="ex-row"><span class="n">${j + 1}</span><div class="nm">${esc(it.ex.name)}<small>${it.ex.eq.map((m) => MA[m]?.name).join(" + ")}${exFav(it.ex) ? " · ❤️" : ""}</small></div><span class="sr">${it.sets} × ${it.ex.r[0]}-${it.ex.r[1]}</span></div>`).join("")}
      <div class="day-actions"><button class="btn primary sm" data-start="${i}" style="flex:1">Lancer cette séance</button></div>
    </div></div></div>`).join("")}
  <div class="card"><h3 class="ct">📊 Séries / muscle / semaine</h3><p class="sub">Zone verte = 10 à 20 séries, la zone efficace pour la prise de masse.</p>
    ${Object.keys(VOL_LABELS).filter((k) => vol[k]).map((k) => `<div class="vol-row"><span>${VOL_LABELS[k]}</span><div class="vol-bar"><span class="zone" style="left:${(10 / 24) * 100}%;width:${(10 / 24) * 100}%"></span><i data-w="${clamp(vol[k] / 24, 0, 1) * 100}"></i></div><b>${vol[k]}</b></div>`).join("")}
  </div>
  <div class="card"><h3 class="ct">🧠 Comment progresser</h3><p class="explain">Chaque exo a une fourchette (ex : <b>6-10 reps</b>). Quand tu fais le haut de la fourchette sur toutes les séries, <b>ajoute 2-2,5 kg</b> la fois suivante. Sinon garde la charge et ajoute 1 rep. L'app te donne l'objectif exact pendant la séance.<br><br>Toutes les <b>6-8 semaines</b> : 1 semaine de deload (moitié des séries).</p></div>`;
  $$(".day-top", root).forEach((b) => b.addEventListener("click", () => b.parentElement.classList.toggle("open")));
  $$("[data-start]", root).forEach((b) => b.addEventListener("click", () => startWorkout(+b.dataset.start)));
  requestAnimationFrame(() => requestAnimationFrame(() => $$(".vol-bar i", root).forEach((i) => (i.style.width = i.dataset.w + "%"))));
}
function weightTrend() {
  const w = S.weights; if (w.length < 2) return null;
  const last = new Date(w[w.length - 1].d);
  const avg = (from, to) => { const a = w.filter((x) => { const d = new Date(x.d); return d > from && d <= to; }); return a.length ? a.reduce((s, x) => s + x.w, 0) / a.length : null; };
  const t1 = new Date(last), t0 = new Date(last); t0.setDate(t0.getDate() - 7); const tm = new Date(last); tm.setDate(tm.getDate() - 14);
  const a1 = avg(t0, t1), a0 = avg(tm, t0);
  if (a1 == null || a0 == null) return null;
  return +(a1 - a0).toFixed(2);
}
function renderNutri() {
  const nu = nutrition(), p = S.profile, root = $("#plan-nutri");
  const tr = weightTrend();
  let advice = `Pèse-toi 3-4 fois par semaine le matin : l'app compare tes moyennes hebdo et te dit s'il faut ajuster.`;
  if (tr != null) {
    if (tr < nu.gainLo) advice = `Ta moyenne a bougé de <b>${tr > 0 ? "+" : ""}${fmt(tr, 2)} kg</b> cette semaine : c'est trop lent. <b>Ajoute 150 kcal/jour</b>.`;
    else if (tr > nu.gainHi * 1.4) advice = `<b>+${fmt(tr, 2)} kg</b> en une semaine : un peu rapide (risque de gras). <b>Enlève 100-150 kcal/jour</b>.`;
    else advice = `<b>+${fmt(tr, 2)} kg</b> cette semaine : parfait, tu es dans la cible. Ne change rien. ✅`;
  }
  const kcalP = nu.protein * 4, kcalF = nu.fat * 9, kcalC = nu.carbs * 4;
  root.innerHTML = `
  <div class="card"><div class="macro-hero">${ringSVG(1, "#ffd60a", `<span id="kc">0</span>`, "kcal / jour", 136)}
    <div class="macro-list">
      <div>🍗 Protéines <b style="float:right">${nu.protein} g</b><div class="bar"><i data-w="${(kcalP / nu.kcal) * 100}" style="background:#ff8a1f"></i></div></div>
      <div>🍚 Glucides <b style="float:right">${nu.carbs} g</b><div class="bar"><i data-w="${(kcalC / nu.kcal) * 100}" style="background:#ffd60a"></i></div></div>
      <div>🥑 Lipides <b style="float:right">${nu.fat} g</b><div class="bar"><i data-w="${(kcalF / nu.kcal) * 100}" style="background:#7c5cff"></i></div></div>
      <div>💧 Eau <b style="float:right">${fmt(nu.water / 1000, 1)} L</b></div>
    </div></div></div>
  <div class="card"><h3 class="ct">📈 Ajustement auto</h3><p class="explain">${advice}</p>
    <p class="explain" style="margin-bottom:0">Cible : <b>+${fmt(nu.gainLo, 2)} à +${fmt(nu.gainHi, 2)} kg / semaine</b> (0,25-0,5 % de ton poids).</p>
    <div class="row-inputs"><button class="btn sm ghost" data-adj="-150">−150 kcal</button><button class="btn sm ghost" data-adj="150">+150 kcal</button><button class="btn sm ghost" data-adj="0">Reset</button></div>
    ${nu.adj ? `<p class="muted small" style="margin:8px 0 0">Ajustement manuel actuel : ${nu.adj > 0 ? "+" : ""}${nu.adj} kcal</p>` : ""}</div>
  <div class="card"><h3 class="ct">🧮 Le calcul</h3><p class="explain">Métabolisme de base (Mifflin-St Jeor) : <b>${fmt(nu.bmr)} kcal</b><br>× activité ${nu.act} (${S.settings.weekdays.length} séances/sem.) = <b>${fmt(nu.tdee)} kcal</b> de maintien<br>+ surplus ${p.level === "debutant" ? "débutant" : p.level === "avance" ? "avancé" : "intermédiaire"} <b>+${nu.surplus} kcal</b> = <b>${fmt(nu.kcal)} kcal</b><br><br>Protéines 2 g/kg · Lipides 0,9 g/kg · Glucides = le reste.</p></div>
  <div class="card"><h3 class="ct">🍽️ Exemple de journée (~${fmt(nu.kcal)} kcal)</h3>
    ${mealPlan(nu).map((m) => `<div class="meal"><span class="t">${m[0]}</span><span>${m[1]}</span></div>`).join("")}
    <p class="muted small" style="margin:10px 0 0">Les quantités sont ajustées à ta cible. Pèse les aliments crus les 2 premières semaines pour prendre le coup d'œil.</p></div>`;
  animateRings(root);
  countUp($("#kc", root), nu.kcal);
  requestAnimationFrame(() => requestAnimationFrame(() => $$(".macro-list .bar i", root).forEach((i) => (i.style.width = i.dataset.w + "%"))));
  $$("[data-adj]", root).forEach((b) => b.addEventListener("click", () => {
    const v = +b.dataset.adj; S.profile.kcalAdj = v === 0 ? 0 : (S.profile.kcalAdj || 0) + v; save(); renderNutri();
    notify("🍽️", "Calories mises à jour", `Nouvelle cible : ${fmt(nutrition().kcal)} kcal / jour`);
  }));
}
function mealPlan(nu) {
  const k = nu.kcal / 3000; // échelle
  const g = (x) => Math.round((x * k) / 5) * 5;
  return [
    ["8h", `${g(90)} g flocons d'avoine + 500 ml lait + 1 banane + ${g(30)} g beurre de cacahuète`],
    ["12h30", `${g(130)} g riz (cru) + ${g(180)} g poulet + légumes + 1 c. huile d'olive`],
    ["16h30", `Skyr 300 g + ${g(40)} g granola + 1 fruit (avant la séance)`],
    ["Post", `Shaker whey 30 g + 2 tranches de pain complet + miel`],
    ["20h30", `${g(140)} g pâtes (cru) + ${g(150)} g bœuf 5 % ou saumon + légumes`],
    ["22h30", `3 œufs ou 200 g fromage blanc + une poignée d'amandes`],
  ];
}
let tipCat = "Tout";
function renderTips() {
  const root = $("#plan-tips");
  const cats = ["Tout", ...new Set(TIPS.map((t) => t.cat))];
  const list = TIPS.filter((t) => tipCat === "Tout" || t.cat === tipCat);
  root.innerHTML = `<div class="chips">${cats.map((c) => `<button class="chip ${c === tipCat ? "on" : ""}" data-c="${c}">${c}</button>`).join("")}</div>
    ${list.map((t, i) => `<div class="card tip" style="animation-delay:${i * 0.05}s"><div class="ico">${t.icon}</div><div><h4>${t.title}</h4><p>${t.text}</p></div></div>`).join("")}`;
  $$(".chip", root).forEach((c) => c.addEventListener("click", () => { tipCat = c.dataset.c; renderTips(); }));
}

// ============================================================
//  SÉANCE
// ============================================================
let wkAvatar, clockTimer;
function startWorkout(dayIdx, force) {
  const prog = program(), d = prog.days[dayIdx];
  if (S.active && S.active.key !== d.key && !force)
    return askConfirm("Séance en cours", `Tu as déjà commencé <b>${esc(S.active.name)}</b>. La remplacer par <b>${esc(d.name)}</b> ?`, "Remplacer", () => { S.active = null; startWorkout(dayIdx, true); });
  if (!S.active || S.active.key !== d.key) {
    S.active = {
      key: d.key, name: d.name, idx: dayIdx, start: Date.now(), cur: 0,
      list: d.items.map((it) => { const sg = suggestion(it.ex); return { ex: it.ex.id, slot: it.slot, done: Array.from({ length: it.sets }, () => ({ w: sg.w, r: sg.r, ok: false })) }; }),
    };
    save();
    notify("🔥", `C'est parti : ${d.name}`, `${d.items.length} exercices. Échauffe-toi bien sur le premier.`);
    beep(660, 0.1); setTimeout(() => beep(880, 0.15), 120);
  }
  go("workout");
}
function renderWorkout() {
  const root = $("#workout-root");
  clearInterval(clockTimer);
  if (wkAvatar) { avatars.delete(wkAvatar); wkAvatar.destroy(); wkAvatar = null; }
  if (!S.profile) return;
  if (!S.active) {
    const prog = program(), nextIdx = S.nextDay % prog.days.length;
    root.innerHTML = `<header class="page-head" style="padding-top:4px"><p class="eyebrow">Choisis ta séance</p><h2 class="title">SÉANCE</h2></header>
      <div class="empty-wk"><div class="ex-avatar" id="wk-av"></div></div>
      ${prog.days.map((d, i) => `<button class="alt-item" data-start="${i}" style="animation:rise .5s ${i * 0.06}s both"><div class="day-num" style="${i === nextIdx ? "background:linear-gradient(135deg,var(--accent),var(--accent-2));color:#111" : ""}">${i + 1}</div><div class="nm">${esc(d.name)}${i === nextIdx ? ' <span class="tag y">Prochaine</span>' : ""}<small>${esc(d.focus)} · ~${estDuration(d)} min</small></div><span>›</span></button>`).join("")}`;
    wkAvatar = createAvatar($("#wk-av"), { mass: avatarMass() }); avatars.add(wkAvatar); wkAvatar.setPose("point");
    $$("[data-start]", root).forEach((b) => b.addEventListener("click", () => startWorkout(+b.dataset.start)));
    return;
  }
  const A = S.active, it = A.list[A.cur], ex = EX[it.ex];
  const sg = suggestion(ex), last = lastSetsFor(ex.id);
  root.innerHTML = `
  <div class="wk-top"><div class="wk-head"><h2>${esc(A.name.toUpperCase())}</h2><span class="wk-clock" id="wk-clock">0:00</span>
    <button class="icon-btn" id="wk-menu" aria-label="Options"><svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></svg></button></div>
    <div class="wk-progress">${A.list.map((x, i) => `<i class="${x.done.every((s) => s.ok) ? "done" : ""} ${i === A.cur ? "cur" : ""}"></i>`).join("")}</div></div>
  <div class="ex-stage" id="ex-stage">
    <div><p class="eyebrow">Exo ${A.cur + 1} / ${A.list.length}</p><h3>${esc(ex.name)}</h3>
      <div class="tags">${ex.eq.map((m) => `<span class="tag ${MA[m].confirmed ? "y" : "v"}">${MA[m].name}</span>`).join("")}<span class="tag">⏱ ${ex.rest}s repos</span><span class="tag">${ex.r[0]}-${ex.r[1]} reps</span></div></div>
    <div class="ex-avatar" id="wk-av"></div></div>
  <div class="cue">💡 ${esc(ex.cue)}</div>
  <div class="target"><span class="ico">🎯</span><span>${sg.txt}</span></div>
  <div class="set-labels"><span>#</span><span>kg</span><span>reps</span><span></span></div>
  <div class="sets" id="sets">${it.done.map((s, i) => setRow(s, i)).join("")}</div>
  <div class="wk-nav"><button class="btn sm ghost" id="add-set">+ Série</button><button class="btn sm ghost" id="swap">⇄ Changer d'exo</button></div>
  ${last ? `<p class="last-time">Dernière fois (${new Date(last.date).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}) : ${last.sets.map((s) => `${fmt(s.w, 1)}×${s.r}`).join(" · ")}</p>` : ""}
  <div class="wk-nav"><button class="btn ghost" id="prev" ${A.cur === 0 ? "disabled style='opacity:.35'" : ""}>← Préc.</button>
    ${A.cur < A.list.length - 1 ? `<button class="btn primary" id="next">Exo suivant →</button>` : `<button class="btn primary" id="finish">Terminer 🏁</button>`}</div>
  ${A.cur < A.list.length - 1 ? `<button class="btn block ghost" id="finish" style="margin-top:10px">Terminer la séance</button>` : ""}`;
  wkAvatar = createAvatar($("#wk-av"), { mass: avatarMass() }); avatars.add(wkAvatar);
  wkAvatar.setPose(it.done.every((s) => s.ok) ? "flex" : animFor(ex));
  $("#ex-stage").animate([{ opacity: 0, transform: "translateX(40px)" }, { opacity: 1, transform: "none" }], { duration: 450, easing: "cubic-bezier(.16,1,.3,1)" });

  const tick = () => { const el = $("#wk-clock"); if (el) el.textContent = mmss((Date.now() - A.start) / 1000); };
  tick(); clockTimer = setInterval(tick, 1000);

  bindSets();
  $("#add-set").onclick = () => { const l = it.done[it.done.length - 1]; it.done.push({ w: l.w, r: l.r, ok: false }); save(); renderWorkout(); };
  $("#swap").onclick = () => openSwap(ex, it);
  $("#prev").onclick = () => { if (A.cur > 0) { A.cur--; save(); renderWorkout(); } };
  $("#next") && ($("#next").onclick = () => { A.cur++; save(); renderWorkout(); });
  $$("#finish").forEach((b) => (b.onclick = finishWorkout));
  $("#wk-menu").onclick = () => openSheet(`<h3>Options de séance</h3>
    <button class="alt-item" id="o-cancel"><div class="nm">🗑️ Abandonner la séance<small>Rien ne sera enregistré</small></div></button>
    <button class="alt-item" id="o-list"><div class="nm">📋 Aller à un exercice<small>${A.list.map((x) => EX[x.ex].name).join(", ")}</small></div></button>`, (b) => {
    $("#o-cancel", b).onclick = () => askConfirm("Abandonner ?", "Rien ne sera enregistré pour cette séance.", "Abandonner", () => { S.active = null; save(); go("workout"); });
    $("#o-list", b).onclick = () => openSheet(`<h3>Exercices</h3>${A.list.map((x, i) => `<button class="alt-item" data-i="${i}"><div class="nm">${i + 1}. ${esc(EX[x.ex].name)}<small>${x.done.filter((s) => s.ok).length}/${x.done.length} séries</small></div>${x.done.every((s) => s.ok) ? "✅" : "›"}</button>`).join("")}`,
      (bb) => $$("[data-i]", bb).forEach((el) => (el.onclick = () => { A.cur = +el.dataset.i; save(); closeSheet(); renderWorkout(); })));
  });
}
function setRow(s, i) {
  return `<div class="set ${s.ok ? "done" : ""} ${s.pr ? "pr" : ""}" data-i="${i}"><span class="i">${s.pr ? "🏆" : i + 1}</span>
    <div class="stepper"><button data-d="-2.5" data-f="w">−</button><input inputmode="decimal" data-f="w" value="${s.w || ""}" placeholder="0"/><button data-d="2.5" data-f="w">+</button></div>
    <div class="stepper"><button data-d="-1" data-f="r">−</button><input inputmode="numeric" data-f="r" value="${s.r || ""}" placeholder="0"/><button data-d="1" data-f="r">+</button></div>
    <button class="chk" aria-label="Valider la série">${s.ok ? "✓" : "○"}</button></div>`;
}
function bindSets() {
  const A = S.active, it = A.list[A.cur], ex = EX[it.ex];
  $$("#sets .set").forEach((row) => {
    const i = +row.dataset.i, s = it.done[i];
    $$(".stepper button", row).forEach((b) => b.addEventListener("click", () => {
      const f = b.dataset.f; let step = +b.dataset.d;
      if (f === "w" && ex.eq.includes("halteres")) step = Math.sign(step) * 2;
      s[f] = Math.max(0, +((+s[f] || 0) + step).toFixed(1)); $(`input[data-f=${f}]`, row).value = s[f];
      // propage la charge aux séries suivantes non faites
      if (f === "w") it.done.forEach((x, j) => { if (j > i && !x.ok) { x.w = s.w; const inp = $(`#sets .set[data-i="${j}"] input[data-f=w]`); if (inp) inp.value = s.w; } });
      save(); beep(f === "w" ? 700 : 900, 0.03, 0.05);
    }));
    $$("input", row).forEach((inp) => inp.addEventListener("change", () => {
      const f = inp.dataset.f; s[f] = Math.max(0, parseFloat(inp.value.replace(",", ".")) || 0);
      it.done.forEach((x, j) => { if (j > i && !x.ok) { x[f] = s[f]; const o = $(`#sets .set[data-i="${j}"] input[data-f=${f}]`); if (o) o.value = s[f]; } });
      save();
    }));
    $(".chk", row).addEventListener("click", (e) => {
      if (s.ok) { s.ok = false; s.pr = false; save(); renderWorkout(); return; }
      if (!(s.r > 0)) { row.animate([{ transform: "translateX(-8px)" }, { transform: "translateX(8px)" }, { transform: "none" }], { duration: 300 }); return; }
      s.ok = true;
      const prev = Math.max(bestFor(ex.id), ...it.done.filter((x, j) => j !== i && x.ok).map((x) => e1rm(x.w, x.r)));
      s.pr = prev > 0 && e1rm(s.w, s.r) > prev + 0.01;
      save();
      row.classList.add("done"); if (s.pr) row.classList.add("pr");
      $(".chk", row).textContent = "✓"; $(".i", row).textContent = s.pr ? "🏆" : i + 1;
      row.animate([{ transform: "scale(1)" }, { transform: "scale(1.04)" }, { transform: "scale(1)" }], { duration: 400, easing: "cubic-bezier(.34,1.56,.64,1)" });
      addXP(10, e.clientX, e.clientY);
      beep(1046, 0.08, 0.12);
      $$(".wk-progress i")[A.cur].classList.toggle("done", it.done.every((x) => x.ok));
      if (s.pr) {
        addXP(50); fanfare(); confetti(90);
        wkAvatar?.react("flex", 2600);
        notify("🏆", "NOUVEAU RECORD !", `${ex.name} : ${fmt(s.w, 1)} kg × ${s.r} (1RM estimé ${fmt(e1rm(s.w, s.r), 1)} kg)`, "pr");
        systemNotify("🏆 Nouveau record !", `${ex.name} : ${fmt(s.w, 1)} kg × ${s.r}`);
      } else wkAvatar?.react("flex", 1200, false);
      const allDone = it.done.every((x) => x.ok);
      const lastEx = A.cur === A.list.length - 1;
      if (allDone && lastEx) { setTimeout(() => notify("🏁", "Dernière série faite !", "Appuie sur Terminer pour enregistrer ta séance."), 500); return; }
      const nextName = allDone ? EX[A.list[A.cur + 1].ex].name : `Série ${i + 2} · ${ex.name}`;
      startRest(ex.rest, `Ensuite : ${nextName}`, allDone);
    });
  });
}
function openSwap(ex, it) {
  const A = S.active;
  const alts = [ex.id, ...ex.alt].map((id) => EX[id]).filter(Boolean);
  const sameMuscle = EXERCISES.filter((e) => e.m === ex.m && (e.sub || "") === (ex.sub || "") && !alts.includes(e));
  const list = [...alts, ...sameMuscle].filter(exAvailable);
  openSheet(`<h3>Changer d'exercice</h3><p class="muted small">Machine prise ? Choisis une alternative pour le même muscle. ❤️ = tes machines préférées.</p>
    ${list.map((e) => `<button class="alt-item" data-id="${e.id}" ${e.id === ex.id ? 'style="border-color:var(--accent)"' : ""}><div class="nm">${esc(e.name)} ${exFav(e) ? "❤️" : ""}<small>${e.eq.map((m) => MA[m].name).join(" + ")} · ${e.r[0]}-${e.r[1]} reps</small></div>${e.id === ex.id ? "✓" : "›"}</button>`).join("")}
    <label class="switch"><span>Toujours utiliser ce choix dans le programme</span><input type="checkbox" id="sw-keep" checked></label>`, (b) => {
    $$("[data-id]", b).forEach((el) => (el.onclick = () => {
      const nex = EX[el.dataset.id];
      if ($("#sw-keep", b).checked) S.overrides[`${A.key}:${it.slot}`] = nex.id;
      const sg = suggestion(nex);
      it.ex = nex.id; it.done = it.done.map((s) => (s.ok ? s : { w: sg.w, r: sg.r, ok: false }));
      save(); closeSheet(); renderWorkout(); notify("⇄", "Exercice changé", nex.name);
    }));
  });
}
function finishWorkout() {
  const A = S.active;
  const sets = A.list.flatMap((it) => it.done.filter((s) => s.ok).map((s) => ({ ex: it.ex, w: +s.w || 0, r: +s.r || 0, pr: !!s.pr })));
  if (!sets.length) return askConfirm("Aucune série validée", "Valide au moins une série avec ✓, ou abandonne la séance.", "Abandonner", () => { S.active = null; save(); go("workout"); });
  const volume = Math.round(sets.reduce((a, s) => a + s.w * s.r, 0));
  const duration = Math.max(1, Math.round((Date.now() - A.start) / 60000));
  const prs = sets.filter((s) => s.pr).map((s) => s.ex);
  const xp = sets.length * 10 + prs.length * 50 + 100;
  const log = { id: Date.now().toString(36), date: new Date().toISOString(), key: A.key, name: A.name, duration, sets, volume, prs, xp };
  S.logs.push(log); S.nextDay = A.idx + 1; S.active = null; save();
  addXP(100);
  clearInterval(clockTimer);
  stopRest(true);
  confetti(200); fanfare(); hero3d?.pump();
  systemNotify("Séance terminée 💪", `${A.name} : ${fmt(volume)} kg soulevés en ${duration} min`);
  openSheet(`<div class="done-hero"><div class="ex-avatar" id="done-av"></div><p class="eyebrow">Séance terminée</p><h2>BIEN JOUÉ ${esc((S.profile.name || "").toUpperCase())} !</h2></div>
    <div class="stat-grid"><div><b id="d-vol">0</b><span>kg soulevés</span></div><div><b>${sets.length}</b><span>séries</span></div><div><b>${duration}</b><span>minutes</span></div></div>
    <div class="stat-grid"><div><b>${prs.length}</b><span>records 🏆</span></div><div><b>+${xp}</b><span>XP</span></div><div><b>${levelOf(S.xp)}</b><span>niveau</span></div></div>
    <p class="explain">Dans les 2 h : un repas avec <b>40 g de protéines</b> et des glucides. Ce soir : <b>7-9 h de sommeil</b>.</p>
    <button class="btn primary block" id="done-ok">Retour à l'accueil</button>`, (b) => {
    const av = createAvatar($("#done-av", b), { mass: avatarMass() }); av.setPose("celebrate");
    countUp($("#d-vol", b), volume, 1500);
    $("#done-ok", b).onclick = () => { closeSheet(); av.destroy(); go("home"); checkBadges(400); };
  });
}

// ---------------- Minuteur de repos ----------------
let restInt, restAdvance = false;
function startRest(sec, nextTxt, advance) {
  restAdvance = advance;
  S.rest = { end: Date.now() + sec * 1000, total: sec, next: nextTxt }; save();
  $("#rest-next").textContent = nextTxt;
  $("#rest").classList.add("on");
  wkAvatar?.setPose("rest");
  clearInterval(restInt); restTick(); restInt = setInterval(restTick, 250);
}
let lastBeepSec = -1;
function restTick() {
  if (!S.rest) return;
  const left = (S.rest.end - Date.now()) / 1000;
  $("#rest-time").textContent = mmss(Math.ceil(Math.max(0, left)));
  $("#rest-prog").style.strokeDashoffset = 553 * (1 - clamp(left / S.rest.total, 0, 1));
  $("#rest").classList.toggle("last", left <= 5);
  const sec = Math.ceil(left);
  if (left <= 5 && left > 0 && sec !== lastBeepSec) { lastBeepSec = sec; beep(880, 0.07, 0.12); }
  if (left <= 0) {
    beep(1320, 0.35, 0.2, "triangle");
    notify("⏰", "Repos terminé !", S.rest.next.replace("Ensuite : ", "C'est reparti : "));
    systemNotify("⏰ Repos terminé", S.rest.next);
    stopRest();
  }
}
function stopRest(silent) {
  clearInterval(restInt); S.rest = null; save(); $("#rest").classList.remove("on", "last"); lastBeepSec = -1;
  if (silent) return;
  if (restAdvance && S.active && S.active.cur < S.active.list.length - 1) { S.active.cur++; save(); renderWorkout(); }
  else if (S.active) wkAvatar?.setPose(animFor(EX[S.active.list[S.active.cur].ex]));
  restAdvance = false;
}
$("#rest-skip").onclick = () => stopRest();
$("#rest-plus").onclick = () => { if (S.rest) { S.rest.end += 30000; S.rest.total += 30; save(); } };
$("#rest-minus").onclick = () => { if (S.rest) { S.rest.end -= 15000; save(); restTick(); } };
document.addEventListener("visibilitychange", () => { if (!document.hidden && S.rest) restTick(); });

// ============================================================
//  SALLE / MACHINES
// ============================================================
let gymFilter = "all";
function renderGym() {
  const root = $("#gym-root");
  const muscles = ["all", "pecs", "dos", "epaules", "bras", "jambes", "abdos", "cardio"];
  const favs = MACHINES.filter((m) => mState(m.id).fav).length, miss = MACHINES.filter((m) => mState(m.id).missing).length;
  const usedBy = (mid) => EXERCISES.filter((e) => e.eq.includes(mid)).length;
  root.innerHTML = `
  <div class="card gym-hero"><p class="eyebrow">Ton club</p><h3>${GYM.name}</h3>
    <div class="row">📍<span>${GYM.address}</span></div><div class="row">🕐<span>${GYM.hours}</span></div>
    <div class="row">🏗️<span>${GYM.surface} · ${GYM.brands}</span></div>
    <div class="row-inputs"><a class="btn sm" href="https://maps.apple.com/?q=${encodeURIComponent("Fitness Park " + GYM.address)}" target="_blank" rel="noopener">🗺️ Itinéraire</a><a class="btn sm ghost" href="tel:${GYM.phone.replace(/\s/g, "")}">📞 Appeler</a></div></div>
  <div class="card"><p class="explain" style="margin:0">❤️ <b>J'aime</b> = l'app la met en priorité dans ton programme · ✓ <b>Vue</b> = tu l'as trouvée à la salle · 🚫 <b>Pas là</b> = l'app la remplace automatiquement.<br><span class="tag y" style="margin-top:8px">Officiel</span> listé par le club · <span class="tag v">À vérifier</span> machine standard des marques du club</p>
    <p class="muted small" style="margin:10px 0 0">${favs} préférée(s) · ${miss} absente(s)</p></div>
  <div class="chips">${muscles.map((m) => `<button class="chip ${gymFilter === m ? "on" : ""}" data-m="${m}">${m === "all" ? "Toutes" : MUSCLES[m]}</button>`).join("")}</div>
  ${ZONES.map((z) => {
    const ms = MACHINES.filter((m) => m.zone === z.id && (gymFilter === "all" || m.muscles.includes(gymFilter)));
    if (!ms.length) return "";
    return `<div class="zone-title">${z.icon} ${z.name}</div>` + ms.map((m, i) => {
      const st = mState(m.id);
      return `<div class="card mach ${st.missing ? "missing" : ""}" style="animation-delay:${i * 0.04}s" data-id="${m.id}">
        <div class="mach-top"><h4>${esc(m.name)}<small>${m.brand ? esc(m.brand) + " · " : ""}${m.muscles.map((x) => MUSCLES[x]).join(", ")} · ${usedBy(m.id)} exo(s)</small></h4><span class="tag ${m.confirmed ? "y" : "v"}">${m.confirmed ? "Officiel" : "À vérifier"}</span></div>
        <p>💡 ${esc(m.tip)}</p>
        <div class="mach-actions"><button class="fav ${st.fav ? "on" : ""}" data-a="fav">${st.fav ? "❤️" : "🤍"} J'aime</button><button class="found ${st.found ? "on" : ""}" data-a="found">✓ Vue</button><button class="miss ${st.missing ? "on" : ""}" data-a="missing">🚫 Pas là</button></div></div>`;
    }).join("");
  }).join("")}`;
  $$(".chip", root).forEach((c) => c.addEventListener("click", () => { gymFilter = c.dataset.m; renderGym(); }));
  $$(".mach-actions button", root).forEach((b) => b.addEventListener("click", (e) => {
    const id = b.closest(".mach").dataset.id, a = b.dataset.a;
    const st = (S.machines[id] = { ...mState(id) });
    st[a] = !st[a];
    if (a === "missing" && st.missing) st.fav = false;
    if (a === "fav" && st.fav) { st.missing = false; b.classList.add("heart-pop"); beep(880, 0.08); setTimeout(() => beep(1320, 0.1), 80); }
    save();
    b.classList.toggle("on", st[a]);
    if (a === "fav") b.innerHTML = `${st.fav ? "❤️" : "🤍"} J'aime`;
    if (a === "missing") { b.closest(".mach").classList.toggle("missing", st.missing); notify("🔁", st.missing ? "Programme adapté" : "Machine réactivée", st.missing ? `${MA[id].name} remplacée par une alternative dans ton plan.` : `${MA[id].name} peut revenir dans ton plan.`); }
    if (a === "found" && st.found) { addXP(5, e.clientX, e.clientY); checkBadges(); }
  }));
}

// ============================================================
//  SUIVI : pas, poids, records, historique
// ============================================================
let pedo = null;
function renderStats() {
  const root = $("#stats-root"), d = dkey(), st = S.steps[d] || 0, goal = S.settings.stepGoal;
  const days7 = Array.from({ length: 7 }, (_, i) => { const x = new Date(); x.setDate(x.getDate() - (6 - i)); return x; });
  const max7 = Math.max(goal, ...days7.map((x) => S.steps[dkey(x)] || 0));
  const wpts = S.weights.slice(-40).map((w) => ({ v: w.w, l: new Date(w.d).toLocaleDateString("fr-FR", { day: "numeric", month: "short" }) }));
  const tr = weightTrend(), nu = nutrition();
  // records
  const best = {};
  S.logs.forEach((l) => l.sets.forEach((s) => { const v = e1rm(s.w, s.r); if (!best[s.ex] || v > best[s.ex].v) best[s.ex] = { v, s, date: l.date }; }));
  const prList = Object.entries(best).sort((a, b) => b[1].v - a[1].v).slice(0, 10);
  // séries par muscle cette semaine
  const vol = {}; weekSessions().forEach((l) => l.sets.forEach((s) => { const k = muscleKey(EX[s.ex] || { m: "pecs" }); vol[k] = (vol[k] || 0) + 1; }));

  S.badges = S.badges || {};
  const nb = BADGES.filter((b) => S.badges[b.id]).length;
  root.innerHTML = `
  <div class="card"><h3 class="ct">🫀 Carte musculaire <span class="tag" style="margin-left:auto">touche pour tourner</span></h3><p class="sub">Muscles travaillés cette semaine (séries). Plus c'est chaud, plus c'est bossé.</p>
    <div class="mmap" id="mmap"><div class="mmap-inner"><div class="mmap-face">${bodySVG("front", vol)}<span>Face</span></div><div class="mmap-face back">${bodySVG("back", vol)}<span>Dos</span></div></div></div>
    <div class="heat-legend"><span>0</span><i></i><span>10</span><i class="b"></i><span>20+ séries</span></div></div>

  <div class="card"><h3 class="ct">🏅 Badges <span class="tag y" style="margin-left:auto">${nb} / ${BADGES.length}</span></h3>
    <div class="badges">${BADGES.map((b, i) => `<button class="bdg ${S.badges[b.id] ? "on" : ""}" data-b="${b.id}" style="animation-delay:${i * 0.03}s"><span>${S.badges[b.id] ? b.icon : "🔒"}</span><small>${b.name}</small></button>`).join("")}</div></div>

  <div class="card"><h3 class="ct">🚶 Pas du jour</h3>
    <div class="steps-top">${ringSVG(st / goal, "#2ee6a6", Math.round((st / goal) * 100) + "%", "objectif", 104)}
      <div><div class="big-num" id="st-num">0</div><div class="muted small">objectif ${fmt(goal)} · ≈ ${fmt(st * 0.04)} kcal</div></div></div>
    <div class="row-inputs"><input class="field" id="st-in" inputmode="numeric" placeholder="Nombre de pas (app Santé)"/><button class="btn sm primary" id="st-save">OK</button></div>
    <div class="row-inputs"><button class="btn sm ghost" id="st-paste" style="flex:1">📋 Coller depuis Raccourci</button><button class="btn sm ghost" id="st-add" style="flex:1">+1 000</button></div>
    <div class="pedo ${pedo ? "on" : ""}" id="pedo"><span class="feet">👟</span><div style="flex:1"><b>Mode marche live</b><div class="muted small">Compte tes pas avec l'accéléromètre tant que l'app est ouverte</div></div>${pedo ? `<span class="live" id="pedo-n">${pedo.n}</span>` : ""}<button class="btn sm ${pedo ? "" : "primary"}" id="pedo-btn">${pedo ? "Stop" : "Go"}</button></div>
    <div class="bars7">${days7.map((x) => { const v = S.steps[dkey(x)] || 0; return `<div><i class="${v < goal ? "low" : ""}" style="height:${Math.max(2, (v / max7) * 100)}%"></i><span>${DAYS_FR[x.getDay()]}</span></div>`; }).join("")}</div>
    <details class="guide"><summary>⚡ Synchroniser auto avec l'app Santé (Raccourci iPhone)</summary>
      <p>Une web app ne peut pas lire Apple Santé directement. Ce Raccourci copie tes pas en 1 tap :</p>
      <ol><li>Ouvre l'app <b>Raccourcis</b> → <b>+</b> nouveau raccourci, nomme-le « Pas Iron ».</li>
      <li>Ajoute <b>Rechercher des échantillons de santé</b> : Type = <b>Pas</b>, Date de début = <b>Aujourd'hui</b>, Regrouper par = <b>Jour</b>.</li>
      <li>Ajoute <b>Calculer les statistiques</b> → <b>Somme</b>.</li>
      <li>Ajoute <b>Copier dans le presse-papiers</b>.</li>
      <li>Ajoute <b>Afficher une notification</b> « Pas copiés 👟 ».</li>
      <li>Onglet <b>Automatisation</b> → Heure de la journée → 21:30 → lance « Pas Iron ».</li></ol>
      <p>Ensuite ici : <b>📋 Coller depuis Raccourci</b>. Option : remplace l'étape 4 par <b>Ouvrir l'URL</b> <code>${location.origin + location.pathname}?steps=</code> + le résultat (si tu utilises l'app dans Safari).</p></details>
  </div>

  <div class="card"><h3 class="ct">⚖️ Poids</h3>
    <div style="display:flex;align-items:flex-end;gap:14px"><div class="big-num">${S.weights.length ? fmt(S.weights[S.weights.length - 1].w, 1) : fmt(S.profile.weight, 1)}<small>kg</small></div>
    <div class="muted small" style="padding-bottom:8px">${tr != null ? `${tr >= 0 ? "▲ +" : "▼ "}${fmt(tr, 2)} kg / sem.` : "tendance après 2 sem."}<br>cible +${fmt(nu.gainLo, 2)} → +${fmt(nu.gainHi, 2)}</div></div>
    ${lineChart(wpts)}
    <div class="row-inputs"><input class="field" id="w-in" inputmode="decimal" placeholder="Poids ce matin (kg)"/><button class="btn sm primary" id="w-save">Ajouter</button></div>
    ${S.profile.goalWeight ? `<p class="muted small" style="margin:10px 0 0">Objectif : ${fmt(S.profile.goalWeight, 1)} kg · encore ${fmt(Math.max(0, S.profile.goalWeight - (S.weights.at(-1)?.w || S.profile.weight)), 1)} kg ≈ ${Math.ceil(Math.max(0, S.profile.goalWeight - (S.weights.at(-1)?.w || S.profile.weight)) / ((nu.gainLo + nu.gainHi) / 2))} semaines</p>` : ""}
  </div>

  <div class="card"><h3 class="ct">🎯 Séries par muscle cette semaine</h3><p class="sub">Objectif : 10-20 par muscle (zone verte).</p>
    ${Object.keys(VOL_LABELS).map((k) => `<div class="vol-row"><span>${VOL_LABELS[k]}</span><div class="vol-bar"><span class="zone" style="left:${(10 / 24) * 100}%;width:${(10 / 24) * 100}%"></span><i data-w="${clamp((vol[k] || 0) / 24, 0, 1) * 100}"></i></div><b>${vol[k] || 0}</b></div>`).join("")}
  </div>

  <div class="card"><h3 class="ct">🏆 Records (1RM estimé)</h3>
    ${prList.length ? prList.map(([id, b], i) => `<div class="pr-row"><span class="medal">${["🥇", "🥈", "🥉"][i] || "🏅"}</span><div class="nm">${esc(EX[id]?.name || id)}<small>${fmt(b.s.w, 1)} kg × ${b.s.r} · ${new Date(b.date).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}</small></div><span class="v">${fmt(b.v, 1)} kg</span></div>`).join("") : `<p class="muted small">Tes records apparaîtront ici après ta première séance.</p>`}
  </div>

  <div class="card"><h3 class="ct">📓 Historique</h3>
    ${S.logs.length ? S.logs.slice(-15).reverse().map((l) => `<div class="hist-row"><div class="nm">${esc(l.name)}<small>${new Date(l.date).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" })} · ${l.duration} min · ${l.sets.length} séries</small></div><span class="tag ${l.prs.length ? "y" : ""}">${fmt(l.volume)} kg${l.prs.length ? " 🏆" : ""}</span></div>`).join("") : `<p class="muted small">Aucune séance pour l'instant. Lance ta première ! 💪</p>`}
  </div>`;
  animateRings(root);
  countUp($("#st-num", root), st);
  $("#mmap", root).onclick = () => { $("#mmap", root).classList.toggle("flip"); beep(520, 0.06, 0.06); };
  $$(".bdg", root).forEach((el) => (el.onclick = () => { const b = BADGES.find((x) => x.id === el.dataset.b);
    notify(S.badges[b.id] ? b.icon : "🔒", b.name, S.badges[b.id] ? `${b.desc} · débloqué le ${new Date(S.badges[b.id]).toLocaleDateString("fr-FR")}` : `À débloquer : ${b.desc}`); }));
  requestAnimationFrame(() => requestAnimationFrame(() => $$(".vol-bar i", root).forEach((i) => (i.style.width = i.dataset.w + "%"))));

  const setSteps = (v, src) => {
    v = Math.round(v); if (!(v >= 0) || v > 100000) return notify("⚠️", "Valeur invalide", "Entre un nombre de pas entre 0 et 100 000.");
    const before = S.steps[d] || 0; S.steps[d] = v; save();
    if (before < goal && v >= goal && !S.settings.bonus["steps" + d]) { S.settings.bonus["steps" + d] = 1; addXP(30); confetti(80); notify("🚶", "Objectif de pas atteint !", `${fmt(v)} pas. +30 XP`); }
    else notify("👟", "Pas enregistrés", `${fmt(v)} pas aujourd'hui${src ? " (" + src + ")" : ""}`);
    renderStats(); checkBadges();
  };
  $("#st-save").onclick = () => setSteps(+$("#st-in").value.replace(/\D/g, ""));
  $("#st-add").onclick = () => setSteps(st + 1000);
  $("#st-paste").onclick = async () => {
    try { const t = await navigator.clipboard.readText(); const n = parseInt(String(t).replace(/[^\d]/g, ""), 10); if (isNaN(n)) throw 0; setSteps(n, "Raccourci"); }
    catch { notify("📋", "Rien à coller", "Lance d'abord ton Raccourci « Pas Iron » (voir guide ci-dessous)."); }
  };
  $("#pedo-btn").onclick = togglePedometer;
  $("#w-save").onclick = () => {
    const v = parseFloat($("#w-in").value.replace(",", "."));
    if (!(v > 30 && v < 250)) return notify("⚠️", "Poids invalide", "Entre ton poids en kg, ex : 72,4");
    S.weights = S.weights.filter((w) => w.d !== d); S.weights.push({ d, w: v }); S.weights.sort((a, b) => (a.d < b.d ? -1 : 1));
    S.profile.weight = v; save();
    if (!S.settings.bonus["w" + d]) { S.settings.bonus["w" + d] = 1; addXP(10); }
    notify("⚖️", "Pesée enregistrée", `${fmt(v, 1)} kg · tes calories sont recalculées (${fmt(nutrition().kcal)} kcal).`);
    renderStats(); checkBadges();
  };
}
async function togglePedometer() {
  if (pedo) { window.removeEventListener("devicemotion", pedo.h); const n = pedo.n; pedo = null; const d = dkey(); S.steps[d] = (S.steps[d] || 0) + n; save(); notify("👟", "Marche terminée", `+${fmt(n)} pas ajoutés`); renderStats(); return; }
  try { if (typeof DeviceMotionEvent?.requestPermission === "function") { const r = await DeviceMotionEvent.requestPermission(); if (r !== "granted") throw 0; } }
  catch { return notify("⚠️", "Capteur refusé", "Autorise « Mouvement et orientation » pour compter tes pas."); }
  if (!("DeviceMotionEvent" in window)) return notify("⚠️", "Pas de capteur", "Ton appareil ne fournit pas l'accéléromètre.");
  let avg = 9.8, lastStep = 0, above = false;
  pedo = { n: 0, h: (e) => {
    const a = e.accelerationIncludingGravity; if (!a) return;
    const m = Math.sqrt((a.x || 0) ** 2 + (a.y || 0) ** 2 + (a.z || 0) ** 2);
    avg = avg * 0.92 + m * 0.08;
    const now = performance.now();
    if (!above && m > avg + 1.6 && now - lastStep > 300) { above = true; lastStep = now; pedo.n++; const el = $("#pedo-n"); if (el) el.textContent = pedo.n; }
    if (above && m < avg) above = false;
  } };
  window.addEventListener("devicemotion", pedo.h);
  renderStats();
  notify("👟", "Mode marche activé", "Garde l'app ouverte en poche, je compte.");
}
// Import des pas depuis l'URL (?steps=1234)
(() => {
  const u = new URL(location.href); const v = u.searchParams.get("steps") || (location.hash.match(/steps=(\d+)/) || [])[1];
  if (v && /^\d+$/.test(v)) { S.steps[dkey()] = +v; save(); setTimeout(() => notify("👟", "Pas synchronisés", `${fmt(+v)} pas importés depuis Santé`), 900); u.searchParams.delete("steps"); history.replaceState(null, "", u.pathname); }
})();

// ============================================================
//  RÉGLAGES & RAPPELS
// ============================================================
function openSettings() {
  const p = S.profile, s = S.settings;
  const notifState = !("Notification" in window) ? "non dispo (installe l'app sur l'écran d'accueil)" : Notification.permission === "granted" ? "activées ✅" : Notification.permission === "denied" ? "bloquées dans Réglages iOS" : "pas encore activées";
  openSheet(`<h3>Réglages & rappels</h3>
  <div class="form-row"><label>Prénom</label><input class="field" id="s-name" value="${esc(p.name || "")}"/></div>
  <div class="grid-2"><div class="form-row"><label>Âge</label><input class="field" id="s-age" inputmode="numeric" value="${p.age}"/></div><div class="form-row"><label>Taille (cm)</label><input class="field" id="s-h" inputmode="numeric" value="${p.height}"/></div></div>
  <div class="grid-2"><div class="form-row"><label>Poids (kg)</label><input class="field" id="s-w" inputmode="decimal" value="${p.weight}"/></div><div class="form-row"><label>Poids visé (kg)</label><input class="field" id="s-gw" inputmode="decimal" value="${p.goalWeight || ""}"/></div></div>
  <div class="form-row"><label>Niveau</label><select class="field" id="s-lvl"><option value="debutant">Débutant (&lt; 1 an)</option><option value="inter">Intermédiaire (1-3 ans)</option><option value="avance">Avancé (3 ans +)</option></select></div>
  <div class="form-row"><label>Jours d'entraînement (3 à 6)</label><div class="days-pick" id="s-days">${[1, 2, 3, 4, 5, 6, 0].map((d) => `<button data-d="${d}" class="${s.weekdays.includes(d) ? "on" : ""}">${DAYS_FR[d]}</button>`).join("")}</div></div>
  <div class="grid-2"><div class="form-row"><label>Heure de séance</label><input class="field" type="time" id="s-time" value="${s.time}"/></div><div class="form-row"><label>Objectif pas</label><input class="field" id="s-steps" inputmode="numeric" value="${s.stepGoal}"/></div></div>
  <label class="switch"><span>🔊 Sons & bips du minuteur</span><input type="checkbox" id="s-sound" ${s.sound ? "checked" : ""}></label>
  <div class="card" style="margin-top:14px"><h3 class="ct">🔔 Rappels</h3>
    <p class="explain">Notifications de l'app : <b>${notifState}</b>. Elles s'affichent pour la fin du repos et tes records.</p>
    <button class="btn sm block" id="s-notif">Activer les notifications</button>
    <p class="explain" style="margin-top:14px">Pour des <b>vrais rappels même app fermée</b>, ajoute-les à ton Calendrier iPhone : séances (1 h et 10 min avant), créatine 9h, pesée lundi 8h, pas à 21h30.</p>
    <button class="btn primary sm block" id="s-ics">📅 Ajouter les rappels au Calendrier</button></div>
  <div class="grid-2" style="margin-top:4px"><button class="btn sm ghost" id="s-export">💾 Sauvegarder</button><label class="btn sm ghost">📂 Restaurer<input type="file" id="s-import" accept="application/json" hidden></label></div>
  <button class="btn block primary" id="s-save" style="margin-top:14px">Enregistrer</button>
  <button class="btn block ghost" id="s-reset" style="margin-top:10px;color:var(--red)">Tout réinitialiser</button>
  <p class="muted small" style="text-align:center;margin-top:16px">Iron Ilyes · données stockées uniquement sur ton iPhone</p>`, (b) => {
    $("#s-lvl", b).value = p.level;
    let wds = [...s.weekdays];
    $$("#s-days button", b).forEach((x) => x.addEventListener("click", () => {
      const d = +x.dataset.d;
      if (wds.includes(d)) { if (wds.length <= 3) return notify("⚠️", "Minimum 3 jours", "Pour une prise de masse efficace, garde au moins 3 séances."); wds = wds.filter((y) => y !== d); }
      else { if (wds.length >= 6) return notify("⚠️", "Maximum 6 jours", "Garde au moins 1 jour de repos complet."); wds.push(d); }
      x.classList.toggle("on", wds.includes(d));
    }));
    $("#s-notif", b).onclick = async () => {
      if (!("Notification" in window)) return notify("📲", "Installe d'abord l'app", "Sur iPhone, les notifications marchent quand l'app est sur l'écran d'accueil (iOS 16.4+).");
      const r = await Notification.requestPermission();
      if (r === "granted") { notify("🔔", "Notifications activées", "Tu seras prévenu à la fin de chaque repos."); systemNotify("Iron Ilyes", "Les notifications marchent 💪"); }
      else notify("🔕", "Refusé", "Tu peux les réactiver dans Réglages > Notifications.");
    };
    $("#s-ics", b).onclick = () => exportICS(wds, $("#s-time", b).value || s.time);
    $("#s-export", b).onclick = exportData;
    $("#s-import", b).onchange = (e) => importData(e.target.files[0]);
    $("#s-save", b).onclick = () => {
      const num = (id, d) => { const v = parseFloat($(id, b).value.replace(",", ".")); return isFinite(v) ? v : d; };
      Object.assign(p, { name: $("#s-name", b).value.trim(), age: num("#s-age", p.age), height: num("#s-h", p.height), weight: num("#s-w", p.weight), goalWeight: num("#s-gw", p.goalWeight), level: $("#s-lvl", b).value });
      const changedSplit = wds.length !== s.weekdays.length;
      s.weekdays = wds.sort(); s.time = $("#s-time", b).value || s.time; s.stepGoal = Math.round(num("#s-steps", s.stepGoal)); s.sound = $("#s-sound", b).checked;
      if (changedSplit) { S.nextDay = 0; S.overrides = {}; }
      save(); closeSheet(); go(curTab);
      notify("✅", "Réglages enregistrés", changedSplit ? `Nouveau programme : ${program().name}` : `Objectif : ${fmt(nutrition().kcal)} kcal / jour`);
    };
    $("#s-reset", b).onclick = () => askConfirm("Tout effacer ?", "Séances, poids, records et réglages seront supprimés de ce téléphone.", "Effacer", () => { try { localStorage.removeItem(KEY); } catch {} location.reload(); });
  });
}
function icsDate(d) { return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`; }
async function exportICS(weekdays, time) {
  const [hh, mm] = time.split(":").map(Number);
  const prog = program();
  const now = new Date(), stamp = now.toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
  const ev = [];
  const nextOcc = (wd, h, m) => { const d = new Date(); d.setHours(h, m, 0, 0); while (d.getDay() !== wd || d < now) d.setDate(d.getDate() + 1); return d; };
  const alarm = (min, txt) => `BEGIN:VALARM\r\nACTION:DISPLAY\r\nDESCRIPTION:${txt}\r\nTRIGGER:-PT${min}M\r\nEND:VALARM`;
  const sorted = [...weekdays].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7));
  sorted.forEach((wd, i) => {
    const day = prog.days[i % prog.days.length], st = nextOcc(wd, hh, mm), en = new Date(st.getTime() + estDuration(day) * 60000);
    ev.push(["BEGIN:VEVENT", `UID:iron-${wd}-${Date.now()}@iron-ilyes`, `DTSTAMP:${stamp}`, `DTSTART:${icsDate(st)}`, `DTEND:${icsDate(en)}`, `RRULE:FREQ=WEEKLY;BYDAY=${ICS_DAYS[wd]}`,
      `SUMMARY:🏋️ ${day.name} — Fitness Park`, `LOCATION:${GYM.address.replace(/,/g, "\\,")}`, `DESCRIPTION:${day.focus.replace(/,/g, "\\,")}. Ouvre Iron Ilyes pour lancer la séance.`,
      alarm(60, "Séance dans 1 h : mange tes glucides 🍚"), alarm(10, "Séance dans 10 min, go 💪"), "END:VEVENT"].join("\r\n"));
  });
  const daily = (h, m, title, rule, desc) => { const d = new Date(); d.setHours(h, m, 0, 0); if (d < now) d.setDate(d.getDate() + 1);
    if (rule.includes("BYDAY=MO")) while (d.getDay() !== 1) d.setDate(d.getDate() + 1);
    const e = new Date(d.getTime() + 10 * 60000);
    ev.push(["BEGIN:VEVENT", `UID:iron-${title.length}-${h}${m}-${Date.now()}@iron-ilyes`, `DTSTAMP:${stamp}`, `DTSTART:${icsDate(d)}`, `DTEND:${icsDate(e)}`, `RRULE:${rule}`, `SUMMARY:${title}`, `DESCRIPTION:${desc}`, alarm(0, title), "END:VEVENT"].join("\r\n")); };
  daily(9, 0, "🧂 Créatine 5 g + grand verre d'eau", "FREQ=DAILY", "Tous les jours\\, même au repos.");
  daily(8, 0, "⚖️ Pesée à jeun", "FREQ=WEEKLY;BYDAY=MO", "Note ton poids dans Iron Ilyes > Suivi.");
  daily(21, 30, "👟 Note tes pas du jour", "FREQ=DAILY", "Lance le Raccourci puis colle dans Iron Ilyes.");
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Iron Ilyes//FR", "CALSCALE:GREGORIAN", "X-WR-CALNAME:Iron Ilyes", ...ev, "END:VCALENDAR"].join("\r\n");
  const file = new File([ics], "iron-ilyes-rappels.ics", { type: "text/calendar" });
  try { if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], title: "Rappels Iron Ilyes" }); return; } } catch (e) { if (e?.name === "AbortError") return; }
  const a = document.createElement("a"); a.href = URL.createObjectURL(file); a.download = file.name; document.body.appendChild(a); a.click(); a.remove();
  notify("📅", "Fichier calendrier prêt", "Ouvre-le et touche « Tout ajouter » pour recevoir les rappels.");
}
function exportData() {
  const blob = new Blob([JSON.stringify(S)], { type: "application/json" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `iron-ilyes-${dkey()}.json`; a.click();
  notify("💾", "Sauvegarde créée", "Garde ce fichier dans Fichiers / iCloud.");
}
function importData(f) {
  if (!f) return; const r = new FileReader();
  r.onload = () => { try { const d = JSON.parse(r.result); if (!d.profile) throw 0; localStorage.setItem(KEY, JSON.stringify(d)); location.reload(); } catch { notify("⚠️", "Fichier invalide", "Ce n'est pas une sauvegarde Iron Ilyes."); } };
  r.readAsText(f);
}

// ============================================================
//  ONBOARDING
// ============================================================
function onboarding() {
  const o = $("#onboarding"); o.classList.remove("hidden");
  const D = { name: "", age: 20, sex: "m", height: 178, weight: 72, level: "inter", days: 4, time: "18:30", priorities: ["bras", "epaules"], goalWeight: null };
  let step = 0, av;
  const steps = [
    () => `<div class="onb-avatar" id="onb-av"></div><p class="eyebrow">Fitness Park Livry-Gargan</p><h2>TON COACH<br>PRISE DE MASSE</h2>
      <p class="lead">Programme calculé pour toi, adapté aux machines de ta salle, suivi des séances, des pas, du poids et des rappels. 100 % gratuit, tout reste sur ton iPhone.</p><div class="grow"></div>`,
    () => `<p class="eyebrow">1 / 5</p><h2>C'EST QUI LE BOSS ?</h2>
      <div class="form-row"><label>Prénom</label><input class="field" id="o-name" placeholder="Ilyes" value="${esc(D.name)}" autocomplete="given-name"/></div>
      ${slider("o-age", "Âge", D.age, 15, 60, 1, "ans")}
      <div class="opt-grid cols2"><button class="opt ${D.sex === "m" ? "on" : ""}" data-sex="m"><b>Homme</b></button><button class="opt ${D.sex === "f" ? "on" : ""}" data-sex="f"><b>Femme</b></button></div><div class="grow"></div>`,
    () => `<p class="eyebrow">2 / 5</p><h2>TES MENSURATIONS</h2>${slider("o-h", "Taille", D.height, 145, 210, 1, "cm")}${slider("o-w", "Poids actuel", D.weight, 40, 140, 0.5, "kg")}
      ${slider("o-gw", "Poids visé", D.goalWeight || D.weight + 6, 40, 150, 0.5, "kg")}<div class="grow"></div>`,
    () => `<p class="eyebrow">3 / 5</p><h2>TON NIVEAU</h2><div class="opt-grid">
      ${[["debutant", "Débutant", "Moins d'1 an de muscu sérieuse"], ["inter", "Intermédiaire", "1 à 3 ans, tu connais les bases"], ["avance", "Avancé", "3 ans +, la progression est lente"]].map(([v, t, s]) => `<button class="opt ${D.level === v ? "on" : ""}" data-lvl="${v}"><b>${t}</b><span>${s}</span></button>`).join("")}</div><div class="grow"></div>`,
    () => `<p class="eyebrow">4 / 5</p><h2>TA SEMAINE</h2><div class="opt-grid cols2">
      ${[3, 4, 5, 6].map((n) => `<button class="opt ${D.days === n ? "on" : ""}" data-days="${n}"><b>${n} jours</b><span>${SPLITS[n].name}</span></button>`).join("")}</div>
      <div class="form-row"><label>Heure habituelle à la salle</label><input class="field" type="time" id="o-time" value="${D.time}"/></div><div class="grow"></div>`,
    () => `<p class="eyebrow">5 / 5</p><h2>TES PRIORITÉS</h2><p class="lead">Les muscles choisis reçoivent une série en plus.</p><div class="opt-grid cols2">
      ${["pecs", "dos", "epaules", "bras", "jambes", "abdos"].map((m) => `<button class="opt ${D.priorities.includes(m) ? "on" : ""}" data-prio="${m}"><b>${MUSCLES[m]}</b></button>`).join("")}</div><div class="grow"></div>`,
    () => {
      S.profile = { ...D, createdAt: Date.now() }; S.settings.weekdays = DEFAULT_WEEKDAYS[D.days]; S.settings.time = D.time;
      const nu = nutrition();
      return `<div class="onb-avatar" id="onb-av"></div><p class="eyebrow">Ton plan est prêt</p><h2>LET'S GO ${esc((D.name || "").toUpperCase())} 🔥</h2>
      <div class="summary-grid"><div><b>${fmt(nu.kcal)}</b><span>kcal / jour</span></div><div><b>${nu.protein} g</b><span>protéines / jour</span></div>
      <div><b>${D.days}×</b><span>${SPLITS[D.days].name}</span></div><div><b>+${fmt(nu.gainLo, 1)}-${fmt(nu.gainHi, 1)}</b><span>kg / semaine visés</span></div></div><div class="grow"></div>`;
    },
  ];
  function slider(id, label, v, min, max, st, unit) {
    return `<div class="slider-box"><div class="top"><label class="muted small">${label}</label><span class="val"><span id="${id}-v">${fmt(v, st < 1 ? 1 : 0)}</span><small>${unit}</small></span></div>
      <input type="range" id="${id}" min="${min}" max="${max}" step="${st}" value="${v}" style="--p:${((v - min) / (max - min)) * 100}%"/></div>`;
  }
  function draw() {
    av?.destroy(); av = null;
    o.innerHTML = `<div class="onb-dots">${steps.map((_, i) => `<i class="${i === step ? "on" : ""}"></i>`).join("")}</div><div class="onb-step">${steps[step]()}
      <div class="onb-nav">${step > 0 ? `<button class="btn ghost" id="o-back" style="flex:.4">←</button>` : ""}<button class="btn primary" id="o-next">${step === 0 ? "Commencer" : step === steps.length - 1 ? "C'est parti 🔥" : "Continuer"}</button></div></div>`;
    const avEl = $("#onb-av", o);
    if (avEl) { av = createAvatar(avEl, { mass: 1 }); av.setPose(step === 0 ? "wave" : "celebrate"); if (step === steps.length - 1) { confetti(); fanfare(); } }
    $$("input[type=range]", o).forEach((r) => r.addEventListener("input", () => {
      const st = +r.step; $(`#${r.id}-v`).textContent = fmt(+r.value, st < 1 ? 1 : 0);
      r.style.setProperty("--p", ((r.value - r.min) / (r.max - r.min)) * 100 + "%");
    }));
    $$("[data-sex]", o).forEach((b) => b.onclick = () => { D.sex = b.dataset.sex; $$("[data-sex]", o).forEach((x) => x.classList.toggle("on", x === b)); });
    $$("[data-lvl]", o).forEach((b) => b.onclick = () => { D.level = b.dataset.lvl; $$("[data-lvl]", o).forEach((x) => x.classList.toggle("on", x === b)); });
    $$("[data-days]", o).forEach((b) => b.onclick = () => { D.days = +b.dataset.days; $$("[data-days]", o).forEach((x) => x.classList.toggle("on", x === b)); });
    $$("[data-prio]", o).forEach((b) => b.onclick = () => { const m = b.dataset.prio; D.priorities = D.priorities.includes(m) ? D.priorities.filter((x) => x !== m) : [...D.priorities, m]; b.classList.toggle("on"); });
    $("#o-back", o) && ($("#o-back", o).onclick = () => { step--; draw(); });
    $("#o-next", o).onclick = () => {
      const g = (id) => $("#" + id, o);
      if (step === 1) { D.name = g("o-name").value.trim(); D.age = +g("o-age").value; }
      if (step === 2) { D.height = +g("o-h").value; D.weight = +g("o-w").value; D.goalWeight = +g("o-gw").value; }
      if (step === 4) D.time = g("o-time").value || D.time;
      if (step < steps.length - 1) { step++; draw(); beep(600 + step * 80, 0.06, 0.08); return; }
      S.weights = [{ d: dkey(), w: D.weight }]; save();
      av?.destroy();
      o.animate([{ opacity: 1 }, { opacity: 0, transform: "scale(1.06)" }], { duration: 500, easing: "ease-in" }).onfinish = () => { o.classList.add("hidden"); o.innerHTML = ""; go("home"); setTimeout(smartReminders, 800); showInstallHint(); };
    };
  }
  draw();
}

// ============================================================
//  INSTALLATION / SERVICE WORKER
// ============================================================
function showInstallHint() {
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  if (standalone || !ios || S.settings.hideInstall || inFrame) return;
  $("#install-hint").classList.remove("hidden");
  $("#install-close").onclick = () => { $("#install-hint").classList.add("hidden"); S.settings.hideInstall = true; save(); };
}
const inFrame = (() => { try { return window.top !== window; } catch { return true; } })();
try { if (!inFrame && "serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js").catch(() => {}); } catch {}

// ============================================================
//  BOOT
// ============================================================
window.addEventListener("resize", () => {
  const w = ($("#tabbar").clientWidth - 12) / 5; $(".tab-blob").style.transform = `translateX(${TABS.indexOf(curTab) * w}px)`;
}, { passive: true });
if (!S.profile) onboarding();
else {
  go(S.active ? "workout" : "home");
  if (S.rest && S.rest.end > Date.now()) { $("#rest").classList.add("on"); restInt = setInterval(restTick, 250); }
  else if (S.rest) { S.rest = null; save(); }
  smartReminders(); showInstallHint();
}
