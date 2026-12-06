/**
 * Pure scroll-progress, keyframe color interpolation, and SVG geometry helpers
 * for the landing page sunrise-to-night HeroScene.
 */

export const HERO_KEYFRAME_STOPS = [0, 0.35, 0.68, 1];

// Note: dusk (0.68) skyTop, skyMid, and clouds are slightly deepened from raw values
// so WCAG AA contrast (>= 4.5:1) holds for all hero text at the p = 0.5 flip.
export const HERO_COLOR_KEYFRAMES = {
  skyTop: ["#f7d9bd", "#d98a9a", "#2c0f26", "#120812"],
  skyMid: ["#f5b98d", "#ea8f72", "#260b1d", "#1e0f22"],
  skyHorizon: ["#f0905f", "#f4b062", "#d06a60", "#3a1b2c"],
  riverTop: ["#e9a07a", "#d9807a", "#7a3a62", "#241633"],
  riverBottom: ["#8f86ad", "#7a5a86", "#2d1a4a", "#120a1e"],
  farHills: ["#c68f7e", "#9b5a6b", "#3d1a35", "#1b0d1a"],
  nearHills: ["#7d5a45", "#5a3446", "#26122a", "#0f0710"],
  bridge: ["#8e6b62", "#6d3f55", "#2f1530", "#130a16"],
  clouds: ["#fbe0cc", "#f2a58f", "#22091b", "#2b1730"],
  buildings: ["#f6e6d8", "#e9b9a6", "#7a4a6b", "#2c1d3d"],
  windows: ["#d8b49a", "#d79b88", "#e8b868", "#ffd27a"],
  sun: ["#fff1c4", "#ffd27a", "#ff8f5a", "#ff8f5a"],
  trees: ["#4d4a3a", "#3a2a38", "#1a0f20", "#0a0610"],
};

export const HERO_TEXT_COLORS = {
  day: "#3a1220",
  night: "#f6ebee",
};

export function clamp(val, min = 0, max = 1) {
  return Math.min(max, Math.max(min, val));
}

/**
 * Scroll progress inside a sticky hero wrapper.
 */
export function computeScrollProgress(scrolledInsideWrapper, wrapperHeight, viewportHeight) {
  const travel = wrapperHeight - viewportHeight;
  if (travel <= 0) return 0;
  return clamp(scrolledInsideWrapper / travel, 0, 1);
}

/**
 * Exponential damping step (~12% per frame) stopping when delta < 0.001.
 */
export function dampProgress(current, target, factor = 0.12, epsilon = 0.001) {
  const diff = target - current;
  if (Math.abs(diff) < epsilon) {
    return { next: target, settled: true };
  }
  return { next: current + diff * factor, settled: false };
}

function hexToRgb(hex) {
  const clean = hex.replace("#", "");
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function rgbToHex([r, g, b]) {
  return (
    "#" +
    [r, g, b]
      .map((n) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, "0"))
      .join("")
  );
}

export function lerpRgb(hexA, hexB, t) {
  const ratio = clamp(t, 0, 1);
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  return rgbToHex([
    a[0] + (b[0] - a[0]) * ratio,
    a[1] + (b[1] - a[1]) * ratio,
    a[2] + (b[2] - a[2]) * ratio,
  ]);
}

export function interpolateKeyframe(colors, p) {
  const clamped = clamp(p, 0, 1);
  if (clamped <= HERO_KEYFRAME_STOPS[0]) return colors[0];
  if (clamped >= HERO_KEYFRAME_STOPS[3]) return colors[3];
  for (let i = 0; i < 3; i++) {
    const start = HERO_KEYFRAME_STOPS[i];
    const end = HERO_KEYFRAME_STOPS[i + 1];
    if (clamped <= end) {
      const localT = (clamped - start) / (end - start);
      return lerpRgb(colors[i], colors[i + 1], localT);
    }
  }
  return colors[3];
}

export function interpolateHeroColors(p) {
  const out = {};
  for (const key of Object.keys(HERO_COLOR_KEYFRAMES)) {
    out[key] = interpolateKeyframe(HERO_COLOR_KEYFRAMES[key], p);
  }
  return out;
}

/**
 * Computes deterministic transforms & opacities for all animated HeroScene elements.
 */
export function computeHeroGeometry(rawP) {
  const p = clamp(rawP, 0, 1);
  const sunT = Math.min(p / 0.62, 1);
  const sunY = 250 + 125 * Math.pow(sunT, 1.3);
  const sunScale = 1 + 0.25 * sunT;
  const sunGlowOpacity = 0.9 * (1 - 0.5 * sunT) * clamp(1 - (p - 0.62) / 0.2, 0, 1);

  return {
    p,
    isNight: p >= 0.5,
    starsOpacity: clamp((p - 0.62) / 0.3, 0, 1),
    moonY: 175 - 65 * clamp((p - 0.55) / 0.45, 0, 1),
    moonOpacity: clamp((p - 0.55) / 0.25, 0, 1),
    sunY,
    sunScale,
    sunGlowOpacity,
    cloudOpacity: 0.9 - 0.5 * p,
    cloudDrift0: p * 30,
    cloudDrift1: p * 40,
    reflectionOpacity: clamp((345 - sunY) / 50, 0, 1) * 0.75,
    bankGlowOpacity: clamp((p - 0.6) / 0.3, 0, 1) * 0.9,
    lanternsOpacity: clamp((p - 0.68) / 0.2, 0, 1),
  };
}

/**
 * Seeded PRNG (Mulberry32) generating 42 stars with fixed positions (y < 230).
 */
export function createSeededStars(count = 42, seed = 42026) {
  let state = seed >>> 0;
  const rand = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const stars = [];
  for (let i = 0; i < count; i++) {
    stars.push({
      cx: Number((12 + rand() * 776).toFixed(1)),
      cy: Number((10 + rand() * 214).toFixed(1)),
      r: Number((0.6 + rand() * 1.0).toFixed(2)),
    });
  }
  return stars;
}
