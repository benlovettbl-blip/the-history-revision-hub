const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT_DIR, 'data');
const UNITS_DIR = path.join(ROOT_DIR, 'units');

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

function discoverCanonicalUnits() {
  return fs
    .readdirSync(DATA_DIR)
    .filter((f) => !isSkippedNonUnitFile(f))
    .sort()
    .map((f) => {
      try {
        const raw = JSON.parse(fs.readFileSync(path.join(DATA_DIR, f), 'utf8'));
        const u = raw && (raw.data || raw);
        if (!u || !Array.isArray(u.lessons)) return null;
        return f.replace(/\.json$/, '');
      } catch (_) {
        return null;
      }
    })
    .filter(Boolean);
}

function discoverV2Units() {
  if (!fs.existsSync(UNITS_DIR)) return [];
  return fs
    .readdirSync(UNITS_DIR)
    .filter((u) => fs.existsSync(path.join(UNITS_DIR, u, 'data_v2_4act.js')))
    .sort();
}

async function loadUnitData(unitId, isV2, targetFileName) {
  if (!isV2) {
    const jsonPath = path.join(DATA_DIR, `${unitId}.json`);
    if (fs.existsSync(jsonPath)) {
      const raw = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
      return raw && (raw.data || raw);
    }
  }
  const dataPath = path.join(UNITS_DIR, unitId, targetFileName);
  if (!fs.existsSync(dataPath)) return null;
  globalThis.window = globalThis.window || {};
  globalThis.window.UNIT_DATA = undefined;
  const mod = await import(pathToFileURL(dataPath).href);
  return mod.default || mod.unitData || globalThis.window.UNIT_DATA;
}

/**
 * Automated Source-to-Act Alignment Guardrail
 * Verifies that every (<span class="archival-meta-tag">Source X</span>) text citation
 * in an Act narrative block has a corresponding block.source attached to that exact block
 * (or in lesson.sources) with a matching source letter.
 */
async function runAudit() {
  const args = process.argv.slice(2);
  const isV2 = args.includes('--v2');
  const targetUnitArg = args.find((a) => !a.startsWith('--'));
  const targetFileName = isV2 ? 'data_v2_4act.js' : 'data.js';

  const unitsToAudit = targetUnitArg
    ? [targetUnitArg]
    : isV2
      ? discoverV2Units()
      : discoverCanonicalUnits();

  console.log('====================================================');
  console.log(`🔍 SOURCE-TO-ACT ALIGNMENT AUDITOR${isV2 ? ' (4-Act V2)' : ''}`);
  console.log('====================================================');
  console.log(`Auditing ${unitsToAudit.length} unit(s)...\n`);

  let totalErrors = 0;
  let totalCitationsChecked = 0;
  let totalBlocksChecked = 0;
  let totalUnitsAudited = 0;

  for (const unitId of unitsToAudit) {
    try {
      const unitData = await loadUnitData(unitId, isV2, targetFileName);
      if (!unitData || !Array.isArray(unitData.lessons)) {
        continue;
      }

      totalUnitsAudited++;
      let unitErrors = 0;
      console.log(`▶ Unit: [${unitId}] (${unitData.lessons.length} lessons)`);

      unitData.lessons.forEach((lesson, lIdx) => {
        const lessonId = lesson.id || `lesson_${lIdx + 1}`;
        (lesson.narrative_blocks || []).forEach((block, bIdx) => {
          totalBlocksChecked++;
          const actNum = bIdx + 1;
          const text = block.text || '';

          // Match <span class="archival-meta-tag">Source X</span> or similar
          const citationRegex = /<span class=["']archival-meta-tag["']>Source\s+([A-Z])<\/span>/gi;
          const matches = [...text.matchAll(citationRegex)];

          matches.forEach((m) => {
            totalCitationsChecked++;
            const citedLetter = m[1].toUpperCase();

            // Check block.source (legacy), block.sources, or lesson.sources (3-layer gold standard)
            let matchingSource = null;
            if (block.source) {
              const blockLetter =
                block.source.letter?.toUpperCase() ||
                (block.source.title || '').match(/Source\s+([A-Z])\b/i)?.[1]?.toUpperCase();
              if (blockLetter === citedLetter) {
                matchingSource = block.source;
              }
            }

            if (!matchingSource && Array.isArray(block.sources)) {
              matchingSource = block.sources.find((s) => {
                const sLetter =
                  s.letter?.toUpperCase() ||
                  (s.title || '').match(/Source\s+([A-Z])\b/i)?.[1]?.toUpperCase();
                return sLetter === citedLetter;
              });
            }

            if (!matchingSource && Array.isArray(lesson.sources)) {
              matchingSource = lesson.sources.find((s) => {
                const sLetter =
                  s.letter?.toUpperCase() ||
                  (s.title || '').match(/Source\s+([A-Z])\b/i)?.[1]?.toUpperCase();
                return sLetter === citedLetter;
              });
            }

            if (!matchingSource) {
              console.error(
                `  ❌ [${unitId} | ${lessonId} | Act ${actNum}] Text cites Source ${citedLetter} via archival-meta-tag, but NO matching source found in block.source, block.sources, or lesson.sources!`,
              );
              unitErrors++;
              totalErrors++;
            }
          });
        });
      });

      if (unitErrors === 0) {
        console.log(`  ✅ [${unitId}] Clean alignment across all Acts.`);
      }
    } catch (err) {
      console.error(`  ❌ Error loading unit "${unitId}":`, err.message);
      totalErrors++;
    }
  }

  console.log('\n====================================================');
  console.log(
    `Audited ${totalUnitsAudited} unit(s), ${totalBlocksChecked} narrative blocks. Verified ${totalCitationsChecked} archival source citations.`,
  );

  if (totalErrors > 0) {
    console.error(`❌ FAILED: Found ${totalErrors} source-to-act alignment error(s).`);
    process.exit(1);
  } else {
    console.log(
      '🎉 100% CLEAN: Every cited archival source perfectly aligns with its parent Act block!',
    );
    process.exit(0);
  }
}

runAudit();
