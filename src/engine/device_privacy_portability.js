/**
 * PECR 2026 Guest Mode, 1-Click Device Wipe & "Carry My Revision" Offline Portability
 * HistoryStep (historystep.co.uk)
 *
 * - Strictly allowlists anonymous curriculum study state (zero PII, zero free-text notes,
 *   zero staff/auth keys) for offline `#state=` Save-Code & local QR transfers.
 * - Zero network requests: fragments (`#state=...`) stay strictly client-side.
 * - Modern Web Guidance native `<dialog closedby="any">` + `command="--copy"` + live announcements.
 */

import { isKs2ActiveContext, isKs2UnitId } from '../utils/ks2_mode.js';
import { state } from '../state.js';

export const GUEST_MODE_SESSION_KEY = 'hh_guest_mode_session_v1';

export const PORTABLE_STORAGE_KEYS = Object.freeze([
  'hh_pinned_units',
  'history_mastery',
  'history_bookmarks',
  'history_weak_spots',
  'hh_gcse_spec_status_v1',
  'hh_calibration_traps_v1',
  'hh_calibration_enabled_v1',
  'hh_unit_museum_v1',
  'hh_gcse_revision_history_v1',
  'sen_mode',
  'history_theme',
  'reading_overlay',
]);

const CLEAR_EXCLUDED_SESSION_KEYS = new Set(['hh_staff_session_passkey', 'hh_preview_as_pupil']);
const MAX_PORTABLE_MASTERY = 120;
const MAX_PORTABLE_BOOKMARKS = 120;
const MAX_PORTABLE_TRAPS = 16;

function safeParseJson(raw, fallback) {
  if (!raw || typeof raw !== 'string') return fallback;
  try {
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function toBase64Url(bytes) {
  let binary = '';
  const len = bytes.length;
  for (let i = 0; i < len; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  const b64 =
    typeof btoa === 'function' ? btoa(binary) : Buffer.from(bytes).toString('base64');
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(str) {
  const padded = String(str || '')
    .replace(/-/g, '+')
    .replace(/_/g, '/')
    .padEnd(Math.ceil(String(str || '').length / 4) * 4, '=');
  if (typeof atob === 'function') {
    const bin = atob(padded);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) {
      out[i] = bin.charCodeAt(i);
    }
    return out;
  }
  return new Uint8Array(Buffer.from(padded, 'base64'));
}

async function compressDeflateRaw(bytes) {
  if (typeof CompressionStream === 'undefined') return null;
  try {
    const cs = new CompressionStream('deflate-raw');
    const writer = cs.writable.getWriter();
    writer.write(bytes);
    writer.close();
    const buf = await new Response(cs.readable).arrayBuffer();
    return new Uint8Array(buf);
  } catch {
    return null;
  }
}

async function decompressDeflateRaw(bytes) {
  if (typeof DecompressionStream === 'undefined') {
    throw new Error('Browser decompression unavailable for compressed Save Code.');
  }
  const ds = new DecompressionStream('deflate-raw');
  const writer = ds.writable.getWriter();
  writer.write(bytes);
  writer.close();
  const buf = await new Response(ds.readable).arrayBuffer();
  return new Uint8Array(buf);
}

/**
 * Collects a sanitized, strictly anonymous curriculum-only snapshot from storage.
 */
export function collectPortableSnapshot(storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  const snapshot = { v: 1 };
  if (!storage || typeof storage.getItem !== 'function') return snapshot;

  const pinnedRaw = safeParseJson(storage.getItem('hh_pinned_units'), []);
  if (Array.isArray(pinnedRaw) && pinnedRaw.length > 0) {
    const cleanPinned = Array.from(
      new Set(pinnedRaw.map((id) => String(id || '').trim()).filter((id) => /^[a-z0-9_]{2,64}$/i.test(id))),
    ).slice(0, 40);
    if (cleanPinned.length > 0) snapshot.p = cleanPinned;
  }

  const masteryRaw = safeParseJson(storage.getItem('history_mastery'), null);
  if (masteryRaw && typeof masteryRaw === 'object' && !Array.isArray(masteryRaw)) {
    const entries = Object.entries(masteryRaw)
      .filter(([, val]) => val && typeof val === 'object')
      .sort((a, b) => (Number(b[1].timestamp) || 0) - (Number(a[1].timestamp) || 0))
      .slice(0, MAX_PORTABLE_MASTERY);
    if (entries.length > 0) {
      const compactMastery = {};
      for (const [k, val] of entries) {
        const key = String(k).slice(0, 80);
        compactMastery[key] = [
          val.status === 'mastered' ? 2 : val.status === 'secured' ? 1 : 0,
          Math.max(1, Math.min(5, Number(val.leitnerBox) || 1)),
          Math.max(0, Math.round(Number(val.timestamp) || 0)),
          Math.max(0, Math.round(Number(val.nextReview) || 0)),
        ];
      }
      snapshot.m = compactMastery;
    }
  }

  const bookmarksRaw = safeParseJson(storage.getItem('history_bookmarks'), []);
  if (Array.isArray(bookmarksRaw) && bookmarksRaw.length > 0) {
    const cleanBookmarks = Array.from(
      new Set(bookmarksRaw.map((b) => String(b || '').trim().slice(0, 90)).filter(Boolean)),
    ).slice(0, MAX_PORTABLE_BOOKMARKS);
    if (cleanBookmarks.length > 0) snapshot.b = cleanBookmarks;
  }

  const weakRaw = safeParseJson(storage.getItem('history_weak_spots'), null);
  if (weakRaw && typeof weakRaw === 'object' && !Array.isArray(weakRaw)) {
    const cleanWeak = {};
    for (const [k, v] of Object.entries(weakRaw).slice(0, 80)) {
      if (Number(v) > 0) cleanWeak[String(k).slice(0, 80)] = Number(v);
    }
    if (Object.keys(cleanWeak).length > 0) snapshot.w = cleanWeak;
  }

  const specRaw = safeParseJson(storage.getItem('hh_gcse_spec_status_v1'), null);
  if (specRaw && typeof specRaw === 'object' && !Array.isArray(specRaw)) {
    const cleanSpec = {};
    for (const [k, v] of Object.entries(specRaw).slice(0, 240)) {
      if (v === 'red' || v === 'amber' || v === 'verified_green') {
        cleanSpec[String(k).slice(0, 100)] = v === 'verified_green' ? 'g' : v === 'amber' ? 'a' : 'r';
      }
    }
    if (Object.keys(cleanSpec).length > 0) snapshot.s = cleanSpec;
  }

  const trapsRaw = safeParseJson(storage.getItem('hh_calibration_traps_v1'), []);
  if (Array.isArray(trapsRaw) && trapsRaw.length > 0) {
    const cleanTraps = trapsRaw
      .filter((t) => t && typeof t === 'object' && t.id && t.q && t.a)
      .slice(0, MAX_PORTABLE_TRAPS)
      .map((t) => ({
        id: String(t.id).slice(0, 100),
        u: String(t.unitId || '').slice(0, 48),
        q: String(t.q).slice(0, 240),
        a: String(t.a).slice(0, 200),
        c: Math.max(0, Math.round(Number(t.caughtAt) || 0)),
        d: Math.max(0, Math.round(Number(t.dueAt) || 0)),
      }));
    if (cleanTraps.length > 0) snapshot.t = cleanTraps;
  }

  // Museum seals only (unlockedIds / cloudIds / inspectedIds — zero free-text notes/placards)
  const museumRaw = safeParseJson(storage.getItem('hh_unit_museum_v1'), null);
  if (museumRaw && typeof museumRaw === 'object') {
    const cleanMuseum = {};
    if (museumRaw.byUnit && typeof museumRaw.byUnit === 'object') {
      const byU = {};
      for (const [uId, entry] of Object.entries(museumRaw.byUnit)) {
        if (!entry || typeof entry !== 'object') continue;
        const unlocked = Array.isArray(entry.unlockedIds)
          ? Array.from(new Set(entry.unlockedIds.map((x) => String(x || '').trim()).filter(Boolean))).slice(0, 12)
          : [];
        if (unlocked.length > 0 || Number(entry.runs) > 0) {
          byU[String(uId).slice(0, 48)] = {
            r: Math.max(0, Number(entry.runs) || 0),
            u: unlocked,
          };
        }
      }
      if (Object.keys(byU).length > 0) cleanMuseum.bu = byU;
    }
    if (Array.isArray(museumRaw.inspectedIds) && museumRaw.inspectedIds.length > 0) {
      cleanMuseum.in = Array.from(
        new Set(museumRaw.inspectedIds.map((x) => String(x || '').slice(0, 64)).filter(Boolean)),
      ).slice(0, 60);
    }
    if (Array.isArray(museumRaw.cloudIds) && museumRaw.cloudIds.length > 0) {
      cleanMuseum.cl = Array.from(
        new Set(museumRaw.cloudIds.map((x) => String(x || '').slice(0, 64)).filter(Boolean)),
      ).slice(0, 60);
    }
    if (Array.isArray(museumRaw.galleryStamps) && museumRaw.galleryStamps.length > 0) {
      cleanMuseum.gs = Array.from(
        new Set(
          museumRaw.galleryStamps
            .map((x) => String(x || '').trim())
            .filter((x) => /^[a-z0-9_]{3,56}$/.test(x)),
        ),
      ).slice(0, 80);
    }
    if (Object.keys(cleanMuseum).length > 0) snapshot.u = cleanMuseum;
  }

  const revRaw = safeParseJson(storage.getItem('hh_gcse_revision_history_v1'), null);
  if (revRaw && typeof revRaw === 'object') {
    const cleanRev = {};
    if (revRaw.topics && typeof revRaw.topics === 'object') {
      const compactTopics = {};
      for (const [tk, val] of Object.entries(revRaw.topics).slice(0, 60)) {
        if (val && typeof val === 'object') {
          compactTopics[String(tk).slice(0, 72)] = {
            lr: Math.max(0, Math.round(Number(val.lastReviewedAt) || 0)),
            sc: Math.max(0, Number(val.sessionsCompleted) || 0),
          };
        }
      }
      if (Object.keys(compactTopics).length > 0) cleanRev.tp = compactTopics;
    }
    if (Array.isArray(revRaw.completedTimestamps) && revRaw.completedTimestamps.length > 0) {
      cleanRev.ts = revRaw.completedTimestamps
        .filter((n) => typeof n === 'number' && Number.isFinite(n))
        .slice(-30)
        .map((n) => Math.round(n));
    }
    if (Object.keys(cleanRev).length > 0) snapshot.r = cleanRev;
  }

  const prefs = {};
  const senVal = storage.getItem('sen_mode');
  if (senVal === 'true') prefs.sen = 1;
  const themeVal = storage.getItem('history_theme');
  if (themeVal && themeVal !== 'primary' && /^[a-z]+$/.test(themeVal)) prefs.th = themeVal;
  const overlayVal = storage.getItem('reading_overlay');
  if (overlayVal && overlayVal !== 'none' && /^[a-z]+$/.test(overlayVal)) prefs.ov = overlayVal;
  const calPref = storage.getItem('hh_calibration_enabled_v1');
  if (calPref === '0' || calPref === 'false') prefs.cal = 0;
  if (Object.keys(prefs).length > 0) snapshot.a = prefs;

  return snapshot;
}

export function summarizePortableSnapshot(snapshot) {
  if (!snapshot || typeof snapshot !== 'object') {
    return { pinned: 0, mastery: 0, spec: 0, traps: 0, museum: 0, bookmarks: 0, prefs: 0, total: 0 };
  }
  const pinned = Array.isArray(snapshot.p) ? snapshot.p.length : 0;
  const mastery = snapshot.m && typeof snapshot.m === 'object' ? Object.keys(snapshot.m).length : 0;
  const spec = snapshot.s && typeof snapshot.s === 'object' ? Object.keys(snapshot.s).length : 0;
  const traps = Array.isArray(snapshot.t) ? snapshot.t.length : 0;
  const museum =
    snapshot.u && snapshot.u.bu
      ? Object.values(snapshot.u.bu).reduce(
          (acc, entry) => acc + (Array.isArray(entry?.u) ? entry.u.length : 0),
          0,
        )
      : 0;
  const bookmarks = Array.isArray(snapshot.b) ? snapshot.b.length : 0;
  const prefs = snapshot.a && typeof snapshot.a === 'object' ? Object.keys(snapshot.a).length : 0;
  return {
    pinned,
    mastery,
    spec,
    traps,
    museum,
    bookmarks,
    prefs,
    total: pinned + mastery + spec + traps + museum + bookmarks,
  };
}

export async function encodePortableSnapshot(snapshot) {
  const clean = snapshot && typeof snapshot === 'object' ? snapshot : { v: 1 };
  const json = JSON.stringify(clean);
  const bytes = new TextEncoder().encode(json);
  const compressed = await compressDeflateRaw(bytes);
  if (compressed && compressed.length < bytes.length) {
    return `HRH1-${toBase64Url(compressed)}`;
  }
  return `HRH0-${toBase64Url(bytes)}`;
}

export function extractStateTokenFromInput(rawInput) {
  let raw = String(rawInput || '').trim();
  if (!raw) return '';
  const hashIdx = raw.indexOf('#state=');
  if (hashIdx !== -1) {
    raw = raw.slice(hashIdx + '#state='.length);
  } else if (raw.startsWith('state=')) {
    raw = raw.slice('state='.length);
  }
  return raw.split('&')[0].trim();
}

export async function decodePortableSnapshot(rawInput) {
  const token = extractStateTokenFromInput(rawInput);
  if (!token || (!token.startsWith('HRH1-') && !token.startsWith('HRH0-'))) {
    return {
      ok: false,
      error: 'That does not look like a valid HistoryStep Save Code (starts with HRH1- or HRH0-).',
    };
  }
  const isCompressed = token.startsWith('HRH1-');
  const b64 = token.slice(5);
  if (!/^[A-Za-z0-9_-]+$/.test(b64)) {
    return { ok: false, error: 'The Save Code appears incomplete or damaged.' };
  }
  try {
    const rawBytes = fromBase64Url(b64);
    const jsonBytes = isCompressed ? await decompressDeflateRaw(rawBytes) : rawBytes;
    const text = new TextDecoder().decode(jsonBytes);
    const parsed = JSON.parse(text);
    if (!parsed || typeof parsed !== 'object' || parsed.v !== 1) {
      return { ok: false, error: 'Unsupported Save Code version.' };
    }
    return {
      ok: true,
      token,
      snapshot: parsed,
      summary: summarizePortableSnapshot(parsed),
    };
  } catch {
    return {
      ok: false,
      error: 'Could not read that Save Code. Please check you copied the full code.',
    };
  }
}

const SPEC_PRIORITY = { r: 1, amber: 2, a: 2, red: 1, g: 3, verified_green: 3 };
function expandSpecStatus(val) {
  if (val === 'g' || val === 'verified_green') return 'verified_green';
  if (val === 'a' || val === 'amber') return 'amber';
  if (val === 'r' || val === 'red') return 'red';
  return null;
}

/**
 * Smart non-destructive merge of an incoming snapshot into storage.
 */
export function mergePortableSnapshot(
  snapshot,
  storage = typeof localStorage !== 'undefined' ? localStorage : null,
) {
  if (!snapshot || typeof snapshot !== 'object' || !storage) return { ok: false };

  if (Array.isArray(snapshot.p)) {
    const cur = safeParseJson(storage.getItem('hh_pinned_units'), []);
    const merged = Array.from(
      new Set([
        ...(Array.isArray(cur) ? cur : []),
        ...snapshot.p.map((id) => String(id || '').trim()).filter((id) => /^[a-z0-9_]{2,64}$/i.test(id)),
      ]),
    );
    storage.setItem('hh_pinned_units', JSON.stringify(merged));
  }

  if (snapshot.m && typeof snapshot.m === 'object') {
    const cur = safeParseJson(storage.getItem('history_mastery'), {});
    const merged = cur && typeof cur === 'object' && !Array.isArray(cur) ? { ...cur } : {};
    for (const [k, val] of Object.entries(snapshot.m)) {
      let incoming = null;
      if (Array.isArray(val)) {
        const statusMap = ['new', 'secured', 'mastered'];
        incoming = {
          status: statusMap[val[0]] || 'new',
          leitnerBox: Math.max(1, Math.min(5, Number(val[1]) || 1)),
          timestamp: Number(val[2]) || 0,
          nextReview: Number(val[3]) || 0,
        };
      } else if (val && typeof val === 'object') {
        incoming = {
          status: val.status || 'new',
          leitnerBox: Math.max(1, Math.min(5, Number(val.leitnerBox) || 1)),
          timestamp: Number(val.timestamp) || 0,
          nextReview: Number(val.nextReview) || 0,
        };
      }
      if (!incoming) continue;
      const existing = merged[k];
      if (
        !existing ||
        incoming.leitnerBox > (Number(existing.leitnerBox) || 1) ||
        (incoming.leitnerBox === (Number(existing.leitnerBox) || 1) &&
          incoming.timestamp > (Number(existing.timestamp) || 0))
      ) {
        merged[k] = incoming;
      }
    }
    storage.setItem('history_mastery', JSON.stringify(merged));
    if (state && typeof state === 'object') state.mastery = merged;
  }

  if (Array.isArray(snapshot.b)) {
    const cur = safeParseJson(storage.getItem('history_bookmarks'), []);
    const merged = Array.from(
      new Set([...(Array.isArray(cur) ? cur : []), ...snapshot.b.map((x) => String(x || ''))]),
    ).filter(Boolean);
    storage.setItem('history_bookmarks', JSON.stringify(merged));
    if (state && typeof state === 'object') state.bookmarks = merged;
  }

  if (snapshot.w && typeof snapshot.w === 'object') {
    const cur = safeParseJson(storage.getItem('history_weak_spots'), {});
    const merged = cur && typeof cur === 'object' && !Array.isArray(cur) ? { ...cur } : {};
    for (const [k, v] of Object.entries(snapshot.w)) {
      merged[k] = Math.max(Number(merged[k]) || 0, Number(v) || 0);
    }
    storage.setItem('history_weak_spots', JSON.stringify(merged));
    if (state && typeof state === 'object') state.weakSpots = merged;
  }

  if (snapshot.s && typeof snapshot.s === 'object') {
    const cur = safeParseJson(storage.getItem('hh_gcse_spec_status_v1'), {});
    const merged = cur && typeof cur === 'object' && !Array.isArray(cur) ? { ...cur } : {};
    for (const [k, v] of Object.entries(snapshot.s)) {
      const nextStatus = expandSpecStatus(v);
      if (!nextStatus) continue;
      const curRank = SPEC_PRIORITY[merged[k]] || 0;
      const nextRank = SPEC_PRIORITY[nextStatus] || 0;
      if (nextRank >= curRank) merged[k] = nextStatus;
    }
    storage.setItem('hh_gcse_spec_status_v1', JSON.stringify(merged));
  }

  if (Array.isArray(snapshot.t)) {
    const cur = safeParseJson(storage.getItem('hh_calibration_traps_v1'), []);
    const byId = new Map();
    if (Array.isArray(cur)) {
      for (const item of cur) {
        if (item && item.id) byId.set(item.id, item);
      }
    }
    for (const t of snapshot.t) {
      if (!t || !t.id || !t.q || !t.a) continue;
      const norm = {
        id: String(t.id),
        unitId: String(t.u ?? t.unitId ?? ''),
        q: String(t.q),
        a: String(t.a),
        options: null,
        source: '',
        explanation: '',
        wrongChoice: '',
        caughtAt: Number(t.c ?? t.caughtAt ?? Date.now()),
        dueAt: Number(t.d ?? t.dueAt ?? Date.now() + 7 * 24 * 60 * 60 * 1000),
      };
      const existing = byId.get(norm.id);
      if (!existing || norm.caughtAt > (Number(existing.caughtAt) || 0)) {
        byId.set(norm.id, existing ? { ...existing, ...norm } : norm);
      }
    }
    const mergedTraps = [...byId.values()]
      .sort((a, b) => (Number(b.caughtAt) || 0) - (Number(a.caughtAt) || 0))
      .slice(0, 50);
    storage.setItem('hh_calibration_traps_v1', JSON.stringify(mergedTraps));
  }

  if (snapshot.u && typeof snapshot.u === 'object') {
    const cur = safeParseJson(storage.getItem('hh_unit_museum_v1'), null) || {
      byUnit: {},
      cloudIds: [],
      notes: {},
      debates: {},
      inspectedIds: [],
    };
    const nextByUnit = cur.byUnit && typeof cur.byUnit === 'object' ? { ...cur.byUnit } : {};
    if (snapshot.u.bu && typeof snapshot.u.bu === 'object') {
      for (const [uId, inc] of Object.entries(snapshot.u.bu)) {
        const existing = nextByUnit[uId] || {
          runs: 0,
          cardsAnswered: 0,
          correctAnswered: 0,
          bestAccuracy: 0,
          bestCombo: 0,
          hasPerfectRound: false,
          unlockedIds: [],
        };
        nextByUnit[uId] = {
          ...existing,
          runs: Math.max(Number(existing.runs) || 0, Number(inc?.r) || 0),
          unlockedIds: Array.from(
            new Set([
              ...(Array.isArray(existing.unlockedIds) ? existing.unlockedIds : []),
              ...(Array.isArray(inc?.u) ? inc.u : []),
            ]),
          ),
        };
      }
    }
    const mergedMuseum = {
      ...cur,
      byUnit: nextByUnit,
      inspectedIds: Array.from(
        new Set([
          ...(Array.isArray(cur.inspectedIds) ? cur.inspectedIds : []),
          ...(Array.isArray(snapshot.u.in) ? snapshot.u.in : []),
        ]),
      ),
      cloudIds: Array.from(
        new Set([
          ...(Array.isArray(cur.cloudIds) ? cur.cloudIds : []),
          ...(Array.isArray(snapshot.u.cl) ? snapshot.u.cl : []),
        ]),
      ),
      galleryStamps: Array.from(
        new Set([
          ...(Array.isArray(cur.galleryStamps) ? cur.galleryStamps : []),
          ...(Array.isArray(snapshot.u.gs) ? snapshot.u.gs : []),
        ].filter((x) => /^[a-z0-9_]{3,56}$/.test(String(x || '').trim()))),
      ).slice(0, 120),
    };
    storage.setItem('hh_unit_museum_v1', JSON.stringify(mergedMuseum));
  }

  if (snapshot.r && typeof snapshot.r === 'object') {
    const cur = safeParseJson(storage.getItem('hh_gcse_revision_history_v1'), null) || {
      topics: {},
      completedTimestamps: [],
    };
    const nextTopics = cur.topics && typeof cur.topics === 'object' ? { ...cur.topics } : {};
    if (snapshot.r.tp && typeof snapshot.r.tp === 'object') {
      for (const [tk, inc] of Object.entries(snapshot.r.tp)) {
        const prev = nextTopics[tk] || {};
        nextTopics[tk] = {
          ...prev,
          lastReviewedAt: Math.max(Number(prev.lastReviewedAt) || 0, Number(inc?.lr) || 0),
          sessionsCompleted: Math.max(Number(prev.sessionsCompleted) || 0, Number(inc?.sc) || 0),
        };
      }
    }
    const nextTs = Array.from(
      new Set([
        ...(Array.isArray(cur.completedTimestamps) ? cur.completedTimestamps : []),
        ...(Array.isArray(snapshot.r.ts) ? snapshot.r.ts : []),
      ]),
    )
      .sort((a, b) => a - b)
      .slice(-60);
    storage.setItem(
      'hh_gcse_revision_history_v1',
      JSON.stringify({ topics: nextTopics, completedTimestamps: nextTs }),
    );
  }

  if (snapshot.a && typeof snapshot.a === 'object') {
    if (snapshot.a.sen === 1 && !storage.getItem('sen_mode')) {
      storage.setItem('sen_mode', 'true');
    }
    if (snapshot.a.th && (!storage.getItem('history_theme') || storage.getItem('history_theme') === 'primary')) {
      storage.setItem('history_theme', String(snapshot.a.th));
    }
    if (
      snapshot.a.ov &&
      (!storage.getItem('reading_overlay') || storage.getItem('reading_overlay') === 'none')
    ) {
      storage.setItem('reading_overlay', String(snapshot.a.ov));
    }
    if (snapshot.a.cal === 0) {
      storage.setItem('hh_calibration_enabled_v1', '0');
    }
  }

  return { ok: true, summary: summarizePortableSnapshot(snapshot) };
}

export function buildPortableTransferUrl(code) {
  if (typeof window === 'undefined') return `#state=${code}`;
  const cleanOrigin = window.location.origin;
  const cleanPath = window.location.pathname || '/';
  return `${cleanOrigin}${cleanPath}#state=${code}`;
}

/* -------------------------------------------------------------------------- */
/* Shared Device (Guest Mode) — Zero Persistent LocalStorage Writes           */
/* -------------------------------------------------------------------------- */

const guestMemoryMap = new Map();
const guestRemovedKeys = new Set();
let storageHookInstalled = false;
let nativeStorageMethods = null;

export function isGuestModeActive() {
  try {
    return (
      typeof sessionStorage !== 'undefined' &&
      sessionStorage.getItem(GUEST_MODE_SESSION_KEY) === 'true'
    );
  } catch {
    return false;
  }
}

function installGuestStorageHook() {
  if (storageHookInstalled || typeof window === 'undefined' || typeof Storage === 'undefined') return;
  try {
    const origGet = Storage.prototype.getItem;
    const origSet = Storage.prototype.setItem;
    const origRemove = Storage.prototype.removeItem;
    nativeStorageMethods = { origGet, origSet, origRemove };

    Storage.prototype.getItem = function patchedGetItem(key) {
      if (this === window.localStorage && isGuestModeActive()) {
        const k = String(key);
        if (guestRemovedKeys.has(k)) return null;
        if (guestMemoryMap.has(k)) return guestMemoryMap.get(k);
      }
      return origGet.call(this, key);
    };

    Storage.prototype.setItem = function patchedSetItem(key, value) {
      if (this === window.localStorage && isGuestModeActive()) {
        const k = String(key);
        guestRemovedKeys.delete(k);
        guestMemoryMap.set(k, String(value));
        return;
      }
      return origSet.call(this, key, value);
    };

    Storage.prototype.removeItem = function patchedRemoveItem(key) {
      if (this === window.localStorage && isGuestModeActive()) {
        const k = String(key);
        guestMemoryMap.delete(k);
        guestRemovedKeys.add(k);
        return;
      }
      return origRemove.call(this, key);
    };

    storageHookInstalled = true;
  } catch {
    // Non-fatal in locked environments
  }
}

export function syncGuestModeUi() {
  if (typeof document === 'undefined' || !document.body) return;
  const active = isGuestModeActive();
  document.body.classList.toggle('hh-guest-mode-active', active);

  const btn = document.getElementById('btn-guest-mode');
  if (btn) {
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    const lbl = btn.querySelector('.btn-text');
    if (lbl) {
      lbl.textContent = getCopyStrings().guestToggleLabel(active);
    }
  }

  const dialogBtn = document.getElementById('hh-dp-guest-toggle-btn');
  const dialogPill = document.getElementById('hh-dp-guest-pill');
  const copy = getCopyStrings();
  if (dialogBtn) {
    dialogBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
    dialogBtn.classList.toggle('hh-dp-btn-active-guest', active);
    dialogBtn.textContent = active ? copy.guestTurnOff : copy.guestTurnOn;
  }
  if (dialogPill) {
    dialogPill.classList.toggle('is-on', active);
    dialogPill.textContent = active ? copy.guestPillOn : copy.guestPillOff;
  }

  if (typeof window !== 'undefined' && typeof window.syncDisplayAccessBadge === 'function') {
    window.syncDisplayAccessBadge();
  }
}

export function setGuestMode(enabled) {
  const on = Boolean(enabled);
  try {
    if (typeof sessionStorage !== 'undefined') {
      if (on) sessionStorage.setItem(GUEST_MODE_SESSION_KEY, 'true');
      else sessionStorage.removeItem(GUEST_MODE_SESSION_KEY);
    }
  } catch {}
  if (on) {
    installGuestStorageHook();
  } else {
    guestMemoryMap.clear();
    guestRemovedKeys.clear();
  }
  syncGuestModeUi();
  return on;
}

/* -------------------------------------------------------------------------- */
/* 1-Click Clear This Device                                                  */
/* -------------------------------------------------------------------------- */

export async function clearDeviceStudyData() {
  guestMemoryMap.clear();
  guestRemovedKeys.clear();

  if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
    try {
      if (nativeStorageMethods) {
        const keys = [];
        for (let i = 0; i < localStorage.length; i += 1) {
          const k = localStorage.key(i);
          if (k) keys.push(k);
        }
        keys.forEach((k) => nativeStorageMethods.origRemove.call(localStorage, k));
      } else {
        localStorage.clear();
      }
    } catch {}
  }

  if (typeof sessionStorage !== 'undefined') {
    try {
      const keepStaff =
        document.body?.classList.contains('staff-mode-active') &&
        sessionStorage.getItem('hh_staff_session_passkey');
      const keys = [];
      for (let i = 0; i < sessionStorage.length; i += 1) {
        const k = sessionStorage.key(i);
        if (k && (!CLEAR_EXCLUDED_SESSION_KEYS.has(k) || (k === 'hh_staff_session_passkey' && !keepStaff))) {
          keys.push(k);
        }
      }
      keys.forEach((k) => sessionStorage.removeItem(k));
    } catch {}
  }

  if (typeof caches !== 'undefined' && typeof caches.keys === 'function') {
    try {
      const cacheNames = await caches.keys();
      await Promise.all(cacheNames.map((name) => caches.delete(name)));
    } catch {}
  }

  if (state && typeof state === 'object') {
    state.mastery = {};
    state.bookmarks = [];
    state.weakSpots = {};
    state.theme = 'primary';
  }

  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', 'primary');
    document.body?.classList.remove(
      'sen-mode',
      'overlay-blue',
      'overlay-yellow',
      'overlay-green',
      'overlay-rose',
      'hh-guest-mode-active',
    );
    document.documentElement.classList.remove(
      'overlay-blue',
      'overlay-yellow',
      'overlay-green',
      'overlay-rose',
    );
    if (typeof window !== 'undefined' && typeof window.setReadingOverlay === 'function') {
      try {
        window.setReadingOverlay('none', false);
      } catch {}
    }
  }

  syncGuestModeUi();
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('hh:device-storage-cleared'));
  }
}

/* -------------------------------------------------------------------------- */
/* Age-Calibrated Copy (KS2 Safeguarding vs Secondary / GCSE)                 */
/* -------------------------------------------------------------------------- */

function getCopyStrings() {
  const isKs2 = isKs2ActiveContext();
  if (isKs2) {
    return {
      isKs2: true,
      eyebrow: 'Safe on Any Computer • Zero Accounts',
      title: 'Shared Computer & Take Progress Home',
      subtitle:
        'Keep your pinned topics and quiz checks safe—even on a shared school laptop—without signing in or typing your name.',
      guestToggleLabel: (on) => (on ? 'Shared Computer: ON' : 'Shared Computer Mode'),
      guestTitle: 'Shared Computer Mode',
      guestDesc:
        'Great for shared school laptops! Turns off saving on this computer when you leave so the next person starts fresh.',
      guestPillOn: 'ON — No Saving',
      guestPillOff: 'Normal Saving',
      guestTurnOn: 'Turn On Shared Mode',
      guestTurnOff: 'Turn Off Shared Mode',
      carryTitle: 'Take Progress to Another Device',
      carryDesc:
        'Scan this QR code at home, or copy your Save Code to carry your topics and badges without a login.',
      restoreTitle: 'Load a Save Code',
      restoreDesc: 'Paste a Save Code from home or school to add your saved progress here.',
      clearTitle: 'Clear This Computer',
      clearDesc:
        'Finished using a shared computer? Clear your saved topics, quiz scores, and reading settings in one tap.',
      clearBtn: 'Clear This Computer',
      clearConfirmText: 'Tap again to clear all study data from this computer:',
      privacyNote: '100% private and offline — no name, no login, and no tracking.',
    };
  }
  return {
    isKs2: false,
    eyebrow: 'PECR 2026 • Zero Accounts • Offline Only',
    title: 'Carry Progress & Device Storage',
    subtitle:
      'Your progress stays strictly on this browser with zero tracking. Built for shared school Chromebooks and home revision.',
    guestToggleLabel: (on) => (on ? 'Guest Mode: ON' : 'Shared Device (Guest Mode)'),
    guestTitle: 'Shared Device (Guest Mode)',
    guestDesc:
      'Use on shared library PCs or school Chromebooks: stops all new writes to persistent browser storage for the rest of this tab session.',
    guestPillOn: 'Guest ON — Session Only',
    guestPillOff: 'Saving Locally',
    guestTurnOn: 'Enable Guest Mode',
    guestTurnOff: 'Disable Guest Mode',
    carryTitle: 'Carry My Revision (Offline Save Code & QR)',
    carryDesc:
      'Take your pinned units, quiz mastery, red/amber/green spec topics, and caught traps to another device—encoded purely inside an offline code/link fragment (<code>#state=...</code>) that is never sent to any server.',
    restoreTitle: 'Restore or Merge Save Code',
    restoreDesc:
      'Paste an HRH Save Code or Transfer Link below to merge progress cleanly without wiping newer mastery on this device.',
    clearTitle: 'Clear This Device',
    clearDesc:
      'Erase all local quiz mastery, spec ratings, pinned units, reading settings, and offline caches from this browser.',
    clearBtn: 'Clear This Device',
    clearConfirmText: 'Confirm erasing local study progress and caches from this browser:',
    privacyNote: '100% offline & anonymous — keep any notes anonymous; zero server profiles.',
  };
}

/* -------------------------------------------------------------------------- */
/* Modern Web Guidance Helpers: Copy Buttons & Dialog Light-Dismiss           */
/* -------------------------------------------------------------------------- */

let lastLiveMessage = '';
const copyTipTimers = new WeakMap();
let copyDelegationWired = false;

function legacyCopyText(text) {
  const previousFocus = document.activeElement;
  const field = Object.assign(document.createElement('textarea'), { value: text });
  field.setAttribute('readonly', '');
  field.style.cssText = 'position:fixed;inset-block-start:0;opacity:0';
  document.body.append(field);
  field.select();
  try {
    return document.execCommand('copy');
  } finally {
    field.remove();
    previousFocus?.focus?.({ preventScroll: true });
  }
}

function reportCopyFeedback(button, ok) {
  const tip = button?.parentElement?.querySelector('[role="status"]');
  if (!button || !tip) return;
  clearTimeout(copyTipTimers.get(button));
  button.removeAttribute('data-copied');
  button.removeAttribute('data-failed');
  let message = ok ? 'Copied' : 'Copy failed';
  if (message === lastLiveMessage) message += '\u00A0';
  lastLiveMessage = message;
  tip.textContent = '';
  void button.offsetWidth;
  button.setAttribute(ok ? 'data-copied' : 'data-failed', '');
  requestAnimationFrame(() => {
    tip.textContent = message;
  });
  copyTipTimers.set(
    button,
    setTimeout(() => {
      button.removeAttribute('data-copied');
      button.removeAttribute('data-failed');
      tip.textContent = '';
    }, 2200),
  );
}

async function performCopyCommand(button, target) {
  if (!target) return;
  const text = target.matches('input, textarea') ? target.value.trim() : target.innerText.trim();
  if (!text) return;
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
    } else if (!legacyCopyText(text)) {
      throw new Error('Clipboard unavailable');
    }
    reportCopyFeedback(button, true);
  } catch {
    try {
      if (!legacyCopyText(text)) throw new Error('Legacy copy failed');
      reportCopyFeedback(button, true);
    } catch {
      reportCopyFeedback(button, false);
    }
  }
}

function ensureCopyCommandListener() {
  if (copyDelegationWired || typeof document === 'undefined') return;
  copyDelegationWired = true;
  if ('CommandEvent' in window) {
    document.addEventListener(
      'command',
      (event) => {
        if (typeof event.command === 'string' && event.command.startsWith('--copy')) {
          performCopyCommand(event.source, event.target);
        }
      },
      true,
    );
  } else {
    document.addEventListener('click', (event) => {
      if (event.defaultPrevented) return;
      const btn = event.target?.closest?.('button[command^="--copy"]');
      if (!btn) return;
      const target = document.getElementById(btn.getAttribute('commandfor') || '');
      if (target) performCopyCommand(btn, target);
    });
  }
}

function wireDialogLightDismissFallback(dialog) {
  if (!dialog || 'closedBy' in HTMLDialogElement.prototype || dialog.dataset.lightDismissWired) {
    return;
  }
  dialog.dataset.lightDismissWired = '1';
  const outside = (e) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  let pressedOutside = false;
  dialog.addEventListener('pointerdown', (e) => {
    pressedOutside = outside(e);
  });
  dialog.addEventListener('pointerup', (e) => {
    if (pressedOutside && outside(e)) dialog.close();
  });
}

/* -------------------------------------------------------------------------- */
/* Native <dialog> UI Rendering & Interactive Flow                            */
/* -------------------------------------------------------------------------- */

let pendingIncomingState = null;

function ensurePortabilityDialog() {
  let dialog = document.getElementById('hh-device-portability-dialog');
  if (dialog) return dialog;

  dialog = document.createElement('dialog');
  dialog.id = 'hh-device-portability-dialog';
  dialog.className = 'hh-dp-dialog';
  dialog.setAttribute('closedby', 'any');
  dialog.setAttribute('aria-labelledby', 'hh-dp-title');

  document.body.appendChild(dialog);
  wireDialogLightDismissFallback(dialog);
  dialog.addEventListener('close', () => {
    dialog.returnValue = '';
  });
  return dialog;
}

async function renderQrToCanvas(canvas, transferUrl) {
  if (!canvas || !transferUrl) return;
  try {
    const mod = await import('qrcode');
    const QRCode = mod.default || mod;
    await QRCode.toCanvas(canvas, transferUrl, {
      width: 124,
      margin: 1,
      errorCorrectionLevel: 'M',
      color: { dark: '#0f172a', light: '#ffffff' },
    });
  } catch (err) {
    console.warn('Local QR render skipped:', err);
  }
}

function applyRestoredPrefsToDom() {
  try {
    const isSen = localStorage.getItem('sen_mode') === 'true';
    document.body?.classList.toggle('sen-mode', isSen);
    document.getElementById('btn-dyslexia')?.classList.toggle('active', isSen);

    const th = localStorage.getItem('history_theme') || 'primary';
    document.documentElement.setAttribute('data-theme', th);
    if (state) state.theme = th;

    const ov = localStorage.getItem('reading_overlay') || 'none';
    if (typeof window.setReadingOverlay === 'function') {
      window.setReadingOverlay(ov, false);
    }
    window.syncDisplayAccessBadge?.();
  } catch {}
}

function formatSummaryChips(summary) {
  const items = [];
  if (summary.pinned) items.push(`${summary.pinned} pinned unit${summary.pinned === 1 ? '' : 's'}`);
  if (summary.mastery) items.push(`${summary.mastery} flashcard/quiz items`);
  if (summary.spec) items.push(`${summary.spec} spec checks`);
  if (summary.traps) items.push(`${summary.traps} caught traps`);
  if (summary.museum) items.push(`${summary.museum} museum seals`);
  if (summary.bookmarks) items.push(`${summary.bookmarks} bookmarks`);
  if (items.length === 0) items.push('Display preferences');
  return items
    .map((txt) => `<span class="hh-dp-summary-chip">${txt}</span>`)
    .join('');
}

export async function openDevicePortabilityDialog({ incoming = pendingIncomingState } = {}) {
  ensureCopyCommandListener();
  const dialog = ensurePortabilityDialog();
  const copy = getCopyStrings();
  const guestActive = isGuestModeActive();
  const snapshot = collectPortableSnapshot();
  const localSummary = summarizePortableSnapshot(snapshot);
  const saveCode = await encodePortableSnapshot(snapshot);
  const transferUrl = buildPortableTransferUrl(saveCode);
  const activeIncoming = incoming || pendingIncomingState;

  dialog.innerHTML = `
    <div class="hh-dp-head">
      <div>
        <span class="hh-dp-eyebrow">${copy.eyebrow}</span>
        <h1 class="hh-dp-title" id="hh-dp-title">${copy.title}</h1>
        <p class="hh-dp-subtitle">${copy.subtitle}</p>
      </div>
      <form method="dialog">
        <button type="submit" class="hh-dp-close-btn" value="close" aria-label="Close dialog">
          <i class="fa-solid fa-xmark" aria-hidden="true"></i>
        </button>
      </form>
    </div>

    <div class="hh-dp-body">
      ${
        activeIncoming
          ? `
        <section class="hh-dp-card hh-dp-card-import" id="hh-dp-incoming-card">
          <div class="hh-dp-card-head">
            <h2 class="hh-dp-card-title">
              <i class="fa-solid fa-file-import" aria-hidden="true"></i>
              Found Saved Revision Progress
            </h2>
            <span class="hh-dp-pill">Ready to Merge</span>
          </div>
          <p class="hh-dp-card-desc">
            Detected an offline Save Code from your link fragment. Review and merge without overwriting newer mastery:
          </p>
          <div class="hh-dp-summary-chips">${formatSummaryChips(activeIncoming.summary)}</div>
          <div class="hh-dp-actions">
            <button type="button" class="hh-dp-btn hh-dp-btn-primary" id="hh-dp-apply-incoming-btn" autofocus>
              <i class="fa-solid fa-check" aria-hidden="true"></i> Merge Into This Device
            </button>
            <button type="button" class="hh-dp-btn" id="hh-dp-dismiss-incoming-btn">
              Ignore Link
            </button>
          </div>
        </section>
      `
          : ''
      }

      <section class="hh-dp-card">
        <div class="hh-dp-card-head">
          <h2 class="hh-dp-card-title">
            <i class="fa-solid fa-user-shield" aria-hidden="true"></i>
            ${copy.guestTitle}
          </h2>
          <span class="hh-dp-pill ${guestActive ? 'is-on' : ''}" id="hh-dp-guest-pill">
            ${guestActive ? copy.guestPillOn : copy.guestPillOff}
          </span>
        </div>
        <p class="hh-dp-card-desc">${copy.guestDesc}</p>
        <div class="hh-dp-actions">
          <button
            type="button"
            class="hh-dp-btn ${guestActive ? 'hh-dp-btn-active-guest' : ''}"
            id="hh-dp-guest-toggle-btn"
            aria-pressed="${guestActive ? 'true' : 'false'}"
          >
            ${guestActive ? copy.guestTurnOff : copy.guestTurnOn}
          </button>
        </div>
      </section>

      <section class="hh-dp-card">
        <div class="hh-dp-card-head">
          <h2 class="hh-dp-card-title">
            <i class="fa-solid fa-qrcode" aria-hidden="true"></i>
            ${copy.carryTitle}
          </h2>
          <span class="hh-dp-pill">${localSummary.total} saved items</span>
        </div>
        <p class="hh-dp-card-desc">${copy.carryDesc}</p>
        <div class="hh-dp-port-grid">
          <div class="hh-dp-qr-wrap">
            <canvas class="hh-dp-qr-canvas" id="hh-dp-qr-canvas" width="124" height="124" aria-label="Offline Save Code QR"></canvas>
            <span class="hh-dp-qr-cap">Scan to transfer locally</span>
          </div>
          <div>
            <textarea
              id="hh-dp-save-code"
              class="hh-dp-code-box"
              readonly
              aria-label="Offline Revision Save Code"
            >${saveCode}</textarea>
            <input
              id="hh-dp-transfer-url"
              type="hidden"
              value="${transferUrl.replace(/"/g, '&quot;')}"
            />
            <div class="hh-dp-actions">
              <span class="hh-dp-copy-wrap">
                <button
                  type="button"
                  class="hh-dp-btn hh-dp-btn-primary"
                  command="--copy"
                  commandfor="hh-dp-save-code"
                  aria-label="Copy Offline Save Code"
                >
                  <i class="fa-solid fa-copy" aria-hidden="true"></i> Copy Save Code
                </button>
                <span class="hh-dp-copy-tip" role="status"></span>
              </span>
              <span class="hh-dp-copy-wrap">
                <button
                  type="button"
                  class="hh-dp-btn"
                  command="--copy"
                  commandfor="hh-dp-transfer-url"
                  aria-label="Copy Offline Transfer Link"
                >
                  <i class="fa-solid fa-link" aria-hidden="true"></i> Copy Transfer Link
                </button>
                <span class="hh-dp-copy-tip" role="status"></span>
              </span>
            </div>
          </div>
        </div>
      </section>

      <section class="hh-dp-card">
        <div class="hh-dp-card-head">
          <h2 class="hh-dp-card-title">
            <i class="fa-solid fa-paste" aria-hidden="true"></i>
            ${copy.restoreTitle}
          </h2>
        </div>
        <p class="hh-dp-card-desc">${copy.restoreDesc}</p>
        <textarea
          id="hh-dp-restore-input"
          class="hh-dp-restore-input"
          placeholder="Paste HRH1-... Save Code or #state= link here"
          aria-label="Paste Save Code or Transfer Link"
        ></textarea>
        <div class="hh-dp-actions">
          <button type="button" class="hh-dp-btn hh-dp-btn-primary" id="hh-dp-preview-restore-btn">
            <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i> Check &amp; Merge Save Code
          </button>
        </div>
        <div id="hh-dp-restore-preview" class="hh-dp-status-slot" role="status" aria-live="polite"></div>
      </section>

      <section class="hh-dp-card">
        <div class="hh-dp-card-head">
          <h2 class="hh-dp-card-title">
            <i class="fa-solid fa-eraser" aria-hidden="true"></i>
            ${copy.clearTitle}
          </h2>
        </div>
        <p class="hh-dp-card-desc">${copy.clearDesc}</p>
        <div class="hh-dp-actions">
          <button type="button" class="hh-dp-btn hh-dp-btn-danger" id="hh-dp-clear-btn">
            <i class="fa-solid fa-trash-can" aria-hidden="true"></i> ${copy.clearBtn}
          </button>
        </div>
        <div id="hh-dp-clear-confirm" class="hh-dp-confirm-strip" hidden>
          <span>${copy.clearConfirmText}</span>
          <button type="button" class="hh-dp-btn hh-dp-btn-danger" id="hh-dp-clear-confirm-btn">
            Confirm Erase Now
          </button>
          <button type="button" class="hh-dp-btn" id="hh-dp-clear-cancel-btn">Cancel</button>
        </div>
        <div id="hh-dp-clear-status" class="hh-dp-status-slot" role="status" aria-live="polite"></div>
      </section>

      <div class="hh-dp-foot-note">
        <span><i class="fa-solid fa-lock" aria-hidden="true"></i> ${copy.privacyNote}</span>
        <a href="/privacy" target="_blank" rel="noopener noreferrer">Privacy &amp; PECR Notice</a>
      </div>
    </div>
  `;

  if (!dialog.open) {
    dialog.showModal();
  }

  const qrCanvas = dialog.querySelector('#hh-dp-qr-canvas');
  if (qrCanvas) {
    renderQrToCanvas(qrCanvas, transferUrl);
  }

  const guestBtn = dialog.querySelector('#hh-dp-guest-toggle-btn');
  if (guestBtn) {
    guestBtn.addEventListener('click', () => {
      setGuestMode(!isGuestModeActive());
    });
  }

  const applyIncomingBtn = dialog.querySelector('#hh-dp-apply-incoming-btn');
  if (applyIncomingBtn && activeIncoming) {
    applyIncomingBtn.addEventListener('click', async () => {
      mergePortableSnapshot(activeIncoming.snapshot);
      applyRestoredPrefsToDom();
      pendingIncomingState = null;
      await openDevicePortabilityDialog({ incoming: null });
      const statusEl = dialog.querySelector('#hh-dp-restore-preview');
      if (statusEl) {
        statusEl.classList.remove('is-error');
        statusEl.textContent = 'Saved progress merged cleanly into this browser.';
      }
      window.dispatchEvent(new CustomEvent('hh:device-progress-merged'));
    });
  }

  const dismissIncomingBtn = dialog.querySelector('#hh-dp-dismiss-incoming-btn');
  if (dismissIncomingBtn) {
    dismissIncomingBtn.addEventListener('click', () => {
      pendingIncomingState = null;
      dialog.querySelector('#hh-dp-incoming-card')?.remove();
    });
  }

  const restoreBtn = dialog.querySelector('#hh-dp-preview-restore-btn');
  const restoreInput = dialog.querySelector('#hh-dp-restore-input');
  const restoreStatus = dialog.querySelector('#hh-dp-restore-preview');
  if (restoreBtn && restoreInput && restoreStatus) {
    restoreBtn.addEventListener('click', async () => {
      const decoded = await decodePortableSnapshot(restoreInput.value);
      if (!decoded.ok) {
        restoreStatus.classList.add('is-error');
        restoreStatus.textContent = decoded.error;
        return;
      }
      mergePortableSnapshot(decoded.snapshot);
      applyRestoredPrefsToDom();
      restoreInput.value = '';
      await openDevicePortabilityDialog({ incoming: null });
      const freshStatus = dialog.querySelector('#hh-dp-restore-preview');
      if (freshStatus) {
        freshStatus.classList.remove('is-error');
        freshStatus.textContent = `Merged ${decoded.summary.total} saved study items into this browser.`;
      }
      window.dispatchEvent(new CustomEvent('hh:device-progress-merged'));
    });
  }

  const clearBtn = dialog.querySelector('#hh-dp-clear-btn');
  const confirmStrip = dialog.querySelector('#hh-dp-clear-confirm');
  const confirmBtn = dialog.querySelector('#hh-dp-clear-confirm-btn');
  const cancelBtn = dialog.querySelector('#hh-dp-clear-cancel-btn');
  const clearStatus = dialog.querySelector('#hh-dp-clear-status');

  if (clearBtn && confirmStrip && confirmBtn && cancelBtn && clearStatus) {
    clearBtn.addEventListener('click', () => {
      confirmStrip.hidden = false;
      cancelBtn.focus();
    });
    cancelBtn.addEventListener('click', () => {
      confirmStrip.hidden = true;
      clearBtn.focus();
    });
    confirmBtn.addEventListener('click', async () => {
      await clearDeviceStudyData();
      confirmStrip.hidden = true;
      await openDevicePortabilityDialog({ incoming: null });
      const freshClearStatus = dialog.querySelector('#hh-dp-clear-status');
      if (freshClearStatus) {
        freshClearStatus.classList.remove('is-error');
        freshClearStatus.textContent =
          'All local study data, accessibility settings, and offline caches erased from this device.';
      }
    });
  }
}

/* -------------------------------------------------------------------------- */
/* App Boot Wiring & `#state=` Fragment Detection                             */
/* -------------------------------------------------------------------------- */

export async function initDevicePrivacyPortability() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  if (isGuestModeActive()) {
    installGuestStorageHook();
  }
  syncGuestModeUi();
  ensureCopyCommandListener();

  const guestRowBtn = document.getElementById('btn-guest-mode');
  if (guestRowBtn && !guestRowBtn.dataset.wired) {
    guestRowBtn.dataset.wired = '1';
    guestRowBtn.addEventListener('click', () => {
      setGuestMode(!isGuestModeActive());
    });
  }

  const openModalBtn = document.getElementById('btn-open-device-portability');
  if (openModalBtn && !openModalBtn.dataset.wired) {
    openModalBtn.dataset.wired = '1';
    openModalBtn.addEventListener('click', () => {
      const popover = document.getElementById('display-access-popover');
      if (popover && typeof popover.hidePopover === 'function') {
        try {
          if (popover.matches(':popover-open')) popover.hidePopover();
        } catch {}
      }
      openDevicePortabilityDialog();
    });
  }

  const footerBtn = document.getElementById('footer-manage-storage-btn');
  if (footerBtn && !footerBtn.dataset.wired) {
    footerBtn.dataset.wired = '1';
    footerBtn.addEventListener('click', () => {
      openDevicePortabilityDialog();
    });
  }

  window.openDevicePortabilityDialog = openDevicePortabilityDialog;

  async function handleIncomingHashState() {
    try {
      const hash = String(window.location.hash || '');
      if (!hash.startsWith('#state=HRH')) return;
      const decoded = await decodePortableSnapshot(hash);
      try {
        history.replaceState(null, '', window.location.pathname + window.location.search);
      } catch {}
      if (decoded.ok) {
        pendingIncomingState = decoded;
        await openDevicePortabilityDialog({ incoming: decoded });
      }
    } catch {}
  }

  if (!window.__hhPortabilityHashWired) {
    window.__hhPortabilityHashWired = true;
    window.addEventListener('hashchange', handleIncomingHashState);
  }

  // Detect offline `#state=HRH...` transfer link fragment on load and scrub URL cleanly
  await handleIncomingHashState();
}
