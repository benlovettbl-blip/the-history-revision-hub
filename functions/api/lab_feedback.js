/**
 * The History Revision Hub — Research Labs Strict Zero-PII Tap-Only Feedback API
 * Compatible with Cloudflare Workers (env.LAB_FEEDBACK_DB D1) and Pages Functions.
 *
 * Privacy-by-Design Guarantees:
 * - Zero free-text fields: every enum field is strictly validated against whitelists.
 * - Zero IP addresses, User-Agent strings, cookies, or session identifiers logged or stored.
 * - Isolate-local burst cap (max 30 writes per 60s window) without storing client identity.
 */

const VALID_LABS = new Set([
  'evidence-audit',
  'historians-cut',
  'cross-archive',
  'escape-rooms',
  'story-sims',
  'research-labs-hub',
]);

const VALID_VERDICTS = new Set([
  'works_well',
  'needs_tweaks',
  'unclear_what_to_do',
  'not_right_for_class',
  // Legacy aliases retained for backward compatibility
  'brilliant',
  'confusing',
  'buggy',
]);

const VALID_TAGS = new Set([
  'strong_historical_thinking',
  'authentic_sources',
  'answer_debatable',
  'good_balance_fun_history',
  'felt_gimmicky',
  'too_long_for_lesson',
  'respectful_and_balanced',
  'tone_too_game_like',
  'felt_one_sided',
  'unclear_instructions',
  'technical_glitch',
  // Legacy tags retained for backward compatibility
  'loved_sources',
  'great_for_class',
  'too_hard',
  'too_easy',
  'mobile_glitch',
  'want_more_topics',
  'slow_or_broken',
]);

const VALID_ROLES = new Set([
  'teacher',
  'student',
  'enthusiast',
  'parent',
  'unspecified',
]);

const VALID_VIEWPORTS = new Set([
  'mobile',
  'tablet',
  'desktop',
]);

const VALID_PROPOSALS = new Set([
  'forgery_detector',
  'archival_map_diff',
  'diplomatic_crisis_sim',
  'oral_viva_examiner',
  'witness_timeline_clash',
]);

const CASE_ID_REGEX = /^[a-zA-Z0-9_.:-]{0,120}$/;
const MAX_BODY_BYTES = 2048;
const BURST_WINDOW_MS = 60_000;
const BURST_MAX_WRITES = 30;

let burstWindowStart = 0;
let burstWriteCount = 0;

// In-memory fallback for local dev without a D1 binding
const memoryFeedback = [];
const memoryVotes = new Map(
  Array.from(VALID_PROPOSALS, (id) => [id, 0]),
);

function corsHeaders(extra = {}) {
  return {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Cache-Control': 'no-store',
    ...extra,
  };
}

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: corsHeaders(),
  });
}

function checkBurstLimit() {
  const now = Date.now();
  if (now - burstWindowStart >= BURST_WINDOW_MS) {
    burstWindowStart = now;
    burstWriteCount = 0;
  }
  if (burstWriteCount >= BURST_MAX_WRITES) {
    return false;
  }
  burstWriteCount += 1;
  return true;
}

function normalizeTags(rawTags) {
  if (rawTags === undefined || rawTags === null) return [];
  if (!Array.isArray(rawTags)) return null;
  const deduped = [];
  for (const t of rawTags) {
    if (typeof t !== 'string' || !VALID_TAGS.has(t)) {
      return null;
    }
    if (!deduped.includes(t)) {
      deduped.push(t);
    }
    if (deduped.length >= 3) break;
  }
  return deduped;
}

async function readAggregateStats(db) {
  if (!db) {
    const byLab = {};
    for (const item of memoryFeedback) {
      byLab[item.labId] = (byLab[item.labId] || 0) + 1;
    }
    const votes = {};
    for (const [k, v] of memoryVotes.entries()) {
      votes[k] = v;
    }
    return {
      ok: true,
      totalSignals: memoryFeedback.length,
      byLab,
      votes,
    };
  }

  const [labRows, voteRows] = await Promise.all([
    db.prepare('SELECT lab_id, COUNT(*) AS cnt FROM lab_feedback_events GROUP BY lab_id').all(),
    db.prepare('SELECT proposal_id, votes FROM lab_experiment_votes').all(),
  ]);

  const byLab = {};
  let totalSignals = 0;
  for (const row of labRows?.results || []) {
    const cnt = Number(row.cnt || 0);
    byLab[String(row.lab_id)] = cnt;
    totalSignals += cnt;
  }

  const votes = {};
  for (const id of VALID_PROPOSALS) {
    votes[id] = 0;
  }
  for (const row of voteRows?.results || []) {
    const id = String(row.proposal_id || '');
    if (VALID_PROPOSALS.has(id)) {
      votes[id] = Number(row.votes || 0);
    }
  }

  return {
    ok: true,
    totalSignals,
    byLab,
    votes,
  };
}

async function handleGet(env) {
  try {
    const stats = await readAggregateStats(env?.LAB_FEEDBACK_DB);
    return jsonResponse(stats, 200);
  } catch (err) {
    console.error(JSON.stringify({ event: 'lab_feedback_get_error', message: err?.message || 'unknown' }));
    return jsonResponse({ ok: false, error: 'Failed to load Research Labs telemetry' }, 500);
  }
}

async function handlePost(request, env) {
  const contentLength = Number(request.headers.get('content-length') || 0);
  if (contentLength > MAX_BODY_BYTES) {
    return jsonResponse({ ok: false, error: 'Payload too large' }, 413);
  }

  let rawText = '';
  try {
    rawText = await request.text();
  } catch (_) {
    return jsonResponse({ ok: false, error: 'Invalid request body' }, 400);
  }

  if (new TextEncoder().encode(rawText).byteLength > MAX_BODY_BYTES) {
    return jsonResponse({ ok: false, error: 'Payload too large' }, 413);
  }

  let body;
  try {
    body = JSON.parse(rawText);
  } catch (_) {
    return jsonResponse({ ok: false, error: 'Malformed JSON' }, 400);
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return jsonResponse({ ok: false, error: 'Invalid JSON object' }, 400);
  }

  if (!checkBurstLimit()) {
    return jsonResponse({ ok: false, error: 'Rate limit exceeded, please try again shortly' }, 429);
  }

  const action = String(body.action || '');
  const db = env?.LAB_FEEDBACK_DB || null;

  if (action === 'feedback') {
    const labId = typeof body.labId === 'string' ? body.labId : '';
    const verdict = typeof body.verdict === 'string' ? body.verdict : '';
    const caseId = body.caseId === undefined || body.caseId === null ? '' : body.caseId;
    const role = body.role === undefined || body.role === null || body.role === '' ? 'unspecified' : body.role;
    const viewportClass =
      body.viewportClass === undefined || body.viewportClass === null || body.viewportClass === ''
        ? 'desktop'
        : body.viewportClass;
    const tags = normalizeTags(body.tags);

    if (!VALID_LABS.has(labId)) {
      return jsonResponse({ ok: false, error: 'Invalid labId' }, 400);
    }
    if (!VALID_VERDICTS.has(verdict)) {
      return jsonResponse({ ok: false, error: 'Invalid verdict' }, 400);
    }
    if (typeof caseId !== 'string' || !CASE_ID_REGEX.test(caseId)) {
      return jsonResponse({ ok: false, error: 'Invalid caseId' }, 400);
    }
    if (typeof role !== 'string' || !VALID_ROLES.has(role)) {
      return jsonResponse({ ok: false, error: 'Invalid role' }, 400);
    }
    if (typeof viewportClass !== 'string' || !VALID_VIEWPORTS.has(viewportClass)) {
      return jsonResponse({ ok: false, error: 'Invalid viewportClass' }, 400);
    }
    if (tags === null) {
      return jsonResponse({ ok: false, error: 'Invalid tags' }, 400);
    }

    const tagsJson = JSON.stringify(tags);

    try {
      if (!db) {
        memoryFeedback.push({ labId, caseId, verdict, tags, role, viewportClass });
      } else {
        await db
          .prepare(
            'INSERT INTO lab_feedback_events (lab_id, case_id, verdict, tags, role, viewport_class) VALUES (?, ?, ?, ?, ?, ?)',
          )
          .bind(labId, caseId, verdict, tagsJson, role, viewportClass)
          .run();
      }
      console.log(JSON.stringify({ event: 'lab_feedback_recorded', labId, verdict, role, viewportClass }));
      return jsonResponse({ ok: true }, 200);
    } catch (err) {
      console.error(JSON.stringify({ event: 'lab_feedback_insert_error', message: err?.message || 'unknown' }));
      return jsonResponse({ ok: false, error: 'Failed to store feedback' }, 500);
    }
  }

  if (action === 'vote') {
    const proposalId = typeof body.proposalId === 'string' ? body.proposalId : '';
    if (!VALID_PROPOSALS.has(proposalId)) {
      return jsonResponse({ ok: false, error: 'Invalid proposalId' }, 400);
    }

    try {
      if (!db) {
        memoryVotes.set(proposalId, (memoryVotes.get(proposalId) || 0) + 1);
      } else {
        await db
          .prepare(
            "INSERT INTO lab_experiment_votes (proposal_id, votes, updated_at) VALUES (?, 1, strftime('%Y-%m-%dT%H:%M:%SZ', 'now')) ON CONFLICT(proposal_id) DO UPDATE SET votes = votes + 1, updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now')",
          )
          .bind(proposalId)
          .run();
      }

      const stats = await readAggregateStats(db);
      console.log(JSON.stringify({ event: 'lab_experiment_vote_recorded', proposalId }));
      return jsonResponse({ ok: true, proposalId, votes: stats.votes }, 200);
    } catch (err) {
      console.error(JSON.stringify({ event: 'lab_vote_error', message: err?.message || 'unknown' }));
      return jsonResponse({ ok: false, error: 'Failed to record vote' }, 500);
    }
  }

  return jsonResponse({ ok: false, error: 'Unsupported action' }, 400);
}

export async function onRequest(context) {
  const { request, env } = context;
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders() });
  }
  if (request.method === 'GET') {
    return handleGet(env);
  }
  if (request.method === 'POST') {
    return handlePost(request, env);
  }
  return jsonResponse({ ok: false, error: 'Method not allowed' }, 405);
}

export default {
  async fetch(request, env) {
    return onRequest({ request, env });
  },
};
