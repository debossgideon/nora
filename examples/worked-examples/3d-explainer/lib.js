// Shared 3D building blocks: helpers, fruit, basket, stall, people.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

// ---------- small helpers ----------
export const clamp = (x) => Math.min(1, Math.max(0, x));
export const prog = (t, a, d) => clamp((t - a) / d);
export const smooth = (x) => x * x * x * (x * (x * 6 - 15) + 10);
export const backOut = (x) => 1 + 2.4 * Math.pow(x - 1, 3) + 1.4 * Math.pow(x - 1, 2);
export const v3 = (a) => new THREE.Vector3(...a);
export function seeded(seed) {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let r = Math.imul(s ^ (s >>> 15), 1 | s);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}
export const arc = (from, to, x, lift) => {
  const p = from.clone().lerp(to, x);
  p.y += Math.sin(Math.PI * x) * lift;
  return p;
};
export function mesh(geo, mat, shadow = true) {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = shadow;
  m.receiveShadow = true;
  return m;
}
export function canvasTexture(w, h, draw) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  return tex;
}

// ---------- fruit ----------
export const FR = 0.44;
export function appleGeometry() {
  const pts = [];
  for (let i = 0; i <= 40; i++) {
    const a = (i / 40) * Math.PI;
    const r = FR * Math.sin(a) * (1.02 + 0.13 * Math.cos(a));
    const y = FR * (0.93 * Math.cos(a) - 0.34 * Math.exp(-((a / 0.42) ** 2)) + 0.16 * Math.exp(-(((Math.PI - a) / 0.3) ** 2)));
    pts.push(new THREE.Vector2(Math.max(r, 0.0001), y));
  }
  const geo = new THREE.LatheGeometry(pts.reverse(), 40);
  const pos = geo.attributes.position;
  const red = new THREE.Color(0xd0181f), lime = new THREE.Color(0xd9b04a);
  const cols = [];
  for (let i = 0; i < pos.count; i++) {
    const r = Math.hypot(pos.getX(i), pos.getZ(i)) / FR;
    const k = pos.getY(i) > 0 ? Math.max(0, 1 - r / 0.5) * 0.8 : 0;
    const c = red.clone().lerp(lime, k);
    cols.push(c.r, c.g, c.b);
  }
  geo.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
  return geo;
}
export function makeFruitKit() {
  const rnd = seeded(7);
  const peel = canvasTexture(512, 256, (g, w, h) => {
    g.fillStyle = "#808080"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 5200; i++) {
      g.fillStyle = `rgba(0,0,0,${0.15 + rnd() * 0.35})`;
      g.beginPath(); g.arc(rnd() * w, rnd() * h, 0.8 + rnd() * 1.1, 0, 7); g.fill();
    }
  });
  const appleMat = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.25 });
  return {
    appleGeo: appleGeometry(),
    appleMat,
    goldMat: new THREE.MeshPhysicalMaterial({ color: 0xffab0f, metalness: 0.8, roughness: 0.24, emissive: 0xff7a00, emissiveIntensity: 0.3, envMapIntensity: 3 }),
    coinGeo: new THREE.CylinderGeometry(0.2, 0.2, 0.052, 40),
    coinRim: new THREE.TorusGeometry(0.182, 0.028, 8, 40),
    coinMat: new THREE.MeshStandardMaterial({ color: 0xffc21a, metalness: 0.85, roughness: 0.26, emissive: 0xff9d00, emissiveIntensity: 0.28 }),
    feeMat: new THREE.MeshStandardMaterial({ color: 0x6fb2ff, metalness: 0.7, roughness: 0.25, emissive: 0x1f6fff, emissiveIntensity: 0.6 }),
    orangeGeo: new THREE.SphereGeometry(FR * 0.97, 40, 28),
    orangeMat: new THREE.MeshPhysicalMaterial({ color: 0xff7d0c, roughness: 0.48, bumpMap: peel, bumpScale: 1.2, clearcoat: 0.25, clearcoatRoughness: 0.5 }),
    stemGeo: new THREE.CylinderGeometry(0.018, 0.028, 0.26, 8),
    stemMat: new THREE.MeshStandardMaterial({ color: 0x5b3a1c, roughness: 0.9 }),
    leafGeo: new THREE.SphereGeometry(0.15, 16, 10),
    leafMat: new THREE.MeshStandardMaterial({ color: 0x4f9a35, roughness: 0.55 }),
    capGeo: new THREE.SphereGeometry(0.06, 10, 8),
  };
}
export function makeFruit(kit, type) {
  const g = new THREE.Group();
  if (type !== "orange") {
    g.add(mesh(kit.appleGeo, type === "gold" ? kit.goldMat : kit.appleMat));
    const stem = mesh(kit.stemGeo, kit.stemMat);
    stem.position.y = FR * 0.78; stem.rotation.z = 0.22;
    const leaf = mesh(kit.leafGeo, kit.leafMat);
    leaf.scale.set(1, 0.16, 0.5); leaf.position.set(0.14, FR * 0.98, 0); leaf.rotation.z = 0.45;
    g.add(stem, leaf);
  } else {
    g.add(mesh(kit.orangeGeo, kit.orangeMat));
    const cap = mesh(kit.capGeo, kit.leafMat);
    cap.scale.y = 0.35; cap.position.y = FR * 0.96;
    g.add(cap);
  }
  return g;
}

// ---------- basket ----------
export const BASKET_H = 1.65;
export const basketR = (y) => 1.72 + 0.5 * Math.pow(y / BASKET_H, 0.8);
export function makeBasket() {
  const g = new THREE.Group();
  const mats = [0xb9803f, 0xa87036, 0xc78f4d].map((color) => new THREE.MeshStandardMaterial({ color, roughness: 0.72 }));
  const STAVES = 30, ROWS = 11;
  for (let i = 0; i < ROWS; i++) {
    const y = 0.1 + (i / (ROWS - 1)) * (BASKET_H - 0.2);
    const pts = [];
    for (let k = 0; k < STAVES * 6; k++) {
      const a = (k / (STAVES * 6)) * Math.PI * 2;
      const r = basketR(y) + 0.055 * Math.sin(a * (STAVES / 2) + i * Math.PI);
      pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
    }
    g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), STAVES * 12, 0.078, 8, true), mats[i % 3]));
  }
  for (let k = 0; k < STAVES; k++) {
    const a = ((k + 0.5) / STAVES) * Math.PI * 2;
    const pts = [0, 0.4, 0.8, 1.2, BASKET_H].map((y) => new THREE.Vector3(Math.cos(a) * basketR(y), y, Math.sin(a) * basketR(y)));
    g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.05, 6), mats[1]));
  }
  for (let s = 0; s < 2; s++) {
    const pts = [];
    for (let k = 0; k < 240; k++) {
      const a = (k / 240) * Math.PI * 2, tw = a * 22 + s * Math.PI;
      const r = basketR(BASKET_H) + 0.07 * Math.cos(tw);
      pts.push(new THREE.Vector3(Math.cos(a) * r, BASKET_H + 0.04 + 0.07 * Math.sin(tw), Math.sin(a) * r));
    }
    g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 480, 0.1, 8, true), mats[s * 2]));
  }
  const liner = mesh(new THREE.CylinderGeometry(basketR(1.5) - 0.09, basketR(0) - 0.09, 1.45, 48), new THREE.MeshStandardMaterial({ color: 0x3a2412, roughness: 1 }), false);
  liner.position.y = 0.74;
  g.add(liner);
  return g;
}

// ---------- stall and surroundings ----------
export function plankTexture() {
  const rnd = seeded(21);
  return canvasTexture(1024, 1024, (c, w, h) => {
    for (let i = 0; i < 6; i++) {
      const l = 27 + rnd() * 6;
      c.fillStyle = `hsl(26 42% ${l}%)`; c.fillRect(0, (i * h) / 6, w, h / 6);
      for (let k = 0; k < 46; k++) {
        c.strokeStyle = `hsla(24 45% ${l - 9 + rnd() * 12}% / .45)`; c.lineWidth = 1 + rnd() * 2;
        const y = ((i + rnd()) * h) / 6;
        c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(w * 0.3, y + rnd() * 10 - 5, w * 0.7, y + rnd() * 10 - 5, w, y); c.stroke();
      }
      c.fillStyle = "rgba(15,7,2,.8)"; c.fillRect(0, (i * h) / 6, w, 5);
    }
  });
}
export function makeStall() {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ map: plankTexture(), roughness: 0.62 });
  const top = mesh(new THREE.BoxGeometry(13, 0.4, 9.4), wood); top.position.set(0, -0.2, 0.4);
  const front = mesh(new THREE.BoxGeometry(12.4, 4.2, 0.3), wood); front.position.set(0, -2.5, 4.7);
  g.add(top, front);
  const postMat = new THREE.MeshStandardMaterial({ color: 0x5a3820, roughness: 0.8 });
  for (const x of [-5.7, 5.7]) {
    const p = mesh(new THREE.CylinderGeometry(0.16, 0.18, 14, 16), postMat); p.position.set(x, 3, -2.8); g.add(p);
  }
  const blue = new THREE.MeshStandardMaterial({ color: 0x2e6fd8, roughness: 0.8, side: THREE.DoubleSide });
  const cream = new THREE.MeshStandardMaterial({ color: 0xf1ead9, roughness: 0.8, side: THREE.DoubleSide });
  for (let i = 0; i < 12; i++) {
    const strip = mesh(new THREE.BoxGeometry(1.1, 0.08, 6), i % 2 ? cream : blue);
    strip.position.set(-6.05 + i * 1.1, 10.1, -0.4); strip.rotation.x = 0.3;
    const flap = mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.07, 24, 1, false, 0, Math.PI), i % 2 ? cream : blue);
    flap.rotation.set(Math.PI / 2, Math.PI / 2, 0); flap.position.set(-6.05 + i * 1.1, 9.2, 2.5);
    g.add(strip, flap);
  }
  const bulbMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4, 2.1, 0.9) });
  const wire = [];
  for (let i = 0; i <= 12; i++) {
    const x = -5.7 + i * 0.95;
    const y = 8.2 - 1.1 * Math.sin((i / 12) * Math.PI) - 0.15 * (i % 2);
    wire.push(new THREE.Vector3(x, y + 0.2, 1.4));
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 12), bulbMat);
    b.position.set(x, y, 1.4);
    g.add(b);
  }
  g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(wire), 60, 0.025, 5), new THREE.MeshStandardMaterial({ color: 0x111827 })));
  return { group: g, bulbMat };
}
export function makeBokeh() {
  const g = new THREE.Group();
  const rnd = seeded(99);
  const dot = canvasTexture(128, 128, (c) => {
    const r = c.createRadialGradient(64, 64, 0, 64, 64, 62);
    r.addColorStop(0, "rgba(255,255,255,.75)"); r.addColorStop(0.78, "rgba(255,255,255,.62)"); r.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = r; c.fillRect(0, 0, 128, 128);
  });
  const tints = [0xffb45a, 0xff8a3a, 0x4f8dff, 0x8fb8ff, 0xffd98a];
  for (let i = 0; i < 46; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: tints[i % 5], transparent: true, opacity: 0.12 + rnd() * 0.3, depthWrite: false, fog: false }));
    s.position.set(-17 + rnd() * 34, -5 + rnd() * 17, -20 - rnd() * 12);
    s.scale.setScalar(0.5 + rnd() * 1.7);
    s.userData = { o: s.material.opacity, p: rnd() * 6.28 };
    g.add(s);
  }
  return g;
}
export function makePeg(color) {
  const g = new THREE.Group();
  const pts = [[0.0001, 0], [0.44, 0], [0.47, 0.06], [0.43, 0.3], [0.31, 0.75], [0.21, 1.0], [0.0001, 1.06]].map((p) => new THREE.Vector2(...p));
  const body = new THREE.SplineCurve(pts).getPoints(40).map((p) => new THREE.Vector2(Math.max(p.x, 0.0001), Math.max(p.y, 0)));
  const mat = new THREE.MeshPhysicalMaterial({ color, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.4 });
  const head = mesh(new THREE.SphereGeometry(0.33, 32, 24), mat); head.position.y = 1.27;
  g.add(mesh(new THREE.LatheGeometry(body, 40), mat), head);
  return g;
}

// ---------- fruit layout ----------
export function layoutSlots() {
  const rnd = seeded(5);
  const slots = [];
  const layers = [[1.36, 1.72], [1.96, 1.42], [2.54, 1.0], [3.08, 0.55]];
  for (const [li, [y, R]] of layers.entries()) {
    for (let iz = -3; iz <= 3; iz++) {
      for (let ix = -3; ix <= 3; ix++) {
        const x = (ix + (iz & 1 ? 0.5 : 0)) * 0.88 + 0.1 + (li % 2) * 0.44, z = iz * 0.78 + (li % 2) * 0.3;
        if (Math.hypot(x, z) > R) continue;
        slots.push({
          p: new THREE.Vector3(x + (rnd() - 0.5) * 0.12, y + (rnd() - 0.5) * 0.12, z + (rnd() - 0.5) * 0.12),
          rot: [rnd() * 0.9 - 0.45, rnd() * 6.28, rnd() * 0.9 - 0.45],
        });
      }
    }
  }
  return slots;
}


// ---------- shared motion ----------
export function cameraPath(keys, drift = 0.12) {
  const K = keys.map(([t, p, l, ease]) => ({ t, p: v3(p), l: v3(l), ease }));
  return (camera, t) => {
    let i = 0;
    while (i < K.length - 2 && t > K[i + 1].t) i++;
    const a = K[i], b = K[i + 1], raw = clamp((t - a.t) / (b.t - a.t));
    const x = a.ease === "out" ? 1 - Math.pow(1 - raw, 3) : smooth(raw) * 0.86 + raw * 0.14;
    const pos = a.p.clone().lerp(b.p, x), look = a.l.clone().lerp(b.l, x);
    const d = drift * clamp(t - K[0].t);
    pos.x += Math.sin(t * 0.8) * d; pos.y += Math.sin(t * 0.63 + 1) * d * 0.6;
    camera.position.copy(pos);
    camera.lookAt(look);
    camera.updateMatrixWorld();
  };
}
export function flyInOut(t, at, a, o, inA, outO) {
  const x = prog(t, at, 0.62), y = prog(t, at + 0.5, 0.75);
  a.visible = x > 0 && x < 1;
  a.position.copy(arc(new THREE.Vector3(-5.2, 3.4, 1.6), inA, x, 1.9)); a.rotation.set(0, 0, -x * 5);
  o.visible = y > 0 && y < 1;
  o.position.copy(arc(outO, new THREE.Vector3(5.6, 2.8, 1.8), y, 2.1)); o.rotation.set(0, 0, -y * 6);
}

// ---------- props for the later shots ----------
export function makeCoin(kit, fee = false) {
  const g = new THREE.Group(), mat = fee ? kit.feeMat : kit.coinMat;
  g.add(mesh(kit.coinGeo, mat));
  for (const y of [0.026, -0.026]) { const r = mesh(kit.coinRim, mat); r.rotation.x = Math.PI / 2; r.position.y = y; g.add(r); }
  return g;
}
export function instancedFruit(kit, type, n) {
  const group = new THREE.Group();
  const src = makeFruit(kit, type);
  src.updateMatrixWorld(true);
  const parts = src.children.map((m) => {
    const im = new THREE.InstancedMesh(m.geometry, m.material, n);
    im.castShadow = im.receiveShadow = true; im.frustumCulled = false;
    group.add(im);
    return { im, local: m.matrixWorld.clone() };
  });
  const o = new THREE.Object3D(), M = new THREE.Matrix4();
  return {
    group,
    set(i, x, y, z, rx, ry, rz, s) {
      o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.setScalar(Math.max(s, 1e-5)); o.updateMatrix();
      for (const { im, local } of parts) im.setMatrixAt(i, M.multiplyMatrices(o.matrix, local));
    },
    commit() { for (const { im } of parts) im.instanceMatrix.needsUpdate = true; },
  };
}
export function makeRobot() {
  const group = new THREE.Group();
  const shell = new THREE.MeshPhysicalMaterial({ color: 0xf2f5fa, roughness: 0.35, clearcoat: 0.7, clearcoatRoughness: 0.2 });
  const dark = new THREE.MeshPhysicalMaterial({ color: 0x0d1830, roughness: 0.2, clearcoat: 1 });
  const glow = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.35, 1.5, 2.6) });
  const blue = new THREE.MeshStandardMaterial({ color: 0x2e87ff, roughness: 0.4 });
  const body = mesh(new RoundedBoxGeometry(0.72, 0.5, 0.56, 5, 0.16), shell); body.position.y = 0.25;
  const head = new THREE.Group(); head.position.y = 0.86;
  head.add(mesh(new RoundedBoxGeometry(1.06, 0.74, 0.74, 6, 0.22), shell));
  const face = mesh(new RoundedBoxGeometry(0.86, 0.5, 0.1, 5, 0.05), dark); face.position.z = 0.35; head.add(face);
  const eyes = [-0.2, 0.2].map((x) => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.085, 20, 14), glow); e.position.set(x, 0.03, 0.4); e.scale.z = 0.4; head.add(e); return e; });
  const rod = mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.24, 8), shell); rod.position.y = 0.48;
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), glow); tip.position.y = 0.62; head.add(rod, tip);
  const arms = [-1, 1].map((side) => {
    const p = new THREE.Group(); p.position.set(side * 0.4, 0.4, 0);
    const a = mesh(new THREE.CapsuleGeometry(0.075, 0.38, 6, 12), blue); a.position.y = -0.24;
    const h = mesh(new THREE.SphereGeometry(0.12, 18, 14), shell); h.position.y = -0.5;
    p.add(a, h); group.add(p);
    return { p, side };
  });
  group.add(body, head);
  return {
    group,
    pose(l, r, tilt, t) {
      arms[0].p.rotation.z = -l; arms[1].p.rotation.z = r;
      head.rotation.set(0, tilt * 1.4, tilt * 0.5);
      const blink = (t % 2.3) > 2.18 ? 0.12 : 1;
      eyes.forEach((e) => { e.scale.y = blink; });
    },
  };
}
export function makeJar() {
  const g = new THREE.Group();
  const prof = [[0.0001, 0], [0.56, 0], [0.64, 0.08], [0.66, 0.4], [0.66, 1.3], [0.6, 1.5], [0.5, 1.62], [0.5, 1.78]].map((p) => new THREE.Vector2(...p));
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xe6f4ff, transparent: true, opacity: 0.2, roughness: 0.05, clearcoat: 1, envMapIntensity: 2.4, side: THREE.DoubleSide, depthWrite: false });
  const b = mesh(new THREE.LatheGeometry(prof, 56), glass, false); b.renderOrder = 3;
  const rim = mesh(new THREE.TorusGeometry(0.51, 0.045, 12, 56), new THREE.MeshPhysicalMaterial({ color: 0xf2f9ff, transparent: true, opacity: 0.55, roughness: 0.05, envMapIntensity: 2.4 }), false);
  rim.rotation.x = Math.PI / 2; rim.position.y = 1.78; rim.renderOrder = 4;
  g.add(b, rim);
  return g;
}
export function makeCompany() {
  const g = new THREE.Group(), rnd = seeded(4);
  const tex = canvasTexture(512, 1024, (c, w, h) => {
    c.fillStyle = "#56647e"; c.fillRect(0, 0, w, h);
    for (let y = 0; y < 11; y++) for (let x = 0; x < 6; x++) { c.fillStyle = rnd() > 0.35 ? "#b9d6f5" : "#33415c"; c.fillRect(30 + x * 79, 190 + y * 74, 56, 46); }
    c.fillStyle = "#22304d"; c.fillRect(24, 40, w - 48, 108);
    c.fillStyle = "#fff"; c.font = "900 72px Montserrat, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("COMPANY", w / 2, 97);
  });
  const side = new THREE.MeshStandardMaterial({ color: 0x4d5a73, roughness: 0.7 });
  const face = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55 });
  const b = mesh(new THREE.BoxGeometry(4.2, 8.4, 2.2), [side, side, side, side, face, side]); b.position.y = 4.2;
  g.add(b);
  return g;
}
