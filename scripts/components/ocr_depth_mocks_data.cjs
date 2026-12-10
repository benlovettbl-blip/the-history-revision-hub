/**
 * scripts/components/ocr_depth_mocks_data.cjs
 *
 * 3 Complete Standalone OCR J198 Depth Study Mock Papers & Green-Quoted Level-5 WAGOLLs each for:
 *   - ocr_alexander (J198/01 Section D — 45 Marks [0 SPaG], 45 mins; Q16–Q20*)
 *   - ocr_cleopatra (J198/02 Section C — 45 Marks [0 SPaG], 45 mins; Q11–Q15*)
 */

const q = (s) => `<mark class="ocr-quote-green">“${s}”</mark>`;

const OCR_DEPTH_META = {
  ocr_alexander: {
    unitId: 'ocr_alexander',
    courseTitle: 'Alexander the Great, 356–323 BC',
    paperCodeShort: 'J198/01 Sec D',
    sectionLabel: 'Section D: Alexander the Great, 356–323 BC',
    studyType: 'depth',
    qNums: ['16', '17', '18', '19', '20*'],
    accent: '#0f766e',
    marksBanner: '45 Marks (0 SPaG)',
    timeMins: 45,
  },
  ocr_cleopatra: {
    unitId: 'ocr_cleopatra',
    courseTitle: 'Cleopatra: Rome and Egypt, 69–30 BC',
    paperCodeShort: 'J198/02 Sec C',
    sectionLabel: 'Section C: Cleopatra: Rome and Egypt, 69–30 BC',
    studyType: 'depth',
    qNums: ['11', '12', '13', '14', '15*'],
    accent: '#4c1d95',
    marksBanner: '45 Marks (0 SPaG)',
    timeMins: 45,
  },
};

const ALEXANDER_MOCKS = [
  {
    baseId: 'ocr_alexander_mock_1',
    paperId: 'ocr_alexander_mock_1_paper',
    msId: 'ocr_alexander_mock_1_markscheme',
    paperLabel: 'Mock Paper 1',
    title: 'OCR J198/01 Sec D Mock Paper 1: Alexander’s Youth, Succession & Crossing to Asia (356–334 BC)',
    qDiscrete: {
      parts: [
        { letter: 'a', stem: 'Name the Macedonian royal city where King Philip II was assassinated in 336 BC.', marks: 1 },
        { letter: 'b', stem: 'State two ways Queen Olympias shaped Alexander’s upbringing or royal ambitions.', marks: 2 },
        { letter: 'c', stem: 'Give two military strengths of the reformed Macedonian phalanx Alexander inherited from Philip II.', marks: 2 },
      ],
      note: '1m per verified fact (Aegae; Molossian/Achilles descent & Zeus serpent stories / fierce dynastic defence at court; 5–6m sarissa pikes & full-time year-round drill/professional pay).',
      model: '<p>(a) Aegae. [1]</p><p>(b) Claiming Achilles as ancestor to inspire heroic rivalry [1], and telling stories of a serpent/Zeus linking Alexander to divine favour while defending his throne claim [1].</p><p>(c) Carrying 5–6 metre sarissa pikes [1], and fighting as full-time year-round drilled professionals paid by the crown [1].</p>',
    },
    sourceA: {
      title: 'Source A: Plutarch, Life of Alexander 2–3 (Prescribed Literary Source)',
      provenance: 'Greek biographer writing c. AD 100 describing traditions about Alexander’s birth in 356 BC (plain-English rendering).',
      text: 'Philip saw himself in a dream sealing Olympias’s womb with a seal bearing the image of a lion. Moreover, a serpent was once seen stretched beside Olympias as she slept, which cooled Philip’s affection towards her because he feared she was visited by a greater being. Alexander was born on the sixth day of the month Hecatombaeon, on which the great Temple of Artemis at Ephesus burned down—and eastern priests ran through Ephesus crying that the torch of Asia’s ruin had been lit that very day.',
    },
    qLearn: {
      stem: 'What can we learn from Source A about how ancient traditions portrayed Alexander’s character and destiny? [5]',
      note: 'Pure AO3 Limb 1 (0 provenance/reliability assessment). Award 2–3 supported inference chains from Source A details.',
      model:
        '<p>Source A reveals that ancient writers associated Alexander with exceptional courage and royal strength from birth: Philip dreamed of <mark class="ocr-quote-green">“a seal bearing the image of a lion”</mark>. Secondly, the <mark class="ocr-quote-green">“serpent”</mark> beside Olympias implies divine paternity and supernatural favour separating him from ordinary mortals. Finally, linking his birth to the <mark class="ocr-quote-green">“Temple of Artemis”</mark> burning presents Alexander retrospectively as a fated conqueror destined to overthrow <mark class="ocr-quote-green">“Asia”</mark>.</p>',
    },
    sourceB: {
      title: 'Source B: Silver Tetradrachm of King Lysimachus, c. 305–281 BC (Prescribed Numismatic Source)',
      provenance: 'Contemporary Hellenistic silver coin minted by Alexander’s former general Lysimachus, showing Alexander wearing the royal diadem and ram’s horn of Zeus-Ammon.',
      image: '/images/ocr_ancient/alexander_lysimachus_tetradrachm.jpg',
      imageAlt: 'Silver tetradrachm obverse of Lysimachus showing Alexander the Great in right profile with flowing hair, diadem, and curved ram horn of Zeus-Ammon',
      caption: 'Silver tetradrachm minted under Lysimachus displaying deified Alexander with the ram’s horn of Ammon (British Museum; CC BY-SA 4.0).',
      text: 'This silver coin depicts the late King Alexander in clean-shaven profile wearing a Hellenistic royal fillet (diadem) wrapped through thick locks beside the curved ram’s horn of the Egyptian god Zeus-Ammon.',
    },
    qAccuracy: {
      stem: 'Evaluate how accurate Source B is as evidence of Alexander’s own religious beliefs during his lifetime. [5]',
      note: 'Pure AO3 Limb 2 (genre/date/purpose + cross-checking). Must clarify Lysimachus struck it ~20+ years AFTER 323 BC to legitimise his own throne.',
      model:
        '<p>Source B accurately reflects real traditions connecting Alexander to Ammon: after marching across the desert to Siwa Oasis in 331 BC (<mark class="ocr-quote-green">Arrian 3.3–4; Plutarch 27</mark>), Alexander welcomed the oracle greeting him as son of Zeus-Ammon, even wearing divine robes at court feasts according to Ephippus. Thus, the coin’s <mark class="ocr-quote-green">curved ram’s horn</mark> and royal <mark class="ocr-quote-green">diadem</mark> capture genuine late-reign royal symbolism rather than mere invention.</p><p>However, as evidence of Alexander’s personal beliefs during his lifetime, the coin has key limits because it was minted posthumously around 305–281 BC by Successor king Lysimachus, two decades after Alexander’s death. Rather than documenting Alexander’s private piety, Lysimachus issued these prestigious coins to glorify his former master and borrow divine legitimacy in wars against rival Diadochi—whereas contemporary Macedonian tetradrachms minted by Alexander himself depicted Heracles rather than a horned self-portrait.</p>',
    },
    qExplain: {
      stem: 'Explain why Alexander defeated Persian forces at the Battle of the Granicus in 334 BC. [10]',
      note: 'Pure AO1 (5) + AO2 (5), 0 AO3 marks. Develop 3 tight factors with exact detail (Persian command error, Alexander’s bold river charge & cavalry wedge, Cleitus/Companion saving & disciplined phalanx).',
      model:
        '<p>First, divided Persian satrapal leadership gifted Alexander a decisive tactical advantage before battle opened. Ignoring Greek mercenary commander Memnon of Rhodes—who urged scorched-earth retreat to starve Alexander’s empty treasury—satraps Arsites and Spithridates recklessly packed twenty thousand Persian cavalry directly along the steep muddy riverbank, neutralizing their own mobility while pinning twenty thousand Greek mercenaries idly on higher ground behind them.</p><p>Second, Alexander executed bold, disciplined combined-arms tactics across the Granicus River in May 334 BC. Rejecting Parmenio’s cautious delay until dawn, Alexander launched Amyntas’s advance cavalry diagonally downstream to draw Persian squadrons off balance before charging personally at the head of his Companion wedge with long cornel-wood <mark class="ocr-quote-green">xyston</mark> spears, fighting hand-to-hand until rescued by Cleitus the Black as Spithridates raised his sword.</p><p>Finally, the steady advance of Macedonia’s <mark class="ocr-quote-green">sarissa</mark> phalanx broke Persian cohesion once cavalry fled. Surrounding Memnon’s isolated Greek mercenaries—who had been abandoned without orders—Alexander slaughtered most and sent two thousand in chains to Macedonia, securing Ionia and Sardis rapidly.</p>',
    },
    sourceC: {
      title: 'Source C: Diodorus Siculus, Library of History 16.93–94 (Prescribed Literary Source)',
      provenance: 'First-century BC Greek historian describing events at Aegae shortly before Philip II’s murder in 336 BC (plain-English rendering).',
      text: 'Attalus invited royal bodyguard Pausanias to dinner, plied him with unmixed wine, and handed him to muleteers for brutal abuse. When Pausanias complained bitterly, Philip condemned the outrage yet left Attalus unpunished because Attalus was kinsman to his new bride Cleopatra and commanded the advance guard sent to Asia. Instead Philip tried appeasing Pausanias with gifts and promotion. Furious at both Attalus and the king who denied him justice, Pausanias nurtured deep resentment until Philip walked unguarded into the theatre at Aegae.',
    },
    qEssay: {
      stem: '‘Personal court feuds were more important than Macedonian royal politics in explaining Philip II’s assassination in 336 BC.’ How far do you agree? In your answer you must use Source C and the ancient sources you have studied. [20]',
      note: '1:1:2 AO balance (10 marks AO3!). Must test Source C (Diodorus) against Plutarch Alex. 9–10 (Cleopatra-Eurydice wedding, Olympias, Alexander/Illyria exile, Pixodarus affair) and Justin/Arrian.',
      model:
        '<p>There is persuasive evidence across prescribed sources that personal vengeance fuelled Philip II’s assassination at Aegae in 336 BC, though royal dynastic politics entangled every personal grudge. Diodorus in Source C depicts Pausanias acting out of raw personal rage because Philip <mark class="ocr-quote-green">“left Attalus unpunished”</mark> and <mark class="ocr-quote-green">“denied him justice”</mark> after Attalus’s brutal humiliation of his bodyguard. Diodorus writes clearly and dramatically nearly three hundred years after events using fourth-century Greek histories like Ephorus or Diyllus; while his detailed narrative of gifts, promotion, and theatre ambush matches court practice, his literary focus narrows onto individual revenge tragedy and passes silently over wider Macedonian succession rivalries.</p><p>Indeed, Plutarch (Life of Alexander 9–10) provides vital complementary evidence demonstrating that Attalus’s feud stemmed directly from explosive royal marriage politics. Plutarch—whose biographical purpose around AD 100 was illuminating Alexander’s heroic yet fiery nature—recounts Philip’s 337 BC wedding to Macedonian noblewoman Cleopatra-Eurydice, where Attalus openly toasted the birth of a “legitimate heir”, mocking Alexander’s Epirote mother Olympias. After Alexander threw a goblet and fled with Olympias to Epirus and Illyria, the Pixodarus marriage affair deepened Philip’s mistrust towards Alexander’s friends. Plutarch even preserves suspicions that Olympias incited embittered Pausanias, and notes Alexander supposedly quoted Euripides’ <mark class="ocr-quote-green">Medea</mark> (“the giver, the bride, and the bridegroom”) before Philip’s death—though these later court rumours naturally grew around suspicious winners after 336 BC.</p><p>Justin and Arrian (1.25) reinforce political instability by linking Philip’s murder to the execution of the Lyncestian princes and Amyntas, showing rival Macedonian nobles feared Philip’s unchecked concentration of power alongside Persia’s Great King Darius III bribing rebels. Crucially, Source C itself admits political calculation stayed Philip’s hand: Philip spared Attalus precisely because Attalus led Macedonia’s <mark class="ocr-quote-green">“advance guard sent to Asia”</mark>. Overall, Pausanias’s personal fury provided the blade at Aegae, yet political tensions over Philip’s succession and Asian command both sparked the Attalus dispute and left Philip isolated—so both forces proved inseparable.</p>',
    },
  },

  {
    baseId: 'ocr_alexander_mock_2',
    paperId: 'ocr_alexander_mock_2_paper',
    msId: 'ocr_alexander_mock_2_markscheme',
    paperLabel: 'Mock Paper 2',
    title: 'OCR J198/01 Sec D Mock Paper 2: Issus, Tyre & Battle of Gaugamela (333–331 BC)',
    qDiscrete: {
      parts: [
        { letter: 'a', stem: 'Name the Phrygian city where Alexander untied or cut the mythical wagon knot in 333 BC.', marks: 1 },
        { letter: 'b', stem: 'State two siege methods Alexander used to capture the island fortress of Tyre in 332 BC.', marks: 2 },
        { letter: 'c', stem: 'Give two reasons Alexander marched across the desert to the Oracle of Amun at Siwa Oasis.', marks: 2 },
      ],
      note: '1m per fact (Gordium; stone causeway/mole, siege towers/battering rams, Cypriot/Phoenician navy sealing harbours; rivalling Perseus/Heracles + confirming divine sonship of Ammon/consultation).',
      model: '<p>(a) Gordium. [1]</p><p>(b) Building a stone causeway/mole out across the sea [1], and assembling Cypriot and Phoenician warships plus floating siege towers and battering rams [1].</p><p>(c) Rivalling mythical ancestors Perseus and Heracles who consulted Siwa [1], and seeking divine confirmation that Zeus-Ammon was his true father [1].</p>',
    },
    sourceA: {
      title: 'Source A: Arrian, The Campaigns of Alexander 2.24 (Prescribed Literary Source)',
      provenance: 'Second-century AD Greek historian drawing on Ptolemy and Aristobulus describes the fall of Tyre after seven months in 332 BC (plain-English rendering).',
      text: 'Alexander himself climbed alongside his Hypaspist guards onto the breached wall where the rams had shattered the stone. Once the Macedonians forced their way into narrow streets, their fury burst out after the bitter seven-month siege—and especially because Tyrians had slaughtered captured Macedonians openly atop the walls in sight of the camp and hurled their corpses into the sea. Nearly eight thousand defenders fell fighting; thirty thousand survivors including women and children were sold into slavery, while Alexander spared only the king and suppliants inside the Temple of Heracles.',
    },
    qLearn: {
      stem: 'What can we learn from Source A about Alexander’s conduct during and after the capture of Tyre? [5]',
      note: 'Pure AO3 Limb 1 (0 reliability judgement). Highlight personal bravery leading from front, extreme brutality/slavery, and selective religious clemency.',
      model:
        '<p>Source A shows Alexander led courageously from the most dangerous front line, personally climbing <mark class="ocr-quote-green">“alongside his Hypaspist guards onto the breached wall”</mark>. It also reveals ruthless collective punishment after resistance: his army killed <mark class="ocr-quote-green">“eight thousand”</mark> defenders and sold <mark class="ocr-quote-green">“thirty thousand survivors”</mark> into slavery. Yet it further shows selective religious respect, since Alexander deliberately <mark class="ocr-quote-green">“spared only the king and suppliants”</mark> seeking sanctuary in the Temple of Heracles.</p>',
    },
    sourceB: {
      title: 'Source B: The Alexander Mosaic, House of the Faun, Pompeii (Prescribed Archaeological Source)',
      provenance: 'Roman floor mosaic crafted c. 100 BC from an earlier Greek Hellenistic painting depicting Alexander (left) charging Darius III (centre) at Issus.',
      image: '/images/ocr_ancient/alexander_cover_mosaic.jpg',
      imageAlt: 'Mosaic from Pompeii showing bareheaded Alexander charging on horseback at left across fallen fighters toward Darius III standing in a four-horse chariot beneath upright pikes',
      caption: 'Pompeii Alexander Mosaic illustrating Alexander’s decisive cavalry charge against Darius III at Issus (c. 100 BC copy, Public Domain).',
      text: 'This monumental mosaic shows bareheaded wide-eyed Alexander riding forward from the left past a dead tree and Macedonians lowering pikes towards King Darius III standing high in his war chariot while Persian guards flee rightwards.',
    },
    qAccuracy: {
      stem: 'Evaluate how accurate Source B is as evidence of Alexander’s battles against Darius III. [5]',
      note: 'Pure AO3 Limb 2. Highlight matching details (personal cavalry charge at Darius, phalanx sarissas, Darius fleeing in chariot) vs artistic medium limits (Pompeii luxury floor copy c. 200 years later heroising bareheaded Alexander).',
      model:
        '<p>Source B accurately reflects genuine Macedonian battle tactics recorded in Arrian (2.11, 3.14) and Plutarch (Alex. 20, 33): long Macedonian <mark class="ocr-quote-green">sarissa</mark> pikes rise over Alexander’s phalanx pinning the centre while Alexander charges personally towards Darius’s distinctive elevated royal chariot, causing Persian horses and drivers to wheel into panic flight.</p><p>Nevertheless, its reliability is constrained by artistic convention and later patron taste. Created around 100 BC as a dramatic Roman floor mosaic inside a luxury Pompeii townhouse copying an earlier Hellenistic court painting (possibly by Philoxenus of Eretria), it omits army scale, dust, terrain obstacles, and Darius’s serious tactical flanking threats—heroically spotlighting Alexander fighting bareheaded amidst intense dramatic pathos rather than giving an objective military plan.</p>',
    },
    qExplain: {
      stem: 'Explain why Alexander founded new cities such as Alexandria in Egypt during his campaigns. [10]',
      note: 'Pure AO1:5 + AO2:5 (0 AO3). Cover 3 analytical pillars: military garrisons/communication hubs along supply lines, trade & economic wealth (e.g. Alexandria Egypt harbour/Canopus), and Greek/Macedonian civic prestige.',
      model:
        '<p>First, founding cities across conquered lands served urgent military and strategic needs. Stations like Alexandria-in-Aria (Herat), Alexandria Eschate on the Jaxartes, and settlements across Bactria and the Punjab acted as fortified garrison towns housing veterans, mercenaries, and wounded soldiers—guarding vulnerable mountain passes, river crossings, and fragile supply routes linking Macedonia to advancing front lines.</p><p>Second, cities like Alexandria in Egypt (founded early 331 BC between Lake Mareotis and the Mediterranean near Pharos Island) unlocked vast commercial trade. Designed personally by architect Deinocrates to replace ruined Tyre as the eastern Mediterranean’s prime grain and papyrus port, Alexandria connected Nile river barges safely behind an offshore breakwater, concentrating wealth inside royal treasuries while welcoming Greek and Egyptian merchants.</p><p>Finally, establishing polis-style cities with Greek temples, agoras, and gymnasia projected Alexander’s personal glory as a Hellenistic king and civilising founder—securing loyal urban centres that outlived his death.</p>',
    },
    sourceC: {
      title: 'Source C: Babylonian Astronomical Diary Tablet (BM 36761, British Museum — Prescribed Archaeological Source)',
      provenance: 'Contemporary cuneiform clay tablet compiled by Babylonian astronomer-priests recording events of September–October 331 BC.',
      image: '/images/ocr_ancient/alex_babylon_diary_gaugamela.jpg',
      imageAlt: 'Fractured reddish-brown baked clay cuneiform astronomical diary tablet BM 36761 in the British Museum',
      caption: 'Babylonian Astronomical Diary BM 36761 recording the lunar eclipse and Battle of Gaugamela (331 BC, British Museum; CC BY-SA 4.0).',
      text: '“Month VI [Ululu], night of the 13th [20 September 331 BC]: a lunar eclipse occurred; Jupiter set and Saturn was visible. On the 24th day [1 October 331 BC], in the morning, the King of the World [Alexander] stood opposite the king’s troops at Arbela [Gaugamela]; they fought each other and a heavy defeat of the king’s troops was inflicted. The troops of the king abandoned their king and fled to their cities. In Month VII, the King of the World entered Babylon in peace.”',
    },
    qEssay: {
      stem: '‘Alexander’s tactical discipline on the battlefield was more important than Darius III’s mistakes in explaining Macedonian victory at Gaugamela in 331 BC.’ How far do you agree? In your answer you must use Source C and the ancient sources you have studied. [20]',
      note: '1:1:2 AO weighting (10m AO3!). Evaluate Source C (contemporary independent Babylonian priestly diary showing swift collapse/abandonment + peaceful Babylon surrender) alongside Arrian 3.9–15 & Plutarch Alex. 31–33 (scythed chariots, Bessus’s left gap, night rest vs Darius’s panic flight & rigid chariot field).',
      model:
        '<p>Both Alexander’s disciplined combined-arms tactics and Darius III’s decisive errors shaped Macedonian triumph at Gaugamela on 1 October 331 BC, yet Alexander’s battlefield mastery proved the primary catalyst. Contemporary Source C—Babylonian Astronomical Diary BM 36761—offers remarkably objective evidence free from later Greek hero-worship because Babylonian astronomer-priests compiled daily sky observations at the time: they record simply that <mark class="ocr-quote-green">“a heavy defeat of the king’s troops was inflicted”</mark> on 1 October, causing Darius’s army to scatter so Alexander <mark class="ocr-quote-green">“entered Babylon in peace”</mark> weeks later. Because Source C omits tactical detail, historians turn to Arrian (3.9–15) and Plutarch (<mark class="ocr-quote-green">Alexander</mark> 31–33).</p><p>Arrian—writing c. AD 150 from eye-witness officers Ptolemy and Aristobulus—reveals brilliant tactical foresight inside Alexander’s camp. Unlike Darius keeping troops standing under arms all night in fear of surprise attack, Alexander let his soldiers rest thoroughly, stationed a flexible second reserve phalanx line facing backward against encirclement, and marched obliquely rightwards off Darius’s smoothed terrain. Light Agrianians javelin-men calmly broke Persian scythed chariots while phalangites parted ranks cleanly, exposing a sudden gap on Persia’s left when Bessus’s Bactrian cavalry shifted sideways—allowing Alexander’s Companion wedge to strike straight at Darius, while Parmenio held the hard-pressed left until reinforcements turned.</p><p>Nevertheless, Plutarch and Arrian also show serious Persian blunders that magnified Alexander’s timing: Darius waited passively after Issus while Alexander rested in Egypt, picked an open plain yet failed to disrupt Alexander’s night bridge over the Tigris, and above all panicked first when Alexander’s wedge broke near his chariot—validating Source C’s plain statement that Persian <mark class="ocr-quote-green">“troops... abandoned their king”</mark> once Darius fled towards Arbela. While Arrian naturally heroises Alexander via Ptolemy’s memoirs, Darius’s strategic passivity and premature flight clearly compounded Macedonia’s unmatched tactical discipline. Overall, Alexander won primarily through superior flexibility and wedge precision exploiting Darius’s critical loss of nerve.</p>',
    },
  },

  {
    baseId: 'ocr_alexander_mock_3',
    paperId: 'ocr_alexander_mock_3_paper',
    msId: 'ocr_alexander_mock_3_markscheme',
    paperLabel: 'Mock Paper 3',
    title: 'OCR J198/01 Sec D Mock Paper 3: Persianisation, Mutinies & Death at Babylon (330–323 BC)',
    qDiscrete: {
      parts: [
        { letter: 'a', stem: 'Name the Indian river where Alexander’s troops refused to march further east in 326 BC.', marks: 1 },
        { letter: 'b', stem: 'State two Persian customs or policies Alexander adopted that alienated veteran Macedonians after 330 BC.', marks: 2 },
        { letter: 'c', stem: 'Name two prominent Macedonian commanders or courtiers executed or killed in inner-circle crises between 330 and 328 BC.', marks: 2 },
      ],
      note: '1m per fact (Hyphasis / Beas; Persian royal tunic/diadem, proskynesis bowing, recruiting Persian Epigoni/Companions/Susa marriages; Philotas, Parmenio, Cleitus the Black).',
      model: '<p>(a) The River Hyphasis (Beas). [1]</p><p>(b) Wearing elements of Persian royal dress such as the diadem and tunic [1], and attempting to introduce court proskynesis / enrolling Persian Epigoni youths into the army [1].</p><p>(c) Philotas (or his father Parmenio) [1] and Cleitus the Black [1].</p>',
    },
    sourceA: {
      title: 'Source A: Arrian, The Campaigns of Alexander 7.8–11 (Prescribed Literary Source)',
      provenance: 'Second-century AD Greek historian describes the mutiny of Macedonian veterans at Opis in 324 BC (plain-English rendering).',
      text: 'When Alexander announced at Opis that age-worn or injured Macedonians would be discharged home with rich pay, the soldiers grew resentful—thinking he now preferred his newly trained Asian youths (“Successors”) wearing Macedonian arms. Shouting angrily that he should dismiss every last one of them and campaign henceforth alongside his father Ammon, Alexander leaped furiously from the platform, ordered thirteen ringleaders executed, and locked himself inside his palace transferring guard duties to Persians until weeping Macedonians begged outside to be taken back.',
    },
    qLearn: {
      stem: 'What can we learn from Source A about the relationship between Alexander and his veteran soldiers by 324 BC? [5]',
      note: 'Pure AO3 Limb 1. Identify wounded resentment over Asian Epigoni troops, mockery of Alexander’s divine pretensions, and deep mutual dependence / dramatic temper.',
      model:
        '<p>Source A reveals deep jealousy and distrust among veteran Macedonians, who feared Alexander <mark class="ocr-quote-green">“preferred his newly trained Asian youths”</mark> after decades of loyal service. It also reveals open mockery of Alexander’s claim to divine sonship, as shouting soldiers told him to fight with <mark class="ocr-quote-green">“his father Ammon”</mark>. Finally, it shows mutual dependency beneath severe conflict: after executing <mark class="ocr-quote-green">“thirteen ringleaders”</mark>, Alexander turned to <mark class="ocr-quote-green">“Persians”</mark>, breaking stubborn veterans until they wept for reconciliation.</p>',
    },
    sourceB: {
      title: 'Source B: Marble Sarcophagus from Sidon (“The Alexander Sarcophagus”, c. 320–310 BC — Prescribed Archaeological Source)',
      provenance: 'Carved Pentelic marble sarcophagus discovered in the royal necropolis of Sidon (Phoenicia), displaying Alexander wearing a lion-scalp helmet riding in combat beside Macedonian and Persian warriors.',
      image: '/images/ocr_ancient/alex_sarcophagus_sidon.jpg',
      imageAlt: 'Carved white marble Alexander Sarcophagus in museum glass case showing Greek and Persian cavalry fighting in high relief along the side panel',
      caption: 'The Alexander Sarcophagus from Sidon portraying Alexander with lion-scalp helmet in combat alongside Greeks and Persians (c. 320 BC, CC BY-SA 4.0).',
      text: 'Carved in high marble relief near the end of the fourth century BC for a Phoenician patron, one side depicts Alexander mounted at left charging through Greek and Persian cavalry and foot soldiers while the opposite panel shows Macedonians and Persians hunting lions together.',
    },
    qAccuracy: {
      stem: 'Evaluate how accurate Source B is as evidence of Alexander’s rule over Greeks and Persians. [5]',
      note: 'Pure AO3 Limb 2. MUST clarify this was NOT Alexander’s tomb (likely Abdalonymus, Phoenician king of Sidon installed by Alexander!) while praising contemporary fourth-century iconography of joint hunting & fighting.',
      model:
        '<p>Source B provides valuable near-contemporary fourth-century evidence aligning with historical accounts: depicting <mark class="ocr-quote-green">Greeks and Persians side by side</mark> in a shared <mark class="ocr-quote-green">royal lion hunt</mark> and riding together in combat reflects Alexander’s genuine late-reign drive for elite cooperation—seen in Susa’s 324 BC mass marriages and his Opis banquet prayer for harmony between Macedonians and Persians (<mark class="ocr-quote-green">Arrian 7.11</mark>).</p><p>However, as strict evidence of Alexander’s actual rule, Source B has clear limits: despite its modern nickname, it was NOT Alexander’s tomb, but the luxury burial chest of a local Phoenician ruler (widely identified as King Abdalonymus of Sidon, appointed by Alexander after Issus). Commissioned to celebrate the patron’s personal loyalty and prestige alongside the victorious conqueror, its idealised marble reliefs omit fierce Macedonian hatred toward Persianisation—visible in the murders of Cleitus, Callisthenes, and the Opis mutiny.</p>',
    },
    qExplain: {
      stem: 'Explain why tensions grew between Alexander and leading Macedonians between 330 and 324 BC. [10]',
      note: 'Pure AO1:5 + AO2:5 (0 AO3). Cover 3 distinct strands: Persian royal dress/proskynesis insult, military replacement fears (Epigoni/Bactrian cavalry/Susa), and court autocracy/paranoia (Philotas/Parmenio/Cleitus/Pages).',
      model:
        '<p>First, Alexander’s adoption of Persian royal regalia and ceremony deeply offended proud Macedonian companions accustomed to traditional comrade-kingship. Wearing the white-and-purple diadem, Persian tunic, and especially demanding <mark class="ocr-quote-green">proskynesis</mark> (prostrating or bowing down before the king) at Bactra in 327 BC struck Greeks like Callisthenes as sacrilegious worship reserved for gods—confirming veteran fears that victory over Darius was turning Alexander into an Eastern autocrat.</p><p>Second, military and dynastic integration threatened veterans’ status and rewards. Enrolling thirty thousand young Persian “Successors” (<mark class="ocr-quote-green">Epigoni</mark>) in Macedonian armour, promoting Persian nobles into the Companion cavalry, and marrying Susa princesses in 324 BC triggered outrage at Opis because battle-scarred soldiers feared losing honour, booty, and primacy inside their own army.</p><p>Finally, bitter inner-circle purges destroyed mutual trust: executing Philotas and assassinating veteran general Parmenio (330 BC), spearing old rescuer Cleitus while drunk (328 BC), and executing Page conspirators alongside Callisthenes left court nobles fearful and resentful.</p>',
    },
    sourceC: {
      title: 'Source C: Arrian, The Campaigns of Alexander 7.25 — Quoting the Royal Journals (Prescribed Literary Source)',
      provenance: 'Second-century AD Greek historian quotes court records kept in Babylon during Alexander’s final illness in June 323 BC (plain-English rendering).',
      text: 'The Royal Journals state that Alexander feasted and drank heavily at Medius’s house, then bathed and slept. On the following day he dined again with Medius and drank far into the night before fever seized him. Over several days he continued making daily sacrifices and discussing upcoming Arabian naval orders from his bed, even when carried across the river in a litter, though fever steadily worsened until he lost speech. When veteran soldiers demanded entry fearing he was already dead, Alexander lay silent, lifting his eyes slightly and beckoning faintly as ranks filed past before dying shortly thereafter.',
    },
    qEssay: {
      stem: '‘The ancient sources fail to provide a reliable explanation of why Alexander died in Babylon in 323 BC.’ How far do you agree? In your answer you must use Source C and the ancient sources you have studied. [20]',
      note: '1:1:2 AO balance (10m AO3!). Test Royal Journals / Arrian 7.25 against Plutarch Alex. 75–77, Diodorus 17.117–118, Antipater/Iolaus poison rumour & Successor propaganda, plus battle wounds/alcohol/malaria fever.',
      model:
        '<p>While ancient accounts of Alexander’s death in June 323 BC contain suspicious later rumours and literary embellishment, they nonetheless preserve coherent, credible clinical evidence pointing towards natural illness rather than total unreliability. Source C—preserved by Arrian (7.25) from the contemporary <mark class="ocr-quote-green">Royal Journals</mark>—records an unmistakable twelve-day medical progression: heavy drinking at <mark class="ocr-quote-green">“Medius’s house”</mark>, escalating daily <mark class="ocr-quote-green">“fever”</mark>, continuing morning sacrifices, progressive loss of speech, and a silent farewell parade before death. Because these court diaries were likely compiled very close to events inside Babylon rather than invented decades afterwards, their core timeline of progressive fever carries exceptional weight—further corroborated independently by Plutarch (<mark class="ocr-quote-green">Alexander</mark> 75–77) consulting the same Journals.</p><p>However, both Source C and rival authors reveal serious weaknesses that limit complete certainty. Arrian admits he selects Ptolemy and Aristobulus to portray a dutiful commander planning his Arabian fleet until his final breath—suspiciously omitting darker court divisions. Conversely, Diodorus (17.117–118), Justin, and whispers mentioned reluctantly by Plutarch and Arrian record poison allegations blaming Alexander’s fearful regent Antipater in Macedonia, claiming Antipater’s son Iolaus slipped toxic mule-hoof-carried spring water into Alexander’s wine at Medius’s banquet.</p><p>Assessing provenance explains why these stories clash: poison tales emerged only years after 323 BC amidst savage Diadochi civil wars, serving Perdiccas and Olympias as convenient propaganda to blacken Antipater’s son Cassander—and practically no classical poison mimics a twelve-day intermittent fever with alert speech days into illness. Meanwhile, Alexander’s exhausted body carried severe old chest wounds from Malli and Gaza, heavy Gedrosian strain, unrestrained wine feasts, and mosquito-ridden Babylonian marshes likely carrying malaria or typhoid. Thus, filtering out post-323 BC political smear campaigns reveals that the Royal Journals in Arrian and Plutarch remain largely reliable on a fatal natural fever, so I mostly disagree.</p>',
    },
  },
];

const CLEOPATRA_MOCKS = [
  {
    baseId: 'ocr_cleopatra_mock_1',
    paperId: 'ocr_cleopatra_mock_1_paper',
    msId: 'ocr_cleopatra_mock_1_markscheme',
    paperLabel: 'Mock Paper 1',
    title: 'OCR J198/02 Sec C Mock Paper 1: Accession, Julius Caesar & Rome (69–44 BC)',
    qDiscrete: {
      parts: [
        { letter: 'a', stem: 'Name Cleopatra VII’s father who relied on Roman bribes and Gabinius’s army to regain Alexandria in 55 BC.', marks: 1 },
        { letter: 'b', stem: 'State two ways Cleopatra built popularity or legitimacy with native Egyptian subjects early in her reign.', marks: 2 },
        { letter: 'c', stem: 'Name the two young brothers whom Cleopatra married in turn under Ptolemaic dynastic tradition.', marks: 2 },
      ],
      note: '1m per fact (Ptolemy XII Auletes; speaking native Egyptian/learning 9 languages, attending Buchis bull ceremony/identifying as Isis-Hathor, patronising Egyptian temples; Ptolemy XIII & Ptolemy XIV).',
      model: '<p>(a) Ptolemy XII Auletes. [1]</p><p>(b) Learning and speaking native Egyptian unlike earlier Ptolemies [1], and honouring Egyptian religious cults such as the Buchis bull / presenting herself as Isis [1].</p><p>(c) Ptolemy XIII [1] and Ptolemy XIV [1].</p>',
    },
    sourceA: {
      title: 'Source A: Carved Sandstone Relief at the Temple of Hathor, Dendera (Prescribed Archaeological Source)',
      provenance: 'Contemporary monumental temple relief on the rear exterior wall of Hathor’s Temple at Dendera in Upper Egypt (40s–30s BC).',
      image: '/images/ocr_ancient/cleo_dendera_stone.jpg',
      imageAlt: 'Egyptian limestone temple relief carving showing Cleopatra VII on the left holding a sistrum behind Caesarion wearing the tall double crown of Egypt making incense offerings',
      caption: 'Dendera Temple relief showing Cleopatra VII (left) behind Caesarion wearing the Pharaonic Double Crown (Public Domain).',
      text: 'Carved in timeless pharaonic proportions, Cleopatra VII stands behind her young son Ptolemy XV Caesarion holding sacred rattles while Caesarion appears as a full-grown pharaoh wearing the Double Crown of Upper and Lower Egypt beneath royal hieroglyphic cartouches.',
    },
    qLearn: {
      stem: 'What can we learn from Source A about how Cleopatra presented herself and her dynasty to Egyptian subjects? [5]',
      note: 'Pure AO3 Limb 1 (visual details only, 0 reliability assessment). Focus on pharaonic continuity/religious piety, divine Isis links, and promoting Caesarion as legitimate adult male heir.',
      model:
        '<p>Source A demonstrates that Cleopatra deliberately portrayed herself as an authentic native Egyptian pharaoh and living deity rather than a foreign Macedonian Greek: she wears <mark class="ocr-quote-green">“timeless pharaonic proportions”</mark> and traditional temple insignia while honouring Hathor-Isis. Equally, it proves she used public temple stone to secure her dynasty’s future by elevating infant <mark class="ocr-quote-green">“Caesarion”</mark> as a full-grown male co-ruler wearing <mark class="ocr-quote-green">“the Double Crown of Upper and Lower Egypt”</mark> with inscribed <mark class="ocr-quote-green">“royal hieroglyphic cartouches”</mark> pleasing powerful Upper Egyptian priests.</p>',
    },
    sourceB: {
      title: 'Source B: Cicero, Letter to Atticus 15.15 (Prescribed Literary Source)',
      provenance: 'Private Latin letter written in June 44 BC by Roman senator Marcus Tullius Cicero to his intimate friend Atticus, months after Caesar’s murder (plain-English rendering).',
      text: 'I detest the Queen! Ammonius, her agent and guarantor, knows well I have just cause. The promises she made to me concerned scholarly and literary books fitting for my standing, which I could openly mention in public. As for her agent Sara, besides being a rascal I found him insolent towards me; I only saw him once at my house, when I asked what he wanted and he said he was looking for Atticus. As for the Queen’s own arrogance while staying in the gardens across the Tiber, I cannot recall it without deep bitterness.',
    },
    qAccuracy: {
      stem: 'Evaluate how accurate Source B is as evidence of how Romans viewed Cleopatra during her stay in Rome (46–44 BC). [5]',
      note: 'Pure AO3 Limb 2. Highlight rare contemporary 44 BC private frankness vs Cicero’s personal hurt over unreturned books + senatorial anti-monarchy prejudice vs Caesar/Cassius Dio contrasting honours.',
      model:
        '<p>Source B holds exceptionally high reliability as raw, contemporary evidence of conservative senatorial hostility because Marcus Tullius Cicero wrote privately to close friend Atticus in June 44 BC—immediately after events, free from later imperial flattery. His candid fury—<mark class="ocr-quote-green">“I detest the Queen!”</mark> and anger at <mark class="ocr-quote-green">“arrogance”</mark>—authentically confirms elite resentment towards foreign monarchs living ostentatiously in Caesar’s villa across the Tiber.</p><p>However, Cicero does not represent every Roman view. First, personal pettiness coloured his judgement: Cleopatra’s aides Ammonius and Sara had insulted his dignity and broken promises regarding Alexandrian <mark class="ocr-quote-green">“scholarly and literary books”</mark>. Second, Suetonius (<mark class="ocr-quote-green">Caesar</mark> 52) and Cassius Dio (43.27) confirm Julius Caesar himself and loyal Caesarians honoured Cleopatra with treaties and a golden statue inside the Temple of Venus Genetrix.</p>',
    },
    qExplain: {
      stem: 'Explain why Cleopatra defeated Ptolemy XIII and secured Egypt’s throne during the Alexandrian War (48–47 BC). [10]',
      note: 'Pure AO1:5 + AO2:5 (0 AO3). Cover 3 clear pillars: Cleopatra’s bold entry & legal claim in Ptolemy XII’s will, Roman intervention by Julius Caesar + relief army under Mithridates of Pergamum, and Ptolemy XIII/Pothinus/Achillas strategic mistakes.',
      model:
        '<p>First, Cleopatra seized the initiative through bold personal diplomacy backed by legal standing under Ptolemy XII’s will. Expelled by Pothinus and Achillas in 48 BC after raising mercenaries at Pelusium, she famously smuggled herself by small boat past royal blockades inside Alexandria’s palace to face Julius Caesar directly—reminding Caesar of her father’s Roman-guaranteed will naming her joint heir alongside young Ptolemy XIII, and quickly winning Caesar’s political and personal support.</p><p>Second, Pothinus and Achillas fatally overplayed their hand against Rome. By murdering fleeing general Pompey on the beach to flatter Caesar, then demanding debts insolently and besieging Caesar’s small force inside Alexandria’s Royal Quarter, Ptolemy XIII’s ministers forced Caesar into backing Cleopatra regardless of his personal feelings.</p><p>Finally, Roman reinforcements settled military power decisively in spring 47 BC. Holding the burnt harbour and Pharos causeway until Mithridates of Pergamum marched across Syria with Egyptian-Jewish allies, Caesar outflanked and crushed Ptolemy XIII’s troops along the Nile—leaving Ptolemy drowned in armour, Arsinoe IV captured, and Cleopatra co-ruling securely with boy brother Ptolemy XIV.</p>',
    },
    sourceC: {
      title: 'Source C: Plutarch, Life of Caesar 48–49 (Prescribed Literary Source)',
      provenance: 'Greek biographer writing c. AD 100 describes Cleopatra’s secret arrival before Julius Caesar in Alexandria, 48 BC (plain-English rendering).',
      text: 'Taking only one trusted friend, Apollodorus the Sicilian, Cleopatra boarded a tiny skiff and landed near the royal palace just as dusk fell. Since slipping past guards otherwise looked impossible, she stretched out inside a bedding sack; Apollodorus tied it up with a leather strap and carried her straight through the palace gates to Caesar. People say Caesar was captivated immediately by this clever boldness, later fell completely under her charm, reconciled her to her brother in joint rule, and lingered until Pothinus sparked fierce palace warfare.',
    },
    qEssay: {
      stem: '‘Cleopatra survived as ruler of Egypt between 48 and 44 BC mainly through Roman military strength rather than her own political skill.’ How far do you agree? In your answer you must use Source C and the ancient sources you have studied. [20]',
      note: '1:1:2 AO balance (10m AO3!). Weigh Roman legions (Alexandrian War, 3 remaining legions under Rufio, Caesar’s recognition/gold statue) vs Cleopatra’s agency (sack gamble in Source C, Cassius Dio 42.44 speech/charm, Nile grain diplomacy, Dendera/Isis legitimacy, survival after March 44 BC). Avoid clichés.',
      model:
        '<p>Cleopatra’s survival between 48 and 44 BC required both her sharp political nerve and decisive Roman military force, yet Roman legions ultimately kept her throne secure against domestic rivals. Source C—Plutarch (<mark class="ocr-quote-green">Life of Caesar</mark> 48–49)—dramatises her personal audacity through the famous <mark class="ocr-quote-green">“bedding sack”</mark> gamble winning Caesar over through <mark class="ocr-quote-green">“clever boldness”</mark> and charm. Writing c. AD 100 as a moral biographer fascinated by dramatic character portraits, Plutarch naturally highlights romantic personality ahead of military logistics—yet his closing remark that <mark class="ocr-quote-green">“Pothinus sparked fierce palace warfare”</mark> inadvertently reveals how helpless Cleopatra remained without Roman arms once Alexandrian mobs and Achillas’s 20,000 soldiers besieged the palace.</p><p>Indeed, Cassius Dio (42.44–45) and Suetonius (<mark class="ocr-quote-green">Julius Caesar</mark> 52) reinforce both the weight of Roman power and her calculated use of it. Dio—a third-century AD Roman senator alert to high politics—credits Cleopatra’s cultivated speech and beauty alongside Caesar’s hard military intervention, yet shows clearly that Egypt’s fate hinged on Mithridates of Pergamum’s relief army breaking Ptolemy XIII at the Nile, after which Caesar left three Roman legions under Rufio in Alexandria to shield her and young Ptolemy XIV. Likewise, Suetonius records her stately Nile barge tour and Roman recognition while warning she stayed cautious enough to withdraw silently from Rome once Caesar’s murder in March 44 BC exposed her vulnerability—confirmed by Cicero’s hostile private remark (<mark class="ocr-quote-green">Atticus</mark> 15.15) condemning her presence across the Tiber.</p><p>Yet reducing Cleopatra to a mere Roman puppet overlooks immense skill inside Egypt itself. Contemporary Dendera temple reliefs (Source A pattern) and Egyptian religious dedications show her carefully projecting pharaonic authority and elevating Caesarion to lock native priestly loyalty while using Egypt’s unmatched grain harvests and gold to make herself indispensable to Rome’s civil war leaders. Overall, Cleopatra’s brilliance won Caesar’s partnership and stabilised Egyptian loyalty, yet without Roman legions crushing Achillas, Ptolemy XIII, and Arsinoe IV, political skill alone could not have saved her crown.</p>',
    },
  },

  {
    baseId: 'ocr_cleopatra_mock_2',
    paperId: 'ocr_cleopatra_mock_2_paper',
    msId: 'ocr_cleopatra_mock_2_markscheme',
    paperLabel: 'Mock Paper 2',
    title: 'OCR J198/02 Sec C Mock Paper 2: Mark Antony, Tarsus & Donations of Alexandria (44–32 BC)',
    qDiscrete: {
      parts: [
        { letter: 'a', stem: 'Name the city in Cilicia on the River Cydnus where Cleopatra met Mark Antony in 41 BC.', marks: 1 },
        { letter: 'b', stem: 'Name the Roman wife Antony married under the Pact of Brundisium (40 BC) AND either twin born to Cleopatra after Tarsus.', marks: 2 },
        { letter: 'c', stem: 'State two eastern territories or royal titles awarded during the Donations of Alexandria in 34 BC.', marks: 2 },
      ],
      note: '1m per fact (Tarsus; Octavia Minor + Alexander Helios or Cleopatra Selene; Caesarion "King of Kings", Cleopatra "Queen of Kings", Armenia/Media/Parthia, Syria/Cilicia/Cyprus/Cyrene).',
      model: '<p>(a) Tarsus. [1]</p><p>(b) Octavia Minor [1] and Alexander Helios (or Cleopatra Selene) [1].</p><p>(c) Cleopatra titled “Queen of Kings” and Caesarion “King of Kings” [1], plus eastern realms like Syria, Cyprus, Cilicia, Armenia or Cyrene awarded to her children [1].</p>',
    },
    sourceA: {
      title: 'Source A: Bronze Coin of Cleopatra VII and Infant Caesarion, Minted at Paphos, Cyprus (Prescribed Numismatic Source)',
      provenance: 'Contemporary Cypriot bronze coin minted under Cleopatra’s rule after 47 BC showing the draped queen cradling her infant son.',
      image: '/images/ocr_ancient/cleo_cyprus_coin_obv.jpg',
      imageAlt: 'Dark patinated bronze coin obverse depicting Cleopatra VII draped right holding baby Caesarion at her chest with sceptre behind shoulder',
      caption: 'Bronze coin minted in Cyprus depicting Cleopatra holding infant Caesarion with royal sceptre (British Museum; Public Domain).',
      text: 'Minted in Ptolemaic Cyprus after Julius Caesar restored the island to Egyptian control, the coin portrays Cleopatra draped as Hellenistic queen holding infant Ptolemy XV Caesarion against her shoulder with a royal sceptre behind her.',
    },
    qLearn: {
      stem: 'What can we learn from Source A about Cleopatra’s political aims and image as queen? [5]',
      note: 'Pure AO3 Limb 1. Highlight dynastic motherhood + royal sceptre authority + advertising restoration of lost Ptolemaic territory (Cyprus).',
      model:
        '<p>Source A reveals that Cleopatra deliberately combined maternal dynastic imagery with sovereign royal power: she appears draped carrying <mark class="ocr-quote-green">“royal sceptre”</mark> while holding <mark class="ocr-quote-green">“infant Ptolemy XV Caesarion”</mark>, presenting herself simultaneously as ruler and guardian of a secure male heir. Furthermore, minting this imagery in <mark class="ocr-quote-green">“Ptolemaic Cyprus”</mark> advertised her restoration of ancestral Egyptian overseas empire across the eastern Mediterranean.</p>',
    },
    sourceB: {
      title: 'Source B: Plutarch, Life of Antony 26–27 (Prescribed Literary Source)',
      provenance: 'Greek biographer writing c. AD 100 describes Cleopatra’s arrival up the River Cydnus to meet Mark Antony at Tarsus, 41 BC (plain-English rendering).',
      text: 'Cleopatra sailed up the River Cydnus inside a barge with a gilded stern, purple sails spread wide, and silver oars beating in time to flutes, pipes, and harps. She herself reclined beneath an embroidered golden canopy adorned like Aphrodite in a painting, fanned by boys dressed like Cupids while her finest maids wore costumes of Nereids and Graces. Rare spices scented the banks as crowds shouted that Aphrodite had come to feast with Dionysus for the good of Asia.',
    },
    qAccuracy: {
      stem: 'Evaluate how accurate Source B is as an explanation of why Mark Antony formed a partnership with Cleopatra in 41 BC. [5]',
      note: 'Pure AO3 Limb 2. Evaluate spectacular display/Dionysus-Aphrodite appeal vs Plutarch’s romantic dramatic lens omitting urgent Parthian war cash/grain/shipping realities.',
      model:
        '<p>Source B accurately reflects how Cleopatra harnessed theatre and shared religious symbolism to sway Antony: identifying herself as <mark class="ocr-quote-green">“Aphrodite”</mark> arriving to meet Antony’s Eastern cult of <mark class="ocr-quote-green">“Dionysus”</mark> deliberately displayed Egypt’s dizzying gold, <mark class="ocr-quote-green">“purple sails, and silver oars”</mark> to an ambitious triumvir desperate for eastern allies.</p><p>Nevertheless, Plutarch wrote around AD 100 in moralising biographical style, exaggerating theatrical enchantment while masking cold political calculation. Antony—summoning Cleopatra to Tarsus primarily to investigate rumours of help given to Cassius—desperately needed Egypt’s vast grain reserves, Mediterranean warships, and silver treasury to pay restive legions and launch his planned invasion of Parthia, whereas Cleopatra needed Roman protection to purge her surviving sister Arsinoe IV and hold Cyrene and Cyprus.</p>',
    },
    qExplain: {
      stem: 'Explain why the Donations of Alexandria (34 BC) damaged Mark Antony’s political support in Rome. [10]',
      note: 'Pure AO1:5 + AO2:5 (0 AO3). Cover 3 analytical pillars: offending Roman pride by giving away Roman-won provinces/titles, celebrating a foreign Egyptian "triumph" over Armenia outside Rome, and undermining traditional Roman family values via Octavia/Caesarion.',
      model:
        '<p>First, the Donations outraged Roman senatorial and public opinion because Antony appeared to carve up eastern provinces won by Roman blood for a foreign Ptolemaic queen and her non-Roman children. Proclaiming Cleopatra “Queen of Kings” and granting Syria, Phoenicia, Cyprus, and nominal Armenia and Media to Alexander Helios, Cleopatra Selene, and Ptolemy Philadelphus violated traditional senatorial control over foreign territories.</p><p>Second, crowning Caesarion “King of Kings” and declaring him Julius Caesar’s true biological son directly threatened Octavian’s sole political legitimacy as Caesar’s adopted heir (“Divi Filius”)—giving Octavian urgent motive to attack Antony before eastern support solidified.</p><p>Finally, Antony compounded anger by staging a lavish quasi-triumphal procession through Alexandria after seizing Artavasdes of Armenia—breaking sacred Roman tradition that triumphs belonged solely in Rome’s Capitoline street—while neglecting faithful Roman wife Octavia, helping Octavian brand Antony un-Roman.</p>',
    },
    sourceC: {
      title: 'Source C: Silver Denarius of Mark Antony and Cleopatra VII, 32 BC (Prescribed Numismatic Source)',
      provenance: 'Contemporary silver coin struck at a mobile eastern mint in 32 BC to pay Antony’s Roman legions before the Actium campaign.',
      image: '/images/ocr_ancient/cleo_armenia_denarius_obv.jpg',
      imageAlt: 'Worn silver Roman denarius of 32 BC showing Mark Antony profile head facing right with trace inscription rim',
      caption: 'Silver Denarius of 32 BC naming Antony (“ARMENIA DEVICTA”) & reverse portrait “CLEOPATRAE REGINAE REGUM FILIORUM REGUM” (BM; CC BY-SA 4.0).',
      text: 'The obverse displays Antony bare-headed facing right beside an Armenian tiara with Latin legend “ANTONI ARMENIA DEVICTA” (“Antony, Armenia conquered”); the reverse portrays diademed Cleopatra beside a warship’s prow inscribed “CLEOPATRAE REGINAE REGUM FILIORUM REGUM” (“Of Cleopatra, Queen of Kings and of her sons who are kings”).',
    },
    qEssay: {
      stem: '‘Cleopatra’s influence over Mark Antony was the main cause of the breakdown between Antony and Octavian by 32 BC.’ How far do you agree? In your answer you must use Source C and the ancient sources you have studied. [20]',
      note: '1:1:2 AO weighting (10m AO3!). Weave 32 BC denarius (Source C) + Plutarch Ant. 30–33, 53–59 (Octavia rejection, will seizure) + Velleius 2.82–83 (Plancus/Titius) + Cassius Dio.',
      model:
        '<p>Cleopatra’s high-profile eastern partnership with Mark Antony certainly provided the explosive political flashpoint between Antony and Octavian, yet mutual ambition for sole Roman mastery made war unavoidable by 32 BC. Contemporary Source C—a silver denarius minted directly in 32 BC to pay Antony’s Roman legions—proves Antony openly advertised his eastern dynasty before Roman troops rather than hiding it as mere slander: placing diademed Cleopatra alongside the royal title <mark class="ocr-quote-green">“Queen of Kings and of her sons who are kings”</mark> on Roman military coinage visibly confirmed senatorial fears documented in the Donations of Alexandria. Because this coin was struck physically in 32 BC rather than composed later under imperial hindsight, it refutes claims that Octavian invented Antony’s eastern titles—yet the obverse <mark class="ocr-quote-green">“Armenia conquered”</mark> equally shows Antony celebrating himself as a conquering Roman imperator backed by Egyptian silver, not a helpless victim.</p><p>Literary prescribed sources confirm that rival Roman power politics, not Cleopatra alone, shattered the Triumvirate in 33–32 BC. Plutarch (<mark class="ocr-quote-green">Life of Antony</mark> 30–33, 53–59)—whose dramatic purpose contrasts Roman manly duty against luxurious excess—records that Antony’s rejection of his dutiful wife Octavia at Athens (35 BC) and formal divorce (32 BC) broke the final tie holding the Pact of Brundisium together once the Triumvirate legally expired at the end of 33 BC. Crucially, Plutarch shows Octavian seizing the initiative illegally by capturing Antony’s sealed will from the Vestal Virgins and reading aloud its pledge of Alexandrian burial, turning neutral Roman opinion hostile even as Plancus and Titius defected.</p><p>Velleius Paterculus (2.82–83)—writing under Tiberius as a loyal imperial officer praising Octavian’s order—similarly blames Cleopatra’s influence alongside Antony’s humiliating Parthian failure (36 BC), yet overlooks Octavian’s deliberate elimination of fellow triumvir Lepidus and Sextus Pompeius leaving just two armed rivals standing. Overall, Cleopatra’s alliance handed Octavian devastating public ammunition, yet I agree only in part: naked competition between Antony and Octavian for undisputed Roman supremacy made conflict inevitable by 32 BC.</p>',
    },
  },

  {
    baseId: 'ocr_cleopatra_mock_3',
    paperId: 'ocr_cleopatra_mock_3_paper',
    msId: 'ocr_cleopatra_mock_3_markscheme',
    paperLabel: 'Mock Paper 3',
    title: 'OCR J198/02 Sec C Mock Paper 3: Propaganda, Actium & Death in Alexandria (32–30 BC)',
    qDiscrete: {
      parts: [
        { letter: 'a', stem: 'Name the Roman admiral who blockaded Antony’s fleet at Actium in 31 BC.', marks: 1 },
        { letter: 'b', stem: 'State two factors that explain why Antony and Cleopatra’s fleet failed at the Battle of Actium (September 31 BC).', marks: 2 },
        { letter: 'c', stem: 'Name two Roman poets whose surviving works celebrated Octavian’s triumph over Cleopatra.', marks: 2 },
      ],
      note: '1m per verified fact (Marcus Vipsanius Agrippa; disease/blockade shrinking crews, Plancus/Dellius defecting with battle plans, heavier ships outmanoeuvred by Liburnians, planned breakout/flight of Cleopatra’s 60 ships followed by Antony; Virgil & Horace).',
      model: '<p>(a) Marcus Agrippa. [1]</p><p>(b) Agrippa’s supply blockade and malaria reduced Antony’s rowers and forced him to burn ships [1], and Agrippa’s lighter agile warships surrounded heavy vessels once Dellius deserted with plans / Cleopatra sailed south [1].</p><p>(c) Virgil [1] and Horace [1].</p>',
    },
    sourceA: {
      title: 'Source A: Silver Tetradrachm Portrait of Cleopatra VII, Ascalon Mint (Prescribed Numismatic Source)',
      provenance: 'Contemporary silver coin minted in eastern Levantine city Ascalon (first century BC) bearing Cleopatra VII’s profile portrait.',
      image: '/images/ocr_ancient/cleo_portrait_coin_ascalon.jpg',
      imageAlt: 'Silver coin portrait of Cleopatra VII in right profile with distinctive melon hairstyle, royal diadem ribbon, and bold curved nose',
      caption: 'Silver tetradrachm of Cleopatra VII from Ascalon depicting her Hellenistic diadem and realistic profile (British Museum; Public Domain).',
      text: 'Framed by a dotted circular rim, this Hellenistic silver tetradrachm shows Cleopatra VII wearing a broad royal diadem through braided melon-style hair gathered into a bun, presenting firm royal features.',
    },
    qLearn: {
      stem: 'What can we learn from Source A about how Cleopatra presented herself as a Hellenistic monarch? [5]',
      note: 'Pure AO3 Limb 1. Highlight continuity with royal Ptolemaic/Hellenistic coin traditions (broad diadem, silver coinage authority, realistic authoritative features rather than passive beauty).',
      model:
        '<p>Source A reveals that Cleopatra projected traditional Greek Macedonian sovereignty across eastern cities: she wears a <mark class="ocr-quote-green">“broad royal diadem”</mark> and neat <mark class="ocr-quote-green">“melon-style hair”</mark> echoing powerful Ptolemaic queens before her. Moreover, choosing stark, resolute features—a firm chin and aquiline nose rather than idealised Roman softness—shows she sought to look like a serious, authoritative <mark class="ocr-quote-green">“Hellenistic monarch”</mark> commanding respect on official silver trade currency.</p>',
    },
    sourceB: {
      title: 'Source B: Velleius Paterculus, Roman History 2.84–85 (Prescribed Literary Source)',
      provenance: 'Roman senator and former army officer writing under Emperor Tiberius c. AD 30 describes the Battle of Actium in 31 BC (plain-English rendering).',
      text: 'The fleet of Octavian was brisk, seasoned, and eager, whereas Antony’s ships held weak crews wracked by hunger and disease—many rowers missing so officers impressed travellers along Greek roads. When battle joined on 2 September, soldiers on Octavian’s side fought loyally for Caesar and Italy, while Antony’s side depended on foreign mercenaries. Cleopatra took the lead in fleeing across the waves with sixty Egyptian ships, and Antony chose to follow the runaway queen rather than stay with his loyal soldiers fighting on.',
    },
    qAccuracy: {
      stem: 'Evaluate how accurate Source B is as an account of the Battle of Actium (31 BC). [5]',
      note: 'Pure AO3 Limb 2 (ZERO cliché "Augustan propaganda"! Tie Velleius specifically to writing under Tiberius AD 30 as an imperial loyalist contrasting Antony’s "flight" with Plutarch Ant. 64–68 breakout strategy/centurion loyalty).',
      model:
        '<p>Source B accurately captures genuine logistical weaknesses crippling Antony before battle: historian Velleius Paterculus writes convincingly that Antony’s crews suffered <mark class="ocr-quote-green">“hunger and disease”</mark> with missing rowers after Agrippa’s brilliant naval blockade seized Methone, Patrae, and grain convoys (confirmed by Plutarch <mark class="ocr-quote-green">Antony</mark> 62–64).</p><p>However, Velleius’s account of the battle itself is heavily slanted by political loyalty: writing around AD 30 as a senator and officer under Octavian’s stepson Tiberius, Velleius simplifies a complex naval fight into loyal Italians defeating cowardly <mark class="ocr-quote-green">“runaway”</mark> foreigners. Plutarch (<mark class="ocr-quote-green">Antony</mark> 64–68) instead preserves stronger tactical evidence—showing Cleopatra carried Egypt’s treasure and fitted warship sails deliberately for a planned emergency <mark class="ocr-quote-green">breakout</mark> once land routes failed, while Antony’s scarred centurions wept loyally even as he left.</p>',
    },
    qExplain: {
      stem: 'Explain why Octavian declared war on Cleopatra rather than on Mark Antony in 32 BC. [10]',
      note: 'Pure AO1:5 + AO2:5 (0 AO3). Cover 3 clear pillars: avoiding distasteful Roman civil war, using ancient fetial foreign-war ceremony & Antony’s will to paint Antony as bewitched/un-Roman, and uniting Italy/western oaths cleanly against an eastern monarch.',
      model:
        '<p>First, declaring war exclusively upon Cleopatra allowed Octavian to disguise a bitter struggle between rival Roman factions as a patriotic defence against foreign invasion. Exhausted by decades of civil bloodshed since Julius Caesar crossed the Rubicon in 49 BC, ordinary Italians and senators recoiled from another fratricidal war against fellow Roman legions—so targeting Egypt made mobilisation vastly more palatable.</p><p>Second, framing Cleopatra as a dangerous eastern threat exploited Roman fears of kingship and cultural corruption. Conducting the archaic <mark class="ocr-quote-green">fetial</mark> spear ceremony outside Rome’s Temple of Bellona (Cassius Dio 50.4), reading Antony’s seized will aloud to prove he allegedly promised Roman lands and burial in Alexandria, and highlighting Donations titles cast Antony not as an equal citizen rival but as an obsessed prisoner of an eastern queen.</p><p>Finally, naming Cleopatra left reluctant Antonian senators and Italy’s western towns—who swore Octavian an oath of allegiance in 32 BC—able to desert Antony honourably without feeling like traitors to their former consul.</p>',
    },
    sourceC: {
      title: 'Source C: Horace, Odes 1.37 (Prescribed Literary Source)',
      provenance: 'Roman lyric poet Quintus Horatius Flaccus celebrating news of Alexandria’s fall and Cleopatra’s death shortly after 30 BC (plain-English rendering).',
      text: 'Now is the time to drink, now to strike the earth with free feet! Earlier it was wrong to bring forth ancient wine while a crazed queen plotted wild ruin against Rome’s Capitol and death for the empire alongside her diseased flock of filthy men, drunk on sweet fortune. Yet her madness cooled when scarcely one ship escaped the flames, and Caesar turned her mind wild with Egyptian wine to real fear. Still, seeking a nobler end, she did not shrink from the sword like a timid woman nor sail to hidden shores; she dared view her fallen palace calmly and grasped fierce serpents to drink black poison bravely—too proud to be led unqueened in Caesar’s lofty triumph!',
    },
    qEssay: {
      stem: '‘Roman poets and historians depict Cleopatra chiefly as a dangerous foreign threat rather than an admired, skilful queen.’ How far do you agree? In your answer you must use Source C and the ancient sources you have studied. [20]',
      note: '1:1:2 AO weighting (10m AO3!). Evaluate Source C (Horace Odes 1.37 complex dual turn: "crazed queen" -> "nobler end / unqueened triumph refusal") alongside Virgil Aeneid 8 (monstrous eastern gods vs Roman Apollo), Velleius 2.84–87 (hostile yet calm suicide), Plutarch Ant. 27, 72–86 (charm, dignity & royal burial) & Ascalon/Dendera visual record.',
      model:
        '<p>While Roman writers consistently portrayed Cleopatra as an alarming foreign menace to Rome’s survival, several prescribed sources also grudgingly admired her intelligence, resilience, and defiant royal dignity. Contemporary poet Horace in Source C (<mark class="ocr-quote-green">Odes</mark> 1.37), writing swiftly around 30–23 BC under Augustus’s patron Maecenas, captures this remarkable duality within a single poem: opening with celebratory invective against a <mark class="ocr-quote-green">“crazed queen”</mark> drunk on wine plotting <mark class="ocr-quote-green">“wild ruin against Rome’s Capitol”</mark>, Horace suddenly pivots towards awe as she rejects surrender, faces her palace calmly, and grasps serpents rather than <mark class="ocr-quote-green">“be led unqueened in Caesar’s lofty triumph”</mark>. Because Horace wrote contemporary celebratory verse praising Octavian’s rescue of the state, his closing respect for her <mark class="ocr-quote-green">“nobler end”</mark> stands out as striking evidence that educated Romans struggled not to admire her courage.</p><p>Conversely, Virgil (<mark class="ocr-quote-green">Aeneid</mark> 8.675–731) and Velleius Paterculus (2.82–87) push far harsher alien hostility. Crafting Rome’s national epic under Augustus, Virgil reduces Cleopatra at Actium to an unnamed “Egyptian wife” surrounded by barking Anubis deities fleeing before Apollo, sacrificing nuance to celebrate Roman cosmic order. Yet even loyalist Velleius admits Cleopatra met death without womanish fear, while Cicero’s uncensored June 44 BC letter (<mark class="ocr-quote-green">Atticus</mark> 15.15) proves fierce Roman hatred of foreign <mark class="ocr-quote-green">“arrogance”</mark> existed long before Actium.</p><p>Plutarch (<mark class="ocr-quote-green">Life of Antony</mark> 27, 72–86), writing as a Greek biographer c. AD 100 more detached from Augustan politics, provides the richest counterbalance: he praises her effortless mastery of nine languages, notes her genuine Egyptian administration, and describes her dignified royal death dressed in golden regalia forcing Octavian to grant magnificent burial. Paired with authoritative Ascalon silver portraits and Dendera pharaonic stone reliefs, real Egyptian governance stood behind Roman stereotypes. Overall, Roman sources overwhelmingly framed Cleopatra as an exotic threat whenever praising Rome’s victory, yet Horace and Plutarch prove admiration for her courage and skill survived deeply beneath hostile rhetoric.</p>',
    },
  },
];

module.exports = { OCR_DEPTH_META, ALEXANDER_MOCKS, CLEOPATRA_MOCKS };
