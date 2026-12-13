/**
 * scripts/render_medieval_world_connected_workbook.cjs
 *
 * CORE KS3 EDITION v2 — DECLARATIVE UNIT CONFIG + UNEXPECTED MUSEUM
 * Unit: KS3 Depth Study — The Medieval World Connected (c. 900–1500)
 * Engine: `scripts/components/render_core_ks3_workbook.cjs` (`data-core-ks3-engine="v2"`)
 *
 * 16-Page Architecture (4 A3 Sheets, Zero Filler):
 *  - Page 1 (Front Cover): Dual-Perspective Archival Diptych (Arabian Sea Dhow 1237 + Great Zimbabwe Stone Enclosure)
 *  - Pages 2–13 (6 Enquiries × 2 Facing Pages):
 *      * Left Verso: Single-Page Lesson Notes (5-Stage Roadmap, Worked Stage 1 lines 1–3 on Enq 1 p. 2,
 *        35mm Cue Margin + 23 × 8.5mm open lines + 6-term Key Words Checklist)
 *      * Right Recto (Fluid Content-First, >= 9.0pt, Zero Bottom Write-Up Strips):
 *          - Enq 1 (p. 3):  3-City Comparison Matrix (Baghdad, Cairo, Córdoba) + Mechanism Synthesis ([1.4–1.5])
 *          - Enq 2 (p. 5):  Silk Roads Myth-Bust & Mongol Paradox Split + Al-Idrisi (1154) Audio-Tour QR
 *          - Enq 3 (p. 7):  Clashing Experiences (1095–1099) + Disunity Check + Clermont/Mainz Source C QR
 *          - Enq 4 (p. 9):  Historians' Debate (Runciman vs Cobb) + Luttrell Duel Myth-Buster Source D QR
 *          - Enq 5 (p. 11): Centrepiece Annotation Halo (Catalan Atlas c. 1375) + Al-Umari & Ibn Battuta + Mali QR
 *          - Enq 6 (p. 13): Frameless d3-geo Afro-Eurasia Map + London Psalter (1265) vs Fra Mauro (1450) Tour QR
 *  - Page 14: Unexpected Museum Finale (6 unseen CC0 material-culture artefacts + spoiler-free Find #6 clues)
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

function renderMwcCustomTaskBody(cfg, r, helpers) {
  const { renderRuledLines, renderBottomSourceQrBlock, renderOpenCanvasPromptBank } = helpers;
  const arch = r.archetype;

  // Enq 1 (p. 3): Clean 3-row 3-City Matrix + Mechanism Synthesis on Open 8.5mm Lines
  if (arch === 'regime_comparison_matrix') {
    const cols = r.columns || ['Dimension', 'Abbasid Baghdad', 'Fatimid Cairo (969+)', 'Umayyad Córdoba (929–1031)'];
    const rows = r.rows || [];
    return `
      <div style="margin-bottom: 6px;">
        <div class="core-step-head">Step 1 &bull; Compare Baghdad, Cairo &amp; C&oacute;rdoba From Your Lesson Notes</div>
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
                  ${row.c1 ? `<strong>Example:</strong> ${esc(row.c1)}` : renderRuledLines(3, false)}
                </td>
                <td class="${row.c2 ? '' : 'line-cell'}" style="${row.c2 ? 'font-weight: 700;' : ''}">
                  ${row.c2 ? `<strong>Example:</strong> ${esc(row.c2)}` : renderRuledLines(3, false)}
                </td>
                <td class="${row.c3 ? '' : 'line-cell'}" style="${row.c3 ? 'font-weight: 700;' : ''}">
                  ${row.c3 ? `<strong>Example:</strong> ${esc(row.c3)}` : renderRuledLines(3, false)}
                </td>
              </tr>`,
              )
              .join('')}
          </tbody>
        </table>
      </div>
      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div class="core-step-head">${esc(r.synthesisHeading || 'Step 2 • Mechanism Analysis: Why Rivalry Did Not Stop Connection')}</div>
        <div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 800; margin-bottom: 2px;">
          ${esc(r.synthesisPrompt || r.question || '')}
        </div>
        ${renderRuledLines(6, false, true)}
      </div>`;
  }

  // Enq 2 (p. 5): 3-Zone Open-Canvas Option 1 — Step 1 Frankopan vs Hansen Active Tick + Step 2 Q1/Q2/Q3 + Al-Idrisi QR
  if (arch === 'consequence_shockwave_audit') {
    const cols = r.splitColumns || [];
    const views = r.intendedVsUnintended || [];
    const bs = r.bottomSource || {};
    return `
      ${
        views.length >= 2
          ? `<div style="margin-bottom: 4px; flex-shrink: 0;">
               <div class="core-step-head">Step 1 &bull; Two Historians on &ldquo;The Silk Road&rdquo; (Tick &amp; Underline)</div>
               <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 4px;">
                 ${views
                   .slice(0, 2)
                   .map(
                     (v) => `<div style="border-left: 3px solid #000000; padding-left: 8px;">
                       <div data-pupil-text="true" style="font-size: 9.1pt; font-weight: 900; color: #000000;">${esc(v.label)}</div>
                       <div data-pupil-text="true" class="core-extract-lora" style="font-size: 9.2pt; line-height: 1.34;">${esc(v.note)}</div>
                     </div>`,
                   )
                   .join('')}
               </div>
               <div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 800; padding: 3px 6px; border: 1.1px solid #000000; background: #f8fafc;">
                 Tick who your Page 4 notes back more: &nbsp;&#9744; Frankopan (Global Highway) &nbsp;&nbsp;&#9744; Hansen (Local Relays &amp; Sea Routes) &nbsp;&nbsp;&#9744; Both &mdash; underline one phrase to use in Q3.
               </div>
             </div>`
          : ''
      }
      ${renderOpenCanvasPromptBank({
        heading: 'Step 2 • Written Questions',
        accessNote: 'Inspect Al-Idrisi (1154) on Whiteboard or scan QR',
        prompts: [
          { tag: 'Q1', title: (cols[0] && cols[0].heading) || 'Why “One Silk Road” Misleads', text: (cols[0] && cols[0].prompt) || '' },
          { tag: 'Q2', title: (cols[1] && cols[1].heading) || 'The Mongol Paradox', text: (cols[1] && cols[1].prompt) || '' },
          { tag: 'Q3', title: 'Al-Idrisi’s Tabula Rogeriana (1154)', text: bs.prompt || '' },
        ],
        qr: { tourId: bs.tourId, qrLabel: bs.qrLabel || 'Al-Idrisi Tour' },
        canvasLegendLeft: 'Q',
        canvasLegendRight: 'Your Written Answers • Label Q1, Q2, Q3 in the Margin',
        canvasLegendHint: 'Use your Lesson Notes on Page 4',
        initialRows: 6,
      })}`;
  }

  // Enq 3 (p. 7): 3-Zone Open-Canvas — Step 1 Clashing Experiences (1095–1099) + Step 2 Q1/Q2 + Clermont vs Mainz QR
  if (arch === 'chronological_causal_web') {
    const bands = r.bands || [];
    const bs = r.bottomSource || {};
    const cfText = String(r.counterfactualPrompt || '').replace(/^Seljuk–Fatimid Disunity Check\s*\([^)]*\):\s*/i, '');
    return `
      <div style="margin-bottom: 4px; flex-shrink: 0;">
        <div class="core-step-head">${esc(r.step1Heading || 'Step 1 • Three Turning Points, Clashing Experiences (1095–1099)')}</div>
        ${r.canvasPrompt ? `<div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 700; margin-bottom: 3px;">${esc(r.canvasPrompt)}</div>` : ''}
        <div style="display: flex; flex-direction: column; gap: 4px;">
          ${bands
            .map(
              (b, idx) => `
            <div style="${idx > 0 ? 'border-top: 0.9px solid #000000; padding-top: 3px;' : ''}">
              <div data-pupil-text="true" style="font-size: 9.1pt; font-weight: 900; color: #000000;">${esc(b.band)}</div>
              <div data-pupil-text="true" class="core-pupil-copy" style="margin-bottom: 1px;">${esc(b.prompt)}</div>
              ${renderRuledLines(2, false)}
            </div>`,
            )
            .join('')}
        </div>
      </div>
      ${renderOpenCanvasPromptBank({
        heading: 'Step 2 • Disunity Check & Eyewitness Voices',
        accessNote: bs.accessNote || 'Read in class or scan Source C QR',
        extract: bs.extract ? { text: bs.extract, attribution: bs.attribution } : null,
        prompts: [
          { tag: 'Q1', title: 'Seljuk–Fatimid Disunity Check', text: cfText },
          { tag: 'Q2', title: 'Clermont (1095) vs Mainz (1096)', text: bs.prompt || '' },
        ],
        qr: { sourceLetter: bs.sourceLetter, qrLabel: bs.qrLabel || 'Source C QR' },
        canvasLegendLeft: 'Q',
        canvasLegendRight: 'Your Written Answers • Label Q1 & Q2 in the Margin',
        canvasLegendHint: 'Use your Lesson Notes on Page 6',
        initialRows: 5,
      })}`;
  }

  // Enq 6 (p. 13): 3-Zone Open-Canvas Standard (Frameless d3-geo Afro-Eurasia Map + Q1/Q2/Q3 Bank + Map Tour QR + Full-Width Canvas)
  if (arch === 'd3_geo_significance_matrix') {
    const mapSvg = getInlineSvg('/images/medieval_world_connected/maps/mwc_enq6_connected_worlds_mono.svg');
    const cols = r.splitColumns || [];
    const bs = r.bottomSource || {};
    return `
      <div style="margin-bottom: 4px; flex-shrink: 0;">
        <div class="core-step-head">${esc(r.mapTitle || 'Step 1 • Trace Pre-1500 Connected Afro-Eurasia (Natural Earth GIS)')}</div>
        ${r.mapPrompt ? `<div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 700; margin-bottom: 2px;">${esc(r.mapPrompt)}</div>` : ''}
        <div style="width: 100%; overflow: hidden;">
          <div style="width: 100%; max-height: 56mm; display: flex; justify-content: center;">
            ${mapSvg.replace('<svg ', '<svg style="width: 100%; height: 55mm; display: block;" ')}
          </div>
        </div>
      </div>
      ${renderOpenCanvasPromptBank({
        heading: 'Step 2 • Written Questions',
        accessNote: 'Inspect maps on Whiteboard or scan QR',
        prompts: [
          { tag: 'Q1', title: (cols[0] && cols[0].heading) || 'Great Zimbabwe, Kilwa & Songhai', text: (cols[0] && cols[0].prompt) || '' },
          { tag: 'Q2', title: (cols[1] && cols[1].heading) || "Benin & Europe's Outer Edge", text: (cols[1] && cols[1].prompt) || '' },
          { tag: 'Q3', title: 'Psalter (1265) vs Fra Mauro (1450) Map Tour', text: bs.prompt || '' },
        ],
        qr: { tourId: bs.tourId, qrLabel: 'Map Tour' },
        canvasLegendLeft: 'Q',
        canvasLegendRight: 'Your Written Answers • Label Q1, Q2, Q3 in the Margin',
        canvasLegendHint: 'Use your Lesson Notes on Page 12',
        initialRows: 6,
      })}`;
  }

  // Enq 4 (historian_extract_audit) and Enq 5 (centrepiece_source_halo) render natively via shared Core KS3 Edition v2 engine.
  return '';
}

const MWC_CONFIG = {
  unitId: 'medieval_world_connected',
  totalPages: 16,
  dateRange: 'c. 900–1500',
  unitTitle: 'The Medieval World Connected',
  subtitle: 'Baghdad, Cairo & Córdoba, Silk Road Relays, the Crusades, Mali & Afro-Eurasia Before 1500',
  versoKickerMeta: 'Key Stage 3 History • The Medieval World Connected (c. 900–1500)',
  overviewHeading: 'Why Was the Medieval World So Deeply Connected?',
  secondOverviewPara:
    'Moving beyond Eurocentric myths, these six enquiries ask how scholarship, trade trust, pilgrimage, and sovereign African states linked continents centuries before 1500.',
  versoNoteRows: 23,
  showSharedWriteUpSpread: false,
  showRightPageWriteUpStrip: false,

  coverDiptych: {
    layout: 'stacked',
    left: {
      badge: '1. Arabian Sea Dhow (Baghdad, 1237)',
      imagePath: '/images/medieval_world_connected/l02_banner_maqamat_dhow_ship.jpg',
      alt: 'Medieval Arabian Sea dhow sailing ship from al-Hariri Maqamat manuscript (1237)',
      pos: 'center 35%',
    },
    right: {
      badge: '2. Great Zimbabwe Stone Enclosure',
      imagePath: '/images/medieval_world_connected/l06_banner_great_zimbabwe_enclosure.jpg',
      alt: 'Mortarless granite stone enclosure walls at Great Zimbabwe, c. 1250–1450',
      pos: 'center 42%',
    },
    creditLine: 'Arabian Sea Dhow (BnF MS Arabe 5847, 1237, PD) • Great Zimbabwe Conical Tower (CC BY-SA 4.0)',
  },

  workedStage1Model: [
    {
      cue: 'Example [1.1] Baghdad',
      note: 'By 900, regional governors kept tax silver',
    },
    {
      cue: '945 Buyid takeover?',
      note: 'Buyid commanders held real army control in city',
    },
    {
      cue: 'Why learning thrived?',
      note: 'Libraries, Arabic books & debates stayed active',
    },
  ],

  customTaskBody: renderMwcCustomTaskBody,

  backCover: {
    yearLabel: 'KEY STAGE 3 DEPTH STUDY • c. 900–1500',
    anchorDates: [
      { date: '929 & 969', event: 'Umayyad Caliphate of Córdoba (929) & Fatimid founding of Cairo (969)' },
      { date: '1095–1099', event: 'First Crusade: Clermont (1095), Rhineland pogroms (1096), Jerusalem (1099)' },
      { date: '1154 & 1258', event: 'Al-Idrisi draws Tabula Rogeriana (1154); Mongols sack Baghdad (1258)' },
      { date: '1187–1291', event: 'Saladin at Hattin (1187); Shajar al-Durr (1250); fall of Acre (1291)' },
      { date: '1324–1353', event: 'Mansa Musa’s Hajj to Cairo (1324–25) & Ibn Battuta’s journey to Mali (1352)' },
      { date: '1464–1500', event: 'Songhai rise (1464), Askia Muhammad (1493) & Benin’s Lisbon embassy (1485)' },
    ],
  },
};

function compileWorkbookHtml() {
  return buildCoreKs3Html(MWC_CONFIG);
}

async function compileMedievalWorldConnectedWorkbook() {
  return compileCoreKs3Workbook(MWC_CONFIG);
}

if (require.main === module) {
  compileMedievalWorldConnectedWorkbook().catch((err) => {
    console.error('[FATAL]', err);
    process.exit(1);
  });
}

module.exports = {
  compileMedievalWorldConnectedWorkbook,
  compileWorkbookHtml,
};
