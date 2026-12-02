/**
 * src/cp_britain_whitechapel_atlas.js
 * Interactive Whitechapel Historic Environment Street Explorer for Pearson Edexcel GCSE Paper 1 Option 10 (1HI0/10):
 * Whitechapel, c1870–c1900: crime, policing and the inner city (crime_punishment Section A).
 *
 * Features:
 * 1. Two focused cartographic views:
 *    - View 1 (`street_map`): High-detail Whitechapel & Aldgate Street & Policing GIS Map (c1870–c1900)
 *    - View 2 (`booth_1889`): Charles Booth’s 1889 Descriptive Map of London Poverty (Whitechapel Sheet) with 7-colour key
 * 2. Interactive pan & zoom viewport (mouse wheel, pointer drag, + / - / 0 reset, keys 1–2 switch map).
 * 3. Clickable Section A hotspot cards (Leman St HQ, Flower & Dean St Rookeries, Mitre Square City border,
 *    Goulston St graffito, 1881 Peabody Estate, Whitechapel Workhouse, migrant quarters, and Booth utility notes)
 *    plus 1-click Living Chronology launch.
 */

import { getAssetUrl } from './engine/assets.js';

export const CP_ERA_ORDER = ['street_map', 'booth_1889'];

export const CP_LESSON_ERA_MAP = {
  16: 'street_map',
  17: 'booth_1889',
  18: 'street_map',
  19: 'street_map',
};

export const CP_ATLAS_ERAS = {
  street_map: {
    id: 'street_map',
    eraNum: 1,
    pillLabel: '1. Street & Policing Map (c1870–c1900)',
    shortDates: 'Section A • c1870–c1900',
    title: 'Whitechapel Historic Environment: Street, Rookery & Jurisdiction Map',
    subtitle: 'Section A • Lessons 5.1–5.4 • H Division, Rookeries, Peabody Estate, Workhouse & 1888 City Border',
    image: '/images/crime_punishment/atlas/cp_whitechapel_street_atlas.svg',
    accent: '#4338ca',
    badgeBg: '#eef2ff',
    badgeBorder: '#c7d2fe',
    summary:
      'Zoom into the one-square-mile East End district patrolled by Metropolitan Police H Division (Leman Street): trace the Flower & Dean Street and Dorset Street rookeries, 4d lodging houses, the 1881 Peabody Estate, Whitechapel Workhouse, migrant corridors along Brick Lane and the London Docks, and the Met vs City of London Police border.',
    hotspots: [
      {
        id: 'wc_leman_street',
        name: 'Leman Street Station (H Division HQ)',
        region: 'Metropolitan Police H Division Headquarters',
        badge: 'Policing Command',
        detail:
          'Command hub for ~575 constables policing ~176,000 residents across Whitechapel and Spitalfields. Beat constables walked timed routes with truncheon, whistle, and bull’s-eye lantern; in 1888 Scotland Yard seconded Detective Inspector Frederick Abberline (CID) here to coordinate 80,000 house-to-house leaflets and 2,000+ lodging-house interviews.',
        examLink: 'Section A Q1 / Q2b: H Division occurrence books, charge sheets, and CID reports.',
      },
      {
        id: 'wc_flower_dean_rookery',
        name: 'Flower & Dean Street & Dorset Street Rookeries',
        region: 'Spitalfields / Commercial Street East',
        badge: 'Housing & 4d Lodging Houses',
        detail:
          'Dense maze of crumbling courts, interconnecting alleys, and ~233 common lodging houses ("doss-houses") housing ~8,500 transient people nightly at 4d for a bed or 2d to lean over a stretched rope. Unlit courts let thieves and attackers vanish before a beat constable arrived, while shifting lodgers broke community ties.',
        examLink: 'Section A Q1 / Q2a: Physical inner-city environment, transient population & crime.',
      },
      {
        id: 'wc_mitre_square',
        name: 'Mitre Square (City of London Police Border)',
        region: 'Aldgate — Western Boundary of Whitechapel',
        badge: 'Rival Police Jurisdictions',
        detail:
          'On 30 September 1888, Catherine Eddowes was murdered inside Mitre Square—just yards across the western boundary inside the separate City of London Police jurisdiction (led by Major Henry Smith), exposing friction and poor intelligence-sharing between the Met, Scotland Yard CID, and City Police.',
        examLink: 'Section A Q1 / Q2a: Cooperation problems between rival police forces in 1888.',
      },
      {
        id: 'wc_goulston_street',
        name: 'Goulston Street Doorway Graffito',
        region: 'Whitechapel (Night of 30 Sept 1888)',
        badge: 'Warren vs City Police Clash',
        detail:
          'Forty-five minutes after the Mitre Square murder, PC Alfred Long found a bloodstained piece of Eddowes’s apron beneath a chalked message ("The Juwes are the men that Will not be blamed for nothing"). Met Commissioner Sir Charles Warren ordered it washed off before a photograph could be taken, fearing an antisemitic riot—infuriating City Police detectives.',
        examLink: 'Section A Q2a / Q2b: Ethnic tensions, Warren’s leadership, and lost forensic evidence.',
      },
      {
        id: 'wc_peabody_estate',
        name: 'Peabody Estate, Royal Mint Street (1881)',
        region: 'Built Under 1875 Artisans’ Dwellings Act',
        badge: 'Slum Clearance & Reform',
        detail:
          'Built on cleared rookery land by American philanthropist George Peabody’s Trust: 286 ventilated brick flats with laundry rooms and courtyards. However, rents of 3s–6s per week in advance and strict curfew/vaccination rules priced out casual dockers, pushing displaced poor into nearby slums.',
        examLink: 'Section A Q1 / Q2a: Limitations of Victorian philanthropic housing reform.',
      },
      {
        id: 'wc_workhouse_infirmary',
        name: 'Whitechapel Workhouse & South Grove Infirmary',
        region: 'South Grove & Baker’s Row',
        badge: 'Workhouses & Casual Wards',
        detail:
          'Run on strict deterrent principles to keep Poor Rates down: permanent inmates wore uniforms and families were split, while "vagrants" in the Casual Ward had to pick oakum (tarred ship rope) or break stones and could not leave before 11 a.m.—too late for morning dock work, driving many to 4d doss-houses, theft, or prostitution (contrast Dr Barnardo’s Stepney homes).',
        examLink: 'Section A Q2b Follow-Up: Workhouse admission registers & Poor Law Guardians’ minutes.',
      },
      {
        id: 'wc_brick_lane_hanbury',
        name: 'Brick Lane, Hanbury St & Buck’s Row',
        region: 'Spitalfields Sweatshops & 1888 Sites',
        badge: 'Migration & Vigilance',
        detail:
          'Eastern European Jewish refugees fleeing post-1881 Russian pogroms settled around Brick Lane and Wentworth Street, working 14–18h in tailoring/bootmaking sweatshops. Nearby Hanbury Street (8 Sept) and Buck’s Row (31 Aug) saw 1888 murders, prompting George Lusk’s Whitechapel Vigilance Committee to hire private patrols.',
        examLink: 'Section A Q1 / Q2a: Jewish migration, sweatshop tensions & press panic.',
      },
      {
        id: 'wc_docks_berner',
        name: 'London Docks & Berner Street Socialist Club',
        region: 'Thames Quays & Commercial Road South',
        badge: 'Dock Labour & Radicalism',
        detail:
          'Irish and English casual dockers competed in dawn dock "cages", while Fenian bombing scares and international socialist/anarchist meetings at the Berner Street Club strained H Division—and the 30 Sept 1888 murder of Elizabeth Stride in Dutfield’s Yard off Berner Street deepened fears of political unrest.',
        examLink: 'Section A Q2a / Q2b: Census returns (1881/1891), Booth notebooks & Old Bailey records.',
      },
    ],
    keyTakeaways: [
      '<strong>Q2(a) Utility Golden Rule:</strong> Judge every Whitechapel source on BOTH what its content reveals AND how its provenance (e.g. sensationalist <em>Star</em> / <em>Illustrated Police News</em> vs satirical middle-class <em>Punch</em> vs official H Division report) shapes its usefulness for that specific enquiry.',
      '<strong>Q2(b) 4-Mark Follow-Up Formula:</strong> (1) Quote/pick 1 specific detail in Source A/B → (2) Ask 1 focused historical question → (3) Name 1 exact contemporary archive record (e.g. <em>1891 Whitechapel Census returns</em>, <em>H Division occurrence book at Leman Street</em>, <em>Whitechapel Coroner’s inquest transcript by Wynne Baxter</em>, or <em>Old Bailey session papers</em>) → (4) Explain how it answers your question.',
      '<strong>Why the Ripper Escaped in 1888:</strong> Zero DNA or fingerprint databases (pre-1901), dark rookery courts, transient lodging houses, sensationalist media + 300+ hoax letters ("Dear Boss"), and Met vs City of London boundary friction.',
    ],
    discussionPrompt:
      'Were H Division’s difficulties in 1888 caused mainly by Whitechapel’s physical environment and poverty, or by investigative weaknesses inside Victorian policing?',
  },

  booth_1889: {
    id: 'booth_1889',
    eraNum: 2,
    pillLabel: '2. Charles Booth Poverty Map (1889)',
    shortDates: 'Primary Source • 1889',
    title: 'Charles Booth’s Descriptive Map of London Poverty: Whitechapel Sheet (1889)',
    subtitle: 'Original 1889 Survey • Street-by-Street Social Class Classification & Source Utility',
    image: '/images/crime_punishment/kt5_booth_poverty_map_whitechapel_1889.jpg',
    accent: '#0f766e',
    badgeBg: '#f0fdfa',
    badgeBorder: '#99f6e4',
    summary:
      'Inspect Charles Booth’s genuine 1889 colour-coded street survey centred on Commercial Street, Whitechapel High Street, Wentworth Street, and the Flower & Dean Street rookery. Compare black ("Lowest class: Vicious, semi-criminal") slum pockets with red middle-class shopfronts just yards away.',
    boothLegend: [
      { color: '#111827', label: 'Black', desc: 'Lowest class: Vicious, semi-criminal (e.g. Flower & Dean St / Dorset St rookeries)' },
      { color: '#1e3a8a', label: 'Dark Blue', desc: 'Very poor, casual: Chronic want (casual dockers & street hawkers)' },
      { color: '#60a5fa', label: 'Light Blue', desc: 'Poor: 18s–21s a week for a moderate family' },
      { color: '#7c3aed', label: 'Purple', desc: 'Mixed: Some comfortable, others poor' },
      { color: '#f472b6', label: 'Pink', desc: 'Fairly comfortable: Good ordinary earnings (regular artisans)' },
      { color: '#dc2626', label: 'Red', desc: 'Middle class: Well-to-do (main-road shops on Whitechapel High St & Commercial St)' },
    ],
    hotspots: [
      {
        id: 'booth_black_rookery',
        name: 'Black-Shaded Rookery Blocks (Flower & Dean St)',
        region: 'Centre-Left Off Commercial Street',
        badge: 'Lowest Class Classification',
        detail:
          'Booth shaded Flower & Dean Street, Thrawl Street, and Dorset Street in solid black ("Lowest class: Vicious, semi-criminal"), confirming how extreme poverty, 4d doss-houses, and petty crime clustered inside tight inner-city blocks.',
        examLink: 'Section A Q2a: Proves extreme poverty sat in dense, identifiable pockets rather than evenly everywhere.',
      },
      {
        id: 'booth_red_main_roads',
        name: 'Red & Pink Main Thoroughfares',
        region: 'Whitechapel High St & Commercial St Frontages',
        badge: 'Spatial Contrast',
        detail:
          'Notice how red ("Well-to-do") and pink ("Fairly comfortable") shopfronts lined busy gas-lit main roads—meaning prosperous tradesmen lived literally yards behind dark-blue and black back-alley rookeries.',
        examLink: 'Section A Q1 / Q2a: Explains why beat constables on main roads struggled to see into hidden courts behind them.',
      },
      {
        id: 'booth_provenance_eval',
        name: 'Evaluating Booth’s Survey (Strengths & Limits)',
        region: 'Based on School Board Visitor Notebooks (1886–89)',
        badge: 'Q2(a) Provenance & Utility',
        detail:
          'Strength: Booth’s team interviewed London School Board Visitors who visited every street, making his data far more systematic than sensational newspapers. Limitation: He relied on Victorian moral labels ("vicious") and omitted childless transient lodgers missed by school visitors.',
        examLink: 'Section A Q2a / Q2b: Follow up using Booth’s handwritten interview notebooks or 1891 Census returns.',
      },
    ],
    keyTakeaways: [
      '<strong>Provenance Boost for Q2(a):</strong> Booth was a Liverpool shipowner-philanthropist determined to measure poverty scientifically—not sell newspapers—giving his map high reliability for housing patterns.',
      '<strong>Key Limitation:</strong> Victorian prejudice shaped terms like "semi-criminal", and transient single men/women in 4d doss-houses often escaped School Board Visitors’ records.',
      '<strong>Ideal Q2(b) Follow-Up Records:</strong> Pair Booth’s 1889 map with <em>Booth’s original police/school-visitor notebooks</em>, <em>1891 Whitechapel Census enumerators’ books</em>, or <em>Whitechapel Board of Works housing inspection reports</em>.',
    ],
    discussionPrompt:
      'Why did Booth shade main roads like Whitechapel High Street red while shading alleys ten paces behind them dark blue or black?',
  },
};

const atlasState = {
  isOpen: false,
  activeEraId: 'street_map',
  selectedHotspotId: null,
  scale: 1,
  tx: 0,
  ty: 0,
  isPanning: false,
  startX: 0,
  startY: 0,
};

function injectCpAtlasStyles() {
  if (typeof document === 'undefined' || document.getElementById('cp-britain-atlas-styles')) return;
  const style = document.createElement('style');
  style.id = 'cp-britain-atlas-styles';
  style.textContent = `
    #cp-atlas-modal-overlay {
      position: fixed;
      inset: 0;
      z-index: 99998;
      background: rgba(15, 23, 42, 0.84);
      backdrop-filter: blur(5px);
      display: none;
      align-items: center;
      justify-content: center;
      padding: 16px;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    }
    #cp-atlas-modal-overlay.is-open {
      display: flex;
    }
    .cp-atlas-shell {
      width: min(1420px, 98vw);
      height: min(910px, 94vh);
      background: #ffffff;
      border-radius: 16px;
      border: 1.5px solid #cbd5e1;
      box-shadow: 0 28px 64px rgba(0, 0, 0, 0.45);
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    .cp-atlas-topbar {
      background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 55%, #312e81 100%);
      color: #f8fafc;
      padding: 12px 18px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      border-bottom: 2px solid #f59e0b;
    }
    .cp-atlas-brand {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .cp-atlas-brand-badge {
      background: rgba(245, 158, 11, 0.18);
      color: #fde68a;
      border: 1px solid rgba(251, 191, 36, 0.55);
      font-size: 0.68rem;
      font-weight: 800;
      letter-spacing: 0.08em;
      padding: 3px 9px;
      border-radius: 999px;
      text-transform: uppercase;
    }
    .cp-atlas-era-tabs {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }
    .cp-era-tab {
      background: rgba(255, 255, 255, 0.08);
      color: #cbd5e1;
      border: 1px solid rgba(255, 255, 255, 0.18);
      padding: 6px 12px;
      border-radius: 999px;
      font-size: 0.76rem;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .cp-era-tab:hover {
      background: rgba(255, 255, 255, 0.16);
      color: #ffffff;
    }
    .cp-era-tab.is-active {
      background: #f59e0b;
      color: #0f172a;
      border-color: #fde68a;
      font-weight: 800;
      box-shadow: 0 2px 8px rgba(245, 158, 11, 0.4);
    }
    .cp-atlas-actions {
      display: flex;
      align-items: center;
      gap: 7px;
    }
    .cp-ctrl-btn {
      background: rgba(255, 255, 255, 0.11);
      color: #f8fafc;
      border: 1px solid rgba(255, 255, 255, 0.22);
      border-radius: 8px;
      padding: 6px 10px;
      font-size: 0.76rem;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      transition: background 0.15s ease;
    }
    .cp-ctrl-btn:hover {
      background: rgba(255, 255, 255, 0.22);
    }
    .cp-ctrl-btn.close-btn {
      background: rgba(220, 38, 38, 0.85);
      border-color: #f87171;
    }
    .cp-ctrl-btn.close-btn:hover {
      background: #dc2626;
    }
    .cp-atlas-body {
      flex: 1;
      min-height: 0;
      display: grid;
      grid-template-columns: minmax(0, 1fr) 400px;
      background: #f1f5f9;
    }
    .cp-map-viewport {
      position: relative;
      overflow: hidden;
      background: #e8eef5;
      cursor: grab;
      display: flex;
      align-items: center;
      justify-content: center;
      user-select: none;
    }
    .cp-map-viewport.is-panning {
      cursor: grabbing;
    }
    .cp-map-stage {
      transform-origin: center center;
      transition: transform 0.08s ease-out;
      max-width: 97%;
      max-height: 97%;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .cp-map-stage img {
      max-width: 100%;
      max-height: calc(94vh - 86px);
      width: auto;
      height: auto;
      object-fit: contain;
      border-radius: 8px;
      box-shadow: 0 8px 28px rgba(15, 23, 42, 0.16);
      pointer-events: none;
      background: #f8fafc;
    }
    .cp-zoom-hud {
      position: absolute;
      bottom: 14px;
      left: 14px;
      background: rgba(15, 23, 42, 0.84);
      color: #f8fafc;
      padding: 5px 11px;
      border-radius: 999px;
      font-size: 0.72rem;
      font-weight: 600;
      pointer-events: none;
      letter-spacing: 0.02em;
    }
    .cp-atlas-sidebar {
      background: #ffffff;
      border-left: 1.5px solid #cbd5e1;
      padding: 16px 18px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .cp-sidebar-era-pill {
      display: inline-block;
      font-size: 0.7rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      padding: 3px 9px;
      border-radius: 999px;
      width: fit-content;
    }
    .cp-sidebar-title {
      margin: 4px 0 2px 0;
      font-family: 'Lora', Georgia, serif;
      font-size: 1.06rem;
      font-weight: 800;
      color: #0f172a;
      line-height: 1.28;
    }
    .cp-sidebar-sub {
      margin: 0;
      font-size: 0.75rem;
      font-weight: 700;
      color: #64748b;
    }
    .cp-sidebar-summary {
      margin: 0;
      font-size: 0.82rem;
      line-height: 1.52;
      color: #334155;
      background: #f8fafc;
      padding: 10px 12px;
      border-radius: 10px;
      border: 1px solid #e2e8f0;
    }
    .cp-booth-key {
      display: flex;
      flex-direction: column;
      gap: 6px;
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      border-radius: 10px;
      padding: 10px 11px;
    }
    .cp-booth-key-row {
      display: flex;
      align-items: flex-start;
      gap: 8px;
      font-size: 0.76rem;
      line-height: 1.38;
      color: #1e293b;
    }
    .cp-booth-swatch {
      width: 14px;
      height: 14px;
      border-radius: 3px;
      flex-shrink: 0;
      margin-top: 2px;
      border: 1px solid rgba(15, 23, 42, 0.28);
    }
    .cp-hotspot-grid {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .cp-hotspot-card {
      text-align: left;
      width: 100%;
      background: #ffffff;
      border: 1.5px solid #e2e8f0;
      border-radius: 10px;
      padding: 9px 11px;
      cursor: pointer;
      transition: all 0.14s ease;
      font-family: inherit;
    }
    .cp-hotspot-card:hover {
      border-color: #94a3b8;
      background: #f8fafc;
    }
    .cp-hotspot-card.is-selected {
      border-color: #4f46e5;
      background: #eef2ff;
      box-shadow: 0 2px 8px rgba(79, 70, 229, 0.14);
    }
    .cp-hotspot-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
    }
    .cp-hotspot-name {
      font-size: 0.82rem;
      font-weight: 800;
      color: #0f172a;
    }
    .cp-hotspot-badge {
      font-size: 0.65rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      padding: 2px 7px;
      border-radius: 999px;
      background: #f1f5f9;
      color: #334155;
      border: 1px solid #cbd5e1;
      flex-shrink: 0;
    }
    .cp-hotspot-region {
      font-size: 0.72rem;
      font-weight: 600;
      color: #64748b;
      margin-top: 2px;
    }
    .cp-hotspot-detail {
      margin-top: 7px;
      padding-top: 7px;
      border-top: 1px dashed #cbd5e1;
      font-size: 0.78rem;
      line-height: 1.48;
      color: #1e293b;
    }
    .cp-hotspot-exam {
      margin-top: 5px;
      font-size: 0.72rem;
      font-weight: 700;
      color: #3730a3;
    }
    .cp-takeaway-list {
      margin: 0;
      padding: 0;
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 7px;
    }
    .cp-takeaway-item {
      font-size: 0.79rem;
      line-height: 1.46;
      color: #1e293b;
      padding: 8px 11px;
      border-radius: 9px;
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-left: 3.5px solid #4338ca;
    }
    .cp-discussion-box {
      background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%);
      border: 1px solid #fcd34d;
      border-radius: 10px;
      padding: 10px 12px;
    }
    .cp-discussion-label {
      font-size: 0.68rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #b45309;
      margin-bottom: 4px;
    }
    .cp-discussion-q {
      margin: 0;
      font-size: 0.81rem;
      font-weight: 700;
      color: #78350f;
      line-height: 1.45;
    }
    @media (max-width: 980px) {
      .cp-atlas-body {
        grid-template-columns: 1fr;
        grid-template-rows: minmax(280px, 48vh) 1fr;
      }
      .cp-atlas-sidebar {
        border-left: none;
        border-top: 1.5px solid #cbd5e1;
      }
      .cp-map-stage img {
        max-height: 44vh;
      }
    }
  `;
  document.head.appendChild(style);
}

function resolveDefaultEraId(lessonIndex) {
  if (typeof lessonIndex === 'number' && CP_LESSON_ERA_MAP[lessonIndex]) {
    return CP_LESSON_ERA_MAP[lessonIndex];
  }
  if (
    typeof window !== 'undefined' &&
    typeof window.currentLessonIndex === 'number' &&
    CP_LESSON_ERA_MAP[window.currentLessonIndex]
  ) {
    return CP_LESSON_ERA_MAP[window.currentLessonIndex];
  }
  return 'street_map';
}

function applyStageTransform() {
  const stage = document.getElementById('cp-atlas-map-stage');
  const hud = document.getElementById('cp-atlas-zoom-hud');
  if (stage) {
    stage.style.transform = `translate(${atlasState.tx}px, ${atlasState.ty}px) scale(${atlasState.scale})`;
  }
  if (hud) {
    hud.textContent = `${Math.round(atlasState.scale * 100)}% • Drag to pan • Scroll to zoom • Keys 1–2 switch Street Map / Booth 1889`;
  }
}

function renderAtlasContent() {
  const overlay = document.getElementById('cp-atlas-modal-overlay');
  if (!overlay) return;

  const era = CP_ATLAS_ERAS[atlasState.activeEraId] || CP_ATLAS_ERAS.street_map;
  const imgSrc = getAssetUrl(era.image);
  const hotspots = Array.isArray(era.hotspots) ? era.hotspots : [];
  const activeHotspotId =
    atlasState.selectedHotspotId && hotspots.some((h) => h.id === atlasState.selectedHotspotId)
      ? atlasState.selectedHotspotId
      : hotspots[0]?.id || null;

  const tabsHtml = CP_ERA_ORDER.map((id) => {
    const item = CP_ATLAS_ERAS[id];
    const isActive = id === era.id;
    return `<button type="button" class="cp-era-tab ${isActive ? 'is-active' : ''}" onclick="window.switchCpBritainAtlasEra('${id}')">${item.pillLabel}</button>`;
  }).join('');

  const boothKeyHtml = Array.isArray(era.boothLegend)
    ? `
      <div>
        <div style="font-size: 0.71rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; color: #475569; margin-bottom: 7px;">
          Charles Booth 1889 Colour Key
        </div>
        <div class="cp-booth-key">
          ${era.boothLegend
            .map(
              (row) => `
                <div class="cp-booth-key-row">
                  <span class="cp-booth-swatch" style="background:${row.color};"></span>
                  <div><strong>${row.label}:</strong> ${row.desc}</div>
                </div>
              `
            )
            .join('')}
        </div>
      </div>
    `
    : '';

  const hotspotsHtml = hotspots
    .map((spot) => {
      const selected = spot.id === activeHotspotId;
      return `
        <button type="button" class="cp-hotspot-card ${selected ? 'is-selected' : ''}" onclick="window.selectCpAtlasHotspot('${spot.id}')">
          <div class="cp-hotspot-head">
            <span class="cp-hotspot-name"><i class="fa-solid fa-location-dot" style="color:${era.accent}; margin-right:5px;"></i>${spot.name}</span>
            <span class="cp-hotspot-badge">${spot.badge}</span>
          </div>
          <div class="cp-hotspot-region">${spot.region}</div>
          ${
            selected
              ? `<div class="cp-hotspot-detail">
                  <div>${spot.detail}</div>
                  <div class="cp-hotspot-exam"><i class="fa-solid fa-graduation-cap" style="margin-right:4px;"></i>${spot.examLink}</div>
                </div>`
              : ''
          }
        </button>
      `;
    })
    .join('');

  const takeawaysHtml = era.keyTakeaways
    .map(
      (item) =>
        `<li class="cp-takeaway-item" style="border-left-color: ${era.accent};">${item}</li>`
    )
    .join('');

  overlay.innerHTML = `
    <div class="cp-atlas-shell" role="dialog" aria-modal="true" aria-label="Whitechapel Historic Environment Street Explorer">
      <div class="cp-atlas-topbar">
        <div class="cp-atlas-brand">
          <i class="fa-solid fa-map-location-dot" style="color: #fbbf24; font-size: 1.15rem;"></i>
          <strong style="font-size: 0.92rem; letter-spacing: 0.01em;">Whitechapel Historic Environment Street Explorer</strong>
          <span class="cp-atlas-brand-badge">Section A • 1HI0/10</span>
        </div>
        <div class="cp-atlas-era-tabs" role="tablist">
          ${tabsHtml}
        </div>
        <div class="cp-atlas-actions">
          <button type="button" class="cp-ctrl-btn" onclick="window.zoomCpBritainAtlas(0.25)" title="Zoom In (+)">
            <i class="fa-solid fa-magnifying-glass-plus"></i>
          </button>
          <button type="button" class="cp-ctrl-btn" onclick="window.zoomCpBritainAtlas(-0.25)" title="Zoom Out (-)">
            <i class="fa-solid fa-magnifying-glass-minus"></i>
          </button>
          <button type="button" class="cp-ctrl-btn" onclick="window.resetCpBritainAtlasZoom()" title="Reset View (0)">
            <i class="fa-solid fa-arrows-rotate"></i> Reset
          </button>
          <button type="button" class="cp-ctrl-btn" onclick="window.launchCpTimelineFromAtlas()" title="Open Living Chronology (c1000–Present)">
            <i class="fa-solid fa-timeline" style="color:#fde68a;"></i> Living Timeline
          </button>
          <button type="button" class="cp-ctrl-btn close-btn" onclick="window.closeCpBritainAtlasModal()" title="Close Explorer (Esc)">
            <i class="fa-solid fa-xmark"></i> Close
          </button>
        </div>
      </div>
      <div class="cp-atlas-body">
        <div class="cp-map-viewport" id="cp-atlas-viewport">
          <div class="cp-map-stage" id="cp-atlas-map-stage">
            <img src="${imgSrc}" alt="${era.title}" draggable="false" />
          </div>
          <div class="cp-zoom-hud" id="cp-atlas-zoom-hud">100% • Drag to pan • Scroll to zoom • Keys 1–2 switch Street Map / Booth 1889</div>
        </div>
        <aside class="cp-atlas-sidebar">
          <div>
            <span class="cp-sidebar-era-pill" style="background: ${era.badgeBg}; color: ${era.accent}; border: 1px solid ${era.badgeBorder};">
              ${era.shortDates}
            </span>
            <h3 class="cp-sidebar-title">${era.title}</h3>
            <p class="cp-sidebar-sub">${era.subtitle}</p>
          </div>
          <p class="cp-sidebar-summary">${era.summary}</p>
          ${boothKeyHtml}
          <div>
            <div style="font-size: 0.71rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; color: #475569; margin-bottom: 7px;">
              Key Sites &amp; Source Enquiries (Tap to Inspect)
            </div>
            <div class="cp-hotspot-grid">${hotspotsHtml}</div>
          </div>
          <div>
            <div style="font-size: 0.71rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; color: #475569; margin-bottom: 7px;">
              Section A Exam Mechanisms
            </div>
            <ul class="cp-takeaway-list">${takeawaysHtml}</ul>
          </div>
          <div class="cp-discussion-box">
            <div class="cp-discussion-label"><i class="fa-solid fa-comments"></i> Class Discussion</div>
            <p class="cp-discussion-q">${era.discussionPrompt}</p>
          </div>
        </aside>
      </div>
    </div>
  `;

  bindViewportInteractions();
  applyStageTransform();
}

function bindViewportInteractions() {
  const viewport = document.getElementById('cp-atlas-viewport');
  if (!viewport) return;

  viewport.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.18 : -0.18;
      zoomCpBritainAtlas(delta);
    },
    { passive: false }
  );

  viewport.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    atlasState.isPanning = true;
    atlasState.startX = e.clientX - atlasState.tx;
    atlasState.startY = e.clientY - atlasState.ty;
    viewport.classList.add('is-panning');
    viewport.setPointerCapture(e.pointerId);
  });

  viewport.addEventListener('pointermove', (e) => {
    if (!atlasState.isPanning) return;
    atlasState.tx = e.clientX - atlasState.startX;
    atlasState.ty = e.clientY - atlasState.startY;
    applyStageTransform();
  });

  const endPan = (e) => {
    if (!atlasState.isPanning) return;
    atlasState.isPanning = false;
    viewport.classList.remove('is-panning');
    try {
      viewport.releasePointerCapture(e.pointerId);
    } catch (_) {
      // ignore
    }
  };

  viewport.addEventListener('pointerup', endPan);
  viewport.addEventListener('pointercancel', endPan);
}

export function openCpBritainAtlasModal(options = {}) {
  if (typeof document === 'undefined') return;
  injectCpAtlasStyles();

  let overlay = document.getElementById('cp-atlas-modal-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'cp-atlas-modal-overlay';
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeCpBritainAtlasModal();
    });
    document.body.appendChild(overlay);
  }

  const requestedEra =
    options.eraId && CP_ATLAS_ERAS[options.eraId]
      ? options.eraId
      : resolveDefaultEraId(options.lessonIndex);

  atlasState.activeEraId = requestedEra;
  atlasState.selectedHotspotId = options.hotspotId || null;
  atlasState.scale = 1;
  atlasState.tx = 0;
  atlasState.ty = 0;
  atlasState.isOpen = true;

  renderAtlasContent();
  overlay.classList.add('is-open');
}

export const openWhitechapelAtlasModal = openCpBritainAtlasModal;

export function closeCpBritainAtlasModal() {
  atlasState.isOpen = false;
  const overlay = document.getElementById('cp-atlas-modal-overlay');
  if (overlay) overlay.classList.remove('is-open');
}

export function switchCpBritainAtlasEra(eraId) {
  if (!CP_ATLAS_ERAS[eraId]) return;
  atlasState.activeEraId = eraId;
  atlasState.selectedHotspotId = null;
  atlasState.scale = 1;
  atlasState.tx = 0;
  atlasState.ty = 0;
  renderAtlasContent();
}

export function selectCpAtlasHotspot(hotspotId) {
  atlasState.selectedHotspotId =
    atlasState.selectedHotspotId === hotspotId ? null : hotspotId;
  renderAtlasContent();
}

export function zoomCpBritainAtlas(delta) {
  const next = Math.min(3.5, Math.max(0.75, +(atlasState.scale + delta).toFixed(2)));
  atlasState.scale = next;
  if (next === 1) {
    atlasState.tx = 0;
    atlasState.ty = 0;
  }
  applyStageTransform();
}

export function resetCpBritainAtlasZoom() {
  atlasState.scale = 1;
  atlasState.tx = 0;
  atlasState.ty = 0;
  applyStageTransform();
}

export function launchCpTimelineFromAtlas() {
  closeCpBritainAtlasModal();
  if (typeof window !== 'undefined') {
    if (typeof window.saveUnitReturnOrigin === 'function') {
      window.saveUnitReturnOrigin();
    }
    if (typeof window.switchView === 'function') {
      window.switchView('timeline', 'crime_punishment');
    }
  }
}

export function initCpBritainAtlasHotkeys() {
  if (typeof window === 'undefined' || window.__cpBritainAtlasHotkeysBound) return;
  window.__cpBritainAtlasHotkeysBound = true;

  window.addEventListener('keydown', (e) => {
    const tag = (e.target && e.target.tagName) || '';
    const isTyping =
      tag === 'INPUT' ||
      tag === 'TEXTAREA' ||
      tag === 'SELECT' ||
      (e.target && e.target.isContentEditable);

    if (atlasState.isOpen) {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeCpBritainAtlasModal();
      } else if (!isTyping && (e.key === '+' || e.key === '=')) {
        e.preventDefault();
        zoomCpBritainAtlas(0.25);
      } else if (!isTyping && e.key === '-') {
        e.preventDefault();
        zoomCpBritainAtlas(-0.25);
      } else if (!isTyping && e.key === '0') {
        e.preventDefault();
        resetCpBritainAtlasZoom();
      } else if (!isTyping && ['1', '2'].includes(e.key)) {
        const idx = parseInt(e.key, 10) - 1;
        if (CP_ERA_ORDER[idx]) {
          e.preventDefault();
          switchCpBritainAtlasEra(CP_ERA_ORDER[idx]);
        }
      }
      return;
    }

    if (isTyping || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'm' || e.key === 'M') {
      if (window.currentUnitId === 'crime_punishment') {
        e.preventDefault();
        openCpBritainAtlasModal();
      }
    }
  });
}

if (typeof window !== 'undefined') {
  window.openCpBritainAtlasModal = openCpBritainAtlasModal;
  window.openWhitechapelAtlasModal = openWhitechapelAtlasModal;
  window.closeCpBritainAtlasModal = closeCpBritainAtlasModal;
  window.switchCpBritainAtlasEra = switchCpBritainAtlasEra;
  window.selectCpAtlasHotspot = selectCpAtlasHotspot;
  window.zoomCpBritainAtlas = zoomCpBritainAtlas;
  window.resetCpBritainAtlasZoom = resetCpBritainAtlasZoom;
  window.launchCpTimelineFromAtlas = launchCpTimelineFromAtlas;
}
