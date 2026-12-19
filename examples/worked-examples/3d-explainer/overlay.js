// Labels pinned to 3D objects, stat chips, white flashes and the end card. Pure functions of time.
import { counts, money } from "./studio.js";

const BLUE = "#2e87ff", YELLOW = "#ffd019", ORANGE = "#f04a12";
const clamp = (x) => Math.min(1, Math.max(0, x));
const fade = (t, a, b, d = 0.18) => clamp((t - a) / d) * clamp((b - t) / d);
const usd = (n) => "$" + Math.round(n);

// world, pin name, from, to, text, bar colour, line length in px, options
const PINS = [
  ["day", "apple", 13.36, 16.0, "APPLE = ETH", ORANGE, 130],
  ["day", "orange", 14.8, 16.0, "ORANGE = USDT", BLUE, 130],
  ["day", "pool", 21.3, 23.5, "LIQUIDITY POOL", BLUE, 90],
  ["day", "robot", 24.7, 27.2, "SMART CONTRACT", BLUE, 90],
  ["day", "pool", 36.75, 38.2, "LIQUIDITY PROVIDERS", BLUE, 60],
  ["day", "peg0", 38.35, 40.3, "10%", YELLOW, 50, { big: true }],
  ["day", "peg1", 38.5, 40.3, "20%", YELLOW, 50, { big: true }],
  ["day", "peg2", 38.65, 40.3, "30%", YELLOW, 50, { big: true }],
  ["day", "peg3", 38.8, 40.3, "40%", YELLOW, 50, { big: true }],
  ["studio", "apples", 42.8, 54.7, (t) => `${counts(t).apples} APPLES`, ORANGE, 60, { big: true }],
  ["studio", "oranges", 43.9, 54.7, (t) => `${counts(t).oranges} ORANGES`, BLUE, 60, { big: true }],
  ["studio", "pool", 55.3, 59.4, (t) => `IN THE POOL ${usd(money(t).pool)}`, BLUE, 60, { big: true }],
  ["studio", "pool", 62.3, 66.1, "IN THE POOL", BLUE, 0, { big: true }],
  ["studio", "home", 57.5, 66.1, (t) => `KEPT AT HOME ${usd(money(t).home)}`, YELLOW, 60, { big: true }],
];
// from, to, html, background, text colour
const CHIPS = [
  [29.15, 31.4, (t) => `<small>FEE</small>≈ ${(0.3 * clamp((t - 29.3) / 0.8)).toFixed(1)}%`, YELLOW, "#14110a"],
  [44.4, 46.05, () => "<small>EACH FRUIT</small>$1", BLUE, "#fff"],
  [46.15, 51.9, (t) => `<small>APPLE PRICE</small>$${(1 + 3 * clamp((t - 46.6) / 0.6)).toFixed(0)}`, ORANGE, "#fff"],
  [52.1, 54.7, () => "<small>YOUR SHARE NOW</small>", BLUE, "#fff"],
  [55.5, 59.4, () => "<small>BEFORE FEES</small>", YELLOW, "#14110a"],
  [59.7, 60.45, () => "<small>THE GAP</small>$100", YELLOW, "#14110a"],
  [60.5, 62.05, () => "<small>IMPERMANENT LOSS</small>", ORANGE, "#fff"],
  [62.2, 63.6, () => "<small>PRICE COMES BACK</small>", BLUE, "#fff"],
  [64.4, 65.35, () => "<small>+ SOME FEES</small>", BLUE, "#fff"],
  [65.45, 66.1, () => "<small>STILL SHORT</small>", ORANGE, "#fff"],
];
const FLASHES = [[40.45, 0.3], [66.2, 0.3]];

function el(parent, cls, html = "") {
  const d = document.createElement("div");
  d.className = cls; d.innerHTML = html; parent.appendChild(d);
  return d;
}
export function buildOverlay(root) {
  const pins = PINS.map((p) => {
    const g = el(root, "pin" + (p[7]?.big ? " big" : ""));
    const label = el(g, "pl"), stem = el(g, "ps"), dot = el(g, "pd");
    label.style.borderLeftColor = p[5]; stem.style.background = p[5]; dot.style.borderColor = p[5];
    stem.style.height = p[6] + "px";
    return { p, g, label, stem, dot };
  });
  const chips = CHIPS.map((c) => {
    const w = el(root, "chipw"), b = el(w, "chip2");
    b.style.background = c[3]; b.style.color = c[4];
    return { c, w, b };
  });
  const white = el(root, "white"), shade = document.getElementById("shade");

  return function update(t, worldName, world) {
    for (const { p, g, label } of pins) {
      const a = p[0] === worldName ? fade(t, p[2], p[3]) : 0;
      g.style.opacity = a;
      if (a <= 0) continue;
      label.textContent = typeof p[4] === "function" ? p[4](t) : p[4];
      const v = world.pins[p[1]](t).project(world.camera);
      const x = (v.x * 0.5 + 0.5) * 1080, y = (0.5 - v.y * 0.5) * 1920;
      g.style.transform = `translate(${x.toFixed(2)}px, ${(y - p[6] * clamp((t - p[2]) / 0.25)).toFixed(2)}px)`;
      const w = label.offsetWidth, left = Math.min(1080 - 50 - x - w, Math.max(50 - x, -w / 2));
      label.style.left = left.toFixed(1) + "px";
    }
    for (const { c, w, b } of chips) {
      const a = fade(t, c[0], c[1], 0.15);
      w.style.opacity = a;
      if (a <= 0) continue;
      b.innerHTML = c[2](t);
      const k = clamp((t - c[0]) / 0.26), s = 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2;
      b.style.transform = `scale(${Math.max(0.6, s).toFixed(4)})`;
    }
    // The top shading belongs to the night scenes; it eases off as the phone pulls back.
    shade.style.opacity = worldName === "market" ? 1 : worldName === "day" ? 1 - 0.85 * clamp((t - 11.2) / 1.0) : 0.15;
    white.style.opacity = FLASHES.reduce((m, [at, d]) => Math.max(m, clamp(1.35 * (1 - Math.abs(t - at) / d))), 0);
  };
}
