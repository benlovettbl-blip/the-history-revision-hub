/**
 * scripts/lib/kdp_aqa_site_armada_2027.mjs
 *
 * Complete 60-page content module for:
 *   HistoryStep — The Spanish Armada (1588): 16-Mark Masterclass
 *   For AQA GCSE History (8145/2B/C) · FOR 2027 EXAMS · 16 Marks · 0 SPaG
 *
 * Strictly calibrated to:
 *   - data/calibration/examiner_memory_bank.json (`aqa_historic_env_16`: 350–435w, 0 (), 0 AI sheen, 0 SPaG)
 *   - public/data/aqa_historic_environments/aqa_he_elizabeth_2027_spanish_armada.json
 *   - 100% Public Domain / CC0 1.0 / HistoryStep Hub IP image lock (ZERO CC BY-SA, ZERO mislabelled Vroom 1600)
 */

export const ARMADA_2027_META = {
  siteId: 'aqa_he_elizabeth_2027_spanish_armada',
  unitId: 'aqa_elizabethan_england',
  slug: 'aqa-elizabethan-england',
  fileBase: 'HistoryStep-AQA-2027-Spanish-Armada-16-Mark-Masterclass-KDP',
  shortTitle: 'The Spanish Armada (1588)',
  displayTitle: 'The Spanish Armada (1588)',
  coverSubline: 'English Channel · July–September 1588 · AQA 8145/2B/C',
  bookStrap: '16-MARK HISTORIC ENVIRONMENT MASTERCLASS',
  amazonTitle: 'The Spanish Armada (1588): 16-Mark Masterclass',
  amazonSubtitle:
    'For AQA GCSE History (8145/2B/C), 2027 Exams: 16 Marks (0 SPaG), 7 Criteria, Maps, Blurt & Models',
  coverPaperPill: 'FOR AQA · PAPER 2B',
  examYearBadge: 'FOR 2027 EXAMS',
  coverTag: 'FOR AQA GCSE HISTORY (8145/2B/C) · FOR 2027 EXAMS',
  specCode: '8145/2B/C',
  optionLabel: 'Elizabethan England, c1568–1603',
  paperShort: 'Paper 2B',
  spineCode: 'AQA · 8145 · 2BC',
  archiveStampRef: 'FOR 2027 AQA GCSE EXAMS (8145/2B/C)',
  archiveStampNote: 'PAPER 2 (AM): 28 MAY 2027 · 16 MARKS · 0 SPaG',
  ownerLostLine:
    'If found, return before Drake floats eight fireships into your pencil case.',
  retestCuratorNote:
    'Curator’s note: Even historians double-check 9 Aug OS vs 19 Aug NS at Tilbury. Park your tricky dates here.',
  examinerWarning:
    'May trigger instant allergies to the Tour-Guide Trap and accidental 16/16 essays.',
  examDateHint: 'Paper 2 (AM): Friday 28 May 2027',
  accentPrimary: '#4a154b',
  accentGold: '#c9973b',
  accentCream: '#faf6fb',
  studioQrUrl:
    'https://historystep.co.uk/?unit=aqa_elizabethan_england&lesson=lesson_13&site=2027',
  voiceLabel: 'narrated',
  voiceMeta:
    '7 per-criterion 1-Min Blurt audio recaps + 9 narrated site & map guides',
  coverImage: '/images/aqa_elizabethan_england/l12_banner_spanish_armada.jpg',
  coverCaption:
    'Cornelis Claesz van Wieringen (c. 1620–25): The Spanish Armada in the English Channel, 1588',
  backCoverV2Spec: 'AQA 8145/2B/C · 16 MARKS · 0 SPaG',
  backCoverV2Lead:
    'Master the compulsory <b>2027 AQA Historic Environment 16-mark essay</b> (0 SPaG) in one 60-page A4 workbook &mdash; all 7 AQA criteria, 3 tactical maps, blurt spreads, free audio, and 6 Grade 9 essays.',
  backCoverLead:
    'Master the compulsory <b>2027 AQA Historic Environment 16-mark essay (0 SPaG)</b> in one calm 60-page A4 workbook &mdash; all 7 AQA criteria, 3 tactical maps, 60 quiz questions, 6 Grade 9 essays, 6 ruled writing pages, and free Studio audio.',
  backCoverDisclaimer:
    'Independent study guide aligned to AQA GCSE History (8145/2B/C: Elizabethan England, c1568–1603 — 2027 Historic Environment); not endorsed by, sponsored by, or affiliated with AQA.<br>Cover: Cornelis Claesz van Wieringen, The Spanish Armada in the English Channel (c. 1620–25, Public Domain).',
  kdpKeywords: [
    'aqa gcse history spanish armada 2027',
    'aqa 8145 historic environment 2027 workbook',
    'spanish armada 1588 16 mark essay guide',
    'aqa elizabethan england paper 2b revision',
    'gcse history spanish armada blurt book',
    'aqa 2027 historic environment practice questions',
    'elizabethan england grade 9 model answers 2027',
  ],
  crossSell: [
    {
      title: 'The Battle of Hastings (1066) — 2027',
      meta: 'AQA 8145/2B/A · 60p · 16-Mark Masterclass',
    },
    {
      title: 'AQA Elizabethan England, c1568–1603',
      meta: 'Free Online Lessons, Maps & Audio · historystep.co.uk',
    },
    {
      title: 'AQA Norman England, c1066–c1100',
      meta: 'Free Online Lessons, Maps & Audio · historystep.co.uk',
    },
    {
      title: '2027 Audio Hub (16 Narrated Tracks)',
      meta: '7 1-Min Blurt + 9 Site & Map Guides · Free',
    },
  ],
  // 100% PD / CC0 1.0 / Hub IP commercial image manifest (ZERO CC BY-SA, ZERO mislabelled Vroom 1600)
  imagesManifest: [
    {
      id: 'cover',
      role: 'Front Cover Plate & p. 1 Vignette',
      assetPath: '/images/aqa_elizabethan_england/l12_banner_spanish_armada.jpg',
      grayscale: false,
      cropped: true,
    },
    {
      id: 'map_p1',
      role: 'p. 20 Phase 1 Tactical Map',
      assetPath: '/images/aqa_elizabethan_england/armada_phase1_channel_crescent.svg',
      grayscale: true,
    },
    {
      id: 'map_p2',
      role: 'p. 22 Phase 2 Tactical Map',
      assetPath: '/images/aqa_elizabethan_england/armada_phase2_calais_fireships.svg',
      grayscale: true,
    },
    {
      id: 'map_p3',
      role: 'p. 24 Phase 3 Tactical Map',
      assetPath: '/images/aqa_elizabethan_england/armada_phase3_gravelines_storm_route.svg',
      grayscale: true,
    },
    {
      id: 'plate_crescent',
      role: 'p. 26 Archival Plate 1',
      assetPath: '/images/aqa_elizabethan_england/l12_pine_armada_crescent.jpg',
      grayscale: true,
    },
    {
      id: 'plate_antwerp',
      role: 'p. 26 Archival Plate 2',
      assetPath: '/images/aqa_elizabethan_england/l12_siege_of_antwerp_1585.jpg',
      grayscale: true,
    },
    {
      id: 'plate_calais',
      role: 'p. 26 Archival Plate 3',
      assetPath: '/images/aqa_elizabethan_england/l12_pine_armada_calais.jpg',
      grayscale: true,
    },
    {
      id: 'plate_gravelines',
      role: 'p. 26 Archival Plate 4',
      assetPath: '/images/aqa_elizabethan_england/l12_gravelines_broadsides.jpg',
      grayscale: true,
    },
    {
      id: 'plate_cadiz',
      role: 'p. 26 Archival Plate 5 (1587 Chart)',
      assetPath: '/images/aqa_elizabethan_england/l12_drake_cadiz_1587.jpg',
      grayscale: true,
    },
    {
      id: 'plate_tilbury',
      role: 'p. 26 Cameo A (Tilbury)',
      assetPath: '/images/aqa_elizabethan_england/l12_elizabeth_tilbury_speech.jpg',
      grayscale: true,
    },
    {
      id: 'plate_thanksgiving',
      role: 'p. 26 Cameo B (St Paul’s)',
      assetPath: '/images/aqa_elizabethan_england/l12_armada_thanksgiving_st_pauls.jpg',
      grayscale: true,
    },
  ],
};

export const ARMADA_2027_TIMELINE = [
  ['Aug 1585', 'Treaty of Nonsuch allies England with Dutch Protestants; Parma faces rebel blockade in Flanders.'],
  ['Feb–Apr 1587', 'Mary, Queen of Scots executed (8 Feb); Drake raids Cadiz burning stores and seasoned barrel staves.'],
  ['29–31 Jul 1588', 'Armada enters Channel; Howard and Drake warp out of Plymouth to seize the upwind weather gauge.'],
  ['3–4 Aug 1588', 'Isle of Wight repulse drives Spain into Dover Strait — exposing lack of a northern deep-water port.'],
  ['6–8 Aug 1588', 'Calais anchorage; 8 midnight fireships cut anchors; decisive Gravelines broadsides sink/beach 5 ships.'],
  ['9 Aug OS / Sept', 'Tilbury speech (9 Aug OS / 19 Aug NS); Atlantic gales wreck 24+ ships off Scotland and Ireland.'],
];

export const ARMADA_2027_CRITERIA = [
  {
    num: 1,
    tag: 'CRITERION 1 · LOCATION',
    headline: 'Location & Strategic Maritime Geography',
    hook: 'How did the English Channel, Flemish shoals, and Atlantic coasts shape 1588?',
    pillars: [
      {
        tag: 'CHOKEPOINT',
        headline: 'English Channel & Dover Strait',
        items: [
          { t: 'Narrow Dover Bottleneck', d: 'The **Strait of Dover** sits just **21 miles wide**, forcing 130 Spanish ships close to English home ports.', l: 'England could launch, rearm, and repair squadrons quickly from nearby bases.' },
          { t: 'Plymouth Harbour Tide', d: 'On **30 July 1588**, Howard and Drake warped out of **Plymouth Sound** against the tide under cover of night.', l: 'Seizing the upwind position let England dictate range from day one.' },
          { t: 'Prevailing South-Westerlies', d: 'Channel winds normally blew **west to east**, pushing damaged ships towards hostile North Sea waters.', l: 'Once driven past Calais, Spain could never turn back into the Channel.' },
        ],
      },
      {
        tag: 'SANDY COAST',
        headline: 'Shallow Flemish Shoals & Ports',
        items: [
          { t: 'No Deep-Water Northern Port', d: 'Spain controlled **zero deep-water harbours** between Lisbon and Antwerp suitable for ocean galleons.', l: 'Medina Sidonia had nowhere safe to shelter, patch leaks, or collect powder.' },
          { t: 'Dunkirk Sandbanks', d: 'Shallow coastal banks off **Dunkirk and Nieuwpoort** barred deep-draught Spanish warships from shore.', l: 'Warships could not escort Parma’s flat invasion barges into open water.' },
          { t: 'Isle of Wight Repulse', d: 'On **3–4 August**, English broadsides blocked Spain from taking sheltered **Solent waters**.', l: 'Denied a temporary base, Medina Sidonia drifted into the Calais trap.' },
        ],
      },
      {
        tag: 'RETREAT',
        headline: 'Northern Atlantic Storm Coasts',
        items: [
          { t: 'No Turning South', d: 'Hostile winds trapped battered ships east of England, forcing a **northern loop around Scotland**.', l: 'Added over 1,000 miles of sailing for leaking hulls low on water.' },
          { t: 'Unmapped Rocky Shores', d: 'Spanish pilots held **inaccurate charts** of western Ireland’s cliffs and reefs in autumn storms.', l: 'September gales smashed **over 24 ships** onto Scottish and Irish rocks.' },
          { t: 'Hostile English Garrisons', d: 'Ireland lay under **English Crown rule**, meaning wrecked Spanish crews met soldiers, not allies.', l: 'Roughly a third of the fleet wrecked; nearly half never returned home.' },
        ],
      },
    ],
    verdict: {
      headline: 'Geography handicapped Spain before a shot fired',
      sub: 'Shallow Flemish shoals broke the rendezvous and zero northern ports left battered hulls trapped by Atlantic storms.',
      counter: 'Human seamanship turned wind and tide into weapons — storms alone did not break the crescent at Calais.',
    },
    deeper: [
      { t: 'Calais Roads Exposure', d: 'Open French anchorage offered shelter from south-westerlies yet faced tidal currents sweeping straight towards Dutch shoals. Fireships used that exact current.' },
      { t: 'Thames Estuary Boom', d: 'At Tilbury, narrowing riverbanks let English engineers stretch a heavy iron-and-timber chain across the Thames. It guarded London’s shipping lanes.' },
    ],
    blurtPrompts: ['Channel chokepoints & tide', 'Shallow shoals & missing port', 'Northern Atlantic retreat'],
  },
  {
    num: 2,
    tag: 'CRITERION 2 · FUNCTION',
    headline: 'Function & Competing Strategic Aims',
    hook: 'How did Spain’s invasion-escort mission clash with England’s coastal defence?',
    pillars: [
      {
        tag: 'SPAIN’S AIM',
        headline: 'Floating Escort & Regime Change',
        items: [
          { t: 'Escort, Not Pure Duel', d: 'King **Philip II** built the Armada as a **floating shield** to guard troop transports crossing to Kent.', l: 'Spain avoided close duels until meeting Parma’s army at Calais.' },
          { t: 'Army of Flanders Link-Up', d: 'Roughly **17,000 troops** stood ready to embark at Dunkirk from Parma’s **~27,000-strong Army of Flanders**.', l: 'Veteran soldiers were Spain’s true invasion weapon, not galleon cannon.' },
          { t: 'Two-Pronged Timetable', d: 'Orders forced **Lisbon’s fleet** and **Flanders’s army** to synchronise by slow overland couriers.', l: 'When timing slipped by days, the whole invasion plan collapsed.' },
        ],
      },
      {
        tag: 'ENGLAND’S AIM',
        headline: 'Disruption & Home-Coast Defence',
        items: [
          { t: 'Stop the Rendezvous', d: 'England did not need to sink all 130 ships — it only had to **keep fleet and army apart**.', l: 'Disrupting Calais denied Spain victory even before Gravelines peaked.' },
          { t: 'Privy Council Beacons', d: '**Burghley and Walsingham** linked hilltop **warning beacons** from Cornwall right to London.', l: 'Rapid alerts rallied local JPs and county militias within hours.' },
          { t: 'Tilbury River Defence', d: 'The Earl of **Leicester** gathered **up to 16,000 militia** behind earthworks and a river boom at Tilbury.', l: 'A backup land shield protected London if the fleet broke through.' },
        ],
      },
      {
        tag: 'ALLIANCE ROLE',
        headline: 'Dutch Sea-Blockade Function',
        items: [
          { t: 'Treaty of Nonsuch (1585)', d: 'Elizabeth backed **Dutch Protestants**, keeping Parma bogged down in coastal **Flanders warfare**.', l: 'Foreign policy turned English survival into a joint naval blockade.' },
          { t: 'Flat-Bottomed Flyboats', d: '**Justin of Nassau** patrolled shallow channels in agile **Dutch flyboats** impervious to sandbanks.', l: 'Trapped Parma’s barges in port even on calm August days.' },
          { t: 'Religious Crusade Goal', d: 'Philip sailed with **papal blessing** to depose Elizabeth after **Mary’s 1587 execution**.', l: 'Spain could not settle for a mere border raid — total conquest was ordered.' },
        ],
      },
    ],
    verdict: {
      headline: 'Asymmetric missions favoured English defence',
      sub: 'Spain had to conquer without missing a single rendezvous; England and its Dutch allies only had to block the junction.',
      counter: 'Philip’s two-pronged plan was bold because Parma’s veterans might have crushed England’s lightly trained militia ashore.',
    },
    deeper: [
      { t: 'Medina Sidonia’s Letter', d: 'Before sailing, Spain’s commander warned Philip he knew little of sea warfare and begged to stay home. Philip rejected his plea, trusting rigid written orders.' },
      { t: 'Supply Hulks Inside', d: 'Because Spain planned a land campaign, over 20 slow store hulks carried horses, wagons, and siege timber inside the crescent. They dragged fleet speed down.' },
    ],
    blurtPrompts: ['Spain’s escort mission', 'England’s disruption plan', 'Dutch blockade & crusade'],
  },
  {
    num: 3,
    tag: 'CRITERION 3 · STRUCTURE',
    headline: 'Structure: Fleet Formation & Squadron Shape',
    hook: 'Why did the 7-mile crescent protect Spain — and fail at Calais?',
    pillars: [
      {
        tag: 'SPANISH FLEET',
        headline: 'The 7-Mile Defensive Crescent',
        items: [
          { t: '130 Mixed Vessels', d: 'About **130 ships** sailed from Lisbon, mixing tall Atlantic galleons, armed merchantmen, and slow hulks.', l: 'Raw numbers masked big gaps in sailing speed and manoeuvrability.' },
          { t: 'Disciplined Half-Moon', d: 'Warships formed the **outer horns** of a tight **7-mile crescent**, hiding vulnerable supply vessels inside.', l: 'Kept English captains from picking off lone stragglers for eight days.' },
          { t: 'Boarding Doctrine', d: 'High **fore- and stern-castles** packed musketeers and **tercio soldiers** for grappling enemy decks.', l: 'Worked superbly at Lepanto in 1571, yet failed against fast standoff ships.' },
        ],
      },
      {
        tag: 'ENGLISH LINE',
        headline: 'Nimble Squadrons & Windward Attack',
        items: [
          { t: 'Flexible Squadrons', d: 'Lord Admiral **Howard** grouped around **200 vessels** — roughly **34 royal warships** plus armed merchantmen.', l: 'Flexible small groups harried both horns of the crescent without locking close.' },
          { t: 'The Weather Gauge', d: 'Holding the **upwind position** let English captains choose battle range and break off cleanly.', l: 'Prevented Spain from dropping boarding bridges onto lower English decks.' },
          { t: 'Low Powder Stocks', d: 'Repeated long-range volleys **drained English shot**, forcing ships to chase closely after Gravelines.', l: 'Shortage limited kills, yet Spanish ships fled before discovering empty magazines.' },
        ],
      },
      {
        tag: 'BREAKING POINT',
        headline: 'Anchor Cables & Calais Scatter',
        items: [
          { t: 'Eight Midnight Fireships', d: 'Just after midnight on **7–8 August**, England drifted **eight pitch-soaked hulks** straight at Calais.', l: 'Not one Spanish vessel burned — yet psychological shock broke formation.' },
          { t: 'Irreplaceable Anchors Cut', d: 'Panicked crews **hacked heavy anchor cables** to dodge flames and drifted loose into the North Sea.', l: 'Ships could no longer ride out September gales off rocky coasts.' },
          { t: 'Scattered at Gravelines', d: 'With the crescent shattered, **individual Spanish galleons** faced concentrated broadsides alone.', l: 'Tactical structure collapsed overnight, sinking or beaching five warships.' },
        ],
      },
    ],
    verdict: {
      headline: 'Formation held the Channel until fireships broke it',
      sub: 'Spain’s crescent beat English gunfire for a week — losing formation and anchors at Calais opened the door to Gravelines.',
      counter: 'Even inside the crescent, tall top-heavy hulls could never catch agile English warships to force boarding.',
    },
    deeper: [
      { t: 'Mismatched Shot', d: 'Spain bought cannon from several European foundries, leaving guns paired with poorly fitting iron cannonballs. Gunners struggled to sustain rapid fire.' },
      { t: 'Dunkirk Channel Depth', d: 'The Armada’s flagship San Martín drew far more water than Dutch flyboats. Even victorious Spanish galleons could not enter Dunkirk harbour safely.' },
    ],
    blurtPrompts: ['Spanish 7-mile crescent', 'English weather-gauge squadrons', 'Calais fireships scatter'],
  },
  {
    num: 4,
    tag: 'CRITERION 4 · DESIGN',
    headline: 'Design & Tudor Naval Engineering',
    hook: 'How did race-built hulls and four-wheeled carriages outgun Spain?',
    pillars: [
      {
        tag: 'HULL DESIGN',
        headline: 'Hawkins & Baker’s Race-Built Galleons',
        items: [
          { t: 'Navy Treasurer Reform', d: 'From the 1570s, **Sir John Hawkins** led royal dockyard reform backed by master shipwright **Matthew Baker**.', l: 'Long-term investment mattered as much as bravery in August 1588.' },
          { t: 'Lower Castles, Longer Keels', d: 'New ships like **Ark Royal** and **Revenge** cut towering wooden castles for **sleeker, longer hulls**.', l: 'Sailed faster and closer to the wind than top-heavy Spanish transports.' },
          { t: 'Reduced Leeward Drift', d: 'Narrower bows sliced waves with less **sideways drift**, helping crews keep upwind inside narrow seas.', l: 'Gave England reliable manoeuvrability during cramped Channel running fights.' },
        ],
      },
      {
        tag: 'GUNNERY',
        headline: 'Four-Wheeled Carriages vs Siege Carts',
        items: [
          { t: 'Compact Truck Carriages', d: 'English cannon sat on **compact four-wheeled wooden carriages** anchored by heavy breeching ropes.', l: 'Guns recoiled cleanly, making swabbing and reloading significantly faster.' },
          { t: 'Spanish Land Carriages', d: 'Spain used **bulky two-wheeled siege carts** built to haul artillery ashore across Flanders fields.', l: 'Awkward frames blocked decks, slowing Spanish crews between shots.' },
          { t: 'Gravelines Broadsides', d: 'On **8 August**, English ships closed to pistol range and battered hulls with **rapid iron culverins**.', l: 'Shredded masts, rudders, and waterline planks across scattered Spanish ranks.' },
        ],
      },
      {
        tag: 'LOGISTICS',
        headline: 'Victualling, Barrels & Cadiz 1587',
        items: [
          { t: 'Cadiz Barrel Raid (1587)', d: 'Drake’s **April 1587 raid on Cadiz** burned ships and piles of **seasoned oak barrel staves**.', l: 'Forced Spain to pack food and water into green, leaking casks.' },
          { t: 'Spoiled Rations & Disease', d: 'Unseasoned barrels **rotted beer, meat, and drinking water**, weakening Spanish crews mid-voyage.', l: 'Exhaustion and scurvy hit Medina Sidonia before Ireland’s storms struck.' },
          { t: 'Local English Refits', d: 'Fighting beside home coasts let English captains grab **fresh water and repairs** at Dover and Harwich.', l: 'Short supply lines kept crews healthier than Spain’s months-long voyage.' },
        ],
      },
    ],
    verdict: {
      headline: 'Engineering turned bravery into decisive firepower',
      sub: 'Race-built hulls controlled range and four-wheeled carriages out-reloaded Spain once fireships split the crescent.',
      counter: 'Design needed tactics: long-range Channel shots bounced off thick hulls until Gravelines forced close range.',
    },
    deeper: [
      { t: 'Culverins vs Cannon', d: 'English long-barrelled culverins fired smaller shot at longer range with flatter paths. Heavy Spanish cannon struck harder up close, yet rarely caught their target.' },
      { t: 'English Ale Spoilage', d: 'England had logistics flaws too: sour beer and typhus killed thousands of English sailors ashore in August and September 1588 after the campaign ended.' },
    ],
    blurtPrompts: ['Race-built galleon hulls', 'Four-wheeled gun carriages', 'Cadiz 1587 & supply lines'],
  },
  {
    num: 5,
    tag: 'CRITERION 5 · KEY PEOPLE',
    headline: 'Key People & Rival Command Teams',
    hook: 'How did leadership decisions decide 1588 on both sides?',
    pillars: [
      {
        tag: 'ENGLISH TEAM',
        headline: 'Howard, Drake, Hawkins & Court',
        items: [
          { t: 'Lord Admiral Charles Howard', d: 'Balanced **aristocratic authority** with restraint, listening to seasoned captains aboard **Ark Royal**.', l: 'Kept fractious noblemen and privateers focused on one defensive plan.' },
          { t: 'Francis Drake & Frobisher', d: 'Bold **sea-dogs** pushed aggressive Plymouth breakouts, **Calais fireships**, and close Gravelines duels.', l: 'Active risk-taking broke Spain’s nerve, though Drake paused to loot Rosario.' },
          { t: 'Burghley & Walsingham', d: 'Privy Councillors coordinated **taxes, spies, dockyards, and coastal militias** from Westminster.', l: 'Decades of Tudor administration funded ships, intelligence, and alert beacons.' },
        ],
      },
      {
        tag: 'DUTCH ALLY',
        headline: 'Justin of Nassau’s Blockade',
        items: [
          { t: 'Admiral Justin of Nassau', d: 'Commanded **flat-bottomed Dutch flyboats** guarding Dunkirk and Nieuwpoort creeks.', l: 'Denied Parma safe sea access so veteran Spanish troops sat stranded.' },
          { t: 'Elizabeth I at Tilbury', d: 'On **9 Aug OS (19 Aug NS)**, Elizabeth addressed **up to 16,000 militia** wearing steel breastplate armour.', l: 'Projected fearless Protestant resolve uniting nobles and townspeople.' },
          { t: 'Earl of Leicester', d: 'Robert Dudley led **Tilbury’s land defences** despite earlier setbacks in the **1585–86 Netherlands** campaign.', l: 'Trusted royal favourite organised earthworks, rations, and Thames river booms.' },
        ],
      },
      {
        tag: 'SPANISH TEAM',
        headline: 'Philip II, Medina Sidonia & Parma',
        items: [
          { t: 'King Philip II of Spain', d: 'Issued **rigid long-distance orders** from Madrid assuming divine favour guaranteed rendezvous.', l: 'Denied commanders freedom to adapt once Dutch rebels held Dunkirk.' },
          { t: 'Duke of Medina Sidonia', d: 'An inexperienced, **seasick nobleman** who still kept his **7-mile crescent intact** up the Channel.', l: 'Often unfairly blamed — kept strong discipline under impossible orders.' },
          { t: 'Duke of Parma', d: 'Brilliant general commanding Spain’s **Army of Flanders**, yet left **short of barges and sea escort**.', l: 'Refused to sail unarmed troops straight into Dutch cannons.' },
        ],
      },
    ],
    verdict: {
      headline: 'Flexible teamwork beat rigid royal micromanagement',
      sub: 'Howard, Drake, Hawkins, and Dutch allies adapted hour by hour, whereas Philip trapped Medina Sidonia and Parma in rigid plans.',
      counter: 'Medina Sidonia deserves credit for holding formation all the way to Calais despite poor charts and no northern port.',
    },
    deeper: [
      { t: 'Santa Cruz’s Death', d: 'Spain’s veteran admiral Marquis of Santa Cruz died in February 1588 just months before sailing. Losing him forced Philip II to appoint Medina Sidonia hurriedly.' },
      { t: 'Drake’s Rosario Prize', d: 'On 31 July Drake briefly broke night watch to capture the crippled treasure ship Rosario, infuriating Frobisher — proof English teamwork had human friction too.' },
    ],
    blurtPrompts: ['Howard, Drake & Privy Council', 'Nassau, Tilbury & Leicester', 'Philip, Sidonia & Parma'],
  },
  {
    num: 6,
    tag: 'CRITERION 6 · CULTURE & VALUES',
    headline: 'Culture, Values, Fashions & Royal Propaganda',
    hook: 'How did religion, chivalric armour, and medals turn 1588 into myth?',
    pillars: [
      {
        tag: 'HOLY WAR',
        headline: 'Catholic Crusade vs Protestant Survival',
        items: [
          { t: 'Papal Blessing & Mary 1587', d: 'Following **Mary, Queen of Scots’s 1587 execution**, Pope Sixtus V backed Philip’s **holy crusade**.', l: 'Both sides cast naval battle as a decisive trial between rival faiths.' },
          { t: 'Reversing Catholic Plots', d: 'Memories of **1569, Ridolfi (1571), Throckmorton (1583), and Babington (1586)** fuelled English fear.', l: 'Defeating Spain eased decades of anxiety about foreign-backed coups.' },
          { t: 'English Catholic Loyalty', d: 'Most **English Catholics refused to rebel** in 1588, joining local militias to defend England.', l: 'Disproved Philip’s gamble that subjects would rise instantly for Spain.' },
        ],
      },
      {
        tag: 'FASHIONS',
        headline: 'Martial Dress, Portraits & Ritual',
        items: [
          { t: 'Chivalric Armour Fashion', d: 'Elizabeth rode at Tilbury in a **burnished steel breastplate** and white velvet over court gowns.', l: 'Blended Renaissance chivalry with fierce Tudor royal theatre.' },
          { t: 'Armada Victory Portraits', d: 'Paintings placed Elizabeth beside **sea battles, crowns, and an imperial globe** projecting global reach.', l: 'Visual fashions framed a female monarch as fearless defender of faith.' },
          { t: 'St Paul’s Thanksgiving', d: 'In **November 1588**, Elizabeth processed to **St Paul’s Cathedral** amid captured Spanish banners.', l: 'Public ceremony turned narrow naval survival into golden-age triumph.' },
        ],
      },
      {
        tag: 'MEDALS',
        headline: '“Protestant Wind” & Propaganda',
        items: [
          { t: 'Dutch Flavit Jehovah Medals', d: 'Dutch victory medals declared **“Flavit Jehovah et Dissipati Sunt”** — *God blew and they scattered*.', l: 'Shared propaganda celebrated divine favour protecting Protestant allies.' },
          { t: '9 Aug OS vs 19 Aug NS', d: 'Protestant England still used the **Julian calendar** (9 Aug) while Catholic Spain used **Gregorian** (19 Aug).', l: 'Calendar rivalry underlines how deeply faith split early modern Europe.' },
          { t: 'War Was Not Over', d: 'Celebrations hid the truth: **war with Spain lasted until 1604**, draining taxes in the 1590s.', l: 'Propaganda shaped national pride far more cleanly than actual peace.' },
        ],
      },
    ],
    verdict: {
      headline: 'Propaganda amplified a narrow survival into legend',
      sub: 'Tilbury theatre, Dutch Flavit Jehovah medals, and St Paul’s service convinced Europe God favoured Protestant England.',
      counter: 'Religion motivated soldiers and united militias — yet wind, shoals, and cannon actually stopped the ships.',
    },
    deeper: [
      { t: 'Tilbury Speech Reliability', d: 'The famous surviving text of Elizabeth’s Tilbury speech was printed decades later in 1654. Historians still debate its exact spoken phrasing on 9 August 1588.' },
      { t: 'Tudor Naval Maps', d: 'Later engraved sets like John Pine’s 1739 plates copied lost 1590s House of Lords Armada tapestries — showing how long elites celebrated 1588 as national heritage.' },
    ],
    blurtPrompts: ['Crusade vs Catholic loyalty', 'Armour, portraits & St Paul’s', 'Flavit Jehovah & calendars'],
  },
  {
    num: 7,
    tag: 'CRITERION 7 · WIDER EVENTS',
    headline: 'Wider Elizabethan Context & Long-Term Impact',
    hook: 'How does 1588 connect to Elizabeth’s wider reign, c1568–1603?',
    pillars: [
      {
        tag: 'PRE-1588',
        headline: 'Twenty Years of Rising Tension',
        items: [
          { t: 'Privateering & Silver Raids', d: '**Drake’s circumnavigation (1577–80)** seized Spanish treasure and humiliated Philip’s New World trade.', l: 'Commercial rivalry pushed cold hostility steadily closer to open war.' },
          { t: 'Netherlands War (1585)', d: 'The **Treaty of Nonsuch (1585)** committed English troops and cash to Dutch rebels in Flanders.', l: 'Direct aid convinced Philip he had to strike England to keep Flanders.' },
          { t: 'Execution of Mary (1587)', d: 'Mary’s beheading at **Fotheringhay (Feb 1587)** removed Philip’s favourite domestic Catholic heir.', l: 'Triggered Philip’s immediate decision to launch the 1588 invasion.' },
        ],
      },
      {
        tag: '1588 CLIMAX',
        headline: 'Scale of Loss & Tactical Turning Point',
        items: [
          { t: 'Heavy Spanish Losses', d: '**Roughly a third** of the fleet wrecked at sea and **nearly half failed to return** to Spain.', l: 'Shook Spanish naval prestige across Europe though Philip rebuilt fast.' },
          { t: 'Home Taxes & Unity', d: 'Parliament backed **war subsidies** while Elizabeth’s royal image reached peak popularity.', l: 'Temporarily quieted domestic criticism from MPs and Puritan detractors.' },
          { t: 'Sailing Confidence', d: 'English captains gained **global maritime confidence**, spurring later voyages and trade.', l: 'Fed long-term growth culminating in the **1600 East India Company**.' },
        ],
      },
      {
        tag: 'AFTER 1588',
        headline: 'Limits: Long War & 1590s Strain',
        items: [
          { t: 'Counter-Armada Failed (1589)', d: 'England’s own **1589 raid on Portugal** collapsed with heavy disease and ship losses.', l: 'Proves 1588 did not make England invincible or end Spanish sea power.' },
          { t: 'War Until 1604', d: 'Philip launched **two more Armadas (1596, 1597)** scattered by gales while war dragged past 1603.', l: 'Long conflict strained royal money, worsening monopolies and poverty.' },
          { t: 'Link to 1590s Crises', d: 'Wartime taxation collided with **1594–97 bad harvests**, deepening unrest and court rivalry.', l: 'Connects 1588 directly to Elizabeth’s tougher final decade.' },
        ],
      },
    ],
    verdict: {
      headline: '1588 secured survival, not instant peace',
      sub: 'It ended immediate invasion peril and boosted English pride — yet triggered a costly war lasting until 1604.',
      counter: 'Crucially, Spain rebuilt its Atlantic fleet quickly, protecting silver convoys from English raiders across the 1590s.',
    },
    deeper: [
      { t: 'Spain’s Silver Recovery', d: 'Within five years, Philip II built stronger escorted treasure ships and captured English vessels like Revenge in 1591. Spanish global power stayed formidable.' },
      { t: 'East India Roots (1600)', d: 'Defeating Spain emboldened London merchants to challenge Iberian spice monopolies directly, securing Elizabeth’s East India Company charter in December 1600.' },
    ],
    blurtPrompts: ['Causes 1577–87 leading in', 'Immediate 1588 impact', 'Limits: 1589–1603 long war'],
  },
];

export const ARMADA_2027_PHASES = [
  {
    num: 1,
    title: 'Phase 1: Channel Crescent',
    dates: '29 July – 4 August 1588',
    mapSvgPath: '/images/aqa_elizabethan_england/armada_phase1_channel_crescent.svg',
    mapCaption:
      'HistoryStep Campaign Map & Crescent Formation Inset.',
    summary:
      'English warships warped out of Plymouth at night to seize the upwind weather gauge against Medina Sidonia’s 7-mile defensive crescent, driving Spain past Portland Bill and the Isle of Wight into the Dover Strait.',
    hotspots: [
      {
        label: '1. Plymouth Sound & Weather Gauge',
        note: 'Howard and Drake warped ~200 nimble ships out of Plymouth at night on 29–30 July to seize the upwind weather gauge, using Hawkins’s sleek race-built hulls to dictate battle range.',
        hint: 'What happened here (29–30 Jul) & why did Hawkins’s sleek race-built hulls make this tactic work?',
      },
      {
        label: '2. 7-Mile Spanish Crescent (Portland Bill)',
        note: 'Medina Sidonia formed ~130 ships into a tight 7-mile half-moon with heavy warships on the outer horns, protecting slow troop and supply hulks safely inside for eight days.',
        hint: 'Why did Medina Sidonia shield slow hulks inside a crescent rather than hunt English warships?',
      },
      {
        label: '3. Isle of Wight Repulse (3–4 Aug)',
        note: 'On 3–4 August English squadrons drove Spain away from the Solent shelter into the Dover Strait, exposing Philip II’s fatal flaw: Spain held no deep-water northern port.',
        hint: 'How did repulsing Spain from the Solent expose Philip II’s biggest northern-port flaw?',
      },
    ],
    bigQuestion: 'In one sentence: why did Phase 1 prove design and geography shaped strategy before Gravelines?',
  },
  {
    num: 2,
    title: 'Phase 2: Calais & Fireships',
    dates: '6–8 August 1588',
    mapSvgPath: '/images/aqa_elizabethan_england/armada_phase2_calais_fireships.svg',
    audioStopsCount: 2,
    mapCaption:
      'HistoryStep Campaign Map & Flemish Shoals Cross-Section.',
    summary:
      'Anchored off Calais without Parma’s invasion army, Spain’s formation shattered when eight pitch-soaked English fireships drifted downwind at midnight — forcing captains to cut irreplaceable heavy storm anchors.',
    hotspots: [
      {
        label: '1. Calais Roads Fireships (7–8 Aug)',
        note: 'After midnight on 7–8 August, eight pitch-soaked English hulks drifted into Calais Roads. No Spanish ship burned, yet panicked crews hacked irreplaceable heavy storm anchors and broke formation.',
        hint: 'How many ships actually burned — and what was the real long-term anchor catastrophe?',
      },
      {
        label: '2. Flemish Shoals & Dunkirk Blockade',
        note: 'Shallow Flemish sandbanks blocked deep-draught Spanish galleons while Justin of Nassau’s flat-bottomed Dutch flyboats — backed by Elizabeth’s 1585 Treaty of Nonsuch — pinned ~17,000 troops inside Dunkirk.',
        hint: 'Link shallow sandbanks, Justin of Nassau’s flyboats, Parma’s ~17,000 troops, and the 1585 Treaty of Nonsuch.',
      },
      {
        label: 'Bonus Strategy Link: Parma’s Missing Courier & Timing Failure',
        note: 'Philip II’s rigid orders demanded an exact sea link-up without rapid communication: Parma lacked sea-worthy barges and refused to launch unarmed troops straight into Dutch coastal guns.',
        hint: 'Why could Philip II’s Lisbon fleet and Parma’s Army of Flanders never coordinate cleanly?',
      },
    ],
    bigQuestion: 'In one sentence: why was midnight 7–8 August the decisive turning point of the whole campaign?',
  },
  {
    num: 3,
    title: 'Phase 3: Gravelines & Atlantic Storms',
    dates: '8 August – September 1588',
    mapSvgPath: '/images/aqa_elizabethan_england/armada_phase3_gravelines_storm_route.svg',
    summary:
      'Close-range rapid broadsides battered scattered Spanish galleons off Gravelines on 8 August, Elizabeth rallied up to 16,000 militia at Tilbury (9 Aug OS / 19 Aug NS), and September gales wrecked over 24 anchorless ships off Scotland and western Ireland.',
    hotspots: [
      {
        label: '1. Battle of Gravelines (8 Aug)',
        note: 'On 8 August English warships closed to pistol range against scattered galleons, using compact four-wheeled truck carriages to out-reload Spain’s bulky siege carts and smash hulls.',
        hint: 'Explain how compact four-wheeled truck carriages turned close range into crushing hull damage.',
      },
      {
        label: '2. Tilbury Fort & Thames Militia',
        note: 'Leicester fortified Tilbury with a river boom and up to 16,000 militia, where Elizabeth I delivered her 9 Aug OS / 19 Aug NS speech in breastplate armour to rally Protestant resolve.',
        hint: 'Link Leicester’s up to 16,000 militia, river boom, and 9 Aug OS / 19 Aug NS royal propaganda.',
      },
      {
        label: '3. Scotland & Ireland Storm Wrecks',
        note: 'Driven north into the Atlantic without storm anchors and short of fresh water after Drake’s 1587 Cadiz raid, 24+ ships wrecked in September gales — celebrated on Dutch Flavit Jehovah medals.',
        hint: 'Why did anchorless hulls wreck in September gales — and how did Flavit Jehovah medals spin it?',
      },
    ],
    bigQuestion: 'In one sentence: how do English tactics and September storms work together rather than compete?',
  },
];

export const ARMADA_2027_GALLERY = [
  {
    path: '/images/aqa_elizabethan_england/l12_pine_armada_crescent.jpg',
    title: 'Crescent Formation (Plate II)',
    caption: 'John Pine & C. Lemprière (1739, after 1590 tapestries). Shows tight defensive half-moon facing nimble English squadrons.',
    size: 'normal',
  },
  {
    path: '/images/aqa_elizabethan_england/l12_siege_of_antwerp_1585.jpg',
    title: 'Flanders Blockade (Antwerp)',
    caption: 'Jan Luyken (1679, depicting 1584–85 Siege of Antwerp). Illustrates Flanders war & coastal blockade trapping Parma’s army.',
    size: 'normal',
  },
  {
    path: '/images/aqa_elizabethan_england/l12_pine_armada_calais.jpg',
    title: 'Calais Fireships (7–8 Aug)',
    caption: 'John Pine (1739). Midnight blazing English hulks drifting downwind into crowded Spanish anchorage off Calais.',
    size: 'normal',
  },
  {
    path: '/images/aqa_elizabethan_england/l12_gravelines_broadsides.jpg',
    title: 'Battle of Gravelines (8 Aug)',
    caption: 'Anonymous English School (late 16th c.). Close-range broadsides shattering scattered galleons off Flanders sands.',
    size: 'normal',
  },
  {
    path: '/images/aqa_elizabethan_england/l12_drake_cadiz_1587.jpg',
    title: 'Cadiz Raid Chart (April 1587)',
    caption: 'Contemporary William Borough manuscript chart, State Paper Office. Shows harbour where Drake burned seasoned barrel staves.',
    size: 'normal',
  },
  {
    path: '/images/aqa_elizabethan_england/l12_elizabeth_tilbury_speech.jpg',
    title: 'Tilbury Speech (9 Aug OS)',
    caption: '19th-c. hand-coloured illustration depicting Elizabeth I addressing militia at Tilbury Fort (19 Aug NS).',
    size: 'cameo-tall',
  },
  {
    path: '/images/aqa_elizabethan_england/l12_armada_thanksgiving_st_pauls.jpg',
    title: 'St Paul’s Thanksgiving',
    caption: '19th-c. engraving ("T. R.") depicting November 1588 victory procession to St Paul’s Cathedral.',
    size: 'cameo-wide',
  },
];

export const ARMADA_2027_LINKER = [
  ['Low-riding English race-built galleons with lower castles', 'Proved Hawkins’s 1570s–80s naval modernisation let Howard hold the upwind weather gauge.'],
  ['Compact four-wheeled naval gun carriages inside gun decks', 'Allowed faster reloading at Gravelines than Spanish two-wheeled siege carts.'],
  ['Shallow Flemish sandbanks & flat-bottomed Dutch flyboats', 'Linked Elizabeth’s 1585 Treaty of Nonsuch alliance to blocking Parma’s 17,000 troops.'],
  ['Cut anchor cables left behind at Calais Roads', 'Showed English fireship panic stripped Spain of storm anchors needed weeks later.'],
  ['September wrecks along rocky Scottish & Irish coasts', 'Exposed lack of a friendly northern deep-water port, hailed as divine Protestant wind.'],
  ['Coastal warning beacons & Tilbury Thames earthworks', 'Reflected Privy Council coordination under Burghley and Walsingham turning locals into rapid defence.'],
];

export const ARMADA_2027_WHOS_WHO = [
  { name: 'Queen Elizabeth I', role: 'Monarch (1558–1603)', era: 'England', detail: 'Backed navy reform, signed 1585 Nonsuch, rallied up to 16,000 militia at Tilbury (9 Aug OS / 19 Aug NS).', link: 'Projected unity & divine Protestant favour.' },
  { name: 'Charles Howard', role: 'Lord High Admiral', era: 'England', detail: 'Aristocratic commander aboard Ark Royal; blended caution with aggressive fireship tactics.', link: 'Held rival captains inside one strategy.' },
  { name: 'Sir Francis Drake', role: 'Vice-Admiral (Revenge)', era: 'England', detail: 'Raided Cadiz (1587), seized weather gauge, pushed Calais fireships & close Gravelines fire.', link: 'Turned boldness into tactical panic.' },
  { name: 'Sir John Hawkins', role: 'Treasurer of the Navy', era: 'England', detail: 'Rebuilt royal fleet into faster, sturdier warships and improved sailors’ pay and rations.', link: 'Decades of reform paid off in 1588.' },
  { name: 'Matthew Baker', role: 'Master Shipwright', era: 'England', detail: 'Engineered sleek, low-castle race-built hulls with longer keels to sail closer to the wind.', link: 'Physical design backbone of English control.' },
  { name: 'Justin of Nassau', role: 'Dutch Rebel Admiral', era: 'Allies', detail: 'Led flat-bottomed flyboats blockading Dunkirk shallow channels against Spanish barges.', link: '1585 Treaty of Nonsuch made physical.' },
  { name: 'Burghley & Walsingham', role: 'Privy Councillors', era: 'England', detail: 'Ran intelligence, beacon warnings, taxation, and fleet supply coordination from London.', link: 'Showed strength of Tudor government.' },
  { name: 'King Philip II', role: 'King of Spain', era: 'Spain', detail: 'Issued rigid remote orders seeking Catholic crusade & regime change after Mary’s execution.', link: 'Inflexible strategy doomed the timetable.' },
  { name: 'Duke of Medina Sidonia', role: 'Armada Commander', era: 'Spain', detail: 'Seasick nobleman replacing Santa Cruz; kept disciplined 7-mile crescent up the Channel.', link: 'Disciplined tactician inside impossible plan.' },
  { name: 'Duke of Parma', role: 'Army of Flanders', era: 'Spain', detail: 'Commanded ~27,000 veterans (~17,000 ready at Dunkirk) trapped behind Dutch shallows.', link: 'Missing deep-water port stalled invasion.' },
];

export const ARMADA_2027_DATES = [
  ['1568', 'Mary, Queen of Scots arrives in England'],
  ['1570', 'Papal Bull excommunicates Elizabeth'],
  ['1577–80', 'Drake’s circumnavigation & silver raids'],
  ['Aug 1585', 'Treaty of Nonsuch backs Dutch rebels'],
  ['Feb 1587', 'Mary executed at Fotheringhay'],
  ['Apr 1587', 'Drake’s Cadiz raid burns barrel staves'],
  ['29 Jul 1588', 'Armada sighted entering Channel'],
  ['3–4 Aug 1588', 'Isle of Wight repulse into Dover Strait'],
  ['7–8 Aug 1588', '8 midnight fireships shatter Calais'],
  ['8 Aug 1588', 'Battle of Gravelines broadsides'],
  ['9 Aug OS', 'Tilbury speech (19 Aug NS Gregorian)'],
  ['Nov 1588', 'St Paul’s Thanksgiving; Dutch medals'],
];

export const ARMADA_2027_MYTHS = [
  ['“Fireships burned half the Armada at Calais.”', 'Zero Spanish vessels burned! The real damage was panic causing captains to hack heavy storm anchors loose.'],
  ['“English ships sank most of the fleet with cannon.”', 'Only ~5 ships sank or beached at Gravelines. September Atlantic gales wrecked 24+ off Scotland and Ireland.'],
  ['“Medina Sidonia was a clueless coward.”', 'He begged not to sail, yet held 130 mismatched ships in a tight 7-mile crescent for eight straight days.'],
  ['“Victory brought lasting peace with Spain.”', 'No! War raged until 1604, England’s 1589 Counter-Armada failed, and Spain rebuilt Atlantic treasure convoys.'],
];

export const ARMADA_2027_UPGRADES = [
  ['“English warships were sleeker and lower in the water than tall Spanish galleons.”', 'Hawkins’s low-slung race-built galleons let Howard seize the upwind weather gauge off Plymouth, denying Spain the close boarding combat Philip II’s escort strategy relied upon.'],
  ['“On 7–8 August the English floated eight burning fireships into Calais harbour.”', 'The midnight Calais fireships forced panicked Spanish captains to cut anchor cables, shattering Medina Sidonia’s protective crescent and leaving ships defenceless against later Atlantic gales.'],
  ['“Shallow sandbanks off Dunkirk stopped the Duke of Parma from sailing out.”', 'Shallow Flemish shoals combined with Justin of Nassau’s Dutch flyboats under the 1585 Treaty of Nonsuch severed Spain’s naval escort from its ~17,000-man Dunkirk embarkation force.'],
  ['“Queen Elizabeth visited Tilbury Fort in August 1588 to give a speech to soldiers.”', 'Elizabeth’s Tilbury appearance on 9 Aug OS (19 Aug NS) alongside up to 16,000 militia projected fearless Protestant majesty and cemented domestic loyalty just as Gravelines ended invasion peril.'],
];

export const ARMADA_2027_TRAP_COMPARE = {
  focus: '‘The main reason for the defeat of the Spanish Armada was superior English ship design and gunnery.’ How far does a study of the Spanish Armada support this statement?',
  l2Title: 'The Tour-Guide Trap (Level 2 · 6/16)',
  l2Text:
    'English ships were much faster than Spanish ships during the Armada in 1588. They were race-built galleons with lower castles, and their cannons sat on four-wheeled carriages instead of two-wheeled ones. At the Battle of Gravelines on 8 August, the English sailed close to the Spanish and fired lots of broadsides. Also, the English sent eight fireships into Calais at midnight, which made the Spanish cut their anchors and scatter.',
  l2Why:
    'Capped in Level 2: merely describes ships, guns, and fireships without asking ‘so what?’ or linking physical features to naval policy, Dutch alliances, or competing factors.',
  l4Title: 'Level 4 Analytical Upgrade (15–16/16)',
  l4Text:
    'Hawkins’s ship design was decisive because low-slung race-built galleons let Howard seize the upwind weather gauge off Plymouth, denying Spain the close boarding combat Philip II’s strategy depended upon. Paired with four-wheeled carriages at Gravelines, faster reloading inflicted fatal hull damage before Medina Sidonia could regroup. Yet naval engineering cannot explain the defeat alone: Elizabeth’s 1585 Treaty of Nonsuch brought Dutch flyboats to blockade Parma behind shallow Flemish shoals, while Calais panic cost Spain the anchors needed to survive September’s Atlantic storms.',
  l4Why:
    'Hits Level 4: every physical detail (race-built hulls, four-wheeled carriages, Flemish shoals) bridges straight to wider Elizabethan policy and weighs rival factors.',
};

// =========================================================================
// 60 PIP-FREE OPEN-ENDED QUIZ QUESTIONS (6 × 10) — 100% UNIQUE, <= 16w KEY
// =========================================================================
export const ARMADA_2027_QUIZ_SECTIONS = [
  {
    title: 'Set 1: Location, Shoals & Weather',
    subtitle: 'Criterion 1 — Channel chokepoints, Flemish sands & Atlantic storm coasts',
    badge: 'SET 1',
    questions: [
      { q: 'Roughly how wide is the Strait of Dover chokepoint between England and France?', a: 'About <b>21 miles</b> wide, close to English ports.', era: 'C1' },
      { q: 'Which harbour did Howard and Drake warp out of against the tide on 30 July 1588?', a: '<b>Plymouth Sound</b>, escaping under night cover.', era: 'C1' },
      { q: 'What wind direction normally dominated the English Channel in summer 1588?', a: 'Prevailing <b>south-westerly</b> winds blowing east.', era: 'C1' },
      { q: 'What vital naval facility did Spain lack between Lisbon and Antwerp?', a: 'A friendly <b>deep-water northern port</b> for shelter.', era: 'C1' },
      { q: 'Why could deep Spanish galleons not sail right into Dunkirk?', a: 'Blocked by <b>shallow Flemish sandbanks</b> off shore.', era: 'C1' },
      { q: 'Which sheltered English waters were probed by Spain on 3–4 August 1588?', a: 'The Solent beside the <b>Isle of Wight</b>.', era: 'C1' },
      { q: 'Which long sea route was the beaten Armada forced to sail home?', a: 'North past <b>Scotland and Ireland</b> in autumn.', era: 'C1' },
      { q: 'Roughly how many Spanish ships wrecked in September gales off northern coasts?', a: 'Over <b>24 vessels</b> smashed onto rocky shores.', era: 'C1' },
      { q: 'Why did wrecked Spanish sailors face immediate danger ashore in Ireland?', a: 'England ruled there with <b>hostile garrisons</b>.', era: 'C1' },
      { q: 'What major mapping weakness plagued Spanish captains fleeing through the North Atlantic?', a: '<b>Inaccurate charts</b> of Scottish and Irish reefs.', era: 'C1' },
    ],
  },
  {
    title: 'Set 2: Function, Strategy & Dutch Alliance',
    subtitle: 'Criterion 2 — Escort mission, Treaty of Nonsuch & home defence',
    badge: 'SET 2',
    questions: [
      { q: 'What was the core purpose of Philip II’s 1588 Armada fleet?', a: 'A <b>floating escort</b> protecting Parma’s invasion troops.', era: 'C2' },
      { q: 'Roughly how many troops stood ready to embark at Dunkirk in August 1588?', a: 'About <b>17,000 troops</b> waiting to cross.', era: 'C2' },
      { q: 'How large was the Duke of Parma’s wider Army of Flanders?', a: 'Roughly <b>27,000 veteran soldiers</b> in Flanders.', era: 'C2' },
      { q: 'Which August 1585 treaty tied England directly to Dutch Protestant rebels?', a: 'The <b>Treaty of Nonsuch</b> (1585).', era: 'C2' },
      { q: 'Which Dutch rebel admiral blockaded Parma outside Dunkirk?', a: '<b>Justin of Nassau</b> patrolling shallow creeks.', era: 'C2' },
      { q: 'What type of shallow-draught warships did Dutch blockaders use off Flanders?', a: 'Flat-bottomed <b>Dutch flyboats</b> crossing shoals.', era: 'C2' },
      { q: 'What simple goal did England need to achieve to stop invasion?', a: '<b>Block the rendezvous</b> between fleet and army.', era: 'C2' },
      { q: 'What nationwide early-warning system linked Cornwall to London in 1588?', a: 'A chain of hilltop <b>warning beacons</b>.', era: 'C2' },
      { q: 'Which English minister led Privy Council spy networks and warning intelligence?', a: '<b>Sir Francis Walsingham</b> alongside Lord Burghley.', era: 'C2' },
      { q: 'Which defensive river obstacle guarded the Thames estuary beside Tilbury Fort?', a: 'An earthwork fort and <b>river chain boom</b>.', era: 'C2' },
    ],
  },
  {
    title: 'Set 3: Structure, Crescent & Calais Fireships',
    subtitle: 'Criterion 3 — Fleet sizes, defensive formation & midnight scatter',
    badge: 'SET 3',
    questions: [
      { q: 'Approximately how many ships sailed from Lisbon in the 1588 Spanish Armada?', a: 'Around <b>130 ships</b> of mixed speed.', era: 'C3' },
      { q: 'How wide did Medina Sidonia’s defensive Spanish crescent stretch?', a: 'A tight <b>7-mile crescent</b> formation.', era: 'C3' },
      { q: 'Which vulnerable Spanish vessels hid inside the middle of the crescent?', a: 'Slow <b>supply hulks</b> carrying land gear.', era: 'C3' },
      { q: 'What combat tactic did tall Spanish ships hope to force in battle?', a: 'Close <b>grappling and boarding</b> by soldiers.', era: 'C3' },
      { q: 'What tactical term describes England’s upwind position behind the Armada?', a: 'Holding the <b>weather gauge</b> upwind.', era: 'C3' },
      { q: 'Approximately how many royal warships formed the core of Howard’s fleet?', a: 'Around <b>34 royal warships</b> plus merchantmen.', era: 'C3' },
      { q: 'How many blazing English fireships drifted into Calais on 7–8 August?', a: '<b>8 pitch-soaked hulks</b> sent at midnight.', era: 'C3' },
      { q: 'How many Spanish vessels actually burned at Calais Roads?', a: '<b>None — zero</b> hulls caught fire.', era: 'C3' },
      { q: 'What critical piece of gear did panicked Spanish captains hack away at Calais?', a: 'Their heavy <b>anchor cables</b> and anchors.', era: 'C3' },
      { q: 'Why did low English gunpowder fail to save the broken Armada?', a: 'Spain <b>fled north</b> before discovering empty magazines.', era: 'C3' },
    ],
  },
  {
    title: 'Set 4: Design, Gunnery & Cadiz 1587',
    subtitle: 'Criterion 4 — Race-built galleons, truck carriages & supply sabotage',
    badge: 'SET 4',
    questions: [
      { q: 'Which Treasurer of the Navy reformed English warships from the 1570s?', a: '<b>Sir John Hawkins</b> leading dockyard reform.', era: 'C4' },
      { q: 'Which master shipwright designed England’s sleek race-built galleons?', a: '<b>Matthew Baker</b> designing longer hulls.', era: 'C4' },
      { q: 'Name two famous race-built English galleons that fought in 1588.', a: '<b>Ark Royal</b> and <b>Revenge</b>.', era: 'C4' },
      { q: 'What visual hull change gave race-built ships faster sailing?', a: '<b>Lower wooden castles</b> and longer keels.', era: 'C4' },
      { q: 'What gun-carriage innovation sped up English reloading at Gravelines?', a: 'Compact <b>four-wheeled truck carriages</b>.', era: 'C4' },
      { q: 'Why were Spanish heavy gun carriages slow during Channel fighting?', a: 'Bulky <b>two-wheeled siege carts</b> meant for land.', era: 'C4' },
      { q: 'Which August coastal battle proved English rapid-fire broadsides decisive?', a: 'The <b>Battle of Gravelines</b> on 8 August.', era: 'C4' },
      { q: 'How many Spanish ships sank or beached directly during Gravelines?', a: '<b>Five hulls</b> sunk or driven ashore.', era: 'C4' },
      { q: 'Where did Drake raid in April 1587 to delay Spain’s sailing?', a: '<b>Cadiz harbour</b>, destroying stores and ships.', era: 'C4' },
      { q: 'Which unglamorous item burned at Cadiz caused Spanish food to rot?', a: 'Seasoned oak <b>barrel staves</b> for casks.', era: 'C4' },
    ],
  },
  {
    title: 'Set 5: Key People & Faith / Propaganda',
    subtitle: 'Criteria 5 & 6 — Commanders, Tilbury dates & Flavit Jehovah medals',
    badge: 'SET 5',
    questions: [
      { q: 'Who served as English Lord High Admiral commanding Ark Royal?', a: '<b>Charles Howard</b>, Baron Howard of Effingham.', era: 'C5' },
      { q: 'Who replaced the veteran Santa Cruz to command Spain’s Armada?', a: 'The <b>Duke of Medina Sidonia</b>.', era: 'C5' },
      { q: 'Which commander oversaw Tilbury’s militia army (up to 16,000 planned)?', a: 'Robert Dudley, <b>Earl of Leicester</b>.', era: 'C5' },
      { q: 'How did the Privy Council help maintain ships before 1588?', a: '<b>Burghley and Walsingham</b> coordinated taxes and dockyards.', era: 'C5' },
      { q: 'Which 1587 royal execution pushed Philip II into final invasion plans?', a: 'Execution of <b>Mary, Queen of Scots</b>.', era: 'C6' },
      { q: 'Give both calendar dates for Elizabeth’s Tilbury speech in 1588.', a: '<b>9 Aug OS</b> (Julian) / <b>19 Aug NS</b> (Gregorian).', era: 'C6' },
      { q: 'What martial garment did Elizabeth wear addressing Tilbury militia?', a: 'A burnished <b>steel breastplate</b> over white velvet.', era: 'C6' },
      { q: 'What Latin motto appeared on Dutch Armada victory medals?', a: '<b>Flavit Jehovah</b> — God blew and scattered them.', era: 'C6' },
      { q: 'Which London cathedral hosted Elizabeth’s November 1588 thanksgiving service?', a: '<b>St Paul’s Cathedral</b> hung with banners.', era: 'C6' },
      { q: 'How did most English Catholics respond during the 1588 crisis?', a: 'They stayed <b>loyal to Elizabeth</b> and defended home.', era: 'C6' },
    ],
  },
  {
    title: 'Set 6: Wider Context & Mixed Challenge',
    subtitle: 'Criterion 7 & synoptic recall across c1568–1603',
    badge: 'MIXED',
    questions: [
      { q: 'Which 1577–80 voyage inflamed Anglo-Spanish silver rivalry before 1588?', a: '<b>Drake’s circumnavigation</b> raiding treasure fleets.', era: 'C7' },
      { q: 'What phrase did Drake use to describe his 1587 Cadiz attack?', a: '<b>Singeing the King</b> of Spain’s beard.', era: 'C7' },
      { q: 'Roughly what share of the 1588 Armada was wrecked at sea?', a: 'About <b>one-third wrecked</b> at sea.', era: 'C7' },
      { q: 'Roughly what fraction of the Armada failed to return to Spain?', a: '<b>Nearly half</b> never returned home.', era: 'C7' },
      { q: 'Why did England’s 1589 Counter-Armada against Portugal fail?', a: 'Struck by heavy <b>disease and storm losses</b>.', era: 'C7' },
      { q: 'Until what year did the wider Anglo-Spanish war actually continue?', a: 'Continued until peace in <b>1604</b>.', era: 'C7' },
      { q: 'Which English trading company grew from post-1588 maritime confidence?', a: 'The <b>East India Company</b> (1600).', era: 'C7' },
      { q: 'In which two later years did Philip II send further Armadas that were scattered by gales?', a: '<b>1596 and 1597</b>, showing war did not end in 1588.', era: 'C7' },
      { q: 'Which famous English warship was captured by Spain’s rebuilt Atlantic fleet in 1591?', a: '<b>Revenge</b>, proving Spanish sea power remained formidable.', era: 'C7' },
      { q: 'What range advantage did long-barrelled English culverins hold over heavier Spanish cannon?', a: 'Fired smaller shot at <b>longer range</b> with flatter paths.', era: 'C7' },
    ],
  },
];

// =========================================================================
// 3 WORKED GRADE 9 Q4 MODELS (M1–M3) — 350–435w, 4 ¶, 0 (), 0 AI sheen, 0 SPaG
// =========================================================================
export const ARMADA_2027_WORKED_MODELS = [
  {
    code: 'M1',
    title: 'Ship Design & Naval Gunnery',
    stem: '‘The main reason for the defeat of the Spanish Armada was superior English ship design and gunnery.’ How far does a study of the Spanish Armada support this statement? Explain your answer. You should refer to the Spanish Armada and your contextual knowledge. [16 marks]',
    paragraphs: [
      'A study of the 1588 Spanish Armada strongly supports the claim that superior English tactics and naval technology were the decisive driver behind defeat. Under Treasurer Sir John Hawkins, master shipwright Matthew Baker redesigned English warships into sleek, low-lying race-built galleons such as Ark Royal and Revenge, riding lower with longer keels than Spain’s tall floating fortresses. Warping out of Plymouth against the tide on 30 July to seize the upwind weather gauge, Lord Admiral Charles Howard and Sir Francis Drake dictated fighting range past Portland Bill and the Isle of Wight. Inside gun decks, compact four-wheeled truck carriages let English crews haul cannon back, swab, and reload significantly faster than Spanish gunners wrestling heavy two-wheeled siege carts. When eight days of Channel gunfire failed to crack the Duke of Medina Sidonia’s seven-mile defensive crescent, Howard and Drake’s midnight 7 August Calais fireships panicked captains into cutting irreplaceable storm anchors, driving scattered galleons straight into crushing close-range English broadsides at Gravelines on 8 August.',
      'Nevertheless, English brilliance operated inside fatal strategic and geographical traps built into King Philip II’s plan. Deprived of a single friendly deep-water harbour between Lisbon and Antwerp, Medina Sidonia had nowhere safe to shelter, patch leaks, or collect fresh shot once pushed past Calais. Meanwhile, shallow Flemish sandbanks off Dunkirk blocked deep Spanish hulls from linking up with the Duke of Parma’s waiting barges, while Justin of Nassau’s flat-bottomed Dutch flyboats—secured through Elizabeth’s 1585 Treaty of Nonsuch—penned roughly seventeen thousand troops ready to embark from Parma’s wider twenty-seven-thousand-strong Army of Flanders. Earlier, Drake’s 1587 Cadiz raid had burned seasoned barrel staves, leaving Spanish rations spoiled before sailing.',
      'Finally, Atlantic storms turned tactical repulse into ruin. Forced north around Scotland by opposing winds without spare anchors or reliable charts, over twenty-four leaking Spanish vessels smashed ashore off Scotland and western Ireland during September gales. Roughly a third of the fleet was wrecked at sea and nearly half failed to return, inspiring Dutch Flavit Jehovah medals while Elizabeth rallied up to sixteen thousand militia at Tilbury on 9 August Old Style, 19 August New Style.',
      'In conclusion, although September gales sank the most ships and Dutch shallow-water geography ruined Spain’s invasion rendezvous, English tactics and naval technology were the main reason for defeat because they actively shattered the intact crescent at Calais and crippled anchorless hulls at Gravelines so Atlantic storms finished Spain off.',
    ],
    verdictLabel: 'Level 4 (16/16 · 0 SPaG)',
    criteriaHit: ['Location: Dover Strait, Plymouth, Dunkirk shoals, Ireland', 'Function: Invasion escort vs Channel disruption', 'Structure & Design: Race-built hulls, 4-wheeled carriages', 'People: Hawkins, Baker, Howard, Drake, Nassau, Sidonia', 'Culture & Events: Nonsuch 1585, Cadiz 1587, Tilbury, Flavit Jehovah'],
    l3ToL4Note: 'A Level 3 answer lists race-built ships and four-wheeled carriages separately from storms. This Level 4 model connects them causally: tactics broke the crescent at Calais and stripped anchors so September gales became fatal.',
  },
  {
    code: 'M2',
    title: 'Spanish Mistakes & Poor Leadership',
    stem: '‘Spanish mistakes and poor leadership were the main reason the Armada failed.’ How far does a study of the Spanish Armada support this statement? Explain your answer. You should refer to the Spanish Armada and your contextual knowledge. [16 marks]',
    paragraphs: [
      'A study of the 1588 Spanish Armada strongly supports the view that serious strategic mistakes in Madrid laid the foundations for failure. King Philip II ordered two separated forces to meet off Calais without a fast courier network or a single friendly deep-water northern port between Lisbon and Antwerp. Even worse, Spain sailed with mismatched iron cannonballs bought across different European foundries and bulky two-wheeled land carriages designed for siege warfare ashore rather than rapid reloading at sea. Replacing the dying veteran Marquis of Santa Cruz with the reluctant, seasick Duke of Medina Sidonia worsened logistical weakness after Sir Francis Drake’s April 1587 Cadiz raid destroyed seasoned oak barrel staves, forcing Spanish crews to store water and rations inside green casks that rapidly spoiled.',
      'However, blaming defeat purely on Spanish leadership ignores both Medina Sidonia’s real discipline and active English brilliance. Under constant Channel pressure from 29 July until 6 August, Medina Sidonia actually maintained his tight seven-mile defensive crescent intact past Portland Bill and the Isle of Wight, shielding over twenty slow supply hulks from English guns. His plan broke only when Lord Admiral Charles Howard and Drake seized the upwind weather gauge off Plymouth and launched eight blazing English fireships into crowded Calais Roads at midnight on 7 August. Relying on Sir John Hawkins’s low-riding race-built galleons and compact four-wheeled truck carriages, English gunners inflicted crippling broadsides off Gravelines on 8 August before Medina Sidonia could regroup.',
      'Crucially, external geography and allied resistance sealed Spain’s strategic trap. Off Dunkirk, shallow Flemish sandbanks prevented deep-draught Spanish warships from escorting roughly seventeen thousand troops ready to embark from the Duke of Parma’s wider twenty-seven-thousand-strong Army of Flanders. Justin of Nassau’s flat-bottomed Dutch flyboats—backed under Elizabeth’s 1585 Treaty of Nonsuch—guarded those narrow channels tightly, while opposing autumn winds and uncharted Scottish and Irish rocks later wrecked over twenty-four anchorless Spanish hulls.',
      'In conclusion, Spanish strategic mistakes were deeply damaging, above all Philip II’s rigid plan lacking a northern deep-water port and his reliance on bulky land carriages. Nevertheless, errors alone did not sink the fleet: Medina Sidonia kept remarkable Channel discipline until skilled English tactics, Hawkins’s warship design, Dutch shallow-water blockades, and September Atlantic gales turned flawed planning into catastrophic ruin.',
    ],
    verdictLabel: 'Level 4 (16/16 · 0 SPaG)',
    criteriaHit: ['Location: Calais Roads, Lisbon-Antwerp gap, Dunkirk shallows', 'Function: Two-pronged rigid timetable & siege assumptions', 'Structure & Design: Mismatched shot, 2-wheeled vs 4-wheeled carts', 'People: Philip II, Santa Cruz, Sidonia, Parma, Howard, Drake, Nassau', 'Wider Events: 1587 Cadiz raid, 1585 Treaty of Nonsuch'],
    l3ToL4Note: 'Avoid calling Medina Sidonia “stupid.” High-band answers credit him for holding the 7-mile crescent for eight days, pinning blame sharply on Philip II’s inflexible strategy and poor northern logistics.',
  },
  {
    code: 'M3',
    title: 'Weather & Geography vs English Tactics',
    stem: '‘Weather and geography played a greater part than English military tactics in defeating the Spanish Armada.’ How far does a study of the Spanish Armada support this statement? Explain your answer. You should refer to the Spanish Armada and your contextual knowledge. [16 marks]',
    paragraphs: [
      'A study of the 1588 Spanish Armada shows clearly that physical geography and autumn weather dealt Spain its heaviest physical losses. Throughout the campaign, the narrow twenty-one-mile Strait of Dover pinned one hundred and thirty Spanish vessels close to English repair ports and fresh powder stores. Farther east, shallow Flemish sandbanks off Dunkirk prevented deep-hulled Spanish galleons from closing in to collect roughly seventeen thousand troops ready to embark from the Duke of Parma’s wider twenty-seven-thousand-strong Army of Flanders. Worse still, prevailing south-westerly winds barred any retreat down the Channel after Gravelines, driving leaking vessels around Scotland and onto the jagged, poorly mapped Atlantic coasts of Scotland and western Ireland, where fierce September gales wrecked over twenty-four ships.',
      'Yet geography and weather alone did not outweigh English military tactics, because skilled commanders repeatedly turned natural conditions into lethal weapons. On 30 July, Lord Admiral Charles Howard and Sir Francis Drake hauled Sir John Hawkins’s sleek race-built galleons out of Plymouth Sound against the incoming tide at night to capture the upwind weather gauge. Past Portland Bill and the Isle of Wight on 3 and 4 August, disciplined squadrons denied Spain sheltered Solent anchorage and shoved the fleet toward Dover. Above all, midnight tidal currents at Calais worked only because English leaders deliberately drifted eight pitch-soaked fireships straight into the crowded Spanish anchorage on 7 August, sparking panic that forced captains to cut irreplaceable heavy storm anchors.',
      'Human warfare also dictated both combat damage and political control before the storms ever struck. Off Gravelines on 8 August, compact four-wheeled naval gun carriages enabled rapid close-range broadsides that shredded Spanish masts and rudders, sinking or beaching five warships and breaking fleet cohesion. Meanwhile, Elizabeth’s 1585 Treaty of Nonsuch kept Justin of Nassau’s flat-bottomed Dutch flyboats patrolling Dunkirk’s shallows so Parma could never exploit calm summer days to cross the Channel safely towards Tilbury’s up to sixteen thousand waiting militia.',
      'In conclusion, September gales wrecked roughly a third of the Armada and shallow Flemish sands ruined Spain’s invasion junction, yet weather did not outweigh human military skill. Storms finished off a beaten fleet only because English seamanship, Calais fireships, Gravelines gunnery, and Dutch blockaders trapped Spain without anchors, repairs, or a northern port.',
    ],
    verdictLabel: 'Level 4 (16/16 · 0 SPaG)',
    criteriaHit: ['Location: Dover Strait, Solent, Flemish shoals, Scotland & Ireland', 'Function: Escort blocked by sea & coastal defence', 'Structure & Design: Plymouth tide breakout, race-built hulls, 4-wheel carriages', 'People: Howard, Drake, Hawkins, Nassau, Parma, Elizabeth', 'Culture & Events: Nonsuch 1585, Tilbury militia'],
    l3ToL4Note: 'Strongest AQA judgement distinguishes destruction from defeat: Atlantic weather caused the biggest shipwreck count, while human tactics created the anchorless crisis at Calais that made those storms lethal.',
  },
];

// =========================================================================
// 3 ZERO-OVERLAP UNSEEN Q4 PRACTICE PACKS (U1–U3) — 350–435w, 0 (), 0 SPaG
// =========================================================================
export const ARMADA_2027_UNSEEN_PACKS = [
  {
    num: 1,
    code: 'U1',
    title: 'Foreign Alliances & the Dutch Blockade',
    stem: '‘England’s foreign alliances and the Dutch blockade in Flanders were the main reason the Spanish Armada failed.’ How far does a study of the Spanish Armada support this statement? Explain your answer. You should refer to the Spanish Armada and your contextual knowledge. [16 marks]',
    planPrompts: [
      'Factor 1 (Alliances & Blockade): 1585 Treaty of Nonsuch, Justin of Nassau, flyboats, Flemish shoals, Parma’s ~17,000 Dunkirk troops.',
      'Factor 2 (English Navy & Tactics): Hawkins/Baker race-built hulls, Plymouth weather gauge, Calais fireships, Gravelines broadsides.',
      'Factor 3 (Spanish Flaws & Storms): No northern port, spoiled Cadiz casks, 24+ wrecks off Scotland & Ireland.',
      'Sustained Verdict: Weigh whether stopping Parma ashore outweighed breaking the fleet at sea.',
    ],
    paragraphs: [
      'A study of the 1588 Spanish Armada strongly supports the view that England’s foreign alliances and the Dutch blockade broke Spain’s core invasion strategy. Under the August 1585 Treaty of Nonsuch, Queen Elizabeth committed English troops and money to Dutch Protestant rebels fighting Spanish rule in the Netherlands. That alliance paid a priceless dividend in August 1588 when Admiral Justin of Nassau deployed nimble, flat-bottomed Dutch flyboats directly across the shallow coastal channels off Dunkirk and Nieuwpoort. Because deep-draught Spanish galleons could not cross Flanders’s shallow sandbanks, Nassau’s ships cleanly severed the Armada from roughly seventeen thousand veteran troops ready to embark from the Duke of Parma’s wider twenty-seven-thousand-strong Army of Flanders. Without safe escort, Parma refused to risk unarmed barges crossing open water.',
      'Nevertheless, the Dutch blockade alone would not have defeated King Philip II’s fleet had English seamanship, ship design, and gunnery failed in the Channel. Designed by master shipwright Matthew Baker under Sir John Hawkins, low-lying race-built galleons such as Ark Royal and Revenge sailed closer to the wind than Spain’s tall floating fortresses. Lord Admiral Charles Howard and Sir Francis Drake hauled out of Plymouth Sound against the tide to steal the upwind weather gauge, drove Spain away from the Isle of Wight on 3 and 4 August, and shattered the seven-mile crescent with eight midnight fireships at Calais on 7 August. Off Gravelines the next day, compact four-wheeled truck carriages enabled rapid broadsides that sank or beached five ships.',
      'Strategic mistakes in Madrid and brutal North Atlantic weather then turned containment into disaster. With zero friendly deep-water ports between Lisbon and Antwerp and leaking food barrels ruined during Drake’s 1587 Cadiz raid, fleeing Spanish captains lacked spare anchors cut free at Calais. Forced north around Scotland by opposing south-westerly winds, over twenty-four vessels smashed ashore off Scotland and western Ireland, leaving nearly half the fleet unable to return home.',
      'In conclusion, England’s Dutch alliance was vital because it stopped Spain’s true invasion weapon—Parma’s Flanders army—from ever embarking ashore. Yet alliances were not the single main reason for total defeat: English tactics, ship design, and Gravelines gunfire broke the escort fleet at sea so Atlantic storms could destroy what remained.',
    ],
    selfCheck: [
      'Named 1585 Treaty of Nonsuch, Justin of Nassau & shallow Dunkirk shoals?',
      'Distinguished ~17,000 embarking troops from ~27,000 Army of Flanders?',
      'Balanced Dutch blockade against English tactics, ship design & storms?',
      'Reached a clear, sustained verdict on why all three interacted?',
    ],
  },
  {
    num: 2,
    code: 'U2',
    title: 'Royal Leadership & Protestant Faith',
    stem: '‘The Spanish Armada campaign reveals that Elizabethan England was united by strong royal leadership and Protestant faith.’ How far does a study of the Spanish Armada support this statement? Explain your answer. You should refer to the Spanish Armada and your contextual knowledge. [16 marks]',
    planPrompts: [
      'Factor 1 (Unity, Crown & Faith): Tilbury 9 Aug OS / 19 Aug NS, up to 16,000 militia, beacon chain, loyal English Catholics, St Paul’s & Flavit Jehovah.',
      'Factor 2 (Practical Divisions & Limits): Drake vs Frobisher tension, low powder, typhus & sour ale, 1589 Counter-Armada failure.',
      'Factor 3 (Other Military/Strategic Drivers): Race-built ships, 4-wheeled carriages, Dutch blockade, Atlantic storms.',
      'Sustained Verdict: How far did royal propaganda reflect true unity versus practical naval survival?',
    ],
    paragraphs: [
      'A study of the 1588 Spanish Armada gives strong evidence that strong royal leadership and Protestant resolve rallied Elizabethan England during acute danger. On 9 August Old Style, 19 August New Style, Queen Elizabeth rode before up to sixteen thousand militia gathered by the Earl of Leicester behind earthworks and a river chain boom at Tilbury, wearing burnished steel breastplate armour over white velvet. Backed by Burghley and Walsingham’s Privy Council coordinating coastal warning beacons from Cornwall to London, her appearance projected fearless majesty across Europe. Crucially, Philip II’s gamble that English Catholics would rise against a heretic queen failed; memories of northern plots such as Babington in 1586 had hardened loyalty, and Catholic gentry joined county militias to defend England. Later, November’s St Paul’s Thanksgiving and Dutch Flavit Jehovah victory medals cast survival as divine Protestant favour.',
      'Yet treating 1588 purely as a triumph of flawless unity overlooks serious practical strains and internal friction. At sea, English captains sometimes clashed sharply; on 31 July Drake briefly broke night watch to capture the crippled treasure ship Rosario, angering Martin Frobisher. English warships also ran dangerously short of gunpowder during Channel chases, while sour beer, poor victualling, and an outbreak of typhus killed thousands of sailors in home ports straight after the fighting ended. Nor did victory produce lasting security: the 1589 Counter-Armada collapsed off Portugal and expensive Spanish warfare continued until 1604, triggering steep 1590s tax resentment.',
      'Moreover, unity and morale alone could never stop one hundred and thirty Spanish vessels crossing Dover Strait. England survived chiefly through hard material factors: Sir John Hawkins’s decade-long redesign of race-built galleons, compact four-wheeled truck carriages out-reloading Spanish siege carts at Gravelines, Justin of Nassau’s Dutch flyboats sealing Dunkirk under the 1585 Treaty of Nonsuch, and September Atlantic gales smashing anchorless hulls off Scotland and Ireland.',
      'In conclusion, the Armada campaign clearly shows strong royal leadership and genuine cross-faith national loyalty strengthening home defence from beacon hills to Tilbury Fort. However, propaganda masked real supply flaws, captain rivalries, and post-1588 war costs, meaning faith and leadership rallied the country while naval engineering, Dutch allies, and storms actually won the sea fight.',
    ],
    selfCheck: [
      'Quoted Tilbury with BOTH dates: 9 Aug OS / 19 Aug NS?',
      'Explained royal theatre (breastplate, St Paul’s, Flavit Jehovah) & Catholic loyalty?',
      'Added real limits (Rosario quarrel, low powder, typhus, war to 1604)?',
      'Connected propaganda back to physical sites & sea-battle outcomes?',
    ],
  },
  {
    num: 3,
    code: 'U3',
    title: 'Calais & Gravelines Tactics vs Long-Term Preparation',
    stem: '‘The defeat of the Spanish Armada owed more to aggressive English tactics at Calais and Gravelines than to long-term naval preparation.’ How far does a study of the Spanish Armada support this statement? Explain your answer. You should refer to the Spanish Armada and your contextual knowledge. [16 marks]',
    planPrompts: [
      'Factor 1 (Calais & Gravelines Tactics): 8 midnight fireships (7–8 Aug), cut anchors, close-range Gravelines broadsides (8 Aug), 5 ships lost.',
      'Factor 2 (Long-Term Preparation): Hawkins & Baker 1570s–80s dockyard reform, 1585 Treaty of Nonsuch, 1587 Cadiz barrel-stave raid, beacon network.',
      'Factor 3 (Geography & Weather): Shallow Flemish shoals, no northern port, 24+ wrecks off Scotland & Ireland.',
      'Sustained Verdict: Were bold 48-hour tactics decisive, or could they only work because of years of preparation?',
    ],
    paragraphs: [
      'A study of the 1588 Spanish Armada gives powerful support to the claim that aggressive English tactics during forty-eight decisive hours at Calais and Gravelines broke Spain’s invasion threat. For eight earlier days from Plymouth past the Isle of Wight, cautious long-range gunfire had failed to split the Duke of Medina Sidonia’s disciplined seven-mile crescent. Only when Lord Admiral Charles Howard and Sir Francis Drake boldly launched eight pitch-soaked English fireships downwind into crowded Calais Roads at midnight on 7 August did panic shatter Spanish order. Although zero Spanish vessels burned, captains hacked loose heavy storm anchors to flee, scattering directly into close-range English broadsides off Gravelines on 8 August that sank or beached five ships and ended any hope of collecting Parma’s troops.',
      'However, those daring tactics succeeded only because of decades of careful long-term naval and diplomatic preparation. From the 1570s, Navy Treasurer Sir John Hawkins and master shipwright Matthew Baker rebuilt royal warships into nimble, low-castle race-built galleons like Ark Royal and Revenge and equipped gun decks with compact four-wheeled truck carriages enabling rapid reloading. Earlier, Elizabeth’s 1585 Treaty of Nonsuch brought Justin of Nassau’s flat-bottomed Dutch flyboats to seal shallow Flemish shoals off Dunkirk against roughly seventeen thousand waiting troops from Parma’s wider Army of Flanders. Drake’s April 1587 Cadiz raid also sabotaged Spanish planning a year early by burning seasoned oak barrel staves, leaving food and water spoiled before departure.',
      'Long-term preparation even shaped the physical aftermath once battles ended. Burghley and Walsingham’s Privy Council maintained coastal warning beacons and gathered up to sixteen thousand militia at Tilbury behind earthworks and a Thames river boom, while Spain’s lack of a friendly northern deep-water port left anchorless retreating hulls exposed to September Atlantic gales smashing over twenty-four vessels off Scotland and western Ireland.',
      'In conclusion, aggressive tactics at Calais and Gravelines delivered the sharp tactical knockouts that finally split the intact crescent and crippled retreating hulls. Nevertheless, bold night attacks owed more to long-term preparation than chance, because without Hawkins’s race-built warships, four-wheeled carriages, Cadiz sabotage, and the 1585 Dutch blockade, English captains would never have trapped Spain in Calais Roads ready to break.',
    ],
    selfCheck: [
      'Contrasted 8 days of failed long-range fire vs 48 hours at Calais/Gravelines?',
      'Highlighted 0 ships burned by fireships — real damage was cut storm anchors?',
      'Covered 1570s–80s Hawkins/Baker reform, 1585 Nonsuch & 1587 Cadiz?',
      'Delivered a sharp verdict weighing short-term daring vs long-term prep?',
    ],
  },
];

export const ARMADA_2027_NIGHT_BEFORE = [
  ['130 ships', 'Armada sailing from Lisbon in July 1588'],
  ['7 miles', 'Width of Medina Sidonia’s defensive crescent'],
  ['21 miles', 'Width of Strait of Dover bottleneck'],
  ['~17,000', 'Troops ready to embark at Dunkirk'],
  ['~27,000', 'Total size of Parma’s Army of Flanders'],
  ['1585', 'Treaty of Nonsuch backs Justin of Nassau'],
  ['April 1587', 'Drake raids Cadiz, burning barrel staves'],
  ['8 Feb 1587', 'Mary, Queen of Scots executed'],
  ['30 July 1588', 'Plymouth breakout wins weather gauge'],
  ['3–4 Aug', 'Isle of Wight repulse into Dover Strait'],
  ['8 hulks', 'Midnight fireships at Calais (7–8 Aug)'],
  ['0 burned', 'Spanish ships burned by Calais fireships'],
  ['5 ships', 'Sunk or beached at Gravelines (8 Aug)'],
  ['4-wheeled', 'English truck carriages beat siege carts'],
  ['Up to 16,000', 'Militia under Leicester at Tilbury Fort'],
  ['9 Aug OS', 'Tilbury speech (19 Aug NS Gregorian)'],
  ['24+ wrecks', 'Atlantic gales off Scotland & Ireland'],
  ['Flavit Jehovah', 'Dutch victory medals: God blew & scattered'],
];
