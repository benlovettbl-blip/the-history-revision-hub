/**
 * scripts/render_ks3_migration_britain_workbook.cjs
 *
 * CORE KS3 EDITION v2 — DECLARATIVE UNIT CONFIG + UNEXPECTED MUSEUM
 * Unit: KS3 Breadth Study — Migration to Britain Through Time (c. AD 43–1905)
 * Engine: `scripts/components/render_core_ks3_workbook.cjs` (`data-core-ks3-engine="v2"`)
 *
 * 16-Page Architecture (4 A3 Sheets, Zero Filler):
 *  - Page 1 (Front Cover): Dual-Perspective Archival Diptych (Hadrian's Wall + Brick Lane 1743 Hall)
 *  - Pages 2–13 (6 Enquiries × 2 Facing Pages):
 *      * Left Verso: Single-Page Lesson Notes (5-Stage Roadmap, Worked Stage 1 lines 1–3 on Enq 1 p. 2,
 *        35mm Cue Margin + 23 × 8.5mm open lines + 6-term Key Words Checklist)
 *      * Right Recto (Content-Led, >= 9.0pt, Zero Bottom Write-Up Strips):
 *          - Enq 1 (p. 3):  Centrepiece Annotation Halo (Lindisfarne Stone) + 876 Chronicle
 *          - Enq 2 (p. 5):  3-Group Comparison Matrix (Normans, Jews, Flemish/German) + Synthesis
 *          - Enq 3 (p. 7):  Chronological Causal Web (Push Meets Pull, 1500–1700)
 *          - Enq 4 (p. 9):  Blank Natural Earth d3-geo Outline Map + Significance Matrix (1700–1850)
 *          - Enq 5 (p. 11): Living Tension Graph (Openness & Welcome, 1845–1905)
 *          - Enq 6 (p. 13): Historians' Debate Audit (Winder vs Panayi, indirect speech)
 *  - Page 14: Unexpected Museum Finale (6 unseen commercial-cleared artefacts + spoiler-free Find #6 clues)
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

function renderKmbCustomTaskBody(cfg, r, helpers) {
  const { renderRuledLines } = helpers;
  const arch = r.archetype;

  // Enq 2 (p. 5): 3-Group Comparison Matrix
  if (arch === 'regime_comparison_matrix') {
    const cols = r.columns || ['Norman Elite (1066+)', 'Jewish Families (1070–1290)', 'Flemish & German Traders'];
    const rows = r.rows || [];
    return `
      <div style="margin-bottom: 6px;">
        <div class="core-step-head">Step 1 &bull; Compare Three Medieval Migrant Groups From Your Lesson Notes</div>
        <table class="core-table">
          <thead>
            <tr>
              <th style="width: 28mm;">Aspect</th>
              <th>${esc(cols[0])}</th>
              <th>${esc(cols[1])}</th>
              <th>${esc(cols[2])}</th>
            </tr>
          </thead>
          <tbody>
            ${rows
              .map(
                (row) => `
              <tr>
                <td style="font-weight: 900; font-size: 9.0pt;">${esc(row.label)}</td>
                <td class="line-cell">${renderRuledLines(3, false)}</td>
                <td class="line-cell">${renderRuledLines(3, false)}</td>
                <td class="line-cell">${renderRuledLines(3, false)}</td>
              </tr>`,
              )
              .join('')}
          </tbody>
        </table>
      </div>
      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div class="core-step-head">Step 2 &bull; Weigh Power vs Royal Need</div>
        <div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 800; margin-bottom: 2px;">
          ${esc(r.question || 'Explain which factor mattered most for whether each medieval group stayed safe or lost support.')}
        </div>
        ${renderRuledLines(6, false, true)}
      </div>`;
  }

  // Enq 3 (p. 7): Chronological Causal Web (Push Meets Pull)
  if (arch === 'chronological_causal_web') {
    const milestones = r.milestones || [];
    return `
      <div style="margin-bottom: 6px; flex-shrink: 0;">
        <div class="core-step-head">${esc(r.step1Heading || 'Step 1 • Connect the Three Causal Steps')}</div>
        <div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 700; margin-bottom: 4px;">
          ${esc(r.canvasPrompt || 'Write one clear cause inside each box, then label the link arrow to the next step:')}
        </div>
        ${milestones
          .map(
            (ms, i) => `
          <div style="border: 1.2px solid #000000; padding: 5px 8px; margin-bottom: ${i < milestones.length - 1 ? '3px' : '0'};">
            <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 2px;">
              <span style="font-size: 9.2pt; font-weight: 900;">${i + 1}. ${esc(ms.label)}</span>
              <span style="font-size: 8.6pt; font-weight: 800;">${esc(ms.date)}</span>
            </div>
            <div data-pupil-text="true" style="font-size: 8.9pt; margin-bottom: 2px;">${esc(ms.prompt)}</div>
            ${renderRuledLines(2, false)}
          </div>
          ${i < milestones.length - 1 ? '<div style="text-align: center; font-size: 10pt; font-weight: 900; line-height: 1.1; margin: 1px 0;">&bull;</div>' : ''}`,
          )
          .join('')}
      </div>
      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div class="core-step-head">Step 2 &bull; Push vs Royal Pull Judgement</div>
        <div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 800; margin-bottom: 2px;">
          Which mattered more by 1700—fear pushing newcomers out of Europe, or royal ambition pulling skills into Britain?
        </div>
        ${renderRuledLines(5, false, true)}
      </div>`;
  }

  // Enq 4 (p. 9): Blank Monochrome d3-geo Map + Significance Matrix
  if (arch === 'd3_geo_significance_matrix') {
    const mapSvg = getInlineSvg(r.mapSvg || '/images/ks3_migration_britain/maps/kmb_enq4_empire_ports_mono.svg');
    const sigRows = r.significanceRows || r.rows || [
      { label: 'Olaudah Equiano (1789)', prompt: 'How did his book challenge the slave trade?' },
      { label: 'Ignatius Sancho & Somerset', prompt: 'How did voting and law challenge old barriers?' },
      { label: 'Lascars & Ayahs (1814+)', prompt: 'Why were these workers both vital and neglected?' },
    ];
    return `
      <div style="margin-bottom: 5px; flex-shrink: 0;">
        <div class="core-step-head">${esc(r.mapTitle || 'Step 1 • Locate Atlantic & Indian Ocean Ports (Blank Natural Earth Outline)')}</div>
        <div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 700; margin-bottom: 2px;">
          ${esc(r.mapPrompt || 'Label London, Liverpool/Bristol, the Caribbean, West Africa, and Bengal, then sketch the pre-1869 Cape sea route.')}
        </div>
        <div style="width: 100%; max-height: 58mm; overflow: hidden; display: flex; justify-content: center;">
          ${mapSvg.replace(/\s+width="[^"]*"/i, '').replace(/\s+height="[^"]*"/i, '').replace('<svg ', '<svg style="width: 100%; max-width: 100%; height: 57mm; display: block;" ')}
        </div>
      </div>
      <div style="margin-bottom: 5px;">
        <div class="core-step-head">Step 2 &bull; Weigh Significance Before 1850</div>
        <table class="core-table">
          <thead>
            <tr>
              <th style="width: 34mm;">Person / Group</th>
              <th>Why They Mattered in Britain</th>
            </tr>
          </thead>
          <tbody>
            ${sigRows
              .map(
                (row) => `
              <tr>
                <td style="font-weight: 900; font-size: 9.0pt;">${esc(row.label || row.criterion || '')}<div style="font-weight: 400; font-size: 8.4pt; margin-top: 1px;">${esc(row.prompt || '')}</div></td>
                <td class="line-cell">${renderRuledLines(3, false)}</td>
              </tr>`,
              )
              .join('')}
          </tbody>
        </table>
      </div>
      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div class="core-step-head">Step 3 &bull; Overall Verdict</div>
        <div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 800; margin-bottom: 2px;">
          Explain how Britain’s overseas empire reshaped British streets, law, and rights before 1850.
        </div>
        ${renderRuledLines(4, false, true)}
      </div>`;
  }

  // Enq 5 (p. 11): Living Tension Graph (0–10 Openness & Welcome)
  if (arch === 'living_graph') {
    const events = r.events || [
      { date: '1847', label: 'Liverpool Famine' },
      { date: '1850s', label: 'Navvy & Dock Boom' },
      { date: '1881+', label: 'Jewish Refuge' },
      { date: '1897', label: 'Punch Cartoons' },
      { date: '1905', label: 'Aliens Act' },
    ];
    const shortEventLabel = (s) => {
      const txt = String(s || '');
      if (/famine/i.test(txt)) return 'Liverpool Famine';
      if (/navvy/i.test(txt)) return 'Navvy & Dock Boom';
      if (/pogrom|refuge/i.test(txt)) return 'East End Refuge';
      if (/punch/i.test(txt)) return 'Aid vs Punch';
      if (/aliens/i.test(txt)) return 'Aliens Act & Asylum';
      return txt.length <= 20 ? txt : txt.slice(0, 20).replace(/\s+\S*$/, '');
    };
    return `
      <div style="margin-bottom: 6px; flex-shrink: 0;">
        <div class="core-step-head">${esc(r.pinStepLabel || 'Step 1 • Plot Five Dated Events & Join With a Line')}</div>
        <div style="width: 100%;">
          <svg viewBox="0 0 680 230" style="width: 100%; height: 60mm; display: block;">
            <text x="16" y="12" font-size="11" font-weight="800" fill="#000000">10  Open / Welcoming</text>
            <text x="16" y="114" font-size="11" font-weight="700" fill="#000000">5   Mixed</text>
            <text x="16" y="200" font-size="11" font-weight="800" fill="#000000">0   Hostile / Closed</text>
            <line x1="150" y1="10" x2="150" y2="202" stroke="#000000" stroke-width="1.8"/>
            <line x1="150" y1="202" x2="665" y2="202" stroke="#000000" stroke-width="1.8"/>
            ${[0, 2, 4, 6, 8, 10]
              .map((v) => {
                const y = 202 - v * 19;
                return `<line x1="145" y1="${y}" x2="665" y2="${y}" stroke="#000000" stroke-width="${v === 0 ? '1.8' : '0.6'}" stroke-dasharray="${v === 0 ? 'none' : '4 4'}"/>`;
              })
              .join('')}
            ${events
              .map((ev, i) => {
                const x = 195 + i * 108;
                return `
                  <line x1="${x}" y1="12" x2="${x}" y2="202" stroke="#000000" stroke-width="0.5" stroke-dasharray="2 4"/>
                  <text x="${x}" y="218" text-anchor="middle" font-size="10.5" font-weight="900" fill="#000000">${esc(ev.date)}</text>
                  <text x="${x}" y="229" text-anchor="middle" font-size="8.4" font-weight="600" fill="#000000">${esc(shortEventLabel(ev.label))}</text>`;
              })
              .join('')}
          </svg>
        </div>
      </div>
      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div class="core-step-head">Step 2 &bull; Explain Your Biggest Shift</div>
        <div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 800; margin-bottom: 2px;">
          Name the event where you placed your biggest drop or rise. In one short paragraph, explain why the 1905 Aliens Act did not close the door completely.
        </div>
        ${renderRuledLines(10, false, true)}
      </div>`;
  }

  // Enq 1 (centrepiece_source_halo) & Enq 6 (historian_extract_audit) render natively via shared Core KS3 Edition v2 engine!
  return '';
}

const KMB_CONFIG = {
  unitId: 'ks3_migration_britain',
  totalPages: 16,
  dateRange: 'c. AD 43–1905',
  unitTitle: 'Migration to Britain Through Time',
  subtitle: 'Romans, Vikings, Normans, Expulsion, Black Tudors, Huguenots, Lascars, Famine & 1905',
  versoKickerMeta: 'Key Stage 3 History • Migration to Britain Through Time (c. AD 43–1905)',
  overviewHeading: 'How Did Migration Shape Britain Before Windrush?',
  secondOverviewPara:
    'In every enquiry, compare what rulers passed in law with how newcomers actually lived—testing coins, letters, plaques, and historians’ arguments side by side.',
  versoNoteRows: 23,
  showSharedWriteUpSpread: false,
  showRightPageWriteUpStrip: false,

  coverDiptych: {
    layout: 'stacked',
    left: {
      badge: '1. Hadrian’s Wall Frontier (c. AD 122)',
      imagePath: '/images/upgraded/ks2-ancient/romans_l4_banner_hadrians_wall_steel_rigg.jpg',
      alt: 'Hadrian’s Wall skirting Steel Rigg crags in Northumberland',
      pos: 'center 48%',
    },
    right: {
      badge: '2. Brick Lane Chapel, Synagogue & Mosque (1743+)',
      imagePath: '/images/migrants_britain/l12_src_d_brick_lane_synagogue_mosque.jpg',
      alt: 'Brick Lane building founded by Huguenots in 1743, later synagogue and mosque',
      pos: 'center 35%',
    },
    creditLine: 'Hadrian’s Wall, Steel Rigg (CC BY-SA 2.0) • Brick Lane Mosque, London (Fred Romero, CC BY 2.0)',
  },

  workedStage1Model: [
    {
      cue: 'Example [1.1] Vindolanda',
      note: 'Birch ink notes → mixed empire troops (AD 43+)',
    },
    {
      cue: 'Aurelian Moors?',
      note: 'North African unit guarding Aballava fort',
    },
    {
      cue: 'Frontier life?',
      note: 'Many tongues, faiths & foods in 1 garrison',
    },
  ],

  customTaskBody: renderKmbCustomTaskBody,

  backCover: {
    yearLabel: 'KEY STAGE 3 BREADTH STUDY • c. AD 43–1905',
    anchorDates: [
      { date: 'AD 43–410', event: 'Roman conquest & mixed frontier garrisons; legions withdraw (AD 410)' },
      { date: '793 & 866', event: 'Viking raid on Lindisfarne (793); Danish capture of York / Jorvik (866)' },
      { date: '1066–1290', event: 'Norman Conquest (1066), York attack (1190) & 1290 Jewish expulsion' },
      { date: '1509 & 1685', event: 'John Blanke’s pay petition (1509); c. 50,000 Huguenots settle in Britain (1685)' },
      { date: '1772–1789', event: 'Somerset ruling (1772), Sancho votes (1774) & Equiano’s book (1789)' },
      { date: '1847 & 1905', event: '300,000 famine arrivals in Liverpool (1847) & 1905 Aliens Act' },
    ],
  },
};

function compileWorkbookHtml() {
  return buildCoreKs3Html(KMB_CONFIG);
}

async function compileKs3MigrationBritainWorkbook() {
  return compileCoreKs3Workbook(KMB_CONFIG);
}

if (require.main === module) {
  compileKs3MigrationBritainWorkbook().catch((err) => {
    console.error('[FATAL]', err);
    process.exit(1);
  });
}

module.exports = {
  compileKs3MigrationBritainWorkbook,
  compileWorkbookHtml,
};
