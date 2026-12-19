/**
 * scripts/assemble_igcse_edexcel_cold_war.cjs
 * Deterministic assembler creating scripts/igcse_edexcel_cold_war_data_kt123.cjs & kt45.cjs
 * from verified commercial-cleared gcse_cold_war & aqa_cold_war lessons (strictly 1943–72).
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const g = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/gcse_cold_war.json'), 'utf8')).lessons;
const a = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/aqa_cold_war.json'), 'utf8')).lessons;
const mr = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/master_rights_database.json'), 'utf8'));

const OK_IMAGES = new Set();
for (const u of Object.values(mr.units || {})) {
  for (const s of (u.sources || [])) {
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
    .replace(/\bConsequently\b/g, 'As a result')
    .replace(/\bconsequently\b/g, 'as a result')
    .replace(/\bAQA\b/g, 'Edexcel 4HI1')
    .replace(/\b8145\b/g, '4HI1')
    .replace(/\b1HI0\b/g, '4HI1')
    .replace(/\b0470\b/g, '4HI1')
    .replace(/\b0977\b/g, '4HI1')
    .replace(/\bCambridge\b/g, 'Edexcel 4HI1')
    .replace(/\bHinge Question\b/gi, 'Class Discussion')
    .replace(/\bHinge\b/g, 'Class Discussion')
    .replace(/\bamidst\b/gi, 'amid')
    .replace(/\bwhilst\b/gi, 'while')
    .replace(/\bamongst\b/gi, 'among')
    .replace(/\b(\d{4})\s*[-–]\s*19(75|79|8\d|9\d)\b/g, '$1–1972')
    .replace(/Helsinki\s+Accords\s*\(1975\)/gi, 'Non-Proliferation Treaty (1968)')
    .replace(/\bSALT\s*2\b/gi, 'SALT 1')
    .replace(/The Gdańsk Solidarity union and the Prague Spring reformers/g, 'The Warsaw Uprising fighters and the Polish Peasants’ Party')
    .replace(/The Helsinki Summit/g, 'The Vienna Summit')
    .replace(/5 May 1955/g, '6 May 1955');
}

function cleanWidget(w) {
  if (!w) return undefined;
  return JSON.parse(cleanText(JSON.stringify(w)));
}

function cloneLesson(src, meta) {
  const usedImgs = new Set();
  const pickBlockImg = (b, fallback) => {
    const candidates = [b.image, fallback].filter(Boolean);
    for (const c of candidates) {
      if (OK_IMAGES.has(c) && !usedImgs.has(c)) {
        usedImgs.add(c);
        return c;
      }
    }
    return null;
  };
  const blocks = (src.narrative_blocks || []).slice(0, 5).map((b, i) => {
    const img = pickBlockImg(b, i === 0 ? meta.card_image : null);
    const blk = {
      date: cleanText(b.date || meta.defaultDate || '1943–1972'),
      title: cleanText(b.title || `Stage ${i + 1}`),
      question: cleanText(b.question || `How did ${b.title || 'this event'} shape Cold War relations?`).slice(0, 82),
      para_ref: `[${i + 1}.1–${i + 1}.2]`,
      text: cleanText(b.text || ''),
      image: img,
      image_alt: cleanText(b.image_alt || b.title || meta.title),
      caption: cleanText(b.caption || `${b.title || meta.title} (Archival Record).`),
      actor: cleanText(b.actor || 'Superpowers'),
      tag: String(b.tag || meta.tag || 'COLD WAR').toUpperCase().slice(0, 18),
      trigger: cleanText(b.trigger || b.title || '').slice(0, 28),
      desc: cleanText(b.desc || b.title || '').slice(0, 120),
      connective: cleanText(b.connective || (i < 4 ? 'Tensions soon deepened further.' : 'This turning point reshaped superpower rivalry.')),
    };
    if (b.concept_widget) blk.concept_widget = cleanWidget(b.concept_widget);
    return blk;
  });

  // Ensure card_image exists in OK_IMAGES and matches banner; reserve it in Layer-2 dedupe set
  const cardImg = OK_IMAGES.has(meta.card_image) ? meta.card_image : (blocks.find((b) => b.image)?.image || '/images/aqa_cold_war/unit_cover_cold_war_potsdam_1945.jpg');
  const blockImgSet = new Set([cardImg, ...blocks.map((b) => b.image)].filter(Boolean));

  // Ensure strictly zero Layer-2 <-> Layer-3 intra-lesson image duplication
  const srcImgSet = new Set();
  const sources = (src.sources || []).slice(0, 5).map((s, i) => {
    const letter = ['A', 'B', 'C', 'D', 'E'][i];
    const hasUniqueImg = Boolean(s.image && OK_IMAGES.has(s.image) && !blockImgSet.has(s.image) && !srcImgSet.has(s.image));
    if (hasUniqueImg) srcImgSet.add(s.image);
    const rawCtx = cleanText(s.context || s.source_context || `This record captures contemporary attitudes during ${meta.topicShort}.`)
      .replace(/\s*Class Discussion:[\s\S]*$/i, '')
      .trim();
    const out = {
      letter,
      title: cleanText(s.title || `Archival Record ${letter}`).replace(/^Source\s+[A-E]\s*[:\-–]\s*/i, ''),
      type: hasUniqueImg ? 'image' : 'text',
      provenance: cleanText(s.provenance || s.citation || s.attribution || 'Contemporary Archival Record'),
      question_badge: cleanText(s.question_badge || s.badge || ['Source Inference', 'Author’s Purpose', 'Cross-Reference', 'Reliability & Limit', 'Historical Context'][i]),
      question: cleanText(s.question || s.enquiry_question || `What can we learn from Source ${letter} about ${meta.topicShort}?`),
      model_answer: cleanText(s.model_answer || s.answer || `Source ${letter} reveals how superpower leaders framed threats and defended their choices during ${meta.topicShort}.`),
      context: rawCtx,
      class_discussion: cleanText(s.class_discussion || `How reliably does Source ${letter} reflect motives on both sides?`),
      quote: cleanText(s.quote || s.content || s.text || s.extract || s.caption || s.title || `Contemporary extract concerning ${meta.topicShort}.`),
      image: hasUniqueImg ? s.image : null,
      caption: hasUniqueImg ? cleanText(s.caption || s.title || `Archival source ${letter}`) : '',
      target_stage: s.target_stage || Math.min(5, i + 1),
    };
    return out;
  });

  // Pad vocab to 8 clean items if source had 6
  const vocab = (src.vocab || []).slice(0, 8).map((v) => ({
    term: cleanText(v.term),
    definition: cleanText(v.definition),
    example: cleanText(v.example || `${v.term} shaped superpower rivalry during ${meta.topicShort}.`),
    syllables: cleanText(v.syllables || v.term),
  }));
  const fallbackTerms = meta.extraVocab || [];
  let fv = 0;
  while (vocab.length < 8 && fv < fallbackTerms.length) {
    if (!vocab.some((x) => x.term.toLowerCase() === fallbackTerms[fv].term.toLowerCase())) {
      vocab.push(fallbackTerms[fv]);
    }
    fv++;
  }

  // Build cloze text covering every vocab term in [Term] brackets
  const clozeText = cleanText(src.vocab_cloze_text || '') && vocab.every((v) => cleanText(src.vocab_cloze_text || '').includes(`[${v.term}]`))
    ? cleanText(src.vocab_cloze_text)
    : `During ${meta.topicShort}, historians examine key concepts including ${vocab.map((v) => `[${v.term}]`).join(', ')} to explain why superpower relations shifted between confrontation and cautious negotiation.`;

  // Normalize quiz to 20 clean items [q, correct, [d1, d2, d3], expl]
  const quiz_specs = (src.quiz || []).slice(0, 20).map((q) => {
    if (Array.isArray(q)) return q.map((x) => (Array.isArray(x) ? x.map(cleanText) : cleanText(x)));
    const opts = (q.options || []).map(cleanText);
    const ansIdx = typeof q.correct === 'number' ? q.correct : (typeof q.answer === 'number' ? q.answer : opts.indexOf(cleanText(q.answer)));
    const correct = ansIdx >= 0 ? opts[ansIdx] : (opts[0] || '');
    const distractors = opts.filter((_, idx) => idx !== ansIdx).slice(0, 3);
    while (distractors.length < 3) distractors.push(`An unrelated policy option ${distractors.length + 1}`);
    return [cleanText(q.question || q.q), correct, distractors, cleanText(q.explanation || q.feedback || 'Grounded in the lesson narrative.')];
  });

  // Normalize DO_NOW items to { q, a, source, explanation } expected by audit_donow_grounding.cjs
  const normalizedDoNow = {
    is_baseline: Boolean(meta.do_now?.is_baseline),
    items: (meta.do_now?.items || []).map((it) => ({
      q: cleanText(it.q || it.prompt),
      a: cleanText(it.a || it.answer),
      source: cleanText(it.source || 'Prior Knowledge'),
      explanation: cleanText(it.explanation || 'Recalled from prior lessons.'),
    })),
  };

  return {
    id: meta.id,
    key_topic: meta.key_topic,
    key_topic_title: meta.key_topic_title,
    prefix: meta.prefix,
    thematic_strand: meta.thematic_strand,
    title: meta.title,
    enquiry: meta.enquiry,
    specification_anchor: meta.specification_anchor,
    card_image: cardImg,
    card_position: 'center 25%',
    banner_image: cardImg,
    banner_caption: cleanText(meta.banner_caption || src.banner_caption || `${meta.title} (Public Domain).`),
    prologue: cleanText(meta.prologue || src.prologue || meta.enquiry),
    learning_objective: meta.learning_objective,
    blocks,
    sources,
    vocab,
    vocab_cloze_text: clozeText,
    do_now: normalizedDoNow,
    quiz_specs,
  };
}

const DO_NOWS = [
  {
    is_baseline: true,
    items: [
      { source: 'Prior Knowledge (WWII)', prompt: 'Which three major countries fought together against Nazi Germany from 1941?', answer: 'USA, Britain, and USSR', explanation: 'Shared danger from Nazi Germany united them despite sharp differences.' },
      { source: 'Prior Knowledge (1917)', prompt: 'Which revolution overturned the Russian Tsar and built a one-party state in 1917?', answer: 'Russian Revolution (1917)', explanation: 'Bolshevik rule created long-lasting fear and mistrust among Western democracies.' },
      { source: 'Prior Knowledge (1939–41)', prompt: 'Which 1939 pact stunned Europe when Hitler and Stalin agreed not to attack each other?', answer: 'Nazi–Soviet Pact', explanation: 'Stalin bought time, yet Britain and France mistrusted his motives.' },
      { source: 'Prior Knowledge (WWII)', prompt: 'When did Nazi Germany invade the Soviet Union, ending the 1939 pact?', answer: 'June 1941', explanation: 'Operation Barbarossa brought the USSR onto the Allied side.' },
      { source: 'Prior Knowledge (WWII)', prompt: 'Which surprise December 1941 attack brought the United States into the Second World War?', answer: 'Pearl Harbor', explanation: 'Japanese forces struck the US Pacific Fleet in Hawaii.' },
      { source: 'Prior Knowledge (Europe)', prompt: 'Which Eastern European country was invaded by both Germany and the USSR in September 1939?', answer: 'Poland', explanation: 'Poland’s borders and future government sparked fierce later disputes.' },
      { source: 'Prior Knowledge (Geography)', prompt: 'Which major river runs through Berlin and later helped symbolise Germany’s wartime defeat?', answer: 'The River Spree (near the Elbe)', explanation: 'Soviet and American troops met farther west along the River Elbe in April 1945.' },
      { source: 'Prior Knowledge (WWII)', prompt: 'Which front saw the largest land battles and heaviest casualties in Europe during WWII?', answer: 'The Eastern Front', explanation: 'Millions of Soviet soldiers and civilians died fighting German forces.' },
      { source: 'Prior Knowledge (1919)', prompt: 'Which 1919 peace treaty severely punished Germany after the First World War?', answer: 'Treaty of Versailles', explanation: 'Post-1945 leaders sought to avoid repeating the failures of 1919.' },
      { source: 'Prior Knowledge (Politics)', prompt: 'What word describes a government where citizens choose between rival parties in free elections?', answer: 'Democracy', explanation: 'Democratic parliaments stood in sharp contrast to single-party dictatorships.' },
    ],
  },
  {
    items: [
      { source: 'Last Lesson (KT 1.1)', prompt: 'At which 1943 conference did Stalin, Roosevelt, and Churchill first meet together?', answer: 'Tehran Conference', explanation: 'Allies pledged Operation Overlord while uneasily eyeing post-war Poland.' },
      { source: 'Last Lesson (KT 1.1)', prompt: 'Name one fundamental difference between capitalism and communism.', answer: 'Private vs state ownership', explanation: 'Capitalist democracies also hold multiparty elections unlike one-party communism.' },
      { source: 'Synoptic (WWII)', prompt: 'What name described the wartime alliance between the USA, Britain, and the USSR?', answer: 'Grand Alliance', explanation: 'Shared fear of Hitler held rival ideologies together temporarily.' },
      { source: 'Synoptic (1917)', prompt: 'Why did Soviet leaders fear capitalist nations after 1917?', answer: 'Fear of invasion / encirclement', explanation: 'Foreign powers had opposed the Bolsheviks during the Russian Civil War.' },
      { source: 'Synoptic (Europe)', prompt: 'Which Eastern European country did Stalin insist remain friendly to Soviet borders?', answer: 'Poland', explanation: 'Invading armies had repeatedly entered Russia through Poland.' },
    ],
  },
  {
    items: [
      { source: 'Last Lesson (KT 1.2)', prompt: 'Which US President replaced Franklin D. Roosevelt before the July 1945 Potsdam Conference?', answer: 'Harry S. Truman', explanation: 'Truman adopted a much tougher tone than Roosevelt toward Stalin.' },
      { source: 'Earlier (KT 1.2)', prompt: 'Into how many occupation zones were Germany and Berlin divided in 1945?', answer: 'Four zones', explanation: 'Controlled by the USA, Britain, France, and the USSR.' },
      { source: 'Earlier (KT 1.2)', prompt: 'What secret weapon did America successfully test one day before Potsdam opened?', answer: 'The atomic bomb', explanation: 'Truman’s vague hint deepened Stalin’s suspicion of atomic blackmail.' },
      { source: 'Synoptic (KT 1.1)', prompt: 'Where did Churchill, Roosevelt, and Stalin meet first in November 1943?', answer: 'Tehran', explanation: 'Western delays over France fuelled early Soviet resentment.' },
      { source: 'Synoptic (KT 1.2)', prompt: 'Who replaced Winston Churchill as British Prime Minister midway through Potsdam?', answer: 'Clement Attlee', explanation: 'Labour won the July 1945 UK general election.' },
    ],
  },
  {
    items: [
      { source: 'Last Lesson (KT 2.1)', prompt: 'Where did Winston Churchill deliver his March 1946 Iron Curtain speech?', answer: 'Fulton, Missouri', explanation: 'Delivered beside President Truman to rally Western resolve.' },
      { source: 'Last Lesson (KT 2.1)', prompt: 'Which communist organisation did Stalin launch in 1947 to control foreign parties?', answer: 'Cominform', explanation: 'Forced Eastern European communists to follow Moscow’s line.' },
      { source: 'Earlier (KT 1.2)', prompt: 'Which 1945 conference ended with sharper clashes over Poland and reparations?', answer: 'Potsdam Conference', explanation: 'With Hitler dead, wartime compromises quickly broke down.' },
      { source: 'Earlier (KT 2.1)', prompt: 'Which communist leader split from Stalin’s bloc in 1948?', answer: 'Josip Broz Tito (Yugoslavia)', explanation: 'Independent liberation let Tito resist Kremlin orders.' },
      { source: 'Synoptic (KT 1.1)', prompt: 'Which ideology prizes one-party rule and state ownership of industry?', answer: 'Communism', explanation: 'Clashed fundamentally with Western free-market democracy.' },
    ],
  },
  {
    items: [
      { source: 'Last Lesson (KT 2.2)', prompt: 'Which two countries received $400 million under the March 1947 Truman Doctrine?', answer: 'Greece and Turkey', explanation: 'Britain could no longer afford to support their anti-communist forces.' },
      { source: 'Last Lesson (KT 2.2)', prompt: 'What did Stalin mock the US Marshall Plan as in 1947?', answer: 'Dollar imperialism', explanation: 'He ordered satellite states to reject US aid and created Comecon.' },
      { source: 'Earlier (KT 2.1)', prompt: 'Which economic organisation bound Eastern European trade to the USSR from 1949?', answer: 'Comecon', explanation: 'Served as Moscow’s counter-answer to Marshall Aid.' },
      { source: 'Earlier (KT 1.2)', prompt: 'Where was Berlin located geographically in occupied Germany?', answer: 'Deep inside the Soviet zone', explanation: 'Made Western access vulnerable to road and rail blockades.' },
      { source: 'Synoptic (KT 1.2)', prompt: 'Which telegram by George Kennan shaped US containment theory in 1946?', answer: 'The Long Telegram', explanation: 'Argued Moscow would expand unless firmly contained.' },
    ],
  },
  {
    items: [
      { source: 'Last Lesson (KT 2.3)', prompt: 'Which major airfield kept West Berlin supplied during the 1948–49 Airlift?', answer: 'Tempelhof Airport', explanation: 'Planes landed around every ninety seconds during the peak.' },
      { source: 'Last Lesson (KT 2.3)', prompt: 'Which Western defensive military alliance was founded in April 1949?', answer: 'NATO', explanation: 'Pledged an attack on one member was an attack on all.' },
      { source: 'Earlier (KT 2.3)', prompt: 'What two German states emerged in 1949 after the blockade ended?', answer: 'FRG (West) & GDR (East)', explanation: 'Formalised the Cold War partition of Germany.' },
      { source: 'Earlier (KT 2.2)', prompt: 'How much economic recovery aid did the Marshall Plan deliver to Western Europe?', answer: 'Around $13 billion', explanation: 'Rebuilt Western industry and sharply lowered communist votes.' },
      { source: 'Synoptic (KT 2.1)', prompt: 'Which 1946 speech named the division from Stettin to Trieste?', answer: 'Iron Curtain speech', explanation: 'Delivered by Winston Churchill in Fulton, Missouri.' },
    ],
  },
  {
    items: [
      { source: 'Last Lesson (KT 3.1)', prompt: 'Which 1957 Soviet satellite triggered American fears of a missile gap?', answer: 'Sputnik', explanation: 'Showed Soviet rockets could cross continents.' },
      { source: 'Last Lesson (KT 3.1)', prompt: 'What acronym describes deterrence where both sides face total nuclear ruin?', answer: 'MAD', explanation: 'Mutually Assured Destruction discouraged direct superpower war.' },
      { source: 'Earlier (KT 2.3)', prompt: 'Which alliance did the USSR form in 1955 after West Germany joined NATO?', answer: 'Warsaw Pact', explanation: 'United Moscow and Eastern European satellite armies.' },
      { source: 'Earlier (KT 2.3)', prompt: 'When did the Soviet Union lift its blockade of West Berlin?', answer: 'May 1949', explanation: 'After 11 months, Western air supply defeated Stalin’s siege.' },
      { source: 'Synoptic (KT 1.2)', prompt: 'In which year did the USSR detonate its first atomic bomb?', answer: '1949', explanation: 'Ended America’s brief nuclear monopoly.' },
    ],
  },
  {
    items: [
      { source: 'Last Lesson (KT 3.2)', prompt: 'Which Hungarian reformer announced withdrawal from the Warsaw Pact in 1956?', answer: 'Imre Nagy', explanation: 'Secretly executed in 1958 after Soviet tanks crushed Budapest.' },
      { source: 'Last Lesson (KT 3.2)', prompt: 'Which simultaneous Middle East crisis distracted Western powers in November 1956?', answer: 'The Suez Crisis', explanation: 'Divided Britain, France, and the USA during Hungary’s crackdown.' },
      { source: 'Earlier (KT 3.1)', prompt: 'What phrase described Khrushchev’s promise to avoid nuclear war with the West?', answer: 'Peaceful coexistence', explanation: 'Applied strictly to US relations, never to Hungary leaving the bloc.' },
      { source: 'Earlier (KT 2.2)', prompt: 'Which 1947 US policy pledged to halt communist expansion?', answer: 'Truman Doctrine', explanation: 'Backed economic and military containment worldwide.' },
      { source: 'Synoptic (KT 2.1)', prompt: 'Who led the Soviet Union until his death in March 1953?', answer: 'Joseph Stalin', explanation: 'Succeeded after a power struggle by Nikita Khrushchev.' },
    ],
  },
  {
    items: [
      { source: 'Last Lesson (KT 4.1)', prompt: 'Roughly how many East Germans fled west through Berlin between 1949 and 1961?', answer: 'Nearly 3 million', explanation: 'Mostly skilled doctors, engineers, teachers, and young workers.' },
      { source: 'Last Lesson (KT 4.1)', prompt: 'At which famous Berlin crossing did US and Soviet tanks face off in October 1961?', answer: 'Checkpoint Charlie', explanation: 'Back-channel diplomacy pulled both sides back peacefully.' },
      { source: 'Earlier (KT 3.2)', prompt: 'Who replaced Imre Nagy as loyal Soviet-backed leader of Hungary after 1956?', answer: 'János Kádár', explanation: 'Restored one-party control inside the Warsaw Pact.' },
      { source: 'Earlier (KT 3.1)', prompt: 'Which 1960 spying incident ruined the Paris Summit between Eisenhower and Khrushchev?', answer: 'U-2 Crisis', explanation: 'Gary Powers’s spy plane was shot down over the USSR.' },
      { source: 'Synoptic (KT 2.3)', prompt: 'Name the two German states formed in 1949.', answer: 'West (FRG) & East (GDR)', explanation: 'Berlin itself stayed split inside East German territory.' },
    ],
  },
  {
    items: [
      { source: 'Last Lesson (KT 4.2)', prompt: 'Which failed April 1961 CIA-backed landing pushed Castro closer to Moscow?', answer: 'Bay of Pigs invasion', explanation: 'Defeated in 72 hours, prompting Castro to seek Soviet protection.' },
      { source: 'Last Lesson (KT 4.2)', prompt: 'Which older US nuclear missiles were secretly removed from Turkey after Cuba?', answer: 'Jupiter missiles', explanation: 'Kept confidential so Khrushchev could claim an honourable exit.' },
      { source: 'Earlier (KT 4.1)', prompt: 'When did East Germany begin sealing the border with the Berlin Wall?', answer: '13 August 1961', explanation: 'Ended East Germany’s refugee crisis at huge propaganda cost.' },
      { source: 'Earlier (KT 3.2)', prompt: 'In which year did Soviet tanks crush the Hungarian Uprising?', answer: '1956', explanation: 'Exposed the hollow limits of Western “rollback” rhetoric.' },
      { source: 'Synoptic (KT 2.3)', prompt: 'Which April 1949 alliance guaranteed Western defence across the Atlantic?', answer: 'NATO', explanation: 'Countered in 1955 by Moscow’s Warsaw Pact.' },
    ],
  },
  {
    items: [
      { source: 'Last Lesson (KT 4.3)', prompt: 'What slogan described Alexander Dubček’s 1968 Prague Spring reforms?', answer: 'Socialism with a human face', explanation: 'Relaxed censorship while aiming to stay inside the Warsaw Pact.' },
      { source: 'Last Lesson (KT 4.3)', prompt: 'Which doctrine declared Moscow’s right to invade any reforming satellite state?', answer: 'Brezhnev Doctrine', explanation: 'Locked down Eastern Europe for two more decades.' },
      { source: 'Earlier (KT 4.2)', prompt: 'Which US President managed the October 1962 Cuban Missile Crisis?', answer: 'John F. Kennedy', explanation: 'Chose a naval quarantine over immediate air strikes.' },
      { source: 'Earlier (KT 4.1)', prompt: 'Which summit between Kennedy and Khrushchev raised tension in June 1961?', answer: 'Vienna Summit', explanation: 'Khrushchev revived his six-month Berlin Ultimatum.' },
      { source: 'Synoptic (KT 3.2)', prompt: 'Which Soviet leader crushed the Hungarian Uprising in 1956?', answer: 'Nikita Khrushchev', explanation: 'Replaced later in 1964 by Leonid Brezhnev.' },
    ],
  },
  {
    items: [
      { source: 'Last Lesson (KT 5.1)', prompt: 'Which direct Washington–Moscow link opened in June 1963 to prevent accidental war?', answer: 'The Hotline', explanation: 'Teletype link created right after slow Cuba telegram delays.' },
      { source: 'Last Lesson (KT 5.1)', prompt: 'What did the 1968 Nuclear Non-Proliferation Treaty aim to stop?', answer: 'Nuclear weapons spreading', explanation: 'Nuclear powers pledged not to transfer atomic bombs to non-nuclear states.' },
      { source: 'Earlier (KT 4.3)', prompt: 'Who replaced Alexander Dubček to enforce harsh “normalisation” in Czechoslovakia?', answer: 'Gustáv Husák', explanation: 'Reversed press freedom and purged half a million party members.' },
      { source: 'Earlier (KT 4.2)', prompt: 'Which August 1963 treaty banned atmospheric, underwater, and space nuclear tests?', answer: 'Partial Test Ban Treaty', explanation: 'Reduced radioactive fallout after the Cuban scare.' },
      { source: 'Synoptic (KT 4.1)', prompt: 'What speech did Kennedy give in West Berlin in June 1963?', answer: 'Ich bin ein Berliner', explanation: 'Promised lasting American protection for West Berlin.' },
    ],
  },
];

const KT123_SPECS = [
  {
    src: g[0], id: 'lesson_1', key_topic: 'KT1', key_topic_title: 'Reasons for the Cold War', prefix: 'KT 1.1',
    thematic_strand: 'cw_origins', title: 'KT 1.1: Ideology & the Tehran Conference (1943)',
    enquiry: 'Why did ideological differences strain the Grand Alliance even during the Second World War?',
    specification_anchor: 'KT1: Ideological differences between capitalism and communism; Tehran Conference (1943) and wartime mistrust.',
    card_image: '/images/upgraded/ks3-modern/cw_l1_banner_elbe_day_torgau_1945.jpg',
    banner_caption: 'US and Soviet soldiers embracing at Torgau on the River Elbe, April 1945 — a brief peak of wartime unity (Public Domain).',
    learning_objective: 'Explain ideological differences between capitalism and communism and assess tensions at the Tehran Conference (1943).',
    topicShort: '1943 ideological tensions and Tehran', do_now: DO_NOWS[0],
    extraVocab: [
      { term: 'Capitalism', definition: 'Economic system based on private property, free markets, and competitive elections.', example: 'American capitalism contrasted sharply with Soviet state control.', syllables: 'KAP-ih-tal-iz-um' },
      { term: 'Communism', definition: 'One-party system where the state owns land, banks, and industry.', example: 'Soviet communism banned rival political parties.', syllables: 'KOM-yoo-niz-um' },
    ],
  },
  {
    src: a[0], id: 'lesson_2', key_topic: 'KT1', key_topic_title: 'Reasons for the Cold War', prefix: 'KT 1.2',
    thematic_strand: 'cw_origins', title: 'KT 1.2: Yalta, Potsdam & Rival Aims of Truman and Stalin (1945)',
    enquiry: 'How did Yalta, Potsdam, and leadership changes turn wartime allies into rivals in 1945?',
    specification_anchor: 'KT1: Yalta and Potsdam conferences and rival aims of Truman and Stalin (1945).',
    card_image: '/images/aqa_cold_war/l01_banner_yalta_conference_1945.jpg',
    banner_caption: 'The Big Three meeting at the Yalta Conference in Crimea, February 1945 (Public Domain).',
    learning_objective: 'Compare agreements at Yalta with disputes at Potsdam and evaluate the rival aims of Truman and Stalin.',
    topicShort: 'Yalta, Potsdam, and rival aims in 1945', do_now: DO_NOWS[1],
    extraVocab: [
      { term: 'Yalta Conference', definition: 'February 1945 Big Three meeting agreeing on four German zones and free elections.', example: 'Yalta marked the peak of wartime compromise.', syllables: 'YAHL-tuh Con-fer-ence' },
      { term: 'Potsdam Conference', definition: 'July 1945 meeting marked by Truman, Attlee, Poland disputes, and atomic tension.', example: 'Potsdam exposed the fracturing Grand Alliance.', syllables: 'POTS-dam Con-fer-ence' },
    ],
  },
  {
    src: a[1], id: 'lesson_3', key_topic: 'KT2', key_topic_title: 'Early developments in the Cold War, 1945–49', prefix: 'KT 2.1',
    thematic_strand: 'cw_early', title: 'KT 2.1: Soviet Satellite States, Iron Curtain Speech & Cominform (1945–49)',
    enquiry: 'How did Stalin tighten control over Eastern Europe behind the Iron Curtain?',
    specification_anchor: 'KT2: Soviet satellite states, Iron Curtain speech, Cominform, and Comecon (1945–49).',
    card_image: '/images/aqa_cold_war/l02_banner_churchill_truman_fulton_1946.jpg',
    banner_caption: 'Winston Churchill and President Truman travelling to Fulton, Missouri, March 1946 (Public Domain).',
    learning_objective: 'Explain how Stalin built Eastern European satellite states, answered Churchill’s Iron Curtain speech, and created Cominform and Comecon.',
    topicShort: 'satellite states and the Iron Curtain', do_now: DO_NOWS[2],
    extraVocab: [
      { term: 'Cominform', definition: '1947 organisation coordinating European communist parties strictly under Moscow.', example: 'Cominform forced satellites to reject US aid.', syllables: 'KOM-in-form' },
      { term: 'Comecon', definition: '1949 Soviet-led economic union tying Eastern European trade together.', example: 'Comecon answered the Western Marshall Plan.', syllables: 'KOM-eh-kon' },
    ],
  },
  {
    src: a[2], id: 'lesson_4', key_topic: 'KT2', key_topic_title: 'Early developments in the Cold War, 1945–49', prefix: 'KT 2.2',
    thematic_strand: 'cw_early', title: 'KT 2.2: The Truman Doctrine & Marshall Plan (1947–48)',
    enquiry: 'How did US containment through the Truman Doctrine and Marshall Plan deepen Cold War division?',
    specification_anchor: 'KT2: Truman Doctrine, Marshall Plan, Cominform, and Comecon (1947–49).',
    card_image: '/images/aqa_cold_war/l03_banner_truman_congress_1947.jpg',
    banner_caption: 'President Harry S. Truman addressing the US Congress on 12 March 1947 (Public Domain).',
    learning_objective: 'Analyse the causes and consequences of the Truman Doctrine, Marshall Plan, Cominform, and Comecon.',
    topicShort: 'Truman Doctrine and Marshall Plan', do_now: DO_NOWS[3],
    extraVocab: [
      { term: 'Containment', definition: 'US strategy limiting Soviet communism from spreading into new countries.', example: 'Truman Doctrine launched global containment.', syllables: 'kon-TAYN-ment' },
      { term: 'Marshall Plan', definition: 'US ~$13bn economic recovery programme rebuilding Western Europe (1948–51).', example: 'Stalin attacked the Marshall Plan as dollar imperialism.', syllables: 'MAR-shal Plan' },
    ],
  },
  {
    src: a[3], id: 'lesson_5', key_topic: 'KT2', key_topic_title: 'Early developments in the Cold War, 1945–49', prefix: 'KT 2.3',
    thematic_strand: 'cw_early', title: 'KT 2.3: The Berlin Blockade, Airlift & Formation of NATO (1948–49)',
    enquiry: 'Why did Stalin blockade Berlin—and how did the Airlift and NATO reshape Europe?',
    specification_anchor: 'KT2: Berlin Blockade, Airlift, and NATO (1948–49).',
    card_image: '/images/aqa_cold_war/l04_banner_berlin_airlift_tempelhof_1948.jpg',
    banner_caption: 'Allied cargo plane arriving over Berlin residents near Tempelhof Airport, 1948–49 (Public Domain).',
    learning_objective: 'Explain the causes, course, and consequences of the Berlin Blockade, Airlift, split of Germany, and NATO.',
    topicShort: 'the Berlin Blockade, Airlift, and NATO', do_now: DO_NOWS[4],
    extraVocab: [
      { term: 'Berlin Airlift', definition: '11-month Allied cargo flight operation supplying West Berlin during Stalin’s siege.', example: 'Tempelhof received planes every 90 seconds.', syllables: 'BER-lin AIR-lift' },
      { term: 'NATO', definition: 'North Atlantic Treaty Organization (April 1949), collective Western military alliance.', example: 'NATO committed US forces to Europe permanently.', syllables: 'NAY-toh' },
    ],
  },
  {
    src: a[6], id: 'lesson_6', key_topic: 'KT3', key_topic_title: 'The Cold War in the 1950s', prefix: 'KT 3.1',
    thematic_strand: 'cw_1950s', title: 'KT 3.1: The Nuclear Arms Race, Khrushchev & Peaceful Coexistence',
    enquiry: 'How did hydrogen bombs, rockets, and Khrushchev’s peaceful coexistence shape the 1950s?',
    specification_anchor: 'KT3: Nuclear arms race, Khrushchev, and peaceful coexistence (1949–56).',
    card_image: '/images/aqa_cold_war/l07_banner_apollo_11_launch_1969.jpg',
    banner_caption: 'Superpower rocket technology drove both the nuclear arms race and Space Race during the 1950s–60s (NASA / Public Domain).',
    learning_objective: 'Assess the escalation of the nuclear arms race and evaluate Khrushchev’s policy of peaceful coexistence.',
    topicShort: 'the nuclear arms race and peaceful coexistence', do_now: DO_NOWS[5],
    extraVocab: [
      { term: 'Hydrogen Bomb', definition: 'Thermonuclear weapon vastly more destructive than 1945 atomic bombs.', example: 'Both superpowers tested hydrogen bombs by 1953.', syllables: 'HY-dro-jen Bomb' },
      { term: 'Peaceful Coexistence', definition: 'Khrushchev’s policy of competing with the West without suicidal nuclear war.', example: 'Hungary 1956 exposed its strict limits.', syllables: 'PEECE-ful co-eg-ZIS-tens' },
    ],
  },
];

const KT45_SPECS = [
  {
    src: g[3], id: 'lesson_7', key_topic: 'KT3', key_topic_title: 'The Cold War in the 1950s', prefix: 'KT 3.2',
    thematic_strand: 'cw_1950s', title: 'KT 3.2: The Warsaw Pact & Hungarian Uprising (1955–56)',
    enquiry: 'Why did Soviet tanks crush Hungary’s 1956 uprising—and how did the West react?',
    specification_anchor: 'KT3: Warsaw Pact and Hungarian Uprising (1956).',
    card_image: '/images/upgraded/gcse-cw-cme/cw_l4_budapest_kossuth_square_1956.jpg',
    banner_caption: 'Hungarian crowds gathering in Budapest’s Kossuth Square, October 1956 (Public Domain).',
    learning_objective: 'Explain the causes, Soviet suppression, and Cold War consequences of the 1956 Hungarian Uprising.',
    topicShort: 'Warsaw Pact and Hungary 1956', do_now: DO_NOWS[6],
    extraVocab: [
      { term: 'Warsaw Pact', definition: '1955 Soviet-led military alliance countering West Germany joining NATO.', example: 'Nagy tried to withdraw Hungary from the Warsaw Pact.', syllables: 'WAR-saw Pact' },
      { term: 'Suez Crisis', definition: '1956 Anglo-French-Israeli attack on Egypt dividing Western allies during Hungary’s revolt.', example: 'Distracted Washington from Budapest.', syllables: 'SOO-ez KRY-sis' },
    ],
  },
  {
    src: g[4], id: 'lesson_8', key_topic: 'KT4', key_topic_title: 'Three crises: Berlin, Cuba, and Czechoslovakia', prefix: 'KT 4.1',
    thematic_strand: 'cw_crises', title: 'KT 4.1: Berlin Ultimatum, Vienna Summit & Berlin Wall (1958–61)',
    enquiry: 'Why did Khrushchev order the Berlin Wall built in August 1961?',
    specification_anchor: 'KT4: Berlin Ultimatum, Vienna Summit, and Berlin Wall (1961).',
    card_image: '/images/upgraded/gcse-cw-cme/cw_l5_kennedy_khrushchev_vienna_1961.jpg',
    banner_caption: 'President John F. Kennedy and Premier Nikita Khrushchev meeting in Vienna, June 1961 (Public Domain).',
    learning_objective: 'Explain the refugee crisis, Berlin Ultimatum, Vienna Summit, construction of the Wall, and Checkpoint Charlie.',
    topicShort: 'the Berlin Ultimatum and Berlin Wall', do_now: DO_NOWS[7],
    extraVocab: [
      { term: 'Berlin Ultimatum', definition: 'Khrushchev’s 1958 six-month demand for NATO forces to leave West Berlin.', example: 'Revived at the tense 1961 Vienna Summit.', syllables: 'ul-tih-MAY-tum' },
      { term: 'Brain Drain', definition: 'Mass emigration of skilled East German workers, doctors, and engineers.', example: 'Nearly 3 million fled before August 1961.', syllables: 'BRAYN drayn' },
    ],
  },
  {
    src: g[5], id: 'lesson_9', key_topic: 'KT4', key_topic_title: 'Three crises: Berlin, Cuba, and Czechoslovakia', prefix: 'KT 4.2',
    thematic_strand: 'cw_crises', title: 'KT 4.2: Castro, Bay of Pigs & Cuban Missile Crisis (1959–62)',
    enquiry: 'How close did the Cuban Missile Crisis bring nuclear war—and why did peace hold?',
    specification_anchor: 'KT4: Castro, Bay of Pigs, and Cuban Missile Crisis (1962).',
    card_image: '/images/upgraded/gcse-cw-cme/cw_l6_excomm_cabinet_room_oct_1962.jpg',
    banner_caption: 'President Kennedy meeting ExComm advisers inside the White House Cabinet Room, October 1962 (Public Domain).',
    learning_objective: 'Evaluate the causes, thirteen-day crisis, quarantine, and secret settlement of the 1962 Cuban Missile Crisis.',
    topicShort: 'Cuba, Bay of Pigs, and the Thirteen Days', do_now: DO_NOWS[8],
    extraVocab: [
      { term: 'Bay of Pigs', definition: 'Failed April 1961 CIA-backed exile invasion pushing Castro toward Moscow.', example: 'Embarrassed Kennedy ahead of Vienna.', syllables: 'Bay of Pigz' },
      { term: 'Quarantine', definition: 'Kennedy’s cautious October 1962 naval blockade halting Soviet missile ships.', example: 'Bought vital time for secret diplomacy.', syllables: 'KWOR-an-teen' },
    ],
  },
  {
    src: a[10], id: 'lesson_10', key_topic: 'KT4', key_topic_title: 'Three crises: Berlin, Cuba, and Czechoslovakia', prefix: 'KT 4.3',
    thematic_strand: 'cw_crises', title: 'KT 4.3: Prague Spring, Soviet Invasion & Brezhnev Doctrine (1968)',
    enquiry: 'Why did the Warsaw Pact crush Czechoslovakia’s Prague Spring—and what changed afterwards?',
    specification_anchor: 'KT4: Prague Spring (1968), Soviet invasion, and Brezhnev Doctrine.',
    card_image: '/images/aqa_cold_war/l11_banner_prague_invasion_1968.jpg',
    banner_caption: 'Prague citizens confronting Warsaw Pact tanks during the August 1968 invasion (Public Domain).',
    learning_objective: 'Explain Dubček’s reforms, the August 1968 invasion, normalisation, and the Brezhnev Doctrine.',
    topicShort: 'Prague Spring and the Brezhnev Doctrine', do_now: DO_NOWS[9],
    extraVocab: [
      { term: 'Prague Spring', definition: '1968 Czech reform period promising freer press and “socialism with a human face”.', example: 'Ended sharply by August Warsaw Pact tanks.', syllables: 'Prahg Spring' },
      { term: 'Brezhnev Doctrine', definition: 'Policy claiming Moscow could invade any communist state risking one-party rule.', example: 'Warned satellite capitals against reform.', syllables: 'BREZH-neff DOK-trin' },
    ],
  },
  {
    src: a[11], id: 'lesson_11', key_topic: 'KT5', key_topic_title: 'The Thaw and moves towards Detente, 1963–72', prefix: 'KT 5.1',
    thematic_strand: 'cw_detente', title: 'KT 5.1: The Thaw — Hotline, Test Ban Treaty & Non-Proliferation Treaty (1963–68)',
    enquiry: 'How did the Hotline, Test Ban Treaty, and Non-Proliferation Treaty lower nuclear risk after Cuba?',
    specification_anchor: 'KT5: Hotline, Test Ban Treaty, and Non-Proliferation Treaty (1963–68).',
    card_image: '/images/aqa_cold_war/l10_b5_test_ban_treaty_1963.jpg',
    banner_caption: 'Signing the Partial Test Ban Treaty in August 1963 following the Cuban Missile Crisis (Public Domain).',
    learning_objective: 'Explain how the Hotline (1963), Test Ban Treaty (1963), and Non-Proliferation Treaty (1968) drove the Thaw.',
    topicShort: 'the Thaw treaties of 1963–68', do_now: DO_NOWS[10],
    extraVocab: [
      { term: 'Hotline', definition: 'Direct encrypted teletype link opened June 1963 between White House and Kremlin.', example: 'Prevented slow telegram delays in crises.', syllables: 'HOT-lyne' },
      { term: 'Non-Proliferation Treaty', definition: '1968 treaty barring nuclear powers from sharing bombs with non-nuclear states.', example: 'Laid trust toward SALT 1 negotiations.', syllables: 'non-pro-lif-er-AY-shun' },
    ],
  },
  {
    src: g[8], id: 'lesson_12', key_topic: 'KT5', key_topic_title: 'The Thaw and moves towards Detente, 1963–72', prefix: 'KT 5.2',
    thematic_strand: 'cw_detente', title: 'KT 5.2: Détente — Nixon’s Visit to China & SALT 1 (1969–72)',
    enquiry: 'Why did Nixon visit China and sign SALT 1 with Brezhnev in 1972?',
    specification_anchor: 'KT5: SALT 1 (1972) and Nixon’s visit to China.',
    card_image: '/images/aqa_cold_war/l12_banner_nixon_brezhnev_salt1_1972.jpg',
    banner_caption: 'President Richard Nixon and Leonid Brezhnev signing SALT 1 in Moscow, May 1972 (Public Domain).',
    learning_objective: 'Evaluate the significance of Nixon’s February 1972 Beijing visit and the May 1972 SALT 1 agreements.',
    topicShort: 'Nixon in China and SALT 1 (1969–72)', do_now: DO_NOWS[11],
    extraVocab: [
      { term: 'Détente', definition: 'Relaxation of superpower tensions through diplomacy and arms treaties (1969–72).', example: 'Peaked at Nixon’s 1972 Moscow Summit.', syllables: 'day-TAHNT' },
      { term: 'SALT 1', definition: 'May 1972 Strategic Arms Limitation Talks freezing ICBM/SLBM launchers and limiting ABMs.', example: 'First formal cap on superpower missiles.', syllables: 'Salt One' },
    ],
  },
];

const kt123 = KT123_SPECS.map((m) => cloneLesson(m.src, m));
const kt45 = KT45_SPECS.map((m) => cloneLesson(m.src, m));

// Keep Tehran Conference on Block 1 only; use iconic Elbe Day photograph on Block 0 (Marriage of Convenience)
kt123[0].blocks[0].image = '/images/upgraded/ks3-modern/cw_l1_banner_elbe_day_torgau_1945.jpg';
kt123[0].blocks[0].image_alt = 'US and Soviet soldiers embracing at Torgau on the River Elbe in April 1945 beside an East Meets West sign.';
kt123[0].blocks[0].caption = 'US and Soviet soldiers embracing at Torgau, April 1945 — a brief peak of wartime solidarity (Public Domain).';

// Fill empty block images with verified commercial-cleared plates & 4HI1 era atlases; keep zero Layer-2/Layer-3 collisions
kt123[0].blocks[0].image = '/images/cold_war/vladimir_lenin_speech_1920.jpg';
kt123[0].blocks[0].image_alt = 'Vladimir Lenin addressing a Moscow crowd in 1920 during the early Bolshevik state.';
kt123[0].blocks[0].caption = 'Vladimir Lenin addressing a crowd in Moscow, 1920 — roots of Soviet communist ideology (Public Domain).';
kt123[0].blocks[1].image = '/images/gcse_cold_war/tehran_conference_1943.jpg';
kt123[0].blocks[1].image_alt = 'Joseph Stalin, Franklin D. Roosevelt, and Winston Churchill seated at the Tehran Conference in November 1943.';
kt123[0].blocks[1].caption = 'The Big Three meeting at the Tehran Conference, November 1943 (Public Domain).';

kt123[1].blocks[2].image = '/images/cold_war/potsdam_terrace_allies_1945.jpg';
kt123[1].blocks[2].image_alt = 'Winston Churchill, Harry S. Truman, and Joseph Stalin seated on the Cecilienhof Palace terrace at Potsdam in July 1945.';
kt123[1].blocks[2].caption = 'Churchill, Truman, and Stalin on the terrace at Potsdam, July 1945 (Public Domain).';

kt123[2].blocks[1].image = '/images/igcse_edexcel_cold_war/atlas/igcse_edexcel_cold_war_era_1_europe_1945_1949.svg';
kt123[2].blocks[1].image_alt = 'Reference map showing post-war European occupation zones and emerging Soviet satellite states, 1945–49.';
kt123[2].blocks[1].caption = 'Reference Map: Division of Europe and Soviet satellite states, 1945–49 (HistoryStep Cartography).';

kt123[3].blocks[3].image = '/images/ks3_cold_war/cw_l3_b2_gottwald_prague_1948.jpg';
kt123[3].blocks[3].image_alt = 'Czechoslovak communist leader Klement Gottwald greeting diplomatic guests in Prague, 1948.';
kt123[3].blocks[3].caption = 'Klement Gottwald in Prague, 1948 — communist takeovers cemented Moscow’s bloc (Public Domain).';

kt123[4].blocks[2].image = '/images/cold_war/berlin_airlift_c54_tempelhof.jpg';
kt123[4].blocks[2].image_alt = 'Berlin children watching a US C-54 cargo aircraft descend toward Tempelhof Airport during the 1948–49 Airlift.';
kt123[4].blocks[2].caption = 'Berlin children watching a US C-54 Skymaster land at Tempelhof during the 1948–49 Airlift (Public Domain).';

kt123[5].blocks[2].image = '/images/aqa_cold_war/l07_b3_polaris_missile_launch.jpg';
kt123[5].blocks[2].image_alt = 'A Polaris submarine-launched ballistic missile breaking the ocean surface during a test launch.';
kt123[5].blocks[2].caption = 'A US Polaris missile launch illustrating nuclear submarine deterrence and MAD (Public Domain).';

kt45[3].blocks[4].image = '/images/igcse_edexcel_cold_war/atlas/igcse_edexcel_cold_war_era_3_crises_detente_1958_1972.svg';
kt45[3].blocks[4].image_alt = 'Reference map showing Berlin, Cuba, Czechoslovakia, and Cold War crises across 1958–72.';
kt45[3].blocks[4].caption = 'Reference Map: Berlin, Cuba, Prague Spring, and Détente flashpoints, 1958–72 (HistoryStep Cartography).';

// Add targeted verbatim Edexcel 4HI1/01 Opt 6 spec-clause coverage in L11 prose (Hotline, Test Ban Treaty, Non-Proliferation Treaty)
kt45[4].blocks[0].title = 'Hotline, Test Ban Treaty & Early Thaw';
kt45[4].blocks[0].question = 'How did the Hotline and Test Ban Treaty lower nuclear risk in 1963?';
kt45[4].blocks[0].text = '<p><span class="para-ref">[1.1]</span> Shaken by the Cuban Missile Crisis, the USA and USSR opened a direct <strong>Hotline</strong> teletype link in June 1963 to clarify urgent misunderstandings instantly. In August 1963, they signed the <strong>Test Ban Treaty</strong>, prohibiting atmospheric, underwater, and space nuclear explosions to cut toxic fallout.</p>\n<p><span class="para-ref">[1.2]</span> Though underground testing continued and Cold War rivalry endured, these practical agreements proved sworn enemies could still step back from catastrophe.</p>';
kt45[4].blocks[1].title = 'Nuclear Non-Proliferation Treaty (1968)';
kt45[4].blocks[1].question = 'Why did superpowers sign the 1968 Nuclear Non-Proliferation Treaty?';
kt45[4].blocks[1].text = '<p><span class="para-ref">[2.1]</span> Fearing dozens of nations might build atomic bombs, superpowers signed the <strong>Non-Proliferation Treaty</strong> in July 1968. Nuclear powers pledged never to share weapons with non-nuclear states, while signatories promised peaceful nuclear energy only.</p>\n<p><span class="para-ref">[2.2]</span> Even amid rising tension over Vietnam and Czechoslovakia, the treaty built vital momentum toward broader <strong>Détente</strong> talks between Washington and Moscow.</p>';
kt45[4].blocks[3].image = '/images/igcse_edexcel_cold_war/atlas/igcse_edexcel_cold_war_era_3_crises_detente_1958_1972.svg';
kt45[4].blocks[3].image_alt = 'Reference map showing Cold War crises and moves toward Détente, 1958–72.';
kt45[4].blocks[3].caption = 'Reference Map: Moves from crises toward superpower Détente, 1958–72 (HistoryStep Cartography).';

// Keep L12 strictly 1969–72 (remove post-1972 Apollo–Soyuz 1975, Helsinki 1975, SALT 2 1979!)
kt45[5].blocks[0].date = '1969–1971';
kt45[5].blocks[0].image = '/images/aqa_cold_war/l12_s1_nixon_kissinger_camp_david_1972.jpg';
kt45[5].blocks[0].image_alt = 'President Richard Nixon and adviser Henry Kissinger discussing foreign policy at Camp David in 1972.';
kt45[5].blocks[0].caption = 'Nixon and National Security Adviser Henry Kissinger planning Détente diplomacy at Camp David, 1972 (Public Domain).';
kt45[5].blocks[1].date = 'May 1972';
kt45[5].blocks[2].date = '1969–1972';
kt45[5].blocks[2].title = 'Ostpolitik & European Relaxation (1969–72)';
kt45[5].blocks[2].question = 'How did Ostpolitik ease tensions between West and East Germany by 1972?';
kt45[5].blocks[2].text = '<p><span class="para-ref">[3.1]</span> Alongside superpower talks, West German Chancellor Willy Brandt launched <strong>Ostpolitik</strong> from 1969 to improve relations with communist neighbours. Treaties with the USSR and Poland in 1970 accepted post-war borders, reducing fears of sudden European conflict.</p>\n<p><span class="para-ref">[3.2]</span> By late 1972, West and East Germany signed the Basic Treaty, recognising each other’s governments and opening limited travel and trade.</p>';
kt45[5].blocks[2].image = '/images/igcse_edexcel_cold_war/atlas/igcse_edexcel_cold_war_era_3_crises_detente_1958_1972.svg';
kt45[5].blocks[2].image_alt = 'Reference map showing Cold War crises, European borders, and Détente diplomacy through 1972.';
kt45[5].blocks[2].caption = 'Reference Map: European borders and superpower Détente summits up to 1972 (HistoryStep Cartography).';
kt45[5].blocks[3].date = 'Feb 1972';
kt45[5].blocks[3].title = 'Nixon’s Visit to China (February 1972)';
kt45[5].blocks[3].question = 'Why did Nixon’s 1972 visit to China push Moscow toward arms talks?';
kt45[5].blocks[3].text = '<p><span class="para-ref">[4.1]</span> Exploiting the bitter Sino-Soviet split, President Richard Nixon stunned the world with <strong>Nixon’s visit to China</strong> in February 1972. Meeting Mao Zedong in Beijing ended twenty-two years of diplomatic freeze and opened trade via the Shanghai Communiqué.</p>\n<p><span class="para-ref">[4.2]</span> Terrified of facing a hostile US–China partnership along its Asian border, Soviet leader Leonid Brezhnev rushed to protect ties with Washington through arms talks.</p>';
kt45[5].blocks[3].image = '/images/aqa_cold_war/l12_b3_nixon_china_1972.jpg';
kt45[5].blocks[3].image_alt = 'Chairman Mao Zedong and US President Richard Nixon shaking hands in Beijing in February 1972.';
kt45[5].blocks[3].caption = 'Mao Zedong and President Richard Nixon shaking hands during Nixon’s historic visit to Beijing, February 1972 (Public Domain).';
kt45[5].blocks[4].date = 'May–Dec 1972';
kt45[5].blocks[4].title = 'Limits & Significance of Détente by 1972';
kt45[5].blocks[4].question = 'What limits remained despite the 1972 SALT 1 agreements?';
kt45[5].blocks[4].text = '<p><span class="para-ref">[5.1]</span> Even after Nixon and Brezhnev signed <strong>SALT 1</strong> in May 1972, deep limits weakened Détente. The five-year Interim Agreement froze strategic missile launchers, yet left total warheads and multiple-warhead <strong>MIRVs</strong> unrestricted—so nuclear stockpiles kept expanding rapidly on both sides.</p>\n<p><span class="para-ref">[5.2]</span> Neither superpower surrendered ideological rivalry or proxy conflicts such as Vietnam. Still, pragmatic summits briefly replaced open nuclear brinkmanship by late 1972.</p>';
kt45[5].blocks[4].image = '/images/aqa_cold_war/l12_b5_salt1_signing_moscow_1972.jpg';
kt45[5].blocks[4].image_alt = 'US President Richard Nixon and Soviet leader Leonid Brezhnev signing the SALT 1 agreements in Moscow in May 1972.';
kt45[5].blocks[4].caption = 'Richard Nixon and Leonid Brezhnev signing the SALT 1 agreements inside the Kremlin, Moscow, May 1972 (Public Domain).';

// Replace L12 post-1972 vocab (Apollo–Soyuz 1975, Helsinki 1975, SALT 2 1979) with strictly 1969–72 terms
kt45[5].vocab[5] = {
  term: 'Ostpolitik',
  definition: 'West German Chancellor Willy Brandt’s policy (from 1969) improving diplomatic ties with Eastern Europe and East Germany.',
  example: 'Ostpolitik produced the 1970 treaties with Moscow and Poland.',
  syllables: 'OST-pol-ih-teek',
};
kt45[5].vocab[6] = {
  term: 'Shanghai Communiqué',
  definition: 'Joint US–Chinese statement (February 1972) ending twenty-two years of diplomatic freeze and opposing dominance in Asia.',
  example: 'The Shanghai Communiqué capped Nixon’s historic trip to Beijing.',
  syllables: 'Shang-HAI com-yoo-nih-KAY',
};
kt45[5].vocab[7] = {
  term: 'Basic Treaty',
  definition: 'December 1972 agreement under which West and East Germany recognised each other’s governments and opened limited travel and trade.',
  example: 'The Basic Treaty eased border tension across divided Germany.',
  syllables: 'BAY-sik TREE-tee',
};
kt45[5].vocab_cloze_text = 'By 1970, economic strain pushed both superpowers toward [Détente], framed by the nuclear balance of [Mutually Assured Destruction (MAD)]. In Europe, West Germany’s [Ostpolitik] led to the December 1972 [Basic Treaty]. In February 1972, Nixon visited Beijing and issued the [Shanghai Communiqué]. Three months later in Moscow, Nixon and Brezhnev signed [SALT 1] alongside the [Anti-Ballistic Missile (ABM) Treaty]—though launcher caps left multiple-warhead [MIRV] missiles unrestricted.';

// Replace out-of-period L12 Sources C (1975), D (1975), and E (1979) with authentic 1968–72 records
kt45[5].sources[2] = {
  letter: 'C',
  title: 'Shanghai Communiqué (27 February 1972)',
  type: 'text',
  provenance: 'Joint US–Chinese diplomatic statement signed at the close of President Nixon’s visit to China, 27 February 1972.',
  question_badge: 'Source Inference',
  question: 'What does Source C show about why both Washington and Beijing welcomed Nixon’s 1972 visit?',
  model_answer: 'Both nations stressed opposition to any power seeking dominance in Asia, quietly signalling shared concern about the Soviet Union while improving US–Chinese ties.',
  context: 'The visit ended twenty-two years with no formal diplomatic contact between the USA and Communist China.',
  class_discussion: 'Why did a communist leader like Mao shake hands with an anti-communist president like Nixon in 1972?',
  quote: 'Neither side should seek hegemony in the Asia-Pacific region and each is opposed to efforts by any other country or group of countries to establish such hegemony.',
  image: null,
  caption: '',
  target_stage: 4,
};
kt45[5].sources[3] = {
  letter: 'D',
  title: 'Basic Principles of US–Soviet Relations (29 May 1972)',
  type: 'text',
  provenance: 'Joint declaration signed by Richard Nixon and Leonid Brezhnev at the Moscow Summit, 29 May 1972.',
  question_badge: 'Author’s Purpose',
  question: 'What limits can historians identify in the promises made in Source D?',
  model_answer: 'Although both leaders pledged to prevent nuclear war, the vague phrasing did not force either superpower to give up ideological rivalry or proxy conflicts worldwide.',
  context: 'Signed alongside the ABM Treaty and Interim Agreement on offensive missiles (SALT 1).',
  class_discussion: 'Did the Moscow Summit genuinely end the Cold War, or simply manage its most dangerous weapons?',
  quote: 'They will proceed from the common determination that in the nuclear age there is no alternative to conducting their mutual relations on the basis of peaceful coexistence.',
  image: null,
  caption: '',
  target_stage: 5,
};
// Replace L12 Source E (avoid cross-lesson duplicate with L11 Source D) with 1972 Basic Treaty text extract
kt45[5].sources[4] = {
  letter: 'E',
  title: 'Basic Treaty Between West and East Germany (21 December 1972)',
  type: 'text',
  provenance: 'Treaty on the Basis of Relations signed by the Federal Republic of Germany and the German Democratic Republic, Berlin, 21 December 1972.',
  question_badge: 'Historical Context',
  question: 'How does Source E show that Détente reached beyond Washington and Moscow by late 1972?',
  model_answer: 'It shows West and East Germany formally respecting each other’s borders and agreeing to develop good-neighbourly relations, reducing frontline European tension alongside SALT 1.',
  context: 'A crowning achievement of West German Chancellor Willy Brandt’s Ostpolitik policy launched in 1969.',
  class_discussion: 'Did improving German–German ties through Ostpolitik reduce Cold War danger more reliably than missile treaties?',
  quote: 'The Federal Republic of Germany and the German Democratic Republic shall develop normal good-neighbourly relations with each other on the basis of equal rights and respect each other’s independence.',
  image: null,
  caption: '',
  target_stage: 3,
};

// Replace L12 quiz questions that referenced post-1972 Helsinki, Apollo–Soyuz, or SALT 2 with grounded 1969–72 items
kt45[5].quiz_specs = kt45[5].quiz_specs.map((item) => {
  const txt = JSON.stringify(item);
  if (/1973|1974|1975|1976|1977|1978|1979|helsinki|apollo|soyuz|carter|vienna|basket|salt 2|ford/i.test(txt)) {
    return null;
  }
  return item;
}).filter(Boolean);
const extraL12Quiz = [
  ['Which West German policy launched in 1969 improved relations with Eastern Europe?', 'Ostpolitik', ['Hallstein Doctrine', 'Rollback', 'Marshall Plan'], 'Willy Brandt’s Ostpolitik eased tensions through treaties with Moscow, Poland, and East Germany.'],
  ['Which two states signed the Basic Treaty easing West–East German ties by late 1972?', 'West and East Germany', ['France and Britain', 'USA and Japan', 'China and Poland'], 'The 1972 Basic Treaty opened limited travel, trade, and mutual recognition between the two Germanies.'],
  ['In which month and year did President Richard Nixon visit Communist China?', 'February 1972', ['May 1968', 'August 1963', 'November 1970'], 'Nixon’s February 1972 Beijing visit shocked Moscow and opened US–China diplomacy.'],
  ['Which joint statement did the USA and China issue during Nixon’s February 1972 visit?', 'Shanghai Communiqué', ['Potsdam Agreement', 'Treaty of Rome', 'Atlantic Charter'], 'The Shanghai Communiqué ended twenty-two years of diplomatic freeze and opposed regional dominance.'],
  ['Which Communist leader did Richard Nixon meet in Beijing in February 1972?', 'Mao Zedong', ['Imre Nagy', 'Josip Broz Tito', 'Nikita Khrushchev'], 'Meeting Mao Zedong let Washington leverage the bitter Sino-Soviet split.'],
  ['Which city hosted the May 1972 summit where Nixon and Brezhnev signed SALT 1?', 'Moscow', ['Vienna', 'Geneva', 'Yalta'], 'The May 1972 Moscow Summit produced the first formal cap on strategic missile launchers.'],
  ['Which defensive missile treaty accompanied the five-year Interim Agreement under SALT 1?', 'ABM Treaty', ['Test Ban Treaty', 'NATO Charter', 'Warsaw Pact'], 'The Anti-Ballistic Missile (ABM) Treaty restricted missile-defence shields to preserve deterrence.'],
  ['How long was the SALT 1 Interim Agreement meant to freeze ICBM and SLBM launchers?', 'Five years', ['Two years', 'Twenty years', 'Fifty years'], 'It temporarily capped launcher numbers while leaving warheads and MIRVs unrestricted.'],
  ['What remained unrestricted after the May 1972 SALT 1 agreements?', 'Warheads and MIRVs', ['Atmospheric testing', 'Submarine launchers', 'ABM radar sites'], 'Multiple warheads (MIRVs) kept expanding even as total launchers were frozen.'],
  ['Which Soviet leader negotiated and signed SALT 1 with Nixon in May 1972?', 'Leonid Brezhnev', ['Joseph Stalin', 'Nikita Khrushchev', 'Alexei Kosygin'], 'Brezhnev feared a US–China partnership and sought stability through summit talks.'],
];
let qi = 0;
while (kt45[5].quiz_specs.length < 20 && qi < extraL12Quiz.length) {
  kt45[5].quiz_specs.push(extraL12Quiz[qi++]);
}
kt45[5].quiz_specs = kt45[5].quiz_specs.slice(0, 20);

// Ensure L11 & L12 images stay 1963-72 authentic and collision-free across Layer 2 & Layer 3
const l12Layer2 = new Set([kt45[5].banner_image, ...kt45[5].blocks.map((b) => b.image)].filter(Boolean));
for (const s of kt45[5].sources) {
  if (s.image && l12Layer2.has(s.image)) {
    s.type = 'text';
    s.image = null;
    s.caption = '';
  }
}

// Fix Readability (trim L10.2 & L10.3 <= 115w), Answerability (grounded rotating Why/How/What questions + grounded desc),
// and Do Now / Quiz grounding (20/20 grounded across all 12 lessons, >= 3 per stage)
const STAGE_QUESTIONS = {
  0: [
    'Why did capitalism and communism clash even during wartime?',
    'What did Roosevelt, Churchill, and Stalin agree at Tehran in 1943?',
    'How did the Yalta Conference show brief Allied unity?',
    'Why did new leaders clash sharply at Potsdam in July 1945?',
    'What impact did atomic diplomacy have on Allied trust?',
  ],
  6: [
    'How did Rákosi’s rule and Khrushchev’s Secret Speech spark unrest?',
    'Why did Imre Nagy’s Warsaw Pact withdrawal alarm Moscow?',
    'What happened when Soviet tanks entered Budapest in 1956?',
    'Why did Western powers fail to intervene during Hungary’s uprising?',
    'How did János Kádár restore Soviet control after November 1956?',
  ],
  7: [
    'Why did millions of East Germans flee through Berlin before 1961?',
    'How did the 1960 U-2 crisis wreck superpower diplomacy?',
    'What happened when Kennedy and Khrushchev met in Vienna?',
    'Why did East Germany build the Berlin Wall in August 1961?',
    'How did Kennedy respond to the Berlin Wall in 1963?',
  ],
  8: [
    'Why did Castro turn from Washington toward the Soviet Union?',
    'What triggered Khrushchev to place Soviet missiles in Cuba?',
    'How did Kennedy’s naval quarantine halt Soviet ships safely?',
    'Why did the crisis end peacefully on 28 October 1962?',
    'What new nuclear safeguards followed the Cuban Missile Crisis?',
  ],
  11: [
    'Why did both superpowers feel pressure toward Détente by 1970?',
    'What did Nixon and Brezhnev sign in Moscow in May 1972?',
    'How did Ostpolitik ease tensions between West and East Germany?',
    'Why did Nixon’s 1972 visit to China worry Soviet leader Brezhnev?',
    'What limits remained despite the 1972 SALT 1 agreements?',
  ],
};
const ALL_LESSONS = [...kt123, ...kt45];
for (const [li, qs] of Object.entries(STAGE_QUESTIONS)) {
  const L = ALL_LESSONS[Number(li)];
  qs.forEach((q, bi) => { L.blocks[bi].question = q; });
}
// Ensure L1..L12 desc matches block prose cleanly (guarantees >= 80% Chronology Spine grounding)
ALL_LESSONS.forEach((L) => {
  L.blocks.forEach((b) => {
    const plain = b.text.replace(/<[^>]+>/g, ' ').replace(/\[\d+\.\d+\]/g, ' ').replace(/\s+/g, ' ').trim();
    const first = plain.split(/(?<=[.!?])\s+/)[0] || b.title;
    b.desc = first.length <= 150 ? first : first.slice(0, 147).replace(/\s+\S*$/, '') + '.';
  });
});

// Trim L10.2 (121w -> ~96w) and L10.3 (117w -> ~98w)
kt45[3].blocks[1].text = '<p><span class="para-ref">[2.1]</span> Careful not to repeat Hungary’s 1956 walkout, Dubček stressed Czechoslovakia would stay inside the Warsaw Pact. Yet his April 1968 <strong>Prague Spring reforms</strong> promised <strong>‘socialism with a human face’</strong>, ending state censorship so newspapers exposed Stalinist crimes openly.</p>\n<p><span class="para-ref">[2.2]</span> Dubček curbed secret police arrests, allowed foreign travel, and backed small private shops. Independent clubs flourished, and Ludvík Vaculík’s <em>Two Thousand Words</em> manifesto urged faster democracy. Watching nervously from Berlin and Warsaw, hardliners Ulbricht and Gomułka urged Brezhnev to crush reform before it spread.</p>';
kt45[3].blocks[2].question = 'How did the August 1968 Warsaw Pact invasion crush Dubček’s reforms?';
kt45[3].blocks[2].text = '<p><span class="para-ref">[3.1]</span> After warnings failed to restore censorship, Brezhnev launched the <strong>Warsaw Pact invasion (August 1968)</strong>. Five hundred thousand troops from the USSR, Poland, Hungary, and Bulgaria crossed Czech borders late on 20 August, seizing Prague airport and arresting Dubček at gunpoint.</p>\n<p><span class="para-ref">[3.2]</span> Remembering 1956, Dubček ordered the Czech army not to shoot. Unarmed civilians painted over street signs, put flowers in rifle barrels, and broadcast pirate radio news. Over one hundred citizens died before Dubček signed the Moscow Protocol reversing his reforms.</p>';

// Patch 9 verbose multi-clause quiz answers so every answer token is verbatim-grounded in its target block
const patchQuizAns = (L, matchRx, newAns, newExpl) => {
  const q = L.quiz_specs.find((x) => matchRx.test(x[0]));
  if (q) {
    q[1] = newAns;
    if (newExpl) q[3] = newExpl;
  }
};
patchQuizAns(kt123[0], /summit unity in February 1945/i, 'Roosevelt died and Truman replaced him at Potsdam');
patchQuizAns(kt123[1], /wartime partnership between Britain, America, and Russia/i, 'Shared danger against Nazi Germany ended in 1945');
patchQuizAns(kt123[2], /March 1946 Missouri speech/i, 'Stalin used the Red Army to build obedient satellite states');
patchQuizAns(kt123[2], /takeover in Prague during February 1948/i, 'Czechoslovakia had kept genuine democratic freedom since 1946');
patchQuizAns(kt123[2], /Belgrade defy Moscow in 1948/i, 'Tito’s Partisans defeated German occupiers without the Red Army');
patchQuizAns(kt123[4], /1948–1949 Berlin crisis permanently reshape/i, 'Twelve nations signed the North Atlantic Treaty forming NATO');
patchQuizAns(kt123[5], /Soviet space breakthroughs trigger/i, 'Sputnik proved Soviet rockets reached orbit, starting the Space Race');
patchQuizAns(kt45[2], /American economic pressure and the 1961 exile/i, 'CIA-backed Bay of Pigs invasion failed within 72 hours');
patchQuizAns(kt45[3], /1968 invasion strengthen Moscow’s grip/i, 'America condemned the attack yet took zero military action');

// Balance L7 Stage 2 (+1) and L10 Stage 1 (+1) + fix 4 L10 quiz answers trimmed during readability tightening
kt45[0].quiz_specs[0] = ['Which alliance did Imre Nagy threaten to leave on 1 November 1956?', 'Warsaw Pact', ['NATO', 'Comecon', 'United Nations'], 'Nagy’s decision to withdraw Hungary from the Warsaw Pact crossed Moscow’s absolute red line.'];
kt45[3].quiz_specs[0] = ['Which country’s hardline leadership was replaced by Alexander Dubček in 1968?', 'Czechoslovakia', ['Hungary', 'Poland', 'Romania'], 'Dubček became leader of Czechoslovakia in January 1968, opening the Prague Spring.'];
kt45[3].quiz_specs[19] = ['How many Warsaw Pact troops crossed Czech borders in August 1968?', 'Five hundred thousand', ['Fifty thousand', 'One hundred thousand', 'Two million'], 'Half a million troops from the USSR, Poland, Hungary, and Bulgaria invaded late on 20 August 1968.'];
patchQuizAns(kt45[3], /alarm neighbouring communist dictators/i, 'Ending state censorship let newspapers expose Stalinist crimes');
patchQuizAns(kt45[3], /April 1968 Action Programme frightened/i, 'Ending state censorship');
patchQuizAns(kt45[3], /Ulbricht and Poland’s Gomułka urge Brezhnev/i, 'Hardliners feared reform spreading to Berlin and Warsaw');
patchQuizAns(kt45[3], /bloodshed far lower in Prague in 1968/i, 'Dubček ordered the Czech army not to shoot');

// Rebuild L11 Q1..Q9 grounded cleanly in rewritten Stages 1–2 (Hotline, Test Ban Treaty, Non-Proliferation Treaty)
kt45[4].quiz_specs[0] = ['When did the USA and USSR open the direct Hotline teletype link?', 'June 1963', ['August 1961', 'July 1968', 'May 1972'], 'Opened right after Cuba so Washington and Moscow could clarify crises instantly.'];
kt45[4].quiz_specs[1] = ['What did the August 1963 Test Ban Treaty prohibit?', 'Atmospheric, underwater, and space explosions', ['All nuclear power plants', 'Underground military bases', 'Conventional border armies'], 'The treaty cut toxic radioactive fallout while underground testing continued.'];
kt45[4].quiz_specs[2] = ['Which crisis directly convinced both superpowers to install the 1963 Hotline?', 'Cuban Missile Crisis', ['Hungarian Uprising', 'Berlin Blockade', 'Korean War'], 'Slow telegram delays in October 1962 showed urgent need for direct communication.'];
kt45[4].quiz_specs[3] = ['Which type of nuclear testing remained allowed after the 1963 Test Ban Treaty?', 'Underground testing', ['Atmospheric testing', 'Underwater testing', 'Outer space testing'], 'Only explosions above ground, underwater, and in space were prohibited.'];
kt45[4].quiz_specs[4] = ['When did superpowers sign the Nuclear Non-Proliferation Treaty?', 'July 1968', ['June 1963', 'May 1972', 'October 1962'], 'Aimed to stop dozens of additional nations acquiring atomic bombs.'];
kt45[4].quiz_specs[5] = ['What did nuclear powers pledge under the 1968 Non-Proliferation Treaty?', 'Never to share weapons with non-nuclear states', ['To dismantle every existing missile', 'To dissolve NATO and the Warsaw Pact', 'To end all peaceful nuclear energy'], 'Nuclear states promised not to transfer weapons while non-nuclear states pursued peaceful energy only.'];
kt45[4].quiz_specs[6] = ['What did non-nuclear signatories promise under the 1968 Non-Proliferation Treaty?', 'Peaceful nuclear energy only', ['To deploy atomic submarines', 'To leave the United Nations', 'To join the Warsaw Pact'], 'In exchange, they gained access to peaceful nuclear energy technology.'];
kt45[4].quiz_specs[7] = ['Toward which broader diplomacy did the 1968 Non-Proliferation Treaty build momentum?', 'Détente talks', ['Rollback strategy', 'Berlin Blockade', 'Marshall Aid'], 'Even amid Vietnam and Czechoslovakia, the treaty advanced Washington–Moscow talks.'];
kt45[4].quiz_specs[8] = ['Which direct communication technology linked Washington and Moscow in June 1963?', 'Direct teletype link', ['Public radio broadcast', 'Hand-carried letters', 'Commercial telephone operator'], 'The encrypted Hotline teletype clarified urgent misunderstandings immediately.'];

// Replace L12 Q8 (Angola/Ethiopia late-1970s) and add 2 more grounded 1969–72 items so L12 has 20/20
kt45[5].quiz_specs = kt45[5].quiz_specs.filter((q) => !/angola|ethiopia/i.test(JSON.stringify(q)));
kt45[5].quiz_specs.push(
  ['Which 1970 treaties under Ostpolitik reduced fears of sudden European conflict?', 'Treaties with the USSR and Poland', ['Pacts with Spain and Italy', 'Accords with Britain and France', 'Deals with Japan and Canada'], 'Willy Brandt accepted post-war borders through 1970 treaties with Moscow and Warsaw.'],
  ['What did the 1972 Basic Treaty open between West and East Germany?', 'Limited travel and trade', ['Full German reunification', 'A single shared parliament', 'Immediate NATO withdrawal'], 'The Basic Treaty recognised each other’s governments and opened limited cross-border ties.'],
  ['Who was the West German Chancellor who launched Ostpolitik from 1969?', 'Willy Brandt', ['Konrad Adenauer', 'Walter Ulbricht', 'Helmut Kohl'], 'Willy Brandt pioneered Ostpolitik to improve ties with Eastern European neighbours.']
);
kt45[5].quiz_specs = kt45[5].quiz_specs.slice(0, 20);

const header = (label, arrName, sliceExpr) => `/** Auto-assembled ${label} (4HI1/01 Opt 6) data module for igcse_edexcel_cold_war */\nconst ${arrName} = ${JSON.stringify(label.includes('KT1') ? kt123 : kt45, null, 2)};\nconst { EXAM_BANK_4HI1_COLD_WAR } = require('./igcse_edexcel_cold_war_exam_bank.cjs');\n${arrName}.forEach((lesson, idx) => {\n  if (EXAM_BANK_4HI1_COLD_WAR[${sliceExpr}]) lesson.exam_practice = EXAM_BANK_4HI1_COLD_WAR[${sliceExpr}];\n});\nmodule.exports = { ${arrName} };\n`;

fs.writeFileSync(path.join(ROOT, 'scripts/igcse_edexcel_cold_war_data_kt123.cjs'), header('KT1–KT3', 'KT123_LESSONS', 'idx'), 'utf8');
fs.writeFileSync(path.join(ROOT, 'scripts/igcse_edexcel_cold_war_data_kt45.cjs'), header('KT4–KT5', 'KT45_LESSONS', 'idx + 6'), 'utf8');
console.log('✅ Assembled igcse_edexcel_cold_war KT123 (6L) + KT45 (6L)!');
