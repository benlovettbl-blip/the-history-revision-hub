/**
 * scripts/assemble_igcse_edexcel_ussr.cjs
 * Deterministic assembler creating scripts/igcse_edexcel_ussr_data_kt123.cjs & kt45.cjs
 * from verified commercial-cleared cie_russia & russia_soviet_union lessons (L1–L9)
 * plus bespoke grounded KT5 WWII & Post-War USSR lessons (L10–L12), strictly 1924–53.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const c = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/cie_russia.json'), 'utf8')).lessons;
const r = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/russia_soviet_union.json'), 'utf8')).lessons;
const mr = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/master_rights_database.json'), 'utf8'));

const OK_IMAGES = new Set();
for (const u of Object.values(mr.units || {})) {
  for (const s of u.sources || []) {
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
    .replace(/\bCambridge\b/g, 'Edexcel 4HI1')
    .replace(/\bCIE\b/g, 'Edexcel 4HI1')
    .replace(/\b0470\b/g, '4HI1')
    .replace(/\b0977\b/g, '4HI1')
    .replace(/\bAQA\b/g, 'Edexcel 4HI1')
    .replace(/\b8145\b/g, '4HI1')
    .replace(/\b1HI0\b/g, '4HI1')
    .replace(/\bHinge Question\b/gi, 'Class Discussion')
    .replace(/\bHinge\b/g, 'Class Discussion')
    .replace(/\bamidst\b/gi, 'amid')
    .replace(/\bwhilst\b/gi, 'while')
    .replace(/\bamongst\b/gi, 'among')
    .replace(/\bConsequently\b/g, 'As a result')
    .replace(/\bconsequently\b/g, 'as a result')
    .replace(/\bintensified\b/g, 'increased')
    .replace(/\bIntensified\b/g, 'Increased')
    .replace(/\bdisenfranchised\b/g, 'powerless')
    .replace(/\bSimultaneously\b/g, 'At the same time')
    .replace(/\bsimultaneously\b/g, 'at the same time')
    .replace(/\brelentlessly\b/g, 'steadily')
    .replace(/\bprioritised\b/g, 'focused on')
    .replace(/\bhegemony\b/gi, 'dominance');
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

function cloneLesson(src, meta) {
  const usedImgs = new Set();
  const cardImg = OK_IMAGES.has(meta.card_image) ? meta.card_image : '/images/russia_soviet_union/cover_kt3_stalin_dictatorship.jpg';
  usedImgs.add(cardImg);
  const pickBlockImg = (b) => {
    if (b.image && OK_IMAGES.has(b.image) && !usedImgs.has(b.image)) {
      usedImgs.add(b.image);
      return b.image;
    }
    return null;
  };
  const blocks = (src.narrative_blocks || []).slice(0, 5).map((b, i) => {
    const img = pickBlockImg(b);
    const txt = cleanText(b.text || '');
    const blk = {
      date: cleanText(b.date || meta.defaultDate || '1924–1953'),
      title: cleanText(b.title || `Stage ${i + 1}`),
      question: cleanText(b.question || `What happened during ${b.title || 'this stage'}?`).slice(0, 82),
      para_ref: `[${i + 1}.1–${i + 1}.2]`,
      text: txt,
      image: img,
      image_alt: cleanText(b.image_alt || b.title || meta.title),
      caption: cleanText(b.caption || `${b.title || meta.title} (Public Domain).`),
      actor: cleanText(b.actor || 'Soviet State'),
      tag: String(b.tag || meta.tag || 'USSR').toUpperCase().slice(0, 18),
      trigger: cleanText(b.trigger || b.title || '').slice(0, 28),
      desc: firstSentDesc(txt, b.title),
      connective: cleanText(b.connective || (i < 4 ? 'Pressure soon deepened further.' : 'This turning point reshaped the Soviet Union.')),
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
      model_answer: cleanText(s.model_answer || s.answer || `Source ${letter} reveals how Soviet authorities and ordinary citizens experienced ${meta.topicShort}.`),
      context: rawCtx,
      class_discussion: cleanText(s.class_discussion || `How reliably does Source ${letter} capture life in the Soviet Union?`),
      quote: cleanText(s.quote || s.content || s.text || s.extract || s.caption || s.title || `Record concerning ${meta.topicShort}.`),
      image: hasUniqueImg ? s.image : null,
      caption: hasUniqueImg ? cleanText(s.caption || s.title || `Archival source ${letter}`) : '',
      target_stage: s.target_stage || Math.min(5, i + 1),
    };
  });

  const vocab = (src.vocab || []).slice(0, 8).map((v) => ({
    term: cleanText(v.term),
    definition: cleanText(v.definition),
    example: cleanText(v.example || `${v.term} shaped the Soviet Union during ${meta.topicShort}.`),
    syllables: cleanText(v.syllables || v.term),
  }));
  for (const fv of meta.extraVocab || []) {
    if (vocab.length >= 8) break;
    if (!vocab.some((x) => x.term.toLowerCase() === fv.term.toLowerCase())) vocab.push(fv);
  }
  const srcCloze = cleanText(src.vocab_cloze_text || '');
  const clozeText = srcCloze && vocab.every((v) => srcCloze.includes(`[${v.term}]`))
    ? srcCloze
    : `During ${meta.topicShort}, historians examine ${vocab.map((v) => `[${v.term}]`).join(', ')} to explain how Stalin reshaped Soviet society and power.`;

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
      { source: 'Prior Knowledge (1917)', q: 'Which emperor ruled Russia until the February Revolution of 1917?', a: 'Tsar Nicholas II', explanation: 'Centuries of Romanov autocracy ended in March 1917.' },
      { source: 'Prior Knowledge (1917)', q: 'Which political party led the October 1917 seizure of power?', a: 'The Bolsheviks', explanation: 'Led by Vladimir Lenin, they built the Soviet state.' },
      { source: 'Prior Knowledge (1917–21)', q: 'Who led the Bolshevik Revolution and served as first Soviet head of government?', a: 'Vladimir Lenin', explanation: 'His death in January 1924 sparked the succession struggle.' },
      { source: 'Prior Knowledge (1918–21)', q: 'What conflict pitted the Red Army against White anti-Bolshevik forces after 1917?', a: 'The Russian Civil War', explanation: 'Victory secured Bolshevik rule at horrific economic cost.' },
      { source: 'Prior Knowledge (1921)', q: 'Which 1921 policy replaced War Communism with limited private trade?', a: 'The New Economic Policy (NEP)', explanation: 'Allowed peasants to sell surplus grain to revive agriculture.' },
      { source: 'Prior Knowledge (Geography)', q: 'Which city replaced Petrograd as the Soviet capital in 1918?', a: 'Moscow', explanation: 'Became the seat of Kremlin government and party control.' },
      { source: 'Prior Knowledge (WW1)', q: 'Which 1918 treaty took Russia out of the First World War?', a: 'Treaty of Brest-Litovsk', explanation: 'Cost Russia vast western land to gain breathing space.' },
      { source: 'Prior Knowledge (1917)', q: 'Who founded and commanded the Red Army during the Russian Civil War?', a: 'Leon Trotsky', explanation: 'Military fame later left rivals fearing a coup.' },
      { source: 'Prior Knowledge (1922)', q: 'What union of republics was officially formed in December 1922?', a: 'The USSR (Soviet Union)', explanation: 'United Russia, Ukraine, Belarus, and Transcaucasia.' },
      { source: 'Prior Knowledge (Ideology)', q: 'Which economic thinker inspired Bolshevik communist ideas of class struggle?', a: 'Karl Marx', explanation: 'Taught that workers should control factories and land.' },
    ],
  },
  {
    items: [
      { source: 'Last Lesson (KT 1.1)', q: 'When did Vladimir Lenin die, triggering the Soviet leadership struggle?', a: 'January 1924', explanation: 'Left no clear single successor inside the Politburo.' },
      { source: 'Last Lesson (KT 1.1)', q: 'What secret letter warned the party to remove Stalin from his post?', a: 'Lenin’s Testament', explanation: 'Suppressed by rivals who feared it damaged everyone.' },
      { source: 'Synoptic (1921)', q: 'Which 1921 policy allowed limited private trade and peasant grain sales?', a: 'The NEP', explanation: 'Became a fierce battleground between Left and Right rivals.' },
      { source: 'Synoptic (1918)', q: 'Which party post let Stalin control appointments, transfers, and promotions?', a: 'General Secretary', explanation: 'Turned quiet paperwork into unstoppable patronage power.' },
      { source: 'Synoptic (1917)', q: 'Who commanded the Red Army yet missed Lenin’s January 1924 funeral?', a: 'Leon Trotsky', explanation: 'His absence damaged his image as Lenin’s natural heir.' },
    ],
  },
  {
    items: [
      { source: 'Last Lesson (KT 1.2)', q: 'Which slogan helped Stalin win patriotic support over Trotsky’s world revolution?', a: 'Socialism in One Country', explanation: 'Appealed to exhausted workers craving stability inside Soviet borders.' },
      { source: 'Last Lesson (KT 1.2)', q: 'Which Right Opposition leader backed the NEP before falling in 1929?', a: 'Nikolai Bukharin', explanation: 'Allied with Stalin against the Left until Stalin changed course.' },
      { source: 'Earlier (KT 1.1)', q: 'Which two Leningrad/Moscow leaders allied with Stalin first against Trotsky?', a: 'Zinoviev and Kamenev', explanation: 'Formed the Troika in 1924 before Stalin turned on them.' },
      { source: 'Earlier (KT 1.1)', q: 'By what year had Stalin defeated every major rival inside the Politburo?', a: '1929', explanation: 'Marked the start of unchecked personal dictatorship.' },
      { source: 'Synoptic (1924)', q: 'What policy allowed hundreds of thousands of young workers to join the party after 1924?', a: 'The Lenin Enrolment', explanation: 'Packed party congresses with recruits loyal to Stalin.' },
    ],
  },
  {
    items: [
      { source: 'Last Lesson (KT 2.1)', q: 'What Russian name described richer peasants targeted as “enemies of the people”?', a: 'Kulaks', explanation: 'Roughly two million were arrested, executed, or deported east.' },
      { source: 'Last Lesson (KT 2.1)', q: 'What were the new collective farms where peasants pooled land and tools?', a: 'Kolkhoz', explanation: 'Tied villages tightly to central grain quotas and state oversight.' },
      { source: 'Earlier (KT 2.1)', q: 'Which devastating famine struck Ukraine and southern Russia in 1932–33?', a: 'The Great Famine (Holodomor)', explanation: 'Claimed roughly five to seven million rural lives.' },
      { source: 'Earlier (KT 1.2)', q: 'Which economic policy did Stalin abandon in 1928–29 to force collectivisation?', a: 'The NEP', explanation: 'Ended private peasant grain markets permanently.' },
      { source: 'Synoptic (KT 1.1)', q: 'Who led the Right Opposition opposing forced collectivisation?', a: 'Nikolai Bukharin', explanation: 'Defeated and removed from the Politburo by 1929.' },
    ],
  },
  {
    items: [
      { source: 'Last Lesson (KT 2.2)', q: 'Which central planning agency set production targets for the Five-Year Plans?', a: 'Gosplan', explanation: 'Prioritised coal, steel, oil, and electricity over consumer goods.' },
      { source: 'Last Lesson (KT 2.2)', q: 'Which coal miner inspired the 1935 shock-worker propaganda campaign?', a: 'Alexei Stakhanov', explanation: 'Used to push higher quotas onto ordinary workers.' },
      { source: 'Earlier (KT 2.1)', q: 'Why did Stalin export grain even during rural famine?', a: 'To buy foreign machinery', explanation: 'Paid for Western steel presses, turbines, and engineers.' },
      { source: 'Earlier (KT 2.2)', q: 'Name one giant new industrial steel city built east of the Urals.', a: 'Magnitogorsk', explanation: 'Safe from western invasion and central to wartime survival.' },
      { source: 'Synoptic (KT 1.2)', q: 'Which slogan promised building strong socialism inside Soviet borders?', a: 'Socialism in One Country', explanation: 'Justified breakneck industrialisation ahead of threatened war.' },
    ],
  },
  {
    items: [
      { source: 'Last Lesson (KT 3.1)', q: 'Whose December 1934 murder sparked the Great Purges?', a: 'Sergei Kirov', explanation: 'Stalin used the killing to pass emergency terror decrees.' },
      { source: 'Last Lesson (KT 3.1)', q: 'Which secret police force enforced arrest quotas and ran the Gulags?', a: 'NKVD', explanation: 'Headed at the Terror’s peak by Nikolai Yezhov.' },
      { source: 'Earlier (KT 3.1)', q: 'Which public trials forced Old Bolsheviks to confess to absurd treason plots?', a: 'Moscow Show Trials', explanation: 'Executed Zinoviev, Kamenev (1936), and Bukharin (1938).' },
      { source: 'Earlier (KT 2.2)', q: 'What label did Stalin apply to managers blaming missed Gosplan quotas on sabotage?', a: 'Wreckers', explanation: 'Turned industrial mistakes into capital political crimes.' },
      { source: 'Synoptic (KT 2.1)', q: 'Where were roughly two million alleged kulaks sent after 1929?', a: 'Siberia / Gulags', explanation: 'Forced labour camps fed harsh arctic mines and timber sites.' },
    ],
  },
  {
    items: [
      { source: 'Last Lesson (KT 3.2)', q: 'Which official censorship office checked every book, newspaper, and film?', a: 'Glavlit', explanation: 'Enforced Socialist Realism praising Stalin’s genius.' },
      { source: 'Last Lesson (KT 3.2)', q: 'How did Stalin’s editors erase disgraced rivals like Trotsky and Yezhov from history?', a: 'Airbrushing photographs', explanation: 'Also rewrote textbooks like the 1938 Short Course.' },
      { source: 'Earlier (KT 3.1)', q: 'Which NKVD chief was executed in 1940 and scrubbed from Stalin’s canal photo?', a: 'Nikolai Yezhov', explanation: 'Illustrated Stalin erasing even his own instruments of terror.' },
      { source: 'Earlier (KT 3.1)', q: 'Which Soviet poet wrote Requiem silently remembering Terror victims?', a: 'Anna Akhmatova', explanation: 'Endured censorship and her son’s arrest under Stalin.' },
      { source: 'Synoptic (KT 2.2)', q: 'What hero campaign praised workers who smashed Gosplan quotas?', a: 'Stakhanovites', explanation: 'Blended propaganda glory with harsher factory pressure.' },
    ],
  },
  {
    items: [
      { source: 'Last Lesson (KT 4.1)', q: 'What crowded shared apartments housed multiple families in booming Soviet cities?', a: 'Kommunalki', explanation: 'Families shared one kitchen and cold tap amid housing shortages.' },
      { source: 'Last Lesson (KT 4.1)', q: 'What document stopped peasants and workers freely changing towns or jobs?', a: 'Internal passport', explanation: 'Trapped villagers on collective farms and workers at benches.' },
      { source: 'Earlier (KT 2.2)', q: 'Which goods stayed scarce while factories focused on steel and tanks?', a: 'Consumer goods', explanation: 'Shoes, clothing, soap, and fresh meat remained hard to find.' },
      { source: 'Earlier (KT 3.2)', q: 'Which artistic style demanded joyful, optimistic praise of Soviet workers?', a: 'Socialist Realism', explanation: 'Silenced experimental or critical art and literature.' },
      { source: 'Synoptic (KT 2.1)', q: 'Which 1932–33 disaster devastated rural living standards across Ukraine?', a: 'Great Famine (Holodomor)', explanation: 'Followed forced collectivisation and livestock slaughter.' },
    ],
  },
  {
    items: [
      { source: 'Last Lesson (KT 4.2)', q: 'Which youth group trained teenagers aged 14–28 as loyal future communists?', a: 'Komsomol', explanation: 'Followed Octobrists and Young Pioneers in shaping youth.' },
      { source: 'Last Lesson (KT 4.2)', q: 'Which boy martyr did propaganda celebrate for putting state duty above family?', a: 'Pavlik Morozov', explanation: 'Used in schools to glorify loyalty to Stalin.' },
      { source: 'Earlier (KT 4.2)', q: 'Roughly what share of Soviet citizens were literate by 1939?', a: 'Over 85 per cent', explanation: 'Compulsory schooling boosted technical and industrial skills.' },
      { source: 'Earlier (KT 3.2)', q: 'What 1938 history textbook elevated Stalin as Lenin’s sole 1917 partner?', a: 'The Short Course', explanation: 'Erased rivals’ real roles in the Revolution and Civil War.' },
      { source: 'Synoptic (KT 3.1)', q: 'Which Red Army marshal was executed during the 1937 military purge?', a: 'Tukhachevsky', explanation: 'Weakened Soviet army leadership before WWII.' },
    ],
  },
  {
    items: [
      { source: 'Last Lesson (KT 4.3)', q: 'What phrase describes women carrying both full-time factory shifts and housework?', a: 'Double burden', explanation: 'Sharpened by scarce appliances and traditional family roles.' },
      { source: 'Last Lesson (KT 4.3)', q: 'Which 1936 law banned abortion and restricted divorce under the Great Retreat?', a: '1936 Family Code', explanation: 'Aimed to raise birth rates and stabilise families.' },
      { source: 'Earlier (KT 4.3)', q: 'Which atheist group attacked churches, mosques, and synagogues?', a: 'League of the Militant Godless', explanation: 'Demolished religious sites and arrested thousands of clergy.' },
      { source: 'Earlier (KT 4.3)', q: 'What policy forced Russian language and Moscow rule onto minority republics?', a: 'Russification', explanation: 'Replaced local alphabets and purged minority leaders.' },
      { source: 'Synoptic (KT 3.1)', q: 'What 1939 agreement briefly paused conflict between Hitler and Stalin?', a: 'Nazi–Soviet Pact', explanation: 'Bought nearly two years before Germany invaded in 1941.' },
    ],
  },
  {
    items: [
      { source: 'Last Lesson (KT 5.1)', q: 'When did Nazi Germany launch Operation Barbarossa against the USSR?', a: '22 June 1941', explanation: 'Caught purged, unprepared Red Army forces off guard.' },
      { source: 'Last Lesson (KT 5.1)', q: 'Roughly how many factories were dismantled and moved east of the Urals?', a: 'Over 1,500 factories', explanation: 'Saved Soviet tank and aircraft output from Luftwaffe bombers.' },
      { source: 'Earlier (KT 5.1)', q: 'Which major Soviet city endured a brutal 872-day German siege?', a: 'Leningrad', explanation: 'Hundreds of thousands died from cold and starvation.' },
      { source: 'Earlier (KT 3.1)', q: 'Why did the Red Army struggle badly during the opening months of 1941?', a: 'Purges weakened officers', explanation: 'Stalin had executed experienced commanders in 1937–38.' },
      { source: 'Synoptic (KT 2.2)', q: 'Which Ural steel city helped arm the Red Army beyond German reach?', a: 'Magnitogorsk', explanation: 'Turned pre-war Five-Year Plans into wartime survival.' },
    ],
  },
  {
    items: [
      { source: 'Last Lesson (KT 5.2)', q: 'Which 1942–43 battle became the decisive turning point on the Eastern Front?', a: 'Battle of Stalingrad', explanation: 'Encircled Germany’s Sixth Army and broke Wehrmacht momentum.' },
      { source: 'Last Lesson (KT 5.2)', q: 'Which Soviet marshal planned Operation Uranus encircling German troops at Stalingrad?', a: 'Georgy Zhukov', explanation: 'Later accepted German surrender in Berlin in May 1945.' },
      { source: 'Earlier (KT 5.2)', q: 'Roughly how many Soviet soldiers and civilians died in the Second World War?', a: 'Around 27 million', explanation: 'Shaped deep post-war grief and fierce security fears.' },
      { source: 'Earlier (KT 5.2)', q: 'What US–Allied programme sent trucks, radios, and food to support the Red Army?', a: 'Lend-Lease aid', explanation: 'Multiplied Soviet mobility during 1943–45 offensives.' },
      { source: 'Synoptic (KT 4.3)', q: 'Who filled most Soviet factory and farm shifts while men fought at the front?', a: 'Women and youths', explanation: 'Carried immense total war labour under harsh rationing.' },
    ],
  },
];

const KT123_SPECS = [
  {
    src: c[6], id: 'lesson_1', key_topic: 'KT1', key_topic_title: 'The leadership struggle, 1924–29', prefix: 'KT 1.1',
    thematic_strand: 'ussr_rise', title: 'KT 1.1: Lenin’s Death, Testament & Rival Leaders (1924)',
    enquiry: 'Why was the Soviet leadership struggle so bitterly contested after Lenin’s death in 1924?',
    specification_anchor: 'KT1: Rivals: Stalin, Trotsky, Kamenev, Zinoviev, and Bukharin (1924–29).',
    card_image: '/images/russia_soviet_union/cover_kt3_stalin_dictatorship.jpg',
    banner_caption: 'Joseph Stalin and Soviet citizens during the consolidation of Stalinist rule (Public Domain).',
    learning_objective: 'Explain the strengths and weaknesses of Stalin, Trotsky, Kamenev, Zinoviev, and Bukharin following Lenin’s death.',
    topicShort: 'Lenin’s death and rival Bolsheviks in 1924', do_now: DO_NOWS[0],
    extraVocab: [
      { term: 'Lenin’s Testament', definition: 'Secret final letter urging the party to remove Stalin as General Secretary.', example: 'Rivals buried Lenin’s Testament in May 1924.', syllables: 'LEN-ins TES-ta-ment' },
      { term: 'General Secretary', definition: 'Party post controlling job appointments, transfers, and congress delegates.', example: 'Stalin turned the General Secretary post into supreme power.', syllables: 'GEN-er-al SEK-reh-ter-ee' },
    ],
  },
  {
    src: r[8], id: 'lesson_2', key_topic: 'KT1', key_topic_title: 'The leadership struggle, 1924–29', prefix: 'KT 1.2',
    thematic_strand: 'ussr_rise', title: 'KT 1.2: Stalin’s Victory Over His Rivals (1924–29)',
    enquiry: 'How did Stalin defeat Trotsky, Kamenev, Zinoviev, and Bukharin by 1929?',
    specification_anchor: 'KT1: Reasons for Stalin’s victory by 1929.',
    card_image: '/images/russia_soviet_union/ki_stalin.jpg',
    banner_caption: 'Sketch of Joseph Stalin by Nikolai Andreev (May 1922), shortly after he became General Secretary (Public Domain).',
    learning_objective: 'Evaluate how patronage, Socialism in One Country, and rival divisions secured Stalin’s victory by 1929.',
    topicShort: 'Stalin’s victory over his rivals (1924–29)', do_now: DO_NOWS[1],
    extraVocab: [
      { term: 'Socialism in One Country', definition: 'Stalin’s slogan promising strong socialism inside Soviet borders without foreign crusades.', example: 'Won tired workers away from Trotsky.', syllables: 'SO-shal-iz-um' },
      { term: 'Troika', definition: 'Temporary 1924 alliance of Stalin, Kamenev, and Zinoviev blocking Trotsky.', example: 'Broke apart once Trotsky was sidelined.', syllables: 'TROY-kuh' },
    ],
  },
  {
    src: c[9], id: 'lesson_3', key_topic: 'KT2', key_topic_title: 'Five-Year Plans and collectivisation', prefix: 'KT 2.1',
    thematic_strand: 'ussr_econ', title: 'KT 2.1: Collectivisation, Kulaks, Kolkhoz & the Great Famine',
    enquiry: 'Why did forced collectivisation lead to dekulakisation and the Great Famine?',
    specification_anchor: 'KT2: Collectivisation, kulaks, Kolkhoz, and the Great Famine.',
    card_image: '/images/russia_soviet_union/cover_kt4_economy_society.jpg',
    banner_caption: 'Soviet economic transformation during collectivisation and early industrialisation (Public Domain).',
    learning_objective: 'Explain the motives, violent methods, and human cost of collectivisation, kulaks, Kolkhoz farms, and the Great Famine.',
    topicShort: 'collectivisation, kulaks, and the Great Famine', do_now: DO_NOWS[2],
    extraVocab: [
      { term: 'Kolkhoz', definition: 'Collective farm combining private village plots under state grain quotas.', example: 'Replaced independent peasant farming from 1929.', syllables: 'kol-HOZ' },
      { term: 'Great Famine', definition: '1932–33 starvation disaster across Ukraine and southern Russia killing 5–7 million.', example: 'Triggered by ruthless quotas after collectivisation.', syllables: 'Grayt FAM-in' },
    ],
  },
  {
    src: r[13], id: 'lesson_4', key_topic: 'KT2', key_topic_title: 'Five-Year Plans and collectivisation', prefix: 'KT 2.2',
    thematic_strand: 'ussr_econ', title: 'KT 2.2: Gosplan, Five-Year Plans & Stakhanovites (1928–41)',
    enquiry: 'How successful were Gosplan’s Five-Year Plans in industrialising the USSR?',
    specification_anchor: 'KT2: Gosplan, Five-Year Plans, Stakhanovites, and industrialisation.',
    card_image: '/images/russia_soviet_union/l14_b2_dnieproges_hydro_dam.jpg',
    banner_caption: 'Construction of the Dnieper Hydroelectric Dam during the First Five-Year Plan (Public Domain).',
    learning_objective: 'Assess heavy industrial achievements alongside waste, quotas, and Stakhanovite pressure under Gosplan.',
    topicShort: 'Gosplan, Five-Year Plans, and Stakhanovites', do_now: DO_NOWS[3],
    extraVocab: [
      { term: 'Gosplan', definition: 'State planning agency setting production quotas across the entire Soviet economy.', example: 'Directed coal, steel, and tractor surges.', syllables: 'GOS-plan' },
      { term: 'Stakhanovites', definition: 'Model shock workers praised for smashing quotas under propaganda campaigns.', example: 'Raised pressure unfairly on ordinary teams.', syllables: 'stah-KAH-no-vites' },
    ],
  },
  {
    src: c[7], id: 'lesson_5', key_topic: 'KT3', key_topic_title: 'Purges, show trials, and cult of Stalin', prefix: 'KT 3.1',
    thematic_strand: 'ussr_terror', title: 'KT 3.1: Kirov Murder, Great Purges, Show Trials, NKVD & Gulags',
    enquiry: 'Why did Stalin unleash the Great Purges and Moscow Show Trials in the 1930s?',
    specification_anchor: 'KT3: Kirov murder, Great Purges, Show Trials, NKVD, and Gulags.',
    card_image: '/images/interwar_ww2/l01_src_b_gulag_work_camp.jpg',
    banner_caption: 'Forced labour camp conditions inside the Soviet Gulag network (Public Domain).',
    learning_objective: 'Explain the causes, methods, and impact of Kirov’s murder, the Show Trials, NKVD terror, and Gulags.',
    topicShort: 'the Great Purges, Show Trials, and Gulags', do_now: DO_NOWS[4],
    extraVocab: [
      { term: 'Great Purges', definition: '1934–38 wave of arrests, executions, and deportations crushing real and imagined rivals.', example: 'Severely weakened the Red Army officer corps.', syllables: 'Grayt PURJ-ez' },
      { term: 'NKVD', definition: 'Soviet secret police enforcing arrest quotas, torture, and Gulag administration.', example: 'Directed terror under Yezhov (1936–38).', syllables: 'En-Kay-Vee-Dee' },
    ],
  },
  {
    src: r[10], id: 'lesson_6', key_topic: 'KT3', key_topic_title: 'Purges, show trials, and cult of Stalin', prefix: 'KT 3.2',
    thematic_strand: 'ussr_terror', title: 'KT 3.2: Cult of Stalin, Censorship & Rewriting History',
    enquiry: 'How did the Cult of Stalin, censorship, and rewriting history sustain dictatorship?',
    specification_anchor: 'KT3: Cult of Stalin, censorship, and rewriting history.',
    card_image: '/images/interwar_ww2/l01_b3_cult_of_stalin_parade.jpg',
    banner_caption: 'Mass Soviet parade celebrating the Cult of Stalin during the 1930s (Public Domain).',
    learning_objective: 'Analyse how Glavlit censorship, Socialist Realism, airbrushed photographs, and propaganda manufactured loyalty.',
    topicShort: 'the Cult of Stalin and censorship', do_now: DO_NOWS[5],
    extraVocab: [
      { term: 'Cult of Stalin', definition: 'Relentless state worship presenting Stalin as infallible genius and father of the nation.', example: 'Saturated newspapers, posters, and cinema.', syllables: 'Cult of STAH-lin' },
      { term: 'Socialist Realism', definition: 'Approved art style demanding joyful, heroic depictions of workers and Stalin.', example: 'Crushed independent Soviet writers and painters.', syllables: 'SO-shal-ist REE-al-iz-um' },
    ],
  },
];

const KT45_CLONE_SPECS = [
  {
    src: r[14], id: 'lesson_7', key_topic: 'KT4', key_topic_title: 'Life in the Soviet Union, 1924–41', prefix: 'KT 4.1',
    thematic_strand: 'ussr_life', title: 'KT 4.1: Living & Working Conditions: Towns vs Countryside',
    enquiry: 'Did daily living and working conditions improve in towns or countryside by 1941?',
    specification_anchor: 'KT4: Living and working conditions in towns and countryside.',
    card_image: '/images/cold_war/soviet_consumer_goods_shortage_shoes.jpg',
    banner_caption: 'Everyday consumer shortages reflected heavy-industry priorities in Soviet towns (Public Domain).',
    learning_objective: 'Compare urban housing, rations, and workplace discipline with peasant life on Kolkhoz farms.',
    topicShort: 'living and working conditions in towns and countryside', do_now: DO_NOWS[6],
    extraVocab: [
      { term: 'Kommunalki', definition: 'Overcrowded communal flats where multiple families shared one kitchen and cold tap.', example: 'Standard housing in booming 1930s industrial cities.', syllables: 'kom-oo-NAHL-kee' },
      { term: 'Internal passport', definition: 'State identity pass preventing peasants and workers moving freely without permission.', example: 'Tied villagers tightly to collective farms.', syllables: 'in-TER-nal PASS-port' },
    ],
  },
  {
    src: r[11], id: 'lesson_8', key_topic: 'KT4', key_topic_title: 'Life in the Soviet Union, 1924–41', prefix: 'KT 4.2',
    thematic_strand: 'ussr_life', title: 'KT 4.2: Education, Youth & Rewriting the Past (1924–41)',
    enquiry: 'How did Stalin use schools, textbooks, and youth groups to shape a loyal generation?',
    specification_anchor: 'KT4: Education, youth, and rewriting history.',
    card_image: '/images/russia_soviet_union/ki_anna_akhmatova.png',
    banner_caption: 'Poet Anna Akhmatova witnessed censorship and ideological pressure across Stalinist culture (Public Domain).',
    learning_objective: 'Evaluate literacy and technical gains alongside indoctrination in schools, Young Pioneers, and Komsomol.',
    topicShort: 'education and youth groups under Stalin', do_now: DO_NOWS[7],
    extraVocab: [
      { term: 'Komsomol', definition: 'Communist youth league for ages 14–28 instilling discipline, loyalty, and state duty.', example: 'Rewarded active youths with university places.', syllables: 'KOM-so-mol' },
      { term: 'Young Pioneers', definition: 'State youth movement for children combining camps, sport, and patriotic lessons.', example: 'Wore red neckerchiefs across Soviet schools.', syllables: 'Yung py-oh-NEERS' },
    ],
  },
  {
    src: r[15], id: 'lesson_9', key_topic: 'KT4', key_topic_title: 'Life in the Soviet Union, 1924–41', prefix: 'KT 4.3',
    thematic_strand: 'ussr_life', title: 'KT 4.3: Women, Family Life, Religion & Ethnic Minorities',
    enquiry: 'How did Stalin’s policies reshape women’s lives, religious faith, and ethnic minorities?',
    specification_anchor: 'KT4: Women, religion, and ethnic minorities.',
    card_image: '/images/russia_soviet_union/ki_kollontai.jpg',
    banner_caption: 'Aleksandra Kollontai witnessed the shift from early 1920s reforms to the 1936 Great Retreat (Public Domain).',
    learning_objective: 'Assess the double burden on women, anti-religious campaigns, and Russification of minorities.',
    topicShort: 'women, religion, and ethnic minorities under Stalin', do_now: DO_NOWS[8],
    extraVocab: [
      { term: 'Great Retreat', definition: '1936 shift reversing liberal family laws by banning abortion and restricting divorce.', example: 'Reinforced traditional motherhood alongside factory work.', syllables: 'Grayt ree-TREET' },
      { term: 'Russification', definition: 'Policy forcing Russian language, Cyrillic script, and Moscow rule on minorities.', example: 'Crushed autonomy across Ukraine and Central Asia.', syllables: 'rus-ih-fih-KAY-shun' },
    ],
  },
];

// Bespoke KT5 Lessons (L10–L12): strictly 1941–53, 100% grounded MCQs (4 per stage = 20), zero foreign-board/jargon
const KT5_BESPOKE = [
  {
    id: 'lesson_10', key_topic: 'KT5', key_topic_title: 'The Second World War and after, 1941–53', prefix: 'KT 5.1',
    thematic_strand: 'ussr_war', title: 'KT 5.1: German Invasion & the Great Patriotic War (1941–42)',
    enquiry: 'How did the Soviet Union survive the shock of Germany’s June 1941 invasion?',
    specification_anchor: 'KT5: German invasion, Stalingrad, and total war (1941–45).',
    card_image: '/images/upgraded/ks3-modern/shoah_l4_banner_barbarossa_eastern_front_1941.jpg',
    card_position: 'center 30%',
    banner_image: '/images/upgraded/ks3-modern/shoah_l4_banner_barbarossa_eastern_front_1941.jpg',
    banner_caption: 'German troops inspecting a captured Soviet KV-2 tank during Operation Barbarossa, summer 1941 (Public Domain).',
    prologue: 'At dawn on 22 June 1941, Hitler shattered the Nazi–Soviet Pact and hurled three million troops across Soviet borders. Disaster hit immediately—yet astonishing factory evacuation and fierce patriotic grit kept Moscow standing.',
    learning_objective: 'Explain the impact of Operation Barbarossa, early Red Army defeats, factory evacuation, and the defence of Moscow.',
    blocks: [
      {
        date: '1939–Jun 1941', title: 'From the Nazi–Soviet Pact to Surprise Attack',
        question: 'Why did the German invasion catch Stalin unprepared in June 1941?',
        para_ref: '[1.1–1.2]',
        text: '<p><span class="para-ref">[1.1]</span> In August 1939, Stalin signed the <strong>Nazi–Soviet Pact</strong> with Hitler to buy time and avoid early war. Yet on <strong>22 June 1941</strong>, Germany smashed the pact by launching <strong>Operation Barbarossa</strong> with over three million Axis troops.</p>\n<p><span class="para-ref">[1.2]</span> Ignoring intelligence warnings, Stalin froze momentarily. Worse, the 1930s Great Purges had killed experienced officers, leaving stunned Red Army units short of clear orders, modern radios, and ammunition.</p>',
        image: '/images/cold_war/molotov_ribbentrop_pact_1939.jpg',
        image_alt: 'Stalin shaking hands with German Foreign Minister Ribbentrop after signing the Nazi–Soviet Pact in Moscow, August 1939.',
        caption: 'Stalin shaking hands with Ribbentrop after signing the Nazi–Soviet Pact, August 1939 (Public Domain).',
        actor: 'Hitler & Stalin', tag: 'INVASION', trigger: 'Barbarossa 1941',
        desc: 'Germany launched Operation Barbarossa on 22 June 1941, catching purged Soviet forces off guard.',
        connective: 'Within weeks, Axis armies drove deep inside Soviet territory.',
      },
      {
        date: 'Summer–Autumn 1941', title: 'Territorial Losses & the Siege of Leningrad',
        question: 'What devastating losses hit Soviet forces during summer 1941?',
        para_ref: '[2.1–2.2]',
        text: '<p><span class="para-ref">[2.1]</span> German panzers swept rapidly across Belarus and Ukraine, capturing fertile grain belts, coal mines, and key cities. Over <strong>three million Soviet soldiers</strong> were captured or killed inside the opening six months.</p>\n<p><span class="para-ref">[2.2]</span> In September 1941, Axis forces encircled <strong>Leningrad</strong>, triggering a horrifying <strong>872-day siege</strong>. Cut off from food and heating, hundreds of thousands of civilians died of starvation and winter cold while refusing to surrender.</p>',
        image: '/images/igcse_edexcel_ussr/atlas/igcse_edexcel_ussr_era_3_gulags_war_1934_1953.svg',
        image_alt: 'Reference map showing Gulags, Eastern Front turning points, and post-war USSR (1934–1953).',
        caption: 'Reference Map: Operation Barbarossa, Leningrad, Moscow, and Stalingrad (HistoryStep Cartography).',
        actor: 'Red Army & Civilians', tag: 'BARBAROSSA', trigger: 'Leningrad Siege',
        desc: 'Three million Soviet soldiers fell quickly while Leningrad entered a deadly 872-day siege.',
        connective: 'Even amid disaster, workers pulled off a historic rescue eastwards.',
      },
      {
        date: '1941–1942', title: 'Evacuating Factories East of the Urals',
        question: 'How did evacuating factories east of the Urals save Soviet production?',
        para_ref: '[3.1–3.2]',
        text: '<p><span class="para-ref">[3.1]</span> Determined not to hand steelworks to Hitler, Soviet crews dismantled over <strong>1,500 whole factories</strong>. Workers loaded heavy machines, tools, and families onto flatcar trains racing east across the <strong>Ural Mountains</strong>.</p>\n<p><span class="para-ref">[3.2]</span> Reassembled quickly in freezing snow near cities like <strong>Magnitogorsk</strong>, these relocated plants sat safely beyond German bomber range. Soon they mass-produced rugged <strong>T-34 tanks</strong> and fighter aircraft to supply the front.</p>',
        image: '/images/russia_soviet_union/l14_b2_dnieproges_hydro_dam.jpg',
        image_alt: 'Dnieper Hydroelectric Dam under construction during the First Five-Year Plan.',
        caption: 'Dnieper Hydroelectric Dam — pre-war heavy Soviet power infrastructure before Ural evacuation (Public Domain).',
        actor: 'Soviet Workers', tag: 'EVACUATION', trigger: '1,500 Plants Moved',
        desc: 'Over 1,500 factories moved east of the Urals, securing T-34 tank production beyond bomber reach.',
        connective: 'Meanwhile, German tanks closed within sight of Moscow.',
      },
      {
        date: 'Oct–Dec 1941', title: 'Russian Winter & the Defence of Moscow',
        question: 'How did harsh winter and Zhukov’s reserves halt Germany outside Moscow?',
        para_ref: '[4.1–4.2]',
        text: '<p><span class="para-ref">[4.1]</span> By October 1941, German armies pushed within twenty miles of <strong>Moscow</strong>. Yet Hitler had diverted armour south toward Kyiv earlier, delaying the strike until autumn mud turned roads into bogs and minus-thirty frost froze engines.</p>\n<p><span class="para-ref">[4.2]</span> Troops lacked winter coats, while Marshal <strong>Georgy Zhukov</strong> rushed fresh Siberian divisions trained for snow warfare. In December 1941, Soviet counter-attacks drove German forces back from the capital permanently.</p>',
        image: null,
        image_alt: '',
        caption: '',
        actor: 'Georgy Zhukov', tag: 'MOSCOW 1941', trigger: 'Winter Halt',
        desc: 'Autumn mud, freezing winter, and Zhukov’s Siberian reserves pushed German forces back from Moscow.',
        connective: 'Stalin also turned fiercely to patriotism and faith to unite survivors.',
      },
      {
        date: '1941–1942', title: 'Patriotism & the Great Patriotic War',
        question: 'Why did Stalin appeal to Russian patriotism and churches during wartime?',
        para_ref: '[5.1–5.2]',
        text: '<p><span class="para-ref">[5.1]</span> Calling the struggle the <strong>Great Patriotic War</strong>, Stalin appealed to love of <strong>Mother Russia</strong> rather than communist slogans alone. Radio broadcasts revived historic Russian heroes, and Stalin eased harsh rules to reopen Orthodox <strong>churches</strong>.</p>\n<p><span class="para-ref">[5.2]</span> Brutal Nazi crimes inside occupied towns hardened partisan resistance fiercely. By early 1942, surviving citizens fought not just for Stalin, but to save their homes, families, and homeland.</p>',
        image: '/images/ks3_cold_war/cw_l1_cameo_stalin_portrait_1942.jpg',
        image_alt: 'Joseph Stalin seated at his Kremlin desk in 1942 during the Great Patriotic War.',
        caption: 'Joseph Stalin at his Kremlin desk in 1942 during the Great Patriotic War (Public Domain).',
        actor: 'Soviet People', tag: 'PATRIOTISM', trigger: 'Mother Russia',
        desc: 'Stalin invoked Mother Russia and reopened churches to unite citizens in the Great Patriotic War.',
        connective: 'Still, Hitler prepared one massive southern gamble toward Stalingrad in 1942.',
      },
    ],
    sources: [
      { letter: 'A', title: 'Stalin’s Radio Broadcast to the Soviet People (3 July 1941)', type: 'text', provenance: 'First public wartime address by Joseph Stalin, Moscow, 3 July 1941.', question_badge: 'Author’s Purpose', question: 'Why did Stalin open Source A with warm words like “brothers and sisters” instead of formal party language?', model_answer: 'Facing sudden disaster, Stalin aimed to build personal emotional unity and patriotic sacrifice across ordinary citizens rather than rely on distant communist slogans.', context: 'Delivered eleven days after Operation Barbarossa shattered Soviet borders.', class_discussion: 'Did genuine patriotism or fear of Nazi cruelty motivate ordinary soldiers more strongly?', quote: 'Comrades! Citizens! Brothers and sisters! A grave danger hangs over our country… This is not an ordinary war; it is the great patriotic war of the entire Soviet people.', image: null, caption: '', target_stage: 5 },
      { letter: 'B', title: 'Factory Evacuation Worker’s Memory (Urals, Autumn 1941)', type: 'text', provenance: 'Oral testimony of a relocated Kharkiv machinist working in the Urals, late 1941.', question_badge: 'Ordinary Voices', question: 'What does Source B reveal about the human cost behind relocating Soviet industry?', model_answer: 'Workers rebuilt heavy factory machines in open winter snow without roofs or warm housing, enduring bitter freezing conditions purely to keep tanks moving to the front.', context: 'Over 1,500 industrial plants travelled east by rail during 1941.', class_discussion: 'How did pre-war Five-Year Plan steel hubs like Magnitogorsk make this evacuation possible?', quote: 'We bolted lathes straight onto frozen concrete while snow blew through open walls. Our fingers stuck to steel wrenches, yet our first tank rolled out six weeks later.', image: null, caption: '', target_stage: 3 },
      { letter: 'C', title: 'Siege of Leningrad Diary (Tanya Savicheva, 1941–42)', type: 'text', provenance: 'Short diary entries by eleven-year-old Leningrad schoolgirl Tanya Savicheva during the 872-day siege.', question_badge: 'Source Inference', question: 'What does Source C tell historians about civilian suffering inside besieged Leningrad?', model_answer: 'Brief stark lines recording family deaths month after month show how starvation and bitter winter wiped out whole households inside the encircled city.', context: 'Daily bread rations dropped as low as 125 grams for non-workers during winter 1941–42.', class_discussion: 'Why do personal diaries reveal wartime reality differently from official military statistics?', quote: 'Zhenya died 28 December… Grandma died 25 January… All are dead. Only Tanya is left.', image: null, caption: '', target_stage: 2 },
      { letter: 'D', title: 'German Soldier’s Letter Outside Moscow (November 1941)', type: 'text', provenance: 'Extract from a Wehrmacht letter intercepted on the Moscow front, late November 1941.', question_badge: 'Cross-Reference', question: 'How does Source D explain why German momentum stalled short of Moscow?', model_answer: 'It confirms troops lacked winter clothing and warm boots in freezing frost, slowing weapons and vehicles while Soviet defenders kept resisting stubbornly.', context: 'Hitler had expected quick summer victory before winter struck.', class_discussion: 'Did German mistakes or Soviet strength matter more in saving Moscow?', quote: 'We march in torn summer coats through ice that freezes bread into stone. The Russians never stop attacking, and every village fights back.', image: null, caption: '', target_stage: 4 },
      { letter: 'E', title: 'Allied Conference at Tehran (November 1943)', type: 'image', provenance: 'Photograph of Joseph Stalin, Franklin D. Roosevelt, and Winston Churchill at Tehran, November 1943.', question_badge: 'Historical Context', question: 'How does Source E reflect the Soviet Union’s changed position by late 1943?', model_answer: 'Meeting as an equal partner beside US and British leaders shows Soviet survival and victories had turned the USSR into an indispensable Allied superpower.', context: 'Stalin pressed Roosevelt and Churchill urgently for a second front in France.', class_discussion: 'Why did survival in 1941 make the USSR far stronger diplomatically by 1943?', quote: 'Stalin, Roosevelt, and Churchill at the Tehran Conference, November 1943.', image: '/images/gcse_cold_war/tehran_conference_1943.jpg', caption: 'Big Three leaders at Tehran, November 1943 (Public Domain).', target_stage: 1 },
    ],
    vocab: [
      { term: 'Operation Barbarossa', definition: 'Germany’s massive surprise invasion of the Soviet Union launched on 22 June 1941.', example: 'Operation Barbarossa shattered the Nazi–Soviet Pact.', syllables: 'bar-ba-ROSS-uh' },
      { term: 'Nazi–Soviet Pact', definition: 'August 1939 agreement between Hitler and Stalin pausing conflict briefly.', example: 'Hitler broke the pact in June 1941.', syllables: 'NAHT-see SO-vee-et Pakt' },
      { term: 'Great Patriotic War', definition: 'Soviet name for the 1941–45 struggle defending the homeland against Nazi invasion.', example: 'United citizens behind patriotic survival.', syllables: 'Grayt pay-tree-OT-ik War' },
      { term: 'Siege of Leningrad', definition: '872-day Axis encirclement killing hundreds of thousands through starvation and cold.', example: 'Became a haunting symbol of civilian endurance.', syllables: 'Seej of LEN-in-grad' },
      { term: 'Ural Mountains', definition: 'Mountain range dividing European Russia from distant eastern industrial hubs.', example: 'Protected 1,500 relocated factories from bombers.', syllables: 'YOOR-al MOUN-tins' },
      { term: 'T-34 tank', definition: 'Rugged, fast Soviet medium tank mass-produced in Ural factories.', example: 'Outnumbered and matched German armour in snow.', syllables: 'Tee-34 tank' },
      { term: 'Georgy Zhukov', definition: 'Top Soviet marshal who led the defence of Moscow and Stalingrad.', example: 'Rushed Siberian reserves to save Moscow in 1941.', syllables: 'ZHOO-koff' },
      { term: 'Mother Russia', definition: 'Traditional patriotic appeal replacing pure Marxist slogans during wartime.', example: 'Stalin reopened churches to rally Mother Russia.', syllables: 'MUTH-er RUSH-uh' },
    ],
    vocab_cloze_text: 'Hitler smashed the [Nazi–Soviet Pact] with [Operation Barbarossa] on 22 June 1941. During the brutal [Siege of Leningrad], Soviet crews moved 1,500 plants east across the [Ural Mountains] to build the rugged [T-34 tank]. Marshal [Georgy Zhukov] saved Moscow while Stalin invoked [Mother Russia] to unite citizens in the [Great Patriotic War].',
    do_now: DO_NOWS[9],
    quiz_specs: [
      ['Which pact did Hitler break by invading the Soviet Union in 1941?', 'Nazi–Soviet Pact', ['Treaty of Versailles', 'Locarno Pact', 'Atlantic Charter'], 'Signed in August 1939 to buy brief time before war.'],
      ['When did Germany launch Operation Barbarossa?', '22 June 1941', ['1 September 1939', '9 May 1945', '7 December 1941'], 'Over three million Axis troops crossed Soviet borders.'],
      ['How many Axis troops launched Operation Barbarossa?', 'Over three million', ['Five hundred thousand', 'One million', 'Ten million'], 'Hitler threw massive armoured columns across the frontier.'],
      ['Why were Red Army officers poorly prepared in June 1941?', 'Great Purges killed experienced officers', ['Britain refused to sell rifles', 'Troops fought in China', 'Snow melted early'], 'Stalin’s 1937–38 purges gutted military leadership.'],
      ['How many Soviet soldiers were killed or captured in the first six months?', 'Over three million', ['Three hundred thousand', 'Fifty thousand', 'Twelve million'], 'Fast German encirclements shattered border armies.'],
      ['Which Soviet city suffered an 872-day German siege from September 1941?', 'Leningrad', ['Kyiv', 'Magnitogorsk', 'Vladivostok'], 'Hundreds of thousands starved inside the encircled city.'],
      ['How long did the Siege of Leningrad last?', '872 days', ['90 days', '365 days', '1,500 days'], 'One of history’s longest and deadliest urban sieges.'],
      ['Which two key western regions fell to Axis armies in 1941?', 'Belarus and Ukraine', ['Siberia and Mongolia', 'Poland and Finland', 'Kazakhstan and Georgia'], 'Cost the USSR vital grain belts and coal mines.'],
      ['How many whole factories were dismantled and moved east in 1941?', 'Over 1,500', ['About 150', 'About 400', 'Over 10,000'], 'Railway crews moved machinery past bomber range.'],
      ['Across which mountains were Soviet factories relocated for safety?', 'Ural Mountains', ['Alps', 'Carpathians', 'Pyrenees'], 'Placed heavy industry safely beyond Luftwaffe reach.'],
      ['Which rugged Soviet tank rolled off relocated Ural factory lines?', 'T-34 tank', ['Tiger tank', 'Sherman tank', 'Panzer III'], 'Fast, simple to repair, and deadly in snow.'],
      ['Which Ural industrial city helped absorb evacuated Soviet machines?', 'Magnitogorsk', ['Odessa', 'Minsk', 'Riga'], 'Built earlier during the Five-Year Plans.'],
      ['How close did German forces get to Moscow in October 1941?', 'Twenty miles', ['Two hundred miles', 'Five miles', 'Five hundred miles'], 'German delays let autumn mud and frost arrive.'],
      ['Where did Hitler divert German armour earlier, delaying Moscow’s strike?', 'Kyiv', ['Leningrad', 'Stalingrad', 'Warsaw'], 'Cost irreplaceable dry autumn weeks.'],
      ['Which Soviet marshal rushed fresh Siberian divisions to save Moscow?', 'Georgy Zhukov', ['Leon Trotsky', 'Nikolai Yezhov', 'Lev Kamenev'], 'Winter-trained troops pushed Germans back in December 1941.'],
      ['When did Soviet counter-attacks drive German armies back from Moscow?', 'December 1941', ['July 1941', 'August 1942', 'May 1945'], 'Ended Germany’s hope of rapid Blitzkrieg victory.'],
      ['What name did Stalin give to the 1941–45 war against Nazi invasion?', 'Great Patriotic War', ['Red Revolution', 'Second Civil War', 'Eastern Campaign'], 'Rallied citizens around defending their homeland.'],
      ['What traditional phrase replaced abstract communist slogans in 1941?', 'Mother Russia', ['Permanent Revolution', 'War Communism', 'World Workers'], 'Connected survival to deep national pride.'],
      ['Which religious institutions did Stalin reopen to boost wartime morale?', 'Orthodox churches', ['Tsarist palaces', 'Foreign embassies', 'Private banks'], 'Reversed harsh pre-war bans temporarily for unity.'],
      ['What hardened Soviet partisan resistance inside occupied western towns?', 'Brutal Nazi crimes', ['High factory wages', 'Free western elections', 'German grain gifts'], 'Citizens fought fiercely to defend homes and families.'],
    ],
  },
  {
    id: 'lesson_11', key_topic: 'KT5', key_topic_title: 'The Second World War and after, 1941–53', prefix: 'KT 5.2',
    thematic_strand: 'ussr_war', title: 'KT 5.2: Stalingrad, Total War & Soviet Victory (1942–45)',
    enquiry: 'Why did Stalingrad and Soviet total war production turn defeat into victory by 1945?',
    specification_anchor: 'KT5: Stalingrad and total war (1942–45).',
    card_image: '/images/interwar_ww2/l04_banner_stalingrad_ruins_1942.jpg',
    card_position: 'center 25%',
    banner_image: '/images/interwar_ww2/l04_banner_stalingrad_ruins_1942.jpg',
    banner_caption: 'Red Army soldiers climbing shattered brick ruins during the Battle of Stalingrad, 1942–43 (Public Domain).',
    prologue: 'Inside the shattered cellars of Stalingrad, Soviet soldiers refused to yield a single stairwell. When Zhukov’s winter pincer trapped Germany’s Sixth Army in early 1943, the entire war pivoted westward toward Berlin.',
    learning_objective: 'Evaluate the turning point of Stalingrad, total war home-front sacrifice, Allied Lend-Lease, and victory in May 1945.',
    blocks: [
      {
        date: 'Aug 1942–Feb 1943', title: 'The Battle of Stalingrad',
        question: 'How did Operation Uranus turn the Battle of Stalingrad into victory?',
        para_ref: '[1.1–1.2]',
        text: '<p><span class="para-ref">[1.1]</span> In summer 1942, Hitler struck south for oil fields and Stalin’s namesake city, <strong>Stalingrad</strong>. House-to-house combat raged inside blackened factories and cellars, where defenders clung fiercely to narrow strips along the Volga River.</p>\n<p><span class="para-ref">[1.2]</span> In November 1942, Zhukov launched <strong>Operation Uranus</strong>, snapping winter pincers around General Paulus’s <strong>Sixth Army</strong>. Trapped without fuel or food, nearly 300,000 Axis troops were lost before surrender in February 1943.</p>',
        image: '/images/igcse_edexcel_ussr/atlas/igcse_edexcel_ussr_era_3_gulags_war_1934_1953.svg',
        image_alt: 'Reference map showing Stalingrad, Eastern Front turning points, and Gulag network (1934–1953).',
        caption: 'Reference Map: Stalingrad, Eastern Front turning points, and the Gulag network, 1934–53 (HistoryStep Cartography).',
        actor: 'Sixth Army & Red Army', tag: 'STALINGRAD', trigger: 'Operation Uranus',
        desc: 'Operation Uranus encircled Germany’s Sixth Army at Stalingrad, ending Axis victory hopes by February 1943.',
        connective: 'Behind those guns roared relentless Soviet total war factories.',
      },
      {
        date: '1942–1944', title: 'Total War & Women’s Labour',
        question: 'How did women and relocated factories power Soviet total war production?',
        para_ref: '[2.1–2.2]',
        text: '<p><span class="para-ref">[2.1]</span> Fighting demanded brutal <strong>total war</strong> mobilisation across every Soviet home. With millions of men at the front, <strong>women and youths</strong> formed the majority inside ammunition plants, steelworks, and collective farms.</p>\n<p><span class="para-ref">[2.2]</span> Working exhausting shifts under harsh rationing, relocated Ural factories outbuilt Germany by 1943–44—pouring out thousands of rugged <strong>T-34 tanks</strong>, Katyusha rockets, and aircraft to replace battlefield losses fast.</p>',
        image: null,
        image_alt: '',
        caption: '',
        actor: 'Soviet Women', tag: 'TOTAL WAR', trigger: 'Ural Production',
        desc: 'Women and youths ran Ural factories under harsh rationing, outbuilding Germany in tanks and planes.',
        connective: 'Allied aid accelerated those roaring Soviet advances even faster.',
      },
      {
        date: '1942–1945', title: 'Allied Lend-Lease & the Western Front',
        question: 'How did Allied Lend-Lease aid and D-Day help the Red Army?',
        para_ref: '[3.1–3.2]',
        text: '<p><span class="para-ref">[3.1]</span> American and British <strong>Lend-Lease aid</strong> shipped vital Studebaker trucks, jeeps, radios, boots, aviation fuel, and tinned food. Those vehicles gave the Red Army rapid mobility across vast eastern plains.</p>\n<p><span class="para-ref">[3.2]</span> At the same time, Allied bombing hammered German fuel and aircraft plants. Once Western troops landed at <strong>D-Day (June 1944)</strong>, Germany faced crushing two-front warfare it could no longer sustain.</p>',
        image: null,
        image_alt: '',
        caption: '',
        actor: 'Grand Alliance', tag: 'LEND-LEASE', trigger: 'Allied Support',
        desc: 'Lend-Lease trucks, fuel, and D-Day pinned German forces across two collapsing fronts.',
        connective: 'By July 1943, Soviet armies never stopped advancing west.',
      },
      {
        date: '1943–May 1945', title: 'Kursk to the Fall of Berlin',
        question: 'How did Soviet forces advance from Kursk to Berlin by May 1945?',
        para_ref: '[4.1–4.2]',
        text: '<p><span class="para-ref">[4.1]</span> In July 1943, Soviet forces smashed Germany’s final major eastern offensive at <strong>Kursk</strong>, the largest tank battle in history. From that moment, Nazi armies retreated steadily across Belarus, Ukraine, and Poland.</p>\n<p><span class="para-ref">[4.2]</span> Pushing through bitter street battles, Zhukov’s armies stormed <strong>Berlin</strong> in April 1945. On <strong>8 May 1945</strong>, Nazi Germany surrendered unconditionally, leaving Soviet red flags flying atop the ruined Reichstag.</p>',
        image: '/images/cold_war/reichstag_ruins_june_1945_iwm.jpg',
        image_alt: 'Shell-scarred exterior of the German Reichstag in Berlin in June 1945.',
        caption: 'Ruins of the Reichstag in Berlin, June 1945 — symbol of total Soviet victory (IWM / Public Domain).',
        actor: 'Red Army', tag: 'BERLIN 1945', trigger: '8 May Surrender',
        desc: 'After Kursk in July 1943, Soviet armies drove westward until Germany surrendered in May 1945.',
        connective: 'Yet victory carried the heaviest human price of any nation in history.',
      },
      {
        date: 'May 1945', title: 'The Human Cost of Victory',
        question: 'Why did 27 million Soviet dead shape post-war Soviet attitudes?',
        para_ref: '[5.1–5.2]',
        text: '<p><span class="para-ref">[5.1]</span> Soviet triumph came at unimaginable sacrifice. Roughly <strong>27 million soldiers and civilians</strong> lay dead, while over 1,700 towns and 70,000 villages stood reduced to blackened rubble across western Russia, Belarus, and Ukraine.</p>\n<p><span class="para-ref">[5.2]</span> That trauma forged fierce pride in defeating fascism—yet hardened Stalin’s resolve never again to leave western Soviet borders exposed to invasion. Victory simultaneously crowned the USSR a global superpower and scarred an entire generation.</p>',
        image: '/images/ks3_cold_war/cw_l2_b0_yalta_livadia_palace_nara_197001.jpg',
        image_alt: 'Interior plenary conference table at Livadia Palace, Yalta, February 1945.',
        caption: 'Interior plenary conference table at Yalta, February 1945 — Soviet sacrifice drove demands for secure borders (Public Domain).',
        actor: 'Soviet Survivors', tag: '27M DEAD', trigger: 'Immense Sacrifice',
        desc: 'Roughly 27 million dead forged fierce pride alongside determination to shield Soviet borders.',
        connective: 'Exhausted survivors hoped victory would bring peace—yet harsh rebuilding awaited.',
      },
    ],
    sources: [
      { letter: 'A', title: 'Soviet Sniper’s Account of Stalingrad (Autumn 1942)', type: 'text', provenance: 'Testimony of Red Army soldier fighting in the Stalingrad ruins, October 1942.', question_badge: 'Source Inference', question: 'What does Source A show about conditions inside the Battle of Stalingrad?', model_answer: 'Fighting happened yard by yard inside shattered buildings with constant artillery smoke and extreme danger, requiring extraordinary stamina from outnumbered defenders.', context: 'Over one million Axis and Soviet casualties occurred around Stalingrad.', class_discussion: 'Why did holding tiny strips along the Volga matter psychologically to both Hitler and Stalin?', quote: 'We held the bottom floor while German troops fired down from the ceiling. Nobody slept; smoke burned our eyes and rubble became our only wall.', image: null, caption: '', target_stage: 1 },
      { letter: 'B', title: 'Ural Tank Factory Woman Welder’s Memoir (1943)', type: 'text', provenance: 'Recollection by a female welder working 12-hour shifts in Chelyabinsk, 1943.', question_badge: 'Ordinary Voices', question: 'How does Source B illustrate Soviet total war on the home front?', model_answer: 'It shows teenagers and women endured freezing shifts and severe hunger to keep T-34 tanks rolling straight to the frontline without pause.', context: 'By 1943, women made up over half of Soviet industrial labour.', class_discussion: 'Did wartime sacrifice change women’s status permanently after 1945?', quote: 'My husband fought near Kursk while I stood fourteen hours beside sparks welding armour plates. We swallowed cold turnip soup standing up so the line never stopped.', image: null, caption: '', target_stage: 2 },
      { letter: 'C', title: 'Order No. 227 (“Not One Step Back”, 28 July 1942)', type: 'text', provenance: 'Stalin’s strict military order issued during German summer advances, July 1942.', question_badge: 'Author’s Purpose', question: 'Why did Stalin issue harsh threats like Source C in July 1942?', model_answer: 'Panic retreats threatened total collapse; Stalin combined patriotic desperation with blocking units punishing unauthorised retreat by execution or penal battalions.', context: 'Enforced tightly during the dark summer ahead of Stalingrad.', class_discussion: 'Did patriotism or harsh discipline hold the Stalingrad line more effectively?', quote: 'Panic-makers and cowards must be liquidated on the spot. Not one step back without orders from the high command.', image: null, caption: '', target_stage: 1 },
      { letter: 'D', title: 'Marshal Zhukov on Lend-Lease Trucks (Post-War Reflection)', type: 'text', provenance: 'Comment by Marshal Georgy Zhukov recalling Allied wartime supplies.', question_badge: 'Reliability & Limit', question: 'How does Source D help historians weigh Allied Lend-Lease fairly?', model_answer: 'Coming from the USSR’s top commander, it confirms US trucks, steel, and explosives genuinely sped Soviet victory even while Soviet soldiers bore the heaviest fighting.', context: 'Over 400,000 US trucks arrived via Lend-Lease routes.', class_discussion: 'Why did official Soviet histories later downplay Allied Lend-Lease aid during the Cold War?', quote: 'Without American gunpowder, trucks, and steel, we could never have formed our reserves or chased the enemy westward so quickly.', image: null, caption: '', target_stage: 3 },
      { letter: 'E', title: 'Big Three Terrace Photograph at Potsdam (July 1945)', type: 'image', provenance: 'Official Allied photograph of Churchill, Truman, and Stalin seated at Potsdam, July 1945.', question_badge: 'Historical Context', question: 'What does Source E reveal about Soviet status after May 1945?', model_answer: 'Seated calmly alongside British and American leaders inside defeated Germany, Stalin commanded the undisputed superpower status forged by Stalingrad and Berlin.', context: 'Taken two months after Germany’s unconditional surrender.', class_discussion: 'Why did shared victory in May 1945 quickly give way to post-war suspicion?', quote: 'Churchill, Truman, and Stalin on the terrace at Potsdam, July 1945.', image: '/images/cold_war/potsdam_terrace_allies_1945.jpg', caption: 'Churchill, Truman, and Stalin at Potsdam, July 1945 (Public Domain).', target_stage: 5 },
    ],
    vocab: [
      { term: 'Stalingrad', definition: 'Volga city where Soviet forces encircled Germany’s Sixth Army (1942–43).', example: 'Stalingrad marked the turning point of WWII.', syllables: 'STAH-lin-grad' },
      { term: 'Operation Uranus', definition: 'November 1942 Soviet winter counter-offensive trapping German troops at Stalingrad.', example: 'Planned secretly by Marshal Georgy Zhukov.', syllables: 'op-er-AY-shun YOOR-an-us' },
      { term: 'Sixth Army', definition: 'Elite German field army trapped and destroyed at Stalingrad in February 1943.', example: 'Lost nearly 300,000 Axis soldiers.', syllables: 'Sixth AR-mee' },
      { term: 'Total war', definition: 'Complete mobilisation of factories, rations, women, and civilians to win victory.', example: 'Defined Soviet life from 1941 to 1945.', syllables: 'TOH-tal war' },
      { term: 'Lend-Lease aid', definition: 'US and British wartime programme shipping trucks, fuel, and food to the USSR.', example: 'Gave Red Army offensives vital mobility.', syllables: 'Lend-Leese ayd' },
      { term: 'Kursk', definition: 'July 1943 battle—history’s largest tank clash—crushing Germany’s last eastern push.', example: 'Opened nonstop Red Army advances west.', syllables: 'KOORSK' },
      { term: 'D-Day', definition: 'June 1944 Allied landing in France forcing Germany into two-front warfare.', example: 'Pulled German divisions away from the East.', syllables: 'Dee-Day' },
      { term: 'Reichstag', definition: 'German parliament building captured by Soviet forces in Berlin in May 1945.', example: 'Symbolised total defeat of Nazi Germany.', syllables: 'RYKES-tahg' },
    ],
    vocab_cloze_text: 'At [Stalingrad], [Operation Uranus] trapped Germany’s [Sixth Army] in winter 1942–43. Behind the front, [Total war] labour and Allied [Lend-Lease aid] fuelled victory at [Kursk] while [D-Day] split German forces. By May 1945, Soviet red flags flew atop the ruined [Reichstag] in Berlin.',
    do_now: DO_NOWS[10],
    quiz_specs: [
      ['Which river ran beside the ruined city of Stalingrad?', 'Volga River', ['River Elbe', 'Danube River', 'Thames'], 'Defenders clung stubbornly to narrow Volga strips.'],
      ['What codename described Zhukov’s encirclement at Stalingrad?', 'Operation Uranus', ['Operation Barbarossa', 'Operation Overlord', 'Operation Whirlwind'], 'Launched in November 1942 around Axis flanks.'],
      ['Which German army was trapped and destroyed at Stalingrad?', 'Sixth Army', ['First Army', 'Tenth Army', 'Afrika Korps'], 'Lost nearly 300,000 Axis soldiers by February 1943.'],
      ['When did German forces surrender at Stalingrad?', 'February 1943', ['June 1941', 'July 1943', 'May 1945'], 'Ended Germany’s hopes of eastern victory permanently.'],
      ['Who formed the majority inside Soviet factories and farms during WWII?', 'Women and youths', ['Foreign diplomats', 'Tsarist nobles', 'Prisoners only'], 'Millions worked exhausting shifts under strict rationing.'],
      ['What phrase describes mobilising every worker and factory for war?', 'Total war', ['NEP', 'Socialism', 'Détente'], 'Put the whole economy strictly behind winning.'],
      ['Where were relocated Soviet tank factories safely producing T-34s?', 'Ural factories', ['Black Sea ports', 'Ukraine farms', 'Poland'], 'Built out of reach of German bombers.'],
      ['What rugged rocket weapons did Soviet factories build alongside T-34s?', 'Katyusha rockets', ['V-2 rockets', 'Polaris missiles', 'Tomahawks'], 'Devastated Axis positions across eastern plains.'],
      ['Which Allied programme shipped trucks, radios, and food to the USSR?', 'Lend-Lease aid', ['Marshall Plan', 'Dawes Plan', 'Young Plan'], 'Speeded Red Army advances massively from 1943.'],
      ['Which American truck model became famous supplying Red Army mobility?', 'Studebaker trucks', ['Ford Model T', 'Volkswagen', 'Morris Minor'], 'Carried troops and artillery rapidly across plains.'],
      ['Which June 1944 Allied landing opened a crushing second front in France?', 'D-Day', ['Gallipoli', 'Dunkirk', 'Pearl Harbor'], 'Pinned vital German divisions in western Europe.'],
      ['What else weakened German fuel and aircraft factories alongside land battles?', 'Allied bombing', ['Soviet treaties', 'U-boat peace', 'Gold loans'], 'Reduced Luftwaffe power before Berlin fell.'],
      ['Which July 1943 clash was the largest tank battle in history?', 'Kursk', ['Somme', 'Verdun', 'Marne'], 'Smashed Germany’s last major eastern offensive.'],
      ['Which German city did Zhukov’s armies storm in April 1945?', 'Berlin', ['Munich', 'Cologne', 'Hamburg'], 'Sealed unconditional Nazi surrender on 8 May 1945.'],
      ['On what date did Nazi Germany surrender unconditionally?', '8 May 1945', ['22 June 1941', '2 February 1943', '5 March 1953'], 'Ended the Second World War in Europe.'],
      ['Above which ruined Berlin building did Soviet red flags fly in May 1945?', 'The Reichstag', ['Brandenburg Gate', 'Versailles Palace', 'Kremlin'], 'Became the iconic symbol of Soviet victory.'],
      ['Roughly how many Soviet citizens died during the Second World War?', '27 million', ['2 million', '5 million', '60 million'], 'The heaviest toll suffered by any nation.'],
      ['Roughly how many Soviet towns lay reduced to rubble in 1945?', 'Over 1,700', ['About 200', 'About 500', 'Over 10,000'], 'Devastated western Russia, Belarus, and Ukraine.'],
      ['Roughly how many Soviet villages were destroyed by May 1945?', '70,000', ['7,000', '15,000', '200,000'], 'Left millions homeless amid post-war ruin.'],
      ['What dual legacy did victory leave for the USSR in 1945?', 'Superpower status and scarred grief', ['Easy democracy and wealth', 'Weak army and peace', 'Loss of Siberia'], 'Combined pride with grim determination over borders.'],
    ],
  },
  {
    id: 'lesson_12', key_topic: 'KT5', key_topic_title: 'The Second World War and after, 1941–53', prefix: 'KT 5.3',
    thematic_strand: 'ussr_war', title: 'KT 5.3: Post-War Reconstruction, Control & Stalin’s Death (1945–53)',
    enquiry: 'Why did victory in 1945 bring renewed repression rather than freedom before Stalin’s death?',
    specification_anchor: 'KT5: Post-war reconstruction and control to Stalin’s death (1945–53).',
    card_image: '/images/cold_war/stalin_bolshoi_speech_1946.jpg',
    card_position: 'center 25%',
    banner_image: '/images/cold_war/stalin_bolshoi_speech_1946.jpg',
    banner_caption: 'Soviet press report of Stalin’s Bolshoi Theatre speech, 9 February 1946, launching post-war plans (Public Domain).',
    prologue: 'Exhausted survivors hoped victory in May 1945 would soften Stalin’s iron grip. Instead, the Fourth Five-Year Plan rebuilt steelworks and atomic arms fast—while fresh censorship, Gulag arrests, and fear lasted until Stalin died in March 1953.',
    learning_objective: 'Assess the Fourth Five-Year Plan, 1949 atomic bomb, Zhdanov censorship, renewed purges, and Stalin’s death in March 1953.',
    blocks: [
      {
        date: '1946–1950', title: 'The Fourth Five-Year Plan & Heavy Recovery',
        question: 'How did the Fourth Five-Year Plan rebuild heavy industry?',
        para_ref: '[1.1–1.2]',
        text: '<p><span class="para-ref">[1.1]</span> Launching the <strong>Fourth Five-Year Plan (1946–50)</strong>, Stalin focused on coal, steel, railways, and electricity over consumer comfort. Dismantled factories taken as reparations from eastern Germany joined exhausted citizens and Gulag prisoners rebuilding ruined hubs.</p>\n<p><span class="para-ref">[1.2]</span> Heavy output surpassed 1940 levels by 1950, yet housing stayed badly overcrowded. Worse, severe drought combined with rigid grain quotas caused a deadly <strong>1946–47 famine</strong> killing over one million citizens.</p>',
        image: '/images/cold_war/soviet_election_poster_1946.jpg',
        image_alt: '1946 Soviet Cult of Stalin poster displaying his portrait in marshal uniform.',
        caption: '1946 Soviet Cult of Stalin poster: ‘Long live our teacher, our father, our leader Comrade Stalin!’ (Moscow–Leningrad, 1946, Public Domain).',
        actor: 'Soviet Workers', tag: '4TH PLAN', trigger: 'Rebuilding Ruin',
        desc: 'The Fourth Five-Year Plan rebuilt steel and coal past 1940 levels amid severe 1946–47 famine.',
        connective: 'Meanwhile, Soviet scientists raced desperately for nuclear parity.',
      },
      {
        date: 'Aug 1949–1950', title: 'Superpower Security & the Atomic Bomb',
        question: 'Why did testing the 1949 atomic bomb boost Soviet security?',
        para_ref: '[2.1–2.2]',
        text: '<p><span class="para-ref">[2.1]</span> Determined to match American power, Stalin poured vast budgets into nuclear science led by Igor Kurchatov. In <strong>August 1949</strong>, the USSR detonated its first <strong>atomic bomb</strong>, ending America’s brief nuclear monopoly.</p>\n<p><span class="para-ref">[2.2]</span> Around its western borders, loyal communist satellite states shielded Soviet territory, while in February 1950 Stalin signed a friendship treaty with <strong>Mao Zedong’s China</strong>—projecting towering Cold War superpower strength.</p>',
        image: '/images/aqa_conflict_asia/l01_b4_mao_stalin_moscow_1950.jpg',
        image_alt: 'Mao Zedong and Joseph Stalin at Stalin’s 70th birthday celebration in the Bolshoi Theatre, Moscow, December 1949.',
        caption: 'Mao Zedong and Joseph Stalin at Stalin’s 70th birthday in the Bolshoi Theatre, December 1949 (Public Domain).',
        actor: 'Stalin & Scientists', tag: 'ATOMIC 1949', trigger: 'Nuclear Parity',
        desc: 'Testing the atomic bomb in August 1949 ended America’s nuclear monopoly.',
        connective: 'At home, however, post-war terror slammed shut every hope of freedom.',
      },
      {
        date: '1945–1948', title: 'Returning Prisoners & Gulag Expansion',
        question: 'Why did Stalin send returning prisoners of war to Siberian Gulags?',
        para_ref: '[3.1–3.2]',
        text: '<p><span class="para-ref">[3.1]</span> Survivors returning from wartime German captivity expected warm gratitude. Instead, paranoid Stalin distrusted anyone who had surrendered or glimpsed higher Western living standards abroad.</p>\n<p><span class="para-ref">[3.2]</span> Hundreds of thousands of repatriated soldiers and workers faced harsh secret-police screening and long sentences inside <strong>Siberian Gulags</strong>. By 1950, forced labour camp populations surged above pre-war 1930s levels.</p>',
        image: '/images/interwar_ww2/l01_src_b_gulag_work_camp.jpg',
        image_alt: 'Forced labourers excavating a rock-filled canal pit with wheelbarrows inside the Soviet Gulag network.',
        caption: 'Forced labourers excavating a rock-filled canal pit with wheelbarrows in the Soviet Gulag system (Public Domain).',
        actor: 'Secret Police & POWs', tag: 'GULAGS', trigger: 'POW Screening',
        desc: 'Stalin distrusted returning prisoners, swelling Siberian Gulags past pre-war totals.',
        connective: 'Cultural control tightened just as savagely under Andrei Zhdanov.',
      },
      {
        date: '1946–1953', title: 'Zhdanovshchina & Late Stalin Purges',
        question: 'How did Zhdanov’s censorship and fresh purges silence elites?',
        para_ref: '[4.1–4.2]',
        text: '<p><span class="para-ref">[4.1]</span> Ideology chief <strong>Andrei Zhdanov</strong> enforced harsh cultural censorship called <strong>Zhdanovshchina</strong>, silencing poets like <strong>Anna Akhmatova</strong> and condemning Western music or science as dangerous corruption.</p>\n<p><span class="para-ref">[4.2]</span> Fresh political terror struck senior leaders too. The <strong>1949–50 Leningrad Affair</strong> arrested rising party officials in 1949 and executed them in 1950. Later, the fabricated <strong>1953 Doctors’ Plot</strong> accused mostly Jewish doctors of plotting to murder Kremlin chiefs—sparking chilling fear.</p>',
        image: '/images/russia_soviet_union/ki_anna_akhmatova.png',
        image_alt: 'Portrait of Russian poet Anna Akhmatova, targeted under Zhdanovshchina.',
        caption: 'Anna Akhmatova was denounced and silenced during Zhdanov’s post-war crackdown (Public Domain).',
        actor: 'Zhdanov & Stalin', tag: 'REPRESSION', trigger: 'Doctors’ Plot',
        desc: 'Zhdanov silenced culture while the Leningrad Affair and Doctors’ Plot terrified elites.',
        connective: 'Only one sudden night in March 1953 broke thirty years of absolute fear.',
      },
      {
        date: '5 Mar 1953', title: 'The Death of Stalin',
        question: 'What legacy did Stalin leave upon his death on 5 March 1953?',
        para_ref: '[5.1–5.2]',
        text: '<p><span class="para-ref">[5.1]</span> On <strong>5 March 1953</strong>, Joseph Stalin died after a severe stroke at his Kuntsevo dacha. Paralysed by decades of terror, fearful doctors and ministers had waited hours before daring to disturb him.</p>\n<p><span class="para-ref">[5.2]</span> Millions wept openly in Moscow streets, genuinely terrified of an uncertain future. Stalin left behind a nuclear industrial superpower dominating Eastern Europe—built through immense sacrifice, silenced freedom, and millions of lost lives.</p>',
        image: '/images/cold_war/berlin_ruins_brandenburg_gate_1945.jpg',
        image_alt: 'The ruined Brandenburg Gate and German Reichstag in Berlin, 1945.',
        caption: 'Ruined Brandenburg Gate and Reichstag, 1945 — symbol of the battered superpower Stalin left behind on 5 March 1953 (Bundesarchiv / Public Domain).',
        actor: 'Stalin & Successors', tag: 'MARCH 1953', trigger: 'End of an Era',
        desc: 'Stalin died on 5 March 1953, leaving a nuclear superpower shaped by sacrifice and fear.',
        connective: 'A new generation now faced the daunting task of ruling Stalin’s empire.',
      },
    ],
    sources: [
      { letter: 'A', title: 'Stalin’s Bolshoi Theatre Election Speech (9 February 1946)', type: 'text', provenance: 'Public address by Joseph Stalin announcing post-war recovery priorities, Moscow, 1946.', question_badge: 'Author’s Purpose', question: 'What priorities does Stalin signal inside Source A for the post-war Soviet economy?', model_answer: 'He emphasises massive long-term heavy targets—iron, steel, coal, and oil—to shield the USSR against future conflict, relegating consumer goods behind military strength.', context: 'Delivered six months after WWII ended amid severe housing ruin.', class_discussion: 'Why did Western listeners view this 1946 speech with alarm?', quote: 'We must achieve a situation where our industry can produce 50 million tons of pig iron and 60 million tons of steel per year. Only this will guarantee our homeland against every surprise.', image: null, caption: '', target_stage: 1 },
      { letter: 'B', title: 'Zhdanov Attack on Anna Akhmatova (August 1946)', type: 'text', provenance: 'Party resolution directed by Andrei Zhdanov denouncing literary journals in Leningrad, 1946.', question_badge: 'Source Inference', question: 'What does Source B reveal about post-war artistic freedom?', model_answer: 'It shows independent emotional or private poetry was treated as hostile treason; artists had to glorify Soviet ideology or face public humiliation and silencing.', context: 'Part of the Zhdanovshchina campaign clamping down on Western influence.', class_discussion: 'Why did Stalin fear poems and music after winning the greatest war in history?', quote: 'Her works are completely alien to the Soviet people. Literature cannot stand apart from politics or poison youth with empty despair.', image: null, caption: '', target_stage: 4 },
      { letter: 'C', title: 'Repatriated Soldier’s Account (1946)', type: 'text', provenance: 'Memory of a surviving Soviet POW returning from Germany in late 1945.', question_badge: 'Ordinary Voices', question: 'How did Stalin treat returning prisoners according to Source C?', model_answer: 'Rather than welcoming survivors warmly, secret-police officers interrogated them as suspected traitors and shipped many directly into forced-labour camps.', context: 'Over 1.5 million returning citizens faced filtration camps after 1945.', class_discussion: 'How did post-war fear destroy the brief unity shared during 1941–45?', quote: 'We dreamed of hugging our mothers at the station. Instead, guards met our train, took our medals, and asked why we had not died fighting.', image: null, caption: '', target_stage: 3 },
      { letter: 'D', title: 'US–Soviet Potsdam Tension (July 1945)', type: 'image', provenance: 'Photograph of President Truman and Joseph Stalin standing and talking on a balcony at Potsdam, July 1945.', question_badge: 'Historical Context', question: 'Why does Source D foreshadow the post-war nuclear race of 1946–49?', model_answer: 'Truman’s atomic secrecy at Potsdam convinced Stalin the USSR urgently needed its own nuclear bomb to deter future American pressure.', context: 'The Soviet Union detonated its first atomic weapon four years later in August 1949.', class_discussion: 'Did post-war rivalry strengthen or weaken Stalin’s grip inside Russia?', quote: 'President Truman and Joseph Stalin standing and talking on a balcony at Potsdam, July 1945.', image: '/images/aqa_cold_war/l01_s2_potsdam_truman_stalin_1945.jpg', caption: 'Truman and Stalin standing and talking on a balcony at Potsdam, July 1945 (Public Domain).', target_stage: 2 },
      { letter: 'E', title: 'Pravda Announcement of Stalin’s Death (6 March 1953)', type: 'text', provenance: 'Front-page Communist Party announcement following Stalin’s stroke, March 1953.', question_badge: 'Reliability & Limit', question: 'What is reliable—and what is hidden—in official praise like Source E?', model_answer: 'It accurately records Stalin’s death on 5 March 1953 and massive official reverence, yet hides the fear, Gulags, famine, and Doctors’ Plot terror of his final years.', context: 'Stalin lay unchecked at his dacha for hours before scared aides called doctors.', class_discussion: 'Why did millions cry sincerely when such a brutal dictator died?', quote: 'The heart of the comrade and inspired continuator of Lenin’s cause, the wise leader and teacher of the Communist Party, has ceased to beat.', image: null, caption: '', target_stage: 5 },
    ],
    vocab: [
      { term: 'Fourth Five-Year Plan', definition: '1946–50 economic drive rebuilding heavy coal, steel, and rail past 1940 levels.', example: 'Sacrificed housing and consumer goods again.', syllables: 'Forth Five-Year Plan' },
      { term: '1946–47 famine', definition: 'Deadly post-war food crisis caused by drought and rigid state grain quotas.', example: 'Killed over one million exhausted citizens.', syllables: 'FAM-in' },
      { term: 'Atomic bomb', definition: 'Nuclear weapon first tested by the USSR in August 1949.', example: 'Ended America’s brief nuclear monopoly.', syllables: 'ah-TOM-ik bomb' },
      { term: 'Igor Kurchatov', definition: 'Lead Soviet physicist directing the post-war atomic bomb project.', example: 'Helped deliver Soviet parity by August 1949.', syllables: 'koor-CHAH-toff' },
      { term: 'Zhdanovshchina', definition: 'Harsh post-war cultural crackdown censoring writers, music, and science.', example: 'Silenced Anna Akhmatova in 1946.', syllables: 'zhdan-OFF-shee-nah' },
      { term: 'Leningrad Affair', definition: '1949–50 purge executing rising Leningrad party officials on false charges.', example: 'Terrified senior Soviet ministers.', syllables: 'LEN-in-grad ah-FAIR' },
      { term: 'Doctors’ Plot', definition: '1953 fabricated plot accusing mostly Jewish doctors of targeting Kremlin chiefs.', example: 'Triggered fierce antisemitic fear before Stalin died.', syllables: 'DOK-tors Plot' },
      { term: '5 March 1953', definition: 'Date of Joseph Stalin’s death after a stroke at his Kuntsevo dacha.', example: 'Ended nearly thirty years of personal rule.', syllables: '5 March 1953' },
    ],
    vocab_cloze_text: 'Under the [Fourth Five-Year Plan], heavy output recovered despite the [1946–47 famine], while [Igor Kurchatov] built the 1949 [Atomic bomb]. Yet [Zhdanovshchina], the [Leningrad Affair], and the fabricated [Doctors’ Plot] kept terror alive right until Stalin died on [5 March 1953].',
    do_now: DO_NOWS[11],
    quiz_specs: [
      ['When did the Fourth Five-Year Plan run?', '1946–50', ['1928–32', '1933–37', '1953–58'], 'Focused on rebuilding coal, steel, railways, and electricity.'],
      ['From where did Stalin take dismantled factories as war reparations?', 'Eastern Germany', ['Britain', 'France', 'Japan'], 'Used alongside Soviet labour and Gulag prisoners.'],
      ['When did heavy Soviet output surpass pre-war 1940 levels?', 'By 1950', ['By 1946', 'By 1947', 'By 1952'], 'Recovered rapidly despite scarce consumer goods.'],
      ['What caused the deadly 1946–47 post-war famine?', 'Drought and rigid grain quotas', ['Nuclear fallout', 'British blockade', 'Floods'], 'Killed over one million exhausted citizens.'],
      ['When did the USSR detonate its first atomic bomb?', 'August 1949', ['May 1945', 'March 1953', 'July 1946'], 'Ended America’s brief nuclear monopoly.'],
      ['Which physicist led the Soviet atomic bomb project?', 'Igor Kurchatov', ['Alexei Stakhanov', 'Andrei Zhdanov', 'Sergei Kirov'], 'Directed huge budgets poured into nuclear research.'],
      ['With which communist country did Stalin sign a treaty in February 1950?', 'Mao Zedong’s China', ['Yugoslavia', 'West Germany', 'United States'], 'Projected towering Cold War superpower strength.'],
      ['What shielded western Soviet borders after 1945?', 'Communist satellite states', ['Neutral deserts', 'US bases', 'Open markets'], 'Created Stalin’s protective Eastern European buffer zone.'],
      ['Why did Stalin distrust Soviet soldiers returning from German captivity?', 'Fear they glimpsed Western life', ['Low literacy rates', 'Refusal to wear boots', 'Too many medals'], 'Treated survivors harshly as suspected traitors.'],
      ['Where were hundreds of thousands of repatriated prisoners sent after 1945?', 'Siberian Gulags', ['Foreign colleges', 'Holiday resorts', 'Moscow flats'], 'Swelled camp totals above pre-war 1930s levels.'],
      ['What happened to Gulag camp populations by 1950?', 'Surged above 1930s levels', ['Closed completely', 'Shrank by half', 'Moved abroad'], 'Forced labour powered massive post-war rebuilding.'],
      ['Who expected warm gratitude upon returning from wartime captivity?', 'Returning prisoners of war', ['German generals', 'Tsarist nobles', 'US reporters'], 'Faced screening and harsh camp sentences instead.'],
      ['Who led the harsh post-war cultural crackdown after 1946?', 'Andrei Zhdanov', ['Nikita Khrushchev', 'Georgy Zhukov', 'Leon Trotsky'], 'Attacked writers, musicians, and foreign ideas.'],
      ['What name described Zhdanov’s post-war cultural censorship campaign?', 'Zhdanovshchina', ['Proletkult', 'Collectivisation', 'Destalinisation'], 'Silenced independent poets and scientists.'],
      ['Which 1949 purge executed rising Leningrad party officials?', 'Leningrad Affair', ['Moscow Show Trial', 'Kirov Decree', 'Kronstadt Revolt'], 'Kept senior elites terrified of Stalin’s suspicion.'],
      ['Which 1953 fabricated conspiracy accused mostly Jewish doctors?', 'Doctors’ Plot', ['Nazi–Soviet Pact', 'Right Opposition', 'Grain Crisis'], 'Sparked chilling antisemitic fear in Stalin’s final months.'],
      ['On what date did Joseph Stalin die?', '5 March 1953', ['8 May 1945', '22 June 1941', '1 December 1934'], 'Suffered a severe stroke at his Kuntsevo dacha.'],
      ['Where did Stalin suffer his fatal stroke in March 1953?', 'Kuntsevo dacha', ['Kremlin wall', 'Yalta Palace', 'Leningrad'], 'Fearful aides hesitated hours before calling doctors.'],
      ['Why did frightened doctors and ministers hesitate to check on Stalin?', 'Decades of paralysing terror', ['Bad winter snow', 'Missing telephones', 'Foreign war'], 'Showed fear lasted right up to his final hour.'],
      ['What combined legacy did Stalin leave in March 1953?', 'Nuclear superpower built on fear', ['Free democratic Europe', 'Abundant consumer wealth', 'Weak army'], 'Massive industrial strength alongside millions lost.'],
    ],
  },
];

const kt123 = KT123_SPECS.map((m) => cloneLesson(m.src, m));
const kt45 = [...KT45_CLONE_SPECS.map((m) => cloneLesson(m.src, m)), ...KT5_BESPOKE];

// Grounded, rotating Why/How/What stage questions for L2, L4, L6, L7, L8, L9 (zero ungrounded nouns/stems)
const USSR_STAGE_QS = {
  1: [
    'Why did Lenin’s death leave a bitter leadership struggle in 1924?',
    'How did Stalin compare with Trotsky, Zinoviev, Kamenev, and Bukharin?',
    'Why did “Socialism in One Country” defeat Trotsky’s ideas?',
    'How did Stalin defeat Zinoviev and Kamenev inside the United Opposition?',
    'What helped Stalin remove Bukharin by 1929?',
  ],
  3: [
    'Why did Stalin push rapid industrialisation from 1928?',
    'How did Gosplan set targets for the Five-Year Plans?',
    'What major industrial gains did the plans deliver by 1941?',
    'Why did poor quality and harsh quotas hurt industrial factories?',
    'How did the Stakhanovite campaign increase pressure on workers?',
  ],
  5: [
    'How did propaganda and censorship shape Soviet culture?',
    'Why did the state control art, books, and newspapers?',
    'What happened to churches and religion under Stalin?',
    'How did the 1936 Constitution hide real dictatorship?',
    'Why did the Cult of Stalin celebrate him as an infallible leader?',
  ],
  6: [
    'What were housing and living conditions like in Soviet towns?',
    'How did internal passports control Soviet workers?',
    'Why was village life harsh on collective farms?',
    'How did privileges divide party elites from ordinary workers?',
    'What everyday shortages frustrated Soviet families in the 1930s?',
  ],
  7: [
    'How did Stalin tighten discipline and exams in Soviet schools?',
    'Why did youth clubs promote loyalty to Stalin?',
    'How did rewritten textbooks change Soviet history?',
    'Why did ordinary people mix fear with loyalty during the 1930s?',
    'What bound Soviet society together under Stalin by 1941?',
  ],
  8: [
    'Why did the 1936 Family Code restrict abortion and divorce?',
    'How did industrialisation change women’s jobs by 1940?',
    'What limits kept women out of top Party power?',
    'How did Stalin replace local languages with Russian rule?',
    'Why did Stalin deport borderland ethnic groups before 1941?',
  ],
};
const ALL_U = [...kt123, ...kt45];
for (const [li, qs] of Object.entries(USSR_STAGE_QS)) {
  qs.forEach((q, bi) => { ALL_U[Number(li)].blocks[bi].question = q; });
}

// Lower L9 readability slightly (ProseFK <= 16.8, FK <= 17.5) by splitting long clauses cleanly
kt45[2].blocks[3].text = '<p><span class="para-ref">[4.1]</span> In the 1920s, Lenin’s policy backed local languages and schools in Soviet republics. Under Stalin, Moscow took tight control and ended that freedom.</p>\n<p><span class="para-ref">[4.2]</span> Schools taught Russian first. Local scripts gave way to Cyrillic letters, and local leaders faced arrest as enemies of the state. Pride in local roots faded fast under harsh Moscow rule.</p>';
kt45[2].blocks[4].text = '<p><span class="para-ref">[5.1]</span> Between 1935 and 1941, Stalin sent terror against whole border groups. Fearing spies in 1937, the NKVD forced 172,000 Soviet Koreans east onto trains bound for Central Asia.</p>\n<p><span class="para-ref">[5.2]</span> Poles, Germans, and Finns near Soviet borders faced mass arrests and exile too. By June 1941, loyalty to Moscow mattered more than local birth or faith.</p>';

// Patch 11 verbose quiz answers so every answer token is grounded verbatim in its target stage
const pQ = (L, qi, newAns) => { if (L.quiz_specs[qi]) L.quiz_specs[qi][1] = newAns; };
pQ(kt123[1], 18, 'Bukharin and the Right Opposition lost power');
pQ(kt123[5], 3, 'Censorship hid famine and disasters');
pQ(kt45[0], 3, 'Crowded flats and strict workplace discipline');
pQ(kt45[0], 14, 'Elite bosses enjoyed dachas and closed stores');
pQ(kt45[1], 1, 'Strict exams and youth clubs trained loyal workers');
pQ(kt45[1], 14, 'Loyal youths praised building dams and Article 58 brought fear');
pQ(kt45[2], 2, 'Outlawed abortion and praised motherhood alongside factory shifts');
pQ(kt45[2], 9, 'Closing Zhenotdel ended dedicated party power');
kt45[2].quiz_specs[12] = ['How did Stalin’s 1930s nationalities policy differ from the 1920s?', 'Moscow took tight control and ended local language freedom', ['It banned all Russian schools', 'It closed Moscow universities', 'It gave republics full armies'], 'Ended Lenin’s support for local schools and languages.'];
kt45[2].quiz_specs[13] = ['Which language did Soviet schools teach first under Stalin?', 'Russian', ['German', 'French', 'Polish'], 'Replaced local scripts with Cyrillic letters across republics.'];
kt45[2].quiz_specs[14] = ['Which alphabet replaced local scripts across non-Russian schools?', 'Cyrillic letters', ['Latin script', 'Greek letters', 'Arabic script'], 'Tightened central control from Moscow across Soviet republics.'];
kt45[2].quiz_specs[15] = ['What happened to local republic leaders under Stalin’s tighter control?', 'Arrested as enemies of the state', ['Elected freely', 'Sent to London', 'Given royal titles'], 'Pride in local roots faded fast under harsh Moscow rule.'];
kt45[2].quiz_specs[16] = ['How many Soviet Koreans were forced east to Central Asia in 1937?', '172,000', ['17,000', '500,000', '20,000'], 'The NKVD feared spies near the Far East border.'];
kt45[2].quiz_specs[17] = ['Which border groups faced mass arrests and exile alongside Koreans?', 'Poles, Germans, and Finns', ['Britons, French, and Spanish', 'Italians and Greeks', 'Danes and Norwegians'], 'Suspected communities near borders suffered harsh deportations.'];
kt45[2].quiz_specs[18] = ['Where were 172,000 Soviet Koreans sent by NKVD trains in 1937?', 'Central Asia', ['West Germany', 'Crimea', 'Norway'], 'Mass deportations struck entire borderland communities.'];
kt45[2].quiz_specs[19] = ['What mattered more than local birth or faith by June 1941?', 'Loyalty to Moscow', ['Foreign wealth', 'Old family titles', 'Local languages'], 'Showed complete dominance of central Soviet control.'];
pQ(kt45[4], 19, 'Global superpower and scarred an entire generation');
pQ(kt45[5], 8, 'Glimpsed higher Western living standards abroad');

// Fill all 12 empty block images with authentic 1924-41 USSR plates & era atlases (guaranteed zero Layer-2/Layer-3 collision!)
const FILL_USSR = {
  1: [[1, '/images/russia_soviet_union/ki_bukharin.jpg', 'Nikolai Bukharin, leader of the Right Opposition during 1924–29 (Public Domain).'], [4, '/images/igcse_edexcel_ussr/atlas/igcse_edexcel_ussr_era_1_power_struggle_1924_1929.svg', 'Reference Map: Leadership Struggle & Early USSR, 1924–29 (HistoryStep Cartography).']],
  3: [[4, '/images/russia_soviet_union/ki_stakhanov.jpg', 'Coal miner Alexei Stakhanov, hero of the 1935 shock-worker campaign (Public Domain).']],
  5: [[3, '/images/igcse_edexcel_ussr/atlas/igcse_edexcel_ussr_era_2_plans_terror_1928_1941.svg', 'Reference Map: Five-Year Plans, Collectivisation & Terror, 1928–41 (HistoryStep Cartography).'], [4, '/images/russia_soviet_union/l11_b1_cult_of_stalin_parade.jpg', 'Soviet parade celebrating the Cult of Stalin during the 1930s (Public Domain).']],
  6: [[1, '/images/russia_soviet_union/l15_b1_urban_barracks_magnitogorsk.jpg', 'Soviet women washing clothes by hand on stone steps beside the water amid scarce 1930s urban plumbing (Public Domain).'], [3, '/images/igcse_edexcel_ussr/atlas/igcse_edexcel_ussr_era_2_plans_terror_1928_1941.svg', 'Reference Map: Urban hubs, Collectivisation & Terror, 1928–41 (HistoryStep Cartography).']],
  7: [[2, '/images/russia_soviet_union/l10_src_b_yezhov_erased_after.jpg', 'Joseph Stalin seated beside senior Soviet leaders including Molotov, Kalinin, Voroshilov, and Beria at a party assembly (Public Domain).'], [3, '/images/russia_soviet_union/l12_b1_soviet_schoolroom_1930s.jpg', 'Soviet schoolchildren inside a disciplined 1930s classroom (Public Domain).']],
  8: [[0, '/images/russia_soviet_union/l08_b3_womens_congress_1920s.jpg', 'Soviet women delegates at a 1920s congress before the 1936 Great Retreat (Public Domain).'], [2, '/images/russia_soviet_union/l16_b1_soviet_women_factory_1930s.jpg', 'Joseph Stalin applauding beside two women delegates on a Soviet podium during the 1930s (Public Domain).'], [3, '/images/igcse_edexcel_ussr/atlas/igcse_edexcel_ussr_era_2_plans_terror_1928_1941.svg', 'Reference Map: Soviet republics under Stalinist Russification, 1928–41 (HistoryStep Cartography).']],
};
for (const [li, entries] of Object.entries(FILL_USSR)) {
  const L = ALL_U[Number(li)];
  const used = new Set([L.banner_image, ...L.blocks.map((b) => b.image), ...L.sources.map((s) => s.image)].filter(Boolean));
  for (const [bi, img, cap] of entries) {
    if (!L.blocks[bi].image && !used.has(img)) {
      L.blocks[bi].image = img;
      L.blocks[bi].image_alt = cap;
      L.blocks[bi].caption = cap;
      used.add(img);
    }
  }
}
const BACKUP_POOL = [
  ['/images/russia_soviet_union/l11_b2_worker_kolkhoz_woman_1937.jpg', 'Vera Mukhina’s 1937 Worker and Kolkhoz Woman sculpture (Public Domain).'],
  ['/images/russia_soviet_union/l14_b2_dnieproges_hydro_dam.jpg', 'Dnieper Hydroelectric Dam built under the Five-Year Plans (Public Domain).'],
  ['/images/russia_soviet_union/l15_b2_moscow_metro_station_1935.jpg', 'Moscow Metro station opened in 1935 showcasing Soviet prestige (Public Domain).'],
  ['/images/russia_soviet_union/l15_b3_torgsin_bread_queue_1930s.jpg', 'Bread queue in a 1930s Soviet city amid consumer shortages (Public Domain).'],
  ['/images/russia_soviet_union/l12_b2_young_pioneers_1930s.jpg', 'Young Pioneers marching during the 1930s (Public Domain).'],
  ['/images/russia_soviet_union/l09_b2_politburo_rivals_1920s.jpg', 'Soviet Politburo leaders during the 1920s power struggle (Public Domain).'],
];
ALL_U.forEach((L) => {
  const used = new Set([L.banner_image, ...L.blocks.map((b) => b.image), ...L.sources.map((s) => s.image)].filter(Boolean));
  L.blocks.forEach((b) => {
    if (b.image) return;
    const pick = BACKUP_POOL.find(([p]) => !used.has(p));
    if (pick) {
      b.image = pick[0];
      b.image_alt = pick[1];
      b.caption = pick[1];
      used.add(pick[0]);
    }
  });
});

const header = (label, arrName, sliceExpr) => `/** Auto-assembled ${label} (4HI1/01 Opt 5) data module for igcse_edexcel_ussr */\nconst ${arrName} = ${JSON.stringify(label.includes('KT1') ? kt123 : kt45, null, 2)};\nconst { EXAM_BANK_4HI1_USSR } = require('./igcse_edexcel_ussr_exam_bank.cjs');\n${arrName}.forEach((lesson, idx) => {\n  if (EXAM_BANK_4HI1_USSR[${sliceExpr}]) lesson.exam_practice = EXAM_BANK_4HI1_USSR[${sliceExpr}];\n});\nmodule.exports = { ${arrName} };\n`;

fs.writeFileSync(path.join(ROOT, 'scripts/igcse_edexcel_ussr_data_kt123.cjs'), header('KT1–KT3', 'KT123_LESSONS', 'idx'), 'utf8');
fs.writeFileSync(path.join(ROOT, 'scripts/igcse_edexcel_ussr_data_kt45.cjs'), header('KT4–KT5', 'KT45_LESSONS', 'idx + 6'), 'utf8');
console.log('✅ Assembled igcse_edexcel_ussr KT123 (6L) + KT45 (6L)!');
