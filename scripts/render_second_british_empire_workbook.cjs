/**
 * scripts/render_second_british_empire_workbook.cjs
 *
 * CORE KS3 EDITION v2 — DECLARATIVE UNIT CONFIG + UNEXPECTED MUSEUM
 * Unit: Year 8 — The Second British Empire (1783–1914)
 * Engine: `scripts/components/render_core_ks3_workbook.cjs` (`data-core-ks3-engine="v2"`)
 *
 * 16-Page Architecture (4 A3 Sheets, Zero Filler):
 *  - Page 1 (Front Cover): Dual-Perspective Archival Diptych (Walter Crane 1886 + Rani Lakshmibai 1858)
 *  - Pages 2–9 (Enquiries 1–4 × 2 Facing Pages):
 *      * Left Verso (pp. 2, 4, 6, 8): Single-Page Lesson Notes (5-Stage Roadmap, Worked Stage 1 on p. 2,
 *        35mm Cue Margin + 23 × 8.5mm open lines + 6-term Key Words Checklist)
 *      * Right Recto (pp. 3, 5, 7, 9 — Fluid Content-First, >= 9.0pt, Zero Bottom Write-Up Strips):
 *          - Enq 1 (p. 3): Open 4-Milestone Causation Web + William Robinson (1836) & Crane 1886 Map QR
 *          - Enq 2 (p. 5): 3-Phase Textile Reversal Matrix + 1775 Dacca Petition & 1765 Diwani Tour QR
 *          - Enq 3 (p. 7): Unboxed Primary Source Margin Audit (Barrackpore vs Azamgarh 1857) + 1857 Map QR
 *          - Enq 4 (p. 9): Borderless d3-geo Africa Partition Map + Kipling/Lobengula + Berlin 1884 QR + Matrix
 *  - Pages 10–11 (Sheet 5 Physical Centrefold — Full Colour):
 *      * Spiridione Roma (1778, East India House) vs Bellary Famine Relief (1877, Madras) + Audio Tours
 *  - Pages 12–15 (Enquiries 5–6 × 2 Facing Pages):
 *      * Enq 5 (p. 13): Curzon (1901) vs Naoroji (1901) Audit Table + Punch 1843 Capital & Labour Tour QR
 *      * Enq 6 (p. 15): 3-Force Decolonisation Matrix + Nkrumah (1957) vs Macmillan (1960) + Suez 1956 Photo
 *  - Pages 16–17: Shared Extended Enquiry Write-Up Spread (Full-Width Open Lines)
 *  - Page 18: Unexpected Museum Finale (6 genuinely unseen commercial-cleared material-culture objects)
 *  - Page 19: Single Open Unlabelled Extended Response & Class Notes Page
 *  - Page 20: Shared v3 KS3 Editorial Outside Back Cover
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

function renderSbeCustomTaskBody(cfg, r, helpers) {
  const {
    renderRuledLines,
    renderTransferFooter,
    renderBottomSourceQrBlock,
    renderOpenCanvasPromptBank,
    renderCoreHomeworkQrBadge,
    buildCoreHomeworkQrUrl,
  } = helpers;
  const arch = r.archetype;

  // Enq 2 (p. 5): 3-Phase Textile Reversal Matrix + Bottom 1775 Dacca Petition & 1765 Diwani Audio Tour QR
  if (arch === 'regime_comparison_matrix') {
    const cols = r.columns || [
      'Economic Shift',
      '1650–1700 Mughal Workshop',
      '1721–1765 Calico Acts & Diwani',
      '1800–1850 Mills & Tariff Wall',
    ];
    const rows = r.rows || [];
    return `
      <div style="margin-bottom: 5px;">
        <div class="core-step-head">${esc(r.step1Heading || 'Step 1 • Complete the 3-Phase Textile Reversal Matrix From Your Notes')}</div>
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
                  ${row.c1 ? `<strong>Starter:</strong> ${esc(row.c1)}` : renderRuledLines(2, false)}
                </td>
                <td class="${row.c2 ? '' : 'line-cell'}" style="${row.c2 ? 'font-weight: 700;' : ''}">
                  ${row.c2 ? esc(row.c2) : renderRuledLines(2, false)}
                </td>
                <td class="${row.c3 ? '' : 'line-cell'}" style="${row.c3 ? 'font-weight: 700;' : ''}">
                  ${row.c3 ? esc(row.c3) : renderRuledLines(2, false)}
                </td>
              </tr>`,
              )
              .join('')}
          </tbody>
        </table>
      </div>
      ${renderBottomSourceQrBlock(r.bottomSource)}`;
  }

  // Enq 3 (p. 7): Unboxed Primary Source Margin Audit (Barrackpore vs Azamgarh 1857) + 1857 Map Tour QR
  if (arch === 'primary_extract_margin_audit') {
    const ex = r.extracts || [];
    const qrUrl = buildCoreHomeworkQrUrl({ tourId: r.tourId });
    return `
      <div style="display: flex; flex-direction: column; gap: 6px; margin-bottom: 5px;">
        ${ex
          .map((item, idx) => {
            const quoteText = Array.isArray(item.lines) ? item.lines.join(' ') : item.quote || item.text || '';
            return `
          <div style="padding-bottom: 4px; ${idx === 0 ? 'border-bottom: 1.1px solid #000000;' : ''}">
            <div class="core-step-head">Step ${idx + 1} &bull; ${esc(String(item.label || '').replace(/^Source\s+\d+\s*[•·]\s*/i, ''))}</div>
            <div style="display: grid; grid-template-columns: 1.25fr 1fr; gap: 10px; align-items: start;">
              <div>
                <div style="border-left: 3px solid #000000; padding: 1px 0 1px 8px; margin-bottom: 2px;">
                  <div data-pupil-text="true" class="core-extract-lora" style="font-size: 9.6pt; line-height: 1.38;">${esc(quoteText)}</div>
                  ${item.attribution ? `<div data-caption="true" style="font-size: 8.3pt; font-weight: 700; font-style: italic; margin-top: 2px; color: #000000;">${esc(item.attribution)}</div>` : ''}
                </div>
              </div>
              <div>
                <div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 800; margin-bottom: 1px;">${esc(item.marginPrompt || '')}</div>
                ${renderRuledLines(3, false)}
              </div>
            </div>
          </div>`;
          })
          .join('')}
      </div>

      <div style="border-top: 2px solid #000000; padding-top: 4px; margin-bottom: 4px;">
        <div style="display: flex; align-items: flex-start; justify-content: space-between; gap: 10px;">
          <div style="flex: 1; min-width: 0;">
            <div class="core-step-head" style="margin-bottom: 2px;">${esc(r.corroborationHeading || 'Step 3 • Scale & Limits Check')}</div>
            <div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 700; margin-bottom: 1px;">${esc(r.corroborationPrompt || '')}</div>
            <div data-pupil-text="true" style="font-size: 9.0pt; font-style: italic; color: #000000;">${esc(r.accessNote || 'Inspect the 1857–59 map on Class Whiteboard or scan at home')}</div>
          </div>
          ${renderCoreHomeworkQrBadge({ url: qrUrl, label: r.qrLabel || '1857–59 Map', sizeMm: 15 })}
        </div>
        ${renderRuledLines(2, false)}
      </div>

      ${renderTransferFooter(2, true)}`;
  }

  // Enq 4 (p. 11): Borderless d3-geo Africa Map + Unboxed Paired Voices + Berlin 1884 QR + Closed 3-Row Matrix
  if (arch === 'd3_geo_significance_matrix') {
    const mapSvg = getInlineSvg(r.svg_url || '/images/second_british_empire/maps/sbe_enq4_africa_partition_mono.svg');
    const voices = r.pairedVoices || [];
    const sigRows = r.significanceRows || [];
    const qrUrl = buildCoreHomeworkQrUrl({ tourId: r.tourId });
    return `
      <div style="margin-bottom: 4px;">
        <div class="core-step-head">${esc(r.mapTitle || 'Step 1 • Scramble for Africa & Resistance Map (1879–1914)')}</div>
        ${r.mapPrompt ? `<div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 700; margin-bottom: 2px;">${esc(r.mapPrompt)}</div>` : ''}
        <div style="width: 100%; overflow: hidden;">
          <div style="width: 100%; max-height: 55mm; display: flex; justify-content: center;">
            ${mapSvg.replace('<svg ', '<svg style="width: 100%; height: 54mm; display: block;" ')}
          </div>
        </div>
      </div>

      <div style="border-top: 2px solid #000000; padding-top: 4px; margin-bottom: 5px;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px; margin-bottom: 3px;">
          <span style="font-size: 9.1pt; font-weight: 900; text-transform: uppercase; color: #000000;">Step 2 &bull; Contrasting Voices &amp; Berlin Conference (Audio Tour)</span>
          <span data-pupil-text="true" style="font-size: 9.0pt; font-style: italic; font-weight: 700; color: #000000;">${esc(r.accessNote || 'Inspect on Class Whiteboard or scan at home')}</span>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr 17.5mm; gap: 9px; align-items: start;">
          ${voices
            .map(
              (v) => `
            <div style="border-left: 2.8px solid #000000; padding-left: 7px;">
              <div data-pupil-text="true" style="font-size: 9.0pt; font-weight: 900; text-transform: uppercase;">${esc(v.label || '')}</div>
              <div data-caption="true" style="font-size: 8.2pt; font-weight: 700; font-style: italic; margin-bottom: 2px;">${esc(v.attribution || '')}</div>
              <div data-pupil-text="true" class="core-extract-lora" style="font-size: 9.1pt; line-height: 1.32; color: #000000;">${esc(v.quote || '')}</div>
            </div>`,
            )
            .join('')}
          ${renderCoreHomeworkQrBadge({ url: qrUrl, label: r.qrLabel || 'Berlin 1884', sizeMm: 16 })}
        </div>
      </div>

      <div style="margin-bottom: 4px;">
        <div class="core-step-head">Step 3 &bull; Sort How Borders, Weapons &amp; Ideology Drove Partition</div>
        <table class="core-table">
          <tbody>
            ${sigRows
              .map(
                (sr) => `
              <tr>
                <td style="width: 60mm; font-weight: 900; font-size: 9.0pt;">
                  <div>${esc(sr.criterion)}</div>
                  <div style="font-weight: 600; font-size: 9.0pt; line-height: 1.22;">${esc(sr.prompt)}</div>
                </td>
                <td class="line-cell">${renderRuledLines(2, false)}</td>
              </tr>`,
              )
              .join('')}
          </tbody>
        </table>
      </div>

      ${renderTransferFooter(2, true)}`;
  }

  // Enq 6 (p. 15): 3-Zone Open-Canvas Prototype (3-Force Decolonisation Matrix + Voices & Suez Bank QR + Full-Width Canvas)
  if (arch === 'custom_decolonisation_matrix') {
    const rows = r.rows || [];
    const extracts = r.extracts || [];
    const bs = r.bottomSource || {};
    return `
      <div style="margin-bottom: 4px; flex-shrink: 0;">
        <div class="core-step-head">${esc(r.step1Heading || 'Step 1 • Compare Three Forces Driving Decolonisation')}</div>
        <table class="core-table">
          <thead>
            <tr>
              <th style="width: 44mm;">Force</th>
              <th>What Happened &amp; Why It Weakened British Rule</th>
            </tr>
          </thead>
          <tbody>
            ${rows
              .map(
                (row) => `
              <tr>
                <td style="font-weight: 900; font-size: 9.0pt;">
                  <div>${esc(row.label)}</div>
                  <div style="font-weight: 600; font-size: 8.6pt; line-height: 1.2;">${esc(row.prompt)}</div>
                </td>
                <td class="line-cell">
                  ${row.starter ? `<div style="font-size: 8.8pt; font-weight: 700; margin-bottom: 2px;"><strong>Starter:</strong> ${esc(row.starter)}</div>${renderRuledLines(2, false)}` : renderRuledLines(3, false)}
                </td>
              </tr>`,
              )
              .join('')}
          </tbody>
        </table>
      </div>
      ${renderOpenCanvasPromptBank({
        heading: 'Step 2 • Written Questions',
        accessNote: 'Inspect Port Said photo on Whiteboard or scan QR',
        pairedVoices: extracts.map((ex) => ({ label: ex.label, quote: ex.quote })),
        prompts: [
          { tag: 'Q1', title: 'Kwame Nkrumah (1957)', text: (extracts[0] && extracts[0].prompt) || '' },
          { tag: 'Q2', title: 'Harold Macmillan (1960)', text: (extracts[1] && extracts[1].prompt) || '' },
          { tag: 'Q3', title: 'Port Said Oil Depots (Nov 1956, IWM MH 23509)', text: bs.prompt || '' },
        ],
        qr: { sourceLetter: bs.sourceLetter, tourId: bs.tourId, qrLabel: 'Suez 1956' },
        canvasLegendLeft: 'Q',
        initialRows: 5,
      })}`;
  }

  // Enq 1 (chronological_causal_web) and Enq 5 (historian_extract_audit)
  // render natively via shared Core KS3 Edition v2 engine.
  return '';
}

const SBE_CONFIG = {
  unitId: 'second_british_empire',
  totalPages: 20,
  dateRange: '1783–1965',
  unitTitle: 'The Second British Empire & Decolonisation',
  subtitle: 'Naval Power, Bengal, 1857, Scramble for Africa, Drain Theory & 1947–1965 Decolonisation',
  versoKickerMeta: 'Key Stage 3 History • The Second British Empire & Decolonisation (1783–1965)',
  overviewHeading: 'How Did Britain Build—and Rapidly Dismantle—a Global Empire?',
  secondOverviewPara:
    'Test official Victorian claims against Bengal, 1857, Africa, Naoroji, and post-1945 Decolonisation.',
  versoNoteRows: 23,
  showSharedWriteUpWithMuseum: true,
  showSharedWriteUpSpread: false,
  showRightPageWriteUpStrip: false,
  getLessonBasePage: (idx) => [2, 4, 6, 8, 12, 14][idx],

  coverDiptych: {
    layout: 'stacked',
    left: {
      badge: '1. Imperial Federation Map (1886)',
      imagePath: '/images/ks3_sbe/sbe_l1_s0_imperial_federation_map_1886.jpg',
      alt: 'Walter Crane Imperial Federation Map of the World (1886)',
      pos: 'center center',
    },
    right: {
      badge: '2. Rani Lakshmibai of Jhansi (1858)',
      imagePath: '/images/ks3_sbe/sbe_l3_b3_rani_of_jhansi_siege_1858.jpg',
      alt: 'Rani Lakshmibai leading defence of Jhansi Fort, 1858',
      pos: 'center 22%',
    },
    creditLine: 'Walter Crane Map (1886, BPL M8682, PD) • Rani Lakshmibai at Jhansi (Wellcome p3kph46d, PD)',
  },

  workedStage1Model: [
    {
      cue: 'Example [1.1] Trade',
      note: 'Mercantilism → closed trade; colonial goods only on British ships',
    },
    {
      cue: 'Navigation Acts?',
      note: 'Forced sugar, cotton & timber via British ports → enriched merchants',
    },
    {
      cue: '1783 shift?',
      note: 'Lost 13 American colonies → pivoted East to India & sea lanes',
    },
  ],

  centrefold: {
    afterLessonIndex: 4,
    coverDirectoryTitle: 'Centrefold Art Gallery & Audio Tours: 1778 vs 1877 Bellary',
    coverDirectorySub: 'Look → Listen (Audio Tours A & B) → Compare East India fantasy against famine reality.',
    left: {
      pageNum: 10,
      lessonNum: 1,
      kicker: 'Sheet 5 Centrefold (Left) • Artwork A: 1778 • Official Company Fantasy',
      heading: 'Look → Listen → Annotate: The East Offering its Riches to Britannia (1778)',
      imagePath: '/images/ks3_sbe/sbe_l2_b2_east_offering_riches_britannia_1778.jpg',
      imageAlt: 'Spiridione Roma, The East Offering its Riches to Britannia (1778 oil ceiling painting)',
      captionHtml: '<strong>Spiridione Roma</strong>, <em>The East Offering its Riches to Britannia</em> (1778, BL Foster 245, PD)',
      clues: [
        { title: 'Clue 1 (High Rock)', detail: 'Pale Britannia seated high beside lion &amp; pearls.' },
        { title: 'Clue 2 (Centre Low)', detail: 'Kneeling India offering jewels; China lifting porcelain.' },
        { title: 'Clue 3 (Right &amp; Sea)', detail: 'Mercury, porters with bales &amp; East Indiaman ship.' },
      ],
      tourId: 'sbe_cf_east_riches_1778',
      tourLabel: 'A',
      narratorLabel: 'Male Historian (~30s)',
      tourShortTitle: 'Imperial Fantasy (1778)',
      contextHeading: 'Commissioned Context (1778)',
      contextHtml: 'Painted for East India House directors—turning armed <strong>1765 Diwani</strong> taxes into “willing gifts”.',
      prompt1: 'Step 2 Notes (Painting A • 1778): What 3 visual tricks make Britannia look superior &amp; Asia seem eager to hand over wealth?',
      prompt2: 'Step 3A • Hidden Silences: What realities of Bengal taxes &amp; Company power does Roma leave outside this frame?',
      footerQuip: 'Physical Centrefold (Left) • Pair directly with Bellary Famine Camp (1877) on facing Page 11.',
    },
    right: {
      pageNum: 11,
      lessonNum: 4,
      kicker: 'Sheet 5 Centrefold (Right) • Artwork B: 1877 • Lived Colonial Reality',
      heading: 'Look → Listen → Compare: Famine Relief at Bellary, Madras (1877)',
      imagePath: '/images/madras_famine_1877.jpg',
      imageAlt: 'Illustrated London News wood engraving of Distribution of Relief at Bellary, Madras Presidency (1877)',
      captionHtml: '<strong>Illustrated London News</strong> (&lsquo;Johnson&rsquo;, 1877), <em>Relief at Bellary, Madras</em> (Wellcome L0057038, PD)',
      clues: [
        { title: 'Clue 1 (Raised Step)', detail: 'British officials towering above crowd with lists.' },
        { title: 'Clue 2 (Foreground)', detail: 'Starving father cupping hands beside thin child.' },
        { title: 'Clue 3 (Crowd)', detail: 'Waiting mothers &amp; families by thatched huts.' },
      ],
      tourId: 'sbe_cf_bellary_famine_1877',
      tourLabel: 'B',
      narratorLabel: 'Female Historian (~30s)',
      tourShortTitle: 'Bellary Famine (1877)',
      contextHeading: 'Archival Context (1877)',
      contextHtml: 'During the <strong>1876–78 Great Famines</strong>, Viceroy Lytton kept wheat exports moving while ~10 million died.',
      prompt1: 'Step 2 Notes (Engraving B • 1877): How do posture, height &amp; food distribution show unequal colonial power?',
      prompt2: 'Step 3B • Centrefold Compare (1778 vs 1877): How does Bellary dismantle Roma’s painting of willing prosperity?',
      prompt2Hint: 'Compare: Who sits or stands above? • What passes between hands? • Whose reality was hidden in 1778?',
      footerQuip: 'Physical Centrefold (Right) • Carry this 1778 vs 1877 contrast into Enquiries 5–6 (pp. 12–15).',
    },
  },

  customTaskBody: renderSbeCustomTaskBody,

  backCover: {
    yearLabel: 'KEY STAGE 3 DEPTH STUDY • 1783–1965',
    anchorDates: [
      { date: '1805', event: 'Battle of Trafalgar confirms British naval supremacy' },
      { date: '1857–58', event: 'Indian Rebellion & start of direct Crown Raj' },
      { date: '1884–85', event: 'Berlin Conference sets European partition rules' },
      { date: '1892–1901', event: 'Naoroji enters Parliament & publishes Drain Theory' },
      { date: 'Aug 1947', event: 'Indian Independence & Partition displace ~14 million' },
      { date: '1956–63', event: 'Suez retreat, Ghana (1957), Wind of Change & Kenya' },
    ],
  },
};

function compileWorkbookHtml() {
  return buildCoreKs3Html(SBE_CONFIG);
}

async function compileSecondBritishEmpireWorkbook() {
  return compileCoreKs3Workbook(SBE_CONFIG);
}

if (require.main === module) {
  compileSecondBritishEmpireWorkbook().catch((err) => {
    console.error('[FATAL]', err);
    process.exit(1);
  });
}

module.exports = {
  compileSecondBritishEmpireWorkbook,
  compileWorkbookHtml,
};
