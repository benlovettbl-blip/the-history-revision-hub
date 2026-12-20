#!/usr/bin/env node
/**
 * Emits src/engine/step_into_svg_scenes.js with real d3-geo Germany/zone paths
 * and all 5 production Berlin v3.0 animated documentary SVG scenes.
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const geo = JSON.parse(fs.readFileSync(path.join(ROOT, 'temp_backups', 'de_svg_geo50.json'), 'utf8'));

const code = `/**
 * HistoryStep: Step Into v3.0 — Documentary Animated SVG Scene Registry
 *
 * Decouples step-by-step animated explanatory SVGs from \`step_into_engine.js\`.
 * Pure Hub IP (Natural Earth / d3-geo offline geometry), zero external calls,
 * zero school names, zero "Hinge" labels.
 *
 * Registered production Berlin v3.0 Documentary scenes:
 *   1. berlin_russian_doll       (Steps 1–5: Germany → 4 Zones → 160 km Berlin → 4 Sectors)
 *   2. berlin_blockade_airlift   (Steps 1–4: Open routes → Blockade bars → 3 Air Corridors → Stats)
 *   3. berlin_death_strip        (Steps 1–5: Inner Wall → Alarm/Tower → Hedgehogs → Outer Wall → Tunnel 57)
 *   4. berlin_ghost_stations     (Steps 1–4: U-Bahn tunnel → Sealed East Berlin → Guards → West exit)
 *   5. berlin_1989_reunification (Steps 1–3: Divided FRG/GDR → 9 Nov 1989 crack → 3 Oct 1990 Unified)
 */

const SCENE_REGISTRY = new Map();

export function registerSvgScene(sceneId, rendererFn) {
  if (!sceneId || typeof rendererFn !== 'function') return;
  SCENE_REGISTRY.set(String(sceneId), rendererFn);
}

export function hasSvgScene(sceneId) {
  return SCENE_REGISTRY.has(String(sceneId || ''));
}

export function listSvgScenes() {
  return [...SCENE_REGISTRY.keys()];
}

export function renderSvgScene(sceneId, tourData = {}) {
  const fn = SCENE_REGISTRY.get(String(sceneId || ''));
  if (!fn) return null;
  const out = fn(tourData) || {};
  return {
    html: String(out.html || ''),
    credit: String(out.credit || 'HistoryStep Documentary Graphics · Original Vector Diagram'),
    aspect: Number(out.aspect) > 0 ? Number(out.aspect) : 16 / 9,
  };
}

export function applySvgSceneStep(containerEl, step = 1) {
  if (!containerEl) return;
  const current = Number.isFinite(Number(step)) ? Number(step) : 0;
  containerEl.dataset.step = String(current);

  containerEl.querySelectorAll('[data-step-min]').forEach((el) => {
    const min = Number(el.dataset.stepMin);
    const hasMax = el.dataset.stepMax !== undefined && el.dataset.stepMax !== '';
    const max = hasMax ? Number(el.dataset.stepMax) : Infinity;
    const isShown = Number.isFinite(min) && current >= min && current <= max;
    const isPast = Number.isFinite(min) && current > min;
    el.classList.toggle('is-shown', isShown);
    el.classList.toggle('is-past', isPast);
  });

  containerEl.querySelectorAll('[data-step-focus]').forEach((el) => {
    const tokens = String(el.dataset.stepFocus || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    el.classList.toggle('is-focused', tokens.includes(String(current)));
  });
}

// Projected Natural Earth (world-atlas 50m) Germany & 1945–49 Zone Geometry
const GEO_DE_LEFT = ${JSON.stringify(geo.dePath)};
const GEO_IGB_LEFT = ${JSON.stringify(geo.igb)};
const GEO_SOV_LEFT = ${JSON.stringify(geo.sov)};
const GEO_BRI_LEFT = ${JSON.stringify(geo.bri)};
const GEO_US_LEFT = ${JSON.stringify(geo.us)};
const GEO_FR_LEFT = ${JSON.stringify(geo.fr)};
const PTS_LEFT = ${JSON.stringify(geo.pts)};

const GEO_DE_CENTER = ${JSON.stringify(geo.center.dePath)};
const GEO_IGB_CENTER = ${JSON.stringify(geo.center.igb)};
const GEO_SOV_CENTER = ${JSON.stringify(geo.center.sov)};
const GEO_WEST_CENTER = ${JSON.stringify(geo.center.west)};
const PT_BERLIN_CENTER = ${JSON.stringify(geo.center.berlin)};

function svgShell(label, title, subtitle, inner, ariaLabel) {
  return \`
    <svg viewBox="0 0 960 540" role="img" aria-label="\${ariaLabel}">
      <defs>
        <linearGradient id="siDocBg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#0f172a"/>
          <stop offset="100%" stop-color="#070c17"/>
        </linearGradient>
        <clipPath id="siDeLeftClip"><path d="\${GEO_DE_LEFT}"/></clipPath>
        <clipPath id="siDeCenterClip"><path d="\${GEO_DE_CENTER}"/></clipPath>
        <radialGradient id="siGoldGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#f5c85c" stop-opacity="0.62"/>
          <stop offset="100%" stop-color="#f5c85c" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="siSoil" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#3f3328"/>
          <stop offset="100%" stop-color="#1e1812"/>
        </linearGradient>
        <linearGradient id="siLightCone" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#fef08a" stop-opacity="0.42"/>
          <stop offset="100%" stop-color="#fef08a" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <rect width="960" height="540" rx="12" fill="url(#siDocBg)"/>
      <rect x="0.5" y="0.5" width="959" height="539" rx="12" fill="none" stroke="#1e293b"/>
      <text x="42" y="38" fill="#fde68a" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="800" letter-spacing="1.6">\${label}</text>
      <text x="42" y="66" fill="#f8fafc" font-family="Outfit, Inter, sans-serif" font-size="22.5" font-weight="700">\${title}</text>
      <text x="918" y="66" text-anchor="end" fill="#94a3b8" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="600">\${subtitle}</text>
      <line x1="42" y1="84" x2="918" y2="84" stroke="#1e293b" stroke-width="1"/>
      \${inner}
    </svg>
  \`;
}

/* 1. BERLIN RUSSIAN DOLL (1945: Germany -> 4 Zones -> 160 km Berlin -> 4 Sectors) */
registerSvgScene('berlin_russian_doll', () => ({
  aspect: 16 / 9,
  credit: 'HistoryStep Documentary Graphics · Natural Earth / d3-geo Vector Diagram',
  html: svgShell(
    'EXPLAINER DIAGRAM · JULY 1945',
    'The "Russian Doll" Division: Germany &amp; Berlin',
    '4 Occupation Zones → 4 City Sectors',
    \`
      <!-- Step 1: Neutral Defeated Germany -->
      <g data-step-min="1">
        <text x="228" y="114" text-anchor="middle" fill="#94a3b8" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800" letter-spacing="1.4">GERMANY · 1945</text>
        <path d="\${GEO_DE_LEFT}" fill="#1e293b" stroke="#64748b" stroke-width="2"/>
      </g>

      <!-- Step 2: Western Zones (UK, FR, US) -->
      <g data-step-min="2" clip-path="url(#siDeLeftClip)">
        <path d="\${GEO_BRI_LEFT}" fill="rgba(14,116,144,0.48)" stroke="#38bdf8" stroke-width="1.6"/>
        <path d="\${GEO_FR_LEFT}" fill="rgba(99,102,241,0.46)" stroke="#a5b4fc" stroke-width="1.6"/>
        <path d="\${GEO_US_LEFT}" fill="rgba(217,119,6,0.44)" stroke="#fbbf24" stroke-width="1.6"/>
      </g>
      <g data-step-min="2">
        <text x="174" y="230" text-anchor="middle" fill="#bae6fd" font-family="Inter, system-ui, sans-serif" font-size="12" font-weight="800">BRITISH</text>
        <text x="174" y="245" text-anchor="middle" fill="#7dd3fc" font-family="Inter, system-ui, sans-serif" font-size="9.5" font-weight="700">Zone</text>
        <text x="148" y="382" text-anchor="middle" fill="#e0e7ff" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="800">FRENCH</text>
        <text x="224" y="392" text-anchor="middle" fill="#fef3c7" font-family="Inter, system-ui, sans-serif" font-size="12" font-weight="800">AMERICAN</text>
        <rect x="64" y="484" width="212" height="30" rx="15" fill="rgba(14,116,144,0.22)" stroke="#38bdf8" stroke-width="1.2"/>
        <text x="170" y="503" text-anchor="middle" fill="#bae6fd" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700">3 Western Democracies</text>
      </g>

      <!-- Step 3: Soviet Zone (Communist Moscow) -->
      <g data-step-min="3" clip-path="url(#siDeLeftClip)">
        <path d="\${GEO_SOV_LEFT}" fill="rgba(185,28,28,0.52)" stroke="#f87171" stroke-width="1.8"/>
        <path d="\${GEO_IGB_LEFT}" fill="none" stroke="#fecaca" stroke-width="2.4" stroke-dasharray="6 4"/>
      </g>
      <g data-step-min="3">
        <text x="292" y="298" text-anchor="middle" fill="#fecaca" font-family="Inter, system-ui, sans-serif" font-size="12.5" font-weight="800">SOVIET</text>
        <text x="292" y="314" text-anchor="middle" fill="#fca5a5" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="700">Zone</text>
        <rect x="288" y="484" width="184" height="30" rx="15" fill="rgba(185,28,28,0.24)" stroke="#f87171" stroke-width="1.2"/>
        <text x="380" y="503" text-anchor="middle" fill="#fecaca" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700">Communist Moscow</text>
      </g>

      <!-- Step 4: Berlin 160 km inside Soviet Zone + Ruler -->
      <g data-step-min="4">
        <circle cx="\${PTS_LEFT.berlin[0]}" cy="\${PTS_LEFT.berlin[1]}" r="26" fill="url(#siGoldGlow)"/>
        <circle cx="\${PTS_LEFT.berlin[0]}" cy="\${PTS_LEFT.berlin[1]}" r="12" fill="rgba(245,200,92,0.26)" stroke="#f5c85c" stroke-width="2.2"/>
        <circle cx="\${PTS_LEFT.berlin[0]}" cy="\${PTS_LEFT.berlin[1]}" r="4.5" fill="#fde68a"/>
        <line class="si-svg-draw" pathLength="100" data-step-min="4" x1="\${PTS_LEFT.helmstedt[0]}" y1="\${PTS_LEFT.helmstedt[1]}" x2="\${PTS_LEFT.berlin[0]}" y2="\${PTS_LEFT.berlin[1]}" stroke="#fde68a" stroke-width="2.4" stroke-dasharray="100"/>
        <rect x="252" y="198" width="106" height="24" rx="12" fill="#0b1220" stroke="#f5c85c" stroke-width="1.4"/>
        <text x="305" y="214" text-anchor="middle" fill="#fde68a" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="800">BERLIN · 160 km</text>
      </g>

      <!-- Step 5: Magnifier opens 4 Sectors Inside Berlin -->
      <g data-step-min="5">
        <path class="si-svg-draw" pathLength="100" data-step-min="5" d="M \${PTS_LEFT.berlin[0] + 12} \${PTS_LEFT.berlin[1] - 4} L 534 142 M \${PTS_LEFT.berlin[0] + 12} \${PTS_LEFT.berlin[1] + 4} L 534 452" fill="none" stroke="#f5c85c" stroke-width="1.8" stroke-dasharray="100" opacity="0.85"/>
        <text x="720" y="114" text-anchor="middle" fill="#fde68a" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="800" letter-spacing="1.4">INSIDE BERLIN · 4 SECTORS</text>

        <rect x="536" y="130" width="372" height="332" rx="20" fill="#0c1526" stroke="#f5c85c" stroke-width="2.4"/>
        <!-- West Berlin 3 sectors -->
        <rect x="550" y="144" width="166" height="96" rx="10" fill="rgba(99,102,241,0.36)" stroke="#a5b4fc" stroke-width="1.5"/>
        <text x="633" y="190" text-anchor="middle" fill="#e0e7ff" font-family="Inter, system-ui, sans-serif" font-size="14" font-weight="800">FRENCH</text>
        <text x="633" y="208" text-anchor="middle" fill="#c7d2fe" font-family="Inter, system-ui, sans-serif" font-size="10.5">Sector (NW)</text>

        <rect x="550" y="248" width="166" height="96" rx="10" fill="rgba(14,116,144,0.38)" stroke="#38bdf8" stroke-width="1.5"/>
        <text x="633" y="294" text-anchor="middle" fill="#bae6fd" font-family="Inter, system-ui, sans-serif" font-size="14" font-weight="800">BRITISH</text>
        <text x="633" y="312" text-anchor="middle" fill="#7dd3fc" font-family="Inter, system-ui, sans-serif" font-size="10.5">Sector (West)</text>

        <rect x="550" y="352" width="166" height="96" rx="10" fill="rgba(217,119,6,0.36)" stroke="#fbbf24" stroke-width="1.5"/>
        <text x="633" y="398" text-anchor="middle" fill="#fef3c7" font-family="Inter, system-ui, sans-serif" font-size="14" font-weight="800">AMERICAN</text>
        <text x="633" y="416" text-anchor="middle" fill="#fde68a" font-family="Inter, system-ui, sans-serif" font-size="10.5">Sector (SW)</text>

        <!-- Soviet sector -->
        <rect x="728" y="144" width="166" height="304" rx="10" fill="rgba(185,28,28,0.44)" stroke="#f87171" stroke-width="1.8"/>
        <text x="811" y="292" text-anchor="middle" fill="#fecaca" font-family="Inter, system-ui, sans-serif" font-size="15" font-weight="800">SOVIET</text>
        <text x="811" y="312" text-anchor="middle" fill="#fca5a5" font-family="Inter, system-ui, sans-serif" font-size="11">Sector (East Berlin)</text>

        <!-- Dashed open border -->
        <line x1="722" y1="142" x2="722" y2="450" stroke="#f8fafc" stroke-width="2" stroke-dasharray="6 5"/>
        <rect x="596" y="484" width="252" height="30" rx="15" fill="rgba(16,185,129,0.18)" stroke="#34d399" stroke-width="1.3"/>
        <text x="722" y="503" text-anchor="middle" fill="#a7f3d0" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800">OPEN BORDER · NO WALL (1945–1961)</text>
      </g>
    \`,
    'Animated diagram showing Germany splitting into four occupation zones in 1945 and Berlin 160 km inside the Soviet Zone splitting into four open sectors',
  ),
}));

/* 2. JUNE 1948 BLOCKADE & AIRLIFT */
registerSvgScene('berlin_blockade_airlift', () => ({
  aspect: 16 / 9,
  credit: 'HistoryStep Documentary Graphics · Natural Earth / d3-geo Vector Diagram',
  html: svgShell(
    'EXPLAINER DIAGRAM · JUNE 1948 – MAY 1949',
    'Stalin\\'s Blockade &amp; The Berlin Airlift',
    'No Berlin Wall Yet — Lifeline in the Sky',
    \`
      <!-- Permanent Base Map (Left) -->
      <path d="\${GEO_DE_LEFT}" fill="#1e293b" stroke="#475569" stroke-width="1.8"/>
      <g clip-path="url(#siDeLeftClip)">
        <path d="\${GEO_BRI_LEFT}" fill="rgba(14,116,144,0.28)"/>
        <path d="\${GEO_FR_LEFT}" fill="rgba(99,102,241,0.26)"/>
        <path d="\${GEO_US_LEFT}" fill="rgba(217,119,6,0.26)"/>
        <path d="\${GEO_SOV_LEFT}" fill="rgba(185,28,28,0.42)"/>
        <path d="\${GEO_IGB_LEFT}" fill="none" stroke="#f87171" stroke-width="2.4" stroke-dasharray="6 4"/>
      </g>
      <circle cx="\${PTS_LEFT.berlin[0]}" cy="\${PTS_LEFT.berlin[1]}" r="9" fill="#0b1220" stroke="#f5c85c" stroke-width="2.4"/>
      <circle cx="\${PTS_LEFT.berlin[0]}" cy="\${PTS_LEFT.berlin[1]}" r="3.5" fill="#fde68a"/>
      <text x="\${PTS_LEFT.berlin[0] + 14}" y="\${PTS_LEFT.berlin[1] + 4}" fill="#fde68a" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800">West Berlin</text>
      <text x="158" y="395" text-anchor="middle" fill="#cbd5e1" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700">Western Zones</text>
      <text x="302" y="318" text-anchor="middle" fill="#fca5a5" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="700">Soviet Zone</text>

      <!-- Step 1: Land & Canal Supply Links Open -->
      <g data-step-min="1">
        <path d="M 192 256 L \${PTS_LEFT.berlin[0] - 8} \${PTS_LEFT.berlin[1]}" fill="none" stroke="#34d399" stroke-width="3"/>
        <path d="M 188 286 L \${PTS_LEFT.berlin[0] - 8} \${PTS_LEFT.berlin[1] + 4}" fill="none" stroke="#38bdf8" stroke-width="2.5"/>
        <path d="M 196 226 L \${PTS_LEFT.berlin[0] - 8} \${PTS_LEFT.berlin[1] - 4}" fill="none" stroke="#cbd5e1" stroke-width="2.5"/>
        <rect x="466" y="132" width="438" height="72" rx="12" fill="rgba(16,185,129,0.14)" stroke="#34d399" stroke-width="1.4"/>
        <text x="488" y="160" fill="#6ee7b7" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800" letter-spacing="1">BEFORE 24 JUNE 1948</text>
        <text x="488" y="184" fill="#f8fafc" font-family="Inter, system-ui, sans-serif" font-size="14" font-weight="700">Roads, railways &amp; canals kept West Berlin supplied.</text>
      </g>

      <!-- Step 2: Blockade Bars Snap Shut! -->
      <g data-step-min="2">
        <g transform="translate(\${PTS_LEFT.helmstedt[0]}, \${PTS_LEFT.helmstedt[1] - 8})">
          <rect x="-5" y="-26" width="10" height="58" rx="3" fill="#ef4444" stroke="#ffffff" stroke-width="1.4"/>
          <circle cx="0" cy="-36" r="11" fill="#dc2626" stroke="#ffffff" stroke-width="1.5"/>
          <text x="0" y="-32" text-anchor="middle" fill="#ffffff" font-family="Inter, system-ui, sans-serif" font-size="13" font-weight="900">✕</text>
        </g>
        <rect x="466" y="218" width="438" height="82" rx="12" fill="rgba(220,38,38,0.18)" stroke="#f87171" stroke-width="1.6"/>
        <text x="488" y="246" fill="#fca5a5" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800" letter-spacing="1">24 JUNE 1948 · STALIN'S BLOCKADE</text>
        <text x="488" y="270" fill="#ffffff" font-family="Inter, system-ui, sans-serif" font-size="14" font-weight="700">All land &amp; water routes cut. 2.2M trapped.</text>
        <text x="488" y="288" fill="#fecaca" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="600">Only ~36 days of food &amp; 45 days of coal remained.</text>
      </g>

      <!-- Step 3: Three 32 km Allied Air Corridors Draw In! -->
      <g data-step-min="3">
        <path class="si-svg-draw" pathLength="100" data-step-min="3" d="M \${PTS_LEFT.hamburg[0]} \${PTS_LEFT.hamburg[1]} L \${PTS_LEFT.berlin[0]} \${PTS_LEFT.berlin[1]}" fill="none" stroke="#f5c85c" stroke-width="11" stroke-linecap="round" opacity="0.34"/>
        <path class="si-svg-draw" pathLength="100" data-step-min="3" d="M \${PTS_LEFT.hanover[0]} \${PTS_LEFT.hanover[1]} L \${PTS_LEFT.berlin[0]} \${PTS_LEFT.berlin[1]}" fill="none" stroke="#f5c85c" stroke-width="11" stroke-linecap="round" opacity="0.34"/>
        <path class="si-svg-draw" pathLength="100" data-step-min="3" d="M \${PTS_LEFT.frankfurt[0]} \${PTS_LEFT.frankfurt[1]} L \${PTS_LEFT.berlin[0]} \${PTS_LEFT.berlin[1]}" fill="none" stroke="#f5c85c" stroke-width="11" stroke-linecap="round" opacity="0.34"/>
        <path class="si-svg-draw" pathLength="100" data-step-min="3" d="M \${PTS_LEFT.hamburg[0]} \${PTS_LEFT.hamburg[1]} L \${PTS_LEFT.berlin[0]} \${PTS_LEFT.berlin[1]} M \${PTS_LEFT.hanover[0]} \${PTS_LEFT.hanover[1]} L \${PTS_LEFT.berlin[0]} \${PTS_LEFT.berlin[1]} M \${PTS_LEFT.frankfurt[0]} \${PTS_LEFT.frankfurt[1]} L \${PTS_LEFT.berlin[0]} \${PTS_LEFT.berlin[1]}" fill="none" stroke="#fde68a" stroke-width="2" stroke-dasharray="100"/>

        <circle cx="\${PTS_LEFT.hamburg[0]}" cy="\${PTS_LEFT.hamburg[1]}" r="4.5" fill="#fde68a" stroke="#0b1220" stroke-width="1.5"/>
        <text x="\${PTS_LEFT.hamburg[0] - 8}" y="\${PTS_LEFT.hamburg[1] - 8}" text-anchor="end" fill="#fde68a" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="800">Hamburg</text>
        <circle cx="\${PTS_LEFT.hanover[0]}" cy="\${PTS_LEFT.hanover[1]}" r="4.5" fill="#fde68a" stroke="#0b1220" stroke-width="1.5"/>
        <text x="\${PTS_LEFT.hanover[0] - 8}" y="\${PTS_LEFT.hanover[1] + 4}" text-anchor="end" fill="#fde68a" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="800">Hanover</text>
        <circle cx="\${PTS_LEFT.frankfurt[0]}" cy="\${PTS_LEFT.frankfurt[1]}" r="4.5" fill="#fde68a" stroke="#0b1220" stroke-width="1.5"/>
        <text x="\${PTS_LEFT.frankfurt[0] - 8}" y="\${PTS_LEFT.frankfurt[1] + 5}" text-anchor="end" fill="#fde68a" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="800">Frankfurt</text>

        <rect x="466" y="314" width="438" height="72" rx="12" fill="rgba(245,200,92,0.14)" stroke="#f5c85c" stroke-width="1.5"/>
        <text x="488" y="342" fill="#fde68a" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800" letter-spacing="1">26 JUNE 1948 · THE ALLIED AIRBRIDGE</text>
        <text x="488" y="366" fill="#ffffff" font-family="Inter, system-ui, sans-serif" font-size="13.5" font-weight="700">3 × 32 km air corridors → Tegel, Gatow &amp; Tempelhof</text>
      </g>

      <!-- Step 4: Scale Stat Telemetry Bar -->
      <g data-step-min="4">
        <rect x="466" y="404" width="438" height="82" rx="12" fill="#0d1628" stroke="#f5c85c" stroke-width="1.6"/>
        <text x="536" y="438" text-anchor="middle" fill="#fde68a" font-family="Outfit, Inter, sans-serif" font-size="22" font-weight="800">277,000+</text>
        <text x="536" y="460" text-anchor="middle" fill="#cbd5e1" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700">Total Flights</text>
        <line x1="612" y1="420" x2="612" y2="472" stroke="#1e293b"/>
        <text x="685" y="438" text-anchor="middle" fill="#fde68a" font-family="Outfit, Inter, sans-serif" font-size="22" font-weight="800">2.3M t</text>
        <text x="685" y="460" text-anchor="middle" fill="#cbd5e1" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700">Coal, Food &amp; Aid</text>
        <line x1="758" y1="420" x2="758" y2="472" stroke="#1e293b"/>
        <text x="831" y="438" text-anchor="middle" fill="#fde68a" font-family="Outfit, Inter, sans-serif" font-size="22" font-weight="800">90 sec</text>
        <text x="831" y="460" text-anchor="middle" fill="#cbd5e1" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700">Peak Landing Gap</text>
      </g>
    \`,
    'Animated diagram showing Stalin blocking roads, railways and canals to West Berlin in June 1948 and the Allies responding via three 32 km air corridors',
  ),
}));

/* 3. ANATOMY OF THE DEATH STRIP (Cross-Section + Tunnel 57) */
registerSvgScene('berlin_death_strip', () => ({
  aspect: 16 / 9,
  credit: 'HistoryStep Documentary Graphics · Original Architectural Cross-Section',
  html: svgShell(
    'CROSS-SECTION · BERLIN WALL (1961–1989)',
    'Anatomy of the "Death Strip"',
    'Not One Wall — A Layered Border Zone',
    \`
      <!-- Permanent Sky, Ground & Underground Earth -->
      <rect x="42" y="346" width="876" height="22" fill="#334155"/>
      <rect x="42" y="368" width="876" height="140" fill="url(#siSoil)" rx="0"/>
      <rect x="42" y="106" width="128" height="240" fill="rgba(185,28,28,0.12)"/>
      <rect x="790" y="106" width="128" height="240" fill="rgba(14,116,144,0.12)"/>
      <text x="106" y="128" text-anchor="middle" fill="#fca5a5" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="800" letter-spacing="1.2">EAST BERLIN</text>
      <text x="106" y="144" text-anchor="middle" fill="#fecaca" font-family="Inter, system-ui, sans-serif" font-size="9.5">(GDR)</text>
      <text x="854" y="128" text-anchor="middle" fill="#bae6fd" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="800" letter-spacing="1.2">WEST BERLIN</text>
      <text x="854" y="144" text-anchor="middle" fill="#7dd3fc" font-family="Inter, system-ui, sans-serif" font-size="9.5">(Open Street)</text>

      <!-- Step 1: Inner Wall (East) + Alarm Fence -->
      <g data-step-min="1">
        <rect x="172" y="218" width="16" height="128" fill="#cbd5e1" stroke="#0f172a" stroke-width="1.5"/>
        <text x="180" y="198" text-anchor="middle" fill="#f8fafc" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="800">Inner Wall</text>
        <line x1="180" y1="203" x2="180" y2="216" stroke="#94a3b8" stroke-dasharray="2 2"/>

        <line x1="252" y1="254" x2="252" y2="346" stroke="#f87171" stroke-width="2.2" stroke-dasharray="5 3"/>
        <circle cx="252" cy="252" r="4" fill="#ef4444"/>
        <text x="252" y="238" text-anchor="middle" fill="#fca5a5" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="800">Alarm Fence</text>
      </g>

      <!-- Step 2: Guard Watchtower & Patrol Track -->
      <g data-step-min="2">
        <polygon points="418,176 620,346 390,346" fill="url(#siLightCone)"/>
        <rect x="386" y="182" width="38" height="164" fill="#64748b" stroke="#0f172a" stroke-width="1.5"/>
        <rect x="372" y="156" width="66" height="30" rx="3" fill="#475569" stroke="#f8fafc" stroke-width="1.5"/>
        <rect x="378" y="163" width="54" height="13" fill="#0ea5e9" opacity="0.45"/>
        <text x="405" y="142" text-anchor="middle" fill="#fde68a" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="800">Guard Watchtower</text>
        <rect x="292" y="346" width="180" height="8" fill="#475569"/>
        <text x="342" y="328" text-anchor="middle" fill="#cbd5e1" font-family="Inter, system-ui, sans-serif" font-size="9.5" font-weight="700">Patrol Track</text>
      </g>

      <!-- Step 3: Anti-Vehicle Steel Hedgehogs & Raked Sand -->
      <g data-step-min="3">
        <rect x="478" y="341" width="224" height="7" fill="#d4b483"/>
        <text x="590" y="388" text-anchor="middle" fill="#fde68a" font-family="Inter, system-ui, sans-serif" font-size="9.5" font-weight="700">Raked Sand (Footprints Visible)</text>
        \${[514, 560, 606, 652].map((cx) => \`
          <g transform="translate(\${cx}, 322)">
            <line x1="-12" y1="20" x2="12" y2="-10" stroke="#f8fafc" stroke-width="4" stroke-linecap="round"/>
            <line x1="12" y1="20" x2="-12" y2="-10" stroke="#e2e8f0" stroke-width="4" stroke-linecap="round"/>
          </g>
        \`).join('')}
        <text x="585" y="294" text-anchor="middle" fill="#e2e8f0" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="800">Anti-Vehicle Hedgehogs</text>
      </g>

      <!-- Step 4: 3.6m Outer Concrete Wall -->
      <g data-step-min="4">
        <rect x="752" y="198" width="22" height="148" fill="#f1f5f9" stroke="#0f172a" stroke-width="1.6"/>
        <circle cx="763" cy="196" r="13" fill="#cbd5e1" stroke="#0f172a" stroke-width="1.4"/>
        <text x="763" y="164" text-anchor="middle" fill="#fde68a" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800">3.6 m Outer Wall</text>
        <text x="763" y="178" text-anchor="middle" fill="#cbd5e1" font-family="Inter, system-ui, sans-serif" font-size="9">(Rounded Anti-Climb Top)</text>
      </g>

      <!-- Step 5: Underground Escape Tunnel 57 -->
      <g data-step-min="5">
        <path class="si-svg-draw" pathLength="100" data-step-min="5" d="M 110 368 L 110 436 L 840 436 L 840 368" fill="none" stroke="#f5c85c" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" opacity="0.28"/>
        <path class="si-svg-draw" pathLength="100" data-step-min="5" d="M 110 368 L 110 436 L 840 436 L 840 368" fill="none" stroke="#fde68a" stroke-width="2.6" stroke-dasharray="100"/>
        <rect x="292" y="452" width="376" height="34" rx="17" fill="#0b1220" stroke="#f5c85c" stroke-width="1.5"/>
        <text x="480" y="473" text-anchor="middle" fill="#fde68a" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="800">ESCAPE TUNNEL 57 (OCT 1964) · 145 m long · 57 escaped</text>
      </g>
    \`,
    'Cross-section diagram showing the layers of the Berlin Wall Death Strip and Escape Tunnel 57 running underneath',
  ),
}));

/* 4. UNDERGROUND GHOST STATIONS (Geisterbahnhöfe Cut-Away) */
registerSvgScene('berlin_ghost_stations', () => ({
  aspect: 16 / 9,
  credit: 'HistoryStep Documentary Graphics · Original Underground Cut-Away',
  html: svgShell(
    'CUT-AWAY DIAGRAM · 1961–1989',
    'Geisterbahnhöfe: Berlin\\'s Sealed Ghost Stations',
    'West Trains Running Beneath East Berlin',
    \`
      <!-- Surface street layer -->
      <rect x="42" y="136" width="230" height="82" fill="rgba(14,116,144,0.22)" stroke="#38bdf8" stroke-width="1.2"/>
      <text x="157" y="172" text-anchor="middle" fill="#bae6fd" font-family="Inter, system-ui, sans-serif" font-size="13" font-weight="800">WEST BERLIN</text>
      <text x="157" y="190" text-anchor="middle" fill="#7dd3fc" font-family="Inter, system-ui, sans-serif" font-size="10">Open Stations</text>

      <rect x="284" y="136" width="392" height="82" fill="rgba(185,28,28,0.22)" stroke="#f87171" stroke-width="1.2"/>
      <text x="480" y="172" text-anchor="middle" fill="#fecaca" font-family="Inter, system-ui, sans-serif" font-size="13" font-weight="800">EAST BERLIN</text>
      <text x="480" y="190" text-anchor="middle" fill="#fca5a5" font-family="Inter, system-ui, sans-serif" font-size="10">Street Entrances Welded Shut</text>

      <rect x="688" y="136" width="230" height="82" fill="rgba(14,116,144,0.22)" stroke="#38bdf8" stroke-width="1.2"/>
      <text x="803" y="172" text-anchor="middle" fill="#bae6fd" font-family="Inter, system-ui, sans-serif" font-size="13" font-weight="800">WEST BERLIN</text>
      <text x="803" y="190" text-anchor="middle" fill="#7dd3fc" font-family="Inter, system-ui, sans-serif" font-size="10">Open Stations</text>

      <!-- Soil & tunnel band -->
      <rect x="42" y="218" width="876" height="270" fill="url(#siSoil)"/>
      <line x1="42" y1="218" x2="918" y2="218" stroke="#64748b" stroke-width="3"/>
      <rect x="64" y="348" width="832" height="58" rx="8" fill="#090f1d" stroke="#334155" stroke-width="2"/>

      <!-- Step 1: West Berlin U-Bahn Train Enters -->
      <g data-step-min="1">
        <rect x="92" y="362" width="126" height="30" rx="6" fill="#f59e0b" stroke="#fef3c7" stroke-width="1.6"/>
        <rect x="104" y="368" width="18" height="10" rx="2" fill="#0f172a"/>
        <rect x="128" y="368" width="18" height="10" rx="2" fill="#0f172a"/>
        <rect x="152" y="368" width="18" height="10" rx="2" fill="#0f172a"/>
        <rect x="176" y="368" width="18" height="10" rx="2" fill="#0f172a"/>
        <text x="155" y="426" text-anchor="middle" fill="#fde68a" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="800">West Berlin U-Bahn (U6 / U8)</text>
      </g>

      <!-- Step 2: Wall Seals Surface + Continuous Tunnel Track Under East Berlin -->
      <g data-step-min="2">
        <rect x="271" y="122" width="14" height="96" fill="#ef4444" stroke="#ffffff" stroke-width="1.2"/>
        <rect x="675" y="122" width="14" height="96" fill="#ef4444" stroke="#ffffff" stroke-width="1.2"/>
        <path class="si-svg-draw" pathLength="100" data-step-min="2" d="M 222 377 L 740 377" fill="none" stroke="#fde68a" stroke-width="3.6" stroke-dasharray="100"/>
        <text x="480" y="428" text-anchor="middle" fill="#fde68a" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="800">NON-STOP THROUGH EAST BERLIN (NO BOARDING)</text>
      </g>

      <!-- Step 3: Dim Sealed Ghost Stations + Barred Stairs + Guard Dots -->
      <g data-step-min="3">
        \${[
          { x: 356, name: 'Nordbahnhof' },
          { x: 480, name: 'Stadtmitte' },
          { x: 604, name: 'Potsdamer Platz' },
        ].map((st) => \`
          <g>
            <!-- Bricked stair shaft -->
            <rect x="\${st.x - 16}" y="220" width="32" height="128" fill="#1e293b" stroke="#64748b" stroke-width="1.2"/>
            <!-- Steel seal plate -->
            <rect x="\${st.x - 20}" y="213" width="40" height="10" rx="2" fill="#94a3b8" stroke="#0f172a" stroke-width="1.2"/>
            <text x="\${st.x}" y="246" text-anchor="middle" fill="#fca5a5" font-family="Inter, system-ui, sans-serif" font-size="9" font-weight="800">SEALED</text>
            <!-- Dim guard station platform -->
            <rect x="\${st.x - 42}" y="330" width="84" height="18" rx="3" fill="#334155" stroke="#f87171" stroke-width="1.3"/>
            <circle cx="\${st.x}" cy="316" r="6" fill="#ef4444" stroke="#ffffff" stroke-width="1.2"/>
            <text x="\${st.x}" y="294" text-anchor="middle" fill="#f8fafc" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="800">\${st.name}</text>
            <text x="\${st.x}" y="306" text-anchor="middle" fill="#fca5a5" font-family="Inter, system-ui, sans-serif" font-size="8.5" font-weight="700">Armed Guards</text>
          </g>
        \`).join('')}
      </g>

      <!-- Step 4: Train Emerges Back Into West Berlin -->
      <g data-step-min="4">
        <rect x="744" y="362" width="126" height="30" rx="6" fill="#34d399" stroke="#ecfdf5" stroke-width="1.6"/>
        <text x="807" y="381" text-anchor="middle" fill="#064e3b" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="900">OPEN STOP →</text>
        <text x="480" y="464" text-anchor="middle" fill="#cbd5e1" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="600">East Berliners lived directly above trains they were forbidden to ride for 28 years.</text>
      </g>
    \`,
    'Cut-away diagram of West Berlin U-Bahn trains tunnelling non-stop under East Berlin past sealed ghost stations',
  ),
}));

/* 5. 1989–1990 FALL & REUNIFICATION EPILOGUE */
registerSvgScene('berlin_1989_reunification', () => ({
  aspect: 16 / 9,
  credit: 'HistoryStep Documentary Graphics · Natural Earth / d3-geo Vector Diagram',
  html: svgShell(
    'EPILOGUE · 1989–1990',
    'From Divided Superpower Border to One Germany',
    '9 November 1989 → 3 October 1990',
    \`
      <!-- Permanent Base Silhouette -->
      <path d="\${GEO_DE_CENTER}" fill="#1e293b" stroke="#64748b" stroke-width="2"/>

      <!-- Steps 1–2: Divided Germany (fades cleanly at Step 3!) -->
      <g data-step-min="1" data-step-max="2" clip-path="url(#siDeCenterClip)">
        <path d="\${GEO_WEST_CENTER}" fill="rgba(14,116,144,0.34)"/>
        <path d="\${GEO_SOV_CENTER}" fill="rgba(185,28,28,0.44)"/>
        <path d="\${GEO_IGB_CENTER}" fill="none" stroke="#f87171" stroke-width="3.6" stroke-dasharray="8 5"/>
      </g>
      <g data-step-min="1" data-step-max="2">
        <text x="424" y="294" text-anchor="middle" fill="#bae6fd" font-family="Inter, system-ui, sans-serif" font-size="13" font-weight="800">WEST GERMANY</text>
        <text x="424" y="311" text-anchor="middle" fill="#7dd3fc" font-family="Inter, system-ui, sans-serif" font-size="10">(FRG)</text>
        <text x="562" y="302" text-anchor="middle" fill="#fecaca" font-family="Inter, system-ui, sans-serif" font-size="12" font-weight="800">EAST GERMANY</text>
        <text x="562" y="318" text-anchor="middle" fill="#fca5a5" font-family="Inter, system-ui, sans-serif" font-size="10">(GDR)</text>
        <circle cx="\${PT_BERLIN_CENTER[0]}" cy="\${PT_BERLIN_CENTER[1]}" r="14" fill="rgba(14,116,144,0.4)" stroke="#ef4444" stroke-width="2.6"/>
        <text x="\${PT_BERLIN_CENTER[0] + 22}" y="\${PT_BERLIN_CENTER[1] + 4}" fill="#fca5a5" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="800">155 km Wall Ring</text>
      </g>

      <!-- Step 2: 9 Nov 1989 Crack at Bornholmer Straße -->
      <g data-step-min="2" data-step-max="2">
        <circle cx="\${PT_BERLIN_CENTER[0]}" cy="\${PT_BERLIN_CENTER[1]}" r="44" fill="url(#siGoldGlow)"/>
        <rect x="642" y="168" width="268" height="72" rx="12" fill="rgba(245,200,92,0.16)" stroke="#f5c85c" stroke-width="1.6"/>
        <text x="662" y="196" fill="#fde68a" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800" letter-spacing="1">9 NOVEMBER 1989</text>
        <text x="662" y="218" fill="#ffffff" font-family="Inter, system-ui, sans-serif" font-size="13.5" font-weight="700">Wall cracks open peacefully.</text>
      </g>

      <!-- Step 3: One Reunited Germany (3 Oct 1990) -->
      <g data-step-min="3">
        <path d="\${GEO_DE_CENTER}" fill="rgba(212,175,55,0.28)" stroke="#f5c85c" stroke-width="2.6"/>
        <circle cx="\${PT_BERLIN_CENTER[0]}" cy="\${PT_BERLIN_CENTER[1]}" r="34" fill="url(#siGoldGlow)"/>
        <circle cx="\${PT_BERLIN_CENTER[0]}" cy="\${PT_BERLIN_CENTER[1]}" r="11" fill="rgba(245,200,92,0.34)" stroke="#fde68a" stroke-width="2.2"/>
        <circle cx="\${PT_BERLIN_CENTER[0]}" cy="\${PT_BERLIN_CENTER[1]}" r="4.5" fill="#ffffff"/>
        <text x="480" y="308" text-anchor="middle" fill="#fef3c7" font-family="Outfit, Inter, sans-serif" font-size="28" font-weight="800" letter-spacing="5">GERMANY</text>
        <rect x="348" y="454" width="264" height="32" rx="16" fill="#0b1220" stroke="#f5c85c" stroke-width="1.5"/>
        <text x="480" y="474" text-anchor="middle" fill="#fde68a" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="800" letter-spacing="1.4">REUNITED · 3 OCTOBER 1990</text>
        <text x="\${PT_BERLIN_CENTER[0] + 18}" y="\${PT_BERLIN_CENTER[1] + 5}" fill="#fde68a" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="800">Berlin · Capital</text>
      </g>
    \`,
    'Animated epilogue diagram showing divided East and West Germany dissolving into one reunited Germany in October 1990',
  ),
}));
`;

fs.writeFileSync(path.join(ROOT, 'src', 'engine', 'step_into_svg_scenes.js'), code, 'utf8');
console.log('✅ Generated src/engine/step_into_svg_scenes.js with all 5 production Berlin documentary SVG scenes!');
