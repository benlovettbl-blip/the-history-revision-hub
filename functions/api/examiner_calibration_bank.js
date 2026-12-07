/**
 * Zero-I/O ESM mirror of the Edexcel Examiner Calibration Memory Bank
 * (`data/calibration/examiner_memory_bank.json`) for Cloudflare Workers and Node.
 *
 * Strictly generic exam-board methodology & coaching heuristics.
 * Zero live exam paper text, candidate script quotes, or personal details.
 */

export const EXAMINER_CALIBRATION_BANK = {
  schemaVersion: 2,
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
};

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
  const stem = detectEdexcelStem(payload);
  if (!stem) return null;
  const entry = EXAMINER_CALIBRATION_BANK.stems[stem];
  if (!entry) return null;
  return {
    stem,
    coachingNotes: entry.coachingNotes,
  };
}
