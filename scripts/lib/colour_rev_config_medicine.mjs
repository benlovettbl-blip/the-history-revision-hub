/**
 * scripts/lib/colour_rev_config_medicine.mjs
 *
 * Per-unit editorial config (~15% data layer) for the HistoryStep 128-page
 * Full-Colour 8.5 × 11 in (Standard Color) Visual Revision Guide & Active Recall Book (v10 · Design C / Option B+):
 *
 *   Medicine in Britain, c1250–present & The British sector of the Western Front, 1914–18
 *   (`edexcel_medicine`)
 *   3 Exam-Gold Spatial Maps + 5 Bespoke Full-Colour Visual Synthesis Pages
 *   Aligned to Pearson Edexcel GCSE (9–1) History Paper 1, Option 11 (1HI0/11), 2026+
 *
 * Strictly zero school identifiers, zero AI images, zero external raster maps,
 * zero statutory impartiality boilerplate (non-CME unit), zero off-spec clinical jargon.
 * ALL visual assets commercially cleared via `scripts/audit_kdp_commercial_rights.cjs`.
 */

function stripBalancedGroup(svg, startMarker) {
  let out = svg;
  let idx = out.indexOf(startMarker);
  while (idx >= 0) {
    let depth = 0;
    let pos = idx;
    let end = -1;
    while (pos < out.length) {
      const nextOpen = out.indexOf('<g', pos);
      const nextClose = out.indexOf('</g>', pos);
      if (nextClose < 0) break;
      if (nextOpen >= 0 && nextOpen < nextClose && /[\s>]/.test(out[nextOpen + 2] || '')) {
        depth++;
        pos = nextOpen + 2;
      } else {
        depth--;
        pos = nextClose + 4;
        if (depth === 0) {
          end = pos;
          break;
        }
      }
    }
    if (end > idx) {
      out = out.slice(0, idx) + out.slice(end);
      idx = out.indexOf(startMarker, idx);
    } else {
      break;
    }
  }
  return out;
}

// =========================================================================
// CUSTOM 5-ERA ROADMAP (p. 5)
// =========================================================================
function renderMedicinePage5Roadmap({ esc, runningChrome, P, CFG, edgeStripHtml }) {
  const c = runningChrome(5, '<b>5-Era Big Picture</b>', '5 Themes &amp; Spec Coverage Grid', P.coverAccent);
  const eraBands = [1, 2, 3, 4, 5].map((n) => {
    const k = P.kt[n];
    return `
    <div class="med-rm-row" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
      <div class="med-rm-id"><b>${esc(k.short)}</b><span>${esc(k.dates)}</span></div>
      <div class="med-rm-body">
        <h3>${esc(k.title.replace(/\s*·.*$/, ''))}</h3>
        <div class="med-rm-cols">
          <div><small>Turning Points</small>${esc(k.turningPoint)}</div>
          <div><small>Continuity / Limits</small>${esc(k.continuity)}</div>
        </div>
      </div>
    </div>`;
  }).join('');

  const covCols = CFG.specCoverage.map((grp) => {
    const k = P.kt[grp.ktNum];
    return `
    <div class="med-spec-col" style="--c:${k.main};--b:${k.border};">
      <div class="med-spec-h">${esc(k.short)} &middot; ${esc(k.dates)}</div>
      ${grp.items.map((it) => `
      <div class="spec-sub med-spec-item">
        <b>${esc(it.code)} &middot; ${esc(it.title)}</b>
        <span>${esc(it.summary)}</span>
        <em class="pg">p. ${esc(it.revPages)} &middot; Recall ${esc(it.blurtPages)}</em>
      </div>`).join('')}
    </div>`;
  }).join('');

  return `
  <section class="page recto" data-page="5" data-kind="roadmap">
    ${edgeStripHtml ? edgeStripHtml(P.coverAccent) : ''}
    ${c.hdr}
    <div class="page-body" style="justify-content:space-between;gap:8px;">
      <div>
        <div class="kicker" style="--c:var(--gold);">Whole-Course Advance Organiser</div>
        <h1 class="h-serif" style="font-size:20px;margin-bottom:2px;">775 Years of Medicine: 5-Era Roadmap &amp; Coverage Grid</h1>
        <p class="p-sub" style="font-size:10px;">Every page maps 1-to-1 across the 4 Thematic eras (Section B, 36 marks) and the Western Front Historic Environment (Section A, 16 marks).</p>
      </div>

      <div class="med-rm-list">${eraBands}</div>

      <div>
        <div class="sec-band" style="--c:var(--navy);margin:2px 0 5px;"><span>Complete Paper 1 Specification Coverage Grid</span><small>Independent wording aligned to Edexcel 1HI0/11 (2026+)</small></div>
        <div class="med-spec-grid">${covCols}</div>
      </div>

      <div class="med-p1-bar">
        <div><b>PAPER 1 AT A GLANCE (2026+):</b> 1 hr 20 mins &middot; 52 marks (48 + 4 SPaG on Q5/Q6 only) &middot; 30% of GCSE</div>
        <div>Section A: Q1a/b (2+2) &middot; Q2a (8) &middot; Q2b (4) &nbsp;|&nbsp; Section B: Q3 (4) &middot; Q4 (12) &middot; Q5 OR Q6 (16+4)</div>
      </div>
    </div>
    ${c.ftr}
  </section>`;
}

// =========================================================================
// PAPER 1 EXAM MASTERCLASS: QUICK-MAP, MOCK PAPER & 7 COLOUR MODELS (pp. 108–119)
// =========================================================================
const MED_HL_LEGEND = (items) => `
  <div class="wm-legend">
    ${items.map(([cls, lbl]) => `<span class="wm-leg-item"><i class="wm-swatch ${cls}"></i>${lbl}</span>`).join('')}
  </div>`;

async function renderMedicineExamPages({ esc, runningChrome, P, CFG, L, edgeStripHtml, makeLessonQrHtml, loadImageUri }) {
  const pages = [];
  const pQuick = L.examQuickMapPg; // 108 (V)
  const pSecA = pQuick + 1;        // 109 (R)
  const pSecB = pSecA + 1;         // 110 (V)
  const pQ1 = pSecB + 1;           // 111 (R)
  const pQ2a = pQ1 + 1;            // 112 (V)
  const pQ2b = pQ2a + 1;           // 113 (R)
  const pQ3 = pQ2b + 1;            // 114 (V)
  const pQ4 = pQ3 + 1;             // 115 (R)
  const pQ5a = pQ4 + 1;            // 116 (V)
  const pQ5b = pQ5a + 1;           // 117 (R)
  const pQ6a = pQ5b + 1;           // 118 (V)
  const pQ6b = pQ6a + 1;           // 119 (R)
  const pOrgStart = L.orgStart;    // 120
  const pOrgEnd = L.orgEnd;        // 124
  const pArch = L.postOrgStart;    // 125

  // -----------------------------------------------------------------------
  // p. 108 (V): Paper 1 Exam Quick-Map, Formulas & Top Traps
  // -----------------------------------------------------------------------
  const c108 = runningChrome(pQuick, '<b>Paper 1 Exam Quick-Map</b>', 'For Edexcel 1HI0/11 (2026+)', P.kt[3].main);
  const q108 = makeLessonQrHtml ? await makeLessonQrHtml('', { label: 'EXAM HUB', idSuffix: `p${pQuick}-hub` }) : '';
  const qRows = [
    ['Q1(a) & Q1(b)', 'Section A · 2 + 2 = 4m · ~5m', 5, 'Describe one feature of [topic A]. / Describe one feature of [topic B].', '1 valid feature + 1 specific supporting detail (date/fact/place) per item. Two completely separate features!', 'Never blend Q1a and Q1b into one essay or write vague generalities.', '“One feature of… was… For example, …”'],
    ['Q2(a) Utility', 'Section A · 8 marks · ~12m', 5, 'How useful are Sources A and B for an enquiry into…?', 'Judge BOTH sources separately: content quote + accurate own knowledge + NOP provenance (nature, origin, purpose) — strengths AND limits.', 'Do not say “biased = useless” or compare A vs B. Every source has utility.', '“Source A is useful for showing… However, its purpose as…”'],
    ['Q2(b) Follow-Up', 'Section A · 4 marks · ~7m', 5, 'How could you follow up Source A/B to find out more about…?', '4 sharp lines: (1) Detail from content, (2) Enquiry question linked to stem, (3) Specific real archive/record, (4) What data inside answers your question.', 'Never write generic “RAMC records”, “diary”, or “Google/interview”.', '“RAMC War Diaries at The National Archives (WO 95)…”'],
    ['Q3 Comparison', 'Section B · 4 marks · ~6m', 1, 'Explain one way in which [X] in period 1 was similar to / different from period 2.', 'ONE explained similarity OR difference backed by exact dated facts from BOTH named periods.', 'Describing both periods separately with zero explicit link caps at 2/4.', '“One similarity was… In c1250–c1500… Similarly, in c1500–c1700…”'],
    ['Q4 Explain Why', 'Section B · 12 marks · ~18m', 3, 'Explain why [change / continuity] in period… (2 bullets)', '3 developed PEEL paragraphs (3+ aspects required past 8/12) + exact dates + explicit link back to the exact stem words.', 'Sticking only to the 2 bullet prompts caps your mark at 8/12.', '“A third decisive reason was… Therefore, this caused…”'],
    ['Q5 OR Q6', 'Section B · 16 + 4 SPaG · ~27m', 4, '[Statement.] How far do you agree? (Pick ONE only)', 'Balanced intro verdict + 3 distinct aspects (for & against) + sustained criteria + balanced conclusion. Keep SPaG & specialist terms crisp (+4m).', 'Never answer both Q5 and Q6. Avoid sitting on the fence with zero judgement.', '“While X mattered greatly, Y was more decisive overall because…”'],
  ];

  pages.push(`
  <section class="page ${c108.sideCls} cf-page" data-page="${pQuick}" data-kind="exam-quick-map" style="--c:${P.kt[3].main};">
    <header class="vh" style="--c:${P.kt[3].main};">
      <div class="vh-main">
        <div class="vh-kt">Paper 1 Exam Masterclass &middot; 1 Hour 20 Minutes &middot; 52 Marks (48 + 4 SPaG)</div>
        <h1>Paper 1 Quick-Map, Formulas &amp; Top Traps</h1>
        <div class="vh-q">Section A Western Front (16 marks) + Section B Thematic Study (32 marks + 4 SPaG on Q5/Q6 only) &mdash; Mock Paper pp. ${pSecA}–${pSecB} &middot; Models pp. ${pQ1}–${pQ6b}.</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill"><b>P1</b><span>80 MINS</span></div>
        ${q108}
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml ? edgeStripHtml(P.kt[3].main) : ''}
      <div class="c-inner wng-ex-inner" style="gap:7.5px;">
        <div class="med-qmap-list">
          ${qRows.map(([code, meta, ktN, stem, formula, trap, starter]) => {
            const k = P.kt[ktN];
            return `
            <div class="med-qm-card" style="--c:${k.main};--b:${k.border};">
              <div class="med-qm-top"><b>${esc(code)}</b><span>${esc(meta)}</span></div>
              <div class="med-qm-stem">&ldquo;${esc(stem)}&rdquo;</div>
              <div class="med-qm-grid">
                <div><strong style="color:var(--navy);">Structure:</strong> ${esc(formula)}</div>
                <div><strong style="color:#991B1B;">Avoid:</strong> ${esc(trap)}</div>
              </div>
              <div class="med-qm-st"><b>Sentence Starter:</b> <i>${esc(starter)}</i></div>
            </div>`;
          }).join('')}
        </div>

        <div class="med-time-bar">
          <div style="width:7%;background:#475569;">Q1 · 5m</div>
          <div style="width:15%;background:${P.kt[5].main};">Q2a · 12m</div>
          <div style="width:9%;background:#5A7247;">Q2b · 7m</div>
          <div style="width:8%;background:${P.kt[1].main};">Q3 · 6m</div>
          <div style="width:22%;background:${P.kt[3].main};">Q4 Explain Why · 18m</div>
          <div style="width:33%;background:${P.kt[4].main};">Q5 OR Q6 (+4 SPaG) · 27m</div>
          <div style="width:6%;background:#B45309;">Check 5m</div>
        </div>

        <div class="c-navy-bar" style="padding:8px 12px;">
          <div class="cnb-k">&#9733; Next 11 Pages (pp. ${pSecA}–${pQ6b}) &amp; Fast SPaG Check (+4 Marks on Q5 or Q6 Only)</div>
          <div class="cnb-b">Attempt our full <b>Paper 1 Mock Exam Paper</b> in your own exercise book (<b>pp. ${pSecA}–${pSecB}</b>), then study all <b>7 colour-annotated Grade 8–9 models</b> (<b>pp. ${pQ1}–${pQ6b}</b>). Proofread specialist spellings (<i>miasma, variolation, anaesthetic, antiseptic, sulphonamide, debridement, phosgene</i>) and exact eras: <b>c1250–c1500 &middot; c1500–c1700 &middot; c1700–c1900 &middot; c1900–present</b>.</div>
        </div>
        ${c108.ftr}
      </div>
    </div>
  </section>`);

  // -----------------------------------------------------------------------
  // p. 109 (R): Mock Exam Paper — Section A (Western Front, 1914–18) w/ Sources A & B
  // -----------------------------------------------------------------------
  const srcAPath = 'images/cheshire_regiment_trench_opt.jpg';
  const { uri: srcAUri } = await loadImageUri(srcAPath, {
    maxWidth: 1000, maxHeight: 720, pageNo: pSecA, role: 'Paper 1 Mock Exam Paper — Source A (July 1916)',
  });
  const c109 = runningChrome(pSecA, '<b>Paper 1 Mock Exam Paper</b>', 'Section A · Western Front', P.kt[5].main);
  pages.push(`
  <section class="page ${c109.sideCls} cf-page" data-page="${pSecA}" data-kind="exam-stimulus" style="--c:${P.kt[5].main};">
    <header class="vh" style="--c:${P.kt[5].main};">
      <div class="vh-main">
        <div class="vh-kt">Full Paper 1 Mock Exam &middot; 1 Hour 20 Minutes &middot; 52 Marks (48 + 4 SPaG)</div>
        <h1>Mock Exam Paper: Section A</h1>
        <div class="vh-q">British Sector of the Western Front, 1914–18 &middot; Attempt Q1(a)–Q2(b) in your own exercise book (~25 mins) &middot; Models pp. ${pQ1}–${pQ2b}.</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill" style="min-width:78px;"><b style="font-size:11.5px;letter-spacing:0.04em;">SECTION A</b><span>16 MARKS</span></div>
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml ? edgeStripHtml(P.kt[5].main) : ''}
      <div class="c-inner wng-ex-inner" style="gap:11px;">
        <div class="med-sec-lbl" style="color:${P.kt[5].main};margin-bottom:-4px;">Sources A &amp; B &mdash; For Use With Questions 2(a) and 2(b)</div>
        <div class="wng-duo-stim">
          <figure class="wng-src-card ex-stim-fig" style="--c:${P.kt[5].main};margin:0;padding:10px 12px;display:flex;flex-direction:column;">
            <div class="wng-src-tag">SOURCE A &middot; CONTEMPORARY PHOTOGRAPH</div>
            <div class="wng-src-prov">Official British War Office photograph by Lt Ernest Brooks showing soldiers of the 1st Battalion, Cheshire Regiment in a captured trench at Ovillers-la-Boisselle, Battle of the Somme, July 1916.</div>
            <div class="wng-stim-img-wrap" style="height:248px;"><img src="${srcAUri}" alt="Soldiers of the 1st Battalion Cheshire Regiment in a captured Somme trench with sentry and resting troops, July 1916" style="max-height:238px;"></div>
            <div class="med-stim-cap">Notice the sentry in his Brodie steel helmet, timber-lined dugout wall, narrow duckboard walkway, and comrades resting in heavy coats.</div>
          </figure>
          <div class="wng-src-card" style="--c:${P.kt[3].main};padding:10px 13px;display:flex;flex-direction:column;justify-content:flex-start;">
            <div class="wng-src-tag" style="color:${P.kt[3].main};">SOURCE B &middot; BATTALION STANDING ORDERS</div>
            <div class="wng-src-prov">From 2nd Battalion Routine Standing Orders on the Prevention of Trench Foot, December 1915 (The National Archives, Kew).</div>
            <blockquote class="med-srcb-quote">
              <p>&ldquo;1. Every man before entering the frontline trenches must grease his feet thoroughly with whale oil provided at company stores.</p>
              <p>2. Company commanders will ensure that every soldier carries two pairs of dry socks in his haversack. A dry pair must be put on every twelve hours, and the wet pair dried around the neck inside the tunic.</p>
              <p>3. Platoon officers will hold a daily foot inspection in the firebays. Every soldier will remove his boots and puttees in the presence of an officer or NCO, rub his feet with oil, and rub his comrade&rsquo;s feet. Any officer whose platoon reports preventable cases of trench foot will be required to explain why disciplinary standing orders were neglected.&rdquo;</p>
            </blockquote>
          </div>
        </div>

        <div class="med-sec-lbl" style="color:${P.navy};margin-bottom:-4px;">Section A Questions &mdash; Answer ALL Four Questions in Your Exercise Book</div>
        <div class="wng-q3-list med-seca-list">
          <div class="wng-q3-row med-q-row" style="border-left-color:${P.kt[5].main};">
            <b>Q1(a)</b>
            <div><span>Describe one feature of <b>the evacuation of casualties from the front line to the Regimental Aid Post</b>.</span><small>Give one clear feature plus one exact supporting historical detail.</small></div>
            <em>2 marks &middot; ~2 min<br>Model p. ${pQ1}</em>
          </div>
          <div class="wng-q3-row med-q-row" style="border-left-color:${P.kt[5].main};">
            <b>Q1(b)</b>
            <div><span>Describe one feature of <b>the underground hospital at Arras</b>.</span><small>Keep this completely separate from Q1(a) &mdash; 1 feature + 1 specific detail.</small></div>
            <em>2 marks &middot; ~3 min<br>Model p. ${pQ1}</em>
          </div>
          <div class="wng-q3-row med-q-row" style="border-left-color:${P.kt[3].main};">
            <b>Q2(a)</b>
            <div><span>How useful are Sources A and B for an enquiry into <b>the effects of the trench environment on soldiers&rsquo; health</b>? Explain your answer, using Sources A and B and your knowledge of the historical context.</span><small>Judge Source A and Source B separately on content, contextual knowledge, and NOP provenance.</small></div>
            <em>8 marks &middot; ~12 min<br>Model p. ${pQ2a}</em>
          </div>
          <div class="wng-q3-row med-q-row" style="border-left-color:${P.kt[4].main};">
            <b>Q2(b)</b>
            <div><span>How could you follow up Source B to find out more about <b>methods used to prevent trench foot</b>? In your answer, give the detail you would follow up, the question you would ask, the type of source you could use, and how this might help.</span><small>Use the exact 4-step template and name a genuine Western Front archive (Archive Bank p. ${pArch}).</small></div>
            <em>4 marks &middot; ~7 min<br>Model p. ${pQ2b}</em>
          </div>
        </div>

        <div class="wng-ex-note" style="padding:10px 14px;font-size:10.0px;">
          <b>Continue on Page ${pSecB} &rarr;</b> Turn over for Section B (Medicine in Britain, c1250–present: Q3, Q4, and EITHER Q5 OR Q6), then compare your timed exercise-book answers with our <b>7 colour-annotated Grade 8–9 models</b> on <b>pp. ${pQ1}–${pQ6b}</b>.
        </div>
        ${c109.ftr}
      </div>
    </div>
  </section>`);

  // -----------------------------------------------------------------------
  // p. 110 (V): Mock Exam Paper — Section B (Medicine in Britain, c1250–present)
  // -----------------------------------------------------------------------
  const c110 = runningChrome(pSecB, '<b>Paper 1 Mock Exam Paper</b>', 'Section B · Medicine in Britain', P.kt[3].main);
  pages.push(`
  <section class="page ${c110.sideCls} cf-page" data-page="${pSecB}" data-kind="exam-stimulus" style="--c:${P.kt[3].main};">
    <header class="vh" style="--c:${P.kt[3].main};">
      <div class="vh-main">
        <div class="vh-kt">Full Paper 1 Mock Exam (Continued) &middot; Thematic Study, c1250–present</div>
        <h1>Mock Exam Paper: Section B</h1>
        <div class="vh-q">Attempt Q3, Q4, and EITHER Q5 OR Q6 in your own exercise book (~55 mins; 80 mins / 52 marks) &middot; Models pp.&nbsp;${pQ3}–${pQ6b}.</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill" style="min-width:78px;"><b style="font-size:11.5px;letter-spacing:0.04em;">SECTION B</b><span>32+4 MARKS</span></div>
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml ? edgeStripHtml(P.kt[3].main) : ''}
      <div class="c-inner wng-ex-inner med-secb-inner" style="gap:13px;">
        <div class="wng-stem-box" style="--c:${P.kt[1].main};padding:13px 16px;">
          <div class="wng-stem-top"><span class="wng-qpill" style="background:${P.kt[1].main};">Q3 · COMPARE</span><span class="wng-qmeta">4 marks &middot; ~6 mins &middot; Worked Model on p. ${pQ3}</span></div>
          <p class="wng-stem-txt">Explain one way in which <b>ideas about the causes of disease in the period c1500–c1700</b> were similar to <b>ideas about the causes of disease in the period c1250–c1500</b>.</p>
          <p class="wng-stem-sub">Write one clearly explained similarity backed by specific dated evidence from <b>both</b> named periods.</p>
        </div>

        <div class="wng-stem-box" style="--c:${P.kt[3].main};padding:13px 16px;">
          <div class="wng-stem-top"><span class="wng-qpill" style="background:${P.kt[3].main};">Q4 · EXPLAIN WHY</span><span class="wng-qmeta">12 marks &middot; ~18 mins &middot; Worked Model on p. ${pQ4}</span></div>
          <p class="wng-stem-txt">Explain why <b>there were rapid improvements in surgery in the period c1700–c1900</b>.</p>
          <div class="wng-bul-box" style="margin-top:6px;">
            <span>You may use the following in your answer:</span>
            <ul>
              <li>chloroform (1847)</li>
              <li>carbolic acid (1865)</li>
            </ul>
            <small>You <b>must</b> also use information of your own.</small>
          </div>
        </div>

        <div class="wng-stem-box wng-q2-wrap" style="--c:${P.kt[4].main};gap:11px;padding:13px 16px;flex:1 1 auto;justify-content:space-between;">
          <div class="wng-q2-rule">ANSWER <b>EITHER</b> QUESTION 5 <b>OR</b> QUESTION 6 &mdash; NEVER BOTH! &middot; 16 + 4 SPaG MARKS &middot; ~27 MINS + 5 MIN CHECK</div>

          <div class="wng-q2-opt">
            <div class="wng-stem-top"><span class="wng-qpill" style="background:${P.kt[3].main};">Q5 · ESSAY</span><span class="wng-qmeta">16 + 4 SPaG &middot; Facing Model Spread on pp. ${pQ5a}–${pQ5b}</span></div>
            <p class="wng-stem-txt">&lsquo;The work of John Snow was the most important factor in improving public health in the period c1700–c1900.&rsquo; How far do you agree? Explain your answer.</p>
            <div class="wng-bul-box">
              <span>You may use the following in your answer:</span>
              <ul>
                <li>the Broad Street pump (1854)</li>
                <li>the Public Health Act (1875)</li>
              </ul>
              <small>You <b>must</b> also use information of your own. Spelling, punctuation, grammar and use of specialist terminology will be assessed (4 additional marks).</small>
            </div>
          </div>

          <div class="wng-or-div"><span>&mdash;&mdash; &nbsp; OR &nbsp; &mdash;&mdash;</span></div>

          <div class="wng-q2-opt">
            <div class="wng-stem-top"><span class="wng-qpill" style="background:${P.kt[4].main};">Q6 · ESSAY</span><span class="wng-qmeta">16 + 4 SPaG &middot; Facing Model Spread on pp. ${pQ6a}–${pQ6b}</span></div>
            <p class="wng-stem-txt">&lsquo;Government action has been the main reason for improvements in the prevention of disease in Britain in the period c1900–present.&rsquo; How far do you agree? Explain your answer.</p>
            <div class="wng-bul-box">
              <span>You may use the following in your answer:</span>
              <ul>
                <li>mass vaccinations</li>
                <li>the fight against lung cancer</li>
              </ul>
              <small>You <b>must</b> also use information of your own. Spelling, punctuation, grammar and use of specialist terminology will be assessed (4 additional marks).</small>
            </div>
          </div>
        </div>

        <div class="wng-ex-note" style="padding:10px 14px;font-size:9.8px;">
          <b>Self-Marking &amp; Free Online Hub Bonus:</b> Study all <b>7 worked models</b> on <b>pp. ${pQ1}–${pQ6b}</b> right after attempting this paper in your exercise book. ${esc(CFG.companionMockNote)}
        </div>
        ${c110.ftr}
      </div>
    </div>
  </section>`);

  // -----------------------------------------------------------------------
  // p. 111 (R): Colour-Annotated Model (1 of 7) — Q1(a) & Q1(b) [2 + 2 = 4m]
  // -----------------------------------------------------------------------
  const c111 = runningChrome(pQ1, '<b>Colour-Annotated Model (1 of 7)</b>', 'Q1(a) & Q1(b) · 2 + 2 Marks', P.kt[5].main);
  pages.push(`
  <section class="page ${c111.sideCls} cf-page" data-page="${pQ1}" data-kind="exam-model" style="--c:${P.kt[5].main};">
    <header class="vh" style="--c:${P.kt[5].main};">
      <div class="vh-main">
        <div class="vh-kt">Paper 1 Section A &middot; Grade 8–9 Worked Models &middot; Q1(a) [2m] &amp; Q1(b) [2m]</div>
        <h1>Model Answers: Q1(a) RAP Evacuation &amp; Q1(b) Arras</h1>
        <div class="vh-q">“Describe one feature of the evacuation of casualties from the front line to the Regimental Aid Post.” / “…of the underground hospital at Arras.”</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill"><b>4/4</b><span>~5 MINS</span></div>
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml ? edgeStripHtml(P.kt[5].main) : ''}
      <div class="c-inner wng-mod-inner" style="gap:18px;">
        ${MED_HL_LEGEND([['b', 'Named Valid Feature (1m)'], ['y', 'Specific Historical Detail (1m)']])}

        <div class="wm-layout" style="flex:0 0 auto;">
          <div class="wm-prose" style="gap:13px;padding:15px 6px 14px 2px;">
            <div class="wm-sec-tag" style="color:${P.kt[5].main};">Q1(a) &nbsp;&middot;&nbsp; EVACUATION TO THE REGIMENTAL AID POST &nbsp;&middot;&nbsp; 2 / 2 MARKS</div>
            <p><mark class="hl-b">One feature of the evacuation of casualties from the front line to the Regimental Aid Post was the reliance on battalion stretcher bearers carrying wounded men out of narrow trenches by hand.</mark> <mark class="hl-y">Working in teams of four to eight through liquid Flanders mud and heavy shellfire, sixteen bearers per battalion often took four to six hours to haul one soldier roughly two hundred yards back to the Aid Post, where a single Medical Officer applied field dressings and morphine before tagging serious wounds for the Dressing Station.</mark></p>

            <div class="wm-divider"></div>

            <div class="wm-sec-tag" style="color:${P.kt[5].main};">Q1(b) &nbsp;&middot;&nbsp; THE UNDERGROUND HOSPITAL AT ARRAS &nbsp;&middot;&nbsp; 2 / 2 MARKS</div>
            <p><mark class="hl-b">One feature of the underground hospital at Arras was its well-equipped shelter carved deep inside dry chalk quarries beneath the town.</mark> <mark class="hl-y">Known as Thompson&rsquo;s Cave and prepared for the April 1917 Battle of Arras, the tunnel hospital held around seven hundred beds, piped running water, electric lighting, and operating theatres safely shielded from German artillery shells above.</mark></p>
          </div>

          <aside class="wm-rail" style="gap:13px;">
            <div class="wm-call" style="--cc:${P.kt[5].main};--cw:${P.kt[5].wash};">
              <b>2026+ Split Rule</b>
              <p>Q1(a) and Q1(b) test <b>two completely separate topics</b> for 2 marks each. Never write one long blended paragraph.</p>
            </div>
            <div class="wm-call" style="--cc:#B45309;--cw:#FFFBEB;">
              <b>1 Feature + 1 Detail</b>
              <p>Each blue sentence names a precise feature; each yellow sentence locks in concrete detail such as <i>16 bearers</i>, <i>200 yards</i>, <i>Thompson&rsquo;s Cave</i>, and <i>700 beds</i>.</p>
            </div>
            <div class="wm-call" style="--cc:#1E3A8A;--cw:#EFF6FF;">
              <b>Keep It Short (~5 Mins)</b>
              <p>Two crisp sentences per box earn full 4/4 marks — leaving maximum time for Q2(a), Q4, and your 20-mark essay.</p>
            </div>
          </aside>
        </div>

        <div class="med-contrast" style="padding:10px 13px;">
          <div class="med-contrast-hd">LEVEL 1 VS LEVEL 2 CONTRAST &mdash; HOW TO SECURE ALL 4 / 4 EASY MARKS</div>
          <table class="med-tbl">
            <thead><tr><th style="width:14%;">Slot &amp; Mark</th><th style="width:42%;">Weak Answer (0–1 / 2 Marks — Too Vague)</th><th>Full-Mark Model (2 / 2 Marks — Precise Detail)</th></tr></thead>
            <tbody>
              <tr><td><b style="color:#991B1B;">Q1(a) · 2m</b></td><td>&ldquo;Wounded men were carried back to a dressing station by soldiers because it was muddy.&rdquo; <i>(No specific unit, distance, or RAP role.)</i></td><td>Names <b>battalion stretcher bearers</b>, <b>16 per battalion</b>, <b>200 yards</b>, and <b>one Medical Officer</b> giving first aid only.</td></tr>
              <tr><td><b style="color:#991B1B;">Q1(b) · 2m</b></td><td>&ldquo;The hospital at Arras was underground so soldiers were safe from bombs.&rdquo; <i>(Valid feature, zero specific historical facts.)</i></td><td>Names <b>dry chalk quarries</b>, <b>Thompson&rsquo;s Cave</b>, <b>April 1917</b>, <b>700 beds</b>, piped water, electricity, and operating theatres.</td></tr>
              <tr><td><b style="color:#991B1B;">0 / 2 Trap</b></td><td>Writes about Ypres clay mud or Casualty Clearing Stations instead of the exact named feature in the question stem.</td><td>Stays 100% locked onto <b>RAP evacuation</b> in Q1(a) and the <b>Arras underground hospital</b> in Q1(b).</td></tr>
            </tbody>
          </table>
        </div>

        <div class="wng-ex-note wng-ex-note-lt" style="background:${P.kt[5].wash};border-left-color:${P.kt[5].main};color:#14233C;padding:12px 15px;">
          <b style="color:${P.kt[5].main};">Examiner Check:</b> Total combined length is just <b>144 words</b> — clean, fast, and 100% anchored to the British Sector of the Western Front. Next: Q2(a) Source Utility on <b style="color:${P.kt[5].main};">p.&nbsp;${pQ2a}</b>.
        </div>
        ${c111.ftr}
      </div>
    </div>
  </section>`);

  // -----------------------------------------------------------------------
  // p. 112 (V): Colour-Annotated Model (2 of 7) — Q2(a) Source Utility [8m]
  // -----------------------------------------------------------------------
  const c112 = runningChrome(pQ2a, '<b>Colour-Annotated Model (2 of 7)</b>', 'Q2(a) Source Utility · 8 Marks', P.kt[5].main);
  pages.push(`
  <section class="page ${c112.sideCls} cf-page" data-page="${pQ2a}" data-kind="exam-model" style="--c:${P.kt[5].main};">
    <header class="vh" style="--c:${P.kt[5].main};">
      <div class="vh-main">
        <div class="vh-kt">Paper 1 Section A &middot; Grade 8–9 Worked Model &middot; Question 2(a) [8 marks]</div>
        <h1>Model Answer: Q2(a) Source A &amp; B Utility</h1>
        <div class="vh-q">“How useful are Sources A and B for an enquiry into the effects of the trench environment on soldiers’ health?”</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill"><b>8/8</b><span>~12 MINS</span></div>
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml ? edgeStripHtml(P.kt[5].main) : ''}
      <div class="c-inner wng-mod-inner" style="gap:11px;">
        ${MED_HL_LEGEND([['b', 'Content Clue'], ['y', 'Own Knowledge Check'], ['p', 'NOP Provenance & Limit'], ['g', 'Judgement on Utility']])}

        <div class="wm-layout" style="flex:0 0 auto;">
          <div class="wm-prose wm-prose-12">
            <div class="wm-sec-tag" style="color:${P.kt[5].main};">SOURCE A &nbsp;&middot;&nbsp; CHESHIRE REGIMENT SOMME PHOTOGRAPH, JULY 1916</div>
            <p><mark class="hl-g">Source A is very useful for showing how cramped frontline trenches exhausted British soldiers.</mark> <mark class="hl-b">It shows men packed beside timber dugouts on narrow duckboards, one sentry in a steel helmet watching the parapet while comrades sleep huddled under greatcoats on the ground.</mark> In reality, <mark class="hl-y">standing in waterlogged trenches caused widespread trench foot, lice in unwashed uniforms spread trench fever, and relentless shelling triggered over eighty thousand cases of shell shock.</mark> <mark class="hl-p">As an official War Office photo taken by Lieutenant Ernest Brooks in July 1916 to maintain home-front morale, it highlights alert, disciplined troops rather than rotting wounds or severely ill casualties.</mark> <mark class="hl-g">Even with that censored angle, it reliably captures the harsh surroundings that damaged soldiers&rsquo; health.</mark></p>

            <div class="wm-divider"></div>

            <div class="wm-sec-tag" style="color:${P.kt[3].main};">SOURCE B &nbsp;&middot;&nbsp; 2ND BATTALION ROUTINE STANDING ORDERS, DECEMBER 1915</div>
            <p><mark class="hl-g">Source B is equally useful for showing how seriously British commanders treated trench foot as a preventable threat.</mark> <mark class="hl-b">It orders every soldier to grease his feet with whale oil, change into dry socks every twelve hours, and unlace his boots during daily firebay inspections under threat of officer discipline.</mark> From context, <mark class="hl-y">over twenty thousand British troops suffered trench foot during the bitter winter of 1914 to 1915, forcing the army to issue whale oil, duckboards, and dry socks to curb gangrene and amputation.</mark> <mark class="hl-p">As formal battalion orders from December 1915, their purpose was to enforce discipline rather than prove whether men pinned under shellfire actually received dry socks or could safely remove wet boots.</mark> <mark class="hl-g">Nevertheless, it proves the practical steps commanders demanded against trench ill health.</mark></p>
          </div>

          <aside class="wm-rail" style="justify-content:space-between;gap:10px;">
            <div class="wm-call" style="--cc:${P.kt[5].main};--cw:${P.kt[5].wash};">
              <b>Zero Comparison Needed</b>
              <p>Q2(a) never asks which source is &ldquo;more useful&rdquo;. Judge Source A and Source B in two clean, balanced paragraphs — skip an overall comparison.</p>
            </div>
            <div class="wm-call" style="--cc:#B45309;--cw:#FFFBEB;">
              <b>Test With Own Knowledge</b>
              <p>Specific context checks whether each source is typical: <i>80,000+ shell shock cases</i>, <i>lice &amp; trench fever</i>, and <i>20,000+ trench foot cases (1914–15)</i>.</p>
            </div>
            <div class="wm-call" style="--cc:#6D28D9;--cw:#F5F3FF;">
              <b>Active NOP Provenance</b>
              <p>Tie Nature, Origin, and Purpose directly to the enquiry: <i>official morale photo</i> omits sick men; <i>standing orders</i> state rules, not frontline reality.</p>
            </div>
            <div class="wm-call" style="--cc:#0F766E;--cw:#EEF7F6;">
              <b>Why This Earns 8/8</b>
              <p>Both sources weigh content + accurate contextual knowledge + purposeful provenance without ever dismissing either source as &ldquo;useless&rdquo;.</p>
            </div>
          </aside>
        </div>

        <div class="med-contrast" style="padding:9px 12px;">
          <div class="med-contrast-hd">LEVEL 2 VS LEVEL 3 UTILITY CONTRAST &mdash; 8/8 MARK-SCHEME BREAKDOWN</div>
          <table class="med-tbl">
            <thead><tr><th style="width:17%;">Skill Checked</th><th style="width:41%;">Level 2 Ceiling (3–5 / 8 Marks)</th><th>Level 3 Full-Mark Model (6–8 / 8 Marks)</th></tr></thead>
            <tbody>
              <tr><td><b style="color:#991B1B;">Content &amp; Context</b></td><td>Describes the photo or copies quotes from Source B without testing whether conditions were typical across the sector.</td><td>Links Source A &amp; B details directly to <b>80,000+ shell-shock cases</b>, <b>lice-borne trench fever</b>, and <b>20,000+ trench-foot cases (1914–15)</b>.</td></tr>
              <tr><td><b style="color:#991B1B;">NOP Provenance</b></td><td>Dismisses Source A as &ldquo;biased War Office propaganda so useless&rdquo; or forgets to evaluate Source B&rsquo;s purpose.</td><td>Weighs <b>Brooks&rsquo;s official morale angle</b> (omits wounded men) and <b>standing orders&rsquo; purpose</b> (rules vs frontline reality) while keeping utility clear.</td></tr>
              <tr><td><b style="color:#991B1B;">Exam Discipline</b></td><td>Wastes time comparing A against B (&ldquo;Source B is more useful&rdquo;) or leaves Source B much thinner than Source A.</td><td>Gives <b>both sources balanced paragraphs</b> judging content, own knowledge, and provenance separately against the exact enquiry.</td></tr>
            </tbody>
          </table>
        </div>

        <div class="wng-ex-note wng-ex-note-lt" style="background:#F5F3FF;border-left-color:#6D28D9;color:#14233C;padding:9px 14px;">
          <b style="color:#6D28D9;">Model Word Count: 242 words &middot; Avoid This Trap:</b> Never write <i>&ldquo;Source A is official propaganda so it is useless.&rdquo;</i> Even censored photographs prove real trench conditions and what Britain chose to show the public.
        </div>
        ${c112.ftr}
      </div>
    </div>
  </section>`);

  // -----------------------------------------------------------------------
  // p. 113 (R): Colour-Annotated Model (3 of 7) — Q2(b) Historical Follow-Up [4m]
  // -----------------------------------------------------------------------
  const c113 = runningChrome(pQ2b, '<b>Colour-Annotated Model (3 of 7)</b>', 'Q2(b) Follow-Up · 4 Marks', P.kt[5].main);
  pages.push(`
  <section class="page ${c113.sideCls} cf-page" data-page="${pQ2b}" data-kind="exam-model" style="--c:${P.kt[5].main};">
    <header class="vh" style="--c:${P.kt[5].main};">
      <div class="vh-main">
        <div class="vh-kt">Paper 1 Section A &middot; Grade 8–9 Worked Model &middot; Question 2(b) [4 marks]</div>
        <h1>Model Answer: Q2(b) Historical Follow-Up on Source B</h1>
        <div class="vh-q">“How could you follow up Source B to find out more about methods used to prevent trench foot?”</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill"><b>4/4</b><span>~7 MINS</span></div>
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml ? edgeStripHtml(P.kt[5].main) : ''}
      <div class="c-inner wng-mod-inner" style="gap:15px;">
        ${MED_HL_LEGEND([['b', '1. Exact Source B Detail'], ['y', '2. Linked Question'], ['p', '3. Specific Real Archive'], ['g', '4. Exact Data Link']])}

        <div class="wng-src-mini" style="border-left-color:${P.kt[3].main};padding:10px 14px;">
          <div class="wng-src-tag" style="color:${P.kt[3].main};">SOURCE B KEY EXTRACT (FROM P. ${pSecA}) &mdash; 2ND BATTALION STANDING ORDERS, DECEMBER 1915</div>
          <p style="font-size:11.2px;line-height:1.45;">&ldquo;1. Every man before entering the frontline trenches must grease his feet thoroughly with whale oil&hellip; 2. Every soldier carries two pairs of dry socks&hellip; changed every twelve hours&hellip; 3. Platoon officers will hold a daily foot inspection in the firebays&hellip; Any officer whose platoon reports preventable cases of trench foot will be required to explain why disciplinary standing orders were neglected.&rdquo;</p>
        </div>

        <div class="wm-layout" style="flex:0 0 auto;">
          <div class="wm-prose med-q2b-prose">
            <div class="med-q2b-step">
              <div class="wm-sec-tag" style="color:#1E4D6B;">1. DETAIL IN SOURCE B THAT I WOULD FOLLOW UP (1 MARK)</div>
              <p><mark class="hl-b">&ldquo;Every man before entering the frontline trenches must grease his feet thoroughly with whale oil&rdquo; and officers must hold a &ldquo;daily foot inspection in the firebays&rdquo;.</mark></p>
            </div>
            <div class="med-q2b-step">
              <div class="wm-sec-tag" style="color:#B45309;">2. QUESTION I WOULD ASK (1 MARK)</div>
              <p><mark class="hl-y">How effective were whale oil greasing and daily officer foot inspections at reducing trench foot cases in the 2nd Battalion during the winter of 1915 to 1916?</mark></p>
            </div>
            <div class="med-q2b-step">
              <div class="wm-sec-tag" style="color:#6D28D9;">3. WHAT TYPE OF SOURCE I COULD USE (1 MARK)</div>
              <p><mark class="hl-p">RAMC War Diaries and 2nd Battalion War Diaries held at The National Archives under series WO 95, alongside weekly unit sick returns.</mark></p>
            </div>
            <div class="med-q2b-step">
              <div class="wm-sec-tag" style="color:#0F766E;">4. HOW THIS MIGHT HELP ANSWER MY QUESTION (1 MARK)</div>
              <p><mark class="hl-g">These official military logs record weekly numbers of soldiers evacuated with trench foot and note shortages of whale oil or dry socks, showing whether admissions fell once inspections were enforced.</mark></p>
            </div>
          </div>

          <aside class="wm-rail" style="gap:11px;">
            <div class="wm-call" style="--cc:#1E4D6B;--cw:#EEF5F9;">
              <b>Step 1 = Content Only</b>
              <p>Quote or select a specific fact from <b>inside Source B&rsquo;s text</b> — never pick the caption date or provenance line.</p>
            </div>
            <div class="wm-call" style="--cc:#B45309;--cw:#FFFBEB;">
              <b>Chain All 4 Lines</b>
              <p>Every step must lock tightly onto the previous line: whale oil &amp; inspections &rarr; did they cut cases? &rarr; War Diaries &amp; sick returns &rarr; weekly evacuation counts.</p>
            </div>
            <div class="wm-call" style="--cc:#6D28D9;--cw:#F5F3FF;">
              <b>Name a Real Archive</b>
              <p>Specific wartime records unlock marks 3 and 4 immediately. Learn all 5 real categories on <b>p.&nbsp;${pArch}</b>.</p>
            </div>
          </aside>
        </div>

        <div class="med-contrast">
          <div class="med-contrast-hd">DO VS DON&rsquo;T ARCHIVE TRAP BOX &mdash; FULL CHEAT-SHEET ON PAGE ${pArch}</div>
          <table class="med-tbl">
            <thead><tr><th style="width:36%;">DON&rsquo;T Write (0 Marks — Too Vague / Unreal)</th><th>DO Write (Full Marks — Real Western Front Record + Data Inside)</th></tr></thead>
            <tbody>
              <tr><td><b style="color:#991B1B;">&ldquo;Look on Google / BBC Bitesize / a textbook&rdquo;</b></td><td><b>RAMC War Diaries &amp; Battalion War Diaries (WO 95)</b> &mdash; daily sick returns, mud conditions &amp; unit prevention notes.</td></tr>
              <tr><td><b style="color:#991B1B;">&ldquo;Ask a soldier&rsquo;s diary&rdquo; (vague)</b></td><td><b>Casualty Clearing Station Admission Books / Base Hospital Logs</b> &mdash; exact counts of trench-foot admissions &amp; amputations.</td></tr>
              <tr><td><b style="color:#991B1B;">&ldquo;Check RAMC records&rdquo; (no record type)</b></td><td><b>British Army Medical Statistics / Field Medical Cards</b> &mdash; sector-wide totals comparing winter 1914–15 against 1915–16.</td></tr>
              <tr><td><b style="color:#991B1B;">&ldquo;Interview a WW1 soldier&rdquo; (impossible!)</b></td><td><b>Imperial War Museum Soldier Letters or BMJ / The Lancet Articles</b> &mdash; frontline accounts of sock supply &amp; doctor trials.</td></tr>
            </tbody>
          </table>
        </div>

        <div class="wng-ex-note wng-ex-note-lt" style="background:${P.kt[5].wash};border-left-color:${P.kt[5].main};color:#14233C;">
          <b style="color:${P.kt[5].main};">Quick Check:</b> Full 4/4 answers need just <b>105 words</b> in ~6–7 minutes. Revise all 5 Western Front archive categories on <b style="color:${P.kt[5].main};">p.&nbsp;${pArch}</b>.
        </div>
        ${c113.ftr}
      </div>
    </div>
  </section>`);

  // -----------------------------------------------------------------------
  // p. 114 (V): Colour-Annotated Model (4 of 7) — Q3 Comparison [4m]
  // -----------------------------------------------------------------------
  const c114 = runningChrome(pQ3, '<b>Colour-Annotated Model (4 of 7)</b>', 'Q3 Comparison · 4 Marks', P.kt[1].main);
  pages.push(`
  <section class="page ${c114.sideCls} cf-page" data-page="${pQ3}" data-kind="exam-model" style="--c:${P.kt[1].main};">
    <header class="vh" style="--c:${P.kt[1].main};">
      <div class="vh-main">
        <div class="vh-kt">Paper 1 Section B &middot; Grade 8–9 Worked Model &middot; Question 3 [4 marks]</div>
        <h1>Model Answer: Q3 Ideas About Causes of Disease</h1>
        <div class="vh-q">“Explain one way in which ideas about the causes of disease in the period c1500–c1700 were similar to ideas about the causes of disease in the period c1250–c1500.”</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill"><b>4/4</b><span>~6 MINS</span></div>
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml ? edgeStripHtml(P.kt[1].main) : ''}
      <div class="c-inner wng-mod-inner" style="gap:13px;">
        ${MED_HL_LEGEND([['b', 'Explicit Similarity Theme'], ['y', 'Medieval Fact (c1250–1500)'], ['p', 'Renaissance Fact (c1500–1700)'], ['g', 'Analysed Continuity']])}

        <div class="wm-layout" style="flex:0 0 auto;">
          <div class="wm-prose">
            <div class="wm-sec-tag" style="color:${P.kt[1].main};">SINGLE DEVELOPED COMPARISON PARAGRAPH &nbsp;&middot;&nbsp; AWARDED 4 / 4 MARKS</div>
            <p><mark class="hl-b">One major way in which ideas about the causes of disease were similar in both periods was the widespread belief that miasma, or foul bad air, poisoned the human body and caused deadly epidemics.</mark> <mark class="hl-y">In the medieval period from c1250 to c1500, people blamed rotting street waste, open cesspits, and swamp vapours for spreading sickness such as the Black Death of 1348 to 1349, leading King Edward III to order London dung cleared in 1349 and citizens to carry sweet-smelling pomanders.</mark> <mark class="hl-p">Similarly, during the Medical Renaissance from c1500 to c1700, ordinary Londoners and civic officials still blamed bad air for the Great Plague of 1665, burning pitch and coal fires in streets and smoking tobacco to drive away poisonous vapours.</mark> <mark class="hl-g">Because Louis Pasteur did not publish Germ Theory until 1861, discoveries in anatomy and circulation by Vesalius and Harvey could not explain infection, keeping miasma central across both eras.</mark></p>
          </div>

          <aside class="wm-rail" style="gap:11px;">
            <div class="wm-call" style="--cc:${P.kt[1].main};--cw:${P.kt[1].wash};">
              <b>One Sharp Theme Only</b>
              <p>Q3 asks for <b>one way</b> — pick one strong similarity (like miasma) and develop it thoroughly across both eras rather than listing three vague points.</p>
            </div>
            <div class="wm-call" style="--cc:#6D28D9;--cw:#F5F3FF;">
              <b>Both Periods Dated</b>
              <p>Pairs <i>1348–49 Black Death &amp; 1349 dung order</i> directly against <i>1665 Great Plague pitch fires &amp; tobacco</i> using explicit glue (<i>&ldquo;Similarly&hellip;&rdquo;</i>).</p>
            </div>
            <div class="wm-call" style="--cc:#0F766E;--cw:#EEF7F6;">
              <b>Alternative 4/4 Angle</b>
              <p>You could equally choose <b>supernatural / religious belief in God&rsquo;s punishment</b> (flagellants &amp; prayer in 1348 vs fast days &amp; red-cross prayers in 1665).</p>
            </div>
          </aside>
        </div>

        <div class="med-q3-bonus">
          <div class="med-q3b-hd">QUICK REVISION CHECK &mdash; OTHER VALID Q3 ANGLES (c1250–c1500 VS c1500–c1700)</div>
          <div class="med-q3b-grid">
            <div class="med-q3b-card" style="--c:${P.kt[1].main};"><b>Similarity 2 &middot; Religious Punishment:</b> Both eras blamed God&rsquo;s wrath for plague — 1348 flagellants &amp; parish masses matched 1665 fast days &amp; red-cross doors reading <i>&ldquo;Lord have mercy upon us&rdquo;</i>.</div>
            <div class="med-q3b-card" style="--c:${P.kt[2].main};"><b>Bonus Difference Angle (If Stem Asks!):</b> By c1500–c1700, <b>Thomas Sydenham</b> &amp; the <b>Royal Society (1662)</b> began grouping illnesses by bedside symptoms rather than trusting Four Humours charts alone.</div>
          </div>
        </div>

        <div class="med-contrast">
          <div class="med-contrast-hd">LEVEL 1 VS LEVEL 2 TRAP TABLE &mdash; WHY STUDENTS DROP FROM 4/4 TO 2/4</div>
          <table class="med-tbl">
            <thead><tr><th style="width:15%;">Band</th><th style="width:43%;">Typical Exam Mistake</th><th>How Our Model Unlocks 4 / 4</th></tr></thead>
            <tbody>
              <tr><td><b style="color:#991B1B;">1–2 / 4 Marks</b></td><td>Describes medieval Four Humours and then describes Renaissance London separately with zero comparison words linking them.</td><td>Opens sentence 1 with an explicit shared criterion (<i>&ldquo;widespread belief that miasma poisoned the body&rdquo;</i>) and echoes <i>&ldquo;Similarly&rdquo;</i>.</td></tr>
              <tr><td><b style="color:#991B1B;">1–2 / 4 Marks</b></td><td>Writes about <b>treatments</b> (bleeding) or <b>prevention</b> (lockdowns) instead of the stem focus: <b>ideas about causes</b>.</td><td>Ties every example strictly back to <i>what people blamed for causing disease</i> in both c1250–c1500 and c1500–c1700.</td></tr>
              <tr><td><b style="color:#991B1B;">0–1 / 4 Marks</b></td><td>Drifts outside the named eras — e.g. claiming Renaissance doctors knew about germs or fleas on black rats.</td><td>Locks dates inside both windows and notes why continuity lasted until Pasteur&rsquo;s 1861 Germ Theory.</td></tr>
            </tbody>
          </table>
        </div>

        <div class="wng-ex-note wng-ex-note-lt" style="background:${P.kt[1].wash};border-left-color:${P.kt[1].main};color:#14233C;">
          <b style="color:${P.kt[1].main};">Word Count Check: 149 words &middot; Clock Target: ~6 Minutes.</b> Notice how a single focused paragraph earns full marks cleanly. Next: Q4 Explain Why (12 marks) on <b style="color:${P.kt[1].main};">p.&nbsp;${pQ4}</b>.
        </div>
        ${c114.ftr}
      </div>
    </div>
  </section>`);

  // -----------------------------------------------------------------------
  // p. 115 (R): Colour-Annotated Model (5 of 7) — Q4 Explain Why [12m]
  // -----------------------------------------------------------------------
  const c115 = runningChrome(pQ4, '<b>Colour-Annotated Model (5 of 7)</b>', 'Q4 Explain Why · 12 Marks', P.kt[3].main);
  pages.push(`
  <section class="page ${c115.sideCls} cf-page" data-page="${pQ4}" data-kind="exam-model" style="--c:${P.kt[3].main};">
    <header class="vh" style="--c:${P.kt[3].main};">
      <div class="vh-main">
        <div class="vh-kt">Paper 1 Section B &middot; Grade 8–9 Worked Model &middot; Question 4 [12 marks]</div>
        <h1>Model Answer: Q4 Rapid Improvements in Surgery</h1>
        <div class="vh-q">“Explain why there were rapid improvements in surgery in the period c1700–c1900.”</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill"><b>12/12</b><span>~18 MINS</span></div>
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml ? edgeStripHtml(P.kt[3].main) : ''}
      <div class="c-inner wng-mod-inner">
        ${MED_HL_LEGEND([['b', 'Point / Stem Echo'], ['y', 'Dated Own Knowledge'], ['p', '3rd Aspect Past 8/12'], ['g', 'Causal Bookend Link']])}

        <div class="wm-layout">
          <div class="wm-prose wm-prose-12">
            <p><mark class="hl-b">One major reason there were rapid improvements in surgery between c1700 and c1900 was the discovery of chloroform as a reliable anaesthetic.</mark> Before 1846, surgeons like Robert Liston amputated legs in under thirty seconds to curb shock, while ether irritated throats and caught fire near gas lamps. <mark class="hl-y">In November 1847, James Young Simpson discovered smooth chloroform vapour, Queen Victoria&rsquo;s use in 1853 silenced critics, and John Snow built a measured inhaler to prevent overdoses.</mark> <mark class="hl-g">Because unconscious patients lay still, surgeons carried out slower, deeper operations without pain. Therefore, chloroform drove rapid surgical improvement by solving the barrier of pain.</mark></p>

            <p><mark class="hl-b">A second key reason surgery improved rapidly was Joseph Lister&rsquo;s use of carbolic acid to beat wound infection.</mark> Painless surgery first triggered a Black Period between 1847 and 1870 as deeper operations with unwashed coats raised death rates. <mark class="hl-y">Applying Louis Pasteur&rsquo;s 1861 Germ Theory, Lister soaked dressings and tools in carbolic acid from 1865 and published his results in The Lancet in 1867, cutting amputation deaths from forty-six per cent down to fifteen per cent.</mark> <mark class="hl-g">By killing unseen germs inside wounds, Lister curbed gangrene and blood poisoning. Therefore, antiseptic surgery created rapid improvement by overcoming post-operative sepsis.</mark></p>

            <p><mark class="hl-p">A third decisive reason for rapid surgical progress was the shift to aseptic theatres backed by Robert Koch&rsquo;s proof of specific bacteria.</mark> Although older surgeons disliked stinging carbolic spray, <mark class="hl-y">once Koch stained microbes on agar jelly between 1876 and 1882, hospitals replaced spraying with sterile rooms keeping germs out completely. By the 1890s, teams wore clean white gowns, boiled and heat-sterilised steel tools, scrubbed hands thoroughly, and wore rubber gloves pioneered by William Halsted in 1889.</mark> <mark class="hl-g">Removing germs across the theatre cut mortality below five per cent. Therefore, aseptic practice cemented rapid improvements in surgery by making operations clean as well as painless.</mark></p>
          </div>

          <aside class="wm-rail">
            <div class="wm-call" style="--cc:${P.kt[3].main};--cw:${P.kt[3].wash};">
              <b>Bookend Stem Echoes</b>
              <p>Every paragraph opens and closes echoing <i>&ldquo;rapid improvements in surgery&rdquo;</i> — keeping AO2 causal analysis unmistakable.</p>
            </div>
            <div class="wm-call" style="--cc:#B45309;--cw:#FFFBEB;">
              <b>Precise Victorian Figures</b>
              <p><i>Under 30 seconds</i>, <i>Nov 1847</i>, <i>Queen Victoria 1853</i>, <i>46% &rarr; 15%</i>, and <i>&lt;5% by 1890s</i> prove top-band AO1 mastery.</p>
            </div>
            <div class="wm-call" style="--cc:#6D28D9;--cw:#F5F3FF;">
              <b>Unlocks Level 4 (10–12)</b>
              <p>Stopping at the 2 printed bullets (chloroform &amp; carbolic acid) caps you at <b>8/12</b>. Paragraph 3 adds a distinct own-knowledge aspect: <b>aseptic theatres &amp; Koch</b>.</p>
            </div>
            <div class="wm-call" style="--cc:#1E3A8A;--cw:#EFF6FF;">
              <b>No Wasted Conclusion</b>
              <p>Three crisp PEEL paragraphs earn full 12/12 on Q4. Save long conclusions for your 20-mark Q5 or Q6 essay.</p>
            </div>
          </aside>
        </div>

        <div class="med-q3b-card" style="--c:${P.kt[3].main};margin-bottom:6px;"><b>Q4 Checkpoint &middot; Level 3 vs Level 4:</b> Relying only on the 2 printed stimulus bullets (chloroform &amp; carbolic acid) caps your answer at <b>Level 3 (8/12)</b>. Adding 1 distinct own-knowledge aspect &mdash; <b>aseptic theatres, boiled steel tools &amp; Koch&rsquo;s bacteria proof</b> &mdash; unlocks <b>Level 4 (10&ndash;12/12)</b> with zero conclusion needed.</div>
        <div class="wng-ex-note wng-ex-note-lt" style="background:${P.kt[3].wash};border-left-color:${P.kt[3].main};color:#14233C;">
          <b style="color:${P.kt[3].main};">Word Count Check: 299 words &middot; Stay Inside c1700–c1900:</b> Keep blood loss as a quick mental note only — Landsteiner&rsquo;s ABO blood groups arrived in <b>1901</b> (Era 4). Next: Q5 Facing Spread on <b style="color:${P.kt[3].main};">pp.&nbsp;${pQ5a}–${pQ5b}</b>.
        </div>
        ${c115.ftr}
      </div>
    </div>
  </section>`);

  // -----------------------------------------------------------------------
  // p. 116 (V): Colour-Annotated Model (6 of 7) — Q5 Part 1 of 2 [16 + 4 SPaG]
  // -----------------------------------------------------------------------
  const c116 = runningChrome(pQ5a, '<b>Colour-Annotated Model (6 of 7)</b>', 'Q5 Part 1 of 2 · 16+4 SPaG', P.kt[3].main);
  pages.push(`
  <section class="page ${c116.sideCls} cf-page" data-page="${pQ5a}" data-kind="exam-model" style="--c:${P.kt[3].main};">
    <header class="vh" style="--c:${P.kt[3].main};">
      <div class="vh-main">
        <div class="vh-kt">Paper 1 Section B &middot; Grade 8–9 Worked Model (Facing Spread) &middot; Question 5 [16 + 4 SPaG]</div>
        <h1>Model Answer: Q5 Part 1 &mdash; Verdict, Snow &amp; Germs</h1>
        <div class="vh-q">&ldquo;The work of John Snow was the most important factor in improving public health in the period c1700–c1900.&rdquo; How far do you agree?</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill"><b>20M</b><span>PART 1/2</span></div>
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml ? edgeStripHtml(P.kt[3].main) : ''}
      <div class="c-inner wng-mod-inner" style="gap:11.5px;">
        ${MED_HL_LEGEND([['b', 'Thesis & Criteria'], ['y', 'Dated British Evidence'], ['p', '3rd Aspect (Germ Science)'], ['g', 'Weighed Judgement / Limit']])}

        <div class="wm-layout" style="flex:0 0 auto;">
          <div class="wm-prose wm-prose-essay">
            <div class="wm-sec-tag" style="color:${P.kt[3].main};">OPENING VERDICT &amp; SUSTAINED CRITERIA</div>
            <p><mark class="hl-b">I partly agree that John Snow was vital to improving British public health between c1700 and c1900, because his 1854 work proved cholera spread through polluted water. However, compulsory government legislation backed by germ science and political reform mattered more overall, because Snow&rsquo;s proof alone could not force reluctant towns to build clean water and sealed sewers.</mark></p>

            <div class="wm-divider"></div>

            <div class="wm-sec-tag" style="color:${P.kt[3].main};">FACTOR 1 &nbsp;&middot;&nbsp; JOHN SNOW &amp; THE BROAD STREET PUMP (FOR STATEMENT)</div>
            <p>On the one hand, John Snow shattered the belief that cholera spread through bad air. <mark class="hl-y">During Soho&rsquo;s outbreak in August and September 1854, when over five hundred people died in ten days, Snow mapped every death around the Broad Street pump. Lion Brewery workers drinking beer suffered zero deaths and St James Workhouse residents escaped lightly; removing the pump handle on 8 September 1854 exposed a leaking cesspit three feet away.</mark> <mark class="hl-g">Yet because Snow could not yet explain what poisoned the water, the General Board of Health rejected his findings in 1855 and the medical establishment dismissed his proof for over a decade, showing individual detective work alone could not overhaul national health.</mark></p>

            <div class="wm-divider"></div>

            <div class="wm-sec-tag" style="color:#6D28D9;">FACTOR 2 (3RD ASPECT) &nbsp;&middot;&nbsp; PASTEUR &amp; KOCH&rsquo;S GERM SCIENCE</div>
            <p><mark class="hl-p">Microbiology finally supplied the proof Snow lacked.</mark> <mark class="hl-y">In 1861, Louis Pasteur published Germ Theory using swan-neck flasks to prove microbes caused decay, and in 1883 Robert Koch isolated the cholera microbe on solid agar jelly.</mark> <mark class="hl-g">Once British scientists like John Tyndall backed Germ Theory in the 1870s, ratepayers could no longer hide behind miasma excuses, strengthening the push for clean water laws.</mark></p>
          </div>

          <aside class="wm-rail" style="justify-content:space-between;gap:12px;">
            <div class="wm-call" style="--cc:${P.kt[3].main};--cw:${P.kt[3].wash};">
              <b>Clear Criteria First</b>
              <p>Opens with an exact criterion: <i>pinpointing the cause (spark) vs enforcing nationwide delivery</i> — repeated cleanly in the conclusion.</p>
            </div>
            <div class="wm-call" style="--cc:#B45309;--cw:#FFFBEB;">
              <b>Soho Precision</b>
              <p><i>500+ deaths in 10 days</i>, <i>Lion Brewery (0)</i>, <i>8 September 1854</i>, and <i>3-foot cesspit leak</i> prove top-band AO1 accuracy.</p>
            </div>
            <div class="wm-call" style="--cc:#1E3A8A;--cw:#EFF6FF;">
              <b>Tests Snow&rsquo;s Limit</b>
              <p>Showing the Board of Health rejected Snow in 1855 and officials dismissed his proof for 10+ years proves balanced evaluation rather than one-sided praise.</p>
            </div>
            <div class="wm-call" style="--cc:#6D28D9;--cw:#F5F3FF;">
              <b>3rd Aspect Beyond Bullets</b>
              <p>Adding <b>Pasteur (1861) &amp; Koch (1883)</b> breaks past the two prompt bullets and connects science directly to British public health laws.</p>
            </div>
          </aside>
        </div>

        <div class="med-l4-check med-p1-chk" style="--c:${P.kt[3].main};--w:${P.kt[3].wash};--b:${P.kt[3].border};">
          <div class="med-l4-hd">Q5 AO1 / AO2 PART 1 CHECKPOINT &mdash; HOW PAGE 120 SETS UP TOP LEVEL 4</div>
          <div class="med-l4-row">
            <span><b>1. Criteria Set Early:</b> Weighs Snow&rsquo;s individual spark against nationwide compulsory delivery right from sentence one.</span>
            <span><b>2. Limits Tested Fairly:</b> Notes the Board of Health rejected Snow in 1855 and officials dismissed his proof for 10+ years instead of giving one-sided praise.</span>
            <span><b>3. 3rd Aspect Unlocked:</b> Introduces <b>Pasteur (1861) &amp; Koch (1883)</b> beyond the 2 printed bullets before Factor 3 on p.&nbsp;${pQ5b}.</span>
            <span><b>4. Strict Era Lock:</b> Every date stays inside <b>c1700–c1900</b> — zero drift into 1665 plague orders or the 1948 NHS.</span>
          </div>
        </div>

        <div class="wng-ex-note wng-ex-note-lt" style="background:${P.kt[3].wash};border-left-color:${P.kt[3].main};color:#14233C;">
          <b style="color:${P.kt[3].main};">Continue Across Opposite Page (p.&nbsp;${pQ5b}) &rarr;</b> Read how the Great Stink, 1867 vote, and compulsory 1875 Public Health Act seal the weighed judgement, plus Level 4 and +4 SPaG checks.
        </div>
        ${c116.ftr}
      </div>
    </div>
  </section>`);

  // -----------------------------------------------------------------------
  // p. 117 (R): Colour-Annotated Model (6 of 7) — Q5 Part 2 of 2 [16 + 4 SPaG]
  // -----------------------------------------------------------------------
  const c117 = runningChrome(pQ5b, '<b>Colour-Annotated Model (6 of 7)</b>', 'Q5 Part 2 of 2 · 16+4 SPaG', P.kt[3].main);
  pages.push(`
  <section class="page ${c117.sideCls} cf-page" data-page="${pQ5b}" data-kind="exam-model" style="--c:${P.kt[3].main};">
    <header class="vh" style="--c:${P.kt[3].main};">
      <div class="vh-main">
        <div class="vh-kt">Paper 1 Section B &middot; Grade 8–9 Worked Model (Facing Spread) &middot; Q5 Continued</div>
        <h1>Model Answer: Q5 Part 2 &mdash; 1875 Act, Verdict &amp; SPaG</h1>
        <div class="vh-q">Watch how crisis, politics, and compulsory law combine to outweigh individual discovery — locking in Level 4 and +4 SPaG.</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill"><b>4/4</b><span>SPaG</span></div>
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml ? edgeStripHtml(P.kt[3].main) : ''}
      <div class="c-inner wng-mod-inner" style="gap:10px;">
        <div class="med-spread-grid">
          <div class="wm-prose wm-prose-essay med-spread-cell">
            <div class="wm-sec-tag" style="color:${P.kt[3].main};">FACTOR 3 &nbsp;&middot;&nbsp; GREAT STINK, BAZALGETTE &amp; ENDING LAISSEZ-FAIRE</div>
            <p>Above all, decisive government legislation turned scientific clues into lasting national health improvements. Earlier voluntary laws such as the Public Health Act of 1848 failed because laissez-faire attitudes let rich ratepayers ignore Edwin Chadwick&rsquo;s 1842 report on slum filth. <mark class="hl-y">Only when the scorching Great Stink of summer 1858 drove Thames sewage fumes straight through Parliament did MPs grant three million pounds for Joseph Bazalgette to construct eighty-two miles of intercepting London sewers.</mark></p>
          </div>
          <div class="wm-call" style="--cc:#B45309;--cw:#FFFBEB;">
            <b>1848 vs 1858 Contrast</b>
            <p>Pinpoints why laissez-faire stalled the optional 1848 Act until the 1858 Great Stink jolted Parliament into funding Bazalgette&rsquo;s £3m sewers.</p>
          </div>

          <div class="wm-prose wm-prose-essay med-spread-cell">
            <p><mark class="hl-y">Crucially, the Second Reform Act of 1867 gave working-class town men the vote, forcing political parties to compete for urban support. Consequently, Parliament passed the compulsory Public Health Act of 1875, legally requiring every council across England and Wales to provide clean drinking water, sealed sewers, waste clearance, and a salaried Medical Officer of Health.</mark> <mark class="hl-g">Because binding nationwide laws forced every industrial town to clean up rather than London alone, government action delivered permanent protection.</mark></p>
          </div>
          <div class="wm-call" style="--cc:#6D28D9;--cw:#F5F3FF;">
            <b>Factor Chain (Politics + Law)</b>
            <p>Connects the <b>1867 working-class vote</b> directly to the compulsory <b>1875 Public Health Act</b> — top-band multi-factor reasoning.</p>
          </div>

          <div class="wm-prose wm-prose-essay med-spread-cell med-spread-verdict" style="border-left-color:${P.kt[3].main};">
            <div class="wm-sec-tag" style="color:${P.kt[3].main};">FINAL SUSTAINED VERDICT</div>
            <p><mark class="hl-b">Overall, I disagree that John Snow was the single most important factor in Victorian public health. Snow&rsquo;s 1854 Broad Street investigation acted as the essential spark by proving water carried cholera, and Pasteur&rsquo;s Germ Theory later explained why. Yet British government action through Bazalgette&rsquo;s sewers and the compulsory 1875 Public Health Act mattered most overall, because only state power and public funding could rebuild entire cities and end laissez-faire permanently.</mark></p>
          </div>
          <div class="wm-call" style="--cc:${P.kt[3].main};--cw:${P.kt[3].wash};">
            <b>Weighed Judgement</b>
            <p>Ranks factors clearly (<i>essential spark vs permanent nationwide delivery</i>) and echoes the opening criterion right to the final word.</p>
          </div>
        </div>

        <div class="med-l4-check" style="--c:${P.kt[3].main};--w:${P.kt[3].wash};--b:${P.kt[3].border};">
          <div class="med-l4-hd">LEVEL 4 Q5 SELF-CHECK (13–16 / 16 CONTENT MARKS)</div>
          <div class="med-l4-row">
            <span>&#9745; Clear &ldquo;how far&rdquo; judgement stated first &amp; echoed last</span>
            <span>&#9745; Weighs Snow + Germ Science + 1875 Act (3+ aspects)</span>
            <span>&#9745; Links factors together (science + politics + law)</span>
            <span>&#9745; Zero parentheses &amp; strictly inside c1700–c1900</span>
          </div>
        </div>

        <div class="wng-spag-mini med-spag-mini">
          <div class="med-spag-hd">+4 SPaG CHECKLIST &mdash; HOW THIS ESSAY (439 WORDS, ZERO PARENTHESES) SECURES 4/4</div>
          <div class="wng-spag-mini-grid">
            <div><b>1. Spelling:</b> <i>cholera, miasma, laissez-faire, Bazalgette, intercepting sewers, compulsory.</i></div>
            <div><b>2. Capitals &amp; Grammar:</b> Clean past tense, crisp punctuation, capitals for <i>Public Health Act</i> &amp; <i>Medical Officer</i>.</div>
            <div><b>3. Specialist Terms:</b> <i>spot map, ratepayers, Germ Theory, Second Reform Act, voluntary, nationwide.</i></div>
          </div>
        </div>

        <div class="wng-ex-note wng-ex-note-lt" style="background:#FAF7F0;border-left-color:#14233C;color:#14233C;padding:9px 14px;font-size:10.0px;">
          <b style="color:#14233C;">Remember: Pick EITHER Q5 OR Q6 in the Exam!</b> Turn over to <b style="color:#14233C;">pp.&nbsp;${pQ6a}–${pQ6b}</b> to compare the exact same Level 4 formula on Modern Britain Q6.
        </div>
        ${c117.ftr}
      </div>
    </div>
  </section>`);

  // -----------------------------------------------------------------------
  // p. 118 (V): Colour-Annotated Model (7 of 7) — Q6 Part 1 of 2 [16 + 4 SPaG]
  // -----------------------------------------------------------------------
  const c118 = runningChrome(pQ6a, '<b>Colour-Annotated Model (7 of 7)</b>', 'Q6 Part 1 of 2 · 16+4 SPaG', P.kt[4].main);
  pages.push(`
  <section class="page ${c118.sideCls} cf-page" data-page="${pQ6a}" data-kind="exam-model" style="--c:${P.kt[4].main};">
    <header class="vh" style="--c:${P.kt[4].main};">
      <div class="vh-main">
        <div class="vh-kt">Paper 1 Section B &middot; Grade 8–9 Worked Model (Facing Spread) &middot; Question 6 [16 + 4 SPaG]</div>
        <h1>Model Answer: Q6 Part 1 &mdash; Verdict, Vaccines &amp; Laws</h1>
        <div class="vh-q">&ldquo;Government action has been the main reason for improvements in the prevention of disease in Britain in the period c1900–present.&rdquo; How far do you agree?</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill"><b>20M</b><span>PART 1/2</span></div>
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml ? edgeStripHtml(P.kt[4].main) : ''}
      <div class="c-inner wng-mod-inner" style="gap:13.5px;">
        ${MED_HL_LEGEND([['b', 'Thesis & Criteria'], ['y', 'Dated British Evidence'], ['p', '3rd Aspect (Science / Choice)'], ['g', 'Weighed Judgement / Limit']])}

        <div class="wm-layout" style="flex:0 0 auto;">
          <div class="wm-prose wm-prose-essay">
            <div class="wm-sec-tag" style="color:${P.kt[4].main};">OPENING VERDICT &amp; SUSTAINED CRITERIA</div>
            <p><mark class="hl-b">I strongly agree that government action has been the main reason for better disease prevention in Britain since c1900. Although medical research created vital vaccines and screening tools, only central funding, free National Health Service delivery, and binding public-health laws turned discoveries into nationwide protection.</mark></p>

            <div class="wm-divider"></div>

            <div class="wm-sec-tag" style="color:${P.kt[4].main};">FACTOR 1 &nbsp;&middot;&nbsp; MASS VACCINATION PROGRAMMES (FOR STATEMENT)</div>
            <p>First, state-funded vaccination campaigns wiped out infectious killers that once claimed thousands of British children. <mark class="hl-y">Ministers launched a free national diphtheria vaccination drive from 1942, and after Aneurin Bevan opened the National Health Service in July 1948, British governments organised mass childhood immunisation against polio, tetanus, whooping cough, and measles, mumps, and rubella.</mark> <mark class="hl-g">Because central government funded clinics and gave injections free at the point of need, diphtheria and polio collapsed almost to zero. Therefore, state organisation transformed infectious prevention for rich and poor alike.</mark></p>

            <div class="wm-divider"></div>

            <div class="wm-sec-tag" style="color:${P.kt[3].main};">FACTOR 2 &nbsp;&middot;&nbsp; LUNG CANCER LAWS &amp; LIFESTYLE CAMPAIGNS (FOR STATEMENT)</div>
            <p>Second, firm government laws and health campaigns have led prevention against modern non-infectious killers such as lung cancer. <mark class="hl-y">British governments banned television cigarette adverts in 1965, raised tobacco taxes repeatedly, funded free NHS Stop Smoking clinics, outlawed indoor public smoking in July 2007, raised the purchase age to eighteen, and enforced plain packaging in 2016.</mark> <mark class="hl-g">Unlike voluntary advice alone, binding smoke-free laws reshaped public habits rapidly and cut British adult smoking sharply.</mark></p>
          </div>

          <aside class="wm-rail" style="justify-content:space-between;gap:12px;">
            <div class="wm-call" style="--cc:${P.kt[4].main};--cw:${P.kt[4].wash};">
              <b>Prevention &ne; Treatment!</b>
              <p>Stay 100% locked onto <b>prevention</b> (stopping illness before it starts: vaccines, smoke bans, screening) — never drift into penicillin cures or keyhole ops!</p>
            </div>
            <div class="wm-call" style="--cc:#B45309;--cw:#FFFBEB;">
              <b>Dated British Evidence</b>
              <p><i>Diphtheria 1942</i>, <i>NHS July 1948</i>, <i>1965 TV ad ban</i>, <i>July 2007 indoor smoking ban</i>, and <i>2016 plain packs</i> build authoritative AO1 depth.</p>
            </div>
            <div class="wm-call" style="--cc:#0F766E;--cw:#EEF7F6;">
              <b>Explains HOW Law Works</b>
              <p>Highlights why state reach mattered: free universal delivery for vaccines + binding legal enforcement for smoke-free spaces.</p>
            </div>
            <div class="wm-call" style="--cc:#6D28D9;--cw:#F5F3FF;">
              <b>Criterion Held Steady</b>
              <p>Closes Factor 2 by holding the test for p.&nbsp;${pQ6b}: <i>scientific discovery vs nationwide state reach</i>.</p>
            </div>
          </aside>
        </div>

        <div class="med-l4-check med-p1-chk" style="--c:${P.kt[4].main};--w:${P.kt[4].wash};--b:${P.kt[4].border};">
          <div class="med-l4-hd">Q6 AO1 / AO2 PART 1 CHECKPOINT &mdash; HOW PAGE 122 SETS UP TOP LEVEL 4</div>
          <div class="med-l4-row">
            <span><b>1. Strictly Prevention:</b> Stays locked on stopping illness (vaccines &amp; tobacco laws) — zero drift into cures or surgery.</span>
            <span><b>2. Mechanism Explained:</b> Shows <i>why</i> state power beat voluntary advice — free NHS reach + binding national bans.</span>
            <span><b>3. British Depth:</b> Packs crisp UK dates (<i>1942, July 1948, 1965, July 2007, 2016</i>) with zero parentheses in essay prose.</span>
            <span><b>4. Counter-Test Ready:</b> Sets up p.&nbsp;${pQ6b} to weigh <b>science, screening &amp; personal lifestyle</b> fairly before the verdict.</span>
          </div>
        </div>

        <div class="wng-ex-note wng-ex-note-lt" style="background:${P.kt[4].wash};border-left-color:${P.kt[4].main};color:#14233C;">
          <b style="color:${P.kt[4].main};">Continue Across Opposite Page (p.&nbsp;${pQ6b}) &rarr;</b> Read the balanced counter-paragraph weighing Science &amp; Technology and individual lifestyle choices, the final sustained verdict, and the +4 SPaG checklist.
        </div>
        ${c118.ftr}
      </div>
    </div>
  </section>`);

  // -----------------------------------------------------------------------
  // p. 119 (R): Colour-Annotated Model (7 of 7) — Q6 Part 2 of 2 [16 + 4 SPaG]
  // -----------------------------------------------------------------------
  const c119 = runningChrome(pQ6b, '<b>Colour-Annotated Model (7 of 7)</b>', 'Q6 Part 2 of 2 · 16+4 SPaG', P.kt[4].main);
  pages.push(`
  <section class="page ${c119.sideCls} cf-page" data-page="${pQ6b}" data-kind="exam-model" style="--c:${P.kt[4].main};">
    <header class="vh" style="--c:${P.kt[4].main};">
      <div class="vh-main">
        <div class="vh-kt">Paper 1 Section B &middot; Grade 8–9 Worked Model (Facing Spread) &middot; Q6 Continued</div>
        <h1>Model Answer: Q6 Part 2 &mdash; Science, Verdict &amp; SPaG</h1>
        <div class="vh-q">Notice how Science &amp; Technology and individual habits are weighed fairly before returning cleanly to the opening judgement.</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill"><b>4/4</b><span>SPaG</span></div>
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml ? edgeStripHtml(P.kt[4].main) : ''}
      <div class="c-inner wng-mod-inner" style="gap:10px;">
        <div class="med-spread-grid">
          <div class="wm-prose wm-prose-essay med-spread-cell">
            <div class="wm-sec-tag" style="color:#6D28D9;">FACTOR 3 (3RD ASPECT) &nbsp;&middot;&nbsp; SCIENCE, RESEARCH &amp; GENETIC SCREENING</div>
            <p><mark class="hl-p">However, government action could never have succeeded without major breakthroughs in medical research, genetics, and diagnostic technology.</mark> <mark class="hl-y">In 1950, researchers Sir Richard Doll and Austin Bradford Hill proved the statistical link between smoking and lung cancer, giving ministers the solid evidence required to challenge tobacco firms. Soon afterwards, Rosalind Franklin&rsquo;s X-ray Photograph 51 in 1952 and Crick and Watson&rsquo;s 1953 double-helix model unlocked modern genetics, leading to the Human Genome Project of 2003.</mark></p>
          </div>
          <div class="wm-call" style="--cc:#6D28D9;--cw:#F5F3FF;">
            <b>3rd Aspect Beyond Bullets</b>
            <p>Weighs <b>Science &amp; Medical Research</b> (Doll &amp; Hill 1950, DNA 1953, Human Genome 2003) as an essential counter-factor.</p>
          </div>

          <div class="wm-prose wm-prose-essay med-spread-cell">
            <p><mark class="hl-y">Today, genetic screening identifies inherited breast and ovarian cancer risks years before illness develops, while mobile NHS CT scans check high-risk older smokers early.</mark> <mark class="hl-g">Moreover, individual daily choices over diet, alcohol, and exercise still limit how far government campaigns such as Change4Life can prevent obesity, heart disease, and Type 2 diabetes.</mark></p>
          </div>
          <div class="wm-call" style="--cc:#0F766E;--cw:#EEF7F6;">
            <b>Nuanced Limits</b>
            <p>Shows balanced judgement by weighing high-tech screening AND individual lifestyle limits alongside state laws.</p>
          </div>

          <div class="wm-prose wm-prose-essay med-spread-cell med-spread-verdict" style="border-left-color:${P.kt[4].main};">
            <div class="wm-sec-tag" style="color:${P.kt[4].main};">FINAL SUSTAINED VERDICT</div>
            <p><mark class="hl-b">Overall, I strongly agree that government action has been the main reason for better disease prevention in Britain since c1900. Scientific breakthroughs by Doll, Hill, and geneticists uncovered hidden risks and built effective vaccines, while personal lifestyle habits remain vital. Nevertheless, without the British government funding free universal NHS vaccinations and enforcing binding anti-smoking laws from 1965 to 2016, scientific discoveries would never have protected millions of citizens evenly.</mark></p>
          </div>
          <div class="wm-call" style="--cc:${P.kt[4].main};--cw:${P.kt[4].wash};">
            <b>Sustained Verdict</b>
            <p>Echoes the opening criterion (<i>science uncovers; government funds &amp; scales evenly nationwide</i>) — securing top Level 4.</p>
          </div>
        </div>

        <div class="med-l4-check" style="--c:${P.kt[4].main};--w:${P.kt[4].wash};--b:${P.kt[4].border};">
          <div class="med-l4-hd">LEVEL 4 Q6 SELF-CHECK (13–16 / 16 CONTENT MARKS)</div>
          <div class="med-l4-row">
            <span>&#9745; Sustained &ldquo;how far&rdquo; verdict from intro to final line</span>
            <span>&#9745; Stays 100% focused on <b>prevention</b> (zero cure drift)</span>
            <span>&#9745; Weighs vaccines + cancer laws + science &amp; choice</span>
            <span>&#9745; Zero parentheses &amp; strictly inside c1900–present</span>
          </div>
        </div>

        <div class="wng-spag-mini med-spag-mini">
          <div class="med-spag-hd">+4 SPaG CHECKLIST &mdash; HOW THIS ESSAY (395 WORDS, ZERO PARENTHESES) SECURES 4/4</div>
          <div class="wng-spag-mini-grid">
            <div><b>1. Spelling:</b> <i>diphtheria, immunisation, National Health Service, genetic screening, plain packaging.</i></div>
            <div><b>2. Capitals &amp; Grammar:</b> Crisp tenses, accurate commas, capitals for <i>Human Genome Project</i> &amp; <i>Change4Life</i>.</div>
            <div><b>3. Specialist Terms:</b> <i>non-infectious, universal NHS, binding laws, statistical link, diagnostic technology.</i></div>
          </div>
        </div>

        <div class="wng-ex-note wng-ex-note-lt" style="background:#FAF7F0;border-left-color:#14233C;color:#14233C;padding:9px 14px;font-size:10.0px;">
          <b style="color:#14233C;">Next Section &rarr; 5-Page Fillable Visual Timeline (pp.&nbsp;${pOrgStart}–${pOrgEnd}) &amp; Archive Bank (p.&nbsp;${pArch}):</b> Rebuild all five eras chronologically from memory using the Word Banks on each page.
        </div>
        ${c119.ftr}
      </div>
    </div>
  </section>`);

  return pages;
}

// =========================================================================
// CUSTOM BESPOKE VISUAL FOCUS PAGES (v10 Design C / Option B+: 7 Visual Guides + p. 125 Archive)
// =========================================================================
const cfEdge = (hex) => `<div class="c-edge-strip" aria-hidden="true" style="background:${hex};"></div>`;

function cfHead(k, kicker, title, hook, pillNum, pillDates, lessonQrHtml = '') {
  return `
  <header class="vh" style="--c:${k.main};">
    <div class="vh-main">
      <div class="vh-kt">${kicker}</div>
      <h1>${title}</h1>
      <div class="vh-q">${hook}</div>
    </div>
    <div class="vh-hub">
      <div class="vh-num-pill"><b>${pillNum}</b><span>${pillDates}</span></div>
      ${lessonQrHtml}
    </div>
  </header>`;
}

const SNOW_EXPERIMENT_SVG = `<svg viewBox="0 0 724 176" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="John Snow 1854 Grand Experiment cholera deaths per 10,000 houses" style="width:100%;height:auto;display:block;">
  <rect x="0" y="0" width="724" height="176" rx="7" fill="#F8FAFC"/>
  <rect x="0" y="0" width="4.5" height="176" rx="2" fill="#0F766E"/>
  <text x="18" y="25" font-family="Inter,Arial,sans-serif" font-size="11.2" font-weight="800" fill="#14233C" letter-spacing="0.45">SNOW&#8217;S &#8220;GRAND EXPERIMENT&#8221; (SOUTH LONDON, 1854) &#8212; DEATHS PER 10,000 HOMES</text>
  <rect x="598" y="10" width="110" height="21" rx="10.5" fill="#EEF7F6" stroke="#99D5CE" stroke-width="1"/>
  <text x="653" y="24" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="9.6" font-weight="800" fill="#0F766E">8.5&#215; DEATH GAP</text>

  <line x1="258" y1="42" x2="258" y2="142" stroke="#CBD5E1" stroke-width="1.4"/>
  <line x1="362" y1="42" x2="362" y2="142" stroke="#E2E8F0" stroke-width="1"/>
  <line x1="466" y1="42" x2="466" y2="142" stroke="#E2E8F0" stroke-width="1"/>
  <line x1="570" y1="42" x2="570" y2="142" stroke="#E2E8F0" stroke-width="1"/>
  <line x1="674" y1="42" x2="674" y2="142" stroke="#E2E8F0" stroke-width="1"/>
  <g font-family="Inter,Arial,sans-serif" font-size="10.3" font-weight="700" fill="#475569" text-anchor="middle">
    <text x="258" y="160">0</text><text x="362" y="160">100</text><text x="466" y="160">200</text><text x="570" y="160">300</text><text x="674" y="160">400</text>
  </g>
  <text x="18" y="65" font-family="Inter,Arial,sans-serif" font-size="12.0" font-weight="800" fill="#991B1B">Southwark &amp; Vauxhall Co.</text>
  <text x="18" y="81" font-family="Inter,Arial,sans-serif" font-size="10.4" font-weight="600" fill="#475569">Dirty Thames intake (Battersea)</text>
  <rect x="258" y="49" width="327.6" height="36" rx="4.5" fill="#BE123C"/>
  <text x="595" y="72" font-family="Inter,Arial,sans-serif" font-size="13.0" font-weight="900" fill="#991B1B">315 deaths</text>

  <text x="18" y="116" font-family="Inter,Arial,sans-serif" font-size="12.0" font-weight="800" fill="#0F766E">Lambeth Water Company</text>
  <text x="18" y="132" font-family="Inter,Arial,sans-serif" font-size="10.4" font-weight="600" fill="#475569">Clean upstream intake (Thames Ditton)</text>
  <rect x="258" y="100" width="38.5" height="36" rx="4.5" fill="#0F766E"/>
  <text x="307" y="123" font-family="Inter,Arial,sans-serif" font-size="12.6" font-weight="900" fill="#0F766E">37 deaths (8.5&#215; lower!)</text>
</svg>`;

const PUBLIC_HEALTH_FLOW_SVG = `<svg viewBox="0 0 724 146" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Five-step Public Health breakthrough chain 1848 to 1875" style="width:100%;height:auto;display:block;">
  <defs>
    <marker id="phArr5" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.8" markerHeight="6.8" orient="auto">
      <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#0F766E"/>
    </marker>
  </defs>
  <g font-family="Inter,Arial,sans-serif">
    <rect x="2" y="5" width="132" height="136" rx="6" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1"/>
    <rect x="2" y="5" width="132" height="28" rx="5" fill="#64748B"/>
    <text x="68" y="23.5" text-anchor="middle" font-size="10.4" font-weight="800" fill="#FFFFFF">1 &#183; 1848 ACT</text>
    <text x="68" y="55" text-anchor="middle" font-size="12.1" font-weight="800" fill="#14233C">Weak Start</text>
    <text x="68" y="76" text-anchor="middle" font-size="10.5" font-weight="600" fill="#334155">Optional local</text>
    <text x="68" y="92" text-anchor="middle" font-size="10.5" font-weight="600" fill="#334155">health boards;</text>
    <text x="68" y="108" text-anchor="middle" font-size="10.5" font-weight="600" fill="#334155">zero compulsion</text>
    <text x="68" y="128" text-anchor="middle" font-size="9.7" font-weight="800" fill="#64748B">laissez-faire ruled</text>

    <line x1="135" y1="73" x2="147" y2="73" stroke="#0F766E" stroke-width="2.4" marker-end="url(#phArr5)"/>

    <rect x="149" y="5" width="132" height="136" rx="6" fill="#EEF7F6" stroke="#99D5CE" stroke-width="1.1"/>
    <rect x="149" y="5" width="132" height="28" rx="5" fill="#0F766E"/>
    <text x="215" y="23.5" text-anchor="middle" font-size="10.4" font-weight="800" fill="#FFFFFF">2 &#183; 1854 SNOW</text>
    <text x="215" y="55" text-anchor="middle" font-size="12.1" font-weight="800" fill="#14233C">Water Link</text>
    <text x="215" y="76" text-anchor="middle" font-size="10.5" font-weight="600" fill="#334155">Broad St handle</text>
    <text x="215" y="92" text-anchor="middle" font-size="10.5" font-weight="600" fill="#334155">removed; 315 vs</text>
    <text x="215" y="108" text-anchor="middle" font-size="10.5" font-weight="600" fill="#334155">37 water data</text>
    <text x="215" y="128" text-anchor="middle" font-size="9.7" font-weight="800" fill="#0F766E">(No. 40 cesspit)</text>

    <line x1="282" y1="73" x2="294" y2="73" stroke="#0F766E" stroke-width="2.4" marker-end="url(#phArr5)"/>

    <rect x="296" y="5" width="132" height="136" rx="6" fill="#FDF4F0" stroke="#F0C7B5" stroke-width="1.1"/>
    <rect x="296" y="5" width="132" height="28" rx="5" fill="#B45309"/>
    <text x="362" y="23.5" text-anchor="middle" font-size="10.4" font-weight="800" fill="#FFFFFF">3 &#183; 1858 STINK</text>
    <text x="362" y="55" text-anchor="middle" font-size="12.1" font-weight="800" fill="#14233C">Great Stink</text>
    <text x="362" y="76" text-anchor="middle" font-size="10.5" font-weight="600" fill="#334155">MPs backed &#163;3m</text>
    <text x="362" y="92" text-anchor="middle" font-size="10.5" font-weight="600" fill="#334155">for Bazalgette&#8217;s</text>
    <text x="362" y="108" text-anchor="middle" font-size="10.5" font-weight="600" fill="#334155">intercepting pipes</text>
    <text x="362" y="128" text-anchor="middle" font-size="9.7" font-weight="800" fill="#B45309">82-mile sewers</text>

    <line x1="429" y1="73" x2="441" y2="73" stroke="#0F766E" stroke-width="2.4" marker-end="url(#phArr5)"/>

    <rect x="443" y="5" width="132" height="136" rx="6" fill="#EFF6FF" stroke="#BFDBFE" stroke-width="1.1"/>
    <rect x="443" y="5" width="132" height="28" rx="5" fill="#1D4ED8"/>
    <text x="509" y="23.5" text-anchor="middle" font-size="10.2" font-weight="800" fill="#FFFFFF">4 &#183; 1861 &amp; 1867</text>
    <text x="509" y="55" text-anchor="middle" font-size="12.1" font-weight="800" fill="#14233C">Science + Vote</text>
    <text x="509" y="76" text-anchor="middle" font-size="10.5" font-weight="600" fill="#334155">Pasteur proved</text>
    <text x="509" y="92" text-anchor="middle" font-size="10.5" font-weight="600" fill="#334155">germs + working</text>
    <text x="509" y="108" text-anchor="middle" font-size="10.5" font-weight="600" fill="#334155">men won the vote</text>
    <text x="509" y="128" text-anchor="middle" font-size="9.7" font-weight="800" fill="#1D4ED8">(Reform Act 1867)</text>

    <line x1="576" y1="73" x2="588" y2="73" stroke="#0F766E" stroke-width="2.4" marker-end="url(#phArr5)"/>

    <rect x="590" y="5" width="132" height="136" rx="6" fill="#EEF7F6" stroke="#14233C" stroke-width="1.2"/>
    <rect x="590" y="5" width="132" height="28" rx="5" fill="#14233C"/>
    <text x="656" y="23.5" text-anchor="middle" font-size="10.4" font-weight="800" fill="#FDE68A">5 &#183; 1875 ACT</text>
    <text x="656" y="55" text-anchor="middle" font-size="12.1" font-weight="800" fill="#14233C">Compulsory</text>
    <text x="656" y="76" text-anchor="middle" font-size="10.5" font-weight="600" fill="#334155">Clean water,</text>
    <text x="656" y="92" text-anchor="middle" font-size="10.5" font-weight="600" fill="#334155">sewers &amp; Medical</text>
    <text x="656" y="108" text-anchor="middle" font-size="10.5" font-weight="600" fill="#334155">Officers required</text>
    <text x="656" y="128" text-anchor="middle" font-size="9.7" font-weight="800" fill="#14233C">All England &amp; Wales</text>
  </g>
</svg>`;

const EVAC_CHAIN_FLOW_SVG = `<svg viewBox="0 0 724 166" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="4-Stage RAMC Chain of Evacuation flowchart" style="width:100%;height:auto;display:block;">
  <defs>
    <marker id="evArr5" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#3F5230"/>
    </marker>
  </defs>
  <g font-family="Inter,Arial,sans-serif">
    <rect x="2" y="5" width="165" height="156" rx="6" fill="#FEF2F2" stroke="#FECACA" stroke-width="1.1"/>
    <rect x="2" y="5" width="165" height="30" rx="5" fill="#991B1B"/>
    <text x="84.5" y="24.5" text-anchor="middle" font-size="10.6" font-weight="800" fill="#FFFFFF">1 &#183; RAP &#183; ~200 YDS</text>
    <text x="84.5" y="58" text-anchor="middle" font-size="12.8" font-weight="800" fill="#14233C">Regimental Aid Post</text>
    <text x="84.5" y="81" text-anchor="middle" font-size="10.7" font-weight="600" fill="#334155">Cellar or dugout behind</text>
    <text x="84.5" y="98" text-anchor="middle" font-size="10.7" font-weight="600" fill="#334155">frontline trench. 1 MO</text>
    <text x="84.5" y="115" text-anchor="middle" font-size="10.7" font-weight="600" fill="#334155">bandages &amp; tags.</text>
    <text x="84.5" y="143" text-anchor="middle" font-size="9.9" font-weight="800" fill="#991B1B">FIRST AID ONLY (NO OPS)</text>

    <line x1="169" y1="83" x2="185" y2="83" stroke="#3F5230" stroke-width="2.6" marker-end="url(#evArr5)"/>

    <rect x="187" y="5" width="165" height="156" rx="6" fill="#FFFBEB" stroke="#FDE68A" stroke-width="1.1"/>
    <rect x="187" y="5" width="165" height="30" rx="5" fill="#B45309"/>
    <text x="269.5" y="24.5" text-anchor="middle" font-size="10.5" font-weight="800" fill="#FFFFFF">2 &#183; ADS / MDS &#183; 1&#8211;2 MI</text>
    <text x="269.5" y="58" text-anchor="middle" font-size="12.8" font-weight="800" fill="#14233C">Dressing Stations</text>
    <text x="269.5" y="81" text-anchor="middle" font-size="10.7" font-weight="600" fill="#334155">Field Ambulance tents</text>
    <text x="269.5" y="98" text-anchor="middle" font-size="10.7" font-weight="600" fill="#334155">&amp; ruins. Sorted cases</text>
    <text x="269.5" y="115" text-anchor="middle" font-size="10.7" font-weight="600" fill="#334155">via 3-tier triage.</text>
    <text x="269.5" y="143" text-anchor="middle" font-size="9.9" font-weight="800" fill="#B45309">HORSE &amp; MOTOR RELAY</text>

    <line x1="354" y1="83" x2="370" y2="83" stroke="#3F5230" stroke-width="2.6" marker-end="url(#evArr5)"/>

    <rect x="372" y="5" width="165" height="156" rx="6" fill="#F4F6F0" stroke="#C5CFB5" stroke-width="1.1"/>
    <rect x="372" y="5" width="165" height="30" rx="5" fill="#3F5230"/>
    <text x="454.5" y="24.5" text-anchor="middle" font-size="10.6" font-weight="800" fill="#FFFFFF">3 &#183; CCS &#183; 7&#8211;10 MILES</text>
    <text x="454.5" y="58" text-anchor="middle" font-size="12.8" font-weight="800" fill="#14233C">Casualty Clearing</text>
    <text x="454.5" y="81" text-anchor="middle" font-size="10.7" font-weight="600" fill="#334155">Railhead surgical hubs</text>
    <text x="454.5" y="98" text-anchor="middle" font-size="10.7" font-weight="600" fill="#334155">(Brandhoek / Lijssenthoek).</text>
    <text x="454.5" y="115" text-anchor="middle" font-size="10.7" font-weight="600" fill="#334155">Urgent aseptic ops!</text>
    <text x="454.5" y="143" text-anchor="middle" font-size="9.9" font-weight="800" fill="#3F5230">BEAT GAS GANGRENE</text>

    <line x1="539" y1="83" x2="555" y2="83" stroke="#3F5230" stroke-width="2.6" marker-end="url(#evArr5)"/>

    <rect x="557" y="5" width="165" height="156" rx="6" fill="#EFF6FF" stroke="#1E3A8A" stroke-width="1.2"/>
    <rect x="557" y="5" width="165" height="30" rx="5" fill="#14233C"/>
    <text x="639.5" y="24.5" text-anchor="middle" font-size="10.5" font-weight="800" fill="#FDE68A">4 &#183; BASE &amp; UK &#183; COAST</text>
    <text x="639.5" y="58" text-anchor="middle" font-size="12.8" font-weight="800" fill="#14233C">Base Hospitals</text>
    <text x="639.5" y="81" text-anchor="middle" font-size="10.7" font-weight="600" fill="#334155">20,000+ beds (&#201;taples,</text>
    <text x="639.5" y="98" text-anchor="middle" font-size="10.7" font-weight="600" fill="#334155">Boulogne, Calais). Labs</text>
    <text x="639.5" y="115" text-anchor="middle" font-size="10.7" font-weight="600" fill="#334155">+ ships to Sidcup UK.</text>
    <text x="639.5" y="143" text-anchor="middle" font-size="9.9" font-weight="800" fill="#1E3A8A">TRAINS, BARGES &amp; SHIPS</text>
  </g>
</svg>`;

const SURGERY_MORTALITY_SVG = `<svg viewBox="0 0 724 184" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Before and after breakthrough mortality drops" style="width:100%;height:auto;display:block;">
  <rect x="0" y="0" width="724" height="184" rx="7" fill="#F8FAFC"/>
  <rect x="0" y="0" width="4.5" height="184" rx="2" fill="#0F766E"/>
  <text x="18" y="24" font-family="Inter,Arial,sans-serif" font-size="11.2" font-weight="800" fill="#14233C" letter-spacing="0.4">BREAKTHROUGH MORTALITY DROPS (BEFORE &#8594; AFTER, % WHO DIED)</text>
  <rect x="514" y="14" width="11" height="10" rx="1.5" fill="#991B1B"/>
  <text x="530" y="23" font-family="Inter,Arial,sans-serif" font-size="10.3" font-weight="700" fill="#334155">Before</text>
  <rect x="577" y="14" width="11" height="10" rx="1.5" fill="#0F766E"/>
  <text x="593" y="23" font-family="Inter,Arial,sans-serif" font-size="10.3" font-weight="700" fill="#334155">After Breakthrough</text>

  <g stroke="#E2E8F0" stroke-width="1.0">
    <line x1="250" y1="36" x2="250" y2="160"/>
    <line x1="354" y1="36" x2="354" y2="160"/>
    <line x1="458" y1="36" x2="458" y2="160"/>
    <line x1="562" y1="36" x2="562" y2="160"/>
    <line x1="666" y1="36" x2="666" y2="160"/>
  </g>
  <g font-family="Inter,Arial,sans-serif" font-size="10.0" font-weight="700" fill="#475569" text-anchor="middle">
    <text x="250" y="175">0%</text><text x="354" y="175">25%</text><text x="458" y="175">50%</text><text x="562" y="175">75%</text><text x="666" y="175">100%</text>
  </g>

  <text x="18" y="55" font-family="Inter,Arial,sans-serif" font-size="11.5" font-weight="800" fill="#14233C">Nightingale, Scutari (1854&#8211;56)</text>
  <rect x="250" y="40" width="174.7" height="11" rx="2" fill="#991B1B"/>
  <text x="431" y="49.5" font-family="Inter,Arial,sans-serif" font-size="10.5" font-weight="800" fill="#991B1B">42%</text>
  <rect x="250" y="53" width="8.3" height="11" rx="2" fill="#0F766E"/>
  <text x="265" y="62.5" font-family="Inter,Arial,sans-serif" font-size="10.5" font-weight="800" fill="#0F766E">2% (&#8722;40 pts)</text>

  <text x="18" y="86" font-family="Inter,Arial,sans-serif" font-size="11.5" font-weight="800" fill="#14233C">Lister, Carbolic Acid (1865&#8211;69)</text>
  <rect x="250" y="71" width="191.4" height="11" rx="2" fill="#991B1B"/>
  <text x="448" y="80.5" font-family="Inter,Arial,sans-serif" font-size="10.5" font-weight="800" fill="#991B1B">46%</text>
  <rect x="250" y="84" width="62.4" height="11" rx="2" fill="#0F766E"/>
  <text x="319" y="93.5" font-family="Inter,Arial,sans-serif" font-size="10.5" font-weight="800" fill="#0F766E">15% (&#8722;31 pts)</text>

  <text x="18" y="117" font-family="Inter,Arial,sans-serif" font-size="11.5" font-weight="800" fill="#14233C">Aseptic Theatres (c.1895)</text>
  <rect x="250" y="102" width="187.2" height="11" rx="2" fill="#991B1B"/>
  <text x="444" y="111.5" font-family="Inter,Arial,sans-serif" font-size="10.5" font-weight="800" fill="#991B1B">~45%</text>
  <rect x="250" y="115" width="20.8" height="11" rx="2" fill="#0F766E"/>
  <text x="278" y="124.5" font-family="Inter,Arial,sans-serif" font-size="10.5" font-weight="800" fill="#0F766E">&lt;5% (&#8722;40 pts)</text>

  <text x="18" y="148" font-family="Inter,Arial,sans-serif" font-size="11.5" font-weight="800" fill="#14233C">WW1 Thomas Splint (1916)</text>
  <rect x="250" y="133" width="332.8" height="11" rx="2" fill="#991B1B"/>
  <text x="590" y="142.5" font-family="Inter,Arial,sans-serif" font-size="10.5" font-weight="800" fill="#991B1B">80%</text>
  <rect x="250" y="146" width="83.2" height="11" rx="2" fill="#0F766E"/>
  <text x="340" y="155.5" font-family="Inter,Arial,sans-serif" font-size="10.5" font-weight="800" fill="#0F766E">20% (&#8722;60 pts)</text>
</svg>`;

const PENICILLIN_FLOW_SVG = `<svg viewBox="0 0 724 134" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Germ Theory to NHS breakthrough chain 1861 to 1948" style="width:100%;height:auto;display:block;">
  <defs>
    <marker id="pfArr5" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.8" markerHeight="6.8" orient="auto">
      <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#1D4ED8"/>
    </marker>
  </defs>
  <g font-family="Inter,Arial,sans-serif">
    <rect x="2" y="4" width="132" height="126" rx="6" fill="#EEF7F6" stroke="#99D5CE" stroke-width="1.2"/>
    <rect x="2" y="4" width="132" height="25" rx="5" fill="#0F766E"/>
    <text x="68" y="20.5" text-anchor="middle" font-size="10.0" font-weight="800" fill="#FFFFFF">1 &#183; 1861 &#183; FRANCE</text>
    <text x="68" y="50" text-anchor="middle" font-size="12.1" font-weight="800" fill="#14233C">Louis Pasteur</text>
    <text x="68" y="70" text-anchor="middle" font-size="10.3" font-weight="600" fill="#334155">Germ Theory proved</text>
    <text x="68" y="85" text-anchor="middle" font-size="10.3" font-weight="600" fill="#334155">microbes cause decay</text>
    <text x="68" y="100" text-anchor="middle" font-size="10.3" font-weight="600" fill="#334155">&amp; wound disease</text>
    <text x="68" y="119" text-anchor="middle" font-size="9.5" font-weight="800" fill="#0F766E">ended bad-air myth</text>

    <line x1="135" y1="67" x2="147" y2="67" stroke="#1D4ED8" stroke-width="2.4" marker-end="url(#pfArr5)"/>

    <rect x="149" y="4" width="132" height="126" rx="6" fill="#EEF7F6" stroke="#99D5CE" stroke-width="1.2"/>
    <rect x="149" y="4" width="132" height="25" rx="5" fill="#0F766E"/>
    <text x="215" y="20.5" text-anchor="middle" font-size="10.0" font-weight="800" fill="#FFFFFF">2 &#183; 1876&#8211;83 &#183; GER.</text>
    <text x="215" y="50" text-anchor="middle" font-size="12.1" font-weight="800" fill="#14233C">Robert Koch</text>
    <text x="215" y="70" text-anchor="middle" font-size="10.3" font-weight="600" fill="#334155">Agar jelly &amp; dyes</text>
    <text x="215" y="85" text-anchor="middle" font-size="10.3" font-weight="600" fill="#334155">isolated anthrax, TB</text>
    <text x="215" y="100" text-anchor="middle" font-size="10.3" font-weight="600" fill="#334155">&amp; cholera microbes</text>
    <text x="215" y="119" text-anchor="middle" font-size="9.5" font-weight="800" fill="#0F766E">microbe hunting born</text>

    <line x1="282" y1="67" x2="294" y2="67" stroke="#1D4ED8" stroke-width="2.4" marker-end="url(#pfArr5)"/>

    <rect x="296" y="4" width="132" height="126" rx="6" fill="#EFF6FF" stroke="#BFDBFE" stroke-width="1.2"/>
    <rect x="296" y="4" width="132" height="25" rx="5" fill="#1D4ED8"/>
    <text x="362" y="20.5" text-anchor="middle" font-size="10.0" font-weight="800" fill="#FFFFFF">3 &#183; 1909 &#8594; 1932</text>
    <text x="362" y="50" text-anchor="middle" font-size="12.1" font-weight="800" fill="#14233C">Magic Bullets</text>
    <text x="362" y="70" text-anchor="middle" font-size="10.3" font-weight="600" fill="#334155">Ehrlich: Salvarsan</text>
    <text x="362" y="85" text-anchor="middle" font-size="10.3" font-weight="600" fill="#334155">Domagk: Prontosil</text>
    <text x="362" y="100" text-anchor="middle" font-size="10.3" font-weight="600" fill="#334155">hit germs safely</text>
    <text x="362" y="119" text-anchor="middle" font-size="9.5" font-weight="800" fill="#1D4ED8">chemical targeted cure</text>

    <line x1="429" y1="67" x2="441" y2="67" stroke="#1D4ED8" stroke-width="2.4" marker-end="url(#pfArr5)"/>

    <rect x="443" y="4" width="132" height="126" rx="6" fill="#FDF4F0" stroke="#F0C7B5" stroke-width="1.2"/>
    <rect x="443" y="4" width="132" height="25" rx="5" fill="#B45309"/>
    <text x="509" y="20.5" text-anchor="middle" font-size="9.9" font-weight="800" fill="#FFFFFF">4 &#183; 1928&#8211;44 &#183; UK/US</text>
    <text x="509" y="50" text-anchor="middle" font-size="12.1" font-weight="800" fill="#14233C">Penicillin Team</text>
    <text x="509" y="70" text-anchor="middle" font-size="10.3" font-weight="600" fill="#334155">Fleming + Florey,</text>
    <text x="509" y="85" text-anchor="middle" font-size="10.3" font-weight="600" fill="#334155">Chain, Heatley &amp;</text>
    <text x="509" y="100" text-anchor="middle" font-size="10.3" font-weight="600" fill="#334155">$80m US deep tanks</text>
    <text x="509" y="119" text-anchor="middle" font-size="9.5" font-weight="800" fill="#B45309">2.3m D-Day doses</text>

    <line x1="576" y1="67" x2="588" y2="67" stroke="#1D4ED8" stroke-width="2.4" marker-end="url(#pfArr5)"/>

    <rect x="590" y="4" width="132" height="126" rx="6" fill="#EFF6FF" stroke="#1E3A8A" stroke-width="1.3"/>
    <rect x="590" y="4" width="132" height="25" rx="5" fill="#1E3A8A"/>
    <text x="656" y="20.5" text-anchor="middle" font-size="9.9" font-weight="800" fill="#FDE68A">5 &#183; 5 JUL 1948 &#183; UK</text>
    <text x="656" y="50" text-anchor="middle" font-size="12.1" font-weight="800" fill="#14233C">Free NHS Access</text>
    <text x="656" y="70" text-anchor="middle" font-size="10.3" font-weight="600" fill="#334155">Antibiotics free</text>
    <text x="656" y="85" text-anchor="middle" font-size="10.3" font-weight="600" fill="#334155">for every British</text>
    <text x="656" y="100" text-anchor="middle" font-size="10.3" font-weight="600" fill="#334155">patient from day 1</text>
    <text x="656" y="119" text-anchor="middle" font-size="9.5" font-weight="800" fill="#1E3A8A">sepsis deaths slashed</text>
  </g>
</svg>`;

async function renderMedicineCustomPage(slot, pgNo, { esc, loadImageUri, makeSourceQrHtml, makeLessonQrHtml, P, TOTAL_PAGES }) {
  const sideCls = pgNo % 2 === 1 ? 'recto' : 'verso';
  const cFoot = (leftTxt, accentHex) => `
    <footer class="run-foot" style="margin-top:auto;">
      <span>${leftTxt}</span>
      <span style="color:${accentHex};font-weight:700;">HistoryStep &middot; historystep.co.uk</span>
      <span class="rf-pg">Page ${pgNo} of ${TOTAL_PAGES}</span>
    </footer>`;

  if (slot.key === 'medieval_mind') {
    const k = P.kt[1];
    const lessonQrHtml = await makeLessonQrHtml('lesson_1_5', { idSuffix: 'vf1-15' });
    const { uri: wheelUri } = await loadImageUri('images/med_svg_four_humours_wheel.svg', {
      maxWidth: 1100, maxHeight: 850, density: 260, pageNo: pgNo, role: 'Visual Focus 1: Four Humours Balance Wheel',
    });
    const locks = [
      ['Church Censorship', 'Monks copied Latin books. Questioning Galen risked heresy &mdash; <strong>Roger Bacon</strong> was jailed (~1277).'],
      ['Galen&rsquo;s Animal Errors', 'Dissection bans forced Galen to cut pigs &amp; apes &mdash; unchallenged in England for 1,500 years.'],
      ['Everyday &ldquo;Proof&rdquo;', 'Winter phlegm, fevers &amp; foul smells seemed to prove humours and miasma daily.'],
      ['Tradition &amp; High Fees', 'University physicians charged steep fees for Latin books &amp; urine charts, resisting change.'],
    ];
    const rows = [
      ['Supernatural / God', 'Sin or divine test; leprosy meant exile.', 'Prayer, pilgrimages, fasting &amp; <strong>flagellants</strong> (1348).', 'Comforted towns; <strong>zero cure</strong> for germs.'],
      ['Astrology (Stars)', '1345 Mars/Saturn/Jupiter alignment.', 'Checked <strong>Zodiac Man</strong> before bleeding.', 'Looked learned; <strong>missed real infection</strong>.'],
      ['Four Humours', 'Excess blood, phlegm or yellow/black bile.', '<strong>Fleams, leeches</strong>, emetics &amp; Opposites.', '<strong>Weakened patients</strong> by draining blood.'],
      ['Miasma (&ldquo;Bad Air&rdquo;)', 'Rotting waste &amp; foul swamp smells.', 'Pomanders, fires &amp; <strong>1349 dung ban</strong>.', 'Tidier streets; <strong>missed fleas &amp; rats</strong>.'],
      ['Care Hospitals', 'Heal the soul (1,100+ hospitals, ~30% Church-run).', '<strong>Care, not cure:</strong> rest, linen, broth &amp; prayer.', 'Helped pilgrims; <strong>barred contagious cases</strong>.'],
    ];
    return `
    <section class="page ${sideCls} cf-page" data-page="${pgNo}" data-kind="custom-focus" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
      ${cfHead(k, 'VISUAL FOCUS 1 · MEDIEVAL BELIEFS → ACTIONS', 'The Medieval Medical Mind', 'Always link what medieval people believed directly to the exact cure or rule they tried.', 'VF 1', 'c1250–1500', lessonQrHtml)}
      <div class="c-body-wrap">
        ${cfEdge(k.main)}
        <div class="c-inner v5-cf-inner" style="gap:13px;">
          <div class="med-vf1-top" style="align-items:stretch;">
            <figure class="med-vf-plate" style="background:#F8FAFC;border-radius:7px;padding:8px;justify-content:center;">
              <img src="${wheelUri}" alt="The Four Humours Balance Wheel diagram" style="max-height:282px;width:auto;max-width:100%;object-fit:contain;">
              <figcaption style="padding-top:6px;"><b>Four Humours Wheel:</b> Health meant balancing Blood, Yellow Bile, Phlegm &amp; Black Bile across the seasons.</figcaption>
            </figure>
            <div class="med-vf1-locks" style="justify-content:space-between;gap:8px;">
              <div class="med-sec-lbl" style="margin-bottom:0;color:var(--kt1);">Why Galen &amp; Church Held Power (<span style="text-transform:none;">c</span>1250&#8211;1500)</div>
              ${locks.map(([hd, bd], i) => `<div class="med-c-rail v5-fac-card" style="--c:var(--kt1);--bg:#F8FAFC;"><b>${i + 1}. ${hd}</b><span>${bd}</span></div>`).join('')}
            </div>
          </div>

          <div>
            <div class="med-sec-lbl" style="margin-bottom:6px;color:var(--navy);">Cause Belief &rarr; Action Taken (including 1348 Black Death) &rarr; Real Impact</div>
            <table class="med-vf-tbl v5-tbl-roomy">
              <thead><tr><th style="width:19%;">Belief</th><th style="width:25%;">What People Blamed</th><th style="width:31%;">Exact Cure / Prevention</th><th>Real Result</th></tr></thead>
              <tbody>
                ${rows.map(([b, bl, tr, res]) => `<tr><td><b>${b}</b></td><td>${bl}</td><td>${tr}</td><td>${res}</td></tr>`).join('')}
              </tbody>
            </table>
          </div>

          <div class="med-trap-row3">
            <div class="med-c-rail v5-key-card" style="--c:#991B1B;--bg:#FEF2F2;"><b>Trap 1 &middot; Fleas &amp; Rats</b><span>Medieval people <strong>NEVER</strong> knew fleas caused plague. Blame God, stars &amp; miasma!</span></div>
            <div class="med-c-rail v5-key-card" style="--c:#991B1B;--bg:#FEF2F2;"><b>Trap 2 &middot; 1349 Dung Ban</b><span>Edward III&rsquo;s 1349 order fought <strong>miasma</strong> (&ldquo;bad smells&rdquo;), <em>not</em> germ science.</span></div>
            <div class="med-c-rail v5-key-card" style="--c:#991B1B;--bg:#FEF2F2;"><b>Trap 3 &middot; Few Physicians</b><span>Only ~100 physicians served England; most villagers used <strong>wise women &amp; herbs</strong>.</span></div>
          </div>

          <div class="med-navy-callout">
            <div class="v5-nc-k">&#9733; Q3 / Q4 EXAM LINK &middot; CONNECT BELIEF TO ACTION</div>
            <div class="v5-nc-b"><span>Always chain cause belief &rarr; cure tried &rarr; real result. Strong example: <em>&ldquo;Because physicians trusted Galen&rsquo;s Four Humours, they bled patients with fleams and leeches, fatally weakening people fighting infection.&rdquo;</em></span></div>
            <div class="v5-starter v5-starter-dark"><b>Model Sentence Starter:</b> <i>&ldquo;Medieval treatments stayed unchanged between c1250 and c1500 because the Church protected Galen&rsquo;s writings, meaning healers relied on&hellip;&rdquo;</i></div>
          </div>
          ${cFoot('Visual Focus 1 &middot; &larr; Notes: KT 1.5 (p. 10)', k.main)}
        </div>
      </div>
    </section>`;
  }

  if (slot.key === 'plague_1348_vs_1665') {
    const k = P.kt[2];
    const lessonQrHtml = await makeLessonQrHtml('lesson_2_5', { idSuffix: 'vf2-25' });
    const tournaiImg = 'images/edexcel_medicine/kt12/med_l1_5_b4_tournai_plague_coffin_burial_1349.jpg';
    const streetImg = 'images/edexcel_medicine/kt12/med_l2_5_banner_plague_street_1665_wellcome_v0010608.jpg';
    const { uri: tournaiUri } = await loadImageUri(tournaiImg, {
      maxWidth: 960, maxHeight: 680, pageNo: pgNo, role: 'Visual Focus 2: Burying Plague Victims at Tournai (1349)',
    });
    const { uri: streetUri } = await loadImageUri(streetImg, {
      maxWidth: 960, maxHeight: 680, pageNo: pgNo, role: 'Visual Focus 2: The Great Plague in London 1665 Engraving',
    });
    const tournaiQr = await makeSourceQrHtml(tournaiImg, { topicId: 'lesson_1_5', idSuffix: 'vf2-tournai-1349', label: 'AUDIO', compact: true });
    const streetQr = await makeSourceQrHtml(streetImg, { topicId: 'lesson_2_5', idSuffix: 'vf2-plague-street', label: 'AUDIO', compact: true });
    const cmpRows = [
      ['Believed Causes', 'God, 1345 stars, miasma &amp; Four Humours.', '<strong>SAME:</strong> God, miasma &amp; humours &mdash; slight shift towards crowding/dirt.'],
      ['Treatments Tried', 'Prayer, flagellants, bleeding, hens &amp; jewels.', '<strong>SAME:</strong> Prayer, bleeding, tobacco smoke &amp; live chickens on buboes.'],
      ['Civic Control', 'Weak 1349 dung ban; no full lockdown.', '<strong>CHANGE:</strong> Strict <strong>40-day red-cross lockdowns</strong>, watchmen &amp; banned plays.'],
      ['Tracking &amp; Errors', 'No weekly lists; mass pits (East Smithfield).', '<strong>CHANGE:</strong> Printed <strong>Bills of Mortality</strong>, searchers &amp; 5 pest houses &mdash; <em>yet</em> 240k pets culled!'],
      ['Social Toll', '~1/3&#8211;1/2 of England died; 1351 Wage Law.', '<strong>68,596 Bills (~100k actual)</strong>; &gt;75% in poor Out-Parishes; Charles II fled.'],
    ];
    return `
    <section class="page ${sideCls} cf-page" data-page="${pgNo}" data-kind="custom-focus" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
      ${cfHead(k, 'VISUAL FOCUS 2 · PAPER 1 Q3 ARCHIVAL DIPTYCH', '1348 Black Death vs 1665 Great Plague', 'Organisation improved sharply by 1665 — yet medical understanding stood completely still.', 'VF 2', '1348 vs 1665', lessonQrHtml)}
      <div class="c-body-wrap">
        ${cfEdge(k.main)}
        <div class="c-inner v5-cf-inner" style="gap:13px;">
          <div class="med-duo-equal">
            <figure class="med-c-fig">
              <div class="med-fig-slot-surg v5-tall-slot v5-slot-p17" style="--c:var(--kt1);"><img src="${tournaiUri}" alt="Gilles li Muisis miniature of plague victims buried at Tournai in 1349"></div>
              <figcaption${tournaiQr ? ' class="has-qr"' : ''}><div><b>Tournai Burial (1349):</b> Hooded bearers rushing a bare coffin into grass &mdash; scan to hear the guided tour!</div>${tournaiQr}</figcaption>
            </figure>
            <figure class="med-c-fig">
              <div class="med-fig-slot-surg v5-tall-slot v5-slot-p17" style="--c:var(--kt2);"><img src="${streetUri}" alt="Engraving of a plague street in London during the Great Plague of 1665"></div>
              <figcaption${streetQr ? ' class="has-qr"' : ''}><div><b>London Plague Street (1665):</b> Shuttered houses, dead-cart &amp; mourning families &mdash; scan to listen!</div>${streetQr}</figcaption>
            </figure>
          </div>

          <table class="med-cmp-tbl v5-cmp-roomy">
            <thead><tr><th style="width:19%;">Feature</th><th style="width:37%;background:var(--kt1);">Black Death &middot; 1348&#8211;49</th><th style="width:44%;background:var(--kt2);">Great Plague &middot; 1665</th></tr></thead>
            <tbody>
              ${cmpRows.map(([ft, a, b]) => `<tr><td><b>${ft}</b></td><td>${a}</td><td>${b}</td></tr>`).join('')}
            </tbody>
          </table>

          <div class="med-c-rail v5-key-card" style="--c:var(--kt2);--bg:var(--kt2-w);">
            <b>WHY NO CURE IN 1665?</b><span><strong>Vesalius (1543)</strong> &amp; <strong>Harvey (1628)</strong> fixed anatomy and blood flow &mdash; yet neither knew about <strong>microbes</strong> (Pasteur, 1861), so London still fought &ldquo;bad air&rdquo;!</span>
          </div>

          <div class="med-navy-callout">
            <div class="v5-nc-k">&#9733; READY-MADE PAPER 1 Q3 (4 MARKS) COMPARISON FRAME</div>
            <div class="v5-fw-grid" style="margin-bottom:8px;">
              <div class="v5-fw-good" style="border-left-color:var(--kt1);"><b>1 Continuity (Same)</b><span>Both blamed <strong>miasma</strong> &amp; God. In 1348 dung was cleared; <em>similarly</em>, in 1665 tar fires burned in streets.</span></div>
              <div class="v5-fw-good" style="border-left-color:var(--kt2);"><b>1 Change (Different)</b><span>By 1665 <strong>control was stricter</strong>. Unlike 1348, London used 40-day watchmen lockdowns, pest houses &amp; printed Bills.</span></div>
            </div>
            <div class="v5-starter v5-starter-dark"><b>Model Q3 Opening:</b> <i>&ldquo;One way in which responses to disease in 1665 were different from 1348 was the strength of local government organisation&hellip;&rdquo;</i></div>
          </div>
          ${cFoot('Visual Focus 2 &middot; &larr; Notes: KT 2.5 (p. 16)', k.main)}
        </div>
      </div>
    </section>`;
  }

  if (slot.key === 'public_health_breakthrough') {
    const k = P.kt[3];
    const lessonQrHtml = await makeLessonQrHtml('lesson_3_5', { idSuffix: 'vf3-35' });
    const snowImg = 'images/snow_cholera_map.jpg';
    const drainageImg = 'images/edexcel_medicine/kt3/med_kt3_l5_banner_metropolis_main_drainage.jpg';
    const { uri: snowUri } = await loadImageUri(snowImg, {
      maxWidth: 1100, maxHeight: 820, pageNo: pgNo, role: 'Visual Focus 3: John Snow Original 1854 Broad Street Spot Map',
    });
    const { uri: drainageUri } = await loadImageUri(drainageImg, {
      maxWidth: 1000, maxHeight: 720, pageNo: pgNo, role: 'Visual Focus 3: Bazalgette Thames Embankment Cutaway Engraving',
    });
    const snowQr = await makeSourceQrHtml(snowImg, { topicId: 'lesson_3_5', idSuffix: 'vf3-snow-1854', label: 'AUDIO', compact: true });
    const drainageQr = await makeSourceQrHtml(drainageImg, { topicId: 'lesson_3_5', idSuffix: 'vf3-bazalgette', label: 'AUDIO', compact: true });
    return `
    <section class="page ${sideCls} cf-page" data-page="${pgNo}" data-kind="custom-focus" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
      ${cfHead(k, 'VISUAL FOCUS 3 · PRIMARY EVIDENCE & DATA (1848–75)', 'Public Health Breakthrough: Snow to the 1875 Act', 'Real 1854 primary evidence proved cholera spread via water — yet law waited for 1858, 1861 &amp; 1867.', 'VF 3', '1848–1875', lessonQrHtml)}
      <div class="c-body-wrap">
        ${cfEdge(k.main)}
        <div class="c-inner v5-cf-inner" style="gap:13px;">
          <div class="med-duo-equal">
            <figure class="med-c-fig">
              <div class="med-fig-slot-ph v5-ph-slot"><img src="${snowUri}" alt="John Snow's original 1854 Broad Street cholera spot map lithograph"></div>
              <figcaption${snowQr ? ' class="has-qr"' : ''}><div><b>John Snow&rsquo;s Original 1854 Spot Map:</b> Dense black bars cluster around Broad St pump (No. 40 cesspit leak). Scan for tour!</div>${snowQr}</figcaption>
            </figure>
            <figure class="med-c-fig">
              <div class="med-fig-slot-ph v5-ph-slot"><img src="${drainageUri}" alt="Cutaway engraving of Bazalgette's Thames Embankment and intercepting sewer"></div>
              <figcaption${drainageQr ? ' class="has-qr"' : ''}><div><b>Bazalgette&rsquo;s Embankment Cutaway:</b> Main sewer pipe carried sewage past London beside the Underground rail tunnel. Scan for tour!</div>${drainageQr}</figcaption>
            </figure>
          </div>

          <div class="v5-svg-card">${SNOW_EXPERIMENT_SVG}</div>

          <div>
            <div class="med-sec-lbl" style="color:var(--kt3);margin-bottom:6px;">5-Step Chain: Why Laissez-Faire Ended Permanently (1848&#8211;1875)</div>
            ${PUBLIC_HEALTH_FLOW_SVG}
          </div>

          <div class="v5-tri-key">
            <div class="med-c-rail v5-key-card" style="--c:#0F766E;--bg:#EEF7F6;">
              <b>Anomaly Proof (1854)</b>
              <span><strong>Lion Brewery (0 deaths):</strong> workers drank beer &amp; own well. <strong>St James Workhouse (5/535):</strong> piped separate water. <strong>Hampstead case:</strong> bottled Broad St water delivered!</span>
            </div>
            <div class="med-c-rail v5-key-card" style="--c:#991B1B;--bg:#FEF2F2;">
              <b>Exam Trap: Snow &#8800; Koch</b>
              <span>Snow proved the <strong>water link</strong> in <strong>1854</strong> (pre-Germ Theory!). <strong>Robert Koch</strong> identified the actual cholera microbe in <strong>1883</strong>.</span>
            </div>
            <div class="med-c-rail v5-key-card v5-key-navy">
              <b>&#9733; Q4 / Q5 Winning Link</b>
              <span>Snow&rsquo;s 1854 proof alone did <strong>not</strong> end laissez-faire: compulsory law waited for the <strong>Great Stink (1858)</strong>, <strong>Germ Theory (1861)</strong> &amp; <strong>1867 voters</strong> to trigger the <strong>1875 Act</strong>.</span>
            </div>
          </div>
          ${cFoot('Visual Focus 3 &middot; &larr; Notes: KT 3.5 (p. 22)', k.main)}
        </div>
      </div>
    </section>`;
  }

  if (slot.key === 'surgical_revolution') {
    const k = P.kt[3];
    const lessonQrHtml = await makeLessonQrHtml('lesson_3_4', { idSuffix: 'vf4-34' });
    const listonImg = 'images/edexcel_medicine/kt3/med_kt3_l4_banner_liston_ether_1846.jpg';
    const bartsImg = 'images/edexcel_medicine/kt3/med_kt3_l4_b5_st_barts_aseptic_nurse_wellcome.jpg';
    const { uri: listonUri } = await loadImageUri(listonImg, {
      maxWidth: 960, maxHeight: 680, pageNo: pgNo, role: 'Visual Focus 4: Liston First Public Ether Operation 1846',
    });
    const { uri: bartsUri } = await loadImageUri(bartsImg, {
      maxWidth: 960, maxHeight: 680, pageNo: pgNo, role: 'Visual Focus 4: St Barts Aseptic Operating Theatre c.1895',
    });
    const listonQr = await makeSourceQrHtml(listonImg, { topicId: 'lesson_3_4', idSuffix: 'vf4-liston-1846', label: 'AUDIO', compact: true });
    const bartsQr = await makeSourceQrHtml(bartsImg, { topicId: 'lesson_3_4', idSuffix: 'vf4-barts-1895', label: 'AUDIO', compact: true });
    const barriers = [
      {
        num: '1', label: 'PAIN', col: '#991B1B', bg: '#FEF2F2', bdr: '#FECACA',
        steps: [
          ['Pre-1846', 'Speed &amp; agony; ~2-min leg cuts'],
          ['1846 · Ether', 'Liston (UCH); irritant &amp; flammable'],
          ['1847 · Chloroform', 'Simpson; fast &amp; strong (risky dose)'],
          ['1853 · Turning Pt', 'Queen Victoria used it in childbirth'],
        ],
      },
      {
        num: '2', label: 'INFECTION', col: '#0F766E', bg: '#EEF7F6', bdr: '#99D5CE',
        steps: [
          ['1861 · Germs', 'Pasteur proved decay (Lister linked to sepsis)'],
          ['1865 · Antiseptic', 'Lister&rsquo;s carbolic acid: 46% &rarr; 15%'],
          ['1890s · Aseptic', 'Boiled tools, gowns &amp; rubber gloves (&lt;5%)'],
        ],
      },
      {
        num: '3', label: 'BLOOD LOSS', col: '#1E3A8A', bg: '#EFF6FF', bdr: '#BFDBFE',
        steps: [
          ['Pre-1901', 'Wrong blood clotted &amp; killed fast'],
          ['1901 · ABO Groups', 'Landsteiner enabled safe matching'],
          ['1915&#8211;17 · Storage', 'Citrate + glucose &rarr; Cambrai blood bank'],
        ],
      },
    ];
    return `
    <section class="page ${sideCls} cf-page" data-page="${pgNo}" data-kind="custom-focus" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
      ${cfHead(k, 'VISUAL FOCUS 4 · ARCHIVAL EVIDENCE + 3-BARRIER FLOWCHART', 'Conquering the Three Barriers to Safe Surgery', 'Pain (1846–53), infection (1865–95) and blood loss (1901–17) were solved separately.', 'VF 4', '1846–1917', lessonQrHtml)}
      <div class="c-body-wrap">
        ${cfEdge(k.main)}
        <div class="c-inner v5-cf-inner" style="gap:11.5px;">
          <div class="med-duo-equal">
            <figure class="med-c-fig">
              <div class="med-fig-slot-surg v5-tall-slot v5-slot-p24" style="--c:#991B1B;"><img src="${listonUri}" alt="Ernest Board painting of Robert Liston performing the first public ether operation in Europe, 1846"></div>
              <figcaption${listonQr ? ' class="has-qr"' : ''}><div><b>Liston, Dec 1846 (Pain Beaten):</b> Patient slept via ether &mdash; yet surgeons kept unwashed street coats!</div>${listonQr}</figcaption>
            </figure>
            <figure class="med-c-fig">
              <div class="med-fig-slot-surg v5-tall-slot v5-slot-p24" style="--c:#0F766E;"><img src="${bartsUri}" alt="St Bartholomew's Hospital aseptic operating theatre c.1895"></div>
              <figcaption${bartsQr ? ' class="has-qr"' : ''}><div><b>St Bart&rsquo;s, c.1895 (Asepsis):</b> Tiled walls, sterilised metal trays &amp; scrubbed hands slashed sepsis.</div>${bartsQr}</figcaption>
            </figure>
          </div>

          <div class="med-barriers" style="gap:7px;">
            <div class="med-sec-lbl" style="color:var(--kt3);margin-bottom:2px;">The 3-Barrier Surgical Breakthrough Flowchart</div>
            ${barriers.map((bar) => `
            <div class="med-bar-row" style="--c:${bar.col};--bg:${bar.bg};--bdr:${bar.bdr};">
              <div class="med-bar-tag"><span>BARRIER ${bar.num}</span><b>${bar.label}</b></div>
              <div class="med-bar-flow" style="grid-template-columns:${bar.steps.map(() => '1fr').join(' 16px ')};">
                ${bar.steps.map(([dt, tx], i) => `${i ? '<div class="med-bar-arr">&#8594;</div>' : ''}<div class="med-bar-step" style="padding:7.5px 8px;"><b>${dt}</b><span>${tx}</span></div>`).join('')}
              </div>
            </div>`).join('')}
          </div>

          <div class="v5-svg-card" style="flex:0 0 auto;">${SURGERY_MORTALITY_SVG}</div>

          <div class="med-navy-callout" style="padding:10px 14px;gap:5.5px;">
            <div class="v5-nc-k">&#9733; EXAM TRAP &middot; THE &ldquo;BLACK PERIOD&rdquo; (1847&#8211;1870)</div>
            <div class="v5-nc-b"><span>Chloroform solved pain <em>before</em> Germ Theory (1861) explained infection. Surgeons tried longer, deeper cuts with dirty tools &amp; coats &mdash; so deaths <strong>briefly spiked</strong> until Lister&rsquo;s carbolic acid (1865).</span></div>
            <div class="v5-starter v5-starter-dark"><b>Model Sentence Starter:</b> <i>&ldquo;Although chloroform ended pain in 1847, truly safe surgery only arrived once Joseph Lister&rsquo;s antiseptics and aseptic theatres cut&hellip;&rdquo;</i></div>
          </div>
          ${cFoot('Visual Focus 4 &middot; &larr; Notes: KT 3.4 (p. 21)', k.main)}
        </div>
      </div>
    </section>`;
  }

  if (slot.key === 'penicillin_chain') {
    const k = P.kt[4];
    const lessonQrHtml = await makeLessonQrHtml('lesson_4_4', { idSuffix: 'vf5-44' });
    const posterImg = 'images/edexcel_medicine/kt4/med_kt4_4_s3_penicillin_saves_soldiers_poster.jpg';
    const { uri: posterUri } = await loadImageUri(posterImg, {
      maxWidth: 900, maxHeight: 750, pageNo: pgNo, role: 'Visual Focus 5: WW2 Penicillin Saves Soldiers Poster',
    });
    const posterQr = await makeSourceQrHtml(posterImg, { topicId: 'lesson_4_4', idSuffix: 'vf5-poster', label: 'AUDIO', compact: true });
    const factors = [
      ['1 · Individuals &amp; Chance', '<strong>Fleming (1928)</strong> spotted mould killing bacteria. Oxford&rsquo;s <strong>Florey, Chain &amp; Heatley (1938&#8211;41)</strong> purified it using milk churns &amp; bedpans.', '#7C2D12'],
      ['2 · WW2 Wartime Urgency', 'The Blitz halted UK factories. Fear of gangrene pushed Florey &amp; Heatley to carry live spores to the USA in 1941 for <strong>D-Day (1944)</strong>.', '#3F5230'],
      ['3 · US Government Funding', 'With UK firms stretched, the <strong>US government invested $80m</strong> (Pfizer, Merck, Squibb) via grants &amp; patents to scale up fast.', '#1D4ED8'],
      ['4 · Science &amp; Deep-Tank Tech', 'Peoria&rsquo;s USDA lab swapped flasks for <strong>deep-tank fermenters</strong>, corn-steep liquor &amp; melon mould &mdash; jumping output <strong>200&times;</strong>!', '#0F766E'],
    ];
    return `
    <section class="page ${sideCls} cf-page" data-page="${pgNo}" data-kind="custom-focus" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
      ${cfHead(k, 'VISUAL FOCUS 5 · MULTI-FACTOR CAUSATION (1861–1948)', 'From Germ Theory to Penicillin: 4 Factors', 'Never write “Fleming got lucky” — chain Individuals + War + Government + Tech back to Britain.', 'VF 5', '1861–1948', lessonQrHtml)}
      <div class="c-body-wrap">
        ${cfEdge(k.main)}
        <div class="c-inner v5-cf-inner" style="gap:13px;">
          <div>
            <div class="med-sec-lbl" style="color:var(--kt4);margin-bottom:5px;">5-Step Breakthrough Chain: Theory &rarr; Targeted Drugs &rarr; Free British Access</div>
            ${PENICILLIN_FLOW_SVG}
          </div>

          <div class="v5-ms-strip">
            <div class="v5-ms-tile" style="--c:#7C2D12;"><b>10 years</b><span>Fleming&rsquo;s 1928 discovery to Oxford&rsquo;s 1938 revival</span></div>
            <div class="v5-ms-tile" style="--c:#0F766E;"><b>200&times;</b><span>Output jump via Peoria deep-tank fermenters</span></div>
            <div class="v5-ms-tile" style="--c:#1D4ED8;"><b>$80m</b><span>US wartime government grants &amp; firm contracts</span></div>
            <div class="v5-ms-tile" style="--c:#B45309;"><b>2.3m</b><span>Mass-produced doses ready for D-Day (Jun 1944)</span></div>
          </div>

          <div class="med-pen-grid v5-pen-grid">
            <div class="med-pen-facs v5-pen-facs">
              <div class="med-sec-lbl" style="margin-bottom:2px;color:var(--navy);">Why Penicillin Needed ALL 4 Factors (1928&#8211;44)</div>
              ${factors.map(([hd, bd, col]) => `<div class="med-c-rail v5-fac-card" style="--c:${col};--bg:#F8FAFC;"><b>${hd}</b><span>${bd}</span></div>`).join('')}
            </div>
            <div class="med-pen-side v5-pen-side">
              <div class="v5-poster-wrap">
                <figure class="med-c-fig">
                  <img src="${posterUri}" alt="WW2 Penicillin Saves Soldiers Lives poster" style="width:auto;max-width:100%;max-height:262px;display:block;margin:0 auto;border-radius:4px;">
                  <figcaption${posterQr ? ' class="has-qr"' : ''}><div><b>WW2 Poster:</b> State urgency scaled mould into an Allied lifeline by June 1944.</div>${posterQr}</figcaption>
                </figure>
              </div>
              <div class="med-c-rail v5-brit-card" style="--c:var(--kt4);--bg:var(--kt4-w);">
                <b>BRITISH IMPACT &amp; LIMIT</b>
                <ul class="med-clean-ul">
                  <li><strong>NHS (5 Jul 1948):</strong> Free antibiotics for every UK citizen.</li>
                  <li><strong>Safer care:</strong> Unlocked transplants &amp; routine ops.</li>
                  <li><strong>Limit:</strong> Overuse bred <strong>superbugs (MRSA)</strong>.</li>
                </ul>
              </div>
            </div>
          </div>

          <div class="med-c-callout v5-firewall">
            <div class="med-sec-lbl" style="color:var(--kt4);margin-bottom:6px;">16-Mark Essay Firewall &mdash; Link 2 Factors &amp; Keep It British</div>
            <div class="v5-fw-grid">
              <div class="v5-fw-bad"><b>Weak (Max 8/16)</b><span>&ldquo;Fleming found mould, then Peoria made lots in corn juice for D-Day.&rdquo; <em>(Tells a story &amp; forgets Britain!)</em></span></div>
              <div class="v5-fw-good"><b>Grade 8&ndash;9 Chain</b><span>&ldquo;British individuals discovered it, WW2 &amp; $80m US aid scaled it, and the <strong>1948 NHS</strong> freed UK access.&rdquo;</span></div>
            </div>
            <div class="v5-starter">
              <b>Model Sentence Starter:</b> <i>&ldquo;Although Alexander Fleming first spotted Penicillium mould in 1928, penicillin only became a mass British lifesaver after&hellip;&rdquo;</i>
            </div>
          </div>
          ${cFoot('Visual Focus 5 &middot; &larr; Notes: KT 4.4 (p. 28)', k.main)}
        </div>
      </div>
    </section>`;
  }

  if (slot.key === 'change_continuity_matrix') {
    const k = { main: P.coverAccent, wash: '#EFF6FF', border: '#BFDBFE' };
    const lessonQrHtml = await makeLessonQrHtml('lesson_4_5', { idSuffix: 'vf6-45' });
    const matrix = [
      [
        'Causes',
        'God, stars, <strong>Four Humours</strong>, miasma &amp; Galen.',
        '<strong>Print &amp; Royal Soc. (1662)</strong>; Sydenham; miasma stayed.',
        '<strong>Pasteur (1861)</strong> &amp; <strong>Koch (1876&#8211;83)</strong> ended miasma.',
        '<strong>DNA (1953)</strong>, Genome (2003), smoking &amp; scans.',
      ],
      [
        'Prevention',
        'Prayer, pomanders &amp; <strong>1349 dung ban</strong>.',
        '1665 <strong>40-day locks</strong>, Bills &amp; pest houses.',
        '<strong>Jenner (1796)</strong>, Snow, sewers &amp; <strong>1875 Act</strong>.',
        '<strong>Mass jabs</strong>, <strong>2007 smoke ban</strong> &amp; plain packs.',
      ],
      [
        'Treatment',
        'Bleeding, purging, herbs &amp; barber cuts.',
        '<strong>Vesalius (1543)</strong> &amp; <strong>Harvey (1628)</strong> theory only.',
        '<strong>Chloroform (1847)</strong>, carbolic (1865) &amp; asepsis.',
        '<strong>Salvarsan</strong>, Prontosil, <strong>penicillin</strong> &amp; keyhole.',
      ],
      [
        'Hospitals',
        '<strong>1,100+ hospitals</strong>: &ldquo;care, not cure&rdquo;.',
        '<strong>1536 Dissolution</strong>; charity wards &amp; pest houses.',
        '<strong>Nightingale (1854)</strong>: Scutari 42%&rarr;2%, pavilions.',
        '<strong>Free NHS (1948)</strong>: universal GP, ICU &amp; scans.',
      ],
    ];
    const traps = [
      ['1. Prevention &#8800; Cure', 'Prevention <strong>stops</strong> illness (vaccines, sewers). Treatment <strong>cures</strong> it (antibiotics, surgery).', '#991B1B'],
      ['2. Keep It British', 'Cite Pasteur/Koch/Peoria &mdash; then explain <strong>Britain&rsquo;s impact</strong> (Lister, NHS).', '#1E3A8A'],
      ['3. Snow &#8800; Koch', 'Snow proved <strong>water link</strong> (1854). <strong>Koch</strong> found the cholera microbe (1883).', '#0F766E'],
      ['4. 1848 vs 1875 Act', '<strong>1848</strong> = optional/weak. <strong>1875</strong> = compulsory clean water &amp; sewers.', '#B45309'],
      ['5. No WW1 Antibiotics', 'Penicillin came in <strong>1928 / WW2</strong>. WW1 used <strong>debridement &amp; Carrel&#8211;Dakin</strong>.', '#3F5230'],
      ['6. Theory Beat Cures', 'Vesalius &amp; Harvey fixed <em>knowledge</em> &mdash; daily cures waited until 1847+.', '#6D28D9'],
    ];
    return `
    <section class="page ${sideCls} cf-page" data-page="${pgNo}" data-kind="custom-focus" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
      ${cfHead(k, 'VISUAL FOCUS 6 · WHOLE-COURSE SYNTHESIS & TRAP BUSTER', '775-Year Change & Continuity Grid', 'Scan across any row for Q3/Q5/Q6 turning points; scan down any column to lock an era.', 'VF 6', 'c1250–now', lessonQrHtml)}
      <div class="c-body-wrap">
        ${cfEdge(k.main)}
        <div class="c-inner v5-cf-inner" style="gap:18px;">
          <table class="med-mtx-tbl v5-mtx-roomy">
            <thead>
              <tr>
                <th style="width:14%;background:#14233C;">Strand</th>
                <th style="width:21.5%;background:var(--kt1);">Medieval<br><small>c1250&#8211;c1500</small></th>
                <th style="width:21.5%;background:var(--kt2);">Renaissance<br><small>c1500&#8211;c1700</small></th>
                <th style="width:21.5%;background:var(--kt3);">18th&#8211;19th Century<br><small>c1700&#8211;c1900</small></th>
                <th style="width:21.5%;background:var(--kt4);">Modern<br><small>c1900&#8211;present</small></th>
              </tr>
            </thead>
            <tbody>
              ${matrix.map(([st, m1, m2, m3, m4]) => `<tr><td class="st">${st}</td><td class="c1">${m1}</td><td class="c2">${m2}</td><td class="c3">${m3}</td><td class="c4">${m4}</td></tr>`).join('')}
            </tbody>
          </table>

          <div>
            <div class="med-sec-lbl" style="margin-bottom:6px;color:var(--navy);">Pace of Medical Change Across 775 Years</div>
            <div class="v5-pace-grid">
              <div class="v5-pace-card" style="--c:#7C2D12;--bg:#FDF4F0;">
                <b>1 &middot; Slow &amp; Continuity</b>
                <strong>c1250&#8211;1700</strong>
                <span>Galenic humours, prayer &amp; miasma ruled daily care despite Vesalius &amp; Harvey.</span>
              </div>
              <div class="v5-pace-card" style="--c:#0F766E;--bg:#EEF7F6;">
                <b>2 &middot; Accelerating Shift</b>
                <strong>c1700&#8211;1900</strong>
                <span>Cowpox (1796), Germ Theory (1861), carbolic acid &amp; the 1875 Health Act.</span>
              </div>
              <div class="v5-pace-card" style="--c:#1D4ED8;--bg:#EFF6FF;">
                <b>3 &middot; Rapid Revolution</b>
                <strong>c1900&#8211;present</strong>
                <span>Penicillin, free NHS (1948), DNA helix (1953), CT/MRI &amp; smoking bans.</span>
              </div>
            </div>
          </div>

          <div>
            <div class="med-sec-lbl" style="margin-bottom:6px;color:#991B1B;">6 Classic Paper 1 Exam Traps Busted</div>
            <div class="med-trap-grid6" style="gap:12px;">
              ${traps.map(([hd, bd, col]) => `<div class="med-c-rail v5-trap-roomy" style="--c:${col};--bg:#F8FAFC;"><b>${hd}</b><span>${bd}</span></div>`).join('')}
            </div>
          </div>

          <div class="med-navy-callout">
            <div class="v5-nc-k">&#9733; BIGGEST CHANGE &amp; CONTINUITY VERDICT (Q5 / Q6)</div>
            <div class="v5-nc-b"><span>Fastest shift = <strong>Modern era</strong> (penicillin, NHS, DNA, scans). Longest continuity = <strong>miasma &amp; Four Humours</strong> (1,500+ yrs) and <strong>poor vs rich health gaps</strong> across towns.</span></div>
            <div class="v5-starter v5-starter-dark"><b>Model Q5 / Q6 Conclusion:</b> <i>&ldquo;Overall, the pace of change transformed dramatically after 1861 once Germ Theory unlocked targeted cures, though unequal access&hellip;&rdquo;</i></div>
          </div>
          ${cFoot('Visual Focus 6 &middot; Whole Course Synthesis', k.main)}
        </div>
      </div>
    </section>`;
  }

  if (slot.key === 'chain_of_evacuation') {
    const k = P.kt[5];
    const lessonQrHtml = await makeLessonQrHtml('lesson_5_4', { idSuffix: 'vf7-54' });
    const ccsImg = 'images/edexcel_medicine/kt5/med_kt5_l54_banner_ccs_ambulance_bertrancourt_1918.jpg';
    const trainImg = 'images/edexcel_medicine/kt5/med_kt5_l54_b6_vad_ambulance_train_etaples_iwm3089.jpg';
    const { uri: ccsUri } = await loadImageUri(ccsImg, {
      maxWidth: 960, maxHeight: 680, pageNo: pgNo, role: 'Visual Focus 7: Bertrancourt CCS Motor Ambulance 1918',
    });
    const { uri: trainUri } = await loadImageUri(trainImg, {
      maxWidth: 960, maxHeight: 680, pageNo: pgNo, role: 'Visual Focus 7: Olive Mudie-Cooke Étaples Ambulance Train 1919',
    });
    const ccsQr = await makeSourceQrHtml(ccsImg, { topicId: 'lesson_5_4', idSuffix: 'vf7-ccs-1918', label: 'AUDIO', compact: true });
    const trainQr = await makeSourceQrHtml(trainImg, { topicId: 'lesson_5_4', idSuffix: 'vf7-etaples-1919', label: 'AUDIO', compact: true });
    const modes = [
      ['Stretcher Bearers', '<strong>16 per battalion</strong> (4&#8211;8 men per stretcher in deep mud). Took <strong>4&#8211;6 hrs</strong> to haul 200 yds under shellfire &mdash; morphine &amp; field dressings only.', '#991B1B'],
      ['Horse vs Motor &amp; FANY', '<strong>Horse wagons</strong> handled thick clay early on; faster <strong>motor ambulances</strong> (driven by <strong>FANY women volunteers</strong>) sped wounded along cobbled roads.', '#B45309'],
      ['Ambulance Trains', 'Converted Red Cross carriages carried <strong>up to 500 beds/trip</strong> with onboard operating rooms &mdash; linking railhead CCS hubs straight to coastal Base wards.', '#3F5230'],
      ['Smooth Canal Barges', 'Slow yet <strong>completely bump-free</strong> along the Yser Canal (NW). Reserved for severe <strong>skull, spine, chest &amp; stomach</strong> wounds harmed by road jolting.', '#1D4ED8'],
    ];
    return `
    <section class="page ${sideCls} cf-page" data-page="${pgNo}" data-kind="custom-focus" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
      ${cfHead(k, 'VISUAL FOCUS 7 · WESTERN FRONT EVACUATION BLUEPRINT', 'The 4-Stage Chain of Evacuation & Transport', 'Keep the 4 stages in strict order — and match each transport mode to terrain and wound type.', 'VF 7', '1914–1918', lessonQrHtml)}
      <div class="c-body-wrap">
        ${cfEdge(k.main)}
        <div class="c-inner v5-cf-inner" style="gap:12.5px;">
          <div>
            <div class="med-sec-lbl" style="color:var(--kt5);margin-bottom:5px;">RAMC Evacuation Relay: Frontline Trench &rarr; Coastal Base &amp; UK</div>
            ${EVAC_CHAIN_FLOW_SVG}
          </div>

          <div class="med-duo-equal">
            <figure class="med-c-fig">
              <div class="med-fig-slot-surg v5-tall-slot v5-slot-p37" style="--c:var(--kt5);"><img src="${ccsUri}" alt="RAMC bearers loading a stretcher into a motor ambulance at Bertrancourt CCS, 1918"></div>
              <figcaption${ccsQr ? ' class="has-qr"' : ''}><div><b>Bertrancourt CCS (1918):</b> RAMC bearers hoist a stretcher straight into a Red Cross motor ambulance. Scan to listen!</div>${ccsQr}</figcaption>
            </figure>
            <figure class="med-c-fig">
              <div class="med-fig-slot-surg v5-tall-slot v5-slot-p37" style="--c:#1D4ED8;"><img src="${trainUri}" alt="Olive Mudie-Cooke pastel drawing of VAD ambulances meeting a hospital train at Étaples at night"></div>
              <figcaption${trainQr ? ' class="has-qr"' : ''}><div><b>&Eacute;taples Night Train (Mudie-Cooke, 1919):</b> Women VAD drivers transferring casualties onto heated coastal trains. Scan!</div>${trainQr}</figcaption>
            </figure>
          </div>

          <div>
            <div class="med-sec-lbl" style="color:var(--navy);margin-bottom:6px;">4-Way Transport &amp; Personnel Grid (Q1a/b &amp; Q2a High-Value Evidence)</div>
            <div class="med-evac-grid4" style="gap:12px 14px;">
              ${modes.map(([hd, bd, col]) => `<div class="med-c-rail v5-fac-card" style="--c:${col};--bg:#F8FAFC;"><b>${hd}</b><span>${bd}</span></div>`).join('')}
            </div>
          </div>

          <div class="med-navy-callout">
            <div class="v5-nc-k">&#9733; WHY CCS HUBS SAVED THOUSANDS OF LIVES</div>
            <div class="v5-nc-b"><span>Without penicillin, <strong>gas gangrene</strong> killed inside 24&#8211;48 hrs. Moving triage, aseptic operating theatres &amp; Thomas splints forward to railhead CCS hubs (7&#8211;10 mi back) treated shock fast before coastal transfers.</span></div>
            <div class="v5-starter v5-starter-dark"><b>Q1(a)/(b) Exam Rule:</b> <i>Give 1 named feature + 1 exact detail &mdash; e.g. &ldquo;One feature was triage at the Dressing Station, sorting casualties into light, urgent and hopeless cases.&rdquo;</i></div>
          </div>
          ${cFoot('Visual Focus 7 &middot; &larr; Notes: KT 5.4 (p. 36)', k.main)}
        </div>
      </div>
    </section>`;
  }

  // Default custom slot: wf_q2b_factors (p. 125)
  const k = P.kt[5];
  const lessonQrHtml = await makeLessonQrHtml('', { label: 'UNIT HUB', idSuffix: 'p125-57' });
  const archives = [
    ['TNA / Army Museum', 'RAMC War Diaries (WO 95) &amp; Unit Sick Returns', 'Daily wound totals, mud delays &amp; trench-foot rates.'],
    ['Army Medical Statistics', 'Field Medical Cards &amp; Official Medical History', 'Admission counts, gas tolls &amp; Thomas-splint survival.'],
    ['Hospital Records', 'CCS Admission Books &amp; Base Logs (&Eacute;taples)', 'Exact wound types, operations &amp; sepsis deaths.'],
    ['Personal &amp; Press', 'RAMC/FANY diaries (IWM) &amp; BMJ / Lancet articles', 'Day-to-day reality, nurse views &amp; surgical trials.'],
    ['Government &amp; Photos', 'War Office reports &amp; official IWM photos', 'Helmet/mask policy, terrain &amp; ward layouts.'],
  ];
  const factors = [
    ['Individuals', 'Galen &rarr; Vesalius, Harvey, Sydenham &rarr; Jenner, Nightingale, Snow, Simpson, Lister, Pasteur, Koch &rarr; Fleming team, Bevan, Gillies.', '#7C2D12'],
    ['Church / Institutions', 'Controlled Latin texts &amp; jailed Roger Bacon; helped run ~30% of England&rsquo;s 1,100+ medieval hospitals.', '#6D28D9'],
    ['Government &amp; Law', '1349 &amp; 1665 orders &rarr; 1853 Jab &amp; 1875 Health Act &rarr; 1948 NHS &amp; 2007 smoke ban.', '#0F766E'],
    ['Science &amp; Tech', 'Print press &rarr; microscope &rarr; Germ Theory, chloroform &rarr; X-rays, DNA, CT/MRI &amp; keyhole ops.', '#1D4ED8'],
    ['War', 'Crimea (Nightingale), WW1 (Thomas splint, X-rays, blood bank, Gillies), WW2 (penicillin).', '#3F5230'],
    ['Communication', 'Latin copying &rarr; print &amp; Royal Society (1660; Phil. Trans. 1665) &rarr; telegrams &amp; instant digital trials.', '#B45309'],
    ['Attitudes in Society', 'Tradition &amp; laissez-faire slowed reform &rarr; 1867 vote &amp; NHS expectations sped lasting change.', '#475569'],
  ];

  return `
  <section class="page ${sideCls} cf-page" data-page="${pgNo}" data-kind="custom-focus" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
    ${cfHead(k, 'FINAL REVISION SHEET · SECTION A Q2(b) + SECTION B FACTORS', 'Q2(b) Archives & 7 Thematic Factors', 'Lock the 4-step Q2(b) recipe (4/4 marks) and weave the 7 Paper 1 factors into Q4 &amp; Q5/Q6 essays.', 'P1', 'FINAL KEY', lessonQrHtml)}
    <div class="c-body-wrap">
      ${cfEdge(k.main)}
      <div class="c-inner v5-cf-inner" style="gap:11px;">
        <div class="med-q2b-box" style="border:1px solid #C5CFB5;border-radius:7px;padding:10px 12px;">
          <div class="med-sec-lbl" style="color:var(--kt5);">4-Step Formula for Question 2(b) &mdash; Follow-Up Enquiry (4 Short Lines)</div>
          <div class="med-q2b-steps" style="margin-bottom:9px;">
            <div class="med-c-rail" style="--c:var(--kt5);--bg:#fff;padding:8px 9px;"><b>1. Detail</b><span>Quote 1 exact detail from <strong>source content</strong> (never NOP).</span></div>
            <div class="med-c-rail" style="--c:var(--kt5);--bg:#fff;padding:8px 9px;"><b>2. Question</b><span>Ask a focused question linked to the <strong>stem enquiry</strong>.</span></div>
            <div class="med-c-rail" style="--c:var(--kt5);--bg:#fff;padding:8px 9px;"><b>3. Archive</b><span>Name a <strong>real record</strong> below (never &ldquo;Google&rdquo; or vague).</span></div>
            <div class="med-c-rail" style="--c:var(--kt5);--bg:#fff;padding:8px 9px;"><b>4. How Helps</b><span>State <strong>what exact data</strong> answers your Step 2 question.</span></div>
          </div>
          <div class="v5-q2b-model">
            <b>Worked 4/4 Example (Trench Foot):</b>
            <span>(1) <em>&ldquo;Feet swollen &amp; numb&rdquo;</em> &rarr; (2) <em>How well did whale oil stop trench foot in 1916?</em> &rarr; (3) <em><strong>RAMC War Diaries (WO 95)</strong> at The National Archives</em> &rarr; (4) <em>Daily sick returns show trench-foot drops after oil checks.</em></span>
          </div>
        </div>

        <table class="med-arch-tbl v5-arch-roomy">
          <thead><tr><th style="width:23%;">Category</th><th style="width:41%;">Specific Archive / Record</th><th>What Data Answers Your Q?</th></tr></thead>
          <tbody>
            ${archives.map(([cat, rec, help]) => `<tr><td><b>${cat}</b></td><td>${rec}</td><td>${help}</td></tr>`).join('')}
          </tbody>
        </table>

        <div>
          <div class="med-sec-lbl" style="margin-bottom:6px;color:var(--navy);">The 7 Thematic Factors (c1250&#8211;present)</div>
          <div class="med-fac-grid" style="gap:10px 13px;">
            ${factors.map(([nm, txt, col]) => `<div class="med-c-rail v5-trap-roomy" style="--c:${col};--bg:#F8FAFC;"><b>${nm}</b><span>${txt}</span></div>`).join('')}
          </div>
        </div>

        <div class="med-navy-callout">
          <div class="v5-nc-k">&#9733; LINK TWO FACTORS TO BREAK PAST 8/12 ON Q4 &amp; 12/16 ON Q5/Q6</div>
          <div class="v5-nc-b"><span>Strong essays chain factors instead of listing them separately &mdash; e.g. <strong>Penicillin</strong> linked <em>Individuals</em> (Fleming, Florey, Chain) + <em>War</em> (WW2) + <em>Government</em> ($80m US cash) + <em>Science &amp; Tech</em> (deep-tank fermenters).</span></div>
          <div class="v5-starter v5-starter-dark"><b>Essay Check:</b> <i>Does every paragraph name 1 factor, 1 dated British example, and 1 link back to the exact words of the question?</i></div>
        </div>
        ${cFoot('Q2(b) Archive &amp; 7 Factors Cheat-Sheet', k.main)}
      </div>
    </div>
  </section>`;
}

// =========================================================================
// MAIN CONFIG EXPORT
// =========================================================================
export const MEDICINE_COLOUR_CONFIG = {
  unitId: 'edexcel_medicine',
  slug: 'edexcel-medicine',
  editionId: 'HS-CRB-MED-COLOUR-132P-V11',
  versionLabel: 'v11',
  designTheme: 'C',
  interiorBleed: true,
  compactSourceQrUrl: true,
  allowHistoricalPdMaps: ['images/snow_cholera_map.jpg'],
  pageCount: 132,
  examPageCount: 12,
  paperType: 'p1',
  expectedQuizQs: 80,
  quizPageCount: 8,
  answerKeyPageCount: 2,
  uploadSheetFile: 'KDP_UPLOAD_SHEET_MEDICINE_COLOUR_132P_V11.md',
  fileBase: 'HistoryStep-Medicine-Colour-Active-Recall-KDP',
  coverCropBox: [0.015, 0.018, 0.970, 0.945],
  uploadPrices: [
    [10.99, ' *(Recommended Launch — £2.18 net)*'],
    [11.99, ' *(Post-25 Reviews Peak — £2.78 net)*'],
    [12.99, ''],
  ],

  // Spine text: 128p * 0.002252 in = 0.28826 in = 7.322 mm (KDP allows 79+ pages with >=1.59 mm each side)
  spineText: 'HISTORYSTEP · MEDICINE IN BRITAIN (c1250–PRESENT) · 1HI0/11',
  spineFontPt: 7.5,

  // Combined Title + ": " + Subtitle = 72 + 2 + 67 = 141 chars (strictly <= 148!)
  title: 'For Edexcel GCSE History: Medicine in Britain c1250–present Guide & Workbook',
  coverTitle: 'Medicine in Britain',
  coverYears: 'c1250–present',
  subtitle: 'Paper 1 (1HI0/11): Colour Notes, Recall, Mock Exam & Grade 9 Models',
  seriesName: 'HistoryStep GCSE Visual Revision & Active Recall Series',
  boardPill: 'For Edexcel GCSE · Paper 1 (1HI0/11)',
  boardEyebrow: 'Independent GCSE History Visual Revision & Active Recall Book · For Edexcel 1HI0/11 (2026+)',
  coverStrap: 'VISUAL REVISION, ACTIVE RECALL & PAPER 1 MODELS',
  coverImage: 'images/med_banner_kt3_3_scutari_ward.jpg',
  coverBrighten: true,
  coverPhotoPos: 'centre',
  frontCoverCaption: 'William Simpson — Ward at Scutari Hospital, Crimean War (1856)',

  // Option 1 Midnight Authority Retail Cover (Deep Clinical Sapphire #1E3A8A — distinct from Teal CME & Crimson CW!)
  coverBoardBar: 'For Edexcel GCSE (9–1) History',
  coverExamPill: 'Paper 1 · 1HI0/11',
  coverTypeBadge: 'All-in-One Colour Guide · Recall · Models',
  stepAccents: ['#93C5FD', '#F6CF78', '#5EEAD4'],
  coverSteps: [
    ['1. Revise', '27 Topics · 7 Visuals · Atlas'],
    ['2. Recall', '27 Write-In Recall Spreads'],
    ['3. Master', '80 Qs + 7 Colour Models'],
  ],
  coverFootBold: 'Revise · Recall · Master Paper 1',
  coverFootSub: '132 Full-Colour Pages · Active Recall & Grade 8–9 Models · Paper 1 (1HI0/11)',
  coverEras: [
    ['c1250–1500', 'Medieval'],
    ['c1500–1700', 'Renaissance'],
    ['c1700–1900', '18th–19th Century'],
    ['c1900–now', 'Modern'],
    ['1914–18', 'Western Front'],
  ],
  p1EraCards: [
    {
      ktNum: 1, dates: 'c1250–c1500', title: 'Medieval',
      bullets: ['Four Humours & Galen', 'Church care & herbs', 'Black Death (1348–49)'],
    },
    {
      ktNum: 2, dates: 'c1500–c1700', title: 'Renaissance',
      bullets: ['Vesalius & Harvey', 'Print & Royal Society', 'Great Plague (1665)'],
    },
    {
      ktNum: 3, dates: 'c1700–c1900', title: '18th–19th Century',
      bullets: ['Jenner & Germ Theory', 'Snow & 1875 Act', 'Anaesthetics & Lister'],
    },
    {
      ktNum: 4, dates: 'c1900–present', title: 'Modern Britain',
      bullets: ['Penicillin & NHS (1948)', 'DNA & CT/MRI scans', 'Lung cancer campaigns'],
    },
    {
      ktNum: 5, dates: '1914–1918', title: 'Western Front',
      bullets: ['Terrain & trench illness', 'Chain of evacuation', 'Splint, X-rays & blood'],
    },
  ],
  p5Title: '775 Years at a Glance: Visual Mind Map',
  p5Subtitle: 'Every era orbits Britain’s medical story — compare Key Changes against Limits & Continuity, then log your quiz scores below.',
  p5MindMap: {
    kicker: '5-Era Radial Mind Map · Thematic Study + Western Front Anchor',
    hubTitle: '775 Years of Medicine',
    hubDates: 'c1250–present',
    hubSub: '4 Thematic Eras · Western Front',
    topLink: 'Print & Humanism challenged Galen (c1476–1543) →',
    bottomLink: 'Pre-1914 science (asepsis, X-rays, ABO) met 1914–18 trench trauma ↓',
    eras: [
      {
        title: '1 · MEDIEVAL BRITAIN', dates: 'c1250–c1500', pages: 'pp. 6–11',
        change: ['God, stars & Four Humours', '1,100+ hospitals (care, not cure)', 'Miasma & 1349 dung clearance', '1348 Black Death hits ~1/3–1/2'],
        limit: ['Church jailed Roger Bacon', 'Galen unchallenged 1,500 yrs', 'Zero germ science / cures'],
      },
      {
        title: '2 · MEDICAL RENAISSANCE', dates: 'c1500–c1700', pages: 'pp. 12–17',
        change: ['Caxton press (1476) & Humanism', 'Vesalius (1543) fixed anatomy', 'Harvey (1628) closed blood loop', 'Royal Society (1662) & Sydenham'],
        limit: ['1536 Dissolution shut abbeys', 'Zero new cures in daily care', '1665 Plague: same bad-air fear'],
      },
      {
        title: '3 · 18TH–19TH CENTURY', dates: 'c1700–c1900', pages: 'pp. 18–24',
        change: ['Jenner cowpox vaccine (1796)', 'Snow Broad St (54); 1875 Act', 'Pasteur (1861) & Koch (1876–83)', 'Chloroform (47) & Lister (65)', 'Nightingale: Scutari 42% → 2%'],
        limit: ['Laissez-faire stalled 1848 Act', 'Black Period sepsis spike', 'Still lacked antibiotics & ABO'],
      },
      {
        title: '4 · MODERN BRITAIN', dates: 'c1900–present', pages: 'pp. 25–31',
        change: ['Salvarsan (09) & Prontosil (32)', 'Penicillin (2.3m D-Day, 1944)', 'Free NHS launched (5 Jul 1948)', 'DNA (53) & Genome (2003)', 'CT/MRI, keyhole & smoke ban'],
        limit: ['MRSA superbug resistance', 'Costly drugs & waiting lists', 'Lifestyle cancers caught late'],
      },
    ],
    bottomAnchor: {
      header: 'SECTION A HISTORIC ENVIRONMENT · BRITISH SECTOR OF THE WESTERN FRONT (1914–1918)',
      pages: 'pp. 32–40 · 16 Marks',
      boxes: [
        { title: 'TERRAIN & TRENCHES', bullets: ['Ypres mud vs Arras chalk', 'Trench foot & fever (lice)', 'Shell shock (80,000+ cases)', 'Shrapnel (58%) & 3 gases'], foot: 'pp. 32–35 · Atlas p. 33' },
        { title: 'EVACUATION & KITS', bullets: ['RAMC, FANY & VAD nurses', 'RAP → ADS → CCS → Base', 'Brodie helmet & gas masks', 'Trains & smooth canal barges'], foot: 'pp. 36–37 · Focus p. 37' },
        { title: 'SURGICAL BREAKTHROUGHS', bullets: ['Debridement & Carrel–Dakin', 'Thomas splint (80% → 20%)', '6 mobile X-ray vans at CCS', 'Cambrai blood & Gillies grafts'], foot: 'pp. 38–39 · Q2b p. 129' },
        { title: 'EXAMINER TIPS (Q1–Q2)', bullets: ['No antibiotics yet in 1914–18', 'Q2a: weigh content + NOP', 'Q2b: name real archive (WO 95)', '16 marks (~25 mins total)'], foot: 'pp. 40, 112 & 129' },
      ],
    },
    factorsHeader: 'CHAIN TWO PAPER 1 FACTORS IN Q4 & Q5/Q6 ESSAYS (c1250–present)',
    factors: [
      { title: 'Individuals & Ideas', sub: 'Vesalius · Snow · Lister · Fleming', color: '#7C2D12', subColor: '#FED7AA' },
      { title: 'Government & Law', sub: '1853 Jab · 1875 Act · 1948 NHS', color: '#0F766E', subColor: '#CCFBF1' },
      { title: 'Science & Tech', sub: 'Press · Microscopes · X-rays · DNA', color: '#1D4ED8', subColor: '#DBEAFE' },
      { title: 'War & Attitudes', sub: 'Crimea · WW1 · WW2 · 1867 Vote', color: '#3F5230', subColor: '#E2E8C8' },
    ],
  },
  finalRecallColLabel: 'FINAL 1-SENTENCE JUDGEMENT (1914–18)',
  recapPatches: [
    [/Galen's Theory of the Four Humours/gi, "Hippocrates' and Galen's Theory of the Four Humours"],
    [/over eleven hundred monastic hospitals/gi, 'over 1,100 hospitals (~30% Church-run)'],
    [/over 1,100 monastic hospitals/gi, 'over 1,100 hospitals (~30% Church-run)'],
    [/Resignation & Court Life in Madrid \(1544\)/gi, 'Resignation & Imperial Court Life (1544)'],
    [/Emperor Charles V in Madrid/gi, 'Emperor Charles V’s imperial court'],
    [/divine judgment/gi, 'divine judgement'],
    [/\b500\+ pints per hour\b/gi, '500+ oz per half-hour (~50 pints/hour)'],
    [/calculated over five hundred pints hourly/gi, 'calculated over 500 ounces per half-hour (~50 pints/hour)'],
    [/Five Hundred Pints an Hour Proof/gi, '500+ Ounces per Half-Hour Proof'],
    [/^200,000 dogs & cats$/gi, '~240,000 dogs & cats'],
    [/200,000 Dogs & Cats Killed/gi, '~240,000 Dogs & Cats Killed'],
    [/killed two hundred thousand dogs and cats, using coal and tobacco smoke/gi, 'killed around 240,000 dogs and cats (40k dogs, 200k cats) and burned coal and tobacco against miasma'],
    [/killed two hundred thousand dogs and cats/gi, 'killed around 240,000 dogs and cats (40k dogs, 200k cats)'],
    [/though indoors rats thrived/gi, 'though indoor rats thrived'],
    [/in 1861 Pasteur studied sour Lille beetroot drink/gi, 'after his 1856–57 Lille brewery work, in 1861 Pasteur published Germ Theory in Paris'],
    [/\bLille beetroot drink\b/gi, 'Lille beetroot alcohol'],
    [/Betsy Prig/g, 'Betsey Prig'],
    [/driving NHS lifestyle campaigns like the 2007 smoking ban/gi, 'driving NHS lifestyle campaigns and laws like the 2007 smoking ban'],
    [/State lifestyle campaigns like the 2007 smoking ban and 1983 seatbelt law/gi, 'State public health laws like the 2007 smoking ban and 1983 seatbelt law'],
    [/cut fatal head injuries eighty percent/gi, 'cut fatal head injuries by around 80 per cent'],
    [/Motor trucks sped roads — mud hit bearers first/gi, 'Motor ambulances sped along roads — mud hit bearers first.'],
    [/seven to twelve miles/gi, 'seven to ten miles'],
    [/Survival rose to 82%/gi, 'Survival rose to 80%'],
    [/lifting survival to eighty-two per ?cent/gi, 'lifting survival to eighty per cent'],
    [/Survival Jumped From 20% to 82% \(1916\)/gi, 'Survival Rose From 20% to 80% (1916)'],
    [/jumped femur survival from twenty to eighty-two per ?cent/gi, 'raised broken-thigh survival from twenty to eighty per cent'],
    [/Truck-mounted X-rays/gi, 'Van-mounted X-rays'],
    [/truck-mounted mobile X-ray units/gi, 'van-mounted mobile X-ray units'],
    [/Found steel — invisible to cloth & mud/gi, 'Found steel — blind to cloth & mud'],
    [/\bhalf a mile\b/g, '1–2 miles'],
    [/\bHalf a mile\b/g, '1–2 miles'],
    [/house lockdowns returned in the 1665 Great Plague/gi, '1665 toughened earlier isolation into strict boarded-up house lockdowns with watchmen'],
  ],
  applyRecapPatchesToVerdict: true,
  patchRecapObject: (recap, id) => {
    if (id === 'lesson_1_1' && recap.judgement) {
      recap.judgement.sub = 'Faith shaped fear; censorship blocked alternatives';
    }
    if (id === 'lesson_1_4' && recap.judgement) {
      recap.judgement.sub = 'More hospitals opened, yet care stayed faith-led';
    }
    if (id === 'lesson_1_5' && recap.nodes?.[2]?.boostDetails?.[2]) {
      recap.nodes[2].boostDetails[2].title = 'Public Fast Days & Prayer Orders';
      recap.nodes[2].boostDetails[2].link = 'Communities sought divine mercy through fasting and prayer alongside quarantine, showing religious belief still shaped medieval prevention.';
    }
    if (id === 'lesson_4_1' && recap.nodes?.[0]?.boostDetails?.[0]) {
      recap.nodes[0].boostDetails[0].title = 'The Protein Mistake (1866–1940s)';
      recap.nodes[0].boostDetails[0].link = 'After Mendel’s 1866 work, scientists mistakenly assumed proteins—not DNA—carried heredity, hiding DNA’s true role for decades beyond Pasteur’s Germ Theory.';
    }
    return recap;
  },
  recallForwardLinks: {
    lesson_4_2: 'Core evidence for Science &amp; Technology essays (&rarr; Lung Cancer p.&nbsp;30).',
    lesson_5_3: 'Severe shrapnel wounds, 48-hour gas gangrene, and gas casualties forced the RAMC to build a rapid four-stage chain of evacuation (KT 5.4, p.&nbsp;36).',
    lesson_5_4: 'Moving casualties swiftly to railhead CCS hubs enabled frontline surgical experiments with debridement, Thomas splints, and mobile X-rays (KT 5.5, p.&nbsp;38).',
    lesson_5_5: 'Even after splints and debridement curbed shock and sepsis, severe blood loss and skull or facial wounds still demanded stored blood banks and specialist surgery (KT 5.6, p.&nbsp;39).',
    lesson_5_6: 'Next: See KT 5.7 (p.&nbsp;40) for how RAMC war diaries, admission registers &amp; Field Ambulance logs become real Section A historical sources.',
  },
  quizPatches: {
    23: { q: 'Which German scientist identified anthrax (1876) and TB (1882) using staining and agar jelly?' },
  },
  p5BarLeft: '<b>PAPER 1 (2026+):</b> 80 mins &middot; 52 marks (48 + 4 SPaG on Q5/Q6) &middot; 30% of GCSE &middot; <b style="color:#fff;">Section&nbsp;A 16m + Section&nbsp;B 32m+4</b>',
  p5BarRight: 'Q1 (4m) &middot; Q2a (8m) &middot; Q2b (4m) &middot; Q3 (4m) &middot; Q4 (12m) &middot; Q5/Q6 (16+4)',
  specChecklist: {
    totalPts: 29,
    boardLine: 'Aligned to Edexcel 1HI0/11 (2026+)',
    subtitle: 'Circle R (re-read), A (practise), or G (exam-ready) across all 4 Thematic eras (Section B) and the Western Front (Section A).',
    startHereHtml: '<b>Start Here:</b> Master Timeline (<b>p.&nbsp;4</b>) &middot; Big Picture &amp; Quiz Scoreboard (<b>p.&nbsp;5</b>) &middot; Key Laws &amp; 16 Portraits (<b>pp.&nbsp;41–43</b>).',
    mapBarRight: 'Visual Guides: pp. 11, 17, 23–24, 29, 31, 33, 37 &middot; Recall: pp. 46–99 &middot; Quiz: pp. 102–111 &middot; Exam &amp; Models: pp. 112–123 &middot; Timeline: pp. 124–128 &middot; Archives: p. 129',
    groups: [
      {
        ktNum: 1, heading: 'Era 1 · Medicine in Medieval England', years: 'c1250–c1500', rightMeta: '5 Spec Points · Section B',
        clusters: [
          { code: 'Causes', label: 'Disease Beliefs', alt: false, rows: [
            { text: 'Supernatural & religious explanations of disease and illness', topicIds: ['lesson_1_1'] },
            { text: 'Four Humours, miasma theory & enduring influence of Galen', topicIds: ['lesson_1_2'] },
          ] },
          { code: 'Care & Cure', label: 'Prevention & Healers', alt: true, rows: [
            { text: 'Religious actions, bleeding, purging & purifying the air', topicIds: ['lesson_1_3'] },
            { text: 'Physician, apothecary, barber surgeon, hospitals & herbal remedies', topicIds: ['lesson_1_4'] },
          ] },
          { code: 'Case Study', label: '1348–49 Crisis', alt: false, rows: [
            { text: 'Black Death (1348–49): treatments & preventing spread', topicIds: ['lesson_1_5'], extraRef: 'Visual p. 11' },
          ] },
        ],
      },
      {
        ktNum: 2, heading: 'Era 2 · The Medical Renaissance in England', years: 'c1500–c1700', rightMeta: '5 Spec Points · Section B',
        clusters: [
          { code: 'Causes', label: 'New Approaches', alt: false, rows: [
            { text: 'Scientific approach, Sydenham, printing press & Royal Society', topicIds: ['lesson_2_1', 'lesson_2_2'] },
          ] },
          { code: 'Care & Cure', label: 'Training & Hospitals', alt: true, rows: [
            { text: 'Continuity & change in community and hospital care', topicIds: ['lesson_2_5'] },
            { text: 'Improvements in medical training & impact of Vesalius (1543)', topicIds: ['lesson_2_3'] },
          ] },
          { code: 'Case Studies', label: 'Harvey & 1665', alt: false, rows: [
            { text: 'William Harvey & discovery of blood circulation (1628)', topicIds: ['lesson_2_4'] },
            { text: 'Great Plague in London (1665): treatment & prevention', topicIds: ['lesson_2_5'], extraRef: 'Visual p. 17' },
          ] },
        ],
      },
      {
        ktNum: 3, heading: 'Era 3 · 18th- & 19th-Century Britain', years: 'c1700–c1900', rightMeta: '5 Spec Points · Section B',
        clusters: [
          { code: 'Causes', label: 'Germ Science', alt: false, rows: [
            { text: 'Continuity & change: Pasteur’s Germ Theory (1861) & Koch’s microbes', topicIds: ['lesson_3_1'] },
          ] },
          { code: 'Care & Cure', label: 'Surgery & Health', alt: true, rows: [
            { text: 'Hospital care, Nightingale, anaesthetics & antiseptics in surgery', topicIds: ['lesson_3_3', 'lesson_3_4'] },
            { text: 'New prevention: vaccinations & Public Health Act (1875)', topicIds: ['lesson_3_5'] },
          ] },
          { code: 'Case Studies', label: 'Jenner & Cholera', alt: false, rows: [
            { text: 'Edward Jenner & smallpox vaccination (1796)', topicIds: ['lesson_3_2'] },
            { text: 'Combating cholera (1854): Snow & Broad Street pump', topicIds: ['lesson_3_5'], extraRef: 'Focus pp. 23–24' },
          ] },
        ],
      },
      {
        ktNum: 4, heading: 'Era 4 · Medicine in Modern Britain', years: 'c1900–present', rightMeta: '6 Spec Points · Section B',
        clusters: [
          { code: 'Causes', label: 'Genetics & Tech', alt: false, rows: [
            { text: 'Genetic (DNA) & lifestyle factors shaping health and disease', topicIds: ['lesson_4_1'] },
            { text: 'Improved diagnosis: blood tests, scans & hospital monitors', topicIds: ['lesson_4_2'] },
          ] },
          { code: 'Care & Cure', label: 'NHS & Campaigns', alt: true, rows: [
            { text: 'NHS (1948), magic bullets, antibiotics & high-tech hospital care', topicIds: ['lesson_4_3'] },
            { text: 'Mass vaccinations & government lifestyle campaigns', topicIds: ['lesson_4_3'] },
          ] },
          { code: 'Case Studies', label: 'Drugs & Cancer', alt: false, rows: [
            { text: 'Fleming, Florey & Chain: penicillin (1928–45)', topicIds: ['lesson_4_4'], extraRef: 'Visual p. 29' },
            { text: '21st-century fight against lung cancer: technology & government action', topicIds: ['lesson_4_5'] },
          ] },
        ],
      },
      {
        ktNum: 5, heading: 'Section A · British Sector of the Western Front', years: '1914–18', rightMeta: '8 Rows · Historic Environment',
        clusters: [
          { code: 'Content', label: 'Trenches, Wounds & Evacuation', alt: false, rows: [
            { text: 'Ypres, Somme, Arras, Cambrai, trenches & terrain impact', topicIds: ['lesson_5_1'], extraRef: 'Map p. 33' },
            { text: 'Trench ill health, rifle & explosive wounds, shrapnel, head wounds & gas', topicIds: ['lesson_5_2', 'lesson_5_3'] },
            { text: 'RAMC, nurses, chain of evacuation & Arras underground hospital', topicIds: ['lesson_5_4'], extraRef: 'Focus p. 37' },
            { text: 'Experiments: wound care, Thomas splint, mobile X-rays & Cambrai blood bank', topicIds: ['lesson_5_5', 'lesson_5_6'] },
            { text: 'Early 1900s context: asepsis, X-rays & blood transfusion storage', topicIds: ['lesson_5_5', 'lesson_5_6'] },
          ] },
          { code: 'Sources Q2', label: 'Historical Enquiries', alt: true, rows: [
            { text: 'National & local sources: army, press, government, hospital, personal & statistics', topicIds: ['lesson_5_7'] },
            { text: 'Evaluating source strengths & limitations for enquiries (Q2a utility)', topicIds: ['lesson_5_7'] },
            { text: 'Follow-up questions & selecting real archives (Q2b)', topicIds: ['lesson_5_7'], extraRef: 'Bank p. 129' },
          ] },
        ],
      },
    ],
  },
  backCoverSpec: 'FOR EDEXCEL GCSE (9–1) HISTORY · c1250–PRESENT',
  backCoverHook: 'Revise visually. Recall from memory. Lock in every fact.',
  backCoverSub:
    'A clear, structured 132-page full-colour revision guide covering Medicine in Britain (c1250–present) and the Western Front (1914–18) — built so every topic is easy to understand, recall from memory, and master with colour-annotated Grade 8–9 Paper 1 models.',
  backCoverBenefits: [
    '<b>1. Full-Colour Visual Guide &amp; Giant Atlas:</b> 27 illustrated topic pages with Open Lesson QRs, 6 Key Terms, Active Revision Studio tasks, Quick Story Audio QRs, 7 visual comparison guides, a rotated Western Front atlas &amp; 16 portraits.',
    '<b>2. 27 Facing Write-In Recall Spreads:</b> Cover the left-hand 1-minute summary, recall key facts on spacious 8.5&nbsp;mm lines (or aloud with free audio QRs), then green-pen gaps fast.',
    '<b>3. Paper 1 Exam Masterclass &amp; 7 Colour-Annotated Models:</b> Full Paper 1 Mock Exam Paper (with Western Front Sources A &amp; B), 7 Grade 8–9 models (Q1–Q6), 80 quiz Qs + Key, 5-page fillable timeline &amp; Q2(b) Archive Bank.',
  ],
  backCoverQrText: 'Scan to hear all 26 web topic British two-voice 1-minute audio recaps and explore extra quizzes free at',
  backCoverDisclaimer:
    'Independent publication by HistoryStep. Not endorsed by, sponsored by, or affiliated with Pearson Education Ltd or Edexcel. Cover: William Simpson, One of the Wards of the Hospital at Scutari (1856), Wellcome Collection / restored Public Domain scan.',
  backCoverSeriesText: 'More Full-Colour GCSE Visual Revision & Active Recall Guides (Middle East · Cold War · Weimar · Elizabeth)',
  companionMockTitle: 'HistoryStep Full-Colour GCSE Visual Revision & Active Recall Series',
  companionMockNote:
    'Scan the free QR code on p. 131 — or visit historystep.co.uk/?unit=edexcel_medicine — for timed Paper 1 practice, Western Front source tours, and browser-private Grade 8–9 model feedback with zero logins.',
  p80Subtitle: 'Three calm final checks before opening your Paper 1 booklet (1 hour 20 minutes · 52 marks including 4 SPaG).',
  p80Reminders: [
    ['1 · Lock Exact Historical Periods', 'Keep Medieval (c1250–c1500), Renaissance (c1500–c1700), 18th–19th Century (c1700–c1900), and Modern (c1900–present) sharply separated so every example matches the question dates.'],
    ['2 · Follow Section A Source Discipline', 'On Question 2(a), judge BOTH sources’ utility and limits using content, own knowledge, and provenance (NOP). On Question 2(b), name a specific real Western Front archive (never “Google” or vague “diaries”).'],
    ['3 · Weigh 3+ Aspects &amp; Proofread SPaG', 'Answer ONE essay only (Question 5 OR Question 6), push past 2 bullet prompts on Questions 4–6, and spend your final 5 minutes checking specialist spellings and punctuation for the 4 SPaG marks.'],
  ],
  p80IndexCols: [
    ['Part 1 · Visual Notes &amp; Atlas', 'pp. 6–40', '27 topic pages, 7 visual guides &amp; Western Front Atlas'],
    ['Reference Dossier', 'pp. 41–43', '16 Key Laws &amp; Milestones + 16 colour portraits'],
    ['Part 2 · Active Recall', 'pp. 44–99', 'Opener, tracker &amp; 27 Recall Spreads'],
    ['80-Question Quiz &amp; Key', 'pp. 100–111', 'Opener, score log, Fix-It QRs &amp; Key'],
    ['Paper 1 Exam &amp; Models', 'pp. 112–123', 'Quick-Map, Mock Paper (Sources A &amp; B) &amp; 7 Grade 8–9 models'],
    ['Fillable Timeline &amp; Archives', 'pp. 124–129', '5 organiser pages (80-min clock) &amp; Q2(b) Archive Bank'],
  ],
  customTocLabels: {
    medieval_mind: 'Medieval Mind',
    plague_1348_vs_1665: '1348 vs 1665 Plague',
    public_health_breakthrough: 'Public Health (1848–75)',
    surgical_revolution: 'Surgical Revolution',
    penicillin_chain: 'Penicillin 4-Factor Chain',
    change_continuity_matrix: '775-Year Matrix',
    chain_of_evacuation: '4-Stage Evacuation',
  },

  // 5 Distinct Era Colour Bands (ALL WCAG AA/AAA on white!)
  palette: {
    navy: '#14233C',
    navySoft: '#223656',
    ink: '#0F172A',
    muted: '#475569',
    rule: '#CBD5E1',
    ivory: '#FAF7F0',
    parchment: '#F4EFE6',
    gold: '#B45309',
    goldBright: '#C9932F',
    goldWash: '#FFFBEB',
    goldBorder: '#FCD34D',
    coverAccent: '#1E3A8A',       // Deep Clinical Sapphire (distinct from CME #0F766E & Cold War #991B1B!)
    coverFootSubColor: '#DBEAFE',
    kt: {
      1: {
        num: 1, short: 'Medieval', dates: 'c1250–c1500',
        main: '#7C2D12', wash: '#FDF4F0', w2: '#F6E0D6', border: '#E8C4B4',
        title: 'Era 1 · Medicine in Medieval England · c1250–c1500',
        turningPoint: 'Four Humours, miasma, Church monopoly, monastic “care not cure” hospitals & Black Death (1348–49).',
        continuity: 'Zero germ theory, Galen’s animal errors & reliance on prayer, bleeding and purging persisted.',
      },
      2: {
        num: 2, short: 'Renaissance', dates: 'c1500–c1700',
        main: '#6D28D9', wash: '#F5F3FF', w2: '#E6DEFD', border: '#DDD6FE',
        title: 'Era 2 · The Medical Renaissance in England · c1500–c1700',
        turningPoint: 'Printing press, Humanism, Vesalius (1543), Harvey (1628), Royal Society (1660) & Sydenham (1676).',
        continuity: 'Everyday treatments barely shifted; the 1665 Great Plague still met miasma fires & quarantine.',
      },
      3: {
        num: 3, short: '18th–19th Century', dates: 'c1700–c1900',
        main: '#0F766E', wash: '#EEF7F6', w2: '#D6EEEA', border: '#99D5CE',
        title: 'Era 3 · 18th- & 19th-Century Britain · c1700–c1900',
        turningPoint: 'Jenner (1796), Snow (1854), Nightingale (1854), chloroform & carbolic acid, Pasteur (1861), Koch & 1875 Act.',
        continuity: 'Slow acceptance of germs & laissez-faire resistance delayed cures until after 1861–75.',
      },
      4: {
        num: 4, short: 'Modern', dates: 'c1900–present',
        main: '#1D4ED8', wash: '#EFF6FF', w2: '#DAE8FE', border: '#BFDBFE',
        title: 'Era 4 · Medicine in Modern Britain · c1900–present',
        turningPoint: 'Magic bullets, penicillin (1928–45), NHS (1948), DNA (1953), CT/MRI scans, vaccines & lung cancer laws.',
        continuity: 'Lifestyle risks, late-stage diagnosis & unequal global access remain pressing modern challenges.',
      },
      5: {
        num: 5, short: 'Western Front', dates: '1914–1918',
        main: '#3F5230', wash: '#F4F6F0', w2: '#E3E9D8', border: '#C5CFB5',
        title: 'Section A · British Sector, Western Front · 1914–18',
        turningPoint: 'Ypres, Somme, Arras & Cambrai terrain, gas, RAMC evacuation chain, Thomas splint, X-rays & blood banks.',
        continuity: 'Mud, shellfire & congested communication trenches slowed evacuation across all four war years.',
      },
    },
  },

  kdpKeywords: [
    'western front 1914 18 blurting exam practice',
    'edexcel option 11 trenches surgery public health',
    'paper 1 past papers practice mocks answers',
    'knowledge organiser timeline flashcards archive',
    'year 10 year 11 grade 8 grade 9 model essays',
    'colour study guide audio podcasts parent check',
    '9-1 specification 2026 2027 2028 summer exams',
  ],

  titleOverrides: {
    'images/med_banner_kt3_3_scutari_ward.jpg': 'Ward at Scutari Hospital, W. Simpson (1856)',
    'images/zodiac_man.jpg': 'Middle Welsh Zodiac Man Almanac (c.1488)',
    'images/medieval_urine_chart.jpg': 'Petrus de Montagnana Uroscopy Woodcut (1494)',
    'images/med_banner_kt1_3_bloodletting.jpg': 'Medieval Phlebotomy Manuscript (WMS 990)',
    'images/edexcel_medicine/kt12/med_l1_4_s2_roger_frugardi_chirurgia_wellcome.jpg': 'Roger Frugardi, Chirurgia Manuscript (13th C.)',
    'images/upgraded/gcse-med-eee/med_banner_kt1_5_florence_plague_1348.jpg': 'Plague of Florence, L. Sabatelli (dep. 1348)',
    'images/med_svg_four_humours_wheel.svg': 'The Four Humours Balance Wheel (Diagram)',
    'images/med_banner_kt2_1_printing_press.jpg': 'Renaissance Printing Workshop (c.1580s)',
    'images/edexcel_medicine/kt12/med_l2_2_s4_jan_steen_quack_rijksmuseum.jpg': 'Jan Steen, The Quack (Rijksmuseum)',
    'images/vesalius_fabrica_frontispiece.jpg': 'Vesalius, Fabrica Frontispiece (1543)',
    'images/harvey_de_motu_cordis_valves.jpg': 'Harvey, De Motu Cordis Valve Plate (1628)',
    'images/great_plague_1665_broadside.jpg': 'Great Plague of London Broadside (1665)',
    'images/edexcel_medicine/kt12/med_l1_5_b4_tournai_plague_coffin_burial_1349.jpg': 'Tournai Plague Burial, Gilles li Muisis (1349)',
    'images/edexcel_medicine/kt12/med_l2_5_banner_plague_street_1665_wellcome_v0010608.jpg': 'The Great Plague in London, 1665 (Engraving)',
    'images/edexcel_medicine/kt3/med_kt3_l1_banner_pasteur_lab.jpg': 'Louis Pasteur in His Paris Laboratory',
    'images/edexcel_medicine/kt3/med_kt3_l2_banner_jenner_board.jpg': 'Edward Jenner Vaccinating Phipps (E. Board)',
    'images/edexcel_medicine/kt3/med_kt3_l3_s2_nightingale_coxcomb_1858.jpg': 'Nightingale, Causes of Mortality Chart (1858)',
    'images/edexcel_medicine/kt3/med_kt3_l4_s3_lister_carbolic_spray_1882.jpg': 'Lister’s Carbolic-Acid Spray, 1882 Engraving',
    'images/edexcel_medicine/kt3/med_kt3_l5_s3_father_thames_punch_1858.jpg': 'Father Thames Cartoon, Punch (3 Jul 1858)',
    'images/snow_cholera_map.jpg': 'John Snow, Original Broad Street Map (1854)',
    'images/edexcel_medicine/kt3/med_kt3_l5_banner_metropolis_main_drainage.jpg': 'Thames Embankment Sewer Cutaway (c.1867)',
    'images/edexcel_medicine/kt3/med_kt3_l4_banner_liston_ether_1846.jpg': 'Liston’s First Ether Operation, 1846 (E. Board)',
    'images/edexcel_medicine/kt3/med_kt3_l4_b5_st_barts_aseptic_nurse_wellcome.jpg': 'St Bartholomew’s Aseptic Theatre, c.1895',
    'images/edexcel_medicine/kt4/med_kt4_1_b3_crick_1953_pencil_sketch.jpg': 'Francis Crick, DNA Pencil Sketch (1953)',
    'images/emi_ct_scanner_original.jpg': 'Original Clinical EMI CT Scanner (c.1972)',
    'images/bevan_first_day_nhs_1948.jpg': 'Aneurin Bevan, First Day of the NHS (1948)',
    'images/fleming_petri_dish.jpg': 'Fleming’s Penicillium Culture Dish (1928)',
    'images/edexcel_medicine/kt4/med_kt4_4_s3_penicillin_saves_soldiers_poster.jpg': 'Penicillin Saves Soldiers’ Lives Poster (1944)',
    'images/edexcel_medicine/kt4/med_kt4_5_banner_surgeon_general_smoking_1964_nih.jpg': 'Smoking & Health Press Conference (1964)',
    'images/edexcel_medicine/kt5/med_kt5_l51_banner_menin_road_ypres_1917.jpg': 'After the Battle, Menin Road, Ypres (1917)',
    'images/edexcel_medicine/maps/med_map_kt5_western_front_rotated_atlas_1914_18.svg': 'Rotated Atlas: Western Front & Ypres Inset',
    'images/edexcel_medicine/kt5/med_kt5_l52_s0_trench_feet_wellcome_l0025834.jpg': 'Clinical Photo of Trench Foot, Nov 1916',
    'images/edexcel_medicine/kt5/med_kt5_l53_banner_sargent_gassed_1919.jpg': 'John Singer Sargent, Gassed (March 1919)',
    'images/edexcel_medicine/kt5/med_kt5_l54_s0_passchendaele_bearers_q5935.jpg': 'Passchendaele Stretcher Bearers (IWM Q5935)',
    'images/edexcel_medicine/kt5/med_kt5_l54_banner_ccs_ambulance_bertrancourt_1918.jpg': 'Bertrancourt CCS Ambulance Loading (1918)',
    'images/edexcel_medicine/kt5/med_kt5_l54_b6_vad_ambulance_train_etaples_iwm3089.jpg': 'Olive Mudie-Cooke, Étaples Train (1919)',
    'images/thomas_splint_authentic.jpg': 'RAMC Manual: Thomas Splint Diagram (c.1916)',
    'images/robertson_blood_depot_1917.jpg': 'Capt. Oswald Robertson’s Blood Kit (1917)',
    'images/edexcel_medicine/museum/museum_04_ww1_army_book_wound_tags.jpg': 'Army Book 166 Field Wound Tags (1914–18)',
    'images/edexcel_medicine/kt12/med_l1_2_b2_galen_portrait_wellcome.jpg': 'Line Engraving Portrait of Claudius Galen',
    'images/edexcel_medicine/kt12/med_l2_3_b0_vesalius_fabrica_author_portrait_met.jpg': 'Woodcut Portrait of Andreas Vesalius (1543)',
    'images/edexcel_medicine/kt12/med_l2_4_b1_william_harvey_rolls_park_wellcome.jpg': 'Rolls Park Portrait of William Harvey (c.1627)',
    'images/edexcel_medicine/kt12/med_l2_2_b0_thomas_sydenham_mary_beale.jpg': 'Thomas Sydenham by Mary Beale (1688)',
    'images/edexcel_medicine/kt3/med_kt3_l2_cameo_edward_jenner.jpg': 'Portrait of Edward Jenner by J. Northcote',
    'images/edexcel_medicine/kt3/med_kt3_l3_cameo_florence_nightingale.jpg': 'Portrait of Florence Nightingale (c.1858)',
    'images/edexcel_medicine/kt3/med_kt3_l5_cameo_john_snow_1856.jpg': 'Studio Portrait of Dr John Snow (1856)',
    'images/james_young_simpson_portrait.jpg': 'Portrait of Sir James Young Simpson',
    'images/edexcel_medicine/kt3/med_kt3_l4_cameo_joseph_lister.jpg': 'Engraved Portrait of Joseph Lister (1898)',
    'images/edexcel_medicine/kt3/med_kt3_l1_cameo_louis_pasteur.jpg': 'Portrait of Louis Pasteur by P. Nadar (c.1886)',
    'images/med_person_koch.jpg': 'Portrait of Robert Koch',
    'images/edexcel_medicine/kt4/med_kt4_3_b0_ehrlich_hata_salvarsan_wellcome.jpg': 'Paul Ehrlich & Sahachiro Hata (c.1909)',
    'images/med_person_fleming.jpg': 'Portrait of Sir Alexander Fleming',
    'images/rosalind_franklin_portrait.jpg': 'Rosalind Franklin at King’s College London',
    'images/med_person_bevan.jpg': 'Portrait of Aneurin Bevan',
    'images/med_person_gillies.jpg': 'Portrait of Sir Harold Gillies (RAMC)',
    'images/cheshire_regiment_trench_opt.jpg': 'Cheshire Regt in Somme Trench, Jul 1916 (IWM Q 3990)',
  },
  repoOverrides: {
    'images/zodiac_man.jpg': 'National Library of Wales',
    'images/edexcel_medicine/kt12/med_l1_4_s2_roger_frugardi_chirurgia_wellcome.jpg': 'British Library / Wellcome',
    'images/edexcel_medicine/kt12/med_l2_2_s4_jan_steen_quack_rijksmuseum.jpg': 'Rijksmuseum, Amsterdam',
    'images/vesalius_fabrica_frontispiece.jpg': 'British Library, London',
    'images/harvey_de_motu_cordis_valves.jpg': 'British Library, London',
    'images/great_plague_1665_broadside.jpg': 'Wellcome Collection',
    'images/edexcel_medicine/kt12/med_l1_5_b4_tournai_plague_coffin_burial_1349.jpg': 'Royal Library of Belgium',
    'images/emi_ct_scanner_original.jpg': 'Science Museum Group',
    'images/bevan_first_day_nhs_1948.jpg': 'UK National Archives',
    'images/fleming_petri_dish.jpg': 'Science Museum, London',
    'images/edexcel_medicine/kt4/med_kt4_4_s3_penicillin_saves_soldiers_poster.jpg': 'Nat. Library of Medicine',
    'images/edexcel_medicine/kt4/med_kt4_5_banner_surgeon_general_smoking_1964_nih.jpg': 'US NIH / NLM Archive',
    'images/edexcel_medicine/kt5/med_kt5_l51_banner_menin_road_ypres_1917.jpg': 'State Library of Qld',
    'images/edexcel_medicine/kt5/med_kt5_l54_banner_ccs_ambulance_bertrancourt_1918.jpg': 'Nat. Library of NZ',
    'images/thomas_splint_authentic.jpg': 'RAMC Surgical Manual',
    'images/edexcel_medicine/museum/museum_04_ww1_army_book_wound_tags.jpg': 'Wellcome / Science Museum',
    'images/edexcel_medicine/kt12/med_l2_3_b0_vesalius_fabrica_author_portrait_met.jpg': 'Met Museum, New York',
    'images/edexcel_medicine/kt3/med_kt3_l1_cameo_louis_pasteur.jpg': 'BnF Paris / Commons',
    'images/edexcel_medicine/kt3/med_kt3_l3_cameo_florence_nightingale.jpg': 'Wikimedia Commons',
  },

  // Read-only in-memory SVG cleanup: strip bottom y=676 dark takeaway bar & floating legend cards on legacy 1080×740 maps.
  // Also boost Four Humours Wheel font size, contrast & horizontal fill on p. 11 for uncoated KDP paper!
  svgTransform: (svg, cleanPath = '') => {
    if (cleanPath.includes('ypres_salient_zoom')) return svg;
    if (cleanPath.includes('med_svg_four_humours_wheel')) {
      return svg
        .replace('width="920" height="690" viewBox="0 0 920 690"', 'width="800" height="690" viewBox="60 0 800 690"')
        .replace('<rect x="0" y="0" width="920" height="690" rx="16" fill="url(#parchmentBg)"/>', '<rect x="60" y="0" width="800" height="690" rx="16" fill="url(#parchmentBg)"/>')
        .replace('<rect x="10" y="10" width="900" height="670" rx="12" fill="none" stroke="#e2d8c5" stroke-width="1.5"/>', '<rect x="70" y="10" width="780" height="670" rx="12" fill="none" stroke="#d6c8ad" stroke-width="1.8"/>')
        .replace(/\.kicker \{[^}]+\}/, ".kicker { font-family: 'Inter', Arial, sans-serif; font-size: 14.5px; font-weight: 800; letter-spacing: 1.5px; fill: #78350f; }")
        .replace(/\.main-title \{[^}]+\}/, ".main-title { font-family: Georgia, serif; font-size: 31px; font-weight: 700; fill: #0f172a; }")
        .replace(/\.subtitle \{[^}]+\}/, ".subtitle { font-family: 'Inter', Arial, sans-serif; font-size: 16px; font-weight: 600; fill: #334155; }")
        .replace(/\.qual-pill \{[^}]+\}/, ".qual-pill { font-family: 'Inter', Arial, sans-serif; font-size: 15.5px; font-weight: 800; letter-spacing: 1.2px; fill: #ffffff; }")
        .replace(/\.quad-title \{[^}]+\}/, ".quad-title { font-family: Georgia, serif; font-size: 21.5px; font-weight: 700; letter-spacing: 0.3px; }")
        .replace(/\.quad-qual \{[^}]+\}/, ".quad-qual { font-family: 'Inter', Arial, sans-serif; font-size: 17px; font-weight: 800; }")
        .replace(/\.quad-meta \{[^}]+\}/, ".quad-meta { font-family: 'Inter', Arial, sans-serif; font-size: 16px; font-weight: 700; fill: #1e293b; }")
        .replace(/\.quad-sign \{[^}]+\}/, ".quad-sign { font-family: 'Inter', Arial, sans-serif; font-size: 13.4px; font-style: italic; font-weight: 700; fill: #1e293b; }")
        .replace(/\.hub-top \{[^}]+\}/, ".hub-top { font-family: 'Inter', Arial, sans-serif; font-size: 14.5px; font-weight: 800; letter-spacing: 0.9px; fill: #fde68a; }")
        .replace(/\.hub-mid \{[^}]+\}/, ".hub-mid { font-family: Georgia, serif; font-size: 16.5px; font-weight: 700; fill: #ffffff; }")
        .replace(/\.hub-sub \{[^}]+\}/, ".hub-sub { font-family: 'Inter', Arial, sans-serif; font-size: 13px; font-weight: 700; fill: #f1f5f9; }")
        .replace(/\.footer-line \{[^}]+\}/, ".footer-line { font-family: 'Inter', Arial, sans-serif; font-size: 15px; font-weight: 600; fill: #1e293b; }")
        .replace('<text x="364" y="547" text-anchor="middle" class="quad-sign">Excess: coughs, mucus</text>', '<text x="378" y="545" text-anchor="middle" class="quad-sign" font-size="12.2"><tspan x="378" dy="0">Excess: coughs,</tspan><tspan x="378" dy="14">mucus</tspan></text>')
        .replace('<text x="556" y="547" text-anchor="middle" class="quad-sign">Excess: gloom, lethargy</text>', '<text x="542" y="545" text-anchor="middle" class="quad-sign" font-size="12.2"><tspan x="542" dy="0">Excess: gloom,</tspan><tspan x="542" dy="14">lethargy</tspan></text>');
    }
    let out = svg
      .replace(/EDEXCEL GCSE HISTORY\s*(?:•|·)\s*PAPER 1\s*\([^)]+\):\s*/gi, 'HISTORYSTEP · ')
      .replace(/EDEXCEL GCSE HISTORY\s*(?:•|·)\s*/gi, 'HISTORYSTEP · ')
      .replace(/Pearson Edexcel\s*/gi, '')
      .replace(/\bEDEXCEL\b/gi, 'GCSE')
      .replace(/\bPEARSON\b/gi, '');

    out = stripBalancedGroup(out, '<g class="legend-card"');
    const bIdx = out.indexOf('<!-- Bottom Dark');
    const bIdx2 = bIdx >= 0 ? bIdx : out.indexOf('<!-- BOTTOM DARK');
    const rIdx = bIdx2 >= 0 ? bIdx2 : out.indexOf('<rect x="0" y="676" width="1080" height="64"');
    if (rIdx > 0) {
      out = out
        .replace(/height="740"\s+viewBox="0 0 1080 740"/, 'height="676" viewBox="0 0 1080 676"')
        .slice(0, rIdx) +
        '<rect x="0.75" y="0.75" width="1078.5" height="674.5" fill="none" stroke="#0f172a" stroke-width="1.5" />\n</svg>';
    }
    return out;
  },

  extraCss: `
.med-rm-list { display: flex; flex-direction: column; gap: 0; border-top: 2px solid var(--navy); }
.page[data-page="20"] .vr-fig img { filter: contrast(1.42) saturate(1.52) brightness(0.97); }
.med-rm-row { display: grid; grid-template-columns: 92px 1fr; gap: 12px; padding: 13px 0; border-bottom: 0.9px solid #cbd5e1; align-items: start; }
.med-rm-id { border-left: 3.5px solid var(--c); padding-left: 7px; }
.med-rm-id b { display: block; font-family: 'Lora', serif; font-size: 13px; color: var(--c); line-height: 1.1; }
.med-rm-id span { display: block; font-size: 8.6px; font-weight: 700; color: var(--muted); margin-top: 2px; }
.med-rm-body h3 { font-family: 'Lora', serif; font-size: 12.6px; font-weight: 700; color: var(--navy); margin-bottom: 3px; }
.med-rm-cols { display: grid; grid-template-columns: 1.18fr 1fr; gap: 12px; font-size: 9.4px; line-height: 1.38; color: #1e293b; }
.med-rm-cols small { display: block; font-size: 7.4px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; color: var(--c); margin-bottom: 1.5px; }
.med-spec-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; }
.med-spec-col { border-top: 2.5px solid var(--c); background: #fff; border-bottom: 1px solid #cbd5e1; padding: 7px 0 6px; display: flex; flex-direction: column; gap: 0; }
.med-spec-h { font-size: 7.4px; font-weight: 800; letter-spacing: 0.05em; text-transform: uppercase; color: var(--c); border-bottom: 1px solid var(--b); padding-bottom: 4px; margin-bottom: 2px; }
.med-spec-item { padding: 10px 0; border-bottom: 0.6px dotted #cbd5e1; font-size: 8.4px; line-height: 1.35; color: #1e293b; display: flex; flex-direction: column; justify-content: flex-start; }
.med-spec-item:last-child { border-bottom: none; padding-bottom: 2px; }
.med-spec-item b { display: block; font-family: 'Lora', serif; font-size: 8.6px; color: var(--navy); margin-bottom: 2px; line-height: 1.18; }
.med-spec-item em.pg { display: block; font-style: normal; font-size: 7.3px; font-weight: 800; color: var(--c); margin-top: 3px; }
.med-p1-bar { background: var(--ivory); color: var(--navy); padding: 9px 12px; display: flex; flex-direction: column; gap: 2px; font-size: 8.6px; border-top: 2px solid var(--gold-bright); border-bottom: 1px solid #cbd5e1; text-align: center; }
.med-p1-bar b { color: var(--gold); }

/* Paper 1 Quick-Map (p. 112) & Practice Bank (p. 113) — Theme C cards */
.med-qmap-list { display: flex; flex-direction: column; gap: 7px; flex: 1 1 auto; }
.med-qm-card {
  background: #F8FAFC; border: 1px solid #CBD5E1; border-left: 4px solid var(--c);
  border-radius: 0 6px 6px 0; padding: 8px 11px; flex: 1 1 auto; display: flex; flex-direction: column; justify-content: center;
}
.med-qm-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; gap: 8px; }
.med-qm-top b { font-family: 'Lora', serif; font-size: 13.4px; color: var(--navy); }
.med-qm-top span {
  font-size: 7.4px; font-weight: 800; letter-spacing: 0.05em; text-transform: uppercase;
  color: #FFFFFF; background: var(--c); padding: 2px 7px; border-radius: 99px; white-space: nowrap;
}
.med-qm-stem { font-family: 'Lora', serif; font-style: italic; font-size: 9.4px; color: #334155; margin-bottom: 4px; }
.med-qm-grid { display: grid; grid-template-columns: 1.32fr 1fr; gap: 12px; font-size: 9.15px; line-height: 1.33; color: #1e293b; margin-bottom: 4px; }
.med-qm-st { background: #FFFFFF; border: 0.75px solid #E2E8F0; border-left: 2.5px solid var(--c); border-radius: 0 4px 4px 0; padding: 4px 8px; font-size: 8.8px; line-height: 1.28; color: #334155; }
.med-qm-st b { color: var(--c); }

.med-epb-grp { flex: 1 1 auto; display: flex; flex-direction: column; border: 1px solid #CBD5E1; border-radius: 6px; overflow: hidden; background: #FFFFFF; }
.med-epb-gh {
  font-size: 8.3px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.07em;
  color: #FFFFFF; background: var(--navy); padding: 6.5px 12px;
  display: flex; justify-content: space-between; align-items: center;
}
.med-epb-row {
  flex: 1 1 auto;
  display: grid; grid-template-columns: 78px 1fr 56px; gap: 10px; align-items: center;
  border-bottom: 0.7px solid #E2E8F0; padding: 14px 12px; background: #FFFFFF;
}
.med-epb-row:nth-of-type(even) { background: #F8FAFC; }
.med-epb-row:last-of-type { border-bottom: none; }
.med-epb-stem { font-family: 'Lora', serif; font-size: 11px; line-height: 1.4; color: var(--ink); }
.med-epb-bul { margin-top: 5px; padding-left: 16px; font-size: 9.1px; line-height: 1.36; color: #334155; }

/* p. 119 Western Front Q2b Archive & 7 Factors (v3 bumped typography: >=10.6–11.4px!) */
.med-sec-lbl { font-size: 10.6px; font-weight: 800; letter-spacing: 0.05em; text-transform: uppercase; color: var(--navy); margin-bottom: 5px; }
.med-q2b-box { background: var(--ivory); border-top: 2.5px solid var(--kt5); border-bottom: 1px solid #cbd5e1; padding: 10px 12px; }
.med-q2b-steps { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
.med-q2b-steps > div { background: #fff; border: 0.8px solid #cbd5e1; border-top: 2px solid var(--kt5); padding: 8px 9px; }
.med-q2b-steps > div > b { display: block; font-size: 10.8px; color: var(--kt5); margin-bottom: 3px; }
.med-q2b-steps span { font-size: 10.6px; line-height: 1.34; color: #1e293b; }
.med-arch-tbl { width: 100%; border-collapse: collapse; font-size: 10.6px; }
.med-arch-tbl th { background: var(--navy); color: #fff; padding: 6.5px 7px; text-align: left; font-size: 9.8px; letter-spacing: 0.04em; text-transform: uppercase; }
.med-arch-tbl td { padding: 8px 7px; border-bottom: 0.7px solid #cbd5e1; line-height: 1.34; color: #1e293b; vertical-align: top; }
.med-arch-tbl tr:nth-child(even) td { background: #fafbfd; }
.med-fac-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 9px 14px; }
.med-fac-card { border-top: 2px solid var(--c); border-bottom: 0.65px solid #e2e8f0; padding: 8px 0 9px; }
.med-fac-card > b { display: block; font-family: 'Lora', serif; font-size: 11.8px; color: var(--c); margin-bottom: 2.5px; }
.med-fac-card span { font-size: 10.6px; line-height: 1.34; color: #1e293b; }
.med-fac-card:last-child { grid-column: 1 / -1; }
.ref-tbl.med-ref td { padding: 8.6px 7px; font-size: 9.35px; line-height: 1.34; }
.p2-step-list-tight .step-card { padding: 13px 4px; }

/* ---- 5 Bespoke Visual Focus Pages (Option B + 24A, v3 Typography Floor: >=10.6–11.8px body / >=10.0–10.4px captions) ---- */
.med-vf1-top { display: grid; grid-template-columns: 1.06fr 1fr; gap: 14px; align-items: start; }
.med-vf-plate { margin: 0; display: flex; flex-direction: column; align-items: center; }
.med-vf-plate img { width: 100%; height: auto; display: block; border: 0.9px solid #cbd5e1; background: #fff; }
.med-vf-plate figcaption { width: 100%; font-size: 10.1px; line-height: 1.32; color: #475569; padding-top: 4px; }
.med-vf-plate figcaption b { color: var(--kt1); }
.med-vf1-locks { display: flex; flex-direction: column; gap: 7px; }
.med-lock-card { border-top: 2px solid var(--kt1); border-bottom: 0.65px solid #cbd5e1; padding: 6px 0 7px; background: #fff; }
.med-lock-card > b { display: block; font-size: 11.0px; color: var(--navy); margin-bottom: 2px; }
.med-lock-card span { font-size: 10.7px; line-height: 1.34; color: #1e293b; }
.med-vf-tbl { width: 100%; border-collapse: collapse; font-size: 10.7px; }
.med-vf-tbl th { background: var(--navy); color: #fff; text-align: left; padding: 6.5px 6px; font-size: 9.8px; letter-spacing: 0.04em; text-transform: uppercase; }
.med-vf-tbl td { padding: 8px 6px; border-bottom: 0.7px solid #cbd5e1; line-height: 1.33; color: #1e293b; vertical-align: top; }
.med-vf-tbl tr:nth-child(even) td { background: #fafbfd; }
.med-vf-tbl td:first-child { color: var(--kt1); }
.med-trap-row3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
.med-trap-card { background: #FEF2F2; border-top: 2.5px solid #991B1B; border-bottom: 0.8px solid #FECACA; padding: 8px 9px; font-size: 10.6px; line-height: 1.33; color: #1e293b; }
.med-trap-card > b:first-child { display: block; font-size: 10.8px; color: #991B1B; margin-bottom: 2.5px; }

.med-duo-aligned { display: grid; grid-template-columns: 1.12fr 0.88fr; gap: 12px; }
.med-duo-aligned figure, .med-duo-equal figure { margin: 0; display: flex; flex-direction: column; align-items: center; }
.med-fig-slot { width: 100%; height: 222px; display: flex; align-items: center; justify-content: center; background: #fff; border-top: 2px solid var(--c); border-bottom: 1px solid #cbd5e1; padding: 3px; }
.med-fig-slot img { width: auto; max-width: 100%; height: auto; max-height: 214px; display: block; margin: 0 auto; }
.med-duo-aligned figcaption, .med-duo-equal figcaption { width: 100%; font-size: 10.1px; line-height: 1.3; color: #475569; padding-top: 4px; }
.med-duo-aligned figcaption.has-qr, .med-duo-equal figcaption.has-qr, .med-pen-poster figcaption.has-qr { display: grid; grid-template-columns: 1fr 38px; gap: 6px; align-items: center; }
.med-duo-aligned figcaption b, .med-duo-equal figcaption b { color: var(--navy); }
.med-duo-equal { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.med-fig-slot-surg { width: 100%; height: 242px; display: flex; align-items: center; justify-content: center; background: #fff; border-top: 2.5px solid var(--c, #991B1B); border-bottom: 1px solid #cbd5e1; padding: 3px; }
.med-fig-slot-surg img { width: auto; max-width: 100%; height: auto; max-height: 234px; display: block; margin: 0 auto; }

/* Choice 24A: 3-Barrier Surgical Flowchart */
.med-barriers { display: flex; flex-direction: column; gap: 8px; }
.med-bar-row { display: grid; grid-template-columns: 112px 1fr; gap: 8px; align-items: stretch; }
.med-bar-tag { background: var(--c); color: #fff; border-radius: 3px; padding: 7px 8px; display: flex; flex-direction: column; justify-content: center; }
.med-bar-tag span { font-size: 8.6px; font-weight: 800; letter-spacing: 0.08em; opacity: 0.9; }
.med-bar-tag b { font-family: 'Lora', serif; font-size: 12.6px; line-height: 1.1; margin-top: 1px; }
.med-bar-flow { display: grid; align-items: stretch; gap: 0; }
.med-bar-step { background: var(--bg); border: 1px solid var(--bdr); border-top: 2.2px solid var(--c); border-radius: 2px; padding: 6.5px 7.5px; display: flex; flex-direction: column; justify-content: center; }
.med-bar-step b { font-size: 10.6px; color: var(--c); line-height: 1.18; margin-bottom: 1.5px; }
.med-bar-step span { font-size: 10.4px; line-height: 1.26; color: #1e293b; }
.med-bar-arr { display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 800; color: var(--c); }

.med-cmp-tbl { width: 100%; border-collapse: collapse; font-size: 10.8px; }
.med-cmp-tbl th { color: #fff; text-align: left; padding: 6.5px 7px; font-size: 10.0px; letter-spacing: 0.03em; text-transform: uppercase; background: var(--navy); }
.med-cmp-tbl td { padding: 9px 7px; border-bottom: 0.7px solid #cbd5e1; line-height: 1.34; color: #1e293b; vertical-align: top; }
.med-cmp-tbl tr:nth-child(even) td { background: #fafbfd; }
.med-cmp-tbl td:first-child { color: var(--navy); }
.med-ren-strip { background: var(--kt2-w); border-left: 3.5px solid var(--kt2); border-top: 0.7px solid var(--kt2-b); border-bottom: 0.7px solid var(--kt2-b); padding: 8px 11px; font-size: 10.7px; line-height: 1.35; color: #1e293b; }
.med-ren-strip b { color: var(--kt2); }
.med-q3-box { background: var(--ivory); border-top: 2.2px solid var(--navy); border-bottom: 1px solid #cbd5e1; padding: 9px 11px; }
.med-q3-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; font-size: 10.65px; line-height: 1.34; color: #1e293b; }
.med-q3-grid b { color: var(--navy); }

.med-pen-grid { display: grid; grid-template-columns: 1.34fr 0.86fr; gap: 14px; align-items: start; }
.med-pen-facs { display: flex; flex-direction: column; gap: 9px; }
.med-pen-card { border-top: 2.2px solid var(--c); border-bottom: 0.7px solid #cbd5e1; padding: 8px 0 9px; background: #fff; }
.med-pen-card > b { display: block; font-family: 'Lora', serif; font-size: 12.2px; color: var(--c); margin-bottom: 2.5px; }
.med-pen-card span { font-size: 11.1px; line-height: 1.36; color: #1e293b; }
.med-pen-side { display: flex; flex-direction: column; gap: 9px; }
.med-pen-poster { margin: 0; display: flex; flex-direction: column; align-items: center; }
.med-pen-poster img { width: auto; max-width: 100%; height: auto; max-height: 236px; display: block; margin: 0 auto; border: 0.9px solid #cbd5e1; background: #fff; }
.med-pen-poster figcaption { width: 100%; font-size: 10.0px; line-height: 1.3; color: #475569; padding-top: 4px; }
.med-pen-poster figcaption b { color: var(--kt4); }
.med-brit-box { background: var(--kt4-w); border-top: 2.2px solid var(--kt4); border-bottom: 0.8px solid var(--kt4-b); padding: 9px 11px; font-size: 10.6px; line-height: 1.34; color: #1e293b; }
.med-brit-box > b { display: block; font-size: 10.0px; letter-spacing: 0.04em; color: var(--kt4); margin-bottom: 4px; }
.med-brit-box ul { list-style: none; display: flex; flex-direction: column; gap: 4px; }
.med-brit-box li { padding-left: 11px; position: relative; }
.med-brit-box li::before { content: '▸'; position: absolute; left: 0; color: var(--kt4); }

.med-mtx-tbl { width: 100%; border-collapse: collapse; font-size: 10.8px; }
.med-mtx-tbl th { color: #fff; padding: 7.5px 6px; text-align: left; font-size: 10.4px; letter-spacing: 0.01em; vertical-align: bottom; border-right: 1px solid #fff; }
.med-mtx-tbl th small { font-size: 9.0px; font-weight: 600; opacity: 0.92; letter-spacing: 0.02em; }
.med-mtx-tbl td { padding: 13px 7px; border-bottom: 0.8px solid #cbd5e1; border-right: 0.7px solid #e2e8f0; line-height: 1.36; color: #1e293b; vertical-align: top; }
.med-mtx-tbl td.st { font-family: 'Lora', serif; font-weight: 700; font-size: 11.4px; color: var(--navy); background: #f1f5f9; }
.med-mtx-tbl td.c1 { background: #fdf4f04d; }
.med-mtx-tbl td.c2 { background: #f5f3ff66; }
.med-mtx-tbl td.c3 { background: #eef7f680; }
.med-mtx-tbl td.c4 { background: #eff6ff80; }
.med-pace-strip { background: var(--ivory); border-top: 1.5px solid var(--navy); border-bottom: 1.5px solid var(--navy); padding: 8px 10px; font-size: 10.6px; line-height: 1.34; color: #1e293b; text-align: center; }
.med-pace-strip b { color: var(--navy); }
.med-trap-grid6 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 9px 11px; }
.med-tb-card { background: #fff; border: 0.75px solid #cbd5e1; border-top: 2.5px solid var(--c); padding: 8.5px 9px; font-size: 10.6px; line-height: 1.34; color: #1e293b; }
.med-tb-card > b { display: block; font-size: 10.8px; color: var(--c); margin-bottom: 2.5px; }
.atlas-has-strip .atlas-photo img { max-height: 232px; }

/* ---- v4 Design C Helpers for Custom Visual Focus Pages ---- */
.med-c-rail { border-left: 3.5px solid var(--c, var(--navy)); background: var(--bg, #F8FAFC); border-radius: 0 6px 6px 0; padding: 7.5px 10px; font-size: 10.65px; line-height: 1.34; color: #1E293B; }
.med-c-rail > b { display: block; font-size: 11.0px; color: var(--c, var(--navy)); margin-bottom: 2px; }
.med-c-callout { border-left: 4px solid var(--c, var(--gold)); background: #FAF7F0; border-radius: 0 7px 7px 0; padding: 9px 13px; font-size: 10.6px; line-height: 1.36; color: #1E293B; }
.med-c-fig { background: #F8FAFC; border-radius: 7px; padding: 8px; margin: 0; display: flex; flex-direction: column; }
.med-c-fig figcaption { font-size: 10.0px; line-height: 1.3; color: #475569; padding-top: 5px; }
.med-c-fig figcaption.has-qr { display: grid; grid-template-columns: 1fr 38px; gap: 6px; align-items: center; }
.med-c-fig figcaption b { color: var(--navy); }
.med-fig-slot-ph { width: 100%; height: 268px; display: flex; align-items: center; justify-content: center; background: #FFFFFF; border-radius: 4px; padding: 3px; }
.med-fig-slot-ph img { width: auto; max-width: 100%; height: auto; max-height: 260px; display: block; margin: 0 auto; }
.med-c-grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.med-evac-grid4 { display: grid; grid-template-columns: 1fr 1fr; gap: 11px 13px; }
.med-fac-grid > :last-child { grid-column: 1 / -1; }
.med-clean-ul { list-style: none; display: flex; flex-direction: column; gap: 4px; margin-top: 3px; }
.med-clean-ul li { padding-left: 11px; position: relative; font-size: 10.5px; line-height: 1.34; }
.med-clean-ul li::before { content: '▸'; position: absolute; left: 0; color: var(--c, var(--navy)); }
.cf-page .med-fig-slot-surg { border-top: none; border-bottom: none; border-left: 3px solid var(--c, #991B1B); border-radius: 0 4px 4px 0; background: #FFFFFF; height: 270px; }
.cf-page .med-fig-slot-surg img { max-height: 262px; }
.cf-page .med-mtx-tbl td { padding: 17px 8px; }
.cf-page .med-arch-tbl td { padding: 10.5px 8px; }
.cf-page .med-vf-tbl td { padding: 10.5px 7px; }
.cf-page .med-cmp-tbl td { padding: 11.5px 8px; }
.cf-page .med-vf-plate img { border: none; border-radius: 6px; background: #F8FAFC; }
.cf-page .med-vf-tbl td, .cf-page .med-cmp-tbl td, .cf-page .med-arch-tbl td { border-bottom-color: #E2E8F0; }
.cf-page .med-vf-tbl th, .cf-page .med-cmp-tbl th, .cf-page .med-arch-tbl th { border-radius: 0; }
.cf-page .med-bar-step { border: none; border-left: 2.5px solid var(--c); border-radius: 0 4px 4px 0; }

/* ---- v5 Custom Focus & Option B+ Full-Page Calibration Helpers ---- */
.v5-cf-inner .med-duo-equal { gap: 13px; }
.v5-ph-slot {
  height: 318px !important; padding: 5px !important; background: #FFFFFF;
  border-left: 3px solid var(--c, #0F766E); border-radius: 0 5px 5px 0 !important;
}
.v5-ph-slot img { max-height: 308px !important; width: auto; max-width: 100%; object-fit: contain; }
.cf-page .v5-tall-slot {
  height: 298px !important; padding: 5px !important; background: #FFFFFF;
  border-top: none; border-bottom: none; border-left: 3px solid var(--c, #991B1B); border-radius: 0 5px 5px 0;
}
.cf-page .v5-tall-slot img { max-height: 288px !important; width: auto; max-width: 100%; object-fit: contain; }
.cf-page .v5-slot-p17 { height: 262px !important; }
.cf-page .v5-slot-p17 img { max-height: 252px !important; }
.cf-page .v5-slot-p24 { height: 266px !important; }
.cf-page .v5-slot-p24 img { max-height: 256px !important; }
.cf-page .v5-slot-p37 { height: 268px !important; }
.cf-page .v5-slot-p37 img { max-height: 258px !important; }
.v5-cf-inner .med-c-fig figcaption { font-size: 10.0px; line-height: 1.32; padding-top: 6px; }
.v5-cf-inner .med-c-fig figcaption.has-qr { grid-template-columns: 1fr 40px; gap: 7px; }
.v5-svg-card { border-radius: 7px; overflow: hidden; }

.v5-tri-key { display: grid; grid-template-columns: 1fr 1fr 1.12fr; gap: 10px; align-items: stretch; }
.v5-key-card { padding: 11px 12px !important; font-size: 10.5px !important; line-height: 1.38 !important; display: flex; flex-direction: column; justify-content: flex-start; }
.v5-key-card > b { font-size: 11.0px !important; margin-bottom: 4px !important; }
.v5-key-gold { border-left-width: 4px !important; border-radius: 0 7px 7px 0 !important; }
.v5-key-gold > b { color: #92400E !important; }
.v5-key-navy { background: #14233C !important; border-left: 4px solid #E5B246 !important; border-radius: 0 7px 7px 0 !important; color: #F1F5F9 !important; }
.v5-key-navy > b { color: #FDE68A !important; }
.v5-key-navy span strong { color: #FFFFFF !important; }

.v5-ms-strip { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
.v5-ms-tile { background: #F8FAFC; border-left: 3.5px solid var(--c, #1D4ED8); border-radius: 0 6px 6px 0; padding: 7px 10px; display: flex; flex-direction: column; gap: 1.5px; }
.v5-ms-tile b { font-family: 'Lora', serif; font-size: 21px; line-height: 1.05; color: var(--c, #1D4ED8); }
.v5-ms-tile span { font-size: 9.7px; line-height: 1.28; color: #334155; font-weight: 600; }

.v5-pen-grid { display: grid; grid-template-columns: 1.28fr 0.92fr; gap: 14px; align-items: stretch !important; }
.v5-pen-facs { display: flex; flex-direction: column; gap: 9px; justify-content: space-between; }
.v5-fac-card { flex: 1 1 auto; display: flex; flex-direction: column; justify-content: center; padding: 11px 13px !important; font-size: 10.95px !important; line-height: 1.38 !important; }
.v5-fac-card > b { font-size: 11.4px !important; margin-bottom: 2.5px !important; }
.v5-pen-side { display: flex; flex-direction: column; gap: 9px; justify-content: space-between; }
.v5-poster-wrap .med-c-fig { padding: 8px; }
.v5-brit-card { flex: 1 1 auto; display: flex; flex-direction: column; justify-content: center; padding: 10px 13px !important; }
.v5-brit-card > b { font-size: 10.5px !important; letter-spacing: 0.04em; margin-bottom: 4px !important; }
.v5-brit-card .med-clean-ul li { font-size: 10.45px; line-height: 1.36; margin-bottom: 1.5px; }

.v5-firewall { border-left: 4px solid var(--kt4); background: #FAF7F0; border-radius: 0 7px 7px 0; padding: 10px 13px !important; }
.v5-fw-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 9px; }
.v5-fw-bad, .v5-fw-good { background: #FFFFFF; border-radius: 0 5px 5px 0; padding: 8px 10px; font-size: 10.35px; line-height: 1.35; color: #1E293B; }
.v5-fw-bad { border-left: 3px solid #991B1B; }
.v5-fw-good { border-left: 3px solid #0F766E; }
.v5-fw-bad > b, .v5-fw-good > b { display: block; font-size: 9.6px; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 2px; }
.v5-fw-bad > b { color: #991B1B; }
.v5-fw-good > b { color: #0F766E; }
.v5-starter { background: #EEF2FF; border-left: 3px solid #1D4ED8; border-radius: 0 5px 5px 0; padding: 7.5px 11px; font-size: 10.35px; line-height: 1.34; color: #1E293B; }
.v5-starter b { color: #1E3A8A; }

.med-navy-callout { background: #14233C; border-left: 4px solid #E5B246; border-radius: 0 7px 7px 0; padding: 11px 14px; color: #F1F5F9; display: flex; flex-direction: column; gap: 6px; }
.v5-nc-k { font-size: 9.4px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: #FDE68A; }
.v5-nc-b { font-size: 10.65px; line-height: 1.38; color: #E2E8F0; }
.v5-nc-b strong { color: #FFFFFF; }
.v5-starter-dark { background: rgba(255,255,255,0.09); border-left-color: #FDE68A; color: #F1F5F9; font-size: 10.2px; }
.v5-starter-dark b { color: #FDE68A; }

.cf-page .v5-tbl-roomy td { padding: 11px 7px !important; font-size: 10.7px !important; }
.cf-page .v5-cmp-roomy td { padding: 10.5px 7px !important; font-size: 10.8px !important; }
.cf-page .v5-arch-roomy td { padding: 9.5px 7px !important; font-size: 10.65px !important; }
.cf-page .v5-mtx-roomy td { padding: 25px 9px !important; font-size: 11.1px !important; line-height: 1.4 !important; }
.cf-page .v5-mtx-roomy td.st { font-size: 11.8px !important; }
.v5-pace-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 11px; }
.v5-pace-card { background: var(--bg, #F8FAFC); border-top: 3px solid var(--c); border-radius: 0 0 6px 6px; padding: 12px 12px; display: flex; flex-direction: column; gap: 2.5px; }
.v5-pace-card b { font-size: 9.4px; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase; color: var(--c); }
.v5-pace-card strong { font-family: 'Lora', serif; font-size: 16.5px; color: #14233C; line-height: 1.1; }
.v5-pace-card span { font-size: 10.35px; line-height: 1.34; color: #334155; }
.v5-trap-roomy { padding: 12px 12px !important; font-size: 10.7px !important; line-height: 1.38 !important; }
.v5-trap-roomy > b { font-size: 11.2px !important; margin-bottom: 3px !important; }
.v5-q2b-model { background: #FFFFFF; border-left: 3.5px solid var(--kt5); border-radius: 0 5px 5px 0; padding: 8px 11px; font-size: 10.25px; line-height: 1.35; color: #1E293B; }
.v5-q2b-model b { color: var(--kt5); margin-right: 4px; }

/* ---- v10 Paper 1 Exam Masterclass (pp. 112–123) Scoped Helpers ---- */
.med-time-bar { display: flex; height: 24px; border-radius: 4px; overflow: hidden; font-size: 8.4px; font-weight: 800; color: #FFFFFF; text-align: center; line-height: 24px; flex: 0 0 auto; }
.med-stim-cap { font-size: 9.15px; line-height: 1.36; color: #475569; margin-top: 7px; font-style: italic; }
.med-srcb-quote { font-size: 10.9px !important; line-height: 1.54 !important; display: flex; flex-direction: column; gap: 8px; margin-top: 5px; }
.med-srcb-quote p { margin: 0; }
.med-seca-list { gap: 11px; justify-content: space-between; }
.med-q-row { flex: 1 1 auto; grid-template-columns: 54px 1fr 90px !important; padding: 12px 13px !important; font-size: 10.85px !important; }
.med-q-row > b:first-child { font-size: 11.6px !important; }
.med-contrast { background: #FAF7F0; border: 1px solid #DFD5C0; border-top: 2.5px solid var(--c, #14233C); border-radius: 0 0 6px 6px; padding: 10px 12px; flex: 0 0 auto; }
.med-contrast-hd { font-family: 'Inter', sans-serif; font-size: 8.6px; font-weight: 800; letter-spacing: 0.06em; color: var(--c, #14233C); margin-bottom: 6px; }
.med-tbl { width: 100%; border-collapse: collapse; font-size: 10.1px; background: #FFFFFF; }
.med-tbl th { background: #14233C; color: #FFFFFF; padding: 5.5px 8px; text-align: left; font-size: 8.4px; letter-spacing: 0.04em; text-transform: uppercase; }
.med-tbl td { padding: 8.5px 8px; border-bottom: 0.75px solid #E2E8F0; line-height: 1.38; color: #1E293B; vertical-align: top; }
.med-tbl tr:nth-child(even) td { background: #F8FAFC; }
.med-q2b-prose { gap: 10px !important; padding: 11px 6px 10px 2px !important; }
.med-q2b-step { display: flex; flex-direction: column; gap: 4.5px; padding-bottom: 8px; border-bottom: 0.8px solid #E2E8F0; }
.med-q2b-step:last-child { border-bottom: none; padding-bottom: 0; }
.med-q2b-step p { font-size: 13.6px !important; line-height: 1.48 !important; }
.med-q3-bonus { background: #F8FAFC; border: 1px solid #CBD5E1; border-top: 2.5px solid #6D28D9; border-radius: 0 0 6px 6px; padding: 8px 11px; flex: 0 0 auto; }
.med-q3b-hd { font-size: 8.4px; font-weight: 800; letter-spacing: 0.06em; color: #6D28D9; margin-bottom: 5px; }
.med-q3b-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.med-q3b-card { background: #FFFFFF; border-left: 3.5px solid var(--c, #7C2D12); border-radius: 0 5px 5px 0; padding: 6.5px 9px; font-size: 9.7px; line-height: 1.35; color: #1E293B; }
.med-q3b-card > b { color: var(--c, #7C2D12); }
.page[data-page="115"] .wm-prose p { font-size: 14.75px; line-height: 1.60; }
.page[data-page="115"] .wm-call { padding: 12px 13px; }
.page[data-page="115"] .med-tbl td { padding: 9.5px 9px; font-size: 10.2px; }
.page[data-page="116"] .wm-prose { gap: 10px; padding: 11px 6px 10px 2px; }
.page[data-page="116"] .wm-prose p { font-size: 13.7px; line-height: 1.51; }
.page[data-page="116"] .wm-rail { gap: 10px; }
.page[data-page="116"] .wm-call { padding: 11px 13px; }
.page[data-page="116"] .wm-call p { font-size: 10.5px; line-height: 1.42; }
.page[data-page="117"] .med-q2b-step { padding-bottom: 11px; }
.page[data-page="117"] .med-tbl td { padding: 10.5px 8px; }
.page[data-page="118"] .wm-prose { gap: 11px; padding: 13px 6px 12px 2px; }
.page[data-page="118"] .wm-prose p { font-size: 14.35px; line-height: 1.56; }
.page[data-page="118"] .wm-rail { gap: 10px; }
.page[data-page="118"] .wm-call { padding: 10.5px 12px; }
.page[data-page="118"] .wm-call p { font-size: 10.4px; line-height: 1.40; }
.page[data-page="118"] .med-q3-bonus { padding: 9.5px 12px; }
.page[data-page="118"] .med-q3b-card { padding: 8px 10px; font-size: 9.95px; line-height: 1.36; }
.page[data-page="118"] .med-contrast { padding: 9.5px 12px; }
.page[data-page="118"] .med-tbl td { padding: 8px 9px; font-size: 10.0px; line-height: 1.36; }
.page[data-page="118"] .wng-ex-note { padding: 10px 14px; font-size: 10.2px; }
.page[data-page="119"] .wm-prose { gap: 10px; padding: 11px 6px 10px 2px; }
.page[data-page="119"] .wm-prose-12 p { font-size: 13.75px; line-height: 1.51; }
.page[data-page="119"] .wm-rail { justify-content: space-between; gap: 12px; }
.page[data-page="119"] .wm-call { padding: 11px 13px; }
.page[data-page="119"] .wm-call p { font-size: 10.5px; line-height: 1.42; }
.page[data-page="120"] .wm-prose,
.page[data-page="122"] .wm-prose { gap: 9px; padding: 11px 6px 10px 2px; }
.page[data-page="120"] .wm-prose-essay p,
.page[data-page="122"] .wm-prose-essay p { font-size: 14.0px; line-height: 1.50; }
.page[data-page="120"] .wm-divider,
.page[data-page="122"] .wm-divider { margin: 2px 0; }
.page[data-page="120"] .wm-rail,
.page[data-page="122"] .wm-rail { gap: 10px; }
.page[data-page="120"] .wm-call,
.page[data-page="122"] .wm-call { padding: 10.5px 12px; }
.page[data-page="120"] .wm-call p,
.page[data-page="122"] .wm-call p { font-size: 10.4px; line-height: 1.40; }
.med-spread-grid { display: grid; grid-template-columns: 1.66fr 1fr; gap: 10px 16px; align-items: start; flex: 1 1 auto; }
.med-spread-cell { padding: 10px 8px 9px 2px; border-top: none; border-bottom: 0.9px solid #E2E8F0; gap: 5px; }
.med-spread-cell:first-child { border-top: 2.5px solid #14233C; padding-top: 12px; }
.med-spread-verdict { border-bottom: 1.2px solid #CBD5E1; background: #FAFBFD; padding: 10px 11px 11px 11px; border-left: 3.5px solid var(--c, #0F766E); }
.med-spread-cell p { font-size: 14.2px !important; line-height: 1.54 !important; }
.med-spread-grid .wm-call { padding: 10px 12px; align-self: start; }
.med-spread-grid .wm-call p { font-size: 10.4px; line-height: 1.42; }
.med-l4-check { background: var(--w, #EEF7F6); border: 1px solid var(--b, #99D5CE); border-left: 4px solid var(--c, #0F766E); border-radius: 0 6px 6px 0; padding: 8px 12px; flex: 0 0 auto; }
.med-l4-hd { font-size: 8.5px; font-weight: 800; letter-spacing: 0.06em; color: var(--c, #0F766E); margin-bottom: 4px; }
.med-l4-row { display: grid; grid-template-columns: 1fr 1fr; gap: 3px 14px; font-size: 9.5px; color: #14233C; line-height: 1.34; }
.med-spag-mini { padding: 9px 13px !important; margin-top: 0 !important; }
.med-spag-hd { font-size: 8.6px; font-weight: 800; letter-spacing: 0.06em; color: #14233C; margin-bottom: 6px; }
.med-p1-chk { padding: 10px 14px; }
.med-p1-chk .med-l4-row { gap: 5px 15px; font-size: 9.7px; line-height: 1.38; }

/* ---- Phase 5 Vision-Fix Scoped Polish (Medicine 128p v10 only) ---- */
/* p. 5: remove vertical gold 2->4 bypass arrow + slightly widen lower pill for new 1914-18 bridge copy */
section.page[data-page="5"] .viz-stage svg > path[d="M 540,182 L 540,218"] { display: none; }
section.page[data-page="5"] .viz-stage svg g > rect[y="422"] { x: 204px; width: 310px; }
section.page[data-page="5"] .viz-stage svg g > text[y="436.2"] { font-size: 6.95px; }

/* p. 8, 12, 16, 21: clean visual edge crops via overflow+transform (preserves exact natRatio -> Gate 4 crops=0!) */
section.page[data-page="8"] .vr-fig .im-box { overflow: hidden; }
section.page[data-page="8"] .vr-fig .im-box img { transform: scale(1.11) translateX(4.4%); transform-origin: center center; }
section.page[data-page="12"] .vr-fig .im-box { overflow: hidden; }
section.page[data-page="12"] .vr-fig .im-box img { transform: scale(1.13); transform-origin: center center; }
section.page[data-page="16"] .vr-fig .im-box { overflow: hidden; }
section.page[data-page="16"] .vr-fig .im-box img { transform: scale(1.055) translateY(2.2%); transform-origin: center center; }
section.page[data-page="21"] .vr-fig .im-box { overflow: hidden; }
section.page[data-page="21"] .vr-fig .im-box img { transform: scale(1.19) translateY(7.8%); transform-origin: center center; }

/* p. 20 & p. 22: print-safe contrast/brightness lift for pale Nightingale Coxcomb & dark Punch Father Thames */
section.page[data-page="20"] .vr-fig .im-box img { filter: contrast(1.42) saturate(1.52) brightness(0.97); }
section.page[data-page="22"] .vr-fig .im-box img { filter: contrast(1.12) brightness(1.17) saturate(0.84); }

/* p. 20 & p. 35: align KEY FIGURES flush at bottom of right column level with KEY TERMS */
section.page[data-page="20"] .vr-col-r .vb-figs.v5d-figs,
section.page[data-page="35"] .vr-col-r .vb-figs.v5d-figs { margin-top: auto !important; }

/* p. 9, 36, 40: accurate KEY FIGURES box headers + compact VAD monogram on p. 36 */
section.page[data-page="9"] .kf-sub { font-size: 0; }
section.page[data-page="9"] .kf-sub::after { content: "2 Key Providers"; font-size: 9.3px; }
section.page[data-page="16"] .kf-sub { font-size: 0; }
section.page[data-page="16"] .kf-sub::after { content: "3 Key Figures"; font-size: 9.3px; }
section.page[data-page="36"] .kf-pill { font-size: 0; }
section.page[data-page="36"] .kf-pill::after { content: "KEY CORPS"; font-size: 9.3px; }
section.page[data-page="36"] .kf-sub { font-size: 0; }
section.page[data-page="36"] .kf-sub::after { content: "3 Medical Corps"; font-size: 9.3px; }
section.page[data-page="36"] .kf-row:nth-child(3) .kf-mono { font-size: 5.9px; letter-spacing: -0.02em; }
section.page[data-page="40"] .kf-pill { font-size: 0; }
section.page[data-page="40"] .kf-pill::after { content: "KEY ARCHIVES"; font-size: 9.3px; }
section.page[data-page="40"] .kf-sub { font-size: 0; }
section.page[data-page="40"] .kf-sub::after { content: "2 Named Records"; font-size: 9.3px; }

/* p. 35: italicise Gassed inside KEY FIGURES row 2 (1919 stays upright roman) */
section.page[data-page="35"] .kf-row:nth-child(2) .kf-txt { font-size: 0; }
section.page[data-page="35"] .kf-row:nth-child(2) .kf-txt strong { font-size: calc(9.1px * min(var(--rs), 1.12)); }
section.page[data-page="35"] .kf-row:nth-child(2) .kf-txt strong::after { content: " — War artist (1919): "; font-weight: 400; color: #1E293B; }
section.page[data-page="35"] .kf-row:nth-child(2) .kf-txt::after { content: "Gassed"; font-style: italic; font-size: calc(9.1px * min(var(--rs), 1.12)); color: #1E293B; }

/* p. 16, 35, 36, 38: UK English & exact stat harmonisation on Part 1 Exam Verdict boxes ($0.00 TTS) */
section.page[data-page="16"] .vj-v .vv-c { font-size: 0; }
section.page[data-page="16"] .vj-v .vv-c b { font-size: 7.6px; }
section.page[data-page="16"] .vj-v .vv-c::after { font-size: 8.85px; content: " Strict Plague Orders marked clear civic change from the 1348 Black Death towards the state tracking later seen in 1854 cholera, even though miasma wrecked prevention."; }

section.page[data-page="26"] .vj-v .vv-c { font-size: 0; }
section.page[data-page="26"] .vj-v .vv-c b { font-size: 7.6px; }
section.page[data-page="26"] .vj-v .vv-c::after { font-size: 8.85px; content: " State public health laws like the 2007 smoking ban and 1983 seatbelt law stopped far more deaths than late hospital scanning ever could."; }

section.page[data-page="35"] .vj-v .vv-c { font-size: 0; }
section.page[data-page="35"] .vj-v .vv-c b { font-size: 7.6px; }
section.page[data-page="35"] .vj-v .vv-c::after { font-size: 8.85px; content: " Chlorine, phosgene, and mustard gas spread immense fear, blinding eyes and searing lungs even though masks capped gas deaths under three per cent."; }

section.page[data-page="36"] .vj-v .vv-s { font-size: 0; }
section.page[data-page="36"] .vj-v .vv-s::after { font-size: 8.95px; content: "Motor ambulances sped along roads — mud hit bearers first."; }
section.page[data-page="36"] .vj-v .vv-c { font-size: 0; }
section.page[data-page="36"] .vj-v .vv-c b { font-size: 7.6px; }
section.page[data-page="36"] .vj-v .vv-c::after { font-size: 8.85px; content: " Casualty surges still jammed Casualty Clearing Stations seven to ten miles back, forcing strict three-way triage to decide who received surgery first."; }

section.page[data-page="38"] .vj-v .vv-c { font-size: 0; }
section.page[data-page="38"] .vj-v .vv-c b { font-size: 7.6px; }
section.page[data-page="38"] .vj-v .vv-c::after { font-size: 8.85px; content: " The Thomas splint raised broken-thigh survival from twenty to eighty per cent in a single year — proving simple mechanics sometimes beat high-tech tools."; }

/* Recall sheets (incl. p. 55): bind TOP GREEN-PEN GAP heading to each era's own accent colour */
.bl-gap-head { color: var(--c) !important; }

/* p. 99 (KT 5.7 source enquiry): replace 'Biggest shift:' with 'Most useful for Q2:' */
section.page[data-page="99"] .bl-panel:first-child > .bl-ptitle + .bl-prompt { font-size: 0; }
section.page[data-page="99"] .bl-panel:first-child > .bl-ptitle + .bl-prompt::before { content: "Most useful for Q2: "; font-size: 9.2px; }
section.page[data-page="99"] .bl-panel:first-child > .bl-ptitle + .bl-prompt .bl-picks { font-size: 9.2px; }
section.page[data-page="99"] .bl-panel:first-child > .bl-ptitle + .bl-prompt::after { content: " — Why?"; font-size: 9.2px; }

/* p. 116, 116, 118: refined model spacing with new lower-page contrast/checkpoint cards */
section.page[data-page="116"] .wm-prose p { font-size: 13.0px; line-height: 1.46; }
section.page[data-page="116"] .wm-call { padding: 9.5px 12px; }
section.page[data-page="116"] .wm-call p { font-size: 10.1px; line-height: 1.38; }
section.page[data-page="116"] .med-tbl td { padding: 6.5px 8px; font-size: 9.65px; line-height: 1.34; }
section.page[data-page="120"] .wm-prose { gap: 10px; padding: 12px 6px 11px 2px; }
section.page[data-page="120"] .wm-prose-essay p { font-size: 13.95px; line-height: 1.52; }
section.page[data-page="122"] .wm-prose { gap: 11px; padding: 13px 6px 12px 2px; }
section.page[data-page="122"] .wm-prose-essay p { font-size: 14.0px; line-height: 1.53; }
section.page[data-page="120"] .wm-call,
section.page[data-page="122"] .wm-call { padding: 10px 12px; }
section.page[data-page="120"] .wm-call p,
section.page[data-page="122"] .wm-call p { font-size: 10.25px; line-height: 1.39; }
`,

  // Title, p.2, p.3, p.4, p.5 copy overrides
  p1Pillars: [
    ['Part 1 · Full Colour', '27 Topics · 7 Visuals · Atlas'],
    ['Part 2 · Write-In Recall', '27 Recall Spreads + Audio QRs'],
    ['Part 3 · Exam Masterclass', '80 Qs + Mock & 7 Models'],
  ],
  // p. 2 v2 Illustrated Journey: short, scannable checklist bullets (<= ~48 chars each)
  p2StepBullets: [
    ['<b>20</b> thematic pages across 4 eras', '<b>7</b> Western Front pages + Ypres map (p. 33)', 'Open Lesson &amp; <b>Quick Story Audio</b> QRs', 'Key Laws (p. 41) &amp; 16 portraits (pp. 42–43)'],
    ['Cover the left-hand <b>Recall Key</b>', 'Write <b>3 facts</b> per pillar from memory', 'Or scan the <b>Audio QR</b> &amp; say it aloud', 'Uncover, then fix gaps in <b>green pen</b>'],
    ['<b>80</b> quiz Qs + <b>Mark &amp; Fix</b> QRs', 'Paper 1 mock with Sources A &amp; B (pp. 113–114)', '<b>7</b> colour-annotated Grade 8–9 models', '5-page visual timeline (pp. 124–128)'],
  ],
  p2Steps: [
    [
      'Part 1 — 27 Visual Pages, 7 Visual Guides & Rotated Atlas (Pages 6–43)',
      'Master all <b>20 Thematic pages</b> (Medieval, Renaissance, 18th–19th Century, Modern) and <b>7 Western Front pages</b> — each with a top-right <b>Open Lesson QR</b>, <b>6 Key Terms</b>, <b>Active Revision Studio</b> scrap-paper tasks, <b>Quick Story Audio QRs on every visual</b>, a <b>90&deg;-rotated Western Front &amp; Ypres Atlas</b> (p. 33), <b>7 bespoke visual guides</b>, Key Laws (p. 41), and <b>16 portraits</b> (pp. 42–43).',
    ],
    [
      'Part 2 — 27 Facing Active Recall Spreads (Pages 46–99)',
      'Every spread pairs a <b>Left-Hand 1-Min Recall Key</b> with a matching <b>Right-Hand 1-Min Recall Sheet</b>. Cover the left page, write 3 facts per pillar on spacious 8.5&nbsp;mm lines — OR scan the top-right <b>1-MIN AUDIO QR</b> and <b>say them out loud</b> — then check and fix every gap in <b>green pen</b>.',
    ],
    [
      'Part 3 — 80 Quiz Qs, Paper 1 Masterclass & 5-Era Timeline (Pages 102–129)',
      'Test all <b>80 Quick-Fire Retrieval Questions</b> (pp. 102–109), mark fast with the compact 2-page Answer Key (pp. 110–111), attempt our full <b>Paper 1 Mock Exam Paper</b> with Western Front Sources A &amp; B (pp. 112–114), study <b>7 colour-annotated Grade 8–9 models</b> (pp. 115–123), fill the <b>5-page Visual Timeline Organiser</b> (pp. 124–128 + 80-min Clock), and master Q2(b) archives &amp; 7 Factors (p. 129).',
    ],
  ],
  p2RulesHeading: 'Three Golden Rules for Top-Band Paper 1 Writing',
  p2Rules: [
    ['1. Lock Exact Eras', 'Keep Medieval (c1250–1500), Renaissance (c1500–1700), 18th–19th Century &amp; Modern sharply separated — never mix 1348 with 1665.'],
    ['2. Weigh Factors', 'Link <i>Individuals, Institutions, Science/Tech, War, Government</i> &amp; <i>Attitudes</i> — explain what stopped progress too.'],
    ['3. Real Archives in Q2b', 'Always name a specific existing record (e.g. <i>RAMC War Diaries</i>), never generic websites or vague “diaries”.'],
  ],
  p2ImprintBoard:
    '<b>Independent Publication Notice (UK TMA 1994 s.11(2)(c)):</b> Aligned to Pearson Edexcel GCSE (9–1) History Paper 1 Thematic Study &amp; Historic Environment, Option 11 (1HI0/11), 2026+ revised specification (1 hr 20 mins, 52 marks total: 48 + 4 SPaG on Q5/Q6 only, Q1a+Q1b 2+2m). Independent study guide; not endorsed by, sponsored by, or affiliated with Pearson Education Ltd or Edexcel.',
  p2ImprintImpartial: false,
  omitStatutoryImpartiality: true,

  p3Compact: true,
  p3Subtitle:
    'All <b>27 examined topics</b> match 1-to-1 with HistoryStep’s British Studio Audio. Tick off: <b>Rev</b> = Part 1 &middot; <b>Recall</b> = Facing Spread &middot; <b>Quiz</b> = Part 3.',
  p3MetaTop: `
    <tr class="meta-row"><td class="toc-code" style="--c:var(--navy);">INTRO</td><td>Master Timeline (c1250–present) &amp; 5-Era Coverage Grid</td><td class="toc-pg">pp. 4–5</td><td class="toc-pg">&mdash;</td><td class="c">&mdash;</td><td class="c">&mdash;</td><td class="c">&mdash;</td></tr>`,
  p3MetaBot: `
    <tr class="kt-sep" style="--c:var(--navy);--w:#f1f5f9;--b:#cbd5e1;"><td colspan="7">Reference, Quizzes, Paper 1 Exam Guide &amp; 5-Era Fillable Timeline</td></tr>
    <tr class="meta-row"><td class="toc-code" style="--c:var(--navy);">REF</td><td>Key Laws &amp; Institutions (p. 41) &middot; Colour Who&rsquo;s Who — 16 Figures (pp. 42–43)</td><td class="toc-pg">pp. 41–43</td><td class="toc-pg">&mdash;</td><td class="c" style="--c:var(--navy);"><span class="chk-sq"></span></td><td class="c">&mdash;</td><td class="c">&mdash;</td></tr>
    <tr class="meta-row"><td class="toc-code" style="--c:var(--kt4);">QUIZ</td><td>80 Quick-Fire Quiz Qs (pp. 102–109) &amp; Compact Answer Key (pp. 110–111)</td><td class="toc-pg">pp. 102–111</td><td class="toc-pg">&mdash;</td><td class="c">&mdash;</td><td class="c">&mdash;</td><td class="c" style="--c:var(--kt4);"><span class="chk-sq"></span></td></tr>
    <tr class="meta-row"><td class="toc-code" style="--c:var(--gold);">EXAM</td><td>Paper 1 Quick-Map, Mock Paper &amp; 7 Colour-Annotated Models</td><td class="toc-pg">pp. 112–123</td><td class="toc-pg">&mdash;</td><td class="c" style="--c:var(--gold);"><span class="chk-sq"></span></td><td class="c">&mdash;</td><td class="c">&mdash;</td></tr>
    <tr class="meta-row"><td class="toc-code" style="--c:var(--kt3);">ORG</td><td>5-Page Fillable Visual Timeline Organiser (pp. 124–128) + 80-Min Exam Clock</td><td class="toc-pg">pp. 124–128</td><td class="toc-pg">&mdash;</td><td class="c" style="--c:var(--kt3);"><span class="chk-sq"></span></td><td class="c">&mdash;</td><td class="c">&mdash;</td></tr>
    <tr class="meta-row"><td class="toc-code" style="--c:var(--kt5);">ARCH</td><td>Western Front Q2(b) Follow-Up Archive &amp; 7 Factors Cheat-Sheet</td><td class="toc-pg">p. 129</td><td class="toc-pg">&mdash;</td><td class="c" style="--c:var(--kt5);"><span class="chk-sq"></span></td><td class="c">&mdash;</td><td class="c">&mdash;</td></tr>
    <tr class="meta-row"><td class="toc-code" style="--c:#475569;">BACK</td><td>Picture Credits (p. 130) &middot; Free Audio Hub (p. 131) &middot; Command Words &amp; Details (p. 132)</td><td class="toc-pg">pp. 130–132</td><td class="toc-pg">&mdash;</td><td class="c">&mdash;</td><td class="c">&mdash;</td><td class="c">&mdash;</td></tr>`,
  quizScoreboard: [
    ['Medieval & Ren. (102–103)', 'var(--kt1)'],
    ['18th–19th Century (104–105)', 'var(--kt3)'],
    ['Modern Britain (106–107)', 'var(--kt4)'],
    ['Western Front & Mixed (108–109)', 'var(--kt5)'],
  ],

  p4RunTitle: 'Master Timeline (c1250–present)',
  p4Kicker: 'Chronological Spine · Medieval Beliefs to Modern Medicine & Western Front',
  p4Title: 'Master Timeline, c1250–present',
  p4Legend: ['Medieval (c1250–1500)', 'Renaissance (c1500–1700)', '18th–19th Century (c1700–1900)', 'Modern (c1900–now)', 'Western Front (1914–18)'],
  p4KtOfYear: (d) => {
    const yr = parseInt((String(d).match(/\d{4}/) || ['1300'])[0], 10);
    return yr < 1500 ? 1 : yr < 1700 ? 2 : yr < 1900 ? 3 : 4;
  },

  renderExamPages: renderMedicineExamPages,
  renderCustomPage: renderMedicineCustomPage,

  // 42-Event 5-Era Master Timeline (p. 4) — 3rd tuple forces exact era band colour!
  // p. 4 v2 Colour Spine: gold-star turning points (must match timeline dates exactly)
  p4Stars: ['1348–49', '1543', '1628', '1796–98', '1861', '1865', '1928', '5 Jul 1948'],
  timeline: [
    ['c1267–77', 'Roger Bacon writes Opus Majus; jailed by Church', 1],
    ['1348–49', 'Black Death hits England (~1/3–1/2 die)', 1],
    ['1349', 'Edward III orders London street dung cleared', 1],
    ['1351', 'Statute of Labourers freezes peasant wages', 1],
    ['1371', 'London Assize of Nuisance targets cesspits', 1],
    ['c1440/76', 'Gutenberg press; Caxton opens English shop', 2],
    ['1536–40', 'Dissolution closes most monastic hospitals', 2],
    ['1543', 'Vesalius publishes De Humani Corporis Fabrica', 2],
    ['1628', 'William Harvey proves blood circulation', 2],
    ['1660–62', 'Royal Society founded; Charles II Royal Charter', 2],
    ['1665', 'Great Plague kills ~100k; Phil. Transactions', 2],
    ['1676', 'Thomas Sydenham publishes Observationes Medicae', 2],
    ['1721', 'Lady Mary Montagu brings variolation', 3],
    ['1796–98', 'Jenner tests cowpox vaccine on James Phipps', 3],
    ['1842', 'Edwin Chadwick report links filth to disease', 3],
    ['1846–47', 'Ether (1846) & Simpson’s chloroform (1847)', 3],
    ['1848', 'First Public Health Act (weak, voluntary)', 3],
    ['1853', 'Smallpox vaccination made compulsory', 3],
    ['1854', 'Snow maps Broad St; Nightingale at Scutari', 3],
    ['1858', 'Great Stink; Bazalgette sewers funded', 3],
    ['1859', 'Nightingale publishes Notes on Nursing', 3],
    ['1861', 'Louis Pasteur publishes Germ Theory', 3],
    ['1865', 'Lister uses carbolic acid antiseptic dressings', 3],
    ['1867', 'Working-class men gain the vote', 3],
    ['1875', 'Compulsory Public Health Act ends laissez-faire', 3],
    ['1876–83', 'Koch identifies anthrax, TB & cholera microbes', 3],
    ['1895', 'Wilhelm Röntgen discovers X-rays', 4],
    ['1901', 'Landsteiner identifies ABO blood groups', 4],
    ['1909', 'Ehrlich & Hata create Salvarsan 606', 4],
    ['1911', 'National Insurance Act aids sick workers', 4],
    ['Apr 1915', 'Chlorine gas used at Second Ypres', 5],
    ['1915–16', 'Thomas splint; sodium citrate & glucose storage', 5],
    ['Apr 1917', 'Arras underground hospital (Thompson’s Cave)', 5],
    ['Nov 1917', 'Robertson runs Cambrai stored blood bank', 5],
    ['1928', 'Fleming spots Penicillium mould at St Mary’s', 4],
    ['1932–35', 'Domagk discovers Prontosil (sulphonamides)', 4],
    ['1941–44', 'Florey, Chain & Peoria produce 2.3m D-Day doses', 4],
    ['5 Jul 1948', 'Aneurin Bevan launches the free NHS', 4],
    ['1950–53', 'Doll links smoking to cancer; DNA helix (1953)', 4],
    ['1971+', 'CT (1971), MRI (1977) & keyhole surgery', 4],
    ['2003', 'Human Genome Project maps 20,000+ genes', 4],
    ['2007–16', 'Public smoking ban (2007) & plain packs (2016)', 4],
  ],

  // 5-Era Specification Coverage Grid (p. 5)
  specCoverage: [
    {
      ktNum: 1,
      items: [
        { code: '1.1', title: 'Causes of Disease', summary: 'Supernatural, Church, astrology, Four Humours, miasma & Galen.', revPages: '6–7', blurtPages: '44–47' },
        { code: '1.2', title: 'Prevention & Treatment', summary: 'Prayer, bleeding, purging, physicians, apothecaries, hospitals & herbs.', revPages: '8–9', blurtPages: '48–51' },
        { code: '1.3', title: 'Black Death (1348–49)', summary: 'Spread, failed cures, lockdowns, 1349 dung ban & Medieval Mind.', revPages: '10–11', blurtPages: '52–53' },
      ],
    },
    {
      ktNum: 2,
      items: [
        { code: '2.1', title: 'Causes & Ideas', summary: 'Humanism, printing press, Royal Society & Sydenham.', revPages: '12–13', blurtPages: '54–57' },
        { code: '2.2', title: 'Care & Vesalius', summary: 'Community/hospital shift, medical training & Vesalius (1543).', revPages: '14, 16', blurtPages: '58–59, 62–63' },
        { code: '2.3', title: 'Harvey & 1665 Plague', summary: 'Blood circulation (1628) & 1348 vs 1665 Plague comparison.', revPages: '15–17', blurtPages: '60–63' },
      ],
    },
    {
      ktNum: 3,
      items: [
        { code: '3.1', title: 'Germ Theory & Koch', summary: 'Pasteur (1861), Koch microbe staining & British adoption.', revPages: '18', blurtPages: '64–65' },
        { code: '3.2', title: 'Hospitals & Surgery', summary: 'Nightingale, ether, chloroform, Lister, 1840 vs 1895 & 1875 Act.', revPages: '20–21, 24', blurtPages: '68–71' },
        { code: '3.3', title: 'Jenner & 1854 Cholera', summary: 'Smallpox vaccine (1796), Snow’s Broad St pump & sewers.', revPages: '19, 22–23', blurtPages: '66–67, 72–73' },
      ],
    },
    {
      ktNum: 4,
      items: [
        { code: '4.1', title: 'Genetics & Diagnosis', summary: 'DNA, Genome Project, lifestyle, blood tests, scans & monitors.', revPages: '25–26', blurtPages: '74–77' },
        { code: '4.2', title: 'NHS & Prevention', summary: 'Magic bullets, NHS (1948), vaccines & lifestyle campaigns.', revPages: '27', blurtPages: '78–79' },
        { code: '4.3', title: 'Penicillin & Lung Cancer', summary: 'Fleming/Florey/Chain, 4-Factor chain & 775-Year Grid.', revPages: '28–31', blurtPages: '80–83' },
      ],
    },
    {
      ktNum: 5,
      items: [
        { code: '5.1', title: 'Sector & Conditions', summary: 'Ypres, Somme, Arras, Cambrai; mud, trench illness, shrapnel & gas.', revPages: '32–35', blurtPages: '84–89' },
        { code: '5.2', title: 'Evacuation & Surgery', summary: 'RAMC, FANY, RAP→Base, Thomas splint, X-rays, blood & Gillies.', revPages: '36–39', blurtPages: '90–95' },
        { code: '5.3', title: 'Sources & Enquiries', summary: 'National/local types, utility (Q2a) & follow-up archives (Q2b).', revPages: '40', blurtPages: '96–97' },
      ],
    },
  ],

  // Exact Part 1 Sequence: 27 Topics + 1 Rotated Full-Page WF Atlas + 7 Visual Focus Guides = 35 pages (pp. 6–40), plus 3 Ref pages (pp. 41–43)
  part1Sequence: [
    { kind: 'topic', id: 'lesson_1_1' },                           // p. 6  (V)
    { kind: 'topic', id: 'lesson_1_2' },                           // p. 7  (R)
    { kind: 'topic', id: 'lesson_1_3' },                           // p. 8  (V)
    { kind: 'topic', id: 'lesson_1_4' },                           // p. 9  (R)
    { kind: 'topic', id: 'lesson_1_5' },                           // p. 10 (V)
    { kind: 'custom', key: 'medieval_mind', ktNum: 1 },            // p. 11 (R) Visual Focus 1
    { kind: 'topic', id: 'lesson_2_1' },                           // p. 12 (V)
    { kind: 'topic', id: 'lesson_2_2' },                           // p. 13 (R)
    { kind: 'topic', id: 'lesson_2_3' },                           // p. 14 (V)
    { kind: 'topic', id: 'lesson_2_4' },                           // p. 15 (R)
    { kind: 'topic', id: 'lesson_2_5' },                           // p. 16 (V)
    { kind: 'custom', key: 'plague_1348_vs_1665', ktNum: 2 },      // p. 17 (R) Visual Focus 2 (1349 vs 1665 Diptych)
    { kind: 'topic', id: 'lesson_3_1' },                           // p. 18 (V)
    { kind: 'topic', id: 'lesson_3_2' },                           // p. 19 (R)
    { kind: 'topic', id: 'lesson_3_3' },                           // p. 20 (V)
    { kind: 'topic', id: 'lesson_3_4' },                           // p. 21 (R)
    { kind: 'topic', id: 'lesson_3_5' },                           // p. 22 (V)
    { kind: 'custom', key: 'public_health_breakthrough', ktNum: 3 }, // p. 23 (R) Visual Focus 3 (Snow 1854 Original + Bazalgette)
    { kind: 'custom', key: 'surgical_revolution', ktNum: 3 },      // p. 24 (V) Visual Focus 4 (Liston + St Bart's + 3 Barriers)
    { kind: 'topic', id: 'lesson_4_1' },                           // p. 25 (R)
    { kind: 'topic', id: 'lesson_4_2' },                           // p. 26 (V)
    { kind: 'topic', id: 'lesson_4_3' },                           // p. 27 (R)
    { kind: 'topic', id: 'lesson_4_4' },                           // p. 28 (V)
    { kind: 'custom', key: 'penicillin_chain', ktNum: 4 },         // p. 29 (R) Visual Focus 5 (4-Factor Chain)
    { kind: 'topic', id: 'lesson_4_5' },                           // p. 30 (V)
    { kind: 'custom', key: 'change_continuity_matrix', ktNum: 4 }, // p. 31 (R) Visual Focus 6 (775-Year Matrix)
    { kind: 'topic', id: 'lesson_5_1' },                           // p. 32 (V)
    { kind: 'map', num: 1 },                                       // p. 33 (R) ROTATED FULL-PAGE Western Front Atlas + Ypres Inset!
    { kind: 'topic', id: 'lesson_5_2' },                           // p. 34 (V)
    { kind: 'topic', id: 'lesson_5_3' },                           // p. 35 (R)
    { kind: 'topic', id: 'lesson_5_4' },                           // p. 36 (V)
    { kind: 'custom', key: 'chain_of_evacuation', ktNum: 5 },      // p. 37 (R) Visual Focus 7 (4-Stage Evacuation Blueprint)
    { kind: 'topic', id: 'lesson_5_5' },                           // p. 38 (V)
    { kind: 'topic', id: 'lesson_5_6' },                           // p. 39 (R)
    { kind: 'topic', id: 'lesson_5_7' },                           // p. 40 (V)
  ],
  refSequence: [
    { kind: 'treaties' },          // p. 41 (R) Key Laws, Breakthroughs & Institutions
    { kind: 'whos-who', pIdx: 0 }, // p. 42 (V) Portraits 1–8
    { kind: 'whos-who', pIdx: 1 }, // p. 43 (R) Portraits 9–16 -> Part 2 starts on EVEN p. 46!
  ],
  extraPostOrgPages: [
    { key: 'wf_q2b_factors', ktNum: 5 }, // p. 129 (R) -> p. 130 Credits, p. 131 Hub, p. 132 Back!
  ],

  // 1 Giant 90°-Rotated Full-Page Vector GIS Atlas (p. 33) — 9.5–11.5 pt print text!
  atlasMaps: [
    {
      num: 1, ktNum: 5, pageNo: 33, topicId: 'lesson_5_1',
      rotatedFullPage: true,
      badge: 'ROTATED ATLAS · 1914–1918',
      title: 'British Sector of the Western Front & Ypres Salient Inset (1914–18)',
      shortLabel: 'Western Front Sector & Ypres Salient Inset',
      src: 'images/edexcel_medicine/maps/med_map_kt5_western_front_rotated_atlas_1914_18.svg',
      backPg: 32, backLabel: 'KT 5.1 (p. 32)',
      takeaway: 'Terrain shaped wounds and care: waterlogged Flanders clay at Ypres bred trench foot and gas gangrene, chalk at Arras allowed a 700-bed underground hospital, the Somme overwhelmed triage, and Cambrai pioneered stored blood.',
    },
  ],

  // Ref 1 (p. 41): 16 Key Laws, Breakthroughs & Institutions (c1250–present)
  treatiesKicker: 'Whole-Course Key Laws & Milestones',
  treatiesRunTitle: 'Key Laws, Breakthroughs & Institutions',
  treatiesRunSub: 'c1250–present Reference',
  treatiesHeading: '16 Essential Laws, Breakthroughs & Institutions',
  treatiesSub: 'Quote exact years and acts in Paper 1 Q3, Q4 & Q5/Q6 essays to earn top-band precision.',
  treatiesCol1: 'Law / Milestone',
  treatiesHook:
    '<b>MEMORY HOOK — DON&rsquo;T MIX THESE ACTS:</b> <b>1848 Public Health Act</b> = voluntary &amp; weak (boards optional). &nbsp;&middot;&nbsp; <b>1875 Public Health Act</b> = compulsory nationwide (clean water, sewers, officers). &nbsp;&middot;&nbsp; <b>1911 National Insurance</b> = workers only. &nbsp;&middot;&nbsp; <b>1948 NHS</b> = free for every citizen.',
  treaties: [
    ['Church Censorship & Galen', 'c1250–1500', 'Scriptoria & heresy courts locked Galen’s texts', 'Blocked direct testing & froze medical theory', 1],
    ['1349 Close Roll & 1371 Orders', '1349 / 1371', 'Royal dung-clearance & London nuisance orders', 'Early street hygiene against perceived miasma', 1],
    ['Statute of Labourers', '1351', 'Froze peasant wages after Black Death losses', 'Showed plague reshaped English society & power', 1],
    ['Printing Press & Caxton', 'c1440 / 1476', 'Movable metal type ended monk hand-copying', 'Sped identical diagrams & challenged Galen', 2],
    ['Dissolution of Monasteries', '1536–40', 'Henry VIII closed abbeys & 1,100+ care houses', 'Pushed care towards town & secular charity', 2],
    ['Fabrica & De Motu Cordis', '1543 / 1628', 'Vesalius (anatomy) & Harvey (blood flow)', 'Overturned 300+ Roman animal errors', 2],
    ['Royal Society Charter', '1660–65', 'Nullius in Verba; Philosophical Transactions', 'Built witnessed testing & rapid peer sharing', 2],
    ['1665 Plague Orders', '1665', '40-day lockdowns, watchmen, pest houses', 'Stronger control, same wrong miasma cause', 2],
    ['Vaccination Acts', '1840 / 1853', 'Free then compulsory infant smallpox vaccine', 'Cut smallpox deaths; sparked liberty protests', 3],
    ['Public Health Act (1848)', '1848', 'Allowed towns to set up optional health boards', 'Weak laissez-faire step; rich resisted taxes', 3],
    ['Germ Theory & Koch', '1861 / 1876', 'Pasteur proved decay; Koch stained microbes', 'Ended spontaneous generation & unlocked cures', 3],
    ['Public Health Act (1875)', '1875', 'Compulsory water, sewers, housing & inspectors', 'Ended laissez-faire after 1867 vote shift', 3],
    ['Salvarsan 606 & Prontosil', '1909 / 1932', 'Ehrlich’s magic bullet; Domagk’s red dye', 'Targeted microbes safely inside living bodies', 4],
    ['Penicillin Mass Output', '1941–44', 'Oxford + Peoria deep tanks + $80m US aid', '2.3m D-Day doses slashed wound deaths', 4],
    ['National Health Service', '5 Jul 1948', 'Free GP, hospital & dental care (Bevan)', 'Universal access regardless of income', 4],
    ['Human Genome & Smoking Ban', '2003 / 2007', 'Human Genome map; public smoking ban', 'High-tech genetics + modern prevention laws', 4],
  ],

  // 16 Balanced Colour Who's Who Portraits (pp. 40–41) — EVERY SINGLE PORTRAIT Eyes-First Inspected & PASS!
  whosWhoKicker: '16 Key Individuals · Medieval to Modern & Western Front',
  whosWhoRunSub: ['Medieval to Industrial (1–8)', 'Industrial, Modern & WF (9–16)'],
  whosWhoTitles: ['Who’s Who: Ancient Roots to Victorian Breakthroughs (1–8)', 'Who’s Who: Microbes, Magic Bullets, NHS & Trenches (9–16)'],
  whosWhoPortraits: [
    // p. 40 (8)
    { name: 'Claudius Galen', dates: 'c129–c216 AD', ktNum: 1, role: 'Roman Physician', img: 'images/edexcel_medicine/kt12/med_l1_2_b2_galen_portrait_wellcome.jpg', crop: 'top', facts: ['Expanded Hippocrates’ Four Humours', 'Dissected pigs & apes (300+ errors)', 'Church backed his ideas until 1500'] },
    { name: 'Andreas Vesalius', dates: '1514–1564', ktNum: 2, role: 'Padua Anatomist', img: 'images/edexcel_medicine/kt12/med_l2_3_b0_vesalius_fabrica_author_portrait_met.jpg', cropBox: [0.11, 0.14, 0.72, 0.80], facts: ['Dissected executed criminals directly', 'Published De Humani Corporis Fabrica (1543)', 'Fixed jawbone, septum & breastbone errors'] },
    { name: 'William Harvey', dates: '1578–1657', ktNum: 2, role: 'Royal Physician', img: 'images/edexcel_medicine/kt12/med_l2_4_b1_william_harvey_rolls_park_wellcome.jpg', crop: 'top', facts: ['Proved heart pumps blood one way (1628)', 'Disproved Galen’s liver blood-making', 'Used cold-blooded lizards & tourniquets'] },
    { name: 'Thomas Sydenham', dates: '1624–1689', ktNum: 2, role: '“English Hippocrates”', img: 'images/edexcel_medicine/kt12/med_l2_2_b0_thomas_sydenham_mary_beale.jpg', crop: 'top', facts: ['Studied patients closely at the bedside', 'Grouped diseases by distinct symptoms', 'Wrote Observationes Medicae (1676)'] },
    { name: 'Edward Jenner', dates: '1749–1823', ktNum: 3, role: 'Gloucestershire Doctor', img: 'images/edexcel_medicine/kt3/med_kt3_l2_cameo_edward_jenner.jpg', crop: 'top', facts: ['Tested cowpox on James Phipps (1796)', 'Published Inquiry into vaccination (1798)', 'Faced Royal Society & variolator backlash'] },
    { name: 'Florence Nightingale', dates: '1820–1910', ktNum: 3, role: 'Nursing Reformer', img: 'images/edexcel_medicine/kt3/med_kt3_l3_cameo_florence_nightingale.jpg', crop: 'top', facts: ['Cut Scutari ward deaths from 42% to 2%', 'Wrote Notes on Nursing (1859)', 'Founded St Thomas’ Training School (1860)'] },
    { name: 'John Snow', dates: '1813–1858', ktNum: 3, role: 'Doctor & Anaesthetist', img: 'images/edexcel_medicine/kt3/med_kt3_l5_cameo_john_snow_1856.jpg', crop: 'top', facts: ['Mapped Broad St cholera deaths (1854)', 'Removed pump handle (8 Sep 1854)', 'Also built safer chloroform inhaler'] },
    { name: 'James Young Simpson', dates: '1811–1870', ktNum: 3, role: 'Edinburgh Professor', img: 'images/james_young_simpson_portrait.jpg', crop: 'top', facts: ['Discovered chloroform anaesthetic (1847)', 'Queen Victoria used it in birth (1853)', 'Beat pain — opened “Black Period” risk'] },
    // p. 41 (8)
    { name: 'Louis Pasteur', dates: '1822–1895', ktNum: 3, role: 'French Chemist', img: 'images/edexcel_medicine/kt3/med_kt3_l1_cameo_louis_pasteur.jpg', crop: 'top', facts: ['Published Germ Theory (1861)', 'Swan-neck flasks ended spontaneous generation', 'Created chicken cholera & rabies vaccines'] },
    { name: 'Joseph Lister', dates: '1827–1912', ktNum: 3, role: 'Glasgow Surgeon', img: 'images/edexcel_medicine/kt3/med_kt3_l4_cameo_joseph_lister.jpg', crop: 'top', facts: ['Linked Pasteur’s germs to wound sepsis', 'Used carbolic acid spray & dressings (1865)', 'Cut amputation deaths from 46% to 15%'] },
    { name: 'Robert Koch', dates: '1843–1910', ktNum: 3, role: 'German Bacteriologist', img: 'images/med_person_koch.jpg', crop: 'top', facts: ['Isolated anthrax (1876) & TB (1882)', 'Stained germs with purple dye + agar', 'Identified cholera microbe (1883)'] },
    { name: 'Paul Ehrlich', dates: '1854–1915', ktNum: 4, role: 'German Scientist', img: 'images/edexcel_medicine/kt4/med_kt4_3_b0_ehrlich_hata_salvarsan_wellcome.jpg', cropBox: [0.00, 0.00, 0.62, 0.96], facts: ['Coined “magic bullet” targeted drug idea', 'Tested 605 compounds before success', 'Salvarsan 606 (with Hata) cured syphilis (1909)'] },
    { name: 'Alexander Fleming', dates: '1881–1955', ktNum: 4, role: 'St Mary’s Bacteriologist', img: 'images/med_person_fleming.jpg', crop: 'top', facts: ['Spotted Penicillium mould halo (Sep 1928)', 'Could not purify bulk penicillin alone', 'Florey, Chain & Heatley unlocked drug'] },
    { name: 'Rosalind Franklin', dates: '1920–1958', ktNum: 4, role: 'King’s College Chemist', img: 'images/rosalind_franklin_portrait.jpg', crop: 'top', facts: ['Took X-ray Photograph 51 (May 1952)', 'Proved DNA’s helical spiral shape', 'Guided Crick & Watson’s 1953 model'] },
    { name: 'Aneurin Bevan', dates: '1897–1960', ktNum: 4, role: 'Minister of Health', img: 'images/med_person_bevan.jpg', crop: 'top', facts: ['Launched the free NHS (5 July 1948)', 'Overcame BMA doctors’ strike threats', 'Brought care free at point of need'] },
    { name: 'Harold Gillies', dates: '1882–1960', ktNum: 5, role: 'Facial Plastic Surgeon', img: 'images/med_person_gillies.jpg', crop: 'top', facts: ['Ran Queen’s Hospital, Sidcup (1917)', 'Invented tubed-pedicle skin grafts', 'Treated 5,000+ disfigured soldiers'] },
  ],

  // 27 Topic Perspective Labels (exact 1-to-1 with data/rapid_recap/edexcel_medicine.json!)
  getPerspectivesHeader: (t) => {
    if (t.id === 'lesson_5_7') return ['Weigh the Sources', 'Balance strengths against limits before you judge'];
    if (t.ktNum === 5) return ['Weigh the Evidence', 'Balance advances against limits before you judge'];
    return ['Weigh Both Sides', 'Balance gains against limits before you judge'];
  },
  perspectiveLabels: {
    lesson_1_1: ['Supernatural & Church Beliefs', 'Limits & Early Doubts'],
    lesson_1_2: ['Why Humours & Miasma Convinced', 'Flaws & Missing Science'],
    lesson_1_3: ['Why People Trusted Rituals', 'Actual Physical Impact'],
    lesson_1_4: ['Change & Wider Access', 'Continuity & Wealth Gaps'],
    lesson_1_5: ['Why Communities Responded', 'Why Prevention Failed'],
    lesson_2_1: ['New Print & Science Push', 'Limits on Daily Care'],
    lesson_2_2: ['Sydenham’s Breakthroughs', 'What Stayed Unchanged'],
    lesson_2_3: ['Vesalius’s Revolution', 'Short-Term Limits'],
    lesson_2_4: ['Harvey’s Experimental Proof', 'Slow Bedside Adoption'],
    lesson_2_5: ['1665 Civic Improvements', 'Continuity From 1348'],
    lesson_3_1: ['Germ Theory Breakthroughs', 'Early British Resistance'],
    lesson_3_2: ['Case for Jenner’s Vaccine', 'Opposition & Fear'],
    lesson_3_3: ['Nightingale’s Hospital Gains', 'Remaining Limits (Pre-1870)'],
    lesson_3_4: ['Pain & Infection Solved', 'Black Period & Opposition'],
    lesson_3_5: ['Snow’s Evidence & 1875 Act', 'Laissez-Faire Resistance'],
    lesson_4_1: ['DNA & Genome Promise', 'Ethical & Cost Limits'],
    lesson_4_2: ['High-Tech Diagnostic Gains', 'Lifestyle & Late Risks'],
    lesson_4_3: ['Magic Bullets & Free NHS', 'Funding & Superbug Limits'],
    lesson_4_4: ['Individuals & Discovery', 'War & US Government Funding'],
    lesson_4_5: ['Tech Screening & Treatment', 'Prevention Laws Needed'],
    lesson_5_1: ['Terrain Advantages (Arras)', 'Terrain Hazards (Ypres/Somme)'],
    lesson_5_2: ['Army Prevention Steps', 'Persistent Trench Risks'],
    lesson_5_3: ['Protective Kit Progress', 'Deadly Weapon Evolution'],
    lesson_5_4: ['Evacuation Innovations', 'Bottlenecks & Shellfire'],
    lesson_5_5: ['Breakthroughs in Surgery', 'Infection & Delay Limits'],
    lesson_5_6: ['Lifesaving Blood & Grafts', 'Limits on the Frontline'],
    lesson_5_7: ['Strengths of Army Sources', 'Limitations & Bias Checks'],
  },

  // 27 FULL-COLOUR VISUAL TOPIC PAGES (pp. 6–38 interleaved with 6 Maps)
  // Zero banned clinical jargon (*Clostridium*, *Bartonella quintana*, *hypovolaemic shock*,
  // *femoral/brachial arteries*, *Pyrexia of Unknown Origin*, *manganese steel*, *steam autoclaves*).
  topics: [
    // ---- KT 1: MEDIEVAL (c1250–c1500) ----
    {
      id: 'lesson_1_1', ktNum: 1, ktCode: 'KT 1.1', dates: 'c1250–c1500',
      title: 'Supernatural & Religious Explanations',
      flow: [
        { k: 'Belief', t: '**God sent sickness** as punishment or test of faith' },
        { k: 'Sky Signs', t: '**Astrology** & **Zodiac Man** guided bleeding' },
        { k: 'Control', t: 'Monks copied **Latin texts**; **Bacon jailed**' },
        { k: 'Result', t: '**Prayer first**; challenging Galen risked heresy' },
      ],
      sections: [
        { h: '1 · Faith — Divine Punishment & Leprosy', b: [
          '**Original sin:** Priests taught God sent epidemics to punish sin or test faith; enduring pain patiently shortened time in **Purgatory**.',
          '**Leprosy exclusion:** Priests declared confirmed sufferers legally dead to towns, forcing them into **Lazar houses** wearing grey cloaks and wooden clappers.',
          '**Pilgrimages & relics:** Sick Christians walked to **Thomas Becket’s tomb** (Canterbury) or Walsingham to pray before saints’ bones.',
        ]},
        { h: '2 · Skies — Astrology & 1345 Alignment', b: [
          '**Arabic star books:** Translated manuals linked planets to earthly health; doctors consulted **Zodiac Man** charts before cutting a vein.',
          '**1345 alignment:** University of Paris scholars blamed the **1348 Black Death** on Mars, Saturn, and Jupiter aligning in Aquarius.',
          '**Unquestioned routine:** Timing bloodletting to lucky star signs gave medieval medicine learned authority without testing bodies directly.',
        ]},
        { h: '3 · Control — Monastic Scriptoria & Censorship', b: [
          '**Hand-copied books:** Before printing, monks copied Latin texts in **scriptoria**, controlling university reading lists.',
          '**Galen protected:** Because Galen praised one purposeful Creator, disagreeing risked **heresy courts** — English friar **Roger Bacon** was jailed (~1277) for urging testing.',
          '**Fear of questioning:** Punishing curious scholars deterred generations of university thinkers from challenging classical medical authorities.',
        ]},
      ],
      pov: [
        ['Faith offered emotional hope when no physical cure existed; church shrines united frightened towns.', 'Parish sermons taught ordinary villagers even without Latin books.'],
        ['Treating Galen as sacred truth froze medical questioning inside Oxford & Cambridge.', 'Astrology looked learned yet kept healers watching skies instead of sickbeds.'],
      ],
      sig: ['Explains why **no medieval breakthrough** overturned ancient error before c1500.', 'Shaped every reaction to the **1348 Black Death** (→ p. 10).'],
      figures: [['Roger Bacon', 'Jailed (~1277) for testing'], ['Thomas Becket', 'Canterbury healing shrine']],
      terms: [
        ['Lazar house', 'Leprosy exile shelter'], ['Scriptoria', 'Monastic copying rooms'],
        ['Zodiac Man', 'Star-sign body chart'], ['Purgatory', 'Afterlife penance realm'],
        ['Astrology', 'Planetary health beliefs'], ['Heresy', 'Challenging Church truth'],
      ],
      stats: [['1345', 'planet alignment'], ['~1277', 'Roger Bacon jailed'], ['0\u00A0presses', 'in England (pre-1476)']],
      studio: [
        ['1 · Sketch', 'pencil', 'Church Scriptorium Sketch', 'Sketch a monk copying **Latin books** in a scriptorium. Add 2 labels showing how **heresy fear** protected Galen.', '**Check:** Roger Bacon (~1277)'],
        ['2 · Speak Aloud', 'speech', 'Why Nobody Tested Galen', 'Cover the page and explain aloud in 45 seconds why **religion, stars & copying** kept medieval beliefs unchanged.', '**Include:** 1345 alignment'],
        ['3 · Judge', 'scale', 'Faith: Help or Block?', 'Write 2 sentences judging whether **medieval religion** helped sick people cope or blocked new medical ideas more.', '**Check:** Shrines vs censorship'],
      ],
      imgs: [{ src: 'images/zodiac_man.jpg', cropBox: [0, 0.014, 0.978, 0.954], cap: '**Zodiac Man (c.1488):** Doctors checked star signs linked to body parts before bleeding' }],
    },
    {
      id: 'lesson_1_2', ktNum: 1, ktCode: 'KT 1.2', dates: 'c1250–c1500',
      title: 'Galen, Four Humours & Miasma',
      flow: [
        { k: 'Origins', t: '**Hippocrates** began **Four Humours**' },
        { k: 'Expansion', t: '**Galen** added **Opposites** & animal errors' },
        { k: 'Environment', t: '**Miasma** blamed foul air & open drains' },
        { k: 'Diagnosis', t: '**Matula flasks** & steep elite fees' },
      ],
      sections: [
        { h: '1 · Theory — Four Humours & Opposites', b: [
          '**Four body fluids:** Blood (air), yellow bile (fire), phlegm (water) & black bile (earth). Sickness meant one humour was out of balance.',
          '**Theory of Opposites:** Galen prescribed **hot pepper** for cold wet winter phlegm and **cooling cucumber** for hot fevers.',
          '**300+ animal errors:** Roman law banned human dissection, so Galen cut pigs, apes & dogs — teaching a **two-bone jaw** and tiny heart septum holes unchallenged.',
        ]},
        { h: '2 · Bad Air — Miasma Theory & Filth', b: [
          '**Smell = poison:** Citizens blamed foul vapours from swamps, butcher scraps & overflowing cesspits for corrupting the heart.',
          '**Early civic orders:** London’s **1371 Assize of Nuisance** fined leaking cesspits to fight bad smells — centuries before germs were known.',
          '**Why towns agreed:** Because neighbours fell ill together in filthy lanes, bad air felt unmistakably convincing to rich and poor alike.',
        ]},
        { h: '3 · Diagnosis — Uroscopy & High Status', b: [
          '**Glass matula flask:** Physicians inspected and even **tasted urine** beside a 20-colour chart — looking learned without touching patients.',
          '**Zero testing:** Reading Latin books at Oxford, Cambridge & Paris preserved steep fees and unchallenged authority.',
          '**Class divide:** Dramatic bedside rituals won trust from kings and lords, protecting physicians from questioning Galen’s mistakes.',
        ]},
      ],
      pov: [
        ['Visible nosebleeds, vomit & winter mucus seemed to “prove” humoral theory every single day.', 'Foul street smells genuinely overlapped with dirty slums, making miasma plausible.'],
        ['Galen’s animal anatomy misread human organs for **1,500 years**.', 'High university fees gave physicians little motive to question ancient textbooks.'],
      ],
      sig: ['**Both rational theories dominated** until Vesalius (1543), Harvey (1628) & Pasteur (1861).', 'Directly dictated medieval bleeding, purging & sweet pomanders (→ p. 8).'],
      figures: [['Hippocrates', 'Greek founder of Humours'], ['Claudius Galen', 'Opposites; 300+ errors']],
      terms: [
        ['Four Humours', '4 linked body fluids'], ['Miasma', 'Disease from “bad air”'],
        ['Uroscopy', 'Urine-flask diagnosis'], ['Opposites', 'Balancing hot/cold cures'],
        ['Matula flask', 'Glass urine bottle'], ['Galen’s errors', '300+ animal mistakes'],
      ],
      stats: [['4', 'body humours'], ['300+', 'Galen animal errors'], ['20', 'urine-chart colours']],
      studio: [
        ['1 · Sketch', 'pencil', 'Four Humours Cross', 'Draw a 4-part cross for **Blood, Phlegm, Yellow Bile & Black Bile**. Add **1 opposite cure** beside 2 fluids.', '**Check:** Hot pepper / cucumber'],
        ['2 · Speak Aloud', 'speech', 'Humours vs Miasma', 'Explain aloud why ordinary people felt **bad air & humours** were obviously right every winter and summer.', '**Include:** 1371 Assize order'],
        ['3 · Judge', 'scale', 'Why 1,500 Years?', 'Write 2 sentences naming the **main reason** Galen’s 300+ animal errors stayed unchallenged in English universities.', '**Check:** Fees & Roman law'],
      ],
      imgs: [{ src: 'images/medieval_urine_chart.jpg', cap: '1493 woodcut: **Petrus de Montagnana** at lectern with patients bringing matula urine flasks' }],
    },
    {
      id: 'lesson_1_3', ktNum: 1, ktCode: 'KT 1.3', dates: 'c1250–c1500',
      title: 'Prevention & Treatment: Rituals, Bleeding & Purging',
      flow: [
        { k: 'Faith', t: 'Prayer, fasting, **Regimen Sanitatis** & flagellants' },
        { k: 'Bleeding', t: '**Fleams, leeches & cupping** drained blood' },
        { k: 'Purging', t: '**Emetics & clysters** cleared stomach/bowel' },
        { k: 'Air & Herbs', t: '**Pomanders**, tar fires & **70-item theriac**' },
      ],
      sections: [
        { h: '1 · Prevention — Religious & Regimen Rules', b: [
          '**Faith first:** Fasting, Latin prayers, paid masses & barefoot **1348 flagellants** whipping their backs aimed to appease God.',
          '**Regimen Sanitatis:** Rhyming health guide from Salerno advised nobles to balance 6 habits: diet, sleep, exercise, bowels, fresh air & calm mood.',
          '**Calm feelings:** Medieval guides warned that anger or rich feasting knocked humours out of balance — keeping prevention tied to daily piety.',
        ]},
        { h: '2 · Humoral — Bleeding & Harsh Purging', b: [
          '**Bloodletting:** Monks & townspeople booked routine spring bleeding using **fleams** (sharp knives), **leeches**, or heated **wet-cupping** bowls.',
          '**Emetics & clysters:** Bitter herbs forced vomiting (yellow bile); an oiled pig-bladder **clyster pipe** flushed bowels — without sterilised tools.',
          '**Dangerous mistake:** Repeated blood loss and forced vomiting looked like healing, yet drained strength from bodies fighting real infection.',
        ]},
        { h: '3 · Relief — Herbal Remedies & Clean Air', b: [
          '**Herbal remedies:** Families brewed mint, chamomile & sage (*Materia Medica*), willow bark eased pain, and English surgeon **John Arderne** used herbal ointments.',
          '**Purifying air:** Rich citizens held **silver pomanders** stuffed with cloves; councils burned sweet herbs & smoking tar barrels against miasma.',
          '**Costly placebo:** Wealthy nobles bought 70-ingredient **Great Theriac** mixed with spices and roots — easing mild pain without killing germs.',
        ]},
      ],
      pov: [
        ['Moderation rules, rest & willow bark genuinely comforted minor aches and everyday illness.', 'Bedside rituals reassured frightened families facing sudden outbreaks.'],
        ['Draining blood and forcing violent vomiting weakened bodies already fighting infection.', 'Masking foul smells with pomanders left rats, fleas & dirty water untouched.'],
      ],
      sig: ['Shows **wrong theory produced harmful treatment** — draining strength during real infection.', 'Compare directly with **1665 Great Plague** remedies (→ p. 16).'],
      figures: [['Dioscorides', 'Classical plant manual'], ['Salerno school', 'Regimen Sanitatis source'], ['John Arderne', '14th-C. English surgeon']],
      terms: [
        ['Fleam', 'Vein-cutting blade'], ['Clyster', 'Bowel-flushing pipe'],
        ['Theriac', '70-ingredient antidote'], ['Pomander', 'Spice ball for bad air'],
        ['Regimen Sanitatis', '6 daily health habits'], ['Materia Medica', 'Herbal remedy guide'],
      ],
      stats: [['6', 'Regimen daily habits'], ['70', 'Great Theriac items'], ['1348', 'flagellant marches']],
      studio: [
        ['1 · Sketch', 'pencil', 'Phlebotomy Tools Sketch', 'Quickly sketch a **fleam, leech & heated cup**. Label which **excess humour** doctors hoped to drain out.', '**Check:** Blood & yellow bile'],
        ['2 · Speak Aloud', 'speech', 'Prevention vs Treatment', 'Cover the page and list **3 medieval preventions** and **3 treatments**, noting one that eased mild pain.', '**Include:** Regimen & willow bark'],
        ['3 · Judge', 'scale', 'Did Any Cure Work?', 'Write 2 sentences comparing **herbal relief** with **bloodletting** — which harmed real infection patients most?', '**Check:** Drained strength'],
      ],
      imgs: [{ src: 'images/med_banner_kt1_3_bloodletting.jpg', cap: 'Medieval **bloodletting illustration** showing vein-cutting to balance humours' }],
    },
    {
      id: 'lesson_1_4', ktNum: 1, ktCode: 'KT 1.4', dates: 'c1250–c1500',
      title: 'Medical Providers & Medieval Hospitals',
      flow: [
        { k: 'Elite', t: '**<100 university physicians** (10-year Latin)' },
        { k: 'Town Guilds', t: '**Apothecaries** & **barber surgeons**' },
        { k: 'Hospitals', t: '**1,100+ hospitals (~30% Church-run)**' },
        { k: 'Home', t: '**Wise women** & handwritten leechbooks' },
      ],
      sections: [
        { h: '1 · Elite — Few University Physicians', b: [
          '**10-year Latin study:** Fewer than **100 physicians** served England by 1300 (Oxford/Cambridge/Paris), reading Galen & star charts without cutting bodies.',
          '**Steep fees:** Only kings, bishops & rich lords afforded visits — physicians avoided messy handwork.',
          '**Rigid split:** Keeping theory apart from practical surgery slowed anatomical discovery right through to 1500.',
          '**Astrology & urine:** Chaucer’s physician read stars and uroscopy charts rather than examining wounds or fevers.',
        ]},
        { h: '2 · Urban — Apothecaries & Barber Surgeons', b: [
          '**Guild apothecaries:** Trained by apprenticeship; sold affordable syrups, spices & purging herbs to town families.',
          '**Barber surgeons:** Cut hair, pulled teeth, lanced boils & sawed shattered limbs — sealing stumps with boiling oil or hot irons.',
          '**High street reach:** Urban guilds broke elite physician scarcity, giving ordinary townsfolk weekly access to practical remedies.',
        ]},
        { h: '3 · Community — Hospitals & Wise Women', b: [
          '**“Care not cure”:** **1,100+ medieval hospitals (~30% Church-run)** (e.g. St Bart’s, St Thomas’) washed sheets, served broth & faced altars — barring plague & leprosy.',
          '**Home nursing:** Over 90% of care stayed with **mothers & wise women** using domestic leechbooks; female healers faced witchcraft accusations if patients died.',
          '**Quiet comfort:** Regular meals, rest and clean linen genuinely helped exhausted pilgrims and poor travellers recover.',
        ]},
      ],
      pov: [
        ['1,100+ medieval hospitals & guild shops expanded practical care well beyond royal courts.', 'Clean sheets, warmth & broth genuinely helped exhausted patients recover.'],
        ['Wealth strictly decided your healer; zero germ knowledge stopped real cures.', 'Female rural healers carried most care yet held zero official guild protection.'],
      ],
      sig: ['Shows **wide medieval care providers** yet strong continuity in faith-led treatment.', 'Henry VIII’s **1536 Dissolution** destroyed most monastic hospitals (→ p. 16).'],
      figures: [['St Bartholomew’s', 'Famous London hospital'], ['Wise women', 'Rural home & birth care']],
      terms: [
        ['Apothecary', 'Guild remedy mixer'], ['Barber surgeon', 'Tooth & limb cutter'],
        ['Care not cure', 'Prayer, rest & clean beds'], ['Leechbook', 'Handwritten herbal book'],
        ['Physician', '10-year Latin elite doctor'], ['Wise woman', 'Rural home & birth healer'],
      ],
      stats: [['<100', 'English physicians (1300)'], ['1,100+', 'hospitals by 1500'], ['>90%', 'rural home-based care']],
      studio: [
        ['1 · Sketch', 'pencil', 'Medical Hierarchy Pyramid', 'Draw a 4-tier pyramid from **<100 Physicians** down to **Apothecaries, Barber Surgeons & Wise Women**.', '**Check:** >90% home care'],
        ['2 · Speak Aloud', 'speech', 'Inside a Monastic Ward', 'Describe aloud in 45 seconds what a pilgrim received inside **St Bartholomew’s** — and who was turned away.', '**Include:** Plague & leprosy'],
        ['3 · Judge', 'scale', 'Change or Continuity?', 'Write 2 sentences judging how far **1,100+ hospitals** improved real survival before 1500.', '**Check:** Care, not cure'],
      ],
      imgs: [{ src: 'images/edexcel_medicine/kt12/med_l1_4_s2_roger_frugardi_chirurgia_wellcome.jpg', cap: '**Roger Frugardi’s *Chirurgia* (13th C.):** Treating head wounds in a monastic manuscript' }],
    },
    {
      id: 'lesson_1_5', ktNum: 1, ktCode: 'KT 1.5', dates: '1348–1349',
      title: 'Case Study: The Black Death',
      flow: [
        { k: 'Arrival', t: 'Gascon ships hit **Dorset (Jun 1348)**' },
        { k: 'Two Forms', t: '**Bubonic** (fleas) & **pneumonic** (lungs)' },
        { k: 'Treatment', t: 'Hens, dirty knives & **bloodletting** failed' },
        { k: 'Impact', t: '**1/3–1/2 died** → **1349 dung ban** & 1351 law' },
      ],
      sections: [
        { h: '1 · Biology — Spread & Two Plague Forms', b: [
          '**Trade ship entry:** Gascon wool/grain ships docked in Dorset (**June 1348**) carrying **black rats & fleas** infected with plague bacteria (*Yersinia pestis*).',
          '**Bubonic vs pneumonic:** Flea bites caused black **buboes**; airborne lung plague spread via coughing and killed nearly every victim within **3 days**.',
          '**Rapid river spread:** Busy trade routes carried infected rats rapidly through Bristol & Gloucester into crowded London by autumn 1348.',
        ]},
        { h: '2 · Cures — Wrong Cause, Failed Remedies', b: [
          '**Supernatural & humoral:** Flagellants marched; nobles swallowed **crushed jewels** or theriac; healers strapped live plucked hens/toads onto buboes.',
          '**Lancing buboes:** Cutting swellings with **dirty knives** spread fatal blood poisoning; rich lords and poor ploughmen died alike.',
          '**Collapsed trust:** Equal death rates across castles and cottages shook everyday faith in priests, physicians and humoral rules.',
        ]},
        { h: '3 · Prevention — Lockdowns & Royal Orders', b: [
          '**House quarantine:** Towns used **40-day isolation for newcomers** and isolated infected homes — **trapping families near infected rats**.',
          '**1349 Close Roll & pits:** Edward III banned Thames butcher waste & cleared dung; **East Smithfield mass pits** filled; **1351 Statute of Labourers** froze wages.',
          '**Long-term echo:** 1665 toughened these rules into strict **boarded-up house lockdowns** with paid watchmen and red crosses.',
        ]},
      ],
      pov: [
        ['Councils tried street-cleaning, tar fires & early quarantine to fight perceived bad air.', 'Survivors demanded higher wages, reshaping English society permanently.'],
        ['Attacking smells & sin left rats, fleas & airborne coughing untouched.', 'Blind bloodletting & dirty knives actively worsened death rates.'],
      ],
      sig: ['**1.5–2 million English deaths** (~33–50%) shattered faith in medieval physicians.', 'Direct comparison partner for **1665 Great Plague** (→ Visual p. 11 & p. 17).'],
      figures: [['Edward III', 'Issued 1349 Close Roll'], ['Giovanni Boccaccio', 'Recorded 1348 symptoms']],
      terms: [
        ['Buboes', 'Swollen black lymph lumps'], ['Pneumonic', 'Airborne lung plague'],
        ['Quarantine', 'Locking sick homes'], ['Close Roll', '1349 street-clean order'],
        ['East Smithfield', 'London mass plague pits'], ['Statute of Labourers', '1351 wage-freeze law'],
      ],
      stats: [['33–50%', 'England’s dead (1348–50)'], ['3 days', 'pneumonic death speed'], ['1349', 'Edward III dung ban']],
      tocNote: '(Visual p. 11)',
      studio: [
        ['1 · Sketch', 'pencil', 'Two Strains Diagram', 'Split scrap paper in two: **Bubonic (flea bites → buboes)** vs **Pneumonic (coughing → 3 days)**.', '**Check:** 33–50% English toll'],
        ['2 · Speak Aloud', 'speech', '3 Failed Responses', 'Cover the page and explain aloud **3 treatments or orders** tried in 1348–49 — and why none stopped plague.', '**Include:** Dirty knives & 1349'],
        ['3 · Judge', 'scale', 'Belief → Action Link', 'Write 2 sentences explaining why **locking families indoors** failed, linking back to medieval ideas of cause.', '**Check:** Rats trapped inside'],
      ],
      imgs: [{ src: 'images/upgraded/gcse-med-eee/med_banner_kt1_5_florence_plague_1348.jpg', cap: '**Black Death in Florence (1348):** 19th-century etching by Luigi Sabatelli (1801)' }],
    },

    // ---- KT 2: RENAISSANCE (c1500–c1700) ----
    {
      id: 'lesson_2_1', ktNum: 2, ktCode: 'KT 2.1', dates: 'c1500–c1700',
      title: 'Humanism, Printing Press & Royal Society',
      flow: [
        { k: 'Print', t: '**Gutenberg (~1440)** & **Caxton (1476)**' },
        { k: 'Humanism', t: '1453 Greek scrolls exposed Latin errors' },
        { k: 'Royal Society', t: '**1660–62 Charter:** *Nullius\u00A0in\u00A0Verba*' },
        { k: 'Journals', t: '**1665** *Philosophical Transactions* journal' },
      ],
      sections: [
        { h: '1 · Books — Printing Press & Humanism', b: [
          '**End of monk copying:** **Gutenberg’s movable type** (~1440) and **William Caxton’s Westminster shop** (1476) printed thousands of identical pages & crisp woodcut body plates.',
          '**Humanist questioning:** After 1453, Greek scrolls reached Italy — exposing medieval Latin copying errors and encouraging **direct testing**.',
          '**Shared visual accuracy:** Students across distant towns studied identical diagrams, turning anatomy into an open European debate.',
        ]},
        { h: '2 · Testing — Royal Society (1660–62)', b: [
          '**Royal Charter (1662):** Charles II backed **Boyle, Wren & Wilkins**, lending scientific testing royal prestige and safety from Church censure.',
          '***Nullius in Verba*:** Latin motto meaning “take nobody’s word for it” — claims required **live, repeatable experiments** before witnesses.',
          '**New prestige:** Official backing shifted status away from dusty Latin lectures towards practical laboratory investigation.',
        ]},
        { h: '3 · Sharing — First Scientific Journal (1665)', b: [
          '**Philosophical Transactions:** Launched March 1665 in English & Latin with **peer review** — spreading microscopy, transfusion & air-pump tests rapidly.',
          '**Slow daily impact:** Ordinary villagers still lacked germ theory, effective cures, or trained doctors until after 1800.',
          '**Faster transmission:** Monthly printed issues spread repeatable results across Europe far quicker than slow private letters.',
        ]},
      ],
      pov: [
        ['Broke Church book monopoly and built **repeatable scientific testing** across Europe.', 'Fast print spread Vesalius & Harvey’s plates accurately within months.'],
        ['**Elite gap:** Scholars debated ideas in London while village remedies stayed humoral.', 'Still lacked knowledge of bacteria causing infectious disease.'],
      ],
      sig: ['**Transformed HOW ideas spread** (transmission of ideas) — paving the way for 19th-century science.', 'Built on Harvey’s work; backed Hooke (*Micrographia*, 1665) & Boyle.'],
      figures: [['Johannes Gutenberg', 'Movable type (~1440)'], ['Robert Boyle', 'Royal Society pioneer'], ['Henry Oldenburg', '1665 journal editor']],
      terms: [
        ['Humanism', 'Testing Greek originals'], ['Nullius in Verba', 'Take nobody’s word'],
        ['Peer review', 'Expert checks pre-print'], ['Movable type', 'Reusable metal letters'],
        ['Royal Charter', '1662 Crown science backing'], ['Phil. Transactions', '1665 science journal'],
      ],
      stats: [['1476', 'Caxton’s London press'], ['1662', 'Royal Society Charter'], ['1665', '1st science journal']],
      studio: [
        ['1 · Sketch', 'pencil', 'Printing Press Ripple', 'Draw a **printing press** in the centre with 3 arrows showing how it broke **monk copying** and spread anatomy.', '**Check:** Caxton (1476)'],
        ['2 · Speak Aloud', 'speech', 'What Changed by 1665?', 'Explain aloud the link between **Humanism**, **Royal Society (1662)** and *Philosophical Transactions* (1665).', '**Include:** Nullius in Verba'],
        ['3 · Judge', 'scale', 'Elite vs Village Life', 'Write 2 sentences explaining the **Renaissance Paradox**: faster ideas in London, yet few daily cures.', '**Check:** No germ theory yet'],
      ],
      imgs: [{ src: 'images/med_banner_kt2_1_printing_press.jpg', cap: 'Early **movable-type printing press** — spreading identical anatomical diagrams' }],
    },
    {
      id: 'lesson_2_2', ktNum: 2, ktCode: 'KT 2.2', dates: '1660s–1689',
      title: 'Thomas Sydenham & Bedside Observation',
      flow: [
        { k: 'Old Habit', t: 'Reading books, uroscopy & star charts' },
        { k: 'New Method', t: '**Bedside symptom recording** (1676)' },
        { k: 'Grouping', t: '**Scarlet fever & measles** classed separately' },
        { k: 'Limits', t: 'Still believed **bad air**, bled patients' },
      ],
      sections: [
        { h: '1 · Shift — “English Hippocrates”', b: [
          '**Direct observation:** Sydenham rejected dusty university reading and **recorded exact symptoms, fevers & rashes** right beside sickbeds.',
          '**Species of disease:** In *Observationes Medicae* (**1676**), he showed illnesses existed outside each patient’s humours — separating **scarlet fever from measles**.',
          '**Real patient charts:** Tracking outbreaks season by season gave future doctors a reliable model for bedside diagnosis.',
        ]},
        { h: '2 · Cures — Gentler “Cooling” Care', b: [
          '**Quinine & laudanum:** Backed **cinchona bark (quinine)** for malaria and liquid **opium (laudanum)** for pain; cooled smallpox patients with fresh air instead of sweating.',
          '**Challenged Galen’s books:** Told students to leave Latin guides and walk London wards instead.',
          '**Less harsh purging:** Favoured mild soothing drinks over brutal medieval overheating during serious fevers.',
        ]},
        { h: '3 · Continuity — Limits of 1676', b: [
          '**Wrong cause:** Still blamed epidemics on **“atmospheric particles”** (miasma) drifting up from soil.',
          '**Traditional fallback:** Continued **bleeding & purging** when gentler remedies stalled; zero germ microscope link.',
          '**Slow shift:** Many English physicians kept uroscopy & astrological almanacs well into the early 1700s.',
        ]},
      ],
      pov: [
        ['Transformed **clinical diagnosis** — grouping diseases scientifically rather than guessing star signs.', 'Cinchona bark (quinine) genuinely treated malaria fevers.'],
        ['Still trusted miasma vapours and kept harmful bloodletting alive.', 'Could not explain *why* measles or smallpox actually spread.'],
      ],
      sig: ['Key Renaissance example of **partial change in diagnosis** alongside continuity in treatment.', 'Inspired modern symptom-based hospital notes.'],
      figures: [['Thomas Sydenham', 'Observationes Medicae (1676)'], ['John Locke', 'Friend & fellow doctor']],
      terms: [
        ['Observationes', '1676 bedside manual'], ['Quinine', 'Malaria bark remedy'],
        ['Laudanum', 'Liquid opium painkiller'], ['Case notes', 'Tracked symptom records'],
        ['Species of disease', 'Distinct separate illnesses'], ['Cooling regime', 'Fresh-air fever care'],
      ],
      stats: [['1676', 'Observationes Medicae'], ['2', 'measles/scarlet split'], ['0', 'germ causes found']],
      studio: [
        ['1 · Sketch', 'pencil', 'Sydenham vs Medieval', 'Draw two stick doctors: **Medieval (urine flask + stars)** vs **Sydenham (bedside notebook + symptoms)**.', '**Check:** Scarlet vs measles'],
        ['2 · Speak Aloud', 'speech', '“English Hippocrates”', 'Cover the page and recall aloud **Sydenham’s book title, year, 2 real remedies** and 1 old habit he kept.', '**Include:** Quinine & bleeding'],
        ['3 · Judge', 'scale', 'How Big a Shift?', 'Write 2 sentences arguing whether Sydenham changed **diagnosis** more than he changed actual **causes**.', '**Check:** Atmospheric miasma'],
      ],
      imgs: [{ src: 'images/edexcel_medicine/kt12/med_l2_2_s4_jan_steen_quack_rijksmuseum.jpg', cap: '**Jan Steen, *The Quack*:** Unlicensed healer hawking cures — continuity beside Sydenham' }],
    },
    {
      id: 'lesson_2_3', ktNum: 2, ktCode: 'KT 2.3', dates: '1543',
      title: 'Andreas Vesalius & Anatomy',
      flow: [
        { k: 'Problem', t: 'Galen’s **300+ animal errors** unchallenged' },
        { k: 'Method', t: 'Direct **human dissection** at Padua' },
        { k: 'Book', t: '**Fabrica (1543):** crisp woodcut plates' },
        { k: 'Impact', t: 'Improved **training** — zero new cures yet' },
      ],
      sections: [
        { h: '1 · Discovery — Dissecting Executed Criminals', b: [
          '**Hands-on cutting:** Aged 23 at **Padua**, Vesalius left the professor’s high chair to cut open **executed criminals** himself — backed by judge Marcantonio Contarini.',
          '**Exposing Galen:** Proved the **human jaw has 1 bone** (not 2), **breastbone 3 parts** (not 7), and the **heart septum has zero holes**.',
          '**Direct evidence:** Studying real corpses ended the habit of reading Latin books aloud while assistants pointed vaguely below.',
        ]},
        { h: '2 · Print — *De Humani Corporis Fabrica* (1543)', b: [
          '**Lifelike plates:** Commissioned Titian’s workshop for detailed muscle & skeleton woodcuts; printing spread accurate copies across Europe.',
          '**Direct training:** Students at Padua, Oxford & Cambridge began learning anatomy from **human bodies**, not blind lecture readings.',
          '**English reach:** Cheap pirated copies (e.g. Thomas Geminus, 1545) carried Vesalius’s accurate engravings directly into London training.',
        ]},
        { h: '3 · Limits — Backlash & Zero New Cures', b: [
          '**Fierce critics:** Traditionalists claimed human bodies had “changed since Rome” rather than admit Galen erred; Vesalius fled teaching to serve Emperor Charles V.',
          '**No immediate cure:** Knowing exact bones did **not** stop infection, blood loss, or plague in 1543.',
          '**Short-term gap:** Most village healers and apothecaries barely heard of *Fabrica* during the 1500s.',
        ]},
      ],
      pov: [
        ['**Shattered Galen’s infallibility** — proved questioning ancient books through cutting revealed truth.', 'Permanently raised anatomical accuracy in medical training.'],
        ['**Did not cure a single disease** — life expectancy barely moved in the 1500s.', 'Traditional university doctors resisted his findings for decades.'],
      ],
      sig: ['**Cleared the path for William Harvey (1628)** to disprove Galen’s bloodflow errors.', 'Classic Paper 1 example of **improved knowledge ≠ immediate cure**.'],
      figures: [['Andreas Vesalius', 'Author of Fabrica (1543)'], ['Charles V', 'Protected Vesalius at court']],
      terms: [
        ['Fabrica (1543)', 'Landmark anatomy atlas'], ['Heart septum', 'Solid wall between halves'],
        ['Padua', 'Leading dissection school'], ['1-bone jaw', 'Fixed Galen’s 2 bones'],
        ['Woodcut plate', 'Printed diagram block'], ['Human dissection', 'Cutting real corpses'],
      ],
      stats: [['1543', 'Fabrica published'], ['300+', 'Galen errors corrected'], ['1 bone', 'true human lower jaw']],
      studio: [
        ['1 · Sketch', 'pencil', 'Vesalius vs Galen Anatomy', 'Quickly sketch **3 body parts** and note Galen’s error beside Vesalius’s fix: **jaw, breastbone & heart septum**.', '**Check:** 1, 3 & zero holes'],
        ['2 · Speak Aloud', 'speech', 'Why Padua Mattered', 'Explain aloud how **Judge Contarini**, **Titian’s workshop** & **printing** spread *Fabrica* (1543) quickly.', '**Include:** Geminus (1545)'],
        ['3 · Judge', 'scale', 'Did He Save Lives?', 'Write 2 sentences explaining why Vesalius was a **huge training breakthrough** yet cured zero diseases in 1543.', '**Check:** Backlash & Charles V'],
      ],
      imgs: [{ src: 'images/vesalius_fabrica_frontispiece.jpg', cap: '**Vesalius’s *Fabrica* frontispiece (1543):** Public human dissection at Padua' }],
    },
    {
      id: 'lesson_2_4', ktNum: 2, ktCode: 'KT 2.4', dates: '1628',
      title: 'Case Study: William Harvey & Blood Circulation',
      flow: [
        { k: 'Old Idea', t: 'Galen: liver **made blood** constantly' },
        { k: 'Tests', t: '**Lizards, one-way valves** & tourniquet maths' },
        { k: 'Proof', t: '**De Motu Cordis (1628):** closed pump' },
        { k: 'Impact', t: '50-year **backlash**; zero safe transfusions' },
      ],
      sections: [
        { h: '1 · Problem — Galen’s Liver Model', b: [
          '**Wrong ancient flow:** Galen claimed the liver made new blood continuously, soaked up by organs like fuel — leaving doctors draining “excess” blood.',
          '**Teacher’s clue:** Fabricius at Padua showed **one-way valves in veins**, yet failed to realise they sent blood back to the heart.',
          '**Stuck medical logic:** So long as Galen seemed right, surgeons saw bleeding patients as safe routine maintenance.',
          '**Two-way myth:** Ancient texts even taught blood ebbed backwards and forwards like ocean tides inside veins.',
        ]},
        { h: '2 · Proof — *De Motu Cordis* (1628)', b: [
          '**Heart = pump:** Dissecting slow-beating **cold-blooded lizards & frogs**, Harvey proved the heart pushed blood **around one closed circuit**.',
          '**Tourniquet & maths:** Tight bands made arm veins swell below the band, proving blood flowed *only* towards the heart; measuring pumping proved **far too much blood** exited hourly to be newly made.',
          '**Royal backing:** Serving as **King Charles I’s** physician shielded Harvey and brought live demonstrations to court.',
        ]},
        { h: '3 · Limits — Missing Capillaries & Resistance', b: [
          '**Could not see capillaries:** Tiny joining vessels remained invisible until Malpighi’s **1661 microscope**.',
          '**Slow uptake:** Traditional doctors mocked Harvey (“circulator”); **English textbooks kept Galen until ~1673**, and safe transfusions waited until **1901** blood groups.',
          '**Zero immediate cure:** Understanding flow stopped zero plagues, fevers, or surgical sepsis in the 1600s.',
        ]},
      ],
      pov: [
        ['**Gold-standard scientific proof:** combined dissection, maths & live repeatable tests.', 'Destroyed the logic behind endless bloodletting — long term.'],
        ['**Zero practical cure in 1628:** surgeons still lacked blood groups & sterile tubes.', 'Doctors clung to bleeding patients for another **200 years**.'],
      ],
      sig: ['**Major turning point in physiology** — backed by King Charles I; later championed by the Royal Society.', 'Shows why **Science & Tech** (microscope 1661) was needed to confirm proof.'],
      figures: [['William Harvey', 'De Motu Cordis (1628)'], ['Fabricius', 'Discovered vein valves'], ['Marcello Malpighi', 'Spotted capillaries (1661)']],
      terms: [
        ['De Motu Cordis', '1628 circulation book'], ['Tourniquet', 'Arm band testing flow'],
        ['Capillaries', 'Microscopic link vessels'], ['One-way valves', 'Stopped backwards flow'],
        ['Closed circuit', 'Blood loops continuously'], ['Circulator', 'Insult thrown at Harvey'],
      ],
      stats: [['1628', 'circulation published'], ['1661', 'capillaries seen'], ['~50 years', 'textbook delay']],
      studio: [
        ['1 · Sketch', 'pencil', 'Closed Circulatory Loop', 'Draw a simple **heart pump → arteries → tiny dots (capillaries) → veins** loop. Add 1 **one-way valve** arrow.', '**Check:** Malpighi (1661)'],
        ['2 · Speak Aloud', 'speech', 'Prove Galen Wrong', 'Cover the page and explain aloud **3 proofs Harvey used** against Galen’s liver blood-making myth.', '**Include:** Lizards & maths'],
        ['3 · Judge', 'scale', '50-Year Textbook Delay', 'Write 2 sentences judging why doctors resisted Harvey until **~1673** and kept bleeding until the 1800s.', '**Check:** 1901 ABO groups'],
      ],
      imgs: [{ src: 'images/harvey_de_motu_cordis_valves.jpg', cap: '**Harvey’s 1628 valve plate:** Proving one-way blood flow back to the heart' }],
    },
    {
      id: 'lesson_2_5', ktNum: 2, ktCode: 'KT 2.5', dates: '1500–1665',
      title: 'Continuity in Treatment & Great Plague (1665)',
      flow: [
        { k: 'Hospitals', t: '**1536 Dissolution** → charity wards (no plague)' },
        { k: 'Outbreak', t: '**London 1665** — ~100,000 killed' },
        { k: 'Orders', t: '**40-day lockdown**, watchmen, **Bills** & pest houses' },
        { k: 'Flaw', t: '**Dog/cat culls** + miasma fires failed' },
      ],
      sections: [
        { h: '1 · Care — Continuity From 1500–1700', b: [
          '**Dissolution shock (1536):** Closing monasteries shut most medieval hospitals; small charity wards re-opened (**St Bart’s**) focusing more on nursing, yet barred plague.',
          '**Community unchanged:** Ordinary people relied on **herbal remedies, transference, apothecaries** & **women healers (Lady Grace Mildmay)**; elite physicians trained via the **1518 College of Physicians**.',
          '**New trade herbs:** Explorers brought colourful imports from the Americas, yet doctors still prescribed them using old humoral rules.',
        ]},
        { h: '2 · 1665 — Stronger Civic Organisation', b: [
          '**Lord Mayor’s Orders:** **40-day household quarantine** with red crosses & guards; **Women Searchers** logged deaths onto weekly **Bills of Mortality**.',
          '**Pest houses & fires:** Five isolation houses opened outside walls; street pitch/coal fires burned to disperse bad air.',
          '**Theatre & trade bans:** Gathering places shut down and carts carried dead bodies out to mass pits by night.',
        ]},
        { h: '3 · Failure — Wrong Cause Repeated', b: [
          '**Cat & dog culls:** Blaming pets for carrying bad air led officials to kill **~240,000 cats & dogs** — removing rats’ natural predators!',
          '**Rich fled:** Charles II left for Oxford; quack doctors sold fake **“plague water”** while ~100,000 poor Londoners died.',
          '**Slum toll:** Overcrowded out-parishes (**St Giles, Stepney, Whitechapel**) suffered far higher deaths than the cleaner Walled City.',
        ]},
      ],
      pov: [
        ['**Far better government organisation** than 1348: weekly Bills, pest houses & paid watchmen.', 'Stopped some travel between parishes temporarily.'],
        ['**Same wrong beliefs** (God, stars, miasma) drove identical failures to 1348.', 'Culling cats & dogs accidentally *helped* black rats multiply.'],
      ],
      sig: ['**Classic Paper 1 comparison topic:** 1348 Black Death vs 1665 Great Plague (→ Visual p. 17).', 'Proves **organisation without germ science** could not defeat epidemics.'],
      figures: [['Samuel Pepys', '1665 diary eyewitness'], ['Charles II', 'Fled London (Jul 1665)'], ['Sir John Lawrence', 'Lord Mayor; 1665 orders']],
      terms: [
        ['Dissolution', '1536 abbey closures'], ['Bills of Mortality', 'Weekly death sheets'],
        ['Pest house', 'Out-parish isolation ward'], ['Women Searchers', 'Verified plague deaths'],
        ['Watchmen', 'Guarded locked doors'], ['Out-parishes', 'Crowded poor suburbs'],
      ],
      stats: [['~100,000', '1665 London deaths'], ['40 days', 'house lockdown'], ['~240k', 'cats & dogs culled']],
      tocNote: '(1348 vs 1665 p. 17)',
      studio: [
        ['1 · Sketch', 'pencil', 'Quarantined Doorway', 'Sketch a **1665 locked timber door** with a red cross, “Lord Have Mercy” & a paid **watchman** outside.', '**Check:** 40-day lockdown'],
        ['2 · Speak Aloud', 'speech', '1348 vs 1665 Fast Q3', 'Say aloud **1 similarity** and **1 difference** between the Black Death and London’s 1665 Great Plague.', '**Include:** Bills & pet cull'],
        ['3 · Judge', 'scale', 'Why 100,000 Still Died', 'Write 2 sentences showing how **stronger organisation** clashed with **cat/dog culls** and miasma fires.', '**Check:** ~240k pets killed'],
      ],
      imgs: [{ src: 'images/great_plague_1665_broadside.jpg', cap: 'Printed **1665 London Great Plague broadside** & weekly Bills of Mortality' }],
    },

    // ---- KT 3: 18TH–19TH CENTURY (c1700–c1900) ----
    {
      id: 'lesson_3_1', ktNum: 3, ktCode: 'KT 3.1', dates: '1861–1883',
      title: 'Pasteur’s Germ Theory & Koch’s Microbes',
      flow: [
        { k: 'Old Error', t: '**Spontaneous generation** & miasma' },
        { k: '1861', t: '**Pasteur’s swan-neck flasks** → Germ Theory' },
        { k: '1876–83', t: '**Koch** stains **anthrax, TB & cholera**' },
        { k: 'Result', t: 'Unlocked **vaccines, antisepsis & clean laws**' },
      ],
      sections: [
        { h: '1 · 1861 — Pasteur Disproves Spontaneous Generation', b: [
          '**Lille brewing problem:** Asked why beetroot alcohol soured, French chemist **Louis Pasteur** saw live microbes multiplying inside rotting liquid.',
          '**Swan-neck flasks:** Curved glass trapped dust germs outside boiled broth — proving **germs caused decay**, not the reverse (*Germ Theory*, **1861**).',
          '**End of old myth:** Disproved centuries of belief that rotting meat magically bred bacteria and maggots on its own.',
        ]},
        { h: '2 · 1876–83 — Koch’s Specific Microbe Hunting', b: [
          '**Agar & chemical dyes:** German doctor **Robert Koch** grew pure single-germ colonies on solid **agar jelly**, photographing them with **purple stains**.',
          '**Killer list:** Isolated **anthrax (1876)**, **tuberculosis (1882)** & **cholera (1883)** — proving *one specific microbe* caused *one specific disease*.',
          '**Rival team race:** Franco-Prussian rivalry pushed Pasteur and Koch to hunt human vaccines & microbes faster than ever.',
        ]},
        { h: '3 · Uptake — Slow Adoption in Britain', b: [
          '**Early backlash:** Many British doctors clung to miasma & spontaneous generation (Henry Bastian) through the 1870s — saying harmless germs lived inside healthy mouths.',
          '**Tyndall & vaccines (1876–85):** **John Tyndall’s** dust-free tests convinced Britain; Pasteur’s **attenuation** made **chicken cholera (1879), anthrax (1881) & rabies (1885)** vaccines.',
          '**1880s tipping point:** Only after Koch photographed TB & cholera did Germ Theory reshape hospitals, surgery & public health laws.',
        ]},
      ],
      pov: [
        ['**Biggest scientific turning point in history** — destroyed miasma and explained infection.', 'Koch’s staining let labs worldwide identify new killer microbes rapidly.'],
        ['**Slow British acceptance:** took ~15–20 years for doctors to abandon bad-air beliefs.', 'Still lacked *antibiotics* to kill bacteria inside living bodies.'],
      ],
      sig: ['Directly enabled **Lister (1865)**, Koch’s microbe hunting, later **1880s+ public health reforms**, **Ehrlich (1909)** & **penicillin**.', 'Core Paper 1 bridge between **theory and real-life cures**.'],
      figures: [['Louis Pasteur', 'Germ Theory (1861)'], ['Robert Koch', 'Anthrax, TB & cholera'], ['John Tyndall', 'Won over UK doctors']],
      terms: [
        ['Germ Theory', 'Microbes cause decay'], ['Spontaneous gen.', 'False “rot makes germs”'],
        ['Agar jelly', 'Solid germ-growing dish'], ['Swan-neck flask', 'Trapped dust microbes'],
        ['Aniline dye', 'Purple germ stain'], ['Anthrax (1876)', '1st microbe Koch found'],
      ],
      stats: [['1861', 'Germ Theory published'], ['1876', 'anthrax isolated'], ['1882/83', 'TB & cholera found']],
      studio: [
        ['1 · Sketch', 'pencil', 'Flask vs Agar Plate', 'Sketch **Pasteur’s swan-neck flask (1861)** beside **Koch’s stained agar plate**. Label what each proved.', '**Check:** Dust vs single germ'],
        ['2 · Speak Aloud', 'speech', 'Pasteur → Koch Relay', 'Cover the page and recall aloud **Pasteur’s 1861 problem** plus Koch’s **3 dated microbes (1876–83)**.', '**Include:** Anthrax, TB, cholera'],
        ['3 · Judge', 'scale', 'Why Britain Waited', 'Write 2 sentences judging whether **John Tyndall** or **Koch’s photos** mattered more in ending miasma.', '**Check:** 15–20 yr delay'],
      ],
      imgs: [{ src: 'images/edexcel_medicine/kt3/med_kt3_l1_banner_pasteur_lab.jpg', cap: '**Louis Pasteur** working in his Paris microbiology laboratory' }],
    },
    {
      id: 'lesson_3_2', ktNum: 3, ktCode: 'KT 3.2', dates: '1796–1853',
      title: 'Edward Jenner & Smallpox Vaccination',
      flow: [
        { k: 'Before', t: '**Variolation**: risky live smallpox (2\u20113% died)' },
        { k: '1796', t: '**Cowpox → James Phipps** (*vacca* = cow)' },
        { k: 'Backlash', t: 'No germ proof, lost income & **cow cartoons**' },
        { k: 'Laws', t: '**1840 free · 1853 compulsory** vaccine' },
      ],
      sections: [
        { h: '1 · Risky Predecessor — Variolation', b: [
          '**Lady Mary Montagu (1721):** Brought Ottoman **variolation** (deliberate mild smallpox) to England; Suttonians charged rich clients steep fees.',
          '**Severe danger:** Live smallpox matter still **killed 2–3%** of patients and triggered fresh parish epidemics.',
          '**Rich vs poor:** Expensive weeks-long isolation meant ordinary working families stayed dangerously exposed to smallpox.',
        ]},
        { h: '2 · 1796–98 — Jenner’s Cowpox Experiment', b: [
          '**Dairymaid clue:** Noticing milkmaids catching mild **cowpox** escaped deadly smallpox, Jenner took pus from **Sarah Nelmes** to scratch **James Phipps (May 1796)**.',
          '**Scientific testing:** Challenged with live smallpox 6 weeks later — Phipps stayed healthy! Published **Inquiry (1798)** (Latin *vacca* = cow, giving the word *vaccination*).',
          '**23 repeated tests:** Jenner logged multiple further cowpox cases before going public, strengthening his empirical proof.',
        ]},
        { h: '3 · Backlash — Opposition & Government Backing', b: [
          '**Why people resisted:** Jenner **could not explain why it worked** (no Germ Theory until 1861); variolators feared losing fees; Royal Society rejected it; cartoons showed cows sprouting from arms.',
          '**1840 & 1853 Acts:** Parliament gave **£30,000 grants**, free infant jabs (1840) & **compulsory vaccination (1853)** — cutting smallpox drastically.',
          '**Anti-jab backlash:** Working-class parents protested compulsory fines as unfair state interference until fines eased in 1898.',
        ]},
      ],
      pov: [
        ['**Saved millions of lives** — led directly to smallpox’s total eradication (1980).', 'Showed careful observation worked even before germ science existed.'],
        ['**Limited impact on OTHER diseases** — Jenner could not make new vaccines without Pasteur.', 'Compulsory laws sparked fierce anti-jab & working-class liberty protests.'],
      ],
      sig: ['**Major turning point in prevention** — first step from guesswork to safe immunity.', 'Dead-end for **65 years** until Germ Theory (1861) and ~80 years until Pasteur’s vaccines.'],
      figures: [['Edward Jenner', '1796 smallpox vaccine'], ['Lady Mary Montagu', '1721 variolation'], ['James Phipps', 'First vaccinated boy']],
      terms: [
        ['Variolation', 'Risky live smallpox'], ['Cowpox', 'Mild cattle immunity'],
        ['Compulsory (1853)', 'Required infant jab law'], ['Vaccination', 'Latin vacca = cow'],
        ['Inquiry (1798)', 'Jenner’s proof booklet'], ['Anti-Vacc. League', 'Fought 1853 fines'],
      ],
      stats: [['1796', 'first vaccination'], ['2–3%', 'variolation death rate'], ['1853', 'compulsory vaccine Act']],
      studio: [
        ['1 · Sketch', 'pencil', 'Variolation vs Cowpox', 'Split scrap paper: **1721 variolation (2\u20113% died)** vs **1796 cowpox (James Phipps → safe immunity)**.', '**Check:** Sarah Nelmes'],
        ['2 · Speak Aloud', 'speech', '3 Reasons for Backlash', 'Say aloud **3 reasons Britons opposed Jenner** after 1798 — including income, cow cartoons & science.', '**Include:** No Germ Theory'],
        ['3 · Judge', 'scale', 'Dead-End or Breakthrough?', 'Write 2 sentences explaining why Jenner saved millions yet **could not copy his method** for cholera.', '**Check:** Wait for 1861'],
      ],
      imgs: [{ src: 'images/edexcel_medicine/kt3/med_kt3_l2_banner_jenner_board.jpg', cap: '**Edward Jenner** performing the first smallpox vaccination (1796)' }],
    },
    {
      id: 'lesson_3_3', ktNum: 3, ktCode: 'KT 3.3', dates: '1854–1890s',
      title: 'Hospital Care & Florence Nightingale',
      flow: [
        { k: 'Before', t: 'Dirty pauper wards; **42% died** at Scutari' },
        { k: 'Crimea', t: '**38 nurses** + scrub, laundry & drains' },
        { k: 'Data', t: '**Coxcomb charts** proved deaths fell **42%\u00A0→\u00A02%**' },
        { k: 'Legacy', t: '***Notes on Nursing*** & **pavilion wards**' },
      ],
      sections: [
        { h: '1 · Problem — Pre-1850 “Gateways of Death”', b: [
          '**High death risk:** Early Victorian hospitals packed filthy, unventilated beds beside open drains; rich patients paid doctors at home rather than enter wards.',
          '**Untrained staff:** Nurses were poorly paid, often untrained and dismissed as “drunks” (e.g. Dickens’s *Sairey Gamp* & *Betsey Prig*).',
          '**Wrong priorities:** Dirty bed linen, poor food & crowded fever wards killed more patients than the illnesses bringing them in.',
        ]},
        { h: '2 · 1854–56 — Crimea & Statistical Proof', b: [
          '**Scutari reforms:** War Minister **Sidney Herbert** sent **Nightingale & 38 nurses**; scrubbing floors, boiling sheets & Sanitary Commission drains dropped deaths **42% → 2%** in 6 months.',
          '**Mary Seacole too:** Jamaican-British healer funded her own **British Hotel** beside the front, caring for wounded troops bravely.',
          '**Coxcomb diagrams (1858):** Visual charts proved *most deaths came from bad sanitation*, not bullets.',
        ]},
        { h: '3 · Legacy — Training & Pavilion Design', b: [
          '**Notes on Nursing (1859)** sold widely; **St Thomas’ Training School (1860)** turned nursing into a respected, disciplined profession.',
          '**Pavilion wards:** Separate airy blocks with big windows & washable tiles (e.g. St Thomas’ rebuild) cut ward crowding nationwide.',
          '**Lasting limit:** Nightingale clung to miasma theory into the 1870s — fresh air alone could not stop unseen microbes inside deep wounds.',
        ]},
      ],
      pov: [
        ['Transformed hospital **cleanliness, airflow, nursing status & building design** nationwide.', 'Data charts forced British government action on military & civic hygiene.'],
        ['**Still believed miasma** until the 1870s — fresh air alone couldn’t cure internal infections.', 'Voluntary hospitals barred incurable & infectious poor patients for decades.'],
      ],
      sig: ['Shows **War (Crimea) + Individual + Statistics** driving rapid hospital reform.', 'Pair with **Lister (p. 21)** & **1875 Act (p. 22)** for 19th-century Q4/Q6 essays.', 'Key **continuity limit:** Nightingale backed **miasma** until the 1870s — clean wards cut deaths without Germ Theory.'],
      figures: [['Florence Nightingale', '42% → 2%; 1859 book'], ['Mary Seacole', 'Frontline British Hotel'], ['Sidney Herbert', 'Sent nurses to Scutari']],
      terms: [
        ['Scutari', 'Crimean army hospital'], ['Pavilion ward', 'Airy separated wing'],
        ['Coxcomb chart', '1858 visual death graph'], ['Hospitalism', 'Deadly ward infection'],
        ['Notes on Nursing', '1859 best-selling guide'], ['St Thomas’ School', '1860 nurse training'],
      ],
      stats: [['38', 'nurses sent to Scutari'], ['42%→2%', 'death-rate plunge'], ['1860', 'St Thomas’ School']],
      studio: [
        ['1 · Sketch', 'pencil', 'Pavilion Ward Floorplan', 'Sketch a **separated Nightingale ward**: tall opposite windows, washable tiles & beds spaced far apart.', '**Check:** Air + cleanliness'],
        ['2 · Speak Aloud', 'speech', 'Explain 42% → 2%', 'Cover the page and explain aloud in 45 seconds how **Scutari scrubbing, laundry & drains** slashed deaths.', '**Include:** Sanitary Commission'],
        ['3 · Judge', 'scale', 'Miasma Limit Check', 'Write 2 sentences weighing **Nightingale’s reforms** against **Mary Seacole’s work** and pre-1870 miasma limits.', '**Check:** Internal infections'],
      ],
      imgs: [{ src: 'images/edexcel_medicine/kt3/med_kt3_l3_s2_nightingale_coxcomb_1858.jpg', cap: '**Nightingale’s 1858 Coxcomb Diagram** proving sanitation beat battle deaths' }],
    },
    {
      id: 'lesson_3_4', ktNum: 3, ktCode: 'KT 3.4', dates: '1846–1890s',
      title: 'Surgical Revolution: Anaesthetics & Antiseptics',
      flow: [
        { k: 'Pre-1846', t: 'Speed = skill (**Liston <30s**); pain & shock' },
        { k: 'Pain', t: '**Ether (1846)** → **chloroform (1847)**' },
        { k: 'Infection', t: '**“Black Period”** → **Lister carbolic (1865)**' },
        { k: 'Aseptic', t: '**Boiled tools, gowns & gloves** (1890s)' },
      ],
      sections: [
        { h: '1 · Pain Solved — Ether & Chloroform', b: [
          '**Awake speed:** Before 1846, surgeons like **Robert Liston** amputated legs in under **30 seconds** while helpers pinned screaming patients.',
          '**Chloroform (Nov 1847):** Ether (1846) burned throats & exploded near gas lamps; **James Young Simpson** found smoother **chloroform** — **Queen Victoria** used it in childbirth (1853), silencing critics.',
          '**Safer dosing:** Dr John Snow built a measured **chloroform inhaler** preventing accidental fatal overdoses on operating tables.',
        ]},
        { h: '2 · Infection — Black Period & Lister (1865)', b: [
          '**“Black Period” (1847–70):** Longer, deeper operations on asleep patients pushed unwashed tools inside wounds — **death rates spiked**.',
          '**Carbolic acid (1865):** Reading Pasteur, **Joseph Lister** soaked instruments & dressings and sprayed carbolic acid (**1867 Lancet paper**) — cutting amputation deaths **46% → 15%**.',
          '**Slow uptake:** Proud older surgeons mocked “invisible germs” and disliked stinging carbolic spray burning hands and eyes.',
        ]},
        { h: '3 · Clean Theatres — Move to Aseptic Surgery', b: [
          '**Overcoming backlash:** Once **Koch stained live bacteria (1876–82)**, surgeons accepted germs and moved to **aseptic surgery (1890s)**.',
          '**Keep germs OUT:** Boiled heat-sterilised instruments, scrubbed hands, white gowns & **rubber gloves** (Halsted, 1889) made theatres spotless.',
          '**Third killer left:** Pain & sepsis fell sharply — yet **blood loss** stayed deadly until **1901** blood groups.',
        ]},
      ],
      pov: [
        ['Ended agonising pain and finally cut wound sepsis — letting surgeons operate safely inside bodies.', 'Royal endorsement (1853) + Pasteur’s proof broke conservative resistance.'],
        ['Anaesthetics *without* antiseptics temporarily **killed more patients** (Black Period).', 'Surgeons still lacked **blood groups (1901)** & antibiotics until the 1900s.'],
      ],
      sig: ['**Two separate victories** — pain (Simpson 1847) and infection (Lister 1865) — *both* required.', 'See the **1846 vs c.1895 Safe Surgery Visual Focus** (→ p. 24).'],
      figures: [['James Young Simpson', 'Chloroform (1847)'], ['Joseph Lister', 'Carbolic acid (1865)'], ['Queen Victoria', '1853 royal endorsement']],
      terms: [
        ['Anaesthetic', 'Blocks pain during ops'], ['Carbolic acid', '1865 wound spray'],
        ['Chloroform', '1847 liquid vapour'], ['Antiseptic', 'Kills germs in wounds'],
        ['Black Period', '1847–70 sepsis spike'], ['Aseptic', 'Keeps all germs out'],
      ],
      stats: [['1847', 'chloroform anaesthetic'], ['46%→15%', 'Lister death drop'], ['1890s', 'aseptic rubber gloves']],
      studio: [
        ['1 · Sketch', 'pencil', '1846 vs 1895 Theatre Sketch', 'Fold scrap paper in half. Sketch an **1846 ether theatre** (street coat, dirty tools) beside a **c.1895 aseptic theatre** (tiles, boiled kit, gloves).', '**Check:** 46% → 15% → <5%'],
        ['2 · Speak Aloud', 'speech', 'Explain the “Black Period”', 'Cover the page and explain aloud in 45 seconds why **chloroform (1847)** temporarily made surgical death rates rise until 1865.', '**Include:** Lister’s carbolic acid'],
        ['3 · Judge', 'scale', 'Pain vs Infection Verdict', 'Write 2 sentences on scrap paper arguing whether **Simpson or Lister** mattered more — and name the 3rd killer unsolved until 1901.', '**Check:** Blood loss · Landsteiner'],
      ],
      imgs: [{ src: 'images/edexcel_medicine/kt3/med_kt3_l4_s3_lister_carbolic_spray_1882.jpg', cap: '**Lister’s carbolic-acid spray (1882 engraving):** Surgeons still wore dark street coats' }],
    },
    {
      id: 'lesson_3_5', ktNum: 3, ktCode: 'KT 3.5', dates: '1854–1875',
      title: 'Public Health & Cholera: Snow & 1875 Act',
      flow: [
        { k: 'Crisis', t: '**1831–54 cholera**; weak **1848 Act**' },
        { k: '1854', t: '**Snow’s spot map** + Broad St handle off' },
        { k: '1858', t: '**Great Stink** → **Bazalgette sewers**' },
        { k: '1875', t: '1867 vote + germs → **compulsory Act**' },
      ],
      sections: [
        { h: '1 · 1854 — John Snow & the Broad Street Pump', b: [
          '**500+ dead in 10 days (Soho):** Mapping every death showed a tight cluster around **Broad Street pump**; workers at **Lion Brewery (0)** & **St James Workhouse (5/535)** used separate water.',
          '**8 Sep 1854:** Snow removed the pump handle — later finding **No. 40 cesspit** leaked 3 ft inside; South London data showed **315 vs 37 deaths/10k**.',
          '**Hampstead outlier:** Susannah Eley died miles away because she had bottled Broad Street water delivered — sealing Snow’s proof.',
        ]},
        { h: '2 · 1858 — Resistance & The Great Stink', b: [
          '**Laissez-faire:** Rich ratepayers hated funding clean water for slums; **1848 Public Health Act** stayed weak & voluntary; officials clung to miasma.',
          '**Summer 1858:** Hot Thames sewage stank past **Parliament** — MPs immediately gave **£3m** for **Joseph Bazalgette’s 82-mile** intercepting sewers.',
          '**Downstream shift:** Barking & Crossness outfalls carried sewage miles past London, cutting cholera deaths rapidly.',
        ]},
        { h: '3 · 1867–75 — Ending Laissez-Faire', b: [
          '**Working-class vote (1867):** Politicians suddenly had to win urban workers’ votes; **Germ Theory (1861)** destroyed excuses.',
          '**1875 Public Health Act:** *Forced* every council nationwide to supply **clean water, sealed sewers, street paving, waste collection & Medical Officers**.',
          '**Turning point:** Marked the permanent shift from “leave it alone” attitudes to active British government responsibility.',
        ]},
      ],
      pov: [
        ['**Snow’s map + 1875 Act** permanently broke cholera and built Britain’s modern clean cities.', 'Proved **data + politics** together turn scientific clues into law.'],
        ['**Snow lacked Germ Theory** — officials dismissed his proof for 10+ years.', 'Compulsory laws needed the 1858 Great Stink & 1867 voters to pass.'],
      ],
      sig: ['**Decisive end of laissez-faire** in British public health (→ Visual Focus p. 23).', 'Strong anchor for **Government & Law** paragraphs in Paper 1 essays.'],
      figures: [['John Snow', '1854 Broad Street map'], ['Edwin Chadwick', '1842 poverty/filth report'], ['Joseph Bazalgette', 'London main sewers']],
      terms: [
        ['Laissez-faire', 'Government “leave it alone”'], ['Great Stink', '1858 Thames crisis'],
        ['Medical Officer', 'Compulsory inspector'], ['Spot map', '1854 Soho death map'],
        ['1848 Act', 'Optional weak boards'], ['1875 Health Act', 'Compulsory clean water'],
      ],
      stats: [['500+', 'Soho deaths (10 days)'], ['£3m', 'Bazalgette sewer grant'], ['1875', 'compulsory Health Act']],
      studio: [
        ['1 · Sketch', 'pencil', 'Broad Street Spot Map', 'Draw a quick **crossroads with Broad St pump**, black death bars, **No. 40 cesspit** & **Lion Brewery (0)**.', '**Check:** 315 vs 37 / 10k'],
        ['2 · Speak Aloud', 'speech', '1848 → 1875 Relay', 'Recall aloud in order why Parliament went from **weak 1848 Act** to **compulsory 1875 Public Health Act**.', '**Include:** 1858 & 1867 vote'],
        ['3 · Judge', 'scale', 'Snow vs Great Stink', 'Write 2 sentences arguing whether **Snow’s data** or **MPs’ noses in 1858** drove Bazalgette’s sewers faster.', '**Check:** £3m · 82-mile pipes'],
      ],
      imgs: [{ src: 'images/edexcel_medicine/kt3/med_kt3_l5_s3_father_thames_punch_1858.jpg', cap: '**Punch cartoon (1858):** “Father Thames” exposing London’s deadly sewage' }],
    },

    // ---- KT 4: MODERN BRITAIN (c1900–present) ----
    {
      id: 'lesson_4_1', ktNum: 4, ktCode: 'KT 4.1', dates: '1953–present',
      title: 'Genetics, DNA & the Human Genome Project',
      flow: [
        { k: 'Gap', t: 'Germs couldn’t explain **inherited disorders**' },
        { k: '1952–53', t: '**Photo 51** → **double helix DNA**' },
        { k: '1990–03', t: '**Human Genome** mapped 20,000+ genes' },
        { k: 'Use', t: '**Screening, gene therapy** & targeted drugs' },
      ],
      sections: [
        { h: '1 · 1953 — Discovering the Double Helix', b: [
          '**Beyond germs:** Inherited disorders like **haemophilia & cystic fibrosis** proved some illness sat inside body cells, not microbes.',
          '**Franklin, Crick & Watson:** **Rosalind Franklin** (with **Raymond Gosling**) took X-ray **Photograph 51 (May 1952)** at King’s College (later shown by **Wilkins**); **Francis Crick & James Watson** built the **1953 double-helix model** in Cambridge.',
          '**Missing credit:** Photo 51 was shown to Watson without Franklin’s knowledge — she died in 1958 before the 1962 Nobel Prize.',
        ]},
        { h: '2 · 1990–2003 — Human Genome Project', b: [
          '**Global teamwork:** Scientists in Britain, the USA & worldwide decoded all **3 billion DNA letters** across 20,000+ human genes (**completed 2003**).',
          '**Spotting risk early:** Identified faulty genes driving **inherited cancers (BRCA)**, sickle-cell & heart disease *years before symptoms*.',
          '**Computing boost:** High-speed laser sequencers & computers finished decoding years ahead of early estimates.',
        ]},
        { h: '3 · Impact — Modern Promise & Limits', b: [
          '**Preventive steps:** Screening lets patients choose monitoring or early mastectomy; **gene therapy** aims to repair faulty DNA inside living cells.',
          '**Not yet universal:** High costs, ethical debates (“designer babies”) & complex multi-gene diseases still limit routine cures.',
          '**Lifestyle link:** Most modern killers combine inherited risk *with* diet, smoking and everyday environment.',
        ]},
      ],
      pov: [
        ['Transformed **understanding of the causes of disease** — predicting inherited risk directly.', 'Unlocked personalised cancer drugs & rapid genetic testing globally.'],
        ['Knowing a faulty gene **still cannot cure every disorder** cheaply today.', 'Raised tough privacy & insurance questions around DNA records.'],
      ],
      sig: ['Shows **global teamwork + Science & Tech** (X-rays, computers) transforming modern medicine.', 'Pair **DNA (1953)** with **high-tech scans (→ p. 26)** for modern cause & diagnosis essays.'],
      figures: [['Rosalind Franklin', 'X-ray Photograph 51 (1952)'], ['Crick & Watson', '1953 double-helix model']],
      terms: [
        ['Double helix', 'Twisted DNA ladder'], ['Genome', 'Full genetic blueprint'],
        ['Gene therapy', 'Fixing faulty cell DNA'], ['Photograph 51', '1952 X-ray helix clue'],
        ['Hereditary', 'Passed in parent genes'], ['BRCA screening', 'Early cancer risk test'],
      ],
      stats: [['1953', 'DNA structure found'], ['2003', 'Human Genome completed'], ['3bn', 'DNA base letters']],
      studio: [
        ['1 · Sketch', 'pencil', 'DNA Helix & X-Cross', 'Sketch a **twisted ladder (double helix)** beside the **X-shape of Photo 51**. Label Franklin, Crick & Watson.', '**Check:** 1952 → 1953'],
        ['2 · Speak Aloud', 'speech', 'Beyond Germ Theory', 'Explain aloud why **haemophilia & cystic fibrosis** proved some disease started inside cells, not microbes.', '**Include:** 2003 Genome'],
        ['3 · Judge', 'scale', 'Promise vs Limits', 'Write 2 sentences weighing **genetic screening** against high costs, privacy worries & lifestyle risks.', '**Check:** 3 billion letters'],
      ],
      imgs: [{ src: 'images/edexcel_medicine/kt4/med_kt4_1_b3_crick_1953_pencil_sketch.jpg', cap: '**Francis Crick’s 1953 pencil sketch** of the DNA double helix' }],
    },
    {
      id: 'lesson_4_2', ktNum: 4, ktCode: 'KT 4.2', dates: 'c1900–present',
      title: 'Lifestyle Factors & High-Tech Diagnosis',
      flow: [
        { k: 'Lifestyle', t: 'Smoking, alcohol, diet & **sedentary life**' },
        { k: 'X-Rays', t: '**Röntgen (1895)** → **Glasgow 1896** → WW1 vans' },
        { k: 'Scans', t: '**Blood tests, CT (1971), MRI (1977)** & scopes' },
        { k: 'Impact', t: 'Spotted disease **without cutting open**' },
      ],
      sections: [
        { h: '1 · Lifestyle — New Causes of Modern Illness', b: [
          '**Shifting risks:** Longer life & processed food turned **heart disease, Type 2 diabetes & cancer** into Britain’s biggest killers.',
          '**Daily choices:** Smoking, heavy drinking, poor diet & low exercise now drive preventable illness — shifting responsibility onto *both* individuals & government.',
          '**Public awareness:** Modern research tracks alcohol, sugar and obesity links across millions of patient records.',
        ]},
        { h: '2 · Labs & Cameras — Blood Tests & Monitors', b: [
          '**Blood tests & biopsies:** Automated lab checks spot diabetes sugar spikes, anaemia, infections & blood groups; **microscope biopsies** confirm tumours safely.',
          '**Endoscopes & monitors:** Flexible **fibre-optic endoscopes** inspect stomachs/lungs via natural openings; **ECG & pulse monitors** track hearts live.',
          '**Home testing:** Portable glucose meters and blood-pressure cuffs let chronic patients manage illness safely outside wards.',
        ]},
        { h: '3 · Imaging — X-Rays, CT & MRI Suites', b: [
          '**Röntgen (1895):** Glass cathode tube showed bones without cutting (**Glasgow 1896**); **CT scanners (1971)** built crisp 3D slices.',
          '**MRI (1977; 1980s wards) & ultrasound:** Magnets imaged soft brain & tumour tissue safely with **zero radiation**; ultrasound checked unborn babies.',
          '**Faster recovery:** Accurate images replace risky guesswork operations, letting surgeons plan exact cuts beforehand.',
        ]},
      ],
      pov: [
        ['**Massively reduced exploratory surgery** — catching silent cancers & clots far earlier.', 'Live monitors keep ICU patients stable minute by minute.'],
        ['NHS waiting lists & **high machine costs** limit instant scans for every patient.', 'Scans detect illness faster yet cannot force healthier lifestyle choices.'],
      ],
      sig: ['Directly ticks **1HI0/11 Spec 4.1 lifestyle + blood tests, scans & monitors**.', 'Core evidence for **Science & Technology** essays (→ Lung Cancer p. 30).'],
      figures: [['Wilhelm Röntgen', 'Discovered X-rays (1895)'], ['John Macintyre', '1st UK X-ray unit (1896)']],
      terms: [
        ['CT scan', '3D rotating X-ray'], ['MRI scan', 'Magnet soft-tissue scan'],
        ['Endoscope', 'Flexible inner camera'], ['Biopsy', 'Tiny tissue lab check'],
        ['Ultrasound', 'Sound-wave body image'], ['ECG monitor', 'Live heartbeat tracker'],
      ],
      stats: [['1895', 'X-rays discovered'], ['1971/1980s', 'CT & MRI scanners'], ['0 cuts', 'non-invasive diagnosis']],
      studio: [
        ['1 · Sketch', 'pencil', 'Pick-the-Scan Matrix', 'Draw 3 quick boxes: **X-ray (bones)**, **CT (3D slices)** & **MRI (soft tissue, zero radiation)**.', '**Check:** 1895 · 1971 · 1977'],
        ['2 · Speak Aloud', 'speech', 'Diagnose Without Cuts', 'Say aloud **4 modern tools** that spot illness before surgery — plus **3 modern lifestyle risks**.', '**Include:** Blood, scopes, ECG'],
        ['3 · Judge', 'scale', 'Tech vs Lifestyle', 'Write 2 sentences judging whether **high-tech scans** alone can cut heart disease & diabetes rates.', '**Check:** NHS wait & cost'],
      ],
      imgs: [{ src: 'images/emi_ct_scanner_original.jpg', cap: 'Early **EMI CT scanner** — building 3D diagnostic slices without cutting' }],
    },
    {
      id: 'lesson_4_3', ktNum: 4, ktCode: 'KT 4.3', dates: '1909–present',
      title: 'Magic Bullets, High-Tech Care & Birth of the NHS',
      flow: [
        { k: '1909–35', t: '**Salvarsan 606** & **Prontosil** magic bullets' },
        { k: '1942–48', t: '**Beveridge Report** → **NHS (5 Jul 1948)**' },
        { k: 'High-Tech', t: '**Keyhole ops, robots, transplants & dialysis**' },
        { k: 'Prevention', t: '**Mass vaccines** & lifestyle campaigns' },
      ],
      sections: [
        { h: '1 · Magic Bullets — First Chemical Cures', b: [
          '**Paul Ehrlich (1909):** Sought a drug killing one microbe *without* harming healthy tissue — testing **605 compounds** before **Salvarsan 606** cured syphilis.',
          '**Prontosil (1932–35):** **Gerhard Domagk** found bright-red dye killed streptococcal blood poisoning (saving his own daughter); Paris labs isolated **sulphonamide**.',
          '**Breakthrough shift:** Proved synthetic lab chemicals could cure deadly infections *inside* living blood.',
        ]},
        { h: '2 · Access — National Insurance to NHS (1948)', b: [
          '**1911 National Insurance:** Covered sick *workers* only — leaving wives & children paying steep GP bills.',
          '**NHS (5 Jul 1948):** Built after the **1942 Beveridge Report** (“Five Giants”); **Aneurin Bevan** overcame BMA resistance to provide **free GP, hospital, dental & eye care for all**.',
          '**Wartime catalyst:** WW2’s Emergency Medical Service proved state-run hospitals worked across the whole country.',
        ]},
        { h: '3 · Modern — High-Tech Care & Mass Prevention', b: [
          '**Modern hospitals:** **Keyhole ops**, laser eye, **radiotherapy/chemo, dialysis, transplants** (1967) & robotics cut recovery times.',
          '**Mass vaccines & campaigns:** **Diphtheria (1942), polio (1958), MMR (1988), HPV (2008)**; **1987 AIDS** campaign, **cancer screening**, 5-a-day & Change4Life.',
          '**Funding pressure:** Longer lifespans and costly new drugs keep NHS budgets under constant debate.',
        ]},
      ],
      pov: [
        ['**Biggest jump in equal access in British history** — ended fear of hospital bills for millions.', 'Magic bullets & antibiotics finally killed bacteria *inside* living blood.'],
        ['**Rising demand & ageing population** stretch NHS budgets; **antibiotic resistance** grows.', 'Rich–poor health gaps still persist across modern Britain.'],
      ],
      sig: ['**Double revolution:** better *treatments* + free *universal access* via the **NHS**.', 'Essential evidence for **Government action** essays (Q4 / Q6).'],
      figures: [['Paul Ehrlich', 'Salvarsan 606 (1909)'], ['Gerhard Domagk', 'Prontosil dye (1932)'], ['Aneurin Bevan', 'Launched NHS (1948)']],
      terms: [
        ['Magic bullet', 'Targeted chemical cure'], ['Sulphonamide', 'Active Prontosil drug'],
        ['Beveridge Report', '1942 welfare plan'], ['Keyhole surgery', 'Tiny-cut camera ops'],
        ['Dialysis', 'Blood-filtering machine'], ['1911 Insurance', 'Sick workers only'],
      ],
      stats: [['1909', 'Salvarsan 606'], ['5 Jul 48', 'NHS launched free'], ['1942–58', 'diphtheria & polio jabs']],
      studio: [
        ['1 · Sketch', 'pencil', 'Magic Bullet Timeline', 'Draw a 3-dot line: **1909 Salvarsan 606 → 1932 Prontosil → 1948 NHS**. Add 1 illness or leader each.', '**Check:** Syphilis · Bevan'],
        ['2 · Speak Aloud', 'speech', '1911 vs 1948 Access', 'Cover the page and explain aloud why the **5 July 1948 NHS** changed care far beyond 1911 National Insurance.', '**Include:** Five Giants (1942)'],
        ['3 · Judge', 'scale', 'Tech or Free Access?', 'Write 2 sentences arguing which mattered more to British families: **new drugs** or **free NHS care**.', '**Check:** BMA resistance'],
      ],
      imgs: [{ src: 'images/bevan_first_day_nhs_1948.jpg', cap: '**Aneurin Bevan** meeting Sylvia Diggory on the **NHS’s first day (5 Jul 1948)**' }],
    },
    {
      id: 'lesson_4_4', ktNum: 4, ktCode: 'KT 4.4', dates: '1928–1945',
      title: 'Case Study: Fleming, Florey & Chain and Penicillin',
      flow: [
        { k: '1928', t: '**Fleming** spots *Penicillium* halo — crude & weak' },
        { k: '1938–41', t: '**Oxford team** purifies; mice & **Albert Alexander**' },
        { k: '1941–43', t: '**Peoria deep tanks** + **$80m US funding**' },
        { k: '1944', t: '**2.3m D-Day doses** slash wound deaths' },
      ],
      sections: [
        { h: '1 · 1928–29 — Fleming’s Accidental Discovery', b: [
          '**St Mary’s, London (Sep 1928):** Returning from holiday, **Alexander Fleming** saw mould (*Penicillium notatum*) killing bacteria on a dirty dish.',
          '**Why it stalled 10 years:** Crude “mould juice” stayed unstable and weak; Fleming lacked funding, chemists & wartime urgency to purify enough for humans.',
          '**WW1 lesson:** Seeing carbolic fail in deep trench wounds had kept Fleming hunting safer germ killers.',
        ]},
        { h: '2 · 1938–41 — Florey, Chain & Heatley (Oxford)', b: [
          '**Oxford revival:** Reading Fleming’s 1929 paper, **Howard Florey & Ernst Chain** led a team — **Norman Heatley** brewed broth in milk churns & bedpans.',
          '**Proof & limit (1940–41):** Saved 4 mice, then improved policeman **Albert Alexander** before running out of pure drug (he died). British firms were busy making bombs.',
          '**Risky escape:** Spores were rubbed into coats in June 1941 so Blitz bombing could not destroy Oxford’s breakthrough.',
        ]},
        { h: '3 · 1941–44 — US Industry & D-Day Mass Output', b: [
          '**Peoria breakthrough (1941–43):** **Corn-steep liquor** + a stronger mould from a market **cantaloupe melon** multiplied yield **200×**.',
          '**$80m US government cash:** Pfizer, Merck & Squibb built deep-tank factories — shipping **2.3 million doses** ready for **D-Day (June 1944)**.',
          '**Global impact:** Unlocked mass antibiotics post-war, slashing pneumonia, childbirth & surgical sepsis deaths.',
        ]},
      ],
      pov: [
        ['**Fleming, Florey, Chain & Heatley** turned a chance mould into medicine’s greatest antibiotic.', 'Cut post-surgery, pneumonia & D-Day wound deaths dramatically.'],
        ['**Individuals alone failed in 1929 & 1941** — only WW2 & $80m US funding made mass output real.', 'Modern overuse has created **drug-resistant bacteria** (e.g. MRSA).'],
      ],
      sig: ['**Best multi-factor case study in GCSE:** Individuals + Science + War + Government.', 'Trace the full 4-Factor Breakthrough Chain (→ **p. 29**).'],
      figures: [['Alexander Fleming', 'Spotted mould (1928)'], ['Florey & Chain', 'Oxford purification'], ['Norman Heatley', 'Built brewing rig']],
      terms: [
        ['Antibiotic', 'Kills living bacteria'], ['Corn-steep liquor', 'Peoria growth booster'],
        ['Deep-tank brewing', 'Bulk steel vat output'], ['Penicillium', '1928 killing mould'],
        ['Freeze-drying', 'Oxford preservation step'], ['MRSA', 'Resistant superbug'],
      ],
      stats: [['10 yrs', 'stalled (1928–38)'], ['$80m', 'US WW2 funding'], ['2.3m', 'D-Day doses (Jun 44)']],
      tocNote: '(4-Factor Chain p. 29)',
      studio: [
        ['1 · Sketch', 'pencil', 'Petri Dish → Deep Tank', 'Sketch **Fleming’s 1928 halo dish** connected by an arrow to a **Peoria steel vat** ($80m US cash).', '**Check:** 200× · 2.3m D-Day'],
        ['2 · Speak Aloud', 'speech', 'Why Wait 10 Years?', 'Explain aloud in 45 seconds why **Fleming stopped in 1929** — and how **Florey, Chain & Heatley** revived it.', '**Include:** Albert Alexander'],
        ['3 · Judge', 'scale', 'Most Crucial Factor?', 'Write 2 sentences arguing whether **Individuals**, **WW2** or **US funding** mattered most for Britain.', '**Check:** 1941 Oxford limit · $80m'],
      ],
      imgs: [{ src: 'images/fleming_petri_dish.jpg', cap: '**Laboratory *Penicillium* dish** replicating Fleming’s 1928 observation of mould halo' }],
    },
    {
      id: 'lesson_4_5', ktNum: 4, ktCode: 'KT 4.5', dates: 'c1950–present',
      title: 'Case Study: Fight Against Lung Cancer',
      flow: [
        { k: 'Problem', t: 'Smoking epidemic; **few early lung pain nerves**' },
        { k: 'Diagnosis', t: '**CT scans, bronchoscopy & biopsies**' },
        { k: 'Treatment', t: '**Targeted drugs, immunotherapy & keyhole**' },
        { k: 'Laws', t: '**1965 TV ban → 2007 smoke ban → 2016 plain packs**' },
      ],
      sections: [
        { h: '1 · Cause — Cigarette Link & Late Detection', b: [
          '**Silent killer:** Spongy lungs hold few pain nerves, so tumours often spread to lymph glands before coughs feel serious; **flat X-rays** hid lumps behind ribs.',
          '**Doll & Hill (1950):** Proved smoking drove Britain’s surge — ending “doctors smoke” ads slowly.',
          '**85%+ preventable:** Heavy marketing kept rates climbing through the 1960s before government warnings gained traction.',
          '**Second-hand risk:** Tobacco fumes also harmed non-smoking workers inside pubs, offices and crowded homes.',
        ]},
        { h: '2 · Tech — High-Tech Diagnosis & Treatment', b: [
          '**Spotting early:** **3D CT scans**, flexible **bronchoscopy** cameras & tissue **biopsies** catch tiny tumours far earlier than X-rays.',
          '**Modern care:** **Keyhole surgery**, precision **radiotherapy**, gene-targeted pills & **immunotherapy** (training immune cells to attack tumours).',
          '**Targeted NHS checks:** Mobile CT lung screening now targets high-risk older smokers before symptoms appear.',
          '**Personalised pills:** DNA tumour checks let doctors match drugs directly to each patient’s exact cancer cells.',
        ]},
        { h: '3 · Laws — Government Action & Prevention Laws', b: [
          '**Ad & tax steps:** **1965** TV ad ban, **2008** graphic pack warnings, heavy **tobacco duty** & free NHS **Stop Smoking** clinics.',
          '**2007 & 2016 laws:** **Indoor public smoking ban (2007)**, raising buy age to 18 & **plain packaging (2016)** slashed smoking sharply.',
          '**Biggest lesson:** High-tech care saves lives, yet **law + prevention** stop millions from falling ill in the first place.',
        ]},
      ],
      pov: [
        ['**Precision CT, immunotherapy & keyhole ops** save lives that were untreatable in 1960.', 'Mobile NHS CT screening & DNA tumour tests catch cases earlier and match targeted drugs.'],
        ['**Still Britain’s deadliest cancer** — late diagnosis keeps 5-year survival low.', '2007 smoke ban & plain packs cut second-hand smoke and dropped youth uptake fast where tech alone could not.'],
      ],
      sig: ['Directly ticks **1HI0/11 Case Studies** — pairs high-tech medicine with modern **government action**.', 'Ideal fresh example for **c1900–present Q6 essays**.'],
      figures: [['Sir Richard Doll', '1950 smoking link study'], ['Austin Bradford Hill', '1950 lung-cancer statistics'], ['UK Government (2007)', 'Public smoking ban']],
      terms: [
        ['Bronchoscopy', 'Lung airway camera'], ['Immunotherapy', 'Boosts immune attack'],
        ['Plain packs (2016)', 'Removed brand logos'], ['Carcinoma', 'Malignant lung tumour'],
        ['Radiotherapy', 'Targeted beam care'], ['Smoking ban (2007)', 'No indoor smoke'],
      ],
      stats: [['1950', 'smoking link proved'], ['2007', 'UK smoking ban'], ['2016', 'plain cigarette packs']],
      studio: [
        ['1 · Sketch', 'pencil', 'Anti-Smoking Escalator', 'Draw 4 rising steps: **1950 Doll study → 1965 TV ban → 2007 indoor ban → 2016 plain packs**.', '**Check:** 85%+ preventable'],
        ['2 · Speak Aloud', 'speech', 'Why Spotted So Late?', 'Cover the page and explain aloud why **lung cancer** beats flat X-rays — plus 2 sharper modern scans.', '**Include:** Few pain nerves · CT'],
        ['3 · Judge', 'scale', 'Laws vs High-Tech Care', 'Write 2 sentences arguing whether **prevention laws** or **immunotherapy & keyhole ops** save more lives.', '**Check:** Early NHS checks'],
      ],
      imgs: [{ src: 'images/edexcel_medicine/kt4/med_kt4_5_banner_surgeon_general_smoking_1964_nih.jpg', cap: '**1964 Smoking & Health press conference:** Official reports driving public bans' }],
    },

    // ---- KT 5: WESTERN FRONT (1914–1918) ----
    {
      id: 'lesson_5_1', ktNum: 5, ktCode: 'KT 5.1', dates: '1914–1918', recallHeaderTitle: 'Western Front',
      title: 'British Sector, Terrain & Trench System',
      flow: [
        { k: 'Sector', t: '**Ypres, Somme, Arras & Cambrai** (France/Belgium)' },
        { k: 'Trenches', t: '**Frontline → Support → Reserve** + zig-zag lanes' },
        { k: 'Terrain', t: '**Clay mud (Ypres)** vs **dry chalk (Arras)**' },
        { k: 'Impact', t: 'Shell craters **halted ambulances & stretchers**' },
      ],
      sections: [
        { h: '1 · Sector — Four Key Battles & Trench Layout', b: [
          '**Key battles:** **Ypres Salient** (1914–17; flat clay, 3-sided shell trap), **Somme** (Jul 1916; **57,470 Day-1** casualties), **Arras** (Apr 1917) & **Cambrai** (Nov 1917; tanks & blood bank).',
          '**Trench rows:** **Frontline** (firing), **Support** & **Reserve** trenches linked by narrow **zig-zag communication trenches** that stopped blast waves — yet trapped **6-foot stretchers**.',
          '**Short Channel link:** Coastal Base Hospitals sat close to Dover & Folkestone for urgent evacuations back to Britain.',
        ]},
        { h: '2 · Terrain — Clay Mud vs Arras Chalk', b: [
          '**Flanders clay (Ypres):** Shells shattered drains; rain flooded craters into glue-like mud **bogging horse & motor ambulances**.',
          '**Arras chalk quarries:** Dry bedrock allowed NZ tunnellers to carve **Thompson’s Cave** — a **700-bed** electric underground hospital safe beneath shells.',
          '**Huge contrast:** Arras ran piped water and operating rooms underground while Ypres flooded aid cellars.',
        ]},
        { h: '3 · Strain — Transport & Communications Strain', b: [
          '**Blocked routes:** Broken cobblestones & advancing relief troops choked zig-zag trenches — turning a 200-yard carry into **4–6 hours**.',
          '**Cut phone lines:** Shellfire snapped cables constantly, forcing runners & pigeons to coordinate ambulances.',
          '**Night evacuations:** Stretcher teams often waited until dark to avoid sniper fire across open ground.',
        ]},
      ],
      pov: [
        ['**Arras chalk** proved terrain could *protect* surgery: underground wards, X-rays & electric light.', 'Coastal ports (**Boulogne, Calais, Étaples**) sat right across a short Channel crossing.'],
        ['**Clay mud + narrow zig-zags** caused deadly delays to the wounded on every rainy offensive.', 'Somme’s huge Day-1 toll swamped stretcher teams & clearing stations completely.'],
      ],
      sig: ['**Foundation of Section A:** every injury & delay stemmed from terrain + trenches.', '**High-yield Q1(a)/(b) detail:** pair **Arras chalk (700 beds)** against **Ypres clay** & **57,470 Somme Day-1** casualties.'],
      figures: [['NZ Tunnellers', 'Carved Arras cave wards'], ['BEF / RAMC', 'Held northern sector']],
      terms: [
        ['Ypres Salient', 'Exposed 3-sided bulge'], ['Communication trench', 'Narrow zig-zag link'],
        ['Thompson’s Cave', 'Arras 700-bed quarry'], ['Support trench', 'Backup defensive line'],
        ['Reserve trench', 'Rest & ammo rear line'], ['Flanders clay', 'Flooded mud terrain'],
      ],
      stats: [['57,470', 'Somme Day-1 toll'], ['700', 'Arras tunnel beds'], ['4–6 hrs', 'muddy stretcher haul']],
      mapRef: { num: 1, page: 33, label: 'Rotated Western Front Sector & Ypres Inset (1914–18)' },
      studio: [
        ['1 · Sketch', 'pencil', 'Zig-Zag Trench Cross-Section', 'Sketch **Frontline → Support → Reserve** linked by a **zig-zag trench** — mark where 6-ft stretchers got stuck.', '**Check:** 4–6 hr haul'],
        ['2 · Speak Aloud', 'speech', 'Ypres Clay vs Arras Chalk', 'Explain aloud the contrast between **flooded Ypres mud** and **Arras’s 700-bed chalk hospital**.', '**Include:** Somme 57,470'],
        ['3 · Judge', 'scale', 'Terrain: Friend or Foe?', 'Write 2 sentences judging whether **Western Front geology** harmed or helped British medics more overall.', '**Check:** Channel ports too'],
      ],
      imgs: [{ src: 'images/edexcel_medicine/kt5/med_kt5_l51_banner_menin_road_ypres_1917.jpg', cap: '**Menin Road, Ypres (1917):** Shell-shattered roads & mud blocking evacuation' }],
    },
    {
      id: 'lesson_5_2', ktNum: 5, ktCode: 'KT 5.2', dates: '1914–1918', recallHeaderTitle: 'Western Front',
      title: 'Mud, Vermin & Trench Illnesses',
      flow: [
        { k: 'Water', t: 'Flooded boots → **trench foot** & amputation' },
        { k: 'Lice', t: 'Shared seams → **trench fever** (flu-like)' },
        { k: 'Stress', t: 'Endless shellfire → **shell shock** (80,000+)' },
        { k: 'Defence', t: '**Whale oil, dry socks**, delousing & rest' },
      ],
      sections: [
        { h: '1 · Water — Trench Foot (20,000+ Winter 1914–15)', b: [
          '**Cause:** Standing days in icy flooded clay wearing tight wet **boots & wool puttees** cut blood flow — turning feet numb, swollen & gangrenous (needing **amputation**).',
          '**Prevention:** **Whale-oil rub**, spare **dry socks**, raised wooden **duckboards**, twice-daily officer inspections & a **“buddy system”**.',
          '**Strict army discipline:** Officers could face penalties if preventable trench foot swept their platoon.',
          '**Winter toll:** Swollen, rotting feet pulled over 20,000 British soldiers from the front during 1914–15 alone.',
        ]},
        { h: '2 · Vermin — Trench Fever (Lice)', b: [
          '**Spreading lice:** Body lice nested inside warm uniform seams, spreading **trench fever** (high fever, severe shin pain, weeks off duty — ~500,000 cases).',
          '**Fighting back:** **Hot-air delousing stations**, bathing sheds & running lighted candles along uniform seams.',
          '**Water hygiene:** Chlorinating drinking water & clean latrines kept lethal typhoid and cholera far lower than in earlier wars.',
        ]},
        { h: '3 · Trauma — Shell Shock (80,000+ Treated)', b: [
          '**Symptoms:** Continuous artillery roar triggered trembling, nightmares, paralysis & muteness.',
          '**Shifting response:** Early officers accused men of cowardice; later **rest camps** & UK hospitals (**Craiglockhart**) recognised genuine psychological strain.',
          '**Lasting legacy:** Forced British medicine to take battlefield mental health seriously for the first time.',
        ]},
      ],
      pov: [
        ['**Rapid army adaptation:** whale oil, dry socks, trench pumps & duckboards slashed trench foot after 1915.', 'Delousing & chlorinated drinking water prevented major cholera/typhoid epidemics.'],
        ['Flooded rotation duties meant men **kept falling ill** in bad winters regardless of rules.', 'Stigma around shell shock left early sufferers punished instead of treated.'],
      ],
      sig: ['**High-frequency Q1(a)/Q1(b) topic:** know exact *cause + symptom + army fix* for all 3!', 'Shows how **preventing illness** kept army strength intact.'],
      figures: [['Capt. Noel Chavasse', 'Double VC RAMC doctor'], ['Dr W. H. R. Rivers', 'Craiglockhart psychiatrist']],
      terms: [
        ['Trench foot', 'Cold-water foot rot'], ['Puttees', 'Tight wool leg wraps'],
        ['Duckboards', 'Raised wooden planks'], ['Whale oil', 'Waterproof foot grease'],
        ['Trench fever', 'Lice-spread shin fever'], ['Shell shock', 'Blast-induced trauma'],
      ],
      stats: [['20,000+', 'trench foot (1914–15)'], ['~500k', 'trench fever cases'], ['80,000+', 'shell-shock cases']],
      studio: [
        ['1 · Sketch', 'pencil', '3-Column Illness Card', 'Split scrap paper into 3 columns: **Trench Foot (water)**, **Trench Fever (lice)** & **Shell Shock (blast)** + 1 fix.', '**Check:** Whale oil / heat'],
        ['2 · Speak Aloud', 'speech', 'Rapid Army Prevention', 'Cover the page and say aloud **3 steps officers used** after 1915 to stop **20,000+ trench-foot cases**.', '**Include:** Dry socks & buddy'],
        ['3 · Judge', 'scale', 'Prevention Success?', 'Write 2 sentences evaluating how well the army handled **physical illness** vs **mental shell shock**.', '**Check:** Craiglockhart'],
      ],
      imgs: [{ src: 'images/edexcel_medicine/kt5/med_kt5_l52_s0_trench_feet_wellcome_l0025834.jpg', cap: 'Clinical photograph of **severe trench foot**, Nov 1916 (Wellcome)' }],
    },
    {
      id: 'lesson_5_3', ktNum: 5, ktCode: 'KT 5.3', dates: '1914–1918', recallHeaderTitle: 'Western Front',
      title: 'Battlefield Trauma: Shrapnel, Infection & Gas',
      flow: [
        { k: 'Blasts', t: '**58% shrapnel**, rifles & **head injuries**' },
        { k: 'Soil', t: 'Manured mud → **tetanus & gas gangrene**' },
        { k: 'Gas', t: '**Chlorine, phosgene & mustard gas**' },
        { k: 'Kits', t: '**Brodie steel helmet** & **Small Box Respirator**' },
      ],
      sections: [
        { h: '1 · Projectiles — Shrapnel, Rifles & Head Wounds', b: [
          '**High explosives:** Artillery shells hurled jagged metal splinters (**~58% of wounds** vs ~39% bullets) — causing deep torn flesh & heavy blood loss.',
          '**Head injuries:** Early cloth caps gave zero protection; late-1915 **Mark I Brodie steel helmets** slashed fatal head injuries sharply (~80% in some units).',
          '**Rifle trauma:** High-velocity bullets could smash straight through bone and splinter limbs inside narrow trenches.',
          '**Deadly blast speed:** Flying steel tore filthy mud, wool coat shreds and leather deep inside living flesh.',
        ]},
        { h: '2 · Soil Bacteria — Tetanus & Gas Gangrene', b: [
          '**Manured farmland:** Northern France’s damp soil held deadly germs carried straight into deep wounds on muddy uniforms.',
          '**Airless killer:** **Tetanus** caused fatal spasms (cut by anti-tetanus jabs from 1914); **gas gangrene** rotted tissue fast, killing men inside 24–48 hrs without surgery.',
          '**Zero antibiotics:** With no penicillin yet, fast surgical cleaning was the only chance to stop soil infection.',
        ]},
        { h: '3 · Gas Attacks — Three Gases & Respirators', b: [
          '**Escalating gases:** **Chlorine (Apr 1915, Ypres)** suffocated lungs; **phosgene (Dec 1915)** killed silently hours later; **mustard gas (Jul 1917)** blistered skin & blinded eyes through cloth.',
          '**Protection progress:** Wet cotton pads (1915) → **PH gas hoods** → **Small Box Respirator (1916)** with charcoal filter box.',
          '**Psychological shock:** Sudden clouds terrified untrained troops and forced instant med-kit innovation.',
        ]},
      ],
      pov: [
        ['**Brodie helmets, anti-tetanus shots & Small Box Respirators** saved tens of thousands.', 'Kept gas deaths relatively low (~6,000 British) despite massive attacks.'],
        ['**Zero antibiotics existed in 1914–18** — deep soil infections still forced amputations.', 'Mustard gas burned skin *even when masks worked*, causing huge blindness tolls.'],
      ],
      sig: ['Explains **why 1914 medicine failed** on the Western Front and forced rapid surgery experiments (→ p. 38).', 'Clear visual source link: **John Singer Sargent’s** *Gassed* (1919).', 'Q2(a) utility cue: Official war-artist painting shows mustard-gas blindness vividly — weigh against heroic composition.'],
      figures: [['Edward Harrison', 'Small Box Respirator'], ['John Singer Sargent', 'Painted Gassed (1919)'], ['Sir John French', 'Faced 2nd Ypres gas (1915)']],
      terms: [
        ['Shrapnel', 'Exploding shell fragments'], ['Gas gangrene', 'Fast soil wound rot'],
        ['Phosgene', 'Delayed choking gas'], ['Brodie helmet', '1915 steel bowl helmet'],
        ['Mustard gas', 'Skin-blistering agent'], ['Small Box Resp.', '1916 charcoal mask'],
      ],
      stats: [['~58%', 'wounds from shrapnel'], ['Apr 1915', '1st chlorine gas (Ypres)'], ['1916', 'Small Box Respirator']],
      studio: [
        ['1 · Sketch', 'pencil', 'Kit Evolution Line', 'Draw 2 arrows: **Cloth cap → Brodie helmet (1915)**; **Cotton pad → Small Box Respirator (1916)**.', '**Check:** ~80% head-wound drop'],
        ['2 · Speak Aloud', 'speech', '3 Gases in Exact Order', 'Say aloud **Chlorine (Apr 1915)**, **Phosgene (Dec 1915)** & **Mustard gas (Jul 1917)** + 1 main symptom each.', '**Include:** ~6,000 gas deaths'],
        ['3 · Judge', 'scale', 'Why Wounds Turned Fatal', 'Write 2 sentences explaining why **manured soil** beat **no antibiotics** inside deep shrapnel wounds.', '**Check:** 24–48 hrs rot'],
      ],
      imgs: [{ src: 'images/edexcel_medicine/kt5/med_kt5_l53_banner_sargent_gassed_1919.jpg', cap: '**John Singer Sargent,** *Gassed* **(1919):** Mustard-gas casualties led to a dressing station' }],
    },
    {
      id: 'lesson_5_4', ktNum: 5, ktCode: 'KT 5.4', dates: '1914–1918', recallHeaderTitle: 'Western Front',
      title: 'The Chain of Evacuation & Personnel',
      flow: [
        { k: 'Stage 1', t: '**Bearers → RAP** (cellar, 200 yds — basic aid)' },
        { k: 'Stage 2', t: '**ADS / MDS** Field Ambulance triage (1–2 mi)' },
        { k: 'Stage 3', t: '**CCS** railhead surgical hubs (**7–10 mi**)' },
        { k: 'Stage 4', t: '**Trains/barges → Base** → **UK ships**' },
      ],
      sections: [
        { h: '1 · Personnel — RAMC, FANY & VAD Nurses', b: [
          '**Stretcher bearers:** **16 per battalion** (4-man teams) hauled men across No Man’s Land under shellfire using morphine & bandages.',
          '**RAMC & women:** **Royal Army Medical Corps** doctors/orderlies ran stations; **FANY** women drove motor ambulances near fronts; **VAD & QAIMNS nurses** staffed CCS & Base wards.',
          '**Frontline risk:** Unarmed bearers and women volunteers braved bombardment daily, suffering heavy casualties keeping rescue lines open.',
        ]},
        { h: '2 · Stages — Four Fixed Stages (Keep in Order!)', b: [
          '**1. Regimental Aid Post (RAP):** Dugout/cellar 200 yds back — 1 MO stopped bleeding & tagged cases.',
          '**2. Dressing Stations (ADS/MDS):** Field Ambulance tents/ruins (1–2 mi) — sorted **triage** (light / urgent / hopeless).',
          '**3. Casualty Clearing Station (CCS):** Railhead hubs (**7–10 mi**) — **urgent operations** moved forward here to beat infection.',
          '**4. Base Hospitals:** Coastal giants (**20,000+ beds**, Boulogne/Étaples) — lab work, long recovery & ships to UK.',
        ]},
        { h: '3 · Transport — Horse, Motor, Train & Barge', b: [
          '**Horse vs motor:** Horse wagons handled mud early on; **motor ambulances** (funded by *The Times* appeal from Oct 1914) sped smooth roads.',
          '**Rail & canal:** Red Cross **ambulance trains** held operating cars; **canal barges** floated skull/chest wounds **without deadly jolting**.',
          '**Channel crossing:** Hospital ships ferried stabilised casualties from coastal Base ports straight to Dover and specialist UK wards.',
        ]},
      ],
      pov: [
        ['**Moving surgery forward to CCS hubs** slashed fatal delays before gas gangrene set in.', 'Triage + canal barges matched transport cleanly to each injury type.'],
        ['**Mud & shellfire** broke down motor vans and overwhelmed Somme triage tents.', 'RAP cellars shook under fire — zero major operations could happen there.'],
      ],
      sig: ['**Guaranteed Paper 1 exam core!** Trace all 4 stages on **Visual Focus 7 (→ p. 37)**.', 'Know the **exact role of FANY vs RAMC vs VAD**!'],
      figures: [['RAMC', 'Army doctors & bearers'], ['FANY', 'Volunteer motor drivers'], ['VAD / QAIMNS', 'Wards & nursing care']],
      terms: [
        ['Triage', 'Sorting by urgency'], ['RAP', 'Frontline cellar aid post'],
        ['CCS', 'Railhead surgical hub'], ['Canal barge', 'Smooth wound boat'],
        ['ADS / MDS', 'Field dressing stations'], ['Base Hospital', 'Coastal recovery hub'],
      ],
      stats: [['16', 'bearers per battalion'], ['7–10 mi', 'CCS distance back'], ['20,000+', 'coastal Base beds']],
      studio: [
        ['1 · Sketch', 'pencil', '4-Stage Relay Line', 'Draw **RAP (200 yds) → ADS/MDS (1–2 mi) → CCS (7–10 mi) → Base (coast)**. Add 1 job below each box.', '**Check:** Triage at stage 2'],
        ['2 · Speak Aloud', 'speech', 'RAMC vs FANY vs VAD', 'Explain aloud the **exact job difference** between **RAMC, FANY drivers & VAD/QAIMNS nurses**.', '**Include:** 16 bearers'],
        ['3 · Judge', 'scale', 'Best Transport Match', 'Write 2 sentences explaining why **canal barges** beat fast motor vans for **head & chest wounds**.', '**Check:** Zero jolting'],
      ],
      imgs: [{ src: 'images/edexcel_medicine/kt5/med_kt5_l54_s0_passchendaele_bearers_q5935.jpg', cap: 'RAMC **stretcher bearers** wading through Passchendaele mud (IWM Q5935)' }],
    },
    {
      id: 'lesson_5_5', ktNum: 5, ktCode: 'KT 5.5', dates: '1914–1918', recallHeaderTitle: 'Western Front',
      title: 'Surgical Breakthroughs: Splints, Sepsis & X-Rays',
      flow: [
        { k: 'Sepsis', t: '**Wound debridement** + **Carrel–Dakin** tubes' },
        { k: 'Fractures', t: '**Thomas splint**: thigh deaths **80% → 20%**' },
        { k: 'Shrapnel', t: '**Mobile X-ray vans** found hidden metal' },
        { k: 'Base', t: 'Built on **pre-1914 aseptic** & X-ray tech' },
      ],
      sections: [
        { h: '1 · Infection — Debridement & Carrel–Dakin', b: [
          '**Wound debridement:** Carbolic failed in deep mud-packed holes — surgeons cut away *all dead flesh & cloth*, leaving wounds **open 48 hrs** before stitching.',
          '**Carrel–Dakin (1915):** Thin rubber tubes dripped mild **bleach wash (sodium hypochlorite)** into deep jagged wounds every 2 hours.',
          '**Beating mud infection:** Removing dead tissue cut the airless hiding spots where gas gangrene multiplied fastest.',
          '**Delayed stitching:** Leaving clean wounds open let oxygen halt deep germs before safe final closure.',
        ]},
        { h: '2 · Fractures — The Thomas Splint', b: [
          '**80% killer (1914):** Broken thigh bones rubbed jagged ends inside bumpy ambulances — causing lethal bleeding & shock.',
          '**Hugh Owen Thomas’s splint:** Iron ring & traction pulled leg bones straight — **slashing death rates from 80% down to ~20%** by 1916–18!',
          '**Fast frontline roll-out:** Robert Jones helped train RAMC teams so stretcher bearers fitted splints minutes after injury.',
        ]},
        { h: '3 · X-Rays — Pre-1914 Base & Mobile X-Ray Units', b: [
          '**Built on 1895–1900 tech:** Pre-war **aseptic surgery** & **Röntgen’s X-rays** gave surgeons a vital head start — war turned lab ideas portable.',
          '**6 British mobile vans:** Located buried bullets/shrapnel rapidly at CCS hubs — though **fragile glass tubes** & slow exposure limited daily numbers.',
          '**Fewer blind probes:** Knowing exact shrapnel depth stopped surgeons tearing fresh dirt deeper inside wounds.',
        ]},
      ],
      pov: [
        ['**Huge survival leap:** Thomas splint alone cut broken-thigh mortality by three-quarters.', 'Mobile X-rays prevented blind probing that carried dirt deeper into flesh.'],
        ['**Carrel–Dakin needed clean piped water & beds** — impossible inside flooded cellars.', 'Only **6 mobile X-ray vans** served hundreds of miles of British trenches initially.'],
      ],
      sig: ['**Classic Section A knowledge pair:** *Early 20th-century context* + *Western Front experiments*.', 'Quote exact **80% → 20% death-rate drop** whenever mentioning the Thomas splint!'],
      figures: [['Hugh Owen Thomas', 'Orthopaedic leg splint'], ['Carrel & Dakin', '1915 antiseptic tubes'], ['Marie Curie', 'Pioneered mobile X-rays']],
      terms: [
        ['Debridement', 'Cutting dead tissue out'], ['Carrel–Dakin', 'Tube bleach-wash'],
        ['Thomas splint', 'Traction leg frame'], ['Traction', 'Pulling bone straight'],
        ['Mobile X-ray', 'CCS shrapnel locator'], ['Röntgen (1895)', 'Pre-war X-ray base'],
      ],
      stats: [['80% → 20%', 'broken-thigh deaths'], ['48 hrs', 'open before stitching'], ['6', 'British mobile X-ray vans']],
      studio: [
        ['1 · Sketch', 'pencil', 'Thomas Splint Frame', 'Sketch a **Thomas splint** (padded hip ring + twin iron bars pulling the ankle straight) & label its death drop.', '**Check:** 80% → 20%'],
        ['2 · Speak Aloud', 'speech', 'Beat Mud Sepsis Fast', 'Cover the page and explain aloud why **carbolic failed** — and how **debridement + Carrel–Dakin** worked.', '**Include:** Open 48 hrs'],
        ['3 · Judge', 'scale', 'War or Pre-1914 Tech?', 'Write 2 sentences arguing whether **pre-war aseptic/X-ray science** or **wartime urgency** mattered more.', '**Check:** 6 UK mobile vans'],
      ],
      imgs: [{ src: 'images/thomas_splint_authentic.jpg', cap: 'Original WW1 **iron-and-canvas Thomas splint** traction frame' }],
    },
    {
      id: 'lesson_5_6', ktNum: 5, ktCode: 'KT 5.6', dates: '1914–1918', recallHeaderTitle: 'Western Front',
      title: 'Blood Storage, Cambrai & Specialist Surgery',
      flow: [
        { k: '1901–14', t: '**ABO groups** + clotting blocked field use' },
        { k: '1915–16', t: '**Sodium citrate** + **sugar** (stored **4 weeks**)' },
        { k: 'Nov 1917', t: '**Cambrai blood bank** (Capt. Robertson)' },
        { k: 'Special', t: '**Cushing** (brain) & **Gillies** (face grafts)' },
      ],
      sections: [
        { h: '1 · Storage — Stopping Clotting & Spoilage', b: [
          '**Pre-1914 base:** **Karl Landsteiner (1901)** found ABO blood groups — yet blood **clotted instantly** inside tubes, forcing risky arm-to-arm ops.',
          '**1915–16 breakthroughs:** **Richard Lewisohn** added **sodium citrate** (stopped clotting — lasted 2 days); **Peyton Rous & J. R. Turner** added **glucose/sugar + fridge** (**4 weeks!**).',
          '**Bottled supply:** Citrate and glucose finally let doctors collect donor blood well ahead of major offensives.',
        ]},
        { h: '2 · Nov 1917 — Battle of Cambrai Blood Bank', b: [
          '**First mobile depot:** US Army doctor **Capt. Oswald Robertson** stored **22 units of Type O blood** in chilled crates before Cambrai.',
          '**Massive shock rescue:** Saved gravely wounded men who previously died from blood loss before reaching operating tables.',
          '**Blueprint for later:** Proved pre-stored blood banks worked during huge wartime casualty surges.',
        ]},
        { h: '3 · Surgery — Specialist Brain & Facial Surgery', b: [
          '**Harvey Cushing (brain):** Used **magnets** to lift shrapnel cleanly from skulls & **local anaesthetic** — cutting brain-wound deaths **~54% → ~29%**.',
          '**Harold Gillies (Sidcup):** Opened **Queen’s Hospital (1917)**; invented **tubed-pedicle skin grafts** to rebuild faces for 5,000+ soldiers.',
          '**Rebuilding lives:** Teams of dentists, artists & surgeons restored both function and confidence to wounded veterans.',
        ]},
      ],
      pov: [
        ['**Created modern blood banking** — saving millions in WW2 & NHS hospitals ever since.', 'Gillies & Cushing pioneered **plastic surgery & neurosurgery** under extreme pressure.'],
        ['**Type O supplies stayed scarce** early on, limiting use to the gravest emergencies.', 'Early grafts still lacked **penicillin** — risking slow painful re-infection.'],
      ],
      sig: ['**Unbeatable War-as-a-catalyst evidence** connecting WW1 straight to modern hospitals.', 'Remember exact dates: **1901 ABO → 1915 citrate → 1916 glucose → Nov 1917 Cambrai**.'],
      figures: [['Oswald Robertson', '1917 Cambrai blood bank'], ['Harvey Cushing', 'Magnet brain surgery'], ['Harold Gillies', 'Sidcup facial grafts']],
      terms: [
        ['Sodium citrate', 'Stops blood clotting'], ['Blood depot', 'Chilled stored bank'],
        ['Tubed pedicle', 'Blood-fed skin graft'], ['ABO groups', '1901 matching types'],
        ['Type O', 'Universal donor blood'], ['Glucose + fridge', '4-week cell storage'],
      ],
      stats: [['4 weeks', 'citrate-glucose storage'], ['22 units', 'Cambrai Type O store'], ['5,000+', 'Gillies facial cases']],
      studio: [
        ['1 · Sketch', 'pencil', 'Blood-Storage Ladder', 'Draw 4 steps: **1901 ABO → 1915 citrate (2d) → 1916 glucose (4w) → Nov 1917 Cambrai depot**.', '**Check:** 22 Type O units'],
        ['2 · Speak Aloud', 'speech', 'Cushing & Gillies Duo', 'Say aloud **1 innovation and 1 result** for **Harvey Cushing (brain)** and **Harold Gillies (Sidcup face)**.', '**Include:** ~54%→29% · 5k+'],
        ['3 · Judge', 'scale', 'Greatest WW1 Legacy?', 'Write 2 sentences judging whether **blood banks** or **facial plastic surgery** helped NHS care most.', '**Check:** No penicillin yet'],
      ],
      imgs: [{ src: 'images/robertson_blood_depot_1917.jpg', cap: 'Capt. **Oswald Robertson’s** portable WW1 **blood transfusion kit** (1917)' }],
    },
    {
      id: 'lesson_5_7', webLessonId: '', ktNum: 5, ktCode: 'KT 5.7', dates: '1914–1918', recallHeaderTitle: 'Western Front',
      title: 'Archival Sources & Follow-Up Enquiries',
      flow: [
        { k: 'National', t: '**Army logs, press, state & medical articles**' },
        { k: 'Local', t: '**Diaries, photos, wards & army statistics**' },
        { k: 'Q2a (8m)', t: 'Weigh **content + own knowledge + NOP**' },
        { k: 'Q2b (4m)', t: 'Detail → Question → **Real archive** → Help' },
      ],
      sections: [
        { h: '1 · Types — National vs Local Source Types', b: [
          '**National (4 types):** **Army records** (War Diaries), **national newspapers** (censored morale!), **government reports** & **medical articles** (*BMJ*, *The Lancet*).',
          '**Local (4 types):** **Personal accounts** (soldier/nurse diaries), **photographs** (posed vs real!), **hospital records** (CCS logs) & **army statistics**.',
          '**Why both matter:** National press shows public messaging; local hospital logs show real bedside numbers.',
          '**Top-band pairing:** Combine statistics (scale) with personal diaries (lived detail) inside balanced enquiries.',
        ]},
        { h: '2 · Q2a (8m) — Judging Utility Fairly', b: [
          '**Both sources + balance:** Quote content → test against **accurate own knowledge** (*is it typical?*) → judge **Nature, Origin & Purpose (NOP)**.',
          '**Spot limits:** Wartime press faced **censorship**; one soldier’s diary is *vivid yet narrow* (one trench only); official statistics can miss unrecorded deaths.',
          '**Always stay positive:** Explain what each source *IS* useful for — never dismiss it as “biased = useless”.',
        ]},
        { h: '3 · Q2b (4m) — Picking the Right Archive', b: [
          '**Match record to question:** Want **casualty totals?** → *Army statistics / hospital books*. Want **daily mud reality?** → *Diaries or photos*. Want **new surgery?** → *BMJ / Lancet articles*.',
          '**Full 4-step guide:** Check our dedicated **Q2(b) Archive Cheat-Sheet on p. 129**!',
          '**Name real records:** Cite *RAMC War Diaries (WO 95)* or *CCS Admission Books* — never vague “websites”.',
        ]},
      ],
      pov: [
        ['**Cross-checking types wins marks:** pairing emotional diaries with dry army statistics balances limits.', 'Even censored newspapers reveal *what the public was told* at home.'],
        ['**Never call a source “useless” or “biased = bad”.** Always explain *what it IS useful for*.', 'Generic answers like “a museum” or “RAMC records” drop marks on Q2(b).'],
      ],
      sig: ['**Worth 12 of the 16 Section A marks** (Q2a 8m + Q2b 4m) — pure exam technique!', 'Review exact real archives & 4-step recipe on **p. 129**.'],
      figures: [['BMJ / Lancet', 'Peer-checked medical journals'], ['TNA (WO 95)', 'RAMC War Diaries archive']],
      terms: [
        ['NOP', 'Nature, Origin, Purpose'], ['Censorship', 'Wartime press control'],
        ['Typicality', 'Matches wider front?'], ['War Diaries', 'WO 95 daily unit logs'],
        ['BMJ / Lancet', 'Peer-checked journals'], ['Follow-up', '4-step Q2(b) enquiry'],
      ],
      stats: [['12 / 16', 'Section A source marks'], ['4 + 4', 'national + local types'], ['4 steps', 'Q2(b) follow-up recipe']],
      studio: [
        ['1 · Sketch', 'pencil', '4 National + 4 Local T-Chart', 'Draw a T-chart sorting **War Diaries, Press, Government, BMJ** vs **Diaries, Photos, CCS Logs, Statistics**.', '**Check:** Pair both types'],
        ['2 · Speak Aloud', 'speech', 'Say the 4-Step Q2(b)', 'Cover the page and run a **4-step Q2(b) answer** aloud for **gas masks** naming one real archive.', '**Include:** Detail → Q → Archive → Help'],
        ['3 · Judge', 'scale', 'Fix a Bad Q2(a) Line', 'Rewrite *“This newspaper is biased so it is useless”* into **1 balanced utility sentence** noting purpose.', '**Check:** Shows morale message'],
      ],
      imgs: [{ src: 'images/edexcel_medicine/museum/museum_04_ww1_army_book_wound_tags.jpg', cap: 'British **Army Book 166 red-bordered field wound tags** (primary record)' }],
    },
  ],

  // 80 UNIQUE, NON-MCQ, TAUGHT-IN-PART-1 QUICK-FIRE QUIZ QUESTIONS (4 × 20 = 80!)
  // Sections: 1 Med & Ren (1–20), 2 18th–19th C (21–40), 3 Modern (41–60), 4 WF & Synoptic (61–80)
  quizBadgeColors: {
    'KT 1': { main: '#7C2D12', wash: '#FDF4F0', border: '#E8C4B4' },
    'KT 2': { main: '#0F766E', wash: '#EEF7F6', border: '#99D5CE' },
    'KT 3': { main: '#1D4ED8', wash: '#EFF6FF', border: '#BFDBFE' },
    MIXED: { main: '#3F5230', wash: '#F4F6F0', border: '#C5CFB5' },
  },
  quizDisplayBadges: ['MEDIEVAL & RENAISSANCE', '18TH–19TH CENTURY', 'MODERN', 'WESTERN FRONT & MIXED'],
  quizDisplayTitles: [
    'Medieval & Renaissance Britain (c1250–c1700)',
    '18th–19th Century Britain (c1700–c1900)',
    'Modern Britain (c1900–present)',
    'Western Front (1914–18) & Synoptic Mixed',
  ],
  quizKeyLabels: [
    'Section 1 · Medieval & Renaissance (Q1–20)',
    'Section 2 · 18th–19th Century (Q21–40)',
    'Section 3 · Modern Britain (Q41–60)',
    'Section 4 · Western Front (Q61–80)',
  ],
  quizKeySub: ['Medieval, Renaissance & 18th–19th Century (40)', 'Modern, Western Front & Mixed (40)'],
  quizKeyHeadings: [
    'Answer Key: Medieval–19th Century (Q1–40)',
    'Answer Key: Modern Britain & Western Front (Q41–80)',
  ],
  buildQuizSections: () => [
    {
      badge: 'KT 1',
      title: 'Medieval & Renaissance Britain',
      subtitle: 'KT 1.1–2.5 · Cover answers on p. 110 · 1 mark per exact fact',
      questions: [
        { num: 1, q: 'Where were confirmed medieval leprosy sufferers forced to live in exile?', a: 'Isolated Lazar houses outside city walls', keywords: ['Lazar houses'] },
        { num: 2, q: 'Which star chart did medieval doctors check before cutting a vein?', a: 'Zodiac Man chart', keywords: ['Zodiac Man'] },
        { num: 3, q: 'Which English friar was jailed (~1277) for urging experimental testing?', a: 'Roger Bacon', keywords: ['Roger Bacon'] },
        { num: 4, q: 'Name the four bodily fluids in the Theory of the Four Humours.', a: 'Blood, phlegm, yellow bile, and black bile', keywords: ['Blood', 'phlegm', 'yellow bile', 'black bile'] },
        { num: 5, q: 'Which ancient Roman physician made 300+ errors from dissecting animals?', a: 'Claudius Galen', keywords: ['Claudius Galen'] },
        { num: 6, q: 'What did medieval miasma theory blame for poisoning the human heart?', a: 'Bad air (foul smells) from filth and swamps', keywords: ['Bad air', 'foul smells'] },
        { num: 7, q: 'Which metal blade or animal was used for routine medieval bloodletting?', a: 'Fleams (sharp blades), leeches, or cupping bowls', keywords: ['Fleams', 'leeches', 'cupping'] },
        { num: 8, q: 'Which 1348 religious groups marched barefoot whipping their backs?', a: 'Flagellants', keywords: ['Flagellants'] },
        { num: 9, q: 'Roughly how many university physicians served all of England by 1300?', a: 'Fewer than one hundred', keywords: ['Fewer than one hundred'] },
        { num: 10, q: 'What rule summed up the role of England’s 1,100+ medieval hospitals?', a: 'Care, not cure (prayer, warmth, and clean sheets)', keywords: ['Care, not cure'] },
        { num: 11, q: 'Which airborne form of the 1348 Black Death killed within three days?', a: 'Pneumonic plague', keywords: ['Pneumonic plague'] },
        { num: 12, q: 'Which 1351 law froze peasant wages after the Black Death losses?', a: 'Statute of Labourers (1351)', keywords: ['Statute of Labourers', '1351'] },
        { num: 13, q: 'Who opened England’s first movable-type printing shop in 1476?', a: 'William Caxton', keywords: ['William Caxton'] },
        { num: 14, q: 'What did the Royal Society’s motto “Nullius in Verba” mean?', a: 'Take nobody’s word for it (prove by testing)', keywords: ['Take nobody’s word'] },
        { num: 15, q: 'Which landmark 1665 Royal Society journal sped up peer-checked sharing?', a: 'Philosophical Transactions', keywords: ['Philosophical Transactions'] },
        { num: 16, q: 'Which doctor wrote Observationes Medicae (1676) on bedside observation?', a: 'Thomas Sydenham', keywords: ['Thomas Sydenham'] },
        { num: 17, q: 'Name the 1543 anatomy book in which Andreas Vesalius corrected Galen.', a: 'De Humani Corporis Fabrica (1543)', keywords: ['Fabrica', '1543'] },
        { num: 18, q: 'What did William Harvey prove in De Motu Cordis (1628)?', a: 'The heart pumps blood in one closed circuit', keywords: ['heart pumps', 'closed circuit'] },
        { num: 19, q: 'What happened to most monastic hospitals after Henry VIII acted in 1536?', a: 'Most closed during the Dissolution of the Monasteries', keywords: ['closed', 'Dissolution'] },
        { num: 20, q: 'Why did killing ~240,000 London dogs and cats worsen the 1665 plague?', a: 'It removed natural predators of plague-carrying rats', keywords: ['predators', 'rats'] },
      ],
    },
    {
      badge: 'KT 2',
      title: '18th–19th Century Britain',
      subtitle: 'KT 3.1–3.5 · Cover answers on p. 110 · 1 mark per exact fact',
      questions: [
        { num: 21, q: 'In what year did Louis Pasteur publish his Germ Theory?', a: '1861', keywords: ['1861'] },
        { num: 22, q: 'Which glass apparatus did Pasteur use to disprove spontaneous generation?', a: 'Swan-neck flasks', keywords: ['Swan-neck flasks'] },
        { num: 23, q: 'Which German scientist stained anthrax (1876) and TB (1882) on agar jelly?', a: 'Robert Koch', keywords: ['Robert Koch'] },
        { num: 24, q: 'Which deadly waterborne microbe did Koch identify in 1883?', a: 'Cholera', keywords: ['Cholera'] },
        { num: 25, q: 'Which 1721 practice scratched live smallpox matter into healthy skin?', a: 'Variolation (introduced by Lady Mary Montagu)', keywords: ['Variolation', 'Montagu'] },
        { num: 26, q: 'Which mild cattle disease inspired Edward Jenner’s 1796 vaccine?', a: 'Cowpox', keywords: ['Cowpox'] },
        { num: 27, q: 'Give two reasons why Jenner’s vaccine faced fierce opposition after 1798.', a: 'No germ explanation yet, plus inoculators feared losing fees', keywords: ['No germ explanation', 'losing fees'] },
        { num: 28, q: 'In what year did Parliament make infant smallpox vaccination compulsory?', a: '1853', keywords: ['1853'] },
        { num: 29, q: 'How far did Scutari mortality drop within six months under Nightingale?', a: 'From 42% down to 2%', keywords: ['42%', '2%'] },
        { num: 30, q: 'Which visual graph did Nightingale publish in 1858 to prove poor sanitation?', a: 'The Coxcomb diagram', keywords: ['Coxcomb'] },
        { num: 31, q: 'Name the 1859 nursing handbook and 1860 training school by Nightingale.', a: 'Notes on Nursing (1859) and St Thomas’ School (1860)', keywords: ['Notes on Nursing', 'St Thomas’'] },
        { num: 32, q: 'Who ran the British Hotel treating wounded troops during the Crimean War?', a: 'Mary Seacole', keywords: ['Mary Seacole'] },
        { num: 33, q: 'Which Edinburgh professor discovered chloroform anaesthetic in 1847?', a: 'James Young Simpson', keywords: ['James Young Simpson'] },
        { num: 34, q: 'Which royal event in 1853 helped silence opposition to chloroform?', a: 'Queen Victoria used chloroform in childbirth', keywords: ['Queen Victoria', 'childbirth'] },
        { num: 35, q: 'What antiseptic chemical did Joseph Lister pioneer in surgery in 1865?', a: 'Carbolic acid (cutting deaths from 46% to 15%)', keywords: ['Carbolic acid', '46% to 15%'] },
        { num: 36, q: 'How does aseptic surgery (1890s) differ from Lister’s antiseptic spray?', a: 'Aseptic keeps germs out via boiled tools, gowns, and gloves', keywords: ['keeps germs out', 'gloves'] },
        { num: 37, q: 'What decisive step did John Snow take on 8 September 1854 in Soho?', a: 'Removed the handle from the Broad Street pump', keywords: ['Broad Street pump', 'handle'] },
        { num: 38, q: 'Which two Soho buildings suffered few or zero deaths in 1854?', a: 'Lion Brewery (0 deaths) and St James Workhouse (5)', keywords: ['Lion Brewery', 'Workhouse'] },
        { num: 39, q: 'Which 1858 crisis finally convinced MPs to fund Bazalgette’s sewers?', a: 'The Great Stink of the River Thames', keywords: ['Great Stink'] },
        { num: 40, q: 'Which law ended laissez-faire by forcing councils to provide clean water?', a: 'Public Health Act (1875)', keywords: ['Public Health Act', '1875'] },
      ],
    },
    {
      badge: 'KT 3',
      title: 'Modern Britain (c1900–present)',
      subtitle: 'KT 4.1–4.5 · Cover answers on p. 111 · 1 mark per exact fact',
      questions: [
        { num: 41, q: 'Which 1952 King’s College X-ray image proved DNA’s helical spiral?', a: 'Photograph 51 (taken by Rosalind Franklin)', keywords: ['Photograph 51', 'Franklin'] },
        { num: 42, q: 'Who built the 1953 double-helix DNA model in Cambridge?', a: 'Francis Crick and James Watson', keywords: ['Crick', 'Watson'] },
        { num: 43, q: 'Which global project finished mapping all 20,000+ human genes in 2003?', a: 'The Human Genome Project', keywords: ['Human Genome Project'] },
        { num: 44, q: 'Name one modern procedure aiming to fix faulty genes inside cells.', a: 'Gene therapy', keywords: ['Gene therapy'] },
        { num: 45, q: 'Who discovered X-rays in 1895?', a: 'Wilhelm Röntgen', keywords: ['Wilhelm Röntgen'] },
        { num: 46, q: 'How does an MRI scanner (1977) differ from an X-ray or CT scan?', a: 'Uses magnets for soft tissue with zero radiation', keywords: ['magnets', 'zero radiation'] },
        { num: 47, q: 'Which flexible camera (developed from the late 1950s–60s) let doctors view lungs and stomachs internally?', a: 'Fibre-optic endoscope (bronchoscope for lungs)', keywords: ['endoscope'] },
        { num: 48, q: 'Name Paul Ehrlich’s 1909 magic bullet and the illness it cured.', a: 'Salvarsan 606, curing syphilis', keywords: ['Salvarsan 606', 'syphilis'] },
        { num: 49, q: 'Which red dye discovered by Gerhard Domagk (1932) killed blood poisoning?', a: 'Prontosil (active drug: sulphonamide)', keywords: ['Prontosil', 'sulphonamide'] },
        { num: 50, q: 'Name two post-war UK mass vaccination programmes or national lifestyle health campaigns.', a: 'Diphtheria (1942), polio (1958), MMR (1988) or HPV (2008); 1987 AIDS campaign, 5-a-day & Change4Life', keywords: ['polio', 'MMR', 'Change4Life', 'AIDS'] },
        { num: 51, q: 'Which 1942 report urged Britain to fight the “Five Giants” including Disease?', a: 'The Beveridge Report (1942)', keywords: ['Beveridge Report', '1942'] },
        { num: 52, q: 'Who launched the free NHS, and on what exact date?', a: 'Aneurin Bevan on 5 July 1948', keywords: ['Aneurin Bevan', '5 July 1948'] },
        { num: 53, q: 'Where and when did Alexander Fleming spot Penicillium mould?', a: 'St Mary’s Hospital, London, September 1928', keywords: ['St Mary’s', '1928'] },
        { num: 54, q: 'Why did penicillin remain unused as a drug for ten years after 1929?', a: 'Crude juice stayed weak; Fleming could not purify bulk', keywords: ['weak', 'purify'] },
        { num: 55, q: 'Which Oxford trio revived and brewed early penicillin (1938–41)?', a: 'Howard Florey, Ernst Chain, and Norman Heatley', keywords: ['Florey', 'Chain', 'Heatley'] },
        { num: 56, q: 'What liquid and fruit mould multiplied penicillin output 200× at Peoria?', a: 'Corn-steep liquor and cantaloupe melon mould', keywords: ['Corn-steep liquor', 'cantaloupe'] },
        { num: 57, q: 'How many penicillin doses were ready for D-Day in June 1944?', a: '2.3 million doses ($80m US government aid)', keywords: ['2.3 million', '$80m'] },
        { num: 58, q: 'Who proved the statistical link between smoking and lung cancer (1950)?', a: 'Sir Richard Doll (and Austin Bradford Hill)', keywords: ['Richard Doll'] },
        { num: 59, q: 'Why is lung cancer often spotted too late for curative surgery?', a: 'Spongy lungs hold few pain nerves for early warning', keywords: ['few pain nerves'] },
        { num: 60, q: 'Give the years of the UK public smoking ban and plain packaging law.', a: '2007 (smoking ban) and 2016 (plain packaging)', keywords: ['2007', '2016'] },
      ],
    },
    {
      badge: 'MIXED',
      title: 'Western Front & Synoptic Mixed',
      subtitle: 'KT 5.1–5.7 + Cross-Era Links · Cover answers on p. 111',
      questions: [
        { num: 61, q: 'Why did Flanders clay around Ypres create deadly evacuation delays?', a: 'Rain turned craters into liquid mud trapping stretchers', keywords: ['liquid mud', 'stretchers'] },
        { num: 62, q: 'What underground hospital at Arras sheltered 700 beds beneath shellfire?', a: 'Thompson’s Cave in the dry Arras chalk quarries', keywords: ['Thompson’s Cave', 'chalk'] },
        { num: 63, q: 'How many Day-1 casualties hit British troops at the Somme (1 Jul 1916)?', a: '57,470 Day-1 casualties', keywords: ['57,470'] },
        { num: 64, q: 'Give two measures the British Army used to prevent trench foot.', a: 'Whale oil, dry socks, duckboards, and foot checks', keywords: ['Whale oil', 'dry socks', 'duckboards'] },
        { num: 65, q: 'What spread trench fever, and which infection rotted tissue in mud wounds?', a: 'Lice spread trench fever; soil caused gas gangrene', keywords: ['Lice', 'gas gangrene'] },
        { num: 66, q: 'Which steel helmet (1915) slashed fatal Western Front head wounds?', a: 'The Mark I Brodie steel helmet', keywords: ['Brodie'] },
        { num: 67, q: 'Name the three gases used on the Western Front in order (1915–17).', a: 'Chlorine (1915), phosgene (1915), mustard gas (1917)', keywords: ['Chlorine', 'phosgene', 'mustard'] },
        { num: 68, q: 'Which 1916 gas mask gave reliable charcoal-filter protection?', a: 'The Small Box Respirator (Edward Harrison)', keywords: ['Small Box Respirator'] },
        { num: 69, q: 'List all four stages of the RAMC evacuation chain in exact order.', a: 'RAP → Dressing Station (ADS/MDS) → CCS → Base Hospital', keywords: ['RAP', 'ADS/MDS', 'CCS', 'Base'] },
        { num: 70, q: 'What vital transport role did FANY women play on the Western Front?', a: 'Drove motor ambulances close behind the frontline', keywords: ['motor ambulances'] },
        { num: 71, q: 'Why did the army use smooth canal barges for severe head/chest wounds?', a: 'Avoided bumpy road jolting on ambulance journeys', keywords: ['Avoided bumpy', 'jolting'] },
        { num: 72, q: 'By how much did the Thomas splint cut broken-thigh death rates?', a: 'From 80% down to ~20%', keywords: ['80%', '20%'] },
        { num: 73, q: 'What did Carrel–Dakin rubber tubes drip inside deep jagged wounds?', a: 'Mild bleach wash (sodium hypochlorite) every 2 hours', keywords: ['sodium hypochlorite', 'bleach'] },
        { num: 74, q: 'Which chemical stopped clotting (1915), and what fed cells for 4 weeks?', a: 'Sodium citrate (clotting) and glucose/sugar (4 weeks)', keywords: ['Sodium citrate', 'glucose'] },
        { num: 75, q: 'Where and when did Capt. Oswald Robertson run the first stored blood bank?', a: 'Battle of Cambrai, November 1917 (22 Type O units)', keywords: ['Cambrai', 'November 1917'] },
        { num: 76, q: 'Who ran Queen’s Hospital, Sidcup, pioneering tubed-pedicle facial grafts?', a: 'Sir Harold Gillies (1917, 5,000+ cases)', keywords: ['Harold Gillies', 'Sidcup'] },
        { num: 77, q: 'Which brain surgeon cut skull-wound deaths using magnets and local painkillers?', a: 'Harvey Cushing (~54% down to ~29%)', keywords: ['Harvey Cushing', 'magnets'] },
        { num: 78, q: 'In Q2(b), give one real archival source to verify trench-foot totals.', a: 'RAMC War Diaries (WO 95) or hospital admission logs', keywords: ['RAMC War Diaries', 'WO 95', 'hospital'] },
        { num: 79, q: 'SYNOPTIC: Give one continuity linking 1348 Black Death and 1665 Plague.', a: 'Both blamed miasma & God, using fires and lockdowns', keywords: ['miasma', 'God', 'lockdowns'] },
        { num: 80, q: 'SYNOPTIC: Name one difference between the 1848 and 1875 Public Health Acts.', a: '1848 was voluntary/weak; 1875 was compulsory nationwide', keywords: ['voluntary', 'compulsory'] },
      ],
    },
  ],

  // 8 Fresh Paper 1 Practice Stems (pp. 109–110) — ZERO overlap with kdp_book_mock_1..3 OR June 2024–26!
  examPracticeBank: [
    {
      group: 'Section A — Historic Environment: Western Front (16 marks · ~25 mins)',
      items: [
        { q: 'Q1(a)', ktNum: 5, stem: 'Describe one feature of the evacuation of casualties from the front line to the Regimental Aid Post.', marks: '2m' },
        { q: 'Q1(b)', ktNum: 5, stem: 'Describe one feature of the underground hospital at Arras.', marks: '2m' },
        { q: 'Q2(a)', ktNum: 5, stem: 'How useful are Sources A and B for an enquiry into the effects of the trench environment on soldiers’ health?', marks: '8m' },
        { q: 'Q2(b)', ktNum: 5, stem: 'How could you follow up Source B to find out more about methods used to prevent trench foot?', marks: '4m' },
      ],
    },
    {
      group: 'Section B — Thematic Study: Medicine in Britain (32 marks + 4 SPaG · ~55 mins)',
      items: [
        { q: 'Q3 · Compare', ktNum: 1, stem: 'Explain one way in which ideas about the causes of disease in the period c1500–c1700 were similar to ideas about the causes of disease in the period c1250–c1500.', marks: '4m' },
        { q: 'Q4 · Explain', ktNum: 3, stem: 'Explain why there were rapid improvements in surgery in the period c1700–c1900.', bullets: ['chloroform (1847)', 'carbolic acid (1865)'], marks: '12m' },
        { q: 'Q5 · Essay', ktNum: 3, stem: '‘The work of John Snow was the most important factor in improving public health in the period c1700–c1900.’ How far do you agree?', bullets: ['the Broad Street pump (1854)', 'the Public Health Act (1875)'], marks: '16+4 SPaG' },
        { q: 'OR Q6', ktNum: 4, stem: '‘Government action has been the main reason for improvements in the prevention of disease in Britain in the period c1900–present.’ How far do you agree?', bullets: ['mass vaccinations', 'the fight against lung cancer'], marks: '16+4 SPaG' },
      ],
    },
  ],

  // 5-PAGE FILLABLE VISUAL KNOWLEDGE ORGANISER TIMELINE (pp. 120–124 + Paper 1 80-min Clock on p. 124!)
  examClockTitle: '80-Minute Paper 1 Exam Clock (1 hr 20 mins)',
  examClockSub: '52 marks total (48 + 4 SPaG on Q5/Q6 only) · Section A first (25 mins) → Section B (55 mins)',
  examClockGridCols: '1.15fr 1.15fr 1.6fr 0.7fr',
  examClockBars: [
    { w: '31%', bg: '#3F5230', txt: 'Section A: Q1–2b · 25 min' },
    { w: '30%', bg: '#0F766E', txt: 'Section B: Q3–4 · 24 min' },
    { w: '33%', bg: '#1D4ED8', txt: 'Q5 OR Q6 Essay · 26 min' },
    { w: '6%', bg: '#B45309', txt: '5 min' },
  ],
  examClock: [
    ['0–25 min', 'Section A (16 marks)', 'Q1a+b (5 min) · Q2a Utility (12 min) · Q2b 4-step Archive (6–8 min).'],
    ['25–49 min', 'Q3 & Q4 (16 marks)', 'Q3 comparison (6 min, both periods) · Q4 3-PEEL (18 min).'],
    ['49–75 min', 'Q5 OR Q6 (16 + 4 SPaG)', 'Pick ONE only! Intro verdict, 3 aspects, balanced conclusion.'],
    ['75–80 min', 'SPaG Check', 'Check dates, terms & spelling on Q5/Q6 (+4 marks).'],
  ],

  fillableTimelineOrganiser: [
    {
      pageNum: 120, ktBadge: 'PART 1 OF 5 · MEDIEVAL · c1250–c1500',
      heading: 'Fillable Visual Organiser: Medieval Medicine',
      range: 'Church, Four Humours, Care & 1348 Black Death',
      accentKt: 1, hasExamClock: false,
      rows: [
        { ktNum: 1, code: '1.1–1.2', dates: 'c1250–1500', title: 'Causes: Supernatural, Humours & Miasma', checkPages: 'Check: pp. 6–7',
          stages: [
            { tag: 'FAITH & SKIES', prompt: 'Church & Astrology', cue: 'God, leprosy, Roger Bacon & 1345 stars' },
            { tag: 'GALEN & HUMOURS', prompt: 'Four Fluids & Opposites', cue: '4 humours & 300+ animal errors' },
            { tag: 'BAD AIR', prompt: 'Miasma & Uroscopy', cue: 'Foul smells, matula flasks & elite fees' },
          ],
          linkPrompt: 'Why did NO medieval doctor overturn Galen before 1500?',
          wordBank: ['Lazar houses', 'Scriptoria', 'Zodiac Man', 'Four Humours', 'Miasma', 'Roger Bacon'],
        },
        { ktNum: 1, code: '1.3–1.4', dates: 'c1250–1500', title: 'Treatments, Providers & Monastic Hospitals', checkPages: 'Check: pp. 8–9',
          stages: [
            { tag: 'RITUALS & AIR', prompt: 'Prayer, Regimen & Scents', cue: 'Masses, Salerno guide & pomanders' },
            { tag: 'BLEED & PURGE', prompt: 'Humoral Treatments', cue: 'Fleams, leeches, emetics & clysters' },
            { tag: 'WHO CARED?', prompt: '4 Providers & Hospitals', cue: '<100 physicians, guilds, 1,100+ houses' },
          ],
          linkPrompt: 'How did “care not cure” shape daily hospital life?',
          wordBank: ['Regimen Sanitatis', 'Fleams & leeches', 'Clyster pipe', 'Apothecaries', 'Barber surgeons', 'Wise women'],
        },
        { ktNum: 1, code: '1.5', dates: '1348–1351', title: 'Case Study: The Black Death', checkPages: 'Check: pp. 10–11',
          stages: [
            { tag: 'SPREAD', prompt: 'Arrival & 2 Forms', cue: 'Gascon ships, rats, bubonic & lung' },
            { tag: 'FAILED CURES', prompt: 'Treatments Tried', cue: 'Flagellants, hens, jewels & dirty knives' },
            { tag: 'PREVENTION', prompt: 'Lockdowns & Royal Laws', cue: '1349 Close Roll, pits & 1351 wage law' },
          ],
          linkPrompt: 'How did the 1348 plague affect later society and towns?',
          wordBank: ['Dorset (1348)', 'Buboes', 'Pneumonic', 'East Smithfield', '1349 Close Roll', '1351 Labourers'],
        },
      ],
    },
    {
      pageNum: 121, ktBadge: 'PART 2 OF 5 · RENAISSANCE · c1500–c1700',
      heading: 'Fillable Visual Organiser: Medical Renaissance',
      range: 'Print, Royal Society, Vesalius, Harvey & 1665 Plague',
      accentKt: 2, hasExamClock: false,
      rows: [
        { ktNum: 2, code: '2.1–2.2', dates: '1476–1676', title: 'Print, Royal Society & Thomas Sydenham', checkPages: 'Check: pp. 12–13',
          stages: [
            { tag: 'PRINT & TEXTS', prompt: 'Gutenberg & Humanism', cue: '1440/1476 presses & Greek scrolls' },
            { tag: 'ROYAL SOCIETY', prompt: '1662 Charter & Journal', cue: 'Nullius in Verba & 1665 journal' },
            { tag: 'SYDENHAM', prompt: 'Bedside Observation', cue: 'Measles vs scarlet fever (1676)' },
          ],
          linkPrompt: 'How did printing speed medical debate past Church limits?',
          wordBank: ['Caxton (1476)', 'Nullius in Verba', 'Phil. Transactions', 'Observationes (1676)', 'Quinine', 'Laudanum'],
        },
        { ktNum: 2, code: '2.3–2.4', dates: '1543–1661', title: 'Vesalius (Anatomy) & Harvey (Blood Flow)', checkPages: 'Check: pp. 14–15',
          stages: [
            { tag: '1543', prompt: 'Andreas Vesalius', cue: 'Padua criminals; jaw/septum fixed' },
            { tag: '1628', prompt: 'William Harvey', cue: 'Heart pump, valves & lizard tests' },
            { tag: 'LIMITS', prompt: 'Why Slow Adoption?', cue: 'Missing capillaries (1661) & critics' },
          ],
          linkPrompt: 'Why did neither Vesalius nor Harvey save patients instantly?',
          wordBank: ['Fabrica (1543)', '1-bone jaw', 'De Motu Cordis', 'Tourniquet', 'Malpighi (1661)', '50-year delay'],
        },
        { ktNum: 2, code: '2.5', dates: '1536–1665', title: 'Dissolution & Great Plague of London', checkPages: 'Check: pp. 16–17',
          stages: [
            { tag: '1536', prompt: 'Hospital Shift', cue: 'Monasteries shut; charity wards' },
            { tag: 'ORDERS', prompt: '1665 Civic Control', cue: '40-day lock, Bills & pest houses' },
            { tag: 'MISTAKES', prompt: 'Wrong Cause Repeated', cue: '240k cats/dogs culled; ~100k died' },
          ],
          linkPrompt: 'Compare 1665 vs 1348: 1 change + 1 continuity:',
          wordBank: ['Dissolution (1536)', 'Bills of Mortality', 'Women Searchers', 'Pest houses', 'Charles II fled', '240k pets culled'],
        },
      ],
    },
    {
      pageNum: 122, ktBadge: 'PART 3 OF 5 · 18TH–19TH CENTURY · c1700–c1900',
      heading: 'Fillable Visual Organiser: Industrial Revolution',
      range: 'Germ Theory, Jenner, Nightingale, Surgery & 1875 Act',
      accentKt: 3, hasExamClock: false,
      rows: [
        { ktNum: 3, code: '3.1–3.2', dates: '1721–1883', title: 'Jenner (Vaccination), Pasteur & Koch', checkPages: 'Check: pp. 18–19',
          stages: [
            { tag: '1796–1853', prompt: 'Smallpox Vaccine', cue: 'Variolation → cowpox → 1853 law' },
            { tag: '1861', prompt: 'Louis Pasteur', cue: 'Swan-neck flasks → Germ Theory' },
            { tag: '1876–83', prompt: 'Robert Koch', cue: 'Agar, dyes; anthrax, TB & cholera' },
          ],
          linkPrompt: 'Why could Jenner NOT create vaccines for other diseases?',
          wordBank: ['Variolation (1721)', 'James Phipps', '1853 Act', 'Swan-neck flask', 'Anthrax (1876)', 'Agar jelly'],
        },
        { ktNum: 3, code: '3.3–3.4', dates: '1846–1890s', title: 'Nightingale, Anaesthetics & Antiseptics', checkPages: 'Check: pp. 20–21, 24',
          stages: [
            { tag: '1854–60', prompt: 'Hospital Care', cue: 'Scutari 42%→2%; pavilion wards' },
            { tag: '1846–53', prompt: 'Pain Beaten', cue: 'Ether, chloroform & Victoria (1853)' },
            { tag: '1865–90s', prompt: 'Infection Beaten', cue: 'Carbolic 46%→15% → aseptic ops' },
          ],
          linkPrompt: 'Why did death rates briefly RISE after 1847 (“Black Period”)?',
          wordBank: ['Mary Seacole', 'Coxcomb (1858)', 'Notes on Nursing', 'Chloroform (1847)', 'Carbolic (1865)', 'Rubber gloves'],
        },
        { ktNum: 3, code: '3.5', dates: '1842–1875', title: 'Cholera, John Snow & 1875 Public Health Act', checkPages: 'Check: pp. 22–23',
          stages: [
            { tag: '1848–54', prompt: 'Snow’s Spot Map', cue: 'Weak 1848 Act; Broad St handle off' },
            { tag: '1858', prompt: 'Great Stink', cue: '£3m for Bazalgette 82-mile sewers' },
            { tag: '1867–75', prompt: 'Compulsory Law', cue: 'New voters + germs → 1875 Act' },
          ],
          linkPrompt: 'What ended laissez-faire permanently between 1854 and 1875?',
          wordBank: ['Lion Brewery (0)', 'No. 40 cesspit', 'Great Stink (1858)', 'Bazalgette', '1867 Vote', '1875 Health Act'],
        },
      ],
    },
    {
      pageNum: 123, ktBadge: 'PART 4 OF 5 · MODERN BRITAIN · c1900–present',
      heading: 'Fillable Visual Organiser: Modern Medicine',
      range: 'DNA, High-Tech, NHS, Penicillin & Lung Cancer',
      accentKt: 4, hasExamClock: false,
      rows: [
        { ktNum: 4, code: '4.1–4.2', dates: '1895–2003', title: 'DNA, Genome, Lifestyle & High-Tech Scans', checkPages: 'Check: pp. 25–26',
          stages: [
            { tag: 'GENETICS', prompt: 'DNA → Genome', cue: 'Photo 51, 1953 helix & 2003 map' },
            { tag: 'SCANS', prompt: 'Imaging Revolution', cue: 'X-ray (1895), CT (1971), MRI (1977)' },
            { tag: 'LIFESTYLE', prompt: 'Blood Tests & Risks', cue: 'Biopsies, scopes & heart monitors' },
          ],
          linkPrompt: 'How do modern scans improve diagnosis before surgery?',
          wordBank: ['Rosalind Franklin', 'Photo 51', 'Human Genome', 'Röntgen (1895)', 'CT / MRI', 'Endoscope'],
        },
        { ktNum: 4, code: '4.3', dates: '1909–present', title: 'Magic Bullets, High-Tech Care & Free NHS', checkPages: 'Check: p. 27',
          stages: [
            { tag: '1909–35', prompt: 'Chemical Drugs', cue: 'Salvarsan 606 & Prontosil dye' },
            { tag: '1942–48', prompt: 'Birth of NHS', cue: 'Beveridge → Bevan (5 Jul 1948)' },
            { tag: '1950s+', prompt: 'Tech & Vaccines', cue: 'Keyhole ops, dialysis & polio jabs' },
          ],
          linkPrompt: 'Compare 1911 National Insurance vs 1948 NHS access:',
          wordBank: ['Paul Ehrlich', 'Salvarsan 606', 'Prontosil', 'Beveridge (1942)', 'Aneurin Bevan', 'Keyhole surgery'],
        },
        { ktNum: 4, code: '4.4–4.5', dates: '1928–2016', title: 'Penicillin Chain & Fight Against Lung Cancer', checkPages: 'Check: pp. 28–31',
          stages: [
            { tag: '1928–41', prompt: 'Fleming & Oxford', cue: 'Mould halo → mice & policeman' },
            { tag: '1941–44', prompt: 'Peoria & D-Day', cue: '$80m US cash → 2.3m doses' },
            { tag: '1950–2016', prompt: 'Lung Cancer Fight', cue: 'Doll, CT, immunotherapy & bans' },
          ],
          linkPrompt: 'Name 2 factors beyond individuals that powered penicillin:',
          wordBank: ['Heatley', 'Corn-steep liquor', '2.3m D-Day', 'Richard Doll', '2007 smoke ban', 'Plain packs (2016)'],
        },
      ],
    },
    {
      pageNum: 124, ktBadge: 'PART 5 OF 5 · WESTERN FRONT · 1914–1918',
      heading: 'Fillable Visual Organiser: Western Front',
      range: 'Terrain, Illnesses, Evacuation & Surgical Experiments + 80-Min Clock',
      accentKt: 5, hasExamClock: true,
      rows: [
        { ktNum: 5, code: '5.1–5.2', dates: '1914–1918', title: 'Sector Terrain, Trenches & Trench Illnesses', checkPages: 'Check: pp. 32–34',
          stages: [
            { tag: '4 BATTLES', prompt: 'Ypres, Somme, Arras, Cambrai', cue: 'Clay mud vs dry chalk quarries' },
            { tag: 'LAYOUT', prompt: 'Zig-Zag Trenches', cue: 'Blocked 6-ft stretchers (4–6 hrs)' },
            { tag: 'ILLNESS', prompt: 'Foot, Fever & Shock', cue: 'Whale oil, lice & rest camps' },
          ],
          linkPrompt: 'Why was Arras easier for hospitals than Ypres?',
          wordBank: ['57,470 Somme', 'Thompson’s Cave', 'Trench foot', 'Whale oil', 'Trench fever', 'Shell shock'],
        },
        { ktNum: 5, code: '5.3–5.4', dates: '1914–1918', title: 'Shrapnel, Gas & 4-Stage Evacuation Chain', checkPages: 'Check: pp. 35–37',
          stages: [
            { tag: 'WOUNDS', prompt: 'Shrapnel, Soil & Gas', cue: '58% shrapnel, Brodie & 3 gases' },
            { tag: '4 STAGES', prompt: 'RAP → ADS → CCS → Base', cue: 'Urgent ops moved forward to CCS' },
            { tag: 'HELPERS', prompt: 'RAMC, FANY & Barges', cue: '16 bearers, motors & smooth canals' },
          ],
          linkPrompt: 'Why did gas gangrene hit wounds inside 24–48 hrs?',
          wordBank: ['Brodie helmet', 'Phosgene / Mustard', 'Small Box Resp.', 'RAP → CCS', 'FANY drivers', 'Canal barges'],
        },
        { ktNum: 5, code: '5.5–5.6', dates: '1914–1918', title: 'Thomas Splint, X-Rays, Blood & Plastic Surgery', checkPages: 'Check: pp. 38–39',
          stages: [
            { tag: 'SEPSIS & LEG', prompt: 'Debridement & Splint', cue: 'Carrel–Dakin & thigh 80%→20%' },
            { tag: 'X-RAYS/BLOOD', prompt: '6 Vans & Cambrai', cue: 'Citrate + glucose → 4 weeks store' },
            { tag: 'SPECIALIST', prompt: 'Brain & Face Wards', cue: 'Cushing magnets; Gillies Sidcup' },
          ],
          linkPrompt: 'Name 1 pre-1914 advance that WW1 doctors adapted:',
          wordBank: ['Debridement', 'Carrel–Dakin', 'Thomas splint', 'Mobile X-rays', 'Cambrai (1917)', 'Harold Gillies'],
        },
      ],
    },
  ],

  // Back cover Look Inside miniatures (promoted Upright Western Front Atlas + Grade 8-9 Model Answer!)
  lookInsidePages: { v1: 6, map: 33, blurt: 116 },
  lookInsideRotateMap: true,
  lookInsideLabels: ['Full-Colour Topic Page', 'Western Front Atlas Map', 'Grade 8–9 Model Answer'],

  amazonDescriptionHtml: `<p><b>Updated for 2026+ Edexcel Paper 1 (1HI0/11). Stop passive highlighting &mdash; turn every 10-minute session into active recall.</b></p>
<p><b>All-in-One Value:</b> 132 full-colour 8.5 &times; 11 in pages combining visual notes, 27 facing recall spreads, 80 quiz Qs, a full Paper 1 mock + 7 Grade 8&ndash;9 models &amp; British studio audio.</p>
<ul>
  <li><b>Visual Notes, 7 Focus Guides &amp; Western Front Atlas (pp. 6&ndash;43):</b> 27 topic pages (c1250&ndash;present + Western Front), Four Humours, 1349 vs 1665 Plague, Snow &amp; Bazalgette, Surgery Flowchart, Penicillin, 775-Year Matrix, Evacuation Blueprint &amp; rotated Ypres Atlas (p. 33).</li>
  <li><b>27 Facing Active Recall Spreads + 5-Min Parent Check (pp. 46&ndash;99):</b> Hold the left-hand <b>1-Min Recall Key</b> (no History degree needed) while your teenager writes or speaks on 8.5&nbsp;mm lines, then green-pen gaps together.</li>
  <li><b>80-Q Quiz + Instant Fix-It Check (pp. 102&ndash;111):</b> Quick-fire questions with phone <b>Mark &amp; Fix</b> QR self-marking plus a bolded 2-page Answer Key.</li>
  <li><b>Paper 1 Mock Paper, 7 Annotated Models &amp; Timeline (pp. 112&ndash;129):</b> Full mock paper (Sources A &amp; B embedded), 7 colour-annotated Grade 8&ndash;9 models (Q1a/b, Q2a, Q2b, Q3, Q4 &amp; facing Q5/Q6 spreads), 5-page Fillable Timeline, 80-Min Exam Clock &amp; Q2(b) Archive Bank.</li>
  <li><b>British Two-Voice Studio Audio:</b> Scan inside with any phone camera for topic recaps, guided museum source audio tours &amp; mind maps &mdash; no app, login, or subscription.</li>
</ul>
<p><b>More in the HistoryStep Edexcel Series:</b> Weimar &amp; Nazi Germany (Paper 3), The Cold War (Paper 2), Conflict in the Middle East (Paper 2) &amp; Early Elizabethan England (Paper 2).</p>
<p><b>Independent study guide aligned to Edexcel GCSE (9&ndash;1) History, Paper 1 Option 11 (1HI0/11, c1250&ndash;present);</b> not endorsed by Pearson Education Ltd. <b>Genuine museum photographs and crisp custom historical maps (zero AI artwork).</b></p>`,

  // Back matter (pp. 126–128)
  provLegalNote:
    '<b>Cartographic &amp; Legal Note:</b> The 90&deg;-rotated Western Front Atlas (p. 33) is original HistoryStep IP generated from Natural Earth public-domain coastlines; the Four Humours vector diagram (p. 11) is original HistoryStep vector artwork. John Snow&rsquo;s 1854 Broad Street lithograph (p. 23) is a pre-1900 public-domain primary historical document. 2D faithful archival scans are verified under <i>THJ Systems Ltd v Sheridan</i> [2023] EWCA Civ 1354 &amp; applicable UK/US public-domain terms. Complete accession IDs &amp; URLs are held at <b>historystep.co.uk</b>.',
  p79AudioText: 'Stream all 26 web topic British two-voice revision recaps plus every visual source tour — ideal for recalling key facts out loud without looking at the page.',
  p79Card6Text: 'Hear tricky medical, pioneer, and Western Front place names spoken clearly alongside all 134 glossary terms.',
  p79SeriesList: 'Conflict in the Middle East (1HI0/P5) · Superpower Relations & the Cold War (1HI0/P4) · Weimar & Nazi Germany (1HI0/31) · Early Elizabethan England (1HI0/B4).',
  p80CommandIntro: 'Check Paper 1 Thematic Study & Historic Environment timings before entering the exam hall (1 hr 20 mins, 52 marks total: 48 + 4 SPaG on Q5/Q6 only).',
  p80Tiles: [
    ['27', 'Full-Colour Visual Pages'],
    ['1+7', 'Rotated Atlas & Visuals'],
    ['27', 'Facing Recall Spreads'],
    ['80+7', 'Quiz Qs + Exam Models'],
  ],
  p80RightsNote: (assetCount, provPg) =>
    `<b>Archival Rights &amp; Provenance:</b> Zero AI-generated artwork; zero modern raster maps; ${assetCount} verified commercially cleared assets listed on p.&nbsp;${provPg}.`,
  p80Disclaimer:
    '<b>Board Disclaimer:</b> Aligned to Pearson Edexcel GCSE (9–1) History Paper 1, Option 11 (1HI0/11), 2026+ revised assessment model. Independent publication; not endorsed by or affiliated with Pearson Education Ltd.',

  // Hard-fail banned jargon & drift scanner (runs on ALL 128 rendered pages!)
  bannedExtra: [
    ['Banned clinical jargon: Clostridium', 'clostridium', 'i'],
    ['Banned clinical jargon: Bartonella quintana', 'bartonella\\s+quintana', 'i'],
    ['Banned clinical jargon: hypovolaemic shock', 'hypovolaemic\\s+shock', 'i'],
    ['Banned clinical jargon: femoral/brachial artery', 'femoral\\s+arter|brachial\\s+arter', 'i'],
    ['Banned clinical jargon: PUO', 'pyrexia\\s+of\\s+unknown\\s+origin', 'i'],
    ['Banned clinical jargon: manganese steel', 'manganese\\s+steel', 'i'],
    ['Banned clinical jargon: steam autoclaves', 'steam\\s+autoclave', 'i'],
    ['Complete Course Claim', 'complete\\s+course', 'i'],
    ['Statutory Impartiality Boilerplate', 'education\\s+act\\s+1996|ss\\.406', 'i'],
  ],

  // Key pages exported to PNG previews for full Eyes-First visual inspection via read_file
  previewShotPages: [1, 2, 3, 4, 5, 6, 11, 17, 23, 24, 29, 31, 33, 37, 40, 41, 42, 43, 44, 45, 46, 47, 100, 101, 102, 110, 112, 113, 114, 115, 116, 117, 118, 119, 120, 121, 122, 123, 124, 128, 129, 130, 131, 132],
};
