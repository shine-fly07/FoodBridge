import React, { forwardRef, useImperativeHandle, useMemo, useRef } from "react";
import {
  HERO_COLOR_KEYFRAMES,
  computeHeroGeometry,
  createSeededStars,
  interpolateHeroColors,
} from "./heroSceneMath";

const WINDOWS = [
  [708, 306], [722, 306], [736, 306],
  [708, 324], [722, 324], [736, 324],
  [708, 342], [722, 342], [736, 342],
  [756, 280], [772, 280],
  [756, 298], [772, 298],
  [756, 316], [772, 316],
  [756, 334], [772, 334],
  [668, 332], [684, 332],
  [668, 350], [684, 350],
];

const LANTERNS = [
  { cx: 330, cy: 430, delay: "0s" },
  { cx: 470, cy: 455, delay: "-1s" },
  { cx: 285, cy: 472, delay: "-2s" },
  { cx: 520, cy: 422, delay: "-3s" },
];

const SUN_REFLECTIONS = Array.from({ length: 9 }, (_, i) => {
  const w = 90 - 8 * i;
  return {
    x: 400 - w / 2,
    y: 348 + i * 14,
    w,
  };
});

export const HeroScene = forwardRef(function HeroScene({ initialP = 0 }, ref) {
  const stars = useMemo(() => createSeededStars(42, 42026), []);
  const initColors = useMemo(() => interpolateHeroColors(initialP), [initialP]);
  const initGeo = useMemo(() => computeHeroGeometry(initialP), [initialP]);

  const skyStop0Ref = useRef(null);
  const skyStop1Ref = useRef(null);
  const skyStop2Ref = useRef(null);
  const starsGroupRef = useRef(null);
  const moonGroupRef = useRef(null);
  const sunGroupRef = useRef(null);
  const sunGlowRef = useRef(null);
  const sunCoreRef = useRef(null);
  const cloudsWrapperRef = useRef(null);
  const cloudGroup0Ref = useRef(null);
  const cloudGroup1Ref = useRef(null);
  const farHillsRef = useRef(null);
  const bridgeRef = useRef(null);
  const riverStop0Ref = useRef(null);
  const riverStop1Ref = useRef(null);
  const reflectionGroupRef = useRef(null);
  const bankGlowRef = useRef(null);
  const buildingsGroupRef = useRef(null);
  const windowsGroupRef = useRef(null);
  const nearHillsRef = useRef(null);
  const treesGroupRef = useRef(null);
  const lanternsGroupRef = useRef(null);

  useImperativeHandle(ref, () => ({
    applyProgress(p) {
      const c = interpolateHeroColors(p);
      const g = computeHeroGeometry(p);

      skyStop0Ref.current?.setAttribute("stop-color", c.skyTop);
      skyStop1Ref.current?.setAttribute("stop-color", c.skyMid);
      skyStop2Ref.current?.setAttribute("stop-color", c.skyHorizon);

      starsGroupRef.current?.setAttribute("opacity", String(g.starsOpacity));

      if (moonGroupRef.current) {
        moonGroupRef.current.setAttribute("transform", `translate(0, ${g.moonY.toFixed(2)})`);
        moonGroupRef.current.setAttribute("opacity", String(g.moonOpacity));
      }

      if (sunGroupRef.current) {
        sunGroupRef.current.setAttribute(
          "transform",
          `translate(400, ${g.sunY.toFixed(2)}) scale(${g.sunScale.toFixed(3)})`
        );
      }
      sunGlowRef.current?.setAttribute("opacity", String(g.sunGlowOpacity));
      sunCoreRef.current?.setAttribute("fill", c.sun);

      if (cloudsWrapperRef.current) {
        cloudsWrapperRef.current.setAttribute("opacity", String(g.cloudOpacity));
        cloudsWrapperRef.current.setAttribute("fill", c.clouds);
      }
      cloudGroup0Ref.current?.setAttribute("transform", `translate(${g.cloudDrift0.toFixed(2)}, 0)`);
      cloudGroup1Ref.current?.setAttribute("transform", `translate(${g.cloudDrift1.toFixed(2)}, 0)`);

      farHillsRef.current?.setAttribute("fill", c.farHills);
      bridgeRef.current?.setAttribute("fill", c.bridge);

      riverStop0Ref.current?.setAttribute("stop-color", c.riverTop);
      riverStop1Ref.current?.setAttribute("stop-color", c.riverBottom);

      if (reflectionGroupRef.current) {
        reflectionGroupRef.current.setAttribute("opacity", String(g.reflectionOpacity));
        reflectionGroupRef.current.setAttribute("fill", c.sun);
      }

      bankGlowRef.current?.setAttribute("opacity", String(g.bankGlowOpacity));
      buildingsGroupRef.current?.setAttribute("fill", c.buildings);
      windowsGroupRef.current?.setAttribute("fill", c.windows);
      nearHillsRef.current?.setAttribute("fill", c.nearHills);
      treesGroupRef.current?.setAttribute("fill", c.trees);
      lanternsGroupRef.current?.setAttribute("opacity", String(g.lanternsOpacity));
    },
  }));

  return (
    <svg
      viewBox="0 0 800 500"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className="w-full h-full block select-none"
    >
      <defs>
        <linearGradient id="fbHero-sky" x1="0" y1="0" x2="0" y2="1">
          <stop ref={skyStop0Ref} offset="0" stopColor={initColors.skyTop || HERO_COLOR_KEYFRAMES.skyTop[0]} />
          <stop ref={skyStop1Ref} offset="0.55" stopColor={initColors.skyMid || HERO_COLOR_KEYFRAMES.skyMid[0]} />
          <stop ref={skyStop2Ref} offset="1" stopColor={initColors.skyHorizon || HERO_COLOR_KEYFRAMES.skyHorizon[0]} />
        </linearGradient>

        <radialGradient id="fbHero-sunGlow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffd9a0" stopOpacity="1" />
          <stop offset="1" stopColor="#ffd9a0" stopOpacity="0" />
        </radialGradient>

        <mask id="fbHero-moonMask">
          <rect x="120" y="-30" width="60" height="60" fill="#ffffff" />
          <circle cx="158" cy="-4" r="15" fill="#000000" />
        </mask>

        <linearGradient id="fbHero-river" x1="0" y1="0" x2="0" y2="1">
          <stop ref={riverStop0Ref} offset="0" stopColor={initColors.riverTop || HERO_COLOR_KEYFRAMES.riverTop[0]} />
          <stop ref={riverStop1Ref} offset="1" stopColor={initColors.riverBottom || HERO_COLOR_KEYFRAMES.riverBottom[0]} />
        </linearGradient>

        <radialGradient id="fbHero-bankGlow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffcf70" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffcf70" stopOpacity="0" />
        </radialGradient>

        <radialGradient id="fbHero-lanternGlow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffd27a" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffd27a" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* 1. Sky */}
      <rect x="0" y="0" width="800" height="500" fill="url(#fbHero-sky)" />

      {/* 2. Stars */}
      <g ref={starsGroupRef} opacity={initGeo.starsOpacity} fill="#f6e9ef">
        {stars.map((s, idx) => (
          <circle key={idx} cx={s.cx} cy={s.cy} r={s.r} />
        ))}
      </g>

      {/* 3. Moon */}
      <g ref={moonGroupRef} transform={`translate(0, ${initGeo.moonY})`} opacity={initGeo.moonOpacity}>
        <circle cx="150" cy="0" r="40" fill="#f6e9ef" fillOpacity="0.35" />
        <circle cx="150" cy="0" r="18" fill="#f6e9ef" mask="url(#fbHero-moonMask)" />
      </g>

      {/* 4. Sun */}
      <g ref={sunGroupRef} transform={`translate(400, ${initGeo.sunY}) scale(${initGeo.sunScale})`}>
        <circle ref={sunGlowRef} cx="0" cy="0" r="95" fill="url(#fbHero-sunGlow)" opacity={initGeo.sunGlowOpacity} />
        <circle ref={sunCoreRef} cx="0" cy="0" r="30" fill={initColors.sun} />
      </g>

      {/* 5. Clouds */}
      <g ref={cloudsWrapperRef} opacity={initGeo.cloudOpacity} fill={initColors.clouds}>
        <g ref={cloudGroup0Ref} transform={`translate(${initGeo.cloudDrift0}, 0)`}>
          <ellipse cx="130" cy="92" rx="52" ry="9" />
          <ellipse cx="165" cy="106" rx="38" ry="7" />
        </g>
        <g ref={cloudGroup1Ref} transform={`translate(${initGeo.cloudDrift1}, 0)`}>
          <ellipse cx="650" cy="70" rx="60" ry="9" />
          <ellipse cx="610" cy="86" rx="40" ry="7" />
        </g>
      </g>

      {/* 6. Far hills */}
      <g ref={farHillsRef} fill={initColors.farHills}>
        <path d="M0 330Q90 285 200 318Q250 332 290 340L0 340Z" />
        <path d="M800 322Q720 296 640 320Q590 335 540 340L800 340Z" />
      </g>

      {/* 7. Arched stone bridge */}
      <path
        ref={bridgeRef}
        d="M250 312H560V340H490A85 20 0 0 0 320 340H250Z"
        fill={initColors.bridge}
      />

      {/* 8. River */}
      <rect x="0" y="340" width="800" height="160" fill="url(#fbHero-river)" />

      {/* 9. Sun reflection */}
      <g ref={reflectionGroupRef} opacity={initGeo.reflectionOpacity} fill={initColors.sun}>
        {SUN_REFLECTIONS.map((r, i) => (
          <rect key={i} x={r.x} y={r.y} width={r.w} height="2.5" rx="1.2" />
        ))}
      </g>

      {/* 10. Right bank glow and buildings */}
      <circle ref={bankGlowRef} cx="735" cy="320" r="95" fill="url(#fbHero-bankGlow)" opacity={initGeo.bankGlowOpacity} />
      <g ref={buildingsGroupRef} fill={initColors.buildings}>
        <rect x="700" y="296" width="52" height="84" />
        <rect x="748" y="270" width="46" height="110" />
        <rect x="660" y="322" width="44" height="60" />
      </g>

      {/* 11. Windows */}
      <g ref={windowsGroupRef} fill={initColors.windows}>
        {WINDOWS.map(([wx, wy], i) => (
          <rect key={i} x={wx} y={wy} width="7" height="9" rx="1" />
        ))}
      </g>

      {/* 12. Near hills */}
      <g ref={nearHillsRef} fill={initColors.nearHills}>
        <path d="M0 380Q0 330 70 335Q180 345 250 395Q300 430 330 500L0 500Z" />
        <path d="M800 360Q740 345 690 372Q620 405 580 450Q560 480 560 500L800 500Z" />
      </g>

      {/* 13. Cypress trees */}
      <g ref={treesGroupRef} fill={initColors.trees}>
        <ellipse cx="62" cy="312" rx="6" ry="24" />
        <ellipse cx="88" cy="320" rx="5" ry="18" />
        <ellipse cx="190" cy="334" rx="5" ry="14" />
      </g>

      {/* 14. River lanterns */}
      <g ref={lanternsGroupRef} opacity={initGeo.lanternsOpacity}>
        {LANTERNS.map((l, idx) => (
          <g key={idx} className="fb-hero-lantern" style={{ animationDelay: l.delay }}>
            <circle cx={l.cx} cy={l.cy} r="16" fill="url(#fbHero-lanternGlow)" />
            <circle cx={l.cx} cy={l.cy} r="4.5" fill="#ffd27a" />
          </g>
        ))}
      </g>
    </svg>
  );
});
