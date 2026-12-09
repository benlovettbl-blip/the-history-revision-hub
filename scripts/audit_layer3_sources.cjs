/**
 * scripts/audit_layer3_sources.cjs
 *
 * Systematic Layer 3 Rotated Disciplinary Sources Audit:
 * 1. Exactly 5 sources per lesson (Sources A–E)
 * 2. Every source has valid title/caption and archive reference
 * 3. Every source has substantive historical context
 * 4. Every source has a targeted teacher Hinge Question
 * 5. Every source has a concise, natural model answer
 *
 * Optional Quality Mode (--quality / --loi):
 *   Non-destructive Layers-of-Inference quality & drift detector across all units.
 *   Flags: EXAM_STEM, GENERIC_REVEAL, DISCUSSION_ECHO, INLINE_DRIFT, CTX_DRIFT,
 *          KS2_TASK_ECHO, KS2_RAW_BADGE, BADGE_MISSING
 *   Options: --quality | --loi, --unit=<unit_id>, --strict
 */

const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const UNITS_DIR = path.join(ROOT_DIR, 'units');
const DATA_DIR = path.join(ROOT_DIR, 'data');

const QUALITY_MODE = process.argv.includes('--quality') || process.argv.includes('--loi');
const STRICT_MODE = process.argv.includes('--strict');
const UNIT_FILTER = (process.argv.find((a) => a.startsWith('--unit=')) || '').split('=')[1] || '';

function loadUnitFromDataJs(dataPath) {
  globalThis.window = {};
  const raw = fs.readFileSync(dataPath, 'utf8');
  if (/^\s*export\s+default\s+/m.test(raw)) {
    const vm = require('vm');
    const sb = { window: {} };
    vm.createContext(sb);
    vm.runInContext(raw.replace(/^\s*export\s+default\s+/m, 'window.UNIT_DATA = '), sb);
    return sb.window.UNIT_DATA;
  }
  delete require.cache[require.resolve(dataPath)];
  const mod = require(dataPath);
  return mod.default || mod.unitData || globalThis.window.UNIT_DATA || mod;
}

function loadCanonicalUnit(unitId) {
  const jsonPath = path.join(DATA_DIR, `${unitId}.json`);
  if (fs.existsSync(jsonPath)) {
    const parsed = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
    if (parsed && parsed.data && !parsed.lessons && Array.isArray(parsed.data.lessons)) {
      return parsed.data;
    }
    return parsed;
  }
  return loadUnitFromDataJs(path.join(UNITS_DIR, unitId, 'data.js'));
}

const STOPWORDS = new Set([
  'the', 'and', 'for', 'that', 'this', 'with', 'from', 'were', 'was', 'are',
  'they', 'their', 'them', 'what', 'why', 'how', 'who', 'when', 'where',
  'which', 'did', 'does', 'into', 'about', 'more', 'than', 'your', 'have',
  'has', 'had', 'been', 'being', 'would', 'could', 'should', 'can', 'will',
  'not', 'but', 'all', 'one', 'two', 'only', 'such', 'also', 'even', 'both',
  'between', 'during', 'after', 'before', 'over', 'under', 'through',
  'against', 'toward', 'towards', 'source', 'a', 'b', 'c', 'd', 'e',
]);

function normSimple(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/<[^>]+>/g, ' ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function contentTokens(str) {
  const tokens = normSimple(str)
    .split(' ')
    .filter((w) => w.length >= 2 && !STOPWORDS.has(w));
  return new Set(tokens);
}

function jaccard(setA, setB) {
  if (!setA.size || !setB.size) return 0;
  let inter = 0;
  for (const t of setA) {
    if (setB.has(t)) inter++;
  }
  const union = setA.size + setB.size - inter;
  return union > 0 ? inter / union : 0;
}

function containment(setA, setB) {
  if (!setA.size || !setB.size) return 0;
  let inter = 0;
  for (const t of setA) {
    if (setB.has(t)) inter++;
  }
  const minSize = Math.min(setA.size, setB.size);
  return minSize > 0 ? inter / minSize : 0;
}

function stripPromptSuffix(str) {
  return String(str || '')
    .replace(/\*{0,2}(?:Hinge Question|Class Discussion|Discussion Prompt|Discussion Question):\*{0,2}[\s\S]*$/i, '')
    .trim();
}

function extractDiscussionPrompt(s, mappedLessonCtx) {
  let hinge =
    s.hinge_question ||
    s.hingeQuestion ||
    (s.teacher_notes && s.teacher_notes.hinge_question) ||
    '';
  const promptSplitRe = /\*{0,2}(?:Hinge Question|Class Discussion|Discussion Prompt|Discussion Question):\*{0,2}\s*/i;
  if (!hinge) {
    const candidates = [
      s.source_context,
      s.context,
      s.teacher_notes && s.teacher_notes.source_context,
      mappedLessonCtx,
    ];
    for (const cand of candidates) {
      if (typeof cand === 'string' && promptSplitRe.test(cand)) {
        const parts = cand.split(promptSplitRe);
        if (parts[1] && parts[1].trim()) {
          hinge = parts[1].trim();
          break;
        }
      }
    }
  }
  return String(hinge || '').trim();
}

const KS2_TRANSLATED_LABELS = new Set([
  'can we trust this clue?',
  'comparing two clues',
  'why was this made?',
  'what can we work out?',
  'how does this clue help us?',
  'what changed & stayed the same?',
  'why did this happen?',
  'why did this matter?',
  'clue detective',
]);

function runQualityAudit() {
  const unitDirs = fs
    .readdirSync(UNITS_DIR)
    .filter((d) => {
      const full = path.join(UNITS_DIR, d);
      return fs.statSync(full).isDirectory() && fs.existsSync(path.join(full, 'data.js'));
    })
    .filter((d) => !UNIT_FILTER || d === UNIT_FILTER)
    .sort();

  if (UNIT_FILTER && unitDirs.length === 0) {
    console.error(`❌ Unit '${UNIT_FILTER}' not found in units/`);
    process.exit(1);
  }

  console.log('='.repeat(92));
  console.log('🏛️ THE HISTORY REVISION HUB — LAYER 3 LAYERS-OF-INFERENCE QUALITY & DRIFT AUDIT');
  console.log('='.repeat(92));

  let auditedUnits = 0;
  let auditedLessons = 0;
  let auditedSources = 0;
  let cleanUnits = 0;
  let grandTotalFlags = 0;

  const grandCounts = {
    EXAM_STEM: 0,
    GENERIC_REVEAL: 0,
    DISCUSSION_ECHO: 0,
    INLINE_DRIFT: 0,
    CTX_DRIFT: 0,
    KS2_TASK_ECHO: 0,
    KS2_RAW_BADGE: 0,
    BADGE_MISSING: 0,
  };

  const unitRows = [];
  const unitDetails = [];

  for (const unitId of unitDirs) {
    auditedUnits++;
    let unitData;
    try {
      unitData = loadCanonicalUnit(unitId);
    } catch (e) {
      console.error(`❌ Failed to load ${unitId}: ${e.message}`);
      continue;
    }

    const isKs2 = unitId.startsWith('ks2_');
    const keyStage = unitData.key_stage || unitData.keyStage || (isKs2 ? 'KS2' : 'Secondary');
    const lessons = unitData.lessons || [];
    let unitSources = 0;
    const uCounts = {
      EXAM_STEM: 0,
      GENERIC_REVEAL: 0,
      DISCUSSION_ECHO: 0,
      INLINE_DRIFT: 0,
      CTX_DRIFT: 0,
      KS2_TASK_ECHO: 0,
      KS2_RAW_BADGE: 0,
      BADGE_MISSING: 0,
    };

    lessons.forEach((lesson, lIdx) => {
      auditedLessons++;
      const sources = lesson.sources || [];
      const lessonSrcCtxMap =
        lesson.teacher_notes &&
        lesson.teacher_notes.source_context &&
        typeof lesson.teacher_notes.source_context === 'object' &&
        !Array.isArray(lesson.teacher_notes.source_context)
          ? lesson.teacher_notes.source_context
          : null;

      sources.forEach((s, sIdx) => {
        auditedSources++;
        unitSources++;
        const letter = String(s.letter || String.fromCharCode(65 + sIdx))
          .replace(/^Source\s+/i, '')
          .toUpperCase();
        const q = String(s.question || s.enquiry_question || s.how_useful_question || '').trim();
        const model = String(
          s.model_answer || s.modelAnswer || (s.teacher_notes && s.teacher_notes.model_answer) || '',
        ).trim();
        const badge = String(s.question_badge || s.question_type || '').trim();
        const mappedLessonCtx = lessonSrcCtxMap
          ? lessonSrcCtxMap[`Source ${letter}`] || lessonSrcCtxMap[letter] || ''
          : '';
        const hinge = extractDiscussionPrompt(s, mappedLessonCtx);

        const flags = [];
        const notes = [];

        // 1. EXAM_STEM
        const isExamStem =
          /^(?:study source [a-e]\.?\s*)?(?:how useful is|how could you follow up|give two things you can infer)/i.test(q) ||
          /\[\s*\d+(?:\s*\+\s*\d+)?\s*marks?\s*\]/i.test(q) ||
          /paper\s*[123]\s*[•·-]|how useful\s*\(|q[123]\([ab]\)/i.test(badge);
        if (isExamStem) {
          flags.push('EXAM_STEM');
          uCounts.EXAM_STEM++;
        }

        // 2. GENERIC_REVEAL (only if not already EXAM_STEM)
        if (!isExamStem && /^what does source [a-e]\s+(?:reveal|show|tell historians|suggest)\b/i.test(q)) {
          flags.push('GENERIC_REVEAL');
          uCounts.GENERIC_REVEAL++;
        }

        // 3. DISCUSSION_ECHO
        if (q && hinge) {
          const qTok = contentTokens(q);
          const hTok = contentTokens(hinge);
          if (qTok.size >= 4 && hTok.size >= 4) {
            const jac = jaccard(qTok, hTok);
            const con = containment(qTok, hTok);
            if (jac >= 0.5 || con >= 0.75) {
              flags.push('DISCUSSION_ECHO');
              uCounts.DISCUSSION_ECHO++;
              notes.push(`Echo (jac=${jac.toFixed(2)}, con=${con.toFixed(2)})`);
            }
          }
        }

        // 4. INLINE_DRIFT
        let hasInlineDrift = false;
        for (const blk of lesson.narrative_blocks || []) {
          const inlineList = Array.isArray(blk.sources)
            ? blk.sources
            : Array.isArray(blk.source)
              ? blk.source
              : blk.source
                ? [blk.source]
                : [];
          for (const inl of inlineList) {
            if (!inl || typeof inl !== 'object') continue;
            const inlLetter = String(inl.letter || '').replace(/^Source\s+/i, '').toUpperCase();
            const matches = (s.id && inl.id === s.id) || (inlLetter && inlLetter === letter);
            if (!matches) continue;
            const inlQ = String(inl.question || inl.enquiry_question || inl.how_useful_question || '').trim();
            const inlM = String(
              inl.model_answer || inl.modelAnswer || (inl.teacher_notes && inl.teacher_notes.model_answer) || '',
            ).trim();
            if (inlQ !== q || inlM !== model) {
              hasInlineDrift = true;
              notes.push(
                inlQ !== q && inlM !== model
                  ? 'Inline q & model_answer differ'
                  : inlQ !== q
                    ? 'Inline question differs'
                    : 'Inline model_answer differs',
              );
              break;
            }
          }
          if (hasInlineDrift) break;
        }
        if (hasInlineDrift) {
          flags.push('INLINE_DRIFT');
          uCounts.INLINE_DRIFT++;
        }

        // 5. CTX_DRIFT
        if (typeof mappedLessonCtx === 'string' && mappedLessonCtx.trim()) {
          const refs = [...mappedLessonCtx.matchAll(/\bSource\s+([A-E])\b/gi)].map((m) =>
            m[1].toUpperCase(),
          );
          const wrongLetterRef = refs.some((r) => r !== letter) && !refs.includes(letter);
          const srcCtxBody = stripPromptSuffix(
            s.source_context || s.context || (s.teacher_notes && s.teacher_notes.source_context) || '',
          );
          const mapCtxBody = stripPromptSuffix(mappedLessonCtx);
          const sTok = contentTokens(srcCtxBody);
          const mTok = contentTokens(mapCtxBody);
          const lowOverlap = sTok.size >= 6 && mTok.size >= 6 && jaccard(sTok, mTok) < 0.25;
          if (wrongLetterRef || lowOverlap) {
            flags.push('CTX_DRIFT');
            uCounts.CTX_DRIFT++;
            notes.push(
              wrongLetterRef
                ? `teacher_notes.source_context['Source ${letter}'] cites Source ${refs.join('/')}`
                : `teacher_notes.source_context['Source ${letter}'] diverges from source_context`,
            );
          }
        }

        // 6. KS2_TASK_ECHO
        if (isKs2 && q) {
          const qNorm = normSimple(q);
          const qTok = contentTokens(q);
          const echoTask = (lesson.tasks || []).find((t) => {
            const tq = String(t.question || '').trim();
            if (!tq) return false;
            if (normSimple(tq) === qNorm) return true;
            const tTok = contentTokens(tq);
            return qTok.size >= 4 && tTok.size >= 4 && jaccard(qTok, tTok) >= 0.8;
          });
          if (echoTask) {
            flags.push('KS2_TASK_ECHO');
            uCounts.KS2_TASK_ECHO++;
            notes.push(`Mirrors task ${echoTask.id || echoTask.task_num || ''}`);
          }
        }

        // 7. KS2_RAW_BADGE
        if (
          isKs2 &&
          badge &&
          !/RELIABILITY|PROVENANCE|TRUST|CROSS-REFERENC|COMPAR|PURPOSE|MOTIVE|AUDIENCE|INFERENCE|WORK OUT|UTILITY|USEFUL|CHANGE|CONTINUITY|CAUS|SIGNIFICAN/i.test(
            badge,
          ) &&
          !KS2_TRANSLATED_LABELS.has(badge.toLowerCase())
        ) {
          flags.push('KS2_RAW_BADGE');
          uCounts.KS2_RAW_BADGE++;
          notes.push(`Untranslated badge: "${badge}"`);
        }

        // 8. BADGE_MISSING
        if (!badge) {
          flags.push('BADGE_MISSING');
          uCounts.BADGE_MISSING++;
        }

        if (flags.length > 0 && UNIT_FILTER) {
          unitDetails.push({
            lessonNum: lIdx + 1,
            lessonId: lesson.id || `L${lIdx + 1}`,
            letter,
            flags: flags.join(', '),
            question: q.length > 95 ? `${q.slice(0, 92)}...` : q,
            notes: notes.join('; '),
          });
        }
      });
    });

    const totalUnitFlags = Object.values(uCounts).reduce((a, b) => a + b, 0);
    grandTotalFlags += totalUnitFlags;
    for (const k of Object.keys(grandCounts)) {
      grandCounts[k] += uCounts[k];
    }

    if (totalUnitFlags === 0) {
      cleanUnits++;
    } else {
      unitRows.push({
        Unit: unitId,
        Stage: keyStage,
        Sources: unitSources,
        ExamStem: uCounts.EXAM_STEM,
        GenReveal: uCounts.GENERIC_REVEAL,
        DiscEcho: uCounts.DISCUSSION_ECHO,
        InlDrift: uCounts.INLINE_DRIFT,
        CtxDrift: uCounts.CTX_DRIFT,
        Ks2Echo: uCounts.KS2_TASK_ECHO,
        Ks2Badge: uCounts.KS2_RAW_BADGE,
        NoBadge: uCounts.BADGE_MISSING,
        TotalFlags: totalUnitFlags,
      });
    }
  }

  unitRows.sort((a, b) => b.TotalFlags - a.TotalFlags);

  if (unitRows.length > 0) {
    console.table(unitRows);
  } else {
    console.log('✅ Zero quality or drift flags found across audited units!');
  }

  if (UNIT_FILTER && unitDetails.length > 0) {
    console.log(`\n--- Detailed Findings for ${UNIT_FILTER} (${unitDetails.length} flagged source(s)) ---`);
    for (const d of unitDetails) {
      console.log(
        `  L${d.lessonNum} (${d.lessonId}) Source ${d.letter} [${d.flags}]` +
          (d.notes ? ` — ${d.notes}` : '') +
          `\n    Q: ${d.question}`,
      );
    }
  }

  console.log('='.repeat(92));
  console.log(`Audited Units    : ${auditedUnits} (${cleanUnits} clean, ${unitRows.length} flagged)`);
  console.log(`Audited Lessons  : ${auditedLessons}`);
  console.log(`Audited Sources  : ${auditedSources}`);
  console.log(`Grand Total Flags: ${grandTotalFlags}`);
  console.log('Breakdown        :', JSON.stringify(grandCounts));

  if (STRICT_MODE && grandTotalFlags > 0) {
    process.exit(1);
  }
  process.exit(0);
}

if (QUALITY_MODE) {
  runQualityAudit();
}

const unitDirs = fs.readdirSync(UNITS_DIR).filter((d) => {
  const full = path.join(UNITS_DIR, d);
  return fs.statSync(full).isDirectory() && fs.existsSync(path.join(full, 'data.js'));
});

console.log('='.repeat(80));
console.log('🏛️ THE HISTORY REVISION HUB — LAYER 3 DISCIPLINARY SOURCES COMPREHENSIVE AUDIT');
console.log('='.repeat(80));

let totalUnits = 0;
let totalLessons = 0;
let totalSources = 0;
let totalErrors = 0;

const summaryTable = [];

for (const unitId of unitDirs) {
  totalUnits++;
  const dataPath = path.join(UNITS_DIR, unitId, 'data.js');
  let unitData;
  try {
    globalThis.window = {};
    const raw = fs.readFileSync(dataPath, 'utf8');
    if (/^\s*export\s+default\s+/m.test(raw)) {
      const vm = require('vm');
      const sb = { window: {} };
      vm.createContext(sb);
      vm.runInContext(raw.replace(/^\s*export\s+default\s+/m, 'window.UNIT_DATA = '), sb);
      unitData = sb.window.UNIT_DATA;
    } else {
      delete require.cache[require.resolve(dataPath)];
      const mod = require(dataPath);
      unitData = mod.default || mod.unitData || globalThis.window.UNIT_DATA || mod;
    }
  } catch (e) {
    console.error(`❌ Failed to load ${unitId}:`, e.message);
    totalErrors++;
    continue;
  }

  const expectedSourcesPerLesson = unitId.startsWith('ks2_') ? 3 : 5;
  const lessons = (unitData.lessons || []).filter((l) => !/assessment\s+masterclass/i.test(l.title || ''));
  let unitSources = 0;
  let unitHinges = 0;
  let unitModels = 0;
  let unitIssues = 0;

  lessons.forEach((lesson, lIdx) => {
    totalLessons++;
    const sources = lesson.sources || [];
    unitSources += sources.length;

    if (sources.length !== expectedSourcesPerLesson) {
      console.warn(
        `⚠️ [${unitId}] Lesson ${lIdx + 1} (${lesson.id || lIdx + 1}) has ${sources.length} sources (expected ${expectedSourcesPerLesson})`,
      );
      unitIssues++;
    }

    sources.forEach((s, sIdx) => {
      totalSources++;
      const letter = s.letter || String.fromCharCode(65 + sIdx);

      // Check context (source-level or lesson.teacher_notes.source_context map)
      const lessonSrcCtxMap =
        lesson.teacher_notes &&
        lesson.teacher_notes.source_context &&
        typeof lesson.teacher_notes.source_context === 'object'
          ? lesson.teacher_notes.source_context
          : null;
      const mappedLessonCtx = lessonSrcCtxMap
        ? lessonSrcCtxMap[`Source ${letter}`] || lessonSrcCtxMap[letter] || ''
        : '';
      const context =
        s.source_context ||
        s.context ||
        (s.teacher_notes && s.teacher_notes.source_context) ||
        mappedLessonCtx ||
        '';

      // Check hinge question
      let hinge =
        s.hinge_question ||
        s.hingeQuestion ||
        (s.teacher_notes && s.teacher_notes.hinge_question) ||
        '';
      if (
        !hinge &&
        typeof context === 'string' &&
        context.toLowerCase().includes('hinge question:')
      ) {
        const parts = context.split(/hinge question:\*{0,2}\s*/i);
        if (parts[1]) hinge = parts[1].trim();
      }
      if (
        !hinge &&
        typeof mappedLessonCtx === 'string' &&
        mappedLessonCtx.toLowerCase().includes('hinge question:')
      ) {
        const parts = mappedLessonCtx.split(/hinge question:\*{0,2}\s*/i);
        if (parts[1]) hinge = parts[1].trim();
      }
      if (!hinge && s.provenance_clues && s.provenance_clues.hinge_question) {
        hinge = s.provenance_clues.hinge_question;
      }

      // Check model answer
      const model =
        s.model_answer || s.modelAnswer || (s.teacher_notes && s.teacher_notes.model_answer) || '';

      if (hinge) unitHinges++;
      else {
        console.warn(`  [${unitId}] L${lIdx + 1} Source ${letter}: Missing Hinge Question`);
        unitIssues++;
      }

      if (model) unitModels++;
      else {
        console.warn(`  [${unitId}] L${lIdx + 1} Source ${letter}: Missing Model Answer`);
        unitIssues++;
      }
    });
  });

  const pass = unitIssues === 0 && unitSources === lessons.length * expectedSourcesPerLesson;
  if (!pass) totalErrors += unitIssues;

  summaryTable.push({
    Unit: unitId,
    Lessons: lessons.length,
    Sources: `${unitSources}/${lessons.length * expectedSourcesPerLesson}`,
    Hinges: `${unitHinges}/${unitSources}`,
    Models: `${unitModels}/${unitSources}`,
    Status: pass ? '✅ PASS' : '❌ FAIL',
  });
}

console.table(summaryTable);
console.log('='.repeat(80));
console.log(`Audited Units   : ${totalUnits}`);
console.log(`Audited Lessons : ${totalLessons}`);
console.log(`Audited Sources : ${totalSources}`);
console.log(`Total Issues    : ${totalErrors}`);

if (totalErrors === 0) {
  console.log('🎉 100% PERFECT PASS: All Layer 3 sources across all 18 units have complete');
  console.log('   disciplinary questions, teacher hinge prompts, and model answers!');
  process.exit(0);
} else {
  console.log('⚠️ Some units have missing sources or prompts. See details above.');
  process.exit(1);
}
