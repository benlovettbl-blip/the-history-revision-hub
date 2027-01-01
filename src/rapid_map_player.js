/**
 * HistoryStep — Zero-Cookie 2-Pass 1-Min Recap Player (Warm Cream Classroom Standard)
 *
 * Designed from BDA Style Guide, dual-coding colour restraint, multimedia learning principles, and
 * classroom projector legibility research (`.agents/deep_research_1min_recap_visual_design.md`):
 *   - Warm Cream default (`#F4EFE6` / `#FAF7F0` + `#0C2340` ink, >13:1 contrast)
 *     + 1-tap Calm Soft Slate Dark mode (`sessionStorage` only, zero cookies)
 *   - 3 semantic colour roles only: neutral stone (structure), Oxford Blue / Warm Ochre
 *     (active speaking Pass 1 / Pass 2), Botanical Emerald (Verdict & winning factor)
 *   - Always-on silent `Going Deeper` panel (`1 / 2 / 3` specifics + `Or argue:` counter-argument)
 *     mapped opposite the 3 uncluttered Core factor boxes (zero artificial grade-tier labels)
 *   - 2-step phase strip + Pass-2 scrub bar notch + quiet `Captions` toggle + `Hide & Blurt`
 *   - Zero external CDNs, zero Google Fonts, zero YouTube iframes, zero cookies
 */

import { resolveAudioUrl, resolvePdfUrl } from './engine/assets.js';
import { canAccessUnitPdfs } from './data/unit_resources_catalog.js';

export const RAPID_MAP_UNITS = new Set(['weimar_nazi_germany', 'cme_new', 'edexcel_medicine', 'eee', 'gcse_cold_war', 'american_west', 'spain_new_world', 'british_america', 'anglo_saxon_norman', 'richard_and_john', 'henry_viii_ministers', 'usa', 'russia_soviet_union', 'maos_china', 'crime_punishment', 'migrants_britain', 'warfare_british_society', 'aqa_he_elizabeth_2027_spanish_armada', 'aqa_he_norman_2027_battle_of_hastings', 'aqa_germany', 'aqa_elizabethan_england', 'aqa_norman_england', 'aqa_health_people', 'aqa_conflict_interwar', 'aqa_cold_war', 'aqa_america_opportunity', 'aqa_conflict_ww1', 'aqa_conflict_asia', 'aqa_power_people', 'aqa_migration_empires', 'ocr_persian_empire', 'ocr_alexander', 'ocr_foundations_of_rome', 'ocr_cleopatra', 'cie_20c_core', 'cie_germany', 'cie_russia', 'cie_usa', 'cie_ww1', 'igcse_edexcel_germany', 'igcse_edexcel_cold_war', 'igcse_edexcel_ussr', 'igcse_edexcel_usa', 'igcse_edexcel_medicine', 'igcse_edexcel_ww1']);
export const RAPID_MAP_COUNTS = {
  weimar_nazi_germany: 23,
  cme_new: 16,
  edexcel_medicine: 27,
  eee: 12,
  gcse_cold_war: 12,
  american_west: 12,
  spain_new_world: 14,
  british_america: 16,
  anglo_saxon_norman: 12,
  richard_and_john: 12,
  henry_viii_ministers: 12,
  usa: 16,
  russia_soviet_union: 16,
  maos_china: 16,
  crime_punishment: 21,
  migrants_britain: 21,
  warfare_british_society: 23,
  aqa_he_elizabeth_2027_spanish_armada: 7,
  aqa_he_norman_2027_battle_of_hastings: 7,
  aqa_germany: 12,
  aqa_elizabethan_england: 13,
  aqa_norman_england: 13,
  aqa_health_people: 16,
  aqa_conflict_interwar: 12,
  aqa_cold_war: 12,
  aqa_america_opportunity: 12,
  aqa_conflict_ww1: 12,
  aqa_conflict_asia: 12,
  aqa_power_people: 16,
  aqa_migration_empires: 16,
  ocr_persian_empire: 12,
  ocr_alexander: 12,
  ocr_foundations_of_rome: 12,
  ocr_cleopatra: 12,
  cie_20c_core: 12,
  cie_germany: 12,
  cie_russia: 12,
  cie_usa: 12,
  cie_ww1: 12,
  igcse_edexcel_germany: 12,
  igcse_edexcel_cold_war: 12,
  igcse_edexcel_ussr: 12,
  igcse_edexcel_usa: 12,
  igcse_edexcel_medicine: 12,
  igcse_edexcel_ww1: 12,
};
export const RAPID_REVISION_PACK_PDFS = {
  weimar_nazi_germany: '/pdfs/weimar_nazi_germany_1min_revision_pack.pdf',
  cme_new: '/pdfs/cme_new_1min_revision_pack.pdf',
  edexcel_medicine: '/pdfs/edexcel_medicine_1min_revision_pack.pdf',
  eee: '/pdfs/eee_1min_revision_pack.pdf',
  gcse_cold_war: '/pdfs/gcse_cold_war_1min_revision_pack.pdf',
  american_west: '/pdfs/american_west_1min_revision_pack.pdf',
  spain_new_world: '/pdfs/spain_new_world_1min_revision_pack.pdf',
  british_america: '/pdfs/british_america_1min_revision_pack.pdf',
  anglo_saxon_norman: '/pdfs/anglo_saxon_norman_1min_revision_pack.pdf',
  richard_and_john: '/pdfs/richard_and_john_1min_revision_pack.pdf',
  henry_viii_ministers: '/pdfs/henry_viii_ministers_1min_revision_pack.pdf',
  usa: '/pdfs/usa_1min_revision_pack.pdf',
  russia_soviet_union: '/pdfs/russia_soviet_union_1min_revision_pack.pdf',
  maos_china: '/pdfs/maos_china_1min_revision_pack.pdf',
  crime_punishment: '/pdfs/crime_punishment_1min_revision_pack.pdf',
  migrants_britain: '/pdfs/migrants_britain_1min_revision_pack.pdf',
  warfare_british_society: '/pdfs/warfare_british_society_1min_revision_pack.pdf',
  aqa_germany: '/pdfs/aqa_germany_1min_revision_pack.pdf',
  aqa_elizabethan_england: '/pdfs/aqa_elizabethan_england_1min_revision_pack.pdf',
  aqa_norman_england: '/pdfs/aqa_norman_england_1min_revision_pack.pdf',
  aqa_health_people: '/pdfs/aqa_health_people_1min_revision_pack.pdf',
  aqa_conflict_interwar: '/pdfs/aqa_conflict_interwar_1min_revision_pack.pdf',
  aqa_cold_war: '/pdfs/aqa_cold_war_1min_revision_pack.pdf',
  aqa_america_opportunity: '/pdfs/aqa_america_opportunity_1min_revision_pack.pdf',
  aqa_conflict_ww1: '/pdfs/aqa_conflict_ww1_1min_revision_pack.pdf',
  aqa_conflict_asia: '/pdfs/aqa_conflict_asia_1min_revision_pack.pdf',
  aqa_power_people: '/pdfs/aqa_power_people_1min_revision_pack.pdf',
  aqa_migration_empires: '/pdfs/aqa_migration_empires_1min_revision_pack.pdf',
  ocr_persian_empire: '/pdfs/ocr_persian_empire_1min_revision_pack.pdf',
  ocr_alexander: '/pdfs/ocr_alexander_1min_revision_pack.pdf',
  ocr_foundations_of_rome: '/pdfs/ocr_foundations_of_rome_1min_revision_pack.pdf',
  ocr_cleopatra: '/pdfs/ocr_cleopatra_1min_revision_pack.pdf',
  cie_20c_core: '/pdfs/cie_20c_core_1min_revision_pack.pdf',
  cie_germany: '/pdfs/cie_germany_1min_revision_pack.pdf',
  cie_russia: '/pdfs/cie_russia_1min_revision_pack.pdf',
  cie_usa: '/pdfs/cie_usa_1min_revision_pack.pdf',
  cie_ww1: '/pdfs/cie_ww1_1min_revision_pack.pdf',
  igcse_edexcel_germany: '/pdfs/igcse_edexcel_germany_1min_revision_pack.pdf',
  igcse_edexcel_cold_war: '/pdfs/igcse_edexcel_cold_war_1min_revision_pack.pdf',
  igcse_edexcel_ussr: '/pdfs/igcse_edexcel_ussr_1min_revision_pack.pdf',
  igcse_edexcel_usa: '/pdfs/igcse_edexcel_usa_1min_revision_pack.pdf',
  igcse_edexcel_medicine: '/pdfs/igcse_edexcel_medicine_1min_revision_pack.pdf',
  igcse_edexcel_ww1: '/pdfs/igcse_edexcel_ww1_1min_revision_pack.pdf',
};
export const RAPID_REVISION_CARDS_PDFS = {
  weimar_nazi_germany: '/pdfs/weimar_nazi_germany_1min_revision_cards.pdf',
  cme_new: '/pdfs/cme_new_1min_revision_cards.pdf',
  edexcel_medicine: '/pdfs/edexcel_medicine_1min_revision_cards.pdf',
  eee: '/pdfs/eee_1min_revision_cards.pdf',
  gcse_cold_war: '/pdfs/gcse_cold_war_1min_revision_cards.pdf',
  american_west: '/pdfs/american_west_1min_revision_cards.pdf',
  spain_new_world: '/pdfs/spain_new_world_1min_revision_cards.pdf',
  british_america: '/pdfs/british_america_1min_revision_cards.pdf',
  anglo_saxon_norman: '/pdfs/anglo_saxon_norman_1min_revision_cards.pdf',
  richard_and_john: '/pdfs/richard_and_john_1min_revision_cards.pdf',
  henry_viii_ministers: '/pdfs/henry_viii_ministers_1min_revision_cards.pdf',
  usa: '/pdfs/usa_1min_revision_cards.pdf',
  russia_soviet_union: '/pdfs/russia_soviet_union_1min_revision_cards.pdf',
  maos_china: '/pdfs/maos_china_1min_revision_cards.pdf',
  crime_punishment: '/pdfs/crime_punishment_1min_revision_cards.pdf',
  migrants_britain: '/pdfs/migrants_britain_1min_revision_cards.pdf',
  warfare_british_society: '/pdfs/warfare_british_society_1min_revision_cards.pdf',
  aqa_germany: '/pdfs/aqa_germany_1min_revision_cards.pdf',
  aqa_elizabethan_england: '/pdfs/aqa_elizabethan_england_1min_revision_cards.pdf',
  aqa_norman_england: '/pdfs/aqa_norman_england_1min_revision_cards.pdf',
  aqa_health_people: '/pdfs/aqa_health_people_1min_revision_cards.pdf',
  aqa_conflict_interwar: '/pdfs/aqa_conflict_interwar_1min_revision_cards.pdf',
  aqa_cold_war: '/pdfs/aqa_cold_war_1min_revision_cards.pdf',
  aqa_america_opportunity: '/pdfs/aqa_america_opportunity_1min_revision_cards.pdf',
  aqa_conflict_ww1: '/pdfs/aqa_conflict_ww1_1min_revision_cards.pdf',
  aqa_conflict_asia: '/pdfs/aqa_conflict_asia_1min_revision_cards.pdf',
  aqa_power_people: '/pdfs/aqa_power_people_1min_revision_cards.pdf',
  aqa_migration_empires: '/pdfs/aqa_migration_empires_1min_revision_cards.pdf',
  ocr_persian_empire: '/pdfs/ocr_persian_empire_1min_revision_cards.pdf',
  ocr_alexander: '/pdfs/ocr_alexander_1min_revision_cards.pdf',
  ocr_foundations_of_rome: '/pdfs/ocr_foundations_of_rome_1min_revision_cards.pdf',
  ocr_cleopatra: '/pdfs/ocr_cleopatra_1min_revision_cards.pdf',
  cie_20c_core: '/pdfs/cie_20c_core_1min_revision_cards.pdf',
  cie_germany: '/pdfs/cie_germany_1min_revision_cards.pdf',
  cie_russia: '/pdfs/cie_russia_1min_revision_cards.pdf',
  cie_usa: '/pdfs/cie_usa_1min_revision_cards.pdf',
  cie_ww1: '/pdfs/cie_ww1_1min_revision_cards.pdf',
  igcse_edexcel_germany: '/pdfs/igcse_edexcel_germany_1min_revision_cards.pdf',
  igcse_edexcel_cold_war: '/pdfs/igcse_edexcel_cold_war_1min_revision_cards.pdf',
  igcse_edexcel_ussr: '/pdfs/igcse_edexcel_ussr_1min_revision_cards.pdf',
  igcse_edexcel_usa: '/pdfs/igcse_edexcel_usa_1min_revision_cards.pdf',
  igcse_edexcel_medicine: '/pdfs/igcse_edexcel_medicine_1min_revision_cards.pdf',
  igcse_edexcel_ww1: '/pdfs/igcse_edexcel_ww1_1min_revision_cards.pdf',
};

export function getRapidMapCount(unitId, fallback = 16) {
  const key = String(unitId || '').trim();
  if (key && Object.prototype.hasOwnProperty.call(RAPID_MAP_COUNTS, key)) {
    return RAPID_MAP_COUNTS[key];
  }
  return fallback;
}

function extractKtGroup(kt = '') {
  const m = String(kt || '').trim().match(/^(KT\s*\d+)/i);
  return m ? m[1].replace(/\s+/g, ' ').toUpperCase() : '';
}

function toTitleCaseLens(label = '') {
  return String(label || '')
    .toLowerCase()
    .replace(/\b([a-z])/g, (ch) => ch.toUpperCase())
    .replace(/\s*\+\s*/g, ' + ');
}

function getLensFooterLabels(lens, lesson = null) {
  switch (String(lens || '').toLowerCase()) {
    case 'narrative':
      return { normalTag: 'Link →', winTag: '★ Turning Point →', winPill: '★ Turning Point' };
    case 'consequence':
      return { normalTag: 'Impact →', winTag: '★ Key Impact →', winPill: '★ Key Impact' };
    case 'importance':
      return { normalTag: 'Shift →', winTag: '★ Biggest Shift →', winPill: '★ Biggest Shift' };
    case 'change_continuity':
      if (/\bcontinuity\b/i.test(String(lesson?.judgement?.headline || ''))) {
        return { normalTag: 'Change →', winTag: '★ Continuity →', winPill: '★ Main Continuity' };
      }
      return { normalTag: 'Change →', winTag: '★ Biggest Shift →', winPill: '★ Biggest Shift' };
    case 'features': {
      const q = String(lesson?.hookQuestion || '');
      const metaStr = `${lesson?.judgement?.badge || ''} ${lesson?.lensLabel || ''}`;
      if (/\bsources\b/i.test(q) || /\bsource\s+skill\b/i.test(metaStr)) {
        return { normalTag: 'Source →', winTag: '★ Key Source Skill →', winPill: '★ Key Source Skill' };
      }
      if (/\bbiggest\s+impact\b|\bkey\s+impact\b/i.test(metaStr)) {
        return { normalTag: 'Impact →', winTag: '★ Biggest Impact →', winPill: '★ Biggest Impact' };
      }
      return { normalTag: 'Feature →', winTag: '★ Biggest Challenge →', winPill: '★ Biggest Challenge' };
    }
    default:
      return { normalTag: 'Role →', winTag: '★ Decisive →', winPill: '★ Decisive' };
  }
}

function resolveNodeFooterTag(lens, lesson, node, isWin) {
  const labels = getLensFooterLabels(lens, lesson);
  if (isWin) return labels.winTag;
  if (String(lens || '').toLowerCase() === 'change_continuity') {
    const tag = String(node?.tag || '');
    if (/\bcontinuity\b/i.test(tag)) return 'Continuity →';
    if (/\bbefore\b/i.test(tag)) return 'Before →';
    if (/\b(limits?|backlash|resistance|errors?|strain)\b/i.test(tag)) return 'Limit →';
    return 'Change →';
  }
  return labels.normalTag;
}

function readSessionTheme() {
  try {
    const saved = window.sessionStorage?.getItem('hrm_theme');
    return saved === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function writeSessionTheme(theme) {
  try {
    window.sessionStorage?.setItem('hrm_theme', theme === 'dark' ? 'dark' : 'light');
  } catch {
    // ignore storage blocks
  }
}

const ALLOWED_SPEEDS = [0.8, 0.9, 1.0, 1.15, 1.25];
const AUTO_NEXT_DELAY_MS = 2400;
const RECALL_COACH_PAUSE_MS = 4000;

function readSessionRecallCoach() {
  try {
    const saved = window.sessionStorage?.getItem('hrm_recall_coach');
    return saved === 'off' ? false : true;
  } catch {
    return true;
  }
}

function writeSessionRecallCoach(enabled) {
  try {
    window.sessionStorage?.setItem('hrm_recall_coach', enabled ? 'on' : 'off');
  } catch {
    // ignore storage blocks
  }
}

function readSessionSpeed() {
  try {
    const raw = window.sessionStorage?.getItem('hrm_speed');
    if (raw !== null && raw !== '') {
      const parsed = parseFloat(raw);
      const match = ALLOWED_SPEEDS.find((s) => Math.abs(s - parsed) < 0.01);
      if (match !== undefined) return match;
    }
  } catch {
    // ignore storage blocks
  }
  return 1.0;
}

function writeSessionSpeed(speed) {
  try {
    const match = ALLOWED_SPEEDS.find((s) => Math.abs(s - speed) < 0.01);
    if (match !== undefined) {
      window.sessionStorage?.setItem('hrm_speed', String(match));
    }
  } catch {
    // ignore storage blocks
  }
}

const RAPID_MAP_CAPTIONS_KEY = 'hh_rapid_map_captions';

function loadSavedRapidCaptions() {
  try {
    const saved = window.localStorage.getItem(RAPID_MAP_CAPTIONS_KEY);
    if (saved === '0') return false;
    if (saved === '1') return true;
  } catch (_) {}
  return true;
}

function saveRapidCaptions(val) {
  try {
    window.localStorage.setItem(RAPID_MAP_CAPTIONS_KEY, val ? '1' : '0');
  } catch (_) {}
}

const manifestCache = new Map();
let activeState = {
  unitId: '',
  unitData: null,
  lessonIdx: 0,
  ktFilter: 'ALL',
  filteredIndices: [],
  autoNext: true,
  blurtMode: 'off', // 'off' | 'cued' | 'blank'
  recallCoach: true,
  recallPauseMsg: '',
  recallPausedBeats: new Set(),
  captionsOn: loadSavedRapidCaptions(),
  theme: 'light',
  speed: 1.0,
  lastSpoken: '',
  lastScrolledStage: -1,
  resumeAfterPopover: false,
};

let modalEl = null;
let audioEl = null;
let autoNextTimer = null;
let recallCoachTimer = null;

function clearAutoNextTimer() {
  if (autoNextTimer !== null) {
    clearTimeout(autoNextTimer);
    autoNextTimer = null;
  }
}

function clearRecallCoachTimer() {
  if (recallCoachTimer !== null) {
    clearTimeout(recallCoachTimer);
    recallCoachTimer = null;
  }
  if (activeState.recallPauseMsg) {
    activeState.recallPauseMsg = '';
    renderCaption();
  }
}

export function hasRapidMapUnit(unitId) {
  return Boolean(unitId && RAPID_MAP_UNITS.has(String(unitId).trim()));
}

function escHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function fmtSec(sec) {
  const s = Math.max(0, Math.floor(sec || 0));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function injectStylesOnce() {
  if (typeof document === 'undefined' || document.getElementById('hh-rapid-map-styles')) return;
  const style = document.createElement('style');
  style.id = 'hh-rapid-map-styles';
  style.textContent = `
    #hh-rapid-map-modal {
      /* Warm Cream Classroom Standard (Default — BDA + Projector Friendly) */
      --hrm-backdrop: #f4efe6;
      --hrm-header-bg: #faf7f0;
      --hrm-ktbar-bg: #f1ebe0;
      --hrm-stage-bg: #faf7f0;
      --hrm-card-bg: #ffffff;
      --hrm-card-muted-bg: #f6f2ea;
      --hrm-dock-bg: #faf7f0;
      --hrm-border: #ddd4c3;
      --hrm-border-strong: #c5b9a3;
      --hrm-spine-line: #d4cab7;
      --hrm-ink: #0c2340;
      --hrm-ink-2: #334155;
      --hrm-ink-muted: #5c6675;
      --hrm-chip-bg: #f3eee4;
      --hrm-chip-border: #d4c9b5;
      --hrm-chip-ink: #1e293b;
      --hrm-badge-bg: #0c2340;
      --hrm-badge-ink: #f8f5ee;
      --hrm-eyebrow-bg: #f3ebd6;
      --hrm-eyebrow-ink: #6e520c;
      --hrm-play-bg: #0c2340;
      --hrm-play-ink: #ffffff;
      --hrm-btn-bg: #ffffff;
      --hrm-btn-border: #cfc4b1;
      --hrm-btn-ink: #0c2340;
      --hrm-btn-hover: #efe9dd;
      --hrm-btn-active-bg: #0c2340;
      --hrm-btn-active-border: #0c2340;
      --hrm-btn-active-ink: #ffffff;
      --hrm-track-bg: #dfd6c6;
      --hrm-shadow: 0 12px 36px rgba(12, 35, 64, 0.08);
      --hrm-card-shadow: 0 1px 3px rgba(12, 35, 64, 0.05);
      --hrm-close-bg: #fef2f2;
      --hrm-close-border: #e5b4b4;
      --hrm-close-ink: #991b1b;
      --hrm-quickstory-bg: #fbf3dc;
      --hrm-quickstory-border: #d6b663;
      --hrm-quickstory-ink: #6e4e06;
      --hrm-blurt-ink: #92400e;
      --hrm-ph-bg: #f5f1e8;
      --hrm-ph-border: #d5cbb8;
      --hrm-ph-ink: #6b7280;
      --hrm-jbar-bg: #fff8e7;
      --hrm-jbar-border: #c98a1c;
      --hrm-jbar-ink: #1e293b;
      --hrm-jbar-role: #92400e;

      /* 3 Semantic Roles ONLY (Dual-Coding Colour Restraint) */
      --hrm-p1-border: #1d4ed8;
      --hrm-p1-bg: #eff6ff;
      --hrm-p1-ring: rgba(29, 78, 216, 0.14);
      --hrm-p1-ink: #1e3a8a;

      --hrm-p2-border: #b45309;
      --hrm-p2-bg: #fffbeb;
      --hrm-p2-ring: rgba(180, 83, 9, 0.14);
      --hrm-p2-ink: #92400e;

      --hrm-win-border: #047857;
      --hrm-win-bg: #ecfdf5;
      --hrm-win-ring: rgba(4, 120, 87, 0.14);
      --hrm-win-ink: #064e3b;
      --hrm-win-badge-bg: #047857;
      --hrm-win-badge-ink: #ffffff;
      --hrm-win-sub: #065f46;

      display: none;
      position: fixed;
      inset: 0;
      width: 100vw;
      height: 100vh;
      height: 100dvh;
      z-index: 1000000;
      background: var(--hrm-backdrop);
      color: var(--hrm-ink);
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      flex-direction: column;
      overflow: hidden;
      -webkit-font-smoothing: antialiased;
    }

    /* Calm Soft Slate Dark Mode (Optional Evening / Photophobic Toggle) */
    #hh-rapid-map-modal.hrm-dark {
      --hrm-backdrop: #0f172a;
      --hrm-header-bg: #111827;
      --hrm-ktbar-bg: #0d1424;
      --hrm-stage-bg: #161f30;
      --hrm-card-bg: #1e293b;
      --hrm-card-muted-bg: #162032;
      --hrm-dock-bg: #111827;
      --hrm-border: #334155;
      --hrm-border-strong: #475569;
      --hrm-spine-line: #334155;
      --hrm-ink: #e8ecf2;
      --hrm-ink-2: #cbd5e1;
      --hrm-ink-muted: #94a3b8;
      --hrm-chip-bg: #0f172a;
      --hrm-chip-border: #3b4c66;
      --hrm-chip-ink: #e2e8f0;
      --hrm-badge-bg: #d4af37;
      --hrm-badge-ink: #0c2340;
      --hrm-eyebrow-bg: rgba(212, 175, 55, 0.14);
      --hrm-eyebrow-ink: #f0d378;
      --hrm-play-bg: #d4af37;
      --hrm-play-ink: #0c2340;
      --hrm-btn-bg: #1e293b;
      --hrm-btn-border: #3b4c66;
      --hrm-btn-ink: #e8ecf2;
      --hrm-btn-hover: #29364d;
      --hrm-btn-active-bg: #e8ecf2;
      --hrm-btn-active-border: #e8ecf2;
      --hrm-btn-active-ink: #0f172a;
      --hrm-track-bg: #293548;
      --hrm-shadow: 0 20px 50px rgba(0, 0, 0, 0.35);
      --hrm-card-shadow: none;
      --hrm-close-bg: #451a1a;
      --hrm-close-border: #7f2d2d;
      --hrm-close-ink: #fecaca;
      --hrm-quickstory-bg: rgba(212, 175, 55, 0.14);
      --hrm-quickstory-border: rgba(212, 175, 55, 0.45);
      --hrm-quickstory-ink: #f3dc8a;
      --hrm-blurt-ink: #f3d068;
      --hrm-ph-bg: #162032;
      --hrm-ph-border: #334155;
      --hrm-ph-ink: #94a3b8;
      --hrm-jbar-bg: #271e12;
      --hrm-jbar-border: #f59e0b;
      --hrm-jbar-ink: #f8fafc;
      --hrm-jbar-role: #fcd34d;

      --hrm-p1-border: #60a5fa;
      --hrm-p1-bg: #172554;
      --hrm-p1-ring: rgba(96, 165, 250, 0.22);
      --hrm-p1-ink: #bfdbfe;

      --hrm-p2-border: #f59e0b;
      --hrm-p2-bg: #271e12;
      --hrm-p2-ring: rgba(245, 158, 11, 0.22);
      --hrm-p2-ink: #fde68a;

      --hrm-win-border: #34d399;
      --hrm-win-bg: #06382b;
      --hrm-win-ring: rgba(52, 211, 153, 0.22);
      --hrm-win-ink: #d1fae5;
      --hrm-win-badge-bg: #10b981;
      --hrm-win-badge-ink: #052e16;
      --hrm-win-sub: #a7f3d0;
      letter-spacing: 0.01em;
    }

    #hh-rapid-map-modal.open { display: flex; }

    /* Header */
    .hrm-header {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: calc(7px + env(safe-area-inset-top, 0px)) 16px 7px;
      background: var(--hrm-header-bg);
      border-bottom: 1px solid var(--hrm-border);
      flex-shrink: 0;
    }
    .hrm-head-left {
      display: flex;
      align-items: center;
      gap: 9px;
      min-width: 0;
      flex: 1 1 280px;
    }
    .hrm-badge {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-size: 0.74rem;
      font-weight: 800;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: var(--hrm-badge-ink);
      background: var(--hrm-badge-bg);
      border-radius: 7px;
      padding: 5px 9px;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .hrm-select {
      flex: 1 1 260px;
      min-width: 160px;
      max-width: 680px;
      height: 36px;
      font-family: inherit;
      font-size: 15px;
      font-weight: 700;
      color: var(--hrm-ink);
      background: var(--hrm-card-bg);
      border: 1px solid var(--hrm-border-strong);
      border-radius: 8px;
      padding: 0 11px;
      cursor: pointer;
    }
    .hrm-head-right {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
    }
    .hrm-hbtn {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      height: 34px;
      padding: 0 11px;
      border-radius: 8px;
      border: 1px solid var(--hrm-btn-border);
      background: var(--hrm-btn-bg);
      color: var(--hrm-btn-ink);
      font-family: inherit;
      font-size: 0.78rem;
      font-weight: 700;
      cursor: pointer;
      white-space: nowrap;
    }
    .hrm-hbtn:hover { background: var(--hrm-btn-hover); }
    .hrm-hbtn.autonext-on {
      background: var(--hrm-win-bg);
      border-color: var(--hrm-win-border);
      color: var(--hrm-win-ink);
    }
    .hrm-hbtn.quickstory {
      background: var(--hrm-quickstory-bg);
      border-color: var(--hrm-quickstory-border);
      color: var(--hrm-quickstory-ink);
    }
    .hrm-hbtn.hrm-print-pack {
      background: var(--hrm-btn-bg);
      border-color: var(--hrm-btn-border);
      color: var(--hrm-btn-ink);
    }
    @media (max-width: 860px) {
      .hrm-hbtn.hrm-print-pack { display: none !important; }
    }
    body.hh-mobile-pupil-mode:not(.staff-mode-active) #hh-rapid-map-modal .hrm-print-pack {
      display: none !important;
    }
    .hrm-hbtn.close {
      background: var(--hrm-close-bg);
      border-color: var(--hrm-close-border);
      color: var(--hrm-close-ink);
      padding: 0 11px;
    }

    /* Key Topic Filter Bar */
    .hrm-kt-bar {
      display: none;
      align-items: center;
      gap: 6px;
      padding: 5px 16px;
      background: var(--hrm-ktbar-bg);
      border-bottom: 1px solid var(--hrm-border);
      overflow-x: auto;
      flex-shrink: 0;
    }
    .hrm-kt-bar.visible { display: flex; }
    .hrm-kt-pill {
      appearance: none;
      border: 1px solid var(--hrm-border-strong);
      background: var(--hrm-card-bg);
      color: var(--hrm-ink-2);
      border-radius: 999px;
      padding: 3px 12px;
      font-family: inherit;
      font-size: 0.74rem;
      font-weight: 700;
      cursor: pointer;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .hrm-kt-pill:hover { background: var(--hrm-btn-hover); }
    .hrm-kt-pill.active {
      background: var(--hrm-win-badge-bg);
      border-color: var(--hrm-win-badge-bg);
      color: var(--hrm-win-badge-ink);
    }

    /* Main Scroll & Stage */
    .hrm-scroll {
      flex: 1 1 auto;
      overflow-y: auto;
      padding: 8px 14px;
      display: flex;
      justify-content: center;
      align-items: flex-start;
    }
    .hrm-stage {
      width: 100%;
      max-width: 780px;
      background: var(--hrm-stage-bg);
      border: 1px solid var(--hrm-border);
      border-radius: 16px;
      padding: 10px 12px;
      display: flex;
      flex-direction: column;
      gap: 7px;
      box-shadow: var(--hrm-shadow);
    }

    /* Question Banner + 2-Step Phase Strip */
    .hrm-root {
      display: flex;
      flex-direction: column;
      gap: 6px;
      border: 1px solid var(--hrm-border);
      border-left: 5px solid var(--hrm-badge-bg);
      border-radius: 12px;
      padding: 8px 12px;
      background: var(--hrm-card-bg);
      box-shadow: var(--hrm-card-shadow);
    }
    .hrm-root-main {
      min-width: 0;
      cursor: pointer;
    }
    .hrm-root-eyebrow {
      display: inline-block;
      font-size: 0.68rem;
      font-weight: 700;
      letter-spacing: 0.02em;
      color: var(--hrm-eyebrow-ink);
      background: var(--hrm-eyebrow-bg);
      padding: 2px 8px;
      border-radius: 999px;
      margin-bottom: 3px;
    }
    .hrm-root-title {
      font-family: 'Outfit', 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      font-size: clamp(1.04rem, 3vw, 1.34rem);
      font-weight: 800;
      line-height: 1.18;
      color: var(--hrm-ink);
    }
    .hrm-phase-strip {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      flex-shrink: 0;
      flex-wrap: wrap;
    }
    .hrm-phase-pill {
      appearance: none;
      font-family: inherit;
      font-size: 0.68rem;
      font-weight: 700;
      padding: 3px 9px;
      border-radius: 999px;
      border: 1px solid var(--hrm-border-strong);
      background: var(--hrm-card-muted-bg);
      color: var(--hrm-ink-muted);
      cursor: pointer;
      white-space: nowrap;
      transition: background-color 0.18s ease, border-color 0.18s ease, color 0.18s ease;
    }
    .hrm-phase-pill.is-now-p1 {
      background: var(--hrm-p1-bg);
      border-color: var(--hrm-p1-border);
      color: var(--hrm-p1-ink);
    }
    .hrm-phase-pill.is-now-p2 {
      background: var(--hrm-win-bg);
      border-color: var(--hrm-win-border);
      color: var(--hrm-win-ink);
    }
    .hrm-phase-arrow {
      font-size: 0.72rem;
      color: var(--hrm-ink-muted);
      font-weight: 700;
    }

    /* Left Factor Spine (Neutral resting — 3-role colour restraint) */
    .hrm-spine {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: 7px;
      padding-left: 32px;
    }
    .hrm-spine::before {
      content: "";
      position: absolute;
      left: 12px;
      top: 6px;
      bottom: 6px;
      width: 2.5px;
      background: var(--hrm-spine-line);
      border-radius: 2px;
    }
    .hrm-node {
      position: relative;
      border-radius: 13px;
      border: 1.5px solid var(--hrm-border-strong);
      background: var(--hrm-card-bg);
      padding: 7px 11px;
      cursor: pointer;
      opacity: 0.44;
      box-shadow: var(--hrm-card-shadow);
      transition: opacity 0.2s ease, border-color 0.2s ease, background-color 0.2s ease, box-shadow 0.2s ease;
    }
    .hrm-node::before {
      content: attr(data-num);
      position: absolute;
      left: -32px;
      top: 50%;
      transform: translateY(-50%);
      width: 24px;
      height: 24px;
      border-radius: 999px;
      background: var(--hrm-card-muted-bg);
      color: var(--hrm-ink-muted);
      border: 1.5px solid var(--hrm-border-strong);
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 800;
      font-size: 0.76rem;
      transition: background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease;
    }
    .hrm-node.revealed {
      opacity: 0.94;
      border-color: var(--hrm-border-strong);
    }
    .hrm-node.revealed::before {
      background: var(--hrm-badge-bg);
      border-color: var(--hrm-badge-bg);
      color: var(--hrm-badge-ink);
    }
    .hrm-node.dim {
      opacity: 0.84;
    }
    .hrm-node.p1-active {
      opacity: 1;
      background: var(--hrm-p1-bg);
      border-color: var(--hrm-p1-border);
      box-shadow: 0 0 0 3px var(--hrm-p1-ring);
    }
    .hrm-node.p1-active::before {
      background: var(--hrm-p1-border);
      border-color: var(--hrm-p1-border);
      color: #ffffff;
    }
    .hrm-node.p2-active {
      opacity: 1;
      background: var(--hrm-p2-bg);
      border-color: var(--hrm-p2-border);
      box-shadow: 0 0 0 3px var(--hrm-p2-ring);
    }
    .hrm-node.p2-active::before {
      background: var(--hrm-p2-border);
      border-color: var(--hrm-p2-border);
      color: #ffffff;
    }
    .hrm-node.winner {
      opacity: 1;
      background: var(--hrm-win-bg);
      border-color: var(--hrm-win-border);
      box-shadow: 0 0 0 3px var(--hrm-win-ring);
    }
    .hrm-node.winner::before {
      background: var(--hrm-win-badge-bg);
      border-color: var(--hrm-win-badge-bg);
      color: var(--hrm-win-badge-ink);
    }

    .hrm-node-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      min-height: 19px;
    }
    .hrm-node-tag {
      font-size: 0.68rem;
      font-weight: 800;
      letter-spacing: 0.05em;
      color: var(--hrm-ink-muted);
      text-transform: uppercase;
    }
    .hrm-node.p1-active .hrm-node-tag { color: var(--hrm-p1-ink); }
    .hrm-node.p2-active .hrm-node-tag { color: var(--hrm-p2-ink); }
    .hrm-node.winner .hrm-node-tag { color: var(--hrm-win-ink); }

    .hrm-win-pill {
      display: inline-flex;
      align-items: center;
      visibility: hidden;
      opacity: 0;
      pointer-events: none;
      background: var(--hrm-win-badge-bg);
      color: var(--hrm-win-badge-ink);
      font-size: 0.62rem;
      font-weight: 800;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      padding: 2px 8px;
      border-radius: 999px;
      transition: opacity 0.18s ease;
    }
    .hrm-node.winner .hrm-win-pill { visibility: visible; opacity: 1; }

    .hrm-node-head {
      font-size: clamp(0.96rem, 2.6vw, 1.14rem);
      font-weight: 800;
      margin-top: 0;
      color: var(--hrm-ink);
      line-height: 1.24;
    }
    .hrm-head-wrap {
      position: relative;
      margin-top: 2px;
    }
    .hrm-chips-wrap {
      position: relative;
      margin-top: 6px;
    }
    .hrm-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 5px;
      margin-top: 0;
    }
    .hrm-chip {
      font-size: 0.74rem;
      font-weight: 700;
      color: var(--hrm-chip-ink);
      background: var(--hrm-chip-bg);
      border: 1.2px solid var(--hrm-chip-border);
      border-radius: 999px;
      padding: 2px 9px;
      line-height: 1.3;
      transition: opacity 0.18s ease, border-color 0.18s ease, background-color 0.18s ease;
    }
    .hrm-chip.chip-dim { opacity: 0.18; }
    .hrm-node.p1-active .hrm-chip.pop {
      border-color: var(--hrm-p1-border);
      background: var(--hrm-card-bg);
      color: var(--hrm-p1-ink);
    }
    .hrm-node.winner .hrm-chip {
      border-color: var(--hrm-win-border);
      background: var(--hrm-card-bg);
    }

    /* Locked zero-jump Judgement Bar */
    .hrm-jbar {
      position: relative;
      margin-top: 6px;
      border-radius: 8px;
      padding: 5px 9px;
      font-size: 0.76rem;
      border: 1.2px dashed var(--hrm-ph-border);
      background: var(--hrm-ph-bg);
      color: var(--hrm-ph-ink);
      display: grid;
      align-items: center;
      line-height: 1.34;
    }
    .hrm-jbar > span { grid-area: 1 / 1; }
    .hrm-jbar-ph {
      letter-spacing: 0.04em;
      font-weight: 700;
      font-size: 0.68rem;
      visibility: visible;
      opacity: 1;
    }
    .hrm-jbar-real {
      display: flex;
      align-items: baseline;
      gap: 6px;
      font-weight: 700;
      visibility: hidden;
      opacity: 0;
    }
    .hrm-jbar.stamped {
      border-style: solid;
      border-color: var(--hrm-jbar-border);
      background: var(--hrm-jbar-bg);
      color: var(--hrm-jbar-ink);
    }
    .hrm-jbar.stamped .hrm-jbar-ph { visibility: hidden; opacity: 0; }
    .hrm-jbar.stamped .hrm-jbar-real { visibility: visible; opacity: 1; }
    .hrm-node.winner .hrm-jbar.stamped {
      border-color: var(--hrm-win-border);
      background: var(--hrm-card-bg);
      color: var(--hrm-win-ink);
    }
    .hrm-jrole {
      font-size: 0.66rem;
      font-weight: 800;
      letter-spacing: 0.03em;
      color: var(--hrm-jbar-role);
      text-transform: uppercase;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .hrm-node.winner .hrm-jrole { color: var(--hrm-win-border); }

    /* Right wing hidden on mobile; right column wrapper unwraps so Judgement sits below chips */
    .hrm-node-right { display: contents; }
    .hrm-node-deeper { display: none; }
    .hrm-bottom-bar { display: contents; }
    .hrm-side-caption { display: none; }

    /* Tappable Going Deeper Spotlight Pop-Up */
    .hrm-deeper-modal {
      display: none;
      position: absolute;
      inset: 0;
      z-index: 25;
      background: rgba(12, 35, 64, 0.44);
      backdrop-filter: blur(3px);
      align-items: center;
      justify-content: center;
      padding: 20px;
    }
    #hh-rapid-map-modal.hrm-dark .hrm-deeper-modal {
      background: rgba(4, 9, 20, 0.68);
    }
    .hrm-deeper-modal.open { display: flex; }
    .hrm-pop-card {
      width: 100%;
      max-width: 620px;
      background: var(--hrm-card-bg);
      border: 1.5px solid var(--hrm-border-strong);
      border-radius: 16px;
      padding: 20px 22px;
      box-shadow: 0 24px 60px rgba(12, 35, 64, 0.24);
      display: flex;
      flex-direction: column;
      gap: 12px;
      color: var(--hrm-ink);
    }
    .hrm-pop-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }
    .hrm-pop-eyebrow {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 0.72rem;
      font-weight: 800;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: var(--hrm-eyebrow-ink);
      background: var(--hrm-eyebrow-bg);
      padding: 3px 10px;
      border-radius: 999px;
    }
    .hrm-pop-x {
      width: 32px;
      height: 32px;
      border-radius: 8px;
      border: 1px solid var(--hrm-border-strong);
      background: var(--hrm-card-muted-bg);
      color: var(--hrm-ink);
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 0.9rem;
    }
    .hrm-pop-x:hover { background: var(--hrm-btn-hover); }
    .hrm-pop-title {
      font-family: 'Outfit', 'Inter', -apple-system, sans-serif;
      font-size: clamp(1.25rem, 2.2vw, 1.58rem);
      font-weight: 800;
      line-height: 1.2;
      color: var(--hrm-ink);
    }
    .hrm-pop-detail {
      font-size: 1.02rem;
      line-height: 1.55;
      color: var(--hrm-ink-2);
    }
    .hrm-pop-link {
      display: flex;
      align-items: flex-start;
      gap: 9px;
      background: var(--hrm-jbar-bg);
      border-left: 4px solid var(--hrm-jbar-border);
      padding: 10px 14px;
      border-radius: 0 10px 10px 0;
      font-size: 0.93rem;
      line-height: 1.45;
      color: var(--hrm-jbar-ink);
      font-weight: 600;
    }
    .hrm-pop-arrow {
      color: var(--hrm-jbar-role);
      font-weight: 900;
      flex-shrink: 0;
      line-height: 1.45;
    }
    .hrm-pop-foot {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding-top: 4px;
    }
    .hrm-pop-hint {
      font-size: 0.75rem;
      color: var(--hrm-ink-muted);
      font-weight: 600;
    }
    .hrm-pop-btn {
      font-family: inherit;
      font-size: 0.84rem;
      font-weight: 800;
      padding: 8px 16px;
      border-radius: 9px;
      border: 1px solid var(--hrm-play-bg);
      background: var(--hrm-play-bg);
      color: var(--hrm-play-ink);
      cursor: pointer;
    }
    .hrm-pop-btn:hover { opacity: 0.92; }
    .hrm-deeper-chip.is-interactive,
    .hrm-deeper-wing-chip.is-interactive {
      font-family: inherit;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      transition: border-color 0.16s ease, background-color 0.16s ease, color 0.16s ease, box-shadow 0.16s ease;
    }
    .hrm-deeper-chip.is-interactive:hover,
    .hrm-deeper-wing-chip.is-interactive:hover {
      border-color: var(--hrm-p1-border);
      background: var(--hrm-card-bg);
      color: var(--hrm-p1-ink);
      box-shadow: 0 0 0 2px var(--hrm-p1-ring);
    }
    .hrm-deeper-chip.is-interactive:focus-visible,
    .hrm-deeper-wing-chip.is-interactive:focus-visible {
      outline: 2px solid var(--hrm-p1-border);
      outline-offset: 2px;
    }
    .hrm-deeper-ico {
      font-size: 0.62em;
      opacity: 0.68;
      flex-shrink: 0;
    }
    .hrm-deeper-tap-hint {
      font-weight: 600;
      text-transform: none;
      letter-spacing: 0;
      opacity: 0.88;
    }

    /* Verdict Card */
    .hrm-verdict {
      position: relative;
      border-radius: 13px;
      border: 1.5px solid var(--hrm-border-strong);
      background: var(--hrm-card-muted-bg);
      padding: 8px 12px;
      cursor: pointer;
      opacity: 0.52;
      box-shadow: var(--hrm-card-shadow);
      transition: opacity 0.22s ease, border-color 0.2s ease, background-color 0.2s ease, box-shadow 0.2s ease;
    }
    .hrm-verdict.active {
      opacity: 1;
      border-color: var(--hrm-win-border);
      background: var(--hrm-win-bg);
      box-shadow: 0 0 0 3px var(--hrm-win-ring);
    }
    .hrm-vbadge {
      display: inline-block;
      background: var(--hrm-win-badge-bg);
      color: var(--hrm-win-badge-ink);
      font-size: 0.64rem;
      font-weight: 800;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      padding: 2.5px 9px;
      border-radius: 999px;
      margin-bottom: 4px;
    }
    .hrm-vhead {
      font-family: 'Outfit', 'Inter', -apple-system, sans-serif;
      font-size: clamp(1rem, 2.8vw, 1.2rem);
      font-weight: 800;
      color: var(--hrm-ink);
      line-height: 1.2;
    }
    .hrm-verdict.active .hrm-vhead { color: var(--hrm-win-ink); }
    .hrm-vsub {
      font-size: 0.8rem;
      color: var(--hrm-ink-2);
      margin-top: 3px;
      font-weight: 600;
      line-height: 1.35;
    }
    .hrm-verdict.active .hrm-vsub { color: var(--hrm-win-sub); }
    .hrm-counter {
      margin-top: 6px;
      padding-top: 6px;
      border-top: 1px dashed var(--hrm-border-strong);
      font-size: 0.74rem;
      color: var(--hrm-ink-2);
      line-height: 1.36;
    }
    .hrm-verdict.active .hrm-counter {
      border-top-color: rgba(4, 120, 87, 0.35);
      color: var(--hrm-win-ink);
    }
    .hrm-counter.counter-active {
      background: var(--hrm-p2-bg);
      border-top-style: solid;
      border-top-color: var(--hrm-p2-border);
      border-radius: 0 0 8px 8px;
      margin: 6px -6px -4px;
      padding: 6px 8px 5px;
      color: var(--hrm-p2-ink);
    }
    .hrm-counter.counter-active strong {
      color: var(--hrm-p2-border);
    }
    .hrm-counter strong {
      font-size: 0.66rem;
      font-weight: 800;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: var(--hrm-ink-muted);
      margin-right: 4px;
    }
    .hrm-verdict.active .hrm-counter strong { color: var(--hrm-win-border); }

    /* Always-on Silent "Going Deeper" Panel */
    .hrm-deeper {
      position: relative;
      border-radius: 13px;
      border: 1px solid var(--hrm-border);
      background: var(--hrm-card-muted-bg);
      padding: 9px 12px;
      display: flex;
      flex-direction: column;
      gap: 6px;
      cursor: default;
    }
    .hrm-deeper.hrm-blurt { cursor: pointer; }
    .hrm-deeper-head {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
    }
    .hrm-deeper-title {
      font-size: 0.72rem;
      font-weight: 800;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: var(--hrm-ink);
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .hrm-deeper-sub {
      font-size: 0.68rem;
      color: var(--hrm-ink-muted);
      font-weight: 600;
    }
    .hrm-deeper-list {
      display: flex;
      flex-direction: column;
      gap: 5px;
    }
    .hrm-deeper-row {
      display: flex;
      align-items: center;
      gap: 7px;
    }
    .hrm-deeper-num {
      width: 20px;
      height: 20px;
      border-radius: 999px;
      background: var(--hrm-card-bg);
      border: 1px solid var(--hrm-border-strong);
      color: var(--hrm-ink);
      font-size: 0.68rem;
      font-weight: 800;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .hrm-deeper-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
      min-width: 0;
    }
    .hrm-deeper-chip {
      font-size: 0.7rem;
      font-weight: 600;
      color: var(--hrm-ink-2);
      background: var(--hrm-card-bg);
      border: 1px solid var(--hrm-border);
      border-radius: 999px;
      padding: 2px 8px;
      line-height: 1.28;
    }

    /* Hide & Blurt — Solid Dashed Reveal Covers (zero blur, zero layout shift, zero winner spoiler) */
    .hrm-verdict-body {
      position: relative;
    }
    .hrm-cover {
      position: absolute;
      inset: 0;
      display: none;
      align-items: center;
      justify-content: center;
      gap: 6px;
      border-radius: 9px;
      border: 1.5px dashed var(--hrm-border-strong);
      background: var(--hrm-card-muted-bg);
      color: var(--hrm-ink-2);
      font-family: inherit;
      font-size: 0.74rem;
      font-weight: 700;
      padding: 0 10px;
      text-align: center;
      cursor: pointer;
      z-index: 3;
      user-select: none;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      transition: border-color 0.16s ease, background-color 0.16s ease, color 0.16s ease;
    }
    .hrm-cover:hover {
      border-color: var(--hrm-p1-border);
      background: var(--hrm-card-bg);
      color: var(--hrm-p1-ink);
    }
    .hrm-cover-head {
      font-size: 0.7rem;
      justify-content: flex-start;
      border-radius: 7px;
      padding: 0 9px;
    }
    .hrm-cover-core {
      border-radius: 8px;
      justify-content: flex-start;
    }
    .hrm-cover-right {
      flex-direction: column;
      gap: 4px;
      white-space: normal;
      line-height: 1.28;
      border-radius: 10px;
      padding: 8px 14px;
    }
    .hrm-cover-right .hrm-cover-sub {
      font-size: 0.67rem;
      font-weight: 600;
      color: var(--hrm-ink-muted);
    }
    .hrm-cover-jbar {
      border-radius: 7px;
      font-size: 0.66rem;
      padding: 0 8px;
    }
    .hrm-cover-verdict {
      border-radius: 10px;
      margin-top: 2px;
      font-size: 0.78rem;
    }
    .hrm-cover-deeper {
      border-radius: 10px;
      font-size: 0.7rem;
    }

    /* Suppress winner emerald styling & badge while Verdict is still hidden */
    #hh-rapid-map-modal.hrm-blurt-active:not(.verdict-revealed) .hrm-node.winner {
      background: var(--hrm-card-bg);
      border-color: var(--hrm-border-strong);
      box-shadow: var(--hrm-card-shadow);
    }
    #hh-rapid-map-modal.hrm-blurt-active:not(.verdict-revealed) .hrm-node.winner::before {
      background: var(--hrm-badge-bg);
      border-color: var(--hrm-badge-bg);
      color: var(--hrm-badge-ink);
    }
    #hh-rapid-map-modal.hrm-blurt-active:not(.verdict-revealed) .hrm-node.winner .hrm-node-tag {
      color: var(--hrm-ink-muted);
    }
    #hh-rapid-map-modal.hrm-blurt-active:not(.verdict-revealed) .hrm-win-pill {
      visibility: hidden !important;
      opacity: 0 !important;
    }
    #hh-rapid-map-modal.hrm-blurt-active:not(.verdict-revealed) .hrm-node.winner .hrm-node-right {
      border-left-color: var(--hrm-border-strong);
    }
    #hh-rapid-map-modal.hrm-blurt-active:not(.verdict-revealed) .hrm-verdict.active {
      background: var(--hrm-card-muted-bg);
      border-color: var(--hrm-border-strong);
      box-shadow: var(--hrm-card-shadow);
    }
    #hh-rapid-map-modal.hrm-blurt-active:not(.verdict-revealed) .hrm-node.winner .hrm-jbar.stamped {
      border-color: var(--hrm-jbar-border);
      background: var(--hrm-jbar-bg);
      color: var(--hrm-jbar-ink);
    }
    #hh-rapid-map-modal.hrm-blurt-active:not(.verdict-revealed) .hrm-node.winner .hrm-chip {
      border-color: var(--hrm-chip-border);
      background: var(--hrm-chip-bg);
    }

    /* Core facts cover (Left half) */
    .hrm-node.hrm-blurt:not(.peek-core) .hrm-chips {
      visibility: hidden;
      opacity: 0;
      pointer-events: none;
    }
    .hrm-node.hrm-blurt:not(.peek-core) .hrm-cover-core { display: flex; }

    /* Factor heading stays visible in Cued mode; covered ONLY in Full Blank mode */
    #hh-rapid-map-modal.hrm-blurt-blank .hrm-node.hrm-blurt:not(.peek-core) .hrm-node-head {
      visibility: hidden;
      opacity: 0;
      pointer-events: none;
    }
    #hh-rapid-map-modal.hrm-blurt-blank .hrm-node.hrm-blurt:not(.peek-core) .hrm-cover-head {
      display: flex;
    }

    /* Right half (Judgement + Going Deeper) — desktop single solid cover */
    @media (min-width: 1080px) {
      .hrm-node.hrm-blurt:not(.peek-right) .hrm-jbar,
      .hrm-node.hrm-blurt:not(.peek-right) .hrm-node-deeper {
        visibility: hidden;
        opacity: 0;
        pointer-events: none;
      }
      .hrm-node.hrm-blurt:not(.peek-right) .hrm-cover-right { display: flex; }
      .hrm-cover-jbar { display: none !important; }
    }
    /* Mobile (< 1080px): right wrapper is display:contents, so cover Judgement & Deeper separately */
    @media (max-width: 1079px) {
      .hrm-cover-right { display: none !important; }
      .hrm-node.hrm-blurt:not(.peek-right) .hrm-jbar-ph,
      .hrm-node.hrm-blurt:not(.peek-right) .hrm-jbar-real {
        visibility: hidden;
        opacity: 0;
        pointer-events: none;
      }
      .hrm-node.hrm-blurt:not(.peek-right) .hrm-cover-jbar { display: flex; }
    }

    /* Verdict & mobile Going Deeper covers */
    #hrm-verdict.hrm-blurt:not(.peek) .hrm-vhead,
    #hrm-verdict.hrm-blurt:not(.peek) .hrm-vsub,
    #hrm-verdict.hrm-blurt:not(.peek) .hrm-counter {
      visibility: hidden;
      opacity: 0;
      pointer-events: none;
    }
    #hrm-verdict.hrm-blurt:not(.peek) .hrm-cover-verdict { display: flex; }

    #hrm-deeper-mobile.hrm-blurt:not(.peek) .hrm-deeper-list {
      visibility: hidden;
      opacity: 0;
      pointer-events: none;
    }
    #hrm-deeper-mobile.hrm-blurt:not(.peek) .hrm-cover-deeper { display: flex; }

    .hrm-btn.hrm-blurt-level {
      border-color: var(--hrm-p2-border);
      background: var(--hrm-p2-bg);
      color: var(--hrm-p2-ink);
    }
    #hh-rapid-map-modal .hrm-btn.hrm-blurt-level.is-blank {
      background: var(--hrm-p2-border);
      border-color: var(--hrm-p2-border);
      color: #ffffff;
    }
    #hh-rapid-map-modal.hrm-dark .hrm-btn.hrm-blurt-level.is-blank {
      background: #d97706;
      border-color: #d97706;
      color: #ffffff;
    }
    #hh-rapid-map-modal.hrm-blurt-active:not(.verdict-revealed) .hrm-vbadge {
      background: var(--hrm-badge-bg);
      color: var(--hrm-badge-ink);
    }

    /* Bottom Dock */
    .hrm-dock {
      flex-shrink: 0;
      background: var(--hrm-dock-bg);
      border-top: 1px solid var(--hrm-border);
      padding: 6px 16px calc(7px + env(safe-area-inset-bottom, 0px));
      display: flex;
      justify-content: center;
    }
    .hrm-dock-inner {
      width: 100%;
      max-width: 780px;
      display: flex;
      flex-direction: column;
      gap: 5px;
    }
    .hrm-caption {
      height: 46px;
      min-height: 46px;
      max-height: 46px;
      overflow: hidden;
      background: var(--hrm-card-bg);
      border: 1px solid var(--hrm-border);
      border-radius: 9px;
      padding: 4px 10px;
      font-size: 0.78rem;
      line-height: 1.28;
      color: var(--hrm-ink-2);
      display: flex;
      align-items: center;
      justify-content: center;
      text-align: center;
      font-weight: 500;
    }
    .hrm-caption.blurt-hidden { color: var(--hrm-blurt-ink); font-weight: 700; }
    #hh-rapid-map-modal.captions-off .hrm-caption,
    #hh-rapid-map-modal.captions-off .hrm-side-cap-txt {
      color: var(--hrm-ink-muted);
      font-style: normal;
      font-weight: 600;
      opacity: 0.65;
    }

    /* Progress Scrub Bar + Pass-2 Notch */
    .hrm-track {
      position: relative;
      width: 100%;
      height: 8px;
      border-radius: 999px;
      background: var(--hrm-track-bg);
      overflow: visible;
      cursor: pointer;
    }
    .hrm-fill {
      height: 100%;
      width: 0%;
      border-radius: 999px;
      background: linear-gradient(90deg, var(--hrm-p1-border), var(--hrm-win-border));
    }
    .hrm-p2-notch {
      display: none;
      position: absolute;
      top: -3px;
      bottom: -3px;
      width: 2.5px;
      background: var(--hrm-ink);
      border-radius: 2px;
      transform: translateX(-50%);
      pointer-events: none;
    }
    .hrm-p2-notch.visible { display: block; }

    .hrm-controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .hrm-grp {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
    }
    .hrm-btn {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-family: inherit;
      font-size: 0.78rem;
      font-weight: 700;
      border-radius: 9px;
      border: 1px solid var(--hrm-btn-border);
      background: var(--hrm-btn-bg);
      color: var(--hrm-btn-ink);
      padding: 6px 10px;
      cursor: pointer;
      white-space: nowrap;
    }
    .hrm-btn:hover { background: var(--hrm-btn-hover); }
    .hrm-btn:focus-visible,
    .hrm-hbtn:focus-visible,
    .hrm-kt-pill:focus-visible,
    .hrm-phase-pill:focus-visible,
    .hrm-cover:focus-visible {
      outline: 2px solid var(--hrm-p1-border);
      outline-offset: 2px;
    }
    .hrm-btn.hrm-recall-coach.is-on {
      background: var(--hrm-p1-bg);
      border-color: var(--hrm-p1-border);
      color: var(--hrm-p1-ink);
    }
    .hrm-caption.recall-paused,
    .hrm-side-caption.recall-paused .hrm-side-cap-txt {
      color: var(--hrm-p1-ink);
      font-weight: 700;
    }
    .hrm-sr-status {
      position: absolute;
      width: 1px;
      height: 1px;
      margin: -1px;
      padding: 0;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
      border: 0;
    }
    .hrm-btn:disabled { opacity: 0.42; cursor: default; }
    .hrm-btn.play {
      background: var(--hrm-play-bg);
      color: var(--hrm-play-ink);
      border-color: var(--hrm-play-bg);
      padding: 6px 13px;
    }
    .hrm-btn.blurt-on {
      background: var(--hrm-win-bg);
      border-color: var(--hrm-win-border);
      color: var(--hrm-win-ink);
    }
    .hrm-btn.cap-on {
      border-color: var(--hrm-p1-border);
      color: var(--hrm-p1-ink);
      background: var(--hrm-p1-bg);
    }
    .hrm-btn.spd { padding: 5px 8px; font-size: 0.73rem; }
    .hrm-btn.spd.sel {
      background: var(--hrm-btn-active-bg);
      border-color: var(--hrm-btn-active-border);
      color: var(--hrm-btn-active-ink);
    }
    .hrm-time {
      font-size: 0.74rem;
      color: var(--hrm-ink-muted);
      font-variant-numeric: tabular-nums;
      margin-left: 3px;
      font-weight: 600;
    }
    .hrm-foot {
      text-align: center;
      font-size: 0.7rem;
      color: var(--hrm-ink-muted);
      line-height: 1.35;
    }

    /* Widescreen Desktop & Classroom Projector (>= 1080px) — Zero-Gap 2-Col Split Cards */
    @media (min-width: 1080px) {
      .hrm-scroll { padding: 8px 18px; align-items: flex-start; }
      .hrm-stage {
        max-width: min(1480px, calc(100vw - 32px));
        margin: auto 0;
        padding: 12px 16px;
        display: flex;
        flex-direction: column;
        gap: 9px;
      }
      .hrm-root {
        flex-direction: row;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        padding: 8px 16px;
      }
      .hrm-root-eyebrow { font-size: 0.7rem; margin-bottom: 2px; }
      .hrm-root-title { font-size: clamp(1.22rem, 1.65vw, 1.54rem); }
      .hrm-phase-pill { font-size: 0.72rem; padding: 4px 11px; }

      .hrm-spine {
        gap: 9px;
        padding-left: 38px;
      }
      .hrm-spine::before { left: 15px; width: 3px; }
      .hrm-node {
        display: grid;
        grid-template-columns: minmax(0, 1.02fr) minmax(0, 1.18fr);
        gap: 0 18px;
        align-items: center;
        padding: 11px 16px;
      }
      .hrm-node.no-deeper {
        grid-template-columns: minmax(0, 1.02fr) minmax(0, 1.18fr);
      }
      .hrm-node::before {
        left: -38px;
        width: 28px;
        height: 28px;
        font-size: 0.84rem;
      }
      .hrm-node-core {
        display: flex;
        flex-direction: column;
        justify-content: center;
        min-width: 0;
      }
      .hrm-node-tag { font-size: 0.7rem; }
      .hrm-node-head { font-size: 1.14rem; margin-top: 0; }
      .hrm-chips-wrap { margin-top: 6px; }
      .hrm-chips { gap: 6px; margin-top: 0; }
      .hrm-chip { font-size: 0.8rem; padding: 2.5px 10px; }

      .hrm-node-right {
        position: relative;
        display: flex;
        flex-direction: column;
        justify-content: center;
        gap: 7px;
        padding-left: 18px;
        border-left: 1px dashed var(--hrm-border-strong);
        align-self: stretch;
        min-width: 0;
      }
      .hrm-node.p1-active .hrm-node-right { border-left-color: rgba(29, 78, 216, 0.35); }
      .hrm-node.p2-active .hrm-node-right { border-left-color: rgba(180, 83, 9, 0.35); }
      .hrm-node.winner .hrm-node-right { border-left-color: rgba(4, 120, 87, 0.35); }
      .hrm-jbar { font-size: 0.82rem; padding: 6px 11px; margin-top: 0; }
      .hrm-jrole { font-size: 0.68rem; }

      .hrm-node-deeper {
        display: flex;
        flex-direction: column;
        justify-content: center;
        gap: 5px;
        min-width: 0;
      }
      .hrm-deeper-wing-lbl {
        font-size: 0.62rem;
        font-weight: 800;
        letter-spacing: 0.05em;
        text-transform: uppercase;
        color: var(--hrm-ink-muted);
        display: inline-flex;
        align-items: center;
        gap: 5px;
      }
      .hrm-deeper-wing-chips {
        display: flex;
        flex-wrap: wrap;
        gap: 5px;
      }
      .hrm-deeper-wing-chip {
        font-size: 0.74rem;
        font-weight: 600;
        color: var(--hrm-ink-2);
        background: var(--hrm-card-muted-bg);
        border: 1px solid var(--hrm-border);
        border-radius: 999px;
        padding: 2.5px 10px;
        line-height: 1.28;
      }
      .hrm-node.p1-active .hrm-deeper-wing-chip,
      .hrm-node.p2-active .hrm-deeper-wing-chip,
      .hrm-node.winner .hrm-deeper-wing-chip {
        background: var(--hrm-card-bg);
      }

      .hrm-bottom-bar {
        display: grid;
        grid-template-columns: minmax(0, 1.25fr) minmax(0, 0.95fr);
        gap: 16px;
        padding-left: 38px;
        align-items: stretch;
      }
      .hrm-verdict {
        padding: 11px 16px;
        border-radius: 13px;
        min-height: 102px;
        display: flex;
        flex-direction: column;
        justify-content: center;
      }
      .hrm-vbadge { font-size: 0.65rem; padding: 2px 9px; margin-bottom: 3px; align-self: flex-start; }
      .hrm-vhead { font-size: 1.22rem; line-height: 1.18; }
      .hrm-vsub { font-size: 0.85rem; margin-top: 2px; }
      .hrm-counter { font-size: 0.77rem; margin-top: 5px; padding-top: 5px; }

      .hrm-side-caption {
        display: flex;
        flex-direction: column;
        justify-content: center;
        height: 100%;
        overflow: hidden;
        background: var(--hrm-card-bg);
        border: 1px solid var(--hrm-border);
        border-radius: 13px;
        padding: 10px 15px;
        min-width: 0;
      }
      .hrm-side-cap-lbl {
        font-size: 0.62rem;
        font-weight: 800;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        color: var(--hrm-ink-muted);
        margin-bottom: 3px;
        display: inline-flex;
        align-items: center;
        gap: 5px;
      }
      .hrm-side-cap-txt {
        font-size: 0.89rem;
        line-height: 1.32;
        color: var(--hrm-ink);
        font-weight: 600;
        display: -webkit-box;
        -webkit-line-clamp: 3;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      .hrm-side-caption.blurt-hidden .hrm-side-cap-txt {
        color: var(--hrm-blurt-ink);
        font-weight: 700;
      }

      #hrm-deeper-mobile { display: none !important; }
      .hrm-dock-inner { max-width: min(1480px, calc(100vw - 32px)); }
      .hrm-caption { display: none; }
    }

    /* Extra Breathing Room on Large Classroom Monitors / Projectors (>= 1400px) */
    @media (min-width: 1400px) {
      .hrm-stage { padding: 15px 20px; gap: 11px; }
      .hrm-root { padding: 11px 18px; }
      .hrm-spine { gap: 11px; }
      .hrm-node { padding: 14px 18px; gap: 0 22px; }
      .hrm-node-head { font-size: 1.28rem; }
      .hrm-chip { font-size: 0.86rem; padding: 3px 12px; }
      .hrm-node-right { padding-left: 22px; gap: 9px; }
      .hrm-jbar { font-size: 0.89rem; padding: 7px 13px; }
      .hrm-deeper-wing-lbl { font-size: 0.65rem; }
      .hrm-deeper-wing-chip { font-size: 0.8rem; padding: 3.5px 11px; }
      .hrm-bottom-bar { gap: 20px; }
      .hrm-verdict { padding: 14px 19px; min-height: 114px; }
      .hrm-vhead { font-size: 1.38rem; }
      .hrm-vsub { font-size: 0.93rem; }
      .hrm-counter { font-size: 0.83rem; }
      .hrm-side-caption { padding: 13px 17px; }
      .hrm-side-cap-txt { font-size: 0.97rem; }
    }

    /* Mobile (390px) — keeps Core + Verdict above fold; Going Deeper directly below */
    @media (max-width: 600px) {
      .hrm-header { padding: calc(5px + env(safe-area-inset-top, 0px)) 8px 5px; gap: 4px; }
      .hrm-head-left { flex-basis: 100%; }
      .hrm-head-right { width: 100%; justify-content: flex-end; gap: 4px; }
      .hrm-badge { font-size: 0.63rem; padding: 3px 6px; }
      .hrm-select { height: 30px; font-size: 14px; max-width: none; }
      .hrm-hbtn { height: 28px; padding: 0 7px; font-size: 0.68rem; }
      .hrm-kt-bar { padding: 3px 8px; gap: 5px; }
      .hrm-kt-pill { padding: 2px 9px; font-size: 0.67rem; }
      .hrm-scroll { padding: 5px 8px; }
      .hrm-stage { padding: 6px 8px; gap: 5px; border-radius: 13px; }
      .hrm-root { padding: 5px 8px; gap: 3px; border-left-width: 4px; }
      .hrm-root-eyebrow { font-size: 0.56rem; padding: 1px 6px; margin-bottom: 1px; }
      .hrm-root-title { font-size: 0.93rem; line-height: 1.14; }
      .hrm-phase-strip { gap: 4px; }
      .hrm-phase-pill { font-size: 0.6rem; padding: 1.5px 7px; }
      .hrm-phase-arrow { font-size: 0.6rem; }
      .hrm-spine { padding-left: 25px; gap: 5px; }
      .hrm-spine::before { left: 10px; }
      .hrm-node { padding: 5px 8px; border-radius: 10px; }
      .hrm-node::before { left: -25px; width: 19px; height: 19px; font-size: 0.64rem; }
      .hrm-node-top { min-height: 16px; }
      .hrm-node-tag { font-size: 0.6rem; }
      .hrm-node-head { font-size: 0.87rem; margin-top: 0; }
      .hrm-head-wrap { margin-top: 1px; }
      .hrm-chips-wrap { margin-top: 3px; }
      .hrm-chips { gap: 3px 4px; margin-top: 0; }
      .hrm-chip { font-size: 0.64rem; padding: 1px 6px; }
      .hrm-jbar { font-size: 0.67rem; padding: 3px 6px; margin-top: 3px; line-height: 1.24; }
      .hrm-jrole { font-size: 0.6rem; }
      .hrm-verdict { padding: 6px 9px; border-radius: 11px; }
      .hrm-vbadge { font-size: 0.56rem; padding: 1.5px 7px; margin-bottom: 2px; }
      .hrm-vhead { font-size: 0.91rem; }
      .hrm-vsub { font-size: 0.69rem; margin-top: 1px; }
      .hrm-counter { font-size: 0.66rem; margin-top: 4px; padding-top: 4px; }
      .hrm-deeper { padding: 7px 9px; gap: 5px; }
      .hrm-deeper-chip { font-size: 0.64rem; padding: 1.5px 6px; }
      .hrm-dock { padding: 5px 8px calc(6px + env(safe-area-inset-bottom, 0px)); }
      .hrm-dock-inner { gap: 4px; }
      .hrm-caption { height: 46px; min-height: 46px; max-height: 46px; font-size: 0.74rem; line-height: 1.2; padding: 4px 7px; }
      .hrm-controls { gap: 4px; }
      .hrm-grp { gap: 3px; flex-wrap: nowrap; }
      .hrm-mob-hide { display: none; }
      #hrm-captions-btn .hrm-cap-lbl { display: none; }
      .hrm-cover-core { justify-content: center; }
      .hrm-cover-head { justify-content: center; }
      .hrm-btn { padding: 5px 7px; font-size: 0.7rem; gap: 4px; }
      .hrm-btn.spd { padding: 4px 6px; font-size: 0.66rem; }
      .hrm-time { font-size: 0.69rem; margin-left: 3px; }
      .hrm-foot { display: none; }
    }
  `;
  document.head.appendChild(style);
}

async function loadUnitManifest(unitId) {
  if (manifestCache.has(unitId)) return manifestCache.get(unitId);
  const res = await fetch(`/data/rapid_recap/${encodeURIComponent(unitId)}.json`);
  if (!res.ok) throw new Error(`Could not load Rapid Map manifest for ${unitId} (${res.status})`);
  const json = await res.json();
  manifestCache.set(unitId, json);
  return json;
}

function updateThemeUi() {
  if (!modalEl) return;
  const isDark = activeState.theme === 'dark';
  modalEl.classList.toggle('hrm-dark', isDark);
  const btn = modalEl.querySelector('#hrm-btn-theme');
  if (btn) {
    btn.innerHTML = isDark
      ? '<i class="fa-solid fa-sun"></i> <span>Light</span>'
      : '<i class="fa-solid fa-moon"></i> <span>Dark</span>';
    btn.setAttribute('aria-pressed', String(isDark));
    btn.title = isDark ? 'Switch to Warm Cream classroom theme' : 'Switch to calm Slate Dark mode';
  }
}

function updateCaptionsUi() {
  if (!modalEl) return;
  modalEl.classList.toggle('captions-off', !activeState.captionsOn);
  const btn = modalEl.querySelector('#hrm-captions-btn');
  if (btn) {
    btn.classList.toggle('cap-on', activeState.captionsOn);
    btn.setAttribute('aria-pressed', String(activeState.captionsOn));
  }
  renderCaption();
}

function updateSpeedUi() {
  if (audioEl) {
    audioEl.playbackRate = activeState.speed;
    if ('preservesPitch' in audioEl) audioEl.preservesPitch = true;
  }
  if (!modalEl) return;
  modalEl.querySelectorAll('#hrm-speeds .spd').forEach((b) => {
    const isSel = Math.abs((parseFloat(b.dataset.spd) || 0) - activeState.speed) < 0.01;
    b.classList.toggle('sel', isSel);
    b.setAttribute('aria-pressed', String(isSel));
  });
}

function ensureModal() {
  injectStylesOnce();
  if (modalEl) return modalEl;

  activeState.theme = readSessionTheme();
  activeState.speed = readSessionSpeed();
  activeState.recallCoach = readSessionRecallCoach();

  modalEl = document.createElement('div');
  modalEl.id = 'hh-rapid-map-modal';
  modalEl.setAttribute('role', 'dialog');
  modalEl.setAttribute('aria-modal', 'true');
  modalEl.setAttribute('aria-label', 'HistoryStep 1-Min Recap Player');
  modalEl.innerHTML = `
    <header class="hrm-header">
      <div class="hrm-head-left">
        <span class="hrm-badge"><i class="fa-solid fa-bolt"></i> 1-Min Recap</span>
        <select class="hrm-select" id="hrm-lesson-select" aria-label="Choose lesson 1-Min recap"></select>
      </div>
      <div class="hrm-head-right">
        <a class="hrm-hbtn hrm-print-pack" id="hrm-btn-print-pack" target="_blank" rel="noopener" style="display:none;text-decoration:none;" title="Open printable 1-Min Revision Pack PDF">
          <i class="fa-solid fa-print"></i> <span class="hrm-desktop-lbl">Print Pack</span>
        </a>
        <a class="hrm-hbtn hrm-print-pack" id="hrm-btn-print-cards" target="_blank" rel="noopener" style="display:none;text-decoration:none;" title="Open double-sided A5 Revision Cards PDF">
          <i class="fa-solid fa-layer-group"></i> <span class="hrm-desktop-lbl">Cards</span>
        </a>
        <button type="button" class="hrm-hbtn" id="hrm-btn-theme" aria-pressed="false" title="Switch to calm Slate Dark mode">
          <i class="fa-solid fa-moon"></i> <span>Dark</span>
        </button>
        <button type="button" class="hrm-hbtn autonext-on" id="hrm-btn-autonext" title="Auto-play next recap in list">
          <i class="fa-solid fa-forward-step"></i> <span class="hrm-desktop-lbl">Auto-Next: ON</span>
        </button>
        <button type="button" class="hrm-hbtn quickstory" id="hrm-btn-quickstory" title="Switch to 2-Min Story with museum plates">
          <i class="fa-solid fa-film"></i> <span class="hrm-desktop-lbl">2-Min Story</span>
        </button>
        <button type="button" class="hrm-hbtn close" id="hrm-btn-close" aria-label="Close 1-Min Recap">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>
    </header>
    <div class="hrm-kt-bar" id="hrm-kt-bar" role="tablist" aria-label="Filter by Key Topic"></div>
    <div class="hrm-scroll">
      <div class="hrm-stage" id="hrm-stage">
        <div class="hrm-root" id="hrm-root">
          <div class="hrm-root-main" id="hrm-root-main" title="Tap to restart recap">
            <div class="hrm-root-eyebrow" id="hrm-eyebrow"></div>
            <div class="hrm-root-title" id="hrm-question"></div>
          </div>
          <div class="hrm-phase-strip" id="hrm-phase-strip" aria-label="Recap phases">
            <button type="button" class="hrm-phase-pill is-now-p1" id="hrm-phase-1" title="Jump to 1. Key Facts">1. Key Facts</button>
            <span class="hrm-phase-arrow" aria-hidden="true">→</span>
            <button type="button" class="hrm-phase-pill" id="hrm-phase-2" title="Jump to 2. Weigh &amp; Verdict">2. Weigh &amp; Verdict</button>
          </div>
        </div>
        <div class="hrm-spine" id="hrm-nodes"></div>
        <div class="hrm-bottom-bar" id="hrm-bottom-bar">
          <div class="hrm-verdict" id="hrm-verdict">
            <div class="hrm-vbadge" id="hrm-vbadge"></div>
            <div class="hrm-verdict-body">
              <div class="hrm-vhead" id="hrm-vhead"></div>
              <div class="hrm-vsub" id="hrm-vsub"></div>
              <div class="hrm-counter" id="hrm-counter"></div>
              <div class="hrm-cover hrm-cover-verdict" role="button" tabindex="0"><i class="fa-solid fa-gavel"></i> Which factor wins? Tap to reveal verdict</div>
            </div>
          </div>
          <div class="hrm-side-caption" id="hrm-side-caption">
            <div class="hrm-side-cap-lbl"><i class="fa-solid fa-volume-high"></i> Spoken Recap</div>
            <div class="hrm-side-cap-txt" id="hrm-side-cap-txt"></div>
          </div>
        </div>
        <div class="hrm-deeper" id="hrm-deeper-mobile">
          <div class="hrm-deeper-head">
            <span class="hrm-deeper-title"><i class="fa-solid fa-compass"></i> Going Deeper</span>
            <span class="hrm-deeper-sub">Extra detail to read at your own pace</span>
          </div>
          <div class="hrm-deeper-list" id="hrm-deeper-list"></div>
          <div class="hrm-cover hrm-cover-deeper" role="button" tabindex="0"><i class="fa-solid fa-plus"></i> Tap to reveal Going Deeper clues</div>
        </div>
      </div>
    </div>
    <footer class="hrm-dock">
      <div class="hrm-dock-inner">
        <div class="hrm-caption" id="hrm-caption"></div>
        <div class="hrm-track" id="hrm-track" title="Click to jump">
          <div class="hrm-fill" id="hrm-fill"></div>
          <div class="hrm-p2-notch" id="hrm-p2-notch" title="Weigh &amp; Verdict"></div>
        </div>
        <div class="hrm-controls">
          <div class="hrm-grp">
            <button type="button" class="hrm-btn" id="hrm-prev" title="Previous recap"><i class="fa-solid fa-chevron-left"></i></button>
            <button type="button" class="hrm-btn play" id="hrm-play"><i class="fa-solid fa-play"></i> Play</button>
            <button type="button" class="hrm-btn" id="hrm-next" title="Next recap"><i class="fa-solid fa-chevron-right"></i></button>
            <button type="button" class="hrm-btn" id="hrm-replay" title="Replay from start"><i class="fa-solid fa-rotate-left"></i></button>
            <button type="button" class="hrm-btn" id="hrm-blurt" aria-pressed="false"><i class="fa-solid fa-brain" aria-hidden="true"></i> <span><span class="hrm-mob-hide">Hide &amp; </span>Blurt</span></button>
            <button type="button" class="hrm-btn hrm-blurt-level" id="hrm-blurt-level" aria-pressed="false" style="display:none" title="Toggle between Cued (headings visible) and Full Blank"><i class="fa-solid fa-eye-slash" aria-hidden="true"></i> Full Blank</button>
            <button type="button" class="hrm-btn hrm-recall-coach" id="hrm-recall-coach" aria-pressed="true" style="display:none" title="Auto-pause for 4 seconds after the Question and before the Verdict to recall from memory"><i class="fa-solid fa-stopwatch" aria-hidden="true"></i> <span><span class="hrm-mob-hide">Pause &amp; </span>Recall</span></button>
            <button type="button" class="hrm-btn cap-on" id="hrm-captions-btn" aria-pressed="true" title="Show or hide spoken captions"><i class="fa-solid fa-closed-captioning" aria-hidden="true"></i> <span class="hrm-cap-lbl">Captions</span></button>
          </div>
          <div class="hrm-grp" id="hrm-speeds">
            <button type="button" class="hrm-btn spd" data-spd="0.8">0.8×</button>
            <button type="button" class="hrm-btn spd" data-spd="0.9">0.9×</button>
            <button type="button" class="hrm-btn spd" data-spd="1.0">1.0×</button>
            <button type="button" class="hrm-btn spd" data-spd="1.15">1.15×</button>
            <button type="button" class="hrm-btn spd" data-spd="1.25">1.25×</button>
            <span class="hrm-time" id="hrm-time">0:00 / 0:00</span>
          </div>
        </div>
        <div class="hrm-foot" id="hrm-foot"></div>
        <div class="hrm-sr-status" id="hrm-sr-status" role="status" aria-live="polite"></div>
      </div>
    </footer>
    <div class="hrm-deeper-modal" id="hrm-deeper-modal" role="dialog" aria-modal="true" aria-labelledby="hrm-pop-title">
      <div class="hrm-pop-card">
        <div class="hrm-pop-top">
          <span class="hrm-pop-eyebrow" id="hrm-pop-eyebrow"></span>
          <button type="button" class="hrm-pop-x" id="hrm-pop-x" aria-label="Close explanation">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>
        <div class="hrm-pop-title" id="hrm-pop-title"></div>
        <div class="hrm-pop-detail" id="hrm-pop-detail"></div>
        <div class="hrm-pop-link" id="hrm-pop-link"></div>
        <div class="hrm-pop-foot">
          <span class="hrm-pop-hint">Press Esc or tap outside to close</span>
          <button type="button" class="hrm-pop-btn" id="hrm-pop-close-btn">Close</button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(modalEl);

  audioEl = new Audio();
  audioEl.preload = 'metadata';

  modalEl.querySelector('#hrm-btn-close').addEventListener('click', closeRapidMapModal);
  modalEl.querySelector('#hrm-btn-theme').addEventListener('click', () => {
    activeState.theme = activeState.theme === 'dark' ? 'light' : 'dark';
    writeSessionTheme(activeState.theme);
    updateThemeUi();
  });
  modalEl.querySelector('#hrm-lesson-select').addEventListener('change', (e) => {
    const idx = parseInt(e.target.value, 10);
    if (!Number.isNaN(idx)) renderLesson(idx, true);
  });
  modalEl.querySelector('#hrm-btn-autonext').addEventListener('click', () => {
    activeState.autoNext = !activeState.autoNext;
    if (!activeState.autoNext) clearAutoNextTimer();
    updateAutoNextBtn();
  });
  modalEl.querySelector('#hrm-btn-quickstory').addEventListener('click', () => {
    const lesson = getCurrentLesson();
    const uId = activeState.unitId;
    closeRapidMapModal();
    if (lesson && typeof window.openLessonInfographicModal === 'function') {
      window.openLessonInfographicModal(lesson.lessonId || lesson.id, uId, { initialMode: 'interactive' });
    }
  });
  modalEl.querySelector('#hrm-root-main').addEventListener('click', () => {
    clearRecallCoachTimer();
    activeState.recallPausedBeats.clear();
    audioEl.currentTime = 0;
    syncVisuals(0);
    audioEl.play().catch(() => {});
  });
  modalEl.querySelector('#hrm-phase-1').addEventListener('click', () => {
    clearRecallCoachTimer();
    activeState.recallPausedBeats.clear();
    audioEl.currentTime = 0;
    syncVisuals(0);
    audioEl.play().catch(() => {});
  });
  modalEl.querySelector('#hrm-phase-2').addEventListener('click', () => {
    clearRecallCoachTimer();
    const lesson = getCurrentLesson();
    if (lesson?.beats?.[4]) {
      audioEl.currentTime = lesson.beats[4].start;
      syncVisuals(lesson.beats[4].start);
      audioEl.play().catch(() => {});
    }
  });
  modalEl.querySelector('#hrm-counter').addEventListener('click', (e) => {
    const vCard = modalEl.querySelector('#hrm-verdict');
    if (activeState.blurtMode !== 'off' && !vCard.classList.contains('peek')) return;
    const lesson = getCurrentLesson();
    if (lesson?.beats?.[8]) {
      e.stopPropagation();
      clearRecallCoachTimer();
      audioEl.currentTime = lesson.beats[8].start;
      syncVisuals(lesson.beats[8].start);
      audioEl.play().catch(() => {});
    }
  });
  modalEl.querySelector('#hrm-verdict').addEventListener('click', () => {
    const vCard = modalEl.querySelector('#hrm-verdict');
    if (activeState.blurtMode !== 'off' && !vCard.classList.contains('peek')) {
      vCard.classList.add('peek');
      modalEl.classList.add('verdict-revealed');
      return;
    }
    clearRecallCoachTimer();
    const lesson = getCurrentLesson();
    if (lesson?.beats?.[4]) {
      audioEl.currentTime = lesson.beats[4].start;
      syncVisuals(lesson.beats[4].start);
      audioEl.play().catch(() => {});
    }
  });
  modalEl.querySelector('#hrm-deeper-mobile').addEventListener('click', () => {
    const dCard = modalEl.querySelector('#hrm-deeper-mobile');
    if (activeState.blurtMode !== 'off' && !dCard.classList.contains('peek')) {
      dCard.classList.add('peek');
    }
  });
  modalEl.querySelector('#hrm-play').addEventListener('click', () => {
    clearRecallCoachTimer();
    if (audioEl.paused) {
      const lesson = getCurrentLesson();
      if (audioEl.currentTime >= (lesson?.totalAudioDuration || 999) - 0.2) {
        activeState.recallPausedBeats.clear();
        audioEl.currentTime = 0;
        syncVisuals(0);
      }
      audioEl.play().catch(() => {});
    } else {
      audioEl.pause();
    }
  });
  modalEl.querySelector('#hrm-replay').addEventListener('click', () => {
    clearRecallCoachTimer();
    activeState.recallPausedBeats.clear();
    audioEl.currentTime = 0;
    syncVisuals(0);
    audioEl.play().catch(() => {});
  });
  modalEl.querySelector('#hrm-prev').addEventListener('click', () => {
    const list = activeState.filteredIndices;
    const pos = list.indexOf(activeState.lessonIdx);
    if (pos > 0) renderLesson(list[pos - 1], true);
  });
  modalEl.querySelector('#hrm-next').addEventListener('click', () => {
    const list = activeState.filteredIndices;
    const pos = list.indexOf(activeState.lessonIdx);
    if (pos >= 0 && pos + 1 < list.length) renderLesson(list[pos + 1], true);
  });
  modalEl.querySelector('#hrm-blurt').addEventListener('click', () => {
    clearAutoNextTimer();
    clearRecallCoachTimer();
    activeState.recallPausedBeats.clear();
    if (activeState.blurtMode === 'off') {
      if (audioEl) audioEl.pause();
      activeState.blurtMode = 'cued';
    } else {
      activeState.blurtMode = 'off';
    }
    applyBlurtState();
  });
  modalEl.querySelector('#hrm-blurt-level').addEventListener('click', () => {
    if (activeState.blurtMode === 'off') return;
    activeState.blurtMode = activeState.blurtMode === 'cued' ? 'blank' : 'cued';
    applyBlurtState(true);
  });
  modalEl.querySelector('#hrm-recall-coach').addEventListener('click', () => {
    activeState.recallCoach = !activeState.recallCoach;
    writeSessionRecallCoach(activeState.recallCoach);
    if (!activeState.recallCoach) clearRecallCoachTimer();
    applyBlurtState(true);
  });
  modalEl.querySelector('#hrm-captions-btn').addEventListener('click', () => {
    activeState.captionsOn = !activeState.captionsOn;
    saveRapidCaptions(activeState.captionsOn);
    updateCaptionsUi();
  });
  modalEl.querySelector('#hrm-track').addEventListener('click', (e) => {
    clearRecallCoachTimer();
    const lesson = getCurrentLesson();
    if (!lesson) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const frac = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const t = frac * (lesson.totalAudioDuration || audioEl.duration || 1);
    if (lesson.beats?.[0] && t < lesson.beats[0].start + lesson.beats[0].voiceEnd) activeState.recallPausedBeats.delete(0);
    if (lesson.beats?.[3] && t < lesson.beats[3].start + lesson.beats[3].voiceEnd) activeState.recallPausedBeats.delete(3);
    audioEl.currentTime = t;
    syncVisuals(t);
  });
  modalEl.querySelectorAll('#hrm-speeds .spd').forEach((btn) => {
    btn.addEventListener('click', () => {
      const parsed = parseFloat(btn.dataset.spd);
      const match = ALLOWED_SPEEDS.find((s) => Math.abs(s - parsed) < 0.01);
      activeState.speed = match !== undefined ? match : 1.0;
      writeSessionSpeed(activeState.speed);
      updateSpeedUi();
    });
  });

  audioEl.addEventListener('play', () => {
    clearAutoNextTimer();
    clearRecallCoachTimer();
    modalEl.querySelector('#hrm-play').innerHTML = '<i class="fa-solid fa-pause"></i> Pause';
  });
  audioEl.addEventListener('pause', () => {
    modalEl.querySelector('#hrm-play').innerHTML = '<i class="fa-solid fa-play"></i> Play';
  });
  audioEl.addEventListener('timeupdate', () => {
    const t = audioEl.currentTime;
    syncVisuals(t);
    maybeTriggerRecallCoach(t);
  });
  audioEl.addEventListener('ended', () => {
    clearAutoNextTimer();
    const lesson = getCurrentLesson();
    if (lesson?.beats?.length) syncVisuals(lesson.beats[lesson.beats.length - 1].start);
    const list = activeState.filteredIndices;
    const pos = list.indexOf(activeState.lessonIdx);
    if (activeState.autoNext && pos >= 0 && pos + 1 < list.length) {
      const nextIdx = list[pos + 1];
      autoNextTimer = window.setTimeout(() => {
        autoNextTimer = null;
        if (!modalEl?.classList.contains('open') || !activeState.autoNext) return;
        renderLesson(nextIdx, true);
      }, AUTO_NEXT_DELAY_MS);
    }
  });

  modalEl.querySelector('#hrm-pop-x').addEventListener('click', () => closeDeeperPopover(true));
  modalEl.querySelector('#hrm-pop-close-btn').addEventListener('click', () => closeDeeperPopover(true));
  modalEl.querySelector('#hrm-deeper-modal').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeDeeperPopover(true);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalEl.classList.contains('open')) {
      const pop = modalEl.querySelector('#hrm-deeper-modal');
      if (pop?.classList.contains('open')) {
        closeDeeperPopover(true);
        return;
      }
      closeRapidMapModal();
    }
  });

  updateThemeUi();
  updateCaptionsUi();
  updateSpeedUi();
  return modalEl;
}

function openDeeperPopover(factorNum, detailObj) {
  if (!modalEl || !detailObj) return;
  const pop = modalEl.querySelector('#hrm-deeper-modal');
  if (!pop) return;
  clearAutoNextTimer();
  clearRecallCoachTimer();
  activeState.resumeAfterPopover = Boolean(audioEl && !audioEl.paused);
  if (audioEl) audioEl.pause();
  modalEl.querySelector('#hrm-pop-eyebrow').innerHTML =
    `<i class="fa-solid fa-compass"></i> Factor ${factorNum} · Going Deeper`;
  modalEl.querySelector('#hrm-pop-title').textContent = detailObj.title || '';
  modalEl.querySelector('#hrm-pop-detail').textContent = detailObj.detail || '';
  const linkEl = modalEl.querySelector('#hrm-pop-link');
  if (detailObj.link) {
    linkEl.style.display = 'flex';
    linkEl.innerHTML = `<span class="hrm-pop-arrow" aria-hidden="true">&rarr;</span><span>${escHtml(detailObj.link)}</span>`;
  } else {
    linkEl.style.display = 'none';
    linkEl.innerHTML = '';
  }
  modalEl.querySelector('#hrm-pop-close-btn').textContent =
    activeState.resumeAfterPopover ? 'Close & Resume' : 'Close';
  pop.classList.add('open');
}

function closeDeeperPopover(resume = true) {
  if (!modalEl) return;
  const pop = modalEl.querySelector('#hrm-deeper-modal');
  if (pop) pop.classList.remove('open');
  if (resume && activeState.resumeAfterPopover && audioEl) {
    audioEl.play().catch(() => {});
  }
  activeState.resumeAfterPopover = false;
}

function getCurrentLesson() {
  return activeState.unitData?.lessons?.[activeState.lessonIdx] || null;
}

function updateAutoNextBtn() {
  const btn = modalEl?.querySelector('#hrm-btn-autonext');
  if (!btn) return;
  btn.classList.toggle('autonext-on', activeState.autoNext);
  const lbl = btn.querySelector('.hrm-desktop-lbl');
  if (lbl) lbl.textContent = activeState.autoNext ? 'Auto-Next: ON' : 'Auto-Next: OFF';
}

function buildKtFilterBar() {
  const bar = modalEl?.querySelector('#hrm-kt-bar');
  const lessons = activeState.unitData?.lessons || [];
  if (!bar) return;
  const groups = [];
  const counts = new Map();
  lessons.forEach((l) => {
    const g = extractKtGroup(l.kt);
    if (!g) return;
    if (!counts.has(g)) {
      groups.push(g);
      counts.set(g, 0);
    }
    counts.set(g, counts.get(g) + 1);
  });
  if (groups.length < 2) {
    bar.classList.remove('visible');
    bar.innerHTML = '';
    return;
  }
  bar.classList.add('visible');
  const pills = [{ key: 'ALL', label: `All (${lessons.length})` }].concat(
    groups.map((g) => ({ key: g, label: `${g} (${counts.get(g)})` })),
  );
  bar.innerHTML = pills
    .map(
      (p) =>
        `<button type="button" role="tab" aria-selected="${activeState.ktFilter === p.key}" class="hrm-kt-pill${
          activeState.ktFilter === p.key ? ' active' : ''
        }" data-kt="${escHtml(p.key)}">${escHtml(p.label)}</button>`,
    )
    .join('');
  bar.querySelectorAll('.hrm-kt-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.kt || 'ALL';
      if (next === activeState.ktFilter) return;
      activeState.ktFilter = next;
      applyKtFilter(false);
    });
  });
}

function applyKtFilter(keepCurrent = false) {
  const lessons = activeState.unitData?.lessons || [];
  activeState.filteredIndices = lessons
    .map((l, idx) => ({ l, idx }))
    .filter(({ l }) => activeState.ktFilter === 'ALL' || extractKtGroup(l.kt) === activeState.ktFilter)
    .map(({ idx }) => idx);
  if (!activeState.filteredIndices.length) {
    activeState.filteredIndices = lessons.map((_, idx) => idx);
  }
  const sel = modalEl.querySelector('#hrm-lesson-select');
  sel.innerHTML = activeState.filteredIndices
    .map((idx) => {
      const l = lessons[idx];
      return `<option value="${idx}">${escHtml(l.kt)} — ${escHtml(l.hookQuestion)}</option>`;
    })
    .join('');
  modalEl.querySelectorAll('#hrm-kt-bar .hrm-kt-pill').forEach((btn) => {
    const isAct = (btn.dataset.kt || 'ALL') === activeState.ktFilter;
    btn.classList.toggle('active', isAct);
    btn.setAttribute('aria-selected', String(isAct));
  });
  const targetIdx =
    keepCurrent && activeState.filteredIndices.includes(activeState.lessonIdx)
      ? activeState.lessonIdx
      : activeState.filteredIndices[0];
  renderLesson(targetIdx, false);
}

function applyBlurtState(preserveReveals = false) {
  if (!modalEl) return;
  const isOn = activeState.blurtMode !== 'off';
  const isBlank = activeState.blurtMode === 'blank';
  modalEl.classList.toggle('hrm-blurt-active', isOn);
  modalEl.classList.toggle('hrm-blurt-blank', isBlank);
  if (!isOn) {
    modalEl.classList.remove('verdict-revealed');
  } else if (!preserveReveals) {
    modalEl.classList.remove('verdict-revealed');
  }
  const btn = modalEl.querySelector('#hrm-blurt');
  if (btn) {
    btn.classList.toggle('blurt-on', isOn);
    btn.setAttribute('aria-pressed', String(isOn));
    btn.innerHTML = isOn
      ? '<i class="fa-solid fa-eye" aria-hidden="true"></i> <span>Reveal<span class="hrm-mob-hide"> All</span></span>'
      : '<i class="fa-solid fa-brain" aria-hidden="true"></i> <span><span class="hrm-mob-hide">Hide &amp; </span>Blurt</span>';
  }
  const lvlBtn = modalEl.querySelector('#hrm-blurt-level');
  if (lvlBtn) {
    lvlBtn.style.display = isOn ? 'inline-flex' : 'none';
    lvlBtn.classList.toggle('is-blank', isBlank);
    lvlBtn.setAttribute('aria-pressed', String(isBlank));
    lvlBtn.innerHTML = isBlank
      ? '<i class="fa-solid fa-heading" aria-hidden="true"></i> <span><span class="hrm-mob-hide">Show </span>Headings</span>'
      : '<i class="fa-solid fa-eye-slash" aria-hidden="true"></i> <span><span class="hrm-mob-hide">Full </span>Blank</span>';
  }
  const coachBtn = modalEl.querySelector('#hrm-recall-coach');
  if (coachBtn) {
    coachBtn.style.display = isOn ? 'inline-flex' : 'none';
    coachBtn.classList.toggle('is-on', activeState.recallCoach);
    coachBtn.setAttribute('aria-pressed', String(activeState.recallCoach));
  }
  modalEl.querySelectorAll('.hrm-node, #hrm-verdict, #hrm-deeper-mobile').forEach((el) => {
    el.classList.toggle('hrm-blurt', isOn);
    if (!preserveReveals || !isOn) {
      el.classList.remove('peek', 'peek-core', 'peek-right');
    }
  });
  renderCaption();
}

function maybeTriggerRecallCoach(t) {
  if (!audioEl || audioEl.paused || activeState.blurtMode === 'off' || !activeState.recallCoach || recallCoachTimer !== null) return;
  const lesson = getCurrentLesson();
  const beats = lesson?.beats;
  if (!Array.isArray(beats) || beats.length < 5) return;

  // Checkpoint 0: immediately after Beat 0 (Question) before Beat 1 (Pillar 1)
  const b0 = beats[0];
  const b1 = beats[1];
  const cp0 = b0.start + b0.voiceEnd + 0.04;
  if (!activeState.recallPausedBeats.has(0) && t >= cp0 && t < b1.start + 0.25) {
    activeState.recallPausedBeats.add(0);
    pauseForRecall('Recall pause — think of the 3 pillars & facts (resuming in 4s, or tap Play)', b1.start);
    return;
  }

  // Checkpoint 3: immediately after Beat 3 (Pillar 3) before Beat 4 (Verdict)
  const b3 = beats[3];
  const b4 = beats[4];
  const cp3 = b3.start + b3.voiceEnd + 0.06;
  if (!activeState.recallPausedBeats.has(3) && t >= cp3 && t < b4.start + 0.25) {
    activeState.recallPausedBeats.add(3);
    pauseForRecall('Recall pause — which factor wins, and why? (resuming in 4s, or tap Play)', b4.start);
  }
}

function pauseForRecall(promptText, resumeAtSec) {
  if (!audioEl) return;
  audioEl.pause();
  activeState.recallPauseMsg = promptText;
  renderCaption();
  const srEl = modalEl?.querySelector('#hrm-sr-status');
  if (srEl) srEl.textContent = promptText;
  recallCoachTimer = window.setTimeout(() => {
    recallCoachTimer = null;
    activeState.recallPauseMsg = '';
    renderCaption();
    if (!modalEl?.classList.contains('open') || activeState.blurtMode === 'off') return;
    if (typeof resumeAtSec === 'number' && Number.isFinite(resumeAtSec)) {
      audioEl.currentTime = resumeAtSec;
      syncVisuals(resumeAtSec);
    }
    audioEl.play().catch(() => {});
  }, RECALL_COACH_PAUSE_MS);
}

function renderCaption() {
  const bar = modalEl?.querySelector('#hrm-caption');
  const sideBar = modalEl?.querySelector('#hrm-side-caption');
  const sideTxt = modalEl?.querySelector('#hrm-side-cap-txt');
  const isBlurt = activeState.blurtMode !== 'off';
  const isRecallPaused = Boolean(activeState.recallPauseMsg);
  const blurtMsg = activeState.recallCoach
    ? 'Blurt active — press Play for Pause & Recall (auto-pauses after Question & before Verdict), then tap to green-pen check.'
    : 'Blurt active — recall from memory, or press Play for Listen & Fill, then tap each side to green-pen check.';
  const hiddenMsg = 'Captions hidden — click Captions below to show.';
  const normalMsg = activeState.lastSpoken || 'Press Play to start the 1-minute recap.';
  const msg = isRecallPaused ? activeState.recallPauseMsg : !activeState.captionsOn ? hiddenMsg : isBlurt ? blurtMsg : normalMsg;
  const isBlurtStyle = !isRecallPaused && activeState.captionsOn && isBlurt;
  if (bar) {
    bar.classList.toggle('blurt-hidden', isBlurtStyle);
    bar.classList.toggle('recall-paused', isRecallPaused);
    bar.textContent = msg;
  }
  if (sideBar && sideTxt) {
    sideBar.classList.toggle('blurt-hidden', isBlurtStyle);
    sideBar.classList.toggle('recall-paused', isRecallPaused);
    sideTxt.textContent = msg;
  }
}

function syncVisuals(t) {
  const lesson = getCurrentLesson();
  if (!lesson || !modalEl) return;
  const beats = lesson.beats || [];
  const total = lesson.totalAudioDuration || audioEl.duration || 1;
  const winIdx = typeof lesson.judgement?.winningNodeIndex === 'number' ? lesson.judgement.winningNodeIndex : -1;

  let activeIdx = 0;
  for (let i = 0; i < beats.length; i++) {
    if (t >= beats[i].start - 0.02) activeIdx = i;
  }

  const p1Pill = modalEl.querySelector('#hrm-phase-1');
  const p2Pill = modalEl.querySelector('#hrm-phase-2');
  p1Pill?.classList.toggle('is-now-p1', activeIdx <= 3);
  p2Pill?.classList.toggle('is-now-p2', activeIdx >= 4);

  modalEl.querySelectorAll('.hrm-node').forEach((el, idx) => {
    const isP1 = activeIdx === idx + 1;
    const isP2 = activeIdx === 5 + idx;
    const isStamped = activeIdx >= 5 + idx;
    const isWin = idx === winIdx && (isP2 || activeIdx >= 7);

    el.classList.toggle('revealed', activeIdx >= idx + 1);
    el.classList.toggle('p1-active', isP1);
    el.classList.toggle('p2-active', isP2 && idx !== winIdx);
    el.classList.toggle('winner', isWin);
    el.classList.toggle('dim', activeIdx >= 5 && activeIdx < 7 && !isP2);

    const chipEls = el.querySelectorAll('.hrm-chip');
    let visCount = 3;
    if (isP1 && beats[idx + 1]) {
      const bt = beats[idx + 1];
      const frac = Math.max(0, (t - bt.start) / Math.max(0.5, bt.voiceEnd));
      visCount = frac < 0.34 ? 1 : frac < 0.67 ? 2 : 3;
    } else if (activeIdx < idx + 1) {
      visCount = 0;
    }
    chipEls.forEach((ce, ci) => {
      ce.classList.toggle('chip-dim', ci >= visCount);
      ce.classList.toggle('pop', isP1 && ci === visCount - 1);
    });

    const jbar = el.querySelector('[data-jbar]');
    if (jbar) {
      jbar.classList.toggle('stamped', Boolean(isStamped && lesson.nodes[idx]?.judgementLine));
    }
  });

  const vCard = modalEl.querySelector('#hrm-verdict');
  vCard?.classList.toggle('active', activeIdx >= 4);
  const counterEl = modalEl.querySelector('#hrm-counter');
  counterEl?.classList.toggle('counter-active', activeIdx === 8);
  if (beats[activeIdx]?.spoken) activeState.lastSpoken = beats[activeIdx].spoken;
  renderCaption();

  modalEl.querySelector('#hrm-fill').style.width = `${Math.min(100, (t / total) * 100)}%`;
  modalEl.querySelector('#hrm-time').textContent = `${fmtSec(t)} / ${fmtSec(total)}`;

  // Gently bring Verdict into view on Beat 4 only during active playback on narrow screens
  if (activeIdx !== activeState.lastScrolledStage) {
    const prevStage = activeState.lastScrolledStage;
    activeState.lastScrolledStage = activeIdx;
    if (activeIdx === 4 && prevStage >= 0 && !audioEl.paused && vCard) {
      const scroller = modalEl.querySelector('.hrm-scroll');
      if (scroller) {
        const sRect = scroller.getBoundingClientRect();
        const vRect = vCard.getBoundingClientRect();
        if (vRect.bottom > sRect.bottom + 2) {
          vCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }
    }
  }
}

function renderLesson(idx, autoplay = false) {
  clearAutoNextTimer();
  clearRecallCoachTimer();
  activeState.recallPausedBeats.clear();
  const unitData = activeState.unitData;
  if (!unitData?.lessons?.length) return;
  activeState.lessonIdx = Math.max(0, Math.min(unitData.lessons.length - 1, idx));
  activeState.lastScrolledStage = -1;
  const lesson = unitData.lessons[activeState.lessonIdx];
  const winIdx = typeof lesson.judgement?.winningNodeIndex === 'number' ? lesson.judgement.winningNodeIndex : -1;

  const selectEl = modalEl.querySelector('#hrm-lesson-select');
  selectEl.value = String(activeState.lessonIdx);

  const list = activeState.filteredIndices.length
    ? activeState.filteredIndices
    : unitData.lessons.map((_, i) => i);
  const pos = list.indexOf(activeState.lessonIdx);

  modalEl.querySelector('#hrm-eyebrow').textContent = `${lesson.kt} · 1-Min Recap · ${toTitleCaseLens(lesson.lensLabel)}`;
  modalEl.querySelector('#hrm-question').textContent = lesson.hookQuestion;
  modalEl.querySelector('#hrm-vbadge').textContent = lesson.judgement.badge;
  modalEl.querySelector('#hrm-vhead').textContent = lesson.judgement.headline;
  modalEl.querySelector('#hrm-vsub').textContent = lesson.judgement.sub;

  const counterEl = modalEl.querySelector('#hrm-counter');
  if (counterEl) {
    const cleanCounter = String(lesson.judgement.counter || '').replace(/^\s*or\s+argue\s*:?\s*/i, '').trim();
    counterEl.style.display = cleanCounter ? 'block' : 'none';
    counterEl.innerHTML = cleanCounter ? `<strong>Or argue:</strong> ${escHtml(cleanCounter)}` : '';
  }

  // Pass-2 Landmark Notch on the progress bar
  const notch = modalEl.querySelector('#hrm-p2-notch');
  const totalDur = lesson.totalAudioDuration || 0;
  if (notch && lesson.beats?.[4] && totalDur > 0) {
    const pct = Math.max(10, Math.min(90, (lesson.beats[4].start / totalDur) * 100));
    notch.style.left = `${pct.toFixed(2)}%`;
    notch.classList.add('visible');
  } else if (notch) {
    notch.classList.remove('visible');
  }

  modalEl.querySelector('#hrm-prev').disabled = pos <= 0;
  modalEl.querySelector('#hrm-next').disabled = pos < 0 || pos >= list.length - 1;
  const qsBtn = modalEl.querySelector('#hrm-btn-quickstory');
  if (qsBtn) qsBtn.style.display = lesson.hasQuickStory === false ? 'none' : '';

  // Render 3 zero-gap 2-column cards: Left = Pass 1 Facts, Right = Pass 2 Judgement + tappable Going Deeper
  const isBlurt = activeState.blurtMode !== 'off';
  modalEl.classList.toggle('hrm-blurt-active', isBlurt);
  modalEl.classList.toggle('hrm-blurt-blank', activeState.blurtMode === 'blank');
  modalEl.classList.remove('verdict-revealed');
  const nodesHost = modalEl.querySelector('#hrm-nodes');
  nodesHost.innerHTML = '';
  const lensLabels = getLensFooterLabels(lesson.lens, lesson);
  lesson.nodes.forEach((n, nIdx) => {
    const deeperItems = (n.boost || []).filter(Boolean);
    const deeperDetails = Array.isArray(n.boostDetails) ? n.boostDetails : [];
    const hasInteractive = deeperItems.some((_, i) => Boolean(deeperDetails[i]?.detail));
    const el = document.createElement('div');
    el.className = `hrm-node${isBlurt ? ' hrm-blurt' : ''}${deeperItems.length ? '' : ' no-deeper'}`;
    el.dataset.num = String(nIdx + 1);
    const chipsHtml = (n.chips || []).map((c) => `<span class="hrm-chip">${escHtml(c)}</span>`).join('');
    const roleTag = resolveNodeFooterTag(lesson.lens, lesson, n, nIdx === winIdx);
    const deeperChipsHtml = deeperItems
      .map((b, bIdx) => {
        const det = deeperDetails[bIdx];
        if (det && det.detail) {
          return `<button type="button" class="hrm-deeper-wing-chip is-interactive" data-deeper-idx="${bIdx}">${escHtml(b)} <i class="fa-solid fa-plus hrm-deeper-ico" aria-hidden="true"></i></button>`;
        }
        return `<span class="hrm-deeper-wing-chip">${escHtml(b)}</span>`;
      })
      .join('');
    const deeperHtml = deeperItems.length
      ? `
        <div class="hrm-node-deeper">
          <div class="hrm-deeper-wing-lbl"><i class="fa-solid fa-compass"></i> Going Deeper${
            nIdx === 0 && hasInteractive ? ' <span class="hrm-deeper-tap-hint">· tap any to unpack</span>' : ''
          }</div>
          <div class="hrm-deeper-wing-chips">${deeperChipsHtml}</div>
        </div>
      `
      : '';
    el.innerHTML = `
      <div class="hrm-node-core">
        <div class="hrm-node-top"><span class="hrm-node-tag">${escHtml(n.tag)}</span><span class="hrm-win-pill">${escHtml(lensLabels.winPill)}</span></div>
        <div class="hrm-head-wrap">
          <div class="hrm-node-head">${escHtml(n.headline)}</div>
          <div class="hrm-cover hrm-cover-head" role="button" tabindex="0"><i class="fa-solid fa-pen"></i> Recall factor heading…</div>
        </div>
        <div class="hrm-chips-wrap">
          <div class="hrm-chips">${chipsHtml}</div>
          <div class="hrm-cover hrm-cover-core" role="button" tabindex="0"><i class="fa-solid fa-eye"></i> Reveal 3 core facts</div>
        </div>
      </div>
      <div class="hrm-node-right">
        <div class="hrm-jbar" data-jbar="1">
          <span class="hrm-jbar-ph">Judgement next…</span>
          <span class="hrm-jbar-real"><span class="hrm-jrole">${escHtml(roleTag)}</span><span>${escHtml(n.judgementLine || '')}</span></span>
          <span class="hrm-cover hrm-cover-jbar" role="button" tabindex="0"><i class="fa-solid fa-scale-balanced"></i> Reveal judgement</span>
        </div>
        ${deeperHtml}
        <div class="hrm-cover hrm-cover-right" role="button" tabindex="0">
          <span><i class="fa-solid fa-scale-balanced"></i> Reveal judgement &amp; Going Deeper</span>
          <span class="hrm-cover-sub">Tap to check why this factor mattered</span>
        </div>
      </div>
    `;
    const coreZone = el.querySelector('.hrm-node-core');
    coreZone.addEventListener('click', (e) => {
      if (activeState.blurtMode !== 'off' && !el.classList.contains('peek-core')) {
        e.stopPropagation();
        el.classList.add('peek-core');
      }
    });
    const rightZone = el.querySelector('.hrm-node-right');
    rightZone.addEventListener('click', (e) => {
      if (activeState.blurtMode !== 'off' && !el.classList.contains('peek-right')) {
        e.stopPropagation();
        el.classList.add('peek-right');
      }
    });
    el.querySelectorAll('[data-deeper-idx]').forEach((chipBtn) => {
      chipBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (activeState.blurtMode !== 'off' && !el.classList.contains('peek-right')) {
          el.classList.add('peek-right');
          return;
        }
        const bIdx = parseInt(chipBtn.dataset.deeperIdx, 10);
        if (deeperDetails[bIdx]) openDeeperPopover(nIdx + 1, deeperDetails[bIdx]);
      });
    });
    el.addEventListener('click', () => {
      if (activeState.blurtMode !== 'off') {
        if (!el.classList.contains('peek-core')) el.classList.add('peek-core');
        else if (!el.classList.contains('peek-right')) el.classList.add('peek-right');
        return;
      }
      const bt = lesson.beats?.[nIdx + 1];
      if (bt) {
        audioEl.currentTime = bt.start;
        syncVisuals(bt.start);
        audioEl.play().catch(() => {});
      }
    });
    nodesHost.appendChild(el);
  });

  // Populate mobile-only Going Deeper card below Verdict (< 1080px)
  const deeperCard = modalEl.querySelector('#hrm-deeper-mobile');
  const deeperList = modalEl.querySelector('#hrm-deeper-list');
  const hasDeeper = lesson.nodes.some((n) => Array.isArray(n.boost) && n.boost.some(Boolean));
  if (deeperCard && deeperList) {
    deeperCard.style.display = hasDeeper ? 'flex' : 'none';
    deeperCard.classList.toggle('hrm-blurt', isBlurt);
    deeperCard.classList.remove('peek');
    deeperList.innerHTML = hasDeeper
      ? lesson.nodes
          .map((n, nIdx) => {
            const items = (n.boost || []).filter(Boolean);
            const dets = Array.isArray(n.boostDetails) ? n.boostDetails : [];
            if (!items.length) return '';
            return `
              <div class="hrm-deeper-row">
                <span class="hrm-deeper-num">${nIdx + 1}</span>
                <div class="hrm-deeper-chips">${items
                  .map((b, bIdx) => {
                    const det = dets[bIdx];
                    if (det && det.detail) {
                      return `<button type="button" class="hrm-deeper-chip is-interactive" data-mob-node="${nIdx}" data-mob-idx="${bIdx}">${escHtml(b)} <i class="fa-solid fa-plus hrm-deeper-ico" aria-hidden="true"></i></button>`;
                    }
                    return `<span class="hrm-deeper-chip">${escHtml(b)}</span>`;
                  })
                  .join('')}</div>
              </div>
            `;
          })
          .join('')
      : '';
    deeperList.querySelectorAll('[data-mob-node]').forEach((chipBtn) => {
      chipBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (activeState.blurtMode !== 'off' && !deeperCard.classList.contains('peek')) {
          deeperCard.classList.add('peek');
          return;
        }
        const nIdx = parseInt(chipBtn.dataset.mobNode, 10);
        const bIdx = parseInt(chipBtn.dataset.mobIdx, 10);
        const det = lesson.nodes[nIdx]?.boostDetails?.[bIdx];
        if (det) openDeeperPopover(nIdx + 1, det);
      });
    });
  }
  closeDeeperPopover(false);

  const vCard = modalEl.querySelector('#hrm-verdict');
  vCard.classList.toggle('hrm-blurt', isBlurt);
  vCard.classList.remove('peek');

  const mins = Math.max(1, Math.round((unitData.totalDurationSec || 560) / 60));
  modalEl.querySelector('#hrm-foot').innerHTML =
    `Zero cookies · Pure British Studio voice (no music) · ${unitData.lessonCount} recaps (~${mins} mins total)`;

  audioEl.pause();
  audioEl.src = resolveAudioUrl(lesson.audioPath);
  audioEl.playbackRate = activeState.speed;
  if ('preservesPitch' in audioEl) audioEl.preservesPitch = true;

  const scroller = modalEl.querySelector('.hrm-scroll');
  if (scroller) scroller.scrollTop = 0;

  if (autoplay) {
    syncVisuals(0);
    audioEl.play().catch(() => {});
  } else {
    const endStart = lesson.beats?.[lesson.beats.length - 1]?.start || 0;
    syncVisuals(endStart);
  }
}

export async function openRapidMapModal(unitId, lessonId = null, options = {}) {
  if (!hasRapidMapUnit(unitId)) return;
  const modal = ensureModal();
  activeState.unitId = unitId;
  activeState.autoNext = options.autoNext !== false;
  activeState.ktFilter = 'ALL';
  activeState.speed = readSessionSpeed();
  activeState.captionsOn = loadSavedRapidCaptions();
  updateSpeedUi();
  updateCaptionsUi();
  const allowPdfs = canAccessUnitPdfs(unitId);
  const printPackBtn = modal.querySelector('#hrm-btn-print-pack');
  if (printPackBtn) {
    const packPath = allowPdfs ? RAPID_REVISION_PACK_PDFS[unitId] : null;
    if (packPath) {
      printPackBtn.setAttribute('href', resolvePdfUrl(packPath));
      printPackBtn.style.display = 'inline-flex';
    } else {
      printPackBtn.removeAttribute('href');
      printPackBtn.style.display = 'none';
    }
  }
  const printCardsBtn = modal.querySelector('#hrm-btn-print-cards');
  if (printCardsBtn) {
    const cardsPath = allowPdfs ? RAPID_REVISION_CARDS_PDFS[unitId] : null;
    if (cardsPath) {
      printCardsBtn.setAttribute('href', resolvePdfUrl(cardsPath));
      printCardsBtn.style.display = 'inline-flex';
    } else {
      printCardsBtn.removeAttribute('href');
      printCardsBtn.style.display = 'none';
    }
  }
  updateAutoNextBtn();
  updateThemeUi();
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';

  const unitData = await loadUnitManifest(unitId);
  activeState.unitData = unitData;
  if (unitData?.lessonCount) {
    RAPID_MAP_COUNTS[unitId] = unitData.lessonCount;
  }

  buildKtFilterBar();
  activeState.filteredIndices = unitData.lessons.map((_, idx) => idx);
  const sel = modal.querySelector('#hrm-lesson-select');
  sel.innerHTML = unitData.lessons
    .map((l, i) => `<option value="${i}">${escHtml(l.kt)} — ${escHtml(l.hookQuestion)}</option>`)
    .join('');

  let startIdx = 0;
  if (lessonId) {
    let found = unitData.lessons.findIndex((l) => (l.lessonId || l.id) === lessonId);
    if (found < 0) found = unitData.lessons.findIndex((l) => l.id === lessonId);
    if (found >= 0) startIdx = found;
  }
  renderLesson(startIdx, Boolean(options.autoplay));
}

export function closeRapidMapModal() {
  clearAutoNextTimer();
  clearRecallCoachTimer();
  activeState.recallPausedBeats.clear();
  if (audioEl) {
    audioEl.pause();
    audioEl.currentTime = 0;
  }
  if (modalEl) modalEl.classList.remove('open');
  document.body.style.overflow = '';
}

if (typeof window !== 'undefined') {
  window.hasRapidMapUnit = hasRapidMapUnit;
  window.getRapidMapCount = getRapidMapCount;
  window.openRapidMapModal = openRapidMapModal;
  window.closeRapidMapModal = closeRapidMapModal;
}
