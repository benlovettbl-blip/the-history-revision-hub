/**
 * scripts/render_russia_china_revolutions_workbook.cjs
 *
 * CORE KS3 EDITION v2 — DECLARATIVE UNIT CONFIG + UNEXPECTED MUSEUM
 * Unit: Revolutions of the East: Russia & China (1900–1976)
 * Engine: `scripts/components/render_core_ks3_workbook.cjs` (`data-core-ks3-engine="v2"`)
 *
 * 16-Page Architecture (4 A3 Sheets, Zero Filler):
 *  - Page 1 (Front Cover): Dual-Perspective Archival Diptych (Petrograd Feb 1917 + PRC Proclamation Oct 1949)
 *  - Pages 2–13 (6 Enquiries × 2 Facing Pages):
 *      * Left Verso: Lesson Notes (5-Stage Roadmap, Worked Stage 1 lines 1–3 on Enq 1 p. 2,
 *        35mm Cue Margin + 23 × 8.5mm open lines + Key Words Checklist)
 *      * Right Recto (Content-Led, >= 9.0pt, Zero Fact-Leaks, Zero Bottom Write-Up Strips, Zero [X.Y] Brackets):
 *          - Enq 1 (p. 3):  Chronological Causal Web (1905–1917) + Step 2 Written Questions + 1905 Petition QR
 *          - Enq 2 (p. 5):  Consequence Shockwave Audit (1928–1939) + Two-Column Comparison + Verdict
 *          - Enq 3 (p. 7):  Living Graph (China’s National Unity 1911–1949) + Step 2 Written Questions + May 4th QR
 *          - Enq 4 (p. 9):  100% Blank Mono d3-geo China Outline Map + 3-Pillar Significance Matrix
 *          - Enq 5 (p. 11): Centrepiece Source Halo (1966 Mao Sunshine Poster, borderless) + QR + Open Lines
 *          - Enq 6 (p. 13): Historians' Extract Audit (Traditional View vs Modern View on Russia & China)
 *  - Page 14: Unexpected Museum Finale (6 unseen commercial-cleared relics + spoiler-free Find #6 clues)
 *  - Page 15: Single Open Unlabelled Response & Notes Page (30 × 8.5mm lines)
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

function loadBlankChinaOutlineSvg() {
  const p = path.join(
    ROOT,
    'public/images/russia_china_revolutions/maps/rcr_l4_china_blank_outline_mono.svg',
  );
  const raw = fs.readFileSync(p, 'utf8').replace(/<\?xml[^>]*\?>\s*/i, '');
  return raw.replace(
    /<svg\s+/,
    '<svg style="width:100%;height:auto;max-height:66mm;display:block;border:0;" ',
  );
}

function loadImgDataUri(relPath) {
  const p = path.join(ROOT, 'public', relPath.replace(/^\//, ''));
  if (!fs.existsSync(p)) return relPath;
  const ext = path.extname(p).toLowerCase() === '.png' ? 'png' : 'jpeg';
  return `data:image/${ext};base64,${fs.readFileSync(p).toString('base64')}`;
}

function renderRcrCustomTaskBody(cfg, r, helpers) {
  const { renderRuledLines, renderOpenCanvasPromptBank, renderCoreHomeworkQrBadge } = helpers;
  const arch = r.archetype;

  // Enq 1 (p. 3): Chronological Causal Web + Step 2 Written Questions (1905 Workers' Petition + Evergreen QR)
  if (arch === 'chronological_causal_web') {
    const steps = [
      {
        label: '1. Deep Cracks & War Strain',
        date: '1905–1916',
        prompt: 'How did Bloody Sunday and First World War defeats weaken the Tsar’s grip?',
      },
      {
        label: '2. February Breakdown',
        date: 'Feb–Mar 1917',
        prompt: 'Why did Petrograd women’s strikes and army mutiny end Romanov rule?',
      },
      {
        label: '3. Dual Power to October',
        date: 'Apr–Oct 1917',
        prompt: 'How did Provisional Government choices help Bolsheviks seize Petrograd?',
      },
    ];
    return `
      <div style="margin-bottom: 5px; flex-shrink: 0;">
        <div class="core-step-head">Step 1 &bull; Connect Three Linked Causes Behind Russia’s Two Revolutions</div>
        <div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 700; margin-bottom: 4px;">
          Use your Lesson Notes on the facing page to fill each step, then label each arrow showing how one crisis fuelled the next:
        </div>
        ${steps
          .map(
            (st, i) => `
          <div style="border: 1.2px solid #000000; padding: 4px 8px 6px; margin-bottom: ${i < steps.length - 1 ? '2px' : '0'};">
            <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 1px;">
              <span style="font-size: 9.2pt; font-weight: 900;">${esc(st.label)}</span>
              <span style="font-size: 8.6pt; font-weight: 800;">${esc(st.date)}</span>
            </div>
            <div data-pupil-text="true" style="font-size: 9.0pt; margin-bottom: 2px;">${esc(st.prompt)}</div>
            ${renderRuledLines(2, false)}
          </div>
          ${i < steps.length - 1 ? '<div style="display: flex; align-items: baseline; justify-content: center; gap: 6px; font-size: 8.6pt; font-weight: 800; line-height: 1.15; margin: 2px 0;"><span>&darr; Link:</span><span style="display: inline-block; width: 64mm; border-bottom: 0.9px solid #000000;">&nbsp;</span></div>' : ''}`,
          )
          .join('')}
      </div>
      ${renderOpenCanvasPromptBank({
        heading: 'Step 2 • Written Questions',
        accessNote: 'Play on Whiteboard or scan at home',
        extract: {
          text: '“Sire! We, the workers of St Petersburg, have come to You to seek truth and protection... death is better than continuing our unbearable suffering.”',
          attribution: 'St Petersburg Workers’ Petition (January 1905)',
        },
        prompts: [
          {
            tag: 'Q1',
            title: 'What If Test',
            text: 'If the Provisional Government had left the war in spring 1917, could the Bolsheviks still have seized power?',
          },
          {
            tag: 'Q2',
            title: 'Primary Voice',
            text: 'Why did firing on respectful marchers in 1905 leave lasting damage that returned in 1917?',
          },
        ],
        qr: {
          url: 'https://historystep.co.uk/?unit=russia_china_revolutions&lesson=1&source=A',
          qrLabel: 'Play on Whiteboard or scan at home',
        },
        canvasLegendLeft: 'Q',
        initialRows: 6,
      })}`;
  }

  // Enq 2 (p. 5): Consequence Shockwave Audit (1928–1939) — Zero Fact-Leaks!
  if (arch === 'consequence_shockwave_audit') {
    const waves = [
      {
        title: 'Wave 1 • 1928–1939: Industrial Shockwave',
        prompt: 'What did the Five-Year Plans build, and what everyday goods stayed scarce?',
      },
      {
        title: 'Wave 2 • 1929–1933: Rural Shockwave',
        prompt: 'How did forced collective farms and grain quotas devastate rural villages?',
      },
      {
        title: 'Wave 3 • 1934–1939: Political & Social Shockwave',
        prompt: 'How did the Great Terror, prison camps, and new schooling reshape daily Soviet life?',
      },
    ];
    return `
      <div style="margin-bottom: 6px; flex-shrink: 0;">
        <div class="core-step-head">Step 1 &bull; Trace Three Widening Consequences of Stalin’s Rule (1928–1939)</div>
        ${waves
          .map(
            (w, i) => `
          <div style="border: 1.2px solid #000000; padding: 4px 8px 6px; margin-bottom: ${i < waves.length - 1 ? '2px' : '0'};">
            <div style="font-size: 9.2pt; font-weight: 900; margin-bottom: 1px;">${esc(w.title)}</div>
            <div data-pupil-text="true" style="font-size: 9.0pt; margin-bottom: 2px;">${esc(w.prompt)}</div>
            ${renderRuledLines(2, false)}
          </div>
          ${i < waves.length - 1 ? '<div style="text-align: center; font-size: 10pt; font-weight: 900; line-height: 1.05; margin: 1px 0;">&darr;</div>' : ''}`,
          )
          .join('')}
      </div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 6px; flex-shrink: 0;">
        <div>
          <div class="core-step-head">Industrial &amp; Social Gains</div>
          <div data-pupil-text="true" style="font-size: 9.0pt; margin-bottom: 2px;">Give two major achievements built during the Five-Year Plans:</div>
          ${renderRuledLines(5, false)}
        </div>
        <div>
          <div class="core-step-head">Human &amp; Rural Costs</div>
          <div data-pupil-text="true" style="font-size: 9.0pt; margin-bottom: 2px;">Give two severe costs inflicted by collectivisation or terror:</div>
          ${renderRuledLines(5, false)}
        </div>
      </div>
      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div class="core-step-head">Step 2 &bull; Overall Judgement</div>
        <div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 800; margin-bottom: 2px;">
          Which consequence shaped ordinary Soviet families most deeply by 1939—new factories and schools, rural famine, or secret-police fear?
        </div>
        ${renderRuledLines(5, false, true)}
      </div>`;
  }

  // Enq 3 (p. 7): Living Graph (China’s National Unity 1911–1949) + Step 2 Written Questions + May 4th QR
  if (arch === 'living_graph') {
    const events = [
      { date: '1911–12', label: 'Xinhai Republic' },
      { date: '1916–19', label: 'Warlords & May 4th' },
      { date: '1927–35', label: 'Split & Long March' },
      { date: '1937–45', label: 'War With Japan' },
      { date: 'Oct 1949', label: 'PRC Founded' },
    ];
    return `
      <div style="margin-bottom: 6px; flex-shrink: 0;">
        <div class="core-step-head">Step 1 &bull; Plot Five Turning Points &amp; Join With a Line (0 = Fractured Chaos &bull; 10 = Unified &amp; Strong)</div>
        <div style="width: 100%;">
          <svg viewBox="0 0 680 228" style="width: 100%; height: 58mm; display: block;">
            <text x="12" y="16" font-size="11" font-weight="800" fill="#000000">10  Unified &amp; Strong</text>
            <text x="12" y="112" font-size="11" font-weight="700" fill="#000000">5   Partial Unity (0–10)</text>
            <text x="12" y="198" font-size="11" font-weight="800" fill="#000000">0   Fractured Chaos</text>
            <line x1="158" y1="10" x2="158" y2="200" stroke="#000000" stroke-width="1.8"/>
            <line x1="158" y1="200" x2="665" y2="200" stroke="#000000" stroke-width="1.8"/>
            ${[0, 2, 4, 6, 8, 10]
              .map((v) => {
                const y = 200 - v * 18.8;
                return `<line x1="153" y1="${y}" x2="665" y2="${y}" stroke="#000000" stroke-width="${v === 0 ? '1.8' : '0.6'}" stroke-dasharray="${v === 0 ? 'none' : '4 4'}"/>`;
              })
              .join('')}
            ${events
              .map((ev, i) => {
                const x = 205 + i * 105;
                return `
                  <line x1="${x}" y1="12" x2="${x}" y2="200" stroke="#000000" stroke-width="0.5" stroke-dasharray="2 4"/>
                  <text x="${x}" y="215" text-anchor="middle" font-size="10.2" font-weight="900" fill="#000000">${esc(ev.date)}</text>
                  <text x="${x}" y="226" text-anchor="middle" font-size="8.6" font-weight="700" fill="#000000">${esc(ev.label)}</text>`;
              })
              .join('')}
          </svg>
        </div>
      </div>
      ${renderOpenCanvasPromptBank({
        heading: 'Step 2 • Written Questions',
        accessNote: 'Play on Whiteboard or scan at home',
        extract: {
          text: '“China’s territory may be conquered, but it cannot be given away!... Rise up, fellow citizens! Struggle for sovereignty outside and throw out traitors at home!”',
          attribution: 'Peking University Students’ Leaflet (4 May 1919)',
        },
        prompts: [
          {
            tag: 'Q1',
            title: 'Sharpest Drop & 1919 Voice',
            text: 'Where did you plot the sharpest drops on your graph, and how does the 1919 student leaflet reflect anger at warlord weakness and foreign humiliation?',
          },
          {
            tag: 'Q2',
            title: 'Change & Continuity',
            text: 'How did the 1949 Communist victory change mainland unity—and what deep challenges remained unresolved?',
          },
        ],
        qr: {
          url: 'https://historystep.co.uk/?unit=russia_china_revolutions&lesson=3&source=B',
          qrLabel: 'Play on Whiteboard or scan at home',
        },
        canvasLegendLeft: 'Q',
        initialRows: 7,
      })}`;
  }

  // Enq 4 (p. 9): 100% Blank Mono d3-geo China Outline Map + 3-Pillar Significance Matrix (Zero Fact-Leaks!)
  if (arch === 'd3_geo_significance_matrix') {
    const rows = [
      {
        pillar: '1950 Land & Marriage Laws',
        prompt: 'Give two pieces of proof showing how 1950 reforms changed village and family life.',
      },
      {
        pillar: 'Literacy, Health & Industry',
        prompt: 'Give two pieces of proof showing how 1950–1957 schooling, clinics, and industry raised standards.',
      },
      {
        pillar: 'Great Leap & 1959 Lushan',
        prompt: 'Give two pieces of proof explaining why Great Leap policies led to mass famine.',
      },
    ];
    return `
      <div style="margin-bottom: 6px; flex-shrink: 0;">
        <div class="core-step-head">Step 1 &bull; Locate &amp; Label Five Key Sites on the Blank China Outline Map</div>
        <div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 700; margin-bottom: 3px;">
          Use your Lesson Notes and the Whiteboard Era Atlas to dot and label: Beijing, Anshan, Henan, Lushan, and Shanghai.
        </div>
        <div style="width: 100%; margin: 2px 0;">
          ${loadBlankChinaOutlineSvg()}
        </div>
      </div>
      <div style="margin-bottom: 5px; flex-shrink: 0;">
        <div class="core-step-head">Step 2 &bull; Score &amp; Prove Three Pillars of 1949–1962 Significance</div>
        <table class="core-table" style="table-layout: fixed; width: 100%; border-collapse: collapse;">
          <thead>
            <tr>
              <th style="width: 32mm;">Pillar</th>
              <th style="width: 16mm; text-align: center;">Score</th>
              <th>Supporting Evidence From Your Lesson Notes</th>
            </tr>
          </thead>
          <tbody>
            ${rows
              .map(
                (row) => `
              <tr>
                <td style="font-weight: 900; font-size: 9.0pt; vertical-align: top;">${esc(row.pillar)}</td>
                <td style="text-align: center; font-weight: 900; font-size: 9.5pt; vertical-align: top; padding-top: 8px;">___ / 5</td>
                <td class="line-cell" style="vertical-align: top;">
                  <div data-pupil-text="true" style="font-size: 9.0pt; margin-bottom: 1px;">${esc(row.prompt)}</div>
                  ${renderRuledLines(3, false)}
                </td>
              </tr>`,
              )
              .join('')}
          </tbody>
        </table>
      </div>
      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div class="core-step-head">Step 3 &bull; Overall Judgement</div>
        <div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 800; margin-bottom: 2px;">
          Why must historians weigh both 1950–1957 social reforms and the 1958–1962 famine together when judging this turning point?
        </div>
        ${renderRuledLines(5, false, true)}
      </div>`;
  }

  // Enq 5 (p. 11): Centrepiece Source Halo — 1966 Cultural Revolution Poster, Borderless Image + Zero-Spoiler Cues
  if (arch === 'centrepiece_source_halo') {
    const posterUri = loadImgDataUri('/images/russia_china_revolutions/rcr_l5_sunshine_poster.jpg');
    const qrUrl = 'https://historystep.co.uk/?unit=russia_china_revolutions&lesson=5&source=A';
    return `
      <div style="margin-bottom: 5px; flex-shrink: 0;">
        <div class="core-step-head">Step 1 &bull; Inspect the 1966 State Poster &amp; Answer Four Clue Prompts</div>
        <div style="display: grid; grid-template-columns: 1fr 64mm 1fr; gap: 6px; align-items: stretch; margin-top: 4px;">
          <div style="display: flex; flex-direction: column; justify-content: space-between; gap: 6px;">
            <div style="padding: 3px 2px;">
              <div style="font-size: 9.0pt; font-weight: 900; margin-bottom: 2px;">Q1 &bull; Top-Left Lettering</div>
              <div data-pupil-text="true" style="font-size: 9.0pt; line-height: 1.26;">Notice both Chinese characters and Pinyin letters (see whiteboard). Why print the slogan in two scripts?</div>
              ${renderRuledLines(2, false)}
            </div>
            <div style="padding: 3px 2px;">
              <div style="font-size: 9.0pt; font-weight: 900; margin-bottom: 2px;">Q2 &bull; Wall of Red Flags</div>
              <div data-pupil-text="true" style="font-size: 9.0pt; line-height: 1.26;">Look at the unbroken wall of flags behind the crowd. What mood does this create?</div>
              ${renderRuledLines(2, false)}
            </div>
          </div>
          <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 2px; background: #ffffff;">
            <img src="${posterUri}" alt="1966 Cultural Revolution poster showing Mao Zedong above red flags and marching citizens" style="width: auto; max-width: 100%; max-height: 55mm; object-fit: contain; display: block; margin: 0 auto; filter: grayscale(100%) contrast(1.08);"/>
            <div data-caption="true" style="font-size: 8.3pt; font-weight: 700; text-align: center; margin-top: 3px; line-height: 1.2;">State Propaganda Poster<br/>(Cultural Revolution, c. 1966)</div>
            <div style="margin-top: 4px;">${renderCoreHomeworkQrBadge({ url: qrUrl, label: 'Play on Whiteboard or scan at home', sizeMm: 14.5 })}</div>
          </div>
          <div style="display: flex; flex-direction: column; justify-content: space-between; gap: 6px;">
            <div style="padding: 3px 2px;">
              <div style="font-size: 9.0pt; font-weight: 900; margin-bottom: 2px;">Q3 &bull; Giant Smiling Face</div>
              <div data-pupil-text="true" style="font-size: 9.0pt; line-height: 1.26;">Look at the rays shining from Mao’s head above the crowd. How does this shape his image?</div>
              ${renderRuledLines(2, false)}
            </div>
            <div style="padding: 3px 2px;">
              <div style="font-size: 9.0pt; font-weight: 900; margin-bottom: 2px;">Q4 &bull; Marching Crowd Below</div>
              <div data-pupil-text="true" style="font-size: 9.0pt; line-height: 1.26;">What does each smiling figure clutch at chest height, and what daily realities are hidden?</div>
              ${renderRuledLines(2, false)}
            </div>
          </div>
        </div>
      </div>
      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; padding-bottom: 4px;">
        <div class="core-step-head">Step 2 &bull; Test Official Propaganda Against Eyewitness Records</div>
        <div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 800; margin-bottom: 2px;">
          Why is this 1966 poster still valuable historical evidence once we cross-examine it with street photographs and sent-down youth accounts?
        </div>
        ${renderRuledLines(9, false, true)}
      </div>`;
  }

  // Enq 6 (p. 13): Historians' Extract Audit with explicit Step 2 • Weighing Both Interpretations heading
  if (arch === 'historian_extract_audit') {
    const ex = r.extracts || [];
    const auditRows = r.auditRows || [];
    const colHeaders = r.colHeaders || ['Check', 'View 1 • Traditional (From Above)', 'View 2 • Modern (From Below)'];
    return `
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 6px; flex-shrink: 0;">
        ${ex
          .map(
            (item) => `
          <div style="border-top: 2.5px solid #000000; padding-top: 4px;">
            <div data-pupil-text="true" style="font-size: 9.0pt; font-weight: 900; text-transform: uppercase;">${esc(item.label)}</div>
            <div data-pupil-text="true" style="font-size: 9.0pt; font-weight: 700; border-bottom: 0.9px solid #000000; padding-bottom: 2px; margin-bottom: 4px;">${esc(item.author)}</div>
            <div data-pupil-text="true" class="core-extract-lora" style="font-size: 9.5pt; line-height: 1.38;">${esc(item.text || '')}</div>
          </div>`,
          )
          .join('')}
      </div>
      <div style="margin-bottom: 6px; flex-shrink: 0;">
        <div class="core-step-head">${esc(r.step1Heading || 'Step 1 • Audit Evidence Selected & Left Out')}</div>
        <table class="core-table" style="table-layout: fixed; width: 100%; border-collapse: collapse;">
          <thead>
            <tr>
              <th style="width: 32mm;">${esc(colHeaders[0])}</th>
              <th>${esc(colHeaders[1])}</th>
              <th>${esc(colHeaders[2])}</th>
            </tr>
          </thead>
          <tbody>
            ${auditRows
              .map(
                (rw) => `
              <tr>
                <td style="vertical-align: top;">
                  <div style="font-weight: 900; font-size: 9.1pt;">${esc(rw.dim)}</div>
                  <div style="font-size: 8.6pt; font-weight: 600; line-height: 1.22;">${esc(rw.prompt)}</div>
                </td>
                <td class="line-cell">${renderRuledLines(Number(rw.lines) || 3, false)}</td>
                <td class="line-cell">${renderRuledLines(Number(rw.lines) || 3, false)}</td>
              </tr>`,
              )
              .join('')}
          </tbody>
        </table>
      </div>
      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div class="core-step-head">Step 2 &bull; Weighing Both Interpretations</div>
        <div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 800; margin-bottom: 2px;">
          ${esc(r.closingQuestion || r.verdictPrompt || '')}
        </div>
        ${renderRuledLines(12, false, true)}
      </div>`;
  }

  return '';
}

const RCR_CONFIG = {
  unitId: 'russia_china_revolutions',
  totalPages: 16,
  dateRange: '1900–1976',
  unitTitle: 'Revolutions of the East: Russia & China',
  subtitle: 'Tsarist Collapse, Stalin’s USSR, Fall of the Qing, Red China, Cultural Revolution & Two Revolutions Compared',
  versoKickerMeta: 'Key Stage 3 History • Revolutions of the East: Russia & China (1900–1976)',
  overviewHeading: 'How Did Revolution Reshape Russia and China?',
  secondOverviewPara:
    'Weigh eyewitness voices—factory mothers, poets, students, farmers, and Red Guards—through causal webs, maps, living graphs, and primary sources across two vast revolutions.',
  versoNoteRows: 23,
  showSharedWriteUpSpread: false,
  showRightPageWriteUpStrip: false,

  coverDiptych: {
    layout: 'stacked',
    left: {
      badge: '1. Petrograd Street Barricades (Feb 1917)',
      imagePath: '/images/russia_china_revolutions/rcr_l1_petrograd_feb_1917.jpg',
      alt: 'Crowds gathered beside snow-covered street barricades in Petrograd during the February 1917 Revolution',
      pos: 'center 42%',
    },
    right: {
      badge: '2. Proclaiming the PRC, Beijing (1949)',
      imagePath: '/images/russia_china_revolutions/rcr_l3_mao_prc_1949.jpg',
      alt: 'Mao Zedong reading the proclamation of the People’s Republic of China atop Tiananmen Gate in October 1949',
      pos: 'center 22%',
    },
    creditLine: 'Petrograd Barricades, Feb 1917 (PD) • Mao Proclaiming the PRC, Oct 1949 (PD)',
  },

  workedStage1Model: [
    {
      cue: 'Example [1.1] 1905',
      note: 'Bloody Sunday: troops shoot unarmed marchers → faith breaks',
    },
    {
      cue: 'October Manifesto?',
      note: 'Tsar promises Duma, yet keeps veto + breaks pledges fast',
    },
    {
      cue: 'Why crucial?',
      note: 'Old loyalty shattered long before 1914 war defeats',
    },
  ],

  customTaskBody: renderRcrCustomTaskBody,

  backCover: {
    yearLabel: 'KEY STAGE 3 · YEAR 9 • 1900–1976',
    anchorDates: [
      { date: '1905 & 1911', event: 'Bloody Sunday shakes Tsarist Russia (1905); Xinhai Revolution ends Qing China (1911)' },
      { date: 'Feb & Oct 1917', event: 'Petrograd women’s strikes topple Nicholas II (Feb); Bolsheviks seize power (Oct)' },
      { date: '1919 & 1928', event: 'China’s May Fourth student protests (1919); Stalin launches First Five-Year Plan (1928)' },
      { date: '1932–1939', event: 'Ukrainian Holodomor famine (1932–33), Long March (1934–35) & Soviet Great Terror' },
      { date: '1949 & 1950', event: 'Mao proclaims the PRC (1 Oct 1949); Land Reform & Marriage Laws reshape rural China' },
      { date: '1958–1976', event: 'Great Leap Forward & Famine (1958–62), Cultural Revolution (1966) & Mao’s death (1976)' },
    ],
  },
};

function compileWorkbookHtml() {
  return buildCoreKs3Html(RCR_CONFIG);
}

async function compileRussiaChinaRevolutionsWorkbook() {
  return compileCoreKs3Workbook(RCR_CONFIG);
}

if (require.main === module) {
  compileRussiaChinaRevolutionsWorkbook().catch((err) => {
    console.error('[FATAL]', err);
    process.exit(1);
  });
}

module.exports = {
  compileRussiaChinaRevolutionsWorkbook,
  compileWorkbookHtml,
};
