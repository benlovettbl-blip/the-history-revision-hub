/**
 * Mobile App Shell v2: Adaptive 5-Tab Thumb Bar (Home · Learn · Quiz · Exam · Arcade),
 * Strict 1-Screen Mobile Home Fold, Course Pinning + Teacher QR, Offline Chunk Pre-Warm,
 * Reading Scroll Memory, iOS Keyboard Guard, and Dark/Light Quick Toggle.
 */

import './mobile_app_shell.css';
import { state } from './state.js';
import { getWeakSpots, ensureUnitLoaded } from './storage.js';
import { isStaffModeActive } from './data/staff_access.js';
import { isUnitAllowedForSchool, isGamesHubEnabledForSchool } from './engine/school_config.js';
import { isKs2ActiveContext } from './utils/ks2_mode.js';
import { isKs1ActiveContext } from './utils/ks1_mode.js';
import { getCanonicalUnitTitle, getShortUnitTitle } from './data/unit_titles.js';
import {
  MUSEUM_TOTAL_EXHIBIT_COUNT,
  MUSEUM_TOTAL_UNIT_COUNT,
} from './data/museum_v2/unit_exhibit_ids.js';

let _spotlightMetaCache = null;
let _spotlightMetaPromise = null;
function ensureSpotlightMetaLoaded(ks2Only = false) {
  if (_spotlightMetaCache) return Promise.resolve(_spotlightMetaCache);
  if (!_spotlightMetaPromise) {
    _spotlightMetaPromise = import('./data/museum_v2/spotlight_meta.js')
      .then((mod) => {
        _spotlightMetaCache = {
          meta: mod.MUSEUM_SPOTLIGHT_META || {},
          units: mod.MUSEUM_SPOTLIGHT_UNITS || [],
        };
        if (typeof document !== 'undefined') {
          const el = document.getElementById('hh-rail-progress');
          if (el && !el.classList.contains('hh-rail-museum-spot')) {
            const ks2Flag = el.dataset.ks2Only === '1' || ks2Only;
            el.outerHTML = renderHomepageMuseumSpotlightHtml({ ks2Only: ks2Flag });
          }
        }
        return _spotlightMetaCache;
      })
      .catch(() => {
        _spotlightMetaPromise = null;
        return null;
      });
  }
  return _spotlightMetaPromise;
}
import { getAssetUrl } from './engine/assets.js';
import { isLessonDone, getManualDoneMap } from './engine/lesson_progress.js';

const STORAGE_PINNED_UNITS = 'hh_pinned_units';
const STORAGE_LAST_LESSON = 'hh_last_lesson';
const STORAGE_RECENT_UNITS = 'hh_recent_units_v1';
const STORAGE_DASH_FILTER = 'hh_dash_filter_v1';
const STORAGE_OFFLINE_UNITS = 'hh_offline_units';
const STORAGE_INSTALL_DISMISSED = 'hh_install_banner_dismissed';
const DYNAMIC_CACHE_FALLBACK = 'history-hub-dynamic-v25-mobile-stability';
const LIVE_HUB_ORIGIN = 'https://historystep.co.uk';
const MAX_PINNED_UNITS = 12;

export const CANONICAL_COURSES = [
  // GCSE (Edexcel 1HI0, AQA 8145 & OCR J198)
  { id: 'crime_punishment', title: 'Crime & Punishment in Britain (c1000–Present)', group: 'gcse', badge: 'Edexcel Paper 1' },
  { id: 'edexcel_medicine', title: 'Medicine Through Time (c.1250–Present)', group: 'gcse', badge: 'Edexcel Paper 1' },
  { id: 'migrants_britain', title: 'Migrants in Britain (c800–Present & Notting Hill)', group: 'gcse', badge: 'Edexcel Paper 1' },
  { id: 'warfare_british_society', title: 'Warfare and British Society (c. 1250–Present & London WWII)', group: 'gcse', badge: 'Edexcel Paper 1' },
  { id: 'anglo_saxon_norman', title: 'Anglo-Saxon & Norman England (c1060–88)', group: 'gcse', badge: 'Edexcel Paper 2' },
  { id: 'richard_and_john', title: 'King Richard I & King John (1189–1216)', group: 'gcse', badge: 'Edexcel Paper 2' },
  { id: 'henry_viii_ministers', title: 'Henry VIII & his Ministers (1509–40)', group: 'gcse', badge: 'Edexcel Paper 2' },
  { id: 'eee', title: 'Early Elizabethan England (1558–1588)', group: 'gcse', badge: 'Edexcel Paper 2' },
  { id: 'spain_new_world', title: 'Spain & the ‘New World’ (c1490–c1555)', group: 'gcse', badge: 'Edexcel Paper 2' },
  { id: 'british_america', title: 'British America (1713–83)', group: 'gcse', badge: 'Edexcel Paper 2' },
  { id: 'american_west', title: 'The American West (c1835–c1895)', group: 'gcse', badge: 'Edexcel Paper 2' },
  { id: 'gcse_cold_war', title: 'Superpower Relations & the Cold War (1941–1991)', group: 'gcse', badge: 'Edexcel Paper 2' },
  { id: 'cme_new', title: 'Conflict in the Middle East (1945–1995)', group: 'gcse', badge: 'Edexcel Paper 2' },
  { id: 'russia_soviet_union', title: 'Russia & the Soviet Union (1917–1941)', group: 'gcse', badge: 'Edexcel Paper 3' },
  { id: 'maos_china', title: 'Mao’s China (1945–1976)', group: 'gcse', badge: 'Edexcel Paper 3' },
  { id: 'weimar_nazi_germany', title: 'Weimar & Nazi Germany (1918–1939)', group: 'gcse', badge: 'Edexcel Paper 3' },
  { id: 'usa', title: 'USA: Conflict at Home & Abroad (1954–1975)', group: 'gcse', badge: 'Edexcel Paper 3' },
  { id: 'aqa_germany', title: 'Germany: Democracy & Dictatorship (1890–1945)', group: 'gcse', badge: 'AQA Paper 1A' },
  { id: 'aqa_america_opportunity', title: 'America: Opportunity & Inequality (1920–1973)', group: 'gcse', badge: 'AQA Paper 1A' },
  { id: 'aqa_conflict_ww1', title: 'Conflict & Tension: First World War (1894–1918)', group: 'gcse', badge: 'AQA Paper 1B' },
  { id: 'aqa_conflict_interwar', title: 'Conflict & Tension: Inter-War Years (1918–1939)', group: 'gcse', badge: 'AQA Paper 1B' },
  { id: 'aqa_cold_war', title: 'Conflict & Tension: East & West (1945–1972)', group: 'gcse', badge: 'AQA Paper 1B' },
  { id: 'aqa_conflict_asia', title: 'Conflict & Tension in Asia (1950–1975)', group: 'gcse', badge: 'AQA Paper 1B' },
  { id: 'aqa_health_people', title: 'Britain: Health & the People (c1000–Present)', group: 'gcse', badge: 'AQA Paper 2A' },
  { id: 'aqa_power_people', title: 'Britain: Power & the People (c1170–Present)', group: 'gcse', badge: 'AQA Paper 2A' },
  { id: 'aqa_migration_empires', title: 'Britain: Migration, Empires & People (c790–Present)', group: 'gcse', badge: 'AQA Paper 2A' },
  { id: 'aqa_elizabethan_england', title: 'Elizabethan England (c1568–1603)', group: 'gcse', badge: 'AQA Paper 2B' },
  { id: 'aqa_norman_england', title: 'Norman England (c1066–c1100)', group: 'gcse', badge: 'AQA Paper 2B' },
  { id: 'ocr_persian_empire', title: 'The Persian Empire (559–465 BC)', group: 'gcse', badge: 'OCR J198 P1' },
  { id: 'ocr_alexander', title: 'Alexander the Great (356–323 BC)', group: 'gcse', badge: 'OCR J198 P1' },
  { id: 'ocr_foundations_of_rome', title: 'Foundations of Rome (753–440 BC)', group: 'gcse', badge: 'OCR J198 P2' },
  { id: 'ocr_cleopatra', title: 'Cleopatra: Rome & Egypt (69–30 BC)', group: 'gcse', badge: 'OCR J198 P2' },
  { id: 'cie_20c_core', title: '20th Century International Relations (1919–1989)', group: 'gcse', badge: 'CIE IGCSE 0470' },
  { id: 'cie_germany', title: 'Germany, 1918–45 (Depth Study B)', group: 'gcse', badge: 'CIE IGCSE 0470' },
  { id: 'cie_russia', title: 'Russia, 1905–41 (Depth Study C)', group: 'gcse', badge: 'CIE IGCSE 0470' },
  { id: 'cie_usa', title: 'The USA, 1919–41 (Depth Study D)', group: 'gcse', badge: 'CIE IGCSE 0470' },
  { id: 'cie_ww1', title: 'First World War, 1914–18 (Depth Study A)', group: 'gcse', badge: 'CIE IGCSE 0470' },
  { id: 'igcse_edexcel_germany', title: 'Germany, 1918–45 (4HI1 Opt 3)', group: 'gcse', badge: 'Edexcel 4HI1' },
  { id: 'igcse_edexcel_cold_war', title: 'Cold War, 1943–72 (4HI1 Opt 6)', group: 'gcse', badge: 'Edexcel 4HI1' },
  { id: 'igcse_edexcel_ussr', title: 'The USSR, 1924–53 (4HI1 Opt 5)', group: 'gcse', badge: 'Edexcel 4HI1' },
  { id: 'igcse_edexcel_usa', title: 'The USA, 1918–41 (4HI1 Opt A3)', group: 'gcse', badge: 'Edexcel 4HI1' },
  { id: 'igcse_edexcel_medicine', title: 'Medicine, c1848–c1948 (4HI1 Opt B2)', group: 'gcse', badge: 'Edexcel 4HI1' },
  { id: 'igcse_edexcel_ww1', title: 'First World War, 1905–18 (4HI1 Opt A1)', group: 'gcse', badge: 'Edexcel 4HI1' },

  // Key Stage 3 (12 Units)
  { id: 'water_and_sanitation', title: 'Water & Sanitation (1250–Present)', group: 'ks3', badge: 'KS3 Thematic' },
  { id: 'pre_1066_britain', title: 'Before 1066: Early Britain (c. 400 BC–Jan 1066)', group: 'ks3', badge: 'KS3 Year 7' },
  { id: 'medieval_england', title: 'Medieval England (1066–1485)', group: 'ks3', badge: 'KS3 Medieval' },
  { id: 'medieval_lives_and_wars', title: 'Medieval Lives, Faith, Women & Divided Kingdoms (1100–1485)', group: 'ks3', badge: 'KS3 Year 7' },
  { id: 'ks3_migration_britain', title: 'Migration to Britain (c. AD 43–1905)', group: 'ks3', badge: 'KS3 Thematic' },
  { id: 'medieval_world_connected', title: 'The Medieval World Connected (c. 900–1500)', group: 'ks3', badge: 'KS3 World Study' },
  { id: 'monarchy_religion_power', title: 'Crown, Church & Parliament (1517–1689)', group: 'ks3', badge: 'KS3 Early Modern' },
  { id: 'stuarts_civil_war', title: 'A World Turned Upside Down: Stuarts & Civil War (1603–1689)', group: 'ks3', badge: 'KS3 Three Kingdoms' },
  { id: 'early_modern_empires', title: 'Gunpowder & Oceanic Empires (c. 1450–1750)', group: 'ks3', badge: 'KS3 Global Study' },
  { id: 'ks3_local_history_detective', title: 'Local History Detective Toolkit (Modular KS3)', group: 'ks3', badge: 'KS3 Local Toolkit' },
  { id: 'first_british_empire', title: 'The First British Empire: Slavery, Resistance & Abolition (1600–1838)', group: 'ks3', badge: 'KS3 Slavery & Empire' },
  { id: 'age_of_revolutions', title: 'Age of Revolutions & Votes for Women (1789–1928)', group: 'ks3', badge: 'KS3 Revolutions' },
  { id: 'industrialisation_and_empire', title: 'The Industrial Revolution (1750–1872)', group: 'ks3', badge: 'KS3 Industry' },
  { id: 'second_british_empire', title: 'The Second British Empire & Decolonisation (1783–1965)', group: 'ks3', badge: 'KS3 Empire' },
  { id: 'australia', title: 'Invasion & Survival in Australia', group: 'ks3', badge: 'KS3 World' },
  { id: 'great_war', title: 'Causes of the Great War (1890–1914)', group: 'ks3', badge: 'KS3 Modern' },
  { id: 'great_war_part2', title: 'The Great War (1914–1919)', group: 'ks3', badge: 'KS3 Modern' },
  { id: 'interwar_ww2', title: 'Interwar Dictatorships & WWII (1919–1945)', group: 'ks3', badge: 'KS3 Modern' },
  { id: 'the_shoah', title: 'The Shoah (1933–1948)', group: 'ks3', badge: 'KS3 Holocaust' },
  { id: 'cold_war', title: 'The Cold War (1945–1991)', group: 'ks3', badge: 'KS3 Modern' },
  { id: 'russia_china_revolutions', title: 'Revolutions of the East: Russia & China (1900–1976)', group: 'ks3', badge: 'KS3 Modern' },
  { id: 'post_war_britain', title: 'Rights, Protest & Post-War Britain', group: 'ks3', badge: 'KS3 Modern Britain' },
  { id: 'us_civil_rights', title: 'US Civil Rights & Global Protest (1954–1968)', group: 'ks3', badge: 'KS3 Modern World' },

  // Key Stage 2 (12 Units)
  { id: 'ks2_stone_to_iron_age', title: 'Stone Age to Iron Age (c. 800,000 BC–AD 43)', group: 'ks2', badge: 'KS2 Prehistory' },
  { id: 'ks2_romans', title: 'The Romans in Britain (55 BC–AD 410)', group: 'ks2', badge: 'KS2 Roman Britain' },
  { id: 'ks2_anglo_saxons_vikings', title: 'Anglo-Saxons & Vikings (AD 410–1066)', group: 'ks2', badge: 'KS2 Early Medieval' },
  { id: 'ks2_victorian_britain', title: 'Victorian Britain (1837–1901)', group: 'ks2', badge: 'KS2 Victorian' },
  { id: 'ks2_ww2', title: 'World War II & The Home Front (1933–1945)', group: 'ks2', badge: 'KS2 Modern Study' },
  { id: 'ks2_crime_and_punishment', title: 'Crime & Punishment Through Time (AD 43–Present)', group: 'ks2', badge: 'KS2 Thematic' },
  { id: 'ks2_local_history_detective', title: 'History on Our Doorstep (Local Detective Study)', group: 'ks2', badge: 'KS2 Local Study' },
  { id: 'ks2_ancient_egypt', title: 'Ancient Egypt (c. 3100–30 BC)', group: 'ks2', badge: 'KS2 Ancient World' },
  { id: 'ks2_ancient_greece', title: 'Ancient Greece (c. 800–146 BC)', group: 'ks2', badge: 'KS2 Ancient World' },
  { id: 'ks2_early_islamic_baghdad', title: 'Early Islamic Baghdad (c. AD 750–1258)', group: 'ks2', badge: 'KS2 World AD 900' },
  { id: 'ks2_kingdom_of_benin', title: 'The Kingdom of Benin (c. AD 900–1897)', group: 'ks2', badge: 'KS2 World AD 900' },
  { id: 'ks2_maya_civilisation', title: 'The Ancient Maya (c. 2000 BC–AD 1500)', group: 'ks2', badge: 'KS2 World AD 900' },

  // Key Stage 1 (Infant Primary — Ages 5–7)
  { id: 'ks1_toys_homes_seaside', title: 'Toys, Homes & Seaside Holidays', group: 'ks1', badge: 'KS1 · Year 1' },
  { id: 'ks1_local_history_doorstep', title: 'History on Our Doorstep (Local Clues)', group: 'ks1', badge: 'KS1 · Year 1' },
  { id: 'ks1_castles_and_monarchs', title: 'Castles, Kings & Queens (1066–Today)', group: 'ks1', badge: 'KS1 · Year 1' },
  { id: 'ks1_great_fire_of_london', title: 'The Great Fire of London (1666)', group: 'ks1', badge: 'KS1 · Year 2' },
  { id: 'ks1_nurses_who_changed_history', title: 'Nurses & Healers: Nightingale & Seacole', group: 'ks1', badge: 'KS1 · Year 2' },
  { id: 'ks1_pioneers_flight_exploration', title: 'Pioneers of Flight & Exploration (1903–1969)', group: 'ks1', badge: 'KS1 · Year 2' },
];

const COURSE_MAP = new Map(CANONICAL_COURSES.map((c) => [c.id, c]));

function resolveCourseTitle(unitId, fallbackTitle = '') {
  try {
    return getCanonicalUnitTitle(unitId, fallbackTitle || COURSE_MAP.get(unitId)?.title || '');
  } catch (_) {
    return fallbackTitle || COURSE_MAP.get(unitId)?.title || unitId;
  }
}

const UNIT_ID_ALIASES = {
  gcse_middle_east_1945_1995_new: 'cme_new',
  gcse_middle_east_1945_1995: 'cme_new',
  middle_east: 'cme_new',
  gcse_usa_1954_1975: 'usa',
  gcse_usa: 'usa',
  gcse_elizabethan_england: 'eee',
  elizabethan_england: 'eee',
  great_war_v2: 'great_war',
  medicine: 'edexcel_medicine',
  gcse_crime_punishment: 'crime_punishment',
  whitechapel: 'crime_punishment',
  weimar: 'weimar_nazi_germany',
  russia: 'russia_soviet_union',
  china: 'maos_china',
  mao: 'maos_china',
};

let deferredInstallPrompt = null;
let showAllCoursesExpanded = false;
let urlPinChecked = false;
const pendingOfflineResolvers = new Map();

function escapeHtml(val) {
  return String(val || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function normalizeUnitId(rawId) {
  const cleaned = String(rawId || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '');
  if (!cleaned) return '';
  return UNIT_ID_ALIASES[cleaned] || cleaned;
}

function isUnitPresentInCatalogue(unitId) {
  const dbObj = (typeof window !== 'undefined' && window.db) || state.db;
  if (dbObj && typeof dbObj === 'object' && Object.keys(dbObj).length > 0) {
    return Boolean(dbObj[unitId]);
  }
  return COURSE_MAP.has(unitId);
}

function isValidUnitId(unitId) {
  if (!unitId || !/^[a-z0-9_]+$/.test(unitId)) return false;
  if (!isUnitAllowedForSchool(unitId)) return false;
  return isUnitPresentInCatalogue(unitId);
}

function isGcseCourseId(unitId) {
  const norm = normalizeUnitId(unitId);
  return COURSE_MAP.get(norm)?.group === 'gcse';
}

export function showMobileShellToast(message) {
  if (typeof document === 'undefined') return;
  let toast = document.getElementById('hh-shell-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'hh-shell-toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    document.body.appendChild(toast);
  }
  toast.innerHTML = `<i class="fa-solid fa-circle-check" style="color:#34d399;"></i><span>${escapeHtml(message)}</span>`;
  requestAnimationFrame(() => {
    toast.classList.add('is-visible');
  });
  clearTimeout(window.__hhShellToastTimer);
  window.__hhShellToastTimer = setTimeout(() => {
    toast.classList.remove('is-visible');
  }, 2800);
}

export function applyUrlDeepLinkPins() {
  if (typeof window === 'undefined' || !window.location) return false;
  const params = new URLSearchParams(window.location.search || '');
  const rawParam = params.get('pin_units') || params.get('my_units');
  if (!rawParam) {
    urlPinChecked = true;
    return false;
  }

  const parsedIds = rawParam
    .split(',')
    .map((token) => normalizeUnitId(token))
    .filter((id, idx, arr) => id && isValidUnitId(id) && arr.indexOf(id) === idx);

  try {
    const cleanUrl = new URL(window.location.href);
    cleanUrl.searchParams.delete('pin_units');
    cleanUrl.searchParams.delete('my_units');
    if (window.history && typeof window.history.replaceState === 'function') {
      window.history.replaceState(window.history.state || {}, '', cleanUrl);
    }
  } catch (e) {}

  urlPinChecked = true;

  if (parsedIds.length > 0) {
    try {
      localStorage.setItem(STORAGE_PINNED_UNITS, JSON.stringify(parsedIds));
    } catch (e) {}
    showAllCoursesExpanded = false;
    setTimeout(() => {
      showMobileShellToast('Pinned your courses!');
    }, 120);
    return true;
  }
  return false;
}

export function getPinnedUnits() {
  if (!urlPinChecked) {
    applyUrlDeepLinkPins();
  }
  try {
    const raw = localStorage.getItem(STORAGE_PINNED_UNITS);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr
      .map((id) => normalizeUnitId(id))
      .filter((id, idx, self) => id && isValidUnitId(id) && self.indexOf(id) === idx);
  } catch (e) {
    return [];
  }
}

export function setPinnedUnits(unitIds) {
  const clean = Array.isArray(unitIds)
    ? unitIds
        .map((id) => normalizeUnitId(id))
        .filter((id, idx, self) => id && isValidUnitId(id) && self.indexOf(id) === idx)
    : [];
  try {
    if (clean.length > 0) {
      localStorage.setItem(STORAGE_PINNED_UNITS, JSON.stringify(clean));
      showAllCoursesExpanded = false;
    } else {
      localStorage.removeItem(STORAGE_PINNED_UNITS);
      showAllCoursesExpanded = true;
    }
  } catch (e) {}
  syncMobileBottomNavActiveState();
  if (typeof window !== 'undefined' && typeof window.refreshSidebarUnits === 'function') {
    window.refreshSidebarUnits();
  }
  return clean;
}

function getSavedDashFilterRaw() {
  try {
    return String(localStorage.getItem(STORAGE_DASH_FILTER) || '').trim().toLowerCase();
  } catch (e) {
    return '';
  }
}

export function recordRecentUnit(unitId, { lessonIndex = null } = {}) {
  const normUnitId = normalizeUnitId(unitId);
  if (!normUnitId || !isValidUnitId(normUnitId)) return [];
  const now = Date.now();
  let list = [];
  try {
    const raw = localStorage.getItem(STORAGE_RECENT_UNITS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) list = parsed;
    }
  } catch (e) {}

  const existing = list.find((e) => e && normalizeUnitId(e.unitId) === normUnitId);
  const resolvedLessonIdx =
    typeof lessonIndex === 'number' && lessonIndex >= 0
      ? lessonIndex
      : typeof existing?.lessonIndex === 'number' && existing.lessonIndex >= 0
        ? existing.lessonIndex
        : null;

  const next = [
    { unitId: normUnitId, lessonIndex: resolvedLessonIdx, ts: now },
    ...list.filter((e) => e && normalizeUnitId(e.unitId) !== normUnitId && isValidUnitId(normalizeUnitId(e.unitId))),
  ].slice(0, 6);

  try {
    localStorage.setItem(STORAGE_RECENT_UNITS, JSON.stringify(next));
  } catch (e) {}
  return next;
}

export function getRecentUnits(limit = 4) {
  const seen = new Set();
  const out = [];
  const push = (rawId, lessonIndex = null, ts = 0) => {
    const norm = normalizeUnitId(rawId);
    if (!norm || seen.has(norm) || !isValidUnitId(norm)) return;
    seen.add(norm);
    out.push({
      unitId: norm,
      lessonIndex: typeof lessonIndex === 'number' && lessonIndex >= 0 ? lessonIndex : null,
      ts: Number(ts) || 0,
    });
  };

  try {
    const raw = localStorage.getItem(STORAGE_RECENT_UNITS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        parsed
          .slice()
          .sort((a, b) => (Number(b?.ts) || 0) - (Number(a?.ts) || 0))
          .forEach((entry) => push(entry?.unitId, entry?.lessonIndex, entry?.ts));
      }
    }
  } catch (e) {}

  if (out.length === 0) {
    const last = getLastVisitedLesson();
    if (last && last.unitId) {
      push(last.unitId, last.lessonIndex, last.ts || Date.now());
    }
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith('hh_last_lesson_')) {
          const u = k.slice('hh_last_lesson_'.length);
          const idxNum = parseInt(localStorage.getItem(k) || '', 10);
          push(u, !isNaN(idxNum) && idxNum >= 0 ? idxNum : null, 0);
        }
      }
    } catch (e) {}
  }

  return out.slice(0, Math.max(1, limit));
}

function getStageLabelForFilter(mode) {
  const map = {
    'gcse-all': 'All GCSE Courses',
    gcse: 'Edexcel GCSE (1HI0)',
    'aqa-gcse': 'AQA GCSE (8145)',
    'ocr-ancient': 'OCR Ancient History (J198)',
    'cie-igcse': 'Cambridge IGCSE (0470/0977)',
    'igcse-edexcel': 'Edexcel IGCSE (4HI1)',
    p1: 'Edexcel Paper 1',
    p2: 'Edexcel Paper 2',
    p3: 'Edexcel Paper 3',
    ks3: 'Key Stage 3',
    'ks3-early': 'KS3 · Medieval & Tudors',
    'ks3-empire': 'KS3 · Empire & Industry',
    'ks3-modern': 'KS3 · Modern World',
    primary: 'Primary (KS1 & KS2)',
    ks2: 'Key Stage 2',
    ks1: 'Key Stage 1',
  };
  return map[mode] || 'All Courses';
}

function resolveModalStageFromDashFilter(rawMode) {
  const m = String(rawMode || '').toLowerCase().trim();
  if (m === 'aqa-gcse') return 'aqa';
  if (m === 'ocr-ancient') return 'ocr';
  if (m === 'cie-igcse') return 'cie';
  if (m === 'igcse-edexcel' || m === 'edexcel-igcse') return 'igcse_edexcel';
  if (m === 'gcse' || m === 'p1' || m === 'p2' || m === 'p3') return 'edexcel';
  if (m === 'gcse-all') return 'gcse';
  if (m === 'ks3' || m.startsWith('ks3-') || m.startsWith('y')) return 'ks3';
  if (m === 'ks2') return 'ks2';
  if (m === 'ks1') return 'ks1';
  return 'all';
}

function attachDialogLightDismissFallback(dialogEl) {
  if (!dialogEl || 'closedBy' in HTMLDialogElement.prototype) return;
  let pressedOutside = false;
  const isOutside = (e) => {
    const r = dialogEl.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  dialogEl.addEventListener('pointerdown', (e) => {
    pressedOutside = isOutside(e);
  });
  dialogEl.addEventListener('pointerup', (e) => {
    if (pressedOutside && isOutside(e)) {
      dialogEl.close();
    }
    pressedOutside = false;
  });
}

function getCourseThumbMeta(uId, liveUnit = {}) {
  const rawThumb = liveUnit.homepage_background || liveUnit.cover_image || '';
  const fullThumbUrl = rawThumb ? getAssetUrl(rawThumb, uId) : '';
  const thumbUrl = fullThumbUrl ? getAssetUrl(`/images/thumbs/${uId}.webp?v=2`, uId) : '';
  const posFallbacks = {
    the_shoah: 'center 20%',
    monarchy_religion_power: 'center 12%',
    stuarts_civil_war: 'center 45%',
    early_modern_empires: 'center 35%',
    russia_china_revolutions: 'center 38%',
  pre_1066_britain: 'center 48%',
  medieval_lives_and_wars: 'center 45%',
  ks3_local_history_detective: 'center 42%',
    first_british_empire: 'center 52%',
    medieval_england: 'center 38%',
    ks3_migration_britain: 'center 35%',
    eee: 'center 10%',
    crime_punishment: 'center 32%',
    edexcel_medicine: 'center 42%',
    cme_new: 'center 18%',
    great_war: 'center 52%',
    great_war_part2: 'center 25%',
    interwar_ww2: 'center 14%',
    medieval_world_connected: 'center 35%',
    age_of_revolutions: 'center 35%',
    australia: 'center 50%',
    weimar_nazi_germany: 'center 48%',
    russia_soviet_union: 'center 25%',
    maos_china: 'center 35%',
    usa: 'center 22%',
    cold_war: 'center 25%',
    post_war_britain: 'center 48%',
    us_civil_rights: 'center 45%',
    ks2_crime_and_punishment: '24% 38%',
    ks2_romans: 'center 50%',
    ks1_toys_homes_seaside: 'center 35%',
    ks1_local_history_doorstep: 'center 35%',
    ks1_castles_and_monarchs: 'center 45%',
    ks1_great_fire_of_london: 'center 42%',
    ks1_nurses_who_changed_history: 'center 28%',
    ks1_pioneers_flight_exploration: 'center 35%',
    american_west: 'center 52%',
    spain_new_world: 'center 35%',
  british_america: 'center 35%',
    aqa_america_opportunity: 'center 52%',
    aqa_conflict_asia: 'center 85%',
    aqa_elizabethan_england: 'center 48%',
    aqa_migration_empires: 'center 45%',
    aqa_norman_england: 'center 45%',
    ocr_cleopatra: 'center 45%',
    ocr_foundations_of_rome: 'center 52%',
    richard_and_john: 'center 38%',
    water_and_sanitation: 'center 45%',
    cie_20c_core: 'center 42%',
    cie_germany: 'center 35%',
    cie_russia: 'center 25%',
    cie_usa: 'center 45%',
    cie_ww1: 'center 50%',
    igcse_edexcel_germany: 'center 35%',
    igcse_edexcel_cold_war: 'center 22%',
    igcse_edexcel_ussr: 'center 18%',
    igcse_edexcel_usa: 'center 45%',
    igcse_edexcel_medicine: 'center 42%',
    igcse_edexcel_ww1: 'center 50%',
  };
  const thumbPos = String(liveUnit.cover_image_position || posFallbacks[uId] || 'center 22%').replace(/\bcentre\b/gi, 'center');
  return { fullThumbUrl, thumbUrl, thumbPos };
}

function getAllUnitsListFromWindow() {
  const dbObj = typeof window !== 'undefined' ? window.db : null;
  if (!dbObj || typeof dbObj !== 'object') return [];
  return Object.keys(dbObj)
    .filter((k) => isUnitAllowedForSchool(k))
    .map((k) => {
      const raw = dbObj[k] || {};
      const unitObj = raw.data || raw;
      return { id: k, ...unitObj };
    });
}

function syncPinButtonsInDom(unitId, isPinned, courseTitle) {
  if (typeof document === 'undefined') return;
  document.querySelectorAll(`[data-pin-unit="${unitId}"]`).forEach((btn) => {
    btn.classList.toggle('is-pinned', isPinned);
    btn.setAttribute('aria-pressed', isPinned ? 'true' : 'false');
    const isHeroBtn = btn.classList.contains('hh-unit-save-btn');
    const isSidebarBtn = btn.id === 'sidebar-unit-save-btn';
    btn.setAttribute(
      'title',
      isPinned ? 'In My Courses (click to remove)' : 'Save to My Courses',
    );
    btn.setAttribute(
      'aria-label',
      isPinned ? `Remove ${courseTitle} from My Courses` : `Save ${courseTitle} to My Courses`,
    );
    const iconEl = btn.querySelector('i');
    if (iconEl) {
      iconEl.className = isPinned ? 'fa-solid fa-check' : 'fa-solid fa-thumbtack';
    }
    const lblEl = btn.querySelector('.hh-pin-lbl, .hh-unit-save-lbl, span');
    if (lblEl) {
      if (isHeroBtn) lblEl.textContent = isPinned ? 'In My Courses' : 'Save to My Courses';
      else if (isSidebarBtn) lblEl.textContent = isPinned ? 'Saved' : 'Save';
      else lblEl.textContent = isPinned ? 'Saved' : 'Save';
    }
  });
}

function syncQuickWarmupsSlots(parts) {
  if (typeof document === 'undefined' || !parts) return;
  const mainSlot = document.getElementById('hh-main-quick-warmups-slot');
  const railSlot = document.getElementById('hh-rail-quick-warmups-slot');
  if (mainSlot && railSlot) {
    if (parts.promoteQuickPracticeToMain) {
      mainSlot.innerHTML = parts.quickWarmupsRailCardHtml || '';
      railSlot.innerHTML = '';
    } else {
      mainSlot.innerHTML = '';
      railSlot.innerHTML = parts.quickWarmupsRailCardHtml || '';
    }
    return;
  }
  const warmupsEl = document.getElementById('hh-rail-quick-warmups');
  if (warmupsEl && parts.quickWarmupsRailCardHtml) {
    warmupsEl.outerHTML = parts.quickWarmupsRailCardHtml;
  }
}

export function refreshDashboardPersonalShelves() {
  if (typeof document === 'undefined') return;
  const dash = document.querySelector('.homepage-dashboard-container');
  if (!dash) return;
  const params = new URLSearchParams(window.location.search || '');
  const isLockedPrimaryDash =
    ['ks1', 'ks2'].includes((params.get('portal') || '').toLowerCase()) &&
    (params.get('locked') === 'true' ||
      params.get('mode') === 'pupil' ||
      params.get('safeguard') === 'true');
  if (isLockedPrimaryDash) return;

  const units = getAllUnitsListFromWindow();
  const parts = buildDashboardChromeParts(units, { isLockedKs2: false });

  dash.classList.toggle('hh-dash-returning', parts.isReturning);
  dash.classList.toggle('hh-dash-cold', !parts.isReturning);
  dash.classList.toggle('has-pinned-courses', parts.pinnedCount > 0);
  dash.classList.toggle('hh-has-cold-starter', Boolean(parts.hasColdStarter));

  const starterSlot = document.getElementById('hh-cold-starter-slot');
  if (starterSlot) starterSlot.innerHTML = parts.coldStarterInnerHtml;

  const utilSlot = document.getElementById('hh-utility-strip-slot');
  if (utilSlot) utilSlot.innerHTML = parts.utilityStripHtml;

  const pinnedSlot = document.getElementById('hh-pinned-shelf-slot');
  if (pinnedSlot) pinnedSlot.innerHTML = parts.pinnedShelfInnerHtml;

  const recentSlot = document.getElementById('hh-recent-shelf-slot');
  if (recentSlot) recentSlot.innerHTML = parts.recentShelfInnerHtml;

  syncQuickWarmupsSlots(parts);

  const progEl = document.getElementById('hh-rail-progress');
  if (progEl && parts.progressRailCardHtml) {
    progEl.outerHTML = parts.progressRailCardHtml;
  }

  if (parts.pinnedCount === 0) {
    dash.classList.remove('hh-pinned-only-mode');
  }
}

if (typeof window !== 'undefined') {
  window.refreshDashboardPersonalShelves = refreshDashboardPersonalShelves;
}

export function pinSingleUnitQuick(unitId) {
  const cleanId = normalizeUnitId(unitId);
  if (!cleanId || !isValidUnitId(cleanId)) return;
  const current = getPinnedUnits();
  if (!current.includes(cleanId)) {
    setPinnedUnits([...current, cleanId]);
    const title = COURSE_MAP.get(cleanId)?.title?.split('(')[0]?.trim() || 'Course';
    showMobileShellToast(`Pinned "${title}" to My Courses!`);
  } else {
    showMobileShellToast('Already in My Pinned Courses');
  }
}

export function isShowAllCoursesEnabled() {
  return Boolean(showAllCoursesExpanded);
}

function getAllowedCatalogueCount(units = []) {
  if (Array.isArray(units) && units.length > 0) return units.length;
  const dbObj = typeof window !== 'undefined' ? window.db : null;
  if (dbObj && typeof dbObj === 'object') {
    const dbCount = Object.keys(dbObj).filter((k) => isUnitAllowedForSchool(k)).length;
    if (dbCount > 0) return dbCount;
  }
  return Math.max(1, CANONICAL_COURSES.filter((c) => isUnitAllowedForSchool(c.id) && isUnitPresentInCatalogue(c.id)).length);
}

function countExploredTopicsLocal() {
  const seen = new Set();
  getPinnedUnits().forEach((id) => seen.add(id));
  const last = getLastVisitedLesson();
  if (last && last.unitId) seen.add(last.unitId);
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('hh_last_lesson_')) {
        const u = normalizeUnitId(k.slice('hh_last_lesson_'.length));
        if (u && isValidUnitId(u)) seen.add(u);
      }
    }
  } catch (e) {}
  return seen.size;
}

export function toggleUnitPinInline(unitId) {
  const cleanId = normalizeUnitId(unitId);
  if (!cleanId || !isValidUnitId(cleanId)) return false;
  const current = getPinnedUnits();
  const isAlreadyPinned = current.includes(cleanId);
  let next;
  if (isAlreadyPinned) {
    next = current.filter((id) => id !== cleanId);
  } else {
    if (current.length >= MAX_PINNED_UNITS) {
      showMobileShellToast(`You can save up to ${MAX_PINNED_UNITS} courses (click Manage to edit).`);
      return false;
    }
    next = [...current, cleanId];
  }
  try {
    if (next.length > 0) {
      localStorage.setItem(STORAGE_PINNED_UNITS, JSON.stringify(next));
      // Keep the browse grid visible during inline saving so clicking Save never ambushes the user!
      showAllCoursesExpanded = true;
    } else {
      localStorage.removeItem(STORAGE_PINNED_UNITS);
      showAllCoursesExpanded = true;
    }
  } catch (e) {}

  const nextPinned = !isAlreadyPinned;
  const courseTitle =
    COURSE_MAP.get(cleanId)?.title?.split('(')[0]?.trim() ||
    (typeof window !== 'undefined' && window.db?.[cleanId]?.title) ||
    'Course';

  syncPinButtonsInDom(cleanId, nextPinned, courseTitle);

  if (typeof document !== 'undefined') {
    const utilCntEl = document.getElementById('hh-util-pin-count');
    if (utilCntEl) {
      utilCntEl.innerHTML =
        next.length > 0
          ? `<span class="lbl-desk">Choose My Courses (${next.length})</span><span class="lbl-mob">Choose (${next.length})</span>`
          : `<span class="lbl-desk">Choose My Courses</span><span class="lbl-mob">Choose Courses</span>`;
    }
    if (document.querySelector('.homepage-dashboard-container')) {
      refreshDashboardPersonalShelves();
    }
  }

  if (typeof window !== 'undefined' && typeof window.refreshSidebarUnits === 'function') {
    window.refreshSidebarUnits();
  }
  syncMobileBottomNavActiveState();
  showMobileShellToast(
    nextPinned
      ? `Saved "${courseTitle}" to My Courses`
      : `Removed "${courseTitle}" from My Courses`,
  );
  return nextPinned;
}

function getSavedOfflineUnitsSet() {
  try {
    const raw = localStorage.getItem(STORAGE_OFFLINE_UNITS);
    const arr = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(arr) ? arr : []);
  } catch (e) {
    return new Set();
  }
}

function markUnitSavedOfflineLocal(unitId) {
  try {
    const set = getSavedOfflineUnitsSet();
    set.add(unitId);
    localStorage.setItem(STORAGE_OFFLINE_UNITS, JSON.stringify([...set]));
  } catch (e) {}
}

export function getLastVisitedLesson() {
  try {
    const raw = localStorage.getItem(STORAGE_LAST_LESSON);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      !parsed ||
      !parsed.unitId ||
      !isValidUnitId(parsed.unitId) ||
      typeof parsed.lessonIndex !== 'number' ||
      parsed.lessonIndex < 0
    ) {
      return null;
    }
    return parsed;
  } catch (e) {
    return null;
  }
}

export function recordLastVisitedLesson({
  unitId,
  unitTitle = '',
  lessonIndex = 0,
  lessonId = '',
  lessonTitle = '',
} = {}) {
  const normUnitId = normalizeUnitId(unitId);
  if (!normUnitId || typeof lessonIndex !== 'number' || lessonIndex < 0) return null;

  const catalogMeta = COURSE_MAP.get(normUnitId);
  const unitData =
    (state.selectedUnitId === normUnitId && state.activeUnitData) ||
    (typeof window !== 'undefined' &&
      window.currentUnitId === normUnitId &&
      window.currentUnitData) ||
    (state.db && state.db[normUnitId] && (state.db[normUnitId].data || state.db[normUnitId])) ||
    {};

  const lessons = Array.isArray(unitData.lessons) ? unitData.lessons : [];
  const lessonObj = lessons[lessonIndex] || {};

  const resolvedUnitTitle =
    unitTitle ||
    catalogMeta?.title ||
    (unitData.title ? String(unitData.title).replace(/^(?:Paper \d+:?|KS3:?|KS2:?|GCSE[^:]*:?)\s*/i, '').trim() : normUnitId);

  const resolvedLessonTitle =
    lessonTitle || lessonObj.title || `Lesson ${lessonIndex + 1}`;

  const payload = {
    unitId: normUnitId,
    unitTitle: resolvedUnitTitle,
    lessonIndex,
    lessonId: lessonId || lessonObj.id || `lesson_${lessonIndex + 1}`,
    lessonTitle: resolvedLessonTitle,
    ts: Date.now(),
  };

  try {
    localStorage.setItem(STORAGE_LAST_LESSON, JSON.stringify(payload));
    localStorage.setItem(`hh_last_lesson_${normUnitId}`, String(lessonIndex));
  } catch (e) {}
  recordRecentUnit(normUnitId, { lessonIndex });

  syncMobileBottomNavActiveState();
  return payload;
}

export function getDueWeakSpotSummary() {
  const now = Date.now();
  let masteryMap = state.mastery;
  if (!masteryMap || Object.keys(masteryMap).length === 0) {
    try {
      const stored = localStorage.getItem('history_mastery');
      masteryMap = stored ? JSON.parse(stored) : {};
    } catch (e) {
      masteryMap = {};
    }
  }

  const dueIds = new Set();
  const unitTallies = new Map();

  const bumpUnit = (rawUnit) => {
    const norm = normalizeUnitId(rawUnit);
    if (norm && isValidUnitId(norm)) {
      unitTallies.set(norm, (unitTallies.get(norm) || 0) + 1);
    }
  };

  Object.entries(masteryMap || {}).forEach(([qId, entry]) => {
    if (!entry || typeof entry !== 'object') return;
    const isBoxOne = entry.leitnerBox === 1;
    const isReviewDue = typeof entry.nextReview === 'number' && entry.nextReview <= now;
    if (isBoxOne || isReviewDue) {
      dueIds.add(qId);
      if (qId.includes('__')) {
        bumpUnit(qId.split('__')[0]);
      }
    }
  });

  const weakList = getWeakSpots();
  weakList.forEach((ws) => {
    if (ws && ws.id && !dueIds.has(ws.id)) {
      dueIds.add(ws.id);
    }
    if (ws && ws.unitId) {
      bumpUnit(ws.unitId);
    }
  });

  let topUnitId = null;
  let topCount = 0;
  unitTallies.forEach((count, uId) => {
    if (count > topCount) {
      topCount = count;
      topUnitId = uId;
    }
  });

  return {
    dueCount: dueIds.size,
    dueIds,
    topUnitId,
  };
}

export function resolveBestTargetUnitId() {
  const current =
    state.selectedUnitId ||
    (typeof window !== 'undefined' && window.currentUnitId) ||
    '';
  if (current && isValidUnitId(current)) return current;
  const last = getLastVisitedLesson();
  if (last && last.unitId && isValidUnitId(last.unitId)) return last.unitId;
  const pinned = getPinnedUnits();
  if (pinned.length > 0) return pinned[0];
  const recent = getRecentUnits(1);
  if (recent.length > 0) return recent[0].unitId;
  return '';
}

export function resolveBestGcseTargetUnitId({ allowFallback = false } = {}) {
  const current =
    state.selectedUnitId ||
    (typeof window !== 'undefined' && window.currentUnitId) ||
    '';
  if (current && isGcseCourseId(current) && isUnitAllowedForSchool(current)) return normalizeUnitId(current);
  const last = getLastVisitedLesson();
  if (last && last.unitId && isGcseCourseId(last.unitId) && isUnitAllowedForSchool(last.unitId)) {
    return normalizeUnitId(last.unitId);
  }
  const pinnedGcse = getPinnedUnits().find((id) => isGcseCourseId(id));
  if (pinnedGcse) return pinnedGcse;
  const recentGcse = getRecentUnits(6).find((r) => isGcseCourseId(r.unitId));
  if (recentGcse) return recentGcse.unitId;
  if (!allowFallback) return '';
  const firstAllowedGcse = CANONICAL_COURSES.find((c) => c.group === 'gcse' && isUnitAllowedForSchool(c.id) && isUnitPresentInCatalogue(c.id));
  return firstAllowedGcse ? firstAllowedGcse.id : '';
}

function shouldShowMobileExamTab() {
  if (isKs2ActiveContext()) return false;
  const curId =
    state.selectedUnitId ||
    (typeof window !== 'undefined' && window.currentUnitId) ||
    '';
  if (String(curId).toLowerCase().startsWith('ks1_')) return false;
  const hasAnyAllowedGcse = CANONICAL_COURSES.some((c) => c.group === 'gcse' && isUnitAllowedForSchool(c.id) && isUnitPresentInCatalogue(c.id));
  if (!hasAnyAllowedGcse) return false;
  if (curId && isGcseCourseId(curId)) return true;
  const pinned = getPinnedUnits();
  if (pinned.length === 0) return true; // Default 5-tab GCSE layout for cold / unpinned visitors
  return pinned.some((id) => isGcseCourseId(id));
}

function readLocalGamificationSnapshot() {
  try {
    if (typeof window !== 'undefined' && typeof window.hhGetGamificationSummary === 'function') {
      return window.hhGetGamificationSummary();
    }
    const raw = localStorage.getItem('hh_gamification_v1');
    if (raw) {
      const p = JSON.parse(raw);
      if (p && typeof p === 'object') {
        const xp = Math.max(0, Number(p.xp) || 0);
        const streak = Math.max(0, Number(p.streak) || 0);
        const rank =
          xp >= 2000
            ? 'Grade 9 Scholar'
            : xp >= 1000
              ? 'Spec Master'
              : xp >= 450
                ? 'Junior Historian'
                : xp >= 150
                  ? 'Archivist'
                  : 'History Novice';
        return { xp, streak, rank, freezes: Number(p.freezes) || 0 };
      }
    }
    const legacyRaw = localStorage.getItem('hh_revision_streak_v1');
    if (legacyRaw) {
      const lp = JSON.parse(legacyRaw);
      return { xp: 0, streak: Math.max(0, Number(lp?.streak) || 0), rank: 'History Novice', freezes: 0 };
    }
  } catch (e) {}
  return { xp: 0, streak: 0, rank: 'History Novice', freezes: 0 };
}

function isStandaloneDisplayMode() {
  if (typeof window === 'undefined') return false;
  return Boolean(
    window.navigator.standalone === true ||
      (window.matchMedia &&
        (window.matchMedia('(display-mode: standalone)').matches ||
          window.matchMedia('(display-mode: minimal-ui)').matches)),
  );
}

function isMobileOrTabletInstallTarget() {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const isMobileOrTabletUa =
    /Android|iPhone|iPad|iPod|Mobile|Tablet/i.test(ua) ||
    (navigator.platform === 'MacIntel' && Number(navigator.maxTouchPoints || 0) > 1);
  const isCoarsePointer =
    Boolean(window.matchMedia && window.matchMedia('(pointer: coarse)').matches) &&
    window.innerWidth < 1100;
  return isMobileOrTabletUa || isCoarsePointer;
}

function getIosInstallState() {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return null;
  if (isStandaloneDisplayMode()) return null;
  const ua = navigator.userAgent || '';
  const isIosDevice =
    /iPhone|iPad|iPod/i.test(ua) ||
    (navigator.platform === 'MacIntel' && Number(navigator.maxTouchPoints || 0) > 1);
  if (!isIosDevice) return null;

  const isThirdPartyOrInApp =
    /CriOS|FxiOS|EdgiOS|OPiOS|GSA\/|FBAN|FBAV|Instagram|Line\/|MicroMessenger|Snapchat|WhatsApp|Teams|DuckDuckGo|YaBrowser|wv\b/i.test(
      ua,
    );
  const hasSafariToken = /Safari\//i.test(ua) && /Version\//i.test(ua);
  return !isThirdPartyOrInApp && hasSafariToken ? 'safari' : 'non-safari';
}

function isInstallBannerDismissed() {
  try {
    return localStorage.getItem(STORAGE_INSTALL_DISMISSED) === '1';
  } catch (e) {
    return false;
  }
}

export function dismissInstallBanner() {
  try {
    localStorage.setItem(STORAGE_INSTALL_DISMISSED, '1');
  } catch (e) {}
  const el = document.getElementById('hh-install-banner');
  if (el) el.remove();
}

export function syncSidebarInstallButton() {
  if (typeof document === 'undefined') return;
  const btn = document.getElementById('nav-sidebar-install-app');
  if (!btn) return;
  const installable =
    isMobileOrTabletInstallTarget() &&
    !isStandaloneDisplayMode() &&
    (Boolean(deferredInstallPrompt) || Boolean(getIosInstallState()));
  btn.style.display = installable ? 'flex' : 'none';
}

function injectDesktopStandaloneNav() {
  if (typeof document === 'undefined' || !isStandaloneDisplayMode()) return;
  if (document.getElementById('hh-desktop-pwa-nav')) return;

  const nav = document.createElement('div');
  nav.id = 'hh-desktop-pwa-nav';
  nav.className = 'hh-desktop-pwa-nav no-print';
  nav.setAttribute('role', 'navigation');
  nav.setAttribute('aria-label', 'Desktop app navigation');
  nav.innerHTML = `
    <button type="button" class="hh-dpwa-btn" data-dpwa-action="back" title="Back" aria-label="Go back">
      <i class="fa-solid fa-arrow-left"></i>
    </button>
    <button type="button" class="hh-dpwa-btn" data-dpwa-action="forward" title="Forward" aria-label="Go forward">
      <i class="fa-solid fa-arrow-right"></i>
    </button>
    <button type="button" class="hh-dpwa-btn" data-dpwa-action="reload" title="Reload page" aria-label="Reload page">
      <i class="fa-solid fa-rotate-right"></i>
    </button>
    <span class="hh-dpwa-sep" aria-hidden="true"></span>
    <button type="button" class="hh-dpwa-btn" data-dpwa-action="copy-link" title="Copy page link to open in a browser tab" aria-label="Copy page link">
      <i class="fa-solid fa-link"></i>
    </button>
  `;

  nav.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-dpwa-action]');
    if (!btn) return;
    const action = btn.getAttribute('data-dpwa-action');
    if (action === 'back') {
      window.history.back();
    } else if (action === 'forward') {
      window.history.forward();
    } else if (action === 'reload') {
      window.location.reload();
    } else if (action === 'copy-link') {
      const url = window.location.href;
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard
          .writeText(url)
          .then(() => showMobileShellToast('Link copied — paste into any browser tab'))
          .catch(() => showMobileShellToast('Could not copy link'));
      } else {
        showMobileShellToast('Could not copy link');
      }
    }
  });

  document.body.appendChild(nav);
}

export async function triggerAppInstall() {
  if (!deferredInstallPrompt) {
    if (getIosInstallState()) {
      showMobileShellToast('iPhone/iPad: Tap Share in Safari → Add to Home Screen');
    }
    return;
  }
  try {
    deferredInstallPrompt.prompt();
    const choice = await deferredInstallPrompt.userChoice;
    if (choice && choice.outcome === 'accepted') {
      deferredInstallPrompt = null;
      dismissInstallBanner();
      syncSidebarInstallButton();
      showMobileShellToast('App installed on your home screen!');
    }
  } catch (e) {}
}

/**
 * Offline Unit Pre-Save + Lazy Interactive Chunk Pre-Warm (Quiz Arena, Exam Trainer, Arcade)
 */
export async function saveUnitOffline(unitId, btnEl = null) {
  const cleanId = normalizeUnitId(unitId);
  if (!cleanId || !isValidUnitId(cleanId)) return false;

  if (btnEl) {
    btnEl.disabled = true;
    btnEl.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> <span>Saving...</span>';
  }

  let swSucceeded = false;

  try {
    // Pre-warm lazy JS chunks so Lessons, Quiz, Exam, Arcade & Timelines work 100% offline on the bus
    await Promise.allSettled([
      import('./mobile_quiz_arena.js'),
      import('./mobile_exam_trainer.js'),
      import('./arcade_zone.js'),
      import('./universal_living_timeline.js'),
      import('./engine/lesson_renderer.js'),
    ]);

    if (
      typeof navigator !== 'undefined' &&
      'serviceWorker' in navigator &&
      navigator.serviceWorker.controller
    ) {
      swSucceeded = await new Promise((resolve) => {
        const timer = setTimeout(() => {
          pendingOfflineResolvers.delete(cleanId);
          resolve(false);
        }, 6500);
        pendingOfflineResolvers.set(cleanId, (ok) => {
          clearTimeout(timer);
          resolve(Boolean(ok));
        });
        navigator.serviceWorker.controller.postMessage({
          type: 'SAVE_UNIT_OFFLINE',
          unitId: cleanId,
        });
      });
    }

    if (!swSucceeded) {
      await ensureUnitLoaded(cleanId);
      if (typeof window !== 'undefined' && 'caches' in window) {
        const cache = await window.caches.open(DYNAMIC_CACHE_FALLBACK);
        const urls = [
          `/data/${cleanId}.json`,
          `/data/timelines/${cleanId}.json`,
          `/data/mindmaps/${cleanId}.json`,
          '/data/database_index.json',
        ];
        await Promise.allSettled(
          urls.map(async (u) => {
            const res = await fetch(u, { cache: 'no-cache' });
            if (res.ok) await cache.put(u, res.clone());
          }),
        );
      }
      swSucceeded = true;
    }
  } catch (err) {
    console.warn('[OfflineSave] Unit cache warning:', err);
  }

  if (swSucceeded) {
    markUnitSavedOfflineLocal(cleanId);
    if (btnEl) {
      btnEl.disabled = false;
      btnEl.classList.add('is-saved');
      btnEl.innerHTML = '<i class="fa-solid fa-check"></i> <span>Saved Offline</span>';
    }
    const courseTitle = COURSE_MAP.get(cleanId)?.title || cleanId;
    showMobileShellToast(
      `Saved "${courseTitle.split('(')[0].trim()}" lessons, quizzes & exam trainer offline!`,
    );
    return true;
  }

  if (btnEl) {
    btnEl.disabled = false;
    btnEl.innerHTML = '<i class="fa-solid fa-download"></i> <span>Save Offline</span>';
  }
  showMobileShellToast('Check connection and try saving offline again.');
  return false;
}

/**
 * 1-Tap Dark / Light Mode Toggle for Mobile Pupil Header
 */
export function toggleMobileDarkMode() {
  if (typeof document === 'undefined') return;
  const current = document.documentElement.getAttribute('data-theme') || state.theme || 'primary';
  const next = current === 'space' ? 'primary' : 'space';
  state.theme = next;
  document.documentElement.setAttribute('data-theme', next);
  try {
    localStorage.setItem('history_theme', next);
  } catch (e) {}
  syncMobileDarkToggleIcon();
}

function syncMobileDarkToggleIcon() {
  if (typeof document === 'undefined') return;
  const icon = document.getElementById('hh-mobile-dark-icon');
  const btn = document.getElementById('btn-mobile-dark-toggle');
  if (!icon || !btn) return;
  const isDark = document.documentElement.getAttribute('data-theme') === 'space';
  icon.className = isDark ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
  btn.title = isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode';
}

// Solemn memorial exhibits stay accessible inside their dedicated unit museum rooms,
// never in casual daily homepage rotation.
const SOLEMN_MUSEUM_SPOTLIGHT_IDS = new Set([
  'shoah_01',
  'shoah_02',
  'shoah_03',
  'shoah_04',
  'shoah_05',
  'shoah_06',
  'iww2_06',
  'wng_06',
  'ks2lhd_05',
]);

const museumSpotlightIdxByScope = { std: null, ks2: null };

function getMuseumSpotlightPool(ks2Only = false) {
  if (!_spotlightMetaCache) {
    ensureSpotlightMetaLoaded(ks2Only);
    return { pool: [], unitCount: 0 };
  }
  const MUSEUM_SPOTLIGHT_UNITS = _spotlightMetaCache.units;
  const MUSEUM_SPOTLIGHT_META = _spotlightMetaCache.meta;
  const unitCols = [];
  for (const col of MUSEUM_SPOTLIGHT_UNITS) {
    const uid = col.unitId;
    if (!uid) continue;
    if (ks2Only && !String(uid).startsWith('ks2_')) continue;
    if (!isUnitAllowedForSchool(uid)) continue;
    if (!Array.isArray(col.exhibits) || col.exhibits.length === 0) continue;
    const eligible = col.exhibits.filter(
      (ex) => ex && ex.id && ex.image && !SOLEMN_MUSEUM_SPOTLIGHT_IDS.has(ex.id),
    );
    if (eligible.length > 0) {
      unitCols.push({ unitId: uid, title: col.title || uid, unitTitle: col.title || uid, exhibits: eligible });
    }
  }
  // Round-robin interleave across units so consecutive clicks span eras and themes
  const maxSlots = unitCols.reduce((acc, c) => Math.max(acc, c.exhibits.length), 0);
  const pool = [];
  for (let slot = 0; slot < maxSlots; slot++) {
    for (const col of unitCols) {
      const ex = col.exhibits[slot];
      if (!ex) continue;
      pool.push({
        id: ex.id,
        unitId: col.unitId,
        unitTitle: getShortUnitTitle(col.unitId, col.title || col.unitId),
        name: ex.name || 'Historical Object',
        date: ex.date || '',
        image: ex.image,
        hook: String(MUSEUM_SPOTLIGHT_META[ex.id]?.hook || ex.hook || '').trim(),
      });
    }
  }
  return { pool, unitCount: unitCols.length };
}

export function renderHomepageMuseumSpotlightHtml({ ks2Only = false } = {}) {
  const scopeKey = ks2Only ? 'ks2' : 'std';
  const { pool, unitCount } = getMuseumSpotlightPool(ks2Only);
  if (!pool.length) {
    const museumTotalObjects = MUSEUM_TOTAL_EXHIBIT_COUNT;
    const museumTotalUnits = MUSEUM_TOTAL_UNIT_COUNT;
    return `
      <div class="hh-rail-card hh-rail-progress" id="hh-rail-progress" data-ks2-only="${ks2Only ? '1' : '0'}">
        <div class="hh-rail-card-head">
          <span class="hh-rail-eyebrow">
            <i class="fa-solid fa-landmark" style="color:#b45309;"></i>
            <span>The Museum</span>
          </span>
          <span class="hh-rail-badge" id="hh-rail-museum-count">${museumTotalObjects} objects</span>
        </div>
        <div class="hh-rail-progress-metric">
          <strong>The Material Archive</strong>
          <span>Inspect real historical objects, tailored stories &amp; Audio Close-Looks across ${museumTotalUnits} units.</span>
        </div>
        <div class="hh-rail-mini-actions">
          <button type="button" class="hh-rail-link-btn hh-rail-link-primary" onclick="window.hhOpenMuseumCabinet && window.hhOpenMuseumCabinet({ unitId: 'ALL' })">
            <i class="fa-solid fa-landmark"></i> Open Museum
          </button>
        </div>
      </div>
    `;
  }

  if (museumSpotlightIdxByScope[scopeKey] === null) {
    museumSpotlightIdxByScope[scopeKey] = Math.floor(Date.now() / 86400000) % pool.length;
  }
  const safeIdx = ((museumSpotlightIdxByScope[scopeKey] % pool.length) + pool.length) % pool.length;
  const item = pool[safeIdx];
  const rawImg = String(item.image || '').trim();
  const imgUrl = getAssetUrl(rawImg.startsWith('/') ? rawImg : `/${rawImg}`);
  const safeId = escapeHtml(item.id);
  const safeUnitId = escapeHtml(item.unitId);
  const safeName = escapeHtml(item.name);
  const safeDate = escapeHtml(item.date);
  const safeHook = escapeHtml(item.hook);
  const safeUnitTitle = escapeHtml(item.unitTitle);

  return `
    <div class="hh-rail-card hh-rail-progress hh-rail-museum-spot" id="hh-rail-progress" data-ks2-only="${ks2Only ? '1' : '0'}" data-exhibit-id="${safeId}">
      <div class="hh-mus-spot-head">
        <span class="hh-mus-spot-eyebrow">
          <i class="fa-solid fa-landmark" aria-hidden="true"></i>
          <span>Today&rsquo;s Object</span>
        </span>
        <div class="hh-mus-spot-nav">
          <span class="hh-mus-spot-counter">${safeIdx + 1} / ${pool.length}</span>
          <button type="button" class="hh-mus-spot-nav-btn" onclick="window.hhCycleMuseumSpotlight && window.hhCycleMuseumSpotlight(-1)" aria-label="Previous object" title="Previous object">&lsaquo;</button>
          <button type="button" class="hh-mus-spot-nav-btn" onclick="window.hhCycleMuseumSpotlight && window.hhCycleMuseumSpotlight(1)" aria-label="Next object" title="Next object">&rsaquo;</button>
        </div>
      </div>
      <div class="hh-mus-spot-main">
        <button type="button" class="hh-mus-spot-thumb" onclick="window.hhOpenMuseumExhibit && window.hhOpenMuseumExhibit({ exhibitId: '${safeId}', unitId: '${safeUnitId}' })" title="Inspect ${safeName} (${safeUnitTitle})">
          <img src="${escapeHtml(imgUrl)}" alt="${safeName}" width="240" height="88" loading="eager" decoding="async" />
        </button>
        <div class="hh-mus-spot-body">
          <div class="hh-mus-spot-context">
            <span class="hh-mus-spot-unit">${safeUnitTitle}</span>${safeDate ? ` <span class="hh-mus-spot-sep" aria-hidden="true">&middot;</span> <span class="hh-mus-spot-date">${safeDate}</span>` : ''}
          </div>
          <div class="hh-mus-spot-title" title="${safeName}${safeDate ? ` (${safeDate})` : ''}">
            ${safeName}
          </div>
          ${safeHook ? `<div class="hh-mus-spot-hook">${safeHook}</div>` : ''}
        </div>
      </div>
      <div class="hh-mus-spot-actions">
        <button type="button" class="hh-mus-spot-btn-inspect" onclick="window.hhOpenMuseumExhibit && window.hhOpenMuseumExhibit({ exhibitId: '${safeId}', unitId: '${safeUnitId}' })">
          <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
          <span>Inspect</span>
        </button>
        <button type="button" class="hh-mus-spot-btn-all" onclick="window.hhOpenMuseumCabinet && window.hhOpenMuseumCabinet({ unitId: 'ALL' })" title="Open The Material Archive (${pool.length} objects across ${unitCount} units)">
          <span>The Museum</span>
          <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
        </button>
      </div>
    </div>
  `;
}

export function cycleHomepageMuseumSpotlight(delta = 1) {
  const el = typeof document !== 'undefined' ? document.getElementById('hh-rail-progress') : null;
  if (!el) return;
  const ks2Only = el.dataset.ks2Only === '1';
  const scopeKey = ks2Only ? 'ks2' : 'std';
  const { pool } = getMuseumSpotlightPool(ks2Only);
  if (!pool.length) return;
  const cur =
    museumSpotlightIdxByScope[scopeKey] !== null
      ? museumSpotlightIdxByScope[scopeKey]
      : Math.floor(Date.now() / 86400000) % pool.length;
  museumSpotlightIdxByScope[scopeKey] = (((cur + Number(delta || 1)) % pool.length) + pool.length) % pool.length;
  el.outerHTML = renderHomepageMuseumSpotlightHtml({ ks2Only });
}

export function syncHomepageMuseumSpotlightScope(ks2Only = false) {
  const el = typeof document !== 'undefined' ? document.getElementById('hh-rail-progress') : null;
  if (!el) return;
  const targetFlag = ks2Only ? '1' : '0';
  if (el.dataset.ks2Only === targetFlag && el.classList.contains('hh-rail-museum-spot')) return;
  el.outerHTML = renderHomepageMuseumSpotlightHtml({ ks2Only: Boolean(ks2Only) });
}

/**
 * Wave 4: Composable Dual-State Home Dashboard Chrome Builder (Cold vs Returning + Right Rail + KS2 Safeguards)
 */
export function buildDashboardChromeParts(units = [], { isLockedKs2 = false, activeFilter = '' } = {}) {
  applyUrlDeepLinkPins();

  const pinnedIds = getPinnedUnits();
  const lastLesson = getLastVisitedLesson();
  const recentUnits = getRecentUnits(4);
  const weakSummary = getDueWeakSpotSummary();
  const savedOfflineSet = getSavedOfflineUnitsSet();
  const gStats = readLocalGamificationSnapshot();
  const showExamQuickChip = !isLockedKs2 && shouldShowMobileExamTab();
  const bestGcseUnit = resolveBestGcseTargetUnitId({ allowFallback: false });
  const bestQuizUnit = resolveBestTargetUnitId();
  const totalCourses = getAllowedCatalogueCount(units);
  const exploredCount = countExploredTopicsLocal();
  const effectiveFilter = String(activeFilter || getSavedDashFilterRaw() || 'all').toLowerCase();
  const hasSavedStage = Boolean(effectiveFilter && effectiveFilter !== 'all');
  const hasTeacherClassesActive = (() => {
    if (
      typeof document === 'undefined' ||
      !document.body?.classList?.contains('staff-mode-active')
    ) {
      return false;
    }
    try {
      const raw = localStorage.getItem('hh_teacher_class_bookmarks_v1');
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) && parsed.length > 0;
    } catch {
      return false;
    }
  })();
  const isReturning = pinnedIds.length > 0 || Boolean(lastLesson) || recentUnits.length > 0;
  const isKs2OnlyPinned =
    pinnedIds.length > 0 &&
    pinnedIds.every((id) => String(id).startsWith('ks2_') || String(id).startsWith('ks1_'));

  const unitLookup = new Map();
  if (Array.isArray(units)) {
    units.forEach((u) => {
      if (u && u.id) unitLookup.set(u.id, u);
    });
  }

  const iosInstallState = !isInstallBannerDismissed() ? getIosInstallState() : null;
  const showIosInstall = Boolean(iosInstallState);
  const showAndroidInstall =
    isMobileOrTabletInstallTarget() &&
    !isInstallBannerDismissed() &&
    Boolean(deferredInstallPrompt) &&
    !isStandaloneDisplayMode();

  const edexcelCount = units.filter((u) =>
    ['crime_punishment', 'edexcel_medicine', 'migrants_britain', 'warfare_british_society', 'anglo_saxon_norman', 'richard_and_john', 'henry_viii_ministers', 'eee', 'spain_new_world', 'british_america', 'american_west', 'gcse_cold_war', 'cme_new', 'weimar_nazi_germany', 'russia_soviet_union', 'maos_china', 'usa'].includes(u.id),
  ).length;
  const aqaCount = units.filter((u) => String(u.id || '').startsWith('aqa_')).length;
  const ocrCount = units.filter((u) => String(u.id || '').startsWith('ocr_')).length;
  const cieCount = units.filter((u) => String(u.id || '').startsWith('cie_')).length;
  const igcseEdexcelCount = units.filter((u) => String(u.id || '').startsWith('igcse_edexcel_')).length;
  const gcseTotalCount = edexcelCount + aqaCount + ocrCount + cieCount + igcseEdexcelCount;
  const hasAnyGcse = gcseTotalCount > 0;
  const ks3Count = units.filter((u) => !String(u.id || '').startsWith('ks1_') && !String(u.id || '').startsWith('ks2_') && COURSE_MAP.get(u.id)?.group === 'ks3').length;
  const ks2Count = units.filter((u) => String(u.id || '').startsWith('ks2_')).length;
  const ks1Count = units.filter((u) => String(u.id || '').startsWith('ks1_')).length;
  const hasKs3 = ks3Count > 0;
  const hasKs2 = ks2Count > 0;
  const hasKs1 = ks1Count > 0;

  // Band 0 (Cold Visitors Only): Friendly 2-click Stage → Exam Board starter card
  let coldStarterInnerHtml = '';
  if (
    !isLockedKs2 &&
    !hasTeacherClassesActive &&
    pinnedIds.length === 0 &&
    !lastLesson &&
    recentUnits.length === 0
  ) {
    if (!hasSavedStage) {
      const stageBtns = [
        hasAnyGcse
          ? `<button type="button" class="hh-starter-stage-btn" data-starter-stage="gcse" onclick="window.hhPickStarterStage && window.hhPickStarterStage('gcse', this)">
              <span class="hh-starter-stage-top">
                <span class="hh-starter-stage-title">GCSE &amp; IGCSE</span>
                <span class="hh-starter-stage-cnt">${gcseTotalCount}</span>
              </span>
              <span class="hh-starter-stage-sub">Edexcel &middot; AQA &middot; OCR &middot; CIE</span>
            </button>`
          : '',
        hasKs3
          ? `<button type="button" class="hh-starter-stage-btn" data-starter-stage="ks3" onclick="window.hhPickStarterStage && window.hhPickStarterStage('ks3', this)">
              <span class="hh-starter-stage-top">
                <span class="hh-starter-stage-title">Key Stage 3</span>
                <span class="hh-starter-stage-cnt">${ks3Count}</span>
              </span>
              <span class="hh-starter-stage-sub">Years 7&ndash;9</span>
            </button>`
          : '',
        hasKs2
          ? `<button type="button" class="hh-starter-stage-btn" data-starter-stage="ks2" onclick="window.hhPickStarterStage && window.hhPickStarterStage('ks2', this)">
              <span class="hh-starter-stage-top">
                <span class="hh-starter-stage-title">Key Stage 2</span>
                <span class="hh-starter-stage-cnt">${ks2Count}</span>
              </span>
              <span class="hh-starter-stage-sub">Ages 7&ndash;11</span>
            </button>`
          : '',
        hasKs1
          ? `<button type="button" class="hh-starter-stage-btn" data-starter-stage="ks1" onclick="window.hhPickStarterStage && window.hhPickStarterStage('ks1', this)">
              <span class="hh-starter-stage-top">
                <span class="hh-starter-stage-title">Key Stage 1</span>
                <span class="hh-starter-stage-cnt">${ks1Count}</span>
              </span>
              <span class="hh-starter-stage-sub">Ages 5&ndash;7</span>
            </button>`
          : '',
      ]
        .filter(Boolean)
        .join('');

      const boardBtns = [
        edexcelCount > 0
          ? `<button type="button" class="hh-starter-board-btn is-edexcel" onclick="window.hhPickStarterStage && window.hhPickStarterStage('gcse-edexcel', this)">
              <strong>Edexcel 1HI0</strong><span>${edexcelCount} units</span>
            </button>`
          : '',
        aqaCount > 0
          ? `<button type="button" class="hh-starter-board-btn is-aqa" onclick="window.hhPickStarterStage && window.hhPickStarterStage('aqa-gcse', this)">
              <strong>AQA 8145</strong><span>${aqaCount} units</span>
            </button>`
          : '',
        ocrCount > 0
          ? `<button type="button" class="hh-starter-board-btn is-ocr" onclick="window.hhPickStarterStage && window.hhPickStarterStage('ocr-ancient', this)">
              <strong>OCR J198 Ancient</strong><span>${ocrCount} units</span>
            </button>`
          : '',
        cieCount > 0
          ? `<button type="button" class="hh-starter-board-btn is-cie" onclick="window.hhPickStarterStage && window.hhPickStarterStage('cie-igcse', this)">
              <strong>Cambridge IGCSE</strong><span>${cieCount} units</span>
            </button>`
          : '',
        igcseEdexcelCount > 0
          ? `<button type="button" class="hh-starter-board-btn is-igcse-edexcel" onclick="window.hhPickStarterStage && window.hhPickStarterStage('igcse-edexcel', this)">
              <strong>Edexcel 4HI1</strong><span>${igcseEdexcelCount} units</span>
            </button>`
          : '',
        `<button type="button" class="hh-starter-board-btn is-search" onclick="window.openKeywordSearch && window.openKeywordSearch()">
          <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
          <span>Not sure? Search topic</span>
        </button>`,
      ]
        .filter(Boolean)
        .join('');

      coldStarterInnerHtml = `
        <section class="hh-cold-starter-card no-print" id="hh-cold-starter-card" aria-labelledby="hh-starter-heading">
          <div class="hh-starter-head">
            <div class="hh-starter-copy">
              <h1 class="hh-starter-heading" id="hh-starter-heading">Find your History course</h1>
              <p class="hh-starter-sub">Interactive History lessons, studio audio &amp; exam revision &mdash; no login required.</p>
            </div>
            <button type="button" class="hh-util-btn primary hh-starter-choose-btn" onclick="window.hhOpenPinUnitsModal && window.hhOpenPinUnitsModal()" title="Pick exact courses to save on this device">
              <i class="fa-solid fa-sliders" aria-hidden="true"></i>
              <span id="hh-util-pin-count">Choose My Courses</span>
            </button>
          </div>
          <div class="hh-starter-stage-grid" role="group" aria-label="Choose your Key Stage">
            ${stageBtns}
          </div>
          <div class="hh-starter-boards-row" id="hh-starter-gcse-boards" hidden>
            <span class="hh-starter-boards-label">Step 2 &mdash; Pick your exam board:</span>
            <div class="hh-starter-boards-list">
              ${boardBtns}
            </div>
          </div>
        </section>
      `;
    } else {
      const stageLabel = getStageLabelForFilter(effectiveFilter);
      coldStarterInnerHtml = `
        <div class="hh-cold-stage-banner no-print" id="hh-cold-stage-banner">
          <div class="hh-csb-copy">
            <i class="fa-solid fa-circle-check" style="color:#2563eb;" aria-hidden="true"></i>
            <span>Showing <strong>${escapeHtml(stageLabel)}</strong> &mdash; save your exact courses for 1-click access.</span>
          </div>
          <div class="hh-csb-actions">
            <button type="button" class="hh-util-btn primary" onclick="window.hhOpenPinUnitsModal && window.hhOpenPinUnitsModal()">
              <i class="fa-solid fa-thumbtack" aria-hidden="true"></i>
              <span id="hh-util-pin-count">Choose My Courses</span>
            </button>
            <button type="button" class="hh-util-btn" onclick="window.hhPickStarterStage && window.hhPickStarterStage('all', this)">
              Change Stage
            </button>
          </div>
        </div>
      `;
    }
  }
  const coldStarterHtml = !isLockedKs2 ? `<div id="hh-cold-starter-slot">${coldStarterInnerHtml}</div>` : '';

  // Band 1: Slim Utility Strip (kept visible whenever pinnedIds.length === 0 on desktop too!)
  const museumUtilTarget = 'ALL';
  const museumUtilLabel = 'Museum';
  const utilityStripHtml = isReturning
    ? `
      <div class="hh-dash-utility-strip is-returning no-print">
        <div class="hh-util-left">
          <span class="hh-util-pill streak">
            <span class="hh-util-streak-std"><i class="fa-solid fa-fire"></i> ${gStats.streak > 0 ? `${gStats.streak}d Streak` : 'Start Streak'}</span>
            <span class="hh-util-streak-ks2"><i class="fa-solid fa-star"></i> ${exploredCount} ${exploredCount === 1 ? 'Topic' : 'Topics'} Explored</span>
          </span>
          <button type="button" class="hh-util-btn hh-mob-only-util" onclick="window.hhOpenMuseumCabinet && window.hhOpenMuseumCabinet({ unitId: '${museumUtilTarget}' })" title="Open The Museum — Material Archive">
            <i class="fa-solid fa-landmark" style="color:#d97706;"></i>
            <span>${museumUtilLabel}</span>
          </button>
        </div>
        <div class="hh-util-right">
          ${
            pinnedIds.length === 0
              ? `<button type="button" class="hh-util-btn primary" onclick="window.hhOpenPinUnitsModal && window.hhOpenPinUnitsModal()" title="Choose the courses you're studying for 1-click access">
                  <i class="fa-solid fa-sliders"></i>
                  <span id="hh-util-pin-count"><span class="lbl-desk">Choose My Courses</span><span class="lbl-mob">Choose Courses</span></span>
                </button>`
              : ''
          }
          <button type="button" class="hh-util-btn" onclick="window.hhOpenProgressBackupModal && window.hhOpenProgressBackupModal()" title="Carry progress with an offline Save Code / QR or manage device storage">
            <i class="fa-solid fa-qrcode"></i>
            <span>Save Code</span>
          </button>
        </div>
      </div>
    `
    : '';

  // Band 2 (Returning with lastLesson): Compact Resume Hero Strip
  const resumeStripHtml = lastLesson
    ? `
      <div class="hh-lp-card hh-lp-card-resume no-print">
        <div class="hh-lp-meta">
          <div class="hh-lp-eyebrow">
            <i class="fa-solid fa-book-open" style="color: #059669;"></i>
            <span>Continue Learning</span>
            ${gStats.streak > 0 ? `<span class="hh-lp-streak-pill hh-util-streak-std"><i class="fa-solid fa-fire" aria-hidden="true"></i> ${gStats.streak}d streak</span>` : ''}
          </div>
          <div class="hh-lp-title" title="${escapeHtml(lastLesson.lessonTitle)}">${escapeHtml(lastLesson.lessonTitle)}</div>
          <div class="hh-lp-sub">${escapeHtml(lastLesson.unitTitle)}</div>
        </div>
        <div class="hh-lp-actions">
          ${
            isGcseCourseId(lastLesson.unitId)
              ? `<button type="button" class="hh-lp-btn hh-lp-btn-subtle" onclick="window.hhOpenGcseGuidedRevision && window.hhOpenGcseGuidedRevision('${escapeHtml(lastLesson.unitId)}', { lessonIndex: ${Number(lastLesson.lessonIndex || 0)} })" title="Start a 10-minute guided revision on this topic">
                  <i class="fa-solid fa-bolt" style="color: #2563eb;"></i>
                  <span>10-Min Revision</span>
                </button>`
              : `<button type="button" class="hh-lp-btn hh-lp-btn-subtle" onclick="window.hhLaunchQuickPracticeTool && window.hhLaunchQuickPracticeTool('blitz')" title="Quick practice questions">
                  <i class="fa-solid fa-bolt" style="color: #d97706;"></i>
                  <span class="hh-blitz-lbl-std">60s Blitz</span>
                  <span class="hh-blitz-lbl-ks2">Quick Recap</span>
                </button>`
          }
          <button type="button" class="hh-lp-btn hh-lp-btn-green" onclick="window.hhResumeLastLesson && window.hhResumeLastLesson()">
            <i class="fa-solid fa-play"></i>
            <span>Resume</span>
          </button>
        </div>
      </div>
    `
    : '';

  // Band 2b (Returning with 0 pinned courses): Automatic "Recently Studied" shelf
  let recentShelfInnerHtml = '';
  if (!isLockedKs2 && pinnedIds.length === 0 && recentUnits.length > 0) {
    const recentCardsHtml = recentUnits
      .map((entry) => {
        const uId = entry.unitId;
        const meta = COURSE_MAP.get(uId) || {
          id: uId,
          title: unitLookup.get(uId)?.title || uId,
          group: String(uId).startsWith('ks1_') ? 'ks1' : String(uId).startsWith('ks2_') ? 'ks2' : 'ks3',
          badge: 'History Course',
        };
        const liveUnit = unitLookup.get(uId) || {};
        const { fullThumbUrl, thumbUrl, thumbPos } = getCourseThumbMeta(uId, liveUnit);
        const lessonMeta =
          typeof entry.lessonIndex === 'number' && entry.lessonIndex >= 0
            ? `Resume L${entry.lessonIndex + 1}`
            : 'Recently opened';
        const thumbHtml = fullThumbUrl
          ? `<div class="hh-recent-thumb" aria-hidden="true">
               <img src="${escapeHtml(thumbUrl)}" width="120" height="72" alt="" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='${escapeHtml(fullThumbUrl)}';" style="object-position: ${escapeHtml(thumbPos)};" />
             </div>`
          : '';
        const displayName = resolveCourseTitle(uId, meta.title);
        return `
          <div class="hh-recent-card" data-group="${escapeHtml(meta.group)}" onclick="window.launchSubApp ? window.launchSubApp('${escapeHtml(uId)}') : window.switchView('lessons', '${escapeHtml(uId)}')">
            ${thumbHtml}
            <div class="hh-recent-body">
              <div class="hh-recent-top">
                <span class="hh-recent-badge">${escapeHtml(meta.badge)}</span>
                <span class="hh-recent-meta">${escapeHtml(lessonMeta)}</span>
              </div>
              <div class="hh-recent-title" title="${escapeHtml(displayName)}">${escapeHtml(displayName)}</div>
              <div class="hh-recent-actions">
                <button type="button" class="hh-recent-save-btn" data-pin-unit="${escapeHtml(uId)}" aria-pressed="false" onclick="event.stopPropagation(); window.hhToggleUnitPin && window.hhToggleUnitPin('${escapeHtml(uId)}');">
                  <i class="fa-solid fa-thumbtack" aria-hidden="true"></i>
                  <span class="hh-pin-lbl">Save</span>
                </button>
                <span class="hh-recent-open-lbl">Open <i class="fa-solid fa-arrow-right" style="font-size:0.62rem;"></i></span>
              </div>
            </div>
          </div>
        `;
      })
      .join('');

    recentShelfInnerHtml = `
      <section class="hh-recent-shelf no-print" aria-label="Recently Studied Courses">
        <div class="hh-pinned-header">
          <div class="hh-pinned-heading-group">
            <h3 class="hh-pinned-title">
              <i class="fa-solid fa-clock-rotate-left hh-recent-title-icon" aria-hidden="true"></i>
              <span>Recently Studied</span>
              <span class="hh-pinned-count-pill">${recentUnits.length}</span>
            </h3>
          </div>
          <div class="hh-pinned-controls">
            <button type="button" class="hh-shelf-ctrl-btn primary-outline" onclick="window.hhOpenPinUnitsModal && window.hhOpenPinUnitsModal()">
              <i class="fa-solid fa-sliders"></i>
              <span>Choose My Courses</span>
            </button>
          </div>
        </div>
        <div class="hh-recent-grid">
          ${recentCardsHtml}
        </div>
      </section>
    `;
  }
  const recentShelfHtml = !isLockedKs2 ? `<div id="hh-recent-shelf-slot">${recentShelfInnerHtml}</div>` : '';

  // Band 3 (Returning with pinned courses): My Pinned Courses Shelf
  let pinnedShelfInnerHtml = '';
  if (pinnedIds.length > 0) {
    const pinnedLayout =
      pinnedIds.length === 1
        ? 'single'
        : pinnedIds.length === 2
          ? 'pair'
          : pinnedIds.length === 4
            ? 'quad'
            : 'multi';

    let quickStoryAll = {};
    try {
      const rawQs = localStorage.getItem('hh_quick_story_progress_v1');
      if (rawQs) quickStoryAll = JSON.parse(rawQs) || {};
    } catch (_) {}

    const cardsHtml = pinnedIds
      .map((uId) => {
        const meta = COURSE_MAP.get(uId) || {
          id: uId,
          title: unitLookup.get(uId)?.title || uId,
          group: String(uId).startsWith('ks1_') ? 'ks1' : String(uId).startsWith('ks2_') ? 'ks2' : 'ks3',
          badge: 'History Course',
        };
        const liveUnit = unitLookup.get(uId) || {};
        const lessonsArr = Array.isArray(liveUnit.lessons) ? liveUnit.lessons : [];
        const lessonCount = lessonsArr.length;
        let lastIdxNum = null;
        let savedLessonBadge = lessonCount > 0 ? `${lessonCount} Lessons` : 'Open Course';
        try {
          const lastIdxRaw = localStorage.getItem(`hh_last_lesson_${uId}`);
          if (lastIdxRaw !== null) {
            const idxNum = parseInt(lastIdxRaw, 10);
            if (!isNaN(idxNum) && idxNum >= 0) {
              lastIdxNum = idxNum;
              savedLessonBadge = `Resume L${idxNum + 1}`;
            }
          }
        } catch (e) {}

        const manualMap = getManualDoneMap();
        let doneCount = 0;
        if (lessonCount > 0) {
          lessonsArr.forEach((l) => {
            if (!l || !l.id) return;
            if (isLessonDone(uId, l.id, { qsAll: quickStoryAll, manualMap })) {
              doneCount++;
            }
          });
        }

        let progressHtml = '';
        if (lessonCount > 0) {
          let progLabel = `${lessonCount} ${lessonCount === 1 ? 'lesson' : 'lessons'} · Ready to start`;
          let progRight = '';
          let progPct = 0;
          let progStateClass = '';
          if (doneCount > 0) {
            const pct = Math.min(100, Math.round((doneCount / lessonCount) * 100));
            progLabel = `${doneCount} / ${lessonCount} completed`;
            progRight = `${pct}%`;
            progPct = pct;
            progStateClass = doneCount >= lessonCount ? 'is-complete' : '';
          } else if (lastIdxNum !== null) {
            const curNum = Math.min(lastIdxNum + 1, lessonCount);
            progLabel = `On Lesson ${curNum} of ${lessonCount}`;
            progPct = Math.min(100, Math.round((curNum / lessonCount) * 100));
            progStateClass = 'is-visited';
          }
          progressHtml = `
            <div class="hh-pinned-progress ${progStateClass}">
              <div class="hh-pinned-progress-meta">
                <span>${escapeHtml(progLabel)}</span>
                ${progRight ? `<span class="hh-pinned-progress-pct">${escapeHtml(progRight)}</span>` : ''}
              </div>
              <div class="hh-pinned-progress-track" role="presentation">
                <div class="hh-pinned-progress-fill" style="width: ${progPct}%;"></div>
              </div>
            </div>
          `;
        }

        const displayTitle = resolveCourseTitle(uId, meta.title);
        const rawEnquiry = String(liveUnit.enquiry_question || liveUnit.enquiry || '').trim();
        const showEnquiry =
          pinnedLayout === 'single' &&
          rawEnquiry &&
          rawEnquiry.toLowerCase() !== String(liveUnit.title || '').trim().toLowerCase() &&
          rawEnquiry.toLowerCase() !== displayTitle.toLowerCase();
        const enquiryHtml = showEnquiry
          ? `<p class="hh-pinned-card-enquiry" title="${escapeHtml(rawEnquiry)}">${escapeHtml(rawEnquiry)}</p>`
          : '';

        const escUnitId = escapeHtml(uId);
        const isGcseUnit = isGcseCourseId(uId);
        const quickJumpsHtml =
          pinnedLayout === 'single'
            ? `
              <div class="hh-pinned-quick-jumps" role="group" aria-label="Course quick links">
                <button type="button" class="hh-pinned-qj-btn" onclick="event.stopPropagation(); window.launchSubApp ? window.launchSubApp('${escUnitId}') : window.switchView('lessons', '${escUnitId}')">
                  <i class="fa-solid fa-book-open" aria-hidden="true"></i>
                  <span>Lessons</span>
                </button>
                ${
                  isGcseUnit
                    ? `<button type="button" class="hh-pinned-qj-btn" onclick="event.stopPropagation(); window.switchView && window.switchView('mock-exams', '${escUnitId}')">
                        <i class="fa-solid fa-file-pen" aria-hidden="true"></i>
                        <span>Exam Practice</span>
                      </button>`
                    : `<button type="button" class="hh-pinned-qj-btn" onclick="event.stopPropagation(); window.switchView && window.switchView('interactive', '${escUnitId}')">
                        <i class="fa-solid fa-bolt" aria-hidden="true"></i>
                        <span>Quiz &amp; Games</span>
                      </button>`
                }
                <button type="button" class="hh-pinned-qj-btn" onclick="event.stopPropagation(); window.switchView && window.switchView('interactive', '${escUnitId}', false, { mode: 'flashcards' })">
                  <i class="fa-solid fa-clone" aria-hidden="true"></i>
                  <span>Flashcards</span>
                </button>
                <button type="button" class="hh-pinned-qj-btn hh-pinned-qj-booklets" onclick="event.stopPropagation(); window.openUnitResourceDrawer && window.openUnitResourceDrawer('${escUnitId}', 'booklets')">
                  <i class="fa-solid fa-book" aria-hidden="true"></i>
                  <span>Booklets</span>
                </button>
              </div>
            `
            : '';

        const isOfflineReady = savedOfflineSet.has(uId);
        const { fullThumbUrl, thumbUrl, thumbPos } = getCourseThumbMeta(uId, liveUnit);
        const isMobilePinViewport = typeof window !== 'undefined' && window.innerWidth < 933;
        const thumbHtml = fullThumbUrl
          ? isMobilePinViewport
            ? `<div class="hh-pinned-thumb" aria-hidden="true">
                 <img class="hh-pinned-thumb-fg" src="${escapeHtml(thumbUrl)}" width="320" height="180" alt="" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='${escapeHtml(fullThumbUrl)}';" style="object-fit: cover; object-position: ${escapeHtml(thumbPos)};" />
               </div>`
            : `<div class="hh-pinned-thumb" aria-hidden="true">
                 <img class="hh-pinned-thumb-bg" src="${escapeHtml(thumbUrl)}" width="320" height="180" alt="" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='${escapeHtml(fullThumbUrl)}';" style="object-position: ${escapeHtml(thumbPos)};" />
                 <img class="hh-pinned-thumb-fg" src="${escapeHtml(thumbUrl)}" width="320" height="180" alt="" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='${escapeHtml(fullThumbUrl)}';" onload="if(this.naturalWidth > this.naturalHeight * 1.18){this.style.objectFit='cover';this.style.objectPosition='${escapeHtml(thumbPos)}';}" />
               </div>`
          : '';
        return `
          <div class="hh-pinned-card ${fullThumbUrl ? 'has-thumb' : ''}" data-group="${escapeHtml(meta.group)}" onclick="window.launchSubApp ? window.launchSubApp('${escUnitId}') : window.switchView('lessons', '${escUnitId}')">
            ${thumbHtml}
            <div class="hh-pinned-card-body">
              <div class="hh-pinned-card-main">
                <div class="hh-pinned-card-top">
                  <span class="hh-pinned-stage-tag">${escapeHtml(meta.badge)}</span>
                  <span class="hh-pinned-resume-meta">${escapeHtml(savedLessonBadge)}</span>
                </div>
                <h4 class="hh-pinned-card-name">${escapeHtml(displayTitle)}</h4>
                ${enquiryHtml}
                ${progressHtml}
                ${quickJumpsHtml}
              </div>
              <div class="hh-pinned-card-footer">
                <button
                  type="button"
                  class="hh-offline-pill ${isOfflineReady ? 'is-saved' : ''}"
                  onclick="event.stopPropagation(); window.hhSaveUnitOffline && window.hhSaveUnitOffline('${escUnitId}', this)"
                  title="Save lessons, quizzes &amp; exam trainer for offline study"
                >
                  <i class="fa-solid ${isOfflineReady ? 'fa-check' : 'fa-download'}"></i>
                  <span>${isOfflineReady ? 'Saved Offline' : 'Save Offline'}</span>
                </button>
                <span class="hh-pinned-open-lbl">
                  <span>Open</span>
                  <i class="fa-solid fa-arrow-right" style="font-size: 0.66rem;"></i>
                </span>
              </div>
            </div>
          </div>
        `;
      })
      .join('');

    pinnedShelfInnerHtml = `
      <section class="hh-pinned-shelf no-print" aria-label="My Pinned Courses">
        <div class="hh-pinned-header">
          <div class="hh-pinned-heading-group">
            <h3 class="hh-pinned-title">
              <i class="fa-solid fa-thumbtack hh-pinned-title-icon" aria-hidden="true"></i>
              <span class="hh-pinned-lbl-std">My Courses</span>
              <span class="hh-pinned-lbl-ks2">My History Topics</span>
              <span class="hh-pinned-count-pill">${pinnedIds.length}</span>
            </h3>
          </div>
          <div class="hh-pinned-controls">
            <button type="button" class="hh-shelf-ctrl-btn primary-outline" onclick="window.hhOpenPinUnitsModal && window.hhOpenPinUnitsModal()">
              <i class="fa-solid fa-sliders"></i>
              <span>Manage</span>
            </button>
            <button type="button" class="hh-shelf-ctrl-btn" id="hh-btn-toggle-all-courses" onclick="window.hhToggleShowAllCourses && window.hhToggleShowAllCourses()">
              <i class="fa-solid ${showAllCoursesExpanded ? 'fa-chevron-up' : 'fa-layer-group'}"></i>
              <span>${showAllCoursesExpanded ? 'My Courses Only' : `Show All ${totalCourses}`}</span>
            </button>
          </div>
        </div>
        <div class="hh-pinned-grid" data-pinned-count="${pinnedIds.length}" data-pinned-layout="${pinnedLayout}">
          ${cardsHtml}
        </div>
      </section>
    `;
  }
  const pinnedShelfHtml = !isLockedKs2 ? `<div id="hh-pinned-shelf-slot">${pinnedShelfInnerHtml}</div>` : '';

  // Right Rail Card 1: Today's Object (The Material Archive daily spotlight)
  const initialMuseumKs2Only = Boolean(
    isLockedKs2 ||
      effectiveFilter === 'ks2' ||
      effectiveFilter === 'primary' ||
      effectiveFilter === 'ks1' ||
      (effectiveFilter === 'all' && isKs2OnlyPinned),
  );
  const progressRailCardHtml = renderHomepageMuseumSpotlightHtml({ ks2Only: initialMuseumKs2Only });

  // Right Rail / Main Column Card: Quick Practice (never silently launches an unrelated course!)
  const promoteQuickPracticeToMain =
    !isLockedKs2 && pinnedIds.length >= 1 && pinnedIds.length <= 2 && !showAllCoursesExpanded;
  const resumeShowsTenMin = Boolean(lastLesson && isGcseCourseId(lastLesson.unitId));
  const hasMistakes = weakSummary.dueCount > 0;
  const targetForBadge = bestQuizUnit || bestGcseUnit || '';
  const fullWarmupTargetTitle =
    COURSE_MAP.get(targetForBadge)?.title || unitLookup.get(targetForBadge)?.title || '';
  const warmupsTargetTitle = fullWarmupTargetTitle.replace(/\s*\([^)]*\)\s*$/, '').trim();
  const quickPracticeHeaderBadge =
    isReturning && warmupsTargetTitle
      ? `<span class="hh-rail-target-pill" title="${escapeHtml(fullWarmupTargetTitle)}">${escapeHtml(warmupsTargetTitle)}</span>`
      : `<button type="button" class="hh-rail-target-btn" onclick="window.hhOpenPinUnitsModal && window.hhOpenPinUnitsModal()" title="Choose your courses to tailor Quick Practice">Choose course <i class="fa-solid fa-chevron-right" style="font-size:0.56rem;"></i></button>`;
  const quickWarmupsRailCardHtml = `
    <div class="hh-rail-card hh-rail-warmups" id="hh-rail-quick-warmups">
      <div class="hh-rail-card-head">
        <span class="hh-rail-eyebrow">
          <i class="fa-solid fa-bolt" style="color:#d97706;"></i>
          <span class="hh-blitz-lbl-std">Quick Practice</span>
          <span class="hh-blitz-lbl-ks2">Fun Practice</span>
        </span>
        ${quickPracticeHeaderBadge}
      </div>
      <div class="hh-rail-drill-list" role="group" aria-label="Quick Practice Tools">
        ${
          showExamQuickChip && !resumeShowsTenMin
            ? `<button type="button" class="hh-rail-drill-btn" id="hh-rail-drill-revise" onclick="window.hhLaunchQuickPracticeTool && window.hhLaunchQuickPracticeTool('revise')">
                <i class="fa-solid fa-stopwatch" style="color:#2563eb;"></i>
                <span>10-Min Revision</span>
              </button>`
            : ''
        }
        <button type="button" class="hh-rail-drill-btn" onclick="window.hhLaunchQuickPracticeTool && window.hhLaunchQuickPracticeTool('blitz')">
          <i class="fa-solid fa-bolt" style="color:#f59e0b;"></i>
          <span class="hh-blitz-lbl-std">60s Blitz</span>
          <span class="hh-blitz-lbl-ks2">Quick Recap Quiz</span>
        </button>
        ${
          showExamQuickChip
            ? `<button type="button" class="hh-rail-drill-btn" id="hh-rail-drill-exam" onclick="window.hhLaunchQuickPracticeTool && window.hhLaunchQuickPracticeTool('exam')">
                <i class="fa-solid fa-bullseye" style="color:#6366f1;"></i>
                <span>1 Exam Q</span>
              </button>`
            : ''
        }
        <button type="button" class="hh-rail-drill-btn ${showExamQuickChip && !resumeShowsTenMin ? 'hh-rail-drill-fc-ks2only' : ''}" id="hh-rail-drill-flashcards" onclick="window.hhLaunchQuickPracticeTool && window.hhLaunchQuickPracticeTool('flashcards')">
          <i class="fa-solid fa-clone" style="color:#7c3aed;"></i>
          <span>Flashcards</span>
        </button>
        ${
          hasMistakes
            ? `<button type="button" class="hh-rail-drill-btn" onclick="window.hhLaunchWeakSpotsDrill && window.hhLaunchWeakSpotsDrill()">
                <i class="fa-solid fa-rotate-left" style="color:#dc2626;"></i>
                <span>Review Mistakes (${weakSummary.dueCount})</span>
              </button>`
            : `<button type="button" class="hh-rail-drill-btn" onclick="window.hhLaunchQuickPracticeTool && window.hhLaunchQuickPracticeTool('cloze')">
                <i class="fa-solid fa-puzzle-piece" style="color:#0284c7;"></i>
                <span>Gap Fill</span>
              </button>`
        }
      </div>
    </div>
  `;

  // Conditional Install Card for Mobile Returning Screenful 2 ONLY (never above fold)
  let installScreenful2CardHtml = '';
  if (isReturning && (showAndroidInstall || showIosInstall)) {
    const installDesc = showAndroidInstall
      ? '<strong>Install HistoryStep</strong> &mdash; 1-tap launch &amp; offline study.'
      : iosInstallState === 'non-safari'
        ? '<strong>Install App:</strong> Open in <strong>Safari</strong>, tap <strong>Share</strong> &rarr; <strong>Add to Home Screen</strong>.'
        : '<strong>Install App:</strong> Tap <strong>Share</strong> &rarr; <strong>Add to Home Screen</strong>.';
    installScreenful2CardHtml = `
      <div class="hh-rail-card hh-install-card-s2" id="hh-install-banner">
        <div class="hh-install-s2-row">
          <div class="hh-install-icon"><i class="fa-solid fa-mobile-screen-button"></i></div>
          <div class="hh-install-copy" style="font-size:0.78rem;line-height:1.35;">${installDesc}</div>
        </div>
        <div style="display:flex;align-items:center;gap:6px;margin-top:8px;">
          ${
            showAndroidInstall
              ? `<button type="button" class="hh-util-btn primary" onclick="window.hhTriggerAppInstall && window.hhTriggerAppInstall()"><i class="fa-solid fa-download"></i> Install App</button>`
              : ''
          }
          <button type="button" class="hh-util-btn" aria-label="Dismiss install reminder" onclick="window.hhDismissInstallBanner && window.hhDismissInstallBanner()">Dismiss</button>
        </div>
      </div>
    `;
  }

  return {
    isReturning,
    isKs2OnlyPinned,
    pinnedCount: pinnedIds.length,
    recentCount: recentUnits.length,
    hasColdStarter: Boolean(coldStarterInnerHtml && !hasSavedStage),
    totalCourses,
    exploredCount,
    coldStarterHtml,
    coldStarterInnerHtml,
    utilityStripHtml: !isLockedKs2 ? `<div id="hh-utility-strip-slot">${utilityStripHtml}</div>` : '',
    resumeStripHtml,
    recentShelfHtml,
    recentShelfInnerHtml,
    pinnedShelfHtml,
    pinnedShelfInnerHtml,
    progressRailCardHtml,
    quickWarmupsRailCardHtml,
    promoteQuickPracticeToMain,
    installScreenful2CardHtml,
  };
}

/**
 * Backwards-compatible wrapper
 */
export function renderMobileHomeHeroHTML(units = []) {
  const parts = buildDashboardChromeParts(units);
  return `
    <div id="hh-home-launchpad" class="no-print">
      ${parts.utilityStripHtml}
      ${parts.resumeStripHtml}
      ${parts.pinnedShelfHtml}
    </div>
  `;
}

export function toggleShowAllCourses() {
  showAllCoursesExpanded = !showAllCoursesExpanded;
  const dash = document.querySelector('.homepage-dashboard-container');
  const pinned = getPinnedUnits();
  if (dash) {
    dash.classList.toggle('hh-pinned-only-mode', pinned.length > 0 && !showAllCoursesExpanded);
  }
  const btn = document.getElementById('hh-btn-toggle-all-courses');
  if (btn) {
    const total = getAllowedCatalogueCount();
    btn.innerHTML = `
      <i class="fa-solid ${showAllCoursesExpanded ? 'fa-chevron-up' : 'fa-layer-group'}"></i>
      <span>${showAllCoursesExpanded ? 'My Courses Only' : `Show All ${total}`}</span>
    `;
  }
  refreshDashboardPersonalShelves();
}

export function pickStarterStage(choice, btnEl = null) {
  const boardsRow = document.getElementById('hh-starter-gcse-boards');
  if (choice === 'gcse') {
    if (boardsRow) {
      const nextHidden = !boardsRow.hidden;
      boardsRow.hidden = nextHidden;
      document.querySelectorAll('.hh-starter-stage-btn').forEach((b) => {
        b.classList.toggle('is-active', b === btnEl && !nextHidden);
        b.setAttribute('aria-expanded', b === btnEl ? String(!nextHidden) : 'false');
      });
      return;
    }
  }
  const targetMode = choice === 'gcse-edexcel' ? 'gcse' : choice;
  try {
    localStorage.setItem(STORAGE_DASH_FILTER, targetMode);
  } catch (_) {}
  if (typeof window !== 'undefined' && typeof window.__hhApplyDashboardStageFilter === 'function') {
    window.__hhApplyDashboardStageFilter(targetMode);
  }
  refreshDashboardPersonalShelves();
  const filterBar = document.querySelector('.hh-filter-bar');
  if (filterBar && targetMode !== 'all') {
    try {
      filterBar.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } catch (_) {}
  }
}

export function openQuickCoursePickerDialog({
  title = 'Pick a Course',
  subtitle = 'Choose the course you are studying to jump straight in.',
  gcseOnly = false,
  onSelect = null,
} = {}) {
  if (typeof document === 'undefined') return;
  const existing = document.getElementById('hh-quick-course-picker');
  if (existing) {
    if (typeof existing.close === 'function' && existing.open) existing.close();
    existing.remove();
  }

  const savedStage = resolveModalStageFromDashFilter(getSavedDashFilterRaw());
  let activeStage = gcseOnly
    ? 'all-gcse'
    : ['edexcel', 'aqa', 'ocr', 'cie', 'igcse_edexcel'].includes(savedStage)
      ? 'gcse'
      : savedStage;
  const allowedCourses = CANONICAL_COURSES.filter(
    (c) => isUnitAllowedForSchool(c.id) && isUnitPresentInCatalogue(c.id) && (!gcseOnly || c.group === 'gcse'),
  );
  if (allowedCourses.length === 0) return;

  const dialog = document.createElement('dialog');
  dialog.id = 'hh-quick-course-picker';
  dialog.className = 'hh-pin-dialog hh-quick-picker-dialog no-print';
  dialog.setAttribute('closedby', 'any');
  dialog.setAttribute('aria-labelledby', 'hh-qcp-title');

  const boardPresence = {
    'all-gcse': true,
    edexcel: allowedCourses.some((c) => c.group === 'gcse' && !c.id.startsWith('aqa_') && !c.id.startsWith('ocr_') && !c.id.startsWith('cie_') && !c.id.startsWith('igcse_edexcel_')),
    aqa: allowedCourses.some((c) => c.id.startsWith('aqa_')),
    ocr: allowedCourses.some((c) => c.id.startsWith('ocr_')),
    cie: allowedCourses.some((c) => c.id.startsWith('cie_')),
    igcse_edexcel: allowedCourses.some((c) => c.id.startsWith('igcse_edexcel_')),
  };
  const tabsHtml = gcseOnly
    ? [
        { k: 'all-gcse', lbl: 'All GCSE' },
        { k: 'edexcel', lbl: 'Edexcel' },
        { k: 'aqa', lbl: 'AQA' },
        { k: 'ocr', lbl: 'OCR' },
        { k: 'cie', lbl: 'Cambridge' },
        { k: 'igcse_edexcel', lbl: 'Edexcel 4HI1' },
      ]
        .filter((t) => boardPresence[t.k])
        .map(
          (t) =>
            `<button type="button" role="tab" class="hh-pin-stage-pill ${t.k === activeStage ? 'active' : ''}" aria-selected="${t.k === activeStage ? 'true' : 'false'}" data-qcp-stage="${t.k}">${t.lbl}</button>`,
        )
        .join('')
    : [
        { k: 'all', lbl: 'All' },
        { k: 'gcse', lbl: 'GCSE' },
        { k: 'ks3', lbl: 'KS3' },
        { k: 'ks2', lbl: 'KS2' },
        { k: 'ks1', lbl: 'KS1' },
      ]
        .map(
          (t) =>
            `<button type="button" role="tab" class="hh-pin-stage-pill ${t.k === activeStage ? 'active' : ''}" aria-selected="${t.k === activeStage ? 'true' : 'false'}" data-qcp-stage="${t.k}">${t.lbl}</button>`,
        )
        .join('');

  const rowsHtml = allowedCourses
    .map((c) => {
      const boardKey = c.id.startsWith('aqa_')
        ? 'aqa'
        : c.id.startsWith('ocr_')
          ? 'ocr'
          : c.id.startsWith('cie_')
            ? 'cie'
            : c.id.startsWith('igcse_edexcel_')
              ? 'igcse_edexcel'
            : c.group === 'gcse'
              ? 'edexcel'
              : c.group;
      const cTitle = resolveCourseTitle(c.id, c.title);
      const searchStr = `${cTitle} ${c.badge} ${c.group} ${boardKey}`.toLowerCase();
      return `
        <button type="button" class="hh-qcp-course-btn" data-qcp-unit="${escapeHtml(c.id)}" data-qcp-group="${escapeHtml(c.group)}" data-qcp-board="${escapeHtml(boardKey)}" data-qcp-search="${escapeHtml(searchStr)}">
          <span class="hh-qcp-badge">${escapeHtml(c.badge)}</span>
          <span class="hh-qcp-name">${escapeHtml(cTitle)}</span>
          <i class="fa-solid fa-arrow-right hh-qcp-arrow" aria-hidden="true"></i>
        </button>
      `;
    })
    .join('');

  dialog.innerHTML = `
    <div class="hh-modal-dialog-inner">
      <div class="hh-modal-header">
        <div>
          <h1 id="hh-qcp-title" class="hh-dialog-h1">${escapeHtml(title)}</h1>
          <p class="hh-dialog-sub">${escapeHtml(subtitle)}</p>
        </div>
        <button type="button" class="hh-dialog-close-btn" id="hh-qcp-close" aria-label="Close course picker">
          <i class="fa-solid fa-xmark" aria-hidden="true"></i>
        </button>
      </div>
      <div class="hh-pin-search-wrap">
        <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
        <input type="search" id="hh-qcp-search" placeholder="Search course or exam board (e.g. AQA, Elizabeth, Romans)..." aria-label="Search courses" autocomplete="off" />
      </div>
      <div class="hh-pin-stage-bar" role="tablist" aria-label="Filter courses">
        ${tabsHtml}
      </div>
      <div class="hh-modal-body hh-qcp-list-body">
        <div class="hh-qcp-grid">${rowsHtml}</div>
        <div class="hh-pin-empty-search" id="hh-qcp-empty" hidden>No matching courses found. Try another keyword.</div>
      </div>
      <div class="hh-modal-footer">
        <label class="hh-qcp-pin-check">
          <input type="checkbox" id="hh-qcp-also-save" checked />
          <span>Also save to My Courses</span>
        </label>
        <button type="button" class="hh-util-btn" id="hh-qcp-cancel">Cancel</button>
      </div>
    </div>
  `;

  document.body.appendChild(dialog);
  attachDialogLightDismissFallback(dialog);

  const searchInput = dialog.querySelector('#hh-qcp-search');
  const emptyMsg = dialog.querySelector('#hh-qcp-empty');
  const courseBtns = Array.from(dialog.querySelectorAll('.hh-qcp-course-btn'));

  const applyFilter = () => {
    const q = String(searchInput?.value || '').trim().toLowerCase();
    let visibleCount = 0;
    courseBtns.forEach((btn) => {
      const grp = btn.getAttribute('data-qcp-group');
      const brd = btn.getAttribute('data-qcp-board');
      const hay = btn.getAttribute('data-qcp-search') || '';
      const stageMatch =
        Boolean(q) ||
        activeStage === 'all' ||
        activeStage === 'all-gcse' ||
        (gcseOnly ? brd === activeStage : grp === activeStage);
      const queryMatch = !q || hay.includes(q);
      const show = stageMatch && queryMatch;
      btn.style.display = show ? '' : 'none';
      if (show) visibleCount++;
    });
    if (emptyMsg) emptyMsg.hidden = visibleCount > 0;
  };

  dialog.querySelectorAll('[data-qcp-stage]').forEach((tab) => {
    tab.addEventListener('click', () => {
      activeStage = tab.getAttribute('data-qcp-stage') || 'all';
      dialog.querySelectorAll('[data-qcp-stage]').forEach((b) => {
        const isAct = b === tab;
        b.classList.toggle('active', isAct);
        b.setAttribute('aria-selected', isAct ? 'true' : 'false');
      });
      applyFilter();
    });
  });

  searchInput?.addEventListener('input', applyFilter);

  dialog.querySelectorAll('.hh-qcp-course-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const unitId = btn.getAttribute('data-qcp-unit');
      const alsoSave = Boolean(dialog.querySelector('#hh-qcp-also-save')?.checked);
      if (unitId) {
        recordRecentUnit(unitId);
        if (alsoSave) {
          const curPinned = getPinnedUnits();
          if (!curPinned.includes(unitId)) {
            setPinnedUnits([...curPinned, unitId]);
          }
        }
      }
      dialog.close();
      if (unitId && typeof onSelect === 'function') {
        onSelect(unitId);
      }
    });
  });

  dialog.querySelector('#hh-qcp-close')?.addEventListener('click', () => dialog.close());
  dialog.querySelector('#hh-qcp-cancel')?.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    dialog.returnValue = '';
    dialog.remove();
  });

  applyFilter();
  if (typeof dialog.showModal === 'function') {
    dialog.showModal();
  } else {
    dialog.setAttribute('open', '');
  }
}

export function launchQuickPracticeTool(toolKey) {
  const isGcseTool = toolKey === 'revise' || toolKey === 'exam';
  const targetUnit = isGcseTool
    ? resolveBestGcseTargetUnitId({ allowFallback: false })
    : resolveBestTargetUnitId();

  const runWithUnit = (unitId) => {
    if (!unitId) return;
    recordRecentUnit(unitId);
    if (toolKey === 'revise') {
      if (typeof window.hhOpenGcseGuidedRevision === 'function') {
        window.hhOpenGcseGuidedRevision(unitId);
      }
    } else if (toolKey === 'exam') {
      window.switchView && window.switchView('exam-trainer', unitId);
    } else if (toolKey === 'flashcards') {
      window.switchView && window.switchView('interactive', unitId, false, { mode: 'flashcards' });
    } else if (toolKey === 'cloze') {
      window.switchView && window.switchView('interactive', unitId, false, { mode: 'cloze' });
    } else {
      window.switchView && window.switchView('interactive', unitId, false, { mode: 'blitz' });
    }
  };

  if (targetUnit) {
    runWithUnit(targetUnit);
    return;
  }

  const labelMap = {
    revise: 'Pick a GCSE Course for 10-Min Revise',
    exam: 'Pick a GCSE Course for 1 Exam Q',
    flashcards: 'Pick a Course for Flashcards',
    cloze: 'Pick a Course for Gap Fill',
    blitz: 'Pick a Course for 60s Blitz',
  };
  openQuickCoursePickerDialog({
    title: labelMap[toolKey] || 'Pick a Course',
    subtitle: isGcseTool
      ? 'Choose your GCSE exam board and topic to start practising.'
      : 'Choose the course you are studying to jump straight into practice.',
    gcseOnly: isGcseTool,
    onSelect: runWithUnit,
  });
}

export function openPinUnitsModal(options = {}) {
  if (typeof document === 'undefined') return;
  const existing = document.getElementById('hh-pin-units-modal');
  if (existing) {
    if (typeof existing.close === 'function' && existing.open) existing.close();
    existing.remove();
  }

  const selectedSet = new Set(getPinnedUnits());
  const onCompleteAction = options.onCompleteAction || null;
  const staffQrAllowed = isStaffModeActive();

  let initialStage = options.initialStage || resolveModalStageFromDashFilter(getSavedDashFilterRaw());
  if (initialStage === 'all' && selectedSet.size === 0 && isKs2ActiveContext()) {
    initialStage = 'ks2';
  }

  if (typeof window !== 'undefined' && window.history && typeof window.history.pushState === 'function') {
    try {
      window.history.pushState(
        { ...(window.history.state || {}), hhModal: 'pin-units' },
        '',
        window.location.href,
      );
      window.__hhPinModalPushedHistory = true;
    } catch (e) {}
  }

  const renderGroup = (groupKey, groupTitle, filterFn = null, boardKey = '') => {
    const list = CANONICAL_COURSES.filter(
      (c) => isUnitAllowedForSchool(c.id) && isUnitPresentInCatalogue(c.id) && (filterFn ? filterFn(c) : c.group === groupKey),
    );
    if (list.length === 0) return '';
    return `
      <div class="hh-pin-stage-section" data-stage="${escapeHtml(groupKey)}" data-board="${escapeHtml(boardKey || groupKey)}">
        <div class="hh-modal-group-title">
          <span>${escapeHtml(groupTitle)}</span>
          <span>${list.length} ${list.length === 1 ? 'Course' : 'Courses'}</span>
        </div>
        <div class="hh-pin-options-grid">
          ${list
            .map((c) => {
              const checked = selectedSet.has(c.id);
              const cTitle = resolveCourseTitle(c.id, c.title);
              const searchText = `${cTitle} ${c.badge} ${groupTitle} ${c.group} ${boardKey}`.toLowerCase();
              return `
                <label class="hh-pin-option ${checked ? 'is-checked' : ''}" data-unit-option="${escapeHtml(c.id)}" data-search="${escapeHtml(searchText)}">
                  <input type="checkbox" value="${escapeHtml(c.id)}" ${checked ? 'checked' : ''} />
                  <span style="min-width:0;flex:1;line-height:1.28;">
                    <span class="hh-pin-option-badge">${escapeHtml(c.badge)}</span>
                    <span class="hh-pin-option-title">${escapeHtml(cTitle)}</span>
                  </span>
                </label>
              `;
            })
            .join('')}
        </div>
      </div>
    `;
  };
  const hasCieInCatalogue = CANONICAL_COURSES.some(
    (c) =>
      c.id.startsWith('cie_') &&
      isUnitAllowedForSchool(c.id) &&
      isUnitPresentInCatalogue(c.id),
  );
  const hasEdexcelIgcseInCatalogue = CANONICAL_COURSES.some(
    (c) =>
      c.id.startsWith('igcse_edexcel_') &&
      isUnitAllowedForSchool(c.id) &&
      isUnitPresentInCatalogue(c.id),
  );
  const renderAllGcseBoardGroups = () =>
    [
      renderGroup('gcse', 'Pearson Edexcel GCSE (9–1) — 1HI0', (c) => c.group === 'gcse' && !c.id.startsWith('ocr_') && !c.id.startsWith('aqa_') && !c.id.startsWith('cie_') && !c.id.startsWith('igcse_edexcel_'), 'edexcel'),
      renderGroup('gcse', 'AQA GCSE (9–1) — 8145', (c) => c.id.startsWith('aqa_'), 'aqa'),
      renderGroup('gcse', 'OCR GCSE Ancient History (9–1) — J198', (c) => c.id.startsWith('ocr_'), 'ocr'),
      renderGroup('gcse', 'Cambridge IGCSE — 0470/0977', (c) => c.id.startsWith('cie_'), 'cie'),
      renderGroup('gcse', 'Pearson Edexcel International GCSE — 4HI1', (c) => c.id.startsWith('igcse_edexcel_'), 'igcse_edexcel'),
    ].join('');

  const dialog = document.createElement('dialog');
  dialog.id = 'hh-pin-units-modal';
  dialog.className = 'hh-pin-dialog hh-pin-dialog--fullpage no-print';
  dialog.setAttribute('closedby', 'any');
  dialog.setAttribute('aria-labelledby', 'hh-pin-modal-title');
  dialog.innerHTML = `
    <div class="hh-modal-dialog-inner hh-fp-shell">
      <div class="hh-fp-topbar">
        <div class="hh-fp-inner">
          <div class="hh-fp-header-row">
            <div>
              <div class="hh-dialog-eyebrow">
                <i class="fa-solid fa-thumbtack" aria-hidden="true"></i> My Courses
              </div>
              <h1 id="hh-pin-modal-title" class="hh-dialog-h1 hh-fp-h1">
                ${onCompleteAction === 'arcade' ? 'Pick a Course to Play' : 'Choose Your History Courses'}
              </h1>
              <p class="hh-dialog-sub">
                Tick the courses you study for 1-click access on this device. GCSE students usually pick 4 units from one exam board.
              </p>
            </div>
            <button type="button" id="hh-pin-modal-close" class="hh-fp-back-btn" aria-label="Close course picker">
              <i class="fa-solid fa-arrow-left" aria-hidden="true"></i>
              <span>Back</span>
            </button>
          </div>

          <div class="hh-fp-controls-row">
            <div class="hh-pin-stage-bar hh-fp-stage-bar" role="tablist" aria-label="Filter courses by exam board or Key Stage">
              <button type="button" role="tab" aria-selected="true" class="hh-pin-stage-pill active" data-stage-filter="all">All</button>
              <button type="button" role="tab" aria-selected="false" class="hh-pin-stage-pill" data-stage-filter="edexcel">Edexcel GCSE</button>
              <button type="button" role="tab" aria-selected="false" class="hh-pin-stage-pill" data-stage-filter="aqa">AQA GCSE</button>
              <button type="button" role="tab" aria-selected="false" class="hh-pin-stage-pill" data-stage-filter="ocr">OCR Ancient</button>
              ${hasCieInCatalogue ? `<button type="button" role="tab" aria-selected="false" class="hh-pin-stage-pill" data-stage-filter="cie">Cambridge IGCSE</button>` : ''}
              ${hasEdexcelIgcseInCatalogue ? `<button type="button" role="tab" aria-selected="false" class="hh-pin-stage-pill" data-stage-filter="igcse_edexcel">Edexcel 4HI1</button>` : ''}
              <button type="button" role="tab" aria-selected="false" class="hh-pin-stage-pill" data-stage-filter="ks3">KS3</button>
              <button type="button" role="tab" aria-selected="false" class="hh-pin-stage-pill" data-stage-filter="ks2">KS2</button>
              <button type="button" role="tab" aria-selected="false" class="hh-pin-stage-pill" data-stage-filter="ks1">KS1</button>
            </div>

            <div class="hh-pin-search-wrap hh-fp-search-wrap">
              <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
              <input type="search" id="hh-pin-search-input" placeholder="Search courses or exam board..." aria-label="Search courses" autocomplete="off" />
            </div>
          </div>
        </div>
      </div>

      <div class="hh-modal-body hh-fp-body">
        <div class="hh-fp-inner">
          ${
            isKs2ActiveContext()
              ? `${renderGroup('ks2', 'Key Stage 2 — Primary History')}${renderGroup('ks1', 'Key Stage 1 — Infant Primary (Ages 5–7)')}${renderGroup('ks3', 'Key Stage 3 — Years 7 to 9')}${renderAllGcseBoardGroups()}`
              : `${renderAllGcseBoardGroups()}${renderGroup('ks3', 'Key Stage 3 — Years 7 to 9')}${renderGroup('ks2', 'Key Stage 2 — Primary History')}${renderGroup('ks1', 'Key Stage 1 — Infant Primary (Ages 5–7)')}`
          }
          <div class="hh-pin-empty-search" id="hh-pin-empty-search" hidden>No matching courses found. Try another keyword.</div>
          <div id="hh-modal-qr-slot"></div>
        </div>
      </div>

      <div class="hh-modal-footer hh-fp-footer">
        <div class="hh-fp-inner hh-fp-footer-inner">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <span id="hh-pin-selected-count" class="hh-pin-selected-count">
              ${selectedSet.size} selected
            </span>
            <button type="button" id="hh-pin-clear-btn" class="hh-pin-clear-btn">
              Clear all
            </button>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            ${
              staffQrAllowed
                ? `<button type="button" id="hh-pin-qr-btn" class="hh-pin-qr-btn" title="Teacher tool: copy a setup link &amp; QR code for your class">
                    <i class="fa-solid fa-qrcode" style="color:#2563eb;" aria-hidden="true"></i>
                    <span>Share Class QR</span>
                  </button>`
                : ''
            }
            <button type="button" id="hh-pin-save-btn" class="hh-pin-save-btn">
              <i class="fa-solid fa-check" aria-hidden="true"></i>
              <span>${onCompleteAction === 'arcade' ? 'Save & Play' : 'Save Courses'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(dialog);
  attachDialogLightDismissFallback(dialog);

  let currentStageFilter = initialStage || 'all';
  let closedViaScript = false;

  const cleanupHistoryOnClose = () => {
    const hadPush = Boolean(window.__hhPinModalPushedHistory);
    window.__hhPinModalPushedHistory = false;
    if (closedViaScript && hadPush) {
      try {
        if (window.history && window.history.state && window.history.state.hhModal === 'pin-units') {
          window.__hhSuppressPopstateOnce = true;
          window.history.back();
        }
      } catch (e) {}
    }
  };

  const closeModal = () => {
    closedViaScript = true;
    if (dialog.open && typeof dialog.close === 'function') {
      dialog.close();
    } else {
      dialog.remove();
      cleanupHistoryOnClose();
    }
  };

  dialog.addEventListener('close', () => {
    dialog.returnValue = '';
    dialog.remove();
    cleanupHistoryOnClose();
  });

  const countLabel = dialog.querySelector('#hh-pin-selected-count');
  const searchInput = dialog.querySelector('#hh-pin-search-input');
  const emptySearchEl = dialog.querySelector('#hh-pin-empty-search');
  const updateCountUI = () => {
    if (countLabel) countLabel.textContent = `${selectedSet.size} selected`;
  };

  const applyPinFilterAndSearch = () => {
    const q = String(searchInput?.value || '').trim().toLowerCase();
    let totalVisible = 0;

    dialog.querySelectorAll('.hh-pin-stage-section').forEach((sec) => {
      const st = sec.getAttribute('data-stage');
      const brd = sec.getAttribute('data-board');
      const stageVisible =
        Boolean(q) ||
        currentStageFilter === 'all' ||
        st === currentStageFilter ||
        brd === currentStageFilter;
      let secMatches = 0;
      sec.querySelectorAll('.hh-pin-option').forEach((lbl) => {
        const hay = lbl.getAttribute('data-search') || '';
        const match = stageVisible && (!q || hay.includes(q));
        lbl.style.display = match ? '' : 'none';
        if (match) secMatches++;
      });
      sec.style.display = secMatches > 0 ? '' : 'none';
      totalVisible += secMatches;
    });

    if (emptySearchEl) emptySearchEl.hidden = totalVisible > 0;
  };

  const applyPinStageFilter = (targetStage) => {
    currentStageFilter = targetStage || 'all';
    dialog.querySelectorAll('.hh-pin-stage-pill').forEach((b) => {
      const isAct = (b.getAttribute('data-stage-filter') || 'all') === currentStageFilter;
      b.classList.toggle('active', isAct);
      b.setAttribute('aria-selected', isAct ? 'true' : 'false');
    });
    applyPinFilterAndSearch();
    const bodyEl = dialog.querySelector('.hh-modal-body');
    if (bodyEl) bodyEl.scrollTop = 0;
  };

  dialog.querySelectorAll('.hh-pin-stage-pill').forEach((pillBtn) => {
    pillBtn.addEventListener('click', () => {
      applyPinStageFilter(pillBtn.getAttribute('data-stage-filter') || 'all');
    });
  });

  searchInput?.addEventListener('input', applyPinFilterAndSearch);

  applyPinStageFilter(currentStageFilter);

  dialog.querySelectorAll('.hh-pin-option input[type="checkbox"]').forEach((cb) => {
    cb.addEventListener('change', () => {
      const id = cb.value;
      const card = cb.closest('.hh-pin-option');
      if (cb.checked) {
        selectedSet.add(id);
        if (card) card.classList.add('is-checked');
      } else {
        selectedSet.delete(id);
        if (card) card.classList.remove('is-checked');
      }
      updateCountUI();
    });
  });

  dialog.querySelector('#hh-pin-clear-btn')?.addEventListener('click', () => {
    selectedSet.clear();
    dialog.querySelectorAll('.hh-pin-option').forEach((lbl) => {
      lbl.classList.remove('is-checked');
      const cb = lbl.querySelector('input[type="checkbox"]');
      if (cb) cb.checked = false;
    });
    updateCountUI();
  });

  dialog.querySelector('#hh-pin-qr-btn')?.addEventListener('click', async () => {
    const ids = [...selectedSet];
    if (ids.length === 0) {
      showMobileShellToast('Tick at least 1 course first to create a class setup link!');
      return;
    }
    const isLocal =
      window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    const baseOrigin = isLocal ? LIVE_HUB_ORIGIN : window.location.origin;
    const shareUrl = `${baseOrigin}/?pin_units=${ids.join(',')}`;

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      }
    } catch (e) {}

    let qrImgHtml = '';
    try {
      const QRCodeMod = await import('qrcode');
      const QRCode = QRCodeMod.default || QRCodeMod;
      const dataUrl = await QRCode.toDataURL(shareUrl, {
        width: 210,
        margin: 2,
        color: { dark: '#0f172a', light: '#ffffff' },
      });
      qrImgHtml = `<img src="${dataUrl}" alt="Class Setup QR Code" style="width:176px;height:176px;border-radius:8px;border:1px solid #e2e8f0;background:#fff;padding:6px;display:inline-block;" />`;
    } catch (e) {
      qrImgHtml = '';
    }

    const slot = dialog.querySelector('#hh-modal-qr-slot');
    if (slot) {
      slot.innerHTML = `
        <div class="hh-modal-qr-drawer">
          <div style="font-size:0.74rem;font-weight:800;color:#059669;margin-bottom:6px;">
            <i class="fa-solid fa-circle-check"></i> Class Setup Link Copied to Clipboard!
          </div>
          ${qrImgHtml}
          <div style="font-size:0.76rem;color:#475569;margin:6px 0 8px 0;">
            Pupils scan once or click this link in Google Classroom / Teams to pin these exact ${ids.length} ${ids.length === 1 ? 'course' : 'courses'}:
          </div>
          <div style="background:#ffffff;border:1px solid #cbd5e1;border-radius:7px;padding:7px 10px;font-family:monospace;font-size:0.73rem;color:#0f172a;overflow-x:auto;white-space:nowrap;text-align:left;">
            ${escapeHtml(shareUrl)}
          </div>
        </div>
      `;
      slot.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    showMobileShellToast('Setup link copied & Teacher QR ready!');
  });

  dialog.querySelector('#hh-pin-save-btn')?.addEventListener('click', () => {
    const saved = setPinnedUnits([...selectedSet]);
    closeModal();
    if (onCompleteAction === 'arcade' && saved.length > 0 && typeof window.switchView === 'function') {
      window.switchView('arcade', saved[0], false, { lessonScope: 'all', game: 'lobby' });
      return;
    }
    const activeView =
      (typeof window !== 'undefined' && window.currentView) || state.currentView || 'dashboard';
    if (
      (activeView === 'dashboard' || onCompleteAction === 'dashboard') &&
      typeof window.switchView === 'function'
    ) {
      window.switchView('dashboard', null, activeView === 'dashboard');
    }
    showMobileShellToast(
      saved.length > 0
        ? `Saved ${saved.length} ${saved.length === 1 ? 'course' : 'courses'} to My Courses!`
        : `Showing all ${getAllowedCatalogueCount()} courses.`,
    );
  });

  dialog.querySelector('#hh-pin-modal-close')?.addEventListener('click', closeModal);

  if (typeof dialog.showModal === 'function') {
    dialog.showModal();
  } else {
    dialog.setAttribute('open', '');
  }
}

/**
 * Closes any open modal, overlay, active arcade game, or mobile drawer before back-stepping navigation.
 */
export function closeAnyOpenMobileModalOrDrawer() {
  if (typeof document === 'undefined') return { closed: false, hadHistoryEntry: false };

  // 0. Native "Go Deeper" Extension Sheet <dialog>
  const extDialog = document.getElementById('hh-extension-sheet-dialog');
  if (extDialog && extDialog.open) {
    const hadHistoryEntry = Boolean(window.__hhExtensionPushedHistory);
    if (typeof window.__hhCloseExtensionSheet === 'function') {
      window.__hhCloseExtensionSheet({ fromPopstate: true });
    } else {
      extDialog.close();
    }
    return { closed: true, hadHistoryEntry };
  }

  // 0b. Research Labs: Evidence Audit <dialog>
  const caiDialog = document.getElementById('hh-catch-the-ai-dialog');
  if (caiDialog && caiDialog.open) {
    const hadHistoryEntry = Boolean(window.__hhResearchLabPushedHistory);
    if (typeof window.__hhCloseCatchTheAiModal === 'function') {
      window.__hhCloseCatchTheAiModal({ fromPopstate: true });
    } else {
      caiDialog.close();
    }
    return { closed: true, hadHistoryEntry };
  }

  // 0c. Research Labs: The Historian's Cut <dialog>
  const hcutDialog = document.getElementById('hh-historians-cut-dialog');
  if (hcutDialog && hcutDialog.open) {
    const hadHistoryEntry = Boolean(window.__hhResearchLabPushedHistory);
    if (typeof window.__hhCloseHistoriansCutModal === 'function') {
      window.__hhCloseHistoriansCutModal({ fromPopstate: true });
    } else {
      hcutDialog.close();
    }
    return { closed: true, hadHistoryEntry };
  }

  // 0d. Research Labs: Cross-Archive Explorer <dialog>
  const xarchDialog = document.getElementById('hh-cross-archive-dialog');
  if (xarchDialog && xarchDialog.open) {
    const hadHistoryEntry = Boolean(window.__hhResearchLabPushedHistory);
    if (typeof window.__hhCloseCrossArchiveModal === 'function') {
      window.__hhCloseCrossArchiveModal({ fromPopstate: true });
    } else {
      xarchDialog.close();
    }
    return { closed: true, hadHistoryEntry };
  }

  // 0e. Research Labs: Causal Bridge Lab <dialog>
  const cbridgeDialog = document.getElementById('hh-causal-bridge-dialog');
  if (cbridgeDialog && cbridgeDialog.open) {
    const hadHistoryEntry = Boolean(window.__hhResearchLabPushedHistory);
    if (typeof window.__hhCloseCausalBridgeModal === 'function') {
      window.__hhCloseCausalBridgeModal({ fromPopstate: true });
    } else {
      cbridgeDialog.close();
    }
    return { closed: true, hadHistoryEntry };
  }

  // 1. Quick Course Picker, Pin Units, or Backup Modal
  const qcpModal = document.getElementById('hh-quick-course-picker');
  if (qcpModal) {
    if (typeof qcpModal.close === 'function' && qcpModal.open) qcpModal.close();
    else qcpModal.remove();
    return { closed: true, hadHistoryEntry: false };
  }

  const pinModal = document.getElementById('hh-pin-units-modal');
  if (pinModal) {
    const hadHistoryEntry = Boolean(window.__hhPinModalPushedHistory);
    window.__hhPinModalPushedHistory = false;
    if (typeof pinModal.close === 'function' && pinModal.open) pinModal.close();
    else pinModal.remove();
    return { closed: true, hadHistoryEntry };
  }

  const backupModal = document.getElementById('hh-backup-modal');
  if (backupModal) {
    backupModal.remove();
    return { closed: true, hadHistoryEntry: false };
  }

  // 2. Global Zoom Image Lightbox (#global-image-modal)
  const globalImgModal = document.getElementById('global-image-modal');
  if (globalImgModal) {
    globalImgModal.remove();
    return { closed: true, hadHistoryEntry: false };
  }

  // 3. Story Cards / Infographic Modal (#hub-infographic-modal)
  const infoModal = document.getElementById('hub-infographic-modal');
  if (infoModal && window.getComputedStyle(infoModal).display !== 'none') {
    if (typeof window.closeInfographicModal === 'function') {
      window.closeInfographicModal();
    } else {
      infoModal.style.display = 'none';
      document.body.style.overflow = '';
    }
    return { closed: true, hadHistoryEntry: false };
  }

  // 3b. 1-Min Revision Recap Modal (#hh-rapid-map-modal)
  const rapidModal = document.getElementById('hh-rapid-map-modal');
  if (rapidModal && rapidModal.classList.contains('open')) {
    if (typeof window.closeRapidMapModal === 'function') {
      window.closeRapidMapModal();
    } else {
      rapidModal.classList.remove('open');
      document.body.style.overflow = '';
    }
    return { closed: true, hadHistoryEntry: false };
  }

  // 4. Diagnostic Benchmark Modal (#diagnostic-benchmark-modal)
  const diagModal = document.getElementById('diagnostic-benchmark-modal');
  if (diagModal && window.getComputedStyle(diagModal).display !== 'none') {
    if (typeof window.closeDiagnosticModal === 'function') {
      window.closeDiagnosticModal(true);
    } else {
      diagModal.style.display = 'none';
      document.body.style.overflow = '';
    }
    return { closed: true, hadHistoryEntry: false };
  }

  // 5. Active Arcade Game -> Step back cleanly to Arcade Lobby instead of leaving Arcade
  if (
    document.body.classList.contains('hh-arcade-playing') &&
    typeof window.__hhExitArcadeGameToLobby === 'function'
  ) {
    window.__hhExitArcadeGameToLobby();
    return { closed: true, hadHistoryEntry: false };
  }

  // 6. Keyword Search Modal
  const searchModal =
    document.getElementById('keyword-search-modal') ||
    document.getElementById('keyword-search-overlay');
  if (searchModal && window.getComputedStyle(searchModal).display !== 'none') {
    if (typeof window.closeKeywordSearch === 'function') {
      window.closeKeywordSearch();
    } else {
      searchModal.style.display = 'none';
    }
    return { closed: true, hadHistoryEntry: false };
  }

  // 7. Mobile Slide-Out Sidebar Drawer
  const sidebar = document.getElementById('app-sidebar');
  if (sidebar && sidebar.classList.contains('mobile-open')) {
    sidebar.classList.remove('mobile-open');
    document.querySelector('.sidebar-overlay')?.classList.remove('active');
    return { closed: true, hadHistoryEntry: false };
  }

  // 8. Unit Sticky Resource Drawer
  const unitDrawer = document.getElementById('unit-sticky-drawer-shell');
  if (
    unitDrawer &&
    unitDrawer.getAttribute('data-open-panel') &&
    window.getComputedStyle(unitDrawer).display !== 'none'
  ) {
    if (typeof window.toggleUnitResourceDrawer === 'function') {
      window.toggleUnitResourceDrawer('');
    } else {
      unitDrawer.setAttribute('data-open-panel', '');
      unitDrawer.style.display = 'none';
    }
    return { closed: true, hadHistoryEntry: false };
  }

  // 9. Teacher Guidance, Mind Map Print, Video Cinema & Dynamic Fullscreen Modals
  const removableModals = [
    'unifiedTeacherGuidanceModalOverlay',
    'tmm-print-modal-backdrop',
    'teacherPrintPreviewModal',
    'emergencyCoverModal',
    'teacherGuideModal',
    'parentBriefingModal',
    'ks2WorksheetModalOverlay',
    'ks2GuidanceModalOverlay',
    'langemarckModal',
    'hotspot-whiteboard-lightbox',
    'unit-era-atlas-modal',
    'hh-vo-lightbox',
    'ehub-q-drawer-backdrop',
    'reading-qr-modal-overlay',
    'task-whiteboard-modal',
    'vocab-whiteboard-modal',
    'curriculum-modal',
  ];
  for (const id of removableModals) {
    const el = document.getElementById(id);
    if (el && window.getComputedStyle(el).display !== 'none') {
      if (id === 'task-whiteboard-modal' || id === 'vocab-whiteboard-modal') {
        el.classList.remove('visible');
        el.style.display = 'none';
      } else {
        if (typeof el.close === 'function' && el.open) {
          try {
            el.close();
          } catch (_) {}
        }
        if (el.isConnected) el.remove();
      }
      document.body.style.overflow = '';
      return { closed: true, hadHistoryEntry: false };
    }
  }

  const dynamicClassOverlays = document.querySelectorAll(
    '.video-theater-overlay, .slide-compare-lightbox, .cw-fullscreen-lightbox, .sem-modal-backdrop, .masterpiece-projector-overlay, .donow-speedrun-overlay',
  );
  for (const el of dynamicClassOverlays) {
    if (window.getComputedStyle(el).display !== 'none') {
      el.remove();
      document.body.style.overflow = '';
      return { closed: true, hadHistoryEntry: false };
    }
  }

  // 10. Persistent Singleton Modals (#quizModal, #debateModal, #milestoneModal)
  if (typeof window.closeQuizModal === 'function') {
    const qm = document.getElementById('quizModal');
    if (qm && window.getComputedStyle(qm).display !== 'none' && window.getComputedStyle(qm).opacity !== '0') {
      window.closeQuizModal();
      return { closed: true, hadHistoryEntry: false };
    }
  }
  if (typeof window.closeDebateModal === 'function') {
    const dm = document.getElementById('debateModal');
    if (dm && window.getComputedStyle(dm).display !== 'none' && window.getComputedStyle(dm).opacity !== '0') {
      window.closeDebateModal();
      return { closed: true, hadHistoryEntry: false };
    }
  }
  if (typeof window.closeMilestoneModal === 'function') {
    const mm = document.getElementById('milestoneModal');
    if (mm && window.getComputedStyle(mm).display !== 'none' && window.getComputedStyle(mm).opacity !== '0') {
      window.closeMilestoneModal();
      return { closed: true, hadHistoryEntry: false };
    }
  }

  // 11. Mind Map True Fullscreen Mode -> Exit fullscreen before stepping back view
  if (document.body.classList.contains('tmm-fullscreen-active')) {
    document.body.classList.remove('tmm-fullscreen-active');
    document.querySelector('.tmm-wrapper.is-true-fullscreen')?.classList.remove('is-true-fullscreen');
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
    return { closed: true, hadHistoryEntry: false };
  }

  if (typeof window.closeCmeTheaterMapModal === 'function') {
    const cmeModal = document.getElementById('cme-theater-map-modal');
    if (cmeModal && window.getComputedStyle(cmeModal).display !== 'none') {
      window.closeCmeTheaterMapModal();
      return { closed: true, hadHistoryEntry: false };
    }
  }

  const previewConsole = document.getElementById('inpage-preview-console');
  if (previewConsole && window.getComputedStyle(previewConsole).display !== 'none') {
    previewConsole.style.display = 'none';
    return { closed: true, hadHistoryEntry: false };
  }

  const genericLightbox = document.querySelector(
    '#image-modal[style*="flex"], #image-modal.active, .modal-overlay.active',
  );
  if (genericLightbox && window.getComputedStyle(genericLightbox).display !== 'none') {
    genericLightbox.classList.remove('active');
    genericLightbox.style.display = 'none';
    return { closed: true, hadHistoryEntry: false };
  }

  return { closed: false, hadHistoryEntry: false };
}

/**
 * Action Handlers for Launchpad & Adaptive 5-Tab Mobile Bottom Bar
 */
export function resumeLastVisitedLesson() {
  const activeView =
    (typeof window !== 'undefined' && window.currentView) || state.currentView || 'dashboard';
  const activeUnit =
    state.selectedUnitId || (typeof window !== 'undefined' && window.currentUnitId) || '';

  // 1. If returning to Learn from Quiz/Exam/Arcade with a saved origin & scrollY, restore exact spot!
  if (
    activeView !== 'lessons' &&
    typeof window !== 'undefined' &&
    window._unitReturnOrigin &&
    window._unitReturnOrigin.view === 'lessons' &&
    typeof window.returnToSavedOrigin === 'function'
  ) {
    window.returnToSavedOrigin(window._unitReturnOrigin.unitId);
    return;
  }

  // 2. Resume last visited lesson (and restore saved reading scrollY if available)
  const last = getLastVisitedLesson();
  if (last && last.unitId && typeof window.switchView === 'function') {
    let savedScroll = 0;
    try {
      savedScroll = parseInt(
        sessionStorage.getItem(`hh_lesson_scroll_${last.unitId}_${last.lessonIndex}`) || '0',
        10,
      );
    } catch (e) {}
    Promise.resolve(
      window.switchView('lessons', last.unitId, false, {
        lessonIndex: last.lessonIndex,
        skipScrollToTop: savedScroll > 60,
      }),
    ).then(() => {
      if (savedScroll > 60) {
        setTimeout(() => {
          try {
            window.scrollTo({ top: savedScroll, left: 0, behavior: 'instant' });
          } catch (e) {
            window.scrollTo(0, savedScroll);
          }
        }, 80);
      }
    });
    return;
  }

  // 3. Cold deep-link visitor currently on a unit
  if (activeUnit && typeof window.switchView === 'function') {
    window.switchView('lessons', activeUnit);
    return;
  }

  // 4. First pinned course
  const pinned = getPinnedUnits();
  if (pinned.length > 0 && typeof window.switchView === 'function') {
    window.switchView('lessons', pinned[0]);
    return;
  }

  openPinUnitsModal();
}

export function launchWeakSpotsPractice() {
  const summary = getDueWeakSpotSummary();
  const targetUnit = summary.topUnitId || resolveBestTargetUnitId() || 'edexcel_medicine';
  if (typeof window.switchView === 'function') {
    window.switchView('interactive', targetUnit, false, { mode: 'mistakes' });
  }
}

function getContextualLessonIndexForTool(targetUnit) {
  const activeView =
    (typeof window !== 'undefined' && window.currentView) || state.currentView || 'dashboard';
  const curUnit =
    state.selectedUnitId || (typeof window !== 'undefined' && window.currentUnitId) || '';
  if (
    activeView === 'lessons' &&
    curUnit &&
    normalizeUnitId(curUnit) === normalizeUnitId(targetUnit) &&
    typeof window !== 'undefined' &&
    typeof window.currentLessonIndex === 'number' &&
    window.currentLessonIndex >= 0
  ) {
    return window.currentLessonIndex;
  }
  return undefined;
}

function handleBottomNavQuickQuiz() {
  const targetUnit = resolveBestTargetUnitId();
  if (!targetUnit) {
    openQuickCoursePickerDialog({
      title: 'Pick a Course to Quiz',
      subtitle: 'Choose the course you are studying to start a quick quiz.',
      onSelect: (unitId) => {
        if (typeof window.switchView === 'function') {
          window.switchView('interactive', unitId, false, { mode: 'mcq' });
        }
      },
    });
    return;
  }
  const lessonIndex = getContextualLessonIndexForTool(targetUnit);
  if (typeof window.switchView === 'function') {
    window.switchView('interactive', targetUnit, false, {
      mode: 'mcq',
      lessonIndex,
    });
  }
}

function handleBottomNavExamTrainer() {
  const targetUnit = resolveBestGcseTargetUnitId({ allowFallback: false });
  if (!targetUnit) {
    openQuickCoursePickerDialog({
      title: 'Pick a GCSE Course for Exam Practice',
      subtitle: 'Choose your GCSE exam board and topic to open exam questions.',
      gcseOnly: true,
      onSelect: (unitId) => {
        if (typeof window.switchView === 'function') {
          window.switchView('exam-trainer', unitId);
        }
      },
    });
    return;
  }
  const lessonIndex = getContextualLessonIndexForTool(targetUnit);
  if (typeof window.switchView === 'function') {
    window.switchView('exam-trainer', targetUnit, false, {
      lessonIndex,
    });
  }
}

function handleBottomNavArcade() {
  if (!isGamesHubEnabledForSchool()) return;
  const targetUnit = resolveBestTargetUnitId();
  if (!targetUnit) {
    openQuickCoursePickerDialog({
      title: 'Pick a Course for Games',
      subtitle: 'Choose your History course to load its games and practice challenges.',
      onSelect: (unitId) => {
        if (typeof window.switchView === 'function') {
          window.switchView('arcade', unitId, false, {
            lessonScope: 'all',
            game: 'lobby',
          });
        }
      },
    });
    return;
  }
  const lessonIndex = getContextualLessonIndexForTool(targetUnit);
  if (typeof window.switchView === 'function') {
    window.switchView('arcade', targetUnit, false, {
      lessonScope: typeof lessonIndex === 'number' ? lessonIndex : 'all',
      game: 'lobby',
    });
  }
}

export function syncMobileBottomNavActiveState(explicitView = null) {
  if (typeof document === 'undefined') return;
  const nav = document.getElementById('hh-mobile-bottom-nav');
  if (!nav) return;

  const isKs1Now = isKs1ActiveContext();
  const arcadeBtn = nav.querySelector('#hh-bnav-arcade');
  if (arcadeBtn) {
    arcadeBtn.style.display = !isKs1Now && isGamesHubEnabledForSchool() ? '' : 'none';
  }

  const showExam = !isKs1Now && shouldShowMobileExamTab();
  nav.classList.toggle('hh-bnav-3col', isKs1Now);
  nav.classList.toggle('hh-bnav-4col', !isKs1Now && !showExam);

  const lessonLbl = nav.querySelector('#hh-bnav-lesson .hh-bnav-label');
  if (lessonLbl) lessonLbl.textContent = isKs1Now ? 'Stories' : 'Learn';
  const quizLbl = nav.querySelector('#hh-bnav-quiz .hh-bnav-label');
  if (quizLbl) quizLbl.textContent = isKs1Now ? 'Picture Quiz' : 'Quiz';

  const view =
    explicitView ||
    (typeof window !== 'undefined' && window.currentView) ||
    state.currentView ||
    'dashboard';

  let activeKey = 'home';
  if (view === 'arcade') {
    activeKey = 'arcade';
  } else if (view === 'exam-trainer' || view === 'mock-exams' || view === 'exam-practice') {
    activeKey = showExam ? 'exam' : 'lesson';
  } else if (view === 'interactive' || view === 'quiz' || view === 'donow') {
    activeKey = 'quiz';
  } else if (
    view === 'lessons' ||
    view === 'timeline' ||
    view === 'reading' ||
    view === 'guided-reading' ||
    view === 'individuals' ||
    view === 'reader' ||
    view === 'marking'
  ) {
    activeKey = 'lesson';
  }

  nav.querySelectorAll('.hh-bnav-btn').forEach((btn) => {
    const isAct = btn.getAttribute('data-nav-key') === activeKey;
    btn.classList.toggle('active', isAct);
    btn.setAttribute('aria-current', isAct ? 'page' : 'false');
  });

  const resumeDot = document.getElementById('hh-bnav-resume-dot');
  if (resumeDot) {
    resumeDot.style.display = getLastVisitedLesson() ? 'block' : 'none';
  }
}

function syncPupilMobileChromeClass() {
  if (typeof window === 'undefined' || typeof document === 'undefined' || !document.body) return;
  const isNarrow =
    window.innerWidth < 933 ||
    (isStandaloneDisplayMode() && window.innerWidth <= 1024);
  if (
    window.innerWidth < 740 &&
    document.body.classList.contains('staff-mode-active') &&
    !document.body.classList.contains('hh-staff-verified')
  ) {
    document.body.classList.remove('staff-mode-active');
  }
  const isStaff = document.body.classList.contains('staff-mode-active');
  const shouldPupilMode = Boolean(isNarrow && !isStaff);

  if (document.body.classList.contains('hh-mobile-pupil-mode') !== shouldPupilMode) {
    document.body.classList.toggle('hh-mobile-pupil-mode', shouldPupilMode);
  }
  if (document.body.classList.contains('hh-has-bottom-nav') !== isNarrow) {
    document.body.classList.toggle('hh-has-bottom-nav', isNarrow);
  }
  syncMobileDarkToggleIcon();
}

function initVirtualKeyboardGuard() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (window.__hhKeyboardGuardBound) return;
  window.__hhKeyboardGuardBound = true;

  const isTextInput = (el) => {
    if (!el || !el.tagName) return false;
    const tag = el.tagName.toUpperCase();
    if (tag === 'TEXTAREA') return true;
    if (tag === 'INPUT') {
      const type = String(el.type || 'text').toLowerCase();
      return !['checkbox', 'radio', 'button', 'submit', 'range', 'file', 'color'].includes(type);
    }
    return Boolean(el.isContentEditable);
  };

  document.addEventListener(
    'focusin',
    (e) => {
      if (window.innerWidth < 933 && isTextInput(e.target)) {
        document.body?.classList?.add('hh-keyboard-open');
      }
    },
    true,
  );

  document.addEventListener(
    'focusout',
    () => {
      setTimeout(() => {
        if (!isTextInput(document.activeElement)) {
          document.body?.classList?.remove('hh-keyboard-open');
        }
      }, 90);
    },
    true,
  );
}

function injectMobileBottomBar() {
  if (typeof document === 'undefined' || !document.body) return;

  const legacyBar = document.getElementById('mobile-bottom-nav');
  if (legacyBar) legacyBar.remove();

  if (document.getElementById('hh-mobile-bottom-nav')) {
    syncMobileBottomNavActiveState();
    return;
  }

  const nav = document.createElement('nav');
  nav.id = 'hh-mobile-bottom-nav';
  nav.className = 'hh-mobile-bottom-nav mobile-bottom-nav no-print';
  nav.setAttribute('aria-label', 'Primary Mobile Navigation');

  nav.innerHTML = `
    <button type="button" class="hh-bnav-btn active" id="hh-bnav-home" data-nav-key="home" title="Home">
      <i class="fa-solid fa-house"></i>
      <span class="hh-bnav-label">Home</span>
    </button>
    <button type="button" class="hh-bnav-btn" id="hh-bnav-lesson" data-nav-key="lesson" title="Learn &amp; Read Lessons">
      <span class="hh-bnav-dot" id="hh-bnav-resume-dot" style="display:none;"></span>
      <i class="fa-solid fa-book-open"></i>
      <span class="hh-bnav-label">Learn</span>
    </button>
    <button type="button" class="hh-bnav-btn" id="hh-bnav-quiz" data-nav-key="quiz" title="Quick Quiz &amp; Gap Fill">
      <i class="fa-solid fa-bolt"></i>
      <span class="hh-bnav-label">Quiz</span>
    </button>
    <button type="button" class="hh-bnav-btn" id="hh-bnav-exam" data-nav-key="exam" title="GCSE Exam Questions &amp; Grade 9 Answers">
      <i class="fa-solid fa-bullseye"></i>
      <span class="hh-bnav-label">Exam</span>
    </button>
    <button type="button" class="hh-bnav-btn" id="hh-bnav-arcade" data-nav-key="arcade" title="Games Hub">
      <i class="fa-solid fa-gamepad"></i>
      <span class="hh-bnav-label">Games</span>
    </button>
  `;

  document.body.appendChild(nav);

  nav.querySelector('#hh-bnav-home')?.addEventListener('click', () => {
    closeAnyOpenMobileModalOrDrawer();
    if (typeof window.switchView === 'function') {
      window.switchView('dashboard');
    }
  });

  nav.querySelector('#hh-bnav-lesson')?.addEventListener('click', () => {
    closeAnyOpenMobileModalOrDrawer();
    resumeLastVisitedLesson();
  });

  nav.querySelector('#hh-bnav-quiz')?.addEventListener('click', () => {
    closeAnyOpenMobileModalOrDrawer();
    handleBottomNavQuickQuiz();
  });

  nav.querySelector('#hh-bnav-exam')?.addEventListener('click', () => {
    closeAnyOpenMobileModalOrDrawer();
    handleBottomNavExamTrainer();
  });

  nav.querySelector('#hh-bnav-arcade')?.addEventListener('click', () => {
    closeAnyOpenMobileModalOrDrawer();
    handleBottomNavArcade();
  });

  syncMobileBottomNavActiveState();
}

export function initMobileAppShell() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  if (window.__hhMobileShellInitialized) {
    applyUrlDeepLinkPins();
    injectMobileBottomBar();
    syncPupilMobileChromeClass();
    syncMobileBottomNavActiveState();
    return;
  }
  window.__hhMobileShellInitialized = true;

  window.hhRecordLastLesson = recordLastVisitedLesson;
  window.hhRecordRecentUnit = recordRecentUnit;
  window.hhOpenPinUnitsModal = openPinUnitsModal;
  window.hhOpenQuickCoursePicker = openQuickCoursePickerDialog;
  window.hhLaunchQuickPracticeTool = launchQuickPracticeTool;
  window.hhRefreshPersonalShelves = refreshDashboardPersonalShelves;
  window.hhPickStarterStage = pickStarterStage;
  window.hhPinSingleUnit = pinSingleUnitQuick;
  window.hhToggleUnitPin = toggleUnitPinInline;
  window.hhSaveUnitOffline = saveUnitOffline;
  window.hhResumeLastLesson = resumeLastVisitedLesson;
  window.hhLaunchWeakSpotsDrill = launchWeakSpotsPractice;
  window.hhToggleShowAllCourses = toggleShowAllCourses;
  window.hhDismissInstallBanner = dismissInstallBanner;
  window.hhTriggerAppInstall = triggerAppInstall;
  window.hhSyncMobileBottomNav = syncMobileBottomNavActiveState;
  window.hhToggleMobileDarkMode = toggleMobileDarkMode;
  window.hhCycleMuseumSpotlight = cycleHomepageMuseumSpotlight;
  window.hhSyncMuseumSpotlightScope = syncHomepageMuseumSpotlightScope;

  const didPinFromUrl = applyUrlDeepLinkPins();

  const bootDom = () => {
    injectMobileBottomBar();
    injectDesktopStandaloneNav();
    syncPupilMobileChromeClass();
    syncSidebarInstallButton();
    initVirtualKeyboardGuard();
    if (
      didPinFromUrl &&
      ((window.currentView || state.currentView || 'dashboard') === 'dashboard') &&
      typeof window.switchView === 'function' &&
      window.db
    ) {
      window.switchView('dashboard', null, true);
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootDom, { once: true });
  } else {
    bootDom();
  }

  window.addEventListener('resize', syncPupilMobileChromeClass, { passive: true });
  if (document.body && typeof MutationObserver !== 'undefined') {
    const obs = new MutationObserver(() => {
      syncPupilMobileChromeClass();
    });
    obs.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    if (!isMobileOrTabletInstallTarget()) return;
    e.preventDefault();
    deferredInstallPrompt = e;
    syncSidebarInstallButton();
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    dismissInstallBanner();
    syncSidebarInstallButton();
  });

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('message', (event) => {
      const msg = event.data;
      if (msg && msg.type === 'UNIT_SAVED_OFFLINE' && msg.unitId) {
        const resolver = pendingOfflineResolvers.get(msg.unitId);
        if (resolver) {
          pendingOfflineResolvers.delete(msg.unitId);
          resolver(Boolean(msg.ok));
        }
      }
    });
  }

  // Native <dialog> handles Esc and back-gesture dismissal for pin & quick-picker dialogs automatically.
}

if (typeof window !== 'undefined') {
  window.hhRecordLastLesson = recordLastVisitedLesson;
  window.hhRecordRecentUnit = recordRecentUnit;
  window.hhOpenPinUnitsModal = openPinUnitsModal;
  window.hhOpenQuickCoursePicker = openQuickCoursePickerDialog;
  window.hhLaunchQuickPracticeTool = launchQuickPracticeTool;
  window.hhRefreshPersonalShelves = refreshDashboardPersonalShelves;
  window.hhPickStarterStage = pickStarterStage;
  window.hhPinSingleUnit = pinSingleUnitQuick;
  window.hhToggleUnitPin = toggleUnitPinInline;
  window.hhSaveUnitOffline = saveUnitOffline;
  window.hhResumeLastLesson = resumeLastVisitedLesson;
  window.hhLaunchWeakSpotsDrill = launchWeakSpotsPractice;
  window.hhToggleShowAllCourses = toggleShowAllCourses;
  window.hhDismissInstallBanner = dismissInstallBanner;
  window.hhTriggerAppInstall = triggerAppInstall;
  window.hhToggleMobileDarkMode = toggleMobileDarkMode;
  window.hhCycleMuseumSpotlight = cycleHomepageMuseumSpotlight;
  window.hhSyncMuseumSpotlightScope = syncHomepageMuseumSpotlightScope;
  window.hhOpenProgressBackupModal = async () => {
    if (typeof window.openDevicePortabilityDialog === 'function') {
      return window.openDevicePortabilityDialog();
    }
    const mod = await import('./mobile_gamification.js');
    if (typeof mod.openProgressBackupModal === 'function') {
      return mod.openProgressBackupModal();
    }
  };
}
