/**
 * Zero-I/O ESM mirror of the Examiner Calibration Memory Bank
 * (`data/calibration/examiner_memory_bank.json`) for Cloudflare Workers and Node.
 * Covers Edexcel 1HI0, AQA 8145, and OCR J198 Ancient History.
 *
 * Strictly generic exam-board methodology & coaching heuristics.
 * Zero live exam paper text, candidate script quotes, or personal details.
 */

export const EXAMINER_CALIBRATION_BANK = {
  schemaVersion: 4,
  universalRules: {
    zeroAiSheen:
      'Use natural, direct British Year 11 pupil English. Avoid academic or LLM thesaurus phrasing such as "etiology", "manifestations", "overarching framework", "hegemony", "paradigm", or "top-down relationship".',
    positiveMarking:
      'Always praise accurate historical knowledge and valid reasoning first before suggesting one achievable next step.',
  },
  stems: {
    edexcel_feature_2: {
      appliesTo: ['Edexcel Paper 1 Q1a/1b', 'Edexcel Paper 2B Q1'],
      wordBudget: { low: [10, 22], top: [22, 38], combinedPairTop: [50, 75] },
      coachingNotes:
        'Guide the pupil to name one clear feature and pair it with one specific supplementary detail (name, date, place, or fact) inside the exact period or site. Keep it concise without padding.',
    },
    edexcel_followup_4: {
      appliesTo: ['Edexcel Paper 1 Q2b'],
      wordBudget: { low: [15, 32], mid: [35, 60], top: [65, 115] },
      coachingNotes:
        'Check four linked steps: (a) a concrete detail from source content rather than provenance, (b) a question tied to the wider enquiry in the prompt, (c) a specific already-existing historical archive or record (never generic records or conducting a modern interview), and (d) how the data in that record answers the question.',
    },
    edexcel_comparison_4: {
      appliesTo: ['Edexcel Paper 1 Q3'],
      wordBudget: { low: [15, 30], mid: [30, 52], top: [65, 95] },
      coachingNotes:
        'Guide the pupil to state one clear similarity or difference directly and support BOTH named time periods with specific historical facts. One well-developed comparison is all that is needed.',
    },
    edexcel_consequence_4: {
      appliesTo: ['Edexcel Paper 2P Q1a/1b'],
      wordBudget: { low: [14, 25], mid: [25, 45], top: [48, 75] },
      coachingNotes:
        'Keep the focus strictly on what happened AFTER and AS A RESULT of the event (never causes or later unrelated decades). Coach one clear consequence with an explicit link ("this meant that", "this led to") and specific supporting facts.',
    },
    edexcel_inference_4: {
      appliesTo: ['Edexcel Paper 3 Q1'],
      wordBudget: { low: [15, 30], mid: [30, 52], top: [55, 90] },
      coachingNotes:
        'Encourage deductions written in the pupil own words backed by short quotes or visual details from the source. Remind them not to simply copy or paraphrase the text, and do not ask for external own knowledge or provenance.',
    },
    edexcel_interp_diff_4: {
      appliesTo: ['Edexcel Paper 3 Q3b'],
      wordBudget: { low: [15, 32], mid: [35, 55], top: [65, 100] },
      coachingNotes:
        'Focus strictly on the two Interpretations (never the primary sources). Coach the pupil to define the overarching difference in view or emphasis between both extracts and back it up with a short detail from each. Never ask for provenance or own knowledge.',
    },
    edexcel_interp_why_4: {
      appliesTo: ['Edexcel Paper 3 Q3c'],
      wordBudget: { low: [15, 32], mid: [35, 55], top: [70, 105] },
      coachingNotes:
        'Coach the pupil to explain why the historians reached different views by linking concrete details from the two primary sources to the arguments in each interpretation (or contrasting their focus). Never encourage guessing author bias, date, or nationality.',
    },
    edexcel_utility_8: {
      appliesTo: ['Edexcel Paper 1 Q2a', 'Edexcel Paper 3 Q3a'],
      wordBudget: { low: [45, 75], mid: [115, 160], top: [210, 265] },
      coachingNotes:
        'Treat each source in its own balanced paragraph combining content, contextual knowledge, and ONE specific provenance angle actively explaining how it helps or limits the exact enquiry. NEVER ask the pupil to compare the sources or write a conclusion saying which source is more useful.',
    },
    edexcel_narrative_8: {
      appliesTo: ['Edexcel Paper 2P Q2'],
      wordBudget: { low: [45, 75], mid: [115, 160], top: [210, 275] },
      coachingNotes:
        'Coach a clear chronological sequence inside the prompt dates (beginning, turning point, outcome) covering at least three aspects of content with natural cause-and-effect links ("this meant", "as a result", "the final straw was"). Keep it in third-person historical prose, never diary style.',
    },
    edexcel_importance_8: {
      appliesTo: ['Edexcel Paper 2P Q3'],
      wordBudget: { low: [45, 75], mid: [105, 145], top: [185, 240] },
      coachingNotes:
        'Keep the focus on what difference the named person or event made for the second half of the question rather than drifting into a chronological story. Nudge the pupil to close each paragraph by linking directly back to that second half.',
    },
    edexcel_12m_explain: {
      appliesTo: ['Edexcel Paper 1 Q4', 'Edexcel Paper 2B Q2', 'Edexcel Paper 3 Q2'],
      wordBudget: { low: [55, 95], mid: [165, 230], top: [250, 310] },
      coachingNotes:
        'Guide the pupil toward three developed PEEL paragraphs covering three distinct aspects of content (nudging for one own-knowledge factor if they only used the two printed bullet points). Coach the PEEL Bookend technique: mirror key question words at the start of each paragraph and wrap up each paragraph with a clear "Therefore..." link reusing the exact question wording. Never ask for a separate fourth conclusion paragraph.',
    },
    edexcel_16m_agree: {
      appliesTo: ['Edexcel Paper 1 Q5/6', 'Edexcel Paper 2B Q3/4'],
      wordBudget: { low: [60, 100], mid: [180, 250], top: [330, 410] },
      coachingNotes:
        'Credit distinct historical aspects positively even if written inside the same paragraph, while gently encouraging the pupil to give each distinct aspect its own clear paragraph (three or more aspects total) with wrap-up links and sustained judgement criteria (such as ordinary people versus rulers, or short-term versus long-term impact) carried from start to finish.',
    },
    edexcel_interp_verdict_16: {
      appliesTo: ['Edexcel Paper 3 Q3d'],
      wordBudget: { low: [65, 105], mid: [190, 260], top: [350, 430] },
      coachingNotes:
        'Coach the pupil to evaluate BOTH interpretations against precise contextual knowledge (anchoring on the view named in the prompt while testing the other side) and add one or two plain-English observations on HOW each historian conveys their view (their tone, emphasis, or choice of details). Do not treat interpretations as primary sources.',
    },
  },
  aqaStems: {
    aqa_interp_diff_4: {
      appliesTo: ['AQA Paper 1A Q1'],
      wordBudget: { low: [20, 35], mid: [35, 50], top: [50, 70] },
      coachingNotes:
        'Keep the focus strictly on WHAT the two interpretations say differently. Coach one tight paragraph contrasting their overall viewpoints using a short detail from each. Never ask for provenance on this question.',
    },
    aqa_interp_why_4: {
      appliesTo: ['AQA Paper 1A Q2'],
      wordBudget: { low: [20, 35], mid: [35, 50], top: [50, 70] },
      coachingNotes:
        'Coach the pupil to explain WHY the two authors hold different views based on their specific backgrounds, dates, audiences, or purposes—linking each origin directly to their viewpoint rather than repeating content differences.',
    },
    aqa_interp_convincing_8: {
      appliesTo: ['AQA Paper 1A Q3'],
      wordBudget: { low: [40, 70], mid: [80, 120], top: [120, 150] },
      coachingNotes:
        'Coach the pupil to test BOTH interpretations against exact contextual knowledge and explain how the two views fit together (such as covering different groups or phases) to reach a sustained judgement. Never ask for provenance on this question.',
    },
    aqa_describe_4: {
      appliesTo: ['AQA Paper 1A Q4'],
      wordBudget: { low: [20, 40], mid: [40, 60], top: [60, 80] },
      coachingNotes:
        'Guide the pupil to cover TWO distinct problems or features clearly in two short mini-paragraphs, adding exact supporting facts showing how each mattered.',
    },
    aqa_in_what_ways_8: {
      appliesTo: ['AQA Paper 1A Q5'],
      wordBudget: { low: [45, 80], mid: [90, 130], top: [130, 170] },
      coachingNotes:
        'Keep the focus strictly on HOW lives were affected across two or more distinct areas (never causes), staying inside the question dates and noting how impact varied across groups or over time.',
    },
    aqa_two_bullets_12: {
      appliesTo: ['AQA Paper 1A Q6'],
      wordBudget: { low: [70, 130], mid: [140, 210], top: [210, 280] },
      coachingNotes:
        'Guide the pupil to evaluate BOTH printed bullet points in depth, compare them directly, and analyse how they connected to reach a sustained judgement—avoiding a repetitive recap ending.',
    },
    aqa_source_know_4: {
      appliesTo: ['AQA Paper 1B Q1'],
      wordBudget: { low: [20, 35], mid: [35, 50], top: [50, 70] },
      coachingNotes:
        'Coach one crisp paragraph picking a clear detail from the source and connecting its content and/or provenance directly to exact contextual knowledge to prove the stance.',
    },
    aqa_utility_12: {
      appliesTo: ['AQA Paper 1B Q2'],
      wordBudget: { low: [50, 100], mid: [110, 160], top: [160, 200] },
      coachingNotes:
        'Guide the pupil to evaluate BOTH Sources B and C positively on content, contextual knowledge, and specific provenance/motive—then add a short closing evaluation of how both sources work together as a pair.',
    },
    aqa_account_8: {
      appliesTo: ['AQA Paper 1B Q3', 'AQA Paper 2B Q3'],
      wordBudget: { low: [40, 75], mid: [80, 120], top: [120, 150] },
      coachingNotes:
        'Coach an analytical causal sequence across two or more linked chronological stages, showing how the opening trigger directly escalated into a wider crisis or shift in the period.',
    },
    aqa_essay_16_spag: {
      appliesTo: ['AQA Paper 1B Q4'],
      wordBudget: { low: [90, 180], mid: [200, 300], top: [300, 380] },
      coachingNotes:
        'Guide the pupil to weigh the stated factor against alternative factors, show how causes overlapped or triggered one another, and reach a sustained judgement with accurate specialist terms.',
    },
    aqa_utility_8: {
      appliesTo: ['AQA Paper 2A Q1'],
      wordBudget: { low: [35, 65], mid: [70, 105], top: [100, 140] },
      coachingNotes:
        'Coach two balanced paragraphs combining source content and wider contextual knowledge with specific provenance (creator, date, real purpose/audience) to reach a balanced judgement on usefulness.',
    },
    aqa_significance_8: {
      appliesTo: ['AQA Paper 2A Q2'],
      wordBudget: { low: [40, 75], mid: [80, 120], top: [120, 150] },
      coachingNotes:
        'Keep the focus heavily analytical rather than biographical storytelling: coach both immediate short-term turning-point impact and longer-term legacy across other areas of medicine.',
    },
    aqa_compare_8: {
      appliesTo: ['AQA Paper 2A Q3'],
      wordBudget: { low: [40, 75], mid: [80, 120], top: [120, 150] },
      coachingNotes:
        'Guide the pupil to write two clearly signposted comparative paragraphs, each pairing both named eras side-by-side on a shared theme and adding one sentence explaining why that pattern existed in broader historical context.',
    },
    aqa_factors_16_spag: {
      appliesTo: ['AQA Paper 2A Q4'],
      wordBudget: { low: [90, 180], mid: [200, 300], top: [300, 380] },
      coachingNotes:
        'Coach the pupil to compare the stated factor against at least one rival factor across two or more historical eras, weaving how those factors interacted throughout the essay rather than saving links for the end.',
    },
    aqa_interpretation_8: {
      appliesTo: ['AQA Paper 2B Q1'],
      wordBudget: { low: [35, 65], mid: [70, 105], top: [100, 140] },
      coachingNotes:
        'Coach the pupil to test two or more claims from the interpretation using exact contextual knowledge (showing both what is convincing and what is overstated or missed) to reach a clear verdict. Never ask for provenance here.',
    },
    aqa_importance_8: {
      appliesTo: ['AQA Paper 2B Q2'],
      wordBudget: { low: [40, 75], mid: [80, 120], top: [120, 150] },
      coachingNotes:
        'Keep the focus strictly on consequences (what difference it made to royal power, religion, or society) across two or more points linked to the wider reign—not pure description.',
    },
    aqa_historic_env_16: {
      appliesTo: ['AQA Paper 2B Q4'],
      wordBudget: { low: [90, 180], mid: [190, 290], top: [290, 370] },
      coachingNotes:
        'Guide the pupil to weave specific features of the named Historic Environment site (design, location, function, people connected) directly into each factor paragraph, building a sustained judgement from those points.',
    },
  },
  ocrStems: {
    ocr_discrete_4: {
      appliesTo: ['OCR J198 Period Study Q1(a)-(c)'],
      wordBudget: { low: [5, 15], mid: [15, 25], top: [20, 45] },
      coachingNotes:
        'Guide the pupil to give crisp, exact ancient names, numbers, or BC dates matching what is asked and stop once each verified fact is stated — adding extra uncertain guesses can cancel out an accurate point.',
    },
    ocr_outline_6: {
      appliesTo: ['OCR J198 Period Study Q2'],
      wordBudget: { low: [25, 55], mid: [60, 85], top: [90, 120] },
      coachingNotes:
        'Keep the answer in continuous prose (never bullet points) covering three distinct, relevant ancient features with concrete supporting detail linked directly to the focus of the question. Do not ask for source evaluation.',
    },
    ocr_passage_10: {
      appliesTo: ['OCR J198 Period Study Q3'],
      wordBudget: { low: [50, 90], mid: [100, 140], top: [150, 190] },
      coachingNotes:
        'Coach three integrated paragraphs pulling short quotes from the start, middle, and end of Passage A and expanding each inference directly with exact contextual own knowledge. Never ask for reliability or provenance evaluation on Period Study Q3.',
    },
    ocr_passage_15: {
      appliesTo: ['OCR J198 Period Study Q4'],
      wordBudget: { low: [80, 140], mid: [150, 210], top: [220, 280] },
      coachingNotes:
        'Guide three thematic analytical paragraphs integrating start, middle, and end details from Passage A with exact own knowledge and explicit mini-judgements on the second-order concept (similarity, difference, change, or cause) plus a short overall verdict. Never ask to evaluate source reliability on Period Study Q4.',
    },
    ocr_period_essay_20: {
      appliesTo: ['OCR J198 Period Study Q5* (+5 SPaG)'],
      wordBudget: { low: [100, 200], mid: [220, 310], top: [320, 420] },
      coachingNotes:
        'Coach a clear opening defining judgement criteria, three balanced thematic paragraphs comparing rulers or phases with exact evidence on both sides, and a brief closing verdict. Encourage careful spelling of key names such as Herodotus, Cambyses, Xerxes, or plebeians.',
    },
    ocr_discrete_5: {
      appliesTo: ['OCR J198 Depth Study Q6/11/16'],
      wordBudget: { low: [10, 20], mid: [20, 35], top: [25, 55] },
      coachingNotes:
        'Guide the pupil to write one exact, verified ancient detail for each point needed and stop cleanly without guessing extra uncertain facts.',
    },
    ocr_source_learn_5: {
      appliesTo: ['OCR J198 Depth Study Q7/12/17'],
      wordBudget: { low: [25, 45], mid: [50, 70], top: [75, 100] },
      coachingNotes:
        'Coach two or three clear historical inferences drawn from different parts of the passage or artefact rather than describing what is on the surface. Do not ask for source reliability here.',
    },
    ocr_source_accuracy_5: {
      appliesTo: ['OCR J198 Depth Study Q8/13/18'],
      wordBudget: { low: [25, 50], mid: [55, 80], top: [85, 115] },
      coachingNotes:
        'Coach a balanced evaluation weighing both strengths and limitations by connecting specific source details to its genre, date, audience, and purpose alongside another prescribed ancient source — steering clear of blanket claims like "Augustan propaganda" or "everyone was biased".',
    },
    ocr_depth_explain_10: {
      appliesTo: ['OCR J198 Depth Study Q9/14/19'],
      wordBudget: { low: [50, 90], mid: [100, 140], top: [150, 190] },
      coachingNotes:
        'Coach three focused analytical paragraphs directly answering why or how the historical issue happened using exact evidence — keeping it purely historical with zero source reliability commentary.',
    },
    ocr_depth_essay_20: {
      appliesTo: ['OCR J198 Depth Study Q10/15/20*'],
      wordBudget: { low: [100, 190], mid: [200, 290], top: [300, 400] },
      coachingNotes:
        'Guide three balanced thematic paragraphs weaving exact factual knowledge, analytical judgement, AND contextual evaluation comparing at least two prescribed ancient sources (genre, date, and political purpose) inside every paragraph — not bolted on at the end.',
    },
  },
  ks3Stems: {
    ks3_two_features: {
      appliesTo: ['KS3 Key Feature / Two Key Features (5 mins)'],
      wordBudget: { low: [20, 40], mid: [40, 60], top: [55, 85] },
      coachingNotes:
        'Guide the pupil to name two clear features (or one if only one is asked) and pair each one with a specific historical fact from the lesson, keeping sentences short and clear.',
    },
    ks3_short_explain: {
      appliesTo: ['KS3 Short Explanation / 1 PEEL / Short Comparison (5 mins)'],
      wordBudget: { low: [25, 45], mid: [45, 70], top: [65, 100] },
      coachingNotes:
        'Coach one crisp PEEL paragraph: make one clear point, back it up with a specific named fact or date from the lesson, and end with one sentence linking directly back to the question.',
    },
    ks3_source_interp: {
      appliesTo: ['KS3 Source Enquiry / Historical Interpretations (5-10 mins)'],
      wordBudget: { low: [30, 55], mid: [55, 85], top: [80, 130] },
      coachingNotes:
        'Help the pupil pick a short quote or specific detail from the source or both historians and explain what it shows using concrete knowledge from the lesson in plain English.',
    },
    ks3_narrative: {
      appliesTo: ['KS3 Chronological Narrative (3 Short Paragraphs, 10 mins)'],
      wordBudget: { low: [45, 95], mid: [80, 140], top: [115, 185] },
      coachingNotes:
        'Guide three short paragraphs in time order — beginning, turning point, and outcome — using simple linking phrases like "This led to" and "As a result" rather than complex academic phrasing.',
    },
    ks3_causal_explain: {
      appliesTo: ['KS3 Causal Explanation (2 PEEL Paragraphs, 12 mins)'],
      wordBudget: { low: [45, 95], mid: [80, 135], top: [110, 180] },
      coachingNotes:
        'Coach two clear PEEL paragraphs, each focused on one distinct reason with specific lesson facts and ending with a "Therefore..." sentence that mirrors the exact question wording.',
    },
    ks3_judgement_essay: {
      appliesTo: ['KS3 Judgement / Evaluative Essay (12-15 mins)'],
      wordBudget: { low: [60, 100], mid: [105, 150], top: [145, 210] },
      coachingNotes:
        'Help the pupil set out one strong paragraph agreeing with the statement, one paragraph showing the other side with specific facts, and a short final judgement weighing both.',
    },
  },
};

export function detectKs3Stem(payload) {
  if (!payload || payload.keyStage !== 'KS3') return null;
  if (payload.questionType !== 'workbook_task' && payload.questionType !== 'gcse_exam') return null;

  const q = String(payload.questionText || '');
  const label = String(payload.questionLabel || '');
  const combined = `${label} ${q}`;

  if (/two_features|describe\s+(?:one|two)\s+(?:key\s+)?features?/i.test(combined)) {
    return 'ks3_two_features';
  }
  if (/narrative_account|write\s+a\s+narrative\s+account|\bnarrative\b/i.test(combined)) {
    return 'ks3_narrative';
  }
  if (
    /source_clues|historical_interpretations|\bsource\b|\buseful\b|\binfer|\binterpretation\b|ragatz|beckles/i.test(
      combined,
    )
  ) {
    return 'ks3_source_interp';
  }
  if (/evaluative_essay|big_question|how\s+far|capstone\s+verdict|to\s+what\s+extent/i.test(combined)) {
    return 'ks3_judgement_essay';
  }
  if (/one\s+consequence|one\s+way|short\s+explanation|short\s+comparison/i.test(combined)) {
    return 'ks3_short_explain';
  }
  if (/causal|explain\s+why|\bwhy\b/i.test(combined)) {
    return 'ks3_causal_explain';
  }
  return 'ks3_short_explain';
}

export function detectOcrStem(payload) {
  if (!payload || payload.questionType !== 'gcse_exam') return null;

  const marks = Number(payload.marks) || 0;
  const q = String(payload.questionText || '');
  const label = String(payload.questionLabel || '').toLowerCase();
  if (label.includes('aqa') || label.includes('edexcel')) return null;

  const isOcrLabeled =
    label.includes('ocr') ||
    /persian_empire|foundations_of_rome|ocr_alexander|ocr_cleopatra/.test(label);
  const isAncientTopic =
    isOcrLabeled ||
    /\b(cyrus|cambyses|darius|xerxes|persian|herodotus|bisitun|romulus|numa|tullus|servius|tarquin|secession|decemvir|plebeian|alexander|arrian|plutarch|philip ii|gaugamela|issus|granicus|cleopatra|octavian|mark antony|actium|virgil|aeneid|suetonius)\b/i.test(
      q,
    );

  if (marks === 4) {
    if (
      isOcrLabeled ||
      (isAncientTopic &&
        /^(?:name|state|identify|give)\b/i.test(q) &&
        !/\b(?:infer|follow\s*up|similar|different|consequence|interpretation)\b/i.test(q))
    ) {
      return 'ocr_discrete_4';
    }
    return null;
  }
  if (marks === 5) {
    if (/how\s+(?:accurate|reliable|useful)\b/i.test(q)) return 'ocr_source_accuracy_5';
    if (/what\s+can\s+(?:we|you|historians?)\s+learn\b/i.test(q)) return 'ocr_source_learn_5';
    if (isOcrLabeled || isAncientTopic || /^(?:name|state|identify|give)\b/i.test(q)) return 'ocr_discrete_5';
    return null;
  }
  if (marks === 6) {
    if (isOcrLabeled || /\boutline\b/i.test(q)) return 'ocr_outline_6';
    return null;
  }
  if (marks === 10) {
    if (/passage\s+[a-z]\b/i.test(q) || payload.isSourceOrInterp || /what\s+can\s+(?:we|you|historians?)\s+learn\b/i.test(q)) {
      return 'ocr_passage_10';
    }
    if (isOcrLabeled || isAncientTopic) return 'ocr_depth_explain_10';
    return null;
  }
  if (marks === 15) {
    return 'ocr_passage_15';
  }
  if (marks === 20) {
    const isDepth =
      /alexander|cleopatra|ocr_alexander|ocr_cleopatra/.test(label) ||
      (/\b(alexander|bucephalus|parmenio|hephaestion|cleopatra|octavian|mark antony|actium|dendera|virgil|plutarch|arrian|suetonius)\b/i.test(
        q,
      ) &&
        !/\b(cyrus|cambyses|darius|xerxes|romulus|numa|tullus|servius|tarquin|secession|decemvir)\b/i.test(q));
    return isDepth ? 'ocr_depth_essay_20' : 'ocr_period_essay_20';
  }
  return null;
}

export function detectAqaStem(payload) {
  if (!payload || payload.questionType !== 'gcse_exam') return null;

  const marks = Number(payload.marks) || 0;
  const q = String(payload.questionText || '');
  const label = String(payload.questionLabel || '').toLowerCase();
  const isAqaLabeled = label.includes('aqa');

  if (marks === 4) {
    if (/how\s+does\s+interpretation\s+[ab]\s+differ/i.test(q)) return 'aqa_interp_diff_4';
    if (/why\s+might\s+the\s+authors?\s+of\s+interpretations?\s+[ab]/i.test(q)) return 'aqa_interp_why_4';
    if (/describe\s+two\s+problems/i.test(q) || (isAqaLabeled && /describe\s+two/i.test(q))) return 'aqa_describe_4';
    if (/how\s+do\s+you\s+know/i.test(q)) return 'aqa_source_know_4';
  }
  if (marks === 8) {
    if (/which\s+interpretation\s+gives\s+the\s+more\s+convincing/i.test(q)) return 'aqa_interp_convincing_8';
    if (/how\s+convincing\s+is\s+interpretation/i.test(q)) return 'aqa_interpretation_8';
    if (/in\s+what\s+ways\s+were\s+the\s+lives/i.test(q)) return 'aqa_in_what_ways_8';
    if (/write\s+an\s+account/i.test(q)) return 'aqa_account_8';
    if (/how\s+useful\s+is\s+source\s+[a-z]\b/i.test(q)) return 'aqa_utility_8';
    if (/explain\s+the\s+significance\s+of/i.test(q)) return 'aqa_significance_8';
    if (
      /compare\s+.+\s+in\s+what\s+ways\s+were\s+they/i.test(q) ||
      /explain\s+two\s+ways\s+in\s+which\s+.+\s+(?:similar|different)/i.test(q)
    ) {
      return 'aqa_compare_8';
    }
    if (/explain\s+what\s+was\s+important\s+about/i.test(q)) return 'aqa_importance_8';
  }
  if (marks === 12) {
    if (/which\s+of\s+the\s+following\s+was\s+the\s+more\s+important/i.test(q)) return 'aqa_two_bullets_12';
    if (/\buseful\b/i.test(q)) return 'aqa_utility_12';
  }
  if (marks >= 16) {
    if (/historic\s+environment/i.test(q) || /how\s+far\s+does\s+a\s+study\s+of/i.test(q)) return 'aqa_historic_env_16';
    if (/\bhas\s+.+\s+been\s+the\s+main\s+factor/i.test(q)) return 'aqa_factors_16_spag';
    if (isAqaLabeled) return 'aqa_essay_16_spag';
  }
  return null;
}

export function detectEdexcelStem(payload) {
  if (!payload || payload.questionType !== 'gcse_exam') return null;

  const marks = Number(payload.marks) || 0;
  const q = String(payload.questionText || '');
  const isInterp = /\binterpretation/i.test(q);

  if ((marks === 2 || marks === 4 || marks === 6) && /\bfeatures?\b/i.test(q)) {
    return 'edexcel_feature_2';
  }
  if (marks === 4) {
    if (/follow\s*up/i.test(q)) return 'edexcel_followup_4';
    if (/(?:similar|different|difference|differ|differed)/i.test(q) && !isInterp) return 'edexcel_comparison_4';
    if (/consequence/i.test(q)) return 'edexcel_consequence_4';
    if (/\binfer/i.test(q)) return 'edexcel_inference_4';
    if (isInterp && /(?:\bwhy\b|reason)/i.test(q)) return 'edexcel_interp_why_4';
    if (isInterp) return 'edexcel_interp_diff_4';
  }
  if (marks === 8) {
    if (/\buseful\b/i.test(q)) return 'edexcel_utility_8';
    if (/narrative\s+account/i.test(q)) return 'edexcel_narrative_8';
    if (/\bimportance\b/i.test(q)) return 'edexcel_importance_8';
  }
  if (marks === 12) {
    return 'edexcel_12m_explain';
  }
  if (marks >= 16) {
    if (isInterp) return 'edexcel_interp_verdict_16';
    return 'edexcel_16m_agree';
  }
  return null;
}

export function getCoachCalibrationGuidance(payload) {
  if (payload?.keyStage === 'KS3') {
    const ks3Stem = detectKs3Stem(payload);
    if (ks3Stem && EXAMINER_CALIBRATION_BANK.ks3Stems[ks3Stem]) {
      return {
        stem: ks3Stem,
        coachingNotes: EXAMINER_CALIBRATION_BANK.ks3Stems[ks3Stem].coachingNotes,
      };
    }
    return null;
  }

  const label = String(payload?.questionLabel || '').toLowerCase();
  const tryOcr = () => {
    const ocrStem = detectOcrStem(payload);
    if (ocrStem && EXAMINER_CALIBRATION_BANK.ocrStems[ocrStem]) {
      return {
        stem: ocrStem,
        coachingNotes: EXAMINER_CALIBRATION_BANK.ocrStems[ocrStem].coachingNotes,
      };
    }
    return null;
  };
  const tryAqa = () => {
    const aqaStem = detectAqaStem(payload);
    if (aqaStem && EXAMINER_CALIBRATION_BANK.aqaStems[aqaStem]) {
      return {
        stem: aqaStem,
        coachingNotes: EXAMINER_CALIBRATION_BANK.aqaStems[aqaStem].coachingNotes,
      };
    }
    return null;
  };

  if (label.includes('aqa')) {
    return tryAqa() || tryOcr() || null;
  }
  if (label.includes('ocr') || /persian_empire|foundations_of_rome|ocr_alexander|ocr_cleopatra/.test(label)) {
    return tryOcr() || null;
  }

  const fromOcr = tryOcr();
  if (fromOcr) return fromOcr;
  const fromAqa = tryAqa();
  if (fromAqa) return fromAqa;

  const stem = detectEdexcelStem(payload);
  if (!stem) return null;
  const entry = EXAMINER_CALIBRATION_BANK.stems[stem];
  if (!entry) return null;
  return {
    stem,
    coachingNotes: entry.coachingNotes,
  };
}
