/**
 * scripts/lib/kdp_aqa_site_hastings_2027.mjs
 *
 * Complete 60-page content module for:
 *   HistoryStep — The Battle of Hastings (1066): 16-Mark Masterclass
 *   For AQA GCSE History (8145/2B/A) · FOR 2027 EXAMS · 16 Marks · 0 SPaG
 *
 * Strictly calibrated to:
 *   - data/calibration/examiner_memory_bank.json (`aqa_historic_env_16`: 350–435w, 0 (), 0 AI sheen, 0 SPaG)
 *   - public/data/aqa_historic_environments/aqa_he_norman_2027_battle_of_hastings.json
 *   - 100% Public Domain / HistoryStep Hub IP image lock:
 *       STRICTLY EXCLUDES `he_2027_battle_abbey_senlac_ridge.jpg` (CC BY-SA 4.0),
 *       `he_2027_battle_abbey_gatehouse.jpg` (CC BY-SA 2.0), `ki_harold_godwinson.jpg` (PAS CC BY-SA 4.0),
 *       `l02_pevensey_castle.jpg`, `l02_norman_nasal_helmet.jpg`, `l02_stamford_bridge_derwent.jpg`,
 *       `l02_gokstad_longship.jpg`, and `l12_cluny_abbey_monastic.jpg`.
 */

export const HASTINGS_2027_META = {
  siteId: 'aqa_he_norman_2027_battle_of_hastings',
  unitId: 'aqa_norman_england',
  slug: 'aqa-norman-england',
  fileBase: 'HistoryStep-AQA-2027-Battle-of-Hastings-16-Mark-Masterclass-KDP',
  shortTitle: 'The Battle of Hastings (1066)',
  displayTitle: 'The Battle of Hastings (1066)',
  coverSubline: 'Senlac Ridge, East Sussex · 14 October 1066 · AQA 8145/2B/A',
  bookStrap: '16-MARK HISTORIC ENVIRONMENT MASTERCLASS',
  amazonTitle: 'The Battle of Hastings (1066): 16-Mark Masterclass',
  amazonSubtitle:
    'For AQA GCSE History (8145/2B/A), 2027 Exams: 16 Marks (0 SPaG), 7 Criteria, Maps, Blurt & Models',
  coverPaperPill: 'FOR AQA · PAPER 2B',
  examYearBadge: 'FOR 2027 EXAMS',
  coverTag: 'FOR AQA GCSE HISTORY (8145/2B/A) · FOR 2027 EXAMS',
  specCode: '8145/2B/A',
  optionLabel: 'Norman England, c1066–c1100',
  paperShort: 'Paper 2B',
  spineCode: 'AQA · 8145 · 2BA',
  archiveStampRef: 'FOR 2027 AQA GCSE EXAMS (8145/2B/A)',
  archiveStampNote: 'PAPER 2 (AM): 28 MAY 2027 · 16 MARKS · 0 SPaG',
  ownerLostLine:
    'If found, do not leave the ridge to chase it — return to the owner above.',
  retestCuratorNote:
    'Curator’s note: Senlac Ridge, Telham Hill, and the Battle Abbey Chronicle — park the details you mix up here.',
  examinerWarning:
    'May cause strong urges to ask ‘so what?’ about every muddy valley on Senlac Ridge.',
  examDateHint: 'Paper 2 (AM): Friday 28 May 2027',
  accentPrimary: '#1a365d',
  accentGold: '#b58938',
  accentCream: '#f6f8fc',
  studioQrUrl:
    'https://historystep.co.uk/?unit=aqa_norman_england&lesson=lesson_13&site=2027',
  voiceLabel: 'narrated',
  voiceMeta:
    '7 per-criterion 1-Min Blurt audio recaps + 10 narrated site & map guides',
  coverImage: '/images/aqa_norman_england/l02_bayeux_infantry_cavalry.jpg',
  coverCaption:
    'The Bayeux Tapestry (c. 1070s): Anglo-Saxon housecarls locking shields against charging Norman cavalry',
  backCoverV2Spec: 'AQA 8145/2B/A · 16 MARKS · 0 SPaG',
  backCoverV2Lead:
    'Master the compulsory <b>2027 AQA Historic Environment 16-mark essay</b> (0 SPaG) in one 60-page A4 workbook &mdash; all 7 AQA criteria, 3 tactical maps, blurt spreads, free audio, and 6 Grade 9 essays.',
  backCoverLead:
    'Master the compulsory <b>2027 AQA Historic Environment 16-mark essay (0 SPaG)</b> in one calm 60-page A4 workbook &mdash; all 7 AQA criteria, 3 tactical maps, 60 quiz questions, 6 Grade 9 essays, 6 ruled writing pages, and free Studio audio.',
  backCoverDisclaimer:
    'Independent study guide aligned to AQA GCSE History (8145/2B/A: Norman England, c1066–c1100 — 2027 Historic Environment); not endorsed by, sponsored by, or affiliated with AQA.<br>Cover: The Bayeux Tapestry (c. 1070s, Public Domain).',
  kdpKeywords: [
    'aqa gcse history battle of hastings 2027',
    'aqa 8145 historic environment 2027 workbook',
    'battle of hastings 1066 16 mark essay guide',
    'aqa norman england paper 2b revision book',
    'gcse history battle of hastings blurt book',
    'aqa 2027 historic environment practice questions',
    'norman england grade 9 model answers 2027',
  ],
  crossSell: [
    {
      title: 'The Spanish Armada (1588) — 2027',
      meta: 'AQA 8145/2B/C · 60p · 16-Mark Masterclass',
    },
    {
      title: 'AQA Norman England, c1066–c1100',
      meta: 'Free Online Lessons, Maps & Audio · historystep.co.uk',
    },
    {
      title: 'AQA Elizabethan England, c1568–1603',
      meta: 'Free Online Lessons, Maps & Audio · historystep.co.uk',
    },
    {
      title: '2027 Audio Hub (17 Narrated Tracks)',
      meta: '7 1-Min Blurt + 10 Site & Map Guides · Free',
    },
  ],
  // 100% Public Domain / HistoryStep Hub IP manifest (ZERO CC BY-SA, ZERO he_2027_battle_abbey_senlac_ridge.jpg)
  imagesManifest: [
    {
      id: 'cover',
      role: 'Front Cover Plate & p. 1 Vignette',
      assetPath: '/images/aqa_norman_england/l02_bayeux_infantry_cavalry.jpg',
      grayscale: false,
      cropped: true,
    },
    {
      id: 'map_p1',
      role: 'p. 20 Phase 1 Tactical Map',
      assetPath: '/images/aqa_norman_england/hastings_phase1_landing_march.svg',
      grayscale: true,
    },
    {
      id: 'map_p2',
      role: 'p. 22 Phase 2 Tactical Map',
      assetPath: '/images/aqa_norman_england/hastings_phase2_senlac_shieldwall.svg',
      grayscale: true,
    },
    {
      id: 'map_p3',
      role: 'p. 24 Phase 3 Tactical Map',
      assetPath: '/images/aqa_norman_england/hastings_phase3_feigned_retreat_victory.svg',
      grayscale: true,
    },
    {
      id: 'plate_coronation',
      role: 'p. 26 Archival Plate 1 (Scene 30)',
      assetPath: '/images/aqa_norman_england/l01_bayeux_harold_coronation.jpg',
      grayscale: true,
    },
    {
      id: 'plate_fleet',
      role: 'p. 26 Archival Plate 2 (Scene 38)',
      assetPath: '/images/aqa_norman_england/l02_bayeux_norman_fleet.jpg',
      grayscale: true,
    },
    {
      id: 'plate_motte',
      role: 'p. 26 Archival Plate 3 (Scene 45)',
      assetPath: '/images/aqa_norman_england/l02_bayeux_hastings_motte.jpg',
      grayscale: true,
    },
    {
      id: 'plate_unmasks',
      role: 'p. 26 Archival Plate 4 (Scene 55)',
      assetPath: '/images/aqa_norman_england/l02_bayeux_william_unmasks.jpg',
      grayscale: true,
    },
    {
      id: 'plate_harold_death',
      role: 'p. 26 Archival Plate 5 (Scene 57)',
      assetPath: '/images/aqa_norman_england/l02_bayeux_harold_death.jpg',
      grayscale: true,
    },
    {
      id: 'plate_stamford',
      role: 'p. 26 Archival Plate 6 (Arbo 1870)',
      assetPath: '/images/aqa_norman_england/ki_harald_hardrada.jpg',
      grayscale: true,
    },
    {
      id: 'plate_abbey',
      role: 'p. 26 Archival Plate 7 (1865 Engraving)',
      assetPath: '/images/aqa_norman_england/he_2027_battle_abbey_pd.jpg',
      grayscale: true,
    },
  ],
};

export const HASTINGS_2027_TIMELINE = [
  ['5 Jan 1066', 'Edward the Confessor dies childless; Harold Godwinson crowned next day, triggering rival claims.'],
  ['25 Sept 1066', 'Harold races ~190 miles north and crushes Harald Hardrada at Stamford Bridge; northern earls stay battered.'],
  ['28 Sept 1066', 'William lands unopposed at Pevensey Roman fort and builds a timber motte-and-bailey at Hastings.'],
  ['13 Oct 1066', 'After racing ~250 miles south, Harold deploys along the narrow 750m London track at Senlac Ridge.'],
  ['14 Oct 1066', 'Nine-hour battle: shieldwall holds ~6 hrs; Breton rally, feigned retreats & archery break ridge; Harold falls.'],
  ['25 Dec 1066', 'Dover, Winchester & Berkhamsted submit; William crowned at Westminster; Battle Abbey vowed on Senlac Ridge.'],
];

export const HASTINGS_2027_CRITERIA = [
  {
    num: 1,
    tag: 'CRITERION 1 · LOCATION',
    headline: 'Location: Sussex Coast, Weald & London Road',
    hook: 'Why did the decisive battle of 1066 happen precisely on Senlac Ridge?',
    pillars: [
      {
        tag: 'COASTAL BASE',
        headline: 'Pevensey & Hastings Peninsula',
        items: [
          { t: 'Short Channel Crossing', d: 'Hastings lay directly across the **English Channel** from Normandy’s **St-Valery-sur-Somme** muster port.', l: 'Short voyage carried horses, timber fort kits, and ~7,000–8,000 troops safely.' },
          { t: 'Pevensey Landing (28 Sept)', d: 'William’s fleet landed unopposed inside **ruined Roman stone walls** at **Pevensey** while Harold marched north.', l: 'Instant coastal refuge protected ships and supplies from English raiders.' },
          { t: 'Isolated Peninsula', d: 'Marshes and thick **Anderida Weald** forest boxed Hastings in, leaving only one dry exit road.', l: 'William had to march straight inland to break out toward London.' },
        ],
      },
      {
        tag: 'CHOKEPOINT',
        headline: 'Blocking the Road to London',
        items: [
          { t: 'Narrow Dry Track', d: 'A single **sandstone ridgeway** threaded north through forest linking Hastings towards **London**.', l: 'Harold deployed astride it so William could not slip round to the capital.' },
          { t: 'Close to Sussex Estates', d: 'Hastings sat inside **Godwinson family lands**, where William’s raids torched villages deliberately.', l: 'Baited Harold into a rapid fight before starving the Normans out.' },
          { t: 'Caldbec Hill Muster', d: 'English survivors gathered beside **Hoar Apple Tree** near Senlac before dawn on **14 October**.', l: 'Rushed positioning denied Harold time to rest his exhausted housecarls.' },
        ],
      },
      {
        tag: 'AFTERMATH',
        headline: 'Dover, Winchester & Capital Loop',
        items: [
          { t: 'Dover & Channel Ports', d: 'After Hastings, William seized **Dover’s cliff fort** and Kent ports to lock Normandy supply lines.', l: 'Ensured reinforcements could cross smoothly if English rebels rose.' },
          { t: 'Winchester Treasury', d: 'Secured England’s **royal silver treasury at Winchester** before circling London westward.', l: 'Intimidation forced **Edgar Ætheling’s** submission at **Berkhamsted**.' },
          { t: 'Distance From Stamford', d: 'Battle lay roughly **250 miles south of Stamford Bridge**, draining English strength before dusk.', l: 'Dual-front geography gave Normandy a devastating timing advantage.' },
        ],
      },
    ],
    verdict: {
      headline: 'Location trapped both armies into one unavoidable clash',
      sub: 'Hastings’s lone dry forest road let Harold block London while coastal geography forced William to fight before winter.',
      counter: 'Location shaped where battle occurred — yet human nerve decided who owned the ridge at nightfall.',
    },
    deeper: [
      { t: 'Channel Wind Delay', d: 'William waited roughly six weeks at Dives and St-Valery for southerly winds, keeping his horses fed and disciplined until Harold disbanded the southern fyrd.' },
      { t: 'Southern Fyrd Sent Home', d: 'Because harvest loomed and supplies ran dry on 8 September, Harold dismissed coastal defenders — leaving Pevensey completely unguarded three weeks later.' },
    ],
    blurtPrompts: ['Pevensey & Hastings peninsula', 'Dry London-road bottleneck', 'Dual-front distance & aftermath'],
  },
  {
    num: 2,
    tag: 'CRITERION 2 · FUNCTION',
    headline: 'Function: Defensive Cork vs Decisive Conquest',
    hook: 'How did Harold’s and William’s opposite battlefield aims shape 14 October?',
    pillars: [
      {
        tag: 'HAROLD’S AIM',
        headline: 'Hold Ground & Wait for Reinforcements',
        items: [
          { t: 'Earth-and-Shield Cork', d: 'Harold used Senlac Ridge strictly to **block the road** and hold out until nightfall.', l: 'A draw kept William pinned against the coast while fresh troops marched.' },
          { t: 'Missing Northern Earls', d: 'Depleted ranks fought **without Earls Edwin and Morcar** recovering from northern battles.', l: 'Harold hoped delaying past 14 October would swing numbers back his way.' },
          { t: 'Static Shieldwall Role', d: 'Locked **kite shields shoulder to shoulder** suited exhausting uphill riders over nine hours.', l: 'Worked magnificently until less trained fyrdmen broke rank to chase.' },
        ],
      },
      {
        tag: 'WILLIAM’S AIM',
        headline: 'Break the Line Before Dusk or Winter',
        items: [
          { t: 'Must Win Quickly', d: 'Stranded in hostile territory with dwindling food, **William could not afford a draw**.', l: 'Forced him to attack steep prepared ground rather than wait patiently.' },
          { t: 'Provoke Rapid Battle', d: 'Burning **Sussex villages** pressured proud King Harold to rush straight into Sussex.', l: 'Strategic bait worked — Harold marched without waiting for archers.' },
          { t: 'Eliminate Rival Dynasty', d: 'Killing **Harold and brothers Gyrth and Leofwine** decapitated England’s warrior elite in one day.', l: 'Left surviving earls too divided to coordinate serious resistance.' },
        ],
      },
      {
        tag: 'LONG-TERM ROLE',
        headline: 'From Killing Field to Abbey & Crown',
        items: [
          { t: 'Propaganda Landmark', d: 'Victory proved **God favoured Normandy** against Harold’s allegedly broken 1064 oath.', l: 'Justified seizing English shires across the next twenty years.' },
          { t: 'Battle Abbey Penance', d: 'Founded **Benedictine Battle Abbey** after 1066; tradition places the **high altar** over Harold’s fall.', l: 'Turned slaughter into permanent Norman royal penance on Sussex soil.' },
          { t: 'Pilgrim & Estate Hub', d: 'Abbey held **rich tax-free land** and royal charters exempt from local bishops.', l: 'Cemented Norman Church presence directly over conquest memory.' },
        ],
      },
    ],
    verdict: {
      headline: 'Time favoured Harold — desperation forced Norman innovation',
      sub: 'Harold only needed to hold ground until night; William risked ruin unless combined arms cracked the wall fast.',
      counter: 'Once Harold died late in the day, function flipped instantly — England lost both king and rallying nerve.',
    },
    deeper: [
      { t: 'Brother Gyrth’s Advice', d: 'Chroniclers say Harold’s brother Gyrth urged him to stay in London, scorch Sussex crops, and let Gyrth lead the ridge. Harold refused, insisting on fighting himself.' },
      { t: 'Royal Exemption Charter', d: 'Norman kings later prized Battle Abbey’s liberty: its abbot answered directly to the Crown, turning the former battlefield into an enduring royal monument.' },
    ],
    blurtPrompts: ['Harold’s blocking function', 'William’s win-or-starve aim', 'Abbey penance & Crown role'],
  },
  {
    num: 3,
    tag: 'CRITERION 3 · STRUCTURE & TERRAIN',
    headline: 'Structure: Senlac Ridge, Slopes & Flanking Ground',
    hook: 'How did 750 metres of sandstone ridge blunt heavy cavalry for six hours?',
    pillars: [
      {
        tag: 'THE RIDGE',
        headline: 'Senlac Crest (~275 ft high)',
        items: [
          { t: 'Steep 750-Metre Crest', d: 'Senlac Ridge stretched roughly **750 metres east-west**, rising sharply to **~275 ft above sea level**.', l: 'Steep gradient drained warhorse momentum before contact with shields.' },
          { t: 'Housecarl Shieldwall', d: 'Elite **housecarls** stood packed front-row swinging **two-handed Danish axes** downward at riders.', l: 'Broke lances and horses alike, holding firm for roughly **six hours**.' },
          { t: 'Zero Flanking Charge', d: 'Thick **packed ranks** roughly six to ten deep replaced missing cavalry speed with sheer density.', l: 'Any gap exposed the whole summit — making discipline everything.' },
        ],
      },
      {
        tag: 'FLANKS & REAR',
        headline: 'Boggy Streams & Anderida Weald',
        items: [
          { t: 'Marshy Flanking Valleys', d: '**Boggy streams** hemmed both left and right ends of Harold’s east-west ridge line.', l: 'Prevented Norman horsemen sweeping around to strike Harold from behind.' },
          { t: 'Anderida Weald Rear', d: 'Dense **Anderida Weald woodland** crowded behind Harold’s rear along the narrow escape track.', l: 'Shielded early retreat yet trapped panicked soldiers during dusk flight.' },
          { t: 'Frontal-Only Funnel', d: 'Terrain forced **Norman, Breton, and Franco-Flemish divisions** into exhausting uphill waves.', l: 'Levelled out William’s numerical edge in trained mounted knights.' },
        ],
      },
      {
        tag: 'OPPOSITE HILL',
        headline: 'Telham Hill (~337–360 ft) & Traps',
        items: [
          { t: 'Telham Assembly Ridge', d: 'Higher **Telham Hill (~337–360 ft above sea level)** sat opposite Senlac across a wet valley floor.', l: 'Gave William clear panoramic vision to coordinate three army arms.' },
          { t: 'Exposed Lower Slopes', d: 'Open ground **below Telham Hill** offered zero shield cover once English fyrdmen chased downhill.', l: 'Turned defensive high ground into a fatal trap during feigned retreats.' },
          { t: 'Steep Return Climb', d: 'Tiring English peasants trying to run **back up Senlac’s mud** got cut down from behind.', l: 'Same steep slope that protected them now blocked their escape.' },
        ],
      },
    ],
    verdict: {
      headline: 'Senlac terrain cancelled Norman cavalry for six hours',
      sub: 'Steep slopes, boggy streams, and woods forced brutal frontal waves — until pursuit dragged fyrdmen off the crest.',
      counter: 'Modern historians debate exact ridge slope today because Battle Abbey later levelled the abbey terrace on top.',
    },
    deeper: [
      { t: 'The Malfosse Ditch', d: 'At dusk fleeing English warriors supposedly turned in a steep ravine — the Malfosse (“evil ditch”) — unhorsing pursuing Norman knights in the dark.' },
      { t: 'Abbey Terrace Shift', d: 'Centuries of medieval building slightly flattened Senlac’s crest, so visitors use the ground gradient below the south terrace to judge 1066 climbs.' },
    ],
    blurtPrompts: ['750m ridge & shieldwall', 'Marshy flanks & Weald rear', 'Telham Hill & slope trap'],
  },
  {
    num: 4,
    tag: 'CRITERION 4 · DESIGN',
    headline: 'Design: Fortifications, Weapons & Combined Arms',
    hook: 'How did Norman engineering and military design overcome Anglo-Saxon arms?',
    pillars: [
      {
        tag: 'FORTIFICATIONS',
        headline: 'Pevensey Stone & Hastings Timber',
        items: [
          { t: 'Reused Roman Walls', d: 'William patched **Pevensey’s Roman shore fort**, instantly gaining sturdy **curtain walls** against raids.', l: 'Clever reuse of earlier stone saved days while ships unloaded.' },
          { t: 'Hastings Motte-and-Bailey', d: 'Raised a **pre-cut timber motte-and-bailey fort** at Hastings shown in **Bayeux Scene 45**.', l: 'New portable castle design guarded supplies and terrified local English.' },
          { t: 'Rapid Timber Kit', d: 'Prefabricated wooden beams carried inside **invasion ships** sped assembly straight on landing.', l: 'Foreshadowed 500+ castles securing England across William’s reign.' },
        ],
      },
      {
        tag: 'NORMAN ARMS',
        headline: 'Cavalry, Archers & Combined Waves',
        items: [
          { t: 'Three Coordinated Arms', d: 'William deployed **archers, mailed infantry, and heavy mounted knights** in repeating waves.', l: 'Forced tired defenders to guard against both arrows and lances.' },
          { t: 'Warhorse Shock Value', d: 'Trained **destrier warhorses** let knights strike exposed gaps fast and wheel away swiftly.', l: 'Essential for staging deceptive **feigned retreats** down muddy slopes.' },
          { t: 'High-Angle Archery', d: 'Later volleys fired **high into the air**, plunging down behind raised Anglo-Saxon shields.', l: 'Thinned the crest line while preventing defenders from resting arms.' },
        ],
      },
      {
        tag: 'ENGLISH ARMS',
        headline: 'Housecarls, Danish Axes & Fyrd',
        items: [
          { t: 'Two-Handed Danish Axes', d: 'Elite **housecarls** swung heavy **long-shafted axes** capable of cleaving horse and knight alike.', l: 'Deadly at close range yet forced both hands off the shield.' },
          { t: 'Part-Time Fyrd Mix', d: 'Many **fyrdmen** carried farm tools, spears, or light round shields with little armour.', l: 'Tired quickly after 250-mile march and lacked cavalry or archer support.' },
          { t: 'Zero Battlefield Cavalry', d: 'Anglo-Saxons rode horses **to battle then dismounted**, fighting strictly on foot in rank.', l: 'Could not chase fleeing riders cleanly without fracturing the wall.' },
        ],
      },
    ],
    verdict: {
      headline: 'Combined arms and castles proved more flexible than infantry alone',
      sub: 'Norman forts provoked the battle and coordinated archers, knights, and feigned retreats finally opened the ridge.',
      counter: 'Housecarls were never outdated — their axes smashed frontal charges until stamina and fyrd discipline cracked.',
    },
    deeper: [
      { t: 'Crossbows at Hastings?', d: 'Early Norman chroniclers such as William of Poitiers mention crossbowmen alongside archers, though Bayeux stitchers show simple self-bows along the bottom border.' },
      { t: 'Why Missing English Archers?', d: 'Harold marched south so fast from Stamford Bridge that many shire archers and light infantry lagged behind in London and never reached Senlac on time.' },
    ],
    blurtPrompts: ['Pevensey & timber fort kit', 'Norman combined arms', 'Danish axes & fyrd limits'],
  },
  {
    num: 5,
    tag: 'CRITERION 5 · KEY PEOPLE',
    headline: 'Key People: Command, Nerve & Missing Earls',
    hook: 'Why did individual choices turn a stalemate into total conquest?',
    pillars: [
      {
        tag: 'NORMAN LEADERS',
        headline: 'Duke William, Odo & Eustace',
        items: [
          { t: 'Duke William’s Helmet Rally', d: 'When **Breton cavalry** fled amid death rumours, William **lifted his nasal helmet** to prove he lived.', l: 'Saved his army from collapse and inspired calculated feigned retreats.' },
          { t: 'Bishop Odo of Bayeux', d: 'William’s half-brother rode with a **club (baculum)** rallying wavering horsemen — Bayeux **Scene 55**.', l: 'Blended Church blessing with battlefield control during crisis.' },
          { t: 'Eustace & Allies', d: '**Count Eustace of Boulogne** and Breton/Flemish lords led multi-regional wings under William.', l: 'Showed William’s political skill uniting ambitious mercenaries for loot.' },
        ],
      },
      {
        tag: 'ENGLISH LEADERS',
        headline: 'King Harold II & Loyal Brothers',
        items: [
          { t: 'Harold’s Forced March', d: 'Crushed **Hardrada on 25 Sept** (~190 miles north), then raced **~250 miles south** in under two weeks.', l: 'Courageous speed left men exhausted and short of fresh reserves.' },
          { t: 'Gyrth & Leofwine Fall', d: 'Harold’s loyal **brothers fought beside the dragon banner**, both dying defending Senlac’s crest.', l: 'Total dynastic loss shattered English capacity to rally next day.' },
          { t: 'Death of King Harold', d: 'Killed late afternoon (**Harold Rex Interfectus Est** — arrow debate persists in chronicles).', l: 'Once the king fell, surviving fyrd resistance disintegrated into flight.' },
        ],
      },
      {
        tag: 'ABSENTEES',
        headline: 'Hardrada, Edwin, Morcar & Edgar',
        items: [
          { t: 'Harald Hardrada (25 Sept)', d: 'Viking king killed at **Stamford Bridge**, yet battered northern English defenders badly.', l: 'Dual invasion drained England’s best army weeks before Sussex.' },
          { t: 'Earls Edwin & Morcar', d: 'Young northern earls **did not fight at Hastings**, recovering after **Fulford & Stamford Bridge**.', l: 'Deprived Harold of thousands of fresh soldiers on 14 October.' },
          { t: 'Edgar Ætheling', d: 'Edward’s young nephew was briefly named king after dusk — yet **submitted at Berkhamsted**.', l: 'Lack of decisive native leader cleared William’s path to Westminster.' },
        ],
      },
    ],
    verdict: {
      headline: 'William’s calm nerve outperformed Harold’s rushed gamble',
      sub: 'Lifting his helmet halted panic and unlocked feigned retreats, while Harold died exhausted without Edwin and Morcar.',
      counter: 'Harold’s speed beat Hardrada brilliantly — fighting two rival claimants in 19 days stretched any king to breaking.',
    },
    deeper: [
      { t: 'Arrow-in-the-Eye Debate', d: 'Bayeux Scene 57 shows both a figure pulling an arrow from his eye and a warrior cut down by a mounted sword. Historians still debate which figure is King Harold.' },
      { t: 'William’s Three Horses', d: 'Chronicler William of Poitiers notes three horses were killed beneath Duke William during the fighting, showing his personal front-line bravery and risk.' },
    ],
    blurtPrompts: ['William, Odo & Eustace', 'Harold’s march & brothers', 'Hardrada, Edwin, Morcar & Edgar'],
  },
  {
    num: 6,
    tag: 'CRITERION 6 · CULTURE & VALUES',
    headline: 'Culture, Values, Chivalric Gear & Battle Abbey',
    hook: 'How did religion, warfare fashions, and propaganda frame 1066?',
    pillars: [
      {
        tag: 'HOLY CRUSADE',
        headline: 'Papal Banner & Broken Oath',
        items: [
          { t: 'Pope Alexander II’s Banner', d: 'William sailed beneath a **consecrated papal banner**, casting conquest as a **moral crusade**.', l: 'Boosted Norman morale and pressured European kings not to interfere.' },
          { t: 'Harold’s Alleged 1064 Oath', d: 'Normans claimed Harold **swore on holy relics** to support William’s claim, making him an oath-breaker.', l: 'Legitimised invasion as punishment for perjury in Christian eyes.' },
          { t: 'Halley’s Comet Omen (1066)', d: 'Appeared **April 1066** — stitched into Bayeux Scene 32 as warning of **doomed royal pride**.', l: 'Showed how deeply ordinary medieval people read skies as God’s sign.' },
        ],
      },
      {
        tag: 'GEAR FASHIONS',
        headline: 'Chivalric Warfare & Bayeux Craft',
        items: [
          { t: 'Conical Nasal Helmets', d: 'Steel **conical helmets with nose-guards** plus long **chainmail hauberks** defined knightly fashion.', l: 'Offered strong face/torso protection while requiring William to lift his.' },
          { t: 'Teardrop Kite Shields', d: 'Both Normans and housecarls carried **curved kite shields** protecting knees down to shoulders.', l: 'New continental military style designed for mounted lance combat.' },
          { t: 'Bayeux Tapestry (c. 1070s)', d: 'Commissioned by **Bishop Odo**; English embroiderers stitched a **70-metre victory narrative**.', l: 'Key source — yet heavily shaped by Norman patron bias.' },
        ],
      },
      {
        tag: 'MONASTIC LEGACY',
        headline: 'Battle Abbey & Romanesque Stamp',
        items: [
          { t: 'High Altar Tradition', d: 'Contemporary tradition and the ***Battle Abbey Chronicle*** place the **high altar** where Harold fell.', l: 'Always qualify this placement in essays rather than stating it blindly.' },
          { t: 'Royal Penance Duty', d: 'Pope’s penance ordered **prayers for the slain** after 1066, founding Benedictine **Battle Abbey**.', l: 'Blended bloodshed with forgiveness, stamping God’s seal onto Sussex.' },
          { t: 'Romanesque Stone Shift', d: 'Rebuilt Anglo-Saxon timber churches in **pale continental Romanesque stone** across England.', l: 'Battle Abbey launched a cultural overhaul of English Church buildings.' },
        ],
      },
    ],
    verdict: {
      headline: 'Religion turned battlefield slaughter into divine legitimacy',
      sub: 'Papal blessing, Bayeux embroidery, and Battle Abbey framed conquest as God’s rightful verdict over oath-breaking.',
      counter: 'Modern readers treat the Bayeux story carefully because Odo funded it to glorify Normandy, not flatter Harold.',
    },
    deeper: [
      { t: 'Qualifying Battle Abbey’s Altar', d: 'Modern archaeologists note the abbey’s founding chronicle (written c. 1170s) helped secure royal tax privileges — always attribute the high-altar claim to tradition and the Chronicle.' },
      { t: 'English Embroiderers’ Art', d: 'Though commissioned by Norman Bishop Odo, the stitchwork style strongly points to skilled Anglo-Saxon needlewomen working inside Kent — blending conquered craft with victor messaging.' },
    ],
    blurtPrompts: ['Papal banner, oath & comet', 'Nasal helmets, hauberks & Bayeux', 'Battle Abbey Chronicle & stone'],
  },
  {
    num: 7,
    tag: 'CRITERION 7 · WIDER EVENTS',
    headline: 'Wider Norman Conquest & Long-Term Impact',
    hook: 'How did 14 October reshape government, land, castles, and Church?',
    pillars: [
      {
        tag: 'IMMEDIATE',
        headline: 'Submission & Westminster Coronation',
        items: [
          { t: 'Dover, Canterbury & South-East', d: 'After Hastings, William marched **coastal intimidation loops** burning Kent and Sussex farms.', l: 'Broke resistance psychologically without fighting a second big battle.' },
          { t: 'Berkhamsted Surrender', d: '**Edgar Ætheling**, Archbishop Stigand, Edwin, and Morcar **submitted at Berkhamsted**.', l: 'Divided survivors surrendered London peacefully before Christmas.' },
          { t: 'Westminster (25 Dec 1066)', d: 'Crowned **King William I** on **Christmas Day 1066** — guards panicked, torching nearby houses.', l: 'Formal anointing turned battlefield victor into lawful monarch.' },
        ],
      },
      {
        tag: 'CONTROL',
        headline: 'Castles, Revolts & Harrying (1067–75)',
        items: [
          { t: 'Motte-and-Bailey Wave', d: 'Hastings’s timber kit launched **500+ castles** controlling towns, river crossings, and shires.', l: 'Locked Norman garrisons safely across hostile conquered land.' },
          { t: 'Harrying of the North (1069–70)', d: 'Crushed rebellions by **destroying crops, livestock, and villages** across Yorkshire.', l: 'Brutal lesson preventing another English army ever matching Senlac.' },
          { t: 'Domesday Survey (1085–86)', d: 'Mapped **virtually all English landholding**, sealing elite transfer from Saxons to Normans.', l: 'By 1086 under **5% of land** remained in Anglo-Saxon lord hands.' },
        ],
      },
      {
        tag: 'TRANSFORMATION',
        headline: 'Feudal Society & Church Reform',
        items: [
          { t: 'Feudal Pyramid Built', d: 'Land flowed **king → tenants-in-chief → knights → peasants** in exchange for knight service.', l: 'Bound conquest elite tightly to Crown defence against future threats.' },
          { t: 'Lanfranc’s Church Reforms', d: 'Replaced Saxon bishops (e.g. Stigand) with Normans, enforcing **celibacy, synods & Church courts**.', l: 'Completed conquest culturally from village parishes up to cathedrals.' },
          { t: 'Language & Legal Shift', d: '**Norman French** ruled courts alongside **Latin** records and harsh **Forest laws / murdrum fine**.', l: 'Echoes of 14 October shaped English society for centuries.' },
        ],
      },
    ],
    verdict: {
      headline: 'One afternoon opened 20 years of total structural conquest',
      sub: 'Killing Harold and his elite fractured native leadership, letting castles, feudalism, Domesday, and Lanfranc remake England.',
      counter: 'Hastings alone did not conquer England — bitter revolts from 1067–71 forced William into Harrying and castles.',
    },
    deeper: [
      { t: 'Why Revolts Failed (1068–71)', d: 'Rebels like Hereward at Ely and northern earls lacked one single king, united timing, or reliable foreign armies after Hastings wiped out the House of Godwin.' },
      { t: 'Battle Abbey Consecration (c. 1094)', d: 'Completed under William II (William Rufus), the abbey permanently anchored conquest memory even after the Conqueror’s own death in 1087.' },
    ],
    blurtPrompts: ['Dover to Westminster 1066', 'Castles, Harrying & Domesday', 'Feudalism, Lanfranc & laws'],
  },
];

export const HASTINGS_2027_PHASES = [
  {
    num: 1,
    title: 'Phase 1: Approach & Landing',
    dates: '25 September – 13 October 1066',
    mapSvgPath: '/images/aqa_norman_england/hastings_phase1_landing_march.svg',
    summary:
      'After racing ~190 miles north to crush Harald Hardrada at Stamford Bridge (25 Sept), Harold hurried ~250 miles south to block William — who had landed unopposed at Pevensey (28 Sept) — along Senlac Ridge’s narrow London track.',
    hotspots: [
      {
        label: '1. Pevensey Roman Walls & Hastings Fort (28 Sept)',
        note: 'William patched Pevensey’s Roman walls and raised a pre-cut timber motte-and-bailey fort at Hastings, securing supply ships from Normandy while ravaging Sussex to force Harold south.',
        hint: 'Why did immediate coastal fortification protect Normandy’s lifeline and bait Harold south?',
      },
      {
        label: '2. Stamford Bridge Forced March (25 Sept)',
        note: 'Harold marched ~190 miles north to crush Harald Hardrada on 25 September, then raced ~250 miles south in under two weeks — arriving exhausted without northern Earls Edwin and Morcar.',
        hint: 'How did ~190 mi north + ~250 mi south leave Harold tired & missing Earls Edwin and Morcar?',
      },
      {
        label: '3. Senlac Ridge Road Bottleneck (13 Oct)',
        note: 'Senlac Ridge sat astride the sole dry London road through dense Anderida Weald woodland, forcing William to attack uphill rather than march around Harold’s flank.',
        hint: 'Why did blocking the sole dry forest road force William into an uphill fight?',
      },
    ],
    bigQuestion: 'In one sentence: how did pre-battle geography handicap Harold before dawn on 14 October?',
  },
  {
    num: 2,
    title: 'Phase 2: Shieldwall & Ridge',
    dates: '14 October 1066, c. 09:00–14:00',
    mapSvgPath: '/images/aqa_norman_england/hastings_phase2_senlac_shieldwall.svg',
    mapCaption:
      'HistoryStep Battlefield Plan & Senlac Ridge Elevation Profile.',
    summary:
      'Locked shield-to-shield along Senlac’s ~275 ft crest above boggy stream valleys, Harold’s housecarls blunted uphill Norman charges for ~6 hours — until Breton panic sparked William’s decisive helmet rally.',
    hotspots: [
      {
        label: '1. Senlac Ridge Crest (~275 ft high)',
        note: 'Harold’s housecarls locked shields across ~750 metres of steep sandstone crest (~275 ft above sea level), swinging two-handed Danish axes downward to break heavy cavalry momentum for six hours.',
        hint: 'How did 750m of steep sandstone crest and Danish axes cancel heavy cavalry speed?',
      },
      {
        label: '2. Marshy Flanking Streams & Weald Rear',
        note: 'Boggy stream valleys protected both flanks from cavalry encirclement, forcing frontal Norman waves — yet thick rear woods and wet ground later trapped fleeing English troops.',
        hint: 'Why did boggy valleys funnel William into frontal waves — yet block English retreat later?',
      },
      {
        label: '3. Breton Left-Flank Break & Helmet Rally',
        note: 'When Breton horsemen panicked amid rumours William was dead, English fyrdmen broke rank to chase downhill — William lifted his nasal helmet to rally his men and turn pursuit into a trap.',
        hint: 'How did William lifting his nasal helmet inspire deliberate afternoon feigned retreats?',
      },
    ],
    bigQuestion: 'In one sentence: why was Phase 2 nearly a triumph for Anglo-Saxon infantry tactics?',
  },
  {
    num: 3,
    title: 'Phase 3: Feigned Retreats & Victory',
    dates: '14 October – 25 December 1066',
    mapSvgPath: '/images/aqa_norman_england/hastings_phase3_feigned_retreat_victory.svg',
    summary:
      'Repeated feigned retreats from Telham Hill paired with high-angle archery thinned Harold’s line until knights breached the crest and Harold fell. William then looped through Dover, Winchester, and Berkhamsted to Westminster Abbey.',
    hotspots: [
      {
        label: '1. Feigned Retreats & High-Angle Archery',
        note: 'Calculated Norman cavalry retreats lured raw fyrdmen off the crest onto open Telham-facing slopes, while plunging arrow volleys thinned the shieldwall until horsemen broke the summit.',
        hint: 'Why did raw fyrdmen chasing downhill down the Telham-facing slope shatter shieldwall density?',
      },
      {
        label: '2. Harold’s Fall & Battle Abbey High Altar',
        note: 'King Harold and his brothers Gyrth and Leofwine fell late afternoon, ending organised resistance. Later Battle Abbey Chronicle tradition places the abbey’s high altar where Harold died.',
        hint: 'Qualify the high-altar claim using contemporary tradition & the Battle Abbey Chronicle!',
      },
      {
        label: '3. Dover, Winchester & Berkhamsted Loop',
        note: 'With England’s king and elite lost in one afternoon, William took Dover and Winchester, ringed London until nobles submitted at Berkhamsted, and was crowned on 25 December 1066.',
        hint: 'Why did losing England’s king and elite in one afternoon open Westminster on 25 Dec?',
      },
    ],
    bigQuestion: 'In one sentence: how did combined arms turn defensive high ground into conquest legitimacy?',
  },
];

export const HASTINGS_2027_GALLERY = [
  {
    path: '/images/aqa_norman_england/l01_bayeux_harold_coronation.jpg',
    title: 'Harold’s Coronation (Scene 30)',
    caption: 'Bayeux Tapestry (c. 1070s). Shows Stigand beside crowned Harold — framing contested 1066 legitimacy.',
    size: 'normal',
  },
  {
    path: '/images/aqa_norman_england/ki_harald_hardrada.jpg',
    title: 'Stamford Bridge (25 Sept)',
    caption: 'Peter Nicolai Arbo (1870). Illustrates the Viking threat that exhausted Harold before racing south.',
    size: 'normal',
  },
  {
    path: '/images/aqa_norman_england/l02_bayeux_norman_fleet.jpg',
    title: 'Landing at Pevensey (Scene 38)',
    caption: 'Bayeux Tapestry (c. 1070s). Norman warhorses & ships crossing unopposed (“AD PEVENE[S]”).',
    size: 'normal',
  },
  {
    path: '/images/aqa_norman_england/l02_bayeux_hastings_motte.jpg',
    title: 'Hastings Fort (Scene 45)',
    caption: 'Bayeux Tapestry (c. 1070s). Norman troops raising the timber motte-and-bailey castle at Hastings.',
    size: 'normal',
  },
  {
    path: '/images/aqa_norman_england/l02_bayeux_william_unmasks.jpg',
    title: 'William’s Helmet Rally (Scene 55)',
    caption: 'Bayeux Tapestry (c. 1070s). Duke William lifting his nasal helmet to stop Breton cavalry panic.',
    size: 'normal',
  },
  {
    path: '/images/aqa_norman_england/l02_bayeux_harold_death.jpg',
    title: 'Harold’s Fall (Scene 57)',
    caption: 'Bayeux Tapestry (c. 1070s). “Harold Rex Interfectus Est” — collapse of English resistance at dusk.',
    size: 'normal',
  },
  {
    path: '/images/aqa_norman_england/he_2027_battle_abbey_pd.jpg',
    title: 'Battle Abbey Ruins (1865)',
    caption: '1865 engraving of later Victorian Abbot’s Hall over Battle Abbey ruins. Tradition & the Battle Abbey Chronicle place the high altar over Harold’s fall.',
    size: 'wide-span',
  },
];

export const HASTINGS_2027_LINKER = [
  ['Steep 750m ridge crest (~275 ft high) with marshy flanks', 'Forced Normans into frontal uphill charges where housecarls negated cavalry speed.'],
  ['Dense Anderida Weald woodland behind the Saxon line', 'Blocked William’s inland march yet hindered orderly English retreat once broken.'],
  ['Ruined Roman walls of Pevensey & Hastings timber fort', 'Secured Normandy’s supply line and provoked Harold into fighting early.'],
  ['Battle Abbey high altar (tradition / Chronicle)', 'Stamped papal penance and permanent Norman religious legitimacy onto Sussex soil.'],
  ['Open lower slopes facing higher Telham Hill (~337–360 ft)', 'Let feigned retreats lure raw fyrdmen off high ground into circling horsemen.'],
  ['Panoramic vantage point on Telham Hill opposite Senlac', 'Enabled William to coordinate archers, infantry, and knights for nine hours.'],
];

export const HASTINGS_2027_WHOS_WHO = [
  { name: 'Duke William of Normandy', role: 'Norman Claimant & King', era: 'Normandy', detail: 'Lifted nasal helmet to halt Breton panic; combined archers, infantry, cavalry & feigned retreats.', link: 'Calm command cracked 6-hour deadlock.' },
  { name: 'King Harold II Godwinson', role: 'Anglo-Saxon King', era: 'England', detail: 'Beat Hardrada at Stamford Bridge then rushed ~250 miles south to Senlac Ridge; fell at dusk.', link: 'Brave speed stretched men too thin.' },
  { name: 'Harald Hardrada', role: 'King of Norway', era: 'Norway', detail: 'Invaded northern England; killed 25 Sept 1066 at Stamford Bridge fighting Harold’s army.', link: 'Dual-front invasion weakened England.' },
  { name: 'Bishop Odo of Bayeux', role: 'William’s Half-Brother', era: 'Normandy', detail: 'Rallied troops on the field & later funded Bayeux embroidery glorifying Norman victory.', link: 'Linked Church blessing & propaganda.' },
  { name: 'Eustace of Boulogne', role: 'Continental Ally', era: 'Allies', detail: 'Fought beside William leading Franco-Flemish riders; noted in rallying late afternoon.', link: 'Reflects William’s mercenary coalition.' },
  { name: 'Earls Gyrth & Leofwine', role: 'Harold’s Younger Brothers', era: 'England', detail: 'Loyal earls who fought beside the dragon standard and died defending Senlac Ridge.', link: 'Total loss of House of Godwin leaders.' },
  { name: 'Earls Edwin & Morcar', role: 'Northern English Earls', era: 'England', detail: 'Absentees recovering from Fulford/Stamford Bridge; later submitted at Berkhamsted.', link: 'Fresh troops missing on 14 October.' },
  { name: 'Pope Alexander II', role: 'Head of Catholic Church', era: 'Papacy', detail: 'Sent consecrated banner blessing William’s claim over Harold’s alleged broken oath.', link: 'Turned invasion into moral crusade.' },
  { name: 'Edgar Ætheling', role: 'Saxon Royal Claimant', era: 'England', detail: 'Teenage nephew of Edward briefly chosen after dusk; surrendered at Berkhamsted.', link: 'Division cleared path to Westminster.' },
  { name: 'Archbishop Stigand', role: 'Archbishop of Canterbury', era: 'England', detail: 'Criticised by Rome for pluralism; depicted beside Harold (Scene 30), submitted in Dec.', link: 'Triggered Lanfranc’s Church reforms.' },
];

export const HASTINGS_2027_DATES = [
  ['5 Jan 1066', 'Edward the Confessor dies childless'],
  ['Apr 1066', 'Halley’s Comet seen as royal omen'],
  ['8 Sept 1066', 'Harold dismisses southern coastal fyrd'],
  ['20 Sept 1066', 'Hardrada beats Edwin & Morcar (Fulford)'],
  ['25 Sept 1066', 'Harold crushes Hardrada (Stamford Bridge)'],
  ['28 Sept 1066', 'William lands unopposed at Pevensey'],
  ['13 Oct 1066', 'Harold deploys atop Senlac Ridge'],
  ['14 Oct 1066', '9-hour Battle of Hastings; Harold falls'],
  ['Dec 1066', 'Edgar Ætheling submits at Berkhamsted'],
  ['25 Dec 1066', 'William crowned at Westminster Abbey'],
  ['1069–70', 'Harrying of the North crushes revolts'],
  ['c. 1094', 'Battle Abbey consecrated under Rufus'],
];

export const HASTINGS_2027_MYTHS = [
  ['“William fought Hastings strictly for land.”', 'He also fought under Pope Alexander II’s consecrated banner claiming divine punishment for Harold’s broken oath.'],
  ['“Norman cavalry smashed the shieldwall straight away.”', 'False! Senlac’s steep crest and housecarl axes blunted cavalry momentum for roughly six hours before feigned retreats.'],
  ['“We know for certain Harold took an arrow in the eye.”', 'Chroniclers disagree and Bayeux Scene 57 shows both an arrow figure and a swordsman — treat exact death detail carefully.'],
  ['“Battle Abbey’s altar spot is proven archaeology.”', 'No! Always qualify it as contemporary tradition and the later Battle Abbey Chronicle rather than indisputable fact.'],
];

export const HASTINGS_2027_UPGRADES = [
  ['“King Harold put his housecarls in a shieldwall at the top of steep Senlac Hill.”', 'Blocking the narrow 750-metre London track on Senlac Ridge beside boggy streams turned topography into a tactical fortress, nullifying Norman cavalry speed for nearly six hours.'],
  ['“Before Hastings, King Harold fought Vikings up north at Stamford Bridge.”', 'Racing roughly 250 miles south straight after Stamford Bridge left Harold’s housecarls exhausted and starved of northern levies, helping explain why raw fyrdmen broke rank late in the day.'],
  ['“Duke William ordered fake retreats so the English ran down the hill.”', 'Converting earlier Breton panic into disciplined feigned retreats paired with high-angle archery proved William’s superior combined-arms command finally overcame Senlac’s steep defensive gradient.'],
  ['“Years later William built a big abbey right on the battlefield.”', 'Placing Battle Abbey’s high altar on the ridge spot tradition and the Battle Abbey Chronicle identify with Harold’s fall fused bloodshed with papal penance and Norman religious propaganda.'],
];

export const HASTINGS_2027_TRAP_COMPARE = {
  focus: '‘The main reason William of Normandy won the Battle of Hastings was his superior tactics and leadership.’ How far does a study of the Battle of Hastings support this statement?',
  l2Title: 'The Tour-Guide Trap (Level 2 · 6/16)',
  l2Text:
    'At the Battle of Hastings on 14 October 1066, Harold’s army stood at the top of Senlac Hill in a shieldwall with marshy ground on the sides and forest behind. First William’s archers shot arrows uphill, then his infantry and cavalry charged. When the Bretons ran away, William took off his helmet to show he was alive. Later he used feigned retreats and Harold was killed near dusk.',
  l2Why:
    'Capped in Level 2: merely retells the battle story from dawn to dusk without analysing how slope, leadership, combined arms, and exhaustion interacted.',
  l4Title: 'Level 4 Analytical Upgrade (15–16/16)',
  l4Text:
    'William’s personal leadership and combined-arms tactics were decisive because Senlac Ridge’s steep slope (~275 ft above sea level) and boggy flanking valleys initially negated Norman cavalry speed for six hours. Only by lifting his helmet to rally shaken Breton troops and turning that rally into disciplined feigned retreats paired with high-angle archery did William lure inexperienced fyrdmen off the crest. Yet leadership operated alongside critical English handicaps: Harold’s forced march from Stamford Bridge left his housecarls depleted and missing northern levies, while William’s fortified base at Pevensey forced Harold into battle prematurely.',
  l4Why:
    'Hits Level 4: ties physical battlefield terrain directly to Norman tactical command, Anglo-Saxon strategic exhaustion, and weighed judgement.',
};

// =========================================================================
// 60 PIP-FREE OPEN-ENDED QUIZ QUESTIONS (6 × 10) — 100% UNIQUE, <= 16w KEY
// =========================================================================
export const HASTINGS_2027_QUIZ_SECTIONS = [
  {
    title: 'Set 1: Location, March & Landing',
    subtitle: 'Criterion 1 — Stamford Bridge, Pevensey & the London bottleneck',
    badge: 'SET 1',
    questions: [
      { q: 'From which Norman port did Duke William’s fleet sail at the end of September?', a: '<b>St-Valery-sur-Somme</b> across the Channel.', era: 'C1' },
      { q: 'Inside which earlier fortification did William land unopposed on 28 September?', a: 'Ruined Roman walls of <b>Pevensey</b>.', era: 'C1' },
      { q: 'Which northern battle did Harold win in Yorkshire before turning south?', a: 'The Battle of <b>Stamford Bridge</b>.', era: 'C1' },
      { q: 'Which Norwegian king did Harold defeat in Yorkshire before Hastings?', a: '<b>Harald Hardrada</b> on 25 September.', era: 'C1' },
      { q: 'Roughly how far did Harold march north from London to fight Hardrada?', a: 'About <b>190 miles</b> northwards.', era: 'C1' },
      { q: 'Roughly how far did Harold race south from Yorkshire to Senlac Ridge?', a: 'About <b>250 miles</b> in under two weeks.', era: 'C1' },
      { q: 'Why did Harold fight Hastings without fresh northern earls?', a: '<b>Edwin and Morcar</b> lagged after Fulford and Stamford.', era: 'C1' },
      { q: 'Which dense woodland ringed the northern side of Hastings peninsula?', a: 'The thick <b>Anderida Weald</b> forest.', era: 'C1' },
      { q: 'Why did Harold halt specifically along Senlac’s narrow dry track?', a: 'To block the sole road towards <b>London</b>.', era: 'C1' },
      { q: 'On what date did Harold disband his southern coastal fyrd?', a: 'On <b>8 September</b> as harvest loomed.', era: 'C1' },
    ],
  },
  {
    title: 'Set 2: Function & Competing Aims',
    subtitle: 'Criterion 2 — Blocking the road vs winning quickly before winter',
    badge: 'SET 2',
    questions: [
      { q: 'What simple outcome did King Harold need atop Senlac Ridge to win?', a: 'Hold the ridge until <b>dusk and reinforcements</b>.', era: 'C2' },
      { q: 'Why could Duke William not settle for a stalemate on 14 October?', a: 'Hostile country and <b>dwindling coastal supplies</b>.', era: 'C2' },
      { q: 'How did William bait Harold into rushing south to Sussex immediately?', a: 'By <b>burning Harold’s local estates</b> near Hastings.', era: 'C2' },
      { q: 'Why was Harold’s ridge formation called a defensive cork?', a: 'It sealed the exit <b>blocking the capital</b>.', era: 'C2' },
      { q: 'What religious building did William vow to raise on the battlefield for penance?', a: 'A <b>Benedictine abbey</b> dedicated to the slain.', era: 'C2' },
      { q: 'Whose 1064 oath claim gave William moral justification for conquest?', a: 'Harold’s alleged <b>broken oath on relics</b>.', era: 'C2' },
      { q: 'Which two brothers fought and died beside Harold’s dragon banner?', a: 'Earls <b>Gyrth and Leofwine</b> Godwinson.', era: 'C2' },
      { q: 'What date was the Battle of Hastings fought?', a: '<b>14 October 1066</b>, lasting roughly nine hours.', era: 'C2' },
      { q: 'Approximately how long did Harold’s shieldwall hold unbroken uphill attacks?', a: 'For roughly <b>six straight hours</b>.', era: 'C2' },
      { q: 'Which special exemption later elevated the conquest monastery above local bishops?', a: 'It answered directly to the <b>English Crown</b>.', era: 'C2' },
    ],
  },
  {
    title: 'Set 3: Structure, Terrain & Senlac Ridge',
    subtitle: 'Criterion 3 — Crest height, marshy flanks, Anderida Weald & Telham Hill',
    badge: 'SET 3',
    questions: [
      { q: 'Roughly how long was the sandstone ridge crest at Senlac?', a: 'About <b>750 metres</b> running east-west.', era: 'C3' },
      { q: 'Roughly how high above sea level stood Senlac Ridge?', a: 'Around <b>275 feet</b> high, overlooking boggy valleys.', era: 'C3' },
      { q: 'Name the higher hill standing directly opposite Senlac Ridge.', a: '<b>Telham Hill</b> (around 337–360 feet).', era: 'C3' },
      { q: 'What wet natural features blocked Norman cavalry sweeping round Harold’s flanks?', a: '<b>Marshy stream valleys</b> on both sides.', era: 'C3' },
      { q: 'How did woodland behind Harold’s rear affect retreating English troops at dusk?', a: 'It <b>trapped fleeing soldiers</b> in darkness.', era: 'C3' },
      { q: 'What defensive tactic stood shoulder to shoulder along Senlac’s crest?', a: 'An interlocked <b>shield-to-shield line</b>.', era: 'C3' },
      { q: 'Which elite professional soldiers anchored the centre of Harold’s wall?', a: 'King Harold’s trained <b>housecarls</b>.', era: 'C3' },
      { q: 'Which part-time militia filled the weaker flanks of Harold’s line?', a: 'Less disciplined local <b>fyrd soldiers</b>.', era: 'C3' },
      { q: 'Which three regional divisions fought inside William’s attacking army?', a: '<b>Norman, Breton, and Franco-Flemish</b> troops.', era: 'C3' },
      { q: 'Why did the opposite southern hill help Duke William coordinate his army?', a: 'It offered a clear <b>panoramic battle view</b>.', era: 'C3' },
    ],
  },
  {
    title: 'Set 4: Design, Fortifications & Warfare',
    subtitle: 'Criterion 4 — Hastings motte, Danish axes, cavalry & feigned retreats',
    badge: 'SET 4',
    questions: [
      { q: 'What type of timber castle did William raise at Hastings after landing?', a: 'A pre-cut <b>motte-and-bailey</b> fort.', era: 'C4' },
      { q: 'Which devastating two-handed weapon did housecarls swing downward from Senlac?', a: 'Heavy <b>Danish axes</b> cutting horses and mail.', era: 'C4' },
      { q: 'How did Anglo-Saxon housecarls use horses during the 1066 campaign?', a: 'Rode to battle, then <b>dismounted to fight</b>.', era: 'C4' },
      { q: 'Which three military arms did Duke William coordinate together?', a: '<b>Archers, infantry, and heavy cavalry</b>.', era: 'C4' },
      { q: 'Which tricky cavalry manoeuvre drew fyrdmen down Senlac’s muddy slope?', a: 'Deliberate Norman <b>feigned retreats</b>.', era: 'C4' },
      { q: 'How did Norman archers overcome raised English kite shields late afternoon?', a: 'Fired <b>high-angle volleys</b> plunging downward.', era: 'C4' },
      { q: 'Which curved wooden shield protected warriors from shoulder to knee?', a: 'The teardrop <b>kite shield</b>.', era: 'C4' },
      { q: 'What long ring-mail shirt protected wealthy knights and housecarls?', a: 'A heavy <b>chainmail hauberk</b>.', era: 'C4' },
      { q: 'What distinctive metal piece extended downward across Norman conical helmets?', a: 'A steel nose-guard on a <b>nasal helmet</b>.', era: 'C4' },
      { q: 'Why did fyrd pursuit down towards Telham turn fatal for defenders?', a: '<b>Horsemen wheeled back</b> on exposed flat ground.', era: 'C4' },
    ],
  },
  {
    title: 'Set 5: Key People & Culture / Legacy',
    subtitle: 'Criteria 5 & 6 — Helmet rally, papal banner, Bayeux & Battle Abbey',
    badge: 'SET 5',
    questions: [
      { q: 'Which cavalry wing panicked early afternoon sparking rumours William died?', a: 'The <b>Breton left flank</b> recoiling downhill.', era: 'C5' },
      { q: 'What instant gesture stopped Breton panic during the afternoon crisis?', a: 'William <b>lifted his nasal helmet</b> to show life.', era: 'C5' },
      { q: 'Which warrior half-brother of William rallied knights carrying a club?', a: '<b>Bishop Odo of Bayeux</b>.', era: 'C5' },
      { q: 'Which Pope blessed William’s invasion with a consecrated banner?', a: '<b>Pope Alexander II</b> backing the crusade.', era: 'C6' },
      { q: 'Which sky omen in April 1066 warned medieval readers of upheaval?', a: '<b>Halley’s Comet</b> stitched into Bayeux.', era: 'C6' },
      { q: 'Roughly how long is the embroidered Bayeux Tapestry narrative cloth?', a: 'About <b>70 metres long</b> on linen.', era: 'C6' },
      { q: 'What Latin words mark the English king’s fall at Bayeux’s finale?', a: '<b>Harold Rex Interfectus Est</b>.', era: 'C6' },
      { q: 'Which two sources link the abbey’s high altar to Harold’s death spot?', a: 'Tradition and the <b>Battle Abbey Chronicle</b>.', era: 'C6' },
      { q: 'Which architectural style arrived with Norman stone churches and abbeys?', a: 'Pale continental <b>Romanesque</b> architecture.', era: 'C6' },
      { q: 'Why must historians treat the Bayeux embroidery with caution?', a: 'Funded by <b>Odo</b> to glorify Norman victory.', era: 'C6' },
    ],
  },
  {
    title: 'Set 6: Aftermath & Mixed Challenge',
    subtitle: 'Criterion 7 & synoptic links across c1066–c1100',
    badge: 'MIXED',
    questions: [
      { q: 'Which Channel cliff fort did William capture straight after Hastings?', a: '<b>Dover</b>, locking Normandy supply lines.', era: 'C7' },
      { q: 'Which city surrendered England’s royal silver treasury to William?', a: '<b>Winchester</b>, the ancient Saxon capital.', era: 'C7' },
      { q: 'Where did Edgar Ætheling and surviving earls formally submit in December?', a: 'Submitted at <b>Berkhamsted</b> outside London.', era: 'C7' },
      { q: 'Where and when was William crowned King of England?', a: '<b>Westminster Abbey</b> on 25 December 1066.', era: 'C7' },
      { q: 'Roughly how many Norman castles rose after Hastings to hold England?', a: 'Over <b>500 motte-and-bailey castles</b>.', era: 'C7' },
      { q: 'Which brutal 1069–70 campaign crushed northern rebellion across Yorkshire?', a: 'The <b>Harrying of the North</b>.', era: 'C7' },
      { q: 'Which 1085–86 royal survey mapped English landholding after conquest?', a: 'The <b>Domesday Book</b>.', era: 'C7' },
      { q: 'By 1086, roughly what share of English land remained Anglo-Saxon?', a: '<b>Under 5%</b> remained in Saxon hands.', era: 'C7' },
      { q: 'Which Norman Archbishop replaced Stigand to reform English monasteries?', a: '<b>Archbishop Lanfranc</b> enforcing synods and celibacy.', era: 'C7' },
      { q: 'In what approximate year was William’s penance monastery consecrated under Rufus?', a: 'Around <b>1094</b> under King William II.', era: 'C7' },
    ],
  },
];

// =========================================================================
// 3 WORKED GRADE 9 Q4 MODELS (M1–M3) — 350–435w, 4 ¶, 0 (), 0 AI sheen, 0 SPaG
// NOTE: Avoid the literal word "tapestry" inside `.md-answer` essay prose!
// =========================================================================
export const HASTINGS_2027_WORKED_MODELS = [
  {
    code: 'M1',
    title: 'Superior Tactics & Leadership',
    stem: '‘The main reason William of Normandy won the Battle of Hastings was his superior tactics and leadership.’ How far does a study of the Battle of Hastings support this statement? Explain your answer. You should refer to the Battle of Hastings and your contextual knowledge. [16 marks]',
    paragraphs: [
      'A study of the 1066 Battle of Hastings site strongly supports the view that Duke William’s tactics and calm leadership proved decisive once fighting opened on 14 October. Facing a stubborn morning deadlock below Senlac Ridge, William showed remarkable nerve around midday when Breton cavalry broke downhill amid rumours that he lay dead. Shoving back his steel nasal helmet to rally fleeing riders, William cut down isolated English pursuers and turned sudden panic into calculated combined arms. From higher Telham Hill opposite, over three hundred and thirty-seven feet above sea level, William coordinated archers firing high-angle volleys over raised kite shields while Norman knights staged deliberate feigned retreats down the lower slope, luring less disciplined fyrdmen off the crest until horsemen broke through the thinned shieldwall and slew King Harold.',
      'However, battlefield geography reveals that terrain nearly handed victory to Anglo-Saxon England instead. Harold deliberately chose the steep 750-metre east-west crest of Senlac Ridge—rising sharply to roughly two hundred and seventy-five feet above sea level—to block the sole dry track threading through the dense Anderida Weald toward London. Protected on both flanks by boggy stream valleys preventing cavalry encirclements, housecarls locked kite shields and swung two-handed Danish axes downward for roughly six hours, draining uphill Norman momentum. Yet once inexperienced fyrdmen chased downhill into open ground below Telham Hill, that same steep climb and wooded rear trapped shattered English soldiers.',
      'Pre-battle preparation and English fatigue across Sussex also heavily shaped the outcome. Landing unopposed inside Pevensey’s ruined Roman walls on 28 September, William erected a pre-cut timber motte-and-bailey castle at Hastings to guard his Channel lifeline while ravaging Harold’s local estates. That calculated pressure forced Harold to race roughly 250 miles south straight after crushing Harald Hardrada at Stamford Bridge on 25 September, arriving exhausted without archers or fresh northern levies under Earls Edwin and Morcar.',
      'Overall, while Senlac Ridge’s steep slopes created six hours of stalemate and Stamford Bridge fatigue weakened Harold’s army beforehand, William’s steady nerve and combined-arms use of feigned retreats and plunging archery proved the decisive catalyst that cracked an unbroken shieldwall—remembered later when William founded Benedictine Battle Abbey, where contemporary tradition and the Battle Abbey Chronicle place the high altar over the spot where Harold fell.',
    ],
    verdictLabel: 'Level 4 (16/16 · 0 SPaG)',
    criteriaHit: ['Location: Pevensey, Stamford Bridge, Senlac, London track', 'Function: Blocking London vs forcing decisive win', 'Structure & Terrain: 750m ridge (~275 ft), Telham (~337–360 ft), marshy flanks', 'People: William, Harold, Hardrada, Edwin & Morcar', 'Culture & Legacy: Nasal helmet, kite shields, Battle Abbey Chronicle'],
    l3ToL4Note: 'Notice exact site calibration: qualifies Battle Abbey’s altar through tradition & the Chronicle, and shows how William converted midday Breton panic into calculated afternoon feigned retreats.',
  },
  {
    code: 'M2',
    title: 'Geography & Battlefield Terrain',
    stem: '‘Geography and terrain were the most important factors shaping the outcome of the Battle of Hastings.’ How far does a study of the Battle of Hastings support this statement? Explain your answer. You should refer to the Battle of Hastings and your contextual knowledge. [16 marks]',
    paragraphs: [
      'A study of the 1066 Battle of Hastings site gives clear evidence that coastal geography and battlefield terrain heavily shaped how fighting unfolded. Landing unopposed at Pevensey on 28 September inside ruined Roman stone walls, Duke William operated on an isolated Sussex peninsula hemmed by marsh and dense Anderida Weald woodland. To block the sole dry ridge track running inland toward London, King Harold deployed across Senlac Ridge—a steep 750-metre east-west sandstone crest rising roughly two hundred and seventy-five feet above sea level. Protected on both sides by boggy stream valleys stopping flanking cavalry sweeps, Senlac’s uphill slope drained Norman warhorses for roughly six hours while housecarls swung two-handed Danish axes downward.',
      'Terrain also determined how defeat unfolded once fighting turned. Higher Telham Hill opposite, standing over three hundred and thirty-seven feet above sea level, gave William a commanding vantage point to see both wings clearly across the wet valley floor. When less experienced English fyrdmen chased retreating riders down into open lower slopes below Telham, the exact same steep climb and thick Anderida Weald forest behind Harold’s rear trapped exhausted foot soldiers and prevented any orderly withdrawal at dusk.',
      'Yet geography and terrain alone were not the most important factors deciding who won, because human leadership and dual-front exhaustion overruled strong defensive ground. Harold’s exhausting dash roughly 190 miles north to crush Harald Hardrada at Stamford Bridge on 25 September and roughly 250 miles back south starved Senlac Ridge of archers and fresh northern levies under Earls Edwin and Morcar. Facing an unbroken shieldwall, William lifted his nasal helmet to halt Breton panic and combined high-angle archery with deliberate feigned retreats—forcing inexperienced defenders off high ground rather than simply out-charging the slope.',
      'In conclusion, physical terrain dictated the entire battle plan, giving Harold six hours of stout protection while trapping fleeing survivors in the woods behind. However, terrain did not outweigh human command and timing: William’s nerve and feigned retreats cracked Senlac’s shieldwall only because northern exhaustion left Harold’s forces stretched thin, clearing William’s path past Dover and Berkhamsted to Westminster Abbey and the later foundation of Battle Abbey on Sussex soil.',
    ],
    verdictLabel: 'Level 4 (16/16 · 0 SPaG)',
    criteriaHit: ['Location: Pevensey peninsula, London track, Anderida Weald', 'Structure & Terrain: 750m ridge, ~275 ft vs ~337–360 ft Telham, boggy flanks', 'Function: Blocking road vs dusk retreat trap', 'People: William, Harold, Hardrada, Edwin & Morcar', 'Wider Events: Stamford Bridge, Westminster, Battle Abbey'],
    l3ToL4Note: 'Shows two-sided terrain evaluation: Senlac protected Harold uphill for 6 hours, yet the same steep climb and wooded rear turned retreat into slaughter once fyrdmen chased downhill.',
  },
  {
    code: 'M3',
    title: 'Luck & Exhaustion vs Norman Planning',
    stem: '‘Luck and Anglo-Saxon exhaustion mattered more than Norman planning in deciding the Battle of Hastings.’ How far does a study of the Battle of Hastings support this statement? Explain your answer. You should refer to the Battle of Hastings and your contextual knowledge. [16 marks]',
    paragraphs: [
      'A study of the 1066 Battle of Hastings site shows that fortunate timing and Anglo-Saxon exhaustion placed heavy burdens on King Harold’s army. After dismissing the southern coastal fyrd on 8 September as harvest loomed, Harold faced a dual-front crisis when Harald Hardrada struck northern England. Racing roughly 190 miles north to win Stamford Bridge on 25 September left Earl Edwin and Earl Morcar’s forces too battered to accompany Harold’s rapid forced march roughly 250 miles south in under two weeks. Precisely while Harold fought Vikings in Yorkshire, southerly winds carried William’s fleet safely across the Channel to land completely unopposed at Pevensey on 28 September. Even late on 14 October, King Harold’s sudden death around dusk shattered English morale just when Senlac’s summit remained contested.',
      'However, luck and exhaustion alone did not defeat England, because disciplined Norman planning turned fortunate openings into decisive conquest. Across weeks at St-Valery, William assembled roughly seven thousand to eight thousand soldiers, horses, archers, and pre-cut timber castle kits backed by Pope Alexander II’s consecrated banner framing war as a moral crusade against Harold’s alleged broken oath. Patching Pevensey’s Roman stone walls immediately and raising a wooden motte-and-bailey fort at Hastings—depicted in Bayeux Scene 45—secured Normandy’s supply lifeline while calculated raids on Harold’s Sussex estates deliberately baited an exhausted king into rapid battle.',
      'On Senlac Ridge itself, methodical Norman organisation overcame strong defensive ground. Facing six hours of uphill stalemate against locked kite shields and Danish axes along the 750-metre ridge crest, William kept multi-regional wings of Norman, Breton, and Franco-Flemish soldiers united. When panicked Bretons broke downhill, William lifted his nasal helmet to rally them and turned chaos into planned combined arms—pairing plunging high-angle archery from Telham Hill with disciplined feigned retreats that thinned Harold’s tired line until knights breached the crest.',
      'In conclusion, Channel winds, dual-front fatigue after Stamford Bridge, and Harold’s late-afternoon death clearly tilted 14 October against Anglo-Saxon England. Nevertheless, luck did not matter more than Norman planning: William’s careful logistics, papal backing, Hastings fortification, and combined-arms discipline were what exploited every English mistake, clearing his path past Dover and Berkhamsted to Westminster Abbey.',
    ],
    verdictLabel: 'Level 4 (16/16 · 0 SPaG)',
    criteriaHit: ['Location: St-Valery, Pevensey, Stamford Bridge, Sussex raids', 'Function: Baiting premature fight & securing lifelines', 'Design: Pre-cut timber fort, combined arms, feigned retreats', 'People: William, Harold, Hardrada, Edwin & Morcar, Pope Alexander II', 'Culture & Events: Papal banner, Dover, Berkhamsted, Westminster'],
    l3ToL4Note: 'Avoid calling Hastings “pure luck.” Weigh how fortunate timing (8 Sept fyrd release + 25 Sept Stamford Bridge) only became decisive because William prepared St-Valery logistics, forts, and papal morale.',
  },
];

// =========================================================================
// 3 ZERO-OVERLAP UNSEEN Q4 PRACTICE PACKS (U1–U3) — 350–435w, 0 (), 0 SPaG
// =========================================================================
export const HASTINGS_2027_UNSEEN_PACKS = [
  {
    num: 1,
    code: 'U1',
    title: 'Preparation & Cross-Channel Logistics',
    stem: '‘Preparation and cross-Channel logistics before 14 October were the main reason William defeated Harold at Hastings.’ How far does a study of the Battle of Hastings support this statement? Explain your answer. You should refer to the Battle of Hastings and your contextual knowledge. [16 marks]',
    planPrompts: [
      'Factor 1 (Logistics & Prep): St-Valery muster, horses/timber kit, papal banner, Pevensey Roman walls (28 Sept), Hastings motte-and-bailey.',
      'Factor 2 (Battlefield Tactics & Terrain): Senlac (~275 ft) held ~6 hrs; helmet rally, Telham archery & feigned retreats broke deadlock.',
      'Factor 3 (English Weaknesses): 8 Sept fyrd release, Stamford Bridge (~190 mi N / ~250 mi S), missing Edwin & Morcar, Harold’s dusk fall.',
      'Sustained Verdict: Did preparation win the battle, or just bring William intact to Senlac Ridge?',
    ],
    paragraphs: [
      'A study of the 1066 Battle of Hastings site gives strong support to the view that Norman preparation and cross-Channel logistics laid the decisive foundation for victory. During months at Dives and St-Valery-sur-Somme, Duke William kept an international force of Norman, Breton, and Franco-Flemish troops fed, disciplined, and ready to ship trained warhorses across the Channel. Crucially, Pope Alexander II’s consecrated banner framed invasion as a holy crusade, raising morale before sailing. On 28 September, William landed unopposed inside Pevensey’s ruined Roman stone walls, patching defences instantly before raising a pre-cut timber motte-and-bailey castle at Hastings shown in Bayeux Scene 45. Securing coastal ports protected his supply line back to Normandy while Sussex raids provoked Harold into fighting hastily.',
      'Even brilliant preparation, however, did not automatically guarantee victory once fighting opened along Senlac Ridge on 14 October. Blocking the sole dry track threading through the Anderida Weald toward London, Harold’s tight housecarl shieldwall sat atop a steep 750-metre sandstone crest roughly two hundred and seventy-five feet above sea level flanked by boggy stream valleys. For roughly six hours, heavy Danish axes repelled uphill cavalry waves despite William’s planning. Only calm battlefield adaptation—lifting his nasal helmet to halt Breton panic and pairing high-angle archery from Telham Hill with deliberate feigned retreats—finally fractured Harold’s wall.',
      'English strategic pressures before 14 October also proved vital independent of Norman forts. Harold had already dismissed the southern coastal fyrd on 8 September as harvest neared, leaving Pevensey unguarded. After racing roughly 190 miles north to crush Harald Hardrada at Stamford Bridge on 25 September, Harold sped roughly 250 miles south in under two weeks, arriving exhausted without archers or fresh northern levies under Earls Edwin and Morcar. Losing both brothers Gyrth and Leofwine plus Harold himself at dusk then collapsed native rallying power.',
      'In conclusion, careful cross-Channel logistics, fortified coastal bases at Pevensey and Hastings, and papal morale brought William’s army intact to Sussex and forced an early clash. Yet preparation alone did not break Senlac’s steep ridge: victory ultimately depended on disciplined battlefield flexibility and feigned retreats exploiting English dual-front fatigue and missing northern reserves before dusk arrived.',
    ],
    selfCheck: [
      'Used St-Valery, Pevensey Roman walls & Hastings timber kit accurately?',
      'Explained why logistics alone could not beat 6 hrs of uphill shieldwall?',
      'Balanced prep against 8 Sept fyrd release, Stamford Bridge & tactics?',
      'Reached a clear verdict linking preparation directly to battlefield victory?',
    ],
  },
  {
    num: 2,
    code: 'U2',
    title: 'Anglo-Saxon vs Norman Warfare Systems',
    stem: '‘The Battle of Hastings shows that the Anglo-Saxon military system had become outdated compared with Norman warfare.’ How far does a study of the Battle of Hastings support this statement? Explain your answer. You should refer to the Battle of Hastings and your contextual knowledge. [16 marks]',
    planPrompts: [
      'Factor 1 (Norman Military Edge): Combined arms (archers, infantry, knights), nasal helmets/hauberks/kite shields, feigned retreats, timber forts.',
      'Factor 2 (Anglo-Saxon Strengths): Housecarls held ~6 hrs, Danish axes broke lances, 19 days earlier crushed Hardrada at Stamford Bridge.',
      'Factor 3 (Conditions Explaining Break): Forced march (~250 mi), missing archers & Edwin/Morcar, undisciplined fyrd chasing down Telham slope.',
      'Sustained Verdict: Was the Saxon system outdated, or just stretched past breaking by 1066?',
    ],
    paragraphs: [
      'A study of the 1066 Battle of Hastings site shows clear tactical differences where Norman warfare proved more flexible than Anglo-Saxon infantry fighting. Duke William deployed three coordinated arms—archers, mailed infantry, and heavy mounted knights riding trained warhorses—across Telham Hill opposite Senlac Ridge. Clad in conical steel nasal helmets, long chainmail hauberks, and teardrop kite shields, Norman riders switched rapidly between uphill charges and deceptive feigned retreats down muddy slopes, while archers fired high-angle volleys plunging behind raised shields. Paired with portable pre-cut timber forts such as Hastings’s motte-and-bailey, continental combined arms gave William offensive adaptability that static English foot soldiers struggled to match.',
      'Yet describing the Anglo-Saxon military system simply as outdated seriously distorts what happened on 14 October. Barely three weeks earlier at Stamford Bridge on 25 September, King Harold’s army had crushed Harald Hardrada’s formidable Viking invasion force decisively. Along Senlac’s steep 750-metre sandstone crest—rising roughly two hundred and seventy-five feet above sea level beside marshy flanking valleys—housecarls stood shoulder to shoulder swinging heavy two-handed Danish axes downward, cleaving horses and mail alike. For roughly six straight hours, traditional infantry tactics completely stalled Norman cavalry momentum and nearly forced William back towards the sea before dusk.',
      'Circumstances rather than obsolete weapons explain why the shieldwall finally cracked late in the day. Racing roughly 250 miles south straight from Yorkshire depleted Harold’s elite ranks and left Earls Edwin and Morcar plus shire archers absent from Sussex. Forced to plug wide ridge flanks with part-time fyrdmen carrying light spears and farm gear, Harold lost discipline when inexperienced men chased retreating horsemen onto flat ground below Telham Hill. Without mounted troops of their own to screen pursuit or close sudden gaps, exhaustion and dusk leadership losses sealed defeat.',
      'In conclusion, Norman combined arms—above all heavy cavalry cooperating with high-angle archers and rapid timber castle engineering—clearly held a major tactical flexibility edge over foot-bound English armies. However, Anglo-Saxon housecarls were far from outdated: Senlac’s brutal six-hour stalemate against charging knights proves England’s military system failed mainly because dual-front exhaustion forced tired fyrdmen to fight without archers, northern reserves, or mounted support.',
    ],
    selfCheck: [
      'Contrasted Norman combined arms & gear vs housecarl shieldwall & axes?',
      'Used Stamford Bridge (25 Sept) to challenge the “outdated” label?',
      'Linked Senlac terrain (~275 ft) to 6 hours of defensive success?',
      'Judged system flexibility against fatigue and missing fyrd discipline?',
    ],
  },
  {
    num: 3,
    code: 'U3',
    title: 'Religious & Political Legitimacy vs Military Victory',
    stem: '‘The Battle of Hastings was more important for establishing Norman religious and political legitimacy than for winning a single military victory.’ How far does a study of the Battle of Hastings support this statement? Explain your answer. You should refer to the Battle of Hastings and your contextual knowledge. [16 marks]',
    planPrompts: [
      'Factor 1 (Religious & Political Legitimacy): Papal banner, broken 1064 oath, Battle Abbey Chronicle & high altar, Romanesque stone, Westminster coronation.',
      'Factor 2 (Immediate Military Knockout): Harold + Gyrth + Leofwine dead, housecarl elite shattered, Dover & Winchester seized, Berkhamsted submission.',
      'Factor 3 (Limits & Later Control): Revolts 1067–71, Harrying of the North (1069–70), 500+ castles, Domesday (1085–86), Lanfranc.',
      'Sustained Verdict: Weigh lasting symbolic legitimacy against decisive physical power.',
    ],
    paragraphs: [
      'A study of the 1066 Battle of Hastings site shows strongly how Normandy turned one day of bloodshed into lasting religious and political legitimacy. Before sailing, William marched beneath Pope Alexander II’s consecrated banner, casting conquest as a righteous punishment for Harold’s alleged 1064 oath-breaking rather than a land grab. After victory, William vowed to build Benedictine Battle Abbey directly atop Senlac Ridge; contemporary tradition and the Battle Abbey Chronicle hold that its high altar stood over the exact spot where King Harold fell. Consecrated around 1094 under William Rufus, its pale Romanesque stone walls turned battlefield slaughter into royal penance, answering directly to the Crown while framing Norman rule as God’s settled verdict.',
      'Nevertheless, legitimacy mattered only because 14 October delivered a crushing, irreversible military knockout first. By late afternoon on Senlac Ridge, King Harold lay dead alongside his loyal brothers Gyrth and Leofwine, wiping out the core of England’s trained housecarl elite in one afternoon. That sudden vacuum broke English resistance: moving swiftly through Dover’s cliff fort and seizing Winchester’s royal silver treasury, William intimidated surviving leaders—including Edgar Ætheling, Archbishop Stigand, and Earls Edwin and Morcar—into submitting at Berkhamsted. Without that decisive military collapse in Sussex, William could never have claimed his Westminster Abbey crown on Christmas Day 1066.',
      'Even after Christmas, neither papal blessing nor battlefield victory kept England peaceful automatically. Widespread rebellions flared from 1067 through 1071 across Exeter, York, and Ely, forcing William to stamp raw control across the realm using over five hundred motte-and-bailey castles modelled on Hastings’s timber kit. Brutal suppression during the 1069–70 Harrying of the North, land transfer recorded in the 1085–86 Domesday Book leaving under five percent of land in Saxon hands, and Archbishop Lanfranc’s Church reforms completed conquest physically and culturally.',
      'In conclusion, Hastings proved vitally important for establishing Norman religious and political legitimacy through papal sanction, the Christmas Day Westminster coronation, and Battle Abbey’s lasting stone penance over Harold’s fall. Still, legitimacy was built strictly atop decisive military power: killing the king and England’s warrior elite in Sussex created the political vacuum that castles, Harrying, and Domesday permanently locked in.',
    ],
    selfCheck: [
      'Explicitly qualified Battle Abbey high altar via tradition & Chronicle?',
      'Connected papal banner, Westminster coronation & Romanesque abbey?',
      'Explained why military knockout (Harold/brothers dead, Dover/Berkhamsted) came first?',
      'Linked post-1066 revolts, Harrying, 500+ castles, Domesday & Lanfranc?',
    ],
  },
];

export const HASTINGS_2027_NIGHT_BEFORE = [
  ['5 Jan 1066', 'Edward the Confessor dies childless'],
  ['8 Sept 1066', 'Harold dismisses southern coastal fyrd'],
  ['25 Sept 1066', 'Stamford Bridge: Hardrada defeated'],
  ['~190 miles', 'Forced march north from London'],
  ['~250 miles', 'Forced march south to Sussex (<2 wks)'],
  ['28 Sept 1066', 'Pevensey Roman walls unopposed landing'],
  ['14 Oct 1066', '9-hour Battle of Hastings on Senlac Ridge'],
  ['~750 metres', 'East-west sandstone ridge length'],
  ['~275 ft', 'Height of Senlac Ridge above sea level'],
  ['~337–360 ft', 'Height of Telham Hill opposite Senlac'],
  ['~6 hours', 'Shieldwall held against uphill cavalry'],
  ['Scene 45', 'Bayeux Hastings timber motte-and-bailey'],
  ['Scene 55', 'William lifts nasal helmet (Breton rally)'],
  ['Scene 57', 'Harold Rex Interfectus Est (dusk fall)'],
  ['Chronicle', 'Qualify Battle Abbey high-altar tradition!'],
  ['25 Dec 1066', 'Westminster coronation after Berkhamsted'],
  ['500+ castles', 'Post-Hastings control + 1069–70 Harrying'],
  ['< 5% land', 'Left in Saxon hands by Domesday (1086)'],
];
