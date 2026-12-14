// 3D: hero scene (gold ring + diamond, floating bangle, pendant, coins, sparkles)
// and the 360° design viewer. Falls back to a gradient if WebGL is unavailable.
import * as THREE from "three";
import { RoomEnvironment } from "./vendor/jsm/RoomEnvironment.js";

const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const POSE = parseFloat(new URLSearchParams(location.search).get("pose")); // fixed angle for screenshots

function makeRenderer(canvas) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  r.setPixelRatio(Math.min(devicePixelRatio, 2));
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.05;
  r.outputColorSpace = THREE.SRGBColorSpace;
  return r;
}

function envFor(renderer) {
  const pm = new THREE.PMREMGenerator(renderer);
  const env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  pm.dispose();
  return env;
}

// ---------- materials ----------
const gold = () => new THREE.MeshPhysicalMaterial({ color: 0xf0bd57, metalness: 1, roughness: 0.2, clearcoat: 0.5, clearcoatRoughness: 0.15, envMapIntensity: 1.35 });
const roseGold = () => new THREE.MeshPhysicalMaterial({ color: 0xf2b58f, metalness: 1, roughness: 0.24, envMapIntensity: 1.2 });
const diamond = () => new THREE.MeshPhysicalMaterial({ color: 0xf2fbff, metalness: 0.85, roughness: 0.02, flatShading: true, envMapIntensity: 4.5, iridescence: 1, iridescenceIOR: 2.2, clearcoat: 1, clearcoatRoughness: 0 });
const ruby = () => new THREE.MeshPhysicalMaterial({ color: 0xd0142c, metalness: 0.3, roughness: 0.05, flatShading: true, clearcoat: 1, envMapIntensity: 2.5 });

// brilliant-cut gem from a lathe profile (crown + pavilion), faceted
function gem(r = 0.34, mat = diamond()) {
  const pts = [
    new THREE.Vector2(0, -r * 1.05),       // culet
    new THREE.Vector2(r, -r * 0.08),       // girdle bottom
    new THREE.Vector2(r, 0),               // girdle top
    new THREE.Vector2(r * 0.62, r * 0.36), // crown
    new THREE.Vector2(0, r * 0.38),        // table
  ];
  const g = new THREE.LatheGeometry(pts, 16);
  return new THREE.Mesh(g.toNonIndexed(), mat);
}

// ---------- jewellery ----------
function ring() {
  const grp = new THREE.Group();
  const band = new THREE.Mesh(new THREE.TorusGeometry(1, 0.13, 48, 200), gold());
  band.scale.set(1, 1, 1.6);
  grp.add(band);
  const head = new THREE.Group();
  head.position.y = 1.18;
  const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.12, 0.22, 24, 1, true), gold());
  head.add(basket);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const prong = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.42, 4, 8), gold());
    prong.position.set(Math.cos(a) * 0.27, 0.2, Math.sin(a) * 0.27);
    prong.rotation.z = -Math.cos(a) * 0.35;
    prong.rotation.x = Math.sin(a) * 0.35;
    head.add(prong);
  }
  const g = gem(0.36);
  g.position.y = 0.36;
  head.add(g);
  grp.add(head);
  return grp;
}

function bangle(mat = gold()) {
  const grp = new THREE.Group();
  grp.add(new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.1, 32, 220), mat));
  const bead = new THREE.SphereGeometry(0.075, 16, 12);
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    const b = new THREE.Mesh(bead, mat);
    b.position.set(Math.cos(a) * 1.25, Math.sin(a) * 1.25, 0.1);
    grp.add(b);
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const s = gem(0.07, ruby());
    s.rotation.x = Math.PI / 2;
    s.position.set(Math.cos(a) * 1.25, Math.sin(a) * 1.25, 0.16);
    grp.add(s);
  }
  return grp;
}

function chain() {
  const grp = new THREE.Group();
  const link = new THREE.TorusGeometry(0.09, 0.028, 10, 24);
  const m = gold();
  const n = 64;
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    const x = Math.cos(t) * 1.25, y = Math.sin(t) * 1.45 - 0.2 * Math.cos(t * 2);
    const l = new THREE.Mesh(link, m);
    l.position.set(x, y, 0);
    l.scale.set(1.5, 1, 1);
    l.rotation.z = t + Math.PI / 2;
    l.rotation.x = i % 2 ? Math.PI / 2 : 0;
    grp.add(l);
  }
  const p = pendant(0.5);
  p.position.set(0, -1.85, 0);
  grp.add(p);
  return grp;
}

function earring() {
  const grp = new THREE.Group();
  const m = gold();
  const hook = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.03, 12, 48, Math.PI * 1.4), m);
  hook.position.y = 1.15;
  grp.add(hook);
  const stud = new THREE.Mesh(new THREE.SphereGeometry(0.2, 32, 16), m);
  stud.position.y = 0.75;
  grp.add(stud);
  const r = ruby();
  const g = gem(0.12, r);
  g.rotation.x = Math.PI / 2;
  g.position.set(0, 0.75, 0.18);
  grp.add(g);
  // jhumka bell
  const prof = [];
  for (let i = 0; i <= 20; i++) { const t = i / 20; prof.push(new THREE.Vector2(0.12 + Math.sin(t * Math.PI * 0.5) * 0.62, 0.45 - t * 0.9)); }
  const bell = new THREE.Mesh(new THREE.LatheGeometry(prof, 64), m);
  bell.material.side = THREE.DoubleSide;
  grp.add(bell);
  const bead = new THREE.SphereGeometry(0.06, 12, 10);
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2;
    const d = new THREE.Mesh(bead, m);
    d.position.set(Math.cos(a) * 0.74, -0.55 - (i % 2) * 0.08, Math.sin(a) * 0.74);
    grp.add(d);
  }
  return grp;
}

function pendant(s = 1) {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.9);
  shape.bezierCurveTo(-0.9, -0.2, -0.75, 0.65, -0.32, 0.65);
  shape.bezierCurveTo(-0.12, 0.65, 0, 0.5, 0, 0.38);
  shape.bezierCurveTo(0, 0.5, 0.12, 0.65, 0.32, 0.65);
  shape.bezierCurveTo(0.75, 0.65, 0.9, -0.2, 0, -0.9);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.07, bevelSegments: 6, curveSegments: 48 });
  geo.center();
  const grp = new THREE.Group();
  grp.add(new THREE.Mesh(geo, gold()));
  const g = gem(0.2);
  g.rotation.x = Math.PI / 2;
  g.position.z = 0.2;
  grp.add(g);
  const bail = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.04, 12, 32), gold());
  bail.position.y = 0.85;
  bail.rotation.y = Math.PI / 2;
  grp.add(bail);
  grp.scale.setScalar(s);
  return grp;
}

function coin() {
  const grp = new THREE.Group();
  const m = gold();
  grp.add(new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.06, 64), m));
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.035, 10, 64), m);
  rim.rotation.x = Math.PI / 2;
  grp.add(rim);
  return grp;
}

const MAKERS = { ring, bangle, chain, earring, pendant: () => pendant(1.3) };

// ---------- sparkles ----------
function sparkles(n = 420) {
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(n * 3), seed = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 16;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 9;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 8 - 2;
    seed[i] = Math.random() * 10;
  }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("seed", new THREE.BufferAttribute(seed, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { t: { value: 0 }, px: { value: Math.min(devicePixelRatio, 2) } },
    vertexShader: `attribute float seed; uniform float t; uniform float px; varying float a;
      void main(){ vec3 p = position; p.y += sin(t*.3+seed)*.15; vec4 mv = modelViewMatrix*vec4(p,1.);
      a = pow(.5+.5*sin(t*1.6+seed*7.),6.); gl_PointSize = (2.+a*9.)*px*(6./-mv.z); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `varying float a; void main(){ vec2 c = gl_PointCoord-.5; float d = length(c);
      float star = max(0., .5-d)*2. + max(0., .06-abs(c.x))*max(0.,.5-abs(c.y))*6. + max(0., .06-abs(c.y))*max(0.,.5-abs(c.x))*6.;
      gl_FragColor = vec4(1., .86, .55, star*(.15+a)); }`,
  });
  return new THREE.Points(geo, mat);
}

// ---------- hero ----------
function hero() {
  const canvas = document.getElementById("hero3d");
  const heroEl = document.getElementById("hero");
  let renderer;
  try { renderer = makeRenderer(canvas); } catch { heroEl.classList.add("no3d"); return; }
  const scene = new THREE.Scene();
  scene.environment = envFor(renderer);
  const cam = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  cam.position.set(0, 0, 9);

  const key = new THREE.DirectionalLight(0xfff0d0, 2.2); key.position.set(3, 4, 5); scene.add(key);
  const warm = new THREE.PointLight(0xffb347, 30, 20); warm.position.set(-3, -1, 3); scene.add(warm);
  const rim = new THREE.PointLight(0xffffff, 18, 20); rim.position.set(4, 2, -3); scene.add(rim);

  const world = new THREE.Group(); scene.add(world);
  const hRing = ring(); hRing.scale.setScalar(1.0); world.add(hRing);
  const hBangle = bangle(roseGold()); hBangle.scale.setScalar(0.62); world.add(hBangle);
  const hPend = pendant(0.6); world.add(hPend);
  const coins = [coin(), coin(), coin()]; coins.forEach(c => world.add(c));
  const sp = sparkles(); scene.add(sp);

  let narrow = false;
  function layout() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    cam.aspect = w / h; cam.updateProjectionMatrix();
    narrow = w < 1000;
    if (narrow) {
      hRing.position.set(0, 0.55, 0); hRing.scale.setScalar(0.8); hBangle.position.set(-2, 2.4, -2.5); hPend.position.set(2.1, 2.3, -1.5);
      coins.forEach((c, i) => c.position.set(-1.8 + i * 1.8, -0.4 - (i % 2) * 0.3, -2 - i));
    } else if (!Number.isNaN(POSE)) {   // PDF cover shot: ring centre-right, no hero phone in the way
      hRing.position.set(2.7, -0.35, 0); hRing.scale.setScalar(1.0); hBangle.position.set(4.7, 2.1, -3); hPend.position.set(1.0, -2.1, -1);
      coins.forEach((c, i) => c.position.set(4.6 - i * 0.7, -1.9 + i * 0.35, -1.5 - i * 0.8));
    } else {   // live hero: jewellery frames the notification phone on the right
      hRing.position.set(4.6, -2.3, -1.2); hRing.scale.setScalar(0.85); hBangle.position.set(5.6, 2.6, -3.5); hPend.position.set(6.4, -0.6, -3.2);
      coins.forEach((c, i) => c.position.set(4.6 - i * 0.7, -1.9 + i * 0.35, -1.5 - i * 0.8));
    }
  }
  layout();
  addEventListener("resize", layout);

  let mx = 0, my = 0, scrollY = 0;
  addEventListener("pointermove", e => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; });
  addEventListener("scroll", () => { scrollY = Math.min(1, window.scrollY / innerHeight); }, { passive: true });

  let visible = true;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(heroEl);

  const clock = new THREE.Clock();
  // intro: ring drops in and spins up
  let intro = 0;
  function frame() {
    requestAnimationFrame(frame);
    if (!visible) return;
    const t = clock.getElapsedTime();
    intro = Math.min(1, t / 1.6);
    const e = 1 - Math.pow(1 - intro, 3);
    const speed = reduced ? 0 : 1;
    hRing.rotation.y = Number.isFinite(POSE) ? POSE : t * 0.45 * speed + scrollY * 3;
    hRing.rotation.x = 0.15 + Math.sin(t * 0.6) * 0.08 * speed;
    hRing.position.y += ((narrow ? 0.55 : -0.35) + (1 - e) * 4 + Math.sin(t * 0.9) * 0.12 * speed - hRing.position.y) * 0.08;
    hBangle.rotation.set(1.1 + Math.sin(t * 0.4) * 0.2 * speed, t * 0.2 * speed, 0.3);
    hPend.rotation.y = Math.sin(t * 0.7) * 0.6 * speed;
    coins.forEach((c, i) => { c.rotation.set(1.2 + i, t * (0.6 + i * 0.2) * speed, 0.4); });
    sp.material.uniforms.t.value = t;
    world.rotation.y += (mx * 0.35 - world.rotation.y) * 0.05;
    world.rotation.x += (my * 0.2 - world.rotation.x) * 0.05;
    cam.position.y = -scrollY * 1.5;
    renderer.render(scene, cam);
  }
  frame();
  window.__hero3dReady = true;
}

// ---------- 360 viewer ----------
let viewer;
function openViewer(d) {
  const dlg = document.getElementById("viewer");
  document.getElementById("vName").textContent = d.name;
  document.getElementById("vMeta").textContent = `${d.p}K · ${d.w} g · making ${d.mk}%`;
  document.getElementById("vPrice").textContent = d.price;
  dlg.showModal();
  if (!viewer) {
    const canvas = document.getElementById("viewer3d");
    let renderer;
    try { renderer = makeRenderer(canvas); } catch { return; }
    const scene = new THREE.Scene();
    scene.environment = envFor(renderer);
    const cam = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    const key = new THREE.DirectionalLight(0xfff0d0, 2); key.position.set(3, 4, 5); scene.add(key);
    scene.add(new THREE.PointLight(0xffb347, 25, 20));
    const holder = new THREE.Group(); scene.add(holder);
    let rx = 0.3, ry = 0, vx = 0, vy = 0.01, drag = false, lx = 0, ly = 0, dist = 7;
    canvas.addEventListener("pointerdown", e => { drag = true; lx = e.clientX; ly = e.clientY; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener("pointerup", () => (drag = false));
    canvas.addEventListener("pointermove", e => { if (!drag) return; vy = (e.clientX - lx) * 0.005; vx = (e.clientY - ly) * 0.005; lx = e.clientX; ly = e.clientY; });
    canvas.addEventListener("wheel", e => { e.preventDefault(); dist = Math.max(4, Math.min(11, dist + e.deltaY * 0.004)); }, { passive: false });
    viewer = { renderer, scene, cam, holder, set(type) { holder.clear(); holder.add(MAKERS[type]()); vy = 0.01; } };
    (function loop() {
      requestAnimationFrame(loop);
      if (!dlg.open) return;
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (canvas.width !== Math.round(w * renderer.getPixelRatio())) { renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
      if (!drag) { vy += (0.008 - vy) * 0.02; vx *= 0.95; }
      ry += vy; rx = Math.max(-1.2, Math.min(1.2, rx + vx));
      holder.rotation.set(rx, ry, 0);
      cam.position.set(0, 0, dist);
      renderer.render(scene, cam);
    })();
  }
  viewer.set(d.type);
}
addEventListener("open3d", e => openViewer(e.detail));
document.getElementById("vClose").addEventListener("click", () => document.getElementById("viewer").close());
document.getElementById("viewer").addEventListener("click", e => { if (e.target.id === "viewer") e.target.close(); });

hero();
