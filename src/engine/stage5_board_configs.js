/**
 * src/engine/stage5_board_configs.js
 *
 * Declarative exam-board configuration profiles for Stage-5 Written & Exam Practice:
 *  - Pearson Edexcel GCSE (9–1) History (1HI0)
 *  - AQA GCSE History (8145)
 *  - Cambridge OCR GCSE (9–1) Ancient History (J198)
 *  - Key Stage 3 Companion Workbooks
 *
 * Provides calm board accents, paper subtitles, OCR J198 features (Green Direct-Quote
 * highlighting, optional AO1/AO2/AO3 breakdown toggle, Period-Study Passage A rule banner,
 * and Live Examiner Reductive-Trap Detector), and concise on-demand Planning & Structure
 * guidance for every question type across all 28 GCSE units.
 */

import { getCanonicalGcsePaperCode } from './lesson_exam_practice_panel.js';
import { detectExamBoardId } from './exam_practice_adapter.js';

export const OCR_REDUCTIVE_TRAPS = [
  {
    rx: /\b(?:wasn'?t\s+there|was\s+not\s+there|not\s+an?\s+eyewitness|never\s+met\s+him|never\s+met\s+her)\b/i,
    bad: '“He wasn’t there / not an eyewitness”',
    fix: 'OCR Examiners penalise dismissing ancient historians just for writing later! Name the earlier lost eyewitness sources they DID use (e.g. Arrian used King Ptolemy and Aristobulus; Plutarch cited royal letters and court diarists; Herodotus gathered Persian/Lydian oral traditions).',
  },
  {
    rx: /\b(?:bestseller|make\s+money|sell\s+books|sell\s+copies)\b/i,
    bad: '“Writing a bestseller / to make money”',
    fix: 'Anachronism trap! Ancient writers like Plutarch, Livy, and Herodotus did NOT earn royalties from book sales—explain their moral, philosophical, or political purpose instead.',
  },
  {
    rx: /\barmchair\s+historian\b/i,
    bad: '“Armchair historian”',
    fix: '2025 Examiner Report warning: avoid calling Livy or Virgil an “armchair historian”. Discuss Livy’s patriotic moral exempla or Virgil’s Augustan epic genre instead.',
  },
  {
    rx: /\b(?:gaslight\w*|love\s*bomb\w*|gold\s*digger|toxic\s+relationship|social\s+media)\b/i,
    bad: 'Modern relationship slang (“gaslighter / toxic / gold digger”)',
    fix: '2025 Examiner Report warning: never judge ancient rulers with modern TikTok/relationship slang—use Hellenistic dynastic politics, Roman client-kingship, and patriarchal norms.',
  },
];

export function getStage5BoardConfig(unitId = '', unitData = null, opts = {}) {
  const uid = String(unitId || unitData?.id || '').trim();
  const boardId = opts.isKs3 ? 'KS3' : detectExamBoardId(uid, unitData);
  const paperCode = getCanonicalGcsePaperCode(uid);

  const isOcr = boardId === 'OCR_J198';
  const isOcrDepth =
    isOcr &&
    Boolean(
      unitData?.is_ocr_depth_study ||
        uid === 'ocr_alexander' ||
        uid === 'ocr_cleopatra',
    );
  const isOcrPeriod = isOcr && !isOcrDepth;
  const isAqa = boardId === 'AQA_8145';
  const isEdexcel = boardId === 'EDEXCEL_1HI0';
  const isKs3 = boardId === 'KS3';
  const isPaper3 = ['weimar_nazi_germany', 'russia_soviet_union', 'maos_china', 'usa'].includes(uid);

  if (isKs3) {
    return {
      boardId,
      isKs3: true,
      isGCSE: false,
      isOcr: false,
      isOcrDepth: false,
      isOcrPeriod: false,
      isAqa: false,
      isEdexcel: false,
      isPaper3: false,
      accentColor: '#0f766e',
      accentSoftBg: '#f0fdfa',
      accentSoftBorder: '#99f6e4',
      iconClass: 'fa-book-open-reader',
      heading: 'Pupil Workbook Activities • Key Stage 3',
      subtitle: 'Select any task below to view scaffolding, timers & model answers',
      bulletHeading: 'You may use the following in your answer:',
      showBulletOwnKnowledgeNote: false,
      features: {
        greenQuoteHighlight: false,
        aoBreakdownToggle: false,
        periodStudyPassageRuleBanner: false,
        reductiveTrapDetector: false,
      },
    };
  }

  if (isOcr) {
    const tariffLine = isOcrDepth
      ? 'Depth Study Tariffs (5m • 5m • 10m • 20m)'
      : 'Period Study Tariffs (4m • 6m • 10m • 15m • 20m + 5 SPaG)';
    return {
      boardId,
      isKs3: false,
      isGCSE: true,
      isOcr: true,
      isOcrDepth,
      isOcrPeriod,
      isAqa: false,
      isEdexcel: false,
      isPaper3: false,
      accentColor: '#9a3412',
      accentSoftBg: '#fff7ed',
      accentSoftBorder: '#fdba74',
      iconClass: 'fa-landmark-dome',
      heading: 'Stage 5: Written & Exam Practice',
      subtitle: `Cambridge OCR J198 • ${paperCode} • ${tariffLine}`,
      bulletHeading: 'In your answer you should consider:',
      showBulletOwnKnowledgeNote: false,
      features: {
        greenQuoteHighlight: true,
        aoBreakdownToggle: true,
        periodStudyPassageRuleBanner: isOcrPeriod,
        reductiveTrapDetector: true,
      },
    };
  }

  if (boardId === 'CIE_0470') {
    return {
      boardId,
      isKs3: false,
      isGCSE: true,
      isOcr: false,
      isOcrDepth: false,
      isOcrPeriod: false,
      isAqa: false,
      isCie: true,
      isEdexcel: false,
      isPaper3: false,
      accentColor: '#0f766e',
      accentSoftBg: '#f0fdfa',
      accentSoftBorder: '#99f6e4',
      iconClass: 'fa-globe',
      heading: 'Stage 5: Written & Exam Practice',
      subtitle: `Cambridge IGCSE (0470/0977) • ${paperCode} • Select any question for sources, planning, timers & tiered models`,
      bulletHeading: 'In your answer you should consider:',
      showBulletOwnKnowledgeNote: false,
      features: {
        greenQuoteHighlight: false,
        aoBreakdownToggle: false,
        periodStudyPassageRuleBanner: false,
        reductiveTrapDetector: false,
      },
    };
  }

  if (boardId === 'EDEXCEL_4HI1') {
    return {
      boardId,
      isKs3: false,
      isGCSE: true,
      isOcr: false,
      isOcrDepth: false,
      isOcrPeriod: false,
      isAqa: false,
      isIgcseEdexcel: true,
      isEdexcel: false,
      isPaper3: false,
      accentColor: '#0369a1',
      accentSoftBg: '#f0f9ff',
      accentSoftBorder: '#bae6fd',
      iconClass: 'fa-graduation-cap',
      heading: 'Stage 5: Written & Exam Practice',
      subtitle: `Pearson Edexcel International GCSE (4HI1) • ${paperCode} • Select any question for sources, planning, timers & tiered models`,
      bulletHeading: 'You may use the following in your answer:',
      showBulletOwnKnowledgeNote: true,
      features: {
        greenQuoteHighlight: false,
        aoBreakdownToggle: false,
        periodStudyPassageRuleBanner: false,
        reductiveTrapDetector: false,
      },
    };
  }

  if (isAqa) {
    return {
      boardId,
      isKs3: false,
      isGCSE: true,
      isOcr: false,
      isOcrDepth: false,
      isOcrPeriod: false,
      isAqa: true,
      isEdexcel: false,
      isPaper3: false,
      accentColor: '#5b21b6',
      accentSoftBg: '#faf5ff',
      accentSoftBorder: '#ddd6fe',
      iconClass: 'fa-graduation-cap',
      heading: 'Stage 5: Written & Exam Practice',
      subtitle: `AQA GCSE History • ${paperCode} • Select any question for sources, planning, timers & tiered models`,
      bulletHeading: 'Explain your answer with reference to BOTH bullet points:',
      showBulletOwnKnowledgeNote: false,
      features: {
        greenQuoteHighlight: false,
        aoBreakdownToggle: false,
        periodStudyPassageRuleBanner: false,
        reductiveTrapDetector: false,
      },
    };
  }

  return {
    boardId,
    isKs3: false,
    isGCSE: true,
    isOcr: false,
    isOcrDepth: false,
    isOcrPeriod: false,
    isAqa: false,
    isEdexcel: true,
    isPaper3,
    accentColor: '#1e3a8a',
    accentSoftBg: '#eff6ff',
    accentSoftBorder: '#bfdbfe',
    iconClass: 'fa-graduation-cap',
    heading: 'Stage 5: Written & Exam Practice',
    subtitle: `Pearson Edexcel GCSE • ${paperCode} • Select any question for sources, planning, timers & tiered models`,
    bulletHeading: 'You may use the following in your answer:',
    showBulletOwnKnowledgeNote: true,
    features: {
      greenQuoteHighlight: false,
      aoBreakdownToggle: false,
      periodStudyPassageRuleBanner: false,
      reductiveTrapDetector: false,
    },
  };
}

/**
 * Generates concise, board-calibrated structure steps & rubric rule for the on-demand
 * "Planning & Tips" drawer whenever a question does not already supply custom `scaffolding.steps`.
 */
export function resolveBoardStructureGuide(q, unitId = '', boardConfig = null) {
  const uid = String(unitId || '').trim();
  const cfg = boardConfig || getStage5BoardConfig(uid);
  const qRaw = String(q?.question || '');
  const qLower = qRaw.toLowerCase();
  const qType = String(q?.type || '').toLowerCase();
  const marks = parseInt(q?.marks, 10) || 4;

  // 1. OCR J198 Ancient History
  if (cfg.isOcr) {
    if (cfg.isOcrPeriod) {
      if (marks <= 4) {
        return {
          title: 'OCR Period Study Q1 Short-Answer Recall [4m • 4 mins]',
          steps: [
            { tag: 'AO1', text: 'Give crisp, direct factual answers (names, dates, places, or numbers) — full sentences are not required.' },
          ],
          rule: '1 mark per factual point. Move straight on once answered so you protect time for Q4 and Q5.',
        };
      }
      if (marks === 6) {
        return {
          title: 'OCR Period Study Q2 “Outline…” [6m • 7 mins]',
          steps: [
            { tag: 'P1', text: 'Select 2–3 key historical features or developments across the whole topic asked.' },
            { tag: 'P2', text: 'Support each feature with precise classical names, dates, or events (pure AO1 factual summary).' },
          ],
          rule: 'Keep it concise and factual — Q2 tests accurate historical outline (AO1), not source evaluation or causal debate.',
        };
      }
      if (marks === 10) {
        return {
          title: 'OCR Period Study Q3 Passage A Enquiry [10m • 12 mins]',
          steps: [
            { tag: 'Q1', text: 'Lift 2–3 short "direct quotes" from Passage A that directly answer the question.' },
            { tag: 'K1', text: 'Test and expand each quote using your own historical knowledge of the wider period (AO1 + AO2 + AO3).' },
          ],
          rule: 'Period-Study Rule: NO author-provenance or bias evaluation is needed on Q3 — test what Passage A says against own knowledge.',
        };
      }
      if (marks === 15) {
        return {
          title: 'OCR Period Study Q4 Passage A + Wider Knowledge [15m • 18 mins]',
          steps: [
            { tag: 'A', text: 'Use 2–3 short "direct quotes" from Passage A (you may reuse relevant quotes from Q3) and explain what they show.' },
            { tag: 'B', text: 'Bring in substantial independent own knowledge beyond Passage A to build a balanced two-sided explanation.' },
            { tag: 'V', text: 'Finish with a clear judgement answering "how far" across the question.' },
          ],
          rule: 'Balance Passage A quotes with wider own knowledge; no author-reliability evaluation is required on Period Study Q4.',
        };
      }
      return {
        title: 'OCR Period Study Q5 Extended Essay [20m + 5 SPaG • 25 mins]',
        steps: [
          { tag: 'F1', text: 'Build a strong case for the view in the quotation using precise events, rulers, and dates (AO1 + AO2).' },
          { tag: 'F2', text: 'Weigh counter-arguments and rival factors across the full chronological span specified.' },
          { tag: 'V', text: 'Deliver a clinching judgement (avoiding "both equally") and spell classical names/terms accurately for +5 SPaG.' },
        ],
        rule: 'Period Study Q5 assesses AO1 + AO2 (+5 SPaG) — focus on balanced historical argument and precise factual evidence.',
      };
    }

    // OCR Depth Study (Alexander / Cleopatra)
    if (marks <= 5) {
      const isPassage = /passage|source|image|coin|relief/i.test(qRaw) || (Array.isArray(q?.sources) && q.sources.length > 0);
      return isPassage
        ? {
            title: 'OCR Depth Study 5-Mark Source Comprehension / Accuracy [5m • 6 mins]',
            steps: [
              { tag: 'S', text: 'Lift 2 short "direct quotes" or concrete visual details from the prescribed source.' },
              { tag: 'A', text: 'Explain what they tell us (and if asked "how accurate", test against one piece of own knowledge + author context).' },
            ],
            rule: 'Avoid reductive traps ("he wasn’t there"); name the ancient writer’s specific genre, purpose, or earlier sources.',
          }
        : {
            title: 'OCR Depth Study 5-Mark Knowledge Recall [5m • 5 mins]',
            steps: [
              { tag: 'AO1', text: 'Give crisp, accurate factual answers for each sub-part (1 mark per named fact/detail).' },
            ],
            rule: 'Keep sub-answers direct so you bank 25+ minutes for the 20-mark Set-Source Essay.',
          };
    }
    if (marks === 10) {
      const usesSource = /passage|source/i.test(qRaw);
      return {
        title: usesSource
          ? 'OCR Depth Study 10-Mark Source Utility / Accuracy [10m • 12 mins]'
          : 'OCR Depth Study 10-Mark “Explain…” [10m • 12 mins]',
        steps: usesSource
          ? [
              { tag: '1', text: 'Quote specific claims or details directly from the source/artefact (AO3).' },
              { tag: '2', text: 'Cross-check against your own factual knowledge and evaluate the ancient author’s purpose, sources, and genre (zero reductive "not an eyewitness" claims).' },
            ]
          : [
              { tag: 'P1', text: 'Explain your first major cause/reason with named classical evidence and show how it produced the outcome.' },
              { tag: 'P2', text: 'Develop a second distinct reason with equal depth and explicit causal explanation (AO1 + AO2).' },
            ],
        rule: 'Two well-developed analytical paragraphs with precise dates, places, and causal links reach Level 4/5.',
      };
    }
    return {
      title: 'OCR Depth Study 20-Mark Prescribed-Source Essay [20m • 25 mins]',
      steps: [
        { tag: '1', text: 'Case For Statement: Argue the stated view using own knowledge + at least ONE prescribed ancient source (quote + non-reductive AO3 provenance evaluation).' },
        { tag: '2', text: 'Counter-Argument: Weigh rival interpretations/factors using own knowledge + a SECOND contrasting prescribed source (literary or coin/inscription).' },
        { tag: 'V', text: 'Sustained Verdict: Weigh the ancient evidence and deliver a decisive overall judgement (AO1 + AO2 + AO3).' },
      ],
      rule: 'Critical Depth-Study Rule: You MUST cite AND evaluate the reliability/purpose of at least 2 prescribed ancient sources alongside own knowledge to access top bands!',
    };
  }

  // 2. Cambridge IGCSE History (0470 / 0977 — Zero SPaG)
  if (cfg.isCie) {
    if (qType.includes('cie_p1_describe_4') || marks === 4) {
      return {
        title: 'Cambridge IGCSE Paper 1 (a) Recall & Describe [4m • 5 mins • Zero SPaG]',
        steps: [
          { tag: '1–4', text: 'Give 4 crisp, accurate factual points (or 2 well-developed points) directly naming dates, people, terms, or actions.' },
        ],
        rule: 'Pure AO1 recall (1 mark per valid point). Skip introductions, analysis, and conclusions to bank time for Parts (b) and (c).',
      };
    }
    if (qType.includes('cie_p1_explain_6') || marks === 6) {
      return {
        title: `Cambridge IGCSE Paper 1 (b) “Explain Why…” [6m • ${q?.time_minutes || q?.targetMins || 10} mins • Zero SPaG]`,
        steps: [
          { tag: 'R1', text: 'Reason 1 [PEEL]: State a clear cause, support with exact historical detail, and explicitly explain HOW it led to the outcome.' },
          { tag: 'R2', text: 'Reason 2 [PEEL]: Develop a second distinct reason in a new paragraph with the same causal link back to the question.' },
        ],
        rule: 'Two clearly explained causal paragraphs earn 6/6. Pure chronological storytelling caps at Level 2 (3/6).',
      };
    }
    if (qType.includes('cie_p2_source_7') || marks === 7 || marks === 8) {
      return {
        title: `Cambridge IGCSE Paper 2 Document Enquiry [${marks}m • 14 mins • Zero SPaG]`,
        steps: [
          { tag: 'C', text: 'Quote specific words or details from the source(s) to answer the exact question (message, purpose, utility, or surprise).' },
          { tag: 'P', text: 'Use provenance (who wrote it, when, for whom, and why) plus contextual knowledge to evaluate the source — never generic “biased” claims.' },
        ],
        rule: 'Top band requires linking source detail + author purpose/context directly to the question focus.',
      };
    }
    if (qType.includes('cie_p2_hypothesis_9') || marks === 9 || marks === 12) {
      return {
        title: `Cambridge IGCSE Paper 2 Synoptic Hypothesis [${marks}m • ${q?.time_minutes || q?.targetMins || 20} mins • Zero SPaG]`,
        steps: [
          { tag: 'S+', text: 'Group and cite the sources that SUPPORT the hypothesis using brief quotes and source letters.' },
          { tag: 'S−', text: 'Group and cite the contrasting sources that CHALLENGE the hypothesis.' },
          { tag: 'V', text: 'Test reliability/context across the sources to deliver a reasoned judgement on how far they support the claim.' },
        ],
        rule: 'Cover BOTH supporting and challenging sources explicitly by letter to unlock the top band.',
      };
    }
    if (qType.includes('cie_p4_account_15') || marks === 15) {
      return {
        title: 'Cambridge IGCSE Paper 4 (a) “Write an Account…” [15m • 20 mins • Zero SPaG]',
        steps: [
          { tag: '1', text: 'Opening Phase: Establish the starting events with precise names, dates, and context strictly focused on the prompt.' },
          { tag: '2', text: 'Turning Points: Trace key developments in clear chronological order showing how each step unfolded.' },
          { tag: '3', text: 'Outcome: Bring the account cleanly to its conclusion with rich, accurate AO1 detail throughout.' },
        ],
        rule: 'Tightly focused, logically sequenced AO1 narrative — avoid dumping unrelated background.',
      };
    }
    if (qType.includes('cie_p4_discuss_25') || marks >= 25) {
      return {
        title: 'Cambridge IGCSE Paper 4 (b) “Discuss…” Extended Essay [25m • 35 mins • Zero SPaG]',
        steps: [
          { tag: 'F1', text: 'Facet 1: Analyse the named factor/impact in depth with precise dates, figures, and causal links.' },
          { tag: 'F2', text: 'Facets 2–3: Weigh 2+ contrasting facets, groups, or rival factors across the period (single-facet essays cap at 15/25).' },
          { tag: 'V', text: 'Sustained Verdict: Weigh relative significance across your facets to reach a decisive conclusion.' },
        ],
        rule: 'Multi-facet AO2 analysis is mandatory for Level 4/5 (16–25 marks). Zero SPaG marks.',
      };
    }
    return {
      title: `Cambridge IGCSE Paper 1 (c) “How Far Do You Agree?” [10m • ${q?.time_minutes || q?.targetMins || 14} mins • Zero SPaG]`,
      steps: [
        { tag: 'For', text: 'Paragraph 1 (Support): Explain why the named factor/view in the statement is strong, using precise dates and examples.' },
        { tag: 'Ag.', text: 'Paragraph 2 (Challenge): Explain 1–2 rival reasons or counter-arguments with equally sharp evidence.' },
        { tag: 'V', text: 'Verdict: Deliver a direct “how far” judgement weighing which side mattered more and why (do not just summarise).' },
      ],
      rule: 'One-sided answers cap at 6/10 — you need balanced explanation on BOTH sides plus a reasoned verdict for 9–10/10.',
    };
  }

  // 3. Pearson Edexcel International GCSE History (4HI1 — Zero SPaG)
  if (cfg.isIgcseEdexcel) {
    if (qType.includes('igcse_edexcel_impression_6')) {
      return {
        title: 'Edexcel 4HI1 Paper 1 (a) Extract Impression [6m • 7 mins • Zero SPaG]',
        steps: [
          { tag: 'I', text: 'State the overall impression the author gives in one crisp opening sentence.' },
          { tag: 'L', text: 'Support it by analysing the author’s language/tone (short quotes) AND what facts they chose to include or leave out.' },
        ],
        rule: 'Focus strictly on Extract A — do NOT argue with the author using own knowledge on Part (a).',
      };
    }
    if (qType.includes('igcse_edexcel_effects_8')) {
      return {
        title: 'Edexcel 4HI1 Paper 1 (b) “Explain Two Effects…” [8m • 12 mins • Zero SPaG]',
        steps: [
          { tag: 'E1', text: 'Effect 1: Name a clear consequence, back it with exact factual detail, and show how it changed the situation.' },
          { tag: 'E2', text: 'Effect 2: Explain a second distinct effect in a new paragraph with equally precise detail.' },
        ],
        rule: 'Two separate developed effects are required — writing only one caps the answer at 4/8.',
      };
    }
    if (qType.includes('igcse_edexcel_features_6')) {
      return {
        title: 'Edexcel 4HI1 Paper 2A (a) “Describe Two Features…” [6m • 7 mins • Zero SPaG]',
        steps: [
          { tag: 'F1', text: 'Feature 1 [3m]: Identify one clear feature + develop it with specific names, dates, or statistics.' },
          { tag: 'F2', text: 'Feature 2 [3m]: Identify a second distinct feature + support with accurate contextual detail.' },
        ],
        rule: 'One feature alone caps at 3/6 — keep both features sharp, factual, and directly tied to the prompt.',
      };
    }
    if (qType.includes('igcse_edexcel_crossref_8')) {
      return {
        title: 'Edexcel 4HI1 Paper 2A (b) Cross-Referencing Sources [8m • 12 mins • Zero SPaG]',
        steps: [
          { tag: 'A', text: 'Support / Agreement: Quote specific claims where Source B directly backs up Source A.' },
          { tag: 'D', text: 'Difference / Limits: Identify where Source B differs in emphasis, detail, or tone from Source A.' },
          { tag: 'V', text: 'Extent Judgement: Conclude cleanly on “how far” Source B supports Source A.' },
        ],
        rule: 'You must identify BOTH agreement AND difference across the two sources to score 5–8/8.',
      };
    }
    if (qType.includes('igcse_edexcel_interp_16')) {
      return {
        title: 'Edexcel 4HI1 Paper 2A (c) Evaluate Interpretation [16m • 25 mins • Zero SPaG]',
        steps: [
          { tag: 'C', text: 'Test Extract C: Explain how far Extract C’s view is supported using Source A/B details AND precise own knowledge.' },
          { tag: 'Alt', text: 'Challenge / Counter-View: Use contrasting evidence from the sources and wider own knowledge to test its limits.' },
          { tag: 'V', text: 'Sustained Verdict: Reach a reasoned judgement weighing the sources and your contextual knowledge.' },
        ],
        rule: 'Integrate BOTH provided sources/extract AND precise own knowledge throughout — zero SPaG marks on 4HI1.',
      };
    }
    if (qType.includes('igcse_edexcel_compare_6')) {
      return {
        title: 'Edexcel 4HI1 Paper 2B (a) Similarity / Difference [6m • 7 mins • Zero SPaG]',
        steps: [
          { tag: 'C1', text: 'Comparison 1 [3m]: State one clear similarity/difference and prove it with specific facts from BOTH named periods.' },
          { tag: 'C2', text: 'Comparison 2 [3m]: State a second distinct comparison supported by exact detail from BOTH periods.' },
        ],
        rule: 'Every comparison must cite concrete facts from BOTH dates/periods named in the stem (1 comparison caps at 3/6).',
      };
    }
    if (qType.includes('igcse_edexcel_causes_8')) {
      return {
        title: 'Edexcel 4HI1 Paper 2B (b) “Explain Two Causes…” [8m • 12 mins • Zero SPaG]',
        steps: [
          { tag: 'C1', text: 'Cause 1: Explain one distinct reason why change occurred, with exact dates, people, and causal link.' },
          { tag: 'C2', text: 'Cause 2: Develop a second separate cause in a new paragraph linking directly to the outcome.' },
        ],
        rule: 'One cause alone caps at 4/8 — two clearly linked causal paragraphs access Level 3/4 (6–8/8).',
      };
    }
    return {
      title: 'Edexcel 4HI1 Evaluative Essay [16m • 25 mins • Zero SPaG]',
      steps: [
        { tag: '1', text: 'Named Factor / Stimulus 1: Analyse the stated view with precise dates, events, and explicit causal explanation.' },
        { tag: '2', text: 'Stimulus 2 + Own Aspect (3 Aspects Total): Weigh two further distinct factors — including at least one from independent own knowledge.' },
        { tag: 'V', text: 'Criteria-Led Verdict: Deliver a clear judgement (“How far do you agree?”) weighing relative importance across your three aspects.' },
      ],
      rule: 'Three distinct aspects (2 stimulus bullets + 1 own aspect) unlock Level 4 (13–16/16). Zero SPaG marks on 4HI1.',
    };
  }

  // 4. AQA GCSE History (8145)
  if (cfg.isAqa) {
    if (qType.includes('aqa_interp_diff_4')) {
      return {
        title: 'AQA 4-Mark “How Do Interpretations Differ?” (Paper 1A Q1)',
        steps: [
          { tag: 'A', text: 'State Interpretation A’s view about the topic, supported by a short quote.' },
          { tag: 'B', text: 'Contrast directly with what Interpretation B argues instead ("Whereas A claims..., B argues...").' },
        ],
        rule: 'Compare CONTENT ONLY (what the extracts say). Zero marks for provenance or own knowledge on Q1.',
      };
    }
    if (qType.includes('aqa_interp_why_4')) {
      return {
        title: 'AQA 4-Mark “Why Might Authors Differ?” (Paper 1A Q2)',
        steps: [
          { tag: 'P1', text: 'Explain how Author A’s background, date, audience, or purpose shaped their view.' },
          { tag: 'P2', text: 'Contrast directly with Author B’s different position, time period, or motive.' },
        ],
        rule: 'Focus strictly on PROVENANCE (who, when, why) — do not repeat Q1 content differences.',
      };
    }
    if (qType.includes('aqa_interp_convincing_8') || qType.includes('aqa_interpretation_8') || /how convincing/i.test(qLower)) {
      const is2B = uid.includes('elizabethan') || uid.includes('norman');
      return {
        title: is2B
          ? 'AQA 8-Mark “How Convincing Is Interpretation A?” (Paper 2B Q1)'
          : 'AQA 8-Mark “Which Interpretation Is More Convincing?” (Paper 1A Q3)',
        steps: is2B
          ? [
              { tag: 'C1', text: 'Test specific claims in Interpretation A against precise own contextual knowledge that confirms them.' },
              { tag: 'C2', text: 'Explain what Interpretation A exaggerates or omits using own knowledge, ending with an overall verdict.' },
            ]
          : [
              { tag: 'A', text: 'Test claims in Interpretation A against accurate own contextual knowledge.' },
              { tag: 'B', text: 'Test Interpretation B against own knowledge in the same way, then deliver a decisive verdict on which is more convincing.' },
            ],
        rule: 'Test historical accuracy using OWN KNOWLEDGE only — zero marks for author provenance on this question.',
      };
    }
    if (qType.includes('aqa_source_know_4') || /how do you know/i.test(qLower)) {
      return {
        title: 'AQA 4-Mark “Source Supports/Opposes — How Do You Know?” (Paper 1B Q1)',
        steps: [
          { tag: 'S', text: 'Pick 1–2 concrete visual or written details directly from the source showing its message.' },
          { tag: 'K', text: 'Explain what those details refer to using precise historical knowledge from the period.' },
        ],
        rule: 'Pair literal source detail + own contextual knowledge for full 4/4 marks in 5 minutes.',
      };
    }
    if (qType.includes('aqa_describe_4') || (marks === 4 && /describe two/i.test(qLower))) {
      return {
        title: 'AQA 4-Mark “Describe Two…” (Paper 1A Q4)',
        steps: [
          { tag: '1', text: 'Point 1 [2m]: State one clear problem/feature + add one sentence of specific factual detail.' },
          { tag: '2', text: 'Point 2 [2m]: State a second distinct point + support with accurate historical evidence.' },
        ],
        rule: 'Two short, crisp factual points earn full 4/4 marks in 5 minutes.',
      };
    }
    if (qType.includes('aqa_utility_12') || qType.includes('aqa_utility_8') || /how useful/i.test(qLower)) {
      const is12 = marks === 12 || qType.includes('12');
      return {
        title: is12 ? 'AQA 12-Mark Two-Source Utility (Paper 1B Q2)' : 'AQA 8-Mark Source Utility (Paper 2A Q1)',
        steps: is12
          ? [
              { tag: 'B', text: 'Evaluate Source B’s content + provenance (author, date, purpose) tested against own knowledge.' },
              { tag: 'C', text: 'Evaluate Source C in depth, then deliver a combined judgement on how useful both sources are together.' },
            ]
          : [
              { tag: 'C', text: 'Explain what Source A reveals and verify it against your own contextual knowledge.' },
              { tag: 'P', text: 'Evaluate how author, date, and purpose affect usefulness and finish with a clear judgement.' },
            ],
        rule: 'Omitting provenance caps answers at Level 2 — combine Content + Provenance + Own Knowledge.',
      };
    }
    if (qType.includes('aqa_account_8') || /write an account/i.test(qLower)) {
      return {
        title: 'AQA 8-Mark “Write an Account…” (Paper 1B Q3 / Paper 2B Q3)',
        steps: [
          { tag: '1', text: 'Explain how the event or crisis began with precise factual detail.' },
          { tag: '2', text: 'Sequence key developments chronologically, showing how and why each step caused the next.' },
        ],
        rule: 'Never tell a flat story — explain causation and wider consequence at every stage.',
      };
    }
    if (qType.includes('aqa_two_bullets_12') || (marks === 12 && /which of the following/i.test(qLower))) {
      return {
        title: 'AQA 12-Mark Two-Bullet Essay (Paper 1A Q6 • 0 SPaG)',
        steps: [
          { tag: 'B1', text: 'Analyse Bullet Point 1 in depth with precise dates, events, and causal explanation.' },
          { tag: 'B2', text: 'Analyse Bullet Point 2 in equal depth (ignoring either bullet caps at Level 2, max 6/12).' },
          { tag: 'V', text: 'Explain how the two bullets interacted and deliver a sustained comparative judgement.' },
        ],
        rule: 'Cover BOTH printed bullets in depth and show how they linked together to unlock Level 4 (10–12m).',
      };
    }
    if (marks >= 16) {
      const isHistEnv = qType.includes('historic_env') || /historic environment/i.test(qRaw);
      return isHistEnv
        ? {
            title: 'AQA 16-Mark Historic Environment Essay (Paper 2B Q4 • 0 SPaG)',
            steps: [
              { tag: 'S1', text: 'Use 2–3 physical features of the site to test the named factor in the statement.' },
              { tag: 'S2', text: 'Analyse 2 rival factors revealed by the site’s design, location, function, or people.' },
              { tag: 'V', text: 'Deliver a sustained judgement on how far the site supports the statement.' },
            ],
            rule: 'Avoid the Tour-Guide Trap: link every physical site detail directly to wider historical context.',
          }
        : {
            title: 'AQA 16-Mark (+4 SPaG) Evaluative Essay (Paper 1B Q4 / Paper 2A Q4)',
            steps: [
              { tag: 'F1', text: 'Evaluate the named factor in the statement with rich factual evidence and causal links.' },
              { tag: 'F2', text: 'Weigh alternative factors in depth (spanning 2+ eras on thematic papers) and show links.' },
              { tag: 'V', text: 'Deliver a sustained judgement across the essay (+ up to 4 SPaG marks for accurate terminology).' },
            ],
            rule: 'Level 4 (13–16m) rewards sustained evaluation and links between factors across the full period.',
          };
    }
    return {
      title: `AQA ${marks}-Mark Analytical Explanation`,
      steps: [
        { tag: 'P1', text: 'Develop your first key point/comparison with precise named historical evidence.' },
        { tag: 'P2', text: 'Develop a second distinct point/group or long-term impact to reach Level 4 (7–8m).' },
      ],
      rule: 'Two sharply explained, evidence-rich paragraphs earn top-band marks.',
    };
  }

  // 3. Pearson Edexcel GCSE (1HI0)
  if (/follow\s+up/i.test(qLower) || qType.includes('follow_up')) {
    return {
      title: 'Edexcel 4-Mark Follow-Up Enquiry (Paper 1 Q2b • 5 mins)',
      steps: [
        { tag: '1–2', text: 'Quote/pick 1 concrete detail from the source [1m] + ask a focused historical question directly linked to that detail [1m].' },
        { tag: '3–4', text: 'Name a specific contemporary primary record [1m] + explain how it answers your question [1m].' },
      ],
      rule: 'All 4 parts must link in one tight chain — generic sources ("a book" / "the internet") score 0.',
    };
  }
  if (/infer/i.test(qLower) || qType.includes('inference')) {
    return {
      title: 'Edexcel 4-Mark Source Inference (Paper 3 Q1 • 5 mins)',
      steps: [
        { tag: 'I1', text: 'Inference 1 [2m]: State one clear deduction from the source + back it with a direct quote or visual detail.' },
        { tag: 'I2', text: 'Inference 2 [2m]: State a second distinct deduction + back it with a different quote or detail.' },
      ],
      rule: 'Never paraphrase the source literally — deduce what it suggests beyond the surface words.',
    };
  }
  if (/describe\s+(?:one|two)\s+features?/i.test(qLower) || qType.includes('feature')) {
    return {
      title: `Edexcel ${marks}-Mark “Describe Feature(s)” (${marks <= 4 ? '5 mins' : '7 mins'})`,
      steps: [
        { tag: 'F', text: 'For each feature: identify one valid historical feature [1m] + add one sentence of specific supporting detail [1m].' },
      ],
      rule: 'Two crisp sentences per feature (name it + prove it with a date, figure, or example) secure full marks.',
    };
  }
  if (/consequence/i.test(qLower) || qType.includes('consequence')) {
    return {
      title: `Edexcel ${marks}-Mark Consequence (${marks === 4 ? '5 mins' : '10 mins'})`,
      steps: [
        { tag: 'P', text: 'Directly state one clear consequence resulting from the event.' },
        { tag: 'E', text: 'Deploy specific names, dates, laws, or statistics and explain the ongoing impact it caused.' },
      ],
      rule: 'On a 4-mark consequence question, write ONE developed consequence only — listing two gains zero extra marks.',
    };
  }
  if (/similar|differ/i.test(qLower) || qType.includes('similar') || qType.includes('differ')) {
    const isDiff = /differ/i.test(qLower) || qType.includes('differ');
    if (cfg.isPaper3 || /interpretation/i.test(qLower) || /\b3\s*\(\s*[bc]\s*\)/i.test(qLower)) {
      return /\b3\s*\(\s*c\s*\)/i.test(qLower) || /reason why interpretations/i.test(qLower)
        ? {
            title: 'Edexcel 4-Mark “Why Interpretations Differ” (Paper 3 Q3c • 5 mins)',
            steps: [
              { tag: 'R', text: 'Identify ONE valid research reason (e.g. the historians gave weight to different sources / focused on different aspects).' },
              { tag: 'E', text: 'Match Interpretation 1 to supporting details in Source B and Interpretation 2 to Source C.' },
            ],
            rule: 'Do NOT repeat Q3(b) and do NOT accuse modern historians of personal bias — link each interpretation to the sources!',
          }
        : {
            title: 'Edexcel 4-Mark “Main Difference Between Views” (Paper 3 Q3b • 5 mins)',
            steps: [
              { tag: 'I1', text: 'State Interpretation 1’s overall view/attitude + prove it with a short quote.' },
              { tag: 'I2', text: 'Contrast directly with Interpretation 2’s opposing view + prove it with a short quote.' },
            ],
            rule: 'Identify the overall difference of historical view/tone, not just surface facts.',
          };
    }
    return {
      title: `Edexcel 4-Mark Period ${isDiff ? 'Difference' : 'Similarity'} (Paper 1 Q3 • 5 mins)`,
      steps: [
        { tag: 'P1', text: `State one clear ${isDiff ? 'difference' : 'similarity'} and prove how it worked in Period 1 with specific evidence.` },
        { tag: 'P2', text: `Directly compare with Period 2 using specific evidence ("${isDiff ? 'In contrast, in...' : 'Similarly, in...'}").` },
      ],
      rule: 'You must supply concrete factual detail from BOTH named time periods to score 4/4.',
    };
  }
  if (/how\s+useful/i.test(qLower) || qType.includes('utility')) {
    return {
      title: 'Edexcel 8-Mark Source Utility (Paper 1 Q2a / Paper 3 Q3a • 12 mins)',
      steps: [
        { tag: 'S1', text: 'Paragraph 1 (First Source): Quote key content -> test/validate with own contextual knowledge -> evaluate how author/purpose/nature shapes usefulness for the specific enquiry.' },
        { tag: 'S2', text: 'Paragraph 2 (Second Source): Repeat Content + Own Knowledge + Provenance evaluation on the second source.' },
      ],
      rule: 'Zero marks for introductions, conclusions, or comparing the two sources against each other — evaluate each source cleanly for the named enquiry.',
    };
  }
  if (/narrative\s+account/i.test(qLower) || qType.includes('narrative')) {
    return {
      title: 'Edexcel 8-Mark Analytical Narrative Account (Paper 2P Q2 • 12 mins)',
      steps: [
        { tag: '1', text: 'Beginning / Catalyst: Explain the starting trigger with precise factual detail.' },
        { tag: '2', text: 'Development: Bridge chronologically to the middle turning point ("This directly led to...").' },
        { tag: '3', text: 'Outcome: Link to the final stage and explain its decisive consequence.' },
      ],
      rule: 'Sequence 3 chronological phases in order with explicit causal bridges — answers confined to stimulus bullets cap at 4/8.',
    };
  }
  if (/importance\s+of/i.test(qLower) || qType.includes('importance')) {
    return {
      title: 'Edexcel 8-Mark “Explain the Importance of X for Y” (Paper 2P Q3 • 12 mins)',
      steps: [
        { tag: 'P1', text: 'Paragraph 1 [4m]: Explain one major way X changed or shaped Y, backed by precise evidence.' },
        { tag: 'P2', text: 'Paragraph 2 [4m]: Explain a second distinct way X impacted Y over the short or long term.' },
      ],
      rule: 'Always link X directly to target Y in every paragraph — describing X on its own caps at Level 2.',
    };
  }
  if (marks === 12 || /explain\s+why/i.test(qLower) || qType.includes('causation')) {
    return {
      title: 'Edexcel 12-Mark “Explain Why…” (3 × PEEL • 18 mins)',
      steps: [
        { tag: 'P1', text: 'Reason 1 [PEEL]: Clear causal point + precise dates/names + explain how it produced the outcome.' },
        { tag: 'P2', text: 'Reason 2 [PEEL]: Second distinct historical reason with specific evidence and causal link.' },
        { tag: 'P3', text: 'Reason 3 — Own Knowledge Beyond Stimulus [PEEL]: Mandatory third aspect from independent own knowledge to unlock Level 4 (10–12m).' },
      ],
      rule: 'Answers relying only on the 2 printed stimulus bullets are capped at Level 2 (6/12). Skip intros and conclusions.',
    };
  }
  if (marks >= 16) {
    return cfg.isPaper3 || /interpretation/i.test(qLower)
      ? {
          title: 'Edexcel 16-Mark (+4 SPaG) Interpretations Verdict (Paper 3 Q3d • 25 mins)',
          steps: [
            { tag: 'I2', text: 'Case for Named Interpretation: Quote and test its claims + tone/emphasis against precise own contextual knowledge.' },
            { tag: 'I1', text: 'Counter-Case (Other Interpretation): Quote and test the rival interpretation’s claims + language against own knowledge.' },
            { tag: 'V', text: 'Sustained Verdict: Weigh both interpretations using clear criteria and accurate specialist vocabulary (+4 SPaG).' },
          ],
          rule: 'You MUST evaluate both interpretations using detailed own knowledge AND explain how their views are conveyed to reach Level 4. You may briefly draw factual details from Sources B & C to reinforce your own knowledge, without critiquing their provenance.',
        }
      : {
          title: `Edexcel 16-Mark${q?.spagMarks ? ` (+${q.spagMarks} SPaG)` : ''} Evaluative Essay (25 mins)`,
          steps: [
            { tag: 'F1', text: 'Case For Statement [PEEL]: Analyse the named factor with precise dates, figures, and causal mechanisms.' },
            { tag: 'F2', text: 'Counter-Arguments (2 Rival Factors including Own Knowledge Beyond Stimulus): Weigh strong alternative factors.' },
            { tag: 'V', text: 'Criteria-Led Verdict: Reach a sustained judgement ("How far do you agree?") using explicit weighing criteria.' },
          ],
          rule: 'Answers confined to the 2 printed stimulus bullets cap at Level 2 (8/16) — bring in independent own knowledge.',
        };
  }

  return {
    title: `Exam Writing Structure [${marks} Marks]`,
    steps: [
      { tag: '1', text: 'Address the exact command word in the question stem directly in your opening sentence.' },
      { tag: '2', text: 'Support every claim with precise names, dates, and causal explanation.' },
    ],
    rule: 'Match paragraph count and timing strictly to the mark tariff.',
  };
}
