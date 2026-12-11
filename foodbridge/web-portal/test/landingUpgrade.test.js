import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  HERO_KEYFRAME_STOPS,
  HERO_COLOR_KEYFRAMES,
  HERO_TEXT_COLORS,
  clamp,
  computeScrollProgress,
  dampProgress,
  lerpRgb,
  interpolateKeyframe,
  interpolateHeroColors,
  computeHeroGeometry,
  createSeededStars,
} from "../src/components/hero/heroSceneMath.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEB_PORTAL_SRC = path.resolve(__dirname, "../src");
const REPO_ROOT = path.resolve(__dirname, "../../..");

describe("HeroScene scroll math & keyframe interpolation", () => {
  it("clamps values cleanly", () => {
    assert.equal(clamp(-0.4), 0);
    assert.equal(clamp(0.45), 0.45);
    assert.equal(clamp(1.9), 1);
    assert.equal(clamp(15, 10, 20), 15);
    assert.equal(clamp(5, 10, 20), 10);
  });

  it("computes scroll progress within sticky hero wrapper", () => {
    assert.equal(computeScrollProgress(-50, 2200, 1000), 0);
    assert.equal(computeScrollProgress(0, 2200, 1000), 0);
    assert.equal(computeScrollProgress(600, 2200, 1000), 0.5);
    assert.equal(computeScrollProgress(1200, 2200, 1000), 1);
    assert.equal(computeScrollProgress(1800, 2200, 1000), 1);
    assert.equal(computeScrollProgress(100, 800, 1000), 0);
  });

  it("damps progress smoothly and settles within epsilon", () => {
    const step1 = dampProgress(0, 1, 0.12, 0.001);
    assert.equal(step1.settled, false);
    assert.ok(Math.abs(step1.next - 0.12) < 1e-9);

    const step2 = dampProgress(0.9995, 1, 0.12, 0.001);
    assert.equal(step2.settled, true);
    assert.equal(step2.next, 1);

    let p = 0;
    for (let i = 0; i < 80; i += 1) {
      const res = dampProgress(p, 1, 0.12, 0.001);
      p = res.next;
    }
    assert.equal(p, 1);
  });

  it("interpolates RGB colors and hero keyframes across stops", () => {
    assert.equal(HERO_KEYFRAME_STOPS.length, 4);
    assert.equal(lerpRgb("#000000", "#ffffff", 0), "#000000");
    assert.equal(lerpRgb("#000000", "#ffffff", 1), "#ffffff");
    assert.equal(lerpRgb("#000000", "#feffff", 0.5), "#7f8080");

    assert.equal(
      interpolateKeyframe(HERO_COLOR_KEYFRAMES.skyTop, 0).toLowerCase(),
      HERO_COLOR_KEYFRAMES.skyTop[0].toLowerCase()
    );
    assert.equal(
      interpolateKeyframe(HERO_COLOR_KEYFRAMES.skyTop, 1).toLowerCase(),
      HERO_COLOR_KEYFRAMES.skyTop[3].toLowerCase()
    );

    const midSunset = interpolateHeroColors(0.35);
    assert.equal(midSunset.skyTop.toLowerCase(), HERO_COLOR_KEYFRAMES.skyTop[1].toLowerCase());
    assert.equal(computeHeroGeometry(0.35).isNight ? HERO_TEXT_COLORS.night : HERO_TEXT_COLORS.day, HERO_TEXT_COLORS.day);

    const nightColors = interpolateHeroColors(0.8);
    assert.equal(nightColors.skyTop.toLowerCase(), "#220c1f");
    assert.equal(computeHeroGeometry(0.8).isNight ? HERO_TEXT_COLORS.night : HERO_TEXT_COLORS.day, HERO_TEXT_COLORS.night);
  });

  it("drives sun, moon, stars, reflection, clouds, and lanterns monotonically across p = 0..1", () => {
    const golden = computeHeroGeometry(0);
    const sunset = computeHeroGeometry(0.35);
    const dusk = computeHeroGeometry(0.68);
    const night = computeHeroGeometry(1);

    assert.equal(golden.isNight, false);
    assert.equal(sunset.isNight, false);
    assert.equal(dusk.isNight, true);
    assert.equal(night.isNight, true);

    assert.ok(golden.sunY < sunset.sunY);
    assert.ok(sunset.sunY < dusk.sunY);
    assert.ok(dusk.sunY >= 340, `Expected sunY >= 340 at dusk (p=0.68), got ${dusk.sunY}`);
    assert.equal(night.sunY, 382);
    assert.equal(night.sunGlowOpacity, 0);

    assert.equal(golden.starsOpacity, 0);
    assert.equal(sunset.starsOpacity, 0);
    assert.ok(dusk.starsOpacity > 0 && dusk.starsOpacity < 1);
    assert.equal(night.starsOpacity, 1);

    assert.equal(golden.moonOpacity, 0);
    assert.ok(dusk.moonOpacity > 0);
    assert.equal(night.moonOpacity, 1);
    assert.ok(night.moonY < dusk.moonY);

    assert.ok(golden.reflectionOpacity > 0);
    assert.equal(night.reflectionOpacity, 0);
    assert.ok(night.bankGlowOpacity > golden.bankGlowOpacity);
    assert.ok(night.lanternsOpacity > golden.lanternsOpacity);
    assert.notEqual(golden.cloudDrift0, night.cloudDrift0);
  });

  it("generates 42 deterministic seeded stars above horizon (y < 230)", () => {
    const starsA = createSeededStars();
    const starsB = createSeededStars();
    assert.equal(starsA.length, 42);
    assert.deepEqual(starsA, starsB);
    for (const s of starsA) {
      assert.ok(s.cx >= 12 && s.cx <= 788);
      assert.ok(s.cy >= 10 && s.cy < 230);
      assert.ok(s.r >= 0.6 && s.r <= 1.6);
    }
  });
});

describe("Landing upgrade routes, empty-state, and SDG wording contracts", () => {
  it("mounts /recognition and redirects /portal, /portal/:role, and /game in App.jsx", () => {
    const appSource = fs.readFileSync(path.join(WEB_PORTAL_SRC, "App.jsx"), "utf8");
    assert.match(appSource, /path="\/recognition"/);
    assert.match(appSource, /RecognitionView/);
    assert.match(appSource, /path="\/portal"\s+element=\{<Navigate to="\/recognition" replace \/>\}/);
    assert.match(appSource, /path="\/portal\/:role"\s+element=\{<Navigate to="\/recognition" replace \/>\}/);
    assert.match(appSource, /path="\/game"\s+element=\{<Navigate to="\/recognition" replace \/>\}/);
  });

  it("hides empty-count navbar pill and collapses landing live board when empty", () => {
    const navbarSource = fs.readFileSync(path.join(WEB_PORTAL_SRC, "components/Navbar.jsx"), "utf8");
    const landingSource = fs.readFileSync(path.join(WEB_PORTAL_SRC, "views/LandingView.jsx"), "utf8");

    assert.match(navbarSource, /activeListingsCount > 0/);
    assert.doesNotMatch(navbarSource, /Active role/);
    assert.doesNotMatch(navbarSource, /onSelectRole/);
    assert.match(landingSource, /No active surplus listings right now\./);
    assert.match(landingSource, /Post a surplus batch/);
    assert.doesNotMatch(landingSource, /Active role/);
    assert.doesNotMatch(landingSource, /Switch account/);
  });

  it("removes offline mock auth and role switchers across frontend auth and views", () => {
    const files = [
      path.join(WEB_PORTAL_SRC, "services/authSession.js"),
      path.join(WEB_PORTAL_SRC, "services/api.js"),
      path.join(WEB_PORTAL_SRC, "context/AuthContext.jsx"),
      path.join(WEB_PORTAL_SRC, "components/AuthModal.jsx"),
      path.join(WEB_PORTAL_SRC, "views/DonateView.jsx"),
      path.join(WEB_PORTAL_SRC, "views/CourierView.jsx"),
      path.join(WEB_PORTAL_SRC, "views/NgoView.jsx"),
      path.join(WEB_PORTAL_SRC, "views/landing/LightYourLantern.jsx"),
    ];
    for (const filePath of files) {
      const content = fs.readFileSync(filePath, "utf8");
      assert.doesNotMatch(content, /DEMO_OFFLINE_TOKEN|demo-offline-token|SEED_USERS|setActiveRole|Switch account/);
    }
    const authModal = fs.readFileSync(path.join(WEB_PORTAL_SRC, "components/AuthModal.jsx"), "utf8");
    assert.match(authModal, /isDemoBackend && !import\.meta\.env\.PROD|isDemoBackend/);
    assert.match(authModal, /autoComplete="current-password"|isRegisterMode \? "new-password" : "current-password"/);
  });

  it("uses unified 'Zero Hunger | Responsible Consumption' wording with zero UN SDG leftovers", () => {
    const filesToCheck = [
      path.join(WEB_PORTAL_SRC, "views/LandingView.jsx"),
      path.join(WEB_PORTAL_SRC, "components/Footer.jsx"),
      path.join(WEB_PORTAL_SRC, "views/NotFoundView.jsx"),
      path.join(WEB_PORTAL_SRC, "views/ImpactView.jsx"),
      path.join(WEB_PORTAL_SRC, "views/landing/LightYourLantern.jsx"),
      path.join(REPO_ROOT, "README.md"),
      path.join(REPO_ROOT, "foodbridge/README.md"),
    ];

    for (const filePath of filesToCheck) {
      const content = fs.readFileSync(filePath, "utf8");
      assert.match(
        content,
        /Zero Hunger \| Responsible Consumption/,
        `Missing unified SDG label in ${filePath}`
      );
      assert.doesNotMatch(
        content,
        /UN SDG|Sustainable Development Goals|SDG 2|SDG 12/,
        `Legacy SDG wording found in ${filePath}`
      );
    }
  });
});
