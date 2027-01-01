/**
 * scripts/render_cold_war_twopage_workbook.cjs
 *
 * CORE KS3 EDITION v2 (20-Page A3 Saddle-Stitch Master Pupil Workbook)
 * Unit: cold_war — Year 9, The Cold War & Global Flashpoints (1945–1991)
 *
 * Delegates layout, typography (>= 9.0pt interior), QR homework routing,
 * Unexpected Museum Finale (p.18), Open Notes (p.19), Editorial Back Cover (p.20),
 * 0px overflow & pdf-parse===20 gates, and 7×2p lesson slicing to:
 *   scripts/components/render_core_ks3_workbook.cjs (data-core-ks3-engine="v2")
 */
const fs = require('fs');
const path = require('path');
const { compileCoreKs3Workbook } = require('./components/render_core_ks3_workbook.cjs');

const ROOT_DIR = path.resolve(__dirname, '..');

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function loadInlineSvg(relUrl, heightMm) {
  const cleanRel = String(relUrl || '').replace(/^\/+/, '');
  const abs = path.join(ROOT_DIR, 'public', cleanRel);
  if (!fs.existsSync(abs)) return '';
  let raw = fs.readFileSync(abs, 'utf8').replace(/<\?xml[^>]*\?>\s*/i, '');
  raw = raw.replace(/<svg([^>]*)>/i, (m, attrs) => {
    const cleaned = attrs
      .replace(/\swidth="[^"]*"/i, '')
      .replace(/\sheight="[^"]*"/i, '')
      .replace(/\sstyle="[^"]*"/i, '');
    return `<svg${cleaned} style="width:100%;height:${heightMm}mm;display:block;">`;
  });
  return raw;
}

const config = {
  unitId: 'cold_war',
  totalPages: 20,
  dateRange: '1945–1991',
  unitTitle: 'The Cold War & Global Flashpoints',
  subtitle:
    'Seven Year 9 Enquiries on Superpower Rivalry, Nuclear Brinkmanship, Proxy Wars & Soviet Collapse',
  versoKickerMeta: 'KS3 • Year 9 • 1945–1991',
  overviewHeading: 'HISTORICAL OVERVIEW • SUPERPOWER RIVALRY',
  secondOverviewPara:
    'Trace how Europe split behind an Iron Curtain, Cuba neared nuclear war, Asian proxy wars raged, and citizens tore down the Berlin Wall.',
  versoNoteRows: 23,
  showSharedWriteUpWithMuseum: false,
  showSharedWriteUpSpread: false,
  showRightPageWriteUpStrip: false,
  getLessonBasePage: (idx) => (idx < 4 ? 2 + idx * 2 : 12 + (idx - 4) * 2),
  coverDiptych: {
    layout: 'side-by-side',
    left: {
      badge: '1948 • Berlin Airlift',
      imagePath: '/images/cold_war/berlin_airlift_c54_tempelhof.jpg',
      alt: 'West Berlin children standing atop bomb rubble watching a US C-54 cargo aircraft descend into Tempelhof Airport during the 1948 Berlin Airlift',
      caption: '<strong>1948 • Tempelhof Airfield:</strong> Cargo flyers fed 2.1 million West Berliners over Soviet blockades.',
      pos: 'center 30%',
    },
    right: {
      badge: '1989 • Wall Breached',
      imagePath: '/images/cold_war/berlin_wall_fall_1989.jpg',
      alt: 'East and West Berliners standing atop the concrete Berlin Wall in front of the Brandenburg Gate in November 1989',
      caption: '<strong>1989 • Brandenburg Gate:</strong> Crowds stood atop concrete slabs once troops stayed in barracks.',
      pos: 'center 24%',
    },
    creditLine:
      'Commercial-cleared holdings: U.S. National Archives (NARA), Bundesarchiv, NASA, National Museum of American History & NMUSAF.',
  },
  workedStage1Model: [
    { cue: 'Example [1.1] 1917–18', note: 'Bolsheviks took Russia → West backed White foes → deep early distrust' },
    { cue: 'Economics', note: 'US free-market profit vs Soviet command state farms, banks & factories' },
    { cue: '1945 Split', note: 'Hitler defeated → shared foe ended → two systems stood exposed' },
  ],
  centrefold: {
    afterLessonIndex: 4,
    coverDirectoryTitle: 'CENTREFOLD CONTRAST · 1946 vs 1947',
    coverDirectorySub: 'Moscow Election Poster (1946) vs U.S. Aid Cartoon (1947)',
    left: {
      pageNum: 10,
      lessonNum: 1,
      kicker: 'Visual Contrast • Moscow Propaganda Poster, 1946',
      heading: 'Stalin’s 1946 Supreme Soviet Campaign Poster',
      imagePath: '/images/cold_war/soviet_election_poster_1946.jpg',
      imageAlt: '1946 Soviet poster portrait of Marshal Joseph Stalin smiling calmly over a red Cyrillic banner praising him as teacher, father, and leader',
      captionHtml:
        'Pre-1954 USSR state poster (Public Domain). Displayed across factories and polling halls during February 1946 single-party Soviet elections.',
      clues: [
        { title: 'Uniform & Smile', detail: 'Study Stalin’s Marshal coat, Hero star, and calm eyes—why soften a ruler’s image?' },
        { title: 'Red Banner Words', detail: 'The Russian text calls him “teacher, father, leader”—what loyalty does a single ballot demand?' },
        { title: 'Missing Opponents', detail: 'Spot what is completely absent—could rival parties stand alongside him in Moscow?' },
      ],
      tourId: 'cw_cf_stalin_poster_1946',
      tourLabel: 'A',
      narratorLabel: 'Play on Whiteboard or scan at home',
      tourShortTitle: 'Stalin 1946 Poster Tour',
      contextHeading: 'Historical Context',
      contextHtml:
        'The day after declaring capitalism and war linked in February 1946, Stalin’s <strong>CPSU one-party state</strong> ran single-name elections under poster smiles.',
      prompt1: '1. Inspect Stalin’s uniform, gentle smile, and red banner. How did Moscow persuade Soviet voters to trust one-party rule?',
      prompt2: '2. Why would seeing posters like this beside rigged Eastern European ballots confirm Churchill’s March 1946 “Iron Curtain” warning?',
      prompt2Hint: 'Link p. 2 one-party rule with p. 6 satellite states.',
      footerQuip: 'Centrefold Left • Compare Moscow’s poster with Washington’s Senate cartoon on p. 11.',
    },
    right: {
      pageNum: 11,
      lessonNum: 3,
      kicker: 'Visual Contrast • Washington Star Cartoon, May 1947',
      heading: 'Clifford Berryman’s “Truman Doctrine” Aid Cartoon (1947)',
      imagePath: '/images/gcse_cold_war/kt1/cw_l2_b2_truman_greek_turkish_aid_1947.jpg',
      imageAlt: '1947 Clifford Berryman cartoon showing Senator Vandenberg and Truman clutching a $400 million Greece and Turkey sack while Henry Wallace asks for $17 billion for Russia',
      captionHtml:
        'Clifford Berryman cartoon, Washington Evening Star, May 1947 (U.S. National Archives, Public Domain). Published as Congress backed containment aid.',
      clues: [
        { title: 'Aid Sack Text', detail: 'Read the dollar sum and two target countries printed on the heavy sack left.' },
        { title: 'Hat Labels', detail: 'Compare the labelled hats and seated positions of the politicians on the left against the figure on the right: who looks united?' },
        { title: 'Speech Bubble Irony', detail: 'Why does cartoonist Berryman depict Wallace begging billions “for my Russian friends”?' },
      ],
      tourId: 'cw_cf_berryman_aid_1947',
      tourLabel: 'B',
      narratorLabel: 'Play on Whiteboard or scan at home',
      tourShortTitle: '1947 Containment Cartoon',
      contextHeading: 'Historical Context',
      contextHtml:
        'When broke Britain stepped back in early 1947, Congress rallied behind <strong>Truman’s $400 million Greek–Turkish pledge</strong>—ridiculing critics like Henry Wallace.',
      prompt1: '1. Notice the sack label, Vandenberg’s cigar, and Wallace’s hat. How does Berryman win US public support for containment aid?',
      prompt2: '2. COMPARE 1946 & 1947: How did Moscow’s state posters and Washington’s aid cartoons lock two halves of Europe apart before Berlin?',
      prompt2Hint: 'Compare one-party mobilisation left with dollar containment right.',
      footerQuip: 'Centrefold Right • Open p. 12 to trace how containment exploded across Korea and Vietnam.',
    },
  },
  customTaskBody: (cfg, r, helpers) => {
    const arch = r.archetype;

    // L2: Open 4-row Yalta -> Potsdam Matrix + Paired Voices + Open Canvas
    if (arch === 'summit_shift_matrix') {
      const cols = r.columns || ['Flashpoint', 'Yalta (Feb 1945)', 'Potsdam (July 1945)'];
      const rows = r.rows || [];
      const voices = r.pairedVoices || [];
      const bs = r.bottomSource || {};
      const prompts = [];
      if (bs.q1Text) prompts.push({ tag: 'Q1', title: bs.q1Title || 'Atomic Power vs Human Cost', text: bs.q1Text });
      if (bs.q2Text) prompts.push({ tag: 'Q2', title: bs.q2Title || 'Breaking the Grand Alliance', text: bs.q2Text });
      return `
        <div style="margin-bottom: 5px; flex-shrink: 0;">
          <div class="core-step-head">${esc(r.step1Heading || 'Step 1 • Yalta vs Potsdam Change Matrix')}</div>
          <table class="core-table">
            <thead>
              <tr>
                <th style="width: 28mm;">${esc(cols[0])}</th>
                <th>${esc(cols[1])}</th>
                <th>${esc(cols[2])}</th>
              </tr>
            </thead>
            <tbody>
              ${rows
                .map(
                  (rw) => `
                <tr>
                  <td style="font-weight: 900; font-size: 9.0pt;">${esc(rw.label)}</td>
                  <td class="line-cell">${helpers.renderRuledLines(2, false)}</td>
                  <td class="line-cell">${helpers.renderRuledLines(2, false)}</td>
                </tr>`,
                )
                .join('')}
            </tbody>
          </table>
        </div>
        ${
          voices.length
            ? `<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 5px; flex-shrink: 0;">
                 ${voices
                   .map(
                     (v) => `
                   <div style="border-left: 2.5px solid #000000; padding-left: 7px;">
                     <div data-pupil-text="true" style="font-size: 9.0pt; font-weight: 900; text-transform: uppercase;">${esc(v.label)}</div>
                     <div data-pupil-text="true" style="font-size: 9.0pt; font-weight: 700; margin-bottom: 2px;">${esc(v.attribution)}</div>
                     <div data-pupil-text="true" class="core-extract-lora" style="font-size: 9.2pt; line-height: 1.32;">${esc(v.quote)}</div>
                   </div>`,
                   )
                   .join('')}
               </div>`
            : ''
        }
        ${helpers.renderOpenCanvasPromptBank({
          heading: bs.heading || 'Step 2 • Written Questions',
          accessNote: bs.accessNote || 'Inspect Yalta photo on Whiteboard or scan QR',
          prompts,
          qr: { url: bs.url, tourId: bs.tourId, sourceLetter: bs.sourceLetter, qrLabel: bs.qrLabel },
          canvasLegendLeft: 'Q',
          initialRows: 4,
        })}`;
    }

    // L3 & L5: Blank 100% d3-geo Outline Mono Map + Task Cues + Open Canvas (+ Paired Voices on L5)
    if (arch === 'd3_geo_significance_matrix') {
      const svgMarkup = loadInlineSvg(r.svg_url, 60);
      const splitCols = r.splitColumns || [];
      const voices = r.pairedVoices || [];
      const bs = r.bottomSource || {};
      const prompts = [];
      if (bs.q1Text) prompts.push({ tag: 'Q1', title: bs.q1Title || 'Question 1', text: bs.q1Text });
      if (bs.q2Text) prompts.push({ tag: 'Q2', title: bs.q2Title || 'Question 2', text: bs.q2Text });
      return `
        <div style="margin-bottom: 4px; flex-shrink: 0;">
          <div class="core-step-head">${esc(r.mapTitle || 'Step 1 • Blank Outline Atlas')}</div>
          <div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 700; margin-bottom: 3px;">${esc(r.mapPrompt || '')}</div>
          <div style="display: grid; grid-template-columns: 108mm 1fr; gap: 9px; align-items: start;">
            <div>${svgMarkup}</div>
            <div style="display: flex; flex-direction: column; gap: 6px;">
              ${splitCols
                .map(
                  (sc) => `
                <div style="border-left: 2.2px solid #000000; padding-left: 7px;">
                  <div data-pupil-text="true" style="font-size: 9.1pt; font-weight: 900;">${esc(sc.heading)}</div>
                  <div data-pupil-text="true" class="core-pupil-copy" style="margin-top: 1px;">${esc(sc.prompt)}</div>
                  ${helpers.renderRuledLines(2, false)}
                </div>`,
                )
                .join('')}
            </div>
          </div>
        </div>
        ${
          voices.length
            ? `<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 4px; flex-shrink: 0;">
                 ${voices
                   .map(
                     (v) => `
                   <div style="border-left: 2.5px solid #000000; padding-left: 7px;">
                     <div data-pupil-text="true" style="font-size: 9.0pt; font-weight: 900; text-transform: uppercase;">${esc(v.label)}</div>
                     <div data-pupil-text="true" style="font-size: 9.0pt; font-weight: 700; margin-bottom: 2px;">${esc(v.attribution)}</div>
                     <div data-pupil-text="true" class="core-extract-lora" style="font-size: 9.0pt; line-height: 1.3;">${esc(v.quote)}</div>
                   </div>`,
                   )
                   .join('')}
               </div>`
            : ''
        }
        ${helpers.renderOpenCanvasPromptBank({
          heading: bs.heading || 'Step 2 • Written Questions',
          accessNote: bs.accessNote || 'Inspect tour on Whiteboard or scan QR',
          extract: bs.extract ? { text: bs.extract, attribution: bs.attribution } : null,
          prompts,
          qr: { url: bs.url, tourId: bs.tourId, sourceLetter: bs.sourceLetter, qrLabel: bs.qrLabel },
          canvasLegendLeft: 'Q',
          initialRows: 4,
        })}`;
    }

    // L4: Borderless 0–10 Cuba Crisis Living Graph + Paired Voices + Open Canvas
    if (arch === 'living_graph') {
      const events = r.events || [];
      const xStart = 64;
      const xEnd = 468;
      const xStep = events.length > 1 ? (xEnd - xStart) / (events.length - 1) : 80;
      const yRows = [18, 40, 62, 84, 106, 128];
      const yLabels = ['10', '8', '6', '4', '2', '0'];
      const voices = r.pairedVoices || [];
      const bs = r.bottomSource || {};
      const prompts = [];
      if (bs.q1Text) prompts.push({ tag: 'Q1', title: bs.q1Title || 'Question 1', text: bs.q1Text });
      if (bs.q2Text) prompts.push({ tag: 'Q2', title: bs.q2Title || 'Question 2', text: bs.q2Text });
      return `
        <div style="margin-bottom: 4px; flex-shrink: 0;">
          <div class="core-step-head">${esc(r.step1Heading || 'Step 1 • Crisis Escalation Graph (Plot 0–10)')}</div>
          <svg viewBox="0 0 500 168" style="width: 100%; height: 50mm; display: block;">
            ${yRows
              .map(
                (y, i) => `
              <line x1="34" y1="${y}" x2="488" y2="${y}" stroke="${i === 5 ? '#000000' : '#cbd5e1'}" stroke-width="${i === 5 ? '1.5' : '0.9'}"/>
              <text x="27" y="${y + 3.5}" text-anchor="end" font-family="Inter, sans-serif" font-size="9.0" font-weight="800" fill="#000000">${yLabels[i]}</text>`,
              )
              .join('')}
            <line x1="34" y1="10" x2="34" y2="128" stroke="#000000" stroke-width="1.5"/>
            <text x="10" y="70" text-anchor="middle" transform="rotate(-90 10 70)" font-family="Inter, sans-serif" font-size="8.2" font-weight="900" fill="#000000">${esc(r.yAxisTitle || 'NUCLEAR DANGER (0–10)')}</text>
            ${events
              .map((ev, idx) => {
                const cx = xStart + idx * xStep;
                const parts = String(ev.label || '').split('\n');
                return `
                <line x1="${cx}" y1="14" x2="${cx}" y2="128" stroke="#94a3b8" stroke-width="1" stroke-dasharray="3 2.5"/>
                <circle cx="${cx}" cy="128" r="2.6" fill="#000000"/>
                <text x="${cx}" y="142" text-anchor="middle" font-family="Inter, sans-serif" font-size="8.4" font-weight="900" fill="#000000">${esc(ev.stage)}</text>
                <text x="${cx}" y="153" text-anchor="middle" font-family="Inter, sans-serif" font-size="7.9" font-weight="700" fill="#000000">${esc(parts[0] || '')}</text>
                ${parts[1] ? `<text x="${cx}" y="163" text-anchor="middle" font-family="Inter, sans-serif" font-size="7.9" font-weight="700" fill="#000000">${esc(parts[1])}</text>` : ''}`;
              })
              .join('')}
          </svg>
        </div>
        ${
          voices.length
            ? `<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 4px; flex-shrink: 0;">
                 ${voices
                   .map(
                     (v) => `
                   <div style="border-left: 2.5px solid #000000; padding-left: 7px;">
                     <div data-pupil-text="true" style="font-size: 9.0pt; font-weight: 900; text-transform: uppercase;">${esc(v.label)}</div>
                     <div data-pupil-text="true" style="font-size: 9.0pt; font-weight: 700; margin-bottom: 2px;">${esc(v.attribution)}</div>
                     <div data-pupil-text="true" class="core-extract-lora" style="font-size: 9.0pt; line-height: 1.3;">${esc(v.quote)}</div>
                   </div>`,
                   )
                   .join('')}
               </div>`
            : ''
        }
        ${helpers.renderOpenCanvasPromptBank({
          heading: bs.heading || 'Step 2 • Written Questions',
          accessNote: bs.accessNote || 'Inspect U-2 photo on Whiteboard or scan QR',
          prompts,
          qr: { url: bs.url, tourId: bs.tourId, sourceLetter: bs.sourceLetter, qrLabel: bs.qrLabel },
          canvasLegendLeft: 'Q',
          initialRows: 4,
        })}`;
    }

    return null;
  },
  backCover: {
    yearLabel: 'Year 9 · KS3',
    anchorDates: [
      { date: '1945', event: 'Yalta, Trinity & Potsdam Split' },
      { date: '1948–49', event: 'Berlin Airlift & Two Germanys' },
      { date: '1950–75', event: 'Korea DMZ & Vietnam War' },
      { date: '1962', event: 'Cuban Crisis & B-59 Brink' },
      { date: '1985', event: 'Gorbachev, Glasnost & Perestroika' },
      { date: '1989–91', event: 'Berlin Wall Falls & USSR Ends' },
    ],
  },
};

(async () => {
  try {
    await compileCoreKs3Workbook(config);
  } catch (err) {
    console.error('❌ Compilation failed:', err);
    process.exit(1);
  }
})();
