// ============================================================
//  3D — haltère olympique en WebGL (three.js chargé depuis CDN)
//  Rotation au doigt, particules dorées, lumière dynamique.
//  Si three.js ne charge pas (hors-ligne la 1re fois), fallback CSS.
// ============================================================

const CDNS = [
  "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js",
  "https://unpkg.com/three@0.170.0/build/three.module.min.js",
];

async function loadThree() {
  for (const url of CDNS) {
    try { return await import(/* @vite-ignore */ url); } catch (e) { /* essaie le suivant */ }
  }
  throw new Error("three.js indisponible");
}

export async function mountHero3D(canvas, { onReady } = {}) {
  let THREE;
  try { THREE = await loadThree(); } catch (e) { canvas.closest(".hero3d")?.classList.add("no3d"); return null; }

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 0.4, 9);

  // ---------- Lumières ----------
  scene.add(new THREE.AmbientLight(0xffffff, 0.35));
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(4, 6, 6); scene.add(key);
  const gold = new THREE.PointLight(0xffd60a, 40, 30); gold.position.set(-4, 2, 3); scene.add(gold);
  const violet = new THREE.PointLight(0x7c5cff, 30, 30); violet.position.set(4, -3, 2); scene.add(violet);

  // ---------- Haltère ----------
  const dumbbell = new THREE.Group();
  const steel = new THREE.MeshStandardMaterial({ color: 0xd9d9e0, metalness: 1, roughness: 0.22 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x15151a, metalness: 0.4, roughness: 0.45 });
  const yellow = new THREE.MeshStandardMaterial({ color: 0xffd60a, metalness: 0.2, roughness: 0.35, emissive: 0x332700 });

  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 4.4, 32), steel);
  bar.rotation.z = Math.PI / 2; dumbbell.add(bar);
  // moletage (anneaux)
  for (let i = -8; i <= 8; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.012, 6, 24), dark);
    ring.rotation.y = Math.PI / 2; ring.position.x = i * 0.07; dumbbell.add(ring);
  }
  const plates = [
    { r: 1.05, w: 0.22, mat: yellow }, { r: 0.85, w: 0.18, mat: dark }, { r: 0.65, w: 0.14, mat: yellow },
  ];
  [-1, 1].forEach((side) => {
    let x = side * 1.0;
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.18, 32), steel);
    collar.rotation.z = Math.PI / 2; collar.position.x = x; dumbbell.add(collar);
    x += side * 0.18;
    for (const p of plates) {
      const g = new THREE.Group();
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(p.r, p.r, p.w, 64), p.mat);
      disc.rotation.z = Math.PI / 2; g.add(disc);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(p.r - 0.02, 0.035, 12, 64), dark);
      rim.rotation.y = Math.PI / 2; rim.position.x = side * p.w / 2; g.add(rim);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, p.w + 0.02, 32), steel);
      hub.rotation.z = Math.PI / 2; g.add(hub);
      g.position.x = x + side * p.w / 2; dumbbell.add(g);
      x += side * (p.w + 0.03);
    }
    const end = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.5, 32), steel);
    end.rotation.z = Math.PI / 2; end.position.x = x + side * 0.25; dumbbell.add(end);
  });
  dumbbell.scale.setScalar(0.52);
  const rig = new THREE.Group(); rig.position.set(1.55, 0.15, 0); rig.add(dumbbell); scene.add(rig);

  // ---------- Anneau lumineux ----------
  const halo = new THREE.Mesh(new THREE.TorusGeometry(2.9, 0.02, 8, 160),
    new THREE.MeshBasicMaterial({ color: 0xffd60a, transparent: true, opacity: 0.55 }));
  halo.rotation.x = Math.PI / 2.2; halo.scale.setScalar(0.55); rig.add(halo);
  const halo2 = new THREE.Mesh(new THREE.TorusGeometry(3.3, 0.012, 8, 160),
    new THREE.MeshBasicMaterial({ color: 0x7c5cff, transparent: true, opacity: 0.45 }));
  halo2.rotation.x = Math.PI / 1.8; halo2.scale.setScalar(0.55); rig.add(halo2);

  // ---------- Particules ----------
  const N = 380, pos = new Float32Array(N * 3), speed = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 12; pos[i * 3 + 1] = (Math.random() - 0.5) * 9; pos[i * 3 + 2] = (Math.random() - 0.5) * 6 - 1;
    speed[i] = 0.004 + Math.random() * 0.012;
  }
  const pg = new THREE.BufferGeometry(); pg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const points = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xffe066, size: 0.05, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(points);

  // ---------- Interaction ----------
  let rotY = 0.6, rotX = 0.25, velY = 0.008, velX = 0, dragging = false, lx = 0, ly = 0, boost = 0;
  const down = (e) => { dragging = true; lx = e.clientX; ly = e.clientY; };
  const move = (e) => {
    if (!dragging) return;
    velY = (e.clientX - lx) * 0.0016; velX = (e.clientY - ly) * 0.0012; lx = e.clientX; ly = e.clientY;
  };
  const up = () => { dragging = false; };
  canvas.addEventListener("pointerdown", down);
  window.addEventListener("pointermove", move, { passive: true });
  window.addEventListener("pointerup", up);

  function resize() {
    const r = canvas.getBoundingClientRect();
    if (!r.width) return;
    renderer.setSize(r.width, r.height, false);
    camera.aspect = r.width / r.height; camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(canvas); resize();

  let running = true, raf, t = 0;
  function tick() {
    t += 0.016;
    if (!dragging) { velY += (0.006 + boost * 0.05 - velY) * 0.02; velX *= 0.95; }
    boost *= 0.97;
    rotY += velY; rotX = Math.max(-0.8, Math.min(0.8, rotX + velX)); rotX += (0.25 - rotX) * 0.01;
    dumbbell.rotation.set(rotX, rotY, Math.sin(t * 0.7) * 0.12);
    dumbbell.position.y = Math.sin(t * 1.3) * 0.1;
    halo.rotation.z += 0.004; halo2.rotation.z -= 0.003;
    gold.position.x = Math.cos(t * 0.6) * 4; gold.position.z = Math.sin(t * 0.6) * 4;
    const a = pg.attributes.position.array;
    for (let i = 0; i < N; i++) { a[i * 3 + 1] += speed[i] * (1 + boost * 6); if (a[i * 3 + 1] > 4.5) a[i * 3 + 1] = -4.5; }
    pg.attributes.position.needsUpdate = true;
    renderer.render(scene, camera);
    if (running) raf = requestAnimationFrame(tick);
  }
  tick();
  onReady && onReady();

  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !running) { running = true; tick(); }
    else if (!e.isIntersecting) { running = false; cancelAnimationFrame(raf); }
  });
  io.observe(canvas);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { running = false; cancelAnimationFrame(raf); }
    else if (!running) { running = true; tick(); }
  });

  return { pump() { boost = 1; velY += 0.25; } };
}
