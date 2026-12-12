/**
 * scripts/build_us_civil_rights_data.cjs
 *
 * Builds canonical data/us_civil_rights.json, units/us_civil_rights/data.js,
 * data/glossary/us_civil_rights.json, and data/teacher_guidance/us_civil_rights.json
 * from LESSONS_A (Enquiries 1-4) and LESSONS_B (Enquiries 5-7).
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const { LESSONS_A } = require('./us_civil_rights_lessons_a.cjs');
const { LESSONS_B } = require('./us_civil_rights_lessons_b.cjs');

const ROOT = path.resolve(__dirname, '..');
const RAW_LESSONS = [...LESSONS_A, ...LESSONS_B];

const UNSEEN_MUSEUM_IMAGES = new Set([
  '/images/us_civil_rights/museum_01_green_book_1954.jpg',
  '/images/us_civil_rights/museum_02_montgomery_bus_2857_henry_ford.jpg',
  '/images/us_civil_rights/museum_03_woolworth_lunch_counter_nmah.jpg',
  '/images/us_civil_rights/museum_04_march_on_washington_program_1963.jpg',
  '/images/us_civil_rights/museum_05_lbj_voting_rights_pen_1965.jpg',
  '/images/us_civil_rights/museum_06_bristol_omnibus_setright_ticket_1960.jpg',
]);

function stripHtml(html) {
  return String(html || '')
    .replace(/<span\s+class=["']para-ref["']>[\s\S]*?<\/span>/gi, ' ')
    .replace(/\[\s*\d+\.\d+\s*\]/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, 'and')
    .replace(/&mdash;|—/g, ' — ')
    .replace(/&ndash;|–/g, '–')
    .replace(/&ldquo;|&rdquo;/g, '"')
    .replace(/&lsquo;|&rsquo;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function stripHtmlOnly(html) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function sha1_10(text) {
  return crypto.createHash('sha1').update(stripHtmlOnly(text), 'utf8').digest('hex').slice(0, 10);
}

function sha1_12(text) {
  return crypto.createHash('sha1').update(String(text || ''), 'utf8').digest('hex').slice(0, 12);
}

function plainClip(str, max = 56) {
  const s = String(str || '').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
  return s.length > max ? `${s.slice(0, max - 1).trim()}…` : s;
}

function convertSvgConfig(b, lesson) {
  const cfg = b.svgConfig || {};
  const t = String(cfg.type || 'flow').toLowerCase();
  if (t === 'stat_card') {
    const numMatch = String(cfg.big || '').match(/\d+/);
    const pct = numMatch ? Math.max(18, Math.min(95, Number(numMatch[0]))) : 75;
    return {
      type: 'gauge',
      ariaLabel: `${b.spineTitle} summary`,
      percent: pct,
      statText: plainClip(cfg.big || b.stat || 'KEY FACT', 10),
      gaugeLabel: plainClip(b.date || 'FACT', 14).toUpperCase(),
      ringColor: '#1e40af',
      fromTitle: plainClip(cfg.kicker || b.spineTitle, 32).toUpperCase(),
      fromSub: plainClip(b.actor || '', 36),
      toTitle: 'WHY IT MATTERED',
      toSub: plainClip(cfg.sub || b.trigger || '', 36),
    };
  }
  if (t === 'pair') {
    return {
      type: 'pact',
      ariaLabel: `${b.spineTitle} contrast`,
      leftTitle: plainClip(cfg.top || 'First Step', 18),
      leftRole: b.date || '',
      leftNeed: plainClip(b.actor || '', 24),
      leftGive: 'Initial push',
      rightTitle: plainClip(cfg.bottom || 'Response', 18),
      rightRole: 'Outcome',
      rightNeed: plainClip(b.trigger || '', 24),
      rightGive: 'Next turning point',
      centerLabel: 'SHIFT',
      bottomNote: plainClip(cfg.sub || '', 54),
    };
  }
  if (t === 'split') {
    return {
      type: 'balance',
      ariaLabel: `${b.spineTitle} comparison`,
      leftHeader: plainClip(cfg.left || 'PRESSURE A', 22).toUpperCase(),
      rightHeader: plainClip(cfg.right || 'PRESSURE B', 22).toUpperCase(),
      leftItems: [
        { title: plainClip(b.actor || '', 21), sub: plainClip(b.stat || '', 23) },
        { title: plainClip(b.trigger || '', 21), sub: '' },
      ],
      rightItems: [
        { title: plainClip(cfg.sub || '', 21), sub: plainClip(b.date || '', 23) },
        { title: plainClip(b.connective || b.spineTitle || '', 21), sub: '' },
      ],
    };
  }
  return {
    type: 'flow',
    ariaLabel: `${b.spineTitle} cause and effect`,
    kicker: plainClip(cfg.title || b.spineTitle, 40).toUpperCase(),
    steps: [
      { label: plainClip(b.date || 'Stage', 12), sub1: plainClip(b.actor || '', 15), sub2: '' },
      { label: 'Turning Point', sub1: plainClip(b.trigger || '', 15), sub2: '' },
      { label: 'Outcome', sub1: plainClip(cfg.sub || b.stat || '', 15), sub2: '' },
    ],
  };
}

function buildModelTiers(task) {
  const full = String(task.model_answer || '').trim();
  const paras = full.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const p1Sents = (paras[0] || full).split(/(?<=[.!?])\s+/).filter(Boolean);
  const p2Sents = (paras[1] || '').split(/(?<=[.!?])\s+/).filter(Boolean);

  const buildingP1 = p1Sents.slice(0, 2).join(' ');
  const buildingP2 = p2Sents.slice(0, 2).join(' ');
  const building = buildingP2 ? `${buildingP1}\n\n${buildingP2}` : buildingP1;

  const devP1 = p1Sents.slice(0, 3).join(' ');
  const devP2 = p2Sents.slice(0, 3).join(' ');
  const developing = devP2 ? `${devP1}\n\n${devP2}` : devP1;

  return {
    tier_building: {
      title: 'Building',
      level: 'Partial Understanding',
      text: building,
      verdict: 'Identifies the main causes and turning points in plain English across two clear paragraphs.',
    },
    tier_developing: {
      title: 'Developing',
      level: 'Clear Understanding',
      text: developing,
      verdict: 'Supports each explanation with dated examples, named campaigners, and clear links back to the enquiry.',
    },
    tier_top: {
      title: 'Deepened',
      level: 'Sustained Judgement',
      text: full,
      verdict: 'Weaves precise facts, human stories, and balanced judgement seamlessly into a strong Year 9 argument.',
    },
  };
}

function extractCitationAndType(src) {
  const m = String(src.title || '').match(/^Source\s+[A-E]\s*\(([^)]+)\)\s*:/i);
  const rawType = m ? m[1].trim() : 'Primary Source';
  return {
    type: rawType,
    text_type: rawType.toLowerCase(),
  };
}

const builtLessons = [];
const glossaryMap = new Map();
const usedImagesPerLesson = [];

for (const raw of RAW_LESSONS) {
  const lessonNum = raw.num;
  const narrative_blocks = raw.blocks.map((b, i) => {
    const step = i + 1;
    const htmlText = `<p><span class="para-ref">[${lessonNum}.${step}]</span> ${b.p1}</p>\n<p>${b.p2}</p>`;
    const blockObj = {
      act: step,
      act_title: b.title,
      title: b.title,
      theme_heading: b.title,
      heading: b.title,
      text: htmlText,
      content: htmlText,
      body: htmlText,
      sources: [],
    };
    if (b.image) {
      blockObj.image = b.image;
      blockObj.image_alt = b.image_alt || b.caption || b.title;
      blockObj.caption = b.caption || '';
    }
    return blockObj;
  });

  // Compute full-lesson & block-level concept widget prose_hash matching verify_unit_freshness.cjs
  const stripProseForWidget = (s) =>
    String(s || '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\*\*/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  const fullProseHash = sha1_12(narrative_blocks.map((b) => stripProseForWidget(b.text)).join('\n'));
  raw.blocks.forEach((b, i) => {
    if (b.concept_widget) {
      const cw = b.concept_widget;
      narrative_blocks[i].concept_widget = {
        ...cw,
        prose_hash: cw.placement === 'post_stage_5'
          ? fullProseHash
          : sha1_12(stripProseForWidget(narrative_blocks[i].text)),
      };
    }
  });

  const workbook_stages = raw.blocks.map((b, i) => {
    const step = i + 1;
    const pHash = sha1_10(narrative_blocks[i].text);
    const paraRef = `[${lessonNum}.${step}]`;
    return {
      step,
      paraRef,
      para_ref: paraRef,
      date: b.date,
      dates: b.date,
      title: b.spineTitle || b.title,
      questionHeading: b.stageQuestion,
      question: b.stageQuestion,
      heading: b.stageQuestion,
      focusClue: b.stageQuestion,
      focus_clue: b.stageQuestion,
      prose_hash: pHash,
    };
  });

  const causal_domino_spine = {
    title: raw.title,
    subtitle: 'Key Turning Points & Causal Links (5-Stage Framework)',
    stages: raw.blocks.map((b, i) => {
      const step = i + 1;
      const pHash = sha1_10(narrative_blocks[i].text);
      return {
        step,
        date: b.date,
        title: b.spineTitle || b.title,
        actor: b.actor,
        trigger: b.trigger,
        connective: b.connective,
        question: b.stageQuestion,
        para_ref: `[${lessonNum}.${step}]`,
        prose_hash: pHash,
      };
    }),
  };

  const teacherSourceContexts = {};
  const sources = raw.sources.map((s) => {
    const meta = extractCitationAndType(s);
    const formattedCtx = `${s.source_context} **Class Discussion:** ${s.discussion_question}`;
    teacherSourceContexts[`Source ${s.letter}`] = formattedCtx;
    const srcObj = {
      id: `${raw.id}_source_${s.letter.toLowerCase()}`,
      letter: s.letter,
      type: meta.type,
      text_type: meta.text_type,
      title: s.title,
      text: s.text,
      citation: s.citation,
      provenance: s.citation,
      context: s.source_context,
      question: s.question,
      disciplinary_focus: s.question_badge,
      question_badge: s.question_badge,
      model_answer: s.model_answer,
      source_context: formattedCtx,
      studio_audio: `/audio/sources/us_civil_rights/${raw.id}_s${s.letter}.mp3`,
      teacher_notes: {
        source_context: formattedCtx,
        discussion_question: s.discussion_question,
      },
    };
    if (s.image) {
      srcObj.image = s.image;
      srcObj.caption = s.citation;
    }
    return srcObj;
  });

  const quiz = raw.quiz.map((q) => ({
    stage: q.stage,
    q: q.q,
    question: q.q,
    options: q.options,
    a: q.a,
    answer: q.a,
    exp: q.exp,
    explanation: q.exp,
  }));

  const quick_quiz = raw.quickQuiz.map((qq, idx) => {
    const ansStr = typeof qq.a === 'number' ? qq.opts[qq.a] : qq.a;
    return {
      id: `lesson_${lessonNum}_q${idx + 1}`,
      question: qq.q,
      q: qq.q,
      options: qq.opts,
      answer: ansStr,
      a: ansStr,
      explanation: qq.exp,
    };
  });

  const vssCards = raw.blocks.map((b, i) => {
    const pHash = sha1_10(narrative_blocks[i].text);
    return {
      badge: `Stage ${i + 1}`,
      heading: b.spineTitle || b.title,
      date: b.date,
      img: b.image || raw.cardImage,
      mode: 'caviglioli_svg',
      stat: b.stat || b.date,
      html: b.cardHtml.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>'),
      spoken: `${b.stageQuestion} ${stripHtml(b.cardHtml.replace(/\*\*([^*]+)\*\*/g, '$1'))}`,
      paired_prose_hash: pHash,
      connective: b.stageQuestion,
      prose_hash: pHash,
      svgConfig: convertSvgConfig(b, raw),
    };
  });
  const outcomeCard = raw.storyMeta.outcomeCard || {};
  vssCards.push({
    badge: outcomeCard.badge || 'Verdict',
    heading: outcomeCard.heading || 'Enquiry Verdict',
    date: outcomeCard.date || raw.dates,
    img: outcomeCard.img || raw.banner,
    mode: 'caviglioli_svg',
    stat: outcomeCard.stat || 'VERDICT',
    html: String(outcomeCard.html || '').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>'),
    spoken: stripHtml(String(outcomeCard.html || '').replace(/\*\*([^*]+)\*\*/g, '$1')),
    connective: raw.enquiry,
    svgConfig: {
      type: 'flow',
      ariaLabel: outcomeCard.heading || 'Enquiry verdict',
      kicker: plainClip(outcomeCard.svgConfig?.title || outcomeCard.heading || 'KEY VERDICT', 36).toUpperCase(),
      steps: raw.storyMeta.bridges.slice(0, 3).map((br) => {
        const words = String(br || '').trim().split(/\s+/).filter(Boolean);
        let line1 = '';
        let i = 0;
        while (i < words.length && ((line1 ? `${line1} ${words[i]}` : words[i]).length <= 12)) {
          line1 = line1 ? `${line1} ${words[i]}` : words[i];
          i++;
        }
        if (!line1 && words[0]) {
          line1 = plainClip(words[0], 12);
          i = 1;
        }
        const rest = words.slice(i).join(' ');
        return { label: line1, sub1: rest ? plainClip(rest, 15) : '', sub2: '' };
      }),
    },
  });

  const visual_story_sheet = {
    num: `0${lessonNum}`,
    slug: `us_civil_rights_l0${lessonNum}_visual_story_sheet`,
    ktBadge: `Year 9 • Enquiry ${lessonNum}`,
    datesBadge: raw.dates,
    topicLabel: raw.title,
    title: raw.enquiry,
    spokenTitle: raw.enquiry,
    thumbUrl: raw.cardImage,
    provenanceNote: 'Library of Congress, US National Archives, Smithsonian & British Archives (Zero AI Imagery)',
    bridges: raw.storyMeta.bridges,
    cards: vssCards,
    takeaway: raw.storyMeta.takeaway,
    spokenTakeaway: raw.storyMeta.takeaway,
    vocab: raw.vocab.slice(0, 4).map((v) => ({ term: v.term, def: v.definition })),
  };

  for (const v of raw.vocab) {
    if (!glossaryMap.has(v.term.toLowerCase())) {
      glossaryMap.set(v.term.toLowerCase(), {
        term: v.term,
        definition: v.definition,
        syllables: v.syllables,
        phonetic: v.phonetic,
        tier: v.tier || '3',
      });
    }
  }

  const fullTask = {
    id: raw.task.id,
    type: raw.task.type,
    tariff: raw.task.tariff,
    title: raw.task.title,
    question: raw.task.question,
    topic: raw.task.topic,
    scaffolding: raw.task.scaffolding,
    word_bank: raw.vocab.map((v) => v.term),
    model_answer: raw.task.model_answer,
    mins: 15,
    model_tiers: buildModelTiers(raw.task),
    inWorkbook: false,
  };

  const teacherNotes = {
    primer: raw.teacherNotes.primer,
    objectives: raw.teacherNotes.objectives,
    source_context: teacherSourceContexts,
    delivery_plan: raw.teacherNotes.delivery_plan,
    curriculum_link: `KS3 Tier 2 #4: US Civil Rights & Global Protest (1954–1968) — Enquiry ${lessonNum}`,
    discussion_question: raw.enquiry,
    discussion_guidance: raw.storyMeta.takeaway,
    misconceptions: 'Check that pupils distinguish between legal paper victories and lived enforcement on the ground.',
    send_adaptation: 'Use the 5-stage Left-Page Cornell Notes and 6-term Key Words checklist before tackling the Right-Page visual task.',
    stretch_challenge: 'Challenge pupils to compare two enquiries across time using named evidence from primary records.',
    safeguarding_impartiality: 'Handle racial violence (such as Emmett Till and church bombings) calmly and factually; frame protest debates historically.',
    cornell_cue_prompt: raw.enquiry,
  };

  const lessonObj = {
    id: raw.id,
    num: lessonNum,
    title: raw.title,
    short_title: raw.shortTitle,
    enquiry: raw.enquiry,
    enquiry_question: raw.enquiry,
    enquiryQuestion: raw.enquiry,
    dates: raw.dates,
    subtitle: `${raw.shortTitle} (${raw.dates})`,
    skill: 'Causal Explanation & Source Enquiry',
    card_image: raw.cardImage,
    card_position: 'center 25%',
    banner: raw.banner,
    banner_image: raw.banner,
    hero_image: raw.banner,
    banner_position: 'center 28%',
    banner_caption: raw.bannerCaption,
    prologue: raw.prologue,
    prologue_audio: `/audio/lessons/us_civil_rights/${raw.id}_prologue.mp3`,
    do_now: {
      type: 'questions',
      is_baseline: lessonNum === 1,
      items: raw.doNowItems,
    },
    vocab: raw.vocab,
    vocab_cloze_text: raw.vocabCloze,
    narrative_blocks,
    sources,
    tasks: [fullTask],
    workbook_stages,
    causal_domino_spine,
    workbook_recto: raw.recto,
    quiz,
    quick_quiz,
    learning_objectives: raw.teacherNotes.objectives.map((o) => o.objective),
    teacher_notes: teacherNotes,
    visual_story_sheet,
    key_individuals: raw.keyIndividuals,
    cornell_cue_prompt: raw.enquiry,
  };

  // Validate asset uniqueness and zero museum overlap
  const blockImages = narrative_blocks.map((b) => b.image).filter(Boolean);
  const sourceImages = sources.map((s) => s.image).filter(Boolean);
  const overlapB_S = blockImages.filter((img) => sourceImages.includes(img));
  if (overlapB_S.length > 0) {
    throw new Error(`Intra-lesson Block/Source duplicate in ${raw.id}: ${overlapB_S.join(', ')}`);
  }
  const allImgs = [
    raw.banner,
    raw.cardImage,
    ...blockImages,
    ...sourceImages,
    ...raw.keyIndividuals.map((k) => k.portrait).filter(Boolean),
    raw.recto?.centrepiece?.image,
    raw.recto?.bottomSource?.image,
  ].filter(Boolean);

  for (const img of allImgs) {
    if (UNSEEN_MUSEUM_IMAGES.has(img)) {
      throw new Error(`Museum object image leaked into lesson ${raw.id}: ${img}`);
    }
    const localFile = path.join(ROOT, 'public', img.replace(/^\//, ''));
    if (!fs.existsSync(localFile)) {
      throw new Error(`Missing local asset in ${raw.id}: ${img}`);
    }
  }
  usedImagesPerLesson.push({ id: raw.id, count: allImgs.length });
  builtLessons.push(lessonObj);
}

const timeline = [
  { year: '1954', title: 'Brown v. Board Ruling', description: 'The US Supreme Court rules unanimously (9–0) that segregated public schools are "inherently unequal".', dual_coding_prompt: 'Sketch balanced courthouse scales breaking a school wall.' },
  { year: '1955', title: 'Emmett Till Murder & Montgomery Boycott Begins', description: 'Emmett Till’s open-casket funeral sparks nationwide shock before Rosa Parks’s arrest launches the 381-day Montgomery Bus Boycott.', dual_coding_prompt: 'Draw an empty bus alongside a stack of printed church boycott flyers.' },
  { year: '1956', title: 'Browder v. Gayle Ends Bus Segregation', description: 'The Supreme Court rules Montgomery bus segregation unconstitutional after Black residents sustain a 381-day carpool boycott.', dual_coding_prompt: 'Draw two interlocking car icons leading to an integrated city bus.' },
  { year: '1957', title: 'Little Rock Nine & 101st Airborne', description: 'President Eisenhower sends 1,000 US paratroopers to Arkansas to protect nine Black teenagers entering Central High School.', dual_coding_prompt: 'Draw nine school books flanked by federal shields.' },
  { year: '1960', title: 'Greensboro Sit-Ins & Formation of SNCC', description: 'Four Black college students sit at a whites-only Woolworth counter, sparking sit-ins across 55 Southern cities and the birth of SNCC.', dual_coding_prompt: 'Sketch four stools at a lunch counter facing a rising wave.' },
  { year: '1961', title: 'Freedom Rides Force Federal Bus Rule', description: 'Interracial CORE and SNCC volunteers survive mob bombings in Alabama to win the November 1961 federal ICC ban on segregated terminals.', dual_coding_prompt: 'Draw a highway route joining Washington, Anniston, and Jackson.' },
  {year: '1963', title: 'Birmingham, Washington & Bristol Victory', description: 'The Birmingham Children’s Crusade and 250,000-strong March on Washington push a federal bill, while the Bristol Bus Boycott wins on the very same day.', dual_coding_prompt: 'Sketch two transatlantic bus routes meeting under the date 28 August 1963.' },
  { year: '1964', title: 'Civil Rights Act & Freedom Summer', description: 'President Lyndon B. Johnson signs the Civil Rights Act outlawing public segregation and workplace bias while SNCC volunteers risk lives in Mississippi.', dual_coding_prompt: 'Draw an official Act scroll beside a Mississippi voter card.' },
  { year: '1965', title: 'Selma Bloody Sunday, Voting Rights Act & UK Law', description: 'Marchers beaten on Selma’s Edmund Pettus Bridge win the Voting Rights Act, months before Britain passes its first Race Relations Act.', dual_coding_prompt: 'Draw an arched bridge leading to a ballot box and UK statute book.' },
  { year: '1966–1968', title: 'Black Power, Fair Housing & Mexico City Salute', description: 'Malcolm X’s ideas, Black Power, the Panthers’ community programmes, the 1968 Fair Housing Act, and Mexico City’s Olympic salute mark a global turning point.', dual_coding_prompt: 'Sketch a raised gloved fist beside a city housing block.' },
];

const existingReadingPath = path.join(ROOT, 'data', 'literary_companions', 'us_civil_rights.json');
let existingGuidedReading = [];
if (fs.existsSync(existingReadingPath)) {
  try {
    const parsedReading = JSON.parse(fs.readFileSync(existingReadingPath, 'utf8'));
    if (Array.isArray(parsedReading)) existingGuidedReading = parsedReading;
  } catch (_) {}
}

const unitData = {
  id: 'us_civil_rights',
  title: 'US Civil Rights & Global Protest (1954–1968)',
  short_title: 'US Civil Rights & Protest',
  period: '1954–1968',
  enquiry: 'How did ordinary campaigners break segregation in the USA—and how far did their struggle reshape protest across the Atlantic?',
  description: 'A Year 9 Key Stage 3 depth enquiry tracing how grassroots courage, student sit-ins, legal battles, and Black Power dismantled Jim Crow laws—and inspired British campaigns from Bristol’s 1963 Bus Boycott to the 1968 Mexico City Olympics.',
  subtitle: 'Jim Crow, Non-Violence, Black Power & Transatlantic Protest (1954–1968)',
  cover_image: '/units/usa/assets/sources/rosa-parks-bus-1956.jpg',
  cover_image_position: 'center 25%',
  cover_caption: 'Rosa Parks seated near the front of an integrated Montgomery bus after the Supreme Court victory (December 1956, Public Domain).',
  homepage_background: '/units/usa/assets/sources/march-on-washington-crowd.jpg',
  is_ks3: true,
  keyStage: 'KS3',
  key_stage: 'KS3',
  yearGroup: 'Year 9',
  year_group: 'Year 9',
  category: 'Modern World & Transatlantic Rights',
  edition: 'Core KS3 Edition v2',
  prototype_ancient_polish: true,
  synopsis: 'Between 1954 and 1968, Black Americans dismantled written Jim Crow segregation through courtroom breakthroughs, 381-day boycotts, student sit-ins, Freedom Rides, and urban movements. Alongside Malcolm X and Black Power, those tactics echoed across the Atlantic in Britain’s 1963 Bristol Bus Boycott and global 1968 protest.',
  synopsis_tags: ['KS3 Year 9', '1954–1968', 'Civil Rights', 'Transatlantic Protest', 'Britain & Bristol 1963'],
  timeline,
  glossary: Array.from(glossaryMap.values()),
  quizzing_pack: true,
  key_individuals: builtLessons.flatMap((l) => l.key_individuals),
  teacher_guidance_overview: {
    curriculum_focus: 'Traces causal change from legal resistance (1954) to direct action (1960–1965), Black Power & northern reform (1965–1968), and British transatlantic connections (Bristol 1963, Race Relations Acts 1965/1968).',
    disciplinary_threads: 'Cause & consequence, evidential weight across visual/material sources, historical interpretations, and transatlantic similarity & difference.',
    non_specialist_summary: 'Each enquiry follows a 1-to-1 5-stage structure: read the five short blocks with Edge Neural audio, build 5-stage Cornell notes on the left workbook page, then complete the bespoke source or analytical task on the right page using the homework QR audio tours.',
  },
  ...(existingGuidedReading.length > 0 ? { guided_reading: existingGuidedReading } : {}),
  workbooks: {
    pupil: '/pdfs/us_civil_rights/us_civil_rights_pupil_workbook.pdf',
    markscheme: '/pdfs/us_civil_rights/us_civil_rights_workbook_markscheme.pdf',
    textbook: '/pdfs/us_civil_rights/us_civil_rights_textbook.pdf',
    retrieval: '/pdfs/us_civil_rights/us_civil_rights_retrieval_companion.pdf',
  },
  lessons: builtLessons,
};

// Write canonical JSON + JS wrapper + glossary + teacher guidance
fs.mkdirSync(path.join(ROOT, 'data', 'glossary'), { recursive: true });
fs.mkdirSync(path.join(ROOT, 'data', 'teacher_guidance'), { recursive: true });
fs.mkdirSync(path.join(ROOT, 'units', 'us_civil_rights'), { recursive: true });

fs.writeFileSync(path.join(ROOT, 'data', 'us_civil_rights.json'), JSON.stringify(unitData, null, 2) + '\n', 'utf8');
fs.writeFileSync(
  path.join(ROOT, 'units', 'us_civil_rights', 'data.js'),
  `window.UNIT_DATA = ${JSON.stringify(unitData, null, 2)};\n`,
  'utf8',
);

const glossaryJson = {
  unit_id: 'us_civil_rights',
  title: 'US Civil Rights & Global Protest (1954–1968) — Glossary',
  terms: unitData.glossary,
};
fs.writeFileSync(path.join(ROOT, 'data', 'glossary', 'us_civil_rights.json'), JSON.stringify(glossaryJson, null, 2) + '\n', 'utf8');

const guidanceJson = {
  unit_id: 'us_civil_rights',
  title: unitData.title,
  key_stage: 'KS3 (Year 9)',
  overview: unitData.teacher_guidance_overview,
  lessons: builtLessons.map((l) => ({
    id: l.id,
    num: l.num,
    title: l.title,
    dates: l.dates,
    enquiry: l.enquiry,
    teacher_notes: l.teacher_notes,
  })),
};
fs.writeFileSync(path.join(ROOT, 'data', 'teacher_guidance', 'us_civil_rights.json'), JSON.stringify(guidanceJson, null, 2) + '\n', 'utf8');

console.log(`✅ Built us_civil_rights: ${builtLessons.length} enquiries, ${unitData.glossary.length} glossary terms, 0 duplicate/missing images.`);
