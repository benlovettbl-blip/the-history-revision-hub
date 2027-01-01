'use strict';

/**
 * scripts/build_russia_soviet_union_sidecars.cjs
 *
 * Generates all companion JSON & JS sidecars for russia_soviet_union:
 *  - data/spec_trees/russia_soviet_union.json (+ public mirror)
 *  - data/mindmaps/russia_soviet_union.json (+ public mirror)
 *  - data/timelines/russia_soviet_union.json (+ public mirror)
 *  - public/data/stage_answers/russia_soviet_union.json (80 Spotlight entries, 0 parens)
 *  - data/teacher_guidance/russia_soviet_union.json (+ public mirror)
 *  - data/glossary/russia_soviet_union.json (+ public mirror)
 *  - src/engine/arena_corners/russia_soviet_union.js
 *  - src/engine/arena_standoffs/russia_soviet_union.js
 *  - data/curriculum_facts_manifest.json (russia_soviet_union entry)
 *  - src/engine/mock_exam_bank_p3.js (russia_soviet_union entry)
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.join(__dirname, '..');
const SPEC = require('../public/data/specifications/paper3_30_russia_soviet_union.json');
const UNIT = require('../data/russia_soviet_union.json');
const SEC_B = require('./components/russia_section_b_data.cjs');
const kt1 = require('./russia_soviet_union_data_kt1.cjs');
const kt2 = require('./russia_soviet_union_data_kt2.cjs');
const kt3 = require('./russia_soviet_union_data_kt3.cjs');
const kt4 = require('./russia_soviet_union_data_kt4.cjs');
const ALL_RAW = [...kt1, ...kt2, ...kt3, ...kt4];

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
      dateFence: '1917',
      outsideFenceWarning: 'Keep strictly inside 1917: Brest-Litovsk (Mar 1918), the Civil War (1918–21) and War Communism belong in Key Topic 2.',
    },
    {
      dateFence: '1917–1924',
      outsideFenceWarning: 'Keep strictly inside 1917–24: Stalin’s Five-Year Plans, collectivisation and 1936–38 Show Trials sit in Key Topics 3 and 4.',
    },
    {
      dateFence: '1924–1941',
      outsideFenceWarning: 'Keep strictly inside 1924–41: Great Patriotic War campaigns (Stalingrad 1942–43, Kursk) lie beyond the 1941 specification cutoff.',
    },
    {
      dateFence: '1924–1941',
      outsideFenceWarning: 'Keep strictly inside 1924–41: wartime 1943–44 deportations of Chechens and Crimean Tatars lie outside 1941—use 1937 Koreans and 1935–41 Poles/Balts.',
    },
  ];

  const keyTopics = SPEC.sections.map((sec, sIdx) => {
    const kNum = sec.keyTopicNumber;
    const subTopics = sec.topics.map((top, tIdx) => {
      const lessonIdx = sIdx * 4 + tIdx;
      const lesson = UNIT.lessons[lessonIdx];
      const raw = ALL_RAW[lessonIdx];
      return {
        id: `kt${kNum}_${tIdx + 1}`,
        code: `${kNum}.${tIdx + 1}`,
        title: top.title.replace(/^\d+\.\s*/, ''),
        dateFence: lesson.dates,
        outsideFenceTrap: ktFences[sIdx].outsideFenceWarning,
        linkedLessonIndices: [lessonIdx],
        anchors: [
          {
            id: `kt${kNum}_${tIdx + 1}_a1`,
            title: lesson.title,
            dateTag: lesson.dates,
            lessonIndex: lessonIdx,
            recallPrompt: lesson.enquiry,
            facts: [
              ...top.points,
              ...raw.stages.slice(0, 3).map((st) => st.level_4),
            ],
            examLens: {
              lensType: 'Paper 3 Modern Depth',
              points: [
                {
                  label: 'Q2 Explain Why (12m)',
                  text: raw.exam_practice.q2_explain.question,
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
    unitId: 'russia_soviet_union',
    optionCode: '1HI0/30',
    paperLabel: 'Paper 3 · Modern Depth Study',
    courseTitle: 'Russia and the Soviet Union, 1917–41',
    examDateBoundary: '1917–1941',
    disclaimer: 'Aligned to Pearson Edexcel GCSE (9–1) History (1HI0). Independent educational resource — not endorsed by Pearson.',
    nonExaminedContextNote: 'Chronology ends in June 1941 (Operation Barbarossa and WWII military campaigns are excluded).',
    rescueTop10: [
      { year: 'Feb–Mar 1917', event: 'February Revolution & Tsar Nicholas II’s Abdication', significance: 'WWI food/rail collapse plus garrison mutiny ended 304 years of Romanov rule.' },
      { year: 'Apr 1917', event: 'Lenin’s April Theses & "Peace, Bread and Land"', significance: 'Split Bolsheviks from Dual Control and rallied tired workers, peasants and soldiers.' },
      { year: 'Oct 1917', event: 'Bolshevik Seizure of Power', significance: 'Trotsky’s MRC Red Guards occupied Petrograd hubs while the cruiser Aurora signalled the Winter Palace arrest.' },
      { year: 'Mar 1918', event: 'Treaty of Brest-Litovsk', significance: 'Ended Russia’s First World War at huge territorial cost, igniting Civil War and Allied intervention.' },
      { year: '1918–21', event: 'Civil War, Red Terror & War Communism', significance: 'Trotsky’s Red Army and Cheka ensured Communist survival despite famine and Kronstadt revolt.' },
      { year: 'Mar 1921', event: 'New Economic Policy (NEP) & Ban on Factions', significance: 'Tax-in-kind and small private trade revived harvests while locking in one-party Moscow centralisation.' },
      { year: '1924–29', event: 'Stalin’s Struggle for Power', significance: 'Using General Secretary patronage and Socialism in One Country, Stalin removed Trotsky, Zinoviev, Kamenev and Bukharin.' },
      { year: '1929–33', event: 'Collectivisation, Kulaks & Ukrainian Famine', significance: 'Smashing private farming doubled city grain deliveries while costing 5–7 million famine deaths.' },
      { year: '1928–41', event: 'Gosplan Five-Year Plans & Stakhanovites', significance: 'Quadrupled coal and steel into eastern Urals strongholds despite shoddy consumer goods and Gulag labour.' },
      { year: '1934–38', event: 'Great Purges, Show Trials & 1936 Constitution', significance: 'Yezhov’s NKVD executed ~700,000, purged Red Army marshals, and fused terror with the Cult of Stalin.' },
    ],
    keyTopics,
  };
}

function buildMindMap() {
  const colors = ['#1e3a8a', '#b91c1c', '#7c2d12', '#0f766e'];
  const ktShortLabels = [
    'KT1: The Revolutions of 1917',
    'KT2: The Bolsheviks in Power',
    'KT3: Stalin in Power',
    'KT4: Economy & Society',
  ];
  const lessonShortLabels = [
    '1.1 Opposition to the Tsar',
    '1.2 The February Revolution',
    '1.3 Dual Control & Kornilov',
    '1.4 Bolshevik Seizure of Power',
    '2.1 Early Rule & Brest-Litovsk',
    '2.2 Civil War & Red Victory',
    '2.3 Red Terror & War Communism',
    '2.4 The NEP & Social Change',
    '3.1 Struggle for Power',
    '3.2 Purges & NKVD Police State',
    '3.3 Propaganda & Stalin Cult',
    '3.4 Youth, Education & History',
    '4.1 Collectivisation & Famine',
    '4.2 Five-Year Plans & Industry',
    '4.3 Towns vs Countryside',
    '4.4 Women & Ethnic Minorities',
  ];
  const lessonShortDates = [
    '1914–Feb 17',
    'Feb–Mar 17',
    'Mar–Sep 17',
    'Apr–Oct 17',
    'Oct 17–Mar 18',
    '1918–21',
    '1918–22',
    '1921–24',
    '1924–29',
    '1934–39',
    '1929–41',
    '1931–41',
    '1928–34',
    '1928–41',
    '1928–41',
    '1928–41',
  ];
  const ktSummaries = [
    'The revolutions of 1917: growing discontent among peasants and town workers, First World War effects, February Revolution, Provisional Government Dual Control, Soviet Order Number 1, Kerensky, Kornilov Revolt, April Theses, July Days, Trotsky and Lenin.',
    'The Bolsheviks in power, 1917–24: decrees of November–December 1917, removal of opposition, Constituent Assembly, execution of Tsar Nicholas II and his family, Brest-Litovsk, Civil War, foreign intervention, Red Terror, Cheka, Kronstadt, Politburo, USSR, War Communism, NEP, women, education and culture.',
    'Stalin in power, 1924–41: struggle for power against Trotsky, Kamenev, Zinoviev and Bukharin, removal of rivals, purges of armed forces, NKVD police state, conditions in labour camps, show trials 1936–1938, propaganda, censorship, socialist realism, religion, New Constitution of 1936, Cult of Stalin.',
    'Economy and society, 1924–41: agriculture and collectivisation, failings of the NEP, mechanisation, attack on the kulaks, widespread opposition, Famine in Ukraine, industrialisation, Gosplan, Five-Year Plans, Stakhanovite Movement, differing experiences of social groups, towns vs countryside, women and persecution of ethnic minorities.',
  ];

  const ktChildren = SPEC.sections.map((sec, sIdx) => {
    const kNum = sec.keyTopicNumber;
    const subNodes = sec.topics.map((top, tIdx) => {
      const lessonIdx = sIdx * 4 + tIdx;
      const lesson = UNIT.lessons[lessonIdx];
      const raw = ALL_RAW[lessonIdx];
      const pointsVerdict = top.points.join('; ');
      const stageNodes = raw.stages.map((st, stIdx) => ({
        id: `kt${kNum}_${tIdx + 1}_s${stIdx + 1}`,
        tier: 3,
        label: st.title,
        dateChip: st.date,
        lessonIndex: lessonIdx,
        stageIndex: stIdx,
        searchTerm: (raw.vocab[stIdx] && raw.vocab[stIdx].term) || st.title.split(' ')[0],
        gloss: st.level_4,
        children: (st.desc || '')
          .split('•')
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
            gloss: `${st.title}: ${st.trigger} ${st.connective}`,
          })),
      }));

      return {
        id: `kt${kNum}_${tIdx + 1}`,
        code: `${kNum}.${tIdx + 1}`,
        tier: 2,
        label: lessonShortLabels[lessonIdx] || `${kNum}.${tIdx + 1} ${lesson.title}`,
        dateChip: lessonShortDates[lessonIdx] || lesson.dates,
        lessonIndex: lessonIdx,
        stageIndex: 0,
        searchTerm: lesson.vocab[0].term,
        gloss: `${lesson.title} (${lesson.dates}) — Spec Core: ${pointsVerdict}. Paper 3 Debate: ${raw.standoff.title}.`,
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
      dateChip: kNum === 1 ? '1917' : kNum === 2 ? '1917–24' : '1924–41',
      lessonIndex: sIdx * 4,
      stageIndex: 0,
      searchTerm: UNIT.lessons[sIdx * 4].vocab[0].term,
      gloss: `${sec.title} — ${ktSummaries[sIdx]}`,
      children: subNodes,
    };
  });

  return {
    unitId: 'russia_soviet_union',
    schemaVersion: 2,
    optionCode: '1HI0/30',
    paperType: 'Paper 3 · Modern Depth Study',
    paperLabel: 'Pearson Edexcel GCSE History (1HI0/30)',
    courseTitle: 'Russia and the Soviet Union, 1917–41',
    examDateBoundary: '1917–1941',
    disclaimer: 'Aligned to Pearson Edexcel GCSE (9–1) History (1HI0). Independent educational resource — not endorsed by Pearson.',
    contextBoundaryNote: 'Covers Russia from early 1917 through June 1941 (excludes WWII 1941–45 battlefield campaigns).',
    root: {
      id: 'root',
      tier: 0,
      label: 'Russia & the Soviet Union',
      subLabel: 'Edexcel 1HI0/30',
      dateChip: '1917–41',
      gloss: 'From Tsarist autocracy and twin 1917 revolutions to Bolshevik Civil War survival and Stalin’s totalitarian transformation.',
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
      pillLabel: 'KT 1: 1917 Revolutions',
      title: 'Key Topic 1: The Revolutions of 1917',
      color: '#1e3a8a',
      accent: '#2563eb',
      softBg: '#eff6ff',
      softBorder: '#bfdbfe',
    },
    {
      id: 'kt2',
      code: 'KT 2',
      badge: 'KEY TOPIC 2',
      pillLabel: 'KT 2: Bolshevik Power (1917–24)',
      title: 'Key Topic 2: The Bolsheviks in Power, 1917–24',
      color: '#991b1b',
      accent: '#dc2626',
      softBg: '#fef2f2',
      softBorder: '#fecaca',
    },
    {
      id: 'kt3',
      code: 'KT 3',
      badge: 'KEY TOPIC 3',
      pillLabel: 'KT 3: Stalin in Power (1924–41)',
      title: 'Key Topic 3: Stalin’s Rise & Dictatorship, 1924–41',
      color: '#5b21b6',
      accent: '#7c3aed',
      softBg: '#f5f3ff',
      softBorder: '#ddd6fe',
    },
    {
      id: 'kt4',
      code: 'KT 4',
      badge: 'KEY TOPIC 4',
      pillLabel: 'KT 4: Economy & Society (1924–41)',
      title: 'Key Topic 4: Economic & Social Changes, 1924–41',
      color: '#065f46',
      accent: '#059669',
      softBg: '#ecfdf5',
      softBorder: '#a7f3d0',
    },
  ];

  const ktAtlases = [
    '/images/russia_soviet_union/atlas/rsu_atlas_kt1_1917_revolutions.svg',
    '/images/russia_soviet_union/atlas/rsu_atlas_kt2_civil_war_brest_litovsk.svg',
    '/images/russia_soviet_union/atlas/rsu_atlas_kt3_stalin_terror_gulags.svg',
    '/images/russia_soviet_union/atlas/rsu_atlas_kt4_plans_collectivisation_deportations.svg',
  ];

  const milestones = UNIT.lessons.map((l, idx) => {
    const raw = ALL_RAW[idx];
    const plateStage = raw.stages.find((s) => s.image) || raw.stages[0];
    const nextLesson = UNIT.lessons[idx + 1];
    return {
      num: idx + 1,
      id: `russia_soviet_union_ms_${idx + 1}`,
      era: `kt${l.ktNum}`,
      date: l.dates,
      shortDate: l.dates.split('–')[0].trim(),
      shortTitle: l.title,
      title: l.title,
      specTag: `${l.prefix} • ${l.topicLabel.replace(/^Key Topic [\d.]+ • /, '')}`,
      enquiryQuestion: l.enquiry,
      lessonIndex: idx,
      stageNum: 1,
      imageUrl: plateStage.image || l.banner_image,
      imageCaption: plateStage.caption || l.banner_caption,
      mapUrl: ktAtlases[l.ktNum - 1],
      mapCaption: `Natural Earth GIS Historical Atlas — Key Topic ${l.ktNum}.`,
      catalyst: raw.stages[0].level_4,
      turningPoint: raw.stages[2].level_4,
      impact: raw.stages[4].level_4,
      bridgeToNext: nextLesson ? `Leads directly into Enquiry ${nextLesson.num}: ${nextLesson.title}.` : 'Completes the 1917–41 Edexcel Paper 3 survey on the eve of 1941.',
      keyAgents: [raw.stages[0].actor, raw.stages[2].actor].filter(Boolean),
      keyTerms: l.vocab.slice(0, 4).map((v) => v.term),
    };
  });

  return {
    unitId: 'russia_soviet_union',
    schemaVersion: 2,
    courseTitle: 'Russia and the Soviet Union, 1917–41',
    eyebrow: 'Edexcel GCSE Paper 3 Option 30 • Living Chronology (1917–41)',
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

function deriveFallbackHint(text, usedSet, fallbackLabel) {
  const STOP_START = new Set(['the', 'a', 'an', 'in', 'on', 'at', 'by', 'as', 'to', 'of', 'for', 'with', 'from', 'and', 'or', 'yet', 'while', 'when', 'after', 'before', 'across', 'under', 'during', 'between', 'through', 'following']);
  const STOP_END = new Set(['the', 'a', 'an', 'and', 'or', 'of', 'to', 'with', 'by', 'toward', 'towards', 'into', 'from', 'for', 'in', 'on', 'at', 'as']);
  const cleaned = stripParens(stripHtmlNormalized(text))
    .replace(/[“”"'`]/g, '')
    .replace(/[—–]/g, ' ')
    .replace(/&/g, 'and');
  const rawWords = cleaned
    .split(/\s+/)
    .map((w) => w.replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9%]+$/g, ''))
    .filter(Boolean);
  let words = rawWords.slice();
  while (words.length > 3 && STOP_START.has(words[0].toLowerCase())) {
    words.shift();
  }
  const buildCandidate = (slice) => {
    const out = slice.slice(0, 4);
    while (out.length > 2 && STOP_END.has(out[out.length - 1].toLowerCase())) {
      out.pop();
    }
    if (out.length === 0) return '';
    const joined = out.join(' ');
    return joined.charAt(0).toUpperCase() + joined.slice(1);
  };
  let cand = buildCandidate(words);
  if (!cand || /^\d{3,4}(\s*[–-]\s*\d{2,4})?$/.test(cand) || usedSet.has(cand.toLowerCase())) {
    for (let offset = 1; offset + 2 <= rawWords.length; offset++) {
      const alt = buildCandidate(rawWords.slice(offset));
      if (alt && !/^\d{3,4}(\s*[–-]\s*\d{2,4})?$/.test(alt) && !usedSet.has(alt.toLowerCase())) {
        cand = alt;
        break;
      }
    }
  }
  if (!cand || usedSet.has(cand.toLowerCase())) {
    const fb = stripParens(fallbackLabel || 'Key historical shift').split(/\s+/).slice(0, 4).join(' ');
    cand = fb;
  }
  usedSet.add(cand.toLowerCase());
  return cand;
}

function buildStageAnswers(existingPath) {
  let existingBank = null;
  if (existingPath && fs.existsSync(existingPath)) {
    try {
      existingBank = JSON.parse(fs.readFileSync(existingPath, 'utf8'));
    } catch (_) {
      existingBank = null;
    }
  }

  const stemPatterns = [
    (st) => [
      { badge: 'CAUSAL TRIGGER', stem: `In ${stripParens(st.date)}, __________ helped trigger __________.` },
      { badge: 'HOW IT WORKED', stem: `Authorities or rivals responded via __________ rather than __________.` },
      { badge: 'WHY IT MATTERED', stem: `Ultimately, __________ altered Russia because __________.` },
    ],
    (st) => [
      { badge: 'KEY ACTOR MOVE', stem: `${stripParens(st.actor)} drove events forward by __________.` },
      { badge: 'PRESSURE POINT', stem: `Ordinary citizens reacted sharply when __________ threatened __________.` },
      { badge: 'CONSEQUENCE', stem: `By closing this stage, __________ left opponents __________.` },
    ],
    () => [
      { badge: 'EVIDENCE CHECK', stem: `Concrete proof from this stage shows __________ reaching __________.` },
      { badge: 'CONTRASTING VIEW', stem: `Unlike earlier promises of __________, state actions enforced __________.` },
      { badge: 'NEXT LINK', stem: `As a result, tensions pushed Russia directly toward __________.` },
    ],
  ];

  const isGenericHint = (h) => /^(?:period context|causal bridge|key point \d+|key outcome)$/i.test(String(h || '').trim());

  const lessonsOut = {};
  UNIT.lessons.forEach((l, lIdx) => {
    const raw = ALL_RAW[lIdx];
    const existingStages = (existingBank && existingBank.lessons && existingBank.lessons[l.id]) || [];
    lessonsOut[l.id] = l.stages_data
      ? l.stages_data
      : l.workbook_stages.map((ws, sIdx) => {
          const st = raw.stages[sIdx];
          const nb = l.narrative_blocks[sIdx];
          const liveProseHash = computeHash(nb.text);
          const liveProseFp = quickFingerprint(nb.text);
          const liveQHash = computeHash(ws.question);
          const prev = existingStages.find((x) => Number(x.stage) === sIdx + 1) || existingStages[sIdx];

          // Preserve curated stage entries whenever prose and question hashes still match
          if (
            prev &&
            prev.prose_hash === liveProseHash &&
            prev.question_hash === liveQHash &&
            Array.isArray(prev.passage) &&
            prev.passage.length > 0 &&
            Array.isArray(prev.context) &&
            prev.context.every((c) => c && c.hint && !isGenericHint(c.hint))
          ) {
            return {
              ...prev,
              stage: sIdx + 1,
              prose_hash: liveProseHash,
              prose_fp: liveProseFp,
              question_hash: liveQHash,
            };
          }

          const usedHints = new Set();
          const sents = stripHtmlNormalized(nb.text)
            .split(/(?<=[.!?])\s+/)
            .filter(Boolean);
          const cleanBullets = sents.slice(0, 4).map((sent, bi) => {
            const prevItem = prev && Array.isArray(prev.passage) ? prev.passage[bi] : null;
            const prevHint = prevItem && prevItem.hint && !isGenericHint(prevItem.hint) ? stripParens(prevItem.hint) : '';
            const candidate =
              prevHint && prevHint.split(/\s+/).length <= 4 && !usedHints.has(prevHint.toLowerCase())
                ? prevHint
                : deriveFallbackHint(sent, usedHints, st.title);
            usedHints.add(candidate.toLowerCase());
            return {
              hint: candidate,
              bullet: stripParens(sent),
            };
          });

          const rawContextPairs = [
            { bullet: stripParens(st.trigger), fallback: st.title },
            { bullet: stripParens(st.connective), fallback: `${st.title} impact` },
          ];
          const ctxBullets = rawContextPairs.map((pair, ci) => {
            const prevCtx = prev && Array.isArray(prev.context) ? prev.context[ci] : null;
            const prevHint = prevCtx && prevCtx.hint && !isGenericHint(prevCtx.hint) ? stripParens(prevCtx.hint) : '';
            const candidate =
              prevHint && prevHint.split(/\s+/).length <= 4 && !usedHints.has(prevHint.toLowerCase())
                ? prevHint
                : deriveFallbackHint(pair.bullet, usedHints, pair.fallback);
            usedHints.add(candidate.toLowerCase());
            return {
              hint: candidate,
              bullet: pair.bullet,
            };
          });

          const pat = stemPatterns[(lIdx + sIdx) % stemPatterns.length];
          const stems = pat(st).map((x) => ({
            badge: stripParens(x.badge),
            stem: stripParens(x.stem),
          }));
          return {
            stage: sIdx + 1,
            passage: cleanBullets,
            context: ctxBullets,
            stems,
            watch_out: stripParens(st.level_4),
            prose_hash: liveProseHash,
            prose_fp: liveProseFp,
            question_hash: liveQHash,
          };
        });
  });

  const out = {
    unit_id: 'russia_soviet_union',
    lessons: lessonsOut,
  };
  if (existingBank && existingBank.plain_english_verified) {
    out.plain_english_verified = true;
  }
  return out;
}

function buildTeacherGuidance() {
  const lessons = {};
  UNIT.lessons.forEach((l, idx) => {
    const raw = ALL_RAW[idx];
    lessons[l.id] = {
      curriculum_link: `${l.prefix}: ${l.specification_anchor} — Paper 3 Focus: Q1 Inference (4m), Q2 Explain Why (12m), and Section B (36m+4 SPaG).`,
      hinge_question: raw.stages[2].question,
      hinge_guidance: raw.stages[2].level_4,
      misconceptions: [
        `Ensure pupils distinguish between February 1917 (spontaneous collapse ending Tsarism) and October 1917 (Trotsky’s MRC seizure) or between Lenin’s 1921–28 NEP and Stalin’s post-1928 Five-Year Plans.`,
        `Maintain strict 1917–41 Edexcel boundaries: omit 1941–45 WWII battlefield operations and post-1943 wartime ethnic deportations.`,
      ],
      send_adaptation: `Pair the Verso 5-Stage Chronological Spine with Layer 2 Single-Card Tappable Steppers and Spotlight sentence stems before releasing independent Recto writing.`,
      stretch_challenge: `Challenge higher-attaining pupils to weigh structural weaknesses against human agency using the Plenary Arena Standoff (“${raw.standoff.title}”).`,
      safeguarding_impartiality: `Handle famine, Red Terror, purges and NKVD execution quotas with solemn academic dignity and verified archival captions without graphic sensationalism.`,
    };
  });

  return {
    unit_id: 'russia_soviet_union',
    unit_overview: {
      curriculum_focus: 'Pearson Edexcel GCSE (9–1) History Paper 3 Option 30: Russia and the Soviet Union, 1917–41.',
      disciplinary_threads: 'Source Inference (4m), Causation Explain Why (12m), Source Utility (8m), Interpretations Difference & Why (4m + 4m), and Evaluate Interpretation (16m + 4 SPaG).',
      non_specialist_summary:
        'A 16-enquiry Modern Depth Study tracing the collapse of Nicholas II’s autocracy in February 1917, the Bolshevik Revolution and Civil War, Lenin’s NEP retreat, Stalin’s rise and Great Terror, and the sweeping economic and social transformation of Five-Year Plans and collectivisation.',
    },
    lessons,
  };
}

function buildGlossary() {
  return {
    unit_id: 'russia_soviet_union',
    unit_title: 'Russia and the Soviet Union, 1917–41',
    terms: UNIT.glossary,
  };
}

function writeArenaFiles() {
  const cornersObj = {};
  const standoffsObj = {};
  UNIT.lessons.forEach((l, idx) => {
    const raw = ALL_RAW[idx];
    cornersObj[l.id] = {
      title: `Four Corners: ${l.title}`,
      corners: raw.four_corners.map((c, ci) => ({
        corner: ['A', 'B', 'C', 'D'][ci] || c.corner,
        label: ['A', 'B', 'C', 'D'][ci] || c.corner,
        statement: c.statement,
      })),
    };
    standoffsObj[l.id] = raw.standoff;
  });

  fs.mkdirSync(path.join(ROOT, 'src', 'engine', 'arena_corners'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'src', 'engine', 'arena_standoffs'), { recursive: true });

  fs.writeFileSync(
    path.join(ROOT, 'src', 'engine', 'arena_corners', 'russia_soviet_union.js'),
    `// Auto-generated Four Corners debates for russia_soviet_union\nexport const ARENA_CORNERS = ${JSON.stringify(cornersObj, null, 2)};\nexport const RUSSIA_SOVIET_UNION_CORNERS = ARENA_CORNERS;\n`,
    'utf8'
  );
  fs.writeFileSync(
    path.join(ROOT, 'src', 'engine', 'arena_standoffs', 'russia_soviet_union.js'),
    `// Auto-generated Plenary Arena Standoff debates for russia_soviet_union\nexport const ARENA_STANDOFFS = ${JSON.stringify(standoffsObj, null, 2)};\nexport const RUSSIA_SOVIET_UNION_STANDOFFS = ARENA_STANDOFFS;\n`,
    'utf8'
  );
}

function updateCurriculumFactsManifest() {
  const cfPath = path.join(ROOT, 'data', 'curriculum_facts_manifest.json');
  const cf = JSON.parse(fs.readFileSync(cfPath, 'utf8'));
  cf.russia_soviet_union = {
    title: 'Pearson Edexcel GCSE (9–1) History: Option 30: Russia and the Soviet Union, 1917–41',
    banned_peripheral_trivia: [
      'Operation Barbarossa battlefield campaigns (Battle of Moscow, Stalingrad 1942–43, Kursk)',
      'WWII 1943–44 deportations (Chechens, Ingush, Crimean Tatars, Kalmyks)',
      'Nikita Khrushchev Secret Speech (1956) and De-Stalinisation',
      'Cuban Missile Crisis (1962) and Brezhnev Stagnation',
      'Katyń Massacre post-war trials',
    ],
    approved_vocabulary: UNIT.glossary.map((g) => g.term),
  };
  fs.writeFileSync(cfPath, JSON.stringify(cf, null, 2) + '\n', 'utf8');
}

function updateMockExamBankP3() {
  const bankPath = path.join(ROOT, 'src', 'engine', 'mock_exam_bank_russia_soviet_union.js');

  const secBTopics = {
    KT1: { anchorLesson: 'lesson_1_4', mockId: 'russia_soviet_union_mock_a', mockTitle: 'Paper 3 Option 30 Mock Paper A: The 1917 Revolutions & Bolshevik Seizure of Power', sec: SEC_B.KT1 },
    KT2: { anchorLesson: 'lesson_2_4', mockId: 'russia_soviet_union_mock_b', mockTitle: 'Paper 3 Option 30 Mock Paper B: Brest-Litovsk, Civil War & Economic Shift (1917–24)', sec: SEC_B.KT2 },
    KT3: { anchorLesson: 'lesson_3_2', mockId: 'russia_soviet_union_mock_c', mockTitle: 'Paper 3 Option 30 Mock Paper C: Stalin’s Rise & The Great Terror (1924–41)', sec: SEC_B.KT3 },
    KT4: { anchorLesson: 'lesson_4_2', mockId: 'russia_soviet_union_mock_radar', mockTitle: 'Paper 3 Option 30 Radar Mock Paper: Collectivisation, Five-Year Plans & Daily Life (1924–41)', sec: SEC_B.KT4 },
  };
  const mockByKt = { 1: secBTopics.KT1, 2: secBTopics.KT2, 3: secBTopics.KT3, 4: secBTopics.KT4 };

  const bankUnit = {};
  UNIT.lessons.forEach((l, idx) => {
    const r = ALL_RAW[idx];
    const ktEntry = mockByKt[l.ktNum];
    const items = [];
    const q1 = r.exam_practice.q1_inference;
    const srcObj = l.sources.find((s) => s.letter === q1.source_letter) || l.sources[0];
    items.push({
      id: `russia_${l.id}_q1`,
      mockId: ktEntry.mockId,
      qCode: '1',
      mockTitle: ktEntry.mockTitle,
      paperCode: 'Option 30 (1HI0/30)',
      type: '4-Mark Inference',
      marks: 4,
      targetMins: 5,
      questionText: q1.question,
      stimulus: [],
      sourceExtract: srcObj.image
        ? `<div><strong>${srcObj.title}</strong><br><img src="${srcObj.image}" alt="${srcObj.caption || ''}" style="max-width:100%;height:auto;margin:6px 0;"><br><div>${srcObj.caption || ''}</div></div>`
        : `<div><strong>${srcObj.title}</strong> (${srcObj.provenance})<br><div>${srcObj.quote || ''}</div></div>`,
      modelAnswer: `<p><strong>Level 2 Developed Inference:</strong> ${q1.tier_l2}</p><p><strong>Level 1 Simple Inference:</strong> ${q1.tier_l1}</p>`,
      pdfUrl: `/pdfs/mocks/russia_soviet_union/${ktEntry.mockId}.pdf`,
      mockUrl: `/pdfs/mocks/russia_soviet_union/${ktEntry.mockId}.pdf`,
    });

    const q2 = r.exam_practice.q2_explain;
    items.push({
      id: `russia_${l.id}_q2`,
      mockId: ktEntry.mockId,
      qCode: '2',
      mockTitle: ktEntry.mockTitle,
      paperCode: 'Option 30 (1HI0/30)',
      type: '12-Mark Causation',
      marks: 12,
      targetMins: 18,
      questionText: q2.question,
      stimulus: q2.stimulus,
      sourceExtract: '',
      modelAnswer: q2.tier_l4,
      pdfUrl: `/pdfs/mocks/russia_soviet_union/${ktEntry.mockId}.pdf`,
      mockUrl: `/pdfs/mocks/russia_soviet_union/${ktEntry.mockId}.pdf`,
      model_tiers: {
        tier_3m: {
          title: '3/12 Simple Story',
          score: '3 / 12 Marks',
          level: 'Level 1 (Narrative Description)',
          text: q2.tier_l1,
          verdict: 'AO1/AO2 (3 marks). Simple descriptive point lacking explicit causal analysis.',
        },
        tier_6m: {
          title: '6/12 Descriptive Account',
          score: '6 / 12 Marks',
          level: 'Level 2 (Developed Description)',
          text: q2.tier_l2,
          verdict: 'AO1/AO2 (6 marks). Covers both stimulus points accurately without adding a third independent developed causal paragraph.',
        },
        tier_12m: {
          title: '12/12 Grade 9 Exam ★',
          score: '12 / 12 Marks',
          level: 'Level 4 Top (Pearson Exam Standard)',
          badge: 'Edexcel Benchmark',
          text: q2.tier_l4,
          verdict: 'AO1/AO2 (12 marks). Sustained analytical P-E-L explanation covering stimulus points plus wider contextual knowledge.',
        },
      },
    });

    // Attach KT Section B Suite onto each KT's concluding anchor lesson
    Object.values(secBTopics).forEach((entry) => {
      if (entry.anchorLesson !== l.id) return;
      const sb = entry.sec;
      const interpAudio = {
        '1': { studio_audio: `/audio/sources/russia_soviet_union/${entry.mockId}_i1.mp3`, studio_voice_label: 'Historian 1 · Academic View' },
        '2': { studio_audio: `/audio/sources/russia_soviet_union/${entry.mockId}_i2.mp3`, studio_voice_label: 'Historian 2 · Contrasting View' },
      };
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
          paperCode: 'Option 30 (1HI0/30)',
          type: '8-Mark Source Utility',
          marks: 8,
          targetMins: 14,
          questionText: sb.q3a.stem,
          stimulus: [],
          sourceExtract: sharedExtract,
          modelAnswer: sb.q3a.model,
          pdfUrl: `/pdfs/mocks/russia_soviet_union/${entry.mockId}.pdf`,
          mockUrl: `/pdfs/mocks/russia_soviet_union/${entry.mockId}.pdf`,
          interpretations_audio: interpAudio,
        },
        {
          id: `${entry.mockId}_q3b`,
          mockId: entry.mockId,
          qCode: '3(b)',
          mockTitle: entry.mockTitle,
          paperCode: 'Option 30 (1HI0/30)',
          type: '4-Mark Historical Interpretation',
          marks: 4,
          targetMins: 5,
          questionText: sb.q3b.stem,
          stimulus: [],
          sourceExtract: sharedExtract,
          modelAnswer: sb.q3b.model,
          pdfUrl: `/pdfs/mocks/russia_soviet_union/${entry.mockId}.pdf`,
          mockUrl: `/pdfs/mocks/russia_soviet_union/${entry.mockId}.pdf`,
          interpretations_audio: interpAudio,
        },
        {
          id: `${entry.mockId}_q3c`,
          mockId: entry.mockId,
          qCode: '3(c)',
          mockTitle: entry.mockTitle,
          paperCode: 'Option 30 (1HI0/30)',
          type: '4-Mark Historical Interpretation',
          marks: 4,
          targetMins: 5,
          questionText: sb.q3c.stem,
          stimulus: [],
          sourceExtract: sharedExtract,
          modelAnswer: sb.q3c.model,
          pdfUrl: `/pdfs/mocks/russia_soviet_union/${entry.mockId}.pdf`,
          mockUrl: `/pdfs/mocks/russia_soviet_union/${entry.mockId}.pdf`,
          interpretations_audio: interpAudio,
        },
        {
          id: `${entry.mockId}_q3d`,
          mockId: entry.mockId,
          qCode: '3(d)',
          mockTitle: entry.mockTitle,
          paperCode: 'Option 30 (1HI0/30)',
          type: '16+4 Mark Historical Interpretation',
          marks: 16,
          spagMarks: 4,
          targetMins: 25,
          questionText: sb.q3d.stem,
          stimulus: [],
          sourceExtract: sharedExtract,
          modelAnswer: sb.q3d.model,
          pdfUrl: `/pdfs/mocks/russia_soviet_union/${entry.mockId}.pdf`,
          mockUrl: `/pdfs/mocks/russia_soviet_union/${entry.mockId}.pdf`,
          interpretations_audio: interpAudio,
        }
      );
    });

    bankUnit[l.id] = items;
  });

  const updated = `/**\n * Paper 3 Option 30 Unseen Mock Question Bank — Russia and the Soviet Union, 1917–41 (1HI0/30).\n */\nexport const MOCK_BANK_RUSSIA_SOVIET_UNION = {\n  "russia_soviet_union": ${JSON.stringify(bankUnit, null, 4).replace(/\n/g, '\n  ')}\n};\n`;
  fs.writeFileSync(bankPath, updated, 'utf8');
}

function main() {
  writeDualJson('spec_trees/russia_soviet_union.json', buildSpecTree());
  writeDualJson('mindmaps/russia_soviet_union.json', buildMindMap());
  writeDualJson('timelines/russia_soviet_union.json', buildTimeline());
  writeDualJson('teacher_guidance/russia_soviet_union.json', buildTeacherGuidance());
  writeDualJson('glossary/russia_soviet_union.json', buildGlossary());

  const saPath = path.join(ROOT, 'public', 'data', 'stage_answers', 'russia_soviet_union.json');
  const sa = buildStageAnswers(saPath);
  fs.mkdirSync(path.dirname(saPath), { recursive: true });
  fs.writeFileSync(saPath, JSON.stringify(sa, null, 2) + '\n', 'utf8');

  writeArenaFiles();
  updateCurriculumFactsManifest();
  updateMockExamBankP3();

  console.log('✅ Generated all russia_soviet_union sidecars (spec_tree, mindmap, timeline, 80 stage_answers, teacher_guidance, glossary, arena_corners, arena_standoffs, curriculum_facts_manifest, mock_exam_bank_p3).');
}

main();
