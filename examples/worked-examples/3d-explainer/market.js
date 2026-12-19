// Night market: the opening (shots 1-3) and the callback (shot 13).
import * as THREE from "three";
import { prog, smooth, backOut, arc, makeStall, makeBokeh, makeBasket, makeFruit, makePeg, makeCoin, layoutSlots, cameraPath, flyInOut } from "./lib.js";

const NAVY = 0x07132e;
const T = { pegs: 3.84, pour: 4.1, coins: 5.95, shot3: 7.36, spike: 8.96, drain: 9.5 };

const OPEN_CAM = cameraPath([
  [0.0, [5.2, 7.4, 29], [0, 3.1, 0], "out"],
  [2.0, [-1.9, 4.9, 18.0], [0, 1.25, 0]],
  [3.75, [0.5, 4.6, 16.2], [0, 1.2, 0]],
  [5.1, [2.2, 6.6, 20.5], [0, 0.85, 0.8]],
  [7.25, [3.0, 6.2, 19.8], [0, 0.85, 0.8]],
  [8.85, [-1.5, 5.2, 11.2], [-0.4, 2.6, 0.6]],
  [9.75, [-1.7, 5.4, 10.9], [-0.35, 2.6, 0.6]],
  [11.5, [0.6, 6.6, 18.6], [0, 1.3, 0]],
  [14.0, [0.2, 6.5, 18.2], [0, 1.3, 0]],
]);
const CLOSE_CAM = cameraPath([
  [66.1, [-5.2, 7.6, 29], [0, 2.8, 0], "out"],
  [68.6, [1.9, 5.4, 19.6], [0, 1.1, 0.6]],
  [71.2, [-0.6, 5.9, 20.4], [0, 1.1, 0.8]],
  [75.2, [-0.9, 6.0, 20.6], [0, 1.1, 0.8]],
]);

export function buildMarket(kit, env) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(NAVY);
  scene.fog = new THREE.Fog(NAVY, 26, 52);
  scene.environment = env;
  scene.environmentIntensity = 0.32;
  const camera = new THREE.PerspectiveCamera(35, 1080 / 1920, 0.1, 90);

  const key = new THREE.SpotLight(0xffd9a8, 900, 40, 0.62, 0.6, 2);
  key.position.set(-4.5, 12.5, 9); key.target.position.set(0, 1, 0);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 5; key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02;
  const rim = new THREE.DirectionalLight(0x4f8dff, 1.7); rim.position.set(6, 6, -8);
  const alarm = new THREE.PointLight(0xff4a12, 0, 22, 1.6); alarm.position.set(-2.4, 5.2, 6.5);
  scene.add(key, key.target, rim, new THREE.HemisphereLight(0x9fc0ff, 0x3a2414, 0.55), alarm);

  const stall = makeStall(), bokeh = makeBokeh();
  scene.add(stall.group, bokeh, makeBasket());

  const add = (type, s) => {
    const f = makeFruit(kit, type);
    if (s) { f.position.copy(s.p); f.rotation.set(...s.rot); }
    scene.add(f);
    return f;
  };
  const slots = layoutSlots();
  const apples = slots.filter((s) => s.p.x < 0.06);
  const hero = apples.reduce((b, s) => (s.p.y * 1.3 + s.p.z > b.p.y * 1.3 + b.p.z ? s : b));
  slots.filter((s) => s.p.x >= 0.06).forEach((s) => add("orange", s));
  const items = apples.filter((s) => s !== hero).map((s) => ({ s, f: add("apple", s) }));
  const heroRed = add("apple", { p: hero.p, rot: [0.3, 0.4, 0.05] }), heroGold = makeFruit(kit, "gold");
  heroGold.rotation.copy(heroRed.rotation); scene.add(heroGold);
  // Price x4 in a 50/50 pool halves the apples: every second one leaves (top first), an orange takes its place.
  const leaving = [...items].sort((a, b) => b.s.p.y - a.s.p.y || a.s.p.z - b.s.p.z).filter((_, i) => i % 2 === 0)
    .map((a, i, all) => ({ ...a, at: T.drain + (i / all.length) * 1.35, side: i % 2 ? 1 : -1, sub: add("orange", a.s) }));

  const swapTimes = [0.15, 0.8, 1.45, 2.1, 2.75, 66.7, 67.35, 68.0, 68.65, 69.3, 69.95, 70.6, 71.25];
  const swaps = swapTimes.map((at) => ({ at, a: add("apple"), o: add("orange") }));

  const pegSpots = [[-2.35, 2.15], [-0.85, 3.05], [0.85, 3.05], [2.35, 2.15]];
  const pegs = pegSpots.map(([x, z], i) => {
    const g = makePeg([0x57b8a5, 0xf2c14e, 0xe8836b, 0x8f9df0][i]);
    g.position.set(x, 0, z); scene.add(g);
    return g;
  });
  const pours = [0, 1, 2, 3, 0, 1, 2, 3].map((p, i) => ({ p, at: T.pour + i * 0.17, f: add(i % 2 ? "orange" : "apple") }));
  const coins = Array.from({ length: 16 }, (_, i) => {
    const g = makeCoin(kit); scene.add(g);
    return { p: i % 4, n: Math.floor(i / 4), k: i * 0.062, k2: i * 0.11, g };
  });
  const warm = new THREE.Color(0xffd9a8), danger = new THREE.Color(0xff6a2a), dusk = new THREE.Color(0x2a0d0a);
  const inA = new THREE.Vector3(-0.7, 2.75, 0.3), outO = new THREE.Vector3(0.8, 2.75, 0.3);

  function people(t, closing) {
    const leave = closing ? 1 : 1 - smooth(prog(t, T.shot3 + 0.15, 0.5));
    const coinsFrom = closing ? 69.5 : T.coins;
    pegs.forEach((g, i) => {
      const x = closing ? backOut(prog(t, 68.75 + i * 0.1, 0.45)) : backOut(prog(t, T.pegs + i * 0.07, 0.45)) * leave;
      g.visible = x > 0.001;
      g.scale.setScalar(Math.max(0.001, x));
      const hop = coins.filter((c) => c.p === i).reduce((h, c) => h + Math.sin(Math.PI * prog(t, coinsFrom + (closing ? c.k2 : c.k) + 0.6, 0.22)), 0);
      g.position.y = 0.1 * hop;
    });
    for (const { p, at, f } of pours) {
      const x = prog(t, at, 0.7);
      f.visible = x > 0 && x < 1;
      const [px, pz] = pegSpots[p];
      f.position.copy(arc(new THREE.Vector3(px, 1.7, pz), new THREE.Vector3(px * 0.22, 2.6, 0.5), x, 2.3));
      f.scale.setScalar(Math.max(0.001, Math.min(1, x * 5)));
      f.rotation.set(x * 4, x * 2, 0);
    }
    for (const { p, n, k, k2, g } of coins) {
      const x = prog(t, coinsFrom + (closing ? k2 : k), 0.62);
      const [px, pz] = pegSpots[p];
      g.visible = x > 0 && leave > 0.001;
      g.position.copy(arc(new THREE.Vector3(px * 0.15, 2.9, 0.7), new THREE.Vector3(px + (px < 0 ? -0.1 : 0.1), 0.04 + n * 0.075, pz + 0.78), x, 2.2));
      g.rotation.set((1 - x) * 11, 0, (1 - x) * 7);
      g.scale.setScalar(Math.max(0.001, leave));
    }
  }
  function spike(t, closing) {
    const hot = closing ? 0 : smooth(prog(t, T.spike, 0.5));
    const flash = closing ? 0 : Math.exp(-(((t - (T.spike + 0.25)) / 0.16) ** 2));
    alarm.intensity = hot * 16 + flash * 22;
    key.color.copy(warm).lerp(danger, hot * 0.45);
    key.intensity = 900 - hot * 380;
    scene.background.setHex(NAVY).lerp(dusk, hot * 0.75);
    scene.fog.color.copy(scene.background);
    heroRed.visible = hot < 0.5; heroGold.visible = !heroRed.visible;
    for (const h of [heroRed, heroGold]) {
      h.position.set(hero.p.x, hero.p.y + 0.3 * hot + 0.04 * Math.sin(t * 3) * hot, hero.p.z);
      h.scale.setScalar(1 + 0.18 * hot + 0.2 * flash);
      h.rotation.y = 0.4 + hot * (t - T.spike) * 0.9;
    }
    stall.bulbMat.color.setRGB(3.4, 2.1 - hot * 0.9, 0.9 - hot * 0.65).multiplyScalar(0.94 + 0.06 * Math.sin(t * 5.3));
    for (const { s, f, at, side, sub } of leaving) {
      const x = closing ? 0 : prog(t, at, 0.5), e = x * x;
      f.visible = x < 1;
      f.position.set(s.p.x + side * e * 5, s.p.y + e * 9, s.p.z + e * 2.5);
      f.rotation.set(s.rot[0] + x * 4, s.rot[1], s.rot[2] + x * 3);
      const y = closing ? 0 : prog(t, at + 0.22, 0.42), fall = 1 - y * y;
      sub.visible = y > 0;
      sub.position.set(s.p.x + fall * 0.9, s.p.y + fall * 5.5, s.p.z + fall * 0.6);
    }
  }

  return {
    scene, camera, pins: {},
    update(t) {
      const closing = t > 40;
      (closing ? CLOSE_CAM : OPEN_CAM)(camera, t);
      for (const { at, a, o } of swaps) flyInOut(t, at, a, o, inA, outO);
      people(t, closing);
      spike(t, closing);
      bokeh.children.forEach((s) => { s.material.opacity = s.userData.o * (0.8 + 0.2 * Math.sin(t * 1.4 + s.userData.p)); });
    },
  };
}
