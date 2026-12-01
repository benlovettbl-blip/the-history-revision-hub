#!/usr/bin/env node
/**
 * scripts/audit_notting_hill_workbook_parity.cjs
 *
 * Automated Parity Gate for Migrants in Britain & Notting Hill (1HI0/13):
 *  1. Verifies 1-to-1 Visual Source A & Written Source B parity between the Printed
 *     KT5 Notting Hill Workbook (`scripts/render_migrants_britain_workbooks.cjs`)
 *     and Digital `exam_practice` (`data/migrants_britain.json`).
 *  2. Verifies all 4 Notting Hill Q2(b) questions carry 4 non-empty `followUpParts`.
 *  3. Verifies all 8 Notting Hill Workbook Audio Tours (`mb_l17..20_wb_src_a` &
 *     `mb_l17..20_wb_src_b_note`) exist in `public/data/source_tours/migrants_britain.json`
 *     with synthesized MP3s on disk in `public/audio/source_tours/`.
 *  4. Verifies all 37 `profile_deck` stepper widgets (126/126 items) across all 20 lessons
 *     carry non-empty `takeaway`s (auto-rendered as `so_what` in unified `stepper_cards`).
 *  5. Verifies `org_notting_hill_housing_trust` and `org_mangrove_black_panthers`
 *     institutional pipeline dossiers are wired cleanly.
 */
const fs = require('fs');
const path = require('path');
const { buildBookletConfig } = require('./render_migrants_britain_workbooks.cjs');

const ROOT = path.resolve(__dirname, '..');
const mbData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'migrants_britain.json'), 'utf8'));
const toursJson = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'public', 'data', 'source_tours', 'migrants_britain.json'), 'utf8'),
);
const tourById = new Map(
  Array.isArray(toursJson)
    ? toursJson.map((t) => [t.id, t])
    : Array.isArray(toursJson.tours)
      ? toursJson.tours.map((t) => [t.id, t])
      : Object.entries(toursJson.tours || toursJson).map(([id, t]) => [t?.id || id, t]),
);

let errors = 0;

// 1 & 2. Notting Hill KT5 4-lesson Source A/B + followUpParts parity
const nhBooklet = buildBookletConfig('notting_hill');
if (nhBooklet.totalPages !== 20 || nhBooklet.lessons.length !== 4) {
  console.error(`❌ Notting Hill booklet config expected 20p / 4 lessons, got ${nhBooklet.totalPages}p / ${nhBooklet.lessons.length} lessons`);
  errors++;
}

for (let i = 0; i < nhBooklet.lessons.length; i++) {
  const wbLesson = nhBooklet.lessons[i];
  const lesson = mbData.lessons.find((l) => l.id === wbLesson.lessonId);
  if (!lesson) {
    console.error(`❌ Missing lesson ${wbLesson.lessonId} in data/migrants_britain.json`);
    errors++;
    continue;
  }

  const q2a = (lesson.exam_practice?.questions || []).find((q) => q.type === 'utility_8m');
  const q2b = (lesson.exam_practice?.questions || []).find((q) => q.type === 'followup_4m');
  if (!q2a || !Array.isArray(q2a.sources) || q2a.sources.length < 2) {
    console.error(`❌ ${lesson.id}: utility_8m missing Sources A & B`);
    errors++;
  } else {
    const digA = q2a.sources.find((s) => s.letter === 'A' || s.image);
    const digB = q2a.sources.find((s) => s.letter === 'B' || (!s.image && s.type === 'written'));

    const wbImgBase = path.basename(wbLesson.sourceA?.image || '');
    const digImgBase = path.basename(digA?.image || '');
    if (!wbImgBase || wbImgBase !== digImgBase) {
      console.error(`❌ ${lesson.id}: Visual Source A mismatch! WB="${wbImgBase}" vs Digital="${digImgBase}"`);
      errors++;
    } else {
      console.log(`✅ ${lesson.id}: Visual Source A matched (${wbImgBase})`);
    }

    const wbBText = String(wbLesson.sourceB?.text || '').replace(/[“”"']/g, '').slice(0, 36).trim().toLowerCase();
    const digBText = String(digB?.content || digB?.text || '').replace(/[“”"']/g, '').toLowerCase();
    if (!wbBText || !digBText.includes(wbBText)) {
      console.error(`❌ ${lesson.id}: Written Source B mismatch!`);
      errors++;
    } else {
      console.log(`✅ ${lesson.id}: Written Source B matched (${digB.id})`);
    }
  }

  if (!q2b || !Array.isArray(q2b.followUpParts) || q2b.followUpParts.length !== 4 || q2b.followUpParts.some((p) => !String(p || '').trim())) {
    console.error(`❌ ${lesson.id}: followup_4m missing 4 non-empty followUpParts`);
    errors++;
  } else {
    console.log(`✅ ${lesson.id}: Q2(b) 4-row followUpParts verified`);
  }

  // 3. Tour + MP3 check
  const n = 17 + i;
  for (const tid of [`mb_l${n}_wb_src_a`, `mb_l${n}_wb_src_b_note`]) {
    const t = tourById.get(tid);
    if (!t) {
      console.error(`❌ Missing source tour "${tid}" in public/data/source_tours/migrants_britain.json`);
      errors++;
      continue;
    }
    const mp3File = path.basename(t.audioUrl || t.audio || `${tid}.mp3`);
    const mp3Path = path.join(ROOT, 'public', 'audio', 'source_tours', mp3File);
    if (!fs.existsSync(mp3Path) || fs.statSync(mp3Path).size < 1000) {
      console.error(`❌ Missing/empty MP3 on disk for "${tid}": ${mp3Path}`);
      errors++;
    } else {
      console.log(`✅ Tour & MP3 verified: ${tid} -> ${mp3File}`);
    }
  }
}

// 4. profile_deck takeaway parity
let widgetCount = 0;
let itemCount = 0;
let missingTakeaway = 0;
for (const l of mbData.lessons) {
  for (const b of l.narrative_blocks || []) {
    if (b.concept_widget?.type === 'profile_deck') {
      widgetCount++;
      for (const it of b.concept_widget.items || []) {
        itemCount++;
        if (!it.takeaway || !String(it.takeaway).trim()) {
          console.error(`❌ Missing takeaway in ${l.id}`);
          missingTakeaway++;
          errors++;
        }
      }
    }
  }
}
if (missingTakeaway === 0 && itemCount > 0) {
  console.log(`✅ All ${widgetCount} profile_deck widgets (${itemCount}/${itemCount} items) carry takeaways`);
}

// 5. Institutional pipeline dossiers
for (const oid of ['org_notting_hill_housing_trust', 'org_mangrove_black_panthers']) {
  const ki = (mbData.key_individuals || []).find((k) => k.id === oid);
  if (!ki || ki.entity_type !== 'organisation' || !Array.isArray(ki.pipeline_steps) || ki.pipeline_steps.length < 4) {
    console.error(`❌ Missing or incomplete institutional pipeline dossier: ${oid}`);
    errors++;
  } else {
    console.log(`✅ Institutional pipeline dossier verified: ${oid} (${ki.pipeline_steps.length} stages)`);
  }
}

if (errors > 0) {
  console.error(`\n❌ Notting Hill Parity Audit FAILED with ${errors} error(s).`);
  process.exit(1);
}
console.log(`\n🎉 Notting Hill & Migrants in Britain Parity Gate PASSED (4/4 KT5 lessons, 8/8 audio tours, ${itemCount}/${itemCount} stepper takeaways, 2/2 org pipelines).`);
