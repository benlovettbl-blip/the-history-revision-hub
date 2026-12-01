#!/usr/bin/env node
/**
 * scripts/audit_whitechapel_workbook_parity.cjs
 *
 * Automated Parity Gate for Crime & Punishment + Whitechapel:
 *  1. Verifies 1-to-1 Visual Source A & Written Source B parity between the Printed
 *     KT5 Whitechapel Workbook (`scripts/render_crime_punishment_workbooks.cjs`)
 *     and Digital `exam_practice` (`data/crime_punishment.json`).
 *  2. Verifies all 4 Whitechapel Q2(b) questions carry 4 non-empty `followUpParts`.
 *  3. Verifies all 8 Whitechapel Workbook Audio Tours (`cp_l5_1..4_wb_src_a` &
 *     `cp_l5_1..4_wb_src_b_note`) exist in `public/data/source_tours/crime_punishment.json`
 *     with synthesized MP3s on disk in `public/audio/source_tours/`.
 *  4. Verifies all 40 `causal_stepper` widgets (160/160 steps) across all 20 lessons
 *     carry a non-empty `so_what` ("Why it mattered:") takeaway.
 *  5. Verifies `org_h_division_cid` and `org_whitechapel_vigilance` institutional
 *     pipeline dossiers are wired cleanly.
 */
const fs = require('fs');
const path = require('path');
const { buildBookletConfig } = require('./render_crime_punishment_workbooks.cjs');

const ROOT = path.resolve(__dirname, '..');
const cpData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'crime_punishment.json'), 'utf8'));
const toursJson = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'public', 'data', 'source_tours', 'crime_punishment.json'), 'utf8'),
);
const tourById = new Map(
  Array.isArray(toursJson)
    ? toursJson.map((t) => [t.id, t])
    : Array.isArray(toursJson.tours)
      ? toursJson.tours.map((t) => [t.id, t])
      : Object.entries(toursJson.tours || toursJson).map(([id, t]) => [t?.id || id, t]),
);

let errors = 0;

// 1 & 2. Whitechapel KT5 4-lesson Source A/B + followUpParts parity
const kt5Booklet = buildBookletConfig('KT5');
if (kt5Booklet.totalPages !== 20 || kt5Booklet.lessons.length !== 4) {
  console.error(`❌ KT5 Booklet config expected 20p / 4 lessons, got ${kt5Booklet.totalPages}p / ${kt5Booklet.lessons.length} lessons`);
  errors++;
}

for (let i = 0; i < kt5Booklet.lessons.length; i++) {
  const wbLesson = kt5Booklet.lessons[i];
  const lesson = cpData.lessons.find((l) => l.id === wbLesson.lessonId);
  if (!lesson) {
    console.error(`❌ Missing lesson ${wbLesson.lessonId} in data/crime_punishment.json`);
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
  const n = i + 1;
  for (const tid of [`cp_l5_${n}_wb_src_a`, `cp_l5_${n}_wb_src_b_note`]) {
    const t = tourById.get(tid);
    if (!t) {
      console.error(`❌ Missing source tour "${tid}" in public/data/source_tours/crime_punishment.json`);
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

// 4. All 40 causal_stepper widgets (160/160 steps) carry so_what
let stepperWidgets = 0;
let stepperSteps = 0;
let missingSoWhat = 0;
for (const l of cpData.lessons) {
  for (const b of l.narrative_blocks || []) {
    if (b.concept_widget && Array.isArray(b.concept_widget.steps)) {
      stepperWidgets++;
      for (const st of b.concept_widget.steps) {
        stepperSteps++;
        if (!String(st.so_what || '').trim()) missingSoWhat++;
      }
    }
  }
}
if (stepperWidgets !== 40 || stepperSteps !== 160 || missingSoWhat > 0) {
  console.error(`❌ Stepper check failed: widgets=${stepperWidgets}/40, steps=${stepperSteps}/160, missingSoWhat=${missingSoWhat}`);
  errors++;
} else {
  console.log(`✅ All ${stepperWidgets} causal_stepper widgets (${stepperSteps}/160 steps) carry so_what takeaways`);
}

// 5. Institutional pipeline dossiers
const rootOrgIds = new Set((cpData.key_individuals || []).map((k) => k.id));
for (const orgId of ['org_h_division_cid', 'org_whitechapel_vigilance']) {
  const obj = (cpData.key_individuals || []).find((k) => k.id === orgId);
  if (!obj || !Array.isArray(obj.pipeline_steps) || obj.pipeline_steps.length < 4) {
    console.error(`❌ Missing or incomplete institutional pipeline dossier: ${orgId}`);
    errors++;
  } else {
    console.log(`✅ Institutional pipeline dossier verified: ${orgId} (${obj.pipeline_steps.length} stages)`);
  }
}

if (errors > 0) {
  console.error(`\n❌ Whitechapel & Crime & Punishment Parity Gate FAILED with ${errors} issue(s).`);
  process.exit(1);
}
console.log('\n🎉 Whitechapel & Crime & Punishment Parity Gate PASSED (4/4 KT5 lessons, 8/8 audio tours, 160/160 stepper takeaways, 2/2 org pipelines).');
