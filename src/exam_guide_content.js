const buildHeader = (title, icon, color) => `
  <div style="display: flex; align-items: center; margin-bottom: 25px; border-bottom: 3px solid ${color}; padding-bottom: 10px;">
    <div style="background: ${color}; color: white; width: 45px; height: 45px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 1.3rem; margin-right: 15px; box-shadow: 0 4px 10px ${color}40;">
      <i class="fa-solid ${icon}"></i>
    </div>
    <h2 style="color: ${color}; font-family: 'Outfit', sans-serif; font-size: 1.9rem; font-weight: 700; margin: 0;">${title}</h2>
  </div>
`;

const buildCard = (title, marks, time, objective, formulaTitle, formulaContent, redFlags, checklist) => {
  const cardId = 'card-' + Math.random().toString(36).substr(2, 9);
  const timeMatch = time.match(/(\d+)(?!.*\d)/);
  const defaultMinutes = timeMatch ? parseInt(timeMatch[1], 10) : 5;
  
  return `
  <div class="exam-guide-topic" style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05); padding: 30px; margin-bottom: 35px; transition: transform 0.2s ease, box-shadow 0.2s ease;" onmouseover="this.style.transform='translateY(-2px)'; this.style.boxShadow='0 12px 20px -5px rgba(0, 0, 0, 0.08)';" onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='0 4px 6px -1px rgba(0, 0, 0, 0.05)';">
    <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 25px; border-bottom: 1px solid #f1f5f9; padding-bottom: 15px;">
      <h3 style="color: #0f172a; font-family: 'Outfit', sans-serif; font-size: 1.5rem; font-weight: 700; margin: 0;">${title}</h3>
      <div style="display: flex; gap: 10px; align-items: center;">
        <span style="background: #f1f5f9; color: #475569; padding: 6px 14px; border-radius: 20px; font-weight: 700; font-size: 0.9rem; display: flex; align-items: center; gap: 6px;"><i class="fa-solid fa-star" style="color: #eab308;"></i> ${marks}</span>
        <span style="background: #f1f5f9; color: #475569; padding: 6px 14px; border-radius: 20px; font-weight: 700; font-size: 0.9rem; display: flex; align-items: center; gap: 6px;"><i class="fa-regular fa-clock" style="color: #3b82f6;"></i> ${time}</span>
        <button onclick="window.toggleExamTimer('${cardId}', ${defaultMinutes})" style="background: #e2e8f0; color: #475569; border: none; border-radius: 20px; padding: 6px 14px; font-weight: 700; font-size: 0.9rem; cursor: pointer; display: flex; align-items: center; gap: 6px; transition: all 0.2s;" onmouseover="this.style.background='#cbd5e1'" onmouseout="this.style.background='#e2e8f0'"><i class="fa-solid fa-stopwatch" style="color: #6366f1;"></i> Timer</button>
      </div>
    </div>
    
    <div id="timer-container-${cardId}" style="display: none; background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 8px; padding: 15px 20px; margin-bottom: 25px; align-items: center; justify-content: space-between;">
      <div style="display: flex; align-items: center; gap: 15px;">
        <button onclick="window.adjustExamTimer('${cardId}', -1)" style="background: white; border: 1px solid #93c5fd; border-radius: 50%; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; cursor: pointer; color: #1d4ed8; transition: background 0.2s;" onmouseover="this.style.background='#dbeafe'" onmouseout="this.style.background='white'"><i class="fa-solid fa-minus"></i></button>
        <div id="timer-display-${cardId}" style="font-family: 'Fira Code', monospace; font-size: 2rem; font-weight: bold; color: #1e3a8a; width: 110px; text-align: center;">${defaultMinutes}:00</div>
        <button onclick="window.adjustExamTimer('${cardId}', 1)" style="background: white; border: 1px solid #93c5fd; border-radius: 50%; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; cursor: pointer; color: #1d4ed8; transition: background 0.2s;" onmouseover="this.style.background='#dbeafe'" onmouseout="this.style.background='white'"><i class="fa-solid fa-plus"></i></button>
      </div>
      <div style="flex-grow: 1; margin: 0 25px; height: 8px; background: #dbeafe; border-radius: 4px; overflow: hidden; position: relative;">
        <div id="timer-progress-${cardId}" style="width: 100%; height: 100%; background: #3b82f6; transition: width 1s linear;"></div>
      </div>
      <div style="display: flex; gap: 10px;">
        <button id="timer-start-btn-${cardId}" onclick="window.startExamTimer('${cardId}')" style="background: #10b981; color: white; border: none; border-radius: 6px; padding: 8px 16px; font-weight: bold; cursor: pointer; display: flex; align-items: center; gap: 6px; transition: background 0.2s;" onmouseover="this.style.background='#059669'" onmouseout="this.style.background='#10b981'"><i class="fa-solid fa-play"></i> Start</button>
        <button onclick="window.resetExamTimer('${cardId}', ${defaultMinutes})" style="background: #64748b; color: white; border: none; border-radius: 6px; padding: 8px 16px; font-weight: bold; cursor: pointer; display: flex; align-items: center; gap: 6px; transition: background 0.2s;" onmouseover="this.style.background='#475569'" onmouseout="this.style.background='#64748b'"><i class="fa-solid fa-rotate-right"></i> Reset</button>
      </div>
    </div>
    
    <div style="background: #f8fafc; padding: 15px 20px; border-radius: 8px; border-left: 4px solid #8b5cf6; margin-bottom: 25px;">
      <span style="display: block; font-size: 0.85rem; text-transform: uppercase; color: #64748b; font-weight: 700; margin-bottom: 6px; letter-spacing: 0.5px;">Target Objective</span>
      <span style="color: #334155; font-weight: 500; font-size: 1.05rem;">${objective}</span>
    </div>
    
    <div style="background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%); color: #f8fafc; padding: 25px; border-radius: 10px; margin: 30px 0; font-family: 'Fira Code', monospace; position: relative; overflow: hidden; box-shadow: inset 0 2px 4px rgba(0,0,0,0.2);">
      <div style="position: absolute; top: -10px; right: -10px; color: rgba(255,255,255,0.03); font-size: 6rem;"><i class="fa-solid fa-code"></i></div>
      <strong style="color: #38bdf8; font-size: 1rem; text-transform: uppercase; letter-spacing: 1px; display: block; margin-bottom: 15px;"><i class="fa-solid fa-bolt" style="color: #fbbf24; margin-right: 8px;"></i> ${formulaTitle}</strong>
      <div style="font-size: 1rem; line-height: 1.8;">
        ${formulaContent}
      </div>
    </div>

    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 25px;">
      <div style="background: #fff5f5; border: 1px solid #fecaca; border-radius: 10px; padding: 20px; box-shadow: 0 2px 4px rgba(0,0,0,0.02);">
        <h4 style="color: #dc2626; font-size: 1.1rem; margin-top: 0; margin-bottom: 15px; display: flex; align-items: center; font-family: 'Outfit', sans-serif;"><i class="fa-solid fa-triangle-exclamation" style="margin-right: 10px; font-size: 1.2rem;"></i> Examiner Red Flags</h4>
        <ul style="list-style: none; padding: 0; margin: 0; font-size: 0.95rem; color: #991b1b; line-height: 1.6;">
          ${redFlags.map(rf => `<li style="margin-bottom: 12px; display: flex; align-items: flex-start;"><i class="fa-solid fa-xmark" style="color: #ef4444; margin-top: 4px; margin-right: 10px; flex-shrink: 0;"></i> <span>${rf}</span></li>`).join('')}
        </ul>
      </div>

      <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 10px; padding: 20px; box-shadow: 0 2px 4px rgba(0,0,0,0.02);">
        <h4 style="color: #16a34a; font-size: 1.1rem; margin-top: 0; margin-bottom: 15px; display: flex; align-items: center; font-family: 'Outfit', sans-serif;"><i class="fa-solid fa-check-double" style="margin-right: 10px; font-size: 1.2rem;"></i> Grade 9 Checklist</h4>
        <ul style="list-style: none; padding: 0; margin: 0; font-size: 0.95rem; color: #166534; line-height: 1.6;">
          ${checklist.map(cl => `<li style="margin-bottom: 12px; display: flex; align-items: flex-start;"><i class="fa-regular fa-square-check" style="color: #22c55e; margin-top: 4px; margin-right: 10px; flex-shrink: 0;"></i> <span>${cl}</span></li>`).join('')}
        </ul>
      </div>
    </div>
  </div>
`;
};

export const sectionAGuide = `
<div class="exam-guide-section" style="margin-bottom: 60px;">
  ${buildHeader('Section A: The Historic Environment', 'fa-map-location-dot', '#1e40af')}
  <p style="font-size: 1.15rem; color: #475569; margin-bottom: 35px; line-height: 1.6; padding: 15px 20px; background: #f8fafc; border-radius: 8px; border-left: 4px solid #cbd5e1;"><em>Aligned to Specification Issue 6 (Summer 2026+) &amp; Issue 5 Assessment Model (1 hour 20 minutes total, 52 marks, 30% of GCSE; no AO4 interpretations on Paper 1). Section A tests the Western Front (16 marks; recommended 25 mins).</em></p>

  ${buildCard(
    'Q1(a) & 1(b): Describe One Feature...',
    '4 Marks', '5 mins',
    'AO1 (Demonstrate knowledge and understanding of key features)',
    'The 2-Mark Triage Formula',
    '<div style="display: flex; align-items: center; gap: 15px; flex-wrap: wrap;"><div style="background: rgba(255,255,255,0.1); padding: 8px 14px; border-radius: 6px;">[Sentence 1: State feature clearly]</div><div style="color: #38bdf8;"><i class="fa-solid fa-arrow-right-long"></i></div><div style="background: rgba(255,255,255,0.1); padding: 8px 14px; border-radius: 6px;">[Sentence 2: Add specific detail]</div></div>',
    [
      '<strong>Illness vs. Fighting Injury Trap:</strong> Writing about environmental illnesses (trench foot or trench fever) on a fighting-injuries question scores <strong>0 marks</strong> (use shrapnel, rifle/machine-gun wounds, or poison gas instead).',
      '<strong>Pre-War Staple Trap:</strong> Citing carbolic acid, standard anaesthetics, basic amputation, or whale oil as "new WWI wound techniques" scores <strong>0 marks</strong> (use debridement, Carrel-Dakin, Thomas splint, mobile X-rays, or blood storage).',
      '<strong>Copying Sources or Compressing Sentences:</strong> Copying statements from Sources A/B scores <strong>0 marks</strong>, and squeezing feature + detail into one sentence makes it harder to award both marks — write two distinct sentences.'
    ],
    [
      '<strong>Structural Separation:</strong> Have I written exactly two distinct sentences for 1(a) and two for 1(b)?',
      '<strong>First-Sentence Punch:</strong> Does my first sentence explicitly state one valid historical feature?',
      '<strong>Precise Contextual Anchor:</strong> Does my second sentence deploy named, specific supporting detail?',
      '<strong>Zero Overlap &amp; Strict Scope:</strong> Are 1(a) and 1(b) distinct, and do they match fighting vs. trench environment / WWI innovation?'
    ]
  )}

  ${buildCard(
    'Question 2(a): Source Utility',
    '8 Marks', '14 mins',
    'AO3 (Analyse, evaluate, and use sources to make substantiated judgements)',
    'The Grade 9 Utility Structure',
    '<div style="display: flex; flex-direction: column; gap: 12px;"><div style="background: rgba(255,255,255,0.1); padding: 8px 14px; border-radius: 6px; display: flex; align-items: center;"><span style="color: #fbbf24; font-weight: bold; margin-right: 15px;">1</span> Enquiry-Focused Verdict for Source A (Content + Linked Context + How Provenance Affects Usefulness)</div><div style="background: rgba(255,255,255,0.1); padding: 8px 14px; border-radius: 6px; display: flex; align-items: center;"><span style="color: #fbbf24; font-weight: bold; margin-right: 15px;">2</span> Enquiry-Focused Verdict for Source B (Content + Linked Context + How Provenance Affects Usefulness)</div><div style="background: rgba(255,255,255,0.1); padding: 8px 14px; border-radius: 6px; display: flex; align-items: center;"><span style="color: #fbbf24; font-weight: bold; margin-right: 15px;">3</span> Evaluate Each Independently (Do NOT Compare Sources A &amp; B)</div></div>',
    [
      '<strong>Dismissing Sources for Omissions or Oral Age:</strong> Never reject a source for what it leaves out, or dismiss post-war oral histories (e.g., claiming a nurse "must have forgotten") — partial or subjective sources still hold utility for specific enquiries.',
      '<strong>Unlinked Context or Empty Assertions:</strong> Writing "this is confirmed by my own knowledge" without concrete facts caps you at Level 2, and standalone background history dumps earn no credit.',
      '<strong>The Comparison Trap:</strong> Wasting time comparing Source A and Source B — zero marks are available for comparing.'
    ],
    [
      '<strong>Enquiry Alignment:</strong> Does each paragraph judge how useful that specific source is for the exact enquiry?',
      '<strong>Level 3 Provenance Link:</strong> Have I explicitly explained <em>how</em> provenance (Nature, Origin, Purpose) affects the usefulness of the source content?',
      '<strong>Linked Contextual Facts:</strong> Have I attached concrete historical facts directly to source details (e.g. linking July 1916 to 60,000 Somme Day 1 casualties)?',
      '<strong>Double-Source Balance:</strong> Have I given equal analytical weight to both Source A and Source B?'
    ]
  )}

  ${buildCard(
    'Question 2(b): Source Follow-Up',
    '4 Marks', '6 mins',
    'AO3 (Formulate historical questions and plan a historical enquiry)',
    'The Enquiries Connection Map',
    '<div style="display: flex; flex-wrap: wrap; gap: 10px; align-items: center;"><div style="background: rgba(255,255,255,0.1); padding: 6px 12px; border-radius: 6px; font-size: 0.9rem;">1. One Specific Source Detail</div><i class="fa-solid fa-arrow-right" style="color: #38bdf8;"></i><div style="background: rgba(255,255,255,0.1); padding: 6px 12px; border-radius: 6px; font-size: 0.9rem;">2. Question Linked to Detail &amp; Enquiry</div><i class="fa-solid fa-arrow-right" style="color: #38bdf8;"></i><div style="background: rgba(255,255,255,0.1); padding: 6px 12px; border-radius: 6px; font-size: 0.9rem;">3. Matched Primary Source</div><i class="fa-solid fa-arrow-right" style="color: #38bdf8;"></i><div style="background: rgba(255,255,255,0.1); padding: 6px 12px; border-radius: 6px; font-size: 0.9rem;">4. How it Helps</div></div>',
    [
      '<strong>Rote "RAMC Medical Records" Trap:</strong> Naming generic "diaries/records" or blindly writing "RAMC medical records" where they cannot answer the question (e.g., nurses\' winter living conditions require a nurse\'s 1917 base-hospital diary, not RAMC logs) loses marks.',
      '<strong>Broken Chain / Multiple Suggestions:</strong> Giving multiple details, questions, or sources breaks the 4-box chain; Row 2 must link explicitly to <em>both</em> Row 1 and the prompt enquiry.',
      '<strong>Secondary or Impossible Sources:</strong> Suggesting textbooks, websites, documentaries, or post-war interviews about WWI scores <strong>0 marks</strong> — only contemporary primary sources are valid.'
    ],
    [
      '<strong>Box 1 (Detail):</strong> Have I selected one single, direct quote or specific visual detail from the source?',
      '<strong>Box 2 (Question):</strong> Does my question link explicitly to <em>both</em> my Row 1 detail and the overarching enquiry?',
      '<strong>Box 3 (Source Type):</strong> Have I named one specific, contemporary primary source that plausibly contains that answer (e.g. a 1917 nurse\'s base-hospital diary or specific CCS admission register)?',
      '<strong>Box 4 (How it Helps):</strong> Have I explained concretely what information that source would provide to answer Box 2?'
    ]
  )}
</div>
`;

export const sectionBGuide = `
<div class="exam-guide-section" style="margin-bottom: 60px;">
  ${buildHeader('Section B: Thematic Study (Medicine in Britain)', 'fa-book-medical', '#047857')}
  <p style="font-size: 1.15rem; color: #475569; margin-bottom: 35px; line-height: 1.6; padding: 15px 20px; background: #f8fafc; border-radius: 8px; border-left: 4px solid #cbd5e1;"><em>This section tests thematic change, continuity, and causation across c1250–present in Britain (36 marks including 4 SPaG marks on Q5/Q6 only; recommended 55 mins).</em></p>

  ${buildCard(
    'Question 3: Explain One Similarity or Difference...',
    '4 Marks', '6 mins',
    'AO1 & AO2 (Knowledge and analysis of similarity/difference across periods)',
    'The Symmetrical Splicing Method',
    '<div style="display: flex; flex-wrap: wrap; gap: 12px; align-items: center;"><div style="background: rgba(255,255,255,0.1); padding: 8px 14px; border-radius: 6px;">[Comparative Thesis]</div><i class="fa-solid fa-link" style="color: #38bdf8;"></i><div style="background: rgba(255,255,255,0.1); padding: 8px 14px; border-radius: 6px;">[Era 1: Specific Example]</div><i class="fa-solid fa-scale-balanced" style="color: #38bdf8;"></i><div style="background: rgba(255,255,255,0.1); padding: 8px 14px; border-radius: 6px;">[Era 2: Matching Specific Example]</div></div>',
    [
      '<strong>Missing Evidence from One Period:</strong> Failing to give a specific historical example from <em>both</em> time periods caps you at Level 1 (1–2 marks).',
      '<strong>Concept Slippage &amp; Chronological Blunders:</strong> Confusing prevention, treatment, and cause (e.g. writing about penicillin when asked about prevention), or misreading 18th century (1700–1799) vs. 19th century (1800–1899).',
      '<strong>Over-Writing on Q3:</strong> Spending 10+ minutes on a 4-mark question steals vital time from Q5/Q6.'
    ],
    [
      '<strong>Immediate Comparison:</strong> Does my opening sentence state a clear similarity or difference?',
      '<strong>Specific Evidence from Both Eras:</strong> Have I named concrete historical details from both periods within the exact date boundaries?',
      '<strong>Concise Single Paragraph:</strong> Have I kept it tight (5–6 mins max) without drifting outside the asked concept (cause vs. prevention vs. treatment)?'
    ]
  )}

  ${buildCard(
    'Question 4: Explain Why... (Causation)',
    '12 Marks', '18 mins',
    'AO1 (6m) & AO2 (6m) (Knowledge and analysis of causation — always spans >=100 years)',
    'The Three-Causal-Pillars Layout',
    '<div style="display: flex; flex-direction: column; gap: 8px; background: rgba(255,255,255,0.05); padding: 15px; border-radius: 8px;"><div style="color: #94a3b8; font-style: italic;"><i class="fa-solid fa-ban"></i> Causation Only — No Intro, No Evaluation, No Prioritisation or Weighing of Causes</div><div style="display: flex; gap: 10px; margin: 10px 0;"><div style="flex: 1; background: rgba(56, 189, 248, 0.2); border: 1px solid rgba(56, 189, 248, 0.4); text-align: center; padding: 10px; border-radius: 6px;">Para 1<br><small>Aspect 1 + Causal Link</small></div><div style="flex: 1; background: rgba(56, 189, 248, 0.2); border: 1px solid rgba(56, 189, 248, 0.4); text-align: center; padding: 10px; border-radius: 6px;">Para 2<br><small>Aspect 2 + Causal Link</small></div><div style="flex: 1; background: rgba(16, 185, 129, 0.2); border: 1px solid rgba(16, 185, 129, 0.4); text-align: center; padding: 10px; border-radius: 6px;">Para 3<br><small>Aspect 3 (Own Knowledge) + Causal Link</small></div></div><div style="color: #94a3b8; font-style: italic;"><i class="fa-solid fa-circle-info"></i> Stimulus bullets are optional, and the old Level 2 stimulus cap is abolished — but covering fewer than 3 aspects caps your mark at Max 8/12 (no Level 4).</div></div>',
    [
      '<strong>Fewer Than 3 Aspects Cap (Max 8/12):</strong> Addressing fewer than three distinct aspects of content bars access to Level 4 (capped at 8/12). Note: stimulus points are optional and there is no Level 2 cap.',
      '<strong>Wasting Time Evaluating or Ranking Causes:</strong> Q4 tests <em>causation only</em> — Pearson awards zero marks for weighing which cause was "most important" or writing an evaluative conclusion.',
      '<strong>Narrative or Topic Drift:</strong> Describing a discovery without explaining <em>why</em> it caused change/continuity stalls at Level 2; drifting off the exact conceptual focus (e.g. treatment vs. prevention) caps at Level 3.'
    ],
    [
      '<strong>Three Distinct Aspects:</strong> Have I analysed three distinct causal aspects across three focused paragraphs (with no separate evaluative conclusion)?',
      '<strong>Causal Topic Openers:</strong> Does every paragraph open with a clear reason answering <em>why</em> change or continuity occurred?',
      '<strong>Explicit Causal Link Back:</strong> Does EVERY paragraph finish with a sharp causal link tying the evidence directly back to the exact conceptual focus and date range?'
    ]
  )}

  ${buildCard(
    'Question 5 or 6: Evaluative Judgement Essay',
    '16+4 Marks', '30 mins',
    'AO1 (6m), AO2 (10m) & +4 SPaG (Spans either a complete period or >=200 years)',
    'The Grade 9 Criteria-Driven Arc (3 Aspects + Verdict)',
    '<div style="display: flex; justify-content: space-between; align-items: center; background: rgba(255,255,255,0.05); padding: 20px; border-radius: 8px; flex-wrap: wrap; gap: 15px;"><div style="text-align: center;"><div style="background: #3b82f6; width: 30px; height: 30px; border-radius: 50%; display: inline-flex; justify-content: center; align-items: center; margin-bottom: 8px; font-weight: bold;">1</div><br>Intro<br><small style="color:#94a3b8">(Line of Argument + Criteria)</small></div><i class="fa-solid fa-chevron-right" style="color: #475569;"></i><div style="text-align: center;"><div style="background: #3b82f6; width: 30px; height: 30px; border-radius: 50%; display: inline-flex; justify-content: center; align-items: center; margin-bottom: 8px; font-weight: bold;">2</div><br>Aspect 1 (FOR)<br><small style="color:#94a3b8">(Apply Criteria)</small></div><i class="fa-solid fa-chevron-right" style="color: #475569;"></i><div style="text-align: center;"><div style="background: #10b981; width: 30px; height: 30px; border-radius: 50%; display: inline-flex; justify-content: center; align-items: center; margin-bottom: 8px; font-weight: bold;">3</div><br>Aspect 2 (AGAINST)<br><small style="color:#94a3b8">(Apply Criteria)</small></div><i class="fa-solid fa-chevron-right" style="color: #475569;"></i><div style="text-align: center;"><div style="background: #10b981; width: 30px; height: 30px; border-radius: 50%; display: inline-flex; justify-content: center; align-items: center; margin-bottom: 8px; font-weight: bold;">4</div><br>Aspect 3 (AGAINST/SYNTHESIS)<br><small style="color:#94a3b8">(Apply Criteria)</small></div><i class="fa-solid fa-chevron-right" style="color: #475569;"></i><div style="text-align: center;"><div style="background: #8b5cf6; width: 30px; height: 30px; border-radius: 50%; display: inline-flex; justify-content: center; align-items: center; margin-bottom: 8px; font-weight: bold;">5</div><br>Conclusion<br><small style="color:#94a3b8">(Substantiated Verdict)</small></div></div>',
    [
      '<strong>Fewer Than 3 Aspects Cap (Max 11/16):</strong> Addressing fewer than three distinct aspects of content bars access to Level 4 (max 11/16). Note: stimulus bullets are optional (skip an unfamiliar bullet and use 3 strong aspects of your own); no Level 2 cap.',
      '<strong>"Somewhat True" Conclusions Without Criteria:</strong> Asserting a verdict only in the conclusion without explicit criteria stalls at Level 2/3 — criteria must be woven continuously across every paragraph.',
      '<strong>Concept Slippage &amp; British Scope:</strong> Treating "care" and "treatment" or "prevention" and "treatment" as identical, or using overseas examples not tied to Britain.'
    ],
    [
      '<strong>Three Distinct Aspects:</strong> Have I analysed three distinct aspects across the full date range (either a complete period or 200+ years)?',
      '<strong>Continuous Criteria-Based Judgement:</strong> Have I applied explicit criteria (e.g. <em>longer-lasting impact</em>, <em>scale of people affected</em>, <em>catalyst for further change</em>) inside every paragraph, not just intro/conclusion?',
      '<strong>British Scope &amp; Exact Concept:</strong> Is every example anchored to Britain and the exact strand asked (cause vs. prevention vs. treatment vs. care)?',
      '<strong>+4 SPaG (Q5/Q6 Only):</strong> Have I used capitals, accurate apostrophes, formal grammar (never "would of"), and precise specialist terminology?'
    ]
  )}
</div>
`;

export const middleEastGuide = `
<div class="exam-guide-section" style="margin-bottom: 60px;">
  ${buildHeader('Period Study: Conflict in the Middle East', 'fa-globe', '#b91c1c')}
  <p style="font-size: 1.15rem; color: #475569; margin-bottom: 35px; line-height: 1.6; padding: 15px 20px; background: #f8fafc; border-radius: 8px; border-left: 4px solid #cbd5e1;"><em>This section is a fast-paced assessment of your historical knowledge and analytical skills. You have exactly <strong>50 minutes</strong> to complete this section, which is worth <strong>32 marks</strong> in total.</em></p>

  ${buildCard(
    'Q1(a) & 1(b): Explain One Consequence',
    '4 Marks (2x2)', '5 mins',
    'AO1/AO2 (Knowledge & Analysis of Consequence)',
    'The 3-Step PEE Formula',
    '<div style="display: flex; flex-direction: column; gap: 12px;"><div style="background: rgba(255,255,255,0.1); padding: 8px 14px; border-radius: 6px; display: flex; align-items: center;"><span style="color: #fbbf24; font-weight: bold; margin-right: 15px;">P</span> Point: State one clear, valid consequence</div><div style="background: rgba(255,255,255,0.1); padding: 8px 14px; border-radius: 6px; display: flex; align-items: center;"><span style="color: #fbbf24; font-weight: bold; margin-right: 15px;">E</span> Evidence: Provide precise, specific knowledge</div><div style="background: rgba(255,255,255,0.1); padding: 8px 14px; border-radius: 6px; display: flex; align-items: center;"><span style="color: #fbbf24; font-weight: bold; margin-right: 15px;">E</span> Explanation: Use causal language (e.g., "This directly resulted in...")</div></div>',
    [
      'Describing what happened <em>after</em> the event instead of what happened <em>as a direct result</em>.',
      'Listing multiple consequences instead of focusing on one.',
      'Repeating the same consequence across 1(a) and 1(b).'
    ],
    [
      'Is this exactly one highly focused paragraph?',
      'Did I include precise names, dates, or figures as evidence?',
      'Are there explicit causal connectives linking the evidence to the consequence?'
    ]
  )}

  ${buildCard(
    'Q2: Analytical Narrative',
    '8 Marks', '15 mins',
    'AO1/AO2 (Knowledge & Sequence/Causation)',
    'Chronological Linkage Chain',
    '<div style="display: flex; flex-direction: column; gap: 12px;"><div style="background: rgba(255,255,255,0.1); padding: 8px 14px; border-radius: 6px; display: flex; align-items: center;"><span style="color: #fbbf24; font-weight: bold; margin-right: 15px;">Para 1</span> The Beginning: Earliest event</div><div style="background: rgba(255,255,255,0.1); padding: 8px 14px; border-radius: 6px; display: flex; align-items: center;"><span style="color: #fbbf24; font-weight: bold; margin-right: 15px;">Para 2</span> The Middle: Causal link to event 2</div><div style="background: rgba(255,255,255,0.1); padding: 8px 14px; border-radius: 6px; display: flex; align-items: center;"><span style="color: #fbbf24; font-weight: bold; margin-right: 15px;">Para 3</span> The End: Culminating outcome</div></div>',
    [
      'Failing to introduce an independent development (only using stimulus points).',
      'Writing a descriptive story without explaining how one event led to the next.',
      'Jumping back and forth chronologically.'
    ],
    [
      'Are there exactly three connected paragraphs?',
      'Does every paragraph open with an explicit causal connective?',
      'Have I included at least one major development from my own knowledge?'
    ]
  )}

  ${buildCard(
    'Q3: Explain the Importance',
    '16 Marks (2x8)', '25 mins',
    'AO1/AO2 (Knowledge & Analysis of Significance)',
    'The "X Linked to Y" Model',
    '<div style="display: flex; flex-direction: column; gap: 12px;"><div style="background: rgba(255,255,255,0.1); padding: 8px 14px; border-radius: 6px; display: flex; align-items: center;"><span style="color: #fbbf24; font-weight: bold; margin-right: 15px;">Para 1</span> Short-Term Importance + Mini-Judgement linking X to Y</div><div style="background: rgba(255,255,255,0.1); padding: 8px 14px; border-radius: 6px; display: flex; align-items: center;"><span style="color: #fbbf24; font-weight: bold; margin-right: 15px;">Para 2</span> Long-Term/Strategic Importance + Mini-Judgement linking X to Y</div></div>',
    [
      'Describing what the event/person did without explaining <em>why</em> it was important.',
      'Not explicitly answering "what difference did this make?" at the end of BOTH paragraphs.'
    ],
    [
      'Did I write exactly two analytical paragraphs for each of the two topics?',
      'Did I include analytical language like "This was highly important for Y because..."?',
      'Does EVERY paragraph finish with a clincher mini-judgement tying X directly back to the second half of the question ("for Y")?'
    ]
  )}

  <div class="exam-guide-topic" style="background: #f8fafc; border: 2px dashed #94a3b8; border-radius: 12px; padding: 30px; margin-bottom: 35px;">
    <h3 style="color: #334155; font-family: \'Outfit\', sans-serif; font-size: 1.5rem; font-weight: 700; margin-top: 0; margin-bottom: 20px;"><i class="fa-solid fa-lightbulb" style="color: #eab308; margin-right: 10px;"></i> Top Tips & Common Pitfalls for the Middle East</h3>
    <ul style="list-style: none; padding: 0; margin: 0; font-size: 1rem; color: #475569; line-height: 1.8;">
      <li style="margin-bottom: 15px;"><strong style="color: #0f172a;">Own the Timeline:</strong> Memorise the exact years of key conflicts to ensure you stay within the precise date range of narrative or importance questions.</li>
      <li style="margin-bottom: 15px;"><strong style="color: #0f172a;">Master the Cold War Proxy Context:</strong> Show the examiner you understand the international dimension. Explain how the US and Soviet Union provided weapons, funding, or diplomatic pressure to advance their interests.</li>
      <li style="margin-bottom: 15px;"><strong style="color: #0f172a;">Use Precise Tier-3 Terminology:</strong> Weave specific historical terms into your explanations (e.g., Mandate, Fedayeen, Intifada, Shuttle Diplomacy, Sovereignty).</li>
      <li style="margin-bottom: 15px;"><strong style="color: #b91c1c;">The "Nasser vs. Sadat" Confusion:</strong> Do not confuse these two Egyptian presidents. Nasser (1954-1970) is key to Suez and the Six-Day War. Sadat (1970-1981) is key to the Yom Kippur War and Camp David.</li>
    </ul>
  </div>
</div>
`;
export const weimarGuide = `
<div class="exam-guide-section" style="margin-bottom: 60px;">
  ${buildHeader('Paper 3: Modern Depth Study (Weimar and Nazi Germany, 1918-39)', 'fa-landmark', '#0f172a')}
  <p style="font-size: 1.15rem; color: #475569; margin-bottom: 35px; line-height: 1.6; padding: 15px 20px; background: #f8fafc; border-radius: 8px; border-left: 4px solid #cbd5e1;"><em>This section assesses your knowledge of Germany from 1918 to 1939 and your ability to evaluate sources and interpretations. You have <strong>1 hour 30 minutes</strong> to complete this section, which is worth 30% of your total GCSE.</em></p>

  ${buildCard(
    'Question 1: Give Two Things You Can Infer...',
    '4 Marks', '5-7 mins',
    'AO3 (Analyse sources to make inferences)',
    'The Inference Double-Punch',
    '<div style="display: flex; align-items: center; gap: 15px; flex-wrap: wrap;"><div style="background: rgba(255,255,255,0.1); padding: 8px 14px; border-radius: 6px;">[Make an inference]</div><div style="color: #38bdf8;"><i class="fa-solid fa-arrow-right-long"></i></div><div style="background: rgba(255,255,255,0.1); padding: 8px 14px; border-radius: 6px;">[Quote the detail that proves it]</div></div>',
    [
      '<strong>Paraphrasing the Source:</strong> Just repeating what the source says without reading between the lines gets 0 marks for inference.',
      '<strong>Missing Quotes:</strong> Failing to provide a specific physical detail from the source to back up the inference.'
    ],
    [
      '<strong>Two Distinct Inferences:</strong> Have I made two completely different inferences?',
      '<strong>Direct Quotes:</strong> Have I included a specific quote or visual detail to support each inference?'
    ]
  )}

  ${buildCard(
    'Question 2: Explain Why...',
    '12 Marks', '20 mins',
    'AO1 (Knowledge & Understanding) and AO2 (Analysis of Causation)',
    'The 3-Aspect Causation Framework',
    '<div style="display: flex; align-items: center; gap: 12px; flex-wrap: wrap;"><div style="background: rgba(255,255,255,0.1); padding: 8px 12px; border-radius: 6px;">[Point: Introduce Cause]</div><div style="color: #38bdf8;"><i class="fa-solid fa-arrow-right-long"></i></div><div style="background: rgba(255,255,255,0.1); padding: 8px 12px; border-radius: 6px;">[Evidence: Precise Detail]</div><div style="color: #38bdf8;"><i class="fa-solid fa-arrow-right-long"></i></div><div style="background: rgba(255,255,255,0.1); padding: 8px 12px; border-radius: 6px;">[Explain: How it caused change]</div><div style="color: #38bdf8;"><i class="fa-solid fa-arrow-right-long"></i></div><div style="background: rgba(16, 185, 129, 0.22); border: 1px solid rgba(16, 185, 129, 0.5); padding: 8px 12px; border-radius: 6px;">[Link / Mini-Judgement: Tie back to exact question]</div></div><div style="margin-top: 10px; font-size: 0.88rem; color: #94a3b8; font-style: italic;"><i class="fa-solid fa-circle-info"></i> No separate 4th conclusion paragraph is needed—put your clincher mini-judgement at the end of EVERY paragraph.</div>',
    [
      '<strong>The Stimulus Ceiling (Max 8 Marks):</strong> Relying only on the two provided bullet points. You must introduce at least one distinct factor of your own knowledge to address three aspects of content and unlock Level 4.',
      '<strong>Descriptive/Narrative Drift:</strong> Describing what happened rather than explaining how or why the event directly caused the outcome.',
      '<strong>No 4th Conclusion (Use Paragraph Mini-Judgements Instead):</strong> Ranking causes in a separate 4th conclusion gets zero evaluation credit—instead, finish EACH of your 3 paragraphs with a sharp mini-judgement tying your evidence directly back to the exact question asked.'
    ],
    [
      '<strong>Three Aspects of Content:</strong> Have I written three well-developed PEEL paragraphs covering three distinct causes (with no separate 4th conclusion)?',
      '<strong>End-of-Paragraph Mini-Judgement:</strong> Does EVERY paragraph finish with a clincher mini-judgement explicitly showing how and why that evidence answers the exact question?'
    ]
  )}

  ${buildCard(
    'Question 3(a): Evaluating Source Utility',
    '8 Marks', '15 mins',
    'AO3 (Analyse and evaluate source utility)',
    'The Utility Trio (Content + Provenance + Context)',
    '<div style="display: flex; align-items: center; gap: 15px; flex-wrap: wrap;"><div style="background: rgba(255,255,255,0.1); padding: 8px 14px; border-radius: 6px;">[Analyse Source Content]</div><div style="color: #38bdf8;"><i class="fa-solid fa-plus"></i></div><div style="background: rgba(255,255,255,0.1); padding: 8px 14px; border-radius: 6px;">[NOP: Nature/Origin/Purpose]</div><div style="color: #38bdf8;"><i class="fa-solid fa-plus"></i></div><div style="background: rgba(255,255,255,0.1); padding: 8px 14px; border-radius: 6px;">[Contextual Knowledge validation]</div></div>',
    [
      '<strong>Generic NOP:</strong> Stating basic comments like "it is biased because it is propaganda" or "it is a photograph so it is a snapshot." You must link specific provenance details directly to its utility.',
      '<strong>Missing Own Knowledge:</strong> Relying solely on source text analysis. Without deploying precise historical knowledge to validate or challenge the source, you are capped at Level 2 (max 5 marks).',
      '<strong>The Comparison Trap:</strong> Attempting to compare the sources or state which is more useful. There are no comparison marks—evaluate each source on its own merit.',
      '<strong>Focusing on What is Missing:</strong> Writing about what the source does not mention rather than evaluating the utility of what is actually there.'
    ],
    [
      '<strong>Both Sources Evaluated:</strong> Have I written equal-weight paragraphs for both Source B and Source C?',
      '<strong>Qualitative Contextual Knowledge:</strong> Have I used my own knowledge of Weimar/Nazi Germany to confirm, supplement, or challenge what the sources reveal?'
    ]
  )}

  ${buildCard(
    'Question 3(b): Identifying Differences',
    '4 Marks', '5-7 mins',
    'AO4 (Analyse interpretations to identify differences)',
    'The Interpretations Contrast',
    '<div style="display: flex; align-items: center; gap: 15px; flex-wrap: wrap;"><div style="background: rgba(255,255,255,0.1); padding: 8px 14px; border-radius: 6px;">[State overall view of Interpretation 1]</div><div style="color: #38bdf8;"><i class="fa-solid fa-code-compare"></i></div><div style="background: rgba(255,255,255,0.1); padding: 8px 14px; border-radius: 6px;">[State contrasting view of Interpretation 2]</div></div>',
    [
      '<strong>Surface Details Only:</strong> Spotting minor differences in vocabulary or specific facts rather than identifying the fundamental, overall difference in the historians’ arguments (caps at Level 1, max 2 marks).',
      '<strong>Unsupported Assertions:</strong> Stating the overall difference but failing to back it up with direct quotes or clear paraphrased details from both interpretations.'
    ],
    [
      '<strong>Core Disagreement Identified:</strong> Did I identify the overall difference in view (e.g., economic vs. political, or positive vs. negative impact)?',
      '<strong>Evidence from Both:</strong> Have I quoted or referenced specific details from both Interpretation 1 and Interpretation 2?'
    ]
  )}

  ${buildCard(
    'Question 3(c): Explaining Reasons for Difference',
    '4 Marks', '5-7 mins',
    'AO4 (Analyse why interpretations differ)',
    'The Source-Weighting Explanation',
    '<div style="display: flex; align-items: center; gap: 15px; flex-wrap: wrap;"><div style="background: rgba(255,255,255,0.1); padding: 8px 14px; border-radius: 6px;">[State: Historians gave weight to different sources]</div><div style="color: #38bdf8;"><i class="fa-solid fa-arrow-right-long"></i></div><div style="background: rgba(255,255,255,0.1); padding: 8px 14px; border-radius: 6px;">[Link Int 1 to Source B details]</div><div style="color: #38bdf8;"><i class="fa-solid fa-and"></i></div><div style="background: rgba(255,255,255,0.1); padding: 8px 14px; border-radius: 6px;">[Link Int 2 to Source C details]</div></div>',
    [
      '<strong>Speculating on Historian Backgrounds:</strong> Attributing the difference to the date, title, or the nationality/bias of the authors. This is a primary source skill and gets 0 marks here as secondary work provenance is not assessed.',
      '<strong>Repeating the 3(b) Answer:</strong> Explaining what the difference is instead of explaining the process of how the historians arrived at different conclusions.',
      '<strong>Vague Source Linking:</strong> Mentioning that they used different sources but failing to use explicit details from both the sources and the interpretations to substantiate the claim.'
    ],
    [
      '<strong>Dual-Linking:</strong> Have I explicitly linked details from Interpretation 1 to Source B, and details from Interpretation 2 to Source C?',
      '<strong>Clear Analytical Reason:</strong> Did I start by stating a valid reason, such as the use of different primary evidence or a different thematic focus?'
    ]
  )}

  ${buildCard(
    'Question 3(d): Evaluating an Interpretation',
    '16 Marks + 4 SPaG', '30-35 mins',
    'AO4 (Analyse and evaluate interpretations)',
    'The Balanced Evaluation Scale',
    '<div style="display: flex; align-items: center; gap: 15px; flex-wrap: wrap;"><div style="background: rgba(255,255,255,0.1); padding: 8px 14px; border-radius: 6px;">[Analyse & Support Int 2 with Context]</div><div style="color: #38bdf8;"><i class="fa-solid fa-scale-balanced"></i></div><div style="background: rgba(255,255,255,0.1); padding: 8px 14px; border-radius: 6px;">[Challenge with Int 1 & Context]</div><div style="color: #38bdf8;"><i class="fa-solid fa-arrow-right-long"></i></div><div style="background: rgba(255,255,255,0.1); padding: 8px 14px; border-radius: 6px;">[Sustained, reasoned judgement]</div></div>',
    [
      '<strong>The Straight Essay:</strong> Writing a general essay on the topic using only your own knowledge. You must evaluate the interpretations themselves; otherwise, you are capped at Level 2.',
      '<strong>Single-Interpretation Bias:</strong> Only evaluating Interpretation 2 and ignoring Interpretation 1. Failing to mention the alternative view automatically restricts the analysis strand to Level 1, capping the total mark at 9-10/16.',
      '<strong>The "Somewhat Agree" Fence-Sit:</strong> Simply listing pros and cons without a clear, reasoned criterion that leads to a robust, justified overall judgement.'
    ],
    [
      '<strong>How the View is Conveyed:</strong> Have I indicated how the historians’ views are conveyed (e.g., through their choice of tone, loaded language, emphasis, or omission of details) to unlock high Level 4?',
      '<strong>Using Sources B &amp; C as Context (Optional Boost):</strong> Have I briefly woven in any helpful factual detail from Sources B &amp; C to back up my contextual knowledge without turning Q3(d) into a provenance audit?',
      '<strong>Specialist Terminology (SPaG):</strong> Have I used precise key terms (e.g., <em>Dolchstoss</em>, <em>Gleichschaltung</em>, <em>putsch</em>, <em>Diktat</em>, <em>Article 48</em>) to secure the 4 SPaG marks?'
    ]
  )}
</div>
`;


export const elizabethGuide = `
<div class="exam-guide-section" style="margin-bottom: 60px;">
  ${buildHeader('Paper 2: Early Elizabethan England, 1558-88', 'fa-chess-queen', '#7c3aed')}
  <p style="font-size: 1.15rem; color: #475569; margin-bottom: 35px; line-height: 1.6; padding: 15px 20px; background: #f8fafc; border-radius: 8px; border-left: 4px solid #cbd5e1;"><em>This section assesses your knowledge of Elizabeth's reign. You have <strong>55 minutes</strong> to complete this section, which is worth 20% of your total GCSE.</em></p>

  ${buildCard(
    'Question 1(a) & 1(b): Describe One Feature...',
    '4 Marks (2x2)', '5 mins',
    'AO1 (Demonstrate knowledge and understanding of key features)',
    'The 2-Mark Triage Formula',
    '<div style="display: flex; align-items: center; gap: 15px; flex-wrap: wrap; margin-top: 10px;"><div style="background: rgba(255,255,255,0.1); padding: 8px 14px; border-radius: 6px; font-weight: 500;">[Sentence 1: State feature clearly]</div><div style="color: #38bdf8; font-size: 1.2rem;"><i class="fa-solid fa-arrow-right-long"></i></div><div style="background: rgba(255,255,255,0.1); padding: 8px 14px; border-radius: 6px; font-weight: 500;">[Sentence 2: Add specific context]</div></div>',
    [
      '<strong>The "Paragraph" Trap:</strong> Writing a massive paragraph. Examiners want this surgical: identify the feature, then add a further detail to provide context.',
      '<strong>Double-Dipping:</strong> Giving two features for 1(a). The format has changed! You now only need <em>one</em> feature for 1(a), and a completely different <em>one</em> feature for 1(b).',
      '<strong>Vague Statements:</strong> Listing a feature without any specific historical evidence (e.g., naming William Cecil or a specific year) to back it up.'
    ],
    [
      'Did I state one clear, valid feature per question?',
      'Did I immediately follow it up with a specific supporting fact or piece of contextual evidence?',
      'Is my answer exactly two sentences long?'
    ]
  )}

  ${buildCard(
    'Question 2: Explain Why...',
    '12 Marks', '20 mins',
    'AO1 & AO2 (Knowledge and Analysis of Causation)',
    'The Three-Causal-Pillars Layout',
    '<div style="display: flex; flex-direction: column; gap: 10px; margin-top: 10px;"><div style="display: flex; justify-content: space-between; align-items: center; background: rgba(56, 189, 248, 0.1); padding: 10px 15px; border-radius: 8px; border-left: 4px solid #38bdf8;"><strong>Paragraph 1:</strong> Stimulus Point A + Mini-Judgement back to question</div><div style="display: flex; justify-content: space-between; align-items: center; background: rgba(56, 189, 248, 0.1); padding: 10px 15px; border-radius: 8px; border-left: 4px solid #38bdf8;"><strong>Paragraph 2:</strong> Stimulus Point B + Mini-Judgement back to question</div><div style="display: flex; justify-content: space-between; align-items: center; background: rgba(124, 58, 237, 0.1); padding: 10px 15px; border-radius: 8px; border-left: 4px solid #7c3aed;"><strong>Paragraph 3:</strong> <em>Your Own Knowledge</em> + Mini-Judgement back to question</div><div style="font-size: 0.88rem; color: #94a3b8; font-style: italic;"><i class="fa-solid fa-ban"></i> No separate 4th conclusion needed—every paragraph closes with its own mini-judgement.</div></div>',
    [
      '<strong>Storytelling Mode:</strong> Just describing what happened (the narrative) instead of explaining <em>why</em> the event happened. You must analyse causation.',
      '<strong>Forgetting Own Knowledge (Cap 8/12):</strong> Only using the two stimulus points provided caps your mark at 8/12. You must add a third distinct factor of your own knowledge to unlock Level 4.',
      '<strong>Missing the End-of-Paragraph Mini-Judgement:</strong> Ending a paragraph on a bare fact instead of a closing mini-judgement tying your evidence directly back to the exact question asked.'
    ],
    [
      'Did I use a PEEL structure (Point, Evidence, Explanation, Link / Mini-Judgement) for every paragraph?',
      'Are there three distinct paragraphs covering three separate causes/factors (with no separate 4th conclusion)?',
      'Did I definitely include a third piece of "own knowledge" not given in the prompt?',
      'Does EVERY paragraph finish with a clincher mini-judgement proving how and why that evidence answers the exact question?'
    ]
  )}

  ${buildCard(
    'Question 3 (or 4): Evaluate the Statement...',
    '16 Marks', '30 mins',
    'AO1 & AO2 (Evaluate significance/change)',
    'The Grade 9 Judgment Arc',
    '<div style="display: flex; flex-direction: column; gap: 8px; margin-top: 10px;"><div style="background: rgba(255,255,255,0.05); padding: 8px 12px; border-radius: 6px;">⚖️ <strong>Intro:</strong> State your overall judgement</div><div style="background: rgba(255,255,255,0.05); padding: 8px 12px; border-radius: 6px;">👍 <strong>Para 1:</strong> Evidence supporting the statement</div><div style="background: rgba(255,255,255,0.05); padding: 8px 12px; border-radius: 6px;">👎 <strong>Para 2 & 3:</strong> Counter-arguments / Alternative factors</div><div style="background: rgba(245, 158, 11, 0.15); padding: 8px 12px; border-radius: 6px; border-left: 4px solid #f59e0b;">🏆 <strong>Conclusion:</strong> The "Killer" Judgement using criteria</div></div>',
    [
      '<strong>Sitting on the Fence:</strong> You must make a clear judgement on how far you agree. Do not just say "I agree and disagree".',
      '<strong>The Hollow Judgement:</strong> Giving an overall judgement but leaving your justification asserted or insecure, without applying valid criteria.',
      '<strong>Ignoring the Alternatives:</strong> Failing to provide counter-arguments. You must think about both sides of the argument.'
    ],
    [
      'Did I decide on the criteria for my judgement <em>before</em> I started writing?',
      'Have I balanced the essay by looking at factors that support the statement and factors that challenge it?',
      'Does my conclusion weigh the factors up using clear criteria (e.g., short-term trigger vs. long-term existential threat)?',
      'Have I demonstrated wide-ranging knowledge with highly specific dates, names, and statistics?'
    ]
  )}
</div>
`;
