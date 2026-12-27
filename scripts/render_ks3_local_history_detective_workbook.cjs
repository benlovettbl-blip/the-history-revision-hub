/**
 * scripts/render_ks3_local_history_detective_workbook.cjs
 *
 * CORE KS3 EDITION v2 — DECLARATIVE UNIT CONFIG + SHARED WRITE-UP + UNEXPECTED MUSEUM
 * Unit: Local History Detective Toolkit: Landscapes, Archives & Public Memory (AD 43 – Present)
 * Engine: `scripts/components/render_core_ks3_workbook.cjs` (`data-core-ks3-engine="v2"`)
 *
 * 16-Page Architecture (4 A3 Sheets, Zero Filler):
 *  - Page 1 (Front Cover): Dual-Perspective Archival Diptych (Bradwell Abbey + Pierhead Docks, Cardiff)
 *  - Pages 2–11 (5 Enquiries × 2 Facing Pages):
 *      * Left Verso: Lesson Notes (5-Stage Roadmap, Worked Stage 1 lines 1–3 on Enq 1 p. 2,
 *        35mm Cue Margin + 23 × 8.5mm open lines + Key Words Checklist)
 *      * Right Recto (Content-Led, >= 9.0pt, Zero Bottom Write-Up Strips, Zero [X.Y] Brackets):
 *          - Enq 1 (p. 3):  Map-Regression Living Graph (0–10 Landscape Change, 1086–1967)
 *          - Enq 2 (p. 5):  Paired Archival Margin Audit (Dundee 1901 Census vs School Board Report)
 *          - Enq 3 (p. 7):  3-Ring Consequence Shockwave (Belfast Total War 1914–1945)
 *          - Enq 4 (p. 9):  Official Archive vs Living Memory Matrix (native paradox_comparison_matrix)
 *          - Enq 5 (p. 11): Two-View Public-Memory Audit (native historian_extract_audit)
 *  - Pages 12–13: Shared Extended Enquiry Write-Up Spread
 *  - Page 14: Unexpected Museum Finale (6 verified places & objects + curator debate)
 *  - Page 15: Single Open Response & Local Fieldwork Notes Page (30 × 8.5mm lines)
 *  - Page 16: Shared v3 KS3 Editorial Outside Back Cover (white-label ?school= customiser)
 */

const {
  compileCoreKs3Workbook,
  buildCoreKs3Html,
  esc,
} = require('./components/render_core_ks3_workbook.cjs');

function renderLhdCustomTaskBody(cfg, r, helpers) {
  const { renderRuledLines } = helpers;
  const arch = r.archetype;

  // Enq 1 (p. 3): Map-Regression Living Graph (0–10 Pace of Landscape Change)
  if (arch === 'living_graph') {
    const events = r.events || [
      { stage: '1086', label: 'Domesday Villages' },
      { stage: '1155', label: 'Bradwell Abbey' },
      { stage: '1811', label: 'Iron Aqueduct' },
      { stage: '1838', label: 'Wolverton Rail' },
      { stage: '1967', label: 'New Town Grid' },
    ];
    return `
      <div style="margin-bottom: 6px; flex-shrink: 0;">
        <div class="core-step-head">${esc(r.step1Heading || 'Step 1 • Plot Landscape Change (0–10) & Label One Surviving Clue per Date')}</div>
        <div data-pupil-text="true" class="core-pupil-copy" style="margin-bottom: 3px;">
          ${esc(r.pinStepLabel || 'Pin one fossil feature (road, canal, village, chapel) still visible today.')}
        </div>
        <div style="width: 100%;">
          <svg viewBox="0 0 680 236" style="width: 100%; height: 62mm; display: block;">
            <text x="14" y="16" font-size="10.5" font-weight="800" fill="#000000">10  Dramatic Change</text>
            <text x="14" y="114" font-size="10.5" font-weight="700" fill="#000000">5   Mixed / Layered</text>
            <text x="14" y="200" font-size="10.5" font-weight="800" fill="#000000">0   Mostly Unchanged</text>
            <text x="14" y="220" font-size="8.2" font-weight="700" fill="#000000">INTENSITY 0–10</text>
            <line x1="164" y1="10" x2="164" y2="202" stroke="#000000" stroke-width="1.8"/>
            <line x1="164" y1="202" x2="668" y2="202" stroke="#000000" stroke-width="1.8"/>
            ${[0, 2, 4, 6, 8, 10]
              .map((v) => {
                const y = 202 - v * 19;
                return `<line x1="159" y1="${y}" x2="668" y2="${y}" stroke="#000000" stroke-width="${v === 0 ? '1.8' : '0.6'}" stroke-dasharray="${v === 0 ? 'none' : '4 4'}"/>`;
              })
              .join('')}
            ${events
              .map((ev, i) => {
                const x = 212 + i * 102;
                const cleanLbl = String(ev.label || '').replace(/\n+/g, ' ');
                const dt = ev.stage || ev.date || '';
                return `
                  <line x1="${x}" y1="12" x2="${x}" y2="202" stroke="#000000" stroke-width="0.5" stroke-dasharray="2 4"/>
                  <text x="${x}" y="218" text-anchor="middle" font-size="10.2" font-weight="900" fill="#000000">${esc(dt)}</text>
                  <text x="${x}" y="231" text-anchor="middle" font-size="8.2" font-weight="600" fill="#000000">${esc(cleanLbl)}</text>`;
              })
              .join('')}
          </svg>
        </div>
      </div>
      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; padding-bottom: 5px;">
        <div class="core-step-head">Step 2 &bull; Testing the Grid-City Myth</div>
        <div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 800; margin-bottom: 2px;">
          ${esc(r.bottomSource || 'Explain why a straight 1967 boulevard does not erase AD 43–1886 history.')}
        </div>
        ${renderRuledLines(10, false, true)}
      </div>`;
  }

  // Enq 2 (p. 5): Paired Archival Margin Audit (Dundee 1901 Census vs School Board)
  if (arch === 'primary_extract_margin_audit') {
    const extracts = r.extracts || [];
    return `
      <div style="margin-bottom: 6px; flex-shrink: 0;">
        <div class="core-step-head">Step 1 &bull; Annotate Both Official Extracts in the Margins</div>
        <div data-pupil-text="true" class="core-pupil-copy" style="margin-bottom: 5px;">
          Circle reliable facts, underline official judgements, and jot silent realities in the Margin Audit column.
        </div>
        ${extracts
          .map(
            (ex) => `
          <div style="display: grid; grid-template-columns: 1fr 48mm; border: 1.2px solid #000000; margin-bottom: 6px;">
            <div style="padding: 6px 8px; border-right: 1px solid #000000;">
              <div style="font-size: 9.0pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.03em; margin-bottom: 2px;">${esc(ex.label)}</div>
              <div style="font-size: 7.9pt; font-style: italic; margin-bottom: 4px;">${esc(ex.attribution)}</div>
              ${(ex.lines || [])
                .map((ln) =>
                  /^Task:/i.test(String(ln).trim())
                    ? `<div style="margin-top: 6px; padding-top: 4px; border-top: 0.75px dashed #94a3b8; font-family: 'Inter', sans-serif; font-size: 8.6pt; font-weight: 800; line-height: 1.3; color: #000000;">${esc(ln)}</div>`
                    : `<div style="font-family: 'Lora', Georgia, serif; font-size: 9.6pt; line-height: 1.48; margin-bottom: 2px;">${esc(ln)}</div>`,
                )
                .join('')}
            </div>
            <div style="padding: 5px 6px 8px; display: flex; flex-direction: column;">
              <div style="font-size: 7.8pt; font-weight: 900; text-transform: uppercase; margin-bottom: 2px;">Margin Audit</div>
              ${renderRuledLines(4, false)}
            </div>
          </div>`,
          )
          .join('')}
      </div>
      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; padding-bottom: 5px;">
        <div class="core-step-head">Step 2 &bull; Cross-Check Both Records Against Your Lesson Notes</div>
        <div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 800; margin-bottom: 2px;">
          What does pairing a 1901 census schedule with a headteacher’s weekly logbook reveal that neither record shows alone?
        </div>
        ${renderRuledLines(8, false, true)}
      </div>`;
  }

  // Enq 3 (p. 7): 3-Ring Consequence Shockwave (Belfast 1914–1945)
  if (arch === 'consequence_shockwave_audit') {
    const rings = r.rings || [];
    return `
      <div style="margin-bottom: 6px; flex-shrink: 0;">
        <div class="core-step-head">Step 1 &bull; Trace Three Expanding Waves Across Belfast (1914–1945)</div>
        ${rings
          .map(
            (ring, i) => `
          <div style="border: 1.2px solid #000000; padding: 5px 8px 8px; margin-bottom: ${i < rings.length - 1 ? '4px' : '0'};">
            <div style="font-size: 9.2pt; font-weight: 900; margin-bottom: 1px;">${esc(ring.ring)}</div>
            <div data-pupil-text="true" style="font-size: 8.9pt; margin-bottom: 3px;">${esc(ring.prompt)}</div>
            ${renderRuledLines(3, false)}
          </div>
          ${i < rings.length - 1 ? '<div style="text-align: center; font-size: 10.5pt; font-weight: 900; line-height: 1.05; margin: 1px 0;">&darr;</div>' : ''}`,
          )
          .join('')}
      </div>
      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; padding-bottom: 5px;">
        <div class="core-step-head">Step 2 &bull; Longest-Lasting Consequence</div>
        <div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 800; margin-bottom: 2px;">
          ${esc(r.verdictPrompt || 'Which ring reshaped Belfast families for longest — immediate destruction, displacement, or memory?')}
        </div>
        ${renderRuledLines(6, false, true)}
      </div>`;
  }

  // Enq 4 (paradox_comparison_matrix) & Enq 5 (historian_extract_audit) render natively!
  return '';
}

const LHD_CONFIG = {
  unitId: 'ks3_local_history_detective',
  totalPages: 16,
  dateRange: 'AD 43 – Present',
  unitTitle: 'Local History Detective Toolkit',
  subtitle: 'Milton Keynes, Dundee, Belfast, Cardiff & Bristol/Edinburgh — Plus Your Own Town',
  versoKickerMeta: 'Key Stage 3 History • Local History Detective Toolkit (AD 43 – Present)',
  overviewHeading: 'How Do Local Streets Test Big British & Irish History?',
  secondOverviewPara:
    'Use each left-hand page for five-stage Lesson Notes and key terms, test each detective method on the right-hand task page, then finish with six real places inside the Unexpected Museum.',
  versoNoteRows: 23,
  showSharedWriteUpWithMuseum: true,
  showSharedWriteUpSpread: false,
  showRightPageWriteUpStrip: false,

  coverDiptych: {
    layout: 'stacked',
    left: {
      badge: '1. Bradwell Abbey Chapel (Milton Keynes)',
      imagePath: '/images/ks3_local_history_detective/lhd_l1_bradwell_abbey.jpg',
      alt: 'St Mary’s medieval limestone chapel preserved inside Milton Keynes parkland',
      pos: 'center 42%',
    },
    right: {
      badge: '2. Pierhead Building, Bute Docks (Cardiff)',
      imagePath: '/images/ks3_local_history_detective/lhd_l4_cardiff_pierhead_docks.jpg',
      alt: 'Red-brick Pierhead Building overlooking Bute Docks in Cardiff Bay',
      pos: 'center 42%',
    },
    creditLine: 'Bradwell Abbey Chapel (CC BY-SA 3.0) • Pierhead Building, Cardiff Docks (CC BY-SA 4.0)',
  },

  workedStage1Model: [
    {
      cue: 'Example [1.1] 1967 Grid',
      note: '22,000 acres designated → looks blank from road',
    },
    {
      cue: 'Real trace below?',
      note: 'Parkland wraps around older villages & abbey',
    },
    {
      cue: 'Detective check?',
      note: 'Peel modern map back → test continuity first',
    },
  ],

  customTaskBody: renderLhdCustomTaskBody,

  backCover: {
    yearLabel: 'KEY STAGE 3 · MODULAR YEARS 7–9 • AD 43 – PRESENT',
    anchorDates: [
      { date: 'AD 43 & 1086', event: 'Roman Watling Street (A5) & Domesday north Buckinghamshire villages' },
      { date: '1811 & 1838', event: 'Wolverton Iron Trunk Aqueduct & London–Birmingham Railway Works' },
      { date: '1866 & 1872', event: 'Cox’s Stack built in Lochee & Scottish Education Act school logbooks' },
      { date: '1901 & 1916', event: 'Dundee census snapshot & Belfast losses on the Somme (1 July 1916)' },
      { date: 'Apr 1941', event: 'Easter Tuesday Belfast Blitz & thirteen fire appliances from Ireland' },
      { date: '1988 & 2020s', event: 'Butetown oral history tapes; Bristol M Shed & Edinburgh plaque debates' },
    ],
  },
};

function compileWorkbookHtml() {
  return buildCoreKs3Html(LHD_CONFIG);
}

async function compileLocalHistoryDetectiveWorkbook() {
  return compileCoreKs3Workbook(LHD_CONFIG);
}

if (require.main === module) {
  compileLocalHistoryDetectiveWorkbook().catch((err) => {
    console.error('[FATAL]', err);
    process.exit(1);
  });
}

module.exports = {
  compileLocalHistoryDetectiveWorkbook,
  compileWorkbookHtml,
};
