#!/usr/bin/env node
/**
 * scripts/audit_unit_hygiene.cjs
 *
 * Strictly READ-ONLY Structural Hygiene, Anti-Cloning & Option-Code Parity Gate.
 * Zero external dependencies. Safe to run on any single unit or `--all`.
 *
 * Checks per unit (`data/<unit_id>.json`):
 *   1. Cross-lesson duplication: normalized word-trigram Jaccard similarity across
 *      every lesson pair (i, j) within the unit (ERROR >= 0.35, WARN >= 0.22).
 *   2. Generic repeated date-span headings: counts repeated `^YYYY[–-]YYYY:` block
 *      prefixes spanning >= 15 years (ERROR >= 10 repeats, WARN >= 6 repeats).
 *   3. Thin narrative stub blocks: for GCSE/IGCSE/OCR/A-Level units, flags
 *      ERROR < 55 words, WARN < 80 words (legacy 61–79w blocks never fail).
 *   4. Spec option-code parity: if registered in `data/specifications/spec_unit_registry.json`,
 *      compares explicit option code tokens (`Opt A3`, `Option B`, `Depth A`, etc.)
 *      between `public/data/specifications/<spec>` and unit root metadata
 *      (`subtitle`, `exam_board`, `option_code`, `code`).
 *
 * Usage:
 *   node scripts/audit_unit_hygiene.cjs <unit_id> [--strict]
 *   node scripts/audit_unit_hygiene.cjs --all [--strict]
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');
const SPEC_REGISTRY_PATH = path.join(DATA_DIR, 'specifications', 'spec_unit_registry.json');
const SPECS_DIR = path.join(ROOT, 'public', 'data', 'specifications');

const args = process.argv.slice(2);
const strict = args.includes('--strict');
const allMode = args.includes('--all');
const unitArg = args.find((a) => !a.startsWith('--'));

function stripHtml(s) {
  return String(s || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\[[0-9]+\.[0-9]+\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getWords(s) {
  return stripHtml(s)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

function getTrigrams(words) {
  const set = new Set();
  for (let i = 0; i <= words.length - 3; i++) {
    set.add(`${words[i]} ${words[i + 1]} ${words[i + 2]}`);
  }
  return set;
}

function jaccard(a, b) {
  if (a.size === 0 || b.size === 0) return 0;
  let inter = 0;
  const [small, big] = a.size <= b.size ? [a, b] : [b, a];
  for (const item of small) {
    if (big.has(item)) inter++;
  }
  return inter / (a.size + b.size - inter);
}

function loadSpecRegistry() {
  if (!fs.existsSync(SPEC_REGISTRY_PATH)) return {};
  try {
    const raw = JSON.parse(fs.readFileSync(SPEC_REGISTRY_PATH, 'utf8'));
    return raw.units || raw;
  } catch {
    return {};
  }
}

function isExamUnit(unitId, registry) {
  return Boolean(
    registry[unitId] ||
      /^(aqa_|ocr_|cie_|igcse_|eduqas_|alevel_)/.test(unitId)
  );
}

function extractOptTokens(text) {
  const s = String(text || '');
  const tokens = new Set();
  const re = /\b(?:opt(?:ion)?|depth)\s+([a-z0-9]+)\b/gi;
  let m;
  while ((m = re.exec(s)) !== null) {
    const kind = /^depth/i.test(m[0]) ? 'DEPTH' : 'OPT';
    tokens.add(`${kind} ${m[1].toUpperCase()}`);
  }
  return tokens;
}

function auditUnit(unitId, registry) {
  const filePath = path.join(DATA_DIR, `${unitId}.json`);
  if (!fs.existsSync(filePath)) {
    return { unitId, errors: [`Missing data/${unitId}.json`], warnings: [] };
  }

  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  const lessons = Array.isArray(data.lessons) ? data.lessons : [];
  const errors = [];
  const warnings = [];
  const examUnit = isExamUnit(unitId, registry);

  // 1. Cross-lesson trigram Jaccard duplication check
  const lessonGrams = lessons.map((lesson, idx) => {
    const combined = (lesson.narrative_blocks || [])
      .map((b) => b && (b.text || b.content || ''))
      .join(' ');
    return {
      idx: idx + 1,
      id: lesson.id || `lesson_${idx + 1}`,
      title: lesson.title || `L${idx + 1}`,
      grams: getTrigrams(getWords(combined)),
    };
  });

  for (let i = 0; i < lessonGrams.length; i++) {
    for (let j = i + 1; j < lessonGrams.length; j++) {
      const sim = jaccard(lessonGrams[i].grams, lessonGrams[j].grams);
      if (sim >= 0.35) {
        errors.push(
          `Cross-lesson clone risk: L${lessonGrams[i].idx} & L${lessonGrams[j].idx} share ${(sim * 100).toFixed(1)}% word trigrams (threshold >= 35%)`
        );
      } else if (sim >= 0.22) {
        warnings.push(
          `Moderate lesson overlap: L${lessonGrams[i].idx} & L${lessonGrams[j].idx} share ${(sim * 100).toFixed(1)}% word trigrams (>= 22%)`
        );
      }
    }
  }

  // 2. Repeated generic wide date-span headings (>= 15-year span)
  const spanCounts = new Map();
  lessons.forEach((lesson) => {
    (lesson.narrative_blocks || []).forEach((blk) => {
      const h = String((blk && blk.heading) || '').trim();
      const m = h.match(/^(\d{4})\s*[–-]\s*(\d{4})\s*:/);
      if (!m) return;
      const start = Number(m[1]);
      const end = Number(m[2]);
      if (end - start >= 15) {
        const key = `${start}–${end}`;
        spanCounts.set(key, (spanCounts.get(key) || 0) + 1);
      }
    });
  });
  for (const [span, count] of spanCounts.entries()) {
    if (count >= 10) {
      errors.push(
        `Generic repeated heading prefix "${span}:" appears on ${count} blocks (threshold >= 10; use specific date spans)`
      );
    } else if (count >= 6) {
      warnings.push(
        `Repeated wide heading prefix "${span}:" appears on ${count} blocks (>= 6)`
      );
    }
  }

  // 3. Thin narrative stub blocks (exam units only)
  if (examUnit) {
    lessons.forEach((lesson, li) => {
      (lesson.narrative_blocks || []).forEach((blk, bi) => {
        const wc = stripHtml(blk && (blk.text || blk.content || ''))
          .split(/\s+/)
          .filter(Boolean).length;
        if (wc < 55) {
          errors.push(`Thin stub block L${li + 1} B${bi + 1}: only ${wc}w (error < 55w)`);
        } else if (wc < 80) {
          warnings.push(`Short block L${li + 1} B${bi + 1}: ${wc}w (warning < 80w)`);
        }
      });
    });
  }

  // 4. Spec option-code parity against public/data/specifications/<spec>
  const regEntry = registry[unitId];
  const specFile = regEntry && (regEntry.spec_file || regEntry.specFile || regEntry);
  if (typeof specFile === 'string') {
    const specPath = path.join(SPECS_DIR, path.basename(specFile));
    if (fs.existsSync(specPath)) {
      try {
        const spec = JSON.parse(fs.readFileSync(specPath, 'utf8'));
        const specHeader = [spec.code, spec.paper, spec.option, spec.optionCode, spec.title]
          .filter(Boolean)
          .join(' ');
        const specTokens = extractOptTokens(specHeader);
        const unitMeta = [data.subtitle, data.exam_board, data.option_code, data.code, data.paper]
          .filter(Boolean)
          .join(' ');
        const unitTokens = extractOptTokens(unitMeta);

        if (specTokens.size > 0 && unitTokens.size > 0) {
          const specKinds = new Map();
          for (const t of specTokens) {
            const [kind, code] = t.split(' ');
            if (!specKinds.has(kind)) specKinds.set(kind, new Set());
            specKinds.get(kind).add(code);
          }
          for (const ut of unitTokens) {
            const [kind, code] = ut.split(' ');
            if (specKinds.has(kind) && !specKinds.get(kind).has(code)) {
              const expected = Array.from(specKinds.get(kind)).join('/');
              errors.push(
                `Option-code mismatch: unit metadata has "${kind} ${code}" but spec JSON (${path.basename(specFile)}) declares "${kind} ${expected}"`
              );
            }
          }
        }
      } catch {
        warnings.push(`Could not parse spec JSON ${path.basename(specFile)} for option-code check`);
      }
    }
  }

  // 5. Advisory warning: empty placeholder block.sources: [] paired with root lesson.sources[].target_stage
  lessons.forEach((lesson, li) => {
    const rSrcs = Array.isArray(lesson.sources) ? lesson.sources : [];
    const blks = Array.isArray(lesson.narrative_blocks) ? lesson.narrative_blocks : [];
    const hasTargetStage = rSrcs.some(
      (s) => s && Number.isInteger(Number(s.target_stage)) && Number(s.target_stage) >= 1
    );
    const allBlocksEmptyArr =
      blks.length > 0 &&
      blks.some((b) => b && Array.isArray(b.sources)) &&
      blks.every((b) => !b || !Array.isArray(b.sources) || b.sources.length === 0);
    if (hasTargetStage && allBlocksEmptyArr) {
      warnings.push(
        `L${li + 1}: narrative_blocks carry placeholder empty sources: [] while lesson.sources uses target_stage (omit block.sources so inline placement stays clean)`
      );
    }
  });

  return { unitId, errors, warnings };
}

function main() {
  if (!allMode && !unitArg) {
    console.error('Usage: node scripts/audit_unit_hygiene.cjs <unit_id> [--strict] | --all [--strict]');
    process.exit(1);
  }
  const registry = loadSpecRegistry();
  const targets = allMode
    ? fs
        .readdirSync(DATA_DIR)
        .filter((f) => f.endsWith('.json') && !f.startsWith('r2_'))
        .map((f) => f.replace(/\.json$/, ''))
        .sort()
    : [unitArg];

  let totalErrors = 0;
  let totalWarnings = 0;
  for (const u of targets) {
    const res = auditUnit(u, registry);
    totalErrors += res.errors.length;
    totalWarnings += res.warnings.length;
    if (res.errors.length > 0 || (res.warnings.length > 0 && !allMode)) {
      const icon = res.errors.length > 0 ? '❌' : '⚠️ ';
      console.log(`${icon} [${u}] ${res.errors.length} error(s), ${res.warnings.length} warning(s)`);
      res.errors.forEach((e) => console.log(`   ERROR: ${e}`));
      res.warnings.forEach((w) => console.log(`   WARN:  ${w}`));
    }
  }

  console.log('====================================================================');
  console.log(
    `🛡️  UNIT HYGIENE SUMMARY: ${targets.length} unit(s) | ${totalErrors} error(s) | ${totalWarnings} warning(s)`
  );
  console.log('====================================================================');

  if (strict && totalErrors > 0) process.exit(1);
}

main();
