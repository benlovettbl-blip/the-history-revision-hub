/**
 * Shared Unified Teacher Classes & Timetable Sync Utility
 * Leaf module (zero circular imports).
 *
 * Unifies:
 *   - Dashboard `My Classes` (`hh_teacher_class_bookmarks_v1`)
 *   - Dashboard `My Timetable` (`hh_teacher_timetable_v1`)
 *   - Homework Studio Class Roster (`hh_hw_class_roster_v1` / `hh_hw_saved_classes_v1`)
 *   - Cover Studio period & timetable import
 *   - Postcards, Recaps Hub & Department Portal pinned-class filters
 *
 * 100% local-only (`localStorage`), zero student PII, cleared by "Clear This Device".
 */

export const TEACHER_CLASSES_STORAGE_KEY = 'hh_teacher_class_bookmarks_v1';
export const TEACHER_TIMETABLE_STORAGE_KEY = 'hh_teacher_timetable_v1';
export const HW_CLASS_ROSTER_STORAGE_KEY = 'hh_hw_class_roster_v1';
export const HW_LEGACY_CLASSES_STORAGE_KEY = 'hh_hw_saved_classes_v1';

const DAYS_SHORT = Object.freeze(['Mon', 'Tue', 'Wed', 'Thu', 'Fri']);
const DAYS_FULL = Object.freeze({
  Mon: 'Monday',
  Tue: 'Tuesday',
  Wed: 'Wednesday',
  Thu: 'Thursday',
  Fri: 'Friday',
});

function safeReadJson(key, fallback = null) {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key, val) {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // ignore storage errors
  }
}

function cleanClassLabel(raw) {
  return String(raw || '')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 24);
}

function normalizePool(pool) {
  if (!Array.isArray(pool)) return [];
  const seen = new Set();
  const out = [];
  for (const item of pool) {
    const uid = String(item || '').trim();
    if (!uid || seen.has(uid)) continue;
    seen.add(uid);
    out.push(uid);
    if (out.length >= 8) break;
  }
  return out;
}

function getMondayIsoForDate(dateObj = new Date()) {
  const d = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate());
  const dow = d.getDay();
  const diffToMon = dow === 0 ? -6 : 1 - dow;
  d.setDate(d.getDate() + diffToMon);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function parseIsoNoon(isoStr) {
  const m = String(isoStr || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return null;
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12, 0, 0);
}

/**
 * Non-destructively merges Dashboard `My Classes` and Homework Studio `Class Roster`
 * keyed by lowercase class code/name.
 */
export function getUnifiedTeacherClasses() {
  const bookmarksRaw = safeReadJson(TEACHER_CLASSES_STORAGE_KEY, []);
  const hwRosterRaw = safeReadJson(HW_CLASS_ROSTER_STORAGE_KEY, null);
  const hwLegacyRaw = safeReadJson(HW_LEGACY_CLASSES_STORAGE_KEY, []);

  const bookmarks = Array.isArray(bookmarksRaw) ? bookmarksRaw : [];
  let hwRoster = [];
  if (Array.isArray(hwRosterRaw)) {
    hwRoster = hwRosterRaw.map((item) =>
      typeof item === 'string'
        ? { name: item, unitId: '', revisionPool: [] }
        : {
            name: item?.name || '',
            unitId: item?.unitId || '',
            revisionPool: normalizePool(item?.revisionPool),
          },
    );
  } else if (Array.isArray(hwLegacyRaw)) {
    hwRoster = hwLegacyRaw
      .filter((x) => typeof x === 'string' && x.trim())
      .map((name) => ({ name, unitId: '', revisionPool: [] }));
  }

  const map = new Map();

  for (const b of bookmarks) {
    if (!b || typeof b !== 'object') continue;
    const label = cleanClassLabel(b.classCode || b.name);
    if (!label) continue;
    const key = label.toLowerCase();
    const lessonIdx = Math.max(0, Number(b.lessonIndex) || 0);
    map.set(key, {
      id: b.id || '',
      name: label,
      classCode: label,
      unitId: String(b.unitId || '').trim(),
      unitTitle: String(b.unitTitle || '').trim(),
      lessonIndex: lessonIdx,
      lessonLabel: String(b.lessonLabel || `L${lessonIdx + 1}`).trim(),
      revisionPool: [],
    });
  }

  for (const r of hwRoster) {
    const label = cleanClassLabel(r?.name);
    if (!label) continue;
    const key = label.toLowerCase();
    const existing = map.get(key);
    const pool = normalizePool(r?.revisionPool);
    const rUnit = String(r?.unitId || '').trim();
    if (existing) {
      if (!existing.unitId && rUnit) existing.unitId = rUnit;
      existing.revisionPool = normalizePool([...existing.revisionPool, ...pool]);
    } else {
      map.set(key, {
        id: '',
        name: label,
        classCode: label,
        unitId: rUnit,
        unitTitle: '',
        lessonIndex: 0,
        lessonLabel: 'L1',
        revisionPool: pool,
      });
    }
  }

  return Array.from(map.values()).slice(0, 24);
}

/**
 * Upserts a Dashboard `My Classes` bookmark into Homework Studio's roster store
 * without clobbering `revisionPool` or deleting other roster entries.
 */
export function syncBookmarkIntoHwRoster({ classCode, unitId }) {
  const label = cleanClassLabel(classCode);
  const uid = String(unitId || '').trim();
  if (!label) return false;

  const existingRaw = safeReadJson(HW_CLASS_ROSTER_STORAGE_KEY, []);
  const roster = Array.isArray(existingRaw)
    ? existingRaw
        .map((item) =>
          typeof item === 'string'
            ? { name: cleanClassLabel(item), unitId: '', revisionPool: [] }
            : {
                name: cleanClassLabel(item?.name),
                unitId: String(item?.unitId || '').trim(),
                revisionPool: normalizePool(item?.revisionPool),
              },
        )
        .filter((x) => x.name)
    : [];

  const idx = roster.findIndex((c) => c.name.toLowerCase() === label.toLowerCase());
  if (idx >= 0) {
    if (uid && roster[idx].unitId !== uid) {
      roster[idx].unitId = uid;
    } else if (!uid) {
      return false;
    }
  } else {
    roster.push({ name: label, unitId: uid, revisionPool: [] });
  }

  const trimmed = roster.slice(0, 24);
  safeWriteJson(HW_CLASS_ROSTER_STORAGE_KEY, trimmed);
  safeWriteJson(
    HW_LEGACY_CLASSES_STORAGE_KEY,
    trimmed.map((c) => c.name),
  );
  return true;
}

/**
 * Non-destructively merges Homework Studio roster items that have a `unitId`
 * into Dashboard `My Classes`. NEVER clobbers an existing bookmark's `lessonIndex`.
 */
export function syncHwRosterIntoBookmarks(rosterList, shortTitleResolver = null) {
  if (!Array.isArray(rosterList) || rosterList.length === 0) return false;
  const existingRaw = safeReadJson(TEACHER_CLASSES_STORAGE_KEY, []);
  const bookmarks = Array.isArray(existingRaw) ? [...existingRaw] : [];
  let changed = false;

  for (const r of rosterList) {
    const label = cleanClassLabel(typeof r === 'string' ? r : r?.name);
    const uid = typeof r === 'object' ? String(r?.unitId || '').trim() : '';
    if (!label || !uid) continue;

    const existing = bookmarks.find(
      (b) => b && String(b.classCode || '').trim().toLowerCase() === label.toLowerCase(),
    );
    const resolvedTitle =
      typeof shortTitleResolver === 'function' ? String(shortTitleResolver(uid) || uid) : uid;

    if (existing) {
      if (!existing.unitId) {
        existing.unitId = uid;
        existing.unitTitle = resolvedTitle;
        existing.updatedAt = Date.now();
        changed = true;
      }
    } else if (bookmarks.length < 16) {
      bookmarks.push({
        id: `cls_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
        classCode: label.slice(0, 16),
        unitId: uid,
        unitTitle: resolvedTitle,
        lessonIndex: 0,
        lessonLabel: 'L1',
        updatedAt: Date.now(),
      });
      changed = true;
    }
  }

  if (changed) {
    safeWriteJson(TEACHER_CLASSES_STORAGE_KEY, bookmarks);
    if (typeof window !== 'undefined' && typeof window.refreshTeacherClassesStrip === 'function') {
      window.refreshTeacherClassesStrip();
    }
  }
  return changed;
}

function readNormalizedTimetable() {
  const raw = safeReadJson(TEACHER_TIMETABLE_STORAGE_KEY, null);
  if (!raw || typeof raw !== 'object') return null;
  const periods = Math.max(4, Math.min(8, Number(raw.periodsPerDay) || 5));
  const mode = raw.mode === '2week' ? '2week' : '1week';
  const anchorWeek = raw.anchorWeek === 'B' ? 'B' : 'A';
  const anchorMondayIso =
    typeof raw.anchorMondayIso === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.anchorMondayIso)
      ? raw.anchorMondayIso
      : getMondayIsoForDate(new Date());

  const normWeek = (wk) => {
    const out = {};
    for (const day of DAYS_SHORT) {
      const src = Array.isArray(wk?.[day]) ? wk[day] : [];
      out[day] = Array.from({ length: periods }, (_, idx) => cleanClassLabel(src[idx] || ''));
    }
    return out;
  };

  const slots = {
    A: normWeek(raw.slots?.A),
    B: normWeek(raw.slots?.B),
  };

  const weeksToCheck = mode === '2week' ? ['A', 'B'] : ['A'];
  const hasAny = weeksToCheck.some((wk) =>
    DAYS_SHORT.some((d) => slots[wk][d].some((code) => Boolean(code))),
  );
  if (!hasAny) return null;

  return { mode, periodsPerDay: periods, anchorMondayIso, anchorWeek, slots };
}

/**
 * Resolves the Dashboard `My Timetable` slots for a specific ISO date (`YYYY-MM-DD`),
 * enriched with each class's pinned `unitId` and `lessonIndex`.
 */
export function getSharedTimetableDaySlotsForIsoDate(dateIso) {
  const tt = readNormalizedTimetable();
  if (!tt) {
    return { hasTimetable: false, weekKey: 'Week A', dayName: '', slots: [] };
  }
  const d = parseIsoNoon(dateIso) || new Date();
  const dow = d.getDay(); // 0=Sun..6=Sat
  if (dow === 0 || dow === 6) {
    return { hasTimetable: true, weekKey: 'Week A', dayName: '', slots: [] };
  }
  const shortDay = DAYS_SHORT[dow - 1];
  const dayName = DAYS_FULL[shortDay] || '';

  let activeWk = 'A';
  if (tt.mode === '2week') {
    const anchorDate = parseIsoNoon(tt.anchorMondayIso);
    const targetMon = parseIsoNoon(getMondayIsoForDate(d));
    if (anchorDate && targetMon) {
      const diffWeeks = Math.round((targetMon.getTime() - anchorDate.getTime()) / (7 * 86400000));
      const isFlipped = Math.abs(diffWeeks) % 2 === 1;
      activeWk = isFlipped ? (tt.anchorWeek === 'A' ? 'B' : 'A') : tt.anchorWeek;
    } else {
      activeWk = tt.anchorWeek;
    }
  }

  const byCode = new Map(
    getUnifiedTeacherClasses().map((c) => [c.classCode.toLowerCase(), c]),
  );
  const rawDay = tt.slots[activeWk]?.[shortDay] || [];
  const slots = [];
  rawDay.forEach((code, idx) => {
    if (!code) return;
    const match = byCode.get(code.toLowerCase());
    slots.push({
      period: idx < 6 ? `Period ${idx + 1}` : 'Period 6',
      className: code,
      room: '',
      mode: 'workbook',
      unitId: match?.unitId || '',
      lessonIndex: Number.isFinite(match?.lessonIndex) ? match.lessonIndex : 0,
    });
  });

  return {
    hasTimetable: true,
    weekKey: activeWk === 'B' ? 'Week B' : 'Week A',
    dayName,
    slots,
  };
}

/**
 * Converts the entire Dashboard `My Timetable` Week A/B schedule into Cover Studio's
 * editable timetable format for 1-click import.
 */
export function exportDashboardTimetableToCoverFormat() {
  const tt = readNormalizedTimetable();
  if (!tt) return null;

  const convertWeek = (wkShort) => {
    const out = {};
    for (const shortDay of DAYS_SHORT) {
      const fullDay = DAYS_FULL[shortDay];
      const arr = [];
      (tt.slots[wkShort]?.[shortDay] || []).forEach((code, idx) => {
        if (!code) return;
        arr.push({
          period: idx < 6 ? `Period ${idx + 1}` : 'Period 6',
          className: code,
          room: '',
          mode: 'workbook',
        });
      });
      out[fullDay] = arr;
    }
    return out;
  };

  return {
    twoWeek: tt.mode === '2week',
    days: {
      'Week A': convertWeek('A'),
      'Week B': convertWeek('B'),
    },
  };
}
