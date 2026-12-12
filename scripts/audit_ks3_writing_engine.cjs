/**
 * scripts/audit_ks3_writing_engine.cjs
 *
 * Automated Quality Gate for the Unified KS3 Writing Engine across all 12 Key Stage 3 units.
 * Enforces:
 *   1. Zero GCSE mark tags ([4 marks], [8 marks], [12 marks]) or GCSE exam-paper question codes.
 *   2. 100% structured { col, prompt } Paragraph Plan objects (zero raw strings, zero "PEE" without L, zero Intro boxes).
 *   3. Exact KS3 Paragraph Progression Ladder:
 *        - Causal / Importance ("Explain why..." / "Explain the importance..."): 2 PEEL boxes + 2-paragraph model answer.
 *        - Judgement ("...How far do you agree?"): 3 boxes (Agree PEEL + Disagree PEEL + Final Verdict) + 3-paragraph model answer.
 *        - Chronological Narrative ("Write a narrative account..."): 3 steps (Beginning, Turning Point, Outcome) + 3-paragraph model answer.
 *        - Short 1-Paragraph ("Explain one consequence/difference/feature"): 2 steps + 1-paragraph model answer.
 *        - Source / Interpretations / Thinking Labs: 2–3 steps max (never 4–6 boxes).
 *   4. Sentence Starters capped at 1–4 concise stems (zero 6–10 prompt walls, zero "In conclusion..." essays).
 *   5. 100% populated, clean WAGOLL model_answer (zero inline [1.2] bracket pills or legacy highlight spans).
 */

const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');

const KS3_UNITS = [
  'australia',
  'cold_war',
  'first_british_empire',
  'great_war',
  'great_war_part2',
  'industrialisation_and_empire',
  'age_of_revolutions',
  'interwar_ww2',
  'medieval_england',
  'medieval_world_connected',
  'monarchy_religion_power',
  'post_war_britain',
  'second_british_empire',
  'the_shoah',
  'us_civil_rights',
  'water_and_sanitation',
];

function classifyKs3Task(task) {
  const q = `${task.type || ''} ${task.title || ''} ${task.topic || ''} ${task.question || ''}`.toLowerCase();
  if (task.type === 'two_features' || task.type === 'short_answer' || /describe\s+two\s+(?:key\s+)?features/.test(q)) {
    return 'two_features';
  }
  if (/describe\s+one\s+(?:key\s+)?feature/.test(q)) return 'short_1p';
  if (task.type === 'narrative_account' || /narrative\s+account/.test(q)) return 'narrative';
  if (/interpretations?\s*1\s*and\s*2/.test(q)) return 'interpretations';
  if (/explain\s+one\s+(?:consequence|way\s+in\s+which)|different\s+from/.test(q)) return 'short_1p';
  if (/how\s+useful\s+are\s+sources/.test(q) || task.type === 'source_clues') return 'source';
  if (/how\s+far\s+do\s+you\s+agree/.test(q) || task.type === 'evaluative_essay') return 'judgement';
  if (/explain\s+the\s+importance/.test(q)) return 'importance';
  if (/explain\s+why\b/.test(q) && task.type === 'extended_writing') return 'causal';
  return 'thinking_lab';
}

function countParagraphs(html) {
  return String(html || '')
    .split(/<br\s*\/?>\s*<br\s*\/?>|\n\s*\n/)
    .map((s) => s.trim())
    .filter(Boolean).length;
}

const targetArg = process.argv[2];
const unitsToCheck = targetArg && !targetArg.startsWith('-') ? [targetArg] : KS3_UNITS;

let totalTasks = 0;
const failures = [];

for (const unitId of unitsToCheck) {
  if (!KS3_UNITS.includes(unitId)) continue;
  const jsonPath = path.join(ROOT_DIR, 'data', `${unitId}.json`);
  if (!fs.existsSync(jsonPath)) {
    failures.push(`[${unitId}] Missing canonical data/${unitId}.json`);
    continue;
  }
  const raw = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  const unit = raw.data || raw;
  const lessons = unit.lessons || [];

  lessons.forEach((lesson, lIdx) => {
    const lLabel = `${unitId} L${lIdx + 1} (${lesson.id || 'no-id'})`;
    const tasks = lesson.tasks || [];
    if (tasks.length === 0) {
      failures.push(`[${lLabel}] Missing lesson.tasks array`);
      return;
    }

    tasks.forEach((task, tIdx) => {
      totalTasks++;
      const tLabel = `${lLabel} T${tIdx + 1}`;
      const kind = classifyKs3Task(task);

      // 1. Zero GCSE marks / question codes
      for (const field of ['question', 'tariff', 'title', 'topic', 'badge']) {
        const val = String(task[field] || '');
        if (/\[\s*\d+\s*marks?/i.test(val)) {
          failures.push(`[${tLabel}] GCSE mark tag found in ${field}: "${val}"`);
        }
        if (/^(?:Question\s*\d+|Task\s*[AB]\s*:)/i.test(val) || /\b12-Mark\b|\bGCSE\b/i.test(val)) {
          failures.push(`[${tLabel}] GCSE exam code found in ${field}: "${val}"`);
        }
      }

      // 2. Model answer check
      const model = String(task.model_answer || task.model || '').trim();
      if (!model) {
        failures.push(`[${tLabel}] Missing model_answer`);
      } else {
        if (/\[\d+\.\d+/.test(model) || /hl-(?:bronze|silver|gold)/.test(model)) {
          failures.push(`[${tLabel}] Stray bracket ref or legacy highlight span in model_answer`);
        }
      }
      const modelParas = countParagraphs(model);

      if (kind === 'two_features') return;

      const scaf = task.scaffolding || {};
      const strip = scaf.structure_strip;
      const starters = scaf.sentence_starters;

      // 3. Structure strip object & length invariants
      if (!Array.isArray(strip) || strip.length === 0) {
        failures.push(`[${tLabel}] (${kind}) Missing scaffolding.structure_strip`);
      } else {
        strip.forEach((s, sIdx) => {
          if (typeof s !== 'object' || s === null || !s.col || !s.prompt) {
            failures.push(`[${tLabel}] structure_strip[${sIdx}] must be { col, prompt } object`);
            return;
          }
          if (/\bPEE\b/.test(s.col) || /\bPEE\b/.test(s.prompt)) {
            failures.push(`[${tLabel}] Uses "PEE" instead of "PEEL" in structure_strip[${sIdx}]`);
          }
          if (/^Introduction\b/i.test(s.col)) {
            failures.push(`[${tLabel}] Prohibited Introduction box in KS3 structure_strip[${sIdx}]`);
          }
        });

        if (kind === 'causal' || kind === 'importance') {
          if (strip.length !== 2) {
            failures.push(`[${tLabel}] (${kind}) Expected 2 PEEL boxes in structure_strip, found ${strip.length}`);
          }
          if (modelParas !== 2) {
            failures.push(`[${tLabel}] (${kind}) Expected 2-paragraph model_answer, found ${modelParas}`);
          }
        } else if (kind === 'judgement') {
          if (strip.length !== 3) {
            failures.push(`[${tLabel}] (judgement) Expected 3 boxes (Agree + Disagree + Verdict), found ${strip.length}`);
          }
          if (modelParas !== 3) {
            failures.push(`[${tLabel}] (judgement) Expected 3-part model_answer (Agree + Disagree + Verdict), found ${modelParas}`);
          }
        } else if (kind === 'narrative') {
          if (strip.length !== 3) {
            failures.push(`[${tLabel}] (narrative) Expected 3 chronological steps, found ${strip.length}`);
          }
          if (modelParas !== 3) {
            failures.push(`[${tLabel}] (narrative) Expected 3-paragraph model_answer, found ${modelParas}`);
          }
        } else if (kind === 'short_1p') {
          if (strip.length < 2 || strip.length > 3) {
            failures.push(`[${tLabel}] (short_1p) Expected 2–3 steps, found ${strip.length}`);
          }
          if (modelParas !== 1) {
            failures.push(`[${tLabel}] (short_1p) Expected 1-paragraph model_answer, found ${modelParas}`);
          }
        } else if (strip.length > 3) {
          failures.push(`[${tLabel}] (${kind}) Exceeds 3-box KS3 maximum (found ${strip.length})`);
        }
      }

      // 4. Sentence starters cap (1–4 concise stems)
      if (!Array.isArray(starters) || starters.length === 0) {
        failures.push(`[${tLabel}] (${kind}) Missing scaffolding.sentence_starters`);
      } else {
        if (starters.length > 4) {
          failures.push(`[${tLabel}] (${kind}) Too many sentence_starters (${starters.length} > 4 max)`);
        }
        starters.forEach((st, stIdx) => {
          const words = String(st).trim().split(/\s+/).length;
          if (/^In conclusion\b/i.test(String(st).trim())) {
            failures.push(`[${tLabel}] sentence_starters[${stIdx}] uses GCSE/A-Level "In conclusion..."`);
          }
          if (words > 26) {
            failures.push(`[${tLabel}] sentence_starters[${stIdx}] is a pre-written sentence (${words} words > 26 max)`);
          }
        });
      }

      // 5. Connective bank chips must be short, content-neutral connectives (<= 5 words)
      if (Array.isArray(scaf.connective_bank)) {
        scaf.connective_bank.forEach((cb, cbIdx) => {
          const cbWords = String(cb).trim().split(/\s+/).length;
          if (cbWords > 5) {
            failures.push(`[${tLabel}] connective_bank[${cbIdx}] is a full sentence/giveaway (${cbWords} words > 5 max): "${cb}"`);
          }
        });
      }
    });
  });
}

console.log('======================================================');
console.log('🛡️  KS3 UNIFIED WRITING ENGINE AUDIT');
console.log('======================================================');
console.log(`Units checked: ${unitsToCheck.filter((u) => KS3_UNITS.includes(u)).length} | Total KS3 tasks audited: ${totalTasks}`);

if (failures.length > 0) {
  console.error(`\n❌ Found ${failures.length} violation(s):`);
  failures.forEach((f) => console.error(`  - ${f}`));
  process.exit(1);
} else {
  console.log('✅ 100% PASS: Every KS3 task conforms to the Unified KS3 Writing Ladder (0 violations)!');
}
