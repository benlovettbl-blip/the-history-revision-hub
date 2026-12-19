/**
 * scripts/build_ks1_great_fire_unit.cjs
 *
 * Authors the complete 6-lesson Key Stage 1 (Year 2, Ages 6–7) Pilot Unit 1:
 * `ks1_great_fire_of_london` — The Great Fire of London (1666)
 *
 * Strictly calibrated to `ks1-infant-v1` (Blueprint v2.0):
 *  - Track A: 4 short read-aloud story beats per lesson (~45–65w/beat, <= 15w/sentence, warm past tense)
 *  - Track B: Low-writing-load pupil prompts, DfE Year 2 TAF stems (`and / but / or`, `because / when`)
 *  - Zero intra-lesson duplicate images; 100% Eyes-First verified commercial-cleared assets
 *  - Full native `ks1_pack` metadata: 8 carpet slides/lesson, drama routine, 6 rotated glue-in families,
 *    Floorbook cut-outs, 1p Knowledge Organiser, Working Wall cards & 2p Teacher Quick-Card
 *  - Zero `"Hinge"` labels (always `"Class Discussion"` / `"Talk Together"`), zero AI imagery,
 *    zero NC/non-commercial museum licences, zero school identifiers.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const UNIT_ID = 'ks1_great_fire_of_london';
const ASSET = (f) => `/units/${UNIT_ID}/assets/${f}`;

const verifiedAssets = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'scripts', 'ks1_great_fire_verified_assets.json'), 'utf8'),
);
const assetMap = new Map(verifiedAssets.assets.map((a) => [a.file, a]));

function ensureAsset(file) {
  const full = path.join(ROOT, 'public', 'units', UNIT_ID, 'assets', file);
  if (!fs.existsSync(full)) throw new Error(`Missing verified asset: ${file}`);
  return ASSET(file);
}

const CORE_VOCAB = [
  {
    term: 'bakery',
    definition: 'A shop where bread and cakes are baked in a hot oven.',
    syllables: 'bak · e · ry',
    phonetic: 'BAY-kuh-ree',
    tier: '2',
    image: ASSET('bakery_oven_historical.jpg'),
    studio_audio: `/audio/vocab/${UNIT_ID}/vocab_bakery.mp3`,
  },
  {
    term: 'timber',
    definition: 'Wood used to build houses, roofs, and walls.',
    syllables: 'tim · ber',
    phonetic: 'TIM-ber',
    tier: '3',
    image: ASSET('timber_street_tudor_england.jpg'),
    studio_audio: `/audio/vocab/${UNIT_ID}/vocab_timber.mp3`,
  },
  {
    term: 'spread',
    definition: 'To move quickly across a bigger and bigger space.',
    syllables: 'spread',
    phonetic: 'SPRED',
    tier: '2',
    image: ASSET('hollar_burning_old_st_pauls_ycba.jpg'),
    studio_audio: `/audio/vocab/${UNIT_ID}/vocab_spread.mp3`,
  },
  {
    term: 'diary',
    definition: 'A private book where someone writes what happened each day.',
    syllables: 'di · a · ry',
    phonetic: 'DY-uh-ree',
    tier: '2',
    image: ASSET('pepys_diary_book_archive.jpg'),
    studio_audio: `/audio/vocab/${UNIT_ID}/vocab_diary.mp3`,
  },
  {
    term: 'firebreak',
    definition: 'A wide gap made by pulling down houses to stop flames.',
    syllables: 'fire · break',
    phonetic: 'FY-er-brayk',
    tier: '3',
    image: ASSET('fire_hook_historic.jpg'),
    studio_audio: `/audio/vocab/${UNIT_ID}/vocab_firebreak.mp3`,
  },
  {
    term: 'brick',
    definition: 'A hard block made of baked clay that does not burn easily.',
    syllables: 'brick',
    phonetic: 'BRIK',
    tier: '2',
    image: ASSET('red_clay_bricks_london.jpg'),
    studio_audio: `/audio/vocab/${UNIT_ID}/vocab_brick.mp3`,
  },
  {
    term: 'monument',
    definition: 'A tall stone tower built to help people remember something big.',
    syllables: 'mon · u · ment',
    phonetic: 'MON-yoo-ment',
    tier: '3',
    image: ASSET('monument_great_fire_london.jpg'),
    studio_audio: `/audio/vocab/${UNIT_ID}/vocab_monument.mp3`,
  },
];

const KEY_INDIVIDUALS = [
  {
    id: 'thomas_farriner',
    name: 'Thomas Farriner',
    dates: 'c. 1615–1670',
    role: 'The King’s Baker',
    summary: 'He ran the bakery on Pudding Lane where the Great Fire started after midnight on Sunday 2 September 1666.',
    famous_for: 'His hot bread oven sparked the fire by accident.',
    cool_clue: 'His family climbed out of a top window to safety!',
    image: ASSET('london_fire_plaque_pudding_lane.jpg'),
    initials: 'TF',
    studio_audio: `/audio/people/${UNIT_ID}/person_thomas_farriner.mp3`,
  },
  {
    id: 'thomas_bludworth',
    name: 'Sir Thomas Bludworth',
    dates: '1620–1682',
    role: 'Lord Mayor of London',
    summary: 'He was in charge of London in 1666. At first he thought the fire looked tiny and went back to bed.',
    famous_for: 'Waiting too long before pulling down houses.',
    cool_clue: 'Later he felt sorry and wished he had acted faster.',
    image: ASSET('hollar_map_london_gutted_1666.jpg'),
    initials: 'TB',
    studio_audio: `/audio/people/${UNIT_ID}/person_thomas_bludworth.mp3`,
  },
  {
    id: 'samuel_pepys',
    name: 'Samuel Pepys',
    dates: '1633–1703',
    role: 'Diary Writer & Eyewitness',
    summary: 'He watched the fire spread and wrote down what he saw every day in secret shorthand code.',
    famous_for: 'His famous diary helps historians know what happened.',
    cool_clue: 'He buried his wine and Parmesan cheese in his garden!',
    image: ASSET('samuel_pepys_portrait_1666.jpg'),
    initials: 'SP',
    studio_audio: `/audio/people/${UNIT_ID}/person_samuel_pepys.mp3`,
  },
  {
    id: 'john_evelyn',
    name: 'John Evelyn',
    dates: '1620–1706',
    role: 'Writer & Eyewitness',
    summary: 'Like Pepys, he kept a diary. He walked through the city and saw families camping safely in open fields.',
    famous_for: 'Giving historians a second eyewitness account of 1666.',
    cool_clue: 'He drew plans to rebuild London with wider streets.',
    image: ASSET('hollar_burning_old_st_pauls_ycba.jpg'),
    initials: 'JE',
    studio_audio: `/audio/people/${UNIT_ID}/person_john_evelyn.mp3`,
  },
  {
    id: 'king_charles_ii',
    name: 'King Charles II',
    dates: '1630–1685',
    role: 'King of England',
    summary: 'He rode into the city to help fight the flames. He ordered men to pull down houses to make firebreaks.',
    famous_for: 'Making new rules for brick and stone houses.',
    cool_clue: 'He helped hand out food to families in the fields.',
    image: ASSET('king_charles_ii_portrait.jpg'),
    initials: 'CII',
    studio_audio: `/audio/people/${UNIT_ID}/person_king_charles_ii.mp3`,
  },
  {
    id: 'christopher_wren',
    name: 'Sir Christopher Wren',
    dates: '1632–1723',
    role: 'Master Builder (Architect)',
    summary: 'After the fire, he designed dozens of stone churches to replace the old wooden ones across London.',
    famous_for: 'Designing the new St Paul’s Cathedral and its giant dome.',
    cool_clue: 'He also helped design The Monument near Pudding Lane!',
    image: ASSET('christopher_wren_portrait.jpg'),
    initials: 'CW',
    studio_audio: `/audio/people/${UNIT_ID}/person_christopher_wren.mp3`,
  },
];

const TEACHER_QUICK_CARD = {
  unit_title: 'The Great Fire of London (1666)',
  year_group: 'Year 2 (Ages 6–7) — Autumn Term',
  nc_strand: 'Events beyond living memory that are significant nationally + Lives of significant individuals',
  big_question: 'Why did a tiny bakery fire burn down so much of London — and how did London change after?',
  lesson_count: 6,
  lesson_length: '40 minutes (8–10m carpet max + practical/drama + low-write glue-in)',
  core_3_facts: [
    'The fire started by accident in Thomas Farriner’s wooden bakery on Pudding Lane early on Sunday 2 September 1666.',
    'It spread for four days because streets were narrow, houses were dry wood, a strong east wind blew, and there were no fire engines.',
    'Afterwards, King Charles II made new rules to rebuild in brick and stone, and Sir Christopher Wren built the new St Paul’s Cathedral and The Monument.',
  ],
  myths_busted: [
    'Myth: "They called 999 and red fire engines came." → Reality: Ordinary people used leather buckets, brass water squirts, iron fire hooks, and gunpowder firebreaks.',
    'Myth: "Most City of London roofs were straw thatch." → Reality: Straw thatch was banned in 1212; houses had overhanging timber frames, tarred roofs, and sheds packed with dry hay.',
    'Myth: "London always looked like today." → Reality: 1666 streets were packed with overhanging timber houses.',
    'Myth: "Samuel Pepys was like a TV news camera." → Reality: Pepys was one eyewitness writing in secret shorthand — historians also check John Evelyn, maps, and objects.',
    'Myth: "Everyone died in the fire." → Reality: About 13,200 homes burned, yet official recorded deaths were remarkably low because families fled by boat and into open fields.',
    'Myth: "1666 was just the olden days with dinosaurs." → Reality: Place 1666 on your washing-line timeline far before grandparents and Victorians.',
  ],
  reassurance_script:
    'This fire happened over 360 years ago when streets were packed with dry wooden houses and nobody had smoke alarms. Today our homes are built with brick, safety rules, smoke alarms, and fast fire engines to keep everyone safe.',
  object_box_checklist: [
    '1 piece of dry wood & 1 real clay brick (Science feel test)',
    '1 cardboard box set (6 small boxes to push together vs space out as a firebreak)',
    '1 leather or plastic bucket + beanbags/sponges (Pudding Lane bucket chain)',
    '1 notebook & toy feather pen (Samuel Pepys hot-seating prop)',
    'Optional: small block of wrapped cheese (story hook for Pepys’s garden!)',
  ],
  continuous_provision: [
    'Tuff Tray ("Pepys’s Garden Dig"): safe sand tray hiding a toy key, plastic cheese wedge, coin, and mini diary card.',
    'Construction Area: "Can you build a safe brick street with wide gaps so sparks cannot jump?"',
    'Role-Play / Hot-Seat Corner: Samuel Pepys desk with parchment, quill, and reporter microphone.',
    'Art / Writing Table: Draw a "Spot the Hazard" sign for Thomas Farriner’s bakery.',
  ],
  pairs_well_with: [
    'Vlad and the Great Fire of London by Kate Cunningham (flea eyewitness story)',
    'Toby and the Great Fire of London by Margaret Nash (picture book)',
    'KS1 Science: Uses of Everyday Materials (wood & straw vs brick & stone)',
    'KS1 D&T: Simple bread-roll baking or cardboard street model',
  ],
  observation_checks: {
    WT: 'With adult help, spots old vs new London photos, names Pudding Lane or Samuel Pepys, and sequences 2–3 fire pictures.',
    EXS: 'Explains at least 2 reasons the fire spread fast, uses words like timber, diary, firebreak, and brick, and orders the 4-day timeline.',
    GDS: 'Compares 1666 firefighting with today, notes why diaries like Pepys’s help historians, and explains how the new brick rules kept London safer.',
  },
};

const LESSONS = [
  {
    id: 'gf_l01',
    num: 1,
    title: 'Lesson 1: London Long Ago (1666)',
    subtitle: 'What was London like before the fire?',
    enquiryQuestion: 'What was London like before the fire?',
    skill: 'Then & Now',
    hero_image: ensureAsset('old_london_bridge_1600s.jpg'),
    card_image: ensureAsset('old_london_bridge_1600s.jpg'),
    banner_image: ensureAsset('cover_great_fire_london.jpg'),
    banner_caption: 'The Great Fire of London painted shortly after 1666 — Tower of London, Old London Bridge, and families fleeing safely by boat.',
    banner_position: 'center 52%',
    card_position: 'center 50%',
    prologue:
      'Today we travel back over 360 years to London in 1666. No cars, no tall glass towers, and no smoke alarms. Let us step inside the busy city before the fire began.',
    do_now: [
      {
        q: 'Point to something in our classroom that is brand new. How can you tell it is new?',
        a: 'It looks shiny, smooth, or uses electricity or modern plastic.',
      },
      {
        q: 'Is 1666 inside living memory, or long before our grandparents were born?',
        a: 'Long before! It was over 360 years ago.',
      },
      {
        q: 'Which is older: a plastic toy from today, or a wooden street built hundreds of years ago?',
        a: 'The wooden street built hundreds of years ago.',
      },
    ],
    vocab: [
      { term: 'timber', definition: 'Wood used to build houses, roofs, and walls.', syllables: 'tim · ber', phonetic: 'TIM-ber', tier: '3' },
      { term: 'spread', definition: 'To move quickly across a bigger and bigger space.', syllables: 'spread', phonetic: 'SPRED', tier: '2' },
      { term: 'bakery', definition: 'A shop where bread and cakes are baked in a hot oven.', syllables: 'bak · e · ry', phonetic: 'BAY-kuh-ree', tier: '2' },
    ],
    narrative_blocks: [
      {
        act: 1,
        title: 'Jumping Back 360 Years',
        stage_question: 'What was London like 360 years ago?',
        talk_prompt: 'Point to the picture: What is one thing missing from London in 1666?',
        text: 'Long ago, in the year **1666**, London looked very different from today. There were no cars, no buses, and no tall glass towers. People walked along bumpy lanes or rode wooden carts pulled by horses. No one alive today remembers 1666 because it happened long before living memory.',
        image: ensureAsset('hollar_old_st_pauls_detail.jpg'),
        image_alt: 'Wenceslaus Hollar 1666 engraving detail showing Old St Paul’s Cathedral and crowded London houses before the fire',
        caption: 'Wenceslaus Hollar drew London just before the fire. Spot the square tower of Old St Paul’s Cathedral!',
        isReversed: false,
      },
      {
        act: 2,
        title: 'A Busy River City',
        stage_question: 'Why was the River Thames so busy?',
        talk_prompt: 'Tell your partner: What did little wooden boats carry along the River Thames?',
        text: 'The wide **River Thames** ran right through the heart of London. Hundreds of little wooden boats carried fish, flour, and firewood to the docks. One huge stone bridge crossed the water. People even built tall shops and houses right on top of **Old London Bridge**!',
        image: ensureAsset('old_london_bridge_1600s.jpg'),
        image_alt: 'Painting of Old London Bridge in the 1600s crowded with tall houses above the stone arches',
        caption: 'Claude de Jongh painted Old London Bridge around 1650. Little rowing boats carried people safely across the river.',
        isReversed: true,
      },
      {
        act: 3,
        title: 'Narrow Wooden Streets',
        stage_question: 'What were London streets like in 1666?',
        talk_prompt: 'Look at the top floors in the photo: Why could neighbours almost touch hands?',
        text: 'Most houses in 1666 London were built with **timber** frames and tarred wooden roofs. The streets were tiny and crowded. Top floors leaned out across the lane until neighbours could almost touch hands! People cooked over open fires and lit rooms with glowing candles.',
        image: ensureAsset('timber_street_tudor_england.jpg'),
        image_alt: 'Narrow cobbled historic English street with overhanging timber-framed buildings',
        caption: 'An old wooden street in York (The Shambles). London lanes in 1666 were narrow and built of wood just like this.',
        isReversed: false,
      },
      {
        act: 4,
        title: 'A Very Hot, Dry Summer',
        stage_question: 'Why was summer 1666 extra risky?',
        talk_prompt: 'Think with your partner: Why would a hot, dry summer be dangerous for wooden houses?',
        text: 'The summer of 1666 was long, hot, and dry. Very little rain fell for weeks. Every wooden wall and hayloft felt crisp and dry like twigs. The crowded city sat waiting for one tiny spark.',
        image: ensureAsset('bakery_oven_historical.jpg'),
        image_alt: 'Warm wood-fired brick bread oven glowing with logs and bright embers',
        caption: 'Bakers heated big wood ovens every night to bake fresh morning loaves for hungry Londoners.',
        isReversed: true,
      },
    ],
    sources: [
      {
        id: 'gf_l01_sA',
        letter: 'A',
        type: 'image',
        src: ensureAsset('hollar_long_view_london_1647.jpg'),
        image: ensureAsset('hollar_long_view_london_1647.jpg'),
        title: 'Old Drawing of London (1647)',
        author: 'Wenceslaus Hollar',
        date: '1647',
        provenance: 'Public domain 1647 etching via Wikimedia Commons',
        question_badge: 'Old Picture',
        question: 'Look at the houses near the river in 1647. Are they packed close together or far apart?',
        model_answer: 'They are packed very close together along narrow lanes right beside the River Thames.',
        source_context: 'Wenceslaus Hollar sketched London from Southwark nineteen years before the fire. Class Discussion: Point to the river boats. Why did Londoners use so many boats?',
        image_alt: '1647 panoramic engraving of London from Bankside showing the Thames and packed houses',
        caption: 'Old London seen across the River Thames in 1647, nineteen years before the Great Fire.',
        target_stage: 2,
      },
      {
        id: 'gf_l01_sB',
        letter: 'B',
        type: 'image',
        src: ensureAsset('modern_london_skyline_thames.jpg'),
        image: ensureAsset('modern_london_skyline_thames.jpg'),
        title: 'London Today Across the River',
        author: 'Modern photographer (CC BY 3.0)',
        date: '2008',
        provenance: 'CC BY 3.0 via Wikimedia Commons',
        question_badge: 'What Changed?',
        question: 'Spot two things in London today that were NOT there in 1666.',
        model_answer: 'London today has bright electric lights, tall glass skyscrapers, and Tower Bridge, which was not built in 1666.',
        source_context: 'Compare this modern evening view with Hollar’s 1647 drawing. Class Discussion: Which London looks safer from fire — the old wooden one or today’s city?',
        image_alt: 'Modern London skyline along the River Thames at sunset showing Tower Bridge and skyscrapers',
        caption: 'London today — spot the electric lights, steel bridges, and tall glass buildings.',
        target_stage: 1,
      },
    ],
    ks1_pack: {
      glue_in_family: 'Circle & Label Clue',
      glue_in_prompt: 'Circle 3 clues that show London in 1666 was long ago. Match each word: wood · narrow · river.',
      drama_activity: 'PE-Hoop Sort: Lay 2 PE hoops labelled "1666" and "Today". Children sort big photo cards of wooden streets, boats, glass towers, and electric lights.',
      floorbook_prompts: [
        'What did we spot in London long ago?',
        '“I noticed the houses on the street were …”',
      ],
      turn_and_tell: [
        'Tell your partner: What was one thing missing from London in 1666?',
        'Point to the photo: Why might a hot, dry summer be risky for wooden houses?',
      ],
      plenary_checks: [
        { q: 'True or Trick? London in 1666 had bright electric streetlights.', a: 'Trick! People used candles and open fires.' },
        { q: 'True or Trick? Most houses in 1666 were built from wood (timber).', a: 'True!' },
        { q: 'Point & Tell: Which picture shows London BEFORE the fire?', a: 'Hollar’s black-and-white drawing / Old London Bridge painting.' },
      ],
    },
    quiz: [
      { stage: 1, question: 'In what year did the Great Fire of London happen?', q: 'In what year did the Great Fire of London happen?', options: ['1666', '1966', '2026', '1866'], correct: 0, answer: '1666', a: '1666', explanation: 'Yes! The Great Fire happened over 360 years ago in September 1666.' },
      { stage: 2, question: 'Which wide river ran through the middle of London?', q: 'Which wide river ran through the middle of London?', options: ['River Thames', 'River Nile', 'River Amazon', 'River Tyne'], correct: 0, answer: 'River Thames', a: 'River Thames', explanation: 'Well done! Boats sailed up and down the River Thames every day.' },
      { stage: 3, question: 'What were most London houses built from in 1666?', q: 'What were most London houses built from in 1666?', options: ['Wood (timber) and tarred roofs', 'Glass and metal', 'Plastic bricks', 'Concrete'], correct: 0, answer: 'Wood (timber) and tarred roofs', a: 'Wood (timber) and tarred roofs', explanation: 'Right! Wooden houses burned very easily once sparks landed.' },
      { stage: 4, question: 'What was the weather like in London in summer 1666?', q: 'What was the weather like in London in summer 1666?', options: ['Hot and very dry', 'Snowy and icy', 'Flooded with rain', 'Freezing cold'], correct: 0, answer: 'Hot and very dry', a: 'Hot and very dry', explanation: 'Great spotting! The hot, dry summer made wooden roofs extra dry.' },
      { stage: 3, question: 'True or Trick? Old London Bridge had houses built on top of it.', q: 'True or Trick? Old London Bridge had houses built on top of it.', options: ['True', 'Trick'], correct: 0, answer: 'True', a: 'True', explanation: 'Amazing fact! Shops and houses crowded right across Old London Bridge.' },
      { stage: 1, question: 'True or Trick? People in 1666 drove red cars to work.', q: 'True or Trick? People in 1666 drove red cars to work.', options: ['Trick', 'True'], correct: 0, answer: 'Trick', a: 'Trick', explanation: 'Trick! People walked or travelled by horse, cart, or boat.' },
    ],
  },
  {
    id: 'gf_l02',
    num: 2,
    title: 'Lesson 2: A Spark in Pudding Lane',
    subtitle: 'Why did the fire spread so fast?',
    enquiryQuestion: 'Why did the fire spread so fast?',
    skill: 'Why It Happened',
    hero_image: ensureAsset('bakery_oven_historical.jpg'),
    card_image: ensureAsset('bakery_oven_historical.jpg'),
    banner_image: ensureAsset('hollar_before_after_1666_met.jpg'),
    banner_caption: 'Wenceslaus Hollar’s 1666 panorama of crowded London just before the fire — spot St Paul’s, Old London Bridge, and the Tower.',
    banner_position: 'center 42%',
    card_position: 'center 50%',
    prologue:
      'After midnight on Sunday 2 September 1666, a tiny orange spark jumped out inside Thomas Farriner’s bakery on Pudding Lane. Within hours, London glowed bright red. Let us find out why the flames moved so fast.',
    do_now: [
      { q: 'From last lesson: What were most London houses built from in 1666?', a: 'Wood (timber) frames and tarred wooden roofs.' },
      { q: 'From last lesson: Were London streets wide or narrow?', a: 'Very narrow and crowded!' },
      { q: 'Was the summer of 1666 wet or dry?', a: 'Hot and very dry.' },
    ],
    vocab: [
      { term: 'bakery', definition: 'A shop where bread and cakes are baked in a hot oven.', syllables: 'bak · e · ry', phonetic: 'BAY-kuh-ree', tier: '2' },
      { term: 'spread', definition: 'To move quickly across a bigger and bigger space.', syllables: 'spread', phonetic: 'SPRED', tier: '2' },
      { term: 'timber', definition: 'Wood used to build houses, roofs, and walls.', syllables: 'tim · ber', phonetic: 'TIM-ber', tier: '3' },
    ],
    narrative_blocks: [
      {
        act: 1,
        title: 'Midnight on Pudding Lane',
        stage_question: 'Where and how did the Great Fire begin?',
        talk_prompt: 'Did Thomas Farriner start the fire on purpose or by accident?',
        text: 'Just after midnight on **Sunday 2 September 1666**, the city lay asleep. On narrow **Pudding Lane**, baker **Thomas Farriner** went to bed above his shop. Hot logs still glowed inside his bread oven. Soon a tiny spark landed on dry firewood nearby.',
        image: ensureAsset('bakery_oven_historical.jpg'),
        image_alt: 'Glowing logs inside an old brick bread oven',
        caption: 'Thomas Farriner baked bread in a wood oven just like this. One tiny spark started the Great Fire by accident.',
        isReversed: false,
      },
      {
        act: 2,
        title: 'A Family Escapes',
        stage_question: 'How did Thomas Farriner’s family escape?',
        talk_prompt: 'Imagine waking up to smoke: How did the Farriner family climb to safety?',
        text: 'Thick smoke filled the bakery downstairs. Thomas Farriner woke up fast. He led his family out of a top window onto a roof. They escaped to safety. The flames jumped straight into dry hay and wooden sheds next door.',
        image: ensureAsset('cover_great_fire_london.jpg'),
        image_alt: '17th-century painting of the Great Fire glowing over the London skyline across the River Thames',
        caption: 'Painted soon after 1666: flames lit up the night sky across London while families moved goods to the river.',
        isReversed: true,
      },
      {
        act: 3,
        title: 'Three Big Causes Together',
        stage_question: 'Which three things made the fire spread fast?',
        talk_prompt: 'Tell your partner the 3 big causes working together in this picture!',
        text: 'Why did one bakery fire **spread** so far? Three things worked together. First, houses were **dry wood**. Second, narrow lanes meant roofs almost touched. Third, a strong east wind blew sparks. Flames hopped from roof to roof.',
        image: ensureAsset('great_fire_three_causes_plate.png'),
        image_alt: 'Three-card archival plate showing dry timber and fuel, crowded narrow lanes, and strong east wind working together',
        caption: 'Three dangers working together: dry timber + crowded narrow lanes + strong east wind!',
        isReversed: false,
      },
      {
        act: 4,
        title: 'The Lord Mayor Waits',
        stage_question: 'What did the Lord Mayor do when woken up?',
        talk_prompt: 'If you were the Lord Mayor on Sunday morning, what would you have done instead?',
        text: 'Helpers woke **Sir Thomas Bludworth**, the Lord Mayor. They asked if men should pull down houses. Bludworth thought the fire looked tiny. He went back to bed! By sunrise, it was far too big to stop.',
        image: ensureAsset('hollar_burning_old_st_pauls_ycba.jpg'),
        image_alt: 'Wenceslaus Hollar 1666 etching of Old St Paul’s Cathedral on fire',
        caption: 'Etching by Wenceslaus Hollar, 1666. Within days, even giant Old St Paul’s Cathedral caught fire.',
        isReversed: true,
      },
    ],
    sources: [
      {
        id: 'gf_l02_sA',
        letter: 'A',
        type: 'image',
        src: ensureAsset('london_fire_plaque_pudding_lane.jpg'),
        image: ensureAsset('london_fire_plaque_pudding_lane.jpg'),
        title: 'Modern Plaque on Pudding Lane',
        author: 'Geograph contributor (CC BY-SA 2.0)',
        date: '2011',
        provenance: 'CC BY-SA 2.0 via Geograph Britain & Ireland / Wikimedia Commons',
        question_badge: 'Real Clue',
        question: 'Read the first line on the plaque. Who owned the bakery where the Great Fire began?',
        model_answer: 'Thomas Faryner (often spelled Farriner), the King’s baker, owned the shop near this spot.',
        source_context: 'This modern metal plaque stands on Pudding Lane in London today. Class Discussion: Notice the spelling “Faryner” on the plaque — why did spellings sometimes vary in old times?',
        image_alt: 'Commemorative bronze plaque on Pudding Lane naming Thomas Faryner the King’s baker',
        caption: 'The real plaque on Pudding Lane today marking where the King’s baker worked in 1666.',
        target_stage: 1,
      },
      {
        id: 'gf_l02_sB',
        letter: 'B',
        type: 'image',
        src: ensureAsset('timber_street_tudor_england.jpg'),
        image: ensureAsset('timber_street_tudor_england.jpg'),
        title: 'Overhanging Wooden Street',
        author: 'Geograph contributor (CC BY-SA 2.0)',
        date: '2013',
        provenance: 'CC BY-SA 2.0 via Geograph Britain & Ireland / Wikimedia Commons',
        question_badge: 'Spot the Clue',
        question: 'Look at the top floors of this old wooden street. Why could flames jump across easily?',
        model_answer: 'The top wooden floors lean very close together across the narrow lane, so sparks could jump right over.',
        source_context: 'This preserved street in York shows what timber-framed lanes looked like in 1666. Class Discussion: How would you change this street to make it safer?',
        image_alt: 'Narrow cobbled lane lined with overhanging wooden Tudor buildings',
        caption: 'Spot how close the upper wooden storeys lean — almost touching over the narrow lane!',
        target_stage: 3,
      },
    ],
    ks1_pack: {
      glue_in_family: 'Cause Match + Because Stem',
      glue_in_prompt: 'Tick the 3 things that made the fire spread fast. Finish: "The fire spread fast because ________."',
      drama_activity: 'Cardboard-Box Street Demo: Stand 6 small boxes touching in a tight row and gently blow a paper "spark" across them. Then pull 2 boxes out to leave a gap!',
      floorbook_prompts: [
        'Why did the tiny bakery fire grow so big?',
        '“If I were the Lord Mayor on Sunday morning, I would …”',
      ],
      turn_and_tell: [
        'Tell your partner the 3 big causes of the fire spreading.',
        'Did Thomas Farriner start the fire on purpose or by accident?',
      ],
      plenary_checks: [
        { q: 'True or Trick? Strong east winds blew sparks from roof to roof.', a: 'True!' },
        { q: 'True or Trick? The Lord Mayor knocked houses down straight away.', a: 'Trick! He waited and went back to bed.' },
        { q: 'Finish aloud: The fire spread fast because…', a: '…houses were dry wood, close together, and it was windy.' },
      ],
    },
    quiz: [
      { stage: 1, question: 'On which lane did the Great Fire start?', q: 'On which lane did the Great Fire start?', options: ['Pudding Lane', 'Baker Street', 'Downing Street', 'Oxford Street'], correct: 0, answer: 'Pudding Lane', a: 'Pudding Lane', explanation: 'Spot on! It began in Thomas Farriner’s bakery on Pudding Lane.' },
      { stage: 1, question: 'Did Thomas Farriner mean to start the fire?', q: 'Did Thomas Farriner mean to start the fire?', options: ['No, it was an accident', 'Yes, he did it on purpose'], correct: 0, answer: 'No, it was an accident', a: 'No, it was an accident', explanation: 'Yes! A glowing spark escaped from his hot bread oven.' },
      { stage: 3, question: 'Which three things helped the fire spread fast?', q: 'Which three things helped the fire spread fast?', options: ['Dry wood, narrow streets, strong wind', 'Rain, snow, brick walls', 'Fire engines, sirens, wide roads', 'Metal roofs and cold weather'], correct: 0, answer: 'Dry wood, narrow streets, strong wind', a: 'Dry wood, narrow streets, strong wind', explanation: 'Brilliant! Those three causes worked together.' },
      { stage: 4, question: 'What did Lord Mayor Sir Thomas Bludworth do first?', q: 'What did Lord Mayor Sir Thomas Bludworth do first?', options: ['He went back to bed', 'He called 999', 'He drove a fire engine', 'He poured rain on it'], correct: 0, answer: 'He went back to bed', a: 'He went back to bed', explanation: 'He thought the fire was tiny and waited too long to act.' },
      { stage: 2, question: 'How did Thomas Farriner’s family escape?', q: 'How did Thomas Farriner’s family escape?', options: ['Out of a top window onto a roof', 'In a red fire engine', 'Through a tunnel', 'By helicopter'], correct: 0, answer: 'Out of a top window onto a roof', a: 'Out of a top window onto a roof', explanation: 'Quick thinking saved them!' },
      { stage: 3, question: 'Which direction did the strong wind blow?', q: 'Which direction did the strong wind blow?', options: ['From the east', 'From the sky', 'From the west', 'It was completely calm'], correct: 0, answer: 'From the east', a: 'From the east', explanation: 'Yes — a strong east wind pushed sparks right across London.' },
    ],
  },
  {
    id: 'gf_l03',
    num: 3,
    title: 'Lesson 3: Samuel Pepys’s Secret Diary',
    subtitle: 'How do we know what happened?',
    enquiryQuestion: 'How do we know what happened in 1666?',
    skill: 'Diary Clue',
    hero_image: ensureAsset('samuel_pepys_portrait_1666.jpg'),
    card_image: ensureAsset('samuel_pepys_portrait_1666.jpg'),
    banner_image: ensureAsset('hollar_long_view_london_1647.jpg'),
    banner_caption: 'Wenceslaus Hollar’s 1647 view of London along the River Thames — the busy city Samuel Pepys knew.',
    banner_position: 'center 50%',
    card_position: 'center 20%',
    prologue:
      'There were no phones, no TV news, and no cameras in 1666. So how do historians know what happened? Meet Samuel Pepys — a curious man who wrote it all down in secret code!',
    do_now: [
      { q: 'From last lesson: On what day and lane did the fire begin?', a: 'Sunday 2 September 1666 on Pudding Lane.' },
      { q: 'From last lesson: Name one reason the fire spread fast.', a: 'Dry wood, narrow streets, or strong east wind.' },
      { q: 'What happened when the Lord Mayor saw the fire early on?', a: 'He thought it was tiny and went back to bed.' },
    ],
    vocab: [
      { term: 'diary', definition: 'A private book where someone writes what happened each day.', syllables: 'di · a · ry', phonetic: 'DY-uh-ree', tier: '2' },
      { term: 'spread', definition: 'To move quickly across a bigger and bigger space.', syllables: 'spread', phonetic: 'SPRED', tier: '2' },
    ],
    narrative_blocks: [
      {
        act: 1,
        title: 'Woken Up at Three in the Morning',
        stage_question: 'Who woke Samuel Pepys up on Sunday?',
        talk_prompt: 'What did Pepys do right after Jane showed him the orange glow?',
        text: 'A man named **Samuel Pepys** lived near the fire. At three a.m., his maid Jane woke him up. She showed him an orange glow. Pepys looked out and went back to sleep! By morning, Jane told him homes had burned. Pepys ran out to see.',
        image: ensureAsset('samuel_pepys_portrait_1666.jpg'),
        image_alt: '1666 oil portrait of Samuel Pepys by John Hayls holding a sheet of music',
        caption: 'Samuel Pepys had this painting made in 1666 — the exact year of the Great Fire!',
        isReversed: false,
      },
      {
        act: 2,
        title: 'A Secret Code Diary',
        stage_question: 'How did Samuel Pepys keep his diary secret?',
        talk_prompt: 'Tell your partner: Why do we also check John Evelyn’s diary?',
        text: 'Pepys loved keeping a **diary**. He wrote with a feather pen in a secret code called **shorthand**. No one could read his private words! He was not a TV camera. He wrote what he saw and heard. **John Evelyn** kept a diary too.',
        image: ensureAsset('pepys_diary_shorthand_page.jpg'),
        image_alt: 'Black-and-white example of Samuel Pepys secret shorthand diary script',
        caption: 'Pepys wrote in squiggly shorthand symbols! Historians cracked the code over 150 years later.',
        isReversed: true,
      },
      {
        act: 3,
        title: 'Boats on the River Thames',
        stage_question: 'What did Pepys see families doing on the river?',
        talk_prompt: 'Look closely at the boats in this 1809 picture: What are people rescuing?',
        text: 'Pepys walked up a high hill and saw smoke in the sky. On the **River Thames**, families loaded beds and pots into wooden boats. Pepys saw one boat carrying a small piano called a **spinet**!',
        image: ensureAsset('anker_smith_1809_thames_escape.jpg'),
        image_alt: '1809 Anker Smith engraving under London Bridge arch showing families escaping into rowing boats',
        caption: 'An 1809 engraving by Anker Smith looking back at families escaping safely by boat on the Thames.',
        isReversed: false,
      },
      {
        act: 4,
        title: 'Cheese in the Garden!',
        stage_question: 'What did Samuel Pepys bury in his garden?',
        talk_prompt: 'If you had to hide one favourite thing safely in a garden, what would you pick?',
        text: 'The flames crept closer to Pepys’s home. He worried about his best things. He dug a deep hole in his garden. He buried his wine and a huge **Parmesan cheese**! The fire stopped in time. He dug them back up safely.',
        image: ensureAsset('pepys_diary_book_archive.jpg'),
        image_alt: 'Historic 1899 photograph of the oak bookcases inside the Pepys Library holding Samuel Pepys’s bound diaries',
        caption: 'The real Pepys Library in Cambridge! His original diary books still live safely inside these wooden cases.',
        isReversed: true,
      },
    ],
    sources: [
      {
        id: 'gf_l03_sA',
        letter: 'A',
        type: 'image',
        src: ensureAsset('cover_great_fire_london.jpg'),
        image: ensureAsset('cover_great_fire_london.jpg'),
        title: 'Old Painting of the Great Fire',
        author: 'Dutch School / circle of Jan Griffier',
        date: 'c. 1675',
        provenance: 'Public domain painting via Wikimedia Commons',
        question_badge: 'Old Picture',
        question: 'Look at the people beside the water on the right. What are they saving in the carts and boats?',
        model_answer: 'They are loading barrels, boxes, and family belongings into carts and boats to keep them safe from the fire.',
        source_context: 'This painting was made shortly after 1666. Class Discussion: Does this painting show everything Pepys saw, or just one view from near the Tower?',
        image_alt: '1675 oil painting of the Great Fire seen across the River Thames with boats and carts',
        caption: 'Painted a few years after the fire. Look closely at the carts, horses, and boats by the river.',
        target_stage: 3,
      },
      {
        id: 'gf_l03_sB',
        letter: 'B',
        type: 'image',
        src: ensureAsset('hollar_burning_old_st_pauls_ycba.jpg'),
        image: ensureAsset('hollar_burning_old_st_pauls_ycba.jpg'),
        title: 'Hollar’s Drawing of Old St Paul’s',
        author: 'Wenceslaus Hollar',
        date: '1666',
        provenance: 'Yale Center for British Art CC0 Open Access',
        question_badge: 'Real Clue',
        question: 'Why do historians check Pepys’s diary AND drawings like Hollar’s together?',
        model_answer: 'Checking two clues together helps historians be sure what really happened, because one person cannot see everything.',
        source_context: 'Wenceslaus Hollar signed this drawing in 1666. Class Discussion: If you kept a diary today, what would you write about our school day?',
        image_alt: 'Wenceslaus Hollar 1666 etching of Old St Paul’s Cathedral burning',
        caption: 'A second clue from 1666! Look for Hollar’s signature in the bottom-left corner.',
        target_stage: 2,
      },
    ],
    ks1_pack: {
      glue_in_family: 'Draw & Tell Speech Bubble',
      glue_in_prompt: 'Draw one thing Samuel Pepys saw in 1666. Fill his speech bubble (✎ adult can write your words!).',
      drama_activity: 'Pepys Eyewitness Hot-Seat: Teacher holds a notebook & scarf in-role as Samuel Pepys. Class reporters ask: "What woke you up?" "What did you bury in the garden?"',
      floorbook_prompts: [
        'How do we know about the Great Fire without cameras?',
        '“If I had to bury one favourite thing in my garden, I would choose …”',
      ],
      turn_and_tell: [
        'Tell your partner: Why did Pepys write in secret code?',
        'Name one other clue besides Pepys’s diary that tells us about 1666.',
      ],
      plenary_checks: [
        { q: 'True or Trick? Samuel Pepys filmed the fire on his phone.', a: 'Trick! He wrote in a diary with a feather pen.' },
        { q: 'True or Trick? Pepys buried a big Parmesan cheese in his garden.', a: 'True!' },
        { q: 'Point & Tell: Which picture is Samuel Pepys’s secret writing?', a: 'The squiggly shorthand page.' },
      ],
    },
    quiz: [
      { stage: 2, question: 'How did Samuel Pepys write his diary?', q: 'How did Samuel Pepys write his diary?', options: ['In secret shorthand code', 'On a laptop', 'By text message', 'With felt-tip pens'], correct: 0, answer: 'In secret shorthand code', a: 'In secret shorthand code', explanation: 'Yes! Historians decoded his squiggly shorthand years later.' },
      { stage: 4, question: 'What surprising food did Pepys bury in his garden?', q: 'What surprising food did Pepys bury in his garden?', options: ['Parmesan cheese', 'Pizza slices', 'Ice cream', 'Crisps'], correct: 0, answer: 'Parmesan cheese', a: 'Parmesan cheese', explanation: 'Cheese was expensive in 1666 — and he dug it up safely later!' },
      { stage: 1, question: 'Who woke Samuel Pepys up at three in the morning?', q: 'Who woke Samuel Pepys up at three in the morning?', options: ['His maid, Jane', 'King Charles II', 'A firefighter', 'His cat'], correct: 0, answer: 'His maid, Jane', a: 'His maid, Jane', explanation: 'Right! Jane spotted the orange glow from the window.' },
      { stage: 3, question: 'How did many London families escape the flames?', q: 'How did many London families escape the flames?', options: ['By boat on the River Thames', 'By aeroplane', 'On the Underground train', 'In a bus'], correct: 0, answer: 'By boat on the River Thames', a: 'By boat on the River Thames', explanation: 'Brilliant! Boats and open fields kept families safe.' },
      { stage: 2, question: 'Who wrote a second diary about the fire?', q: 'Who wrote a second diary about the fire?', options: ['John Evelyn', 'Thomas Farriner', 'Christopher Wren', 'Neil Armstrong'], correct: 0, answer: 'John Evelyn', a: 'John Evelyn', explanation: 'Checking two clues together helps historians!' },
      { stage: 2, question: 'True or Trick? Samuel Pepys could see every single street in London.', q: 'True or Trick? Samuel Pepys could see every single street in London.', options: ['Trick', 'True'], correct: 0, answer: 'Trick', a: 'Trick', explanation: 'He was one eyewitness, not a TV camera — so historians check other clues too.' },
    ],
  },
  {
    id: 'gf_l04',
    num: 4,
    title: 'Lesson 4: Buckets, Hooks & Firebreaks!',
    subtitle: 'Could people have stopped the fire sooner?',
    enquiryQuestion: 'How did people try to stop the Great Fire?',
    skill: 'Then & Now',
    hero_image: ensureAsset('leather_fire_bucket_historic.jpg'),
    card_image: ensureAsset('leather_fire_bucket_historic.jpg'),
    banner_image: ensureAsset('cover_great_fire_london.jpg'),
    banner_caption: 'The Great Fire blazing across London while families moved goods to safety by boat on the River Thames.',
    banner_position: 'center 50%',
    card_position: 'center 50%',
    prologue:
      'There were no 999 phones, no red fire engines, and no hoses in 1666. People had to fight the fire by hand. Let us discover the leather buckets, squirts, and firebreaks that finally stopped the flames!',
    do_now: [
      { q: 'From last lesson: Why do we know what happened in 1666?', a: 'Because eyewitnesses like Samuel Pepys and John Evelyn wrote diaries, and artists drew pictures.' },
      { q: 'From last lesson: What did Pepys bury in his garden?', a: 'His wine and Parmesan cheese!' },
      { q: 'Why did the fire spread so quickly across London?', a: 'Dry wooden houses, narrow streets, and a strong east wind.' },
    ],
    vocab: [
      { term: 'firebreak', definition: 'A wide gap made by pulling down houses to stop flames.', syllables: 'fire · break', phonetic: 'FY-er-brayk', tier: '3' },
      { term: 'spread', definition: 'To move quickly across a bigger and bigger space.', syllables: 'spread', phonetic: 'SPRED', tier: '2' },
    ],
    narrative_blocks: [
      {
        act: 1,
        title: 'Leather Buckets in a Line',
        stage_question: 'How did Londoners carry water from the river?',
        talk_prompt: 'Why was passing heavy leather buckets in a line so slow?',
        text: 'Londoners had no red fire engines in 1666. People lined up by the River Thames. They passed heavy **leather buckets** of water hand to hand. Men also used brass **water squirts**. Sadly, the water jets were tiny.',
        image: ensureAsset('leather_fire_bucket_historic.jpg'),
        image_alt: 'Museum watercolour drawing of an antique riveted leather fire bucket marked SMITH',
        caption: 'A museum drawing (NGA CC0) of an old leather fire bucket, like the ones Londoners passed in chains.',
        isReversed: false,
      },
      {
        act: 2,
        title: 'Early Pumps and Hoses',
        stage_question: 'What tools did 1600s firefighters pump by hand?',
        talk_prompt: 'Spot 3 firefighting tools in this 1600s drawing: buckets, ladders, or pumps!',
        text: 'Helpers dipped big brass **squirts** into buckets and squeezed water by hand. Each squirt held very little water! Hand-pumped water boxes helped, yet teams worked slowly with no motors. Still the flames roared higher.',
        image: ensureAsset('fire_squirt_english_historic.jpg'),
        image_alt: 'Jan van der Heyden c.1690 engraving showing leather buckets, iron fire hooks, ladders, and early hand-pumped fire engines',
        caption: 'A real 1600s engraving by Jan van der Heyden showing leather buckets, ladders, fire hooks, and manual pumps.',
        isReversed: true,
      },
      {
        act: 3,
        title: 'Pulling Down Houses',
        stage_question: 'How did fire hooks help make firebreaks?',
        talk_prompt: 'Tell your partner: Why does leaving a wide empty gap stop a fire?',
        text: 'On Monday and Tuesday, **King Charles II** rode out to help. He saw buckets were not enough. He told men to pull down houses with iron **fire hooks**. They also cleared gaps using gunpowder. Those wide empty gaps were called **firebreaks**.',
        image: ensureAsset('fire_hook_historic.jpg'),
        image_alt: 'Two historic English iron fire hooks with heavy chains preserved in Bere Regis church porch, Dorset',
        caption: 'Real historic English iron fire hooks! Men hooked them onto burning roofs to pull wood down into firebreaks.',
        isReversed: false,
      },
      {
        act: 4,
        title: 'Wednesday: The Wind Drops!',
        stage_question: 'When and why did the Great Fire slow down?',
        talk_prompt: 'Did most Londoners escape safely to the boats and open fields?',
        text: 'By **Wednesday 5 September**, the strong east wind stopped! The firebreaks worked. The flames slowed right down. About 13,200 homes were gone. Yet most people escaped safely by boat. Very few deaths were recorded.',
        image: ensureAsset('king_charles_ii_portrait.jpg'),
        image_alt: '17th-century royal portrait of King Charles II in coronation robes',
        caption: 'King Charles II rode out through the streets and ordered wide firebreaks until the wind dropped on Wednesday.',
        isReversed: true,
      },
    ],
    sources: [
      {
        id: 'gf_l04_sA',
        letter: 'A',
        type: 'image',
        src: ensureAsset('fire_engine_1780_cropped.jpg'),
        image: ensureAsset('fire_engine_1780_cropped.jpg'),
        title: 'Hand-Pumped Fire Engine (1780)',
        author: 'Museum photograph (CC BY-SA 3.0)',
        date: '1780',
        provenance: 'CC BY-SA 3.0 via Wikimedia Commons',
        question_badge: 'Real Clue',
        question: 'This early engine was built 100 years after 1666. Does it have a motor or wooden handles for people to pump?',
        model_answer: 'It has long wooden handles so teams of people had to pump water by hand — still no motor or siren!',
        source_context: 'Even a century after the Great Fire, firefighters relied on muscle power. Class Discussion: Why was a bucket chain so slow in 1666?',
        image_alt: 'Cropped museum view of a red and blue Newsham and Ragg 1780 English hand-pumped fire engine',
        caption: 'An early 1780 English hand-pumped fire engine — built over 100 years after the Great Fire!',
        target_stage: 1,
      },
      {
        id: 'gf_l04_sB',
        letter: 'B',
        type: 'image',
        src: ensureAsset('modern_uk_fire_engine.jpg'),
        image: ensureAsset('modern_uk_fire_engine.jpg'),
        title: 'London Fire Brigade Engine Today',
        author: 'Wikimedia contributor (CC BY 2.0)',
        date: 'Modern',
        provenance: 'CC BY 2.0 via Wikimedia Commons',
        question_badge: 'What Changed?',
        question: 'Spot three things on this modern fire engine that help firefighters keep us safe today.',
        model_answer: 'It has fast wheels and a motor, flashing blue lights, tall metal ladders, long hoses, and a smoke-alarm reminder on the side.',
        source_context: 'Notice the “LIFESAVER” smoke-alarm sign on the side of the London Fire Brigade engine. Class Discussion: How do we call firefighters in seconds today?',
        image_alt: 'Modern red London Fire Brigade engine with blue lights, ladders, and smoke alarm poster',
        caption: 'A modern London Fire Brigade engine — fast, bright, and carrying a smoke-alarm safety sign!',
        target_stage: 4,
      },
    ],
    ks1_pack: {
      glue_in_family: 'Cut & Order 4-Day Timeline',
      glue_in_prompt: 'Cut out the 4 fire days (Sunday → Monday → Tuesday → Wednesday) and glue them in order!',
      drama_activity: 'Pudding Lane Bucket Chain: Stand children in a line passing beanbags to a target box — time how slow it is, then cheer when they pull out 2 boxes to build a firebreak!',
      floorbook_prompts: [
        'Which helped stop the fire best: buckets or firebreaks?',
        '“Today firefighters are safer and faster because …”',
      ],
      turn_and_tell: [
        'Tell your partner what a firebreak is.',
        'True or Trick: Everyone in London died in the fire. (No! Most escaped safely!)',
      ],
      plenary_checks: [
        { q: 'True or Trick? Firebreaks left wide empty gaps with nothing to burn.', a: 'True!' },
        { q: 'Which day did the strong east wind finally drop?', a: 'Wednesday 5 September!' },
        { q: 'True or Trick? Almost everyone escaped to safety by boat or into open fields.', a: 'True!' },
      ],
    },
    quiz: [
      { stage: 3, question: 'What is a firebreak?', q: 'What is a firebreak?', options: ['A wide gap where houses are pulled down', 'A chocolate snack', 'A long water hose', 'A red siren'], correct: 0, answer: 'A wide gap where houses are pulled down', a: 'A wide gap where houses are pulled down', explanation: 'Yes! With no wood to burn, flames cannot jump across.' },
      { stage: 1, question: 'What did Londoners pass in lines from the river?', q: 'What did Londoners pass in lines from the river?', options: ['Leather buckets', 'Plastic hosepipes', 'Glass cups', 'Paper bags'], correct: 0, answer: 'Leather buckets', a: 'Leather buckets', explanation: 'Right! Passing buckets by hand was slow, hard work.' },
      { stage: 3, question: 'Who rode out to help and ordered houses pulled down?', q: 'Who rode out to help and ordered houses pulled down?', options: ['King Charles II', 'Queen Victoria', 'Samuel Pepys', 'Thomas Farriner'], correct: 0, answer: 'King Charles II', a: 'King Charles II', explanation: 'Correct! King Charles II ordered firebreaks.' },
      { stage: 4, question: 'Which day did the wind drop and the big flames nearly go out?', q: 'Which day did the wind drop and the big flames nearly go out?', options: ['Wednesday 5 September', 'Sunday 2 September', 'Friday 10 October', 'Monday 1 May'], correct: 0, answer: 'Wednesday 5 September', a: 'Wednesday 5 September', explanation: 'Four days after it started, the wind finally calmed down!' },
      { stage: 4, question: 'True or Trick? Most people escaped safely out of London.', q: 'True or Trick? Most people escaped safely out of London.', options: ['True', 'Trick'], correct: 0, answer: 'True', a: 'True', explanation: 'True! Houses burned, yet official recorded deaths were very small.' },
      { stage: 1, question: 'Did London have 999 phones and red fire engines in 1666?', q: 'Did London have 999 phones and red fire engines in 1666?', options: ['No', 'Yes'], correct: 0, answer: 'No', a: 'No', explanation: 'Fire brigades and fast engines came much later!' },
    ],
  },
  {
    id: 'gf_l05',
    num: 5,
    title: 'Lesson 5: Rebuilding a Brick City',
    subtitle: 'How did London change after the fire?',
    enquiryQuestion: 'How did London change after the fire?',
    skill: 'What Changed?',
    hero_image: ensureAsset('hollar_map_london_gutted_1666.jpg'),
    card_image: ensureAsset('hollar_map_london_gutted_1666.jpg'),
    banner_image: ensureAsset('hollar_long_view_london_1647.jpg'),
    banner_caption: 'London before the fire (Hollar, 1647) — soon to be rebuilt wider and stronger in brick and stone.',
    banner_position: 'center 42%',
    card_position: 'center 45%',
    prologue:
      'When the smoke cleared on Thursday, the middle of London lay grey and quiet. Now came a giant chance to make the city stronger and safer than ever before!',
    do_now: [
      { q: 'From last lesson: Name one tool people used to fight the fire in 1666.', a: 'Leather buckets, water squirts, or iron fire hooks.' },
      { q: 'From last lesson: What is a firebreak?', a: 'A wide gap left after pulling down houses so flames stop.' },
      { q: 'Did most Londoners escape safely?', a: 'Yes! By boat on the Thames and into open fields.' },
    ],
    vocab: [
      { term: 'brick', definition: 'A hard block made of baked clay that does not burn easily.', syllables: 'brick', phonetic: 'BRIK', tier: '2' },
      { term: 'timber', definition: 'Wood used to build houses, roofs, and walls.', syllables: 'tim · ber', phonetic: 'TIM-ber', tier: '3' },
    ],
    narrative_blocks: [
      {
        act: 1,
        title: 'Reading the Burn Map',
        stage_question: 'What does the white space on Hollar’s map show?',
        talk_prompt: 'Tell your partner: What does the blank white space on Hollar’s map show?',
        text: 'Soon after the fire, **Wenceslaus Hollar** drew a clever map. The dark shaded edges showed houses left standing. The big **white blank space** in the middle showed every lane burned down. Over 13,200 homes and 87 churches had turned to ash.',
        image: ensureAsset('hollar_map_london_gutted_1666.jpg'),
        image_alt: '1666 Hollar map of London showing burnt areas as blank white space',
        caption: 'Hollar’s real 1666 survey map! The blank white space in the centre marks where the fire swept through.',
        isReversed: false,
      },
      {
        act: 2,
        title: 'New Rules: Brick and Stone!',
        stage_question: 'What new building rules did King Charles II make?',
        talk_prompt: 'Why are brick walls and wider streets safer than crowded wooden houses?',
        text: '**King Charles II** made strict new building rules in 1667. No more overhanging wooden streets! Every new London house had to be built with **brick or stone**. Streets were made wider and straighter so flames could never leap across easily again.',
        image: ensureAsset('red_clay_bricks_london.jpg'),
        image_alt: 'Close-up of weathered historic English red clay bricks and lime mortar',
        caption: 'Real weathered English red clay bricks! After 1666, new London houses had to be built in brick or stone.',
        isReversed: true,
      },
      {
        act: 3,
        title: 'Meet Sir Christopher Wren',
        stage_question: 'Who designed the new St Paul’s Cathedral?',
        talk_prompt: 'Spot the dividers in Sir Christopher Wren’s hand: What was his job?',
        text: 'A clever builder named **Sir Christopher Wren** helped plan the new city. He drew plans for 51 stone churches! His best work was the new **St Paul’s Cathedral**. It has a giant round dome you can see today.',
        image: ensureAsset('christopher_wren_portrait.jpg'),
        image_alt: 'Portrait of Sir Christopher Wren by Godfrey Kneller holding dividers over a building plan',
        caption: 'Sir Christopher Wren (painted by Kneller, 1711). Spot the metal dividers and building plans beside his hand!',
        isReversed: false,
      },
      {
        act: 4,
        title: 'A Safer City Rises',
        stage_question: 'How did London stay safer after 1666?',
        talk_prompt: 'Compare St Paul’s giant round dome with the old square tower before 1666!',
        text: 'Rebuilding took many years of hard work. Families moved back into stronger **brick** homes. After 1666, Londoners also started the first **fire brigades**. That way, no spark could burn the whole city again.',
        image: ensureAsset('st_pauls_cathedral_modern.jpg'),
        image_alt: 'Modern view of Christopher Wren’s domed St Paul’s Cathedral behind the Millennium Bridge',
        caption: 'Wren’s stone St Paul’s Cathedral still stands proud over London today, over 300 years later!',
        isReversed: true,
      },
    ],
    sources: [
      {
        id: 'gf_l05_sA',
        letter: 'A',
        type: 'image',
        src: ensureAsset('hollar_old_st_pauls_detail.jpg'),
        image: ensureAsset('hollar_old_st_pauls_detail.jpg'),
        title: 'Old St Paul’s Before the Fire',
        author: 'Wenceslaus Hollar',
        date: '1666',
        provenance: 'The Metropolitan Museum of Art CC0 Open Access (detail crop)',
        question_badge: 'Old Picture',
        question: 'Look at Old St Paul’s in this close-up. Does it have a flat square tower or a giant round dome?',
        model_answer: 'Old St Paul’s had a tall, boxy square tower — Christopher Wren built the famous round dome after the fire!',
        source_context: 'Met Open Access detail showing London just before September 1666. Class Discussion: Why was stone better than wood for a giant cathedral?',
        image_alt: 'Detail of Wenceslaus Hollar 1666 etching showing the square tower of Old St Paul’s',
        caption: 'Before 1666: spot the boxy square tower of Old St Paul’s before the fire!',
        target_stage: 1,
      },
      {
        id: 'gf_l05_sB',
        letter: 'B',
        type: 'image',
        src: ensureAsset('modern_london_skyline_thames.jpg'),
        image: ensureAsset('modern_london_skyline_thames.jpg'),
        title: 'London Built Strong Today',
        author: 'Modern photographer (CC BY 3.0)',
        date: '2008',
        provenance: 'CC BY 3.0 via Wikimedia Commons',
        question_badge: 'What Changed?',
        question: 'How is building a city today safer than in 1666?',
        model_answer: 'Today cities use brick, stone, steel, glass, wide roads, smoke alarms, and trained firefighters.',
        source_context: 'Look back across the Thames today. Class Discussion: What material would you pick to build a safe house — wood, straw, or brick?',
        image_alt: 'Modern London skyline along the River Thames at sunset',
        caption: 'London rebuilt stronger with brick, stone, and steel — far safer than 1666 wooden lanes.',
        target_stage: 4,
      },
    ],
    ks1_pack: {
      glue_in_family: 'Then & Now Sorting Mat',
      glue_in_prompt: 'Sort 6 cards into "Before 1666" and "After 1666". Write: "London was safer after 1666 because ________."',
      drama_activity: 'Materials Feel Test (Science link): Pass around a dry wooden stick and a real clay brick. Hold up "1666" or "After 1666" paddles as teacher reads clues!',
      floorbook_prompts: [
        'What changed in London after the fire?',
        '“If I were Christopher Wren, I would make London safer by …”',
      ],
      turn_and_tell: [
        'Tell your partner: What does the white blank space on Hollar’s map show?',
        'Who designed the new St Paul’s Cathedral?',
      ],
      plenary_checks: [
        { q: 'True or Trick? New houses after 1666 had to be made of brick or stone.', a: 'True!' },
        { q: 'Who designed the new St Paul’s Cathedral with a giant dome?', a: 'Sir Christopher Wren!' },
        { q: 'Point & Tell: Which map colour shows where the fire burned?', a: 'The blank white space in the middle!' },
      ],
    },
    quiz: [
      { stage: 2, question: 'What did King Charles II’s new rules say houses must be built of?', q: 'What did King Charles II’s new rules say houses must be built of?', options: ['Brick or stone', 'Dry straw', 'Cardboard', 'Old timber'], correct: 0, answer: 'Brick or stone', a: 'Brick or stone', explanation: 'Yes! Brick and stone do not catch fire easily like wood.' },
      { stage: 3, question: 'Who designed the brand-new St Paul’s Cathedral?', q: 'Who designed the brand-new St Paul’s Cathedral?', options: ['Sir Christopher Wren', 'Samuel Pepys', 'Thomas Farriner', 'Sir Thomas Bludworth'], correct: 0, answer: 'Sir Christopher Wren', a: 'Sir Christopher Wren', explanation: 'Well done! He gave St Paul’s its famous giant dome.' },
      { stage: 1, question: 'On Hollar’s 1666 map, what does the blank white space show?', q: 'On Hollar’s 1666 map, what does the blank white space show?', options: ['The burned area', 'A snowy park', 'A swimming pool', 'New shops'], correct: 0, answer: 'The burned area', a: 'The burned area', explanation: 'Brilliant map detective work!' },
      { stage: 2, question: 'Were the rebuilt London streets wider or narrower?', q: 'Were the rebuilt London streets wider or narrower?', options: ['Wider', 'Even narrower'], correct: 0, answer: 'Wider', a: 'Wider', explanation: 'Wider streets helped stop sparks jumping between roofs.' },
      { stage: 4, question: 'What new emergency helper groups began after 1666?', q: 'What new emergency helper groups began after 1666?', options: ['The first fire brigades', 'Space rockets', 'Robot cleaners', 'Aeroplanes'], correct: 0, answer: 'The first fire brigades', a: 'The first fire brigades', explanation: 'Yes! People realised cities needed trained firefighters.' },
      { stage: 3, question: 'True or Trick? Wren’s St Paul’s Cathedral is still standing today.', q: 'True or Trick? Wren’s St Paul’s Cathedral is still standing today.', options: ['True', 'Trick'], correct: 0, answer: 'True', a: 'True', explanation: 'It still rises proudly above London today!' },
    ],
  },
  {
    id: 'gf_l06',
    num: 6,
    title: 'Lesson 6: Remembering 1666',
    subtitle: 'How do we remember the Great Fire today?',
    enquiryQuestion: 'How do we remember the Great Fire today?',
    skill: 'Why It Matters',
    hero_image: ensureAsset('monument_great_fire_london.jpg'),
    card_image: ensureAsset('monument_great_fire_london.jpg'),
    banner_image: ensureAsset('cover_great_fire_london.jpg'),
    banner_caption: 'Over 360 years later, The Monument, Pudding Lane’s plaque, and Pepys’s diary keep the 1666 story alive.',
    banner_position: 'center 35%',
    card_position: 'center 35%',
    prologue:
      'Over 360 years have passed since September 1666, yet people still visit London to learn its story. Let us climb The Monument, spot Pudding Lane, and answer our Big Question together!',
    do_now: [
      { q: 'From last lesson: What did King Charles II say new houses must use?', a: 'Brick or stone, with wider streets.' },
      { q: 'From last lesson: Who designed the new St Paul’s Cathedral?', a: 'Sir Christopher Wren!' },
      { q: 'From earlier: Where did the fire start?', a: 'Thomas Farriner’s bakery on Pudding Lane.' },
    ],
    vocab: [
      { term: 'monument', definition: 'A tall stone tower built to help people remember something big.', syllables: 'mon · u · ment', phonetic: 'MON-yoo-ment', tier: '3' },
      { term: 'brick', definition: 'A hard block made of baked clay that does not burn easily.', syllables: 'brick', phonetic: 'BRIK', tier: '2' },
    ],
    narrative_blocks: [
      {
        act: 1,
        title: 'The Tall Stone Monument',
        stage_question: 'Why was The Monument built 202 feet tall?',
        talk_prompt: 'Why do you think people built a tall stone tower after the fire?',
        text: 'To remember 1666, **Sir Christopher Wren** helped build a tall stone tower. It is called **The Monument**. It stands 202 feet tall, the exact distance to Pudding Lane! Visitors can climb 311 steps right to the top.',
        image: ensureAsset('monument_great_fire_london.jpg'),
        image_alt: 'Stone base and column of The Monument to the Great Fire of London with Latin carvings',
        caption: 'The base of The Monument today! Carved words and pictures tell the story of London burning and rebuilding.',
        isReversed: false,
      },
      {
        act: 2,
        title: 'Visiting Pudding Lane Today',
        stage_question: 'What marks Pudding Lane today?',
        talk_prompt: 'What stands on Pudding Lane today instead of the old wooden bakery?',
        text: 'Walk near The Monument today to find **Pudding Lane**. The wooden bakery is gone. Brick and glass offices stand there now. A metal **plaque** on the wall shows where the Great Fire began.',
        image: ensureAsset('london_fire_plaque_pudding_lane.jpg'),
        image_alt: 'Bronze commemorative plaque on Pudding Lane marking Thomas Faryner’s bakery',
        caption: 'A real wall plaque on Pudding Lane today keeping the 1666 story alive for visitors.',
        isReversed: true,
      },
      {
        act: 3,
        title: 'How Homes Stay Safer Today',
        stage_question: 'What keeps our homes safer from fire today?',
        talk_prompt: 'Tell your partner one thing that keeps OUR homes safer today.',
        text: 'Our world is far safer than 1666! Today we build with **brick**, concrete, and safe materials. We fit **smoke alarms** in our homes that beep loudly if there is smoke. Trained firefighters arrive in minutes in fast red fire engines whenever anyone dials **999**.',
        image: ensureAsset('modern_uk_fire_engine.jpg'),
        image_alt: 'Modern London Fire Brigade engine showing blue lights and LIFESAVER smoke alarm sign',
        caption: 'Look at the smoke alarm reminder right on the side of this modern London fire engine!',
        isReversed: false,
      },
      {
        act: 4,
        title: 'Answering Our Big Question',
        stage_question: 'How did the Great Fire change London for good?',
        talk_prompt: 'Retell the whole story in 4 fingers: Sunday, Monday, Tuesday, Wednesday!',
        text: 'Why did one bakery spark change London? Dry **timber** houses and strong winds let the fire spread fast. Slow buckets could not stop it for four days. After 1666, **brick** streets, Wren’s St Paul’s, and **The Monument** changed London for good!',
        image: ensureAsset('great_fire_three_causes_plate.png'),
        image_alt: 'Summary museum archival plate showing the three causes that spread the Great Fire of London',
        caption: 'You are now a Great Fire detective! Use these three clues to retell why the fire spread so fast.',
        isReversed: true,
      },
    ],
    sources: [
      {
        id: 'gf_l06_sA',
        letter: 'A',
        type: 'image',
        src: ensureAsset('st_pauls_cathedral_modern.jpg'),
        image: ensureAsset('st_pauls_cathedral_modern.jpg'),
        title: 'St Paul’s Cathedral Today',
        author: 'Wikimedia contributor (CC BY-SA 3.0)',
        date: 'Modern',
        provenance: 'CC BY-SA 3.0 via Wikimedia Commons',
        question_badge: 'Why It Matters',
        question: 'If you visited London today, why might a guide point up at St Paul’s Cathedral?',
        model_answer: 'Because Sir Christopher Wren built it in stone after the 1666 Great Fire destroyed the old one!',
        source_context: 'Wren’s dome is one of London’s most famous sights. Class Discussion: What is one landmark near our own school that helps people remember the past?',
        image_alt: 'St Paul’s Cathedral dome viewed from Millennium Bridge',
        caption: 'One of London’s greatest landmarks — built after the Great Fire of 1666.',
        target_stage: 1,
      },
      {
        id: 'gf_l06_sB',
        letter: 'B',
        type: 'image',
        src: ensureAsset('hollar_map_london_gutted_1666.jpg'),
        image: ensureAsset('hollar_map_london_gutted_1666.jpg'),
        title: 'Hollar’s 1666 Map Memory',
        author: 'Wenceslaus Hollar',
        date: '1666',
        provenance: 'Public domain map via Wikimedia Commons',
        question_badge: 'Real Clue',
        question: 'Why are old maps, diaries, and monuments ALL important to historians?',
        model_answer: 'They work like puzzle pieces — together they help us remember what happened long before anyone alive was born.',
        source_context: 'Without diaries, maps, and monuments, stories from 360 years ago could be forgotten. Class Discussion: What clue from 1666 is your favourite?',
        image_alt: 'Wenceslaus Hollar 1666 map showing burnt areas of London',
        caption: 'One last look at Hollar’s map — a priceless puzzle piece from 1666!',
        target_stage: 4,
      },
    ],
    ks1_pack: {
      glue_in_family: 'My Star Fact Plaque',
      glue_in_prompt: 'Design your own small Monument plaque! Draw 1 picture and write your Star Fact from 1666.',
      drama_activity: 'Class Museum Walk: Lay out all laminated photo cards around the room. Pairs stroll quietly, stop by their favourite card, and tell their partner 1 fact they remember!',
      floorbook_prompts: [
        'Why do we still remember the Great Fire of London today?',
        '“My favourite Great Fire fact is …”',
      ],
      turn_and_tell: [
        'Retell the whole story in 4 fingers: Sunday, Monday, Tuesday, Wednesday!',
        'Tell your partner one thing that keeps OUR homes safer today.',
      ],
      plenary_checks: [
        { q: 'Why is The Monument exactly 202 feet tall?', a: 'It matches the distance to Pudding Lane!' },
        { q: 'What beeps in modern homes to warn us about smoke?', a: 'A smoke alarm!' },
        { q: 'Name 2 clues that help us remember 1666 today.', a: 'The Monument, Pudding Lane plaque, Pepys’s diary, Hollar’s map, or St Paul’s!' },
      ],
    },
    quiz: [
      { stage: 1, question: 'What is The Monument built to help us remember?', q: 'What is The Monument built to help us remember?', options: ['The Great Fire of London', 'The Moon landing', 'Old toys', 'The Romans'], correct: 0, answer: 'The Great Fire of London', a: 'The Great Fire of London', explanation: 'Yes! It stands 202 feet from where the bakery stood.' },
      { stage: 1, question: 'How many steps lead to the top of The Monument?', q: 'How many steps lead to the top of The Monument?', options: ['311', '10', '20', '5'], correct: 0, answer: '311', a: '311', explanation: 'A big climb up the spiral staircase!' },
      { stage: 3, question: 'What number do we dial today in the UK if there is a fire?', q: 'What number do we dial today in the UK if there is a fire?', options: ['999', '166', '123', '555'], correct: 0, answer: '999', a: '999', explanation: 'Important safety rule — 999 calls trained firefighters fast.' },
      { stage: 3, question: 'What beeps inside modern homes to keep us safe from smoke?', q: 'What beeps inside modern homes to keep us safe from smoke?', options: ['Smoke alarm', 'Doorbell', 'Radio', 'Toaster'], correct: 0, answer: 'Smoke alarm', a: 'Smoke alarm', explanation: 'Yes — smoke alarms help keep everyone safe!' },
      { stage: 2, question: 'What hangs on the wall on Pudding Lane today?', q: 'What hangs on the wall on Pudding Lane today?', options: ['A metal plaque', 'A wooden oven', 'A thatched roof', 'A leather bucket'], correct: 0, answer: 'A metal plaque', a: 'A metal plaque', explanation: 'It tells walkers where Thomas Farriner’s bakery stood.' },
      { stage: 4, question: 'Which three things help historians remember 1666?', q: 'Which three things help historians remember 1666?', options: ['Diaries, maps, and monuments', 'Phones, emails, and videos', 'Cartoons only', 'Guessing'], correct: 0, answer: 'Diaries, maps, and monuments', a: 'Diaries, maps, and monuments', explanation: 'Well done, Year 2 History Detectives!' },
    ],
  },
];

const LESSON_PRIMERS = {
  1: 'Focus on "beyond living memory": compare 1666 London’s narrow timber lanes, tarred roofs, and busy River Thames with modern glass and brick streets.',
  2: 'Explain that no single spark burned London alone: dry timber and hay, crowded lanes, and a strong east wind worked together while the Lord Mayor delayed.',
  3: 'Help children see Samuel Pepys and John Evelyn as real eyewitnesses (not TV cameras). Historians check diaries alongside maps, drawings, and objects.',
  4: 'Contrast slow manual firefighting in 1666 (leather buckets, brass squirts, iron fire hooks, and firebreaks) with modern engines, hoses, and 999 safety.',
  5: 'Connect the 1667 rebuilding rules (brick, stone, and wider streets) with KS1 Science materials and Sir Christopher Wren’s stone St Paul’s Cathedral.',
  6: 'Bring the enquiry home safely: link The Monument and Pudding Lane plaque with modern smoke alarms, brick buildings, and fast 999 firefighters.',
};

const LESSON_OAK_META = {
  1: {
    learning_outcome: 'I can describe what London was like in 1666 and spot ways it differed from today.',
    key_learning_points: [
      '1666 happened over 360 years ago — long before anyone alive today remembers.',
      'Most houses had overhanging wooden (timber) frames along narrow crowded lanes.',
      'The River Thames was London’s busy highway, with houses built right on Old London Bridge.',
    ],
    common_misconception: {
      myth: 'London always looked like today, with tall glass towers, streetlights, and cars.',
      fix: 'Compare Hollar’s 1647 view with modern London right away so children see timber lanes, candles, and river boats.',
    },
    teacher_tip: 'Place a 1666 picture card at the far left of your washing-line timeline before reading Beat 1 so children grasp “beyond living memory”.',
  },
  2: {
    learning_outcome: 'I can explain why the fire in Thomas Farriner’s bakery spread so fast across London.',
    key_learning_points: [
      'The fire began by accident after midnight on Sunday 2 September 1666 on Pudding Lane.',
      'Three causes worked together: dry timber houses, crowded narrow lanes, and a strong east wind.',
      'Lord Mayor Sir Thomas Bludworth waited too long instead of pulling houses down straight away.',
    ],
    common_misconception: {
      myth: 'Most City of London roofs were covered in straw thatch in 1666.',
      fix: 'Straw thatch had been banned in the City since 1212; explain that overhanging wooden frames, tarred roofs, and hay-filled sheds fuelled the flames.',
    },
    teacher_tip: 'Read the Gentle Reassurance note before starting Beat 2, and demonstrate a gap between 6 cardboard boxes so children physically see sparks stopping.',
  },
  3: {
    learning_outcome: 'I can explain how diaries, drawings, and maps help historians know what happened in 1666.',
    key_learning_points: [
      'Samuel Pepys watched the fire and wrote daily entries in secret shorthand code.',
      'Families escaped safely onto River Thames boats, while Pepys buried wine and Parmesan cheese in his garden.',
      'Historians cross-check Pepys’s diary with John Evelyn’s diary and Wenceslaus Hollar’s drawings.',
    ],
    common_misconception: {
      myth: 'Samuel Pepys saw everything in London like a TV news camera.',
      fix: 'Remind children that Pepys was one eyewitness with his own view, so historians always check a second clue alongside his diary.',
    },
    teacher_tip: 'Hold a notebook and scarf in role as Samuel Pepys for a 3-minute hot-seat; let children ask “What woke you up?” and “What did you bury?”.',
  },
  4: {
    learning_outcome: 'I can compare how people fought the fire in 1666 with modern firefighters today.',
    key_learning_points: [
      'Londoners had no 999 phones or red fire engines — they used leather buckets, brass squirts, and iron fire hooks.',
      'King Charles II ordered men to pull down houses with hooks and gunpowder to make wide empty firebreaks.',
      'On Wednesday 5 September 1666, the wind dropped; most people escaped safely to boats and open fields.',
    ],
    common_misconception: {
      myth: 'People called 999 for red fire engines, or nearly everyone died in the Great Fire.',
      fix: 'Highlight hand-powered tools vs modern engines, and reassure children that although 13,200 homes burned, official recorded deaths were very low.',
    },
    teacher_tip: 'Run a 2-minute beanbag bucket chain line across the carpet so children feel how slow passing buckets by hand was compared with creating a firebreak gap.',
  },
  5: {
    learning_outcome: 'I can explain how London was rebuilt to be stronger and safer after 1666.',
    key_learning_points: [
      'Wenceslaus Hollar’s 1666 map uses blank white space to show the burned centre of London.',
      'In 1667, King Charles II ordered wider streets and new buildings made of brick or stone.',
      'Sir Christopher Wren designed the domed stone St Paul’s Cathedral, and the first fire brigades began.',
    ],
    common_misconception: {
      myth: 'London was rebuilt in exactly the same wooden style straight away.',
      fix: 'Pass around a dry wooden stick and a real clay brick (KS1 Science link) so children feel why brick and stone were chosen to keep streets safer.',
    },
    teacher_tip: 'Put Hollar’s square-tower Old St Paul’s next to Wren’s round stone dome on the board and ask children to spot three differences with their partner.',
  },
  6: {
    learning_outcome: 'I can explain how we remember the Great Fire today and how modern homes stay safe.',
    key_learning_points: [
      'The Monument stands 202 feet tall — the exact distance from Thomas Farriner’s bakery on Pudding Lane.',
      'Today a metal plaque marks Pudding Lane, and Wren’s St Paul’s still overlooks the city.',
      'Brick buildings, smoke alarms, and fast 999 firefighters keep our homes far safer than in 1666.',
    ],
    common_misconception: {
      myth: 'Something like 1666 could easily wipe out our brick homes today.',
      fix: 'Close calmly with the Gentle Reassurance script and point out the smoke-alarm reminder right on the side of the modern London fire engine.',
    },
    teacher_tip: 'Turn the classroom into a quiet 5-minute museum walk using the laminated photo cards so pairs can celebrate their favourite 1666 fact orally.',
  },
};

// Enrich each lesson with 1-to-1 workbook_stages, causal_domino_spine, teacher_notes & 8 carpet slides
const enrichedLessons = LESSONS.map((l) => {
  // Layer 4 intra-lesson image deduplication check (banner + 4 beats + 2 sources)
  const nbImgs = new Set([l.banner_image, ...l.narrative_blocks.map((b) => b.image)]);
  for (const s of l.sources) {
    if (nbImgs.has(s.image)) {
      throw new Error(`Layer 4 duplicate image in ${l.id}: ${s.image} used in both narrative/banner and sources!`);
    }
  }

  // Rotate quiz correct answer positions deterministically across 0..options.length-1
  const balancedQuiz = l.quiz.map((q, qi) => {
    const opts = [...q.options];
    const targetIdx = (l.num + qi) % opts.length;
    const currentIdx = opts.indexOf(q.answer);
    if (currentIdx !== -1 && currentIdx !== targetIdx) {
      [opts[currentIdx], opts[targetIdx]] = [opts[targetIdx], opts[currentIdx]];
    }
    return {
      ...q,
      options: opts,
      correct: opts.indexOf(q.answer),
      audio: `/audio/quiz/${UNIT_ID}/${l.id}_q${qi + 1}.mp3`,
    };
  });

  const oakMeta = LESSON_OAK_META[l.num] || {};
  const carpetSlides = [
    { kind: 'hook', title: l.title, heading: l.enquiryQuestion, text: l.prologue, image: l.card_image, audio: `/audio/lessons/${UNIT_ID}/${l.id}_prologue.mp3`, voice_label: 'British Storyteller', prompt: 'Look & Remember: Point to our Knowledge Organiser before we start!' },
    ...l.narrative_blocks.map((b, idx) => ({
      kind: 'story',
      step: idx + 1,
      title: b.title,
      heading: `${idx + 1}. ${b.title}`,
      text: b.text,
      image: b.image,
      caption: b.caption,
      audio: `/audio/lessons/${UNIT_ID}/${l.id}_b${idx + 1}.mp3`,
      voice_label: 'British Storyteller',
      prompt: b.talk_prompt,
    })),
    {
      kind: 'clue',
      title: 'Clue Zoom!',
      heading: l.sources[0].title,
      text: l.sources[0].question,
      answer: l.sources[0].model_answer,
      image: l.sources[0].image,
      caption: l.sources[0].caption,
      audio: `/audio/sources/${UNIT_ID}/${l.id}_sA.mp3`,
      voice_label: 'Clue Reader',
      prompt: 'Turn & Tell Your Partner: What can you spot?',
    },
    {
      kind: 'task',
      title: 'Table & Book Time',
      heading: l.ks1_pack.glue_in_family,
      text: l.ks1_pack.glue_in_prompt,
      drama: l.ks1_pack.drama_activity,
      image: l.sources[1].image,
      audio: `/audio/lessons/${UNIT_ID}/${l.id}_task.mp3`,
      voice_label: 'British Storyteller',
      prompt: 'Remember: Talk first, draw or sort carefully, and ask an adult to write your words (✎) if needed!',
    },
    {
      kind: 'plenary',
      title: 'Quick Picture Check',
      heading: 'What Do We Remember?',
      checks: l.ks1_pack.plenary_checks,
      audio: `/audio/lessons/${UNIT_ID}/${l.id}_plenary.mp3`,
      voice_label: 'British Storyteller',
      image:
        l.banner_image.includes('hollar_before_after') || l.banner_image.includes('hollar_long_view')
          ? ensureAsset('hollar_old_st_pauls_detail.jpg')
          : l.banner_image,
      prompt: 'Add today’s card to our Working Wall!',
    },
  ];

  return {
    ...l,
    quiz: balancedQuiz,
    enquiry: l.enquiryQuestion,
    enquiry_question: l.enquiryQuestion,
    prologue_audio: `/audio/lessons/${UNIT_ID}/${l.id}_prologue.mp3`,
    prologue_voice_label: 'British Storyteller',
    narrative_blocks: l.narrative_blocks.map((b, i) => ({
      ...b,
      content: b.text,
      image_caption: b.caption,
      studio_audio: `/audio/lessons/${UNIT_ID}/${l.id}_b${i + 1}.mp3`,
      studio_voice_label: 'British Storyteller',
      sources: [],
    })),
    sources: l.sources.map((s) => ({
      ...s,
      source_letter: s.letter,
      context: s.source_context,
      studio_audio: `/audio/sources/${UNIT_ID}/${l.id}_s${s.letter}.mp3`,
      studio_voice_label: s.letter === 'A' ? 'British Storyteller (Male)' : 'British Storyteller (Female)',
    })),
    workbook_stages: l.narrative_blocks.map((b, i) => ({
      stage: i + 1,
      title: b.title,
      question: b.stage_question,
      questionHeading: b.title,
    })),
    causal_domino_spine: {
      stages: l.narrative_blocks.map((b, i) => ({
        stage: i + 1,
        title: b.title,
        question: b.stage_question,
      })),
    },
    teacher_notes: {
      primer: LESSON_PRIMERS[l.num],
      delivery_plan: '40-minute KS1 Lesson (4m Look & Remember · 9m Carpet Story · 3m Transition · 19m Practical/Drama + Glue-In · 5m Oral Plenary)',
      reassurance_script: TEACHER_QUICK_CARD.reassurance_script,
      learning_outcome: oakMeta.learning_outcome,
      key_learning_points: oakMeta.key_learning_points,
      common_misconception: oakMeta.common_misconception,
      teacher_tip: oakMeta.teacher_tip,
      objectives: [
        {
          objective: l.enquiryQuestion,
          primer: LESSON_PRIMERS[l.num],
          question: l.ks1_pack.turn_and_tell[0],
        },
      ],
    },
    tasks: [],
    ks1_pack: {
      ...l.ks1_pack,
      learning_outcome: oakMeta.learning_outcome,
      key_learning_points: oakMeta.key_learning_points,
      common_misconception: oakMeta.common_misconception,
      teacher_tip: oakMeta.teacher_tip,
      carpet_slides: carpetSlides,
      teacher_quick_card: TEACHER_QUICK_CARD,
    },
  };
});

const TIMELINE = [
  { date: '1666 (Before)', label: 'Wooden London', detail: 'Narrow timber lanes & houses built on Old London Bridge.', lesson: 1, image: ensureAsset('hollar_old_st_pauls_detail.jpg') },
  { date: 'Sun 2 Sept 1666', label: 'Pudding Lane Spark', detail: 'Fire starts after midnight in Thomas Farriner’s bakery.', lesson: 2, image: ensureAsset('bakery_oven_historical.jpg') },
  { date: 'Sun 2 Sept (3am)', label: 'Pepys Writes', detail: 'Samuel Pepys wakes up and writes in his secret shorthand diary.', lesson: 3, image: ensureAsset('samuel_pepys_portrait_1666.jpg') },
  { date: 'Mon 3 Sept 1666', label: 'Boats on the Thames', detail: 'Strong wind spreads flames; families escape safely by boat.', lesson: 3, image: ensureAsset('cover_great_fire_london.jpg') },
  { date: 'Tue 4 Sept 1666', label: 'Old St Paul’s & Firebreaks', detail: 'Old St Paul’s burns; King Charles II orders wide firebreaks.', lesson: 4, image: ensureAsset('hollar_burning_old_st_pauls_ycba.jpg') },
  { date: 'Wed 5 Sept 1666', label: 'Wind Drops!', detail: 'The east wind stops and the big flames are nearly out.', lesson: 4, image: ensureAsset('hollar_map_london_gutted_1666.jpg') },
  { date: '1667–1710', label: 'Brick City & New St Paul’s', detail: 'Brick and stone rules begin; Wren builds new St Paul’s Cathedral.', lesson: 5, image: ensureAsset('st_pauls_cathedral_modern.jpg') },
  { date: 'Today', label: 'Monument & 999 Safety', detail: 'The Monument, Pudding Lane plaque, smoke alarms & red fire engines!', lesson: 6, image: ensureAsset('monument_great_fire_london.jpg') },
];

const unitData = {
  id: UNIT_ID,
  title: 'KS1: The Great Fire of London (1666)',
  shortTitle: 'Great Fire of London',
  yearGroup: 'Year 2 (Ages 6–7)',
  year_group: 'Year 2',
  phase: 'KS1',
  keyStage: 'KS1',
  key_stage: 'KS1',
  category: 'KS1 Primary History',
  edition: '2026.1-pilot',
  is_ks1: true,
  is_ks2: false,
  is_ks3: false,
  isGCSE: false,
  period: 'September 1666',
  homepage_background: ensureAsset('cover_great_fire_london.jpg'),
  cover_image: ensureAsset('cover_great_fire_london.jpg'),
  cover_image_position: 'center 50%',
  cover_caption: 'The Great Fire of London painted shortly after 1666 — Tower of London, Old London Bridge, and families safely fleeing in boats on the River Thames.',
  enquiry: 'Why did a tiny bakery fire burn down so much of London — and how did London change after?',
  enquiry_question: 'Why did a tiny bakery fire burn down so much of London — and how did London change after?',
  workbooks: {
    carpet_slides_pdf: `/pdfs/${UNIT_ID}/${UNIT_ID}_carpet_slides.pdf`,
    carpet_slides_pptx: `/pdfs/${UNIT_ID}/${UNIT_ID}_carpet_slides.pptx`,
    table_cards_pdf: `/pdfs/${UNIT_ID}/${UNIT_ID}_table_cards.pdf`,
    floorbook_topic_pack_pdf: `/pdfs/${UNIT_ID}/${UNIT_ID}_floorbook_topic_pack.pdf`,
    ko_working_wall_pdf: `/pdfs/${UNIT_ID}/${UNIT_ID}_ko_and_working_wall.pdf`,
    teacher_quick_card_pdf: `/pdfs/${UNIT_ID}/${UNIT_ID}_teacher_quick_card.pdf`,
    storybook_pdf: `/pdfs/${UNIT_ID}/${UNIT_ID}_storybook.pdf`,
  },
  ks1_teacher_quick_card: TEACHER_QUICK_CARD,
  lessons: enrichedLessons,
  key_individuals: KEY_INDIVIDUALS,
  guided_reading: [],
  glossary: CORE_VOCAB,
};

// Write canonical JSON & unit data.js mirrors
for (const outPath of [
  path.join(ROOT, 'data', `${UNIT_ID}.json`),
  path.join(ROOT, 'public', 'data', `${UNIT_ID}.json`),
]) {
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(unitData, null, 2) + '\n', 'utf8');
}

const dataJsContent = `window.${UNIT_ID}_data = ${JSON.stringify(unitData, null, 2)};\nif (typeof window !== 'undefined') { window.db = window.db || {}; window.db['${UNIT_ID}'] = { data: window.${UNIT_ID}_data }; }\n`;
for (const jsPath of [
  path.join(ROOT, 'units', UNIT_ID, 'data.js'),
  path.join(ROOT, 'public', 'units', UNIT_ID, 'data.js'),
]) {
  fs.mkdirSync(path.dirname(jsPath), { recursive: true });
  fs.writeFileSync(jsPath, dataJsContent, 'utf8');
}

// Teacher guidance sidecar
fs.mkdirSync(path.join(ROOT, 'data', 'teacher_guidance'), { recursive: true });
fs.writeFileSync(
  path.join(ROOT, 'data', 'teacher_guidance', `${UNIT_ID}.json`),
  JSON.stringify({ unit_id: UNIT_ID, ...TEACHER_QUICK_CARD }, null, 2) + '\n',
  'utf8',
);

// Glossary sidecar
fs.mkdirSync(path.join(ROOT, 'data', 'glossary'), { recursive: true });
fs.writeFileSync(
  path.join(ROOT, 'data', 'glossary', `${UNIT_ID}.json`),
  JSON.stringify(CORE_VOCAB.map(({ term, phonetic, definition, syllables }) => ({ term, pronunciation: phonetic, syllables, definition })), null, 2) + '\n',
  'utf8',
);

// Timeline sidecars
for (const tlPath of [
  path.join(ROOT, 'data', 'timelines', `${UNIT_ID}.json`),
  path.join(ROOT, 'public', 'data', 'timelines', `${UNIT_ID}.json`),
]) {
  fs.mkdirSync(path.dirname(tlPath), { recursive: true });
  fs.writeFileSync(tlPath, JSON.stringify({ unit_id: UNIT_ID, title: 'The Great Fire of London (1666) Story Timeline', milestones: TIMELINE }, null, 2) + '\n', 'utf8');
}

// Merge into scripts/master_rights_database.json (preserving ALL existing units untouched!)
const rightsPath = path.join(ROOT, 'scripts', 'master_rights_database.json');
const rightsDb = JSON.parse(fs.readFileSync(rightsPath, 'utf8'));
rightsDb.units = rightsDb.units || {};
const unitSources = verifiedAssets.assets.map((a, idx) => ({
  lesson_num: idx < 3 ? 0 : Math.min(6, Math.floor((idx - 2) / 3) + 1),
  lesson_title: 'KS1 Pilot: The Great Fire of London (1666)',
  source_id: `Plate ${idx + 1}`,
  artifact_title: a.source_title || a.wikimedia_title || a.file,
  date: a.verified_era || a.date || 'Verified 2026',
  creator: a.creator || 'Unknown creator',
  repository: a.repository || 'Wikimedia Commons',
  accession_id: a.wikimedia_title || a.file,
  rights_status: `${a.license} (Commercial Use Permitted)`,
  commercial_use_permitted: true,
  source_url: a.source_url || 'https://historystep.co.uk',
  asset_path: a.asset_path,
  verified_visual_notes: a.verified_visual_notes || '',
}));
rightsDb.units[UNIT_ID] = {
  unit_id: UNIT_ID,
  unit_title: 'KS1: The Great Fire of London (1666)',
  key_stage: 'Key Stage 1',
  exam_board: 'UK National Curriculum Key Stage 1 Primary History',
  total_lessons: 6,
  total_sources: unitSources.length,
  sources: unitSources,
};
if (typeof rightsDb.total_sources === 'number') {
  rightsDb.total_sources = Object.values(rightsDb.units).reduce(
    (acc, u) => acc + (Array.isArray(u.sources) ? u.sources.length : 0),
    0,
  );
}
rightsDb.last_audit = new Date().toISOString().slice(0, 10);
fs.writeFileSync(rightsPath, JSON.stringify(rightsDb, null, 2) + '\n', 'utf8');

console.log(`✅ Built ${UNIT_ID}: 6 lessons, 24 story beats, 12 distinct clues, 36 quiz items, ${unitSources.length} verified rights entries!`);
console.log(`✅ Updated master_rights_database.json (total_sources=${rightsDb.total_sources})`);
