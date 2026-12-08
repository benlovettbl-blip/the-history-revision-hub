/**
 * Deterministic unit test suite for functions/api/coach_feedback.js (Phase 1).
 * Usage:
 *   node scripts/test_coach_feedback.mjs
 *   GEMINI_API_KEY=... node scripts/test_coach_feedback.mjs --live
 */

import assert from 'node:assert/strict';
import {
  COACH_BADGES,
  COACH_RESPONSE_SCHEMA,
  normalizeCoachPayload,
  buildDecisionQuestions,
  selectCoachingMove,
  sanitizeCoachResponse,
  buildHydrogenInput,
  buildHydrogenSystemInstruction,
  detectAqaStem,
  detectEdexcelStem,
  detectKs3Stem,
  detectOcrStem,
  getCoachCalibrationGuidance,
  handleCoachFeedbackRequest,
} from '../functions/api/coach_feedback.js';
import { EXAMINER_CALIBRATION_BANK } from '../functions/api/examiner_calibration_bank.js';

let passed = 0;

async function runTest(name, fn) {
  await fn();
  passed += 1;
  console.log(`  PASS  ${name}`);
}

function makeMockRequest(method, body, ip = '10.0.0.1') {
  return new Request('https://historyrevisionhub.co.uk/api/coach_feedback', {
    method,
    headers: {
      'Content-Type': 'application/json',
      Origin: 'https://historyrevisionhub.co.uk',
      'CF-Connecting-IP': ip,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
}

console.log('Running Coach Feedback Phase 1 tests...');

// 1. selectCoachingMove routing & conditional GCSE questions
await runTest('buildDecisionQuestions adds GCSE source & balanced questions appropriately', () => {
  const ks3Payload = normalizeCoachPayload({
    keyStage: 'KS3',
    questionType: 'stage_check',
    questionText: 'Why did Parliament challenge Charles I in 1642?',
    pupilAnswer: 'Charles I wanted more money for taxes.',
  });
  const ks3Qs = buildDecisionQuestions(ks3Payload);
  assert.ok(ks3Qs.on_topic);
  assert.ok(ks3Qs.specific_evidence);
  assert.ok(ks3Qs.causal_or_explained);
  assert.ok(ks3Qs.hits_misconception);
  assert.equal(ks3Qs.uses_source_detail, undefined);
  assert.equal(ks3Qs.balanced_or_developed, undefined);

  const gcsePayload = normalizeCoachPayload({
    keyStage: 'GCSE',
    questionType: 'gcse_exam',
    marks: 12,
    isSourceOrInterp: true,
    questionText: 'How useful are Sources A and B for an enquiry into trench medicine?',
    pupilAnswer: 'Source A shows stretcher bearers on the Western Front.',
    sourceExtract: 'Source A photograph of RAMC stretcher bearers at Passchendaele.',
  });
  const gcseQs = buildDecisionQuestions(gcsePayload);
  assert.ok(gcseQs.uses_source_detail);
  assert.ok(gcseQs.balanced_or_developed);
});

await runTest('selectCoachingMove routes across low, mid, high, misconception, and low-confidence fallback', () => {
  const payload = normalizeCoachPayload({
    keyStage: 'GCSE',
    questionType: 'gcse_exam',
    marks: 12,
    questionText: 'Explain why Stresemann helped Weimar Germany recover.',
    pupilAnswer: 'He introduced the Rentenmark in 1923.',
  });

  // Off-topic with high confidence -> gentle_redirect
  assert.deepEqual(
    selectCoachingMove(
      {
        on_topic: { noul: 0.12, confidence: 0.88 },
        specific_evidence: { score: 0.2 },
        causal_or_explained: { noul: 0.1, confidence: 0.9 },
        hits_misconception: { noul: 0.1, confidence: 0.9 },
      },
      payload,
    ),
    { move: 'gentle_redirect', badge: COACH_BADGES.great_start },
  );

  // Low confidence off-topic must NOT trigger gentle_redirect; moves to evidence check
  const lowConf = selectCoachingMove(
    {
      on_topic: { noul: 0.2, confidence: 0.45 },
      specific_evidence: { score: 0.8 },
      causal_or_explained: { noul: 0.2, confidence: 0.8 },
      hits_misconception: { noul: 0.1, confidence: 0.8 },
    },
    payload,
  );
  assert.equal(lowConf.move, 'add_one_fact');

  // Misconception spotted with strong evidence -> clarify_misconception keeps Fact Spotted badge
  assert.deepEqual(
    selectCoachingMove(
      {
        on_topic: { noul: 0.9, confidence: 0.9 },
        hits_misconception: { noul: 0.84, confidence: 0.82 },
        specific_evidence: { score: 1.5 },
      },
      payload,
    ),
    { move: 'clarify_misconception', badge: COACH_BADGES.fact_spotted },
  );

  // Good facts, missing causal link -> add_causal_link
  assert.deepEqual(
    selectCoachingMove(
      {
        on_topic: { noul: 0.95, confidence: 0.95 },
        hits_misconception: { noul: 0.1, confidence: 0.9 },
        specific_evidence: { score: 1.6 },
        causal_or_explained: { noul: 0.25, confidence: 0.8 },
      },
      payload,
    ),
    { move: 'add_causal_link', badge: COACH_BADGES.fact_spotted },
  );

  // High evidence + causal -> polish_and_stretch + Examiner Spark
  assert.deepEqual(
    selectCoachingMove(
      {
        on_topic: { noul: 0.95, confidence: 0.95 },
        hits_misconception: { noul: 0.1, confidence: 0.9 },
        specific_evidence: { score: 1.8 },
        causal_or_explained: { noul: 0.85, confidence: 0.9 },
        balanced_or_developed: { noul: 0.8, confidence: 0.85 },
      },
      payload,
    ),
    { move: 'polish_and_stretch', badge: COACH_BADGES.examiner_polish },
  );
});

// 2. Mocked fetchImpl test of 2-stage pipeline (gemini-decision-1 + gemini-4-hydrogen)
await runTest('handleCoachFeedbackRequest calls gemini-decision-1 and gemini-4-hydrogen with privacy flags', async () => {
  const capturedCalls = [];
  const fakeFetch = async (url, options) => {
    const body = JSON.parse(options.body);
    capturedCalls.push({ url, body, headers: options.headers });

    if (url.includes('/v1beta/decisions')) {
      return new Response(
        JSON.stringify({
          answers: {
            on_topic: { noul: 0.92, confidence: 0.91 },
            specific_evidence: { score: 1.7 },
            causal_or_explained: { noul: 0.3, confidence: 0.82 },
            hits_misconception: { noul: 0.08, confidence: 0.9 },
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    }

    if (url.includes('/v1/interactions')) {
      return new Response(
        JSON.stringify({
          output_text: JSON.stringify({
            what_you_nailed: 'You spotted the Rentenmark in 1923 clearly.',
            one_next_upgrade: 'Next, explain why the new currency ended hyperinflation for ordinary savers.',
            starter_suggestion: 'This stabilised prices because people trusted...',
            reading_clue: 'Look back at Stage 2',
          }),
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    }

    throw new Error(`Unexpected URL: ${url}`);
  };

  const req = makeMockRequest(
    'POST',
    {
      keyStage: 'GCSE',
      questionType: 'stage_check',
      questionText: 'How did Stresemann end hyperinflation in 1923?',
      pupilAnswer: 'Stresemann introduced the Rentenmark in late 1923.',
      narrativeText: 'In November 1923, Gustav Stresemann scrapped the worthless Mark and introduced the Rentenmark.',
      stageBullets: ['November 1923: Rentenmark introduced', 'Replaced the worthless paper Mark'],
    },
    '10.0.0.2',
  );

  const res = await handleCoachFeedbackRequest(req, { GEMINI_API_KEY: 'test-key-123' }, { fetchImpl: fakeFetch });
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.ok, true);
  assert.equal(data.badge.id, COACH_BADGES.fact_spotted.id);
  assert.match(data.coaching.what_you_nailed, /Rentenmark/i);

  assert.equal(capturedCalls.length, 2);
  assert.equal(capturedCalls[0].body.model, 'gemini-decision-1');
  assert.equal(capturedCalls[1].body.model, 'gemini-4-hydrogen');
  assert.equal(capturedCalls[1].body.store, false);
  assert.equal(capturedCalls[1].body.generation_config.thinking_level, 'low');
  assert.deepEqual(capturedCalls[1].body.response_format, COACH_RESPONSE_SCHEMA);
});

// 3. Banned-word sanitizer
await runTest('sanitizeCoachResponse strips harsh terms, marks, grades, and Hinge labels', () => {
  const payload = normalizeCoachPayload({
    keyStage: 'KS3',
    questionType: 'stage_check',
    questionText: 'Why did the Gunpowder Plot fail?',
    pupilAnswer: 'Robert Catesby planned it in 1605.',
  });

  const clean = sanitizeCoachResponse(
    {
      what_you_nailed: 'Great naming of 1605, though not wrong at all (2/12, Level 1).',
      one_next_upgrade: 'This is weak — check the Hinge question instead of giving a poor failed answer.',
      starter_suggestion: 'Wait — this starter mentions Grade 4 rubbish...',
      reading_clue: 'See Hinge Question 2',
    },
    payload,
  );

  for (const field of [clean.what_you_nailed, clean.one_next_upgrade, clean.starter_suggestion, clean.reading_clue]) {
    assert.equal(/\b(wrong|failed|weak|poor|rubbish|hinge)\b/i.test(field), false, `Found banned word in: ${field}`);
    assert.equal(/\b(2\/12|level\s*1|grade\s*4)\b/i.test(field), false, `Found grade/mark in: ${field}`);
  }
});

// 4. HTTP edge cases
await runTest('handleCoachFeedbackRequest handles <4 words (400), missing key (503), GET health (200), and rate limit (429)', async () => {
  const getRes = await handleCoachFeedbackRequest(makeMockRequest('GET', undefined, '10.0.0.3'), {});
  assert.equal(getRes.status, 200);
  const getJson = await getRes.json();
  assert.equal(getJson.ok, true);
  assert.equal(getJson.configured, false);

  const noKeyRes = await handleCoachFeedbackRequest(
    makeMockRequest(
      'POST',
      {
        questionText: 'Why did 1066 matter?',
        pupilAnswer: 'William won at Hastings in 1066.',
      },
      '10.0.0.4',
    ),
    {},
  );
  assert.equal(noKeyRes.status, 503);
  const noKeyJson = await noKeyRes.json();
  assert.equal(noKeyJson.code, 'COACH_NOT_CONFIGURED');

  const shortRes = await handleCoachFeedbackRequest(
    makeMockRequest(
      'POST',
      {
        questionText: 'Why did 1066 matter?',
        pupilAnswer: 'Too short.',
      },
      '10.0.0.5',
    ),
    { GEMINI_API_KEY: 'test-key-123' },
  );
  assert.equal(shortRes.status, 400);
  const shortJson = await shortRes.json();
  assert.equal(shortJson.code, 'DRAFT_TOO_SHORT');

  // Trigger rate limit on 13th request from same IP
  let lastStatus = 200;
  for (let i = 0; i < 13; i++) {
    const r = await handleCoachFeedbackRequest(
      makeMockRequest(
        'POST',
        {
          questionText: 'Why did 1066 matter?',
          pupilAnswer: 'Short draft',
        },
        '10.0.0.99',
      ),
      { GEMINI_API_KEY: 'test-key-123' },
    );
    lastStatus = r.status;
  }
  assert.equal(lastStatus, 429);
});

// 5. Phase 2 Smart Paper ephemeral vision pipeline & guardrails
await runTest('Smart Paper runs 3-stage vision -> decision -> coaching with high-res ImageContent and store:false', async () => {
  const calls = [];
  const fakeFetch = async (url, options) => {
    const body = JSON.parse(options.body);
    calls.push({ url, body });

    if (url.includes('/v1/interactions') && Array.isArray(body.input) && body.input[0]?.type === 'user_input') {
      return new Response(
        JSON.stringify({
          output_text: JSON.stringify({
            transcribed_text: 'Elizabeth became queen in 1558 and wanted a middle way.',
            legibility: 'clear',
            legibility_note: '',
          }),
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    }

    if (url.includes('/v1beta/decisions')) {
      return new Response(
        JSON.stringify({
          answers: {
            on_topic: { noul: 0.94, confidence: 0.92 },
            specific_evidence: { score: 1.6 },
            causal_or_explained: { noul: 0.4, confidence: 0.8 },
            hits_misconception: { noul: 0.05, confidence: 0.9 },
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    }

    if (url.includes('/v1/interactions')) {
      return new Response(
        JSON.stringify({
          output_text: JSON.stringify({
            what_you_nailed: 'Brilliant naming of 1558 and Elizabeth looking for a Middle Way.',
            one_next_upgrade: 'Next, look at paragraph [2.1] to add one thing Puritans wanted removed.',
            starter_suggestion: 'This caused tension because Puritans wanted...',
            reading_clue: 'Look back at paragraph [2.1]',
          }),
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    }

    throw new Error(`Unexpected URL: ${url}`);
  };

  const req = makeMockRequest(
    'POST',
    {
      mode: 'smart_paper',
      keyStage: 'KS3',
      questionType: 'stage_check',
      questionText: 'Why was England divided in 1558?',
      imageBase64: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA==',
      imageMimeType: 'image/jpeg',
      keyTerms: ['Middle Way', 'Puritans'],
      narrativeText: 'Elizabeth I inherited a divided kingdom in 1558.',
    },
    '10.0.0.60',
  );

  const res = await handleCoachFeedbackRequest(req, { GEMINI_API_KEY: 'test-key-123' }, { fetchImpl: fakeFetch });
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.ok, true);
  assert.equal(data.mode, 'smart_paper');
  assert.equal(data.transcription.legibility, 'clear');
  assert.match(data.transcription.text, /Middle Way/i);
  assert.equal(calls.length, 3);
  assert.equal(calls[0].body.store, false);
  assert.equal(calls[0].body.input[0].type, 'user_input');
  assert.equal(calls[0].body.input[0].content[1].type, 'image');
  assert.equal(calls[0].body.input[0].content[1].resolution, 'high');
  assert.equal(calls[1].body.model, 'gemini-decision-1');
  assert.equal(calls[2].body.model, 'gemini-4-hydrogen');
  assert.equal(calls[2].body.store, false);
});

await runTest('Smart Paper unreadable photo returns needsClearerPhoto with zero Stage A/B calls', async () => {
  let callCount = 0;
  const fakeFetch = async () => {
    callCount += 1;
    return new Response(
      JSON.stringify({
        output_text: JSON.stringify({
          transcribed_text: '...',
          legibility: 'unreadable',
          legibility_note: 'The writing is slightly blurred — hold steady in brighter light.',
        }),
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } },
    );
  };

  const req = makeMockRequest(
    'POST',
    {
      mode: 'smart_paper',
      keyStage: 'KS2',
      questionType: 'workbook_task',
      questionText: 'What happened during the Blitz?',
      imageBase64: '/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA==',
      imageMimeType: 'image/jpeg',
    },
    '10.0.0.61',
  );

  const res = await handleCoachFeedbackRequest(req, { GEMINI_API_KEY: 'test-key-123' }, { fetchImpl: fakeFetch });
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.ok, true);
  assert.equal(data.needsClearerPhoto, true);
  assert.equal(callCount, 1);
});

await runTest('Smart Paper rejects missing image (400) and oversized image (413)', async () => {
  const missingRes = await handleCoachFeedbackRequest(
    makeMockRequest(
      'POST',
      {
        mode: 'smart_paper',
        questionText: 'Why did 1066 matter?',
      },
      '10.0.0.62',
    ),
    { GEMINI_API_KEY: 'test-key-123' },
  );
  assert.equal(missingRes.status, 400);
  const missingJson = await missingRes.json();
  assert.equal(missingJson.code, 'MISSING_IMAGE');

  const hugeRes = await handleCoachFeedbackRequest(
    makeMockRequest(
      'POST',
      {
        mode: 'smart_paper',
        questionText: 'Why did 1066 matter?',
        imageBase64: 'A'.repeat(2_500_000),
        imageMimeType: 'image/jpeg',
      },
      '10.0.0.63',
    ),
    { GEMINI_API_KEY: 'test-key-123' },
  );
  assert.equal(hugeRes.status, 413);
  const hugeJson = await hugeRes.json();
  assert.equal(hugeJson.code, 'IMAGE_TOO_LARGE');
});

await runTest('Paragraph-first GCSE routing prioritizes provenance before Source B and handles Conclusion-only drafts', () => {
  const utilityPayload = normalizeCoachPayload({
    keyStage: 'GCSE',
    questionType: 'gcse_exam',
    marks: 8,
    isSourceOrInterp: true,
    questionText: 'How useful are Sources A and B for an enquiry into treating fractured limbs?',
    pupilAnswer: 'Source A shows the Thomas Splint lowering deaths from 80% to 20%.',
  });
  const qs = buildDecisionQuestions(utilityPayload);
  assert.ok(qs.evaluates_provenance);
  assert.ok(qs.is_conclusion_only);

  // Source A paragraph missing provenance -> must coach provenance BEFORE Source B!
  const provMove = selectCoachingMove(
    {
      on_topic: { noul: 0.95, confidence: 0.95 },
      hits_misconception: { noul: 0.05, confidence: 0.9 },
      specific_evidence: { score: 1.8 },
      uses_source_detail: { noul: 0.9, confidence: 0.9 },
      evaluates_provenance: { noul: 0.12, confidence: 0.9 },
      causal_or_explained: { noul: 0.8, confidence: 0.85 },
      balanced_or_developed: { noul: 0.1, confidence: 0.9 },
      is_conclusion_only: { noul: 0.05, confidence: 0.9 },
    },
    utilityPayload,
  );
  assert.equal(provMove.move, 'add_provenance');

  // Conclusion-only draft -> routes to polish_conclusion (never asks for Source B or body paragraphs!)
  const concMove = selectCoachingMove(
    {
      on_topic: { noul: 0.95, confidence: 0.95 },
      hits_misconception: { noul: 0.05, confidence: 0.9 },
      specific_evidence: { score: 1.5 },
      balanced_or_developed: { noul: 0.2, confidence: 0.8 },
      is_conclusion_only: { noul: 0.92, confidence: 0.88 },
    },
    utilityPayload,
  );
  assert.equal(concMove.move, 'polish_conclusion');

  // SPaG tip sanitization preserves gentle literacy tip and strips banned words
  const clean = sanitizeCoachResponse(
    {
      what_you_nailed: 'Great judgement.',
      one_next_upgrade: 'Weigh both factors.',
      starter_suggestion: 'Compared to the other factor...',
      reading_clue: '',
      spag_tip: 'Quick spelling check: capital E for Elizabeth (not wrong or weak!).',
    },
    utilityPayload,
  );
  assert.match(clean.spag_tip, /Elizabeth/);
  assert.equal(/\b(wrong|weak)\b/i.test(clean.spag_tip), false);
});

await runTest('Examiner calibration bank detects all 12 Edexcel stems, injects guidance, and contains zero banned pupil patterns', () => {
  const cases = [
    [{ marks: 2, questionText: 'Describe one feature of a Casualty Clearing Station.' }, 'edexcel_feature_2'],
    [{ marks: 4, questionText: 'Describe two features of housing in Whitechapel.' }, 'edexcel_feature_2'],
    [{ marks: 4, questionText: 'How could you follow up Source C to find out more about trenches?' }, 'edexcel_followup_4'],
    [{ marks: 4, questionText: 'Explain one way in which ideas about disease were similar in 1350 and 1665.' }, 'edexcel_comparison_4'],
    [{ marks: 4, questionText: 'Explain one consequence of the Berlin Crisis.' }, 'edexcel_consequence_4'],
    [{ marks: 4, questionText: 'Give two things you can infer from Source A about Weimar Germany.' }, 'edexcel_inference_4'],
    [{ marks: 4, questionText: 'Study Interpretations 1 and 2. What is the main difference between these views?' }, 'edexcel_interp_diff_4'],
    [{ marks: 4, questionText: 'Suggest one reason why Interpretations 1 and 2 give different views.' }, 'edexcel_interp_why_4'],
    [{ marks: 8, questionText: 'How useful are Sources A and B for an enquiry into evacuation?' }, 'edexcel_utility_8'],
    [{ marks: 8, questionText: 'Write a narrative account analysing the key events of the Cuban Missile Crisis.' }, 'edexcel_narrative_8'],
    [{ marks: 8, questionText: 'Explain the importance of the Truman Doctrine for international relations.' }, 'edexcel_importance_8'],
    [{ marks: 12, questionText: 'Explain why there was little change in medicine in the medieval period.' }, 'edexcel_12m_explain'],
    [{ marks: 16, questionText: 'How far do you agree with Interpretation 2 about Nazi control?' }, 'edexcel_interp_verdict_16'],
    [{ marks: 16, questionText: 'The Norman Conquest brought total change. How far do you agree?' }, 'edexcel_16m_agree'],
  ];

  for (const [opts, expectedStem] of cases) {
    const p = normalizeCoachPayload({
      keyStage: 'GCSE',
      questionType: 'gcse_exam',
      pupilAnswer: 'Sample pupil draft text for testing.',
      ...opts,
    });
    assert.equal(detectEdexcelStem(p), expectedStem, `Expected ${expectedStem} for ${opts.questionText}`);
  }

  // KS3 stage_check must return null
  const ks3 = normalizeCoachPayload({
    keyStage: 'KS3',
    questionType: 'stage_check',
    questionText: 'Explain why William won at Hastings.',
    pupilAnswer: 'William won because his cavalry charged uphill.',
  });
  assert.equal(detectEdexcelStem(ks3), null);
  assert.equal(getCoachCalibrationGuidance(ks3), null);

  // Verify Hydrogen input injects calibration guidance for core GCSE stems
  const p12 = normalizeCoachPayload({
    keyStage: 'GCSE',
    questionType: 'gcse_exam',
    marks: 12,
    questionText: 'Explain why there was little change in medicine.',
    pupilAnswer: 'The Church controlled universities and backed Galen.',
  });
  const h12 = buildHydrogenInput(p12, 'link_to_question');
  assert.match(h12, /EXAMINER_CALIBRATION_GUIDANCE \(stem: edexcel_12m_explain\):/);
  assert.match(h12, /PEEL Bookend/);

  const p16 = normalizeCoachPayload({
    keyStage: 'GCSE',
    questionType: 'gcse_exam',
    marks: 16,
    questionText: 'Ideas were mainly based on religion. How far do you agree?',
    pupilAnswer: 'People believed God sent illness and also blamed miasma.',
  });
  assert.match(buildHydrogenInput(p16, 'add_second_point'), /EXAMINER_CALIBRATION_GUIDANCE \(stem: edexcel_16m_agree\):/);

  const p16Interp = normalizeCoachPayload({
    keyStage: 'GCSE',
    questionType: 'gcse_exam',
    marks: 16,
    isSourceOrInterp: true,
    questionText: 'How far do you agree with Interpretation 2 about Weimar recovery?',
    pupilAnswer: 'Interpretation 2 says recovery was fragile.',
  });
  assert.match(buildHydrogenInput(p16Interp, 'polish_and_stretch'), /EXAMINER_CALIBRATION_GUIDANCE \(stem: edexcel_interp_verdict_16\):/);

  const p8Util = normalizeCoachPayload({
    keyStage: 'GCSE',
    questionType: 'gcse_exam',
    marks: 8,
    isSourceOrInterp: true,
    questionText: 'How useful are Sources A and B for an enquiry into trench fever?',
    pupilAnswer: 'Source A is a medical diary showing lice spread trench fever.',
  });
  assert.match(buildHydrogenInput(p8Util, 'add_provenance'), /EXAMINER_CALIBRATION_GUIDANCE \(stem: edexcel_utility_8\):/);

  // Ensure zero banned pupil-facing mark/level/grade patterns exist inside coachingNotes
  const bannedPatterns = [
    /\b\d{1,2}\s*\/\s*\d{1,2}\s*(?:marks?)?\b/i,
    /\blevel\s*[1-4]\b/i,
    /\bgrade\s*[1-9]\b/i,
    /\b(?:failed|failure|wrong|incorrect|weak|poor|terrible|awful|badly|rubbish)\b/i,
    /\bhinge(?:\s+question)?\b/i,
  ];
  for (const [stemKey, entry] of Object.entries(EXAMINER_CALIBRATION_BANK.stems)) {
    for (const rx of bannedPatterns) {
      assert.equal(rx.test(entry.coachingNotes), false, `Banned pattern ${rx} found in ${stemKey}`);
    }
  }

  // Ensure system instruction enforces Zero AI Sheen rule
  assert.match(buildHydrogenSystemInstruction(p12), /ZERO AI SHEEN/i);
});

await runTest('AQA 8145 calibration bank detects core AQA stems, injects guidance, and contains zero banned patterns', () => {
  const aqaCases = [
    [{ marks: 4, questionText: 'How does Interpretation B differ from Interpretation A about why Imperial Germany collapsed in 1918?' }, 'aqa_interp_diff_4'],
    [{ marks: 4, questionText: 'Why might the authors of Interpretations A and B have a different interpretation about the boom?' }, 'aqa_interp_why_4'],
    [{ marks: 8, questionText: 'Which interpretation gives the more convincing opinion about the lives of American women in the 1920s?' }, 'aqa_interp_convincing_8'],
    [{ marks: 4, questionText: 'Describe two problems faced by American farmers during the 1920s.' }, 'aqa_describe_4'],
    [{ marks: 8, questionText: 'In what ways were the lives of people in Germany affected by rapid industrialisation?' }, 'aqa_in_what_ways_8'],
    [{ marks: 12, questionText: 'Which of the following was the more important reason for the 1920s economic boom: mass production or credit?' }, 'aqa_two_bullets_12'],
    [{ marks: 4, questionText: 'Source A shows cooperation between the Big Three in 1945. How do you know?' }, 'aqa_source_know_4'],
    [{ marks: 12, questionText: 'How useful are Sources B and C to a historian studying reactions to the Treaty of Versailles?' }, 'aqa_utility_12'],
    [{ marks: 8, questionText: 'Write an account of how the Yalta and Potsdam Conferences led to a breakdown in superpower trust.' }, 'aqa_account_8'],
    [{ marks: 16, questionLabel: 'aqa_cold_war', questionText: 'The main reason superpower trust broke down was the atomic bomb. How far do you agree?' }, 'aqa_essay_16_spag'],
    [{ marks: 8, questionText: 'How useful is Source B to a historian studying medieval medical treatments?' }, 'aqa_utility_8'],
    [{ marks: 8, questionText: 'Explain the significance of Hippocrates and Galen in the development of medicine.' }, 'aqa_significance_8'],
    [{ marks: 8, questionText: 'Compare public health in medieval monasteries and medieval towns. In what ways were they similar?' }, 'aqa_compare_8'],
    [{ marks: 16, questionText: 'Has religion been the main factor in the development of medicine in Britain since c1000?' }, 'aqa_factors_16_spag'],
    [{ marks: 8, questionText: 'How convincing is Interpretation A about Queen Elizabeth I control over her court?' }, 'aqa_interpretation_8'],
    [{ marks: 8, questionText: 'Explain what was important about patronage and royal progresses in Elizabethan England.' }, 'aqa_importance_8'],
    [{ marks: 16, questionText: 'Historic Environment: How far does a study of Hardwick Hall support this statement?' }, 'aqa_historic_env_16'],
  ];

  for (const [opts, expectedStem] of aqaCases) {
    const p = normalizeCoachPayload({
      keyStage: 'GCSE',
      questionType: 'gcse_exam',
      pupilAnswer: 'Sample pupil draft text for AQA testing.',
      ...opts,
    });
    assert.equal(detectAqaStem(p), expectedStem, `Expected ${expectedStem} for ${opts.questionText}`);
  }

  // Verify Hydrogen input injects AQA guidance cleanly
  const pAqa12 = normalizeCoachPayload({
    keyStage: 'GCSE',
    questionType: 'gcse_exam',
    marks: 12,
    isSourceOrInterp: true,
    questionText: 'How useful are Sources B and C to a historian studying the Treaty of Versailles?',
    pupilAnswer: 'Source B is useful because it shows German anger in 1919.',
  });
  const hAqa12 = buildHydrogenInput(pAqa12, 'add_second_point');
  assert.match(hAqa12, /EXAMINER_CALIBRATION_GUIDANCE \(stem: aqa_utility_12\):/);

  // Verify zero banned pupil patterns across all 17 AQA stems
  const bannedPatterns = [
    /\b\d{1,2}\s*\/\s*\d{1,2}\s*(?:marks?)?\b/i,
    /\blevel\s*[1-4]\b/i,
    /\bgrade\s*[1-9]\b/i,
    /\b(?:failed|failure|wrong|incorrect|weak|poor|terrible|awful|badly|rubbish)\b/i,
    /\bhinge(?:\s+question)?\b/i,
  ];
  for (const [stemKey, entry] of Object.entries(EXAMINER_CALIBRATION_BANK.aqaStems)) {
    for (const rx of bannedPatterns) {
      assert.equal(rx.test(entry.coachingNotes), false, `Banned pattern ${rx} found in ${stemKey}`);
    }
  }
});

await runTest('OCR J198 calibration bank detects all 10 OCR stems, enforces Period Q4 vs Depth AO3 firewall, and contains zero banned patterns', () => {
  const ocrCases = [
    [{ marks: 4, questionLabel: 'ocr_persian_empire', questionText: 'Name the Persian king who conquered Egypt in 525 BC.' }, 'ocr_discrete_4'],
    [{ marks: 6, questionLabel: 'ocr_persian_empire', questionText: 'Outline how Darius organised the Persian Empire using satrapies.' }, 'ocr_outline_6'],
    [{ marks: 10, questionLabel: 'ocr_persian_empire', isSourceOrInterp: true, questionText: 'Using details from Passage A and your own knowledge, what can we learn about Cyrus?' }, 'ocr_passage_10'],
    [{ marks: 15, questionLabel: 'ocr_foundations_of_rome', isSourceOrInterp: true, questionText: 'Using details from Passage A and your own knowledge, explain why Roman foundation myths are useful and significant.' }, 'ocr_passage_15'],
    [{ marks: 20, questionLabel: 'ocr_persian_empire', questionText: '"Xerxes was a far less successful ruler than Darius." How far do you agree?' }, 'ocr_period_essay_20'],
    [{ marks: 5, questionLabel: 'ocr_alexander', questionText: 'Name two battles fought between Alexander and Darius III.' }, 'ocr_discrete_5'],
    [{ marks: 5, questionLabel: 'ocr_alexander', isSourceOrInterp: true, questionText: 'What can we learn from Passage A about Alexander and his troops?' }, 'ocr_source_learn_5'],
    [{ marks: 5, questionLabel: 'ocr_cleopatra', isSourceOrInterp: true, questionText: 'How accurate is Passage A in portraying Cleopatra at the Battle of Actium?' }, 'ocr_source_accuracy_5'],
    [{ marks: 10, questionLabel: 'ocr_cleopatra', questionText: 'Explain why Cleopatra faced serious challenges at the start of her reign.' }, 'ocr_depth_explain_10'],
    [{ marks: 20, questionLabel: 'ocr_alexander', questionText: '"Olympias had a far greater influence than Philip II on Alexander." How far do you agree?' }, 'ocr_depth_essay_20'],
  ];

  for (const [opts, expectedStem] of ocrCases) {
    const p = normalizeCoachPayload({
      keyStage: 'GCSE',
      questionType: 'gcse_exam',
      pupilAnswer: 'Sample pupil draft text for OCR testing.',
      ...opts,
    });
    assert.equal(detectOcrStem(p), expectedStem, `Expected ${expectedStem} for ${opts.questionText}`);
  }

  // Firewall: Period Q4 must inject ocr_passage_15 WITHOUT asking for provenance/reliability, and NOT trigger evaluates_provenance
  const pOcrQ4 = normalizeCoachPayload({
    keyStage: 'GCSE',
    questionType: 'gcse_exam',
    marks: 15,
    isSourceOrInterp: true,
    questionLabel: 'ocr_foundations_of_rome',
    questionText: 'Using details from Passage A and your own knowledge, explain why Roman myths are still useful for historians.',
    pupilAnswer: 'Passage A shows that Romans valued bravery.',
  });
  const qOcrQ4 = buildDecisionQuestions(pOcrQ4);
  assert.equal(qOcrQ4.evaluates_provenance, undefined);
  const hOcrQ4 = buildHydrogenInput(pOcrQ4, 'add_second_point');
  assert.match(hOcrQ4, /EXAMINER_CALIBRATION_GUIDANCE \(stem: ocr_passage_15\):/);
  assert.match(hOcrQ4, /Never ask to evaluate source reliability/);

  // Depth Q8/13/18 (ocr_source_accuracy_5) MUST enable evaluates_provenance
  const pOcrAcc = normalizeCoachPayload({
    keyStage: 'GCSE',
    questionType: 'gcse_exam',
    marks: 5,
    isSourceOrInterp: true,
    questionLabel: 'ocr_cleopatra',
    questionText: 'How accurate is Passage A about Cleopatra at Actium?',
    pupilAnswer: 'Virgil wrote epic poetry to praise Octavian after Actium.',
  });
  const qOcrAcc = buildDecisionQuestions(pOcrAcc);
  assert.ok(qOcrAcc.evaluates_provenance);

  // Depth essay Q10/15/20* injects ocr_depth_essay_20 guidance
  const pOcr20 = normalizeCoachPayload({
    keyStage: 'GCSE',
    questionType: 'gcse_exam',
    marks: 20,
    questionLabel: 'ocr_alexander',
    questionText: '"Olympias shaped Alexander more than Philip II." How far do you agree?',
    pupilAnswer: 'Plutarch describes how Olympias inspired Alexander with Achilles stories.',
  });
  assert.match(buildHydrogenInput(pOcr20, 'add_second_point'), /EXAMINER_CALIBRATION_GUIDANCE \(stem: ocr_depth_essay_20\):/);

  // Zero banned patterns (including Level 1-5) across all 10 OCR stems
  const bannedPatterns = [
    /\b\d{1,2}\s*\/\s*\d{1,2}\s*(?:marks?)?\b/i,
    /\blevel\s*[1-5]\b/i,
    /\bgrade\s*[1-9]\b/i,
    /\b(?:failed|failure|wrong|incorrect|weak|poor|terrible|awful|badly|rubbish)\b/i,
    /\bhinge(?:\s+question)?\b/i,
  ];
  for (const [stemKey, entry] of Object.entries(EXAMINER_CALIBRATION_BANK.ocrStems)) {
    for (const rx of bannedPatterns) {
      assert.equal(rx.test(entry.coachingNotes), false, `Banned pattern ${rx} found in ${stemKey}`);
    }
  }
});

await runTest('KS3 calibration bank detects all 6 KS3 workbook_task stems, ignores stage_check, and contains zero banned patterns', () => {
  const ks3Cases = [
    [{ questionLabel: 'two_features', questionText: 'Describe two features of Norman motte-and-bailey castles.' }, 'ks3_two_features'],
    [{ questionLabel: 'extended_writing', questionText: 'Explain one consequence of the motte-and-bailey blitz.' }, 'ks3_short_explain'],
    [{ questionLabel: 'historical_interpretations', questionText: 'Explain how Ragatz and Beckles differ about enslaved resistance.' }, 'ks3_source_interp'],
    [{ questionLabel: 'narrative_account', questionText: 'Write a narrative account analysing how Grand Alliance relations worsened in 1945.' }, 'ks3_narrative'],
    [{ questionLabel: 'extended_writing', questionText: 'Explain why William of Normandy achieved victory at the Battle of Hastings in 1066.' }, 'ks3_causal_explain'],
    [{ questionLabel: 'evaluative_essay', questionText: '"The Industrial Revolution mainly brought hardship." How far do you agree?' }, 'ks3_judgement_essay'],
  ];

  for (const [opts, expectedStem] of ks3Cases) {
    const p = normalizeCoachPayload({
      keyStage: 'KS3',
      questionType: 'workbook_task',
      pupilAnswer: 'Sample KS3 pupil draft answer.',
      ...opts,
    });
    assert.equal(detectKs3Stem(p), expectedStem, `Expected ${expectedStem} for ${opts.questionText}`);
  }

  // stage_check MUST remain null
  const stageP = normalizeCoachPayload({
    keyStage: 'KS3',
    questionType: 'stage_check',
    questionText: 'Explain why William won at Hastings.',
    pupilAnswer: 'William ordered feigned retreats.',
  });
  assert.equal(detectKs3Stem(stageP), null);
  assert.equal(getCoachCalibrationGuidance(stageP), null);

  // Hydrogen input injects KS3 guidance cleanly for workbook_task
  const pCausal = normalizeCoachPayload({
    keyStage: 'KS3',
    questionType: 'workbook_task',
    questionText: 'Explain why William won the Battle of Hastings in 1066.',
    pupilAnswer: 'Harold had to fight Harald Hardrada first at Stamford Bridge.',
  });
  assert.match(buildHydrogenInput(pCausal, 'add_causal_link'), /EXAMINER_CALIBRATION_GUIDANCE \(stem: ks3_causal_explain\):/);

  const bannedPatterns = [
    /\b\d{1,2}\s*\/\s*\d{1,2}\s*(?:marks?)?\b/i,
    /\blevel\s*[1-5]\b/i,
    /\bgrade\s*[1-9]\b/i,
    /\b(?:failed|failure|wrong|incorrect|weak|poor|terrible|awful|badly|rubbish)\b/i,
    /\bhinge(?:\s+question)?\b/i,
  ];
  for (const [stemKey, entry] of Object.entries(EXAMINER_CALIBRATION_BANK.ks3Stems)) {
    for (const rx of bannedPatterns) {
      assert.equal(rx.test(entry.coachingNotes), false, `Banned pattern ${rx} found in ${stemKey}`);
    }
  }
});

// Optional live smoke test
if (process.argv.includes('--live') && process.env.GEMINI_API_KEY) {
  await runTest('Live Gemini Decisions + Hydrogen smoke test', async () => {
    const req = makeMockRequest(
      'POST',
      {
        keyStage: 'KS3',
        questionType: 'stage_check',
        questionText: 'Why did Parliament win the Battle of Naseby in 1645?',
        pupilAnswer: 'Parliament had the New Model Army which was better trained.',
        narrativeText: 'In 1645, Thomas Fairfax and Oliver Cromwell trained the New Model Army into a disciplined force that defeated King Charles I at Naseby.',
        stageBullets: ['1645: Battle of Naseby', 'New Model Army disciplined under Fairfax and Cromwell'],
      },
      '10.0.0.250',
    );
    const res = await handleCoachFeedbackRequest(req, { GEMINI_API_KEY: process.env.GEMINI_API_KEY });
    assert.equal(res.status, 200);
    const json = await res.json();
    assert.equal(json.ok, true);
    assert.ok(json.coaching.what_you_nailed.length > 10);
    assert.ok(json.coaching.one_next_upgrade.length > 10);
  });
}

console.log(`\nAll ${passed} Coach Feedback tests passed.`);
