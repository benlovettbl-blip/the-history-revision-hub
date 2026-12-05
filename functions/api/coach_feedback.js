/**
 * The History Revision Hub — Ephemeral Confidence-First Coaching API (Phase 1)
 * Compatible with Cloudflare Pages Functions and Cloudflare Workers.
 *
 * Privacy & UK-GDPR Architecture:
 * - Strictly stateless: zero KV, R2, or D1 persistence.
 * - Never logs pupil answers, names, or PII.
 * - Passes `store: false` on every `gemini-4-hydrogen` interaction.
 * - Runs a 2-stage pipeline:
 *   1) `gemini-decision-1` (`POST /v1beta/decisions`, 0 output tokens) for calibrated rubric diagnosis.
 *   2) `gemini-4-hydrogen` (`POST /v1/interactions`, `store: false`) for asset-first SEND coaching JSON.
 */

const DECISIONS_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/decisions';
const INTERACTIONS_ENDPOINT = 'https://generativelanguage.googleapis.com/v1/interactions';

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 12;
const ipRateBuckets = new Map();

export const COACH_BADGES = {
  great_start: { id: 'great_start', label: 'Great Start' },
  fact_spotted: { id: 'fact_spotted', label: 'Fact Spotted' },
  causal_link: { id: 'causal_link', label: 'Strong Link' },
  strong_evidence: { id: 'strong_evidence', label: 'Strong Evidence' },
  examiner_polish: { id: 'examiner_polish', label: 'Exam-Ready Spark' },
};

const BANNED_PUPIL_PATTERNS = [
  /\b\d{1,2}\s*\/\s*\d{1,2}\s*(?:marks?)?\b/gi,
  /\blevel\s*[1-4]\b/gi,
  /\bgrade\s*[1-9]\b/gi,
  /\b(?:failed|failure|wrong|incorrect|weak|poor|terrible|awful|badly|rubbish)\b/gi,
  /\bhinge(?:\s+question)?\b/gi,
];

function isAllowedOrigin(origin) {
  if (!origin) return false;
  try {
    const u = new URL(origin);
    const host = u.hostname.toLowerCase();
    if (u.protocol === 'https:') {
      if (host === 'historyrevisionhub.co.uk' || host === 'www.historyrevisionhub.co.uk') return true;
      if (host.endsWith('.historyrevisionhub.co.uk')) return true;
      if (host === 'historyrevisionhub.com' || host === 'www.historyrevisionhub.com') return true;
      if (host.endsWith('.historyrevisionhub.com')) return true;
      if (host.endsWith('.pages.dev')) return true;
    }
    if (u.protocol === 'http:' && (host === 'localhost' || host === '127.0.0.1')) {
      return true;
    }
  } catch (_) {
    return false;
  }
  return false;
}

function corsHeaders(request, extra = {}) {
  const origin = request?.headers?.get('Origin') || '';
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Cache-Control': 'no-store',
    Vary: 'Origin',
    ...extra,
  };
  if (isAllowedOrigin(origin)) {
    headers['Access-Control-Allow-Origin'] = origin;
  } else if (!origin) {
    headers['Access-Control-Allow-Origin'] = 'https://historyrevisionhub.co.uk';
  }
  return headers;
}

function jsonResponse(request, payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: corsHeaders(request),
  });
}

function checkRateLimit(ip, now = Date.now()) {
  const key = String(ip || 'unknown');
  if (ipRateBuckets.size > 500) {
    for (const [k, timestamps] of ipRateBuckets.entries()) {
      const fresh = timestamps.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
      if (fresh.length === 0) ipRateBuckets.delete(k);
      else ipRateBuckets.set(k, fresh);
    }
  }
  const recent = (ipRateBuckets.get(key) || []).filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    return { allowed: false, retryAfterSec: Math.max(5, Math.ceil((RATE_LIMIT_WINDOW_MS - (now - recent[0])) / 1000)) };
  }
  recent.push(now);
  ipRateBuckets.set(key, recent);
  return { allowed: true, retryAfterSec: 0 };
}

function cleanText(val, maxLen = 1000) {
  return String(val ?? '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function sanitizeArray(arr, maxItems = 8, maxLen = 220) {
  if (!Array.isArray(arr)) return [];
  return arr
    .map((item) => cleanText(item, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

export function normalizeCoachPayload(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const keyStageRaw = String(raw.keyStage || 'KS3').toUpperCase();
  const keyStage = ['KS2', 'KS3', 'GCSE'].includes(keyStageRaw) ? keyStageRaw : 'KS3';
  const qTypeRaw = String(raw.questionType || 'stage_check').toLowerCase();
  const questionType = ['stage_check', 'workbook_task', 'gcse_exam'].includes(qTypeRaw)
    ? qTypeRaw
    : 'stage_check';
  const marksNum = Number(raw.marks);
  const marks = Number.isFinite(marksNum) && marksNum > 0 && marksNum <= 40 ? Math.round(marksNum) : 0;

  const prevRaw = raw.previousCheck && typeof raw.previousCheck === 'object' ? raw.previousCheck : null;
  const previousCheck = prevRaw
    ? {
        checkCount: Math.max(0, Math.min(30, Number(prevRaw.checkCount) || 0)),
        lastMove: cleanText(prevRaw.lastMove, 40),
        lastUpgrade: cleanText(prevRaw.lastUpgrade, 300),
        lastWordCount: Math.max(0, Math.min(2000, Number(prevRaw.lastWordCount) || 0)),
      }
    : null;

  return {
    keyStage,
    questionType,
    marks,
    isSourceOrInterp: Boolean(raw.isSourceOrInterp),
    questionLabel: cleanText(raw.questionLabel, 120),
    questionText: cleanText(raw.questionText, 500),
    pupilAnswer: cleanText(raw.pupilAnswer, 4000),
    narrativeText: cleanText(raw.narrativeText, 2500),
    stageRef: cleanText(raw.stageRef, 40),
    stageBullets: sanitizeArray(raw.stageBullets, 6, 220),
    keyTerms: sanitizeArray(raw.keyTerms, 12, 60),
    watchOut: cleanText(raw.watchOut, 450),
    stimulus: sanitizeArray(raw.stimulus, 4, 180),
    sourceExtract: cleanText(raw.sourceExtract, 1400),
    examinerTip: cleanText(raw.examinerTip, 400),
    specPoints: sanitizeArray(raw.specPoints, 5, 220),
    referenceExample: cleanText(raw.referenceExample, 900),
    previousStarters: sanitizeArray(raw.previousStarters, 5, 160),
    previousCheck,
  };
}

export function buildDecisionInput(payload) {
  const sections = [
    `KEY_STAGE: ${payload.keyStage}`,
    `QUESTION_TYPE: ${payload.questionType}${payload.marks ? ` (${payload.marks} marks)` : ''}`,
    `QUESTION: ${payload.questionText}`,
  ];
  if (payload.stimulus.length > 0) {
    sections.push(`PRINTED_STIMULUS: ${payload.stimulus.join(' | ')}`);
  }
  if (payload.sourceExtract) {
    sections.push(`SOURCE_OR_INTERPRETATION_EXTRACT: ${payload.sourceExtract}`);
  }
  if (payload.narrativeText) {
    sections.push(`LESSON_READING: ${payload.narrativeText}`);
  }
  if (payload.stageBullets.length > 0) {
    sections.push(`KEY_FACTS: ${payload.stageBullets.join(' ; ')}`);
  }
  if (payload.watchOut) {
    sections.push(`WATCH_OUT_MISCONCEPTION: ${payload.watchOut}`);
  }
  if (payload.specPoints.length > 0) {
    sections.push(`SPEC_FOCUS: ${payload.specPoints.join(' ; ')}`);
  }
  sections.push(`PUPIL_DRAFT: ${payload.pupilAnswer}`);
  return sections.join('\n\n');
}

export function buildDecisionQuestions(payload) {
  const questions = {
    on_topic: {
      type: 'noul',
      instructions: 'Does PUPIL_DRAFT attempt to answer QUESTION about the historical topic?',
      criteria: {
        true_description: 'Addresses the historical topic or question, even briefly or informally.',
        false_description: 'Completely off-topic, random characters, or unrelated to the question.',
      },
    },
    specific_evidence: {
      type: 'score',
      instructions: 'How specific is the historical evidence in PUPIL_DRAFT relative to LESSON_READING and KEY_FACTS?',
      criteria: [
        'No specific historical names, dates, places, or concrete details from the reading.',
        'Mentions at least one general historical idea or partial detail.',
        'Includes one or more accurate named people, dates, terms, events, or concrete facts from the reading.',
      ],
    },
    causal_or_explained: {
      type: 'noul',
      instructions: 'Does PUPIL_DRAFT explain why or how something happened, or give a reason/consequence rather than only a bare label?',
    },
    hits_misconception: {
      type: 'noul',
      instructions:
        'Does PUPIL_DRAFT state the exact misconception warned about in WATCH_OUT_MISCONCEPTION or a clear factual mix-up that contradicts LESSON_READING?',
      criteria: {
        true_description: 'States a clear factual contradiction or the specific misconception noted in WATCH_OUT_MISCONCEPTION.',
        false_description: 'Factually reasonable, or merely brief/incomplete without stating a contradiction.',
      },
    },
  };

  if (payload.questionType === 'gcse_exam' && payload.isSourceOrInterp) {
    questions.uses_source_detail = {
      type: 'noul',
      instructions:
        'Does PUPIL_DRAFT refer to, paraphrase, or quote a concrete detail from SOURCE_OR_INTERPRETATION_EXTRACT?',
    };
  }

  if (payload.questionType === 'gcse_exam' && payload.marks >= 8) {
    questions.balanced_or_developed = {
      type: 'noul',
      instructions:
        'Does PUPIL_DRAFT develop more than one distinct historical point, factor, source, or side of an argument?',
    };
  }

  return questions;
}

export function selectCoachingMove(answers, payload) {
  if (!answers || typeof answers !== 'object') {
    return { move: 'balanced_check', badge: COACH_BADGES.great_start };
  }

  const onTopic = answers.on_topic;
  const specEv = answers.specific_evidence;
  const causal = answers.causal_or_explained;
  const miscon = answers.hits_misconception;
  const srcDetail = answers.uses_source_detail;
  const balanced = answers.balanced_or_developed;

  const evScore = specEv && typeof specEv.score === 'number' ? specEv.score : 1;

  if (onTopic && Number(onTopic.noul) < 0.35 && Number(onTopic.confidence) >= 0.65) {
    return { move: 'gentle_redirect', badge: COACH_BADGES.great_start };
  }

  if (miscon && Number(miscon.noul) >= 0.72 && Number(miscon.confidence) >= 0.70) {
    return {
      move: 'clarify_misconception',
      badge: evScore >= 1.35 ? COACH_BADGES.fact_spotted : COACH_BADGES.great_start,
    };
  }

  if (evScore < 1.15) {
    return { move: 'add_one_fact', badge: COACH_BADGES.great_start };
  }

  if (srcDetail && Number(srcDetail.noul) < 0.45 && Number(srcDetail.confidence) >= 0.65) {
    return { move: 'add_source_quote', badge: COACH_BADGES.fact_spotted };
  }

  if (causal && Number(causal.noul) < 0.50 && Number(causal.confidence) >= 0.65) {
    return { move: 'add_causal_link', badge: COACH_BADGES.fact_spotted };
  }

  if (balanced && Number(balanced.noul) < 0.50 && Number(balanced.confidence) >= 0.65) {
    return {
      move: 'add_second_point',
      badge: payload.questionType === 'gcse_exam' ? COACH_BADGES.strong_evidence : COACH_BADGES.causal_link,
    };
  }

  if (evScore >= 1.5 && causal && Number(causal.noul) >= 0.6) {
    return {
      move: 'polish_and_stretch',
      badge: payload.questionType === 'gcse_exam' ? COACH_BADGES.examiner_polish : COACH_BADGES.strong_evidence,
    };
  }

  return { move: 'polish_and_stretch', badge: COACH_BADGES.causal_link };
}

function describeCoachingMove(move, payload) {
  switch (move) {
    case 'gentle_redirect':
      return 'Warmly praise them for having a go, then steer them back to the exact focus of the question with 1 short clue from the reading (do NOT give away the full answer).';
    case 'clarify_misconception':
      return `Praise what they got right first, then kindly point out the mix-up${payload.watchOut ? ` (Watch Out: ${payload.watchOut})` : ''} and nudge them to check the reading for the accurate detail — do NOT list all the answers for them.`;
    case 'add_one_fact':
      return 'Praise the idea they already started, then nudge them to look back at the reading and pick ONE concrete name, date, or detail themselves (do NOT hand them the full list of facts).';
    case 'add_source_quote':
      return 'Praise their point, then nudge them to weave in ONE short quote or visual detail from the source/interpretation.';
    case 'add_causal_link':
      return 'Praise their historical fact, then nudge them to add ONE short "because" or "this meant that" sentence explaining why or how it mattered.';
    case 'add_second_point':
      return 'Celebrate their strong first point, then nudge them to add ONE second distinct reason or side from the reading (without writing it for them).';
    case 'polish_and_stretch':
      return 'Celebrate how solid their answer already is, and offer ONE tiny stretch nudge (e.g., adding one precise term, date, or linking back to the question).';
    default:
      return 'Celebrate what is working in their draft first, then give ONE simple, achievable nudge.';
  }
}

export function buildHydrogenSystemInstruction(payload) {
  const toneByStage =
    payload.keyStage === 'KS2'
      ? 'Write for a primary pupil (ages 7-11) using warm, clear, short sentences and concrete words.'
      : payload.keyStage === 'KS3'
        ? 'Write for a lower-secondary pupil (ages 11-14) in friendly, encouraging, plain British English.'
        : 'Write for a GCSE student (ages 14-16), especially supporting lower-attaining or SEND learners, in clear, encouraging British English without pretentious jargon.';

  return [
    'You are a warm, confidence-first UK History classroom coach on The History Revision Hub supporting SEND and lower-attaining laptop learners.',
    toneByStage,
    'STRICT PEDAGOGICAL & SAFEGUARDING RULES:',
    '1. Always use British English spelling (e.g. "organise", "colour", "analyse").',
    '2. NEVER mention marks, scores, grades, percentages, or exam levels (e.g. never say "2/12", "Level 1", "Grade 4").',
    '3. NEVER use harsh or discouraging words such as "wrong", "incorrect", "weak", "poor", "failed", or "rubbish", and NEVER use the word "Hinge".',
    '4. DESIRABLE DIFFICULTY (CRITICAL): Give a gentle nudge + reading clue, NOT the full answer! NEVER dump a list of missing facts verbatim into `one_next_upgrade`. Let the pupil look back at the paragraph and retrieve the exact words themselves.',
    '5. PROGRESS MEMORY: If PREVIOUS_COACHING_TARGET is provided and the pupil has improved or fixed part of it, celebrate that specific improvement FIRST in `what_you_nailed`!',
    '6. ZERO REPEATED STARTERS: NEVER repeat any phrase in PREVIOUS_STARTERS and NEVER start `starter_suggestion` with words already written in PUPIL_DRAFT. Always write a fresh 5-12 word continuation starter ending with "..." that flows smoothly onto the end of their draft.',
    '7. SEND BREVITY: Keep text ultra-clear and scannable — 1-2 short sentences for `what_you_nailed`, 1 short sentence for `one_next_upgrade` (strictly ONE next step only), and a short `reading_clue` like "Look back at paragraph [2.1]".',
  ].join('\n');
}

function detectUnfinishedFragment(text) {
  const s = String(text || '').trim();
  if (!s) return false;
  return (
    /\b(?:because|which|that|who|when|where|and|but|so|burned|wanted|made|led|caused)\s*[.!?]?\s*$/i.test(s) ||
    /\b(?:because|which|that|who|burned|wanted)\s+\./i.test(s)
  );
}

export function buildHydrogenInput(payload, move) {
  const lines = [
    `COACHING_GOAL: ${describeCoachingMove(move, payload)}`,
    `QUESTION (${payload.questionType}${payload.marks ? `, ${payload.marks}m` : ''}): ${payload.questionText}`,
  ];
  if (payload.stageRef) lines.push(`READING_REF: ${payload.stageRef}`);
  if (payload.stimulus.length > 0) lines.push(`PRINTED_STIMULUS: ${payload.stimulus.join(' | ')}`);
  if (payload.sourceExtract) lines.push(`SOURCE_EXTRACT: ${payload.sourceExtract}`);
  if (payload.narrativeText) lines.push(`LESSON_READING: ${payload.narrativeText}`);
  if (payload.stageBullets.length > 0) lines.push(`KEY_FACTS: ${payload.stageBullets.join(' ; ')}`);
  if (payload.keyTerms.length > 0) lines.push(`KEY_TERMS: ${payload.keyTerms.join(', ')}`);
  if (payload.watchOut) lines.push(`WATCH_OUT: ${payload.watchOut}`);
  if (payload.examinerTip) lines.push(`EXAM_TIP: ${payload.examinerTip}`);
  if (payload.referenceExample) lines.push(`OPTIONAL_REFERENCE_EXAMPLE (tone/focus only, do not expect Grade 9 length): ${payload.referenceExample}`);
  if (payload.previousCheck && payload.previousCheck.checkCount > 0) {
    lines.push(
      `PREVIOUS_COACHING_TARGET (Check #${payload.previousCheck.checkCount}, previous words: ${payload.previousCheck.lastWordCount}): Previous move was "${payload.previousCheck.lastMove}". Previous nudge was: "${payload.previousCheck.lastUpgrade}". If the pupil acted on this, celebrate their upgrade first!`,
    );
  }
  if (payload.previousStarters.length > 0) {
    lines.push(`PREVIOUS_STARTERS (DO NOT REPEAT THESE OR COPY WORDS ALREADY IN PUPIL_DRAFT): ${payload.previousStarters.join(' | ')}`);
  }
  if (detectUnfinishedFragment(payload.pupilAnswer)) {
    lines.push('DRAFT_NOTE: PUPIL_DRAFT appears to contain an unfinished sentence fragment — if helpful, gently encourage them to finish that thought.');
  }
  lines.push(`PUPIL_DRAFT:\n"""\n${payload.pupilAnswer}\n"""`);
  return lines.join('\n\n');
}

export const COACH_RESPONSE_SCHEMA = {
  type: 'text',
  mime_type: 'application/json',
  schema: {
    type: 'object',
    properties: {
      what_you_nailed: {
        type: 'string',
        description: '1-2 warm, specific sentences praising one genuine strength in the pupil draft.',
      },
      one_next_upgrade: {
        type: 'string',
        description: '1-2 encouraging sentences giving strictly ONE concrete, achievable next step.',
      },
      starter_suggestion: {
        type: 'string',
        description: 'A 6-14 word tailored sentence starter ending with "..." that continues from what the pupil wrote.',
      },
      reading_clue: {
        type: 'string',
        description: 'Short optional pointer like "Look back at paragraph [1.2]" or empty string.',
      },
    },
    required: ['what_you_nailed', 'one_next_upgrade', 'starter_suggestion', 'reading_clue'],
  },
};

function scrubBannedLanguage(text) {
  let out = String(text || '').trim();
  for (const rx of BANNED_PUPIL_PATTERNS) {
    out = out.replace(rx, '').replace(/\s{2,}/g, ' ').trim();
  }
  return out;
}

export function sanitizeCoachResponse(rawObj, payload) {
  const obj = rawObj && typeof rawObj === 'object' ? rawObj : {};
  let nailed = scrubBannedLanguage(obj.what_you_nailed);
  let upgrade = scrubBannedLanguage(obj.one_next_upgrade);
  let starter = scrubBannedLanguage(obj.starter_suggestion);
  let clue = scrubBannedLanguage(obj.reading_clue);

  if (!nailed) {
    nailed = 'You have made a thoughtful start and engaged directly with this historical question.';
  }
  if (!upgrade) {
    upgrade =
      payload.questionType === 'gcse_exam'
        ? 'Next, add one specific historical detail or date and explain how it links back to the question.'
        : 'Next, add one specific detail from the reading above to back up your point.';
  }
  if (!starter) {
    starter = 'This was important because...';
  }
  if (starter.length > 140) {
    starter = starter.slice(0, 137).trimEnd() + '...';
  }

  return {
    what_you_nailed: nailed.slice(0, 360),
    one_next_upgrade: upgrade.slice(0, 360),
    starter_suggestion: starter,
    reading_clue: clue.slice(0, 140),
  };
}

function extractInteractionText(interactionJson) {
  if (!interactionJson || typeof interactionJson !== 'object') return '';
  if (typeof interactionJson.output_text === 'string' && interactionJson.output_text.trim()) {
    return interactionJson.output_text;
  }
  const steps = Array.isArray(interactionJson.steps) ? interactionJson.steps : [];
  for (let i = steps.length - 1; i >= 0; i--) {
    const st = steps[i];
    if (st && st.type === 'model_output' && Array.isArray(st.content)) {
      const txt = st.content
        .filter((part) => part && part.type === 'text' && typeof part.text === 'string')
        .map((part) => part.text)
        .join('');
      if (txt.trim()) return txt;
    }
  }
  const outputs = Array.isArray(interactionJson.outputs) ? interactionJson.outputs : [];
  for (let i = outputs.length - 1; i >= 0; i--) {
    const out = outputs[i];
    if (out && typeof out.text === 'string' && out.text.trim()) return out.text;
  }
  return '';
}

async function fetchJsonWithTimeout(url, options, timeoutMs = 12000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    const text = await res.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch (_) {
      data = { rawText: text };
    }
    return { ok: res.ok, status: res.status, data };
  } finally {
    clearTimeout(timer);
  }
}

export async function handleCoachFeedbackRequest(request, env, deps = {}) {
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders(request) });
  }

  if (request.method === 'GET') {
    return jsonResponse(request, {
      ok: true,
      service: 'coach_feedback',
      phase: 1,
      configured: Boolean(env?.GEMINI_API_KEY),
    });
  }

  if (request.method !== 'POST') {
    return jsonResponse(request, { ok: false, error: 'Method not allowed.' }, 405);
  }

  const clientIp =
    request.headers.get('CF-Connecting-IP') ||
    request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim() ||
    'local';
  const rl = checkRateLimit(clientIp);
  if (!rl.allowed) {
    return jsonResponse(
      request,
      {
        ok: false,
        code: 'RATE_LIMITED',
        error: `Please pause for ${rl.retryAfterSec} seconds before checking another draft.`,
      },
      429,
    );
  }

  const apiKey = env?.GEMINI_API_KEY;
  if (!apiKey || !String(apiKey).trim()) {
    return jsonResponse(
      request,
      {
        ok: false,
        code: 'COACH_NOT_CONFIGURED',
        error: 'Live Coach is not connected yet (missing GEMINI_API_KEY).',
      },
      503,
    );
  }

  let rawBody;
  try {
    rawBody = await request.json();
  } catch (_) {
    return jsonResponse(request, { ok: false, error: 'Invalid JSON body.' }, 400);
  }

  const payload = normalizeCoachPayload(rawBody);
  if (!payload || !payload.questionText) {
    return jsonResponse(request, { ok: false, error: 'Question context is required.' }, 400);
  }

  const wordCount = payload.pupilAnswer.split(/\s+/).filter(Boolean).length;
  if (wordCount < 4) {
    return jsonResponse(
      request,
      {
        ok: false,
        code: 'DRAFT_TOO_SHORT',
        error: 'Write at least 4 words first so the coach has something to build on.',
      },
      400,
    );
  }

  const startedAt = Date.now();
  const runFetch = deps.fetchImpl || fetch;
  const fetchJson = async (url, options, timeoutMs) => {
    if (deps.fetchImpl) {
      const res = await runFetch(url, options);
      const text = await res.text();
      let data = null;
      try {
        data = text ? JSON.parse(text) : null;
      } catch (_) {
        data = { rawText: text };
      }
      return { ok: res.ok, status: res.status, data };
    }
    return fetchJsonWithTimeout(url, options, timeoutMs);
  };

  // Stage A: Calibrated rubric check via gemini-decision-1 (0 output tokens)
  let move = 'balanced_check';
  let badge = COACH_BADGES.great_start;
  let usedDecisionFallback = false;

  try {
    const decisionBody = {
      model: 'gemini-decision-1',
      input: buildDecisionInput(payload),
      questions: buildDecisionQuestions(payload),
    };
    const decRes = await fetchJson(
      DECISIONS_ENDPOINT,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify(decisionBody),
      },
      8000,
    );
    if (decRes.ok && decRes.data?.answers) {
      const picked = selectCoachingMove(decRes.data.answers, payload);
      move = picked.move;
      badge = picked.badge;
    } else {
      usedDecisionFallback = true;
    }
  } catch (_) {
    usedDecisionFallback = true;
  }

  // Stage B: Confidence-first coaching phrasing via gemini-4-hydrogen (store: false)
  const interactionBody = {
    model: 'gemini-4-hydrogen',
    store: false,
    system_instruction: buildHydrogenSystemInstruction(payload),
    input: buildHydrogenInput(payload, move),
    generation_config: {
      thinking_level: 'low',
      max_output_tokens: 1200,
    },
    response_format: COACH_RESPONSE_SCHEMA,
  };

  try {
    const hRes = await fetchJson(
      INTERACTIONS_ENDPOINT,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify(interactionBody),
      },
      15000,
    );

    if (!hRes.ok) {
      console.log(
        JSON.stringify({
          event: 'coach_check_upstream_error',
          status: hRes.status,
          keyStage: payload.keyStage,
          questionType: payload.questionType,
          latencyMs: Date.now() - startedAt,
        }),
      );
      return jsonResponse(
        request,
        {
          ok: false,
          code: 'UPSTREAM_ERROR',
          error: 'The coach could not check your draft just now. Your writing is still saved safely on this device.',
        },
        502,
      );
    }

    const rawOutputText = extractInteractionText(hRes.data);
    let parsedCoach = null;
    try {
      parsedCoach = rawOutputText ? JSON.parse(rawOutputText) : null;
    } catch (_) {
      const jsonMatch = String(rawOutputText || '').match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        try {
          parsedCoach = JSON.parse(jsonMatch[0]);
        } catch (_) {}
      }
    }

    const coaching = sanitizeCoachResponse(parsedCoach, payload);
    console.log(
      JSON.stringify({
        event: 'coach_check',
        ok: true,
        keyStage: payload.keyStage,
        questionType: payload.questionType,
        move,
        decisionFallback: usedDecisionFallback,
        latencyMs: Date.now() - startedAt,
      }),
    );

    return jsonResponse(request, {
      ok: true,
      badge,
      coaching,
      meta: {
        move,
        decisionFallback: usedDecisionFallback,
      },
    });
  } catch (err) {
    console.log(
      JSON.stringify({
        event: 'coach_check_exception',
        keyStage: payload.keyStage,
        questionType: payload.questionType,
        latencyMs: Date.now() - startedAt,
      }),
    );
    return jsonResponse(
      request,
      {
        ok: false,
        code: 'UPSTREAM_TIMEOUT',
        error: 'That check took a bit too long — tap Check My Draft again in a moment.',
      },
      504,
    );
  }
}

export async function onRequestOptions(context) {
  return handleCoachFeedbackRequest(context.request, context.env);
}

export async function onRequestGet(context) {
  return handleCoachFeedbackRequest(context.request, context.env);
}

export async function onRequestPost(context) {
  return handleCoachFeedbackRequest(context.request, context.env);
}

export default {
  async fetch(request, env) {
    return handleCoachFeedbackRequest(request, env);
  },
};
