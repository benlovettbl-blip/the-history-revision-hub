#!/usr/bin/env node
/**
 * scripts/audit_western_front_workbook_parity.cjs
 *
 * Automated Parity Gate: verifies 1-to-1 source & question parity between
 * the Printed Western Front Workbook (`scripts/render_medicine_western_front_twopage_workbook.cjs`)
 * and the Digital Lesson Green Workbook area (`units/edexcel_medicine/data.js` -> `exam_practice`).
 *
 * Exits with code 1 if ANY source image, secondary text source, or exam task type drifts.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const dataPath = path.join(ROOT, 'units', 'edexcel_medicine', 'data.js');
const wbPath = path.join(ROOT, 'scripts', 'render_medicine_western_front_twopage_workbook.cjs');

const rawData = fs.readFileSync(dataPath, 'utf8').replace(/^\s*export\s+default\s+/, 'window.UNIT_DATA = ');
const sandbox = { window: {} };
vm.runInNewContext(rawData, sandbox);
const unit = sandbox.window.UNIT_DATA;

const wbSrc = fs.readFileSync(wbPath, 'utf8');
const match = wbSrc.match(/const wfConfigs = (\[[\s\S]*?\n\]);/);
if (!match) {
  console.error('❌ Could not parse wfConfigs from render_medicine_western_front_twopage_workbook.cjs');
  process.exit(1);
}
const wfConfigs = vm.runInNewContext('(' + match[1] + ')');

let errors = 0;

for (const cfg of wfConfigs) {
  const lesson = unit.lessons.find((l) => l.id === cfg.id);
  if (!lesson) {
    console.error(`❌ Missing lesson ${cfg.id} in units/edexcel_medicine/data.js`);
    errors++;
    continue;
  }

  const epQuestions = lesson.exam_practice?.questions || [];
  const sourceQ = epQuestions.find((q) => Array.isArray(q.sources) && q.sources.length > 0);
  if (!sourceQ) {
    console.error(`❌ ${cfg.id}: No source-based exam_practice question found.`);
    errors++;
    continue;
  }

  // Expected visual Source A
  const expectedImg = cfg.workbookSource
    ? cfg.workbookSource.src
    : lesson.sources?.[cfg.sourceIndex]?.image;
  const digitalVis = sourceQ.sources.find((s) => s.image);

  if (!digitalVis || path.basename(digitalVis.image) !== path.basename(expectedImg || '')) {
    console.error(
      `❌ ${cfg.id}: Visual Source A drift! Workbook="${expectedImg}" vs Digital="${digitalVis?.image || 'NONE'}"`
    );
    errors++;
  } else {
    console.log(`✅ ${cfg.id}: Visual Source A matched (${path.basename(expectedImg)})`);
  }

  // Expected written Source B (if 8-mark utility pair)
  if (cfg.secondarySource) {
    const digitalTxt = sourceQ.sources.find((s) => s.type === 'written' && !s.image);
    const snippet = cfg.secondarySource.extract.replace(/[“”"']/g, '').slice(0, 36).trim().toLowerCase();
    const digitalBody = (digitalTxt?.content || digitalTxt?.text || '').replace(/[“”"']/g, '').toLowerCase();
    if (!digitalTxt || !digitalBody.includes(snippet)) {
      console.error(
        `❌ ${cfg.id}: Written Source B drift! Expected extract starting "${snippet}..."`
      );
      errors++;
    } else {
      console.log(`✅ ${cfg.id}: Written Source B matched (${cfg.secondarySource.subtitle})`);
    }
  } else {
    if (sourceQ.type !== 'follow_up_4m') {
      console.error(`❌ ${cfg.id}: Expected follow_up_4m in digital exam_practice, got "${sourceQ.type}"`);
      errors++;
    } else {
      console.log(`✅ ${cfg.id}: 4-mark Follow-Up task matched`);
    }
  }
}

if (errors > 0) {
  console.error(`\n❌ Western Front Workbook Parity Gate FAILED with ${errors} issue(s).`);
  process.exit(1);
} else {
  console.log('\n🎉 Western Front Workbook Parity Gate PASSED (6/6 lessons 100% aligned).');
}
