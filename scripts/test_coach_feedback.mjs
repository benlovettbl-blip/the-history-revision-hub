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
  handleCoachFeedbackRequest,
} from '../functions/api/coach_feedback.js';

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
