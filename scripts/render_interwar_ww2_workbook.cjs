/**
 * scripts/render_interwar_ww2_workbook.cjs
 *
 * CORE KS3 EDITION v2 — DECLARATIVE UNIT CONFIG + UNEXPECTED MUSEUM
 * Unit: Year 9 — Interwar Dictatorships & The Second World War (1919–1945)
 * Engine: `scripts/components/render_core_ks3_workbook.cjs` (`data-core-ks3-engine="v2"`)
 *
 * 16-Page Architecture (4 A3 Sheets, Zero Filler):
 *  - Page 1 (Front Cover): Dual-Perspective Archival Diptych (RAF Spitfire 1940 + Indian 14th Army 1944)
 *  - Pages 2–13 (6 Enquiries × 2 Facing Pages):
 *      * Left Verso: Single-Page Lesson Notes (5-Stage Roadmap, Worked Stage 1 lines 1–3 on Enq 1 p. 2,
 *        35mm Cue Margin + 23 × 8.5mm open lines + 6-term Key Words Checklist)
 *      * Right Recto (Fluid Content-First, >= 9.0pt, Zero Bottom Write-Up Strips):
 *          - Enq 1 (p. 3):  3-Regime Matrix + Bottom Source/QR (Partridge Punch Cartoon, Feb 1933)
 *          - Enq 2 (p. 5):  Historians' Debate (1940 "Guilty Men" vs Modern Cabinet Archives)
 *          - Enq 3 (p. 7):  Centrepiece Annotation Halo (Aldwych 1940 + 46s Audio-Tour QR + Churchill)
 *          - Enq 4 (p. 9):  Open Unboxed 4-Anchor Causation Web + Atlantic What-If Check
 *          - Enq 5 (p. 11): d3-geo Commonwealth Map + Victory/Price Split + 1944 Burma Audio-Tour QR
 *          - Enq 6 (p. 13): Solemn 3-Ring Shockwave Audit + Potsdam 1945 Source/QR
 *  - Page 14: Unexpected Museum Finale (6 unseen commercial-cleared material-culture artefacts)
 *  - Page 15: Single Open Unlabelled Response & Notes Page (30 × 8.5mm lines)
 *  - Page 16: Shared v3 KS3 Editorial Outside Back Cover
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

function renderIww2CustomTaskBody(cfg, r, helpers) {
  const { renderRuledLines, renderBottomSourceQrBlock, renderOpenCanvasPromptBank } = helpers;
  const arch = r.archetype;

  // Enq 1 (p. 3): Clean 3-row 3-Regime Matrix + Bottom Primary Source/QR Block (Punch Feb 1933)
  if (arch === 'regime_comparison_matrix') {
    const cols = r.columns || ['Dimension', 'Mussolini’s Italy', 'Stalin’s USSR', 'Hitler’s Germany'];
    const rows = r.rows || [];
    return `
      <div style="margin-bottom: 5px;">
        <div class="core-step-head">Step 1 &bull; Complete the 3-Regime Matrix From Your Lesson Notes</div>
        <table class="core-table">
          <thead>
            <tr>
              <th style="width: 34mm;">${esc(cols[0])}</th>
              <th>${esc(cols[1])}</th>
              <th>${esc(cols[2])}</th>
              <th>${esc(cols[3])}</th>
            </tr>
          </thead>
          <tbody>
            ${rows
              .map(
                (row) => `
              <tr>
                <td style="font-weight: 900; font-size: 9.1pt;">${esc(row.label)}</td>
                <td class="${row.c1 ? '' : 'line-cell'}" style="${row.c1 ? 'font-weight: 700;' : ''}">
                  ${row.c1 ? `<strong>Example:</strong> ${esc(row.c1)}` : renderRuledLines(2, false)}
                </td>
                <td class="${row.c2 ? '' : 'line-cell'}" style="${row.c2 ? 'font-weight: 700;' : ''}">
                  ${row.c2 ? `<strong>Example:</strong> ${esc(row.c2)}` : renderRuledLines(2, false)}
                </td>
                <td class="${row.c3 ? '' : 'line-cell'}" style="${row.c3 ? 'font-weight: 700;' : ''}">
                  ${row.c3 ? `<strong>Example:</strong> ${esc(row.c3)}` : renderRuledLines(2, false)}
                </td>
              </tr>`,
              )
              .join('')}
          </tbody>
        </table>
      </div>
      ${renderBottomSourceQrBlock(r.bottomSource)}`;
  }

  // Enq 5 (p. 11): 3-Zone Open-Canvas — d3-geo Global Commonwealth Map + Step 2 Q1/Q2/Q3 + 1944 Audio-Tour QR
  if (arch === 'd3_geo_significance_matrix') {
    const mapSvg = getInlineSvg('/images/interwar_ww2/maps/iww2_enq5_commonwealth_theatres_mono.svg');
    const cols = r.splitColumns || [];
    const bs = r.bottomSource || {};
    return `
      <div style="margin-bottom: 4px; flex-shrink: 0;">
        <div class="core-step-head">Step 1 &bull; Global Commonwealth War Map (Trace Troop &amp; Supply Routes)</div>
        ${r.mapPrompt ? `<div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 700; margin-bottom: 2px;">${esc(r.mapPrompt)}</div>` : ''}
        <div style="width: 100%; overflow: hidden;">
          <div style="width: 100%; max-height: 56mm; display: flex; justify-content: center;">
            ${mapSvg.replace('<svg ', '<svg style="width: 100%; height: 55mm; display: block;" ')}
          </div>
        </div>
      </div>
      ${renderOpenCanvasPromptBank({
        heading: 'Step 2 • Written Questions',
        accessNote: 'Inspect 1944 photo on Whiteboard or scan QR',
        prompts: [
          { tag: 'Q1', title: (cols[0] && cols[0].heading) || 'Vital to Allied Victory', text: (cols[0] && cols[0].prompt) || '' },
          { tag: 'Q2', title: (cols[1] && cols[1].heading) || 'Price of War & Independence', text: (cols[1] && cols[1].prompt) || '' },
          { tag: 'Q3', title: 'Indian & 81st West African Troops (India, 1944)', text: bs.prompt || '' },
        ],
        qr: { tourId: bs.tourId, qrLabel: bs.qrLabel || 'Audio Tour' },
        canvasLegendLeft: 'Q',
        canvasLegendRight: 'Your Written Answers • Label Q1, Q2, Q3 in the Margin',
        canvasLegendHint: 'Use your Lesson Notes on Page 10',
        initialRows: 6,
      })}`;
  }

  // Enq 6 (p. 13): Solemn 3-Ring Concentric Shockwave Audit + Bottom Potsdam Source/QR Block
  if (arch === 'consequence_shockwave_audit') {
    const rings = r.rings || [];
    return `
      <div style="margin-bottom: 5px;">
        <div class="core-step-head">Step 1 &bull; Concentric Shockwave Ripples (Log Immediate, Post-War &amp; Long-Term Ripples)</div>
        <div style="display: grid; grid-template-columns: 54mm 1fr; gap: 10px; align-items: center;">
          <div>
            <svg viewBox="0 0 210 210" style="width: 52mm; height: auto; display: block; margin: 0 auto;">
              <circle cx="105" cy="105" r="98" fill="#ffffff" stroke="#000000" stroke-width="1.3" stroke-dasharray="4 3"/>
              <circle cx="105" cy="105" r="65" fill="#f8fafc" stroke="#000000" stroke-width="1.5"/>
              <circle cx="105" cy="105" r="32" fill="#000000"/>
              <text x="105" y="102" text-anchor="middle" font-family="Inter, sans-serif" font-size="8.2" font-weight="900" fill="#ffffff">AUG 1945</text>
              <text x="105" y="113" text-anchor="middle" font-family="Inter, sans-serif" font-size="7.0" font-weight="700" fill="#ffffff">ATOMIC DAWN</text>
              <text x="105" y="56" text-anchor="middle" font-family="Inter, sans-serif" font-size="7.0" font-weight="900" fill="#000000">RING 1: IMMEDIATE</text>
              <text x="105" y="25" text-anchor="middle" font-family="Inter, sans-serif" font-size="7.0" font-weight="900" fill="#000000">RING 2: 1945–1949</text>
              <text x="105" y="189" text-anchor="middle" font-family="Inter, sans-serif" font-size="7.0" font-weight="800" fill="#000000">RING 3: 1949+ LEGACY</text>
            </svg>
          </div>
          <div style="display: flex; flex-direction: column; gap: 5px;">
            ${rings
              .map(
                (rg) => `
              <div>
                <div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 900;">${esc(rg.ring)}</div>
                <div data-pupil-text="true" class="core-pupil-copy" style="margin-bottom: 1px;">${esc(rg.prompt)}</div>
                ${renderRuledLines(3, false)}
              </div>`,
              )
              .join('')}
          </div>
        </div>
      </div>
      ${renderBottomSourceQrBlock(r.bottomSource)}`;
  }

  // Enq 2 (historian_extract_audit), Enq 3 (centrepiece_source_halo), Enq 4 (chronological_causal_web)
  // render natively via shared Core KS3 Edition v2 engine.
  return '';
}

const IWW2_CONFIG = {
  unitId: 'interwar_ww2',
  totalPages: 16,
  dateRange: '1919–1945',
  unitTitle: 'Interwar Dictatorships & The Second World War',
  subtitle: 'From Fascism, Stalinism & Appeasement to Britain 1940, Global Commonwealth Forces & the Atomic Dawn',
  versoKickerMeta: 'Key Stage 3 History • Interwar Dictatorships & WWII (1919–1945)',
  overviewHeading: 'Why Did Europe’s Peace Collapse Into Global War?',
  secondOverviewPara:
    'Connecting 1919 Paris to 1945’s Cold War, these six enquiries ask how ordinary civilians, codebreakers, and 2.5 million Commonwealth volunteers shaped victory.',
  versoNoteRows: 23,
  showSharedWriteUpSpread: false,
  showRightPageWriteUpStrip: false,

  coverDiptych: {
    layout: 'stacked',
    left: {
      badge: '1. RAF Spitfire & Crew (1940)',
      imagePath: '/images/interwar_ww2/l03_b3_spitfire_raf.jpg',
      alt: 'RAF Fighter Command Spitfire pilot and ground crew in 1940',
      pos: 'center 22%',
    },
    right: {
      badge: '2. Indian 14th Army, Burma (1944)',
      imagePath: '/images/interwar_ww2/l05_banner_indian_army_burma_1944.jpg',
      alt: 'Indian Army Fourteenth Army soldiers in Burma, 1944',
      pos: 'center 22%',
    },
    creditLine: 'RAF Fighter Command Spitfire (1940, IWM PD) • Indian 14th Army Volunteers in Burma (1944, IWM PD)',
  },

  workedStage1Model: [
    {
      cue: 'Example [1.1] Italy',
      note: 'War anger + strikes → fear of socialist revolt',
    },
    {
      cue: 'Blackshirt role?',
      note: '30,000 marched on Rome Oct 1922; king named Mussolini PM',
    },
    {
      cue: '1925 outcome?',
      note: 'Banned rival parties & free press → Europe’s 1st Fascist state',
    },
  ],

  customTaskBody: renderIww2CustomTaskBody,

  backCover: {
    yearLabel: 'KEY STAGE 3 DEPTH STUDY • 1919–1945',
    anchorDates: [
      { date: 'Oct 1922', event: 'Mussolini’s March on Rome; Oct 1929 Wall Street Crash hits Europe' },
      { date: 'Mar 1933', event: 'Enabling Act ends Weimar democracy; Sept 1938 Munich Agreement' },
      { date: '1–3 Sept 1939', event: 'Germany invades Poland after Nazi–Soviet Pact; Britain declares war' },
      { date: 'May–Sept 1940', event: 'Dunkirk rescues 338,000; RAF, WAAF & Allies win Battle of Britain' },
      { date: 'Feb 1943 & 1944', event: 'Stalingrad (91k surrender), Kohima-Imphal & 6 June D-Day turn the war' },
      { date: 'Aug–Sept 1945', event: 'Hiroshima, Nagasaki & Potsdam end WWII and open the Cold War' },
    ],
  },
};

function compileWorkbookHtml() {
  return buildCoreKs3Html(IWW2_CONFIG);
}

async function compileInterwarWw2Workbook() {
  return compileCoreKs3Workbook(IWW2_CONFIG);
}

if (require.main === module) {
  compileInterwarWw2Workbook().catch((err) => {
    console.error('[FATAL]', err);
    process.exit(1);
  });
}

module.exports = {
  compileInterwarWw2Workbook,
  compileWorkbookHtml,
};
