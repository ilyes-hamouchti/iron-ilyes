// ============================================================
//  AVATAR — personnage illustré animé (SVG + animation JS)
//  Cheveux bouclés, barbe, t-shirt gris raglan, jogging noir,
//  gants noirs, montre. Poses : idle, flex, curl, celebrate, wave, rest
// ============================================================

const NS = "http://www.w3.org/2000/svg";

// pseudo-aléatoire déterministe (mêmes boucles à chaque fois)
function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

function hairCurls() {
  const r = rng(42); const out = [];
  // masse de boucles sur le dessus et les côtés
  const pts = [];
  for (let i = 0; i < 95; i++) {
    const a = Math.PI + r() * Math.PI;            // demi-cercle supérieur
    const rad = 0.55 + r() * 0.5;
    let x = 100 + Math.cos(a) * 36 * rad;
    let y = 50 + Math.sin(a) * 34 * rad;
    pts.push([x, y, 4.2 + r() * 3.6]);
  }
  // côtés qui tombent vers les oreilles / nuque
  for (let i = 0; i < 28; i++) {
    const side = i % 2 ? 1 : -1;
    const x = 100 + side * (30 + r() * 9);
    const y = 50 + r() * 40;
    pts.push([x, y, 4 + r() * 3.2]);
  }
  // mèches qui tombent sur le front
  for (let i = 0; i < 11; i++) {
    const x = 84 + r() * 32, y = 48 + r() * 12;
    pts.push([x, y, 3.6 + r() * 2.6]);
  }
  pts.sort((a, b) => a[1] - b[1]);
  for (const [x, y, s] of pts) {
    const rot = Math.floor(r() * 360);
    out.push(`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot})">
      <circle r="${s.toFixed(1)}" fill="url(#hairG)"/>
      <path d="M${(-s*0.6).toFixed(1)} 0 A${(s*0.6).toFixed(1)} ${(s*0.6).toFixed(1)} 0 1 1 0 ${(s*0.6).toFixed(1)}" fill="none" stroke="#6e4a31" stroke-width="1.1" stroke-linecap="round" opacity=".75"/>
      <path d="M${(s*0.15).toFixed(1)} ${(-s*0.2).toFixed(1)} a${(s*0.25).toFixed(1)} ${(s*0.25).toFixed(1)} 0 1 0 ${(s*0.3).toFixed(1)} 0" fill="none" stroke="#120a06" stroke-width=".9" opacity=".8"/>
    </g>`);
  }
  return out;
}

function armSVG(withWatch) {
  return `
  <g class="upper">
    <g class="upperShape">
      <path d="M46 132 C37 150 37 172 44 193 L63 195 C67 176 67 152 65 135 Z" fill="url(#skinArm)"/>
      <path d="M46 132 C39 148 38 166 42 182" fill="none" stroke="#8c5634" stroke-width="2" opacity=".55"/>
      <ellipse cx="55" cy="173" rx="6.5" ry="12" fill="#f0bf98" opacity=".38"/>
      <path d="M60 160 C63 170 63 180 60 189" fill="none" stroke="#8c5634" stroke-width="1.2" opacity=".5"/>
      <path d="M46 129 C40 139 39 150 41 159 Q53 163.5 65 159 C67 149 67 139 64 130 Q56 124 46 129 Z" fill="url(#shirtG)"/>
      <path d="M41 158 Q53 162.5 65 158" fill="none" stroke="#56534f" stroke-width="1.5"/>
    </g>
    <g class="fore">
      <g class="foreShape">
        <path d="M44 190 C39 207 41 223 46 239 L59 239 C61 223 65 206 63 192 Z" fill="url(#skinArm)"/>
        <path d="M58 197 C60 210 59 224 56 236" fill="none" stroke="#9a5f3a" stroke-width="1" opacity=".55"/>
        <path d="M49 200 C51 212 50 224 49 233" fill="none" stroke="#6b8db0" stroke-width=".7" opacity=".35"/>
        <ellipse cx="50" cy="206" rx="5" ry="9" fill="#f0bf98" opacity=".3"/>
        ${withWatch ? `<rect x="43.5" y="228" width="16.5" height="8.5" rx="2.5" fill="#0d0d0f"/><rect x="47" y="229.5" width="9.5" height="5.5" rx="1.6" fill="#24242a" stroke="#3a3a44" stroke-width=".6"/>` : ""}
        <rect x="42" y="237" width="20" height="18" rx="6.5" fill="#121214"/>
        <rect x="42" y="240" width="20" height="4" rx="1.5" fill="#26262b"/>
        <g fill="#b97a52" stroke="#7a4527" stroke-width=".5"><rect x="43.6" y="250.5" width="4" height="5.5" rx="1.8"/><rect x="48.2" y="251" width="4" height="6" rx="1.8"/><rect x="52.8" y="251" width="4" height="5.8" rx="1.8"/><rect x="57.3" y="250.5" width="3.8" height="5.2" rx="1.8"/></g>
        <path d="M44 246 Q52 248 61 246" stroke="#000" stroke-width="1" opacity=".5" fill="none"/>
      </g>
    </g>
  </g>`;
}

const CURLS = hairCurls();
const BEARD = (() => { const r = rng(7); let o = "";
  for (let i = 0; i < 90; i++) { const a = Math.PI * (0.05 + r() * 0.9); const rad = 0.55 + r() * 0.45;
    const x = 100 - Math.cos(a) * 21 * rad, y = 97 + Math.sin(a) * 22 * rad; const l = 2 + r() * 2.5, ang = (a - Math.PI / 2) * 0.6;
    o += `<path d="M${x.toFixed(1)} ${y.toFixed(1)} l${(Math.sin(ang) * l).toFixed(1)} ${(Math.cos(ang) * l).toFixed(1)}" stroke="${r() < .5 ? "#3a2619" : "#0e0805"}" stroke-width=".7" stroke-linecap="round" opacity=".8"/>`; }
  return o; })();
let AV_COUNT = 0;

export function createAvatar(container, opts = {}) {
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", "-22 0 244 372");
  svg.setAttribute("class", "avatar-svg");
  const uid = "a" + (++AV_COUNT);
  svg.innerHTML = (`
  <defs>
    <linearGradient id="skinG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e6ad85"/><stop offset=".55" stop-color="#cf9067"/><stop offset="1" stop-color="#a96a43"/></linearGradient>
    <linearGradient id="skinArm" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#a8683f"/><stop offset=".45" stop-color="#dba077"/><stop offset="1" stop-color="#b67450"/></linearGradient>
    <linearGradient id="shirtG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9b9893"/><stop offset=".6" stop-color="#7f7c78"/><stop offset="1" stop-color="#5f5c59"/></linearGradient>
    <linearGradient id="shoeG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3a42"/><stop offset=".6" stop-color="#1a1a1f"/><stop offset="1" stop-color="#0b0b0d"/></linearGradient>
    <linearGradient id="pantsG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0c0c0e"/><stop offset=".5" stop-color="#1f1f23"/><stop offset="1" stop-color="#0c0c0e"/></linearGradient>
    <radialGradient id="hairG" cx=".35" cy=".35" r=".8"><stop offset="0" stop-color="#4a2f1f"/><stop offset=".7" stop-color="#24150d"/><stop offset="1" stop-color="#140b06"/></radialGradient>
    <radialGradient id="glowG" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="var(--accent, #ffd60a)" stop-opacity=".5"/><stop offset="1" stop-color="var(--accent, #ffd60a)" stop-opacity="0"/></radialGradient>
    <filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.4"/></filter>
  </defs>
  <ellipse class="aura" cx="100" cy="200" rx="95" ry="150" fill="url(#glowG)" opacity="0"/>
  <ellipse cx="100" cy="360" rx="58" ry="8" fill="#000" opacity=".45" filter="url(#soft)"/>
  <g class="figure">
    <!-- jambes / jogging -->
    <g class="legs">
      <path d="M65 210 L135 210 L137 244 C139 284 135 314 133 340 L104 340 L100 252 L96 340 L67 340 C65 314 61 284 63 244 Z" fill="url(#pantsG)"/>
      <path d="M100 222 L100 252" stroke="#000" stroke-width="1.5" opacity=".6"/>
      <path d="M74 262 C78 266 84 266 90 262 M80 300 C84 304 88 304 92 300 M110 270 C114 274 120 274 125 270 M108 308 C112 312 118 312 124 308" stroke="#2c2c33" stroke-width="1.3" fill="none"/>
      <path d="M126 232 L127 250" stroke="#3a3a42" stroke-width="1.2"/>
      <!-- baskets -->
      <path d="M66 336 L98 336 C101 343 103 350 101 357 L57 357 C55 349 59 341 66 336 Z" fill="url(#shoeG)"/>
      <path d="M102 336 L134 336 C141 341 145 349 143 357 L99 357 C97 350 99 343 102 336 Z" fill="url(#shoeG)"/>
      <path d="M57 353 L101 353 M99 353 L143 353" stroke="#3b3b44" stroke-width="2.4"/>
      <path d="M70 341 L92 341 M108 341 L130 341" stroke="#2a2a31" stroke-width="1.4"/>
      <path d="M74 345 Q82 339 90 346 M110 346 Q118 339 126 345" stroke="#4a4a55" stroke-width="1.3" fill="none"/>
    </g>
    <g class="upperBody">
    <!-- buste -->
    <g class="torso">
      <g class="torsoShape">
        <path d="M80 121 Q100 131 120 121 L147 131 C152 150 141 172 137 192 L135 216 Q100 223 65 216 L63 192 C59 172 48 150 53 131 Z" fill="url(#shirtG)"/>
        <path d="M80 121 L58 160 M120 121 L142 160" stroke="#5c5955" stroke-width="1.4" fill="none" opacity=".9"/>
        <path d="M74 156 Q86 166 99 160 M101 160 Q114 166 126 156" stroke="#5e5b58" stroke-width="1.5" fill="none" opacity=".7"/>
        <path d="M100 162 L100 196" stroke="#64615d" stroke-width="1" opacity=".5"/>
        <path d="M82 182 Q100 188 118 182 M84 198 Q100 203 116 198" stroke="#6a6763" stroke-width="1" fill="none" opacity=".45"/>
        <path d="M65 214 Q100 221 135 214" stroke="#4d4a47" stroke-width="2" fill="none"/>
        <path d="M58 140 Q72 134 80 124" stroke="#b3b0ab" stroke-width="1.2" fill="none" opacity=".35"/>
      </g>
      <!-- cou -->
      <path d="M87 100 L113 100 L115 124 Q100 132 85 124 Z" fill="url(#skinG)"/>
      <path d="M87 112 Q100 122 113 112 L113 118 Q100 128 87 118 Z" fill="#8c5634" opacity=".45"/>
      <path d="M80 121 Q100 132 120 121" stroke="#6b6865" stroke-width="2.4" fill="none"/>
    </g>
    <!-- bras -->
    <g class="armL">${armSVG(true)}</g>
    <g class="armR"><g transform="translate(200 0) scale(-1 1)">${armSVG(false)}</g></g>
    <!-- tête -->
    <g class="head">
      <g class="hairBack"><ellipse cx="100" cy="52" rx="40" ry="33" fill="#1a0f09"/><path d="M62 52 C58 72 62 92 70 102 L80 96 L80 60 Z M138 52 C142 72 138 92 130 102 L120 96 L120 60 Z" fill="#1a0f09"/>${CURLS.slice(0, 40).join("")}</g>
      <ellipse cx="77" cy="80" rx="4.5" ry="7" fill="#c3835a"/>
      <ellipse cx="123" cy="80" rx="4.5" ry="7" fill="#c3835a"/>
      <path d="M78 62 C78 40 122 40 122 62 L122 84 C122 103 112 114 100 114 C88 114 78 103 78 84 Z" fill="url(#skinG)"/>
      <ellipse cx="90" cy="84" rx="6" ry="3.5" fill="#e9a07d" opacity=".35"/><ellipse cx="110" cy="84" rx="6" ry="3.5" fill="#e9a07d" opacity=".35"/>
      <path d="M85 79.5 Q89 81 93 79.5 M107 79.5 Q111 81 115 79.5" stroke="#a96a43" stroke-width=".8" fill="none" opacity=".6"/>
      <path d="M96 52 Q100 50 104 52" stroke="#f3c7a4" stroke-width="3" fill="none" opacity=".25" stroke-linecap="round"/>
      <path d="M114 60 C120 70 121 84 118 96" stroke="#a96a43" stroke-width="3" fill="none" opacity=".35" stroke-linecap="round"/>
      <!-- barbe -->
      <path d="M79 82 C79 101 88 119 100 121 C112 119 121 101 121 82 C119 90 115 95 111 96 C106 93 94 93 89 96 C85 95 81 90 79 82 Z" fill="#1d120c"/>
      <path d="M79 82 C80 92 83 100 87 106" stroke="#2b1b12" stroke-width="1.6" fill="none" opacity=".8"/>
      <g>${BEARD}</g>
      <path d="M90 92 Q100 88 110 92 Q106 96 100 95 Q94 96 90 92 Z" fill="#1d120c"/>
      <path d="M93 99 Q100 97 107 99 Q100 103.5 93 99 Z" fill="#7d4433"/>
      <path d="M94 99.3 Q100 100.4 106 99.3" stroke="#4e261b" stroke-width=".7" fill="none"/>
      <!-- nez -->
      <path d="M100 77 C100 82 99 85 97 88 Q100 90.5 103 88" stroke="#8c5634" stroke-width="1.3" fill="none" stroke-linecap="round"/>
      <path d="M96.5 88.5 Q100 90.5 103.5 88.5" stroke="#6e3f26" stroke-width="1" fill="none"/>
      <!-- yeux -->
      <g class="eyes">
        <ellipse cx="89" cy="75.5" rx="4.6" ry="2.7" fill="#f6efe8"/>
        <ellipse cx="111" cy="75.5" rx="4.6" ry="2.7" fill="#f6efe8"/>
        <g class="pupils"><circle cx="89.4" cy="75.8" r="2.3" fill="#2a170c"/><circle cx="111.4" cy="75.8" r="2.3" fill="#2a170c"/>
        <circle cx="90.2" cy="75" r=".7" fill="#fff"/><circle cx="112.2" cy="75" r=".7" fill="#fff"/></g>
        <path d="M84.2 74.6 Q89 71.4 93.8 74.6 M106.2 74.6 Q111 71.4 115.8 74.6" stroke="#1c110a" stroke-width="1.3" fill="none"/>
        <g class="lids" fill="#cf9067"><rect x="84" y="71" width="10" height="0" /><rect x="106" y="71" width="10" height="0"/></g>
      </g>
      <path class="brows" d="M83 69.5 Q89 66 95 68.6 M105 68.6 Q111 66 117 69.5" stroke="#1a0f08" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <path d="M76 64 C74 40 126 40 124 64 C120 58 116 56 112 58 C108 52 104 54 100 57 C96 53 91 53 88 58 C84 55 80 58 76 64 Z" fill="#1a0f09"/>
      <g class="hairFront">${CURLS.slice(40).join("")}</g>
    </g>
    </g>
  </g>`).replace(/id="(\w+)"/g, `id="$1-${uid}"`).replace(/url\(#(\w+)\)/g, `url(#$1-${uid})`);
  container.appendChild(svg);

  const q = (s) => svg.querySelector(s);
  const parts = {
    figure: q(".figure"), torsoShape: q(".torsoShape"), armL: q(".armL"), armR: q(".armR"),
    upL: q(".armL .upperShape"), upR: q(".armR .upperShape"),
    foreL: q(".armL .fore"), foreR: q(".armR .fore"),
    foreShapeL: q(".armL .foreShape"), foreShapeR: q(".armR .foreShape"),
    head: q(".head"), legs: q(".legs"), upperBody: q(".upperBody"), lids: svg.querySelectorAll(".lids rect"), aura: q(".aura"), brows: q(".brows"), pupils: q(".pupils"),
  };

  const POSES = {
    idle:      { aL: 7,   fL: -8,  aR: 7,   fR: -8,  head: 0 },
    flex:      { aL: 104, fL: 84,  aR: 104, fR: 84,  head: -2 },
    curl:      { aL: 4,   fL: -10, aR: 4,   fR: -10, head: 2 },
    celebrate: { aL: 158, fL: 12,  aR: 158, fR: 12,  head: -4 },
    wave:      { aL: 7,   fL: -8,  aR: 150, fR: 20,  head: 4 },
    rest:      { aL: 14,  fL: -40, aR: 14,  fR: -40, head: 3 },
    point:     { aL: 7,   fL: -8,  aR: 70,  fR: 10,  head: 3 },
    press:     { aL: 100, fL: 85,  aR: 100, fR: 85,  head: -1 },
    pull:      { aL: 165, fL: 0,   aR: 165, fR: 0,   head: -2 },
    raise:     { aL: 8,   fL: -6,  aR: 8,   fR: -6,  head: 0 },
    squat:     { aL: 25,  fL: -75, aR: 25,  fR: -75, head: 1 },
    ext:       { aL: 168, fL: 0,   aR: 168, fR: 0,   head: 2 },
    calf:      { aL: 10,  fL: -20, aR: 10,  fR: -20, head: 0 },
  };
  let mass = opts.mass || 1;
  let pose = "idle";
  let cur = { ...POSES.idle, sq: 0, up: 0 };
  let reactUntil = 0, basePose = "idle";
  let t0 = performance.now(), running = true, raf;

  function blinkAmount(t) {
    const cycle = t % 4200;
    return cycle < 140 ? Math.sin((cycle / 140) * Math.PI) : 0;
  }

  function frame(now) {
    const t = Math.max(0, now - t0);
    const target = { ...POSES[pose] };
    // animations dynamiques
    if (pose === "curl") {
      const k = (Math.sin(t / 380) + 1) / 2;
      target.fL = -10 - 125 * k; target.fR = -10 - 125 * ((Math.sin(t / 380 + Math.PI) + 1) / 2);
    }
    const k = (Math.sin(t / 480) + 1) / 2;
    target.sq = 0; target.up = 0;
    if (pose === "press") { target.aL = target.aR = 100 + 66 * k; target.fL = target.fR = 85 * (1 - k); }
    if (pose === "pull") { target.aL = target.aR = 166 - 66 * k; target.fL = target.fR = 85 * k; }
    if (pose === "raise") { target.aL = target.aR = 8 + 78 * k; }
    if (pose === "ext") { target.fL = target.fR = 135 * (1 - k); }
    if (pose === "squat") target.sq = k;
    if (pose === "calf") target.up = k;
    if (pose === "wave") target.fR = 10 + 28 * Math.sin(t / 160);
    if (pose === "flex") { const p = Math.sin(t / 260) * 4; target.fL += p; target.fR += p; }
    // interpolation douce (ressort simple)
    for (const key of Object.keys(target)) cur[key] += (target[key] - cur[key]) * 0.14;

    const breathe = Math.sin(t / 900);
    const tw = 1 + (mass - 1) * 0.55;            // largeur du torse
    const bob = pose === "celebrate" ? -Math.abs(Math.sin(t / 220)) * 14 : breathe * 0.8;
    parts.figure.setAttribute("transform", `translate(0 ${(bob - cur.up * 7).toFixed(2)})`);
    const sq = cur.sq * 0.2;
    parts.legs.setAttribute("transform", `translate(100 357) scale(${(1 + sq * 0.35).toFixed(3)} ${(1 - sq).toFixed(3)}) translate(-100 -357)`);
    parts.upperBody.setAttribute("transform", `translate(0 ${(147 * sq).toFixed(2)})`);
    parts.torsoShape.setAttribute("transform",
      `translate(100 216) scale(${(tw + breathe * 0.006).toFixed(4)} ${(1 + breathe * 0.012).toFixed(4)}) translate(-100 -216)`);
    const shift = 42 * (tw - 1);
    const sY = -breathe * 1.2;
    parts.armL.setAttribute("transform", `translate(${(-shift).toFixed(2)} ${sY.toFixed(2)}) rotate(${cur.aL.toFixed(2)} 56 135)`);
    parts.armR.setAttribute("transform", `translate(${shift.toFixed(2)} ${sY.toFixed(2)}) rotate(${(-cur.aR).toFixed(2)} 144 135)`);
    parts.foreL.setAttribute("transform", `rotate(${cur.fL.toFixed(2)} 53 192)`);
    parts.foreR.setAttribute("transform", `rotate(${cur.fR.toFixed(2)} 53 192)`);
    const am = mass;
    parts.upL.setAttribute("transform", `translate(55 0) scale(${am.toFixed(3)} 1) translate(-55 0)`);
    parts.upR.setAttribute("transform", `translate(55 0) scale(${am.toFixed(3)} 1) translate(-55 0)`);
    const fm = 1 + (am - 1) * 0.7;
    parts.foreShapeL.setAttribute("transform", `translate(52 0) scale(${fm.toFixed(3)} 1) translate(-52 0)`);
    parts.foreShapeR.setAttribute("transform", `translate(52 0) scale(${fm.toFixed(3)} 1) translate(-52 0)`);
    parts.head.setAttribute("transform", `rotate(${(cur.head + Math.sin(t / 1700) * 1.2).toFixed(2)} 100 110) translate(0 ${(-breathe * 0.6).toFixed(2)})`);
    const b = blinkAmount(t);
    parts.lids.forEach((l) => l.setAttribute("height", (b * 7.5).toFixed(2)));
    parts.pupils.setAttribute("transform", `translate(${(Math.sin(t / 2300) * 0.8).toFixed(2)} 0)`);

    if (reactUntil && now > reactUntil) { reactUntil = 0; pose = basePose; parts.aura.setAttribute("opacity", "0"); }
    if (running) raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);

  // pause quand invisible (batterie)
  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !running) { running = true; raf = requestAnimationFrame(frame); }
    else if (!e.isIntersecting) { running = false; cancelAnimationFrame(raf); }
  });
  io.observe(svg);

  return {
    el: svg,
    setPose(p) { basePose = p; if (!reactUntil) pose = p; },
    react(p, ms = 1800, glow = true) {
      pose = p; reactUntil = performance.now() + ms;
      if (glow) parts.aura.setAttribute("opacity", "1");
    },
    setMass(m) { mass = Math.max(1, Math.min(1.45, m)); },
    destroy() { running = false; cancelAnimationFrame(raf); io.disconnect(); svg.remove(); },
  };
}
