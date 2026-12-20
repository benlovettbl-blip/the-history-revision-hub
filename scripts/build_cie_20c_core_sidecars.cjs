/**
 * Deterministic Sidecar & Engine Bank Compiler for `cie_20c_core`
 * Cambridge IGCSE History (0470/0977) — Option B Core (1919–c.1989)
 *
 * Writes ONLY `cie_20c_core`-scoped files:
 *  1. data/timelines/cie_20c_core.json (+ public/data/timelines/...)
 *  2. data/stage_answers/cie_20c_core.json (+ public/data/stage_answers/...)
 *  3. data/mindmaps/cie_20c_core.json (+ public/data/mindmaps/...)
 *  4. data/spec_trees/cie_20c_core.json (+ public/data/spec_trees/...)
 *  5. data/glossary/cie_20c_core.json (+ public/data/glossary/...)
 *  6. data/teacher_guidance/cie_20c_core.json (+ public/data/teacher_guidance/...)
 *  7. src/engine/arena_corners/cie_20c_core.js
 *  8. src/engine/arena_standoffs/cie_20c_core.js
 *  9. src/engine/mock_exam_bank_cie_20c_core.js
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const UNIT_ID = 'cie_20c_core';

const unitData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', `${UNIT_ID}.json`), 'utf8'));
const specData = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'public', 'data', 'specifications', 'cie_0470_20c_core.json'), 'utf8'),
);

function stripHtmlNormalized(html) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripParens(str) {
  return String(str || '')
    .replace(/\s*\([^)]*\)/g, '')
    .replace(/[()]/g, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+([,.;:!?])/g, '$1')
    .trim();
}

function computeHash(text) {
  return crypto
    .createHash('sha1')
    .update(stripHtmlNormalized(text).toLowerCase(), 'utf8')
    .digest('hex')
    .slice(0, 10);
}

function quickFingerprint(text) {
  const s = stripHtmlNormalized(text).toLowerCase();
  let h = 5381;
  for (let i = 0; i < s.length; i++) {
    h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

function writeDualJson(relSubdir, obj) {
  const str = JSON.stringify(obj, null, 2) + '\n';
  const pData = path.join(ROOT, 'data', relSubdir, `${UNIT_ID}.json`);
  const pPub = path.join(ROOT, 'public', 'data', relSubdir, `${UNIT_ID}.json`);
  fs.mkdirSync(path.dirname(pData), { recursive: true });
  fs.mkdirSync(path.dirname(pPub), { recursive: true });
  fs.writeFileSync(pData, str, 'utf8');
  fs.writeFileSync(pPub, str, 'utf8');
}

const ERA_MAPS = {
  kt12: {
    url: '/images/cie_20c_core/atlas/cie_20c_core_era_1_versailles_league_1919_1936.svg',
    caption: 'Reference Map: Treaty of Versailles, Ruhr Crisis & League of Nations Diplomacy (1919–1936).',
  },
  kt34: {
    url: '/images/cie_20c_core/atlas/cie_20c_core_era_2_hitler_war_1935_1939.svg',
    caption: 'Reference Map: Hitler’s Foreign Policy, Munich Appeasement & Outbreak of War (1935–1939).',
  },
  kt56: {
    url: '/images/cie_20c_core/atlas/cie_20c_core_era_3_cold_war_europe_1945_1989.svg',
    caption: 'Reference Map: Divided Europe, Iron Curtain, Soviet Crises & Peaceful Revolutions (1945–1989).',
  },
};

// ============================================================================
// 1. LIVING TIMELINE (24 Milestones across 3 Eras & 4 Streams)
// ============================================================================
function buildTimeline() {
  const milestones = [];
  let msNum = 1;
  unitData.lessons.forEach((l, idx) => {
    const era = idx < 4 ? 'kt12' : idx < 8 ? 'kt34' : 'kt56';
    const picks = [0, 3];
    for (const sIdx of picks) {
      const b = l.narrative_blocks[sIdx];
      const nextB = l.narrative_blocks[Math.min(sIdx + 1, l.narrative_blocks.length - 1)];
      const mapInfo = ERA_MAPS[era];
      const vocabSlice = (l.vocab || []).slice(sIdx === 0 ? 0 : 2, sIdx === 0 ? 2 : 4);
      milestones.push({
        id: `${UNIT_ID}_ms_${String(msNum).padStart(2, '0')}`,
        num: msNum,
        order: msNum,
        era,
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
        mapUrl: mapInfo.url,
        mapCaption: mapInfo.caption,
        catalyst: b.trigger || b.desc,
        turningPoint: b.desc,
        impact: stripHtmlNormalized(b.text).split(/\. /).slice(-1)[0].replace(/\.$/, '') + '.',
        bridgeToNext: nextB ? nextB.title : 'Complete Key Topic synthesis.',
        keyAgents: [b.actor || 'International Leaders'],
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
    eyebrow: 'CAMBRIDGE IGCSE HISTORY (0470/0977) • OPTION B CORE LIVING TIMELINE',
    beatLabels: {
      catalyst: 'Trigger',
      turningPoint: 'Turning Point',
      impact: 'Consequence',
      bridgeBadge: 'Next Link',
    },
    streamFilters: unitData.thematic_strands.map((st) => ({
      id: st.id,
      label: st.label,
      color: st.color,
    })),
    eras: [
      {
        id: 'kt12', code: 'KT1–2', badge: 'KT1–KT2',
        pillLabel: 'KT1–2: Versailles & League (1919–1936)',
        title: 'Key Topics 1–2: Versailles & League of Nations, 1919–1936',
        color: '#0f766e', accent: '#14b8a6', softBg: '#f0fdfa', softBorder: '#99f6e4',
      },
      {
        id: 'kt34', code: 'KT3–4', badge: 'KT3–KT4',
        pillLabel: 'KT3–4: Road to War & Cold War (1933–1949)',
        title: 'Key Topics 3–4: Collapse of Peace & Origins of the Cold War, 1933–1949',
        color: '#b45309', accent: '#f59e0b', softBg: '#fffbeb', softBorder: '#fde68a',
      },
      {
        id: 'kt56', code: 'KT5–6', badge: 'KT5–KT6',
        pillLabel: 'KT5–6: Containment & Eastern Europe (1948–1989)',
        title: 'Key Topics 5–6: Containment & Soviet Control of Eastern Europe, 1948–1989',
        color: '#1d4ed8', accent: '#3b82f6', softBg: '#eff6ff', softBorder: '#bfdbfe',
      },
    ],
    milestones,
  });
}

// ============================================================================
// 2. STAGE ANSWERS (Classroom Spotlight — zero parentheses)
// ============================================================================
function trimWords(str, maxW) {
  const words = stripParens(str).split(/\s+/).filter(Boolean);
  if (words.length <= maxW) return words.join(' ').replace(/[,;:\-–—]+$/, '');
  const cut = words.slice(0, maxW);
  while (cut.length > 1 && /^(the|a|an|and|or|of|to|in|on|for|with|by|as|at|that|which|from|into)$/i.test(cut[cut.length - 1])) {
    cut.pop();
  }
  return cut.join(' ').replace(/[,;:\-–—]+$/, '');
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
      const sentences = stripHtmlNormalized(b.text)
        .replace(/\[\d+\.\d+\]\s*/g, '')
        .split(/(?<=[.!?])\s+/)
        .filter((s) => s.length > 25);
      const passage = sentences.slice(0, 3).map((s, sIdx) => ({
        hint: trimWords(sIdx === 0 ? b.title : sIdx === 1 ? b.date : 'Key outcome', 4),
        bullet: trimWords(s.replace(/—/g, ', '), 18),
      }));
      return {
        stage: bIdx + 1,
        prose_hash: computeHash(b.text),
        prose_fp: quickFingerprint(b.text),
        question_hash: computeHash(b.question),
        passage,
        answer_summary: trimWords(b.desc, 22),
      };
    });
  }
  writeDualJson('stage_answers', {
    unit_id: UNIT_ID,
    plain_english_verified: true,
    lessons: lessonsObj,
  });
}

// ============================================================================
// 3. 5-RING MIND MAP (Verbatim KT1–KT6 Spec Alignment)
// ============================================================================
function buildMindMap() {
  const colors = ['#0f766e', '#0369a1', '#b45309', '#4338ca', '#b91c1c', '#15803d'];
  const children = specData.sections.map((sec, sIdx) => {
    const lessonStart = sIdx * 2;
    const topicChildren = sec.topics.map((top, tIdx) => {
      const lIdx = lessonStart + tIdx;
      const lesson = unitData.lessons[lIdx] || unitData.lessons[lessonStart];
      const pointChildren = top.points.map((pt, pIdx) => {
        const bIdx = Math.min(pIdx, (lesson.narrative_blocks.length || 1) - 1);
        const block = lesson.narrative_blocks[bIdx];
        const shortLbl = pt.split(':')[0].split(',')[0].slice(0, 42).trim();
        return {
          id: `kt${sec.keyTopicNumber}_t${top.number}_p${pIdx + 1}`,
          tier: 3,
          label: shortLbl,
          dateChip: block.date,
          lessonIndex: lIdx,
          stageIndex: bIdx,
          searchTerm: shortLbl.split(/\s+/).slice(0, 2).join(' '),
          gloss: pt,
          children: [
            {
              id: `kt${sec.keyTopicNumber}_t${top.number}_p${pIdx + 1}_ev`,
              tier: 4,
              label: block.title.slice(0, 38),
              dateChip: block.date,
              lessonIndex: lIdx,
              stageIndex: bIdx,
              searchTerm: block.actor,
              gloss: `${block.desc} (${pt})`,
            },
          ],
        };
      });
      return {
        id: `kt${sec.keyTopicNumber}_t${top.number}`,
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
      label: sec.title.replace(/^Topic\s*\d+:\s*/, 'KT' + sec.keyTopicNumber + ': ').slice(0, 44),
      dateChip: sec.keyTopicNumber <= 2 ? '1919–1936' : sec.keyTopicNumber <= 4 ? '1933–1949' : '1948–1989',
      lessonIndex: lessonStart,
      stageIndex: 0,
      searchTerm: sec.title.replace(/^Topic\s*\d+:\s*/, '').split(' ').slice(0, 3).join(' '),
      gloss: `${sec.title} — ${sec.topics.map((t) => `${t.title}: ${t.points.join('; ')}`).join(' | ')}`,
      children: topicChildren,
    };
  });

  writeDualJson('mindmaps', {
    unitId: UNIT_ID,
    schemaVersion: 2,
    optionCode: '0470/0977 Option B Core',
    paperType: 'Cambridge IGCSE Core Content',
    paperLabel: 'Paper 1 Core (60m) & Paper 2 Document Questions (40m) • Zero SPaG',
    courseTitle: unitData.title,
    examDateBoundary: '1919–c.1989 (Syllabus 2027–2029)',
    disclaimer: 'Independent educational resource aligned to Cambridge IGCSE History (0470/0977) — not endorsed by Cambridge International Education.',
    contextBoundaryNote: 'Paper 2 Prescribed Topics: June 2027 = KT6 Eastern Europe; Nov 2027 = KT1 Versailles; June 2028 = KT3 Hitler; Nov 2028 = KT4 Cold War blame; June 2029 = KT2 League.',
    root: {
      id: UNIT_ID,
      tier: 0,
      label: '20th Century Core',
      subLabel: 'CIE 0470/0977 • 1919–1989',
      dateChip: '1919–1989',
      gloss: unitData.enquiry,
      children,
    },
  });
}

// ============================================================================
// 4. SPEC TREE (Verbatim Mirror of cie_0470_20c_core.json)
// ============================================================================
function buildSpecTree() {
  const keyTopics = specData.sections.map((sec, sIdx) => ({
    id: sec.id,
    number: sec.keyTopicNumber,
    title: sec.title,
    dateFence: sec.keyTopicNumber <= 2 ? '1919–1936' : sec.keyTopicNumber <= 4 ? '1933–1949' : '1948–c.1989',
    outsideFenceWarning: 'Keep Paper 1 answers tightly within the dates asked in the question. Zero SPaG marks apply.',
    subTopics: sec.topics.map((top, tIdx) => ({
      id: `kt${sec.keyTopicNumber}_${top.number}`,
      code: `${sec.keyTopicNumber}.${top.number}`,
      title: top.title.replace(/^\d+\.\d+\s*/, ''),
      dateFence: sec.keyTopicNumber <= 2 ? '1919–1936' : sec.keyTopicNumber <= 4 ? '1933–1949' : '1948–c.1989',
      outsideFenceTrap: 'Focus on causal explanation and balanced evaluation rather than generic narrative.',
      linkedLessonIndices: [sIdx * 2 + tIdx],
      anchors: top.points.map((pt, pIdx) => ({
        id: `kt${sec.keyTopicNumber}_${top.number}_a${pIdx + 1}`,
        title: pt.slice(0, 56),
        detail: pt,
      })),
    })),
  }));

  writeDualJson('spec_trees', {
    unitId: UNIT_ID,
    optionCode: '0470/0977 Option B',
    paperLabel: 'Paper 1 Core (60m) & Paper 2 Document Questions (40m)',
    courseTitle: unitData.title,
    examDateBoundary: '1919–c.1989 (2027–2029 Cycle)',
    disclaimer: specData.non_endorsement_notice,
    nonExaminedContextNote: 'Zero SPaG marks are awarded on Cambridge IGCSE History (0470/0977) Papers 1, 2, or 4.',
    rescueTop10: [
      { year: '1919', event: 'Treaty of Versailles', significance: 'Article 231 War Guilt, reparations, land losses & military limits.' },
      { year: '1923', event: 'Ruhr Crisis & Corfu', significance: 'Hyperinflation weakened Weimar; Mussolini exposed League limits.' },
      { year: '1931–33', event: 'Manchurian Crisis', significance: 'Slow Lytton Report and no sanctions proved League weakness.' },
      { year: '1935–36', event: 'Abyssinia & Rhineland', significance: 'Hoare-Laval betrayal and unopposed remilitarisation.' },
      { year: '1938', event: 'Anschluss & Munich', significance: 'Hitler absorbed Austria and the Sudetenland without war.' },
      { year: '1939', event: 'Nazi–Soviet Pact', significance: 'Cleared Hitler’s invasion of Poland on 1 September 1939.' },
      { year: '1945', event: 'Yalta & Potsdam', significance: 'Wartime unity fractured over Poland and the atomic bomb.' },
      { year: '1948–49', event: 'Berlin Airlift & NATO', significance: 'Permanently divided Germany into FRG and GDR.' },
      { year: '1962', event: 'Cuban Missile Crisis', significance: 'Closest superpower approach to nuclear war; hotline created.' },
      { year: '1989', event: 'Fall of the Berlin Wall', significance: 'Solidarity, Gorbachev’s Sinatra Doctrine & peaceful revolutions.' },
    ],
    keyTopics,
  });
}

// ============================================================================
// 5. GLOSSARY
// ============================================================================
function buildGlossary() {
  const seen = new Set();
  const entries = [];
  for (const l of unitData.lessons) {
    for (const v of l.vocab || []) {
      const key = String(v.term || '').toLowerCase();
      if (!key || seen.has(key)) continue;
      seen.add(key);
      entries.push({
        term: v.term,
        pronunciation: v.phonetic || v.term,
        definition: v.definition,
      });
    }
  }
  entries.sort((a, b) => a.term.localeCompare(b.term));
  writeDualJson('glossary', entries);
}

// ============================================================================
// 6. TEACHER GUIDANCE
// ============================================================================
function buildTeacherGuidance() {
  const lessonsMap = {};
  for (const l of unitData.lessons) {
    lessonsMap[l.id] = {
      curriculum_link: `${l.specification_anchor} (Cambridge IGCSE 0470/0977 Option B Core — Zero SPaG marks)`,
      discussion_question: l.enquiry,
      discussion_guidance: l.teacher_notes.primer,
      misconceptions: l.teacher_notes.misconceptions,
      send_adaptation: l.teacher_notes.send_adaptation,
      stretch_challenge: l.teacher_notes.stretch_challenge,
      safeguarding_impartiality: 'Present contested international episodes (Versailles, Cold War blame, Vietnam, Eastern Europe) through multiple documented perspectives without partisan bias or dictator roleplay.',
      source_context: l.teacher_notes.source_context,
    };
  }
  writeDualJson('teacher_guidance', {
    unit_id: UNIT_ID,
    unit_overview: {
      curriculum_focus: 'Full Cambridge IGCSE History (0470/0977) Option B Core coverage across Key Topics 1–6 (1919–c.1989) for the 2027–2029 examination cycle.',
      disciplinary_threads: 'Cause & consequence, international diplomacy, source utility/reliability/cross-referencing (Paper 2), and balanced "How far do you agree?" evaluation (Paper 1c).',
      non_specialist_summary: 'Twelve structured 2-session lessons calibrated against Cambridge 0470/0977 command words (4m/6m/10m Paper 1 Core and 7m/9m Paper 2 source skills) with strictly zero SPaG marks.',
    },
    lessons: lessonsMap,
  });
}

// ============================================================================
// 7. ARENA FOUR CORNERS
// ============================================================================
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
  const fileStr = `/**\n * ARENA FOUR CORNERS: ${unitData.title} (${UNIT_ID})\n * 12 Evaluative Historical Debates — Cambridge IGCSE 0470/0977.\n */\nexport const CIE_20C_CORE_CORNERS = ${JSON.stringify(out, null, 2)};\n`;
  fs.mkdirSync(path.join(ROOT, 'src', 'engine', 'arena_corners'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'src', 'engine', 'arena_corners', `${UNIT_ID}.js`), fileStr, 'utf8');
}

// ============================================================================
// 8. ARENA STANDOFFS (Strictly Historian-vs-Historian Framing)
// ============================================================================
function buildArenaStandoffs() {
  const out = {};
  for (const l of unitData.lessons) {
    const b1 = l.narrative_blocks[0];
    const b4 = l.narrative_blocks[3];
    const terms = (l.vocab || []).map((v) => v.term);
    out[l.id] = {
      title: `Historians Debate: ${l.title}`,
      subtitle: `${l.prefix}: ${l.enquiry}`,
      roleA: {
        name: `Historian A: ${b1.tag || 'Structural Causes'}`,
        title: b1.title,
        objective: b1.desc,
        starter: `&ldquo;From our evidence on ${b1.title}, the decisive factor was...&rdquo;`,
        keyTerms: terms.slice(0, 4),
      },
      roleB: {
        name: `Historian B: ${b4.tag || 'Immediate Triggers'}`,
        title: b4.title,
        objective: b4.desc,
        starter: `&ldquo;While ${b1.title} set the stage, ${b4.title} drove the outcome because...&rdquo;`,
        keyTerms: terms.slice(2, 6),
      },
    };
  }
  const fileStr = `/**\n * ARENA STANDOFFS: ${unitData.title} (${UNIT_ID})\n * 12 Respectful Historiographical Debates — ZERO dictator roleplay.\n */\nexport const CIE_20C_CORE_STANDOFFS = ${JSON.stringify(out, null, 2)};\n`;
  fs.mkdirSync(path.join(ROOT, 'src', 'engine', 'arena_standoffs'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'src', 'engine', 'arena_standoffs', `${UNIT_ID}.js`), fileStr, 'utf8');
}

// ============================================================================
// 9. MOCK EXAM BANK (3 Full Cambridge 0470 Mocks + Lesson Practice Bank)
// ============================================================================
function buildMockBank() {
  const byLesson = {};
  for (const l of unitData.lessons) {
    const q = l.exam_practice.questions[l.exam_practice.questions.length - 1];
    byLesson[l.id] = [
      {
        id: `${UNIT_ID}_${l.id}_mock_practice`,
        mockId: `${UNIT_ID}_paper1_practice`,
        qCode: q.marks === 10 ? '(c)' : q.marks === 9 ? 'Q5' : 'Q4',
        mockTitle: 'Cambridge IGCSE (0470/0977) Option B Practice Bank',
        paperCode: q.marks === 10 ? 'Paper 1 Core (0470/11–13)' : 'Paper 2 Document (0470/21–23)',
        type: q.type,
        marks: q.marks,
        spag_marks: 0,
        targetMins: q.time_minutes,
        questionText: q.question,
        stimulus: [],
        sourceExtract: '',
        modelAnswer: q.model,
        model_tiers: {
          tier_low: { title: q.model_tiers.tier_1.title, score: q.model_tiers.tier_1.score, level: 'Low Band', text: q.model_tiers.tier_1.text, verdict: 'Assertion-led or descriptive; add explicit causal/source links.' },
          tier_mid: { title: q.model_tiers.tier_2.title, score: q.model_tiers.tier_2.score, level: 'Mid Band', text: q.model_tiers.tier_2.text, verdict: 'Solid explanation; sharpen balance and substantiated judgement.' },
          tier_top: { title: q.model_tiers.tier_3.title, score: q.model_tiers.tier_3.score, level: 'Top Band Benchmark', text: q.model_tiers.tier_3.text, verdict: 'Full top-band Cambridge IGCSE benchmark (Zero SPaG marks).' },
        },
        pdfUrl: `/pdfs/mocks/${UNIT_ID}/${UNIT_ID}_${["lesson_11","lesson_12"].includes(l.id) ? "mock_2" : ["lesson_1","lesson_2"].includes(l.id) ? "mock_3" : "mock_1"}_paper.pdf`,
        mockUrl: `/pdfs/mocks/${UNIT_ID}/${UNIT_ID}_${["lesson_11","lesson_12"].includes(l.id) ? "mock_2" : ["lesson_1","lesson_2"].includes(l.id) ? "mock_3" : "mock_1"}_paper.pdf`,
        examiner_tip: 'Zero SPaG marks on Cambridge 0470/0977. Explain both sides clearly and finish with a direct, evidence-backed judgement.',
      },
    ];
  }

  const fileStr = `/**\n * Cambridge IGCSE History (0470/0977) — Option B Core (${UNIT_ID})\n * Unseen Additional Practice Question Bank across Lessons 1–12.\n * Zero SPaG marks. Independent HistoryStep resource — not endorsed by Cambridge International Education.\n */\nexport const MOCK_BANK_CIE_20C_CORE = ${JSON.stringify({ [UNIT_ID]: byLesson }, null, 2)};\n`;
  fs.writeFileSync(path.join(ROOT, 'src', 'engine', `mock_exam_bank_${UNIT_ID}.js`), fileStr, 'utf8');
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
  console.log(`✅ Built all 9 sidecar/engine banks for ${UNIT_ID} (byte-identical data/ <-> public/data/ pairs).`);
}

main();
