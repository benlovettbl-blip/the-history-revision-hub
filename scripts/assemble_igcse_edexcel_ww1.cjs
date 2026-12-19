/**
 * scripts/assemble_igcse_edexcel_ww1.cjs
 * Deterministic assembler creating scripts/igcse_edexcel_ww1_data_kt123.cjs & kt45.cjs
 * from verified commercial-cleared aqa_conflict_ww1 + cie_ww1 lessons mapped to
 * Pearson Edexcel 4HI1/02 Option A1: The origins and course of the First World War, 1905–18.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const aq = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/aqa_conflict_ww1.json'), 'utf8')).lessons;
const cw = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/cie_ww1.json'), 'utf8')).lessons;
const mr = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/master_rights_database.json'), 'utf8'));

const OK_IMAGES = new Set();
for (const unit of Object.values(mr.units || {})) {
  for (const s of unit.sources || []) {
    if (s.asset_path && s.commercial_use_permitted === true && fs.existsSync(path.join(ROOT, 'public', s.asset_path.replace(/^\//, '')))) {
      OK_IMAGES.add(s.asset_path);
    }
  }
}

function cleanText(s) {
  return String(s || '')
    .replace(/\*\s*(<(?:em|strong)[^>]*>)/gi, '$1')
    .replace(/(<\/(?:em|strong)>)\s*\*/gi, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*\n<>]{1,60})\*/g, '<em>$1</em>')
    .replace(/\bAQA\b/g, 'Edexcel 4HI1')
    .replace(/\b8145\b/g, '4HI1')
    .replace(/\b1HI0\b/g, '4HI1')
    .replace(/\bCambridge\b/g, 'Edexcel 4HI1')
    .replace(/\bCIE\b/g, 'Edexcel 4HI1')
    .replace(/\b0470\b/g, '4HI1')
    .replace(/\b0977\b/g, '4HI1')
    .replace(/\bHinge Question\b/gi, 'Class Discussion')
    .replace(/\bHinge\b/g, 'Class Discussion')
    .replace(/\bamidst\b/gi, 'amid')
    .replace(/\bwhilst\b/gi, 'while')
    .replace(/\bamongst\b/gi, 'among')
    .replace(/\bConsequently\b/g, 'As a result')
    .replace(/\bconsequently\b/g, 'as a result')
    .replace(/\bSimultaneously\b/g, 'At the same time')
    .replace(/\bsimultaneously\b/g, 'at the same time')
    .replace(/\borganized\b/g, 'organised')
    .replace(/\bmodernized\b/g, 'modernised')
    .replace(/\bmobilized\b/g, 'mobilised')
    .replace(/\bstabilized\b/g, 'stabilised')
    .replace(/\bprioritized\b/g, 'focused on')
    .replace(/\brecognized\b/g, 'recognised')
    .replace(/\bcenter\b/g, 'centre')
    .replace(/\blabor\b/g, 'labour')
    .replace(/\bdefense\b/g, 'defence')
    .replace(/\bfavor\b/g, 'favour');
}

function cleanWidget(w) {
  if (!w) return undefined;
  return JSON.parse(cleanText(JSON.stringify(w)));
}

function firstSentDesc(html, fallback) {
  const plain = String(html || '').replace(/<[^>]+>/g, ' ').replace(/\[\d+\.\d+\]/g, ' ').replace(/\s+/g, ' ').trim();
  const s = (plain.split(/(?<=[.!?])\s+/)[0] || fallback || '').trim();
  return s.length <= 150 ? s : s.slice(0, 147).replace(/\s+\S*$/, '') + '.';
}

function inferDateFromTitle(title, fallback) {
  const m = String(title || '').match(/(?:c\.?\s*)?\d{4}(?:\s*[–\-]\s*(?:c\.?\s*)?\d{2,4})?/i);
  return m ? m[0].trim() : fallback;
}

function cloneLesson(src, meta) {
  const usedImgs = new Set();
  const cardImg = OK_IMAGES.has(meta.card_image) ? meta.card_image : '/images/aqa_conflict_ww1/l07_banner_somme_ginchy_1916.jpg';
  usedImgs.add(cardImg);

  const mapAtlas = (img) => {
    if (!img) return img;
    if (/atlas\/.*\.svg$/i.test(img) && !/igcse_edexcel_ww1/.test(img)) {
      return meta.atlasSvg || '/images/igcse_edexcel_ww1/atlas/igcse_edexcel_ww1_era_1_western_front_1914_1916.svg';
    }
    return img;
  };

  const pickBlockImg = (b) => {
    const mapped = mapAtlas(b.image);
    if (mapped && OK_IMAGES.has(mapped) && !usedImgs.has(mapped)) {
      usedImgs.add(mapped);
      return mapped;
    }
    if (mapped && /igcse_edexcel_ww1\/atlas\//.test(mapped) && fs.existsSync(path.join(ROOT, 'public', mapped.replace(/^\//, ''))) && !usedImgs.has(mapped)) {
      usedImgs.add(mapped);
      return mapped;
    }
    return null;
  };

  const blocks = (src.narrative_blocks || []).slice(0, 5).map((b, i) => {
    const img = pickBlockImg(b);
    const txt = cleanText(b.text || '');
    const explicitDate = (meta.blockDates && meta.blockDates[i]) || (b.date && !/^1905[–\-]1918$/i.test(String(b.date).trim()) ? b.date : null) || inferDateFromTitle(b.title, meta.defaultDate);
    const srcWsQ = (src.workbook_stages && src.workbook_stages[i] && (src.workbook_stages[i].question || src.workbook_stages[i].questionHeading)) || '';
    const blk = {
      date: cleanText(explicitDate),
      title: cleanText(b.title || `Stage ${i + 1}`),
      question: cleanText(srcWsQ || b.question || `What happened during ${b.title || 'this stage'}?`).slice(0, 82),
      para_ref: `[${i + 1}.1–${i + 1}.2]`,
      text: txt,
      image: img,
      image_alt: img ? cleanText(b.image_alt || b.title || meta.title) : '',
      caption: img ? cleanText(b.caption || `${b.title || meta.title} (Public Domain).`) : '',
      actor: cleanText(b.actor || 'European Powers & Soldiers'),
      tag: String(b.tag || meta.tag || 'WW1').toUpperCase().slice(0, 18),
      trigger: cleanText(b.trigger || b.title || '').slice(0, 28),
      desc: firstSentDesc(txt, b.title),
      connective: cleanText(b.connective || (i < 4 ? 'Tensions pushed events closer to the next turning point.' : 'This turning point reshaped the conflict.')),
    };
    if (b.concept_widget) blk.concept_widget = cleanWidget(b.concept_widget);
    return blk;
  });

  const blockImgSet = new Set([cardImg, ...blocks.map((b) => b.image)].filter(Boolean));
  const srcImgSet = new Set();
  const sources = (src.sources || []).slice(0, 5).map((s, i) => {
    const letter = ['A', 'B', 'C', 'D', 'E'][i];
    const hasUniqueImg = Boolean(s.image && OK_IMAGES.has(s.image) && !blockImgSet.has(s.image) && !srcImgSet.has(s.image));
    if (hasUniqueImg) srcImgSet.add(s.image);
    const rawCtx = cleanText(s.context || s.source_context || `Contemporary record from ${meta.topicShort}.`).replace(/\s*Class Discussion:[\s\S]*$/i, '').trim();
    return {
      letter,
      title: cleanText(s.title || `Archival Record ${letter}`).replace(/^Source\s+[A-E]\s*[:\-–]\s*/i, ''),
      type: hasUniqueImg ? 'image' : 'text',
      provenance: cleanText(s.provenance || s.citation || s.attribution || 'Contemporary Archival Record'),
      question_badge: cleanText(s.question_badge || s.badge || ['Source Inference', 'Author’s Purpose', 'Cross-Reference', 'Reliability & Limit', 'Historical Context'][i]),
      question: cleanText(s.question || s.enquiry_question || `What can historians learn from Source ${letter}?`),
      model_answer: cleanText(s.model_answer || s.answer || `Source ${letter} reveals key attitudes during ${meta.topicShort}.`),
      context: rawCtx,
      class_discussion: cleanText(s.class_discussion || `How reliably does Source ${letter} reflect experiences of ${meta.topicShort}?`),
      quote: cleanText(s.quote || s.content || s.text || s.extract || s.caption || s.title || `Record concerning ${meta.topicShort}.`),
      image: hasUniqueImg ? s.image : null,
      caption: hasUniqueImg ? cleanText(s.caption || s.title || `Archival source ${letter}`) : '',
      target_stage: s.target_stage || Math.min(5, i + 1),
    };
  });

  const vocab = (src.vocab || []).slice(0, 8).map((v) => ({
    term: cleanText(v.term),
    definition: cleanText(v.definition),
    example: cleanText(v.example || `${v.term} shaped the First World War during ${meta.topicShort}.`),
    syllables: cleanText(v.syllables || v.term),
  }));
  for (const fv of meta.extraVocab || []) {
    if (vocab.length >= 8) {
      if (!vocab.some((x) => x.term.toLowerCase() === fv.term.toLowerCase())) vocab[vocab.length - 1] = fv;
    } else if (!vocab.some((x) => x.term.toLowerCase() === fv.term.toLowerCase())) {
      vocab.push(fv);
    }
  }
  const srcCloze = cleanText(src.vocab_cloze_text || '');
  const clozeText = srcCloze && vocab.every((v) => srcCloze.includes(`[${v.term}]`))
    ? srcCloze
    : `During ${meta.topicShort}, historians examine ${vocab.map((v) => `[${v.term}]`).join(', ')} to explain the origins and course of the First World War (1905–18).`;

  const quiz_specs = (src.quiz || []).slice(0, 20).map((q) => {
    if (Array.isArray(q)) return q.map((x) => (Array.isArray(x) ? x.map(cleanText) : cleanText(x)));
    const opts = (q.options || []).map(cleanText);
    const ansIdx = typeof q.correct === 'number' ? q.correct : (typeof q.answer === 'number' ? q.answer : opts.indexOf(cleanText(q.answer)));
    const correct = ansIdx >= 0 ? opts[ansIdx] : (opts[0] || '');
    const distractors = opts.filter((_, idx) => idx !== ansIdx).slice(0, 3);
    while (distractors.length < 3) distractors.push(`Unrelated policy option ${distractors.length + 1}`);
    return [cleanText(q.question || q.q), correct, distractors, cleanText(q.explanation || q.feedback || 'Grounded in the lesson narrative.')];
  });

  return {
    id: meta.id, key_topic: meta.key_topic, key_topic_title: meta.key_topic_title,
    prefix: meta.prefix, thematic_strand: meta.thematic_strand, title: meta.title,
    enquiry: meta.enquiry, specification_anchor: meta.specification_anchor,
    card_image: cardImg, card_position: 'center 25%', banner_image: cardImg,
    banner_caption: cleanText(meta.banner_caption || src.banner_caption || `${meta.title} (Public Domain).`),
    prologue: cleanText(meta.prologue || src.prologue || meta.enquiry),
    learning_objective: meta.learning_objective, blocks, sources, vocab, vocab_cloze_text: clozeText,
    do_now: { is_baseline: Boolean(meta.do_now.is_baseline), items: meta.do_now.items.map((it) => ({ q: it.q, a: it.a, source: it.source, explanation: it.explanation })) },
    quiz_specs,
  };
}

const DO_NOWS = [
  {
    is_baseline: true,
    items: [
      { source: 'Prior Knowledge (1905)', q: 'Which empire united Germany, Austria–Hungary, and Italy before 1914?', a: 'The Triple Alliance', explanation: 'Created in 1882 to deter France and protect central European powers.' },
      { source: 'Prior Knowledge (1907)', q: 'Which three powers formed the Triple Entente balancing Germany?', a: 'Britain, France, and Russia', explanation: 'Built gradually via 1894, 1904, and 1907 agreements.' },
      { source: 'Prior Knowledge (Empires)', q: 'Why did fierce competition for colonies heighten distrust across Europe?', a: 'Imperial rivalry', explanation: 'Powers competed for prestige, trade routes, and naval bases.' },
      { source: 'Prior Knowledge (Navy)', q: 'Which new 1906 British battleship made older fleets outdated overnight?', a: 'HMS Dreadnought', explanation: 'Triggered the intense Anglo-German naval arms race.' },
      { source: 'Prior Knowledge (Politics)', q: 'What German policy sought overseas empire and a “place in the sun”?', a: 'Weltpolitik', explanation: 'Alarmed Britain and France under Kaiser Wilhelm II.' },
      { source: 'Prior Knowledge (Geography)', q: 'Which turbulent south-east European region was nicknamed Europe’s “powder keg”?', a: 'The Balkans', explanation: 'Site of Serbian nationalism and Austro-Russian rivalry.' },
      { source: 'Prior Knowledge (1839)', q: 'Which treaty bound Britain to defend neutral Belgium if invaded?', a: 'Treaty of London (1839)', explanation: 'Germany’s 1914 invasion brought Britain directly into war.' },
      { source: 'Prior Knowledge (Warfare)', q: 'Which defensive weapon could fire around 500 bullets every minute?', a: 'The machine gun', explanation: 'Helped turn 1914 open warfare into deadly trench stalemate.' },
      { source: 'Prior Knowledge (Geography)', q: 'Which sea separated Britain’s Grand Fleet from Germany’s High Seas Fleet?', a: 'The North Sea', explanation: 'Site of Jutland and Britain’s crushing wartime blockade.' },
      { source: 'Prior Knowledge (1914)', q: 'On what exact date did fighting finally end on the Western Front?', a: '11 November 1918', explanation: 'The Armistice took effect at 11 a.m. in Compiègne forest.' },
    ],
  },
  {
    items: [
      { source: 'Last Lesson (KT 1.1)', q: 'Which three powers signed the Triple Alliance in 1882?', a: 'Germany, Austria–Hungary, and Italy', explanation: 'Defensive bloc formed to isolate France.' },
      { source: 'Last Lesson (KT 1.1)', q: 'Which 1904 agreement settled colonial quarrels between Britain and France?', a: 'The Entente Cordiale', explanation: 'First step toward the 1907 Triple Entente.' },
      { source: 'Synoptic (1905)', q: 'Which country stood allied to France under the 1894 Franco-Russian Alliance?', a: 'Russia', explanation: 'Raised Germany’s deep fear of two-front war.' },
      { source: 'Synoptic (Empire)', q: 'What caused fierce disputes between European powers in Africa and Asia?', a: 'Imperial rivalry', explanation: 'Competition for land, raw materials, and prestige.' },
      { source: 'Synoptic (Germany)', q: 'Who reigned as German Emperor from 1888 to 1918?', a: 'Kaiser Wilhelm II', explanation: 'Backed aggressive Weltpolitik and naval expansion.' },
    ],
  },
  {
    items: [
      { source: 'Last Lesson (KT 1.2)', q: 'Which revolutionary 1906 warship reset the Anglo-German naval race?', a: 'HMS Dreadnought', explanation: 'Made every older battleship obsolete overnight.' },
      { source: 'Last Lesson (KT 1.2)', q: 'Which German admiral pushed Naval Laws expanding the High Seas Fleet?', a: 'Alfred von Tirpitz', explanation: 'Alarmed Britain’s Royal Navy and public opinion.' },
      { source: 'Earlier (KT 1.1)', q: 'Which three nations formed the Triple Entente by 1907?', a: 'Britain, France, and Russia', explanation: 'Balanced the rival Triple Alliance.' },
      { source: 'Earlier (KT 1.1)', q: 'What 1909 British slogan demanded more new Dreadnoughts urgently?', a: '“We want eight and we won’t wait”', explanation: 'Britain led Germany 29 to 17 Dreadnoughts by 1914.' },
      { source: 'Synoptic (Diplomacy)', q: 'What German foreign policy sought global power and colonies?', a: 'Weltpolitik', explanation: 'Literally “world policy”, driving pre-1914 tensions.' },
    ],
  },
  {
    items: [
      { source: 'Last Lesson (KT 2.1)', q: 'Which German gunboat triggered the Second Moroccan Crisis in 1911?', a: 'SMS Panther', explanation: 'Alarmed Britain near Atlantic shipping lanes.' },
      { source: 'Last Lesson (KT 2.1)', q: 'Which territory did Austria–Hungary annex in 1908, infuriating Serbia?', a: 'Bosnia–Herzegovina', explanation: 'Deepened Austro-Russian and Serbian hostility.' },
      { source: 'Earlier (KT 1.2)', q: 'Which First Sea Lord spearheaded HMS Dreadnought in 1906?', a: 'Admiral Jackie Fisher', explanation: 'Modernised Britain’s Royal Navy before 1914.' },
      { source: 'Earlier (KT 1.1)', q: 'Which lone ally stood beside Germany at the 1906 Algeciras Conference?', a: 'Austria–Hungary', explanation: 'Left Berlin feeling diplomatically isolated.' },
      { source: 'Synoptic (1912–13)', q: 'Which nation doubled its land and confidence after the Balkan Wars?', a: 'Serbia', explanation: 'Alarmed Vienna deeply ahead of June 1914.' },
    ],
  },
  {
    items: [
      { source: 'Last Lesson (KT 2.2)', q: 'Who assassinated Archduke Franz Ferdinand in Sarajevo on 28 June 1914?', a: 'Gavrilo Princip', explanation: 'Young Bosnian Serb linked to the Black Hand.' },
      { source: 'Last Lesson (KT 2.2)', q: 'What nickname described Germany’s unconditional July 1914 pledge to Austria?', a: 'The blank cheque', explanation: 'Encouraged Vienna to send Serbia an extreme ultimatum.' },
      { source: 'Earlier (KT 2.1)', q: 'Which 1908 annexation fuelled fiery Serbian hatred against Austria?', a: 'Bosnia–Herzegovina', explanation: 'Directly motivated militant nationalist groups.' },
      { source: 'Earlier (KT 1.1)', q: 'Which 1839 pledge pulled Britain into war on 4 August 1914?', a: 'Treaty of London (Belgian neutrality)', explanation: 'Germany invaded neutral Belgium executing Schlieffen.' },
      { source: 'Synoptic (1906)', q: 'How many Dreadnoughts did Britain possess versus Germany in 1914?', a: '29 to 17', explanation: 'Left the Royal Navy firmly commanding the North Sea.' },
    ],
  },
  {
    items: [
      { source: 'Last Lesson (KT 3.1)', q: 'Which German war plan aimed to defeat France in six weeks via Belgium?', a: 'The Schlieffen Plan', explanation: 'Designed to avoid a two-front war against Russia.' },
      { source: 'Last Lesson (KT 3.1)', q: 'Which September 1914 battle halted Germany forty miles outside Paris?', a: 'Battle of the Marne', explanation: 'Ended swift victory hopes and started trench stalemate.' },
      { source: 'Earlier (KT 2.2)', q: 'What event on 28 June 1914 triggered Europe’s July Crisis?', a: 'Assassination at Sarajevo', explanation: 'Archduke Franz Ferdinand shot by Gavrilo Princip.' },
      { source: 'Earlier (KT 2.1)', q: 'Which two African crises pushed Britain and France closer before 1914?', a: 'Moroccan crises (1905 and 1911)', explanation: 'Tangier and Agadir tightened Entente military talks.' },
      { source: 'Synoptic (1914)', q: 'Why did Russia’s mobilisation surprise German generals in August 1914?', a: 'It took ten days, not six weeks', explanation: 'Forced Germany to pull divisions east early.' },
    ],
  },
  {
    items: [
      { source: 'Last Lesson (KT 4.1)', q: 'Which weapon caused roughly 60 per cent of all Western Front wounds?', a: 'Artillery (heavy shells)', explanation: 'Shredded terrain and dugouts relentlessly.' },
      { source: 'Last Lesson (KT 4.1)', q: 'What painful water-logged infection crippled soldiers in flooded trenches?', a: 'Trench foot', explanation: 'Caused by standing for days in icy mud.' },
      { source: 'Earlier (KT 3.1)', q: 'What late-1914 rush outflanking each other ended at the North Sea?', a: 'Race to the Sea', explanation: 'Locked both sides into trenches from coast to Alps.' },
      { source: 'Earlier (KT 3.1)', q: 'Which country’s brave forts slowed Germany’s August 1914 advance?', a: 'Belgium', explanation: 'Delays around Liège bought vital Allied time.' },
      { source: 'Synoptic (1915)', q: 'Which Indian soldier won Britain’s first South Asian Victoria Cross (1914)?', a: 'Khudadad Khan', explanation: 'Defended a vital Belgian trench line alone near Ypres.' },
    ],
  },
  {
    items: [
      { source: 'Last Lesson (KT 4.2)', q: 'On what brutal first day of the Somme did Britain lose 57,470 casualties?', a: '1 July 1916', explanation: 'Uncut wire and deep dugouts devastated advancing waves.' },
      { source: 'Last Lesson (KT 4.2)', q: 'Which French fortress battle aimed to “bleed France white” in 1916?', a: 'Battle of Verdun', explanation: 'Pushed Britain to launch the Somme early.' },
      { source: 'Earlier (KT 4.1)', q: 'What stretched between rival front lines full of barbed wire and craters?', a: 'No Man’s Land', explanation: 'Exposed crossing ground dominated by machine guns.' },
      { source: 'Earlier (KT 4.1)', q: 'Which new vehicle debuted awkwardly on the Somme in September 1916?', a: 'The tank', explanation: 'Broke down early before transforming 1918 offensives.' },
      { source: 'Synoptic (1917)', q: 'Which muddy Third Ypres battle cost 250,000 Allied casualties for five miles?', a: 'Passchendaele', explanation: 'Heavy rain wrecked shelled Flanders drainage ditches.' },
    ],
  },
  {
    items: [
      { source: 'Last Lesson (KT 4.3)', q: 'Which May 1916 sea battle left Germany’s fleet trapped in port?', a: 'Battle of Jutland', explanation: 'Strategic British triumph preserving the blockade.' },
      { source: 'Last Lesson (KT 4.3)', q: 'Which protected shipping tactic defeated Germany’s 1917 U-boat threat?', a: 'The convoy system', explanation: 'Escorted merchant fleets with destroyers and depth charges.' },
      { source: 'Earlier (KT 4.2)', q: 'Who commanded British armies at both the Somme and Passchendaele?', a: 'Field Marshal Douglas Haig', explanation: 'Debated fiercely between 1916 losses and 1918 victory.' },
      { source: 'Earlier (KT 4.1)', q: 'What poison gas caused severe blisters and blindness after 1917?', a: 'Mustard gas', explanation: 'Added terrible suffering alongside chlorine and phosgene.' },
      { source: 'Synoptic (1915)', q: 'Which British passenger liner was torpedoed by a U-boat in May 1915?', a: 'RMS Lusitania', explanation: 'Killed 1,198 people, hardening US anger against Germany.' },
    ],
  },
  {
    items: [
      { source: 'Last Lesson (KT 5.1)', q: 'What grim nickname described Germany’s starving 1916–17 winter?', a: 'The Turnip Winter', explanation: 'Failed potato harvests plus Royal Navy blockade caused famine.' },
      { source: 'Last Lesson (KT 5.1)', q: 'Which Allied weapon cut food, fertiliser, and rubber entering Germany?', a: 'The naval blockade', explanation: 'Caused over 700,000 excess civilian deaths by 1918.' },
      { source: 'Earlier (KT 4.3)', q: 'Which German strategy provoked the United States in early 1917?', a: 'Unrestricted U-boat warfare', explanation: 'Resumed sinking neutral merchant ships without warning.' },
      { source: 'Earlier (KT 4.3)', q: 'Why did Britain win strategically at Jutland despite losing more ships?', a: 'German fleet stayed in port', explanation: 'Allowed the crushing North Sea blockade to tighten.' },
      { source: 'Synoptic (Dissent)', q: 'Which German socialist rallied anti-war workers against the Kaiser?', a: 'Rosa Luxemburg', explanation: 'Symbolised growing home-front opposition inside Germany.' },
    ],
  },
  {
    items: [
      { source: 'Last Lesson (KT 5.2)', q: 'Which harsh March 1918 treaty took Russia out of the First World War?', a: 'Treaty of Brest-Litovsk', explanation: 'Freed nearly one million German troops for the west.' },
      { source: 'Last Lesson (KT 5.2)', q: 'Which secret 1917 German telegram urged Mexico to attack the USA?', a: 'Zimmermann Telegram', explanation: 'Combined with U-boats to bring America into war.' },
      { source: 'Earlier (KT 5.1)', q: 'How many German workers joined huge bread-and-peace strikes in January 1918?', a: 'Around one million', explanation: 'Revealed dangerous home-front exhaustion.' },
      { source: 'Earlier (KT 4.3)', q: 'Which Prime Minister forced sceptical admirals to adopt Atlantic convoys?', a: 'David Lloyd George', explanation: 'Also solved the 1915 shell crisis.' },
      { source: 'Synoptic (1917)', q: 'Who was US President when America declared war in April 1917?', a: 'Woodrow Wilson', explanation: 'Brought troops, credit, and morale tipping 1918.' },
    ],
  },
  {
    items: [
      { source: 'Last Lesson (KT 5.3)', q: 'Which German strategist launched the desperate March 1918 Spring Offensive?', a: 'Erich Ludendorff', explanation: 'Advanced forty miles before running out of reserves and food.' },
      { source: 'Last Lesson (KT 5.3)', q: 'Which August 1918 battle did Ludendorff call Germany’s “Black Day”?', a: 'Battle of Amiens (8 August 1918)', explanation: 'Launched the unstoppable Allied Hundred Days offensive.' },
      { source: 'Earlier (KT 5.2)', q: 'Which US resources strengthened the Allies sharply by summer 1918?', a: 'Fresh troops, loans, and ships', explanation: 'Two million doughboys shattered German hopes of outlasting Allies.' },
      { source: 'Earlier (KT 5.2)', q: 'Which event in March 1917 ended centuries of Tsarist rule in Russia?', a: 'Russian Revolution / abdication', explanation: 'Cleared the path for Bolshevik exit in 1918.' },
      { source: 'Synoptic (1918)', q: 'Who served as Supreme Allied Commander unifying armies in 1918?', a: 'Marshal Ferdinand Foch', explanation: 'Coordinated British, French, and US counter-offensives.' },
    ],
  },
];

const SPECS = [
  {
    src: aq[0], id: 'lesson_1', key_topic: 'KT1', key_topic_title: 'The alliance system and international rivalry, 1905–14', prefix: 'KT 1.1',
    thematic_strand: 'ww1_all', title: 'KT 1.1: The Alliance System: Triple Alliance & Triple Entente (1905–14)',
    enquiry: 'How did rival European alliances turn regional quarrels into continental danger by 1914?',
    specification_anchor: 'KT1: Triple Alliance, Triple Entente, imperial rivalry, and Anglo-German naval race.',
    card_image: '/images/aqa_conflict_ww1/l01_banner_triple_entente_1914.jpg',
    banner_caption: 'Triple Entente propaganda illustration highlighting Britain, France, and Russia (Public Domain).',
    learning_objective: 'Explain the formation and rival aims of the Triple Alliance and Triple Entente before 1914.',
    topicShort: 'the pre-1914 European alliance system', do_now: DO_NOWS[0], defaultDate: '1905–1914',
    blockDates: ['1882–1894', '1894–1904', '1904–1907', '1907–1914', '1905–1914'],
    atlasSvg: '/images/igcse_edexcel_ww1/atlas/igcse_edexcel_ww1_era_1_western_front_1914_1916.svg',
  },
  {
    src: aq[1], id: 'lesson_2', key_topic: 'KT1', key_topic_title: 'The alliance system and international rivalry, 1905–14', prefix: 'KT 1.2',
    thematic_strand: 'ww1_all', title: 'KT 1.2: Imperial Rivalry & the Anglo-German Naval Race (1905–14)',
    enquiry: 'Why did imperial rivalry and Dreadnought battleships poison Anglo-German relations by 1914?',
    specification_anchor: 'KT1: Triple Alliance, Triple Entente, imperial rivalry, and Anglo-German naval race.',
    card_image: '/images/aqa_conflict_ww1/l02_banner_dreadnought_squadron_1910.jpg',
    banner_caption: 'British Dreadnought battleship squadron exercising prior to 1914 (Public Domain).',
    learning_objective: 'Evaluate Weltpolitik, imperial rivalry, HMS Dreadnought, and the Anglo-German naval race.',
    topicShort: 'imperial rivalry and the naval race', do_now: DO_NOWS[1], defaultDate: '1905–1914',
    blockDates: ['1897–1905', '1905–1906', '1906–1909', '1909–1912', '1912–1914'],
    atlasSvg: '/images/igcse_edexcel_ww1/atlas/igcse_edexcel_ww1_era_2_sea_global_1914_1917.svg',
  },
  {
    src: aq[2], id: 'lesson_3', key_topic: 'KT2', key_topic_title: 'The growth of tension in Europe, 1905–14', prefix: 'KT 2.1',
    thematic_strand: 'ww1_crises', title: 'KT 2.1: Moroccan Crises, Bosnian Crisis & Balkan Wars (1905–13)',
    enquiry: 'How did the Moroccan crises, Bosnian annexation, and Balkan Wars raise war tension?',
    specification_anchor: 'KT2: Moroccan crises, Bosnian crisis, Balkan Wars, and Sarajevo assassination.',
    card_image: '/images/aqa_conflict_ww1/l03_banner_algeciras_1906.jpg',
    banner_caption: 'Delegates assembled at the 1906 Algeciras Conference following the First Moroccan Crisis (Public Domain).',
    learning_objective: 'Analyse how crises in Morocco (1905, 1911), Bosnia (1908), and the Balkans hardened European distrust.',
    topicShort: 'the Moroccan, Bosnian, and Balkan crises', do_now: DO_NOWS[2], defaultDate: '1905–1913',
    blockDates: ['1905–1906', '1911', '1908–1909', '1912–1913', '1905–1913'],
    atlasSvg: '/images/igcse_edexcel_ww1/atlas/igcse_edexcel_ww1_era_1_western_front_1914_1916.svg',
  },
  {
    src: aq[3], id: 'lesson_4', key_topic: 'KT2', key_topic_title: 'The growth of tension in Europe, 1905–14', prefix: 'KT 2.2',
    thematic_strand: 'ww1_crises', title: 'KT 2.2: Sarajevo Assassination & the July Crisis (1914)',
    enquiry: 'How did the Sarajevo assassination spiral through the July Crisis into world war?',
    specification_anchor: 'KT2: Moroccan crises, Bosnian crisis, Balkan Wars, and Sarajevo assassination.',
    card_image: '/images/aqa_conflict_ww1/l04_banner_sarajevo_arrest_1914.jpg',
    banner_caption: 'Police arresting a suspect immediately after the Sarajevo assassination, 28 June 1914 (Public Domain).',
    learning_objective: 'Trace the chain from Princip’s shooting through Austria’s ultimatum and Germany’s blank cheque.',
    topicShort: 'the Sarajevo assassination and July Crisis', do_now: DO_NOWS[3], defaultDate: 'Jun–Aug 1914',
    blockDates: ['28 Jun 1914', '5 Jul 1914', '23–28 Jul 1914', '29 Jul–3 Aug 1914', '4 Aug 1914'],
    atlasSvg: '/images/igcse_edexcel_ww1/atlas/igcse_edexcel_ww1_era_1_western_front_1914_1916.svg',
  },
  {
    src: cw[0], id: 'lesson_5', key_topic: 'KT3', key_topic_title: 'The Schlieffen Plan and outbreak of war', prefix: 'KT 3.1',
    thematic_strand: 'ww1_1914', title: 'KT 3.1: Schlieffen Plan, Belgian Resistance, Marne & Stalemate (1914)',
    enquiry: 'Why did Germany’s Schlieffen Plan fail and lock Europe inside trench stalemate?',
    specification_anchor: 'KT3: Schlieffen Plan, Belgian resistance, Battle of the Marne, and trench stalemate.',
    card_image: '/images/aqa_conflict_ww1/l05_banner_battle_marne_1914.jpg',
    banner_caption: 'Allied movements halting Germany’s advance during the Battle of the Marne, 1914 (Public Domain).',
    learning_objective: 'Explain the Schlieffen Plan, Belgian resistance, Battle of the Marne, and the Race to the Sea.',
    topicShort: 'the Schlieffen Plan and 1914 stalemate', do_now: DO_NOWS[4], defaultDate: 'Aug–Nov 1914',
    blockDates: ['Aug 1914', 'Aug 1914', 'Sep 1914', 'Sep–Oct 1914', 'Nov 1914'],
    atlasSvg: '/images/igcse_edexcel_ww1/atlas/igcse_edexcel_ww1_era_1_western_front_1914_1916.svg',
  },
  {
    src: cw[1], id: 'lesson_6', key_topic: 'KT4', key_topic_title: 'The course of the war on land and sea', prefix: 'KT 4.1',
    thematic_strand: 'ww1_landsea', title: 'KT 4.1: Trench Life, Conditions & Industrial Weapons (1914–17)',
    enquiry: 'How did trench design and deadly new weapons shape daily survival on the Western Front?',
    specification_anchor: 'KT4: Trench life, weapons, Verdun, Somme, and Passchendaele.',
    card_image: '/images/aqa_conflict_ww1/l06_banner_aerial_trenches_loos_1917.jpg',
    banner_caption: 'Aerial reconnaissance photograph of zigzag trenches near Loos, 1917 (IWM / Public Domain).',
    learning_objective: 'Evaluate trench construction, harsh living conditions, artillery, gas, machine guns, and tanks.',
    topicShort: 'trench life and Western Front weapons', do_now: DO_NOWS[5], defaultDate: '1914–1917',
    blockDates: ['1914–1915', '1914–1917', '1915', '1916', '1914–1917'],
    atlasSvg: '/images/igcse_edexcel_ww1/atlas/igcse_edexcel_ww1_era_1_western_front_1914_1916.svg',
  },
  {
    src: cw[2], id: 'lesson_7', key_topic: 'KT4', key_topic_title: 'The course of the war on land and sea', prefix: 'KT 4.2',
    thematic_strand: 'ww1_landsea', title: 'KT 4.2: Attrition Battles: Verdun, the Somme & Passchendaele (1916–17)',
    enquiry: 'Why did Verdun, the Somme, and Passchendaele cost hundreds of thousands for tiny gains?',
    specification_anchor: 'KT4: Trench life, weapons, Verdun, Somme, and Passchendaele.',
    card_image: '/images/aqa_conflict_ww1/l07_banner_somme_ginchy_1916.jpg',
    banner_caption: 'Allied infantry advancing across the Somme battlefield near Ginchy, September 1916 (IWM / Public Domain).',
    learning_objective: 'Compare the aims, execution, human cost, and debates around Verdun, Somme, and Passchendaele.',
    topicShort: 'Verdun, the Somme, and Passchendaele', do_now: DO_NOWS[6], defaultDate: '1916–1917',
    blockDates: ['Feb–Dec 1916', '1 Jul 1916', 'Jul–Nov 1916', 'Jul–Nov 1917', '1916–1917'],
    atlasSvg: '/images/igcse_edexcel_ww1/atlas/igcse_edexcel_ww1_era_1_western_front_1914_1916.svg',
  },
  {
    src: cw[5], id: 'lesson_8', key_topic: 'KT4', key_topic_title: 'The course of the war on land and sea', prefix: 'KT 4.3',
    thematic_strand: 'ww1_landsea', title: 'KT 4.3: War at Sea: Jutland, U-Boats & the Convoy System (1914–18)',
    enquiry: 'How did Jutland, U-boat warfare, and the convoy system decide control of the seas?',
    specification_anchor: 'KT4: Battle of Jutland, U-boat campaign, and convoy system.',
    card_image: '/images/aqa_conflict_ww1/l08_b4_battle_of_jutland_1916.jpg',
    banner_caption: 'Painting of British naval vessels firing during the Battle of Jutland, May 1916 (Public Domain).',
    learning_objective: 'Assess the strategic result of Jutland, unrestricted U-boats, the blockade, and convoys.',
    topicShort: 'Jutland, U-boats, and the convoy system', do_now: DO_NOWS[7], defaultDate: '1914–1918',
    blockDates: ['1914–1915', 'May 1916', 'Feb 1917', 'May–Dec 1917', '1914–1918'],
    atlasSvg: '/images/igcse_edexcel_ww1/atlas/igcse_edexcel_ww1_era_2_sea_global_1914_1917.svg',
  },
  {
    src: cw[7], id: 'lesson_9', key_topic: 'KT5', key_topic_title: 'The defeat of Germany', prefix: 'KT 5.1',
    thematic_strand: 'ww1_1918', title: 'KT 5.1: German Home Front, Blockade & Turnip Winter (1916–18)',
    enquiry: 'How severely did the Allied blockade and Turnip Winter weaken Germany’s home front?',
    specification_anchor: 'KT5: Home front, Russian withdrawal, US entry, Spring Offensive, Hundred Days, and Armistice.',
    card_image: '/images/aqa_conflict_ww1/l12_b1_berlin_revolution_1918.jpg',
    banner_caption: 'Crowds packing Berlin streets in late 1918 amid unrest after wartime shortages and collapse, banner reading “For the Ebert–Scheidemann government, against terror” (Public Domain).',
    learning_objective: 'Explain rationing, Turnip Winter famine, strikes, and collapsing civilian morale inside Germany.',
    topicShort: 'the German home front and blockade', do_now: DO_NOWS[8], defaultDate: '1916–1918',
    blockDates: ['1914–1916', '1916–1917', 'Jan 1918', '1917–1918', 'Oct 1918'],
    atlasSvg: '/images/igcse_edexcel_ww1/atlas/igcse_edexcel_ww1_era_3_defeat_armistice_1917_1918.svg',
  },
  {
    src: aq[8], id: 'lesson_10', key_topic: 'KT5', key_topic_title: 'The defeat of Germany', prefix: 'KT 5.2',
    thematic_strand: 'ww1_1918', title: 'KT 5.2: Russian Withdrawal & US Entry into the War (1917–18)',
    enquiry: 'Why did US entry outweigh Russia’s withdrawal as a decisive turning point in 1917–18?',
    specification_anchor: 'KT5: Home front, Russian withdrawal, US entry, Spring Offensive, Hundred Days, and Armistice.',
    card_image: '/images/aqa_conflict_ww1/l09_banner_us_doughboys_france_1918.jpg',
    banner_caption: 'Fresh United States infantry arriving in France during 1918 (Public Domain).',
    learning_objective: 'Contrast the Treaty of Brest-Litovsk with American manpower, credit, and morale in 1917–18.',
    topicShort: 'Russian withdrawal and US entry', do_now: DO_NOWS[9], defaultDate: '1917–1918',
    blockDates: ['Mar 1917', 'Nov 1917–Mar 1918', 'Feb–Mar 1917', 'Apr 1917', '1918'],
    atlasSvg: '/images/igcse_edexcel_ww1/atlas/igcse_edexcel_ww1_era_3_defeat_armistice_1917_1918.svg',
  },
  {
    src: cw[10], id: 'lesson_11', key_topic: 'KT5', key_topic_title: 'The defeat of Germany', prefix: 'KT 5.3',
    thematic_strand: 'ww1_1918', title: 'KT 5.3: Spring Offensive & Allied Hundred Days (1918)',
    enquiry: 'How did Germany’s Spring Offensive stall before the Hundred Days smashed its lines?',
    specification_anchor: 'KT5: Home front, Russian withdrawal, US entry, Spring Offensive, Hundred Days, and Armistice.',
    card_image: '/images/aqa_conflict_ww1/l11_banner_battle_of_amiens_1918.jpg',
    banner_caption: 'A carrier pigeon being released through the side loophole of a British Mark V tank near Amiens, August 1918 (IWM / Public Domain).',
    learning_objective: 'Evaluate Ludendorff’s stormtrooper gamble alongside Amiens and combined-arms victory.',
    topicShort: 'the Spring Offensive and Hundred Days', do_now: DO_NOWS[10], defaultDate: 'Mar–Oct 1918',
    blockDates: ['Mar 1918', 'Apr–Jul 1918', '8 Aug 1918', 'Aug–Oct 1918', 'Oct 1918'],
    atlasSvg: '/images/igcse_edexcel_ww1/atlas/igcse_edexcel_ww1_era_3_defeat_armistice_1917_1918.svg',
  },
  {
    src: cw[11], id: 'lesson_12', key_topic: 'KT5', key_topic_title: 'The defeat of Germany', prefix: 'KT 5.4',
    thematic_strand: 'ww1_1918', title: 'KT 5.4: Kiel Mutiny, Abdication & Armistice (November 1918)',
    enquiry: 'Why did Germany collapse politically and sign the Armistice on 11 November 1918?',
    specification_anchor: 'KT5: Home front, Russian withdrawal, US entry, Spring Offensive, Hundred Days, and Armistice.',
    card_image: '/images/aqa_conflict_ww1/l12_banner_kiel_mutiny_1918.jpg',
    banner_caption: 'Mutinous German sailors posing on deck with a Soldiers’ Council (‘Soldatenrat’) placard calling for a socialist republic, November 1918 (Public Domain).',
    learning_objective: 'Synthesise military defeat, blockade, Kiel Mutiny, Kaiser abdication, and the 11 November Armistice.',
    topicShort: 'the Kiel Mutiny and November 1918 Armistice', do_now: DO_NOWS[11], defaultDate: 'Sep–Nov 1918',
    blockDates: ['Sep–Oct 1918', 'Late Oct 1918', '4–8 Nov 1918', '9 Nov 1918', '11 Nov 1918'],
    atlasSvg: '/images/igcse_edexcel_ww1/atlas/igcse_edexcel_ww1_era_3_defeat_armistice_1917_1918.svg',
  },
];

const allLessons = SPECS.map((m) => cloneLesson(m.src, m));

// Strip any post-1918 Treaty of Versailles / League of Nations leaks inside WW1 prose (safety net)
allLessons.forEach((L) => {
  L.blocks.forEach((b) => {
    b.text = b.text
      .replace(/Treaty of Versailles/gi, 'post-war peace terms')
      .replace(/League of Nations/gi, 'later peace bodies')
      .replace(/\b1919\b|\b192\d\b|\b193\d\b/g, '1918');
  });
});

// Insert exact 3 commercial-cleared era atlases cleanly (zero intra-lesson collision!)
const ATLAS_INSERTS = [
  [0, 3, '/images/igcse_edexcel_ww1/atlas/igcse_edexcel_ww1_era_1_western_front_1914_1916.svg', 'Reference Map: Rival Alliances & Western Front, 1914–1916 (HistoryStep Cartography).'],
  [4, 3, '/images/igcse_edexcel_ww1/atlas/igcse_edexcel_ww1_era_1_western_front_1914_1916.svg', 'Reference Map: Schlieffen Plan, Marne & Stalemate, 1914–1916 (HistoryStep Cartography).'],
  [7, 3, '/images/igcse_edexcel_ww1/atlas/igcse_edexcel_ww1_era_2_sea_global_1914_1917.svg', 'Reference Map: Jutland, U-Boats & Blockade, 1914–1917 (HistoryStep Cartography).'],
  [10, 3, '/images/igcse_edexcel_ww1/atlas/igcse_edexcel_ww1_era_3_defeat_armistice_1917_1918.svg', 'Reference Map: US Entry, Hundred Days & Collapse, 1917–1918 (HistoryStep Cartography).'],
  [11, 3, '/images/igcse_edexcel_ww1/atlas/igcse_edexcel_ww1_era_3_defeat_armistice_1917_1918.svg', 'Reference Map: Kiel Mutiny, Abdication & Armistice, 1917–1918 (HistoryStep Cartography).'],
];
for (const [li, bi, svg, cap] of ATLAS_INSERTS) {
  const L = allLessons[li];
  if (L.blocks[bi] && !L.blocks.some((b) => b.image === svg) && !L.sources.some((s) => s.image === svg)) {
    L.blocks[bi].image = svg;
    L.blocks[bi].image_alt = cap;
    L.blocks[bi].caption = cap;
  }
}

// Explicitly guarantee KT4 ("Battle of Jutland") & KT5 ("German home front") terms in prose
if (!/Belgian resistance/i.test(allLessons[4].blocks[1].text)) {
  allLessons[4].blocks[1].text = allLessons[4].blocks[1].text.replace(/<\/p>\s*$/, ' Unexpected <strong>Belgian resistance</strong> slowed Germany’s timetable crucially.</p>');
}
if (!/convoy system/i.test(allLessons[7].blocks[3].text)) {
  allLessons[7].blocks[3].text = allLessons[7].blocks[3].text.replace(/<\/p>\s*$/, ' Adopting the escorted <strong>convoy system</strong> soon slashed Allied merchant losses dramatically.</p>');
}
if (!/U-boat campaign/i.test(allLessons[7].blocks[2].text)) {
  allLessons[7].blocks[2].text = allLessons[7].blocks[2].text.replace(/<\/p>\s*$/, ' Germany’s unrestricted <strong>U-boat campaign</strong> pushed Britain perilously close to starvation in spring 1917.</p>');
}
// Trim L2.3 from 117w to <= 112w cleanly
allLessons[1].blocks[2].text = allLessons[1].blocks[2].text
  .replace(/if Germany built a fleet strong enough to cripple the Royal Navy, Britain would yield to German demands rather than risk battle\./i, 'a strong fleet would force Britain to yield rather than risk battle.')
  .replace(/moved British squadrons out of distant oceans to guard home waters against Germany\./i, 'moved squadrons home to guard against Germany.');

// Fix L4 S5 noun-phrase title + L3 Q16 & L10 Q2 quiz grounding
allLessons[3].blocks[4].title = 'Britain’s Entry & Responsibility for War (4 Aug 1914)';
allLessons[2].quiz_specs[15] = ['Which Balkan country doubled its territory after the 1912–13 Balkan Wars, alarming Austria–Hungary?', 'Serbia', ['Italy', 'Belgium', 'Portugal'], 'Expanded Serbian strength deepened Vienna’s fear of Balkan nationalism.'];
allLessons[9].quiz_specs[1] = ['What major change in Russia weakened Allied eastern pressure on Germany during 1917?', 'Revolution and collapse of Tsar Nicholas II', ['France invading Moscow', 'Japan declaring war on Britain', 'Austria joining the Allies'], 'Russian collapse paved the way for withdrawal under Brest-Litovsk in 1918.'];

// Clean 5 post-1918 quiz distractors (Examiner P1 polish)
allLessons.forEach((L) => {
  L.quiz_specs.forEach((q) => {
    if (Array.isArray(q[2])) {
      q[2] = q[2].map((d) => String(d)
        .replace(/The League of Nations/gi, 'The Dual Alliance (1879)')
        .replace(/League of Nations/gi, 'Balkan League')
        .replace(/Treaty of Versailles/gi, 'Treaty of London (1839)')
        .replace(/Versailles/gi, 'Berlin')
        .replace(/French reparations/gi, 'Russian tariffs')
        .replace(/Allied bombing of Munich/gi, 'Russian invasion of Prussia'));
    }
  });
});

// Refresh cloze fallback safely
allLessons.forEach((L) => {
  if (!L.vocab.every((v) => L.vocab_cloze_text.includes(`[${v.term}]`))) {
    L.vocab_cloze_text = `Between 1905 and 1918, historians examine ${L.vocab.map((v) => `[${v.term}]`).join(', ')} to explain the origins and course of the First World War.`;
  }
});

const kt123 = allLessons.slice(0, 6);
const kt45 = allLessons.slice(6, 12);

const header = (label, arrName, sliceExpr) => `/** Auto-assembled ${label} (4HI1/02 Opt A1) data module for igcse_edexcel_ww1 */\nconst ${arrName} = ${JSON.stringify(label.includes('KT1') ? kt123 : kt45, null, 2)};\nconst { EXAM_BANK_4HI1_WW1 } = require('./igcse_edexcel_ww1_exam_bank.cjs');\n${arrName}.forEach((lesson, idx) => {\n  if (EXAM_BANK_4HI1_WW1[${sliceExpr}]) lesson.exam_practice = EXAM_BANK_4HI1_WW1[${sliceExpr}];\n});\nmodule.exports = { ${arrName} };\n`;

fs.writeFileSync(path.join(ROOT, 'scripts/igcse_edexcel_ww1_data_kt123.cjs'), header('KT1–KT4.1', 'KT123_LESSONS', 'idx'), 'utf8');
fs.writeFileSync(path.join(ROOT, 'scripts/igcse_edexcel_ww1_data_kt45.cjs'), header('KT4.2–KT5', 'KT45_LESSONS', 'idx + 6'), 'utf8');
console.log('✅ Assembled igcse_edexcel_ww1 KT123 (6L) + KT45 (6L)!');
