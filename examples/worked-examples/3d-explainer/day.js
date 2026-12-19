// Day market: phone reveal, one swap, the robot, the fee jar, the providers (shots 4-8).
import * as THREE from "three";
import { clamp, prog, smooth, backOut, arc, mesh, seeded, canvasTexture, plankTexture, makeBasket, makeFruit, makePeg, makeCoin, makeRobot, makeJar, makeCompany, layoutSlots, cameraPath, FR } from "./lib.js";

const PHONE = new THREE.Vector3(-11, 2.05, 1.2), TILT = 0.42, SCREEN_H = 3.2;
const NORMAL = new THREE.Vector3(0, Math.sin(TILT), Math.cos(TILT));
const fit = PHONE.clone().addScaledVector(NORMAL, SCREEN_H / 2 / Math.tan((17.5 * Math.PI) / 180)); // screen exactly fills the frame
const BZ = -0.6; // basket depth
const JAR = new THREE.Vector3(2.75, 0, 1.0);

const CAM = cameraPath([
  [11.2, fit.toArray(), PHONE.toArray()],
  [12.35, [-10.2, 5.4, 13.5], [-10.6, 1.5, 0.6]],
  [13.45, [0.2, 3.4, 12.6], [0, 0.9, 2.0]],
  [16.0, [0.3, 3.3, 12.2], [0, 0.9, 2.0]],
  [17.2, [-1.2, 3.2, 12.2], [-0.5, 1.5, 2.0]],
  [18.3, [-1.0, 3.4, 12.6], [-0.4, 1.6, 2.0]],
  [19.9, [0.8, 6.4, 21.0], [0, 1.9, 0]],
  [21.2, [0.6, 5.4, 18.2], [0, 1.6, 0]],
  [23.3, [0.2, 5.2, 17.6], [0, 1.5, 0]],
  [24.6, [1.6, 5.4, 12.6], [0.1, 3.2, 0]],
  [26.8, [-0.7, 5.6, 13.4], [0.1, 3.0, 0]],
  [28.6, [3.1, 3.6, 10.8], [2.35, 1.25, 1.0]],
  [31.1, [3.9, 3.4, 10.2], [2.45, 1.2, 1.0]],
  [32.4, [-0.6, 6.2, 22.4], [-0.1, 2.0, 0]],
  [34.0, [0.1, 6.2, 21.8], [0, 1.7, 0]],
  [35.6, [1.4, 6.8, 21.4], [0.1, 0.95, 1]],
  [40.6, [-1.2, 6.2, 20.2], [0.1, 0.95, 1]],
], 0.07);

function makeAwningStall(color) {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: 0xa87748, roughness: 0.85 });
  const top = mesh(new THREE.BoxGeometry(4.6, 0.25, 2), wood); top.position.y = 0;
  const front = mesh(new THREE.BoxGeometry(4.4, 2.8, 0.15), wood); front.position.set(0, -1.5, 0.85);
  g.add(top, front);
  for (const x of [-2.15, 2.15]) { const p = mesh(new THREE.CylinderGeometry(0.08, 0.08, 4.2, 10), wood); p.position.set(x, 2, -0.7); g.add(p); }
  const mats = [new THREE.MeshStandardMaterial({ color, roughness: 0.8 }), new THREE.MeshStandardMaterial({ color: 0xf6f0e2, roughness: 0.8 })];
  for (let i = 0; i < 8; i++) {
    const s = mesh(new THREE.BoxGeometry(0.62, 0.07, 2.9), mats[i % 2]); s.position.set(-2.17 + i * 0.62, 4.1, 0.1); s.rotation.x = 0.35; g.add(s);
  }
  return g;
}
function makeSky() {
  const tex = canvasTexture(8, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#3f8fe0"); g.addColorStop(0.55, "#8cc4f2"); g.addColorStop(1, "#dcecf5");
    c.fillStyle = g; c.fillRect(0, 0, w, h);
  });
  return tex;
}
function makePhone(screenMap) {
  const g = new THREE.Group();
  const w = (SCREEN_H * 9) / 16;
  const body = mesh(new THREE.BoxGeometry(w + 0.16, SCREEN_H + 0.3, 0.16), new THREE.MeshPhysicalMaterial({ color: 0x15181f, roughness: 0.3, metalness: 0.6, clearcoat: 0.6 }));
  body.position.z = -0.085;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(w, SCREEN_H), new THREE.MeshBasicMaterial({ map: screenMap, fog: false }));
  g.add(body, screen);
  g.rotation.x = -TILT;
  g.position.copy(PHONE);
  return g;
}
function makeBubble(kit) {
  const g = new THREE.Group();
  const white = new THREE.MeshBasicMaterial({ color: 0xf4f7fb, transparent: true, opacity: 0.94 });
  for (const [x, y, r] of [[0, 0, 0.82], [-0.62, -0.95, 0.17], [-0.86, -1.28, 0.1]]) {
    const d = new THREE.Mesh(new THREE.CircleGeometry(r, 48), white); d.position.set(x, y, 0); g.add(d);
  }
  const o = makeFruit(kit, "orange"); o.position.z = 0.5; o.scale.setScalar(1.05); g.add(o);
  return g;
}

export function buildDay(kit, env, screenMap) {
  const scene = new THREE.Scene();
  scene.background = makeSky();
  scene.fog = new THREE.Fog(0xb9d8ee, 24, 60);
  scene.environment = env;
  scene.environmentIntensity = 0.42;
  const camera = new THREE.PerspectiveCamera(35, 1080 / 1920, 0.1, 120);
  const sun = new THREE.DirectionalLight(0xffe9c9, 2.5);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 4; sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 9, bottom: -7, near: 1, far: 45 });
  scene.add(sun, sun.target, new THREE.HemisphereLight(0xcfe6ff, 0x9a7a55, 0.75));

  const wood = new THREE.MeshStandardMaterial({ map: plankTexture(), color: 0xffe2bd, roughness: 0.62 });
  wood.map.repeat.set(2.4, 1);
  const top = mesh(new THREE.BoxGeometry(34, 0.4, 9.4), wood); top.position.set(-5, -0.2, 0.4);
  const front = mesh(new THREE.BoxGeometry(33.4, 9, 0.3), wood); front.position.set(-5, -4.9, 4.7);
  const ground = mesh(new THREE.PlaneGeometry(140, 90), new THREE.MeshStandardMaterial({ color: 0xd9c7a4, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.position.set(0, -4.2, -41);
  scene.add(top, front, ground, makePhone(screenMap));
  [[-17, -15, 0x4f9a8a], [-9.5, -17, 0xe0704a], [-3.4, -13, 0x3f78d8], [3.4, -14, 0xe0a03a], [10, -17, 0x4f9a8a]].forEach(([x, z, c]) => {
    const s = makeAwningStall(c); s.position.set(x, -1.2, z); scene.add(s);
  });
  const prop = mesh(new THREE.BoxGeometry(1.3, 2.2, 1.0), new THREE.MeshStandardMaterial({ color: 0xb98a54, roughness: 0.9 }));
  prop.position.set(PHONE.x, 1.1, PHONE.z - 1.35); scene.add(prop);
  const cloudMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, fog: false });
  const rnd = seeded(31), clouds = new THREE.Group();
  for (let c = 0; c < 8; c++) for (let k = 0; k < 5; k++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1 + rnd() * 1.1, 20, 14), cloudMat);
    m.position.set(-34 + c * 9 + k * 1.3, 11 + (c % 3) * 3.4 + rnd() * 0.7, -48); m.scale.y = 0.62; clouds.add(m);
  }
  scene.add(clouds);

  const add = (type, pos) => { const f = makeFruit(kit, type); if (pos) f.position.set(...pos); scene.add(f); return f; };
  const REST = FR * 0.82;
  const apple = add("apple"), orange = add("orange"), orangeOut = add("orange");
  const bubble = makeBubble(kit); scene.add(bubble);

  const basket = new THREE.Group();
  basket.add(makeBasket());
  layoutSlots().forEach((s) => { const f = makeFruit(kit, s.p.x < 0.06 ? "apple" : "orange"); f.position.copy(s.p); f.rotation.set(...s.rot); basket.add(f); });
  scene.add(basket);
  const robot = makeRobot(); scene.add(robot.group);
  const jugA = add("apple"), jugO = add("orange");
  const jar = makeJar(); jar.position.copy(JAR); scene.add(jar);
  const company = makeCompany(); scene.add(company);

  const spots = [[-2.65, 2.2], [-0.95, 3.2], [0.8, 3.2], [2.45, 2.3]];
  const share = [1, 2, 3, 4];
  const pegs = spots.map(([x, z], i) => { const g = makePeg([0x57b8a5, 0xf2c14e, 0xe8836b, 0x8f9df0][i]); g.position.set(x, 0, z); scene.add(g); return g; });
  const pours = [0, 1, 1, 2, 2, 2, 3, 3, 3, 3].map((p, i) => ({ p, at: 34.75 + i * 0.12, f: add(i % 2 ? "orange" : "apple") }));

  // Fee coins: drop into the jar, then get shared out 10/20/30/40.
  const jr = seeded(12);
  const owners = share.flatMap((n, p) => Array.from({ length: n * 2 }, (_, k) => ({ p, k })));
  const order = owners.map((o, i) => ({ ...o, s: (o.k + 0.5) / (share[o.p] * 2) + i * 0.001 })).sort((a, b) => a.s - b.s);
  const coins = order.map((o, i) => {
    const g = makeCoin(kit); scene.add(g);
    const a = i * 2.4, r = i % 4 === 0 ? 0 : 0.27;
    return { ...o, g, at: i === 0 ? 27.75 : 28.75 + i * 0.125, out: 37.5 + i * 0.1, rest: new THREE.Vector3(JAR.x + Math.cos(a) * r, 0.1 + Math.floor(i / 3) * 0.12, JAR.z + Math.sin(a) * r), tilt: [(jr() - 0.5) * 0.5, jr() * 6, (jr() - 0.5) * 0.5] };
  });
  const mouth = new THREE.Vector3(0.1, 3.1, BZ + 0.3);

  function swapStory(t) {
    const roll = smooth(prog(t, 16.05, 0.95));
    apple.visible = t < 21.5; orange.visible = t < 17.2;
    const hop = prog(t, 20.75, 0.72), home = new THREE.Vector3(-1.0, REST, 2.5);
    const bob = Math.abs(Math.sin(prog(t, 13.36, 0.5) * Math.PI)) * 0.35;
    apple.position.copy(hop > 0 ? arc(home, new THREE.Vector3(-0.35, 3.1, BZ + 0.2), hop, 2.0) : home); apple.position.y += bob;
    apple.rotation.set(0, 0.4, -hop * 5);
    orange.position.set(1.0 + roll * 7, REST + Math.abs(Math.sin(prog(t, 14.8, 0.5) * Math.PI)) * 0.35, 2.5);
    orange.rotation.z = -(roll * 7) / FR;
    const bub = backOut(prog(t, 17.3, 0.4)) * (1 - smooth(prog(t, 19.75, 0.25)));
    bubble.visible = bub > 0.001; bubble.scale.setScalar(Math.max(0.001, bub));
    bubble.position.set(0.15, 2.55 + Math.sin(t * 2.2) * 0.05, 2.5); bubble.quaternion.copy(camera.quaternion);

    const drop = prog(t, 19.85, 0.5);
    basket.visible = drop > 0;
    const squash = t > 20.35 ? Math.exp(-(t - 20.35) * 7) * Math.sin((t - 20.35) * 22) * 0.09 : 0;
    basket.position.set(0, (1 - drop * drop) * 12, BZ); basket.scale.set(1 + squash, 1 - squash, 1 + squash);
    const o = prog(t, 22.35, 0.75), gone = smooth(prog(t, 23.6, 0.5));
    orangeOut.visible = o > 0 && gone < 1;
    orangeOut.position.copy(arc(new THREE.Vector3(0.5, 2.9, BZ + 0.3), new THREE.Vector3(1.35, REST, 2.9), o, 1.7)); orangeOut.position.x += gone * 6;
    orangeOut.rotation.z = -o * 5 - (gone * 6) / FR;
  }
  function robotStory(t) {
    const up = backOut(prog(t, 23.75, 0.5)) * (1 - smooth(prog(t, 31.5, 0.4)));
    robot.group.visible = up > 0.001;
    robot.group.scale.setScalar(Math.max(0.001, up));
    robot.group.position.set(0.1, 3.3 + Math.sin(t * 3) * 0.03, BZ + 0.1);
    const work = smooth(prog(t, 25.8, 0.35)) * (1 - smooth(prog(t, 27.6, 0.4)));
    robot.pose(0.25 + work * (1.5 + 0.35 * Math.sin(t * 9)), 0.25 + work * (1.5 - 0.35 * Math.sin(t * 9)), Math.sin(t * 2.4) * 0.12, t);
    const a = prog(t, 25.95, 0.6), o = prog(t, 26.5, 0.7);
    jugA.visible = a > 0 && a < 1; jugO.visible = o > 0 && o < 1;
    jugA.position.copy(arc(new THREE.Vector3(-4.5, 3.6, 1.5), new THREE.Vector3(-0.9, 3.0, 0.3), a, 1.7)); jugA.rotation.z = -a * 5;
    jugO.position.copy(arc(new THREE.Vector3(1.0, 3.0, 0.3), new THREE.Vector3(5, 3.2, 1.8), o, 1.8)); jugO.rotation.z = -o * 5;
  }
  function feeStory(t) {
    const j = backOut(prog(t, 27.35, 0.4));
    jar.visible = j > 0.001; jar.scale.setScalar(Math.max(0.001, j));
    for (const c of coins) {
      const x = prog(t, c.at, 0.8), y = prog(t, c.out, 0.7);
      c.g.visible = x > 0;
      if (y <= 0) {
        const above = new THREE.Vector3(c.rest.x, 2.5, c.rest.z), k = clamp(x / 0.72), f = clamp((x - 0.72) / 0.28);
        c.g.position.copy(k < 1 ? arc(mouth, above, k, 1.3) : above.lerp(c.rest, f * f));
        c.g.rotation.set(c.tilt[0] + (1 - x) * 10, c.tilt[1], c.tilt[2] + (1 - x) * 6);
      } else {
        const [px, pz] = spots[c.p];
        const end = new THREE.Vector3(px, 0.04 + c.k * 0.085, pz + 0.85);
        c.g.position.copy(arc(new THREE.Vector3(c.rest.x, 2.2, c.rest.z), end, y, 1.8));
        c.g.rotation.set((1 - y) * 9, 0, (1 - y) * 6);
      }
    }
  }
  function providerStory(t) {
    const inn = prog(t, 32.2, 0.45), out = smooth(prog(t, 33.9, 0.4));
    const fall = 1 - inn * inn;
    company.visible = inn > 0 && out < 1;
    company.position.set(-0.3 - out * 9, fall * 14, -3.6); company.rotation.z = out * 0.5;
    pegs.forEach((g, i) => {
      const x = backOut(prog(t, 34.2 + i * 0.12, 0.45));
      g.visible = x > 0.001; g.scale.setScalar(Math.max(0.001, x));
      g.position.y = 0.1 * coins.filter((c) => c.p === i).reduce((h, c) => h + Math.sin(Math.PI * prog(t, c.out + 0.66, 0.2)), 0);
    });
    for (const { p, at, f } of pours) {
      const x = prog(t, at, 0.65), [px, pz] = spots[p];
      f.visible = x > 0 && x < 1;
      f.position.copy(arc(new THREE.Vector3(px, 1.7, pz), new THREE.Vector3(px * 0.22, 2.6, BZ + 0.4), x, 2.2));
      f.scale.setScalar(Math.max(0.001, Math.min(1, x * 5))); f.rotation.set(x * 4, x * 2, 0);
    }
  }

  const pins = {
    apple: () => new THREE.Vector3(-1.0, 1.0, 2.5), orange: () => new THREE.Vector3(1.0, 1.0, 2.5),
    pool: () => new THREE.Vector3(0, 3.5, BZ), robot: () => new THREE.Vector3(0.1, 4.75, BZ), jar: () => new THREE.Vector3(JAR.x, 2.0, JAR.z),
    peg0: () => new THREE.Vector3(spots[0][0], 1.65, spots[0][1]), peg1: () => new THREE.Vector3(spots[1][0], 1.65, spots[1][1]),
    peg2: () => new THREE.Vector3(spots[2][0], 1.65, spots[2][1]), peg3: () => new THREE.Vector3(spots[3][0], 1.65, spots[3][1]),
  };
  return {
    scene, camera, pins,
    update(t) {
      CAM(camera, t);
      const cx = PHONE.x * (1 - smooth(prog(t, 12.35, 1.1)));
      sun.position.set(cx - 7, 14, 10); sun.target.position.set(cx, 0, 0); sun.target.updateMatrixWorld();
      swapStory(t); robotStory(t); feeStory(t); providerStory(t);
      clouds.position.x = t * 0.12;
    },
  };
}
