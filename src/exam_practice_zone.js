import { formatMultiPartExamStemHtml } from './engine/exam_stem_formatter.js';
import { getNormalizedExamQuestions } from './engine/exam_practice_adapter.js';
import { resolvePdfUrl } from './engine/assets.js';
import { canAccessUnitPdfs, isStaffModeActive } from './data/staff_access.js';
import {
  ensureUnitMockBank,
  isUnitMockBankLoaded,
  unitHasMockBank,
} from './engine/mock_exam_bank_data.js';
import { isVerifiedPdf } from './verified_pdf_manifest.js';
import { formatExamCopyForViewer } from './utils/pupil_exam_copy.js';

export function getStructureStrip(questionObj, marks, unitId = '') {
  return formatExamCopyForViewer(_getStructureStripRaw(questionObj, marks, unitId));
}

function _getStructureStripRaw(questionObj, marks, unitId = '') {
  const qText =
    (questionObj && (questionObj.question || questionObj.question_text || questionObj.text)) || '';
  const qType = (questionObj && (questionObj.type || '')).toLowerCase();
  const qNum = (questionObj && (questionObj.q_number || questionObj.number || '')).toUpperCase();
  const isOcrUnit = String(unitId || '').startsWith('ocr_');

  // 0. OCR J198 GCSE Ancient History Structure Strips (Zero AO4 Modern Interpretations)
  if (isOcrUnit) {
    if (marks === 20 && (qType.includes('depth') || /ancient sources you have studied/i.test(qText))) {
      return `<strong>20-Mark OCR Depth Study Set-Sources Essay Strip (5 AO1 + 5 AO2 + 10 AO3):</strong>
<div style="font-size: 0.9rem; margin-top: 4px; color: #7c2d12; font-style: italic;">OCR J198 Depth Study final essay: HALF the marks (10/20) are for AO3 evaluation of your Prescribed Ancient Sources!</div>
<ul style="padding-left: 20px; margin-top: 10px; line-height: 1.6;">
  <li><strong>Deploy 2–3 Prescribed Set Sources [10m AO3]:</strong> Quote or cite specific details from 2 literary extracts + 1 coin/inscription/relief in <strong style="color:#15803d;">"quotation marks"</strong>.</li>
  <li><strong>Evaluate Provenance in Context:</strong> Explain how each author's genre, time-gap, or royal audience shapes reliability (avoid generic clichés like <em>"he wasn't there"</em>).</li>
  <li><strong>Balanced Argument + Verdict [5m AO1 + 5m AO2]:</strong> Weigh convincing aspects of the statement against a strong counter-argument and reach a clear historical verdict.</li>
</ul>`;
    }
    if (marks === 20) {
      return `<strong>20-Mark (+5 SPaG) OCR Period Study Essay Strip (10 AO1 + 10 AO2):</strong>
<div style="font-size: 0.9rem; margin-top: 4px; color: #7c2d12; font-style: italic;">OCR J198 Section A Period Study Q5: Pure AO1 + AO2 knowledge &amp; analysis (+5 marks for spelling classical names accurately!).${unitId === 'ocr_foundations_of_rome' ? ' <strong>Rome Rule:</strong> Must cover at least TWO eras across 753–440 BC!' : ''}</div>
<ul style="padding-left: 20px; margin-top: 10px; line-height: 1.6;">
  <li><strong>Paragraph 1 (Support Statement):</strong> Argue in favour using precise rulers, dates BC, battles, or laws.</li>
  <li><strong>Paragraph 2 (Counter-Argument 1):</strong> Weigh a contrasting factor or reign across the period.</li>
  <li><strong>Paragraph 3 (Counter-Argument 2):</strong> Broaden across a second era/theme to show synoptic sweep.</li>
  <li><strong>Sustained Verdict + Classical SPaG [+5m]:</strong> Judge "how far" overall and check spellings of classical names, places, and terms.</li>
</ul>`;
    }
    if (marks === 15) {
      return `<strong>15-Mark OCR Unseen Passage + Own Knowledge Strip (5 AO1 + 5 AO2 + 5 AO3):</strong>
<div style="font-size: 0.9rem; margin-top: 4px; color: #7c2d12; font-style: italic;">OCR J198 Section A Q4 on Passage A. Exam Tip: You CAN reuse relevant quotes from Q3, and NO author/provenance evaluation is required on Q3/Q4!</div>
<ul style="padding-left: 20px; margin-top: 10px; line-height: 1.6;">
  <li><strong>Quote &amp; Explain Passage A [5m AO3]:</strong> Embed 2–3 short <strong style="color:#15803d;">"direct quotes"</strong> from Passage A showing what it argues.</li>
  <li><strong>Corroborate &amp; Extend with Own Knowledge [5m AO1]:</strong> Add specific events, dates BC, and inscriptions/campaigns missing from the passage.</li>
  <li><strong>Second-Order Judgement [5m AO2]:</strong> Weigh how far the passage's picture holds true across the wider reign/period.</li>
</ul>`;
    }
    if (marks === 10 && (/passage/i.test(qText) || qType.includes('passage'))) {
      return `<strong>10-Mark OCR Passage Evaluation Strip (5 AO1 + 5 AO3):</strong>
<div style="font-size: 0.9rem; margin-top: 4px; color: #7c2d12; font-style: italic;">OCR J198 Section A Q3 on unseen Passage A (no provenance evaluation expected).</div>
<ul style="padding-left: 20px; margin-top: 10px; line-height: 1.6;">
  <li><strong>Point 1 from Passage A + Own Knowledge:</strong> Quote a short phrase in <strong style="color:#15803d;">"quotation marks"</strong> + test/develop it with accurate own factual knowledge.</li>
  <li><strong>Point 2 from Passage A + Own Knowledge:</strong> Quote a second detail from Passage A + corroborate or qualify it with specific historical evidence.</li>
</ul>`;
    }
    if (marks === 10) {
      return `<strong>10-Mark OCR Depth Study Explain Strip (5 AO1 + 5 AO2 — Zero AO3):</strong>
<div style="font-size: 0.9rem; margin-top: 4px; color: #7c2d12; font-style: italic;">OCR J198 Depth Study Q9/Q14/Q19: Pure knowledge and second-order causal/significance explanation (no source evaluation needed).</div>
<ul style="padding-left: 20px; margin-top: 10px; line-height: 1.6;">
  <li><strong>Factor / Consequence 1 [5m]:</strong> State clear analytical point + precise factual detail + explain <em>why/how</em> it mattered.</li>
  <li><strong>Factor / Consequence 2 [5m]:</strong> State second distinct analytical point + precise evidence + link directly back to the question stem.</li>
</ul>`;
    }
    if (marks === 6) {
      return `<strong>6-Mark OCR Outline Strip (6 AO1 — Continuous Prose):</strong>
<div style="font-size: 0.9rem; margin-top: 4px; color: #7c2d12; font-style: italic;">OCR J198 Section A Q2: Write in continuous prose (never bullet lists!).</div>
<ul style="padding-left: 20px; margin-top: 10px; line-height: 1.6;">
  <li><strong>3 Developed Features [3 × 2m]:</strong> Outline three main events or features in connected sentences, backing each with a named person, place, or date BC.</li>
</ul>`;
    }
    if (marks === 5 && (/accurate/i.test(qText) || qType.includes('accuracy'))) {
      return `<strong>5-Mark OCR Source Accuracy Strip (5 AO3):</strong>
<ul style="padding-left: 20px; margin-top: 10px; line-height: 1.6;">
  <li><strong>Quote / Detail [1–2m]:</strong> Select a specific claim or visual feature from the prescribed source in <strong style="color:#15803d;">"quotation marks"</strong>.</li>
  <li><strong>Provenance &amp; Cross-Check [3–5m]:</strong> Judge how accurate the account is by analysing the ancient author's purpose, sources, or court propaganda in historical context.</li>
</ul>`;
    }
    if (marks === 5 && (/what can we learn/i.test(qText) || qType.includes('learn'))) {
      return `<strong>5-Mark OCR 'What Can We Learn' Strip (5 AO3):</strong>
<ul style="padding-left: 20px; margin-top: 10px; line-height: 1.6;">
  <li><strong>Valid Inference 1 + Quote:</strong> State what we can deduce about the topic + quote or cite a specific detail from the source.</li>
  <li><strong>Valid Inference 2 + Quote:</strong> Add a second supported deduction anchored in the passage or artefact.</li>
</ul>`;
    }
    if (marks === 4 || marks === 5) {
      return `<strong>${marks}-Mark OCR Discrete Recall Strip (AO1):</strong>
<ul style="padding-left: 20px; margin-top: 10px; line-height: 1.6;">
  <li>Answer each sub-part (a), (b), (c) crisply in 1–2 sentences using exact classical names, places, and dates BC.</li>
</ul>`;
    }
  }

  // 0b. AQA GCSE (9-1) History (8145) Structure Strips
  if (String(unitId || '').startsWith('aqa_')) {
    if (qType.includes('aqa_interp_diff') || (marks === 4 && /how does interpretation/i.test(qText))) {
      return `<strong>4-Mark AQA Interpretation Difference Strip (8145 Paper 1A Q1):</strong>
<ul style="padding-left: 20px; margin-top: 10px; line-height: 1.6;">
  <li><strong>Content Contrast Only [4 Marks]:</strong> Focus strictly on <em>what</em> Interpretations A and B say (do NOT discuss provenance here).</li>
  <li><strong>Quote &amp; Contrast:</strong> Identify 2 clear differences in content/viewpoint, backed by brief quotes from both A and B.</li>
</ul>`;
    }
    if (qType.includes('aqa_interp_why') || (marks === 4 && /why might the authors of interpretations/i.test(qText))) {
      return `<strong>4-Mark AQA Provenance / Why Interpretations Differ Strip (8145 Paper 1A Q2):</strong>
<ul style="padding-left: 20px; margin-top: 10px; line-height: 1.6;">
  <li><strong>Author Provenance [4 Marks]:</strong> Compare the <em>time, place, status, motive, and audience</em> of both authors (A and B).</li>
  <li><strong>Explain the Difference:</strong> Explicitly link each author's background to why their judgement differs.</li>
</ul>`;
    }
    if (qType.includes('aqa_convincing') || qType.includes('aqa_interp_convincing') || (marks === 8 && /convincing/i.test(qText))) {
      return `<strong>8-Mark AQA 'How Convincing' Evaluation Strip (8145 Paper 1A Q3 / Paper 2B Q1):</strong>
<ul style="padding-left: 20px; margin-top: 10px; line-height: 1.6;">
  <li><strong>Test Claims Against Knowledge [1–6 Marks]:</strong> Evaluate what the interpretation(s) say against precise contextual knowledge (what is accurate vs what is exaggerated or omitted).</li>
  <li><strong>Sustained Judgement [7–8 Marks]:</strong> Reach a clear verdict on <em>how convincing</em> (or <em>which interpretation is more convincing</em>) with specific factual proof.</li>
</ul>`;
    }
    if (qType.includes('aqa_source_support') || qType.includes('aqa_source_know') || (marks === 4 && /how do you know/i.test(qText))) {
      return `<strong>4-Mark AQA Source Support / Opposition Strip (8145 Paper 1B Q1):</strong>
<ul style="padding-left: 20px; margin-top: 10px; line-height: 1.6;">
  <li><strong>Visual/Text Detail [2 Marks]:</strong> Pick 1–2 literal details from Source A that support or oppose the statement.</li>
  <li><strong>Contextual Knowledge [2 Marks]:</strong> Explain those details using precise historical context from the period.</li>
</ul>`;
    }
    if (qType.includes('aqa_utility_12') || (marks === 12 && /how useful/i.test(qText))) {
      return `<strong>12-Mark AQA Two-Source Utility Strip (8145 Paper 1B Q2):</strong>
<ul style="padding-left: 20px; margin-top: 10px; line-height: 1.6;">
  <li><strong>Source B (Content + Provenance + Context) [5–6 Marks]:</strong> Judge what Source B reveals, test against own knowledge, and evaluate its author, date, and purpose.</li>
  <li><strong>Source C (Content + Provenance + Context) [5–6 Marks]:</strong> Repeat for Source C, then finish with a brief comparative judgement on both sources together.</li>
</ul>`;
    }
    if (qType.includes('aqa_account_8') || (marks === 8 && /write an account/i.test(qText))) {
      return `<strong>8-Mark AQA Analytical Account Strip (8145 Paper 1B Q3 / Paper 2B Q3):</strong>
<ul style="padding-left: 20px; margin-top: 10px; line-height: 1.6;">
  <li><strong>Cause → Turning Point → Consequence [8 Marks]:</strong> Sequence events chronologically while explicitly explaining <em>how and why</em> each step caused wider tension, change, or crisis.</li>
</ul>`;
    }
    if (qType.includes('aqa_describe_4') || (marks === 4 && /describe two/i.test(qText))) {
      return `<strong>4-Mark AQA ‘Describe Two Problems / Features’ Strip (8145 Paper 1A Q4):</strong>
<ul style="padding-left: 20px; margin-top: 10px; line-height: 1.6;">
  <li><strong>Point 1 [2 Marks]:</strong> Identify one valid problem, feature, or consequence [1m] + specific factual detail [1m].</li>
  <li><strong>Point 2 [2 Marks]:</strong> Identify a second distinct point [1m] + specific factual detail [1m].</li>
</ul>`;
    }
    if (qType.includes('aqa_in_what_ways_8') || (marks === 8 && /in what ways/i.test(qText))) {
      return `<strong>8-Mark AQA ‘In What Ways Were Lives Affected?’ Strip (8145 Paper 1A Q5):</strong>
<ul style="padding-left: 20px; margin-top: 10px; line-height: 1.6;">
  <li><strong>Two Developed Impacts [6 Marks]:</strong> Explain two distinct changes or contrasting social groups backed by precise evidence.</li>
  <li><strong>Complexity Link [2 Marks]:</strong> Show how impact changed over time or affected groups differently for Level 4 (7–8m).</li>
</ul>`;
    }
    if (qType.includes('aqa_two_bullets_12') || (marks === 12 && !/how useful/i.test(qText))) {
      return `<strong>12-Mark AQA Two-Bullet Essay Strip (8145 Paper 1A Q6 · 0 SPaG):</strong>
<ul style="padding-left: 20px; margin-top: 10px; line-height: 1.6;">
  <li><strong>Bullet 1 [4 Marks]:</strong> Explain how the first printed bullet caused the outcome using precise evidence.</li>
  <li><strong>Bullet 2 [4 Marks]:</strong> Analyse the second printed bullet in equal depth (stick strictly to the two printed bullets).</li>
  <li><strong>Interaction &amp; Verdict [4 Marks]:</strong> Explain how both bullets interacted and conclude which was more important.</li>
</ul>`;
    }
    if (qType.includes('aqa_utility_8') || (marks === 8 && /how useful/i.test(qText))) {
      return `<strong>8-Mark AQA Source Utility Strip (8145 Paper 2A Q1):</strong>
<ul style="padding-left: 20px; margin-top: 10px; line-height: 1.6;">
  <li><strong>Content + Own Knowledge [4 Marks]:</strong> Judge what Source A reveals and verify against contextual knowledge.</li>
  <li><strong>Provenance [4 Marks]:</strong> Evaluate author, date, audience, and purpose + brief overall verdict.</li>
</ul>`;
    }
    if (qType.includes('aqa_significance_8') || qType.includes('aqa_importance_8') || qType.includes('aqa_compare_8') || marks === 8) {
      return `<strong>8-Mark AQA Developed Explanation Strip (8145 Paper 2A Q2/Q3 · Paper 2B Q2):</strong>
<ul style="padding-left: 20px; margin-top: 10px; line-height: 1.6;">
  <li><strong>Developed Point 1 [4 Marks]:</strong> Explain your first major point/comparison (or short-term significance) with concrete named evidence.</li>
  <li><strong>Developed Point 2 [4 Marks]:</strong> Develop a second distinct point/comparison (or long-term impact across time) for Level 4.</li>
</ul>`;
    }
    if (qType.includes('aqa_historic_env_16') || (marks === 16 && (String(unitId).includes('elizabethan') || String(unitId).includes('norman')))) {
      return `<strong>16-Mark AQA Historic Environment Essay Strip (8145 Paper 2B Q4 · 0 SPaG):</strong>
<ul style="padding-left: 20px; margin-top: 10px; line-height: 1.6;">
  <li><strong>Avoid the "Tour-Guide Trap":</strong> Every physical feature of the site MUST be linked directly to wider historical context (politics, wealth, religion, poverty, or warfare).</li>
  <li><strong>Paragraph 1 (Supports Statement):</strong> Use 2–3 concrete physical site details proving the named factor in the statement.</li>
  <li><strong>Paragraphs 2–3 (Other Factors Shown by the Site):</strong> Analyse 2 alternative factors revealed by the site's design, location, function, or key people.</li>
  <li><strong>Conclusion (Level 4 Verdict):</strong> Make a sustained judgement weighing how far the site supports the statement.</li>
</ul>`;
    }
    return `<strong>16-Mark (+4 SPaG) AQA Extended Essay Strip (8145 Paper 1B Q4 / Paper 2A Q4):</strong>
<ul style="padding-left: 20px; margin-top: 10px; line-height: 1.6;">
  <li><strong>Named Factor (AO1 + AO2):</strong> Evaluate the named factor in the statement with rich contextual proof.</li>
  <li><strong>Alternative Factor(s):</strong> Analyse alternative factor(s) in depth (across 2+ eras on Health &amp; the People) and explain causal links (no fixed 3-factor quota).</li>
  <li><strong>Sustained Verdict + Separate SPaG (0–4 Marks):</strong> Deliver a decisive judgement with accurate spelling, punctuation, and specialist terminology.</li>
</ul>`;
  }

  // 1a. Paper 2 Booklet B1/B2/B3 Two Features Question (4 Marks: 2 × 2m)
  if (
    (unitId === 'anglo_saxon_norman' || unitId === 'richard_and_john' || unitId === 'henry_viii_ministers') &&
    (marks === 4 || qNum.includes('4(A)') || /describe two features/i.test(qText) || qType.includes('feature'))
  ) {
    const optCode =
      unitId === 'henry_viii_ministers'
        ? 'Option B3 (1HI0/B3)'
        : unitId === 'richard_and_john'
          ? 'Option B2 (1HI0/B2)'
          : 'Option B1 (1HI0/B1)';
    return `<strong>4-Mark Two Features Structure Strip (Edexcel Paper 2 ${optCode} Q4a):</strong>
<div style="font-size: 0.9rem; margin-top: 4px; color: #475569; font-style: italic;">Edexcel Paper 2 Booklet B ${optCode} specification format: 4 marks (2 × 2m) for two distinct supported features.</div>
<ul style="padding-left: 20px; margin-top: 10px; line-height: 1.6;">
  <li><strong>Feature 1 [2 Marks]:</strong> Identify one valid historical feature clearly [1m] + add specific supporting contextual detail (names, dates, laws, or institutions) [1m].</li>
  <li><strong>Feature 2 [2 Marks]:</strong> Identify a second distinct historical feature [1m] + add specific supporting contextual detail [1m].</li>
</ul>`;
  }

  // 1. Feature Question (6m 3×2m OR 2 Marks in Paper 1 Western Front / Whitechapel Q1a/Q1b & Paper 2 Early Elizabethan England Q1a/Q1b)
  if (
    marks === 2 ||
    qType.includes('feature') ||
    /describe (?:one|two) feature/i.test(qText) ||
    ((qNum.startsWith('Q1(A)') || qNum.startsWith('Q1(B)')) &&
      (unitId === 'edexcel_medicine' || unitId === 'crime_punishment' || unitId === 'migrants_britain' || unitId === 'warfare_british_society' || unitId === 'eee'))
  ) {
    if (marks === 6 || /\(c\)\s*describe\s+one\s+feature/i.test(qText)) {
      return `<strong>6-Mark Key Features Structure Strip (3 × 2m):</strong>
<div style="font-size: 0.9rem; margin-top: 4px; color: #475569; font-style: italic;">Edexcel Paper 1 Section A (Historic Environment) 3-part feature drill: 2 marks per sub-question (7 mins total).</div>
<ul style="padding-left: 20px; margin-top: 10px; line-height: 1.6;">
  <li><strong>Feature Identification [1 Mark per part]:</strong> State one valid historical characteristic clearly for 1(a), 1(b), and 1(c).</li>
  <li><strong>Supporting Detail [1 Mark per part]:</strong> Add one specific factual detail to develop each feature (locations, procedures, dates, names, or institutions).</li>
</ul>`;
    }
    return `<strong>2-Mark Feature Structure Strip:</strong>
<div style="font-size: 0.9rem; margin-top: 4px; color: #475569; font-style: italic;">Edexcel Paper 1 Section A (Historic Environment) &amp; Paper 2 (Early Elizabethan England) specification format: 2 marks per feature.</div>
<ul style="padding-left: 20px; margin-top: 10px; line-height: 1.6;">
  <li><strong>Feature Identification [1 Mark]:</strong> State one valid historical characteristic or feature clearly and accurately.</li>
  <li><strong>Supporting Detail [1 Mark]:</strong> Add specific factual evidence or contextual knowledge to develop the feature (e.g. locations, street names, policing routines, procedures, dates, legislation).</li>
</ul>`;
  }

  // 2. Follow-Up Enquiry Question (4 Marks in Paper 1 Section A Historic Environment Q2b)
  if (
    qType.includes('follow') ||
    /follow up|how could you follow up/i.test(qText) ||
    (qNum.includes('2(B)') && (unitId === 'edexcel_medicine' || unitId === 'crime_punishment' || unitId === 'migrants_britain' || unitId === 'warfare_british_society'))
  ) {
    const recordExamples =
      unitId === 'warfare_british_society'
        ? 'East End borough ARP & shelter registers, Mass Observation diaries, Ministry of Information press/censorship files, London County Council casualty records, national newspapers, resident oral memoirs'
        : unitId === 'migrants_britain'
          ? 'West Indian Gazette issues, Kensington & Chelsea housing/rent tribunal files, Metropolitan Police Notting Hill files, 1951/1961 Census returns, local Kensington News reports, resident oral memoirs'
          : unitId === 'crime_punishment'
            ? 'H Division occurrence book at Leman Street, 1891 Whitechapel Census return, Coroner Wynne Baxter inquest transcript, Old Bailey session paper, Common Lodging Houses Inspector register'
            : 'RAMC war diary, casualty clearing station admission register, medical officer report, trench logbook';
    return `<strong>4-Mark Follow-Up Enquiry Structure Strip (Edexcel Paper 1 Section A Q2b):</strong>
<div style="font-size: 0.9rem; margin-top: 4px; color: #475569; font-style: italic;">Edexcel Paper 1 Historic Environment 4-step archival enquiry method.</div>
<ul style="padding-left: 20px; margin-top: 10px; line-height: 1.6;">
  <li><strong>Detail in Source to Follow Up [1 Mark]:</strong> Select and quote or describe one specific historical detail from the source directly linked to the enquiry.</li>
  <li><strong>Question to Ask [1 Mark]:</strong> Pose a focused, precise historical question directly arising from that detail (not a vague or unrelated question).</li>
  <li><strong>Type of Source to Search [1 Mark]:</strong> Name a realistic, authentic contemporary primary record (e.g. ${recordExamples}). <em>Avoid general answers like 'the internet' or 'a history book'.</em></li>
  <li><strong>How this Source Would Help [1 Mark]:</strong> Explain specifically how the information in that named source would answer your question and deepen understanding of the enquiry.</li>
</ul>`;
  }

  // 3. Source Inference Question (4 Marks in Paper 3 Modern Depth Study Q1: Weimar & Nazi Germany / USA)
  if (
    qType.includes('inference') ||
    /give two things you can infer|infer from source/i.test(qText) ||
    ((qNum === 'Q1' || qNum === 'Q01') && (unitId === 'weimar_nazi_germany' || unitId === 'usa' || unitId === 'russia_soviet_union' || unitId === 'maos_china'))
  ) {
    return `<strong>4-Mark Source Inference Structure Strip (Edexcel Paper 3 Q1):</strong>
<div style="font-size: 0.9rem; margin-top: 4px; color: #475569; font-style: italic;">Edexcel Paper 3 (1h 30m from June 2025; Russia &amp; Soviet Union / Mao’s China / Weimar Germany / USA) Question 1 specification format: 4 marks for two inferences from contemporary Source A.</div>
<ul style="padding-left: 20px; margin-top: 10px; line-height: 1.6;">
  <li><strong>Inference 1 [2 Marks]:</strong> State what you can infer / work out from Source A [1 mark] + support with a direct quote or specific detail from the source [1 mark].</li>
  <li><strong>Inference 2 [2 Marks]:</strong> State a second distinct inference from Source A [1 mark] + support with a different direct quote or detail [1 mark].</li>
</ul>`;
  }

  // 4. Interpretation Difference Question (4 Marks in Paper 3 Modern Depth Study Q3b)
  if (
    qType.includes('interpretation-difference') ||
    qType.includes('interp_diff') ||
    /main difference between these views|difference between the views/i.test(qText) ||
    qNum.includes('3(B)')
  ) {
    return `<strong>4-Mark Interpretation Difference Structure Strip (Edexcel Paper 3 Q3b):</strong>
<div style="font-size: 0.9rem; margin-top: 4px; color: #475569; font-style: italic;">Edexcel Paper 3 (Modern Depth Study) Question 3(b) specification format.</div>
<ul style="padding-left: 20px; margin-top: 10px; line-height: 1.6;">
  <li><strong>Identify Main Difference [1–2 Marks]:</strong> Clearly state the overall contrasting viewpoints or emphasis of the two interpretations (e.g. Interpretation 1 portrays the development as popular/successful, whereas Interpretation 2 stresses repression/failure).</li>
  <li><strong>Evidence from Both Interpretations [3–4 Marks]:</strong> Quote or closely paraphrase specific evidence from Interpretation 1 [1m] and directly contrast it with specific evidence from Interpretation 2 [1m] to prove the difference.</li>
</ul>`;
  }

  // 5. Why Interpretations Differ Question (4 Marks in Paper 3 Modern Depth Study Q3c)
  if (
    qType.includes('interpretation-why') ||
    qType.includes('interp_why') ||
    /suggest (?:one )?reason why interpretations|reason why interpretations/i.test(qText) ||
    qNum.includes('3(C)')
  ) {
    return `<strong>4-Mark Why Interpretations Differ Structure Strip (Edexcel Paper 3 Q3c):</strong>
<div style="font-size: 0.9rem; margin-top: 4px; color: #475569; font-style: italic;">Edexcel Paper 3 (Modern Depth Study) Question 3(c) specification format.</div>
<ul style="padding-left: 20px; margin-top: 10px; line-height: 1.6;">
  <li><strong>Identify Valid Reason [1–2 Marks]:</strong> State one valid reason why the two historians arrived at different conclusions (e.g. they relied on different contemporary sources such as Source B vs Source C, or investigated different groups/regions/timeframes, or had different areas of historical emphasis).</li>
  <li><strong>Support with Context &amp; Sources [3–4 Marks]:</strong> Explain how this reason created the difference, linking directly to details in the interpretations and/or supporting Sources B and C.</li>
</ul>`;
  }

  // 6. 16-Mark Evaluative Interpretation Essay (+4 SPaG) (Paper 3 Modern Depth Study Q3d)
  if (
    marks === 16 &&
    (qType.includes('interpretation') || /interpretation 2/i.test(qText) || qNum.includes('3(D)'))
  ) {
    return `<strong>16-Mark Interpretation Evaluation Essay Structure Strip (Edexcel Paper 3 Q3d + 4 SPaG):</strong>
<div style="font-size: 0.9rem; margin-top: 4px; color: #475569; font-style: italic;">Edexcel Paper 3 (Modern Depth Study) Question 3(d): Evaluative essay evaluating Interpretation 2 using both interpretations and historical context.</div>
<ul style="padding-left: 20px; margin-top: 10px; line-height: 1.6;">
  <li><strong>Introduction:</strong> State the view given in Interpretation 2, contrast with Interpretation 1, and define your criteria for judging 'how far' you agree.</li>
  <li><strong>Paragraph 1 (Support Interpretation 2):</strong> Detail the view in Interpretation 2 &bull; Quote specific phrasing &bull; Support with own historical knowledge &bull; Close with a mini-judgement linking back to the question.</li>
  <li><strong>Paragraph 2 (Challenge Interpretation 2 / Support Interpretation 1):</strong> Detail the alternative view from Interpretation 1 &bull; Quote specific phrasing &bull; Support with own historical knowledge &bull; Close with a mini-judgement back to the question.</li>
  <li><strong>Paragraph 3 (Weighing Historical Context):</strong> Assess both interpretations using in-depth context &bull; Close with a mini-judgement tying your evidence back to the question.</li>
  <li><strong>Conclusion &amp; Judgement:</strong> Provide a sustained, substantiated judgement explaining <em>which interpretation is more convincing</em> overall and why.</li>
</ul>`;
  }

  // 7. Consequence (4 Marks in Paper 2 Period Study: CME & Cold War)
  if (
    qType.includes('consequence') ||
    /explain (?:one|two) consequence/i.test(qText) ||
    ((qNum.includes('1(A)') || qNum.includes('1(B)')) && (unitId === 'cme_new' || unitId === 'spain_new_world' || unitId === 'british_america' || unitId === 'american_west' || unitId === 'gcse_cold_war' || unitId === 'cold_war'))
  ) {
    return `<strong>4-Mark Consequence PEE Structure Strip:</strong>
<div style="font-size: 0.9rem; margin-top: 4px; color: #475569; font-style: italic;">Edexcel Paper 2 specification format: Single direct consequence with detailed historical causation.</div>
<ul style="padding-left: 20px; margin-top: 10px; line-height: 1.6;">
  <li><strong>Identify &amp; State [1–2 Marks]:</strong> State one clear, historically accurate consequence directly resulting from the event. Name specific individuals, organisations, dates, or territories.</li>
  <li><strong>Explain with Evidence &amp; Causation [3–4 Marks]:</strong> Provide precise historical context and explain <em>how and why</em> this consequence occurred. Use explicit causal connectives (e.g. <em>'As a direct result...', 'This provoked...', 'Consequently...'</em>) to show the escalation or lasting impact.</li>
</ul>`;
  }

  // 8. Similarity / Difference Question (4 Marks in Paper 1 Section B Q3)
  if (
    qType.includes('similarity') ||
    (marks === 4 && (qType.includes('difference') || /similar|difference/i.test(qText))) ||
    (qNum === 'Q3' && (unitId === 'edexcel_medicine' || unitId === 'crime_punishment' || unitId === 'migrants_britain' || unitId === 'warfare_british_society'))
  ) {
    return `<strong>4-Mark Similarity / Difference Structure Strip (Edexcel Paper 1 Section B Q3):</strong>
<div style="font-size: 0.9rem; margin-top: 4px; color: #475569; font-style: italic;">Edexcel Paper 1 Section B thematic comparison across time periods.</div>
<ul style="padding-left: 20px; margin-top: 10px; line-height: 1.6;">
  <li><strong>Identify Comparison [1–2 Marks]:</strong> State clearly one valid way in which the two periods/topics were similar or different.</li>
  <li><strong>Support with Evidence from Both Periods [3–4 Marks]:</strong> Provide specific, accurate historical knowledge from <em>both</em> periods to explain and justify the comparison.</li>
</ul>`;
  }

  // 9. Narrative Account (8 Marks in Paper 2 Q2)
  if (
    qType.includes('narrative') ||
    /narrative account/i.test(qText) ||
    (qNum === 'Q2' && (unitId === 'cme_new' || unitId === 'spain_new_world' || unitId === 'british_america' || unitId === 'american_west' || unitId === 'gcse_cold_war' || unitId === 'cold_war'))
  ) {
    return `<strong>8-Mark Narrative Account Structure Strip (Chronological &amp; Causal Flow):</strong>
<div style="font-size: 0.9rem; margin-top: 4px; color: #475569; font-style: italic;">Edexcel Paper 2 Period Study question format.</div>
<ul style="padding-left: 20px; margin-top: 10px; line-height: 1.6;">
  <li><strong>Beginning / Catalyst [2–3 Marks]:</strong> Establish the initial situation or starting cause with precise factual detail in correct chronological order.</li>
  <li><strong>Development / Turning Point [4–6 Marks]:</strong> Explain how events unfolded and transitioned, linking causes and effects using explicit connectives (<em>'This led to...', 'As a consequence of this reaction...'</em>).</li>
  <li><strong>Outcome / Resolution [7–8 Marks]:</strong> Explain the final consequence or situation reached at the end of the timeframe.</li>
  <li><strong>Mandatory Own Knowledge:</strong> Include accurate historical detail that goes beyond the two provided stimulus bullet points.</li>
</ul>`;
  }

  // 10. Importance Question (8 Marks in Paper 2 Q3)
  if (
    qType.includes('importance') ||
    /importance of/i.test(qText) ||
    ((qNum.includes('3(A)') || qNum.includes('3(B)') || qNum === 'Q3') && (unitId === 'cme_new' || unitId === 'spain_new_world' || unitId === 'british_america' || unitId === 'american_west' || unitId === 'gcse_cold_war' || unitId === 'cold_war'))
  ) {
    return `<strong>8-Mark Importance Question Structure Strip:</strong>
<div style="font-size: 0.9rem; margin-top: 4px; color: #475569; font-style: italic;">Edexcel Paper 2 Period Study question format (no separate conclusion needed).</div>
<ul style="padding-left: 20px; margin-top: 10px; line-height: 1.6;">
  <li><strong>Reason 1 [4 Marks]:</strong> Identify a clear reason why X mattered for Y + precise contextual evidence + finish with a mini-judgement linking directly back to the second half of the question ("for Y").</li>
  <li><strong>Reason 2 [4 Marks]:</strong> Identify a second distinct reason + independent contextual knowledge + finish with a mini-judgement proving long-term importance for the second half of the question.</li>
</ul>`;
  }

  // 11. Source Utility Question (8 Marks in Paper 1 Q2a & Paper 3 Q3a)
  if (
    qType.includes('utility') ||
    qType.includes('how-useful') ||
    /how useful/i.test(qText) ||
    (marks === 8 && (qNum.includes('2(A)') || qNum.includes('3(A)')))
  ) {
    return `<strong>8-Mark Source Utility Structure Strip (Edexcel Paper 1 Q2a &amp; Paper 3 Q3a):</strong>
<div style="font-size: 0.9rem; margin-top: 4px; color: #475569; font-style: italic;">Assessing contemporary sources for a specific historical enquiry using the 3-step framework: Content, Provenance, and Contextual Limitations.</div>
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 10px; margin: 12px 0;">
  <div style="background: #f8fafc; border: 1px solid #cbd5e1; border-top: 3px solid #1e3a8a; border-radius: 6px; padding: 10px;">
    <strong style="color: #1e3a8a; font-size: 0.85rem; display: block; margin-bottom: 4px;">1. CONTENT &amp; UTILITY</strong>
    <div style="font-size: 0.82rem; color: #475569; line-height: 1.4;">Analyse what specific historical details the source reveals about the enquiry topic and corroborate with facts.</div>
  </div>
  <div style="background: #f8fafc; border: 1px solid #cbd5e1; border-top: 3px solid #1e3a8a; border-radius: 6px; padding: 10px;">
    <strong style="color: #1e3a8a; font-size: 0.85rem; display: block; margin-bottom: 4px;">2. PROVENANCE &amp; MOTIVE</strong>
    <div style="font-size: 0.82rem; color: #475569; line-height: 1.4;">Evaluate the author, origin, date, and purpose of the source to judge its reliability and typicality.</div>
  </div>
  <div style="background: #f8fafc; border: 1px solid #cbd5e1; border-top: 3px solid #1e3a8a; border-radius: 6px; padding: 10px;">
    <strong style="color: #1e3a8a; font-size: 0.85rem; display: block; margin-bottom: 4px;">3. CONTEXT &amp; PROVENANCE IMPACT</strong>
    <div style="font-size: 0.82rem; color: #475569; line-height: 1.4;">Use linked contextual knowledge to interpret what the source reveals and explain how provenance affects usefulness (never dismiss a source merely for what it omits).</div>
  </div>
</div>
<ul style="padding-left: 20px; margin-top: 10px; line-height: 1.6;">
  <li><strong>Source Content &amp; Linked Context [4 Marks]:</strong> Assess what the source says/shows + corroborate with concrete historical facts (never write standalone background dumps).</li>
  <li><strong>Provenance &amp; Purpose [4 Marks]:</strong> Evaluate Nature, Origin, and Purpose to explain <em>how</em> they affect the usefulness of the source's content for this specific enquiry (do NOT compare Source A and Source B).</li>
</ul>`;
  }

  // 12. 12-Mark 'Explain Why' Question (Causation)
  if (
    marks === 12 ||
    qType.includes('explain_why') ||
    qType.includes('causation') ||
    /explain why/i.test(qText)
  ) {
    return `<strong>12-Mark 'Explain Why' Structure Strip (PEEL &bull; Causation Only):</strong>
<div style="font-size: 0.9rem; margin-top: 4px; color: #475569; font-style: italic;">Edexcel Paper 1 Q4, Paper 2B Q2/Q4(b), and Paper 3 Q2a/Q2b (dual choice from June 2025; 1h 30m total) causation question format. Causation only — no evaluation, ranking, or 4th conclusion needed (max 8/12 if fewer than 3 aspects of content; no Level 2 stimulus cap).</div>
<ul style="padding-left: 20px; margin-top: 10px; line-height: 1.6;">
  <li><strong>Cause 1 (Aspect 1):</strong> Clear reason identified &bull; Specific dates/names &bull; Explain <em>how/why</em> this led to the outcome &bull; Link explicitly back to causation and the exact conceptual focus.</li>
  <li><strong>Cause 2 (Aspect 2):</strong> Second cause &bull; Detailed supporting facts &bull; Explain <em>how/why</em> it caused the outcome &bull; Link explicitly back to causation and the exact conceptual focus.</li>
  <li><strong>Cause 3 (Aspect 3 &bull; Own Knowledge &mdash; Max 8/12 if &lt;3 aspects):</strong> Distinct third aspect &bull; Precise evidence &bull; Link explicitly back to causation showing how/why it answers the exact question asked.</li>
</ul>`;
  }

  // 13. 16-Mark Essay Question (+4 SPaG)
  if (
    marks === 16 ||
    qType.includes('essay') ||
    qType.includes('judgement-essay') ||
    /how far do you agree|statement/i.test(qText)
  ) {
    return `<strong>16-Mark Essay Structure Strip (PEEL &bull; 3 Distinct Aspects + Verdict):</strong>
<div style="font-size: 0.9rem; margin-top: 4px; color: #475569; font-style: italic;">Edexcel Paper 1 Q5/6 (+4 SPaG) and Paper 2B Q3/Q4(c) 16-mark evaluative essay format. Max 11/16 if fewer than 3 aspects of content (no Level 2 cap); weave justified criteria continuously throughout.</div>
<ul style="padding-left: 20px; margin-top: 10px; line-height: 1.6;">
  <li><strong>Paragraph 1 (Agreement &bull; Aspect 1):</strong> Argue in support of the statement &bull; Precise PEEL evidence &bull; Apply clear judgement criteria (e.g. longevity, scale affected, catalyst) directly to the statement.</li>
  <li><strong>Paragraph 2 (Disagreement &bull; Aspect 2):</strong> Challenge the statement with a counter-factor &bull; Precise PEEL evidence &bull; Apply your criteria to weigh this against the statement.</li>
  <li><strong>Paragraph 3 (Third Aspect &bull; Own Knowledge):</strong> Introduce a third distinct aspect &bull; In-depth PEEL evidence &bull; Apply your criteria continuously back to the question.</li>
  <li><strong>Paragraph 4 (Conclusion &bull; Substantiated Historical Verdict):</strong> Directly answer 'How far do you agree?' with a definitive judgement applying the criteria sustained throughout all paragraphs.</li>
</ul>`;
  }

  // Fallbacks by tariff
  if (marks === 4) {
    return `<strong>4-Mark Question Structure Strip:</strong>
<ul style="padding-left: 20px; margin-top: 10px; line-height: 1.6;">
  <li><strong>Point 1 [2 Marks]:</strong> State first key point clearly + add specific supporting detail.</li>
  <li><strong>Point 2 [2 Marks]:</strong> State second key point clearly + add specific supporting detail.</li>
</ul>`;
  }

  if (marks === 8) {
    return `<strong>8-Mark Question Structure Strip:</strong>
<ul style="padding-left: 20px; margin-top: 10px; line-height: 1.6;">
  <li><strong>Section 1 [4 Marks]:</strong> First structured point with detailed contextual knowledge and clear analytical explanation.</li>
  <li><strong>Section 2 [4 Marks]:</strong> Second structured point with independent contextual knowledge and clear analytical explanation.</li>
</ul>`;
  }

  return `<strong>${marks}-Mark Question Structure Strip:</strong>
<ul style="padding-left: 20px; margin-top: 10px; line-height: 1.6;">
  <li>Focus directly on the question stem throughout your response.</li>
  <li>Support every analytical point with precise historical knowledge (dates, names, events).</li>
  <li>Explain the significance and impact to secure top-band marks.</li>
</ul>`;
}

export function getPacingMinutes(marks, unitId = '', qType = '', qText = '') {
  const normUnit = (unitId || '').toLowerCase();
  const normText = (qText || '').toLowerCase();
  const normType = (qType || '').toLowerCase();

  // AQA GCSE History (8145)
  if (normUnit.startsWith('aqa_')) {
    if (marks === 4) return 5;
    if (marks === 8) return 10;
    if (marks === 12) return 15;
    if (marks === 16) return 22;
    return Math.max(4, Math.round(marks * 1.25));
  }

  // Period Study (Paper 2: CME & Cold War)
  if (normUnit.includes('cme') || normUnit.includes('cold_war')) {
    if (marks === 4) return 6; // Q1(a)/(b) Consequence (6m: 1m plan + 5m write)
    if (marks === 8) return 14; // Q2 Narrative or Q3 Importance (14m: 2m plan + 12m write)
    if (marks === 16) return 28; // Q3 Both choices (28m: 4m plan + 24m write)
    return Math.max(3, Math.round(marks * 1.5));
  }

  // Early Elizabethan England, Anglo-Saxon & Norman, Richard & John, and Henry VIII (Paper 2 Booklet B)
  if (normUnit === 'eee' || normUnit === 'anglo_saxon_norman' || normUnit === 'richard_and_john' || normUnit === 'henry_viii_ministers') {
    if (marks === 2) return 3; // 2m Feature (3m: 30s recall + 2.5m write)
    if (marks === 4) return 6; // 4m Two Features Q4(a) (6m: 1m recall + 5m write)
    if (marks === 12) return 18; // 12m Causation Q4(b) (18m: 3m plan + 15m write)
    if (marks === 16) return 30; // 16m Essay Q4(c) — 0 SPaG (30m: 5m plan + 25m write)
    return Math.max(3, Math.round(marks * 1.5));
  }

  // Medicine Through Time, Crime & Punishment, Warfare & British Society, and Migrants in Britain (Paper 1)
  if (normUnit.includes('medicine') || normUnit === 'crime_punishment' || normUnit === 'migrants_britain' || normUnit === 'warfare_british_society') {
    if (marks === 2) return 3; // 2m Feature
    if (marks === 6) return 7; // 3 × 2m Features
    if (marks === 4) {
      if (normType.includes('follow') || normText.includes('follow')) return 5;
      return 6; // Similarity/diff
    }
    if (marks === 8) return 12; // 8m Utility
    if (marks === 12) return 18; // 12m Causation
    if (marks === 16) return 26; // 16+4m Essay
    return Math.max(3, Math.round(marks * 1.5));
  }

  // USA & Weimar (Paper 3)
  if (normUnit.includes('usa') || normUnit.includes('germany') || normUnit.includes('weimar')) {
    if (marks === 4) return 5; // 4m Inference, Diff, or Reason
    if (marks === 8) return 12; // 8m Utility
    if (marks === 12) return 18; // 12m Causation
    if (marks === 16) return 27; // 16+4m Evaluative Essay
    return Math.max(3, Math.round(marks * 1.5));
  }

  // OCR J198 GCSE Ancient History (Period Studies 65m & Depth Studies 55m)
  if (normUnit.startsWith('ocr_')) {
    if (marks <= 5) return 5;
    if (marks === 6) return 7;
    if (marks === 10) return normUnit === 'ocr_alexander' || normUnit === 'ocr_cleopatra' ? 12 : 12;
    if (marks === 15) return 17;
    if (marks >= 20) return normUnit === 'ocr_alexander' || normUnit === 'ocr_cleopatra' ? 26 : 25;
  }

  // Fallback: ~1.5 mins per mark
  return Math.max(3, Math.round(marks * 1.5));
}

// Human-readable labels for OCR J198 and Edexcel question types
const EXAM_TYPE_LABELS = {
  ocr_discrete_4: 'Q1 Short Recall (4m)',
  ocr_discrete_5: 'Short Recall (5m)',
  ocr_outline_6: 'Q2 Outline (6m)',
  ocr_passage_10: 'Q3 Unseen Passage (10m)',
  ocr_passage_15: 'Q4 Unseen Passage (15m)',
  ocr_period_essay_20: 'Q5* Essay (20m + 5 SPaG)',
  ocr_source_learn_5: 'What Can We Learn? (5m)',
  ocr_source_accuracy_5: 'How Accurate? (5m)',
  ocr_depth_explain_10: 'Explain (10m)',
  ocr_depth_essay_20: 'Set-Source Essay (20m)',
};

function formatExamTypeLabel(type) {
  if (!type) return 'Exam Question';
  if (EXAM_TYPE_LABELS[type]) return EXAM_TYPE_LABELS[type];
  return type.charAt(0).toUpperCase() + type.slice(1).replace(/_/g, ' ');
}

// Lazy-loaded OCR J198 unseen extra mock bank (own chunk; only fetched for ocr_* units)
let ocrExtraBankModule = null;
let ocrExtraBankPromise = null;

function buildOcrExtraExamItems(unitData) {
  const unitId = (unitData && unitData.id) || window.currentUnitId || '';
  if (!ocrExtraBankModule || !unitId || !Array.isArray(unitData.lessons)) return [];
  const items = [];
  unitData.lessons.forEach((l) => {
    const extras = ocrExtraBankModule.getOcrMockQuestions(unitId, l.id) || [];
    extras.forEach((mq) => {
      items.push({
        id: mq.id,
        q_number: mq.qCode,
        question: mq.questionText,
        type: mq.type,
        marks: mq.marks,
        stimulus: mq.stimulus && mq.stimulus.length ? mq.stimulus : undefined,
        model_answer: mq.modelAnswer,
        model_tiers: mq.model_tiers,
        examiner_tip: 'Hub Exam-Style Unseen Practice (original question, not an OCR past paper).',
        blockTitle: l.title || '',
        ktPrefix: String(l.title || '').split(':')[0],
        isExtraMock: true,
      });
    });
  });
  return items;
}

export function renderExamPracticeZone(container, unitData, initialQuestion = null) {
  const requestedUnitId = String((unitData && unitData.id) || window.currentUnitId || '');
  if (unitData && requestedUnitId && unitHasMockBank(requestedUnitId) && !isUnitMockBankLoaded(requestedUnitId)) {
    container.innerHTML =
      '<div style="text-align:center; padding: 40px; color:#64748b;">Loading practice questions…</div>';
    ensureUnitMockBank(requestedUnitId).then(() => {
      if (!container.isConnected) return;
      if (window.currentUnitId && requestedUnitId && window.currentUnitId !== requestedUnitId) return;
      renderExamPracticeZone(container, unitData, initialQuestion);
    });
    return;
  }
  if (unitData && requestedUnitId.startsWith('ocr_') && !ocrExtraBankModule) {
    if (!ocrExtraBankPromise) {
      ocrExtraBankPromise = import('./engine/mock_exam_bank_ocr.js')
        .then((m) => {
          ocrExtraBankModule = m;
        })
        .catch((err) => {
          console.warn('OCR extra mock bank failed to load', err);
          ocrExtraBankModule = { getOcrMockQuestions: () => [] };
        });
    }
    container.innerHTML =
      '<div style="text-align:center; padding: 40px; color:#64748b;">Loading OCR practice questions…</div>';
    ocrExtraBankPromise.then(() => {
      if (!container.isConnected) return;
      if (window.currentUnitId && requestedUnitId && window.currentUnitId !== requestedUnitId) return;
      renderExamPracticeZone(container, unitData, initialQuestion);
    });
    return;
  }

  // 1. Flatten the exam_practice from lessons into a master list of questions
  let examBank = [];

  // Legacy support for older units (if any still exist)
  if (unitData.exam_blocks) {
    unitData.exam_blocks.forEach((block) => {
      block.questions.forEach((q) => {
        examBank.push({
          ...q,
          question: q.text || q.question, // unify
          blockTitle: block.title,
        });
      });
    });
  }

  // Modern support for 'exam_practice' within lessons via shared runtime adapter
  const activeUnitIdForZone = String((unitData && unitData.id) || (typeof window !== 'undefined' && window.currentUnitId) || '');
  if (unitData.lessons) {
    unitData.lessons.forEach((l, lIdx) => {
      const practices = getNormalizedExamQuestions(l, activeUnitIdForZone, {
        unitData,
        lessonIndex: lIdx,
        excludeNonExaminedBackground: true,
      });
      if (practices.length > 0) {
        practices.forEach((ep) => {
          let qText = ep.question || ep.text;
          if (!qText) return;
          let type = ep.type;
          if (!type) {
            if (ep.marks === 12 || qText.includes('12 marks')) type = '12-mark';
            else if (ep.marks >= 16 || qText.includes('16 marks')) type = `${ep.marks || 16}-mark`;
            else if (ep.marks) type = `${ep.marks}-mark`;
            else {
              let m = qText.match(/\((\d+) marks?\)/);
              type = m ? `${m[1]}-mark` : 'Exam';
            }
          }
          let blockTitle = l.title || '';
          let ktPrefix = blockTitle.split(':')[0];

          examBank.push({
            ...ep,
            question: qText,
            blockTitle: blockTitle,
            ktPrefix: ktPrefix,
            type: type,
          });
        });
      }
    });
  }

  // OCR J198: append the lazy-loaded Hub unseen extra mock questions (originals, not past papers)
  if (ocrExtraBankModule && String((unitData && unitData.id) || window.currentUnitId || '').startsWith('ocr_')) {
    examBank.push(...buildOcrExtraExamItems(unitData));
  }

  let hasAnyAssessments =
    (unitData.assessments && unitData.assessments.length > 0) ||
    (unitData.lessons &&
      unitData.lessons.some((l) => (l.assessments && l.assessments.length > 0) || l.gcse_task));
  let hasMockExams = unitData.mock_exams && unitData.mock_exams.length > 0;
  if (examBank.length === 0 && !hasAnyAssessments && !hasMockExams) {
    container.innerHTML = `
      <div style="text-align:center; padding: 40px; background: #fff; border-radius: 12px; color: #64748b; font-size: 1.2rem;">
        <i class="fa-solid fa-file-circle-xmark fa-3x" style="margin-bottom:20px; color:#cbd5e1;"></i>
        <br>No assessments or exam questions found for this unit.
      </div>
    `;
    return;
  }

  // Extract unique types for the filter dropdown
  const uniqueTypes = [...new Set(examBank.map((q) => q.type).filter(Boolean))];

  const isKS3 = unitData.title && unitData.title.includes('KS3');
  const isOcrUnit = requestedUnitId.startsWith('ocr_');

  if (isKS3) {
    // For KS3 units, we just list the assessments
    let assessmentsHtml = `
      <style>
        @keyframes slideUpFade {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      </style>
      <div class="epz-wrapper" style="max-width: 900px; margin: 0 auto; background: rgba(255, 255, 255, 0.85); backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px); border: 1px solid rgba(255,255,255,0.4); border-radius: 20px; padding: 40px; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25); animation: slideUpFade 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards; position: relative;">
        <h2 style="font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); font-size: 2.5rem; color: #1e3a8a; margin-top: 0; margin-bottom: 30px;"><i class="fa-solid fa-pen-nib" style="color: #3b82f6;"></i> Unit Assessments</h2>
        ${unitData.id === 'great_war' || window.currentUnitId === 'great_war'
        ? `
        <div style="background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%); border-radius: 14px; padding: 24px; color: #ffffff; margin-bottom: 24px; border: 1.5px solid #3b82f6; box-shadow: 0 10px 25px -5px rgba(30, 58, 138, 0.3);">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 15px;">
            <div>
              <span style="background: #3b82f6; color: white; padding: 3px 10px; border-radius: 12px; font-size: 0.75rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em;">Featured Formal Assessment</span>
              <h3 style="margin: 8px 0 6px 0; color: #ffffff; font-size: 1.45rem; font-family: var(--font-display, 'Outfit', 'Inter', sans-serif);">Summative Assessment: "Why did war break out in 1914?"</h3>
              <p style="margin: 0 0 12px 0; color: #cbd5e1; font-size: 0.92rem; line-height: 1.45; max-width: 650px;">
                <strong>Duration &amp; Tariff:</strong> 30 Minutes &bull; 12 Marks<br>
                <strong>Format:</strong> 3 developed PEEL paragraphs choosing from the 4 key factors. You are permitted 1 single sheet of A4 revision notes (bullet points, mind maps, statistics, and dates only).
              </p>
            </div>
            <button onclick="document.querySelectorAll('.lesson-link').forEach(l => l.classList.remove('active')); window.renderLessonByIndex(5); (document.getElementById('content-area') || window).scrollTo({ top: 0, behavior: 'smooth' });" style="padding: 10px 20px; background: #2563eb; color: white; border: none; border-radius: 8px; font-weight: 700; font-size: 0.92rem; cursor: pointer; display: inline-flex; align-items: center; gap: 8px; box-shadow: 0 4px 12px rgba(37,99,235,0.3); transition: all 0.2s;" onmouseover="this.style.background='#1d4ed8';" onmouseout="this.style.background='#2563eb';">
              <i class="fa-solid fa-graduation-cap"></i> Launch Assessment Masterclass (Lesson 6) &rarr;
            </button>
          </div>
        </div>
        `
        : ''
      }
        <div style="display: flex; flex-direction: column; gap: 20px;">
    `;

    let ks3Assessments = [];
    if (unitData.assessments && Array.isArray(unitData.assessments)) {
      ks3Assessments.push(
        ...unitData.assessments.map((a) => ({ ...a, lessonTitle: 'End of Unit Assessment' })),
      );
    }
    if (unitData.lessons) {
      unitData.lessons.forEach((l) => {
        if (l.assessments) {
          l.assessments.forEach((a) => ks3Assessments.push({ ...a, lessonTitle: l.title }));
        } else if (l.gcse_task) {
          ks3Assessments.push({ ...l.gcse_task, lessonTitle: l.title });
        }
      });
    }

    if (ks3Assessments.length === 0) {
      assessmentsHtml += `<p style="color: #64748b; font-size: 1.1rem;">No assessments found for this unit.</p>`;
    } else {
      ks3Assessments.forEach((ass) => {
        let taskContent = ass.question || ass.text || ass.description || 'Assessment Task';
        if (ass.type === 'timeline' && ass.events) {
          taskContent +=
            `<ul style="margin-top: 15px; font-size: 1.1rem; color: #475569;">` +
            ass.events.map((e) => `<li><strong>${e.title}</strong>: ${e.detail}</li>`).join('') +
            `</ul>`;
        }
        assessmentsHtml += `
          <div style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 25px; box-shadow: 0 4px 6px rgba(0,0,0,0.05); border-left: 5px solid #3b82f6;">
            <div style="font-size: 0.9rem; font-weight: 700; color: #6366f1; text-transform: uppercase; margin-bottom: 10px;">${ass.lessonTitle}</div>
            <h3 style="margin-top: 0; color: #0f172a; font-size: 1.3rem; margin-bottom: 15px;">${ass.title && ass.lessonTitle !== 'End of Unit Assessment' ? ass.title + '<br>' : ''}${taskContent}</h3>
            <div style="display: flex; gap: 10px; flex-wrap: wrap;">
              ${ass.hint ? `<button class="main-btn" onclick="alert('${ass.hint.replace(/'/g, "\\'")}')" style="background: #fef3c7; color: #d97706; border: 1px solid #fde68a; padding: 8px 16px; border-radius: 8px; font-weight: 600;"><i class="fa-solid fa-lightbulb"></i> Hint</button>` : ''}
              ${ass.model_answer
            ? `<button class="main-btn" onclick="const a = this.nextElementSibling; a.style.display = a.style.display === 'none' ? 'block' : 'none';" style="background: #d1fae5; color: #059669; border: 1px solid #a7f3d0; padding: 8px 16px; border-radius: 8px; font-weight: 600;"><i class="fa-solid fa-star"></i> Show Model</button>
              <div style="display: none; width: 100%; margin-top: 15px; padding: 15px; background: #f0fdf4; border-left: 4px solid #10b981; color: #064e3b; border-radius: 0 8px 8px 0; white-space: pre-wrap;">${Array.isArray(ass.model_answer) ? ass.model_answer.join('\\n\\n') : ass.model_answer}</div>`
            : ''
          }
            </div>
          </div>
        `;
      });
    }

    assessmentsHtml += `</div></div>`;
    container.innerHTML = assessmentsHtml;
    return;
  }

  // 2. Build the UI wrapper for KS4
  container.innerHTML = `
    <style>
      @keyframes slideUpFade {
        from { opacity: 0; transform: translateY(20px); }
        to { opacity: 1; transform: translateY(0); }
      }
      .epz-wrapper {
        max-width: 1060px;
        margin: 0 auto;
        background: rgba(255, 255, 255, 0.88);
        backdrop-filter: blur(16px);
        -webkit-backdrop-filter: blur(16px);
        border: 1px solid rgba(255,255,255,0.4);
        border-radius: 16px;
        padding: 20px 26px;
        box-shadow: 0 18px 40px -12px rgba(0, 0, 0, 0.22), 0 0 0 1px rgba(0,0,0,0.05);
        animation: slideUpFade 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        position: relative;
        overflow: hidden;
      }
      .epz-title {
        font-family: var(--font-display, 'Outfit', 'Inter', sans-serif);
        font-size: 1.9rem;
        background: linear-gradient(135deg, #1e3a8a 0%, #4f46e5 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        margin: 0;
        font-weight: 800;
        letter-spacing: -0.4px;
      }
      .epz-btn {
        transition: all 0.2s ease;
        transform: translateY(0);
        box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
      }
      .epz-btn:hover {
        transform: translateY(-2px);
        box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
        filter: brightness(1.05);
      }
      .epz-btn:active {
        transform: translateY(1px);
        box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      }
      .epz-select {
        transition: all 0.3s ease;
      }
      .epz-select:hover {
        border-color: #94a3b8 !important;
      }
      .epz-select:focus {
        outline: none;
        border-color: #3b82f6 !important;
        box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.2);
      }
      .epz-card {
        background: white;
        border-radius: 14px;
        padding: 20px 24px;
        box-shadow: 0 8px 20px -5px rgba(0,0,0,0.05);
        border: 1px solid #f1f5f9;
        margin-top: 16px;
        position: relative;
        overflow: hidden;
      }
      .epz-card::after {
        content: '';
        position: absolute;
        top: 0; right: 0; width: 100px; height: 100px;
        background: radial-gradient(circle, rgba(59, 130, 246, 0.05) 0%, transparent 70%);
        pointer-events: none;
      }
      #epz-timer-container {
        cursor: pointer;
        user-select: none;
        position: relative;
        z-index: 10;
        transition: transform 0.15s ease, box-shadow 0.15s ease, filter 0.15s ease;
      }
      #epz-timer-container:hover {
        transform: translateY(-2px);
        filter: brightness(1.1);
        box-shadow: 0 6px 20px rgba(15, 23, 42, 0.55);
      }
      #epz-timer-container:active {
        transform: translateY(1px);
        box-shadow: 0 2px 8px rgba(15, 23, 42, 0.4);
      }
      #epz-timer-presets {
        position: relative;
        z-index: 10;
      }
      .epz-pill {
        padding: 8px 16px;
        border-radius: 20px;
        border: 2px solid #cbd5e1;
        background: white;
        color: #475569;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.2s;
        font-size: 0.95rem;
      }
      .epz-pill:hover {
        border-color: #3b82f6;
        color: #3b82f6;
      }
      .epz-pill.active {
        background: #3b82f6;
        color: white;
        border-color: #3b82f6;
      }
      .ocr-quote-green {
        background: #dcfce7;
        color: #14532d;
        padding: 1px 4px;
        border-radius: 3px;
        font-weight: 600;
      }
      .epz-tier-tabs {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
        margin-bottom: 14px;
        white-space: normal;
      }
      .epz-tier-btn {
        padding: 6px 13px;
        border-radius: 8px;
        border: 1.5px solid #86efac;
        background: #ffffff;
        color: #166534;
        font-weight: 700;
        font-size: 0.85rem;
        cursor: pointer;
        transition: all 0.15s ease;
      }
      .epz-tier-btn.active {
        background: #15803d;
        color: #ffffff;
        border-color: #15803d;
      }
    </style>
    
    <div class="epz-wrapper">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; gap: 14px; flex-wrap: wrap;">
        <div style="display: flex; align-items: baseline; gap: 14px; flex-wrap: wrap;">
          <h1 class="epz-title"><i class="fa-solid fa-pen-nib" style="color: #3b82f6;"></i> Exam Practice Zone</h1>
          <p style="color: #64748b; font-size: 0.95rem; margin: 0;">${examBank.length > 0 ? 'Select a question type or original Hub practice question to master.' : 'Download complete practice mock exams below.'}</p>
        </div>
        <button id="epz-back-btn" class="main-btn epz-btn" style="display: none; background: #f8fafc; color: #334155; border: 1px solid #cbd5e1; padding: 8px 16px; border-radius: 8px; font-weight: 600; font-size: 0.9rem;"><i class="fa-solid fa-arrow-left"></i> Change Question</button>
      </div>

      <div id="epz-controls" ${examBank.length === 0 ? 'style="display:none;"' : ''}>
        <div id="epz-aqa-p2b-skills-slot"></div>
        ${isOcrUnit ? `
        <!-- OCR J198 Practice Bank Banner -->
        <div style="background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%); border: 1.5px solid #bfdbfe; border-radius: 12px; padding: 10px 16px; margin-bottom: 12px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">
          <div style="display: flex; align-items: center; gap: 10px;">
            <div style="width: 32px; height: 32px; border-radius: 50%; background: #2563eb; color: white; display: flex; align-items: center; justify-content: center; font-size: 0.95rem; flex-shrink: 0;">
              <i class="fa-solid fa-landmark"></i>
            </div>
            <div>
              <div style="font-weight: 800; color: #1e3a8a; font-size: 0.9rem;">OCR GCSE Ancient History (J198) Practice Bank</div>
              <div style="font-size: 0.78rem; color: #1d4ed8;">Includes canonical lesson questions plus original Hub Exam-Style unseen passages, prescribed sources, and 3-band model answers.</div>
            </div>
          </div>
        </div>
        ` : `
        <!-- Topic Frequency Heatmap & Overdue Syllabus Radar Banner -->
        <div style="background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%); border: 1.5px solid #bfdbfe; border-radius: 12px; padding: 10px 16px; margin-bottom: 12px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">
          <div style="display: flex; align-items: center; gap: 10px;">
            <div style="width: 32px; height: 32px; border-radius: 50%; background: #2563eb; color: white; display: flex; align-items: center; justify-content: center; font-size: 0.95rem; flex-shrink: 0;">
              <i class="fa-solid fa-chart-line"></i>
            </div>
            <div>
              <div style="font-weight: 800; color: #1e3a8a; font-size: 0.9rem;">Topic Frequency Heatmap &amp; Overdue Syllabus Radar</div>
              <div style="font-size: 0.78rem; color: #1d4ed8;">Review factual syllabus coverage trends, spot overdue topics, and launch original Hub practice drills.</div>
            </div>
          </div>
          <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
            <button type="button" id="epz-btn-view-matrix" class="main-btn epz-btn" style="background: #1e40af; color: white; border: none; padding: 7px 14px; border-radius: 8px; font-weight: 700; font-size: 0.82rem; cursor: pointer; display: flex; align-items: center; gap: 6px;">
              <i class="fa-solid fa-table-cells"></i> Open Topic Frequency Radar
            </button>
          </div>
        </div>
        `}

        <div style="display: flex; flex-direction: column; gap: 12px; background: #f8fafc; padding: 14px 18px; border-radius: 12px; border: 1px solid #e2e8f0;">
          <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
            <label style="font-weight: 700; color: #1e293b; font-size: 0.82rem; text-transform: uppercase; letter-spacing: 0.5px; white-space: nowrap;">Question Type:</label>
            <div id="epz-type-pills" style="display: flex; gap: 8px; flex-wrap: wrap;">
              <button class="epz-pill active" data-type="all" style="padding: 6px 13px; font-size: 0.86rem;">📚 All Question Types</button>
              ${uniqueTypes.map((t) => `<button class="epz-pill" data-type="${t}" style="padding: 6px 13px; font-size: 0.86rem;">${formatExamTypeLabel(t)}</button>`).join('')}
            </div>
          </div>

          <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
            <select id="epz-specific-filter" class="epz-select" style="flex: 1 1 320px; min-width: 0; padding: 10px 14px; border-radius: 9px; border: 1.5px solid #cbd5e1; font-size: 0.96rem; background: #ffffff; color: #1e293b; cursor: pointer;">
              <option value="random">🎲 Random Question (From Filters Above)</option>
            </select>
            <button id="epz-generate-btn" class="main-btn epz-btn" style="background: linear-gradient(135deg, #3b82f6, #4f46e5); color: white; padding: 10px 22px; font-size: 0.98rem; flex-shrink: 0; border: none; border-radius: 9px; font-weight: 700; white-space: nowrap;">
              <i class="fa-solid fa-bolt"></i> Generate Question
            </button>
          </div>
        </div>
      </div>

      <div id="epz-question-display" style="display: none;" class="epz-card">
        
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 25px;">
          <div id="epz-q-meta" style="font-size: 0.95rem; font-weight: 800; color: #6366f1; text-transform: uppercase; letter-spacing: 1.5px; background: rgba(99, 102, 241, 0.1); padding: 6px 12px; border-radius: 8px;"></div>
          <div style="display: flex; flex-direction: column; align-items: flex-end; gap: 8px;">
            <div id="epz-timer-container" role="button" tabindex="0" title="Click to start/pause timer" style="display: flex; align-items: center; gap: 12px; background: linear-gradient(135deg, #0f172a, #1e293b); color: white; padding: 10px 20px; border-radius: 25px; font-family: 'Courier New', monospace; font-size: 1.4rem; font-weight: bold; box-shadow: 0 4px 15px rgba(15, 23, 42, 0.4); border: 1px solid rgba(255,255,255,0.1); cursor: pointer; user-select: none; position: relative; z-index: 10;">
              <i class="fa-solid fa-stopwatch" style="color: #38bdf8;"></i> <span id="epz-timer-display" style="letter-spacing: 2px;">00:00</span>
              <button type="button" id="epz-timer-toggle" style="background: rgba(255,255,255,0.15); border: none; color: white; cursor: pointer; padding: 6px 10px; border-radius: 50%; transition: background 0.2s;" title="Start/Pause timer"><i class="fa-solid fa-play"></i></button>
            </div>
            <div id="epz-timer-presets" style="display: flex; gap: 6px; font-size: 0.75rem; flex-wrap: wrap; justify-content: flex-end;">
              <button type="button" id="epz-btn-reset-q" style="background: #f1f5f9; color: #475569; border: 1px solid #cbd5e1; border-radius: 12px; padding: 2px 8px; cursor: pointer; font-weight: 600;" title="Reset timer to question marks">Question Tariff</button>
              <button type="button" id="epz-btn-add-5m" style="background: #f0fdf4; color: #166534; border: 1px solid #bbf7d0; border-radius: 12px; padding: 2px 8px; cursor: pointer; font-weight: 700;" title="Add 5 minutes extra time or planning time">+5m Extra</button>
              <button type="button" id="epz-btn-set-80m" style="background: #eff6ff; color: #1d4ed8; border: 1px solid #bfdbfe; border-radius: 12px; padding: 2px 8px; cursor: pointer; font-weight: 700;" title="${isOcrUnit ? 'Full 105m OCR J198 Paper (1h 45m)' : 'Full 80m Paper 1 Clock with 25m Section A Chime'}">${isOcrUnit ? '105m Paper' : '80m Exam'}</button>
              <button type="button" id="epz-btn-set-25m" style="background: #fef3c7; color: #b45309; border: 1px solid #fde68a; border-radius: 12px; padding: 2px 8px; cursor: pointer; font-weight: 600;" title="${isOcrUnit ? '60m Period Study (Section A)' : '25m Section A (Western Front)'}">${isOcrUnit ? '60m Period' : '25m Sec A'}</button>
              <button type="button" id="epz-btn-set-55m" style="background: #f3e8ff; color: #7e22ce; border: 1px solid #e9d5ff; border-radius: 12px; padding: 2px 8px; cursor: pointer; font-weight: 600;" title="${isOcrUnit ? '45m Depth Study' : '55m Section B (Thematic Study)'}">${isOcrUnit ? '45m Depth' : '55m Sec B'}</button>
            </div>
            <div id="epz-pacing-notice" style="display: none; font-size: 0.8rem; font-weight: 700; color: #b45309; background: #fef3c7; border: 1px solid #fde68a; padding: 4px 10px; border-radius: 6px; max-width: 320px; text-align: right;"></div>
          </div>
        </div>

        <h2 id="epz-q-text" style="font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); font-size: 2.2rem; color: #0f172a; margin-top: 0; line-height: 1.3; font-weight: 700;"></h2>
        <div id="epz-q-stimulus" style="font-size: 1.2rem; color: #475569; margin-top: 20px; font-style: italic; background: rgba(255,255,255,0.7); padding: 15px; border-radius: 8px; border-left: 4px solid #cbd5e1;"></div>
        
        <div id="epz-q-images" style="display: none; margin-top: 20px; display: flex; flex-wrap: wrap; gap: 10px;"></div>

        <div id="epz-followup-stems" style="display: none; margin-top: 20px; background: #f8fafc; border: 1.5px solid #cbd5e1; border-left: 5px solid #0d9488; border-radius: 10px; padding: 16px 20px;"></div>

        <div id="epz-q-provenance" style="display: none; margin-top: 15px; padding: 15px; background: #fef08a; border-left: 5px solid #ca8a04; color: #854d0e; font-size: 1.1rem; border-radius: 8px;"><i class="fa-solid fa-lightbulb"></i> <strong>PEE/PEEL Structure Strip &amp; Clues:</strong> <span id="epz-q-provenance-text"></span></div>

        <div style="margin-top: 35px; display: flex; gap: 15px; flex-wrap: wrap;">
          <button id="epz-hint-btn" class="main-btn epz-btn" style="display: none; background: linear-gradient(135deg, #f59e0b, #ea580c); color: white; padding: 12px 24px; font-size: 1.1rem; border: none; border-radius: 8px; font-weight: 600;"><i class="fa-solid fa-lightbulb"></i> PEE/PEEL Structure Strip</button>
          <button id="epz-wagoll-btn" class="main-btn epz-btn" style="display: none; background: linear-gradient(135deg, #10b981, #059669); color: white; padding: 12px 24px; font-size: 1.1rem; border: none; border-radius: 8px; font-weight: 600;"><i class="fa-solid fa-star"></i> Show Model Answer</button>
        </div>

        <div id="epz-hint-panel" style="display: none; margin-top: 25px; padding: 25px; background: linear-gradient(to right, #fffbeb, #fef3c7); border-left: 5px solid #f59e0b; border-radius: 0 12px 12px 0; font-size: 1.15rem; color: #92400e; box-shadow: 0 4px 6px -1px rgba(245, 158, 11, 0.1);"></div>
        <div id="epz-wagoll-panel" style="display: none; margin-top: 25px; padding: 30px; background: linear-gradient(to right, #ecfdf5, #d1fae5); border-left: 5px solid #10b981; border-radius: 0 12px 12px 0; font-size: 1.15rem; color: #065f46; line-height: 1.8; white-space: pre-wrap; box-shadow: 0 4px 6px -1px rgba(16, 185, 129, 0.1);"></div>

      </div>
      
    </div>
  `;

  // 3. Logic State
  let currentQuestion = null;
  let timerInterval = null;
  let timeLeft = 0;
  let initialTimeLeft = 0;
  let questionTariffSeconds = 0;
  let timerRunning = false;

  const playPacingChime = (freq = 659.25, duration = 1.0) => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.25, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      console.warn('Audio chime unavailable', e);
    }
  };

  const playDoublePacingChime = () => {
    playPacingChime(659.25, 0.7);
    setTimeout(() => playPacingChime(880, 1.2), 300);
  };

  // 4. Elements
  if (
    activeUnitIdForZone === 'aqa_elizabethan_england' ||
    activeUnitIdForZone === 'aqa_norman_england'
  ) {
    const p2bSlot = document.getElementById('epz-aqa-p2b-skills-slot');
    if (p2bSlot) {
      import('./aqa_paper2b_skills_lab.js')
        .then(({ mountAqaPaper2BSkillsLab }) => {
          if (p2bSlot.isConnected) mountAqaPaper2BSkillsLab(p2bSlot, activeUnitIdForZone);
        })
        .catch((err) => console.warn('AQA Paper 2B Skills Lab load failed:', err));
    }
  }
  let currentSelectedType = 'all';
  const typePills = document.getElementById('epz-type-pills');
  const specificFilter = document.getElementById('epz-specific-filter');
  const generateBtn = document.getElementById('epz-generate-btn');
  const backBtn = document.getElementById('epz-back-btn');
  const displayArea = document.getElementById('epz-question-display');

  const qMeta = document.getElementById('epz-q-meta');
  const qText = document.getElementById('epz-q-text');
  const qStimulus = document.getElementById('epz-q-stimulus');
  const qImages = document.getElementById('epz-q-images');
  const qFollowUpStems = document.getElementById('epz-followup-stems');
  const qProv = document.getElementById('epz-q-provenance');
  const qProvText = document.getElementById('epz-q-provenance-text');

  const renderEpzFollowUpStems = (qObj, stemText) => {
    if (!qFollowUpStems) return;
    const rawQ = String(stemText || qObj?.question || '').replace(/\*\*/g, '');
    const isFu =
      /\bfollow[\s-]+up\b/i.test(rawQ) ||
      /follow[_\s-]*up/i.test(String(qObj?.type || '')) ||
      /2\(b\)/i.test(String(qObj?.q_number || qObj?.tariff || ''));
    if (!isFu) {
      qFollowUpStems.style.display = 'none';
      qFollowUpStems.innerHTML = '';
      return;
    }
    const srcMatch =
      rawQ.match(/follow[\s-]+up\s+(Source\s+[A-Z0-9]+)/i) ||
      rawQ.match(/\b(Source\s+[A-Z0-9]+)\b/i);
    const srcLabel = srcMatch ? srcMatch[1] : 'the source';
    const rows = [
      {
        n: '1',
        label: `Detail in ${srcLabel} that I would follow up:`,
        ph: `Quote or select one specific detail from ${srcLabel} linked to the enquiry...`,
      },
      {
        n: '2',
        label: 'Question I would ask:',
        ph: 'Write a focused historical question directly arising from that detail...',
      },
      {
        n: '3',
        label: 'What type of source I could use:',
        ph: 'Name a specific contemporary primary record (e.g. RAMC ward log, battalion war diary)...',
      },
      {
        n: '4',
        label: 'How this might help answer my question:',
        ph: 'Explain specifically how that record would help answer your question...',
      },
    ];
    qFollowUpStems.innerHTML = `
      <div style="display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; margin-bottom: 10px; padding-bottom: 8px; border-bottom: 1px solid #e2e8f0;">
        <span style="font-size: 0.85rem; font-weight: 800; color: #0f766e; text-transform: uppercase; letter-spacing: 0.05em;">
          <i class="fa-solid fa-pen-to-square"></i> Paper 1 Q2(b) Follow-Up Answer Stems
        </span>
        <span style="font-size: 0.78rem; font-weight: 700; color: #0f766e; background: #ccfbf1; border: 1px solid #99f6e4; padding: 2px 10px; border-radius: 999px;">
          Complete all 4 stems before revealing Model Answer &bull; 1 mark each
        </span>
      </div>
      <div style="display: flex; flex-direction: column; gap: 10px;">
        ${rows
        .map(
          (r) => `
          <div style="display: grid; grid-template-columns: minmax(230px, 35%) 1fr; gap: 8px 14px; align-items: center;">
            <label style="font-size: 0.96rem; font-weight: 700; color: #0f172a;">
              <span style="display: inline-block; background: #0d9488; color: #ffffff; font-size: 0.75rem; font-weight: 800; padding: 2px 7px; border-radius: 4px; margin-right: 6px;">${r.n}</span>${r.label}
            </label>
            <input type="text" style="width: 100%; padding: 8px 12px; font-size: 0.95rem; background: #ffffff; border: 1.5px solid #cbd5e1; border-radius: 7px; color: #0f172a; box-sizing: border-box;" placeholder="${r.ph}" />
          </div>
        `,
        )
        .join('')}
      </div>
    `;
    qFollowUpStems.style.display = 'block';
  };

  const timerContainer = document.getElementById('epz-timer-container');
  const timerDisplay = document.getElementById('epz-timer-display');
  const timerToggle = document.getElementById('epz-timer-toggle');
  const pacingNotice = document.getElementById('epz-pacing-notice');
  const btnResetQ = document.getElementById('epz-btn-reset-q');
  const btnAdd5m = document.getElementById('epz-btn-add-5m');
  const btnSet80m = document.getElementById('epz-btn-set-80m');
  const btnSet25m = document.getElementById('epz-btn-set-25m');
  const btnSet55m = document.getElementById('epz-btn-set-55m');

  const hintBtn = document.getElementById('epz-hint-btn');
  const wagollBtn = document.getElementById('epz-wagoll-btn');
  const hintPanel = document.getElementById('epz-hint-panel');
  const wagollPanel = document.getElementById('epz-wagoll-panel');

  // Helpers
  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const updateTimerDisplay = () => {
    timerDisplay.textContent = formatTime(timeLeft);
    if (timeLeft <= 60) {
      timerDisplay.style.color = '#ef4444'; // Red for last minute
    } else {
      timerDisplay.style.color = 'white';
    }
  };

  const startTimer = () => {
    if (timerRunning) return;
    if (timeLeft <= 0) {
      timeLeft =
        questionTariffSeconds || (currentQuestion?.marks ? currentQuestion.marks * 90 : 360);
      initialTimeLeft = timeLeft;
      updateTimerDisplay();
    }
    timerRunning = true;
    if (timerToggle) {
      timerToggle.innerHTML = '<i class="fa-solid fa-pause"></i>';
      timerToggle.setAttribute('title', 'Pause timer');
    }
    if (timerContainer) {
      timerContainer.setAttribute('title', 'Click to pause timer');
    }
    timerInterval = setInterval(() => {
      if (timeLeft > 0) {
        timeLeft--;
        updateTimerDisplay();

        // 25-Minute pacing chime when counting down from 80m (4800s, 3300s left)
        if (initialTimeLeft === 4800 && timeLeft === 3300) {
          playDoublePacingChime();
          if (pacingNotice) {
            pacingNotice.innerHTML =
              '🔔 <strong>25 Mins Elapsed:</strong> Section A complete! Move to Section B (55m left).';
            pacingNotice.style.display = 'block';
          }
        }
      } else {
        playDoublePacingChime();
        stopTimer();
        if (pacingNotice) {
          pacingNotice.innerHTML = "⏰ <strong>Time's up!</strong> Pens down.";
          pacingNotice.style.display = 'block';
        }
        alert("Time's up! Pens down!");
      }
    }, 1000);
  };

  const stopTimer = () => {
    timerRunning = false;
    if (timerToggle) {
      timerToggle.innerHTML = '<i class="fa-solid fa-play"></i>';
      timerToggle.setAttribute('title', 'Start timer');
    }
    if (timerContainer) {
      timerContainer.setAttribute('title', 'Click to start timer');
    }
    clearInterval(timerInterval);
  };

  const setTimerDuration = (seconds) => {
    stopTimer();
    timeLeft = seconds;
    initialTimeLeft = seconds;
    if (pacingNotice) pacingNotice.style.display = 'none';
    updateTimerDisplay();
  };

  if (btnResetQ) {
    btnResetQ.addEventListener('click', () => {
      const targetUnit = initialQuestion?.unitId || window.currentUnitId || unitData.id || '';
      const defaultSeconds = currentQuestion?.marks
        ? getPacingMinutes(
          currentQuestion.marks,
          targetUnit,
          currentQuestion.type,
          currentQuestion.question,
        ) * 60
        : 600;
      setTimerDuration(questionTariffSeconds || defaultSeconds);
    });
  }
  if (btnAdd5m) {
    btnAdd5m.addEventListener('click', () => {
      timeLeft += 300;
      updateTimerDisplay();
    });
  }
  if (btnSet80m) {
    btnSet80m.addEventListener('click', () => setTimerDuration(isOcrUnit ? 6300 : 4800)); // 105m OCR / 80m Edexcel
  }
  if (btnSet25m) {
    btnSet25m.addEventListener('click', () => setTimerDuration(isOcrUnit ? 3600 : 1500)); // 60m Period / 25m Sec A
  }
  if (btnSet55m) {
    btnSet55m.addEventListener('click', () => setTimerDuration(isOcrUnit ? 2700 : 3300)); // 45m Depth / 55m Sec B
  }

  const populateSpecificQuestions = () => {
    const selectedType = currentSelectedType;
    let filteredBank = examBank;

    if (selectedType !== 'all') {
      filteredBank = filteredBank.filter((q) => q.type === selectedType);
    }

    // Preserve current selection if it still exists
    const currentVal = specificFilter.value;

    let html = '<option value="random">🎲 Random Question (From Filters Above)</option>';
    filteredBank.forEach((q) => {
      const originalIndex = examBank.indexOf(q);
      let typeIcon = '📄';
      let truncatedText = q.question.length > 75 ? q.question.substring(0, 75) + '...' : q.question;
      let prefix = q.ktPrefix ? `[${q.ktPrefix}] ` : '';
      html += `<option value="${originalIndex}">${typeIcon} ${prefix}${truncatedText}</option>`;
    });

    specificFilter.innerHTML = html;

    // Attempt to re-select
    if (currentVal !== 'random') {
      let optionExists = Array.from(specificFilter.options).some((opt) => opt.value === currentVal);
      if (optionExists) {
        specificFilter.value = currentVal;
      }
    }
  };

  // Interactions
  backBtn.addEventListener('click', () => {
    stopTimer();
    if (initialQuestion && initialQuestion.unitId && window.switchView) {
      window.switchView('mock-exams', initialQuestion.unitId);
      setTimeout(() => {
        const tabBtnTrend = document.getElementById('tab-btn-trend-radar');
        if (tabBtnTrend) {
          tabBtnTrend.click();
          if (initialQuestion.fromRadar) {
            setTimeout(() => {
              const radarTabBtn = document.querySelector('.etm-tab-btn[data-tab="radar"]');
              if (radarTabBtn) radarTabBtn.click();
            }, 100);
          }
        }
      }, 150);
    } else {
      const controls = document.getElementById('epz-controls');
      if (controls) controls.style.display = 'block';
      displayArea.style.display = 'none';
      backBtn.style.display = 'none';
    }
  });

  const handleTimerToggle = (e) => {
    if (e) e.stopPropagation();
    if (timerRunning) {
      stopTimer();
    } else {
      startTimer();
    }
  };

  if (timerContainer) {
    timerContainer.addEventListener('click', handleTimerToggle);
    timerContainer.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleTimerToggle();
      }
    });
  }

  if (timerToggle) {
    timerToggle.addEventListener('click', handleTimerToggle);
  }

  hintBtn.addEventListener('click', () => {
    hintPanel.style.display = hintPanel.style.display === 'none' ? 'block' : 'none';
  });

  wagollBtn.addEventListener('click', () => {
    wagollPanel.style.display = wagollPanel.style.display === 'none' ? 'block' : 'none';
  });

  const btnViewMatrix = document.getElementById('epz-btn-view-matrix');
  if (btnViewMatrix) {
    btnViewMatrix.addEventListener('click', () => {
      const currentUnit = window.currentUnitId || unitData.id || 'edexcel_medicine';
      if (window.switchView) {
        window.switchView('mock-exams', currentUnit);
        setTimeout(() => {
          const tabBtnTrend = document.getElementById('tab-btn-trend-radar');
          if (tabBtnTrend) tabBtnTrend.click();
        }, 150);
      }
    });
  }

  if (typePills) {
    typePills.addEventListener('click', (e) => {
      if (e.target.classList.contains('epz-pill')) {
        // Update active class
        Array.from(typePills.children).forEach((btn) => btn.classList.remove('active'));
        e.target.classList.add('active');
        // Update state and refresh
        currentSelectedType = e.target.getAttribute('data-type');
        populateSpecificQuestions();
      }
    });
  }

  generateBtn.addEventListener('click', () => {
    const selectedSpecific = specificFilter ? specificFilter.value : 'random';

    if (selectedSpecific !== 'random') {
      currentQuestion = examBank[parseInt(selectedSpecific)];
    } else {
      const selectedType = currentSelectedType;
      let filteredBank = examBank;

      if (selectedType !== 'all') {
        filteredBank = filteredBank.filter((q) => q.type === selectedType);
      }

      if (filteredBank.length === 0) {
        alert('No questions found for this filter.');
        return;
      }

      // Pick random
      const randIndex = Math.floor(Math.random() * filteredBank.length);
      currentQuestion = filteredBank[randIndex];
    }

    // Reset UI
    stopTimer();
    const controls = document.getElementById('epz-controls');
    if (controls) controls.style.display = 'none';
    displayArea.style.display = 'block';
    backBtn.style.display = 'block';
    backBtn.innerHTML = '<i class="fa-solid fa-arrow-left"></i> Change Question';
    hintPanel.style.display = 'none';
    wagollPanel.style.display = 'none';
    qImages.innerHTML = '';

    // Set Timer (approx 1.5 mins per mark)
    let marks =
      currentQuestion.marks || parseInt((currentQuestion.type || '0').replace(/[^0-9]/g, '')) || 0;
    let displayQText = currentQuestion.question || '';
    const isMultiPartFeatureQuestion =
      currentQuestion.type === 'features_6m' ||
      marks === 6 ||
      (/(?:^|[\s:])(?:1\s*)?\(a\)\s+(?!\/)/i.test(displayQText) &&
        /\s+(?:1\s*)?\(b\)\s+(?!\/)/i.test(displayQText));
    if (!isMultiPartFeatureQuestion) {
      if (/describe two features of/i.test(displayQText)) {
        displayQText = displayQText.replace(/describe two features of/i, 'Describe one feature of');
        marks = 2;
      } else if (/explain two consequences of/i.test(displayQText)) {
        displayQText = displayQText.replace(
          /explain two consequences of/i,
          'Explain one consequence of',
        );
        marks = 4;
      } else if (
        currentQuestion.type === 'consequence' ||
        /explain (?:one|two) consequence/i.test(displayQText)
      ) {
        marks = 4;
      } else if (
        currentQuestion.type === 'feature' ||
        /describe (?:one|two) feature/i.test(displayQText)
      ) {
        marks = 2;
      }
    }
    if (!marks) marks = 4;
    const curUnit = window.currentUnitId || unitData.id || '';
    const pacingMins = getPacingMinutes(marks, curUnit, currentQuestion.type, displayQText);
    questionTariffSeconds = pacingMins * 60;
    setTimerDuration(questionTariffSeconds);

    const extraTag = currentQuestion.isExtraMock
      ? ' &bull; <span style="background:#dbeafe; color:#1e40af; padding:2px 7px; border-radius:4px; font-size:0.78rem;">HUB UNSEEN PRACTICE</span>'
      : '';
    qMeta.innerHTML = `<i class="fa-solid fa-book-open"></i> ${currentQuestion.blockTitle} &bull; ${formatExamTypeLabel(currentQuestion.type || marks + '-mark')}${extraTag}`;
    qText.innerHTML = formatMultiPartExamStemHtml(displayQText, { mode: 'projector' });

    const isInterpQuestion =
      /interpretation/i.test(displayQText) ||
      /3\s*\(\s*[bcd]\s*\)/i.test(`${currentQuestion.qCode || ''} ${currentQuestion.type || ''} ${displayQText}`);

    if (isInterpQuestion && Array.isArray(currentQuestion.interpretations) && currentQuestion.interpretations.length > 0) {
      qStimulus.innerHTML = `<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 12px;">${currentQuestion.interpretations
        .slice(0, 2)
        .map((it, idx) => {
          const body = it.content || it.text || it.extract || '';
          const prov = it.provenance || it.attribution || it.title || `Interpretation ${idx + 1}`;
          const studioAttr = it.studio_audio
            ? ` data-studio-source-audio="${String(it.studio_audio).replace(/"/g, '&quot;')}" data-studio-voice-label="${String(it.studio_voice_label || 'Studio Historian').replace(/"/g, '&quot;')}"`
            : '';
          const voicePill = it.studio_audio && it.studio_voice_label
            ? `<span class="living-archive-voice-pill" style="font-size: 0.68rem; font-weight: 700; color: #0f766e; background: #f0fdfa; border: 1px solid #99f6e4; padding: 2px 7px; border-radius: 999px; white-space: nowrap;">${it.studio_voice_label}</span>`
            : '';
          return `<div class="archival-source-box"${studioAttr} style="background: #fffbeb; border: 1.5px solid #fcd34d; border-radius: 10px; padding: 12px 14px;">
            <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; border-bottom: 1px solid #fde68a; padding-bottom: 6px; margin-bottom: 8px;">
              <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
                <span style="background: #d97706; color: #ffffff; font-size: 0.70rem; font-weight: 800; padding: 2px 7px; border-radius: 4px; text-transform: uppercase;">INTERP ${idx + 1}</span>
                ${voicePill}
              </div>
              <div class="source-audio-bar"><button type="button" class="btn-read-aloud" onclick="window.readAloudText && window.readAloudText(this)" style="background: #ffffff; border: 1px solid #f59e0b; color: #92400e; border-radius: 6px; padding: 3px 9px; font-size: 0.76rem; font-weight: 700; cursor: pointer;"><i class="fa-solid fa-play"></i> Listen</button></div>
            </div>
            <div style="font-size: 0.82rem; font-style: italic; color: #78350f; margin-bottom: 6px; font-weight: 600;">${prov}</div>
            <div class="archival-source-body" style="font-family: Georgia, serif; font-size: 0.94rem; line-height: 1.55; color: #1e293b;">${body}</div>
          </div>`;
        })
        .join('')}</div>`;
      qStimulus.style.display = 'block';
    } else if (Array.isArray(currentQuestion.sources) && currentQuestion.sources.length > 0) {
      qStimulus.innerHTML = currentQuestion.sources
        .map((src) => {
          const heading = src.title || (src.letter ? `Source ${src.letter}` : 'Source');
          const prov = src.provenance
            ? `<div style="font-size: 0.85rem; color: #64748b; margin-bottom: 6px;">${src.provenance}</div>`
            : '';
          const body = src.content || src.text || '';
          return `<div style="font-style: normal; background: #fffbeb; border: 1.5px solid #fcd34d; border-radius: 10px; padding: 14px 16px; margin-bottom: 10px;">
            <div style="font-weight: 800; color: #92400e; margin-bottom: 4px;">${heading}</div>
            ${prov}
            <div style="font-family: Georgia, serif; font-size: 1rem; line-height: 1.6; color: #1e293b;">${body}</div>
          </div>`;
        })
        .join('');
      qStimulus.style.display = 'block';
    } else if (currentQuestion.stimulus) {
      if (Array.isArray(currentQuestion.stimulus)) {
        qStimulus.innerHTML = currentQuestion.stimulus
          .map((stim) => {
            if (typeof stim === 'string') return stim;
            if (typeof stim === 'object') {
              return `<div style="font-style: normal; background: #fffbeb; border: 1.5px solid #fcd34d; border-radius: 10px; padding: 14px 16px;">
                <div style="font-weight: 800; color: #92400e; margin-bottom: 4px;">${stim.title || 'Passage'}</div>
                <div style="font-family: Georgia, serif; font-size: 1rem; line-height: 1.6; color: #1e293b;">${stim.content || ''}</div>
              </div>`;
            }
            return '';
          })
          .join('<br>');
      } else {
        qStimulus.innerHTML = currentQuestion.stimulus;
      }
      qStimulus.style.display = 'block';
    } else {
      qStimulus.innerHTML = '';
      qStimulus.style.display = 'none';
    }

    // Handle images / sources
    if (currentQuestion.image) {
      qImages.style.display = 'flex';
      qImages.innerHTML += `<img src="${currentQuestion.image}" style="max-width: 100%; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">`;
    }

    renderEpzFollowUpStems(currentQuestion, displayQText);

    if (currentQuestion.provenance_clue) {
      qProvText.textContent = currentQuestion.provenance_clue;
      qProv.style.display = 'block';
    } else {
      qProv.style.display = 'none';
    }

    hintBtn.style.display = 'block';
    if (currentQuestion.structure_strip || currentQuestion.scaffolding) {
      let strip = currentQuestion.structure_strip || currentQuestion.scaffolding;
      let stripHtml = `<strong>PEE/PEEL Structure Strip &amp; Causal Connective Bank:</strong><br><br>`;
      if (typeof strip === 'string') {
        stripHtml += strip
          .replace(/\\n|\n/g, '<br>')
          .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
          .replace(/\*([^*]+)\*/g, '<em>$1</em>');
      } else if (Array.isArray(strip)) {
        stripHtml += `<ul style="padding-left: 20px;">${strip
          .map(
            (s) =>
              `<li>${String(s)
                .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                .replace(/\*([^*]+)\*/g, '<em>$1</em>')}</li>`,
          )
          .join('')}</ul>`;
      }
      hintPanel.innerHTML = stripHtml;
    } else {
      hintPanel.innerHTML = getStructureStrip(currentQuestion, marks, unitData ? unitData.id : '');
    }

    if (currentQuestion.model_tiers && Object.keys(currentQuestion.model_tiers).length > 0) {
      wagollBtn.style.display = 'block';
      const tierKeys = Object.keys(currentQuestion.model_tiers);
      const defaultKey = tierKeys[tierKeys.length - 1];
      const renderTier = (activeKey) => {
        const t = currentQuestion.model_tiers[activeKey];
        if (!t) return;
        const bodyHtml = String(t.text || '')
          .replace(/\\n|\n/g, '<br>')
          .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        const verdictHtml = t.verdict
          ? `<div style="margin-top: 14px; padding: 10px 14px; background: rgba(255,255,255,0.75); border-left: 4px solid #15803d; border-radius: 6px; font-size: 0.94rem; color: #14532d; white-space: normal;"><strong>Examiner Commentary:</strong> ${t.verdict}</div>`
          : '';
        wagollPanel.innerHTML = `
          <div class="epz-tier-tabs">
            ${tierKeys
              .map((k) => {
                const tk = currentQuestion.model_tiers[k];
                return `<button type="button" class="epz-tier-btn${k === activeKey ? ' active' : ''}" data-tier-key="${k}">${tk.title || k}</button>`;
              })
              .join('')}
          </div>
          <div style="font-size: 0.86rem; font-weight: 700; color: #166534; margin-bottom: 8px; white-space: normal;">${t.score ? `${t.score} &bull; ` : ''}${t.level || ''}</div>
          <div style="white-space: normal; line-height: 1.75;">${bodyHtml}</div>
          ${verdictHtml}
        `;
        wagollPanel.querySelectorAll('.epz-tier-btn').forEach((btn) => {
          btn.addEventListener('click', () => renderTier(btn.getAttribute('data-tier-key')));
        });
      };
      renderTier(defaultKey);
    } else if (currentQuestion.model_answer) {
      wagollBtn.style.display = 'block';
      let ans = currentQuestion.model_answer;
      if (Array.isArray(ans)) ans = ans.join('<br><br>');
      wagollPanel.innerHTML = ans
        .replace(/\\n|\n/g, '<br>')
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    } else {
      wagollBtn.style.display = 'none';
    }
  });

  // Render legacy assessments container correctly
  const assessmentsContainer = document.createElement('div');
  assessmentsContainer.id = 'legacy-assessments';

  if (hasAnyAssessments) {
    // Logic for legacy assessments could go here.
    // But since we are extracting ALL exam_practice into examBank,
    // it handles both workflows cleanly now.
  }

  // Initialize specific questions list on load
  populateSpecificQuestions();

  // 5. Pre-load Initial Question if provided (e.g. from Past Paper Matrix)
  if (initialQuestion) {
    const controls = document.getElementById('epz-controls');
    if (controls) controls.style.display = 'none';
    displayArea.style.display = 'block';
    backBtn.style.display = 'block';
    backBtn.innerHTML = initialQuestion.fromRadar
      ? '<i class="fa-solid fa-arrow-left"></i> Return to Overdue Radar'
      : '<i class="fa-solid fa-arrow-left"></i> Return to Question Matrix';

    let rawQuestionText = initialQuestion.question_text || initialQuestion.question || '';
    let marks = initialQuestion.tariff || initialQuestion.marks || 16;

    // Normalization for modern Edexcel specifications:
    if (/describe two features of/i.test(rawQuestionText)) {
      rawQuestionText = rawQuestionText.replace(
        /describe two features of/i,
        'Describe one feature of',
      );
      marks = 2;
    } else if (/explain two consequences of/i.test(rawQuestionText)) {
      rawQuestionText = rawQuestionText.replace(
        /explain two consequences of/i,
        'Explain one consequence of',
      );
      marks = 4;
    } else if (
      initialQuestion.type === 'consequence' ||
      /explain (?:one|two) consequence/i.test(rawQuestionText)
    ) {
      marks = 4;
    } else if (
      initialQuestion.type === 'feature' ||
      /describe (?:one|two) feature/i.test(rawQuestionText)
    ) {
      marks = 2;
    }

    currentQuestion = {
      ...initialQuestion,
      question: rawQuestionText,
      blockTitle:
        initialQuestion.blockTitle ||
        `Hub Exam-Style Practice ${initialQuestion.q_number || ''}`.trim(),
      type: initialQuestion.type || `${marks}-mark`,
      marks: marks,
      stimulus: initialQuestion.stimulus,
      model_answer: initialQuestion.indicative_content || initialQuestion.model_answer,
      pitfall_warning: initialQuestion.pitfall_warning,
      provenance_clue: initialQuestion.provenance_clue,
    };

    // Set Timer duration based on specification pacing
    const targetUnit = initialQuestion.unitId || window.currentUnitId || unitData.id || '';
    const pacingMins = getPacingMinutes(
      marks,
      targetUnit,
      currentQuestion.type,
      currentQuestion.question,
    );
    questionTariffSeconds = pacingMins * 60;
    setTimerDuration(questionTariffSeconds);

    if (initialQuestion.fromRadar) {
      qMeta.innerHTML = `<span style="display: inline-flex; align-items: center; gap: 6px; background: #fee2e2; color: #991b1b; border: 1px solid #fca5a5; padding: 3px 8px; border-radius: 4px; font-weight: 800; font-size: 0.8rem; margin-right: 8px;"><i class="fa-solid fa-fire"></i> TARGETED OVERDUE SPECIFICATION DRILL</span> <i class="fa-solid fa-stopwatch"></i> ${marks} Marks &bull; Allocated Time: ${pacingMins} Mins`;
    } else {
      qMeta.innerHTML = `<i class="fa-solid fa-graduation-cap"></i> Hub Exam-Style Practice &bull; ${initialQuestion.q_number ? initialQuestion.q_number + ' &bull; ' : ''}${marks} Marks (${pacingMins} Mins)`;
    }
    qText.textContent = currentQuestion.question;

    if (currentQuestion.stimulus) {
      if (Array.isArray(currentQuestion.stimulus)) {
        qStimulus.innerHTML =
          `<strong>Stimulus Provided in Exam:</strong><br>` +
          currentQuestion.stimulus
            .map((stim) => {
              if (typeof stim === 'string') return `&bull; ${stim}`;
              if (typeof stim === 'object') {
                return `<strong>${stim.title || ''}</strong><br>${stim.content || ''}`;
              }
              return '';
            })
            .join('<br>');
      } else {
        qStimulus.innerHTML =
          `<strong>Stimulus Provided in Exam:</strong><br>` + currentQuestion.stimulus;
      }
      qStimulus.style.display = 'block';
    } else {
      qStimulus.innerHTML = '';
      qStimulus.style.display = 'none';
    }

    renderEpzFollowUpStems(currentQuestion, currentQuestion.question);

    if (currentQuestion.pitfall_warning || currentQuestion.provenance_clue) {
      qProvText.innerHTML = `<strong>Pitfall Warning:</strong> ${currentQuestion.pitfall_warning || currentQuestion.provenance_clue}`;
      qProv.style.display = 'block';
    } else {
      qProv.style.display = 'none';
    }

    const stripHtml = getStructureStrip(currentQuestion, marks, initialQuestion.unitId || '');
    hintPanel.innerHTML = stripHtml;
    hintBtn.style.display = 'block';

    if (currentQuestion.model_answer) {
      wagollBtn.style.display = 'block';
      let ans = currentQuestion.model_answer;
      if (Array.isArray(ans)) {
        wagollPanel.innerHTML = `<strong>MARK SCHEME INDICATIVE CONTENT:</strong><br><br><ul style="padding-left: 20px; margin: 0; line-height: 1.6;">${ans
          .map(
            (pt) =>
              `<li style="margin-bottom: 8px;">${String(pt)
                .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                .replace(/\*([^*]+)\*/g, '<em>$1</em>')}</li>`,
          )
          .join('')}</ul>`;
      } else {
        wagollPanel.innerHTML =
          `<strong>MARK SCHEME INDICATIVE CONTENT:</strong><br><br>` +
          String(ans)
            .replace(/\\n|\n/g, '<br>')
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*([^*]+)\*/g, '<em>$1</em>');
      }
    } else {
      wagollBtn.style.display = 'none';
    }
  }

  // Render Mock Exams Section (Staff Mode / allowlisted units only — silently hidden for public pupils)
  const activeMockCheckUnitId = String(unitData.id || window.currentUnitId || '');
  if (unitData.mock_exams && unitData.mock_exams.length > 0 && canAccessUnitPdfs(activeMockCheckUnitId)) {
    const activeMockUnitId = String(unitData.id || window.currentUnitId || '');
    const isAqaMocks = activeMockUnitId.startsWith('aqa_');
    const isOcrMocks = activeMockUnitId.startsWith('ocr_');
    const isCieMocks = activeMockUnitId.startsWith('cie_');
    const isIgcseEdexcelMocks = activeMockUnitId.startsWith('igcse_edexcel_');
    const mockBoardHeader = isCieMocks
      ? 'INDEPENDENT PRACTICE PAPERS FOR CAMBRIDGE IGCSE HISTORY (0470/0977) &bull; NOT ENDORSED BY CAMBRIDGE INTERNATIONAL'
      : isIgcseEdexcelMocks
        ? 'INDEPENDENT PRACTICE PAPERS FOR PEARSON EDEXCEL INTERNATIONAL GCSE (4HI1) &bull; NOT ENDORSED BY PEARSON'
        : isAqaMocks
          ? 'INDEPENDENT PRACTICE PAPERS FOR AQA GCSE (9–1) HISTORY (8145) &bull; NOT ENDORSED BY AQA'
          : isOcrMocks
            ? 'INDEPENDENT PRACTICE PAPERS FOR OCR GCSE (9–1) ANCIENT HISTORY (J198) &bull; NOT ENDORSED BY OCR'
            : 'INDEPENDENT PRACTICE PAPERS FOR PEARSON EDEXCEL GCSE (9–1) HISTORY (1HI0) &bull; NOT ENDORSED BY PEARSON';
    const mocksHtml = `
      <div style="margin-top: 50px; background: #ffffff; padding: 28px; border-radius: 4px; border: 2px solid #000000; box-shadow: 0 4px 6px rgba(0,0,0,0.05);">
        <div style="border-bottom: 2px solid #000000; padding-bottom: 12px; margin-bottom: 20px;">
          <div style="font-size: 0.75rem; font-weight: 800; letter-spacing: 1.5px; text-transform: uppercase; color: #000000;">
            ${mockBoardHeader}
          </div>
          <h2 style="font-family: 'Outfit', sans-serif; font-size: 1.8rem; font-weight: 900; color: #000000; margin: 4px 0 0 0;">
            Printable Mock Examination Papers
          </h2>
        </div>
        <p style="color: #111827; font-size: 1rem; margin-bottom: 24px; line-height: 1.5;">Original exam-style practice papers authored by HistoryStep, featuring source booklets, question papers, and teacher mark schemes for timed conditions. Independent material — not affiliated with or endorsed by Pearson Education Ltd, AQA, OCR, or Cambridge International Education.</p>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 20px;">
          ${unitData.mock_exams
        .map(
          (mock) => `
            <div style="border: 2px solid #000000; border-radius: 4px; padding: 20px; background: #ffffff; display: flex; flex-direction: column; justify-content: space-between; gap: 14px;">
              <div>
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                  <span style="font-size: 0.7rem; font-weight: 800; background: #000000; color: #ffffff; padding: 2px 7px; border-radius: 2px; text-transform: uppercase;">
                    INDEPENDENT PRACTICE PAPER
                  </span>
                  <span style="font-size: 0.8rem; font-weight: 800; color: #000000;">
                    ${mock.paper_reference || (isCieMocks ? '0470/0977' : isIgcseEdexcelMocks ? '4HI1' : isAqaMocks ? '8145' : isOcrMocks ? 'J198' : '1HI0')}
                  </span>
                </div>
                <h3 style="margin: 0 0 10px 0; color: #000000; font-size: 1.2rem; font-weight: 800; font-family: 'Outfit', sans-serif;">${mock.title}</h3>
                ${mock.paper_reference || mock.time_minutes
              ? `<div style="background: #f4f4f5; border: 1px solid #d1d5db; border-radius: 3px; padding: 8px 12px; font-size: 0.82rem; color: #000000; margin-bottom: 15px; font-weight: 600; display: flex; justify-content: space-between;">
                  <span><strong>Time:</strong> ${mock.time_minutes || (isAqaMocks ? 60 : 80)} mins</span>
                  <span><strong>Marks:</strong> ${mock.total_marks || (isAqaMocks ? 44 : 52)} marks</span>
                </div>`
              : ''
            }
              </div>
              <div style="display: flex; flex-direction: column; gap: 8px;">
                ${(() => {
                  const epzUnitId = unitData.id || window.currentUnitId || '';
                  const resolveEpzLink = (raw) => {
                    if (!raw) return '';
                    const s = String(raw).trim();
                    if (s.startsWith('/pdfs/') || s.startsWith('pdfs/')) {
                      return resolvePdfUrl(s.startsWith('/') ? s : `/${s}`);
                    }
                    if (/\.html(\?|$)/i.test(s)) {
                      const clean = s.split('?')[0].split('#')[0];
                      const base = clean.split('/').pop().replace(/\.html$/i, '');
                      const miniMatch = base.match(/^eee_workbook_minimock_kt([123])_mark_scheme$/i);
                      if (miniMatch) {
                        const ktMsPdf = `/pdfs/eee_pupil_workbook_KT${miniMatch[1]}_markscheme.pdf`;
                        if (isVerifiedPdf(ktMsPdf)) return resolvePdfUrl(ktMsPdf);
                      }
                      const altUnit = epzUnitId === 'gcse_cold_war' ? 'cold_war' : epzUnitId;
                      const pdfCandidates = [
                        `/pdfs/mocks/${epzUnitId}/${base}.pdf`,
                        `/pdfs/mocks/${altUnit}/${base}.pdf`,
                        `/pdfs/${base}.pdf`,
                        `/pdfs/${epzUnitId}_${base}.pdf`,
                      ];
                      for (const cand of pdfCandidates) {
                        if (isVerifiedPdf(cand)) return resolvePdfUrl(cand);
                      }
                    }
                    if (s.startsWith('units/')) return `/${s}`;
                    return s;
                  };
                  const rawPaper =
                    mock.paper_pdf_url ||
                    mock.url ||
                    `/units/${epzUnitId}/${mock.id}.html`;
                  const paperHref = resolveEpzLink(rawPaper);
                  const isPdfLink = Boolean(mock.paper_pdf_url) || /\.pdf(\?|$)/i.test(paperHref);
                  const modelHref = resolveEpzLink(mock.model_answers_pdf_url || '');
                  const rawMs = mock.mark_scheme_pdf_url || mock.mark_scheme_url || mock.markscheme_url || '';
                  const rawPaperIsPdfOnly = /\.pdf(\?|$)/i.test(String(rawPaper || ''));
                  const defaultMsPath = rawPaperIsPdfOnly
                    ? ''
                    : `/units/${epzUnitId}/${mock.id}_mark_scheme.html`;
                  const msHref = resolveEpzLink(rawMs || defaultMsPath);
                  const hasVerifiedMs = Boolean(
                    msHref &&
                      (/\.pdf(\?|$)/i.test(msHref) ||
                        /^\/units\/eee\/eee_workbook_minimock_kt[123]\.html$/i.test(msHref)),
                  );
                  const hasMsLink = Boolean(
                    isStaffModeActive() &&
                      hasVerifiedMs &&
                      (rawMs ||
                        mock.has_mark_scheme ||
                        (mock.section_b &&
                          mock.section_b.questions &&
                          mock.section_b.questions.some(
                            (q) =>
                              q.model_answer ||
                              (q.type === 'either_or' && (q.q5?.model_answer || q.q6?.model_answer)),
                          )) ||
                        (mock.questions &&
                          mock.questions.some(
                            (q) =>
                              q.model_answer ||
                              (q.type === 'essay_choice' && q.options?.some((opt) => opt.model_answer)),
                          ))),
                  );
                  return `
                <a href="${paperHref}" target="_blank" rel="noopener" style="display: block; text-align: center; text-decoration: none; background: #000000; color: #ffffff; border: 2px solid #000000; padding: 11px 16px; font-size: 0.9rem; border-radius: 4px; font-weight: 800; transition: background 0.15s ease;">
                  ${isPdfLink ? 'Exam Paper PDF' : 'Open Question Paper'}
                </a>
                ${
                  modelHref
                    ? `
                <a href="${modelHref}" target="_blank" rel="noopener" style="display: block; text-align: center; text-decoration: none; background: #ecfdf5; color: #065f46; border: 2px solid #059669; padding: 9px 16px; font-size: 0.88rem; border-radius: 4px; font-weight: 800; transition: background 0.15s ease;">
                  Model Answers PDF
                </a>
                `
                    : ''
                }
                ${
                  !modelHref && hasMsLink
                    ? `
                <a href="${msHref}" target="_blank" rel="noopener" style="display: block; text-align: center; text-decoration: none; background: #ffffff; color: #000000; border: 2px solid #000000; padding: 9px 16px; font-size: 0.88rem; border-radius: 4px; font-weight: 800; transition: background 0.15s ease;">
                  Teacher Mark Scheme
                </a>
                `
                    : ''
                }`;
                })()}
              </div>
            </div>
          `,
        )
        .join('')}
        </div>
      </div>
    `;

    const wrapper = container.querySelector('.epz-wrapper');
    if (wrapper) {
      wrapper.insertAdjacentHTML('beforeend', mocksHtml);
    }
  }
}
