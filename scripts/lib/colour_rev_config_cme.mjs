/**
 * scripts/lib/colour_rev_config_cme.mjs
 *
 * Per-unit editorial config (~15% data layer) for the HistoryStep 86-page
 * Full-Colour 8.5 × 11 in (Standard Color) Visual Revision Guide & Active Recall Book (v14):
 *
 *   Conflict in the Middle East, 1945–1995 (`cme_new`)
 *   Aligned to Pearson Edexcel GCSE (9–1) History Paper 2P (Option P5, 1HI0/P5), 2026+
 *
 * Statutory impartiality compliance: Education Act 1996 ss.406–407 & DfE guidance
 * (Political impartiality in schools, updated 21 March 2025).
 * Strictly balanced across Israeli, Palestinian, Arab state, British, US, and UN perspectives.
 *
 * ALL visual assets verified commercially clean (PD / CC0 / US Gov PD / Crown PD / CC BY / Hub GIS IP)
 * via `scripts/audit_kdp_commercial_rights.cjs` — zero external raster maps, zero CC BY-SA, zero NC/ND.
 */

// =========================================================================
// 8-PAGE PAPER 2P EXAM MASTERCLASS, MOCK PAPER & COLOUR-ANNOTATED MODELS (pp. 72–79)
// =========================================================================
const CME_HL_LEGEND = (items) => `
  <div class="wm-legend">
    ${items.map(([cls, lbl]) => `<span class="wm-leg-item"><i class="wm-swatch ${cls}"></i>${lbl}</span>`).join('')}
  </div>`;

async function renderCmeExamPages({ esc, runningChrome, P, CFG, L, PAPER_PRESET, edgeStripHtml, makeLessonQrHtml }) {
  const pages = [];
  const pQuick = L.examQuickMapPg; // 72 (V)
  const pMock = L.examPracticePg;  // 73 (R)
  const pQ1 = pMock + 1;           // 74 (V)
  const pQ2 = pQ1 + 1;             // 75 (R)
  const pQ3a = pQ2 + 1;            // 76 (V)
  const pQ3b = pQ3a + 1;           // 77 (R)
  const pQ3c = pQ3b + 1;           // 78 (V)
  const pClinic = pQ3c + 1;        // 79 (R)

  // -----------------------------------------------------------------------
  // p. 72 (V): Paper 2P Exam Quick-Map, Formulas & Top Traps
  // -----------------------------------------------------------------------
  const eqm = CFG.examQuickMap;
  const startersByIdx = [
    [
      ['Opening', '“One consequence of [event] was that…”'],
      ['Fact', '“For example, in [month/year], [actor / figure]…”'],
      ['Impact', '“This meant that [who] now faced…”'],
      ['Finish', '“As a result, relations between [A] and [B]…”'],
    ],
    [
      ['Link 1→2', '“This triggered / directly led to… because…”'],
      ['Turn Pt', '“Tensions escalated when [actor] decided to…”'],
      ['Own Fact', '“Furthermore, a third crucial step was…”'],
      ['End Link', '“By [year], this chain had brought about…”'],
    ],
    [
      ['Answer', '“[X] was crucial for [Y] because it changed…”'],
      ['Shift', '“Before [X], … Afterwards, [concrete shift]…”'],
      ['Nuance', '“However, its impact was limited because…”'],
      ['Target', '“Overall, this mattered for [Y] because…”'],
    ],
  ];
  const c72 = runningChrome(pQuick, `<b>${esc(PAPER_PRESET.label)} Exam Quick-Map</b>`, 'For Edexcel 1HI0/P5 (2026+)', P.kt[2].main);
  const q72 = await makeLessonQrHtml('', { label: 'EXAM HUB', idSuffix: `p${pQuick}-hub` });
  const qCardsHtml = eqm.questions.map((q, i) => {
    const k = P.kt[i + 1];
    const st = startersByIdx[i] || [];
    return `
    <div class="eqm-card" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
      <div class="eqm-top"><h3>${esc(q.code)}</h3><span>${esc(q.marks)} &middot; ${esc(q.mins)}</span></div>
      <div class="eqm-stem">&ldquo;${esc(q.stem)}&rdquo;</div>
      <div class="eqm-grid">
        <div><b>Top-Band Structure:</b> ${esc(q.formula)}</div>
        <div><b style="color:#991B1B;">Avoid This Trap:</b> ${esc(q.avoid)}</div>
      </div>
      <div class="eqm-starters">
        ${st.map(([lbl, txt]) => `<div><b>${esc(lbl)}:</b> ${esc(txt)}</div>`).join('')}
      </div>
    </div>`;
  }).join('');

  pages.push(`
  <section class="page ${c72.sideCls} cf-page" data-page="${pQuick}" data-kind="exam-quick-map" style="--c:${P.kt[2].main};">
    <header class="vh" style="--c:${P.kt[2].main};">
      <div class="vh-main">
        <div class="vh-kt">Paper 2P Exam Masterclass &middot; 2026+ Specification &middot; For Edexcel 1HI0/P5</div>
        <h1>Paper 2P Quick-Map, Formulas &amp; Top Traps</h1>
        <div class="vh-q">${esc(eqm.duration)} &middot; ${esc(eqm.totalMarks)}</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill"><b>P2P</b><span>55 MINS</span></div>
        ${q72}
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml(P.kt[2].main)}
      <div class="c-inner eqm-inner">
        ${qCardsHtml}

        <div class="cme-time-bar">
          <div style="width:7%;background:#475569;">Plan 3m</div>
          <div style="width:22%;background:${P.kt[1].main};">Q1(a)+(b) &middot; 12 min</div>
          <div style="width:27%;background:${P.kt[2].main};">Q2 Narrative &middot; 15 min</div>
          <div style="width:37%;background:${P.kt[3].main};">Q3 (Pick 2 &times; 8 marks) &middot; 22 min</div>
          <div style="width:7%;background:#B45309;">Check 3m</div>
        </div>

        <div>
          <div class="p2-sec-lbl" style="border-bottom-color:var(--gold);color:#92400E;"><span>Top 6 Reasons Answers Drop Below Level 3</span><small>Check before writing any timed answer</small></div>
          <div class="caps-grid">
            ${eqm.markCaps.map(([h, d]) => `<div class="cap-item"><b>${esc(h)}</b>${esc(d)}</div>`).join('')}
          </div>
        </div>

        <div class="wng-ex-note" style="padding:10px 14px;font-size:9.6px;">
          <b>Next 7 Pages (pp. ${pMock}–${pClinic}):</b> Attempt our full <b>Paper 2P Mock Exam Paper</b> in your <b>own exercise book</b> (p.&nbsp;${pMock}), study all <b>5 full colour-annotated Grade 8–9 model answers</b> (pp.&nbsp;${pQ1}–${pQ3c}), then finish with the <b>Examiner Upgrade Clinic</b> (p.&nbsp;${pClinic}).
        </div>
        ${c72.ftr}
      </div>
    </div>
  </section>`);

  // -----------------------------------------------------------------------
  // p. 73 (R): Full Paper 2P Mock Exam Paper (55 mins · 32 marks)
  // -----------------------------------------------------------------------
  const c73 = runningChrome(pMock, '<b>Paper 2P Mock Exam Paper</b>', '1HI0/P5 · Exercise Book', P.kt[1].main);
  pages.push(`
  <section class="page ${c73.sideCls} cf-page" data-page="${pMock}" data-kind="exam-stimulus" style="--c:${P.kt[1].main};">
    <header class="vh" style="--c:${P.kt[1].main};">
      <div class="vh-main">
        <div class="vh-kt">Full Paper 2P Mock Exam &middot; 55 Minutes &middot; 32 Marks &middot; Zero Sources &middot; Zero SPaG</div>
        <h1>Mock Exam Paper: Paper 2P</h1>
        <div class="vh-q">Attempt Q1(a), Q1(b), Q2, and TWO options from Q3 in your own exercise book &mdash; full models on pp. ${pQ1}–${pQ3c}.</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill" style="min-width:78px;"><b style="font-size:11.5px;letter-spacing:0.04em;">PAPER 2P</b><span>32 MARKS</span></div>
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml(P.kt[1].main)}
      <div class="c-inner wng-ex-inner cme-mock-inner">
        <div class="wng-q2-rule">ANSWER QUESTION 1(a), QUESTION 1(b), QUESTION 2, AND TWO OF THE THREE OPTIONS IN QUESTION 3 &middot; 55 MINS</div>

        <div class="wng-stem-box" style="--c:${P.kt[1].main};">
          <div class="wng-stem-top"><span class="wng-qpill" style="background:${P.kt[1].main};">Q1(a)</span><span class="wng-qmeta">4 marks &middot; ~6 mins &middot; Worked Model on p. ${pQ1}</span></div>
          <p class="wng-stem-txt">Explain one consequence of <b>the formation of the United Arab Republic (1958)</b>.</p>

          <div class="wm-divider" style="margin:11px 0;"></div>

          <div class="wng-stem-top"><span class="wng-qpill" style="background:${P.kt[1].main};">Q1(b)</span><span class="wng-qmeta">4 marks &middot; ~6 mins &middot; Worked Model on p. ${pQ1}</span></div>
          <p class="wng-stem-txt">Explain one consequence of <b>the Israeli raid on Samu (1966)</b>.</p>
          <p class="wng-stem-sub">Write two short, focused paragraphs in your exercise book &mdash; state one clear outcome AFTER each event plus exact facts.</p>
        </div>

        <div class="wng-stem-box" style="--c:${P.kt[2].main};">
          <div class="wng-stem-top"><span class="wng-qpill" style="background:${P.kt[2].main};">Q2</span><span class="wng-qmeta">8 marks &middot; ~15 mins &middot; Worked Model on p. ${pQ2}</span></div>
          <p class="wng-stem-txt">Write a narrative account analysing <b>the key events leading to the Treaty of Washington (1979)</b>.</p>
          <div class="wng-bul-box" style="margin-top:8px;">
            <span>You may use the following in your answer:</span>
            <ul>
              <li>Sadat&rsquo;s visit to Israel (1977)</li>
              <li>the Camp David Agreements (1978)</li>
            </ul>
            <small>You <b>must</b> also use information of your own. Link 3+ chronological stages with clear cause-and-effect glue.</small>
          </div>
        </div>

        <div class="wng-stem-box wng-q2-wrap" style="--c:${P.kt[3].main};gap:9px;">
          <div class="wng-q2-rule" style="background:${P.kt[3].main};color:#FFFFFF;">QUESTION 3 &mdash; ANSWER <b>TWO</b> OF THE FOLLOWING THREE OPTIONS (NEVER ALL THREE!) &middot; 8 + 8 = 16 MARKS &middot; ~22 MINS</div>
          <div class="wng-q3-list" style="gap:8px;">
            <div class="wng-q3-row" style="border-left-color:${P.kt[1].main};"><b>Opt 1</b><div><span>Explain the importance of <b>the creation of the Israeli Defence Forces (1948)</b> for the survival of the state of Israel.</span><small>Focus on what difference unified command &amp; reserves made for Israel&rsquo;s survival.</small></div><em style="color:${P.kt[1].main};">8 marks &middot; ~11 min<br>Model p. ${pQ3a}</em></div>
            <div class="wng-q3-row" style="border-left-color:${P.kt[2].main};"><b>Opt 2</b><div><span>Explain the importance of <b>the PFLP aircraft hijackings (1970)</b> for international attitudes towards the Palestinian issue.</span><small>Weigh global media publicity against Western condemnation &amp; diplomatic isolation.</small></div><em style="color:${P.kt[2].main};">8 marks &middot; ~11 min<br>Model p. ${pQ3b}</em></div>
            <div class="wng-q3-row" style="border-left-color:${P.kt[3].main};"><b>Opt 3</b><div><span>Explain the importance of <b>the oil crisis (1973)</b> for the involvement of the USA and the USSR in the Middle East.</span><small>Explain how OAPEC&rsquo;s embargo changed BOTH American mediation and Soviet influence.</small></div><em style="color:${P.kt[3].main};">8 marks &middot; ~11 min<br>Model p. ${pQ3c}</em></div>
          </div>
        </div>

        <div class="wng-plan-strip">
          <div class="cme-ps-hd">55-MINUTE EXERCISE-BOOK TIMING &amp; PRE-MARK CHECKLIST</div>
          <div class="cme-ps-grid">
            <div><b>1 &middot; Set Timer (55 min)</b><span>Close Part 1 &amp; attempt all four answers in silence on lined paper.</span></div>
            <div><b>2 &middot; Q1(a)+(b) (12 min)</b><span>Give one outcome AFTER each event + dated facts + causal link.</span></div>
            <div><b>3 &middot; Q2 Narrative (15 min)</b><span>Link 3+ chronological stages using both bullets + own knowledge.</span></div>
            <div><b>4 &middot; Q3 Pick Two (22 min)</b><span>Answer <b>two options only</b>; end every paragraph tied to Target Y.</span></div>
          </div>
        </div>

        <div class="wng-ex-note" style="padding:12px 16px;font-size:9.8px;">
          <b>Model Answers &amp; Free Online Bonus:</b> Study all 5 full colour-annotated models on <b>pp.&nbsp;${pQ1}–${pQ3c}</b> and the Upgrade Clinic on <b>p.&nbsp;${pClinic}</b>. ${esc(CFG.companionMockNote)}
        </div>
        ${c73.ftr}
      </div>
    </div>
  </section>`);

  // -----------------------------------------------------------------------
  // p. 74 (V): Colour-Annotated Grade 8–9 Models (1 of 5) — Q1(a) & Q1(b) [4 + 4m]
  // -----------------------------------------------------------------------
  const c74 = runningChrome(pQ1, '<b>Colour-Annotated Models (1 of 5)</b>', 'Q1(a) & Q1(b) · 4 + 4 Marks', P.kt[1].main);
  pages.push(`
  <section class="page ${c74.sideCls} cf-page" data-page="${pQ1}" data-kind="exam-model" style="--c:${P.kt[1].main};">
    <header class="vh" style="--c:${P.kt[1].main};">
      <div class="vh-main">
        <div class="vh-kt">Paper 2P Grade 8–9 Worked Models (1 of 5) &middot; Question 1(a) &amp; Question 1(b) [4 + 4 marks]</div>
        <h1>Models: Q1(a) UAR 1958 &amp; Q1(b) Samu Raid 1966</h1>
        <div class="vh-q">Consequence questions award marks strictly for outcomes AFTER the event &mdash; keep each answer concise and razor-sharp.</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill"><b>4+4</b><span>~12 MINS</span></div>
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml(P.kt[1].main)}
      <div class="c-inner wng-mod-inner">
        ${CME_HL_LEGEND([['b', 'Clear Consequence AFTER'], ['y', 'Dated Supporting Facts'], ['g', 'Explicit Causal Link']])}

        <div class="wm-layout" style="flex:0 0 auto;">
          <div class="wm-prose">
            <div class="wm-sec-tag" style="color:${P.kt[1].main};">Q1(a) &nbsp;&middot;&nbsp; FORMATION OF THE UNITED ARAB REPUBLIC, 1958 &nbsp;&middot;&nbsp; 4 / 4 MARKS</div>
            <p><mark class="hl-b">One consequence of the formation of the United Arab Republic in February 1958 was that it heightened Israeli fears of encirclement and sharpened tension across the Middle East.</mark> <mark class="hl-y">By uniting Egypt and Syria under President Gamal Abdel Nasser, the union placed Arab states on both Israel&rsquo;s northern and southern borders under one Pan-Arab leadership and lifted Egypt&rsquo;s regional prestige.</mark> <mark class="hl-g">This meant that Israeli planners treated Nasser&rsquo;s unity drive as a direct security threat, while pro-Western Arab monarchs such as King Hussein of Jordan feared nationalist unrest at home.</mark></p>

            <div class="wm-divider"></div>

            <div class="wm-sec-tag" style="color:${P.kt[2].main};">Q1(b) &nbsp;&middot;&nbsp; ISRAELI RAID ON SAMU, 1966 &nbsp;&middot;&nbsp; 4 / 4 MARKS</div>
            <p><mark class="hl-b">One consequence of the Israeli raid on Samu in November 1966 was that it humiliated King Hussein and weakened Jordan&rsquo;s grip on the West Bank.</mark> <mark class="hl-y">Israeli armour entered the Jordanian-controlled town in broad daylight, killing fifteen Jordanian soldiers and flattening over one hundred homes alongside a clinic and school.</mark> <mark class="hl-g">As a result, furious Palestinian protests erupted across West Bank cities, leaving Hussein under intense pressure to align with Egypt and pushing Arab governments closer to the May 1967 crisis.</mark></p>
          </div>

          <aside class="wm-rail">
            <div class="wm-call" style="--cc:${P.kt[1].main};--cw:${P.kt[1].wash};">
              <b>Strictly AFTER the Event</b>
              <p>Both blue openings jump straight into what changed <i>next</i> — border fears after Feb 1958, and West Bank protests after Nov 1966.</p>
            </div>
            <div class="wm-call" style="--cc:#B45309;--cw:#FFFBEB;">
              <b>Crisp Dated AO1</b>
              <p><i>Egypt &amp; Syria under Nasser</i>, <i>fifteen Jordanian soldiers</i>, and <i>over one hundred homes</i> hit Level 2 immediately with zero waffle.</p>
            </div>
            <div class="wm-call" style="--cc:#166534;--cw:#F0FDF4;">
              <b>Causal Glue Seals 4/4</b>
              <p>Closing with <i>&ldquo;This meant that&hellip;&rdquo;</i> and <i>&ldquo;As a result&hellip;&rdquo;</i> proves clear AO2 explanation across ~75 words per answer.</p>
            </div>
          </aside>
        </div>

        <div class="cme-contrast-box">
          <div class="cme-cb-hd">CAUSE VS CONSEQUENCE &mdash; AVOID THE ZERO-MARK TRAP ON QUESTION 1</div>
          <table class="cme-tbl">
            <thead><tr><th style="width:15%;">Score</th><th style="width:42%;">What Weak Answers Write (Cause / Retell Trap)</th><th>Why Our Models Score 4 / 4 Each</th></tr></thead>
            <tbody>
              <tr><td><b style="color:#991B1B;">0–1 / 4</b></td><td>&ldquo;Nasser became popular after the 1956 Suez Crisis, so Syria asked to join Egypt.&rdquo; <i>(Explains a CAUSE before 1958.)</i></td><td>Starts strictly AFTER Feb 1958, showing Israeli border fears and pressure on conservative Arab monarchs.</td></tr>
              <tr><td><b style="color:#991B1B;">1–2 / 4</b></td><td>&ldquo;A Fatah mine killed three Israeli soldiers, so tanks raided Samu.&rdquo; <i>(Retells the trigger without explaining impact.)</i></td><td>Connects the Samu destruction directly to West Bank protests, Hussein&rsquo;s humiliation, and the 1967 escalation.</td></tr>
            </tbody>
          </table>
        </div>

        <div class="wng-ex-note wng-ex-note-lt" style="background:${P.kt[1].wash};border-left-color:${P.kt[1].main};color:#14233C;">
          <b style="color:${P.kt[1].main};">Timed Exam Check:</b> Real 4/4 answers are tight (~70–80 words each; zero parentheses). Spend <b>12 minutes total</b> on Q1(a)+(b) to protect full writing time for Q2 and Q3.
        </div>
        ${c74.ftr}
      </div>
    </div>
  </section>`);

  // -----------------------------------------------------------------------
  // p. 75 (R): Colour-Annotated Grade 8–9 Model (2 of 5) — Q2 Narrative [8m]
  // -----------------------------------------------------------------------
  const c75 = runningChrome(pQ2, '<b>Colour-Annotated Model (2 of 5)</b>', 'Q2 Narrative · 8 Marks', P.kt[3].main);
  pages.push(`
  <section class="page ${c75.sideCls} cf-page" data-page="${pQ2}" data-kind="exam-model" style="--c:${P.kt[3].main};">
    <header class="vh" style="--c:${P.kt[3].main};">
      <div class="vh-main">
        <div class="vh-kt">Paper 2P Grade 8–9 Worked Model (2 of 5) &middot; Question 2 Analytical Narrative [8 marks]</div>
        <h1>Model Answer: Q2 Treaty of Washington (1979)</h1>
        <div class="vh-q">&ldquo;Write a narrative account analysing the key events leading to the Treaty of Washington (1979).&rdquo;</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill"><b>8/8</b><span>~15 MINS</span></div>
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml(P.kt[3].main)}
      <div class="c-inner wng-mod-inner">
        ${CME_HL_LEGEND([['b', 'Chronological Stage'], ['y', 'Bullet & Dated Facts'], ['p', '3rd+ Aspect (Own Knowledge)'], ['g', 'Causal Narrative Glue']])}

        <div class="wm-layout">
          <div class="wm-prose wm-prose-12">
            <p><mark class="hl-b">The path to the Treaty of Washington began after Kissinger&rsquo;s shuttle diplomacy and the reopening of the Suez Canal in June 1975 left Egypt still struggling under heavy military debt.</mark> <mark class="hl-p">When cutting food subsidies sparked deadly bread riots in Cairo in January 1977, and Menachem Begin&rsquo;s right-wing Likud party won Israel&rsquo;s election that May,</mark> <mark class="hl-g">President Anwar Sadat feared wider multinational peace talks would stall among hardliners. As a result, he decided only a bold direct move could recover Sinai and win American economic backing.</mark></p>

            <p><mark class="hl-g">This urgency directly triggered</mark> <mark class="hl-b">Sadat&rsquo;s historic visit to Jerusalem in November 1977,</mark> where <mark class="hl-y">he became the first Arab leader to address Israel&rsquo;s Knesset, offering full diplomatic recognition in exchange for occupied land.</mark> <mark class="hl-g">His speech shattered thirty years of diplomatic taboo and prompted</mark> <mark class="hl-p">Begin to make a reciprocal visit to Ismailia in December 1977.</mark> However, direct negotiations soon stalled over Israeli settlements in Sinai and competing claims over Palestinian rights.</p>

            <p><mark class="hl-g">To break this deadlock, United States President Jimmy Carter invited Sadat and Begin to thirteen days of secluded talks at Camp David in September 1978.</mark> <mark class="hl-y">Carter&rsquo;s mediation produced the Camp David Accords, setting one framework for bilateral Egypt–Israel peace and a second for five-year Palestinian autonomy.</mark> <mark class="hl-g">These agreements led directly to the signing of the Treaty of Washington on 26 March 1979,</mark> <mark class="hl-p">returning Sinai in phased stages and evacuating Yamit by April 1982 in return for full diplomatic ties and free Suez shipping, though Arab League states suspended Egypt and Palestinian leaders protested that statehood stayed unresolved.</mark></p>
          </div>

          <aside class="wm-rail">
            <div class="wm-call" style="--cc:${P.kt[3].main};--cw:${P.kt[3].wash};">
              <b>Clear Beginning &rarr; End</b>
              <p>Flows smoothly across 1975–77 pressures &rarr; Nov 1977 visit &rarr; Sep 1978 summit &rarr; 26 Mar 1979 treaty signing.</p>
            </div>
            <div class="wm-call" style="--cc:#6B21A8;--cw:#FAF5FF;">
              <b>3+ Aspects Past Level 2</b>
              <p>Using only the 2 bullets caps Q2 at Level 2. Adding Cairo bread riots, Begin&rsquo;s Ismailia visit, and Yamit unlocks <b>7–8/8</b>.</p>
            </div>
            <div class="wm-call" style="--cc:#166534;--cw:#F0FDF4;">
              <b>Explicit Causal Glue</b>
              <p><i>&ldquo;As a result&hellip;&rdquo;</i>, <i>&ldquo;This urgency directly triggered&hellip;&rdquo;</i>, and <i>&ldquo;To break this deadlock&hellip;&rdquo;</i> turn events into analysis.</p>
            </div>
            <div class="wm-call" style="--cc:#B45309;--cw:#FFFBEB;">
              <b>Balanced Perspectives</b>
              <p>Notes both bilateral diplomatic gains and Arab League / Palestinian objections calmly and factually.</p>
            </div>
          </aside>
        </div>

        <div class="cme-chain-strip" style="--c:${P.kt[3].main};--w:${P.kt[3].wash};">
          <div><b>STAGE 1 &middot; 1975–77 CONTEXT</b><span>Suez reopens, Cairo bread riots &amp; Begin wins &rarr; Sadat seeks direct breakthrough</span></div>
          <div class="cme-cs-arr">&rarr;</div>
          <div><b>STAGE 2 &middot; NOV 77–SEP 78</b><span>Knesset speech &rarr; Ismailia stall &rarr; Carter brokers 13-day Camp David Accords</span></div>
          <div class="cme-cs-arr">&rarr;</div>
          <div><b>STAGE 3 &middot; 26 MAR 1979</b><span>Treaty of Washington: Sinai return &amp; Yamit exit; Arab League boycott follows</span></div>
        </div>

        <div class="wng-ex-note wng-ex-note-lt" style="background:${P.kt[3].wash};border-left-color:${P.kt[3].main};color:#14233C;">
          <b style="color:${P.kt[3].main};">Style Check (250 words, zero parentheses):</b> Dates sit naturally inside running prose (<i>&ldquo;in November 1977&rdquo;</i>, never <i>&ldquo;(1977)&rdquo;</i>). Write strictly in past-tense third person &mdash; never as a diary.
        </div>
        ${c75.ftr}
      </div>
    </div>
  </section>`);

  // -----------------------------------------------------------------------
  // p. 76 (V): Colour-Annotated Grade 8–9 Model (3 of 5) — Q3 Opt 1 IDF (1948) [8m]
  // -----------------------------------------------------------------------
  const c76 = runningChrome(pQ3a, '<b>Colour-Annotated Model (3 of 5)</b>', 'Q3 Option 1 · 8 Marks', P.kt[1].main);
  pages.push(`
  <section class="page ${c76.sideCls} cf-page" data-page="${pQ3a}" data-kind="exam-model" style="--c:${P.kt[1].main};">
    <header class="vh" style="--c:${P.kt[1].main};">
      <div class="vh-main">
        <div class="vh-kt">Paper 2P Grade 8–9 Worked Model (3 of 5) &middot; Question 3 Option 1 [8 marks]</div>
        <h1>Model Answer: Q3 Opt 1 &mdash; Creation of the IDF (1948)</h1>
        <div class="vh-q">&ldquo;Explain the importance of the creation of the Israeli Defence Forces (1948) for the survival of the state of Israel.&rdquo;</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill"><b>8/8</b><span>~11 MINS</span></div>
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml(P.kt[1].main)}
      <div class="c-inner wng-mod-inner">
        ${CME_HL_LEGEND([['b', 'Importance Claim (X → Y)'], ['y', 'Dated Own Knowledge'], ['g', 'Mini-Judgement Back to Y']])}

        <div class="wm-layout">
          <div class="wm-prose wm-prose-12">
            <p><mark class="hl-b">The creation of the Israeli Defence Forces in May 1948 was decisive for the survival of Israel because it merged divided underground militias into one disciplined national army during a five-front invasion.</mark> Before statehood, Jewish fighters were split across the Haganah, Irgun, and Lehi under rival leaders with severe shortages of armour and aircraft. <mark class="hl-y">By unifying all three groups under one command, Prime Minister David Ben-Gurion achieved military coordination that the five invading Arab armies lacked. During the four-week First Truce in June 1948, the reorganised IDF absorbed rifles, artillery, and Avia S-199 fighters flown in through the Czech arms deal and expanded towards 100,000 troops.</mark> <mark class="hl-g">This made a vital difference to Israel&rsquo;s survival because, once fighting resumed from July onwards, coordinated IDF brigades widened the Burma Road corridor to West Jerusalem, broke Egyptian lines in the south, and secured 78 per cent of former Mandate land behind the 1949 Green Line.</mark></p>

            <p><mark class="hl-b">Equally important for long-term survival, the IDF established compulsory military service and rapid reserve mobilisation across a small, vulnerable state.</mark> Because <mark class="hl-y">neighbouring Arab governments signed temporary 1949 armistices rather than peace treaties and cross-border fedayeen raids persisted, Israel paired immigration under the 1950 Law of Return with citizen-soldier training so frontier settlements could mobilise quickly.</mark> Bringing armed factions under elected state authority also prevented dangerous internal armed splits inside the new republic. <mark class="hl-g">Overall, creating the IDF was crucial for Israel&rsquo;s survival because it enabled the state both to win in 1948–49 and to deter hostile neighbours afterwards.</mark></p>
          </div>

          <aside class="wm-rail">
            <div class="wm-call" style="--cc:${P.kt[1].main};--cw:${P.kt[1].wash};">
              <b>Anchored to Target Y</b>
              <p>Every paragraph opens and closes answering <i>&ldquo;what difference did it make for the survival of Israel?&rdquo;</i></p>
            </div>
            <div class="wm-call" style="--cc:#B45309;--cw:#FFFBEB;">
              <b>Precision Evidence</b>
              <p><i>Haganah/Irgun/Lehi</i>, <i>June 1948 truce</i>, <i>Czech arms deal</i>, <i>Burma Road</i>, <i>78% Green Line</i>, and <i>1950 Law of Return</i>.</p>
            </div>
            <div class="wm-call" style="--cc:#166534;--cw:#F0FDF4;">
              <b>Immediate + Lasting Impact</b>
              <p>Paragraph 1 explains 1948–49 battlefield survival; Paragraph 2 explains post-1949 reserves and state unity.</p>
            </div>
            <div class="wm-call" style="--cc:#6B21A8;--cw:#FAF5FF;">
              <b>Not a War Story</b>
              <p>Uses 1948–49 battles strictly as proof of unified command rather than turning Q3 into a Q2 chronology.</p>
            </div>
          </aside>
        </div>

        <div class="cme-chain-strip" style="--c:${P.kt[1].main};--w:${P.kt[1].wash};">
          <div><b>BEFORE MAY 1948</b><span>Separate militias (Haganah, Irgun, Lehi) &amp; acute heavy-weapon shortages</span></div>
          <div class="cme-cs-arr">&rarr;</div>
          <div><b>WHAT CHANGED (1948)</b><span>Single national IDF command, Czech arms airlift &amp; ~100,000 troops</span></div>
          <div class="cme-cs-arr">&rarr;</div>
          <div><b>DIFFERENCE FOR SURVIVAL (Y)</b><span>Won 1948–49 war (78% held) + citizen reserve system deterred attack</span></div>
        </div>

        <div class="wng-ex-note wng-ex-note-lt" style="background:${P.kt[1].wash};border-left-color:${P.kt[1].main};color:#14233C;">
          <b style="color:${P.kt[1].main};">Exam-Room Reminder (249 words, zero parentheses):</b> Pick <b>ONLY TWO</b> of the three Q3 options (~11 mins each). All three options are modelled across <b>pp.&nbsp;${pQ3a}–${pQ3c}</b>.
        </div>
        ${c76.ftr}
      </div>
    </div>
  </section>`);

  // -----------------------------------------------------------------------
  // p. 77 (R): Colour-Annotated Grade 8–9 Model (4 of 5) — Q3 Opt 2 PFLP Hijacks (1970) [8m]
  // -----------------------------------------------------------------------
  const c77 = runningChrome(pQ3b, '<b>Colour-Annotated Model (4 of 5)</b>', 'Q3 Option 2 · 8 Marks', P.kt[2].main);
  pages.push(`
  <section class="page ${c77.sideCls} cf-page" data-page="${pQ3b}" data-kind="exam-model" style="--c:${P.kt[2].main};">
    <header class="vh" style="--c:${P.kt[2].main};">
      <div class="vh-main">
        <div class="vh-kt">Paper 2P Grade 8–9 Worked Model (4 of 5) &middot; Question 3 Option 2 [8 marks]</div>
        <h1>Model Answer: Q3 Opt 2 &mdash; PFLP Aircraft Hijackings (1970)</h1>
        <div class="vh-q">&ldquo;Explain the importance of the PFLP aircraft hijackings (1970) for international attitudes towards the Palestinian issue.&rdquo;</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill"><b>8/8</b><span>~11 MINS</span></div>
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml(P.kt[2].main)}
      <div class="c-inner wng-mod-inner">
        ${CME_HL_LEGEND([['b', 'Importance Claim (X → Y)'], ['y', 'Dated Own Knowledge'], ['g', 'Mini-Judgement Back to Y']])}

        <div class="wm-layout">
          <div class="wm-prose wm-prose-12">
            <p><mark class="hl-b">The PFLP aircraft hijackings of September 1970 mattered for international attitudes because they forced the Palestinian issue onto global television screens after years of diplomatic neglect.</mark> Before 1970, Western capitals largely treated displaced Palestinians as a humanitarian question rather than a political nation, reflected in <mark class="hl-y">United Nations Resolution 242 mentioning only a refugee problem. From 6 September 1970, Dr George Habash&rsquo;s Popular Front for the Liberation of Palestine hijacked four Western passenger airliners and blew up three empty jets at Dawson&rsquo;s Field in Jordan before international cameras.</mark> <mark class="hl-g">This changed international awareness rapidly because foreign publics and governments could no longer ignore stateless camp communities or assume Arab states alone spoke for Palestinians.</mark></p>

            <p><mark class="hl-b">However, the hijackings proved even more significant by provoking intense Western condemnation and linking the Palestinian cause with international terrorism.</mark> <mark class="hl-y">Holding over three hundred civilian passengers hostage led the United States and European governments to tighten global airport security, brand PLO factions as terrorists, and show deeper sympathy for Israeli security concerns. Regionally, open defiance of King Hussein triggered the Black September civil war in Jordan and the expulsion of the PLO to Lebanon by mid-1971,</mark> while Washington refused official talks with Yasser Arafat until he renounced terrorism at the United Nations in December 1988. <mark class="hl-g">Overall, the 1970 hijackings transformed international attitudes by winning sudden global publicity at the steep cost of long-term Western diplomatic isolation.</mark></p>
          </div>

          <aside class="wm-rail">
            <div class="wm-call" style="--cc:${P.kt[2].main};--cw:${P.kt[2].wash};">
              <b>Weighs Both Shifts</b>
              <p>Balances <i>global publicity</i> (Paragraph 1) against <i>Western terrorism backlash</i> (Paragraph 2) for top-band depth.</p>
            </div>
            <div class="wm-call" style="--cc:#B45309;--cw:#FFFBEB;">
              <b>Sharp 1970 Detail</b>
              <p><i>Resolution 242</i>, <i>6 September 1970</i>, <i>George Habash</i>, <i>Dawson&rsquo;s Field</i>, <i>300+ hostages</i>, <i>Black September</i>, and <i>Dec 1988</i>.</p>
            </div>
            <div class="wm-call" style="--cc:#166534;--cw:#F0FDF4;">
              <b>Calm Impartiality</b>
              <p>Explains militant motives and international condemnation neutrally for top-band exam balance.</p>
            </div>
            <div class="wm-call" style="--cc:#6B21A8;--cw:#FAF5FF;">
              <b>No 1972 Drift</b>
              <p>Stays tightly focused on the 1970 PFLP hijackings rather than turning into an essay on the 1972 Munich attack.</p>
            </div>
          </aside>
        </div>

        <div class="cme-chain-strip" style="--c:${P.kt[2].main};--w:${P.kt[2].wash};">
          <div><b>BEFORE SEPT 1970</b><span>Largely viewed abroad as a humanitarian refugee question (Resolution 242)</span></div>
          <div class="cme-cs-arr">&rarr;</div>
          <div><b>DAWSON&rsquo;S FIELD SHOCK</b><span>4 Western airliners seized &amp; 3 empty jets blown up before world TV crews</span></div>
          <div class="cme-cs-arr">&rarr;</div>
          <div><b>ATTITUDE SHIFT (Y)</b><span>Instant worldwide headlines, yet Western terrorism stigma lasted until 1988</span></div>
        </div>

        <div class="wng-ex-note wng-ex-note-lt" style="background:${P.kt[2].wash};border-left-color:${P.kt[2].main};color:#14233C;">
          <b style="color:${P.kt[2].main};">Technique Tip (228 words, zero parentheses):</b> Pairing a &ldquo;before &rarr; shift&rdquo; first paragraph with a &ldquo;cost / limit&rdquo; second paragraph builds natural Level 3 analysis with zero wasted conclusion.
        </div>
        ${c77.ftr}
      </div>
    </div>
  </section>`);

  // -----------------------------------------------------------------------
  // p. 78 (V): Colour-Annotated Grade 8–9 Model (5 of 5) — Q3 Opt 3 Oil Crisis (1973) [8m]
  // -----------------------------------------------------------------------
  const c78 = runningChrome(pQ3c, '<b>Colour-Annotated Model (5 of 5)</b>', 'Q3 Option 3 · 8 Marks', P.kt[3].main);
  pages.push(`
  <section class="page ${c78.sideCls} cf-page" data-page="${pQ3c}" data-kind="exam-model" style="--c:${P.kt[3].main};">
    <header class="vh" style="--c:${P.kt[3].main};">
      <div class="vh-main">
        <div class="vh-kt">Paper 2P Grade 8–9 Worked Model (5 of 5) &middot; Question 3 Option 3 [8 marks]</div>
        <h1>Model Answer: Q3 Opt 3 &mdash; Oil Crisis (1973)</h1>
        <div class="vh-q">&ldquo;Explain the importance of the oil crisis (1973) for the involvement of the USA and the USSR in the Middle East.&rdquo;</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill"><b>8/8</b><span>~11 MINS</span></div>
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml(P.kt[3].main)}
      <div class="c-inner wng-mod-inner">
        ${CME_HL_LEGEND([['b', 'Importance Claim (X → Y)'], ['y', 'Dated Own Knowledge'], ['g', 'Mini-Judgement Back to Y']])}

        <div class="wm-layout">
          <div class="wm-prose wm-prose-12">
            <p><mark class="hl-b">The 1973 oil crisis was crucial for superpower involvement because it pushed the United States from passive backing of Israel into urgent, hands-on mediation.</mark> Before October 1973, Washington tolerated diplomatic stalemate after the Six-Day War while selling Israel Phantom jets. However, <mark class="hl-y">on 17 October 1973, Arab oil ministers inside OAPEC launched an embargo and production cuts against nations backing Israel, quadrupling global oil prices and sparking petrol queues and sharp inflation across America and Western Europe.</mark> Combined with the DEFCON 3 nuclear alert during the Yom Kippur War, this economic shock convinced President Nixon and Secretary of State Henry Kissinger that another regional war risked Western stability. <mark class="hl-g">As a result, American involvement deepened rapidly through Kissinger&rsquo;s shuttle diplomacy, delivering the Sinai I and Sinai II pullbacks and reopening the Suez Canal in June 1975.</mark></p>

            <p><mark class="hl-b">At the same time, the oil crisis sharply reduced the diplomatic role of the Soviet Union across the Middle East.</mark> Although <mark class="hl-y">Moscow had airlifted weapons to Egypt and Syria in October 1973 and pressed for a joint Geneva peace conference, Washington&rsquo;s urgent post-embargo drive allowed Kissinger to broker bilateral step-by-step deals directly with Cairo and Jerusalem. Because President Sadat wanted American aid and diplomatic leverage over Israel to recover Sinai, Egypt aligned decisively with Washington,</mark> sidelining the USSR from both the September 1978 Camp David summit and the 1979 Treaty of Washington. <mark class="hl-g">Overall, the 1973 oil crisis reshaped superpower involvement by making the United States the region&rsquo;s dominant mediator while pushing the Soviet Union to the margins.</mark></p>
          </div>

          <aside class="wm-rail">
            <div class="wm-call" style="--cc:${P.kt[3].main};--cw:${P.kt[3].wash};">
              <b>Covers BOTH Superpowers</b>
              <p>Paragraph 1 focuses squarely on the <b>USA</b>; Paragraph 2 tackles the <b>USSR</b> &mdash; guaranteeing zero half-answered stems.</p>
            </div>
            <div class="wm-call" style="--cc:#B45309;--cw:#FFFBEB;">
              <b>Concrete 1973–75 Facts</b>
              <p><i>17 Oct 1973</i>, <i>OAPEC</i>, <i>&times;4 prices</i>, <i>DEFCON 3</i>, <i>Sinai I &amp; II</i>, <i>June 1975 Suez</i>, and <i>Geneva vs bilateral talks</i>.</p>
            </div>
            <div class="wm-call" style="--cc:#166534;--cw:#F0FDF4;">
              <b>Economy &rarr; Diplomacy Link</b>
              <p>Explains clearly <i>why</i> petrol queues forced Washington to step in and draw Sadat away from Moscow.</p>
            </div>
            <div class="wm-call" style="--cc:#6B21A8;--cw:#FAF5FF;">
              <b>Zero Battle-Story Drift</b>
              <p>Mentions October 1973 airlifts and DEFCON 3 strictly to prove superpower stakes, not to retell tank battles.</p>
            </div>
          </aside>
        </div>

        <div class="cme-chain-strip" style="--c:${P.kt[3].main};--w:${P.kt[3].wash};">
          <div><b>BEFORE OCT 1973</b><span>USA backed Israel passively; USSR armed Egypt &amp; Syria in stalemate</span></div>
          <div class="cme-cs-arr">&rarr;</div>
          <div><b>OAPEC OIL SHOCK</b><span>Crude oil &times;4, Western fuel queues &amp; DEFCON 3 raised global stakes</span></div>
          <div class="cme-cs-arr">&rarr;</div>
          <div><b>USA &amp; USSR SHIFT (Y)</b><span>USA led shuttle diplomacy &amp; Camp David; USSR sidelined from talks</span></div>
        </div>

        <div class="wng-ex-note wng-ex-note-lt" style="background:${P.kt[3].wash};border-left-color:${P.kt[3].main};color:#14233C;">
          <b style="color:${P.kt[3].main};">Turn Over (p.&nbsp;${pClinic}):</b> Compare weak Level 1/2 paragraphs side by side with Grade 8–9 rewrites in our <b>Examiner Upgrade Clinic</b> (251 words above, zero parentheses).
        </div>
        ${c78.ftr}
      </div>
    </div>
  </section>`);

  // -----------------------------------------------------------------------
  // p. 79 (R): Grade 5 -> Grade 9 Examiner Upgrade Clinic (Paper 2P)
  // -----------------------------------------------------------------------
  const c79 = runningChrome(pClinic, '<b>Examiner Upgrade Clinic</b>', 'Paper 2P · Grade 5 → Grade 9', P.navy);
  pages.push(`
  <section class="page ${c79.sideCls} cf-page" data-page="${pClinic}" data-kind="exam-model" style="--c:${P.navy};">
    <header class="vh" style="--c:${P.navy};">
      <div class="vh-main">
        <div class="vh-kt">Paper 2P Exam Masterclass &middot; Side-by-Side Examiner Upgrade Clinic</div>
        <h1>Grade 5 &rarr; Grade 9 Upgrade Clinic (Paper 2P)</h1>
        <div class="vh-q">Spot the exact wording shifts that lift a solid Level 2 paragraph into top-band Level 3 marks across Q1, Q2, and Q3.</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill"><b>G5&rarr;G9</b><span>CLINIC</span></div>
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml(P.navy)}
      <div class="c-inner wng-mod-inner" style="gap:11px;">
        ${CME_HL_LEGEND([['b', 'Target Command Word'], ['y', 'Precise Actor & Date'], ['g', 'Explicit Causal / Impact Link']])}

        <div class="cme-clinic-grid">
          <div class="cme-clinic-row" style="--c:${P.kt[1].main};--w:${P.kt[1].wash};">
            <div class="cme-cr-hd"><b>Q1 &middot; CONSEQUENCE [4 MARKS]</b><span>Israeli raid on Samu, 1966</span></div>
            <div class="cme-cr-cols">
              <div class="cme-cr-bad">
                <span class="cme-badge-bad">GRADE 4–5 &middot; 2 / 4 MARKS (RETELLS CAUSE)</span>
                <p>&ldquo;Fatah planted a landmine that killed three Israeli soldiers, so Israel sent tanks into Samu and knocked down houses. This made Arabs angry with Israel.&rdquo;</p>
                <small><b>Why it stalls:</b> Retells the trigger and event instead of explaining a specific outcome after the raid.</small>
              </div>
              <div class="cme-cr-good">
                <span class="cme-badge-good">GRADE 8–9 &middot; 4 / 4 MARKS (OUTCOME AFTER)</span>
                <p><mark class="hl-b">&ldquo;One consequence of the Samu raid in November 1966</mark> was that it <mark class="hl-b">destabilised Jordan&rsquo;s rule in the West Bank.</mark> <mark class="hl-y">Israeli troops killed fifteen Jordanian soldiers and flattened over one hundred homes,</mark> <mark class="hl-g">sparking Palestinian protests against King Hussein and pushing Arab states closer to the May 1967 crisis.&rdquo;</mark></p>
              </div>
            </div>
          </div>

          <div class="cme-clinic-row" style="--c:${P.kt[2].main};--w:${P.kt[2].wash};">
            <div class="cme-cr-hd"><b>Q2 &middot; ANALYTICAL NARRATIVE [8 MARKS]</b><span>Treaty of Washington, 1979</span></div>
            <div class="cme-cr-cols">
              <div class="cme-cr-bad">
                <span class="cme-badge-bad">GRADE 5 &middot; 4–5 / 8 MARKS (UNLINKED LIST)</span>
                <p>&ldquo;First Sadat visited Israel in 1977 and gave a speech. Next Jimmy Carter held the Camp David talks in 1978. Finally Israel and Egypt signed a peace treaty in 1979.&rdquo;</p>
                <small><b>Why it stalls:</b> Diary-style sequence using only the two bullets with zero causal links between stages.</small>
              </div>
              <div class="cme-cr-good">
                <span class="cme-badge-good">GRADE 8–9 &middot; 8 / 8 MARKS (LINKED CHAIN + 3RD ASPECT)</span>
                <p><mark class="hl-y">&ldquo;After Cairo&rsquo;s January 1977 bread riots,</mark> <mark class="hl-g">economic pressure drove</mark> <mark class="hl-b">Sadat to address Israel&rsquo;s Knesset in November 1977.</mark> <mark class="hl-g">When follow-up talks at Ismailia stalled over settlements, Carter convened thirteen days at Camp David in September 1978,</mark> <mark class="hl-g">creating the bilateral framework that led directly to</mark> <mark class="hl-y">the March 1979 Treaty of Washington.&rdquo;</mark></p>
              </div>
            </div>
          </div>

          <div class="cme-clinic-row" style="--c:${P.kt[3].main};--w:${P.kt[3].wash};">
            <div class="cme-cr-hd"><b>Q3 &middot; IMPORTANCE OF X FOR Y [8 MARKS]</b><span>Oil crisis, 1973, for USA &amp; USSR involvement</span></div>
            <div class="cme-cr-cols">
              <div class="cme-cr-bad">
                <span class="cme-badge-bad">GRADE 5 &middot; 4–5 / 8 MARKS (DESCRIBES X ONLY)</span>
                <p>&ldquo;In 1973 Arab countries cut oil supplies during the Yom Kippur War. Oil became four times more expensive and drivers waited in long petrol queues across Western cities.&rdquo;</p>
                <small><b>Why it stalls:</b> Good facts on the oil shock, yet never explains how USA or USSR involvement actually changed.</small>
              </div>
              <div class="cme-cr-good">
                <span class="cme-badge-good">GRADE 8–9 &middot; 8 / 8 MARKS (TIES X DIRECTLY TO Y)</span>
                <p><mark class="hl-y">&ldquo;Quadrupling oil prices after 17 October 1973</mark> <mark class="hl-b">transformed United States involvement</mark> <mark class="hl-g">by convincing Nixon and Kissinger that diplomatic stalemate risked Western economic crisis.</mark> <mark class="hl-g">As a result, Kissinger launched bilateral shuttle diplomacy for Sinai I and II,</mark> <mark class="hl-b">making Washington the main mediator while sidelining the Soviet Union.&rdquo;</mark></p>
              </div>
            </div>
          </div>
        </div>

        <div class="cme-l3-check">
          <div class="cme-l3-hd">PAPER 2P LEVEL 3 SELF-CHECK &mdash; TICK BEFORE MARKING YOUR EXERCISE-BOOK ATTEMPT</div>
          <div class="cme-l3-grid">
            <span><span class="cme-chk-sq"></span><b>Q1:</b> Starts strictly AFTER the event (zero causes)</span>
            <span><span class="cme-chk-sq"></span><b>Q2:</b> Covers 3+ chronological aspects beyond 2 bullets</span>
            <span><span class="cme-chk-sq"></span><b>Q2:</b> Causal glue links every stage transition</span>
            <span><span class="cme-chk-sq"></span><b>Q3:</b> Picked 2 of 3 options &mdash; every paragraph tied to Y</span>
            <span><span class="cme-chk-sq"></span><b>Precision:</b> Named actors &amp; dates; zero parentheses</span>
            <span><span class="cme-chk-sq"></span><b>Scope:</b> Strictly 1945–Nov 1995; perspectives calm</span>
          </div>
        </div>

        <div class="wng-ex-note" style="padding:10px 14px;font-size:9.6px;">
          <b>Next Section &rarr; 4-Page Fillable Visual Timeline (pp.&nbsp;${L.orgStart}–${L.orgEnd}):</b> Rebuild all three Key Topics chronologically from memory using the Word Banks and the <b>55-Minute Paper 2P Exam Clock</b> on <b>p.&nbsp;${L.orgEnd}</b>.
        </div>
        ${c79.ftr}
      </div>
    </div>
  </section>`);

  return pages;
}

export const CME_COLOUR_CONFIG = {
  unitId: 'cme_new',
  slug: 'conflict-in-the-middle-east',
  editionId: 'HS-CRB-CME-COLOUR-90P-V15',
  p79Card3Title: 'Guided Visual Tours',
  p79Card5Text: 'Practise Q1–Q3 exam stems, check consequence, narrative and importance models, and review browser-private Grade 8–9 feedback.',
  versionLabel: 'v15',
  designTheme: 'C',
  interiorBleed: true,
  pageCount: 90,
  examPageCount: 8,
  ctxHasQr: false,
  ctxBannerHtml: `<b>Background Context Only &mdash; Not Examined Directly</b>
        <span>Edexcel Paper 2P exam questions start in <b>1945</b>. Read this page once to understand why Jewish and Arab claims collided &mdash; no recall spread for <span style="white-space:nowrap;">1915&ndash;39.</span></span>`,
  uploadSheetFile: 'KDP_UPLOAD_SHEET_CME_COLOUR_90P_V15.md',
  fileBase: 'HistoryStep-CME-Colour-Active-Recall-KDP',
  uploadPrices: [
    [9.99, ' *(Recommended Launch — £2.71 net)*'],
    [10.99, ' *(Post-25 Reviews Peak — £3.31 net)*'],
    [11.99, ''],
  ],
  previewShotPages: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 62, 63, 64, 65, 66, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90],
  // p. 2 v2 Illustrated Journey: short, scannable checklist bullets (<= ~48 chars each)
  p2StepBullets: [
    ['<b>15</b> colour topic pages + Key Terms', '<b>7</b> full-page maps beside the notes', 'Open Lesson &amp; <b>Quick Story Audio</b> QRs', '14 Treaties (p. 29) &amp; Who&rsquo;s Who (pp. 30–31)'],
    ['Cover the left-hand <b>Recall Key</b>', 'Write <b>3 facts</b> per pillar from memory', 'Or scan the <b>Audio QR</b> &amp; say it aloud', 'Uncover, then fix gaps in <b>green pen</b>'],
    ['<b>80</b> quiz Qs + <b>Mark &amp; Fix</b> QRs', 'Full Paper 2P mock paper (p. 77)', '<b>5</b> colour-annotated Grade 8–9 models', '4-page fillable timeline (pp. 84–87)'],
  ],
  p2Steps: [
    [
      'Part 1 — Visual Pages, 7 Full Maps & Active Studio (Pages 6–31)',
      'Skim the <b>1915–39 Background Context</b> (p. 6, not examined directly), then master all <b>15 examined colour topic pages</b> — each with a top-right <b>Open Lesson QR</b>, <b>6 Key Terms</b>, <b>Active Revision Studio</b> scrap-paper tasks, <b>Quick Story Audio QRs on every visual</b>, and <b>7 full-page Atlas maps beside their notes</b>. Finish with 14 Treaties (p. 29) &amp; Who&rsquo;s Who (pp. 30–31).',
    ],
    [
      'Part 2 — 15 Facing Active Recall Spreads (Pages 34–63)',
      'Every spread pairs a <b>Left-Hand 1-Min Recall Key</b> with a matching <b>Right-Hand 1-Min Recall Sheet</b>. Cover the left page (or fold it back), write 3 facts per pillar on the spacious 8.5&nbsp;mm lines — OR scan the top-right <b>1-MIN AUDIO QR</b> and <b>say them out loud</b> — then uncover immediately to check and fix every gap in <b>green pen</b>.',
    ],
    [
      'Part 3 — 80 Quiz Qs, Mock Paper, Models & Timeline (Pages 66–87)',
      'Test all <b>80 Quick-Fire Retrieval Questions</b> (pp. 66–73) with the compact 2-page Answer Key (pp. 74–75), attempt our full <b>Paper 2P Mock Exam Paper</b> (p. 77), study <b>5 colour-annotated Grade 8–9 models &amp; Upgrade Clinic</b> (pp. 78–83), and complete the <b>4-page Fillable Timeline</b> (pp. 84–87, with the 55-minute Exam Clock).',
    ],
  ],
  backCoverBenefits: [
    '<b>1. Visual Revision Guide + 7 Full-Page Maps:</b> 15 colour topic pages (+ 1915–39 context) with Open Lesson QRs, 6 Key Terms, Active Revision Studio tasks, Quick Story Audio QRs on every visual, 7 giant maps, 14 key treaties &amp; 16 portraits.',
    '<b>2. 15 Facing Write-In Recall Spreads:</b> Every left-hand 1-minute recall summary sits opposite a spacious 8.5&nbsp;mm write-in sheet. Cover the left page, write or say key facts aloud using free audio QR codes, then check and fix gaps immediately.',
    '<b>3. 80 Quiz Qs, Full Mock Paper &amp; 5 Colour Models:</b> Rapid non-MCQ retrieval questions with a compact 2-page Answer Key, a full Paper 2P Mock Exam Paper, 5 colour-annotated Grade 8–9 model answers + Upgrade Clinic, and a 4-page fillable visual timeline.',
  ],
  titleOverrides: {
    'images/cme_nasser_1956.jpg': 'Official Portrait of Gamal Abdel Nasser (1956)',
    'images/cme_new/kt3/cme_l9_banner_camp_david_signing_1978.jpg': 'Camp David Accords Signing: Sadat, Carter & Begin (1978)',
    'images/cme_bengurion_declaration_1948.jpg': 'David Ben-Gurion Declaring Israel’s Independence (1948)',
    'images/cme_port_said_british_troops_1956.jpg': 'Port Said Harbour During the Suez Crisis (Nov 1956)',
    'images/cme_paratroopers_western_wall_1967.jpg': 'Israeli Paratroopers at the Western Wall (7 June 1967)',
    'images/cme_plate_kfar_etzion_settlement_1967.jpg': 'Kfar Etzion Settlement Sign, West Bank (Sep 1967)',
    'images/cme_karameh_battle_1968.jpg': 'King Hussein Inspecting Tank After Karameh (1968)',
    'images/cme_egyptians_crossing_suez_1973.jpg': 'Egyptian Troops Breaching the Bar-Lev Line (Oct 1973)',
    'images/cme_treaty_triple_handshake_1979.jpg': 'White House Peace Treaty Handshake (26 March 1979)',
    'images/upgraded/gcse-cw-cme/cme_l10_us_marines_beirut_1983.jpg': 'US Peacekeepers at Beirut Airport Perimeter (1983)',
    'units/cme_new/assets/cme_intifada_gaza_dec1987_sharir.jpg': 'First Intifada Confrontation in Gaza Strip (Dec 1987)',
    'images/cme_oslo_handshake_1993.jpg': 'Historic Oslo I Handshake, White House Lawn (1993)',
    'images/cme_new/kt1/cme_l3_iconic_nasser_cairo_1956.jpg': 'President Gamal Abdel Nasser in Cairo (Aug 1956)',
    'images/ks3_cold_war/cw_l2_cameo_truman_portrait_1945.jpg': 'Portrait of President Harry S. Truman (1945)',
    'units/cme_new/assets/cme_david_ben_gurion__d597_087_.jpg': 'Portrait of David Ben-Gurion (c. 1946)',
    'images/cme_king_abdullah_i_beaton_1942.jpg': 'Portrait of King Abdullah I of Jordan (Cecil Beaton)',
    'units/cme_new/assets/card_eshkol.png': 'Portrait of Prime Minister Levi Eshkol (1964)',
    'images/cme_new/hafez_al_assad_1977_nara.jpg': 'President Hafez al-Assad of Syria (1977)',
    'units/cme_new/assets/anwar_sadat.jpg': 'Official Portrait of President Anwar Sadat (1980)',
    'units/cme_new/assets/carter_congress_camp_david_1978.jpg': 'President Jimmy Carter Addressing Congress (1978)',
    'units/cme_new/assets/cme_rabin_oslo2_sep1995_hadani.jpg': 'PM Yitzhak Rabin En Route to Oslo II Signing (1995)',
    'units/cme_new/assets/henry_kissinger.jpg': 'US Secretary of State Henry Kissinger (Jan 1974)',
  },
  repoOverrides: {
    'images/cme_nasser_1956.jpg': 'Egyptian State Archive (PD-Egypt)',
    'units/cme_new/assets/cme_david_ben_gurion__d597_087_.jpg': 'Israel State Archives',
    'units/cme_new/assets/card_eshkol.png': 'Wikimedia Commons / Israel GPO',
  },
  p80Disclaimer: '<b>Board Disclaimer:</b> Independently mapped to Pearson Edexcel GCSE (9–1) History Paper 2, Option P5 (1HI0/P5), 2026+ revised assessment model. Independent publication; not endorsed by or affiliated with Pearson Education Ltd.',
  extraCss: `
body.theme-c .vr-page[data-topic="lesson_0"] .vr-fig img.hero-tall { max-height: 174px !important; }
body.theme-c .vr-page[data-topic="lesson_0"] .vf-chain { margin-bottom: 7px; }
body.theme-c .vr-page[data-topic="lesson_0"] .vr-main { margin-bottom: 7px; }
body.theme-c .vr-page[data-topic="lesson_0"] .vr-col-l { gap: 6px; }
body.theme-c .vr-page[data-topic="lesson_0"] .vr-sec li { margin-bottom: 2px; line-height: 1.29; }
body.theme-c .vr-page[data-topic="lesson_0"] .vj { margin-bottom: 7px; }
body.theme-c .vr-page[data-topic="lesson_5"] .vr-fig { background: #F5F1E8 !important; border: 0.8px solid #E2D9C8; }
body.theme-c .vr-page[data-topic="lesson_9"] .vr-fig { background: #F5F1E8 !important; border: 0.8px solid #E2D9C8; }
body.theme-c .vr-page[data-topic="lesson_9"] .vr-fig img.hero-wide { max-height: 196px !important; }
body.theme-c .vr-page[data-topic="lesson_9"] .vr-col-r { gap: 8.5px !important; }
body.theme-c .vr-page[data-topic="lesson_9"] .vb-sig.v5d-sig { padding: 7.5px 10px !important; }
body.theme-c .vr-page[data-topic="lesson_9"] .vb-figs.v5d-figs { padding: 7.5px 10px !important; }
body.theme-c .exam-bar { font-size: 8.65px !important; gap: 10px !important; }
body.theme-c .exam-bar > span { white-space: nowrap !important; }
.fto-link-line { border-bottom: 1.05px solid #64748b !important; }
.fto-wb { margin-top: 7.5px !important; }
.cme-chk-sq { display: inline-block; width: 9px; height: 9px; border: 1.15px solid #0F766E; border-radius: 1.5px; margin-right: 5px; vertical-align: -1px; background: #FFFFFF; }

/* ---- CME 90p v15 Paper 2P Exam Masterclass & Colour-Annotated Models (pp. 76–83) ---- */
.cme-time-bar { display: flex; height: 22px; border-radius: 5px; overflow: hidden; font-size: 8.4px; font-weight: 800; color: #FFFFFF; text-align: center; line-height: 22px; flex: 0 0 auto; }
.cme-mock-inner { gap: 15px !important; }
.cme-mock-inner .wng-stem-box { padding: 15px 17px; }
.cme-mock-inner .wng-stem-txt { font-size: 13.6px; line-height: 1.44; }
.cme-mock-inner .wng-bul-box { padding: 10px 14px; font-size: 10.4px; }
.cme-mock-inner .wng-q3-row { padding: 13px 14px; font-size: 11.0px; }
.cme-mock-inner .wng-plan-strip { padding: 11px 13px; }
.cme-ps-hd { font-size: 8.2px; font-weight: 800; letter-spacing: 0.07em; color: #14233C; margin-bottom: 6px; }
.cme-ps-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 9px; }
.cme-ps-grid > div { background: #FFFFFF; border: 0.8px solid #CBD5E1; border-top: 2px solid #0F766E; border-radius: 0 0 4px 4px; padding: 7px 8px; }
.cme-ps-grid > div > b { display: block; font-size: 8.6px; color: #14233C; margin-bottom: 2px; }
.cme-ps-grid span { display: block; font-size: 8.4px; line-height: 1.34; color: #334155; }
.cme-contrast-box { background: #FAF7F0; border: 1px solid #DFD5C0; border-top: 3px solid #991B1B; border-radius: 0 0 6px 6px; padding: 11px 13px; flex: 0 0 auto; }
.cme-cb-hd { font-size: 8.4px; font-weight: 800; letter-spacing: 0.07em; color: #991B1B; margin-bottom: 7px; }
.cme-tbl { width: 100%; border-collapse: collapse; font-size: 10.1px; background: #FFFFFF; }
.cme-tbl th { background: #14233C; color: #FFFFFF; text-align: left; padding: 6.5px 9px; font-size: 8.7px; letter-spacing: 0.04em; text-transform: uppercase; }
.cme-tbl td { padding: 11px 9px; border-bottom: 0.8px solid #CBD5E1; vertical-align: top; line-height: 1.44; color: #1E293B; }
.cme-tbl tr:last-child td { border-bottom: none; }
.cme-chain-strip { display: grid; grid-template-columns: 1fr 18px 1fr 18px 1fr; gap: 4px; align-items: stretch; background: var(--w, #F8FAFC); border: 1px solid #CBD5E1; border-top: 3px solid var(--c, #14233C); border-radius: 0 0 6px 6px; padding: 10px 11px; flex: 0 0 auto; }
.cme-chain-strip > div:not(.cme-cs-arr) { background: #FFFFFF; border: 0.8px solid #CBD5E1; border-radius: 4px; padding: 7.5px 9px; }
.cme-chain-strip b { display: block; font-size: 8.2px; font-weight: 800; letter-spacing: 0.06em; color: var(--c, #14233C); margin-bottom: 2.5px; }
.cme-chain-strip span { display: block; font-size: 9.4px; line-height: 1.36; color: #1E293B; }
.cme-cs-arr { display: flex; align-items: center; justify-content: center; font-size: 15px; font-weight: 800; color: var(--c, #14233C); }
.cme-clinic-grid { flex: 1 1 auto; display: flex; flex-direction: column; gap: 11px; min-height: 0; }
.cme-clinic-row { flex: 1 1 auto; display: flex; flex-direction: column; border: 1px solid #CBD5E1; border-top: 3px solid var(--c); border-radius: 0 0 6px 6px; background: #FFFFFF; overflow: hidden; }
.cme-cr-hd { background: var(--w); border-bottom: 0.8px solid #CBD5E1; padding: 5.5px 11px; display: flex; justify-content: space-between; align-items: center; font-size: 8.6px; }
.cme-cr-hd b { color: var(--c); letter-spacing: 0.06em; }
.cme-cr-hd span { color: #334155; font-weight: 700; }
.cme-cr-cols { flex: 1 1 auto; display: grid; grid-template-columns: 0.88fr 1.18fr; gap: 0; }
.cme-cr-bad { background: #FFFBF8; border-right: 1px dashed #CBD5E1; padding: 11px 12px; display: flex; flex-direction: column; gap: 6px; }
.cme-cr-good { background: #FFFFFF; padding: 11px 13px; display: flex; flex-direction: column; gap: 6px; }
.cme-badge-bad { display: inline-block; align-self: flex-start; font-size: 7.5px; font-weight: 800; letter-spacing: 0.05em; color: #991B1B; background: #FEE2E2; padding: 2px 7px; border-radius: 99px; }
.cme-badge-good { display: inline-block; align-self: flex-start; font-size: 7.5px; font-weight: 800; letter-spacing: 0.05em; color: #166534; background: #DCFCE7; padding: 2px 7px; border-radius: 99px; }
.cme-cr-bad p { font-family: 'Lora', serif; font-size: 12.1px; line-height: 1.48; color: #475569; }
.cme-cr-bad small { font-size: 9.1px; line-height: 1.38; color: #991B1B; margin-top: auto; }
.cme-cr-good p { font-family: 'Lora', serif; font-size: 12.8px; line-height: 1.52; color: #0F172A; }
.cme-l3-check { background: #EEF7F6; border: 1px solid #99D5CE; border-left: 4px solid #0F766E; border-radius: 0 6px 6px 0; padding: 9px 13px; flex: 0 0 auto; }
.cme-l3-hd { font-size: 8.3px; font-weight: 800; letter-spacing: 0.06em; color: #0F766E; margin-bottom: 5px; }
.cme-l3-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 3.5px 14px; font-size: 9.4px; line-height: 1.34; color: #14233C; }
`,

  // Combined Title + ": " + Subtitle = 74 + 2 + 67 = 143 chars (strictly <= 148!)
  title: 'For Edexcel GCSE History: Conflict in the Middle East 1945–95 Guide & Workbook',
  coverTitle: 'Conflict in the Middle East',
  coverTitleFontPt: 38.5,
  coverYears: '1945–1995',
  subtitle: 'Paper 2 (1HI0/P5): Colour Notes, Recall, Mock Exam & Grade 9 Models',
  seriesName: 'HistoryStep GCSE Visual Revision & Active Recall Series',
  boardPill: 'For Edexcel GCSE · Paper 2P (1HI0/P5)',
  boardEyebrow: 'Independent GCSE History Visual Revision & Active Recall Book · For Edexcel 1HI0/P5 (2026+)',
  coverStrap: 'VISUAL REVISION, ACTIVE RECALL & PAPER 2P MODELS',
  coverImage: 'images/cme_new/kt3/cme_l9_banner_camp_david_signing_1978.jpg',
  coverPhotoPos: 'top',
  frontCoverCaption: 'Sadat, Carter & Begin — Camp David Accords (1978)',
  lookInsidePages: { v1: 7, map: 8, blurt: 79 },
  lookInsideLabels: ['Full-Colour Topic Page', '1947 Partition Atlas Map', 'Grade 8–9 Model Answer'],
  // v7 Retail Cover Fields (Option 1: Midnight Authority · Brand-Only Front · Zero Jargon)
  coverBoardBar: 'For Edexcel GCSE (9–1) History',
  coverExamPill: 'Paper 2 · 1HI0/P5',
  coverTypeBadge: 'All-in-One Colour Guide · Recall · Models',
  coverSteps: [
    ['1. Revise', 'Colour Notes & 7 Full Maps'],
    ['2. Recall', '15 Write-In Recall Spreads'],
    ['3. Master', '80 Qs + 5 Colour Models'],
  ],
  coverFootBold: 'Revise · Recall · Master Paper 2P',
  coverFootSub: '90 Full-Colour Pages · Active Recall & Grade 8–9 Models · Paper 2 (1HI0/P5)',
  p1Pillars: [
    ['Part 1 · Full Colour', '15 Visual Pages + 7 Full Maps'],
    ['Part 2 · Write-In Recall', '15 Recall Spreads + Audio QRs'],
    ['Part 3 · Exam Masterclass', '80 Qs + Mock & 5 Models'],
  ],
  coverEras: [
    ['1945–1963', 'Post-War Era & 1956'],
    ['1964–1973', '1967 & 1973 Wars'],
    ['1974–1995', 'Peace Talks to 1995'],
  ],
  p1EraCards: [
    {
      ktNum: 1, dates: 'Key Topic 1 · 1945–1963', title: 'Birth of Israel',
      bullets: [
        'End of Mandate & UN Resolution 181',
        '1948–49 War & Green Line armistices',
        'IDF, Law of Return & refugee crisis',
        'Nasser, Suez (1956) & Arab unity',
      ],
    },
    {
      ktNum: 2, dates: 'Key Topic 2 · 1964–1973', title: 'Escalating Conflict',
      bullets: [
        'Cairo Conference (1964) & Fatah raids',
        'Six-Day War (1967) & Resolution 242',
        'Hijacks, Black September & Munich',
        'Yom Kippur War (1973) & oil crisis',
      ],
    },
    {
      ktNum: 3, dates: 'Key Topic 3 · 1974–1995', title: 'Attempts at a Solution',
      bullets: [
        'Shuttle diplomacy & Camp David (1978)',
        'Treaty of Washington (1979)',
        'Lebanon (1982) & First Intifada',
        'Oslo I (1993), Jordan & Oslo II (1995)',
      ],
    },
  ],
  p5Title: 'The Middle East Story Map (1945–1995)',
  p5Subtitle: 'Ride the three colour lines from the British Mandate to Oslo II — tracking key shifts at every turn.',
  p5StoryRoute: {
    kicker: 'Big-Picture Story Route · 12 Stops From 1945 to 1995',
    legend: ['KT 1: Birth of Israel (1945–63)', 'KT 2: Escalating Conflict (1964–73)', 'KT 3: Attempts at a Solution (1974–95)'],
    tracks: ['TRACK 1 · LEFT → RIGHT (pp. 7–13)', 'TRACK 2 · RIGHT → LEFT (pp. 14–22)', 'TRACK 3 · LEFT → RIGHT (pp. 23–28)'],
    startLabel: '1945',
    endTop: 'NOV 1995',
    endSub: 'EXAM STOP',
    interchange1: 'TENSION CARRIED OVER: Refugees & borders ↓',
    interchange2: '↓ TENSION CARRIED OVER: 5 occupied areas & oil shock',
    footnote: 'Follow the route from 1945 to November 1995: every exam question tests how one stop caused the next.',
    stops: [
      ['1945–47', 'Mandate Exit', ['King David Hotel (91 dead)', 'UN Resolution 181 partition']],
      ['1948–49', 'Arab–Israeli War', ['Israel declared 14 May 1948', '1949 Green Line armistice']],
      ['1949–54', 'Aftermath & State', ['~700,000 refugees displaced', 'IDF & Law of Return (1950)']],
      ['1955–63', 'Nasser & Suez', ['1956 Suez Crisis; UNEF buffer', 'United Arab Republic (1958)']],
      ['1964–66', 'Cairo & Raids', ['Cairo Conference & PLO (1964)', 'Fatah raids & Samu (1966)']],
      ['JUNE 1967', 'Six-Day War', ['Land ×3.5; 5 occupied areas', 'UN Resolution 242 passed']],
      ['1968–72', 'PLO & Munich', ['Black September (1970)', 'Munich Olympics attack (1972)']],
      ['OCT 1973', 'Yom Kippur War', ['Surprise crossing & airlifts', 'Oil shock opens diplomacy']],
      ['1974–79', 'Camp David Peace', ['Kissinger shuttle diplomacy', 'Treaty of Washington (1979)']],
      ['1982', 'Lebanon Invasion', ['Siege of Beirut; PLO exiled', 'Sabra & Shatila fallout']],
      ['1987–88', 'First Intifada', ['Mass uprising & Hamas (1987)', 'Arafat 1988 UN speech']],
      ['1993–95', 'Oslo I & Oslo II', ['Jordan treaty (1994); Areas A–C', 'Rabin killed (4 Nov 1995)']],
    ],
  },
  finalRecallColLabel: 'FINAL 1-SENTENCE JUDGEMENT (1945–95)',
  recapPatches: [
    [/ceasefire truce/gi, 'ceasefire'],
    [/broke Egyptian lines in July/g, 'pushed forward from July and broke Egyptian lines'],
    [/Arab division helped — rearming sealed victory/g, 'Arab division helped, but rearming sealed victory'],
    [/78 percent, Jordan the West Bank, Egypt Gaza and barred the Suez Canal/gi, '78 per cent, Jordan held the West Bank, and Egypt controlled Gaza and barred the Suez Canal'],
    [/across Jordan\./gi, 'in the West Bank village of Samu (then under Jordanian rule).'],
    [/7\.45 am/g, '7:45 am'],
    [/Khartoum Three Noes/g, 'Khartoum Three Nos'],
    [/Created core conflict issues still open/g, 'Created core disputes unresolved by 1995'],
    [/Handed to UN \(1947\)/g, 'Referred to UN (Feb 1947)'],
    [/Third, Britain handed Palestine to the UN in 1947, where Resolution 181/g, 'Third, following Britain’s February 1947 UN referral, Resolution 181'],
    [/Air power won fast — occupation lasted/g, 'Air power won fast, but occupation lasted'],
    [/the missing word the let/gi, "the missing word 'the' let"],
    [/Popular Front PFLP airplane hijacks/gi, 'Popular Front (PFLP) aircraft hijackings'],
    [/Sadat Offered to Reopen the Suez Canal/g, '1970 Rogers Plan & Suez Ceasefire'],
    [/Attrition drained — expelling USSR cleared plan/g, 'Attrition drained Egypt, and expelling the USSR cleared the war plan'],
    [/Water Turbines/g, 'Water Cannons'],
    [/water turbines/gi, 'water cannons'],
    [/PLO left — moral damage & Hezbollah remained/g, 'PLO left, yet moral damage & Hezbollah remained'],
    [/1984 Israel-Lebanon Treaty Collapsed/g, '1983 Israel–Lebanon Treaty Collapsed (March 1984)'],
    [/^1988 UN Renunciation$/g, 'UN Renunciation'],
    [/Oslo I's 1993 handshake created the Palestinian National Authority, the Israel-Jordan treaty, and Oslo II's/gi, "Oslo I's 1993 handshake created the Palestinian National Authority, followed by the 1994 Israel–Jordan treaty and Oslo II's"],
    [/Jerusalem, Egypt & Camp David/gi, 'Sadat in Jerusalem & Camp David'],
    [/Rabin's Iron Fist crackdown left around 1,200 Palestinians dead and 160 Israelis killed/gi, "during the uprising and Rabin's Iron Fist crackdown, around 1,200 Palestinians and 160 Israelis were killed"],
  ],
  patchRecapObject: (recap, id) => {
    if (id === 'lesson_3' && recap.nodes?.[1]) {
      recap.nodes[1].dates = 'OCT–NOV 1956';
      if (Array.isArray(recap.nodes[1].chips) && recap.nodes[1].chips.length >= 3) {
        const a = recap.nodes[1].chips[1];
        const b = recap.nodes[1].chips[2];
        if (/landed/i.test(a) && /airstrike/i.test(b)) {
          recap.nodes[1].chips[1] = b;
          recap.nodes[1].chips[2] = a;
        }
      }
    }
  },
  p5BarLeft: '<b>PAPER 2P AT A GLANCE (2026+):</b> 55 mins &middot; 32 marks &middot; 20% of GCSE &middot; <b style="color:#fff;">Zero Sources &middot; Zero SPaG</b>',
  p5BarRight: 'Q1a/b (4+4m) &middot; Q2 Narrative (8m) &middot; Q3 (2&times;8m)',
  quizScoreboard: [
    ['Key Topic 1 (pp. 66–67)', 'var(--kt1)'],
    ['Key Topic 2 (pp. 68–69)', 'var(--kt2)'],
    ['Key Topic 3 (pp. 70–71)', 'var(--kt3)'],
    ['Mixed Round (pp. 72–73)', 'var(--navy)'],
  ],
  specChecklist: {
    totalPts: 27,
    boardLine: 'Independently Mapped to Edexcel 1HI0/P5 (2026+)',
    subtitle: 'Circle R (re-read), A (practise), or G (exam-ready) — every point links directly to Part 1 and its Part 2 Recall spread (R).',
    startHereHtml: '<b>Start Here:</b> Master Timeline (<b>p.&nbsp;4</b>) &middot; Big Picture &amp; Quiz Scoreboard (<b>p.&nbsp;5</b>) &middot; Mandate Background Setup (<b>p.&nbsp;6</b>).',
    mapBarRight: 'Maps: pp. 8, 11, 13, 17, 22, 25, 28 &middot; Treaties &amp; Bios: pp. 29–31 &middot; Recall: pp. 34–63 &middot; Quiz: pp. 66–75 &middot; Mock &amp; Models: pp. 76–83 &middot; Timeline: pp. 84–87 &middot; Back: pp. 88–90',
    groups: [
      {
        ktNum: 1,
        heading: 'Key Topic 1 · The Birth of the State of Israel',
        years: '1945–63',
        rightMeta: '9 Spec Points · Circle R / A / G',
        clusters: [
          {
            code: '1.1', label: 'Mandate Exit & 1948–49', alt: false,
            rows: [
              { text: 'Conflicting interests & demands of Jews & Arabs within the British Mandate', topicIds: ['lesson_1'] },
              { text: 'End of Mandate, King David Hotel bombing, UN Resolution 181 & creation of Israel', topicIds: ['lesson_1'], extraRef: 'Map p. 8' },
              { text: 'Key events of the Arab–Israeli War (1948–49)', topicIds: ['lesson_2a'] },
            ],
          },
          {
            code: '1.2', label: 'Aftermath of 1948–49', alt: true,
            rows: [
              { text: 'Territorial changes & their impact; refugee status of Palestinian Arabs', topicIds: ['lesson_2'], extraRef: 'Map p. 11' },
              { text: 'Creation of the Israeli Defence Forces, Law of Return & US aid to Israel', topicIds: ['lesson_2'] },
              { text: 'Israel’s relations with Egypt (post-1949 armistice tensions)', topicIds: ['lesson_2'] },
            ],
          },
          {
            code: '1.3', label: 'Tension, 1955–63', alt: false,
            rows: [
              { text: 'Nasser & Egypt’s leadership of the Arab world', topicIds: ['lesson_3'] },
              { text: 'Events & significance of Israeli attacks on Gaza (1955) & Sinai (1956)', topicIds: ['lesson_3'] },
              { text: 'Events & significance of the Suez Crisis (1956) & formation of the UAR (1958)', topicIds: ['lesson_3'], extraRef: 'Map p. 13' },
            ],
          },
        ],
      },
      {
        ktNum: 2,
        heading: 'Key Topic 2 · The Escalating Conflict',
        years: '1964–73',
        rightMeta: '9 Spec Points · Circle R / A / G',
        clusters: [
          {
            code: '2.1', label: 'Six-Day War, 1967', alt: false,
            rows: [
              { text: 'Cairo Conference (1964), Fatah raids, Samu raid & events of 7 April 1967', topicIds: ['lesson_4'] },
              { text: 'Actions of the USSR, Nasser & the USA in the period leading to war', topicIds: ['lesson_5a'] },
              { text: 'Key events of the Six-Day War (June 1967)', topicIds: ['lesson_5'], extraRef: 'Map p. 17' },
            ],
          },
          {
            code: '2.2', label: 'Aftermath of 1967', alt: true,
            rows: [
              { text: 'UN Resolution 242 & continued dispute over the Suez Canal', topicIds: ['lesson_6'] },
              { text: 'Refugees & 5 occupied territories: Golan Heights, Gaza, West Bank, Sinai & East Jerusalem', topicIds: ['lesson_6'] },
              { text: 'PFLP hijacks (1970), Black September, Munich Olympics & PLO exit from Jordan', topicIds: ['lesson_7'] },
            ],
          },
          {
            code: '2.3', label: 'Israel & Egypt, 1967–73', alt: false,
            rows: [
              { text: 'Egyptian relations with Israel, the USA, the USSR & other Arab states', topicIds: ['lesson_8a'] },
              { text: 'Israel’s consolidation of control of the occupied territories', topicIds: ['lesson_6'] },
              { text: 'Key events of the Yom Kippur War (1973) & its aftermath', topicIds: ['lesson_8'], extraRef: 'Map p. 22' },
            ],
          },
        ],
      },
      {
        ktNum: 3,
        heading: 'Key Topic 3 · Attempts at a Solution',
        years: '1974–95',
        rightMeta: '9 Spec Points · Circle R / A / G',
        clusters: [
          {
            code: '3.1', label: 'Diplomacy, 1973–79', alt: false,
            rows: [
              { text: 'Significance of the 1973 oil crisis & involvement of the USA & the USSR', topicIds: ['lesson_8'] },
              { text: 'Kissinger, ‘shuttle diplomacy’ & the reopening of the Suez Canal', topicIds: ['lesson_9'] },
              { text: 'Sadat & Begin visits (1977), Carter, Camp David (1978) & Treaty of Washington (1979)', topicIds: ['lesson_9'] },
            ],
          },
          {
            code: '3.2', label: 'Palestinian Issue', alt: true,
            rows: [
              { text: 'Arafat’s speech to the UN (1974) & PLO activities in Lebanon', topicIds: ['lesson_10'] },
              { text: 'Israeli reprisals, the invasion of Lebanon (1982) & the results', topicIds: ['lesson_10'], extraRef: 'Map p. 25' },
              { text: 'Israeli occupied territories & the First Palestinian Intifada (1987–93)', topicIds: ['lesson_11'] },
            ],
          },
          {
            code: '3.3', label: 'Solution Attempts', alt: false,
            rows: [
              { text: 'Significance of Arafat’s renunciation of terrorism at the UN (1988)', topicIds: ['lesson_11'] },
              { text: 'Changing superpower policies: Gulf War (1991) & end of the Cold War', topicIds: ['lesson_12'] },
              { text: 'Oslo Accords (1993), Palestinian National Authority, Jordan treaty (1994) & Oslo II (1995)', topicIds: ['lesson_12'], extraRef: 'Map p. 28' },
            ],
          },
        ],
      },
    ],
  },
  backCoverSpec: 'FOR EDEXCEL GCSE (9–1) HISTORY · 1945–1995',
  backCoverHook: 'Revise visually. Recall from memory. Lock in every fact.',
  backCoverSub:
    'A clear, structured 90-page full-colour revision guide designed so every topic is easy to understand, test from memory, and master with colour-annotated Grade 8–9 exam models — with zero clutter or filler.',
  backCoverDisclaimer:
    'Independent publication by HistoryStep. Not endorsed by, sponsored by, or affiliated with Pearson Education Ltd or Edexcel. Education Act 1996 ss.406–407. Cover: Camp David Accords signing, White House (17 Sep 1978), U.S. National Archives NAID 181393.',
  backCoverBenefits: [
    '<b>1. Visual Revision Guide + 7 Giant Atlas Maps:</b> 15 full-colour topic pages (+ 1915–39 context with Balfour Declaration), Open Lesson QRs, Quick Story Audio QRs, 7 giant full-page maps placed right beside their notes, 14 treaties &amp; 16 portraits.',
    '<b>2. 15 Facing Write-In Recall Spreads:</b> Every left-hand 1-minute recall summary sits opposite a spacious 8.5&nbsp;mm write-in sheet. Cover the left page, recall facts written or aloud using free British Studio Audio QRs, then fix gaps in green pen.',
    '<b>3. Paper 2P Mock Exam &amp; 5 Colour-Annotated Models:</b> Quick-Map, full Paper 2P Mock Exam Paper, 5 full Grade 8–9 model answers (Q1a+b, Q2, all three Q3 options) + Upgrade Clinic, 80 short-answer quiz Qs + Key &amp; 4-page Fillable Timeline.',
  ],
  backCoverSeriesText: 'More Full-Colour GCSE Visual Revision & Active Recall Guides (Medicine · Cold War · Weimar · Elizabeth)',
  companionMockTitle: 'HistoryStep Full-Colour GCSE Visual Revision & Active Recall Series',
  companionMockNote:
    'Scan the free QR code on p. 89 — or visit historystep.co.uk/?unit=cme_new — for timed exam practice, extra unseen Paper 2P mocks, and browser-private Grade 8–9 model feedback with zero logins.',
  amazonDescriptionHtml: `<p><b>100% focused on Edexcel Paper 2P Option P5 (Conflict in the Middle East 1945&ndash;95)</b> &mdash; zero wasted pages on units your school doesn&rsquo;t study.</p>
<p><b>All-in-One Value:</b> Replaces a separate revision guide, write-in workbook, mock paper &amp; audio app inside one <b>90-page full-colour 8.5 &times; 11 in paperback</b>.</p>
<ul>
  <li><b>Visual Notes &amp; 7 Giant Atlas Maps (pp. 6&ndash;31):</b> 1915&ndash;39 context (p. 6, Balfour Declaration), 15 topic pages with archival photos, 7 full-page maps placed beside their notes, 14 treaties &amp; 16 colour portraits.</li>
  <li><b>15 Facing Active Recall Spreads + 5-Min Parent Check (pp. 34&ndash;63):</b> Hold the left-hand <b>1-Min Recall Key</b> (no History degree needed) while your teenager writes or speaks on 8.5&nbsp;mm lines, then green-pen gaps together.</li>
  <li><b>80-Q Quiz + Instant Fix-It Check (pp. 66&ndash;75):</b> Quick-fire questions with phone <b>Mark &amp; Fix</b> QR self-marking plus a bolded 2-page Answer Key.</li>
  <li><b>Paper 2P Mock Paper, 5 Annotated Models &amp; Timeline (pp. 76&ndash;87):</b> Full mock paper, 5 colour-annotated Grade 8&ndash;9 models (Q1a+b, Q2 &amp; all three Q3 options), Upgrade Clinic &amp; 4-page Fillable Timeline with 55-Minute Exam Clock.</li>
  <li><b>British Two-Voice Studio Audio:</b> Scan inside with any phone camera for topic recaps, archival photo &amp; map walkthroughs &amp; mind maps &mdash; no app, login, or subscription.</li>
</ul>
<p><b>More in the HistoryStep Edexcel Series:</b> Medicine in Britain (Paper 1), Weimar &amp; Nazi Germany (Paper 3), The Cold War (Paper 2) &amp; Early Elizabethan England (Paper 2).</p>
<p><b>Independent study guide aligned to Edexcel GCSE (9&ndash;1) History, Paper 2P Option P5 (1HI0/P5, 1945&ndash;95);</b> not endorsed by Pearson Education Ltd. Education Act 1996 balanced historical perspectives. <b>Genuine museum photographs and crisp custom historical maps (zero AI artwork).</b></p>`,
  p79SeriesList: 'Medicine in Britain (1HI0/11) · Superpower Relations & the Cold War (1HI0/P4) · Weimar & Nazi Germany (1HI0/31) · Early Elizabethan England (1HI0/B4).',
  p80Subtitle: 'Three calm final checks before opening your Paper 2P booklet (55 minutes · 32 marks · 0 SPaG · 0 sources).',
  p80Reminders: [
    ['1 · Keep Strictly Within 1945–1995', 'Start every examined answer in 1945 and stop at Oslo II and Rabin’s assassination (November 1995). Leave out 1915–39 context unless setting up a single background line, and skip current news.'],
    ['2 · Match Every Paper 2P Command Word', 'Question 1 scores consequences AFTER the event (never causes). Question 2 needs 3+ linked chronological stages. On Question 3, pick your strongest 2 of 3 options and explain WHAT DIFFERENCE each made.'],
    ['3 · Name Exact Actors &amp; Stay Balanced', 'Replace vague labels with named actors (Irgun, IDF, PLO, PFLP, Likud, Hamas, UNEF). Attribute competing perspectives calmly and support every paragraph with dated facts and treaties.'],
  ],
  p80IndexCols: [
    ['Part 1 · Visual Notes &amp; Maps', 'pp. 6–28', 'Mandate context, 15 topic pages &amp; 7 full-page Atlas maps'],
    ['Reference Dossier', 'pp. 29–31', '14 Treaties &amp; UN Resolutions + 16 colour portraits'],
    ['Part 2 · Active Recall', 'pp. 32–63', 'Opener, tracker &amp; 15 Recall Spreads'],
    ['80-Question Quiz &amp; Key', 'pp. 64–75', 'Opener, score log, Fix-It QRs &amp; Key'],
    ['Paper 2P Mock &amp; 5 Models', 'pp. 76–83', 'Quick-Map, Mock Paper, 5 annotated models &amp; Clinic'],
    ['Fillable Timeline &amp; Clock', 'pp. 84–87', '4 organiser pages (2-line links) &amp; 55-minute clock'],
  ],
  p80Tiles: [
    ['15', 'Examined Visual Pages'],
    ['7', 'Full-Page Atlas Maps'],
    ['15', 'Facing Recall Spreads'],
    ['80+5', 'Quiz Qs + Exam Models'],
  ],
  p80HallCheck: [
    ['1 · Strictly 1945–1995', 'Start examined answers in 1945 and stop at Oslo II / Rabin’s death (Nov 1995). Skip current news.'],
    ['2 · Match Every Command', 'Q1 = consequence AFTER. Q2 = 3+ linked stages. Q3 = pick 2 of 3 and explain difference made.'],
    ['3 · Named Actors & Balance', 'Name exact groups (e.g. Irgun, PLO, Likud, Hamas) and attribute competing perspectives calmly.'],
  ],

  // Standard Color Matte 80 gsm Editorial Palette (crisp white paper + 10–14% pastel washes)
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
    kt: {
      1: {
        num: 1,
        short: 'KT 1',
        dates: '1945–63',
        main: '#0F766E',
        wash: '#EEF7F6',
        w2: '#D6EEEA',
        border: '#99D5CE',
        title: 'Key Topic 1 · The Birth of the State of Israel, 1945–63',
        shortTitle: 'Birth of Israel (1945–63)',
        turningPoint:
          'King David Hotel bombing (1946), UN Resolution 181 (1947), 1948–49 Arab–Israeli War, 1949 Green Line, Law of Return (1950), Nasser, 1955 Gaza Raid, 1956 Suez Crisis & United Arab Republic (1958).',
        continuity:
          'Unresolved Palestinian refugee displacement, disputed ceasefire borders, Suez shipping restrictions, and Cold War arms rivalry kept tensions high throughout the 1950s.',
        takeaway:
          'The 1948–49 war created Israel and displaced roughly 700,000 Palestinians — turning a local mandate dispute into a wider Arab–Israeli and Cold War confrontation.',
      },
      2: {
        num: 2,
        short: 'KT 2',
        dates: '1964–73',
        main: '#991B1B',
        wash: '#FDF2F2',
        w2: '#FBDADA',
        border: '#F5C2C2',
        title: 'Key Topic 2 · The Escalating Conflict, 1964–73',
        shortTitle: 'Escalating Conflict (1964–73)',
        turningPoint:
          'Cairo Conference (1964), PLO & Fatah raids, water disputes, Samu (1966), 7 April 1967, Six-Day War (June 1967), UN Resolution 242, Black September (1970), Munich (1972) & Yom Kippur War (1973).',
        continuity:
          'New occupied territories (Sinai, Gaza, West Bank, East Jerusalem, Golan Heights), early settlements, and competing readings of UN Resolution 242 blocked peace after June 1967.',
        takeaway:
          'Israel’s rapid 1967 victory redrew the map overnight, yet occupying five new territories hardened Palestinian resistance and forced Egypt into the 1973 shock war.',
      },
      3: {
        num: 3,
        short: 'KT 3',
        dates: '1974–95',
        main: '#1D4ED8',
        wash: '#EFF6FF',
        w2: '#DAE8FE',
        border: '#BFDBFE',
        title: 'Key Topic 3 · Attempts at a Solution, 1974–95',
        shortTitle: 'Attempts at a Solution (1974–95)',
        turningPoint:
          '1973–74 oil crisis, Kissinger’s shuttle diplomacy, Sadat in Jerusalem (1977), Camp David (1978), Treaty of Washington (1979), 1982 Lebanon invasion, First Intifada (1987–93), 1988 UN speech, Gulf War (1991), Oslo I (1993), Jordan treaty (1994) & Oslo II (1995).',
        continuity:
          'Oslo II Areas A, B, and C left Jerusalem, borders, refugees, and settlements deferred beyond 1995, while extremists on both sides resisted compromise.',
        takeaway:
          'State-to-state peace succeeded with Egypt (1979) and Jordan (1994), whereas Palestinian self-rule remained partial and fragile when Rabin was killed in November 1995.',
      },
    },
  },

  kdpKeywords: [
    'blurting active recall exam practice questions',
    'edexcel option p5 arab israeli israel palestine',
    'paper 2 past papers practice mocks answers',
    'knowledge organiser timeline maps flashcards',
    'year 10 year 11 grade 8 grade 9 model essays',
    'colour study guide audio podcasts parent check',
    '9-1 specification 2026 2027 2028 summer exams',
  ],

  // 40-Event Colour Master Timeline (p. 4)
  // p. 4 v2 Colour Spine: gold-star turning points (must match timeline dates exactly)
  p4Stars: ['Nov 1947', '14 May 1948', 'Oct–Nov 1956', '5–10 Jun 1967', '6 Oct 1973', 'Sep 1978', 'Dec 1987', '13 Sep 1993'],
  timeline: [
    ['1915–17', 'McMahon letters, Sykes–Picot & Balfour Declaration'],
    ['1920–22', 'League confirms British Mandate over Palestine'],
    ['1936–39', 'Arab Revolt; Peel partition proposal (1937)'],
    ['May 1939', 'White Paper caps Jewish entry at 75,000'],
    ['Jul 1946', 'King David Hotel bombing — 91 killed'],
    ['Jul 1947', 'SS Exodus turned back; Sergeants Affair'],
    ['Nov 1947', 'UN Resolution 181 partition plan (56% / 43%)'],
    ['Apr 1948', 'Deir Yassin massacre; civil war escalates'],
    ['14 May 1948', 'Israel declared; 5 Arab armies invade next day'],
    ['Feb–Jul 1949', '1949 armistices (Green Line); c. 700,000 refugees'],
    ['1950', 'Law of Return; Jordan annexes West Bank'],
    ['1952', 'Free Officers’ coup in Egypt'],
    ['Feb 1955', 'Gaza Raid; Czech arms deal (Sep 1955)'],
    ['Jul 1956', 'Nasser nationalises Suez Canal Company'],
    ['Oct–Nov 1956', 'Suez Crisis; UNEF buffer enters Sinai'],
    ['1958–61', 'United Arab Republic (Egypt & Syria)'],
    ['1964', 'Cairo Summit, PLO founded & Water Carrier'],
    ['Nov 1966', 'Israeli Samu Raid in the West Bank'],
    ['7 Apr 1967', 'Six Syrian MiGs downed near Golan'],
    ['May 1967', 'UNEF expelled; Straits of Tiran closed'],
    ['5–10 Jun 1967', 'Six-Day War — Israeli-held land ×3½'],
    ['Sep 1967', 'Khartoum Summit “Three Nos”'],
    ['Nov 1967', 'UN Resolution 242 — “land for peace”'],
    ['Mar 1968', 'Battle of Karameh; Fatah gains recruits'],
    ['1969–70', 'War of Attrition; Arafat leads PLO (1969)'],
    ['Sep 1970', 'Dawson’s Field; Black September; Nasser dies'],
    ['Jul 1972', 'Sadat expels 15,000 Soviet advisers'],
    ['Sep 1972', 'Munich Olympics attack — 11 Israelis killed'],
    ['6 Oct 1973', 'Yom Kippur War & OAPEC oil embargo'],
    ['1974–75', 'Kissinger shuttle diplomacy; Arafat at UN'],
    ['Nov–Dec 1977', 'Sadat visits Jerusalem; Begin visits Egypt'],
    ['Sep 1978', 'Camp David Accords signed (13 days)'],
    ['Mar 1979', 'Treaty of Washington (Egypt–Israel peace)'],
    ['Oct 1981', 'President Sadat assassinated in Cairo'],
    ['Jun–Sep 1982', 'Lebanon invasion; Sabra & Shatila'],
    ['Dec 1987', 'First Intifada begins; Hamas founded'],
    ['Dec 1988', 'Arafat accepts Resolution 242 at UN Geneva'],
    ['1991', 'Gulf War ends (Feb); Madrid Peace Conference (Oct)'],
    ['13 Sep 1993', 'Oslo I Declaration of Principles signed'],
    ['1994–95', 'Jordan treaty, Oslo II & Rabin assassinated (Nov 1995)'],
  ],

  // 9-Subtopic Specification Coverage Grid (original student-facing wording; p. 5)
  specCoverage: [
    {
      ktNum: 1,
      items: [
        { code: '1.1', title: 'End of the Mandate & 1948–49 War', summary: 'Competing Jewish and Arab claims, Britain’s 1,500 cap, Irgun & Lehi (Stern Gang), the King David Hotel bombing, SS Exodus, UN Resolution 181, IDF creation & the 1948–49 fighting.', revPages: 'pp. 7–9', blurtPages: 'pp. 34–37' },
        { code: '1.2', title: 'Aftermath of 1948–49 & Egypt', summary: 'Green Line territorial changes (78%), ~700,000 refugees (al-Nakba & UNRWA), Resolution 194, Law of Return, US aid loans, Suez shipping limits & early Israel–Egypt tensions.', revPages: 'pp. 10–11', blurtPages: 'pp. 38–39' },
        { code: '1.3', title: 'Nasser, Suez & Regional Tension (1955–63)', summary: 'Egypt’s leadership of the Arab world, the 1955 Gaza Raid & Czech arms deal, Aswan Dam, 1956 Suez Crisis, secret Sèvres plot, UNEF buffer & 1958–61 UAR union.', revPages: 'pp. 12–13', blurtPages: 'pp. 40–41' },
      ],
    },
    {
      ktNum: 2,
      items: [
        { code: '2.1', title: 'Build-up & Six-Day War (1964–67)', summary: '1964 Cairo Summit, National Water Carrier, PLO & Fatah raids, Samu (1966), 7 April 1967, USA/USSR/Nasser brinkmanship, Operation Focus & the June 1967 war.', revPages: 'pp. 14–17', blurtPages: 'pp. 42–47' },
        { code: '2.2', title: 'Aftermath, Territories & PLO (1967–72)', summary: 'All 5 occupied areas, closed Suez, UN Resolution 242 wording, Karameh, aircraft hijacks, expulsion of the PLO from Jordan (Black September) & the 1972 Munich attack.', revPages: 'pp. 18–19', blurtPages: 'pp. 48–51' },
        { code: '2.3', title: 'Egypt, Consolidation & 1973 War', summary: 'War of Attrition, Sadat’s Arab/US/USSR ties, West Bank settlements, Bar-Lev Line, Yom Kippur surprise crossing, superpower airlifts, DEFCON 3 & oil shock.', revPages: 'pp. 20–22', blurtPages: 'pp. 52–55' },
      ],
    },
    {
      ktNum: 3,
      items: [
        { code: '3.1', title: 'Oil Crisis & Egypt–Israel Peace (1974–79)', summary: 'Kissinger shuttle diplomacy, Sinai I & II, reopening of the Suez Canal (1975), Sadat & Begin visits, Camp David (1978), 1979 Treaty of Washington & Sadat’s murder.', revPages: 'p. 23', blurtPages: 'pp. 56–57' },
        { code: '3.2', title: 'UN, Lebanon War & First Intifada', summary: 'Arafat’s 1974 UN speech, 1969 Cairo Agreement & Fatahland, 1982 Lebanon invasion, Sabra & Shatila, Kahan Report, Hezbollah & the 1987–93 First Intifada.', revPages: 'pp. 24–26', blurtPages: 'pp. 58–61' },
        { code: '3.3', title: 'Diplomacy, Gulf War & Oslo (1988–95)', summary: '1988 UN renunciation, Cold War end, Gulf War, Madrid, Oslo I Declaration of Principles & PNA, Wadi Araba / Jordan treaty (1994), Oslo II Areas A–C & Rabin.', revPages: 'pp. 27–28', blurtPages: 'pp. 62–63' },
      ],
    },
  ],

  // 7 Giant Full-Page Colour Historical Atlas Maps — INTERLEAVED inside Part 1!
  atlasMaps: [
    {
      num: 1,
      ktNum: 1,
      pageNo: 8,
      badge: 'ATLAS MAP 1 · NOV 1947',
      title: 'UN Partition Plan (Resolution 181)',
      src: 'images/cme_gcse_map_1947_partition.svg',
      backPg: 7,
      backLabel: 'KT 1.1 (p. 7)',
      takeaway: 'Passed 33–13 on 29 Nov 1947: 56% Jewish state, 43% Arab state, and Jerusalem under international control. Zionist leaders accepted; Arab leaders rejected dividing land where Arabs formed roughly two-thirds of the population.',
    },
    {
      num: 2,
      ktNum: 1,
      pageNo: 11,
      badge: 'ATLAS MAP 2 · FEB–JUL 1949',
      title: '1949 Armistice Lines (“Green Line”)',
      src: 'images/cme_gcse_map_1949_green_line.svg',
      backPg: 10,
      backLabel: 'KT 1.2b (p. 10)',
      takeaway: 'Four 1949 armistice agreements froze the 1948–49 war into temporary ceasefire lines — Israel held 78%, Jordan annexed the West Bank (1950), Egypt ran Gaza, and roughly 700,000 Palestinians were displaced.',
    },
    {
      num: 3,
      ktNum: 1,
      pageNo: 13,
      badge: 'ATLAS MAP 3 · OCT–NOV 1956',
      title: 'The Suez Crisis Campaign',
      src: 'images/cme_gcse_map_1956_suez_crisis.svg',
      backPg: 12,
      backLabel: 'KT 1.3 (p. 12)',
      takeaway: 'Secret Sèvres collusion triggered Israel’s Sinai sweep (29 Oct) and Anglo-French landings at Port Said (5–6 Nov). US financial pressure halted the invasion, making Nasser a Pan-Arab hero and placing UNEF along Sinai.',
    },
    {
      num: 4,
      ktNum: 2,
      pageNo: 17,
      badge: 'ATLAS MAP 4 · 5–10 JUNE 1967',
      title: 'Territory Captured in the Six-Day War',
      src: 'images/cme_gcse_map_1967_six_day_war.svg',
      backPg: 16,
      backLabel: 'KT 2.2b (p. 16)',
      takeaway: 'In six days Israeli-controlled territory multiplied 3½ times — capturing Sinai, Gaza, the West Bank, East Jerusalem, and the Golan Heights, placing over one million Palestinians under military rule.',
    },
    {
      num: 5,
      ktNum: 2,
      pageNo: 22,
      badge: 'ATLAS MAP 5 · 6–24 OCT 1973',
      title: 'The Yom Kippur War Fronts',
      src: 'images/cme_gcse_map_1973_yom_kippur_war.svg',
      backPg: 21,
      backLabel: 'KT 2.5b (p. 21)',
      takeaway: 'Egypt breached the Bar-Lev Line across Suez while 1,400 Syrian tanks hit Golan. After US/USSR airlifts, the OAPEC oil shock and Israel’s Suez crossing, UN Resolution 338 opened the road to diplomacy.',
    },
    {
      num: 6,
      ktNum: 3,
      pageNo: 25,
      badge: 'ATLAS MAP 6 · JUNE–SEPT 1982',
      title: 'Israel’s Invasion of Lebanon',
      src: 'images/cme_gcse_map_1982_lebanon_invasion.svg',
      backPg: 24,
      backLabel: 'KT 3.2 (p. 24)',
      takeaway: 'Operation Peace for Galilee pushed past 40 km to besiege Beirut, evacuating ~14,000 PLO fighters to Tunis. Sabra & Shatila triggered the Kahan Report, while Hezbollah grew inside the southern buffer zone.',
    },
    {
      num: 7,
      ktNum: 3,
      pageNo: 28,
      badge: 'ATLAS MAP 7 · SEPT 1995',
      title: 'Oslo II Interim Zones (Areas A, B & C)',
      src: 'images/cme_gcse_map_1995_oslo_accords.svg',
      backPg: 27,
      backLabel: 'KT 3.4 (p. 27)',
      takeaway: 'Oslo II divided the West Bank into scattered Area A (full PA control), Area B (shared), and Area C (~60% Israeli control). Borders, Jerusalem, refugees, and settlements stayed deferred for five-year talks.',
    },
  ],

  // 4-Page Fillable Visual Knowledge Organiser Timeline (pp. 80–83 — Active Recall Arrow Chains!)
  fillableTimelineOrganiser: [
    {
      pageNum: 80,
      ktBadge: 'PART 1 OF 4 · KT 1 · 1945–1963',
      heading: 'Fillable Visual Knowledge Organiser: 1945–1963',
      range: 'Birth of Israel, 1948–49 War & Suez Crisis',
      accentKt: 1,
      hasExamClock: false,
      rows: [
        {
          ktNum: 1,
          code: '1.1',
          dates: '1945–47',
          title: 'Mandate Exit & UN Partition Plan',
          checkPages: 'Check: pp. 7–8',
          stages: [
            { tag: 'STAGE 1 · POST-WAR PRESSURE', prompt: 'Clashing Demands (1945–46)', cue: 'Survivors, UK quota cap & British debt' },
            { tag: 'STAGE 2 · VIOLENCE & EXODUS', prompt: '1946–47 Turning Points', cue: 'Jerusalem HQ blast, SS Exodus & sergeants' },
            { tag: 'STAGE 3 · UN DECISION', prompt: 'UN Resolution 181 (Nov 1947)', cue: 'Split % shares, vote & immediate reaction' },
          ],
          linkPrompt: 'Link → How did UN Resolution 181 lead directly to the 1948–49 war?',
          wordBank: ['1939 White Paper', 'Irgun & Lehi', 'King David Hotel (91)', 'UNSCOP', 'Res. 181 (33–13)', 'Arab Higher Committee'],
        },
        {
          ktNum: 1,
          code: '1.1–1.2',
          dates: '1948–55',
          title: '1948–49 Arab-Israeli War & Aftermath',
          checkPages: 'Check: pp. 9–11',
          stages: [
            { tag: 'STAGE 1 · WAR & TRUCE', prompt: 'May–Jun 1948 Invasion & Shift', cue: 'Declaration, 5 armies, truce & arms' },
            { tag: 'STAGE 2 · BORDERS', prompt: '1949 Armistice Agreements', cue: 'Green Line %, West Bank & Gaza control' },
            { tag: 'STAGE 3 · LEGACIES', prompt: 'Refugees, Growth & Blockade', cue: 'Displacement, 1950 law, US loan & Suez' },
          ],
          linkPrompt: 'Link → How did the 1949 armistices keep Israel–Egypt tension alive into 1955?',
          wordBank: ['Unified IDF', 'Czech arms', 'Green Line (78%)', 'al-Nakba', 'UNRWA (1949)', 'Law of Return (1950)'],
        },
        {
          ktNum: 1,
          code: '1.3',
          dates: '1955–63',
          title: 'Nasser, Suez Crisis & Arab Unity',
          checkPages: 'Check: pp. 12–13',
          stages: [
            { tag: 'STAGE 1 · ESCALATION', prompt: '1955–Jul 1956 Triggers', cue: 'Gaza Raid, arms deal, Aswan & canal' },
            { tag: 'STAGE 2 · INVASION', prompt: 'Oct–Nov 1956 Suez Crisis', cue: 'Secret plot, Sinai sweep & Port Said' },
            { tag: 'STAGE 3 · RESULTS', prompt: '1956–63 Regional Shift', cue: 'US pressure, buffer force & union' },
          ],
          linkPrompt: 'Link → Why did Suez make Egypt a regional leader while bringing Cold War rivalry in?',
          wordBank: ['Gaza Raid (1955)', 'Sèvres Protocol', 'Eisenhower', 'UNEF buffer', 'Leadership of the Arab world', 'UAR (1958–61)'],
        },
      ],
    },
    {
      pageNum: 81,
      ktBadge: 'PART 2 OF 4 · KT 2A · 1964–1967',
      heading: 'Fillable Visual Knowledge Organiser: 1964–1967',
      range: 'Water Disputes, May 1967 Crisis & Six-Day War',
      accentKt: 2,
      hasExamClock: false,
      rows: [
        {
          ktNum: 2,
          code: '2.1',
          dates: '1964–66',
          title: 'Water Dispute, PLO & Samu Raid',
          checkPages: 'Check: p. 14',
          stages: [
            { tag: 'STAGE 1 · 1964', prompt: 'Cairo Summit & Water Row', cue: 'River pipeline, Arab summit & new body' },
            { tag: 'STAGE 2 · 1965–66', prompt: 'Fatah & Syrian Shift', cue: 'Guerrilla raids & Damascus coup' },
            { tag: 'STAGE 3 · NOV 1966', prompt: 'Israeli Raid on Samu', cue: 'West Bank toll & impact on Jordan’s king' },
          ],
          linkPrompt: 'Link → How did border raids and Samu raise pressure on Arab governments before 1967?',
          wordBank: ['National Water Carrier', 'Cairo Conference', 'PLO (Shukeiri)', 'Fatah (Jan 1965)', 'Ba’ath coup (1966)', 'Samu Raid'],
        },
        {
          ktNum: 2,
          code: '2.1',
          dates: 'Apr–May 1967',
          title: '7 April Clash & May Crisis Spiral',
          checkPages: 'Check: p. 15',
          stages: [
            { tag: 'STAGE 1 · 7 APR 1967', prompt: 'Golan Air Clash', cue: 'Border tractor, jets & pact pressure' },
            { tag: 'STAGE 2 · 13–22 MAY', prompt: 'Warning, UNEF & Tiran', cue: 'False report, Sinai troops & blockade' },
            { tag: 'STAGE 3 · LATE MAY', prompt: '30 May–1 Jun Countdown', cue: 'Jordan pact, US delay & unity cabinet' },
          ],
          linkPrompt: 'Link → Why did Nasser’s brinkmanship turn deterrence into an Israeli pre-emptive strike?',
          wordBank: ['6 Syrian MiGs', 'False USSR warning', 'UNEF expelled', 'Straits of Tiran', 'Abba Eban / LBJ', 'Moshe Dayan (1 Jun)'],
        },
        {
          ktNum: 2,
          code: '2.1–2.2',
          dates: 'Jun–Nov 1967',
          title: 'Six-Day War, Occupied Areas & Resolution 242',
          checkPages: 'Check: pp. 16–18',
          stages: [
            { tag: 'STAGE 1 · 5–10 JUN', prompt: 'Air Strike & Three Fronts', cue: 'Day 1 strike & 5 areas captured' },
            { tag: 'STAGE 2 · SEPT 1967', prompt: 'Occupation & Khartoum', cue: 'Population rule, Naksa & Arab summit' },
            { tag: 'STAGE 3 · NOV 1967', prompt: 'UN Resolution 242', cue: 'Land-for-peace & wording dispute' },
          ],
          linkPrompt: 'Link → Why did winning in six days make a lasting peace harder to reach after 1967?',
          wordBank: ['Operation Focus', 'Land ×3½', '5 occupied areas', 'Khartoum “Three Nos”', 'UN Resolution 242', 'Missing “the”'],
        },
      ],
    },
    {
      pageNum: 82,
      ktBadge: 'PART 3 OF 4 · KT 2B · 1968–1973',
      heading: 'Fillable Visual Knowledge Organiser: 1968–1973',
      range: 'PLO, Attrition, Sadat & Yom Kippur War',
      accentKt: 2,
      hasExamClock: false,
      rows: [
        {
          ktNum: 2,
          code: '2.2',
          dates: '1968–72',
          title: 'PLO, Hijacks, Black September & Munich',
          checkPages: 'Check: p. 19',
          stages: [
            { tag: 'STAGE 1 · 1968–69', prompt: 'Karameh & Arafat’s Rise', cue: 'Border clash, recruits & PLO leadership' },
            { tag: 'STAGE 2 · SEPT 1970', prompt: 'Hijacks & Jordan Crisis', cue: '4 jets, state-within-state & expulsion' },
            { tag: 'STAGE 3 · SEPT 1972', prompt: 'Munich Olympics Attack', cue: '11 killed, TV reach & Israeli reprisals' },
          ],
          linkPrompt: 'Link → How did Black September reshape both Lebanon and the world’s view of the PLO?',
          wordBank: ['Karameh (1968)', 'Arafat / PFLP', 'Aircraft hijackings', 'PLO expelled from Jordan', 'Fatahland', 'Munich (900M TV)'],
        },
        {
          ktNum: 2,
          code: '2.3',
          dates: '1969–73',
          title: 'War of Attrition & Sadat’s Strategy',
          checkPages: 'Check: p. 20',
          stages: [
            { tag: 'STAGE 1 · 1969–70', prompt: 'Canal Shelling & SAMs', cue: 'Bar-Lev Line, Soviet missiles & truce' },
            { tag: 'STAGE 2 · 1970–71', prompt: 'Sadat’s Rejected Offer', cue: 'Nasser dies; canal plan vs Meir’s refusal' },
            { tag: 'STAGE 3 · 1972–73', prompt: 'Shift Away From Moscow', cue: 'Expulsions, Arab ties & limited war goal' },
          ],
          linkPrompt: 'Link → Why did diplomatic deadlock push Sadat towards a limited shock war in 1973?',
          wordBank: ['Bar-Lev Line', 'USSR SAMs', 'Rogers Plan (1970)', 'Golda Meir', '15,000 Soviets expelled', 'Hafez al-Assad'],
        },
        {
          ktNum: 2,
          code: '2.3',
          dates: 'Oct 1973',
          title: 'Yom Kippur War, Airlifts & Oil Crisis',
          checkPages: 'Check: pp. 21–22',
          stages: [
            { tag: 'STAGE 1 · 6 OCT 73', prompt: 'Surprise Dual Crossing', cue: 'Water cannons on Suez & Golan tanks' },
            { tag: 'STAGE 2 · 14–25 OCT', prompt: 'Superpower Flashpoint', cue: 'US airlift, Third Army & nuclear alert' },
            { tag: 'STAGE 3 · AFTERMATH', prompt: 'Oil Shock & Resolution 338', cue: 'Price surge, ceasefire & political fallout' },
          ],
          linkPrompt: 'Link → How did the 1973 shock finally unlock direct diplomacy in 1974–79?',
          wordBank: ['80k cross Suez', 'Nickel Grass (22k t)', 'DEFCON 3', 'OAPEC oil ×4', 'UN Resolution 338', 'Agranat Commission'],
        },
      ],
    },
    {
      pageNum: 83,
      ktBadge: 'PART 4 OF 4 · KT 3 · 1974–1995',
      heading: 'Fillable Visual Knowledge Organiser: 1974–1995',
      range: 'Camp David, Lebanon, First Intifada & Oslo I/II',
      accentKt: 3,
      hasExamClock: true,
      rows: [
        {
          ktNum: 3,
          code: '3.1',
          dates: '1974–81',
          title: 'Shuttle Diplomacy, Camp David & 1979 Peace',
          checkPages: 'Check: p. 23',
          stages: [
            { tag: 'STAGE 1 · 1974–75', prompt: 'Kissinger & Canal', cue: 'Sinai I & II, tolls & USSR sidelined' },
            { tag: 'STAGE 2 · 1977–78', prompt: 'Historic Visits & Summit', cue: 'Knesset, Ismailia & 13-day talks' },
            { tag: 'STAGE 3 · 1979–81', prompt: 'Treaty & Backlash', cue: 'Sinai returned, boycott & Sadat killed' },
          ],
          linkPrompt: 'Link → Why did Camp David bring peace with Egypt yet fail to settle Palestinian claims?',
          wordBank: ['Shuttle diplomacy', 'Suez Canal reopened', 'Sadat in Jerusalem', 'Camp David (1978)', 'Treaty of Washington', 'Yamit (1982)'],
        },
        {
          ktNum: 3,
          code: '3.2',
          dates: '1974–93',
          title: 'UN 1974, Lebanon War & First Intifada',
          checkPages: 'Check: pp. 24–26',
          stages: [
            { tag: 'STAGE 1 · 1974–78', prompt: 'UN Voice & Fatahland', cue: 'Olive branch speech, civil war & pact' },
            { tag: 'STAGE 2 · 1982–85', prompt: 'Invasion & Fallout', cue: 'Beirut siege, massacre & new rival' },
            { tag: 'STAGE 3 · 1987–93', prompt: 'First Intifada', cue: 'Strikes, Hamas, Iron Fist & TV impact' },
          ],
          linkPrompt: 'Link → How did 1982 exile and the 1987 uprising push Arafat towards diplomacy?',
          wordBank: ['1974 UN speech', '1969 Cairo Agreement', 'Sabra & Shatila / Kahan', 'Hezbollah', 'Hamas (1987)', 'Iron Fist'],
        },
        {
          ktNum: 3,
          code: '3.3',
          dates: '1988–95',
          title: '1988 UN Speech, Gulf War & Oslo I/II',
          checkPages: 'Check: pp. 27–28',
          stages: [
            { tag: 'STAGE 1 · 1988–91', prompt: 'Global Shifts & Madrid', cue: 'Geneva speech, Cold War & Gulf War' },
            { tag: 'STAGE 2 · 1993–95', prompt: 'Oslo I, Jordan & Oslo II', cue: 'Handshake, self-rule & West Bank zones' },
            { tag: 'STAGE 3 · 1994–95', prompt: 'Extremists & Limits', cue: 'Hebron, bombings, deferred issues & Nov 95' },
          ],
          linkPrompt: 'Stop strictly at Nov 1995: list the 4 final-status issues left deferred beyond Oslo II:',
          wordBank: ['Oslo I (DoP)', 'PNA (Gaza & Jericho)', 'Wadi Araba / Jordan', 'Areas A, B & C', 'Hebron (1994)', 'Rabin killed (Nov 1995)'],
        },
      ],
    },
  ],

  // 14 Key Treaties, Resolutions & Agreements (p. 29)
  treaties: [
    ['Balfour Declaration', '2 Nov 1917', 'UK backs a Jewish “national home” in Palestine', 'Clashed with McMahon pledges; root of tension', 0],
    ['1939 White Paper', 'May 1939', 'Caps Jewish entry at 75,000 over five years', 'Angered Zionists & delayed Arab statehood', 0],
    ['UN Resolution 181', '29 Nov 1947', 'Partition: 56% Jewish, 43% Arab, international Jerusalem', 'Accepted by Jewish Agency; Arab rejection & war', 1],
    ['UN Resolution 194', 'Dec 1948', 'Refugees wishing peace may return or be compensated', 'Basis of Palestinian “Right of Return” claims', 1],
    ['1949 Armistices', 'Feb–Jul 1949', 'Ceasefire lines (“Green Line”) across 4 borders', 'Ended fighting; no permanent peace treaties', 1],
    ['Sèvres Protocol', 'Oct 1956', 'Secret UK–France–Israel plan to retake Suez', 'Triggered US backlash & UK imperial decline', 1],
    ['Khartoum Resolution', 'Sep 1967', 'Arab League “Three Nos”: peace, recognition, talks', 'Blocked diplomacy after June 1967 defeat', 2],
    ['UN Resolution 242', '22 Nov 1967', '“Land for peace”; omitted “the” before “territories”', 'Framework for later talks; rival wording claims', 2],
    ['UN Resolution 338', '22 Oct 1973', 'Yom Kippur War ceasefire; implement Resolution 242', 'Opened direct military & shuttle diplomacy', 2],
    ['Sinai I & II Deals', '1974–1975', 'Kissinger-brokered pullbacks & UN buffer zones', 'Reopened Suez Canal; drew Egypt to the USA', 3],
    ['Camp David Accords', '17 Sep 1978', 'Two frameworks: Sinai peace & Palestinian autonomy', 'Broke 30-year taboo; autonomy stalled', 3],
    ['Treaty of Washington', '26 Mar 1979', 'Full Egypt–Israel peace; Sinai returned by 1982', '1st Arab–Israel treaty; Egypt suspended by League', 3],
    ['Oslo I (DoP)', '13 Sep 1993', 'Mutual recognition; 5-year interim PNA self-rule', 'Historic handshake; core disputes delayed', 3],
    ['Jordan Treaty & Oslo II', '1994–1995', 'Full Jordan peace; West Bank Areas A, B & C', 'Rabin assassinated 4 Nov 1995; trust stalled', 3],
  ],

  // 16 Balanced Who's Who Portraits (p. 30 = 8 leaders, p. 31 = 8 leaders)
  // Every single portrait verified PASS in auditKdpCommercialRights() with explicit crop framing!
  whosWhoPortraits: [
    // Page 30 (KT 1–2)
    { name: 'Harry S. Truman', dates: '1945–53', ktNum: 1, role: 'President of the USA', img: 'images/ks3_cold_war/cw_l2_cameo_truman_portrait_1945.jpg', crop: 'top', facts: ['Urged Britain to admit 100,000 survivors', 'Backed UN Resolution 181 partition (1947)', 'First leader to recognise Israel (1948)'] },
    { name: 'David Ben-Gurion', dates: '1948–54, 1955–63', ktNum: 1, role: 'Israel’s 1st PM', img: 'units/cme_new/assets/cme_david_ben_gurion__d597_087_.jpg', crop: 'top', facts: ['Declared Israel independent (14 May 1948)', 'Merged militias into one IDF', 'Passed 1950 Law of Return'] },
    { name: 'King Abdullah I', dates: '1946–51', ktNum: 1, role: 'King of Jordan', img: 'images/cme_king_abdullah_i_beaton_1942.jpg', facts: ['Arab Legion took Old City (1948)', 'Annexed West Bank (April 1950)', 'Assassinated in Jerusalem (July 1951)'] },
    { name: 'Gamal Abdel Nasser', dates: '1954–70', ktNum: 1, role: 'Egyptian Leader', img: 'images/cme_nasser_1956.jpg', crop: 'top', facts: ['Nationalised Suez Canal (July 1956)', 'Led UAR union with Syria (1958–61)', 'Closed Straits of Tiran (May 1967)'] },
    { name: 'Levi Eshkol', dates: '1963–69', ktNum: 2, role: 'Prime Minister of Israel', img: 'units/cme_new/assets/card_eshkol.png', crop: 'top', facts: ['Opened National Water Carrier (1964)', 'Formed unity cabinet before June 1967', 'Oversaw Six-Day War victory'] },
    { name: 'Hafez al-Assad', dates: '1971–2000', ktNum: 2, role: 'President of Syria', img: 'images/cme_new/hafez_al_assad_1977_nara.jpg', crop: 'top', facts: ['Seized power in Syria (Nov 1970)', 'Co-launched 1973 Yom Kippur Golan attack', 'Opposed Camp David; key force in Lebanon'] },
    { name: 'Moshe Dayan', dates: 'Chief 1953–58 · Min. 1967–74', ktNum: 2, role: 'IDF Chief & Defence Minister', img: 'units/cme_new/assets/dayan_rabin_lions_gate_1967.jpg', cropBox: [0.38, 0.31, 0.33, 0.27], facts: ['Led Sinai campaign in 1956', 'Defence Minister in June 1967 War', 'Foreign Min.; helped negotiate Camp David (1978)'] },
    { name: 'King Hussein', dates: '1952–99', ktNum: 2, role: 'King of Jordan', img: 'images/cme_nixon_hussein_dec1970_nara.jpg', cropBox: [0.00, 0.32, 0.39, 0.32], facts: ['Lost West Bank in June 1967', 'Expelled PLO in Black September (1970)', 'Signed 1994 Israel–Jordan treaty'] },
    // Page 31 (KT 2–3)
    { name: 'Golda Meir', dates: '1969–74', ktNum: 2, role: 'Prime Minister of Israel', img: 'images/cme_golda_meir_knesset_oct_1972.jpg', cropBox: [0.08, 0.02, 0.48, 0.88], facts: ['Rejected Sadat’s 1971 peace feeler', 'Ordered reprisals after Munich (1972)', 'Resigned after 1974 Agranat report'] },
    { name: 'Edward Said', dates: '1935–2003', ktNum: 3, role: 'Palestinian Critic', img: 'images/cme_edward_said_2002.jpg', cropBox: [0.00, 0.00, 0.86, 0.90], facts: ['Prominent independent Palestinian voice', 'Criticised Oslo I & II interim terms', 'Warned deferred issues blocked peace'] },
    { name: 'Anwar Sadat', dates: '1970–81', ktNum: 3, role: 'President of Egypt', img: 'units/cme_new/assets/anwar_sadat.jpg', crop: 'top', facts: ['Expelled 15,000 Soviets (July 1972)', 'Launched 1973 war; flew to Jerusalem (1977)', 'Signed 1979 treaty; killed Oct 1981'] },
    { name: 'Henry Kissinger', dates: '1973–77', ktNum: 3, role: 'US Secretary of State', img: 'units/cme_new/assets/henry_kissinger.jpg', facts: ['Ran 1973 US arms airlift to Israel', 'Led Sinai I & II shuttle diplomacy', 'Drew Egypt away from Soviet influence'] },
    { name: 'Menachem Begin', dates: '1977–83', ktNum: 3, role: 'Irgun Leader & Likud PM', img: 'units/cme_new/assets/menachem_begin.jpeg', facts: ['Irgun commander in 1946 bombing', 'Signed Camp David (1978) & returned Sinai', 'Ordered 1982 Lebanon invasion'] },
    { name: 'Jimmy Carter', dates: '1977–81', ktNum: 3, role: 'President of the USA', img: 'units/cme_new/assets/carter_congress_camp_david_1978.jpg', facts: ['Hosted 13 days at Camp David (1978)', 'Mediated between Sadat & Begin', 'Oversaw 1979 Treaty of Washington'] },
    { name: 'Yasser Arafat', dates: '1969–2004', ktNum: 3, role: 'Fatah & PLO Chairman', img: 'images/cme_oslo_handshake_1993.jpg', cropBox: [0.54, 0.18, 0.31, 0.58], facts: ['UN “olive branch” speech (Nov 1974)', 'Accepted Res. 242; renounced terror (1988)', 'Signed Oslo I (1993) & led PNA'] },
    { name: 'Yitzhak Rabin', dates: 'PM 1974–77, 1992–95', ktNum: 3, role: 'IDF Chief & PM', img: 'units/cme_new/assets/cme_rabin_oslo2_sep1995_hadani.jpg', facts: ['IDF Chief in Six-Day War (1967)', 'Used “Iron Fist” in First Intifada', 'Signed Oslo I & II; shot 4 Nov 1995'] },
  ],

  // ERA-ACCURATE "COMPETING PERSPECTIVES" LABELS (impartiality review, Dec 2026)
  // - Always plural ("Perspectives") so no side is presented as one monolithic view.
  // - "Zionist" only before May 1948 (no State of Israel yet); "Israeli" from 14 May 1948 onward.
  // - Right-hand label names the exact historical actors of each topic (Arab states vs Egypt vs Palestinians).
  // - Never pair "Israeli / Zionist" with a slash.
  perspectiveLabels: {
    lesson_0: ['Zionist Perspectives', 'Palestinian Arab Perspectives'],
    lesson_1: ['Zionist Perspectives', 'Palestinian Arab Perspectives'],
    lesson_2a: ['Israeli Perspectives', 'Arab & Palestinian Perspectives'],
    lesson_2: ['Israeli Perspectives', 'Arab & Palestinian Perspectives'],
    lesson_3: ['Israeli Perspectives', 'Egyptian & Arab Perspectives'],
    lesson_4: ['Israeli Perspectives', 'Arab State Perspectives'],
    lesson_5a: ['Israeli Perspectives', 'Egyptian & Arab Perspectives'],
    lesson_5: ['Israeli Perspectives', 'Arab & Palestinian Perspectives'],
    lesson_6: ['Israeli Perspectives', 'Palestinian Perspectives'],
    lesson_7: ['Israeli Perspectives', 'Palestinian Perspectives'],
    lesson_8a: ['Israeli Perspectives', 'Egyptian & Arab Perspectives'],
    lesson_8: ['Israeli Perspectives', 'Egyptian & Arab Perspectives'],
    lesson_9: ['Israeli Perspectives', 'Egyptian, Arab & Palestinian Perspectives'],
    lesson_10: ['Israeli Perspectives', 'Palestinian Perspectives'],
    lesson_11: ['Israeli Perspectives', 'Palestinian Perspectives'],
    lesson_12: ['Israeli Perspectives', 'Palestinian Perspectives'],
  },

  // 16 VISUAL REVISION PAGES: p. 6 = Background Context (NOT examined), pp. 7–21 = 15 Examined Topics
  // EXACT 1-TO-1 MATCH with data/rapid_recap/cme_new.json (same id, hookQuestion, and 3 pillar titles!)
  topics: [
    // 1. CTX (p. 6 — BACKGROUND CONTEXT ONLY, NO BLURT SHEET!)
    {
      id: 'lesson_0',
      isContextOnly: true,
      ktNum: 1,
      ktCode: 'CTX',
      title: 'Imperial Promises & The British Mandate',
      dates: '1915–1939',
      hookQuestion: 'Why Did British Rule Plant Conflict?',
      flow: [
        { k: 'Cause', t: 'Britain needs Arab & Jewish support during **WW1**' },
        { k: 'Event', t: '**McMahon 1915**, **Sykes–Picot 1916**, **Balfour 1917**' },
        { k: 'Escalation', t: '1930s Jewish migration rises → **Arab Revolt 1936–39**' },
        { k: 'Consequence', t: '**1939 White Paper** caps entry — both sides angry' },
      ],
      sections: [
        {
          h: '1 · 1915–1917 — Clashing Wartime Promises',
          b: [
            '**McMahon–Hussein (1915):** Promised Arab independence vs the **Ottomans**; vague borders left Palestine disputed.',
            '**Sykes–Picot (May 1916):** Secret UK–France pact carving up Ottoman lands; leaked in 1917, angering Arabs.',
            '**Balfour Declaration (2 Nov 1917):** Backed a Jewish **“national home”** while Arabs formed **>90%** of Palestine.',
          ],
        },
        {
          h: '2 · 1922–1936 — Mandate & Rising Immigration',
          b: [
            '**League Mandate (1922):** After **Allenby entered Jerusalem (1917)**, Britain balanced self-rule and Jewish settlement.',
            '**Jewish share ~30%:** Fleeing **Nazi rule**, arrivals grew the **Jewish Agency** (Ben-Gurion) & **Haganah**.',
            '**Jaffa & Jerusalem riots:** **Absentee landlord** sales displaced Arab tenants, fuelling deadly clashes.',
          ],
        },
        {
          h: '3 · 1936–1939 — Arab Revolt & 1939 White Paper',
          b: [
            '**Arab Revolt (1936–39):** **Haj Amin al-Husseini** led strikes & **IPC** attacks; crushed by **20,000** UK troops.',
            '**Peel Commission (1937):** First partition plan — rejected by Arab leaders opposing division.',
            '**1939 White Paper:** Capped Jewish entry at **75,000** over 5 years — alienating **both sides**.',
          ],
        },
      ],
      chron: [
        ['Oct 1915', 'McMahon–Hussein letters'],
        ['May 1916', 'Sykes–Picot Agreement'],
        ['2 Nov 1917', 'Balfour Declaration'],
        ['1922', 'League Mandate starts'],
        ['1936–39', 'Arab Revolt'],
        ['May 1939', 'White Paper (75k cap)'],
      ],
      pov: [
        ['Balfour seen as a legal pledge for a safe refuge from rising European antisemitism.', '1939 White Paper viewed as a bitter betrayal while Nazi persecution escalated.'],
        ['Arabs were over 90% of the population in 1917 and were never consulted on Balfour.', 'McMahon letters appeared broken; migration and land sales felt like colonisation.'],
      ],
      sig: [
        'Root cause of the whole conflict: **two national movements** claiming the **same small territory**.',
        'Britain lost trust of Arabs and Zionists alike, making its 1945–48 exit chaotic and violent (→ p. 7).',
      ],
      figures: [['Arthur Balfour', 'UK Foreign Sec.; 1917 letter'], ['Sharif Hussein', 'Led 1916 Arab Revolt'], ['Haj Amin al-Husseini', 'Grand Mufti; Revolt leader']],
      terms: [['Mandate', 'League rule over ex-Ottoman land'], ['Zionism', 'Jewish homeland movement'], ['White Paper', 'Official UK policy limit'], ['Arab Revolt', '1936–39 strike & uprising'], ['Balfour Declaration', '1917 Jewish homeland letter'], ['Sykes–Picot', '1916 UK–France land pact']],
      stats: [['3', 'clashing WW1 pledges'], ['~30%', 'Jewish share by 1939'], ['75,000', '1939 immigration cap']],
      studio: [
        ['1 · Sketch', 'pencil', '3 Clashing Pledges Map', 'Draw a quick triangle linking **McMahon (1915)**, **Sykes–Picot (1916)** & **Balfour (1917)** with one key promise per line.', '**Check:** >90% Arab population (1917)'],
        ['2 · Speak Aloud', 'speech', 'Why Both Sides Clashed', 'Cover the page and explain aloud in 45 seconds why **1939’s White Paper** left both Zionist and Arab leaders angry.', '**Include:** 75,000 entry cap'],
        ['3 · Judge', 'scale', 'Root of the Conflict', 'Write 2 sentences explaining how competing **wartime promises** made Britain’s post-1945 exit hard to resolve peacefully.', '**Check:** Peel Plan (1937)'],
      ],
      docCard: {
        tag: 'PRIMARY SOURCE · BALFOUR DECLARATION (2 NOV 1917)',
        quoteHtml: '&ldquo;His Majesty&rsquo;s Government view with favour the establishment in Palestine of a <b>national home for the Jewish people</b>, and will use their best endeavours to facilitate the achievement of this object, it being clearly understood that <b>nothing shall be done which may prejudice the civil and religious rights of existing non-Jewish communities</b> in Palestine.&rdquo;',
        footer: 'Foreign Secretary Arthur Balfour to Lord Rothschild, 2 November 1917.',
        qrAssetSrc: 'images/cme_balfour_declaration_1917.jpg',
        cap: 'Balfour Declaration, **2 Nov 1917** (verbatim extract)',
      },
      imgs: [
        { src: 'images/cme_balfour_declaration_1917.jpg', cap: 'Balfour Declaration, **2 Nov 1917** (full original text)' },
      ],
    },

    // 2. KT 1.1 (p. 7 <-> Blurt p. 32)
    {
      id: 'lesson_1',
      ktNum: 1,
      ktCode: 'KT 1.1',
      title: 'The End of the British Mandate',
      dates: '1945–1947',
      hookQuestion: 'Why Did Britain Quit Palestine (1947)?',
      flow: [
        { k: 'Cause', t: '**250,000** Holocaust survivors; UK bankrupt after WW2' },
        { k: 'Event', t: '**King David Hotel bombing (Jul 1946)** kills **91**' },
        { k: 'Escalation', t: '**SS Exodus** & **Sergeants Affair (Jul 1947)**' },
        { k: 'Consequence', t: '**UN Resolution 181 (Nov 1947)** — Mandate ends, civil war starts' },
      ],
      sections: [
        {
          h: '1 · 1945–1946 — Clashing Demands & Militia Attacks',
          b: [
            '**Conflicting demands:** Zionists sought statehood for **250,000** Holocaust survivors; the **two-thirds Arab majority** opposed migration. Britain kept the **1,500/month** cap.',
            '**100,000 British troops:** Haganah, **Irgun** (Begin) & **Lehi** attacked rails (**Hebrew (United) Resistance Movement**, Oct 45); **Op. Agatha (Jun 46)** arrested ~2,700.',
            '**King David Hotel (22 Jul 1946):** Irgun bombed Britain’s Jerusalem HQ, killing **91** — forcing officials behind barbed-wire compounds.',
          ],
        },
        {
          h: '2 · JULY 1947 — Sergeants Affair & SS Exodus',
          b: [
            '**2 sergeants hanged:** Irgun executed **Martin & Paice** (booby-trapping a body), sparking UK public fury.',
            '**SS Exodus (Jul 1947):** Royal Navy returned **4,500** survivors to **Hamburg** on film — global outrage.',
            '**Post-war debt crisis:** Bread rationing & billions in debt convinced Attlee’s cabinet policing Palestine was unaffordable.',
          ],
        },
        {
          h: '3 · NOV 1947 — UN Partition Resolution 181',
          b: [
            '**Handed to UN (Feb 1947):** Britain referred Palestine to the UN; **UNSCOP** proposed two-state partition.',
            '**Resolution 181 (29 Nov 1947):** Passed **33–13** — **56%** Jewish state, **43%** Arab state, **international Jerusalem**.',
            '**Civil war broke out:** Jewish Agency accepted; **Arab Higher Committee** rejected giving >50% to one-third. Fighting began instantly.',
          ],
        },
      ],
      chron: [
        ['Oct 1945', 'Three-militia pact'],
        ['29 Jun 1946', 'Operation Agatha arrests'],
        ['22 Jul 1946', 'King David Hotel bombing'],
        ['Feb 1947', 'UK refers to the UN'],
        ['Jul 1947', 'SS Exodus & Sergeants'],
        ['29 Nov 1947', 'UN Resolution 181 passed'],
      ],
      pov: [
        ['After the Holocaust, survivors needed urgent statehood; blocking visas felt inhumane.', 'Acceptance of Resolution 181 secured international legitimacy despite tight, split borders.'],
        ['Arab majority had not caused the Holocaust yet faced losing 56% of their homeland.', 'Jews owned ~7% of Mandate land in 1947, so UN partition seemed imposed and unfair.'],
      ],
      sig: [
        'Armed pressure combined with **economic exhaustion** forced Britain out within **30 months** of WW2.',
        'Resolution 181 ended British rule in May 1948 but triggered immediate civil war and regional invasion (→ p. 9).',
      ],
      figures: [['Harry S. Truman', 'US President; urged 100k visas'], ['Menachem Begin', 'Irgun leader (King David)'], ['David Ben-Gurion', 'Jewish Agency leader']],
      terms: [['Irgun / Stern Gang', 'Radical militias (Lehi)'], ['UNSCOP', 'UN Palestine committee'], ['Partition', 'Dividing land into 2 states'], ['Jewish Agency', 'Zionist governing body'], ['White Paper', '1939 1,500/month cap'], ['Resolution 181', '1947 UN partition vote']],
      stats: [['91', 'killed, King David Hotel'], ['100,000', 'British troops tied down'], ['56%', 'Jewish share, Resolution 181']],
      studio: [
        ['1 · Sketch', 'pencil', '1945–47 Exit Chain', 'Draw 4 arrow boxes showing **1,500 cap → King David (91) → SS Exodus & Sergeants → UN Resolution 181** with exact dates.', '**Check:** 33–13 UN vote'],
        ['2 · Speak Aloud', 'speech', 'Why Britain Left', 'Cover the page and give **3 separate reasons** aloud why Britain handed Palestine to the UN in February 1947.', '**Include:** UK war debt & troops'],
        ['3 · Judge', 'scale', 'Weigh Partition Reactions', 'Write 2 balanced sentences comparing why the **Jewish Agency** accepted Resolution 181 and the **Arab Higher Committee** rejected it.', '**Check:** 56% / 43% split'],
      ],
      mapRef: { page: 8, label: 'UN Partition Plan (Resolution 181)' },
      imgs: [
        { src: 'units/cme_new/assets/king_david_ruins.png', cap: 'King David Hotel ruins, **July 1946**' },
      ],
    },

    // 3. KT 1.2a (p. 8 <-> Blurt p. 33)
    {
      id: 'lesson_2a',
      ktNum: 1,
      ktCode: 'KT 1.2a',
      title: 'Events of the 1948–49 Arab-Israeli War',
      dates: '1948–1949',
      hookQuestion: 'How Did Israel Win the 1948–49 War?',
      flow: [
        { k: 'Cause', t: 'Britain withdraws **14 May 1948** amid civil war' },
        { k: 'Event', t: '**Israel declared**; **5 Arab armies** invade next day' },
        { k: 'Turning Pt', t: '**June 1948 truce** + **Czech arms** + unified **IDF**' },
        { k: 'Consequence', t: '**4 armistice deals (1949)** — ceasefire, not peace' },
      ],
      sections: [
        {
          h: '1 · 14–15 MAY 1948 — Statehood & Five-Army Invasion',
          b: [
            '**14 May — Ben-Gurion:** Proclaimed the **State of Israel** in Tel Aviv as the Mandate ended; both the **USA** and **USSR** recognised Israel rapidly.',
            '**5 Arab armies invaded (15 May):** Egypt, Jordan, Syria, Lebanon, and Iraq attacked — yet **lacked one unified command** and pursued rival territorial aims.',
            '**Arab Legion & Old City:** Jordan’s British-trained **Arab Legion** captured East Jerusalem’s Jewish Quarter; outgunned Israeli troops initially faced severe shortages of tanks and aircraft.',
          ],
        },
        {
          h: '2 · JUNE 1948 — UN Truce, Czech Arms & IDF',
          b: [
            '**4-week UN ceasefire (11 Jun):** Brokered by UN mediator **Count Folke Bernadotte** (later assassinated by **Lehi**, Sept 1948) — gave exhausted forces time to regroup.',
            '**Czech arms airlift:** Despite the UN embargo, Israel bought rifles, artillery, and **Avia S-199 fighter planes** from Czechoslovakia (with Soviet approval).',
            '**Israeli Defence Forces (IDF):** Ben-Gurion merged **Haganah**, **Irgun**, and **Lehi** into one disciplined national army (rising towards **100,000** troops by late 1948).',
          ],
        },
        {
          h: '3 · JULY 1948–1949 — IDF Push & 1949 Armistices',
          b: [
            '**Broke Egyptian lines:** Once fighting resumed, the better-equipped IDF seized the Galilee, reopened the **Burma Road** to West Jerusalem, and pushed Egypt back into Gaza and Sinai.',
            '**4 armistice agreements (Feb–Jul 1949):** UN-mediated bilateral ceasefires between Israel and Egypt, Lebanon, Jordan, and Syria.',
            '**Armistices, not peace:** Set temporary **Green Line** ceasefire borders — leaving Arab states refusing to formally recognise Israel.',
          ],
        },
      ],
      chron: [
        ['14 May 1948', 'Israel declared'],
        ['15 May 1948', '5 Arab armies invade'],
        ['May 1948', 'IDF formally created'],
        ['11 Jun 1948', 'First UN truce starts'],
        ['Sept 1948', 'Bernadotte killed by Lehi'],
        ['Feb–Jul 1949', '4 armistice agreements'],
      ],
      pov: [
        ['Called the **War of Independence**: miraculous survival against five invading states.', 'Unity under the IDF and determination to avoid another defeat drove victory.'],
        ['Arab states saw intervention as defending Palestinian Arabs against partition.', 'Internal rivalry — especially Jordan’s aim to hold the West Bank — undermined the campaign.'],
      ],
      sig: [
        'The **June 1948 truce** reversed the weapons gap and let Israel build a unified, trained **IDF**.',
        'Armistices ended fighting but locked in **unresolved borders and refugees** (→ p. 10).',
      ],
      figures: [['David Ben-Gurion', 'Declared state; unified IDF'], ['Count Bernadotte', 'UN mediator, killed Sep 48'], ['King Abdullah I', 'Arab Legion took Old City']],
      terms: [['IDF', 'Unified Israeli army (1948)'], ['Armistice', 'Ceasefire line, not peace'], ['Arab Legion', 'Jordan’s trained army'], ['First Truce', 'June 48 ceasefire & rearm'], ['Haganah', 'Main Zionist defence force'], ['Burma Road', 'Bypass supplying W. Jerusalem']],
      stats: [['5', 'invading Arab armies'], ['4 weeks', 'June 1948 UN truce'], ['4', '1949 armistice deals']],
      studio: [
        ['1 · Sketch', 'pencil', 'Truce Turning-Point Bar', 'Sketch a timeline split at **11 June 1948**. Note **2 Israeli shortages** before the truce and **2 gains** after it.', '**Check:** Czech arms & IDF'],
        ['2 · Speak Aloud', 'speech', 'How the IDF Won', 'Cover the page and explain aloud in 45 seconds why **5 invading Arab armies** failed to defeat the newly declared state.', '**Include:** Unified command'],
        ['3 · Judge', 'scale', 'Armistice vs Peace', 'Write 2 sentences explaining why the **4 armistice deals (1949)** halted fighting without resolving long-term disputes.', '**Check:** Green Line borders'],
      ],
      imgs: [
        { src: 'images/cme_bengurion_declaration_1948.jpg', cap: 'Declaration of Israel, **14 May 1948**' },
      ],
    },

    // 4. KT 1.2b (p. 9 <-> Blurt p. 34)
    {
      id: 'lesson_2',
      ktNum: 1,
      ktCode: 'KT 1.2b',
      title: 'Aftermath of the 1948–49 War',
      dates: '1948–1955',
      hookQuestion: 'What Followed the 1948–49 War?',
      flow: [
        { k: 'Cause', t: 'War ends with **Green Line** ceasefire, no peace' },
        { k: 'Event', t: '**c. 700,000 Palestinians** displaced (**al-Nakba**)' },
        { k: 'Escalation', t: '**Law of Return (1950)** + **US aid** double Israel' },
        { k: 'Consequence', t: 'Permanent refugee camps & **Suez blockade**' },
      ],
      sections: [
        {
          h: '1 · 1949–1952 — Israel Grew With US Aid',
          b: [
            '**1950 Law of Return:** Granted every Jew worldwide the right to immigrate and settle in Israel, alongside compulsory **IDF military & reserve duty**.',
            '**Population doubled to 1.4m:** **688,000** immigrants arrived (1948–51), including European survivors and **Mizrahi Jewish refugees** from Arab lands, housed in **ma’abarot** transit camps.',
            '**$100m US aid loan:** US Export-Import Bank loans (and later West German reparations) stabilised Israel’s fragile economy and farming.',
          ],
        },
        {
          h: '2 · 1948–1949 — Al-Nakba & Refugee Camps',
          b: [
            '**~700,000 displaced:** Fighting, **Plan Dalet**, and attacks such as **Deir Yassin (9 Apr 1948)** prompted mass flight and expulsions — **400+ Arab villages** were emptied.',
            '**UNRWA camps (1949):** Refugees settled in Gaza, the West Bank, Lebanon, Syria, and Jordan; **UN Resolution 194 (Dec 1948)** backed return or compensation, but Israel refused return.',
            '**Arab states’ role:** Only **Jordan** granted full citizenship; other host states kept refugees in camps pending return, keeping the issue politically alive.',
          ],
        },
        {
          h: '3 · 1949–1955 — Green Line & Israel–Egypt Tensions',
          b: [
            '**Territorial changes (78% held):** Israel expanded sharply beyond Resolution 181’s **56%**; **Jordan annexed the West Bank** (1950) and **Egypt ran the Gaza Strip**.',
            '**Egypt barred Suez Canal:** Closed the canal and Gulf of Aqaba routes to Israeli ships and enforced an Arab economic boycott.',
            '**Hostile borders:** **Egypt’s Free Officers’ coup (1952)** and cross-border **fedayeen** raids kept Israel–Egypt relations volatile (→ p. 12).',
          ],
        },
      ],
      chron: [
        ['9 Apr 1948', 'Deir Yassin massacre'],
        ['Dec 1948', 'UN Resolution 194 (refugees)'],
        ['Dec 1949', 'UNRWA established'],
        ['Apr 1950', 'Jordan annexes West Bank'],
        ['Jul 1950', 'Israel Law of Return'],
        ['Jul 1952', 'Egypt Free Officers’ coup'],
      ],
      pov: [
        ['Israel absorbed hundreds of thousands of Jewish refugees; mass Arab return seemed to threaten its survival.', 'Secure borders and US backing were essential while Arab states refused recognition.'],
        ['**al-Nakba (“Catastrophe”)** stripped families of ancestral homes and land without a state.', 'Israel’s refusal of Resolution 194 meant generations grew up stateless in UNRWA camps.'],
      ],
      sig: [
        '**700,000 refugees** created recruiting grounds for **fedayeen** raids and later the **PLO** (→ pp. 14, 19).',
        'No peace treaties left Egypt’s **Suez blockade** and border raids pushing directly towards **1956** (→ p. 12).',
      ],
      figures: [['King Abdullah I', 'Annexed West Bank (1950)'], ['David Ben-Gurion', 'Passed Law of Return'], ['Gamal Abdel Nasser', '1952 Free Officers leader']],
      terms: [['al-Nakba', '“Catastrophe” — 1948 flight'], ['UNRWA', 'UN refugee relief agency'], ['Green Line', '1949 ceasefire boundary'], ['Law of Return', '1950 Jewish immigration law'], ['Resolution 194', '1948 refugee return call'], ['Fedayeen', 'Cross-border Arab raiders']],
      stats: [['~700k', 'Palestinian refugees'], ['78%', 'Mandate land held by Israel'], ['$100m', 'early US Export-Import loan']],
      studio: [
        ['1 · Sketch', 'pencil', '1949 Land & People Split', 'Draw 3 columns on scrap paper: **Israel (78%)**, **Jordan (West Bank)** & **Egypt (Gaza)** with one key fact under each.', '**Check:** ~700k refugees'],
        ['2 · Speak Aloud', 'speech', 'Two 1948 Experiences', 'Explain aloud why Israelis recall **growth & Law of Return** while Palestinians remember **al-Nakba & UNRWA camps**.', '**Include:** Resolution 194 dispute'],
        ['3 · Judge', 'scale', 'Link to 1955–56', 'Write 2 sentences explaining how **unresolved refugees** and the **Suez blockade** fed tension between Israel and Egypt.', '**Check:** Free Officers (1952)'],
      ],
      mapRef: { page: 11, label: '1949 Armistice Lines (Green Line)' },
      imgs: [
        { src: 'images/cme_palestinian_refugees_1948.jpg', cap: 'Palestinian refugees, **1948**' },
      ],
    },

    // 5. KT 1.3 (p. 10 <-> Blurt p. 35)
    {
      id: 'lesson_3',
      ktNum: 1,
      ktCode: 'KT 1.3',
      title: 'Nasser, Suez Crisis & Arab Unity',
      dates: '1955–1963',
      hookQuestion: 'Why Did the 1956 Suez Crisis Matter?',
      flow: [
        { k: 'Cause', t: '**Gaza Raid (Feb 1955)** & **Czech arms deal**' },
        { k: 'Trigger', t: 'US/UK pull Aswan loan → **canal nationalised (Jul 56)**' },
        { k: 'Event', t: '**Sèvres plot** → Israel, UK & France invade (**Oct–Nov 56**)' },
        { k: 'Consequence', t: '**US halts UK**; **Nasser hero**, **UNEF**, **UAR (1958)**' },
      ],
      sections: [
        {
          h: '1 · 1955–JULY 1956 — Nasser Turned to Moscow & Suez',
          b: [
            '**Gaza Raid (Feb 1955):** After **fedayeen** cross-border raids, Israel’s *Operation Black Arrow* killed **38 Egyptian soldiers**, humiliating Nasser.',
            '**Czech arms deal (Sept 1955):** Blocked by Western refusals, Nasser bought Soviet-bloc tanks and MiG jets — pulling **Cold War rivalry** straight into the Middle East.',
            '**Canal nationalised (26 Jul 1956):** After Nasser backed **Bandung** non-alignment and recognised China, the USA/UK cancelled the **Aswan Dam** loan; Nasser seized the canal company for tolls.',
          ],
        },
        {
          h: '2 · OCT 1956 — Secret Sèvres Invasion Plot',
          b: [
            '**Secret collusion:** UK PM **Anthony Eden**, France (angry over Algeria), and Israel signed the **Sèvres Protocol (22–24 Oct 1956)** to fake a crisis and topple Nasser.',
            '**Israel invaded Sinai (29 Oct):** Under **Moshe Dayan** (*Operation Kadesh*), paratroopers dropped near **Mitla Pass**, sweeping across Sinai.',
            '**UK & France landed (5–6 Nov):** After a staged ultimatum, Anglo-French forces struck **Port Said**; Egypt sank ships to block the canal.',
          ],
        },
        {
          h: '3 · 1956–1963 — US Pressure, UNEF & Pan-Arab Limits',
          b: [
            '**US blocked UK loans:** Eisenhower threatened sterling and IMF credit while Khrushchev warned of rockets — forcing ceasefire (**6–7 Nov**), Eden’s exit (**Jan 57**), and **UNEF (UN Emergency Force)** buffers.',
            '**Pan-Arab peak (1958):** Nasser cemented Egypt’s **leadership of the Arab world** and united Egypt and Syria inside the **United Arab Republic (UAR, 1958)** — raising Israeli fears of encirclement.',
            '**Limits by 1961–63:** Syria broke away from the **UAR (Sept 1961)** amid rival Arab regimes, yet Nasser remained the Arab world’s dominant voice heading into **1964** (→ p. 14).',
          ],
        },
      ],
      chron: [
        ['Feb 1955', 'Gaza Raid (38 killed)'],
        ['Sept 1955', 'Czech arms deal'],
        ['26 Jul 1956', 'Suez Canal nationalised'],
        ['Oct 1956', 'Secret Sèvres Protocol'],
        ['29 Oct 1956', 'Israel invades Sinai'],
        ['Feb 1958', 'Egypt–Syria form UAR'],
      ],
      pov: [
        ['Fedayeen raids & Tiran blockade threatened survival; Sinai broke deterrence deadlock.', 'Israel proved its army’s speed and gained Eilat shipping for a decade.'],
        ['Nasser defied Western imperialism — turning military retreat into a massive political win.', 'Secret UK–France–Israel collusion convinced Arabs Israel served Western power.'],
      ],
      sig: [
        'Ended **British & French imperial clout**; the **USA and USSR** now dominated Middle East diplomacy.',
        '**UNEF removal & Tiran closure** ten years later became the direct spark for **June 1967** (→ p. 15).',
      ],
      figures: [['Gamal Abdel Nasser', 'Pan-Arab hero; UAR 1958'], ['Sir Anthony Eden', 'UK PM; resigned Jan 1957'], ['Dwight Eisenhower', 'US President; halted invasion']],
      terms: [['Nationalise', 'State takes over a company'], ['UNEF', 'UN Sinai buffer force'], ['UAR', 'Egypt–Syria union (1958–61)'], ['Sèvres Protocol', 'Secret 1956 invasion pact'], ['Aswan Dam', 'Egyptian Nile power project'], ['Gaza Raid', '1955 Israeli strike on Egypt']],
      stats: [['38', 'killed in 1955 Gaza Raid'], ['10 years', 'UNEF buffer (1957–67)'], ['1958', 'UAR formed (Egypt–Syria)']],
      studio: [
        ['1 · Sketch', 'pencil', 'Suez Escalation Ladder', 'Sketch 4 rising rungs: **Gaza Raid (Feb 55) → Czech arms → Aswan cut → Canal seized (Jul 56)**, adding Sèvres at the top.', '**Check:** Port Said (Nov 56)'],
        ['2 · Speak Aloud', 'speech', 'Military Loss, Political Win', 'Cover the page and explain aloud why **Nasser emerged stronger** even though Britain, France & Israel invaded Sinai.', '**Include:** US loan pressure'],
        ['3 · Judge', 'scale', 'Winners & Losers (1956)', 'Write 2 sentences comparing Suez’s impact on **British/French power** versus **US, Soviet & Egyptian influence**.', '**Check:** UNEF & UAR (1958)'],
      ],
      mapRef: { page: 13, label: 'Suez Crisis Campaign (1956)' },
      imgs: [
        { src: 'images/cme_port_said_british_troops_1956.jpg', cap: '**Port Said harbour under smoke, Nov 1956**' },
      ],
    },

    // 6. KT 2.1 (p. 11 <-> Blurt p. 36)
    {
      id: 'lesson_4',
      ktNum: 2,
      ktCode: 'KT 2.1',
      title: 'Rising Tensions: Water & Border Raids',
      dates: '1964–1967',
      hookQuestion: 'How Did Water & Raids Lead to 1967?',
      flow: [
        { k: 'Cause', t: '**National Water Carrier (1964)** & **Cairo Summit**' },
        { k: 'Event', t: '**PLO (1964)** & **Fatah raids (1965+)** backed by Syria' },
        { k: 'Escalation', t: '**Samu Raid (Nov 1966)** & **7 Apr 1967** air clash' },
        { k: 'Consequence', t: 'Syria humiliated → **Egypt pulled into May crisis**' },
      ],
      sections: [
        {
          h: '1 · 1964–1966 — Cairo Conference & Water Row',
          b: [
            '**1964 Cairo Conference (Jan):** Nasser gathered Arab leaders to avoid premature war with Israel while resisting Israel’s new **National Water Carrier**.',
            '**PLO founded (May 1964):** Created under **Ahmad Shukeiri**; its **1964 National Charter rejected Israel’s existence** while giving refugees a national voice.',
            '**Syria canal shelled:** Arab plans to divert **Jordan River** headwaters (Banias/Hasbani) triggered Israeli artillery and air strikes on Syrian bulldozers.',
          ],
        },
        {
          h: '2 · 1965–NOV 1966 — Fatah Raids & Samu Reprisal',
          b: [
            '**Arafat’s Fatah raids:** Launching strikes from **Jan 1965**, Fatah aimed to provoke harsh Israeli reprisals that would drag Arab states into war.',
            '**Syria backed fighters:** After the **Feb 1966 Ba’athist coup**, Damascus loudly armed guerrillas crossing through Jordan and Lebanon.',
            '**Samu Raid (13 Nov 1966):** Israeli armour crossed into the West Bank, destroying **100+ homes** and killing **15 Jordanian soldiers** — triggering riots against **King Hussein**.',
          ],
        },
        {
          h: '3 · 7 APRIL 1967 — Six Syrian MiGs Shot Down',
          b: [
            '**Golan border clash:** An armoured Israeli tractor entered the **Demilitarised Zone**; Syrian shelling escalated into fierce air combat.',
            '**6 Syrian jets lost:** French-built Israeli **Mirage** fighters shot down **six Syrian MiGs**, flying visibly over **Damascus**.',
            '**Syria–Egypt pact pressure:** Deeply humiliated, Syria demanded Nasser honour their **1966 mutual defence pact** — pulling Egypt towards disaster.',
          ],
        },
      ],
      chron: [
        ['Jan 1964', 'Cairo Arab Summit'],
        ['May 1964', 'PLO founded (Shukeiri)'],
        ['Jan 1965', 'First Fatah raid'],
        ['Feb 1966', 'Syrian Ba’athist coup'],
        ['13 Nov 1966', 'Samu Raid (Jordan)'],
        ['7 Apr 1967', '6 Syrian MiGs downed'],
      ],
      pov: [
        ['Israel saw Jordan River water as vital for farms and viewed Fatah raids as unacceptable terror.', 'Border strikes aimed to deter Syria and stop Jordan hosting cross-border attackers.'],
        ['Arabs saw Israel’s Water Carrier as stealing scarce shared water resources.', 'Samu humiliated King Hussein, while flying over Damascus felt designed to provoke Syria.'],
      ],
      sig: [
        'Water disputes and **Fatah’s provocation strategy** turned quiet borders hot three years before June 1967.',
        '**7 April 1967** publicly shamed Syria and put **Nasser’s leadership** on trial across the Arab world (→ p. 15).',
      ],
      figures: [['Ahmad Shukeiri', 'First PLO Chairman (1964)'], ['Levi Eshkol', 'Israeli PM 1963–69'], ['King Hussein', 'Pressured after Samu (1966)']],
      terms: [['PLO', 'Palestine Liberation Org.'], ['Fatah', 'Arafat’s armed movement'], ['DMZ', 'Demilitarised border zone'], ['Water Carrier', '1964 Jordan River pipeline'], ['Cairo Summit', 'Jan 1964 Arab League meet'], ['Samu Raid', 'Nov 1966 West Bank strike']],
      stats: [['1964', 'Cairo Summit & PLO'], ['100+', 'homes destroyed at Samu'], ['6', 'Syrian MiGs lost (7 Apr)']],
      studio: [
        ['1 · Sketch', 'pencil', '1964–67 Pressure Map', 'Sketch **Jordan River, West Bank & Golan** as 3 dots. Link **Water Carrier, Samu Raid & 7 Apr MiGs** to each dot.', '**Check:** 1966 Syria–Egypt pact'],
        ['2 · Speak Aloud', 'speech', 'Fatah’s Strategy', 'Explain aloud in 40 seconds how **PLO founding (1964)** and **Fatah raids (1965)** shifted Arab politics before 1967.', '**Include:** Ahmad Shukeiri'],
        ['3 · Judge', 'scale', 'Main 1964–67 Spark', 'Write 2 sentences judging whether **water disputes** or **border raids** raised tension more before May 1967.', '**Check:** 6 Syrian MiGs'],
      ],
      imgs: [
        { src: 'images/cme_cairo_summit_1964.jpg', cap: 'Arab leaders at **Cairo Summit, Jan 1964**' },
      ],
    },

    // 7. KT 2.2a (p. 12 <-> Blurt p. 37)
    {
      id: 'lesson_5a',
      ktNum: 2,
      ktCode: 'KT 2.2a',
      title: 'Road to the Six-Day War',
      dates: 'May–1 June 1967',
      hookQuestion: 'Why Did Crisis Explode in May 1967?',
      flow: [
        { k: 'Trigger', t: '**False USSR report (13 May)** on Syrian border' },
        { k: 'Escalation', t: '**100k troops** into Sinai; **UNEF expelled (16 May)**' },
        { k: 'Red Line', t: '**Straits of Tiran closed (22 May)** — oil blocked' },
        { k: 'Consequence', t: '**Jordan pact** & **Dayan** appointed — war imminent' },
      ],
      sections: [
        {
          h: '1 · 13–16 MAY 1967 — Soviet Warning & UNEF Expelled',
          b: [
            '**False USSR report (13 May):** Moscow falsely warned Cairo that Israel had massed 10–12 brigades near Syria (**UN patrols found no build-up**).',
            '**100,000 Sinai troops:** Feeling taunted by Arab rivals, Nasser sent **100k troops and ~1,000 tanks** into Sinai in a public show of deterrence.',
            '**UNEF expelled (16 May):** Nasser ordered UN peacekeepers out; UN Secretary-General **U Thant** withdrew the entire force, removing the buffer stopping direct war.',
          ],
        },
        {
          h: '2 · 22 MAY 1967 — Nasser Shut Straits of Tiran',
          b: [
            '**Sharm el-Sheikh seized:** Egyptian troops occupied the coastal fort and closed the **Straits of Tiran** to Israeli shipping and oil tankers.',
            '**Crossed 1957 red line:** Israel had explicitly warned since Suez that closing Tiran to **Eilat** constituted an **act of war**.',
            '**Economy frozen:** Israel called up hundreds of thousands of **reservists** — halting factories and farms for three tense weeks.',
          ],
        },
        {
          h: '3 · 30 MAY–1 JUNE — Jordan Pact & US Naval Delay',
          b: [
            '**Hussein signed pact (30 May):** **King Hussein** joined Nasser’s defence pact, allowing **Iraqi troops** towards the West Bank border; Arab radio vowed Israel’s defeat.',
            '**US failed convoy plan:** **Abba Eban** appealed to President **Johnson (LBJ)**, whose international naval convoy plan stalled with Western allies.',
            '**Moshe Dayan appointed (1 Jun):** PM Eshkol formed a **National Unity cabinet** as citizens dug shelters — Israel chose a pre-emptive strike.',
          ],
        },
      ],
      chron: [
        ['13 May 1967', 'False USSR troop warning'],
        ['14 May 1967', 'Egypt floods into Sinai'],
        ['16–18 May', 'UNEF leaves Sinai buffer'],
        ['22 May 1967', 'Straits of Tiran closed'],
        ['30 May 1967', 'Jordan–Egypt pact signed'],
        ['1 Jun 1967', 'Dayan named Defence Min.'],
      ],
      pov: [
        ['Only ~15 km wide in places, Israel felt surrounded on three fronts and unable to absorb a first strike.', 'Closing Tiran choked essential oil and broke international maritime promises from 1957.'],
        ['Nasser argued his deployments deterred an Israeli attack on Syria warned by Moscow.', 'Removing UNEF and closing Tiran trapped him in bold rhetoric he could not easily reverse.'],
      ],
      sig: [
        'A classic **escalation spiral**: false Soviet intelligence, brinkmanship, and weak UN/US action turned deterrence into war.',
        'By **1 June 1967**, Israel’s cabinet believed waiting risked destruction and economic collapse (→ p. 16).',
      ],
      figures: [['Gamal Abdel Nasser', 'Closed Tiran; expelled UNEF'], ['Lyndon B. Johnson', 'US President; naval plan stalled'], ['Moshe Dayan', 'Joined cabinet 1 June']],
      terms: [['Straits of Tiran', 'Sea chokepoint to Eilat'], ['Pre-emptive', 'Striking first to avert attack'], ['Brinkmanship', 'Pushing risk near war'], ['Deterrence', 'Threatening force to stop attack'], ['UNEF', 'UN Sinai buffer force'], ['Unity cabinet', '1967 Israeli war coalition']],
      stats: [['100k', 'Egyptian troops in Sinai'], ['~15 km', 'Israel’s narrowest waist'], ['22 May', 'Tiran red line crossed']],
      studio: [
        ['1 · Sketch', 'pencil', '19-Day May Spiral', 'Draw a 4-box chain across **13 May → 16 May → 22 May → 1 June 1967**, labelling the trigger inside each box.', '**Check:** False USSR report'],
        ['2 · Speak Aloud', 'speech', 'Why Wait Felt Risky', 'Cover the page and explain aloud why **closing Tiran** and **Jordan’s 30 May pact** pushed Israel towards pre-emptive war.', '**Include:** Oil to Eilat'],
        ['3 · Judge', 'scale', 'Deterrence or Gamble?', 'Write 2 balanced sentences weighing whether **Nasser** intended full war or got trapped by his own May brinkmanship.', '**Check:** Dayan (1 Jun 1967)'],
      ],
      imgs: [
        { src: 'images/cme_lbj_eban_white_house_may_1967.jpg', cap: 'Johnson & Abba Eban, **White House, May 1967**' },
      ],
    },

    // 8. KT 2.2b (p. 13 <-> Blurt p. 38)
    {
      id: 'lesson_5',
      ktNum: 2,
      ktCode: 'KT 2.2b',
      title: 'The Six-Day War',
      dates: '5–10 June 1967',
      hookQuestion: 'What Changed in Just Six Days (1967)?',
      flow: [
        { k: 'Cause', t: 'Tiran blockade & three-front encirclement' },
        { k: 'Event', t: '**Operation Focus (5 Jun)**: Arab air forces wiped out' },
        { k: 'Escalation', t: 'Sinai, **E. Jerusalem (7 Jun)**, **Golan (9–10 Jun)**' },
        { k: 'Consequence', t: 'Land **×3½**; **1M+ occupied**; **Khartoum “Three Nos”**' },
      ],
      sections: [
        {
          h: '1 · 5 JUNE 1967 — Operation Focus Air Strike',
          b: [
            '**5 June, 7:45 am:** Flying low over the Mediterranean to dodge radar, Israeli jets struck **11 Egyptian airbases**, destroying runways with French-built bombs.',
            '**300+ jets destroyed:** Egypt’s air force was shattered on the ground in **three hours**; Jordan, Syria, and Iraq lost most aircraft later that day.',
            '**Total air control:** Without air cover, Arab tanks and columns were fatally exposed in open Sinai desert.',
          ],
        },
        {
          h: '2 · 5–10 JUNE 1967 — Land Tripled on Three Fronts',
          b: [
            '**Sinai & Gaza Strip:** Divisions under **Tal, Sharon & Yoffe** broke Egyptian lines, reaching the **Suez Canal by 8 June** (same day **USS Liberty** struck, 34 US dead).',
            '**West Bank & E. Jerusalem:** After Jordan shelled West Jerusalem, Israel took the **Old City (7 Jun)**; paratroopers reached the **Western Wall**.',
            '**Golan Heights (9–10 Jun):** Israeli infantry stormed steep Syrian ridges, seizing **Quneitra** before the **10 June UN ceasefire**.',
          ],
        },
        {
          h: '3 · JUNE–SEPT 1967 — Occupation & Arab Defiance',
          b: [
            '**1M+ under occupation:** Israel gained **×3½** territory (under **800 Israeli dead** vs **c. 20,000 Arab dead**), placing over one million Palestinians under military rule.',
            '**300k+ new refugees:** Second mass displacement (**Naksa**) fled the West Bank towards Jordan; Nasser briefly resigned before street rallies reversed him.',
            '**Khartoum Three Nos (Sept):** Arab League (Syria boycotted) resolved **no peace, no recognition, no negotiation** — backed by Gulf subsidies.',
          ],
        },
      ],
      chron: [
        ['5 Jun, 07:45', 'Operation Focus air strike'],
        ['6 Jun 1967', 'Gaza Strip captured'],
        ['7 Jun 1967', 'Old City & Western Wall'],
        ['8 Jun 1967', 'Suez reached; USS Liberty'],
        ['9–10 Jun', 'Golan Heights & ceasefire'],
        ['Sept 1967', 'Khartoum “Three Nos”'],
      ],
      pov: [
        ['A triumphant war of survival creating strategic depth and reuniting Jews with the Western Wall.', 'Victory bred confidence — later contributing to complacency before October 1973.'],
        ['Called **al-Naksa (“the Setback”)**: a crushing blow shattering faith in Arab state armies.', 'Confirmed fears of expansion as Israel held land far beyond the 1949 Green Line.'],
      ],
      sig: [
        '**Operation Focus** won the war in three hours — yet **the occupation** shaped every crisis from 1967 to 1995.',
        'Discredited Arab states, pushing Palestinians to take charge of their own movement (→ p. 19).',
      ],
      figures: [['Yitzhak Rabin', 'IDF Chief of Staff (1967)'], ['Ariel Sharon', 'Sinai armoured commander'], ['Abdel Hakim Amer', 'Egyptian military chief']],
      terms: [['Air supremacy', 'Total control of the skies'], ['al-Naksa', '“Setback” — 1967 defeat'], ['Buffer zone', 'Land protecting borders'], ['Occupied areas', '5 regions held post-1967'], ['Operation Focus', '5 Jun 67 pre-emptive strike'], ['Khartoum 3 Nos', 'No peace, recognition, talks']],
      stats: [['300+', 'Arab jets lost, Day 1'], ['×3½', 'Israeli-held land area'], ['~20k', 'Arab dead (~800 Israeli)']],
      studio: [
        ['1 · Sketch', 'pencil', '5 Captured Areas Check', 'Draw a simple compass cross and label **Sinai, Gaza, West Bank, East Jerusalem & Golan** with the capture date.', '**Check:** 5–10 June 1967'],
        ['2 · Speak Aloud', 'speech', 'Operation Focus Impact', 'Explain aloud in 40 seconds how Israel’s **Day 1 air strike** decided ground fighting across three separate fronts.', '**Include:** 300+ jets lost'],
        ['3 · Judge', 'scale', 'Aftershock of Victory', 'Write 2 sentences explaining why **winning in six days** created both Israeli security confidence and **long-term occupation**.', '**Check:** Khartoum (Sept 67)'],
      ],
      mapRef: { page: 17, label: 'Six-Day War Territory (June 1967)' },
      imgs: [
        { src: 'images/cme_paratroopers_western_wall_1967.jpg', cropBox: [0.06, 0.06, 0.88, 0.62], cap: 'Paratroopers at the **Western Wall, 7 Jun 1967**' },
      ],
    },

    // 9. KT 2.3 (p. 14 <-> Blurt p. 39)
    {
      id: 'lesson_6',
      ktNum: 2,
      ktCode: 'KT 2.3',
      title: 'Occupied Territories & UN Resolution 242',
      dates: '1967–1969',
      hookQuestion: 'Why Couldn’t Peace Follow June 1967?',
      flow: [
        { k: 'Cause', t: 'Israel holds **5 new territories**; Suez blocked' },
        { k: 'Event', t: '**E. Jerusalem annexed**; **Khartoum “Three Nos”**' },
        { k: 'Framework', t: '**UN Resolution 242 (Nov 1967)** — vague wording' },
        { k: 'Consequence', t: '**Settlements** & **Bar-Lev Line** freeze peace' },
      ],
      sections: [
        {
          h: '1 · 1967 — Five Occupied Areas & Suez Closure',
          b: [
            '**Five occupied territories:** Israel now held **Sinai, Gaza Strip, West Bank, East Jerusalem** (annexed Jun 1967; **UN called invalid**), and the **Golan Heights**.',
            '**Suez Canal stayed closed (1967–75):** Sunken ships trapped freighters and cut vital Egyptian toll revenue while 1948 refugees faced a second displacement.',
            '**No peace, no talks:** Khartoum’s **“Three Nos” (Sept 1967)** shut diplomatic doors publicly, even as Jordan and Egypt later signalled interest in Resolution 242.',
          ],
        },
        {
          h: '2 · NOV 1967 — UN Resolution 242 Disputes',
          b: [
            '**“Land for Peace” plan:** Drafted by **British UN diplomats** — called for Israeli withdrawal from occupied land plus every state’s right to **secure, recognised borders**.',
            '**Missing word “the”:** English said *“from territories”*; French read *“des territoires”* (**“the”** territories) — letting Israel keep selective buffers while Arabs demanded full withdrawal.',
            '**PLO rejected 242:** It never named Palestinians as a people — referring only to a **“refugee problem”**. The **Jarring Mission (1967–71)** failed completely.',
          ],
        },
        {
          h: '3 · 1968 ONWARDS — Consolidation & Settlements',
          b: [
            '**Jordan Valley buffers:** The **Allon Plan** proposed keeping key strategic strips; **Kfar Etzion (Sept 1967)** became the first West Bank settlement.',
            '**West Bank settlements:** Religious-nationalist group **Gush Emunim (from 1974)** pushed civilian building in “Judea & Samaria”, altering facts on the ground.',
            '**Bar-Lev Line along Suez:** Israel fortified the canal’s east bank with a **20-metre sand rampart** and concrete bunkers while the **USA sold Phantom jets (1968)**.',
          ],
        },
      ],
      chron: [
        ['Jun 1967', 'East Jerusalem annexed'],
        ['Jul 1967', 'Allon Plan drafted'],
        ['Sept 1967', 'Kfar Etzion settlement'],
        ['22 Nov 1967', 'UN Resolution 242'],
        ['Dec 1968', 'US sells Phantom jets'],
        ['1968–69', 'Bar-Lev Line built'],
      ],
      pov: [
        ['Resolution 242 allowed border adjustments for safety; settlements protected Jerusalem and the Jordan Valley.', 'Holding Sinai/Golan offered bargaining chips once Arab leaders accepted direct peace.'],
        ['East Jerusalem’s annexation and settlements broke international law (Fourth Geneva Convention).', 'Reducing Palestinians to “refugees” ignored national rights and hardened support for armed struggle.'],
      ],
      sig: [
        '**Resolution 242** became the foundation of **Camp David (1978)** and **Oslo (1993)** — yet its ambiguity blocked rapid deals.',
        '**Settlements** steadily shrank the land left for any future Palestinian state (→ pp. 26–27).',
      ],
      figures: [['Levi Eshkol', 'Israeli PM; East Jerusalem'], ['Yigal Allon', 'Security settlement plan'], ['Gamal Abdel Nasser', 'Khartoum “Three Nos”']],
      terms: [['Land for peace', 'Core Resolution 242 principle'], ['Settlement', 'Civilian town in occupied land'], ['Bar-Lev Line', 'Suez concrete/sand forts'], ['Khartoum “3 Nos”', 'No peace/recog./talks (67)'], ['Allon Plan', 'Jordan Valley buffer map'], ['Gush Emunim', 'Religious settler movement']],
      stats: [['242', 'Nov 1967 UN Resolution'], ['20 m', 'Bar-Lev sand rampart'], ['1968', 'US Phantom jet sales']],
      studio: [
        ['1 · Sketch', 'pencil', 'Missing “The” Split Box', 'Draw 2 boxes side by side: **English (“from territories”)** vs **French (“des territoires”)** — note how each side read it.', '**Check:** 22 Nov 1967'],
        ['2 · Speak Aloud', 'speech', 'Why Jarring Failed', 'Cover the page and give **3 reasons** aloud why Resolution 242 could not bring a peace deal between 1967 and 1971.', '**Include:** PLO rejected 242'],
        ['3 · Judge', 'scale', 'Facts on the Ground', 'Write 2 sentences explaining how **early settlements** and the **Bar-Lev Line** changed diplomatic choices after 1967.', '**Check:** Kfar Etzion (Sep 67)'],
      ],
      imgs: [
        { src: 'images/cme_plate_kfar_etzion_settlement_1967.jpg', cap: '**Kfar Etzion** settlement, **Sept 1967**' },
      ],
    },

    // 10. KT 2.4 (p. 15 <-> Blurt p. 40)
    {
      id: 'lesson_7',
      ktNum: 2,
      ktCode: 'KT 2.4',
      title: 'The PLO, Black September & Munich',
      dates: '1968–1972',
      hookQuestion: 'How Did Palestinian Resistance Shift?',
      flow: [
        { k: 'Cause', t: '1967 defeat ends faith in Arab state armies' },
        { k: 'Event', t: '**Karameh (1968)** → **Arafat leads PLO (1969)**' },
        { k: 'Escalation', t: '**Hijacks & Black September (1970)** → **Munich (1972)**' },
        { k: 'Consequence', t: 'PLO moves to **Lebanon**; global awareness & backlash' },
      ],
      sections: [
        {
          h: '1 · 1968–1969 — Karameh Made Arafat PLO Head',
          b: [
            '**Battle of Karameh (21 Mar 1968):** Fatah (backed by **Jordanian artillery**) inflicted **28 Israeli deaths** in a camp raid — becoming a symbol of defiance.',
            '**TV boost & recruits:** Images of damaged Israeli tanks drove thousands of young Palestinians to join **Fatah**.',
            '**Arafat led PLO (Feb 1969):** Elected chairman; the **Palestinian National Charter** backed armed struggle, uniting Fatah with **George Habash’s PFLP**.',
          ],
        },
        {
          h: '2 · SEPT 1970 — Hijacks & Black September',
          b: [
            '**Dawson’s Field hijacks:** **PFLP** (Habash & **Leila Khaled**) carried out **aircraft hijacks** of **4 jets** (+1 attempt), blowing up **3 empty planes** on TV in Jordan.',
            '**Jordan crushed PLO:** Militias acted as a **“state within a state”**; **King Hussein** ordered his army in (repelling Syrian tanks) — c. **3,000** Palestinians died (**Black September**).',
            '**Moved to Lebanon (1971):** Following the **expulsion of the PLO from Jordan**, fighters rebuilt HQ in Beirut and southern **“Fatahland”**, sparking future cross-border raids.',
          ],
        },
        {
          h: '3 · SEPT 1972 — Munich Massacre & Reprisals',
          b: [
            '**11 Israelis murdered (5–6 Sep 1972):** **Black September** militants seized Israel’s Olympic team demanding 234 prisoners; two died at the Village and the nine remaining hostages were killed during a bungled West German rescue (**11 athletes & coaches** dead).',
            '**900 million watched on TV:** The world suddenly noticed the Palestinian issue — yet Western states strongly condemned terrorism and tightened airport security.',
            '**Wrath of God reprisals:** PM **Golda Meir** authorised Mossad teams to hunt planners across Europe, plus air strikes on camps in Lebanon and Syria.',
          ],
        },
      ],
      chron: [
        ['21 Mar 1968', 'Battle of Karameh'],
        ['Feb 1969', 'Arafat heads the PLO'],
        ['6–12 Sep 1970', 'Dawson’s Field hijacks'],
        ['Sept 1970', 'Black September (Jordan)'],
        ['Jul 1971', 'PLO pushed to Lebanon'],
        ['5–6 Sep 1972', 'Munich Olympics attack'],
      ],
      pov: [
        ['Hijackings and Munich proved PLO factions were terrorists threatening innocent civilians worldwide.', 'Tough reprisals were needed to protect citizens abroad and deter future attacks.'],
        ['After decades ignored in camps, Karameh restored pride and made Palestinians independent actors.', 'Militant factions argued dramatic headlines forced the world to confront their statelessness.'],
      ],
      sig: [
        '**Black September** moved the armed PLO from Jordan into fragile **Lebanon**, setting up the **1982 war** (→ p. 24).',
        '**Munich** gave global publicity at a steep cost — Western nations labelled the PLO terrorists until **1988**.',
      ],
      figures: [['Yasser Arafat', 'Fatah & PLO Chair (1969)'], ['George Habash', 'PFLP Marxist leader'], ['King Hussein', 'Expelled PLO (1970–71)']],
      terms: [['PFLP', 'Radical Marxist faction'], ['Hijacking', 'Seizing aircraft for leverage'], ['Black September', '1970 war; later terror cell'], ['Fatahland', 'PLO bases, south Lebanon'], ['Karameh', 'Mar 1968 Fatah clash'], ['Wrath of God', 'Israeli post-Munich reprisals']],
      stats: [['~3,000', 'killed, Black September'], ['11', 'Israelis killed at Munich'], ['900M', 'global TV audience (1972)']],
      studio: [
        ['1 · Sketch', 'pencil', 'PLO Route: 1968–72', 'Draw a 3-stop arrow line: **Karameh (Jordan, 68) → Black September (70) → Beirut & Munich (71–72)** with one result each.', '**Check:** State within state'],
        ['2 · Speak Aloud', 'speech', 'Publicity vs Backlash', 'Cover the page and explain aloud how **hijacks and Munich** brought global attention while damaging Western backing.', '**Include:** 900M TV viewers'],
        ['3 · Judge', 'scale', 'Consequence of Sept 1970', 'Write 2 sentences explaining why the **expulsion of the PLO from Jordan** changed Lebanon’s stability across the 1970s.', '**Check:** Fatahland bases'],
      ],
      imgs: [
        { src: 'images/cme_karameh_battle_1968.jpg', cap: 'Aftermath of **Karameh, Mar 1968**' },
      ],
    },

    // 11. KT 2.5a (p. 16 <-> Blurt p. 41)
    {
      id: 'lesson_8a',
      ktNum: 2,
      ktCode: 'KT 2.5a',
      title: 'War of Attrition & Sadat’s Shift',
      dates: '1969–1972',
      hookQuestion: 'How Did Sadat Prepare for 1973?',
      flow: [
        { k: 'Cause', t: 'Stalemate on Suez; **Nasser** tries attrition' },
        { k: 'Event', t: '**USSR SAMs** & **US Rogers Plan truce (Aug 70)**' },
        { k: 'Shift', t: '**Sadat** offers peace (1971) — **Meir rejects**' },
        { k: 'Consequence', t: '**15,000 Soviets expelled (Jul 72)** → war plan freed' },
      ],
      sections: [
        {
          h: '1 · 1969–AUG 1970 — War of Attrition & Soviet SAMs',
          b: [
            '**Daily canal shelling:** From **Mar 1969**, Egypt bombarded Israel’s **Bar-Lev Line**; Israeli **Phantom jets** hit targets deep inside Egypt near Cairo.',
            '**USSR SAMs & pilots:** **Brezhnev** deployed Soviet air-defence missiles and pilots to Egypt, raising fears of superpower clash (funded partly by Arab subsidies).',
            '**US Aug 1970 truce:** The **Rogers Plan** halted firing for 90 days — yet Egypt quickly moved SAM batteries closer to the canal edge.',
          ],
        },
        {
          h: '2 · SEPT 1970–1971 — Meir Rejected Sadat’s Peace Bid',
          b: [
            '**Nasser died (28 Sep 1970):** **Anwar Sadat** took power over an economy drained by endless war spending and lost Suez Canal tolls.',
            '**Offered Suez reopen (1971):** Sadat proposed a partial Israeli pullback so Egypt could reopen the canal towards full peace.',
            '**Israel refused pullback:** Buoyed by **post-1967 overconfidence**, **Golda Meir** demanded direct talks with no pre-set withdrawal — closing diplomacy.',
          ],
        },
        {
          h: '3 · 1972–73 — Arab Ties & Soviets Expelled',
          b: [
            '**15,000 Soviets expelled (Jul 1972):** Frustrated by Moscow’s détente caution delaying offensive arms, **Sadat** ordered Soviet advisers out and signalled openness to the USA.',
            '**Arab state coalition:** Egypt relied on **Gulf Khartoum subsidies**, then secretly coordinated war with Syria’s **Hafez al-Assad** and oil backing from Saudi **King Faisal**.',
            '**Limited war goal:** Cairo stocked **anti-tank rockets** and **mobile SAMs** to break deadlock and force US-led diplomacy — not to conquer all of Israel.',
          ],
        },
      ],
      chron: [
        ['Mar 1969', 'War of Attrition begins'],
        ['Aug 1970', 'US Rogers Plan ceasefire'],
        ['28 Sep 1970', 'Nasser dies; Sadat leads'],
        ['Feb 1971', 'Sadat interim peace bid'],
        ['Jul 1972', '15,000 Soviets expelled'],
        ['1972–73', 'Egypt–Syria secret plan'],
      ],
      pov: [
        ['Holding the Bar-Lev Line and striking deep deterred Egypt; Moscow’s SAMs seemed aggressive.', 'Meir feared any unilateral pullback without a peace treaty invited weaker borders.'],
        ['With US/Israeli complacency blocking talks, Egypt felt a limited shock was the only exit.', 'Expelling Soviet advisers freed Sadat to act independently and signal openness to Washington.'],
      ],
      sig: [
        'Showed **Egypt moved away from Moscow** even before 1973 — laying groundwork for US-led peace.',
        'Mobile SAMs and anti-tank weapons directly broke Israel’s **1967-era assumptions** in **October 1973** (→ p. 21).',
      ],
      figures: [['Anwar Sadat', 'Egypt President from Sept 1970'], ['Golda Meir', 'Rejected 1971 pullback bid'], ['Leonid Brezhnev', 'Sent SAMs; urged caution']],
      terms: [['Attrition', 'Wearing down an enemy'], ['SAM', 'Surface-to-air missile'], ['Détente', 'US–USSR tension easing'], ['Rogers Plan', '1970 US 90-day truce'], ['Bar-Lev Line', 'Suez sand/bunker forts'], ['Khartoum aid', 'Gulf funds backing Egypt']],
      stats: [['17 mths', 'War of Attrition (69–70)'], ['15,000', 'Soviets expelled (1972)'], ['1971', 'Rejected peace feeler']],
      studio: [
        ['1 · Sketch', 'pencil', 'Sadat’s 3-Step Pivot', 'Sketch 3 boxes: **1971 peace offer rejected → Jul 72 Soviets out → 1972–73 Arab pact**, adding one motive beneath each.', '**Check:** Limited war goal'],
        ['2 · Speak Aloud', 'speech', 'Why Expel Moscow?', 'Cover the page and explain aloud why **Sadat sent 15,000 Soviet advisers home** before launching war in 1973.', '**Include:** Détente caution'],
        ['3 · Judge', 'scale', 'Missed 1971 Opening?', 'Write 2 balanced sentences comparing **Golda Meir’s security caution** with **Sadat’s economic pressure** in 1971.', '**Check:** Lost canal tolls'],
      ],
      imgs: [
        { src: 'units/cme_new/assets/cme_bar_lev_line_fortifications_1970.jpg', cap: 'Israeli **Bar-Lev Line** bunker, **1970**' },
      ],
    },

    // 12. KT 2.5b (p. 17 <-> Blurt p. 42)
    {
      id: 'lesson_8',
      ktNum: 2,
      ktCode: 'KT 2.5b',
      title: 'The Yom Kippur War & Oil Crisis',
      dates: 'October 1973',
      hookQuestion: 'Why Was the 1973 War a Turning Point?',
      flow: [
        { k: 'Cause', t: 'Deadlock since 1967; **Egypt & Syria** strike first' },
        { k: 'Event', t: '**6 Oct 1973**: **80k** cross Suez; **1,400 tanks** on Golan' },
        { k: 'Escalation', t: '**US/USSR airlifts** + **DEFCON 3** + **OAPEC oil ×4**' },
        { k: 'Consequence', t: '**UN Resolution 338**; Arab pride up → **peace possible**' },
      ],
      sections: [
        {
          h: '1 · 6 OCT 1973 — Surprise Attack Shook Israel',
          b: [
            '**Yom Kippur & Ramadan:** Attacking on Judaism’s holiest day caught Israel off guard (**“the concept”** assumed Egypt wouldn’t fight without air superiority).',
            '**Bar-Lev Line breached:** After a **2,000-gun barrage**, **80,000 Egyptians** crossed the canal, blasting 20-metre sand walls open with **high-pressure water cannons**.',
            '**1,400 Syrian tanks:** Struck the **Golan Heights**, pushing within kilometres of the Sea of Galilee before Israeli reserves held the ridge.',
          ],
        },
        {
          h: '2 · OCT 1973 — Superpower Airlifts & Alert',
          b: [
            '**US airlift (22,000 tonnes):** *Operation Nickel Grass* rushed tanks, shells, and jets to replace heavy Israeli losses from **14 October**.',
            '**Soviet arms & Third Army:** Moscow airlifted arms to Cairo and Damascus while **Ariel Sharon** crossed the canal, **trapping Egypt’s Third Army** ~100 km from Cairo.',
            '**US nuclear alert (DEFCON 3):** When Brezhnev threatened to send Soviet troops to save the Third Army, Nixon put US forces on global alert — showing **local war risked nuclear clash**.',
          ],
        },
        {
          h: '3 · 17–22 OCT 1973 — Oil Weapon & Resolution 338',
          b: [
            '**Oil prices quadrupled:** **OAPEC** Arab oil producers embargoed states backing Israel (USA, Netherlands) — sparking **Western fuel queues** and inflation.',
            '**UN Resolution 338 (22 Oct):** Ceasefire ordering immediate peace talks under **Resolution 242**; **Kilometre 101** saw first direct Egypt–Israel military talks.',
            '**Political earthquake:** Israel lost **c. 2,600** killed; the **Agranat Commission** probed intelligence failures and **Meir resigned (1974)**.',
          ],
        },
      ],
      chron: [
        ['6 Oct 1973', 'Egypt & Syria attack'],
        ['14 Oct 1973', 'US Nickel Grass airlift'],
        ['15–16 Oct', 'Sharon crosses Suez'],
        ['17 Oct 1973', 'Arab oil embargo begins'],
        ['22 Oct 1973', 'UN Resolution 338 ceasefire'],
        ['Nov 1973', 'Kilometre 101 talks'],
      ],
      pov: [
        ['An existential shock (“the earthquake”) — military recovery saved the state yet ended complacency.', 'Showed Israel could no longer rely purely on holding territory without diplomacy.'],
        ['Known as **“the Crossing”**: Egypt broke the Bar-Lev Line and shattered Israeli invincibility.', 'Arab oil leverage forced Western nations to push actively for talks with Israel.'],
      ],
      sig: [
        'Opened the door to **real diplomacy**: Arab pride was restored and Israel knew war carried unbearable costs (→ p. 23).',
        'Superpower nuclear danger (**DEFCON 3**) and **×4 oil prices** forced the **USA** to take direct charge of mediation.',
      ],
      figures: [['Anwar Sadat', 'Launched limited war'], ['Henry Kissinger', 'Coordinated US airlift & truce'], ['Golda Meir', 'Resigned after 1974 report']],
      terms: [['OAPEC', 'Arab oil export group'], ['DEFCON 3', 'High US nuclear readiness'], ['Kilometre 101', 'First direct Egypt–Israel talks'], ['Resolution 338', '1973 ceasefire invoking 242'], ['Nickel Grass', '1973 US arms airlift'], ['Agranat Report', 'Israeli 1973 war inquiry']],
      stats: [['22k t', 'US airlifted supplies'], ['×4', 'oil price surge (1973\u2060–\u206074)'], ['~2,600', 'Israeli soldiers killed']],
      studio: [
        ['1 · Sketch', 'pencil', 'Dual-Front 1973 Sketch', 'Draw a quick T-sketch showing **Suez (80k crossing)** on the left and **Golan (1,400 tanks)** at the top, plus **US airlift**.', '**Check:** Water cannons'],
        ['2 · Speak Aloud', 'speech', 'Why 1973 Unlocked Peace', 'Explain aloud in 45 seconds how **DEFCON 3**, **×4 oil prices** & **restored Arab pride** shifted both superpowers.', '**Include:** Resolution 338 (22 Oct)'],
        ['3 · Judge', 'scale', 'Biggest 1973 Impact', 'Write 2 sentences judging whether **military shock** or the **OAPEC oil weapon** mattered more for 1974–79 talks.', '**Check:** Agranat Report'],
      ],
      mapRef: { page: 22, label: 'Yom Kippur War Fronts (Oct 1973)' },
      imgs: [
        { src: 'images/cme_egyptians_crossing_suez_1973.jpg', cap: 'Egyptian crossing of **Suez, 6 Oct 1973**' },
      ],
    },

    // 13. KT 3.1 (p. 18 <-> Blurt p. 43)
    {
      id: 'lesson_9',
      ktNum: 3,
      ktCode: 'KT 3.1',
      title: 'Shuttle Diplomacy to Camp David',
      dates: '1974–1981',
      hookQuestion: 'How Did Egypt & Israel Make Peace?',
      flow: [
        { k: 'Cause', t: '1973 shock + oil crisis + US wants **Egypt**' },
        { k: 'Step 1', t: '**Kissinger shuttle diplomacy**: Sinai I & II (1974–75)' },
        { k: 'Step 2', t: '**Sadat in Jerusalem (77)** → **Camp David (Sep 78)**' },
        { k: 'Consequence', t: '**1979 Peace Treaty**; Sinai back; **Sadat killed 1981**' },
      ],
      sections: [
        {
          h: '1 · 1974–1975 — Kissinger’s Shuttle Diplomacy',
          b: [
            '**Sinai I & II deals:** US Sec. of State **Kissinger** flew back and forth between Cairo, Jerusalem, and Damascus — adding a **Golan buffer zone (May 1974)** and Sinai pullbacks.',
            '**Reopening of the Suez Canal (Jun 1975):** Restored crucial canal tolls to Egypt’s weak economy, with UN peacekeepers separating forces.',
            '**Sidelined the USSR:** **US aid replaced Soviet backing** in Egypt, cutting Moscow out of Middle East peacemaking.',
          ],
        },
        {
          h: '2 · NOV 1977–1978 — Sadat in Jerusalem & Camp David',
          b: [
            '**Sadat in Jerusalem (19 Nov 1977):** Facing **Jan 1977 Cairo bread riots**, Sadat became the first Arab leader to address the **Knesset**, recognising Israel’s right to exist.',
            '**Begin visited Egypt (Dec 1977):** Likud PM **Menachem Begin** flew to **Ismailia**, keeping momentum alive despite Arab anger.',
            '**13 days at Camp David (Sep 1978):** **Jimmy Carter** kept both leaders in talks producing **two frameworks**: (1) Egypt–Israel peace; (2) Palestinian **autonomy** (which stalled).',
          ],
        },
        {
          h: '3 · 1979–1981 — Peace Treaty & Sadat’s Murder',
          b: [
            '**Sinai returned (1982):** **Treaty of Washington (26 Mar 1979)** brought full diplomatic ties; Israel evacuated **Yamit settlement (Apr 1982)**, after passing the **1980 Jerusalem Law**.',
            '**Egypt boycotted:** Arab states expelled Egypt from the **Arab League (1979–89)** and cut aid — the PLO felt abandoned.',
            '**Sadat killed (6 Oct 1981):** Islamist soldiers assassinated Sadat at a military parade; yet the **peace treaty survived** under Mubarak.',
          ],
        },
      ],
      chron: [
        ['Jan 1974', 'Sinai I disengagement'],
        ['Sep 1975', 'Sinai II; Suez reopened'],
        ['19 Nov 1977', 'Sadat addresses Knesset'],
        ['17 Sep 1978', 'Camp David Accords'],
        ['26 Mar 1979', 'Treaty of Washington'],
        ['6 Oct 1981', 'Sadat assassinated'],
      ],
      pov: [
        ['Secured peace with Israel’s strongest Arab neighbour in exchange for Sinai — while keeping West Bank control.', 'Demonstrated Israel would make major concessions (**Yamit**) for credible full peace.'],
        ['Many Egyptians welcomed peace, US billions & Sinai — yet Arab League branded Sadat a traitor.', 'Palestinians felt sidelined because Framework 2 delivered no state or settlement freeze.'],
      ],
      sig: [
        'Proved **land for peace** could work — transforming Israel’s security by removing Egypt from future wars.',
        'Leaving the **Palestinian issue unresolved** fed anger in Lebanon and the occupied territories (→ pp. 24–26).',
      ],
      figures: [['Anwar Sadat', 'Flew to Jerusalem (1977); Nobel 78'], ['Henry Kissinger', 'Step-by-step shuttle broker'], ['Jimmy Carter', 'Hosted 13-day summit'], ['Menachem Begin', 'Likud PM; gave back Sinai']],
      terms: [['Shuttle diplomacy', 'Mediator flying between sides'], ['Knesset', 'Israeli parliament'], ['Autonomy', 'Limited local self-rule'], ['Sinai I & II', '1974–75 pullback deals'], ['Camp David', '1978 US-hosted peace talks'], ['Yamit', 'Sinai town cleared in 1982']],
      stats: [['13 days', 'Camp David talks (1978)'], ['10 years', 'Egypt out of Arab League'], ['1979', 'Treaty of Washington']],
      studio: [
        ['1 · Sketch', 'pencil', '1974–79 Peace Staircase', 'Draw 4 steps up: **Sinai I/II (74–75) → Jerusalem (77) → Camp David (78) → Treaty (79)**, noting one key concession.', '**Check:** Suez reopened (75)'],
        ['2 · Speak Aloud', 'speech', 'Why Sadat Took the Risk', 'Cover the page and list **2 reasons Sadat flew to Jerusalem** and **2 reactions** from Arab states and Palestinians.', '**Include:** Bread riots (Jan 77)'],
        ['3 · Judge', 'scale', 'Success or Incomplete?', 'Write 2 balanced sentences judging how far **1979’s Treaty** succeeded given **Framework 2** stalled on autonomy.', '**Check:** Oct 1981 murder'],
      ],
      imgs: [
        { src: 'images/cme_treaty_triple_handshake_1979.jpg', cap: 'Treaty handshake, **26 Mar 1979**' },
      ],
    },

    // 14. KT 3.2 (p. 19 <-> Blurt p. 44)
    {
      id: 'lesson_10',
      ktNum: 3,
      ktCode: 'KT 3.2',
      title: 'The PLO in Lebanon & The 1982 Invasion',
      dates: '1974–1985',
      hookQuestion: 'How Did the 1982 Lebanon War Unfold?',
      flow: [
        { k: 'Cause', t: 'PLO bases in **Lebanon** raid northern Israel' },
        { k: 'Event', t: '**Operation Peace for Galilee (Jun 82)** → Beirut siege' },
        { k: 'Crisis', t: '**Sabra & Shatila** massacre → **Kahan Report**' },
        { k: 'Consequence', t: 'PLO to **Tunis**; **Hezbollah** rises in south' },
      ],
      sections: [
        {
          h: '1 · 1974–1978 — UN Speech & Fatahland Raids',
          b: [
            '**1974 UN observer seat:** Arafat’s **“olive branch and freedom fighter’s gun”** speech won UN backing, yet **Israel refused talks while the PLO Charter rejected its existence**.',
            '**Lebanon Civil War (1975):** Divided Christians, Muslims, and Druze; after the **1969 Cairo Agreement**, PLO militias ran southern **“Fatahland”**, shelling towns in northern Galilee.',
            '**1978 Israeli reprisals:** After the **Coastal Road Massacre (11 Mar 1978)**, *Operation Litani* entered south Lebanon; **UNIFIL** peacekeepers deployed.',
          ],
        },
        {
          h: '2 · JUNE–SEPT 1982 — Beirut Siege, Sabra & Shatila',
          b: [
            '**PLO sent to Tunis:** After the **Jun 1982 London shooting of Israeli Ambassador Shlomo Argov**, **Ariel Sharon** pushed *Operation Peace for Galilee* past 40 km to Beirut; ~14,000 PLO fighters evacuated.',
            '**800–3,500 massacred:** On **16–18 Sept 1982**, Lebanese Christian **Phalange** militias entered **Sabra & Shatila** camps (lit by IDF flares), killing Palestinian civilians.',
            '**Sharon forced to quit:** **400,000** Israelis protested in Tel Aviv; Israel’s **Kahan Commission (Feb 1983)** found Sharon **indirectly responsible**.',
          ],
        },
        {
          h: '3 · 1983–1985 — Buffer Zone & Rise of Hezbollah',
          b: [
            '**1985 partial pullback:** An Israel–Lebanon deal collapsed (1984); Israel withdrew from central Lebanon but held a **southern security buffer zone** throughout the rest of the 1980s and into the 1990s.',
            '**PLO stranded in Tunis:** Northern rocket attacks from the PLO ended — yet the exiled leadership sat 2,000 km away from Gaza and the West Bank.',
            '**Iran-backed Hezbollah:** Shia militant group emerged in Lebanon to fight Israeli occupation, swapping one foe for a **tougher, better-armed adversary**.',
          ],
        },
      ],
      chron: [
        ['Nov 1974', 'Arafat speaks at the UN'],
        ['Mar 1978', 'Operation Litani & UNIFIL'],
        ['6 Jun 1982', 'Israel invades Lebanon'],
        ['Aug 1982', 'PLO evacuated to Tunis'],
        ['Sep 1982', 'Sabra & Shatila massacre'],
        ['Feb 1983', 'Kahan Report; Sharon quits'],
      ],
      pov: [
        ['Supporters argued invasion ended years of PLO shelling and cross-border attacks on Galilee.', 'Many Israelis bitterly opposed advancing to Beirut — sparking the 400,000-strong peace protest.'],
        ['Lebanon invasion caused massive civilian suffering and destroyed PLO political infrastructure.', 'Sabra & Shatila drew fierce worldwide condemnation of Israeli oversight around the camps.'],
      ],
      sig: [
        'Weakened the PLO militarily, nudging Arafat towards **diplomacy** once exiled in distant **Tunis**.',
        'Shattered Israeli unity over “wars of choice” and triggered the rise of **Hezbollah**.',
      ],
      figures: [['Ariel Sharon', 'Led 1982 invasion; quit 83'], ['Philip Habib', 'US envoy; Beirut evacuation'], ['Yasser Arafat', 'UN speech 74; Tunis 82']],
      terms: [['UNIFIL', 'UN south Lebanon force'], ['Phalange', 'Christian Lebanese militia'], ['Hezbollah', 'Shia armed group (1982+)'], ['Kahan Report', '1983 Sabra/Shatila inquiry'], ['Peace for Galilee', 'Jun 1982 Lebanon invasion'], ['Cairo Accord', '1969 pact allowing PLO bases']],
      stats: [['~14k', 'PLO left Beirut; HQ to Tunis'], ['400k', 'Israeli protesters (1982)'], ['800–3.5k', 'Sabra & Shatila toll']],
      studio: [
        ['1 · Sketch', 'pencil', '1974–85 Cause Chain', 'Sketch **UN speech (74) → Fatahland → 1982 invasion → Tunis & Hezbollah** — circle the point Israel’s protest peaked.', '**Check:** 400,000 Tel Aviv'],
        ['2 · Speak Aloud', 'speech', 'Did 1982 Meet Its Goals?', 'Cover the page and explain aloud one **short-term Israeli gain** and two **unintended outcomes** of entering Beirut.', '**Include:** Kahan Report (83)'],
        ['3 · Judge', 'scale', 'Shift Inside the PLO', 'Write 2 sentences explaining how **exile in distant Tunis** changed the PLO’s options heading towards 1987–88.', '**Check:** ~14,000 evacuated'],
      ],
      mapRef: { page: 25, label: 'Lebanon Invasion (June 1982)' },
      imgs: [
        { src: 'images/upgraded/gcse-cw-cme/cme_l10_us_marines_beirut_1983.jpg', cap: 'Peacekeepers in **Beirut, 1982–83**' },
      ],
    },

    // 15. KT 3.3 (p. 20 <-> Blurt p. 45)
    {
      id: 'lesson_11',
      ktNum: 3,
      ktCode: 'KT 3.3',
      title: 'First Intifada & 1988 UN Speech',
      dates: '1987–1993',
      hookQuestion: 'What Changed in the First Intifada?',
      flow: [
        { k: 'Cause', t: '**20 years occupation** + Gaza lorry crash (Dec 87)' },
        { k: 'Event', t: '**Stones, strikes, boycotts** & **Hamas** founded' },
        { k: 'Escalation', t: '**“Iron Fist”** + **global TV backlash**' },
        { k: 'Consequence', t: '**Dec 1988 UN speech** → **US talks with PLO**' },
      ],
      sections: [
        {
          h: '1 · DEC 1987 — Boycotts, Stones & Hamas',
          b: [
            '**20 years army rule:** Settlements, curfews, poor jobs, and a young population exploded after a **Gaza lorry crash (Dec 1987)** killed four Palestinian workers.',
            '**Boycotts & strikes:** Underground **UNLU leaflets** organised **tax refusals, shop strikes, ID boycotts**, and stone-throwing protests — driven locally, not from Tunis.',
            '**Hamas founded (Dec 1987):** Led by **Sheikh Ahmed Yassin**, this Islamist rival rejected Israel’s existence and challenged the secular PLO.',
          ],
        },
        {
          h: '2 · 1987–1993 — Iron Fist & Global TV Sympathy',
          b: [
            '**Heavy casualties:** Defence Minister **Rabin’s “Iron Fist”** used beatings, curfews, **school closures**, and detentions — by 1993 **~1,200 Palestinians** and **~160 Israelis** were killed.',
            '**Internal strain:** Suspected collaborators were killed by local factions; tourism, tax revenues, and labour suffered badly on both sides.',
            '**Global TV backlash:** Nightly footage of armed troops confronting stone-throwing teenagers **shifted Western sympathy** towards Palestinian self-determination.',
          ],
        },
        {
          h: '3 · DEC 1988 — UN Renunciation',
          b: [
            '**Accepted UN Resolution 242:** After **King Hussein dropped Jordan’s West Bank claim (Jul 1988)**, Arafat addressed the **UN in Geneva (Dec 1988)**, renouncing terrorism and recognising Israel.',
            '**Two-state goal backed:** Following the **Nov 1988** declaration of Palestine, **80+ states** recognised Palestinian statehood by 1989.',
            '**USA began PLO talks:** Washington ended its 13-year ban on talking to the PLO — opening the real diplomatic path towards Madrid and Oslo (→ p. 27).',
          ],
        },
      ],
      chron: [
        ['8–9 Dec 1987', 'Gaza crash sparks uprising'],
        ['Dec 1987', 'Hamas founded (Yassin)'],
        ['Jul 1988', 'Jordan drops West Bank'],
        ['Nov 1988', 'PLO backs two-state goal'],
        ['Dec 1988', 'Geneva UN renunciation'],
        ['1988–93', 'US–PLO dialogue starts'],
      ],
      pov: [
        ['Israeli leaders saw protests as violent riots needing tough order to protect settlers and troops.', 'Many Israeli voters concluded permanent military rule over 1.5M people was unsustainable.'],
        ['Palestinians saw a grassroots “shaking off” ending passivity after 20 years of occupation.', 'Hamas opposed the PLO’s 1988 recognition of Israel, splitting Palestinian politics.'],
      ],
      sig: [
        'Proved **military control alone** could not buy lasting quiet — shifting **US & Israeli opinion**.',
        '**Arafat’s Dec 1988 speech** directly unlocked US engagement and the **1990s peace process** (→ p. 27).',
      ],
      figures: [['Sheikh Ahmed Yassin', 'Founded Hamas (Dec 1987)'], ['Yitzhak Rabin', 'Directed “Iron Fist”'], ['King Hussein', 'Dropped West Bank claim']],
      terms: [['Intifada', '“Shaking off” — uprising'], ['UNLU', 'Local protest leadership'], ['Hamas', 'Islamist PLO rival (1987)'], ['Iron Fist', 'Tough IDF riot policing'], ['Geneva 1988', 'Arafat backs Resolution 242'], ['Two-state goal', 'Israel & Palestine side-by-side']],
      stats: [['~1,200', 'Palestinians killed'], ['~160', 'Israelis killed'], ['80+', 'states backed Palestine (1989)']],
      studio: [
        ['1 · Sketch', 'pencil', 'Two-Track 1987–88 Split', 'Draw 2 branches from **Dec 1987**: top = **local protests & Hamas**, bottom = **Jordan exit → Geneva UN (Dec 88)**.', '**Check:** US–PLO talks open'],
        ['2 · Speak Aloud', 'speech', 'Why TV Mattered', 'Cover the page and explain aloud how **nightly Intifada footage** changed attitudes inside Israel and the USA.', '**Include:** Strikes & boycotts'],
        ['3 · Judge', 'scale', 'Most Important 1988 Shift', 'Write 2 sentences judging why **Arafat’s Geneva speech** mattered for moving from stalemate towards Madrid and Oslo.', '**Check:** Resolution 242 accepted'],
      ],
      imgs: [
        { src: 'units/cme_new/assets/cme_intifada_gaza_dec1987_sharir.jpg', cap: 'First Intifada in **Gaza, Dec 1987**' },
      ],
    },

    // 16. KT 3.4 (p. 21 <-> Blurt p. 46)
    {
      id: 'lesson_12',
      ktNum: 3,
      ktCode: 'KT 3.4',
      title: 'Superpower Shifts, Oslo I & Oslo II',
      dates: '1989–1995',
      hookQuestion: 'Why Did the Oslo Accords Matter?',
      flow: [
        { k: 'Cause', t: '**End of Cold War**, **Gulf War (91)**, **Rabin (92)**' },
        { k: 'Process', t: '**Madrid (1991)** → **14 secret Oslo rounds**' },
        { k: 'Event', t: '**Oslo I (1993)**, **Jordan (94)**, **Oslo II (1995)**' },
        { k: 'Consequence', t: '**Extremist violence** & **Rabin shot (Nov 1995)**' },
      ],
      sections: [
        {
          h: '1 · 1991–1993 — Gulf War, Madrid & Secret Oslo',
          b: [
            '**Gulf War (1991) & Cold War’s end:** After Iraq invaded Kuwait (Aug 1990), the **US-led Operation Desert Storm** (with Arab states) expelled Saddam; Israeli restraint under Scuds helped convene Madrid, while the PLO lost Gulf funding.',
            '**Madrid Summit (Oct 1991):** US President **George H. W. Bush** co-sponsored first public Arab–Israeli talks, yet progress stalled under PM Shamir.',
            '**14 secret Oslo rounds (1993):** After **Rabin replaced Shamir (Jun 1992)**, Norwegian academics hosted secret talks producing **mutual recognition** letters.',
          ],
        },
        {
          h: '2 · 1993–1995 — Oslo I, Jordan Deal & Oslo II',
          b: [
            '**Oslo I (13 Sep 1993):** Declaration of Principles set up the **Palestinian National Authority (PNA)** in **Gaza & Jericho (May 1994)**; Rabin, Peres & Arafat won the **1994 Nobel Prize**.',
            '**Israel–Jordan treaty (26 Oct 1994):** **Wadi Araba** settled borders, water-sharing & Jerusalem holy sites — the **second Arab–Israel peace treaty**.',
            '**Oslo II (Sep 1995):** Split West Bank into **Area A** (PA), **B** (shared) & **C** (**~60%**, Israel); **Jerusalem, borders, refugees & settlements** postponed.',
          ],
        },
        {
          h: '3 · 1994–NOV 1995 — Extremist Violence & Rabin Shot',
          b: [
            '**Hebron Massacre (25 Feb 1994):** Israeli settler **Baruch Goldstein** killed **29 Palestinian worshippers**, poisoning trust.',
            '**Hamas bus bombings:** **Hamas & Islamic Jihad** launched suicide bombings in Israel (1994–95), eroding Israeli public support for Oslo.',
            '**Rabin killed (4 Nov 1995):** Israeli extremist **Yigal Amir** assassinated PM Rabin at a Tel Aviv peace rally — fatally slowing Oslo’s timetable.',
          ],
        },
      ],
      chron: [
        ['Oct 1991', 'Madrid Peace Conference'],
        ['Jun 1992', 'Rabin (Labour) elected'],
        ['13 Sep 1993', 'Oslo I White House signing'],
        ['Feb 1994', 'Hebron Mosque massacre'],
        ['Oct 1994', 'Israel–Jordan treaty'],
        ['Sep/Nov 1995', 'Oslo II; Rabin shot'],
      ],
      pov: [
        ['Labour saw land-for-peace as Israel’s best hope for security; Likud & settlers saw dangerous risk.', 'Hamas bombings convinced many Israelis Oslo had not delivered real safety.'],
        ['PLO celebrated first Palestinian self-rule and international recognition on home soil.', 'Critics like **Edward Said** & Hamas argued Oslo left Area C, settlements, and Jerusalem unsettled.'],
      ],
      sig: [
        'Achieved **historic mutual recognition** and the **first Palestinian Authority**, yet postponed the hardest disputes.',
        'Extremists on **both sides** destroyed trust, culminating in **Rabin’s murder** just weeks after Oslo II.',
      ],
      figures: [['Yitzhak Rabin', 'Signed Oslo; shot Nov 95'], ['Shimon Peres', 'Oslo architect (Nobel 94)'], ['Bill Clinton', 'Hosted 1993 & 1995 signings']],
      terms: [['Mutual recog.', 'PLO & Israel recognise each other'], ['PNA', 'Palestinian Authority (1994)'], ['Final status', '4 deferred core issues'], ['Areas A, B & C', 'Oslo II West Bank split'], ['Wadi Araba', '1994 Israel–Jordan treaty'], ['Madrid (1991)', 'First public peace talks']],
      stats: [['14', 'secret Oslo rounds'], ['~60%', 'West Bank in Area C'], ['4 Nov 95', 'Rabin assassinated']],
      studio: [
        ['1 · Sketch', 'pencil', 'Areas A, B & C Diagram', 'Draw 3 quick boxes for **Area A (PA), B (shared) & C (~60% Israel)**, then list the **4 deferred final-status issues**.', '**Check:** Sep 1995 Oslo II'],
        ['2 · Speak Aloud', 'speech', 'Why Both Sides Met (1993)', 'Cover the page and explain aloud how the **Cold War’s end** & **1991 Gulf War** pushed Israel and the PLO to Oslo.', '**Include:** Lost Gulf funding'],
        ['3 · Judge', 'scale', 'Stop at Nov 1995 Verdict', 'Write 2 balanced sentences weighing **Oslo’s breakthroughs** against **extremist violence** (Hebron, Hamas, Rabin).', '**Check:** 4 Nov 1995 limit'],
      ],
      mapRef: { page: 28, label: 'Oslo II Areas A, B & C (Sept 1995)' },
      imgs: [
        { src: 'images/cme_oslo_handshake_1993.jpg', cap: 'Rabin–Arafat handshake, **13 Sep 1993**' },
      ],
    },
  ],

  // Paper 2P Exam Quick-Map (p. 66) — Non-write-in, 2026+ updated specification
  examQuickMap: {
    duration: '55 mins (within 1 hr 50m combined Paper 2)',
    totalMarks: '32 marks · 0 SPaG · Pure AO1 / AO2 (NO Sources)',
    questions: [
      {
        code: 'Q1(a) & Q1(b)',
        marks: '4 + 4 = 8m',
        mins: '~12 mins',
        stem: 'Explain one consequence of [Event A]. / Explain one consequence of [Event B].',
        formula: 'State one clear outcome AFTER the event → give 2 exact facts/dates → link “This meant that…”',
        avoid: 'Do NOT describe causes or retell the event itself.',
      },
      {
        code: 'Q2',
        marks: '8 marks',
        mins: '~15 mins',
        stem: 'Write a narrative account analysing the key events of… (2 bullet prompts)',
        formula: '3 linked chronological stages (3+ aspects for Level 3) + own knowledge + causal links (“This led to…”).',
        avoid: 'Never write a diary-style list of dates with no links.',
      },
      {
        code: 'Q3 (Pick 2 of 3)',
        marks: '8 + 8 = 16m',
        mins: '~22 mins',
        stem: 'Explain the importance of [X] for [Y].',
        formula: '2 sharp PEEL paragraphs per chosen event explaining WHAT DIFFERENCE X made for Y — not just what X was.',
        avoid: 'Never answer all 3 options, and never stray past 1995.',
      },
    ],
    markCaps: [
      ['1. Causes instead of consequences', 'Q1 scores only what happened AFTER the event.'],
      ['2. Unlinked Q2 storytelling', 'Without “as a result / this led to”, Q2 caps at Level 2.'],
      ['3. Only using 2 Q2 bullets', 'Always add your own 3rd aspect + specific facts.'],
      ['4. Describing X in Q3', 'Tie every sentence back to the Y target named in the stem.'],
      ['5. Post-1995 drift', 'Stop strictly at Oslo II / Rabin’s assassination (Nov 1995).'],
      ['6. Sweeping labels', 'Name exact actors (Irgun, PFLP, Hamas, Likud), not “all Arabs/Israelis”.'],
    ],
  },

  // 8-Page Paper 2P Exam Masterclass, Mock Paper & Colour-Annotated Models (pp. 72–79)
  renderExamPages: renderCmeExamPages,

  // 6 Verified Step-0 Paper 2P Mock Exam Stems (p. 73) — zero June 2024–26 repeats, zero Gate 6 overlaps!
  examPracticeBank: [
    {
      group: 'Question 1 — Consequences (4 + 4 marks · ~12 mins in your exercise book)',
      items: [
        { q: 'Q1(a) · KT 1', stem: 'Explain one consequence of the formation of the United Arab Republic (1958).', marks: '4m' },
        { q: 'Q1(b) · KT 2', stem: 'Explain one consequence of the Israeli raid on Samu (1966).', marks: '4m' },
      ],
    },
    {
      group: 'Question 2 — Analytical Narrative (8 marks · ~15 mins · 3+ linked stages)',
      items: [
        {
          q: 'Q2 · KT 3',
          stem: 'Write a narrative account analysing the key events leading to the Treaty of Washington (1979).',
          bullets: ['Sadat’s visit to Israel (1977)', 'the Camp David Agreements (1978)'],
          marks: '8m',
        },
      ],
    },
    {
      group: 'Question 3 — Importance of Events (Pick 2 of 3 · 8 + 8 = 16 marks · ~22 mins)',
      items: [
        { q: 'Q3 Opt 1 · KT 1', stem: 'Explain the importance of the creation of the Israeli Defence Forces (1948) for the survival of the state of Israel.', marks: '8m' },
        { q: 'Q3 Opt 2 · KT 2', stem: 'Explain the importance of the PFLP aircraft hijackings (1970) for international attitudes towards the Palestinian issue.', marks: '8m' },
        { q: 'Q3 Opt 3 · KT 3', stem: 'Explain the importance of the oil crisis (1973) for the involvement of the USA and the USSR in the Middle East.', marks: '8m' },
      ],
    },
  ],

  // 55-Minute Paper 2P Exam-Room Clock (p. 83 footer bar)
  examClockBars: [
    { w: '6%', bg: '#475569', txt: 'Plan' },
    { w: '22%', bg: 'var(--kt1)', txt: 'Q1(a)+(b) · 12 min' },
    { w: '27%', bg: 'var(--kt2)', txt: 'Q2 Narrative · 15 min' },
    { w: '40%', bg: 'var(--kt3)', txt: 'Q3 (Pick 2 × 8 marks) · 22 min' },
    { w: '5%', bg: 'var(--gold)', txt: '3 min' },
  ],
  examClock: [
    ['00–03 min', 'Plan', 'Read all stems; pick your 2 strongest Q3 options immediately.'],
    ['03–15 min', 'Q1(a) & Q1(b)', '2 × ~6 mins. One outcome AFTER each event + facts + “This meant…”.'],
    ['15–30 min', 'Q2 Narrative', '3+ linked chronological stages. Causal glue in every paragraph.'],
    ['30–52 min', 'Q3 (Two × 8 marks)', '~11 mins each. Explain WHAT DIFFERENCE X made for Y.'],
    ['52–55 min', 'Check', 'Confirm exact dates, actors & zero post-1995 drift.'],
  ],

  // v8 Clean 80-Question Quiz Patches (100% 1945–95 examined spec, zero pre-1945 background Qs,
  // zero duplicates, zero removed heavy names, 100% taught in Part 1!)
  quizPatches: {
    1: {
      q: 'What happened to the 4,500 Holocaust survivors aboard the SS Exodus in July 1947?',
      a: 'Britain turned them back to camps in Germany, sparking global outrage',
    },
    2: {
      q: 'Which United Nations committee investigated Palestine in 1947 and recommended partitioning the land into two states?',
      a: 'UNSCOP (UN Special Committee on Palestine)',
      keywords: ['UNSCOP (UN Special Committee on Palestine)'],
    },
    3: {
      q: 'What percentage of former Mandatory Palestine did Israel control after the 1949 Armistice Agreements?',
      a: 'Roughly 78% (behind the Green Line ceasefire border)',
    },
    4: {
      q: 'Roughly how many Palestinian Arabs fled or were expelled during the 1948–49 war (al-Nakba)?',
      a: 'Around 700,000 refugees',
    },
    5: {
      q: 'Which secret October 1956 agreement between Britain, France, and Israel planned the invasion of Egypt?',
      a: 'The Sèvres Protocol',
      keywords: ['Sèvres Protocol'],
    },
    6: {
      keywords: ['King David Hotel', 'Jerusalem'],
    },
    7: {
      keywords: ['Arab and Jewish states', 'Jerusalem', 'international control'],
    },
    9: {
      a: 'The Hebrew (United) Resistance Movement',
      keywords: ['Hebrew', 'United Resistance'],
    },
    13: {
      keywords: ['unified military command'],
    },
    14: {
      keywords: ['Harry S. Truman', 'Soviet Union'],
    },
    27: {
      a: 'UNEF (the UN Emergency Force)',
      keywords: ['UNEF', 'UN Emergency Force'],
    },
    30: {
      q: 'What immediate legal step did Israel take regarding East Jerusalem after the Six-Day War?',
    },
    33: {
      q: 'Which radical Palestinian organisation pioneered international aircraft hijackings in the late 1960s?',
    },
    37: {
      keywords: ['SAM batteries', 'wire-guided anti-tank missiles'],
    },
    38: {
      q: 'Which organisation of Arab oil-exporting nations enacted the October 1973 oil embargo?',
      a: 'OAPEC (Organisation of Arab Petroleum Exporting Countries).',
      keywords: ['OAPEC'],
    },
    40: {
      keywords: ['Superpower détente', 'mobile missiles', 'limited war'],
    },
    46: {
      keywords: ['denied Israel’s existence'],
    },
    53: {
      q: 'What key commitments did Arafat announce at the United Nations in December 1988?',
      a: 'He renounced terrorism and recognised Israel’s right to exist (accepting UN Resolution 242).',
      keywords: ['renounced terrorism', 'recognised Israel', 'Resolution 242'],
    },
    54: {
      q: 'How did the September 1995 Oslo II Accord divide the West Bank into three administrative zones?',
      a: 'Area A (Palestinian control), Area B (shared), and Area C (~60%, Israeli control).',
      keywords: ['Area A', 'Area B', 'Area C'],
    },
    71: {
      keywords: ['flew low over the Mediterranean', 'strict radio silence'],
    },
    76: {
      keywords: ['removed Egypt from any future Arab military coalition'],
    },
    80: {
      keywords: ['mutual recognition'],
    },
    61: {
      q: 'Which Arab country annexed the West Bank and East Jerusalem in April 1950?',
      a: 'Jordan (under King Abdullah I)',
    },
    62: {
      q: 'Which United Nations agency was established in 1949 to provide relief and camps for Palestinian refugees?',
      a: 'UNRWA (UN Relief and Works Agency)',
    },
    68: {
      q: 'Why did President Nasser nationalise the Suez Canal Company on 26 July 1956?',
      a: 'To use canal tolls to fund the Aswan High Dam after US/UK loans were pulled',
    },
    72: {
      q: 'Which single word omitted from the English text of UN Resolution 242 caused decades of dispute?',
      a: 'The word "the" before "territories occupied"',
    },
    73: {
      q: 'What did King Hussein’s September 1970 crackdown on PLO militias in Jordan become known as?',
      a: 'Black September (leading to the PLO’s expulsion to Lebanon)',
    },
    75: {
      q: 'How did the September 1978 Camp David summit succeed for Egypt yet leave the Palestinian conflict unresolved?',
      a: 'It secured phased Sinai return for Egypt, but offered only five-year Palestinian autonomy without sovereign statehood.',
      keywords: ['phased', 'autonomy', 'statehood'],
    },
    77: {
      q: 'Which Israeli inquiry in February 1983 found Defence Minister Ariel Sharon indirectly responsible for Sabra and Shatila?',
      a: 'The Kahan Commission',
    },
  },
};
