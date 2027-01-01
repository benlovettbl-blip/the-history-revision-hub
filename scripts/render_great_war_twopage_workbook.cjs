/**
 * scripts/render_great_war_twopage_workbook.cjs
 *
 * CORE KS3 EDITION v2 — DECLARATIVE UNIT CONFIG + UNEXPECTED MUSEUM
 * Unit: Year 9 — Causes of the Great War (1871–1914) (`great_war`)
 * Engine: `scripts/components/render_core_ks3_workbook.cjs` (`data-core-ks3-engine="v2"`)
 *
 * 16-Page Architecture (4 Folded A3 Sheets, Zero Filler):
 *  - Page 1 (Front Cover): Dual-Perspective Archival Diptych (Windsor 1910 + Paris Mobilisation Aug 1914)
 *  - Pages 2–7 (Enquiries 1–3 × 2 Facing Pages):
 *      * Left Verso (pp. 2, 4, 6): Single-Page Lesson Notes (5-Stage Roadmap, Worked Stage 1 on p. 2,
 *        35mm Cue Margin + 23 × 8.5mm open lines + 6-term Key Words Checklist)
 *      * Right Recto (pp. 3, 5, 7 — Fluid Content-First, >= 9.0pt, Zero Bottom Write-Up Strips):
 *          - Enq 1 (p. 3): Open 4-Anchor Causation Web + Q-Only Open-Canvas & Source B (Alsace-Lorraine Protest 1871) QR
 *          - Enq 2 (p. 5): Borderless Scramble & Moroccan Tension Living Graph + Samuel Maharero (1904) & Greedy Boy QR
 *          - Enq 3 (p. 7): Historians’ Debate Audit Table + Puck (1909) No Limit Tour QR
 *  - Pages 8–9 (Sheet 4 Physical Centrefold — Full Colour):
 *      * Anton von Werner (1871 Versailles) vs Albert Bettannier (1887 La Tache Noire) + Zero-Spoiler Clues & Tours A/B
 *  - Pages 10–13 (Enquiries 4–5 × 2 Facing Pages):
 *      * Enq 4 (p. 11): 100% Blank d3-geo 1914 Europe & Balkans Mono Map + 1879 Dual Alliance Article I & Boiling Point QR
 *      * Enq 5 (p. 13): Centrepiece Sarajevo Police Route Map Halo + 6 July 1914 Blank Cheque & Final Verdict
 *  - Page 14: Unexpected Museum Finale (6 genuinely unseen commercial-cleared material-culture objects)
 *  - Page 15: Single Open Unlabelled Extended Response & Class Notes Page (30 × 8.5mm lines)
 *  - Page 16: Shared v3 KS3 Editorial Outside Back Cover (Home Read-Aloud Passport & Band Tracker)
 */

const fs = require('fs');
const path = require('path');
const {
  compileCoreKs3Workbook,
  buildCoreKs3Html,
  esc,
} = require('./components/render_core_ks3_workbook.cjs');

const ROOT_DIR = path.resolve(__dirname, '..');

function getInlineSvg(relPath) {
  const clean = String(relPath).replace(/^\/+/, '');
  const abs = path.join(ROOT_DIR, 'public', clean);
  if (fs.existsSync(abs)) {
    return fs.readFileSync(abs, 'utf8').replace(/<\?xml[^>]*\?>\s*/i, '');
  }
  return '';
}

function renderGwCustomTaskBody(cfg, r, helpers) {
  const { renderBottomSourceQrBlock, renderOpenCanvasPromptBank } = helpers;
  const arch = r.archetype;

  // Enq 2 (p. 5): Borderless Scramble & Moroccan Tension Living Graph + Step 2 Open-Canvas (Maharero 1904 + Berlin 1885 QR)
  if (arch === 'living_graph') {
    const events = r.events || [];
    const bs = r.bottomSource || {};
    return `
      <div style="margin-bottom: 4px; flex-shrink: 0;">
        <div class="core-step-head">Step 1 • Plot European Tension (0–10), Connect the Line &amp; ${esc(r.pinStepLabel || 'Circle the 1906 Turning Point')}</div>
        <svg viewBox="0 0 920 288" style="width: 100%; height: 60mm; display: block;">
          ${Array.from({ length: 11 })
            .map((_, idx) => {
              const val = 10 - idx;
              const y = 14 + idx * 22;
              const isEven = val % 2 === 0;
              const customY = (r.yAxisLabels && r.yAxisLabels[String(val)]) || String(val);
              return `
                <line x1="168" y1="${y}" x2="900" y2="${y}" stroke="#000000" stroke-width="${val === 0 ? '2' : isEven ? '0.9' : '0.45'}" ${val === 0 ? '' : isEven ? 'stroke-dasharray="4 3"' : 'stroke-dasharray="2 4"'}/>
                <text x="160" y="${y + 3.5}" font-family="Inter,sans-serif" font-size="${isEven ? '11' : '9'}" font-weight="${isEven ? '800' : '600'}" text-anchor="end" fill="#000000">${esc(customY)}</text>`;
            })
            .join('')}
          <line x1="168" y1="10" x2="168" y2="236" stroke="#000000" stroke-width="2.2"/>
          <text x="16" y="126" font-family="Inter,sans-serif" font-size="11" font-weight="900" text-anchor="middle" transform="rotate(-90 16,126)" fill="#000000">${esc(r.yAxisTitle || 'EUROPEAN TENSION (0–10)')}</text>
          ${events
            .map((ev, idx) => {
              const x = 240 + idx * 148;
              return `
                <line x1="${x}" y1="14" x2="${x}" y2="242" stroke="#000000" stroke-width="1.1"/>
                <circle cx="${x}" cy="234" r="3.4" fill="#000000"/>
                <text x="${x}" y="257" font-family="Inter,sans-serif" font-size="11.5" font-weight="900" text-anchor="middle" fill="#000000">${esc(ev.stage)}</text>
                <text x="${x}" y="275" font-family="Inter,sans-serif" font-size="10.5" font-weight="700" text-anchor="middle" fill="#000000">${esc(ev.label)}</text>`;
            })
            .join('')}
        </svg>
      </div>
      ${renderOpenCanvasPromptBank({
        heading: bs.heading || 'Step 2 • Written Questions & Berlin Cartoon Tour',
        accessNote: bs.accessNote || 'Inspect Punch 1885 cartoon on Whiteboard or scan QR at home',
        extract: bs.extract ? { text: bs.extract, attribution: bs.attribution } : null,
        prompts: [
          { tag: 'Q1', title: bs.q1Title || 'Berlin Rules vs Colonial Reality', text: bs.q1Text || '' },
          { tag: 'Q2', title: bs.q2Title || 'Algeciras & Agadir Backfire (1906–11)', text: bs.q2Text || '' },
        ],
        qr: { tourId: bs.tourId, qrLabel: bs.qrLabel || 'Berlin Tour' },
        canvasLegendLeft: 'Q',
        initialRows: 6,
      })}`;
  }

  // Enq 4 (p. 11): 100% Blank d3-geo 1914 Europe & Balkans Outline Map + Step 2 Open-Canvas (1879 Treaty + Boiling Point QR)
  if (arch === 'd3_geo_significance_matrix') {
    const mapSvg = getInlineSvg(
      r.svg_url || '/images/great_war/maps/gw1_map_l4_europe_blank_outline_mono.svg',
    );
    const bs = r.bottomSource || {};
    return `
      <div style="margin-bottom: 4px; flex-shrink: 0;">
        <div class="core-step-head">${esc(r.mapTitle || 'Step 1 • Blank 1914 Europe Map (Shade Blocs & Label Flashpoints)')}</div>
        ${r.mapPrompt ? `<div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 700; margin-bottom: 3px;">${esc(r.mapPrompt)}</div>` : ''}
        <div style="width: 100%; overflow: hidden; display: flex; justify-content: center;">
          ${mapSvg.replace('<svg ', '<svg style="width: 96mm; height: 71mm; display: block;" ')}
        </div>
      </div>
      ${renderOpenCanvasPromptBank({
        heading: bs.heading || 'Step 2 • Dual Alliance Clause & Balkan Powder Keg Tour',
        accessNote: bs.accessNote || 'Inspect “The Boiling Point” (1912) on Whiteboard or scan QR',
        extract: bs.extract ? { text: bs.extract, attribution: bs.attribution } : null,
        prompts: [
          { tag: 'Q1', title: bs.q1Title || 'The 1879 Treaty Trap', text: bs.q1Text || '' },
          { tag: 'Q2', title: bs.q2Title || 'Bosnia (1908) & Balkan Wars (1912–13)', text: bs.q2Text || '' },
        ],
        qr: { tourId: bs.tourId, qrLabel: bs.qrLabel || 'Balkans Tour' },
        canvasLegendLeft: 'Q',
        initialRows: 5,
      })}`;
  }

  // Enq 1 (chronological_causal_web), Enq 3 (historian_extract_audit), Enq 5 (centrepiece_source_halo) render natively via shared engine.
  return '';
}

const GW_CONFIG = {
  unitId: 'great_war',
  totalPages: 16,
  lessonCount: 5,
  dateRange: '1871–1914',
  unitTitle: 'Causes of the Great War',
  subtitle: 'German Unification, Weltpolitik, Dreadnoughts, Rival Alliances & The July Crisis',
  versoKickerMeta: 'Key Stage 3 History • Causes of the Great War (1871–1914)',
  overviewHeading: 'Why Did European Peace Collapse in August 1914?',
  secondOverviewPara:
    'Across five enquiries and a full-colour 1871–1887 art gallery, weigh forty years of borders, empires, warships, and alliances against five lethal weeks in summer 1914.',
  versoNoteRows: 23,
  showSharedWriteUpWithMuseum: false,
  showSharedWriteUpSpread: false,
  showRightPageWriteUpStrip: false,
  getLessonBasePage: (idx) => [2, 4, 6, 10, 12][idx],

  coverDiptych: {
    layout: 'stacked',
    left: {
      badge: '1. Nine Sovereigns at Windsor (1910)',
      imagePath: '/images/great_war/gw1_gr0_nine_sovereigns_windsor_1910.jpg',
      alt: 'Nine European monarchs gathered together at Windsor Castle for King Edward VII’s funeral, May 1910',
      pos: 'center 25%',
    },
    right: {
      badge: '2. Mobilisation Trains, Paris (Aug 1914)',
      imagePath: '/images/great_war/gw1_l5_b3_mobilisation_trains_august_1914.jpg',
      alt: 'French soldiers waving from troop train windows at Gare de l’Est, Paris, August 1914',
      pos: 'center 48%',
    },
    creditLine: 'Royal Cousins at Windsor (1910, PD) • Mobilisation Trains, Gare de l’Est (Aug 1914, BnF PD)',
  },

  workedStage1Model: [
    {
      cue: 'Example [1.1] pre-1871',
      note: '39 German states split; Prussia’s 1834 Zollverein linked trade',
    },
    {
      cue: 'Sep 1862 Bismarck?',
      note: '“Iron and blood”, not votes — overrode parliament with Krupp steel + rail',
    },
    {
      cue: '1864 & 1866 wars?',
      note: 'Crushed Denmark & Austria → Prussia ruled N. Germany; France next',
    },
  ],

  centrefold: {
    afterLessonIndex: 3,
    coverDirectoryTitle: 'Centrefold Art Gallery & Audio Tours: Werner (1871) vs Bettannier (1887)',
    coverDirectorySub: 'Look → Listen (Audio Tours A & B) → Compare triumph in Berlin with memory in France.',
    left: {
      pageNum: 8,
      lessonNum: 1,
      kicker: 'Sheet 4 Centrefold (Left) • Artwork A: 1871/1885 • Imperial History Painting',
      heading: 'Look → Listen → Annotate: Proclamation at Versailles (1871)',
      imagePath: '/units/great_war/assets/werner_versailles_1871_highres.jpg',
      imageAlt: 'Anton von Werner, Proclamation of the German Empire at Versailles, 18 January 1871',
      captionHtml:
        '<strong>Anton von Werner</strong>, <em>Proclamation of the German Empire in the Hall of Mirrors</em> (1885 version, Bismarck Museum, PD)',
      clues: [
        { title: 'Clue 1 (White Jacket)', detail: 'Who stands near the centre step holding a document above tall black boots?' },
        { title: 'Clue 2 (Surroundings)', detail: 'What do the gilded arches, mirrors, and raised swords reveal about the setting?' },
        { title: 'Clue 3 (Left Dais)', detail: 'Notice how tall the bearded Emperor in dark uniform stands above the cheering princes below him.' },
      ],
      tourId: 'gw1_cf_versailles_1871',
      tourLabel: 'A',
      narratorLabel: 'Play on Whiteboard or scan at home',
      tourShortTitle: 'Versailles (1871)',
      contextHeading: 'Commissioned Context (1871–1885)',
      contextHtml:
        'Prussian court artist <strong>Anton von Werner</strong> witnessed 18 January 1871 inside France’s royal <strong>Palace of Versailles</strong>.',
      prompt1: 'Step 2 Notes (Artwork A • 1871): Which visual choices celebrate Prussian power while humiliating France?',
      prompt2: 'Step 3A • Hidden Tension: Using your notes on Page 2, why did staging this proclamation in Versailles create lasting danger?',
      footerQuip: 'Physical Centrefold (Left) • Compare directly with Albert Bettannier’s 1887 classroom painting on Page 9.',
    },
    right: {
      pageNum: 9,
      lessonNum: 1,
      kicker: 'Sheet 4 Centrefold (Right) • Artwork B: 1887 • Republican Classroom Painting',
      heading: 'Look → Listen → Compare: La Tache Noire — The Black Spot (1887)',
      imagePath: '/units/great_war/assets/la_tache_noire_1887.jpg',
      imageAlt: 'Albert Bettannier, La Tache Noire (The Black Spot), 1887 classroom oil painting',
      captionHtml:
        '<strong>Albert Bettannier</strong>, <em>La Tache Noire</em> (1887, Musée de la Cour d’Or, Metz Métropole, PD)',
      clues: [
        { title: 'Clue 1 (Wall Map)', detail: 'Look along the eastern border on the map where the teacher’s wooden pointer touches.' },
        { title: 'Clue 2 (Uniform & Drum)', detail: 'Why does a young schoolboy wear a dark military coat and stand beside a drum?' },
        { title: 'Clue 3 (Sunlight & Gaze)', detail: 'Follow every pupil’s eyes across the desks—and notice who wears a ribbon of honour.' },
      ],
      tourId: 'gw1_cf_tache_noire_1887',
      tourLabel: 'B',
      narratorLabel: 'Play on Whiteboard or scan at home',
      tourShortTitle: 'La Tache Noire (1887)',
      contextHeading: 'Archival Context (1887)',
      contextHtml:
        'Sixteen years after losing territory in 1871, Lorraine-born artist <strong>Albert Bettannier</strong> painted how French schools kept memory alive.',
      prompt1: 'Step 2 Notes (Artwork B • 1887): Record three classroom details showing how children were prepared for future conflict:',
      prompt2: 'Step 3B • Centrefold Compare (1871 vs 1887): Why do historians need BOTH paintings to understand Franco-German hatred before 1914?',
      prompt2Hint: 'Compare: Setting (Palace vs Classroom) • Triumph vs Mourning • Target Audience',
      footerQuip: 'Physical Centrefold (Right) • Carry this 1871–1887 rivalry into Enquiries 4–5 (pp. 10–13).',
    },
  },

  customTaskBody: renderGwCustomTaskBody,

  backCover: {
    yearLabel: 'KEY STAGE 3 DEPTH STUDY • 1871–1914',
    anchorDates: [
      { date: '1871', event: 'Versailles Empire & Alsace-Lorraine Seized' },
      { date: '1884–1890', event: 'Berlin Conference & Wilhelm II Launches Weltpolitik' },
      { date: '1905–1911', event: 'Moroccan Crises (Tangier, Algeciras & Agadir)' },
      { date: '1906–1909', event: 'HMS Dreadnought Launched & “We Want Eight!” Panic' },
      { date: '1908–1913', event: 'Bosnian Annexation & Balkan Wars Double Serbia' },
      { date: 'Jun–Aug 1914', event: 'Sarajevo, Blank Cheque, Belgium & War (4 Aug)' },
    ],
  },
};

function compileWorkbookHtml() {
  return buildCoreKs3Html(GW_CONFIG);
}

async function compileGreatWarWorkbook() {
  return compileCoreKs3Workbook(GW_CONFIG);
}

if (require.main === module) {
  compileGreatWarWorkbook().catch((err) => {
    console.error('[FATAL]', err);
    process.exit(1);
  });
}

module.exports = {
  compileGreatWarWorkbook,
  compileWorkbookHtml,
};
