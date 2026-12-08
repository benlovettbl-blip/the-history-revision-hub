/**
 * scripts/render_usa_workbook_markschemes.cjs
 *
 * Compiles the FIVE Page-Matched Teacher Mark Scheme & Grade 9 WAGOLL Booklets for
 * Pearson Edexcel GCSE (9–1) History Paper 3 (Option 33 / 1HI0/33):
 * Conflict at Home and Abroad: the USA, 1954–1975 (KT1–KT4 + MASTER).
 *
 * Outputs:
 *  - HTMLs in public/units/usa/ & units/usa/:
 *      workbook_markscheme_KT1.html .. workbook_markscheme_KT4.html, workbook_markscheme_MASTER.html
 *  - PDFs in public/pdfs/ (strictly < 24 MiB per KT; MASTER < 18 MiB):
 *      usa_pupil_workbook_KT1.pdf .. KT4 markschemes -> usa_pupil_workbook_{KT1..KT4,master}_markscheme.pdf
 *
 * Includes:
 *  - Cover Page 1 Class Discussion guidance + 6 Anchor Dates
 *  - Pages 2–3 Center-Spine Revision Timeline Mind-Map Key (8 specification nodes per KT)
 *  - Pages 4–15 Stage 1–5 Factual Crib Sheets (from public/data/stage_answers/usa.json)
 *    + Complete Paper 3 Q2 (12m Explain Why) & Q1 (4m Inference) Mark Ladders & Grade 9 WAGOLLs
 *  - Pages 16–19 Section B Capstone Mark Schemes & Grade 9 WAGOLLs (Q3a 8m, Q3b 4m, Q3c 4m, Q3d 16m+4 SPaG)
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const { PDFDocument } = require('pdf-lib');
const { USA_KEY_TOPICS_METADATA } = require('./components/usa_workbook_metadata.cjs');
const { USA_ENQUIRY_CONFIGS } = require('./components/usa_enquiry_configs.cjs');
const { USA_SECTION_B } = require('./components/usa_section_b_data.cjs');

const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_UNIT_DIR = path.join(ROOT_DIR, 'public', 'units', 'usa');
const UNIT_DIR = path.join(ROOT_DIR, 'units', 'usa');
const PDFS_DIR = path.join(ROOT_DIR, 'public', 'pdfs');

const UNIT_DATA = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'data', 'usa.json'), 'utf8'));
const STAGE_ANSWERS_JSON = JSON.parse(
  fs.readFileSync(path.join(ROOT_DIR, 'public', 'data', 'stage_answers', 'usa.json'), 'utf8'),
);
const LESSON_MAP = Object.fromEntries((UNIT_DATA.lessons || []).map((l) => [l.id, l]));

const CAPSTONE_LESSON_BY_KT = {
  KT1: 'lesson_1_4',
  KT2: 'lesson_2_4',
  KT3: 'lesson_3_4',
  KT4: 'lesson_4_4',
};

const USA_SPINE_CANVAS = {
  KT1: {
    part1Range: '1950–1957',
    part1Heading: 'Jim Crow, NAACP &amp; CORE, Brown v. Topeka &amp; Little Rock',
    spineLeft: [
      { date: 'EARLY 1950s', title: 'Jim Crow, Plessy &amp; Early Groups', kt: 'KT 1.1', leftCue: '&#9666; Plessy &amp; Southern Jim Crow', rightCue: 'Poll Taxes &amp; Literacy Tests &#9656;' },
      { date: '1909–54', title: 'NAACP Legal &amp; CORE Action', kt: 'KT 1.1', leftCue: '&#9666; Marshall &amp; Legal Defense', rightCue: 'CORE Non-Violent Protests &#9656;' },
      { date: 'MAY 1954', title: 'Brown v. Topeka Ruling', kt: 'KT 1.2', leftCue: '&#9666; Warren 9–0 Court Verdict', rightCue: '&lsquo;All Deliberate Speed&rsquo; Flaw &#9656;' },
      { date: 'SEP 1957', title: 'Little Rock Nine Crisis', kt: 'KT 1.2', leftCue: '&#9666; Faubus &amp; Guard Blockade', rightCue: '101st Airborne &amp; Lost Year &#9656;' },
    ],
    part2Range: '1954–1960',
    part2Heading: 'Montgomery Bus Boycott, SCLC &amp; Southern Massive Resistance',
    spineRight: [
      { date: '1955–56', title: 'Montgomery Bus Boycott', kt: 'KT 1.3', leftCue: '&#9666; Rosa Parks &amp; WPC Flyers', rightCue: 'MIA, MLK &amp; 381-Day Carpool &#9656;' },
      { date: '1956–57', title: 'Browder v. Gayle &amp; SCLC', kt: 'KT 1.3', leftCue: '&#9666; Supreme Court Bus Ruling', rightCue: '1957 SCLC Church Network &#9656;' },
      { date: '1954–55', title: 'White Citizens&rsquo; Councils &amp; Till', kt: 'KT 1.4', leftCue: '&#9666; Economic Firings &amp; KKK', rightCue: 'Emmett Till Murder &amp; Trial &#9656;' },
      { date: '1956–57', title: 'Southern Manifesto &amp; 1957 Act', kt: 'KT 1.4', leftCue: '&#9666; 101 Dixiecrats Sign Pledge', rightCue: 'Thurmond &amp; Weak 1957 Act &#9656;' },
    ],
  },
  KT2: {
    part1Range: '1960–1965',
    part1Heading: 'Sit-Ins, Freedom Rides, Birmingham, Selma &amp; Civil Rights Laws',
    spineLeft: [
      { date: 'FEB–APR 1960', title: 'Greensboro Sit-Ins &amp; SNCC', kt: 'KT 2.1', leftCue: '&#9666; Woolworth Four &amp; Youths', rightCue: 'Ella Baker &amp; SNCC Founded &#9656;' },
      { date: '1961–62', title: 'Freedom Rides &amp; Ole Miss', kt: 'KT 2.1', leftCue: '&#9666; Anniston Bomb &amp; ICC Order', rightCue: 'James Meredith Crisis (1962) &#9656;' },
      { date: '1963–64', title: 'Birmingham, DC &amp; 1964 Act', kt: 'KT 2.2', leftCue: '&#9666; Bull Connor &amp; 250k March', rightCue: 'LBJ Signs 1964 Rights Act &#9656;' },
      { date: '1964–65', title: 'Selma March &amp; 1965 Voting Act', kt: 'KT 2.2', leftCue: '&#9666; Freedom Summer &amp; Selma', rightCue: '1965 Voting Rights Enacted &#9656;' },
    ],
    part2Range: '1964–1975',
    part2Heading: 'Malcolm X, Black Power, Urban Riots &amp; King&rsquo;s Assassination',
    spineRight: [
      { date: '1964–66', title: 'Malcolm X &amp; Black Power', kt: 'KT 2.3', leftCue: '&#9666; Nation of Islam &amp; Pride', rightCue: 'Carmichael &amp; Meredith Walk &#9656;' },
      { date: '1966–68', title: 'Black Panthers &amp; 1968 Salute', kt: 'KT 2.3', leftCue: '&#9666; Ten-Point Plan &amp; Clinics', rightCue: 'Smith &amp; Carlos in Mexico &#9656;' },
      { date: '1965–68', title: 'Urban Riots &amp; Kerner Report', kt: 'KT 2.4', leftCue: '&#9666; Watts, Newark &amp; Detroit', rightCue: 'Kerner Blames White Racism &#9656;' },
      { date: '1966–75', title: 'Chicago, MLK Murder &amp; 1968 Act', kt: 'KT 2.4', leftCue: '&#9666; Chicago Housing &amp; Memphis', rightCue: '1968 Act &amp; Progress Limits &#9656;' },
    ],
  },
  KT3: {
    part1Range: '1954–1965',
    part1Heading: 'Domino Theory, Diem Regime, Vietcong &amp; Johnson&rsquo;s Escalation',
    spineLeft: [
      { date: '1954–56', title: 'Geneva Accords &amp; Diem Regime', kt: 'KT 3.1', leftCue: '&#9666; Dien Bien Phu &amp; Dominoes', rightCue: '17th Split &amp; Cancelled Vote &#9656;' },
      { date: '1960–63', title: 'Vietcong &amp; Strategic Hamlets', kt: 'KT 3.1', leftCue: '&#9666; NLF Formed &amp; Green Berets', rightCue: 'Buddhist Crisis &amp; Diem Coup &#9656;' },
      { date: 'AUG 1964', title: 'Gulf of Tonkin Resolution', kt: 'KT 3.2', leftCue: '&#9666; USS Maddox Torpedo Claim', rightCue: 'Congressional Blank Cheque &#9656;' },
      { date: 'FEB–MAR 1965', title: 'Rolling Thunder &amp; Da Nang', kt: 'KT 3.2', leftCue: '&#9666; Pleiku Raid &amp; Air Bombing', rightCue: '3,500 Marines &amp; US Draft &#9656;' },
    ],
    part2Range: '1965–1973',
    part2Heading: 'Guerrilla vs Conventional Tactics, Tet Offensive &amp; Vietnamization',
    spineRight: [
      { date: '1965–68', title: 'Vietcong Tunnels &amp; Guerrillas', kt: 'KT 3.3', leftCue: '&#9666; Cu Chi Tunnels &amp; Traps', rightCue: 'Ho Chi Minh Supply Trail &#9656;' },
      { date: '1965–68', title: 'US Search &amp; Destroy &amp; Defoliants', kt: 'KT 3.3', leftCue: '&#9666; Zippo Raids &amp; Body Counts', rightCue: 'Napalm &amp; Agent Orange Cost &#9656;' },
      { date: 'JAN–MAR 1968', title: '1968 Tet Offensive Shock', kt: 'KT 3.4', leftCue: '&#9666; Saigon Embassy Breached', rightCue: 'Cronkite &amp; LBJ Steps Down &#9656;' },
      { date: '1969–72', title: 'Nixon &amp; Vietnamization Policy', kt: 'KT 3.4', leftCue: '&#9666; Nixon Doctrine &amp; ARVN Aid', rightCue: 'Troop Cuts &amp; Fragging Crisis &#9656;' },
    ],
  },
  KT4: {
    part1Range: '1964–1972',
    part1Heading: 'Anti-War Movement, My Lai, Kent State &amp; The Silent Majority',
    spineLeft: [
      { date: '1965–69', title: 'Media, Draft &amp; Anti-War Wave', kt: 'KT 4.1', leftCue: '&#9666; TV Footage &amp; Draft Bias', rightCue: 'SDS Marches &amp; Card Burnings &#9656;' },
      { date: '1968–71', title: 'My Lai Massacre &amp; Kent State', kt: 'KT 4.1', leftCue: '&#9666; Lt Calley &amp; 500 Civilians', rightCue: '4 Dead at Kent &amp; Leaks &#9656;' },
      { date: 'NOV 1969', title: 'Nixon&rsquo;s Silent Majority Speech', kt: 'KT 4.2', leftCue: '&#9666; Cold War Patriotism Appeal', rightCue: 'Peace with Honour Support &#9656;' },
      { date: '1970–72', title: 'Hard Hat Riots &amp; War Hawks', kt: 'KT 4.2', leftCue: '&#9666; NYC Workers Clash Youths', rightCue: '49-State Nixon Landslide &#9656;' },
    ],
    part2Range: '1970–1975',
    part2Heading: 'Paris Peace Accords, Fall of Saigon &amp; Reasons for US Failure',
    spineRight: [
      { date: '1970–72', title: 'Cambodia, Laos &amp; Linebacker II', kt: 'KT 4.3', leftCue: '&#9666; Secret Border Incursions', rightCue: '1972 Christmas B-52 Raids &#9656;' },
      { date: 'JAN–NOV 1973', title: '1973 Paris Peace Accords', kt: 'KT 4.3', leftCue: '&#9666; Kissinger &amp; Le Duc Tho', rightCue: 'US Exit &amp; War Powers Act &#9656;' },
      { date: 'APR 1975', title: 'Fall of Saigon (April 1975)', kt: 'KT 4.4', leftCue: '&#9666; NVA Spring Assault &amp; Cuts', rightCue: 'Embassy Rooftop Evacuation &#9656;' },
      { date: '1954–75', title: 'Why the US Failed in Vietnam', kt: 'KT 4.4', leftCue: '&#9666; Guerrilla Will vs Tactics', rightCue: 'Saigon Corruption &amp; Home &#9656;' },
    ],
  },
};

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function stripTags(s) {
  return String(s ?? '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function formatProseHtml(text) {
  return String(text || '')
    .trim()
    .split(/(?:<br\s*\/?>\s*){2,}|\n\s*\n/i)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p style="margin: 0 0 8px 0;">${p.includes('<p') ? p : esc(stripTags(p))}</p>`)
    .join('\n');
}

function renderStageCribTable(lessonData, startPage) {
  const stageCribArr = (STAGE_ANSWERS_JSON.lessons && STAGE_ANSWERS_JSON.lessons[lessonData.id]) || [];
  const isThematic = lessonData.spine_mode === 'thematic';
  const rowsHtml = (lessonData.workbook_stages || [])
    .map((st, idx) => {
      const cribObj = stageCribArr[idx] || {};
      const bullets = (cribObj.passage || []).map((p) => `<li>${esc(p.bullet)}</li>`).join('');
      const badge = isThematic ? st.theme || st.date || '' : st.date || st.theme || '';
      const qText = (st.questionHeading || st.question || '').trim();
      return `
        <tr>
          <td style="width: 92px; font-weight: 800; white-space: nowrap;">Stage ${st.step || idx + 1}<div style="font-size: 0.74rem; color: #475569; font-weight: 600;">${esc(badge)}</div></td>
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

function renderEnquiryLessonMarkScheme(cfg, lessonData, ktNum, idxInKt) {
  const p1 = 4 + idxInKt * 3;
  const p2 = p1 + 1;
  const p3 = p1 + 2;
  const qs = (lessonData.exam_practice && lessonData.exam_practice.questions) || [];
  const q1 = qs.find((q) => q.type === 'inference_4m' || q.type === '4-mark') || {};
  const q2 = qs.find((q) => q.type === 'causation_12m' || q.type === '12-mark') || {};
  const bp = cfg.bottomPractice || {};
  const subTitle = (lessonData.title || cfg.title || '')
    .replace(/^(?:KT|Key Topic)\s*\d+(?:\.\d+)?\s*:?\s*/i, '')
    .trim();

  return `
    <div class="q-card">
      <div class="page-pill-row">
        <span class="page-pill">Printed Workbook pp. ${p1}–${p3}</span>
        <span class="spec-pill">KT ${ktNum}.${cfg.lessonNum} &bull; Paper 3 (1HI0/33) Enquiry</span>
      </div>
      <div class="q-title">${esc(subTitle)}</div>
      <div style="font-size: 0.86rem; color: #334155; margin-bottom: 10px;">
        <strong>Enquiry Question (Page ${p1}):</strong> ${esc(lessonData.enquiry || cfg.enquiryQuestion)}
      </div>

      ${renderStageCribTable(lessonData, p1)}

      <div class="sub-q-block">
        <div class="sub-q-header">
          <span>Pages ${p2}–${p3} &bull; Question 2: Explain Why (Causation)</span>
          <span class="tariff-chip">12 Marks (AO1: 6, AO2: 6)</span>
        </div>
        <div class="stem-line">${esc(cfg.examStem)}</div>
        <div style="font-size: 0.81rem; color: #475569; margin-bottom: 6px;">
          <strong>Stimulus bullets printed:</strong> &bull; ${esc((cfg.stimulus && cfg.stimulus[0]) || '')} &nbsp;&bull;&nbsp; ${esc((cfg.stimulus && cfg.stimulus[1]) || '')}
        </div>
        <div class="clue-box">
          <strong>Edexcel Paper 3 Q2 Tariff (12 Marks — AO1: 6, AO2: 6):</strong><br>
          &bull; <strong>Level 1 (1–3m):</strong> Simple or generalised statements about causes.<br>
          &bull; <strong>Level 2 (4–6m):</strong> Descriptive explanation with implicit causal links (capped at 5m without own knowledge beyond the two stimulus bullets).<br>
          &bull; <strong>Level 3 (7–9m):</strong> Directed causal explanation across multiple reasons supported by accurate factual detail.<br>
          &bull; <strong>Level 4 (10–12m):</strong> Coherent, sustained multi-factor explanation showing how causes interacted, integrating precise own knowledge beyond stimulus.
        </div>
        <div class="model-box">
          <div class="wagoll-label">Grade 9 Model Essay (12 / 12 Marks):</div>
          ${formatProseHtml(q2.model || '')}
        </div>
      </div>

      <div class="sub-q-block" style="margin-top: 12px;">
        <div class="sub-q-header">
          <span>Page ${p3} &bull; ${esc(bp.badge || 'Question 1')}: ${esc(bp.title || 'Inference from Source')}</span>
          <span class="tariff-chip">4 Marks (AO3)</span>
        </div>
        <div class="stem-line">${esc(bp.questionStem || q1.question || '')}</div>
        ${
          bp.sourceExcerpt
            ? `<div style="font-size: 0.80rem; color: #475569; margin-bottom: 6px; font-style: italic;">
                 <strong>Printed Source (${esc(bp.sourceAttribution || 'Contemporary Source')}):</strong> ${esc(stripTags(bp.sourceExcerpt))}
               </div>`
            : ''
        }
        <div class="clue-box">
          <strong>Edexcel Paper 3 Q1 Tariff (4 Marks — 2 &times; (1m Valid Inference + 1m Supporting Detail)):</strong><br>
          Award 1 mark for each distinct deduction going beyond surface paraphrase (max 2), plus 1 mark for each matching verbatim quote or precise visual/textual detail supporting it (max 2). Never award credit for quoting without stating an inference.
        </div>
        <div class="model-box">
          <div class="wagoll-label">Grade 9 Model Answer (4 / 4 Marks):</div>
          ${formatProseHtml(q1.model || '')}
        </div>
      </div>
    </div>`;
}

function renderTimelineKeySection(ktId, ktNum, ktMeta) {
  const spineCfg = USA_SPINE_CANVAS[ktId];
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
    <div class="q-card" style="border-color: #0284c7;">
      <div class="page-pill-row">
        <span class="page-pill" style="background: #0284c7;">Printed Workbook Pages 2–3 &bull; Chronology Mind-Map Key</span>
        <span class="spec-pill">Key Topic ${ktNum}: ${esc(ktMeta.title)} (${esc(ktMeta.dateRange)})</span>
      </div>
      <div class="q-title">Teacher Key &bull; Pages 2–3 Specification Spine &amp; Mind-Map Branches</div>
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

function renderSectionBCapstoneMarkScheme(ktId, ktNum) {
  const sb = USA_SECTION_B[ktId];
  const capLessonId = CAPSTONE_LESSON_BY_KT[ktId];
  const capLesson = LESSON_MAP[capLessonId];
  if (!capLesson) throw new Error(`Missing capstone lesson ${capLessonId}`);
  const qs = (capLesson.exam_practice && capLesson.exam_practice.questions) || [];
  const q3a = qs.find((q) => q.type === 'utility_8m') || {};
  const q3b = qs.find((q) => q.type === 'interp_diff_4m') || {};
  const q3c = qs.find((q) => q.type === 'interp_why_4m') || {};
  const q3d = qs.find((q) => q.type === 'verdict_16m') || {};

  return `
    <div class="q-card" style="border-color: #0f284e;">
      <div class="page-pill-row">
        <span class="page-pill" style="background: #0f284e;">Printed Workbook Pages 16–19 &bull; Section B Capstone Key</span>
        <span class="spec-pill">Key Topic ${ktNum} Assessment &bull; Linked Digital Capstone: ${esc(capLessonId)}</span>
      </div>
      <div class="q-title">Section B Capstone Mark Scheme &amp; Grade 9 WAGOLLs (32 Marks + 4 SPaG)</div>
      <div style="font-size: 0.85rem; color: #334155; margin-bottom: 10px;">
        <strong>Enquiry Focus:</strong> ${esc(sb.enquiryTopic)} &bull; Audio tours for Sources B &amp; C live in Digital Hub Lesson <code>${esc(capLessonId)}</code>.
      </div>

      <div class="sub-q-block">
        <div class="sub-q-header">
          <span>Pages 16–17 &bull; Question 3(a): Source Utility (Sources B &amp; C)</span>
          <span class="tariff-chip">8 Marks (AO3 Source Evaluation)</span>
        </div>
        <div class="stem-line">${esc(sb.q3a.stem)}</div>
        <div style="font-size: 0.80rem; color: #475569; margin-bottom: 6px;">
          <strong>Printed Sources:</strong> Source B (<em>${esc(sb.sourceB.heading)}</em>) &amp; Source C (<em>${esc(sb.sourceC.heading)}</em>)
        </div>
        <div class="clue-box">
          <strong>Edexcel Paper 3 Q3(a) Utility Tariff (8 Marks — AO3):</strong><br>
          &bull; <strong>Level 1 (1–2m):</strong> Simple judgements on utility from surface content or undeveloped provenance statements.<br>
          &bull; <strong>Level 2 (3–5m):</strong> Reasoned judgements supported by content OR provenance evaluation with some contextual knowledge.<br>
          &bull; <strong>Level 3 (6–8m):</strong> Sustained evaluation of <strong>BOTH Sources B and C</strong> for the enquiry, balancing Content + Provenance (Nature, Origin, Purpose) + Contextual Knowledge. Note: Do not dismiss propaganda/partisan bias—explain what its motive reveals.
        </div>
        <div class="model-box">
          <div class="wagoll-label">Grade 9 Model Answer (8 / 8 Marks):</div>
          ${formatProseHtml(q3a.model || '')}
        </div>
      </div>

      <div class="sub-q-block" style="margin-top: 12px;">
        <div class="sub-q-header">
          <span>Page 17 &bull; Question 3(b): Main Difference Between Interpretations 1 &amp; 2</span>
          <span class="tariff-chip">4 Marks (AO4)</span>
        </div>
        <div class="stem-line">${esc(sb.q3b.stem)}</div>
        <div class="clue-box">
          <strong>Edexcel Paper 3 Q3(b) Tariff (4 Marks — AO4):</strong><br>
          &bull; <strong>Level 1 (1–2m):</strong> Identifies a surface detail difference or supports only one interpretation.<br>
          &bull; <strong>Level 2 (3–4m):</strong> Explains ONE fundamental difference in overall view/argument AND backs BOTH Interpretation 1 and Interpretation 2 with exact quotes or details.
        </div>
        <div class="model-box">
          <div class="wagoll-label">Grade 9 Model Answer (4 / 4 Marks):</div>
          ${formatProseHtml(q3b.model || '')}
        </div>
      </div>

      <div class="sub-q-block" style="margin-top: 12px;">
        <div class="sub-q-header">
          <span>Page 18 &bull; Question 3(c): Why Interpretations 1 &amp; 2 Give Different Views</span>
          <span class="tariff-chip">4 Marks (AO4)</span>
        </div>
        <div class="stem-line">${esc(sb.q3c.stem)}</div>
        <div class="clue-box">
          <strong>Edexcel Paper 3 Q3(c) Tariff (4 Marks — AO4):</strong><br>
          Valid reasons include: historians placed different weight on Sources B &amp; C (match Int 1 to one source and Int 2 to the other), asked different historical questions, or wrote from different hindsight/focuses. Back the link with brief quotes from both interpretations and sources for 4/4.
        </div>
        <div class="model-box">
          <div class="wagoll-label">Grade 9 Model Answer (4 / 4 Marks):</div>
          ${formatProseHtml(q3c.model || '')}
        </div>
      </div>

      <div class="sub-q-block" style="margin-top: 12px;">
        <div class="sub-q-header">
          <span>Pages 18–19 &bull; Question 3(d): Evaluative Essay on Interpretations</span>
          <span class="tariff-chip">16 Marks (AO4) + 4 SPaG = 20 Marks</span>
        </div>
        <div class="stem-line">${esc(sb.q3d.stem)}</div>
        <div class="clue-box">
          <strong>Edexcel Paper 3 Q3(d) Tariff (16 Marks + 4 SPaG):</strong><br>
          &bull; <strong>Level 1 (1–4m):</strong> Simple agreement/disagreement using generalised statements.<br>
          &bull; <strong>Level 2 (5–8m):</strong> Explains agreement/disagreement by selecting points from the extracts with limited own knowledge.<br>
          &bull; <strong>Level 3 (9–12m):</strong> Evaluates both interpretations using accurate contextual knowledge to reach a supported judgement.<br>
          &bull; <strong>Level 4 (13–16m):</strong> Sustained, criteria-led evaluation judging both interpretations side-by-side with precise own knowledge and an explicit verdict.<br>
          &bull; <strong>SPaG (0–4m):</strong> Threshold (1m) &bull; Intermediate (2–3m) &bull; High performance with specialist historical terminology (4m).
        </div>
        <div class="model-box">
          <div class="wagoll-label">Grade 9 Evaluative Essay WAGOLL (16 / 16 + 4 SPaG):</div>
          ${formatProseHtml(q3d.model || '')}
        </div>
      </div>
    </div>`;
}

function renderKtMarkSchemeBody(ktId) {
  const ktMeta = USA_KEY_TOPICS_METADATA[ktId];
  const ktNum = ktMeta.keyTopicNum;
  const cfgs = USA_ENQUIRY_CONFIGS[ktId] || [];

  const anchorRows = (ktMeta.milestones || [])
    .map((m) => `<tr><td style="font-weight: 800; width: 145px; white-space: nowrap;">${esc(m.date)}</td><td><strong>${esc(m.title)}:</strong> ${esc(m.text)}</td></tr>`)
    .join('\n');

  let out = `
    <div class="banner">
      <div style="font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.08em; color: #bfdbfe; font-weight: 800;">
        The History Revision Hub &bull; Page-Matched Teacher Mark Scheme, Stage Cribs &amp; Grade 9 WAGOLLs
      </div>
      <h1 style="margin: 5px 0 4px 0; font-size: 1.42rem;">
        Key Topic ${ktNum}: ${esc(ktMeta.title)}
      </h1>
      <div style="font-size: 0.88rem; color: #eff6ff;">
        Matches 20-Page Printed Pupil Workbook Page-for-Page (Pages 1–20) &bull; Pearson Edexcel GCSE History Paper 3 (Option 33 / 1HI0/33)
      </div>
    </div>

    <div class="q-card" style="padding: 13px 18px;">
      <div class="page-pill-row">
        <span class="page-pill" style="background: #334155;">Printed Front Cover (p.1) &amp; Back Cover (p.20)</span>
        <span class="spec-pill">${esc(ktMeta.heroImage.title)} (${esc(ktMeta.heroImage.date)})</span>
      </div>
      <div style="font-size: 0.87rem; line-height: 1.52; margin-bottom: 10px;">
        <strong>Cover Class Discussion Focus:</strong> <em>${esc(ktMeta.heroImage.hingeQuestion || ktMeta.heroImage.caption)}</em>
      </div>
      <table class="level-table">
        <thead><tr><th>Anchor Date (p.20)</th><th>Core Specification Event to Know Cold</th></tr></thead>
        <tbody>${anchorRows}</tbody>
      </table>
    </div>
  `;

  out += renderTimelineKeySection(ktId, ktNum, ktMeta);

  cfgs.forEach((cfg, idxInKt) => {
    const lessonData = LESSON_MAP[cfg.id];
    if (!lessonData) throw new Error(`Missing lesson data for ${cfg.id}`);
    out += renderEnquiryLessonMarkScheme(cfg, lessonData, ktNum, idxInKt);
  });

  out += renderSectionBCapstoneMarkScheme(ktId, ktNum);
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
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap');
    * { box-sizing: border-box; font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; }
    body { margin: 0 auto; padding: 22px; background: #f8fafc; color: #0f172a; max-width: 940px; }
    .banner { background: linear-gradient(135deg, #0f284e 0%, #1d4ed8 100%); color: #ffffff; padding: 20px 24px; border-radius: 10px; margin-bottom: 18px; }
    .q-card { background: #ffffff; border: 1.5px solid #cbd5e1; border-radius: 8px; padding: 16px 18px; margin-bottom: 16px; }
    .page-pill-row { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 8px; }
    .page-pill { background: #0f172a; color: #ffffff; font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; padding: 3px 9px; border-radius: 4px; }
    .spec-pill { background: #f1f5f9; color: #334155; border: 1px solid #cbd5e1; font-size: 0.72rem; font-weight: 700; padding: 2px 8px; border-radius: 4px; }
    .q-title { font-weight: 800; font-size: 1.08rem; color: #0f172a; margin-bottom: 5px; }
    .sub-q-block { border-top: 1px solid #e2e8f0; padding-top: 10px; }
    .sub-q-header { display: flex; justify-content: space-between; align-items: center; font-size: 0.80rem; font-weight: 800; color: #1d4ed8; text-transform: uppercase; margin-bottom: 4px; gap: 8px; flex-wrap: wrap; }
    .tariff-chip { background: #eff6ff; color: #1e3a8a; border: 1px solid #bfdbfe; padding: 1px 7px; border-radius: 4px; font-size: 0.71rem; font-weight: 700; text-transform: none; }
    .stem-line { font-weight: 700; font-size: 0.92rem; color: #0f172a; margin-bottom: 7px; line-height: 1.38; }
    .clue-box { background: #f0f9ff; border-left: 4px solid #0284c7; padding: 8px 11px; border-radius: 4px; font-size: 0.80rem; line-height: 1.45; margin-bottom: 8px; color: #1e293b; }
    .model-box { background: #f8fafc; border: 1px solid #cbd5e1; padding: 11px 13px; border-radius: 6px; font-size: 0.87rem; line-height: 1.56; color: #0f172a; }
    .wagoll-label { font-size: 0.76rem; font-weight: 800; text-transform: uppercase; color: #1e3a8a; margin-bottom: 4px; letter-spacing: 0.03em; }
    .level-table { width: 100%; border-collapse: collapse; margin-top: 6px; font-size: 0.79rem; line-height: 1.42; }
    .level-table th, .level-table td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; vertical-align: top; }
    .level-table th { background: #f1f5f9; color: #0f172a; font-weight: 800; }
    .print-btn { background: #1d4ed8; color: #ffffff; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-weight: 700; font-size: 0.85rem; }
    @page { size: A4 portrait; margin: 11mm; }
    @media print {
      .no-print { display: none !important; }
      body { padding: 0; background: #ffffff; max-width: none; }
      .banner { break-inside: avoid; page-break-inside: avoid; }
      .sub-q-block { break-inside: avoid; page-break-inside: avoid; }
    }
  </style>
</head>
<body>
  <div class="no-print" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px;">
    <a href="/?unit=usa&view=lessons" style="color: #1d4ed8; text-decoration: none; font-weight: 700; font-size: 0.9rem;">&larr; Back to The USA 1954–75 Hub</a>
    <button class="print-btn" onclick="window.print()">Print Teacher Mark Scheme &amp; WAGOLLs</button>
  </div>
  ${innerBodyHtml}
  <footer style="margin-top: 22px; padding-top: 10px; border-top: 1px solid #cbd5e1; font-size: 0.73rem; color: #64748b; text-align: center; line-height: 1.5;">
    Edexcel and Pearson Edexcel are registered trademarks of Pearson Education Limited. The History Revision Hub is an independent educational publisher and is not affiliated with, endorsed by, or approved by Pearson Education Limited. All practice questions, stage cribs, mark-scheme ladders, and model answers are original works authored by The History Revision Hub.
  </footer>
</body>
</html>`;
}

async function run() {
  fs.mkdirSync(PUBLIC_UNIT_DIR, { recursive: true });
  fs.mkdirSync(UNIT_DIR, { recursive: true });
  fs.mkdirSync(PDFS_DIR, { recursive: true });

  const ktIds = ['KT1', 'KT2', 'KT3', 'KT4'];
  const masterBodies = [];
  const ktPdfPaths = [];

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
        `Teacher Mark Scheme & WAGOLLs — The USA 1954–75 ${ktId} Workbook`,
        bodyHtml,
      );
      const pubMsPath = path.join(PUBLIC_UNIT_DIR, `workbook_markscheme_${ktId}.html`);
      const unitMsPath = path.join(UNIT_DIR, `workbook_markscheme_${ktId}.html`);
      fs.writeFileSync(pubMsPath, msHtml, 'utf8');
      fs.writeFileSync(unitMsPath, msHtml, 'utf8');

      const pdfPath = path.join(PDFS_DIR, `usa_pupil_workbook_${ktId}_markscheme.pdf`);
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

      const szMiB = fs.statSync(pdfPath).size / (1024 * 1024);
      if (szMiB >= 24) {
        throw new Error(`❌ Mark Scheme PDF ${ktId} exceeded 24 MiB (${szMiB.toFixed(2)} MiB)!`);
      }
      ktPdfPaths.push(pdfPath);
      console.log(`✅ Compiled USA Mark Scheme ${ktId} (${szMiB.toFixed(2)} MiB) -> ${pdfPath}`);
    }
  } finally {
    await browser.close();
  }

  const masterMsHtml = wrapMarkSchemeHtml(
    'Complete Teacher Mark Scheme & WAGOLLs — The USA 1954–75 (KT1–KT4)',
    masterBodies.join('\n<div style="page-break-before: always; break-before: page;"></div>\n'),
  );
  const pubMasterMs = path.join(PUBLIC_UNIT_DIR, 'workbook_markscheme_MASTER.html');
  const unitMasterMs = path.join(UNIT_DIR, 'workbook_markscheme_MASTER.html');
  fs.writeFileSync(pubMasterMs, masterMsHtml, 'utf8');
  fs.writeFileSync(unitMasterMs, masterMsHtml, 'utf8');

  const mergedMs = await PDFDocument.create();
  for (const p of ktPdfPaths) {
    const doc = await PDFDocument.load(fs.readFileSync(p));
    const copied = await mergedMs.copyPages(doc, doc.getPageIndices());
    copied.forEach((pg) => mergedMs.addPage(pg));
  }
  const masterPdfPath = path.join(PDFS_DIR, 'usa_pupil_workbook_master_markscheme.pdf');
  const masterBytes = await mergedMs.save({ useObjectStreams: true });
  const tmpMaster = `${masterPdfPath}.tmp.${process.pid}`;
  fs.writeFileSync(tmpMaster, masterBytes);
  try { fs.unlinkSync(masterPdfPath); } catch (_) {}
  fs.renameSync(tmpMaster, masterPdfPath);
  const masterMiB = masterBytes.length / (1024 * 1024);
  if (masterMiB >= 18) {
    throw new Error(`❌ Master Mark Scheme PDF exceeded 18 MiB (${masterMiB.toFixed(2)} MiB)!`);
  }
  console.log(
    `✅ Merged USA Master Mark Scheme (${mergedMs.getPageCount()} pages, ${masterMiB.toFixed(2)} MiB) -> ${masterPdfPath}`,
  );
}

if (require.main === module) {
  run().catch((err) => {
    console.error('❌ Fatal error in USA mark scheme generator:', err);
    process.exit(1);
  });
}

module.exports = { run };
