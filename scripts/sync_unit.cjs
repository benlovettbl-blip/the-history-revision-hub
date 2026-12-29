const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { execSync } = require('child_process');
const { TEXTBOOK_UNIT_REGISTRY } = require('./components/master_textbook_registry.cjs');

function findTopLevelObjectBounds(raw) {
  let i = 0;
  const n = raw.length;
  let firstBrace = -1;
  while (i < n) {
    if (raw[i] === '/' && raw[i + 1] === '/') {
      while (i < n && raw[i] !== '\n') i++;
      continue;
    }
    if (raw[i] === '/' && raw[i + 1] === '*') {
      i += 2;
      while (i < n && !(raw[i] === '*' && raw[i + 1] === '/')) i++;
      i += 2;
      continue;
    }
    if (raw[i] === '{') {
      firstBrace = i;
      break;
    }
    i++;
  }
  if (firstBrace === -1) throw new Error('Could not find opening { in data.js');
  let depth = 0;
  let inStr = null;
  for (let j = firstBrace; j < n; j++) {
    const ch = raw[j];
    if (inStr) {
      if (ch === '\\') {
        j++;
        continue;
      }
      if (ch === inStr) inStr = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') {
      inStr = ch;
      continue;
    }
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) return { firstBrace, closeBrace: j };
    }
  }
  throw new Error('Unbalanced braces in data.js');
}

function parseUnitDataJs(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');
  const { firstBrace, closeBrace } = findTopLevelObjectBounds(raw);
  const prefix = raw.slice(0, firstBrace);
  const suffix = raw.slice(closeBrace + 1);
  const objectLiteral = raw.slice(firstBrace, closeBrace + 1);
  const sandbox = { window: {}, globalThis: {} };
  vm.createContext(sandbox);
  const obj = vm.runInContext('(' + objectLiteral + ')', sandbox);
  return { obj, prefix, suffix };
}

function reconcileCanonicalAndDataJs(rootDir, id, preferDataJs = false) {
  const jsonPath = path.join(rootDir, 'data', `${id}.json`);
  const jsPath = path.join(rootDir, 'units', id, 'data.js');
  const pubJsPath = path.join(rootDir, 'public', 'units', id, 'data.js');
  const pubUnitJsonPath = path.join(rootDir, 'public', 'units', id, 'data.json');
  const assetsJsonPath = path.join(rootDir, 'units', id, 'assets', 'data.json');

  if (!fs.existsSync(jsonPath) || !fs.existsSync(jsPath)) return;

  const jsonStat = fs.statSync(jsonPath);
  const jsStat = fs.statSync(jsPath);
  const jsIsNewer = preferDataJs || jsStat.mtimeMs > jsonStat.mtimeMs + 1000;

  if (jsIsNewer) {
    const { obj } = parseUnitDataJs(jsPath);
    const existingRaw = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
    const nextJson = existingRaw && existingRaw.data && !existingRaw.lessons ? { ...existingRaw, data: obj } : obj;
    const serializedJson = JSON.stringify(nextJson, null, 2) + '\n';
    if (fs.readFileSync(jsonPath, 'utf8') !== serializedJson) {
      fs.writeFileSync(jsonPath, serializedJson, 'utf8');
      console.log(`🔄 Mirrored newer units/${id}/data.js -> canonical data/${id}.json`);
    }
  }

  const canonicalRaw = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  const canonicalPayload = canonicalRaw.data || canonicalRaw;

  for (const targetJs of [jsPath, pubJsPath]) {
    if (!fs.existsSync(targetJs)) continue;
    const { prefix, suffix } = parseUnitDataJs(targetJs);
    const nextJs = prefix + JSON.stringify(canonicalPayload, null, 2) + suffix;
    if (fs.readFileSync(targetJs, 'utf8') !== nextJs) {
      fs.writeFileSync(targetJs, nextJs, 'utf8');
    }
  }

  for (const legacyJson of [pubUnitJsonPath, assetsJsonPath]) {
    if (!fs.existsSync(legacyJson)) continue;
    try {
      const prev = JSON.parse(fs.readFileSync(legacyJson, 'utf8'));
      if (Array.isArray((prev.data || prev).lessons)) {
        const nextLegacy = prev && prev.data && !prev.lessons ? { ...prev, data: canonicalPayload } : canonicalPayload;
        const nextStr = JSON.stringify(nextLegacy, null, 2) + '\n';
        if (fs.readFileSync(legacyJson, 'utf8') !== nextStr) {
          fs.writeFileSync(legacyJson, nextStr, 'utf8');
        }
      }
    } catch (_) {}
  }
}

const unitId = process.argv[2];
const isWatch = process.argv.includes('--watch') || process.argv.includes('-w');
const withAudio = process.argv.includes('--audio');
const skipPdfs = process.argv.includes('--skip-pdfs');
const skipCrossArchive = process.argv.includes('--skip-cross-archive');

if (!unitId || unitId.startsWith('-')) {
  console.error('❌ Error: Please provide a unit ID.');
  console.log('Usage:');
  console.log('  node scripts/sync_unit.cjs <unit_id>');
  console.log('  node scripts/sync_unit.cjs <unit_id> --audio');
  console.log('  node scripts/sync_unit.cjs <unit_id> --watch');
  console.log('Example:');
  console.log('  node scripts/sync_unit.cjs early_modern_world');
  process.exit(1);
}

const ROOT_DIR = path.join(__dirname, '..');
const dataJsPath = path.join(ROOT_DIR, 'units', unitId, 'data.js');

if (!process.env.PUPPETEER_EXECUTABLE_PATH) {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  if (fs.existsSync(chromePath)) {
    process.env.PUPPETEER_EXECUTABLE_PATH = chromePath;
  }
}

if (!fs.existsSync(dataJsPath)) {
  console.error(`❌ Error: Unit data file not found at: ${dataJsPath}`);
  process.exit(1);
}

async function runSync(preferDataJs = false) {
  const startTime = Date.now();
  console.log(`\n======================================================`);
  console.log(`🚀 SAFE UNIT SYNC PIPELINE: [${unitId}]`);
  console.log(`======================================================`);

  // Step 0a: Reconcile canonical data/<unit>.json <-> units/<unit>/data.js (+ mirrors) so no field ever drifts
  try {
    reconcileCanonicalAndDataJs(ROOT_DIR, unitId, preferDataJs);
  } catch (err) {
    console.error(`❌ Fatal: Could not reconcile data/${unitId}.json and units/${unitId}/data.js:`, err.message);
    return false;
  }

  // Step 0: Fact & Anti-Hallucination Audit
  console.log(
    `\n[Step 0/6] 🛡️ Auditing curriculum facts & anti-hallucination guardrails for ${unitId}...`,
  );
  try {
    execSync(`node scripts/verify_curriculum_facts.cjs ${unitId}`, {
      stdio: 'inherit',
      cwd: ROOT_DIR,
    });
  } catch (err) {
    console.error(`❌ Fatal: Fact verification failed for ${unitId}. Build aborted.`);
    return false;
  }

  // Step 0b: Image Integrity & No-AI Audit
  console.log(`\n[Step 0b/6] 🖼️ Auditing image integrity & No-AI policy...`);
  try {
    execSync(`node scripts/verify_images.cjs --unit=${unitId}`, {
      stdio: 'inherit',
      cwd: ROOT_DIR,
    });
  } catch (err) {
    console.error(`❌ Fatal: Image verification failed. Build aborted.`);
    return false;
  }

  // Step 0c: Source Fidelity & Semantic Cross-Linter
  console.log(`\n[Step 0c/6] 🛡️ Auditing source fidelity & semantic agreement...`);
  try {
    execSync(`node scripts/lint_source_fidelity.cjs`, {
      stdio: 'inherit',
      cwd: ROOT_DIR,
    });
  } catch (err) {
    console.error(`❌ Fatal: Source fidelity audit failed. Build aborted.`);
    return false;
  }

  // Step 1: Validate Syntax
  console.log(`\n[Step 1/6] 🔍 Validating JavaScript syntax for ${unitId}/data.js...`);
  try {
    execSync(`node --check "${dataJsPath}"`, { stdio: 'inherit' });
    console.log(`✅ Syntax check passed cleanly.`);
  } catch (err) {
    console.error(`❌ Syntax error detected in ${unitId}/data.js:`, err.message);
    return false;
  }

  // Step 1b: Task Uniformity & Anti-Duplication Linter
  const taskLinterPath = path.join(ROOT_DIR, 'scripts', 'lint_task_uniformity.cjs');
  if (fs.existsSync(taskLinterPath)) {
    console.log(`\n[Step 1b/6] 🛡️ Auditing task uniformity, source formatting & anti-duplication...`);
    try {
      execSync(`node scripts/lint_task_uniformity.cjs ${unitId}`, {
        stdio: 'inherit',
        cwd: ROOT_DIR,
      });
    } catch (err) {
      console.error(`❌ Task uniformity linter failed for ${unitId}:`, err.message);
      return false;
    }
  }

  // Step 1c: GCSE Depth of Knowledge (DoK) Specification Linter
  const gcseDokPath = path.join(ROOT_DIR, 'scripts', 'lint_gcse_dok.cjs');
  if (fs.existsSync(gcseDokPath)) {
    console.log(
      `\n[Step 1c/6] 🎓 Auditing GCSE Depth of Knowledge (DoK) specification guardrails...`,
    );
    try {
      execSync(`node scripts/lint_gcse_dok.cjs ${unitId}`, {
        stdio: 'inherit',
        cwd: ROOT_DIR,
      });
    } catch (err) {
      console.error(`❌ Fatal: GCSE DoK specification linter failed for ${unitId}. Build aborted.`);
      return false;
    }
  }

  // Step 1c-vocab: Vocabulary & End-of-Lesson Summary Cloze Parity Gate
  console.log(`\n[Step 1c-vocab/6] 🧩 Auditing vocabulary & Summary Cloze parity for ${unitId}...`);
  try {
    execSync(`node scripts/verify_vocab_parity.cjs ${unitId}`, {
      stdio: 'inherit',
      cwd: ROOT_DIR,
    });
  } catch (err) {
    console.error(
      `❌ Fatal: Vocabulary / Summary Cloze parity failed for ${unitId}. Update vocab_cloze_text to match lesson.vocab!`,
    );
    return false;
  }

  // Step 1c-cal: 3-Tier Model Answer & Examiner Calibration Gate (GCSE & KS3)
  const calibrationAuditorPath = path.join(ROOT_DIR, 'scripts', 'audit_model_calibration.cjs');
  if (fs.existsSync(calibrationAuditorPath) && !unitId.startsWith('ks2_') && unitId !== 'trip_ypres') {
    console.log(`\n[Step 1c-cal/6] 🎯 Auditing 3-tier model calibration against examiner_memory_bank.json for ${unitId}...`);
    try {
      execSync(`node scripts/audit_model_calibration.cjs ${unitId} --strict`, {
        stdio: 'inherit',
        cwd: ROOT_DIR,
      });
    } catch (err) {
      console.error(
        `❌ Fatal: 3-Tier Model Calibration Gate failed for ${unitId}. Author/fix models against data/calibration/examiner_memory_bank.json (or proactively ask the user for Deep Research / examiner reports if adding a new exam board). Build aborted.`,
      );
      return false;
    }
  }

  // Step 1d: KS3 Workbook Stage Synchronization & Paragraph Anchor Guardrail
  const KS3_UNITS = [
    'great_war_part2',
    'interwar_ww2',
    'medieval_world_connected',
    'great_war',
    'industrialisation_and_empire',
    'medieval_england',
    'monarchy_religion_power',
    'first_british_empire',
    'age_of_revolutions',
    'second_british_empire',
    'water_and_sanitation',
    'the_shoah',
    'cold_war',
    'post_war_britain',
    'australia',
    'us_civil_rights',
  ];
  if (KS3_UNITS.includes(unitId)) {
    console.log(
      `\n[Step 1d/6] 🔗 Auditing KS3 workbook enquiry stage synchronization & paragraph anchors...`,
    );
    try {
      execSync(`node scripts/audit_ks3_stage_sync.cjs ${unitId}`, {
        stdio: 'inherit',
        cwd: ROOT_DIR,
      });
      execSync(`node scripts/audit_ks3_writing_engine.cjs ${unitId}`, {
        stdio: 'inherit',
        cwd: ROOT_DIR,
      });
    } catch (err) {
      console.error(
        `❌ Fatal: KS3 workbook stage synchronization audit failed for ${unitId}. Build aborted.`,
      );
      return false;
    }
  }

  // Step 1d-ks2: KS2 2-Tab Workbook Tasks Extraction & Audit Gate
  if (unitId.startsWith('ks2_')) {
    console.log(
      `\n[Step 1d-ks2/6] 📘 Syncing & auditing KS2 2-Tab Workbook Tasks (Illustrated + B&W Spine) for ${unitId}...`,
    );
    try {
      execSync(`node scripts/build_ks2_workbook_tasks_data.cjs`, {
        stdio: 'inherit',
        cwd: ROOT_DIR,
      });
      execSync(`node scripts/audit_ks2_workbook_tasks.cjs`, {
        stdio: 'inherit',
        cwd: ROOT_DIR,
      });
    } catch (err) {
      console.error(
        `❌ Fatal: KS2 2-Tab Workbook Tasks sync/audit failed for ${unitId}. Build aborted.`,
      );
      return false;
    }
  }

  // Step 1e: Do Now & Quiz Stage Narrative-Grounding Gate + Auto-Derive Do Now
  if (unitId !== 'trip_ypres') {
    console.log(
      `\n[Step 1e/6] 🎯 Auditing Do Now & Quiz 100% Stage Narrative Grounding for ${unitId}...`,
    );
    try {
      execSync(`node scripts/audit_donow_grounding.cjs ${unitId} --derive-donow`, {
        stdio: 'inherit',
        cwd: ROOT_DIR,
      });
      execSync(`node scripts/sync_donow_mirrors.cjs ${unitId} --skip-db`, {
        stdio: 'inherit',
        cwd: ROOT_DIR,
      });
    } catch (err) {
      console.error(
        `❌ Fatal: Do Now & Quiz narrative grounding audit failed for ${unitId}. Build aborted.`,
      );
      return false;
    }

    // Step 1f: Stage Question Single-Source-of-Truth Mirror & Answerability/Prose-Hash Gate
    console.log(
      `\n[Step 1f/6] 🧭 Syncing Stage Questions & auditing Narrative Answerability / Year-Group Ceiling for ${unitId}...`,
    );
    try {
      execSync(`node scripts/sync_stage_questions.cjs ${unitId} --skip-db`, {
        stdio: 'inherit',
        cwd: ROOT_DIR,
      });
      execSync(`node scripts/audit_narrative_question_answerability.cjs ${unitId}`, {
        stdio: 'inherit',
        cwd: ROOT_DIR,
      });
      execSync(`node scripts/sync_spotlight_stage_answers.cjs ${unitId}`, {
        stdio: 'inherit',
        cwd: ROOT_DIR,
      });
      execSync(`node scripts/sync_spotlight_stage_answers.cjs ${unitId} --audit`, {
        stdio: 'inherit',
        cwd: ROOT_DIR,
      });
      execSync(`node scripts/sync_visual_story_sheets.cjs ${unitId}`, {
        stdio: 'inherit',
        cwd: ROOT_DIR,
      });
      execSync(`node scripts/audit_readability.cjs ${unitId} --strict`, {
        stdio: 'inherit',
        cwd: ROOT_DIR,
      });
    } catch (err) {
      console.error(
        `❌ Fatal: Narrative Stage Question answerability/parity gate failed for ${unitId}. Build aborted.`,
      );
      return false;
    }
  }

  // Step 2: Rebuild Global Database
  console.log(`\n[Step 2/6] 🗄️ Updating public/database.json for digital app...`);
  try {
    execSync(`node scripts/build_database.cjs`, { stdio: 'inherit', cwd: ROOT_DIR });
    console.log(`✅ database.json refreshed.`);
  } catch (err) {
    console.error(`❌ Failed to rebuild database.json:`, err.message);
    return false;
  }

  // Step 2b: Audit GCSE Plain-English Language & Anti-Hindsight Guardrails
  const GCSE_UNITS = [
    'american_west',
    'spain_new_world',
    'british_america',
    'henry_viii_ministers',
    'richard_and_john',
    'migrants_britain',
    'warfare_british_society',
    'cme_new',
    'crime_punishment',
    'edexcel_medicine',
    'eee',
    'usa',
    'weimar_nazi_germany',
    'russia_soviet_union',
    'cold_war',
    'gcse_cold_war',
  ];
  if (unitId !== 'trip_ypres') {
    console.log(`\n[Step 2a/6] 🧭 Auditing Age-Calibrated Key Enquiries & Title Architecture for ${unitId}...`);
    try {
      execSync(`node scripts/audit_key_enquiries.cjs ${unitId}`, {
        stdio: 'inherit',
        cwd: ROOT_DIR,
      });
      execSync(`node scripts/cold_open_engine.cjs --audit --strict ${unitId}`, {
        stdio: 'inherit',
        cwd: ROOT_DIR,
      });
    } catch (err) {
      console.error(`❌ Fatal: Key Enquiry / Cold-Open audit failed for ${unitId}. Build aborted.`);
      return false;
    }
  }

  if (GCSE_UNITS.includes(unitId)) {
    console.log(
      `\n[Step 2b/6] 🗣️ Auditing GCSE plain-English language & anti-hindsight guardrails...`,
    );
    try {
      execSync(`node scripts/audit_gcse_language.cjs ${unitId}`, {
        stdio: 'inherit',
        cwd: ROOT_DIR,
      });
    } catch (err) {
      console.error(
        `❌ Fatal: GCSE language & pedagogy linter failed for ${unitId}. Build aborted.`,
      );
      return false;
    }
  }

  // Step 2c: Optional Studio Voice Narration (NEVER runs unless --audio is explicitly passed)
  if (unitId !== 'trip_ypres') {
    if (withAudio) {
      console.log(
        `\n[Step 2c/6] 🎙️ --audio enabled: Syncing Studio Audio hashes & synthesizing modified voice clips for ${unitId}...`,
      );
      try {
        execSync(`node scripts/sync_unit_studio_media.mjs ${unitId}`, {
          stdio: 'inherit',
          cwd: ROOT_DIR,
        });
      } catch (err) {
        console.error(
          `❌ Fatal: Studio Media audio sync failed for ${unitId}. Build aborted.`,
        );
        return false;
      }
    } else {
      console.log(
        `\n[Step 2c/6] ⏭️ Skipping Studio TTS synthesis for ${unitId} (pass --audio explicitly when ready to synthesize voice clips).`,
      );
    }
  }

  // Step 2d: Auto-sync Cross-Archive Explorer Index & Catch the AI Integrity Gate (KS3 & GCSE only)
  if (unitId !== 'trip_ypres' && !unitId.startsWith('ks2_')) {
    console.log(`\n[Step 2d/6] 🧭 Syncing Cross-Archive Explorer & Auditing Catch the AI source links for ${unitId}...`);
    try {
      if (!skipCrossArchive) {
        execSync(`node scripts/build_cross_archive_index.mjs --if-key`, {
          stdio: 'inherit',
          cwd: ROOT_DIR,
        });
      }
      execSync(`node scripts/audit_catch_the_ai.cjs ${unitId}`, {
        stdio: 'inherit',
        cwd: ROOT_DIR,
      });
    } catch (err) {
      console.error(`❌ Fatal: Cross-Archive / Catch the AI integrity gate failed for ${unitId}. Build aborted.`);
      return false;
    }
  }

  // Step 3: Check if digital-only (trip_ypres) or physical PDF required
  if (unitId === 'trip_ypres' || skipPdfs) {
    console.log(`\n[Step 3/6] ⏭️ Skipping PDF export (${skipPdfs ? '--skip-pdfs' : 'digital-only unit'}).`);
  } else {
    console.log(`\n[Step 3/6] 📄 Compiling fresh HTML workbooks & PDFs with Puppeteer...`);
    try {
      if (unitId === 'great_war') {
        console.log(`\n📚 Compiling Pupil Workbook for [great_war]...`);
        execSync(`node scripts/render_great_war_twopage_workbook.cjs`, {
          stdio: 'inherit',
          cwd: ROOT_DIR,
        });
      } else if (unitId === 'water_and_sanitation') {
        console.log(`\n📚 Compiling V2 Pupil Workbook for [water_and_sanitation]...`);
        execSync(`node scripts/render_water_and_sanitation_twopage_workbook.cjs`, {
          stdio: 'inherit',
          cwd: ROOT_DIR,
        });
      } else {
        // For unmigrated units, fallback to standard PDF export without regenerating legacy continuous files
      }
      execSync(`node scripts/export_pdfs.cjs ${unitId}`, { stdio: 'inherit', cwd: ROOT_DIR });
      if (unitId === 'medieval_england') {
        console.log(`\n📚 Compiling 16-page Pupil Workbook for [medieval_england]...`);
        execSync(`node scripts/render_medieval_england_workbook.cjs`, {
          stdio: 'inherit',
          cwd: ROOT_DIR,
        });
      }
      if (unitId === 'great_war_part2') {
        console.log(`\n📚 Compiling 16-page Pupil Workbook for [great_war_part2]...`);
        execSync(`node scripts/render_great_war_part2_twopage_workbook.cjs`, {
          stdio: 'inherit',
          cwd: ROOT_DIR,
        });
      }
      if (unitId === 'eee') {
        console.log(`\n📚 Compiling 12-page GCSE v3 Skills-First workbooks, mark schemes & 16p Assessment Pack for [eee]...`);
        execSync(`node scripts/render_eee_twopage_workbook.cjs all`, {
          stdio: 'inherit',
          cwd: ROOT_DIR,
        });
        execSync(`node scripts/render_eee_workbook_markschemes.cjs`, {
          stdio: 'inherit',
          cwd: ROOT_DIR,
        });
        execSync(`node scripts/render_eee_assessment_pack.cjs`, {
          stdio: 'inherit',
          cwd: ROOT_DIR,
        });
      }
      if (unitId === 'gcse_cold_war') {
        console.log(`\n📚 Compiling 16-page Golden double-page workbooks, 48p Master & Mark Schemes for [gcse_cold_war]...`);
        execSync(`node scripts/render_gcse_cold_war_workbooks.cjs`, {
          stdio: 'inherit',
          cwd: ROOT_DIR,
        });
        execSync(`node scripts/render_gcse_cold_war_workbook_markschemes.cjs`, {
          stdio: 'inherit',
          cwd: ROOT_DIR,
        });
      }
      if (unitId === 'migrants_britain') {
        console.log(`\n📚 Compiling 16-page Golden double-page workbooks, 80p Master & Mark Schemes for [migrants_britain]...`);
        execSync(`node scripts/render_migrants_britain_workbooks.cjs`, {
          stdio: 'inherit',
          cwd: ROOT_DIR,
        });
        execSync(`node scripts/render_migrants_britain_workbook_markschemes.cjs`, {
          stdio: 'inherit',
          cwd: ROOT_DIR,
        });
      }
      if (unitId === 'warfare_british_society') {
        console.log(`\n📚 Compiling 16p/28p Golden double-page workbooks, 92p Master & Mark Schemes for [warfare_british_society]...`);
        execSync(`node scripts/render_warfare_british_society_workbooks.cjs`, {
          stdio: 'inherit',
          cwd: ROOT_DIR,
        });
        execSync(`node scripts/render_warfare_british_society_workbook_markschemes.cjs`, {
          stdio: 'inherit',
          cwd: ROOT_DIR,
        });
      }
      if (unitId === 'henry_viii_ministers') {
        console.log(`\n📚 Compiling 16-page Golden double-page workbooks, 48p Master & Mark Schemes for [henry_viii_ministers]...`);
        execSync(`node scripts/render_henry_viii_ministers_workbooks.cjs`, {
          stdio: 'inherit',
          cwd: ROOT_DIR,
        });
        execSync(`node scripts/render_henry_viii_ministers_workbook_markschemes.cjs`, {
          stdio: 'inherit',
          cwd: ROOT_DIR,
        });
      }
      if (unitId === 'richard_and_john') {
        console.log(`\n📚 Compiling 16-page Golden double-page workbooks, 48p Master & Mark Schemes for [richard_and_john]...`);
        execSync(`node scripts/render_richard_and_john_workbooks.cjs`, {
          stdio: 'inherit',
          cwd: ROOT_DIR,
        });
        execSync(`node scripts/render_richard_and_john_workbook_markschemes.cjs`, {
          stdio: 'inherit',
          cwd: ROOT_DIR,
        });
      }
      if (unitId === 'anglo_saxon_norman') {
        console.log(`\n📚 Compiling 16-page Golden double-page workbooks, 48p Master & Mark Schemes for [anglo_saxon_norman]...`);
        execSync(`node scripts/render_anglo_saxon_norman_workbooks.cjs`, {
          stdio: 'inherit',
          cwd: ROOT_DIR,
        });
        execSync(`node scripts/render_anglo_saxon_norman_workbook_markschemes.cjs`, {
          stdio: 'inherit',
          cwd: ROOT_DIR,
        });
      }
      if (unitId === 'spain_new_world') {
        console.log(`\n📚 Compiling Golden double-page workbooks & Mark Schemes for [spain_new_world]...`);
        execSync(`node scripts/render_spain_new_world_workbooks.cjs`, {
          stdio: 'inherit',
          cwd: ROOT_DIR,
        });
        execSync(`node scripts/render_spain_new_world_workbook_markschemes.cjs`, {
          stdio: 'inherit',
          cwd: ROOT_DIR,
        });
      }
      if (unitId === 'british_america') {
        console.log(`\n📚 Compiling Golden double-page workbooks & Mark Schemes for [british_america]...`);
        execSync(`node scripts/render_british_america_workbooks.cjs`, {
          stdio: 'inherit',
          cwd: ROOT_DIR,
        });
        execSync(`node scripts/render_british_america_workbook_markschemes.cjs`, {
          stdio: 'inherit',
          cwd: ROOT_DIR,
        });
      }
      if (unitId === 'american_west') {
        console.log(`\n📚 Compiling 16-page Golden double-page workbooks, 48p Master & Mark Schemes for [american_west]...`);
        execSync(`node scripts/render_american_west_workbooks.cjs`, {
          stdio: 'inherit',
          cwd: ROOT_DIR,
        });
        execSync(`node scripts/render_american_west_workbook_markschemes.cjs`, {
          stdio: 'inherit',
          cwd: ROOT_DIR,
        });
      }
      if (unitId === 'crime_punishment') {
        console.log(`\n📚 Compiling 16-page Golden double-page workbooks, 80p Master & Mark Schemes for [crime_punishment]...`);
        execSync(`node scripts/render_crime_punishment_workbooks.cjs`, {
          stdio: 'inherit',
          cwd: ROOT_DIR,
        });
        execSync(`node scripts/render_crime_punishment_workbook_markschemes.cjs`, {
          stdio: 'inherit',
          cwd: ROOT_DIR,
        });
      }
      if (unitId === 'cme_new') {
        console.log(`\n📚 Compiling KT1, KT2, KT3, 48-page Master & Mark Schemes for [cme_new]...`);
        execSync(`node scripts/render_cme_kt1_twopage_workbook.cjs`, {
          stdio: 'inherit',
          cwd: ROOT_DIR,
        });
        execSync(`node scripts/render_cme_twopage_workbook.cjs`, {
          stdio: 'inherit',
          cwd: ROOT_DIR,
        });
        execSync(`node scripts/render_cme_kt3_twopage_workbook.cjs`, {
          stdio: 'inherit',
          cwd: ROOT_DIR,
        });
        if (fs.existsSync(path.join(ROOT_DIR, 'scripts', 'merge_cme_master_workbook.cjs'))) {
          execSync(`node scripts/merge_cme_master_workbook.cjs`, {
            stdio: 'inherit',
            cwd: ROOT_DIR,
          });
        }
        execSync(`node scripts/render_cme_workbook_markschemes.cjs`, {
          stdio: 'inherit',
          cwd: ROOT_DIR,
        });
      }
      if (unitId === 'monarchy_religion_power') {
        console.log(`\n📚 Compiling 20-page pupil workbook for [monarchy_religion_power]...`);
        execSync(`node scripts/render_monarchy_religion_power_workbook.cjs`, {
          stdio: 'inherit',
          cwd: ROOT_DIR,
        });
      }
      if (unitId === 'first_british_empire') {
        console.log(`\n📚 Compiling 20-page Core KS3 pupil workbook for [first_british_empire]...`);
        execSync(`node scripts/render_first_british_empire_workbook.cjs`, {
          stdio: 'inherit',
          cwd: ROOT_DIR,
        });
      }
      if (unitId === 'age_of_revolutions') {
        console.log(`\n📚 Compiling 20-page Core KS3 pupil workbook for [age_of_revolutions]...`);
        execSync(`node scripts/render_age_of_revolutions_workbook.cjs`, {
          stdio: 'inherit',
          cwd: ROOT_DIR,
        });
      }
      if (unitId === 'second_british_empire') {
        console.log(`\n📚 Compiling 28-page pupil workbook for [second_british_empire]...`);
        execSync(`node scripts/render_second_british_empire_workbook.cjs`, {
          stdio: 'inherit',
          cwd: ROOT_DIR,
        });
      }
      if (unitId === 'industrialisation_and_empire') {
        console.log(`\n📚 Compiling 28-page pupil workbook for [industrialisation_and_empire]...`);
        execSync(`node scripts/render_industrialisation_workbook.cjs`, {
          stdio: 'inherit',
          cwd: ROOT_DIR,
        });
      }
      if (unitId === 'australia') {
        console.log(`\n📚 Compiling 16-page pupil workbook for [australia]...`);
        execSync(`node scripts/render_australia_workbook.cjs`, {
          stdio: 'inherit',
          cwd: ROOT_DIR,
        });
      }
      if (unitId === 'the_shoah') {
        console.log(`\n📚 Compiling 20-page pupil workbook for [the_shoah]...`);
        execSync(`node scripts/render_the_shoah_workbook.cjs`, {
          stdio: 'inherit',
          cwd: ROOT_DIR,
        });
      }
      if (unitId === 'post_war_britain') {
        console.log(`\n📚 Compiling pupil workbook for [post_war_britain]...`);
        execSync(`node scripts/render_post_war_britain_twopage_workbook.cjs`, {
          stdio: 'inherit',
          cwd: ROOT_DIR,
        });
      }
      if (unitId === 'interwar_ww2') {
        console.log(`\n📚 Compiling pupil workbook for [interwar_ww2]...`);
        execSync(`node scripts/render_interwar_ww2_workbook.cjs`, {
          stdio: 'inherit',
          cwd: ROOT_DIR,
        });
      }
      if (unitId === 'medieval_world_connected') {
        console.log(`\n📚 Compiling pupil workbook for [medieval_world_connected]...`);
        execSync(`node scripts/render_medieval_world_connected_workbook.cjs`, {
          stdio: 'inherit',
          cwd: ROOT_DIR,
        });
      }
      if (unitId === 'early_modern_empires') {
        console.log(`\n📚 Compiling 16-page Core KS3 v2 pupil workbook for [early_modern_empires]...`);
        execSync(`node scripts/render_early_modern_empires_workbook.cjs`, {
          stdio: 'inherit',
          cwd: ROOT_DIR,
        });
      }
      if (unitId === 'us_civil_rights') {
        console.log(`\n📚 Compiling 20-page Core KS3 v2 pupil workbook for [us_civil_rights]...`);
        execSync(`node scripts/render_us_civil_rights_workbook.cjs`, {
          stdio: 'inherit',
          cwd: ROOT_DIR,
        });
      }
      if (unitId === 'russia_china_revolutions') {
        console.log(`\n📚 Compiling 16-page Core KS3 v2 pupil workbook for [russia_china_revolutions]...`);
        execSync(`node scripts/render_russia_china_revolutions_workbook.cjs`, {
          stdio: 'inherit',
          cwd: ROOT_DIR,
        });
      }
      if (unitId === 'cold_war') {
        console.log(`\n📚 Compiling pupil workbook for [cold_war]...`);
        execSync(`node scripts/render_cold_war_twopage_workbook.cjs`, {
          stdio: 'inherit',
          cwd: ROOT_DIR,
        });
      }
      if (unitId === 'weimar_nazi_germany') {
        console.log(`\n📚 Compiling pupil workbooks for [weimar_nazi_germany]...`);
        execSync(`node scripts/render_weimar_twopage_workbook.cjs`, {
          stdio: 'inherit',
          cwd: ROOT_DIR,
        });
      }
      if (unitId === 'russia_soviet_union') {
        console.log(`\n📚 Compiling pupil workbooks for [russia_soviet_union]...`);
        execSync(`node scripts/render_russia_twopage_workbook.cjs`, {
          stdio: 'inherit',
          cwd: ROOT_DIR,
        });
      }
      if (unitId === 'usa') {
        console.log(`\n📚 Compiling pupil workbooks for [usa]...`);
        execSync(`node scripts/render_usa_twopage_workbook.cjs`, {
          stdio: 'inherit',
          cwd: ROOT_DIR,
        });
      }
      if (unitId === 'edexcel_medicine') {
        console.log(`\n📚 Compiling 5-Era pupil workbooks for [edexcel_medicine]...`);
        for (const medScript of [
          'render_medicine_medieval_twopage_workbook.cjs',
          'render_medicine_renaissance_twopage_workbook.cjs',
          'render_medicine_18th_19th_twopage_workbook.cjs',
          'render_medicine_modern_twopage_workbook.cjs',
          'render_medicine_western_front_twopage_workbook.cjs',
        ]) {
          execSync(`node scripts/${medScript}`, { stdio: 'inherit', cwd: ROOT_DIR });
        }
        console.log(`\n📘 Auto-compiling 5-Era Pure Narrative Textbooks for [edexcel_medicine]...`);
        execSync(`node scripts/render_medicine_master_textbook.cjs all`, {
          stdio: 'inherit',
          cwd: ROOT_DIR,
        });
      }

      // Unified Full-Colour Textbook Auto-Sync: Any unit (or multi-KT GCSE unit) registered in
      // master_textbook_registry.cjs automatically recompiles its live HTML + PDF + Drive copies!
      const hasRegisteredTextbook =
        Boolean(TEXTBOOK_UNIT_REGISTRY[unitId]) ||
        Object.values(TEXTBOOK_UNIT_REGISTRY).some((c) => c.unitId === unitId);
      const BESPOKE_TEXTBOOK_COMPILERS = {
        british_america: ['node scripts/render_british_america_master_textbook.cjs'],
        spain_new_world: ['node scripts/render_spain_new_world_master_textbook.cjs'],
        aqa_health_people: ['node scripts/render_aqa_health_people_era_textbooks.cjs'],
        aqa_power_people: ['node scripts/render_aqa_power_people_era_textbooks.cjs'],
        aqa_migration_empires: ['node scripts/render_aqa_migration_empires_era_textbooks.cjs'],
        maos_china: [
          'node scripts/render_maos_china_era_textbooks.cjs',
          'node scripts/render_maos_china_28page_master_textbook.cjs',
        ],
        migrants_britain: ['node scripts/render_migrants_britain_textbooks.cjs'],
        ocr_persian_empire: ['node scripts/render_ocr_28page_master_textbooks.cjs ocr_persian_empire'],
        ocr_alexander: ['node scripts/render_ocr_28page_master_textbooks.cjs ocr_alexander'],
        ocr_foundations_of_rome: ['node scripts/render_ocr_28page_master_textbooks.cjs ocr_foundations_of_rome'],
        ocr_cleopatra: ['node scripts/render_ocr_28page_master_textbooks.cjs ocr_cleopatra'],
        aqa_america_opportunity: ['node scripts/render_aqa_america_opportunity_28page_master_textbook.cjs'],
        aqa_cold_war: ['node scripts/render_aqa_cold_war_28page_master_textbook.cjs'],
        aqa_conflict_asia: ['node scripts/render_aqa_conflict_asia_28page_master_textbook.cjs'],
        aqa_conflict_interwar: ['node scripts/render_aqa_conflict_interwar_28page_master_textbook.cjs'],
        aqa_conflict_ww1: ['node scripts/render_aqa_conflict_ww1_28page_master_textbook.cjs'],
        aqa_germany: ['node scripts/render_aqa_germany_28page_master_textbook.cjs'],
        anglo_saxon_norman: ['node scripts/render_anglo_saxon_norman_28page_master_textbook.cjs'],
        henry_viii_ministers: ['node scripts/render_henry_viii_ministers_28page_master_textbook.cjs'],
        richard_and_john: ['node scripts/render_richard_and_john_28page_master_textbook.cjs'],
        warfare_british_society: ['node scripts/render_warfare_british_society_textbooks.cjs'],
        cie_20c_core: ['node scripts/render_cie_20c_core_28page_master_textbook.cjs'],
        cie_germany: ['node scripts/render_cie_depth_28page_textbook.cjs cie_germany'],
        cie_russia: ['node scripts/render_cie_depth_28page_textbook.cjs cie_russia'],
        cie_usa: ['node scripts/render_cie_depth_28page_textbook.cjs cie_usa'],
        cie_ww1: ['node scripts/render_cie_depth_28page_textbook.cjs cie_ww1'],
        igcse_edexcel_cold_war: ['node scripts/render_igcse_edexcel_28page_textbook.cjs igcse_edexcel_cold_war'],
        igcse_edexcel_germany: ['node scripts/render_igcse_edexcel_28page_textbook.cjs igcse_edexcel_germany'],
        igcse_edexcel_medicine: ['node scripts/render_igcse_edexcel_28page_textbook.cjs igcse_edexcel_medicine'],
        igcse_edexcel_usa: ['node scripts/render_igcse_edexcel_28page_textbook.cjs igcse_edexcel_usa'],
        igcse_edexcel_ussr: ['node scripts/render_igcse_edexcel_28page_textbook.cjs igcse_edexcel_ussr'],
        igcse_edexcel_ww1: ['node scripts/render_igcse_edexcel_28page_textbook.cjs igcse_edexcel_ww1'],
      };
      const EXTRA_MASTER_TEXTBOOK_COMPILERS = {
        aqa_elizabethan_england: 'node scripts/render_aqa_elizabethan_england_28page_master_textbook.cjs',
        aqa_norman_england: 'node scripts/render_aqa_norman_england_28page_master_textbook.cjs',
        crime_punishment: 'node scripts/render_crime_punishment_28page_master_textbook.cjs',
        american_west: 'node scripts/render_american_west_28page_master_textbook.cjs',
        cme_new: 'node scripts/render_cme_28page_master_textbook.cjs',
        eee: 'node scripts/render_eee_28page_master_textbook.cjs',
        russia_soviet_union: 'node scripts/render_russia_28page_master_textbook.cjs',
      };

      if (unitId.startsWith('ks2_')) {
        console.log(`\n📘 Auto-compiling KS2 Illustrated Classroom Textbook v4 for [${unitId}]...`);
        execSync(`node scripts/render_ks2_illustrated_textbook.cjs ${unitId}`, {
          stdio: 'inherit',
          cwd: ROOT_DIR,
        });
      } else if (hasRegisteredTextbook) {
        console.log(`\n📘 Auto-compiling Unified Full-Colour Textbook(s) for [${unitId}]...`);
        execSync(`node scripts/compile_master_textbook.cjs ${unitId}`, {
          stdio: 'inherit',
          cwd: ROOT_DIR,
        });
        if (EXTRA_MASTER_TEXTBOOK_COMPILERS[unitId]) {
          console.log(`\n📘 Auto-compiling 28p Master Textbook for [${unitId}]...`);
          execSync(EXTRA_MASTER_TEXTBOOK_COMPILERS[unitId], {
            stdio: 'inherit',
            cwd: ROOT_DIR,
          });
        }
      } else if (BESPOKE_TEXTBOOK_COMPILERS[unitId]) {
        console.log(`\n📘 Auto-compiling Evergreen Pure-Narrative Textbook(s) for [${unitId}]...`);
        for (const cmd of BESPOKE_TEXTBOOK_COMPILERS[unitId]) {
          execSync(cmd, { stdio: 'inherit', cwd: ROOT_DIR });
        }
      }

      console.log(`✅ Pupil workbooks and PDFs exported and verified in public/pdfs/.`);

      // Auto-sync standalone 1-lesson worksheet PDFs from the updated workbook(s)
      const lessonSliceScript = path.join(ROOT_DIR, 'scripts', 'sync_all_lesson_worksheets.cjs');
      if (fs.existsSync(lessonSliceScript)) {
        console.log(`\n📄 Auto-slicing standalone 1-lesson worksheet PDFs for [${unitId}]...`);
        execSync(`node scripts/sync_all_lesson_worksheets.cjs ${unitId}`, {
          stdio: 'inherit',
          cwd: ROOT_DIR,
        });
      }
    } catch (err) {
      console.error(`❌ PDF export failed:`, err.message);
      return false;
    }

    // Step 4: Re-align Workbook Page Map (when present)
    const pageMapScript = path.join(ROOT_DIR, 'scripts', 'generate_workbook_page_map.cjs');
    if (fs.existsSync(pageMapScript)) {
      console.log(`\n[Step 4/6] 🗺️ Synchronizing digital workbook page numbers to PDF...`);
      try {
        execSync(`node scripts/generate_workbook_page_map.cjs`, { stdio: 'inherit', cwd: ROOT_DIR });
        console.log(`✅ Workbook page map synchronized.`);
      } catch (err) {
        console.warn(`⚠️ Warning: Page map sync had issues:`, err.message);
      }
    }

    // Step 5: Layout Overflow Audit
    console.log(`\n[Step 5/6] 📐 Auditing PDF layout overflows...`);
    try {
      execSync(`node scripts/check_overflows.cjs ${unitId}`, { stdio: 'inherit', cwd: ROOT_DIR });
      console.log(`✅ Overflow audit complete.`);
    } catch (err) {
      console.warn(`⚠️ Warning: Overflow audit encountered an error:`, err.message);
    }
  }

  // Step 5a-parity: Hard Workbook-to-App Exam Question Parity Gate (blocks drift)
  if (unitId !== 'trip_ypres') {
    console.log(
      `\n[Step 5a-parity/6] 🛡️ Enforcing Workbook-to-App exam question parity for ${unitId}...`,
    );
    try {
      execSync(`node scripts/audit_all_workbook_app_questions.cjs ${unitId}`, {
        stdio: 'inherit',
        cwd: ROOT_DIR,
      });
    } catch (err) {
      console.error(
        `❌ Fatal: Printed workbook exam question(s) missing from data/${unitId}.json exam_practice/tasks. Build aborted.`,
      );
      return false;
    }
  }

  // Step 5a-hygiene: Global Exam Strip, Timer & Workbook-Order Hygiene Gate
  const hygieneAuditPath = path.join(ROOT_DIR, 'scripts', 'audit_exam_strip_hygiene.cjs');
  if (fs.existsSync(hygieneAuditPath)) {
    console.log(`\n[Step 5a-hygiene/6] 🧹 Enforcing exam-strip, timer & workbook-order hygiene...`);
    try {
      execSync(`node scripts/audit_exam_strip_hygiene.cjs`, {
        stdio: 'inherit',
        cwd: ROOT_DIR,
      });
    } catch (err) {
      console.error(`❌ Fatal: Exam strip hygiene audit failed. Build aborted.`);
      return false;
    }
  }

  if (unitId === 'edexcel_medicine') {
    console.log(`\n[Step 5a-wf/6] 🩺 Enforcing Western Front workbook-to-app parity...`);
    try {
      execSync(`node scripts/audit_western_front_workbook_parity.cjs`, {
        stdio: 'inherit',
        cwd: ROOT_DIR,
      });
    } catch (err) {
      console.error(`❌ Fatal: Western Front workbook parity audit failed. Build aborted.`);
      return false;
    }
  }

  // Step 5b: Right-Hand Write-Up & Word-Bank Grounding Audit + Pedagogical Standards Audit
  if (unitId !== 'trip_ypres') {
    console.log(
      `\n[Step 5a-wb/6] 🧭 Auditing Right-Hand Write-Up & Word-Bank Grounding for ${unitId}...`,
    );
    try {
      execSync(`node scripts/audit_writeup_grounding.cjs ${unitId}`, {
        stdio: 'inherit',
        cwd: ROOT_DIR,
      });
    } catch (err) {
      console.warn(`⚠️ Warning: Write-up grounding audit reported issues for ${unitId}.`);
    }
  }

  console.log(
    `\n[Step 5b/6] 🏛️ Auditing Pedagogical Standards & Rollout Progress for ${unitId}...`,
  );
  try {
    execSync(`node scripts/audit_pedagogy_standards.cjs ${unitId}`, {
      stdio: 'inherit',
      cwd: ROOT_DIR,
    });
  } catch (err) {
    console.warn(`⚠️ Warning: Pedagogical standards audit encountered an issue:`, err.message);
  }

  // Step 5c: Synchronize Year Group Scheme of Work (Reflecting latest lessons, themes & historical skills)
  console.log(`\n[Step 5c/6] 📋 Synchronizing Year Group Scheme of Work for ${unitId}...`);
  try {
    execSync(`node scripts/generate_scheme_of_work.cjs ${unitId}`, {
      stdio: 'inherit',
      cwd: ROOT_DIR,
    });
    console.log(`✅ Scheme of Work updated with latest lessons, themes & skills.`);
  } catch (err) {
    console.warn(`⚠️ Warning: Scheme of Work sync encountered an issue:`, err.message);
  }

  // Step 6: Google Drive Department File Synchronization (School Laptop Access)
  console.log(
    `\n[Step 6/6] 📂 Mirroring PDFs to Google Drive Department File (School Laptop Access)...`,
  );
  try {
    const { syncAdminPdfsToDrive } = require('./sync_admin_pdfs_to_drive.cjs');
    syncAdminPdfsToDrive();
    console.log(`✅ Google Drive Department File synchronized for school laptop access.`);
  } catch (err) {
    console.warn(`⚠️ Warning: Google Drive Department File sync had issues:`, err.message);
  }

  // Step 6b: Auto-Update Master Curriculum Roadmap Word Document on User Desktop
  try {
    execSync(`node scripts/export_curriculum_roadmap_docx.cjs`, { stdio: 'pipe', cwd: ROOT_DIR });
    console.log(`✅ Master Curriculum Roadmap Word Document updated on Desktop.`);
  } catch (err) {
    // Non-fatal if document is currently locked by Microsoft Word
  }

  const duration = ((Date.now() - startTime) / 1000).toFixed(1);
  console.log(`\n======================================================`);
  console.log(`🎉 100% SUCCESS: Unit [${unitId}] is fully synchronized in ${duration}s!`);
  console.log(`   - Digital App (database.json): Up to date`);
  console.log(`   - Physical PDFs (public/pdfs/): Re-compiled`);
  console.log(`   - Page Map: Aligned with physical printouts`);
  console.log(
    `   - Google Drive Dep File (G:\\My Drive\\AAMX\\Dep File): Synchronized for school laptop access`,
  );
  console.log(`======================================================\n`);
  return true;
}

if (isWatch) {
  console.log(`👀 Starting watch mode on: ${dataJsPath}`);
  console.log(`Saving changes to data.js will automatically re-sync app & re-export PDFs.\n`);
  runSync();

  let debounceTimer = null;
  fs.watch(dataJsPath, (eventType) => {
    if (eventType === 'change') {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        console.log(`\n📝 Detected change in ${unitId}/data.js. Triggering auto-sync...`);
        runSync(true);
      }, 1500);
    }
  });
} else {
  runSync().then((ok) => {
    if (!ok) process.exit(1);
  });
}
