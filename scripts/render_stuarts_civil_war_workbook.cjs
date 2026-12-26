/**
 * scripts/render_stuarts_civil_war_workbook.cjs
 *
 * CORE KS3 EDITION v2 — DECLARATIVE UNIT CONFIG + UNEXPECTED MUSEUM
 * Unit: A World Turned Upside Down: Stuarts, Civil War, Witchcraft & 1689 (1603–1689)
 * Engine: `scripts/components/render_core_ks3_workbook.cjs` (`data-core-ks3-engine="v2"`)
 *
 * 16-Page Architecture (4 A3 Sheets, Zero Filler):
 *  - Page 1 (Front Cover): Dual-Perspective Archival Diptych (Charles I Commons 1642 + Agreement of the People 1647)
 *  - Pages 2–13 (6 Enquiries × 2 Facing Pages):
 *      * Left Verso: Lesson Notes (5-Stage Roadmap, Worked Stage 1 lines 1–3 on Enq 1 p. 2,
 *        35mm Cue Margin + 23 × 8.5mm open lines + Key Words Checklist)
 *      * Right Recto (Content-Led, >= 9.0pt, Zero Bottom Write-Up Strips, Zero [X.Y] Brackets):
 *          - Enq 1 (p. 3):  Chronological Causal Web (1603–1625) + Primary Voice (James I 1610)
 *          - Enq 2 (p. 5):  3-Kingdom Comparison Matrix (Scotland | Ireland | England)
 *          - Enq 3 (p. 7):  Consequence Shockwave Audit (1645–1649)
 *          - Enq 4 (p. 9):  Centrepiece Annotation Halo (Discovery of Witches 1647) + John Gaule (1646)
 *          - Enq 5 (p. 11): Historians' Debate Audit (Tyrant vs Reformer views of Cromwell)
 *          - Enq 6 (p. 13): Living Tension Graph (Unchecked Royal Power 1660–1689) + Bill of Rights
 *  - Page 14: Unexpected Museum Finale (6 unseen commercial-cleared relics + spoiler-free Find #6 clues)
 *  - Page 15: Single Open Unlabelled Response & Notes Page (30 × 8.5mm lines)
 *  - Page 16: Shared v3 KS3 Editorial Outside Back Cover
 */

const {
  compileCoreKs3Workbook,
  buildCoreKs3Html,
  esc,
} = require('./components/render_core_ks3_workbook.cjs');

function renderScwCustomTaskBody(cfg, r, helpers) {
  const { renderRuledLines } = helpers;
  const arch = r.archetype;

  // Enq 1 (p. 3): Chronological Causal Web (1603–1625)
  if (arch === 'chronological_causal_web') {
    const milestones = r.milestones || [];
    return `
      <div style="margin-bottom: 5px; flex-shrink: 0;">
        <div class="core-step-head">${esc(r.step1Heading || 'Step 1 • Connect the Three Causal Steps')}</div>
        <div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 700; margin-bottom: 4px;">
          ${esc(r.canvasPrompt || 'Write one clear cause inside each box and label the arrow linking each step to the next:')}
        </div>
        ${milestones
          .map(
            (ms, i) => `
          <div style="border: 1.2px solid #000000; padding: 4px 8px; margin-bottom: ${i < milestones.length - 1 ? '2px' : '0'};">
            <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 1px;">
              <span style="font-size: 9.2pt; font-weight: 900;">${i + 1}. ${esc(ms.label)}</span>
              <span style="font-size: 8.6pt; font-weight: 800;">${esc(ms.date)}</span>
            </div>
            <div data-pupil-text="true" style="font-size: 8.9pt; margin-bottom: 2px;">${esc(ms.prompt)}</div>
            ${renderRuledLines(2, false)}
          </div>
          ${i < milestones.length - 1 ? '<div style="text-align: center; font-size: 10pt; font-weight: 900; line-height: 1.05; margin: 1px 0;">&darr;</div>' : ''}`,
          )
          .join('')}
      </div>
      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div class="core-step-head">${esc(r.counterfactual?.heading || 'Step 2 • What If Test')}</div>
        <div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 800; margin-bottom: 2px;">
          ${esc(r.counterfactual?.prompt || 'If James had kept Parliament’s 1621 Protestation instead of tearing it out, would mistrust have ended—or why not?')}
        </div>
        ${renderRuledLines(6, false, true)}
      </div>`;
  }

  // Enq 2 (p. 5): 3-Kingdom Comparison Matrix (zero pre-filled answer cells!)
  if (arch === 'regime_comparison_matrix') {
    const cols = r.columns || ['Scotland (1637–40)', 'Ireland (1641)', 'England (1629–42)'];
    const rows = r.rows || [];
    return `
      <div style="margin-bottom: 6px;">
        <div class="core-step-head">Step 1 &bull; Compare All Three Kingdoms From Your Lesson Notes</div>
        <table class="core-table">
          <thead>
            <tr>
              <th style="width: 28mm;">Question</th>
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
                <td class="line-cell">${renderRuledLines(4, false)}</td>
                <td class="line-cell">${renderRuledLines(4, false)}</td>
                <td class="line-cell">${renderRuledLines(4, false)}</td>
              </tr>`,
              )
              .join('')}
          </tbody>
        </table>
      </div>
      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div class="core-step-head">Step 2 &bull; Similarity vs Difference Synthesis</div>
        <div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 800; margin-bottom: 2px;">
          ${esc(r.question || 'State one strong similarity and one sharp difference across Scotland, Ireland, and England.')}
        </div>
        ${renderRuledLines(7, false, true)}
      </div>`;
  }

  // Enq 3 (p. 7): Consequence Shockwave Audit (1645–1649)
  if (arch === 'consequence_shockwave_audit') {
    const rings = r.rings || [];
    const splitCols = r.splitColumns || [];
    return `
      <div style="margin-bottom: 6px; flex-shrink: 0;">
        <div class="core-step-head">Step 1 &bull; Trace Three Expanding Waves After Naseby (1645–1649)</div>
        ${rings
          .map(
            (ring, i) => `
          <div style="border: 1.2px solid #000000; padding: 4px 8px; margin-bottom: ${i < rings.length - 1 ? '3px' : '0'};">
            <div style="font-size: 9.1pt; font-weight: 900; margin-bottom: 1px;">${esc(ring.ring)}</div>
            <div data-pupil-text="true" style="font-size: 8.8pt; margin-bottom: 2px;">${esc(ring.prompt)}</div>
            ${renderRuledLines(2, false)}
          </div>
          ${i < rings.length - 1 ? '<div style="text-align: center; font-size: 10pt; font-weight: 900; line-height: 1.05; margin: 1px 0;">&darr;</div>' : ''}`,
          )
          .join('')}
      </div>
      ${
        splitCols.length >= 2
          ? `<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 6px;">
              ${splitCols
                .map(
                  (col) => `
                <div>
                  <div class="core-step-head">${esc(col.heading)}</div>
                  <div data-pupil-text="true" style="font-size: 8.8pt; margin-bottom: 2px;">${esc(col.prompt)}</div>
                  ${renderRuledLines(5, false)}
                </div>`,
                )
                .join('')}
            </div>`
          : ''
      }
      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div class="core-step-head">Step 2 &bull; Longest-Lasting Consequence</div>
        <div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 800; margin-bottom: 2px;">
          ${esc(r.verdictPrompt || 'Did radical groups fail in 1649, or did they plant ideas that still mattered later?')}
        </div>
        ${renderRuledLines(5, false, true)}
      </div>`;
  }

  // Enq 6 (p. 13): Living Tension Graph (0–10 Unchecked Royal Power, 1660–1689)
  if (arch === 'living_graph') {
    const events = r.events || [
      { date: '1660', label: 'Restoration' },
      { date: '1665', label: 'Great Plague' },
      { date: '1667', label: 'Rebuilding Act' },
      { date: '1688', label: 'Seven Bishops' },
      { date: '1689', label: 'Bill of Rights' },
    ];
    const SHORT_GRAPH_LABELS = {
      '1660': 'Restoration',
      '1665': 'Great Plague',
      '1667': 'Rebuilding Act',
      '1688': 'Seven Bishops',
      '1689': 'Bill of Rights',
    };
    return `
      <div style="margin-bottom: 6px; flex-shrink: 0;">
        <div class="core-step-head">${esc(r.pinStepLabel || 'Step 1 • Plot Five Dated Events & Join With a Line')}</div>
        <div style="width: 100%;">
          <svg viewBox="0 0 680 230" style="width: 100%; height: 60mm; display: block;">
            <text x="16" y="14" font-size="11" font-weight="800" fill="#000000">10  Unchecked Crown</text>
            <text x="16" y="114" font-size="11" font-weight="700" fill="#000000">5   Shared Power</text>
            <text x="16" y="200" font-size="11" font-weight="800" fill="#000000">0   Strict Limits</text>
            <line x1="158" y1="10" x2="158" y2="202" stroke="#000000" stroke-width="1.8"/>
            <line x1="158" y1="202" x2="665" y2="202" stroke="#000000" stroke-width="1.8"/>
            ${[0, 2, 4, 6, 8, 10]
              .map((v) => {
                const y = 202 - v * 19;
                return `<line x1="153" y1="${y}" x2="665" y2="${y}" stroke="#000000" stroke-width="${v === 0 ? '1.8' : '0.6'}" stroke-dasharray="${v === 0 ? 'none' : '4 4'}"/>`;
              })
              .join('')}
            ${events
              .map((ev, i) => {
                const x = 205 + i * 105;
                const shortLbl = SHORT_GRAPH_LABELS[String(ev.date)] || ev.label;
                return `
                  <line x1="${x}" y1="12" x2="${x}" y2="202" stroke="#000000" stroke-width="0.5" stroke-dasharray="2 4"/>
                  <text x="${x}" y="218" text-anchor="middle" font-size="10.5" font-weight="900" fill="#000000">${esc(ev.date)}</text>
                  <text x="${x}" y="229" text-anchor="middle" font-size="8.6" font-weight="600" fill="#000000">${esc(shortLbl)}</text>`;
              })
              .join('')}
          </svg>
        </div>
      </div>
      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div class="core-step-head">Step 2 &bull; Weigh Change vs Continuity (1660–1689)</div>
        <div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 800; margin-bottom: 2px;">
          Explain where you marked the sharpest drop in royal power, and name one limit that still remained after 1689.
        </div>
        ${renderRuledLines(10, false, true)}
      </div>`;
  }

  // Enq 4 (centrepiece_source_halo) & Enq 5 (historian_extract_audit) render natively via shared Core KS3 Edition v2 engine!
  return '';
}

const SCW_CONFIG = {
  unitId: 'stuarts_civil_war',
  totalPages: 16,
  dateRange: '1603–1689',
  unitTitle: 'A World Turned Upside Down',
  subtitle: 'Stuarts, Civil War, Witchcraft Trials, Cromwell, Great Fire & the 1689 Bill of Rights',
  versoKickerMeta: 'Key Stage 3 History • Stuarts, Civil War, Witchcraft & 1689 (1603–1689)',
  overviewHeading: 'How Did Three Kingdoms Turn Royal Power Upside Down?',
  secondOverviewPara:
    'Follow ordinary people, MPs, soldiers, and monarchs across Scotland, Ireland, England, and Wales—testing laws, woodcuts, and rival views from 1603 to 1689.',
  versoNoteRows: 23,
  showSharedWriteUpSpread: false,
  showRightPageWriteUpStrip: false,

  coverDiptych: {
    layout: 'stacked',
    left: {
      badge: '1. Charles I Enters the Commons (Jan 1642)',
      imagePath: '/images/ks3_mrp/mrp_l5_card_charles_i_house_of_commons_copley.jpg',
      alt: 'Charles I demanding the five impeached members inside the House of Commons, January 1642',
      pos: 'center 32%',
    },
    right: {
      badge: '2. The Great Fire of London (Sept 1666)',
      imagePath: '/images/stuarts_civil_war/scw_great_fire_london_1666.jpg',
      alt: 'Dutch School painting of the Great Fire of London burning Old St Paul’s in September 1666',
      pos: 'center 42%',
    },
    creditLine: 'J. S. Copley, Five Members (PD) • Dutch School, Great Fire of London, 1666 (PD)',
  },

  workedStage1Model: [
    {
      cue: 'Example [1.1] 1603 Union',
      note: 'James VI rides south → 1 Stuart king, 3 realms',
    },
    {
      cue: 'MPs refuse union?',
      note: 'Fear northern rivals & losing old English laws',
    },
    {
      cue: 'Result?',
      note: 'Scotland, England & Ireland stay separate/wary',
    },
  ],

  customTaskBody: renderScwCustomTaskBody,

  backCover: {
    yearLabel: 'KEY STAGE 3 · YEAR 8 DEPTH STUDY • 1603–1689',
    anchorDates: [
      { date: '1603 & 1605', event: 'Union of the Crowns (1603) & Gunpowder Plot discovered (4 Nov 1605)' },
      { date: '1637–1641', event: 'St Giles’ riot (1637), National Covenant (1638) & Ulster uprising (1641)' },
      { date: '1642 & 1645', event: 'Royal Standard at Nottingham (1642) & Battle of Naseby (14 June 1645)' },
      { date: '1645–1647', event: 'East Anglian witchcraft panic, Hopkins & John Gaule’s 1646 protest' },
      { date: '1649–1658', event: 'Charles I executed (30 Jan 1649), Drogheda, Dunbar & Protectorate' },
      { date: '1660–1689', event: 'Restoration (1660), Plague (1665), Fire (1666) & Bill of Rights (1689)' },
    ],
  },
};

function compileWorkbookHtml() {
  return buildCoreKs3Html(SCW_CONFIG);
}

async function compileStuartsCivilWarWorkbook() {
  return compileCoreKs3Workbook(SCW_CONFIG);
}

if (require.main === module) {
  compileStuartsCivilWarWorkbook().catch((err) => {
    console.error('[FATAL]', err);
    process.exit(1);
  });
}

module.exports = {
  compileStuartsCivilWarWorkbook,
  compileWorkbookHtml,
};
