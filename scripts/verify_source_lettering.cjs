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

async function loadUnitData(unitId) {
  const jsonPath = path.join(DATA_DIR, `${unitId}.json`);
  if (fs.existsSync(jsonPath)) {
    const raw = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
    return raw && (raw.data || raw);
  }
  const dataPath = path.join(UNITS_DIR, unitId, 'data.js');
  if (!fs.existsSync(dataPath)) return null;
  globalThis.window = globalThis.window || {};
  globalThis.window.UNIT_DATA = undefined;
  const mod = await import(pathToFileURL(dataPath).href);
  return mod.default || mod.unitData || globalThis.window.UNIT_DATA;
}

/**
 * Universal Source Lettering & Sequencing Linter
 * Ensures across all canonical units:
 * 1. Zero forbidden sub-indices (e.g., Source A2, B2, C1).
 * 2. Strictly sequential source lettering (Source A, Source B, Source C...).
 * 3. Zero duplicate source letters within any individual lesson.
 * 4. Zero skips in the lettering alphabet.
 * 5. Zero forbidden legacy phrases (e.g. "Source Detective").
 */
async function runLinter() {
  const targetUnitArg = process.argv[2];
  const unitsToAudit = targetUnitArg ? [targetUnitArg] : discoverCanonicalUnits();

  console.log('====================================================');
  console.log('📜 CURRICULUM SOURCE LETTERING & SEQUENCE LINTER');
  console.log('====================================================');
  console.log(`Auditing ${unitsToAudit.length} unit(s)...\n`);

  let totalErrors = 0;
  let totalSourcesAudited = 0;
  let totalLessonsAudited = 0;
  let totalUnitsAudited = 0;

  for (const unitId of unitsToAudit) {
    try {
      const unitData = await loadUnitData(unitId);
      if (!unitData || !Array.isArray(unitData.lessons)) {
        console.warn(`⚠️ Unit "${unitId}" has no valid lessons array, skipping.`);
        continue;
      }

      totalUnitsAudited++;
      console.log(`▶ Unit: [${unitId}] (${unitData.lessons.length} lessons)`);

      unitData.lessons.forEach((lesson, lIdx) => {
        totalLessonsAudited++;
        const lessonNum = lIdx + 1;
        const sourceEntries = [];

        // 1. Primary Source
        if (lesson.primary_source) {
          sourceEntries.push({
            location: 'lesson.primary_source',
            title: lesson.primary_source.title || '',
            caption: lesson.primary_source.caption || '',
          });
        }

        // 2. Narrative Blocks (sources, image_caption, images[])
        if (Array.isArray(lesson.narrative_blocks)) {
          lesson.narrative_blocks.forEach((block, bIdx) => {
            // Block written source
            if (block.source) {
              sourceEntries.push({
                location: `narrative_blocks[${bIdx}].source`,
                title: block.source.title || '',
                caption: block.source.caption || '',
              });
            }
            // Block single visual source caption
            if (block.image_caption) {
              sourceEntries.push({
                location: `narrative_blocks[${bIdx}].image_caption`,
                title: block.image_caption,
                caption: block.image_caption,
              });
            }
            // Block multiple images
            if (Array.isArray(block.images)) {
              block.images.forEach((img, imgIdx) => {
                const cap = img.caption || img.image_caption || '';
                if (cap) {
                  sourceEntries.push({
                    location: `narrative_blocks[${bIdx}].images[${imgIdx}]`,
                    title: cap,
                    caption: cap,
                  });
                }
              });
            }
          });
        }

        // 3. Lesson-level sources array (only add if not already mirrored in primary_source or narrative_blocks)
        if (Array.isArray(lesson.sources)) {
          lesson.sources.forEach((s, sIdx) => {
            const sTitle = (s.title || '').trim();
            const sLetterMatch = sTitle.match(/Source\s+([A-Z]\d?)\b/i);
            const sLetter =
              (sLetterMatch && sLetterMatch[1].toUpperCase()) ||
              (s.letter && String(s.letter).trim().toUpperCase()) ||
              null;

            // Check if this source letter is already present in sourceEntries
            const alreadyPresent =
              Boolean(sLetter) &&
              sourceEntries.some((existing) => {
                const exMatch = (existing.title || '').match(/Source\s+([A-Z]\d?)\b/i);
                const exLetter =
                  (exMatch && exMatch[1].toUpperCase()) ||
                  (existing.letter && String(existing.letter).trim().toUpperCase()) ||
                  null;
                return exLetter === sLetter;
              });

            if (!alreadyPresent) {
              sourceEntries.push({
                location: `sources[${sIdx}]`,
                title: s.title || '',
                caption: s.caption || '',
                letter: s.letter ? String(s.letter).trim().toUpperCase() : null,
              });
            }
          });
        }

        // Parse and audit source letters
        const parsedLetters = [];
        const seenLetters = new Map();

        sourceEntries.forEach((entry) => {
          totalSourcesAudited++;
          const textToCheck = `${entry.title} ${entry.caption}`;

          // Check forbidden phrase: "Source Detective"
          if (/Source\s*Detective/i.test(textToCheck)) {
            console.error(
              `  ❌ [${unitId} L${lessonNum}] Contains forbidden legacy phrase 'Source Detective' at ${entry.location}`,
            );
            totalErrors++;
          }

          // Check forbidden sub-indices like Source A1, Source A2, Source B2
          const subIndexMatch = textToCheck.match(/Source\s+([A-Z]\d+)\b/i);
          if (subIndexMatch) {
            console.error(
              `  ❌ [${unitId} L${lessonNum}] Forbidden sub-index found: "${subIndexMatch[0]}" at ${entry.location}`,
            );
            totalErrors++;
          }

          // Extract primary source letter: "Source A", "Source B", etc.
          // Fall back to explicit entry.letter (e.g., "Reference Map:" sources) when title omits "Source X"
          const letterMatches = [...textToCheck.matchAll(/(?:^|[^a-zA-Z0-9])Source\s+([A-Z])\b/gi)];
          if (letterMatches.length > 0) {
            letterMatches.forEach((m) => {
              const letter = m[1].toUpperCase();
              parsedLetters.push({
                letter,
                location: entry.location,
                snippet: entry.title.slice(0, 55).trim(),
              });
            });
          } else if (entry.letter && /^[A-Z]$/.test(entry.letter)) {
            parsedLetters.push({
              letter: entry.letter,
              location: entry.location,
              snippet: entry.title.slice(0, 55).trim(),
            });
          }
        });

        // Check for duplicates
        parsedLetters.forEach((p) => {
          if (seenLetters.has(p.letter)) {
            const prev = seenLetters.get(p.letter);
            if (prev.location !== p.location) {
              console.error(
                `  ❌ [${unitId} L${lessonNum}] Duplicate 'Source ${p.letter}' found!\n` +
                  `       First at: ${prev.location} ("${prev.snippet}")\n` +
                  `       Second at: ${p.location} ("${p.snippet}")`,
              );
              totalErrors++;
            }
          } else {
            seenLetters.set(p.letter, p);
          }
        });

        // Check strictly sequential lettering (A, B, C...)
        const distinctLetters = Array.from(seenLetters.keys()).sort();
        if (distinctLetters.length > 0) {
          distinctLetters.forEach((letter, idx) => {
            const expectedLetter = String.fromCharCode(65 + idx);
            if (letter !== expectedLetter) {
              console.error(
                `  ❌ [${unitId} L${lessonNum}] Broken letter sequence! Expected 'Source ${expectedLetter}', but found 'Source ${letter}'. Full list: [${distinctLetters.join(
                  ', ',
                )}]`,
              );
              totalErrors++;
            }
          });
        }
      });
    } catch (err) {
      console.error(`🚨 Fatal error reading unit [${unitId}]:`, err.message);
      totalErrors++;
    }
  }

  // ====================================================
  // 2. COMPILED TEXTBOOK SPREAD SOURCE AUDIT
  // ====================================================
  console.log('\n====================================================');
  console.log('📖 COMPILED TEXTBOOK SPREAD SOURCE LETTERING AUDIT');
  console.log('====================================================');

  const publicUnitsDir = path.resolve(__dirname, '../public/units');
  for (const unitId of unitsToAudit) {
    const textbookHtmlPath = path.join(publicUnitsDir, unitId, 'textbook_PUBLISHER.html');
    if (!fs.existsSync(textbookHtmlPath)) {
      continue;
    }

    const tbHtml = fs.readFileSync(textbookHtmlPath, 'utf8');
    const pageMatches = [...tbHtml.matchAll(/data-page="(\d+)"/g)];
    const maxPages =
      pageMatches.length > 0 ? Math.max(...pageMatches.map((m) => parseInt(m[1], 10))) : 14;

    for (let pLeft = 2; pLeft < maxPages; pLeft += 2) {
      const pRight = pLeft + 1;
      const lessonNum = pLeft / 2;
      const spreadChunk =
        (tbHtml.split(`data-page="${pLeft}"`)[1] || '').split(`data-page="${pRight + 1}"`)[0] || '';

      const badges = [
        ...spreadChunk.matchAll(/<span class="[^"]*source-badge[^"]*">([\s\S]*?)<\/span>/gi),
      ]
        .map((m) =>
          m[1]
            .replace(/<[^>]+>/g, '')
            .trim()
            .toUpperCase(),
        )
        .filter((b) => b.startsWith('SOURCE '));

      if (badges.length > 0) {
        const letters = badges.map((b) => b.replace('SOURCE ', '').trim());
        const seen = new Set();
        const duplicates = [];
        letters.forEach((l) => {
          if (seen.has(l)) duplicates.push(l);
          seen.add(l);
        });

        if (duplicates.length > 0) {
          console.error(
            `  ❌ [${unitId} Textbook Pages ${pLeft}–${pRight} / L${lessonNum}] Duplicate source letter on facing spread: [${duplicates.join(', ')}]! Full spread badges: [${badges.join(', ')}]`,
          );
          totalErrors++;
        }

        const distinctLetters = Array.from(seen).sort();
        distinctLetters.forEach((letter, idx) => {
          const expected = String.fromCharCode(65 + idx);
          if (letter !== expected) {
            console.error(
              `  ❌ [${unitId} Textbook Pages ${pLeft}–${pRight} / L${lessonNum}] Broken letter sequence on spread! Expected 'Source ${expected}', but found 'Source ${letter}'. Full list: [${distinctLetters.join(', ')}]`,
            );
            totalErrors++;
          }
        });
      }
    }
    console.log(
      `  ✅ [${unitId}] Textbook facing spreads audited for 0 duplicates and sequential lettering.`,
    );
  }

  console.log('\n====================================================');
  console.log(`Audited ${totalLessonsAudited} lessons across ${totalUnitsAudited} units.`);
  console.log(`Total source elements examined: ${totalSourcesAudited}`);

  if (totalErrors === 0) {
    console.log(
      `🎉 100% CLEAN: All sources have strictly sequential lettering (A, B, C...), zero sub-indices, and zero duplicates!`,
    );
    console.log('====================================================\n');
    process.exit(0);
  } else {
    console.error(
      `🚨 FAILED: Found ${totalErrors} source lettering error(s). Please review and fix the violations above.`,
    );
    console.log('====================================================\n');
    process.exit(1);
  }
}

runLinter();
