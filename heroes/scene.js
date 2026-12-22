// 3D cover backgrounds rendered in code. No people, logos or text.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
const empty = window.SCENE.endsWith('-empty'), kind = window.SCENE.replace('-empty', ''), W = 1080, H = 1350;
let seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
r.setPixelRatio(1.5); r.setSize(W, H); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; document.body.appendChild(r.domElement);
const scene = new THREE.Scene(); const night = kind === 'boxing' || kind === 'stadium';
scene.background = new THREE.Color(night ? 0x061a18 : 0x06140f); scene.fog = new THREE.Fog(scene.background, 9, 26);
scene.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.03).texture; scene.environmentIntensity = night ? .35 : .45;
const cam = new THREE.PerspectiveCamera(32, W / H, .1, 60); cam.position.set(0, 2.9, night ? 12 : 13); cam.lookAt(0, night ? 3.0 : 3.35, 0);
const canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
// football panels: nearest face of a truncated icosahedron
const ico = new THREE.IcosahedronGeometry(1, 0).attributes.position, P = [], X = [];
for (let i = 0; i < ico.count; i += 3) { const c = new THREE.Vector3(); for (let k = 0; k < 3; k++) { const v = new THREE.Vector3().fromBufferAttribute(ico, i + k).normalize(); c.add(v); if (!P.some(q => q.distanceTo(v) < .01)) P.push(v); } X.push(c.normalize()); }
const faces = [...P.map(n => [n, 2.32744, 1]), ...X.map(n => [n, 2.26728, 0])];
const tw = 2048, th = 1024, col = new ImageData(tw, th), bmp = new ImageData(tw, th);
const cols = night ? [[238, 236, 226], [14, 20, 18]] : [[244, 188, 40], [120, 78, 8]];
for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) {
  const p = Math.PI * (y + .5) / th, t = 2 * Math.PI * (x + .5) / tw, a = -Math.cos(t) * Math.sin(p), b = Math.cos(p), c = Math.sin(t) * Math.sin(p);
  let m1 = -9, m2 = -9, k = 0; for (const [n, h, pent] of faces) { const d = (a * n.x + b * n.y + c * n.z) / h; if (d > m1) { m2 = m1; m1 = d; k = pent; } else if (d > m2) m2 = d; }
  const s = Math.min(1, (m1 - m2) / .012), i = 4 * (y * tw + x), q = cols[k], e = .35 + .65 * s;
  for (let j = 0; j < 3; j++) { col.data[i + j] = q[j] * e; bmp.data[i + j] = 255 * Math.sqrt(s); } col.data[i + 3] = bmp.data[i + 3] = 255;
}
const tex = d => { const t = new THREE.CanvasTexture(canvas(tw, th, g => g.putImageData(d, 0, 0))); t.anisotropy = 8; return t; };
const cm = tex(col); cm.colorSpace = THREE.SRGBColorSpace;
const ball = new THREE.Mesh(new THREE.SphereGeometry(1.25, 96, 64), new THREE.MeshPhysicalMaterial({ map: cm, bumpMap: tex(bmp), bumpScale: 4, metalness: night ? 0 : .85, roughness: night ? .42 : .27, clearcoat: .5, clearcoatRoughness: .3 }));
ball.castShadow = ball.receiveShadow = true; ball.rotation.set(.5, .6, .2); scene.add(ball);
const gold = new THREE.MeshStandardMaterial({ color: 0xf0ae22, metalness: 1, roughness: .27, envMapIntensity: 1.5 });
const cg = new THREE.LatheGeometry([[0, .045], [.3, .045], [.315, .06], [.37, .06], [.39, .04], [.39, -.04], [.37, -.06], [0, -.06]].reverse().map(a => new THREE.Vector2(...a)), 56);
const coin = (x, y, z, rx = 0, rz = 0) => { const m = new THREE.Mesh(cg, gold); m.position.set(x, y, z); m.rotation.set(rx, R() * 6, rz); m.castShadow = m.receiveShadow = true; scene.add(m); };
const stack = (x, z, n) => { for (let i = 0; i < n; i++) coin(x + (R() - .5) * .05, .06 + i * .121, z + (R() - .5) * .05); };
const glow = new THREE.CanvasTexture(canvas(128, 128, g => { const a = g.createRadialGradient(64, 64, 0, 64, 64, 64); a.addColorStop(0, '#fff'); a.addColorStop(.55, 'rgba(255,255,255,.75)'); a.addColorStop(.8, 'rgba(255,255,255,.45)'); a.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = a; g.fillRect(0, 0, 128, 128); }));
const soft = new THREE.CanvasTexture(canvas(128, 128, g => { const a = g.createRadialGradient(64, 64, 0, 64, 64, 64); a.addColorStop(0, '#fff'); a.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = a; g.fillRect(0, 0, 128, 128); }));
const dot = (x, y, z, s, c, o, t = glow) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, color: c, opacity: o, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); m.position.set(x, y, z); m.scale.setScalar(s); scene.add(m); };
const light = (c, i, x, y, z, sh) => { const l = new THREE.SpotLight(c, i, 0, .6, .8, 1.6); l.position.set(x, y, z); l.target.position.set(0, .8, 0); if (sh) { l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -.0005; l.shadow.radius = 6; } scene.add(l, l.target); };
let floor;
if (night) {
  const g = new THREE.PlaneGeometry(40, 30, 260, 200); g.rotateX(-Math.PI / 2); const a = g.attributes.position;
  for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i); a.setY(i, .07 * Math.sin(x * 1.7 + z) + .05 * Math.sin(z * 2.9 - x) + R() * .035 - .1); } g.computeVertexNormals();
  floor = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: kind === 'stadium' ? 0x1c6b3c : 0x9dbdb0, roughness: .9, envMapIntensity: .3 }));
  ball.position.set(-.6, 1.0, .3); stack(1.55, .5, 7); stack(2.2, -.2, 4); stack(1.2, -.75, 10);
  coin(.95, .12, 1.75, .35, .2); coin(-1.9, .1, 1.5, -.3, .25); coin(2.3, .1, 1.5, .2, -.3); coin(-2.4, .1, .2, .3, .3);
  for (const sx of [-1, 1]) { for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) dot(sx * 4.4 + (i - 1.5) * .42, 5.1 + j * .42, -10, .5, 0xfff0c8, .95, soft); dot(sx * 4.4, 5.5, -10.1, 8, 0x9fd8b8, .4, soft); }
  for (let i = 0; i < 260; i++) dot((R() - .5) * 17, 1.5 + R() * 1.7, -11 - R(), .09 + R() * .12, R() > .5 ? 0xf2b705 : 0xbfe8d2, .5, soft);
  if (kind === 'boxing') for (let i = 0; i < 200; i++) dot((R() - .5) * 9, R() * 7, -4 + R() * 9, .03 + R() * .07, 0xffffff, .5 + R() * .3, soft);
  light(0xdff5ea, 260, -6, 9, 5, true); light(0xffc65c, 220, 7, 5, -3);
} else {
  floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), new THREE.MeshPhysicalMaterial({ color: 0x0a3a2a, roughness: .5, metalness: 0, envMapIntensity: .08 })); floor.rotation.x = -Math.PI / 2;
  for (let i = -2; i <= 2; i++) for (let j = -1; j <= 1; j++) stack(i * .82 + (j % 2) * .1, j * .82, 3 + (i * i + j * 5 + 9) % 3);
  ball.position.set(0, 1.72, 0); stack(-2.6, .9, 4); stack(2.6, .7, 6); coin(-1.5, .06, 2); coin(1.3, .06, 2.2); 
  if (kind !== 'coins') {
  const red = new THREE.MeshPhysicalMaterial({ color: 0x0b6b47, roughness: .35, clearcoat: .6, side: 2 });
  for (const ry of [0, Math.PI / 2]) { const pts = []; const g = new THREE.CylinderGeometry(1.275, 1.275, .24, 96, 1, true); const m = new THREE.Mesh(g, red); m.rotation.set(Math.PI / 2, 0, ry + .45); m.position.copy(ball.position); m.castShadow = true; scene.add(m); }
  for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.TorusGeometry(.3, .085, 20, 60), red); b.scale.set(1.35, .8, 1.6); b.position.set(s * .37, ball.position.y + 1.42, .1); b.rotation.z = s * .45; b.castShadow = true; scene.add(b); }
  const k = new THREE.Mesh(new THREE.SphereGeometry(.15, 32, 24), red); k.position.set(0, ball.position.y + 1.32, .1); scene.add(k);
  }
  for (let i = 0; i < 90; i++) { const y = R() * 8.2, w = kind === 'coins' ? 5 : (8.6 - y) * .62; dot((R() - .5) * 2 * w, y + .8, -6 - R() * 3, .22 + R() * .5, [0xf2b705, 0xffdf8a, 0x2fae7a][i % 3], .22 + R() * .35); }
  light(0xffe2a6, 260, -5, 8, 6, true); light(0x5fe0a8, 160, 7, 4, -3);
}
if (empty) scene.children.filter(o => o.isMesh && o !== floor).forEach(o => { o.visible = false; });
if (kind === 'gold') scene.children.filter(o => o.isMesh || o.isSprite && o.position.z > -5).forEach(o => { o.visible = false; });
floor.receiveShadow = true; scene.add(floor); r.render(scene, cam); window.DONE = 1;
