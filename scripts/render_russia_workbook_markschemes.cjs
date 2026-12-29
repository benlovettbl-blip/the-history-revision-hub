/**
 * scripts/render_russia_workbook_markschemes.cjs
 *
 * Compiles the FIVE Page-Matched Teacher Mark Scheme & Grade 9 WAGOLL Booklets for
 * Pearson Edexcel GCSE (9–1) History Paper 3 (Option 30 / 1HI0/30):
 * Russia and the Soviet Union, 1917–41 (GCSE v3 12-Page Skills Edition, KT1–KT4 + MASTER).
 *
 * Outputs:
 *  - HTMLs in public/units/russia_soviet_union/ & units/russia_soviet_union/:
 *      workbook_markscheme_KT1.html .. KT4.html, workbook_markscheme_MASTER.html
 *  - PDFs in public/pdfs/ (< 24 MiB per KT; MASTER < 18 MiB):
 *      russia_soviet_union_workbook_markscheme_KT1.pdf .. KT4.pdf + MASTER.pdf
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { PDFDocument } = require('pdf-lib');
const {
  cleanEsc,
  highlightScanAnchors,
  formatSpacedModelHtml,
  buildGcseNqtPrintCss,
} = require('./components/gcse_markscheme_nqt_helpers.cjs');
const {
  COVER_DETAILS,
  RUSSIA_SPINE_CANVAS,
} = require('./render_russia_twopage_workbook.cjs');
const { RUSSIA_KEY_TOPICS_METADATA } = require('./components/russia_workbook_metadata.cjs');
const { RUSSIA_ENQUIRY_CONFIGS } = require('./components/russia_enquiry_configs.cjs');

const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_UNIT_DIR = path.join(ROOT_DIR, 'public', 'units', 'russia_soviet_union');
const UNIT_DIR = path.join(ROOT_DIR, 'units', 'russia_soviet_union');
const PDFS_DIR = path.join(ROOT_DIR, 'public', 'pdfs');

const UNIT_DATA = JSON.parse(
  fs.readFileSync(path.join(ROOT_DIR, 'data', 'russia_soviet_union.json'), 'utf8'),
);
const STAGE_ANSWERS_JSON = JSON.parse(
  fs.readFileSync(path.join(ROOT_DIR, 'public', 'data', 'stage_answers', 'russia_soviet_union.json'), 'utf8'),
);
const LESSON_MAP = Object.fromEntries((UNIT_DATA.lessons || []).map((l) => [l.id, l]));

const CAPSTONE_LESSON_BY_KT = {
  KT1: 'lesson_1_4',
  KT2: 'lesson_2_4',
  KT3: 'lesson_3_4',
  KT4: 'lesson_4_4',
};

const esc = cleanEsc;

function formatProseHtml(text, mode = 'short') {
  return formatSpacedModelHtml(text, '#047857', mode);
}

const V3_MS_META = {
  lesson_1_1: {
    kind: 'q1',
    noteCrib: '(1) <em>Size &amp; Power</em> — Rasputin towers darkly behind both monarchs, implying undue control over the state; (2) <em>Nicholas II&rsquo;s Pose</em> — tiny doll-like figure with eyes shut suggests weakness and blindness to crisis; (3) <em>Alexandra&rsquo;s Gaze</em> — turning toward Rasputin hints at court influence; (4) <em>Exact Visual Detail</em> — cite concrete details directly (no outside facts).',
  },
  lesson_2_1: {
    kind: 'q1',
    noteCrib: '(1) <em>Crowd &amp; Weather</em> — standing lined up across thick snow proves public determination despite cold; (2) <em>Mix of Supporters</em> — soldiers beside fur-capped civilians show cross-class backing; (3) <em>Banners &amp; Order</em> — large banners staged neatly outside the hall show organised protest; (4) <em>Exact Visual Detail</em> — cite concrete details directly (no outside facts).',
  },
  lesson_3_1: {
    kind: 'q1',
    noteCrib: '(1) <em>Closeness on Bench</em> — seated beside Lenin outdoors shows rare personal access during illness; (2) <em>Clothing &amp; Posture</em> — crisp white tunic and upright stance project calm authority; (3) <em>Facial Expressions</em> — weary, frail Lenin contrasted with Stalin&rsquo;s steady gaze implies rising status; (4) <em>Exact Visual Detail</em> — cite concrete details directly (no outside facts).',
  },
  lesson_4_1: {
    kind: 'q1',
    noteCrib: '(1) <em>Central Heroine</em> — towering kolkhoz woman with raised rake symbolises strength and state vigilance; (2) <em>Background Tractors</em> — line of tractors represents modern collective farming; (3) <em>Priests &amp; Kulaks</em> — tiny distorted figures chased away paint elites and clergy as enemies; (4) <em>Exact Visual Detail</em> — cite concrete details directly (no outside facts).',
  },
  lesson_1_2: { kind: 'q2' },
  lesson_2_2: { kind: 'q2' },
  lesson_3_2: { kind: 'q2' },
  lesson_4_2: { kind: 'q2' },
  lesson_1_3: {
    kind: 'q3a_lab',
    qIdx: 2,
    sourcesDesc: 'Source B (<em>18 June 1917 Petrograd Demonstration</em> — Audio Tour <code>rsu_l03_src_d</code>) &amp; Source C (<em>Soviet Order Number 1, 1 March 1917</em>)',
    auditPoints: '&bull; <strong>Source B (June 1917 Photo):</strong> Content captures slogans demanding land, power &amp; &ldquo;Down with the capitalist ministers&rdquo;; Origin (18 June 1917 press photo on offensive launch day) proves urban anger, though limited to one Petrograd avenue.<br>&bull; <strong>Source C (Order No. 1):</strong> Content subordinates troops &amp; weapons to Soviet committees; Nature/Origin (official 1 Mar 1917 Soviet decree) proves structural Dual Control weakness from day one.',
  },
  lesson_2_3: {
    kind: 'q3a_lab',
    qIdx: 2,
    sourcesDesc: 'Source B (<em>Red Army Ice Assault on Kronstadt, March 1921</em> — Audio Tour <code>rsu_l07_banner</code>) &amp; Source C (<em>Demands of the Kronstadt Sailors&rsquo; Committee, 1 March 1921</em>)',
    auditPoints: '&bull; <strong>Source B (Kronstadt Assault Photo):</strong> Content shows white-cloaked troops crossing open ice under red banners; Origin (March 1921 archival photo) confirms scale of Bolshevik military force, though hiding rebel motives and casualties.<br>&bull; <strong>Source C (Sailors&rsquo; Demands):</strong> Content calls for secret ballots, Left socialist press freedom &amp; peasant land rights; Purpose (Anchor Square resolution by 16,000 sailors) captures genuine internal discontent while omitting Bolshevik fears of White exploitation.',
  },
  lesson_3_3: {
    kind: 'q3a_lab',
    qIdx: 2,
    sourcesDesc: 'Source B (<em>Dmitry Moor, &lsquo;The Triumph of Christianity&rsquo; Poster</em> — Audio Tour <code>rsu_l11_src_a</code>) &amp; Source C (<em>Articles 125 &amp; 126, 1936 Constitution</em>)',
    auditPoints: '&bull; <strong>Source B (Bezbozhnik Poster):</strong> Content links the cross to a capitalist pulling puppet strings over chained workers; Purpose (League of Militant Godless propaganda) exaggerates hatred yet proves state pressure against rival loyalties.<br>&bull; <strong>Source C (1936 Constitution):</strong> Content contrasts Article 125&rsquo;s promised freedoms with Article 126&rsquo;s Communist Party monopoly; Nature (official legal text) showcases propaganda image while concealing NKVD terror.',
  },
  lesson_4_3: {
    kind: 'q3a_lab',
    qIdx: 2,
    sourcesDesc: 'Source B (<em>Kulak Children Outside &lsquo;Children&rsquo;s Barrack&rsquo;, 1930</em> — Audio Tour <code>rsu_l15_src_c</code>) &amp; Source C (<em>Moscow Kommunalka Resident Account, Mid-1930s</em>)',
    auditPoints: '&bull; <strong>Source B (Special Settlement Photo):</strong> Content reveals deported children &amp; families in deep snow outside a rough log shed; Origin (1930 Northern Krai archive) proves family-scale exile, though missing later mortality or rations.<br>&bull; <strong>Source C (Kommunalka Recollection):</strong> Content notes 32 sharing six rooms, one gas ring &amp; padlocked tea canisters; Nature (survivor memory) may exaggerate friction yet rings authentic about acute 1930s housing scarcity.',
  },
  lesson_1_4: {
    kind: 'q3b',
    qIdx: 6,
    auditNotes: '<em>Interpretation 1</em> stresses long-term WW1 economic, military &amp; Rasputin breakdown (misses immediate trigger in Petrograd). <em>Interpretation 2</em> stresses sudden Women&rsquo;s Day marches, Putilov strikes &amp; garrison mutiny (downplays two years of wartime strain).',
  },
  lesson_2_4: {
    kind: 'q3c',
    qIdx: 6,
    auditNotes: 'Match <em>Source B (Lenin 15 Mar 1921 Tenth Congress speech)</em> to <strong>Interpretation 1</strong> (pragmatic rescue saving revolution via peasant trade), and <em>Source C (Moscow worker 1923 complaining about Nepmen)</em> to <strong>Interpretation 2</strong> (ideological betrayal &amp; urban resentment).',
  },
  lesson_3_4: {
    kind: 'q3d_micro',
    qIdx: 6,
    auditNotes: 'Criteria = which force kept silence intact when hardship grew. Support Interp 2 with <em>Short Course</em> (1938), ink-erased library photos, Pavlik Morozov &amp; Nina Lugovskaya&rsquo;s diary; counter with Interp 1 using Pioneers, Komsomol, literacy &amp; Stalin Cult pride.',
  },
  lesson_4_4: {
    kind: 'q3d_micro',
    qIdx: 6,
    auditNotes: 'Criteria = genuine freedom, political voice &amp; home life vs raw job numbers. Support Interp 2 using 1930 <em>Zhenotdel</em> closure, 1936 Family Code abortion ban, double burden &amp; <em>Rabotnitsa</em> nursery complaints; counter with Interp 1 using 13m waged women (43% industry), engineers &amp; maternity clinics.',
  },
};

const RESERVED_PACK_SUMMARY = {
  KT1: '<em>Vulkan Factory Red Guards photo &amp; Lenin Rabochy Put article (Oct 1917) — 0% overlap with KT1 classroom workbook</em>',
  KT2: '<em>Dmitry Moor &ldquo;Have You Volunteered?&rdquo; poster (1920) &amp; General Denikin memoir (1922) — 0% overlap with KT2 classroom workbook</em>',
  KT3: '<em>Kharkiv NKVD Special Troika shooting warrant (8 Nov 1937) &amp; Fitzroy Maclean 1938 Show Trial memoir — 0% overlap with KT3 classroom workbook</em>',
  KT4: '<em>Dnieproges Dam construction photo (1932) &amp; confidential British Embassy Moscow dispatch (21 Jun 1932) — 0% overlap with KT4 classroom workbook</em>',
};

function renderStageCribTable(lessonData, startPage) {
  const stageCribArr = (STAGE_ANSWERS_JSON.lessons && STAGE_ANSWERS_JSON.lessons[lessonData.id]) || [];
  const rowsHtml = (lessonData.workbook_stages || [])
    .map((st, idx) => {
      const cribObj = stageCribArr[idx] || {};
      const bullets = (cribObj.passage || []).map((p) => `<li>${highlightScanAnchors(p.bullet)}</li>`).join('');
      const badge = st.date || st.theme || '';
      const qText = (st.questionHeading || st.question || '').trim();
      return `
        <tr>
          <td style="width: 96px; font-weight: 800; white-space: nowrap;">Stage ${st.step || idx + 1}<div style="font-size: 0.74rem; color: #475569; font-weight: 600;">${esc(badge)}</div></td>
          <td style="width: 34%; font-weight: 700;">${esc(qText)}</td>
          <td><ul style="margin: 0; padding-left: 16px;">${bullets}</ul></td>
        </tr>`;
    })
    .join('\n');

  return `
    <div style="margin-bottom: 12px;">
      <div class="sub-q-header">
        <span>Page ${startPage} &bull; 5-Stage Chronological Spine — Teacher Factual Crib Sheet</span>
        <span class="tariff-chip">1-to-1 Stage Notes Key</span>
      </div>
      <table class="level-table">
        <thead>
          <tr>
            <th>Stage</th>
            <th>Printed Stage Question</th>
            <th>Expected Pupil Shorthand Facts &amp; Mechanisms</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </div>`;
}

function renderTimelineKeySection(ktId, ktNum, ktMeta) {
  const spineCfg = RUSSIA_SPINE_CANVAS[ktId];
  const allNodes = [
    ...spineCfg.spineLeft.map((n, i) => ({ ...n, num: i + 1, page: 2 })),
    ...spineCfg.spineRight.map((n, i) => ({ ...n, num: i + 5, page: 3 })),
  ];
  const rows = allNodes
    .map(
      (n) => `
      <tr>
        <td style="font-weight: 800; white-space: nowrap; width: 64px;">p.${n.page} #${n.num}</td>
        <td style="font-weight: 700; width: 28%;">${n.date}<div style="color: #047857;">${n.title}</div><span style="font-size: 0.72rem; color: #64748b;">(${n.kt})</span></td>
        <td><strong>&#9666; Left Branch:</strong> ${n.leftCue}</td>
        <td><strong>Right Branch &#9656;:</strong> ${n.rightCue}</td>
      </tr>`,
    )
    .join('\n');

  return `
    <div class="q-card break-page" style="border-color: #0284c7;">
      <div class="page-pill-row">
        <span class="page-pill" style="background: #0284c7;">Printed Workbook Pages 2–3 &bull; Revision Timeline &amp; Era Atlas Key</span>
        <span class="spec-pill">Key Topic ${ktNum}: ${esc(ktMeta.title)} (${esc(ktMeta.dateRange)})</span>
      </div>
      <div class="q-title">Teacher Key &bull; Pages 2–3 Revision Timeline &amp; Consolidate Branches</div>
      <table class="level-table">
        <thead>
          <tr>
            <th>Node</th>
            <th>Specification Turning Point</th>
            <th>Left Margin Branch (Causes &amp; Triggers)</th>
            <th>Right Margin Branch (Impact &amp; Shift)</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
}

function renderV3LessonMarkScheme(cfg, lessonData, ktNum, idxInKt) {
  const p1 = 4 + idxInKt * 2;
  const p2 = p1 + 1;
  const qs = (lessonData.exam_practice && lessonData.exam_practice.questions) || [];
  const meta = V3_MS_META[cfg.id];
  if (!meta) throw new Error(`Missing V3_MS_META for ${cfg.id}`);
  const subTitle = (lessonData.title || cfg.title || '')
    .replace(/^(?:KT|Key Topic)\s*\d+(?:\.\d+)?\s*:?\s*/i, '')
    .trim();

  let rightBlockHtml = '';

  if (meta.kind === 'q1') {
    const qVis = qs[0] || {};
    rightBlockHtml = `
      <div class="sub-q-block">
        <div class="sub-q-header">
          <span>Page ${p2} &bull; Step 1: Source A Visual Notes Crib</span>
          <span class="tariff-chip">AO3 Visual Inspection</span>
        </div>
        <div class="clue-box">
          <strong>4 Source Note Prompts:</strong> ${meta.noteCrib}
        </div>
      </div>
      <div class="sub-q-block" style="margin-top: 12px;">
        <div class="sub-q-header">
          <span>Page ${p2} &bull; Step 2: Question 1 — Source A Inference</span>
          <span class="tariff-chip">4 Marks (AO3)</span>
        </div>
        <div class="stem-line">${esc(qVis.question || '')}</div>
        <div class="clue-box">
          <strong>Edexcel Paper 3 Q1 Tariff (4 Marks — 2 &times; (1m Valid Inference + 1m Supporting Visual Detail)):</strong><br>
          Award 1 mark per distinct deduction in own words (beyond literal picture description), plus 1 mark for its matching visual detail in Source A. Zero credit for outside contextual knowledge.
        </div>
        <div class="model-box">
          <div class="wagoll-label">Grade 9 Model Answer (4 / 4 Marks):</div>
          ${formatProseHtml(qVis.model || '')}
        </div>
      </div>`;
  } else if (meta.kind === 'q2') {
    const q2 = qs.find((q) => q.type === '12-mark') || {};
    const stim = q2.stimulus || cfg.stimulus || [];
    rightBlockHtml = `
      <div class="sub-q-block">
        <div class="sub-q-header">
          <span>Page ${p2} &bull; Question 2: Explain Why (Causation)</span>
          <span class="tariff-chip">12 Marks (AO1: 6, AO2: 6)</span>
        </div>
        <div class="stem-line">${esc(q2.question || cfg.examStem)}</div>
        <div style="font-size: 0.81rem; color: #475569; margin-bottom: 6px;">
          <strong>Stimulus bullets printed:</strong> &bull; ${esc(stim[0] || '')} &nbsp;&bull;&nbsp; ${esc(stim[1] || '')}
        </div>
        <div class="clue-box">
          <strong>Edexcel Paper 3 Q2 Tariff (12 Marks — AO1: 6, AO2: 6):</strong><br>
          &bull; <strong>Level 1 (1–3m):</strong> Simple or generalised statements about causes.<br>
          &bull; <strong>Level 2 (4–6m):</strong> Descriptive explanation with implicit causal links (3+ aspects unlock top band).<br>
          &bull; <strong>Level 3 (7–9m):</strong> Directed causal explanation across multiple reasons supported by accurate factual detail.<br>
          &bull; <strong>Level 4 (10–12m):</strong> Coherent, sustained explanation across 3 linked causal paragraphs tied directly to the question focus, with precise own knowledge. No ranking or separate conclusion required.
        </div>
        <div class="model-box">
          <div class="wagoll-label">Grade 9 Model Essay (12 / 12 Marks):</div>
          ${formatProseHtml(q2.model || '', 'explain_why_12')}
        </div>
      </div>`;
  } else if (meta.kind === 'q3a_lab') {
    const q3a = qs[meta.qIdx] || {};
    rightBlockHtml = `
      <div class="sub-q-block">
        <div class="sub-q-header">
          <span>Page ${p2} &bull; Source B &amp; C AO3 Utility Notes Crib</span>
          <span class="tariff-chip">AO3 Single-Source Utility Lab (Full Q3a in Paper 3 Assessment Pack)</span>
        </div>
        <div style="font-size: 0.80rem; color: #475569; margin-bottom: 6px;">
          <strong>Printed Sources:</strong> ${meta.sourcesDesc}
        </div>
        <div class="clue-box">
          <strong>Source Note &amp; Audit Points:</strong><br>
          ${meta.auditPoints}<br>
          &bull; <strong>Step 3 (Single-Source Paragraph):</strong> Pupils tick and evaluate <em>one</em> source (Source B <em>or</em> Source C) separately — never combine sources in an Edexcel Paper 3 Q3(a) utility paragraph.
        </div>
        <div class="model-box">
          <div class="wagoll-label">Reference Grade 9 Utility Benchmark (8 / 8 Marks — Full Formal Practice in App):</div>
          ${formatProseHtml(q3a.model || '', 'utility_8m')}
        </div>
      </div>`;
  } else if (meta.kind === 'q3b') {
    const q3b = qs[meta.qIdx] || {};
    rightBlockHtml = `
      <div class="sub-q-block">
        <div class="sub-q-header">
          <span>Page ${p2} &bull; Step 1: Interpretations 1 &amp; 2 Comparison Audit Crib</span>
          <span class="tariff-chip">AO4 Practice Audit</span>
        </div>
        <div class="clue-box">
          <strong>Audit Highlights:</strong> ${meta.auditNotes}
        </div>
      </div>
      <div class="sub-q-block" style="margin-top: 12px;">
        <div class="sub-q-header">
          <span>Page ${p2} &bull; Step 2: Question 3(b) — Main Difference Between Interpretations 1 &amp; 2</span>
          <span class="tariff-chip">4 Marks (AO4)</span>
        </div>
        <div class="stem-line">${esc(q3b.question || '')}</div>
        <div class="clue-box">
          <strong>Edexcel Paper 3 Q3(b) Tariff (4 Marks — AO4):</strong><br>
          Clearly identify the main difference of view between Interpretation 1 and Interpretation 2, supported by brief quotes from both. Zero marks for provenance or own knowledge.
        </div>
        <div class="model-box">
          <div class="wagoll-label">Grade 9 Model Answer (4 / 4 Marks):</div>
          ${formatProseHtml(q3b.model || '')}
        </div>
      </div>`;
  } else if (meta.kind === 'q3c') {
    const q3c = qs[meta.qIdx] || {};
    rightBlockHtml = `
      <div class="sub-q-block">
        <div class="sub-q-header">
          <span>Page ${p2} &bull; Step 1: Evidence-Matching Crib (Sources B &amp; C)</span>
          <span class="tariff-chip">AO4 Source-to-View Matching</span>
        </div>
        <div class="clue-box">
          <strong>Matching Key:</strong> ${meta.auditNotes}
        </div>
      </div>
      <div class="sub-q-block" style="margin-top: 12px;">
        <div class="sub-q-header">
          <span>Page ${p2} &bull; Step 2: Question 3(c) — Why Interpretations 1 &amp; 2 Differ</span>
          <span class="tariff-chip">4 Marks (AO4)</span>
        </div>
        <div class="stem-line">${esc(q3c.question || '')}</div>
        <div class="clue-box">
          <strong>Edexcel Paper 3 Q3(c) Tariff (4 Marks — AO4):</strong><br>
          Explain ONE clear reason why the historians differ by linking each interpretation to contrasting primary evidence (Source B vs Source C) with brief quotes. Never guess author bias.
        </div>
        <div class="model-box">
          <div class="wagoll-label">Grade 9 Model Answer (4 / 4 Marks):</div>
          ${formatProseHtml(q3c.model || '')}
        </div>
      </div>`;
  } else {
    const q3d = qs[meta.qIdx] || {};
    rightBlockHtml = `
      <div class="sub-q-block">
        <div class="sub-q-header">
          <span>Page ${p2} &bull; Step 1: Criteria &amp; Balance Plan Crib</span>
          <span class="tariff-chip">AO4 Micro-Lab</span>
        </div>
        <div class="clue-box">
          <strong>Planning Highlights:</strong> ${meta.auditNotes}
        </div>
      </div>
      <div class="sub-q-block" style="margin-top: 12px;">
        <div class="sub-q-header">
          <span>Page ${p2} &bull; Step 2: Question 3(d) — Balanced Verdict Paragraph Micro-Lab</span>
          <span class="tariff-chip">Full 16m+4 SPaG in Paper 3 Assessment Pack</span>
        </div>
        <div class="stem-line">${esc(q3d.question || '')}</div>
        <div class="clue-box">
          <strong>Micro-Lab Marking Focus (towards Level 4 Q3(d), 16m+4 SPaG):</strong><br>
          Look for clear criteria, balanced evaluation of <em>both</em> interpretations backed by precise factual detail/dates, and brief attention to how one historian conveys their view.
        </div>
        <div class="model-box">
          <div class="wagoll-label">Reference Grade 9 Essay WAGOLL (16 / 16 + 4 SPaG — Full Practice in App):</div>
          ${formatProseHtml(q3d.model || '', 'evaluative_essay_16m')}
        </div>
      </div>`;
  }

  return `
    <div class="q-card lesson-card">
      <div class="page-pill-row">
        <span class="page-pill">Printed Workbook pp. ${p1}–${p2}</span>
        <span class="spec-pill">KT ${ktNum}.${cfg.lessonNum} &bull; GCSE v3 Skills-First Spread</span>
      </div>
      <div class="q-title">${esc(subTitle)}</div>
      <div style="font-size: 0.86rem; color: #334155; margin-bottom: 10px;">
        <strong>Enquiry Question (Page ${p1}):</strong> ${esc(lessonData.enquiry || cfg.enquiryQuestion)}
      </div>

      ${renderStageCribTable(lessonData, p1)}
      ${rightBlockHtml}
    </div>`;
}

function renderKtMarkSchemeBody(ktId) {
  const ktMeta = RUSSIA_KEY_TOPICS_METADATA[ktId];
  const ktNum = ktMeta.keyTopicNum;
  const cover = COVER_DETAILS[ktId];
  const cfgs = RUSSIA_ENQUIRY_CONFIGS[ktId] || [];
  const totalPages = 12;

  const anchorRows = cover.anchorDates
    .map((d) => `<tr><td style="font-weight: 800; width: 130px; white-space: nowrap;">${esc(d.date)}</td><td>${esc(d.event)}</td></tr>`)
    .join('\n');

  let out = `
    <div class="banner">
      <div style="font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.08em; color: #a7f3d0; font-weight: 800;">
        HistoryStep &bull; Page-Matched Teacher Mark Scheme, Stage Cribs &amp; Grade 9 WAGOLLs
      </div>
      <h1 style="margin: 5px 0 4px 0; font-size: 1.42rem;">
        Key Topic ${ktNum}: ${esc(ktMeta.title)}
      </h1>
      <div style="font-size: 0.88rem; color: #ecfdf5;">
        Matches ${totalPages}-Page Printed Pupil Workbook Page-for-Page (Pages 1–${totalPages}) &bull; Pearson Edexcel GCSE History Paper 3 (Option 30 / 1HI0/30)
      </div>
    </div>

    <div class="q-card" style="padding: 13px 18px;">
      <div class="page-pill-row">
        <span class="page-pill" style="background: #334155;">Printed Front Cover (p.1) &amp; Back Cover (p.${totalPages})</span>
        <span class="spec-pill">${esc(cover.title)} (${esc(cover.date)})</span>
      </div>
      <div style="font-size: 0.87rem; line-height: 1.52; margin-bottom: 10px;">
        <strong>Cover Class Discussion Prompt:</strong> <em>${esc(cover.discussionPrompt)}</em>
      </div>
      <table class="level-table">
        <thead><tr><th>Anchor Date (p.${totalPages})</th><th>Core Specification Event to Know Cold</th></tr></thead>
        <tbody>${anchorRows}</tbody>
      </table>
    </div>
  `;

  out += renderTimelineKeySection(ktId, ktNum, ktMeta);

  cfgs.forEach((cfg, idxInKt) => {
    const lessonData = LESSON_MAP[cfg.id];
    if (!lessonData) throw new Error(`Missing lesson data for ${cfg.id}`);
    out += renderV3LessonMarkScheme(cfg, lessonData, ktNum, idxInKt);
  });

  const capLessonId = CAPSTONE_LESSON_BY_KT[ktId];
  out += `
    <div class="q-card break-page" style="border-color: #0f284e;">
      <div class="page-pill-row">
        <span class="page-pill" style="background: #0f284e;">Companion Tier 3 &bull; Paper 3 Assessment Pack</span>
        <span class="spec-pill">Key Topic ${ktNum} &bull; Zero Source Overlap with KT${ktNum} Workbook</span>
      </div>
      <div class="q-title">Full Section B Exam Suite (Q3a&ndash;Q3d, 32 Marks + 4 SPaG)</div>
      <div style="font-size: 0.87rem; line-height: 1.5; color: #1e293b;">
        The full uninterrupted <strong>Q3(a)&ndash;Q3(d)</strong> exam suite for Key Topic ${ktNum} (${RESERVED_PACK_SUMMARY[ktId]}) is published separately in the companion <strong>Paper 3 Assessment Pack &amp; Loose Insert</strong> and remains available inside digital lesson <code>${esc(capLessonId)}</code>.
      </div>
    </div>`;
  return out;
}

function wrapMarkSchemeHtml(docTitle, innerBodyHtml) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(docTitle)}</title>
  <style>
    * { box-sizing: border-box; font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; }
    body { margin: 0 auto; padding: 22px; background: #f8fafc; color: #0f172a; max-width: 940px; }
    .banner { background: linear-gradient(135deg, #065f46 0%, #047857 100%); color: #ffffff; padding: 20px 24px; border-radius: 10px; margin-bottom: 18px; }
    .q-card { background: #ffffff; border: 1.5px solid #cbd5e1; border-radius: 8px; padding: 16px 18px; margin-bottom: 16px; }
    .page-pill-row { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 8px; }
    .page-pill { background: #0f172a; color: #ffffff; font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; padding: 3px 9px; border-radius: 4px; }
    .spec-pill { background: #f1f5f9; color: #334155; border: 1px solid #cbd5e1; font-size: 0.72rem; font-weight: 700; padding: 2px 8px; border-radius: 4px; }
    .q-title { font-weight: 800; font-size: 1.08rem; color: #0f172a; margin-bottom: 5px; }
    .sub-q-block { border-top: 1px solid #e2e8f0; padding-top: 10px; }
    .sub-q-header { display: flex; justify-content: space-between; align-items: center; font-size: 0.80rem; font-weight: 800; color: #047857; text-transform: uppercase; margin-bottom: 4px; gap: 8px; flex-wrap: wrap; }
    .tariff-chip { background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; padding: 1px 7px; border-radius: 4px; font-size: 0.71rem; font-weight: 700; text-transform: none; }
    .stem-line { font-weight: 700; font-size: 0.92rem; color: #0f172a; margin-bottom: 7px; line-height: 1.38; }
    .clue-box { background: #f0fdf4; border-left: 4px solid #059669; padding: 8px 11px; border-radius: 4px; font-size: 0.80rem; line-height: 1.45; margin-bottom: 8px; color: #1e293b; }
    .model-box { background: #f8fafc; border: 1px solid #cbd5e1; padding: 11px 13px; border-radius: 6px; font-size: 0.87rem; line-height: 1.56; color: #0f172a; }
    .wagoll-label { font-size: 0.76rem; font-weight: 800; text-transform: uppercase; color: #047857; margin-bottom: 4px; letter-spacing: 0.03em; }
    .level-table { width: 100%; border-collapse: collapse; margin-top: 6px; font-size: 0.79rem; line-height: 1.42; }
    .level-table th, .level-table td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; vertical-align: top; }
    .level-table th { background: #f1f5f9; color: #0f172a; font-weight: 800; }
    .print-btn { background: #047857; color: #ffffff; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-weight: 700; font-size: 0.85rem; }
    ${buildGcseNqtPrintCss('#047857')}
  </style>
</head>
<body>
  <div class="no-print" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px;">
    <a href="/?unit=russia_soviet_union&view=lessons" style="color: #047857; text-decoration: none; font-weight: 700; font-size: 0.9rem;">&larr; Back to Russia &amp; Soviet Union Hub</a>
    <button class="print-btn" onclick="window.print()">Print Teacher Mark Scheme &amp; WAGOLLs</button>
  </div>
  ${innerBodyHtml}
  <footer style="margin-top: 22px; padding-top: 10px; border-top: 1px solid #cbd5e1; font-size: 0.73rem; color: #64748b; text-align: center; line-height: 1.5;">
    Edexcel and Pearson Edexcel are registered trademarks of Pearson Education Limited. HistoryStep is an independent educational publisher and is not affiliated with, endorsed by, or approved by Pearson Education Limited. All practice questions, stage cribs, mark-scheme ladders, and model answers are original works authored by HistoryStep.
  </footer>
</body>
</html>`;
}

async function run() {
  fs.mkdirSync(PUBLIC_UNIT_DIR, { recursive: true });
  fs.mkdirSync(UNIT_DIR, { recursive: true });
  fs.mkdirSync(PDFS_DIR, { recursive: true });

  const arg = process.argv[2] || 'all';
  const allKtIds = ['KT1', 'KT2', 'KT3', 'KT4'];
  const ktIds = arg.toLowerCase() === 'all' ? allKtIds : [arg.toUpperCase()];
  const masterBodies = [];

  const chromePath =
    process.env.PUPPETEER_EXECUTABLE_PATH ||
    (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
      ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
      : undefined);

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: chromePath,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    for (const ktId of ktIds) {
      const bodyHtml = renderKtMarkSchemeBody(ktId);
      masterBodies.push(bodyHtml);

      const msHtml = wrapMarkSchemeHtml(
        `Teacher Mark Scheme & WAGOLLs — Russia & Soviet Union ${ktId} Workbook`,
        bodyHtml,
      );
      const pubMsPath = path.join(PUBLIC_UNIT_DIR, `workbook_markscheme_${ktId}.html`);
      const unitMsPath = path.join(UNIT_DIR, `workbook_markscheme_${ktId}.html`);
      fs.writeFileSync(pubMsPath, msHtml, 'utf8');
      fs.writeFileSync(unitMsPath, msHtml, 'utf8');

      const pdfPath = path.join(PDFS_DIR, `russia_soviet_union_workbook_markscheme_${ktId}.pdf`);
      const page = await browser.newPage();
      await page.goto('file:///' + pubMsPath.replace(/\\/g, '/'), { waitUntil: 'networkidle0', timeout: 60000 });
      const pdfBuf = await page.pdf({
        format: 'A4',
        printBackground: true,
        preferCSSPageSize: true,
        timeout: 120000,
      });
      await page.close();
      const tmpPdf = `${pdfPath}.tmp.${process.pid}`;
      fs.writeFileSync(tmpPdf, pdfBuf);
      try { fs.unlinkSync(pdfPath); } catch (_) {}
      fs.renameSync(tmpPdf, pdfPath);

      const parsed = await pdfParse(fs.readFileSync(pdfPath));
      const szMiB = fs.statSync(pdfPath).size / (1024 * 1024);
      if (szMiB >= 24) {
        throw new Error(`Mark Scheme PDF ${ktId} exceeded 24 MiB (${szMiB.toFixed(2)} MiB)!`);
      }
      console.log(`✅ Compiled Mark Scheme ${ktId}: ${parsed.numpages} pages (${szMiB.toFixed(2)} MiB) -> ${pdfPath}`);
    }
  } finally {
    await browser.close();
  }

  const allMsPdfPaths = allKtIds.map((k) => path.join(PDFS_DIR, `russia_soviet_union_workbook_markscheme_${k}.pdf`));
  if (ktIds.length === 4 || (ktIds.includes('KT1') && allMsPdfPaths.every((p) => fs.existsSync(p)))) {
    const finalBodies =
      ktIds.length === 4
        ? masterBodies
        : allKtIds.map((k) => renderKtMarkSchemeBody(k));
    const masterMsHtml = wrapMarkSchemeHtml(
      'Complete Teacher Mark Scheme & WAGOLLs — Russia & Soviet Union (KT1–KT4)',
      finalBodies.join('\n<div style="page-break-before: always; break-before: page;"></div>\n'),
    );
    fs.writeFileSync(path.join(PUBLIC_UNIT_DIR, 'workbook_markscheme_MASTER.html'), masterMsHtml, 'utf8');
    fs.writeFileSync(path.join(UNIT_DIR, 'workbook_markscheme_MASTER.html'), masterMsHtml, 'utf8');

    const mergedMs = await PDFDocument.create();
    for (const p of allMsPdfPaths) {
      const doc = await PDFDocument.load(fs.readFileSync(p));
      const copied = await mergedMs.copyPages(doc, doc.getPageIndices());
      copied.forEach((pg) => mergedMs.addPage(pg));
    }
    const masterPdfPath = path.join(PDFS_DIR, 'russia_soviet_union_workbook_markscheme_MASTER.pdf');
    const masterBytes = await mergedMs.save({ useObjectStreams: true });
    const tmpMaster = `${masterPdfPath}.tmp.${process.pid}`;
    fs.writeFileSync(tmpMaster, masterBytes);
    try { fs.unlinkSync(masterPdfPath); } catch (_) {}
    fs.renameSync(tmpMaster, masterPdfPath);
    const masterMiB = masterBytes.length / (1024 * 1024);
    if (masterMiB >= 18) {
      throw new Error(`Master Mark Scheme PDF exceeded 18 MiB (${masterMiB.toFixed(2)} MiB)!`);
    }
    console.log(
      `✅ Merged Master Mark Scheme (${mergedMs.getPageCount()} pages, ${masterMiB.toFixed(2)} MiB) -> ${masterPdfPath}`,
    );
  }
}

if (require.main === module) {
  run().catch((err) => {
    console.error('❌ Fatal error in Russia mark scheme generator:', err);
    process.exit(1);
  });
}

module.exports = { run };
