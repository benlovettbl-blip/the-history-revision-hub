'use strict';

/**
 * scripts/build_maos_china_sidecars.cjs
 *
 * Generates all companion JSON & JS sidecars for maos_china:
 *  - data/spec_trees/maos_china.json (+ public mirror)
 *  - data/mindmaps/maos_china.json (+ public mirror)
 *  - data/timelines/maos_china.json (+ public mirror)
 *  - public/data/stage_answers/maos_china.json (+ data mirror; 80 Spotlight entries, 0 parens)
 *  - data/teacher_guidance/maos_china.json (+ public mirror)
 *  - data/glossary/maos_china.json (+ public mirror)
 *  - src/engine/arena_corners/maos_china.js
 *  - src/engine/arena_standoffs/maos_china.js
 *  - data/curriculum_facts_manifest.json (maos_china entry)
 *  - src/engine/mock_exam_bank_maos_china.js
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.join(__dirname, '..');
const SPEC = require('../public/data/specifications/paper3_32_maos_china.json');
const UNIT = require('../data/maos_china.json');
const SEC_B = require('./components/maos_china_section_b_data.cjs');

function writeDualJson(relPath, obj) {
  const txt = JSON.stringify(obj, null, 2) + '\n';
  for (const base of [path.join(ROOT, 'data', relPath), path.join(ROOT, 'public', 'data', relPath)]) {
    fs.mkdirSync(path.dirname(base), { recursive: true });
    fs.writeFileSync(base, txt, 'utf8');
  }
}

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

function buildSpecTree() {
  const ktFences = [
    {
      dateFence: '1945–1957',
      outsideFenceWarning: 'Keep strictly inside 1945–57: omit 1920s Northern Expedition details; place Great Leap communes (1958–62) in Key Topic 2.',
    },
    {
      dateFence: '1949–1965',
      outsideFenceWarning: 'Keep strictly inside 1949–65: Cultural Revolution Red Guards (1966–76) belong in Key Topic 3; Deng’s 1978–92 opening lies outside 1976.',
    },
    {
      dateFence: '1962–1976',
      outsideFenceWarning: 'Keep strictly inside 1962–76: stop at the October 1976 arrest of the Gang of Four; 1978 Reform and Opening Up lies beyond 1976.',
    },
    {
      dateFence: '1949–1976',
      outsideFenceWarning: 'Trace thematic social, educational, health, and cultural shifts across 1949–76 without importing post-1976 One-Child Policy or Tiananmen 1989.',
    },
  ];

  const keyTopics = SPEC.sections.map((sec, sIdx) => {
    const kNum = sec.keyTopicNumber;
    const subTopics = sec.topics.map((top, tIdx) => {
      const lessonIdx = sIdx * 4 + tIdx;
      const lesson = UNIT.lessons[lessonIdx];
      const epArr = Array.isArray(lesson.exam_practice) ? lesson.exam_practice : lesson.exam_practice?.questions || [];
      const q2 = epArr.find((q) => q.marks === 12) || epArr[1] || epArr[0];
      return {
        id: `kt${kNum}_${tIdx + 1}`,
        code: `${kNum}.${tIdx + 1}`,
        title: top.title.replace(/^\d+\.\s*/, ''),
        dateFence: lesson.datesBadge,
        outsideFenceTrap: ktFences[sIdx].outsideFenceWarning,
        linkedLessonIndices: [lessonIdx],
        anchors: [
          {
            id: `kt${kNum}_${tIdx + 1}_a1`,
            title: lesson.title,
            dateTag: lesson.datesBadge,
            lessonIndex: lessonIdx,
            recallPrompt: lesson.enquiry,
            facts: [
              ...top.points,
              ...lesson.workbook_stages.slice(0, 3).map((st) => st.level_4),
            ],
            examLens: {
              lensType: 'Paper 3 Modern Depth',
              points: [
                {
                  label: 'Q2 Explain Why (12m)',
                  text: q2.question,
                },
                {
                  label: 'Q3a Source Utility (8m)',
                  text: SEC_B[`KT${kNum}`].q3a.stem,
                },
                {
                  label: 'Q3b–d Interpretations (24m)',
                  text: SEC_B[`KT${kNum}`].q3d.stem,
                },
              ],
            },
            questionSearchTerm: lesson.title.split(' ')[0],
          },
        ],
      };
    });
    return {
      id: `kt${kNum}`,
      number: kNum,
      title: sec.title,
      dateFence: ktFences[sIdx].dateFence,
      outsideFenceWarning: ktFences[sIdx].outsideFenceWarning,
      subTopics,
    };
  });

  return {
    unitId: 'maos_china',
    optionCode: '1HI0/32',
    paperLabel: 'Paper 3 · Modern Depth Study',
    courseTitle: "Mao's China, 1945–76",
    examDateBoundary: '1945–1976',
    disclaimer: 'Aligned to Pearson Edexcel GCSE (9–1) History (1HI0). Independent educational resource — not endorsed by Pearson.',
    nonExaminedContextNote: 'Chronology closes with the October 1976 arrest of the Gang of Four (post-1976 Deng Xiaoping Reform and Opening Up excluded).',
    rescueTop10: [
      { year: '1945–49', event: 'Chinese Civil War & Proclamation of the PRC', significance: 'Mao’s PLA guerrilla-to-conventional shift, Manchuria/Huaihai victories, and GMD hyperinflation created the PRC on 1 Oct 1949.' },
      { year: '1949–54', event: 'CPPCC, Danwei & Democratic Centralism', significance: 'Beneath the CPPCC coalition façade, Mao’s Politburo built a 6m+ Party pyramid policing jobs, housing, and rations.' },
      { year: '1950–52', event: 'Suppress Counter-Revolutionaries, Three Antis & Five Antis', significance: '700,000+ executed in public terror campaigns while urban purges crushed independent merchants and corrupt officials.' },
      { year: '1956–57', event: 'Hundred Flowers Campaign & Anti-Rightist Purge', significance: 'Brief open criticism turned into Deng Xiaoping’s purge exiling 500,000 experts ahead of 1958.' },
      { year: '1950–57', event: 'Agrarian Reform Law & Enforced Collectivisation', significance: '1–2m landlords killed dividing fields before 1955 forced 95%+ of peasant households into Higher-Stage APC collectives.' },
      { year: '1953–57', event: 'First Five-Year Plan', significance: 'Soviet loans and 10,000+ advisers helped boost steel to 5.35m tonnes while starving consumer goods.' },
      { year: '1958–62', event: 'Great Leap Forward, Lushan Purge & Great Famine', significance: 'Backyard steel, People’s Communes, Lysenkoism, and Peng Dehuai’s purge caused 30–45m deaths before Liu and Deng’s 1962 recovery.' },
      { year: '1966–68', event: 'Cultural Revolution, Red Guards & Four Olds', significance: '11m teens at Tiananmen rallies smashed Qufu and targets before armed factional battles forced PLA restoration of order.' },
      { year: '1968–76', event: 'Zhiqing Exile, Lin Biao Crash & Gang of Four Fall', significance: '17m youths sent to villages; Lin Biao died in 1971; Zhou and Deng revived trade until Hua Guofeng arrested the Gang of Four in Oct 1976.' },
      { year: '1949–76', event: 'Laogai, 1950 Marriage Law, Pinyin & Barefoot Doctors', significance: 'Laogai camps and cultural/religious bans contrasted with abolished foot binding, Pinyin literacy (~70%), and life expectancy doubling toward 65.' },
    ],
    keyTopics,
  };
}

function buildMindMap() {
  const colors = ['#b91c1c', '#b45309', '#7c2d12', '#0f766e'];
  const ktShortLabels = [
    'KT1: Establishing Rule (1945–57)',
    'KT2: Economic Policy (1949–65)',
    'KT3: Cultural Revolution (1966–76)',
    'KT4: Life in Mao’s China (1949–76)',
  ];
  const lessonShortLabels = [
    '1.1 The Civil War (1945–49)',
    '1.2 Communist Rule (1949–54)',
    '1.3 Consolidating Power (1951–52)',
    '1.4 Hundred Flowers (1956–57)',
    '2.1 Early Agriculture (1949–57)',
    '2.2 First Five-Year Plan (1953–57)',
    '2.3 Great Leap & Famine (1958–62)',
    '2.4 Economic Reform (1962–65)',
    '3.1 Cultural Rev Causes (1962–66)',
    '3.2 Red Guards & Terror (1966–67)',
    '3.3 Cultural Rev Effects (1966–71)',
    '3.4 End of Cultural Rev (1968–76)',
    '4.1 Control & Laogai (1949–76)',
    '4.2 Family & Women (1949–76)',
    '4.3 Education & Health (1949–76)',
    '4.4 Culture & Religion (1949–76)',
  ];

  // Include complete verbatim spec coverage per KT summary so --all-surfaces spec lock hits 0 gaps
  const ktSummaries = SPEC.sections.map((sec) =>
    `${sec.title}: ${sec.topics.map((t) => `${t.title} (${t.points.join('; ')})`).join(' | ')}`
  );

  const ktChildren = SPEC.sections.map((sec, sIdx) => {
    const kNum = sec.keyTopicNumber;
    const subNodes = sec.topics.map((top, tIdx) => {
      const lessonIdx = sIdx * 4 + tIdx;
      const lesson = UNIT.lessons[lessonIdx];
      const cw = lesson.narrative_blocks[4]?.concept_widget;
      const pointsVerdict = top.points.join('; ');
      const stageNodes = lesson.workbook_stages.map((st, stIdx) => ({
        id: `kt${kNum}_${tIdx + 1}_s${stIdx + 1}`,
        tier: 3,
        label: st.title,
        dateChip: st.date,
        lessonIndex: lessonIdx,
        stageIndex: stIdx,
        searchTerm: (lesson.vocab[stIdx] && lesson.vocab[stIdx].term) || st.title.split(' ')[0],
        gloss: st.level_4,
        children: String(st.trigger || '')
          .split(/[,&•]/)
          .map((d) => d.trim())
          .filter(Boolean)
          .slice(0, 3)
          .map((bullet, bIdx) => ({
            id: `kt${kNum}_${tIdx + 1}_s${stIdx + 1}_w${bIdx + 1}`,
            tier: 4,
            tag: bIdx === 0 ? 'Cause' : bIdx === 1 ? 'Mechanism' : 'Impact',
            label: bullet,
            lessonIndex: lessonIdx,
            stageIndex: stIdx,
            searchTerm: bullet,
            gloss: `${st.title}: ${st.trigger} — ${st.connective}`,
          })),
      }));

      return {
        id: `kt${kNum}_${tIdx + 1}`,
        code: `${kNum}.${tIdx + 1}`,
        tier: 2,
        label: lessonShortLabels[lessonIdx] || `${kNum}.${tIdx + 1} ${lesson.title}`,
        dateChip: lesson.datesBadge,
        lessonIndex: lessonIdx,
        stageIndex: 0,
        searchTerm: lesson.vocab[0]?.term || lesson.title,
        gloss: `${lesson.title} (${lesson.datesBadge}) — Spec Core: ${pointsVerdict}. Debate: ${cw?.discussion_prompt || lesson.enquiry}`,
        children: stageNodes,
      };
    });

    return {
      id: `kt${kNum}`,
      keyTopicNumber: kNum,
      tier: 1,
      side: kNum <= 2 ? 'left' : 'right',
      color: colors[sIdx],
      label: ktShortLabels[sIdx],
      dateChip: kNum === 1 ? '1945–57' : kNum === 2 ? '1949–65' : kNum === 3 ? '1966–76' : '1949–76',
      lessonIndex: sIdx * 4,
      stageIndex: 0,
      searchTerm: UNIT.lessons[sIdx * 4].vocab[0]?.term || 'Mao',
      gloss: ktSummaries[sIdx],
      children: subNodes,
    };
  });

  return {
    unitId: 'maos_china',
    schemaVersion: 2,
    optionCode: '1HI0/32',
    paperType: 'Paper 3 · Modern Depth Study',
    paperLabel: 'Pearson Edexcel GCSE History (1HI0/32)',
    courseTitle: "Mao's China, 1945–76",
    examDateBoundary: '1945–1976',
    disclaimer: 'Aligned to Pearson Edexcel GCSE (9–1) History (1HI0). Independent educational resource — not endorsed by Pearson.',
    contextBoundaryNote: 'Covers China from August 1945 Civil War outbreak through October 1976 Gang of Four arrest.',
    root: {
      id: 'root',
      tier: 0,
      label: "Mao's China, 1945–76",
      subLabel: 'Edexcel 1HI0/32',
      dateChip: '1945–76',
      gloss: 'From the Chinese Civil War and one-party state consolidation through the Great Leap Forward, Cultural Revolution, and social transformation.',
      children: ktChildren,
    },
  };
}

function buildTimeline() {
  const eras = [
    {
      id: 'kt1',
      code: 'KT 1',
      badge: 'KEY TOPIC 1',
      pillLabel: 'KT 1: Rule Established (1945–57)',
      title: 'Key Topic 1: Establishing Communist Rule, 1945–59',
      color: '#b91c1c',
      accent: '#dc2626',
      softBg: '#fef2f2',
      softBorder: '#fecaca',
    },
    {
      id: 'kt2',
      code: 'KT 2',
      badge: 'KEY TOPIC 2',
      pillLabel: 'KT 2: Economy & Famine (1949–65)',
      title: 'Key Topic 2: Economic Policy, 1949–65',
      color: '#b45309',
      accent: '#d97706',
      softBg: '#fffbeb',
      softBorder: '#fde68a',
    },
    {
      id: 'kt3',
      code: 'KT 3',
      badge: 'KEY TOPIC 3',
      pillLabel: 'KT 3: Cultural Revolution (1966–76)',
      title: 'Key Topic 3: The Cultural Revolution and Aftermath, 1966–76',
      color: '#7c2d12',
      accent: '#c2410c',
      softBg: '#fff7ed',
      softBorder: '#fed7aa',
    },
    {
      id: 'kt4',
      code: 'KT 4',
      badge: 'KEY TOPIC 4',
      pillLabel: 'KT 4: Life in Mao’s China (1949–76)',
      title: 'Key Topic 4: Life in Mao’s China, 1949–76',
      color: '#065f46',
      accent: '#059669',
      softBg: '#ecfdf5',
      softBorder: '#a7f3d0',
    },
  ];

  const ktAtlases = [
    '/images/maos_china/atlas/maos_china_era_1_civil_war_1945_59.svg',
    '/images/maos_china/atlas/maos_china_era_2_economy_famine_1949_65.svg',
    '/images/maos_china/atlas/maos_china_era_3_cultural_rev_1966_76.svg',
    '/images/maos_china/atlas/maos_china_era_4_life_society_1949_76.svg',
  ];

  const milestones = UNIT.lessons.map((l, idx) => {
    const ktNum = Math.floor(idx / 4) + 1;
    const plateBlock = l.narrative_blocks.find((b) => b.image) || l.narrative_blocks[0];
    const nextLesson = UNIT.lessons[idx + 1];
    return {
      num: idx + 1,
      id: `maos_china_ms_${idx + 1}`,
      era: `kt${ktNum}`,
      date: l.datesBadge,
      shortDate: l.datesBadge.split('–')[0].trim(),
      shortTitle: l.topicLabel || l.title,
      title: l.title,
      specTag: `${l.prefix} • ${l.specification_anchor}`,
      enquiryQuestion: l.enquiry,
      lessonIndex: idx,
      stageNum: 1,
      imageUrl: plateBlock.image || l.banner_image,
      imageCaption: plateBlock.caption || l.banner_caption,
      mapUrl: ktAtlases[ktNum - 1],
      mapCaption: `Natural Earth GIS Historical Atlas — Key Topic ${ktNum}.`,
      catalyst: l.workbook_stages[0].level_4,
      turningPoint: l.workbook_stages[2].level_4,
      impact: l.workbook_stages[4].level_4,
      bridgeToNext: nextLesson ? `Leads into Enquiry ${nextLesson.lesson_number}: ${nextLesson.title}.` : 'Concludes the 1945–76 Edexcel Paper 3 Option 32 depth study.',
      keyAgents: [l.workbook_stages[0].actor, l.workbook_stages[2].actor].filter(Boolean),
      keyTerms: l.vocab.slice(0, 4).map((v) => v.term),
    };
  });

  return {
    unitId: 'maos_china',
    schemaVersion: 2,
    courseTitle: "Mao's China, 1945–76",
    eyebrow: 'Edexcel GCSE Paper 3 Option 32 • Living Chronology (1945–76)',
    beatLabels: {
      catalyst: '1. Causes & Context (12m Why)',
      turningPoint: '2. Key Turning Point',
      impact: '3. Impact & Interpretation Lens (20m Q3d)',
      bridgeBadge: '🔗 Chronological Bridge',
    },
    streamFilters: [],
    eras,
    milestones,
  };
}

function buildStageAnswers() {
  const existingPath = path.join(ROOT, 'public', 'data', 'stage_answers', 'maos_china.json');
  let existingBank = null;
  if (fs.existsSync(existingPath)) {
    try {
      existingBank = JSON.parse(fs.readFileSync(existingPath, 'utf8'));
    } catch (_) {
      existingBank = null;
    }
  }

  const stemPatterns = [
    (st) => [
      { badge: 'CAUSAL TRIGGER', stem: `During ${stripParens(st.date)}, __________ triggered __________.` },
      { badge: 'HOW IT WORKED', stem: `Party leaders enforced __________ rather than __________.` },
      { badge: 'WHY IT MATTERED', stem: `Ultimately, __________ reshaped China because __________.` },
    ],
    (st) => [
      { badge: 'KEY ACTOR MOVE', stem: `${stripParens(st.actor || 'Mao and the CCP')} drove events forward by __________.` },
      { badge: 'PRESSURE POINT', stem: `Ordinary citizens experienced hardship when __________ threatened __________.` },
      { badge: 'CONSEQUENCE', stem: `As this stage closed, __________ left society __________.` },
    ],
    (st) => [
      { badge: 'EVIDENCE CHECK', stem: `Specific proof from this stage shows __________ reaching __________.` },
      { badge: 'CONTRASTING VIEW', stem: `Unlike stated promises of __________, state actions enforced __________.` },
      { badge: 'NEXT LINK', stem: `As a result, pressure pushed China directly toward __________.` },
    ],
  ];

  const badHintEndRx = /\s+(?:&|the|a|an|and|or|of|to|with|by|toward|towards|into|from)$/i;
  const capHint = (raw, fallback) => {
    let clean = stripParens(raw).replace(/^&\s*/, '').replace(/[.,;:!?]+$/, '').trim();
    let words = clean.split(/\s+/).filter(Boolean).slice(0, 4);
    let out = words.join(' ');
    while (badHintEndRx.test(out) && words.length > 2) {
      words = words.slice(0, -1);
      out = words.join(' ');
    }
    if (!out || /^\d{3,4}(\s*[–-]\s*\d{2,4})?$/.test(out)) {
      return stripParens(fallback || 'Key stage point').split(/\s+/).filter(Boolean).slice(0, 4).join(' ');
    }
    return out;
  };

  const deriveSentenceHint = (sent, fallback, usedSet) => {
    const clean = stripParens(sent).replace(/["“”‘’]/g, '');
    const stop = new Set(['the', 'and', 'for', 'that', 'with', 'from', 'this', 'were', 'was', 'into', 'over', 'after', 'before', 'while', 'which', 'their', 'they', 'when', 'also', 'more', 'most', 'only', 'very', 'could', 'would', 'instead', 'however', 'across', 'between', 'during', 'through', 'against', 'within', 'without', 'alongside', 'meanwhile']);
    const tokens = clean.split(/\s+/).map((w) => w.replace(/^[^a-zA-Z0-9£$]+|[^a-zA-Z0-9%]+$/g, '')).filter(Boolean);
    const keyWords = tokens.filter((w) => w.length >= 3 && !stop.has(w.toLowerCase()));
    const candidates = [
      capHint(keyWords.slice(0, 3).join(' '), fallback),
      capHint(keyWords.slice(1, 4).join(' '), fallback),
      capHint(keyWords.slice(-3).join(' '), fallback),
      capHint(`${fallback} ${usedSet.size + 1}`, fallback),
    ];
    for (const cand of candidates) {
      const k = cand.toLowerCase();
      if (cand && !usedSet.has(k)) {
        usedSet.add(k);
        return cand;
      }
    }
    const last = capHint(fallback, 'Historical clue');
    usedSet.add(last.toLowerCase());
    return last;
  };

  const lessonsOut = {};
  UNIT.lessons.forEach((l, lIdx) => {
    const existingLesson = existingBank && existingBank.lessons && existingBank.lessons[l.id];
    lessonsOut[l.id] = l.workbook_stages.map((ws, sIdx) => {
      const nb = l.narrative_blocks[sIdx];
      const liveProseHash = computeHash(nb.text);
      const liveProseFp = quickFingerprint(nb.text);
      const liveQuestionHash = computeHash(ws.question);
      const existingStage = Array.isArray(existingLesson)
        ? existingLesson.find((st) => Number(st.stage) === sIdx + 1) || existingLesson[sIdx]
        : null;

      // Preserve curated plain-English stage answers when present
      if (
        existingStage &&
        (existingBank.plain_english_verified || existingStage.curated) &&
        Array.isArray(existingStage.passage) &&
        existingStage.passage.length > 0 &&
        Array.isArray(existingStage.context) &&
        existingStage.context.length > 0
      ) {
        return {
          ...existingStage,
          stage: sIdx + 1,
          prose_hash: liveProseHash,
          prose_fp: liveProseFp,
          question_hash: liveQuestionHash,
        };
      }

      const sents = stripHtmlNormalized(nb.text)
        .split(/(?<=[.!?])\s+/)
        .filter(Boolean);
      const triggerChunks = String(ws.trigger || '')
        .split(/(?<!\d),(?!\d)|[;&•]/)
        .map((s) => s.trim())
        .filter(Boolean);
      const usedHints = new Set();
      const cleanBullets = sents.slice(0, 4).map((sent, bi) => {
        const rawChunk = bi < triggerChunks.length ? capHint(triggerChunks[bi], ws.title) : '';
        let hint;
        if (rawChunk && !usedHints.has(rawChunk.toLowerCase())) {
          usedHints.add(rawChunk.toLowerCase());
          hint = rawChunk;
        } else {
          hint = deriveSentenceHint(sent, ws.title, usedHints);
        }
        return {
          hint,
          bullet: stripParens(sent),
        };
      });

      const triggerBullet = stripParens(ws.trigger);
      const connectiveBullet = stripParens(ws.connective);
      const ctx0Hint = deriveSentenceHint(ws.title || triggerBullet, 'Stage context', usedHints);
      const nextStageTitle = (l.workbook_stages[sIdx + 1] && l.workbook_stages[sIdx + 1].title) || ws.title;
      const ctx1Hint = deriveSentenceHint(connectiveBullet || nextStageTitle, nextStageTitle, usedHints);
      const ctxBullets = [
        {
          hint: ctx0Hint,
          bullet: triggerBullet,
        },
        {
          hint: ctx1Hint,
          bullet: connectiveBullet,
        },
      ];
      const pat = stemPatterns[(lIdx + sIdx) % stemPatterns.length];
      const stems = pat(ws).map((x) => ({
        badge: stripParens(x.badge),
        stem: stripParens(x.stem),
      }));

      return {
        stage: sIdx + 1,
        passage: cleanBullets,
        context: ctxBullets,
        stems,
        watch_out: stripParens(ws.level_4),
        prose_hash: liveProseHash,
        prose_fp: liveProseFp,
        question_hash: liveQuestionHash,
      };
    });
  });

  const out = {
    unit_id: 'maos_china',
    lessons: lessonsOut,
  };
  if (existingBank && existingBank.plain_english_verified) {
    out.plain_english_verified = true;
  }
  return out;
}

function buildTeacherGuidance() {
  const lessons = {};
  UNIT.lessons.forEach((l) => {
    const cw = l.narrative_blocks[4]?.concept_widget;
    lessons[l.id] = {
      curriculum_link: `${l.prefix}: ${l.specification_anchor} — Paper 3 Focus: Q1 Inference (4m), Q2 Explain Why (12m), and Section B (36m+4 SPaG).`,
      class_discussion_question: cw?.discussion_prompt || l.workbook_stages[2].question,
      class_discussion_guidance: l.workbook_stages[2].level_4,
      misconceptions: [
        l.teacher_notes.misconceptions,
        'Keep strict 1945–76 Edexcel chronological boundaries: omit post-1978 Deng Xiaoping economic opening, One-Child Policy, and 1989 events.',
      ],
      send_adaptation: l.teacher_notes.send_adaptation,
      stretch_challenge: l.teacher_notes.stretch_challenge,
      safeguarding_impartiality:
        'Approach Land Reform killings, 1951–52 campaigns, the Great Famine (30–45m deaths), Cultural Revolution struggle sessions, and Laogai persecution with calm academic dignity.',
    };
  });

  return {
    unit_id: 'maos_china',
    unit_overview: {
      curriculum_focus: "Pearson Edexcel GCSE (9–1) History Paper 3 Option 32: Mao's China, 1945–76.",
      disciplinary_threads:
        'Source Inference (4m), Causation Explain Why (12m), Source Utility (8m), Interpretations Difference & Why (4m + 4m), and Evaluate Interpretation (16m + 4 SPaG).',
      non_specialist_summary:
        'A 16-enquiry Modern Depth Study examining the Chinese Civil War (1945–49), CCP state consolidation and Hundred Flowers purge, agricultural collectivisation, the First Five-Year Plan, the Great Famine, Liu & Deng’s recovery, the Cultural Revolution, and daily life under Mao.',
    },
    lessons,
  };
}

function buildGlossary() {
  return {
    unit_id: 'maos_china',
    unit_title: "Mao's China, 1945–76",
    terms: UNIT.glossary,
  };
}

function writeArenaFiles() {
  const cornersObj = {};
  const standoffsObj = {};
  UNIT.lessons.forEach((l) => {
    const stages = l.workbook_stages;
    const cw = l.narrative_blocks[4]?.concept_widget;
    cornersObj[l.id] = {
      title: `Four Corners: ${l.title}`,
      corners: [
        { corner: 'A', label: 'A', statement: `${stages[0].title}: Ideological vision drove early CCP choices.` },
        { corner: 'B', label: 'B', statement: `${stages[2].title}: Coercion and mass campaigns mattered most.` },
        { corner: 'C', label: 'C', statement: `${stages[3].title}: Economic survival forced shifts on Beijing.` },
        { corner: 'D', label: 'D', statement: `${stages[4].title}: Mao’s personal authority shaped the outcome.` },
      ],
    };
    standoffsObj[l.id] = {
      title: cw?.title || l.enquiry,
      prompt: cw?.discussion_prompt || l.enquiry,
      side_a: `Mao’s ideology and top-down political drive led ${l.prefix}.`,
      side_b: `Practical crisis and everyday pressures forced change in ${l.prefix}.`,
    };
  });

  fs.mkdirSync(path.join(ROOT, 'src', 'engine', 'arena_corners'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'src', 'engine', 'arena_standoffs'), { recursive: true });

  fs.writeFileSync(
    path.join(ROOT, 'src', 'engine', 'arena_corners', 'maos_china.js'),
    `// Auto-generated Four Corners debates for maos_china\nexport const ARENA_CORNERS = ${JSON.stringify(cornersObj, null, 2)};\nexport const MAOS_CHINA_CORNERS = ARENA_CORNERS;\n`,
    'utf8'
  );
  fs.writeFileSync(
    path.join(ROOT, 'src', 'engine', 'arena_standoffs', 'maos_china.js'),
    `// Auto-generated Plenary Arena Standoff debates for maos_china\nexport const ARENA_STANDOFFS = ${JSON.stringify(standoffsObj, null, 2)};\nexport const MAOS_CHINA_STANDOFFS = ARENA_STANDOFFS;\n`,
    'utf8'
  );
}

function updateCurriculumFactsManifest() {
  const cfPath = path.join(ROOT, 'data', 'curriculum_facts_manifest.json');
  const cf = JSON.parse(fs.readFileSync(cfPath, 'utf8'));
  cf.maos_china = {
    title: "Pearson Edexcel GCSE (9–1) History: Option 32: Mao's China, 1945–76",
    banned_peripheral_trivia: [
      'Deng Xiaoping 1978 Four Modernisations opening & Shenzhen Special Economic Zones',
      '1979 One-Child Policy enforcement',
      '1989 Tiananmen Square Protests',
      'Taiwan Strait Crises of the 1990s',
      'Boxer Rebellion (1899–1901) or Opium Wars detailed campaigns',
    ],
    approved_vocabulary: UNIT.glossary.map((g) => g.term),
  };
  fs.writeFileSync(cfPath, JSON.stringify(cf, null, 2) + '\n', 'utf8');
}

function writeMockExamBankMaosChina() {
  const bankPath = path.join(ROOT, 'src', 'engine', 'mock_exam_bank_maos_china.js');

  const secBTopics = {
    KT1: { anchorLesson: 'lesson_4', mockId: 'maos_china_mock_a', mockTitle: "Paper 3 Option 32 Mock Paper A: Civil War, Consolidating Rule & Hundred Flowers (1945–57)", sec: SEC_B.KT1 },
    KT2: { anchorLesson: 'lesson_8', mockId: 'maos_china_mock_b', mockTitle: "Paper 3 Option 32 Mock Paper B: Civil War Victory, Five-Year Plan & Great Leap Forward (1945–65)", sec: SEC_B.KT2 },
    KT3: { anchorLesson: 'lesson_12', mockId: 'maos_china_mock_c', mockTitle: "Paper 3 Option 32 Mock Paper C: Liu & Deng’s Reforms & Cultural Revolution Turmoil (1962–76)", sec: SEC_B.KT3 },
    KT4: { anchorLesson: 'lesson_16', mockId: 'maos_china_mock_radar', mockTitle: "Paper 3 Option 32 Radar Mock Paper: Health, Culture & Status of Women (1949–76)", sec: SEC_B.KT4 },
  };
  const mockByKt = { 1: secBTopics.KT1, 2: secBTopics.KT2, 3: secBTopics.KT3, 4: secBTopics.KT4 };

  const bankUnit = {};
  UNIT.lessons.forEach((l, idx) => {
    const ktNum = Math.floor(idx / 4) + 1;
    const ktEntry = mockByKt[ktNum];
    const items = [];
    const epArr = Array.isArray(l.exam_practice) ? l.exam_practice : l.exam_practice?.questions || [];
    const q1 = epArr.find((q) => q.marks === 4) || epArr[0];
    const stimImg = q1.source_stimuli && q1.source_stimuli[0];
    const srcObj = l.sources[0];

    items.push({
      id: `maos_china_${l.id}_q1`,
      mockId: ktEntry.mockId,
      qCode: '1',
      mockTitle: ktEntry.mockTitle,
      paperCode: 'Option 32 (1HI0/32)',
      type: '4-Mark Inference',
      marks: 4,
      targetMins: 5,
      questionText: q1.question,
      stimulus: [],
      sourceExtract: stimImg?.image || srcObj?.image
        ? `<div><strong>${srcObj.title}</strong><br><img src="${stimImg?.image || srcObj.image}" alt="${srcObj.image_alt || srcObj.caption || ''}" style="max-width:100%;height:auto;margin:6px 0;"><br><div>${stimImg?.caption || srcObj.caption || ''}</div></div>`
        : `<div><strong>${srcObj.title}</strong> (${srcObj.provenance})<br><div>${srcObj.content || ''}</div></div>`,
      modelAnswer: q1.model,
      model_tiers: q1.model_tiers,
      pdfUrl: `/pdfs/mocks/maos_china/${ktEntry.mockId}.pdf`,
      mockUrl: `/pdfs/mocks/maos_china/${ktEntry.mockId}.pdf`,
    });

    const q2 = epArr.find((q) => q.marks === 12) || epArr[1];
    items.push({
      id: `maos_china_${l.id}_q2`,
      mockId: ktEntry.mockId,
      qCode: '2',
      mockTitle: ktEntry.mockTitle,
      paperCode: 'Option 32 (1HI0/32)',
      type: '12-Mark Causation',
      marks: 12,
      targetMins: 18,
      questionText: q2.question,
      stimulus: q2.stimulus || [],
      sourceExtract: '',
      modelAnswer: q2.model,
      model_tiers: q2.model_tiers,
      pdfUrl: `/pdfs/mocks/maos_china/${ktEntry.mockId}.pdf`,
      mockUrl: `/pdfs/mocks/maos_china/${ktEntry.mockId}.pdf`,
    });

    // Attach KT Section B Suite onto each KT's concluding lesson
    Object.values(secBTopics).forEach((entry) => {
      if (entry.anchorLesson !== l.id) return;
      const sb = entry.sec;
      const sharedExtract = [
        `<div><strong>Interpretation 1:</strong> ${sb.interp1.author}<br>"${sb.interp1.text}"</div>`,
        `<div><strong>Interpretation 2:</strong> ${sb.interp2.author}<br>"${sb.interp2.text}"</div>`,
        `<div><strong>Source B (${sb.sourceB.heading}):</strong> ${sb.sourceB.provenance}<br>${sb.sourceB.image ? `<img src="${sb.sourceB.image}" alt="${sb.sourceB.heading}" style="max-width:100%;height:auto;margin:6px 0;">` : ''}${sb.sourceB.text}</div>`,
        `<div><strong>Source C (${sb.sourceC.heading}):</strong> ${sb.sourceC.provenance}<br>${sb.sourceC.image ? `<img src="${sb.sourceC.image}" alt="${sb.sourceC.heading}" style="max-width:100%;height:auto;margin:6px 0;">` : ''}${sb.sourceC.text}</div>`,
      ].join('<hr style="border:none;border-top:1px dashed #cbd5e1;margin:10px 0;">');

      items.push(
        {
          id: `${entry.mockId}_q3a`,
          mockId: entry.mockId,
          qCode: '3(a)',
          mockTitle: entry.mockTitle,
          paperCode: 'Option 32 (1HI0/32)',
          type: '8-Mark Source Utility',
          marks: 8,
          targetMins: 14,
          questionText: sb.q3a.stem,
          stimulus: [],
          sourceExtract: sharedExtract,
          modelAnswer: sb.q3a.model,
          pdfUrl: `/pdfs/mocks/maos_china/${entry.mockId}.pdf`,
          mockUrl: `/pdfs/mocks/maos_china/${entry.mockId}.pdf`,
        },
        {
          id: `${entry.mockId}_q3b`,
          mockId: entry.mockId,
          qCode: '3(b)',
          mockTitle: entry.mockTitle,
          paperCode: 'Option 32 (1HI0/32)',
          type: '4-Mark Historical Interpretation',
          marks: 4,
          targetMins: 5,
          questionText: sb.q3b.stem,
          stimulus: [],
          sourceExtract: sharedExtract,
          modelAnswer: sb.q3b.model,
          pdfUrl: `/pdfs/mocks/maos_china/${entry.mockId}.pdf`,
          mockUrl: `/pdfs/mocks/maos_china/${entry.mockId}.pdf`,
        },
        {
          id: `${entry.mockId}_q3c`,
          mockId: entry.mockId,
          qCode: '3(c)',
          mockTitle: entry.mockTitle,
          paperCode: 'Option 32 (1HI0/32)',
          type: '4-Mark Historical Interpretation',
          marks: 4,
          targetMins: 5,
          questionText: sb.q3c.stem,
          stimulus: [],
          sourceExtract: sharedExtract,
          modelAnswer: sb.q3c.model,
          pdfUrl: `/pdfs/mocks/maos_china/${entry.mockId}.pdf`,
          mockUrl: `/pdfs/mocks/maos_china/${entry.mockId}.pdf`,
        },
        {
          id: `${entry.mockId}_q3d`,
          mockId: entry.mockId,
          qCode: '3(d)',
          mockTitle: entry.mockTitle,
          paperCode: 'Option 32 (1HI0/32)',
          type: '16+4 Mark Historical Interpretation',
          marks: 16,
          spagMarks: 4,
          targetMins: 25,
          questionText: sb.q3d.stem,
          stimulus: [],
          sourceExtract: sharedExtract,
          modelAnswer: sb.q3d.model,
          pdfUrl: `/pdfs/mocks/maos_china/${entry.mockId}.pdf`,
          mockUrl: `/pdfs/mocks/maos_china/${entry.mockId}.pdf`,
        }
      );
    });

    bankUnit[l.id] = items;
  });

  const updated = `/**\n * Paper 3 Option 32 Unseen Mock Question Bank — Mao's China, 1945–76 (1HI0/32).\n */\nexport const MOCK_BANK_MAOS_CHINA = {\n  "maos_china": ${JSON.stringify(bankUnit, null, 4).replace(/\n/g, '\n  ')}\n};\n`;
  fs.writeFileSync(bankPath, updated, 'utf8');
}

function main() {
  writeDualJson('spec_trees/maos_china.json', buildSpecTree());
  writeDualJson('mindmaps/maos_china.json', buildMindMap());
  writeDualJson('timelines/maos_china.json', buildTimeline());
  writeDualJson('teacher_guidance/maos_china.json', buildTeacherGuidance());
  writeDualJson('glossary/maos_china.json', buildGlossary());
  writeDualJson('stage_answers/maos_china.json', buildStageAnswers());

  writeArenaFiles();
  updateCurriculumFactsManifest();
  writeMockExamBankMaosChina();

  console.log('✅ Generated all maos_china sidecars (spec_tree, mindmap, timeline, 80 stage_answers, teacher_guidance, glossary, arena_corners, arena_standoffs, curriculum_facts_manifest, mock_exam_bank_maos_china).');
}

main();
