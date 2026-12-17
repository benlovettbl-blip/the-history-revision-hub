/**
 * Museum V2 — Curated Unit Sidecar: `second_british_empire` (All 6 Exhibits)
 * HistoryStep (historystep.co.uk)
 */

export const SECOND_BRITISH_EMPIRE_CURATED = {
  sbe_01: {
    id: 'sbe_01',
    wing: 'Empire & Craft',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1805,
    keyStage: 'KS3',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '15–30 cm long · roughly the size of a loaf of bread',
    alt: 'Six wooden pulley-block components on a pale museum shelf: a tall square-cut elm block with a vertical mortise slot, two rounded shells, and three dark lignum-vitae sheaves from rough ungrooved blank to grooved wheel.',
    hook: 'Six wooden pieces tracing Britain’s first steam-powered mass-production line for Royal Navy rigging.',
    journeySummary: 'Portsmouth · Science Museum, London',
    location: { place: 'Portsmouth Royal Dockyard, England', coords: [-1.1066, 50.8019] },
    hideLabelPrompt:
      'Look at the progression from the tall, square-cut wooden block at back left to the grooved dark wheels in front. There is not a scrap of metal armour or steam piping visible—so why did forty-five Portsmouth machines carving blocks like these matter as much to naval power as heavy cannons?',
    wallLabel:
      'Beside a tall squared elm block with a vertical mortise slot sit two rounded shells and three dark lignum-vitae sheaves—one rough oval, two neatly grooved. Between 1803 and 1808, Marc Brunel and Henry Maudslay’s forty-five steam-driven machines at Portsmouth Dockyard cut over 130,000 identical pulley blocks a year, keeping British warships rigged across global sea lanes.',
    chapters: [
      {
        heading: 'How Forty-Five Machines Replaced a Hundred Craftworkers',
        body:
          'A single 74-gun warship needed around 1,400 wooden pulley blocks to haul heavy canvas sails and gun carriages. Inside Portsmouth’s new Block Mills, Marc Isambard Brunel’s sequential shaping machines and Henry Maudslay’s all-metal lathes let ten semi-skilled workers match the output of a hundred traditional blockmakers—cutting labour costs by roughly ninety per cent and keeping blockading fleets at sea after Trafalgar.',
      },
      {
        heading: 'What Smooth Hardwood Hides About Sailors and Supply Lines',
        body:
          'These polished oak, elm, and imported tropical lignum-vitae components capture industrial engineering, not the human cost of keeping ships manned. Surviving Portsmouth specimens cannot show the terror of press-gangs, the strict floggings endured by ordinary seamen, or the enslaved and colonial dockyard workers maintaining overseas stations from Halifax to Antigua.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'second_british_empire',
        lessonIndex: 0,
        title: 'Second British Empire · Engines of Empire: Naval Supremacy & Portsmouth Dockyard',
      },
    ],
    connected: [
      { id: 'sbe_02', reason: 'Both objects came off early-1800s British steam-driven machine lines projecting imperial reach' },
      { id: 'sbe_06', reason: 'Portsmouth dockyard machinery and the 1851 Crystal Palace both celebrated British industrial supremacy' },
    ],
  },

  sbe_02: {
    id: 'sbe_02',
    wing: 'Trade & Money',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1803,
    keyStage: 'KS3',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'database',
    tone: 'standard',
    scale: '30 mm wide · slightly larger than a UK 2p coin',
    alt: 'Both faces of a dark copper 1803 East India Company 20-cash coin: the left face bears flowing Persian calligraphy above XX.CASH., and the right shows two lion supporters holding flags around a shield, EAST INDIA COMPANY, and 1803.',
    hook: 'Persian script and “XX.CASH.” struck in Birmingham steam presses for South Indian bazaars.',
    journeySummary: '2 stops · Birmingham to Madras',
    location: { place: 'Soho Mint, Birmingham, England', coords: [-1.928, 52.502] },
    hideLabelPrompt:
      'Compare both faces of this 1803 copper coin: flowing Persian script above “XX.CASH.” on the left, yet “EAST INDIA COMPANY” and two English-style lions on the right. Why would a private London trading company hire a Birmingham factory to strike small change in Persian for Madras streets?',
    wallLabel:
      'Sweeping Persian calligraphy shares one copper face with stamped Roman capitals: “XX.CASH.” Flip the coin, and two lion supporters frame “EAST INDIA COMPANY” above “1803” and a Latin motto claiming royal authority. Struck by Matthew Boulton’s steam presses at Birmingham’s Soho Mint and shipped round the Cape, everyday bazaar coins wired South Indian trade directly to British industry.',
    chapters: [
      {
        heading: 'A Private Corporation Minting Sovereign Money',
        body:
          'Long before Queen Victoria became Empress of India, the East India Company governed tens of millions of subjects as tax collector, landlord, and army commander. Pairing Mughal-style Persian script with its own English heraldry and Latin motto (“By the command of the King and Parliament of England”), the Company embedded corporate authority into every South Indian market transaction.',
      },
      {
        heading: 'Steam Presses in Birmingham, Ruined Looms in India',
        body:
          'Minting copper change in Matthew Boulton’s Birmingham factory signalled a deeper economic reversal. Heavy British import tariffs against Indian cloth, combined with Company buying monopolies and cheap Lancashire steam-spun yarn, devastated Bengal and South Indian handloom weavers—whose own petitions and wages remain invisible on this crisp coin.',
      },
    ],
    journey: {
      title: 'Mint to Madras Sea Lane',
      subtitle:
        'Struck at Matthew Boulton’s Soho Mint in 1803 and shipped around the Cape of Good Hope to the Madras Presidency (exact ship and later private owners unrecorded).',
      mainCallout: {
        text: 'Cape route: Soho Mint copper → Madras Presidency',
        coords: [54.0, -22.0],
      },
      mainWaypoints: [
        [
          [-1.928, 52.502],
          [-5.5, 49.8],
          [-15.0, 42.0],
          [-20.0, 26.0],
          [-21.0, 6.0],
          [-12.0, -18.0],
          [15.0, -36.0],
          [21.0, -36.5],
          [34.0, -32.5],
          [52.0, -24.0],
          [64.0, -8.0],
          [79.5, 4.5],
          [83.5, 7.5],
          [82.5, 11.5],
          [80.2707, 13.0827],
        ],
      ],
      stops: [
        {
          label: '1. Soho Mint, Birmingham',
          place: 'Handsworth, Birmingham, England',
          coords: [-1.928, 52.502],
          date: '1803',
          note: 'Struck on Matthew Boulton’s steam-powered coining presses under East India Company contract.',
        },
        {
          label: '2. Madras Presidency',
          place: 'Chennai (Madras), India',
          coords: [80.2707, 13.0827],
          date: '1803–1804',
          uncertainty: 'approximate',
          note: 'Issued across East India Company territories in southern India (specific vessel and later archive trail unrecorded).',
        },
      ],
      branches: [],
    },
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'second_british_empire',
        lessonIndex: 1,
        title: 'Second British Empire · De-industrialisation of India & Handloom Crisis',
      },
    ],
    connected: [
      { id: 'fbe_01', reason: 'Contrast 1750s Coromandel Coast hand-painted chintz with the Company’s 1803 Madras copper coinage' },
      { id: 'sbe_03', reason: 'Trace how Company rule in India shifted from bazaar coinage to the 1857 crisis' },
    ],
  },

  sbe_03: {
    id: 'sbe_03',
    wing: 'Power & Protest',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1857,
    keyStage: 'KS3',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'database',
    tone: 'standard',
    scale: '7 cm long · paper rifle cartridge sized for a soldier’s pouch',
    alt: 'Black-and-white technical engraving showing an intact Pattern 1853 Enfield paper cartridge with a twisted top and dark greased lower band on the left, beside a vertical cutaway revealing black powder grains and a hollow-base conical lead bullet.',
    hook: 'A paper gunpowder tube and shaded grease band that ignited the 1857 Indian Rebellion.',
    journeySummary: 'Woolwich design · Published 1859',
    location: { place: 'Royal Arsenal, Woolwich, London', coords: [0.0686, 51.4932] },
    hideLabelPrompt:
      'Study both views of this paper tube: the knotted top meant to be torn open with a soldier’s teeth, the darker greased lower band, and the hollow-based conical bullet inside. Why did a small change to rifle drill trigger armed uprising across northern India in 1857?',
    wallLabel:
      'A knotted paper twist crowns a rolled powder cylinder whose dark lower band marks waterproof grease; beside it, a cutaway exposes black powder above a hollow-based conical lead bullet. Issued for the Pattern 1853 Enfield rifle, rumours of beef and pork tallow on this bite-open wrapper sparked Bengal Army resistance across Barrackpore and Meerut in 1857.',
    chapters: [
      {
        heading: 'Why Biting Paper Became the Spark, Not the Sole Cause',
        body:
          'To load the rifled Enfield musket cleanly, soldiers were drilled to bite open the twisted paper top before pouring powder and ramming the greased bullet home. When contractors in Calcutta mixed beef and pork tallow into the lubrication, Hindu and Muslim sepoys saw deliberate contamination—detonating decades of anger over Company annexations of Awadh and Jhansi, pay cuts, and missionary pressure.',
      },
      {
        heading: 'What an Arsenal Diagram Leaves Out of 1857',
        body:
          'Published in Captain Arthur Briscoe Hawes’s 1859 small-arms manual, this neat Woolwich drawing isolates ammunition from politics. It records neither the strategic goals of rebels led by figures such as Rani Lakshmibai of Jhansi and Nana Sahib, nor the fierce British counter-insurgency executions that ended Company rule and established the Crown Raj in 1858.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'second_british_empire',
        lessonIndex: 2,
        title: 'Second British Empire · The 1857 Indian Rebellion & The Raj',
      },
    ],
    connected: [
      { id: 'sbe_02', reason: 'Compare the Company’s 1803 Madras coin with the 1857 military spark that ended Company rule' },
      { id: 'sbe_04', reason: 'Both military ammunition and medical quinine shaped British imperial expansion across the 1800s' },
    ],
  },

  sbe_04: {
    id: 'sbe_04',
    wing: 'Science & Health',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1875,
    keyStage: 'KS3',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '18 cm tall · roughly the height of a spice jar',
    alt: 'Clear cylindrical glass apothecary bottle with a cork stopper filled with tan powder, wearing a worn buff paper label printed SULPHATE OF QUININE, Prepared by HOWARDS & SONS, Stratford, LONDON, with handwritten ink annotations layered over it.',
    hook: 'Bitter tan powder bottled in East London that helped European armies survive inland Africa.',
    journeySummary: 'Stratford · Wellcome Collection, London',
    location: { place: 'Stratford, East London, England', coords: [-0.0022, 51.5416] },
    hideLabelPrompt:
      'Read the faded paper label—and notice the handwritten ink script and numbers layered across “Prepared by”, “HOWARDS & SONS,”, and “Stratford”. Inside sits pale bitter powder, not gunpowder or gold. How did an East London chemist’s bottle alter the map of Africa after 1880?',
    wallLabel:
      'Brownish crystalline powder fills this corked glass apothecary bottle behind a torn buff label: “SULPHATE OF QUININE, Prepared by HOWARDS & SONS, Stratford, LONDON.” Marked with handwritten ink notes, these bitter crystals—refined from South American cinchona bark and later Indian plantations—cut European malaria deaths, clearing inland river routes during the Scramble for Africa.',
    chapters: [
      {
        heading: 'Breaking “The White Man’s Grave” Barrier',
        body:
          'For centuries, malaria kept European merchants and troops pinned largely to African coastal forts. Once chemists at Howards & Sons in Stratford refined Andean cinchona bark—and British botanists transplanted vast cinchona plantations into southern India—regular quinine doses drastically cut European mortality inland, turning medical chemistry into a logistical tool alongside steamboats, telegraphs, and Maxim guns.',
      },
      {
        heading: 'Why Medicine Never Made Conquest Inevitable',
        body:
          'This specific bottle’s overseas journey before reaching the Wellcome Collection is unrecorded, and chemical prophylaxis alone never settled Africa’s fate. African rulers and armies—from Samori Touré in West Africa and King Lobengula of Matabeleland to Ethiopia’s Emperor Menelik II—negotiated shrewdly and fought fierce military campaigns against European partition.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'second_british_empire',
        lessonIndex: 3,
        title: 'Second British Empire · Scramble for Africa & Imperial Ideology',
      },
    ],
    connected: [
      { id: 'was_06', reason: 'Another Victorian glass or ceramic vessel from London’s Wellcome medical collections' },
      { id: 'sbe_03', reason: 'Pair medical technology with rifled firepower as twin tools of nineteenth-century conquest' },
    ],
  },

  sbe_05: {
    id: 'sbe_05',
    wing: 'Everyday Life',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1895,
    keyStage: 'KS3',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '5.5 cm long per box · slips easily into a coat pocket',
    alt: 'Four Bryant & May matchboxes arranged on a vivid royal-blue backdrop, including an open red-and-green striped Pearl Matches tray with pink match tips and a cream Special Safety Match box printed IS NOT POISONOUS.',
    hook: 'A cheap Bow matchbox stamped “IS NOT POISONOUS” after women workers struck in 1888.',
    journeySummary: 'Bow, East London · Wellcome Collection',
    location: { place: 'Bow, East London, England', coords: [-0.0176, 51.5292] },
    hideLabelPrompt:
      'Look closely at the pale cream box in the upper-left: between pairs of prize medals sits the small printed reassurance “IS NOT POISONOUS”. Why would a Victorian company print a medical guarantee across an everyday penny matchbox?',
    wallLabel:
      'Four Bryant & May matchboxes tilt across bright blue—one open tray showing pink match tips, and a buff box boasting “PRIZE MEDALS · SPECIAL SAFETY MATCH · IS NOT POISONOUS.” Packed in Bow, East London using Canadian timber, that urgent safety claim followed July 1888, when 1,400 women and teenage girls struck against starvation wages and deadly “phossy jaw.”',
    chapters: [
      {
        heading: 'The 1888 Matchgirls’ Strike Inside Empire’s Capital',
        body:
          'Inside Bryant & May’s Fairfield Works at Bow, mostly young women and girls dipped wooden splints in toxic white phosphorus for pennies—risking painful bone rot known as “phossy jaw” while facing arbitrary fines. Exposed by Annie Besant’s newspaper campaign, 1,400 workers walked out in July 1888, winning safer reforms and helping ignite London’s New Unionism.',
      },
      {
        heading: 'Who Profited on Empire’s Balance Sheet?',
        body:
          'Cheap matchboxes complicate simple claims that Britain gained uniformly from imperial trade. Timber felled across Canadian forests enriched London shareholders and prize-winning brands, while poorly paid East London factory hands bore harsh conditions at home and Indian critics such as Dadabhai Naoroji exposed the heavy tax drain imposed abroad.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'second_british_empire',
        lessonIndex: 4,
        title: 'Second British Empire · Workshop of the World or Age of Extraction (1851–1914)',
      },
    ],
    connected: [
      { id: 'sbe_06', reason: 'Contrast celebratory 1851 industrial souvenirs with the harsh East London labour behind Victorian goods' },
      { id: 'aor_06', reason: 'Pair the 1888 matchgirls’ struggle in London with later British protest movements' },
    ],
  },

  sbe_06: {
    id: 'sbe_06',
    wing: 'Empire & Craft',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1851,
    keyStage: 'KS3',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '80 × 70 cm · large square printed cotton pocket cloth',
    alt: 'Square Turkey-red cotton handkerchief printed in dark sepia and cream with THE GREAT INDUSTRIAL PALACE, Queen Victoria above, Prince Albert below, crowds before the glass Crystal Palace, and four corner ribbons reading EUROPE, ASIA, AFRICA, and AMERICA.',
    hook: 'Four corners of the globe printed onto Turkey-red cotton around London’s 1851 Crystal Palace.',
    journeySummary: 'Hyde Park 1851 · Cooper Hewitt, NY',
    location: { place: 'Hyde Park, London, England', coords: [-0.1657, 51.5028] },
    hideLabelPrompt:
      'Find the four corner ribbons naming “EUROPE”, “ASIA”, “AFRICA”, and “AMERICA” around the portraits of Queen Victoria and Prince Albert. Why did British textile printers crowd ships, wheat sheaves, and steam machinery onto a pocket handkerchief sold to ordinary 1851 day-trippers?',
    wallLabel:
      'Beneath “THE GREAT INDUSTRIAL PALACE” and Queen Victoria’s portrait, carriages and crowds promenade past a flagged glass hall above Prince Albert’s oval cameo. Four corner scrolls label “EUROPE”, “ASIA”, “AFRICA”, and “AMERICA” beside anchors, wheat sheaves, and steam machinery—a cheap 1851 souvenir turning British industrial supremacy and empire into tidy, celebratory cotton.',
    chapters: [
      {
        heading: 'Six Million Visitors and a Pocket Souvenir of Power',
        body:
          'When six million visitors streamed into Joseph Paxton’s glass-and-iron Crystal Palace in Hyde Park for the 1851 Great Exhibition, British roller-printing mills turned raw cotton into affordable Turkey-red souvenirs. Framing British steam engines alongside continental emblems invited ordinary shoppers to view global trade and imperial leadership as natural, peaceful progress.',
      },
      {
        heading: 'What Four Decorative Corners Choose to Hide',
        body:
          'Look closely at how those four corners reduce whole continents to neat imperial stereotypes—palms, elephants, feathered figures, and raw harvests arranged under Victoria and Albert’s gaze. Printed on cotton likely picked by enslaved workers in the Americas while Bengal handlooms collapsed under British tariffs, this cheerful cloth conceals the coercion sustaining mid-Victorian industry.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'second_british_empire',
        lessonIndex: 4,
        title: 'Second British Empire · Workshop of the World or Age of Extraction (1851–1914)',
      },
    ],
    connected: [
      { id: 'fbe_01', reason: 'Compare hand-painted Indian cotton chintz with British roller-printed cotton a century later' },
      { id: 'sbe_05', reason: 'Contrast Great Exhibition prize-medal pride with the working conditions of East London matchmakers' },
    ],
  },
};
