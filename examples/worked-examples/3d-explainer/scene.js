// Director: one renderer, three worlds, one clock. Picks the world, renders it, updates the overlay.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { makeFruitKit } from "./lib.js";
import { buildMarket } from "./market.js";
import { buildDay } from "./day.js";
import { buildStudio } from "./studio.js";
import { buildOverlay } from "./overlay.js";

const W = 1080, H = 1920;
const TO_DAY = 11.2, PHONE_GONE = 14.2, TO_STUDIO = 40.45, TO_CLOSE = 66.2; // each swap is hidden: phone screen, white, white
const worldAt = (t) => (t < TO_DAY ? "market" : t < TO_STUDIO ? "day" : t < TO_CLOSE ? "studio" : "market");

export function buildFilm(canvas, overlayRoot) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  const ratio = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
  renderer.setPixelRatio(ratio);
  renderer.setSize(W, H, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  const env = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;

  const half = { type: THREE.HalfFloatType, samples: 4 };
  const phoneScreen = new THREE.WebGLRenderTarget(W * ratio, H * ratio, half);
  const kit = makeFruitKit();
  const worlds = { market: buildMarket(kit, env), day: buildDay(kit, env, phoneScreen.texture), studio: buildStudio(kit, env) };

  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W * ratio, H * ratio, half));
  composer.setPixelRatio(ratio); composer.setSize(W, H);
  const pass = new RenderPass(worlds.market.scene, worlds.market.camera);
  const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.5, 0.65, 1.0);
  composer.addPass(pass); composer.addPass(bloom); composer.addPass(new OutputPass());
  const overlay = buildOverlay(overlayRoot);

  return function renderAt(t) {
    const name = worldAt(t), world = worlds[name];
    if (name === "day" && t < PHONE_GONE) {
      worlds.market.update(t);
      renderer.setRenderTarget(phoneScreen);
      renderer.render(worlds.market.scene, worlds.market.camera);
      renderer.setRenderTarget(null);
    }
    world.update(t);
    pass.scene = world.scene; pass.camera = world.camera;
    bloom.strength = name === "market" ? 0.5 : 0.28;
    composer.render();
    overlay(t, name, world);
  };
}
