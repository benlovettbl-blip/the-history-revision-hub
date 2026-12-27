/**
 * scripts/render_pre_1066_britain_workbook.cjs
 *
 * CORE KS3 EDITION v2 — DECLARATIVE UNIT CONFIG + SHARED WRITE-UP + UNEXPECTED MUSEUM
 * Unit: Before 1066: Thinking Like a Historian & Early Britain (c. 400 BC – Jan 1066)
 * Engine: `scripts/components/render_core_ks3_workbook.cjs` (`data-core-ks3-engine="v2"`)
 *
 * 16-Page Architecture (4 A3 Sheets, Zero Filler):
 *  - Page 1 (Front Cover): Dual-Perspective Archival Diptych (Maiden Castle + Edward the Confessor)
 *  - Pages 2–11 (5 Enquiries × 2 Facing Pages):
 *      * Left Verso: Lesson Notes (5-Stage Roadmap, Worked Stage 1 lines 1–3 on Enq 1 p. 2,
 *        35mm Cue Margin + 23 × 8.5mm open lines + Key Words Checklist)
 *      * Right Recto (Content-Led, >= 9.0pt, Zero Bottom Write-Up Strips, Zero [X.Y] Brackets):
 *          - Enq 1 (p. 3):  Centrepiece Source Halo — Bath Lead Curse Tablet + QR + Comparison Lines
 *          - Enq 2 (p. 5):  Living Graph — Connectedness, Learning & Power (0–10, c. AD 410–796)
 *          - Enq 3 (p. 7):  Causal Web — Burhs, Books, Æthelflæd & Æthelstan (AD 871–954)
 *          - Enq 4 (p. 9):  Historian Extract Audit — Traditional vs Modern Views
 *          - Enq 5 (p. 11): Blank Mono d3-geo Channel Outline Map + 3-Factor Significance Matrix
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
  const p = path.join(ROOT, 'public/images/pre_1066_britain/maps/pre1066_l5_blank_outline_mono.svg');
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

function renderPre1066CustomTaskBody(cfg, r, helpers) {
  const { renderRuledLines, renderCoreHomeworkQrBadge } = helpers;
  const arch = r.archetype;

  // Enq 1 (p. 3): Centrepiece Source Halo — Bath Lead Curse Tablet + QR
  if (arch === 'centrepiece_source_halo') {
    const tabletUri = loadImgDataUri('/images/pre_1066_britain/pre1066_l1_bath_curse_tablet.jpg');
    const qrUrl = 'https://historystep.co.uk/?unit=pre_1066_britain&lesson=1';
    return `
      <div style="margin-bottom: 5px; flex-shrink: 0;">
        <div class="core-step-head">Step 1 &bull; Inspect the Lead Curse Tablet &amp; Answer Four Clue Prompts</div>
        <div style="display: grid; grid-template-columns: 1fr 48mm 1fr; gap: 6px; align-items: stretch; margin-top: 4px;">
          <div style="display: flex; flex-direction: column; justify-content: space-between; gap: 6px;">
            <div style="border: 1.1px solid #000000; padding: 5px 6px;">
              <div style="font-size: 8.6pt; font-weight: 900; margin-bottom: 2px;">Q1 &bull; Material Clue</div>
              <div data-pupil-text="true" style="font-size: 8.6pt; line-height: 1.25;">Why drop scratched lead into a hot spring?</div>
              ${renderRuledLines(2, false)}
            </div>
            <div style="border: 1.1px solid #000000; padding: 5px 6px;">
              <div style="font-size: 8.6pt; font-weight: 900; margin-bottom: 2px;">Q2 &bull; Shared Belief</div>
              <div data-pupil-text="true" style="font-size: 8.6pt; line-height: 1.25;">How does Sulis Minerva blend two cultures?</div>
              ${renderRuledLines(2, false)}
            </div>
          </div>
          <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; border: 1.3px solid #000000; padding: 4px; background: #ffffff;">
            <img src="${tabletUri}" alt="Roman lead curse tablet from Aquae Sulis, Bath" style="width: 100%; height: 42mm; object-fit: contain; display: block; filter: grayscale(100%) contrast(1.15);"/>
            <div style="font-size: 7.4pt; font-weight: 700; text-align: center; margin-top: 3px; line-height: 1.2;">Aquae Sulis Lead Tablet<br/>(Roman Bath)</div>
            <div style="margin-top: 4px;">${renderCoreHomeworkQrBadge({ url: qrUrl, label: 'Source QR', sizeMm: 14.5 })}</div>
          </div>
          <div style="display: flex; flex-direction: column; justify-content: space-between; gap: 6px;">
            <div style="border: 1.1px solid #000000; padding: 5px 6px;">
              <div style="font-size: 8.6pt; font-weight: 900; margin-bottom: 2px;">Q3 &bull; Who Is Listed?</div>
              <div data-pupil-text="true" style="font-size: 8.6pt; line-height: 1.25;">Which ordinary people appear on Bath tablets?</div>
              ${renderRuledLines(2, false)}
            </div>
            <div style="border: 1.1px solid #000000; padding: 5px 6px;">
              <div style="font-size: 8.6pt; font-weight: 900; margin-bottom: 2px;">Q4 &bull; Check Caesar</div>
              <div data-pupil-text="true" style="font-size: 8.6pt; line-height: 1.25;">What does this tablet fix in Caesar’s report?</div>
              ${renderRuledLines(2, false)}
            </div>
          </div>
        </div>
      </div>
      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; padding-bottom: 4px;">
        <div class="core-step-head">Step 2 &bull; Artefacts vs Written Histories</div>
        <div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 800; margin-bottom: 2px;">
          Compare what this lead curse tablet reveals beside Caesar and Tacitus using two pieces of evidence from your notes.
        </div>
        ${renderRuledLines(10, false, true)}
      </div>`;
  }

  // Enq 2 (p. 5): Living Graph — Connectedness, Learning & Power (AD 410–796)
  if (arch === 'living_graph') {
    const events = [
      { stage: 'c. AD 410', label: 'Roman towns shrink' },
      { stage: 'c. AD 625', label: 'Sutton Hoo silver' },
      { stage: 'AD 731', label: 'Hild & Bede books' },
      { stage: 'c. 685–820', label: 'Pictish & Welsh stones' },
      { stage: 'c. AD 774', label: 'Offa’s gold dinar' },
    ];
    return `
      <div style="margin-bottom: 6px; flex-shrink: 0;">
        <div class="core-step-head">Step 1 &bull; Plot Each Turning Point (0–10) &amp; Join Your Curve</div>
        <div data-pupil-text="true" class="core-pupil-copy" style="margin-bottom: 3px;">
          Mark one dot for each date, join the dots, then label one clue explaining why the line climbs or dips.
        </div>
        <svg viewBox="0 0 680 242" style="width: 100%; height: 64mm; display: block;">
          <text x="12" y="16" font-size="10.2" font-weight="800" fill="#000000">10  Connected &amp; Strong</text>
          <text x="12" y="114" font-size="10.2" font-weight="700" fill="#000000">5   Mixed / Rebuilding</text>
          <text x="12" y="200" font-size="10.2" font-weight="800" fill="#000000">0   Isolated Collapse</text>
          <text x="12" y="220" font-size="8.0" font-weight="700" fill="#000000">SCORE 0–10</text>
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
              return `
                <line x1="${x}" y1="12" x2="${x}" y2="202" stroke="#000000" stroke-width="0.5" stroke-dasharray="2 4"/>
                <text x="${x}" y="218" text-anchor="middle" font-size="9.6" font-weight="900" fill="#000000">${esc(ev.stage)}</text>
                <text x="${x}" y="232" text-anchor="middle" font-size="8.0" font-weight="600" fill="#000000">${esc(ev.label)}</text>`;
            })
            .join('')}
        </svg>
      </div>
      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; padding-bottom: 4px;">
        <div class="core-step-head">Step 2 &bull; Testing the “Dark Ages” Label</div>
        <div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 800; margin-bottom: 2px;">
          Use two points from your graph to judge whether “Dark Age” fairly describes Britain between AD 410 and 796.
        </div>
        ${renderRuledLines(10, false, true)}
      </div>`;
  }

  // Enq 3 (p. 7): Causal Web — Three Turning Points (AD 871–954)
  if (arch === 'chronological_causal_web') {
    const cards = [
      {
        title: '1. Wessex Survives & Fortifies (AD 878–899)',
        prompt: 'How did burhs, a rotating army, and warships stop Viking conquest?',
      },
      {
        title: '2. Books, Law & Shared Identity (c. AD 890)',
        prompt: 'Why did translating key books into Old English help bind kingdoms together?',
      },
      {
        title: '3. Æthelflæd & Æthelstan Unite England (AD 910–954)',
        prompt: 'How did fort-building in Mercia and the 937 victory finish what Alfred started?',
      },
    ];
    return `
      <div style="margin-bottom: 5px; flex-shrink: 0;">
        <div class="core-step-head">Step 1 &bull; Connect Three Turning Points Into One Causal Chain</div>
        ${cards
          .map(
            (c, i) => `
          <div style="border: 1.2px solid #000000; padding: 5px 8px 7px; margin-bottom: ${i < 2 ? '3px' : '0'};">
            <div style="font-size: 9.2pt; font-weight: 900; margin-bottom: 1px;">${esc(c.title)}</div>
            <div data-pupil-text="true" style="font-size: 8.8pt; margin-bottom: 2px;">${esc(c.prompt)}</div>
            ${renderRuledLines(3, false)}
          </div>
          ${i < 2 ? '<div style="text-align: center; font-size: 11pt; font-weight: 900; line-height: 1.05; margin: 1px 0;">&darr; &nbsp; enabled &nbsp; &darr;</div>' : ''}`,
          )
          .join('')}
      </div>
      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; padding-bottom: 4px;">
        <div class="core-step-head">Step 2 &bull; Weigh the Strongest Cause</div>
        <div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 800; margin-bottom: 2px;">
          Which factor mattered most in forging one Kingdom of England: stone walls, shared books and laws, or leaders like Æthelflæd and Æthelstan?
        </div>
        ${renderRuledLines(7, false, true)}
      </div>`;
  }

  // Enq 4 (p. 9): Historian Extract Audit — Traditional vs Modern View
  if (arch === 'historian_extract_audit') {
    const views = [
      {
        label: 'View 1 • The Traditional View',
        sub: 'Older books leaning heavily on Viking raids and wartime sermons.',
        quote: '“For two centuries before 1066, savage raiders burned monasteries, plunged England into chaos, and dragged learning backwards into a bleak Dark Age.”',
      },
      {
        label: 'View 2 • The Modern View',
        sub: 'Recent history combining hoards, carved crosses, trade towns, and royal letters.',
        quote: '“Alongside brutal raids, Norse settlers farmed, minted silver, carved Christian crosses, and helped bind Britain into a thriving North Sea world under King Cnut.”',
      },
    ];
    return `
      <div style="margin-bottom: 6px; flex-shrink: 0;">
        <div class="core-step-head">Step 1 &bull; Audit Both Interpretations Side by Side</div>
        <div data-pupil-text="true" class="core-pupil-copy" style="margin-bottom: 4px;">
          Underline one strong point in each view. In the right column, write one piece of evidence each view highlights or leaves out.
        </div>
        ${views
          .map(
            (v) => `
          <div style="display: grid; grid-template-columns: 1fr 50mm; border: 1.2px solid #000000; margin-bottom: 6px;">
            <div style="padding: 6px 8px; border-right: 1px solid #000000;">
              <div style="font-size: 9.0pt; font-weight: 900; text-transform: uppercase; margin-bottom: 1px;">${esc(v.label)}</div>
              <div style="font-size: 7.9pt; font-style: italic; margin-bottom: 4px;">${esc(v.sub)}</div>
              <div style="font-family: 'Lora', Georgia, serif; font-size: 9.6pt; line-height: 1.48;">${esc(v.quote)}</div>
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
        <div class="core-step-head">Step 2 &bull; Why Do Interpretations Differ?</div>
        <div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 800; margin-bottom: 2px;">
          Using the Cuerdale Hoard, Gosforth Cross, Wulfstan’s sermon, or Cnut’s 1027 letter, explain which view fits the evidence better — and why writers disagree.
        </div>
        ${renderRuledLines(8, false, true)}
      </div>`;
  }

  // Enq 5 (p. 11): 100% Blank Mono d3-geo Channel Outline Map + 3-Factor Significance Matrix
  if (arch === 'd3_geo_significance_matrix') {
    const blankSvg = loadBlankOutlineSvg();
    return `
      <div style="margin-bottom: 5px; flex-shrink: 0;">
        <div class="core-step-head">Step 1 &bull; Plot Five Places on the Blank Channel Map</div>
        <div data-pupil-text="true" style="font-size: 8.7pt; margin-bottom: 3px;">
          Locate and label neatly: <b>1. Winchester</b> &nbsp;&bull;&nbsp; <b>2. Westminster</b> &nbsp;&bull;&nbsp; <b>3. York</b> &nbsp;&bull;&nbsp; <b>4. Normandy</b> &nbsp;&bull;&nbsp; <b>5. Flanders</b>.
        </div>
        <div style="border: 1.1px solid #000000; padding: 0; overflow: hidden; background: #ffffff;">${blankSvg}</div>
      </div>
      <div style="margin-bottom: 5px; flex-shrink: 0;">
        <div class="core-step-head">Step 2 &bull; Score Why England Was a Prize in January 1066 (1 = Low, 5 = High)</div>
        <table style="width: 100%; border-collapse: collapse; font-size: 8.7pt;">
          <thead>
            <tr>
              <th style="border: 1px solid #000000; padding: 3px 6px; text-align: left; width: 34%;">Factor</th>
              <th style="border: 1px solid #000000; padding: 3px 6px; text-align: center; width: 12%;">Score /5</th>
              <th style="border: 1px solid #000000; padding: 3px 6px; text-align: left;">Key Proof From Your Notes</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style="border: 1px solid #000000; padding: 4px 6px; font-weight: 800;">Silver Coins, Tax &amp; Trade</td>
              <td style="border: 1px solid #000000; padding: 4px 6px;"></td>
              <td style="border: 1px solid #000000; padding: 4px 6px;"></td>
            </tr>
            <tr>
              <td style="border: 1px solid #000000; padding: 4px 6px; font-weight: 800;">Shires, Writs &amp; Royal Power</td>
              <td style="border: 1px solid #000000; padding: 4px 6px;"></td>
              <td style="border: 1px solid #000000; padding: 4px 6px;"></td>
            </tr>
            <tr>
              <td style="border: 1px solid #000000; padding: 4px 6px; font-weight: 800;">Succession &amp; Rival Claims</td>
              <td style="border: 1px solid #000000; padding: 4px 6px;"></td>
              <td style="border: 1px solid #000000; padding: 4px 6px;"></td>
            </tr>
          </tbody>
        </table>
      </div>
      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; padding-bottom: 4px;">
        <div class="core-step-head">Step 3 &bull; Final Judgement at the Threshold of 1066</div>
        <div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 800; margin-bottom: 2px;">
          Which factor made England in January 1066 the richest prize — and the most dangerous throne — in northern Europe?
        </div>
        ${renderRuledLines(5, false, true)}
      </div>`;
  }

  return '';
}

const PRE_1066_CONFIG = {
  unitId: 'pre_1066_britain',
  totalPages: 16,
  dateRange: 'c. 400 BC – Jan 1066',
  unitTitle: 'Before 1066: Early Britain',
  subtitle: 'Thinking Like a Historian — Iron Age, Rome, Kingdoms, Vikings & the Eve of 1066',
  versoKickerMeta: 'Key Stage 3 History • Before 1066: Early Britain (c. 400 BC – Jan 1066)',
  overviewHeading: 'How Do Historians Unlock Fifteen Centuries Before 1066?',
  secondOverviewPara:
    'Use each left-hand page for five-stage Lesson Notes and key words, practise real historical detective skills on each right-hand page, then explore six unseen treasures inside the Unexpected Museum.',
  versoNoteRows: 23,
  showSharedWriteUpWithMuseum: true,
  showSharedWriteUpSpread: false,
  showRightPageWriteUpStrip: false,

  coverDiptych: {
    layout: 'stacked',
    left: {
      badge: '1. Maiden Castle Hillfort (Iron Age Dorset)',
      imagePath: '/images/pre_1066_britain/pre1066_l1_maiden_castle.jpg',
      alt: 'Sweeping earthwork ramparts of Maiden Castle Iron Age hillfort in Dorset',
      pos: 'center 48%',
    },
    right: {
      badge: '2. Edward the Confessor (Eve of 1066)',
      imagePath: '/images/pre_1066_britain/pre1066_l5_edward_bayeux.jpg',
      alt: 'King Edward the Confessor enthroned at the start of the Bayeux Tapestry',
      pos: 'center 35%',
    },
    creditLine: 'Maiden Castle, Dorset (CC BY-SA) • Bayeux Tapestry Scene 1 (Public Domain)',
  },

  workedStage1Model: [
    {
      cue: 'Example [1.1] Hillforts',
      note: 'Maiden Castle → huge earth banks, organised labour',
    },
    {
      cue: 'Roman writer bias?',
      note: 'Caesar calls Britons “wild” → check objects first',
    },
    {
      cue: 'Detective rule?',
      note: 'Test written boasts beside real archaeology',
    },
  ],

  customTaskBody: renderPre1066CustomTaskBody,

  backCover: {
    yearLabel: 'KEY STAGE 3 · YEAR 7 AUTUMN 1 • c. 400 BC – JAN 1066',
    anchorDates: [
      { date: 'c. 400 BC–AD 43', event: 'Iron Age hillforts, Snettisham gold & Roman invasion of Britain' },
      { date: 'c. AD 407–410', event: 'Hoxne silver hoard buried; Roman troops & taxes withdraw' },
      { date: 'c. AD 625–731', event: 'Sutton Hoo burial, Aberlemno Stone & Bede’s English History' },
      { date: 'AD 878–937', event: 'Alfred’s burhs, Æthelflæd’s Mercian forts & Æthelstan’s rule' },
      { date: 'AD 1016–1035', event: 'King Cnut unites England, Denmark & Norway in a North Sea realm' },
      { date: '5 Jan 1066', event: 'Edward the Confessor dies childless, opening the crisis of 1066' },
    ],
  },
};

function compileWorkbookHtml() {
  return buildCoreKs3Html(PRE_1066_CONFIG);
}

async function compilePre1066Workbook() {
  return compileCoreKs3Workbook(PRE_1066_CONFIG);
}

if (require.main === module) {
  compilePre1066Workbook().catch((err) => {
    console.error('[FATAL]', err);
    process.exit(1);
  });
}

module.exports = {
  compilePre1066Workbook,
  compileWorkbookHtml,
};
