/**
 * HistoryStep — Cover Studio (60-Second Departmental Cover Builder)
 *
 * Calm, editorial workflow replacing the legacy dark-slate timetable monolith:
 *   1. Pick Date (Today / Tomorrow / Date Picker) + optional personal Timetable loader
 *   2. Add only the periods you need covered (1–6), reusing Homework Studio's Class Roster
 *   3. Choose mode in 1 tap: Workbook | Laptops / Digital | Paper Only | Standalone Pack | Supervision Only
 *   4. Auto-resolves all canonical units, clean HistoryStep URLs, exact Workbook & Textbook pages
 *   5. Produces 3 instant outputs: Cover Manager Email, Pupil VLE Post (Rich/Plain), and Printable A4 Supply Desk Sheets with QR codes
 */

import './cover_studio.css';
import { state } from './state.js';
import {
  UNIT_TITLE_REGISTRY,
  getCanonicalUnitTitle,
  getBoardQualifiedUnitTitle,
  resolveCanonicalUnitId,
} from './data/unit_titles.js';
import {
  SITE_ORIGIN,
  getCleanPathForLesson,
  getCleanPathForUnit,
} from './data/seo_routes.js';
import { getWorkbookPageAnchor, getWorkbookTaskAnchor } from './engine/workbook_page_map.js';
import { getLessonTextbookLocator } from './digital_textbook_reader.js';
import { resolvePdfUrl } from './engine/assets.js';
import { isExerciseBookMode } from './engine/school_config.js';
import { loadClassRoster, loadTeacherHomeworkDiary } from './homework_studio.js';
import {
  getUnifiedTeacherClasses,
  getSharedTimetableDaySlotsForIsoDate,
  exportDashboardTimetableToCoverFormat,
} from './engine/teacher_roster_sync.js';
import { hasVerifiedStaffSession, verifyStaffPasskeyAsync } from './engine/staff_auth.js';
import { showShareToast } from './engine/share_utils.js';

const STORAGE_KEY = 'hh_cover_studio_v2';
const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const PERIOD_OPTIONS = [
  'Period 1',
  'Period 2',
  'Period 3',
  'Period 4',
  'Period 5',
  'Period 6',
  'Registration',
];

const STANDALONE_PACKS = [
  {
    id: 'yr7_tollund_man',
    title: 'Year 7: The Mystery of the Tollund Man',
    focus: 'Evidence & Forensics — Murder Victim or Sacred Sacrifice? (c. 400 BC)',
    unitId: 'water_and_sanitation',
    summary:
      'Pupils examine 3 primary forensic sources (archaeologist Dr P. V. Glob, Roman historian Tacitus, and the 1951 autopsy) and deliver an evidence-based historical verdict.',
    steps: [
      'Read the 1950 Bjældskovdal bog discovery brief and highlight 3 physical clues.',
      'Compare Source A (burial posture), Source B (Tacitus on Germanic sacrifices), and Source C (last meal seeds).',
      'Complete the Murder vs Sacred Sacrifice matrix and write a 1-paragraph Coroner’s Verdict.',
    ],
  },
  {
    id: 'yr7_eyam_plague',
    title: 'Year 7: The Black Death in Eyam (1665)',
    focus: 'Causation & Sacrifice — Moral Courage or Futile Tragedy?',
    unitId: 'water_and_sanitation',
    summary:
      'Pupils investigate Rector William Mompesson’s 1665 village quarantine using parish burial ledgers and epidemiological evidence.',
    steps: [
      'Read how plague arrived in damp cloth from London in September 1665.',
      'Analyse Source A (vinegar boundary coins), Source B (74% mortality ledger), and Source C (regional containment).',
      'Write a balanced judgement on whether the quarantine was a triumph of civic duty or an avoidable tragedy.',
    ],
  },
  {
    id: 'yr8_great_fire',
    title: 'Year 8: The Great Fire of London (1666)',
    focus: 'Eyewitness Accounts vs Foreign Scapegoats',
    unitId: 'monarchy_religion_power',
    summary:
      'Pupils contrast structural causes (timber buildings, drought, Mayor Bloodworth) with the false execution of Robert Hubert.',
    steps: [
      'Read Samuel Pepys’s 2 September 1666 diary entry and The London Gazette dispatch.',
      'Compare real structural causes against wartime panic and anti-Catholic rumours.',
      'Write a structured explanation of why the fire spread so fast and why scapegoats were blamed.',
    ],
  },
  {
    id: 'yr8_witchfinder_general',
    title: 'Year 8: Matthew Hopkins: The Witchfinder General (1645)',
    focus: 'Superstition, Civil War Chaos & False Confessions',
    unitId: 'monarchy_religion_power',
    summary:
      'Pupils cross-examine Hopkins’s defence pamphlet against Puritan critic Rev. John Gaule and Elizabeth Clarke’s Manningtree deposition.',
    steps: [
      'Identify how Civil War breakdown created a legal vacuum in East Anglia in 1645.',
      'Contrast Hopkins’s claims (Source A) with Gaule’s account of sleep deprivation (Source B).',
      'Deliver a reasoned verdict: sincere Puritan zealot or ruthless opportunist?',
    ],
  },
  {
    id: 'yr9_christmas_truce',
    title: 'Year 9: The Christmas Truce of 1914',
    focus: 'Archival Reality vs Popular Romantic Myth',
    unitId: 'great_war_part2',
    summary:
      'Pupils test popular myths of the 1914 truce against front-line accounts by Pte Frank Richards, Lt Johannes Niemann, and High Command memos.',
    steps: [
      'Read frontline letters from British and Saxon soldiers alongside General Smith-Dorrien’s ban.',
      'Separate romantic myth from archival evidence (localised sectors, informal kickabouts, return to duty).',
      'Explain why the truce happened in December 1914 but never repeated in 1915–1917.',
    ],
  },
  {
    id: 'yr9_bletchley_park',
    title: 'Year 9: Codebreakers of Bletchley Park',
    focus: 'Alan Turing, Enigma & Ultra Intelligence (1939–1945)',
    unitId: 'interwar_ww2',
    summary:
      'Pupils explore how Turing’s Bombe machine and thousands of Wren operators broke Enigma and shortened WWII.',
    steps: [
      'Examine Turing’s 1940 Hut 8 memo and Jane Fawcett’s recollection of Wren Bombe operators.',
      'Evaluate Churchill’s Ultra directive and the agonising secrecy dilemma of acting on decoded intelligence.',
      'Explain how breaking Enigma shaped Allied victory in the Atlantic and North Africa.',
    ],
  },
  {
    id: 'gcse_jack_ripper',
    title: 'GCSE: Jack the Ripper & Whitechapel (1888)',
    focus: '8-Mark Source Utility Masterclass (Content, Own Knowledge & Provenance)',
    unitId: 'crime_punishment',
    summary:
      'Pupils practise GCSE source utility analysis on Whitechapel policing, rookeries, and press sensationalism in 1888.',
    steps: [
      'Audit 3 Whitechapel sources for Content, Own Knowledge links, and Provenance limits.',
      'Compare how sensationalist newspapers distorted public trust in the Metropolitan Police.',
      'Write a timed 8-mark "How useful are Sources A and B..." response.',
    ],
  },
  {
    id: 'gcse_dresden_bombing',
    title: 'GCSE: The Bombing of Dresden (February 1945)',
    focus: 'Deconstructing Historical Interpretations Clash',
    unitId: 'weimar_nazi_germany',
    summary:
      'Pupils analyse contrasting post-war interpretations of the February 1945 Allied raid (military necessity vs disproportionate destruction).',
    steps: [
      'Identify the main claim and supporting evidence in Interpretation 1 and Interpretation 2.',
      'Explain why historians reach different conclusions based on focus and archival context.',
      'Write a balanced judgement deciding how far you agree with Interpretation 2.',
    ],
  },
];

let studioDbIndex = null;
let studioContainer = null;
let studioOptions = {};
let coverState = null;
let activeOutputTab = 'email'; // 'email' | 'vle' | 'sheet'
let vleMode = 'rich'; // 'rich' | 'plain'
let expandedNotes = new Set();
let qrCache = new Map();
let qrRenderRunId = 0;

function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function uid() {
  return `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

function getAppOrigin() {
  if (typeof window !== 'undefined' && window.location) {
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1') {
      return window.location.origin;
    }
    if (
      host === 'historystep.co.uk' ||
      host.endsWith('.historystep.co.uk') ||
      host === 'historyrevisionhub.co.uk' ||
      host.endsWith('.historyrevisionhub.co.uk')
    ) {
      return window.location.origin;
    }
  }
  return SITE_ORIGIN;
}

function toIsoDate(d) {
  const yr = d.getFullYear();
  const mo = String(d.getMonth() + 1).padStart(2, '0');
  const da = String(d.getDate()).padStart(2, '0');
  return `${yr}-${mo}-${da}`;
}

function parseIsoDate(iso) {
  const parts = String(iso || '').split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return new Date();
  return new Date(parts[0], parts[1] - 1, parts[2], 12, 0, 0);
}

function getSmartDefaultIsoDate() {
  const now = new Date();
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0, 0);
  const dow = d.getDay();
  if (dow === 6) {
    d.setDate(d.getDate() + 2);
  } else if (dow === 0) {
    d.setDate(d.getDate() + 1);
  } else if (now.getHours() >= 15) {
    d.setDate(d.getDate() + (dow === 5 ? 3 : 1));
  }
  return toIsoDate(d);
}

function getWeekdayName(iso) {
  const d = parseIsoDate(iso);
  return ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][d.getDay()];
}

function formatUkDate(iso) {
  const d = parseIsoDate(iso);
  const months = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

function getWhenPhrase(iso) {
  const now = new Date();
  const todayIso = toIsoDate(now);
  const tom = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 12, 0, 0);
  const tomIso = toIsoDate(tom);
  if (iso === todayIso) return 'for today, ';
  if (iso === tomIso) return 'for tomorrow, ';
  return 'for ';
}

function defaultStore() {
  let legacyRecipient = 'Cover Lead';
  let legacySender = 'History Teacher';
  let legacyGenNote = 'All cover set on the VLE; please allow pupils to use devices for lesson reading.';
  try {
    legacyRecipient = localStorage.getItem('cover_recipient') || legacyRecipient;
    legacySender = localStorage.getItem('cover_sender_name') || legacySender;
    const oldNote = localStorage.getItem('cover_general_note');
    if (oldNote !== null && oldNote.trim()) legacyGenNote = oldNote.trim();
  } catch (_) {}

  return {
    defaults: {
      recipient: legacyRecipient,
      sender: legacySender,
      dutiesByDay: {
        Monday: '',
        Tuesday: '',
        Wednesday: '',
        Thursday: '',
        Friday: '',
      },
      collection: 'collect',
      workbookShelf: true,
      includeGeneralNote: true,
      generalNote: legacyGenNote,
      earlyFinisherNote:
        'Early Finishers: Pupils should use Quizzing & Flashcards or the Living Timeline for this unit.',
    },
    timetable: {
      twoWeek: false,
      days: {
        'Week A': { Monday: [], Tuesday: [], Wednesday: [], Thursday: [], Friday: [] },
        'Week B': { Monday: [], Tuesday: [], Wednesday: [], Thursday: [], Friday: [] },
      },
    },
    recentLog: [],
  };
}

function loadStore() {
  const base = defaultStore();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return base;
    return {
      defaults: {
        ...base.defaults,
        ...(parsed.defaults || {}),
        dutiesByDay: {
          ...base.defaults.dutiesByDay,
          ...(parsed.defaults?.dutiesByDay || {}),
        },
      },
      timetable: {
        twoWeek: Boolean(parsed.timetable?.twoWeek),
        days: {
          'Week A': { ...base.timetable.days['Week A'], ...(parsed.timetable?.days?.['Week A'] || {}) },
          'Week B': { ...base.timetable.days['Week B'], ...(parsed.timetable?.days?.['Week B'] || {}) },
        },
      },
      recentLog: Array.isArray(parsed.recentLog) ? parsed.recentLog.slice(0, 8) : [],
    };
  } catch (_) {
    return base;
  }
}

function saveStore(store) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch (_) {}
}

async function ensureDbIndexLoaded() {
  if (studioDbIndex) return studioDbIndex;
  if (typeof window !== 'undefined' && window.cachedDatabase && Object.keys(window.cachedDatabase).length > 0) {
    studioDbIndex = window.cachedDatabase;
    return studioDbIndex;
  }
  if (state?.db && Object.keys(state.db).length > 0) {
    studioDbIndex = state.db;
    return studioDbIndex;
  }
  try {
    const res = await fetch('/data/database_index.json');
    if (res.ok) {
      studioDbIndex = await res.json();
      if (typeof window !== 'undefined') window.cachedDatabase = studioDbIndex;
      return studioDbIndex;
    }
  } catch (_) {}
  studioDbIndex = {};
  return studioDbIndex;
}

function getLessonsForUnit(unitId) {
  const canon = resolveCanonicalUnitId(unitId);
  const entry = studioDbIndex?.[canon] || state?.db?.[canon];
  const rawList = entry?.data?.lessons || entry?.lessons || [];
  return Array.isArray(rawList) ? rawList : [];
}

function getMergedCoverRoster() {
  const unified = getUnifiedTeacherClasses();
  const hw = loadClassRoster();
  const map = new Map();
  for (const c of hw) {
    if (!c?.name) continue;
    map.set(c.name.toLowerCase(), {
      name: c.name,
      unitId: c.unitId || '',
      lessonIndex: Number.isFinite(c.lessonIndex) ? c.lessonIndex : 0,
    });
  }
  for (const u of unified) {
    if (!u?.name) continue;
    const key = u.name.toLowerCase();
    const prev = map.get(key);
    if (prev) {
      if (!prev.unitId && u.unitId) prev.unitId = u.unitId;
      if (Number.isFinite(u.lessonIndex) && u.lessonIndex > 0) prev.lessonIndex = u.lessonIndex;
    } else {
      map.set(key, {
        name: u.name,
        unitId: u.unitId || '',
        lessonIndex: Number.isFinite(u.lessonIndex) ? u.lessonIndex : 0,
      });
    }
  }
  return Array.from(map.values());
}

function getGroupedUnitsHtml(selectedUnitId, filterText = '') {
  const canonSelected = resolveCanonicalUnitId(selectedUnitId);
  const q = String(filterText || '').trim().toLowerCase();
  const groups = [
    { key: 'gcse', label: 'Edexcel GCSE (1HI0)', items: [] },
    { key: 'aqa-gcse', label: 'AQA GCSE (8145)', items: [] },
    { key: 'ocr-ancient', label: 'OCR Ancient History (J198)', items: [] },
    { key: 'cie-igcse', label: 'Cambridge IGCSE (0470/0977)', items: [] },
    { key: 'edexcel-igcse', label: 'Edexcel IGCSE (4HI1)', items: [] },
    { key: 'ks3', label: 'Key Stage 3', items: [] },
    { key: 'ks2', label: 'Key Stage 2 (Primary)', items: [] },
  ];
  const groupMap = new Map(groups.map((g) => [g.key, g]));

  for (const [id, meta] of Object.entries(UNIT_TITLE_REGISTRY)) {
    const label = getBoardQualifiedUnitTitle(id, meta.title);
    if (q && id !== canonSelected && !label.toLowerCase().includes(q) && !id.toLowerCase().includes(q)) {
      continue;
    }
    const bucket = groupMap.get(meta.stage) || groupMap.get('ks3');
    bucket.items.push({ id, label });
  }

  return groups
    .filter((g) => g.items.length > 0)
    .map(
      (g) => `
      <optgroup label="${escHtml(g.label)}">
        ${g.items
          .map(
            (u) =>
              `<option value="${escHtml(u.id)}" ${u.id === canonSelected ? 'selected' : ''}>${escHtml(u.label)}</option>`,
          )
          .join('')}
      </optgroup>`,
    )
    .join('');
}

function resolvePeriodDetails(period) {
  if (period.mode === 'supervision') {
    return {
      isSupervision: true,
      title: period.className ? `${period.className} — Supervision Only` : 'Supervision Only',
      unitTitle: '',
      lessonTitle: '',
      cleanUrl: getAppOrigin(),
      workbookSpread: '',
      workbookBooklet: '',
      workbookLessonPdf: '',
      textbookLabel: '',
      textbookUrl: '',
      pack: null,
    };
  }

  if (period.mode === 'pack') {
    const pack = STANDALONE_PACKS.find((p) => p.id === period.packId) || STANDALONE_PACKS[0];
    const cleanPath = getCleanPathForUnit(pack.unitId);
    const cleanUrl = cleanPath
      ? `${getAppOrigin()}${cleanPath}`
      : `${getAppOrigin()}/?unit=${encodeURIComponent(pack.unitId)}`;
    return {
      isSupervision: false,
      isPack: true,
      title: pack.title,
      unitTitle: pack.focus,
      lessonTitle: pack.title,
      cleanUrl,
      workbookSpread: '',
      workbookBooklet: '',
      workbookLessonPdf: '',
      textbookLabel: '',
      textbookUrl: '',
      pack,
    };
  }

  const unitId = resolveCanonicalUnitId(period.unitId || 'edexcel_medicine');
  const lessons = getLessonsForUnit(unitId);
  const safeIdx = Math.max(0, Math.min(Number(period.lessonIndex) || 0, Math.max(0, lessons.length - 1)));
  const lesson = lessons[safeIdx] || { id: `lesson_${safeIdx + 1}`, title: `Lesson ${safeIdx + 1}` };
  const unitTitle = getCanonicalUnitTitle(unitId);
  const lessonTitle = lesson.title || `Lesson ${safeIdx + 1}`;

  const cleanPath =
    getCleanPathForLesson(unitId, lesson, safeIdx, lessons) || getCleanPathForUnit(unitId);
  const cleanUrl = cleanPath
    ? `${getAppOrigin()}${cleanPath}`
    : `${getAppOrigin()}/?unit=${encodeURIComponent(unitId)}&lesson=${safeIdx}`;

  const wbAnchor = getWorkbookPageAnchor(unitId, lesson, safeIdx);
  const wbTaskAnchor = getWorkbookTaskAnchor(unitId, lesson, safeIdx);
  const tbLoc = getLessonTextbookLocator(unitId, safeIdx, lesson);

  const workbookLessonPdf = wbTaskAnchor?.lessonPdf ? resolvePdfUrl(wbTaskAnchor.lessonPdf) : '';
  const textbookUrl = tbLoc?.pdfUrl ? `${resolvePdfUrl(tbLoc.pdfUrl)}#page=${tbLoc.page}` : '';

  return {
    isSupervision: false,
    isPack: false,
    unitId,
    lessonIndex: safeIdx,
    unitTitle,
    lessonTitle,
    cleanUrl,
    workbookSpread: wbAnchor?.shortLabel || wbAnchor?.spread || '',
    workbookBooklet: wbAnchor?.booklet || 'Workbook',
    workbookLessonPdf,
    textbookLabel: tbLoc ? `${tbLoc.fullLabel}` : '',
    textbookUrl,
    pack: null,
  };
}

function getDiaryHintForClass(className, unitId) {
  const cleanClass = String(className || '').trim().toLowerCase();
  if (!cleanClass) return null;
  const diary = loadTeacherHomeworkDiary();
  if (!diary.length) return null;
  const match = diary.find((entry) => {
    const list = Array.isArray(entry.classes) && entry.classes.length
      ? entry.classes.map((c) => String(c).toLowerCase())
      : [String(entry.className || '').toLowerCase()];
    return list.includes(cleanClass) && (!unitId || resolveCanonicalUnitId(entry.unitId) === resolveCanonicalUnitId(unitId));
  });
  if (!match || typeof match.lessonIndex !== 'number' || match.lessonIndex < 0) return null;
  const targetUnit = resolveCanonicalUnitId(match.unitId || unitId);
  const lessons = getLessonsForUnit(targetUnit);
  const nextIdx = match.lessonIndex + 1;
  if (nextIdx >= lessons.length) return null;
  return {
    unitId: targetUnit,
    nextIdx,
    lastIdx: match.lessonIndex,
    nextTitle: lessons[nextIdx]?.title || `Lesson ${nextIdx + 1}`,
  };
}

function createPeriodItem(overrides = {}) {
  const defaultUnit = resolveCanonicalUnitId(overrides.unitId || 'edexcel_medicine');
  return {
    id: uid(),
    period: overrides.period || 'Period 1',
    className: overrides.className || '',
    room: overrides.room || '',
    mode: overrides.mode || (isExerciseBookMode(defaultUnit) ? 'exercise_book' : 'workbook'), // 'workbook' | 'exercise_book' | 'laptops' | 'paper' | 'pack' | 'supervision'
    unitId: defaultUnit,
    lessonIndex: typeof overrides.lessonIndex === 'number' ? overrides.lessonIndex : 0,
    packId: overrides.packId || STANDALONE_PACKS[0].id,
    note: overrides.note || '',
  };
}

function buildResourceInstruction(period, details, defaults) {
  const col = defaults.collection || 'collect';
  const shelf = defaults.workbookShelf !== false;

  if (period.mode === 'pack') {
    return `Resources: Standalone Enquiry Pack ("${details.pack.title}") — pupils complete all tasks on lined A4 paper (or print the Supply Desk Sheet).`;
  }
  if (period.mode === 'exercise_book') {
    const tbLabel = details.textbookLabel || 'unit copies';
    return `Resources: Hand out paper Textbooks (${tbLabel}) and pupils' exercise books. Display the HistoryStep lesson on the board; pupils complete the Stage Questions and Main Activity in their exercise books.`;
  }
  if (period.mode === 'paper') {
    const refPart = details.textbookLabel ? ` (use ${details.textbookLabel} / HistoryStep screen reading)` : '';
    return `Resources: Paper only — pupils complete all work on lined A4 paper${refPart}.`;
  }
  if (period.mode === 'laptops') {
    const refPart = details.textbookLabel ? ` (${details.textbookLabel})` : '';
    return `Resources: Laptops / Digital — pupils read and complete work via HistoryStep${refPart}.`;
  }

  // Workbook mode
  const wbPart = details.workbookSpread
    ? `${details.workbookBooklet !== 'Workbook' ? `${details.workbookBooklet}, ` : ''}${details.workbookSpread}`
    : 'printed unit workbooks';
  const tbPart = details.textbookLabel ? ` | ${details.textbookLabel}` : '';
  const shelfText = shelf
    ? `Hand out ${wbPart} from the classroom shelf and return all copies at the end`
    : `Pupils work in their ${wbPart}`;
  const colText =
    col === 'folders'
      ? 'Pupils keep work in books/folders.'
      : col === 'digital'
        ? 'Pupils submit work digitally via the VLE.'
        : 'Please collect all pupil work at the end of the lesson.';
  return `Resources: ${shelfText}${tbPart}. ${colText}`;
}

function buildEmailSubjectAndBody() {
  const store = coverState.store;
  const defs = store.defaults;
  const dateStr = formatUkDate(coverState.dateIso);
  const weekday = getWeekdayName(coverState.dateIso);
  const whenPhrase = getWhenPhrase(coverState.dateIso);
  const weekTag = store.timetable.twoWeek ? ` (${coverState.week})` : '';

  const subject = `COVER: History — ${weekday}, ${dateStr}${weekTag}`;
  const recipient = (defs.recipient || 'Cover Lead').trim() || 'Cover Lead';
  const sender = (defs.sender || 'History Teacher').trim() || 'History Teacher';
  const dayDuty = (defs.dutiesByDay?.[weekday] || '').trim();

  const lines = [];
  lines.push(`Dear ${recipient},`);
  lines.push('');
  lines.push(`Please find below the History cover ${whenPhrase}${weekday}, ${dateStr}${weekTag}.`);

  const dutyLine = dayDuty ? `Duties: ${dayDuty}` : 'Duties: None';
  if (defs.includeGeneralNote && defs.generalNote?.trim()) {
    lines.push(`${dutyLine} — ${defs.generalNote.trim()}`);
  } else {
    lines.push(dutyLine);
  }
  lines.push('');

  coverState.periods.forEach((p) => {
    const d = resolvePeriodDetails(p);
    const classLabel = [p.className?.trim(), p.room?.trim() ? `Rm ${p.room.trim()}` : '']
      .filter(Boolean)
      .join(' • ');
    const header = `${p.period.toUpperCase()}${classLabel ? ` — ${classLabel}` : ''}`;

    if (d.isSupervision) {
      lines.push(`• ${header}`);
      lines.push('  SUPERVISION ONLY — No subject cover work required.');
      if (p.note?.trim()) lines.push(`  Note: ${p.note.trim()}`);
      lines.push('');
      return;
    }

    lines.push(`▶ ${header}`);
    if (d.isPack) {
      lines.push(`  Enquiry: ${d.title} (${d.unitTitle})`);
      lines.push(`  Link: ${d.cleanUrl}`);
      lines.push(`  ${buildResourceInstruction(p, d, defs)}`);
      lines.push(`  Tasks: ${d.pack.steps.join(' ')}`);
    } else {
      lines.push(`  Topic: ${d.lessonTitle} (${d.unitTitle})`);
      lines.push(`  Link: ${d.cleanUrl}`);
      lines.push(`  ${buildResourceInstruction(p, d, defs)}`);
    }
    if (p.note?.trim()) {
      lines.push(`  Note: ${p.note.trim()}`);
    }
    lines.push('');
  });

  if (defs.earlyFinisherNote?.trim()) {
    lines.push(defs.earlyFinisherNote.trim());
    lines.push('');
  }
  lines.push('Thanks,');
  lines.push(sender);

  return { subject, body: lines.join('\n') };
}

function buildVlePosts() {
  const teaching = coverState.periods.filter((p) => p.mode !== 'supervision');
  const dateStr = formatUkDate(coverState.dateIso);
  const weekday = getWeekdayName(coverState.dateIso);

  if (teaching.length === 0) {
    return {
      plain: `History Cover (${weekday}, ${dateStr})\nNo pupil tasks to post (all selected periods are Supervision Only).`,
      html: `<p><strong>History Cover (${escHtml(weekday)}, ${escHtml(dateStr)})</strong><br>No pupil tasks to post (all selected periods are Supervision Only).</p>`,
    };
  }

  const plainBlocks = [];
  const htmlBlocks = [];

  teaching.forEach((p) => {
    const d = resolvePeriodDetails(p);
    const classTitle = p.className?.trim() ? `${p.className.trim()} (${p.period})` : p.period;

    if (d.isPack) {
      plainBlocks.push(
        [
          `${classTitle} — ${d.title}`,
          `Cover Lesson (${weekday}, ${dateStr})`,
          `1. ${d.pack.steps[0]}`,
          `2. ${d.pack.steps[1]}`,
          `3. ${d.pack.steps[2]}`,
          `Extra reading & quiz: ${d.cleanUrl}`,
          p.note?.trim() ? `Note: ${p.note.trim()}` : '',
        ]
          .filter(Boolean)
          .join('\n'),
      );
      htmlBlocks.push(
        `<div style="margin-bottom:14px;">
          <p style="margin:0 0 4px 0;"><strong>${escHtml(classTitle)} — ${escHtml(d.title)}</strong><br><span style="color:#475569;font-size:0.9em;">Cover Lesson (${escHtml(weekday)}, ${escHtml(dateStr)})</span></p>
          <ol style="margin:4px 0 6px 18px;padding:0;">
            ${d.pack.steps.map((s) => `<li>${escHtml(s)}</li>`).join('')}
          </ol>
          <p style="margin:0;"><a href="${escHtml(d.cleanUrl)}">Open HistoryStep Unit &amp; Revision Quiz</a>${p.note?.trim() ? `<br><em>Note: ${escHtml(p.note.trim())}</em>` : ''}</p>
        </div>`,
      );
      return;
    }

    const pageBits = [];
    if (p.mode === 'workbook' && d.workbookSpread) {
      pageBits.push(
        `${d.workbookBooklet !== 'Workbook' ? `${d.workbookBooklet} ` : 'Workbook '}${d.workbookSpread}`,
      );
    }
    if (d.textbookLabel) pageBits.push(d.textbookLabel);
    const pageLine = pageBits.length ? `Pages: ${pageBits.join(' • ')}` : '';
    const workSurface =
      p.mode === 'workbook'
        ? 'Complete all stage questions and the extended writing task in your printed workbook.'
        : p.mode === 'exercise_book'
          ? `Read the lesson narrative${d.textbookLabel ? ` (${d.textbookLabel})` : ''} and write full answers to the Stage Questions and Main Activity in your exercise book.`
          : p.mode === 'laptops'
            ? 'Read the 5 stages (use Audio Read-Aloud if helpful) and complete the lesson tasks & quiz online.'
            : 'Read the lesson narrative and write full answers to all stage questions on lined A4 paper.';

    plainBlocks.push(
      [
        `${classTitle} — ${d.lessonTitle}`,
        `Unit: ${d.unitTitle}`,
        pageLine,
        `1. Open today’s lesson: ${d.cleanUrl}`,
        `2. ${workSurface}`,
        `3. Finish early? Complete the Lesson Quick Check, Flashcards & Living Timeline.`,
        p.note?.trim() ? `Note: ${p.note.trim()}` : '',
      ]
        .filter(Boolean)
        .join('\n'),
    );

    htmlBlocks.push(
      `<div style="margin-bottom:14px;">
        <p style="margin:0 0 4px 0;"><strong>${escHtml(classTitle)} — ${escHtml(d.lessonTitle)}</strong><br><span style="color:#475569;">${escHtml(d.unitTitle)}${pageLine ? ` • ${escHtml(pageLine)}` : ''}</span></p>
        <ol style="margin:4px 0 6px 18px;padding:0;">
          <li><a href="${escHtml(d.cleanUrl)}">Open today’s HistoryStep lesson</a></li>
          <li>${escHtml(workSurface)}</li>
          <li>Finish early? Complete the Lesson Quick Check, Flashcards &amp; Living Timeline.</li>
        </ol>
        ${p.note?.trim() ? `<p style="margin:0;"><em>Note: ${escHtml(p.note.trim())}</em></p>` : ''}
      </div>`,
    );
  });

  return {
    plain: plainBlocks.join('\n\n------------------------------\n\n'),
    html: htmlBlocks.join('<hr style="border:none;border-top:1px solid #cbd5e1;margin:12px 0;">'),
  };
}

async function copyRichOrPlain(htmlText, plainText, mode = 'rich') {
  if (typeof navigator === 'undefined') return false;
  if (
    mode === 'rich' &&
    navigator.clipboard &&
    typeof navigator.clipboard.write === 'function' &&
    typeof ClipboardItem !== 'undefined'
  ) {
    try {
      const item = new ClipboardItem({
        'text/html': new Blob([htmlText], { type: 'text/html' }),
        'text/plain': new Blob([plainText], { type: 'text/plain' }),
      });
      await navigator.clipboard.write([item]);
      return true;
    } catch (_) {}
  }
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(plainText);
      return true;
    } catch (_) {}
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = plainText;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;left:-9999px;top:-9999px;opacity:0;';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    return true;
  } catch (_) {}
  return false;
}

async function getQrDataUrl(url) {
  if (qrCache.has(url)) return qrCache.get(url);
  try {
    const mod = await import('qrcode');
    const QRCode = mod.default || mod;
    const dataUrl = await QRCode.toDataURL(url, {
      width: 180,
      margin: 1,
      color: { dark: '#000000', light: '#ffffff' },
    });
    qrCache.set(url, dataUrl);
    return dataUrl;
  } catch (_) {
    return '';
  }
}

function logCurrentDispatch() {
  const store = coverState.store;
  const dateStr = formatUkDate(coverState.dateIso);
  const weekday = getWeekdayName(coverState.dateIso);
  const summary = coverState.periods
    .map((p) => {
      const d = resolvePeriodDetails(p);
      const cls = p.className?.trim() || p.period;
      return d.isSupervision ? `${cls} (Supervision)` : `${cls}: ${d.lessonTitle}`;
    })
    .join(' | ');

  const entry = {
    id: uid(),
    dateIso: coverState.dateIso,
    dateLabel: `${weekday}, ${dateStr}`,
    week: coverState.week,
    summary,
    savedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    periods: coverState.periods.map((p) => ({ ...p })),
  };

  store.recentLog = [
    entry,
    ...(store.recentLog || []).filter((r) => !(r.dateIso === entry.dateIso && r.summary === entry.summary)),
  ].slice(0, 8);
  saveStore(store);
}

function renderPasskeyGateHtml() {
  return `
    <div class="hh-cover-shell" style="max-width:520px;margin:36px auto;">
      <div class="hh-cover-card" style="text-align:center;padding:30px 24px;">
        <div style="width:48px;height:48px;border-radius:12px;background:#fef3c7;color:#b45309;display:inline-flex;align-items:center;justify-content:center;font-size:1.25rem;margin-bottom:12px;">
          <i class="fa-solid fa-lock"></i>
        </div>
        <h1 style="margin:0 0 6px 0;font-family: var(--font-display, 'Outfit', 'Inter', sans-serif);font-size:1.38rem;font-weight:800;color:#0f172a;">Cover Studio</h1>
        <p style="margin:0 0 18px 0;font-size:0.84rem;color:#475569;line-height:1.5;">
          Enter your Staff Passkey to unlock Cover Studio, your saved classes, and printable supply desk sheets.
        </p>
        <form id="hh-cover-passkey-form" style="display:flex;flex-direction:column;gap:10px;text-align:left;">
          <label for="hh-cover-passkey-input" class="hh-cover-label">Staff Passkey</label>
          <input type="password" id="hh-cover-passkey-input" class="hh-cover-input" placeholder="Enter your Staff Passkey" autocomplete="current-password" required />
          <div id="hh-cover-passkey-error" style="display:none;font-size:0.78rem;color:#b91c1c;font-weight:600;"></div>
          <button type="submit" id="hh-cover-unlock-btn" class="hh-cover-primary-btn" style="width:100%;margin-top:4px;">
            <i class="fa-solid fa-key"></i> <span>Unlock Cover Studio</span>
          </button>
        </form>
      </div>
    </div>
  `;
}

function renderPeriodCardHtml(period, index, total, roster, defaults) {
  const details = resolvePeriodDetails(period);
  const isSup = period.mode === 'supervision';
  const noteVisible = Boolean(period.note?.trim()) || expandedNotes.has(period.id);
  const diaryHint =
    !isSup && period.mode !== 'pack' ? getDiaryHintForClass(period.className, period.unitId) : null;
  const showHint =
    diaryHint &&
    (resolveCanonicalUnitId(period.unitId) !== diaryHint.unitId ||
      Number(period.lessonIndex) !== diaryHint.nextIdx);

  const lessons = !isSup && period.mode !== 'pack' ? getLessonsForUnit(period.unitId) : [];
  const lessonOptionsHtml = lessons.length
    ? lessons
        .map(
          (l, i) =>
            `<option value="${i}" ${i === Number(period.lessonIndex) ? 'selected' : ''}>Lesson ${i + 1}: ${escHtml(l.title || `Enquiry ${i + 1}`)}</option>`,
        )
        .join('')
    : '<option value="0">Lesson 1</option>';

  const chipsHtml =
    roster.length > 0
      ? `<div class="hh-cover-chips-row">
          <span class="hh-cover-chips-label">Classes:</span>
          ${roster
            .map((c) => {
              const isAct = period.className?.trim().toLowerCase() === c.name.toLowerCase();
              return `<button type="button" class="hh-cover-class-chip ${isAct ? 'is-active' : ''}" data-action="pick-class" data-pid="${escHtml(period.id)}" data-class="${escHtml(c.name)}" data-unit="${escHtml(c.unitId || '')}" data-lesson="${Number.isFinite(c.lessonIndex) ? c.lessonIndex : 0}">${escHtml(c.name)}</button>`;
            })
            .join('')}
        </div>`
      : '';

  return `
    <div class="hh-cover-period-card ${isSup ? 'is-supervision' : ''}" data-period-id="${escHtml(period.id)}">
      <div class="hh-cover-period-head">
        <select class="hh-cover-select hh-cover-period-select" aria-label="Period slot" data-field="period" data-pid="${escHtml(period.id)}">
          ${PERIOD_OPTIONS.map(
            (opt) => `<option value="${escHtml(opt)}" ${period.period === opt ? 'selected' : ''}>${escHtml(opt)}</option>`,
          ).join('')}
        </select>
        <input type="text" class="hh-cover-input hh-cover-class-input" placeholder="Class (e.g. 9X, 10A)" aria-label="Class name" value="${escHtml(period.className)}" data-field="className" data-pid="${escHtml(period.id)}" />
        <input type="text" class="hh-cover-input hh-cover-room-input" placeholder="Room" aria-label="Room number" value="${escHtml(period.room)}" data-field="room" data-pid="${escHtml(period.id)}" />
        <div class="hh-cover-period-controls">
          <button type="button" class="hh-cover-ghost-btn" data-action="move-up" data-pid="${escHtml(period.id)}" title="Move period up" ${index === 0 ? 'disabled' : ''}>
            <i class="fa-solid fa-arrow-up" aria-hidden="true"></i>
          </button>
          <button type="button" class="hh-cover-ghost-btn" data-action="move-down" data-pid="${escHtml(period.id)}" title="Move period down" ${index === total - 1 ? 'disabled' : ''}>
            <i class="fa-solid fa-arrow-down" aria-hidden="true"></i>
          </button>
          <button type="button" class="hh-cover-ghost-btn is-danger" data-action="remove-period" data-pid="${escHtml(period.id)}" title="Remove period">
            <i class="fa-solid fa-trash-can" aria-hidden="true"></i>
          </button>
        </div>
      </div>

      ${chipsHtml}

      <div class="hh-cover-modes-row" role="group" aria-label="Cover mode">
        <button type="button" class="hh-cover-mode-pill ${period.mode === 'workbook' ? 'is-active' : ''}" data-action="set-mode" data-mode="workbook" data-pid="${escHtml(period.id)}">
          <i class="fa-solid fa-book" aria-hidden="true"></i> Workbook
        </button>
        <button type="button" class="hh-cover-mode-pill ${period.mode === 'exercise_book' ? 'is-active' : ''}" data-action="set-mode" data-mode="exercise_book" data-pid="${escHtml(period.id)}">
          <i class="fa-solid fa-book-open-reader" aria-hidden="true"></i> Exercise Book + Textbook
        </button>
        <button type="button" class="hh-cover-mode-pill ${period.mode === 'laptops' ? 'is-active' : ''}" data-action="set-mode" data-mode="laptops" data-pid="${escHtml(period.id)}">
          <i class="fa-solid fa-laptop" aria-hidden="true"></i> Laptops / Digital
        </button>
        <button type="button" class="hh-cover-mode-pill ${period.mode === 'paper' ? 'is-active' : ''}" data-action="set-mode" data-mode="paper" data-pid="${escHtml(period.id)}">
          <i class="fa-solid fa-file-lines" aria-hidden="true"></i> Paper Only
        </button>
        <button type="button" class="hh-cover-mode-pill ${period.mode === 'pack' ? 'is-active' : ''}" data-action="set-mode" data-mode="pack" data-pid="${escHtml(period.id)}">
          <i class="fa-solid fa-suitcase-medical" aria-hidden="true"></i> Standalone Pack
        </button>
        <button type="button" class="hh-cover-mode-pill is-supervision-pill ${period.mode === 'supervision' ? 'is-active' : ''}" data-action="set-mode" data-mode="supervision" data-pid="${escHtml(period.id)}">
          <i class="fa-solid fa-eye" aria-hidden="true"></i> Supervision Only
        </button>
      </div>

      ${
        isSup
          ? `<div style="font-size:0.79rem;color:#475569;padding:6px 10px;background:#ffffff;border:1px dashed #cbd5e1;border-radius:8px;">
              <strong>Supervision Only:</strong> No subject cover work or links will be requested for this slot.
            </div>`
          : period.mode === 'pack'
            ? `<div>
                <select class="hh-cover-select" aria-label="Standalone cover enquiry" data-field="packId" data-pid="${escHtml(period.id)}">
                  ${STANDALONE_PACKS.map(
                    (pk) =>
                      `<option value="${escHtml(pk.id)}" ${pk.id === period.packId ? 'selected' : ''}>${escHtml(pk.title)} — ${escHtml(pk.focus)}</option>`,
                  ).join('')}
                </select>
                <div class="hh-cover-pack-summary" style="margin-top:8px;">
                  ${escHtml(details.pack.summary)}
                </div>
              </div>`
            : `<div class="hh-cover-unit-filter-wrap" style="margin-bottom:6px;">
                <input type="search" class="hh-cover-input hh-cover-unit-filter" placeholder="Filter 84 units..." aria-label="Filter curriculum units" data-unit-filter-pid="${escHtml(period.id)}" style="padding:6px 10px;font-size:0.84rem;" />
              </div>
              <div class="hh-cover-pickers-grid">
                <select class="hh-cover-select" aria-label="Curriculum unit" data-field="unitId" data-pid="${escHtml(period.id)}">
                  ${getGroupedUnitsHtml(period.unitId)}
                </select>
                <select class="hh-cover-select" aria-label="Lesson" data-field="lessonIndex" data-pid="${escHtml(period.id)}">
                  ${lessonOptionsHtml}
                </select>
              </div>
              <div class="hh-cover-locator-strip">
                <span style="font-weight:700;"><i class="fa-solid fa-bookmark" aria-hidden="true"></i> Desk Copies:</span>
                ${
                  period.mode !== 'exercise_book' && details.workbookSpread
                    ? `<span class="hh-cover-locator-pill">${escHtml(details.workbookBooklet !== 'Workbook' ? `${details.workbookBooklet} ` : 'Workbook ')}${escHtml(details.workbookSpread)}</span>`
                    : ''
                }
                ${
                  details.textbookLabel
                    ? details.textbookUrl
                      ? `<a href="${escHtml(details.textbookUrl)}" target="_blank" rel="noopener" class="hh-cover-locator-pill" title="Open Textbook PDF">${escHtml(details.textbookLabel)} <i class="fa-solid fa-arrow-up-right-from-square" style="font-size:0.65rem;"></i></a>`
                      : `<span class="hh-cover-locator-pill">${escHtml(details.textbookLabel)}</span>`
                    : ''
                }
                ${
                  period.mode !== 'exercise_book' && details.workbookLessonPdf
                    ? `<a href="${escHtml(details.workbookLessonPdf)}" target="_blank" rel="noopener" class="hh-cover-locator-pill" title="Open Single-Lesson Workbook PDF">Lesson PDF <i class="fa-solid fa-file-pdf" style="font-size:0.68rem;"></i></a>`
                    : ''
                }
                <a href="${escHtml(details.cleanUrl)}" target="_blank" rel="noopener" class="hh-cover-locator-pill" title="Preview live lesson">Open Lesson <i class="fa-solid fa-arrow-up-right-from-square" style="font-size:0.65rem;"></i></a>
                ${
                  showHint
                    ? `<button type="button" class="hh-cover-next-hint" data-action="apply-diary-next" data-pid="${escHtml(period.id)}" data-unit="${escHtml(diaryHint.unitId)}" data-lesson="${diaryHint.nextIdx}" title="Last Homework Diary entry was Lesson ${diaryHint.lastIdx + 1}">
                        <i class="fa-solid fa-forward-step" aria-hidden="true"></i> +1 Next (L${diaryHint.nextIdx + 1})
                      </button>`
                    : ''
                }
              </div>`
      }

      <div class="hh-cover-period-foot">
        ${
          noteVisible
            ? `<div class="hh-cover-note-wrap" style="flex:1;">
                <input type="text" class="hh-cover-input" style="padding:6px 10px;font-size:0.8rem;" placeholder="Optional note for ${escHtml(period.className || 'this class')} (e.g. seating plan, books in tray)..." value="${escHtml(period.note)}" data-field="note" data-pid="${escHtml(period.id)}" />
                <button type="button" class="hh-cover-ghost-btn" data-action="clear-note" data-pid="${escHtml(period.id)}" title="Hide/clear note">
                  <i class="fa-solid fa-xmark" aria-hidden="true"></i>
                </button>
              </div>`
            : `<button type="button" class="hh-cover-ghost-btn" data-action="show-note" data-pid="${escHtml(period.id)}">
                <i class="fa-solid fa-plus" aria-hidden="true"></i> Add note
              </button>`
        }
        ${
          !isSup && period.mode === 'workbook'
            ? `<span style="font-size:0.72rem;color:#64748b;">${defaults.workbookShelf ? 'Hand out from shelf' : 'Pupils have books'} &bull; ${defaults.collection === 'folders' ? 'Keep in books' : defaults.collection === 'digital' ? 'Submit on VLE' : 'Collect at end'}</span>`
            : ''
        }
      </div>
    </div>
  `;
}

function renderDeskSheetsHtml(periods, dateIso, defaults) {
  const dateStr = formatUkDate(dateIso);
  const weekday = getWeekdayName(dateIso);
  const teaching = periods.filter((p) => p.mode !== 'supervision');

  if (teaching.length === 0) {
    return `<div style="padding:20px;text-align:center;color:#64748b;font-size:0.84rem;">
      No teaching periods selected yet (Supervision Only slots do not need a printed desk sheet).
    </div>`;
  }

  return teaching
    .map((p) => {
      const d = resolvePeriodDetails(p);
      const classText = [p.period, p.className?.trim(), p.room?.trim() ? `Room ${p.room.trim()}` : '']
        .filter(Boolean)
        .join(' • ');
      const qrId = `hh-sheet-qr-${escHtml(p.id)}`;
      const runningOrder = d.isPack
        ? d.pack.steps
        : [
            `Starter (5 mins): Settling task — pupils open ${p.mode === 'workbook' && d.workbookSpread ? `Workbook ${d.workbookSpread}` : 'their books/devices'} and scan the lesson title.`,
            `Core Reading (15 mins): Read the 5 narrative stages${d.textbookLabel ? ` (${d.textbookLabel})` : ''} or use the HistoryStep Audio Read-Aloud via the QR link.`,
            `Main Enquiry Tasks (20 mins): Complete the stage questions and extended writing task${p.mode === 'paper' ? ' on lined A4 paper' : ''}.`,
            `Early Finishers (10 mins): Scan the QR code for Lesson Quizzing, Flashcards, and the Living Timeline.`,
          ];

      return `
        <article class="hh-cover-desk-sheet" data-sheet-pid="${escHtml(p.id)}" data-qr-url="${escHtml(d.cleanUrl)}">
          <div class="hh-cover-sheet-head">
            <div style="min-width:0;flex:1;">
              <div class="hh-cover-sheet-kicker">History Cover Desk Sheet &bull; ${escHtml(weekday)}, ${escHtml(dateStr)}</div>
              <h3 class="hh-cover-sheet-title">${escHtml(d.isPack ? d.title : d.lessonTitle)}</h3>
              <div class="hh-cover-sheet-meta"><strong>${escHtml(classText)}</strong> &bull; ${escHtml(d.unitTitle)}</div>
            </div>
            <div class="hh-cover-sheet-qr" id="${qrId}" title="Scan to open live lesson">
              <span style="font-size:0.65rem;color:#64748b;">QR</span>
            </div>
          </div>
          <div class="hh-cover-sheet-box">
            <strong>Resources &amp; Collection:</strong> ${escHtml(buildResourceInstruction(p, d, defaults).replace(/^Resources:\s*/i, ''))}
            ${p.note?.trim() ? `<br><strong>Teacher Note:</strong> ${escHtml(p.note.trim())}` : ''}
          </div>
          <ol class="hh-cover-sheet-steps">
            ${runningOrder.map((step) => `<li>${escHtml(step)}</li>`).join('')}
          </ol>
          <div style="font-family:'Inter',sans-serif;font-size:0.7rem;color:#475569;border-top:1px solid #cbd5e1;padding-top:6px;word-break:break-all;">
            Live Lesson &amp; Audio Read-Aloud: <strong>${escHtml(d.cleanUrl)}</strong>
          </div>
        </article>
      `;
    })
    .join('');
}

async function hydrateDeskSheetQrs(rootEl) {
  const runId = ++qrRenderRunId;
  const sheets = rootEl.querySelectorAll('.hh-cover-desk-sheet[data-qr-url]');
  for (const sheet of sheets) {
    const url = sheet.getAttribute('data-qr-url');
    const pid = sheet.getAttribute('data-sheet-pid');
    if (!url || !pid) continue;
    const dataUrl = await getQrDataUrl(url);
    if (runId !== qrRenderRunId) return;
    const box = sheet.querySelector(`#hh-sheet-qr-${CSS.escape(pid)}`);
    if (box && dataUrl) {
      box.innerHTML = `<img src="${dataUrl}" alt="QR code for lesson" />`;
    }
  }
}

async function openPrintableDeskSheets() {
  const teaching = coverState.periods.filter((p) => p.mode !== 'supervision');
  if (teaching.length === 0) {
    showShareToast('Add at least one teaching period to print Supply Desk Sheets.');
    return;
  }

  const dateStr = formatUkDate(coverState.dateIso);
  const weekday = getWeekdayName(coverState.dateIso);
  const defs = coverState.store.defaults;

  const pagesHtml = [];
  for (const p of teaching) {
    const d = resolvePeriodDetails(p);
    const qrDataUrl = await getQrDataUrl(d.cleanUrl);
    const classText = [p.period, p.className?.trim(), p.room?.trim() ? `Room ${p.room.trim()}` : '']
      .filter(Boolean)
      .join(' • ');
    const runningOrder = d.isPack
      ? d.pack.steps
      : [
          `Starter (5 mins): Settling task — pupils open ${p.mode === 'workbook' && d.workbookSpread ? `Workbook ${d.workbookSpread}` : 'their books or devices'} and read the enquiry question.`,
          `Core Reading (15 mins): Read the 5 narrative stages${d.textbookLabel ? ` (${d.textbookLabel})` : ''} or play the HistoryStep Audio Read-Aloud via the QR code.`,
          `Main Written Tasks (20 mins): Complete all stage questions and the extended response${p.mode === 'paper' ? ' on lined A4 paper' : ''}.`,
          `Early Finishers (10 mins): Scan the QR code for Lesson Quizzing, Flashcards, and the Living Timeline.`,
        ];

    pagesHtml.push(`
      <section class="print-sheet">
        <header class="print-head">
          <div>
            <div class="print-kicker">History Department &bull; Cover Desk Sheet</div>
            <h1>${escHtml(d.isPack ? d.title : d.lessonTitle)}</h1>
            <div class="print-meta">${escHtml(weekday)}, ${escHtml(dateStr)} &bull; <strong>${escHtml(classText)}</strong></div>
            <div class="print-sub">${escHtml(d.unitTitle)}</div>
          </div>
          ${qrDataUrl ? `<div class="print-qr"><img src="${qrDataUrl}" alt="Lesson QR code" /><div>Scan for Audio &amp; Lesson</div></div>` : ''}
        </header>
        <div class="print-box">
          <div><strong>Resources &amp; Hand-In:</strong> ${escHtml(buildResourceInstruction(p, d, defs).replace(/^Resources:\s*/i, ''))}</div>
          ${p.note?.trim() ? `<div style="margin-top:6px;"><strong>Class Note:</strong> ${escHtml(p.note.trim())}</div>` : ''}
        </div>
        <h2>50-Minute Running Order for Cover Teacher</h2>
        <ol class="print-steps">
          ${runningOrder.map((s) => `<li>${escHtml(s)}</li>`).join('')}
        </ol>
        <div class="print-footer">
          <span>Direct Student Link: <strong>${escHtml(d.cleanUrl)}</strong></span>
          <span>HistoryStep</span>
        </div>
      </section>
    `);
  }

  const html = `<!doctype html>
  <html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>History Cover Desk Sheets — ${escHtml(weekday)}, ${escHtml(dateStr)}</title>
    <style>
      @page { size: A4 portrait; margin: 14mm; }
      body { margin: 0; font-family: Georgia, "Times New Roman", serif; color: #000000; background: #ffffff; }
      .print-sheet { min-height: 256mm; display: flex; flex-direction: column; gap: 14px; page-break-after: always; break-after: page; }
      .print-sheet:last-child { page-break-after: avoid; break-after: avoid; }
      .print-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; border-bottom: 2.5px solid #000000; padding-bottom: 12px; }
      .print-kicker { font-family: Arial, Helvetica, sans-serif; font-size: 9pt; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 4px; }
      h1 { margin: 0; font-size: 19pt; line-height: 1.2; }
      .print-meta { font-family: Arial, Helvetica, sans-serif; font-size: 11pt; margin-top: 6px; }
      .print-sub { font-family: Arial, Helvetica, sans-serif; font-size: 10pt; color: #333333; margin-top: 3px; }
      .print-qr { width: 98px; text-align: center; font-family: Arial, Helvetica, sans-serif; font-size: 7.5pt; flex-shrink: 0; }
      .print-qr img { width: 92px; height: 92px; border: 1px solid #000000; display: block; margin: 0 auto 3px; }
      .print-box { border: 1.5px solid #000000; padding: 12px 14px; font-family: Arial, Helvetica, sans-serif; font-size: 10.5pt; line-height: 1.5; }
      h2 { font-family: Arial, Helvetica, sans-serif; font-size: 11.5pt; text-transform: uppercase; letter-spacing: 0.04em; margin: 4px 0 0 0; }
      .print-steps { margin: 0; padding-left: 20px; font-family: Arial, Helvetica, sans-serif; font-size: 11pt; line-height: 1.65; }
      .print-steps li { margin-bottom: 8px; }
      .print-footer { margin-top: auto; border-top: 1px solid #000000; padding-top: 8px; font-family: Arial, Helvetica, sans-serif; font-size: 9pt; display: flex; justify-content: space-between; gap: 12px; }
    </style>
  </head>
  <body>
    ${pagesHtml.join('\n')}
    <script>window.addEventListener('load', function(){ setTimeout(function(){ window.print(); }, 180); });</script>
  </body>
  </html>`;

  const win = window.open('', '_blank');
  if (win) {
    win.document.open();
    win.document.write(html);
    win.document.close();
  } else {
    showShareToast('Allow pop-ups to open the A4 print sheet.');
  }
}

function updateOutputsOnly(rootEl) {
  const { subject, body } = buildEmailSubjectAndBody();
  const subjEl = rootEl.querySelector('#hh-cover-subject-text');
  const preEl = rootEl.querySelector('#hh-cover-email-pre');
  const mailtoEl = rootEl.querySelector('#hh-cover-mailto-link');
  const outlookEl = rootEl.querySelector('#hh-cover-outlook-link');

  if (subjEl) subjEl.textContent = subject;
  if (preEl) preEl.textContent = body;

  const encSubj = encodeURIComponent(subject);
  const encBody = encodeURIComponent(body);
  if (mailtoEl) mailtoEl.href = `mailto:?subject=${encSubj}&body=${encBody}`;
  if (outlookEl) outlookEl.href = `https://outlook.office.com/mail/deeplink/compose?subject=${encSubj}&body=${encBody}`;

  const vleBox = rootEl.querySelector('#hh-cover-vle-preview');
  if (vleBox) {
    const vle = buildVlePosts();
    if (vleMode === 'plain') {
      vleBox.innerHTML = `<pre class="hh-cover-pre" style="border:none;padding:0;background:transparent;max-height:none;">${escHtml(vle.plain)}</pre>`;
    } else {
      vleBox.innerHTML = vle.html;
    }
  }

  const sheetsWrap = rootEl.querySelector('#hh-cover-sheets-stack');
  if (sheetsWrap && activeOutputTab === 'sheet') {
    sheetsWrap.innerHTML = renderDeskSheetsHtml(
      coverState.periods,
      coverState.dateIso,
      coverState.store.defaults,
    );
    hydrateDeskSheetQrs(rootEl);
  }
}

function renderTimetableDialogInner(selectedDay, selectedWeek) {
  const store = coverState.store;
  const tt = store.timetable;
  const activeWeekKey = tt.twoWeek ? selectedWeek : 'Week A';
  const daySlots = Array.isArray(tt.days[activeWeekKey]?.[selectedDay])
    ? tt.days[activeWeekKey][selectedDay]
    : [];
  const dutyVal = store.defaults.dutiesByDay?.[selectedDay] || '';

  const exportedSharedTt = exportDashboardTimetableToCoverFormat();
  return `
    ${
      exportedSharedTt
        ? `<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 12px;background:#eff6ff;border:1px solid #bfdbfe;border-radius:8px;flex-wrap:wrap;">
            <span style="font-size:0.79rem;font-weight:700;color:#1e3a8a;">Dashboard <strong>My Timetable</strong> detected (${exportedSharedTt.twoWeek ? '2-week Week A/B' : '1-week'})</span>
            <button type="button" id="hh-tt-import-shared" class="hh-cover-pill-btn is-active" style="padding:5px 11px;font-size:0.76rem;">
              <i class="fa-solid fa-file-import" aria-hidden="true"></i> Import from Dashboard My Timetable
            </button>
          </div>`
        : ''
    }
    <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
      <label style="display:inline-flex;align-items:center;gap:8px;font-size:0.84rem;font-weight:700;cursor:pointer;">
        <input type="checkbox" id="hh-tt-twoweek" ${tt.twoWeek ? 'checked' : ''} style="accent-color:#b45309;" />
        Two-week timetable (Week A / Week B)
      </label>
      ${
        tt.twoWeek
          ? `<div style="display:flex;gap:6px;">
              <button type="button" class="hh-cover-week-pill ${activeWeekKey === 'Week A' ? 'is-active' : ''}" data-tt-week="Week A">Week A</button>
              <button type="button" class="hh-cover-week-pill ${activeWeekKey === 'Week B' ? 'is-active' : ''}" data-tt-week="Week B">Week B</button>
            </div>`
          : ''
      }
    </div>

    <div class="hh-cover-date-pills">
      ${WEEKDAYS.map(
        (d) =>
          `<button type="button" class="hh-cover-pill-btn ${d === selectedDay ? 'is-active' : ''}" data-tt-day="${d}">${d.slice(0, 3)}</button>`,
      ).join('')}
    </div>

    <div class="hh-cover-field">
      <label class="hh-cover-label" for="hh-tt-duty">${escHtml(selectedDay)} Duties (optional)</label>
      <input type="text" id="hh-tt-duty" class="hh-cover-input" value="${escHtml(dutyVal)}" placeholder="e.g. Lunch Hall Duty (13:10–13:30)" />
    </div>

    <div style="display:flex;flex-direction:column;gap:8px;">
      <div style="display:flex;align-items:center;justify-content:space-between;">
        <span class="hh-cover-label">${escHtml(activeWeekKey)} &bull; ${escHtml(selectedDay)} Lessons</span>
        <button type="button" class="hh-cover-ghost-btn" id="hh-tt-add-slot">
          <i class="fa-solid fa-plus"></i> Add Slot
        </button>
      </div>
      ${
        daySlots.length === 0
          ? `<div style="padding:14px;border:1px dashed #cbd5e1;border-radius:8px;font-size:0.8rem;color:#64748b;text-align:center;">
              No saved slots for ${escHtml(selectedDay)} yet. Click <strong>Add Slot</strong> to save your usual classes here.
            </div>`
          : daySlots
              .map(
                (slot, idx) => `
              <div style="display:grid;grid-template-columns:110px 1fr 78px 118px auto;gap:6px;align-items:center;">
                <select class="hh-cover-select" data-tt-field="period" data-tt-idx="${idx}">
                  ${PERIOD_OPTIONS.map((opt) => `<option value="${escHtml(opt)}" ${slot.period === opt ? 'selected' : ''}>${escHtml(opt)}</option>`).join('')}
                </select>
                <input type="text" class="hh-cover-input" placeholder="Class (e.g. 9X)" value="${escHtml(slot.className || '')}" data-tt-field="className" data-tt-idx="${idx}" />
                <input type="text" class="hh-cover-input" placeholder="Room" value="${escHtml(slot.room || '')}" data-tt-field="room" data-tt-idx="${idx}" />
                <select class="hh-cover-select" data-tt-field="mode" data-tt-idx="${idx}">
                  <option value="workbook" ${slot.mode === 'workbook' ? 'selected' : ''}>Workbook</option>
                  <option value="laptops" ${slot.mode === 'laptops' ? 'selected' : ''}>Laptops</option>
                  <option value="paper" ${slot.mode === 'paper' ? 'selected' : ''}>Paper</option>
                  <option value="supervision" ${slot.mode === 'supervision' ? 'selected' : ''}>Supervision</option>
                </select>
                <button type="button" class="hh-cover-ghost-btn is-danger" data-tt-remove="${idx}" title="Remove slot">
                  <i class="fa-solid fa-trash-can"></i>
                </button>
              </div>`,
              )
              .join('')
      }
    </div>
  `;
}

function wireSafelyClosedDialog(dialogEl) {
  if (!dialogEl || dialogEl.__hhFallbackBound) return;
  dialogEl.__hhFallbackBound = true;
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const outside = (e) => {
      const r = dialogEl.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    dialogEl.addEventListener('pointerdown', (e) => {
      pressedOutside = outside(e);
    });
    dialogEl.addEventListener('pointerup', (e) => {
      if (pressedOutside && outside(e)) dialogEl.close();
      pressedOutside = false;
    });
  }
}

function openTimetableDialog() {
  const dlg = document.getElementById('hh-cover-timetable-dialog');
  if (!dlg) return;
  wireSafelyClosedDialog(dlg);

  let ttDay = WEEKDAYS.includes(getWeekdayName(coverState.dateIso))
    ? getWeekdayName(coverState.dateIso)
    : 'Monday';
  let ttWeek = coverState.week || 'Week A';

  const paint = () => {
    const body = dlg.querySelector('#hh-cover-tt-body');
    if (!body) return;
    body.innerHTML = renderTimetableDialogInner(ttDay, ttWeek);
    const store = coverState.store;
    const wk = store.timetable.twoWeek ? ttWeek : 'Week A';

    body.querySelector('#hh-tt-import-shared')?.addEventListener('click', () => {
      const imp = exportDashboardTimetableToCoverFormat();
      if (!imp) return;
      const roomMemo = new Map();
      for (const wk of ['Week A', 'Week B']) {
        for (const d of WEEKDAYS) {
          for (const slot of store.timetable.days[wk]?.[d] || []) {
            if (slot.className && slot.room) {
              roomMemo.set(slot.className.trim().toLowerCase(), slot.room);
            }
          }
        }
      }
      for (const wk of ['Week A', 'Week B']) {
        for (const d of WEEKDAYS) {
          imp.days[wk][d] = (imp.days[wk][d] || []).map((slot) => ({
            ...slot,
            room: roomMemo.get(slot.className.trim().toLowerCase()) || slot.room || '',
          }));
        }
      }
      store.timetable = imp;
      saveStore(store);
      showShareToast('Imported schedule from Dashboard My Timetable (rooms preserved).');
      paint();
    });
    body.querySelector('#hh-tt-twoweek')?.addEventListener('change', (e) => {
      store.timetable.twoWeek = Boolean(e.target.checked);
      saveStore(store);
      paint();
    });
    body.querySelectorAll('[data-tt-week]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ttWeek = btn.getAttribute('data-tt-week');
        paint();
      });
    });
    body.querySelectorAll('[data-tt-day]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ttDay = btn.getAttribute('data-tt-day');
        paint();
      });
    });
    body.querySelector('#hh-tt-duty')?.addEventListener('input', (e) => {
      store.defaults.dutiesByDay[ttDay] = e.target.value;
      saveStore(store);
    });
    body.querySelector('#hh-tt-add-slot')?.addEventListener('click', () => {
      const arr = store.timetable.days[wk][ttDay] || [];
      const nextPeriod = PERIOD_OPTIONS[Math.min(arr.length, 5)] || 'Period 1';
      arr.push({ period: nextPeriod, className: '', room: '', mode: 'workbook' });
      store.timetable.days[wk][ttDay] = arr;
      saveStore(store);
      paint();
    });
    body.querySelectorAll('[data-tt-field]').forEach((el) => {
      const handler = () => {
        const idx = Number(el.getAttribute('data-tt-idx'));
        const field = el.getAttribute('data-tt-field');
        const arr = store.timetable.days[wk][ttDay] || [];
        if (arr[idx]) {
          arr[idx][field] = el.value;
          saveStore(store);
        }
      };
      el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', handler);
    });
    body.querySelectorAll('[data-tt-remove]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-tt-remove'));
        const arr = store.timetable.days[wk][ttDay] || [];
        arr.splice(idx, 1);
        store.timetable.days[wk][ttDay] = arr;
        saveStore(store);
        paint();
      });
    });
  };

  paint();
  if (!dlg.open) dlg.showModal();
}

function renderStudioDom() {
  if (!studioContainer || !coverState) return;

  const store = coverState.store;
  const defs = store.defaults;
  const roster = getMergedCoverRoster();
  const weekday = getWeekdayName(coverState.dateIso);
  const dateStr = formatUkDate(coverState.dateIso);
  const todayIso = toIsoDate(new Date());
  const tom = new Date();
  tom.setDate(tom.getDate() + 1);
  const tomIso = toIsoDate(tom);

  const ttWeekKey = store.timetable.twoWeek ? coverState.week : 'Week A';
  const savedDaySlots = WEEKDAYS.includes(weekday)
    ? store.timetable.days[ttWeekKey]?.[weekday] || []
    : [];
  const sharedDay =
    savedDaySlots.length === 0 ? getSharedTimetableDaySlotsForIsoDate(coverState.dateIso) : null;
  const sharedDaySlots = sharedDay?.slots || [];

  const returnUnitId =
    studioOptions?.unitId ||
    coverState.periods[0]?.unitId ||
    state?.selectedUnitId ||
    '';

  const colSummary =
    defs.collection === 'folders'
      ? 'Keep in books'
      : defs.collection === 'digital'
        ? 'Submit on VLE'
        : 'Collect work';

  const { subject, body } = buildEmailSubjectAndBody();
  const vle = buildVlePosts();

  studioContainer.innerHTML = `
    <div id="hh-cover-studio-root" class="hh-cover-shell">
      <!-- Top Bar -->
      <div class="hh-cover-topbar">
        <div>
          <div class="hh-cover-kicker">
            <i class="fa-solid fa-envelope-open-text" aria-hidden="true"></i>
            <span>HistoryStep &bull; Staff Cover Builder</span>
          </div>
          <h1 class="hh-cover-heading">Cover Studio</h1>
          <div class="hh-cover-sub">Build an accurate cover email, Pupil VLE post, and QR-linked Supply Desk Sheet in under 60 seconds.</div>
        </div>
        <div class="hh-cover-topbar-actions">
          <button type="button" id="hh-cover-open-tt-btn" class="hh-cover-secondary-btn">
            <i class="fa-solid fa-calendar-week" aria-hidden="true"></i>
            <span>My Timetable</span>
          </button>
          ${
            returnUnitId
              ? `<button type="button" id="hh-cover-back-unit-btn" class="hh-cover-secondary-btn">
                  <i class="fa-solid fa-arrow-left" aria-hidden="true"></i>
                  <span>Back to Unit</span>
                </button>`
              : ''
          }
        </div>
      </div>

      <div class="hh-cover-grid">
        <!-- Left Column: 60-Second Period Builder -->
        <div class="hh-cover-col-left">
          <!-- Date & Timetable Bar -->
          <div class="hh-cover-card hh-cover-datebar">
            <div class="hh-cover-date-pills">
              <button type="button" class="hh-cover-pill-btn ${coverState.dateIso === todayIso ? 'is-active' : ''}" id="hh-cover-btn-today">Today</button>
              <button type="button" class="hh-cover-pill-btn ${coverState.dateIso === tomIso ? 'is-active' : ''}" id="hh-cover-btn-tomorrow">Tomorrow</button>
              <input type="date" id="hh-cover-date-input" class="hh-cover-date-input" value="${escHtml(coverState.dateIso)}" aria-label="Cover date" />
            </div>
            <div class="hh-cover-date-label">
              <span>${escHtml(weekday)}, ${escHtml(dateStr)}</span>
              ${
                store.timetable.twoWeek
                  ? `<button type="button" class="hh-cover-week-pill ${coverState.week === 'Week A' ? 'is-active' : ''}" data-week-toggle="Week A">Wk A</button>
                     <button type="button" class="hh-cover-week-pill ${coverState.week === 'Week B' ? 'is-active' : ''}" data-week-toggle="Week B">Wk B</button>`
                  : ''
              }
              ${
                savedDaySlots.length > 0
                  ? `<button type="button" id="hh-cover-load-day-btn" class="hh-cover-pill-btn is-active" style="padding:5px 11px;font-size:0.76rem;">
                      <i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true"></i>
                      Load My ${escHtml(weekday)} (${savedDaySlots.length})
                    </button>`
                  : sharedDaySlots.length > 0
                    ? `<button type="button" id="hh-cover-load-shared-day-btn" class="hh-cover-pill-btn is-active" style="padding:5px 11px;font-size:0.76rem;">
                        <i class="fa-solid fa-calendar-check" aria-hidden="true"></i>
                        Load My Timetable (${sharedDaySlots.length} period${sharedDaySlots.length === 1 ? '' : 's'} &bull; ${escHtml(sharedDay.weekKey)})
                      </button>`
                    : ''
              }
            </div>
          </div>

          <!-- Collapsed Email Defaults -->
          <details class="hh-cover-defaults-box" id="hh-cover-defaults-details">
            <summary class="hh-cover-defaults-summary">
              <span>
                <i class="fa-solid fa-sliders" style="color:#b45309;margin-right:6px;" aria-hidden="true"></i>
                Email Defaults: To <strong>${escHtml(defs.recipient || 'Cover Lead')}</strong> &bull; From <strong>${escHtml(defs.sender || 'History Teacher')}</strong> &bull; ${escHtml(colSummary)}
              </span>
              <i class="fa-solid fa-chevron-down hh-cover-defaults-chevron" aria-hidden="true"></i>
            </summary>
            <div class="hh-cover-defaults-body">
              <div class="hh-cover-field">
                <label class="hh-cover-label" for="hh-def-recipient">To (Cover Lead)</label>
                <input type="text" id="hh-def-recipient" class="hh-cover-input" value="${escHtml(defs.recipient)}" placeholder="Cover Lead" />
              </div>
              <div class="hh-cover-field">
                <label class="hh-cover-label" for="hh-def-sender">From (Your Name)</label>
                <input type="text" id="hh-def-sender" class="hh-cover-input" value="${escHtml(defs.sender)}" placeholder="History Teacher" />
              </div>
              <div class="hh-cover-field">
                <label class="hh-cover-label" for="hh-def-duty">${escHtml(weekday)} Duties</label>
                <input type="text" id="hh-def-duty" class="hh-cover-input" value="${escHtml(defs.dutiesByDay?.[weekday] || '')}" placeholder="None" />
              </div>
              <div class="hh-cover-field">
                <label class="hh-cover-label" for="hh-def-collection">Work Collection</label>
                <select id="hh-def-collection" class="hh-cover-select">
                  <option value="collect" ${defs.collection === 'collect' ? 'selected' : ''}>Collect all work at end</option>
                  <option value="folders" ${defs.collection === 'folders' ? 'selected' : ''}>Pupils keep in books / folders</option>
                  <option value="digital" ${defs.collection === 'digital' ? 'selected' : ''}>Submit digitally via VLE</option>
                </select>
              </div>
              <div class="hh-cover-field">
                <label class="hh-cover-label" for="hh-def-shelf">Workbook Location</label>
                <select id="hh-def-shelf" class="hh-cover-select">
                  <option value="shelf" ${defs.workbookShelf ? 'selected' : ''}>Hand out from shelf &amp; return</option>
                  <option value="pupil" ${!defs.workbookShelf ? 'selected' : ''}>Pupils already have workbooks</option>
                </select>
              </div>
              <div class="hh-cover-field is-full">
                <label style="display:inline-flex;align-items:center;gap:7px;cursor:pointer;" class="hh-cover-label">
                  <input type="checkbox" id="hh-def-include-note" ${defs.includeGeneralNote ? 'checked' : ''} style="accent-color:#b45309;" />
                  Include General Note on Cover Email
                </label>
                <input type="text" id="hh-def-general-note" class="hh-cover-input" value="${escHtml(defs.generalNote)}" placeholder="e.g. All cover set on the VLE..." />
              </div>
            </div>
          </details>

          <!-- Period Cards -->
          <div id="hh-cover-periods-list" style="display:flex;flex-direction:column;gap:12px;">
            ${coverState.periods
              .map((p, idx) => renderPeriodCardHtml(p, idx, coverState.periods.length, roster, defs))
              .join('')}
          </div>

          <!-- Add Period Bar -->
          <div class="hh-cover-card hh-cover-add-bar">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <button type="button" id="hh-cover-add-period-btn" class="hh-cover-primary-btn">
                <i class="fa-solid fa-plus" aria-hidden="true"></i>
                <span>Add Period</span>
              </button>
              <button type="button" id="hh-cover-clear-btn" class="hh-cover-secondary-btn">
                <i class="fa-solid fa-rotate-left" aria-hidden="true"></i>
                <span>Reset Day</span>
              </button>
            </div>
            <span style="font-size:0.78rem;color:#64748b;">
              ${coverState.periods.length} ${coverState.periods.length === 1 ? 'period' : 'periods'} in plan
            </span>
          </div>

          ${
            store.recentLog.length > 0
              ? `<details class="hh-cover-defaults-box">
                  <summary class="hh-cover-defaults-summary">
                    <span><i class="fa-solid fa-clock-rotate-left" style="color:#64748b;margin-right:6px;" aria-hidden="true"></i>Recent Cover Dispatches (${store.recentLog.length})</span>
                    <i class="fa-solid fa-chevron-down hh-cover-defaults-chevron" aria-hidden="true"></i>
                  </summary>
                  <div style="padding:12px 16px;" class="hh-cover-recent-list">
                    ${store.recentLog
                      .map(
                        (item) => `
                      <div class="hh-cover-recent-row">
                        <div style="min-width:0;flex:1;">
                          <strong>${escHtml(item.dateLabel)}</strong> <span style="color:#64748b;">(${escHtml(item.savedAt)})</span>
                          <div style="color:#475569;margin-top:2px;">${escHtml(item.summary)}</div>
                        </div>
                        <button type="button" class="hh-cover-ghost-btn" data-action="reload-recent" data-rid="${escHtml(item.id)}">Load</button>
                      </div>`,
                      )
                      .join('')}
                  </div>
                </details>`
              : ''
          }
        </div>

        <!-- Right Column: Sticky 3-Tab Output Studio -->
        <div class="hh-cover-col-right">
          <div class="hh-cover-preview-card">
            <div class="hh-cover-tabs-bar" role="tablist" aria-label="Cover outputs">
              <button type="button" role="tab" aria-selected="${activeOutputTab === 'email'}" class="hh-cover-tab-btn ${activeOutputTab === 'email' ? 'is-active' : ''}" data-output-tab="email">
                <i class="fa-solid fa-envelope" aria-hidden="true"></i> Cover Email
              </button>
              <button type="button" role="tab" aria-selected="${activeOutputTab === 'vle'}" class="hh-cover-tab-btn ${activeOutputTab === 'vle' ? 'is-active' : ''}" data-output-tab="vle">
                <i class="fa-solid fa-graduation-cap" aria-hidden="true"></i> Pupil VLE Post
              </button>
              <button type="button" role="tab" aria-selected="${activeOutputTab === 'sheet'}" class="hh-cover-tab-btn ${activeOutputTab === 'sheet' ? 'is-active' : ''}" data-output-tab="sheet">
                <i class="fa-solid fa-print" aria-hidden="true"></i> Supply Sheet
              </button>
            </div>

            ${
              activeOutputTab === 'email'
                ? `<div class="hh-cover-preview-body">
                    <div class="hh-cover-subject-box" id="hh-cover-subject-text">${escHtml(subject)}</div>
                    <pre class="hh-cover-pre" id="hh-cover-email-pre">${escHtml(body)}</pre>
                    <div class="hh-cover-actions-row">
                      <button type="button" id="hh-cover-copy-email-btn" class="hh-cover-primary-btn" style="flex:1;">
                        <i class="fa-solid fa-copy" aria-hidden="true"></i> Copy Cover Email
                      </button>
                      <a id="hh-cover-outlook-link" href="https://outlook.office.com/mail/deeplink/compose?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}" target="_blank" rel="noopener" class="hh-cover-secondary-btn">
                        <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i> Outlook
                      </a>
                      <a id="hh-cover-mailto-link" href="mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}" class="hh-cover-secondary-btn">
                        <i class="fa-solid fa-envelope" aria-hidden="true"></i> Mail
                      </a>
                    </div>
                  </div>`
                : activeOutputTab === 'vle'
                  ? `<div class="hh-cover-preview-body">
                      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                        <span style="font-size:0.78rem;font-weight:700;color:#475569;">Format for your VLE:</span>
                        <div class="hh-cover-vle-toggle">
                          <button type="button" class="${vleMode === 'rich' ? 'is-active' : ''}" data-vle-mode="rich">Rich Links (Firefly / Teams)</button>
                          <button type="button" class="${vleMode === 'plain' ? 'is-active' : ''}" data-vle-mode="plain">Plain Text (ClassCharts / Classroom)</button>
                        </div>
                      </div>
                      <div class="hh-cover-vle-preview" id="hh-cover-vle-preview">
                        ${vleMode === 'plain' ? `<pre class="hh-cover-pre" style="border:none;padding:0;background:transparent;max-height:none;">${escHtml(vle.plain)}</pre>` : vle.html}
                      </div>
                      <button type="button" id="hh-cover-copy-vle-btn" class="hh-cover-primary-btn" style="width:100%;">
                        <i class="fa-solid fa-copy" aria-hidden="true"></i> Copy Pupil VLE Post
                      </button>
                    </div>`
                  : `<div class="hh-cover-preview-body">
                      <div class="hh-cover-sheet-stack" id="hh-cover-sheets-stack">
                        ${renderDeskSheetsHtml(coverState.periods, coverState.dateIso, defs)}
                      </div>
                      <button type="button" id="hh-cover-print-sheets-btn" class="hh-cover-primary-btn" style="width:100%;">
                        <i class="fa-solid fa-print" aria-hidden="true"></i> Print / Save A4 Supply Desk Sheets
                      </button>
                    </div>`
            }
          </div>
        </div>
      </div>

      <!-- Optional Editable Timetable Native Dialog -->
      <dialog id="hh-cover-timetable-dialog" class="hh-cover-dialog" closedby="any" aria-labelledby="hh-cover-tt-title">
        <div class="hh-cover-dialog-head">
          <h2 id="hh-cover-tt-title" class="hh-cover-dialog-title">My Optional Timetable</h2>
          <form method="dialog" style="margin:0;">
            <button type="submit" class="hh-cover-ghost-btn" aria-label="Close timetable dialog">
              <i class="fa-solid fa-xmark" aria-hidden="true"></i> Close
            </button>
          </form>
        </div>
        <div id="hh-cover-tt-body" class="hh-cover-dialog-body"></div>
        <div class="hh-cover-dialog-foot">
          <span style="font-size:0.76rem;color:#64748b;">Saved locally on this browser only. Never shared publicly.</span>
          <div style="display:flex;gap:8px;">
            <button type="button" id="hh-cover-tt-load-now" class="hh-cover-primary-btn">Load Into Today’s Cover</button>
          </div>
        </div>
      </dialog>
    </div>
  `;

  bindStudioEvents(studioContainer);
  if (activeOutputTab === 'sheet') {
    hydrateDeskSheetQrs(studioContainer);
  }
}

function bindStudioEvents(rootEl) {
  const store = coverState.store;
  const weekday = getWeekdayName(coverState.dateIso);

  rootEl.querySelector('#hh-cover-open-tt-btn')?.addEventListener('click', openTimetableDialog);
  rootEl.querySelector('#hh-cover-back-unit-btn')?.addEventListener('click', () => {
    const unitId = studioOptions?.unitId || coverState.periods[0]?.unitId || state?.selectedUnitId;
    if (unitId && typeof window.switchView === 'function') {
      window.switchView('lessons', unitId);
    }
  });

  // Date controls
  rootEl.querySelector('#hh-cover-btn-today')?.addEventListener('click', () => {
    coverState.dateIso = toIsoDate(new Date());
    renderStudioDom();
  });
  rootEl.querySelector('#hh-cover-btn-tomorrow')?.addEventListener('click', () => {
    const t = new Date();
    t.setDate(t.getDate() + 1);
    coverState.dateIso = toIsoDate(t);
    renderStudioDom();
  });
  rootEl.querySelector('#hh-cover-date-input')?.addEventListener('change', (e) => {
    if (e.target.value) {
      coverState.dateIso = e.target.value;
      renderStudioDom();
    }
  });
  rootEl.querySelectorAll('[data-week-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      coverState.week = btn.getAttribute('data-week-toggle');
      renderStudioDom();
    });
  });

  rootEl.querySelector('#hh-cover-load-day-btn')?.addEventListener('click', () => {
    const wk = store.timetable.twoWeek ? coverState.week : 'Week A';
    const slots = store.timetable.days[wk]?.[weekday] || [];
    if (!slots.length) return;
    const roster = getMergedCoverRoster();
    coverState.periods = slots.map((s) => {
      const matched = roster.find(
        (c) => s.className && c.name.toLowerCase() === s.className.trim().toLowerCase(),
      );
      return createPeriodItem({
        period: s.period || 'Period 1',
        className: s.className || '',
        room: s.room || '',
        mode: s.mode || 'workbook',
        unitId: matched?.unitId || 'edexcel_medicine',
        lessonIndex: Number.isFinite(matched?.lessonIndex) ? matched.lessonIndex : 0,
      });
    });
    renderStudioDom();
    showShareToast(`Loaded ${slots.length} periods for ${weekday}.`);
  });

  rootEl.querySelector('#hh-cover-load-shared-day-btn')?.addEventListener('click', () => {
    const shared = getSharedTimetableDaySlotsForIsoDate(coverState.dateIso);
    if (!shared?.slots?.length) return;
    coverState.periods = shared.slots.map((s) =>
      createPeriodItem({
        period: s.period || 'Period 1',
        className: s.className || '',
        room: s.room || '',
        mode: s.mode || 'workbook',
        unitId: s.unitId || 'edexcel_medicine',
        lessonIndex: Number.isFinite(s.lessonIndex) ? s.lessonIndex : 0,
      }),
    );
    coverState.week = shared.weekKey;
    renderStudioDom();
    showShareToast(`Loaded ${shared.slots.length} periods from Dashboard My Timetable (${shared.weekKey}).`);
  });

  // Defaults controls
  const syncDefInput = (id, setter) => {
    const el = rootEl.querySelector(id);
    if (!el) return;
    el.addEventListener(el.tagName === 'SELECT' || el.type === 'checkbox' ? 'change' : 'input', (e) => {
      setter(e.target);
      saveStore(store);
      updateOutputsOnly(rootEl);
    });
  };
  syncDefInput('#hh-def-recipient', (el) => {
    store.defaults.recipient = el.value;
  });
  syncDefInput('#hh-def-sender', (el) => {
    store.defaults.sender = el.value;
  });
  syncDefInput('#hh-def-duty', (el) => {
    store.defaults.dutiesByDay[weekday] = el.value;
  });
  syncDefInput('#hh-def-collection', (el) => {
    store.defaults.collection = el.value;
  });
  syncDefInput('#hh-def-shelf', (el) => {
    store.defaults.workbookShelf = el.value === 'shelf';
  });
  syncDefInput('#hh-def-include-note', (el) => {
    store.defaults.includeGeneralNote = Boolean(el.checked);
  });
  syncDefInput('#hh-def-general-note', (el) => {
    store.defaults.generalNote = el.value;
  });

  // Inline live unit filter (updates only matching <select> options so focus never drops)
  rootEl.querySelectorAll('[data-unit-filter-pid]').forEach((inputEl) => {
    inputEl.addEventListener('input', (e) => {
      const pid = inputEl.getAttribute('data-unit-filter-pid');
      const p = coverState.periods.find((item) => item.id === pid);
      const sel = rootEl.querySelector(`select[data-field="unitId"][data-pid="${CSS.escape(pid)}"]`);
      if (p && sel) {
        sel.innerHTML = getGroupedUnitsHtml(p.unitId, e.target.value || '');
      }
    });
  });

  // Period fields & actions
  rootEl.querySelectorAll('[data-field]').forEach((el) => {
    const pid = el.getAttribute('data-pid');
    const field = el.getAttribute('data-field');
    const isSelect = el.tagName === 'SELECT';
    el.addEventListener(isSelect ? 'change' : 'input', (e) => {
      const p = coverState.periods.find((item) => item.id === pid);
      if (!p) return;
      if (field === 'lessonIndex') {
        p.lessonIndex = parseInt(e.target.value, 10) || 0;
        renderStudioDom();
      } else if (field === 'unitId') {
        p.unitId = resolveCanonicalUnitId(e.target.value);
        p.lessonIndex = 0;
        renderStudioDom();
      } else if (field === 'packId') {
        p.packId = e.target.value;
        renderStudioDom();
      } else {
        p[field] = e.target.value;
        updateOutputsOnly(rootEl);
      }
    });
  });

  rootEl.querySelectorAll('[data-action]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const action = btn.getAttribute('data-action');
      const pid = btn.getAttribute('data-pid');
      const idx = coverState.periods.findIndex((item) => item.id === pid);

      if (action === 'pick-class' && idx >= 0) {
        const cls = btn.getAttribute('data-class') || '';
        const unit = btn.getAttribute('data-unit') || '';
        const lessonIdx = parseInt(btn.getAttribute('data-lesson'), 10);
        coverState.periods[idx].className = cls;
        if (unit) {
          coverState.periods[idx].unitId = resolveCanonicalUnitId(unit);
          coverState.periods[idx].lessonIndex = Number.isFinite(lessonIdx) && lessonIdx >= 0 ? lessonIdx : 0;
        }
        renderStudioDom();
      } else if (action === 'set-mode' && idx >= 0) {
        coverState.periods[idx].mode = btn.getAttribute('data-mode') || 'workbook';
        renderStudioDom();
      } else if (action === 'apply-diary-next' && idx >= 0) {
        coverState.periods[idx].unitId = resolveCanonicalUnitId(btn.getAttribute('data-unit'));
        coverState.periods[idx].lessonIndex = parseInt(btn.getAttribute('data-lesson'), 10) || 0;
        renderStudioDom();
      } else if (action === 'move-up' && idx > 0) {
        const [item] = coverState.periods.splice(idx, 1);
        coverState.periods.splice(idx - 1, 0, item);
        renderStudioDom();
      } else if (action === 'move-down' && idx >= 0 && idx < coverState.periods.length - 1) {
        const [item] = coverState.periods.splice(idx, 1);
        coverState.periods.splice(idx + 1, 0, item);
        renderStudioDom();
      } else if (action === 'remove-period' && idx >= 0) {
        coverState.periods.splice(idx, 1);
        if (coverState.periods.length === 0) {
          coverState.periods.push(createPeriodItem({ period: 'Period 1' }));
        }
        renderStudioDom();
      } else if (action === 'show-note') {
        expandedNotes.add(pid);
        renderStudioDom();
        rootEl.querySelector(`[data-field="note"][data-pid="${CSS.escape(pid)}"]`)?.focus();
      } else if (action === 'clear-note' && idx >= 0) {
        coverState.periods[idx].note = '';
        expandedNotes.delete(pid);
        renderStudioDom();
      } else if (action === 'reload-recent') {
        const rid = btn.getAttribute('data-rid');
        const found = store.recentLog.find((r) => r.id === rid);
        if (found && Array.isArray(found.periods)) {
          coverState.dateIso = found.dateIso || coverState.dateIso;
          coverState.week = found.week || coverState.week;
          coverState.periods = found.periods.map((p) => ({ ...p, id: uid() }));
          renderStudioDom();
          showShareToast('Loaded saved cover plan.');
        }
      }
    });
  });

  rootEl.querySelector('#hh-cover-add-period-btn')?.addEventListener('click', () => {
    const nextSlot = PERIOD_OPTIONS[Math.min(coverState.periods.length, 5)] || 'Period 1';
    const lastUnit = coverState.periods[coverState.periods.length - 1]?.unitId || 'edexcel_medicine';
    coverState.periods.push(createPeriodItem({ period: nextSlot, unitId: lastUnit }));
    renderStudioDom();
  });

  rootEl.querySelector('#hh-cover-clear-btn')?.addEventListener('click', () => {
    expandedNotes.clear();
    coverState.periods = [createPeriodItem({ period: 'Period 1' })];
    renderStudioDom();
  });

  // Output tabs & copy actions
  rootEl.querySelectorAll('[data-output-tab]').forEach((tab) => {
    tab.addEventListener('click', () => {
      activeOutputTab = tab.getAttribute('data-output-tab') || 'email';
      renderStudioDom();
    });
  });

  rootEl.querySelectorAll('[data-vle-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      vleMode = btn.getAttribute('data-vle-mode') === 'plain' ? 'plain' : 'rich';
      renderStudioDom();
    });
  });

  rootEl.querySelector('#hh-cover-copy-email-btn')?.addEventListener('click', async () => {
    const { body } = buildEmailSubjectAndBody();
    const ok = await copyRichOrPlain(body, body, 'plain');
    if (ok) {
      logCurrentDispatch();
      showShareToast('Cover email copied to clipboard!');
      renderStudioDom();
    }
  });

  rootEl.querySelector('#hh-cover-outlook-link')?.addEventListener('click', () => {
    logCurrentDispatch();
  });
  rootEl.querySelector('#hh-cover-mailto-link')?.addEventListener('click', () => {
    logCurrentDispatch();
  });

  rootEl.querySelector('#hh-cover-copy-vle-btn')?.addEventListener('click', async () => {
    const vle = buildVlePosts();
    const ok = await copyRichOrPlain(vle.html, vle.plain, vleMode);
    if (ok) {
      logCurrentDispatch();
      showShareToast(
        vleMode === 'rich' ? 'Pupil VLE post (rich links) copied!' : 'Pupil VLE post (plain text) copied!',
      );
    }
  });

  rootEl.querySelector('#hh-cover-print-sheets-btn')?.addEventListener('click', () => {
    logCurrentDispatch();
    openPrintableDeskSheets();
  });

  // Timetable dialog load-into-today button
  rootEl.querySelector('#hh-cover-tt-load-now')?.addEventListener('click', () => {
    const dlg = rootEl.querySelector('#hh-cover-timetable-dialog');
    const wk = store.timetable.twoWeek ? coverState.week : 'Week A';
    const slots = WEEKDAYS.includes(weekday) ? store.timetable.days[wk]?.[weekday] || [] : [];
    if (slots.length > 0) {
      const roster = getMergedCoverRoster();
      coverState.periods = slots.map((s) => {
        const matched = roster.find(
          (c) => s.className && c.name.toLowerCase() === s.className.trim().toLowerCase(),
        );
        return createPeriodItem({
          period: s.period || 'Period 1',
          className: s.className || '',
          room: s.room || '',
          mode: s.mode || 'workbook',
          unitId: matched?.unitId || 'edexcel_medicine',
          lessonIndex: Number.isFinite(matched?.lessonIndex) ? matched.lessonIndex : 0,
        });
      });
    }
    if (dlg?.open) dlg.close();
    renderStudioDom();
  });
}

export async function renderCoverStudioView(container, options = {}) {
  const target =
    container || document.getElementById('main-content') || document.getElementById('content-area');
  if (!target) return;

  studioContainer = target;
  studioOptions = options || {};

  if (!hasVerifiedStaffSession()) {
    target.innerHTML = renderPasskeyGateHtml();
    const form = target.querySelector('#hh-cover-passkey-form');
    form?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const inp = target.querySelector('#hh-cover-passkey-input');
      const errEl = target.querySelector('#hh-cover-passkey-error');
      const btn = target.querySelector('#hh-cover-unlock-btn');
      const key = String(inp?.value || '').trim();
      if (!key) return;
      if (btn) btn.disabled = true;
      if (errEl) errEl.style.display = 'none';
      const result = await verifyStaffPasskeyAsync(key, { persist: true });
      if (result?.ok) {
        document.body?.classList.add('staff-mode-active', 'hh-staff-verified');
        window.syncVerifiedStaffUi?.();
        await renderCoverStudioView(studioContainer, studioOptions);
      } else {
        if (btn) btn.disabled = false;
        if (errEl) {
          errEl.textContent = result?.error || 'Incorrect Staff Passkey. Please try again.';
          errEl.style.display = 'block';
        }
      }
    });
    return;
  }

  await ensureDbIndexLoaded();
  const store = loadStore();

  const hasExplicitSeed = Boolean(options?.unitId || typeof options?.lessonIndex === 'number');
  if (!coverState || hasExplicitSeed) {
    const seedUnit = resolveCanonicalUnitId(
      options?.unitId || state?.selectedUnitId || 'edexcel_medicine',
    );
    const seedLesson = typeof options?.lessonIndex === 'number' && options.lessonIndex >= 0
      ? options.lessonIndex
      : 0;
    coverState = {
      dateIso: coverState?.dateIso || getSmartDefaultIsoDate(),
      week: coverState?.week || 'Week A',
      store,
      periods: [
        createPeriodItem({
          period: 'Period 1',
          unitId: seedUnit,
          lessonIndex: seedLesson,
        }),
      ],
    };
  } else {
    coverState.store = store;
  }

  renderStudioDom();
}

export function openCoverStudio(opts = {}) {
  if (typeof window !== 'undefined' && typeof window.switchView === 'function') {
    window.switchView('cover-studio', null, false, opts || {});
  }
}

if (typeof window !== 'undefined') {
  window.openCoverStudio = openCoverStudio;
  window.openEmergencyCoverModal = (unitId) =>
    openCoverStudio(unitId ? { unitId } : {});
}
