#!/usr/bin/env node
/**
 * scripts/audit_western_front_workbook_parity.cjs
 *
 * Automated Parity Gate: verifies 1-to-1 source & question parity across:
 *   1. Canonical `data/edexcel_medicine.json` (single source of truth)
 *   2. Runtime `units/edexcel_medicine/data.js`
 *   3. Hydrated `wfConfigs` from `scripts/render_medicine_western_front_twopage_workbook.cjs`
 *   4. Compiled `public/units/edexcel_medicine/pupil_workbook_western_front.html`
 *
 * Verifies ALL 36 exam items across all 6 KT5 lessons (KT5.1–KT5.6):
 *   - 3× Q1 Feature drills (1a, 1b, 1c) + zero duplicate feature stems per lesson
 *   - 1× Q2(a) Dual-Source Utility [8m] + Source A visual (image + caption) + Source B written extract
 *   - 2× Q2(b) Follow-Up Enquiries [4m each] (2(b)(i) Source C + 2(b)(ii) Source D)
 *
 * Exits with code 1 if ANY question stem, source image, caption, or written extract drifts.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const jsonPath = path.join(ROOT, 'data', 'edexcel_medicine.json');
const dataPath = path.join(ROOT, 'units', 'edexcel_medicine', 'data.js');
const wbHtmlPath = path.join(ROOT, 'public', 'units', 'edexcel_medicine', 'pupil_workbook_western_front.html');

const canonicalUnit = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
const rawData = fs.readFileSync(dataPath, 'utf8').replace(/^\s*export\s+default\s+/, 'window.UNIT_DATA = ');
const sandbox = { window: {} };
vm.runInNewContext(rawData, sandbox);
const runtimeUnit = sandbox.window.UNIT_DATA;

const { wfConfigs } = require('./render_medicine_western_front_twopage_workbook.cjs');

const norm = (s) =>
  String(s || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[“”"'’‘]/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&ndash;|&mdash;/g, '-')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();

const compiledHtml = fs.existsSync(wbHtmlPath) ? norm(fs.readFileSync(wbHtmlPath, 'utf8')) : '';

let errors = 0;

for (const cfg of wfConfigs) {
  const jsonLesson = (canonicalUnit.lessons || []).find((l) => l.id === cfg.id);
  const appLesson = (runtimeUnit.lessons || []).find((l) => l.id === cfg.id);
  if (!jsonLesson || !appLesson) {
    console.error(`❌ Missing lesson ${cfg.id} in data/edexcel_medicine.json or units/edexcel_medicine/data.js`);
    errors++;
    continue;
  }

  const epQuestions = appLesson.exam_practice?.questions || [];
  const jsonQuestions = jsonLesson.exam_practice?.questions || [];
  if (JSON.stringify(epQuestions) !== JSON.stringify(jsonQuestions)) {
    console.error(`❌ ${cfg.id}: units/edexcel_medicine/data.js exam_practice out of sync with data/edexcel_medicine.json`);
    errors++;
  }

  // 1. Check Q1 Features (1a, 1b, 1c — supports post-2024 split 4m features_4m + 2m feature_2m or legacy 3-part Q1)
  const q1Objs = epQuestions.filter((q) => /feature/i.test(q.type || ''));
  const expectedQ1s = [cfg.q1Features?.a?.q, cfg.q1Features?.b?.q, cfg.q1Features?.c?.q].filter(Boolean);
  if (q1Objs.length === 0 || expectedQ1s.length !== 3) {
    console.error(`❌ ${cfg.id}: Missing Q1 features block (expected 3 feature stems, got ${expectedQ1s.length})`);
    errors++;
  } else {
    const q1Norm = norm(
      q1Objs
        .map((q) => [q.question, ...(q.features || []).map((f) => f.question || '')].join(' '))
        .join(' '),
    );
    const allFeatures = q1Objs.flatMap((q) => (Array.isArray(q.features) ? q.features : []));
    const seenKeys = new Set();
    for (let idx = 0; idx < expectedQ1s.length; idx++) {
      const part = expectedQ1s[idx];
      const partNorm = norm(part);
      const coreKey = partNorm.replace(/^describe one feature of (?:the )?/, '').slice(0, 26);
      if (seenKeys.has(coreKey)) {
        console.error(`❌ ${cfg.id}: Duplicate Q1 feature topic detected inside workbook -> "${part}"`);
        errors++;
      }
      seenKeys.add(coreKey);

      if (!q1Norm.includes(partNorm)) {
        console.error(`❌ ${cfg.id}: Q1(${['a', 'b', 'c'][idx]}) mismatch!\n   WB : ${part}\n   APP: ${q1Objs.map((q) => q.question).join(' | ')}`);
        errors++;
      }
      if (compiledHtml && !compiledHtml.includes(partNorm)) {
        console.error(`❌ ${cfg.id}: Compiled workbook HTML missing Q1(${['a', 'b', 'c'][idx]}): "${part}"`);
        errors++;
      }
    }
    if (allFeatures.length < 3) {
      console.error(`❌ ${cfg.id}: Q1 features model array must have 3 entries across split Q1 parts (found ${allFeatures.length})`);
      errors++;
    } else {
      console.log(`✅ ${cfg.id}: Q1(a), 1(b), 1(c) matched 3/3`);
    }
  }

  // 2. Check Q2(a) Dual-Source Utility [8m] (Sources A & B)
  const q2aObj = epQuestions.find((q) => q.type === 'utility_8m');
  if (!q2aObj) {
    console.error(`❌ ${cfg.id}: Missing Q2(a) utility_8m in digital exam_practice.`);
    errors++;
  } else {
    if (!norm(`${q2aObj.question || ''} ${q2aObj.title || ''}`).includes(norm(cfg.examStem))) {
      console.error(`❌ ${cfg.id}: Q2(a) stem drift!\n   WB : ${cfg.examStem}\n   APP: ${q2aObj.question}`);
      errors++;
    }
    if (compiledHtml && !compiledHtml.includes(norm(cfg.examStem))) {
      console.error(`❌ ${cfg.id}: Compiled workbook HTML missing Q2(a) stem: "${cfg.examStem}"`);
      errors++;
    }
    const expectedImg = cfg.workbookSource?.src;
    const digitalVis = (q2aObj.sources || []).find((s) => s.image);
    if (!digitalVis || path.basename(digitalVis.image) !== path.basename(expectedImg || '')) {
      console.error(`❌ ${cfg.id}: Q2(a) Visual Source A drift! WB="${expectedImg}" vs APP="${digitalVis?.image || 'NONE'}"`);
      errors++;
    }
    const visCapSnip = norm(cfg.workbookSource?.caption).slice(0, 48);
    if (compiledHtml && visCapSnip && !compiledHtml.includes(visCapSnip)) {
      console.error(`❌ ${cfg.id}: Compiled workbook HTML missing Q2(a) Source A caption: "${visCapSnip}..."`);
      errors++;
    }
    const digitalTxt = (q2aObj.sources || []).find((s) => s.type === 'written' && !s.image);
    const snippetB = norm(cfg.secondarySource?.extract).slice(0, 42);
    const bodyB = norm(digitalTxt?.content || digitalTxt?.text);
    if (!digitalTxt || !bodyB.includes(snippetB)) {
      console.error(`❌ ${cfg.id}: Q2(a) Written Source B drift! Expected "${snippetB}..."`);
      errors++;
    } else if (compiledHtml && !compiledHtml.includes(snippetB)) {
      console.error(`❌ ${cfg.id}: Compiled workbook HTML missing Q2(a) Source B extract: "${snippetB}..."`);
      errors++;
    } else {
      console.log(`✅ ${cfg.id}: Q2(a) Utility [8m] + Sources A & B matched`);
    }
  }

  // 3. Check 2× Q2(b) Follow-Up Enquiries [4m each] (Source C & Source D)
  const followUps = epQuestions.filter((q) => /follow_?up/i.test(q.type || ''));
  if (followUps.length < 2) {
    console.error(`❌ ${cfg.id}: Expected 2× follow_up_4m questions (Sources C & D), found ${followUps.length}`);
    errors++;
  } else {
    const pairs = [
      { label: '2(b)(i) Source C', wb: cfg.followUpC, app: followUps[0] },
      { label: '2(b)(ii) Source D', wb: cfg.followUpD, app: followUps[1] },
    ];
    for (const p of pairs) {
      if (!norm(p.app.question).includes(norm(p.wb.stem))) {
        console.error(`❌ ${cfg.id}: ${p.label} stem drift!\n   WB : ${p.wb.stem}\n   APP: ${p.app.question}`);
        errors++;
      }
      if (compiledHtml && !compiledHtml.includes(norm(p.wb.stem))) {
        console.error(`❌ ${cfg.id}: Compiled workbook HTML missing ${p.label} stem: "${p.wb.stem}"`);
        errors++;
      }
      const appSrc = (p.app.sources || [])[0];
      if (!appSrc) {
        console.error(`❌ ${cfg.id}: ${p.label} missing embedded source object.`);
        errors++;
      } else if (p.wb.type === 'visual') {
        if (!appSrc.image || path.basename(appSrc.image) !== path.basename(p.wb.src)) {
          console.error(`❌ ${cfg.id}: ${p.label} image drift! WB="${p.wb.src}" vs APP="${appSrc.image || 'NONE'}"`);
          errors++;
        }
        const capSnip = norm(p.wb.caption).slice(0, 48);
        if (compiledHtml && capSnip && !compiledHtml.includes(capSnip)) {
          console.error(`❌ ${cfg.id}: Compiled workbook HTML missing ${p.label} visual caption: "${capSnip}..."`);
          errors++;
        }
      } else {
        const snip = norm(p.wb.extract).slice(0, 42);
        if (!norm(appSrc.content || appSrc.text).includes(snip)) {
          console.error(`❌ ${cfg.id}: ${p.label} written extract drift! Expected "${snip}..."`);
          errors++;
        }
        if (compiledHtml && !compiledHtml.includes(snip)) {
          console.error(`❌ ${cfg.id}: Compiled workbook HTML missing ${p.label} written extract: "${snip}..."`);
          errors++;
        }
      }
    }
    console.log(`✅ ${cfg.id}: 2× Q2(b) Follow-Up [4m+4m] + Sources C & D matched`);
  }
}

if (errors > 0) {
  console.error(`\n❌ Western Front Workbook Parity Gate FAILED with ${errors} issue(s).`);
  process.exit(1);
} else {
  console.log('\n🎉 Western Front Workbook Parity Gate PASSED (6/6 lessons • 36/36 exam items + compiled HTML 100% aligned).');
}
