/**
 * scripts/render_water_and_sanitation_twopage_workbook.cjs
 *
 * CORE KS3 EDITION v2 — DECLARATIVE UNIT CONFIG + UNEXPECTED MUSEUM
 * Unit: Year 7 — Water & Sanitation Through Time (AD 43–1900) (`water_and_sanitation`)
 * Engine: `scripts/components/render_core_ks3_workbook.cjs` (`data-core-ks3-engine="v2"`)
 *
 * 16-Page Architecture (4 Folded A3 Sheets, Zero Filler):
 *  - Page 1 (Front Cover): Dual-Perspective Archival Diptych (Aquae Sulis AD 70 + Monster Soup 1828)
 *  - Pages 2–7 (Enquiries 1–3 × 2 Facing Pages):
 *      * Left Verso (pp. 2, 4, 6): Single-Page Lesson Notes (5-Stage Roadmap, Worked Stage 1 on p. 2,
 *        35mm Cue Margin + 23 × 8.5mm open lines + 6-term Key Words Checklist)
 *      * Right Recto (pp. 3, 5, 7 — Fluid Content-First, >= 9.0pt, Zero Bottom Write-Up Strips):
 *          - Enq 1 (p. 3): Open 4-Anchor Causation Web + Q-Only Open-Canvas & Roman Bathhouse Tour QR
 *          - Enq 2 (p. 5): Historians’ Debate Audit Table (blank print cells) + Canterbury Plan Tour QR
 *          - Enq 3 (p. 7): Centrepiece Source Annotation Halo (Harington 1596 Ajax + Pepys 1660 Diary + Tour QR)
 *  - Pages 8–9 (Sheet 4 Physical Centrefold — Full Colour, 100% Zero-Spoiler):
 *      * Josse Lieferinxe (1497 Marseille Plague) vs Albert Edelfelt (1885 Pasteur Laboratory) + Studio Audio Tours
 *  - Pages 10–13 (Enquiries 4–5 × 2 Facing Pages):
 *      * Enq 4 (p. 11): Borderless Living Crisis Graph + Mayhew 1849 & King Cholera 1852 Tour QR
 *      * Enq 5 (p. 13): 100% Blank d3-geo London & Thames Outline Map + Broad Street Spot Map Tour QR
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

function renderWasCustomTaskBody(cfg, r, helpers) {
  const { renderOpenCanvasPromptBank } = helpers;
  const arch = r.archetype;

  // Enq 4 (p. 11): Borderless Crisis-to-Action Living Graph + Step 2 Open-Canvas (Mayhew 1849 + King Cholera QR)
  if (arch === 'living_graph') {
    const events = r.events || [];
    const bs = r.bottomSource || {};
    return `
      <div style="margin-bottom: 4px; flex-shrink: 0;">
        <div class="core-step-head">Step 1 &bull; Plot Public Health Urgency (0&ndash;10), Join With Ruler &amp; Circle June 1858</div>
        <svg viewBox="0 0 920 292" style="width: 100%; height: 61mm; display: block;">
          ${Array.from({ length: 11 })
            .map((_, idx) => {
              const val = 10 - idx;
              const y = 14 + idx * 22;
              const isEven = val % 2 === 0;
              const customY = (r.yAxisLabels && r.yAxisLabels[String(val)]) || String(val);
              return `
                <line x1="158" y1="${y}" x2="900" y2="${y}" stroke="#000000" stroke-width="${val === 0 ? '2' : isEven ? '0.9' : '0.45'}" ${val === 0 ? '' : isEven ? 'stroke-dasharray="4 3"' : 'stroke-dasharray="2 4"'}/>
                <text x="150" y="${y + 3.5}" font-family="Inter,sans-serif" font-size="${isEven ? '11' : '9'}" font-weight="${isEven ? '800' : '600'}" text-anchor="end" fill="#000000">${esc(customY)}</text>`;
            })
            .join('')}
          <line x1="158" y1="10" x2="158" y2="236" stroke="#000000" stroke-width="2.2"/>
          <text x="16" y="126" font-family="Inter,sans-serif" font-size="11" font-weight="900" text-anchor="middle" transform="rotate(-90 16,126)" fill="#000000">${esc(r.yAxisTitle || 'CRISIS & ACTION URGENCY (0–10)')}</text>
          ${events
            .map((ev, idx) => {
              const x = 232 + idx * 150;
              return `
                <line x1="${x}" y1="14" x2="${x}" y2="242" stroke="#000000" stroke-width="1.1"/>
                <circle cx="${x}" cy="234" r="3.4" fill="#000000"/>
                <text x="${x}" y="258" font-family="Inter,sans-serif" font-size="11.5" font-weight="900" text-anchor="middle" fill="#000000">${esc(ev.stage)}</text>
                <text x="${x}" y="276" font-family="Inter,sans-serif" font-size="10.5" font-weight="700" text-anchor="middle" fill="#000000">${esc(ev.label)}</text>`;
            })
            .join('')}
        </svg>
      </div>
      ${renderOpenCanvasPromptBank({
        heading: bs.heading || 'Step 2 • Written Questions & King Cholera Cartoon Tour',
        accessNote: bs.accessNote || 'Inspect Punch 1852 cartoon on Whiteboard or scan QR at home',
        extract: bs.extract ? { text: bs.extract, attribution: bs.attribution } : null,
        prompts: [
          { tag: 'Q1', title: bs.q1Title || '1848 Ignored vs 1858 Action', text: bs.q1Text || '' },
          { tag: 'Q2', title: bs.q2Title || 'Mayhew (1849) & King Cholera (1852)', text: bs.q2Text || '' },
        ],
        qr: { tourId: bs.tourId, qrLabel: bs.qrLabel || 'Cholera Tour' },
        canvasLegendLeft: 'Q',
        initialRows: 6,
      })}`;
  }

  // Enq 5 (p. 13): 100% Blank 1854 Soho Street Grid + Step 2 Open-Canvas (Broad Street Spot Map QR)
  if (arch === 'd3_geo_significance_matrix') {
    const mapSvg = getInlineSvg(
      r.svg_url || '/images/water_and_sanitation/maps/was_enq5_london_cholera_mono.svg',
    );
    const bs = r.bottomSource || {};
    return `
      <div style="margin-bottom: 4px; flex-shrink: 0;">
        <div class="core-step-head">${esc(r.mapTitle || 'Step 1 • Blank 1854 Soho Street Grid (Mark & Label From Your Notes)')}</div>
        ${r.mapPrompt ? `<div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 700; margin-bottom: 3px;">${esc(r.mapPrompt)}</div>` : ''}
        <div style="width: 100%; overflow: hidden; display: flex; justify-content: center;">
          ${mapSvg.replace('<svg ', '<svg style="height: 55mm; width: auto; max-width: 120mm; display: block;" ')}
        </div>
      </div>
      ${renderOpenCanvasPromptBank({
        heading: bs.heading || 'Step 2 • Written Questions & Broad Street Spot Map Tour',
        accessNote: bs.accessNote || 'Inspect Snow’s 1854 Spot Map on Whiteboard or scan QR at home',
        extract: bs.extract ? { text: bs.extract, attribution: bs.attribution } : null,
        prompts: [
          { tag: 'Q1', title: bs.q1Title || 'Snow & Whitehead Detective Chain (1854)', text: bs.q1Text || '' },
          { tag: 'Q2', title: bs.q2Title || 'Lab Proof & 1867 Votes (1861–1875)', text: bs.q2Text || '' },
          { tag: 'Q3', title: bs.q3Title || 'Spot Map Evidence (1854)', text: bs.q3Text || '' },
        ],
        qr: { tourId: bs.tourId, qrLabel: bs.qrLabel || 'Spot Map Tour' },
        canvasLegendLeft: 'Q',
        initialRows: 6,
      })}`;
  }

  // Enq 1 (chronological_causal_web), Enq 2 (historian_extract_audit), and Enq 3 (centrepiece_source_halo)
  // render natively via shared render_core_ks3_workbook.cjs.
  return '';
}

const WAS_CONFIG = {
  unitId: 'water_and_sanitation',
  totalPages: 16,
  lessonCount: 5,
  dateRange: 'AD 43–1900',
  unitTitle: 'Water & Sanitation',
  subtitle: 'Roman Aqueducts, Medieval Monasteries, Plague London, Cholera & The 1875 Health Act',
  versoKickerMeta: 'Key Stage 3 History • Water & Sanitation (AD 43–1900)',
  overviewHeading: 'Why Did Clean Water Take So Long?',
  secondOverviewPara:
    'Across five enquiries and a full-colour centrefold gallery, trace how engineering, detective science, and public law defeated deadly epidemics.',
  versoNoteRows: 23,
  showSharedWriteUpWithMuseum: false,
  showSharedWriteUpSpread: false,
  showRightPageWriteUpStrip: false,
  getLessonBasePage: (idx) => [2, 4, 6, 10, 12][idx],

  coverDiptych: {
    layout: 'stacked',
    left: {
      badge: '1. Aquae Sulis Bath (c. AD 70)',
      imagePath: '/images/upgraded/ks3-early/was_l1_banner_roman_baths_aquae_sulis.jpg',
      alt: 'The Great Roman Bath at Aquae Sulis (Bath, Somerset, c. AD 70)',
      pos: 'center 45%',
    },
    right: {
      badge: '2. Thames Monster Soup (1828)',
      imagePath: '/images/upgraded/ks3-early/was_l5_banner_monster_soup_thames_water.jpg',
      alt: 'William Heath, Monster Soup commonly called Thames Water (1828)',
      pos: 'center 42%',
    },
    creditLine: 'Aquae Sulis Bath (CC BY-SA 4.0) • W. Heath, Monster Soup (1828, Wellcome PD)',
  },

  workedStage1Model: [
    {
      cue: 'Example [1.1] Before AD 43',
      note: 'Small Celtic roundhouses far apart → shallow field cesspits, streams clear',
    },
    {
      cue: 'AD 43 Invasion',
      note: 'Emperor Claudius + 4 legions → crowded walled towns (Londinium, Eboracum)',
    },
    {
      cue: 'New danger?',
      note: 'Thousands packed behind stone walls with no drains → risked deadly outbreaks',
    },
  ],

  centrefold: {
    afterLessonIndex: 3,
    coverDirectoryTitle: 'Centrefold Art Gallery & Audio Tours: Lieferinxe (1497) vs Edelfelt (1885)',
    coverDirectorySub: 'Look → Listen (Audio Tours A & B) → Compare 1497 plague panic with 1885 science.',
    left: {
      pageNum: 8,
      lessonNum: 2,
      kicker: 'Sheet 4 Centrefold (Left) • Artwork A: 1497 • Church Altarpiece',
      heading: 'Look → Listen → Annotate: Marseille Plague Scene (1497)',
      imagePath: '/images/ks3_was/was_l2_b3_lieferinxe_plague_burial_1497.jpg',
      imageAlt: 'Josse Lieferinxe, Saint Sebastian Interceding for the Plague-Stricken (1497–1499)',
      captionHtml:
        '<strong>Josse Lieferinxe</strong>, <em>Saint Sebastian Interceding for the Plague-Stricken</em> (1497–1499, Walters Art Museum, CC0)',
      clues: [
        { title: 'Clue 1 (Top Sky)', detail: 'Who is kneeling on a cloud above the walled town, and what is flying beneath?' },
        { title: 'Clue 2 (Right Side)', detail: 'Who is standing outside the stone doorway, and what objects do they hold?' },
        { title: 'Clue 3 (Foreground)', detail: 'What has happened to the red-sleeved carrier beside the shrouded corpse?' },
      ],
      tourId: 'was_cf_lieferinxe_1497',
      tourLabel: 'A',
      narratorLabel: 'Play on Whiteboard or scan at home',
      tourShortTitle: 'Marseille Plague (1497)',
      contextHeading: 'Archival Context (1497)',
      contextHtml:
        'Painted in <strong>1497</strong> by <strong>Josse Lieferinxe</strong> for a church altarpiece in Marseille during a fierce outbreak of bubonic plague.',
      prompt1: 'Step 2 Notes (Painting A • 1497): What details show how townspeople in 1497 tried to explain and survive deadly outbreaks?',
      prompt2: 'Step 3A • Missing Evidence: Using your Lesson Notes, what real cause of plague is invisible in this scene?',
      footerQuip: 'Physical Centrefold (Left) • Compare directly with Albert Edelfelt’s 1885 painting on Page 9.',
    },
    right: {
      pageNum: 9,
      lessonNum: 5,
      kicker: 'Sheet 4 Centrefold (Right) • Artwork B: 1885 • Paris Studio',
      heading: 'Look → Listen → Compare: Inside Pasteur’s Laboratory (1885)',
      imagePath: '/images/ks3_was/was_l6_b3_pasteur_laboratory_edelfelt_1885.jpg',
      imageAlt: 'Albert Edelfelt, Louis Pasteur in His Laboratory (1885, Musée d’Orsay)',
      captionHtml:
        '<strong>Albert Edelfelt</strong>, <em>Louis Pasteur in His Laboratory</em> (1885, Musée d’Orsay, Paris, Public Domain)',
      clues: [
        { title: 'Clue 1 (Centre Hands)', detail: 'What is Louis Pasteur lifting towards the window light, and what sits in his other hand?' },
        { title: 'Clue 2 (Right Bench)', detail: 'What kinds of scientific tools and containers line the wooden workbench and shelf?' },
        { title: 'Clue 3 (Room & Mood)', detail: 'How do the lighting, clothing, and calm setting differ from the crowded street on Page 8?' },
      ],
      tourId: 'was_cf_pasteur_1885',
      tourLabel: 'B',
      narratorLabel: 'Play on Whiteboard or scan at home',
      tourShortTitle: 'Pasteur’s Lab (1885)',
      contextHeading: 'Archival Context (1885)',
      contextHtml:
        'Painted in <strong>1885</strong> by Finnish artist <strong>Albert Edelfelt</strong> inside <strong>Louis Pasteur’s</strong> laboratory on the Rue d’Ulm in Paris.',
      prompt1: 'Step 2 Notes (Painting B • 1885): Explain three visual details showing how disease was now investigated:',
      prompt2: 'Step 3B • Comparing Both Paintings (1497 vs 1885): Why was Edelfelt’s world able to defeat epidemics where Lieferinxe’s could not?',
      prompt2Hint: 'Compare: Setting & tools • Who leads the response • Belief vs testing',
      footerQuip: 'Physical Centrefold (Right) • Carry this 1497–1885 shift into Enquiries 4–5 (pp. 10–13).',
    },
  },

  customTaskBody: renderWasCustomTaskBody,

  backCover: {
    yearLabel: 'KEY STAGE 3 DEPTH STUDY • AD 43–1900',
    anchorDates: [
      { date: 'AD 43–410', event: 'Roman Aqueducts, Thermae & Collapse' },
      { date: 'c. 1165', event: 'Canterbury Priory 5 Settling Tanks' },
      { date: '1348 & 1388', event: 'Black Death & Statute of Cambridge' },
      { date: '1596–1665', event: 'Ajax Toilet, New River & Great Plague' },
      { date: '1854 & 1858', event: 'John Snow Spot Map & The Great Stink' },
      { date: '1861 & 1875', event: 'Pasteur Germ Theory & Public Health Act' },
    ],
  },
};

function compileWorkbookHtml() {
  return buildCoreKs3Html(WAS_CONFIG);
}

async function compileWaterAndSanitationWorkbook() {
  return compileCoreKs3Workbook(WAS_CONFIG);
}

if (require.main === module) {
  compileWaterAndSanitationWorkbook().catch((err) => {
    console.error('[FATAL]', err);
    process.exit(1);
  });
}

module.exports = {
  compileWaterAndSanitationWorkbook,
  compileWorkbookHtml,
};
