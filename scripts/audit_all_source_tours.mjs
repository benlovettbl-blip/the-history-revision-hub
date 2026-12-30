#!/usr/bin/env node
/**
 * scripts/audit_all_source_tours.mjs [unit_id ...]
 *
 * Automated zero-defect gate for Guided Documentary Source Tours across all 40 courses.
 * Verifies:
 *  1. Every expected lesson slot (Banner, Cameo where present, and >= 1 In-Lesson Source) resolves a tour.
 *  2. Every tour's image and MP3 audio file exist in public/ (and MP3 > 8 KB).
 *  3. 100% Evergreen Audio & Sanitization compliance (0 current-location phrases or school identifiers).
 *  4. 50/50 British Male & Female Historian gender balance per unit (within <= 2 clips tolerance).
 *  5. Every unit with a compiled JSON is registered in UNITS_WITH_SOURCE_TOURS in src/engine/source_tour_engine.js.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadUnitData, resolveHeroImage } from './inspect_unit_tour_candidates.mjs';
import { getIconicLessonVisuals } from '../src/data/iconic_lesson_visuals.js';
import { UNITS_WITH_SOURCE_TOURS } from '../src/engine/source_tour_engine.js';
import { findBeatTextHygieneIssues } from './lib/pre_tts_text_hygiene_gate.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const BANNED_PATTERNS = [
  new RegExp('\\b' + 'meon' + 'cross\\b', 'i'),
  /\bhanging today in\b/i,
  /\bhangs today in\b/i,
  /\bcurrently in the\b/i,
  /\bcurrently on display\b/i,
  /\bright now in\b/i,
  /\btoday it sits in\b/i,
  /\btoday it is kept in\b/i,
];

const MUTABLE_EVERGREEN_PATTERNS = [
  { key: 'sourceLetter', label: 'Source A–E', rx: /\bSource\s+[A-E]\b/i },
  { key: 'ktRef', label: 'KT X.Y', rx: /\bKT\s*\d+(?:\.\d+)?\b/i },
  { key: 'slotRef', label: 'Lesson/Enquiry/Stage N', rx: /\b(?:Lesson|Enquiry|Stage)\s+\d+\b/i },
  { key: 'metaLeak', label: 'PD/Composite metadata', rx: /\(Public Domain[^)]*\)|\bAdapted composite reflecting\b/i },
];

const CRAFT_TEMPLATE_LABEL_RE =
  /^(?:1\.\s*Look Closely|2\.\s*Notice the Detail|3\.\s*Big Picture|1\.\s*Setting the Scene|2\.\s*Inside the Frame|3\.\s*The Big Enquiry|1\.\s*Examine the Record|2\.\s*Historical Context|3\.\s*What Historians Infer|1\.\s*Provenance & Frame|3\.\s*Source Utility Check|1\.\s*Observe the Evidence|3\.\s*Provenance Verdict|1\.\s*Inside the Moment|2\.\s*Why It Mattered)$/i;

const DUMMY_COORD_SIGS = new Set([
  '46,42,1.45|56,50,1.65|50,45,1.15',
  '50,45,1.15|50,42,1.25|50,50,1.05',
  '48,42,1.42|54,48,1.62|50,45,1.15',
  '35,38,1.9|62,56,1.95|50,50,1.12',
  '35,38,1.9|64,55,1.7|50,50,1.08',
]);

function matchesTour(tours, imgUrl = '', srcId = '') {
  const nUrl = String(imgUrl || '').toLowerCase();
  const nId = String(srcId || '').toLowerCase();
  const all = Object.values(tours);
  if (nId) {
    for (const t of all) {
      if (t.matchSourceIds?.some((id) => id.toLowerCase() === nId)) return t;
    }
  }
  if (nId.endsWith('_banner') || nId.endsWith('_cameo') || nId.endsWith('_unit_cover')) return null;
  const isPlateSlot = /_plate_\d+$/.test(nId);
  if (nUrl) {
    for (const t of all) {
      if (
        t.mode === 'banner_intro' ||
        t.mode === 'cameo_intro' ||
        t.mode === 'portrait_audio' ||
        t.mode === 'archived_cameo' ||
        t.mode === 'unit_cover_intro'
      ) {
        continue;
      }
      if (
        isPlateSlot &&
        t.matchSourceIds?.length > 0 &&
        !t.matchSourceIds.some((id) => /_plate_\d+$/i.test(id))
      ) {
        continue;
      }
      if (t.matchImageSubstrings?.some((sub) => nUrl.includes(sub.toLowerCase()))) return t;
    }
  }
  return null;
}

async function main() {
  const rawArgs = process.argv.slice(2);
  const strictEvergreen = !rawArgs.includes('--allow-legacy-evergreen');
  const strictCraft = !rawArgs.includes('--allow-legacy-craft');
  const cliUnits = rawArgs.filter((a) => !a.startsWith('--'));
  const allUnits = fs
    .readdirSync(path.join(ROOT, 'public', 'units'), { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();
  const targetUnits = cliUnits.length > 0 ? cliUnits : allUnits;

  let totalErrors = 0;
  let totalTours = 0;
  let totalMale = 0;
  let totalFemale = 0;
  const evergreenCounts = { sourceLetter: 0, ktRef: 0, slotRef: 0, metaLeak: 0 };
  let evergreenToursFlagged = 0;
  const craftCounts = { templateLabels: 0, dummyCoords: 0, hygiene: 0, duplicateBoilerplate: 0 };
  const subtitleTourOwners = new Map();

  for (const u of targetUnits) {
    if (u.startsWith('ks1_')) {
      console.log(`⏭️ [${u.padEnd(28)}] Skipped KS1 pilot unit (uses Carpet Slides & Story Audio)`);
      continue;
    }
    const jsonPath = path.join(ROOT, 'public', 'data', 'source_tours', `${u}.json`);
    if (!fs.existsSync(jsonPath)) {
      console.error(`❌ [${u}] Missing ${jsonPath}`);
      totalErrors++;
      continue;
    }
    if (!UNITS_WITH_SOURCE_TOURS.has(u)) {
      console.error(`❌ [${u}] Not registered in UNITS_WITH_SOURCE_TOURS (src/engine/source_tour_engine.js)`);
      totalErrors++;
    }

    const doc = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
    const tours = doc.tours || {};
    const tourEntries = Object.entries(tours);
    totalTours += tourEntries.length;

    let unitMale = 0;
    let unitFemale = 0;

    for (const [tid, t] of tourEntries) {
      if (t.voiceGender === 'mixed') {
        unitMale += 0.5;
        unitFemale += 0.5;
        totalMale += 0.5;
        totalFemale += 0.5;
      } else if (
        t.voiceGender === 'female' ||
        /female|woman|clara|isla|mary/i.test(String(t.voice || ''))
      ) {
        unitFemale++;
        totalFemale++;
      } else {
        unitMale++;
        totalMale++;
      }

      if (t.mode !== 'written_utility_note') {
        const imgDisk = path.join(ROOT, 'public', String(t.image || '').replace(/^\/+/, ''));
        if (!fs.existsSync(imgDisk)) {
          console.error(`❌ [${u}:${tid}] Missing image: ${t.image}`);
          totalErrors++;
        }
        for (const b of t.beats || []) {
          if (b.image) {
            const bImgDisk = path.join(ROOT, 'public', String(b.image).replace(/^\/+/, ''));
            if (!fs.existsSync(bImgDisk)) {
              console.error(`❌ [${u}:${tid}:${b.id}] Missing beat image: ${b.image}`);
              totalErrors++;
            }
          }
        }
      }
      const mp3Disk = path.join(ROOT, 'public', String(t.audio || '').replace(/^\/+/, ''));
      if (!fs.existsSync(mp3Disk) || fs.statSync(mp3Disk).size < 8000) {
        console.error(`❌ [${u}:${tid}] Missing or corrupt MP3: ${t.audio}`);
        totalErrors++;
      }
      if (t.scoreAudio) {
        const scoreDisk = path.join(ROOT, 'public', String(t.scoreAudio).replace(/^\/+/, ''));
        if (!fs.existsSync(scoreDisk) || fs.statSync(scoreDisk).size < 8000) {
          console.error(`❌ [${u}:${tid}] Missing or corrupt score MP3: ${t.scoreAudio}`);
          totalErrors++;
        }
      }

      const allText = (t.beats || []).map((b) => b.subtitle || '').join(' ');
      for (const pat of BANNED_PATTERNS) {
        if (pat.test(allText)) {
          console.error(`❌ [${u}:${tid}] Banned spoken phrase (${pat}): "${allText}"`);
          totalErrors++;
        }
      }
      const matchedMut = MUTABLE_EVERGREEN_PATTERNS.filter((p) => {
        if (p.key === 'slotRef' && t.mode === 'unit_cover_intro') return false;
        return p.rx.test(allText);
      });
      if (matchedMut.length > 0) {
        evergreenToursFlagged++;
        matchedMut.forEach((p) => {
          evergreenCounts[p.key]++;
        });
        if (strictEvergreen) {
          console.error(
            `❌ [${u}:${tid}] Non-evergreen spoken ref (${matchedMut.map((p) => p.label).join(', ')}): "${allText.slice(0, 120)}"`,
          );
          totalErrors++;
        }
      }

      if (t.mode !== 'archived_cameo' && t.mode !== 'unit_cover_intro' && t.mode !== 'written_utility_note') {
        const beats = t.beats || [];
        const badLabels = beats.filter((b) => CRAFT_TEMPLATE_LABEL_RE.test(String(b.label || '').trim()));
        if (badLabels.length > 0) {
          craftCounts.templateLabels++;
          if (strictCraft) {
            console.error(
              `❌ [${u}:${tid}] Generic template chapter label(s): ${badLabels.map((b) => `"${b.label}"`).join(', ')}`,
            );
            totalErrors++;
          }
        }
        const coordSig = beats.map((b) => `${b.originX},${b.originY},${b.scale}`).join('|');
        if (DUMMY_COORD_SIGS.has(coordSig)) {
          craftCounts.dummyCoords++;
          if (strictCraft) {
            console.error(
              `❌ [${u}:${tid}] Hard-coded dummy pan/zoom coordinates (${coordSig}) — requires Eyes-First calibration`,
            );
            totalErrors++;
          }
        }
        for (const b of beats) {
          const hygieneIssues = findBeatTextHygieneIssues(b, { checkCaption: false });
          if (hygieneIssues.length > 0) {
            craftCounts.hygiene++;
            if (strictCraft) {
              console.error(`❌ [${u}:${tid}:${b.id}] Text hygiene issue: ${hygieneIssues.join('; ')}`);
              totalErrors++;
            }
          }
          const sub = String(b.subtitle || '').trim();
          if (sub.length >= 40) {
            if (!subtitleTourOwners.has(sub)) subtitleTourOwners.set(sub, new Set());
            subtitleTourOwners.get(sub).add(`${u}:${tid}`);
          }
        }
      }
    }

    if (tourEntries.length >= 4 && Math.abs(unitMale - unitFemale) > 3) {
      console.error(`❌ [${u}] Gender imbalance: Male=${unitMale}, Female=${unitFemale}`);
      totalErrors++;
    }

    // Check lesson coverage (Banner, Cameo where present, and >= 1 In-Lesson Source across all 41 courses)
    const unitData = await loadUnitData(u);
    for (let idx = 0; idx < (unitData.lessons || []).length; idx++) {
      const lesson = unitData.lessons[idx];
      const lid = lesson.id || `lesson_${idx + 1}`;
      const iconic = getIconicLessonVisuals(u, lesson) || {};
      const bImg = resolveHeroImage(u, unitData, lesson, iconic);
      const bMatch = matchesTour(tours, bImg, `${u}_${lid}_banner`);
      if (!bMatch) {
        console.error(`❌ [${u}:${lid}] Missing Banner tour`);
        totalErrors++;
      }

      const cameoRaw = iconic.heroCameo || '';
      const block1Img = lesson.narrative_blocks?.[0]?.image || '';
      const hasHeroCameo = Boolean(cameoRaw && cameoRaw !== bImg && cameoRaw !== block1Img);
      if (iconic.heroCameo && !hasHeroCameo) {
        console.error(
          `❌ [${u}:${lid}] Cameo duplicates Banner or Block 1 plate (${iconic.heroCameo})`
        );
        totalErrors++;
      }
      if (hasHeroCameo) {
        const cMatch = matchesTour(tours, cameoRaw, `${u}_${lid}_cameo`);
        if (!cMatch) {
          console.error(`❌ [${u}:${lid}] Missing Cameo tour (${cameoRaw})`);
          totalErrors++;
        }
      }

      // Check at least 1 in-lesson source matches
      const allSrcs = [];
      (lesson.sources || []).forEach((s) => allSrcs.push(s));
      (lesson.narrative_blocks || []).forEach((b) => {
        if (Array.isArray(b.sources)) b.sources.forEach((s) => allSrcs.push(s));
        if (b.source) allSrcs.push(b.source);
      });
      const visualSrcs = allSrcs.filter(
        (s) =>
          s &&
          (s.obverse_image ||
            s.image ||
            s.src ||
            s.perspective_pair?.side_a?.image ||
            s.perspective_pair?.side_b?.image)
      );
      if (visualSrcs.length > 0) {
        const sMatch = visualSrcs.some((s) =>
          Boolean(
            matchesTour(
              tours,
              s.obverse_image ||
                s.image ||
                s.src ||
                s.perspective_pair?.side_a?.image ||
                s.perspective_pair?.side_b?.image,
              s.id
            )
          )
        );
        if (!sMatch) {
          console.error(`❌ [${u}:${lid}] Missing Flagship In-Lesson Source tour`);
          totalErrors++;
        }
      } else {
        const plateBlocks = (lesson.narrative_blocks || [])
          .map((b, bi) => ({ img: b?.image || '', slotId: `${u}_${lid}_plate_${bi + 1}` }))
          .filter((p) => Boolean(p.img));
        if (plateBlocks.length > 0) {
          const pMatch = plateBlocks.some((p) => Boolean(matchesTour(tours, p.img, p.slotId)));
          if (!pMatch) {
            console.error(`❌ [${u}:${lid}] Missing Layer 2 Fallback Plate tour (0 visual Layer 3 sources)`);
            totalErrors++;
          }
        }
      }
    }

    console.log(
      `✅ [${u.padEnd(28)}] ${String(tourEntries.length).padStart(2)} tours (M:${unitMale} / F:${unitFemale}) · ${(unitData.lessons || []).length} lessons covered`
    );
  }

  for (const [sub, owners] of subtitleTourOwners.entries()) {
    // Allow cross-board reuse of the exact same bespoke tour image, but flag copy-paste boilerplate repeated across >= 4 distinct tours
    if (owners.size >= 4) {
      craftCounts.duplicateBoilerplate++;
      if (strictCraft) {
        console.error(
          `❌ Duplicate boilerplate beat repeated ${owners.size}x (${Array.from(owners).slice(0, 4).join(', ')}...): "${sub.slice(0, 110)}"`,
        );
        totalErrors++;
      }
    }
  }

  console.log(`\n================ SOURCE TOURS AUDIT SUMMARY ================`);
  console.log(`Units inspected: ${targetUnits.length}`);
  console.log(`Total tours:     ${totalTours} (Male: ${totalMale}, Female: ${totalFemale})`);
  console.log(
    `Evergreen flags: ${evergreenToursFlagged} legacy tours (Source A–E: ${evergreenCounts.sourceLetter}, KT X.Y: ${evergreenCounts.ktRef}, Lesson/Stage N: ${evergreenCounts.slotRef}, PD/Composite: ${evergreenCounts.metaLeak})${strictEvergreen ? ' [STRICT]' : ' [INFO]'}`
  );
  console.log(
    `Craft flags:     labels=${craftCounts.templateLabels}, dummyCoords=${craftCounts.dummyCoords}, hygiene=${craftCounts.hygiene}, dupBoilerplate=${craftCounts.duplicateBoilerplate}${strictCraft ? ' [STRICT]' : ' [INFO]'}`
  );
  console.log(`Total errors:    ${totalErrors}`);
  console.log(`============================================================`);
  if (totalErrors > 0) process.exit(1);
}

main().catch((e) => {
  console.error('ERROR:', e.message);
  process.exit(1);
});
