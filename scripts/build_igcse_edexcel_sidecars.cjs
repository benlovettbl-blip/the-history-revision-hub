/**
 * Shared Parameterized Sidecar & Engine Bank Compiler for Pearson Edexcel International GCSE History (4HI1)
 * Usage: node scripts/build_igcse_edexcel_sidecars.cjs <unit_id>
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const UNIT_ID = process.argv[2];

const { SIDECAR_CONFIGS } = require('./igcse_edexcel_configs.cjs');

if (!UNIT_ID || !SIDECAR_CONFIGS[UNIT_ID]) {
  console.error('Usage: node scripts/build_igcse_edexcel_sidecars.cjs <unit_id>');
  process.exit(1);
}

const CFG = SIDECAR_CONFIGS[UNIT_ID];
const unitData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', `${UNIT_ID}.json`), 'utf8'));
const specData = JSON.parse(fs.readFileSync(path.join(ROOT, 'public', 'data', 'specifications', CFG.specFile), 'utf8'));

function stripHtmlNormalized(html) {
  return String(html || '').replace(/<[^>]+>/g, ' ').replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\s+/g, ' ').trim();
}
function stripParens(str) {
  return String(str || '').replace(/\s*\([^)]*\)/g, '').replace(/[()]/g, '').replace(/\s{2,}/g, ' ').replace(/\s+([,.;:!?])/g, '$1').trim();
}
function computeHash(text) {
  return crypto.createHash('sha1').update(stripHtmlNormalized(text).toLowerCase(), 'utf8').digest('hex').slice(0, 10);
}
function quickFingerprint(text) {
  const s = stripHtmlNormalized(text).toLowerCase();
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
  return h.toString(16).padStart(8, '0');
}
function trimWords(str, maxW) {
  const words = stripParens(str).split(/\s+/).filter(Boolean);
  if (words.length <= maxW) return words.join(' ').replace(/[,;:\-–—]+$/, '');
  const cut = words.slice(0, maxW);
  while (cut.length > 1 && /^(the|a|an|and|or|of|to|in|on|for|with|by|as|at|that|which|from|into)$/i.test(cut[cut.length - 1])) cut.pop();
  return cut.join(' ').replace(/[,;:\-–—]+$/, '');
}
function writeDualJson(relSubdir, obj) {
  const str = JSON.stringify(obj, null, 2) + '\n';
  for (const base of ['data', path.join('public', 'data')]) {
    const p = path.join(ROOT, base, relSubdir, `${UNIT_ID}.json`);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, str, 'utf8');
  }
}

function buildTimeline() {
  const milestones = [];
  let msNum = 1;
  unitData.lessons.forEach((l, idx) => {
    const eraObj = CFG.eras[CFG.eraIndexForLesson(idx)];
    for (const sIdx of [0, 3]) {
      const b = l.narrative_blocks[sIdx];
      const nextB = l.narrative_blocks[Math.min(sIdx + 1, l.narrative_blocks.length - 1)];
      const vocabSlice = (l.vocab || []).slice(sIdx === 0 ? 0 : 2, sIdx === 0 ? 2 : 4);
      milestones.push({
        id: `${UNIT_ID}_ms_${String(msNum).padStart(2, '0')}`,
        num: msNum,
        order: msNum,
        era: eraObj.id,
        stream: l.thematic_strand,
        date: b.date,
        shortDate: b.date,
        shortTitle: b.title.length > 30 ? b.title.slice(0, 28).trim() + '…' : b.title,
        title: `${b.title} (${b.date})`,
        specTag: `${l.prefix} • Stage ${sIdx + 1}`,
        lessonId: l.id,
        lessonIndex: idx,
        stageNum: sIdx + 1,
        imageUrl: b.image,
        image: b.image,
        caption: b.caption,
        mapUrl: eraObj.mapUrl,
        mapCaption: eraObj.mapCaption,
        catalyst: b.trigger || b.desc,
        turningPoint: b.desc,
        impact: stripHtmlNormalized(b.text).split(/\. /).slice(-1)[0].replace(/\.$/, '') + '.',
        bridgeToNext: nextB ? nextB.title : 'Complete Focus synthesis.',
        keyAgents: [b.actor || 'Historical Figures'],
        keyTerms: vocabSlice.map((v) => ({ term: v.term, definition: v.definition })),
        vocabTerms: vocabSlice.map((v) => v.term),
        stageQuestion: b.question,
      });
      msNum++;
    }
  });
  writeDualJson('timelines', {
    unitId: UNIT_ID,
    schemaVersion: 2,
    courseTitle: unitData.title,
    eyebrow: `Pearson Edexcel IGCSE HISTORY (4HI1) • ${CFG.optionCode.toUpperCase()} LIVING TIMELINE`,
    beatLabels: { catalyst: 'Trigger', turningPoint: 'Turning Point', impact: 'Consequence', bridgeBadge: 'Next Link' },
    streamFilters: unitData.thematic_strands.map((st) => ({ id: st.id, label: st.label, color: st.color })),
    eras: CFG.eras.map(({ mapUrl, mapCaption, ...rest }) => rest),
    milestones,
  });
}

function shouldPreserveAuthoredStageAnswers(unitId) {
  if (process.argv.includes('--force-stage-answers')) return false;
  const p = path.join(ROOT, 'public', 'data', 'stage_answers', `${unitId}.json`);
  if (!fs.existsSync(p)) return false;
  try {
    const existing = JSON.parse(fs.readFileSync(p, 'utf8'));
    if (!existing || existing.plain_english_verified !== true || !existing.lessons) return false;
    const all = Object.values(existing.lessons).flat();
    if (all.length === 0) return false;
    const hasPlaceholder = all.some((s) => (s.passage || []).some((x) => /^(?:Key outcome|Key point \d+)$/i.test(String(x.hint || '').trim())));
    return !hasPlaceholder;
  } catch {
    return false;
  }
}

function buildStageAnswers() {
  if (shouldPreserveAuthoredStageAnswers(UNIT_ID)) {
    console.log(`⏭️  Preserving verified authored stage_answers for ${UNIT_ID} (pass --force-stage-answers to overwrite).`);
    return;
  }
  const lessonsObj = {};
  for (const l of unitData.lessons) {
    lessonsObj[l.id] = l.narrative_blocks.map((b, bIdx) => {
      const sentences = stripHtmlNormalized(b.text).replace(/\[\d+\.\d+\]\s*/g, '').split(/(?<=[.!?])\s+/).filter((s) => s.length > 25);
      return {
        stage: bIdx + 1,
        prose_hash: computeHash(b.text),
        prose_fp: quickFingerprint(b.text),
        question_hash: computeHash(b.question),
        passage: sentences.slice(0, 3).map((s, sIdx) => ({
          hint: trimWords(sIdx === 0 ? b.title : sIdx === 1 ? b.date : 'Key outcome', 4),
          bullet: trimWords(s.replace(/—/g, ', '), 18),
        })),
        answer_summary: trimWords(b.desc, 22),
      };
    });
  }
  writeDualJson('stage_answers', { unit_id: UNIT_ID, plain_english_verified: true, lessons: lessonsObj });
}

function buildMindMap() {
  const colors = ['#1d4ed8', '#0f766e', '#b45309', '#b91c1c', '#4338ca'];
  const children = specData.sections.map((sec, sIdx) => {
    const ktGroup = (unitData.groupings || []).find((g) => g.id === `kt${sec.keyTopicNumber}`);
    const ktLessonIds = ktGroup?.lesson_ids || [];
    const lessonIndices = ktLessonIds.length
      ? ktLessonIds.map((id) => unitData.lessons.findIndex((l) => l.id === id)).filter((n) => n >= 0)
      : [Math.min(unitData.lessons.length - 1, Math.floor((sIdx * unitData.lessons.length) / specData.sections.length))];
    const lessonStart = lessonIndices[0] ?? 0;
    const topicChildren = sec.topics.map((top, tIdx) => {
      const lIdx = lessonIndices[Math.min(tIdx, lessonIndices.length - 1)] ?? lessonStart;
      const lesson = unitData.lessons[lIdx] || unitData.lessons[0];
      const pointChildren = top.points.map((pt, pIdx) => {
        const ptLIdx = lessonIndices[Math.min(pIdx, lessonIndices.length - 1)] ?? lIdx;
        const ptLesson = unitData.lessons[ptLIdx] || lesson;
        const bIdx = Math.min(pIdx, (ptLesson.narrative_blocks.length || 1) - 1);
        const block = ptLesson.narrative_blocks[bIdx];
        const shortLbl = pt.split(':')[0].split(',')[0].slice(0, 42).trim();
        return {
          id: `kt${sec.keyTopicNumber}_t${top.number}_p${pIdx + 1}`,
          tier: 3,
          label: shortLbl,
          dateChip: block.date,
          lessonIndex: ptLIdx,
          stageIndex: bIdx,
          searchTerm: shortLbl.split(/\s+/).slice(0, 2).join(' '),
          gloss: pt,
          children: [{
            id: `kt${sec.keyTopicNumber}_t${top.number}_p${pIdx + 1}_ev`,
            tier: 4,
            label: block.title.slice(0, 38),
            dateChip: block.date,
            lessonIndex: ptLIdx,
            stageIndex: bIdx,
            searchTerm: block.actor,
            gloss: `${block.desc} (${pt})`,
          }],
        };
      });
      return {
        id: `f${sec.keyTopicNumber}_t${top.number}`,
        code: `${sec.keyTopicNumber}.${top.number}`,
        tier: 2,
        label: top.title.replace(/^\d+\.\d+\s*/, '').slice(0, 40),
        dateChip: `${lesson.narrative_blocks[0].date}–${lesson.narrative_blocks[4].date}`,
        lessonIndex: lIdx,
        stageIndex: 0,
        searchTerm: lesson.vocab[0]?.term || top.title,
        q2Chain: `Explain cause -> event -> consequence across ${lesson.title}`,
        gloss: `${top.title}: ${top.points.join('; ')}`,
        children: pointChildren,
      };
    });
    return {
      id: `kt${sec.keyTopicNumber}`,
      keyTopicNumber: sec.keyTopicNumber,
      tier: 1,
      side: sIdx < 3 ? 'left' : 'right',
      color: colors[sIdx % colors.length],
      label: `KT${sec.keyTopicNumber}: ${sec.title.replace(/^Focus\s*\d+:\s*/, '').slice(0, 40)}`,
      dateChip: CFG.dateFenceForFocus(sec.keyTopicNumber),
      lessonIndex: lessonStart,
      stageIndex: 0,
      searchTerm: sec.title.replace(/^Focus\s*\d+:\s*/, '').split(' ').slice(0, 3).join(' '),
      gloss: `${sec.title} — ${sec.topics.map((t) => `${t.title}: ${t.points.join('; ')}`).join(' | ')}`,
      children: topicChildren,
    };
  });

  writeDualJson('mindmaps', {
    unitId: UNIT_ID,
    schemaVersion: 2,
    optionCode: CFG.optionCode,
    paperType: CFG.paperType,
    paperLabel: CFG.paperLabel,
    courseTitle: unitData.title,
    examDateBoundary: CFG.examDateBoundary,
    disclaimer: specData.non_endorsement_notice,
    contextBoundaryNote: CFG.contextBoundaryNote,
    root: { id: UNIT_ID, tier: 0, label: CFG.rootLabel, subLabel: `Edexcel ${CFG.optionCode}`, dateChip: unitData.period, gloss: unitData.enquiry, children },
  });
}

function buildSpecTree() {
  const keyTopics = specData.sections.map((sec, sIdx) => ({
    id: sec.id,
    number: sec.keyTopicNumber,
    title: sec.title,
    dateFence: CFG.dateFenceForFocus(sec.keyTopicNumber),
    outsideFenceWarning: `Keep answers strictly inside ${CFG.dateFenceForFocus(sec.keyTopicNumber)}. Zero SPaG marks apply.`,
    subTopics: sec.topics.map((top, tIdx) => ({
      id: `f${sec.keyTopicNumber}_${top.number}`,
      code: `${sec.keyTopicNumber}.${top.number}`,
      title: top.title.replace(/^\d+\.\d+\s*/, ''),
      dateFence: CFG.dateFenceForFocus(sec.keyTopicNumber),
      outsideFenceTrap: 'Focus on causal sequencing (Paper 1/2) and balanced multi-facet evaluation (Paper 1c / 16m essays).',
      linkedLessonIndices: [Math.min(unitData.lessons.length - 1, Math.floor((sIdx * unitData.lessons.length) / specData.sections.length))],
      anchors: top.points.map((pt, pIdx) => ({ id: `f${sec.keyTopicNumber}_${top.number}_a${pIdx + 1}`, title: pt.slice(0, 56), detail: pt })),
    })),
  }));
  writeDualJson('spec_trees', {
    unitId: UNIT_ID,
    optionCode: CFG.optionCode,
    paperLabel: CFG.paperLabel,
    courseTitle: unitData.title,
    examDateBoundary: CFG.examDateBoundary,
    disclaimer: specData.non_endorsement_notice,
    nonExaminedContextNote: 'Zero SPaG marks are awarded on Pearson Edexcel International GCSE History (4HI1) Papers 1 and 2.',
    rescueTop10: CFG.rescueTop10,
    keyTopics,
  });
}

function buildGlossary() {
  const seen = new Set();
  const entries = [];
  for (const l of unitData.lessons) {
    for (const v of l.vocab || []) {
      const k = String(v.term || '').toLowerCase();
      if (!k || seen.has(k)) continue;
      seen.add(k);
      entries.push({ term: v.term, pronunciation: v.phonetic || v.term, definition: v.definition });
    }
  }
  entries.sort((a, b) => a.term.localeCompare(b.term));
  writeDualJson('glossary', entries);
}

function buildTeacherGuidance() {
  const lessonsMap = {};
  for (const l of unitData.lessons) {
    lessonsMap[l.id] = {
      curriculum_link: `${l.specification_anchor} (Pearson Edexcel IGCSE ${CFG.optionCode} — Zero SPaG marks)`,
      discussion_question: l.enquiry,
      discussion_guidance: l.teacher_notes.primer,
      misconceptions: l.teacher_notes.misconceptions,
      send_adaptation: l.teacher_notes.send_adaptation,
      stretch_challenge: l.teacher_notes.stretch_challenge,
      safeguarding_impartiality: CFG.safeguarding,
      source_context: l.teacher_notes.source_context,
    };
  }
  writeDualJson('teacher_guidance', {
    unit_id: UNIT_ID,
    unit_overview: {
      curriculum_focus: `Full Pearson Edexcel IGCSE History (${CFG.optionCode}) coverage across all five Key Topics (${unitData.period}) for 2027–2029.`,
      disciplinary_threads: 'Cause & consequence, narrative sequencing (Paper 1b/2B 8m), multi-facet evaluation (16m essay/interpretation evaluation), and critical primary source analysis.',
      non_specialist_summary: 'Twelve structured 2-session lessons calibrated against Pearson Edexcel 4HI1 Papers 1 and 2 tariffs with strictly zero SPaG marks.',
    },
    lessons: lessonsMap,
  });
}

function buildArenaCorners() {
  const palette = [
    { corner: 'Corner 1', location: 'Front Left', color: '#dc2626', bg: '#fef2f2', border: '#fca5a5', badgeBg: '#fee2e2' },
    { corner: 'Corner 2', location: 'Front Right', color: '#2563eb', bg: '#eff6ff', border: '#93c5fd', badgeBg: '#dbeafe' },
    { corner: 'Corner 3', location: 'Back Left', color: '#d97706', bg: '#fffbeb', border: '#fcd34d', badgeBg: '#fef3c7' },
    { corner: 'Corner 4', location: 'Back Right', color: '#059669', bg: '#f0fdf4', border: '#86efac', badgeBg: '#dcfce7' },
  ];
  const out = {};
  for (const l of unitData.lessons) {
    out[l.id] = {
      enquiry: l.enquiry,
      corners: l.four_corners.map((fc, i) => ({
        ...palette[i],
        label: fc.label.toUpperCase(),
        title: fc.label,
        detail: fc.detail,
        starter: `&ldquo;Our corner (${fc.label}) mattered most because ${fc.detail.charAt(0).toLowerCase() + fc.detail.slice(1)}&rdquo;`,
      })),
    };
  }
  const p = path.join(ROOT, 'src', 'engine', 'arena_corners', `${UNIT_ID}.js`);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, `/**\n * ARENA FOUR CORNERS: ${unitData.title} (${UNIT_ID})\n * Zero dictator roleplay — evaluative historian perspectives.\n */\nexport const ${CFG.constExportCorners} = ${JSON.stringify(out, null, 2)};\n`, 'utf8');
}

function buildArenaStandoffs() {
  const out = {};
  for (const l of unitData.lessons) {
    const b1 = l.narrative_blocks[0];
    const b4 = l.narrative_blocks[3];
    const terms = (l.vocab || []).map((v) => v.term);
    out[l.id] = {
      title: `Historians Debate: ${l.title}`,
      subtitle: `${l.prefix}: ${l.enquiry}`,
      roleA: { name: `Historian A: ${b1.tag || 'Structural Causes'}`, title: b1.title, objective: b1.desc, starter: `&ldquo;From our evidence on ${b1.title}, the decisive factor was...&rdquo;`, keyTerms: terms.slice(0, 4) },
      roleB: { name: `Historian B: ${b4.tag || 'Turning Points'}`, title: b4.title, objective: b4.desc, starter: `&ldquo;While ${b1.title} set the stage, ${b4.title} drove the outcome because...&rdquo;`, keyTerms: terms.slice(2, 6) },
    };
  }
  const p = path.join(ROOT, 'src', 'engine', 'arena_standoffs', `${UNIT_ID}.js`);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, `/**\n * ARENA STANDOFFS: ${unitData.title} (${UNIT_ID})\n * Strictly historian-vs-historian framing — zero dictator roleplay.\n */\nexport const ${CFG.constExportStandoffs} = ${JSON.stringify(out, null, 2)};\n`, 'utf8');
}

function buildMockBank() {
  const byLesson = {};
  for (const l of unitData.lessons) {
    const q = l.exam_practice.questions[l.exam_practice.questions.length - 1];
    const isEssay = q.marks >= 16;
    const lNum = Number(String(l.id).replace(/[^0-9]/g, '')) || 1; const mockFile = lNum <= 4 ? 'mock_1' : lNum <= 8 ? 'mock_2' : 'mock_3';
    byLesson[l.id] = [{
      id: `${UNIT_ID}_${l.id}_mock_practice`,
      mockId: `${UNIT_ID}_${mockFile}`,
      qCode: isEssay ? '(c) 16m' : q.marks === 8 ? '(b) 8m' : '(a) 6m',
      mockTitle: `Pearson Edexcel IGCSE (${CFG.optionCode}) Practice Bank`,
      paperCode: CFG.optionCode,
      type: q.type,
      marks: q.marks,
      spag_marks: 0,
      targetMins: q.time_minutes,
      questionText: q.question,
      stimulus: [],
      sourceExtract: '',
      modelAnswer: q.model,
      model_tiers: {
        tier_low: { title: q.model_tiers.tier_1.title, score: q.model_tiers.tier_1.score, level: 'Low Band', text: q.model_tiers.tier_1.text, verdict: 'Assertion-led or descriptive; add precise causal links and balanced facets.' },
        tier_mid: { title: q.model_tiers.tier_2.title, score: q.model_tiers.tier_2.score, level: 'Mid Band', text: q.model_tiers.tier_2.text, verdict: 'Sound explanation; sharpen balance and comparative judgement.' },
        tier_top: { title: q.model_tiers.tier_3.title, score: q.model_tiers.tier_3.score, level: 'Top Band Benchmark', text: q.model_tiers.tier_3.text, verdict: 'Full top-band Pearson Edexcel IGCSE benchmark (Zero SPaG marks).' },
      },
      pdfUrl: `/pdfs/mocks/${UNIT_ID}/${UNIT_ID}_${mockFile}_paper.pdf`,
      mockUrl: `/pdfs/mocks/${UNIT_ID}/${UNIT_ID}_${mockFile}_paper.pdf`,
      examiner_tip: 'Zero SPaG marks on Pearson Edexcel 4HI1. Balance multiple factors clearly and finish with a direct, evidence-backed judgement.',
    }];
  }
  const p = path.join(ROOT, 'src', 'engine', `mock_exam_bank_${UNIT_ID}.js`);
  fs.writeFileSync(p, `/**\n * Pearson Edexcel IGCSE History (${CFG.optionCode}) — ${UNIT_ID}\n * Zero SPaG marks. Independent HistoryStep resource — not endorsed by Pearson.\n */\nexport const ${CFG.constExportMock} = ${JSON.stringify({ [UNIT_ID]: byLesson }, null, 2)};\n`, 'utf8');
}

function main() {
  buildTimeline();
  buildStageAnswers();
  buildMindMap();
  buildSpecTree();
  buildGlossary();
  buildTeacherGuidance();
  buildArenaCorners();
  buildArenaStandoffs();
  buildMockBank();
  console.log(`✅ Built all 9 sidecar/engine banks for ${UNIT_ID}.`);
}

main();
