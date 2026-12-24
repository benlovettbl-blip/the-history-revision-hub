/**
 * src/engine/examiner_cap_rules.js
 *
 * Verified 2024–2026 Examiner Report Cap Rules & Red-Flag Diagnosis Definitions
 * across all 25 active GCSE History units (Edexcel 1HI0, AQA 8145, OCR J198).
 *
 * Grounded in `audits/deep_research/*.md` and `public/data/specifications/*.json`.
 * Keeps all lesson prose/data files untouched and adds zero UI tabs, buttons, or menus.
 */

export const EXAMINER_CAP_ENABLED_UNITS = new Set([
  // Edexcel 1HI0 Paper 1: Thematic Study + Historic Environment (52m incl. +4 SPaG)
  'crime_punishment',
  'edexcel_medicine',
  'warfare_british_society',
  'migrants_britain',

  // Edexcel 1HI0 Paper 2: Period Study (32m, 0 SPaG)
  'cme_new',
  'spain_new_world', 'british_america',
  'american_west',
  'gcse_cold_war',

  // Edexcel 1HI0 Paper 2: British Depth Study (32m, 0 SPaG)
  'anglo_saxon_norman',
  'richard_and_john',
  'henry_viii_ministers',
  'eee',

  // Edexcel 1HI0 Paper 3: Modern Depth Study (52m incl. +4 SPaG)
  'russia_soviet_union',
  'maos_china',
  'weimar_nazi_germany',
  'usa',

  // AQA 8145 Paper 1A: Period Study (40m, 0 SPaG)
  'aqa_germany',
  'aqa_america_opportunity',

  // AQA 8145 Paper 1B: Wider World Depth Study (44m incl. +4 SPaG)
  'aqa_conflict_ww1',
  'aqa_conflict_interwar',
  'aqa_cold_war',
  'aqa_conflict_asia',

  // AQA 8145 Paper 2A: Thematic Study (44m incl. +4 SPaG)
  'aqa_health_people',
  'aqa_power_people',
  'aqa_migration_empires',

  // AQA 8145 Paper 2B: British Depth Study + Historic Environment (40m, 0 SPaG)
  'aqa_elizabethan_england',
  'aqa_norman_england',

  // OCR J198 Paper 1/2 Sec A: Period Study (60m incl. +5 SPaG)
  'ocr_persian_empire',
  'ocr_foundations_of_rome',

  // OCR J198 Paper 1/2 Sec C/D: Depth Study (45m, 0 SPaG)
  'ocr_alexander',
  'ocr_cleopatra',

  // Cambridge IGCSE (0470/0977) Core Option B & Depth Studies (0 SPaG)
  'cie_20c_core',
  'cie_germany',
]);

// Backward-compatible alias for pilot callers
export const EXAMINER_CAP_PILOT_UNITS = EXAMINER_CAP_ENABLED_UNITS;

export function isExaminerCapEnabledUnit(unitId) {
  return EXAMINER_CAP_ENABLED_UNITS.has(String(unitId || '').trim());
}

export function isExaminerCapPilotUnit(unitId) {
  return isExaminerCapEnabledUnit(unitId);
}

const EDEXCEL_P1_UNITS = new Set([
  'crime_punishment',
  'edexcel_medicine',
  'warfare_british_society',
  'migrants_britain',
]);
const EDEXCEL_P2_PERIOD_UNITS = new Set(['cme_new', 'spain_new_world', 'british_america', 'american_west', 'gcse_cold_war']);
const EDEXCEL_P2_DEPTH_UNITS = new Set([
  'anglo_saxon_norman',
  'richard_and_john',
  'henry_viii_ministers',
  'eee',
]);
const EDEXCEL_P3_UNITS = new Set(['russia_soviet_union', 'maos_china', 'weimar_nazi_germany', 'usa']);
const AQA_1A_UNITS = new Set(['aqa_germany', 'aqa_america_opportunity']);
const AQA_1B_UNITS = new Set(['aqa_conflict_ww1', 'aqa_conflict_interwar', 'aqa_cold_war', 'aqa_conflict_asia']);
const AQA_2A_UNITS = new Set(['aqa_health_people', 'aqa_power_people', 'aqa_migration_empires']);
const AQA_2B_UNITS = new Set(['aqa_elizabethan_england', 'aqa_norman_england']);
const OCR_PERIOD_UNITS = new Set(['ocr_persian_empire', 'ocr_foundations_of_rome']);
const OCR_DEPTH_UNITS = new Set(['ocr_alexander', 'ocr_cleopatra']);

const PAPER1_SITE_CONTEXT = {
  crime_punishment: {
    site: 'Whitechapel',
    archives: 'Booth’s survey, H Division police records, or Old Bailey Proceedings',
    trapDistractor: 'Forgot to name suspected identities of Jack the Ripper',
    zeroTrapNote: 'Generic Victorian poverty facts or Ripper suspect theories earn 0 marks.',
    comparisonNote:
      ' (watch out for mixing up case studies like the Tolpuddle Martyrs and Conscientious Objectors)',
    comparisonVerdictNote:
      ' (do not confuse separate case studies such as the Tolpuddle Martyrs and WWI Conscientious Objectors)',
    verdictDateTrap: 'e.g. do not put 1878 CID in a pre-1850 answer',
  },
  edexcel_medicine: {
    site: 'Western Front (1914–18)',
    archives: 'RAMC war diaries, Casualty Clearing Station admission registers, or Field Ambulance records',
    trapDistractor: 'Forgot to include medieval or 19th-century hospital statistics',
    zeroTrapNote: 'Generic First World War trench facts unrelated to medical treatment or evacuation earn 0 marks.',
    comparisonNote: '',
    comparisonVerdictNote: '',
    verdictDateTrap: 'e.g. do not put 20th-century penicillin in a 19th-century surgery answer',
  },
  warfare_british_society: {
    site: 'London in WWII (1939–45)',
    archives: 'Mass Observation diaries, ARP warden logs, or LCC bomb-damage maps',
    trapDistractor: 'Forgot to discuss medieval longbows or Waterloo tactics',
    zeroTrapNote: 'Generic Second World War battle facts outside London’s Blitz experience earn 0 marks.',
    comparisonNote: '',
    comparisonVerdictNote: '',
    verdictDateTrap: 'e.g. do not put 19th-century breech-loading rifles in a medieval warfare answer',
  },
  migrants_britain: {
    site: 'Notting Hill (c1948–c1970)',
    archives: 'local housing/rent tribunal records, the West Indian Gazette, or Notting Hill police reports',
    trapDistractor: 'Forgot to discuss Viking or medieval migration',
    zeroTrapNote: 'Generic Windrush facts ungrounded in Notting Hill’s local environment earn 0 marks.',
    comparisonNote: ' (watch out for placing post-1945 Windrush events into 19th-century answers)',
    comparisonVerdictNote: '',
    verdictDateTrap: 'e.g. do not place 1948 Windrush migration in a c1700–c1900 answer',
  },
};

function buildEdexcelPaper1SiteRules(unitId) {
  const ctx = PAPER1_SITE_CONTEXT[unitId] || PAPER1_SITE_CONTEXT.crime_punishment;
  return {
    edexcel_features_4: {
      capScore: 2,
      cappedLine: `Capped at 2/4: named features without specific local ${ctx.site} supporting detail for both.`,
      watchLine: `Capped at 2/4: named features without specific local ${ctx.site} supporting detail for both.`,
      drillOptions: [
        {
          id: 'cap_edexcel_4m_feat',
          label: `Named ${ctx.site} features without giving specific local supporting facts for both (caps you at 2/4)`,
          isCorrect: true,
        },
        {
          id: 'trap_edexcel_4m_site_alt',
          label: ctx.trapDistractor,
          isCorrect: false,
        },
        {
          id: 'trap_edexcel_4m_prov',
          label: 'Forgot to evaluate the reliability of a primary source',
          isCorrect: false,
        },
      ],
      drillVerdict: `Capped at 2/4: Q1 awards 1 mark for naming a valid ${ctx.site} feature + 1 mark for specific local detail (×2). ${ctx.zeroTrapNote}`,
    },
    edexcel_followup_4: {
      capScore: 2,
      cappedLine: `Capped at 2/4: named a vague source (‘history books’ or ‘the internet’) instead of a real ${ctx.site} archive like ${ctx.archives}.`,
      watchLine: `Capped at 2/4: named a vague source (‘history books’ or ‘the internet’) instead of a real ${ctx.site} archive like ${ctx.archives}.`,
      drillOptions: [
        {
          id: 'cap_edexcel_4m_source',
          label: `Named a vague or modern source (‘history books’, ‘the internet’, ‘a diary’) instead of a real ${ctx.site} archive (loses the final 2 marks)`,
          isCorrect: true,
        },
        {
          id: 'trap_edexcel_4m_two_q',
          label: 'Only asked one follow-up question instead of two separate questions',
          isCorrect: false,
        },
        {
          id: 'trap_edexcel_4m_bias',
          label: 'Forgot to explain why Source A is biased',
          isCorrect: false,
        },
      ],
      drillVerdict: `Capped at 2/4: generic sources like ‘history books’, ‘the internet’, or ‘a diary’ score 0 for steps 3 and 4. Name an authentic ${ctx.site} archive (${ctx.archives}).`,
    },
    edexcel_comparison_4: {
      capScore: 2,
      cappedLine: `Capped at 2/4: backed up only one time period with specific facts instead of both${ctx.comparisonNote}.`,
      watchLine: `Capped at 2/4: backed up only one time period with specific facts instead of both${ctx.comparisonNote}.`,
      drillOptions: [
        {
          id: 'cap_edexcel_4m_oneperiod',
          label:
            'Supported only one named time period with specific historical detail instead of both (caps you at 2/4)',
          isCorrect: true,
        },
        {
          id: 'trap_edexcel_4m_two',
          label: 'Only explained one point instead of writing two separate comparisons',
          isCorrect: false,
        },
        {
          id: 'trap_edexcel_4m_judgement',
          label: 'Missed a sustained final judgement on which century changed most',
          isCorrect: false,
        },
      ],
      drillVerdict: `Capped at 2/4: Edexcel Q3 asks for ONE clear similarity or difference backed by exact facts from BOTH named periods${ctx.comparisonVerdictNote}.`,
    },
    edexcel_verdict_16: {
      capScore: 11,
      cappedLine:
        'Capped at 11/16 (Level 3): covering fewer than three aspects of content — or skipping clear judgement criteria — blocks Level 4 (stay inside the question’s dates).',
      watchLine:
        'Capped at 11/16 (Level 3): covering fewer than three aspects of content — or skipping clear judgement criteria — blocks Level 4 (stay inside the question’s dates).',
      drillOptions: [
        {
          id: 'cap_edexcel_16m_3aspects',
          label:
            'Covered fewer than three aspects of content or lacked clear judgement criteria (caps you at 11/16 — top of Level 3)',
          isCorrect: true,
        },
        {
          id: 'trap_edexcel_16m_l2stim',
          label: 'Used the printed bullet points at all, which automatically caps you at Level 2',
          isCorrect: false,
        },
        {
          id: 'trap_edexcel_16m_site_leak',
          label: `Forgot to bring granular ${ctx.site} Historic Environment stats into a national thematic essay`,
          isCorrect: false,
        },
      ],
      drillVerdict: `Capped at 11/16 (Level 3 ceiling): Edexcel removed the old Level 2 bullet-point cap, but essays covering fewer than three aspects of content are strictly capped at 11/16. Keep every example inside the question’s date range (${ctx.verdictDateTrap}) and sustain clear judgement criteria (+4 SPaG).`,
    },
  };
}

const EDEXCEL_SHARED_RULES = {
  edexcel_utility_8: {
    capScore: 5,
    cappedLine:
      'Capped at 5/8 (Level 2): relied on generic ‘bias’ comments or skipped how author, date, and purpose affect usefulness for this exact enquiry.',
    watchLine:
      'Capped at 5/8 (Level 2): relied on generic ‘bias’ comments or skipped how author, date, and purpose affect usefulness for this exact enquiry.',
    drillOptions: [
      {
        id: 'cap_edexcel_8m_nop',
        label:
          'Relied on generic ‘bias’ comments or left out how origin, purpose, and own knowledge affect usefulness for this exact enquiry (caps at 5/8)',
        isCorrect: true,
      },
      {
        id: 'trap_edexcel_8m_compare',
        label: 'Forgot to write a final conclusion saying which source is more useful overall',
        isCorrect: false,
      },
      {
        id: 'trap_edexcel_8m_third',
        label: 'Forgot to bring in a third primary source from outside the exam paper',
        isCorrect: false,
      },
    ],
    drillVerdict:
      'Capped at 5/8 (Level 2): stock ‘it is biased so it is useless’ comments cap you at Level 2. For 6–8/8, link Content + Specific Origin/Purpose + Own Knowledge directly to the exact enquiry (no comparison or conclusion needed).',
    fallbackScript:
      'Source B is biased because it was produced at the time, so it is not reliable, while Source C gives useful facts about what happened.',
    fallbackBadge: 'Level 2 Bias Trap · 4 / 8 Marks',
  },

  edexcel_causation_12: {
    capScore: 6,
    cappedLine:
      'Capped at 6/12 (Level 2) for describing without causal links — and covering fewer than three aspects of content caps even analytical answers at 8/12.',
    watchLine:
      'Capped at 8/12: covered fewer than three aspects of content (stayed inside the two printed bullet points).',
    drillOptions: [
      {
        id: 'cap_edexcel_12m_3aspects',
        label:
          'Covered fewer than three aspects of content or stayed descriptive without a third own-knowledge reason (caps you at 8/12)',
        isCorrect: true,
      },
      {
        id: 'trap_edexcel_12m_conc',
        label: 'Missed a separate 4th conclusion paragraph deciding the main cause',
        isCorrect: false,
      },
      {
        id: 'trap_edexcel_12m_spag',
        label: 'Lost 4 SPaG marks for missing specialist historical vocabulary',
        isCorrect: false,
      },
    ],
    drillVerdict:
      'Capped at 8/12 (Level 3 ceiling): under Edexcel’s updated rule, covering fewer than three aspects of content caps you at 8/12 (and pure description caps at 6/12). Add a 3rd own-knowledge reason strictly inside the question’s dates — no 4th conclusion or SPaG on 12m.',
    fallbackScript:
      'Both bullet points were important reasons why this happened during the period, and they caused major changes for the people involved at the time.',
    fallbackBadge: 'Level 2–3 Ceiling · 6 / 12 Marks',
  },

  // Paper 2 Period Study (0 SPaG)
  edexcel_consequence_4: {
    capScore: 2,
    cappedLine:
      'Capped at 2/4: named a consequence without specific supporting impact — or explained causes/events instead of what happened as a result.',
    watchLine:
      'Capped at 2/4: named a consequence without specific supporting impact — or explained causes/events instead of what happened as a result.',
    drillOptions: [
      {
        id: 'cap_edexcel_cons_4',
        label:
          'Described what caused the event or named a result without specific supporting historical impact (caps at 2/4)',
        isCorrect: true,
      },
      {
        id: 'trap_edexcel_cons_conc',
        label: 'Forgot to write a separate conclusion judging long-term significance',
        isCorrect: false,
      },
      {
        id: 'trap_edexcel_cons_spag',
        label: 'Lost SPaG marks by writing a single concise paragraph',
        isCorrect: false,
      },
    ],
    drillVerdict:
      'Capped at 2/4: Q1 rewards what changed AFTER and BECAUSE of the event (1–2m identifying the result + 3–4m explaining the specific impact with exact facts; 0 marks for describing causes).',
  },

  edexcel_narrative_8: {
    capScore: 5,
    cappedLine:
      'Capped at 5/8 (Level 2): listed events chronologically without explicit cause-and-effect links between stages (stay strictly inside the printed dates).',
    watchLine:
      'Capped at 5/8 (Level 2): listed events chronologically without explicit cause-and-effect links between stages (stay strictly inside the printed dates).',
    drillOptions: [
      {
        id: 'cap_edexcel_narr_8',
        label:
          'Listed events as a story without linking how each stage directly triggered the next inside the date range (caps at 5/8)',
        isCorrect: true,
      },
      {
        id: 'trap_edexcel_narr_prov',
        label: 'Forgot to evaluate the reliability of a primary source',
        isCorrect: false,
      },
      {
        id: 'trap_edexcel_narr_spag',
        label: 'Lost 4 SPaG marks on Question 2 for missing specialist terms',
        isCorrect: false,
      },
    ],
    drillVerdict:
      'Capped at 5/8 (Level 2): an analytical narrative needs explicit causal links (‘Consequently’, ‘This triggered’) across Beginning → Catalyst → Outcome strictly inside the question’s dates (0 SPaG on Paper 2).',
  },

  edexcel_importance_8: {
    capScore: 5,
    cappedLine:
      'Capped at 5/8 (Level 2): told the story of the event without explaining why it was important for the second half of the question.',
    watchLine:
      'Capped at 5/8 (Level 2): told the story of the event without explaining why it was important for the second half of the question.',
    drillOptions: [
      {
        id: 'cap_edexcel_imp_8',
        label:
          'Described what happened instead of explaining why X was important FOR the second half of the question (caps at 5/8)',
        isCorrect: true,
      },
      {
        id: 'trap_edexcel_imp_spag',
        label: 'Lost 4 SPaG marks by not writing an overall essay conclusion',
        isCorrect: false,
      },
      {
        id: 'trap_edexcel_imp_sources',
        label: 'Forgot to quote two primary sources from the exam paper',
        isCorrect: false,
      },
    ],
    drillVerdict:
      'Capped at 5/8 (Level 2): Q3 caps pure storytelling at Level 2. End every paragraph with a mini-judgement explaining WHY X mattered for the exact second half of the stem (0 SPaG on Paper 2).',
  },

  // Paper 2 British Depth (0 SPaG)
  edexcel_feature_2: {
    capScore: 1,
    cappedLine:
      'Capped at 1/2: named a valid feature without one specific supporting historical fact.',
    watchLine:
      'Capped at 1/2: named a valid feature without one specific supporting historical fact.',
    drillOptions: [
      {
        id: 'cap_edexcel_2m_feat',
        label: 'Named a valid feature without adding one specific supporting historical fact (caps at 1/2)',
        isCorrect: true,
      },
      {
        id: 'trap_edexcel_2m_cause',
        label: 'Forgot to write a three-paragraph causal explanation',
        isCorrect: false,
      },
      {
        id: 'trap_edexcel_2m_spag',
        label: 'Lost SPaG marks for writing two short sentences',
        isCorrect: false,
      },
    ],
    drillVerdict:
      'Capped at 1/2: 2-mark feature questions award 1 mark for identifying the feature + 1 mark for precise supporting historical detail.',
  },

  edexcel_depth_features_4: {
    capScore: 2,
    cappedLine:
      'Capped at 2/4: named two features without giving specific supporting historical detail for both.',
    watchLine:
      'Capped at 2/4: named two features without giving specific supporting historical detail for both.',
    drillOptions: [
      {
        id: 'cap_edexcel_depth_4',
        label:
          'Named features generally without adding specific supporting dates, names, or facts for both (caps at 2/4)',
        isCorrect: true,
      },
      {
        id: 'trap_edexcel_depth_conc',
        label: 'Forgot to write a final judgement comparing the two features',
        isCorrect: false,
      },
      {
        id: 'trap_edexcel_depth_spag',
        label: 'Lost SPaG marks on Question 1',
        isCorrect: false,
      },
    ],
    drillVerdict:
      'Capped at 2/4: Q1 awards 1 mark for naming a valid feature + 1 mark for specific supporting detail (×2). Stay inside the British Depth date boundary.',
  },

  edexcel_depth_verdict_16: {
    capScore: 11,
    cappedLine:
      'Capped at 11/16 (Level 3): covering fewer than three aspects of content — or lacking sustained judgement criteria — blocks Level 4 (0 SPaG on Paper 2).',
    watchLine:
      'Capped at 11/16 (Level 3): covering fewer than three aspects of content — or lacking sustained judgement criteria — blocks Level 4 (0 SPaG on Paper 2).',
    drillOptions: [
      {
        id: 'cap_edexcel_p2b_16',
        label:
          'Covered fewer than three aspects of content or lacked sustained judgement criteria (caps at 11/16 — top of Level 3)',
        isCorrect: true,
      },
      {
        id: 'trap_edexcel_p2b_spag',
        label: 'Lost 4 SPaG marks on Paper 2B Question 3/4 for missing specialist terms',
        isCorrect: false,
      },
      {
        id: 'trap_edexcel_p2b_stim',
        label: 'Mentioned the two printed bullet points, which automatically caps you at Level 2',
        isCorrect: false,
      },
    ],
    drillVerdict:
      'Capped at 11/16 (Level 3 ceiling): essays covering fewer than three aspects of content are strictly capped at 11/16. Weigh at least three aspects strictly within your Paper 2B dates with clear criteria (0 SPaG on Paper 2).',
  },

  // Paper 3 Modern Depth (+4 SPaG on Q3d)
  edexcel_inference_4: {
    capScore: 2,
    cappedLine:
      'Capped at 2/4: copied surface details from Source A without making a supported inference (saying how people "felt" without proof scores 0).',
    watchLine:
      'Capped at 2/4: copied surface details from Source A without making a supported inference (saying how people "felt" without proof scores 0).',
    drillOptions: [
      {
        id: 'cap_edexcel_inf_4',
        label:
          'Copied or paraphrased Source A instead of making two deductions backed by direct source details (caps at 2/4)',
        isCorrect: true,
      },
      {
        id: 'trap_edexcel_inf_own',
        label: 'Forgot to bring in external dates and facts from own knowledge',
        isCorrect: false,
      },
      {
        id: 'trap_edexcel_inf_prov',
        label: 'Forgot to evaluate the author’s bias and purpose in Source A',
        isCorrect: false,
      },
    ],
    drillVerdict:
      'Capped at 2/4: Paper 3 Q1 gives 0 marks for own knowledge or provenance. Make two clear deductions backed directly by short quotes or visual details from Source A.',
    fallbackScript:
      'Source A shows that people were angry and felt scared about what was happening at the time because the event was very serious.',
    fallbackBadge: 'Level 1 Surface Trap · 1 / 4 Marks',
  },

  edexcel_interp_diff_4: {
    capScore: 2,
    cappedLine:
      'Capped at 2/4 (Level 1): quoted surface details without contrasting the overall claim/message of Interpretations 1 and 2 (0 marks for provenance on Q3b).',
    watchLine:
      'Capped at 2/4 (Level 1): quoted surface details without contrasting the overall claim/message of Interpretations 1 and 2 (0 marks for provenance on Q3b).',
    drillOptions: [
      {
        id: 'cap_edexcel_3b_4',
        label:
          'Listed surface quotes without contrasting the historians’ overall views on the issue (0 marks for author bias on Q3b)',
        isCorrect: true,
      },
      {
        id: 'trap_edexcel_3b_prov',
        label: 'Forgot to explain why the historians had different dates and backgrounds',
        isCorrect: false,
      },
      {
        id: 'trap_edexcel_3b_own',
        label: 'Forgot to judge which interpretation is more accurate using own knowledge',
        isCorrect: false,
      },
    ],
    drillVerdict:
      'Capped at 2/4 (Level 1): Q3b asks ONLY what the main difference of view is, backed by a short quote from each interpretation. Save why they differ for Q3c and own knowledge for Q3d.',
    fallbackScript:
      'Interpretation 1 talks about one detail while Interpretation 2 mentions another fact, and they are different because they were written by different historians.',
    fallbackBadge: 'Level 1 Surface Difference · 2 / 4 Marks',
  },

  edexcel_interp_why_4: {
    capScore: 2,
    cappedLine:
      'Capped at 2/4 (Level 1): repeated Q3b or guessed author bias instead of showing which details in Sources B and C support each interpretation.',
    watchLine:
      'Capped at 2/4 (Level 1): repeated Q3b or guessed author bias instead of showing which details in Sources B and C support each interpretation.',
    drillOptions: [
      {
        id: 'cap_edexcel_3c_4',
        label:
          'Repeated Q3b or guessed generic bias instead of linking each interpretation to specific evidence like Sources B and C (caps at 2/4)',
        isCorrect: true,
      },
      {
        id: 'trap_edexcel_3c_verdict',
        label: 'Forgot to decide which interpretation you agree with most',
        isCorrect: false,
      },
      {
        id: 'trap_edexcel_3c_spag',
        label: 'Lost SPaG marks by not writing three paragraphs',
        isCorrect: false,
      },
    ],
    drillVerdict:
      'Capped at 2/4 (Level 1): Q3c rewards explaining that the historians gave weight to different sources (or focused on different aspects) — back it up with specific details from Sources B and C.',
    fallbackScript:
      'Interpretations 1 and 2 give different views because one author was biased and wrote later, whereas the other author wanted to tell a different story.',
    fallbackBadge: 'Level 1 Generic Bias · 2 / 4 Marks',
  },

  edexcel_interp_verdict_16: {
    capScore: 11,
    cappedLine:
      'Capped at 11/16 (Level 3): discussed only one interpretation, omitted independent own knowledge, or lacked sustained judgement criteria (+4 SPaG).',
    watchLine:
      'Capped at 11/16 (Level 3): discussed only one interpretation, omitted independent own knowledge, or lacked sustained judgement criteria (+4 SPaG).',
    drillOptions: [
      {
        id: 'cap_edexcel_3d_16',
        label:
          'Focused on only one interpretation, omitted detailed own knowledge, or lacked sustained judgement criteria (caps at 11/16)',
        isCorrect: true,
      },
      {
        id: 'trap_edexcel_3d_sources',
        label: 'Forgot to write a separate provenance audit of Sources B and C',
        isCorrect: false,
      },
      {
        id: 'trap_edexcel_3d_zero_spag',
        label: 'Paper 3 Question 3d carries 0 SPaG marks so spelling does not matter',
        isCorrect: false,
      },
    ],
    drillVerdict:
      'Capped at 11/16 (Level 3): Q3d requires quoting and evaluating BOTH Interpretation 1 and Interpretation 2 against precise own knowledge and sustaining clear judgement criteria (+4 SPaG).',
    fallbackScript:
      'I agree with Interpretation 2 because it makes several strong points about the period, although there were also some problems on the other side.',
    fallbackBadge: 'Level 2–3 One-Sided · 8 / 16 Marks',
  },
};

const AQA_RULES = {
  // Paper 1A (40m, 0 SPaG)
  aqa_interp_diff_4: {
    capScore: 2,
    cappedLine:
      'Capped at 2/4 (Level 1): described only one view or missed direct content contrast (author provenance earns 0 marks on Q1).',
    watchLine:
      'Capped at 2/4 (Level 1): described only one view or missed direct content contrast (author provenance earns 0 marks on Q1).',
    drillOptions: [
      {
        id: 'cap_aqa_1a_q1',
        label:
          'Described only one interpretation or wrote about author provenance instead of contrasting what both texts say (caps at 2/4)',
        isCorrect: true,
      },
      {
        id: 'trap_aqa_1a_q1_prov',
        label: 'Forgot to explain why the authors’ backgrounds made them biased',
        isCorrect: false,
      },
      {
        id: 'trap_aqa_1a_q1_own',
        label: 'Forgot to bring in three extra facts from own knowledge',
        isCorrect: false,
      },
    ],
    drillVerdict:
      'Capped at 2/4 (Level 1): AQA 1A Q1 tests ONLY content difference between Interpretations A and B. Author background, date, and purpose earn 0 marks on Q1 — save provenance strictly for Q2.',
  },

  aqa_interp_why_4: {
    capScore: 2,
    cappedLine:
      'Capped at 2/4 (Level 1): repeated what the interpretations say instead of explaining how the authors’ backgrounds, dates, audiences, or purposes differ.',
    watchLine:
      'Capped at 2/4 (Level 1): repeated what the interpretations say instead of explaining how the authors’ backgrounds, dates, audiences, or purposes differ.',
    drillOptions: [
      {
        id: 'cap_aqa_1a_q2',
        label:
          'Repeated what Interpretations A and B say instead of explaining how author background, date, audience, or purpose shaped their views (caps at 2/4)',
        isCorrect: true,
      },
      {
        id: 'trap_aqa_1a_q2_own',
        label: 'Forgot to test which interpretation is more accurate using own knowledge',
        isCorrect: false,
      },
      {
        id: 'trap_aqa_1a_q2_spag',
        label: 'Lost SPaG marks by not writing a conclusion',
        isCorrect: false,
      },
    ],
    drillVerdict:
      'Capped at 2/4 (Level 1): AQA 1A Q2 is 100% about provenance (who wrote each interpretation, when, for whom, and why) — not repeating content from Q1.',
  },

  aqa_interp_convincing_8: {
    capScore: 4,
    cappedLine:
      'Capped at 4/8 (Level 2): paraphrased Interpretations A and B without testing BOTH against detailed own knowledge (author bias earns 0 marks on Q3).',
    watchLine:
      'Paraphrasing Interpretations A and B without own knowledge caps you at 4/8 (Level 2) — author bias earns 0 marks; test both with exact facts for 7–8/8.',
    drillOptions: [
      {
        id: 'cap_aqa_1a_q3',
        label:
          'Paraphrased Interpretations A and B or judged author bias instead of testing BOTH texts against own contextual knowledge (caps at 4/8)',
        isCorrect: true,
      },
      {
        id: 'trap_aqa_1a_q3_prov',
        label: 'Forgot to evaluate the authors’ dates, backgrounds, and purposes',
        isCorrect: false,
      },
      {
        id: 'trap_aqa_1a_q3_spag',
        label: 'Lost 4 SPaG marks on Question 3',
        isCorrect: false,
      },
    ],
    drillVerdict:
      'Capped at 4/8 (Level 2): AQA 1A Q3 awards 0 marks for author provenance. Test the claims of BOTH Interpretation A and Interpretation B against accurate own knowledge and reach a supported judgement.',
  },

  aqa_describe_4: {
    capScore: 2,
    cappedLine:
      'Capped at 2/4: identified points generally without specific supporting historical facts for both.',
    watchLine:
      'Capped at 2/4: identified points generally without specific supporting historical facts for both.',
    drillOptions: [
      {
        id: 'cap_aqa_1a_q4',
        label: 'Named two problems or features without specific supporting historical detail for both (caps at 2/4)',
        isCorrect: true,
      },
      {
        id: 'trap_aqa_1a_q4_eval',
        label: 'Forgot to write a judgement deciding which problem mattered more',
        isCorrect: false,
      },
      {
        id: 'trap_aqa_1a_q4_spag',
        label: 'Lost SPaG marks for writing two short paragraphs',
        isCorrect: false,
      },
    ],
    drillVerdict:
      'Capped at 2/4: AQA Q4 is point-marked (2 × 2m) — state one clear problem/feature and back it with exact historical detail, repeated twice.',
  },

  aqa_in_what_ways_8: {
    capScore: 4,
    cappedLine:
      'Capped at 4/8 (Level 2): described events without contrasting effects on different groups/over time (explaining causes instead of EFFECTS scores 0).',
    watchLine:
      'Simple description caps you at 4/8 (Level 2), and explaining causes instead of EFFECTS scores 0; contrast different social groups or change over time for 7–8/8.',
    drillOptions: [
      {
        id: 'cap_aqa_1a_q5',
        label:
          'Described causes or single events generally instead of explaining EFFECTS across different social groups or over time (caps at 4/8 or 0)',
        isCorrect: true,
      },
      {
        id: 'trap_aqa_1a_q5_prov',
        label: 'Forgot to test two historians’ interpretations',
        isCorrect: false,
      },
      {
        id: 'trap_aqa_1a_q5_spag',
        label: 'Lost 4 SPaG marks on Question 5',
        isCorrect: false,
      },
    ],
    drillVerdict:
      'Capped at 4/8 (Level 2) — or 0 marks if you explain causes instead of effects: show HOW lives were affected across contrasting groups or phases using exact dates and policies.',
  },

  aqa_two_bullets_12: {
    capScore: 6,
    cappedLine:
      'Capped at 6/12 (Level 2): focused on only one printed bullet point or described both without comparing and reaching a sustained verdict (0 SPaG on Paper 1A).',
    watchLine:
      'Capped at 6/12 (Level 2): focused on only one printed bullet point or described both without comparing and reaching a sustained verdict (0 SPaG on Paper 1A).',
    drillOptions: [
      {
        id: 'cap_aqa_1a_q6',
        label:
          'Covered only one printed bullet point or described both without evaluating their relative importance (caps at 6/12)',
        isCorrect: true,
      },
      {
        id: 'trap_aqa_1a_q6_third',
        label: 'Forgot to invent a third external bullet point outside the two printed prompts',
        isCorrect: false,
      },
      {
        id: 'trap_aqa_1a_q6_spag',
        label: 'Lost 4 SPaG marks on Paper 1A Question 6',
        isCorrect: false,
      },
    ],
    drillVerdict:
      'Capped at 6/12 (Level 2): AQA 1A Q6 requires evaluating BOTH printed bullet points in depth, showing how they interacted, and reaching a clear comparative verdict (0 SPaG on Paper 1A).',
  },

  // Paper 1B (44m, +4 SPaG on Q4)
  aqa_source_know_4: {
    capScore: 2,
    cappedLine:
      'Capped at 2/4 (Level 1): described Source A on the surface without linking specific content and/or provenance to own contextual knowledge.',
    watchLine:
      'Surface description without contextual knowledge caps you at 2/4 (Level 1) — link specific content and/or provenance to own knowledge for 3–4/4.',
    drillOptions: [
      {
        id: 'cap_aqa_1b_q1',
        label:
          'Described what Source A shows on the surface without linking specific content and/or provenance to own contextual knowledge (caps at 2/4)',
        isCorrect: true,
      },
      {
        id: 'trap_aqa_1b_q1_conc',
        label: 'Forgot to write a separate conclusion judging which side was right overall',
        isCorrect: false,
      },
      {
        id: 'trap_aqa_1b_q1_other',
        label: 'Forgot to compare Source A against Sources B and C',
        isCorrect: false,
      },
    ],
    drillVerdict:
      'Capped at 2/4 (Level 1): AQA 1B Q1 explicitly rewards content and/or provenance supported by accurate contextual knowledge. Avoid surface description — explain how a concrete detail or origin proves the stance.',
  },

  aqa_utility_12: {
    capScore: 6,
    cappedLine:
      'Capped at 6/12 (Level 2): relied on generic ‘bias’ comments or omitted how BOTH content and provenance of Sources B and C work with own knowledge.',
    watchLine:
      'Generic ‘primary source / biased’ claims cap you at 6/12 (Level 2); evaluate BOTH Sources B and C on Content + Provenance + Own Knowledge for 10–12/12.',
    drillOptions: [
      {
        id: 'cap_aqa_1b_q2',
        label:
          'Used generic ‘it is primary / biased’ claims or omitted provenance and own knowledge across Sources B and C (caps at 6/12)',
        isCorrect: true,
      },
      {
        id: 'trap_aqa_1b_q2_conc',
        label: 'Missed 4 SPaG marks on Question 2',
        isCorrect: false,
      },
      {
        id: 'trap_aqa_1b_q2_ignore',
        label: 'Evaluated how the creator’s motive affects usefulness instead of ignoring provenance',
        isCorrect: false,
      },
    ],
    drillVerdict:
      'Capped at 6/12 (Level 2): AQA 1B Q2 requires evaluating BOTH Sources B and C across Content + Specific Provenance (creator, date, motive) + Own Knowledge, plus a comparative judgement.',
  },

  aqa_essay_16_spag: {
    capScore: 8,
    cappedLine:
      'Capped at 8/16 (Level 2): described events or argued only the named factor without weighing alternative factor(s) in a sustained judgement (+4 SPaG).',
    watchLine:
      'Arguing only one factor or telling the story caps you at 8/16 (Level 2); weigh alternative factor(s) in a sustained judgement for 13–16/16 (+4 SPaG).',
    drillOptions: [
      {
        id: 'cap_aqa_1b_q4',
        label:
          'Described events or analysed only the stated factor without weighing alternative factor(s) in a sustained judgement (caps at 8/16)',
        isCorrect: true,
      },
      {
        id: 'trap_aqa_1b_q4_prov',
        label: 'Forgot to evaluate the provenance of Sources B and C inside Question 4',
        isCorrect: false,
      },
      {
        id: 'trap_aqa_1b_q4_zero_spag',
        label: 'Paper 1B Question 4 carries 0 SPaG marks',
        isCorrect: false,
      },
    ],
    drillVerdict:
      'Capped at 8/16 (Level 2): Q4 requires evaluating the named factor against alternative factor(s) in depth, linking causes, and sustaining a clear judgement (+4 SPaG).',
  },

  // Paper 2A Health & People (44m, +4 SPaG on Q4)
  aqa_utility_8: {
    capScore: 4,
    cappedLine:
      'Capped at 4/8 (Level 2): described content or dismissed the source as ‘biased’ without linking specific provenance and own knowledge at its exact date.',
    watchLine:
      'Generic ‘bias’ comments or missing provenance caps you at 4/8 (Level 2); connect Content + Provenance + Own Knowledge at that exact date for 7–8/8.',
    drillOptions: [
      {
        id: 'cap_aqa_2a_q1',
        label:
          'Described content or dismissed the source as ‘biased’ without linking specific provenance and own knowledge at its exact date (caps at 4/8)',
        isCorrect: true,
      },
      {
        id: 'trap_aqa_2a_q1_two',
        label: 'Forgot to compare Source A against Sources B and C',
        isCorrect: false,
      },
      {
        id: 'trap_aqa_2a_q1_spag',
        label: 'Lost 4 SPaG marks on Question 1',
        isCorrect: false,
      },
    ],
    drillVerdict:
      'Capped at 4/8 (Level 2): AQA 2A Q1 rewards combining what Source A shows with its specific provenance (who made it, when, why) and own medical knowledge from that exact period.',
  },

  aqa_significance_8: {
    capScore: 4,
    cappedLine:
      'Capped at 4/8 (Level 2): described what the person/discovery did without explaining its short-term impact and long-term medical significance.',
    watchLine:
      'Storytelling without explaining significance caps you at 4/8 (Level 2); analyse both immediate impact and longer-term legacy for 7–8/8.',
    drillOptions: [
      {
        id: 'cap_aqa_2a_q2',
        label:
          'Described the discovery chronologically without explaining both its immediate impact and long-term medical significance (caps at 4/8)',
        isCorrect: true,
      },
      {
        id: 'trap_aqa_2a_q2_prov',
        label: 'Forgot to evaluate the reliability of a primary source',
        isCorrect: false,
      },
      {
        id: 'trap_aqa_2a_q2_spag',
        label: 'Lost 4 SPaG marks on Question 2',
        isCorrect: false,
      },
    ],
    drillVerdict:
      'Capped at 4/8 (Level 2): AQA 2A Q2 caps description at 4/8. Explain WHY the breakthrough or individual was significant at the time and over the longer term.',
  },

  aqa_compare_8: {
    capScore: 4,
    cappedLine:
      'Capped at 4/8 (Level 2): wrote about the two periods separately instead of directly comparing them side-by-side on shared medical themes.',
    watchLine:
      'Describing two periods separately caps you at 4/8 (Level 2); compare both periods directly on shared themes (causes, methods, impact) for 7–8/8.',
    drillOptions: [
      {
        id: 'cap_aqa_2a_q3',
        label:
          'Described the two eras in separate paragraphs instead of directly comparing them side-by-side on shared themes (caps at 4/8)',
        isCorrect: true,
      },
      {
        id: 'trap_aqa_2a_q3_four',
        label: 'Forgot to cover all four historical eras in an 8-mark comparison',
        isCorrect: false,
      },
      {
        id: 'trap_aqa_2a_q3_spag',
        label: 'Lost 4 SPaG marks on Question 3',
        isCorrect: false,
      },
    ],
    drillVerdict:
      'Capped at 4/8 (Level 2): AQA 2A Q3 caps two separate mini-essays at Level 2. Explicitly compare similarities/differences between the two named eras on shared themes.',
  },

  aqa_factors_16_spag: {
    capScore: 8,
    cappedLine:
      'Capped at 8/16 (Level 2): covered only the named factor or stayed inside one era — weigh alternative factor(s) across 2+ chronological eras (+4 SPaG).',
    watchLine:
      'Covering only one factor or one era caps you at 8/16 (Level 2); link alternative factor(s) across 2+ chronological eras in a sustained judgement (+4 SPaG).',
    drillOptions: [
      {
        id: 'cap_aqa_2a_q4',
        label:
          'Covered only the named factor or a single era instead of weighing alternative factor(s) across 2+ chronological eras (caps at 8/16)',
        isCorrect: true,
      },
      {
        id: 'trap_aqa_2a_q4_prov',
        label: 'Forgot to evaluate Source A’s provenance inside Question 4',
        isCorrect: false,
      },
      {
        id: 'trap_aqa_2a_q4_zero_spag',
        label: 'Question 4 carries 0 SPaG marks',
        isCorrect: false,
      },
    ],
    drillVerdict:
      'Capped at 8/16 (Level 2): AQA 2A Q4 requires weighing the named factor against alternative factor(s) across 2+ chronological eras (Medieval, Renaissance, 19th Century, Modern) with sustained judgement (+4 SPaG).',
  },
};

function buildAqaPaper2ARules(unitId) {
  const isHealth = unitId === 'aqa_health_people';
  const isPower = unitId === 'aqa_power_people';

  const knowledgeType = isHealth ? 'own medical knowledge' : 'own historical knowledge';
  const topicSubject = isHealth
    ? 'person/discovery'
    : isPower
      ? 'protest, reform, or individual'
      : 'event, movement, or individual';
  const sigNoun = isHealth
    ? 'long-term medical significance'
    : isPower
      ? 'long-term constitutional and social significance'
      : 'long-term historical significance';
  const sigAltVerb = isHealth
    ? 'why the breakthrough or individual was significant at the time and over the longer term'
    : 'why the event, movement, or individual mattered both immediately and across the longer term';
  const discoveryLabel = isHealth ? 'discovery' : 'development';
  const sharedThemes = isHealth
    ? 'shared medical themes'
    : isPower
      ? 'shared political and protest themes'
      : 'shared migration and imperial themes';
  const eraExamples = isHealth
    ? '(Medieval, Renaissance, 19th Century, Modern)'
    : isPower
      ? '(Parts 1–4: c1170–Present)'
      : '(Parts 1–4: c790–Present)';

  return {
    aqa_utility_8: {
      capScore: 4,
      cappedLine: `Capped at 4/8 (Level 2): described content or dismissed the source as ‘biased’ without linking specific provenance and ${knowledgeType} at its exact date.`,
      watchLine: `Generic ‘bias’ comments or missing provenance caps you at 4/8 (Level 2); connect Content + Provenance + ${isHealth ? 'Own Medical Knowledge' : 'Own Historical Knowledge'} at that exact date for 7–8/8.`,
      drillOptions: [
        {
          id: 'cap_aqa_2a_q1',
          label: `Described content or dismissed the source as ‘biased’ without linking specific provenance and ${knowledgeType} at its exact date (caps at 4/8)`,
          isCorrect: true,
        },
        {
          id: 'trap_aqa_2a_q1_two',
          label: 'Forgot to compare Source A against Sources B and C',
          isCorrect: false,
        },
        {
          id: 'trap_aqa_2a_q1_spag',
          label: 'Lost 4 SPaG marks on Question 1',
          isCorrect: false,
        },
      ],
      drillVerdict: `Capped at 4/8 (Level 2): AQA 2A Q1 rewards combining what the source shows with its specific provenance (who made it, when, why) and ${knowledgeType} from that exact period.`,
    },

    aqa_significance_8: {
      capScore: 4,
      cappedLine: `Capped at 4/8 (Level 2): described what the ${topicSubject} did without explaining its short-term impact and ${sigNoun}.`,
      watchLine: 'Storytelling without explaining significance caps you at 4/8 (Level 2); analyse both immediate impact and longer-term legacy for 7–8/8.',
      drillOptions: [
        {
          id: 'cap_aqa_2a_q2',
          label: `Described the ${discoveryLabel} chronologically without explaining both its immediate impact and ${sigNoun} (caps at 4/8)`,
          isCorrect: true,
        },
        {
          id: 'trap_aqa_2a_q2_prov',
          label: 'Forgot to evaluate the reliability of a primary source',
          isCorrect: false,
        },
        {
          id: 'trap_aqa_2a_q2_spag',
          label: 'Lost 4 SPaG marks on Question 2',
          isCorrect: false,
        },
      ],
      drillVerdict: `Capped at 4/8 (Level 2): AQA 2A Q2 caps description at 4/8. Explain ${sigAltVerb}.`,
    },

    aqa_compare_8: {
      capScore: 4,
      cappedLine: `Capped at 4/8 (Level 2): wrote about the two periods separately instead of directly comparing them side-by-side on ${sharedThemes}.`,
      watchLine: 'Describing two periods separately caps you at 4/8 (Level 2); compare both periods directly on shared themes (causes, methods, impact) for 7–8/8.',
      drillOptions: [
        {
          id: 'cap_aqa_2a_q3',
          label: 'Described the two eras in separate paragraphs instead of directly comparing them side-by-side on shared themes (caps at 4/8)',
          isCorrect: true,
        },
        {
          id: 'trap_aqa_2a_q3_four',
          label: 'Forgot to cover all four historical eras in an 8-mark comparison',
          isCorrect: false,
        },
        {
          id: 'trap_aqa_2a_q3_spag',
          label: 'Lost 4 SPaG marks on Question 3',
          isCorrect: false,
        },
      ],
      drillVerdict: 'Capped at 4/8 (Level 2): AQA 2A Q3 caps two separate mini-essays at Level 2. Explicitly compare similarities/differences between the two named developments on shared themes.',
    },

    aqa_factors_16_spag: {
      capScore: 8,
      cappedLine: 'Capped at 8/16 (Level 2): covered only the named factor or stayed inside one era — weigh alternative factor(s) across 2+ chronological eras (+4 SPaG).',
      watchLine: 'Covering only one factor or one era caps you at 8/16 (Level 2); link alternative factor(s) across 2+ chronological eras in a sustained judgement (+4 SPaG).',
      drillOptions: [
        {
          id: 'cap_aqa_2a_q4',
          label: 'Covered only the named factor or a single era instead of weighing alternative factor(s) across 2+ chronological eras (caps at 8/16)',
          isCorrect: true,
        },
        {
          id: 'trap_aqa_2a_q4_prov',
          label: 'Forgot to evaluate Source A’s provenance inside Question 4',
          isCorrect: false,
        },
        {
          id: 'trap_aqa_2a_q4_zero_spag',
          label: 'Question 4 carries 0 SPaG marks',
          isCorrect: false,
        },
      ],
      drillVerdict: `Capped at 8/16 (Level 2): AQA 2A Q4 requires weighing the named factor against alternative factor(s) across 2+ chronological parts ${eraExamples} with sustained judgement (+4 SPaG).`,
    },
  };
}

function buildAqaPaper2BRules(unitId) {
  const isEliz = unitId === 'aqa_elizabethan_england';
  const periodFacts = isEliz ? 'exact Elizabethan facts (c1568–1603)' : 'exact Norman facts';
  const periodRange = isEliz ? 'c1568–1603' : '1066–c1100';
  const periodTerm = isEliz ? 'Elizabethan' : 'Norman';
  const controlNote = isEliz
    ? 'wider Elizabethan government, religion, or society'
    : 'wider Norman control or Church change';
  const q3Note = isEliz
    ? 'show how each stage triggered the next across the period'
    : 'show how each stage triggered the next (and do not mix up William I and William II)';
  const q3Verdict = isEliz
    ? 'Link cause, process, and consequence across stages using exact terms (e.g. recusancy, Puritan, vagabondage, leases in reversion).'
    : 'Link cause, process, and consequence across stages using exact terms (e.g. simony, pluralism, Cluniac reforms) and keep William I (1066–87) distinct from William II (1087–1100).';
  const preBoundaryTrap = isEliz
    ? 'Forgot to cover Henry VIII’s Break with Rome before 1558'
    : 'Forgot to include pre-1066 Anglo-Saxon village life before Edward’s death';
  const q4Start = isEliz ? 'c1568' : 'c1066';

  return {
    aqa_interpretation_8: {
      capScore: 4,
      cappedLine:
        'Capped at 4/8 (Level 2): paraphrased Interpretation A without testing its claims against own knowledge (author bias earns 0 marks).',
      watchLine: `Paraphrasing Interpretation A without own knowledge caps you at 4/8 (Level 2) — author bias earns 0 marks; test both sides with ${periodFacts} for 7–8/8.`,
      drillOptions: [
        {
          id: 'cap_aqa_q1_paraphrase',
          label: `Paraphrased Interpretation A without testing its claims against detailed ${periodTerm} own knowledge (caps you at 4/8)`,
          isCorrect: true,
        },
        {
          id: 'trap_aqa_q1_prov',
          label: 'Forgot to evaluate the historian’s background, date, and purpose (provenance)',
          isCorrect: false,
        },
        {
          id: 'trap_aqa_q1_third',
          label: 'Covered fewer than three separate bullet-point factors from outside the text',
          isCorrect: false,
        },
      ],
      drillVerdict: `Capped at 4/8 (Level 2): AQA Q1 rewards testing what Interpretation A claims against your own ${periodTerm} knowledge. Author provenance earns 0 marks on Q1 — quote a claim, then prove or challenge it with exact ${periodRange} facts.`,
    },

    aqa_importance_8: {
      capScore: 4,
      cappedLine:
        'Capped at 4/8 (Level 2): described what happened instead of explaining why it was important.',
      watchLine: `Telling the story without explaining why it mattered caps you at 4/8 (Level 2); link short-term impact to ${controlNote} for 7–8/8.`,
      drillOptions: [
        {
          id: 'cap_aqa_q2_describe',
          label:
            'Described what happened instead of explaining why it mattered in the short and long term (caps you at 4/8)',
          isCorrect: true,
        },
        {
          id: 'trap_aqa_q2_prov',
          label: 'Forgot to evaluate a primary source’s origin and purpose',
          isCorrect: false,
        },
        {
          id: 'trap_aqa_q2_conc',
          label: 'Missed a separate final conclusion ranking three factors',
          isCorrect: false,
        },
      ],
      drillVerdict: `Capped at 4/8 (Level 2): AQA Q2 caps storytelling at 4/8. Explain WHY it mattered across both immediate impact and ${controlNote}.`,
    },

    aqa_account_8: {
      capScore: 4,
      cappedLine:
        'Capped at 4/8 (Level 2): listed events in order without showing how one event caused the next.',
      watchLine: `Listing events in order without cause-and-effect links caps you at 4/8 (Level 2); ${q3Note}.`,
      drillOptions: [
        {
          id: 'cap_aqa_q3_list',
          label: 'Listed events in order without explaining how one event triggered the next (caps you at 4/8)',
          isCorrect: true,
        },
        {
          id: 'trap_aqa_q3_prov',
          label: 'Did not comment on whether contemporary writers were biased',
          isCorrect: false,
        },
        {
          id: 'trap_aqa_q3_spag',
          label: `Lost SPaG marks by missing specialist ${periodTerm} vocabulary`,
          isCorrect: false,
        },
      ],
      drillVerdict: `Capped at 4/8 (Level 2): AQA Q3 caps simple timelines at 4/8. ${q3Verdict}`,
    },

    aqa_historic_env_16: {
      capScore: 8,
      cappedLine: `Capped at 8/16 (Level 2): described site features like a tour guide without linking them to wider ${periodTerm} factors (0 SPaG on Paper 2B).`,
      watchLine: `'Tour-guide' site description caps you at 8/16 (Level 2); to reach 13–16/16, weigh the stated factor against rivals using physical site features (0 SPaG on Paper 2B).`,
      drillOptions: [
        {
          id: 'cap_aqa_q4_tourguide',
          label: `Described the site like a tour guide without linking physical features to wider ${periodTerm} factors and weighing alternatives (caps at 8/16)`,
          isCorrect: true,
        },
        {
          id: 'trap_aqa_q4_spag',
          label: 'Lost 4 SPaG marks on Question 4 for missing specialist terminology',
          isCorrect: false,
        },
        {
          id: 'trap_aqa_q4_pre',
          label: preBoundaryTrap,
          isCorrect: false,
        },
      ],
      drillVerdict: `Capped at 8/16 (Level 2): AQA Q4 requires connecting concrete physical features of the site to ${controlNote} and weighing rivals (remember: Paper 2B Q4 has 0 SPaG marks and starts at ${q4Start}).`,
    },
  };
}

function buildAqa1BAccountRule() {
  return {
    capScore: 4,
    cappedLine:
      'Capped at 4/8 (Level 2): listed events chronologically without explaining how each stage escalated international tension.',
    watchLine:
      'Listing events in order without cause-and-effect links caps you at 4/8 (Level 2); explain how each crisis stage escalated tension for 7–8/8.',
    drillOptions: [
      {
        id: 'cap_aqa_1b_q3',
        label: 'Listed events chronologically without explaining how one crisis triggered wider escalation (caps at 4/8)',
        isCorrect: true,
      },
      {
        id: 'trap_aqa_1b_q3_prov',
        label: 'Forgot to evaluate the reliability of a primary source inside Question 3',
        isCorrect: false,
      },
      {
        id: 'trap_aqa_1b_q3_spag',
        label: 'Lost 4 SPaG marks on Question 3',
        isCorrect: false,
      },
    ],
    drillVerdict:
      'Capped at 4/8 (Level 2): AQA 1B Q3 caps pure narrative timelines at 4/8. Link cause, process, and consequence across stages to show how tension escalated.',
  };
}

const OCR_PERIOD_RULES = {
  ocr_discrete_4: {
    capScore: 2,
    cappedLine:
      'Vague phrases earn 0 marks on Q1 — give crisp, exact ancient names, dates BC, or numbers and save long paragraphs for Q3–Q5.',
    watchLine:
      'Vague phrases earn 0 marks on Q1 — give crisp, exact ancient names, dates BC, or numbers and save long paragraphs for Q3–Q5.',
    drillOptions: [
      {
        id: 'cap_ocr_p_q1',
        label: 'Used vague wording instead of exact ancient names, dates BC, or specific facts (scores 0 marks)',
        isCorrect: true,
      },
      {
        id: 'trap_ocr_p_q1_essay',
        label: 'Failed to write three analytical PEEL paragraphs with a conclusion',
        isCorrect: false,
      },
      {
        id: 'trap_ocr_p_q1_spag',
        label: 'Lost 5 SPaG marks on Question 1 for writing short bullet phrases',
        isCorrect: false,
      },
    ],
    drillVerdict:
      '0 marks for vague recall: OCR Period Study Q1 tests pure AO1 facts — short, exact names, dates BC, and details earn full marks with zero introductions needed.',
    fallbackScript:
      'They built a large kingdom, fought several battles against their neighbours, and passed new laws to rule their people.',
    fallbackBadge: 'Vague Q1 Trap · 0–1 / 4 Marks',
  },

  ocr_outline_6: {
    capScore: 3,
    cappedLine:
      'Capped at 3/6 (Level 1–2): wrote vague generalisations without specific named ancient events, institutions, or features in continuous prose.',
    watchLine:
      'Capped at 3/6 (Level 1–2): wrote vague generalisations without specific named ancient events, institutions, or features in continuous prose.',
    drillOptions: [
      {
        id: 'cap_ocr_p_q2',
        label: 'Described the topic generally without specific named ancient events, institutions, or features (caps at 3/6)',
        isCorrect: true,
      },
      {
        id: 'trap_ocr_p_q2_ao3',
        label: 'Forgot to evaluate the bias of Herodotus or Livy',
        isCorrect: false,
      },
      {
        id: 'trap_ocr_p_q2_spag',
        label: 'Lost 5 SPaG marks on Question 2',
        isCorrect: false,
      },
    ],
    drillVerdict:
      'Capped at 3/6 (Level 1–2): Q2 tests AO1 (6/6) in continuous prose. Give multiple clear, named ancient features with exact supporting detail (no source evaluation needed).',
    fallbackScript:
      'The ruler was very powerful and made important changes to the army and government so the state became much stronger over time.',
    fallbackBadge: 'Level 1–2 Outline · 2–3 / 6 Marks',
  },

  ocr_passage_10: {
    capScore: 5,
    cappedLine:
      'Capped at 5/10 (Level 2): evaluated author bias instead of testing and expanding Passage A’s details against wider own knowledge (0 provenance marks on Q3).',
    watchLine:
      'Evaluating author bias earns 0 marks on Q3 and repeating Passage A caps you at 5/10 (Level 2); pair passage details with own knowledge for 8–10/10.',
    drillOptions: [
      {
        id: 'cap_ocr_p_q3',
        label:
          'Evaluated author bias or simply repeated Passage A instead of testing and expanding its details with wider own knowledge (caps at 5/10)',
        isCorrect: true,
      },
      {
        id: 'trap_ocr_p_q3_prov',
        label: 'Forgot to criticise the ancient writer’s reliability and audience',
        isCorrect: false,
      },
      {
        id: 'trap_ocr_p_q3_spag',
        label: 'Lost 5 SPaG marks on Question 3',
        isCorrect: false,
      },
    ],
    drillVerdict:
      'Capped at 5/10 (Level 2): OCR Period Study Q3 tests 5 AO1 + 5 AO3 with ZERO provenance marks — quote or pick details from Passage A and test/expand them with wider ancient knowledge.',
    fallbackScript:
      'Passage A shows us some useful points, though the ancient writer was writing much later and may have exaggerated or been biased.',
    fallbackBadge: 'Level 2 Provenance Trap · 4 / 10 Marks',
  },

  ocr_passage_15: {
    capScore: 7,
    cappedLine:
      'Capped at 7/15 (Level 2): repeated Passage A descriptively without using own knowledge to analyse the second-order concept.',
    watchLine:
      'Repeating Passage A descriptively caps you at 7/15 (Level 2); weave start/middle/end Passage A details with exact own knowledge and explicit mini-judgements on the second-order concept (no reliability needed).',
    drillOptions: [
      {
        id: 'cap_ocr_p_q4',
        label:
          'Repeated Passage A descriptively or omitted own knowledge/explicit second-order judgement instead of combining Passage A + AO1 + AO2 analysis (caps at 7/15)',
        isCorrect: true,
      },
      {
        id: 'trap_ocr_p_q4_spag',
        label: 'Lost 5 SPaG marks on Question 4',
        isCorrect: false,
      },
      {
        id: 'trap_ocr_p_q4_single',
        label: 'Used Passage A at all instead of ignoring the printed extract',
        isCorrect: false,
      },
    ],
    drillVerdict:
      'Capped at 7/15 (Level 2): Q4 balances 5 AO1 + 5 AO2 + 5 AO3 (Limb 1 only — extracting details from Passage A). There is no requirement to analyse source reliability; combine start/middle/end Passage A examples with wider knowledge and explicit judgements on the second-order concept.',
    fallbackScript:
      'Passage A explains that these events happened and shows one side of the story, which was important for how people reacted at the time.',
    fallbackBadge: 'Level 2 Descriptive · 6 / 15 Marks',
  },

  ocr_period_essay_20: {
    capScore: 10,
    cappedLine:
      'Capped at 10/20 (Level 2): told a story, wrote a one-sided essay, or covered only one ruler/era instead of comparing across the period (+5 SPaG).',
    watchLine:
      'One-sided essays or covering only one ruler/era cap you at 10/20 (Level 2); sustain a balanced judgement across multiple rulers/phases (+5 SPaG).',
    drillOptions: [
      {
        id: 'cap_ocr_p_q5',
        label:
          'Narrated events, argued only one side, or focused on a single ruler/era instead of reaching a sustained judgement across the period (caps at 10/20)',
        isCorrect: true,
      },
      {
        id: 'trap_ocr_p_q5_ao3',
        label: 'Forgot to evaluate two unseen ancient passages inside Question 5*',
        isCorrect: false,
      },
      {
        id: 'trap_ocr_p_q5_zero_spag',
        label: 'Question 5* carries 0 SPaG marks so spelling does not affect your total',
        isCorrect: false,
      },
    ],
    drillVerdict:
      'Capped at 10/20 (Level 2): OCR Period Study Q5* carries 10 AO1 + 10 AO2 + 5 SPaG — weigh both sides across multiple rulers/eras (minimum two eras on Foundations of Rome) with a sustained judgement.',
    fallbackScript:
      'Overall, the early rulers made big changes that helped Rome/Persia grow stronger, and there were many famous battles and reforms during this period.',
    fallbackBadge: 'Level 2 One-Sided · 8 / 20 Marks',
  },
};

function buildOcrDepthRules(unitId) {
  if (unitId === 'ocr_alexander') {
    return {
      ocr_discrete_5: {
        capScore: 2,
        cappedLine:
          'Vague phrases (‘fought bravely’, ‘big battle’) or mixing up Granicus River, Issus, and Gaugamela score 0 marks — give exact names, numbers, and dates BC.',
        watchLine:
          'Vague phrases (‘fought bravely’, ‘big battle’) or mixing up Granicus River, Issus, and Gaugamela score 0 marks — give exact names, numbers, and dates BC.',
        drillOptions: [
          {
            id: 'cap_ocr_alex_q16',
            label:
              'Used vague phrases or confused Granicus River, Issus, and Gaugamela (or called the Alexander Sarcophagus Alexander’s own tomb)',
            isCorrect: true,
          },
          {
            id: 'trap_ocr_alex_q16_essay',
            label: 'Failed to write full analytical paragraphs with a conclusion',
            isCorrect: false,
          },
          {
            id: 'trap_ocr_alex_q16_spag',
            label: 'Lost 5 SPaG marks for writing short factual answers',
            isCorrect: false,
          },
        ],
        drillVerdict:
          '0 marks for vague recall or battle mix-ups: Q16 rewards crisp, exact facts — e.g. Granicus River (334 BC), Issus (333 BC), Gaugamela (331 BC), and remembering the Alexander Sarcophagus was a later Hellenistic tomb, not Alexander’s.',
        fallbackScript:
          'Alexander won a big battle against Darius because he was a brave general with a strong army, and the Alexander Sarcophagus is the tomb where Alexander himself was buried.',
        fallbackBadge: 'Common Q16 Trap · 0–1 / 5 Marks',
      },

      ocr_learn_5: {
        capScore: 3,
        cappedLine:
          'Capped at 3/5 (Level 2): paraphrased Passage A lightly without developed inferences backed by exact details from the text.',
        watchLine:
          'Capped at 3/5 (Level 2): paraphrased Passage A lightly without developed inferences backed by exact details from the text.',
        drillOptions: [
          {
            id: 'cap_ocr_alex_q17',
            label:
              'Repeated the topic generally without pulling exact details from Passage A into developed inferences (caps at Level 2)',
            isCorrect: true,
          },
          {
            id: 'trap_ocr_alex_q17_nonpresc',
            label: 'Forgot to cite Curtius Rufus or Herodotus alongside Passage A',
            isCorrect: false,
          },
          {
            id: 'trap_ocr_alex_q17_spag',
            label: 'Missed 5 SPaG marks for short sentence structure',
            isCorrect: false,
          },
        ],
        drillVerdict:
          'Capped at Level 2 (max 3/5): Q17 tests AO3 from the printed passage. Extract 2–3 exact details or short quotes from Passage A and explain what each shows.',
        fallbackScript:
          'Passage A shows that Alexander was a brilliant commander who cared about his soldiers and wanted to win glory.',
        fallbackBadge: 'Level 1–2 Trap · 2 / 5 Marks',
      },

      ocr_accuracy_5: {
        capScore: 3,
        cappedLine:
          'Capped at 3/5 (Level 2): judged author bias (‘Arrian/Plutarch just exaggerated’) instead of testing Passage A’s specific claims against wider knowledge and sources.',
        watchLine:
          'Capped at 3/5 (Level 2): judged author bias (‘Arrian/Plutarch just exaggerated’) instead of testing Passage A’s specific claims against wider knowledge and sources.',
        drillOptions: [
          {
            id: 'cap_ocr_alex_q18',
            label:
              'Dismissed the writer with generic ‘later Roman bias’ instead of testing Passage A’s claims against wider knowledge and sources (caps at Level 2)',
            isCorrect: true,
          },
          {
            id: 'trap_ocr_alex_q18_modern',
            label: 'Forgot to quote a modern historian to challenge the ancient writer',
            isCorrect: false,
          },
          {
            id: 'trap_ocr_alex_q18_dates',
            label: 'Forgot to list Alexander’s successors’ wars after 323 BC',
            isCorrect: false,
          },
        ],
        drillVerdict:
          'Capped at Level 2 (max 3/5): calling Arrian or Plutarch ‘biased’ without testing specific claims in Passage A against their earlier sources (Ptolemy, Aristobulus, Royal Journals) and wider knowledge caps your mark.',
        fallbackScript:
          'Passage A is not accurate because Arrian and Plutarch wrote hundreds of years after Alexander died and just repeated exaggerated stories.',
        fallbackBadge: 'Level 2 Generic Bias · 2 / 5 Marks',
      },

      ocr_depth_explain_10: {
        capScore: 6,
        cappedLine:
          'Capped at Level 2–3 (5–6/10): narrated events or gave generic leadership claims instead of analysing specific causes/effects (0 source-reliability marks on Q19).',
        watchLine:
          'Capped at Level 2–3 (5–6/10): narrated events or gave generic leadership claims instead of analysing specific causes/effects (0 source-reliability marks on Q19).',
        drillOptions: [
          {
            id: 'cap_ocr_alex_q19',
            label:
              'Told the story of events chronologically instead of analysing specific historical reasons and consequences (caps at Level 2)',
            isCorrect: true,
          },
          {
            id: 'trap_ocr_alex_q19_ao3',
            label: 'Forgot to evaluate the reliability of Arrian and Plutarch',
            isCorrect: false,
          },
          {
            id: 'trap_ocr_alex_q19_spag',
            label: 'Lost 5 SPaG marks by not writing an evaluative conclusion',
            isCorrect: false,
          },
        ],
        drillVerdict:
          'Capped at Level 2 (max 5/10): Q19 tests AO1+AO2 (5+5) with zero source-reliability marks. Explain multiple distinct causal or significance points backed by exact 356–323 BC evidence.',
        fallbackScript:
          'First Alexander marched across Asia and fought the Persians, and then his troops got tired so things changed later on.',
        fallbackBadge: 'Level 2 Narrative · 4 / 10 Marks',
      },

      ocr_depth_essay_20: {
        capScore: 8,
        cappedLine:
          'Capped at 8/20 (Level 2): omitted or failed to evaluate prescribed ancient sources (Source Dependency Cap; stay inside 356–323 BC, 0 SPaG).',
        watchLine:
          'Leaving out prescribed ancient sources caps essays at 8/20 (Level 2); evaluate Arrian, Plutarch, Diodorus, or material evidence for top band (0 SPaG).',
        drillOptions: [
          {
            id: 'cap_ocr_alex_q20',
            label:
              'Omitted or failed to evaluate prescribed ancient sources — the OCR Source Dependency Cap holds even strong essays at 8/20 (Level 2)',
            isCorrect: true,
          },
          {
            id: 'trap_ocr_alex_q20_spag',
            label: 'Lost 5 SPaG marks on Question 20* for weak punctuation',
            isCorrect: false,
          },
          {
            id: 'trap_ocr_alex_q20_nonpresc',
            label: 'Forgot to cite non-prescribed writers like Herodotus and Livy',
            isCorrect: false,
          },
        ],
        drillVerdict:
          'Capped at 8/20 (Level 2 — Source Dependency Cap): half of Q20* is AO3 (10/20). Even a detailed factual essay without evaluated prescribed sources (Arrian, Plutarch, Diodorus, or coins/sculpture) cannot pass 8/20 (0 SPaG on Section D).',
        fallbackScript:
          'Alexander achieved huge military victories from Granicus to the Hydaspes between 334 and 326 BC, though his heavy drinking and adoption of Persian dress caused tension with Macedonian veterans.',
        fallbackBadge: 'Level 2 Source Cap · 8 / 20 Marks',
      },
    };
  }

  // Default OCR Depth: ocr_cleopatra
  return {
    ocr_discrete_5: {
      capScore: 2,
      cappedLine:
        'Vague phrases (‘gathered ships’), confusing Aphrodite (Tarsus) with Isis (Dendera), or judging modern beauty on coins instead of royal diadem/hooked nose score 0 marks.',
      watchLine:
        'Vague phrases (‘gathered ships’), confusing Aphrodite (Tarsus) with Isis (Dendera), or judging modern beauty on coins instead of royal diadem/hooked nose score 0 marks.',
      drillOptions: [
        {
          id: 'cap_ocr_q11_vague',
          label:
            'Used vague phrases or mixed up key icons (e.g. ‘gathered ships’, saying Isis instead of Aphrodite at Tarsus, or describing beauty on coins instead of royal diadem/hooked nose)',
          isCorrect: true,
        },
        {
          id: 'trap_ocr_q11_essay',
          label: 'Failed to write full analytical paragraphs with a conclusion',
          isCorrect: false,
        },
        {
          id: 'trap_ocr_q11_spag',
          label: 'Lost SPaG marks for using short bullet phrases',
          isCorrect: false,
        },
      ],
      drillVerdict:
        '0 marks for vague recall or icon mix-ups: Q11 rewards short, exact facts — e.g. Aphrodite at Tarsus (Isis at Dendera), hooked nose and royal diadem on coins, and exact Actium fleet/ship types (quinqueremes vs liburnians).',
      fallbackScript:
        'At Tarsus Cleopatra dressed as the Egyptian goddess Isis to impress Antony, her coins show she was physically attractive, and before Actium they gathered a large army and lots of ships.',
      fallbackBadge: 'Common Q11 Trap · 0–1 / 5 Marks',
    },

    ocr_learn_5: {
      capScore: 3,
      cappedLine:
        'Capped at 3/5 (Level 2): paraphrased Passage A lightly without developed inferences backed by exact details from the text.',
      watchLine:
        'Capped at 3/5 (Level 2): paraphrased Passage A lightly without developed inferences backed by exact details from the text.',
      drillOptions: [
        {
          id: 'cap_ocr_q12_infer',
          label:
            'Repeated the topic generally without pulling exact details from Passage A into developed inferences (caps at Level 2)',
          isCorrect: true,
        },
        {
          id: 'trap_ocr_q12_nonpresc',
          label: 'Forgot to cite Herodotus or Livy alongside Passage A',
          isCorrect: false,
        },
        {
          id: 'trap_ocr_q12_spag',
          label: 'Missed 5 SPaG marks for short sentence structure',
          isCorrect: false,
        },
      ],
      drillVerdict:
        'Capped at Level 2 (max 3/5): Q12 tests AO3 from the printed passage. Pull out 2–3 exact details or short quotes from Passage A and explain what each reveals about the question focus.',
      fallbackScript:
        'Passage A shows that Cleopatra was an important queen in Egypt who had a big impact on Roman politics and knew how to talk to powerful Roman leaders.',
      fallbackBadge: 'Level 1–2 Trap · 2 / 5 Marks',
    },

    ocr_accuracy_5: {
      capScore: 3,
      cappedLine:
        'Capped at 3/5 (Level 2): judged author bias (‘just Augustan propaganda’) instead of testing specific details in Passage A against wider knowledge.',
      watchLine:
        'Capped at 3/5 (Level 2): judged author bias (‘just Augustan propaganda’) instead of testing specific details in Passage A against wider knowledge.',
      drillOptions: [
        {
          id: 'cap_ocr_q13_propaganda',
          label:
            'Dismissed the author as biased or ‘just Augustan propaganda’ instead of testing Passage A’s details against wider knowledge (caps at Level 2)',
          isCorrect: true,
        },
        {
          id: 'trap_ocr_q13_modern',
          label: 'Forgot to quote a modern historian to challenge the ancient writer',
          isCorrect: false,
        },
        {
          id: 'trap_ocr_q13_dates',
          label: 'Forgot to discuss Augustus’s 27 BC settlement after Cleopatra’s death',
          isCorrect: false,
        },
      ],
      drillVerdict:
        'Capped at Level 2 (max 3/5): calling Roman writers ‘biased Augustan propaganda’ without testing specific claims in Passage A against wider knowledge (and other prescribed sources) caps your mark. Even Augustan texts are valuable for showing how Octavian justified war.',
      fallbackScript:
        'Passage A is not accurate at all because it was written under Augustus, so it is just biased Augustan propaganda designed to make Cleopatra look bad and cannot be trusted.',
      fallbackBadge: 'Level 2 Propaganda Reflex · 2 / 5 Marks',
    },

    ocr_depth_explain_10: {
      capScore: 6,
      cappedLine:
        'Capped at Level 2–3 (5–6/10): described events or blamed vague ‘Roman xenophobia’ instead of explaining Republican politics in depth (zero source-reliability marks on Q14).',
      watchLine:
        'Capped at Level 2–3 (5–6/10): described events or blamed vague ‘Roman xenophobia’ instead of explaining Republican politics in depth (zero source-reliability marks on Q14).',
      drillOptions: [
        {
          id: 'cap_ocr_q14_xenophobia',
          label:
            'Described events or relied on vague ‘Romans hated all foreigners’ claims instead of explaining specific political causes (caps at Level 2)',
          isCorrect: true,
        },
        {
          id: 'trap_ocr_q14_ao3',
          label: 'Forgot to evaluate the bias and provenance of Plutarch and Virgil',
          isCorrect: false,
        },
        {
          id: 'trap_ocr_q14_spag',
          label: 'Lost 5 SPaG marks by not writing an evaluative conclusion',
          isCorrect: false,
        },
      ],
      drillVerdict:
        'Capped at Level 2 (max 5/10): Q14 tests AO1+AO2 (5+5) with zero source-reliability marks. Avoid vague ‘Roman xenophobia’ clichés — explain the exact political, financial, and Republican fears of kingship and client-state power.',
      fallbackScript:
        'Romans were angry with Cleopatra mainly because Romans hated all foreigners and did not want an Egyptian outsider living in Rome or getting involved with Roman leaders.',
      fallbackBadge: 'Level 2 Cliché Trap · 4 / 10 Marks',
    },

    ocr_depth_essay_20: {
      capScore: 8,
      cappedLine:
        'Capped at 8/20 (Level 2): omitted or failed to evaluate prescribed ancient sources (Source Dependency Cap; stay strictly inside 69–30 BC, 0 SPaG).',
      watchLine:
        'Leaving out prescribed ancient sources caps essays at 8/20 (Level 2); evaluate at least two prescribed sources strictly inside 69–30 BC for top band (0 SPaG).',
      drillOptions: [
        {
          id: 'cap_ocr_q15_nosources',
          label:
            'Omitted or failed to evaluate prescribed ancient sources — the OCR Source Dependency Cap holds even strong essays at 8/20 (Level 2)',
          isCorrect: true,
        },
        {
          id: 'trap_ocr_q15_spag',
          label: 'Lost 5 SPaG marks on Question 15* for weak punctuation',
          isCorrect: false,
        },
        {
          id: 'trap_ocr_q15_herodotus',
          label: 'Forgot to cite earlier historians such as Herodotus and Livy',
          isCorrect: false,
        },
      ],
      drillVerdict:
        'Capped at 8/20 (Level 2 — Source Dependency Cap): half of Q15* is AO3 (10/20). Even a brilliant factual essay without evaluated prescribed sources (Plutarch, Suetonius, Cassius Dio, Cicero, Velleius Paterculus, Virgil, Horace, Dendera reliefs, or coins) cannot pass 8/20. Stay inside 69–30 BC (0 SPaG on Section C).',
      fallbackScript:
        'Cleopatra made several bold political choices between 69 and 30 BC, allying first with Julius Caesar and then with Mark Antony to protect her Macedonian Greek throne. Although Octavian eventually defeated them at Actium in 31 BC, her strategy kept Egypt independent for nearly twenty years.',
      fallbackBadge: 'Level 2 Source Cap · 8 / 20 Marks',
    },
  };
}

function getCapRuleForUnitAndFamily(unitId, capFamily) {
  if (!capFamily) return null;
  if (EDEXCEL_P1_UNITS.has(unitId)) {
    const siteRules = buildEdexcelPaper1SiteRules(unitId);
    if (siteRules[capFamily]) return siteRules[capFamily];
    return EDEXCEL_SHARED_RULES[capFamily] || null;
  }
  if (EDEXCEL_P2_PERIOD_UNITS.has(unitId) || EDEXCEL_P2_DEPTH_UNITS.has(unitId) || EDEXCEL_P3_UNITS.has(unitId)) {
    return EDEXCEL_SHARED_RULES[capFamily] || null;
  }
  if (AQA_1A_UNITS.has(unitId)) {
    return AQA_RULES[capFamily] || null;
  }
  if (AQA_2A_UNITS.has(unitId)) {
    return buildAqaPaper2ARules(unitId)[capFamily] || null;
  }
  if (AQA_1B_UNITS.has(unitId)) {
    if (capFamily === 'aqa_account_8') return buildAqa1BAccountRule();
    return AQA_RULES[capFamily] || null;
  }
  if (AQA_2B_UNITS.has(unitId)) {
    return buildAqaPaper2BRules(unitId)[capFamily] || null;
  }
  if (OCR_PERIOD_UNITS.has(unitId)) {
    return OCR_PERIOD_RULES[capFamily] || null;
  }
  if (OCR_DEPTH_UNITS.has(unitId)) {
    return buildOcrDepthRules(unitId)[capFamily] || null;
  }
  return null;
}

export function resolveQuestionCapFamily({
  unitId = '',
  family = '',
  qType = '',
  questionText = '',
  marks = 0,
  qCode = '',
} = {}) {
  const uid = String(unitId || '').trim();
  if (!isExaminerCapEnabledUnit(uid)) return '';

  const fam = String(family || '').toLowerCase();
  const typeLow = String(qType || '').toLowerCase();
  const textLow = String(questionText || '').toLowerCase();
  const codeLow = String(qCode || '').toLowerCase();
  const numMarks = parseInt(marks, 10) || 0;

  // 1. Edexcel Paper 1 (Crime, Medicine, Warfare, Migrants)
  if (EDEXCEL_P1_UNITS.has(uid)) {
    if (
      fam === 'followup' ||
      typeLow.includes('followup') ||
      typeLow.includes('follow_up') ||
      typeLow.includes('follow-up') ||
      /\bfollow[\s-]+up\b/.test(textLow) ||
      codeLow.includes('2(b)') ||
      codeLow === '2b'
    ) {
      return 'edexcel_followup_4';
    }
    if (fam === 'features' || typeLow.includes('feature') || /\bdescribe\s+(?:one|two)\s+features?\b/.test(textLow)) {
      return 'edexcel_features_4';
    }
    if (fam === 'utility' || typeLow.includes('utility') || /\bhow\s+useful\b/.test(textLow)) {
      return 'edexcel_utility_8';
    }
    if (
      fam.startsWith('comparison') ||
      typeLow.includes('4-mark') ||
      typeLow.includes('difference') ||
      typeLow.includes('similarity') ||
      typeLow.includes('comparison') ||
      /\bexplain\s+one\s+way\s+in\s+which\b/.test(textLow)
    ) {
      return 'edexcel_comparison_4';
    }
    if (fam === 'causation' || typeLow.includes('12') || /\bexplain\s+why\b/.test(textLow) || numMarks === 12) {
      return 'edexcel_causation_12';
    }
    if (
      fam === 'verdict' ||
      typeLow.includes('16') ||
      typeLow.includes('verdict') ||
      typeLow.includes('evaluative') ||
      /\bhow\s+far\s+do\s+you\s+agree\b/.test(textLow) ||
      numMarks >= 16
    ) {
      return 'edexcel_verdict_16';
    }
    return '';
  }

  // 2. Edexcel Paper 2 Period Study (Middle East, American West, Cold War)
  if (EDEXCEL_P2_PERIOD_UNITS.has(uid)) {
    if (fam.startsWith('consequence') || typeLow.includes('consequence') || /\bconsequence\b/.test(textLow) || typeLow === '4-mark' || numMarks === 4) {
      return 'edexcel_consequence_4';
    }
    if (fam === 'narrative' || typeLow.includes('narrative') || /\bnarrative\s+account\b/.test(textLow)) {
      return 'edexcel_narrative_8';
    }
    if (fam === 'importance' || typeLow.includes('importance') || /\bimportance\s+of\b/.test(textLow) || numMarks === 8) {
      return 'edexcel_importance_8';
    }
    return '';
  }

  // 3. Edexcel Paper 2 British Depth (Anglo-Saxon & Norman, Richard & John, Henry VIII, EEE)
  if (EDEXCEL_P2_DEPTH_UNITS.has(uid)) {
    if (typeLow.includes('feature_2') || numMarks === 2) {
      return 'edexcel_feature_2';
    }
    if (fam === 'features' || typeLow.includes('feature') || /\bdescribe\s+(?:one|two)\s+features?\b/.test(textLow) || numMarks === 4) {
      return 'edexcel_depth_features_4';
    }
    if (fam === 'causation' || typeLow.includes('12') || typeLow.includes('explain') || /\bexplain\s+why\b/.test(textLow) || numMarks === 12) {
      return 'edexcel_causation_12';
    }
    if (
      fam === 'verdict' ||
      typeLow.includes('16') ||
      typeLow.includes('evaluative') ||
      typeLow.includes('verdict') ||
      /\bhow\s+far\s+do\s+you\s+agree\b/.test(textLow) ||
      numMarks >= 16
    ) {
      return 'edexcel_depth_verdict_16';
    }
    return '';
  }

  // 4. Edexcel Paper 3 Modern Depth (Russia, Weimar, USA)
  if (EDEXCEL_P3_UNITS.has(uid)) {
    if (fam === 'inference' || typeLow.includes('inference') || /\binfer\s+from\s+source\b/.test(textLow)) {
      return 'edexcel_inference_4';
    }
    if (fam === 'utility' || typeLow.includes('utility') || /\bhow\s+useful\b/.test(textLow)) {
      return 'edexcel_utility_8';
    }
    if (fam === 'interp_diff' || typeLow.includes('interp_diff') || typeLow.includes('difference') || /\bmain\s+difference\b/.test(textLow)) {
      return 'edexcel_interp_diff_4';
    }
    if (fam === 'interp_why' || typeLow.includes('interp_why') || typeLow.includes('why interpretations') || /\breason\s+why\s+interpretations\b/.test(textLow)) {
      return 'edexcel_interp_why_4';
    }
    if (typeLow.includes('historical interpretation') && numMarks === 4) {
      return /\bdiffer\b|\bwhy\b/.test(textLow)
        ? /\bmain\s+difference\b/.test(textLow)
          ? 'edexcel_interp_diff_4'
          : 'edexcel_interp_why_4'
        : 'edexcel_interp_diff_4';
    }
    if (
      fam === 'interp_verdict' ||
      fam === 'verdict' ||
      typeLow.includes('16') ||
      typeLow.includes('verdict') ||
      /\bhow\s+far\s+do\s+you\s+agree\b/.test(textLow) ||
      numMarks >= 16
    ) {
      return 'edexcel_interp_verdict_16';
    }
    if (fam === 'causation' || typeLow.includes('12') || /\bexplain\s+why\b/.test(textLow) || numMarks === 12) {
      return 'edexcel_causation_12';
    }
    if (typeLow === '4-mark' || numMarks === 4) {
      return 'edexcel_inference_4';
    }
    return '';
  }

  // 5. AQA Paper 1A Period Study (Germany, America)
  if (AQA_1A_UNITS.has(uid)) {
    if (fam === 'aqa_interp_diff_4' || typeLow.includes('aqa_interp_diff_4') || /\bhow\s+does\s+interpretation\b|\binterpretations.*\bdiffer\b/.test(textLow)) {
      return 'aqa_interp_diff_4';
    }
    if (fam === 'aqa_interp_why_4' || typeLow.includes('aqa_interp_why_4') || /\bwhy\s+(?:might|do)\s+(?:the\s+authors|interpretations)\b/.test(textLow)) {
      return 'aqa_interp_why_4';
    }
    if (fam === 'aqa_interp_convincing_8' || typeLow.includes('aqa_interp_convincing_8') || /\bmore\s+convincing\b/.test(textLow)) {
      return 'aqa_interp_convincing_8';
    }
    if (fam === 'aqa_describe_4' || typeLow.includes('aqa_describe_4') || /\bdescribe\s+two\b/.test(textLow)) {
      return 'aqa_describe_4';
    }
    if (fam === 'aqa_in_what_ways_8' || typeLow.includes('aqa_in_what_ways_8') || /\bin\s+what\s+ways\b/.test(textLow)) {
      return 'aqa_in_what_ways_8';
    }
    if (fam === 'aqa_two_bullets_12' || typeLow.includes('aqa_two_bullets_12') || numMarks === 12) {
      return 'aqa_two_bullets_12';
    }
    return '';
  }

  // 6. AQA Paper 1B Wider World Depth (Conflict Interwar, Cold War)
  if (AQA_1B_UNITS.has(uid)) {
    if (fam === 'aqa_source_know_4' || typeLow.includes('aqa_source_know_4') || /\bhow\s+do\s+you\s+know\b/.test(textLow)) {
      return 'aqa_source_know_4';
    }
    if (fam === 'aqa_utility_12' || typeLow.includes('aqa_utility_12') || (/\bhow\s+useful\b/.test(textLow) && numMarks === 12)) {
      return 'aqa_utility_12';
    }
    if (fam === 'aqa_account_8' || typeLow.includes('aqa_account_8') || /\bwrite\s+an\s+account\b/.test(textLow)) {
      return 'aqa_account_8';
    }
    if (fam === 'aqa_essay_16_spag' || typeLow.includes('aqa_essay_16_spag') || numMarks >= 16) {
      return 'aqa_essay_16_spag';
    }
    return '';
  }

  // 7. AQA Paper 2A Thematic Study (Health and the People)
  if (AQA_2A_UNITS.has(uid)) {
    if (fam === 'aqa_utility_8' || typeLow.includes('aqa_utility_8') || /\bhow\s+useful\b/.test(textLow)) {
      return 'aqa_utility_8';
    }
    if (fam === 'aqa_significance_8' || typeLow.includes('aqa_significance_8') || /\bsignificance\b/.test(textLow)) {
      return 'aqa_significance_8';
    }
    if (fam === 'aqa_compare_8' || typeLow.includes('aqa_compare_8') || /\bsimilar\b|\bdifferent\b|\bcompare\b/.test(textLow)) {
      return 'aqa_compare_8';
    }
    if (fam === 'aqa_factors_16_spag' || typeLow.includes('aqa_factors_16_spag') || numMarks >= 16) {
      return 'aqa_factors_16_spag';
    }
    return '';
  }

  // 8. AQA Paper 2B British Depth (Norman England, Elizabethan England)
  if (AQA_2B_UNITS.has(uid)) {
    if (fam.includes('interp') || typeLow.includes('interpretation') || /\bhow\s+convincing\b/.test(textLow)) {
      return 'aqa_interpretation_8';
    }
    if (fam.includes('importance') || typeLow.includes('importance') || /\bwhat\s+was\s+important\b/.test(textLow)) {
      return 'aqa_importance_8';
    }
    if (fam.includes('account') || typeLow.includes('account') || /\bwrite\s+an\s+account\b/.test(textLow)) {
      return 'aqa_account_8';
    }
    if (fam.includes('historic_env') || typeLow.includes('historic_env') || numMarks >= 16) {
      return 'aqa_historic_env_16';
    }
    return '';
  }

  // 9. OCR J198 Period Study (Persian Empire, Foundations of Rome)
  if (OCR_PERIOD_UNITS.has(uid)) {
    if (typeLow.includes('discrete_4') || numMarks === 4) {
      return 'ocr_discrete_4';
    }
    if (fam === 'ocr_outline_6' || typeLow.includes('outline_6') || numMarks === 6) {
      return 'ocr_outline_6';
    }
    if (fam === 'ocr_passage_10' || typeLow.includes('passage_10') || numMarks === 10) {
      return 'ocr_passage_10';
    }
    if (fam === 'ocr_passage_15' || typeLow.includes('passage_15') || numMarks === 15) {
      return 'ocr_passage_15';
    }
    if (fam === 'ocr_period_essay' || typeLow.includes('period_essay') || typeLow.includes('essay_20') || numMarks >= 20) {
      return 'ocr_period_essay_20';
    }
    return '';
  }

  // 10. OCR J198 Depth Study (Alexander, Cleopatra)
  if (OCR_DEPTH_UNITS.has(uid)) {
    if (fam === 'ocr_discrete_5' || typeLow.includes('discrete')) {
      return 'ocr_discrete_5';
    }
    if (fam === 'ocr_learn_5' || typeLow.includes('learn') || /\bwhat\s+can\s+we\s+learn\b/.test(textLow)) {
      return 'ocr_learn_5';
    }
    if (fam === 'ocr_accuracy_5' || typeLow.includes('accuracy') || /\bhow\s+accurate\b/.test(textLow)) {
      return 'ocr_accuracy_5';
    }
    if (fam === 'ocr_depth_explain_10' || typeLow.includes('explain_10') || numMarks === 10) {
      return 'ocr_depth_explain_10';
    }
    if (fam === 'ocr_depth_essay' || typeLow.includes('essay_20') || numMarks >= 20) {
      return 'ocr_depth_essay_20';
    }
    return '';
  }

  return '';
}

function parseTierNumericScore(tierKey = '', tierObj = {}) {
  const scoreStr = String(tierObj?.score || '');
  const scoreMatch = scoreStr.match(/(\d+)\s*\//);
  if (scoreMatch) return parseInt(scoreMatch[1], 10);
  const titleMatch = String(tierObj?.title || '').match(/(\d+)\s*\//);
  if (titleMatch) return parseInt(titleMatch[1], 10);
  const keyMatch = String(tierKey || '').match(/^tier_(\d+)m$/i);
  if (keyMatch) return parseInt(keyMatch[1], 10);
  return null;
}

/**
 * Returns the single plain-English Examiner Cap line for the Level 2 / middle tier tab
 * inside Lesson Exam Practice, or '' if not applicable.
 */
export function getLessonTierCapCallout({
  unitId = '',
  q = {},
  tierKey = '',
  tierObj = {},
  tierIndex = 0,
  totalTiers = 0,
  isTop = false,
} = {}) {
  if (!isExaminerCapEnabledUnit(unitId) || isTop) return '';

  const isTargetTier =
    tierKey === 'tier_l2' ||
    (totalTiers >= 3 ? tierIndex === 1 : tierIndex === 0);
  if (!isTargetTier) return '';

  if (tierObj && typeof tierObj.examiner_cap === 'string' && tierObj.examiner_cap.trim()) {
    return tierObj.examiner_cap.trim();
  }

  const capFamily = resolveQuestionCapFamily({
    unitId,
    qType: q?.type || q?.tariff || '',
    questionText: q?.question || q?.questionText || '',
    marks: q?.marks || 0,
    qCode: q?.qCode || q?.q_number || '',
  });
  const rule = getCapRuleForUnitAndFamily(unitId, capFamily);
  if (!rule) return '';

  const tierScore = parseTierNumericScore(tierKey, tierObj);
  if (tierScore !== null && tierScore <= rule.capScore) {
    return rule.cappedLine;
  }
  return rule.watchLine || rule.cappedLine;
}

/**
 * Returns board-specific Examiner drill options, verdict, and optional fallback script
 * for enabled GCSE units in Mobile Exam Trainer, or null otherwise.
 */
export function buildBoardExaminerDrillOverride({
  unitId = '',
  family = '',
  qType = '',
  questionText = '',
  marks = 0,
  qCode = '',
} = {}) {
  if (!isExaminerCapEnabledUnit(unitId)) return null;

  const capFamily = resolveQuestionCapFamily({
    unitId,
    family,
    qType,
    questionText,
    marks,
    qCode,
  });
  const rule = getCapRuleForUnitAndFamily(unitId, capFamily);
  if (!rule) return null;

  return {
    capFamily,
    options: rule.drillOptions.map((o) => ({ ...o })),
    examinerVerdict: rule.drillVerdict,
    fallbackScript: rule.fallbackScript || '',
    fallbackBadge: rule.fallbackBadge || '',
  };
}
