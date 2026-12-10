'use strict';

/**
 * scripts/build_russia_soviet_union_unit.cjs
 *
 * Compiles Lessons 1–16 across KT1–KT4 into:
 *   - data/russia_soviet_union.json
 *   - public/data/russia_soviet_union.json
 *   - units/russia_soviet_union/data.js (window.UNIT_DATA)
 *
 * Modeled on Edexcel Paper 3 (weimar_nazi_germany.json) and GCSE Master schema.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.join(__dirname, '..');
const sectionBSuite = require('./components/russia_section_b_data.cjs');
const SPEC_JSON = require('../public/data/specifications/paper3_30_russia_soviet_union.json');
const kt1 = require('./russia_soviet_union_data_kt1.cjs');
const kt2 = require('./russia_soviet_union_data_kt2.cjs');
const kt3 = require('./russia_soviet_union_data_kt3.cjs');
const kt4 = require('./russia_soviet_union_data_kt4.cjs');

const ALL_RAW = [...kt1, ...kt2, ...kt3, ...kt4];

function canonicalId(ktNum, num) {
  const sub = ((num - 1) % 4) + 1;
  return `lesson_${ktNum}_${sub}`;
}

function stripTags(html) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function proseHash(bodyHtml) {
  const clean = String(bodyHtml || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return crypto
    .createHash('sha1')
    .update(clean, 'utf8')
    .digest('hex')
    .slice(0, 10);
}

function firstPhrase(str, maxLen = 85) {
  const clean = stripTags(str);
  if (clean.length <= maxLen) return clean;
  return clean.slice(0, maxLen - 1).replace(/\s+\S*$/, '') + '…';
}

function makeInferenceModel(rawQuestion, tierL2, tierL1) {
  return `<p><strong>Level 2 Developed Inference:</strong> ${tierL2}</p><p><strong>Level 1 Simple Point:</strong> ${tierL1}</p>`;
}

function makeExplainModel(tierL4, tierL2, stimulus) {
  return `<p><strong>Level 4 Analytical Essay (12/12):</strong> ${tierL4}</p><p><strong>Level 2 Narrative Contrast:</strong> ${tierL2}</p><p><em>Stimulus coverage:</em> ${(stimulus || []).join(' • ')} — plus wide own knowledge across 1917–41.</p>`;
}

function buildLesson(raw) {
  const cid = canonicalId(raw.ktNum, raw.num);
  const subIdx = ((raw.num - 1) % 4) + 1;

  // 1-to-1 narrative_blocks <-> workbook_stages <-> causal_domino_spine
  const narrative_blocks = raw.stages.map((st, idx) => {
    const bodyHtml = st.paragraphs.map((p) => `<p class="prose-p">${p}</p>`).join('\n\n');
    const block = {
      act: idx + 1,
      title: st.title,
      text: bodyHtml,
    };
    if (st.image) {
      block.image = st.image;
      block.image_alt = st.image_alt || st.caption;
      block.caption = st.caption;
    }
    if (st.concept_widget) {
      block.concept_widget = st.concept_widget;
    }
    return block;
  });

  const workbook_stages = raw.stages.map((st, idx) => {
    const bulletItems = String(st.desc || '')
      .split('•')
      .map((s) => s.trim())
      .filter(Boolean);
    const pStart = (raw.num - 1) * 2 + 1;
    // Wait: inside each lesson paragraphs are numbered [lessonNum.1]..[lessonNum.10]
    const stageParaStart = idx * 2 + 1;
    const stageParaEnd = idx * 2 + 2;
    const words = bulletItems.slice(0, 3).map((term) => ({ term, type: 'key_term' }));
    return {
      step: idx + 1,
      date: st.date,
      para_ref: `[${raw.num}.${stageParaStart}–${raw.num}.${stageParaEnd}]`,
      title: st.title,
      dates: st.date,
      heading: st.question,
      question: st.question,
      questionHeading: st.question,
      focus_clue: st.question,
      bullets: bulletItems.slice(0, 4),
      words,
      model_sentence: st.level_4,
      level_4: st.level_4,
      prose_hash: proseHash(narrative_blocks[idx].text),
    };
  });

  const causal_domino_spine = {
    enquiry: raw.enquiry,
    stages: raw.stages.map((st, idx) => ({
      stage: idx + 1,
      date: st.date,
      title: st.title,
      tag: st.tag,
      actor: st.actor,
      trigger: st.trigger,
      desc: st.desc,
      connective: st.connective,
      question: st.question,
    })),
  };

  const timeline_anchor = raw.stages.map((st, idx) => ({
    date: st.date,
    title: st.title,
    desc: st.level_4,
    para_ref: `[${raw.num}.${idx * 2 + 1}–${raw.num}.${idx * 2 + 2}]`,
  }));

  const sources = (raw.sources || []).map((s, idx) => {
    const sourceObj = {
      id: `russia_${cid}_source_${String(s.letter || String.fromCharCode(65 + idx)).toLowerCase()}`,
      letter: s.letter,
      title: `Source ${s.letter}: ${s.title}`,
      type: s.image ? 'visual' : 'text',
      source_category: s.type,
      provenance: s.provenance,
      citation: s.provenance,
      context: s.context,
      source_context: s.context,
      question_badge: s.question_badge,
      question_type: s.question_badge,
      question: s.question,
      model_answer: s.model_answer,
      teacher_notes: {
        source_context: `${s.context.replace(/Class Discussion:.*$/, '').trim()} Hinge Question: ${s.discussion_prompt}`,
        hinge_question: s.discussion_prompt,
      },
    };
    if (s.image) {
      sourceObj.src = s.image;
      sourceObj.image = s.image;
      sourceObj.source = s.image;
      sourceObj.caption = s.caption;
      sourceObj.desc = s.image_alt || s.caption;
    } else if (s.quote) {
      sourceObj.content = s.quote;
      sourceObj.quote = s.quote;
      sourceObj.text = s.quote;
    }
    return sourceObj;
  });

  const flashcards = (raw.vocab || []).map((v, i) => ({
    id: `russia_${cid}_fc_${i + 1}`,
    front: v.term,
    back: v.definition,
    term: v.term,
    definition: v.definition,
  }));

  const quiz = (raw.quiz || []).map((q, i) => {
    const opts = Array.isArray(q.options) ? q.options : [];
    const ansIdx =
      typeof q.a === 'number'
        ? q.a
        : typeof q.correct_index === 'number'
          ? q.correct_index
          : Math.max(0, opts.indexOf(q.answer || q.a));
    const ansText = opts[ansIdx] !== undefined ? String(opts[ansIdx]) : String(q.answer || q.a || '');
    return {
      id: `russia_${cid}_q_${i + 1}`,
      stage: q.stage,
      q: q.q,
      question: q.q,
      options: opts,
      answer: ansText,
      a: ansText,
      explanation: q.explanation,
    };
  });

  const q1 = raw.exam_practice.q1_inference;
  const q2 = raw.exam_practice.q2_explain;
  const ktKey = `KT${raw.ktNum}`;
  const secB = sectionBSuite[ktKey];

  const exam_practice = {
    title: 'Edexcel GCSE (9–1) Paper 3 Exam Practice',
    tariff: 'Section A (4 marks & 12 marks) + Section B Interpretations Suite',
    section_b_key: ktKey,
    questions: [
      {
        tariff: '4 marks',
        type: '4-mark',
        marks: 4,
        source_letter: q1.source_letter,
        question: `${q1.question} [4 marks]`,
        model: makeInferenceModel(q1.question, q1.tier_l2, q1.tier_l1),
        scaffolding: {
          acronym: 'Source Inference: Two Supported Deductions (5 mins)',
          button_label: 'Sentence Starters',
          sentence_starters: [
            `One thing I can infer from Source ${q1.source_letter} is that…`,
            `Details in Source ${q1.source_letter} that show this are…`,
            `A second thing I can infer from Source ${q1.source_letter} is…`,
          ],
        },
      },
      {
        tariff: '12 marks',
        type: '12-mark',
        marks: 12,
        question: `${q2.question} [12 marks]`,
        stimulus: q2.stimulus,
        bullet_points: q2.stimulus,
        model: makeExplainModel(q2.tier_l4, q2.tier_l2, q2.stimulus),
        scaffolding: {
          acronym: 'P-E-L: Three Causal Factors (15 mins)',
          button_label: 'Structure Guide',
          sentence_starters: [
            `One key factor was ${q2.stimulus[0] || 'this development'}, because…`,
            `A second connected factor was ${q2.stimulus[1] || 'another trigger'}, which led to…`,
            'This combined with wider developments beyond the stimulus points, namely…',
          ],
        },
      },
    ],
    section_b_link: secB
      ? {
          topic: secB.title,
          theme: secB.enquiryTopic,
          q3d_stem: secB.q3d.stem,
        }
      : null,
  };

  const stageNames = raw.stages.map((s) => s.title);
  const teacher_notes = {
    primer: `${raw.learning_objective} Core specification alignment: ${raw.specification_anchor}`,
    objectives: raw.stages.map((s, idx) => ({
      objective: s.question,
      primer: `Guide students through [${raw.num}.${idx * 2 + 1}–${raw.num}.${idx * 2 + 2}] (${s.date}). Key evidence: ${s.level_4}`,
      question: s.question,
    })),
    delivery_plan: {
      format: '2-Lesson Sequence (50 mins each)',
      lesson_1: {
        title: `Lesson 1: ${stageNames[0]} to ${stageNames[2]} (Stages 1–3) (50 mins)`,
        focus: `${stageNames[0]}, ${stageNames[1]} & ${stageNames[2]}`,
        phases: [
          {
            phase: 'Phase 1: Spaced Retrieval Starter (8 mins)',
            time: '8m',
            label: 'Spaced Retrieval Starter',
            activity: `Run the 3-question spaced Do Now checking prior Key Topics without pre-testing Lesson ${raw.num}. Cold-call two students for elaboration.`,
            instruction: `Display Do Now starter on board (${raw.num === 1 ? 12 : (raw.do_now?.items?.length || (Array.isArray(raw.do_now) ? raw.do_now.length : 10))} retrieval checks).`,
          },
          {
            phase: 'Phase 2: Narrative Exposition Stages 1–3 (18 mins)',
            time: '18m',
            label: 'Narrative Exposition',
            activity: `Teacher-led read-aloud of Blocks 1–3 with Layer 2 archival plates / stepper cards and explicit Tier-3 vocabulary check (${(raw.vocab || []).slice(0, 3).map((v) => v.term).join(', ')}).`,
            instruction: `Model highlighting causal links for Stages 1–3 on the Verso workbook spine.`,
          },
          {
            phase: 'Phase 3: Guided Source & Quick Check (14 mins)',
            time: '14m',
            label: 'Source Enquiry',
            activity: `Inspect Sources A–C in pairs and run Class Discussion prompts around provenance and inference.`,
            instruction: `Probe accuracy before releasing students into Recto workbook tasks 1–2.`,
          },
          {
            phase: 'Phase 4: Exit Check & Retrieval Bridge (10 mins)',
            time: '10m',
            label: 'Consolidation Check',
            activity: `Students draft concise Stage 1–3 Cornell answers on Recto lined section and self-check against Spotlight.`,
            instruction: `Check misconception gaps before Lesson 2.`,
          },
        ],
      },
      lesson_2: {
        title: `Lesson 2: ${stageNames[3]} & ${stageNames[4]} + Exam Practice (Stages 4–5) (50 mins)`,
        focus: `${stageNames[3]}, ${stageNames[4]} & Paper 3 Application`,
        phases: [
          {
            phase: 'Phase 1: Vocabulary & Chronology Recall (7 mins)',
            time: '7m',
            label: 'Vocab Cloze Recall',
            activity: `Rapid fill-in of lesson vocab cloze paragraph and verbal Stage 1–3 recap.`,
            instruction: `Check exact spelling of key specification terms.`,
          },
          {
            phase: 'Phase 2: Narrative Exposition Stages 4–5 (14 mins)',
            time: '14m',
            label: 'Concluding Narrative',
            activity: `Read Blocks 4–5 aloud, tracing how ${raw.stages[3].connective.toLowerCase()} culminates in ${raw.stages[4].title}.`,
            instruction: `Examine Sources D–E cross-referencing exercise.`,
          },
          {
            phase: 'Phase 3: Exam Application & Plenary Debate (22 mins)',
            time: '22m',
            label: 'Paper 3 Exam Task',
            activity: `Write timed Paper 3 Q1 (4m Inference) or planned Q2 (12m Explain Why) paragraph, then debate “${raw.standoff.title}”.`,
            instruction: `Circulate and annotate live WAGOLL paragraphs under visualiser.`,
          },
          {
            phase: 'Phase 4: 20-Question Mastery Quiz (7 mins)',
            time: '7m',
            label: 'Retrieval Quiz',
            activity: `Complete digital Retrieval Quiz / Flashcard Sprint and log target score inside Workbook Assessment Record.`,
            instruction: `Record misconception items for next lesson Do Now.`,
          },
        ],
      },
    },
  };

  // Visual Story Sheet (6-Card format matching sync_visual_story_sheets.cjs & word-lock audit)
  const KT_SHORT_LABELS = {
    1: 'Revolutions of 1917',
    2: 'Bolsheviks in Power',
    3: 'Stalin’s Dictatorship',
    4: 'Economy & Society',
  };
  const KT_FULL_TITLES = {
    1: 'Key Topic 1: The Revolutions of 1917',
    2: 'Key Topic 2: The Bolsheviks in Power, 1917–24',
    3: 'Key Topic 3: Stalin’s Rise & Dictatorship, 1924–41',
    4: 'Key Topic 4: Economic & Social Changes, 1924–41',
  };
  const specSection = SPEC_JSON.sections[raw.ktNum - 1];
  const specTopic = specSection && specSection.topics[subIdx - 1];
  const specVerdictPoints = specTopic ? specTopic.points.join(' • ') : raw.specification_anchor;

  const isLocalRasterImg = (p) => typeof p === 'string' && /^\/images\/russia_soviet_union\/.+\.(jpg|jpeg|png|webp)$/i.test(p);
  const candidateImages = [
    ...raw.stages.map((st) => st.image).filter(isLocalRasterImg),
    ...(raw.sources || []).map((s) => s.image).filter(isLocalRasterImg),
    raw.banner_image,
  ].filter(Boolean);
  const usedVssImgs = new Set();
  const pickVssImg = (preferred) => {
    if (isLocalRasterImg(preferred) && !usedVssImgs.has(preferred)) {
      usedVssImgs.add(preferred);
      return preferred;
    }
    const fresh = candidateImages.find((im) => isLocalRasterImg(im) && !usedVssImgs.has(im));
    const chosen = fresh || preferred || raw.banner_image;
    usedVssImgs.add(chosen);
    return chosen;
  };

  const stripTrailingStop = (s) =>
    String(s || '')
      .replace(/[\s,&–—:+-]+(?:in|of|to|on|at|by|for|with|and|or|the|a|an|over|under|from|into|before|after|his|her|their|its|as|&)+$/i, '')
      .replace(/[\s,&–—:+-]+$/g, '')
      .trim();

  const clampHeading = (txt) => {
    let clean = stripTags(txt)
      .replace(/\s+in\s+the\s+First\s+World\s+War$/i, ' in WWI')
      .replace(/\bGrowing\s+/i, '')
      .replace(/\band\b/gi, '&')
      .replace(/^The\s+/i, '')
      .trim();
    if (clean.length <= 36) return clean;
    clean = clean.slice(0, 36).replace(/\s+\S*$/, '').trim();
    return stripTrailingStop(clean);
  };

  const shortCell = (s, max = 14) => {
    const clean = stripTags(s || '').replace(/\band\b/gi, '&').replace(/\s+/g, ' ').trim();
    if (clean.length <= max) return stripTrailingStop(clean) || clean;
    const cut = stripTrailingStop(clean.slice(0, max).replace(/\s+\S*$/, '').trim());
    return cut.length >= 4 ? cut : clean.slice(0, max - 1).trim() + '…';
  };

  const splitTwoLines = (s, max = 14) => {
    const words = stripTags(s || '')
      .replace(/^(?:The|How|Why|Inside)\s+/i, '')
      .replace(/\band\b/gi, '&')
      .split(/\s+/)
      .filter(Boolean);
    let l1 = '';
    let i = 0;
    while (i < words.length && (l1 ? `${l1} ${words[i]}` : words[i]).length <= max) {
      l1 = l1 ? `${l1} ${words[i]}` : words[i];
      i++;
    }
    if (!l1 && words[0]) {
      l1 = words[0].slice(0, max - 1) + '…';
      i = 1;
    }
    const rest = words.slice(i).join(' ');
    const l2 = shortCell(rest, max);
    return [stripTrailingStop(l1) || l1, l2];
  };

  const buildFlowSvgFromStage = (st) => {
    const cw = st.concept_widget;
    if (cw && Array.isArray(cw.steps) && cw.steps.length >= 3) {
      return {
        type: 'flow',
        kicker: shortCell(`${st.date} • ${cw.eyebrow || st.title}`, 40).toUpperCase(),
        steps: cw.steps.slice(0, 3).map((step, i) => {
          const [sub1, sub2] = splitTwoLines(step.heading || '', 14);
          return {
            label: shortCell(step.kicker || `Step ${i + 1}`, 13),
            sub1,
            sub2,
            fill: i === 2 ? '#eff6ff' : '#ffffff',
            stroke: i === 2 ? '#1d4ed8' : '#94a3b8',
          };
        }),
      };
    }
    const bullets = String(st.desc || '').split('•').map((x) => x.trim()).filter(Boolean);
    return {
      type: 'flow',
      kicker: shortCell(`${st.date} • ${st.title}`, 40).toUpperCase(),
      steps: [0, 1, 2].map((i) => {
        const b = bullets[i] || st.actor || `Factor ${i + 1}`;
        const [l1, l2] = splitTwoLines(b, 13);
        return {
          label: l1,
          sub1: l2 || shortCell(st.date, 14),
          sub2: '',
          fill: i === 2 ? '#eff6ff' : '#ffffff',
          stroke: i === 2 ? '#1d4ed8' : '#94a3b8',
        };
      }),
    };
  };

  const buildOutcomeBalanceSvg = () => {
    const so = raw.standoff;
    if (so && so.side_a && so.side_b) {
      const mapItems = (pts) =>
        (pts || []).slice(0, 2).map((pt) => {
          const w = stripTags(pt).split(/\s+/);
          return {
            title: shortCell(w.slice(0, 3).join(' '), 20),
            sub: shortCell(w.slice(3, 7).join(' '), 24),
          };
        });
      return {
        type: 'balance',
        leftHeader: shortCell(so.side_a.label, 22).toUpperCase(),
        leftItems: mapItems(so.side_a.points),
        rightHeader: shortCell(so.side_b.label, 22).toUpperCase(),
        rightItems: mapItems(so.side_b.points),
      };
    }
    return null;
  };

  const buildOutcomeHtml = () => {
    let base = stripTags((raw.stages[4] && raw.stages[4].level_4) || raw.learning_objective);
    const terms = [
      ...(raw.vocab || []).map((v) => v.term),
      ...String((raw.stages[4] && raw.stages[4].desc) || '')
        .split('•')
        .map((s) => s.trim()),
    ].filter((t) => t && t.length >= 4);
    let boldCount = 0;
    for (const term of terms) {
      if (boldCount >= 2) break;
      const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = new RegExp(`\\b(${escaped})\\b`, 'i');
      if (re.test(base)) {
        base = base.replace(re, '<strong>$1</strong>');
        boldCount++;
      }
    }
    return base;
  };

  const outcomeSvg = buildOutcomeBalanceSvg();

  const vssCards = [
    ...raw.stages.map((st, idx) => {
      const useSvg = Boolean(st.concept_widget) || !isLocalRasterImg(st.image);
      const cardObj = {
        card: idx + 1,
        stage: idx + 1,
        badge: `Stage ${idx + 1}`,
        date: st.date,
        heading: clampHeading(st.title),
        title: st.title,
        stat: st.vss_stat,
        html: st.vss_html,
        spoken: stripTags(st.vss_html),
        img: pickVssImg(st.image),
        mode: useSvg ? 'caviglioli_svg' : 'landscape',
        paired_prose_hash: proseHash(narrative_blocks[idx].text),
      };
      if (useSvg) {
        cardObj.svgConfig = buildFlowSvgFromStage(st);
      }
      return cardObj;
    }),
    {
      card: 6,
      stage: 6,
      badge: '⚡ Outcome',
      isOutcome: true,
      date: raw.datesBadge,
      heading: 'Enquiry Verdict & Turning Point',
      title: 'Enquiry Verdict & Turning Point',
      stat: raw.prefix,
      html: buildOutcomeHtml(),
      spoken: `${specVerdictPoints}. ${(raw.stages[4] && raw.stages[4].level_4) || ''}`,
      img: pickVssImg(raw.banner_image),
      mode: outcomeSvg ? 'caviglioli_svg' : 'landscape',
      ...(outcomeSvg ? { svgConfig: outcomeSvg } : {}),
    },
  ];

  const bigStoryOneSentence = stripTags(raw.learning_objective || '')
    .replace(/^(?:Analyse|Explain|Evaluate|Assess|Trace|Examine)\s+(?:how|why)\s+/i, '')
    .replace(/^./, (c) => c.toUpperCase());

  const numStr = String(raw.num).padStart(2, '0');
  const visual_story_sheet = {
    num: numStr,
    slug: `russia_l${numStr}_visual_story_sheet`,
    ktBadge: `Key Topic ${raw.ktNum}.${subIdx} • ${KT_SHORT_LABELS[raw.ktNum] || 'Russia 1917–41'}`,
    datesBadge: raw.datesBadge,
    thumbUrl: raw.banner_image,
    badge: `ENQUIRY ${raw.num} • ${raw.prefix}`,
    title: raw.title,
    spokenTitle: raw.title,
    topicLabel: raw.topicLabel,
    subtitle: raw.enquiry,
    hook: raw.learning_objective,
    takeaway: bigStoryOneSentence || stripTags((raw.stages[4] && raw.stages[4].level_4) || ''),
    spokenTakeaway: `${specVerdictPoints}. ${(raw.stages[4] && raw.stages[4].level_4) || ''}`,
    bridges: raw.bridges,
    vocab: (raw.vocab || []).map((v) => ({ term: v.term, def: v.definition })),
    cards: vssCards,
    footer_summary: raw.specification_anchor,
  };

  return {
    id: cid,
    legacy_id: raw.id,
    num: raw.num,
    ktNum: raw.ktNum,
    key_topic_title: KT_FULL_TITLES[raw.ktNum],
    prefix: raw.prefix,
    topicLabel: raw.topicLabel,
    dates: raw.datesBadge,
    title: raw.title,
    enquiry: raw.enquiry,
    thematic_strand: raw.thematic_strand,
    specification_anchor: raw.specification_anchor,
    learning_objectives: [raw.learning_objective],
    hook_text: raw.learning_objective,
    prologue: `Enquiry ${raw.num} (${raw.datesBadge}): ${raw.enquiry}`,
    banner_image: raw.banner_image,
    banner: raw.banner_image,
    hero_image: raw.banner_image,
    card_image: raw.banner_image,
    banner_position: 'center 25%',
    banner_caption: raw.banner_caption,
    do_now:
      raw.num === 1
        ? {
            type: 'questions',
            title: 'Prior Knowledge Baseline',
            instructions: 'Answer these questions using your prior historical and civic knowledge before beginning this unit.',
            is_baseline: true,
            items: [
              {
                question: 'What system of government gives one hereditary ruler unlimited personal authority without elected legal limits?',
                answer: 'Absolute autocracy',
                explanation: 'In an absolute autocracy, the monarch rules without a binding parliament or constitution limiting royal decrees.',
              },
              {
                question: 'What term describes the elected Russian parliament reluctantly created after the 1905 Revolution?',
                answer: 'The State Duma',
                explanation: 'Established in 1906, the State Duma gave Russia a limited national legislature whose powers the monarchy still curtailed.',
              },
              {
                question: 'In what year did the First World War break out across Europe?',
                answer: '1914',
                explanation: 'Rival alliance commitments plunged the major European powers into industrial total war in August 1914.',
              },
              {
                question: 'Which three major powers formed the Triple Entente fighting against the Central Powers in 1914?',
                answer: 'Britain, France, and Russia',
                explanation: 'The Triple Entente linked Britain, France, and Russia against Germany, Austria-Hungary, and their allies.',
              },
              {
                question: 'Which two Central Powers fought against Russia along Europe’s Eastern Front in 1914–17?',
                answer: 'Germany and Austria-Hungary',
                explanation: 'German and Austro-Hungarian armies engaged Russian forces across hundreds of miles of eastern territory.',
              },
              {
                question: 'What social class made up the vast majority of the Russian Empire’s population before 1917?',
                answer: 'Rural peasants',
                explanation: 'Roughly four-fifths of the Russian Empire’s population lived in peasant villages working the land.',
              },
              {
                question: 'Which major Russian industrial city served as the imperial capital at the start of 1917?',
                answer: 'Petrograd (formerly St Petersburg)',
                explanation: 'St Petersburg was renamed Petrograd in 1914 to sound less German and remained the imperial capital until 1918.',
              },
              {
                question: 'What does rapid economic inflation do to wages and the buying power of paper money?',
                answer: 'Prices rise sharply and paper money buys far less',
                explanation: 'When governments print excessive money amid scarce goods, ordinary workers see real wages collapse.',
              },
              {
                question: 'What is the fundamental constitutional difference between a monarchy and a republic?',
                answer: 'A monarchy has a hereditary ruler; a republic has no monarch',
                explanation: 'Replacing an emperor with a republic removes hereditary succession in favour of non-monarchical government.',
              },
              {
                question: 'Who is the nineteenth-century German thinker whose ideas inspired European socialist and communist movements?',
                answer: 'Karl Marx',
                explanation: 'Karl Marx argued that industrial workers would eventually overthrow capitalist owners and establish collective ownership.',
              },
              {
                question: 'What is a dictatorship?',
                answer: 'Authoritarian rule by one leader or party without democratic opposition',
                explanation: 'Dictatorships concentrate coercive state power and abolish free competitive elections or independent courts.',
              },
              {
                question: 'What economic goal does rapid state-led industrialisation aim to achieve?',
                answer: 'Expanding heavy factories, transport, coal, iron, and steel output',
                explanation: 'Industrialisation shifts an agrarian country toward urban factory production, railways, and modern machinery.',
              },
            ],
          }
        : raw.do_now,
    vocab: raw.vocab,
    vocab_cloze_text: raw.vocab_cloze_text,
    flashcards,
    narrative_blocks,
    workbook_stages,
    causal_domino_spine,
    timeline_anchor,
    bridges: raw.bridges,
    sources,
    quiz,
    tasks: [
      {
        id: `${cid}_task_1`,
        title: 'Verso 5-Stage Chronological Spine',
        instruction: 'Complete the 5-stage causal table using paragraphs from Blocks 1–5.',
      },
      {
        id: `${cid}_task_2`,
        title: 'Recto Topic-Led Deep Thinking Task',
        instruction: `Answer all 5 Cornell Stage Questions and complete the Paper 3 written practice on ${raw.title}.`,
      },
    ],
    exam_practice,
    teacher_notes,
    visual_story_sheet,
    pair_share: raw.standoff
      ? {
          prompt: raw.standoff.title,
          side_a: raw.standoff.side_a,
          side_b: raw.standoff.side_b,
        }
      : null,
    utility_starters: (raw.sources || []).slice(0, 2).map((s) => ({
      source: `Source ${s.letter}`,
      prompt: s.question,
    })),
    gcse_task: {
      title: `Paper 3 Practice • ${raw.title}`,
      question: q2.question,
      marks: 12,
    },
    video: null,
    guided_reading: true,
    edition: 'GCSE Edexcel Paper 3 Option 30',
  };
}

const KEY_INDIVIDUALS = [
  {
    name: 'Tsar Nicholas II',
    role: 'Last Emperor of Russia (1894–1917)',
    image: '/images/russia_soviet_union/ki_nicholas_ii.jpg',
    bio: 'Autocratic ruler of the Russian Empire whose mishandling of the First World War, military defeats at Tannenberg, and leaving Empress Alexandra and Rasputin in charge of Petrograd shattered royal authority by February 1917.',
    significance: 'His abdication on 2 March 1917 ended 304 years of Romanov rule; he and his family were executed at Yekaterinburg in July 1918 during the Civil War.',
    achievements: [
      'Took personal Supreme Command at the front in August 1915, taking direct blame for defeats.',
      'Abdicated in Pskov on 2 March 1917 after Petrograd garrison regiments mutinied.',
      'Executed with Empress Alexandra and their five children by Ural Bolsheviks in July 1918.',
    ],
  },
  {
    name: 'Grigory Rasputin',
    role: 'Siberian Mystic & Royal Confidant',
    image: '/images/russia_soviet_union/ki_rasputin.jpg',
    bio: 'Siberian faith healer trusted deeply by Empress Alexandra because he seemed able to ease the haemophilia bleeding of young heir Alexei. His influence over wartime ministerial appointments fuelled wild court scandals.',
    significance: 'Although murdered by aristocrats in December 1916, rumours of his sway fatally damaged ordinary Russians’ respect for the Romanov monarchy before February 1917.',
    achievements: [
      'Gained unmatched access to Empress Alexandra during Tsar Nicholas II’s wartime absence.',
      'Supported repeated "ministerial leapfrogging" replacements of competent cabinet ministers.',
      'Murdered by Prince Felix Yusupov and conservative nobles in December 1916.',
    ],
  },
  {
    name: 'Alexander Kerensky',
    role: 'Prime Minister of the Provisional Government (1917)',
    image: '/images/russia_soviet_union/ki_kerensky.jpg',
    bio: 'Energetic socialist lawyer who bridged the Petrograd Soviet and the Provisional Government in 1917, serving as Justice Minister, War Minister and finally Prime Minister until overthrown in October.',
    significance: 'Launching the disastrous June Offensive and arming Bolshevik Red Guards during the August 1917 Kornilov Revolt fatally wrecked the Provisional Government.',
    achievements: [
      'Sole politician sitting inside both early Provisional Government and Petrograd Soviet in spring 1917.',
      'Gambled on the June 1917 offensive, resulting in 400,000 Russian casualties and mass mutiny.',
      'Fled Petrograd in October 1917, later spending decades teaching in Western exile.',
    ],
  },
  {
    name: 'Vladimir Lenin',
    role: 'Bolshevik Leader & Founder of Soviet Russia (1917–24)',
    image: '/images/russia_soviet_union/ki_lenin.jpg',
    bio: 'Marxist revolutionary theorist who returned from Swiss exile in April 1917 demanding "All Power to the Soviets" and "Peace, Bread and Land", directing October 1917 seizure of power and Soviet survival through Civil War.',
    significance: 'Created Sovnarkom, closed the Constituent Assembly, signed Brest-Litovsk, launched the Red Terror and War Communism, then retreated strategically into the 1921 New Economic Policy.',
    achievements: [
      'Wrote the April Theses turning Bolshevik strategy firmly against the Provisional Government.',
      'Persuaded reluctant comrades to accept the March 1918 Treaty of Brest-Litovsk to survive.',
      'Introduced the New Economic Policy (1921) and formed the USSR (1922) before his 1924 death.',
    ],
  },
  {
    name: 'Leon Trotsky',
    role: 'Chairman of the MRC & Red Army Commissar for War',
    image: '/images/russia_soviet_union/ki_trotsky.jpg',
    bio: 'Brilliant orator, organiser of the October 1917 Petrograd Military Revolutionary Committee, and War Commissar who moulded chaotic militias into a five-million-strong victorious Red Army.',
    significance: 'Despite engineering Red Civil War victory, his arrogance and late Bolshevik entry enabled Stalin’s coalition to expel him by 1927 and exile him in 1929.',
    achievements: [
      'Directed seizure of Petrograd bridges, telegraphs and Winter Palace during October 1917.',
      'Recruited 50,000 former tsarist officers under political commissars to win the 1918–20 Civil War.',
      'Led the doomed Left and United Oppositions against Stalin before his 1940 murder in Mexico.',
    ],
  },
  {
    name: 'General Lavr Kornilov',
    role: 'Supreme Commander of the Russian Army (Summer 1917)',
    image: '/images/russia_soviet_union/ki_kornilov.jpg',
    bio: 'Conservative front-line commander appointed by Kerensky in July 1917 to restore military order, whose August march toward Petrograd broke apart against railway strikes and Bolshevik agitators.',
    significance: 'The Kornilov Revolt forced Kerensky to release Bolshevik prisoners and distribute rifles to Red Guards, inadvertently arming the very force that toppled him in October.',
    achievements: [
      'Restored death penalty on front lines after the collapsed 1917 June Offensive.',
      'Ordered troops toward Petrograd in August 1917 in a confused bid to crush leftists.',
      'Killed fighting the Red Army in southern Russia in April 1918 as an early White leader.',
    ],
  },
  {
    name: 'Felix Dzerzhinsky',
    role: 'Founder & Chief of the Cheka Secret Police (1917–26)',
    image: '/images/russia_soviet_union/ki_dzerzhinsky.jpg',
    bio: 'Fanatical Polish-born revolutionary veteran of tsarist prisons appointed by Lenin in December 1917 to forge the All-Russian Extraordinary Commission (Cheka).',
    significance: 'Built the Soviet political policing apparatus that directed the 1918–21 Red Terror, Grain Requisition detachments and early political prison camps.',
    achievements: [
      'Established Cheka headquarters at Lubyanka without judicial restraint from December 1917.',
      'Oversaw mass hostage arrests and summary shootings during the post-1918 Red Terror.',
      'Enforced ruthless Civil War grain collection and transport recovery.',
    ],
  },
  {
    name: 'Aleksandra Kollontai',
    role: 'Bolshevik Feminist & Zhenotdel Co-Founder',
    image: '/images/russia_soviet_union/ki_kollontai.jpg',
    bio: 'Leading female Bolshevik revolutionary, first Commissar for Social Welfare in Sovnarkom, and co-founder of Zhenotdel advocating collective childcare, legal equality and women’s empowerment.',
    significance: 'Helped craft progressive 1918–20 Soviet marriage, divorce and abortion reforms before Stalin side-lined her overseas diplomacy as ambassador.',
    achievements: [
      'Served in Lenin’s first 1917 Sovnarkom cabinet—one of the world’s earliest female ministers.',
      'Co-founded Zhenotdel in 1919 to run adult literacy drives and female Soviet representation.',
      'Survived the Great Purges while posted abroad in Norway and Sweden.',
    ],
  },
  {
    name: 'Joseph Stalin',
    role: 'General Secretary & Supreme Dictator of the USSR (1924–41+)',
    image: '/images/russia_soviet_union/ki_stalin.jpg',
    bio: 'Patient Georgian revolutionary dismissed early as a dull administrator who used his post as Party General Secretary to defeat Trotsky, Zinoviev, Kamenev and Bukharin by 1929 and construct a totalitarian command state.',
    significance: 'Unleashed forced collectivisation, the 1932–33 Ukrainian Famine, three Five-Year Plans, the NKVD Great Terror, the 1936 Constitution and ethnic deportations.',
    achievements: [
      'Suppressed Lenin’s Testament and harnessed Socialism in One Country to triumph by 1929.',
      'Directed rapid Five-Year Plan heavy industrialisation alongside brutal Gulag camps.',
      'Eliminated Old Bolsheviks and 35,000 armed forces officers in 1936–38 purges.',
    ],
  },
  {
    name: 'Nikolai Bukharin',
    role: 'Editor of Pravda & Leader of the Right Opposition',
    image: '/images/russia_soviet_union/ki_bukharin.jpg',
    bio: 'Widely popular Bolshevik economist whom Lenin praised as "the favourite of the Party", famous for defending the New Economic Policy’s gradual deal with peasants before 1928.',
    significance: 'Allied briefly with Stalin to oust Trotsky, then lost to Stalin’s left turn in 1928–29; ironically helped draft the 1936 Constitution before being executed after the 1938 Show Trial.',
    achievements: [
      'Championed gradual socialist recovery under the 1921–28 New Economic Policy.',
      'Warned privately in 1928 that unprincipled Stalin "will strangle us all".',
      'Faced execution in March 1938 after the final public Moscow Show Trial.',
    ],
  },
  {
    name: 'Sergei Kirov',
    role: 'Popular Leningrad Communist Boss (Assassinated Dec 1934)',
    image: '/images/russia_soviet_union/ki_kirov.jpg',
    bio: 'Charismatic Russian Party leader heading Leningrad who favoured easing harsh rural and worker targets after the First Five-Year Plan.',
    significance: 'Received more approving ballots than Stalin at the 1934 Congress; his suspicious murder on 1 December 1934 served as Stalin’s immediate pretext for launching the Great Terror.',
    achievements: [
      'Won strong moderate delegate popularity at the 1934 Seventeenth Party Congress.',
      'Assassinated inside Smolny Institute on 1 December 1934.',
      'His death triggered emergency decrees removing arrest and appeal safeguards.',
    ],
  },
  {
    name: 'Nikolai Yezhov',
    role: 'Head of the NKVD During the Height of the Purges (1936–38)',
    image: '/images/russia_soviet_union/ki_yezhov.jpg',
    bio: 'Loyal Stalinist appointed NKVD People’s Commissar in September 1936 to intensify arrests, torture and mass regional shooting quotas across the USSR.',
    significance: 'Gave his name to the bloodiest peak of the Great Terror ("Yezhovshchina") before Stalin blamed him for "excesses", dismissed him in late 1938, shot him in 1940 and airbrushed him from photos.',
    achievements: [
      'Issued NKVD Order 00447 establishing fixed execution and Gulag quotas nationwide.',
      'Directed Show Trials and sweeping armed forces purges in 1937–38.',
      'Executed secretly in 1940 and erased cleanly from official Soviet history.',
    ],
  },
  {
    name: 'Alexei Stakhanov',
    role: 'Donbas Coal Miner & Icon of Socialist Competition (1935)',
    image: '/images/russia_soviet_union/ki_stakhanov.jpg',
    bio: 'Ordinary Donbas coal miner whose carefully prepared 102-tonne coal shift in August 1935 was turned by Stalin into an international symbol of superhuman Five-Year Plan effort.',
    significance: 'Inspired the Stakhanovite Movement—boosting production records and privileged bonuses for top shock workers while raising stressful targets across factories.',
    achievements: [
      'Hacked 102 tonnes of coal in one six-hour shift on 30–31 August 1935 with helper teams.',
      'Awarded Order of Lenin, bonus wages and Moscow accommodation.',
      'Triggered shopfloor backlash as baseline worker norms climbed up to 30%.',
    ],
  },
  {
    name: 'Anna Akhmatova & Everyday Cultural Witnesses',
    role: 'Poet, Mother & Witness to the Yezhov Terror (1930s)',
    image: null,
    monogram: 'AA',
    accent: '#7f1d1d',
    bio: 'Renowned Russian poet banned for years under socialist realism whose husband was executed and son Lev arrested repeatedly, standing seventeen winter months inside Leningrad prison queues alongside ordinary mothers.',
    significance: 'Her hidden verse Requiem gave voice to silent millions queued outside NKVD gates whose suffering was censored out of Soviet newspapers and the 1938 Short Course.',
    achievements: [
      'Memorised Requiem orally with trusted friends to survive NKVD flat searches.',
      'Recorded ordinary families’ resilience behind Stalin’s official propaganda facade.',
      'Represents silenced grassroots mothers, villagers and artists excluded from Kremlin power.',
    ],
  },
];

function buildUnit() {
  const lessons = ALL_RAW.map(buildLesson);

  const glossaryMap = new Map();
  for (const l of lessons) {
    for (const v of l.vocab) {
      if (!glossaryMap.has(v.term.toLowerCase())) {
        glossaryMap.set(v.term.toLowerCase(), {
          term: v.term,
          definition: v.definition,
          lesson: l.id,
          key_topic: `Key Topic ${l.ktNum}`,
        });
      }
    }
  }

  const workbooks = [
    {
      id: 'KT1',
      title: 'Key Topic 1: The Revolutions of 1917',
      dates: '1917',
      image: '/images/russia_soviet_union/cover_kt1_1917_revolution.jpg',
      prefix: 'lesson_1_',
      enquiry: 'Why did two revolutions shatter tsarist and democratic rule in Russia in 1917?',
    },
    {
      id: 'KT2',
      title: 'Key Topic 2: The Bolsheviks in Power, 1917–24',
      dates: '1917–24',
      image: '/images/russia_soviet_union/cover_kt2_bolsheviks_1917_24.jpg',
      prefix: 'lesson_2_',
      enquiry: 'How did the Bolsheviks survive Civil War, terror and economic crisis by 1924?',
    },
    {
      id: 'KT3',
      title: 'Key Topic 3: Stalin in Power, 1924–41',
      dates: '1924–41',
      image: '/images/russia_soviet_union/cover_kt3_stalin_dictatorship.jpg',
      prefix: 'lesson_3_',
      enquiry: 'How did Joseph Stalin gain and enforce total totalitarian control over the USSR?',
    },
    {
      id: 'KT4',
      title: 'Key Topic 4: Economy and Society, 1924–41',
      dates: '1924–41',
      image: '/images/russia_soviet_union/cover_kt4_economy_society.jpg',
      prefix: 'lesson_4_',
      enquiry: 'How far did Five-Year Plans and collectivisation transform Soviet society?',
    },
  ];

  const mock_exams = [
    ['russia_soviet_union_mock_a', 'Paper 3 Option 30 Mock Paper A: The 1917 Revolutions & Bolshevik Seizure of Power'],
    ['russia_soviet_union_mock_b', 'Paper 3 Option 30 Mock Paper B: Brest-Litovsk, Civil War & Economic Shift (1917–24)'],
    ['russia_soviet_union_mock_c', 'Paper 3 Option 30 Mock Paper C: Stalin’s Rise & The Great Terror (1924–41)'],
    ['russia_soviet_union_mock_radar', 'Paper 3 Option 30 Radar Mock Paper: Collectivisation, Five-Year Plans & Daily Life (1924–41)'],
  ].map(([id, title]) => ({
    id,
    title,
    url: `/units/russia_soviet_union/${id}.html`,
    question_booklet_url: `/units/russia_soviet_union/${id}_question_booklet.html`,
    sources_booklet_url: `/units/russia_soviet_union/${id}_sources_booklet.html`,
    paper_pdf_url: `/pdfs/mocks/russia_soviet_union/${id}.pdf`,
    has_mark_scheme: true,
    mark_scheme_url: `/units/russia_soviet_union/${id}_mark_scheme.html`,
    mark_scheme_pdf_url: `/pdfs/mocks/russia_soviet_union/${id}_mark_scheme.pdf`,
    paper_reference: '1HI0/30 (Paper 3)',
    total_marks: 52,
    time_minutes: 80,
    spag_marks: 4,
  }));

  const geographical_locations = [
    { name: 'Petrograd (St Petersburg / Leningrad)', significance: 'Imperial capital where both 1917 revolutions and 1921 strikes erupted.' },
    { name: 'Moscow (Kremlin & Metro)', significance: 'New Soviet capital from March 1918 housing Sovnarkom, Politburo and Lubyanka NKVD headquarters.' },
    { name: 'Kronstadt', significance: 'Baltic island fortress whose March 1921 naval mutiny pushed Lenin toward the NEP.' },
    { name: 'Brest-Litovsk', significance: 'Border fortress where Russia ceded vast western provinces to Germany in March 1918.' },
    { name: 'Yekaterinburg', significance: 'Ural industrial town where Tsar Nicholas II and his family were executed in July 1918.' },
    { name: 'Ukraine (Kharkiv & Dnieproges)', significance: 'Soviet grain belt devastated by the 1932–33 Holodomor alongside the colossal Dnieproges dam.' },
    { name: 'Magnitogorsk', significance: 'Planned steel city behind the Urals built during the First Five-Year Plan.' },
    { name: 'Kolyma & Solovki (Gulag)', significance: 'Remote Arctic and Siberian NKVD forced-labour mining and prison zones.' },
  ];

  const payload = {
    id: 'russia_soviet_union',
    title: 'Russia and the Soviet Union, 1917–41',
    short_title: 'Russia & the Soviet Union',
    exam_board: 'Pearson Edexcel GCSE (9–1) History • Paper 3 Option 30 (1HI0/30)',
    specification_file: '/data/specifications/paper3_30_russia_soviet_union.json',
    edition: 'GCSE Paper 3 Modern Depth Study',
    keyStage: 'KS4',
    key_stage: 'gcse',
    yearGroup: 'Year 10–11',
    year_group: 'Year 10–11',
    category: 'GCSE Modern Depth Study (Paper 3)',
    enquiry_question: 'How did Russia transform from Tsarist autocracy through revolution and Civil War into Stalin’s Soviet dictatorship by 1941?',
    enquiry: 'From Two 1917 Revolutions to Totalitarian Dictatorship, Collectivisation & Five-Year Plans (1917–41)',
    desc: 'Complete 16-enquiry Edexcel 1HI0/30 course covering the 1917 Revolutions, Bolshevik consolidation, Stalin’s rise and Purges, Collectivisation, Five-Year Plans and everyday life.',
    homepage_background: '/images/russia_soviet_union/unit_cover_russia_wide.jpg',
    cover_caption: 'Revolutionary demonstrators carrying red banners across snowy Petrograd, 1917 (Public Domain).',
    workbooks,
    section_b_suites: sectionBSuite,
    lessons,
    key_individuals: KEY_INDIVIDUALS,
    mock_exams,
    geographical_locations,
    glossary: Array.from(glossaryMap.values()),
    teacher_guidance_overview: {
      model: '2-Lesson Sequence per Enquiry (16 Enquiries × 2 = 32 Teaching Lessons + 4 KT Section B Mock Clinics)',
      assessment_focus: 'Paper 3 (30% of GCSE): Q1 Inference (4m), Q2 Explain Why (12m), Q3a Utility (8m), Q3b–c Interpretations Difference & Why (4m + 4m), Q3d Evaluation (16m + 4 SPaG).',
      chronology_fence: 'Strictly aligned to Edexcel 1917–1941 period limits (no pre-1914 detail except brief background; no 1941–45 WWII battlefield narrative).',
    },
  };

  // Write canonical data files
  fs.mkdirSync(path.join(ROOT, 'public', 'data'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'units', 'russia_soviet_union'), { recursive: true });

  const jsonStr = JSON.stringify(payload, null, 2) + '\n';
  fs.writeFileSync(path.join(ROOT, 'data', 'russia_soviet_union.json'), jsonStr, 'utf8');
  fs.writeFileSync(path.join(ROOT, 'public', 'data', 'russia_soviet_union.json'), jsonStr, 'utf8');
  fs.writeFileSync(
    path.join(ROOT, 'units', 'russia_soviet_union', 'data.js'),
    `window.UNIT_DATA = ${JSON.stringify(payload, null, 2)};\n`,
    'utf8'
  );

  console.log(
    `✅ Compiled russia_soviet_union: ${lessons.length} lessons (${lessons.reduce((a, l) => a + l.narrative_blocks.length, 0)} narrative blocks, ${lessons.reduce((a, l) => a + l.sources.length, 0)} sources, ${lessons.reduce((a, l) => a + l.quiz.length, 0)} quiz items, ${KEY_INDIVIDUALS.length} key individuals).`
  );
}

buildUnit();
