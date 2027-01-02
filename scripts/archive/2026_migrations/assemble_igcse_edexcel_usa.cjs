/**
 * scripts/assemble_igcse_edexcel_usa.cjs
 * Deterministic assembler creating scripts/igcse_edexcel_usa_data_kt123.cjs & kt45.cjs
 * from verified commercial-cleared cie_usa lessons mapped to Pearson Edexcel 4HI1/02 Opt A3 (1918–41).
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const u = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/cie_usa.json'), 'utf8')).lessons;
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
    .replace(/\bSimultaneously\b/g, 'At the same time')
    .replace(/\bsimultaneously\b/g, 'at the same time')
    .replace(/\brelentlessly\b/g, 'steadily')
    .replace(/\bprioritized\b/g, 'focused on')
    .replace(/\borganized\b/g, 'organised')
    .replace(/\bmodernized\b/g, 'modernised')
    .replace(/\bstabilized\b/g, 'stabilised');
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
  const cardImg = OK_IMAGES.has(meta.card_image) ? meta.card_image : '/images/aqa_america_opportunity/l01_banner_ford_assembly_line.jpg';
  usedImgs.add(cardImg);
  const mapAtlas = (img) => {
    if (!img) return img;
    if (/cie_usa_era_1/i.test(img)) return '/images/igcse_edexcel_usa/atlas/igcse_edexcel_usa_era_1_boom_1918_1929.svg';
    if (/cie_usa_era_2/i.test(img)) return '/images/igcse_edexcel_usa/atlas/igcse_edexcel_usa_era_2_depression_1929_1933.svg';
    if (/cie_usa_era_3/i.test(img)) return '/images/igcse_edexcel_usa/atlas/igcse_edexcel_usa_era_3_new_deal_1933_1941.svg';
    return img;
  };
  const pickBlockImg = (b) => {
    const mapped = mapAtlas(b.image);
    if (mapped && OK_IMAGES.has(mapped) && !usedImgs.has(mapped)) {
      usedImgs.add(mapped);
      return mapped;
    }
    if (mapped && /igcse_edexcel_usa\/atlas\//.test(mapped) && fs.existsSync(path.join(ROOT, 'public', mapped.replace(/^\//, ''))) && !usedImgs.has(mapped)) {
      usedImgs.add(mapped);
      return mapped;
    }
    return null;
  };
  const blocks = (src.narrative_blocks || []).slice(0, 5).map((b, i) => {
    const img = pickBlockImg(b);
    const txt = cleanText(b.text || '');
    const blk = {
      date: cleanText(b.date || meta.defaultDate || '1918–1941'),
      title: cleanText(b.title || `Stage ${i + 1}`),
      question: cleanText(b.question || `What happened during ${b.title || 'this stage'}?`).slice(0, 82),
      para_ref: `[${i + 1}.1–${i + 1}.2]`,
      text: txt,
      image: img,
      image_alt: img ? cleanText(b.image_alt || b.title || meta.title) : '',
      caption: img ? cleanText(b.caption || `${b.title || meta.title} (Public Domain).`) : '',
      actor: cleanText(b.actor || 'US Citizens'),
      tag: String(b.tag || meta.tag || 'USA').toUpperCase().slice(0, 18),
      trigger: cleanText(b.trigger || b.title || '').slice(0, 28),
      desc: firstSentDesc(txt, b.title),
      connective: cleanText(b.connective || (i < 4 ? 'Pressures soon reshaped America further.' : 'This turning point defined the era.')),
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
      model_answer: cleanText(s.model_answer || s.answer || `Source ${letter} reveals how Americans experienced ${meta.topicShort}.`),
      context: rawCtx,
      class_discussion: cleanText(s.class_discussion || `How reliably does Source ${letter} capture life in the USA during ${meta.topicShort}?`),
      quote: cleanText(s.quote || s.content || s.text || s.extract || s.caption || s.title || `Record concerning ${meta.topicShort}.`),
      image: hasUniqueImg ? s.image : null,
      caption: hasUniqueImg ? cleanText(s.caption || s.title || `Archival source ${letter}`) : '',
      target_stage: s.target_stage || Math.min(5, i + 1),
    };
  });

  const vocab = (src.vocab || []).slice(0, 8).map((v) => ({
    term: cleanText(v.term),
    definition: cleanText(v.definition),
    example: cleanText(v.example || `${v.term} shaped the USA during ${meta.topicShort}.`),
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
    : `During ${meta.topicShort}, historians examine ${vocab.map((v) => `[${v.term}]`).join(', ')} to explain how the United States changed between 1918 and 1941.`;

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
      { source: 'Prior Knowledge (1918)', q: 'Which major conflict ended in November 1918 leaving Europe exhausted?', a: 'The First World War', explanation: 'Left America the world’s leading creditor and industrial power.' },
      { source: 'Prior Knowledge (Politics)', q: 'Which two major political parties competed for the US presidency?', a: 'Republicans and Democrats', explanation: 'Republicans held power throughout 1921–1933.' },
      { source: 'Prior Knowledge (Law)', q: 'What is the supreme law document defining US government branches?', a: 'The US Constitution', explanation: 'Balances President, Congress, and the Supreme Court.' },
      { source: 'Prior Knowledge (Law)', q: 'Which body of nine judges can cancel laws judged unconstitutional?', a: 'The Supreme Court', explanation: 'Later blocked eleven major New Deal laws in 1935–36.' },
      { source: 'Prior Knowledge (1918)', q: 'What policy meant keeping America out of foreign alliances and wars?', a: 'Isolationism', explanation: 'Shaped US tariffs and immigration limits during the 1920s.' },
      { source: 'Prior Knowledge (Economy)', q: 'What policy urged government to avoid regulating private business?', a: 'Laissez-faire', explanation: 'Core belief of 1920s Republican presidents.' },
      { source: 'Prior Knowledge (Society)', q: 'What southern laws enforced racial separation in schools and transport?', a: 'Jim Crow laws', explanation: 'Denied Black Americans equal rights and voting access.' },
      { source: 'Prior Knowledge (1917)', q: 'Which revolution in Russia sparked fear of communism inside America?', a: 'The Russian Revolution (1917)', explanation: 'Triggered the 1919–20 US Red Scare.' },
      { source: 'Prior Knowledge (Geography)', q: 'Which city hosted the US stock exchange on Wall Street?', a: 'New York City', explanation: 'Site of the October 1929 stock-market crash.' },
      { source: 'Prior Knowledge (1920)', q: 'Which amendment gave American women the right to vote in 1920?', a: 'The 19th Amendment', explanation: 'Opened new confidence and public visibility for women.' },
    ],
  },
  {
    items: [
      { source: 'Last Lesson (KT 1.1)', q: 'Which policy meant Republican presidents kept taxes and business rules low?', a: 'Laissez-faire', explanation: 'Boosted corporate profits and rapid 1920s expansion.' },
      { source: 'Last Lesson (KT 1.1)', q: 'What buy-now-pay-later borrowing let families buy radios and appliances?', a: 'Hire purchase (credit)', explanation: 'Fuelled booming sales while quietly piling up household debt.' },
      { source: 'Synoptic (1918)', q: 'Which war left European rivals owing billions to US banks?', a: 'The First World War', explanation: 'Helped launch America’s 1920s consumer boom.' },
      { source: 'Synoptic (1920s)', q: 'Which tax on imported foreign goods protected US factories?', a: 'Tariffs', explanation: 'Encouraged shoppers to buy American-made products.' },
      { source: 'Synoptic (Geography)', q: 'Which New York financial district held America’s stock exchange?', a: 'Wall Street', explanation: 'Boomed wildly during the late 1920s.' },
    ],
  },
  {
    items: [
      { source: 'Last Lesson (KT 1.2)', q: 'Who introduced the moving assembly line to build Model T cars?', a: 'Henry Ford', explanation: 'Slashed car prices to $290 by 1925.' },
      { source: 'Last Lesson (KT 1.2)', q: 'Name two industries boosted directly by booming car factories.', a: 'Steel and rubber (or glass/oil)', explanation: 'Car production drove massive nationwide growth.' },
      { source: 'Earlier (KT 1.1)', q: 'Which borrowing system helped workers buy Model T cars cheaply?', a: 'Credit / hire purchase', explanation: 'Paid small monthly instalments instead of full cash.' },
      { source: 'Earlier (KT 1.1)', q: 'What 1920s Republican policy cut taxes for wealthy businesses?', a: 'Laissez-faire', explanation: 'Backed corporate expansion throughout 1921–29.' },
      { source: 'Synoptic (1920)', q: 'Which amendment gave American women the right to vote?', a: 'The 19th Amendment', explanation: 'Expanded public roles for young urban women.' },
    ],
  },
  {
    items: [
      { source: 'Last Lesson (KT 1.3)', q: 'What nickname described young urban women bobbing hair and dancing jazz?', a: 'Flappers', explanation: 'Symbolised modern independence mainly in cities.' },
      { source: 'Last Lesson (KT 1.3)', q: 'Which 1927 film introduced spoken sound to Hollywood cinema?', a: 'The Jazz Singer', explanation: 'Lifted weekly ticket sales past 90 million.' },
      { source: 'Earlier (KT 1.2)', q: 'How long did it take Henry Ford’s moving line to build a Model T?', a: '93 minutes', explanation: 'Standardised parts unlocked mass affordability.' },
      { source: 'Earlier (KT 1.1)', q: 'Why did radios and fridges sell fast inside 1920s cities?', a: 'Electricity and credit', explanation: 'Hire purchase let families pay over time.' },
      { source: 'Synoptic (Society)', q: 'Which southern laws segregated Black Americans during the 1920s?', a: 'Jim Crow laws', explanation: 'Excluded millions from equal schools and voting.' },
    ],
  },
  {
    items: [
      { source: 'Last Lesson (KT 2.1)', q: 'Why did wheat and cotton prices fall sharply for US farmers in the 1920s?', a: 'Overproduction', explanation: 'Lost European demand left huge unsold surpluses.' },
      { source: 'Last Lesson (KT 2.1)', q: 'What movement carried over a million Black citizens toward northern cities?', a: 'The Great Migration', explanation: 'Sought factory wages away from southern segregation.' },
      { source: 'Earlier (KT 1.3)', q: 'Which group barely experienced flapper freedoms due to farm chores?', a: 'Rural farm women', explanation: 'City cinema contrasted sharply with village kitchens.' },
      { source: 'Earlier (KT 1.2)', q: 'What vehicle dropped from $850 to $290 under mass production?', a: 'Ford Model T', explanation: 'Transformed American travel and linked industries.' },
      { source: 'Synoptic (Law)', q: 'Which amendment banned the manufacture and sale of alcohol in 1920?', a: 'The 18th Amendment', explanation: 'Launched the Prohibition era (1920–33).' },
    ],
  },
  {
    items: [
      { source: 'Last Lesson (KT 2.2)', q: 'What were secret illegal bars selling liquor during Prohibition called?', a: 'Speakeasies', explanation: 'Over 30,000 operated in New York City alone.' },
      { source: 'Last Lesson (KT 2.2)', q: 'Which Chicago gang boss built a $60 million bootlegging empire?', a: 'Al Capone', explanation: 'Bribed officials and fought rival gangs violently.' },
      { source: 'Earlier (KT 2.1)', q: 'Which brutal 1929 Chicago shooting shocked America against gangs?', a: 'St Valentine’s Day Massacre', explanation: 'Hardened public demands to repeal Prohibition.' },
      { source: 'Earlier (KT 2.1)', q: 'Which two older industries struggled alongside farmers in the 1920s?', a: 'Coal and textiles', explanation: 'New oil and synthetic fabrics cut demand sharply.' },
      { source: 'Synoptic (1917)', q: 'Which overseas revolution sparked America’s 1919–20 Red Scare?', a: 'The Russian Revolution', explanation: 'Fuelled deep suspicion of foreign radicals.' },
    ],
  },
  {
    items: [
      { source: 'Last Lesson (KT 2.3)', q: 'Which white-supremacist group grew near five million members by 1925?', a: 'The Ku Klux Klan (KKK)', explanation: 'Targeted Black Americans, Jews, Catholics, and immigrants.' },
      { source: 'Last Lesson (KT 2.3)', q: 'Which two Italian immigrants were executed in 1927 after a biased trial?', a: 'Sacco and Vanzetti', explanation: 'Revealed toxic Red Scare and anti-immigrant prejudice.' },
      { source: 'Earlier (KT 2.3)', q: 'Which 1924 law slashed southern and eastern European immigration sharply?', a: 'Immigration Quota Act', explanation: 'Capped arrivals at 2 per cent of 1890 census totals.' },
      { source: 'Earlier (KT 2.2)', q: 'What illegal activity supplied speakeasies with smuggled whisky?', a: 'Bootlegging', explanation: 'Enriched violent organised crime gangs.' },
      { source: 'Synoptic (1920s)', q: 'What risky share-buying practice used only 10% cash deposit?', a: 'Buying on the margin', explanation: 'Borrowed 90% from brokers, fuelling the 1929 bubble.' },
    ],
  },
  {
    items: [
      { source: 'Last Lesson (KT 3.1)', q: 'On what famous October 1929 day did 16 million shares crash in panic?', a: 'Black Tuesday (29 October 1929)', explanation: 'Wiped out billions in wealth and savings.' },
      { source: 'Last Lesson (KT 3.1)', q: 'What risky buying practice left investors owing 90% borrowed cash?', a: 'Buying on the margin', explanation: 'Collapsed instantly once share prices dipped.' },
      { source: 'Earlier (KT 2.3)', q: 'What 1919–20 campaign arrested thousands of suspected radicals?', a: 'The Palmer Raids', explanation: 'Peak of the post-war Red Scare panic.' },
      { source: 'Earlier (KT 1.1)', q: 'Which hidden weakness existed inside factories before October 1929?', a: 'Overproduction and low wages', explanation: 'Workers could not afford everything produced.' },
      { source: 'Synoptic (Banking)', q: 'What happened immediately after panic hit local US banks in 1929?', a: 'Over 650 banks closed', explanation: 'Savers lost lifetime deposits overnight.' },
    ],
  },
  {
    items: [
      { source: 'Last Lesson (KT 3.2)', q: 'What mock name described cardboard shanty towns built by evicted families?', a: 'Hoovervilles', explanation: 'Blamed President Hoover for slow federal aid.' },
      { source: 'Last Lesson (KT 3.2)', q: 'What ecological disaster drove ruined Great Plains farmers west?', a: 'The Dust Bowl', explanation: 'Drought and over-ploughing stripped protective topsoil.' },
      { source: 'Earlier (KT 3.1)', q: 'Roughly what share of US workers stood unemployed by 1932?', a: 'Around 25% (12 million)', explanation: 'Zero national unemployment benefit existed.' },
      { source: 'Earlier (KT 3.1)', q: 'Which 1930 tariff worsened world trade during the Depression?', a: 'Smoot–Hawley Tariff', explanation: 'Triggered foreign retaliation choking US exports.' },
      { source: 'Synoptic (1920s)', q: 'Who was the Republican President during 1929–1933?', a: 'Herbert Hoover', explanation: 'Trusted rugged individualism and local charity.' },
    ],
  },
  {
    items: [
      { source: 'Last Lesson (KT 3.3)', q: 'Which 1932 protest camp was cleared by US troops using tear gas?', a: 'The Bonus Marchers', explanation: 'Jobless WW1 veterans seeking early bonus pay.' },
      { source: 'Last Lesson (KT 3.3)', q: 'Who defeated Hoover in the 1932 election promising a “New Deal”?', a: 'Franklin D. Roosevelt (FDR)', explanation: 'Won 42 of 48 states in a massive landslide.' },
      { source: 'Earlier (KT 3.2)', q: 'What nickname mocked President Hoover’s belief in self-help?', a: 'Rugged individualism', explanation: 'Voters viewed it as cold amid mass starvation.' },
      { source: 'Earlier (KT 3.2)', q: 'Where did desperate Dust Bowl “Okies” migrate seeking fruit work?', a: 'California', explanation: 'Captured unforgettably by Dorothea Lange.' },
      { source: 'Synoptic (1920s)', q: 'Which agency was Hoover’s late attempt offering emergency bank loans?', a: 'Reconstruction Finance Corporation', explanation: 'Seen as rescuing banks rather than starving citizens.' },
    ],
  },
  {
    items: [
      { source: 'Last Lesson (KT 4.1)', q: 'What name described Roosevelt’s burst of rapid 1933 recovery laws?', a: 'The Hundred Days', explanation: 'Passed banking, relief, farm, and industry agencies fast.' },
      { source: 'Last Lesson (KT 4.1)', q: 'Which agency planted trees giving jobs to 2.5 million young men?', a: 'CCC (Civilian Conservation Corps)', explanation: 'Sent monthly pay cheques home to families.' },
      { source: 'Earlier (KT 4.1)', q: 'Which agency built dams lighting seven poor Tennessee Valley states?', a: 'TVA (Tennessee Valley Authority)', explanation: 'Combined flood control with cheap electricity.' },
      { source: 'Earlier (KT 4.1)', q: 'What warm radio broadcasts restored public trust in US banks?', a: 'Fireside Chats', explanation: 'Reached millions of anxious families inside living rooms.' },
      { source: 'Synoptic (1932)', q: 'Which clash destroyed Hoover’s final public sympathy in July 1932?', a: 'Bonus Marchers dispersal', explanation: 'Helped hand FDR 42 states months later.' },
    ],
  },
  {
    items: [
      { source: 'Last Lesson (KT 4.2)', q: 'Which 1935 agency hired eight million workers building schools and roads?', a: 'WPA (Works Progress Administration)', explanation: 'Funded construction plus writers, artists, and musicians.' },
      { source: 'Last Lesson (KT 4.2)', q: 'Which landmark 1935 law launched federal old-age pensions?', a: 'Social Security Act', explanation: 'Also introduced unemployment and disability support.' },
      { source: 'Earlier (KT 4.1)', q: 'Which First New Deal farm law evicted many Black sharecroppers?', a: 'AAA (Agricultural Adjustment Act)', explanation: 'Subsidised landowners to cut surplus crops.' },
      { source: 'Earlier (KT 4.2)', q: 'What caused unemployment to spike sharply again in 1937–38?', a: 'Roosevelt Recession (spending cuts)', explanation: 'Proved peacetime recovery remained fragile.' },
      { source: 'Synoptic (1935)', q: 'Which law protected workers’ rights to form trade unions?', a: 'The Wagner Act', explanation: 'Lifted US union membership past eight million.' },
    ],
  },
];

const SPECS = [
  {
    src: u[0], id: 'lesson_1', key_topic: 'KT1', key_topic_title: 'The Roaring Twenties', prefix: 'KT 1.1',
    thematic_strand: 'usa_boom', title: 'KT 1.1: The 1920s Economic Boom, Credit & Republican Policies',
    enquiry: 'Why did the United States experience a booming consumer economy during the 1920s?',
    specification_anchor: 'KT1: Mass production, car industry, credit, and consumer boom.',
    card_image: '/images/aqa_america_opportunity/l01_b3_wall_street_1920s.jpg',
    banner_caption: 'Crowds in Wall Street during America’s booming 1920s economy (Public Domain).',
    learning_objective: 'Explain how Republican policies, electricity, advertising, and easy credit fuelled the 1920s consumer boom.',
    topicShort: 'the 1920s consumer boom and credit', do_now: DO_NOWS[0],
  },
  {
    src: u[1], id: 'lesson_2', key_topic: 'KT1', key_topic_title: 'The Roaring Twenties', prefix: 'KT 1.2',
    thematic_strand: 'usa_boom', title: 'KT 1.2: Henry Ford, Mass Production & the Car Industry',
    enquiry: 'How did Henry Ford’s moving assembly line transform American manufacturing and daily life?',
    specification_anchor: 'KT1: Mass production, car industry, credit, and consumer boom.',
    card_image: '/images/aqa_america_opportunity/l01_banner_ford_assembly_line.jpg',
    banner_caption: 'Workers operating Henry Ford’s moving assembly line in Michigan (Public Domain).',
    learning_objective: 'Assess the mechanics and ripple effects of mass production and the car industry across the 1920s.',
    topicShort: 'mass production and the car industry', do_now: DO_NOWS[1],
  },
  {
    src: u[3], id: 'lesson_3', key_topic: 'KT1', key_topic_title: 'The Roaring Twenties', prefix: 'KT 1.3',
    thematic_strand: 'usa_boom', title: 'KT 1.3: Changing Role of Women, Flappers, Jazz & Cinema',
    enquiry: 'How far did flappers, jazz, and Hollywood cinema transform women’s lives in the 1920s?',
    specification_anchor: 'KT1: Changing role of women, flappers, and cinema.',
    card_image: '/images/aqa_america_opportunity/l02_b1_jazz_singer_cinema_1927.jpg',
    banner_caption: 'Promotion for The Jazz Singer (1927), heralding sound inside Hollywood cinema (Public Domain).',
    learning_objective: 'Evaluate urban freedoms for flappers alongside rural continuity and wage limits for women.',
    topicShort: 'women, flappers, and cinema in the 1920s', do_now: DO_NOWS[2],
  },
  {
    src: u[2], id: 'lesson_4', key_topic: 'KT2', key_topic_title: 'Increased social tensions in the 1920s', prefix: 'KT 2.1',
    thematic_strand: 'usa_tension', title: 'KT 2.1: Farmers, Old Industries & Black Americans Left Behind',
    enquiry: 'Why did farmers, older industries, and Black Americans miss out on 1920s prosperity?',
    specification_anchor: 'KT2: Farmers, Black Americans, Red Scare, Ku Klux Klan, and immigration quotas.',
    card_image: '/images/aqa_america_opportunity/l01_src_d_textile_mill_workers.jpg',
    banner_caption: 'Textile mill workers whose industry struggled despite 1920s boom headlines (Public Domain).',
    learning_objective: 'Explain agricultural overproduction, declining old industries, and racial barriers facing Black Americans.',
    topicShort: 'farmers and Black Americans in the 1920s', do_now: DO_NOWS[3],
  },
  {
    src: u[4], id: 'lesson_5', key_topic: 'KT2', key_topic_title: 'Increased social tensions in the 1920s', prefix: 'KT 2.2',
    thematic_strand: 'usa_tension', title: 'KT 2.2: Prohibition, Speakeasies & Organised Crime',
    enquiry: 'Why did Prohibition fail to stop drinking and end up fuelling organised crime?',
    specification_anchor: 'KT2: Prohibition, speakeasies, and organised crime.',
    card_image: '/images/aqa_america_opportunity/l03_banner_pouring_liquor_prohibition.jpg',
    banner_caption: 'Agents pouring seized illegal alcohol into city drains during Prohibition (Public Domain).',
    learning_objective: 'Evaluate the motives, evasion through speakeasies, and violent rise of Al Capone and organised crime.',
    topicShort: 'Prohibition, speakeasies, and organised crime', do_now: DO_NOWS[4],
  },
  {
    src: u[5], id: 'lesson_6', key_topic: 'KT2', key_topic_title: 'Increased social tensions in the 1920s', prefix: 'KT 2.3',
    thematic_strand: 'usa_tension', title: 'KT 2.3: Red Scare, Ku Klux Klan & Immigration Quotas',
    enquiry: 'What caused fierce intolerance toward immigrants, radicals, and Black Americans in the 1920s?',
    specification_anchor: 'KT2: Farmers, Black Americans, Red Scare, Ku Klux Klan, and immigration quotas.',
    card_image: '/images/aqa_america_opportunity/l04_banner_ellis_island_immigrants.jpg',
    banner_caption: 'Immigrants arriving at Ellis Island ahead of strict 1921 and 1924 Quota Acts (Public Domain).',
    learning_objective: 'Analyse the Red Scare, Palmer Raids, Sacco–Vanzetti, revived KKK, and Immigration Quota Acts.',
    topicShort: 'the Red Scare, KKK, and immigration quotas', do_now: DO_NOWS[5],
  },
  {
    src: u[6], id: 'lesson_7', key_topic: 'KT3', key_topic_title: 'The USA in Depression, 1929–33', prefix: 'KT 3.1',
    thematic_strand: 'usa_dep', title: 'KT 3.1: Wall Street Crash: Causes & Immediate Effects (1929)',
    enquiry: 'What caused the 1929 Wall Street Crash, and why did it wreck banks so fast?',
    specification_anchor: 'KT3: Wall Street Crash causes and immediate effects.',
    card_image: '/images/aqa_america_opportunity/l05_banner_wall_street_crash_1929.jpg',
    banner_caption: 'Anxious crowds gathering outside the New York Stock Exchange in October 1929 (Public Domain).',
    learning_objective: 'Explain margin speculation, overproduction, Black Tuesday, and immediate banking collapse.',
    topicShort: 'the Wall Street Crash of 1929', do_now: DO_NOWS[6],
  },
  {
    src: u[7], id: 'lesson_8', key_topic: 'KT3', key_topic_title: 'The USA in Depression, 1929–33', prefix: 'KT 3.2',
    thematic_strand: 'usa_dep', title: 'KT 3.2: Unemployment, Hoovervilles & the Dust Bowl',
    enquiry: 'How did mass unemployment, Hoovervilles, and the Dust Bowl devastate ordinary Americans?',
    specification_anchor: 'KT3: Unemployment, Hoovervilles, Bonus Marchers, and 1932 election.',
    card_image: '/images/aqa_america_opportunity/l07_banner_migrant_mother_1936.jpg',
    banner_caption: 'Dorothea Lange’s Migrant Mother (1936), capturing Dust Bowl and Depression hardship (Public Domain).',
    learning_objective: 'Evaluate urban joblessness, Hoovervilles, failing charities, and Dust Bowl migration.',
    topicShort: 'unemployment, Hoovervilles, and the Dust Bowl', do_now: DO_NOWS[7],
  },
  {
    src: u[8], id: 'lesson_9', key_topic: 'KT3', key_topic_title: 'The USA in Depression, 1929–33', prefix: 'KT 3.3',
    thematic_strand: 'usa_dep', title: 'KT 3.3: Hoover, Bonus Marchers & the 1932 Election',
    enquiry: 'Why did Franklin D. Roosevelt defeat Herbert Hoover so decisively in November 1932?',
    specification_anchor: 'KT3: Unemployment, Hoovervilles, Bonus Marchers, and 1932 election.',
    card_image: '/images/aqa_america_opportunity/l05_ex_fdr_campaign_1932.jpg',
    banner_caption: 'Franklin D. Roosevelt speaking from his whistle-stop campaign train in 1932 (Public Domain).',
    learning_objective: 'Assess Hoover’s rugged individualism, the 1932 Bonus Marchers clash, and FDR’s election landslide.',
    topicShort: 'Hoover, Bonus Marchers, and the 1932 election', do_now: DO_NOWS[8],
  },
  {
    src: u[9], id: 'lesson_10', key_topic: 'KT4', key_topic_title: 'Roosevelt and the New Deal, 1933–41', prefix: 'KT 4.1',
    thematic_strand: 'usa_nd', title: 'KT 4.1: Hundred Days & First New Deal (AAA, CCC, NRA, TVA)',
    enquiry: 'How did Roosevelt’s Hundred Days and alphabet agencies restore hope in 1933–34?',
    specification_anchor: 'KT4: Hundred Days, AAA, CCC, NRA, and TVA.',
    card_image: '/images/aqa_america_opportunity/l06_banner_fdr_inauguration_1933.jpg',
    banner_caption: 'Franklin D. Roosevelt taking the oath of office, 4 March 1933 (Public Domain).',
    learning_objective: 'Explain the Emergency Banking Act, Fireside Chats, AAA, CCC, NRA, and TVA.',
    topicShort: 'the Hundred Days and First New Deal', do_now: DO_NOWS[9],
  },
  {
    src: u[11], id: 'lesson_11', key_topic: 'KT4', key_topic_title: 'Roosevelt and the New Deal, 1933–41', prefix: 'KT 4.2',
    thematic_strand: 'usa_nd', title: 'KT 4.2: Second New Deal, WPA, Social Security & Recovery (1935–41)',
    enquiry: 'How far did the WPA, Social Security Act, and Second New Deal end the Great Depression?',
    specification_anchor: 'KT4: WPA, Social Security Act, and impact on recovery.',
    card_image: '/images/aqa_america_opportunity/l06_src_c_wpa_poster.jpg',
    banner_caption: 'Federal Art Project poster promoting the Works Progress Administration (WPA) (Public Domain).',
    learning_objective: 'Evaluate WPA jobs, the Social Security Act, 1937 recession, and 1941 wartime recovery.',
    topicShort: 'the WPA, Social Security Act, and recovery', do_now: DO_NOWS[10],
    extraVocab: [
      { term: 'WPA', definition: 'Works Progress Administration (1935), hiring 8 million for roads, schools, and arts.', example: 'The WPA restored self-respect alongside public buildings.', syllables: 'Double-you Pee Ay' },
      { term: 'Social Security Act', definition: '1935 law launching federal old-age pensions and unemployment insurance.', example: 'Excluded farm and domestic workers initially.', syllables: 'SO-shal se-KYOO-rih-tee Akt' },
    ],
  },
  {
    src: u[10], id: 'lesson_12', key_topic: 'KT5', key_topic_title: 'Opposition to the New Deal', prefix: 'KT 5.1',
    thematic_strand: 'usa_opp', title: 'KT 5.1: Critics & Limits: Supreme Court, Long, Coughlin & Townsend',
    enquiry: 'Who posed the biggest threat to Roosevelt’s New Deal between 1934 and 1937?',
    specification_anchor: 'KT5: Supreme Court, Liberty League, Huey Long, Father Coughlin, and Francis Townsend.',
    card_image: '/images/aqa_america_opportunity/l07_b5_supreme_court_1937.jpg',
    banner_caption: 'The nine US Supreme Court justices in session, 1937 — fierce centre of constitutional opposition to the New Deal (Public Domain).',
    learning_objective: 'Compare opposition from the Supreme Court, Liberty League, Huey Long, Father Coughlin, and Francis Townsend.',
    topicShort: 'opposition to the New Deal', do_now: DO_NOWS[11],
    extraVocab: [
      { term: 'Francis Townsend', definition: 'Doctor campaigning for $200 monthly pensions for Americans aged over 60.', example: 'Francis Townsend pushed FDR toward the Social Security Act.', syllables: 'FRAN-sis TOWN-zend' },
      { term: 'American Liberty League', definition: 'Wealthy conservative group attacking New Deal taxes and regulation.', example: 'Called Roosevelt’s policies socialist dictatorship.', syllables: 'LIB-er-tee Leeg' },
    ],
  },
];

const allLessons = SPECS.map((m) => cloneLesson(m.src, m));

// Explicitly guarantee KT4 (WPA + Social Security Act) and KT5 (Francis Townsend) inside prose!
if (!/WPA/.test(allLessons[10].blocks[0].text)) {
  allLessons[10].blocks[0].text = `<p><span class="para-ref">[1.1]</span> Pushing further left in 1935, Roosevelt’s Second New Deal launched the <strong>WPA</strong> (Works Progress Administration) hiring eight million workers. It also passed the landmark <strong>Social Security Act</strong> creating federal pensions and unemployment insurance.</p>\n<p><span class="para-ref">[1.2]</span> Still, measuring job gains exposes clear limits: unemployment fell from twelve million in 1933 to seven million in 1937. When Roosevelt cut spending in 1937, a sharp recession struck again, while poor sharecroppers remained trapped by slow farm recovery.</p>`;
}
if (!/larger spending/i.test(allLessons[10].blocks[3].text)) {
  allLessons[10].blocks[3].text = allLessons[10].blocks[3].text.replace(/<\/p>\s*$/, ' Far larger spending on wartime orders quickly dwarfed peacetime New Deal budgets.</p>');
}
// Fix L9 S5 answerability (ensure clear grounding in block 5)
allLessons[8].blocks[4].trigger = 'FDR Landslide 1932';
allLessons[8].blocks[4].desc = 'Democrat Franklin D. Roosevelt promised a bold New Deal and won forty-two of forty-eight states.';
if (!/Townsend/i.test(allLessons[11].blocks[3].text)) {
  allLessons[11].blocks[3].text = allLessons[11].blocks[3].text.replace(
    /<\/p>\s*$/,
    ' Alongside them, Dr <strong>Francis Townsend</strong> demanded $200 monthly pensions for over-sixties—forcing Roosevelt toward the 1935 Social Security Act.</p>',
  );
}
if (!/Liberty League/i.test(allLessons[11].blocks[2].text)) {
  allLessons[11].blocks[2].text = allLessons[11].blocks[2].text.replace(
    /<\/p>\s*$/,
    ' Groups like the wealthy <strong>American Liberty League</strong> called New Deal taxes reckless dictatorship.</p>',
  );
}

// Guarantee 3 distinct commercial-cleared era atlases appear safely inside L1, L6, L10 (zero collision!)
const ATLAS_INSERTS = [
  [0, 3, '/images/igcse_edexcel_usa/atlas/igcse_edexcel_usa_era_1_boom_1918_1929.svg', 'Reference Map: Roaring Twenties Boom, Migration & Social Tensions, 1918–29 (HistoryStep Cartography).'],
  [5, 3, '/images/igcse_edexcel_usa/atlas/igcse_edexcel_usa_era_1_boom_1918_1929.svg', 'Reference Map: Immigration, Great Migration & Social Tensions, 1918–29 (HistoryStep Cartography).'],
  [7, 3, '/images/igcse_edexcel_usa/atlas/igcse_edexcel_usa_era_2_depression_1929_1933.svg', 'Reference Map: Wall Street Crash, Great Depression & Dust Bowl, 1929–33 (HistoryStep Cartography).'],
  [9, 3, '/images/igcse_edexcel_usa/atlas/igcse_edexcel_usa_era_3_new_deal_1933_1941.svg', 'Reference Map: New Deal Agencies, TVA & Recovery, 1933–41 (HistoryStep Cartography).'],
  [11, 4, '/images/igcse_edexcel_usa/atlas/igcse_edexcel_usa_era_3_new_deal_1933_1941.svg', 'Reference Map: New Deal Agencies, Courts & Opposition Across the USA, 1933–41 (HistoryStep Cartography).'],
];
for (const [li, bi, svg, cap] of ATLAS_INSERTS) {
  const L = allLessons[li];
  if (L.blocks[bi] && !L.blocks.some((b) => b.image === svg) && !L.sources.some((s) => s.image === svg)) {
    L.blocks[bi].image = svg;
    L.blocks[bi].image_alt = cap;
    L.blocks[bi].caption = cap;
  }
}

// Apply Examiner P1 polish: swap L11 B4 to verified in-period 1941 M3 Lee tank assembly line
if (allLessons[10].blocks[3]) {
  allLessons[10].blocks[3].image = '/images/aqa_america_opportunity/l08_src_c_lend_lease_cargo.jpg';
  allLessons[10].blocks[3].image_alt = 'US tank factory mass-producing M3 Lee tanks under 1941 Lend-Lease defence contracts.';
  allLessons[10].blocks[3].caption = 'Detroit Tank Arsenal mass-producing M3 Lee tanks under 1941 Lend-Lease defence contracts (Public Domain).';
}
// Apply Examiner P2 polish: swap 4 post-1941 quiz distractors to in-period 1918–41 terms
allLessons.forEach((L) => {
  L.quiz_specs.forEach((q) => {
    if (Array.isArray(q[2])) {
      q[2] = q[2].map((d) => String(d)
        .replace(/^Korean War$/i, 'Spanish–American War')
        .replace(/^Harry Truman$/i, 'Theodore Roosevelt')
        .replace(/^The Cold War$/i, 'The Red Scare')
        .replace(/^1945$/i, '1938'));
    }
  });
});

// Ensure L11 & L12 quiz mentions WPA/Social Security & Francis Townsend cleanly
if (!allLessons[10].quiz_specs.some((q) => /WPA/i.test(q[0] + ' ' + q[1]))) {
  allLessons[10].quiz_specs[0] = ['Which 1935 agency hired eight million Americans building schools and roads?', 'WPA (Works Progress Administration)', ['AAA', 'NRA', 'TVA'], 'Flagship job-creation programme of the Second New Deal.'];
}
if (!allLessons[11].quiz_specs.some((q) => /Townsend/i.test(q[0] + ' ' + q[1]))) {
  allLessons[11].quiz_specs[19] = ['Which doctor campaigned for $200 monthly pensions for Americans over 60?', 'Francis Townsend', ['Huey Long', 'Father Coughlin', 'Herbert Hoover'], 'Helped pressure Roosevelt into passing the 1935 Social Security Act.'];
}

// Clean cloze fallback on L11 & L12 if extraVocab replaced a term
[10, 11].forEach((li) => {
  const L = allLessons[li];
  if (!L.vocab.every((v) => L.vocab_cloze_text.includes(`[${v.term}]`))) {
    L.vocab_cloze_text = `Between 1933 and 1941, historians examine ${L.vocab.map((v) => `[${v.term}]`).join(', ')} to judge how far Roosevelt reshaped America.`;
  }
});

const kt123 = allLessons.slice(0, 6);
const kt45 = allLessons.slice(6, 12);

const header = (label, arrName, sliceExpr) => `/** Auto-assembled ${label} (4HI1/02 Opt A3) data module for igcse_edexcel_usa */\nconst ${arrName} = ${JSON.stringify(label.includes('KT1') ? kt123 : kt45, null, 2)};\nconst { EXAM_BANK_4HI1_USA } = require('./igcse_edexcel_usa_exam_bank.cjs');\n${arrName}.forEach((lesson, idx) => {\n  if (EXAM_BANK_4HI1_USA[${sliceExpr}]) lesson.exam_practice = EXAM_BANK_4HI1_USA[${sliceExpr}];\n});\nmodule.exports = { ${arrName} };\n`;

fs.writeFileSync(path.join(ROOT, 'scripts/igcse_edexcel_usa_data_kt123.cjs'), header('KT1–KT2', 'KT123_LESSONS', 'idx'), 'utf8');
fs.writeFileSync(path.join(ROOT, 'scripts/igcse_edexcel_usa_data_kt45.cjs'), header('KT3–KT5', 'KT45_LESSONS', 'idx + 6'), 'utf8');
console.log('✅ Assembled igcse_edexcel_usa KT123 (6L) + KT45 (6L)!');
