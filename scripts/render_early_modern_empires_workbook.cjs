/**
 * scripts/render_early_modern_empires_workbook.cjs
 *
 * CORE KS3 EDITION v2 — DECLARATIVE UNIT CONFIG + UNEXPECTED MUSEUM
 * Unit: Gunpowder & Oceanic Empires (c. 1450–1750)
 * Engine: `scripts/components/render_core_ks3_workbook.cjs` (`data-core-ks3-engine="v2"`)
 *
 * 16-Page Architecture (4 A3 Sheets, Zero Filler):
 *  - Page 1 (Front Cover): Dual-Perspective Archival Diptych (Mehmed II at Constantinople 1453 + Taj Mahal, Agra)
 *  - Pages 2–13 (6 Enquiries × 2 Facing Pages):
 *      * Left Verso: Lesson Notes (5-Stage Roadmap, Worked Stage 1 lines 1–3 on Enq 1 p. 2,
 *        35mm Cue Margin + 23 × 8.5mm open lines + Key Words Checklist)
 *      * Right Recto (Content-Led, >= 9.0pt, Zero Fact-Leaks, Zero Bottom Write-Up Strips, Zero [X.Y] Brackets):
 *          - Enq 1 (p. 3):  Chronological Causal Web (1453–1566) + Step 2 Written Questions + Capsali Source QR
 *          - Enq 2 (p. 5):  100% Blank Mono d3-geo South Asia Outline Map + 3-Pillar Significance Matrix
 *          - Enq 3 (p. 7):  Living Graph (China’s Global Reach 1405–1750) + Step 2 Written Questions + Zheng He QR
 *          - Enq 4 (p. 9):  Consequence Shockwave Audit (1450–1705) + Two-Column Comparison + Verdict
 *          - Enq 5 (p. 11): Centrepiece Source Halo (Lienzo de Tlaxcala c. 1552, borderless) + QR + Open Lines
 *          - Enq 6 (p. 13): Historians' Extract Audit (Eurocentric vs Modern Global View for 1700)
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

function loadBlankMughalOutlineSvg() {
  const p = path.join(ROOT, 'public/images/early_modern_empires/maps/eme_l2_mughal_blank_outline_mono.svg');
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

function renderEmeCustomTaskBody(cfg, r, helpers) {
  const { renderRuledLines, renderOpenCanvasPromptBank, renderCoreHomeworkQrBadge } = helpers;
  const arch = r.archetype;

  // Enq 1 (p. 3): Chronological Causal Web + Step 2 Written Questions (Capsali Primary Voice + Evergreen QR)
  if (arch === 'chronological_causal_web') {
    const steps = [
      {
        label: '1. Expansion & Sea Trade',
        date: '1453–1526',
        prompt: 'How did gunpowder sieges, disciplined troops, and sea routes widen Ottoman borders?',
      },
      {
        label: '2. Governing Diverse Faiths',
        date: 'Institutions',
        prompt: 'How did Ottoman officials manage Christian, Jewish, and Muslim subjects across provinces?',
      },
      {
        label: '3. Written Law & Imperial Court',
        date: '1520–1566',
        prompt: 'How did royal law codes, court advisers, and public buildings keep the empire stable?',
      },
    ];
    return `
      <div style="margin-bottom: 5px; flex-shrink: 0;">
        <div class="core-step-head">Step 1 &bull; Connect Three Linked Causes of Ottoman Strength</div>
        <div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 700; margin-bottom: 4px;">
          Use your Lesson Notes on the facing page to fill each step, then label each arrow showing how one cause fuelled the next:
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
          text: '“Sultan Bayezid... declared that none of his officials should dare turn away or expel the Jews, but rather welcome them warmly.”',
          attribution: 'Rabbi Eliyahu Capsali (1523)',
        },
        prompts: [
          {
            tag: 'Q1',
            title: 'What If Test',
            text: 'If Ottoman sultans had forced every subject to convert instead of tolerating faiths, how might their empire have fared?',
          },
          {
            tag: 'Q2',
            title: 'Primary Voice',
            text: 'How did welcoming expelled Spanish Jews strengthen Ottoman cities and trade?',
          },
        ],
        qr: {
          url: 'https://historystep.co.uk/?unit=early_modern_empires&lesson=1&source=C',
          qrLabel: 'Play on Whiteboard or scan at home',
        },
        canvasLegendLeft: 'Q',
        initialRows: 6,
      })}`;
  }

  // Enq 2 (p. 5): 100% Blank Mono d3-geo South Asia Outline Map + 3-Pillar Significance Matrix (Zero Fact-Leaks!)
  if (arch === 'd3_geo_significance_matrix') {
    const rows = [
      {
        pillar: 'Inclusive Rule & Governance',
        prompt: 'Give two pieces of proof showing how Akbar governed a multi-faith empire.',
      },
      {
        pillar: 'Empress Nur Jahan’s Power',
        prompt: 'Give two pieces of proof showing how Nur Jahan exercised real imperial sovereignty.',
      },
      {
        pillar: 'Global Output & Splendour',
        prompt: 'Give two pieces of proof showing Mughal India’s economic and cultural significance.',
      },
    ];
    return `
      <div style="margin-bottom: 6px; flex-shrink: 0;">
        <div class="core-step-head">Step 1 &bull; Locate &amp; Label Five Key Mughal Sites on the Blank Outline Map</div>
        <div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 700; margin-bottom: 3px;">
          Use your Lesson Notes and the Whiteboard Era Atlas to dot and label: Panipat, Fatehpur Sikri, Agra, Surat, and Dhaka.
        </div>
        <div style="width: 100%; margin: 2px 0;">
          ${loadBlankMughalOutlineSvg()}
        </div>
      </div>
      <div style="margin-bottom: 5px; flex-shrink: 0;">
        <div class="core-step-head">Step 2 &bull; Score &amp; Prove Three Pillars of Mughal Significance</div>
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
          Explain how stable multi-faith governance and textile wealth reinforced each other across Mughal India before 1658.
        </div>
        ${renderRuledLines(5, false, true)}
      </div>`;
  }

  // Enq 3 (p. 7): Living Graph (China’s Outward Global Reach 1405–1750) + Step 2 Written Questions + Zheng He QR
  if (arch === 'living_graph') {
    const events = [
      { date: '1405–33', label: 'Zheng He Fleets' },
      { date: '1449–77', label: 'Northern Shift' },
      { date: '1580s', label: 'Silver Tax' },
      { date: '1644–1722', label: 'Kangxi Era' },
      { date: '1750', label: 'Port Rules' },
    ];
    return `
      <div style="margin-bottom: 6px; flex-shrink: 0;">
        <div class="core-step-head">Step 1 &bull; Plot Five Turning Points &amp; Join With a Line (0 = Inward &bull; 10 = Global Reach)</div>
        <div style="width: 100%;">
          <svg viewBox="0 0 680 228" style="width: 100%; height: 58mm; display: block;">
            <text x="12" y="16" font-size="11" font-weight="800" fill="#000000">10  Bold Global Reach</text>
            <text x="12" y="112" font-size="11" font-weight="700" fill="#000000">5   Selective Links</text>
            <text x="12" y="198" font-size="11" font-weight="800" fill="#000000">0   Closed / Inward</text>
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
          text: '“We have visited more than thirty distant kingdoms, carrying imperial silk and porcelain, treating rulers with honour...”',
          attribution: 'Admiral Zheng He’s Changle Stele (1431)',
        },
        prompts: [
          {
            tag: 'Q1',
            title: 'Biggest Drop',
            text: 'Where did you plot the sharpest drop on your graph, and which pressures drove Ming officials to look north?',
          },
          {
            tag: 'Q2',
            title: 'Continuity of Trade',
            text: 'Explain why your graph does NOT stay flat at zero after 1433—which global goods and flows kept China central?',
          },
        ],
        qr: {
          url: 'https://historystep.co.uk/?unit=early_modern_empires&lesson=3&source=A',
          qrLabel: 'Play on Whiteboard or scan at home',
        },
        canvasLegendLeft: 'Q',
        initialRows: 7,
      })}`;
  }

  // Enq 4 (p. 9): Consequence Shockwave Audit (1450–1705) — Zero Fact-Leaks!
  if (arch === 'consequence_shockwave_audit') {
    const waves = [
      {
        title: 'Wave 1 • 1450–1572: Printing & Shared Texts',
        prompt: 'How did cheaper printed books multiply classical and Islamic scholarship across towns?',
      },
      {
        title: 'Wave 2 • 1543–1633: Challenging Ancient Claims',
        prompt: 'How did exact printed drawings and observations overturn older beliefs about the body and sky?',
      },
      {
        title: 'Wave 3 • 1660–1705: Proof by Experiment',
        prompt: 'How did scientific societies, universal laws, and fieldwork change what counted as proof?',
      },
    ];
    return `
      <div style="margin-bottom: 6px; flex-shrink: 0;">
        <div class="core-step-head">Step 1 &bull; Trace Three Widening Consequences (1450–1705)</div>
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
          <div class="core-step-head">Why Print Mattered Most</div>
          <div data-pupil-text="true" style="font-size: 9.0pt; margin-bottom: 2px;">Give two consequences driven directly by fast, affordable printing:</div>
          ${renderRuledLines(5, false)}
        </div>
        <div>
          <div class="core-step-head">Why Testing Mattered Most</div>
          <div data-pupil-text="true" style="font-size: 9.0pt; margin-bottom: 2px;">Give two consequences driven by direct observation and experiment:</div>
          ${renderRuledLines(5, false)}
        </div>
      </div>
      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div class="core-step-head">Step 2 &bull; Weigh the Longest-Lasting Change</div>
        <div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 800; margin-bottom: 2px;">
          Which consequence reshaped European knowledge more deeply—cheap mass printing, or the empirical habit of testing every claim?
        </div>
        ${renderRuledLines(5, false, true)}
      </div>`;
  }

  // Enq 5 (p. 11): Centrepiece Source Halo — Lienzo de Tlaxcala (c. 1552), Borderless Image + Zero-Spoiler Detective Cues
  if (arch === 'centrepiece_source_halo') {
    const codexUri = loadImgDataUri('/images/early_modern_empires/eme_l5_malintzin_codex.jpg');
    const qrUrl = 'https://historystep.co.uk/?unit=early_modern_empires&lesson=5&source=B';
    return `
      <div style="margin-bottom: 5px; flex-shrink: 0;">
        <div class="core-step-head">Step 1 &bull; Inspect the Indigenous Codex Painting &amp; Answer Four Clue Prompts</div>
        <div style="display: grid; grid-template-columns: 1fr 62mm 1fr; gap: 6px; align-items: stretch; margin-top: 4px;">
          <div style="display: flex; flex-direction: column; justify-content: space-between; gap: 6px;">
            <div style="padding: 3px 2px;">
              <div style="font-size: 9.0pt; font-weight: 900; margin-bottom: 2px;">Q1 &bull; Feathered Nobles (Left)</div>
              <div data-pupil-text="true" style="font-size: 9.0pt; line-height: 1.26;">Who are these cloaked leaders, and why did they choose an alliance against Tenochtitlán?</div>
              ${renderRuledLines(2, false)}
            </div>
            <div style="padding: 3px 2px;">
              <div style="font-size: 9.0pt; font-weight: 900; margin-bottom: 2px;">Q2 &bull; Bottom Edge Supplies</div>
              <div data-pupil-text="true" style="font-size: 9.0pt; line-height: 1.26;">What is laid along the bottom edge, and why did Tlaxcalan artists paint this in the 1550s?</div>
              ${renderRuledLines(2, false)}
            </div>
          </div>
          <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 2px; background: #ffffff;">
            <img src="${codexUri}" alt="Lienzo de Tlaxcala: Malintzin interpreting between Cortés and Tlaxcalan lords, c. 1552" style="width: auto; max-width: 100%; max-height: 52mm; object-fit: contain; display: block; margin: 0 auto; filter: grayscale(100%) contrast(1.08);"/>
            <div data-caption="true" style="font-size: 8.3pt; font-weight: 700; text-align: center; margin-top: 3px; line-height: 1.2;">Lienzo de Tlaxcala<br/>(Indigenous painting, c. 1552)</div>
            <div style="margin-top: 4px;">${renderCoreHomeworkQrBadge({ url: qrUrl, label: 'Play on Whiteboard or scan at home', sizeMm: 14.5 })}</div>
          </div>
          <div style="display: flex; flex-direction: column; justify-content: space-between; gap: 6px;">
            <div style="padding: 3px 2px;">
              <div style="font-size: 9.0pt; font-weight: 900; margin-bottom: 2px;">Q3 &bull; Standing Woman (Right)</div>
              <div data-pupil-text="true" style="font-size: 9.0pt; line-height: 1.26;">Who stands pointing beside the Spanish leader, and what vital skill did she bring?</div>
              ${renderRuledLines(2, false)}
            </div>
            <div style="padding: 3px 2px;">
              <div style="font-size: 9.0pt; font-weight: 900; margin-bottom: 2px;">Q4 &bull; Seated Leader</div>
              <div data-pupil-text="true" style="font-size: 9.0pt; line-height: 1.26;">Compare his height and seat with the Indigenous nobles facing him. What does that imply?</div>
              ${renderRuledLines(2, false)}
            </div>
          </div>
        </div>
      </div>
      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; padding-bottom: 4px;">
        <div class="core-step-head">Step 2 &bull; Contrast Indigenous Codices With Spanish Letters</div>
        <div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 800; margin-bottom: 2px;">
          What does this Tlaxcalan painting reveal about the fall of Tenochtitlán that Spanish conqueror letters tried to downplay? Combine two visual clues with your Lesson Notes.
        </div>
        ${renderRuledLines(9, false, true)}
      </div>`;
  }

  // Enq 6 (historian_extract_audit) renders natively via shared Core KS3 Edition v2 engine!
  return '';
}

const EME_CONFIG = {
  unitId: 'early_modern_empires',
  totalPages: 16,
  dateRange: 'c. 1450–1750',
  unitTitle: 'Gunpowder & Oceanic Empires',
  subtitle: 'Ottoman Istanbul, Mughal India, Ming-Qing Silver, Print & Science, Aztec & Inca Worlds, and 1700 Compared',
  versoKickerMeta: 'Key Stage 3 History • Gunpowder & Oceanic Empires (c. 1450–1750)',
  overviewHeading: 'How Did Gunpowder Empires & Oceans Reshape the Globe?',
  secondOverviewPara:
    'Weigh real voices—sultans, empresses, admirals, printers, and Andean eyewitnesses—through maps, living graphs, and primary records across four connected continents.',
  versoNoteRows: 23,
  showSharedWriteUpSpread: false,
  showRightPageWriteUpStrip: false,

  coverDiptych: {
    layout: 'stacked',
    left: {
      badge: '1. Sultan Mehmed II & Constantinople (1453)',
      imagePath: '/images/early_modern_empires/eme_l1_constantinople_1453.jpg',
      alt: 'Fausto Zonaro painting of Sultan Mehmed II advancing with giant bronze cannons toward Constantinople in 1453',
      pos: 'center 32%',
    },
    right: {
      badge: '2. The Taj Mahal at Agra (1632–1653)',
      imagePath: '/images/early_modern_empires/eme_l2_taj_mahal_agra.jpg',
      alt: 'White marble dome and reflecting pool of the Taj Mahal built under Mughal Emperor Shah Jahan at Agra',
      pos: 'center 42%',
    },
    creditLine: 'F. Zonaro, Mehmed II (PD) • Taj Mahal, Agra — Diego Delso (CC BY-SA 3.0)',
  },

  workedStage1Model: [
    {
      cue: 'Example [1.1] 1453',
      note: 'Bronze cannons + overland ships → Walls fall 29 May',
    },
    {
      cue: 'Why crucial?',
      note: 'Ottomans control Black Sea–Mediterranean crossroads',
    },
    {
      cue: 'City name?',
      note: 'Made imperial capital; Turkish speech called it “Istanbul”',
    },
  ],

  customTaskBody: renderEmeCustomTaskBody,

  backCover: {
    yearLabel: 'KS3 · YEAR 8 • c. 1450–1750 • PROGRESS & HOME READ-ALOUD',
    anchorDates: [
      { date: '1405–1433', event: 'Admiral Zheng He leads seven Ming treasure fleets across the Indian Ocean' },
      { date: '1450 & 1453', event: 'Gutenberg’s press in Mainz (c. 1450) & Mehmed II takes Constantinople (1453)' },
      { date: '1492 & 1521', event: 'Ottoman welcome to Spanish Jews (1492) & fall of Tenochtitlán (1521)' },
      { date: '1526 & 1545', event: 'Battles of Panipat & Mohács (1526) & silver rush at Potosí begins (1545)' },
      { date: '1564–1627', event: 'Akbar abolishes jizya (1564), Galileo’s moons (1610) & Nur Jahan co-rules' },
      { date: '1687–1700', event: 'Newton’s Principia (1687); Asian manufacturing >50% (China & India ~47% of global GDP)' },
    ],
  },
};

function compileWorkbookHtml() {
  return buildCoreKs3Html(EME_CONFIG);
}

async function compileEarlyModernEmpiresWorkbook() {
  return compileCoreKs3Workbook(EME_CONFIG);
}

if (require.main === module) {
  compileEarlyModernEmpiresWorkbook().catch((err) => {
    console.error('[FATAL]', err);
    process.exit(1);
  });
}

module.exports = {
  compileEarlyModernEmpiresWorkbook,
  compileWorkbookHtml,
};
