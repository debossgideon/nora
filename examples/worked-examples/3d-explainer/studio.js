// Studio: the worked example (shots 9-12). 100 real apples, 100-200 real oranges, $10 coins.
import * as THREE from "three";
import { clamp, prog, smooth, backOut, mesh, seeded, makeCoin, cameraPath, instancedFruit } from "./lib.js";

const SX = 16; // the money stacks stand here
const POOL_X = SX - 1.5, HOME_X = SX + 1.5, COIN_H = 0.083;
export const DRAIN = [48.1, 51.3];

const CAM = cameraPath([
  [40.4, [3.2, 7.4, 25], [0, 1.5, 0], "out"],
  [42.3, [-1.4, 5.2, 18.6], [0, 1.2, 0]],
  [45.6, [1.0, 5.0, 18.0], [0, 1.2, 0]],
  [46.9, [-1.6, 4.5, 16.4], [-0.1, 1.45, 0]],
  [47.9, [-1.3, 4.6, 16.6], [-0.1, 1.45, 0]],
  [49.4, [0.6, 5.8, 20.2], [0, 1.7, 0]],
  [54.5, [-0.9, 5.4, 19.2], [0, 1.6, 0]],
  [55.7, [SX - 0.6, 4.6, 18.6], [SX, 1.9, 0]],
  [59.4, [SX + 0.8, 4.4, 18.0], [SX, 1.9, 0]],
  [60.8, [SX + 0.1, 4.8, 15.8], [SX, 2.3, 0]],
  [66.4, [SX - 0.9, 4.6, 16.8], [SX, 2.1, 0]],
], 0.07);

// Constant-product pool: apples x oranges stays at 10,000.
const applesAt = (t) => 100 - 50 * smooth(prog(t, DRAIN[0], DRAIN[1] - DRAIN[0]));
export const counts = (t) => {
  const a = Math.round(applesAt(t));
  return { apples: a, oranges: Math.min(200, Math.round(10000 / applesAt(t))) };
};
const back = (t) => smooth(prog(t, 62.15, 1.0)) * (1 - smooth(prog(t, 63.6, 0.55)));
export function money(t) {
  const k = back(t);
  const poolIn = smooth(prog(t, 55.1, 0.65)), homeIn = smooth(prog(t, 57.3, 1.5));
  return { pool: 400 * poolIn - 200 * k, home: 500 * homeIn - 300 * k, fees: 50 * smooth(prog(t, 64.35, 0.7)) };
}

// Blocks of 5 x 5 per layer, filled from the bottom up.
const slot = (i, x0) => {
  const layer = Math.floor(i / 25), k = i % 25;
  return new THREE.Vector3(x0 + ((k % 5) - 2) * 0.46, 0.24 + layer * 0.43, (Math.floor(k / 5) - 2) * 0.46);
};

export function buildStudio(kit, env) {
  const scene = new THREE.Scene();
  const WALL = 0x3a5484;
  scene.background = new THREE.Color(WALL);
  scene.fog = new THREE.Fog(WALL, 22, 46);
  scene.environment = env;
  scene.environmentIntensity = 0.45;
  const camera = new THREE.PerspectiveCamera(35, 1080 / 1920, 0.1, 90);
  const key = new THREE.DirectionalLight(0xfff0dc, 2.3);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 5; key.shadow.bias = -0.0005; key.shadow.normalBias = 0.02;
  Object.assign(key.shadow.camera, { left: -7, right: 7, top: 9, bottom: -5, near: 1, far: 45 });
  const alarm = new THREE.PointLight(0xff5a1f, 0, 20, 1.6); alarm.position.set(-3, 5, 5);
  scene.add(key, key.target, new THREE.HemisphereLight(0xd5e6ff, 0x4a5a78, 0.7), alarm);
  const floor = mesh(new THREE.PlaneGeometry(160, 120), new THREE.MeshStandardMaterial({ color: 0x41598a, roughness: 0.9 }));
  floor.rotation.x = -Math.PI / 2; scene.add(floor);

  const trayMat = new THREE.MeshPhysicalMaterial({ color: 0xd8d4ca, roughness: 0.5, clearcoat: 0.2 });
  for (const x of [-1.5, 1.5]) { const p = mesh(new THREE.BoxGeometry(2.7, 0.12, 2.7), trayMat); p.position.set(x, 0, 0); scene.add(p); }
  const apples = instancedFruit(kit, "apple", 100), golds = instancedFruit(kit, "gold", 100), oranges = instancedFruit(kit, "orange", 200);
  scene.add(apples.group, golds.group, oranges.group);
  const r = seeded(77);
  const spin = Array.from({ length: 200 }, () => [r() * 0.5 - 0.25, r() * 6.28, r() * 0.5 - 0.25, r()]);

  const baseMat = new THREE.MeshPhysicalMaterial({ color: 0x2e6fe0, roughness: 0.45, clearcoat: 0.3 });
  const baseMat2 = new THREE.MeshPhysicalMaterial({ color: 0xf3efe6, roughness: 0.5, clearcoat: 0.2 });
  const puck = (x, m) => { const p = mesh(new THREE.CylinderGeometry(1.05, 1.1, 0.16, 56), m); p.position.set(x, 0.08, 0); scene.add(p); };
  puck(POOL_X, baseMat); puck(HOME_X, baseMat2);
  const stack = (n, x, feeCoins) => Array.from({ length: n }, (_, i) => {
    const g = makeCoin(kit, feeCoins); g.scale.set(3.9, 1.5, 3.9); scene.add(g);
    return { g, i, x, jx: (r() - 0.5) * 0.07, jz: (r() - 0.5) * 0.07, ry: r() * 6 };
  });
  const pool = stack(40, POOL_X, false), home = stack(50, HOME_X, false), fees = stack(5, POOL_X, true);
  const yOf = (i) => 0.2 + i * COIN_H;

  // Gap bracket, drawn between the top of the pool stack and the height of the other one.
  const line = new THREE.MeshBasicMaterial({ color: 0xffd019 });
  const bar = () => { const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), line); scene.add(m); return m; };
  const gapBars = [bar(), bar(), bar(), bar()];

  function fruit(t) {
    const hot = t >= 46.35;
    const flash = Math.exp(-(((t - 46.45) / 0.16) ** 2));
    alarm.intensity = smooth(prog(t, 46.2, 0.4)) * (1 - smooth(prog(t, 52, 0.8))) * 22 + flash * 60;
    const set = hot ? golds : apples;
    apples.group.visible = !hot; golds.group.visible = hot;
    const span = DRAIN[1] - DRAIN[0];
    for (let i = 0; i < 100; i++) {
      const s = slot(i, -1.5), [rx, ry, rz, q] = spin[i];
      const inn = prog(t, 41.3 + (i / 100) * 1.15, 0.4);
      let y = s.y + (1 - inn * inn) * 9, x = s.x, z = s.z, spinX = rx, show = inn > 0;
      if (i >= 50) { // the top two layers are the ones traders take
        let leave = DRAIN[0];
        const want = 99.5 - (99 - i);
        for (let k = 0; k <= 64; k++) { const tt = DRAIN[0] + (k / 64) * span; if (applesAt(tt) <= want) { leave = tt; break; } }
        const o = prog(t, leave, 0.55), e = o * o;
        x -= e * (4.5 + q * 2); y += Math.sin(o * Math.PI * 0.6) * 3.4; z += e * 2.5; spinX += o * 5;
        show = show && o < 1;
      }
      set.set(i, x, y, z, spinX, ry, rz, show ? 0.5 + 0.06 * flash : 0);
    }
    set.commit();
    for (let i = 0; i < 200; i++) {
      const s = slot(i, 1.5), [rx, ry, rz, q] = spin[i];
      let at = 43.25 + (i / 100) * 0.75;
      if (i >= 100) {
        at = DRAIN[1];
        for (let k = 0; k <= 64; k++) { const tt = DRAIN[0] + (k / 64) * span; if (10000 / applesAt(tt) >= i + 0.5) { at = tt; break; } }
        at -= 0.42;
      }
      const inn = prog(t, at, 0.42), f = 1 - inn * inn;
      oranges.set(i, s.x + (i >= 100 ? f * (3 + q * 2) : 0), s.y + f * 8, s.z, rx + f * 4, ry, rz, inn > 0 ? 0.5 : 0);
    }
    oranges.commit();
  }
  function stacks(t) {
    const m = money(t);
    const place = (list, value, lift) => list.forEach(({ g, i, x, jx, jz, ry }) => {
      const x01 = clamp(value / 10 - i);
      g.visible = x01 > 0.02;
      g.position.set(x + jx, yOf(i) + lift + (1 - x01) * 1.1, jz); g.rotation.y = ry;
    });
    place(pool, m.pool, 0); place(home, m.home, 0);
    fees.forEach(({ g, i, x, jx, jz }) => {
      const f = prog(t, 64.35 + i * 0.14, 0.32);
      g.visible = f > 0;
      g.position.set(x + jx, yOf(40 + i) + (1 - f * f) * 4.5, jz);
    });
    const topPool = yOf(m.pool / 10 + m.fees / 10) - 0.04, topHome = yOf(m.home / 10) - 0.04;
    const show = smooth(prog(t, 59.6, 0.35)), gap = topHome - topPool;
    const on = show > 0 && gap > 0.04;
    const h = gap * show, zf = 0.95;
    const set = (b, x, y, sx, sy) => { b.visible = on; b.position.set(x, y, zf); b.scale.set(sx, sy, 0.035); };
    set(gapBars[0], POOL_X, topPool + h / 2, 0.05, h);
    set(gapBars[1], POOL_X, topPool + 0.02, 0.6, 0.05);
    set(gapBars[2], POOL_X, topPool + h, 0.6, 0.05);
    set(gapBars[3], (POOL_X + HOME_X) / 2 + 0.1, topHome, (HOME_X - POOL_X) * show, 0.022);
    const alert = smooth(prog(t, 60.4, 0.3)) * (1 - smooth(prog(t, 62.1, 0.3))) + smooth(prog(t, 65.4, 0.2));
    line.color.setHex(0xffd019).lerp(new THREE.Color(0xff4a12), clamp(alert));
  }

  const stackTop = (v) => yOf(v / 10) + 0.12;
  const pins = {
    apples: (t) => new THREE.Vector3(-1.5, 2.15 - 0.86 * smooth(prog(t, DRAIN[0], 2.9)), 0),
    oranges: (t) => new THREE.Vector3(1.5, 2.15 + 1.72 * smooth(prog(t, DRAIN[0], 2.6)), 0),
    pool: (t) => new THREE.Vector3(POOL_X, t > 59.5 ? 0.9 : stackTop(money(t).pool), 1),
    home: (t) => new THREE.Vector3(HOME_X, stackTop(money(t).home), 0),
    gap: (t) => { const m = money(t); return new THREE.Vector3(POOL_X, (yOf((m.pool + m.fees) / 10) + yOf(m.home / 10)) / 2, 1); },
  };
  return {
    scene, camera, pins,
    update(t) {
      CAM(camera, t);
      const cx = t < 55 ? 0 : SX;
      key.position.set(cx - 6, 13, 9); key.target.position.set(cx, 0.5, 0); key.target.updateMatrixWorld();
      fruit(t); stacks(t);
    },
  };
}
export { backOut };
