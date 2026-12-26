/**
 * scripts/audit_ks3_writing_engine.cjs
 *
 * Automated Quality Gate for the Evergreen KS3 v3 Writing & Disciplinary Engine.
 *
 * Usage:
 *   node scripts/audit_ks3_writing_engine.cjs                    # Audit all KS3 units (baseline hard-fail + v3 strict on v3/new units + advisory on pre-v3 legacy)
 *   node scripts/audit_ks3_writing_engine.cjs <unit_id>          # Audit one KS3 unit
 *   node scripts/audit_ks3_writing_engine.cjs --strict-v3        # Hard-fail ALL KS3 units on Evergreen v3 rules
 *   node scripts/audit_ks3_writing_engine.cjs <unit_id> --strict-v3
 *
 * Universal Baseline Gates (Hard Fail on ALL KS3 units):
 *   1. Zero GCSE mark tags ([4 marks], [8 marks], [12 marks]) or GCSE exam-paper codes.
 *   2. 100% structured { col, prompt } Paragraph Plan objects (zero raw strings, zero "PEE", zero Intro boxes).
 *   3. Clean, populated WAGOLL model_answer (zero inline [1.2] pills or legacy highlight spans) with matching paragraph count.
 *   4. Concise sentence_starters (1–4 stems, <= 26 words, zero "In conclusion...") and content-neutral connective_bank (<= 5 words/chip).
 *
 * Evergreen KS3 v3 Gates (Hard Fail on --strict-v3, units with ks3_standard === "v3", and ALL brand-new KS3 units):
 *   5. Zero "PEEL" / "PEE" acronyms anywhere in task scaffolding, prompts, titles, or model answers.
 *   6. Zero legacy "two_features" / "Describe two features" tasks; strictly 1 focused extended task per lesson.
 *   7. Explicit Year-Group metadata (Year 7 / Year 8 / Year 9 / Modular KS3 — never generic "Key Stage 3").
 *   8. 100% concept_widget coverage across all lessons in the unit.
 *   9. 3-Way Disciplinary Alignment Lock: Headline Enquiry Question <-> Right-Page Thinking Lab <-> Extended Writing Task
 *      (enforced across all units with public/data/ks3_scaffolding/<unit>.json; solemn exception: the_shoah).
 *  10. Natural Per-Unit Skill Variety: >= 4 distinct second-order skills across >= 5-lesson Core v2/v3 units (zero causation overload or compensatory skew).
 */

const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');

// Pre-v3 existing 16 KS3 units: subject to baseline hard-fail + v3 advisory until upgraded to ks3_standard: "v3"
// (or enforced immediately when --strict-v3 is passed). Any brand-new KS3 unit outside this set auto-enforces v3 strict!
const PRE_V3_LEGACY_UNITS = new Set([
  'age_of_revolutions',
  'australia',
  'cold_war',
  'first_british_empire',
  'great_war',
  'great_war_part2',
  'industrialisation_and_empire',
  'interwar_ww2',
  'medieval_england',
  'medieval_world_connected',
  'monarchy_religion_power',
  'post_war_britain',
  'second_british_empire',
  'the_shoah',
  'us_civil_rights',
  'water_and_sanitation',
]);

// Solemn bespoke witness exception (no gamified Thinking Labs)
const SOLEMN_NO_LAB_UNITS = new Set(['the_shoah']);

function discoverAllKs3Units() {
  const dataDir = path.join(ROOT_DIR, 'data');
  const found = new Set();
  for (const file of fs.readdirSync(dataDir)) {
    if (!file.endsWith('.json')) continue;
    const unitId = file.replace(/\.json$/, '');
    if (PRE_V3_LEGACY_UNITS.has(unitId)) {
      found.add(unitId);
      continue;
    }
    try {
      const raw = JSON.parse(fs.readFileSync(path.join(dataDir, file), 'utf8'));
      const unit = raw.data || raw;
      if (!unit || !Array.isArray(unit.lessons) || unit.lessons.length === 0) continue;
      const ks = String(unit.key_stage || unit.keyStage || unit.stage || unit.board || '').toLowerCase();
      if (/^ks3$|key\s*stage\s*3/.test(ks.trim())) {
        found.add(unitId);
      }
    } catch {
      // ignore non-unit manifests
    }
  }
  return [...found].sort();
}

function classifyDisciplinaryConcept(text) {
  const q = String(text || '').toLowerCase().trim();
  if (!q) return 'other';
  if (/^(?:explain why|why did|why was|why were)\b/.test(q) && !/historians?\s+disagree/.test(q)) {
    return 'causation';
  }
  if (
    /historian|interpretation|whose story|deserve the blame|deserve the name|heir.*tyrant|amity.*resistance|salvation.*catastrophe|holy war.*coexistence|victory.*power grab|fatal mistake|reassess|blitz spirit|myth|disagree|reputation|viewpoint|differing views|represented so differently/.test(
      q,
    )
  ) {
    return 'interpretations';
  }
  if (/similar|differ(?:ed|ence|ent)?|compare|contrast|vary|varied/.test(q)) {
    return 'similarity_difference';
  }
  if (/what can .* reveal|what does .* reveal|what does .* teach|useful|source|provenance|evidence|expose|artefact|archaeolog|oral history|parish record|pamphlet/.test(q)) {
    return 'evidence';
  }
  if (/consequence|aftermath|impact|fallout|outcome|legacy|reshape|cost|solve.*create/.test(q) && !/^why\b|^explain why\b/.test(q)) {
    return 'consequence';
  }
  if (/how far.*transform|change|progress|turn into|shift|expand|continuity|evolve|remained the same|still/.test(q)) {
    return 'change_continuity';
  }
  if (/significant|significance|turning point|most decisive|matter(?:ed)? most|important|importance|remember(?:ed)?|erased|decided at/.test(q)) {
    return 'significance';
  }
  if (/narrative account|explanatory narrative|write a narrative/.test(q)) {
    return 'narrative';
  }
  if (/^why\b|explain why|cause|spark|trigger|break out|explode|push|fuel|cost.*head/.test(q)) {
    return 'causation';
  }
  if (/how far do you agree|judgement|evaluate|verdict|was .* won|granted by|help or harm|unlivable/.test(q)) {
    return 'judgement';
  }
  return 'mechanism';
}

function classifyArchetypeConcept(arch) {
  const a = String(arch || '').toLowerCase();
  if (!a) return null;
  if (/causal_web|three_arena/.test(a)) return 'causation';
  if (/source_halo|map_and_source|primary_extract|artefact|archaeolog/.test(a)) return 'evidence';
  if (/historian_extract|myth_/.test(a)) return 'interpretations';
  if (/comparison_matrix|five_giants|summit_shift|decolonisation_matrix|diversity_matrix|sim_diff/.test(a)) return 'similarity_difference';
  if (/significance_matrix|plinth|reputation/.test(a)) return 'significance';
  if (/living_graph|continuity/.test(a)) return 'change_continuity';
  if (/consequence_shockwave|ripple/.test(a)) return 'consequence';
  return 'other';
}

function classifyKs3TaskStructure(task) {
  const q = `${task.type || ''} ${task.title || ''} ${task.topic || ''} ${task.question || ''}`.toLowerCase();
  if (task.type === 'two_features' || task.type === 'short_answer' || /describe\s+two\s+(?:key\s+)?features/.test(q)) {
    return 'two_features';
  }
  if (/describe\s+one\s+(?:key\s+)?feature/.test(q)) return 'short_1p';
  if (task.type === 'narrative_account' || /narrative\s+account|explanatory\s+narrative/.test(q)) return 'narrative';
  if (/interpretations?\s*1\s*and\s*2|historian|interpretation|disagree|whose story|myth/.test(q) || task.disciplinary_focus === 'interpretations') {
    return 'interpretations';
  }
  if (/explain\s+one\s+(?:consequence|way\s+in\s+which)|different\s+from/.test(q)) return 'short_1p';
  if (/how\s+useful|what\s+can\s+.*\s+reveal|what\s+does\s+.*\s+reveal|evidence|primary\s+source/.test(q) || task.type === 'source_clues' || task.disciplinary_focus === 'evidence') {
    return 'evidence';
  }
  if (/how\s+far\s+do\s+you\s+agree/.test(q) || task.type === 'evaluative_essay') return 'judgement';
  if (/significant|significance|turning\s+point|explain\s+the\s+importance/.test(q) || task.disciplinary_focus === 'significance') {
    return 'significance';
  }
  if (/how\s+similar|compare|contrast|similarity/.test(q) || task.disciplinary_focus === 'similarity_difference') {
    return 'similarity_difference';
  }
  if (/consequence|fallout|aftermath|impact/.test(q) || task.disciplinary_focus === 'consequence') {
    return 'consequence';
  }
  if (/change|continuity|transform|progress/.test(q) || task.disciplinary_focus === 'change_continuity') {
    return 'change_continuity';
  }
  if (/explain\s+why\b/.test(q) && task.type === 'extended_writing') return 'causation';
  return 'thinking_lab';
}

function isAlignedWithLab(labConcept, eqConcept, taskConcept, explicitFocus) {
  if (!labConcept || labConcept === 'other') return true;
  if (explicitFocus && explicitFocus === labConcept) return true;
  if (taskConcept === labConcept || eqConcept === labConcept) return true;
  // Allow evaluative judgement essays when paired with interpretive, significance, change, or comparative labs
  if (
    taskConcept === 'judgement' &&
    ['interpretations', 'significance', 'change_continuity', 'similarity_difference', 'consequence'].includes(labConcept)
  ) {
    return true;
  }
  // Allow explanatory narrative when paired with change/continuity or causation
  if (taskConcept === 'narrative' && ['change_continuity', 'causation', 'consequence'].includes(labConcept)) {
    return true;
  }
  return false;
}

function countParagraphs(html) {
  return String(html || '')
    .split(/<br\s*\/?>\s*<br\s*\/?>|\n\s*\n/)
    .map((s) => s.trim())
    .filter(Boolean).length;
}

const rawArgs = process.argv.slice(2);
const forceStrictV3 = rawArgs.includes('--strict-v3');
const requireOracy = rawArgs.includes('--require-oracy');
const positionalUnits = rawArgs.filter((a) => !a.startsWith('-'));

const allKs3Units = discoverAllKs3Units();
const unitsToCheck = positionalUnits.length > 0 ? positionalUnits : allKs3Units;

let totalTasks = 0;
let totalUnitsAudited = 0;
let totalV3Enforced = 0;
let totalOracyPresent = 0;
let totalLessonsChecked = 0;

const failures = [];
const advisories = [];

for (const unitId of unitsToCheck) {
  if (!allKs3Units.includes(unitId)) continue;
  const jsonPath = path.join(ROOT_DIR, 'data', `${unitId}.json`);
  if (!fs.existsSync(jsonPath)) {
    failures.push(`[${unitId}] Missing canonical data/${unitId}.json`);
    continue;
  }

  totalUnitsAudited++;
  const raw = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  const unit = raw.data || raw;
  const lessons = unit.lessons || [];
  const isNewUnit = !PRE_V3_LEGACY_UNITS.has(unitId);
  const isV3Marked = String(unit.ks3_standard || '').toLowerCase() === 'v3';
  const enforceV3 = forceStrictV3 || isNewUnit || isV3Marked;
  if (enforceV3) totalV3Enforced++;

  const pushV3 = (msg) => {
    if (enforceV3) failures.push(`[v3] ${msg}`);
    else advisories.push(`[v3-pending] ${msg}`);
  };

  // V3 Gate 7: Explicit Year-Group Metadata (Year 7 / Year 8 / Year 9 / Modular KS3)
  const yg = String(unit.year_group || unit.yearGroup || '').trim();
  if (!/(?:Year\s*[789]|Modular\s+KS3)/i.test(yg)) {
    pushV3(`[${unitId}] Generic or missing year_group ("${yg || 'empty'}") — must specify Year 7, Year 8, Year 9, or Modular KS3`);
  }

  // Load Core v2/v3 Thinking Lab scaffolding if present
  const scafPath = path.join(ROOT_DIR, 'public', 'data', 'ks3_scaffolding', `${unitId}.json`);
  let scafArr = null;
  if (fs.existsSync(scafPath)) {
    const scafJson = JSON.parse(fs.readFileSync(scafPath, 'utf8'));
    scafArr = Array.isArray(scafJson.lessons) ? scafJson.lessons : Object.values(scafJson.lessons || {});
  } else if (!SOLEMN_NO_LAB_UNITS.has(unitId)) {
    pushV3(`[${unitId}] Missing Core KS3 v2/v3 scaffolding file: public/data/ks3_scaffolding/${unitId}.json`);
  }

  const unitLabConcepts = new Set();

  lessons.forEach((lesson, lIdx) => {
    totalLessonsChecked++;
    const lLabel = `${unitId} L${lIdx + 1} (${lesson.id || 'no-id'})`;
    const tasks = lesson.tasks || [];

    if (tasks.length === 0) {
      failures.push(`[${lLabel}] Missing lesson.tasks array`);
      return;
    }

    // V3 Gate 6b: Strictly 1 focused extended task per lesson
    if (tasks.length > 1) {
      pushV3(`[${lLabel}] Has ${tasks.length} tasks — Evergreen KS3 v3 requires 1 focused extended writing task per lesson`);
    }

    // V3 Gate 8: 100% concept_widget coverage
    const hasWidget = Boolean(lesson.concept_widget) || (lesson.narrative_blocks || []).some((b) => Boolean(b.concept_widget));
    if (!hasWidget) {
      pushV3(`[${lLabel}] Missing concept_widget (Evergreen KS3 v3 requires 100% lesson widget coverage)`);
    }

    // Oracy / Partner Talk tracking
    const hasOracy =
      Boolean(lesson.oracy_prompt || lesson.partner_talk) ||
      tasks.some((t) => Boolean((t.scaffolding && (t.scaffolding.oracy_prompt || t.scaffolding.partner_talk)) || t.oracy_prompt || t.partner_talk));
    if (hasOracy) {
      totalOracyPresent++;
    } else if (requireOracy || isNewUnit) {
      pushV3(`[${lLabel}] Missing Partner Talk / Oracy rehearsal prompt (scaffolding.oracy_prompt or lesson.oracy_prompt)`);
    }

    // V3 Gate 9: 3-Way Alignment Check (Enquiry Question <-> Thinking Lab <-> Extended Writing Task)
    const eqText = lesson.enquiry_question || lesson.enquiryQuestion || lesson.enquiry || '';
    const eqConcept = classifyDisciplinaryConcept(eqText);
    const labItem = scafArr ? scafArr[lIdx] : null;
    const labConcept = labItem ? classifyArchetypeConcept(labItem.archetype) : null;
    if (labConcept && labConcept !== 'other') {
      unitLabConcepts.add(labConcept);
    }

    const primaryTask = tasks[tasks.length - 1];
    const primaryTaskConcept = classifyDisciplinaryConcept(primaryTask.question || primaryTask.prompt || primaryTask.title || '');
    const explicitFocus = primaryTask.disciplinary_focus || lesson.disciplinary_focus || '';

    if (labConcept && !isAlignedWithLab(labConcept, eqConcept, primaryTaskConcept, explicitFocus)) {
      pushV3(
        `[${lLabel}] 3-Way Alignment Mismatch: Thinking Lab="${labConcept}" (${labItem.archetype}) vs Enquiry="${eqConcept}" & Task="${primaryTaskConcept}"`,
      );
    }

    tasks.forEach((task, tIdx) => {
      totalTasks++;
      const tLabel = `${lLabel} T${tIdx + 1}`;
      const kind = classifyKs3TaskStructure(task);

      // 1. Universal Baseline: Zero GCSE marks / question codes
      for (const field of ['question', 'tariff', 'title', 'topic', 'badge']) {
        const val = String(task[field] || '');
        if (/\[\s*\d+\s*marks?/i.test(val)) {
          failures.push(`[${tLabel}] GCSE mark tag found in ${field}: "${val}"`);
        }
        if (/^(?:Question\s*\d+|Task\s*[AB]\s*:)/i.test(val) || /\b12-Mark\b|\bGCSE\b/i.test(val)) {
          failures.push(`[${tLabel}] GCSE exam code found in ${field}: "${val}"`);
        }
      }

      // V3 Gate 6a: Zero two_features GCSE stem
      if (kind === 'two_features') {
        pushV3(`[${tLabel}] Legacy GCSE-style two_features task — retire under Evergreen KS3 v3`);
      }

      // V3 Gate 5: Zero PEEL / PEE acronyms anywhere in task text/scaffolding
      const taskTextBlob = JSON.stringify({
        title: task.title,
        question: task.question,
        prompt: task.prompt,
        scaffolding: task.scaffolding,
      });
      if (/\bPEEL\b/i.test(taskTextBlob)) {
        pushV3(`[${tLabel}] Uses legacy "PEEL" acronym — replace with authentic disciplinary paragraph functions (Claim -> Evidence -> Analytical Link)`);
      }

      // 2. Universal Baseline: Model answer check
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

      // 3. Universal Baseline: Structure strip object & length invariants
      if (!Array.isArray(strip) || strip.length === 0) {
        failures.push(`[${tLabel}] (${kind}) Missing scaffolding.structure_strip`);
      } else {
        strip.forEach((s, sIdx) => {
          if (typeof s !== 'object' || s === null || !s.col || !s.prompt) {
            failures.push(`[${tLabel}] structure_strip[${sIdx}] must be { col, prompt } object`);
            return;
          }
          if (/\bPEE\b/.test(s.col) || /\bPEE\b/.test(s.prompt)) {
            failures.push(`[${tLabel}] Uses prohibited "PEE" acronym in structure_strip[${sIdx}]`);
          }
          if (/^Introduction\b/i.test(s.col)) {
            failures.push(`[${tLabel}] Prohibited Introduction box in KS3 structure_strip[${sIdx}]`);
          }
        });

        if (kind === 'causation') {
          if (strip.length < 2 || strip.length > 3) {
            failures.push(`[${tLabel}] (causation) Expected 2–3 analytical boxes in structure_strip, found ${strip.length}`);
          }
          if (modelParas < 2 || modelParas > 3) {
            failures.push(`[${tLabel}] (causation) Expected 2–3 paragraph model_answer, found ${modelParas}`);
          }
        } else if (kind === 'judgement') {
          if (strip.length !== 3) {
            failures.push(`[${tLabel}] (judgement) Expected 3 boxes (Supporting + Counter-Argument + Verdict), found ${strip.length}`);
          }
          if (modelParas !== 3) {
            failures.push(`[${tLabel}] (judgement) Expected 3-part model_answer, found ${modelParas}`);
          }
        } else if (kind === 'narrative') {
          if (strip.length !== 3) {
            failures.push(`[${tLabel}] (narrative) Expected 3 chronological turning-point steps, found ${strip.length}`);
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

      // 4. Universal Baseline: Sentence starters cap (1–4 concise stems)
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

  // V3 Gate 10: Natural Per-Unit Skill Variety (>= 4 distinct second-order skills on >= 5-lesson units with Thinking Labs)
  if (scafArr && lessons.length >= 5 && unitLabConcepts.size < 4) {
    pushV3(
      `[${unitId}] Only ${unitLabConcepts.size} distinct second-order Thinking Lab concepts (${[...unitLabConcepts].join(', ')}) — Evergreen KS3 v3 requires >= 4 distinct concepts per 5+ lesson unit`,
    );
  }
}

console.log('==============================================================');
console.log('🛡️  EVERGREEN KS3 v3 WRITING & DISCIPLINARY UNIFORMITY AUDIT');
console.log('==============================================================');
console.log(
  `Units checked: ${totalUnitsAudited} (v3 strict enforced: ${totalV3Enforced}) | Lessons: ${totalLessonsChecked} | Tasks: ${totalTasks} | Oracy prompts: ${totalOracyPresent}/${totalLessonsChecked}`,
);

if (advisories.length > 0) {
  console.log(`\n📋 Pre-v3 Legacy Uniformity Queue (${advisories.length} item(s) pending Stage 1A/1B sweep):`);
  const byUnit = {};
  for (const a of advisories) {
    const m = a.match(/\[v3-pending\] \[([^\s\]]+)/);
    const u = m ? m[1] : 'other';
    byUnit[u] = (byUnit[u] || 0) + 1;
  }
  Object.entries(byUnit)
    .sort((a, b) => b[1] - a[1])
    .forEach(([u, c]) => console.log(`  - ${u.padEnd(28)}: ${c} v3 item(s)`));
  console.log('  (Run with --strict-v3 to view full line-by-line failures.)');
}

if (failures.length > 0) {
  console.error(`\n❌ Found ${failures.length} hard violation(s):`);
  failures.forEach((f) => console.error(`  - ${f}`));
  process.exit(1);
} else {
  console.log('\n✅ PASS: Zero hard violations! (Baseline 100% green; v3 enforced on all new/upgraded units.)');
}
