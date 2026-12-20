/**
 * Cambridge OCR GCSE (9–1) Ancient History (J198) — Unseen Extra Mock Question Bank.
 *
 * Original "Hub Exam-Style Practice" questions (no OCR past-paper wording) for:
 *   - ocr_persian_empire       (J198/01 Section A, Period Study)  : 6m Outline, 10m/15m Unseen Passage, 20m(+5 SPaG) Essay
 *   - ocr_foundations_of_rome  (J198/02 Section A, Period Study)  : same tariffs, Q5* must span at least two eras
 *   - ocr_alexander            (J198/01 Section D, Depth Study)   : 5m Learn, 5m Accuracy, 10m Explain, 20m Set-Source Essay
 *   - ocr_cleopatra            (J198/02 Section C, Depth Study)   : same tariffs
 *
 * Every passage is a plain-English rendering of the cited ancient text. Every question has a
 * 3-level `model_tiers` ladder (last key = full-mark model, which the renderers open by default).
 * Lazy-loaded (dynamic import) so it never sits in the main bundle.
 */

const UNIT_META = {
  ocr_persian_empire: {
    abbr: 'pers',
    paper: 'J198/01 Section A (Period Study)',
    mockId: 'ocr_persian_empire_mock_1_paper',
    mockUrl: '/pdfs/mocks/ocr_persian_empire/ocr_persian_empire_mock_1_paper.pdf',
    pdfUrl: '/pdfs/mocks/ocr_persian_empire/ocr_persian_empire_mock_1_paper.pdf',
  },
  ocr_foundations_of_rome: {
    abbr: 'rome',
    paper: 'J198/02 Section A (Period Study)',
    mockId: 'ocr_foundations_of_rome_mock_1_paper',
    mockUrl: '/pdfs/mocks/ocr_foundations_of_rome/ocr_foundations_of_rome_mock_1_paper.pdf',
    pdfUrl: '/pdfs/mocks/ocr_foundations_of_rome/ocr_foundations_of_rome_mock_1_paper.pdf',
  },
  ocr_alexander: {
    abbr: 'alex',
    paper: 'J198/01 Section D (Depth Study)',
    mockId: 'ocr_alexander_mock_1_paper',
    mockUrl: '/pdfs/mocks/ocr_alexander/ocr_alexander_mock_1_paper.pdf',
    pdfUrl: '/pdfs/mocks/ocr_alexander/ocr_alexander_mock_1_paper.pdf',
  },
  ocr_cleopatra: {
    abbr: 'cleo',
    paper: 'J198/02 Section C (Depth Study)',
    mockId: 'ocr_cleopatra_mock_1_paper',
    mockUrl: '/pdfs/mocks/ocr_cleopatra/ocr_cleopatra_mock_1_paper.pdf',
    pdfUrl: '/pdfs/mocks/ocr_cleopatra/ocr_cleopatra_mock_1_paper.pdf',
  },
};

const TYPE_LABELS = {
  ocr_outline_6: 'Q2 Outline (6m)',
  ocr_passage_10: 'Q3 Unseen Passage (10m)',
  ocr_passage_15: 'Q4 Unseen Passage + Concept (15m)',
  ocr_period_essay_20: 'Q5* Essay (20m + 5 SPaG)',
  ocr_source_learn_5: 'What Can We Learn? (5m)',
  ocr_source_accuracy_5: 'How Accurate? (5m)',
  ocr_depth_explain_10: 'Explain (10m)',
  ocr_depth_essay_20: 'Set-Source Essay (20m)',
};

const TARGET_MINS = { 5: 6, 6: 8, 10: 12, 15: 18, 20: 25 };

function lessonKey(n) {
  return `lesson_${Math.ceil(n / 3)}_${((n - 1) % 3) + 1}`;
}

function buildTiers(marks, lo, mid, top, why) {
  const loScore = Math.max(1, Math.round(marks * 0.3));
  const midScore = Math.max(2, Math.round(marks * 0.6));
  return {
    tier_low: {
      title: `Low Band (~${loScore}/${marks})`,
      score: `${loScore} / ${marks} Marks`,
      level: 'Low Level (Assertion / Narrative)',
      text: lo,
      verdict:
        'Mostly general statements. Few exact names, dates BC or quotations, so the answer stays in the lower levels.',
    },
    tier_mid: {
      title: `Secure Band (~${midScore}/${marks})`,
      score: `${midScore} / ${marks} Marks`,
      level: 'Middle Level (Accurate but Uneven)',
      text: mid,
      verdict:
        'Accurate and on topic, with some detail. The explanation is uneven and there is no sustained judgement yet.',
    },
    tier_top: {
      title: `Full Marks (${marks}/${marks}) ★`,
      score: `${marks} / ${marks} Marks`,
      level: 'Top Level (Hub Benchmark)',
      badge: 'Hub Benchmark',
      text: top,
      verdict: why,
    },
  };
}

/**
 * o = { n: lesson number 1–12, code, type, marks, text, passage?: {title, prov, text}, tiers: [lo, mid, top, why] }
 */
function mk(unitId, o) {
  const meta = UNIT_META[unitId];
  const [lo, mid, top, why] = o.tiers;
  const passage = o.passage || null;
  return {
    id: `${meta.abbr}_l${o.n}_unseen_${o.code.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
    mockId: meta.mockId,
    qCode: o.code,
    mockTitle: 'Hub OCR-Style Unseen Practice Station',
    paperCode: meta.paper,
    type: o.type,
    typeLabel: TYPE_LABELS[o.type],
    marks: o.marks,
    targetMins: TARGET_MINS[o.marks] || 10,
    questionText: o.text,
    stimulus: passage
      ? [
          {
            title: passage.title,
            content: `<em>${passage.prov}</em><br>“${passage.text}”`,
          },
        ]
      : [],
    sourceExtract: passage ? passage.text : '',
    modelAnswer: top,
    model_tiers: buildTiers(o.marks, lo, mid, top, why),
    pdfUrl: meta.pdfUrl,
    mockUrl: meta.mockUrl,
  };
}

function bank(unitId, items) {
  const out = {};
  for (const o of items) {
    const key = lessonKey(o.n);
    (out[key] = out[key] || []).push(mk(unitId, o));
  }
  return out;
}

const q = (s) => `<mark class="ocr-quote-green">“${s}”</mark>`;

// ============================================================================
// 1. THE PERSIAN EMPIRE, 559–465 BC (J198/01 Section A — Period Study)
// ============================================================================
const PERSIA = bank('ocr_persian_empire', [
  {
    n: 1,
    code: 'Q2',
    type: 'ocr_outline_6',
    marks: 6,
    text: 'Outline the main events of Cyrus’ conquest of Lydia (c. 547–546 BC). [6 marks]',
    tiers: [
      `Cyrus fought a war against Lydia and he won. Croesus was the king of Lydia and he lost his kingdom. Cyrus took the city of Sardis.`,
      `Croesus crossed the River Halys and fought Cyrus at Pteria. Later there was a battle outside Sardis where Cyrus used camels. Then Sardis was captured and Lydia was conquered.`,
      `The war began in about 547 BC when King Croesus of Lydia crossed the River Halys. The Delphic Oracle had told him he would destroy a great empire. He fought Cyrus at Pteria, but neither side clearly won. Croesus then went back to Sardis. Cyrus followed quickly and beat the Lydian cavalry at Thymbra, where his baggage camels frightened the enemy horses. Cyrus then besieged Sardis. The city fell after about fourteen days, in c. 546 BC, and Lydia became part of the Persian Empire.`,
      'Three or more developed events in the right order (Halys crossing, Pteria, Thymbra camels, fall of Sardis), each with a name, place or date. All six marks are AO1 knowledge, so no judgement is needed.',
    ],
  },
  {
    n: 2,
    code: 'Q3',
    type: 'ocr_passage_10',
    marks: 10,
    text: 'Using Passage A and your own knowledge, explain how far the fall of Babylon in 539 BC was the result of trickery. [10 marks]',
    passage: {
      title: 'Passage A: Herodotus, The Histories 1.191',
      prov: 'A Greek historian describes how Cyrus captured Babylon (plain-English rendering).',
      text: `Cyrus placed part of his army where the river enters Babylon and part where it leaves. He told his men to go into the city along the river bed as soon as the water was low enough to wade. Then he dug a channel which drained the Euphrates into a marsh, so the stream sank and the old river bed could be crossed. The Persians waded in. The Babylonians say the city was so large that the people at the centre did not know it had been taken until the edges had fallen. It happened to be a festival, and they were dancing and enjoying themselves until they learned the truth too late.`,
    },
    tiers: [
      `Passage A says Cyrus tricked the Babylonians by draining the river. This is why he won. The Babylonians were having a festival so they did not notice.`,
      `Passage A says Cyrus ${q('drained the Euphrates into a marsh')} so his men could wade into Babylon, which is a clever trick. However, the Babylonian records say the Persians beat Nabonidus at Opis first, so the trick was only part of the reason Babylon fell.`,
      `Passage A suggests trickery was decisive: Cyrus ${q('drained the Euphrates into a marsh')} and the people were ${q('dancing and enjoying themselves')} while the city fell. This fits a Greek taste for clever stories, and no Babylonian source mentions a river diversion. The Nabonidus Chronicle gives a different picture. Cyrus defeated Nabonidus’ army at Opis on the Tigris, Sippar surrendered, and the general Ugbaru entered Babylon on 12 October 539 BC without a battle. Many Babylonians also disliked Nabonidus because he had neglected the god Marduk’s festival. So trickery may have played a small part, but military victory and Babylonian disloyalty explain the fall more fully.`,
      'Full marks: two quotations from Passage A tested against accurate own knowledge (Opis, Ugbaru, the Chronicle, Marduk’s priests), ending in a clear judgement. No author evaluation is needed on Q3.',
    ],
  },
  {
    n: 3,
    code: 'Q4',
    type: 'ocr_passage_15',
    marks: 15,
    text: 'Using Passage A and your own knowledge, explain how far Cyrus built his empire through restraint rather than display. [15 marks]',
    passage: {
      title: 'Passage A: The Cyrus Cylinder (lines 20–36) & Pasargadae Palace Reliefs',
      prov: 'Royal Persian foundation inscription from Babylon alongside Cyrus’ own garden capital at Pasargadae (plain-English rendering).',
      text: `I am Cyrus, king of the world, great king, mighty king, king of Babylon, king of the four quarters. My vast troops walked in peace through Babylon; I did not permit any to frighten the people of Sumer and Akkad. I returned to their sacred cities the gods which had dwelt there, and gathered all their inhabitants and restored them to their dwellings. At Pasargadae, winged guardian reliefs carried the message: ‘I am Cyrus the King, an Achaemenid.’`,
    },
    tiers: [
      `Passage A says Cyrus let people walk in peace in Babylon and returned their gods. This shows he showed restraint. He also called himself king of the world.`,
      `Passage A shows restraint because Cyrus says he ${q('did not permit any to frighten')} Babylon and returned local gods. However, he also displays imperial power, calling himself ${q('king of the world')} at Pasargadae. Cyrus also used force at Opis and Sardis.`,
      `Passage A strongly illustrates calculated restraint: Cyrus insists ${q('my vast troops walked in peace')} and records that he ${q('returned to their sacred cities the gods')}, winning local loyalty without permanent garrisons—backed up by Ezra 1’s account of freeing Jewish exiles. Yet Passage A also relies on grand imperial display, declaring himself ${q('great king, mighty king, king of the four quarters')} alongside monumental Pasargadae reliefs and palaces built by Ionian, Lydian, and Babylonian craftsmen. Nor was restraint gentle: Cyrus first crushed Croesus at Sardis and routed Nabonidus at Opis, recorded in the Nabonidus Chronicle, before sparing fallen cities. Overall, restraint succeeded precisely because military victory and royal grandeur stood firmly behind it.`,
      'Full marks: Passage A quoted for both sides (restraint and display), extended with precise own knowledge (Marduk, Cylinder, Opis, Sardis, Pasargadae), and a balanced judgement on the concept of restraint.',
    ],
  },
  {
    n: 4,
    code: 'Q5*',
    type: 'ocr_period_essay_20',
    marks: 20,
    text: '‘Cambyses conquered Egypt because Egypt was weak, not because Persia was strong.’ How far do you agree? [20 marks + 5 SPaG]',
    tiers: [
      `Egypt was weak so Cambyses won. Persia was also strong because it had a big army. Cambyses won at Pelusium and took Egypt. I think Egypt was weak and Persia was strong.`,
      `Egypt was weak because the old pharaoh Amasis died in 526 BC and his son Psammetichus III had little time to prepare. Phanes, a Greek officer, also went over to the Persians. But Persia was strong too, because Cambyses built a fleet and got water across the desert from the Arabs. Both reasons mattered.`,
      `Egypt did have weaknesses. Amasis died in 526 BC, so his son Psammetichus III had only a few months to prepare. Phanes of Halicarnassus, a senior Greek officer, went over to Cambyses and gave him advice. Herodotus says the Greek and Carian mercenaries killed Phanes’ sons in revenge before Pelusium. Egypt also lost the support of the Greek island of Samos, whose ships joined Persia. However, Persian strength was equally important. Cambyses spent several years planning. He made the Phoenician cities and Cyprus give him a navy for the first time. He also made a deal with the Arabs, who supplied water for the crossing of the Sinai desert. With these steps he defeated the Egyptians at Pelusium in 525 BC and took Memphis soon afterwards. Weakness opened the door, but careful Persian preparation walked through it. Egypt’s problems made the conquest easier, yet they would not have caused defeat without a strong, well-organised invader. I therefore disagree with the statement, though only a little.`,
      'Full marks: balanced arguments for each side with exact detail (Amasis’ death, Phanes, Samos, Phoenician fleet, Arab water supply, Pelusium) and a sustained, clearly supported judgement. SPaG: accurate spelling of Psammetichus, Phanes, Pelusium and Memphis.',
    ],
  },
  {
    n: 5,
    code: 'Q3',
    type: 'ocr_passage_10',
    marks: 10,
    text: 'Using Passage A and your own knowledge, explain how far Cambyses respected Egyptian religion. [10 marks]',
    passage: {
      title: 'Passage A: Statue of Udjahorresnet (Vatican Museums)',
      prov: 'An Egyptian official of Sais describes Cambyses’ arrival (plain-English rendering).',
      text: `The Great Chief of all foreign lands, Cambyses, came to Egypt, and the foreigners of every foreign land were with him. When he had taken this land, they settled there, and he was made great ruler of Egypt. His Majesty made me chief physician and had me live beside him as companion. I made a petition to the king about the foreigners who were living in the temple of Neith. I asked that they be driven out, so that the temple of Neith could be restored to all its former glory. His Majesty commanded that all the foreigners in the temple of Neith should be driven out.`,
    },
    tiers: [
      `Passage A says Cambyses respected Egyptian religion because he got rid of the foreigners in the temple. He was a good king for Egypt. He was also a pharaoh.`,
      `Passage A says Cambyses ${q('commanded that all the foreigners in the temple of Neith should be driven out')}, which shows respect for an Egyptian goddess. Cambyses also took the title of pharaoh. But Herodotus says he stabbed the Apis bull, which would be disrespectful.`,
      `Passage A shows respect: at Udjahorresnet’s request Cambyses ${q('commanded that all the foreigners in the temple of Neith should be driven out')} so the temple could be ${q('restored to all its former glory')}. Other evidence agrees. Cambyses took Egyptian royal titles, including Mesuti-Re, meaning “Offspring of Re”, and a sarcophagus in the Serapeum shows an Apis bull was properly buried in his reign, in 524 BC. Against this, Herodotus says Cambyses stabbed the Apis bull and mocked Egyptian gods, but he probably wrote this using stories from priests who were angry about Cambyses cutting temple income. Overall Cambyses mostly respected Egyptian religion where it helped him keep order.`,
      'Full marks: quotations from Passage A cross-checked against own knowledge (Mesuti-Re, Serapeum Apis burial, Herodotus’ hostile story, cut temple revenue) and a clear judgement. Zero marks are awarded for source-provenance evaluation on Period Study Q3/Q4—focus purely on testing Passage A details against historical context.',
    ],
  },
  {
    n: 6,
    code: 'Q4',
    type: 'ocr_passage_15',
    marks: 15,
    text: 'Using Passage A and your own knowledge, explain why the Persian Empire faced a crisis in 522 BC. [15 marks]',
    passage: {
      title: 'Passage A: The Bisitun Inscription of Darius I, §§10–11',
      prov: 'A trilingual royal inscription cut into a cliff in Iran (plain-English rendering).',
      text: `Cambyses killed his brother Bardiya, but the people did not know that Bardiya had been killed. Afterwards Cambyses went to Egypt. When Cambyses had gone to Egypt, the people became hostile, and the Lie became great in the land, in Persia and in Media and in the other provinces. Then a Magian named Gaumata rose up. He lied to the people, saying: ‘I am Bardiya, son of Cyrus, brother of Cambyses.’ Then all the people rebelled against Cambyses and went over to him.`,
    },
    tiers: [
      `Passage A says Cambyses killed Bardiya and then went to Egypt. A man called Gaumata pretended to be Bardiya and the people rebelled. This caused a crisis in 522 BC.`,
      `The crisis began because Cambyses had secretly killed his brother Bardiya. Passage A says Gaumata claimed ${q('I am Bardiya')} and ${q('all the people rebelled')}. Cambyses was also far away in Egypt and he died in 522 BC, so nobody was in charge.`,
      `Passage A gives the main causes. The first was secrecy: Cambyses had killed Bardiya, ${q('but the people did not know')}, so a false claimant could succeed. The second was absence. Cambyses ${q('went to Egypt')} and stayed there for years, so provinces ${q('became hostile')} and the court was left open to a plot. Gaumata then said ${q('I am Bardiya, son of Cyrus')}, and he used the popular name of Cyrus’ family. He also cancelled taxes and army service for three years, which won support. The crisis became deadly when Cambyses died in the summer of 522 BC, leaving no adult son. Darius, helped by six other nobles, killed Gaumata in September and then fought the revolts of nine provinces, including Babylon and Media. Passage A is Darius’ own version, but it still shows a crisis caused by a secret murder, an absent king and a lack of an heir.`,
      'Full marks: at least two causes taken from Passage A with quotations (secret killing, absence in Egypt, false Bardiya) and extended with own knowledge (tax relief, Cambyses’ death, no heir, nine revolts), with the causes linked together.',
    ],
  },
  {
    n: 7,
    code: 'Q2',
    type: 'ocr_outline_6',
    marks: 6,
    text: 'Outline the main ways in which Darius organised the government of the Persian Empire. [6 marks]',
    tiers: [
      `Darius divided the empire into parts and put people in charge of them. People had to pay tax to the king. He also built roads so the messages could go quickly.`,
      `Darius split the empire into provinces called satrapies. Each one had a satrap who collected tribute for the king. He built the Royal Road from Susa to Sardis, and he introduced gold coins called darics.`,
      `Darius divided the empire into about twenty provinces called satrapies. Each was ruled by a satrap, who collected a fixed amount of tribute and raised troops. The king checked on them through officials called the “King’s Eye” and the “King’s Ear”. Darius improved communications with the Royal Road, which ran about 1,600 miles from Susa to Sardis and had relay stations for royal messengers. He also introduced a standard gold coin, the daric, which made tax collection simpler. Together these steps made the empire easier to control.`,
      'Three developed features with detail: satrapies and tribute, Royal Road or messengers, coinage or royal inspectors. All six marks are AO1, so no judgement is needed.',
    ],
  },
  {
    n: 8,
    code: 'Q3',
    type: 'ocr_passage_10',
    marks: 10,
    text: 'Using Passage A and your own knowledge, explain how far Persian relations with Athens and the Ionian Revolt led Darius to attack Greece. [10 marks]',
    passage: {
      title: 'Passage A: Herodotus, The Histories 5.105',
      prov: 'A Greek historian describes Darius’ reaction to the burning of Sardis in 498 BC (plain-English rendering).',
      text: `When Darius heard about the burning of Sardis, he asked who the Athenians were. When he was told, he called for his bow, put an arrow on the string and shot it up into the sky. As he shot, he said: ‘O Zeus, grant that I may punish the Athenians.’ Then he told one of his servants to say to him three times whenever dinner was served: ‘Master, remember the Athenians.’`,
    },
    tiers: [
      `Passage A says Darius wanted revenge on the Athenians because Sardis was burned. He shot an arrow and told a servant to remind him. So revenge was the reason he attacked Greece.`,
      `Passage A shows Darius wanted revenge: he prayed ${q('grant that I may punish the Athenians')}. Athens had sent twenty ships to help the Ionian Revolt. But Darius also wanted to make his empire bigger, so revenge was not the only reason.`,
      `Passage A suggests revenge was a strong motive. Darius prayed ${q('grant that I may punish the Athenians')} and had a servant say ${q('Master, remember the Athenians')} at every dinner. This fits events: in 498 BC twenty Athenian and five Eretrian ships helped burn lower Sardis, including a temple of Cybele. That was a serious insult to a Great King. However, Passage A is a story told by Greeks and cannot show what Darius really said, and revenge was not the only reason. Persia had already moved into Thrace and Macedon, and Mardonius’ expedition in 492 BC aimed to extend the empire. Darius also sent heralds to ask for earth and water in 491 BC. Revenge gave Darius a reason to attack Athens and Eretria, but imperial ambition made Greece a likely target anyway.`,
      'Full marks: two quotations from Passage A tested against own knowledge (twenty ships, Sardis, Mardonius, earth and water) and a balanced judgement between revenge and imperial expansion.',
    ],
  },
  {
    n: 9,
    code: 'Q5*',
    type: 'ocr_period_essay_20',
    marks: 20,
    text: '‘The Battle of Marathon (490 BC) was only a minor setback for Persia.’ How far do you agree? [20 marks + 5 SPaG]',
    tiers: [
      `Marathon was a defeat for Persia because the Greeks won. But Persia was very big so it did not matter much. Darius was angry. The Persians went back to Asia.`,
      `Marathon was a minor setback because Persia only lost about 6,400 men from a huge empire, while Athens lost 192. Darius soon planned a bigger invasion. But the defeat did matter because the Athenians gained confidence and Persia failed to punish them.`,
      `In some ways Marathon was a minor setback. Herodotus says about 6,400 Persians died against 192 Athenians, but this was a small loss for an empire that could raise armies from many provinces. The expedition had already achieved some aims: Datis and Artaphernes captured Naxos, took the Cyclades and destroyed Eretria, and deported its people to Persia. Darius began preparing a larger force, and only a revolt in Egypt in 486 BC and his death that same year delayed it. However, Marathon mattered more than this suggests. It was the first time a Greek army had beaten a Persian force in open battle, which made hoplites feel stronger and strengthened Athens’ confidence. Athens was not punished, which left the original purpose of the campaign unfinished and damaged the reputation of the king. It also helped Miltiades’ supporters, and Themistocles later used Athens’ confidence to build a fleet. On balance, Marathon was a small military loss but a significant political and psychological setback, so I agree only in part.`,
      'Full marks: both sides argued with specific facts (casualty figures, Naxos, Cyclades, Eretria, Egypt revolt, Athenian confidence) and a sustained judgement. SPaG: Datis, Artaphernes, Miltiades, Themistocles, Eretria.',
    ],
  },
  {
    n: 10,
    code: 'Q4',
    type: 'ocr_passage_15',
    marks: 15,
    text: 'Using Passage A and your own knowledge, explain how far Xerxes’ invasion of Greece was well prepared. [15 marks]',
    passage: {
      title: 'Passage A: Herodotus, The Histories 7.20',
      prov: 'A Greek historian describes the preparations for the invasion of 480 BC (plain-English rendering).',
      text: `For four years after the conquest of Egypt, Xerxes gathered his army and everything it needed. In the course of the fifth year he set out on his march with a great host. Of all the expeditions we know, this was by far the largest. No other force can be compared with it. Xerxes led the whole of Asia against Greece.`,
    },
    tiers: [
      `Passage A says Xerxes spent four years getting ready, so it was well prepared. The army was the biggest ever. He took all of Asia. But he lost in the end.`,
      `Passage A says Xerxes spent ${q('four years')} gathering his army and calls it ${q('by far the largest')} expedition. He also dug a canal at Mount Athos and built bridges over the Hellespont. However, the Greeks still won, so some things went wrong.`,
      `Passage A suggests very careful preparation: Xerxes spent ${q('four years')} gathering ${q('everything it needed')} and led ${q('the whole of Asia')}. Other evidence agrees. Engineers dug a canal through the Mount Athos peninsula over about three years, so ships avoided a dangerous coast. Two bridges of boats were built across the Hellespont, and food stores were set up along the route through Thrace. Xerxes also crushed revolts in Egypt in 485 BC and Babylon in 484 BC before he left, which made his rear safe. Herodotus likely exaggerates numbers, but the effort was real. Yet the plan had weaknesses. A huge army was hard to feed, storms wrecked part of the fleet off Magnesia, and the narrow waters at Salamis cancelled out Persian numbers. Xerxes’ preparation for moving a large force was excellent, but it did not cover how to fight a decisive sea battle in narrow water. The invasion was well prepared, but not well enough.`,
      'Full marks: Passage A quoted twice and extended with exact own knowledge (Athos canal, Hellespont bridges, depots, crushed revolts, Magnesia storm, Salamis), then a balanced judgement on “how far”.',
    ],
  },
  {
    n: 11,
    code: 'Q3',
    type: 'ocr_passage_10',
    marks: 10,
    text: 'Using Passage A and your own knowledge, explain how far the Greek defence at Thermopylae delayed the Persian advance in 480 BC. [10 marks]',
    passage: {
      title: 'Passage A: Herodotus, The Histories 7.226',
      prov: 'A Greek historian describes the Spartans on the day of the final battle at Thermopylae (plain-English rendering).',
      text: `Before the fighting, a man from Trachis said that there were so many Persians that when they shot their arrows the sun was hidden by the cloud of arrows. Dienekes, the Spartan, was not frightened. He said: ‘Our friend from Trachis brings good news. If the Medes hide the sun, we shall fight them in the shade.’`,
    },
    tiers: [
      `Passage A shows the Spartans were brave and not afraid of the Persians. They fought in the shade. They fought at Thermopylae and this slowed Xerxes down.`,
      `Passage A shows the Spartan ${q('was not frightened')} by the Persian numbers. The pass at Thermopylae was narrow, so Xerxes could not use his large army properly and the Greeks held it for three days. But in the end the Persians went through.`,
      `Passage A shows Spartan courage, with Dienekes joking that ${q('we shall fight them in the shade')}, but courage was only part of the delay. The narrow pass, only about fifteen metres wide in places, meant Persian numbers counted for little, and Greek hoplites in heavy bronze armour held it for three days in August 480 BC. The Persians lost many men, including the elite Immortals. Leonidas stayed with 300 Spartans, 700 Thespians and 400 Thebans after sending the rest away. Delay was limited, however. A local man, Ephialtes, showed the Persians a mountain path, and the Persians moved on to burn Athens. Even so, three days gave Athens time to leave Attica and gave the Greek fleet time to fight at Artemisium. So the delay was short, but it was valuable.`,
      'Full marks: quotations from Passage A tested against own knowledge (narrow pass, three days, Ephialtes, Athens evacuated, Artemisium) and a clear, balanced judgement.',
    ],
  },
  {
    n: 12,
    code: 'Q5*',
    type: 'ocr_period_essay_20',
    marks: 20,
    text: '‘Xerxes failed to conquer Greece mainly because of the Greek victory at Salamis.’ How far do you agree? [20 marks + 5 SPaG]',
    tiers: [
      `Salamis was a big battle and the Greeks won it so Xerxes lost. He went home after that. There was also a battle at Plataea. Salamis was the main reason.`,
      `The Greeks won at Salamis in September 480 BC and Xerxes went back to Asia. This left Mardonius with less support. However, the Persians were also beaten by the Greeks at Plataea in 479 BC, and they had problems feeding a big army.`,
      `Salamis was very important. In September 480 BC Themistocles tricked Xerxes into attacking in the narrow straits, where Persian ships crowded together and the heavier Greek ships rammed them. After this Xerxes went back to Asia, fearing the Hellespont bridges might be cut, and the Persian army lost its sea support. However, Salamis alone did not end the invasion. Mardonius stayed with a large army, and it took the victory at Plataea in 479 BC, led by the Spartan Pausanias, to remove the threat on land. The Greek navy also won at Mycale the same year, which sparked revolts in Ionia. The size of the army was another weakness, because supplying so many men in Greece was hard and storms had already cost the Persians ships at Magnesia. Thermopylae and Artemisium had also slowed Xerxes. Greek unity under the Hellenic League, though shaky, helped too. Salamis was the turning point that caused Xerxes to leave, but it was one of several linked reasons, so I only partly agree.`,
      'Full marks: Salamis weighed against Plataea, Mycale, logistics, Magnesia and Greek unity, with exact detail (Themistocles, Pausanias, Mardonius) and a sustained judgement. SPaG: Themistocles, Mardonius, Pausanias, Hellespont.',
    ],
  },
]);

// ============================================================================
// 2. THE FOUNDATIONS OF ROME, 753–440 BC (J198/02 Section A — Longer Period Study)
//    Every Q5* below deliberately spans at least TWO eras (Kings → Republic).
// ============================================================================
const ROME = bank('ocr_foundations_of_rome', [
  {
    n: 1,
    code: 'Q2',
    type: 'ocr_outline_6',
    marks: 6,
    text: 'Outline the main events in the legend of how Romulus founded Rome. [6 marks]',
    tiers: [
      `Romulus and Remus were twins. They were looked after by a wolf. Romulus killed Remus and then he built Rome.`,
      `The twins were the grandsons of King Numitor, whose brother Amulius took the throne. The twins were put in the River Tiber, found by a she-wolf and raised by a shepherd. Later they argued and Romulus killed Remus and founded Rome in 753 BC.`,
      `According to Livy, the twins were the sons of Rhea Silvia and the god Mars. Their great-uncle Amulius had taken the throne of Alba Longa from their grandfather Numitor, and he ordered the babies thrown into the River Tiber. A she-wolf found them, and the shepherd Faustulus raised them. When they grew up they killed Amulius and put Numitor back on the throne. They then chose to found a new city. Romulus wanted the Palatine Hill and Remus the Aventine, so they used augury: Remus saw six vultures but Romulus saw twelve. Remus was killed in the quarrel that followed, and Romulus founded Rome, traditionally in 753 BC.`,
      'Three or more developed events in order (Amulius’ plot, she-wolf and Faustulus, return of Numitor, augury, death of Remus, foundation). Six AO1 marks, so no evaluation is needed.',
    ],
  },
  {
    n: 2,
    code: 'Q3',
    type: 'ocr_passage_10',
    marks: 10,
    text: 'Using Passage A and your own knowledge, explain how far early Rome depended on outsiders. [10 marks]',
    passage: {
      title: 'Passage A: Livy, History of Rome 1.8',
      prov: 'A Roman historian, writing about 700 years later, describes Romulus’ first steps as king (plain-English rendering).',
      text: `Romulus chose a hundred men to be his council. He called them ‘fathers’ because of their rank, and their descendants were called patricians. The city was growing, but there were not enough people. So Romulus opened a place of refuge on the slope of the Capitoline Hill, between two groves. A crowd of people from the neighbouring tribes, free and slave alike, and all eager for a new start, ran there. This crowd was the first real strength of the new city.`,
    },
    tiers: [
      `Passage A says Rome needed more people so Romulus opened a refuge. People came from other tribes. So Rome did depend on outsiders for its people.`,
      `Passage A says a ${q('crowd of people from the neighbouring tribes')} came to the refuge, so Rome relied on outsiders to grow. Livy also says Romulus kidnapped Sabine women because Rome had too few women. But Romulus’ own council of a hundred ‘fathers’ shows Rome had its own leaders as well.`,
      `Passage A suggests Rome depended heavily on outsiders: the refuge brought a ${q('crowd of people from the neighbouring tribes')}, which was the ${q('first real strength')} of the city. Livy says the same thing in the story of the Sabine women, whom the Romans seized at the festival of Consus because the city had too few women. That led to war and then to joint rule with the Sabine king, Titus Tatius. However, Rome also relied on its own institutions, such as Romulus’ council of a hundred fathers, from which the Senate came. Archaeology fits a slow mixing of peoples: the huts on the Palatine date to the eighth century BC, and finds in the Forum show a mix of Latin and Sabine burial customs. Livy wrote 700 years later, so the details may be invented. Even so, outsiders clearly mattered, but Rome’s own leaders shaped how they were used.`,
      'Full marks: two quotations from Passage A tested against own knowledge (Sabine women, Titus Tatius, Palatine huts, Forum burials) and a clear judgement. No author evaluation is needed.',
    ],
  },
  {
    n: 3,
    code: 'Q4',
    type: 'ocr_passage_15',
    marks: 15,
    text: 'Using Passage A and your own knowledge, explain how far Numa Pompilius changed Rome. [15 marks]',
    passage: {
      title: 'Passage A: Livy, History of Rome 1.19',
      prov: 'A Roman historian describes the reign of Rome’s second king (plain-English rendering).',
      text: `Numa wished to give the people laws and customs, because Romulus had ruled by force. He saw that the people could not be softened in the middle of wars, so he decided to change their fierce spirit by the practice of peace. He built a temple of Janus at the foot of the Argiletum as a sign of war and peace. When it was open, it showed that the state was at war. When it was shut, it showed that all the neighbouring peoples were at peace. After Numa’s reign it was shut only twice.`,
    },
    tiers: [
      `Passage A says Numa changed Rome from war to peace. He built a temple of Janus. This was a big change because Romulus was always fighting.`,
      `Passage A says Numa wanted to ${q('give the people laws and customs')} after the force of Romulus. He built the temple of Janus as a sign of war and peace. He also set up priests like the Vestal Virgins. This changed Rome from a warlike place to one with religion.`,
      `Passage A shows change from war to peace: Romulus ruled ${q('by force')}, but Numa tried to soften the people by ${q('the practice of peace')}. The temple of Janus was a symbol of that, and Livy says it stayed shut for all of his 43-year reign. Own knowledge shows more change. Numa is said to have set up the pontiffs, the Vestal Virgins, the Salii priests and the calendar of twelve months, and he made Fides, meaning good faith, a sacred idea. These gave Rome religious structure that lasted into the Republic. Yet some of this was probably not due to one man. Livy wrote 700 years later, Numa may not have existed, and Romulus had already set up the Senate and the army. After Numa, Tullus Hostilius went straight back to war and destroyed Alba Longa, so peace did not last. Numa made the biggest change in religion, but less change to Rome’s warlike habits, so I agree only in part.`,
      'Full marks: Passage A quoted for change and limits, extended with own knowledge (pontiffs, Vestals, Salii, calendar, Tullus and Alba Longa), and a clear judgement on how far Rome changed.',
    ],
  },
  {
    n: 4,
    code: 'Q5*',
    type: 'ocr_period_essay_20',
    marks: 20,
    text: '‘The Etruscan kings changed Rome more than the legendary kings did.’ How far do you agree? You must refer to at least two eras of Roman history. [20 marks + 5 SPaG]',
    tiers: [
      `The Etruscan kings built things like the Circus Maximus and the big temple. The legendary kings like Romulus and Numa made the Senate and the religion. I think the Etruscan kings changed Rome more because they built more.`,
      `The Etruscan kings changed Rome by building the Cloaca Maxima, the Circus Maximus and Servius’ wall. Servius also made the census. But Romulus set up the Senate and Numa set up religion, and these were also very important. The Etruscan kings changed the look of Rome more, but the legendary kings made its basic institutions.`,
      `The Etruscan kings, from 616 BC, changed the city physically. Tarquinius Priscus drained the Forum valley with the Cloaca Maxima and planned the Circus Maximus. Archaeology agrees: the Forum was paved from about 600 BC. Servius Tullius organised the citizens by wealth in the census, which fixed army service and voting, and he built the city wall. Tarquinius Superbus finished the great temple of Jupiter on the Capitoline. These changes turned a group of hill villages into a real city. By contrast, the legendary kings of 753–616 BC made smaller changes in buildings but laid the foundations of government and religion. Romulus is said to have set up the Senate and the first army, Numa the pontiffs and Vestals, Tullus Hostilius took Alba Longa, and Ancus Marcius built the Sublician Bridge and the port at Ostia. But the early evidence is mostly legend, written by Livy centuries later. The Etruscan period has stronger evidence and more lasting physical change. Even so, the Senate and the sacred rites from the earlier period outlasted the kings. Overall I agree that the Etruscan kings changed Rome more, but only a little.`,
      'Full marks: both eras covered (legendary and Etruscan) with exact detail (Cloaca Maxima, Circus Maximus, census, Capitoline temple, Senate, Vestals, Ostia) and a sustained judgement. SPaG: Tarquinius Priscus, Servius Tullius, Capitoline, Cloaca Maxima.',
    ],
  },
  {
    n: 5,
    code: 'Q3',
    type: 'ocr_passage_10',
    marks: 10,
    text: 'Using Passage A and your own knowledge, explain how far the reforms of Servius Tullius gave more power to the wealthy. [10 marks]',
    passage: {
      title: 'Passage A: Livy, History of Rome 1.43',
      prov: 'A Roman historian describes the census of Servius Tullius (plain-English rendering).',
      text: `Servius made a census of the people. Those who owned property worth a hundred thousand asses or more he put into eighty centuries, forty of older men and forty of younger. This was the first class. He added eighteen centuries of cavalry, chosen from the leading men. Those with less property were put into lower classes. When the vote was taken, the cavalry and the eighty centuries of the first class voted first. If they agreed, the matter was settled, and it was rarely necessary to call on a lower class.`,
    },
    tiers: [
      `Passage A says the rich men voted first. So the reforms gave the wealthy more power. The poor people hardly voted at all.`,
      `Passage A says the cavalry and the first class ${q('voted first')} and if they agreed ${q('the matter was settled')}. This gave the wealthy more power. However, the reform also made all citizens join the army.`,
      `Passage A shows that wealth decided power. The cavalry and the first class ${q('voted first')}, and if they agreed ${q('the matter was settled')}. The eighteen cavalry centuries plus the eighty of the first class made 98 of the total 193 centuries, which was a majority. So the richest could outvote everyone else. Yet the reform also gave rights to people who had few before. Citizens below the nobles now had an army role and a vote, and the old family-based divisions of the Romans mattered less. Servius also divided the city into territorial tribes, which brought in newcomers. Servius’ system favoured the wealthy, but it did create the first citizen assembly, the Comitia Centuriata, where non-nobles were counted. The reform gave the wealthy more power, but it also widened who could take part.`,
      'Full marks: Passage A quoted twice (voting order, “settled”), tested with own knowledge (98 of 193 centuries, tribes, Comitia Centuriata, army role), reaching a balanced judgement.',
    ],
  },
  {
    n: 6,
    code: 'Q4',
    type: 'ocr_passage_15',
    marks: 15,
    text: 'Using Passage A and your own knowledge, explain why Tarquinius Superbus was expelled from Rome in 509 BC. [15 marks]',
    passage: {
      title: 'Passage A: Livy, History of Rome 1.59',
      prov: 'A Roman historian describes Brutus’ oath after the death of Lucretia (plain-English rendering).',
      text: `While the others were weeping, Brutus pulled the knife out of Lucretia’s wound and held it up, dripping with blood. He said: ‘By this blood, which was so pure before the prince’s crime, I swear, and I call you, gods, as my witnesses, that I will drive out Lucius Tarquinius Superbus with his wicked wife and all his children, by fire and sword and any force I can. I will not allow them, or anyone else, to be king in Rome.’`,
    },
    tiers: [
      `Passage A says Brutus swore to get rid of the king after Lucretia died. The king’s son had hurt her. This is why the king was thrown out of Rome.`,
      `Passage A says Brutus swore ${q('I will drive out Lucius Tarquinius Superbus')}, so the attack on Lucretia by the king’s son was a trigger. But Superbus was already unpopular because he ruled harshly and did not ask the Senate.`,
      `Passage A shows the immediate cause: after the king’s son Sextus assaulted Lucretia, Brutus swore to ${q('drive out Lucius Tarquinius Superbus')} and never again allow a ${q('king in Rome')}. But Livy suggests deeper causes. Superbus had come to power by force, killed leading senators and ruled without asking the Senate. He made citizens work on his buildings, including the huge temple of Jupiter and the sewers, and these labour demands made him hated. The army at Ardea joined the rebels, which meant he had no force to stop them. Some historians argue the king was removed in a plot by powerful nobles, perhaps helped by Lars Porsena of Clusium, because the story of Lucretia sounds like a moral tale added later. The rape of Lucretia was the trigger, but long-term resentment of the king’s rule and the support of the nobles and army made the expulsion possible.`,
      'Full marks: Passage A used for the trigger, then extended with own knowledge of long-term causes (tyranny, forced labour, killing senators, army at Ardea) and the link between trigger and causes explained.',
    ],
  },
  {
    n: 7,
    code: 'Q2',
    type: 'ocr_outline_6',
    marks: 6,
    text: 'Outline how the government of Rome was organised in the first years of the Republic. [6 marks]',
    tiers: [
      `After the kings Rome was ruled by two consuls. The Senate gave advice. The people could also vote on some things.`,
      `Rome was ruled by two consuls who were elected every year. They had the power to command the army, but each could stop the other. The Senate advised them and a dictator was appointed in an emergency.`,
      `After 509 BC two consuls were elected each year to replace the king. Each had imperium, the power to command the army and give orders, but each could veto the other, and their short term limited their power. The first consuls were Brutus and Collatinus, and Collatinus was soon replaced by Publius Valerius. The Senate stayed as a council of advisers, drawn from the leading families. In emergencies a dictator could be appointed for six months with full power. Valerius also passed a law allowing citizens to appeal to the people against a magistrate’s punishment. The religious duties of the king were given to a priest called the rex sacrorum.`,
      'Three developed features of the early Republic (two annual consuls with imperium and veto, Senate, dictator or appeal law). Six AO1 marks, so no evaluation is needed.',
    ],
  },
  {
    n: 8,
    code: 'Q3',
    type: 'ocr_passage_10',
    marks: 10,
    text: 'Using Passage A and your own knowledge, explain how far Rome was in serious danger from Lars Porsena. [10 marks]',
    passage: {
      title: 'Passage A: Livy, History of Rome 2.10',
      prov: 'A Roman historian describes Horatius Cocles on the Sublician Bridge (plain-English rendering).',
      text: `Horatius Cocles held the bridge with two companions while the rest of the Romans cut it down behind them. When the bridge was almost gone, he sent the two men back to safety. Left alone, he turned to face the enemy chiefs, and then prayed: ‘Father Tiberinus, I pray you, receive these arms and this soldier with your kind stream.’ With his weapons on, he leapt into the Tiber. Though many spears fell around him, he swam safely across to his companions.`,
    },
    tiers: [
      `Passage A says Horatius held the bridge against the enemy. The Romans cut the bridge down. So Rome was in danger because the enemy was nearly in the city.`,
      `Passage A shows the danger was real, as the Romans had to ${q('cut it down')} behind Horatius to stop the enemy getting in. Porsena was the king of Clusium and he wanted to bring Tarquin back. But Livy says Rome survived, so the danger may be exaggerated.`,
      `Passage A suggests Rome was in great danger: the bridge had to be ${q('cut down')} and one man faced the ${q('enemy chiefs')} alone, which means Porsena’s army was almost inside the city. Livy says Porsena then besieged Rome and caused famine, and then made peace after the courage of Horatius, Mucius and Cloelia. But Livy’s tale is a patriotic story of heroes, written long after. Other sources suggest a worse result. Pliny the Elder says the treaty with Porsena banned Romans from using iron except for farming, and Tacitus hints that Porsena actually took the city. If so, Rome was beaten, not saved. Archaeology shows Etruscan power was strong in Latium about 500 BC. Overall, Rome was in serious danger from Porsena, and probably more than Livy admits.`,
      'Full marks: two quotations from Passage A tested against own knowledge (Porsena’s aim, siege, Pliny’s iron treaty, Tacitus, Etruscan power) and a clear judgement. No author evaluation required.',
    ],
  },
  {
    n: 9,
    code: 'Q5*',
    type: 'ocr_period_essay_20',
    marks: 20,
    text: '‘Between 509 and 440 BC, the Roman Republic was in greater danger from its own people than from its enemies.’ How far do you agree? You must refer to at least two eras of Roman history. [20 marks + 5 SPaG]',
    tiers: [
      `Rome had many enemies like Porsena and the Volsci. But the people of Rome also caused trouble because they went on strike. I think the enemies were more dangerous because they attacked Rome.`,
      `In the first years the danger came from outside. Lars Porsena attacked Rome and the Latins fought at Lake Regillus. Later there were Secessions in 494 and 449 BC, when the plebeians left Rome. This was dangerous because the army was needed to defend Rome. Both dangers were real.`,
      `In the early Republic from 509 to 493 BC, the main danger was outside. Lars Porsena besieged Rome, and the Latin League fought Rome at Lake Regillus, a battle that ended with the Treaty of Cassius in 493 BC. Rome also lost lands and had to fight the Volsci and Aequi. Later, between 494 and 440 BC, danger from inside grew. Plebeians who had fought as soldiers were put in debt-bondage, and in 494 BC the army left for Mons Sacer. This left Rome without defenders while the Volsci were near. In 449 BC the plebeians left again after the Decemvirs’ tyranny under Appius Claudius. In 485 BC Spurius Cassius was executed for supposedly aiming at kingship, showing fear of a new tyrant. Yet external dangers did not stop, since the Volsci under the exile Coriolanus reached the gates of Rome in 488 BC. Livy shows that the divided Romans could be dangerous to themselves, but external attack remained constant. The two dangers fed each other, since war put debt on the poor and made plebeians powerful. Overall I think internal division was slightly more dangerous, because enemies were beaten by a united army, but a divided city risked collapse.`,
      'Full marks: both eras covered (509–493 and 494–440) with exact detail (Porsena, Regillus, Cassian Treaty, Mons Sacer, Decemvirs, Cassius, Coriolanus) and a sustained, supported judgement. SPaG: Porsena, Coriolanus, Decemvirate, Aequi.',
    ],
  },
  {
    n: 10,
    code: 'Q4',
    type: 'ocr_passage_15',
    marks: 15,
    text: 'Using Passage A and your own knowledge, explain how far the First Secession (494 BC) was a success for the plebeians. [15 marks]',
    passage: {
      title: 'Passage A: Livy, History of Rome 2.32',
      prov: 'A Roman historian describes the story told by Menenius Agrippa to the plebeians on the Sacred Mount (plain-English rendering).',
      text: `Once, when the parts of the human body did not agree as they do now, each part had its own plan and voice. The other parts were angry that they had to work to supply everything for the belly, while the belly lay idle in the middle and enjoyed what was brought. They plotted that the hands would not carry food to the mouth, the mouth would not take it, and the teeth would not chew it. But in trying to starve the belly, the limbs and the whole body wasted away. Then it was clear that the belly’s task was not idle. It fed the others, and was fed in turn. By comparing this to the anger of the people against the senators, Menenius changed their minds.`,
    },
    tiers: [
      `Passage A says the plebeians stopped being angry after the story. The plebeians got tribunes to help them. So the Secession was a success.`,
      `Passage A shows the senators used a story to calm the plebeians, saying the belly ${q('fed the others, and was fed in turn')}. But the plebeians still got tribunes who could protect them, so they did win something. Debt-bondage was not ended.`,
      `Passage A suggests a patrician victory in words: Menenius’ story argued the senators, like the belly, ${q('fed the others')} and Livy says it ${q('changed their minds')}. But the real outcome was an agreement. The plebeians won tribunes, officials who were sacrosanct and could protect citizens from consuls. Later the plebeians also gained their own assembly and aediles. Against that, debt-bondage, known as nexum, was not abolished, and the patricians still held the consulship and the Senate. Livy’s story is also a patrician-friendly tale, written 500 years later, so the details may be invented. The tribunate was a lasting achievement, because it gave ordinary Romans a way to resist, but the main causes of complaint were not removed. The Secession was therefore a success in gaining power, but a limited success in solving debt.`,
      'Full marks: Passage A quoted and interpreted, extended with own knowledge (tribunes and sacrosanctity, aediles, nexum, patrician control) and a balanced judgement on “how far” a success.',
    ],
  },
  {
    n: 11,
    code: 'Q3',
    type: 'ocr_passage_10',
    marks: 10,
    text: 'Using Passage A and your own knowledge, explain how far Volero Publilius strengthened the position of the plebeians. [10 marks]',
    passage: {
      title: 'Passage A: Livy, History of Rome 2.55',
      prov: 'A Roman historian describes the clash over army service in 473 BC (plain-English rendering).',
      text: `Volero Publilius, a plebeian, refused to be enrolled as a common soldier, since he had served as a centurion. The consul ordered the lictor to seize him. Volero called on the tribunes for help, but they did not support him. Then he cried out that he appealed to the people, and the plebeians fought for him. He pushed the lictors away, and in the fight he was rescued by the crowd. The consuls were driven out of the Forum.`,
    },
    tiers: [
      `Passage A says Volero refused to be a soldier and the plebeians helped him. The consuls were driven out. So he made the plebeians stronger.`,
      `Passage A shows the plebeians ${q('fought for him')} against the consul’s officers, so they were strong when united. Volero later became a tribune and passed a law about electing tribunes. This helped the plebeians.`,
      `Passage A shows the plebeians acting together: they ${q('fought for him')} and the consuls were ${q('driven out of the Forum')}. It also shows that the tribunes did not support Volero, so the plebeians’ own officials were not always reliable. Volero’s real success came afterwards. As tribune in 471 BC he proposed a law that tribunes should be elected by the tribal assembly, the Concilium Plebis, rather than in the old assembly where patricians’ clients could influence the votes. This made the tribunes more independent of the patricians. Appius Claudius fought it, but the law passed. It did not give the plebeians any new offices, so the gain was in strengthening a power they already had. Volero strengthened the plebeians’ organisation, and so I agree to a good extent.`,
      'Full marks: Passage A quotations (collective resistance, tribunes’ failure) tested with own knowledge (471 BC law, Concilium Plebis, Appius Claudius’ opposition) and a balanced judgement.',
    ],
  },
  {
    n: 12,
    code: 'Q5*',
    type: 'ocr_period_essay_20',
    marks: 20,
    text: '‘The Twelve Tables (451–450 BC) did more to protect ordinary Roman citizens than any reform under the kings or the early Republic.’ How far do you agree? You must refer to at least two eras of Rome’s history. [20 marks + 5 SPaG]',
    tiers: [
      `The Twelve Tables were important because the laws were written down so ordinary people could read them. Earlier, Servius Tullius also helped ordinary people under the kings, and the tribunes helped plebeians in the Republic. I think the Twelve Tables did the most.`,
      `Under the kings, Servius Tullius gave ordinary citizens a place in the census and the Comitia Centuriata, though the rich still had most votes. In the early Republic, the First Secession in 494 BC created the tribunes of the plebs to protect plebeians, and Volero’s law of 471 BC made them stronger. The Twelve Tables of 451–450 BC were put up in the Forum so everyone could see the law, although some rules were still harsh on debtors.`,
      `The Twelve Tables were a major milestone for ordinary citizens, but earlier reforms under both the kings and the early Republic were just as vital. Before 451 BC, patrician priests and magistrates controlled unwritten law in secret. When the Decemvirs published the Twelve Tables in the Forum, every citizen could see the rules for the first time, limiting arbitrary patrician judgements. However, the Tables remained harsh on debtors and Table XI banned patrician-plebeian marriage until the Lex Canuleia of 445 BC. Looking back to the Regal era, Servius Tullius, reigning 578–535 BC, had already given poorer citizens legal standing through the census, the tribes and the Comitia Centuriata, while Tarquinius Superbus’s tyranny showed how vulnerable ordinary Romans were without legal checks. In the early Republic between 509 and 440 BC, the First Secession in 494 BC created sacrosanct tribunes of the plebs with the power to protect citizens and veto magistrates, and the Lex Publilia of 471 BC let the Plebeian Council elect them independently. After the Second Secession in 449 BC, the Valerio-Horatian Laws confirmed the right of appeal and the authority of plebiscites. Without the tribunes won in 494 BC, plebeians could never have forced the patricians to write down the Twelve Tables at all. I therefore agree only in part: the Twelve Tables turned plebeian pressure into public law, but the creation of the tribunes in the early Republic was the decisive reform that made lasting protection possible.`,
      'Full marks: spans two distinct eras (Regal Rome under Servius Tullius/Superbus AND the Early Republic/Conflict of the Orders 509–440 BC) with exact detail (census, Comitia Centuriata, tribunes, Lex Publilia, Decemvirs, Table XI, Lex Canuleia, Valerio-Horatian Laws) and a sustained judgement. SPaG: Decemvirs, Canuleia, Valerio-Horatian, sacrosanct.',
    ],
  },
]);

// ============================================================================
// 3. ALEXANDER THE GREAT, 356–323 BC (J198/01 Section D — Greek Depth Study)
//    Tariffs: 5m What Can We Learn / 5m How Accurate / 10m Explain / 20m Set-Source Essay (10 AO3)
// ============================================================================
const ALEXANDER = bank('ocr_alexander', [
  {
    n: 1,
    code: 'Q17',
    type: 'ocr_source_learn_5',
    marks: 5,
    text: 'What can we learn from Passage A about Alexander’s character as a boy? [5 marks]',
    passage: {
      title: 'Passage A: Plutarch, Life of Alexander 6',
      prov: 'A Greek biographer, writing about AD 100, tells the story of Alexander and the horse Bucephalus (plain-English rendering).',
      text: `Alexander noticed that the horse was frightened of its own shadow, so he turned it to face the sun. He spoke gently to it and stroked it, and then he jumped on and let it run. Philip and his friends were afraid at first and said nothing, but when Alexander turned the horse and rode back, proud and happy, they all cheered. Philip is said to have wept with joy and kissed his son, saying: ‘My son, look for a kingdom equal to yourself. Macedonia is too small for you.’`,
    },
    tiers: [
      `Alexander was brave because he rode the horse. Philip was proud of him.`,
      `Passage A shows Alexander was clever, as he saw the horse was afraid of ${q('its own shadow')}. It also shows he was brave and that Philip thought he was destined for more.`,
      `Passage A shows Alexander was observant and calm: he saw the horse feared ${q('its own shadow')} and handled it gently. It also shows his ambition and Philip’s view of him, as Philip said ${q('Macedonia is too small for you')}.`,
      'Two supported inferences with quotations from the passage (clever and brave; ambition shown by Philip’s comment). All five marks are AO3 on what can be inferred.',
    ],
  },
  {
    n: 2,
    code: 'Q18',
    type: 'ocr_source_accuracy_5',
    marks: 5,
    text: 'How accurate is Passage A as an explanation of why Philip II was murdered in 336 BC? [5 marks]',
    passage: {
      title: 'Passage A: Diodorus Siculus, Library of History 16.93–94',
      prov: 'A Greek historian, writing in the first century BC, describes the motive of the royal bodyguard Pausanias at Aegae (plain-English rendering).',
      text: `Attalus invited Pausanias to a drinking party, got him drunk and handed him over to his muleteers to be abused. When Pausanias complained to the king, Philip was angry at the crime, yet he did not punish Attalus because he was his new wife’s uncle and a trusted general. Instead, Philip tried to calm Pausanias with gifts and promoted him among the bodyguards. Pausanias kept his anger alive, nursing a grudge not only against Attalus, but also against the king who had denied him justice.`,
    },
    tiers: [
      `Passage A says Pausanias killed Philip because Attalus abused him and Philip did not punish Attalus. This matches what other writers say so it is accurate.`,
      `Passage A says Philip ${q('did not punish Attalus')} and ${q('denied him justice')}, which gave Pausanias a personal grudge. However, Diodorus wrote nearly 300 years later and gives a dramatic story. Plutarch suggests Olympias or Alexander may also have encouraged Pausanias.`,
      `Passage A is partly accurate. It explains Pausanias’s personal motive clearly: Philip ${q('did not punish Attalus')} because Attalus was his new wife’s uncle and a key general, leaving Pausanias angry at the king who ${q('denied him justice')}. This agrees with the core facts of the court feud at Aegae. However, Diodorus wrote around 300 years later and relies on earlier lost writers, turning court politics into a neat personal revenge story. Other prescribed sources, such as Plutarch’s Life of Alexander, point to wider royal tensions — Philip’s marriage to Cleopatra-Eurydice, the quarrel at the wedding, and suspicion that Olympias or Alexander encouraged Pausanias — which Passage A leaves out.`,
      'Full marks: quotations tested against other prescribed evidence (Plutarch on Olympias/Alexander and the wedding quarrel) and provenance (Diodorus writing ~300 years later, dramatic narrative focus). Five AO3 marks.',
    ],
  },
  {
    n: 3,
    code: 'Q19',
    type: 'ocr_depth_explain_10',
    marks: 10,
    text: 'Explain why Philip II’s army was so effective. [10 marks]',
    tiers: [
      `Philip’s army was good because the soldiers had long spears. They were also well trained. The cavalry was strong too.`,
      `Philip’s army was effective because the infantry carried the sarissa, a very long spear. He also trained his soldiers all year and paid them. The Companion cavalry charged at the enemy.`,
      `Philip’s army was effective because of equipment and training. His infantry carried the sarissa, a pike about 5–6 metres long, which kept enemy spearmen out of reach. The phalanx fought in tight blocks, and Philip drilled it all year round, which had not been usual for Greek armies. He paid soldiers regularly, so they could be full-time professionals who stayed loyal to him. His Companion cavalry, fighting in a wedge, could break a line once the phalanx held it still. At Chaeronea in 338 BC the army beat Athens and Thebes, and this showed how well the parts worked together. Philip also used siege engines and a reduced baggage train, so the army could march faster than its enemies. Together these reasons turned Macedonia into the strongest army in Greece.`,
      'Full marks: two or more developed reasons (sarissa and phalanx; training and pay; cavalry; Chaeronea) each with precise detail and a link to effectiveness. Five AO1 and five AO2 marks.',
    ],
  },
  {
    n: 4,
    code: 'Q17',
    type: 'ocr_source_learn_5',
    marks: 5,
    text: 'What can we learn from Passage A about the stories told about Alexander and the Gordian Knot in 333 BC? [5 marks]',
    passage: {
      title: 'Passage A: Arrian, Anabasis of Alexander 2.3',
      prov: 'A Greek writer of the second century AD describes the Gordian Knot (plain-English rendering).',
      text: `Aristobulus says that Alexander took out the pin that held the yoke to the pole and so drew the yoke away. But others say that Alexander drew his sword and cut through the knot. I cannot say for certain what he did. That night there was thunder and lightning, which was taken as a sign that the oracle had been fulfilled, and Alexander sacrificed to the gods.`,
    },
    tiers: [
      `Passage A says Alexander undid the knot. It also says there was thunder. This shows people told stories about Alexander.`,
      `Passage A shows there were different stories, as Aristobulus says Alexander ${q('took out the pin')} but others say he ${q('cut through the knot')}. It also shows Alexander was linked with signs from the gods.`,
      `Passage A shows that the stories disagreed: Aristobulus says Alexander ${q('took out the pin')}, but others say he cut the knot with a sword. It also shows Arrian was honest, saying ${q('I cannot say for certain')}. The thunder shows that the story was told as a sign of divine support for Alexander, who ${q('sacrificed to the gods')}.`,
      'Two or more supported inferences with quotations (competing stories; Arrian’s honesty; divine approval). Five AO3 marks.',
    ],
  },
  {
    n: 5,
    code: 'Q18',
    type: 'ocr_source_accuracy_5',
    marks: 5,
    text: 'How accurate is Passage A as an account of the fall of Tyre in 332 BC? [5 marks]',
    passage: {
      title: 'Passage A: Arrian, The Campaigns of Alexander 2.24',
      prov: 'A Greek historian of the second century AD describes the final assault on Tyre after a seven-month siege (plain-English rendering).',
      text: `Alexander himself led the guard troops onto the wall where the battering rams had broken through. The Tyrians fought hard in the streets, but the Macedonians were angry at the long siege and because the Tyrians had captured some of their men, killed them on the walls in full view of the camp, and thrown their bodies into the sea. About 8,000 Tyrians were killed, and the rest — some 30,000 people — were sold into slavery, while Alexander spared those who took refuge in the temple of Heracles.`,
    },
    tiers: [
      `Passage A says Alexander broke through the wall and killed 8,000 Tyrians. It is accurate because Arrian used good sources.`,
      `Passage A says the Macedonians were angry because the Tyrians ${q('killed them on the walls')} and about ${q('8,000 Tyrians were killed')}. This fits the brutal siege, though Arrian wrote 450 years later and may be excusing Alexander’s cruelty.`,
      `Passage A is mostly accurate on the outcome, as Tyre fell after a seven-month siege and the survivors — ${q('some 30,000 people')} — were enslaved. Arrian used Ptolemy and Aristobulus, who were on the campaign, so military details like the battering rams and Alexander leading the assault are reliable. However, Arrian wrote about AD 150 and admired Alexander: by stressing that the Tyrians ${q('killed them on the walls')} and that Alexander ${q('spared those who took refuge in the temple of Heracles')}, he justifies the massacre and presents Alexander as pious. The round figures of 8,000 dead and 30,000 enslaved are also estimates rather than exact counts.`,
      'Full marks: quotations tested against provenance (Arrian’s second-century date, reliance on Ptolemy/Aristobulus, pro-Alexander framing excusing the massacre, rounded casualty figures). Five AO3 marks.',
    ],
  },
  {
    n: 6,
    code: 'Q19',
    type: 'ocr_depth_explain_10',
    marks: 10,
    text: 'Explain why Alexander won the Battle of Gaugamela in 331 BC. [10 marks]',
    tiers: [
      `Alexander won because his army was better and his soldiers were braver. Darius ran away. The Persians were not good at fighting.`,
      `Alexander won because he attacked in a wedge and aimed at Darius. Darius ran away, and the Persian army collapsed. The Persians also had scythed chariots but they did not work.`,
      `Alexander won for several reasons. First, his tactics were flexible. He placed a second line behind the main army to protect against being surrounded, and light troops stopped the scythed chariots, who opened lanes or threw the charioteers down. Second, his timing was good. A gap opened in the Persian line when their left moved, and Alexander led the Companion cavalry in a wedge straight at Darius. Third, Darius lost his nerve and fled, so the Persian centre collapsed, even though Parmenio’s wing was under heavy pressure. The Persians also had little time to train their mixed army, which fought as separate groups. The result was that Alexander won the empire’s heartland, and Babylon and Susa surrendered afterwards.`,
      'Full marks: at least two developed causes (flexible tactics against chariots, the wedge charge, Darius’ flight) with exact detail and a link to the result. Five AO1 and five AO2 marks.',
    ],
  },
  {
    n: 7,
    code: 'Q17',
    type: 'ocr_source_learn_5',
    marks: 5,
    text: 'What can we learn from Passage A about the relationship between Alexander and his generals? [5 marks]',
    passage: {
      title: 'Passage A: Plutarch, Life of Alexander 50–51',
      prov: 'A Greek biographer describes the death of Cleitus at a drinking party in 328 BC (plain-English rendering).',
      text: `Cleitus, heated with wine, would not stop speaking against Alexander. He said that the victories had not been won by Alexander alone, and stretching out his right hand he shouted: ‘This is the hand that saved you at the Granicus!’ Alexander, furious, snatched a spear from one of his guards and struck Cleitus down. Afterwards he lay for three days without food or drink, weeping and calling himself the murderer of his friends.`,
    },
    tiers: [
      `Alexander killed Cleitus because he was angry. Then he was sorry. This shows he had a bad temper.`,
      `Passage A shows Cleitus felt he deserved credit, as he said ${q('This is the hand that saved you at the Granicus')}. It shows Alexander had a violent temper but he also felt guilty afterwards.`,
      `Passage A shows tension between Alexander and his old generals: Cleitus resented that Alexander took all the credit and reminded him ${q('This is the hand that saved you at the Granicus')}. It shows that Alexander could react violently when drunk and angry, killing a friend with a guard’s spear. It also shows regret, as he ${q('lay for three days')} without food, calling himself ${q('the murderer of his friends')}.`,
      'Two or more supported inferences with quotations (resentment of credit, violent temper, guilt). Five AO3 marks.',
    ],
  },
  {
    n: 8,
    code: 'Q18',
    type: 'ocr_source_accuracy_5',
    marks: 5,
    text: 'How accurate is Passage A as evidence that Alexander wanted to be treated as a god? [5 marks]',
    passage: {
      title: 'Passage A: Arrian, Anabasis of Alexander 4.11',
      prov: 'A Greek writer of the second century AD gives the speech of Callisthenes against bowing to Alexander (plain-English rendering).',
      text: `Callisthenes said: ‘Alexander, I think you deserve more than a man’s honours. But the honours we give to men and to gods are different. We build temples and altars for the gods and sing hymns to them. Bowing down is given only to gods. We Greeks do not bow to men. Do not let us honour you in the same way as the barbarians do.’`,
    },
    tiers: [
      `Passage A says Alexander wanted people to bow to him like a god. Callisthenes disagreed with this. This is accurate because Arrian was a historian.`,
      `Passage A says ${q('bowing down is given only to gods')} so Callisthenes thought Alexander wanted to be treated as a god. But Persians also bowed to their king without thinking he was a god, so Alexander may have only wanted to treat Persians and Macedonians in the same way.`,
      `Passage A is only partly accurate. It shows that many Greeks and Macedonians saw ${q('bowing down')} as a form of worship, but not that Alexander himself wanted to be a god. Persians bowed to their king without thinking he was divine, and Alexander may have wanted a single court ceremony for both Persians and Macedonians. Arrian wrote about AD 150 and used Ptolemy and Aristobulus, who were with Alexander, but speeches in ancient histories were often written by the historian. Callisthenes died in custody in 327 BC, so his view may have been reshaped by later writers.`,
      'Full marks: a quotation tested against other evidence (Persian custom) and provenance (Arrian’s date and sources, invented speeches, Callisthenes’ fate). Five AO3 marks.',
    ],
  },
  {
    n: 9,
    code: 'Q20*',
    type: 'ocr_depth_essay_20',
    marks: 20,
    text: '‘Alexander’s eastern campaigns showed reckless ambition rather than careful generalship.’ How far do you agree? In your answer you must use Passage A and the ancient sources you have studied. [20 marks]',
    passage: {
      title: 'Passage A: Arrian, The Campaigns of Alexander 4.28–30',
      prov: 'A Greek historian of the second century AD describes Alexander’s attack on the mountain fortress of the Rock of Aornos in 326 BC (plain-English rendering).',
      text: `The story was told that not even Heracles, the son of Zeus, had been able to capture this rock. When Alexander heard this, he was seized with a strong desire to take the fortress himself, to rival Heracles. The rock had sheer cliffs on every side and only a single narrow path cut by hand. Alexander set his engineers to build a great earthwork mound across the ravine so his siege engines could come within range. Seeing his determination and his engines drawing closer, the defenders lost heart and agreed to surrender.`,
    },
    tiers: [
      `Passage A says Alexander attacked the Rock of Aornos just to beat Heracles. That sounds reckless. But he used engineers to build a mound and won, so he was also a clever general. I think he was both ambitious and clever.`,
      `Passage A shows Alexander’s ambition, as he was ${q('seized with a strong desire')} to ${q('rival Heracles')}. Yet he also showed careful planning by using ${q('engineers to build a great earthwork mound')} and siege engines so the defenders surrendered. Other battles like Gaugamela also show careful tactics, though marching into India exhausted his men.`,
      `Alexander’s eastern campaigns combined fierce personal ambition with impressive engineering and tactical skill. Passage A supports the view of ambition: Alexander attacked a cliff fortress with ${q('sheer cliffs on every side')} simply because he was ${q('seized with a strong desire')} to ${q('rival Heracles')}. Arrian wrote around AD 150 using Ptolemy, who actually led one of the columns at Aornos, and Aristobulus; Ptolemy had reason to emphasise both Alexander’s heroic drive and his own role, so the Heracles rivalry may be played up, yet it matches Alexander’s wider obsession with outdoing mythical heroes. At the same time, Passage A itself undermines the claim that Alexander was merely reckless: he did not throw men blindly at the cliffs, but ordered his ${q('engineers to build a great earthwork mound')} so siege engines forced the defenders to surrender. Across the campaigns, prescribed sources show this same blend. At Gaugamela and Tyre, according to Arrian, Alexander planned carefully with flank guards, causeways and siege towers. Yet in 327–325 BC his ambition also pushed his army to the limit, demanding proskynesis as Arrian records, fighting bitter mountain wars, and later suffering heavy losses in the Gedrosian desert. Overall, Alexander’s goals were driven by extraordinary ambition, but his methods at places like Aornos remained calculated and resourceful, so I agree only in part.`,
      'Full marks: Passage A and other prescribed ancient sources (Arrian on Tyre, Gaugamela, proskynesis) evaluated with provenance comment (Arrian’s reliance on Ptolemy/Aristobulus and heroic framing), balanced argument and clear judgement. Ten AO3 marks come from evaluating the sources.',
    ],
  },
  {
    n: 10,
    code: 'Q19',
    type: 'ocr_depth_explain_10',
    marks: 10,
    text: 'Explain why Alexander held the mass marriages at Susa in 324 BC. [10 marks]',
    tiers: [
      `Alexander wanted the Macedonians and Persians to get on. So he married two Persian women. His friends married Persian women too.`,
      `Alexander wanted to join the Macedonian and Persian peoples. He married Stateira, the daughter of Darius, and about eighty of his Companions married Persian noblewomen. Thousands of soldiers also took Asian wives.`,
      `Alexander held the marriages to join the Macedonian and Persian ruling classes. He married Stateira, the daughter of Darius III, and Parysatis, and Arrian says about eighty of his Companions, including Hephaestion, married Persian noblewomen. Also about 10,000 soldiers with Asian wives were given gifts. This helped him control a huge empire, as it gave the Persian nobles a stake in his rule and tied Macedonian leaders to the east. Marriage to Darius’ daughter also made his claim to the throne seem more legitimate. However, many Macedonians disliked the plan, and soon afterwards the army at Opis mutinied. The marriages show Alexander wanted a lasting partnership, not just conquest.`,
      'Full marks: at least two developed reasons (uniting elites, legitimacy through Darius’ daughter, loyalty) with exact detail (Stateira, Parysatis, eighty Companions, 10,000 soldiers). Five AO1 and five AO2 marks.',
    ],
  },
  {
    n: 11,
    code: 'Q17',
    type: 'ocr_source_learn_5',
    marks: 5,
    text: 'What can we learn from Passage A about Alexander’s reaction to the death of Hephaestion? [5 marks]',
    passage: {
      title: 'Passage A: Arrian, The Campaigns of Alexander 7.14',
      prov: 'A Greek historian of the second century AD describes Alexander’s grief at Ecbatana in 324 BC (plain-English rendering).',
      text: `Different writers give different accounts of Alexander’s grief. All agree that it was very great, though some report extravagant acts: that he lay weeping over his friend’s body for most of a day, cut off his own hair in imitation of Achilles, and ordered the temple of Asclepius at Ecbatana to be pulled down. What is agreed is that he ate nothing for three days, sent to the oracle of Ammon to ask whether Hephaestion might be honoured as a god, and when Ammon allowed only hero honours, ordered a magnificent funeral pyre.`,
    },
    tiers: [
      `Alexander was very sad and did not eat for three days. He wanted to honour Hephaestion like a god.`,
      `Passage A shows Alexander’s grief was extreme, since he ${q('ate nothing for three days')} and cut his hair like Achilles. It also shows he sought religious honours from the ${q('oracle of Ammon')} and built a grand pyre.`,
      `Passage A shows Alexander’s grief was intense and deeply personal: all sources agree he ${q('ate nothing for three days')}, and some link him to Achilles by cutting his hair. It also shows how seriously he took divine honours, asking the ${q('oracle of Ammon')} whether Hephaestion could be worshipped as a god and obeying when Ammon permitted only ${q('hero honours')}. Finally, Arrian’s remark that ${q('different writers give different accounts')} shows that ancient stories about Alexander’s grief were already disputed.`,
      'Two or more supported inferences with quotations (extreme personal grief, reliance on Ammon’s oracle, disputed ancient accounts). Five AO3 marks.',
    ],
  },
  {
    n: 12,
    code: 'Q20*',
    type: 'ocr_depth_essay_20',
    marks: 20,
    text: '‘Alexander died of natural causes.’ How far do you agree? In your answer you must use Passage A and the ancient sources you have studied. [20 marks]',
    passage: {
      title: 'Passage A: Arrian, Anabasis of Alexander 7.25 (quoting the Royal Journals)',
      prov: 'A Greek writer of the second century AD quotes the court diary kept for Alexander in 323 BC (plain-English rendering).',
      text: `The Royal Journals say that Alexander feasted and drank at the house of Medius. He then got up, bathed and slept, and the next day again dined with Medius and drank far into the night. A fever seized him. For several days he went on making sacrifices and giving orders to his officers, but he grew weaker. When the soldiers demanded to see him, he lay silent as they filed past. A few days later he died.`,
    },
    tiers: [
      `Passage A says Alexander drank a lot and then got a fever. This sounds like a natural death. But some people said he was poisoned. I think he died of natural causes.`,
      `Passage A says Alexander drank ${q('far into the night')} and then ${q('a fever seized him')}, which suggests illness. The Journals were a court diary, so they are likely to be accurate about the days. Some writers say he was poisoned by the sons of Antipater, but Arrian does not think this is true.`,
      `Natural causes are the more likely explanation. Passage A, quoting the Royal Journals, describes a ${q('fever')} that grew over several days, ending with a silent army parade, which looks like an illness. The Journals were kept by the court, probably close to events, so they are good evidence of dates and symptoms. Arrian used them, as well as Ptolemy and Aristobulus, and Plutarch also describes a fever, so the sources agree. Alexander also had old wounds from Gaza and the Malli, his body was worn out, and he drank heavily at Medius’ party. However, poison was suspected at once. Plutarch and Diodorus record stories that Antipater’s son Iolaus, Alexander’s cupbearer, brought the drink, and Antipater had reason to fear being recalled. Arrian says he does not believe it. These poison stories mostly appear after Alexander’s death, in the fights between his successors, so they may be propaganda. The evidence points to natural causes, though poison cannot be completely ruled out.`,
      'Full marks: Passage A and at least two other ancient sources (Plutarch, Diodorus) evaluated for provenance (court diary, date, successor propaganda), both explanations argued with exact detail and a clear judgement. Ten AO3 marks.',
    ],
  },
]);

// ============================================================================
// 4. CLEOPATRA: ROME AND EGYPT, 69–30 BC (J198/02 Section C — Roman Depth Study)
//    Tariffs: 5m What Can We Learn / 5m How Accurate / 10m Explain / 20m Set-Source Essay (10 AO3)
// ============================================================================
const CLEOPATRA = bank('ocr_cleopatra', [
  {
    n: 1,
    code: 'Q12',
    type: 'ocr_source_learn_5',
    marks: 5,
    text: 'What can we learn from Passage A about Cleopatra’s abilities? [5 marks]',
    passage: {
      title: 'Passage A: Plutarch, Life of Antony 27',
      prov: 'A Greek biographer, writing about AD 100, describes Cleopatra when she met Antony (plain-English rendering).',
      text: `Her beauty on its own was not unmatched, but her presence had a charm that nobody could resist. Her voice was a delight, and her tongue was like an instrument with many strings, so that she could turn it to any language she liked. She spoke with Ethiopians, Hebrews, Arabs, Syrians, Medes and Parthians without needing an interpreter. She even learned the Egyptian language, although most of the Ptolemaic kings had not troubled to do so.`,
    },
    tiers: [
      `Cleopatra could speak many languages. She was charming too. This helped her talk to people.`,
      `Passage A shows Cleopatra was a gifted speaker, who could speak to ${q('Ethiopians, Hebrews, Arabs')} without an interpreter. It also shows she learned Egyptian, which most Ptolemies did not.`,
      `Passage A shows Cleopatra’s charm and skill with languages: she spoke with ${q('Ethiopians, Hebrews, Arabs, Syrians, Medes and Parthians')} ${q('without needing an interpreter')}. It also shows she was unusual among her family, because she ${q('learned the Egyptian language')} while most Ptolemaic kings had not, which suggests she valued her Egyptian subjects.`,
      'Two or more supported inferences with quotations (charm and diplomacy; many languages; learning Egyptian as a break with her family). Five AO3 marks.',
    ],
  },
  {
    n: 2,
    code: 'Q13',
    type: 'ocr_source_accuracy_5',
    marks: 5,
    text: 'How accurate is Passage A as an explanation of why Caesar became involved in Egypt in 48 BC? [5 marks]',
    passage: {
      title: 'Passage A: Plutarch, Life of Caesar 48–49',
      prov: 'A Greek biographer, writing about AD 100, describes Julius Caesar’s arrival in Alexandria after the murder of Pompey (plain-English rendering).',
      text: `Caesar demanded the money that Ptolemy XII had owed him, and he sent for Cleopatra to come to the palace so that he might settle the dispute between her and her brother. Cleopatra slipped into Alexandria by night in a small boat, wrapped herself inside a bedding sack, and was carried straight into Caesar’s room. Caesar was captivated at once by her boldness and charm, and soon brought about a settlement that restored her to share the throne with Ptolemy XIII.`,
    },
    tiers: [
      `Passage A says Caesar wanted money and fell for Cleopatra when she arrived in a sack. This is accurate because Plutarch is a famous writer.`,
      `Passage A says Caesar ${q('demanded the money')} and was ${q('captivated at once by her boldness')}. Money and charm were both real reasons, though Plutarch wrote about 150 years later and liked dramatic personal stories.`,
      `Passage A is partly accurate. It rightly highlights Caesar’s financial motive — he ${q('demanded the money')} owed by Ptolemy XII to pay his legions — and his legal role in settling the royal dispute. However, Plutarch wrote about AD 100 as a biographer interested in character and drama, so the story of Cleopatra arriving in a ${q('bedding sack')} and Caesar being ${q('captivated at once')} exaggerates romance at the expense of politics. Cassius Dio also notes Cleopatra’s beauty, but Caesar equally needed a loyal client ruler in Egypt for grain and ships, and Pothinus’s hostility left him little choice but to back Cleopatra.`,
      'Full marks: quotations tested against provenance (Plutarch’s biographical style and date ~150 years later) and wider political/military motives (grain, client ruler, Pothinus’s hostility, Cassius Dio). Five AO3 marks.',
    ],
  },
  {
    n: 3,
    code: 'Q14',
    type: 'ocr_depth_explain_10',
    marks: 10,
    text: 'Explain why Julius Caesar supported Cleopatra in the Alexandrian War (48–47 BC). [10 marks]',
    tiers: [
      `Caesar supported Cleopatra because he liked her. She was also the queen. Her brother Ptolemy was fighting against Caesar.`,
      `Caesar supported Cleopatra because Ptolemy XIII’s advisers, Pothinus and Achillas, had murdered Pompey and then attacked Caesar in Alexandria. Cleopatra was also named in her father’s will. She also made a good ally.`,
      `Caesar supported Cleopatra for political and personal reasons. Ptolemy XIII’s advisers, Pothinus and Achillas, had murdered Pompey and then besieged Caesar in the palace, so Caesar needed an ally against them. Cleopatra was also a joint ruler under Ptolemy XII’s will, which gave Caesar a legal reason to support her. She would be a loyal client queen who kept Egypt’s grain and money flowing to Rome, which he needed after the civil war. Plutarch says she made a strong impression on Caesar when she arrived at the palace in secret, and she soon became his lover. After Ptolemy XIII drowned in the Nile in 47 BC, Cleopatra was left as queen with Ptolemy XIV, and her son Caesarion was born that year. Caesar’s support was a mix of politics and attraction.`,
      'Full marks: two or more developed reasons (Pothinus and Achillas, will and legitimacy, client queen and grain, personal relationship) with exact detail. Five AO1 and five AO2 marks.',
    ],
  },
  {
    n: 4,
    code: 'Q12',
    type: 'ocr_source_learn_5',
    marks: 5,
    text: 'What can we learn from Passage A about how Cleopatra presented herself to her Egyptian subjects? [5 marks]',
    passage: {
      title: 'Passage A: Relief portraits of Cleopatra and Caesarion from the Temple of Hathor at Dendera',
      prov: 'Prescribed archaeological source: large carved sandstone temple reliefs on the rear wall of the Temple of Hathor at Dendera in Upper Egypt, dating from the 40s–30s BC (description).',
      text: `On the outer wall of the Temple of Hathor, Cleopatra is carved in traditional Egyptian pharaonic style wearing the headdress of the goddess Hathor-Isis, with cow horns framing the sun disc. Standing in front of her is her young son Caesarion, depicted as a full-grown pharaoh wearing the double crown of Upper and Lower Egypt and making offerings to the Egyptian gods. Hieroglyphic cartouches name Cleopatra as ‘Queen, Lady of the Two Lands’ and identify Caesarion as co-ruler.`,
    },
    tiers: [
      `Cleopatra is shown as an Egyptian goddess and her son is shown as a pharaoh. This shows she wanted Egyptians to support her.`,
      `Passage A shows Cleopatra linked herself to Egyptian religion by wearing ${q('the headdress of the goddess Hathor-Isis')}. It also shows she promoted Caesarion as her heir by depicting him wearing ${q('the double crown of Upper and Lower Egypt')}.`,
      `Passage A shows Cleopatra deliberately presented herself as a traditional Egyptian ruler and living goddess, appearing in ${q('traditional Egyptian pharaonic style')} with ${q('the headdress of the goddess Hathor-Isis')}. It also shows she used temple art to secure her dynasty, portraying her young son Caesarion as a ${q('full-grown pharaoh')} wearing the double crown and naming her ${q('Lady of the Two Lands')} in hieroglyphs to win the loyalty of Egyptian priests and subjects.`,
      'Two or more supported inferences with quotations from the prescribed archaeological source (divine Isis-Hathor imagery, traditional pharaonic legitimacy, dynastic promotion of Caesarion). Five AO3 marks.',
    ],
  },
  {
    n: 5,
    code: 'Q13',
    type: 'ocr_source_accuracy_5',
    marks: 5,
    text: 'How accurate is Passage A as evidence of Cleopatra’s reception during her visit to Rome (46–44 BC)? [5 marks]',
    passage: {
      title: 'Passage A: Cicero, Letter to Atticus XV.15',
      prov: 'A private letter written in June 44 BC by the Roman senator Cicero to his close friend Atticus, shortly after Caesar’s assassination (plain-English rendering).',
      text: `I detest the queen! Her agent Ammonius knows I have good reason to do so. The things she promised me were all literary matters, quite fitting for my position, which I could even mention in public. As for Sara, besides being a rascal, I found him insolent towards me. I only ever saw him once at my house, when he asked what I wanted and I said I was looking for Atticus. The arrogance of the queen herself when she was staying in the gardens across the Tiber I cannot recall without great bitterness.`,
    },
    tiers: [
      `Passage A says Cicero hated Cleopatra and thought she was arrogant. It is accurate because Cicero was a Roman senator who met her agents.`,
      `Passage A says Cicero ${q('detest the queen')} and resented ${q('the arrogance of the queen')}. Because it is a private letter written in 44 BC, it is reliable evidence for Cicero’s own hostility, though not all Romans felt the same way.`,
      `Passage A is very accurate as evidence of elite senatorial hostility, but it does not represent all Roman views. Because Cicero wrote this private letter to Atticus in June 44 BC, shortly after Cleopatra stayed ${q('in the gardens across the Tiber')}, his outburst — ${q('I detest the queen')} and his anger at her ${q('arrogance')} — is candid contemporary evidence, not later Augustan propaganda. However, Cicero was a staunch republican senator who resented kings and had a personal grudge over broken promises of books from Alexandria. Julius Caesar himself had honoured Cleopatra with rich gifts and a golden statue in the Temple of Venus Genetrix, showing that Caesar and his supporters viewed her far more positively.`,
      'Full marks: quotations tested against provenance (contemporary private letter of June 44 BC, Cicero’s personal grudge and republican bias) and contrasting Roman attitudes (Caesar’s honours and statue). Five AO3 marks.',
    ],
  },
  {
    n: 6,
    code: 'Q14',
    type: 'ocr_depth_explain_10',
    marks: 10,
    text: 'Explain why Cleopatra’s visit to Rome (46–44 BC) caused concern in Rome. [10 marks]',
    tiers: [
      `The Romans did not like Cleopatra because she was a foreign queen. She also lived in Caesar’s house. They thought Caesar wanted to be king.`,
      `Cleopatra lived in Caesar’s villa across the Tiber with her son Caesarion. Romans hated kings and did not trust foreign queens. Caesar also put a gold statue of her in the temple of Venus Genetrix, which upset people.`,
      `Cleopatra’s visit worried Romans for several reasons. First, Romans disliked kings, and Cleopatra was a foreign queen with a young son who Caesar seemed to be favouring. Second, she stayed in Caesar’s villa across the Tiber with a large court, and Cicero complained about her arrogance. Third, Caesar placed a gold statue of her in the temple of Venus Genetrix which linked her to a Roman goddess. Fourth, there was a fear that Caesar wanted to be king, as seen when Antony offered him a royal crown at the Lupercalia in February 44 BC. Cleopatra’s presence made this fear seem more real. These worries helped to lead to Caesar’s murder on the Ides of March in 44 BC.`,
      'Full marks: two or more developed reasons (hatred of kings, the villa and Cicero, statue in Venus Genetrix, fear of Caesar as king, Lupercalia) with exact detail. Five AO1 and five AO2 marks.',
    ],
  },
  {
    n: 7,
    code: 'Q12',
    type: 'ocr_source_learn_5',
    marks: 5,
    text: 'What can we learn from Passage A about how Cleopatra won over Mark Antony at Tarsus in 41 BC? [5 marks]',
    passage: {
      title: 'Passage A: Plutarch, Life of Antony 26',
      prov: 'A Greek biographer, writing about AD 100, describes Cleopatra’s arrival at Tarsus (plain-English rendering).',
      text: `She sailed up the river Cydnus in a barge with a gilded stern, purple sails and silver oars that kept time to flutes, pipes and lyres. She lay under a canopy of gold cloth, dressed like Aphrodite in a painting, while boys like Cupids stood on each side to fan her. Her maids were dressed as sea-nymphs and Graces. Perfume drifted to the river banks, and the whole city rushed to see her.`,
    },
    tiers: [
      `Cleopatra arrived in a fancy boat. She dressed as a goddess. This made Antony like her.`,
      `Passage A shows Cleopatra put on a show, with a barge with ${q('purple sails and silver oars')}. She dressed as Aphrodite, which would impress Antony because he liked being linked to gods.`,
      `Passage A shows that Cleopatra planned a spectacle: ${q('a gilded stern, purple sails and silver oars')} showed Egypt’s wealth. It also shows she presented herself as a goddess, ${q('dressed like Aphrodite')}, with attendants as Cupids and sea-nymphs. Finally, it shows she attracted a crowd, since ${q('the whole city rushed')} to see her, which gave her power over Antony who was eager to look grand.`,
      'Two or more supported inferences with quotations (display of wealth, divine image, crowd appeal). Five AO3 marks.',
    ],
  },
  {
    n: 8,
    code: 'Q13',
    type: 'ocr_source_accuracy_5',
    marks: 5,
    text: 'How accurate is Passage A as an account of why Antony gave land to Cleopatra? [5 marks]',
    passage: {
      title: 'Passage A: Plutarch, Life of Antony 36',
      prov: 'A Greek biographer, writing about AD 100, describes Antony’s grants to Cleopatra (plain-English rendering).',
      text: `Antony then gave Cleopatra Phoenicia, Coele-Syria, Cyprus and a large part of Cilicia. He gave her also the balsam-growing part of Judaea and the part of Arabia held by the Nabataeans. These gifts angered the Romans, because Antony had already made many men kings and rulers of great provinces and had taken away the lands of many Roman allies.`,
    },
    tiers: [
      `Passage A says Antony gave land to Cleopatra because he loved her. This made the Romans angry. It is accurate because Plutarch knew about Antony.`,
      `Passage A says Antony gave Cleopatra land and that this ${q('angered the Romans')}. But Plutarch was writing 130 years later and he does not say what Antony gained. Antony needed money and ships from Egypt for his war with Parthia.`,
      `Passage A is only partly accurate. It is true that Antony gave Cleopatra former Ptolemaic lands such as Cyprus and parts of the Levant, but Plutarch makes it look like a lover’s gift that ${q('angered the Romans')}. Antony also needed Egypt’s money, grain and fleet for his war with Parthia, and he made many other kings, such as Herod, rulers of eastern lands. Plutarch was writing about AD 100, using sources written under Augustus, who had reason to blacken Antony, so the picture of a bewitched Antony is probably influenced by propaganda.`,
      'Full marks: a quotation tested against other evidence (Antony’s need for Egypt’s resources, other client kings) and provenance (Plutarch’s date, Augustan sources). Five AO3 marks.',
    ],
  },
  {
    n: 9,
    code: 'Q15*',
    type: 'ocr_depth_essay_20',
    marks: 20,
    text: '‘The Donations of Alexandria made war between Antony and Octavian certain.’ How far do you agree? In your answer you must use Passage A and the ancient sources you have studied. [20 marks]',
    passage: {
      title: 'Passage A: Silver denarius of Antony and Cleopatra, 32 BC (British Museum)',
      prov: 'Prescribed archaeological source: a Roman silver coin minted in the East in 32 BC to pay Antony’s soldiers before the Actium campaign (description).',
      text: `One side shows the head of Mark Antony with an Armenian tiara behind him and the Latin inscription: ‘ANTONI ARMENIA DEVICTA’ (‘Of Antony, Armenia conquered’). The reverse shows the bust of Cleopatra wearing a royal diadem, with a ship’s prow before her, and the Latin inscription: ‘CLEOPATRAE REGINAE REGUM FILIORUM REGUM’ (‘Of Cleopatra, Queen of Kings and of her sons who are kings’).`,
    },
    tiers: [
      `The Donations made Octavian angry because Antony gave Roman titles to Cleopatra and her children. Passage A is a coin calling her Queen of Kings. But Antony also divorced Octavia, so there were other causes of war too.`,
      `Passage A shows Antony and Cleopatra advertised her new royal titles on Roman pay coins, calling her ${q('Queen of Kings and of her sons who are kings')}. Octavian used this to turn Romans against Antony. However, Antony also divorced Octavia in 32 BC and Octavian seized Antony’s will, which also pushed them to war.`,
      `The Donations of Alexandria in 34 BC handed Octavian a powerful propaganda weapon, but they did not by themselves make war inevitable. Passage A is contemporary archaeological evidence — a silver denarius minted in 32 BC to pay Antony’s troops — proving that Antony openly promoted Cleopatra alongside himself as ${q('Queen of Kings and of her sons who are kings')}, while celebrating ${q('Armenia conquered')}. Unlike later literary accounts written under Augustus, this coin cannot be dismissed as Octavian’s invention: it shows how provocative Antony’s eastern titles looked to Roman senators who hated kingship. Even so, Passage A also reveals Antony’s practical purpose — funding his legions with Egyptian silver and celebrating a Roman victory in Armenia — rather than a plan to surrender Rome to Egypt. Other prescribed sources show that the decisive slide to war happened in 32 BC, two years after the Donations. Plutarch’s Life of Antony describes how the Second Triumvirate expired at the end of 33 BC, how Antony divorced Octavian’s sister Octavia, and how Octavian illegally seized and read Antony’s will from the Vestal Virgins, claiming Antony wished to be buried in Alexandria. Velleius Paterculus also records the defection of senior Romans like Plancus and Titius to Octavian. Both rivals wanted sole mastery of the Roman world. The Donations raised tension and supplied Octavian with slogans, but it was the breakdown of 32 BC — the divorce, the will and the rival ambitions of both men — that made war certain, so I agree only in part.`,
      'Full marks: contemporary prescribed archaeological source (32 BC denarius) and prescribed literary sources (Plutarch’s Life of Antony, Velleius Paterculus) evaluated for provenance (contemporary pay coin vs Augustan literary bias), balanced argument and clear judgement. Ten AO3 marks come from evaluating the sources.',
    ],
  },
  {
    n: 10,
    code: 'Q14',
    type: 'ocr_depth_explain_10',
    marks: 10,
    text: 'Explain why war was declared on Cleopatra and not on Antony in 32 BC. [10 marks]',
    tiers: [
      `Octavian did not want a civil war. So he said the war was against Cleopatra. She was a foreign queen. This was better for him.`,
      `Octavian declared war on Cleopatra because Romans did not want another civil war against a Roman. He said Cleopatra was a danger to Rome. The Senate also took away Antony’s powers.`,
      `War was declared on Cleopatra to hide the fact that it was a Roman civil war. After years of conflict, Romans were tired of fighting each other, so Octavian presented it as a war to defend Italy against a foreign queen. Dio says he performed the old fetial ceremony, throwing a spear into ground representing enemy land, as if declaring war on a foreign power. Octavian used Antony’s will, which asked for burial in Alexandria and named Caesarion, to say that Antony had been bewitched by Cleopatra. Antony was stripped of his powers, but he was not named as the enemy. Italy and the western provinces also swore an oath to Octavian. This approach let Octavian gain wide support while keeping his rival’s Roman supporters on side.`,
      'Full marks: two or more developed reasons (avoid civil war label, foreign-queen propaganda, fetial rite, will, oath of Italy) with exact detail. Five AO1 and five AO2 marks.',
    ],
  },
  {
    n: 11,
    code: 'Q12',
    type: 'ocr_source_learn_5',
    marks: 5,
    text: 'What can we learn from Passage A about Roman views of Cleopatra after the Battle of Actium? [5 marks]',
    passage: {
      title: 'Passage A: Horace, Odes 1.37',
      prov: 'A Roman poet, writing soon after Actium, celebrates the news of Cleopatra’s defeat (plain-English rendering).',
      text: `Now is the time to drink and to dance, for the queen was planning wild ruin for the Capitol and death for the empire. But scarcely one of her ships escaped the flames, and Caesar brought her mind, wild with Egyptian wine, to real fear. Yet she looked for a nobler end. She did not fear the sword like a woman, and she dared to look at her fallen palace with a calm face. She was not willing to be led in a proud triumph as a humble woman.`,
    },
    tiers: [
      `Horace says Cleopatra was a danger to Rome. He also says she died bravely. This shows he was glad she lost.`,
      `Passage A shows Romans saw Cleopatra as a threat, as she planned ${q('wild ruin for the Capitol')}. But it also shows some respect, as she ${q('looked for a nobler end')}.`,
      `Passage A shows that Romans saw Cleopatra as a threat to Rome: she planned ${q('wild ruin for the Capitol')} and was ${q('wild with Egyptian wine')}, a typical Roman image of foreign excess. It also shows relief and celebration, since ${q('now is the time to drink and to dance')}. Yet there is respect too, because she ${q('looked for a nobler end')} and refused to be led in a triumph.`,
      'Two or more supported inferences with quotations (threat to Rome, celebration and relief, grudging respect). Five AO3 marks.',
    ],
  },
  {
    n: 12,
    code: 'Q13',
    type: 'ocr_source_accuracy_5',
    marks: 5,
    text: 'How accurate is Passage A as an account of how Cleopatra died? [5 marks]',
    passage: {
      title: 'Passage A: Plutarch, Life of Antony 86',
      prov: 'A Greek biographer, writing about AD 100, describes Cleopatra’s death in 30 BC (plain-English rendering).',
      text: `Nobody knows the truth about how she died. Some say she took an asp, which was brought to her in a basket of figs and hidden under the leaves. Others say she kept poison in a hollow comb in her hair. No mark of poison was found on her body, though some say two tiny pricks were seen on her arm. Caesar, however, was so impressed by her courage that he allowed her to be buried in splendour beside Antony.`,
    },
    tiers: [
      `Passage A says nobody knows how she died. It says it was an asp. This is accurate because Plutarch was a historian.`,
      `Passage A is honest that ${q('nobody knows the truth')} and gives different stories. But Plutarch wrote 130 years later, so he could not see what happened. The asp story was the most famous one.`,
      `Passage A is partly accurate. It is honest to say ${q('nobody knows the truth')}, and Plutarch notes that ${q('no mark of poison was found')}, which makes the asp story doubtful. Horace, writing soon after, only says she was brave with snakes, and Plutarch was writing about AD 100. Octavian wanted Cleopatra for his triumph, so he had reason to report her death carefully, and the shortage of reliable witnesses means the story of the asp may be a later legend. Most historians accept that she died by suicide, but not the method.`,
      'Full marks: a quotation tested against other evidence (Horace, Octavian’s motive) and provenance (Plutarch’s date, honesty about doubt). Five AO3 marks.',
    ],
  },
]);

// ============================================================================
// EXPORT — merged into UNIT_LESSON_MOCK_QUESTIONS by mock_exam_bank_data.js (lazy import)
// ============================================================================
export const MOCK_BANK_OCR = {
  ocr_persian_empire: PERSIA,
  ocr_foundations_of_rome: ROME,
  ocr_alexander: ALEXANDER,
  ocr_cleopatra: CLEOPATRA,
};

export function getOcrMockQuestions(unitId, lessonId) {
  return (MOCK_BANK_OCR[unitId] && MOCK_BANK_OCR[unitId][lessonId]) || [];
}
