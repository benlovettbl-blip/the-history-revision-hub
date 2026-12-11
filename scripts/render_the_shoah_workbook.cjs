/**
 * scripts/render_the_shoah_workbook.cjs
 *
 * WBK-09 — 36-PAGE (9 A3 SHEETS) SOLEMN WITNESS KS3 PUPIL WORKBOOK COMPILER
 * Unit: Year 9 — The Shoah (1933–1948)
 *
 * Architecture (Option A — Contiguous 4-Page Enquiries + Preserved Six Lives Centrefold):
 *  - Page 1 (Front Cover): Full-colour Solemn Archival Diptych pairing
 *    The Kracowski Family (Białystok, Sept 1935) with the Oyneg Shabes Milk Cans (Warsaw, 1942),
 *    Lora overview blurb, "Approaching This History Together" orientation, and 7-Enquiry Directory.
 *  - Pages 2–17 (Enquiries 1–4 × 4pp each) & Pages 20–31 (Enquiries 5–7 × 4pp each):
 *      * Verso (P) + Recto (P+1): Shared All-5-at-Top Open Cornell Spread
 *        (`render_ks3_cornell_spread.cjs` — pure #000000 monochrome, 35mm Cue | Borderless 8.5mm Lines;
 *        Stage 1 Worked Shorthand on Enquiry 1 Page 2 Lines 1–3 ONLY) + Tier-3 Vocab Tick Strip.
 *      * Verso (P+2): Solemn Witness & Screen-Free Verbatim Primary Testimony Page
 *        (zero gamification, 45mm annotation margin, Euphemism-Decoding tables, analytical scaffolds).
 *      * Recto (P+3): Non-Tariff Extended Disciplinary Writing (1-to-1 with data/the_shoah.json;
 *        zero GCSE mark tariffs, zero FEATURE DRILL, 26mm margin + borderless 8.5mm lines,
 *        Disciplinary Language Box, 3 qualitative checks, and optional Quiet Pause prompt).
 *  - Pages 18–19 (SHEET 9 PHYSICAL STAPLED CENTREFOLD — PROTECTED):
 *      * Preserves "Six Lives: Micro-Histories of the Holocaust" verbatim across all 6 biographies,
 *        quotes, significance lines, analysis prompts, and Mind-Map / Timeline QRs.
 *  - Pages 32–33: Pre-War Europe GIS Map (1933) + Four-Phase Chronological Spine (1933–1948)
 *    + Synoptic "Safely Out" Reflection, Consolidated Precision Glossary, & Pastoral Support Box.
 *  - Pages 34–35: Pure #000000 British Exercise-Book Synthesis & Reflection Canvas (26mm Margin).
 *  - Page 36: Solemn Commercial Outside Back Cover (`render_ks3_editorial_back_cover.cjs` —
 *    7 Voluntary Family Audio Co-Listening QRs w/ Track 4 & 7 advisories, Target→Working Band,
 *    Unit Checkpoint DIRT, Six Defining Dates 1933–1948, & ?school/?logo/?grading/?atl Customizer).
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const { loadCanonicalUnitLessons, applyCanonicalStageOverrides } = require('./components/canonical_stage_loader.cjs');
const { syncWorkbookEnquiryConfigs } = require('./components/resolve_unit_enquiries.cjs');
const { getCoverAutoFitScript } = require('./components/render_standard_cover.cjs');
const { getKs3CornellSpreadCss, renderKs3CornellSpread } = require('./components/render_ks3_cornell_spread.cjs');
const {
  getKs3EditorialBackCoverCss,
  getKs3BackCoverCustomizerScript,
  renderKs3EditorialBackCover,
} = require('./components/render_ks3_editorial_back_cover.cjs');
const { renderVersoLessonQr } = require('./components/render_verso_lesson_qr.cjs');
const { assertPdfPageCount } = require('./components/render_ks3_centrefold_spine.cjs');
const { sliceWorkbookLessons } = require('./lib/slice_workbook_lessons.cjs');

const ROOT_DIR = path.resolve(__dirname, '..');
const UNIT_ID = 'the_shoah';
const TOTAL_PAGES = 36;
const SHOAH_DATA_PATH = path.join(ROOT_DIR, 'data', 'the_shoah.json');
const SHOAH_DATA = fs.existsSync(SHOAH_DATA_PATH)
  ? JSON.parse(fs.readFileSync(SHOAH_DATA_PATH, 'utf8'))
  : { lessons: [] };

const BASE_PAGES = [2, 6, 10, 14, 20, 24, 28];

const PHASE_MAP = {
  1: 'PHASE 1 • PRE-WAR LIFE (PRE-1939)',
  2: 'PHASE 2 • LEGAL EXCLUSION (1933–1939)',
  3: 'PHASE 3 • WAR & GHETTOS (1939–1941)',
  4: 'PHASE 4 • MASS MURDER (1941–1942)',
  5: 'PHASE 4 • DEATH CAMPS & REVOLT (1942–1944)',
  6: 'PHASE 4 • COMPLICITY & RESCUE (1939–1945)',
  7: 'AFTERMATH • LIBERATION & JUSTICE (1944–1948)',
};

const SOLEMN_FOOTERS = {
  1: { left: 'Pre-war European Jewry encompassed 9.5 million lives across diverse languages, trades, and traditions.', right: 'Understanding vibrant pre-war life is essential before studying how it was destroyed.' },
  2: { left: 'Legal exclusion and social isolation prepared the ground before wartime mass murder began.', right: 'Victor Klemperer recorded daily humiliations so the truth could not be erased.' },
  3: { left: 'Official Warsaw Ghetto rations supplied ~180 calories daily; 80,000+ died of hunger and disease.', right: 'David Graber, 19: “What we were unable to cry and shriek out to the world, we buried in the ground.”' },
  4: { left: 'Over 1.5 million Jews were shot near their homes across Eastern Europe during 1941–1942.', right: 'Reserve Police Battalion 101 records show objectors at Józefów were reassigned, not executed.' },
  5: { left: 'Operation Reinhard camps (Bełżec, Sobibór, Treblinka) murdered arrivals within hours with zero labour selection.', right: 'Mordechai Anielewicz, 23: “Self-defence in the ghetto will have been a reality.”' },
  6: { left: 'Genocide depended on civil-service schedules, railways, and local police collaboration across occupied Europe.', right: 'Ordinary individuals and communities retained moral agency even under occupation.' },
  7: { left: 'Allied liberation halted Nazi murder, yet bereavement, illness, and statelessness lasted for years.', right: 'Raphael Lemkin coined “genocide” in 1944 and championed the 1948 UN Genocide Convention.' },
};

const STAGE1_WORKED_MODEL = [
  {
    cue: '[1.1] 9.5M Jews',
    note: '~9.5M across Europe (<2% total); 60%+ in Central & Eastern Europe [1.1]',
  },
  {
    cue: 'Poland vs Germany',
    note: 'Poland ~3.3M (Yiddish daily speech); Germany 525k (<1% of nation) [1.1]',
  },
  {
    cue: 'Cultural diversity',
    note: 'Orthodox shtetls, modern cities, Ladino ports & integrated civic life [1.1]',
  },
];

function esc(s) {
  return String(s ?? '')
    .replace(/&(?!(?:amp|lt|gt|quot|rsquo|ldquo|rdquo|lsquo|ndash|mdash|bull|rarr|#\d+);)/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getBase64Image(relPath) {
  if (!relPath) return '';
  const clean = String(relPath).replace(/^\/+/, '');
  const candidates = [
    path.join(ROOT_DIR, 'public', clean),
    path.join(ROOT_DIR, clean),
    path.join(ROOT_DIR, 'public', 'images', path.basename(clean)),
    path.join(ROOT_DIR, 'images', path.basename(clean)),
  ];
  for (const cand of candidates) {
    if (fs.existsSync(cand) && fs.statSync(cand).isFile()) {
      const ext = path.extname(cand).toLowerCase();
      let mime = 'image/jpeg';
      if (ext === '.png') mime = 'image/png';
      else if (ext === '.webp') mime = 'image/webp';
      else if (ext === '.svg') mime = 'image/svg+xml';
      return `data:${mime};base64,${fs.readFileSync(cand).toString('base64')}`;
    }
  }
  return '';
}

function buildEnquiryConfigs() {
  const rawLessons = loadCanonicalUnitLessons(UNIT_ID).slice(0, 7);
  const configs = rawLessons.map((lesson, idx) => {
    const num = idx + 1;
    const basePage = BASE_PAGES[idx];
    const stages = (lesson.workbook_stages || []).slice(0, 5).map((st, sIdx) => ({
      step: st.step || st.stage || sIdx + 1,
      stage: st.stage || st.step || sIdx + 1,
      date: st.date || st.dates || '',
      dates: st.dates || st.date || '',
      title: st.title || `Stage ${sIdx + 1}`,
      paraRef: st.paraRef || st.para_ref || `[${num}.${sIdx + 1}]`,
      questionHeading: st.questionHeading || st.question || st.heading || '',
      question: st.question || st.questionHeading || st.heading || '',
      bullets: Array.isArray(st.bullets) ? st.bullets : [],
    }));

    return {
      id: lesson.id || `lesson_${num}`,
      lessonNum: num,
      basePage,
      title: lesson.title || `Enquiry ${num}`,
      enquiryQuestion: lesson.enquiryQuestion || lesson.enquiry || '',
      spineMode: lesson.spine_mode || 'chronological',
      phaseLabel: PHASE_MAP[num] || 'YEAR 9 • THE SHOAH (1933–1948)',
      stages,
      vocab: (lesson.vocab || []).slice(0, 6),
      tasks: Array.isArray(lesson.tasks) ? lesson.tasks : [],
      recto: lesson.workbook_recto || {},
      leftPageNote: (SOLEMN_FOOTERS[num] && SOLEMN_FOOTERS[num].left) || '',
      rightPageNote: (SOLEMN_FOOTERS[num] && SOLEMN_FOOTERS[num].right) || '',
    };
  });

  syncWorkbookEnquiryConfigs(UNIT_ID, configs);
  applyCanonicalStageOverrides(UNIT_ID, configs);
  return configs;
}

const enquiryConfigs = buildEnquiryConfigs();

function renderFooterStrip(pageNum, quip, totalPages = TOTAL_PAGES) {
  const isEven = pageNum % 2 === 0;
  if (isEven) {
    return `
      <div class="page-footer-strip">
        <span class="footer-page-num" style="margin-right: 8px;">Page ${pageNum} of ${totalPages} &bull; The History Revision Hub</span>
        <span class="footer-quip" style="text-align: right; flex: 1;">${esc(quip)}</span>
      </div>`;
  }
  return `
      <div class="page-footer-strip">
        <span class="footer-quip" style="text-align: left; flex: 1; margin-right: 8px;">${esc(quip)}</span>
        <span class="footer-page-num">The History Revision Hub &bull; Page ${pageNum} of ${totalPages}</span>
      </div>`;
}

function renderRuledLines(count, withMargin = false, autoFill = false) {
  const rows = Array.from({ length: count })
    .map(() => `<div class="wb-ruled-line ruled-line"></div>`)
    .join('');
  if (autoFill) {
    return `
      <div class="wb-ruled-stack" data-auto-lines="true" data-margin="${withMargin ? 'true' : 'false'}" style="flex: 1; min-height: 10mm; overflow: hidden; ${withMargin ? 'position: relative;' : ''}">
        ${withMargin ? '<div style="position: absolute; top: 0; bottom: 0; left: 26mm; width: 1.3px; background: #000000;"></div>' : ''}
        ${rows}
      </div>`;
  }
  if (withMargin) {
    return `
      <div class="wb-ruled-stack" style="position: relative;">
        <div style="position: absolute; top: 0; bottom: 0; left: 26mm; width: 1.3px; background: #000000;"></div>
        ${rows}
      </div>`;
  }
  return `<div class="wb-ruled-stack">${rows}</div>`;
}

// ============================================================================
// PAGE 1: FULL-COLOUR SOLEMN ARCHIVAL DIPTYCH COVER
// ============================================================================
function renderCoverPage(configs) {
  const kracowskiBase64 = getBase64Image('/images/shoah_cover.jpg');
  const milkCanBase64 = getBase64Image('/images/oneg_shabbat_milk_can_1942.jpg');

  const dirRows = configs
    .map((cfg) => {
      const endP = cfg.basePage + 3;
      const cleanTitle = String(cfg.title || '').replace(/^Enquiry\s*\d+\s*:\s*/i, '').trim();
      return `
      <tr style="border-bottom: 0.9px solid #cbd5e1;">
        <td class="spec-chk-item" style="padding: 3.5px 8px; border-right: 1px solid #cbd5e1;">
          <div style="font-size: 10.6pt; font-weight: 900; color: #0f284e; line-height: 1.15;">
            Enquiry ${cfg.lessonNum}: ${esc(cleanTitle)}
          </div>
          <div style="font-size: 8.95pt; font-weight: 600; color: #334155; line-height: 1.16; margin-top: 1px;">
            ${esc(cfg.enquiryQuestion)}
          </div>
        </td>
        <td style="text-align: center; font-size: 8.6pt; font-weight: 800; color: #0f284e; border-right: 1px solid #cbd5e1; white-space: nowrap; padding: 2px 6px;">pp. ${cfg.basePage}–${endP}</td>
        <td style="text-align: center; border-right: 1px solid #cbd5e1;"><div style="width: 13px; height: 13px; border: 1.4px solid #0f284e; border-radius: 2px; margin: 0 auto;"></div></td>
        <td style="text-align: center;"><div style="width: 13px; height: 13px; border: 1.4px solid #0f284e; border-radius: 2px; margin: 0 auto;"></div></td>
      </tr>`;
    })
    .join('');

  return `
  <!-- PAGE 1: FULL-COLOUR ARCHIVAL DIPTYCH COVER -->
  <div class="page page-container recto-page" id="page-1" style="padding: 5mm 6mm 5mm 9mm; background: #ffffff;">
    <div class="page-body-full" style="gap: 3px;">

      <!-- Neutral Department Masthead -->
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #0f284e; padding-bottom: 2px; flex-shrink: 0;">
        <div data-department-name="The History Department" style="font-size: 9pt; font-weight: 900; color: #0f284e; text-transform: uppercase; letter-spacing: 0.5px;">
          <span class="school-brand-target">The History Department</span> &bull; The History Revision Hub
        </div>
        <div style="font-size: 7.7pt; font-weight: 800; color: #0f284e;">
          KEY STAGE 3 HISTORICAL STUDIES &bull; YEAR 9
        </div>
      </div>

      <!-- Pupil Identity Strip (No Target Grade on Cover) -->
      <div style="border: 1.3px solid #0f284e; border-radius: 3px; padding: 3px 10px; background: #f8fafc; display: grid; grid-template-columns: 2fr 1fr 1.1fr; gap: 12px; align-items: center; flex-shrink: 0; font-size: 8pt;">
        <div style="display: flex; align-items: baseline;">
          <strong style="color: #0f284e; text-transform: uppercase; margin-right: 6px;">Pupil Name:</strong>
          <div style="flex: 1; border-bottom: 1.2px solid #0f284e; height: 11px;"></div>
        </div>
        <div style="display: flex; align-items: baseline;">
          <strong style="color: #0f284e; text-transform: uppercase; margin-right: 6px;">Class:</strong>
          <div style="flex: 1; border-bottom: 1.2px solid #0f284e; height: 11px;"></div>
        </div>
        <div style="display: flex; align-items: baseline;">
          <strong style="color: #0f284e; text-transform: uppercase; margin-right: 6px;">Teacher:</strong>
          <div style="flex: 1; border-bottom: 1.2px solid #0f284e; height: 11px;"></div>
        </div>
      </div>

      <!-- Calm Monumental Title Block (Hebrew Larger Than English) -->
      <div style="text-align: center; flex-shrink: 0; padding: 1px 0;">
        <div style="display: inline-block; background: #0f284e; color: #ffffff; font-size: 7.6pt; font-weight: 800; padding: 1.5px 10px; border-radius: 3px; text-transform: uppercase; letter-spacing: 0.6px; margin-bottom: 1px;">
          Year 9 Pupil Enquiry Workbook &bull; 1933–1948
        </div>
        <h1 style="font-family: 'Playfair Display', Georgia, serif; font-size: 20pt; line-height: 1.04; color: #0f284e; margin: 1px 0; font-weight: 900; letter-spacing: 0.6px; display: flex; justify-content: center; align-items: baseline; gap: 10px;">
          <span dir="rtl" lang="he" style="font-family: 'Times New Roman', serif; font-size: 26pt; color: #7f1d1d; font-weight: 700; line-height: 1;">הַשּׁוֹאָה</span>
          <span style="font-size: 16pt; color: #64748b; font-weight: 400;">&bull;</span>
          <span>THE SHOAH</span>
        </h1>
        <div style="font-family: 'Lora', Georgia, serif; font-size: 8.6pt; font-style: italic; font-weight: 600; color: #334155;">
          Pre-War Jewish Life, Persecution, Resistance, Moral Choice &amp; the Duty of Memory
        </div>
      </div>

      <!-- Archival Diptych + Lora Overview + Safely In Note -->
      <div style="border: 1.5px solid #0f284e; border-radius: 4px; overflow: hidden; background: #ffffff; flex-shrink: 0;">
        <div style="display: grid; grid-template-columns: 68mm 1fr; height: 78mm;">
          <!-- Left Diptych: Pre-War Family Life + Spiritual Resistance -->
          <div style="border-right: 1.4px solid #0f284e; padding: 2.5px 4.5px; background: #f8fafc; display: flex; flex-direction: column; justify-content: space-between; gap: 2px;">
            <div style="display: flex; flex-direction: column; align-items: center;">
              <div style="width: 100%; background: #0f284e; color: #ffffff; font-size: 7.5pt; font-weight: 800; padding: 1px 4px; text-align: center; text-transform: uppercase;">1. Pre-War Life: Kracowski Family (1935)</div>
              <img src="${kracowskiBase64}" alt="Three Generations of the Kracowski Family in Białystok, Poland (September 1935)" class="archival-image" style="width: 100%; height: 29mm; object-fit: contain; display: block; margin-top: 1.5px; border: 1px solid #0f284e; background: #ffffff;">
            </div>
            <div style="display: flex; flex-direction: column; align-items: center;">
              <div style="width: 100%; background: #7f1d1d; color: #ffffff; font-size: 7.5pt; font-weight: 800; padding: 1px 4px; text-align: center; text-transform: uppercase;">2. Witness: Oyneg Shabes Milk Cans (1942)</div>
              <img src="${milkCanBase64}" alt="Buried metal milk cans and tin boxes of Emanuel Ringelblum’s Oyneg Shabes archive in Warsaw (1942)" class="archival-image" style="width: 100%; height: 29mm; object-fit: contain; display: block; margin-top: 1.5px; border: 1px solid #7f1d1d; background: #ffffff;">
            </div>
          </div>

          <!-- Right Panel: Lora Blurb + Big Question + Safely In Orientation -->
          <div data-cover-hero-right style="padding: 4.5px 9px; display: flex; flex-direction: column; justify-content: space-between; height: 100%; min-height: 0; overflow: hidden;">
            <div data-cover-blurb-box style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start; overflow: hidden;">
              <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #e2e8f0; padding-bottom: 1.5px; margin-bottom: 2.5px; flex-shrink: 0;">
                <span style="font-size: 7.6pt; font-weight: 900; text-transform: uppercase; color: #0f284e;">Historical Overview</span>
                <span style="font-size: 7.6pt; font-weight: 800; color: #0f284e; background: #f1f5f9; padding: 1px 6px;">1933–1948</span>
              </div>
              <p class="cover-blurb-p" style="font-family: 'Lora', Georgia, serif; font-size: 9.7pt; line-height: 1.36; color: #1e293b; margin: 0 0 3.5px 0;">
                Before 1939, roughly 9.5 million Jewish people lived across Europe in vibrant, diverse communities—from Yiddish centres in Poland and the Soviet Union to integrated German-Jewish WWI veterans and Ladino-speaking port cities in Greece.
              </p>
              <p class="cover-blurb-p" style="font-family: 'Lora', Georgia, serif; font-size: 9.7pt; line-height: 1.36; color: #1e293b; margin: 0 0 3.5px 0;">
                Across seven enquiries and the Six Lives centrefold, trace step by step how legal exclusion in Germany radicalised after 1939 and 1941 into continental mass murder.
              </p>
              <p class="cover-blurb-p" style="font-family: 'Lora', Georgia, serif; font-size: 9.7pt; line-height: 1.36; color: #1e293b; margin: 0;">
                Encounter eyewitness testimonies of spiritual and armed resistance, human complicity, rescue, and difficult post-war rebuilding.
              </p>
            </div>
            <div data-cover-key-question style="border-left: 3.5px solid #7f1d1d; background: #f8fafc; padding: 3px 7px; font-size: 7.8pt; line-height: 1.2; color: #0f172a; margin-top: 2px; flex-shrink: 0;">
              <strong style="color: #7f1d1d; text-transform: uppercase;">Overarching Question:</strong> <em>How and why did the Holocaust happen, and what was lost?</em>
            </div>
            <div style="border: 1px solid #cbd5e1; background: #ffffff; padding: 2.5px 7px; font-size: 7.55pt; line-height: 1.18; color: #334155; margin-top: 2px; flex-shrink: 0;">
              <strong style="color: #0f284e;">Approaching This History Together:</strong> No graphic horror photographs appear in this booklet. Every extract honours real human beings with dignity and calm historical care.
            </div>
          </div>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center; font-size: 7.5pt; color: #ffffff; padding: 2px 8px; background: #0f284e;">
          <span><strong>Cover Sources:</strong> Kracowski Family, Białystok 1935 (CC0) &bull; Oyneg Shabes Archive, Warsaw 1942 (ŻIH / PD)</span>
          <span style="font-weight: 800; color: #bfdbfe;">CLEARED ARCHIVES</span>
        </div>
      </div>

      <!-- 7-Enquiry Directory Table -->
      <div data-cover-checklist-box style="flex: 1; min-height: 0; display: flex; flex-direction: column; border: 1.4px solid #0f284e; border-radius: 4px; overflow: hidden;">
        <table data-cover-checklist-table style="width: 100%; height: 100%; border-collapse: collapse;">
          <thead>
            <tr style="background: #0f284e; color: #ffffff; border-bottom: 1.2px solid #0f284e;">
              <th style="padding: 3.5px 8px; text-align: left; font-size: 8pt; font-weight: 900; text-transform: uppercase; border-right: 1px solid rgba(255,255,255,0.25);">
                7 Historical Enquiries (Cornell Notes + Primary Testimony + Writing) &bull; 1933–1948
              </th>
              <th style="padding: 3.5px 6px; width: 66px; text-align: center; font-size: 7.8pt; font-weight: 900; text-transform: uppercase; border-right: 1px solid rgba(255,255,255,0.25);">Spread</th>
              <th style="padding: 3.5px 4px; width: 46px; text-align: center; font-size: 7.8pt; font-weight: 900; text-transform: uppercase; border-right: 1px solid rgba(255,255,255,0.25);">Learnt</th>
              <th style="padding: 3.5px 4px; width: 52px; text-align: center; font-size: 7.8pt; font-weight: 900; text-transform: uppercase;">Revised</th>
            </tr>
          </thead>
          <tbody>${dirRows}</tbody>
        </table>
      </div>

      <!-- Running Cover Guide Strip -->
      <div style="background: #f8fafc; border: 1.1px solid #0f284e; border-radius: 3px; padding: 2.5px 8px; font-size: 7.7pt; font-weight: 700; color: #0f284e; text-align: center; flex-shrink: 0;">
        <strong>Six Lives Centrefold:</strong> pp. 18–19 &bull;
        <strong>1933 Europe Map (p. 32) &amp; Chronology Spine (p. 33)</strong> &bull;
        <strong>Glossary &amp; Synthesis Notes:</strong> pp. 34–35
      </div>

      ${renderFooterStrip(1, 'The History Revision Hub • Key Stage 3 Pupil Enquiry Workbook (1933–1948)')}
    </div>
  </div>`;
}

// ============================================================================
// OPEN CORNELL SPREAD (P & P+1) VIA CANONICAL SHARED COMPONENT
// ============================================================================
function renderEnquiryCornellSpread(cfg) {
  const witnessPage = cfg.basePage + 2;
  const writePage = cfg.basePage + 3;
  return renderKs3CornellSpread({
    unitId: UNIT_ID,
    lessonId: cfg.id,
    lessonNum: cfg.lessonNum,
    startPage: cfg.basePage,
    totalPages: TOTAL_PAGES,
    title: cfg.title,
    enquiry: cfg.enquiryQuestion,
    stages: cfg.stages,
    vocab: cfg.vocab,
    workedStage1Model: cfg.lessonNum === 1 ? STAGE1_WORKED_MODEL : null,
    versoRows: 26,
    rectoRows: 28,
    unitLabel: `YEAR 9 • THE SHOAH (1933–1948) • ${cfg.phaseLabel}`,
    nextSpreadLabel: `Primary Witness (p. ${witnessPage}) → Analytical Writing (p. ${writePage})`,
    rectoFooterQuip: `Enquiry ${cfg.lessonNum} Open Cornell Notes (Page 2 of 2) • Turn over to Page ${witnessPage} for Primary Witness & Close Reading.`,
    renderFooterStrip: (p, q, t) => renderFooterStrip(p, q, t),
  });
}

// ============================================================================
// PAGE P+2 (VERSO): SOLEMN WITNESS & VERBATIM PRIMARY TESTIMONY CLOSE READING
// ============================================================================
function renderSolemnScaffoldHtml(r) {
  const sd = r.scaffoldData || {};

  if (r.scaffoldType === 'diversity_ideology_grid') {
    const comms = sd.communities || [];
    const ic = sd.ideologyContrast || {};
    return `
      <div style="border: 1.2px solid #000000; padding: 4px 6px; background: #ffffff;">
        <div style="font-size: 8.0pt; font-weight: 900; text-transform: uppercase; border-bottom: 1px solid #000000; padding-bottom: 2px; margin-bottom: 3.5px;">
          Analytical Scaffold &bull; Pre-War Diversity &amp; Ideological Break (Check With Notes pp. 2–3)
        </div>
        <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 5px; margin-bottom: 4px;">
          ${comms
            .map(
              (c) => `
            <div style="border: 1px solid #000000; padding: 3px 5.5px;">
              <div style="font-size: 8.2pt; font-weight: 900;">${esc(c.region)}</div>
              <div style="font-size: 8.0pt; line-height: 1.24; margin-top: 1px;">${esc(c.detail)}</div>
            </div>`,
            )
            .join('')}
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 5px;">
          <div style="border: 1px solid #000000; border-left: 3px solid #000000; padding: 3px 5.5px; background: #f8fafc;">
            <div style="font-size: 8.2pt; font-weight: 900;">${esc(ic.leftTitle || '')}</div>
            <div style="font-size: 8.0pt; line-height: 1.24;">${esc(ic.leftText || '')}</div>
          </div>
          <div style="border: 1px solid #000000; border-left: 3px solid #000000; padding: 3px 5.5px; background: #f8fafc;">
            <div style="font-size: 8.2pt; font-weight: 900;">${esc(ic.rightTitle || '')}</div>
            <div style="font-size: 8.0pt; line-height: 1.24;">${esc(ic.rightText || '')}</div>
          </div>
        </div>
      </div>`;
  }

  if (r.scaffoldType === 'escalation_ledger') {
    return `
      <div style="border: 1.2px solid #000000; padding: 4px 6px; background: #ffffff;">
        ${
          sd.checkpointBanner
            ? `<div style="background: #000000; color: #ffffff; font-size: 7.9pt; font-weight: 800; padding: 2.5px 6px; margin-bottom: 4px; line-height: 1.22;">${esc(sd.checkpointBanner)}</div>`
            : ''
        }
        <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 5px;">
          ${(sd.rows || [])
            .map(
              (rw) => `
            <div style="border: 1px solid #000000; padding: 3px 5.5px;">
              <div style="font-size: 8.2pt; font-weight: 900; border-bottom: 0.8px solid #000000; padding-bottom: 1.5px; margin-bottom: 2px;">${esc(rw.period)}</div>
              <div style="font-size: 8.0pt; line-height: 1.24;">${esc(rw.impact)}</div>
            </div>`,
            )
            .join('')}
        </div>
      </div>`;
  }

  if (r.scaffoldType === 'amidah_matrix') {
    return `
      <div style="border: 1.2px solid #000000; padding: 3.5px 6px; background: #ffffff;">
        <div style="font-size: 7.8pt; font-weight: 900; text-transform: uppercase; border-bottom: 1px solid #000000; padding-bottom: 1.5px; margin-bottom: 3px;">
          Paired-Perspective Evidence Matrix &bull; Coercion vs. Spiritual Resistance (Amidah)
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px;">
          <div style="border: 1px dashed #000000; padding: 3px 6px;">
            <div style="font-size: 8.0pt; font-weight: 900; margin-bottom: 1.5px;">${esc(sd.leftTitle || '')}</div>
            <ul style="margin: 0; padding-left: 13px; font-size: 7.8pt; line-height: 1.24;">
              ${(sd.leftPoints || []).map((p) => `<li>${esc(p)}</li>`).join('')}
            </ul>
          </div>
          <div style="border: 1px solid #000000; border-left: 3px solid #000000; padding: 3px 6px; background: #f8fafc;">
            <div style="font-size: 8.0pt; font-weight: 900; margin-bottom: 1.5px;">${esc(sd.rightTitle || '')}</div>
            <ul style="margin: 0; padding-left: 13px; font-size: 7.8pt; line-height: 1.24;">
              ${(sd.rightPoints || []).map((p) => `<li>${esc(p)}</li>`).join('')}
            </ul>
          </div>
        </div>
      </div>`;
  }

  if (r.scaffoldType === 'decision_point_frame') {
    return `
      <div style="border: 1.3px solid #000000; border-left: 3.5px solid #000000; padding: 4px 7px; background: #f8fafc;">
        <div style="font-size: 8.2pt; font-weight: 900; text-transform: uppercase; margin-bottom: 1.5px;">${esc(sd.boxTitle || '')}</div>
        <div style="font-size: 8.2pt; line-height: 1.28;">${esc(sd.boxText || '')}</div>
      </div>`;
  }

  if (r.scaffoldType === 'camp_typology_resistance') {
    return `
      <div style="border: 1.2px solid #000000; padding: 4px 6px; background: #ffffff;">
        <div style="font-size: 8.0pt; font-weight: 900; text-transform: uppercase; border-bottom: 1px solid #000000; padding-bottom: 2px; margin-bottom: 3px;">
          Camp Precision Typology &amp; Obstacles to Resistance
        </div>
        <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 5px; margin-bottom: 3.5px;">
          ${(sd.campTypes || [])
            .map(
              (ct) => `
            <div style="border: 1px solid #000000; padding: 3px 5.5px;">
              <div style="font-size: 8.1pt; font-weight: 900;">${esc(ct.name)}</div>
              <div style="font-size: 7.9pt; line-height: 1.24; margin-top: 1px;">${esc(ct.role)}</div>
            </div>`,
            )
            .join('')}
        </div>
        <div style="border-top: 1px dashed #000000; padding-top: 2.5px; font-size: 7.95pt; line-height: 1.24;">
          <strong>Structural Barriers Faced by Resisters:</strong> ${(sd.obstacles || []).map((o) => esc(o)).join(' &bull; ')}
        </div>
      </div>`;
  }

  if (r.scaffoldType === 'hilberg_continuum') {
    const poles = sd.poles || [];
    return `
      <div style="border: 1.2px solid #000000; padding: 4px 6px; background: #ffffff;">
        <div style="font-size: 8.0pt; font-weight: 900; text-transform: uppercase; border-bottom: 1px solid #000000; padding-bottom: 2px; margin-bottom: 3.5px;">
          Raul Hilberg’s Non-Numeric Behavioural Continuum Across Occupied Europe
        </div>
        <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px; margin-bottom: 3.5px;">
          ${poles
            .map(
              (p, i) => `
            <div style="border: 1px solid #000000; padding: 3px 5px; background: #f8fafc;">
              <div style="font-size: 7.9pt; font-weight: 900; line-height: 1.22;">${i + 1}. ${esc(p)}</div>
            </div>`,
            )
            .join('')}
        </div>
        ${
          sd.ushmmCaution
            ? `<div style="border-top: 1px dashed #000000; padding-top: 2.5px; font-size: 7.95pt; line-height: 1.24; font-style: italic;">${esc(sd.ushmmCaution)}</div>`
            : ''
        }
      </div>`;
  }

  if (r.scaffoldType === 'aftermath_three_strand') {
    return `
      <div style="border: 1.2px solid #000000; padding: 4px 6px; background: #ffffff;">
        <div style="font-size: 8.0pt; font-weight: 900; text-transform: uppercase; border-bottom: 1px solid #000000; padding-bottom: 2px; margin-bottom: 3.5px;">
          Three-Strand Post-War Synthesis Grid (1944–1948)
        </div>
        <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 5px;">
          ${(sd.strands || [])
            .map(
              (st) => `
            <div style="border: 1px solid #000000; padding: 3px 5.5px; background: #f8fafc;">
              <div style="font-size: 8.1pt; font-weight: 900;">${esc(st.title)}</div>
              <div style="font-size: 7.95pt; line-height: 1.24; margin-top: 1px;">${esc(st.detail)}</div>
            </div>`,
            )
            .join('')}
        </div>
      </div>`;
  }

  return '';
}

function renderSolemnWitnessPage(cfg) {
  const pageNum = cfg.basePage + 2;
  const r = cfg.recto || {};
  const extracts = Array.isArray(r.primaryExtracts) ? r.primaryExtracts : [];
  const euphs = Array.isArray(r.euphemismTable) ? r.euphemismTable : [];
  const isDense3Extract = extracts.length >= 3 && euphs.length > 0;
  const extractFontPt = isDense3Extract ? '8.75pt' : '9.5pt';
  const extractLh = isDense3Extract ? '1.30' : '1.38';

  const isMarkStep = (s) =>
    !String(s || '').trim().endsWith('?') && /(?:^|:\s*)(?:Underline|Circle|Note)\b/i.test(String(s || ''));
  let qNum = 0;
  const extractsHtml = extracts
    .map((ex) => {
      const isPerp = ex.kind === 'perpetrator';
      const isInterp = ex.kind === 'interpretation';
      const boxCss = isPerp
        ? 'border: 1.3px dashed #000000; padding: 4px 6.5px; background: #ffffff;'
        : isInterp
          ? 'border: 1.1px solid #000000; padding: 4px 6.5px; background: #ffffff;'
          : 'border: 1px solid #000000; border-left: 3px solid #000000; padding: 4px 6.5px; background: #ffffff;';
      const headCss = isPerp
        ? 'background: #ffffff; color: #000000; border-bottom: 1px dashed #000000;'
        : isInterp
          ? 'background: #f1f5f9; color: #000000; border-bottom: 1px solid #000000;'
          : 'background: #000000; color: #ffffff;';
      const glosses = Array.isArray(ex.glosses) ? ex.glosses : [];
      const anns = Array.isArray(ex.annotations) ? ex.annotations : [];
      const extractQs = [];
      const tasksHtml = anns
        .map((a) => {
          if (isMarkStep(a)) {
            return `
              <div style="font-size: 8.3pt; line-height: 1.26; margin-bottom: 3.5px; color: #000000;">
                <strong>Mark the text:</strong> ${esc(a)}
              </div>`;
          }
          qNum += 1;
          extractQs.push(qNum);
          return `
              <div style="font-size: 8.5pt; line-height: 1.28; margin-bottom: 3.5px; color: #000000;">
                <strong>Q${qNum}.</strong> ${esc(a)}
              </div>`;
        })
        .join('');
      const qLabel =
        extractQs.length === 1
          ? `Q${extractQs[0]}`
          : extractQs.length > 1
            ? `Q${extractQs[0]}–Q${extractQs[extractQs.length - 1]}`
            : 'questions';
      const hasMark = anns.some(isMarkStep);

      return `
      <div style="display: grid; grid-template-columns: 1fr 50mm; gap: 5px; align-items: stretch;">
        <div style="${boxCss}">
          <div style="display: flex; justify-content: space-between; align-items: center; padding: 1.5px 5px; margin-bottom: 3px; ${headCss}">
            <span style="font-size: 7.5pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.25px;">${esc(ex.badge || ex.label || 'Primary Record')}</span>
          </div>
          <div style="font-size: 8.1pt; font-weight: 800; color: #000000; margin-bottom: 2px;">${esc(ex.attribution || '')}</div>
          <div style="font-family: 'Inter', sans-serif; font-size: ${extractFontPt}; line-height: ${extractLh}; color: #000000;">
            ${esc(ex.text || '')}
          </div>
          ${
            glosses.length
              ? `<div style="margin-top: 2.5px; padding-top: 2px; border-top: 0.7px dotted #000000; font-size: 7.6pt; line-height: 1.24; color: #000000;">${glosses.map((g) => esc(g)).join(' ')}</div>`
              : ''
          }
        </div>
        <div style="border: 1px solid #000000; padding: 4px 5.5px; background: #f8fafc; display: flex; flex-direction: column; justify-content: flex-start; gap: 3px;">
          <div>
            <div style="font-size: 7.6pt; font-weight: 900; text-transform: uppercase; border-bottom: 1px solid #000000; padding-bottom: 1.5px; margin-bottom: 3px;">
              Close-Reading Tasks
            </div>
            ${tasksHtml}
          </div>
          <div style="margin-top: 2px; border-top: 0.8px dashed #000000; padding-top: 2px; font-size: 7.3pt; font-weight: 700; color: #000000;">
            ${hasMark ? 'Mark extract &bull; ' : ''}Answer ${qLabel} below &darr;
          </div>
        </div>
      </div>`;
    })
    .join('');

  const euphHtml = euphs.length
    ? `
      <div style="border: 1.1px solid #000000; background: #ffffff;">
        <div style="background: #000000; color: #ffffff; font-size: 7.5pt; font-weight: 900; text-transform: uppercase; padding: 2px 6px;">
          Decoding Perpetrator Language &bull; Bureaucratic Euphemism vs. Historical Reality
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1.35fr;">
          ${euphs
            .map(
              (row, i) => `
            <div style="padding: 2.5px 6px; font-size: ${isDense3Extract ? '7.8pt' : '8.2pt'}; line-height: 1.22; border-right: 0.9px solid #000000; ${i > 0 ? 'border-top: 0.8px solid #000000;' : ''}"><strong>Writes:</strong> ${esc(row.term)}</div>
            <div style="padding: 2.5px 6px; font-size: ${isDense3Extract ? '7.8pt' : '8.2pt'}; line-height: 1.22; ${i > 0 ? 'border-top: 0.8px solid #000000;' : ''}"><strong>Reality:</strong> ${esc(row.reality)}</div>`,
            )
            .join('')}
        </div>
      </div>`
    : '';

  return `
  <!-- PAGE ${pageNum}: ENQUIRY ${cfg.lessonNum} PRIMARY WITNESS & SCREEN-FREE TESTIMONY (VERSO) -->
  <div class="page page-container verso-page" id="page-${pageNum}">
    <div class="page-body-full" style="justify-content: space-between;">
      <div style="display: flex; flex-direction: column; gap: 4.5px; flex: 1; min-height: 0;">
        <div class="wb-header-bar" style="margin-bottom: 1px;">
          <div style="flex: 1; min-width: 0;">
            <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 1.5px; flex-wrap: wrap;">
              <span class="kc-badge">Enquiry ${String(cfg.lessonNum).padStart(2, '0')} &bull; Primary Witness</span>
              <span class="wb-kicker">${esc(cfg.phaseLabel)}</span>
            </div>
            <h1 class="wb-h1" style="font-size: 12.2pt;">${esc(r.title || cfg.title)}</h1>
            <div class="wb-eq" style="font-size: 8.4pt;">${esc(cfg.enquiryQuestion)}</div>
          </div>
          <div class="wb-pill-box" style="font-size: 7.0pt; white-space: normal; max-width: 56mm; text-align: right; line-height: 1.2;">
            ${esc(r.centrefoldRef || 'Six Lives • pp. 18–19')}
          </div>
        </div>

        <div style="border: 1px solid #000000; background: #f8fafc; padding: 3px 6.5px; font-size: 8.0pt; line-height: 1.24;">
          <strong>Bridge From Cornell Notes (pp. ${cfg.basePage}–${cfg.basePage + 1}):</strong> ${esc(r.cornellBridge || '')}
        </div>

        ${extractsHtml}
        ${euphHtml}
        ${renderSolemnScaffoldHtml(r)}

        <div style="border: 1.1px solid #000000; background: #ffffff; padding: 3.5px 7px 4px 7px; display: flex; flex-direction: column; flex: 1; min-height: 16mm;">
          <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #000000; padding-bottom: 1.5px; margin-bottom: 2px; flex-shrink: 0;">
            <span style="font-size: 8.0pt; font-weight: 900; text-transform: uppercase;">Written Answers: Q1–Q${qNum}</span>
            <span style="font-size: 7.4pt; font-weight: 700;">Write full-sentence answers for Q1–Q${qNum} from the boxes above (supports p. ${pageNum + 1})</span>
          </div>
          ${renderRuledLines(2, false, true)}
        </div>
      </div>

      ${renderFooterStrip(pageNum, cfg.leftPageNote, TOTAL_PAGES)}
    </div>
  </div>`;
}

// ============================================================================
// PAGE P+3 (RECTO): NON-TARIFF EXTENDED DISCIPLINARY WRITING (SYNCED TO JSON)
// ============================================================================
function renderWritingRectoPage(cfg) {
  const pageNum = cfg.basePage + 3;
  const r = cfg.recto || {};
  const tasks = cfg.tasks || [];
  const isTwoTask = tasks.length >= 2;
  const langChips = Array.isArray(r.disciplinaryLanguage) ? r.disciplinaryLanguage : [];
  const checks = Array.isArray(r.masteryChecks) ? r.masteryChecks : [];

  const langBoxHtml = langChips.length
    ? `
      <div style="border: 1px solid #000000; padding: 3px 6px; background: #f8fafc; margin-top: 3px; flex-shrink: 0;">
        <div style="font-size: 7.0pt; font-weight: 900; text-transform: uppercase; margin-bottom: 2px;">
          Disciplinary Language Bank (Use Precise Historical Verbs &amp; Connectives)
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 3px;">
          ${langChips.map((c) => `<span class="wb-word-chip" style="background: #ffffff; font-size: 7.1pt;">${esc(c)}</span>`).join('')}
        </div>
      </div>`
    : '';

  const checksAndPauseHtml = `
    <div style="border-top: 1.2px solid #000000; padding-top: 3px; margin-top: 3px; flex-shrink: 0;">
      <div style="display: flex; flex-wrap: wrap; gap: 8px; font-size: 7.1pt; font-weight: 700; margin-bottom: 3px;">
        <span style="font-weight: 900; text-transform: uppercase;">Self-Check:</span>
        ${checks
          .map(
            (c) => `<span style="display: inline-flex; align-items: center; gap: 3px;"><span style="display: inline-block; width: 8px; height: 8px; border: 1.1px solid #000000;"></span>${esc(c)}</span>`,
          )
          .join('')}
      </div>
      <div style="display: flex; align-items: baseline; gap: 6px; font-size: 7.2pt; border-top: 0.7px dashed #000000; padding-top: 2.5px;">
        <strong style="white-space: nowrap; text-transform: uppercase;">Quiet Pause (Optional):</strong>
        <span style="font-style: italic; white-space: nowrap;">${esc(r.quietPausePrompt || 'One historical insight or question that remains with me:')}</span>
        <span style="flex: 1; border-bottom: 0.85px solid #000000; height: 4.5mm;"></span>
      </div>
    </div>`;

  if (isTwoTask) {
    const t0 = tasks[0];
    const t1 = tasks[1];
    const strip = (t1.scaffolding && t1.scaffolding.structure_strip) || [];

    return `
  <!-- PAGE ${pageNum}: ENQUIRY ${cfg.lessonNum} NON-TARIFF DISCIPLINARY WRITING (RECTO) -->
  <div class="page page-container recto-page" id="page-${pageNum}">
    <div class="page-body-full" style="justify-content: space-between;">
      <div style="display: flex; flex-direction: column; flex: 1; min-height: 0;">
        <div class="wb-header-bar" style="margin-bottom: 4px;">
          <div style="flex: 1; min-width: 0;">
            <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 1.5px;">
              <span class="kc-badge">Enquiry ${String(cfg.lessonNum).padStart(2, '0')} &bull; Written Synthesis</span>
              <span class="wb-kicker">Turn Witness &amp; Cornell Notes Into Disciplined Writing</span>
            </div>
            <h1 class="wb-h1" style="font-size: 12.2pt;">${esc(cfg.title)}</h1>
          </div>
          <span class="wb-pill-box">Facing p. ${pageNum - 1}</span>
        </div>

        <!-- Part 1: Short Historical Focus (Non-Tariff) -->
        <div style="margin-bottom: 5px; flex-shrink: 0;">
          <div style="font-size: 7.6pt; font-weight: 900; text-transform: uppercase; border-bottom: 1.2px solid #000000; padding-bottom: 1.5px; margin-bottom: 3px;">
            ${esc(t0.title || t0.tariff || 'Short Historical Focus • Two Key Features')}
          </div>
          <div class="recto-task-stem" style="border: 1.1px solid #000000; border-left: 3.5px solid #000000; padding: 3.5px 7px; font-family: 'Playfair Display', Georgia, serif; font-size: 10pt; font-weight: 900; line-height: 1.22; margin-bottom: 2px;">
            ${esc(t0.question || '')}
          </div>
          ${renderRuledLines(6, false)}
        </div>

        <!-- Part 2: Extended Disciplinary Explanation (Non-Tariff) -->
        <div style="display: flex; flex-direction: column; flex: 1; min-height: 0;">
          <div style="font-size: 7.6pt; font-weight: 900; text-transform: uppercase; border-bottom: 1.2px solid #000000; padding-bottom: 1.5px; margin-bottom: 3px; flex-shrink: 0;">
            ${esc(t1.title || t1.tariff || 'Extended Historical Explanation')}
          </div>
          <div class="recto-task-stem" style="border: 1.1px solid #000000; border-left: 3.5px solid #000000; padding: 3.5px 7px; font-family: 'Playfair Display', Georgia, serif; font-size: 10pt; font-weight: 900; line-height: 1.22; margin-bottom: 3px; flex-shrink: 0;">
            ${esc(t1.question || '')}
          </div>
          ${
            strip.length
              ? `<div style="display: grid; grid-template-columns: repeat(${strip.length}, 1fr); gap: 4px; margin-bottom: 3px; flex-shrink: 0;">
                   ${strip
                     .map(
                       (s) => `<div style="border: 1px solid #000000; padding: 2.5px 5px; background: #f8fafc;">
                         <div style="font-size: 7.0pt; font-weight: 900; text-transform: uppercase;">${esc(s.col)}</div>
                         <div style="font-size: 7.0pt; line-height: 1.18;">${esc(s.prompt)}</div>
                       </div>`,
                     )
                     .join('')}
                 </div>`
              : ''
          }
          ${renderRuledLines(12, true, true)}
          ${langBoxHtml}
        </div>
      </div>

      <div>
        ${checksAndPauseHtml}
        ${renderFooterStrip(pageNum, cfg.rightPageNote, TOTAL_PAGES)}
      </div>
    </div>
  </div>`;
  }

  // Single Extended Task (Enquiries 2, 3, 4, 6, 7)
  const t0 = tasks[0] || {};
  const strip = (t0.scaffolding && t0.scaffolding.structure_strip) || [];
  const stim = Array.isArray(t0.stimulus) ? t0.stimulus : [];
  const rowCount = strip.length >= 3 ? 17 : 18;

  return `
  <!-- PAGE ${pageNum}: ENQUIRY ${cfg.lessonNum} NON-TARIFF DISCIPLINARY WRITING (RECTO) -->
  <div class="page page-container recto-page" id="page-${pageNum}">
    <div class="page-body-full" style="justify-content: space-between;">
      <div style="display: flex; flex-direction: column; flex: 1; min-height: 0;">
        <div class="wb-header-bar" style="margin-bottom: 4px;">
          <div style="flex: 1; min-width: 0;">
            <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 1.5px;">
              <span class="kc-badge">Enquiry ${String(cfg.lessonNum).padStart(2, '0')} &bull; Extended Disciplinary Writing</span>
              <span class="wb-kicker">${esc(t0.title || t0.tariff || 'Analytical Response')}</span>
            </div>
            <h1 class="wb-h1" style="font-size: 12.2pt;">${esc(cfg.title)}</h1>
          </div>
          <span class="wb-pill-box">Evidence on p. ${pageNum - 1}</span>
        </div>

        <div class="recto-task-stem" style="border: 1.2px solid #000000; border-left: 3.5px solid #000000; padding: 4px 8px; font-family: 'Playfair Display', Georgia, serif; font-size: 10.1pt; font-weight: 900; line-height: 1.22; margin-bottom: 3.5px; flex-shrink: 0;">
          ${esc(t0.question || '')}
          ${
            stim.length
              ? `<div style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 700; margin-top: 3px; display: flex; flex-wrap: wrap; gap: 5px; align-items: center;">
                   <strong>Include:</strong>
                   ${stim.map((s) => `<span style="border: 1px solid #000000; padding: 1px 5px;">${esc(s)}</span>`).join('')}
                 </div>`
              : ''
          }
        </div>

        ${
          strip.length
            ? `<div style="display: grid; grid-template-columns: repeat(${strip.length}, 1fr); gap: 5px; margin-bottom: 3px; flex-shrink: 0;">
                 ${strip
                   .map(
                     (s) => `<div style="border: 1px solid #000000; padding: 3px 5.5px; background: #f8fafc;">
                       <div style="font-size: 7.1pt; font-weight: 900; text-transform: uppercase;">${esc(s.col)}</div>
                       <div style="font-size: 7.05pt; line-height: 1.2; margin-top: 1px;">${esc(s.prompt)}</div>
                     </div>`,
                   )
                   .join('')}
               </div>`
            : ''
        }

        ${renderRuledLines(rowCount, true, true)}
        ${langBoxHtml}
      </div>

      <div>
        ${checksAndPauseHtml}
        ${renderFooterStrip(pageNum, cfg.rightPageNote, TOTAL_PAGES)}
      </div>
    </div>
  </div>`;
}

// ============================================================================
// PAGES 18–19 (SHEET 9 CENTREFOLD): PRESERVED "SIX LIVES" SPREAD
// Protected verbatim content; non-content flex spacing polished to eliminate voids.
// ============================================================================
function renderCentrefold(pLeftNum = 18, pRightNum = 19, totalPages = TOTAL_PAGES) {
  const caseCard = ({ headerLeft, badge, body, quote, quoteAttr, sig, analysisQ, refLabel }) => `
        <div style="border: 1.2px solid #000000; border-radius: 3px; padding: 4px 6.5px; background: #ffffff; display: flex; flex-direction: column; justify-content: flex-start; gap: 3px; flex: 1;">
          <div>
            <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #000000; padding-bottom: 1.5px; margin-bottom: 2px;">
              <span style="font-family: 'Inter', sans-serif; font-size: 9.4pt; font-weight: 900; color: #000000; text-transform: uppercase;">
                ${headerLeft}
              </span>
              <span style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; background: #000000; color: #ffffff; padding: 1.2px 5.5px; border-radius: 2px; text-transform: uppercase;">
                ${badge}
              </span>
            </div>
            <p style="font-family: 'Georgia', serif; font-size: 9.15pt; line-height: 1.28; color: #000000; margin: 0 0 2.5px 0;">
              ${body}
            </p>
            <div style="border-left: 2.5px solid #000000; padding-left: 6px; margin: 2px 0; background: #fbfbfb;">
              <div style="font-family: 'Georgia', serif; font-size: 8.75pt; font-style: italic; color: #000000; line-height: 1.24;">
                ${quote}
              </div>
              <div style="font-family: 'Inter', sans-serif; font-size: 7.75pt; font-weight: 800; color: #000000;">
                ${quoteAttr}
              </div>
            </div>
            <div style="font-family: 'Inter', sans-serif; font-size: 8.55pt; color: #000000; line-height: 1.22; margin-top: 1.5px;">
              <strong>Historical Significance:</strong> ${sig}
            </div>
          </div>
          <div style="border-top: 1px dashed #000000; padding-top: 2px; margin-top: auto;">
            <div style="font-family: 'Inter', sans-serif; font-size: 8.65pt; font-weight: 800; color: #000000; margin-bottom: 1.5px; display: flex; justify-content: space-between; gap: 6px;">
              <span><strong>PUPIL ANALYSIS:</strong> ${analysisQ}</span>
              <span style="font-size: 7.6pt; font-weight: 800; text-transform: uppercase; color: #000000; white-space: nowrap;">${refLabel}</span>
            </div>
            <div style="display: flex; flex-direction: column;">
              <div style="height: 8.5mm; border-bottom: 0.85px solid #000000; box-sizing: border-box;"></div>
              <div style="height: 8.5mm; border-bottom: 0.85px solid #000000; box-sizing: border-box;"></div>
              <div style="height: 8.5mm; border-bottom: 0.85px solid #000000; box-sizing: border-box;"></div>
            </div>
          </div>
        </div>`;

  const leftHtml = `
  <!-- PAGE ${pLeftNum}: CENTREFOLD PART I • SIX LIVES MICRO-HISTORIES -->
  <div class="page page-container verso-page" id="page-${pLeftNum}">
    <div class="page-body-full" style="justify-content: space-between;">
      <div style="border-bottom: 2px solid #000000; padding-bottom: 2px; margin-bottom: 3px; display: flex; justify-content: space-between; align-items: flex-start; gap: 6px; flex-shrink: 0;">
        <div style="flex: 1; min-width: 0;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
            <span style="font-family: 'Inter', sans-serif; font-size: 8.2pt; font-weight: 900; letter-spacing: 0.5px; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1.5px 7px; border-radius: 2px;">
              CENTREFOLD SPREAD &bull; PART I
            </span>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 800; text-transform: uppercase; color: #000000;">
              SIX LIVES: MICRO-HISTORIES OF THE HOLOCAUST (1933–1945)
            </span>
          </div>
          <h2 style="font-family: 'Playfair Display', serif; font-size: 11.4pt; color: #000000; margin: 1px 0 2px 0; font-weight: 900; line-height: 1.15;">
            Diversity, Persecution &amp; The Enclosed Ghettos
          </h2>
          <div style="border: 1.2px solid #000000; border-radius: 2.5px; background: #ffffff; padding: 2px 6px; font-family: 'Inter', sans-serif; font-size: 7.4pt; color: #000000; line-height: 1.2;">
            <strong style="text-transform: uppercase;">Disciplinary Anchor:</strong> Six million is not a statistic; it was six million individual human lives. Scan the QR code to explore the interactive Unit Mind-Map alongside these six lives.
          </div>
        </div>
        ${renderVersoLessonQr({ hubUrl: 'https://historyrevisionhub.co.uk/?view=mindmap&unit=the_shoah', label: 'Mind-Map', sizeMm: 13.5 })}
      </div>

      <div style="flex: 1; display: flex; flex-direction: column; justify-content: space-between; min-height: 0; gap: 4px; margin-bottom: 2px;">
        ${caseCard({
          headerLeft: 'Case Study 1: Richard Stern &bull; Cologne, Germany',
          badge: 'German-Jewish Veteran',
          body: 'A decorated German-Jewish soldier awarded the Iron Cross in the First World War, Richard ran a business in Cologne. On 1 April 1933, when SA stormtroopers launched the nationwide anti-Jewish boycott outside his shop, Richard pinned his Iron Cross to his chest and stood defiantly beside the stormtrooper, handing out leaflets protesting the regime\'s betrayal. He escaped to America in 1939 and enlisted in the US Army at age 43 to fight Hitler.',
          quote: '&ldquo;I do not fight for revenge. I fight for the honour of those who believed in a free Germany and were betrayed by criminals.&rdquo;',
          quoteAttr: '&mdash; Richard Stern, letter from Camp Ritchie training depot (1942)',
          sig: 'Proves German Jews were deeply integrated, patriotic citizens who actively protested Nazi injustice from the earliest days of the regime.',
          analysisQ: 'Why was Richard Stern wearing his Iron Cross an act of profound political defiance?',
          refLabel: 'Ref: Enquiry 1 &bull; 2',
        })}
        ${caseCard({
          headerLeft: 'Case Study 2: Heinz Salvator Kounio &bull; Thessaloniki, Greece',
          badge: 'Sephardic Greek Jewry',
          body: 'Born in 1927 in Thessaloniki, Greece—the historic heart of Sephardic Jewry where over 50,000 people spoke Ladino (Judeo-Spanish). In March 1943, Nazi forces enclosed the community in the Baron Hirsch ghetto before deporting 45,000 people in 19 transports to Auschwitz-Birkenau. Over 96% were murdered. 15-year-old Heinz survived on the selection ramp because he spoke fluent German and was ordered to interpret for arriving Greek transports.',
          quote: '&ldquo;In one hour, five people became two. My mother and sister disappeared into the smoke. I had to interpret orders for the SS.&rdquo;',
          quoteAttr: '&mdash; Heinz Salvator Kounio, A Liter of Soup and 60 Grams of Bread',
          sig: 'Demonstrates that the Holocaust was not confined to Eastern Europe; it destroyed ancient Mediterranean Sephardic communities thousands of miles away.',
          analysisQ: 'How does Heinz Kounio\'s experience prove the continent-wide reach of Nazi extermination?',
          refLabel: 'Ref: Enquiry 1 &bull; 5',
        })}
        ${caseCard({
          headerLeft: 'Case Study 3: Dawid Sierakowiak &bull; Łódź Ghetto, Poland',
          badge: 'Ghetto Youth &amp; Diarist',
          body: 'A 15-year-old high school student in Łódź, Poland, Dawid kept five detailed notebooks after 160,000 Jews were trapped behind barbed wire in 1940. He recorded the daily agony of starvation rations, slave labour in ghetto workshops, and the horrific September 1942 Gehsperre roundup when the SS deported 15,000 children and elderly people—including his mother—to Chełmno gas vans. Dawid died of starvation and tuberculosis in August 1943 at age 19.',
          quote: '&ldquo;Hunger, only hunger. My poor mother was taken away before my eyes. In the ghetto, tears do not flow; they freeze in your heart.&rdquo;',
          quoteAttr: '&mdash; Dawid Sierakowiak, Łódź Ghetto Diary (September 1942)',
          sig: 'Provides an authentic contemporary record of how enclosed ghettos were engineered as deliberate instruments of physical exhaustion and slow starvation.',
          analysisQ: 'How do Dawid\'s diary entries reveal the physical and emotional cruelty of the ghetto system?',
          refLabel: 'Ref: Enquiry 3',
        })}
      </div>

      ${renderFooterStrip(pLeftNum, 'Six Lives • Part I: Pre-War Integration, Sephardic Heritage & Ghettoisation.', totalPages)}
    </div>
  </div>`;

  const rightHtml = `
  <!-- PAGE ${pRightNum}: CENTREFOLD PART II • RESISTANCE, WITNESS & RENEWAL -->
  <div class="page page-container recto-page" id="page-${pRightNum}">
    <div class="page-body-full" style="justify-content: space-between;">
      <div style="border-bottom: 2px solid #000000; padding-bottom: 2px; margin-bottom: 3px; display: flex; justify-content: space-between; align-items: flex-start; gap: 6px; flex-shrink: 0;">
        <div style="flex: 1; min-width: 0;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
            <span style="font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 800; text-transform: uppercase; color: #000000;">
              SIX LIVES: MICRO-HISTORIES OF THE HOLOCAUST (1933–1945)
            </span>
            <span style="font-family: 'Inter', sans-serif; font-size: 8.2pt; font-weight: 900; letter-spacing: 0.5px; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1.5px 7px; border-radius: 2px;">
              CENTREFOLD SPREAD &bull; PART II
            </span>
          </div>
          <h2 style="font-family: 'Playfair Display', serif; font-size: 11.4pt; color: #000000; margin: 1px 0 2px 0; font-weight: 900; line-height: 1.15;">
            Resistance, Moral Witness &amp; Rebuilding Life
          </h2>
          <div style="border: 1.2px solid #000000; border-radius: 2.5px; background: #ffffff; padding: 2px 6px; font-family: 'Inter', sans-serif; font-size: 7.4pt; color: #000000; line-height: 1.2;">
            <strong style="text-transform: uppercase;">Disciplinary Anchor:</strong> Across ghettos, camps, and post-war Europe, individuals asserted agency through revolt, witness, and rebuilding life. Scan the QR code for the Living Timeline.
          </div>
        </div>
        ${renderVersoLessonQr({ hubUrl: 'https://historyrevisionhub.co.uk/?view=timeline&unit=the_shoah', label: 'Timeline', sizeMm: 13.5 })}
      </div>

      <div style="flex: 1; display: flex; flex-direction: column; justify-content: space-between; min-height: 0; gap: 4px; margin-bottom: 2px;">
        ${caseCard({
          headerLeft: 'Case Study 4: Roza Robota &bull; Ciechanów / Auschwitz-Birkenau',
          badge: 'Camp Armed Resistance',
          body: 'Born in Ciechanów, Poland, 21-year-old Roza joined the underground youth movement before deportation to Auschwitz-Birkenau in 1942. Working under armed SS guard in the Weichsel-Union munitions factory, Roza and a clandestine network of young Jewish women smuggled gunpowder in matchboxes to the Sonderkommando prisoners. This explosive enabled them to blow up Crematorium IV on 7 October 1944. Tortured brutally by the Gestapo, Roza never betrayed her comrades.',
          quote: '&ldquo;Her final whispered message from the torture bunker was \'Hazak V\'Amatz\'—Be strong and of good courage.&rdquo;',
          quoteAttr: '&mdash; Noah Zabludowicz, Auschwitz underground resistance record (January 1945)',
          sig: 'Shatters the misconception of Jewish passivity, proving that prisoners organized clandestine armed sabotage inside the deadliest extermination camp on earth.',
          analysisQ: 'Why was Roza Robota\'s smuggling network inside Auschwitz an act of extraordinary courage?',
          refLabel: 'Ref: Enquiry 5',
        })}
        ${caseCard({
          headerLeft: 'Case Study 5: Etty Hillesum &bull; Amsterdam / Westerbork',
          badge: 'Spiritual Witness',
          body: 'A 27-year-old Dutch Jewish writer and intellectual in occupied Amsterdam, Etty volunteered at Westerbork transit camp to support families facing cattle-truck deportation to the East. Her diaries document the weekly terror of deportation lists while maintaining an unshakeable belief in human decency. On 7 September 1943, Etty and her family were deported to Auschwitz; she threw a postcard from the train window reading: \'We left the camp singing.\' She was murdered on 30 November 1943.',
          quote: '&ldquo;I want to be the thinking heart of the barracks. If nothing else is saved from this time, let it be that we did not lose our humanity.&rdquo;',
          quoteAttr: '&mdash; Etty Hillesum, Westerbork Letters (August 1943)',
          sig: 'Exemplifies spiritual and intellectual resistance—asserting human dignity, compassion, and moral witness against the dehumanising machinery of genocide.',
          analysisQ: 'How did Etty Hillesum use writing and compassion to resist Nazi attempts to dehumanise victims?',
          refLabel: 'Ref: Enquiry 3 &bull; 5',
        })}
        ${caseCard({
          headerLeft: 'Case Study 6: Arek Hersh MBE &bull; Poland &amp; The Windermere Children',
          badge: 'Child Survivor &amp; Renewal',
          body: 'Born in Sieradz, Poland in 1928, Arek was 11 when war broke out. He survived the Łódź Ghetto, slave labour camps, Auschwitz-Birkenau (surviving selection by pretending to be an adult tailor), and the freezing death march to Theresienstadt. Liberated by the Red Army in May 1945 weighing just four stone, Arek was one of 300 child survivors flown to the British Lake District (The Windermere Children) to heal and rebuild life. He settled in Leeds, dedicating his life to education.',
          quote: '&ldquo;When we landed in England and saw the mountains of Windermere, we felt we had entered paradise. We learned to laugh again, to trust human beings.&rdquo;',
          quoteAttr: '&mdash; Arek Hersh MBE, A Detail of History (Windermere survivor testimony)',
          sig: 'Connects Holocaust survival directly to Britain’s post-war humanitarian response, child trauma rehabilitation, and lifelong educational testimony.',
          analysisQ: 'What challenges did child survivors face after liberation when attempting to rebuild their lives?',
          refLabel: 'Ref: Enquiry 7',
        })}
      </div>

      ${renderFooterStrip(pRightNum, 'Six Lives • Part II: Camp Revolt, Moral Witness & The Windermere Children.', totalPages)}
    </div>
  </div>`;

  return leftHtml + '\n' + rightHtml;
}

// ============================================================================
// PAGES 32–33: 1933 GIS MAP, FOUR-PHASE SPINE, SYNOPTIC REFLECTION & GLOSSARY
// ============================================================================
function renderOrientationAndGlossarySpread() {
  const mapSvgRaw = fs.readFileSync(
    path.join(ROOT_DIR, 'public/images/the_shoah/maps/shoah_map_l1_prewar_jewish_life_europe_1933.svg'),
    'utf8',
  );
  const mapB64 = `data:image/svg+xml;base64,${Buffer.from(mapSvgRaw, 'utf8').toString('base64')}`;

  const phases = [
    { badge: 'Phase 1 • Pre-1939', title: '9.5 Million Diverse Lives', detail: 'Over 60% lived in Eastern Europe (Poland ~3.3M); German Jews numbered 525,000 (<1% of Germany).' },
    { badge: 'Phase 2 • 1933–1939', title: 'Legal Exclusion (Not Yet Mass Murder)', detail: 'Boycotts, Nuremberg Laws (1935), “social death” & Kristallnacht aimed to ruin and expel Jews against shut borders.' },
    { badge: 'Phase 3 • 1939–1941', title: 'War & Enclosed Ghettos in Poland', detail: 'Invasion of Poland brought 2M+ Jews under Nazi rule; sealed ghettos (Warsaw, Łódź) brought starvation & Amidah.' },
    { badge: 'Phase 4 • 1941–1945', title: 'Systematic Mass Murder & Revolt', detail: 'Barbarossa (June 1941) launched the Holocaust by Bullets, then Wannsee & 6 extermination camps—met by uprisings.' },
    { badge: 'Aftermath • 1945–1948', title: 'Liberation, Displacement & Law', detail: 'Allied liberation left 250,000+ in DP camps; Nuremberg & Raphael Lemkin’s UN Genocide Convention shaped memory.' },
  ];

  const glossaryTerms = [
    ['Shoah', 'Hebrew term (“catastrophe”) for the Nazi genocide of 6 million European Jews.'],
    ['Antisemitism', 'Hatred of Jews; from 1879 framed falsely as an unchangeable biological “race”.'],
    ['Social Death', 'Cumulative decrees isolating Jews from neighbours before open mass violence.'],
    ['Ghetto & Judenrat', 'Walled urban prison zones; forced Jewish Councils compelled to obey SS orders.'],
    ['Amidah', 'Jewish spiritual steadfastness: secret schools, diaries, Oyneg Shabes, mutual aid.'],
    ['Einsatzgruppen', 'Mobile SS killing squads backed by Order Police & local helpers (1941–42).'],
    ['Operation Reinhard', 'Pure death camps (Bełżec, Sobibór, Treblinka) built solely for immediate gassing.'],
    ['Choiceless Choices', 'Langer’s term for impossible dilemmas under terror with no safe outcome.'],
    ['Righteous Among Nations', 'Yad Vashem honour for non-Jews who risked death to rescue Jews without reward.'],
    ['Genocide', 'Word coined by Raphael Lemkin (1944) for deliberate destruction of a people.'],
  ];

  const p32 = `
  <!-- PAGE 32: FULL-PAGE ROTATED 90° LANDSCAPE PRE-WAR EUROPE MAP (1933) -->
  <div class="page page-container verso-page" id="page-32">
    <div class="page-body-full" style="justify-content: space-between;">
      <div style="display: flex; flex-direction: column; gap: 3px; flex: 1; min-height: 0;">
        <div class="wb-header-bar" style="margin-bottom: 0; padding-bottom: 2.5px;">
          <div style="flex: 1; min-width: 0;">
            <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 1px;">
              <span class="kc-badge">Page 32 &bull; Landscape Atlas</span>
              <span class="wb-kicker">Turn Booklet 90&deg; Clockwise to Study Map Alongside Page 33</span>
            </div>
            <h1 class="wb-h1" style="font-size: 12.2pt;">Pre-War European Jewish Life: 9.5 Million Lives &amp; Diversity (c. 1933)</h1>
          </div>
          ${renderVersoLessonQr({ hubUrl: 'https://historyrevisionhub.co.uk/?view=mindmap&unit=the_shoah', label: 'Mind-Map', sizeMm: 12.5 })}
        </div>

        <div style="flex: 1; min-height: 0; border: 1.3px solid #000000; background: #ffffff; display: flex; align-items: center; justify-content: center; overflow: hidden; padding: 2mm;">
          <img src="${mapB64}" alt="Pre-War European Jewish Population Distribution Map (1933)" style="transform: rotate(-90deg); width: 231mm; height: 181mm; max-width: none; object-fit: contain; display: block;">
        </div>

        <div style="border: 1px solid #000000; background: #f8fafc; padding: 2.5px 6px; font-size: 8.1pt; line-height: 1.24; flex-shrink: 0;">
          <strong>Geographic Check:</strong> Most pre-war European Jews lived in Poland (~3.3M) and the western USSR (~2.5M), NOT inside Germany (525,000, under 1% of Germany). Mass murder happened primarily in German-occupied Eastern Europe after 1939 and 1941.
        </div>
      </div>

      ${renderFooterStrip(32, 'Rotate booklet 90° clockwise to view map in full landscape scale • Answer checks on facing p. 33.', TOTAL_PAGES)}
    </div>
  </div>`;

  const p33 = `
  <!-- PAGE 33: FOUR-PHASE CHRONOLOGICAL SPINE & GEOGRAPHIC PRECISION CHECK (FACING MAP P. 32) -->
  <div class="page page-container recto-page" id="page-33">
    <div class="page-body-full" style="justify-content: space-between;">
      <div style="display: flex; flex-direction: column; gap: 6px; flex: 1; min-height: 0;">
        <div class="wb-header-bar" style="margin-bottom: 1px;">
          <div style="flex: 1; min-width: 0;">
            <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 1.5px;">
              <span class="kc-badge">Page 33 &bull; Chronological Spine</span>
              <span class="wb-kicker">Correcting Common Myths Across 1933–1948 &bull; Facing Map p. 32</span>
            </div>
            <h1 class="wb-h1" style="font-size: 12.6pt;">Where &amp; When Did the Shoah Happen?</h1>
          </div>
          <span class="wb-pill-box">Facing Map p. 32</span>
        </div>

        <div style="border: 1.3px solid #000000; background: #ffffff; flex-shrink: 0;">
          <div style="background: #000000; color: #ffffff; font-size: 8.2pt; font-weight: 900; text-transform: uppercase; padding: 3.5px 8px;">
            Four-Phase Chronological Spine (1933–1948) &bull; Tracing How Policy Radicalised
          </div>
          <div style="padding: 6px 8px; display: flex; flex-direction: column; gap: 5.5px;">
            ${phases
              .map(
                (ph) => `
              <div style="display: grid; grid-template-columns: 42mm 1fr; gap: 8px; border-bottom: 0.8px dotted #000000; padding-bottom: 4.5px; align-items: baseline;">
                <span style="font-size: 8.0pt; font-weight: 900; text-transform: uppercase; border: 1.1px solid #000000; padding: 1.5px 5px; text-align: center;">${esc(ph.badge)}</span>
                <div style="font-size: 8.8pt; line-height: 1.32;"><strong>${esc(ph.title)}:</strong> ${esc(ph.detail)}</div>
              </div>`,
              )
              .join('')}
          </div>
        </div>

        <div style="border: 1.2px solid #000000; background: #ffffff; padding: 5px 8px; display: flex; flex-direction: column; flex: 1; min-height: 45mm;">
          <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1.2px solid #000000; padding-bottom: 2px; margin-bottom: 4px; flex-shrink: 0;">
            <span style="font-size: 8.2pt; font-weight: 900; text-transform: uppercase;">Chronological &amp; Geographic Precision Check</span>
            <span style="font-size: 7.6pt; font-weight: 700;">Use Map p. 32 &amp; Spine Above</span>
          </div>
          <div style="font-size: 8.6pt; line-height: 1.34; margin-bottom: 4px; flex-shrink: 0;">
            <div style="margin-bottom: 3px;"><strong>Check 1 (Geography):</strong> Why can historians not tell the history of the Shoah using only events inside Germany?</div>
            <div><strong>Check 2 (Chronology):</strong> What changed decisively between 1933–1939 legal exclusion and June 1941–1945 systematic mass murder?</div>
          </div>
          ${renderRuledLines(10, false, true)}
        </div>
      </div>

      ${renderFooterStrip(33, 'The Shoah did not begin with gas chambers in 1933; it escalated step by step through human choices.', TOTAL_PAGES)}
    </div>
  </div>`;

  const p34 = `
  <!-- PAGE 34: SYNOPTIC "SAFELY OUT" REFLECTION, PRECISION GLOSSARY & PASTORAL CARE -->
  <div class="page page-container verso-page" id="page-34">
    <div class="page-body-full" style="justify-content: space-between;">
      <div style="display: flex; flex-direction: column; gap: 5.5px; flex: 1; min-height: 0;">
        <div class="wb-header-bar" style="margin-bottom: 1px;">
          <div style="flex: 1; min-width: 0;">
            <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 1.5px;">
              <span class="kc-badge">Closing Reflection &amp; Glossary</span>
              <span class="wb-kicker">Precision Language &amp; Pastoral Care</span>
            </div>
            <h1 class="wb-h1" style="font-size: 12.6pt;">What Has Shifted in My Historical Understanding?</h1>
          </div>
          <span class="wb-pill-box">1933–1948</span>
        </div>

        <div style="border: 1.2px solid #000000; padding: 4.5px 7px; background: #ffffff; display: flex; flex-direction: column; flex: 1; min-height: 45mm;">
          <div style="font-size: 8.6pt; font-weight: 900; line-height: 1.28; margin-bottom: 3px; flex-shrink: 0;">
            Synoptic Prompt: Connect one person from the Six Lives centrefold (pp. 18–19) to Primo Levi’s warning (“It happened, therefore it can happen again”). What misconception did this unit overturn for you?
          </div>
          ${renderRuledLines(10, false, true)}
        </div>

        <div style="border: 1.3px solid #000000; background: #ffffff; flex-shrink: 0;">
          <div style="background: #000000; color: #ffffff; font-size: 8.0pt; font-weight: 900; text-transform: uppercase; padding: 3px 7px;">
            Consolidated Precision Glossary &bull; Ten Core Concepts
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0;">
            ${glossaryTerms
              .map(
                ([term, def], idx) => `
              <div style="padding: 4.5px 6.5px; border-bottom: 0.8px solid #000000; ${idx % 2 === 0 ? 'border-right: 0.8px solid #000000;' : ''} font-size: 8.4pt; line-height: 1.28;">
                <strong>${esc(term)}:</strong> ${esc(def)}
              </div>`,
              )
              .join('')}
          </div>
        </div>

        <div style="border: 1.2px solid #000000; border-left: 3.5px solid #000000; padding: 5px 7.5px; background: #f8fafc; flex-shrink: 0;">
          <div style="font-size: 8.1pt; font-weight: 900; text-transform: uppercase; margin-bottom: 2px;">
            Pastoral Care, Further Reading &amp; Support
          </div>
          <div style="font-size: 8.2pt; line-height: 1.3; margin-bottom: 3.5px;">
            Studying the Shoah can raise difficult emotions or questions. Diverse personal reactions are normal, and you are always welcome to pause and speak quietly with your teacher or pastoral team.
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; font-size: 8.0pt; font-weight: 700;">
            <div>Head of Year / Teacher: <span style="display: inline-block; width: 34mm; border-bottom: 0.9px solid #000000;"></span></div>
            <div>School Pastoral / Safeguarding Lead: <span style="display: inline-block; width: 25mm; border-bottom: 0.9px solid #000000;"></span></div>
          </div>
          <div style="font-size: 7.9pt; margin-top: 3px; color: #1e293b;">
            <strong>Further Age-Appropriate Reading:</strong> Martin Gilbert, <em>The Boys</em> (Windermere Children) &bull; Anne Frank, <em>The Diary of a Young Girl</em> &bull; HET &amp; Yad Vashem Student Archives.
          </div>
        </div>
      </div>

      ${renderFooterStrip(34, 'Honest historical knowledge honours the memory of six million individual lives.', TOTAL_PAGES)}
    </div>
  </div>`;

  return p32 + '\n' + p33 + '\n' + p34;
}

// ============================================================================
// PAGE 35: BRITISH EXERCISE-BOOK SYNTHESIS & REFLECTION CANVAS
// ============================================================================
function renderExerciseBookSpread() {
  return `
  <!-- PAGE 35: BRITISH EXERCISE-BOOK SYNTHESIS CANVAS -->
  <div class="page page-container recto-page" id="page-35">
    <div class="page-body-full" style="justify-content: space-between;">
      <div style="display: flex; flex-direction: column; flex: 1; min-height: 0;">
        <div class="wb-header-bar" style="margin-bottom: 3px;">
          <div>
            <span class="kc-badge">Page 35 &bull; Extended Notes</span>
            <h1 class="wb-h1" style="font-size: 12.4pt; margin-top: 2px;">Unit Synthesis &amp; Extended Reflection Canvas</h1>
          </div>
          <span class="wb-pill-box">26mm Cue Margin &bull; 8.5mm Lines</span>
        </div>
        ${renderRuledLines(28, true, true)}
      </div>
      ${renderFooterStrip(35, 'The History Revision Hub • Key Stage 3 Pupil Enquiry Workbook.', TOTAL_PAGES)}
    </div>
  </div>`;
}

// ============================================================================
// PAGE 36: SOLEMN COMMERCIAL OUTSIDE BACK COVER (ALL 7 TESTIMONY QRs)
// ============================================================================
function renderBackCover(configs) {
  const shortTestimonies = [
    'YIVO Youth Autobiographies',
    'Victor Klemperer Diary',
    'Oyneg Shabes Archive',
    'Hermann Graebe Affidavit',
    'Mordechai Anielewicz Letter',
    'White Rose & Danish Rescue',
    'Dimbleby & Primo Levi',
  ];
  const enquiries = configs.map((cfg, idx) => ({
    lessonIndex: idx,
    lessonNum: cfg.lessonNum,
    spreadLabel: `pp. ${cfg.basePage}–${cfg.basePage + 3}`,
    title: cfg.title,
    enquiry: cfg.enquiryQuestion,
    storyTitle: shortTestimonies[idx] || undefined,
  }));

  return renderKs3EditorialBackCover({
    unitId: UNIT_ID,
    pageNum: 36,
    totalPages: TOTAL_PAGES,
    yearLabel: 'YEAR 9 DEPTH STUDY',
    unitTitle: 'The Shoah (1933–1948)',
    keyStageSub: 'The History Revision Hub &bull; Key Stage 3',
    enquiries,
    kickerOverride: 'YEAR 9 DEPTH STUDY &bull; ENQUIRY PROGRESS &amp; VOLUNTARY FAMILY LISTENING',
    sectionTitle: 'ENQUIRY PROGRESS &amp; HOME TESTIMONY READINGS',
    sectionHint: 'Voluntary listening (core texts printed inside) &bull; Tick band',
    storyPrefix: 'Testimony:',
    qrLabel: 'AUDIO',
    quizScoreSuffix: '',
    solemnAdvisoryBanner:
      '<strong>Optional Family Co-Listening (Never Graded Homework):</strong> All 7 Studio MP3 readings are free &amp; ad-free with full transcripts. <strong>Content Advisory:</strong> Track 4 (Hermann Graebe affidavit) and Track 7 (Richard Dimbleby, Belsen 1945) describe mass murder and starvation—adult co-listening is advised; please avoid playing near younger siblings.',
    pastoralFooterNote:
      '<strong>Pastoral Signposting:</strong> Pausing or stepping away from any reading is always supported. Contact your Head of Year or school pastoral team (p. 34) if needed.',
    wwwLines: 1,
    greenPenLines: 1,
    anchorDates: [
      { date: '15 Sept 1935', event: 'Nuremberg Laws revoke citizenship' },
      { date: '9–10 Nov 1938', event: 'Kristallnacht pogrom across Reich' },
      { date: 'Nov 1940', event: 'Warsaw Ghetto sealed behind brick walls' },
      { date: '22 June 1941', event: 'Operation Barbarossa & mass shootings' },
      { date: '20 Jan 1942', event: 'Wannsee Conference coordinates genocide' },
      { date: '19 Apr 1943 / 1945', event: 'Warsaw Uprising / Camp Liberation' },
    ],
    footerRight: 'Voluntary audio transcripts & pastoral care info inside (p. 34) • historyrevisionhub.co.uk',
  });
}

// ============================================================================
// MASTER COMPILER FUNCTION: 36-PAGE SOLEMN WITNESS WORKBOOK
// ============================================================================
async function compileTheShoahWorkbook() {
  console.log('Compiling 36-Page Solemn Witness Workbook for [the_shoah]...');

  let pagesHtml = '';
  pagesHtml += renderCoverPage(enquiryConfigs) + '\n';

  // Enquiries 1–4 (Pages 2–17)
  for (let i = 0; i < 4; i++) {
    pagesHtml += renderEnquiryCornellSpread(enquiryConfigs[i]) + '\n';
    pagesHtml += renderSolemnWitnessPage(enquiryConfigs[i]) + '\n';
    pagesHtml += renderWritingRectoPage(enquiryConfigs[i]) + '\n';
  }

  // Pages 18–19: Sheet 9 Physical Centrefold (Preserved Six Lives)
  pagesHtml += renderCentrefold(18, 19, TOTAL_PAGES) + '\n';

  // Enquiries 5–7 (Pages 20–31)
  for (let i = 4; i < 7; i++) {
    pagesHtml += renderEnquiryCornellSpread(enquiryConfigs[i]) + '\n';
    pagesHtml += renderSolemnWitnessPage(enquiryConfigs[i]) + '\n';
    pagesHtml += renderWritingRectoPage(enquiryConfigs[i]) + '\n';
  }

  // Pages 32–33: Pre-War Europe Map, Four-Phase Spine, Reflection & Glossary
  pagesHtml += renderOrientationAndGlossarySpread() + '\n';

  // Pages 34–35: Exercise Book Synthesis Notes
  pagesHtml += renderExerciseBookSpread() + '\n';

  // Page 36: Solemn Commercial Back Cover
  pagesHtml += renderBackCover(enquiryConfigs) + '\n';

  const fullHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>The Shoah (1933–1948) • Pupil Enquiry Workbook (36-Page Saddle-Stitch Edition)</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Lora:ital,wght@0,400;0,600;0,700;1,400;1,600&family=Playfair+Display:ital,wght@0,700;0,800;0,900;1,700&display=swap" rel="stylesheet">
  <style>
    @page { size: A4 portrait; margin: 0; }
    *, *::before, *::after { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    svg g { opacity: 1 !important; }
    html, body {
      margin: 0;
      padding: 0;
      background: #e2e8f0;
      color: #000000;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    }
    .page, .page-container {
      width: 210mm;
      height: 297mm;
      max-height: 297mm;
      overflow: hidden;
      margin: 0 auto;
      background: #ffffff;
      position: relative;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      page-break-after: always;
      break-after: page;
    }
    .verso-page { padding: 7mm 9mm 7mm 6mm; }
    .recto-page { padding: 7mm 6mm 7mm 9mm; }
    .page-body-full {
      width: 100%;
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .wb-header-bar {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 10px;
      border-bottom: 2px solid #000000;
      padding-bottom: 3.5px;
      margin-bottom: 4px;
      flex-shrink: 0;
    }
    .wb-kicker {
      font-size: 7.1pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.35px;
      color: #000000;
    }
    .wb-h1 {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 13pt;
      font-weight: 900;
      line-height: 1.1;
      margin: 1px 0 0 0;
      color: #000000;
    }
    .wb-eq {
      font-family: 'Lora', Georgia, serif;
      font-style: italic;
      font-size: 8.4pt;
      font-weight: 600;
      margin-top: 1.5px;
      color: #000000;
    }
    .wb-pill-box {
      border: 1.2px solid #000000;
      padding: 2px 6px;
      font-size: 7.0pt;
      font-weight: 800;
      text-transform: uppercase;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .wb-ruled-stack {
      display: flex;
      flex-direction: column;
      border-top: 0.9px solid #000000;
      margin-top: 2px;
    }
    .wb-ruled-line {
      height: 8.5mm;
      min-height: 8.5mm;
      max-height: 8.5mm;
      flex: none;
      border-bottom: 0.85px solid #000000;
    }
    .wb-word-chip {
      border: 1px solid #000000;
      padding: 1.5px 6px;
      font-size: 7.1pt;
      font-weight: 800;
      border-radius: 2px;
    }
    .page-footer-strip {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-top: 0.95px solid #000000;
      padding-top: 2px;
      margin-top: 2px;
      font-size: 6.8pt;
      line-height: 1.15;
      color: #000000;
      flex-shrink: 0;
    }
    .footer-quip { font-style: italic; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .footer-page-num { font-weight: 800; white-space: nowrap; font-size: 7pt; }
    @media print {
      html, body { background: #ffffff !important; }
      .page:last-of-type, .page-container:last-of-type {
        page-break-after: avoid !important;
        break-after: avoid !important;
      }
    }
    ${getKs3CornellSpreadCss()}
    .kc-model-cue { font-size: 8.4pt !important; font-weight: 900 !important; font-style: normal !important; color: #000000 !important; }
    .kc-model-note { font-family: 'Inter', sans-serif !important; font-size: 9.3pt !important; font-weight: 700 !important; font-style: normal !important; color: #000000 !important; }
    .kc-roadmap-row { font-size: 8.8pt !important; line-height: 1.22 !important; padding: 2.4px 0 !important; }
    .kc-rm-ref { font-size: 8.6pt !important; width: 28px !important; }
    .kc-rm-date { font-size: 8.1pt !important; width: auto !important; min-width: 78px; max-width: 158px; overflow: hidden; text-overflow: ellipsis; }
    ${getKs3EditorialBackCoverCss()}
  </style>
</head>
<body>
${pagesHtml}
  <script>
    ${getCoverAutoFitScript()}
    ${getKs3BackCoverCustomizerScript()}
    function autoFillRuledLines() {
      var stacks = document.querySelectorAll('[data-auto-lines="true"]');
      if (!stacks.length) return;
      var probe = document.createElement('div');
      probe.style.cssText = 'position:absolute;visibility:hidden;height:8.5mm;width:1px;';
      document.body.appendChild(probe);
      var linePx = probe.getBoundingClientRect().height || 32.126;
      document.body.removeChild(probe);
      stacks.forEach(function (el) { el.innerHTML = ''; });
      stacks.forEach(function (el) {
        var h = el.getBoundingClientRect().height;
        var count = Math.max(2, Math.floor((h - 6) / linePx));
        if (el.getAttribute('data-margin') === 'true') {
          var m = document.createElement('div');
          m.style.cssText = 'position:absolute;top:0;height:' + (count * linePx).toFixed(2) + 'px;left:26mm;width:1.3px;background:#000000;';
          el.appendChild(m);
        }
        for (var i = 0; i < count; i++) {
          var row = document.createElement('div');
          row.className = 'wb-ruled-line ruled-line';
          el.appendChild(row);
        }
      });
    }
    document.addEventListener('DOMContentLoaded', function () {
      if (typeof autoFitCoverTypography === 'function') autoFitCoverTypography();
      autoFillRuledLines();
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () {
          if (typeof autoFitCoverTypography === 'function') autoFitCoverTypography();
          autoFillRuledLines();
        });
      }
    });
  </script>
</body>
</html>`;

  const publicHtmlPath = path.join(ROOT_DIR, 'public', 'units', 'the_shoah', 'pupil_workbook.html');
  const unitsHtmlPath = path.join(ROOT_DIR, 'units', 'the_shoah', 'pupil_workbook.html');
  const pdfOutPath = path.join(ROOT_DIR, 'public', 'pdfs', 'the_shoah_pupil_workbook.pdf');

  fs.mkdirSync(path.dirname(publicHtmlPath), { recursive: true });
  fs.writeFileSync(publicHtmlPath, fullHtml, 'utf8');
  if (fs.existsSync(path.dirname(unitsHtmlPath))) {
    fs.writeFileSync(unitsHtmlPath, fullHtml, 'utf8');
  }
  console.log(`[OK] Wrote 36-page HTML to ${publicHtmlPath}`);

  const chromePath =
    process.env.PUPPETEER_EXECUTABLE_PATH ||
    (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
      ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
      : undefined);

  const browser = await puppeteer.launch({
    headless: true,
    executablePath: chromePath,
    protocolTimeout: 600000,
    args: ['--allow-file-access-from-files', '--no-sandbox', '--disable-setuid-sandbox'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 900, height: 1280, deviceScaleFactor: 2 });
  await page.goto('file:///' + publicHtmlPath.replace(/\\/g, '/'), {
    waitUntil: 'networkidle0',
    timeout: 90000,
  });
  await page.evaluateHandle('document.fonts.ready');
  await page.evaluate(() => {
    if (typeof autoFitCoverTypography === 'function') autoFitCoverTypography();
    if (typeof autoFillRuledLines === 'function') autoFillRuledLines();
  });

  const metrics = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('.page')).map((el, i) => {
      const footer = el.querySelector('.page-footer-strip');
      const prevEl = footer ? footer.previousElementSibling : null;
      let footerGap = 0;
      if (footer && prevEl) {
        footerGap = Math.max(
          0,
          Math.round(footer.getBoundingClientRect().top - prevEl.getBoundingClientRect().bottom),
        );
      }
      return {
        page: i + 1,
        overflow: Math.max(0, el.scrollHeight - el.clientHeight),
        footerGap,
      };
    });
  });

  const overflows = metrics.filter((m) => m.overflow > 0);
  metrics.forEach((m) => {
    console.log(`  Page ${String(m.page).padStart(2, ' ')}: ${m.overflow > 0 ? 'OVERFLOW +' + m.overflow + 'px' : 'OK (0px)'} | footerGap=${m.footerGap}px`);
  });

  if (process.env.SCREENSHOT_DIR) {
    fs.mkdirSync(process.env.SCREENSHOT_DIR, { recursive: true });
    const pageEls = await page.$$('.page');
    const wanted = process.env.SCREENSHOT_PAGES
      ? new Set(process.env.SCREENSHOT_PAGES.split(',').map((n) => parseInt(n.trim(), 10)))
      : null;
    for (let idx = 0; idx < pageEls.length; idx++) {
      const pNum = idx + 1;
      if (!wanted || wanted.has(pNum)) {
        await pageEls[idx].screenshot({
          path: path.join(process.env.SCREENSHOT_DIR, `page_${String(pNum).padStart(2, '0')}.png`),
        });
      }
    }
    console.log(`[OK] Rendered PNG screenshots to ${process.env.SCREENSHOT_DIR}`);
  }

  if (overflows.length > 0) {
    await browser.close();
    throw new Error(`DOM overflow detected on pages: ${overflows.map((o) => o.page).join(', ')}`);
  }

  await page.pdf({
    path: pdfOutPath,
    format: 'A4',
    printBackground: true,
    margin: { top: '0mm', right: '0mm', bottom: '0mm', left: '0mm' },
  });
  await browser.close();

  await assertPdfPageCount(pdfOutPath, TOTAL_PAGES);

  await sliceWorkbookLessons({
    masterPdfPath: pdfOutPath,
    unitId: UNIT_ID,
    titlePrefix: 'The Shoah (1933–1948)',
    lessons: enquiryConfigs.map((c) => ({
      lessonId: c.id,
      lessonNum: c.lessonNum,
      startPage: c.basePage,
      endPage: c.basePage + 3,
      title: c.title,
    })),
  });

  console.log(`[SUCCESS] Compiled 36-Page Solemn Witness PDF -> ${pdfOutPath}`);
}

if (require.main === module) {
  compileTheShoahWorkbook().catch((err) => {
    console.error('[FATAL]', err);
    process.exit(1);
  });
}

module.exports = { compileTheShoahWorkbook, enquiryConfigs };
