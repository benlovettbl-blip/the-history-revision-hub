#!/usr/bin/env node
/**
 * One-time schema migration: retires legacy `mode: "cameo_intro"` across
 * `public/data/source_tours/*.json` and strips dead `heroCameo` / `cameoAlt`
 * fields from `src/data/iconic_lesson_visuals.js`.
 *
 * Re-tagging rules (zero R2 MP3 renames, $0.00 TTS):
 *   1. Matches a Key Individual (by portrait image or whole-word name/alias) -> `mode: "portrait_audio"`
 *   2. Matches an exact Layer 2 plate or Layer 3 source image in its lesson  -> `mode: "source_tour"`
 *   3. Unmatched / dormant orphan                                            -> `mode: "archived_cameo"`
 *
 * Usage:
 *   node scripts/migrate_cameo_schema.mjs --dry-run
 *   node scripts/migrate_cameo_schema.mjs
 */

import fs from 'fs';
import path from 'path';
import vm from 'vm';

const ROOT = process.cwd();
const DRY_RUN = process.argv.includes('--dry-run');
const TOUR_DIR = path.join(ROOT, 'public', 'data', 'source_tours');
const DATA_DIR = path.join(ROOT, 'data');
const UNITS_DIR = path.join(ROOT, 'public', 'units');
const ICONIC_PATH = path.join(ROOT, 'src', 'data', 'iconic_lesson_visuals.js');

function normBase(p) {
  return String(p || '')
    .split('?')[0]
    .split('#')[0]
    .trim()
    .toLowerCase()
    .split('/')
    .pop() || '';
}

function matchesWholePersonName(haystack, needle) {
  if (!haystack || !needle) return false;
  const escRx = needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?:^|[^a-z0-9])${escRx}(?=$|[^a-z0-9])`, 'i').test(haystack);
}

function loadUnitData(unitId) {
  const jsonPath = path.join(DATA_DIR, `${unitId}.json`);
  if (fs.existsSync(jsonPath)) {
    return JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  }
  const jsPath = path.join(UNITS_DIR, unitId, 'data.js');
  if (fs.existsSync(jsPath)) {
    const code = fs.readFileSync(jsPath, 'utf8');
    const sandbox = { window: {} };
    vm.createContext(sandbox);
    vm.runInContext(code, sandbox);
    return sandbox.window.UNIT_DATA || sandbox.window.unitData || {};
  }
  return {};
}

function collectLessonMedia(unitId, lesson, idx) {
  const lid = lesson.id || `lesson_${idx + 1}`;
  const media = []; // { base, slotId }
  const add = (img, slotId) => {
    const base = normBase(img);
    if (base) media.push({ base, slotId });
  };

  (Array.isArray(lesson.narrative_blocks) ? lesson.narrative_blocks : []).forEach((b, bi) => {
    if (!b) return;
    const plateSlot = `${unitId}_${lid}_plate_${bi + 1}`;
    if (b.image) add(b.image, plateSlot);
    if (Array.isArray(b.images)) {
      b.images.forEach((im) => im && add(im.src || im.image || im, plateSlot));
    }
    if (b.stage_hook_map) {
      add(b.stage_hook_map.image || b.stage_hook_map.src || b.stage_hook_map.image_url, plateSlot);
    }
    if (b.slide_compare) {
      add(b.slide_compare.before?.image || b.slide_compare.before?.src || b.slide_compare.before_image, plateSlot);
      add(b.slide_compare.after?.image || b.slide_compare.after?.src || b.slide_compare.after_image, plateSlot);
    }
    if (Array.isArray(b.sources)) {
      b.sources.forEach((s) => {
        if (!s) return;
        const sid = s.id || plateSlot;
        add(s.image || s.src || s.source || s.obverse_image, sid);
        add(s.perspective_pair?.side_a?.image || s.perspective_pair?.side_a?.src, sid);
        add(s.perspective_pair?.side_b?.image || s.perspective_pair?.side_b?.src, sid);
      });
    }
    if (b.source) {
      const sid = b.source.id || plateSlot;
      add(b.source.image || b.source.src || b.source.source || b.source.obverse_image, sid);
      add(b.source.perspective_pair?.side_a?.image || b.source.perspective_pair?.side_a?.src, sid);
      add(b.source.perspective_pair?.side_b?.image || b.source.perspective_pair?.side_b?.src, sid);
    }
  });

  (Array.isArray(lesson.sources) ? lesson.sources : []).forEach((s) => {
    if (!s) return;
    const sid = s.id || '';
    add(s.image || s.src || s.source || s.obverse_image, sid);
    add(s.perspective_pair?.side_a?.image || s.perspective_pair?.side_a?.src, sid);
    add(s.perspective_pair?.side_b?.image || s.perspective_pair?.side_b?.src, sid);
  });

  return { lid, media };
}

function matchesAnyKeyIndividual(tour, people) {
  if (!people.length) return false;
  const tourBase = normBase(tour.image);
  const hay = `${tour.shortTitle || ''} ${tour.title || ''}`;

  for (const person of people) {
    if (!person || typeof person !== 'object') continue;
    const pImg = normBase(person.image_url || person.image || '');
    if (pImg && tourBase && (tourBase === pImg || tourBase.includes(pImg) || pImg.includes(tourBase))) {
      return true;
    }
    const rawNames = [
      person.name,
      ...(Array.isArray(person.aliases) ? person.aliases : []),
    ]
      .map((n) =>
        String(n || '')
          .replace(/\s*\([^)]*\)\s*/g, ' ')
          .trim()
          .toLowerCase(),
      )
      .filter((n) => n.length >= 4);

    if (rawNames.some((n) => matchesWholePersonName(hay, n))) {
      return true;
    }
  }
  return false;
}

const stats = {
  filesScanned: 0,
  filesModified: 0,
  totalCameosFound: 0,
  toPortraitAudio: 0,
  toSourceTour: 0,
  toArchivedCameo: 0,
  iconicLinesRemoved: 0,
};

const tourFiles = fs.readdirSync(TOUR_DIR).filter((f) => f.endsWith('.json')).sort();

for (const file of tourFiles) {
  stats.filesScanned++;
  const unitId = file.replace(/\.json$/, '');
  const fullPath = path.join(TOUR_DIR, file);
  const doc = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
  const toursObj = doc.tours || {};
  const entries = Object.entries(toursObj);
  const hasCameo = entries.some(([, t]) => t && t.mode === 'cameo_intro');
  if (!hasCameo) continue;

  const unitData = loadUnitData(unitId);
  const people = [
    ...(Array.isArray(unitData.key_individuals) ? unitData.key_individuals : []),
    ...(Array.isArray(unitData.key_figures) ? unitData.key_figures : []),
    ...(Array.isArray(unitData.key_organisations) ? unitData.key_organisations : []),
  ];
  const lessonMediaMap = new Map(); // lid -> media[]
  (Array.isArray(unitData.lessons) ? unitData.lessons : []).forEach((lesson, idx) => {
    const { lid, media } = collectLessonMedia(unitId, lesson, idx);
    lessonMediaMap.set(lid.toLowerCase(), media);
  });

  const existingSourceTourBases = new Set();
  const existingSourceTourSlots = new Set();
  for (const [, t] of entries) {
    if (!t || t.mode !== 'source_tour') continue;
    const b = normBase(t.image);
    if (b) existingSourceTourBases.add(b);
    (t.matchSourceIds || []).forEach((id) => existingSourceTourSlots.add(String(id).toLowerCase()));
  }

  let fileChanged = false;
  for (const [, tour] of entries) {
    if (!tour || tour.mode !== 'cameo_intro') continue;
    stats.totalCameosFound++;
    fileChanged = true;

    const tourBase = normBase(tour.image);
    // Find owning lesson from matchSourceIds (<unitId>_<lid>_cameo)
    let matchedMediaEntry = null;
    const cameoSlotPrefix = `${unitId}_`.toLowerCase();
    for (const sid of (tour.matchSourceIds || [])) {
      const low = String(sid || '').toLowerCase();
      if (low.startsWith(cameoSlotPrefix) && low.endsWith('_cameo')) {
        const lid = low.slice(cameoSlotPrefix.length, -'_cameo'.length);
        const mediaList = lessonMediaMap.get(lid) || [];
        const hit = mediaList.find((m) => m.base === tourBase);
        if (hit) {
          matchedMediaEntry = hit;
          break;
        }
      }
    }

    if (matchesAnyKeyIndividual(tour, people)) {
      tour.mode = 'portrait_audio';
      stats.toPortraitAudio++;
    } else if (matchedMediaEntry && !existingSourceTourBases.has(tourBase)) {
      tour.mode = 'source_tour';
      if (!Array.isArray(tour.matchImageSubstrings)) tour.matchImageSubstrings = [];
      if (tourBase && !tour.matchImageSubstrings.some((s) => String(s).toLowerCase() === tourBase)) {
        tour.matchImageSubstrings.push(tourBase);
      }
      if (
        matchedMediaEntry.slotId &&
        !existingSourceTourSlots.has(matchedMediaEntry.slotId.toLowerCase())
      ) {
        if (!Array.isArray(tour.matchSourceIds)) tour.matchSourceIds = [];
        if (!tour.matchSourceIds.some((id) => String(id).toLowerCase() === matchedMediaEntry.slotId.toLowerCase())) {
          tour.matchSourceIds.push(matchedMediaEntry.slotId);
        }
        existingSourceTourSlots.add(matchedMediaEntry.slotId.toLowerCase());
      }
      existingSourceTourBases.add(tourBase);
      stats.toSourceTour++;
    } else {
      tour.mode = 'archived_cameo';
      stats.toArchivedCameo++;
    }
  }

  if (fileChanged) {
    stats.filesModified++;
    if (!DRY_RUN) {
      fs.writeFileSync(fullPath, `${JSON.stringify(doc, null, 2)}\n`, 'utf8');
    }
  }
}

// Strip dead heroCameo / cameoAlt properties from src/data/iconic_lesson_visuals.js
if (fs.existsSync(ICONIC_PATH)) {
  const rawIconic = fs.readFileSync(ICONIC_PATH, 'utf8');
  const lines = rawIconic.split(/\r?\n/);
  const filtered = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^\s*(?:heroCameo|cameoAlt)\s*:/.test(line)) {
      stats.iconicLinesRemoved++;
      continue;
    }
    filtered.push(line);
  }
  const updatedIconic = filtered
    .join('\n')
    .replace(
      'and key portrait-led lessons (`heroCameo`)',
      '(Hero Banners & Unit Cards only; legacy `heroCameo` retired)',
    );
  if (!DRY_RUN && updatedIconic !== rawIconic) {
    fs.writeFileSync(ICONIC_PATH, updatedIconic, 'utf8');
  }
}

console.log(DRY_RUN ? '=== DRY RUN ===' : '=== MIGRATION APPLIED ===');
console.log(JSON.stringify(stats, null, 2));
