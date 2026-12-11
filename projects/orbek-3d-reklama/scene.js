import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const W = 1080, H = 1920, FPS = 30;
const QS = new URLSearchParams(location.search);
const SCALE = parseFloat(QS.get('scale') || '1');
const RW = Math.round(W * SCALE), RH = Math.round(H * SCALE);

// ---------- helpers ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOut = t => 1 - Math.pow(1 - t, 3);
const seg = (t, a, b) => clamp((t - a) / (b - a));
const sm = (t, a, b) => ease(seg(t, a, b));
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// ---------- renderer ----------
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1);
renderer.setSize(RW, RH, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.92;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.localClippingEnabled = true;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x07090d);
scene.fog = new THREE.Fog(0x07090d, 5, 14);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.4;

const camera = new THREE.PerspectiveCamera(35, W / H, 0.02, 60);

// ---------- textures ----------
const tileTex = canvasTex(1024, 1024, (g, w, h) => {
  const r = rng(7); const n = 8, s = w / n;
  g.fillStyle = '#1b1e23'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const v = 52 + r() * 14;
    g.fillStyle = `rgb(${v - 6},${v},${v + 8})`;
    g.fillRect(i * s + 4, j * s + 4, s - 8, s - 8);
    const gr = g.createLinearGradient(i * s, j * s, i * s + s, j * s + s);
    gr.addColorStop(0, 'rgba(255,255,255,0.06)'); gr.addColorStop(1, 'rgba(0,0,0,0.08)');
    g.fillStyle = gr; g.fillRect(i * s + 4, j * s + 4, s - 8, s - 8);
  }
});
tileTex.wrapS = tileTex.wrapT = THREE.RepeatWrapping; tileTex.repeat.set(6, 4);
const tileRough = canvasTex(256, 256, (g, w) => {
  const n = 8, s = w / n; g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, w);
  g.fillStyle = '#3a3a3a';
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) g.fillRect(i * s + 1, j * s + 1, s - 2, s - 2);
}, false);
tileRough.wrapS = tileRough.wrapT = THREE.RepeatWrapping; tileRough.repeat.set(6, 4);

const floorTex = canvasTex(1024, 1024, (g, w, h) => {
  const r = rng(3);
  g.fillStyle = '#3b3e43'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) {
    const v = Math.floor(40 + r() * 40); g.fillStyle = `rgba(${v},${v + 2},${v + 5},${0.08 + r() * 0.12})`;
    const s = 1 + r() * 5; g.fillRect(r() * w, r() * h, s, s);
  }
  for (let i = 0; i < 40; i++) {
    g.fillStyle = `rgba(20,22,26,${0.05 + r() * 0.06})`;
    g.beginPath(); g.arc(r() * w, r() * h, 30 + r() * 120, 0, 7); g.fill();
  }
  g.strokeStyle = 'rgba(15,16,18,0.7)'; g.lineWidth = 3;
  for (let k = 0; k <= 2; k++) { g.beginPath(); g.moveTo(k * w / 2, 0); g.lineTo(k * w / 2, h); g.stroke(); g.beginPath(); g.moveTo(0, k * h / 2); g.lineTo(w, k * h / 2); g.stroke(); }
});
floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(3, 3);

function dialTexture() {
  return canvasTex(512, 512, (g, w) => {
    const c = w / 2;
    const rad = g.createRadialGradient(c, c * 0.8, 10, c, c, c);
    rad.addColorStop(0, '#ffffff'); rad.addColorStop(1, '#dfe3e8');
    g.fillStyle = rad; g.beginPath(); g.arc(c, c, c, 0, 7); g.fill();
    const A = v => (-225 + v / 6 * 270) * Math.PI / 180; // 0..6 bar
    const arc = (a, b, col, wd) => { g.strokeStyle = col; g.lineWidth = wd; g.beginPath(); g.arc(c, c, c * 0.80, A(a), A(b)); g.stroke(); };
    arc(1.5, 3, '#1fbf6a', 22); arc(5, 6, '#e0242f', 22);
    g.strokeStyle = '#111'; g.fillStyle = '#111';
    for (let v = 0; v <= 6.001; v += 0.2) {
      const a = A(v), big = Math.abs(v - Math.round(v)) < 0.01;
      const r1 = c * 0.86, r2 = big ? c * 0.70 : c * 0.77;
      g.lineWidth = big ? 6 : 2.5;
      g.beginPath(); g.moveTo(c + Math.cos(a) * r1, c + Math.sin(a) * r1); g.lineTo(c + Math.cos(a) * r2, c + Math.sin(a) * r2); g.stroke();
      if (big) {
        g.font = 'bold 54px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(String(Math.round(v)), c + Math.cos(a) * c * 0.55, c + Math.sin(a) * c * 0.55);
      }
    }
    g.font = 'bold 40px Inter'; g.fillText('bar', c, c * 1.42);
    g.font = '600 22px Inter'; g.fillStyle = '#556'; g.fillText('MPa ×10', c, c * 1.58);
    g.strokeStyle = '#999'; g.lineWidth = 6; g.beginPath(); g.arc(c, c, c - 4, 0, 7); g.stroke();
  });
}

const flowTex = canvasTex(128, 512, (g, w, h) => {
  const r = rng(11);
  g.fillStyle = '#0d4fd6'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 70; i++) {
    const y = r() * h, x = r() * w, l = 20 + r() * 60;
    const gr = g.createLinearGradient(0, y, 0, y + l);
    gr.addColorStop(0, 'rgba(160,220,255,0)'); gr.addColorStop(0.5, 'rgba(190,235,255,0.85)'); gr.addColorStop(1, 'rgba(160,220,255,0)');
    g.fillStyle = gr; g.fillRect(x, y, 3 + r() * 5, l);
  }
  for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.arc(r() * w, r() * h, 2 + r() * 4, 0, 7); g.fill(); }
});
flowTex.wrapS = flowTex.wrapT = THREE.RepeatWrapping;

const streamTex = canvasTex(64, 512, (g, w, h) => {
  const r = rng(5);
  for (let x = 0; x < w; x++) {
    const a = Math.sin(x / w * Math.PI);
    g.fillStyle = `rgba(200,230,255,${0.35 * a})`; g.fillRect(x, 0, 1, h);
  }
  for (let i = 0; i < 90; i++) {
    const x = r() * w, y = r() * h, l = 30 + r() * 120;
    g.fillStyle = `rgba(255,255,255,${0.4 + r() * 0.5})`; g.fillRect(x, y, 1 + r() * 3, l);
  }
});
streamTex.wrapS = streamTex.wrapT = THREE.RepeatWrapping;

const smokeTex = canvasTex(128, 128, (g, w) => {
  const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  gr.addColorStop(0, 'rgba(220,220,225,0.9)'); gr.addColorStop(0.5, 'rgba(180,180,190,0.35)'); gr.addColorStop(1, 'rgba(160,160,170,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, w);
});

function labelTexture(lines) {
  return canvasTex(1024, 256, (g, w, h) => {
    g.fillStyle = '#f4f6f9'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#1fb5c4'; g.fillRect(0, 18, w, 14); g.fillRect(0, h - 32, w, 14);
    g.fillStyle = '#0f2a5c'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '900 96px "Inter Display"'; g.fillText(lines[0], w / 2, h / 2 - 18);
    g.font = '700 40px Inter'; g.fillText(lines[1], w / 2, h / 2 + 58);
  });
}

// ---------- materials ----------
const M = {
  chrome: new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: 0.07 }),
  brass: new THREE.MeshStandardMaterial({ color: 0xd9a84e, metalness: 1, roughness: 0.22 }),
  copper: new THREE.MeshStandardMaterial({ color: 0xd88a5a, metalness: 1, roughness: 0.26 }),
  iron: new THREE.MeshStandardMaterial({ color: 0x3b4048, metalness: 0.75, roughness: 0.42 }),
  black: new THREE.MeshStandardMaterial({ color: 0x121418, metalness: 0.1, roughness: 0.5 }),
  rubber: new THREE.MeshStandardMaterial({ color: 0x0a0b0e, roughness: 0.75 }),
  grey: new THREE.MeshPhysicalMaterial({ color: 0x9aa1aa, roughness: 0.38, clearcoat: 0.5 }),
  galv: new THREE.MeshStandardMaterial({ color: 0xaab0b8, metalness: 0.9, roughness: 0.35 }),
  glass: new THREE.MeshPhysicalMaterial({ color: 0xdff4ff, metalness: 0, roughness: 0.03, transparent: true, opacity: 0.22, clearcoat: 1, depthWrite: false }),
};
const paint = () => new THREE.MeshPhysicalMaterial({ color: 0x1b4fd6, metalness: 0.25, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.06 });

// ---------- geometry helpers ----------
function cyl(r, h, mat, seg = 40) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), mat); m.castShadow = m.receiveShadow = true; return m; }
function box(x, y, z, mat) { const m = new THREE.Mesh(new THREE.BoxGeometry(x, y, z), mat); m.castShadow = m.receiveShadow = true; return m; }
function rbox(x, y, z, r, mat) {
  const s = new THREE.Shape(); const hx = x / 2 - r, hy = y / 2 - r;
  s.moveTo(-hx, -y / 2); s.lineTo(hx, -y / 2); s.quadraticCurveTo(x / 2, -y / 2, x / 2, -hy); s.lineTo(x / 2, hy); s.quadraticCurveTo(x / 2, y / 2, hx, y / 2);
  s.lineTo(-hx, y / 2); s.quadraticCurveTo(-x / 2, y / 2, -x / 2, hy); s.lineTo(-x / 2, -hy); s.quadraticCurveTo(-x / 2, -y / 2, -hx, -y / 2);
  const g = new THREE.ExtrudeGeometry(s, { depth: z - 2 * r * 0.6, bevelEnabled: true, bevelThickness: r * 0.6, bevelSize: r * 0.6, bevelSegments: 4, curveSegments: 6 });
  g.translate(0, 0, -(z - 2 * r * 0.6) / 2);
  const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m;
}
function between(a, b, r, mat, seg = 32) {
  const d = new THREE.Vector3().subVectors(b, a); const m = cyl(r, d.length(), mat, seg);
  m.position.copy(a).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.clone().normalize()); return m;
}
function pipeRun(pts, r, mat, joint = M.brass) {
  const g = new THREE.Group();
  for (let i = 0; i < pts.length - 1; i++) g.add(between(pts[i], pts[i + 1], r, mat));
  for (let i = 1; i < pts.length - 1; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(r * 1.35, 24, 16), joint); s.position.copy(pts[i]); s.castShadow = true; g.add(s); }
  return g;
}
function nut(r, h, mat = M.brass) { const m = cyl(r, h, mat, 6); return m; }

// ---------- models ----------
function makePump() {
  const g = new THREE.Group(); const pm = paint();
  const motor = cyl(0.112, 0.34, pm, 64); motor.rotation.z = Math.PI / 2; g.add(motor);
  const fins = new THREE.Group();
  for (let i = 0; i < 30; i++) {
    const a = i / 30 * Math.PI * 2; if (Math.abs(Math.sin(a) - 1) < 0.08) continue;
    const f = box(0.30, 0.02, 0.008, pm); f.position.set(-0.01, Math.sin(a) * 0.118, Math.cos(a) * 0.118); f.rotation.x = -a; fins.add(f);
  }
  g.add(fins);
  const cover = cyl(0.12, 0.07, M.black, 64); cover.rotation.z = Math.PI / 2; cover.position.x = -0.205; g.add(cover);
  for (let i = 0; i < 5; i++) { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.02 + i * 0.02, 0.004, 8, 48), M.iron); ring.rotation.y = Math.PI / 2; ring.position.x = -0.242; g.add(ring); }
  const fan = new THREE.Group(); fan.position.x = -0.236;
  for (let i = 0; i < 6; i++) { const b = box(0.004, 0.09, 0.03, M.grey); b.position.y = 0.045; const p = new THREE.Group(); p.rotation.x = i / 6 * Math.PI * 2; b.rotation.y = 0.5; p.add(b); fan.add(p); }
  g.add(fan);
  const flange = cyl(0.125, 0.025, pm, 64); flange.rotation.z = Math.PI / 2; flange.position.x = 0.17; g.add(flange);
  const head = new THREE.Mesh(new THREE.LatheGeometry([V3(0.0, -0.06, 0), V3(0.135, -0.06, 0), V3(0.14, -0.03, 0), V3(0.14, 0.03, 0), V3(0.11, 0.06, 0), V3(0.05, 0.075, 0), V3(0.0, 0.075, 0)].map(v => new THREE.Vector2(v.x, v.y)), 64), M.iron);
  head.rotation.z = -Math.PI / 2; head.position.x = 0.245; head.castShadow = true; g.add(head);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; const b = nut(0.01, 0.02, M.chrome); b.rotation.z = Math.PI / 2; b.position.set(0.19, Math.sin(a) * 0.125, Math.cos(a) * 0.125); g.add(b); }
  const outlet = cyl(0.032, 0.09, M.iron); outlet.position.set(0.245, 0.17, 0); g.add(outlet);
  const outN = nut(0.04, 0.03); outN.position.set(0.245, 0.215, 0); g.add(outN);
  const inlet = cyl(0.032, 0.06, M.iron); inlet.rotation.z = Math.PI / 2; inlet.position.set(0.33, 0, 0); g.add(inlet);
  const inN = nut(0.04, 0.03); inN.rotation.z = Math.PI / 2; inN.position.set(0.355, 0, 0); g.add(inN);
  const tb = rbox(0.13, 0.06, 0.11, 0.012, pm); tb.position.set(0.02, 0.135, 0); g.add(tb);
  const cap = cyl(0.022, 0.08, M.black); cap.rotation.z = Math.PI / 2; cap.position.set(0.02, 0.135, 0.075); g.add(cap);
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.009, 16, 12), new THREE.MeshStandardMaterial({ color: 0x111111, emissive: 0x22ff66, emissiveIntensity: 0 }));
  led.position.set(0.06, 0.166, 0.03); g.add(led);
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.05), new THREE.MeshStandardMaterial({ map: canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#d7dbe0'; c.fillRect(0, 0, w, h); c.fillStyle = '#222'; c.font = '700 30px Inter'; c.fillText('1.1 kW  220V', 14, 48); c.font = '500 22px Inter'; c.fillText('Hmax 45 m  Q 60 l/min', 14, 92); }), metalness: 0.6, roughness: 0.3 }));
  plate.position.set(-0.04, 0.0, 0.1225); plate.rotation.y = 0; g.add(plate);
  const base = box(0.4, 0.018, 0.2, M.black); base.position.set(0.02, -0.14, 0); g.add(base);
  for (const x of [-0.12, 0.17]) { const f = box(0.05, 0.03, 0.18, M.black); f.position.set(x, -0.118, 0); g.add(f); }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return { group: g, paint: pm, led, fan };
}

function tankProfile(R = 0.2) {
  const p = [];
  p.push(new THREE.Vector2(0.0, 0.055));
  for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + i / 10 * Math.PI / 2; p.push(new THREE.Vector2(R * Math.cos(a), 0.13 + 0.075 * Math.sin(a))); }
  p.push(new THREE.Vector2(R, 0.6));
  for (let i = 1; i <= 10; i++) { const a = i / 10 * Math.PI / 2; p.push(new THREE.Vector2(R * Math.cos(a) + 0.0001, 0.6 + 0.09 * Math.sin(a))); }
  p[p.length - 1].x = 0.0;
  return p;
}

function makeTank(withCut = true) {
  const g = new THREE.Group();
  const clipH = new THREE.Plane(V3(0, -1, 0), 10);   // keeps y < constant
  const clipZ = new THREE.Plane(V3(0, 0, -1), 10);   // keeps z < constant
  const planes = withCut ? [clipH, clipZ] : [];
  const shellMat = new THREE.MeshPhysicalMaterial({ color: 0x1650d0, metalness: 0.2, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.05, clippingPlanes: planes, clipShadows: true });
  const innerMat = new THREE.MeshStandardMaterial({ color: 0x4a5a70, roughness: 0.85, side: THREE.BackSide, clippingPlanes: planes });
  const geo = new THREE.LatheGeometry(tankProfile(), 96);
  const shell = new THREE.Mesh(geo, shellMat); shell.castShadow = shell.receiveShadow = true; g.add(shell);
  const inner = new THREE.Mesh(geo, innerMat); g.add(inner);
  const label = new THREE.Mesh(new THREE.CylinderGeometry(0.2025, 0.2025, 0.13, 96, 1, true, -0.95, 1.9), new THREE.MeshPhysicalMaterial({ map: labelTexture(['24 L', 'max 8 bar · membrana']), roughness: 0.35, clearcoat: 0.6, clippingPlanes: planes }));
  label.position.y = 0.4; g.add(label);
  const ringMat = new THREE.MeshStandardMaterial({ color: 0x0f1726, metalness: 0.6, roughness: 0.35, clippingPlanes: planes });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.008, 12, 80), ringMat); ring.rotation.x = Math.PI / 2; ring.position.y = 0.02; g.add(ring);
  for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2 + Math.PI / 6; const l = between(V3(Math.cos(a) * 0.17, 0.02, Math.sin(a) * 0.17), V3(Math.cos(a) * 0.12, 0.09, Math.sin(a) * 0.12), 0.008, ringMat, 12); g.add(l); }
  const port = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.07, 32), new THREE.MeshStandardMaterial({ color: 0xd9a84e, metalness: 1, roughness: 0.22, clippingPlanes: [clipH] }));
  port.position.y = 0.72; g.add(port);
  // membrane / water bag
  const bagPts = [];
  for (let i = 0; i <= 24; i++) {
    const u = i / 24; // 0 top neck .. 1 bottom
    const y = 0.68 - u * 0.52;
    const r = 0.025 + 0.155 * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.75)), 0.8) * (u > 0.98 ? 0 : 1);
    bagPts.push(new THREE.Vector2(i === 24 ? 0.0001 : r, y));
  }
  bagPts.reverse();
  const bagGeo = new THREE.LatheGeometry(bagPts, 64);
  const water = new THREE.Mesh(bagGeo, new THREE.MeshPhysicalMaterial({ color: 0x1b6cff, roughness: 0.1, clearcoat: 1, emissive: 0x0a2d8a, emissiveIntensity: 0.5, metalness: 0 }));
  const rim = new THREE.Mesh(bagGeo, new THREE.MeshBasicMaterial({ color: 0x05070c, side: THREE.BackSide }));
  rim.scale.setScalar(1.045);
  const bag = new THREE.Group(); const pivot = new THREE.Group(); pivot.position.y = 0.69; bag.position.y = -0.69; bag.add(water, rim); pivot.add(bag); g.add(pivot);
  // air particles
  const N = 140; const air = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0042, 8, 6), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xbfe8ff, emissiveIntensity: 0.35, transparent: true, opacity: 0.7 }), N);
  const r = rng(21); const airP = [];
  for (let i = 0; i < N; i++) airP.push({ a: r() * Math.PI * 2, y: 0.12 + r() * 0.5, f: r(), s: r() });
  g.add(air);
  // arrows
  const arrows = new THREE.Group(); const am = new THREE.MeshStandardMaterial({ color: 0x0c0c0c, emissive: 0x2ee6f0, emissiveIntensity: 1.8 });
  for (const [x, y, rot] of [[-0.16, 0.36, Math.PI / 2], [0.16, 0.36, -Math.PI / 2], [-0.14, 0.56, Math.PI * 0.25], [0.14, 0.56, -Math.PI * 0.25], [-0.13, 0.17, Math.PI * 0.75], [0.13, 0.17, -Math.PI * 0.75]]) {
    const a = new THREE.Group(); const sh = cyl(0.005, 0.045, am, 8); sh.position.y = 0.0; const hd = new THREE.Mesh(new THREE.ConeGeometry(0.013, 0.025, 12), am); hd.position.y = -0.035; hd.rotation.x = Math.PI;
    a.add(sh, hd); a.position.set(x, y, 0.14); a.rotation.z = rot; a.userData.base = V3(x, y, 0.14); a.userData.dir = V3(-Math.sin(rot), Math.cos(rot), 0); arrows.add(a);
  }
  g.add(arrows);
  // hologram + scan ring
  const holoMat = new THREE.LineBasicMaterial({ color: 0xff2a3a, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false });
  const holo = new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.LatheGeometry(tankProfile(), 18)), holoMat);
  g.add(holo);
  const scan = new THREE.Mesh(new THREE.TorusGeometry(0.205, 0.004, 8, 96), new THREE.MeshBasicMaterial({ color: 0x9ff6ff })); scan.rotation.x = Math.PI / 2; g.add(scan);
  g.traverse(o => { if (o.isMesh && o !== scan) { o.castShadow = true; } });
  air.castShadow = false; rim.castShadow = false;
  return { group: g, clipH, clipZ, pivot, air, airP, arrows, holo, holoMat, scan, shell, water };
}

function makeSwitch() {
  const g = new THREE.Group();
  const base = rbox(0.1, 0.035, 0.075, 0.008, M.black); g.add(base);
  const cover = rbox(0.096, 0.07, 0.072, 0.02, M.grey); cover.position.y = 0.05; g.add(cover);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.016), new THREE.MeshStandardMaterial({ map: canvasTex(256, 80, (c, w, h) => { c.fillStyle = '#20252c'; c.fillRect(0, 0, w, h); c.fillStyle = '#e8edf2'; c.font = '800 44px Inter'; c.textAlign = 'center'; c.fillText('1.5–3 bar', w / 2, 56); }), roughness: 0.4 }));
  win.position.set(0, 0.055, 0.0372); g.add(win);
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.0065, 16, 12), new THREE.MeshStandardMaterial({ color: 0x111111, emissive: 0xff2a2a, emissiveIntensity: 0 }));
  led.position.set(0.032, 0.075, 0.036); g.add(led);
  for (const x of [-0.035, 0.035]) { const gl = cyl(0.009, 0.03, M.black, 16); gl.rotation.x = Math.PI / 2; gl.position.set(x, 0.0, -0.045); g.add(gl); }
  const screw = cyl(0.006, 0.012, M.chrome, 16); screw.position.set(0, 0.088, 0); g.add(screw);
  return { group: g, led };
}

function makeGauge() {
  const g = new THREE.Group();
  const body = cyl(0.056, 0.03, M.chrome, 64); body.rotation.x = Math.PI / 2; g.add(body);
  const bez = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.006, 16, 64), M.chrome); bez.position.z = 0.015; g.add(bez);
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.052, 64), new THREE.MeshStandardMaterial({ map: dialTexture(), roughness: 0.5 })); face.position.z = 0.0155; g.add(face);
  const needle = new THREE.Group(); needle.position.z = 0.018;
  const nm = new THREE.MeshStandardMaterial({ color: 0xd8141e, roughness: 0.35, emissive: 0x400000 });
  const n1 = box(0.003, 0.046, 0.002, nm); n1.position.y = 0.019; needle.add(n1);
  const n2 = box(0.004, 0.012, 0.002, nm); n2.position.y = -0.006; needle.add(n2);
  const capm = cyl(0.0055, 0.004, M.black, 24); capm.rotation.x = Math.PI / 2; needle.add(capm);
  g.add(needle);
  const glass = new THREE.Mesh(new THREE.CircleGeometry(0.053, 64), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.12, roughness: 0.02, clearcoat: 1, depthWrite: false })); glass.position.z = 0.021; g.add(glass);
  const stem = cyl(0.008, 0.03, M.brass, 16); stem.position.y = -0.068; g.add(stem);
  return { group: g, needle };
}

// ---------- room ----------
const room = new THREE.Group(); scene.add(room);
const wall = new THREE.Mesh(new THREE.PlaneGeometry(8, 5), new THREE.MeshStandardMaterial({ map: tileTex, roughnessMap: tileRough, roughness: 0.55, metalness: 0.0 }));
wall.position.set(0, 2.5, -0.45); wall.receiveShadow = true; room.add(wall);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.62, metalness: 0.05 }));
floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; room.add(floor);
const skirt = box(8, 0.06, 0.02, M.black); skirt.position.set(0, 0.03, -0.44); room.add(skirt);

// lights
const hemi = new THREE.HemisphereLight(0xbcd7ff, 0x1a1410, 0.35); scene.add(hemi);
const key = new THREE.SpotLight(0xfff1dc, 22, 12, 0.6, 0.7, 1.6); key.position.set(-1.6, 3.2, 2.6); key.target.position.set(0.1, 0.5, 0);
key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0002; key.shadow.normalBias = 0.02; key.shadow.radius = 4; key.shadow.camera.near = 1; key.shadow.camera.far = 9;
scene.add(key, key.target);
const rim = new THREE.DirectionalLight(0x5fd6ff, 1.6); rim.position.set(2.5, 2.0, -1.5); scene.add(rim);
const fill = new THREE.PointLight(0x7aa0ff, 1.5, 6, 2); fill.position.set(1.8, 1.0, 2.2); scene.add(fill);
const heatLight = new THREE.PointLight(0xff5a1a, 0, 1.5, 2); heatLight.position.set(-0.62, 0.32, 0.25); scene.add(heatLight);

// ---------- system ----------
const sys = new THREE.Group(); scene.add(sys);
const pump = makePump(); pump.group.position.set(-0.62, 0.158, 0); sys.add(pump.group);
const OUT = V3(-0.62 + 0.245, 0.4, 0);
sys.add(pipeRun([OUT, V3(OUT.x, 0.95, 0), V3(-0.25, 0.95, 0)], 0.022, M.copper));
// glass section
const glassPipe = between(V3(-0.25, 0.95, 0), V3(0.05, 0.95, 0), 0.028, M.glass); glassPipe.castShadow = false; sys.add(glassPipe);
const flowMat = new THREE.MeshStandardMaterial({ map: flowTex, emissive: 0x0a3fbf, emissiveIntensity: 0.6, emissiveMap: flowTex, roughness: 0.2, transparent: true, opacity: 0.95 });
const flowPipe = between(V3(-0.25, 0.95, 0), V3(0.05, 0.95, 0), 0.02, flowMat); flowPipe.castShadow = false; sys.add(flowPipe);
for (const x of [-0.25, 0.05]) { const n = nut(0.034, 0.03); n.rotation.z = Math.PI / 2; n.position.set(x, 0.95, 0); sys.add(n); }
sys.add(pipeRun([V3(0.05, 0.95, 0), V3(0.2, 0.95, 0)], 0.022, M.copper));
sys.add(pipeRun([V3(0.2, 0.95, 0), V3(0.75, 0.95, 0), V3(0.75, 0.74, 0)], 0.022, M.copper));
// five-way fitting
const fit = new THREE.Group(); fit.position.set(0.2, 0.95, 0); sys.add(fit);
{ const a = cyl(0.03, 0.09, M.brass); fit.add(a); const b = cyl(0.03, 0.09, M.brass); b.rotation.z = Math.PI / 2; fit.add(b); const c = cyl(0.022, 0.06, M.brass); c.rotation.x = Math.PI / 2; c.position.z = 0.04; fit.add(c); const n = nut(0.036, 0.025); n.position.y = 0.05; fit.add(n); }
const gauge = makeGauge(); gauge.group.position.set(0.2, 0.95 + 0.0, 0.085); gauge.group.scale.setScalar(1); sys.add(gauge.group);
gauge.group.position.set(0.2, 1.03 - 0.0, 0.07); // gauge above fitting on its stem? keep front
gauge.group.position.set(0.2, 0.95, 0.09); gauge.group.children.find(c => c.geometry && c.geometry.parameters && c.geometry.parameters.height === 0.03 && c.material === M.brass);
const sw = makeSwitch(); sw.group.position.set(0.2, 1.01, 0); sys.add(sw.group);
const swCable = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(0.165, 1.01, -0.045), V3(0.05, 1.1, -0.25), V3(-0.4, 1.05, -0.38), V3(-0.62, 0.7, -0.38), V3(-0.62, 0.32, -0.08), V3(-0.6, 0.3, 0)]), 80, 0.006, 8), M.black);
swCable.castShadow = true; sys.add(swCable);
const stub = new THREE.Group(); sys.add(stub);
stub.add(between(V3(0.2, 0.92, 0), V3(0.2, 0.86, 0), 0.02, M.brass)); { const c = nut(0.028, 0.02); c.position.set(0.2, 0.855, 0); stub.add(c); }
const drop = between(V3(0.2, 0.92, 0), V3(0.2, 0.76, 0), 0.02, M.brass); sys.add(drop);
// tank
const tank = makeTank(); tank.group.position.set(0.2, 0, 0); sys.add(tank.group);
// inlet
sys.add(pipeRun([V3(-0.62 + 0.37, 0.158, 0), V3(-0.12, 0.158, 0), V3(-0.12, -0.05, 0)], 0.024, M.copper));
{ const cv = cyl(0.034, 0.06, M.brass); cv.rotation.z = Math.PI / 2; cv.position.set(-0.19, 0.158, 0); sys.add(cv); }
// faucet
const faucet = new THREE.Group(); faucet.position.set(0.75, 0.72, 0); sys.add(faucet);
{ const body = cyl(0.03, 0.07, M.chrome); faucet.add(body); const sp = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V3(0, 0, 0), V3(0, 0, 0.17), V3(0, -0.06, 0.17)), 32, 0.014, 16), M.chrome); sp.castShadow = true; faucet.add(sp);
  const hv = box(0.012, 0.012, 0.09, M.chrome); hv.position.set(0, 0.05, 0.03); hv.rotation.x = -0.4; faucet.add(hv); const hb = cyl(0.018, 0.03, M.chrome); hb.position.set(0, 0.04, 0); faucet.add(hb); }
const SPOUT = V3(0.75, 0.655, 0.17);
// bucket
const bucket = new THREE.Group(); bucket.position.set(0.75, 0, 0.17); sys.add(bucket);
{ const b = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.3, 64, 1, true), new THREE.MeshStandardMaterial({ color: 0xaab0b8, metalness: 0.9, roughness: 0.35, side: THREE.DoubleSide })); b.position.y = 0.15; b.castShadow = b.receiveShadow = true; bucket.add(b);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.006, 8, 64), M.galv); lip.rotation.x = Math.PI / 2; lip.position.y = 0.3; bucket.add(lip);
  const bot = new THREE.Mesh(new THREE.CircleGeometry(0.12, 48), M.galv); bot.rotation.x = -Math.PI / 2; bot.position.y = 0.005; bucket.add(bot);
  for (const yy of [0.08, 0.22]) { const rr = new THREE.Mesh(new THREE.TorusGeometry(0.12 + yy * 0.1, 0.004, 8, 64), M.galv); rr.rotation.x = Math.PI / 2; rr.position.y = yy; bucket.add(rr); } }
const waterSurf = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshPhysicalMaterial({ color: 0x2a78d8, roughness: 0.05, clearcoat: 1, emissive: 0x06204a, emissiveIntensity: 0.5 }));
waterSurf.rotation.x = -Math.PI / 2; bucket.add(waterSurf);
// stream + drops
const stream = new THREE.Mesh(new THREE.CylinderGeometry(1, 0.85, 1, 24, 1, true), new THREE.MeshStandardMaterial({ map: streamTex, alphaMap: streamTex, color: 0xcfe9ff, emissive: 0x3a7fd0, emissiveIntensity: 0.35, transparent: true, depthWrite: false, roughness: 0.05, metalness: 0.1 }));
sys.add(stream);
const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(0.006, 10, 8), new THREE.MeshPhysicalMaterial({ color: 0xcde8ff, roughness: 0.02, clearcoat: 1, emissive: 0x2a5aa0, emissiveIntensity: 0.4 }), 12);
sys.add(drops);
const splash = new THREE.InstancedMesh(new THREE.SphereGeometry(0.004, 8, 6), drops.material, 24); sys.add(splash);
// smoke
const smoke = []; { const r = rng(99); for (let i = 0; i < 26; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, transparent: true, depthWrite: false, opacity: 0, color: 0xb9bcc4 })); s.userData = { ph: r(), x: (r() - 0.5) * 0.25, z: (r() - 0.5) * 0.1, sp: 0.6 + r() * 0.6, sw: r() * 6 }; smoke.push(s); scene.add(s); } }

// ---------- lineup (finale) ----------
const lineup = new THREE.Group(); lineup.position.set(20, 0, 0); scene.add(lineup);
const cyc = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, 6, 64, 1, true), new THREE.MeshStandardMaterial({ map: canvasTex(16, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#02040a'); gr.addColorStop(0.7, '#0b1f45'); gr.addColorStop(1, '#0a1630'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }), side: THREE.BackSide, roughness: 1 }));
cyc.position.y = 3; lineup.add(cyc);
const lfloor = new THREE.Mesh(new THREE.CircleGeometry(4, 64), new THREE.MeshStandardMaterial({ color: 0x0a1428, roughness: 0.35, metalness: 0.4 })); lfloor.rotation.x = -Math.PI / 2; lfloor.receiveShadow = true; lineup.add(lfloor);
const podium = new THREE.Group(); lineup.add(podium);
{ const p = cyl(0.85, 0.08, new THREE.MeshPhysicalMaterial({ color: 0x111827, roughness: 0.2, metalness: 0.5, clearcoat: 1 }), 96); p.position.y = 0.04; podium.add(p);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.008, 12, 128), new THREE.MeshBasicMaterial({ color: 0x3ff0ff })); ring.rotation.x = Math.PI / 2; ring.position.y = 0.08; podium.add(ring);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.004, 12, 128), new THREE.MeshBasicMaterial({ color: 0x3ff0ff })); ring2.rotation.x = Math.PI / 2; ring2.position.y = 0.0; podium.add(ring2); }
const turn = new THREE.Group(); turn.position.y = 0.08; podium.add(turn);
const pump2 = makePump(); pump2.group.position.set(-0.42, 0.158, 0.18); pump2.group.rotation.y = 0.5; turn.add(pump2.group);
const tank2 = makeTank(false); tank2.group.position.set(0.2, 0, -0.15); turn.add(tank2.group);
tank2.holo.visible = false; tank2.scan.visible = false; tank2.air.visible = false; tank2.arrows.visible = false; tank2.pivot.visible = false;
const sw2 = makeSwitch(); sw2.group.scale.setScalar(2.2); sw2.group.position.set(0.5, 0.0, 0.42); sw2.group.rotation.y = -0.4; turn.add(sw2.group);
{ const st = cyl(0.12, 0.22, new THREE.MeshPhysicalMaterial({ color: 0x1a2235, roughness: 0.25, clearcoat: 1 }), 48); st.position.set(0.5, 0.11, 0.42); turn.add(st); sw2.group.position.y = 0.22 + 0.04; }
const g2 = makeGauge(); g2.group.scale.setScalar(2.4); g2.group.position.set(-0.05, 0.35, 0.5); turn.add(g2.group);
{ const st = cyl(0.012, 0.2, M.chrome, 16); st.position.set(-0.05, 0.12, 0.5); turn.add(st); }
const lkey = new THREE.SpotLight(0xffffff, 20, 10, 0.5, 0.6, 1.5); lkey.position.set(21.5, 3.2, 2.5); lkey.target.position.set(20, 0.3, 0); lkey.castShadow = true; lkey.shadow.mapSize.set(1024, 1024); lkey.shadow.bias = -0.0003; scene.add(lkey, lkey.target);
const lrim = new THREE.SpotLight(0x3fd8ff, 50, 10, 0.6, 0.6, 1.5); lrim.position.set(18.2, 2.2, -2.2); lrim.target.position.set(20, 0.4, 0); scene.add(lrim, lrim.target);

// ---------- timeline ----------
const T = { end: 25.0 };
// pump on/off
function cyc7(t) { return ((t - 3.75) % 0.7) < 0.36; }
function pumpOn(t) {
  if (t < 3.75) return true;
  if (t < 7.25) return cyc7(t);
  if (t < 8.55) return true;
  if (t < 17.5) return false;
  if (t < 18.5) return true;
  if (t < 19.25) return false;
  return t > 19.6 && t < 21.4;
}
function pressure(t) {
  if (t < 3.75) return 0.75 + 0.08 * Math.sin(t * 9) + 0.04 * Math.sin(t * 23);
  if (t < 8.75) {
    const ph = ((t - 3.75) % 0.7) / 0.7;
    const saw = ph < 0.51 ? lerp(0.4, 2.8, Math.pow(ph / 0.51, 0.7)) : lerp(2.8, 0.4, Math.pow((ph - 0.51) / 0.49, 0.5));
    if (t > 7.25) return lerp(saw, 0.6 + 0.3 * Math.sin(t * 30), sm(t, 7.25, 7.8));
    return saw + 0.05 * Math.sin(t * 61);
  }
  if (t < 15.25) return 0.3;
  if (t < 17.5) return lerp(2.4, 1.5, sm(t, 15.25, 17.0));
  if (t < 18.5) return lerp(1.5, 3.0, easeOut(seg(t, 17.5, 18.35)));
  if (t < 19.25) return 3.0 - 0.15 * seg(t, 18.5, 19.25);
  return 2.65 + 0.03 * Math.sin(t * 5);
}
function flowRate(t) { // tap / pipe flow 0..1
  if (t < 3.75) return 0.18;
  if (t < 8.75) return 0.12 + 0.5 * clamp((pressure(t) - 0.4) / 2.4);
  if (t < 19.25) return 0;
  return 1;
}
function heat(t) { return t < 7.25 ? 0 : t < 11.0 ? sm(t, 7.3, 8.5) * (1 - sm(t, 9.8, 11)) : 0; }

// precomputed integrated flow for texture offset
const flowInt = []; { let acc = 0; for (let f = 0; f <= 25 * FPS + 5; f++) { flowInt.push(acc); const t = f / FPS; acc += (pumpOn(t) ? 1 : 0.15) * flowRate(t) * 2.0 / FPS; } }

// camera shots
const SHOTS = [
  { a: 0.0, b: 1.5, p0: [-1.15, 0.42, 0.78], l0: [-0.6, 0.17, 0], p1: [-0.22, 0.5, 0.85], l1: [-0.5, 0.2, 0], fov: 32 },
  { a: 1.5, b: 3.0, p0: [1.25, 0.88, 1.3], l0: [0.75, 0.44, 0.12], p1: [1.1, 0.72, 1.12], l1: [0.75, 0.42, 0.12], fov: 32 },
  { a: 3.0, b: 3.75, p0: [0.48, 1.12, 0.95], l0: [0.2, 0.95, 0.09], p1: [0.26, 0.98, 0.5], l1: [0.2, 0.95, 0.09], fov: 30, e: easeOut },
  { a: 3.75, b: 6.5, p0: [2.3, 1.55, 4.3], l0: [0.0, 0.5, 0], p1: [1.75, 1.3, 3.5], l1: [0.02, 0.5, 0], fov: 36 },
  { a: 6.5, b: 7.25, p0: [0.08, 1.02, 0.5], l0: [0.2, 0.95, 0.09], p1: [0.14, 0.99, 0.42], l1: [0.2, 0.95, 0.09], fov: 30, shake: 0.004 },
  { a: 7.25, b: 8.75, p0: [-0.12, 0.58, 1.0], l0: [-0.6, 0.2, 0], p1: [-0.3, 0.46, 0.78], l1: [-0.6, 0.2, 0], fov: 32, shake: 0.006 },
  { a: 8.75, b: 11.0, p0: [1.4, 1.15, 2.2], l0: [0.15, 0.55, 0], p1: [0.35, 1.0, 2.5], l1: [0.15, 0.52, 0], fov: 36 },
  { a: 11.0, b: 12.0, p0: [0.95, 0.95, 1.8], l0: [0.2, 0.48, 0], p1: [0.65, 0.85, 1.55], l1: [0.2, 0.46, 0], fov: 36 },
  { a: 12.0, b: 15.25, p0: [0.55, 0.62, 1.35], l0: [0.2, 0.42, 0], p1: [0.26, 0.55, 1.3], l1: [0.2, 0.42, 0], fov: 36 },
  { a: 15.25, b: 16.75, p0: [0.52, 1.22, 0.62], l0: [0.2, 1.03, 0], p1: [0.37, 1.15, 0.5], l1: [0.2, 1.03, 0], fov: 32 },
  { a: 16.75, b: 19.25, p0: [0.27, 1.07, 0.66], l0: [0.2, 0.99, 0.05], p1: [0.23, 1.03, 0.54], l1: [0.2, 0.985, 0.06], fov: 32 },
  { a: 19.25, b: 22.5, p0: [-1.7, 1.25, 2.9], l0: [-0.02, 0.55, 0], p1: [1.6, 1.2, 3.0], l1: [0.05, 0.55, 0], fov: 36 },
  { a: 22.5, b: 25.0, p0: [19.95, 1.0, 3.3], l0: [19.95, 0.42, 0], p1: [19.95, 0.82, 2.8], l1: [19.95, 0.4, 0], fov: 40 },
];
function shotAt(t) { return SHOTS.find(s => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1]; }
function setCamera(t) {
  const s = shotAt(t); const u = (s.e || ease)(seg(t, s.a, s.b));
  const p = s.p0.map((v, i) => lerp(v, s.p1[i], u)), l = s.l0.map((v, i) => lerp(v, s.l1[i], u));
  const hh = 0.003; const sk = (s.shake || 0) * (s === SHOTS[5] ? (0.3 + heat(t)) : 1);
  p[0] += hh * Math.sin(t * 1.3) + sk * Math.sin(t * 47); p[1] += hh * Math.sin(t * 1.7 + 1) + sk * Math.sin(t * 53 + 2);
  camera.position.set(...p); camera.lookAt(...l); camera.fov = s.fov; camera.updateProjectionMatrix();
  return s;
}

// ---------- per-frame update ----------
const dummy = new THREE.Object3D();
function update(t) {
  const shot = setCamera(t);
  const inLineup = t >= 22.5;
  sys.visible = room.visible = !inLineup; lineup.visible = inLineup;
  key.visible = rim.visible = fill.visible = hemi.visible = !inLineup; lkey.visible = lrim.visible = inLineup;
  scene.fog.near = inLineup ? 6 : 5;

  // pump
  const on = pumpOn(t), h = heat(t);
  pump.group.position.set(-0.62 + (on ? 0.0012 * Math.sin(t * 157) : 0), 0.158 + (on ? 0.0010 * Math.sin(t * 211) : 0), 0);
  pump.fan.rotation.x = on ? t * 60 : 0;
  pump.led.material.emissive.set(h > 0.3 ? 0xff3b1a : 0x22ff66); pump.led.material.emissiveIntensity = on ? 3 : 0.0;
  pump.paint.emissive.setRGB(1.0, 0.22, 0.02); pump.paint.emissiveIntensity = h * 0.38 * (0.85 + 0.15 * Math.sin(t * 20));
  pump.paint.color.setRGB(lerp(0.105, 0.06, h), lerp(0.31, 0.02, h), lerp(0.84, 0.01, h)); pump.paint.clearcoat = 1 - 0.6 * h;
  heatLight.intensity = h * 1.2; heatLight.visible = !inLineup;
  smoke.forEach(s => { const d = s.userData; const life = ((t * d.sp * 0.6 + d.ph) % 1); const k = h * Math.sin(life * Math.PI);
    s.position.set(-0.62 + d.x + 0.05 * Math.sin(t * 2 + d.sw), 0.3 + life * 0.7, d.z); s.scale.setScalar(0.08 + life * 0.35); s.material.opacity = 0.55 * k; s.visible = !inLineup && k > 0.01; });

  // tank phases
  const haveTank = t >= 11.0;
  const holoOn = t >= 8.9 && t < 12.1;
  tank.holo.visible = holoOn;
  if (holoOn) {
    const flick = t < 9.4 ? (Math.sin(t * 90) > -0.2 ? 1 : 0.2) : 1;
    tank.holoMat.color.set(t < 11.0 ? 0xff2a3a : 0x3ff0ff);
    tank.holoMat.opacity = (0.55 + 0.25 * Math.sin(t * 12)) * flick * (1 - sm(t, 11.7, 12.1)) * sm(t, 8.9, 9.2);
  }
  const reveal = haveTank ? lerp(0.0, 0.85, sm(t, 11.0, 11.85)) : -1;
  tank.clipH.constant = reveal;
  tank.scan.visible = t >= 11.0 && t < 11.95; tank.scan.position.y = clamp(reveal, 0.05, 0.69);
  const cut = lerp(0.25, -0.0, sm(t, 12.1, 12.7)) * (1 - sm(t, 18.9, 19.25)) + 0.25 * sm(t, 18.9, 19.25);
  tank.clipZ.constant = t < 12.1 ? 0.25 : cut;
  const cutOpen = t >= 12.1 && t < 19.25;
  tank.pivot.visible = cutOpen; tank.air.visible = cutOpen; tank.arrows.visible = t >= 13.2 && t < 15.3;
  const fill01 = t < 13.2 ? 0.45 : t < 15.25 ? lerp(0.45, 1.0, ease(seg(t, 13.2, 14.9))) : (t < 17.5 ? lerp(1, 0.75, seg(t, 15.25, 17.5)) : lerp(0.75, 1.0, seg(t, 17.5, 18.4)));
  tank.pivot.scale.set(fill01, fill01, fill01);
  tank.airP.forEach((p, i) => {
    const y = 0.13 + p.y * 0.9; const prof = Math.min(0.19, 0.19);
    const bagR = 0.18 * fill01 * Math.sin(Math.PI * clamp((0.69 - y) / (0.52 * fill01))) ;
    const rr = lerp(Math.max(0.03, bagR + 0.012), prof - 0.01, p.f);
    const a = p.a + t * (0.2 + p.s * 0.3);
    dummy.position.set(Math.cos(a) * rr, y + 0.006 * Math.sin(t * 3 + i), Math.sin(a) * rr);
    const vis = y < 0.66 && y > 0.1 && rr > bagR + 0.006;
    dummy.scale.setScalar(vis ? 1 + 0.4 * Math.sin(t * 4 + i) : 0.0001); dummy.updateMatrix(); tank.air.setMatrixAt(i, dummy.matrix);
  });
  tank.air.instanceMatrix.needsUpdate = true;
  tank.arrows.children.forEach((a, i) => { const k = (t * 2.2 + i * 0.17) % 1; a.position.copy(a.userData.base).addScaledVector(a.userData.dir, 0.02 * Math.sin(k * Math.PI * 2)); a.scale.setScalar(sm(t, 13.2, 13.5)); });
  tank.group.visible = haveTank || holoOn;
  tank.shell.visible = haveTank; tank.group.children.forEach(c => { if (c !== tank.holo && c !== tank.scan && c !== tank.pivot && c !== tank.air && c !== tank.arrows) c.visible = haveTank; });
  drop.visible = haveTank; stub.visible = !haveTank;
  const swPop = easeOut(seg(t, 11.5, 11.9));
  sw.group.visible = haveTank; sw.group.scale.setScalar(Math.max(0.001, swPop)); swCable.visible = haveTank && t > 11.7;
  const swOn = t >= 17.5 && t < 18.5 || (t >= 19.6 && t < 21.4);
  sw.led.material.emissive.set(swOn ? 0x2bff6a : 0xff2a2a); sw.led.material.emissiveIntensity = haveTank ? (t >= 17.0 ? 4 : 1.5) : 0;

  // gauge
  const pr = pressure(t);
  gauge.needle.rotation.z = -((-135 + pr / 6 * 270) * Math.PI / 180);
  // flow
  const fi = flowInt[Math.min(flowInt.length - 1, Math.round(t * FPS))];
  flowTex.offset.y = -fi * 1.5; flowTex.repeat.set(1, 1.5);
  const fr = flowRate(t) * (pumpOn(t) || t >= 19.25 ? 1 : 0.4);
  flowMat.opacity = t >= 11.0 && t < 19.25 ? 0.25 : 0.95;
  flowMat.emissiveIntensity = 0.3 + 0.6 * fr;
  // tap stream
  const strong = t >= 19.25 ? sm(t, 19.25, 19.7) : 0;
  const weakFlow = t < 8.75 ? flowRate(t) : 0;
  const rad = lerp(0.0028 + weakFlow * 0.006, 0.011, strong);
  const waterY = 0.2 + 0.04 * seg(t, 19.25, 22.5);
  const streamOn = t < 8.6 || t >= 19.25;
  stream.visible = streamOn && !inLineup;
  const len = SPOUT.y - waterY;
  stream.scale.set(rad, len, rad); stream.position.set(SPOUT.x, SPOUT.y - len / 2, SPOUT.z);
  stream.material.opacity = streamOn ? lerp(0.5 + 0.4 * Math.sin(t * 17) * (1 - strong), 1, strong) : 0;
  streamTex.offset.y = t * (1.2 + 2.5 * strong);
  waterSurf.position.y = waterY; waterSurf.scale.setScalar(0.12 + (waterY / 0.3) * 0.03);
  // drops for weak flow
  for (let i = 0; i < 12; i++) {
    const ph = ((t * 1.6 + i / 12) % 1); const y = SPOUT.y - ph * ph * len;
    dummy.position.set(SPOUT.x + 0.002 * Math.sin(i * 7), y, SPOUT.z); dummy.scale.set(1, 1.6, 1);
    dummy.scale.multiplyScalar(t < 8.6 && !inLineup ? 1 : 0.0001); dummy.updateMatrix(); drops.setMatrixAt(i, dummy.matrix);
  }
  drops.instanceMatrix.needsUpdate = true;
  for (let i = 0; i < 24; i++) {
    const ph = ((t * 2.2 + i / 24) % 1); const a = i * 2.39; const sp = (t >= 19.25 ? 0.07 : 0.035);
    dummy.position.set(SPOUT.x + Math.cos(a) * ph * sp, waterY + Math.sin(ph * Math.PI) * sp * 0.8, SPOUT.z + Math.sin(a) * ph * sp);
    dummy.scale.setScalar(streamOn && !inLineup ? (1 - ph) : 0.0001); dummy.updateMatrix(); splash.setMatrixAt(i, dummy.matrix);
  }
  splash.instanceMatrix.needsUpdate = true;

  // lineup
  if (inLineup) {
    turn.rotation.y = -0.5 + (t - 22.5) * 0.35;
    const drop3 = i => easeOut(seg(t, 22.55 + i * 0.6, 22.95 + i * 0.6));
    pump2.group.position.y = 0.158 + (1 - drop3(0)) * 0.6; pump2.group.visible = drop3(0) > 0.001;
    tank2.group.position.y = (1 - drop3(1)) * 0.8; tank2.group.visible = drop3(1) > 0.001;
    const s3 = drop3(2); sw2.group.scale.setScalar(Math.max(0.001, 2.2 * s3)); g2.group.scale.setScalar(Math.max(0.001, 2.4 * s3));
    pump2.led.material.emissiveIntensity = 2; sw2.led.material.emissive.set(0x2bff6a); sw2.led.material.emissiveIntensity = 3;
    g2.needle.rotation.z = -((-135 + 2.6 / 6 * 270) * Math.PI / 180);
  }
  return shot;
}

// ---------- post ----------
const rt = new THREE.WebGLRenderTarget(RW, RH, { type: THREE.HalfFloatType, samples: 4 });
const composer = new EffectComposer(renderer, rt);
composer.setPixelRatio(1); composer.setSize(RW, RH);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(RW, RH), 0.5, 0.4, 1.0); composer.addPass(bloom);
composer.addPass(new OutputPass());
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uVig: { value: 0.32 }, uFlash: { value: 0 }, uFlashCol: { value: new THREE.Color(1, 1, 1) } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uTime,uVig,uFlash; uniform vec3 uFlashCol; varying vec2 vUv;
  float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
  void main(){ vec2 d=vUv-0.5; float r=dot(d,d);
    vec2 off=d*0.0025; vec3 c; c.r=texture2D(tDiffuse,vUv+off).r; c.g=texture2D(tDiffuse,vUv).g; c.b=texture2D(tDiffuse,vUv-off).b;
    c*=1.0-uVig*smoothstep(0.08,0.55,r*1.6);
    c+= (h(vUv*vec2(1080.0,1920.0)+fract(uTime)*91.0)-0.5)*0.035;
    c=mix(c,uFlashCol,uFlash);
    gl_FragColor=vec4(c,1.0);} `,
});
composer.addPass(grade);

// ---------- overlay (2D) ----------
const out = document.getElementById('out'); const ctx = out.getContext('2d');
const WORDS = [
  [0.0, 'Bakka'], [0.25, 'nasos'], [0.75, "qo'ydim,"], [1.25, 'lekin'], [1.5, 'suv'], [1.75, 'baribir'], [2.0, 'kuchsiz', 'r'], [3.0, 'Nega?', 'y'],
  [3.75, 'Nasos'], [4.0, 'har'], [4.25, 'safar'], [4.5, 'kran'], [4.75, 'ochilganda'], [5.25, 'yonib'], [5.75, "o'chib"], [6.0, 'turadi.'],
  [6.5, 'Bosim'], [6.75, 'sakraydi.', 'r'], [7.25, 'Nasos'], [7.75, 'tez'], [8.0, 'kuyadi.', 'r'],
  [8.75, 'Sababi:'], [9.5, 'gidroakkumulyator', 't'], [10.25, "yo'q.", 'r'],
  [11.0, 'Gidroakkumulyator', 't'], [11.5, 'ichida'], [12.0, 'havo'], [12.25, "yostig'i", 't'], [12.75, 'bor.'],
  [13.25, 'Suvni', 't'], [13.75, 'bosim'], [14.0, 'ostida'], [14.25, 'saqlab'], [14.75, 'turadi.'],
  [15.25, 'Rele', 't'], [15.75, 'bosimni'], [16.0, 'kuzatadi:'], [17.0, '1,5', 'g'], [17.25, 'barda'], [17.5, 'yoqadi,', 'g'],
  [18.0, '3', 'r'], [18.25, 'barda'], [18.5, "o'chiradi.", 'r'],
  [19.25, 'Natija:', 'y'], [19.75, 'bosim'], [20.25, 'bir'], [20.5, 'xil', 'g'], [21.0, 'nasos'], [21.25, 'uzoq', 'g'], [21.75, 'ishlaydi.'],
  [22.5, 'Nasos,'], [23.0, 'gidroakkumulyator', 't'], [23.75, 'va'], [24.0, 'rele'], [24.5, 'hammasi', 'y'],
];
const COL = { r: '#ff4d4d', y: '#ffd43b', t: '#3ff0ff', g: '#3dff8a' };
const HEADS = [
  [0.0, 3.0, 'NASOS BOR', "bosim yo'q"], [3.0, 3.75, 'NEGA?', ''], [3.75, 8.75, 'MUAMMO', "yonib-o'chadi"], [8.75, 11.0, 'SABABI', "gidroakkumulyator yo'q"],
  [11.0, 15.25, 'YECHIM', 'gidroakkumulyator'], [15.25, 19.25, 'RELE', 'bosimni boshqaradi'], [19.25, 22.5, 'NATIJA', 'bosim bir xil'], [22.5, 25.0, "HAMMASI ORBEK'DA", 'Santexnika olami'],
];
function wordAt(t) { let w = null; for (const x of WORDS) if (t >= x[0]) w = x; const i = WORDS.indexOf(w); const nxt = WORDS[i + 1]; const end = nxt ? nxt[0] : 25; if (w && t > w[0] + 1.0 && end - w[0] > 1.0) return null; return w; }
function roundRect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function proj(v) { const p = v.clone().project(camera); return [(p.x * 0.5 + 0.5) * W, (-p.y * 0.5 + 0.5) * H]; }
function chip(x, y, text, col, a = 1, dot = true) {
  ctx.save(); ctx.globalAlpha = a; ctx.font = '800 40px Inter'; const tw = ctx.measureText(text).width;
  const w = tw + (dot ? 74 : 48), hgt = 72; roundRect(x - w / 2, y - hgt / 2, w, hgt, 36);
  ctx.fillStyle = 'rgba(8,14,26,0.72)'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = col; ctx.stroke();
  if (dot) { ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 18; ctx.beginPath(); ctx.arc(x - w / 2 + 34, y, 10, 0, 7); ctx.fill(); ctx.shadowBlur = 0; }
  ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(text, x - w / 2 + (dot ? 56 : 24), y + 2); ctx.restore();
}
function graph(t, col, x0, y0, w, h, a) {
  ctx.save(); ctx.globalAlpha = a;
  roundRect(x0, y0, w, h, 28); ctx.fillStyle = 'rgba(8,14,26,0.68)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.font = '700 30px Inter'; ctx.textBaseline = 'top'; ctx.fillText('BOSIM, bar', x0 + 30, y0 + 22);
  const pr = pressure(t); ctx.font = '900 54px "Inter Display"'; ctx.textAlign = 'right'; ctx.fillStyle = col; ctx.fillText(pr.toFixed(1), x0 + w - 30, y0 + 12); ctx.textAlign = 'left';
  const gx = x0 + 30, gy = y0 + 80, gw = w - 60, gh = h - 105;
  ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.lineWidth = 1; for (let k = 0; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(gx, gy + gh * k / 3); ctx.lineTo(gx + gw, gy + gh * k / 3); ctx.stroke(); }
  ctx.beginPath(); const span = 2.5; for (let i = 0; i <= 160; i++) { const tt = t - span + span * i / 160; const v = pressure(Math.max(tt, 0)); const xx = gx + gw * i / 160, yy = gy + gh - gh * clamp(v / 3.2); i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
  ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.shadowColor = col; ctx.shadowBlur = 16; ctx.stroke(); ctx.restore();
}
function overlay(t) {
  // header
  const hd = HEADS.find(x => t >= x[0] && t < x[1]);
  if (hd) {
    const k = easeOut(seg(t, hd[0], hd[0] + 0.3));
    ctx.save(); ctx.globalAlpha = k; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    const y = 250 + (1 - k) * 30;
    const big = hd[2].length > 12 ? 92 : 118;
    ctx.font = `900 ${big}px "Inter Display"`; ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 24; ctx.fillStyle = '#ffffff'; ctx.fillText(hd[2], W / 2, y);
    ctx.shadowBlur = 0; const bw = 140 * k; ctx.fillStyle = '#1fd0e0'; roundRect(W / 2 - bw / 2, y + 26, bw, 10, 5); ctx.fill();
    if (hd[3]) { ctx.font = '700 46px Inter'; ctx.fillStyle = 'rgba(235,245,255,0.92)'; ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = 16; ctx.fillText(hd[3], W / 2, y + 100); }
    ctx.restore();
  }
  // caption
  const w = wordAt(t);
  if (w && !(t >= 3.0 && t < 3.75)) {
    const k = easeOut(seg(t, w[0], w[0] + 0.12)); const s = 0.75 + 0.25 * k;
    ctx.save(); ctx.translate(W / 2, (t >= 16.75 && t < 19.25) ? 1480 : 1380); ctx.scale(s, s); ctx.globalAlpha = clamp(k * 1.5);
    const fs = w[1].length > 12 ? 92 : 110;
    ctx.font = `900 ${fs}px "Inter Display"`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round'; ctx.lineWidth = 16; ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.strokeText(w[1], 0, 0);
    ctx.fillStyle = w[2] ? COL[w[2]] : '#ffffff'; ctx.fillText(w[1], 0, 0); ctx.restore();
  }
  // HUD graph
  if (t >= 3.75 && t < 8.75) graph(t, '#ff4d4d', 90, 1530, 900, 260, easeOut(seg(t, 3.75, 4.1)) * (1 - seg(t, 8.5, 8.75)));
  if (t >= 19.7 && t < 22.5) graph(t, '#3dff8a', 90, 1530, 900, 260, easeOut(seg(t, 19.7, 20.0)));
  // D: question mark
  if (t >= 9.2 && t < 11.0) {
    const [x, y] = proj(V3(0.2, 0.42, 0.1)); const a = sm(t, 9.2, 9.45) * (1 - sm(t, 10.8, 11.0));
    ctx.save(); ctx.globalAlpha = a; ctx.font = '900 220px "Inter Display"'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.shadowColor = '#ff2a3a'; ctx.shadowBlur = 40; ctx.fillStyle = '#ff5060'; ctx.fillText('?', x, y + 10 * Math.sin(t * 5)); ctx.restore();
  }
  // E labels
  if (t >= 12.2 && t < 15.25) {
    const [x1, y1] = proj(V3(0.2 - 0.16, 0.25, 0.05)); chip(Math.max(250, x1 - 60), y1 + 190, "havo yostig'i", '#bfe8ff', sm(t, 12.2, 12.45));
    const [x2, y2] = proj(V3(0.2, 0.5, 0.1)); chip(x2, Math.min(y2 - 280, 640), 'suv', '#3f8cff', sm(t, 13.3, 13.55));
  }
  // F labels
  if (t >= 15.4 && t < 16.75) { const [x, y] = proj(V3(0.2, 1.08, 0.03)); chip(x, 540, 'rele', '#3ff0ff', sm(t, 15.4, 15.65)); }
  if (t >= 16.9 && t < 19.25) {
    chip(W / 2, 1640, '1,5 bar · YOQADI', '#3dff8a', sm(t, 17.0, 17.2));
    chip(W / 2, 1740, "3 bar · O'CHIRADI", '#ff4d4d', sm(t, 18.0, 18.2));
  }
  // H checklist
  if (t >= 22.5) {
    const items = [[22.5, 'Nasos'], [23.0, 'Gidroakkumulyator'], [24.0, 'Rele']];
    items.forEach(([a, txt], i) => { const k = easeOut(seg(t, a, a + 0.25)); if (k <= 0) return; chip(W / 2 + (1 - k) * 80, 1530 + i * 92, txt + '  ✓', '#3dff8a', k); });
  }
}

// ---------- frame ----------
function flashAt(t) {
  let f = 0, c = [1, 1, 1];
  const pulse = (a, d) => { const x = (t - a) / d; return x > 0 && x < 1 ? Math.sin(x * Math.PI) : 0; };
  f = Math.max(f, pulse(10.95, 0.2) * 0.85, pulse(22.42, 0.18) * 0.9, pulse(24.8, 0.4) * 1.0, pulse(2.95, 0.1) * 0.5, pulse(15.2, 0.12) * 0.5, pulse(19.2, 0.14) * 0.6);
  const dark = pulse(8.55, 0.3);
  if (dark > f) { f = dark; c = [0, 0, 0]; }
  return [f, c];
}
window.renderFrame = function (i, fmt = 'jpeg') {
  const t = i / FPS;
  update(t);
  grade.uniforms.uTime.value = t;
  const [f, c] = flashAt(t); grade.uniforms.uFlash.value = f; grade.uniforms.uFlashCol.value.setRGB(...c);
  bloom.strength = t >= 22.5 ? 0.6 : 0.45;
  composer.render();
  ctx.clearRect(0, 0, W, H);
  ctx.drawImage(renderer.domElement, 0, 0, W, H);
  overlay(t);
  if (f > 0) { ctx.fillStyle = `rgba(${c[0] * 255},${c[1] * 255},${c[2] * 255},${f * 0.6})`; ctx.fillRect(0, 0, W, H); }
  return fmt === 'none' ? '' : out.toDataURL(fmt === 'png' ? 'image/png' : 'image/jpeg', 0.93);
};
document.fonts.load('900 100px "Inter Display"').then(() => document.fonts.load('800 40px Inter')).then(() => { window.READY = true; });
