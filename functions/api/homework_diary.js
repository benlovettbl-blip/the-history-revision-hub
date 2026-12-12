/**
 * The History Revision Hub — Private Teacher Homework Diary & Class Tracker Sync API
 * Compatible with Cloudflare Pages Functions (KV + Memory fallback).
 *
 * Security & Privacy:
 * - BOTH GET and POST strictly require a valid server-hashed `X-Staff-Auth` passkey
 *   (NEVER accepts pre-computed `digest:` tokens).
 * - Isolated per tenant slug + staff passkey digest prefix (`hw_diary:v1:<slug>:<digest16>`).
 * - Stores ONLY class labels, unit/lesson metadata, and dates (zero pupil names or PII).
 */

const memoryStore = new Map();

const STAFF_SALT_PREFIX = 'hrh_staff_v1:';
const SCHOOL_CFG_PREFIX = 'school_cfg:v1:';
const DIARY_KEY_PREFIX = 'hw_diary:v1:';

// Zero hardcoded fallback passkey hashes — staff auth requires Cloudflare encrypted secret (STAFF_PASSKEY).
const DEFAULT_MASTER_ADMIN_DIGESTS = [];

const RESERVED_HOST_PREFIXES = new Set([
  'www',
  'historystep',
  'historyrevisionhub',
  'pages',
  'api',
  'media',
  'cdn',
  'localhost',
]);

function corsHeaders(extra = {}) {
  return {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-Staff-Auth, X-School-Slug',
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

function getKv(env) {
  if (!env) return null;
  if (env.SCHOOL_CONFIG_KV && typeof env.SCHOOL_CONFIG_KV.get === 'function') {
    return env.SCHOOL_CONFIG_KV;
  }
  if (env.CHESS_SYNC_KV && typeof env.CHESS_SYNC_KV.get === 'function') {
    return env.CHESS_SYNC_KV;
  }
  if (env.CHESS_KV && typeof env.CHESS_KV.get === 'function') {
    return env.CHESS_KV;
  }
  return null;
}

async function kvGetJson(kv, key, fallback = null) {
  if (kv) {
    try {
      const raw = await kv.get(key);
      if (raw !== null && raw !== undefined) return JSON.parse(raw);
    } catch (_) {}
    return fallback;
  }
  if (memoryStore.has(key)) {
    try {
      return JSON.parse(memoryStore.get(key));
    } catch (_) {}
  }
  return fallback;
}

async function kvPutJson(kv, key, value) {
  const serialized = JSON.stringify(value);
  if (kv) {
    await kv.put(key, serialized);
  } else {
    memoryStore.set(key, serialized);
  }
}

function normalizeSlug(raw) {
  const cleaned = String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
  if (!cleaned || RESERVED_HOST_PREFIXES.has(cleaned)) return '';
  return cleaned;
}

function resolveSlug(request, url) {
  const qSchool = url.searchParams.get('school');
  if (qSchool && qSchool !== 'reset') {
    const normQ = normalizeSlug(qSchool);
    if (normQ) return normQ;
  }
  const hdrSlug = request.headers.get('X-School-Slug');
  if (hdrSlug) {
    const normHdr = normalizeSlug(hdrSlug);
    if (normHdr) return normHdr;
  }
  const hostRaw = (request.headers.get('Host') || url.hostname || '').split(':')[0].toLowerCase();
  for (const suffix of ['.historystep.co.uk', '.historyrevisionhub.co.uk']) {
    if (hostRaw.endsWith(suffix)) {
      const leftmost = hostRaw.slice(0, -suffix.length).split('.')[0];
      const normSub = normalizeSlug(leftmost);
      if (normSub) return normSub;
    }
  }
  return 'default';
}

async function sha256Hex(text) {
  const bytes = new TextEncoder().encode(String(text || ''));
  const digestBuf = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digestBuf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function computeStaffDigest(rawKey) {
  const norm = String(rawKey || '').trim().toLowerCase();
  if (!norm) return '';
  return sha256Hex(STAFF_SALT_PREFIX + norm);
}

async function getMasterAdminDigests(env) {
  const set = new Set(DEFAULT_MASTER_ADMIN_DIGESTS);
  const envStrings = [
    env?.STAFF_PASSKEY,
    env?.CHESS_TEACHER_PASSKEY,
    env?.MASTER_ADMIN_DIGESTS,
    env?.STAFF_PASSKEY_HASHES,
  ];
  for (const raw of envStrings) {
    if (raw && String(raw).trim()) {
      for (const item of String(raw).split(',')) {
        const clean = item.trim();
        if (!clean) continue;
        if (/^[a-f0-9]{64}$/i.test(clean)) {
          set.add(clean.toLowerCase());
        } else {
          const hashed = await computeStaffDigest(clean);
          if (hashed) set.add(hashed);
        }
      }
    }
  }
  return set;
}

async function verifyStaffRequest(request, kv, slug, env) {
  const authHeader = (request.headers.get('X-Staff-Auth') || '').trim();
  if (!authHeader || authHeader.toLowerCase().startsWith('digest:')) {
    return { ok: false, digest: '' };
  }
  const digest = await computeStaffDigest(authHeader);
  if (!digest) return { ok: false, digest: '' };

  if ((await getMasterAdminDigests(env)).has(digest)) {
    return { ok: true, role: 'super_admin', digest };
  }

  const schoolRecord = await kvGetJson(kv, `${SCHOOL_CFG_PREFIX}${slug}`, null);
  if (
    schoolRecord &&
    Array.isArray(schoolRecord.staffKeyDigests) &&
    schoolRecord.staffKeyDigests.includes(digest)
  ) {
    return { ok: true, role: 'school_staff', digest };
  }

  return { ok: false, digest: '' };
}

function sanitizeClassList(raw) {
  if (!Array.isArray(raw)) return [];
  const seen = new Set();
  const out = [];
  for (const item of raw) {
    const name =
      typeof item === 'string'
        ? item.trim().slice(0, 24)
        : String(item?.name || '').trim().slice(0, 24);
    if (!name) continue;
    const key = name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    const unitId =
      typeof item === 'object' && item && typeof item.unitId === 'string'
        ? item.unitId.replace(/[^a-z0-9_]/gi, '').slice(0, 48)
        : '';
    const revisionPool =
      typeof item === 'object' && item && Array.isArray(item.revisionPool)
        ? Array.from(
            new Set(
              item.revisionPool
                .map((u) => String(u || '').replace(/[^a-z0-9_]/gi, '').slice(0, 48))
                .filter(Boolean),
            ),
          ).slice(0, 8)
        : [];
    out.push({ name, unitId, revisionPool });
    if (out.length >= 24) break;
  }
  return out;
}

function sanitizeEntries(raw) {
  if (!Array.isArray(raw)) return [];
  const out = [];
  for (const e of raw) {
    if (!e || typeof e !== 'object') continue;
    const id = String(e.id || '').trim().slice(0, 48);
    if (!id) continue;
    out.push({
      id,
      createdAt: String(e.createdAt || new Date().toISOString()).slice(0, 40),
      dueDate: String(e.dueDate || '').trim().slice(0, 24),
      className: String(e.className || 'Unassigned').trim().slice(0, 64),
      classes: Array.isArray(e.classes)
        ? e.classes.map((c) => String(c || '').trim().slice(0, 24)).filter(Boolean).slice(0, 12)
        : [],
      unitId: String(e.unitId || '').replace(/[^a-z0-9_]/gi, '').slice(0, 48),
      lessonIndex: typeof e.lessonIndex === 'number' ? e.lessonIndex : -1,
      mode: e.mode === 'revision' ? 'revision' : e.mode === 'backfill' ? 'backfill' : 'lesson',
      title: String(e.title || '').trim().slice(0, 180),
      summary: String(e.summary || '').trim().slice(0, 160),
      plainText: String(e.plainText || '').slice(0, 4000),
      htmlText: String(e.htmlText || '').slice(0, 6000),
      missionUrl: String(e.missionUrl || '').slice(0, 1800),
      vleMode: e.vleMode === 'plain' ? 'plain' : 'rich',
      rotationBursts: Array.isArray(e.rotationBursts)
        ? e.rotationBursts
            .filter((b) => b && typeof b === 'object' && b.unitId)
            .slice(0, 6)
            .map((b) => ({
              unitId: String(b.unitId || '').replace(/[^a-z0-9_]/gi, '').slice(0, 48),
              lessonIndex: typeof b.lessonIndex === 'number' && b.lessonIndex >= 0 ? Math.floor(b.lessonIndex) : 0,
              title: String(b.title || '').trim().slice(0, 140),
              story: b.story !== false,
              quiz: b.quiz !== false,
              cloze: Boolean(b.cloze),
            }))
        : [],
    });
    if (out.length >= 150) break;
  }
  return out;
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: corsHeaders() });
}

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const kv = getKv(env);
  const slug = resolveSlug(request, url);
  const auth = await verifyStaffRequest(request, kv, slug, env);
  if (!auth.ok) {
    return jsonResponse({ ok: false, error: 'Staff passkey required.' }, 401);
  }

  const key = `${DIARY_KEY_PREFIX}${slug}:${auth.digest.slice(0, 16)}`;
  const stored = await kvGetJson(kv, key, null);
  return jsonResponse({
    ok: true,
    synced: Boolean(kv),
    classes: stored?.classes || [],
    entries: stored?.entries || [],
    updatedAt: stored?.updatedAt || 0,
  });
}

export async function onRequestPost({ request, env }) {
  const url = new URL(request.url);
  const kv = getKv(env);
  const slug = resolveSlug(request, url);
  const auth = await verifyStaffRequest(request, kv, slug, env);
  if (!auth.ok) {
    return jsonResponse({ ok: false, error: 'Staff passkey required.' }, 401);
  }

  let body = null;
  try {
    body = await request.json();
  } catch (_) {
    return jsonResponse({ ok: false, error: 'Invalid JSON payload.' }, 400);
  }

  const classes = sanitizeClassList(body?.classes);
  const entries = sanitizeEntries(body?.entries);
  const updatedAt = Date.now();
  const key = `${DIARY_KEY_PREFIX}${slug}:${auth.digest.slice(0, 16)}`;

  await kvPutJson(kv, key, {
    classes,
    entries,
    updatedAt,
  });

  return jsonResponse({
    ok: true,
    synced: Boolean(kv),
    updatedAt,
    classCount: classes.length,
    entryCount: entries.length,
  });
}
