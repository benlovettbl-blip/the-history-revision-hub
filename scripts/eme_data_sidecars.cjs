/**
 * Stage 2 Unit 6: `early_modern_empires` — Sidecars
 * (Thinking Labs, Spotlights, Glossary, Teacher Guidance, Timeline, Mind Map, Literary Companion, Key Individuals)
 */

const KS3_SCAFFOLDING = {
  unitId: 'early_modern_empires',
  version: 1,
  lessons: {
    l1_ottoman_empire_suleiman: {
      archetype: 'chronological_causal_web',
      nodes: [
        {
          index: 0,
          stageRef: '[1.1, 1.3]',
          hint: 'Check [1.1, 1.3]: How did cannons, warships, and Janissaries win territory?',
          check: 'Mehmed II used bronze cannons and overland warships to take Constantinople in 1453, while Janissaries won Mohács (1526) and Barbarossa ruled Mediterranean seas.',
        },
        {
          index: 1,
          stageRef: '[1.2]',
          hint: 'Check [1.2]: Pair the devshirme levy with the millet system and 1492 welcome.',
          check: 'Devshirme trained salaried officials and Janissaries on merit, while millets let Christians and Jews keep local courts for tax and welcomed 1492 Sephardic refugees.',
        },
        {
          index: 2,
          stageRef: '[1.3–1.5]',
          hint: 'Check [1.3–1.5]: Connect Suleiman’s Kanun laws, Hurrem Sultan, and Mimar Sinan.',
          check: 'Suleiman’s written Kanun codes curbed corrupt judges, Hurrem Sultan advised and wrote to foreign kings, and Sinan built colleges, kitchens, and mosques.',
        },
      ],
      links: [
        { from: 0, to: 1, label: 'Conquered trade crossroads required flexible multi-faith rule.' },
        { from: 1, to: 2, label: 'Merit, written Kanun law, and public charity kept provinces loyal.' },
      ],
      prompts: [
        {
          id: 'counterfactual',
          stageRef: '[1.2, 1.5]',
          hint: 'Compare Ottoman millet toleration with Europe’s sixteenth-century wars of religion.',
          check: 'Forcing conversion would have triggered endless Christian and Jewish revolts across the Balkans and Middle East, draining tax silver and armies.',
        },
        {
          id: 'bottomSource',
          stageRef: '[1.2]',
          hint: 'Look at what skills expelled Spanish Jews brought to Salonika and Istanbul.',
          check: 'Welcoming 1492 Sephardic refugees added skilled doctors, printers, and cloth merchants, strengthening Ottoman cities while Spain lost talent.',
        },
      ],
    },
    l2_mughal_india_akbar_nur_jahan: {
      archetype: 'd3_geo_significance_matrix',
      map: {
        viewBox: '0 0 680 265',
        pins: [
          {
            id: 'panipat',
            num: 1,
            x: 315.8,
            y: 87.1,
            label: 'Panipat (1526)',
            group: 'primary',
            stageRef: '[2.1]',
            hint: 'Check [2.1]: How did Babur defeat Ibrahim Lodi’s larger army here?',
            check: 'Chained 700 ox-carts with Ottoman-style bronze cannons and matchlocks, founding the Mughal Empire.',
            mapLabel: 'Panipat',
            labelPos: 'right',
          },
          {
            id: 'fatehpur_sikri',
            num: 2,
            x: 322.5,
            y: 111.9,
            label: 'Fatehpur Sikri',
            group: 'secondary',
            stageRef: '[2.2]',
            hint: 'Check [2.2]: What hall did Akbar build here for open debates?',
            check: 'The Ibadat Khana hosted Muslim, Hindu, Jain, Zoroastrian, and Jesuit thinkers under Sulh-i-kul.',
            mapLabel: 'Fatehpur Sikri',
            labelPos: 'left',
          },
          {
            id: 'agra',
            num: 3,
            x: 325.8,
            y: 111.0,
            label: 'Agra Capital',
            group: 'primary',
            stageRef: '[2.4–2.5]',
            hint: 'Check [2.4–2.5]: Link Nur Jahan’s court and Shah Jahan’s monument.',
            check: 'Imperial heartland where Nur Jahan ruled as co-sovereign and Shah Jahan raised the white marble Taj Mahal.',
            mapLabel: 'Agra',
            labelPos: 'right',
          },
          {
            id: 'surat',
            num: 4,
            x: 276.6,
            y: 173.7,
            label: 'Surat Port',
            group: 'secondary',
            stageRef: '[2.3]',
            hint: 'Check [2.3]: What prized goods left Gujarat’s busiest port?',
            check: 'Printed Indian cottons, silk, and indigo traded for Arab, Ottoman, and European silver.',
            mapLabel: 'Surat',
            labelPos: 'left',
          },
          {
            id: 'dhaka',
            num: 5,
            x: 443.7,
            y: 146.5,
            label: 'Dhaka (Bengal)',
            group: 'primary',
            stageRef: '[2.3]',
            hint: 'Check [2.3]: Why did traders call Dhaka’s finest cloth “woven wind”?',
            check: 'Ultra-fine handwoven muslin and Bengal silk powered Mughal India’s ~25% share of global output.',
            mapLabel: 'Dhaka',
            labelPos: 'right',
          },
        ],
      },
      cells: {
        sig_0: {
          stageRef: '[2.2]',
          hint: 'Check [2.2]: Connect jizya abolition, Sulh-i-kul, and Todar Mal’s land survey.',
          check: 'Score 5/5: Abolishing the jizya tax in 1564, welcoming Hindu mansabdars, hosting Fatehpur Sikri debates, and measuring fair taxes kept 100 million subjects stable.',
        },
        sig_1: {
          stageRef: '[2.4]',
          hint: 'Check [2.4] and Source D: What physical items prove Nur Jahan’s sovereignty?',
          check: 'Score 4/5: Issuing sealed royal farmans, stamping silver rupees in her name at Patna, and leading troops on elephant-back in 1626 marked extraordinary female co-rule.',
        },
        sig_2: {
          stageRef: '[2.3, 2.5]',
          hint: 'Check [2.3, 2.5]: Pair Dhaka muslin and Surat ports with the Taj Mahal.',
          check: 'Score 5/5: Producing roughly a quarter of global output drew worldwide silver into Agra and funded masterpieces like Shah Jahan’s Taj Mahal before British rule.',
        },
      },
      prompts: [
        {
          id: 'verdict',
          stageRef: '[2.5]',
          hint: 'Explain why stable inclusive rule and textile wealth reinforced each other.',
          check: 'Peaceful roads and fair land taxes under Sulh-i-kul let weavers in Dhaka and merchants in Surat thrive, making Mughal India an economic giant.',
        },
      ],
    },
    l3_ming_qing_china_silver: {
      archetype: 'living_graph',
      points: [
        { score: 9, hint: 'Check [3.1]: Zheng He’s 200+ ships reached Melaka, Calicut, and Malindi in East Africa.', check: 'Score ~9 (bold outward Ming diplomacy and trade across the entire Indian Ocean).' },
        { score: 3, hint: 'Check [3.2]: Beijing and border costs halted fleets after 1433, then Mongol capture in 1449 sealed the shift.', check: 'Score ~3 (state sea fleets stopped after 1433 and the 1449 northern shock led officials to rebuild the Great Wall and hide logs).' },
        { score: 8, hint: 'Check [3.3]: The 1580s Single Whip silver tax pulled Japanese and Peruvian silver into China.', check: 'Score ~8 (strong global economic pull through Manila silver, Jingdezhen porcelain, tea, and silk).' },
        { score: 7, hint: 'Check [3.4]: Kangxi expanded into Inner Asia while welcoming Jesuit astronomers at court.', check: 'Score ~7 (huge continental expansion paired with selective openness to foreign science).' },
        { score: 6, hint: 'Check [3.5]: Guangzhou port rules managed Western ships while tea and porcelain led world trade.', check: 'Score ~6 (regulated coastal trade on China’s own confident terms—not isolation).' },
      ],
      prompts: [
        {
          id: 'closingPrompt',
          stageRef: '[3.3, 3.5]',
          hint: 'Look at what still flowed into China after 1433 even without Ming warships sailing abroad.',
          check: 'The graph stays high after 1580 because Single Whip silver demand, Jingdezhen porcelain, silk, and tea kept China central to global trade.',
        },
      ],
    },
    l4_renaissance_print_science: {
      archetype: 'consequence_shockwave_audit',
      nodes: [
        {
          index: 0,
          stageRef: '[4.1–4.2]',
          hint: 'Check [4.1–4.2]: Pair Gutenberg’s 20 million books with Greek and Islamic texts.',
          check: 'Movable type cut book prices across 200 towns by 1500, multiplying Greek texts and Arabic science like Ibn al-Haytham’s 1572 printed Book of Optics.',
        },
        {
          index: 1,
          stageRef: '[4.3–4.4]',
          hint: 'Check [4.3–4.4]: Link Vesalius, Copernicus (1543), and Galileo’s Moon drawings (1610).',
          check: 'Exact printed woodcuts let Vesalius correct anatomy, Copernicus print his heliocentric model, and Galileo’s telescope sketches survive even the 1633 Inquisition trial.',
        },
        {
          index: 2,
          stageRef: '[4.5]',
          hint: 'Check [4.5]: Combine London’s Royal Society, Newton’s Principia (1687), and Merian.',
          check: 'Empirical experiments became the standard of proof, backing Newton’s universal gravity and Maria Sibylla Merian’s 1705 Suriname fieldwork plates.',
        },
      ],
      prompts: [
        {
          id: 'verdictPrompt',
          stageRef: '[4.5]',
          hint: 'Weigh fast book copying against the new habit of testing every claim by observation.',
          check: 'Cheap printing made rapid sharing possible, yet the empirical method lasted longest because it permanently replaced blind trust in ancient books with testable proof.',
        },
      ],
    },
    l5_aztec_inca_spanish_conquest: {
      archetype: 'centrepiece_source_halo',
      hotspots: [
        {
          num: 1,
          xPct: 83,
          yPct: 45,
          label: 'Malintzin pointing',
          stageRef: '[5.2]',
          hint: 'Look at the tall woman standing beside Cortés and pointing actively.',
          check: 'Malintzin stands upright at the visual heart of negotiations, proving her Maya and Nahuatl diplomacy shaped every alliance.',
        },
        {
          num: 2,
          xPct: 68,
          yPct: 48,
          label: 'Cortés seated',
          stageRef: '[5.2]',
          hint: 'Compare Cortés’s size and posture with the Indigenous leaders facing him.',
          check: 'Cortés sits opposite equal negotiating lords rather than towering alone as a sole conqueror.',
        },
        {
          num: 3,
          xPct: 44,
          yPct: 44,
          label: 'Tlaxcalan lords',
          stageRef: '[5.2]',
          hint: 'Notice the feathered crests and white cloaks of the Indigenous leaders on the left.',
          check: 'Proud Tlaxcalan nobles choose a strategic alliance against Aztec tribute—showing tens of thousands of Indigenous warriors made conquest possible.',
        },
        {
          num: 4,
          xPct: 48,
          yPct: 84,
          label: 'Diplomatic gifts',
          stageRef: '[5.2, 5.4]',
          hint: 'Look along the bottom edge at the trussed deer, birds, and food piles.',
          check: 'Generous diplomatic supplies show Tlaxcala hosting and sustaining Cortés’s expedition, painted later to secure Spanish royal tax rights.',
        },
      ],
      prompts: [
        {
          id: 'closingPrompt',
          stageRef: '[5.2, 5.4]',
          hint: 'Contrast what Tlaxcalan artists highlighted with what Spanish letters boasted about.',
          check: 'Spanish letters stressed tiny European armies and steel swords, whereas the Lienzo de Tlaxcala proves Malintzin’s diplomacy and Tlaxcalan armies were decisive.',
        },
      ],
    },
    l6_early_modern_global_comparison: {
      archetype: 'historian_extract_audit',
      cells: {
        r0_c1: {
          stageRef: '[6.3]',
          hint: 'Check [6.3]: Name European breakthroughs stressed by the Traditional View.',
          check: 'Columbus’s 1492 crossing, Gutenberg’s printing press, Galileo and Newton’s science, Ortelius’s atlas, and Dutch/English ocean ships.',
        },
        r0_c2: {
          stageRef: '[6.2, 6.4]',
          hint: 'Check [6.2, 6.4]: Name global economic and connected facts stressed by Pomeranz and Subrahmanyam.',
          check: 'Qing China and Mughal India holding over 50% of world output in 1700, Potosí silver flowing into Asian workshops, and Europe’s debt to Arabic optics and Asian paper.',
        },
        r1_c1: {
          stageRef: '[6.1, 6.4]',
          hint: 'Check [6.1, 6.4]: What huge Asian strengths does Eurocentrism leave out?',
          check: 'Leaves out Ottoman millet endurance, Mughal Dhaka muslin, Qing China’s 200 million people, and why silver refused to stay in Europe.',
        },
        r1_c2: {
          stageRef: '[6.3, 6.5]',
          hint: 'Check [6.3, 6.5]: What real European advantages by 1700 must modern accounts still note?',
          check: 'Must still acknowledge Europe’s growing command of Atlantic and Pacific sea lanes and scientific institutions that helped fuel change after 1750.',
        },
      },
      prompts: [
        {
          id: 'verdictPrompt',
          stageRef: '[6.4–6.5]',
          hint: 'Weigh Europe’s ocean shipping against Asia’s manufacturing lead in 1700.',
          check: 'The Modern Global View is stronger for 1700 because reading Britain’s 1850 empire backwards hides the fact that Qing China and Mughal India still produced over half of world output.',
        },
      ],
    },
  },
};

const STAGE_ANSWERS_CURATED = {
  "l1_ottoman_empire_suleiman": [
    {
      "stage": 1,
      "passage": [
        {
          "hint": "Cast-bronze siege cannons",
          "bullet": "Ottoman oxen hauled giant bronze cannons to Constantinople’s walls for fifty-three days → smashed medieval defences"
        },
        {
          "hint": "Overland warship bypass",
          "bullet": "Mehmed II dragged wooden warships overland on greased logs past the harbour chain → broke through 29 May 1453"
        },
        {
          "hint": "Strait trade bridge",
          "bullet": "Making Istanbul his seat and Hagia Sophia a mosque ended Byzantium → gave sultans Europe’s bridge to Asia"
        }
      ],
      "context": [
        {
          "hint": "Two-piece bronze engineering",
          "bullet": "Later Ottoman guns like the 1464 Dardanelles Bombard screwed together in two parts → showed skilled foundry metalwork"
        },
        {
          "hint": "Venetian portrait diplomacy",
          "bullet": "Mehmed II invited Venetian artist Gentile Bellini to Istanbul in 1480 → claimed prestige across Muslim and Christian courts"
        }
      ],
      "stems": [
        {
          "badge": "BRONZE ARTILLERY",
          "stem": "Mehmed II broke Constantinople’s stone walls in 1453 by pairing giant bronze cannons with..."
        },
        {
          "badge": "HARBOUR BYPASS",
          "stem": "Dragging warships overland on greased logs proved decisive because it let Ottoman troops..."
        },
        {
          "badge": "STRAIT CROSSROADS",
          "stem": "Capturing Istanbul transformed Ottoman wealth and power because holding this narrow strait..."
        }
      ],
      "watch_out": "Constantinople did not vanish in 1453 — renamed Istanbul in Turkish speech, it stayed a thriving multi-faith trade city."
    },
    {
      "stage": 2,
      "passage": [
        {
          "hint": "Forced devshirme levy",
          "bullet": "Agents took Balkan Christian boys through the forced devshirme levy → trained paid Janissary gunners and Grand Viziers"
        },
        {
          "hint": "Self-governing faith millets",
          "bullet": "Under the millet system, Christian and Jewish groups kept churches, schools, and local courts → traded self-rule for tax"
        },
        {
          "hint": "1492 Sephardic refuge",
          "bullet": "When Spain expelled its Jews in 1492, Sultan Bayezid II welcomed thousands → strengthened Salonika and Istanbul"
        }
      ],
      "context": [
        {
          "hint": "Skills from refugees",
          "bullet": "Rabbi Eliyahu Capsali praised Bayezid II’s welcome as refugees brought medicine, weaving, and presses → boosted Ottoman towns"
        },
        {
          "hint": "1517 Egyptian conquest",
          "bullet": "Taking Egypt in 1517 added Nile grain, Red Sea spices, and care of Mecca → deepened Ottoman reach"
        }
      ],
      "stems": [
        {
          "badge": "DEVSHIRME CONTROL",
          "stem": "Through the forced devshirme levy, Ottoman sultans secured loyal service by training Balkan youths as..."
        },
        {
          "badge": "MILLET RIGHTS",
          "stem": "The millet system helped Istanbul rule diverse faiths peacefully by letting minority communities keep..."
        },
        {
          "badge": "1492 REFUGE",
          "stem": "Bayezid II’s welcome to expelled Spanish Jews showed that Ottoman rulers saw diversity as..."
        }
      ],
      "watch_out": "Never gloss over the devshirme’s cost — though boys could rise to Grand Vizier, it tore children from Balkan families."
    },
    {
      "stage": 3,
      "passage": [
        {
          "hint": "Mohács chained cannons",
          "bullet": "Suleiman led Janissary gunners and chained cannons to crush Hungary at Mohács in 1526 → won central European land"
        },
        {
          "hint": "Baghdad and Algiers",
          "bullet": "By 1534 Ottoman armies held Baghdad while Admiral Barbarossa ruled wide seas from Algiers → spanned three continents"
        },
        {
          "hint": "Written Kanun codes",
          "bullet": "Suleiman issued clear written Kanun laws to curb unfair taxes and greedy judges → earned the name Lawgiver"
        }
      ],
      "context": [
        {
          "hint": "1529 Vienna limits",
          "bullet": "Heavy autumn rains slowed Ottoman cannons outside Vienna in 1529 → showed weather and supply lines capped conquests"
        },
        {
          "hint": "Full-time Janissary volleys",
          "bullet": "Salaried Janissaries firing steady volleys broke Hungarian knights in under two hours → beat seasonal feudal armies"
        }
      ],
      "stems": [
        {
          "badge": "MOHÁCS & BAGHDAD",
          "stem": "Abroad, Suleiman expanded Ottoman power across three continents by combining Janissary gunners with..."
        },
        {
          "badge": "VIENNA LIMITS",
          "stem": "Even though Ottoman forces won great battles, the 1529 siege of Vienna showed that..."
        },
        {
          "badge": "KANUN JUSTICE",
          "stem": "His own subjects named Suleiman the Lawgiver rather than just the Magnificent because his written codes..."
        }
      ],
      "watch_out": "Kanun did not replace Islamic Sharia law — Suleiman issued written Kanun codes alongside Sharia to keep taxes and courts fair."
    },
    {
      "stage": 4,
      "passage": [
        {
          "hint": "Trusted palace adviser",
          "bullet": "Rising from enslaved rank, Hurrem Sultan became Suleiman’s legal wife and close adviser → tracked court rivals and plague"
        },
        {
          "hint": "Public charity buildings",
          "bullet": "Using her own funds, Hurrem built free soup kitchens, schools, and hospitals → served people from Istanbul to Jerusalem"
        },
        {
          "hint": "Letters to Poland",
          "bullet": "Hurrem wrote straight to King Sigismund II of Poland to keep northern peace → proved palace diplomacy mattered"
        }
      ],
      "context": [
        {
          "hint": "Breaking court custom",
          "bullet": "Legally marrying Suleiman and staying beside Topkapi council broke older custom → opened a century of influential royal women"
        },
        {
          "hint": "Topkapi letter proof",
          "bullet": "Surviving Topkapi letters mix warm care with sharp city briefings → overturn myths that palace women lacked political power"
        }
      ],
      "stems": [
        {
          "badge": "TOPKAPI COUNSEL",
          "stem": "While Suleiman led distant armies, Hurrem Sultan guided court politics in Istanbul by..."
        },
        {
          "badge": "PUBLIC CHARITY",
          "stem": "Outside palace walls, Hurrem shaped daily public life by spending her own money on..."
        },
        {
          "badge": "FOREIGN LETTERS",
          "stem": "Her direct letters to King Sigismund II of Poland show that Ottoman rule relied on..."
        }
      ],
      "watch_out": ""
    },
    {
      "stage": 5,
      "passage": [
        {
          "hint": "Promotion by merit",
          "bullet": "In 1555 envoy Busbecq saw Ottoman soldiers and clerks rise by merit, not noble birth → kept leaders capable"
        },
        {
          "hint": "Sinan’s civic complex",
          "bullet": "Mimar Sinan built the soaring Süleymaniye Mosque beside free schools and kitchens → linked royal pride with public care"
        },
        {
          "hint": "Taxing diverse faiths",
          "bullet": "Pairing guns, sea trade, Kanun law, and flexible millets avoided faith wars → sustained Ottoman rule for four centuries"
        }
      ],
      "context": [
        {
          "hint": "Europe’s faith wars",
          "bullet": "While Christian Europe tore itself apart in religious wars, Istanbul taxed diverse faiths → kept distant provinces steadier"
        },
        {
          "hint": "Iznik ceramic wealth",
          "bullet": "Imperial kilns at Iznik covered mosques and palaces in bright glazed tiles → showed wealth from three-continent trade"
        }
      ],
      "stems": [
        {
          "badge": "MERIT OVER BIRTH",
          "stem": "Habsburg envoy Ogier de Busbecq admired Ottoman government in 1555 because high office went to..."
        },
        {
          "badge": "SÜLEYMANIYE COMPLEX",
          "stem": "Mimar Sinan’s great mosque complex encouraged loyalty across Istanbul by joining soaring domes with..."
        },
        {
          "badge": "FOUR-CENTURY BLEND",
          "stem": "Ottoman rule lasted for four hundred years across three continents because sultans balanced guns with..."
        }
      ],
      "watch_out": "Guns alone never kept the empire standing — merit-based clerks, Kanun laws, and flexible millets held diverse provinces together."
    }
  ],
  "l2_mughal_india_akbar_nur_jahan": [
    {
      "stage": 1,
      "passage": [
        {
          "hint": "Chained ox-cart wall",
          "bullet": "Babur chained seven hundred ox-carts together at Panipat in April 1526 → shielded twelve thousand troops from Lodi’s army"
        },
        {
          "hint": "Bronze cannon shock",
          "bullet": "Ottoman-style bronze cannons and matchlock gunners fired behind tied carts → panicked war elephants and broke Lodi’s line"
        },
        {
          "hint": "Founding Mughal rule",
          "bullet": "Winning before noon founded the Mughal Empire across north India → won rich coinage and skilled craft workers"
        }
      ],
      "context": [
        {
          "hint": "Ottoman gun specialist",
          "bullet": "Babur hired Ottoman-trained gunner Ustad Ali-Quli to direct his Panipat cannons → showed gunpowder skills spread across Asia"
        },
        {
          "hint": "Baburnama eyewitness record",
          "bullet": "In his memoir the Baburnama, Babur praised India’s wealth and artisans → reveals he valued more than battlefield loot"
        }
      ],
      "stems": [
        {
          "badge": "OX-CART WALL",
          "stem": "Outnumbered at Panipat in April 1526, Babur held back Ibrahim Lodi’s larger army by..."
        },
        {
          "badge": "ELEPHANT PANIC",
          "stem": "Pairing Ottoman-style bronze cannons with matchlock gunners decided the battle because loud blasts..."
        },
        {
          "badge": "MUGHAL LAUNCH",
          "stem": "Defeating the Delhi Sultanate mattered long term because it founded Mughal rule over..."
        }
      ],
      "watch_out": ""
    },
    {
      "stage": 2,
      "passage": [
        {
          "hint": "Ending the jizya",
          "bullet": "Akbar wed Rajput brides, promoted Hindu mansabdars, and ended the jizya tax in 1564 → won Rajput trust"
        },
        {
          "hint": "Ibadat Khana debates",
          "bullet": "At Fatehpur Sikri’s Ibadat Khana, five faiths held open talks under Sulh-i-kul → practised peace with all"
        },
        {
          "hint": "Todar Mal’s survey",
          "bullet": "Finance chief Raja Todar Mal measured farm fields carefully → kept cash land taxes fair and harvests steady"
        }
      ],
      "context": [
        {
          "hint": "Akbar’s spoken library",
          "bullet": "Though Akbar could not read books himself, he collected 24,000 manuscripts read aloud daily → showed wide cultural curiosity"
        },
        {
          "hint": "Shared Asian statecraft",
          "bullet": "Like Ottoman millets, Akbar’s Sulh-i-kul respected diverse faiths rather than forcing conversion → kept vast provinces peaceful"
        }
      ],
      "stems": [
        {
          "badge": "RAJPUT ALLIANCE",
          "stem": "To rule a Hindu majority peacefully, young Emperor Akbar won broad loyalty by..."
        },
        {
          "badge": "SULH-I-KUL TALKS",
          "stem": "Building Fatehpur Sikri’s Ibadat Khana turned peace with all into action because thinkers from five faiths..."
        },
        {
          "badge": "FAIR LAND TAX",
          "stem": "Alongside interfaith trust, finance chief Raja Todar Mal kept villages stable by..."
        }
      ],
      "watch_out": "Sulh-i-kul was not weak leadership — fair taxes and religious respect stopped revolts and made Mughal India richer and stronger."
    },
    {
      "stage": 3,
      "passage": [
        {
          "hint": "Hundred million subjects",
          "bullet": "Safe roads and fair taxes supported over one hundred million people → outpaced all Western Europe’s output"
        },
        {
          "hint": "Dhaka woven wind",
          "bullet": "Dhaka weavers spun cotton muslin so light traders called it woven wind → led global demand for fine textiles"
        },
        {
          "hint": "Surat silver trade",
          "bullet": "Surat shipped bright cloth, blue dye, and silk for silver → Europe made little Mughal buyers wanted"
        }
      ],
      "context": [
        {
          "hint": "Bernier’s Bengal account",
          "bullet": "French doctor François Bernier saw European silver pouring into Bengal ports in the 1660s → confirmed India’s export lead"
        },
        {
          "hint": "Andean silver magnet",
          "bullet": "Spanish silver mined in Potosí sailed across oceans to Surat and Dhaka → linked Indian looms to global trade"
        }
      ],
      "stems": [
        {
          "badge": "POPULATION & ROADS",
          "stem": "Mughal India produced roughly a quarter of world output because safe roads and fair taxes supported..."
        },
        {
          "badge": "DHAKA & SURAT",
          "stem": "Indian textile workshops led global trade as Dhaka weavers and Surat merchants exported..."
        },
        {
          "badge": "SILVER CHESTS",
          "stem": "Foreign buyers had to bring chests of silver to Indian ports because Europe..."
        }
      ],
      "watch_out": ""
    },
    {
      "stage": 4,
      "passage": [
        {
          "hint": "Sealed royal farmans",
          "bullet": "When Jahangir grew weak, Nur Jahan stood at the court window and signed royal farmans → issued laws openly"
        },
        {
          "hint": "Patna silver rupees",
          "bullet": "Royal mints at Patna struck silver rupees bearing Nur Jahan’s own name → proclaimed her co-rule across everyday trade"
        },
        {
          "hint": "1626 elephant rescue",
          "bullet": "After shooting four tigers in 1617, she rode a war elephant in 1626 → led troops to free Jahangir"
        }
      ],
      "context": [
        {
          "hint": "Surat merchant ships",
          "bullet": "Nur Jahan also owned merchant ships sailing from Surat across the Indian Ocean → commanded wealth outside palace walls"
        },
        {
          "hint": "Comparing royal women",
          "bullet": "Unlike queens behind curtains, Nur Jahan stamped coins and led troops → held open royal power"
        }
      ],
      "stems": [
        {
          "badge": "ROYAL FARMANS",
          "stem": "Unlike most queens of her era, Empress Nur Jahan showed open royal power by signing..."
        },
        {
          "badge": "PATNA RUPEES",
          "stem": "Striking silver rupees bearing Nur Jahan’s name proved her authority because official coins..."
        },
        {
          "badge": "WAR ELEPHANT",
          "stem": "Both her 1617 tiger hunt and 1626 elephant rescue showed that Nur Jahan commanded respect through..."
        }
      ],
      "watch_out": "Nur Jahan did not merely whisper behind curtains — sealed farmans, Patna coins, and battlefield leadership prove open co-rule."
    },
    {
      "stage": 5,
      "passage": [
        {
          "hint": "Agra’s Taj Mahal",
          "bullet": "Twenty thousand stone cutters spent over twenty years raising Agra’s marble Taj Mahal → showcased unrivalled Mughal craft"
        },
        {
          "hint": "Mighty in 1658",
          "bullet": "Though grand building and border wars strained taxes, India stood mighty under Aurangzeb in 1658 → far from collapse"
        },
        {
          "hint": "Setting trade terms",
          "bullet": "Before British rule, Mughal emperors set trade terms and backed Sulh-i-kul → anchored a quarter of world output"
        }
      ],
      "context": [
        {
          "hint": "English trade petitions",
          "bullet": "Throughout the 1600s English merchants had to ask Mughal courts for port permits → showed who truly held power"
        },
        {
          "hint": "1700 Asian share",
          "bullet": "Alongside Qing China, Mughal India still produced over half of world output in 1700 → disproves early European dominance"
        }
      ],
      "stems": [
        {
          "badge": "MARBLE MASTERPIECE",
          "stem": "Building Agra’s gem-lined Taj Mahal with twenty thousand workers showed that Mughal India..."
        },
        {
          "badge": "1658 STRENGTH",
          "stem": "Even when grand building and border wars strained royal taxes by 1658, Mughal India remained vital because..."
        },
        {
          "badge": "BEFORE BRITISH RULE",
          "stem": "Studying Mughal India at its peak matters before learning about the British Empire because..."
        }
      ],
      "watch_out": "Do not imagine Mughal India as weak in the 1600s — British East India Company rule began over a century later."
    }
  ],
  "l3_ming_qing_china_silver": [
    {
      "stage": 1,
      "passage": [
        {
          "hint": "Two hundred ships",
          "bullet": "From 1405 to 1433, admiral Zheng He led over two hundred ships to Calicut and Malindi → unmatched scale"
        },
        {
          "hint": "Trade not colonies",
          "bullet": "Unlike later Western fleets, Zheng He swapped silk and bowls for pepper and royal ties → avoided colonising"
        },
        {
          "hint": "East African giraffes",
          "bullet": "Bengal and Malindi gifts brought live giraffes to China in 1414–1415 → painted as lucky signs of wise rule"
        }
      ],
      "context": [
        {
          "hint": "Before Vasco da Gama",
          "bullet": "Zheng He reached Calicut over eighty years before Portuguese ships rounded Africa → proved Asia led early ocean travel"
        },
        {
          "hint": "Ma Huan’s chronicle",
          "bullet": "Arabic-speaking Muslim translator Ma Huan sailed three voyages and described Calicut’s markets → showed Ming skill in foreign diplomacy"
        }
      ],
      "stems": [
        {
          "badge": "TREASURE FLEETS",
          "stem": "Zheng He’s seven Ming voyages between 1405 and 1433 were remarkable in scale because over two hundred ships..."
        },
        {
          "badge": "SILK & DIPLOMACY",
          "stem": "Unlike later European sea empires, Zheng He’s missions stood out because Ming crews sought..."
        },
        {
          "badge": "MALINDI GIRAFFES",
          "stem": "Live giraffes arriving from Bengal and Malindi in 1414 and 1415 proved that..."
        }
      ],
      "watch_out": "Zheng He’s fleets carried thousands of troops for safety, yet Beijing sought prestige and trade ties rather than overseas colonies."
    },
    {
      "stage": 2,
      "passage": [
        {
          "hint": "Forbidden City costs",
          "bullet": "Building the Forbidden City, fixing the Grand Canal, and border costs drained silver → halted fleets after 1433"
        },
        {
          "hint": "1449 Mongol shock",
          "bullet": "In 1449 Mongol horsemen raided northern towns and captured a Ming emperor → sealed the shift to land defence"
        },
        {
          "hint": "Rebuilding Great Wall",
          "bullet": "Officials hid ship logs around 1477 and rebuilt the stone Great Wall → locked spending on northern borders"
        }
      ],
      "context": [
        {
          "hint": "Liu Daxia’s view",
          "bullet": "Minister Liu Daxia argued sea voyages wasted ordinary taxpayers’ money → reflected budget choices, not fear of sailing"
        },
        {
          "hint": "Private Chinese trade",
          "bullet": "After state fleets stopped, private Chinese merchants still sailed to Southeast Asia → showed bans targeted costly royal voyages"
        }
      ],
      "stems": [
        {
          "badge": "BEIJING COSTS",
          "stem": "Ming officials ended expensive treasure fleets after 1433 because treasury silver was needed for..."
        },
        {
          "badge": "1449 MONGOL RAID",
          "stem": "Mongol horsemen capturing a Ming emperor in 1449 sealed China’s inward turn because..."
        },
        {
          "badge": "GREAT WALL SHIFT",
          "stem": "Hiding Zheng He’s logs around 1477 while rebuilding the Great Wall shows Beijing moved money from..."
        }
      ],
      "watch_out": "China did not quit state voyages for lack of skill — Beijing made a deliberate budget choice to defend northern borders."
    },
    {
      "stage": 3,
      "passage": [
        {
          "hint": "Single silver tax",
          "bullet": "In the 1580s, the Single Whip Reform merged dues into one silver tax → sparked huge silver demand"
        },
        {
          "hint": "Japan and Manila",
          "bullet": "Lacking enough mines, Ming markets pulled silver from Japan and Peru via Manila → linked China globally"
        },
        {
          "hint": "Jingdezhen export pull",
          "bullet": "Jingdezhen blue-and-white porcelain, silk, and green tea made foreign ships eager → kept China central without sending warships"
        }
      ],
      "context": [
        {
          "hint": "Porcelain craft secret",
          "bullet": "European potters could not copy Chinese hard-paste porcelain until the early 1700s → gave Jingdezhen kilns huge market power"
        },
        {
          "hint": "Manila galleon swap",
          "bullet": "Spanish galleons carried Potosí silver from Acapulco to Manila to buy Ming silk → proved China drove Pacific shipping"
        }
      ],
      "stems": [
        {
          "badge": "1580S TAX SHIFT",
          "stem": "The Ming Single Whip Reform reshaped China’s links with the outside world by requiring taxes in..."
        },
        {
          "badge": "MANILA SILVER",
          "stem": "Because China lacked enough mines of its own, silver flowed into Ming markets from..."
        },
        {
          "badge": "JINGDEZHEN KILNS",
          "stem": "Even without state fleets abroad, China anchored global trade because foreign merchants begged for..."
        }
      ],
      "watch_out": ""
    },
    {
      "stage": 4,
      "passage": [
        {
          "hint": "Winning Han scholars",
          "bullet": "After Manchu horsemen founded the Qing Dynasty in 1644, Kangxi kept Confucian exams alive → won Han scholars over"
        },
        {
          "hint": "Tours and Jesuits",
          "bullet": "Kangxi toured southern provinces six times and studied astronomy with Jesuit guests → paired hands-on rule with foreign science"
        },
        {
          "hint": "Doubling Inner Asia",
          "bullet": "Under Kangxi and Qianlong, Qing armies pushed into Mongolia, Tibet, and Xinjiang → doubled China’s land across Inner Asia"
        }
      ],
      "context": [
        {
          "hint": "Ming collapse triggers",
          "bullet": "Cold winters, failed crops, and silver shortages sparked peasant revolts before 1644 → let northern Manchu armies enter Beijing"
        },
        {
          "hint": "Bilingual Qing court",
          "bullet": "Kangxi ruled in Manchu and Chinese while learning Jesuit mapmaking → showed confident openness to new tools"
        }
      ],
      "stems": [
        {
          "badge": "CONFUCIAN EXAMS",
          "stem": "Although Manchu conquerors enforced new hairstyles after 1644, the Kangxi Emperor won Han scholars over by..."
        },
        {
          "badge": "SOUTHERN TOURS",
          "stem": "Kangxi strengthened his grip on China by touring southern provinces six times and..."
        },
        {
          "badge": "INNER ASIAN REACH",
          "stem": "Under Kangxi and his grandson Qianlong, Qing China expanded sharply by pushing west into..."
        }
      ],
      "watch_out": ""
    },
    {
      "stage": 5,
      "passage": [
        {
          "hint": "Regulated Guangzhou port",
          "bullet": "Beijing halted state fleets and steered foreign ships to Guangzhou under the Canton System → managed trade"
        },
        {
          "hint": "Feeding two hundred million",
          "bullet": "Qing rulers focused on inland borders and feeding over two hundred million people → acted as land giant"
        },
        {
          "hint": "Silver on Qing terms",
          "bullet": "Tea, silk, and Jingdezhen porcelain still fetched top prices and pulled steady silver → China set global trade rules"
        }
      ],
      "context": [
        {
          "hint": "Policy versus trade",
          "bullet": "State voyages stopped after 1433, yet China’s export lead lasted past 1750 → trade stayed vital"
        },
        {
          "hint": "Customs from strength",
          "bullet": "Guiding European ships through Guangzhou protected Qing customs taxes and coastal order → came from confidence, not weakness"
        }
      ],
      "stems": [
        {
          "badge": "CANTON RULES",
          "stem": "China’s sea policy clearly shifted after 1433 because Beijing stopped state fleets and managed foreign ships at..."
        },
        {
          "badge": "GLOBAL EXPORTS",
          "stem": "Calling Qing China a closed hermit land is too simple because steady chests of silver still arrived for..."
        },
        {
          "badge": "LAND GIANT",
          "stem": "By 1750, Qing China acted as a confident land giant setting trade terms rather than..."
        }
      ],
      "watch_out": "Controlling foreign ships at Guangzhou was not shutting the world out — silver poured in on Qing China’s own terms."
    }
  ],
  "l4_renaissance_print_science": [
    {
      "stage": 1,
      "passage": [
        {
          "hint": "Metal movable type",
          "bullet": "Around 1450 Gutenberg paired oil ink, a screw press, and metal type on rag paper → sped printing"
        },
        {
          "hint": "Short European alphabet",
          "bullet": "Building on Chinese and Korean type, Europe’s short alphabet made casting metal letters fast → slashed production costs"
        },
        {
          "hint": "Twenty million books",
          "bullet": "By 1500 over two hundred towns printed twenty million books → let traders, pupils, and craftsfolk buy exact copies"
        }
      ],
      "context": [
        {
          "hint": "Chinese paper journey",
          "bullet": "Cheap rag paper travelled west from China through Baghdad and Spain → gave Gutenberg’s press an affordable printing surface"
        },
        {
          "hint": "Ending scribe mistakes",
          "bullet": "Hand-copied manuscripts picked up fresh mistakes every copy → printed presses gave scholars identical maps and medical charts"
        }
      ],
      "stems": [
        {
          "badge": "MAINZ PRESS",
          "stem": "Around 1450, goldsmith Johannes Gutenberg made book printing rapid and cheap by combining..."
        },
        {
          "badge": "SHORT ALPHABET",
          "stem": "Although Chinese and Korean printers built type earlier, Gutenberg’s metal letters spread fast across Europe because..."
        },
        {
          "badge": "CHEAP COPIES",
          "stem": "Printing twenty million books across two hundred towns by 1500 transformed reading by letting..."
        }
      ],
      "watch_out": "Gutenberg did not invent printing alone — Chinese woodblocks and Korean metal type came centuries before his Mainz screw press."
    },
    {
      "stage": 2,
      "passage": [
        {
          "hint": "Saved ancient scrolls",
          "bullet": "After 1453 Greek thinkers brought scrolls to Florence and Venice → joined works saved in Baghdad, Cairo, and Córdoba"
        },
        {
          "hint": "Ibn al-Haytham’s optics",
          "bullet": "In 1572 Basel printed Ibn al-Haytham’s Book of Optics → taught lens makers how light hits the eye"
        },
        {
          "hint": "Medicine and maths",
          "bullet": "Ibn Sina’s medicine and al-Khwarizmi’s maths guided Europeans → proved new science stood on Greek and Muslim shoulders"
        }
      ],
      "context": [
        {
          "hint": "Guiding later telescopes",
          "bullet": "Astronomers Kepler and Galileo both studied the 1572 Basel optics book → linked medieval Cairo experiments to European telescopes"
        },
        {
          "hint": "Shared global roots",
          "bullet": "Historian Sanjay Subrahmanyam stresses Europe’s print and science drew on Asian and Arabic learning → challenges isolated European myths"
        }
      ],
      "stems": [
        {
          "badge": "MEDITERRANEAN SCROLLS",
          "stem": "Europe’s Renaissance did not appear from nowhere because scholars in Florence and Venice received..."
        },
        {
          "badge": "BOOK OF OPTICS",
          "stem": "Basel’s 1572 printing of Ibn al-Haytham’s Book of Optics helped European science directly by..."
        },
        {
          "badge": "ISLAMIC SHOULDERS",
          "stem": "Doctors reading Ibn Sina and traders using al-Khwarizmi’s maths prove that Renaissance learning..."
        }
      ],
      "watch_out": "Muslim scholars did not merely store Greek scrolls — Ibn al-Haytham, Ibn Sina, and al-Khwarizmi tested, corrected, and expanded science."
    },
    {
      "stage": 3,
      "passage": [
        {
          "hint": "Vesalius dissection drawings",
          "bullet": "In 1543 Andreas Vesalius printed drawings from real dissections → proved ancient medical books had got human bones wrong"
        },
        {
          "hint": "Copernicus sun-centred sky",
          "bullet": "Nicolaus Copernicus printed On the Revolutions in 1543 → argued Earth moved round a central heliocentric Sun"
        },
        {
          "hint": "Unstoppable printed books",
          "bullet": "Hundreds of printed copies crossed borders at once → stopped any king or bishop from burning every copy"
        }
      ],
      "context": [
        {
          "hint": "Correcting ancient Galen",
          "bullet": "Ancient Roman doctor Galen had mostly dissected animals → Vesalius’s exact woodcuts let doctors check real human bodies"
        },
        {
          "hint": "Deathbed book arrival",
          "bullet": "Copernicus received his book on his deathbed in 1543 → knew his sun-centred claim risked fierce opposition"
        }
      ],
      "stems": [
        {
          "badge": "REAL DISSECTIONS",
          "stem": "In 1543, Andreas Vesalius overturned ancient medical texts by printing crisp drawings showing..."
        },
        {
          "badge": "HELIOCENTRIC SKY",
          "stem": "Nicolaus Copernicus challenged old astronomy in On the Revolutions by arguing that..."
        },
        {
          "badge": "CROSS-BORDER PRINT",
          "stem": "Printing turned 1543 into a turning point because hundreds of copies crossed borders and..."
        }
      ],
      "watch_out": ""
    },
    {
      "stage": 4,
      "passage": [
        {
          "hint": "1610 telescope sketches",
          "bullet": "In winter 1609–1610 Galileo aimed his telescope skyward → sketched rough Moon craters and four moons circling Jupiter"
        },
        {
          "hint": "1633 Inquisition trial",
          "bullet": "Fearing a moving Earth clashed with the Bible, the 1633 Inquisition banned his book → ordered lifelong house arrest"
        },
        {
          "hint": "Dutch print lifeline",
          "bullet": "Even under lifelong house arrest, print shops in Holland kept Galileo’s ideas alive → censorship failed across Europe"
        }
      ],
      "context": [
        {
          "hint": "Venetian rapid sell-out",
          "bullet": "Venetian printers sold out five hundred copies of The Starry Messenger in days → let astronomers test Jupiter themselves"
        },
        {
          "hint": "Devout Catholic thinker",
          "bullet": "Galileo stayed a faithful Catholic → his trial clashed over Church authority, not hostility to faith"
        }
      ],
      "stems": [
        {
          "badge": "1610 TELESCOPE",
          "stem": "Galileo’s printed drawings in The Starry Messenger shook old sky beliefs because his telescope showed..."
        },
        {
          "badge": "1633 ROMAN TRIAL",
          "stem": "The Roman Inquisition put sixty-nine-year-old Galileo on trial in 1633 because Church chiefs feared..."
        },
        {
          "badge": "HOLLAND PRESSES",
          "stem": "Although Rome banned his book and ordered house arrest, Galileo’s findings survived because..."
        }
      ],
      "watch_out": "Galileo was not burned at the stake — in 1633 he received lifelong house arrest, while Dutch printers kept sharing his work."
    },
    {
      "stage": 5,
      "passage": [
        {
          "hint": "Royal Society motto",
          "bullet": "London’s Royal Society chose Take nobody’s word for it → backed the empirical method through public experiments"
        },
        {
          "hint": "Newton’s 1687 Principia",
          "bullet": "In 1687 Isaac Newton printed his Principia → proved one law of gravity steered falling apples and orbiting planets"
        },
        {
          "hint": "Merian’s Suriname plates",
          "bullet": "Barred from colleges, Maria Sibylla Merian sailed to Suriname in 1699 → painted live caterpillars, cocoons, and moths"
        }
      ],
      "context": [
        {
          "hint": "Local Suriname guides",
          "bullet": "Merian credited African and Indigenous guides in Suriname → showed European science relied on local plant knowledge"
        },
        {
          "hint": "Halley funding Principia",
          "bullet": "Astronomer Edmond Halley personally paid the printer for Principia → showed scientific societies and presses drove discoveries together"
        }
      ],
      "stems": [
        {
          "badge": "PUBLIC TRIALS",
          "stem": "London’s Royal Society changed how thinkers judged scientific claims by backing..."
        },
        {
          "badge": "GRAVITY LAWS",
          "stem": "Isaac Newton’s 1687 Principia reshaped physics because it proved one mathematical law governed..."
        },
        {
          "badge": "SURINAME FIELDWORK",
          "stem": "Even though women were shut out of colleges, Maria Sibylla Merian advanced biology by..."
        }
      ],
      "watch_out": ""
    }
  ],
  "l5_aztec_inca_spanish_conquest": [
    {
      "stage": 1,
      "passage": [
        {
          "hint": "Tenochtitlán island city",
          "bullet": "Tenochtitlán had stone causeways, clean-water pipes, and over two hundred thousand people → larger than London"
        },
        {
          "hint": "Floating chinampas gardens",
          "bullet": "Mexica engineers built floating chinampas gardens on Lake Texcoco → harvested fresh corn all year for neat city streets"
        },
        {
          "hint": "Quake-proof Inca stones",
          "bullet": "Without horses or wheels, Inca builders paved highways for ten million people → fitted Sacsayhuamán stones blade-tight against quakes"
        }
      ],
      "context": [
        {
          "hint": "Spanish eyewitness awe",
          "bullet": "Spanish eyewitness Bernal Díaz marvelled at Tenochtitlán’s markets in 1519 → matches archaeology of planned streets"
        },
        {
          "hint": "Tawantinsuyu’s own name",
          "bullet": "Using Tawantinsuyu and Qosqo honours Quechua naming → recognises thriving Andean states before Spanish arrival"
        }
      ],
      "stems": [
        {
          "badge": "LAKE CAUSEWAYS",
          "stem": "Before Spanish outsiders arrived in 1519, Tenochtitlán showed advanced Mexica engineering through its..."
        },
        {
          "badge": "CHINAMPAS FARMS",
          "stem": "Feeding over two hundred thousand residents on an island worked because Mexica builders designed..."
        },
        {
          "badge": "SACSAYHUAMÁN STONEWORK",
          "stem": "Across the Andes, Inca engineers proved extraordinary skill without horses or wheels by..."
        }
      ],
      "watch_out": "Pre-1519 America was not empty wilderness — Tenochtitlán outsized London while Tawantinsuyu linked ten million people by paved highways."
    },
    {
      "stage": 2,
      "passage": [
        {
          "hint": "Malintzin’s Nahuatl talks",
          "bullet": "Enslaved Nahua woman Malintzin guided Maya and Nahuatl talks at every turn → helped Cortés win crucial local allies"
        },
        {
          "hint": "Tlaxcalan allied armies",
          "bullet": "Tens of thousands of Tlaxcalan troops joined Cortés to end harsh Aztec tax rule → supplied decisive fighting power"
        },
        {
          "hint": "1520 smallpox plague",
          "bullet": "Autumn 1520 smallpox struck Tenochtitlán with no immunity → killed chiefs and starved homes before August 1521"
        }
      ],
      "context": [
        {
          "hint": "Lienzo de Tlaxcala",
          "bullet": "Tlaxcalan artists centred Malintzin and their lords in painted records → won royal tax exemptions later"
        },
        {
          "hint": "Florentine Codex grief",
          "bullet": "Nahua elders recorded families starving when whole houses fell sick at once → shows plague broke resistance beyond battle"
        }
      ],
      "stems": [
        {
          "badge": "MALINTZIN’S ROLE",
          "stem": "Native painted books disprove conquest by Spaniards alone because Malintzin shaped events by..."
        },
        {
          "badge": "TLAXCALAN ALLIES",
          "stem": "Hernán Cortés could only besiege Tenochtitlán because tens of thousands of Tlaxcalan warriors..."
        },
        {
          "badge": "SMALLPOX IMPACT",
          "stem": "In autumn 1520, smallpox proved decisive against Tenochtitlán because residents lacked immunity and..."
        }
      ],
      "watch_out": "Never claim a few hundred Spaniards toppled the Aztecs through steel swords alone — Malintzin, Tlaxcalan armies, and smallpox broke Tenochtitlán."
    },
    {
      "stage": 3,
      "passage": [
        {
          "hint": "Andean smallpox crisis",
          "bullet": "Smallpox killed Inca ruler Huayna Capac and his heir around 1527 → sparked civil war between Huáscar and Atahualpa"
        },
        {
          "hint": "1532 Cajamarca ambush",
          "bullet": "In 1532 Pizarro trapped unarmed guards at Cajamarca, took ransom, and killed Atahualpa → shattered Inca command"
        },
        {
          "hint": "Manco Inca’s resistance",
          "bullet": "Manco Inca led huge hosts to besiege Cusco in 1536 → free Inca strongholds held mountain valleys until 1572"
        }
      ],
      "context": [
        {
          "hint": "Disease ahead of troops",
          "bullet": "Old World viruses travelled faster along Inca roads than Spanish horses → split Tawantinsuyu years before Pizarro arrived"
        },
        {
          "hint": "Using local rivalries",
          "bullet": "Just as Cortés used anger at Aztec tribute, Pizarro exploited civil war → proved local politics shaped Spanish gains"
        }
      ],
      "stems": [
        {
          "badge": "CIVIL WAR SPLIT",
          "stem": "Before Francisco Pizarro reached Cajamarca in 1532, Tawantinsuyu stood weak and divided because smallpox..."
        },
        {
          "badge": "CAJAMARCA TRAP",
          "stem": "Pizarro seized control of Inca leadership by springing a trap on unarmed guards and..."
        },
        {
          "badge": "CUSCO SIEGE",
          "stem": "Inca fighters refused to surrender quickly after 1533 because Manco Inca and later leaders..."
        }
      ],
      "watch_out": "Peru did not fall in one afternoon at Cajamarca — Manco Inca besieged Cusco in 1536 and free Incas resisted until 1572."
    },
    {
      "stage": 4,
      "passage": [
        {
          "hint": "Nahua painted codices",
          "bullet": "Nahua elders painted the Florentine Codex and Tlaxcalans painted their Lienzo → saved crafts, songs, and claims"
        },
        {
          "hint": "Knotted khipu cords",
          "bullet": "Inca clerks kept tying bright khipu cords → tracked village taxes and grain stores after Spanish conquest"
        },
        {
          "hint": "Guaman Poma’s protest",
          "bullet": "Around 1615 Andean lord Felipe Guaman Poma drew a protest book for King Philip III → condemned Spanish wrongs"
        }
      ],
      "context": [
        {
          "hint": "1908 Denmark discovery",
          "bullet": "Guaman Poma’s 1,200-page book with 398 drawings survived unread in Denmark until 1908 → preserves a rare Andean protest voice"
        },
        {
          "hint": "Checking Spanish bias",
          "bullet": "Reading Indigenous codices and khipu cords beside Spanish letters exposes conqueror boasts → gives historians a far truer picture"
        }
      ],
      "stems": [
        {
          "badge": "FLORENTINE CODEX",
          "stem": "In colonial Mexico, Nahua elders and Tlaxcalan artists preserved their own history by painting..."
        },
        {
          "badge": "KHIPU RECORDS",
          "stem": "Across the Andes, Inca accountants kept local memory alive under Spanish rule by tying..."
        },
        {
          "badge": "GUAMAN POMA",
          "stem": "Around 1615, Andean nobleman Felipe Guaman Poma defended his people visually by sending King Philip III..."
        }
      ],
      "watch_out": ""
    },
    {
      "stage": 5,
      "passage": [
        {
          "hint": "Forced mita mining",
          "bullet": "After 1545 Potosí silver discovery, Spain bent Inca mita into forced mining → caused cave-ins and toxic fumes"
        },
        {
          "hint": "American crops spread",
          "bullet": "Through the Columbian Exchange, potatoes, maize, tomatoes, and cacao fed Europe, Africa, and China → remade global diets"
        },
        {
          "hint": "Loss and survival",
          "bullet": "Old World horses, cattle, and plagues reshaped the Americas → sources show steep loss beside proud survival"
        }
      ],
      "context": [
        {
          "hint": "Friar’s 1550 warning",
          "bullet": "Friar Domingo de Santo Tomás called Potosí a mouth of hell in 1550 → proved colonial abuses shocked eyewitnesses"
        },
        {
          "hint": "Silver linking continents",
          "bullet": "Andean silver coins sailed to Seville, Manila, Surat, and Guangzhou → tied Potosí miners straight to Asian workshops"
        }
      ],
      "stems": [
        {
          "badge": "CERRO RICO MITA",
          "stem": "Discovering rich silver veins at Potosí in 1545 brought severe human cost because Spanish bosses turned mita into..."
        },
        {
          "badge": "NEW WORLD CROPS",
          "stem": "The Columbian Exchange reshaped everyday diets in Europe, Africa, and China by spreading..."
        },
        {
          "badge": "STEEP LOSS",
          "stem": "Comparing Indigenous records with Spanish letters shows that the Columbian Exchange left the Americas with..."
        }
      ],
      "watch_out": "The Inca mita began as shared community work — Spanish officials twisted it into deadly forced underground silver mining at Potosí."
    }
  ],
  "l6_early_modern_global_comparison": [
    {
      "stage": 1,
      "passage": [
        {
          "hint": "Asian local bargains",
          "bullet": "Ottoman millets, Akbar’s Sulh-i-kul, and Qing Confucian exams leaned on local deals → steadied diverse empires"
        },
        {
          "hint": "Harsher Spanish rule",
          "bullet": "Backed by mines and priests, Madrid forced Catholic rule and mita work on native towns → imposed stricter control"
        },
        {
          "hint": "Force and deals",
          "bullet": "Even Spain relied on Tlaxcalan allies and local lords for taxes → every empire mixed force with deals"
        }
      ],
      "context": [
        {
          "hint": "Limits of distance",
          "bullet": "Slow ships and horse couriers stopped capitals policing every village alone → made local partners vital everywhere"
        },
        {
          "hint": "Taxes over conversion",
          "bullet": "Istanbul and Agra taxed non-Muslim subjects instead of provoking faith revolts → preserved steady wealth across centuries"
        }
      ],
      "stems": [
        {
          "badge": "ASIAN COMPROMISE",
          "stem": "Ottoman, Mughal, and Qing land empires kept varied faiths cooperative by pairing armies with..."
        },
        {
          "badge": "SPANISH CONTROL",
          "stem": "Spanish sea rule in the Americas looked far harsher because Madrid forced Indigenous towns to accept..."
        },
        {
          "badge": "FORCE & DEALS",
          "stem": "Comparing all four empires proves a clear pattern: even harsh Spain still needed..."
        }
      ],
      "watch_out": ""
    },
    {
      "stage": 2,
      "passage": [
        {
          "hint": "Global piece of eight",
          "bullet": "Potosí pieces of eight sailed via Manila galleons or to Seville, London, and Holland → became global currency"
        },
        {
          "hint": "Unwanted European goods",
          "bullet": "Silver rarely stayed in Europe because Asian buyers wanted almost no European wool or iron → flowed straight east"
        },
        {
          "hint": "Asia’s top workshops",
          "bullet": "Traders shipped silver to Surat, Dhaka, and Guangzhou for muslin, tea, silk, and bowls → Asia led workshops"
        }
      ],
      "context": [
        {
          "hint": "Merchant silver chopmarks",
          "bullet": "Chinese and Indian traders stamped tiny chopmarks onto Spanish coins to check purity → proved Asia absorbed silver confidently"
        },
        {
          "hint": "Single Whip pull",
          "bullet": "China’s silver tax and Indian cloth made Asia a silver magnet → pulled Spanish coins straight past Europe"
        }
      ],
      "stems": [
        {
          "badge": "SILVER JOURNEY",
          "stem": "Following a Spanish piece of eight from Potosí in 1700 reveals global links because coins travelled via..."
        },
        {
          "badge": "LOW EUROPEAN DEMAND",
          "stem": "Silver coins rarely remained in European ports for long because Asian merchants wanted..."
        },
        {
          "badge": "ASIAN WORKSHOPS",
          "stem": "Shipping chests of silver to Surat, Dhaka, and Guangzhou proves that in 1700 Europe ran ships while Asia..."
        }
      ],
      "watch_out": "Mining American silver did not make Europe richer than Asia — Europe had to spend that silver buying superior Asian goods."
    },
    {
      "stage": 3,
      "passage": [
        {
          "hint": "Ortelius’s 1570 atlas",
          "bullet": "On his 1570 atlas title page, Abraham Ortelius placed crowned Europe above Asia, Africa, and America → visualised Eurocentrism"
        },
        {
          "hint": "Selective Western steps",
          "bullet": "Traditional writers praised Columbus, Gutenberg, Galileo, Newton, and Dutch ships → named it the Rise of the West"
        },
        {
          "hint": "Hindsight from 1850",
          "bullet": "Looking back from 1850 led older writers to assume Europe beat Asia by 1700 → distorted the evidence"
        }
      ],
      "context": [
        {
          "hint": "Victorian empire lens",
          "bullet": "Writing during Europe’s 1800s empires encouraged textbooks to assume Western power started early → erased thriving Asian economies"
        },
        {
          "hint": "First modern atlas",
          "bullet": "Ortelius printed the first modern bound world atlas in Antwerp in 1570 → spread European viewpoints across bookshops"
        }
      ],
      "stems": [
        {
          "badge": "1570 ATLAS IMAGE",
          "stem": "Mapmaker Abraham Ortelius expressed early Eurocentrism on his 1570 world atlas by placing..."
        },
        {
          "badge": "CHOSEN MILESTONES",
          "stem": "Supporters of the Traditional View claimed Europe already led by pointing to real steps like..."
        },
        {
          "badge": "1850 HINDSIGHT",
          "stem": "Older Eurocentric textbooks judged 1700 unfairly because writers looked backwards from 1850 and..."
        }
      ],
      "watch_out": ""
    },
    {
      "stage": 4,
      "passage": [
        {
          "hint": "Pomeranz’s 1700 data",
          "bullet": "Pomeranz checked 1700 pay, yields, and lifespans → proved China and India made over half of world output"
        },
        {
          "hint": "Post-1750 coal shift",
          "bullet": "Pomeranz showed Europe pulled ahead only after 1750 through cheap British coal and American farmland → refuted 1492 dominance"
        },
        {
          "hint": "Subrahmanyam’s connected roots",
          "bullet": "Subrahmanyam showed European print, ships, and science drew on Asian paper, Arabic optics, and silver → connected roots"
        }
      ],
      "context": [
        {
          "hint": "Data over guesswork",
          "bullet": "Comparing wages and harvests in England, Holland, China, and India showed no 1700 Western lead → data-backed"
        },
        {
          "hint": "Shared global inventions",
          "bullet": "Tracing rag paper to China and optics to Ibn al-Haytham confirms Connected Histories → disproves isolated European breakthroughs"
        }
      ],
      "stems": [
        {
          "badge": "GREAT DIVERGENCE",
          "stem": "Kenneth Pomeranz overturned the Traditional View for 1700 by comparing pay, farm yields, and lifespans to show..."
        },
        {
          "badge": "COAL & LAND",
          "stem": "Pomeranz argued Europe only pulled decisively ahead of Asia after 1750 thanks to..."
        },
        {
          "badge": "CONNECTED HISTORIES",
          "stem": "Sanjay Subrahmanyam challenged isolated European stories by proving Western print, ships, and science relied on..."
        }
      ],
      "watch_out": "The Great Divergence does not deny Europe’s 1800s power — it corrects the date, showing Asia still led output in 1700."
    },
    {
      "stage": 5,
      "passage": [
        {
          "hint": "Mixing 1850 with 1700",
          "bullet": "Traditional views spot real European seeds in ships and science → yet confuse 1850 power with 1700 facts"
        },
        {
          "hint": "Asian giants in 1700",
          "bullet": "In 1700 Istanbul stayed strong, Mughal looms led cloth, and Qing China set trade terms → Asia thrived"
        },
        {
          "hint": "Many strong hubs",
          "bullet": "Modern global history fits 1700 evidence better → Europe sailed sea lanes yet the globe held many strong hubs"
        }
      ],
      "context": [
        {
          "hint": "Post-1750 industrial shift",
          "bullet": "Knowing Asia’s 1700 lead explains why Britain’s later industrial and colonial surge was so dramatic → avoids reading backwards"
        },
        {
          "hint": "Balancing 1700 evidence",
          "bullet": "Strong judgements credit Europe’s sea lanes and science while weighing Asia’s output → builds a balanced verdict"
        }
      ],
      "stems": [
        {
          "badge": "TRADITIONAL LIMITS",
          "stem": "Although the Traditional View spots genuine seeds like European ships and science, it falls short for 1700 because..."
        },
        {
          "badge": "1700 REALITY",
          "stem": "The Modern Global View gives a stronger verdict for 1700 because Ottoman, Mughal, and Qing powers still..."
        },
        {
          "badge": "1700 ASIAN HUBS",
          "stem": "Overall, Europe was not yet number one in 1700 because the early modern world..."
        }
      ],
      "watch_out": ""
    }
  ]
};

const GLOSSARY = {
  unit_id: 'early_modern_empires',
  terms: [
    { term: 'Sultan', definition: 'The supreme Muslim monarch and military leader of the Ottoman Empire.', lesson: 1, pronunciation: 'SUL-tun' },
    { term: 'Devshirme', definition: 'An Ottoman royal levy taking Balkan Christian boys to train as elite soldiers or state clerks.', lesson: 1, pronunciation: 'dev-SHEER-meh' },
    { term: 'Janissaries', definition: 'Full-time, salaried elite Ottoman infantry loyal directly to the Sultan and trained in musket warfare.', lesson: 1, pronunciation: 'JAN-ih-suh-reez' },
    { term: 'Millet System', definition: 'Ottoman rule letting Christian and Jewish communities run their own churches, schools, and family courts in exchange for tax.', lesson: 1, pronunciation: 'MIL-it SIS-tum' },
    { term: 'Kanun', definition: 'Written secular state laws issued by Sultan Suleiman alongside Sharia law to curb unfair taxes and corrupt judges.', lesson: 1, pronunciation: 'kah-NOON' },
    { term: 'Grand Vizier', definition: 'The Sultan’s chief minister, chairing the imperial council and overseeing armies or diplomacy.', lesson: 1, pronunciation: 'GRAND vih-ZEER' },
    { term: 'Sulh-i-kul', definition: 'Emperor Akbar’s policy meaning “peace with all,” welcoming open respect and debate across faiths.', lesson: 2, pronunciation: 'sool-hee-KOOL' },
    { term: 'Jizya', definition: 'A traditional head tax paid by non-Muslim subjects, abolished by Mughal Emperor Akbar in 1564.', lesson: 2, pronunciation: 'JIZ-yah' },
    { term: 'Ibadat Khana', definition: 'Akbar’s “House of Worship” at Fatehpur Sikri where Muslim, Hindu, Jain, Zoroastrian, and Christian scholars debated.', lesson: 2, pronunciation: 'ih-BAH-dut KAH-nah' },
    { term: 'Mansabdar', definition: 'A ranked Mughal noble official paid to govern provinces and maintain trained cavalrymen.', lesson: 2, pronunciation: 'mun-sub-DAR' },
    { term: 'Farman', definition: 'An official sealed royal decree issued by the Mughal ruler, famously signed by Empress Nur Jahan.', lesson: 2, pronunciation: 'far-MAHN' },
    { term: 'Muslin', definition: 'Ultra-fine handwoven cotton cloth produced in Mughal Bengal and prized across global markets.', lesson: 2, pronunciation: 'MUZ-lin' },
    { term: 'Treasure Fleet', definition: 'Giant Ming wooden ships led by Admiral Zheng He across the Indian Ocean between 1405 and 1433.', lesson: 3, pronunciation: 'TREZH-er FLEET' },
    { term: 'Forbidden City', definition: 'The vast walled imperial palace complex built in Beijing from 1406 as the heart of Ming and Qing rule.', lesson: 3, pronunciation: 'for-BID-un SIT-ee' },
    { term: 'Single Whip Reform', definition: 'A 1580s Ming tax change merging dues into one payment collected strictly in silver.', lesson: 3, pronunciation: 'SING-gul WIP' },
    { term: 'Porcelain', definition: 'Hard white-and-blue ceramic pottery fired at high heat in Chinese kiln towns such as Jingdezhen.', lesson: 3, pronunciation: 'POR-suh-lin' },
    { term: 'Manchu', definition: 'A horse-riding northern people from Manchuria who founded China’s Qing Dynasty in 1644.', lesson: 3, pronunciation: 'MAN-choo' },
    { term: 'Canton System', definition: 'Qing rules steering European sea traders through the southern port of Guangzhou under strict customs control.', lesson: 3, pronunciation: 'KAN-ton SIS-tum' },
    { term: 'Movable Type', definition: 'Reusable metal letters arranged in frames and inked to print identical pages rapidly.', lesson: 4, pronunciation: 'MOO-vuh-bul TIPE' },
    { term: 'Renaissance', definition: 'A cultural revival starting in Italy (c. 1350–1600) inspired by ancient Greek, Roman, and Islamic art and learning.', lesson: 4, pronunciation: 'rih-NAY-suns' },
    { term: 'Heliocentric', definition: 'The sun-centred astronomical model arguing that Earth and the planets orbit around the Sun.', lesson: 4, pronunciation: 'hee-lee-oh-SEN-trik' },
    { term: 'Empirical Method', definition: 'Testing claims through direct observation, measurement, and repeatable experiments rather than blind trust in old books.', lesson: 4, pronunciation: 'em-PIR-ih-kul METH-ud' },
    { term: 'Inquisition', definition: 'A Catholic Church court investigating teachings that challenged official doctrine, which tried Galileo in 1633.', lesson: 4, pronunciation: 'in-kwih-ZISH-un' },
    { term: 'Royal Society', definition: 'A scientific club founded in London in 1660 whose members tested experiments and published journals like Newton’s Principia.', lesson: 4, pronunciation: 'ROY-ul suh-SYE-uh-tee' },
    { term: 'Chinampas', definition: 'Fertile floating garden islands built by Mexica engineers on Lake Texcoco to feed Tenochtitlán.', lesson: 5, pronunciation: 'chih-NAM-puz' },
    { term: 'Codex', definition: 'An illustrated folding manuscript painted by Indigenous Nahua or Tlaxcalan artists recording history and events.', lesson: 5, pronunciation: 'KOH-deks' },
    { term: 'Khipu', definition: 'Coloured knotted cotton cords used by Inca accountants to track taxes, censuses, and storehouse goods.', lesson: 5, pronunciation: 'KEE-poo' },
    { term: 'Mita', definition: 'An Inca community work duty twisted by Spanish officials into harsh forced silver mining inside Potosí.', lesson: 5, pronunciation: 'MEE-tah' },
    { term: 'Columbian Exchange', definition: 'The post-1492 global transfer of crops, livestock, silver, and deadly diseases between the Americas and Afro-Eurasia.', lesson: 5, pronunciation: 'kuh-LUM-bee-un eks-CHAYNJ' },
    { term: 'Smallpox', definition: 'A deadly Old World virus that devastated Indigenous American populations who had no prior immunity after 1492.', lesson: 5, pronunciation: 'SMAWL-poks' },
    { term: 'Eurocentrism', definition: 'A habit of telling world history as if Europe was always the main driver of wealth, science, and power.', lesson: 6, pronunciation: 'yoo-roh-SEN-triz-um' },
    { term: 'Great Divergence', definition: 'Historian Kenneth Pomeranz’s term for the post-1750 shift when Western Europe finally pulled ahead of Asia’s economies.', lesson: 6, pronunciation: 'GRAYT dye-VUR-juns' },
    { term: 'Connected Histories', definition: 'Historian Sanjay Subrahmanyam’s idea that early modern empires shaped one another through shared silver, crops, guns, and books.', lesson: 6, pronunciation: 'kuh-NEK-tid HIS-tuh-reez' },
    { term: 'Piece of Eight', definition: 'A stamped Spanish silver 8-reales coin from Potosí or Mexico accepted as global currency from London to Guangzhou.', lesson: 6, pronunciation: 'PEES ov AYT' },
    { term: 'Manila Galleon', definition: 'Annual Spanish treasure ships sailing across the Pacific from Acapulco to Manila to swap American silver for Chinese silk and porcelain.', lesson: 6, pronunciation: 'muh-NIL-uh GAL-ee-un' },
    { term: 'Interpretation', definition: 'A historian’s argued view of the past, built by choosing which evidence and perspective to highlight.', lesson: 6, pronunciation: 'in-tur-prih-TAY-shun' },
  ],
};

const TEACHER_GUIDANCE = {
  unit_id: 'early_modern_empires',
  title: 'Gunpowder & Oceanic Empires (c. 1450–1750)',
  year_group: 'Year 8',
  overview: 'Evergreen KS3 v3 Year 8 global depth unit plugging the 1450–1750 chronological gap between Medieval World Connected (c. 900–1500) and First British Empire (1600–1838). Rotates across all 6 distinct second-order disciplinary concepts (1 per enquiry) with strict 3-Way Alignment, foregrounds non-European, Indigenous, and female voices (>70% of Layer 3 sources), and grounds Mughal India at its peak strictly before East India Company military conquest.',
  safeguarding_and_impartiality: [
    'Ottoman Devshirme (Lesson 1): Present honestly as a forced child levy separating Balkan Christian families alongside its unusual path to high state office—never romanticise coercion.',
    'Mughal India Before British Rule (Lesson 2): Honour agency-before-conquest scholarship by establishing Akbar’s Sulh-i-kul, Nur Jahan’s co-sovereignty, and Bengal/Gujarat’s quarter share of global output strictly before students encounter EIC conquest in First British Empire.',
    'Aztec & Inca Worlds, Smallpox & Potosí Mita (Lesson 5): Maintain solemn factual dignity on epidemic mortality and forced underground mining; foreground Indigenous authorship (Lienzo de Tlaxcala, Florentine Codex, khipu, Guaman Poma) and dismantle the Eurocentric “handful of Spaniards” myth.',
    'Historiographical Balance (Lesson 6): Contrast the Traditional Eurocentric View neutrally against Kenneth Pomeranz and Sanjay Subrahmanyam so pupils evaluate selected evidence rather than memorising slogans.',
  ],
  lessons: [], // Populated cleanly from lesson.teacher_notes in build script
};

const LIVING_TIMELINE = {
  unitId: 'early_modern_empires',
  schemaVersion: 'v1-curated-living-timeline',
  courseTitle: 'Gunpowder & Oceanic Empires (c. 1450–1750)',
  eyebrow: 'KEY STAGE 3 HISTORY • YEAR 8 GLOBAL EMPIRES CHRONOLOGY • 18 MILESTONES',
  beatLabels: {
    catalyst: 'Context',
    turningPoint: 'Turning Point',
    impact: 'Consequence',
    bridgeBadge: 'Leads To →',
  },
  streamFilters: [],
  eras: [
    { id: 'era_1', code: 'Part 1', badge: 'PART 1 • 1405–1500', pillLabel: 'Fleets, Press & Istanbul', title: 'Part 1: Zheng He, Gutenberg & Constantinople (1405–1500)', color: '#991b1b', accent: '#dc2626', softBg: '#fef2f2', softBorder: '#fecaca' },
    { id: 'era_2', code: 'Part 2', badge: 'PART 2 • 1519–1566', pillLabel: 'Gunpowder & Conquest', title: 'Part 2: Tenochtitlán, Panipat, Suleiman & Potosí (1519–1566)', color: '#b45309', accent: '#d97706', softBg: '#fffbeb', softBorder: '#fde68a' },
    { id: 'era_3', code: 'Part 3', badge: 'PART 3 • 1570–1658', pillLabel: 'Silver, Science & Nur Jahan', title: 'Part 3: Single Whip Silver, Galileo, Nur Jahan & Taj Mahal (1570–1658)', color: '#0f766e', accent: '#0d9488', softBg: '#f0fdfa', softBorder: '#99f6e4' },
    { id: 'era_4', code: 'Part 4', badge: 'PART 4 • 1660–1750', pillLabel: 'Qing, Newton & 1700 World', title: 'Part 4: Kangxi, Newton, Merian & Global Balance (1660–1750)', color: '#1e3a8a', accent: '#2563eb', softBg: '#eff6ff', softBorder: '#bfdbfe' },
  ],
  milestones: [
    {
      num: 1, id: 'eme_ms_1', era: 'era_1', date: '1405–1433', shortDate: '1405–33', shortTitle: 'Zheng He’s Fleets',
      title: 'Admiral Zheng He Sails Across the Indian Ocean', specTag: 'Enquiry 3', lessonIndex: 2, stageNum: 1,
      imageUrl: '/images/early_modern_empires/eme_l3_zheng_he_giraffe.jpg', imageCaption: 'Ming giraffe scroll from 1414.',
      catalyst: 'The Yongle Emperor funded massive Nanjing shipyards.',
      turningPoint: 'Over **200 Ming ships** reached Calicut and Malindi.',
      impact: 'Proved China led Asian sea diplomacy before 1433.',
      bridgeToNext: 'Beijing costs soon shifted focus north.',
      keyAgents: ['Admiral Zheng He', 'Yongle Emperor'],
      keyTerms: [
        { term: 'Treasure Fleet', definition: 'Giant Ming wooden ships sailing the Indian Ocean on diplomatic trade voyages between 1405 and 1433.' },
        { term: 'Malindi', definition: 'Swahili Coast port in East Africa that sent a live giraffe to the Ming court in 1414.' },
      ],
    },
    {
      num: 2, id: 'eme_ms_2', era: 'era_1', date: 'c. 1450', shortDate: 'c. 1450', shortTitle: 'Gutenberg’s Press',
      title: 'Movable Type Launches Europe’s Print Boom', specTag: 'Enquiry 4', lessonIndex: 3, stageNum: 1,
      imageUrl: '/images/early_modern_empires/eme_l4_gutenberg_bible.jpg', imageCaption: 'Gutenberg Bible, Mainz.',
      catalyst: 'Cheaper rag paper reached Europe via Islamic trade.',
      turningPoint: 'Johannes Gutenberg combined **metal movable type** with a screw press.',
      impact: 'Twenty million affordable printed books circulated by 1500.',
      bridgeToNext: 'Greek texts soon arrived from Constantinople.',
      keyAgents: ['Johannes Gutenberg'],
      keyTerms: [
        { term: 'Movable Type', definition: 'Reusable cast-metal letters set in frames to print identical pages rapidly.' },
        { term: 'Rag Paper', definition: 'Smooth linen paper spreading from China and the Islamic world that made mass printing affordable.' },
      ],
    },
    {
      num: 3, id: 'eme_ms_3', era: 'era_1', date: '29 May 1453', shortDate: '1453', shortTitle: 'Fall of Constantinople',
      title: 'Sultan Mehmed II Captures Constantinople', specTag: 'Enquiry 1', lessonIndex: 0, stageNum: 1,
      imageUrl: '/images/early_modern_empires/eme_l1_constantinople_1453.jpg', imageCaption: 'Mehmed II and siege artillery.',
      catalyst: 'Giant bronze cannons pounded Byzantine walls for 53 days.',
      turningPoint: 'Mehmed II made the city—known in Turkish as **Istanbul**—his imperial seat.',
      impact: 'Ottoman sultans controlled the trade bridge between Europe and Asia.',
      bridgeToNext: 'Expelled Spanish Jews found refuge here in 1492.',
      keyAgents: ['Sultan Mehmed II'],
      keyTerms: [
        { term: 'Istanbul', definition: 'Imperial capital of the Ottoman Empire commanding the sea strait between Europe and Asia.' },
        { term: 'Bronze Bombard', definition: 'Massive cast-bronze siege artillery capable of shattering medieval stone fortifications.' },
      ],
    },
    {
      num: 4, id: 'eme_ms_4', era: 'era_1', date: '1492', shortDate: '1492', shortTitle: '1492 Refuge & Atlantic',
      title: 'Ottoman Welcome of Jews & Columbus Reaches Caribbean', specTag: 'Enquiry 1', lessonIndex: 0, stageNum: 2,
      imageUrl: '/images/early_modern_empires/eme_l1_mehmed_ii_bellini.jpg', imageCaption: 'Ottoman–Mediterranean crossroads.',
      catalyst: 'Spain expelled Jewish communities while backing Columbus.',
      turningPoint: 'Bayezid II welcomed **Sephardic Jews** while Spain crossed the Atlantic.',
      impact: 'Salonika thrived while the Columbian Exchange began.',
      bridgeToNext: 'Spanish ships soon reached central Mexico.',
      keyAgents: ['Sultan Bayezid II'],
      keyTerms: [
        { term: 'Millet System', definition: 'Ottoman rule letting Christian and Jewish communities run their own worship and local courts.' },
        { term: 'Columbian Exchange', definition: 'Post-1492 global transfer of crops, livestock, silver, and diseases between hemispheres.' },
      ],
    },
    {
      num: 5, id: 'eme_ms_5', era: 'era_2', date: '1519–1521', shortDate: '1519–21', shortTitle: 'Fall of Tenochtitlán',
      title: 'Tlaxcalan Allies, Malintzin & Smallpox Break Aztec Rule', specTag: 'Enquiry 5', lessonIndex: 4, stageNum: 2,
      imageUrl: '/images/early_modern_empires/eme_l5_malintzin_codex.jpg', imageCaption: 'Lienzo de Tlaxcala diplomacy.',
      catalyst: 'Tlaxcalan states resented heavy Mexica tribute rule.',
      turningPoint: '**Malintzin’s diplomacy**, Tlaxcalan armies, and 1520 **smallpox** proved decisive.',
      impact: 'Tenochtitlán surrendered in August 1521, yet Nahua culture endured.',
      bridgeToNext: 'Smallpox raced south toward the Inca Andes.',
      keyAgents: ['Malintzin', 'Tlaxcalan Lords', 'Hernán Cortés'],
      keyTerms: [
        { term: 'Chinampas', definition: 'Fertile floating garden islands feeding Tenochtitlán’s 200,000 inhabitants.' },
        { term: 'Codex', definition: 'Illustrated Indigenous manuscript recording Mexica and Tlaxcalan history.' },
      ],
    },
    {
      num: 6, id: 'eme_ms_6', era: 'era_2', date: 'Apr 1526', shortDate: '1526', shortTitle: 'Battle of Panipat',
      title: 'Babur’s Cannons Found the Mughal Empire', specTag: 'Enquiry 2', lessonIndex: 1, stageNum: 1,
      imageUrl: '/images/early_modern_empires/eme_l2_babur_panipat.jpg', imageCaption: 'Baburnama miniature of Panipat.',
      catalyst: 'Babur marched south from Kabul with 12,000 troops.',
      turningPoint: 'Chained carts and **Ottoman-style cannons** broke Lodi’s elephants.',
      impact: 'Launched one of history’s wealthiest South Asian dynasties.',
      bridgeToNext: 'Months later, Suleiman won Mohács in Hungary.',
      keyAgents: ['Emperor Babur'],
      keyTerms: [
        { term: 'Baburnama', definition: 'Emperor Babur’s vivid eyewitness memoir recording Panipat and India’s skilled craftspeople.' },
        { term: 'Matchlock', definition: 'Early gunpowder musket fired by a slow-burning cord alongside field cannons.' },
      ],
    },
    {
      num: 7, id: 'eme_ms_7', era: 'era_2', date: 'Aug 1526', shortDate: '1526', shortTitle: 'Mohács & Suleiman',
      title: 'Suleiman’s Janissaries Win Mohács & Expand Kanun Law', specTag: 'Enquiry 1', lessonIndex: 0, stageNum: 3,
      imageUrl: '/images/early_modern_empires/eme_l1_mohacs_miniature.jpg', imageCaption: 'Suleymanname miniature of Mohács.',
      catalyst: 'Suleiman led paid Janissaries and field guns up the Danube.',
      turningPoint: 'Ottoman volley fire crushed Hungary at **Mohács**.',
      impact: 'Paired with written Kanun codes and Hurrem Sultan’s palace counsel.',
      bridgeToNext: 'Suleiman’s western reach paused at Vienna in 1529.',
      keyAgents: ['Suleiman I', 'Hurrem Sultan'],
      keyTerms: [
        { term: 'Janissaries', definition: 'Salaried elite Ottoman infantry trained in disciplined musket warfare.' },
        { term: 'Kanun', definition: 'Written secular laws issued by Suleiman to protect fair taxes and justice.' },
      ],
    },
    {
      num: 8, id: 'eme_ms_8', era: 'era_2', date: '1532–1536', shortDate: '1532–36', shortTitle: 'Cajamarca & Cusco',
      title: 'Inca Civil War, Pizarro’s Ambush & Manco Inca’s Siege', specTag: 'Enquiry 5', lessonIndex: 4, stageNum: 3,
      imageUrl: '/images/early_modern_empires/eme_l5_sacsayhuaman_cusco.jpg', imageCaption: 'Inca fortress walls at Sacsayhuamán.',
      catalyst: 'Smallpox killed Huayna Capac, splitting Tawantinsuyu in civil war.',
      turningPoint: 'Pizarro captured **Atahualpa** at Cajamarca (1532); **Manco Inca** besieged Cusco (1536).',
      impact: 'Spain seized Andean cities while Inca resistance endured until 1572.',
      bridgeToNext: 'Silver was soon uncovered inside Potosí.',
      keyAgents: ['Atahualpa', 'Manco Inca', 'Francisco Pizarro'],
      keyTerms: [
        { term: 'Tawantinsuyu', definition: 'Quechua name for the vast Inca Empire centred on Cusco across the Andes.' },
        { term: 'Khipu', definition: 'Coloured knotted cords used by Andean accountants to track tribute and stores.' },
      ],
    },
    {
      num: 9, id: 'eme_ms_9', era: 'era_2', date: '1543', shortDate: '1543', shortTitle: 'Copernicus & Vesalius',
      title: 'Two Printed Books Challenge Ancient Medicine and Skies', specTag: 'Enquiry 4', lessonIndex: 3, stageNum: 3,
      imageUrl: '/images/early_modern_empires/eme_l4_printing_workshop.jpg', imageCaption: 'Early modern printing press.',
      catalyst: 'Exact printed diagrams reached scholars across borders.',
      turningPoint: '**Vesalius** corrected anatomy while **Copernicus** proposed a sun-centred universe.',
      impact: 'No single ruler or church could burn every printed copy.',
      bridgeToNext: 'Silver mines in Peru soon transformed global trade.',
      keyAgents: ['Nicolaus Copernicus', 'Andreas Vesalius'],
      keyTerms: [
        { term: 'Heliocentric', definition: 'Astronomical model placing the Sun at the centre with Earth orbiting around it.' },
        { term: 'Renaissance', definition: 'Cultural revival drawing on classical Greek, Roman, and Islamic scholarship.' },
      ],
    },
    {
      num: 10, id: 'eme_ms_10', era: 'era_2', date: '1545–1550', shortDate: '1545', shortTitle: 'Potosí Silver Mountain',
      title: 'Cerro Rico Silver & Forced Mita Labour Begin', specTag: 'Enquiry 5', lessonIndex: 4, stageNum: 5,
      imageUrl: '/images/early_modern_empires/eme_l6_piece_of_eight.jpg', imageCaption: 'Spanish silver 8-reales coin.',
      catalyst: 'Prospector Diego Gualpa uncovered rich veins inside Cerro Rico.',
      turningPoint: 'Spanish bosses forced Andean villagers into **mita** mining.',
      impact: 'Friar Santo Tomás called Potosí a “mouth of hell” as silver flooded the globe.',
      bridgeToNext: 'Mughal India and Ming China absorbed Potosí’s silver.',
      keyAgents: ['Diego Gualpa', 'Domingo de Santo Tomás'],
      keyTerms: [
        { term: 'Mita', definition: 'Inca community work duty twisted by colonial officials into harsh forced silver mining.' },
        { term: 'Piece of Eight', definition: 'Stamped Spanish silver coin accepted worldwide from London to Guangzhou.' },
      ],
    },
    {
      num: 11, id: 'eme_ms_11', era: 'era_2', date: '1557–1564', shortDate: '1564', shortTitle: 'Süleymaniye & Sulh-i-kul',
      title: 'Sinan’s Mosque & Akbar Abolishes the Jizya Tax', specTag: 'Enquiry 2', lessonIndex: 1, stageNum: 2,
      imageUrl: '/images/early_modern_empires/eme_l2_akbar_fatehpur.jpg', imageCaption: 'Emperor Akbar at Fatehpur Sikri.',
      catalyst: 'Both Suleiman and Akbar ruled millions across diverse faiths.',
      turningPoint: 'Akbar ended the **jizya tax** (1564) and championed **Sulh-i-kul**.',
      impact: 'Paired with Todar Mal’s land survey, Mughal wealth soared.',
      bridgeToNext: 'Basel soon printed Ibn al-Haytham’s Arabic optics.',
      keyAgents: ['Emperor Akbar', 'Raja Todar Mal', 'Mimar Sinan'],
      keyTerms: [
        { term: 'Sulh-i-kul', definition: 'Akbar’s policy of “peace with all,” encouraging respectful interfaith debate.' },
        { term: 'Jizya', definition: 'Non-Muslim head tax abolished by Akbar in 1564 to win Hindu trust.' },
      ],
    },
    {
      num: 12, id: 'eme_ms_12', era: 'era_3', date: '1570–1572', shortDate: '1572', shortTitle: 'Ortelius & Ibn al-Haytham',
      title: 'World Atlas Printed & Islamic Optics Enters European Print', specTag: 'Enquiry 4', lessonIndex: 3, stageNum: 2,
      imageUrl: '/images/early_modern_empires/eme_l4_ibn_al_haytham_optics.jpg', imageCaption: '1572 Basel edition of Book of Optics.',
      catalyst: 'European presses printed both maps and medieval Arabic science.',
      turningPoint: 'Basel printed **Ibn al-Haytham’s Book of Optics** (1572) alongside Ortelius’s atlas.',
      impact: 'Arabic optics directly guided European telescope makers.',
      bridgeToNext: 'Ming silver taxes soon accelerated Pacific galleons.',
      keyAgents: ['Ibn al-Haytham', 'Abraham Ortelius'],
      keyTerms: [
        { term: 'Eurocentrism', definition: 'Portraying Europe as always superior, seen on Ortelius’s 1570 title page.' },
        { term: 'Optics', definition: 'Science of light and vision pioneered in eleventh-century Cairo by Ibn al-Haytham.' },
      ],
    },
    {
      num: 13, id: 'eme_ms_13', era: 'era_3', date: '1580s', shortDate: '1580s', shortTitle: 'Single Whip Silver Boom',
      title: 'Ming Silver Taxes Link Potosí to Jingdezhen Kilns', specTag: 'Enquiry 3', lessonIndex: 2, stageNum: 3,
      imageUrl: '/images/early_modern_empires/eme_l3_ming_porcelain_jar.jpg', imageCaption: 'Ming blue-and-white porcelain jar.',
      catalyst: 'Ming officials simplified tax collection into a single silver levy.',
      turningPoint: 'The **Single Whip Reform** pulled Japanese and Andean silver via **Manila**.',
      impact: 'Chinese porcelain, tea, and silk anchored global commerce.',
      bridgeToNext: 'Galileo soon aimed a telescope at Jupiter.',
      keyAgents: ['Ming Tax Reformers', 'Jingdezhen Potters'],
      keyTerms: [
        { term: 'Single Whip Reform', definition: 'Late-1500s Ming law requiring taxes to be paid strictly in silver.' },
        { term: 'Manila Galleon', definition: 'Annual Pacific ship swapping American silver for Chinese silk and porcelain.' },
      ],
    },
    {
      num: 14, id: 'eme_ms_14', era: 'era_3', date: '1610–1633', shortDate: '1610–33', shortTitle: 'Galileo’s Telescope & Trial',
      title: 'Moon Craters Printed & The Roman Inquisition Trial', specTag: 'Enquiry 4', lessonIndex: 3, stageNum: 4,
      imageUrl: '/images/early_modern_empires/eme_l4_galileo_moon.png', imageCaption: 'Galileo’s 1610 Moon drawings.',
      catalyst: 'Galileo aimed an improved spyglass skyward in Padua.',
      turningPoint: 'He printed **Moon craters** and Jupiter’s moons (1610) before his **1633 trial**.',
      impact: 'Dutch print shops kept Galileo’s work circulating despite house arrest.',
      bridgeToNext: 'Meanwhile in Agra, Nur Jahan minted royal coins.',
      keyAgents: ['Galileo Galilei'],
      keyTerms: [
        { term: 'Inquisition', definition: 'Catholic Church court that placed Galileo under lifelong house arrest in 1633.' },
        { term: 'Sidereus Nuncius', definition: 'Galileo’s 1610 printed book revealing craters on the Moon and four moons of Jupiter.' },
      ],
    },
    {
      num: 15, id: 'eme_ms_15', era: 'era_3', date: '1615–1626', shortDate: '1624', shortTitle: 'Guaman Poma & Nur Jahan',
      title: 'Andean Protest Art & Empress Nur Jahan’s Silver Rupees', specTag: 'Enquiry 2', lessonIndex: 1, stageNum: 4,
      imageUrl: '/images/early_modern_empires/eme_l2_nur_jahan_coin.jpg', imageCaption: 'Patna silver coin of Nur Jahan.',
      catalyst: 'Empress Nur Jahan governed openly while Jahangir fell ill.',
      turningPoint: 'Nur Jahan issued sealed **farmans** and **Patna silver coins**; Guaman Poma sent his protest.',
      impact: 'Proved female sovereignty in Agra and resilient Indigenous advocacy in Peru.',
      bridgeToNext: 'Shah Jahan soon raised Agra’s white marble Taj Mahal.',
      keyAgents: ['Empress Nur Jahan', 'Felipe Guaman Poma'],
      keyTerms: [
        { term: 'Farman', definition: 'Official sealed Mughal royal decree signed by Nur Jahan in her own name.' },
        { term: 'Quipucamayoc', definition: 'Skilled Andean accountant using knotted khipu cords depicted by Guaman Poma.' },
      ],
    },
    {
      num: 16, id: 'eme_ms_16', era: 'era_3', date: '1632–1658', shortDate: '1644', shortTitle: 'Taj Mahal & Qing Conquest',
      title: 'Mughal Marble Peak & Manchu Qing Dynasty Takes Beijing', specTag: 'Enquiry 3', lessonIndex: 2, stageNum: 4,
      imageUrl: '/images/early_modern_empires/eme_l2_taj_mahal_agra.jpg', imageCaption: 'The Taj Mahal in Agra.',
      catalyst: 'Mughal textiles thrived while Ming China faced famine and revolt.',
      turningPoint: 'Shah Jahan raised the **Taj Mahal**; **Manchu armies** entered Beijing (1644).',
      impact: 'Both India and Qing China grew into giant seventeenth-century superpowers.',
      bridgeToNext: 'Kangxi and London’s Royal Society soon transformed learning.',
      keyAgents: ['Shah Jahan', 'Manchu Rulers'],
      keyTerms: [
        { term: 'Manchu', definition: 'Northern horsemen who founded China’s Qing Dynasty in 1644.' },
        { term: 'Muslin', definition: 'Sheer Bengal cotton cloth powering Mughal India’s quarter share of global output.' },
      ],
    },
    {
      num: 17, id: 'eme_ms_17', era: 'era_4', date: '1661–1705', shortDate: '1687', shortTitle: 'Kangxi, Newton & Merian',
      title: 'Qing Astronomy, Newton’s Principia & Merian’s Suriname', specTag: 'Enquiry 4', lessonIndex: 3, stageNum: 5,
      imageUrl: '/images/early_modern_empires/eme_l4_newton_principia.png', imageCaption: 'Title page of Newton’s Principia (1687).',
      catalyst: 'Empirical societies and court scholars tested nature directly.',
      turningPoint: '**Newton** published gravity laws (1687); **Merian** painted Suriname (1705); **Kangxi** expanded Qing rule.',
      impact: 'Modern scientific method matured alongside a booming Qing empire.',
      bridgeToNext: 'Historians still debate who truly led the globe in 1700.',
      keyAgents: ['Isaac Newton', 'Maria Sibylla Merian', 'Kangxi Emperor'],
      keyTerms: [
        { term: 'Empirical Method', definition: 'Testing ideas through observation, measurement, and repeatable experiments.' },
        { term: 'Royal Society', definition: 'London scientific body founded in 1660 that licensed Newton’s Principia.' },
      ],
    },
    {
      num: 18, id: 'eme_ms_18', era: 'era_4', date: '1700–1750', shortDate: '1700–50', shortTitle: 'Asia Leads World Output',
      title: 'Many Centres of Power Before the Great Divergence', specTag: 'Enquiry 6', lessonIndex: 5, stageNum: 5,
      imageUrl: '/images/early_modern_empires/eme_l6_manila_galleon_goods.jpg', imageCaption: 'Chinese luxury silk & Manila cargo.',
      catalyst: 'Silver still flowed east to pay for Asian textiles, tea, and porcelain.',
      turningPoint: 'Qing China and Mughal India held **over 50% of world output** in 1700.',
      impact: 'Modern historians date Europe’s decisive lead to after 1750.',
      bridgeToNext: 'Sets the stage for the First British Empire.',
      keyAgents: ['Kenneth Pomeranz', 'Sanjay Subrahmanyam'],
      keyTerms: [
        { term: 'Great Divergence', definition: 'Post-1750 shift when Western Europe pulled ahead of Asia’s economies.' },
        { term: 'Connected Histories', definition: 'Approach showing empires shaped one another through shared silver, ideas, and goods.' },
      ],
    },
  ],
};

const LITERARY_COMPANION = [
  {
    lesson_index: 0,
    lesson_id: 'l1_ottoman_empire_suleiman',
    lesson_label: 'Enquiry 1',
    short_tab_title: '1. Topkapi Letters',
    literary_mode: 'intimate_eyewitness',
    provenance_tier: 'adapted_primary',
    source_type: 'intimate_eyewitness',
    source_type_label: 'Palace Correspondence · Istanbul (c. 1530s)',
    is_primary: true,
    is_adapted: true,
    book_title: '“Do Not Withhold Your Letters”: Hurrem Sultan Writes From Topkapi',
    author: 'Hurrem Sultan · Adapted From Ottoman Imperial Archive Letters',
    provenance_note: 'Composite adaptation into clear Year 8 English blending themes from several surviving sixteenth-century Topkapi Palace letters of Hurrem Sultan.',
    author_context: 'While Sultan Suleiman led armies far across Hungary and Iraq, his wife Hurrem Sultan managed family news, city stability, and court politics from Istanbul.',
    cover_image: '/images/early_modern_empires/eme_l1_suleymaniye_mosque.jpg',
    cover_caption: 'Marble courtyard arches of Istanbul’s Süleymaniye Mosque built during Suleiman and Hurrem’s era.',
    vocabVault: [
      { term: 'Topkapi', pronunciation: 'top-KAH-pee', def: 'The walled royal palace overlooking the sea strait in Istanbul.' },
      { term: 'Courier', pronunciation: 'KUHR-ee-uh', def: 'A fast mounted messenger carrying sealed imperial letters.' },
      { term: 'Anguish', pronunciation: 'ANG-gwish', def: 'Deep emotional pain caused by long separation or worry.' },
      { term: 'Plague', pronunciation: 'PLAYG', def: 'A deadly contagious outbreak that periodically struck crowded cities.' },
    ],
    extract: 'My dearest Sultan, my bright sun, there is no measure for the burning anguish I feel while you ride far from Istanbul. Even the marble courtyard fountains seem quiet and empty without the sound of your voice. Each morning I watch the road for a dusty courier carrying your royal seal.\n\nIf you ask about your capital city, know that the summer plague still lingers in several narrow quarters, though far fewer houses are shut than last month. Our sons are well and study hard with their palace tutors, asking every sunset when their father’s banners will shine again across the hills.\n\nYet I must also warn you plainly, as your loyal eyes inside Topkapi Palace. Certain ambitious courtiers whisper too boldly when your camp lies weeks away on the border. Keep close guard around your council tent, and do not trust smooth words from men who seek higher rank.\n\nI have packed soft silk shirts stitched by my own hands along with sweet rosewater and warm spices for your journey. Have pity on this lonely heart, my Sultan, and do not withhold your noble letters. Write swiftly so that peace may return to Topkapi until God brings you safely home.',
    parent_discussion: [
      { question: 'What everyday city news did Hurrem report to Suleiman alongside her personal feelings?', answer: 'She reported on the summer plague easing in Istanbul and how their sons were studying.' },
      { question: 'Which paragraph shows Hurrem acting as a sharp political adviser as well as a loving wife?', answer: 'The third paragraph, where she warns Suleiman not to trust ambitious courtiers whispering behind his back.' },
      { question: 'Why are personal letters like Hurrem’s so valuable for historians studying royal courts?', answer: 'They show human emotion and hidden female political influence that battle chronicles often leave out.' },
    ],
    story_check: [
      { question: 'What danger in Istanbul did Hurrem update Suleiman about?', options: ['A lingering summer plague', 'A winter sea freeze', 'A rebel cannon attack', 'A drought in Egypt'], correctIndex: 0, feedback: 'Hurrem tracked public health in Istanbul, reassuring Suleiman that fewer houses were shut.' },
      { question: 'What handmade gifts did Hurrem send along with her letter?', options: ['Gold swords and maps', 'Silk shirts and rosewater', 'Silver coins and spices', 'Books and brass clocks'], correctIndex: 1, feedback: 'She sent silk shirts stitched by her own hands alongside sweet rosewater.' },
      { question: 'Who did Hurrem warn Suleiman to watch carefully?', options: ['Venetian sea captains', 'Ambitious courtiers', 'Balkan village farmers', 'Polish royal messengers'], correctIndex: 1, feedback: 'Hurrem acted as Suleiman’s trusted eyes in Istanbul, warning him about ambitious courtiers.' },
    ],
    monday_cold_call: { question: 'How did Hurrem Sultan combine personal care with political advice in her letters from Topkapi?', answer: 'She shared family and plague news while warning Suleiman about ambitious court rivals.' },
    studio_audio: '/audio/reading/early_modern_empires/r0.mp3',
    studio_voice_label: 'Studio Female Historian · Palace Letter',
    audio_file: '/audio/reading/early_modern_empires/r0.mp3',
  },
  {
    lesson_index: 1,
    lesson_id: 'l2_mughal_india_akbar_nur_jahan',
    lesson_label: 'Enquiry 2',
    short_tab_title: '2. Empress on Elephant',
    literary_mode: 'storied_micro_history',
    provenance_tier: 'storied_micro_history',
    source_type: 'storied_micro_history',
    source_type_label: 'True Historical Story · Malwa & Agra (1617–1624)',
    is_primary: false,
    is_adapted: false,
    book_title: 'Four Tigers and a Silver Coin: Empress Nur Jahan in Action',
    author: 'HistoryStep · Grounded in Jahangir’s Tuzuk-i-Jahangiri Memoir',
    provenance_note: 'Original true narrative grounded in Emperor Jahangir’s eyewitness memoir Tuzuk-i-Jahangiri (1617) and surviving Patna mint silver coins.',
    author_context: 'While travelling through Malwa in 1617, Mughal scouts reported four fierce tigers prowling near the royal camp. Emperor Jahangir handed his musket to Empress Nur Jahan.',
    cover_image: '/images/early_modern_empires/eme_l2_nur_jahan_portrait.jpg',
    cover_caption: 'Empress Nur Jahan holding a portrait of Emperor Jahangir, c. 1627 (Public Domain).',
    vocabVault: [
      { term: 'Howdah', pronunciation: 'HOW-duh', def: 'A wooden seat strapped high on the back of a royal elephant.' },
      { term: 'Matchlock', pronunciation: 'MACH-lok', def: 'A heavy early musket fired using a slow-burning cord.' },
      { term: 'Rupee', pronunciation: 'roo-PEE', def: 'The heavy silver coin used across the Mughal Empire.' },
      { term: 'Mint', pronunciation: 'MINT', def: 'A royal workshop where official silver and gold coins were stamped.' },
    ],
    extract: 'Tall grass rustled along the forest edge in Malwa during the royal tour of 1617. Scouts had tracked four prowling tigers threatening the imperial camp. Emperor Jahangir knew his wife was already famous for her calm nerve, so he invited Empress Nur Jahan to take the lead.\n\nPerched high inside a swaying wooden howdah atop a giant elephant, Nur Jahan lifted a heavy matchlock musket. Firing accurately from a shifting elephant was notoriously hard even for seasoned soldiers. Yet Nur Jahan kept her eyes steady as the grass parted.\n\nSix sharp shots rang across the clearing. Not one bullet missed its mark. In his diary that evening, an astonished Jahangir recorded that she brought down two tigers with single shots and finished the other two with two shots each—six shots in all. He rewarded her on the spot with a pair of diamond bracelets and a thousand gold coins.\n\nThat same iron nerve soon guided the empire itself. Within a few years, mint masters in Patna and Agra were hammering heavy silver rupees stamped with Nur Jahan’s own imperial title. Whether holding a musket or a royal seal, she refused to sit quietly behind a palace curtain.',
    parent_discussion: [
      { question: 'Why was hitting four tigers from an elephant howdah considered so impressive?', answer: 'A swaying elephant made aiming a heavy matchlock musket extremely difficult even for trained soldiers.' },
      { question: 'How did Jahangir’s diary describe Nur Jahan’s six shots in 1617?', answer: 'He wrote she killed two tigers with one shot each and the other two with two shots each, without missing.' },
      { question: 'How did Nur Jahan’s bravery on the hunt connect to her role at the Agra court?', answer: 'The same steady nerve helped her sign royal farmans, mint silver coins, and lead troops to rescue Jahangir.' },
    ],
    story_check: [
      { question: 'How many shots did Nur Jahan need to kill all four tigers in 1617?', options: ['Six shots', 'Two shots', 'Twelve shots', 'Twenty shots'], correctIndex: 0, feedback: 'Jahangir’s memoir records she fired six shots—two single shots plus two shots each on the other two.' },
      { question: 'Where do we know the exact details of Nur Jahan’s 1617 hunt from?', options: ['Emperor Jahangir’s diary', 'An English sea logbook', 'A Portuguese poem', 'An Ottoman peace treaty'], correctIndex: 0, feedback: 'Jahangir recorded the event proudly in his own memoir, the Tuzuk-i-Jahangiri.' },
      { question: 'What silver proof of Nur Jahan’s authority did mints in Patna strike?', options: ['Silver rupees bearing her name', 'Silver swords for archers', 'Silver bells for elephants', 'Silver cups for envoys'], correctIndex: 0, feedback: 'Stamping her name onto imperial silver rupees proved her open co-sovereignty.' },
    ],
    monday_cold_call: { question: 'Why did Jahangir record Nur Jahan’s 1617 Malwa hunt so proudly in his memoir?', answer: 'She killed four tigers with six steady shots from a swaying elephant howdah without missing once.' },
    studio_audio: '/audio/reading/early_modern_empires/r1.mp3',
    studio_voice_label: 'Studio Male Historian · True Story',
    audio_file: '/audio/reading/early_modern_empires/r1.mp3',
  },
  {
    lesson_index: 2,
    lesson_id: 'l3_ming_qing_china_silver',
    lesson_label: 'Enquiry 3',
    short_tab_title: '3. The 1414 Giraffe',
    literary_mode: 'storied_micro_history',
    provenance_tier: 'storied_micro_history',
    source_type: 'storied_micro_history',
    source_type_label: 'True Historical Story · Nanjing (Autumn 1414)',
    is_primary: false,
    is_adapted: false,
    book_title: 'The Tallest Passenger on the Ocean: Malindi’s Giraffe in Nanjing',
    author: 'HistoryStep · Grounded in Shen Du’s 1414 Scroll & Ming Court Records',
    provenance_note: 'Original true narrative grounded in Ming Veritable Records and court scholar Shen Du’s 1414 poem on the giraffe scroll.',
    author_context: 'During Admiral Zheng He’s fourth Indian Ocean expedition, envoys from Bengal and Malindi in East Africa brought an extraordinary creature across thousands of ocean miles to Ming China.',
    cover_image: '/images/early_modern_empires/eme_l3_zheng_he_giraffe.jpg',
    cover_caption: 'Ming dynasty silk painting of the giraffe and attendant presented to the Yongle Emperor (Public Domain).',
    vocabVault: [
      { term: 'Qilin', pronunciation: 'chee-LIN', def: 'A mythical gentle beast in Chinese lore said to appear only under a wise ruler.' },
      { term: 'Junk', pronunciation: 'JUNGK', def: 'A sturdy Chinese ocean vessel built with watertight compartments and ribbed sails.' },
      { term: 'Envoy', pronunciation: 'EN-voy', def: 'An official diplomat sent by one ruler to greet another kingdom.' },
      { term: 'Scroll', pronunciation: 'SKROHL', def: 'A long painted silk roll unrolled carefully for viewing at court.' },
    ],
    extract: 'Crowds packed the wide stone gates of Nanjing in autumn 1414, craning their necks toward the busy river harbour. Down the avenue stepped a gentle creature taller than two horses stacked together. Its long brown-spotted neck swayed peacefully beside a bearded attendant holding a simple woven cloth halter.\n\nNo one in Ming China had ever seen a live giraffe before. Gifted first to Bengal from Malindi in East Africa, this giraffe arrived with Bengal’s envoys in 1414. One year later, Malindi’s own diplomats sailed to China with a second giraffe. Both survived months aboard sturdy wooden Ming ships fed on leaves and grain.\n\nWhen the creature bowed its long head inside the imperial palace courtyard, delighted ministers gasped in amazement. In Somali, the animal’s name sounded remarkably close to “qilin,” the mythical gentle beast that Chinese legends claimed appeared only during the reign of a truly wise emperor. Court painter Shen Du swiftly captured its spotted coat on golden silk.\n\nThe Yongle Emperor tried to look modest, yet he knew the gift carried immense diplomatic power. One peaceful animal walking through Nanjing proved China’s treasure fleets had knitted Bengal and East African ports straight into Beijing’s world—decades before any European ship rounded Africa’s tip.',
    parent_discussion: [
      { question: 'How did the giraffe survive a sea journey of thousands of miles to Nanjing?', answer: 'Crew aboard a sturdy Ming treasure junk cared for it over months with fresh leaves and grain.' },
      { question: 'Why did Ming ministers excitedly compare the giraffe to a mythical qilin?', answer: 'Its African name sounded like qilin, and legends said a qilin appeared only under a wise ruler.' },
      { question: 'What does this 1414 event show about links between East Africa and China before Europe entered the Indian Ocean?', answer: 'It proves African and Asian kingdoms already traded and exchanged diplomats peacefully across the sea.' },
    ],
    story_check: [
      { question: 'From which East African coast did the 1414 giraffe originate before reaching China?', options: ['Malindi on the Swahili Coast', 'Algiers in North Africa', 'Cairo beside the Nile', 'Cape Town in the south'], correctIndex: 0, feedback: 'Malindi’s traders connected East Africa to Bengal and Zheng He’s Ming voyages.' },
      { question: 'Who painted the famous 1414 court scroll celebrating the giraffe?', options: ['Shen Du', 'Ma Huan', 'Liu Daxia', 'Kangxi'], correctIndex: 0, feedback: 'Ming court scholar Shen Du painted the scroll and wrote a celebratory poem above it.' },
      { question: 'What mythical creature did Ming courtiers believe the giraffe resembled?', options: ['A gentle qilin', 'A sea dragon', 'A golden phoenix', 'A mountain tiger'], correctIndex: 0, feedback: 'Its Somali name sounded close to qilin, a lucky sign of wise rule.' },
    ],
    monday_cold_call: { question: 'Why did the arrival of Malindi’s giraffe in 1414 delight the Ming Yongle Emperor?', answer: 'Ministers linked it to the lucky mythical qilin, showcasing China’s peaceful reach to East Africa.' },
    studio_audio: '/audio/reading/early_modern_empires/r2.mp3',
    studio_voice_label: 'Studio Female Historian · True Story',
    audio_file: '/audio/reading/early_modern_empires/r2.mp3',
  },
  {
    lesson_index: 3,
    lesson_id: 'l4_renaissance_print_science',
    lesson_label: 'Enquiry 4',
    short_tab_title: '4. Four Tiny Moons',
    literary_mode: 'intimate_eyewitness',
    provenance_tier: 'adapted_primary',
    source_type: 'intimate_eyewitness',
    source_type_label: 'Scientific Logbook · Padua (January 1610)',
    is_primary: true,
    is_adapted: true,
    book_title: 'Four Tiny Stars Beside Jupiter: Galileo’s Winter Notebook',
    author: 'Galileo Galilei · Adapted From Sidereus Nuncius (1610)',
    provenance_note: 'Adapted directly from Galileo Galilei’s public-domain Latin treatise Sidereus Nuncius (Venice, March 1610).',
    author_context: 'Standing in his freezing Padua garden in January 1610, Galileo pointed a hand-ground glass telescope at Jupiter and noticed three tiny points of light lined up like beads.',
    cover_image: '/images/early_modern_empires/eme_l4_galileo_moon.png',
    cover_caption: 'Galileo’s printed engravings of the Moon’s shadowed craters from Sidereus Nuncius (1610, Public Domain).',
    vocabVault: [
      { term: 'Spyglass', pronunciation: 'SPY-glahs', def: 'An early name for a brass-and-glass telescope tube.' },
      { term: 'Crater', pronunciation: 'KRAY-tuh', def: 'A bowl-shaped hollow casting dark shadows across the Moon’s face.' },
      { term: 'Orbit', pronunciation: 'OR-bit', def: 'The curved path one heavenly body travels around another.' },
      { term: 'Venice', pronunciation: 'VEN-iss', def: 'The bustling Italian port whose print shops rushed Galileo’s book out.' },
    ],
    extract: 'On the seventh day of January in 1610, at the first hour of night, I turned my new spyglass toward the bright planet Jupiter. Having ground sharper lenses than before, I noticed something no human eye had ever recorded. Three tiny, brilliant stars sat right beside Jupiter in a straight line—two to the east and one to the west.\n\nAt first I supposed them to be ordinary fixed stars. Yet the very next night, led by I know not what curiosity, I looked again. My breath caught in the frosty air. All three little stars now stood to the west of Jupiter! Fixed stars could never jump across the sky overnight.\n\nCloudy winter fog blocked my view on the ninth of January, leaving me pacing anxiously indoors. On the tenth, the sky cleared and two tiny moons shone east of Jupiter. By the eleventh one glowed twice as bright, and on the thirteenth a fourth tiny companion appeared.\n\nNo doubt remained. Four small worlds were circling Jupiter just as our Moon circles Earth. That proved ancient books were wrong to claim everything in heaven moved around Earth alone. I rushed my ink sketches straight to a Venice printer so every reader in Europe could see with their own eyes.',
    parent_discussion: [
      { question: 'What sudden change on 8 January 1610 proved those three bright dots were NOT ordinary fixed stars?', answer: 'All three dots had shifted to the opposite side of Jupiter overnight.' },
      { question: 'Why was Galileo frustrated by the cloudy winter night of 9 January in Padua?', answer: 'He desperately needed clear skies to test his discovery through nightly observations.' },
      { question: 'Why did rushing his sketches to a Venice printer make Galileo’s discovery impossible to hide?', answer: 'Hundreds of printed copies let scholars across Europe check the night sky for themselves.' },
    ],
    story_check: [
      { question: 'How many tiny orbiting moons did Galileo eventually spot circling Jupiter?', options: ['Two moons', 'Four moons', 'Six moons', 'Nine moons'], correctIndex: 1, feedback: 'By 13 January 1610, Galileo tracked all four moons orbiting Jupiter.' },
      { question: 'Why did Jupiter’s moons shake ancient astronomy so badly?', options: ['Proved not all bodies orbited Earth', 'Proved the Sun was made of ice', 'Showed Jupiter was flat stone', 'Hid the Moon behind clouds'], correctIndex: 0, feedback: 'Seeing moons circle Jupiter disproved the old claim that Earth was the sole centre of motion.' },
      { question: 'Where did Galileo rush his drawings to be printed in March 1610?', options: ['Venice', 'London', 'Mainz', 'Cairo'], correctIndex: 0, feedback: 'Venetian printers published Sidereus Nuncius and sold out five hundred copies in days.' },
    ],
    monday_cold_call: { question: 'What observation in January 1610 proved to Galileo that not everything in the sky orbited Earth?', answer: 'He tracked four tiny moons moving nightly in orbit around the planet Jupiter.' },
    studio_audio: '/audio/reading/early_modern_empires/r3.mp3',
    studio_voice_label: 'Studio Male Historian · Scientific Journal',
    audio_file: '/audio/reading/early_modern_empires/r3.mp3',
  },
  {
    lesson_index: 4,
    lesson_id: 'l5_aztec_inca_spanish_conquest',
    lesson_label: 'Enquiry 5',
    short_tab_title: '5. Guaman Poma’s Letter',
    literary_mode: 'storied_micro_history',
    provenance_tier: 'storied_micro_history',
    source_type: 'storied_micro_history',
    source_type_label: 'True Historical Story · Lima to Europe (1615)',
    is_primary: false,
    is_adapted: false,
    book_title: 'Twelve Hundred Pages of Ink: Felipe Guaman Poma’s Letter to a King',
    author: 'HistoryStep · Grounded in El primer nueva corónica (c. 1615)',
    provenance_note: 'Original true narrative grounded in Felipe Guaman Poma de Ayala’s surviving 1615 illustrated manuscript at the Royal Danish Library.',
    author_context: 'In February 1615, an elderly Andean nobleman walked into colonial Lima carrying a heavy leather bundle packed with nearly four hundred pen drawings meant for King Philip III of Spain.',
    cover_image: '/images/early_modern_empires/eme_l5_guaman_poma_khipu.png',
    cover_caption: 'Felipe Guaman Poma de Ayala’s c. 1615 pen drawing of the Inca Chief Treasurer holding a knotted khipu cord (Public Domain).',
    vocabVault: [
      { term: 'Chronicle', pronunciation: 'KRON-ih-kul', def: 'A detailed written history recording events, rulers, and customs.' },
      { term: 'Quipucamayoc', pronunciation: 'kee-poo-kah-MY-ok', def: 'A trained Inca accountant who kept exact records on knotted khipu cords.' },
      { term: 'Mita', pronunciation: 'MEE-tah', def: 'Forced colonial labour sending Andean villagers down into Potosí’s silver tunnels.' },
      { term: 'Archive', pronunciation: 'AR-kive', def: 'A library or royal vault preserving historic manuscripts for centuries.' },
    ],
    extract: 'In February 1615, an eighty-year-old Andean nobleman named Felipe Guaman Poma de Ayala stepped along the dusty road into colonial Lima. Clutched safely against his coat lay a heavy wrapped bundle that had taken him nearly thirty years to finish. Inside sat almost twelve hundred handwritten pages and 398 bold black-ink drawings.\n\nGuaman Poma addressed his extraordinary book directly to King Philip III of Spain across the Atlantic Ocean. Page after page defended the dignity and skill of his ancestors. He drew the Inca royal treasurer holding a long knotted khipu cord beside a counting grid, proving Tawantinsuyu had run an orderly, well-fed empire long before Spanish ships arrived.\n\nThen his ink turned fiercely brave. In blunt Quechua and Spanish, Guaman Poma pictured greedy officials beating villagers and driving Andean families down into Potosí’s freezing mita silver tunnels. He urged the king to respect local Indigenous leaders and restore honest justice.\n\nNo record proves King Philip III ever read a single page. Somehow the precious bundle crossed the sea and lay forgotten inside the Royal Library of Denmark until a scholar rediscovered it in 1908. Three centuries late, Guaman Poma’s ink still speaks loudly for Andean memory.',
    parent_discussion: [
      { question: 'How long had Guaman Poma spent writing and drawing the bundle he carried to Lima in 1615?', answer: 'Nearly thirty years, filling almost twelve hundred pages with 398 ink drawings.' },
      { question: 'Why did he draw an Inca accountant with a khipu cord before showing colonial abuses?', answer: 'To prove Andean people had run an orderly, skilled empire deserving respect and fair self-government.' },
      { question: 'Why is the 1908 rediscovery of Guaman Poma’s manuscript in Denmark so important for historians today?', answer: 'It preserves a rare, direct Indigenous eyewitness protest that balances Spanish conquerors’ accounts.' },
    ],
    story_check: [
      { question: 'To which European monarch did Felipe Guaman Poma address his 1615 illustrated book?', options: ['King Philip III of Spain', 'King James I of England', 'Sultan Suleiman I', 'Emperor Jahangir'], correctIndex: 0, feedback: 'Guaman Poma addressed his 1,200-page protest directly to King Philip III of Spain.' },
      { question: 'How many bold black-ink drawings did Guaman Poma include inside his manuscript?', options: ['398 drawings', '12 drawings', '50 drawings', '1,000 drawings'], correctIndex: 0, feedback: 'He paired his Quechua and Spanish text with 398 vivid pen-and-ink illustrations.' },
      { question: 'Where was Guaman Poma’s lost manuscript finally rediscovered in 1908?', options: ['The Royal Library of Denmark', 'The Tower of London', 'Topkapi Palace in Istanbul', 'The Forbidden City in Beijing'], correctIndex: 0, feedback: 'A German scholar found the forgotten manuscript inside the Royal Library in Copenhagen in 1908.' },
    ],
    monday_cold_call: { question: 'Why did Felipe Guaman Poma include 398 drawings alongside his 1615 letter to King Philip III?', answer: 'To prove Inca administrative skill with khipu cords and expose colonial mita abuses visually.' },
    studio_audio: '/audio/reading/early_modern_empires/r4.mp3',
    studio_voice_label: 'Studio Female Historian · True Story',
    audio_file: '/audio/reading/early_modern_empires/r4.mp3',
  },
  {
    lesson_index: 5,
    lesson_id: 'l6_early_modern_global_comparison',
    lesson_label: 'Enquiry 6',
    short_tab_title: '6. Marvell’s Bermudas',
    literary_mode: 'verbatim_literature',
    provenance_tier: 'verbatim_literature',
    source_type: 'verbatim_literature',
    source_type_label: 'Classic 17th-Century Verse · Andrew Marvell (1681)',
    is_primary: true,
    is_adapted: false,
    book_title: '“Bermudas” (1681): Ocean Voyagers Imagine a Connected Globe',
    author: 'Andrew Marvell (1621–1678 · Published 1681 · Public Domain)',
    provenance_note: 'Verbatim public-domain English verse from Andrew Marvell’s Miscellaneous Poems (London, 1681), linking Atlantic islands to Ormus, Lebanon, and the Mexique Bay.',
    author_context: 'Written in the 1650s and printed in 1681, English poet Andrew Marvell imagined Atlantic sailors singing as they rowed toward Bermuda—comparing Caribbean fruit to treasures from Persian Ormus and Ottoman Lebanon.',
    cover_image: '/images/early_modern_empires/eme_l6_ortelius_titlepage.jpg',
    cover_caption: 'Abraham Ortelius’s world atlas title page (1606 London edition), reflecting how 17th-century Europeans imagined the four continents (Public Domain).',
    vocabVault: [
      { term: 'Ormus', pronunciation: 'OR-mus', def: 'Hormuz, the wealthy Persian Gulf island port famous for Asian jewels and pearls.' },
      { term: 'Ambergris', pronunciation: 'AM-ber-grees', def: 'A rare fragrant substance washed onto ocean shores and prized for perfume.' },
      { term: 'Mexique Bay', pronunciation: 'MEK-sik BAY', def: 'Seventeenth-century English name for the Gulf of Mexico near New Spain.' },
      { term: 'Pomegranates', pronunciation: 'POM-ih-gran-its', def: 'Ruby-seeded fruits Marvell compared to Asian jewels from Ormus.' },
    ],
    extract: '<div class="reading-stanza">Where the remote Bermudas ride<br>In th’ Oceans bosome unespy’d,<br>From a small Boat, that row’d along,<br>The listning Winds receiv’d this Song.<br>What should we do but sing his Praise<br>That led us through the watry Maze,<br>Unto an Isle so long unknown,<br>And yet far kinder than our own?</div>\n\n<div class="reading-stanza">Where he the huge Sea-Monsters wracks,<br>That lift the Deep upon their Backs.<br>He lands us on a grassy Stage;<br>Safe from the Storms, and Prelat’s rage.<br>He gave us this eternal Spring,<br>Which here enamells every thing;<br>And sends the Fowl’s to us in care,<br>On daily Visits through the Air.</div>\n\n<div class="reading-stanza">He hangs in shades the Orange bright,<br>Like golden Lamps in a green Night.<br>And does in the Pomgranates close,<br>Jewels more rich than Ormus show’s.<br>He makes the Figs our mouths to meet;<br>And throws the Melons at our feet.<br>But Apples plants of such a price,<br>No Tree could ever bear them twice.</div>\n\n<div class="reading-stanza">With Cedars, chosen by his hand,<br>From Lebanon, he stores the Land.<br>And makes the hollow Seas, that roar,<br>Proclaime the Ambergris on shoar.<br>He cast (of which we rather boast)<br>The Gospels Pearl upon our Coast.<br>And in these Rocks for us did frame<br>A Temple, where to sound his Name.</div>\n\n<div class="reading-stanza">Oh let our Voice his Praise exalt,<br>Till it arrive at Heavens Vault:<br>Which thence (perhaps) rebounding, may<br>Eccho beyond the Mexique Bay.<br>Thus sung they, in the English boat,<br>An holy and a chearful Note,<br>And all the way, to guide their Chime,<br>With falling Oars they kept the time.</div>',
    parent_discussion: [
      { question: 'Which real global places outside England does Marvell name inside this poem?', answer: 'Bermudas in the Atlantic, Ormus in the Persian Gulf, Lebanon in the Ottoman Middle East, and the Mexique Bay.' },
      { question: 'Why did an English poet in the 1650s compare island fruit to jewels from Ormus and cedars from Lebanon?', answer: 'Even when writing about the Atlantic, seventeenth-century Europeans still measured luxury and wealth against Asian and Middle Eastern ports.' },
      { question: 'How does Marvell’s poem reflect both European sea ambition and an interconnected early modern world?', answer: 'It celebrates English boats crossing oceans while showing global minds linked Persian Gulf trade, Ottoman lands, and the Americas together.' },
    ],
    story_check: [
      { question: 'To what bright objects does Marvell compare oranges hanging in the green shade?', options: ['Golden lamps in a green night', 'Silver pieces of eight', 'White marble palace domes', 'Bright stars beside Jupiter'], correctIndex: 0, feedback: 'Marvell calls the bright oranges “golden Lamps in a green Night.”' },
      { question: 'Which rich Asian trade port does Marvell compare the pomegranate’s jewels against?', options: ['Ormus (Hormuz)', 'Calicut', 'Guangzhou', 'Manila'], correctIndex: 0, feedback: 'He writes of “Jewels more rich than Ormus show’s,” referencing the famous Persian Gulf port.' },
      { question: 'How did the sailors in the English boat keep rhythm as they sang?', options: ['With falling oars', 'With bronze cannons', 'With brass drums', 'With church bells'], correctIndex: 0, feedback: 'The closing line reads: “With falling Oars they kept the time.”' },
    ],
    monday_cold_call: { question: 'Why does Andrew Marvell’s 1681 poem “Bermudas” mention Ormus and Lebanon alongside the Mexique Bay?', answer: 'Even Atlantic voyagers measured luxury against rich Asian and Ottoman trade centres in a connected globe.' },
    studio_audio: '/audio/reading/early_modern_empires/r5.mp3',
    studio_voice_label: 'Studio Male Historian · Classic Verse',
    audio_file: '/audio/reading/early_modern_empires/r5.mp3',
  },
];

const KEY_INDIVIDUALS = [
  {
    id: 'mehmed_ii',
    name: 'Sultan Mehmed II',
    role: 'Ottoman Sultan & Conqueror of Constantinople',
    lifespan: '1432–1481',
    entity_type: 'person',
    image: '/images/early_modern_empires/eme_l1_mehmed_ii_bellini.jpg',
    achievements: ['Captured Constantinople in May 1453 using bronze cannons and overland warships.', 'Transformed Istanbul into a multi-faith imperial capital and invited Venetian painter Gentile Bellini.'],
    significance: 'Turned the Ottoman state into a three-continent superpower commanding the bridge between Europe and Asia.',
  },
  {
    id: 'suleiman_i',
    name: 'Sultan Suleiman I',
    role: 'Ottoman Sultan (“the Lawgiver” / “the Magnificent”)',
    lifespan: '1494–1566',
    entity_type: 'person',
    image: '/images/early_modern_empires/eme_l1_suleiman_portrait.jpg',
    achievements: ['Won the Battle of Mohács (1526), took Baghdad (1534), and expanded Ottoman naval power.', 'Issued written Kanun law codes and commissioned Mimar Sinan’s Süleymaniye Mosque.'],
    significance: 'Paired gunpowder conquest with fair written law and religious millets that steadied Ottoman rule for centuries.',
  },
  {
    id: 'hurrem_sultan',
    name: 'Hurrem Sultan',
    role: 'Ottoman Empress, Political Adviser & Philanthropist',
    lifespan: 'c. 1505–1558',
    entity_type: 'person',
    image: null,
    monogram: 'HS',
    achievements: ['Rose from enslaved origins to become Suleiman I’s legal wife and trusted political partner in Topkapi Palace.', 'Funded public soup kitchens, schools, and hospitals from Istanbul to Jerusalem and wrote to King Sigismund of Poland.'],
    significance: 'Demonstrated how female political agency and public charity helped anchor Ottoman imperial rule.',
  },
  {
    id: 'emperor_akbar',
    name: 'Emperor Akbar',
    role: 'Third Mughal Emperor of India',
    lifespan: '1542–1605',
    entity_type: 'person',
    image: '/images/early_modern_empires/eme_l2_akbarnama_abul_fazl.jpg',
    achievements: ['Abolished the jizya tax on non-Muslims in 1564 and appointed Hindu Rajput commanders.', 'Built Fatehpur Sikri’s Ibadat Khana to host interfaith debates under Sulh-i-kul (“peace with all”).'],
    significance: 'Built inclusive governance and fair land taxes that made Mughal India an economic giant.',
  },
  {
    id: 'nur_jahan',
    name: 'Empress Nur Jahan',
    role: 'Mughal Co-Sovereign, Architect & Poet',
    lifespan: '1577–1645',
    entity_type: 'person',
    image: '/images/early_modern_empires/eme_l2_nur_jahan_portrait.jpg',
    achievements: ['Issued sealed royal farmans and struck silver rupees bearing her own imperial title.', 'Hunted four tigers with six shots in Malwa (1617) and led troops on elephant-back in 1626 to rescue Emperor Jahangir.'],
    significance: 'Stood among the most openly sovereign female rulers of the seventeenth-century world.',
  },
  {
    id: 'zheng_he',
    name: 'Admiral Zheng He',
    role: 'Ming Chinese Muslim Naval Commander & Diplomat',
    lifespan: '1371–1433',
    entity_type: 'person',
    image: null,
    monogram: 'ZH',
    achievements: ['Led seven vast Ming treasure fleets across the Indian Ocean to Melaka, Calicut, and Malindi.', 'Exchanged Chinese silk and porcelain for spices and East African diplomatic gifts including a live giraffe.'],
    significance: 'Showcased China’s unmatched early maritime power decades before European fleets reached India.',
  },
  {
    id: 'kangxi_emperor',
    name: 'The Kangxi Emperor',
    role: 'Qing Emperor of China',
    lifespan: '1654–1722',
    entity_type: 'person',
    image: '/images/early_modern_empires/eme_l3_kangxi_emperor.jpg',
    achievements: ['Unified Manchu rule with Han Chinese Confucian exams and toured southern provinces six times.', 'Welcomed Jesuit astronomy at court while expanding Qing control across Mongolia and Tibet.'],
    significance: 'Turned Qing China into a confident, prosperous continental empire producing roughly a quarter of world output.',
  },
  {
    id: 'ibn_al_haytham',
    name: 'Ibn al-Haytham (Alhazen)',
    role: 'Medieval Arab Physicist & Pioneer of Optics',
    lifespan: 'c. 965–c. 1040',
    entity_type: 'person',
    image: null,
    monogram: 'IH',
    achievements: ['Proved light reflects off objects into the human eye through careful dark-room experiments.', 'His Book of Optics was printed in Basel in 1572, directly guiding European lens-makers and astronomers.'],
    significance: 'Proves Europe’s Scientific Revolution stood directly on earlier Islamic experimental scholarship.',
  },
  {
    id: 'galileo_galilei',
    name: 'Galileo Galilei',
    role: 'Italian Astronomer & Physicist',
    lifespan: '1564–1642',
    entity_type: 'person',
    image: '/images/early_modern_empires/eme_l4_galileo_portrait.jpg',
    achievements: ['Sketched rough craters on the Moon and discovered four moons orbiting Jupiter in 1610.', 'Published Sidereus Nuncius; despite his 1633 Inquisition trial, Dutch print shops spread his work.'],
    significance: 'Turned telescope observation and printed visual evidence into powerful tools against blind tradition.',
  },
  {
    id: 'maria_sibylla_merian',
    name: 'Maria Sibylla Merian',
    role: 'German-Dutch Naturalist & Scientific Illustrator',
    lifespan: '1647–1717',
    entity_type: 'person',
    image: null,
    monogram: 'MM',
    achievements: ['Sailed from Amsterdam to Suriname at age fifty-two in 1699 to study tropical insects and plants firsthand.', 'Published Metamorphosis Insectorum Surinamensium (1705), crediting Indigenous and African local guides.'],
    significance: 'Advanced empirical biology through direct fieldwork despite women being barred from universities.',
  },
  {
    id: 'malintzin',
    name: 'Malintzin (Doña Marina)',
    role: 'Nahua Diplomat & Multilingual Interpreter',
    lifespan: 'c. 1500–c. 1529',
    entity_type: 'person',
    image: null,
    monogram: 'MZ',
    achievements: ['Translated Maya and Nahuatl during crucial negotiations between Hernán Cortés and Indigenous lords.', 'Placed prominently at the centre of the Indigenous-painted Lienzo de Tlaxcala.'],
    significance: 'Illustrates the complex diplomatic agency and survival choices of Indigenous women during conquest.',
  },
  {
    id: 'guaman_poma',
    name: 'Felipe Guaman Poma de Ayala',
    role: 'Andean Nobleman, Artist & Colonial Critic',
    lifespan: 'c. 1535–c. 1616',
    entity_type: 'person',
    image: null,
    monogram: 'GP',
    achievements: ['Wrote and drew a 1,200-page illustrated protest letter to King Philip III around 1615.', 'Documented Inca khipu accountants and condemned Spanish abuses against Andean villages.'],
    significance: 'Preserved an unrivalled Indigenous visual record defending Andean skill and human dignity.',
  },
];

module.exports = {
  KS3_SCAFFOLDING,
  STAGE_ANSWERS_CURATED,
  GLOSSARY,
  TEACHER_GUIDANCE,
  LIVING_TIMELINE,
  LITERARY_COMPANION,
  KEY_INDIVIDUALS,
};
