/**
 * scripts/render_great_war_part2_twopage_workbook.cjs
 *
 * CORE KS3 EDITION v2 — DECLARATIVE UNIT CONFIG + UNEXPECTED MUSEUM
 * Unit: Year 9 — The Great War: Apocalypse & Aftermath (1914–1919) (`great_war_part2`)
 * Engine: `scripts/components/render_core_ks3_workbook.cjs` (`data-core-ks3-engine="v2"`)
 *
 * 16-Page Architecture (4 Folded A3 Sheets, Zero Filler):
 *  - Page 1 (Front Cover): Dual-Perspective Archival Diptych (Lincoln Recruits 1914 + Chilwell Munitionettes 1917)
 *  - Pages 2–7 (Enquiries 1–3 × 2 Facing Pages):
 *      * Left Verso (pp. 2, 4, 6): Single-Page Lesson Notes (5-Stage Roadmap, Worked Stage 1 on p. 2,
 *        35mm Cue Margin + 23 × 8.5mm open lines + 6-term Key Words Checklist)
 *      * Right Recto (pp. 3, 5, 7 — Content-First, >= 9.0pt, Zero Bottom Write-Up Strips):
 *          - Enq 1 (p. 3): Open 4-Anchor Causation Web + Arthur Savage Source D & ‘Scrap of Paper’ QR
 *          - Enq 2 (p. 5): Historians’ Debate Audit (A. J. P. Taylor vs Gary Sheffield) + George Coppard & Trench QR
 *          - Enq 3 (p. 7): 3-Group Imperial Comparison Matrix + Punjabi Sepoy Letter & Boulogne Labour Corps QR
 *  - Pages 8–9 (Sheet 4 Physical Centrefold — Full Colour):
 *      * Ginchy Advance, Somme (9 Sept 1916) vs Chinese Labour Corps at Boulogne (Aug 1917)
 *  - Pages 10–13 (Enquiries 4–5 × 2 Facing Pages):
 *      * Enq 4 (p. 11): Home Front Living Graph (1914–1918) + Lilian Miles Diary & Ration Book QR
 *      * Enq 5 (p. 13): Centrepiece Will Dyson ‘1940 Class’ Halo + Treaty of Versailles Article 231 & Tour QR
 *  - Page 14: Unexpected Museum Finale (6 Pocket Objects From Total War)
 *  - Page 15: Single Open Unlabelled Extended Response & Class Notes Page (30 × 8.5mm lines)
 *  - Page 16: Shared v3 KS3 Editorial Outside Back Cover (Home Read-Aloud Passport & Band Tracker)
 */

const {
  compileCoreKs3Workbook,
  buildCoreKs3Html,
  esc,
} = require('./components/render_core_ks3_workbook.cjs');

function renderGw2CustomTaskBody(cfg, r, helpers) {
  const { renderRuledLines, renderOpenCanvasPromptBank } = helpers;
  const arch = r.archetype;

  // Enq 3 (p. 7): 3-Group Imperial Comparison Matrix + Sepoy Letter & Boulogne QR
  if (arch === 'regime_comparison_matrix') {
    const cols = r.columns || [
      'Dimension',
      'Indian Army (Flanders & Ypres)',
      'ANZACs & BWIR (Gallipoli & Somme)',
      'Chinese Labour & African Porters',
    ];
    const rows = r.rows || [];
    const bs = r.bottomSource || {};
    return `
      <div style="margin-bottom: 5px; flex-shrink: 0;">
        <div class="core-step-head">Step 1 &bull; Compare Three Imperial Groups From Your Lesson Notes</div>
        <table class="core-table">
          <thead>
            <tr>
              <th style="width: 28mm;">${esc(cols[0])}</th>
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
      ${renderOpenCanvasPromptBank({
        heading: r.synthesisHeading || 'Step 2 • Comparing Imperial Service & Erasure',
        accessNote: bs.accessNote || 'Inspect the Boulogne Labour Corps photo on Whiteboard or scan QR at home',
        extract: bs.extract ? { text: bs.extract, attribution: bs.attribution } : null,
        prompts: [
          { tag: 'Q1', title: 'Service & Inequality', text: r.synthesisPrompt || '' },
          { tag: 'Q2', title: 'Punjabi Rajput Soldier Letter (Jan 1915)', text: bs.prompt || '' },
        ],
        qr: { tourId: bs.tourId, qrLabel: bs.qrLabel || 'Labour Corps' },
        canvasLegendLeft: 'Q',
        initialRows: 6,
      })}`;
  }

  // Enq 4 (p. 11): Home Front State Control & Daily Change Living Graph + Lilian Miles Diary & Ration Book QR
  if (arch === 'living_graph') {
    const events = r.events || [];
    const bs = r.bottomSource || {};
    return `
      <div style="margin-bottom: 4px; flex-shrink: 0;">
        <div class="core-step-head">Step 1 &bull; Plot State Control &amp; Daily Change (0–10), Connect the Line &amp; ${esc(r.pinStepLabel || 'Circle the Sharpest Turning Point')}</div>
        <svg viewBox="0 0 920 288" style="width: 100%; height: 60mm; display: block;">
          ${Array.from({ length: 11 })
            .map((_, idx) => {
              const val = 10 - idx;
              const y = 14 + idx * 22;
              const isEven = val % 2 === 0;
              return `
                <line x1="168" y1="${y}" x2="900" y2="${y}" stroke="#000000" stroke-width="${val === 0 ? '2' : isEven ? '0.9' : '0.45'}" ${val === 0 ? '' : isEven ? 'stroke-dasharray="4 3"' : 'stroke-dasharray="2 4"'}/>
                <text x="160" y="${y + 3.5}" font-family="Inter,sans-serif" font-size="${isEven ? '11' : '9'}" font-weight="${isEven ? '800' : '600'}" text-anchor="end" fill="#000000">${val}</text>`;
            })
            .join('')}
          <line x1="168" y1="10" x2="168" y2="236" stroke="#000000" stroke-width="2.2"/>
          <text x="16" y="126" font-family="Inter,sans-serif" font-size="11" font-weight="900" text-anchor="middle" transform="rotate(-90 16,126)" fill="#000000">${esc(r.yAxisTitle || 'STATE CONTROL & DAILY CHANGE (0–10)')}</text>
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
        heading: bs.heading || 'Step 2 • Munitionette Diary & Ration Book Tour',
        accessNote: bs.accessNote || 'Inspect the 1918 Ration Book on Whiteboard or scan QR at home',
        extract: bs.extract ? { text: bs.extract, attribution: bs.attribution } : null,
        prompts: [
          { tag: 'Q1', title: bs.q1Title || 'Women’s Role & Risk', text: bs.q1Text || '' },
          { tag: 'Q2', title: bs.q2Title || 'Change vs Limits on Liberty', text: bs.q2Text || '' },
        ],
        qr: { tourId: bs.tourId, qrLabel: bs.qrLabel || 'Ration Book' },
        canvasLegendLeft: 'Q',
        initialRows: 6,
      })}`;
  }

  // Enq 1 (chronological_causal_web), Enq 2 (historian_extract_audit), Enq 5 (centrepiece_source_halo) render natively via shared engine.
  return '';
}

const GW2_CONFIG = {
  unitId: 'great_war_part2',
  totalPages: 16,
  lessonCount: 5,
  dateRange: '1914–1919',
  unitTitle: 'The Great War',
  subtitle: 'Volunteering, Trenches & Haig, Global Empire, Home Front & Versailles',
  versoKickerMeta: 'Key Stage 3 History • The Great War: Apocalypse & Aftermath (1914–1919)',
  overviewHeading: 'How Did Total Industrialised War Shatter the Modern World?',
  secondOverviewPara:
    'Five enquiries, a Somme & Boulogne photo centrefold, and a 1914–1919 Museum Gallery.',
  versoNoteRows: 22,
  showSharedWriteUpWithMuseum: false,
  showSharedWriteUpSpread: false,
  showRightPageWriteUpStrip: false,
  getLessonBasePage: (idx) => [2, 4, 6, 10, 12][idx],

  coverDiptych: {
    layout: 'stacked',
    left: {
      badge: '1. Recruits at Lincoln (Sept 1914)',
      imagePath: '/images/upgraded/ks3-empire-gw/gw2_l1_banner_lincolnshire_recruits_1914_q53285.jpg',
      alt: 'New recruits of the Lincolnshire Regiment lined up outside Lincoln Racecourse grandstand in September 1914',
      pos: 'center 35%',
    },
    right: {
      badge: '2. Chilwell Factory (July 1917)',
      imagePath: '/images/upgraded/ks3-empire-gw/gw2_l4_banner_chilwell_canary_girls_1917_q30018.jpg',
      alt: 'Female munitions workers standing among rows of heavy artillery shells at National Shell Filling Factory No. 6, Chilwell, July 1917',
      pos: 'center 38%',
    },
    creditLine: 'Lincoln Recruits (1914, IWM PD) • Chilwell Munitionettes (1917, IWM PD)',
  },

  workedStage1Model: [
    {
      cue: 'Example [1.1] Aug 1914',
      note: 'No conscription; regular BEF had barely 120,000 professional soldiers',
    },
    {
      cue: 'Kitchener’s warning?',
      note: 'Predicted 3-year industrial war → called for 500,000 volunteers',
    },
    {
      cue: 'Result in towns?',
      note: 'Recruiting halls flooded as young Britons queued to sign up fast',
    },
  ],

  centrefold: {
    afterLessonIndex: 3,
    coverDirectoryTitle: 'Centrefold Photo Gallery & Audio Tours: Somme (1916) vs Boulogne (1917)',
    coverDirectorySub: 'Look → Listen (Audio Tours A & B) → Compare frontline assault with global wartime labour.',
    left: {
      pageNum: 8,
      lessonNum: 2,
      kicker: 'Sheet 4 Centrefold (Left) • Photograph A: 9 Sept 1916 • Western Front',
      heading: 'Look → Listen → Annotate: Advancing Under Shellfire at Ginchy (1916)',
      imagePath: '/images/upgraded/ks3-empire-gw/gw2_l2_banner_somme_advance_ginchy_1916_q1302.jpg',
      imageAlt: 'British infantry advancing across shell-churned ground under artillery fire near Ginchy during the Battle of the Somme, 9 September 1916',
      captionHtml:
        '<strong>Ernest Brooks</strong>, <em>British Infantry Advancing at Ginchy, Somme</em> (9 Sept 1916, IWM Q1302, PD)',
      clues: [
        { title: 'Clue 1 (Horizon Line)', detail: 'What does the thin distant row of figures tell you about crossing open No Man’s Land?' },
        { title: 'Clue 2 (Foreground Mud)', detail: 'What happened to roads, trees, and farmland across this Somme ridge?' },
        { title: 'Clue 3 (Shell Burst)', detail: 'Where is the photographer standing—and why might his lens miss the deadliest moments?' },
      ],
      tourId: 'gw2_l2_banner',
      tourLabel: 'A',
      narratorLabel: 'Play on Whiteboard or scan at home',
      tourShortTitle: 'Ginchy, Somme',
      contextHeading: 'Archival Context (Sept 1916)',
      contextHtml:
        'Taken two months after 1 July 1916 by official photographer <strong>Ernest Brooks</strong>, showing troops advancing past craters near <strong>Ginchy</strong>.',
      prompt1: 'Step 2 Notes (Photo A • 1916): Which visual details reveal how dangerous industrial trench advances were?',
      prompt2: 'Step 3A • Provenance Check: Using your notes on Page 4, why would British press editors celebrate this photo at home?',
      footerQuip: 'Physical Centrefold (Left) • Compare directly with the Boulogne dock photograph on Page 9.',
    },
    right: {
      pageNum: 9,
      lessonNum: 3,
      kicker: 'Sheet 4 Centrefold (Right) • Photograph B: Aug 1917 • Supply Front',
      heading: 'Look → Listen → Compare: Chinese Labour Corps at Boulogne (1917)',
      imagePath: '/images/great_war_part2/gw2_l3_s3_chinese_labour_corps_boulogne_1917_q3915.jpg',
      imageAlt: 'Members of the Chinese Labour Corps unloading heavy 9.2-inch artillery shells at Boulogne docks under British supervision, August 1917',
      captionHtml:
        '<strong>Official Photograph</strong>, <em>Chinese Labour Corps at Boulogne</em> (Aug 1917, IWM Q3915, PD)',
      clues: [
        { title: 'Clue 1 (Wooden Cart)', detail: 'How heavy do the artillery shells on the horse cart look—and how are they moved?' },
        { title: 'Clue 2 (Uniforms & Supervision)', detail: 'Who wears a British NCO uniform standing right beside the rail wagon doorway?' },
        { title: 'Clue 3 (Boxcar Stencil)', detail: 'What does the faint stencil on the wagon wall reveal about how railways fed the front?' },
      ],
      tourId: 'gw2_l3_src',
      tourLabel: 'B',
      narratorLabel: 'Play on Whiteboard or scan at home',
      tourShortTitle: 'Labour Corps',
      contextHeading: 'Archival Context (Aug 1917)',
      contextHtml:
        'Roughly <strong>140,000 Chinese labourers</strong> worked behind Allied lines unloading live shells, digging trenches, and clearing battlefields.',
      prompt1: 'Step 2 Notes (Photo B • 1917): Record three details showing how global labourers kept British guns firing:',
      prompt2: 'Step 3B • Centrefold Compare (1916 vs 1917): Why do historians need BOTH photos to understand how Britain survived total war?',
      prompt2Hint: 'Compare: Frontline vs Supply Line • Who Is Pictured • What Stays Missing',
      footerQuip: 'Physical Centrefold (Right) • Carry this global perspective into Enquiries 4–5 (pp. 10–13).',
    },
  },

  customTaskBody: renderGw2CustomTaskBody,

  backCover: {
    yearLabel: 'YEAR 9 DEPTH STUDY • 1914–1919',
    anchorDates: [
      { date: 'Aug–Sept 1914', event: 'Kitchener’s Call, Belgium & Pals Battalions' },
      { date: 'Apr–May 1915', event: 'Gallipoli Landings & Shell Crisis Exposed' },
      { date: 'Jan 1916', event: 'Conscription & Conscientious Objector Tribunals' },
      { date: '1 July 1916', event: 'Battle of the Somme (57,470 British Casualties)' },
      { date: '1917–1918', event: 'Canary Girls, Labour Corps & Ration Books' },
      { date: 'Nov 1918–Jun 1919', event: 'Armistice & Treaty of Versailles Signed' },
    ],
  },
};

function compileWorkbookHtml() {
  return buildCoreKs3Html(GW2_CONFIG);
}

async function compileGreatWarPart2Workbook() {
  return compileCoreKs3Workbook(GW2_CONFIG);
}

if (require.main === module) {
  compileGreatWarPart2Workbook().catch((err) => {
    console.error('[FATAL]', err);
    process.exit(1);
  });
}

module.exports = {
  compileGreatWarPart2Workbook,
  compileWorkbookHtml,
};
