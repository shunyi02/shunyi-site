// The hero scenes: small Three.js dioramas drawn in the site's four colours, flat fills with black outlines
// and a hard black shadow, like the rest of the page. Each object links to a section. The hero's
// data-scene picks one: "desk" (index.html) or "podium" (products.html).
// Loaded lazily by each page; if anything here throws, the hero keeps its CSS shapes.
import * as T from './vendor/three/three.module.js';
import { LineSegments2 } from './vendor/three/LineSegments2.js';
import { LineSegmentsGeometry } from './vendor/three/LineSegmentsGeometry.js';
import { LineMaterial } from './vendor/three/LineMaterial.js';

const C = { paper: 0xEDEDEF, coal: 0x121214, blue: 0x2B2B2F, lime: 0xF0591E };
const hero = document.getElementById('top');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

const canvas = document.createElement('canvas');
canvas.className = 'd3';
canvas.setAttribute('aria-hidden', 'true'); // the same links are in the nav
const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true }); // throws without WebGL
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;

const scene = new T.Scene();
const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
cam.position.set(10, 8.5, 10);
cam.lookAt(0, 1.3, 0);
const world = new T.Group();
world.position.set(0.3, 0, -0.3); // nudged right, clear of the hero text
scene.add(world);

const line = new LineMaterial({ color: C.coal, linewidth: 2 });
const B = (w, h, d) => new T.BoxGeometry(w, h, d);

// a flat-coloured mesh with its edges drawn; round parts also get a back-face hull for their silhouette
function part(parent, geo, color, { at = [0, 0, 0], rot = [0, 0, 0], round = false } = {}) {
  const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }));
  m.position.set(...at);
  m.rotation.set(...rot);
  m.castShadow = true;
  m.add(new LineSegments2(new LineSegmentsGeometry().fromEdgesGeometry(new T.EdgesGeometry(geo, 30)), line));
  if (round) {
    const hull = new T.Mesh(geo, new T.MeshBasicMaterial({ color: C.coal, side: T.BackSide }));
    hull.scale.setScalar(1.08);
    m.add(hull);
  }
  parent.add(m);
  return m;
}
// a surface that shows only the shadows falling on it, in solid black
function shadowOn(w, d, y, x = 0, z = 0, parent = world) {
  const p = new T.Mesh(new T.PlaneGeometry(w, d), new T.ShadowMaterial({ color: C.coal, opacity: 1 }));
  p.rotation.x = -Math.PI / 2;
  p.position.set(x, y, z);
  p.receiveShadow = true;
  parent.add(p);
}
function group(at, ry = 0, parent = world) {
  const g = new T.Group();
  g.position.set(...at);
  g.rotation.y = ry;
  parent.add(g);
  return g;
}

// the blue floor tile both scenes stand on
part(world, B(8, 0.4, 8), C.blue, { at: [0, -0.2, 0] });
shadowOn(8, 8, 0.005);

function deskScene() {
const desk = group([-0.6, 0, -1.2]);
const TOP = 2.125;
part(desk, B(4.6, 0.25, 2.4), C.paper, { at: [0, 2, 0] });
for (const x of [-2.05, 2.05]) for (const z of [-0.95, 0.95]) part(desk, B(0.22, 1.88, 0.22), C.paper, { at: [x, 0.94, z] });
shadowOn(4.6, 2.4, TOP + 0.005, -0.6, -1.2);

// laptop: Projects
const laptop = group([-1.9, TOP, -1.4], 0.35);
part(laptop, B(1.7, 0.1, 1.15), C.coal, { at: [0, 0.05, 0] });
const lid = new T.Group();
lid.position.set(0, 0.1, -0.575);
lid.rotation.x = -0.22;
laptop.add(lid);
part(lid, B(1.7, 1.1, 0.08), C.coal, { at: [0, 0.55, 0] });
const screen = part(lid, B(1.5, 0.92, 0.02), C.blue, { at: [0, 0.55, 0.05] });

// trophy: Experience
const trophy = group([0.4, TOP, -1.9], -0.3);
part(trophy, B(0.5, 0.12, 0.5), C.coal, { at: [0, 0.06, 0] });
part(trophy, B(0.36, 0.2, 0.36), C.paper, { at: [0, 0.22, 0] });
part(trophy, new T.CylinderGeometry(0.06, 0.06, 0.25, 12), C.coal, { at: [0, 0.445, 0], round: true });
const prize = part(trophy, new T.CylinderGeometry(0.3, 0.14, 0.42, 24), C.lime, { at: [0, 0.78, 0], round: true });
for (const x of [-0.3, 0.3]) part(trophy, new T.TorusGeometry(0.11, 0.035, 8, 16, Math.PI), C.lime, { at: [x, 0.82, 0], rot: [0, 0, x < 0 ? Math.PI / 2 : -Math.PI / 2], round: true });

// mug: Contact
const mug = group([0.7, TOP, -0.6]);
const cup = part(mug, new T.CylinderGeometry(0.28, 0.25, 0.55, 24), C.lime, { at: [0, 0.275, 0], round: true });
part(mug, new T.TorusGeometry(0.16, 0.05, 8, 16, Math.PI), C.lime, { at: [0.28, 0.3, 0], rot: [0, 0, -Math.PI / 2], round: true });

// planning board: Delivery
const board = group([2.9, 0, -1.8], 1.1); // turned side-on so it clears the desk and stays on the tile
for (const x of [-1.1, 1.1]) part(board, B(0.14, 2.7, 0.14), C.coal, { at: [x, 1.35, 0] });
const panel = part(board, B(2.6, 1.7, 0.1), C.paper, { at: [0, 1.95, 0.12] });
[[1.1, -0.55, 2.4, C.blue], [1.4, 0.2, 1.97, C.coal], [0.9, -0.1, 1.54, C.blue]].forEach(([w, x, y, c]) =>
  part(board, B(w, 0.2, 0.03), c, { at: [x, y, 0.19] }));

// stacked crates: Skills
const crates = group([-2.4, 0, 2.2], 0.2);
const crate = part(crates, B(1.2, 1.2, 1.2), C.paper, { at: [0, 0.6, 0] });
part(crates, B(0.95, 0.95, 0.95), C.blue, { at: [0.08, 1.675, 0], rot: [0, 0.5, 0] });
part(crates, B(0.7, 0.7, 0.7), C.coal, { at: [-0.02, 2.5, 0], rot: [0, 0.15, 0] });

// floating coin: Products
const coin = group([2.3, 1.7, 2.3]);
const spin = new T.Group();
coin.add(spin);
const face = part(spin, new T.CylinderGeometry(0.55, 0.55, 0.14, 32), C.lime, { rot: [Math.PI / 2, 0, 0], round: true });
part(spin, B(0.12, 0.5, 0.16), C.coal);

// basketball hoop on the open floor left of the desk, facing the front so shots land clear of the desk
const hoop = group([-3.5, 0, -0.4], 0);
part(hoop, B(0.16, 3.6, 0.16), C.coal, { at: [0, 1.8, 0] });
part(hoop, B(0.12, 0.12, 0.5), C.coal, { at: [0, 3.3, 0.25] });
part(hoop, B(1.5, 1.0, 0.08), C.paper, { at: [0, 3.55, 0.5] });
part(hoop, B(0.55, 0.4, 0.02), C.blue, { at: [0, 3.4, 0.55] });
const rim = part(hoop, new T.TorusGeometry(0.3, 0.04, 8, 24), C.lime, { at: [0, 3.15, 0.88], rot: [Math.PI / 2, 0, 0], round: true });
const net = part(hoop, new T.CylinderGeometry(0.3, 0.2, 0.4, 10, 1, true), C.paper, { at: [0, 2.93, 0.88] });
net.material.side = T.DoubleSide;

// the ball: click it and it arcs into the hoop, swishes, bounces and rolls back
const ball = group([-1.5, 0.28, 0.8]);
const skin = part(ball, new T.SphereGeometry(0.28, 24, 16), C.lime, { round: true });
part(ball, new T.TorusGeometry(0.28, 0.018, 6, 32), C.coal);
part(ball, new T.TorusGeometry(0.28, 0.018, 6, 32), C.coal, { rot: [0, Math.PI / 2, 0] });
const home = ball.position.clone(), rimAt = new T.Vector3(), floorAt = new T.Vector3();
let shot = null, streak = 0;
function shoot() {
  if (shot) return;
  rim.getWorldPosition(rimAt);
  world.worldToLocal(rimAt);
  floorAt.set(rimAt.x, 0.28, rimAt.z);
  shot = { t0: performance.now(), scored: false };
}
function play(now) { // moves the ball while a shot is on; returns false when there is none
  if (!shot) return false;
  const t = (now - shot.t0) / 1000, p = ball.position, top = rimAt.y + 0.35;
  if (t < 0.75) { // the arc up to just above the rim
    const k = t / 0.75;
    p.lerpVectors(home, rimAt, k);
    p.y = home.y + (top - home.y) * k + 8 * k * (1 - k);
  } else if (t < 1.0) { // through the net
    const k = (t - 0.75) / 0.25;
    p.set(rimAt.x, top - k, rimAt.z);
    net.scale.y = 1 - 0.35 * Math.sin(k * Math.PI);
    if (!shot.scored) { shot.scored = true; streak++; callout(rim, 0.9, streak > 1 ? 'Swish! ' + streak + ' in a row' : 'Swish!', 1400); }
  } else if (t < 1.6) { // drop to the floor and one bounce
    const k = (t - 1.0) / 0.6, from = top - 1;
    net.scale.y = 1;
    p.set(rimAt.x, k < 0.5 ? from + (0.28 - from) * (k / 0.5) ** 2 : 0.28 + 2.8 * ((k - 0.5) / 0.5) * (1 - (k - 0.5) / 0.5), rimAt.z);
  } else if (t < 2.8) { // roll home
    const k = (t - 1.6) / 1.2;
    p.lerpVectors(floorAt, home, 1 - (1 - k) ** 2);
  } else {
    p.copy(home);
    shot = null;
    return false;
  }
  ball.rotation.z -= 0.12;
  return true;
}

return {
  hint: 'Tip: click things on the desk', spin, float: coin,
  items: [
    { g: laptop, accent: screen, href: '#projects', label: 'Projects', tipY: 1.5 },
    { g: trophy, accent: prize, href: '#experience', label: 'Experience', tipY: 1.2 },
    { g: board, accent: panel, href: '#delivery', label: 'Delivery', tipY: 3.1 },
    { g: crates, accent: crate, href: '#skills', label: 'Skills', tipY: 3.1 },
    { g: mug, accent: cup, href: '#contact', label: 'Contact', tipY: 0.9 },
    { g: coin, accent: face, href: '#products', label: 'Products', tipY: 0.9 },
    { g: ball, accent: skin, action: shoot, play, label: 'Take a shot', tipY: 0.7 },
  ],
};
}

// a winners' podium with one model per product, turned to face the camera
function podiumScene() {
const pod = group([0, 0, -0.5], Math.PI / 4);
[[0, 1.5, C.lime], [-2, 1.0, C.paper], [2, 0.6, C.paper]].forEach(([x, h, c]) => {
  part(pod, B(1.95, h, 1.95), c, { at: [x, h / 2, 0] });
  shadowOn(1.95, 1.95, h + 0.005, x, 0, pod);
});

// first place, Surat: a small planning board
const surat = group([0, 1.5, 0], 0, pod);
for (const x of [-0.7, 0.7]) part(surat, B(0.1, 1.7, 0.1), C.coal, { at: [x, 0.85, -0.1] });
const sBoard = part(surat, B(1.7, 1.1, 0.08), C.paper, { at: [0, 1.05, -0.02] });
[[0.9, -0.3, 1.32, C.blue], [1.1, 0.15, 1.05, C.coal], [0.7, 0.3, 0.78, C.blue]].forEach(([w, x, y, c]) =>
  part(surat, B(w, 0.16, 0.03), c, { at: [x, y, 0.04] }));

// second place, the stock digest: an envelope standing on its edge
const digest = group([-2, 1.0, 0], 0, pod);
const env = part(digest, B(1.3, 0.85, 0.12), C.paper, { at: [0, 0.43, 0] });
part(digest, B(0.76, 0.06, 0.02), C.coal, { at: [-0.31, 0.62, 0.07], rot: [0, 0, -0.5] });
part(digest, B(0.76, 0.06, 0.02), C.coal, { at: [0.31, 0.62, 0.07], rot: [0, 0, 0.5] });
part(digest, B(0.22, 0.26, 0.02), C.lime, { at: [0.42, 0.22, 0.07] });

// third place, the advisory tool: a rising bar chart
const fyp = group([2, 0.6, 0], 0, pod);
part(fyp, B(1.3, 0.1, 0.8), C.coal, { at: [0, 0.05, 0] });
const bars = [[-0.4, 0.45], [0, 0.75], [0.4, 1.1]].map(([x, h]) => part(fyp, B(0.28, h, 0.28), C.blue, { at: [x, 0.1 + h / 2, 0] }));
bars.forEach(b => { b.material = bars[0].material; }); // one material, so the whole chart lights up

// beside the podium, the agent workflow: a robot
const bot = group([-1.2, 0, 2.2], 0, pod);
part(bot, B(0.9, 0.9, 0.7), C.coal, { at: [0, 0.45, 0] });
const head = part(bot, B(0.75, 0.55, 0.6), C.paper, { at: [0, 1.2, 0] });
for (const x of [-0.17, 0.17]) part(bot, B(0.12, 0.12, 0.02), C.lime, { at: [x, 1.24, 0.31] });
part(bot, B(0.06, 0.35, 0.06), C.coal, { at: [0, 1.65, 0] });
part(bot, new T.SphereGeometry(0.1, 16, 12), C.lime, { at: [0, 1.88, 0], round: true });

// beside the podium, Berita: the dino from its logo, reading the morning paper
const dino = group([1.3, 0, 2.1], -0.3, pod);
const dBody = part(dino, B(0.8, 1.0, 0.7), C.lime, { at: [0, 0.5, 0] });
part(dino, B(0.8, 0.55, 0.75), C.lime, { at: [0, 1.3, 0.08] });
for (const x of [-0.18, 0.18]) part(dino, B(0.12, 0.16, 0.02), C.coal, { at: [x, 1.38, 0.46] });
part(dino, B(0.3, 0.3, 0.9), C.lime, { at: [0, 0.2, -0.7], rot: [0.25, 0, 0] }); // tail
for (const [y, z] of [[1.62, -0.15], [1.1, -0.38], [0.65, -0.38]]) part(dino, new T.ConeGeometry(0.13, 0.3, 4), C.coal, { at: [0, y, z], rot: [-1.2, 0, 0] });
part(dino, B(0.7, 0.5, 0.04), C.paper, { at: [0, 0.72, 0.4], rot: [-0.15, 0, 0] }); // the paper
part(dino, B(0.32, 0.05, 0.02), C.blue, { at: [-0.12, 0.62, 0.44], rot: [-0.15, 0, 0.35] });
part(dino, B(0.28, 0.05, 0.02), C.blue, { at: [0.16, 0.74, 0.43], rot: [-0.15, 0, 0.75] });

// a medal spinning over first place
const medal = group([0, 4.1, 0], 0, pod);
const spin = new T.Group();
medal.add(spin);
part(spin, new T.CylinderGeometry(0.4, 0.4, 0.12, 32), C.lime, { rot: [Math.PI / 2, 0, 0], round: true });
part(spin, B(0.1, 0.36, 0.14), C.coal);

return {
  hint: 'Tip: click a product on the podium', spin, float: null,
  items: [
    { g: surat, accent: sBoard, href: '#surat', label: 'Surat', tipY: 2.0 },
    { g: digest, accent: env, href: '#shipped', label: 'Stock digest', tipY: 1.2 },
    { g: fyp, accent: bars[0], href: '#shipped', label: 'Advisory tool', tipY: 1.5 },
    { g: bot, accent: head, href: '#agents', label: 'Agent workflow', tipY: 2.3 },
    { g: dino, accent: dBody, href: '#berita', label: 'Berita', tipY: 2.0 },
  ],
};
}

const { items, spin, float, hint: hintText } = (hero.dataset.scene === 'podium' ? podiumScene : deskScene)();
const targets = [];
for (const it of items) {
  it.y0 = it.g.position.y;
  it.lift = 0;
  it.base = it.accent.material.color.getHex();
  it.hl = it.base === C.lime ? C.paper : C.lime; // orange things light up white, the rest orange
  it.g.traverse(o => { if (o.isMesh && !o.isLineSegments2) { o.userData.item = it; targets.push(o); } });
}

const sun = new T.DirectionalLight(0xffffff, 1);
sun.position.set(-7, 12, 1.5); // from the left, so shadows fall down-right like the page's hard shadows
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 40 });
sun.shadow.bias = -0.0005;
scene.add(sun);

// DOM: the label over a hovered object and a one-line hint
const tip = document.createElement('div');
tip.className = 'd3-tip';
tip.hidden = true;
tip.setAttribute('aria-hidden', 'true');
const hint = document.createElement('p');
hint.className = 'd3-hint';
hint.setAttribute('aria-hidden', 'true');
hint.textContent = hintText;
hero.append(canvas, tip, hint);

function fit() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  line.resolution.set(w, h);
  const a = w / h, hh = a >= 1 ? 6.4 : 6.4 / a; // keep the whole 8x8 tile in view on tall and wide canvases
  Object.assign(cam, { left: -hh * a, right: hh * a, top: hh, bottom: -hh });
  cam.updateProjectionMatrix();
  kick();
}

let hover = null;
const ray = new T.Raycaster(), ndc = new T.Vector2(), v = new T.Vector3();
function pick(e) {
  const r = canvas.getBoundingClientRect();
  ndc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
  ray.setFromCamera(ndc, cam);
  const hit = ray.intersectObjects(targets, false)[0];
  return hit ? hit.object.userData.item : null;
}
function setHover(it) {
  if (it === hover) return;
  if (hover) hover.accent.material.color.setHex(hover.base);
  hover = it;
  if (it) { it.accent.material.color.setHex(it.hl); tip.textContent = it.label + (it.href ? ' →' : ''); }
  tip.hidden = !it;
  canvas.style.cursor = it ? 'pointer' : '';
  kick();
}
canvas.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') setHover(pick(e)); });
canvas.addEventListener('pointerleave', () => setHover(null));
canvas.addEventListener('click', e => {
  const it = pick(e);
  if (!it) return;
  if (it.action) { it.action(); kick(); return; }
  document.querySelector(it.href).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
});

let nx = 0, ny = 0;
if (!reduce) addEventListener('pointermove', e => { nx = e.clientX / innerWidth * 2 - 1; ny = e.clientY / innerHeight * 2 - 1; }, { passive: true });

let inView = true, raf = 0, last = 0, t0 = 0;
const backOut = k => 1 + 2.70158 * (k - 1) ** 3 + 1.70158 * (k - 1) ** 2;
function frame(now) {
  raf = 0;
  if (!t0) t0 = last = now;
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  if (!reduce) {
    // sway with the pointer and turn a little as the hero scrolls away
    const p = Math.max(0, Math.min(1, -hero.getBoundingClientRect().top / hero.offsetHeight));
    const ease = Math.min(1, dt * 4);
    world.rotation.y += (nx * 0.22 + p * 0.6 - world.rotation.y) * ease;
    world.rotation.x += (ny * 0.05 - world.rotation.x) * ease;
    if (spin) spin.rotation.y += dt * 1.6;
  }
  const s = (now - t0) / 1000;
  let busy = false;
  items.forEach((it, i) => {
    if (it.play && it.play(now)) { busy = true; return; } // a shot in progress moves the ball itself
    // on load each object drops onto the desk in turn
    const k = reduce ? 1 : Math.max(0, Math.min(1, (s - 0.15 - i * 0.12) / 0.7));
    const lift = it === hover ? 0.35 : 0;
    it.lift = reduce ? lift : it.lift + (lift - it.lift) * Math.min(1, dt * 10);
    const bob = it.g === float && !reduce ? Math.sin(now / 600) * 0.12 : 0;
    it.g.position.y = it.y0 + it.lift + bob + (1 - backOut(k)) * 4;
    it.g.scale.setScalar(Math.max(0.001, Math.min(1, k * 2)));
  });
  renderer.render(scene, cam);
  if (call && now > call.until) { call = null; if (!hover) tip.hidden = true; }
  const at = hover ? [hover.g, hover.tipY] : call ? [call.obj, call.y] : null;
  if (call && !hover) { tip.textContent = call.text; tip.hidden = false; }
  if (at) {
    at[0].getWorldPosition(v);
    v.y += at[1];
    v.project(cam);
    tip.style.left = canvas.offsetLeft + (v.x + 1) / 2 * canvas.clientWidth + 'px';
    tip.style.top = canvas.offsetTop + (1 - v.y) / 2 * canvas.clientHeight + 'px';
  }
  // a shot or a callout keeps frames coming even with reduced motion, since the visitor started it
  if ((!reduce || busy || call) && inView && !document.hidden) raf = requestAnimationFrame(frame);
}
// a short label over an object for a moment, like the "Swish!" after a shot
let call = null;
function callout(obj, y, text, ms) { call = { obj, y, text, until: performance.now() + ms }; }
function kick() { if (!raf) raf = requestAnimationFrame(frame); }

new ResizeObserver(fit).observe(canvas);
new IntersectionObserver(es => { inView = es[0].isIntersecting; if (inView) kick(); }).observe(hero);
document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });
fit();
requestAnimationFrame(() => hero.classList.add('is-3d'));
