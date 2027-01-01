/**
 * scripts/render_medieval_lives_and_wars_workbook.cjs
 *
 * CORE KS3 EDITION v2 — DECLARATIVE UNIT CONFIG + SHARED WRITE-UP + UNEXPECTED MUSEUM
 * Unit: Medieval Lives, Faith, Women & Divided Kingdoms (1100–1485)
 * Engine: `scripts/components/render_core_ks3_workbook.cjs` (`data-core-ks3-engine="v2"`)
 *
 * 16-Page Architecture (4 A3 Sheets, Zero Filler):
 *  - Page 1 (Front Cover): Dual-Perspective Archival Diptych (Blythburgh Parish Nave + Conwy Castle)
 *  - Pages 2–11 (5 Enquiries × 2 Facing Pages):
 *      * Left Verso: Lesson Notes (5-Stage Roadmap, Worked Stage 1 lines 1–3 on Enq 1 p. 2,
 *        35mm Cue Margin + 23 × 8.5mm open lines + Key Words Checklist)
 *      * Right Recto (Content-Led, >= 9.0pt, Zero Bottom Write-Up Strips, Zero [X.Y] Brackets):
 *          - Enq 1 (p. 3):  Centrepiece Source Halo — Salisbury Doom Painting + QR + Open Lines
 *          - Enq 2 (p. 5):  Regime Comparison Matrix — Three Ranks of Women (0 pre-filled cells!)
 *          - Enq 3 (p. 7):  Causal Web — Wales vs Scotland (1282–1406)
 *          - Enq 4 (p. 9):  Blank Mono d3-geo Channel/France Outline Map + 3-Factor Significance Matrix
 *          - Enq 5 (p. 11): Historian Extract Audit — Traditional Tudor View vs Modern Archaeology
 *  - Pages 12–13: Shared Extended Enquiry Write-Up Spread
 *  - Page 14: Unexpected Museum Finale (6 unseen treasures + curator debate)
 *  - Page 15: Single Open Response & Timeline Notes Page (30 × 8.5mm lines)
 *  - Page 16: Shared v3 KS3 Editorial Outside Back Cover (white-label ?school= customiser)
 */

const fs = require('fs');
const path = require('path');
const {
  compileCoreKs3Workbook,
  buildCoreKs3Html,
  esc,
} = require('./components/render_core_ks3_workbook.cjs');

const ROOT = path.resolve(__dirname, '..');

function loadBlankOutlineSvg() {
  const p = path.join(ROOT, 'public/images/medieval_lives_and_wars/maps/mlw_l4_blank_outline_mono.svg');
  const raw = fs.readFileSync(p, 'utf8').replace(/<\?xml[^>]*\?>\s*/i, '');
  return raw.replace(
    /<svg\s+/,
    '<svg style="width:100%;height:auto;max-height:70mm;display:block;" ',
  );
}

function loadImgDataUri(relPath) {
  const p = path.join(ROOT, 'public', relPath.replace(/^\//, ''));
  if (!fs.existsSync(p)) return relPath;
  const ext = path.extname(p).toLowerCase() === '.png' ? 'png' : 'jpeg';
  return `data:image/${ext};base64,${fs.readFileSync(p).toString('base64')}`;
}

function renderMlwCustomTaskBody(cfg, r, helpers) {
  const { renderRuledLines, renderCoreHomeworkQrBadge } = helpers;
  const arch = r.archetype;

  // Enq 1 (p. 3): Centrepiece Source Halo — Salisbury Doom Wall Painting + QR (borderless image!)
  if (arch === 'centrepiece_source_halo') {
    const doomUri = loadImgDataUri('/images/medieval_lives_and_wars/mlw_l1_src_a_doom_salisbury.jpg');
    const qrUrl = 'https://historystep.co.uk/?unit=medieval_lives_and_wars&lesson=1&tour=mlw_l1_src_a';
    return `
      <div style="margin-bottom: 5px; flex-shrink: 0;">
        <div class="core-step-head">Step 1 &bull; Inspect the Doom Wall Painting &amp; Answer Four Clue Prompts</div>
        <div style="display: grid; grid-template-columns: 1fr 56mm 1fr; gap: 6px; align-items: stretch; margin-top: 4px;">
          <div style="display: flex; flex-direction: column; justify-content: space-between; gap: 6px;">
            <div style="padding: 4px 4px;">
              <div style="font-size: 8.8pt; font-weight: 900; margin-bottom: 2px;">Q1 &bull; Upper Arch</div>
              <div data-pupil-text="true" style="font-size: 8.8pt; line-height: 1.28;">Who sits at the top centre, and what happens beside Him?</div>
              ${renderRuledLines(2, false)}
            </div>
            <div style="padding: 4px 4px;">
              <div style="font-size: 8.8pt; font-weight: 900; margin-bottom: 2px;">Q2 &bull; Right Side</div>
              <div data-pupil-text="true" style="font-size: 8.8pt; line-height: 1.28;">Who is pulled downwards, and why show both rich and poor?</div>
              ${renderRuledLines(2, false)}
            </div>
          </div>
          <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 2px; background: #ffffff;">
            <img src="${doomUri}" alt="Doom wall painting above the chancel arch at St Thomas's Church, Salisbury" style="width: auto; max-width: 100%; max-height: 46mm; object-fit: contain; display: block; margin: 0 auto; filter: grayscale(100%) contrast(1.12);"/>
            <div style="font-size: 7.4pt; font-weight: 700; text-align: center; margin-top: 3px; line-height: 1.2;">Salisbury Doom Painting<br/>(15th-century wall mural)</div>
            <div style="margin-top: 4px;">${renderCoreHomeworkQrBadge({ url: qrUrl, label: 'Play on Whiteboard or scan at home', sizeMm: 14.5 })}</div>
          </div>
          <div style="display: flex; flex-direction: column; justify-content: space-between; gap: 6px;">
            <div style="padding: 4px 4px;">
              <div style="font-size: 8.8pt; font-weight: 900; margin-bottom: 2px;">Q3 &bull; Language Clue</div>
              <div data-pupil-text="true" style="font-size: 8.8pt; line-height: 1.28;">Why did parishes paint big scenes instead of relying on Latin?</div>
              ${renderRuledLines(2, false)}
            </div>
            <div style="padding: 4px 4px;">
              <div style="font-size: 8.8pt; font-weight: 900; margin-bottom: 2px;">Q4 &bull; Missing Half</div>
              <div data-pupil-text="true" style="font-size: 8.8pt; line-height: 1.28;">Which bright or joyful parish habits does this warning leave out?</div>
              ${renderRuledLines(2, false)}
            </div>
          </div>
        </div>
      </div>
      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; padding-bottom: 4px;">
        <div class="core-step-head">Step 2 &bull; Fear &amp; Belonging Together</div>
        <div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 800; margin-bottom: 2px;">
          Use this mural plus two details from your Lesson Notes to weigh whether the medieval church shaped village life mainly through fear or through shared community.
        </div>
        ${renderRuledLines(10, false, true)}
      </div>`;
  }

  // Enq 2 (p. 5): Regime Comparison Matrix — Three Ranks of Medieval Women (fixed layout, ZERO pre-filled cells!)
  if (arch === 'regime_comparison_matrix') {
    const rows = [
      'Rank &amp; Everyday Role',
      'Tools Used to Claim Power',
      'Limits Faced in Law or Society',
      'Surviving Source Clue',
    ];
    return `
      <div style="margin-bottom: 6px; flex-shrink: 0;">
        <div class="core-step-head">Step 1 &bull; Compare Three Medieval Women Across Ranks</div>
        <div data-pupil-text="true" class="core-pupil-copy" style="margin-bottom: 4px;">
          Use your Lesson Notes on the facing page to fill each open row. Leave nothing copied verbatim — write crisp clues.
        </div>
        <table class="core-table" style="table-layout: fixed; width: 100%; border-collapse: collapse; font-size: 8.8pt;">
          <thead>
            <tr>
              <th style="border: 1.1px solid #000000; padding: 4px 5px; text-align: left; width: 28mm;">Question</th>
              <th style="border: 1.1px solid #000000; padding: 4px 5px; text-align: left;">Eleanor of Aquitaine</th>
              <th style="border: 1.1px solid #000000; padding: 4px 5px; text-align: left;">Margery Kempe</th>
              <th style="border: 1.1px solid #000000; padding: 4px 5px; text-align: left;">Margaret Paston</th>
            </tr>
          </thead>
          <tbody>
            ${rows
              .map(
                (label) => `
              <tr>
                <td style="border: 1px solid #000000; padding: 4px 5px; font-weight: 800; vertical-align: top;">${label}</td>
                <td style="border: 1px solid #000000; padding: 2px 4px 5px; vertical-align: top;">${renderRuledLines(3, false)}</td>
                <td style="border: 1px solid #000000; padding: 2px 4px 5px; vertical-align: top;">${renderRuledLines(3, false)}</td>
                <td style="border: 1px solid #000000; padding: 2px 4px 5px; vertical-align: top;">${renderRuledLines(3, false)}</td>
              </tr>`,
              )
              .join('')}
          </tbody>
        </table>
      </div>
      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; padding-bottom: 4px;">
        <div class="core-step-head">Step 2 &bull; Weigh Similarity, Difference &amp; Silence</div>
        <div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 800; margin-bottom: 2px;">
          What linked all three women despite their different ranks — and why do we hear far less from ordinary peasant women?
        </div>
        ${renderRuledLines(8, false, true)}
      </div>`;
  }

  // Enq 3 (p. 7): Causal Web — Why Wales Fell While Scotland Stayed Free
  if (arch === 'chronological_causal_web') {
    const cards = [
      {
        title: '1. Before Conquest &amp; Divisions in Wales',
        prompt: 'What made defending northern Wales harder than uniting a single kingdom?',
      },
      {
        title: '2. Stone Castles, Sea Supply &amp; English Law',
        prompt: 'How did coastal fortresses and new courts lock down control after conquest?',
      },
      {
        title: '3. Scotland’s Terrain, Tactics &amp; Written Defiance',
        prompt: 'How did distance, spear formations, and ink letters protect independence?',
      },
    ];
    return `
      <div style="margin-bottom: 5px; flex-shrink: 0;">
        <div class="core-step-head">Step 1 &bull; Link Three Turning Points Across the Four Nations</div>
        ${cards
          .map(
            (c, i) => `
          <div style="border: 1.2px solid #000000; padding: 5px 8px 7px; margin-bottom: ${i < 2 ? '3px' : '0'};">
            <div style="font-size: 9.2pt; font-weight: 900; margin-bottom: 1px;">${c.title}</div>
            <div data-pupil-text="true" style="font-size: 8.8pt; margin-bottom: 2px;">${c.prompt}</div>
            ${renderRuledLines(3, false)}
          </div>
          ${i < 2 ? '<div style="text-align: center; font-size: 11pt; font-weight: 900; line-height: 1.05; margin: 1px 0;">&darr; &nbsp; shaped &nbsp; &darr;</div>' : ''}`,
          )
          .join('')}
      </div>
      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; padding-bottom: 4px;">
        <div class="core-step-head">Step 2 &bull; Weigh the Strongest Cause</div>
        <div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 800; margin-bottom: 2px;">
          Which mattered most in creating opposite fates for Wales and Scotland: geography and sea supply, leadership unity, or battlefield tactics?
        </div>
        ${renderRuledLines(7, false, true)}
      </div>`;
  }

  // Enq 4 (p. 9): 100% Blank Mono d3-geo Channel & France Outline Map + 3-Factor Significance Matrix
  if (arch === 'd3_geo_significance_matrix') {
    const blankSvg = loadBlankOutlineSvg();
    return `
      <div style="margin-bottom: 5px; flex-shrink: 0;">
        <div class="core-step-head">Step 1 &bull; Plot Five Places on the Blank Outline Map</div>
        <div data-pupil-text="true" style="font-size: 8.8pt; margin-bottom: 3px;">
          Locate and label neatly from your Lesson Notes: <b>1. Southampton</b> &nbsp;&bull;&nbsp; <b>2. Agincourt</b> &nbsp;&bull;&nbsp; <b>3. Rouen</b> &nbsp;&bull;&nbsp; <b>4. Orl&eacute;ans</b> &nbsp;&bull;&nbsp; <b>5. Castillon</b>.
        </div>
        <div style="border: 1.1px solid #000000; padding: 0; overflow: hidden; background: #ffffff;">${blankSvg}</div>
      </div>
      <div style="margin-bottom: 5px; flex-shrink: 0;">
        <div class="core-step-head">Step 2 &bull; Score Significance Across Decades (1 = Low, 5 = High)</div>
        <table class="core-table" style="table-layout: fixed; width: 100%; border-collapse: collapse; font-size: 8.8pt;">
          <thead>
            <tr>
              <th style="border: 1px solid #000000; padding: 3px 5px; text-align: left; width: 42mm;">Factor</th>
              <th style="border: 1px solid #000000; padding: 3px 5px; text-align: center; width: 16mm;">Score /5</th>
              <th style="border: 1px solid #000000; padding: 3px 5px; text-align: left;">Key Proof From Your Notes</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style="border: 1px solid #000000; padding: 4px 5px; font-weight: 800;">Paid Clerks &amp; Longbow Archers</td>
              <td style="border: 1px solid #000000; padding: 4px 5px;"></td>
              <td style="border: 1px solid #000000; padding: 4px 5px;"></td>
            </tr>
            <tr>
              <td style="border: 1px solid #000000; padding: 4px 5px; font-weight: 800;">Joan of Arc &amp; French Unity</td>
              <td style="border: 1px solid #000000; padding: 4px 5px;"></td>
              <td style="border: 1px solid #000000; padding: 4px 5px;"></td>
            </tr>
            <tr>
              <td style="border: 1px solid #000000; padding: 4px 5px; font-weight: 800;">Tax Reform &amp; Bronze Artillery</td>
              <td style="border: 1px solid #000000; padding: 4px 5px;"></td>
              <td style="border: 1px solid #000000; padding: 4px 5px;"></td>
            </tr>
          </tbody>
        </table>
      </div>
      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; padding-bottom: 4px;">
        <div class="core-step-head">Step 3 &bull; Final Judgement on Lasting Change</div>
        <div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 800; margin-bottom: 2px;">
          Which factor changed the course of the Hundred Years’ War most deeply — and how did final defeat ripple back into England?
        </div>
        ${renderRuledLines(5, false, true)}
      </div>`;
  }

  // Enq 5 (p. 11): Historian Extract Audit — Traditional Tudor View vs Modern Archaeology
  if (arch === 'historian_extract_audit') {
    const views = [
      {
        label: 'View 1 • The Traditional Tudor View',
        sub: 'Written under the winning Tudor dynasty shortly after Bosworth.',
        quote: '“Little of stature, ill-featured of limbs, crook-backed, his left shoulder much higher than his right… malicious, wrathful, envious.”',
      },
      {
        label: 'View 2 • The Modern Archaeological View',
        sub: 'Tested through battlefield metal-detector finds and the 2012 Leicester dig.',
        quote: '“Sweeps across marshland fields and bone tests correct old guidebooks and exaggerated monster stories — revealing a ruthless king trapped in brutal times.”',
      },
    ];
    return `
      <div style="margin-bottom: 6px; flex-shrink: 0;">
        <div class="core-step-head">Step 1 &bull; Audit Both Views Side by Side</div>
        <div data-pupil-text="true" class="core-pupil-copy" style="margin-bottom: 4px;">
          Underline one loaded or telling phrase in each extract. On the right, note what evidence supports or challenges each view.
        </div>
        ${views
          .map(
            (v) => `
          <div style="display: grid; grid-template-columns: 1fr 52mm; border: 1.2px solid #000000; margin-bottom: 6px;">
            <div style="padding: 6px 8px; border-right: 1px solid #000000;">
              <div style="font-size: 9.0pt; font-weight: 900; text-transform: uppercase; margin-bottom: 1px;">${esc(v.label)}</div>
              <div style="font-size: 7.9pt; font-style: italic; margin-bottom: 4px;">${esc(v.sub)}</div>
              <div style="font-family: 'Lora', Georgia, serif; font-size: 9.5pt; line-height: 1.46;">${esc(v.quote)}</div>
            </div>
            <div style="padding: 5px 6px 7px; display: flex; flex-direction: column;">
              <div style="font-size: 7.8pt; font-weight: 900; text-transform: uppercase; margin-bottom: 2px;">Evidence Check</div>
              ${renderRuledLines(4, false)}
            </div>
          </div>`,
          )
          .join('')}
      </div>
      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; padding-bottom: 4px;">
        <div class="core-step-head">Step 2 &bull; Why Stories Disagree — and What Changed After 1485</div>
        <div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 800; margin-bottom: 2px;">
          Why do Tudor writers and modern archaeologists judge Richard III so differently — and how much changed for ordinary villagers after Bosworth?
        </div>
        ${renderRuledLines(8, false, true)}
      </div>`;
  }

  return '';
}

const MLW_CONFIG = {
  unitId: 'medieval_lives_and_wars',
  totalPages: 16,
  dateRange: '1100–1485',
  unitTitle: 'Medieval Lives, Faith, Women & Divided Kingdoms',
  subtitle: 'Parish Belief, Female Agency, Four Nations, Agincourt, Joan of Arc & Bosworth 1485',
  versoKickerMeta: 'Key Stage 3 History • Medieval Lives, Faith, Women & Divided Kingdoms (1100–1485)',
  overviewHeading: 'What Happened Between the Black Death and the Tudors?',
  secondOverviewPara:
    'Use each left-hand page for five-stage Lesson Notes and key words, practise real historical detective skills on each right-hand page, then explore six unseen treasures inside the Unexpected Museum.',
  versoNoteRows: 22,
  showSharedWriteUpWithMuseum: true,
  showSharedWriteUpSpread: false,
  showRightPageWriteUpStrip: false,

  coverDiptych: {
    layout: 'stacked',
    left: {
      badge: '1. Holy Trinity Nave, Blythburgh',
      imagePath: '/images/medieval_lives_and_wars/mlw_l1_banner.jpg',
      alt: 'Bright limestone pillars and timber ceiling inside Holy Trinity parish church, Blythburgh',
      pos: 'center 48%',
    },
    right: {
      badge: '2. Conwy Castle, North Wales',
      imagePath: '/images/medieval_lives_and_wars/mlw_cover_hero.jpg',
      alt: 'Stone towers and curtain walls of Conwy Castle overlooking water in North Wales',
      pos: 'center 45%',
    },
    creditLine: 'Holy Trinity Blythburgh & Conwy Castle (Wikimedia Commons, CC BY-SA)',
  },

  workedStage1Model: [
    {
      cue: 'Example [1.1] Doom mural',
      note: 'Few knew Latin → wall art warned of Hell & Judgement',
    },
    {
      cue: 'Why Salisbury?',
      note: 'Rich & poor pulled down → status cannot dodge sin',
    },
    {
      cue: 'Purgatory link?',
      note: 'Prayers on Earth → shorten soul’s time in pain',
    },
  ],

  customTaskBody: renderMlwCustomTaskBody,

  backCover: {
    yearLabel: 'KEY STAGE 3 · YEAR 7 • 1100–1485',
    anchorDates: [
      { date: '1173–1189', event: 'Eleanor of Aquitaine backs revolt, then rules England as regent at 67' },
      { date: '1282–1284', event: 'Llywelyn killed at Cilmeri; Statute of Rhuddlan locks down Wales' },
      { date: '1314 & 1320', event: 'Bannockburn schiltrons & Declaration of Arbroath defend Scotland' },
      { date: '1406', event: 'Owain Glyndŵr writes his Pennal Letter imagining two Welsh universities' },
      { date: '1415 & 1429', event: 'Agincourt paid archers; Joan of Arc lifts Orléans & crowns Charles VII' },
      { date: '1485–1509', event: 'Bosworth crowns Henry VII, building the calm throne before Henry VIII' },
    ],
  },
};

function compileWorkbookHtml() {
  return buildCoreKs3Html(MLW_CONFIG);
}

async function compileMlwWorkbook() {
  return compileCoreKs3Workbook(MLW_CONFIG);
}

if (require.main === module) {
  compileMlwWorkbook().catch((err) => {
    console.error('[FATAL]', err);
    process.exit(1);
  });
}

module.exports = {
  compileMlwWorkbook,
  compileWorkbookHtml,
};
