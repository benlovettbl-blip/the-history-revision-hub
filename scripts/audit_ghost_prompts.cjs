const fs = require('fs');
const path = require('path');

const DATA_DIR = path.resolve(__dirname, '..', 'data');
const SKIP_NON_UNIT_JSONS = new Set(['first_fleet.json', 'temp_water_backup.json']);

function isSkippedNonUnitFile(fileName) {
  return (
    !fileName.endsWith('.json') ||
    SKIP_NON_UNIT_JSONS.has(fileName) ||
    fileName.endsWith('_spec.json') ||
    fileName.includes('backup') ||
    fileName.includes('manifest')
  );
}

function discoverGcseUnits() {
  return fs
    .readdirSync(DATA_DIR)
    .filter((f) => !isSkippedNonUnitFile(f))
    .sort()
    .map((f) => {
      try {
        const raw = JSON.parse(fs.readFileSync(path.join(DATA_DIR, f), 'utf8'));
        const u = raw && (raw.data || raw);
        if (!u || !Array.isArray(u.lessons)) return null;
        const id = f.replace(/\.json$/, '');
        const s = String(u.stage || u.key_stage || u.level || u.keyStage || '').toLowerCase();
        if (id.startsWith('ks1_') || s === 'ks1') return null;
        if (id.startsWith('ks2_') || s === 'ks2') return null;
        if (s === 'gcse' || s === 'ks4' || /^(aqa_|ocr_|cie_|igcse_|gcse_)/.test(id)) return id;
        return null;
      } catch (_) {
        return null;
      }
    })
    .filter(Boolean);
}

async function scanGhostPrompts() {
  const units = discoverGcseUnits();
  console.log('======================================================');
  console.log(`🔍 AUDITING ${units.length} GCSE/iGCSE UNITS FOR GHOST SOURCE PROMPTS`);
  console.log('======================================================');

  let totalGhosts = 0;
  let totalLessons = 0;

  for (const u of units) {
    const jsonPath = path.join(DATA_DIR, `${u}.json`);
    if (!fs.existsSync(jsonPath)) continue;
    const raw = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
    const d = raw.data || raw;
    const lessons = Array.isArray(d) ? d : d.lessons || [];
    totalLessons += lessons.length;

    console.log(`\n▶ Unit: [${u}] (${lessons.length} lessons)`);
    let unitGhosts = 0;

    lessons.forEach((l, lIdx) => {
      const lessonNum = lIdx + 1;
      const tasks = l.tasks || [];
      const sourcesAvailable = new Set();

      if (l.sources) {
        l.sources.forEach((s) => {
          const m = (s.title || s.letter || '').match(/Source\s+([A-Z])/i);
          if (m) sourcesAvailable.add(m[1].toUpperCase());
          else if (s.letter) sourcesAvailable.add(s.letter.toUpperCase());
        });
      }

      (l.narrative_blocks || []).forEach((b) => {
        if (b.source) {
          const m = (b.source.title || b.source.letter || '').match(/Source\s+([A-Z])/i);
          if (m) sourcesAvailable.add(m[1].toUpperCase());
        }
        if (b.sources && Array.isArray(b.sources)) {
          b.sources.forEach((s) => {
            const m = (s.title || s.letter || '').match(/Source\s+([A-Z])/i);
            if (m) sourcesAvailable.add(m[1].toUpperCase());
          });
        }
      });

      if (l.exam_practice && l.exam_practice.stimulus) {
        l.exam_practice.stimulus.forEach((s) => {
          const m = (s.title || '').match(/Source\s+([A-Z])/i);
          if (m) sourcesAvailable.add(m[1].toUpperCase());
        });
      }

      // Check tasks (case-sensitive so prose like "what type of source I could use" is not misread as "Source I")
      tasks.forEach((t, tIdx) => {
        const q = t.question || t.prompt || '';
        const matches = q.match(/\bSource\s+([A-Z])\b/g);
        if (matches) {
          matches.forEach((m) => {
            const letter = m.replace(/Source\s+/, '').toUpperCase();
            if (!sourcesAvailable.has(letter)) {
              console.log(
                `  ❌ [L${lessonNum} Task ${tIdx + 1}] Ghost reference to "${m}" in question: "${q.slice(0, 70)}..."`,
              );
              console.log(
                `     Available sources in lesson: [${Array.from(sourcesAvailable).join(', ') || 'NONE'}]`,
              );
              unitGhosts++;
              totalGhosts++;
            }
          });
        }
      });

      // Also check exam questions
      const examQuestions = (l.exam_practice && l.exam_practice.questions) || [];
      examQuestions.forEach((eq, eqIdx) => {
        const q = eq.question || eq.prompt || '';
        const matches = q.match(/\bSource\s+([A-Z])\b/g);
        if (matches) {
          matches.forEach((m) => {
            const letter = m.replace(/Source\s+/, '').toUpperCase();
            if (!sourcesAvailable.has(letter)) {
              console.log(
                `  ❌ [L${lessonNum} Exam Q${eqIdx + 1}] Ghost reference to "${m}" in exam question: "${q.slice(0, 70)}..."`,
              );
              console.log(
                `     Available sources in lesson: [${Array.from(sourcesAvailable).join(', ') || 'NONE'}]`,
              );
              unitGhosts++;
              totalGhosts++;
            }
          });
        }
      });
    });

    if (unitGhosts === 0) {
      console.log(`  🎉 100% CLEAN: Zero ghost source references detected in [${u}].`);
    } else {
      console.log(`  ⚠️ Detected ${unitGhosts} ghost reference(s) in [${u}].`);
    }
  }

  console.log('\n======================================================');
  console.log(`Audited ${units.length} GCSE/iGCSE units (${totalLessons} lessons).`);
  if (totalGhosts > 0) {
    console.error(`❌ Audit failed: ${totalGhosts} ghost source prompt(s) detected!`);
    process.exit(1);
  } else {
    console.log(
      `🎉 100% CLEAN: All ${units.length} GCSE/iGCSE units' tasks and exam questions have valid source residency.`,
    );
    process.exit(0);
  }
}

scanGhostPrompts();
