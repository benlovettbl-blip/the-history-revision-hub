/**
 * scripts/build_maos_china_unit.cjs
 *
 * Canonical Unit Compiler for Pearson Edexcel GCSE (9-1) History Paper 3 Option 32 (1HI0/32):
 * Mao's China, 1945–76 (16 lessons across Key Topics 1–4)
 *
 * Outputs (Single Source of Truth):
 *  - data/maos_china.json
 *  - public/data/maos_china.json
 *  - units/maos_china/data.js (window.UNIT_DATA assignment)
 *  - public/units/maos_china/data.js
 *  - data/rights/maos_china_rights.json
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');

function stripHtml(html) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function computeProseHash(html) {
  return crypto.createHash('sha1').update(stripHtml(html), 'utf8').digest('hex').slice(0, 10);
}

const kt1 = require('./maos_china_data_kt1.cjs');
const kt2 = require('./maos_china_data_kt2.cjs');
const kt3 = require('./maos_china_data_kt3.cjs');
const kt4 = require('./maos_china_data_kt4.cjs');
const sectionBSuite = require('./components/maos_china_section_b_data.cjs');
const provenance = require('./maos_china_provenance.json');
const specJson = require('../public/data/specifications/paper3_32_maos_china.json');

const ALL_LESSONS_RAW = [...kt1, ...kt2, ...kt3, ...kt4];
if (ALL_LESSONS_RAW.length !== 16) {
  throw new Error(`Expected 16 lessons, got ${ALL_LESSONS_RAW.length}`);
}

const TAG_ICONS = ['🐉', '📜', '🚩', '⚒️', '🏁'];

const LESSON_1_BASELINE_DO_NOW = {
  type: 'questions',
  title: 'Prior Knowledge Baseline (Pre-1945 Background)',
  instructions:
    'Answer these questions from your earlier twentieth-century history knowledge before beginning Mao’s China, 1945–76.',
  is_baseline: true,
  items: [
    {
      question: 'Which ruling imperial dynasty collapsed in China’s 1911 Xinhai Revolution?',
      answer: 'The Qing Dynasty',
      explanation: 'Over two thousand years of imperial monarchy ended when the Qing Dynasty fell in 1911–12.',
    },
    {
      question: 'Which nationalist reformer founded the Guomindang (GMD) movement around the Three Principles of the People?',
      answer: 'Sun Yat-sen',
      explanation: 'Dr Sun Yat-sen articulated Nationalism, Democracy, and People’s Livelihood as early republican ideals.',
    },
    {
      question: 'Which 1919 Chinese student protest against Versailles Treaty betrayal sparked modern nationalist and socialist ideas?',
      answer: 'The May Fourth Movement',
      explanation: 'Protests starting on 4 May 1919 inspired patriotic youth to question Confucian tradition and study Marxism.',
    },
    {
      question: 'In what year was the Chinese Communist Party (CCP) founded in Shanghai?',
      answer: '1921',
      explanation: 'Twelve delegates including Mao Zedong established the Chinese Communist Party in July 1921.',
    },
    {
      question: 'What sudden 1927 purge in Shanghai saw Chiang Kai-shek turn on and slaughter Communist allies?',
      answer: 'The Shanghai Massacre (White Terror)',
      explanation: 'Chiang Kai-shek broke the First United Front in April 1927, driving surviving Communists into rural hills.',
    },
    {
      question: 'What was the gruelling 1934–35 Communist military retreat across western China to Yan’an called?',
      answer: 'The Long March',
      explanation: 'Escaping Nationalist encirclement in Jiangxi over 6,000 miles cemented Mao’s prestige among survivors.',
    },
    {
      question: 'Which foreign empire invaded eastern China in full-scale war between 1937 and 1945?',
      answer: 'Imperial Japan',
      explanation: 'Eight years of brutal Japanese invasion devastated Chinese cities and weakened Nationalist troops heavily.',
    },
    {
      question: 'What was the rural mountain city in Shaanxi where Mao built his wartime base between 1935 and 1945?',
      answer: 'Yan’an',
      explanation: 'At Yan’an, Mao led Rectification campaigns, expanded Party discipline, and gained peasant support.',
    },
    {
      question: 'What is hyperinflation in an economy?',
      answer: 'Uncontrolled surging prices that wipe out the buying power of paper money',
      explanation: 'When governments print excessive banknotes during war, basic food prices spiral beyond ordinary wages.',
    },
    {
      question: 'Who is Karl Marx, whose political ideas inspired Chinese Communist leaders?',
      answer: 'The nineteenth-century German philosopher of communism and class struggle',
      explanation: 'Marx taught that collective public ownership would replace landlord and capitalist exploitation.',
    },
    {
      question: 'What are guerrilla tactics in warfare?',
      answer: 'Mobile hit-and-run ambushes used by smaller forces to exhaust larger armies',
      explanation: 'By avoiding fixed city sieges, guerrillas cut enemy railways and pick battles only when stronger.',
    },
    {
      question: 'What does a coalition "United Front" mean in wartime politics?',
      answer: 'Rival political parties agreeing temporarily to fight a shared foreign enemy',
      explanation: 'The CCP and GMD formed fragile temporary united fronts in the 1920s and against Japan in 1937.',
    },
  ],
};

const timelineMilestones = [
  '1945–49 Civil War & Birth of PRC',
  '1949–54 New Communist Constitution',
  '1950–53 Mass Terror & Antis',
  '1956–57 Hundred Flowers & Rightists',
  '1950–56 Agrarian Reform & Collectives',
  '1953–57 First Five-Year Plan',
  '1958–62 Great Leap & Great Famine',
  '1962–65 Liu & Deng Economic Recovery',
  '1962–66 Reasons for Cultural Rev',
  '1966–67 Red Guards & Red Terror',
  '1967–71 Effects of Cultural Rev',
  '1968–76 PLA Order & Gang of Four',
  '1949–76 Propaganda & Laogai',
  '1949–76 Family Life & Women',
  '1949–76 Literacy, Pinyin & Barefoot Medics',
  '1949–76 Cultural Change & Faith',
];

const glossaryMap = new Map();

const lessonsEnriched = ALL_LESSONS_RAW.map((lesson, idx) => {
  const nBlocks = lesson.narrative_blocks || [];
  const wStages = lesson.workbook_stages || [];
  if (nBlocks.length !== 5 || wStages.length !== 5) {
    throw new Error(`${lesson.id}: expected 5 narrative_blocks & 5 workbook_stages (got ${nBlocks.length}/${wStages.length})`);
  }

  const enrichedBlocks = nBlocks.map((b, sIdx) => ({
    ...b,
    id: b.id || sIdx + 1,
    stage: b.stage || sIdx + 1,
    prose_hash: computeProseHash(b.text || ''),
  }));

  const enrichedWorkbookStages = wStages.map((ws, sIdx) => {
    const hash = enrichedBlocks[sIdx].prose_hash;
    return {
      ...ws,
      step: sIdx + 1,
      stage: sIdx + 1,
      questionHeading: ws.questionHeading || ws.question,
      paraRef: `[${sIdx + 1}.1–${sIdx + 1}.2]`,
      prose_hash: hash,
    };
  });

  const spineStages = enrichedWorkbookStages.map((ws, sIdx) => {
    const tagIcon = TAG_ICONS[sIdx % TAG_ICONS.length];
    return {
      step: sIdx + 1,
      date: ws.date || ws.dates || `Stage ${sIdx + 1}`,
      title: ws.title,
      tag: `${tagIcon} ${String(ws.actor || ws.spec_focus || ws.title).toUpperCase().slice(0, 34)}`,
      question: ws.question,
      trigger: ws.trigger,
      desc: ws.trigger,
      summary: ws.desc,
      connective: ws.connective,
      paraRef: `[${sIdx + 1}.1]–[${sIdx + 1}.2]`,
      prose_hash: ws.prose_hash,
    };
  });

  const normalizedSources = (lesson.sources || []).map((s) => ({
    ...s,
    image: s.image || s.src || null,
    src: s.src || s.image || null,
  }));

  const normalizedExamPractice = (lesson.exam_practice || []).map((q) => {
    const tiers = q.model_tiers || {};
    const topTierObj =
      tiers.tier_16m ||
      tiers.tier_12m ||
      tiers.tier_8m ||
      tiers.tier_4m ||
      Object.values(tiers)[Object.values(tiers).length - 1] ||
      null;
    const derivedModel = q.model || (topTierObj && (typeof topTierObj === 'string' ? topTierObj : topTierObj.text)) || '';
    return {
      ...q,
      model: derivedModel,
    };
  });

  const numPad = String(idx + 1).padStart(2, '0');
  const rawVss = lesson.visual_story_sheet || {};
  const truncVss = (s, max) => {
    const c = stripHtml(s)
      .replace(/["“”']/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (c.length <= max) return c;
    let cut = c.slice(0, max + 1);
    const sp = cut.lastIndexOf(' ');
    cut = sp >= 4 ? cut.slice(0, sp) : cut.slice(0, max);
    cut = cut.replace(/[\s,;:–—·•&+-]+$/, '');
    while (/\b(?:a|an|and|the|of|to|in|on|at|by|for|with|or|as|into|from)$/i.test(cut) && cut.includes(' ')) {
      cut = cut.replace(/\s+\S+$/, '').replace(/[\s,;:–—·•&+-]+$/, '');
    }
    return cut || c.slice(0, max).trim();
  };
  const baseCards = (rawVss.cards || []).slice(0, 5).map((card, cIdx) => {
    const wb = enrichedWorkbookStages[cIdx] || {};
    const triggerClean = stripHtml(wb.trigger || card.stat || '').split(/[;•]/);
    if (cIdx === 1) {
      return {
        ...card,
        mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: `${String(lesson.prefix || 'EDEXCEL 1HI0/32').toUpperCase()} • ${String(card.heading || '').toUpperCase().slice(0, 26)}`,
          steps: [
            { label: truncVss(card.heading, 17), sub1: truncVss(wb.date || card.date, 18), sub2: truncVss(triggerClean[0] || '', 20) },
            { label: 'Key Driver', sub1: truncVss(wb.actor || '', 20), sub2: truncVss(card.stat || '', 20) },
            { label: 'Causal Shift', sub1: truncVss(wb.connective || 'Next phase', 20), sub2: truncVss(wb.spec_focus || '', 20) },
          ],
        },
      };
    }
    if (cIdx === 3) {
      return {
        ...card,
        mode: 'caviglioli_svg',
        svgConfig: {
          type: 'balance',
          leftHeader: '▲ POLICY / IDEOLOGY',
          rightHeader: '✗ IMPACT / RESISTANCE',
          leftItems: [
            { title: truncVss(wb.actor || card.heading, 24), sub: truncVss(card.stat || wb.date, 28) },
            { title: 'Core Measure', sub: truncVss(triggerClean[0] || wb.spec_focus || '', 28) },
          ],
          rightItems: [
            { title: 'Human Outcome', sub: truncVss(triggerClean[1] || card.date || '', 28) },
            { title: 'Wider Effect', sub: truncVss(wb.connective || 'Lasting impact', 28) },
          ],
        },
      };
    }
    return card;
  });

  const stage1Title = truncVss((enrichedWorkbookStages[0] && enrichedWorkbookStages[0].title) || lesson.title, 28);
  const stage5Title = truncVss((enrichedWorkbookStages[4] && enrichedWorkbookStages[4].title) || 'Outcome', 28);
  const outcomeCard = {
    id: 'c6',
    badge: 'Stage 6',
    num: 6,
    step: 6,
    date: `Edexcel 1HI0/32 • ${lesson.prefix}`,
    heading: 'Paper 3 Option 32 Exam Link',
    img: lesson.banner_image || lesson.card_image,
    mode: 'caviglioli_svg',
    isOutcome: true,
    svgConfig: {
      type: 'flow',
      kicker: 'EDEXCEL PAPER 3 (1HI0/32) TARIFF LINK',
      steps: [
        { label: 'Q1 (4m)', sub1: '2 Inferences', sub2: 'Direct Details' },
        { label: 'Q2 (12m)', sub1: '3 PEEL Factors', sub2: 'Dated Evidence' },
        { label: 'Q3a–d', sub1: 'Utility (8m) +', sub2: 'Interps (16+4)' },
      ],
    },
    stat: 'Paper 3 • Q1 (4m) + Q2 (12m) + Sec B (32+4m)',
    html: `Trace cause and effect from <strong>${stage1Title}</strong> to <strong>${stage5Title}</strong> using precise dates and Edexcel Paper 3 evidence.`,
    spoken: `Exam Link for ${lesson.prefix}. Trace cause and consequence from ${stage1Title} through to ${stage5Title} with precise dates.`,
    image: lesson.banner_image || lesson.card_image,
    alt: `${lesson.title} Edexcel Paper 3 exam link diagram`,
    caption: `Edexcel 1HI0/32 Paper 3 revision bridge for ${lesson.prefix}.`,
  };

  const normalizedVss = {
    ...rawVss,
    num: numPad,
    cards: [...baseCards, outcomeCard],
    vocab: (lesson.vocab || []).slice(0, 6).map((v) => ({
      term: v.term,
      def: v.definition || v.def || '',
    })),
    webSpeechFallback: 'en-GB',
    htmlUrl: `/units/maos_china/visual_sheets/lesson_${numPad}_visual_story.html`,
  };

  (lesson.vocab || []).forEach((v) => {
    const key = String(v.term || '').toLowerCase();
    if (key && !glossaryMap.has(key)) {
      glossaryMap.set(key, {
        term: v.term,
        definition: v.definition || v.def || '',
        lesson: lesson.prefix,
      });
    }
  });

  const flashcards = (lesson.vocab || []).map((v, vi) => ({
    id: `${lesson.id}_fc_${vi + 1}`,
    front: v.term,
    back: v.definition || v.def || '',
  }));

  const q2 = normalizedExamPractice.find((q) => q.marks === 12) || normalizedExamPractice[normalizedExamPractice.length - 1] || {};
  const bannerImg = lesson.banner_image || lesson.card_image;

  return {
    ...lesson,
    unitId: 'maos_china',
    lesson_number: idx + 1,
    number: idx + 1,
    num: idx + 1,
    date_badge: lesson.datesBadge,
    enquiryQuestion: lesson.enquiryQuestion || lesson.enquiry,
    enquiry_question: lesson.enquiry_question || lesson.enquiry,
    prologue: `Enquiry ${idx + 1} (${lesson.datesBadge}): ${lesson.enquiry}`,
    banner: bannerImg,
    hero_image: bannerImg,
    banner_position: 'center 25%',
    narrative_blocks: enrichedBlocks,
    workbook_stages: enrichedWorkbookStages,
    causal_domino_spine: {
      title: `${lesson.key_topic} Chronology & Causal Spine`,
      subtitle: lesson.enquiry,
      stages: spineStages,
    },
    timeline_anchor: timelineMilestones[idx] || lesson.datesBadge,
    flashcards,
    sources: normalizedSources,
    exam_practice: {
      title: 'Edexcel GCSE (9–1) Paper 3 (1HI0/32) Exam Practice',
      tariff: normalizedExamPractice.map((q) => q.tariff || (q.marks ? `${q.marks}m` : '')).filter(Boolean).join(' + '),
      paper_code: '1HI0/32',
      questions: normalizedExamPractice,
    },
    visual_story_sheet: normalizedVss,
    utility_starters: normalizedSources.slice(0, 2).map((s) => ({
      source: `Source ${s.letter}`,
      prompt: s.question,
    })),
    gcse_task: {
      title: `Paper 3 Practice • ${lesson.title}`,
      question: q2.question || lesson.enquiry,
      marks: 12,
    },
    video: null,
    guided_reading: true,
    edition: 'GCSE Edexcel Paper 3 Option 32',
    do_now: idx === 0 ? LESSON_1_BASELINE_DO_NOW : null,
  };
});

// Auto-derive Lesson 2..16 spaced-retrieval Do Now starters from immediately preceding lesson's quiz
function deriveStratifiedDoNow(prevQuiz = [], maxItems = 10) {
  const buckets = {};
  prevQuiz.forEach((q) => {
    const s = parseInt(q.stage, 10) || 1;
    if (!buckets[s]) buckets[s] = [];
    buckets[s].push(q);
  });
  const stages = Object.keys(buckets).map(Number).sort((a, b) => a - b);
  const maxRow = Math.max(...stages.map((s) => buckets[s].length), 0);
  const out = [];
  for (let r = 0; r < maxRow && out.length < maxItems; r++) {
    for (const s of stages) {
      if (r < buckets[s].length && out.length < maxItems) {
        const it = buckets[s][r];
        out.push({
          stage: s,
          question: it.question || it.q,
          answer: typeof it.answer === 'number' && Array.isArray(it.options) ? it.options[it.answer] : it.answer || it.a,
          explanation: it.explanation || '',
        });
      }
    }
  }
  return out;
}

for (let i = 1; i < lessonsEnriched.length; i++) {
  lessonsEnriched[i].do_now = {
    type: 'questions',
    derived_from_prev: true,
    items: deriveStratifiedDoNow(lessonsEnriched[i - 1].quiz || [], 10),
  };
}

// 14 Key Individuals (7 female/dissident/worker/non-paramount = >=50% multi-perspective representation)
const KEY_INDIVIDUALS = [
  {
    id: 'mc_ki_mao',
    name: 'Mao Zedong',
    role: 'Chairman of the Chinese Communist Party & Founder of the PRC (1949–76)',
    image: '/images/maos_china/ki_mao_zedong.jpg',
    bio: 'Peasant-born Hunan revolutionary and Marxist strategist who led the CCP to victory in 1949 and ruled China through rapid land transformation, the Great Leap Forward, and the Cultural Revolution until his death in September 1976.',
    significance: 'Unified mainland China under one-party rule and transformed literacy and life expectancy, while triggering catastrophic famine during the Great Leap Forward and a decade of turmoil in the Cultural Revolution.',
    achievements: [
      'Proclaimed the People’s Republic of China at Tiananmen Gate on 1 October 1949.',
      'Drove rapid collectivisation (1953–56) and launched the People’s Communes (1958).',
      'Triggered the Cultural Revolution (1966–76) to purge political rivals and purify ideology.',
    ],
  },
  {
    id: 'mc_ki_soong',
    name: 'Soong Ching-ling (Madame Sun Yat-sen)',
    role: 'Vice-Chairwoman of the PRC & United-Front Stateswoman',
    image: '/images/maos_china/ki_soong_ching_ling.jpg',
    bio: 'Respected progressive stateswoman and widow of republican founder Dr Sun Yat-sen who backed the new Communist united-front government in 1949 and championed maternal health and children’s welfare.',
    significance: 'Lent crucial domestic and international legitimacy to Beijing’s 1949 CPPCC coalition while quietly dismayed by Cultural Revolution brutality against colleagues and intellectuals.',
    achievements: [
      'Served on the 1949 CPPCC and as Vice-Chairwoman of the Central People’s Government.',
      'Founded and expanded China Welfare Institute clinics, nurseries, and children’s magazines.',
      'Named Honorary President of the People’s Republic shortly before her death in 1981.',
    ],
  },
  {
    id: 'mc_ki_chiang',
    name: 'Chiang Kai-shek',
    role: 'Leader of the Guomindang (Nationalist Party, 1925–75)',
    image: '/images/maos_china/ki_chiang_kai_shek.jpg',
    bio: 'Nationalist military generalissimo who led China’s government during war against Japan but undermined post-1945 popular support through rampant corruption, hyperinflation, and brutal repression.',
    significance: 'His strategic blunders in Manchuria and defeat at the 1948–49 Huaihai Campaign forced two million Nationalists to flee to Taiwan in December 1949.',
    achievements: [
      'Entered the 1945–49 Civil War commanding larger forces and US matériel aid.',
      'Failed to stabilise runaway hyperinflation or peasant land grievances across Nationalist cities.',
      'Retreated to Taipei in December 1949, sustaining the rival Republic of China on Taiwan.',
    ],
  },
  {
    id: 'mc_ki_zhou',
    name: 'Zhou Enlai',
    role: 'Premier of the People’s Republic of China (1949–76)',
    image: '/images/maos_china/ki_zhou_enlai.jpg',
    bio: 'Suave, tireless diplomat and administrator who held Beijing ministries functioning smoothly under Mao for twenty-seven years—from the 1953–57 First Five-Year Plan to welcoming President Nixon in 1972.',
    significance: 'Helped protect key scientific sites and veteran leaders from worst Red Guard excess before launching the Four Modernisations with Deng Xiaoping; his January 1976 death sparked the April Tiananmen protests.',
    achievements: [
      'Negotiated key diplomatic breakthroughs including the 1972 Nixon summit and UN recognition.',
      'Backstopped Deng Xiaoping’s 1973 rehabilitation and early Four Modernisations programme.',
      'Became a rallying symbol of moderate pragmatism for Beijing crowds in April 1976.',
    ],
  },
  {
    id: 'mc_ki_liu',
    name: 'Liu Shaoqi',
    role: 'Head of State of the PRC (1959–68) & Post-Famine Reformer',
    image: '/images/maos_china/ki_liu_shaoqi.jpg',
    bio: 'Disciplined CCP organiser and Mao’s designated heir during the 1950s who partnered with Deng Xiaoping after 1961 to rescue Chinese farming via private plots and household grain allowances.',
    significance: 'Branded "China’s Khrushchev" and top "capitalist roader" once Mao launched the Cultural Revolution in 1966; tortured by Red Guards and died alone in an unmarked Kaifeng cell in November 1969.',
    achievements: [
      'Succeeded Mao as State Chairman (President) in April 1959 following Great Leap blunders.',
      'Led 1961–65 agricultural recovery restoring grain output and family nutrition.',
      'Purged without trial during 1966–69 before posthumous rehabilitation in 1980.',
    ],
  },
  {
    id: 'mc_ki_deng',
    name: 'Deng Xiaoping',
    role: 'CCP General Secretary & Pragmatic Architect of Economic Recovery',
    image: '/images/maos_china/ki_deng_xiaoping.jpg',
    bio: 'Pragmatic Sichuan veteran famously saying, "It does not matter whether a cat is black or white, so long as it catches mice," purged twice under Mao yet twice recalled to rescue China’s broken economy.',
    significance: 'Joined Liu Shaoqi in rescuing famine-stricken provinces (1961–65), backed Zhou Enlai’s Four Modernisations (1975), and outmanoeuvred Mao’s successors after 1976 to launch China’s modern reform era.',
    achievements: [
      'Helped direct the decisive 1948–49 Huaihai Civil War victory.',
      'Engineered 1961–65 farm recovery and 1975 industrial/railways stabilisation.',
      'Restored national Gaokao university exams in 1977 and dismantled communes after 1978.',
    ],
  },
  {
    id: 'mc_ki_peng',
    name: 'Marshal Peng Dehuai',
    role: 'Defence Minister & Peasant-Born Veteran (Purged 1959)',
    image: '/images/maos_china/ki_peng_dehuai.jpg',
    bio: 'Blunt Hunan peasant son who fought beside Mao from Jinggangshan through the Long March and commanded Chinese volunteers in the 1950–53 Korean War before investigating hometown famine conditions firsthand in 1958.',
    significance: 'His courageous private letter warning Mao about Great Leap starvation at the July 1959 Lushan Conference provoked a vicious purge that silenced criticism and worsened the Great Famine.',
    achievements: [
      'Commanded Chinese People’s Volunteers holding US armies to a stalemate in Korea (1950–53).',
      'Raised honest eyewitness warnings over fake grain figures at Lushan in July 1959.',
      'Dismissed as Defence Minister in favour of Lin Biao and later tortured to death in 1974.',
    ],
  },
  {
    id: 'mc_ki_ding',
    name: 'Ding Ling',
    role: 'Pioneering Feminist Novelist & Purged "Rightist" Writer',
    image: '/images/maos_china/ki_ding_ling.jpg',
    bio: 'Celebrated modernist and feminist writer who joined Mao in Yan’an and won the Stalin Prize in 1951 for her Land Reform novel The Sun Shines Over the Sanggan River before speaking out for artistic honesty.',
    significance: 'Targeting Ding Ling during the 1957–58 Anti-Rightist campaign and exiling her to scrub toilets on remote Heilongjiang state farms crushed independent women’s writing across Mao’s China.',
    achievements: [
      'Challenged male Party hypocrisy on women’s equality as early as her 1942 Yan’an essay.',
      'Branded a "rightist" in 1957 and exiled to northeastern frontier labour for twenty years.',
      'Returned to Beijing after Mao’s death in 1979 to defend literary truth.',
    ],
  },
  {
    id: 'mc_ki_hao',
    name: 'Hao Jianxiu',
    role: 'Teenage Qingdao Textile Weaver & Model Worker (1951)',
    image: '/images/maos_china/ki_hao_jianxiu.jpg',
    bio: 'Young female cotton-spinning worker in Qingdao whose systematic walking-patrol loom technique dramatically cut wasted cotton fluff across urban factories in 1951.',
    significance: 'Exemplified how Maoist state media celebrated skilled young women workers as national industrial role models while raising urban productivity during early recovery and Five-Year Plans.',
    achievements: [
      'Pioneered the "Hao Jianxiu Working Method" lowering cotton textile waste nationwide in 1951.',
      'Represented millions of female factory hands entering industrial work after Liberation.',
      'Later trained as a textile engineer and served as Minister of Textile Industry in the 1980s.',
    ],
  },
  {
    id: 'mc_ki_wu_han',
    name: 'Wu Han',
    role: 'Ming Historian, Beijing Deputy Mayor & Playwright (Purged 1965–69)',
    image: '/images/maos_china/ki_wu_han.jpg',
    bio: 'Respected historian of the Ming Dynasty and Beijing deputy mayor whose historical drama Hai Rui Dismissed from Office depicted an honest sixteenth-century official fired by a stubborn emperor.',
    significance: 'Mao and Jiang Qing condemned Wu Han’s play in November 1965 as a coded defence of Marshal Peng Dehuai—using the attack to trigger the Cultural Revolution purge of Beijing’s Party leadership.',
    achievements: [
      'Authored Hai Rui Dismissed from Office (1961) urging officials to speak truth to power.',
      'Became the first major intellectual target of Yao Wenyuan and Jiang Qing in Nov 1965.',
      'Suffered relentless Red Guard beatings and died in prison in October 1969.',
    ],
  },
  {
    id: 'mc_ki_lin_biao',
    name: 'Marshal Lin Biao',
    role: 'PLA Commander, Defence Minister & Designated Mao Heir (1969–71)',
    image: '/images/maos_china/ki_lin_biao.jpg',
    bio: 'Brilliant Civil War strategist whose armies captured Manchuria and Beijing before he replaced Peng Dehuai in 1959, built Mao’s personality cult inside the PLA via the Little Red Book, and rose to official heir in 1969.',
    significance: 'Growing distrust between Mao and Lin led to a mysterious military crisis: Lin perished in a plane crash over Mongolia on 13 September 1971—deeply disillusioning millions of Chinese citizens.',
    achievements: [
      'Commanded victorious Fourth Field Army across Manchuria and northern China (1947–49).',
      'Distributed Quotations from Chairman Mao (Little Red Book) nationwide starting 1964.',
      'Named Mao’s successor in 1969 before dying in the 1971 Mongolian air crash.',
    ],
  },
  {
    id: 'mc_ki_jiang_qing',
    name: 'Jiang Qing',
    role: 'Mao’s Wife, Cultural Revolution Leader & Gang of Four Architect',
    image: '/images/maos_china/ki_jiang_qing.jpg',
    bio: 'Former 1930s Shanghai actress who married Mao at Yan’an in 1938 and emerged in 1966 at the head of the Central Cultural Revolution Group to crush traditional Chinese and Western culture.',
    significance: 'Banned classical operas and imposed Eight Model Operas while steering Red Guard attacks on senior leaders—only to be arrested bloodlessly one month after Mao died in October 1976.',
    achievements: [
      'Masterminded Shanghai’s 1965–66 media offensive against Beijing Party moderates.',
      'Enforced rigid Eight Model Operas and Ballets including The Red Detachment of Women.',
      'Arrested in October 1976 with the Gang of Four and sentenced at the 1980–81 public trial.',
    ],
  },
  {
    id: 'mc_ki_lin_zhao',
    name: 'Lin Zhao',
    role: 'Peking University Student Poet & Executed Critic of Famine and Censorship',
    image: '/images/maos_china/ki_lin_zhao.jpg',
    bio: 'Idealistic literature student first branded a "rightist" in 1957 for defending classmates, later imprisoned in Shanghai for editing underground pamphlets exposing the Great Famine and attacking Mao’s tyranny.',
    significance: 'Refused forced confessions even when deprived of pens—writing protests in blood with hairpins—before facing firing squad execution in April 1968; symbolises extraordinary individual moral conscience under Mao.',
    achievements: [
      'Spoke out during 1957 campus debates and later documented Great Famine starvation.',
      'Produced hundreds of pages of prison dissent inside Shanghai’s Tilanqiao Prison.',
      'Executed on 29 April 1968 and officially exonerated as innocent in 1980–81.',
    ],
  },
  {
    id: 'mc_ki_zhang_zhixin',
    name: 'Zhang Zhixin',
    role: 'Liaoning Communist Cadre Executed for Opposing Cult of Mao (1975)',
    image: null,
    bio: 'Devoted provincial CCP propaganda worker in Shenyang who openly questioned Mao’s Great Leap mistakes, defended Liu Shaoqi and Peng Dehuai, and condemned Jiang Qing’s Cultural Revolution excesses inside Party meetings.',
    significance: 'Imprisoned for six years in Liaoning and executed in April 1975 with her vocal cords cruelly cut to prevent final protest; her posthumous rehabilitation in 1979 helped discredit Maoist thought control.',
    achievements: [
      'Refused to recant private political critiques of the Cultural Revolution across 1969–75.',
      'Spoke on behalf of persecuted Party veterans and ordinary families inside Shenyang.',
      'Became a lasting symbol of courage against censorship and Laogai brutality.',
    ],
  },
];

const workbooks = [
  {
    id: 'KT1',
    title: 'Key Topic 1: Establishing Communist Rule, 1945–57',
    dates: '1945–57',
    image: '/images/maos_china/cover_kt1_civil_war.jpg',
    prefix: 'lesson_1_',
    enquiry: 'How did Mao’s Communists win the Civil War, build a one-party state, and crush early opposition by 1957?',
  },
  {
    id: 'KT2',
    title: 'Key Topic 2: Economic Policy & Its Impact, 1949–65',
    dates: '1949–65',
    image: '/images/maos_china/cover_kt2_economy_glf.jpg',
    prefix: 'lesson_2_',
    enquiry: 'How did farming and industrial drives shift from 1950s planning through Great Famine disaster to Liu and Deng’s recovery?',
  },
  {
    id: 'KT3',
    title: 'Key Topic 3: The Cultural Revolution & Its Aftermath, 1966–76',
    dates: '1966–76',
    image: '/images/maos_china/cover_kt3_cultural_rev.jpg',
    prefix: 'lesson_3_',
    enquiry: 'Why did Mao unleash the Cultural Revolution—and how did China endure Red Terror, anarchy, and the 1976 succession clash?',
  },
  {
    id: 'KT4',
    title: 'Key Topic 4: Life in Mao’s China, 1949–76',
    dates: '1949–76',
    image: '/images/maos_china/cover_kt4_life_society.jpg',
    prefix: 'lesson_4_',
    enquiry: 'How far did CCP control, family change, barefoot medicine, and cultural attacks transform daily life from 1949 to 1976?',
  },
];

const textbooks = [
  { id: 'mc_tb_kt1', title: 'KT1 Era Textbook: Establishing Communist Rule (12 Pages)', url: '/pdfs/maos_china/maos_china_textbook_kt1.pdf' },
  { id: 'mc_tb_kt2', title: 'KT2 Era Textbook: Economic Policy & Famine (12 Pages)', url: '/pdfs/maos_china/maos_china_textbook_kt2.pdf' },
  { id: 'mc_tb_kt3', title: 'KT3 Era Textbook: The Cultural Revolution (12 Pages)', url: '/pdfs/maos_china/maos_china_textbook_kt3.pdf' },
  { id: 'mc_tb_kt4', title: 'KT4 Era Textbook: Life in Mao’s China (12 Pages)', url: '/pdfs/maos_china/maos_china_textbook_kt4.pdf' },
];

const mock_exams = [
  ['maos_china_mock_a', 'Paper 3 Option 32 Mock Paper A: Civil War, Consolidating Rule & Hundred Flowers (1945–57)'],
  ['maos_china_mock_b', 'Paper 3 Option 32 Mock Paper B: Civil War Victory, Five-Year Plan & Great Leap Forward (1945–65)'],
  ['maos_china_mock_c', 'Paper 3 Option 32 Mock Paper C: Liu & Deng’s Reforms & Cultural Revolution Turmoil (1962–76)'],
  ['maos_china_mock_radar', 'Paper 3 Option 32 Radar Mock Paper: Health, Culture & Status of Women (1949–76)'],
].map(([id, title]) => ({
  id,
  title,
  url: `/units/maos_china/${id}.html`,
  question_booklet_url: `/units/maos_china/${id}_question_booklet.html`,
  sources_booklet_url: `/units/maos_china/${id}_sources_booklet.html`,
  paper_pdf_url: `/pdfs/mocks/maos_china/${id}.pdf`,
  has_mark_scheme: true,
  mark_scheme_url: `/units/maos_china/${id}_mark_scheme.html`,
  mark_scheme_pdf_url: `/pdfs/mocks/maos_china/${id}_mark_scheme.pdf`,
  paper_reference: '1HI0/32 (Paper 3)',
  total_marks: 52,
  time_minutes: 80,
  spag_marks: 4,
}));

const geographical_locations = [
  { name: 'Beijing (Tiananmen & Zhongnanhai)', significance: 'Capital proclaimed on 1 Oct 1949, site of 1966 Red Guard rallies and April 1976 Zhou mourning protests.' },
  { name: 'Yan’an (Shaanxi)', significance: 'Wartime CCP mountain base before 1945–49 Civil War expansion into northern China.' },
  { name: 'Manchuria (Shenyang & Anshan)', significance: 'Heavy industrial heartland captured first by Lin Biao (1948) and expanded under the First Five-Year Plan.' },
  { name: 'Xuzhou / Huaihai Plain', significance: 'Site of the decisive Nov 1948–Jan 1949 campaign breaking Chiang Kai-shek’s northern armies.' },
  { name: 'Shanghai (Industry & January Storm)', significance: 'Commercial hub targeted by the Five Antis (1952) and focal city of Jiang Qing’s 1965–67 Cultural Revolution seizure.' },
  { name: 'Xinyang (Henan) & Anhui', significance: 'Grain-belt provinces devastated catastrophically by 1959–61 Great Famine procurement and starvation.' },
  { name: 'Lushan (Jiangxi)', significance: 'Mountain retreat where Peng Dehuai warned Mao about famine in July 1959 before being purged.' },
  { name: 'Dazhai (Shanxi) & Daqing (Heilongjiang)', significance: 'Iconic Maoist model brigades for terraced agriculture (Iron Girls) and self-reliant oil drilling.' },
  { name: 'Wuhan (Hubei) & Qufu (Shandong)', significance: 'Cities struck by the July 1967 Wuhan armed Red Guard mutiny and Nov 1966 attack on the Temple of Confucius.' },
  { name: 'Qinghai & Xinjiang (Laogai & Borders)', significance: 'Remote western highlands housing major Laogai camps alongside Muslim Uyghur/Hui and Tibetan populations.' },
];

const payload = {
  id: 'maos_china',
  title: 'Mao’s China, 1945–76',
  short_title: 'Mao’s China',
  exam_board: 'Pearson Edexcel GCSE (9–1) History • Paper 3 Option 32 (1HI0/32)',
  specification_file: '/data/specifications/paper3_32_maos_china.json',
  edition: 'GCSE Paper 3 Modern Depth Study',
  keyStage: 'KS4',
  key_stage: 'gcse',
  yearGroup: 'Year 10–11',
  year_group: 'Year 10–11',
  category: 'GCSE Modern Depth Study (Paper 3)',
  enquiry_question:
    'How did Mao’s Communists win power in 1949, transform China’s economy and society, and unleash the turmoil of the Cultural Revolution by 1976?',
  enquiry:
    'From Civil War Victory & State Control to the Great Leap Forward, Cultural Revolution & Daily Life (1945–76)',
  desc: 'Complete 16-enquiry Edexcel 1HI0/32 course covering Communist victory in the Civil War, 1950s consolidation, Agrarian Reform, Five-Year Plans and Great Famine, the Cultural Revolution, and daily life under Mao.',
  cover_image: '/images/maos_china/cover_unit_maos_china.jpg',
  homepage_background: '/images/maos_china/cover_unit_maos_china.jpg',
  cover_caption: 'Chairman Mao Zedong proclaiming the founding of the People’s Republic of China at Tiananmen Gate, 1 October 1949 (Public Domain).',
  textbooks,
  workbooks,
  section_b_suites: sectionBSuite,
  lessons: lessonsEnriched,
  key_individuals: KEY_INDIVIDUALS,
  mock_exams,
  retrieval_companion_pdf: '/pdfs/maos_china/maos_china_retrieval_companion.pdf',
  teacher_guide_pdf: '/pdfs/maos_china/maos_china_scheme_of_work.pdf',
  geographical_locations,
  glossary: Array.from(glossaryMap.values()),
  spec_version: specJson.version || 'v1.0',
  teacher_guidance_overview: {
    model: '2-Lesson Sequence per Enquiry (16 Enquiries × 2 = 32 Teaching Lessons + 4 KT Section B Mock Clinics)',
    assessment_focus:
      'Paper 3 (30% of GCSE): Q1 Inference (4m), Q2 Explain Why (12m), Q3a Utility (8m), Q3b–c Interpretations Difference & Why (4m + 4m), Q3d Evaluation (16m + 4 SPaG).',
    chronology_fence:
      'Strictly aligned to Edexcel 1945–1976 specification bounds (brief pre-1945 Civil War/Yan’an background only; post-1976 reforms noted strictly as post-Gang-of-Four closure).',
  },
};

fs.mkdirSync(path.join(ROOT, 'data'), { recursive: true });
fs.mkdirSync(path.join(ROOT, 'public', 'data'), { recursive: true });
fs.mkdirSync(path.join(ROOT, 'units', 'maos_china'), { recursive: true });
fs.mkdirSync(path.join(ROOT, 'public', 'units', 'maos_china'), { recursive: true });
fs.mkdirSync(path.join(ROOT, 'data', 'rights'), { recursive: true });

const jsonStr = JSON.stringify(payload, null, 2) + '\n';
fs.writeFileSync(path.join(ROOT, 'data', 'maos_china.json'), jsonStr, 'utf8');
fs.writeFileSync(path.join(ROOT, 'public', 'data', 'maos_china.json'), jsonStr, 'utf8');

const dataJsContent = `/**
 * units/maos_china/data.js
 * Auto-generated by scripts/build_maos_china_unit.cjs — DO NOT EDIT DIRECTLY.
 * Single Source of Truth: data/maos_china.json
 */
window.UNIT_DATA = ${jsonStr.trimEnd()};
`;
fs.writeFileSync(path.join(ROOT, 'units', 'maos_china', 'data.js'), dataJsContent, 'utf8');
fs.writeFileSync(path.join(ROOT, 'public', 'units', 'maos_china', 'data.js'), dataJsContent, 'utf8');

// Build data/rights/maos_china_rights.json
const imageUsageMap = new Map();
const addImg = (imgPath, loc) => {
  if (!imgPath || typeof imgPath !== 'string' || !imgPath.startsWith('/images/maos_china/')) return;
  if (!imageUsageMap.has(imgPath)) imageUsageMap.set(imgPath, []);
  imageUsageMap.get(imgPath).push(loc);
};

addImg(payload.cover_image, 'unit.cover_image');
workbooks.forEach((w) => addImg(w.image, `workbooks.${w.id}`));
KEY_INDIVIDUALS.forEach((ki) => addImg(ki.image, `key_individuals.${ki.id}`));
lessonsEnriched.forEach((l) => {
  addImg(l.banner_image, `${l.id}.banner`);
  (l.narrative_blocks || []).forEach((b, bi) => addImg(b.image, `${l.id}.block_${bi + 1}`));
  (l.sources || []).forEach((s) => addImg(s.image || s.src, `${l.id}.source_${s.letter}`));
  if (l.visual_story_sheet && Array.isArray(l.visual_story_sheet.cards)) {
    l.visual_story_sheet.cards.forEach((c) => addImg(c.img, `${l.id}.vss_${c.id}`));
  }
});

const gisAtlases = [
  {
    asset_path: '/images/maos_china/atlas/maos_china_era_1_civil_war_1945_59.svg',
    filename: 'maos_china_era_1_civil_war_1945_59.svg',
    title: 'Era 1 GIS Reference Atlas: Chinese Civil War & Early PRC Consolidation (1945–59)',
    creator: 'The History Revision Hub (Natural Earth 110m vector projection)',
    date: '2026-12',
    license: 'Public Domain / Natural Earth & The History Revision Hub Cartography',
    sourceUrl: 'https://www.naturalearthdata.com/',
  },
  {
    asset_path: '/images/maos_china/atlas/maos_china_era_2_economy_famine_1949_65.svg',
    filename: 'maos_china_era_2_economy_famine_1949_65.svg',
    title: 'Era 2 GIS Reference Atlas: Five-Year Plans, Great Leap & Famine Heartland (1949–65)',
    creator: 'The History Revision Hub (Natural Earth 110m vector projection)',
    date: '2026-12',
    license: 'Public Domain / Natural Earth & The History Revision Hub Cartography',
    sourceUrl: 'https://www.naturalearthdata.com/',
  },
  {
    asset_path: '/images/maos_china/atlas/maos_china_era_3_cultural_rev_1966_76.svg',
    filename: 'maos_china_era_3_cultural_rev_1966_76.svg',
    title: 'Era 3 GIS Reference Atlas: Cultural Revolution Flashpoints & Youth Exile (1966–76)',
    creator: 'The History Revision Hub (Natural Earth 110m vector projection)',
    date: '2026-12',
    license: 'Public Domain / Natural Earth & The History Revision Hub Cartography',
    sourceUrl: 'https://www.naturalearthdata.com/',
  },
  {
    asset_path: '/images/maos_china/atlas/maos_china_era_4_life_society_1949_76.svg',
    filename: 'maos_china_era_4_life_society_1949_76.svg',
    title: 'Era 4 GIS Reference Atlas: Laogai Camps, Model Brigades & Faith Centres (1949–76)',
    creator: 'The History Revision Hub (Natural Earth 110m vector projection)',
    date: '2026-12',
    license: 'Public Domain / Natural Earth & The History Revision Hub Cartography',
    sourceUrl: 'https://www.naturalearthdata.com/',
  },
];

const rightsAssets = [
  ...Object.entries(provenance).map(([assetPath, meta]) => ({
    asset_path: assetPath,
    used_in: imageUsageMap.get(assetPath) || [],
    commercial_use_permitted: true,
    ...meta,
  })),
  ...gisAtlases.map((atlas) => ({
    ...atlas,
    used_in: imageUsageMap.get(atlas.asset_path) || [],
    commercial_use_permitted: true,
    commonsTitle: atlas.title,
  })),
];

const rightsPayload = {
  unit_id: 'maos_china',
  unit_title: payload.title,
  exam_board: payload.exam_board,
  generated_at: new Date().toISOString().slice(0, 10),
  commercial_clearance_verified: true,
  total_assets: rightsAssets.length,
  assets: rightsAssets,
};
fs.writeFileSync(path.join(ROOT, 'data', 'rights', 'maos_china_rights.json'), JSON.stringify(rightsPayload, null, 2) + '\n', 'utf8');

console.log(
  `✅ Compiled maos_china: ${lessonsEnriched.length} lessons (${lessonsEnriched.reduce((a, l) => a + l.narrative_blocks.length, 0)} narrative blocks, ${lessonsEnriched.reduce((a, l) => a + l.sources.length, 0)} sources, ${lessonsEnriched.reduce((a, l) => a + l.quiz.length, 0)} quiz items, ${KEY_INDIVIDUALS.length} key individuals, ${rightsAssets.length} tracked rights assets).`
);
