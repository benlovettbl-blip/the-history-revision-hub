/**
 * The History Revision Hub — Multi-School Tenant Configuration & Controls API
 * Compatible with Cloudflare Pages Functions and Cloudflare Workers (KV + Memory fallback).
 *
 * KV Keys:
 * - `school_cfg:v1:<slug>`           -> School configuration JSON (never leaked with digests on GET)
 * - `school_cfg:v1:__index__`        -> JSON string[] of registered school slugs
 * - `school_code_map:v1:<codeDigest>`-> School slug for cross-domain Pupil School Code resolution
 */

const memoryStore = new Map();

const STAFF_SALT_PREFIX = 'hrh_staff_v1:';
const SCHOOL_CODE_SALT_PREFIX = 'hrh_school_code_v1:';

// Zero hardcoded fallback passkey hashes — staff auth requires Cloudflare encrypted secret (STAFF_PASSKEY).
const DEFAULT_MASTER_ADMIN_DIGESTS = [];

const RESERVED_HOST_PREFIXES = new Set([
  'www',
  'historyrevisionhub',
  'pages',
  'api',
  'media',
  'cdn',
  'localhost',
]);

const VALID_ARCADE_GAME_IDS = new Set([
  'siege',
  'timeline',
  'connections',
  'sprint',
  'detective',
  'red_pen',
  'domino_chain',
]);

const RECORD_KEY_PREFIX = 'school_cfg:v1:';
const INDEX_KEY = 'school_cfg:v1:__index__';
const CODE_MAP_PREFIX = 'school_code_map:v1:';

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
      if (raw !== null && raw !== undefined) {
        return JSON.parse(raw);
      }
    } catch (_) {}
    return fallback;
  }
  if (memoryStore.has(key)) {
    try {
      return JSON.parse(memoryStore.get(key));
    } catch (_) {
      return fallback;
    }
  }
  return fallback;
}

async function kvGetString(kv, key) {
  if (kv) {
    try {
      return await kv.get(key);
    } catch (_) {
      return null;
    }
  }
  return memoryStore.has(key) ? String(memoryStore.get(key)) : null;
}

async function kvPutJson(kv, key, value) {
  const serialized = JSON.stringify(value);
  if (kv) {
    await kv.put(key, serialized);
  } else {
    memoryStore.set(key, serialized);
  }
}

async function kvPutString(kv, key, value) {
  const str = String(value ?? '');
  if (kv) {
    await kv.put(key, str);
  } else {
    memoryStore.set(key, str);
  }
}

async function kvDelete(kv, key) {
  if (!key) return;
  if (kv) {
    try {
      await kv.delete(key);
    } catch (_) {}
  } else {
    memoryStore.delete(key);
  }
}

export function normalizeSlug(raw) {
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

export function resolveSlugFromRequest(request, url) {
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
  if (hostRaw.endsWith('.historyrevisionhub.co.uk')) {
    const sub = hostRaw.slice(0, -'.historyrevisionhub.co.uk'.length);
    const leftmost = sub.split('.')[0];
    const normSub = normalizeSlug(leftmost);
    if (normSub) return normSub;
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

async function computeAccessCodeDigest(rawCode) {
  const norm = String(rawCode || '').trim().toUpperCase();
  if (!norm) return '';
  return sha256Hex(SCHOOL_CODE_SALT_PREFIX + norm);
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

const DEFAULT_CALLSIGN_GCSE_UNITS = [
  'edexcel_medicine',
  'cme_new',
  'eee',
  'weimar_nazi_germany',
];

function buildDefaultConfig(slug) {
  if (slug === 'demo') {
    return {
      slug: 'demo',
      schoolName: 'The History Revision Hub — Full Catalogue Demo',
      enabledUnits: null,
      gamesHubEnabled: true,
      allowedGames: null,
      escapeRoomsEnabled: true,
      chessClubEnabled: true,
      rankingsBannerEnabled: false,
      courseMatchedCallsigns: true,
      callsignGcseUnits: null,
      vivaEnabled: true,
      requireAccessCode: false,
      accessCodeDigest: '',
      staffKeyDigests: [],
      updatedAt: 0,
    };
  }
  const cleanSlug = slug || 'default';
  return {
    slug: cleanSlug,
    schoolName: 'The History Department',
    enabledUnits: null,
    gamesHubEnabled: true,
    allowedGames: null,
    escapeRoomsEnabled: true,
    chessClubEnabled: true,
    rankingsBannerEnabled: false,
    courseMatchedCallsigns: true,
    callsignGcseUnits: cleanSlug === 'default' ? [...DEFAULT_CALLSIGN_GCSE_UNITS] : null,
    vivaEnabled: true,
    requireAccessCode: false,
    accessCodeDigest: '',
    staffKeyDigests: [],
    updatedAt: 0,
  };
}

function normalizeRecord(raw, slug) {
  const base = buildDefaultConfig(slug);
  if (!raw || typeof raw !== 'object') return base;
  return {
    slug: normalizeSlug(raw.slug) || slug,
    schoolName: sanitizeSchoolName(raw.schoolName) || base.schoolName,
    enabledUnits: Array.isArray(raw.enabledUnits)
      ? raw.enabledUnits.filter((id) => typeof id === 'string' && /^[a-z0-9_]+$/.test(id))
      : null,
    gamesHubEnabled: raw.gamesHubEnabled !== false,
    allowedGames: Array.isArray(raw.allowedGames)
      ? raw.allowedGames.filter((id) => VALID_ARCADE_GAME_IDS.has(id))
      : null,
    escapeRoomsEnabled: raw.escapeRoomsEnabled !== false,
    chessClubEnabled: raw.chessClubEnabled !== false,
    rankingsBannerEnabled:
      typeof raw.rankingsBannerEnabled === 'boolean'
        ? raw.rankingsBannerEnabled
        : base.rankingsBannerEnabled,
    courseMatchedCallsigns:
      typeof raw.courseMatchedCallsigns === 'boolean'
        ? raw.courseMatchedCallsigns
        : base.courseMatchedCallsigns,
    callsignGcseUnits:
      raw.callsignGcseUnits === null
        ? null
        : Array.isArray(raw.callsignGcseUnits)
          ? raw.callsignGcseUnits.filter((id) => typeof id === 'string' && /^[a-z0-9_]+$/.test(id))
          : base.callsignGcseUnits,
    vivaEnabled: raw.vivaEnabled !== false,
    requireAccessCode: Boolean(raw.requireAccessCode && raw.accessCodeDigest),
    accessCodeDigest: typeof raw.accessCodeDigest === 'string' ? raw.accessCodeDigest : '',
    staffKeyDigests: Array.isArray(raw.staffKeyDigests)
      ? raw.staffKeyDigests.filter((d) => typeof d === 'string' && /^[a-f0-9]{64}$/.test(d))
      : [],
    updatedAt: typeof raw.updatedAt === 'number' ? raw.updatedAt : 0,
  };
}

export function toPublicConfig(record) {
  return {
    slug: record.slug,
    schoolName: record.schoolName,
    enabledUnits: Array.isArray(record.enabledUnits) ? [...record.enabledUnits] : null,
    gamesHubEnabled: record.gamesHubEnabled !== false,
    allowedGames: Array.isArray(record.allowedGames) ? [...record.allowedGames] : null,
    escapeRoomsEnabled: record.escapeRoomsEnabled !== false,
    chessClubEnabled: record.chessClubEnabled !== false,
    rankingsBannerEnabled: record.rankingsBannerEnabled === true,
    courseMatchedCallsigns: record.courseMatchedCallsigns !== false,
    callsignGcseUnits: Array.isArray(record.callsignGcseUnits) ? [...record.callsignGcseUnits] : null,
    vivaEnabled: record.vivaEnabled !== false,
    requireAccessCode: Boolean(record.requireAccessCode && record.accessCodeDigest),
    hasCustomStaffKey: Array.isArray(record.staffKeyDigests) && record.staffKeyDigests.length > 0,
    hasAccessCode: Boolean(record.accessCodeDigest),
    updatedAt: record.updatedAt || 0,
  };
}

function sanitizeSchoolName(raw) {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[\u0000-\u001F\u007F<>]/g, '')
    .trim()
    .slice(0, 80);
}

async function resolveAuth(request, body, schoolRecord, env) {
  let digest = '';
  const authHeader = (request.headers.get('X-Staff-Auth') || '').trim();
  // Security: NEVER accept pre-computed `digest:` tokens directly because hashes can be
  // inspected in public client bundles. Always hash the secret passkey server-side.
  if (authHeader && !authHeader.toLowerCase().startsWith('digest:')) {
    digest = await computeStaffDigest(authHeader);
  }
  if (!digest && body && typeof body.staffKey === 'string' && body.staffKey.trim()) {
    digest = await computeStaffDigest(body.staffKey);
  }
  if (!digest) return { role: null, digest: '' };

  const masterSet = await getMasterAdminDigests(env);
  if (masterSet.has(digest)) {
    return { role: 'super_admin', digest };
  }
  if (
    schoolRecord &&
    Array.isArray(schoolRecord.staffKeyDigests) &&
    schoolRecord.staffKeyDigests.includes(digest)
  ) {
    return { role: 'school_staff', digest };
  }
  return { role: null, digest };
}

async function loadSchoolRecord(kv, slug) {
  const raw = await kvGetJson(kv, `${RECORD_KEY_PREFIX}${slug}`, null);
  if (raw) {
    return { record: normalizeRecord(raw, slug), fromKv: true };
  }
  return { record: buildDefaultConfig(slug), fromKv: false };
}

async function ensureSlugInIndex(kv, slug) {
  const existing = await kvGetJson(kv, INDEX_KEY, []);
  const set = new Set(Array.isArray(existing) ? existing : []);
  set.add('default');
  if (slug) set.add(slug);
  await kvPutJson(kv, INDEX_KEY, Array.from(set));
}

async function removeSlugFromIndex(kv, slug) {
  const existing = await kvGetJson(kv, INDEX_KEY, []);
  const list = (Array.isArray(existing) ? existing : []).filter((s) => s !== slug);
  if (!list.includes('default')) list.unshift('default');
  await kvPutJson(kv, INDEX_KEY, list);
}

async function applyConfigPatch(kv, currentRecord, patch, role) {
  const next = { ...currentRecord };
  if (!patch || typeof patch !== 'object') return next;

  if (typeof patch.schoolName === 'string') {
    const cleanName = sanitizeSchoolName(patch.schoolName);
    if (cleanName) next.schoolName = cleanName;
  }

  if (patch.enabledUnits === null) {
    next.enabledUnits = null;
  } else if (Array.isArray(patch.enabledUnits)) {
    const deduped = [];
    const seen = new Set();
    for (const u of patch.enabledUnits) {
      if (typeof u === 'string' && /^[a-z0-9_]+$/.test(u) && !seen.has(u)) {
        seen.add(u);
        deduped.push(u);
      }
    }
    next.enabledUnits = deduped;
  }

  if (typeof patch.gamesHubEnabled === 'boolean') {
    next.gamesHubEnabled = patch.gamesHubEnabled;
  }

  if (patch.allowedGames === null) {
    next.allowedGames = null;
  } else if (Array.isArray(patch.allowedGames)) {
    const deduped = [];
    const seen = new Set();
    for (const g of patch.allowedGames) {
      if (typeof g === 'string' && VALID_ARCADE_GAME_IDS.has(g) && !seen.has(g)) {
        seen.add(g);
        deduped.push(g);
      }
    }
    next.allowedGames = deduped;
  }

  if (typeof patch.escapeRoomsEnabled === 'boolean') {
    next.escapeRoomsEnabled = patch.escapeRoomsEnabled;
  }
  if (typeof patch.chessClubEnabled === 'boolean') {
    next.chessClubEnabled = patch.chessClubEnabled;
  }
  if (typeof patch.rankingsBannerEnabled === 'boolean') {
    next.rankingsBannerEnabled = patch.rankingsBannerEnabled;
  }
  if (typeof patch.courseMatchedCallsigns === 'boolean') {
    next.courseMatchedCallsigns = patch.courseMatchedCallsigns;
  }
  if (patch.callsignGcseUnits === null) {
    next.callsignGcseUnits = null;
  } else if (Array.isArray(patch.callsignGcseUnits)) {
    const deduped = [];
    const seen = new Set();
    for (const u of patch.callsignGcseUnits) {
      if (typeof u === 'string' && /^[a-z0-9_]+$/.test(u) && !seen.has(u)) {
        seen.add(u);
        deduped.push(u);
      }
    }
    next.callsignGcseUnits = deduped;
  }
  if (typeof patch.vivaEnabled === 'boolean') {
    next.vivaEnabled = patch.vivaEnabled;
  }

  if (typeof patch.newStaffKey === 'string' && patch.newStaffKey.trim()) {
    const rawKey = patch.newStaffKey.trim();
    if (rawKey.length < 4) {
      throw new Error('Staff key must be at least 4 characters.');
    }
    const newDigest = await computeStaffDigest(rawKey);
    if (patch.keepExistingStaffKeys && Array.isArray(next.staffKeyDigests)) {
      if (!next.staffKeyDigests.includes(newDigest)) {
        next.staffKeyDigests = [...next.staffKeyDigests, newDigest];
      }
    } else {
      next.staffKeyDigests = [newDigest];
    }
  } else if (patch.clearCustomStaffKey === true && role === 'super_admin') {
    next.staffKeyDigests = [];
  }

  if (patch.clearAccessCode === true) {
    if (next.accessCodeDigest) {
      await kvDelete(kv, `${CODE_MAP_PREFIX}${next.accessCodeDigest}`);
    }
    next.accessCodeDigest = '';
    next.requireAccessCode = false;
  } else if (typeof patch.newAccessCode === 'string' && patch.newAccessCode.trim()) {
    const rawCode = patch.newAccessCode.trim();
    if (rawCode.length < 3) {
      throw new Error('School access code must be at least 3 characters.');
    }
    const newCodeDigest = await computeAccessCodeDigest(rawCode);
    const existingOwner = await kvGetString(kv, `${CODE_MAP_PREFIX}${newCodeDigest}`);
    if (existingOwner && existingOwner !== next.slug) {
      throw new Error('That school access code is already used by another school.');
    }
    if (next.accessCodeDigest && next.accessCodeDigest !== newCodeDigest) {
      await kvDelete(kv, `${CODE_MAP_PREFIX}${next.accessCodeDigest}`);
    }
    next.accessCodeDigest = newCodeDigest;
    await kvPutString(kv, `${CODE_MAP_PREFIX}${newCodeDigest}`, next.slug);
  }

  if (typeof patch.requireAccessCode === 'boolean') {
    if (patch.requireAccessCode && !next.accessCodeDigest) {
      throw new Error('Set a Pupil School Access Code before requiring it.');
    }
    next.requireAccessCode = patch.requireAccessCode;
  }

  next.updatedAt = Date.now();
  return next;
}

export async function handleSchoolConfigRequest(request, env) {
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders() });
  }

  const url = new URL(request.url);
  const kv = getKv(env);

  if (request.method === 'GET') {
    const slug = resolveSlugFromRequest(request, url);
    const { record, fromKv } = await loadSchoolRecord(kv, slug);
    return jsonResponse({
      ok: true,
      slug,
      config: toPublicConfig(record),
      source: fromKv ? 'kv' : 'default',
    });
  }

  if (request.method !== 'POST') {
    return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
  }

  let body;
  try {
    body = await request.json();
  } catch (_) {
    return jsonResponse({ ok: false, error: 'Invalid JSON body.' }, 400);
  }

  const action = String(body?.action || '').trim();
  const targetSlug = normalizeSlug(body?.slug) || resolveSlugFromRequest(request, url);

  if (action === 'verify_access_code') {
    const rawCode = String(body?.code || '').trim();
    if (!rawCode) {
      return jsonResponse({ ok: false, error: 'Please enter a school access code.' }, 400);
    }
    const codeDigest = await computeAccessCodeDigest(rawCode);

    // 1. Check requested non-default school first
    if (targetSlug && targetSlug !== 'default') {
      const { record } = await loadSchoolRecord(kv, targetSlug);
      if (record.accessCodeDigest && record.accessCodeDigest === codeDigest) {
        return jsonResponse({
          ok: true,
          slug: targetSlug,
          config: toPublicConfig(record),
        });
      }
    }

    // 2. Reverse-lookup in global code map (allows pupils on main domain to switch into their school)
    const mappedSlug = await kvGetString(kv, `${CODE_MAP_PREFIX}${codeDigest}`);
    if (mappedSlug) {
      const cleanMapped = normalizeSlug(mappedSlug);
      if (cleanMapped) {
        const { record } = await loadSchoolRecord(kv, cleanMapped);
        if (record.accessCodeDigest === codeDigest) {
          return jsonResponse({
            ok: true,
            slug: cleanMapped,
            config: toPublicConfig(record),
          });
        }
      }
    }

    // 3. Also check default school directly if its code wasn't in reverse map
    const { record: defaultRec } = await loadSchoolRecord(kv, 'default');
    if (defaultRec.accessCodeDigest && defaultRec.accessCodeDigest === codeDigest) {
      return jsonResponse({
        ok: true,
        slug: 'default',
        config: toPublicConfig(defaultRec),
      });
    }

    return jsonResponse({ ok: false, error: 'School access code not recognised.' }, 401);
  }

  const { record: targetRecord } = await loadSchoolRecord(kv, targetSlug);
  const auth = await resolveAuth(request, body, targetRecord, env);

  if (action === 'verify_staff') {
    if (!auth.role) {
      return jsonResponse({ ok: false, error: 'Staff key not recognised.' }, 401);
    }
    return jsonResponse({
      ok: true,
      role: auth.role,
      slug: targetSlug,
    });
  }

  if (action === 'save_config') {
    if (!auth.role) {
      return jsonResponse({ ok: false, error: 'Unauthorised: valid Staff Key required.' }, 403);
    }
    try {
      const updated = await applyConfigPatch(kv, targetRecord, body?.patch, auth.role);
      await kvPutJson(kv, `${RECORD_KEY_PREFIX}${targetSlug}`, updated);
      await ensureSlugInIndex(kv, targetSlug);
      return jsonResponse({
        ok: true,
        slug: targetSlug,
        config: toPublicConfig(updated),
      });
    } catch (err) {
      return jsonResponse({ ok: false, error: err?.message || 'Could not save config.' }, 400);
    }
  }

  if (action === 'list_schools') {
    if (auth.role !== 'super_admin') {
      return jsonResponse({ ok: false, error: 'Platform Owner key required.' }, 403);
    }
    const rawIdx = await kvGetJson(kv, INDEX_KEY, ['default']);
    const slugSet = new Set(['default', ...(Array.isArray(rawIdx) ? rawIdx : [])]);
    const schools = [];
    for (const s of slugSet) {
      const clean = normalizeSlug(s);
      if (!clean) continue;
      const { record, fromKv } = await loadSchoolRecord(kv, clean);
      const pub = toPublicConfig(record);
      schools.push({
        ...pub,
        fromKv,
        enabledUnitsCount: Array.isArray(pub.enabledUnits) ? pub.enabledUnits.length : null,
      });
    }
    return jsonResponse({ ok: true, schools });
  }

  if (action === 'create_school') {
    if (auth.role !== 'super_admin') {
      return jsonResponse({ ok: false, error: 'Platform Owner key required.' }, 403);
    }
    const newSlug = normalizeSlug(body?.slug);
    if (!newSlug || newSlug === 'default' || newSlug === 'demo') {
      return jsonResponse(
        { ok: false, error: 'Choose a valid school slug (letters, numbers, hyphens; not default/demo).' },
        400,
      );
    }
    const existing = await kvGetJson(kv, `${RECORD_KEY_PREFIX}${newSlug}`, null);
    if (existing) {
      return jsonResponse({ ok: false, error: `School "${newSlug}" already exists.` }, 409);
    }
    try {
      const base = buildDefaultConfig(newSlug);
      const initialPatch = {
        schoolName: body?.schoolName || newSlug,
        enabledUnits: body?.enabledUnits !== undefined ? body.enabledUnits : null,
        gamesHubEnabled: body?.gamesHubEnabled !== undefined ? Boolean(body.gamesHubEnabled) : true,
        allowedGames: body?.allowedGames !== undefined ? body.allowedGames : null,
        escapeRoomsEnabled:
          body?.escapeRoomsEnabled !== undefined ? Boolean(body.escapeRoomsEnabled) : true,
        chessClubEnabled:
          body?.chessClubEnabled !== undefined ? Boolean(body.chessClubEnabled) : true,
        rankingsBannerEnabled:
          body?.rankingsBannerEnabled !== undefined ? Boolean(body.rankingsBannerEnabled) : true,
        courseMatchedCallsigns:
          body?.courseMatchedCallsigns !== undefined ? Boolean(body.courseMatchedCallsigns) : true,
        callsignGcseUnits: body?.callsignGcseUnits !== undefined ? body.callsignGcseUnits : null,
        ...(body?.staffKey ? { newStaffKey: body.staffKey } : {}),
        ...(body?.accessCode ? { newAccessCode: body.accessCode } : {}),
        requireAccessCode: Boolean(body?.requireAccessCode && body?.accessCode),
      };
      const created = await applyConfigPatch(kv, base, initialPatch, 'super_admin');
      await kvPutJson(kv, `${RECORD_KEY_PREFIX}${newSlug}`, created);
      await ensureSlugInIndex(kv, newSlug);
      return jsonResponse(
        {
          ok: true,
          slug: newSlug,
          config: toPublicConfig(created),
        },
        201,
      );
    } catch (err) {
      return jsonResponse({ ok: false, error: err?.message || 'Could not create school.' }, 400);
    }
  }

  if (action === 'delete_school') {
    if (auth.role !== 'super_admin') {
      return jsonResponse({ ok: false, error: 'Platform Owner key required.' }, 403);
    }
    const delSlug = normalizeSlug(body?.slug);
    if (!delSlug || delSlug === 'default' || delSlug === 'demo') {
      return jsonResponse({ ok: false, error: 'Cannot delete default or demo portals.' }, 400);
    }
    const { record: existing } = await loadSchoolRecord(kv, delSlug);
    if (existing?.accessCodeDigest) {
      await kvDelete(kv, `${CODE_MAP_PREFIX}${existing.accessCodeDigest}`);
    }
    await kvDelete(kv, `${RECORD_KEY_PREFIX}${delSlug}`);
    await removeSlugFromIndex(kv, delSlug);
    return jsonResponse({ ok: true, deleted: delSlug });
  }

  return jsonResponse({ ok: false, error: `Unknown action: ${action}` }, 400);
}

// Cloudflare Pages Functions exports
export async function onRequestOptions(context) {
  return handleSchoolConfigRequest(context.request, context.env);
}

export async function onRequestGet(context) {
  return handleSchoolConfigRequest(context.request, context.env);
}

export async function onRequestPost(context) {
  return handleSchoolConfigRequest(context.request, context.env);
}

// Cloudflare Workers default export
export default {
  async fetch(request, env) {
    return handleSchoolConfigRequest(request, env);
  },
};
