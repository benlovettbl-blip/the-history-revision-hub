#!/usr/bin/env node
/**
 * scripts/sync_all_lesson_worksheets.cjs
 *
 * Single-Source-of-Truth Per-Lesson Worksheet PDF Synchronizer
 * ------------------------------------------------------------
 * Slices exact per-lesson printable PDFs directly out of every unit's compiled
 * Pupil Workbook(s), keeping all 504 individual lesson worksheets 100% tied to
 * their master workbooks.
 *
 * Usage:
 *   node scripts/sync_all_lesson_worksheets.cjs --all          # Sync all 49 units
 *   node scripts/sync_all_lesson_worksheets.cjs <unit_id>      # Sync a single unit (fast)
 *   node scripts/sync_all_lesson_worksheets.cjs --all --force  # Force re-slice even if up-to-date
 */

const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { execSync } = require('child_process');
const { PDFDocument } = require('pdf-lib');

const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT_DIR, 'data');
const UNITS_DIR = path.join(ROOT_DIR, 'units');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const PDFS_DIR = path.join(PUBLIC_DIR, 'pdfs');
const PAGE_MAP_PATH = path.join(ROOT_DIR, 'src', 'engine', 'workbook_page_map.js');

/**
 * Canonical fallback definitions for units not yet explicitly seeded in WORKBOOK_PAGE_MAP.
 * Verified directly against compiled HTML/PDF page budgets.
 */
function buildCanonicalUnitMap(unitId, lessons) {
  const map = {};

  if (unitId === 'aqa_conflict_ww1') {
    lessons.forEach((l, idx) => {
      const start = 2 + idx * 2;
      map[l.id || `lesson_${idx + 1}`] = {
        page: start,
        endPage: start + 1,
        spread: `pp. ${start}–${start + 1}`,
        booklet: 'Conflict & Tension: First World War Workbook (32p)',
        unitId,
        lessonIndex: idx,
      };
    });
    return map;
  }

  if (unitId === 'aqa_conflict_asia') {
    lessons.forEach((l, idx) => {
      const start = 2 + idx * 2;
      map[l.id || `lesson_${idx + 1}`] = {
        page: start,
        endPage: start + 1,
        spread: `pp. ${start}–${start + 1}`,
        booklet: 'Conflict & Tension in Asia Workbook (32p)',
        unitId,
        lessonIndex: idx,
      };
    });
    return map;
  }

  if (unitId === 'aqa_conflict_interwar') {
    lessons.forEach((l, idx) => {
      const start = 2 + idx * 2;
      map[l.id || `lesson_${idx + 1}`] = {
        page: start,
        endPage: start + 1,
        spread: `pp. ${start}–${start + 1}`,
        booklet: 'Conflict & Tension Inter-War Workbook (32p)',
        unitId,
        lessonIndex: idx,
      };
    });
    return map;
  }

  if (unitId === 'cie_20c_core' || unitId === 'cie_germany' || unitId === 'cie_russia' || unitId === 'cie_usa' || unitId === 'cie_ww1') {
    const labelMap = {
      cie_20c_core: 'Cambridge 0470 20th Century Core Workbook (32p)',
      cie_germany: 'Cambridge 0470 Germany 1918–45 Workbook (32p)',
      cie_russia: 'Cambridge 0470 Russia 1905–41 Workbook (32p)',
      cie_usa: 'Cambridge 0470 The USA 1919–41 Workbook (32p)',
      cie_ww1: 'Cambridge 0470 The First World War 1914–18 Workbook (32p)',
    };
    lessons.forEach((l, idx) => {
      const start = 2 + idx * 2;
      map[l.id || `lesson_${idx + 1}`] = {
        page: start,
        endPage: start + 1,
        spread: `pp. ${start}–${start + 1}`,
        booklet: labelMap[unitId],
        unitId,
        lessonIndex: idx,
      };
    });
    return map;
  }

  if (unitId === 'aqa_germany') {
    lessons.forEach((l, idx) => {
      const start = 2 + idx * 2;
      map[l.id || `lesson_${idx + 1}`] = {
        page: start,
        endPage: start + 1,
        spread: `pp. ${start}–${start + 1}`,
        booklet: 'Germany 1890–1945 Workbook (32p)',
        unitId,
        lessonIndex: idx,
      };
    });
    return map;
  }

  if (unitId === 'aqa_elizabethan_england') {
    lessons.forEach((l, idx) => {
      const key = l.id || `lesson_${idx + 1}`;
      if (idx < 12) {
        const start = 2 + idx * 2;
        map[key] = {
          page: start,
          endPage: start + 1,
          spread: `pp. ${start}–${start + 1}`,
          booklet: 'Elizabethan England Workbook (32p)',
          unitId,
          lessonIndex: idx,
        };
      } else {
        map[key] = {
          page: 1,
          endPage: 8,
          spread: 'pp. 1–8',
          booklet: '3 × 8p Historic Environment Site Packs (2027 · 2028 · 2029)',
          unitId,
          lessonIndex: idx,
        };
      }
    });
    return map;
  }

  if (unitId === 'aqa_power_people') {
    // 4 Era 16p workbooks (Part 1..Part 4): pp. 2-3 Spec & Atlas, lessons on pp. 4-5, 6-7, 8-9, 10-11
    const eraLabels = [
      'Part 1 Booklet — Challenging Authority & Feudalism (16p)',
      'Part 2 Booklet — Challenging Royal Authority (16p)',
      'Part 3 Booklet — Reform and Reformers (16p)',
      'Part 4 Booklet — Equality and Rights (16p)',
    ];
    lessons.forEach((l, idx) => {
      const eraIdx = Math.floor(idx / 4);
      const localIdx = idx % 4;
      const start = 4 + localIdx * 2;
      map[l.id || `lesson_${idx + 1}`] = {
        page: start,
        endPage: start + 1,
        spread: `pp. ${start}–${start + 1}`,
        booklet: eraLabels[eraIdx] || `Part ${eraIdx + 1} Booklet (16p)`,
        unitId,
        lessonIndex: idx,
      };
    });
    return map;
  }
  if (unitId === 'aqa_migration_empires') {
    // 4 Era 16p workbooks (Part 1..Part 4): pp. 2-3 Spec & Atlas, lessons on pp. 4-5, 6-7, 8-9, 10-11
    const eraLabels = [
      'Part 1: Conquered and Conquerors (16p Workbook)',
      'Part 2: Looking West (16p Workbook)',
      'Part 3: Expansion and Empire (16p Workbook)',
      'Part 4: Britain in the 20th Century (16p Workbook)',
    ];
    lessons.forEach((l, idx) => {
      const eraIdx = Math.floor(idx / 4);
      const localIdx = idx % 4;
      const start = 4 + localIdx * 2;
      map[l.id || `lesson_${idx + 1}`] = {
        page: start,
        endPage: start + 1,
        spread: `pp. ${start}–${start + 1}`,
        booklet: eraLabels[eraIdx] || `Part ${eraIdx + 1} Workbook (16p)`,
        unitPdf: `/pdfs/aqa_migration_empires_pupil_workbook_part${eraIdx + 1}.pdf`,
        unitId,
        lessonIndex: idx,
      };
    });
    return map;
  }

  if (unitId === 'aqa_migration_empires') {
    // 4 Era 16p workbooks (Part 1..Part 4): pp. 2-3 Spec & Atlas, lessons on pp. 4-5, 6-7, 8-9, 10-11
    const eraLabels = [
      'Part 1: Conquered and Conquerors (16p Workbook)',
      'Part 2: Looking West (16p Workbook)',
      'Part 3: Expansion and Empire (16p Workbook)',
      'Part 4: Britain in the 20th Century (16p Workbook)',
    ];
    lessons.forEach((l, idx) => {
      const eraIdx = Math.floor(idx / 4);
      const localIdx = idx % 4;
      const start = 4 + localIdx * 2;
      map[l.id || `lesson_${idx + 1}`] = {
        page: start,
        endPage: start + 1,
        spread: `pp. ${start}–${start + 1}`,
        booklet: eraLabels[eraIdx] || `Part ${eraIdx + 1} Workbook (16p)`,
        unitPdf: `/pdfs/aqa_migration_empires_pupil_workbook_part${eraIdx + 1}.pdf`,
        unitId,
        lessonIndex: idx,
      };
    });
    return map;
  }

  if (unitId === 'aqa_health_people') {
    // 4 Era 16p workbooks (KT1..KT4): pp. 2-3 Master Revision Map, lessons on pp. 4-5, 6-7, 8-9, 10-11
    const eraLabels = [
      'Key Topic 1 Booklet — Medieval (16p)',
      'Key Topic 2 Booklet — Renaissance (16p)',
      'Key Topic 3 Booklet — 19th Century (16p)',
      'Key Topic 4 Booklet — Modern (16p)',
    ];
    lessons.forEach((l, idx) => {
      const eraIdx = Math.floor(idx / 4);
      const localIdx = idx % 4;
      const start = 4 + localIdx * 2;
      map[l.id || `lesson_${idx + 1}`] = {
        page: start,
        endPage: start + 1,
        spread: `pp. ${start}–${start + 1}`,
        booklet: eraLabels[eraIdx] || `Key Topic ${eraIdx + 1} Booklet (16p)`,
        unitId,
        lessonIndex: idx,
      };
    });
    return map;
  }

  if (
    ['ocr_alexander', 'ocr_cleopatra', 'ocr_foundations_of_rome', 'ocr_persian_empire'].includes(
      unitId,
    )
  ) {
    // 4 KT 12p workbooks (3 lessons each): L1 pp.2-3, L2 pp.4-5, Centrefold pp.6-7, L3 pp.8-9
    const localStarts = [2, 4, 8];
    lessons.forEach((l, idx) => {
      const ktNum = Math.floor(idx / 3) + 1;
      const localIdx = idx % 3;
      const start = localStarts[localIdx];
      map[l.id || `lesson_${ktNum}_${localIdx + 1}`] = {
        page: start,
        endPage: start + 1,
        spread: `pp. ${start}–${start + 1}`,
        booklet: `Key Topic ${ktNum} Booklet (12p)`,
        unitId,
        lessonIndex: idx,
      };
    });
    return map;
  }

  if (unitId === 'maos_china') {
    lessons.forEach((l, idx) => {
      const ktNum = Math.floor(idx / 4) + 1;
      const localIdx = idx % 4;
      const start = 4 + localIdx * 3;
      const end = start + 2;
      map[l.id || `lesson_${ktNum}_${localIdx + 1}`] = {
        page: start,
        endPage: end,
        spread: `pp. ${start}–${end}`,
        notesPages: `p. ${start}`,
        taskPage: start + 1,
        writingPage: end,
        taskSpread: `pp. ${start + 1}–${end}`,
        booklet: `Key Topic ${ktNum} Booklet (20p)`,
        unitId,
        lessonIndex: idx,
      };
    });
    return map;
  }

  return null;
}

function matchEditionPdf(wb, bookletLabel) {
  if (!wb) return null;
  if (!Array.isArray(wb.editions) || wb.editions.length === 0) {
    return wb.pdfUrl || null;
  }

  const label = String(bookletLabel || '').toLowerCase();
  const eds = wb.editions;

  const ktMatch = label.match(/key\s*topic\s*(\d)/i) || label.match(/part\s*(\d)/i);
  if (ktMatch) {
    const targetId = `kt${ktMatch[1]}`;
    const hit = eds.find((e) => String(e.id || '').toLowerCase() === targetId);
    if (hit && hit.pdfUrl) return hit.pdfUrl;
  }

  const keywordPairs = [
    ['medieval', (e) => String(e.id || '').toLowerCase().includes('medieval')],
    ['renaissance', (e) => String(e.id || '').toLowerCase().includes('renaissance')],
    ['early modern', (e) => String(e.id || '').toLowerCase().includes('early_modern')],
    [
      '18th',
      (e) => {
        const id = String(e.id || '').toLowerCase();
        return id.includes('18th') || id.includes('nineteenth');
      },
    ],
    [
      '19th',
      (e) => {
        const id = String(e.id || '').toLowerCase();
        return id.includes('18th') || id.includes('nineteenth');
      },
    ],
    ['industrial', (e) => String(e.id || '').toLowerCase().includes('nineteenth')],
    ['modern', (e) => String(e.id || '').toLowerCase().includes('modern')],
    ['western front', (e) => String(e.id || '').toLowerCase().includes('western_front')],
    ['notting hill', (e) => String(e.id || '').toLowerCase().includes('notting_hill')],
    ['london', (e) => String(e.id || '').toLowerCase().includes('london')],
    [
      'historic environment',
      (e) => {
        const id = String(e.id || '').toLowerCase();
        return id.startsWith('he_') || id.includes('historic');
      },
    ],
    [
      'whitechapel',
      (e) => {
        const id = String(e.id || '').toLowerCase();
        return id.includes('whitechapel') || id === 'kt5';
      },
    ],
  ];

  for (const [needle, matcher] of keywordPairs) {
    if (label.includes(needle)) {
      const hit = eds.find(matcher);
      if (hit && hit.pdfUrl) return hit.pdfUrl;
    }
  }

  const nonMaster = eds.find(
    (e) => e.pdfUrl && !String(e.id || '').toLowerCase().includes('master'),
  );
  return (nonMaster && nonMaster.pdfUrl) || (eds[0] && eds[0].pdfUrl) || null;
}

function findExistingKs2Worksheet(unitId, lessonIndex) {
  const unitPdfDir = path.join(PDFS_DIR, unitId);
  if (!fs.existsSync(unitPdfDir)) return null;
  const padded = String(lessonIndex + 1).padStart(2, '0');
  const files = fs.readdirSync(unitPdfDir);
  const hit = files.find((f) => f.startsWith(`lesson_${padded}_`) && f.endsWith('_worksheet.pdf'));
  if (!hit) return null;
  return `/pdfs/${unitId}/${hit}`;
}

function writeUpdatedPageMap(mapObj) {
  const raw = fs.readFileSync(PAGE_MAP_PATH, 'utf8');
  const exportStart = raw.indexOf('export const WORKBOOK_PAGE_MAP = ');
  const helperMarker = '\nexport function getWorkbookPageAnchor';
  const helperStart = raw.indexOf(helperMarker);
  if (exportStart === -1 || helperStart === -1) {
    throw new Error('Could not locate WORKBOOK_PAGE_MAP boundaries in workbook_page_map.js');
  }

  // Sort top-level unit keys alphabetically for clean diffs
  const sorted = {};
  for (const key of Object.keys(mapObj).sort()) {
    sorted[key] = mapObj[key];
  }

  const header = raw.slice(0, exportStart);
  const helpers = raw.slice(helperStart);
  const nextSource = `${header}export const WORKBOOK_PAGE_MAP = ${JSON.stringify(sorted, null, 2)};\n${helpers}`;
  fs.writeFileSync(PAGE_MAP_PATH, nextSource, 'utf8');
}

async function main() {
  const args = process.argv.slice(2);
  const force = args.includes('--force');
  const runAll = args.includes('--all') || args.filter((a) => !a.startsWith('--')).length === 0;
  const targetUnitsArg = args.filter((a) => !a.startsWith('--'));

  const { WORKBOOK_PAGE_MAP } = await import(pathToFileURL(PAGE_MAP_PATH).href);
  const { getUnitCatalogEntry } = await import(
    pathToFileURL(path.join(ROOT_DIR, 'src', 'data', 'unit_resources_catalog.js')).href
  );

  // Clone mutable copy of WORKBOOK_PAGE_MAP
  const updatedMap = JSON.parse(JSON.stringify(WORKBOOK_PAGE_MAP));

  const allUnitDirs = fs
    .readdirSync(UNITS_DIR)
    .filter((f) => fs.statSync(path.join(UNITS_DIR, f)).isDirectory())
    .sort();

  const targetUnits = runAll ? allUnitDirs : targetUnitsArg;

  // Cache loaded source PDFDocument instances per run
  const pdfDocCache = new Map();
  let slicedCount = 0;
  let skippedUpToDate = 0;
  let ks2Linked = 0;
  let totalLessonsProcessed = 0;
  const errors = [];

  for (const unitId of targetUnits) {
    const jsonPath = path.join(DATA_DIR, `${unitId}.json`);
    if (!fs.existsSync(jsonPath)) continue;

    const unitData = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
    const lessons = Array.isArray(unitData.lessons) ? unitData.lessons : [];
    if (lessons.length === 0) continue;

    // Seed missing (or empty) units into updatedMap
    if (!updatedMap[unitId] || Object.keys(updatedMap[unitId]).length === 0 || (force && (unitId === 'aqa_power_people' || unitId === 'aqa_migration_empires'))) {
      const seeded = buildCanonicalUnitMap(unitId, lessons);
      if (seeded) {
        updatedMap[unitId] = seeded;
      } else {
        updatedMap[unitId] = {};
      }
    }

    const wb = getUnitCatalogEntry(unitId)?.workbook || null;
    const unitTitle = unitData.title || unitData.unitTitle || unitId;
    const unitOutDir = path.join(PDFS_DIR, unitId);
    fs.mkdirSync(unitOutDir, { recursive: true });

    const isKs2 = unitId.startsWith('ks2_');

    for (let i = 0; i < lessons.length; i++) {
      totalLessonsProcessed++;
      const lesson = lessons[i];
      const lessonKey = lesson.id || `lesson_${i + 1}`;

      let entry = updatedMap[unitId][lessonKey];
      if (!entry) {
        entry = Object.values(updatedMap[unitId]).find((e) => e.lessonIndex === i);
      }

      // Special case: cme_new lesson_0 (background intro before KT1.1)
      if (!entry && unitId === 'cme_new' && lessonKey === 'lesson_0') {
        entry = {
          page: 2,
          endPage: 3,
          spread: 'pp. 2–3',
          booklet: 'Key Topic 1 Booklet (12p)',
          unitId,
          lessonIndex: 0,
        };
        updatedMap[unitId][lessonKey] = entry;
      }

      if (!entry) {
        errors.push({ unitId, lessonKey, err: 'No WORKBOOK_PAGE_MAP entry found' });
        continue;
      }

      // KS2 bespoke standalone worksheets: link directly without overwriting
      if (isKs2) {
        const ks2Pdf = findExistingKs2Worksheet(unitId, i);
        if (ks2Pdf) {
          entry.lessonPdf = ks2Pdf;
          ks2Linked++;
          continue;
        }
      }

      // Resolve source workbook PDF
      const sourceRelUrl = matchEditionPdf(wb, entry.booklet) || entry.unitPdf || wb?.pdfUrl;
      if (!sourceRelUrl) {
        errors.push({ unitId, lessonKey, err: 'Could not resolve source workbook PDF URL' });
        continue;
      }

      const sourceAbsPath = path.join(PUBLIC_DIR, sourceRelUrl.replace(/^\//, ''));
      if (!fs.existsSync(sourceAbsPath)) {
        errors.push({ unitId, lessonKey, err: `Missing source PDF: ${sourceRelUrl}` });
        continue;
      }

      const startPage = Math.max(1, Number(entry.page) || 2);
      const endPage = Math.max(startPage, Number(entry.endPage) || startPage + 1);
      const expectedPages = endPage - startPage + 1;

      const paddedNum = String(i + 1).padStart(2, '0');
      const fileName = `${unitId}_lesson_${paddedNum}_workbook.pdf`;
      const outPath = path.join(unitOutDir, fileName);
      const publicUrl = `/pdfs/${unitId}/${fileName}`;

      // Always ensure entry points to the canonical standalone PDF
      entry.lessonPdf = publicUrl;

      // Skip if output exists and is newer than source workbook (unless --force)
      if (!force && fs.existsSync(outPath)) {
        const srcStat = fs.statSync(sourceAbsPath);
        const outStat = fs.statSync(outPath);
        if (outStat.mtimeMs >= srcStat.mtimeMs && outStat.size > 1000) {
          skippedUpToDate++;
          continue;
        }
      }

      try {
        let srcDoc = pdfDocCache.get(sourceAbsPath);
        if (!srcDoc) {
          srcDoc = await PDFDocument.load(fs.readFileSync(sourceAbsPath), {
            ignoreEncryption: true,
          });
          pdfDocCache.set(sourceAbsPath, srcDoc);
        }

        const totalSrcPages = srcDoc.getPageCount();
        if (endPage > totalSrcPages) {
          errors.push({
            unitId,
            lessonKey,
            err: `Range pp.${startPage}-${endPage} exceeds ${sourceRelUrl} (${totalSrcPages}p)`,
          });
          continue;
        }

        const pageIndices = [];
        for (let p = startPage; p <= endPage; p++) {
          pageIndices.push(p - 1);
        }

        const outDoc = await PDFDocument.create();
        const copied = await outDoc.copyPages(srcDoc, pageIndices);
        for (const p of copied) outDoc.addPage(p);

        const cleanTitle = lesson.title
          ? `${unitTitle} — Lesson ${i + 1}: ${lesson.title}`
          : `${unitTitle} — Lesson ${i + 1} Worksheet`;
        outDoc.setTitle(cleanTitle);
        outDoc.setAuthor('HistoryStep');
        outDoc.setCreator('HistoryStep');
        outDoc.setSubject(`Lesson Worksheet (${entry.booklet || 'Pupil Workbook'}, pp. ${startPage}-${endPage})`);

        const bytes = await outDoc.save();
        if (outDoc.getPageCount() !== expectedPages) {
          throw new Error(`Expected ${expectedPages}p, generated ${outDoc.getPageCount()}p`);
        }

        fs.writeFileSync(outPath, bytes);
        slicedCount++;
      } catch (err) {
        errors.push({ unitId, lessonKey, err: err.message });
      }
    }
  }

  // Write updated WORKBOOK_PAGE_MAP back to disk
  writeUpdatedPageMap(updatedMap);

  // Refresh verified_pdf_manifest.js
  execSync('node scripts/build_verified_manifest.cjs', { stdio: 'inherit', cwd: ROOT_DIR });

  console.log('\n==============================================================');
  console.log('Per-Lesson Worksheet PDF Sync Complete');
  console.log(`  Lessons processed : ${totalLessonsProcessed}`);
  console.log(`  Newly sliced PDFs : ${slicedCount}`);
  console.log(`  Up-to-date skipped: ${skippedUpToDate}`);
  console.log(`  KS2 bespoke linked: ${ks2Linked}`);
  console.log(`  Errors            : ${errors.length}`);
  console.log('==============================================================');

  if (errors.length > 0) {
    console.table(errors);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error('❌ sync_all_lesson_worksheets failed:', err);
  process.exit(1);
});
