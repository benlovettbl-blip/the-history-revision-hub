/**
 * scripts/render_warfare_british_society_workbooks.cjs
 *
 * Compiles the FIVE Golden-Template Monochrome Pupil Workbooks (KT1–KT4 16p + KT5 London & WWII 28p)
 * AND the 92-Page Combined Master Pupil Workbook for Pearson Edexcel GCSE (9–1) History
 * Paper 1 Option 12 (1HI0/12): Warfare and British society, c1250–present & London WWII, 1939–45:
 *
 *  1. `warfare_british_society_pupil_workbook_medieval.pdf`      (16p — KT1: c1250–c1500, Section B)
 *  2. `warfare_british_society_pupil_workbook_early_modern.pdf`  (16p — KT2: c1500–c1700, Section B)
 *  3. `warfare_british_society_pupil_workbook_18th_19th.pdf`     (16p — KT3: c1700–c1900, Section B)
 *  4. `warfare_british_society_pupil_workbook_modern.pdf`        (16p — KT4: c1900–present, Section B)
 *  5. `warfare_british_society_pupil_workbook_london_ww2.pdf`    (28p — KT5: London & WWII 1939–45, Section A)
 *  +  `warfare_british_society_pupil_workbook.pdf`               (92p combined Master Workbook, < 24 MiB)
 *
 * Models KT5 Section A spreads & Outside Back Covers directly on:
 *  - `scripts/render_medicine_western_front_twopage_workbook.cjs` (`renderWfBackCover` Expanded Assessment Record)
 *  - `scripts/render_migrants_britain_workbooks.cjs` (narrow mirrored margins, `#000000` interior, borderless 8.5mm lines)
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { PDFDocument } = require('pdf-lib');
const sharp = require('sharp');
const {
  renderVersoLessonQr,
  generateQrSvg,
  getCoverAutoFitScript,
} = require('./components/render_standard_cover.cjs');

const ROOT = path.resolve(__dirname, '..');
const HUB_BASE = 'https://historyrevisionhub.co.uk';
const SPEC_JSON = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'public', 'data', 'specifications', 'paper1_12_warfare_british_society.json'), 'utf8'),
);

const cmeGoldenSrc = fs.readFileSync(path.join(__dirname, 'components', 'render_cme_golden_booklet.cjs'), 'utf8');
const styleBlockMatch = cmeGoldenSrc.match(/<style>[\s\S]*?<\/style>/);
if (!styleBlockMatch) throw new Error('Could not extract CSS from render_cme_golden_booklet.cjs');
const GOLDEN_STYLE = styleBlockMatch[0];

const WB_EXTRA_STYLE = `
  <style>
    .task-line, .wb-ruled-line, .cornell-row {
      height: 8.5mm !important;
      flex: none !important;
      border-bottom: 1.0px solid #000000;
      width: 100%;
      margin: 0;
      box-sizing: border-box;
    }
    .exam-provenance-pill {
      font-family: 'Inter', sans-serif;
      font-size: 5.9pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.3px;
      padding: 1px 5px;
      border-radius: 2px;
      border: 1.2px solid #000000;
      background: #ffffff;
      color: #000000;
      white-space: nowrap;
      display: inline-block;
    }
    .exam-provenance-pill.forecast { background: #000000; color: #ffffff; }
    .exam-provenance-pill.unexamined { background: #f4f4f5; color: #000000; }
    @media print {
      .page:last-of-type, .a4-page:last-of-type {
        page-break-after: avoid !important;
        break-after: avoid !important;
      }
    }
  </style>
`;

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function stripTags(s) {
  return String(s || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanQuestionStem(raw) {
  return String(raw || '')
    .replace(/^(?:\d+(?:\/\d+)?(?:\([a-b]\))?\.?\s*)+/i, '')
    .replace(/(?:\s*\[\d+\s*marks?[^\]]*\])+\s*$/gi, '')
    .trim();
}

function formatMarksNowrap(text) {
  return String(text || '').replace(/(\[\d+\s*marks?(?:\s*\+\s*\d+\s*SPaG)?\])/gi, '<span style="white-space: nowrap;">$1</span>');
}

const RAW_LESSON_VOCAB_10 = {
  0: ['Feudal system', 'Mounted knight', 'Schiltron', 'Yew longbow', 'Bodkin arrow', 'Articulated plate', 'Gunpowder bombard', 'Mons Meg', 'Cavalry charge', 'Combined arms'],
  1: ['Feudal summons', 'Scutage', '40-day limit', 'Assize of Arms', 'Indenture', 'Archery butts', 'Purveyance', 'Chevauchée', 'Murage toll', 'Ransom'],
  2: ['Stirling Bridge', 'Schiltron rings', 'Falkirk 1298', 'William Wallace', 'Edward I', 'Welsh longbowmen', 'Heavy cavalry', 'Betrayal', 'Combined arms', 'Scorched earth'],
  3: ['Harfleur 1415', 'Dysentery', 'Somme ford', 'Agincourt', 'Sharpened stakes', 'Muddy ploughland', 'Henry V', 'Bodkin volley', 'Plate armour', 'French nobles'],
  4: ['Pike-and-shot', 'Matchlock musket', 'Spanish tercio', 'Bastion trace', 'Flintlock musket', 'Ring bayonet', 'Field artillery', 'Standing army', 'Glorious Revolution', 'King’s Guards'],
  5: ['Militia Act 1558', 'Trained Bands', 'Pressed men', 'Self-Denying Ord.', 'New Model Army', 'Fairfax', 'Ironsides horse', 'Pocket Bible', 'Westminster tax', 'Marston Moor'],
  6: ['Monthly Assessment', 'Free quarter', 'Plunder', 'Clubmen', 'Siege starvation', 'Colchester 1648', 'Basing House', 'Major-Generals', '1689 Bill of Rights', 'Parliament pay'],
  7: ['Naseby 1645', 'Reverse ridge', 'Sulby Hedges', 'Okey’s dragoons', 'Prince Rupert', 'Baggage plunder', 'Centre push', 'Oliver Cromwell', 'Reserve wing', 'Rout of foot'],
  8: ['Bessemer steel', 'Woolwich Arsenal', 'Minié rifle', 'Smoothbore musket', 'Breech-loader', 'Steam railways', 'Electric telegraph', 'Maxim gun', 'Cannister shot', 'Industrial logistics'],
  9: ['Purchase system', 'Enlistment 21 yrs', 'Branding', 'W.H. Russell', 'Roger Fenton', 'Cardwell Reforms', 'Short Service', 'Linked battalions', 'No peacetime flogging', 'Flogging ban 1881'],
  10: ['Waterloo 1815', 'Duke of Wellington', 'Reverse slope', 'Infantry squares', 'Hougoumont farm', 'La Haye Sainte', 'Marshal Ney', 'Imperial Guard', 'Marshal Blücher', 'Coalition victory'],
  11: ['Crimean War', 'Balaclava 1854', 'Thin Red Line', '93rd Highlanders', 'Heavy Brigade', 'Light Brigade', 'Lord Raglan', 'Captain Nolan', 'Lord Lucan', 'North Valley guns'],
  12: ['Machine guns', 'Mark I–IV tanks', 'Chain Home radar', 'Jet fighters', 'Atomic bomb', 'Polaris / Trident', 'Nuclear deterrent', 'Laser-guided bomb', 'GPS drones', 'Satellite stealth'],
  13: ['Pals battalions', 'Conscription 1916', 'Military Service Act', 'National Service', 'Conscientious Objector', 'Dartmoor Prison', 'Munitionettes', 'DORA 1914', 'Rationing', '24-hour war TV'],
  14: ['Western Front', '1 July 1916', 'Somme barrage', 'Uncut wire', 'Chalk dugouts', 'Kitchener’s Army', 'General Haig', 'Attritional wear', 'Creeping barrage', 'Combined arms 1918'],
  15: ['Gulf 2003', 'Basra invasion', 'Shock and Awe', 'Precision bombs', 'Challenger 2', 'Iraq anti-war march', 'Saddam Hussein', 'IEDs & insurgency', 'Unmanned drones', 'Chilcot Inquiry'],
  16: ['East End docks', 'Pas-de-Calais', 'River Thames', 'Operation Pied Piper', 'Phoney War', 'Gas masks', 'Anderson shelter', 'Morrison shelter', 'ARP wardens', 'Blackout rules'],
  17: ['Black Saturday', '7 Sept 1940', 'High explosive', 'Parachute mine', 'Incendiary sticks', 'St Paul’s Cathedral', 'V1 Doodlebug', 'Deptford Woolworths', 'Supersonic V2', 'Scale of toll'],
  18: ['Tube stations', 'Frank Pick', 'Tilbury Arches', 'Mickey’s Shelter', 'Lord Horder', 'Communist pickets', 'South Hallsville', '14 Oct 1940', 'Bethnal Green', '3 March 1943'],
  19: ['Blackout accidents', 'Duggan family', 'Business As Usual', 'Noël Coward', 'Dame Myra Hess', 'Windmill Theatre', 'Café de Paris', 'Hammersmith Palais', 'Lord’s cricket', 'Everyday humour'],
  20: ['Buckingham Palace', 'George VI & Elizabeth', 'Cabinet War Rooms', 'Church House', 'Map Room 24h', 'Dig for Victory', 'Tower of London moat', 'Victoria Park pigs', 'AFS fire-watchers', 'Thames tide crisis'],
  21: ['Operation Sealion', 'Ministry of Info', 'Milkman photo', 'Keep Calm poster', 'Cinema newsreels', 'Self-censorship', 'D-Notices', 'Local council maps', 'Mass Observation', 'Q2(b) Follow-Up'],
};

const SHUFFLE_ORDER = [4, 1, 8, 2, 6, 0, 9, 3, 7, 5];
function getShuffledVocab10(globalIdx) {
  const raw = RAW_LESSON_VOCAB_10[globalIdx] || [];
  return SHUFFLE_ORDER.map((i) => raw[i]).filter(Boolean);
}

const PROVENANCE_PILL_ROTATION = [
  { cls: 'forecast', text: '★ High-Yield Forecast' },
  { cls: 'unexamined', text: 'Unexamined Spec Target' },
  { cls: 'forecast', text: '★ High-Yield Forecast' },
  { cls: 'unexamined', text: 'Unexamined Spec Target' },
  { cls: 'forecast', text: '★ High-Yield Forecast' },
  { cls: 'unexamined', text: 'Unexamined Spec Target' },
];

async function buildCompressedImageMap(relPaths) {
  const map = {};
  for (const rel of relPaths) {
    if (!rel || map[rel]) continue;
    const clean = rel.replace(/^\//, '');
    const diskPath = path.join(ROOT, 'public', clean);
    if (!fs.existsSync(diskPath)) {
      throw new Error(`Missing visual asset on disk: ${diskPath}`);
    }
    const buf = await sharp(diskPath)
      .resize({ width: 920, height: 920, fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 80, mozjpeg: true })
      .toBuffer();
    map[rel] = `data:image/jpeg;base64,${buf.toString('base64')}`;
  }
  return map;
}

// 4-Page Paper 1 Section A extras for London & WWII (KT5 — L17–L22 across pp. 4–27)
const LONDON_WW2_4P_EXTRAS = {
  lesson_17: {
    partAName: 'Evacuation (Operation Pied Piper)',
    partA: 'Describe one feature of plans for evacuation from London in 1939. [2 marks]',
    partAAnswer: 'One feature was that from 1 September 1939 government rails evacuated ~600,000 London children, expectant mothers, and teachers with luggage tags and gas masks to Devon, Norfolk, and Wales—yet half drifted home during the quiet Phoney War winter.',
    partBName: 'Anderson Shelters & ARP Preparations',
    partB: 'Describe one feature of Anderson shelters and civil precautions issued before bombing hit London. [2 marks]',
    partBAnswer: 'One feature was issuing corrugated steel Anderson garden shelters and 38 million civilian gas masks across households earning under £250—yet in low-lying clay around Poplar and Bermondsey gardens flooded knee-deep or did not exist beside flats.',
    partCName: 'Window Blackout & Thames Port Target Risks',
    partC: 'Describe one feature that made East London docks especially vulnerable to air attack in 1940. [2 marks]',
    partCAnswer: 'One feature was that docks across Stepney, Poplar, and West Ham handled over 40% of UK seaborne food and fuel beside unmistakable shining moonlit loops of the River Thames just 30 minutes from occupied Pas-de-Calais airfields.',
    followUpD: {
      badge: 'SOURCE C',
      subtitle: 'Stepney Borough Council ARP Shelter Construction Inspection Log (Tower Hamlets Archive)',
      date: 'August 1940',
      extract: 'Of four hundred surface brick shelters erected on Stepney housing estates using unreinforced lime mortar watered with salty gravel, ninety show cracked mortar joints after vibration tests. Tenants along Commercial Road complain that timbered basements remain locked after dusk.',
      stem: 'How could you follow up Source C to find out more about pre-Blitz structural flaws in East London surface and private shelters?',
      followupTable: {
        detail: '“ninety show cracked mortar joints after vibration tests. Tenants along Commercial Road complain that timbered basements remain locked after dusk.”',
        question: 'Which East End building contractors supplied faulty lime mortar, and how rapidly did London boroughs reinforce or condemn surface shelters before autumn 1940?',
        source_type: 'Local council records (Metropolitan Borough of Stepney Civil Defence Committee Minutes & London County Council Engineer Inspection Ledgers, Aug–Oct 1940).',
        how_helps: 'Council minutes and engineer ledgers give exact condemnation counts, street repair timetables, and landlord access rulings across neighbouring Stepney and Bethnal Green.',
      },
    },
  },
  lesson_18: {
    partAName: 'Black Saturday (7 September 1940)',
    partA: 'Describe one feature of the Black Saturday air raid on London (1940). [2 marks]',
    partAAnswer: 'One feature of Black Saturday was Hermann Göring switching 348 German bombers and 600 fighters onto East London docks, lighting vast burning timber and oil infernos at Surrey Commercial and Victoria Docks visible miles away and beginning 57 straight nights of bombing.',
    partBName: 'Problems Dealing With Incendiaries',
    partB: 'Describe one feature of the problems civilians faced dealing with incendiaries in London (1940–41). [2 marks]',
    partBAnswer: 'One feature was that pouring bucket water onto blazing 1,300°C magnesium firesticks triggered violent flare explosions; combined with shattered mains and a low Thames tide on 29 December 1940, Britain ordered compulsory civilian rooftop fire-watching with sandbags and stirrup pumps.',
    partCName: 'V1 "Doodlebug" & Supersonic V2 Rockets (Deptford 1944)',
    partC: 'Describe one feature of the V2 attack on Deptford (1944). [2 marks]',
    partCAnswer: 'One feature was that at 12:26pm on Saturday 25 November 1944, a 3,500-mph supersonic V2 missile plunged down faster than sound with zero siren warning onto Woolworths on New Cross Road, Deptford—killing 168 shoppers instantaneously and injuring 121 more.',
    followUpD: {
      badge: 'SOURCE C',
      subtitle: 'Auxiliary Fire Service Sub-Officer Diary on Surrey Commercial Docks ("Black Saturday Night")',
      date: '8 September 1940',
      extract: 'Pumping beside Canada Wharf until dawn, our brass nozzles blistered inside boiling air while acres of Baltic deal timber stacks burned forty feet high. When bombs smashed two water mains along Lower Road, hoses collapsed flat until fireboats dropped suction pipes into muddy Thames water.',
      stem: 'How could you follow up Source C to find out more about how London fire services coped with failing water supplies during the 1940 Blitz?',
      followupTable: {
        detail: '“When bombs smashed two water mains along Lower Road, hoses collapsed flat until fireboats dropped suction pipes into muddy Thames water.”',
        question: 'How severely did broken street mains handicap the London Fire Brigade across Stepney and the City between September and December 1940, and when were emergency static water tanks built?',
        source_type: 'London Fire Brigade & Auxiliary Fire Service Occurrence Books and War Cabinet Home Defence Water Supply Reports (London Metropolitan Archives / TNA HO 187).',
        how_helps: 'Fire brigade occurrence books map exact water-pressure failures, river fireboat deployments, and the emergency basement static-water tank construction launched after 29 December 1940.',
      },
    },
  },
  lesson_19: {
    partAName: 'Use of Tube Stations & Stepney Campaigns',
    partA: 'Describe one feature of how underground stations were adapted as air-raid shelters in London during the Blitz. [2 marks]',
    partAAnswer: 'One feature was that after East Enders bought penny platform tickets in September 1940 to force Whitehall’s hand, 79 deep Underground stations gained tiered metal bunks, medical posts, bucket latrines, and WVS refreshment trolleys housing up to 177,000 nightly sleepers.',
    partBName: 'Tilbury Arches ("Mickey’s Shelter")',
    partB: 'Describe one feature of ‘Mickey’s shelter’ during the Blitz in London. [2 marks]',
    partBAnswer: 'One feature was that after communist tenant activists led local demands beneath Stepney wine vaults housing up to 14,000 crowded residents, shelter marshal "Mickey" Davis organised toilets, clean floor hygiene, whitewash, and quiet medical sickbays backed by Lord Horder’s reforms.',
    partCName: 'South Hallsville (1940) & Bethnal Green (1943)',
    partC: 'Describe one feature of the Bethnal Green Underground shelter disaster (1943). [2 marks]',
    partCAnswer: 'One feature was that when nearby Z-battery anti-aircraft rockets roared unexpectedly in darkness, panicked crowds surging down Bethnal Green station stairs stumbled over a fallen woman holding a child—crushing 173 civilians to death inside minutes without a single bomb hitting.',
    followUpD: {
      badge: 'SOURCE C',
      subtitle: 'Report of Lord Horder’s Ministerial Committee on Air Raid Shelter Health (HMSO Cmd. 6234)',
      date: 'November 1940',
      extract: 'During nocturnal inspections at Tilbury Arches and Liverpool Street platforms, our medical officers observed three thousand adults and infants sleeping shoulder-to-shoulder beside stagnant damp pools with scarce chemical closets and no diphtheria immunisation—requiring immediate bunks, nurses, and stoves.',
      stem: 'How could you follow up Source C to find out more about how public protests pushed government authorities into improving shelter conditions in East London?',
      followupTable: {
        detail: '“sleeping shoulder-to-shoulder beside stagnant damp pools with scarce chemical closets... requiring immediate bunks, nurses, and stoves.”',
        question: 'How fast did Stepney councils install triple-tier bunks, diphtheria jabs, and nursing posts inside Tilbury Arches after Lord Horder’s November 1940 report?',
        source_type: 'Government records (Ministry of Health shelter inspection logs in TNA MH 76) alongside Stepney Tenants Defence League newsletters and East London Advertiser issues.',
        how_helps: 'Checking MH 76 logs alongside tenant leaflets confirms exact bunk installation dates and reveals how grassroots Stepney pressure drove Whitehall’s winter reforms.',
      },
    },
  },
  lesson_20: {
    partAName: 'Window Blackout Hazards & Wapping Workers',
    partA: 'Describe one feature of everyday dangers and disruption in wartime London (1939–45). [2 marks]',
    partAAnswer: 'One feature was that thick blackout paper and zero street lighting plunged London streets into pitch blackness at dusk, pushing UK road fatalities up to ~9,169 in 1940 and forcing kerbs, bus bumpers, and coats to be painted white.',
    partBName: 'Continuance of Cinemas, Theatres & Dancehalls',
    partB: 'Describe one feature of leisure activities in London continuing despite air raids (1939–45). [2 marks]',
    partBAnswer: 'One feature was that cinemas, Myra Hess’s National Gallery piano recitals, Noël Coward plays like Blithe Spirit, and Windmill revues ("We Never Closed") reopened swiftly after 12 Sept 1939—though a March 1941 bomb killed 34 dancers at Café de Paris.',
    partCName: 'Sporting Continuity & Informal Community Resilience',
    partC: 'Describe one feature of how work and sport continued in bombed London neighbourhoods. [2 marks]',
    partCAnswer: 'One feature was dogged daily adaptation—such as East End shopkeepers nailing "More Open Than Usual" boards onto shattered frames, Wapping’s Duggan children foraging pig food or fighting fires, and Lord’s Cricket Ground staging matches paused only when sirens sounded.',
    followUpD: {
      badge: 'SOURCE C',
      subtitle: 'National Gallery Trustees’ Concert Attendance Ledger (Trafalgar Square Lunchtime Recitals)',
      date: 'Autumn 1940',
      extract: 'Even after two delayed-action bombs shattered the Venetian Room roof on 15 October, Dame Myra Hess insisted Beethoven’s Trio resume downstairs at one o’clock inside the reinforced shelter vault, where seven hundred clerks, typists, and uniformed airmen sat sharing shilling sandwiches.',
      stem: 'How could you follow up Source C to find out more about the continuance of leisure activities and theatre in London during the Blitz?',
      followupTable: {
        detail: '“where seven hundred clerks, typists, and uniformed airmen sat sharing shilling sandwiches.”',
        question: 'How many lunchtime concerts were held at the National Gallery between 1939 and 1945, and what audience feedback did Mass Observation record at West End shows?',
        source_type: 'National Gallery Concert Archive ledgers (1939–46) alongside Mass Observation directives on civilian cinema and theatre attendance (University of Sussex Archive).',
        how_helps: 'Concert ledgers prove total audience numbers and ticket revenue across the Blitz, while Mass Observation reveals whether ordinary workers sought escape or patriotic uplift.',
      },
    },
  },
  lesson_21: {
    partAName: 'Continued Presence of Royal Family & Ministers',
    partA: 'Describe one feature of how the Royal Family and ministers responded to the London Blitz. [2 marks]',
    partAAnswer: 'One feature was refusing overseas evacuation: King George VI and Queen Elizabeth remained at bombed Buckingham Palace (hit nine times in 1940–41), while MPs moved smoothly next door to Church House after May 1941 bombs wrecked the Commons.',
    partBName: 'Whitehall Cabinet War Rooms & Fire Crews',
    partB: 'Describe one feature of London’s underground command or volunteer street defence (1940–45). [2 marks]',
    partBAnswer: 'One feature was protecting Britain’s global direction inside Whitehall’s Cabinet War Rooms beneath a five-foot steel-concrete slab and 24-hour Map Room, while 150,000+ fire-watchers and AFS crews battled fires around St Paul’s.',
    partCName: 'Dig for Victory Allotments in Public Spaces',
    partC: 'Describe one feature of the Dig for Victory campaign inside wartime London. [2 marks]',
    partCAnswer: 'One feature was turning royal parks, schoolyards, cleared bomb rubble, Victoria Park’s pig farm, Hyde Park onion strips, and the Tower of London’s moat into vegetable allotments—freeing precious railway wagons and ships for weapons and tanks.',
    followUpD: {
      badge: 'SOURCE C',
      subtitle: 'H.M. Office of Works Memorandum on Royal Parks Allotment Plots & Victoria Park Pig Club',
      date: 'March 1942',
      extract: 'Over four thousand three hundred war-emergency allotment strips now cross Hyde Park, Kensington Gardens, and Regent’s Park, while Victoria Park’s council piggery fattens ninety pigs solely upon salvaged canteen swill collected along Bethnal Green and Hackney terraces.',
      stem: 'How could you follow up Source C to find out more about how public spaces in London were used for food production during the Second World War?',
      followupTable: {
        detail: '“four thousand three hundred war-emergency allotment strips now cross Hyde Park... Victoria Park’s council piggery fattens ninety pigs”',
        question: 'What exact tonnage of potatoes, onions, and pork did Greater London public-park plots yield annually between 1940 and 1945?',
        source_type: 'Government records (Ministry of Agriculture & Fisheries annual Dig for Victory return sheets in TNA MAF 49) and LCC Parks Committee wartime harvest reports.',
        how_helps: 'MAF 49 statistics and LCC park reports establish real crop tonnage saved against U-boat shortages and confirm which boroughs converted bomb craters into plots.',
      },
    },
  },
  lesson_22: {
    partAName: 'Ministry of Information (MOI) Propaganda',
    partA: 'Describe one feature of how the British government used propaganda during the Blitz. [2 marks]',
    partAAnswer: 'One feature was Britain’s Ministry of Information (MOI) issuing uplifting posters ("Keep Calm and Carry On", "Carry On London"), upbeat cinema newsreels celebrating firemen and St Paul’s, and Fred Morley’s staged 1940 smiling milkman photo stepping past rubble.',
    partBName: 'Press Self-Censorship & Voluntary D-Notices',
    partB: 'Describe one feature of wartime censorship and how it affected civilians in London. [2 marks]',
    partBAnswer: 'One feature was avoiding crude arrests via confidential "D-Notices" and voluntary press self-censorship hiding South Hallsville’s school toll, Bethnal Green’s 173 deaths, and 1944 V2 coordinates—though secrecy bred bitter street rumours inside tubes.',
    partCName: 'KT 5.2 Local vs National Primary Archives',
    partC: 'Describe one feature that makes local council records or Mass Observation reports valuable for an enquiry into London during the Blitz. [2 marks]',
    partCAnswer: 'One feature of LCC Bomb Damage Maps (local council records) is that borough surveyors mapped every high-explosive and V1/V2 blast colour-coded strictly for practical repairs rather than propaganda, complementing anonymous volunteer Mass Observation diaries.',
    followUpD: {
      badge: 'SOURCE C',
      subtitle: 'Chief Press Censor’s Confidential D-Notice Circular to London Newspaper Editors (HMSO / TNA INF 1)',
      date: 'November 1944',
      extract: 'Editors will abstain rigidly from printing street names, railway stations, or Borough titles near south Thames explosions attributed officially to gas mains. Disclosing Deptford New Cross impact points aids German rocket battery range-correction onto Whitehall.',
      stem: 'How could you follow up Source C to find out more about how press censorship operated during the 1944–45 V2 attacks and how citizens reacted?',
      followupTable: {
        detail: '“Editors will abstain rigidly from printing street names... near south Thames explosions attributed officially to gas mains.”',
        question: 'When were strict V2 press bans finally lifted in early 1945, and how angrily did South Londoners react to official “flying gas mains” explanations?',
        source_type: 'Government records (Ministry of Information / Admiralty Press Censorship D-Notice files, TNA INF 1) paired with South London local newspapers & Mass Observation diaries.',
        how_helps: 'Matching INF 1 censor files against Mass Observation reports reveals both official timing of press relaxations and genuine public scepticism on streets.',
      },
    },
  },
};

function buildOption12SpecBox(ktNum) {
  const sec = SPEC_JSON.sections.find((s) => Number(s.eraNumber ?? s.keyTopicNumber) === Number(ktNum));
  const label = ktNum === 5 ? 'Section A: London & WWII (1939–45)' : `Key Topic ${ktNum}`;
  return {
    title: `Pearson Edexcel GCSE (1HI0/12) Topic Checklist • ${label}`,
    subtopics: (sec ? sec.topics : []).map((t) => ({
      title: String(t.title || '').replace(/^(?:\d+\.)?\d+\.?\s*/, '').trim(),
      items: (t.points || []).map((p) => String(p || '').trim()),
    })),
  };
}

function renderClassicFooter(pageNum, booklet, totalPages = 16) {
  if (pageNum === totalPages) {
    return `
      <div class="page-footer-strip">
        <span class="footer-page-num">Page ${pageNum} of ${totalPages}</span>
        <span class="footer-quip" style="text-align: right;">Edexcel &amp; Pearson Edexcel are registered trademarks of Pearson Education Ltd. Independent publication; not endorsed by Pearson.</span>
      </div>`;
  }
  const isEven = pageNum % 2 === 0;
  if (isEven) {
    return `
      <div class="page-footer-strip">
        <span class="footer-page-num">Page ${pageNum} of ${totalPages}</span>
        <span class="footer-quip" style="text-align: right;">${booklet.runningFooterLeft}</span>
      </div>`;
  }
  return `
      <div class="page-footer-strip">
        <span class="footer-quip" style="text-align: left;">${booklet.runningFooterRight}</span>
        <span class="footer-page-num">Page ${pageNum} of ${totalPages}</span>
      </div>`;
}

const ERA_METADATA = {
  medieval: {
    id: 'medieval',
    keyTopicNum: 1,
    isHistoricEnv: false,
    totalPages: 16,
    dateRange: 'c1250–c1500',
    title: 'Warfare in Medieval England, c1250–c1500',
    subtitle: 'Knights, Schiltrons, Longbows, Siege Cannon, Feudal Summons, Falkirk (1298) & Agincourt (1415)',
    runningFooterLeft: 'Pearson Edexcel GCSE History (1HI0/12) • Warfare and British society, c1250–present',
    runningFooterRight: 'Key Topic 1: Medieval Warfare and English Society, c1250–c1500',
    lessonIndices: [0, 1, 2, 3],
    anchorDates: [
      { date: '1285 & 1363', event: 'Statute of Winchester & Edward III Sunday archery-butt laws' },
      { date: '22 July 1298', event: 'Battle of Falkirk: Edward I pairs longbows & cavalry to break schiltrons' },
      { date: '1320s–1453', event: 'Gunpowder bombards like Mons Meg batter down stone castle walls' },
      { date: '1337–1381', event: 'Indenture contract armies funded by wool taxes spark 1381 revolt' },
      { date: '25 Oct 1415', event: 'Agincourt: Henry V’s ~6,000 archers behind stakes crush French cavalry' },
      { date: '1250–1500', event: 'Decline of the mounted knight while noble lords keep army command' },
    ],
    cover: {
      imgRel: '/images/warfare_british_society/l04_banner_agincourt_battle.jpg',
      isLandscape: true,
      alt: 'Late medieval chronicle illumination depicting knights and archers fighting at the Battle of Agincourt (1415)',
      photographer: 'Chroniques de Jean de Wavrin (Workshop)',
      date: 'c1470–1480',
      repository: 'British Library / Public Domain',
      heading: 'Longbows, Feudal Ties & Late Medieval Combat',
      para1: 'Between 1250 and 1500, cheap six-foot yew longbows, dense Scottish spear schiltrons, and gunpowder siege cannon overturned the mounted knight’s monopoly over English battlefields—turning yeomen footmen into decisive killers at Falkirk (1298) and Agincourt (1415).',
      para2: 'Off the field, kings shifted from 40-day unpaid feudal summons and Commissioners of Array to paid written indenture armies supported by compulsory archery laws, murage town walls, heavy wool taxes, purveyance seizures, and chevauchée raids.',
      title: 'The Battle of Agincourt (1415) — Illuminated Chronicle Miniature',
      discussionPrompt: 'Why did noble lords retain medieval army command even after foot archers and siege cannon displaced knights as battle-winners?',
      hubUrl: `${HUB_BASE}/?view=lessons&unit=warfare_british_society&lesson=lesson_1`,
    },
    centrefold: {
      subtitle: 'KEY TOPIC 1 MASTER TIMELINE (c1250–c1500)',
      titleLeft: 'Medieval Armies, Longbows, Schiltrons & Siege Cannon',
      titleRight: 'Feudal Duties to Paid Indentures, Falkirk (1298) & Agincourt (1415)',
      qrUrl: `${HUB_BASE}/?view=lessons&unit=warfare_british_society`,
      leftBoxes: [
        { boxNum: 1, date: 'c1250–1300', title: 'Mounted Knights & Schiltrons', kt: 'KT 1.1', leftCue: 'Social Hierarchy & Destriers', rightCue: 'Twelve-Foot Scots Spear Rings', teacherLeft: 'Barons anchored heavy lance charges while poorer peasants fought as billmen.', teacherRight: 'Dense hedgehogs of Scottish spears forced English knights to dismount.' },
        { boxNum: 2, date: '1285–1453', title: 'Longbows & Siege Cannon', kt: 'KT 1.1', leftCue: '100lb Yew Draw • 250 Yards', rightCue: 'Castles Yield to Mons Meg', teacherLeft: 'Archers loosed 10–15 iron bodkins per minute after compulsory Sunday training.', teacherRight: 'Heavy wrought-iron bombards ended long starvation castle sieges by 1450.' },
        { boxNum: 3, date: '1250–1381', title: 'Feudal Duty to Paid Indenture', kt: 'KT 1.2', leftCue: '40-Day Limit & Scutage Tax', rightCue: 'Indenture Contracts & Wool Tax', teacherLeft: 'Knights’ six-week service expired mid-campaign, driving desertion and bribes.', teacherRight: 'Royal clerks hired archers at 6d/day funded by taxes, sparking the 1381 revolt.' },
        { boxNum: 4, date: '1290–1450', title: 'Purveyance & Chevauchées', kt: 'KT 1.2', leftCue: 'Forced Food & Cart Seizures', rightCue: 'Raiding, Murage & Ransom', teacherLeft: 'Kings bought grain cheap by compulsory purveyance while raiders hit coasts.', teacherRight: 'Guilds profited from armour and murage tolls while villagers bore heavy taxes.' },
      ],
      rightBoxes: [
        { boxNum: 5, date: '11 Sept 1297', title: 'Stirling Bridge Shock', kt: 'KT 1.3', leftCue: 'Wallace Traps Cressingham', rightCue: 'Scots Spear Morale Rises', teacherLeft: 'William Wallace smashed Surrey’s divided English columns across a narrow bridge.', teacherRight: 'Victorious Guardian of Scotland marched south with fierce spear confidence.' },
        { boxNum: 6, date: '22 July 1298', title: 'Battle of Falkirk Turning Point', kt: 'KT 1.3', leftCue: 'Scots Horse Flee • Welsh Bows', rightCue: 'Combined Arms Crack Schiltrons', teacherLeft: 'Scottish nobles fled and Wallace’s static schiltrons stood locked on marsh turf.', teacherRight: 'Edward I paired longbow softening with cavalry charges through gaps.' },
        { boxNum: 7, date: 'Aug–Oct 1415', title: 'Harfleur Siege & Mud March', kt: 'KT 1.4', leftCue: 'Dysentery Halves Army', rightCue: 'Ploughed Wood Narrow Funnel', teacherLeft: 'Stagnant Harfleur ditches killed thousands before Henry V marched toward Calais.', teacherRight: 'Overconfident French nobility camped blocking a narrow 900-yard rain-soaked gap.' },
        { boxNum: 8, date: '25 Oct 1415', title: 'Battle of Agincourt Victory', kt: 'KT 1.4', leftCue: 'Sharpened Palisade Stakes', rightCue: '6,000 Archers Crush Nobles', teacherLeft: 'Longbowmen planted six-foot stakes forward and provoked impatient French charges.', teacherRight: 'Mired in wet ploughland, densely packed French men-at-arms fell in thousands.' },
      ],
    },
    workout: {
      kicker: 'Key Topic 1 Consolidation • Chronology & Causation',
      titleLeft: 'Sequencing Medieval Weapons, Recruitment & Battles (1250–1453)',
      specColLabel: 'Key Topic 1 Medieval Event (c1250–c1500)',
      titleRight: 'Cross-Period Similarity & Difference Practice [4 Marks Each]',
      chronologyItems: [
        { letter: 'A', event: 'Statute of Winchester enforces local weapon assessments & practice' },
        { letter: 'B', event: 'Edward I defeats William Wallace at Battle of Falkirk' },
        { letter: 'C', event: 'Early gunpowder bombards appear across English royal sieges' },
        { letter: 'D', event: 'Edward III uses paid indenture retinues & bans football for archery' },
        { letter: 'E', event: 'Poll taxes & purveyance complaints ignite 1381 Peasants’ Revolt' },
        { letter: 'F', event: 'Henry V captures Harfleur despite severe army dysentery' },
        { letter: 'G', event: 'English archers & sharpened stakes win Battle of Agincourt' },
        { letter: 'H', event: 'Heavy forged siege guns end French castle independence by 1453' },
      ],
      causeConsequenceRows: [
        { cause: 'CAUSE 1: Forty-day feudal service limits in Scottish & French wars', prompt: 'Explain why kings shifted to paid indentures & higher wool taxation...' },
        { cause: 'CAUSE 2: Welsh six-foot yew longbows firing 10–15 arrows per minute', prompt: 'Explain the military impact on mounted knights & dismounted tactics...' },
      ],
      drill1: {
        question: 'Explain one way in which recruitment of medieval armies (c1250–1320) changed by 1415. [4 marks]',
        clue: 'Contrast early feudal 40-day knight obligations and peasant arrayers with Edward III/Henry V’s centrally paid written indentures.',
      },
      drill2: {
        question: 'Explain one way in which Edward I’s tactics at Falkirk (1298) were similar to Henry V’s tactics at Agincourt (1415). [4 marks]',
        clue: 'Focus on disciplined Welsh/English longbowmen shattering enemy formations slowed by terrain and combined tactics.',
      },
    },
    miniMock: {
      title: 'Key Topic 1 Mastery Check • Medieval Warfare (c1250–c1500)',
      q3: { stem: 'Explain one way in which fighting a pitched battle in c1250 was different from fighting at Agincourt in 1415. [4 marks]' },
      q4: {
        tariff: 'Question 4 • Explain Why (12 Marks)',
        stem: 'Explain why English armies won decisive victories against larger forces at Falkirk (1298) and Agincourt (1415). [12 marks]',
        stimulus: ['Welsh and English longbowmen', 'commander leadership and terrain'],
      },
    },
  },
  early_modern: {
    id: 'early_modern',
    keyTopicNum: 2,
    isHistoricEnv: false,
    totalPages: 16,
    dateRange: 'c1500–c1700',
    title: 'Early Modern Warfare & Society, c1500–c1700',
    subtitle: 'Pike-and-Shot, Matchlocks to Flintlocks, Trained Bands, New Model Army, Civilians & Naseby (1645)',
    runningFooterLeft: 'Pearson Edexcel GCSE History (1HI0/12) • Warfare and British society, c1250–present',
    runningFooterRight: 'Key Topic 2: Early Modern Warfare in Britain, c1500–c1700',
    lessonIndices: [4, 5, 6, 7],
    anchorDates: [
      { date: '1558 & 1573', event: 'Militia Act & elite regional Trained Bands created under Elizabeth I' },
      { date: 'Feb 1645', event: 'Self-Denying Ordinance & Fairfax/Cromwell build New Model Army' },
      { date: '14 June 1645', event: 'Battle of Naseby: Rupert’s error & Cromwell’s horse crush Charles I' },
      { date: '1648–1657', event: 'Colchester siege starvation & Cromwell’s Major-Generals tax control' },
      { date: '1660–1689', event: 'Charles II’s Royal Guards & Bill of Rights Parliament army limit' },
      { date: 'c1670–1700', event: 'Flintlock muskets + ring/socket bayonets abolish 18-foot wooden pikes' },
    ],
    cover: {
      imgRel: '/images/warfare_british_society/l05_banner_de_gheyn_musketeer.jpg',
      isLandscape: false,
      alt: 'Jacob de Gheyn II engraving (1607) of a 17th-century musketeer priming a heavy matchlock musket',
      photographer: 'Jacob de Gheyn II (Wapenhandelinghe)',
      date: '1607',
      repository: 'Rijksmuseum / Public Domain',
      heading: 'Gunpowder Drill, Civil War & Professional Armies',
      para1: 'Across early modern Britain, pike-and-shot Spanish tercios blended 18-foot ash pikes with smoky matchlock musketeers before faster flintlock mechanisms and ring/socket bayonets united fire and cold steel cleanly in every footman’s hands by 1700.',
      para2: 'When failing shire Trained Bands stumbled into the 1642 English Civil Wars, Parliament forged the 22,000-strong New Model Army that won Naseby (1645)—while war taxes, free quarter, siege starvation, and Major-Generals seeded lasting distrust of peacetime standing armies.',
      title: '17th-Century Musketeer Priming Matchlock — Jacob de Gheyn II (1607)',
      discussionPrompt: 'How did Civil War taxation and Cromwell’s Major-Generals make English MPs guard control over standing armies permanently in 1689?',
      hubUrl: `${HUB_BASE}/?view=lessons&unit=warfare_british_society&lesson=lesson_5`,
    },
    centrefold: {
      subtitle: 'KEY TOPIC 2 MASTER TIMELINE (c1500–c1700)',
      titleLeft: 'Pike-and-Shot Warfare, Trained Bands & New Model Army',
      titleRight: 'Civil War Civilian Hardship, Standing Army & Battle of Naseby (1645)',
      qrUrl: `${HUB_BASE}/?view=lessons&unit=warfare_british_society`,
      leftBoxes: [
        { boxNum: 1, date: '1500s–1640', title: 'Tercios & Matchlock Muskets', kt: 'KT 2.1', leftCue: '18-Foot Ash Pikes Shield Fire', rightCue: 'Smouldering Rope & Iron Rest', teacherLeft: 'Heavy matchlocks misfired in rain and needed pikemen to hold off cavalry charges.', teacherRight: 'Dragoons on cheap horses dismounted with guns while artillery tore walls.' },
        { boxNum: 2, date: '1558–1642', title: 'Militia Act & Failing Bands', kt: 'KT 2.2', leftCue: 'London Elite vs Shire Drinking', rightCue: 'Forced Beggars Desert Musters', teacherLeft: 'Rural Trained Bands refused leaving home counties when 1642 war erupted.', teacherRight: 'Pressed vagrants deserted constantly, forcing a central national solution.' },
        { boxNum: 3, date: 'Feb 1645', title: 'Self-Denying Ord. & New Model', kt: 'KT 2.2', leftCue: 'Fairfax + Merit Cromwell Horse', rightCue: '22,000 Redcoats Paid On Time', teacherLeft: 'MPs stepped down so professional officers promoted talent above aristocratic birth.', teacherRight: 'Regular Westminster taxes kept troops paid, reducing village looting sharply.' },
        { boxNum: 4, date: '1642–1649', title: 'Civilians Under Civil War', kt: 'KT 2.3', leftCue: 'Assessments, Free Quarter & Plunder', rightCue: 'Clubmen Vigilantes Resist Troops', teacherLeft: 'Soldiers stayed uninvited in farmhouses while Clubmen armed clubs to block raids.', teacherRight: 'Around 4% of Britain’s population died from wounds and camp typhus fever.' },
      ],
      rightBoxes: [
        { boxNum: 5, date: '14 June 1645', title: 'Naseby Ridge & Sulby Hedges', kt: 'KT 2.4', leftCue: 'Reverse Slope Conceals Reserves', rightCue: 'Okey’s Dragoons Flank Royalists', teacherLeft: 'Fairfax pulled footmen down the ridge to hide Parliament’s extra manpower.', teacherRight: 'Dismounted dragoons behind hedges raked Rupert’s advancing Royalist right wing.' },
        { boxNum: 6, date: '14 June 1645', title: 'Rupert’s Blunder & Ironsides', kt: 'KT 2.4', leftCue: 'Rupert Rides Off After Baggage', rightCue: 'Cromwell Wheels Into Foot Flank', teacherLeft: 'After routing Ireton, Prince Rupert looted supply carts while infantry fought hard.', teacherRight: 'Halt-disciplined Ironsides broke Langdale and slammed Charles I’s veteran foot.' },
        { boxNum: 7, date: '1648–1657', title: 'Colchester Siege & Major-Generals', kt: 'KT 2.3', leftCue: 'Starved Town Eats Cats & Soap', rightCue: 'Peacetime Military Tax Hate', teacherLeft: 'Three-month 1648 Colchester blockade ruined weavers’ livelihoods permanently.', teacherRight: 'Cromwell’s 1655 Major-Generals’ rule convinced Britons to fear army rule.' },
        { boxNum: 8, date: '1660–1700', title: 'Standing Army, Flintlocks & Bayonets', kt: 'KT 2.1/3', leftCue: '1689 Bill of Rights Army Ban', rightCue: 'Flintlocks + Ring Bayonets End Pikes', teacherLeft: 'Parliament restricted peacetime armies permanently via annual Mutiny Act funds.', teacherRight: 'Spring-spark flintlocks and hollow socket bayonets doubled musket fire rates.' },
      ],
    },
    workout: {
      kicker: 'Key Topic 2 Consolidation • Chronology & Causation',
      titleLeft: 'Sequencing Firearms Evolution, New Model Army & Civil War (1558–1700)',
      specColLabel: 'Key Topic 2 Early Modern Event (c1500–c1700)',
      titleRight: 'Cross-Period Similarity & Difference Practice [4 Marks Each]',
      chronologyItems: [
        { letter: 'A', event: 'Militia Act assigns shire Lords Lieutenant to muster levies' },
        { letter: 'B', event: 'Trained Bands organised cleanly as selective local defence' },
        { letter: 'C', event: 'English Civil Wars reveal shire levy & aristocratic failures' },
        { letter: 'D', event: 'Self-Denying Ordinance establishes 22,000-man New Model Army' },
        { letter: 'E', event: 'Cromwell’s cavalry discipline secures Parliament victory at Naseby' },
        { letter: 'F', event: 'Colchester siege starves Essex cloth-workers across 1648' },
        { letter: 'G', event: 'Major-Generals impose moral taxes & spark standing army fear' },
        { letter: 'H', event: 'Flintlocks & socket bayonets eliminate pikes; 1689 Bill of Rights' },
      ],
      causeConsequenceRows: [
        { cause: 'CAUSE 1: Self-Denying Ordinance & central Westminster taxation (1645)', prompt: 'Explain why discipline, merit promotion & reliability rose above shire levies...' },
        { cause: 'CAUSE 2: Flintlock spark locks combined with hollow socket bayonets', prompt: 'Explain why 18-foot wooden pikes vanished from British infantry by 1700...' },
      ],
      drill1: {
        question: 'Explain one way in which recruiting and training the New Model Army (1645) differed from medieval armies (c1250–1500). [4 marks]',
        clue: 'Compare 40-day feudal retainers promoted by noble birth with merit-promoted, centrally paid New Model troops drilling year-round.',
      },
      drill2: {
        question: 'Explain one way in which civilians suffered similarly during Medieval (c1250–1500) and Civil War campaigns (1642–51). [4 marks]',
        clue: 'Compare purveyance and army plunder/chevauchée raids with Civil War free quarter, Monthly Assessments, and town sieges.',
      },
    },
    miniMock: {
      title: 'Key Topic 2 Mastery Check • Early Modern Warfare (c1500–c1700)',
      q3: { stem: 'Explain one way in which infantry combat in 1645 differed from infantry combat by 1700. [4 marks]' },
      q4: {
        tariff: 'Question 4 • Explain Why (12 Marks)',
        stem: 'Explain why Parliament’s New Model Army won a decisive victory at the Battle of Naseby (1645). [12 marks]',
        stimulus: ['Oliver Cromwell and disciplined Ironsides', 'Prince Rupert’s cavalry indiscipline'],
      },
    },
  },
  '18th_19th': {
    id: '18th_19th',
    keyTopicNum: 3,
    isHistoricEnv: false,
    totalPages: 16,
    dateRange: 'c1700–c1900',
    title: '18th- & 19th-Century Warfare, c1700–c1900',
    subtitle: 'Industrial Weapons, Purchase & Cardwell Reforms, Fenton & Russell, Waterloo (1815) & Balaclava (1854)',
    runningFooterLeft: 'Pearson Edexcel GCSE History (1HI0/12) • Warfare and British society, c1250–present',
    runningFooterRight: 'Key Topic 3: Industrial Warfare & Society, c1700–c1900',
    lessonIndices: [8, 9, 10, 11],
    anchorDates: [
      { date: '18 June 1815', event: 'Waterloo: Wellington’s reverse ridge & Prussian flank defeat Napoleon' },
      { date: '1851–1866', event: 'Minié conical bullets & breech-loaders triple accurate infantry fire' },
      { date: '25 Oct 1854', event: 'Balaclava: Thin Red Line holds while misread order dooms Light Brigade' },
      { date: '1854–1856', event: 'Russell’s Times telegraph reports & Roger Fenton’s Crimea photos' },
      { date: '1868–1871', event: 'Cardwell ends officer commission purchase, cuts service & pairs units' },
      { date: '1881–1884', event: 'Childers links county regiments & Hiram Maxim invents machine gun' },
    ],
    cover: {
      imgRel: '/images/warfare_british_society/l11_banner_waterloo_sadler.jpg',
      isLandscape: true,
      alt: 'Oil painting by William Sadler II showing British squares and cavalry fighting amid smoke at Waterloo (1815)',
      photographer: 'William Sadler II',
      date: 'c1815–1820',
      repository: 'Public Domain',
      heading: 'Steel Factories, Crimean Reporting & Army Reform',
      para1: 'Between 1700 and 1900, Bessemer steel, rifled Minié bullets, brass-cartridge breech-loaders, electric telegraphs, and steam troop railways magnified battlefield firepower across European fronts—even as Waterloo still depended on smoothbore Brown Bess squares.',
      para2: 'Off the line, Crimea’s Balaclava Light Brigade disaster, William Howard Russell’s biting Times dispatches, and Roger Fenton’s photographs shattered gentleman-amateur traditions—driving Edward Cardwell’s 1868–81 reforms abolishing commission purchase and flogging.',
      title: 'Battle of Waterloo (18 June 1815) — Oil Painting by William Sadler II',
      discussionPrompt: 'Why did telegraph cables and newspaper war reporting transform Victorian army accountability faster than any earlier conflict?',
      hubUrl: `${HUB_BASE}/?view=lessons&unit=warfare_british_society&lesson=lesson_9`,
    },
    centrefold: {
      subtitle: 'KEY TOPIC 3 MASTER TIMELINE (c1700–c1900)',
      titleLeft: 'Industrial Weapons, Logistics, Reporting & Cardwell Reforms',
      titleRight: 'Battle of Waterloo (1815) vs Battle of Balaclava (1854)',
      qrUrl: `${HUB_BASE}/?view=lessons&unit=warfare_british_society`,
      leftBoxes: [
        { boxNum: 1, date: '1700–1866', title: 'Muskets to Minié & Breech-Loaders', kt: 'KT 3.1', leftCue: 'Brown Bess Smoothbore (100yd)', rightCue: 'Conical Minié (900yd) & Martini', teacherLeft: 'Napoleonic flintlocks stayed inaccurate past 80 yards and reloaded slowly standing.', teacherRight: 'Mass-produced steel Minié rifles and breech-loaders killed fast while lying prone.' },
        { boxNum: 2, date: '1850s–1890s', title: 'Railways, Telegraph & Maxim Gun', kt: 'KT 3.1', leftCue: 'Balaclava Track & Bessemer Guns', rightCue: 'Smokeless Powder & Brass Shells', teacherLeft: 'Steam ships, telegraph lines, and Crimea’s 7-mile railway fed siege artillery nonstop.', teacherRight: 'Percussion artillery and Maxim’s automatic gun heralded deadly industrial war.' },
        { boxNum: 3, date: '1854–1856', title: 'Crimea Press & Photography', kt: 'KT 3.2', leftCue: 'W.H. Russell’s Times Telegraphs', rightCue: 'Roger Fenton’s Glass-Plate Photos', teacherLeft: 'Russell exposed freezing rags and officer chaos at Scutari to middle-class voters.', teacherRight: 'Queen Victoria’s photographer showed real camps—though dodging harsh corpses.' },
        { boxNum: 4, date: '1868–1881', title: 'Cardwell & Childers Reforms', kt: 'KT 3.2', leftCue: 'Purchase Ends (1871) & Short Service', rightCue: '1881 Flogging Abolished Permanently', teacherLeft: 'Edward Cardwell replaced 21-year life terms and aristocratic rank buying by merit.', teacherRight: 'Paired territorial county regiments tied recruiting proudly to local towns.' },
      ],
      rightBoxes: [
        { boxNum: 5, date: '18 June 1815', title: 'Waterloo Reverse-Slope Trap', kt: 'KT 3.3', leftCue: 'Wellington Shields Men From Shot', rightCue: 'Hougoumont & La Haye Held', teacherLeft: 'Pulling infantry back behind Mont Saint Jean crest dodged Napoleon’s cannon.', teacherRight: 'Allied redcoats fought all afternoon holding key fortified Belgian stone farms.' },
        { boxNum: 6, date: '18 June 1815', title: 'Squares & Blücher Clinch Waterloo', kt: 'KT 3.3', leftCue: 'Hollow Bayonet Hedgehogs Defeat Ney', rightCue: 'Prussian Arrival Breaks Imperial Guard', teacherLeft: 'French cavalry circled bristling four-rank squares helplessly without infantry help.', teacherRight: 'Maitland’s Guards and Blücher’s Prussians shattered Napoleon’s last assault.' },
        { boxNum: 7, date: '25 Oct 1854', title: 'Balaclava: Thin Red Line & Heavies', kt: 'KT 3.4', leftCue: '93rd Highlanders Minié Volley', rightCue: 'Scarlett’s Heavy Brigade Breaks Hill', teacherLeft: 'Colin Campbell’s two-deep Highlanders repulsed Russian horse at 600+ yards.', teacherRight: 'Uphill Heavy Brigade charge pushed superior Russian cavalry cleanly backwards.' },
        { boxNum: 8, date: '25 Oct 1854', title: 'Charge of the Light Brigade', kt: 'KT 3.4', leftCue: 'Raglan Cliff View vs Lucan Valley', rightCue: 'Nolan Points Into Valley of Death', teacherLeft: 'Ambiguous scribbled ink note ordered saving guns on Causeway Heights, not North Valley.', teacherRight: '673 brave riders charged under triple crossfire; 110+ killed, horses ruined.' },
      ],
    },
    workout: {
      kicker: 'Key Topic 3 Consolidation • Chronology & Causation',
      titleLeft: 'Sequencing Waterloo, Industrial Arms, Balaclava & Cardwell (1815–1884)',
      specColLabel: 'Key Topic 3 Industrial Event (c1700–c1900)',
      titleRight: 'Cross-Period Similarity & Difference Practice [4 Marks Each]',
      chronologyItems: [
        { letter: 'A', event: 'Wellington & Blücher shatter Napoleon at Waterloo using Brown Bess' },
        { letter: 'B', event: 'Conical Minié rifle bullets extend accurate infantry range past 900 yds' },
        { letter: 'C', event: 'W.H. Russell telegraphs devastating Crimean supply reports to London' },
        { letter: 'D', event: 'Highlanders’ Thin Red Line & Light Brigade blunder at Balaclava' },
        { letter: 'E', event: 'Roger Fenton brings wet-plate glass photography onto Crimean battlefields' },
        { letter: 'F', event: 'Snider-Enfield & Martini-Henry brass breech-loaders speed prone fire' },
        { letter: 'G', event: 'Cardwell ends commission purchase & replaces 21-year life enlistment' },
        { letter: 'H', event: 'Peacetime flogging banned & county regiments created under Childers' },
      ],
      causeConsequenceRows: [
        { cause: 'CAUSE 1: Russell’s Crimean Times reports & Light Brigade scandal', prompt: 'Explain how public anger pressured Cardwell to reform purchase & recruits...' },
        { cause: 'CAUSE 2: Bessemer steel factories, Minié rifling & brass breech cartridges', prompt: 'Explain how infantry tactics had to move beyond upright Napoleonic lines...' },
      ],
      drill1: {
        question: 'Explain one way in which reporting of British wars changed between Waterloo (1815) and the Crimean War (1854–56). [4 marks]',
        clue: 'Contrast delayed officer letters/oil paintings with W.H. Russell’s rapid electric telegraph criticisms and Roger Fenton’s camera.',
      },
      drill2: {
        question: 'Explain one way in which officer recruitment before 1871 differed from Cardwell’s post-1871 British army. [4 marks]',
        clue: 'Compare aristocratic wealth purchasing ranks and 21-year pauper enlistment with competitive exams, short service, and merit promotion.',
      },
    },
    miniMock: {
      title: 'Key Topic 3 Mastery Check • Industrial Warfare (c1700–c1900)',
      q3: { stem: 'Explain one way in which infantry weapons by 1871 differed from those used by Wellington’s soldiers in 1815. [4 marks]' },
      q4: {
        tariff: 'Question 4 • Explain Why (12 Marks)',
        stem: 'Explain why Edward Cardwell’s army reforms (1868–74) transformed recruitment and training in the British army. [12 marks]',
        stimulus: ['purchase of officer commissions', 'Crimean war reporting by W.H. Russell'],
      },
    },
  },
  modern: {
    id: 'modern',
    keyTopicNum: 4,
    isHistoricEnv: false,
    totalPages: 16,
    dateRange: 'c1900–present',
    title: 'Modern Warfare & British Society, c1900–present',
    subtitle: 'Tanks, Radar, Nuclear Weapons, Conscription, COs, Women, DORA, Somme (1916) & Iraq (2003)',
    runningFooterLeft: 'Pearson Edexcel GCSE History (1HI0/12) • Warfare and British society, c1250–present',
    runningFooterRight: 'Key Topic 4: Modern Warfare and British Society, c1900–present',
    lessonIndices: [12, 13, 14, 15],
    anchorDates: [
      { date: '1914 & 1916', event: 'DORA Home Front laws (1914) & Compulsory Male Conscription (1916)' },
      { date: '1 July 1916', event: 'Somme Day One (57,470 casualties); Mark I tanks debut September 1916' },
      { date: '1939–1945', event: 'Fairer CO tribunals, Chain Home radar, rationing & 1941 women draft' },
      { date: '1948–1960', event: 'Peacetime National Service conscription ends; all-pro force follows' },
      { date: '1958–1980s', event: 'Hydrogen-bomb dread & Protect and Survive spark mass CND marches' },
      { date: 'March 2003', event: 'High-tech Iraq War sparks million-strong London march & insurgency' },
    ],
    cover: {
      imgRel: '/images/warfare_british_society/l13_banner_mark_iv_tank.jpg',
      isLandscape: true,
      alt: 'British First World War Mark IV tank crossing mud with side gun sponson',
      photographer: 'Official War Office / IWM',
      date: 'c1917–1918',
      repository: 'Imperial War Museum / Public Domain',
      heading: 'Total War, Atomic Deterrence & 24-Hour TV',
      para1: 'After 1900, rapid science compressed lethal change into decades: Vickers machine guns, poison gas, and Mark I tanks on Somme trenches gave way to Chain Home radar, jet fighters, Cold War Trident nuclear submarines, and 2003 Iraq precision satellite drones.',
      para2: 'Society was pulled completely into Total War via 1916/1939 conscription, women’s factory and military corps, rationing, and DORA—before nuclear dread and uncensored 24-hour war television fuelled public casualty aversion and mass anti-war protests.',
      title: 'British Mark IV Lozenge Tank — Mechanised Western Front Combat',
      discussionPrompt: 'How did the arrival of uncensored television and digital reporting after 1960 alter politicians’ freedom to sustain unpopular wars?',
      hubUrl: `${HUB_BASE}/?view=lessons&unit=warfare_british_society&lesson=lesson_13`,
    },
    centrefold: {
      subtitle: 'KEY TOPIC 4 MASTER TIMELINE (c1900–PRESENT)',
      titleLeft: 'Modern Combat Tech, Conscription, Women & Home Front',
      titleRight: 'Cold War Media, Somme Attrition (1916) & Iraq (2003)',
      qrUrl: `${HUB_BASE}/?view=lessons&unit=warfare_british_society`,
      leftBoxes: [
        { boxNum: 1, date: '1914–1945', title: 'Tanks, Air Power & Radar', kt: 'KT 4.1', leftCue: 'Trench Gas, Aircraft & Mark I', rightCue: 'Chain Home, Enigma & Jets', teacherLeft: 'Steel tanks crushed wire in 1916 while warplanes grew into strategic bombers.', teacherRight: 'Early coastal radar + codebreakers won the 1940 Battle of Britain.' },
        { boxNum: 2, date: '1916–1960', title: 'Conscription & Objectors', kt: 'KT 4.2', leftCue: '1916 Act -> Dartmoor Co’s', rightCue: '1939 Civilian Courts + Women', teacherLeft: 'WWI military bullies sent 1,500+ absolutist COs to hard jail until 1926.', teacherRight: 'WWII civilian tribunals steered 60k COs peacefully; 1941 drafted women.' },
        { boxNum: 3, date: '1914–1945', title: 'DORA, Munitionettes & Rationing', kt: 'KT 4.2', leftCue: '900k Shell Fillers & WAAC/WRNS', rightCue: 'U-Boat Food Cards & Censorship', teacherLeft: 'Women transformed TNT munitions and army/RAF support roles nationwide.', teacherRight: 'Atlantic U-boats enforced strict wheat/sugar rations and MOI uplift films.' },
        { boxNum: 4, date: '1945–Present', title: 'Nuclear Dread & Live TV Scrutiny', kt: 'KT 4.1/2', leftCue: 'Polaris/Trident + CND Marches', rightCue: '1M Iraq Protesters Under Live TV', teacherLeft: 'H-bomb fears and Protect & Survive pushed voters onto CND Aldermaston roads.', teacherRight: 'Instant Vietnam/Baghdad footage triggered moral casualty aversion and marches.' },
      ],
      rightBoxes: [
        { boxNum: 5, date: '1 July 1916', title: 'Somme: Uncut Wire & Pals Losses', kt: 'KT 4.3', leftCue: 'Weak Shells Spare Chalk Bunkers', rightCue: '57,470 British Day One Toll', teacherLeft: 'Ten-day dud-heavy bombardment left deep German machine-gun teams intact.', teacherRight: 'Accrington and Leeds Pals walked slowly into devastating sweeping crossfire.' },
        { boxNum: 6, date: '1916–1918', title: 'Haig Debate & Combined Arms', kt: 'KT 4.3', leftCue: '“Lions Led by Donkeys” Charge', rightCue: 'Verdun Relief & 1918 Victory', teacherLeft: 'Critics attack Day One rigidity; defenders stress strategic pressure on Verdun.', teacherRight: 'Creeping barrages, aerial spotting, and tanks won the 1918 Hundred Days.' },
        { boxNum: 7, date: 'March 2003', title: 'Iraq War Tech & Pro Coalition', kt: 'KT 4.4', leftCue: 'B-2 Stealth, Challenger & JDAMs', rightCue: '21-Day Conventional Tank Sweep', teacherLeft: 'Networked GPS precision and air supremacy defeated regular armies cleanly.', teacherRight: '46,000 pro volunteer Britons faced zero conscription yet deep home protest.' },
        { boxNum: 8, date: '2003–2016', title: 'Basra Insurgency & Chilcot Verdict', kt: 'KT 4.4', leftCue: 'IED Roadside Traps & Militia', rightCue: 'Faulty WMD Evidence Exposed', teacherLeft: 'Disbanded militias fought asymmetric urban bombs and kidnappings till 2009.', teacherRight: 'The 2016 Chilcot Report judged military intelligence had been flawed and rushed.' },
      ],
    },
    workout: {
      kicker: 'Key Topic 4 Consolidation • Chronology & Causation',
      titleLeft: 'Sequencing Modern Weapons, Conscription, Somme & Iraq (1914–2016)',
      specColLabel: 'Key Topic 4 Modern Event (c1900–present)',
      titleRight: 'Cross-Period Similarity & Difference Practice [4 Marks Each]',
      chronologyItems: [
        { letter: 'A', event: 'DORA gives Britain sweeping control over pubs, docks & censorship' },
        { letter: 'B', event: 'Military Service Act introduces mandatory WWI male conscription' },
        { letter: 'C', event: 'Day One of the Somme inflicts 57,470 casualties before tanks debut' },
        { letter: 'D', event: 'Chain Home radar shields RAF fighters during 1940 Battle of Britain' },
        { letter: 'E', event: 'Britain drafts unmarried women & introduces calmer CO tribunals' },
        { letter: 'F', event: 'Peacetime National Service ends permanently in favour of pros' },
        { letter: 'G', event: 'CND Aldermaston marches protest British H-bomb & Trident deterrence' },
        { letter: 'H', event: 'Over 1 million march in London; GPS strikes topple Iraq swiftly' },
      ],
      causeConsequenceRows: [
        { cause: 'CAUSE 1: Mass WWI volunteer deaths at Loos & industrial attrition (1915–16)', prompt: 'Explain why voluntary Pals recruitment gave way to total conscription & women workers...' },
        { cause: 'CAUSE 2: Uncensored live satellite television reporting after 1965–2003', prompt: 'Explain why British voters turned far more sceptical & casualty-averse...' },
      ],
      drill1: {
        question: 'Explain one way in which fighting at Waterloo (1815) or Balaclava (1854) differed from fighting on the Somme (1916). [4 marks]',
        clue: 'Contrast single-day upright squares/cavalry clashes with months of deep subterranean industrial trench attrition, wire, and aircraft.',
      },
      drill2: {
        question: 'Explain one way in which attitudes toward Conscientious Objectors changed between 1916 and 1939–45. [4 marks]',
        clue: 'Contrast 1916 army tribunals, white feathers, and Dartmoor prison against calm 1939 civilian courts placing COs into ambulance/farm roles.',
      },
    },
    miniMock: {
      title: 'Key Topic 4 Mastery Check • Modern Warfare (c1900–present)',
      q3: { stem: 'Explain one way in which the recruitment and role of British armies in 1916 was different from in the Iraq War (2003). [4 marks]' },
      q4: {
        tariff: 'Question 4 • Explain Why (12 Marks)',
        stem: 'Explain why British society was impacted so profoundly by warfare between 1914 and 1945. [12 marks]',
        stimulus: ['recruitment of women', 'rationing and enemy air raids'],
      },
    },
  },
  london_ww2: {
    id: 'london_ww2',
    keyTopicNum: 5,
    isHistoricEnv: true,
    totalPages: 28,
    dateRange: '1939–1945',
    title: 'London and the Second World War, 1939–45',
    subtitle: 'East End Docks, Blitz & V2s, Tube Shelters, Bethnal Green, Daily Survival, Royals & Section A Sources',
    runningFooterLeft: 'Pearson Edexcel GCSE History (1HI0/12) • Paper 1 Section A Historic Environment',
    runningFooterRight: 'Key Topic 5: London and the Second World War, 1939–45',
    lessonIndices: [16, 17, 18, 19, 20, 21],
    anchorDates: [
      { date: '1 Sept 1939', event: 'Operation Pied Piper evacuates ~600,000 London children by rail' },
      { date: '7 Sept 1940', event: 'Black Saturday: 348 Luftwaffe bombers ignite East End docks' },
      { date: '14 Oct 1940', event: 'South Hallsville School hit kills 400–600 waiting for buses' },
      { date: '29 Dec 1940', event: 'Second Great Fire of London: water mains fail; fire-watchers save St Paul’s' },
      { date: '3 March 1943', event: 'Bethnal Green Tube crush kills 173 shelterers after Z-rocket roar' },
      { date: '25 Nov 1944', event: 'Supersonic V2 rocket hits Woolworths Deptford killing 168 shoppers' },
    ],
    cover: {
      imgRel: '/images/warfare_british_society/l18_banner_black_saturday_docks.jpg',
      isLandscape: true,
      alt: 'Bombed London corner building sheared open with rubble and an AFS pump following 1940 Blitz bombing',
      photographer: 'Ministry of Information / IWM',
      date: 'September 1940',
      repository: 'Imperial War Museum (Public Domain)',
      heading: 'Frontline Capital: Survival, Courage & Source Evidence',
      para1: 'Occupied French airfields left London’s East End docks—handling over 40% of UK imports—just 30 minutes from German bombers. Between 1939 and 1945, Londoners endured Pied Piper evacuation, Black Saturday firestorms, flooding Anderson shelters, deep Tube bunks, and 1944–45 V1/V2 rockets.',
      para2: 'Explore Stepney activism at "Mickey’s Shelter", heartbreaking tragedies at South Hallsville and Bethnal Green, everyday resilience across Wapping and West End concerts, and Buckingham Palace solidarity alongside MOI propaganda and local Section A archives.',
      title: 'Bombed London Street & AFS Engine During the 1940 Blitz (IWM)',
      discussionPrompt: 'How does combining Mass Observation diaries, Stepney ARP council records, and staged MOI propaganda uncover the true story of Blitz morale?',
      hubUrl: `${HUB_BASE}/?view=lessons&unit=warfare_british_society&lesson=lesson_17`,
    },
    spineNodes: [
      { num: 1, date: 'Sept 1939–40', title: 'Target London & Evacuation', kt: 'KT 5.1', leftCue: '43% UK Imports & Moonlit Thames', rightCue: 'Pied Piper, Gas Masks & Flooding', teacherLeft: 'Calais airfields put dense Stepney docks and gasworks inside short 30-min raids.', teacherRight: 'Half of ~600,000 child evacuees drifted home before dry Andersons flooded in East London.' },
      { num: 2, date: 'Sept 1940–45', title: 'Blitz Fires, V1s & Deptford V2', kt: 'KT 5.1', leftCue: 'Black Saturday & Magnesium Fires', rightCue: '2,400 V1s & 168 Killed at Deptford', teacherLeft: '57 continuous Blitz nights and St Paul’s firestorm ended when bombers shifted east in May 1941.', teacherRight: 'Noisy Doodlebugs cut out silently before 3,500-mph V2s struck Deptford Woolworths.' },
      { num: 3, date: '1940–1943', title: 'Tubes, Mickey’s Shelter & Disasters', kt: 'KT 5.1', leftCue: '177k Tube Sleepers & Tilbury Arches', rightCue: 'South Hallsville & Bethnal Green (173)', teacherLeft: 'Penny tickets and "Mickey" Davis forced Horder sanitation reforms across Stepney vaults.', teacherRight: 'Direct school hits and a terrifying dark stair stumble exposed official shelter flaws.' },
      { num: 4, date: '1939–1945', title: 'Daily Work, Blackout & Leisure', kt: 'KT 5.1', leftCue: '9,169 Blackout Deaths & Wapping Kids', rightCue: 'Myra Hess, Coward & Café de Paris', teacherLeft: '"Business As Usual" shops, blackout kerbs, and Wapping families kept docks moving.', teacherRight: 'Cinemas, National Gallery concerts, pubs, and dancehalls lifted spirits despite bombs.' },
      { num: 5, date: '1940–1945', title: 'Royals, Bunker & Dig for Victory', kt: 'KT 5.1', leftCue: '9 Palace Hits & Churchill Slab Bunker', rightCue: 'Victoria Park Pigs & St Paul’s Crew', teacherLeft: 'George VI stayed amid 9 Palace hits while Churchill led Britain from deep Whitehall.', teacherRight: 'Royal parks fed vegetables while 150,000 rooftop fire-watchers doused magnesium sticks.' },
      { num: 6, date: '1940–1945', title: 'MOI Morale, Censorship & Archives', kt: 'KT 5.1/2', leftCue: 'Milkman Spin vs Voluntary D-Notices', rightCue: 'LCC Bomb Maps & Mass Observation', teacherLeft: 'Staged MOI optimism masked Bethnal Green and V2 sites—often breeding local rumours.', teacherRight: 'Pairing 4 local + 5 national KT5.2 source types underpins Paper 1 Section A.' },
    ],
  },
};

function buildLessonConfig(lesson, globalIdx, idxInKt, ktNum) {
  const code = ktNum === 5 ? `KT 5.${idxInKt + 1}` : `KT ${ktNum}.${idxInKt + 1}`;
  const isSecA = ktNum === 5;
  const startPage = isSecA ? 4 + idxInKt * 4 : idxInKt === 3 ? 10 : 2 + idxInKt * 2;
  const endPage = isSecA ? startPage + 3 : startPage + 1;
  const pages = `pp. ${startPage}–${endPage}`;
  const textbookPages = `pp. ${4 + idxInKt * 2}–${5 + idxInKt * 2}`;
  const subTitle = lesson.title
    .replace(/^(?:KT|Key Topic)\s*\d+(?:\.\d+[a-b]?)?\s*:?\s*/i, '')
    .trim();
  const qs = (lesson.exam_practice && lesson.exam_practice.questions) || [];
  const provPill = PROVENANCE_PILL_ROTATION[idxInKt % PROVENANCE_PILL_ROTATION.length];

  const stages = (lesson.workbook_stages || []).map((st, sIdx) => ({
    step: sIdx + 1,
    date: st.date || st.dates || '',
    theme: st.theme || '',
    question: st.questionHeading || st.question,
  }));

  if (isSecA) {
    const q1 = qs.find((q) => q.type === 'features_4m' || q.marks === 4) || {};
    const q2a = qs.find((q) => q.type === 'source_utility_8m' || q.type === 'utility_8m' || q.marks === 8) || {};
    const q2b = qs.find((q) => q.type === 'followup_4m') || qs[2] || {};
    const extra = LONDON_WW2_4P_EXTRAS[lesson.id];

    const q2aSrcA = (q2a.sources && q2a.sources[0]) || {};
    const q2aSrcB = (q2a.sources && q2a.sources[1]) || {};

    return {
      isHistoricEnv: true,
      code,
      startPage,
      endPage,
      pages,
      lessonId: lesson.id,
      inquiryQuestion: lesson.enquiry || lesson.enquiry_question,
      subTitle,
      textbookPages,
      provPill,
      spineMode: lesson.spine_mode || 'chronological',
      stages,
      vocabBank: getShuffledVocab10(globalIdx),
      sourceA: {
        id: q2aSrcA.id,
        title: q2aSrcA.title || 'Source A',
        provenance: q2aSrcA.citation || q2aSrcA.provenance || '',
        caption: q2aSrcA.caption || '',
        image: q2aSrcA.image || q2aSrcA.src || null,
        text: stripTags(q2aSrcA.content || q2aSrcA.text || ''),
      },
      sourceB: {
        id: q2aSrcB.id,
        title: q2aSrcB.title || 'Source B',
        provenance: q2aSrcB.citation || q2aSrcB.provenance || '',
        image: q2aSrcB.image || q2aSrcB.src || null,
        text: stripTags(q2aSrcB.content || q2aSrcB.text || ''),
      },
      q1: {
        intro: 'Describe one feature of each aspect of London and the Second World War, 1939–45:',
        partA: extra.partA,
        partB: extra.partB,
        partC: extra.partC,
        features: [
          { name: extra.partAName, answer: extra.partAAnswer },
          { name: extra.partBName, answer: extra.partBAnswer },
          { name: extra.partCName, answer: extra.partCAnswer },
        ],
        model: q1.model || '',
      },
      q2a: {
        stem: `${cleanQuestionStem(q2a.question || '')} [8 marks]`,
        model: (q2a.model_tiers && q2a.model_tiers.tier_8m && q2a.model_tiers.tier_8m.text) || q2a.model || '',
      },
      q2b: {
        stem: `${cleanQuestionStem(q2b.question || '')} [4 marks]`,
        model: q2b.model || '',
      },
      followUpC: {
        badge: 'SOURCE B (FOLLOW-UP)',
        subtitle: stripTags(q2aSrcB.title || 'Source B').replace(/^Source\s+[A-Z]:\s*/i, ''),
        date: q2aSrcB.provenance || '1939–45 Archive',
        extract: stripTags(q2aSrcB.content || q2aSrcB.text || ''),
        stem: cleanQuestionStem(q2b.question || '').replace(/^2\(b\)\.?\s*Study Source [A-D]\.\s*/i, '').replace(/\s*Complete all four parts.*$/i, ''),
        followupTable: q2b.followup_rows || {},
      },
      followUpD: extra.followUpD,
    };
  }

  const q3 = qs.find((q) => q.marks === 4) || qs[0] || {};
  const q12 = qs.find((q) => q.marks === 12);
  const q16 = qs.find((q) => q.marks === 16);
  const chosenExt = q12 || q16 || qs[1] || {};
  const isEval = Number(chosenExt.marks) === 16;

  return {
    isHistoricEnv: false,
    code,
    startPage,
    endPage,
    pages,
    lessonId: lesson.id,
    inquiryQuestion: lesson.enquiry || lesson.enquiry_question,
    subTitle,
    textbookPages,
    provPill,
    spineMode: lesson.spine_mode || 'chronological',
    stages,
    vocabBank: getShuffledVocab10(globalIdx),
    q3: {
      isDifference: /different/i.test(q3.question || ''),
      question: `${cleanQuestionStem(q3.question || '')} [4 marks]`,
      wagoll: (q3.model_tiers && q3.model_tiers.tier_4m && q3.model_tiers.tier_4m.text) || q3.model || '',
    },
    extended: isEval
      ? {
          type: 'evaluative_16',
          marks: 16,
          extLabel: 'Q5/Q6 Essay',
          scoreBoxText: 'Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 16 (+4 SPaG)',
          tariff: 'Question 5 / 6 &bull; Evaluative Judgement (30 mins &bull; 16 Marks + 4 SPaG)',
          stem: `${cleanQuestionStem(chosenExt.question)} [16 marks + 4 SPaG]`,
          stimulus: chosenExt.stimulus || chosenExt.bullet_points || [],
          wagoll: (chosenExt.model_tiers && chosenExt.model_tiers.tier_l4 && chosenExt.model_tiers.tier_l4.text) || chosenExt.model || '',
        }
      : {
          type: 'explain_12',
          marks: 12,
          extLabel: 'Q4 Explain',
          scoreBoxText: 'Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 12',
          tariff: 'Question 4 &bull; Explain Why (18 mins &bull; 12 Marks)',
          stem: `${cleanQuestionStem(chosenExt.question)} [12 marks]`,
          stimulus: chosenExt.stimulus || chosenExt.bullet_points || [],
          wagoll: (chosenExt.model_tiers && chosenExt.model_tiers.tier_l4 && chosenExt.model_tiers.tier_l4.text) || chosenExt.model || '',
        },
  };
}

function renderFrontCover(booklet, imgMap) {
  const c = booklet.cover;
  const coverB64 = imgMap[c.imgRel];
  const specBox = buildOption12SpecBox(booklet.keyTopicNum);
  const totalPages = booklet.totalPages;
  const paperSec = booklet.isHistoricEnv
    ? 'Paper 1 Section A: Historic Environment'
    : 'Paper 1 Section B: Thematic Study';
  const guideHeader = booklet.isHistoricEnv
    ? 'Paper 1 Section A Exam Guide &bull; 16 Marks &bull; 25 Mins'
    : 'Paper 1 Section B Exam Guide &bull; 36 Marks &bull; 50 Mins';

  const specRowsHtml = specBox.subtopics
    .map((sub, sIdx) => {
      const hdr = `
        <tr class="spec-chk-subrow" style="background: #f1f5f9; border-bottom: 1px solid #cbd5e1; border-top: ${sIdx > 0 ? '1.1px solid #0f284e' : 'none'};">
          <td colspan="3" class="spec-chk-subhdr" style="padding: 3.5px 9px; font-family: 'Inter', sans-serif; font-size: 8.2pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.35px; color: #0f284e;">
            ${booklet.keyTopicNum}.${sIdx + 1} &bull; ${esc(sub.title)}
          </td>
        </tr>`;
      const items = (sub.items || [])
        .map(
          (pt) => `
        <tr style="border-bottom: 0.75px solid #e2e8f0; background: #ffffff;">
          <td class="spec-chk-item" style="padding: 3.5px 9px; font-family: 'Inter', sans-serif; font-size: 9.0pt; line-height: 1.24; color: #0f172a; border-right: 1px solid #cbd5e1;">${esc(pt)}</td>
          <td style="width: 48px; text-align: center; vertical-align: middle; border-right: 1px solid #cbd5e1;"><div class="spec-chk-box" style="width: 12px; height: 12px; border: 1.4px solid #0f284e; border-radius: 1.5px; margin: 0 auto; background: #ffffff;"></div></td>
          <td style="width: 48px; text-align: center; vertical-align: middle;"><div class="spec-chk-box" style="width: 12px; height: 12px; border: 1.4px solid #0f284e; border-radius: 1.5px; margin: 0 auto; background: #ffffff;"></div></td>
        </tr>`,
        )
        .join('');
      return hdr + items;
    })
    .join('');

  const guideCardsHtml = booklet.isHistoricEnv
    ? `
      <div style="background: #ffffff; border: 1.2px solid #cbd5e1; border-top: 2.8px solid #0284c7; border-radius: 3px; padding: 5px 7px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
          <span style="background: #0f172a; color: #38bdf8; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; padding: 1px 5px; border-radius: 2px;">Q1 &bull; 4 MARKS</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; color: #0369a1;">5 mins</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.5pt; font-weight: 900; color: #0f172a; margin-bottom: 2px;">Describe Two Features</div>
        <div style="font-family: 'Inter', sans-serif; font-size: 7.8pt; line-height: 1.26; color: #1e293b;">Two separate 2-mark features (1a &amp; 1b). Name 1 valid feature and add 1 sentence of specific London WWII detail each.</div>
      </div>
      <div style="background: #ffffff; border: 1.2px solid #cbd5e1; border-top: 2.8px solid #2563eb; border-radius: 3px; padding: 5px 7px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
          <span style="background: #0f172a; color: #60a5fa; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; padding: 1px 5px; border-radius: 2px;">Q2(a) &bull; 8 MARKS</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; color: #1d4ed8;">12 mins</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.5pt; font-weight: 900; color: #0f172a; margin-bottom: 2px;">How Useful Are Sources A &amp; B?</div>
        <div style="font-family: 'Inter', sans-serif; font-size: 7.8pt; line-height: 1.26; color: #1e293b;">Evaluate both sources using content, provenance (nature, origin, purpose), and own London Blitz knowledge.</div>
      </div>
      <div style="background: #ffffff; border: 1.2px solid #cbd5e1; border-top: 2.8px solid #d97706; border-radius: 3px; padding: 5px 7px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
          <span style="background: #0f172a; color: #fbbf24; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; padding: 1px 5px; border-radius: 2px;">Q2(b) &bull; 4 MARKS</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; color: #b45309;">8 mins</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.5pt; font-weight: 900; color: #0f172a; margin-bottom: 2px;">Follow-Up Enquiry</div>
        <div style="font-family: 'Inter', sans-serif; font-size: 7.8pt; line-height: 1.26; color: #1e293b;">Pick 1 detail from the source, ask a linked question, name a specific archive, and explain how it helps.</div>
      </div>`
    : `
      <div style="background: #ffffff; border: 1.2px solid #cbd5e1; border-top: 2.8px solid #0284c7; border-radius: 3px; padding: 5px 7px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
          <span style="background: #0f172a; color: #38bdf8; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; padding: 1px 5px; border-radius: 2px;">Q3 &bull; 4 MARKS</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; color: #0369a1;">5 mins</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.5pt; font-weight: 900; color: #0f172a; margin-bottom: 2px;">Similarity or Difference</div>
        <div style="font-family: 'Inter', sans-serif; font-size: 7.9pt; line-height: 1.26; color: #1e293b;">Explain one clear similarity or difference across two eras, supporting BOTH periods with exact detail.</div>
      </div>
      <div style="background: #ffffff; border: 1.2px solid #cbd5e1; border-top: 2.8px solid #0f766e; border-radius: 3px; padding: 5px 7px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
          <span style="background: #0f172a; color: #5eead4; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; padding: 1px 5px; border-radius: 2px;">Q4 &bull; 12 MARKS</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; color: #0f766e;">18 mins</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.5pt; font-weight: 900; color: #0f172a; margin-bottom: 2px;">Explain Why (Causation)</div>
        <div style="font-family: 'Inter', sans-serif; font-size: 7.9pt; line-height: 1.26; color: #1e293b;">Write 3 PEEL paragraphs explaining why change or continuity happened, adding own knowledge beyond stimulus.</div>
      </div>
      <div style="background: #ffffff; border: 1.2px solid #cbd5e1; border-top: 2.8px solid #b91c1c; border-radius: 3px; padding: 5px 7px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
          <span style="background: #0f172a; color: #fca5a5; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; padding: 1px 5px; border-radius: 2px;">Q5/Q6 &bull; 16m + 4</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; color: #b91c1c;">30 mins</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.5pt; font-weight: 900; color: #0f172a; margin-bottom: 2px;">Verdict Essay (+ SPaG)</div>
        <div style="font-family: 'Inter', sans-serif; font-size: 7.9pt; line-height: 1.26; color: #1e293b;">Choose Q5 or Q6. Weigh the stated factor against rival factors across the era to reach a sustained judgement.</div>
      </div>`;

  const imgColW = booklet.isHistoricEnv ? '72mm' : c.isLandscape ? '84mm' : '64mm';
  const heroBoxH = booklet.isHistoricEnv ? '66mm' : c.isLandscape ? '74mm' : '82mm';
  const titlePt = booklet.title.length > 50 ? '17.6pt' : '18.8pt';

  return `
  <div class="page page-container recto-page" id="page-1">
    <div class="page-body-full" style="display: flex; flex-direction: column; justify-content: space-between; height: 100%; gap: ${booklet.isHistoricEnv ? '3.5px' : '4.5px'};">
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #0f284e; padding-bottom: 3px; flex-shrink: 0;">
        <span data-department-name="The History Department" style="font-family: 'Inter', sans-serif; font-size: 8.6pt; font-weight: 900; letter-spacing: 0.5px; text-transform: uppercase; color: #0f284e;">
          <span class="school-brand-target">The History Department</span> &bull; The History Revision Hub
        </span>
        <span style="font-family: 'Inter', sans-serif; font-size: 8.2pt; font-weight: 800; text-transform: uppercase; color: #0f284e;">
          Edexcel GCSE (1HI0/12) &bull; ${paperSec}
        </span>
      </div>

      <div style="padding: 1px 0 2px 0; flex-shrink: 0;">
        <div style="display: grid; grid-template-columns: 2.2fr 1.1fr 1.3fr; gap: 16px; font-family: 'Inter', sans-serif; font-size: 8.2pt;">
          <div style="display: flex; align-items: baseline;">
            <strong style="text-transform: uppercase; width: 46px; font-size: 7.8pt; color: #0f284e; font-weight: 800;">Name:</strong>
            <div style="flex: 1; border-bottom: 1.2px solid #0f284e; height: 13px;"></div>
          </div>
          <div style="display: flex; align-items: baseline;">
            <strong style="text-transform: uppercase; width: 44px; font-size: 7.8pt; color: #0f284e; font-weight: 800;">Class:</strong>
            <div style="flex: 1; border-bottom: 1.2px solid #0f284e; height: 13px;"></div>
          </div>
          <div style="display: flex; align-items: baseline;">
            <strong style="text-transform: uppercase; width: 60px; font-size: 7.8pt; color: #0f284e; font-weight: 800;">Teacher:</strong>
            <div style="flex: 1; border-bottom: 1.2px solid #0f284e; height: 13px;"></div>
          </div>
        </div>
      </div>

      <div style="text-align: center; margin: 0; flex-shrink: 0;">
        <div style="color: #b91c1c; font-family: 'Inter', sans-serif; font-size: 8.2pt; font-weight: 900; text-transform: uppercase; letter-spacing: 1.1px; margin-bottom: 1px;">
          Key Topic ${booklet.keyTopicNum} &bull; ${esc(booklet.dateRange)} &bull; ${totalPages}-Page Pupil Workbook
        </div>
        <h1 style="font-family: 'Playfair Display', Georgia, serif; font-size: ${titlePt}; line-height: 1.1; color: #0f284e; margin: 0 0 2px 0; font-weight: 900;">
          ${esc(booklet.title)}
        </h1>
        <div style="font-family: 'Lora', Georgia, serif; font-size: 8.6pt; color: #334155; font-style: italic; font-weight: 600;">
          ${esc(booklet.subtitle)}
        </div>
      </div>

      <div style="border: 1.5px solid #0f284e; border-radius: 4px; overflow: hidden; background: #ffffff; flex-shrink: 0;">
        <div style="display: grid; grid-template-columns: ${imgColW} 1fr; height: ${heroBoxH}; background: #ffffff;">
          <div style="background: #ffffff; border-right: 1.4px solid #0f284e; padding: 3.5px; display: flex; justify-content: center; align-items: center; overflow: hidden;">
            <img src="${coverB64}" alt="${esc(c.alt)}" style="max-width: 100%; max-height: 100%; width: auto; height: auto; object-fit: contain; display: block;">
          </div>
          <div data-cover-hero-right style="padding: ${booklet.isHistoricEnv ? '6px 10px' : '8px 12px'}; display: flex; flex-direction: column; justify-content: space-between; background: #ffffff; height: 100%; min-height: 0; box-sizing: border-box; overflow: hidden;">
            <div data-cover-blurb-box style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start; overflow: hidden;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 3px; flex-shrink: 0;">
                <span style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; letter-spacing: 0.7px; text-transform: uppercase; color: #0f284e;">
                  ${booklet.isHistoricEnv ? 'Historic Environment Overview' : 'Thematic Period Overview'}
                </span>
                <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; color: #0f284e; background: #f1f5f9; padding: 1px 6px; border-radius: 2px;">
                  ${esc(booklet.dateRange)}
                </span>
              </div>
              <h2 class="cover-overview-heading" style="font-family: 'Playfair Display', Georgia, serif; font-size: 12.6pt; font-weight: 900; color: #0f284e; margin: 0 0 4px 0; line-height: 1.14;">
                ${esc(c.heading)}
              </h2>
              <p class="cover-blurb-p" style="font-family: 'Lora', Georgia, serif; font-size: 10.2pt; line-height: 1.42; color: #1e293b; margin: 0 0 5px 0;">
                ${esc(c.para1)}
              </p>
              <p class="cover-blurb-p" style="font-family: 'Lora', Georgia, serif; font-size: 10.2pt; line-height: 1.42; color: #1e293b; margin: 0;">
                ${esc(c.para2)}
              </p>
            </div>
            <div data-cover-key-question style="border-left: 3.4px solid #b91c1c; background: #f8fafc; padding: 4.5px 8px; font-family: 'Inter', sans-serif; font-size: 8.2pt; line-height: 1.3; color: #0f172a; margin-top: 4px; flex-shrink: 0;">
              <strong style="color: #b91c1c; text-transform: uppercase;">Key Question:</strong> <em>${esc(c.discussionPrompt)}</em>
            </div>
          </div>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center; font-family: 'Inter', sans-serif; font-size: 7.5pt; color: #0f284e; padding: 2.5px 8px; border-top: 1.4px solid #0f284e; background: #ffffff; gap: 8px;">
          <span><em>${esc(c.title)}</em> \u2014 ${esc(c.photographer)} (${esc(c.date)})</span>
          <span style="font-weight: 700; color: #334155; white-space: nowrap;">${esc(c.repository)}</span>
        </div>
      </div>

      <div style="border: 1.4px solid #0f284e; border-radius: 4px; overflow: hidden; background: #ffffff; flex-shrink: 0;">
        <div style="background: #0f284e; color: #ffffff; padding: 3px 9px; display: flex; justify-content: space-between; align-items: center;">
          <span style="font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.45px; color: #ffffff;">
            ${guideHeader}
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 700; color: #cbd5e1; text-transform: uppercase;">
            Edexcel 1HI0/12
          </span>
        </div>
        <div style="padding: 4px 6px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; background: #f8fafc;">
          ${guideCardsHtml}
        </div>
      </div>

      <div data-cover-checklist-box style="border: 1.4px solid #0f284e; border-radius: 4px; overflow: hidden; flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <table data-cover-checklist-table style="width: 100%; height: 100%; border-collapse: collapse; font-family: 'Inter', sans-serif;">
          <thead>
            <tr style="border-bottom: 1.4px solid #0f284e; background: #0f284e; color: #ffffff;">
              <th style="padding: 3.5px 9px; text-align: left; font-size: 8.0pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px; border-right: 1px solid rgba(255,255,255,0.25);">
                ${esc(specBox.title)}
              </th>
              <th style="padding: 3.5px 2px; width: 50px; text-align: center; font-size: 7.5pt; font-weight: 900; text-transform: uppercase; border-right: 1px solid rgba(255,255,255,0.25);">Learnt</th>
              <th style="padding: 3.5px 2px; width: 50px; text-align: center; font-size: 7.5pt; font-weight: 900; text-transform: uppercase;">Revised</th>
            </tr>
          </thead>
          <tbody>
            ${specRowsHtml}
          </tbody>
        </table>
      </div>

      ${renderClassicFooter(1, booklet, totalPages)}
    </div>
  </div>`;
}

function renderKt5TimelineSpread(booklet) {
  const nodes = booklet.spineNodes;
  const renderPart = (pageNum, isFirst) => {
    const parity = pageNum % 2 === 0 ? 'verso-page' : 'recto-page';
    const slice = isFirst ? nodes.slice(0, 3) : nodes.slice(3, 6);
    const subPeriod = isFirst ? '1939&ndash;1945 (Target, Attacks &amp; Shelters)' : '1939&ndash;1945 (Daily Life, Leadership &amp; Sources)';
    const subHeading = isFirst
      ? 'Revision Timeline: Target London, Blitz/V2 Attacks &amp; Shelter Tragedies'
      : 'Revision Timeline: Blackout Resilience, Royal Solidarity &amp; Section A Sources';

    const nodesHtml = slice
      .map(
        (b) => `
        <div style="position: relative; z-index: 2; flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; min-height: 0; padding: 8px 0;">
          <div style="display: flex; align-items: center; justify-content: center; gap: 10px; width: 100%;">
            <div style="flex: 1; text-align: right; font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 700; color: #000000; text-transform: uppercase; letter-spacing: 0.3px;">
              &#9666; ${esc(b.leftCue)}
            </div>
            <div style="background: #000000; color: #ffffff; padding: 5px 12px; border-radius: 20px; font-family: 'Inter', sans-serif; font-size: 8.2pt; font-weight: 900; text-align: center; white-space: nowrap; display: inline-flex; align-items: center; gap: 7px; box-shadow: 0 0 0 6px #ffffff; border: 1.5px solid #000000; flex-shrink: 0;">
              <span style="background: #ffffff; color: #000000; padding: 1.5px 6.5px; border-radius: 10px; font-size: 7.0pt; font-weight: 900;">${esc(b.date)}</span>
              <span>${esc(b.title)}</span>
              <span style="font-size: 6.6pt; font-weight: 700; color: #ffffff;">(${esc(b.kt)})</span>
            </div>
            <div style="flex: 1; text-align: left; font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 700; color: #000000; text-transform: uppercase; letter-spacing: 0.3px;">
              ${esc(b.rightCue)} &#9656;
            </div>
          </div>
        </div>`,
      )
      .join('\n');

    return `
  <div class="page page-container ${parity} interior-monochrome" id="page-${pageNum}">
    <div class="page-body-full" style="position: relative; display: flex; flex-direction: column; height: 100%;">
      <div style="border-bottom: 2px solid #000000; padding-bottom: 3px; margin-bottom: 4px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 900; letter-spacing: 0.5px; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1.5px 7px; border-radius: 2px;">
            REVISION TIMELINE &bull; ${subPeriod}
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 800; text-transform: uppercase; color: #000000;">
            LONDON &amp; WWII, 1939&ndash;45 (PAPER 1 SECTION A)
          </span>
        </div>
        <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 11.2pt; color: #000000; margin: 1px 0 0 0; font-weight: 900; line-height: 1.15;">
          ${subHeading}
        </h2>
      </div>

      <div style="position: relative; flex: 1; display: flex; flex-direction: column; justify-content: space-between; min-height: 0; margin: 6px 0 2px 0;">
        <div style="position: absolute; left: 50%; top: 15px; bottom: 15px; width: 2.5px; background: #000000; transform: translateX(-50%); z-index: 1;"></div>
        ${nodesHtml}
      </div>

      <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px dashed #000000; padding-top: 2px; font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 800; color: #000000; flex-shrink: 0; margin-bottom: 1px;">
        <span>&#9666; Branch targets, raids &amp; daily grit to the left</span>
        <span>${isFirst ? 'Continues on Page 3 (Daily Life &amp; Sources) &rarr;' : 'Use Consolidate Station to grow branches &#9656;'}</span>
      </div>

      ${renderClassicFooter(pageNum, booklet, 28)}
    </div>
  </div>`;
  };

  return renderPart(2, true) + renderPart(3, false);
}

function renderEnquirySpinePage(cfg, pageNum, booklet, totalPages = 16) {
  const pageParityClass = pageNum % 2 === 0 ? 'verso-page' : 'recto-page';
  const lessonUrl = `${HUB_BASE}/?view=lessons&unit=warfare_british_society&lesson=${cfg.lessonId}`;
  const isWorkedPage2 = booklet.keyTopicNum === 1 && pageNum === 2;
  const isThematic = cfg.spineMode === 'thematic';

  const roadmapRowsHtml = cfg.stages
    .map((st, sIdx) => {
      const stageDate = isThematic ? st.theme || st.date || '' : st.date || st.theme || '';
      return `
            <div style="display: flex; align-items: baseline; gap: 6px; font-family: 'Inter', sans-serif; font-size: 7.9pt; line-height: 1.24; border-bottom: ${sIdx < cfg.stages.length - 1 ? '0.65px dotted #71717a' : 'none'}; padding-bottom: ${sIdx < cfg.stages.length - 1 ? '1.8px' : '0'};">
              <span style="background: #000000; color: #ffffff; padding: 1px 5px; border-radius: 2px; font-size: 6.9pt; font-weight: 900; min-width: 14px; text-align: center; flex-shrink: 0;">${st.step}</span>
              ${stageDate ? `<span style="font-size: 7.0pt; font-weight: 800; color: #000000; white-space: nowrap; flex-shrink: 0;">[${esc(stageDate)}]</span>` : ''}
              <span style="font-weight: 700; color: #000000; flex: 1;">${esc(st.question)}</span>
            </div>`;
    })
    .join('\n');

  const cueCellStyle = `width: 16mm; flex-shrink: 0; border-right: 1.5px solid #000000; background: #ffffff; padding: 2px 3.5px 2px 0; display: flex; flex-direction: column; justify-content: space-between; align-items: flex-end; text-align: right; box-sizing: border-box;`;
  const rightCellStyle = `flex: 1; min-width: 0; display: flex; flex-direction: column; padding: 2px 0 0 0;`;

  const renderStandardStageBand = (st, sIdx) => {
    const isWorked = isWorkedPage2 && sIdx === 0;
    const workedCue = isWorked ? 'knights' : '';
    const workedNote = isWorked ? 'Feudal elite led; longbow &rarr; knights dismounted' : '';
    const stageDate = isThematic ? st.theme || st.date || '' : st.date || st.theme || '';
    const extraMargin = st.step === 5 ? 'margin-bottom: 0;' : 'margin-bottom: 1.5px;';

    return `
      <div style="flex: 1; min-height: 0; display: flex; ${sIdx < 4 ? 'border-bottom: 1.3px solid #000000;' : ''} ${extraMargin}">
        <div style="${cueCellStyle}">
          <div style="font-family: 'Inter', sans-serif; font-size: 6.4pt; font-weight: 900; text-transform: uppercase; color: #000000; line-height: 1.15;">Stage ${st.step}</div>
          ${stageDate ? `<div style="font-family: 'Inter', sans-serif; font-size: 5.8pt; font-weight: 800; color: #000000; line-height: 1.1;">${esc(stageDate)}</div>` : ''}
        </div>
        <div style="${rightCellStyle}">
          <div style="font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 800; color: #000000; line-height: 1.15; padding: 0 0 1px 6px; border-bottom: 0.7px dashed #71717a; flex-shrink: 0;">
            ${esc(st.question)}
          </div>
          <div data-auto-lines data-line-height="8.5" ${isWorked ? `data-worked-cue="${esc(workedCue)}" data-worked-note="${esc(workedNote)}"` : ''} style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start;"></div>
        </div>
      </div>`;
  };

  return `
  <div class="page page-container ${pageParityClass} interior-monochrome" id="page-${pageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="border-bottom: 2px solid #000000; padding-bottom: 3.5px; margin-bottom: 3px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; gap: 6px;">
          <div style="display: flex; align-items: center; gap: 6px; min-width: 0; flex-wrap: wrap;">
            <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; letter-spacing: 0.4px; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1.5px 7px; border-radius: 2px;">
              ${cfg.code} &bull; Enquiry Overview
            </span>
            <span style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 800; color: #000000;">
              📖 Textbook ${cfg.textbookPages}
            </span>
          </div>
          <div style="display: flex; align-items: center; gap: 6px; flex-shrink: 0;">
            ${renderVersoLessonQr(lessonUrl, '10.5mm')}
            <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; text-transform: uppercase; border: 1.2px solid #000000; padding: 1.5px 6px; border-radius: 2px;">
              DO NOW: ____ / 10
            </span>
          </div>
        </div>

        <h1 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.6pt; font-weight: 900; color: #000000; margin: 1px 0 2px 0; line-height: 1.15;">
          ${esc(cfg.subTitle)}
        </h1>
        <div style="font-family: 'Lora', Georgia, serif; font-size: 8.6pt; color: #000000; line-height: 1.24; margin-bottom: 3px;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 7.4pt; text-transform: uppercase;">Enquiry Question:</strong>
          <em>${esc(cfg.inquiryQuestion)}</em>
        </div>

        <div style="display: flex; flex-direction: column; gap: 2px; border-top: 1px dashed #000000; padding-top: 3px;">
          ${roadmapRowsHtml}
        </div>
      </div>

      <div style="display: flex; align-items: baseline; justify-content: space-between; border-bottom: 1.5px solid #000000; padding-bottom: 2px; margin-bottom: 1px; flex-shrink: 0;">
        <div style="display: flex; align-items: baseline; gap: 6px; flex: 1;">
          <span style="width: 16mm; text-align: right; padding-right: 4px; font-family: 'Inter', sans-serif; font-size: 6.4pt; font-weight: 900; text-transform: uppercase; color: #000000; flex-shrink: 0;">Cue / Key</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 900; text-transform: uppercase; color: #000000;">Guided Notes &amp; Enquiry Evidence (Stages 1–5)</span>
        </div>
        <span style="font-family: 'Inter', sans-serif; font-size: 6.4pt; font-weight: 800; color: #000000;">
          ${isWorkedPage2 ? 'Stage 1 worked model shown below' : 'Write precise facts, dates &amp; verdicts'}
        </span>
      </div>

      <div style="display: flex; flex-direction: column; flex: 1; min-height: 0; margin-bottom: 1px;">
        ${cfg.stages.map((st, sIdx) => renderStandardStageBand(st, sIdx)).join('\n')}
      </div>

      ${renderClassicFooter(pageNum, booklet, totalPages)}
    </div>
  </div>`;
}

function renderThematicRectoPage(cfg, rightPageNum, booklet, totalPages = 16) {
  const rxVocabPills = cfg.vocabBank
    .map((v) => `<span style="border: 0.9px solid #000000; border-radius: 2px; padding: 0.5px 4.5px; font-family: 'Inter', sans-serif; font-size: 6.1pt; font-weight: 700; color: #000000; background: #ffffff; white-space: nowrap;">${esc(v)}</span>`)
    .join('\n');

  const isEval = cfg.extended.type === 'evaluative_16';
  const rxConnectives = isEval
    ? 'To a large extent... &bull; However, rival factor X was decisive because... &bull; Weighing both across the period, the decisive cause was...'
    : 'Firstly, a crucial factor was... &bull; Specifically, contemporary evidence proves... &bull; Consequently, this meant that...';

  const stimulusHtml = Array.isArray(cfg.extended.stimulus) && cfg.extended.stimulus.length >= 2
    ? `<div style="font-family: 'Inter', sans-serif; font-size: 6.8pt; color: #000000; background: #f4f4f5; border: 1px solid #000000; border-left: 3px solid #000000; padding: 2.5px 7px; margin-top: 2px;">
        <strong>You may use the following in your answer:</strong> &bull; ${esc(cfg.extended.stimulus[0])} &nbsp;&bull;&nbsp; ${esc(cfg.extended.stimulus[1])} &mdash; <em>You must also use information of your own.</em>
      </div>`
    : '';

  return `
  <div class="page page-container recto-page interior-monochrome" id="page-${rightPageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #000000; padding-bottom: 2px; margin-bottom: 3px; flex-shrink: 0; gap: 6px;">
        <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; letter-spacing: 0.35px; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1.5px 6px; border-radius: 2px;">
          ${cfg.code} &bull; Exam Application
        </span>
        <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; color: #000000;">${esc(cfg.subTitle)}</span>
        <span class="exam-provenance-pill ${cfg.provPill.cls}">${cfg.provPill.text}</span>
      </div>

      <div style="display: flex; flex-direction: column; flex: 0.42; min-height: 0; border-bottom: 1.8px solid #000000; padding-bottom: 2px; margin-bottom: 4px;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px; margin-bottom: 2px; flex-shrink: 0;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; text-transform: uppercase;">Question 3 &bull; Similarity or Difference (5 mins)</strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; white-space: nowrap;">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.9pt; font-weight: 800; color: #000000; line-height: 1.18; margin-bottom: 2px; flex-shrink: 0;">
          <strong>3</strong> &nbsp;${formatMarksNowrap(esc(cfg.q3.question))}
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 6.35pt; color: #000000; border-top: 0.8px solid #999999; border-bottom: 0.8px solid #999999; padding: 1.5px 0; margin-bottom: 2px; flex-shrink: 0;">
          <strong>Checklist:</strong> &#9633; Clear point comparing both dates/eras &nbsp;&bull;&nbsp; &#9633; Exact evidence from Period 1 &nbsp;&bull;&nbsp; &#9633; Exact evidence from Period 2
        </div>
        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start;"></div>
      </div>

      <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 3px 4px; margin-bottom: 3px; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 6.3pt; font-weight: 900; text-transform: uppercase; margin-right: 2px;">Spec Terms:</span>
        ${rxVocabPills}
      </div>

      <div style="flex-shrink: 0; margin-bottom: 2px;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px; margin-bottom: 2px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 900; text-transform: uppercase;">${cfg.extended.tariff}</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; white-space: nowrap;">${cfg.extended.scoreBoxText}</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.9pt; font-weight: 800; color: #000000; line-height: 1.18;">
          <strong>${isEval ? '5/6' : '4'}</strong> &nbsp;${formatMarksNowrap(esc(cfg.extended.stem))}
        </div>
        ${stimulusHtml}
      </div>

      <div style="border-top: 0.8px solid #999999; border-bottom: 0.8px solid #999999; padding: 2px 0; margin-bottom: 2px; font-family: 'Inter', sans-serif; font-size: 6.4pt; line-height: 1.22; color: #000000; flex-shrink: 0;">
        <div><strong>Bridge From Page ${cfg.startPage}:</strong> Use 3 dates, weapons, or campaigns from your notes. &bull; <strong>Analytical Connectives:</strong> <em>${rxConnectives}</em></div>
      </div>

      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start; margin-bottom: 2px;"></div>

      ${renderClassicFooter(rightPageNum, booklet, totalPages)}
    </div>
  </div>`;
}

function renderLondonExamPages(cfg, page2Num, page3Num, page4Num, booklet, imgMap, totalPages = 28) {
  const stripDot = (s) => String(s || '').replace(/\.+$/, '');
  const b64A = cfg.sourceA.image ? imgMap[cfg.sourceA.image] : '';
  const srcAProv = stripDot(cfg.sourceA.caption || cfg.sourceA.provenance || cfg.sourceA.title);
  const srcBProv = stripDot(cfg.sourceB.provenance || cfg.sourceB.title);

  const sourceACardHtml = b64A
    ? `
      <div style="border: 1.3px solid #000000; padding: 5px 7px; background: #ffffff; display: flex; flex-direction: column; gap: 3px;">
        <div style="font-family: 'Inter', sans-serif; font-size: 7.2pt; line-height: 1.22; color: #000000;">
          <strong>${esc(cfg.sourceA.title)}</strong> &mdash; ${esc(srcAProv)}
        </div>
        <div style="flex: 1; min-height: 52mm; max-height: 60mm; display: flex; align-items: center; justify-content: center; overflow: hidden; background: #ffffff;">
          <img src="${b64A}" alt="${esc(cfg.sourceA.title)}" class="archival-image" style="max-width: 100%; max-height: 100%; object-fit: contain; filter: grayscale(100%) contrast(1.12); display: block;">
        </div>
      </div>`
    : `
      <div style="border: 1.3px solid #000000; padding: 5px 8px; background: #ffffff; display: flex; flex-direction: column; gap: 3px;">
        <div style="font-family: 'Inter', sans-serif; font-size: 7.2pt; line-height: 1.22; color: #000000;">
          <strong>${esc(cfg.sourceA.title)}</strong> (${esc(srcAProv)})
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 8.0pt; line-height: 1.30; color: #000000;">
          &ldquo;${esc(cfg.sourceA.text.replace(/^[“"]|[”"]$/g, ''))}&rdquo;
        </div>
      </div>`;

  const featureList = [
    { label: '1(a)', q: cfg.q1.partA },
    { label: '1(b)', q: cfg.q1.partB },
    { label: '1(c)', q: cfg.q1.partC },
  ];

  const featuresHtml = featureList
    .map(
      (f, idx) => `
        <div style="margin-bottom: ${idx < featureList.length - 1 ? '6px' : '0'};">
          <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 10px; margin-bottom: 2px;">
            <span style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.0pt; font-weight: 800; color: #000000; line-height: 1.18;">
              ${f.label} ${formatMarksNowrap(esc(f.q))}
            </span>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; white-space: nowrap; flex-shrink: 0;">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 2</span>
          </div>
          <div style="border-bottom: 1.0px solid #000000; height: 8.5mm;"></div>
          <div style="border-bottom: 1.0px solid #000000; height: 8.5mm;"></div>
          <div style="border-bottom: 1.0px solid #000000; height: 8.5mm;"></div>
        </div>`,
    )
    .join('\n');

  const renderFollowUpLines = (sourceLetter) => `
      <div style="display: flex; flex-direction: column; flex: 1; justify-content: space-between; gap: 3px; font-family: 'Inter', sans-serif;">
        <div>
          <div style="font-size: 7.7pt; font-weight: 800; color: #000000; margin-bottom: 1px;">Detail in ${sourceLetter} that I would follow up:</div>
          <div style="height: 8.5mm; border-bottom: 1.0px solid #000000;"></div>
          <div style="height: 8.5mm; border-bottom: 1.0px solid #000000;"></div>
        </div>
        <div>
          <div style="font-size: 7.7pt; font-weight: 800; color: #000000; margin-bottom: 1px;">Question I would ask:</div>
          <div style="height: 8.5mm; border-bottom: 1.0px solid #000000;"></div>
          <div style="height: 8.5mm; border-bottom: 1.0px solid #000000;"></div>
        </div>
        <div>
          <div style="font-size: 7.7pt; font-weight: 800; color: #000000; margin-bottom: 1px;">What type of source I could use:</div>
          <div style="height: 8.5mm; border-bottom: 1.0px solid #000000;"></div>
          <div style="height: 8.5mm; border-bottom: 1.0px solid #000000;"></div>
        </div>
        <div>
          <div style="font-size: 7.7pt; font-weight: 800; color: #000000; margin-bottom: 1px;">How this might help answer my question:</div>
          <div style="height: 8.5mm; border-bottom: 1.0px solid #000000;"></div>
          <div style="height: 8.5mm; border-bottom: 1.0px solid #000000;"></div>
        </div>
      </div>`;

  const renderFollowUpSourceCard = (src) => `
      <div style="border: 1.3px solid #000000; padding: 4.5px 8px; background: #ffffff; margin-bottom: 4px; flex-shrink: 0;">
        <div style="font-family: 'Inter', sans-serif; font-size: 7.3pt; line-height: 1.22; color: #000000; margin-bottom: 2px;">
          <strong>${esc(src.badge)}:</strong> ${esc(src.subtitle)} (${esc(stripDot(src.date))}).
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 8.0pt; line-height: 1.28; color: #000000;">
          &ldquo;${esc(src.extract.replace(/^[“"]|[”"]$/g, ''))}&rdquo;
        </div>
      </div>`;

  return `
  <div class="page page-container recto-page interior-monochrome" id="page-${page2Num}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px; gap: 6px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; letter-spacing: 0.4px; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1.5px 7px; border-radius: 2px;">
            ${cfg.code} &bull; Paper 1 Section A Source Utility
          </span>
          <span class="exam-provenance-pill ${cfg.provPill.cls}">${cfg.provPill.text}</span>
        </div>

        <div style="display: grid; grid-template-columns: ${b64A ? '1.10fr 0.90fr' : '1fr 1fr'}; gap: 6px; margin-bottom: 4px;">
          ${sourceACardHtml}
          <div style="border: 1.3px solid #000000; padding: 5px 8px; background: #ffffff; display: flex; flex-direction: column; gap: 3px;">
            <div style="font-family: 'Inter', sans-serif; font-size: 7.2pt; line-height: 1.22; color: #000000;">
              <strong>${esc(cfg.sourceB.title)}</strong> &mdash; ${esc(srcBProv)}
            </div>
            <div style="font-family: 'Inter', sans-serif; font-size: 8.0pt; line-height: 1.30; color: #000000;">
              &ldquo;${esc(cfg.sourceB.text.replace(/^[“"]|[”"]$/g, ''))}&rdquo;
            </div>
          </div>
        </div>

        <div style="padding: 2px 0 3px 0;">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 10px;">
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.1pt; font-weight: 800; color: #000000; line-height: 1.18; flex: 1;">
              Q2(a). ${formatMarksNowrap(esc(cfg.q2a.stem.replace(/^2\(a\)\.?\s*/i, '')))}
            </div>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; color: #000000; white-space: nowrap; flex-shrink: 0;">
              Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 8
            </span>
          </div>
        </div>

        <div style="border-top: 0.8px solid #999999; border-bottom: 0.8px solid #999999; padding: 2px 0; margin-bottom: 2px;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 6.7pt; text-transform: uppercase; margin-right: 4px; color: #000000;">Analytical Connectives:</strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.5pt; font-style: italic; color: #222222; line-height: 1.2;">Source A is useful because its content reveals... &bull; However, its origin and purpose mean that... &bull; Cross-referencing with London WWII context on Page ${cfg.startPage} confirms...</span>
        </div>
      </div>

      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; margin: 1px 0 2px 0;"></div>

      ${renderClassicFooter(page2Num, booklet, totalPages)}
    </div>
  </div>

  <div class="page page-container verso-page interior-monochrome" id="page-${page3Num}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 3px;">
          <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.7pt; color: #000000; margin: 0; font-weight: 800; line-height: 1.15;">
            ${esc(cfg.subTitle)}
          </h2>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 800; text-transform: uppercase; letter-spacing: 0.4px; white-space: nowrap;">
            Question 2(a) Continued &amp; Question 1
          </span>
        </div>
      </div>

      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; margin: 1px 0 6px 0;"></div>

      <div style="flex-shrink: 0; margin-bottom: 3px; border-top: 2px solid #000000; padding-top: 5px;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 4px;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.35px;">
            Question 1 Practice [6 marks] &bull; ${esc(cfg.q1.intro)}
          </strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 800; text-transform: uppercase; white-space: nowrap;">
            2 Marks Each
          </span>
        </div>
        ${featuresHtml}
      </div>

      ${renderClassicFooter(page3Num, booklet, totalPages)}
    </div>
  </div>

  <div class="page page-container recto-page interior-monochrome" id="page-${page4Num}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; letter-spacing: 0.4px; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1.5px 7px; border-radius: 2px;">
          ${cfg.code} &bull; Paper 1 Section A Follow-Up Practice
        </span>
        <span style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 800; text-transform: uppercase; color: #000000;">
          Question 2(b): 2&times; Follow-Up Enquiries [2&times;4 = 8 marks &bull; 10 mins]
        </span>
      </div>

      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: space-between; gap: 5px; margin-bottom: 2px;">
        <div style="flex: 1; display: flex; flex-direction: column; padding-bottom: 5px; border-bottom: 1.6px dashed #000000;">
          ${renderFollowUpSourceCard(cfg.followUpC)}
          <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; margin-bottom: 3px; flex-shrink: 0;">
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.0pt; font-weight: 800; color: #000000; line-height: 1.18; flex: 1;">
              2(b)(i) ${esc(cfg.followUpC.stem)} [4 marks]
            </div>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; color: #000000; white-space: nowrap; flex-shrink: 0;">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
          </div>
          ${renderFollowUpLines('Source B')}
        </div>

        <div style="flex: 1; display: flex; flex-direction: column;">
          ${renderFollowUpSourceCard(cfg.followUpD)}
          <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; margin-bottom: 3px; flex-shrink: 0;">
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.0pt; font-weight: 800; color: #000000; line-height: 1.18; flex: 1;">
              2(b)(ii) ${esc(cfg.followUpD.stem)} [4 marks]
            </div>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; color: #000000; white-space: nowrap; flex-shrink: 0;">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
          </div>
          ${renderFollowUpLines('Source C')}
        </div>
      </div>

      ${renderClassicFooter(page4Num, booklet, totalPages)}
    </div>
  </div>`;
}

function renderCentrefoldTimeline(booklet, leftPageNum = 8, rightPageNum = 9, totalPages = 16) {
  const cf = booklet.centrefold;
  const timelineQrSvg = generateQrSvg(cf.qrUrl);

  const renderNodes = (boxes) =>
    boxes
      .map(
        (b) => `
        <div style="position: relative; z-index: 2; flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; min-height: 0; padding: 6px 0;">
          <div style="display: flex; align-items: center; justify-content: center; gap: 7px; width: 100%;">
            <div style="flex: 1; text-align: right; font-family: 'Inter', sans-serif; font-size: 5.9pt; font-weight: 800; color: #000000; text-transform: uppercase; line-height: 1.15;">
              &#9666; ${esc(b.leftCue)}
            </div>
            <div style="background: #000000; color: #ffffff; padding: 4px 8.5px; border-radius: 20px; font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 900; text-align: center; white-space: nowrap; display: inline-flex; align-items: center; gap: 5px; box-shadow: 0 0 0 6px #ffffff; border: 1.5px solid #000000; flex-shrink: 0;">
              <span style="background: #ffffff; color: #000000; padding: 1px 5px; border-radius: 10px; font-size: 6.0pt; font-weight: 900;">${esc(b.date)}</span>
              <span style="color: #ffffff;">${esc(b.title)}</span>
              <span style="font-size: 5.8pt; font-weight: 700; color: #ffffff;">(${esc(b.kt)})</span>
            </div>
            <div style="flex: 1; text-align: left; font-family: 'Inter', sans-serif; font-size: 5.9pt; font-weight: 800; color: #000000; text-transform: uppercase; line-height: 1.15;">
              ${esc(b.rightCue)} &#9656;
            </div>
          </div>
        </div>`,
      )
      .join('\n');

  return `
  <div class="page page-container verso-page interior-monochrome" id="page-${leftPageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%; position: relative;">
      <div style="border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1.5px 7px; border-radius: 2px;">
            Centrefold Spread &bull; Part 1
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 800; text-transform: uppercase; color: #000000;">
            ${esc(cf.subtitle)}
          </span>
        </div>
        <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.4pt; color: #000000; margin: 1px 0 2px 0; font-weight: 900; line-height: 1.15;">
          ${esc(cf.titleLeft)}
        </h2>
        <div style="border: 1.2px solid #000000; border-radius: 2.5px; background: #ffffff; padding: 2px 6px; font-family: 'Inter', sans-serif; font-size: 6.7pt; color: #000000; line-height: 1.2;">
          <strong>REVISION MIND-MAP CANVAS (pp. 8–9):</strong> At the end of each lesson, use the app&rsquo;s <em>Consolidate Station</em> to retrieve your keywords and branch out your mind-map across the open page (Causes, Actors &amp; Weapons left &bull; Direct Consequences right).
        </div>
      </div>
      <div style="position: relative; flex: 1; display: flex; flex-direction: column; justify-content: space-between; min-height: 0; margin: 6px 0 2px 0;">
        <div style="position: absolute; left: 50%; top: 15px; bottom: 15px; width: 2.5px; background: #000000; transform: translateX(-50%); z-index: 1;"></div>
        ${renderNodes(cf.leftBoxes)}
      </div>
      <div style="display: flex; justify-content: flex-end; align-items: center; padding: 0 2px 1px 0; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 6.5pt; font-weight: 800; color: #000000; text-transform: uppercase;">
          Specification Spine Continues Across Centrefold (Page 9) &#10132;
        </span>
      </div>
      ${renderClassicFooter(leftPageNum, booklet, totalPages)}
    </div>
  </div>

  <div class="page page-container recto-page interior-monochrome" id="page-${rightPageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%; position: relative;">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px; flex-shrink: 0; gap: 8px;">
        <div style="flex: 1; min-width: 0;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
            <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1.5px 7px; border-radius: 2px;">
              Centrefold Spread &bull; Part 2
            </span>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 800; text-transform: uppercase; color: #000000;">
              Interactive Hub QR &rarr;
            </span>
          </div>
          <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.4pt; color: #000000; margin: 1px 0 2px 0; font-weight: 900; line-height: 1.15;">
            ${esc(cf.titleRight)}
          </h2>
          <div style="border: 1.2px solid #000000; border-radius: 2.5px; background: #ffffff; padding: 2px 6px; font-family: 'Inter', sans-serif; font-size: 6.7pt; color: #000000; line-height: 1.2;">
            <strong>CHECK &amp; REVISE:</strong> Rehearse your chronological and causal links across both centrefold pages before sitting the closed-book Mini-Mock on Pages 14–15.
          </div>
        </div>
        <div style="display: flex; flex-direction: column; align-items: center; flex-shrink: 0;">
          <div style="width: 12.5mm; height: 12.5mm; border: 1.1px solid #000000; padding: 1px; background: #ffffff;">${timelineQrSvg}</div>
          <span style="font-family: 'Inter', sans-serif; font-size: 4.8pt; font-weight: 900; text-transform: uppercase; margin-top: 1px; white-space: nowrap;">Course Hub</span>
        </div>
      </div>
      <div style="position: relative; flex: 1; display: flex; flex-direction: column; justify-content: space-between; min-height: 0; margin: 6px 0 2px 0;">
        <div style="position: absolute; left: 50%; top: 15px; bottom: 15px; width: 2.5px; background: #000000; transform: translateX(-50%); z-index: 1;"></div>
        ${renderNodes(cf.rightBoxes)}
      </div>
      <div style="display: flex; justify-content: flex-end; align-items: center; padding: 0 2px 1px 0; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 6.5pt; font-weight: 800; color: #000000; text-transform: uppercase;">
          Key Topic ${booklet.keyTopicNum} Spine Complete &#10132;
        </span>
      </div>
      ${renderClassicFooter(rightPageNum, booklet, totalPages)}
    </div>
  </div>`;
}

function renderWorkoutSpread(booklet, totalPages = 16) {
  const wk = booklet.workout;
  const seqRowsHtml = wk.chronologyItems
    .map(
      (item) => `
      <tr style="border-bottom: 1px solid #000000;">
        <td style="width: 9mm; text-align: center; font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; border-right: 1px solid #000000; padding: 2.5px 2px;">${item.letter}</td>
        <td style="padding: 2.5px 6px; font-family: 'Georgia', serif; font-size: 7.2pt; line-height: 1.15; border-right: 1px solid #000000;">${esc(item.event)}</td>
        <td style="width: 22mm; text-align: center; border-right: 1px solid #000000; padding: 2px 4px;"><div style="border-bottom: 1.1px solid #000000; height: 12px; width: 100%;"></div></td>
        <td style="width: 15mm; text-align: center; padding: 2px 3px;"><span style="display: inline-block; width: 17px; height: 15px; border: 1.2px solid #000000; border-radius: 2px;"></span></td>
      </tr>`,
    )
    .join('\n');

  const matrixRowsHtml = wk.causeConsequenceRows
    .map(
      (row) => `
      <div style="padding: 2px 0; flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div style="flex-shrink: 0; margin-bottom: 1px;">
          <div style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 900; color: #000000;">${esc(row.cause)}</div>
          <div style="font-family: 'Inter', sans-serif; font-size: 6.2pt; font-style: italic; color: #000000;">${esc(row.prompt)}</div>
        </div>
        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start;"></div>
      </div>`,
    )
    .join('\n');

  return `
  <div class="page page-container verso-page interior-monochrome" id="page-12">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px;">${esc(wk.kicker)}</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; color: #000000;">Score: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 12</span>
        </div>
        <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.0pt; color: #000000; margin: 0; font-weight: 900; line-height: 1.15;">${esc(wk.titleLeft)}</h2>
      </div>
      <div style="border: 1.3px solid #000000; border-radius: 3px; overflow: hidden; margin-bottom: 4px; flex-shrink: 0;">
        <div style="background: #f4f4f5; border-bottom: 1.2px solid #000000; padding: 2px 7px; font-family: 'Inter', sans-serif; font-size: 6.6pt; font-weight: 900; display: flex; justify-content: space-between;">
          <span>TASK A &bull; Number Events A–H in Chronological Order (1 = Earliest, 8 = Latest) &amp; Write the Year</span>
          <span>[8 Marks]</span>
        </div>
        <table style="width: 100%; border-collapse: collapse;">
          <thead>
            <tr style="background: #000000; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 6.0pt; text-transform: uppercase;">
              <th style="padding: 2px; border-right: 1px solid #ffffff;">ID</th>
              <th style="padding: 2px 6px; text-align: left; border-right: 1px solid #ffffff;">${esc(wk.specColLabel)}</th>
              <th style="padding: 2px; border-right: 1px solid #ffffff;">Year</th>
              <th style="padding: 2px;">Order</th>
            </tr>
          </thead>
          <tbody>${seqRowsHtml}</tbody>
        </table>
      </div>
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 900; text-transform: uppercase;">TASK B &bull; Cause &rarr; Direct Historical Consequence Chain</span>
        <span style="font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 900;">[4 Marks]</span>
      </div>
      <div style="display: flex; flex-direction: column; flex: 1; min-height: 0; gap: 3px; margin-bottom: 2px;">${matrixRowsHtml}</div>
      ${renderClassicFooter(12, booklet, totalPages)}
    </div>
  </div>

  <div class="page page-container recto-page interior-monochrome" id="page-13">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 5px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px;">Key Topic ${booklet.keyTopicNum} Exam Workout &bull; Q3 Similarity/Difference Practice</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 800; text-transform: uppercase;">8 Marks Total &bull; 10 Minutes</span>
        </div>
        <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.0pt; color: #000000; margin: 0; font-weight: 900; line-height: 1.15;">${esc(wk.titleRight)}</h2>
      </div>
      <div style="display: flex; flex-direction: column; flex: 1; min-height: 0; gap: 8px; margin-bottom: 3px;">
        ${[wk.drill1, wk.drill2]
          .map(
            (dr, idx) => `
        <div style="flex: 1; min-height: 0; border-top: ${idx > 0 ? '1.8px solid #000000' : 'none'}; padding-top: ${idx > 0 ? '6px' : '0'}; display: flex; flex-direction: column;">
          <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 2px; gap: 8px; flex-shrink: 0;">
            <strong style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; text-transform: uppercase;">4-Mark Exam Drill ${idx + 1} (5 mins)</strong>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; color: #000000; white-space: nowrap;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
          </div>
          <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.8pt; font-weight: 800; color: #000000; line-height: 1.18; margin-bottom: 2px; flex-shrink: 0;">${formatMarksNowrap(esc(dr.question))}</div>
          <div style="font-family: 'Inter', sans-serif; font-size: 6.35pt; color: #000000; border-top: 0.8px solid #999999; border-bottom: 0.8px solid #999999; padding: 1.5px 0; margin-bottom: 2px; flex-shrink: 0;">
            <strong>Checklist:</strong> &#9633; One clear shared/contrasting category stated &nbsp;&bull;&nbsp; &#9633; Specific named evidence from BOTH eras
          </div>
          <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start;"></div>
        </div>`,
          )
          .join('\n')}
      </div>
      ${renderClassicFooter(13, booklet, totalPages)}
    </div>
  </div>`;
}

function renderColdMiniMockSpread(booklet, leftPageNum = 14, rightPageNum = 15, totalPages = 16) {
  const mm = booklet.miniMock;
  const stimulusBoxHtml =
    Array.isArray(mm.q4.stimulus) && mm.q4.stimulus.length >= 2
      ? `<div style="background: #f4f4f5; border: 1px solid #000000; border-left: 3px solid #000000; padding: 3px 7px; margin-top: 3px; font-family: 'Inter', sans-serif; font-size: 6.8pt; line-height: 1.18; color: #000000;">
          <strong>You may use the following in your answer:</strong> &bull; ${esc(mm.q4.stimulus[0])} &nbsp;&bull;&nbsp; ${esc(mm.q4.stimulus[1])} &mdash; <em>You must also use information of your own.</em>
        </div>`
      : '';

  return `
  <div class="page page-container verso-page interior-monochrome" id="page-${leftPageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="border-bottom: 2px solid #000000; padding-bottom: 3px; margin-bottom: 5px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 7px; border-radius: 2px;">End-of-Topic Mini-Mock &bull; Closed Book</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; text-transform: uppercase;">23 Minutes &bull; Total Score (pp. ${leftPageNum}–${rightPageNum}): &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 16</span>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px;">
          <span style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.4pt; font-weight: 900;">${esc(mm.title)}</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.4pt; font-weight: 700; white-space: nowrap;">Answer BOTH Q3 (p. ${leftPageNum}) and Q4 (p. ${rightPageNum}) without notes.</span>
        </div>
      </div>

      <div style="display: flex; flex-direction: column; flex: 1; min-height: 0; margin-bottom: 3px;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 3px; flex-shrink: 0;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; text-transform: uppercase;">Question 3 &bull; Cross-Period Comparison (5 mins)</strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; color: #000000; white-space: nowrap;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.0pt; font-weight: 900; color: #000000; line-height: 1.2; margin-bottom: 4px; flex-shrink: 0;"><strong>3</strong> &nbsp;${formatMarksNowrap(esc(mm.q3.stem))}</div>
        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start;"></div>
      </div>

      ${renderClassicFooter(leftPageNum, booklet, totalPages)}
    </div>
  </div>

  <div class="page page-container recto-page interior-monochrome" id="page-${rightPageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="padding-bottom: 4px; border-bottom: 1.4px solid #000000; margin-bottom: 3px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 2px; gap: 8px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; text-transform: uppercase;">${mm.q4.tariff} &bull; Unscaffolded Exam Practice (18 mins)</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; color: #000000; white-space: nowrap;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 12</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.0pt; font-weight: 900; color: #000000; line-height: 1.18;"><strong>4</strong> &nbsp;${formatMarksNowrap(esc(mm.q4.stem))}</div>
        ${stimulusBoxHtml}
      </div>
      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start; margin: 1px 0 4px 0;"></div>
      <div style="border: 1.4px solid #000000; border-radius: 3px; padding: 3.5px 8px; background: #f4f4f5; margin-bottom: 2px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 900; text-transform: uppercase;">Post-Mock Green-Pen Feedback &amp; Improvement Target (DIRT)</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.3pt; font-weight: 700;">Record your total (/16) on Page ${totalPages}</span>
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 6.6pt; font-weight: 800; display: flex; align-items: baseline; gap: 5px; margin-bottom: 2px;">
          <span style="white-space: nowrap;">Strength (WWW):</span><div style="flex: 1; border-bottom: 1.1px solid #000000; height: 12px;"></div>
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 6.6pt; font-weight: 800; display: flex; align-items: baseline; gap: 5px;">
          <span style="white-space: nowrap;">Target / Missing Spec Detail to Add (EBI):</span><div style="flex: 1; border-bottom: 1.1px solid #000000; height: 12px;"></div>
        </div>
      </div>
      ${renderClassicFooter(rightPageNum, booklet, totalPages)}
    </div>
  </div>`;
}

// ============================================================================
// OUTSIDE BACK COVER & EXPANDED ASSESSMENT RECORD
// Modeled directly on renderWfBackCover (render_medicine_western_front_twopage_workbook.cjs)
// ============================================================================
function renderKt5LondonBackCover(booklet) {
  const totalPages = booklet.totalPages;
  const lessons = booklet.lessons;

  const assessmentRows = [
    {
      enquiry: 'KT 5.1',
      q1: '<strong>Q2(a):</strong> Source Utility (1939 Evacuation &amp; Poplar Shelters) [8m]',
      p1: 'p. 5–6',
      max1: 8,
      q2: '<strong>Q1 &amp; Q2(b):</strong> Two Features (Pied Piper / ARP) + 2&times; Follow-Up [14m]',
      p2: 'p. 6–7',
      max2: 14,
    },
    {
      enquiry: 'KT 5.2',
      q1: '<strong>Q2(a):</strong> Source Utility (V2 Damage Photo &amp; Gaida Memoir) [8m]',
      p1: 'p. 9–10',
      max1: 8,
      q2: '<strong>Q1 &amp; Q2(b):</strong> Two Features (Black Saturday / Deptford) + Follow-Up [14m]',
      p2: 'p. 10–11',
      max2: 14,
    },
    {
      enquiry: 'KT 5.3a',
      q1: '<strong>Q2(a):</strong> Source Utility (East End Shelters &amp; Bethnal Green) [8m]',
      p1: 'p. 13–14',
      max1: 8,
      q2: '<strong>Q1 &amp; Q2(b):</strong> Two Features (Tubes / Mickey’s) + 2&times; Follow-Up [14m]',
      p2: 'p. 14–15',
      max2: 14,
    },
    {
      enquiry: 'KT 5.3b',
      q1: '<strong>Q2(a):</strong> Source Utility (Holland House &amp; Morale Intelligence) [8m]',
      p1: 'p. 17–18',
      max1: 8,
      q2: '<strong>Q1 &amp; Q2(b):</strong> Two Features (Blackout / Leisure) + Follow-Up [14m]',
      p2: 'p. 18–19',
      max2: 14,
    },
    {
      enquiry: 'KT 5.4',
      q1: '<strong>Q2(a):</strong> Source Utility (Dig for Victory &amp; Hyde Park Plots) [8m]',
      p1: 'p. 21–22',
      max1: 8,
      q2: '<strong>Q1 &amp; Q2(b):</strong> Two Features (Palace / War Rooms) + Follow-Up [14m]',
      p2: 'p. 22–23',
      max2: 14,
    },
    {
      enquiry: 'KT 5.5',
      q1: '<strong>Q2(a):</strong> Source Utility (Mass Observation Reels &amp; Censor Notes) [8m]',
      p1: 'p. 25–26',
      max1: 8,
      q2: '<strong>Q1 &amp; Q2(b):</strong> Two Features (MOI / Censorship) + 2&times; Follow-Up [14m]',
      p2: 'p. 26–27',
      max2: 14,
    },
  ];

  const tableBodyHtml = assessmentRows
    .map(
      (item) => `
      <tr style="border-bottom: 1px dashed #cbd5e1;">
        <td rowspan="2" style="padding: 6px 4px; text-align: center; font-weight: 900; font-size: 8.6pt; border-right: 1.2px solid #cbd5e1; background: #f0f4f9; color: #0f284e; vertical-align: middle;">
          ${item.enquiry}
        </td>
        <td style="padding: 6.5px 8px; font-weight: 600; line-height: 1.3; border-right: 1.2px solid #cbd5e1; font-size: 7.7pt; color: #0f284e;">
          ${item.q1}
        </td>
        <td style="padding: 6.5px 4px; text-align: center; font-weight: 800; font-size: 7.8pt; border-right: 1.2px solid #cbd5e1; white-space: nowrap; color: #0f284e;">
          ${item.p1}
        </td>
        <td style="padding: 6.5px 4px; text-align: center; font-size: 8.6pt; font-weight: 900; border-right: 1.2px solid #cbd5e1; white-space: nowrap; color: #0f284e;">
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / ${item.max1}
        </td>
        <td rowspan="2" style="padding: 5px 8px; vertical-align: top; font-size: 7.5pt; background: #ffffff;">
          <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; color: #475569; font-weight: 700; text-transform: uppercase; margin-bottom: 2px;">
            Feedback &bull; Next Steps:
          </div>
          <div style="display: flex; flex-direction: column; justify-content: space-around; height: 15.5mm;">
            <div style="border-bottom: 1px dotted #94a3b8; height: 4.5mm;"></div>
            <div style="border-bottom: 1px dotted #94a3b8; height: 4.5mm;"></div>
            <div style="border-bottom: 1px dotted #94a3b8; height: 4.5mm;"></div>
          </div>
        </td>
      </tr>
      <tr style="border-bottom: 1.5px solid #0f284e;">
        <td style="padding: 6.5px 8px; font-weight: 600; line-height: 1.3; border-right: 1.2px solid #cbd5e1; font-size: 7.7pt; color: #0f284e;">
          ${item.q2}
        </td>
        <td style="padding: 6.5px 4px; text-align: center; font-weight: 800; font-size: 7.8pt; border-right: 1.2px solid #cbd5e1; white-space: nowrap; color: #0f284e;">
          ${item.p2}
        </td>
        <td style="padding: 6.5px 4px; text-align: center; font-size: 8.6pt; font-weight: 900; border-right: 1.2px solid #cbd5e1; white-space: nowrap; color: #0f284e;">
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / ${item.max2}
        </td>
      </tr>`,
    )
    .join('\n');

  const shortLabels = [
    'Target & ARP',
    'Blitz & V1/V2',
    'Tubes & Crashes',
    'Daily Life',
    'Royals & Bunker',
    'Spin & Sources',
  ];

  const dualQrsHtml = lessons
    .map((cfg, idx) => {
      const lessonUrl = `${HUB_BASE}/?unit=warfare_british_society&lesson=${cfg.lessonId}&view=lessons`;
      const quizUrl = `${HUB_BASE}/?unit=warfare_british_society&lesson=${cfg.lessonId}&quiz=true`;
      const lessonQrSvg = generateQrSvg(lessonUrl);
      const quizQrSvg = generateQrSvg(quizUrl);
      return `
        <div style="border: 1.2px solid #0f284e; border-radius: 3px; padding: 3px 2px; background: #ffffff; display: flex; flex-direction: column; align-items: center; justify-content: space-between;">
          <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; text-transform: uppercase; margin-bottom: 1px; color: #0f284e;">
            ${cfg.code}
          </div>
          <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 700; color: #475569; margin-bottom: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%;">
            ${shortLabels[idx]}
          </div>
          <div style="display: flex; flex-direction: column; align-items: center; margin-bottom: 3px; width: 100%;">
            <div style="width: 15mm; height: 15mm; margin: 0 auto 1px auto;">${lessonQrSvg}</div>
            <span style="font-family: 'Inter', sans-serif; font-size: 6.5pt; font-weight: 800; text-transform: uppercase; background: #0f284e; color: #ffffff; padding: 1px 3px; border-radius: 2px; white-space: nowrap;">
              Lesson Hub
            </span>
          </div>
          <div style="display: flex; flex-direction: column; align-items: center; width: 100%;">
            <div style="width: 15mm; height: 15mm; margin: 0 auto 1px auto;">${quizQrSvg}</div>
            <span style="font-family: 'Inter', sans-serif; font-size: 6.5pt; font-weight: 800; text-transform: uppercase; background: #0f284e; color: #ffffff; padding: 1px 3px; border-radius: 2px; white-space: nowrap;">
              Practice Quiz
            </span>
          </div>
          <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; color: #0f284e; margin-top: 2px; white-space: nowrap; border: 1px solid #0f284e; border-radius: 2px; padding: 1px 3px; background: #f0f4f9;">
            Score: [&nbsp;&nbsp;&nbsp; <strong>/ 10</strong>]
          </div>
        </div>`;
    })
    .join('\n');

  return `
  <div class="page page-container verso-page" id="page-${totalPages}" data-backcover-page data-department-name="The History Department">
    <div class="page-body-full" style="display: flex; flex-direction: column; justify-content: space-between; height: 100%;">
      <div>
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #0f284e; padding-bottom: 3px; margin-bottom: 4px;">
          <div data-department-name="The History Department">
            <span style="font-family: 'Inter', sans-serif; font-size: 9.5pt; font-weight: 900; color: #0f284e; text-transform: uppercase; letter-spacing: 0.7px;">
              <span class="school-brand-target">The History Department</span>
            </span>
          </div>
          <div style="font-family: 'Inter', sans-serif; font-size: 8.2pt; font-weight: 800; color: #0f284e;">
            KEY TOPIC 5 ASSESSMENT RECORD &bull; 6 ENQUIRIES &bull; 1939–1945
          </div>
        </div>

        <div style="border: 1.5px solid #0f284e; border-radius: 4px; padding: 6px 12px; background: #ffffff; display: grid; grid-template-columns: 2fr 1fr 1fr; gap: 14px; align-items: center; margin-bottom: 4px;">
          <div style="display: flex; align-items: baseline;">
            <strong style="font-family: 'Inter', sans-serif; font-size: 8.0pt; color: #0f284e; text-transform: uppercase; margin-right: 8px;">Pupil Name:</strong>
            <div style="flex: 1; border-bottom: 1.4px solid #0f284e; height: 13px;"></div>
          </div>
          <div style="display: flex; align-items: baseline;">
            <strong style="font-family: 'Inter', sans-serif; font-size: 8.0pt; color: #0f284e; text-transform: uppercase; margin-right: 8px;">Target:</strong>
            <div style="flex: 1; border-bottom: 1.4px solid #0f284e; height: 13px;"></div>
          </div>
          <div style="display: flex; align-items: baseline;">
            <strong style="font-family: 'Inter', sans-serif; font-size: 8.0pt; color: #0f284e; text-transform: uppercase; margin-right: 8px;">Current Grade:</strong>
            <div style="flex: 1; border-bottom: 1.4px solid #0f284e; height: 13px;"></div>
          </div>
        </div>

        <div style="border: 1.5px solid #0f284e; border-radius: 4px; overflow: hidden; margin-bottom: 4px;">
          <table style="width: 100%; border-collapse: collapse; font-family: 'Inter', sans-serif;">
            <thead>
              <tr style="background: #0f284e; color: #ffffff; text-transform: uppercase; letter-spacing: 0.4px;">
                <th style="padding: 5px 4px; text-align: center; width: 8.5%; font-size: 7.5pt; font-weight: 800;">Enquiry</th>
                <th style="padding: 5px 8px; text-align: left; width: 41.5%; font-size: 7.5pt; font-weight: 800; border-left: 1px solid rgba(255,255,255,0.25);">Assessment Component Focus</th>
                <th style="padding: 5px 4px; text-align: center; width: 8.5%; font-size: 7.5pt; font-weight: 800; border-left: 1px solid rgba(255,255,255,0.25);">Page</th>
                <th style="padding: 5px 4px; text-align: center; width: 10.5%; font-size: 7.5pt; font-weight: 800; border-left: 1px solid rgba(255,255,255,0.25);">Score</th>
                <th style="padding: 5px 8px; text-align: left; width: 31%; font-size: 7.5pt; font-weight: 800; border-left: 1px solid rgba(255,255,255,0.25);">Teacher Comment &amp; Next Steps</th>
              </tr>
            </thead>
            <tbody>${tableBodyHtml}</tbody>
          </table>
        </div>
      </div>

      <div>
        <div style="border: 1.5px solid #0f284e; border-radius: 4px; padding: 4px 6px; background: #f0f4f9; margin-bottom: 4px;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 3px;">
            <strong style="font-family: 'Inter', sans-serif; font-size: 7.5pt; text-transform: uppercase; letter-spacing: 0.4px; color: #0f284e;">
              &bull; Digital Learning &amp; Retrieval Hub &bull; Interactive Lessons &amp; Quizzes
            </strong>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 700; color: #475569;">
              The History Revision Hub &bull; 1HI0/12 Section A
            </span>
          </div>
          <div style="display: grid; grid-template-columns: repeat(6, 1fr); gap: 4px;">
            ${dualQrsHtml}
          </div>
        </div>
        ${renderClassicFooter(totalPages, booklet, totalPages)}
      </div>
    </div>
  </div>`;
}

function renderThematicBackCover(booklet) {
  const totalPages = booklet.totalPages;
  const unitHubUrl = `${HUB_BASE}/?view=lessons&unit=warfare_british_society&lesson=${booklet.lessons[0].lessonId}`;
  const unitHubQrSvg = generateQrSvg(unitHubUrl);

  const assessmentRowsHtml = booklet.lessons
    .map((l) => {
      const qrUrl = `${HUB_BASE}/?view=quiz&unit=warfare_british_society&lesson=${l.lessonId}`;
      const qrSvg = generateQrSvg(qrUrl);
      const qExtLbl = l.extended.extLabel;
      const qExtMax = l.extended.marks;
      return `
      <tr style="border-bottom: 1.2px solid #cbd5e1; background: #ffffff;">
        <td style="padding: 5px 4px; text-align: center; font-weight: 900; font-size: 8.2pt; color: #0f284e; border-right: 1px solid #cbd5e1; background: #f8fafc;">${esc(l.code)}</td>
        <td style="padding: 5px 7px; font-size: 7.6pt; color: #0f172a; border-right: 1px solid #cbd5e1; line-height: 1.25;">
          <div style="font-weight: 800; color: #0f284e;">${esc(l.subTitle)}</div>
          <div style="font-size: 7.5pt; color: #334155;">Do Now (/10) &bull; Q3 Comp (/4) &bull; ${esc(qExtLbl)} (/${qExtMax})</div>
        </td>
        <td style="padding: 5px 4px; text-align: center; font-weight: 800; font-size: 7.7pt; color: #0f284e; border-right: 1px solid #cbd5e1; white-space: nowrap;">${esc(l.pages)}</td>
        <td style="padding: 5px 4px; text-align: center; font-weight: 900; font-size: 8.0pt; color: #0f284e; border-right: 1px solid #cbd5e1; white-space: nowrap;">&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / ${4 + qExtMax}</td>
        <td style="padding: 4px 7px; vertical-align: top; border-right: 1px solid #cbd5e1;">
          <div style="height: 4.8mm; border-bottom: 1px dotted #94a3b8;"></div>
          <div style="height: 4.8mm; border-bottom: 1px dotted #94a3b8;"></div>
        </td>
        <td style="padding: 3px; text-align: center; vertical-align: middle; width: 14mm;">
          <div style="width: 11.5mm; height: 11.5mm; border: 1px solid #0f284e; padding: 1px; margin: 0 auto; background: #ffffff;">${qrSvg}</div>
        </td>
      </tr>`;
    })
    .join('\n');

  const anchorDatesHtml = booklet.anchorDates
    .map(
      (d) => `
      <div style="display: flex; align-items: baseline; gap: 6px; font-family: 'Inter', sans-serif; font-size: 7.9pt; line-height: 1.24;">
        <span style="background: #f1f5f9; border: 0.9px solid #0f284e; color: #0f284e; font-weight: 900; font-size: 7.5pt; padding: 0.5px 5px; border-radius: 2px; white-space: nowrap; flex-shrink: 0;">${d.date}</span>
        <span style="color: #1e293b; font-weight: 600;">${d.event}</span>
      </div>`,
    )
    .join('\n');

  const linesBlock = (n) =>
    Array.from({ length: n })
      .map(() => `<div data-dirt-line style="height: 7.2mm; border-bottom: 0.85px solid #475569;"></div>`)
      .join('');

  return `
  <div class="page page-container verso-page" id="page-${totalPages}" data-backcover-page data-department-name="The History Department">
    <div class="page-body-full" style="display: flex; flex-direction: column; justify-content: space-between; height: 100%; font-family: 'Inter', sans-serif; color: #0f172a;">
      <div>
        <div style="display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2.5px solid #0f284e; padding-bottom: 4px; margin-bottom: 5px;">
          <div>
            <div style="font-size: 7.8pt; font-weight: 800; letter-spacing: 0.9px; text-transform: uppercase; color: #b91c1c; margin-bottom: 1px;">
              Key Topic ${booklet.keyTopicNum} &bull; Expanded Assessment Record &amp; Revision Tracker
            </div>
            <h1 style="font-family: 'Playfair Display', Georgia, serif; font-size: 14.6pt; font-weight: 900; color: #0f284e; margin: 0; line-height: 1.06;">
              ${esc(booklet.title)}
            </h1>
          </div>
          <div style="text-align: right; flex-shrink: 0;">
            <div style="font-size: 9.6pt; font-weight: 900; letter-spacing: 0.6px; text-transform: uppercase; color: #0f284e;">
              <span class="school-brand-target">The History Department</span>
            </div>
            <div style="font-size: 7.6pt; font-weight: 600; color: #475569;">
              The History Revision Hub &bull; Edexcel GCSE (1HI0/12)
            </div>
          </div>
        </div>

        <div style="border: 1.4px solid #0f284e; border-radius: 3.5px; padding: 5px 10px; background: #ffffff; display: grid; grid-template-columns: 2fr 1fr 1fr; gap: 12px; align-items: center; margin-bottom: 5px;">
          <div style="display: flex; align-items: baseline; gap: 6px; font-size: 8.1pt; font-weight: 800; text-transform: uppercase; color: #0f284e;"><span>Pupil Name:</span><span style="flex: 1; border-bottom: 1.2px solid #0f284e; height: 11px;"></span></div>
          <div style="display: flex; align-items: baseline; gap: 6px; font-size: 8.1pt; font-weight: 800; text-transform: uppercase; color: #0f284e;"><span>Target:</span><span style="flex: 1; border-bottom: 1.2px solid #0f284e; height: 11px;"></span></div>
          <div style="display: flex; align-items: baseline; gap: 6px; font-size: 8.1pt; font-weight: 800; text-transform: uppercase; color: #0f284e;"><span>Current Grade:</span><span style="flex: 1; border-bottom: 1.2px solid #0f284e; height: 11px;"></span></div>
        </div>

        <div style="border: 1.4px solid #0f284e; border-radius: 4px; overflow: hidden; margin-bottom: 5px;">
          <table style="width: 100%; border-collapse: collapse; font-family: 'Inter', sans-serif;">
            <thead>
              <tr style="background: #0f284e; color: #ffffff; text-transform: uppercase;">
                <th style="padding: 4.5px 4px; text-align: center; width: 9%; font-size: 7.5pt; font-weight: 800;">Enquiry</th>
                <th style="padding: 4.5px 7px; text-align: left; width: 39%; font-size: 7.5pt; font-weight: 800; border-left: 1px solid rgba(255,255,255,0.25);">Assessment Component Focus</th>
                <th style="padding: 4.5px 4px; text-align: center; width: 10%; font-size: 7.5pt; font-weight: 800; border-left: 1px solid rgba(255,255,255,0.25);">Page</th>
                <th style="padding: 4.5px 4px; text-align: center; width: 10%; font-size: 7.5pt; font-weight: 800; border-left: 1px solid rgba(255,255,255,0.25);">Score</th>
                <th style="padding: 4.5px 7px; text-align: left; width: 22%; font-size: 7.5pt; font-weight: 800; border-left: 1px solid rgba(255,255,255,0.25);">Teacher Comment &amp; Next Steps</th>
                <th style="padding: 4.5px 4px; text-align: center; width: 10%; font-size: 7.5pt; font-weight: 800; border-left: 1px solid rgba(255,255,255,0.25);">Quiz QR</th>
              </tr>
            </thead>
            <tbody>${assessmentRowsHtml}</tbody>
          </table>
        </div>
      </div>

      <div style="border: 1.3px solid #0f284e; border-radius: 4px; overflow: hidden; margin-bottom: 5px; flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div style="background: #0f284e; color: #ffffff; padding: 4px 10px; display: flex; justify-content: space-between; align-items: center; flex-shrink: 0;">
          <span style="font-size: 8.2pt; font-weight: 900; letter-spacing: 0.4px; text-transform: uppercase;">
            End-of-Topic Mini-Mock &amp; Green-Pen Feedback (DIRT)
          </span>
          <div style="display: flex; gap: 14px; font-size: 7.8pt; font-weight: 800;">
            <span>Mini-Mock (pp. 14–15): <span style="display: inline-block; width: 10mm; border-bottom: 1px solid rgba(255,255,255,0.85); margin-left: 3px;"></span> / 16</span>
            <span>Topic Grade: <span style="display: inline-block; width: 12mm; border-bottom: 1px solid rgba(255,255,255,0.85); margin-left: 3px;"></span></span>
          </div>
        </div>
        <div style="padding: 5px 10px; display: flex; flex-direction: column; justify-content: space-between; gap: 4px; flex: 1; min-height: 0;">
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px;">
            <div>
              <div style="font-size: 7.8pt; font-weight: 900; text-transform: uppercase; color: #0f284e; margin-bottom: 1px;">What Went Well (WWW)</div>
              ${linesBlock(3)}
            </div>
            <div>
              <div style="font-size: 7.8pt; font-weight: 900; text-transform: uppercase; color: #b91c1c; margin-bottom: 1px;">Priority Next Step (EBI)</div>
              ${linesBlock(3)}
            </div>
          </div>
          <div>
            <div style="font-size: 7.8pt; font-weight: 900; text-transform: uppercase; color: #0f284e; margin-bottom: 1px;">Pupil Green-Pen Response (Improvement Action)</div>
            ${linesBlock(3)}
          </div>
          <div style="display: grid; grid-template-columns: 1.2fr 1.2fr 0.7fr; gap: 12px; margin-top: auto; padding-top: 3px; border-top: 1px dashed #cbd5e1; font-size: 7.7pt; font-weight: 800; color: #334155; text-transform: uppercase;">
            <div style="display: flex; align-items: baseline; gap: 5px;"><span>Teacher:</span><span style="flex: 1; border-bottom: 1px solid #475569; height: 10px;"></span></div>
            <div style="display: flex; align-items: baseline; gap: 5px;"><span>Parent / Carer Sign:</span><span style="flex: 1; border-bottom: 1px solid #475569; height: 10px;"></span></div>
            <div style="display: flex; align-items: baseline; gap: 5px;"><span>Date:</span><span style="flex: 1; border-bottom: 1px solid #475569; height: 10px;"></span></div>
          </div>
        </div>
      </div>

      <div>
        <div style="border: 1.2px solid #cbd5e1; border-top: 2px solid #0f284e; border-radius: 3.5px; padding: 4.5px 9px; background: #ffffff; margin-bottom: 4.5px;">
          <div style="font-size: 8.1pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px; color: #0f284e; margin-bottom: 3px; display: flex; justify-content: space-between; align-items: baseline;">
            <span>Key Topic ${booklet.keyTopicNum} &bull; Six Anchor Dates to Know Cold</span>
            <span style="font-weight: 600; text-transform: none; color: #64748b; font-size: 7.6pt;">Cover events and test yourself from dates</span>
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 3px 12px;">
            ${anchorDatesHtml}
          </div>
        </div>

        <div style="display: flex; align-items: center; justify-content: space-between; gap: 10px; background: #f8fafc; border: 1.2px solid #0f284e; border-left: 4px solid #b91c1c; border-radius: 3.5px; padding: 4.5px 10px; margin-bottom: 4px;">
          <div style="flex: 1;">
            <div style="font-size: 8.1pt; font-weight: 900; text-transform: uppercase; color: #0f284e; margin-bottom: 1.5px;">5-Minute Home Revision Check</div>
            <p style="font-size: 7.8pt; line-height: 1.28; color: #334155; margin: 0;">Scan any QR code above for a 10-question audio quiz &amp; key-term flashcards. Practise talking through your centrefold timeline (pp. 8–9) before assessments.</p>
          </div>
          <div style="display: flex; align-items: center; gap: 7px; flex-shrink: 0; padding-left: 10px; border-left: 1px solid #cbd5e1;">
            <div style="text-align: right; font-size: 7.5pt; line-height: 1.2; color: #0f284e;">
              <strong style="display: block; font-size: 7.6pt; text-transform: uppercase;">Full KT${booklet.keyTopicNum} Hub</strong>
              Audio &bull; Maps &bull; Quiz<br/>
              historyrevisionhub.co.uk
            </div>
            <div style="width: 14mm; height: 14mm; border: 1px solid #0f284e; padding: 1.5px; background: #ffffff;">${unitHubQrSvg}</div>
          </div>
        </div>
        ${renderClassicFooter(totalPages, booklet, totalPages)}
      </div>
    </div>
  </div>`;
}

function buildBookletConfig(eraKey) {
  const freshUnitData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'warfare_british_society.json'), 'utf8'));
  const meta = ERA_METADATA[eraKey];
  const lessons = meta.lessonIndices.map((lIdx, idxInKt) =>
    buildLessonConfig(freshUnitData.lessons[lIdx], lIdx, idxInKt, meta.keyTopicNum),
  );
  return { ...meta, lessons };
}

function collectRequiredImages(booklets) {
  const set = new Set();
  for (const b of booklets) {
    if (b.cover && b.cover.imgRel) set.add(b.cover.imgRel);
    for (const l of b.lessons) {
      if (l.isHistoricEnv && l.sourceA && l.sourceA.image) {
        set.add(l.sourceA.image);
      }
    }
  }
  return Array.from(set);
}

function buildBookletHtml(booklet, imgMap) {
  const { lessons, totalPages } = booklet;
  const frontCoverHtml = renderFrontCover(booklet, imgMap);
  const backCoverHtml = booklet.isHistoricEnv
    ? renderKt5LondonBackCover(booklet)
    : renderThematicBackCover(booklet);

  let html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${esc(booklet.title)} — Pupil Workbook (1HI0/12)</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=Playfair+Display:wght@700;800;900&display=swap" rel="stylesheet">
  ${GOLDEN_STYLE}
  ${WB_EXTRA_STYLE}
</head>
<body>
`;
  html += frontCoverHtml;

  if (booklet.isHistoricEnv) {
    html += renderKt5TimelineSpread(booklet);
    for (const lessonCfg of lessons) {
      const p1 = lessonCfg.startPage;
      html += renderEnquirySpinePage(lessonCfg, p1, booklet, totalPages);
      html += renderLondonExamPages(lessonCfg, p1 + 1, p1 + 2, p1 + 3, booklet, imgMap, totalPages);
    }
  } else {
    html += renderEnquirySpinePage(lessons[0], 2, booklet, totalPages);
    html += renderThematicRectoPage(lessons[0], 3, booklet, totalPages);
    html += renderEnquirySpinePage(lessons[1], 4, booklet, totalPages);
    html += renderThematicRectoPage(lessons[1], 5, booklet, totalPages);
    html += renderEnquirySpinePage(lessons[2], 6, booklet, totalPages);
    html += renderThematicRectoPage(lessons[2], 7, booklet, totalPages);
    html += renderCentrefoldTimeline(booklet, 8, 9, totalPages);
    html += renderEnquirySpinePage(lessons[3], 10, booklet, totalPages);
    html += renderThematicRectoPage(lessons[3], 11, booklet, totalPages);
    html += renderWorkoutSpread(booklet, totalPages);
    html += renderColdMiniMockSpread(booklet, 14, 15, totalPages);
  }

  html += backCoverHtml;
  html += `
  <script>
    function autoFillWritingLines() {
      document.querySelectorAll('[data-auto-lines]').forEach(function (el) {
        el.innerHTML = '';
        var availablePx = el.clientHeight;
        var lineHMm = parseFloat(el.dataset.lineHeight || '8.5');
        var lineHPx = lineHMm * (96 / 25.4);
        var count = Math.max(1, Math.floor(availablePx / lineHPx));
        var workedCue = el.dataset.workedCue || '';
        var workedNote = el.dataset.workedNote || '';
        var rows = [];
        for (var i = 0; i < count; i++) {
          if (i === 0 && workedNote) {
            rows.push(
              '<div class="task-line wb-ruled-line" style="height: ' + lineHMm + 'mm; flex: none; display: flex; align-items: flex-end; padding-bottom: 2px; font-family: Inter, sans-serif; font-style: italic; color: #334155;">' +
                '<span style="width: 16mm; flex-shrink: 0; padding: 0 2.5px 0 0; font-size: 6.0pt; font-weight: 800; color: #000000; white-space: nowrap; overflow: hidden;">' +
                workedCue +
                '</span>' +
                '<span style="flex: 1; padding: 0 6px; font-size: 6.85pt; font-weight: 600; white-space: nowrap; overflow: hidden;">' +
                workedNote +
                '</span></div>'
            );
          } else {
            rows.push('<div class="task-line wb-ruled-line" style="height: ' + lineHMm + 'mm; flex: none;"></div>');
          }
        }
        el.innerHTML = rows.join('');
      });
    }
    ${getCoverAutoFitScript()}
    function runWorkbookLayoutPass() {
      autoFitCoverTypography();
      autoFillWritingLines();
    }
    window.addEventListener('DOMContentLoaded', runWorkbookLayoutPass);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(runWorkbookLayoutPass);
    }
    if (document.readyState !== 'loading') runWorkbookLayoutPass();
  </script>
</body>
</html>`;

  return html;
}

async function safeCloseBrowser(browser) {
  try {
    await Promise.race([
      browser.close(),
      new Promise((resolve) => setTimeout(resolve, 2500)),
    ]);
  } catch (e) {}
  try {
    const proc = browser.process && browser.process();
    if (proc && !proc.killed) proc.kill('SIGKILL');
  } catch (e) {}
}

async function compileAll() {
  const eraKeys = ['medieval', 'early_modern', '18th_19th', 'modern', 'london_ww2'];
  const booklets = eraKeys.map((k) => buildBookletConfig(k));
  const imgMap = await buildCompressedImageMap(collectRequiredImages(booklets));

  const chromePath =
    process.env.PUPPETEER_EXECUTABLE_PATH ||
    (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
      ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
      : undefined);

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: chromePath,
    args: ['--allow-file-access-from-files', '--no-sandbox', '--disable-setuid-sandbox'],
  });

  const shotsDir = path.join(
    'C:',
    'Users',
    'fives',
    '.gemini',
    'antigravity',
    'brain',
    'd1aa42c7-ccd7-4656-a762-da6f357e3e3d',
    'scratch',
    'workbook_shots',
  );
  fs.mkdirSync(shotsDir, { recursive: true });

  const compiledPdfs = [];
  const combinedBodyChunks = [];

  try {
    for (const booklet of booklets) {
      const eraKey = booklet.id;
      const expectedPages = booklet.totalPages;
      const html = buildBookletHtml(booklet, imgMap);
      const pubHtml = path.join(ROOT, 'public', 'units', 'warfare_british_society', `pupil_workbook_${eraKey}.html`);
      const srcHtml = path.join(ROOT, 'units', 'warfare_british_society', `pupil_workbook_${eraKey}.html`);
      fs.mkdirSync(path.dirname(pubHtml), { recursive: true });
      fs.mkdirSync(path.dirname(srcHtml), { recursive: true });
      fs.writeFileSync(pubHtml, html, 'utf8');
      fs.writeFileSync(srcHtml, html, 'utf8');

      const bodyInner = ((html.match(/<body>([\s\S]*?)<script>/) || [])[1] || '').replace(
        /id="page-(\d+)"/g,
        `id="${eraKey}-page-$1"`,
      );
      combinedBodyChunks.push(bodyInner);

      const page = await browser.newPage();
      await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: 2 });
      await page.goto('file:///' + pubHtml.replace(/\\/g, '/'), { waitUntil: 'networkidle0', timeout: 60000 });
      await page.evaluateHandle('document.fonts.ready');
      await page.evaluate(() => {
        if (typeof window.autoFitCoverTypography === 'function') window.autoFitCoverTypography();
        if (typeof window.autoFillWritingLines === 'function') window.autoFillWritingLines();
      });

      const checkOverflowsScript = path.join(ROOT, 'scripts', 'check_overflows.cjs');
      execSync(`node "${checkOverflowsScript}" "${pubHtml}" --strict`, { stdio: 'inherit' });

      // Visual PNG verification captures
      const pageEls = await page.$$('.page-container');
      if (eraKey === 'medieval') {
        for (const n of [1, 2, 3, 16]) {
          if (pageEls[n - 1]) await pageEls[n - 1].screenshot({ path: path.join(shotsDir, `kt1_p${String(n).padStart(2, '0')}.png`) });
        }
      } else if (eraKey === 'london_ww2') {
        for (const n of [1, 2, 4, 5, 6, 7, 28]) {
          if (pageEls[n - 1]) await pageEls[n - 1].screenshot({ path: path.join(shotsDir, `kt5_p${String(n).padStart(2, '0')}.png`) });
        }
      }

      const pdfPath = path.join(ROOT, 'public', 'pdfs', `warfare_british_society_pupil_workbook_${eraKey}.pdf`);
      await page.pdf({
        path: pdfPath,
        format: 'A4',
        printBackground: true,
        preferCSSPageSize: true,
        timeout: 120000,
      });
      await page.close();

      const pdfBytes = fs.readFileSync(pdfPath);
      const sizeMiB = pdfBytes.length / (1024 * 1024);
      const parsed = await pdfParse(pdfBytes);
      if (parsed.numpages !== expectedPages) {
        throw new Error(`❌ Skia Spillover on ${eraKey}: got ${parsed.numpages} pages (expected ${expectedPages})!`);
      }
      if (sizeMiB >= 24) {
        throw new Error(`❌ PDF Size Gate failed on ${eraKey}: ${sizeMiB.toFixed(2)} MiB >= 24 MiB!`);
      }
      compiledPdfs.push(pdfPath);
      console.log(`✅ Compiled & Verified ${eraKey}: ${parsed.numpages}/${expectedPages} pages, ${sizeMiB.toFixed(2)} MiB, 0px overflow -> ${pdfPath}`);
    }
  } finally {
    await safeCloseBrowser(browser);
  }

  // Merge all 5 booklets (4×16p + 28p = 92p) into Master Pupil Workbook (< 24 MiB)
  const mergedPdf = await PDFDocument.create();
  for (const p of compiledPdfs) {
    const doc = await PDFDocument.load(fs.readFileSync(p));
    const copied = await mergedPdf.copyPages(doc, doc.getPageIndices());
    copied.forEach((pg) => mergedPdf.addPage(pg));
  }
  const masterBytes = await mergedPdf.save({ useObjectStreams: true });
  const masterPdfPath = path.join(ROOT, 'public', 'pdfs', 'warfare_british_society_pupil_workbook.pdf');
  const masterAliasPath = path.join(ROOT, 'public', 'pdfs', 'warfare_british_society_pupil_workbook_master.pdf');
  fs.writeFileSync(masterPdfPath, masterBytes);
  fs.writeFileSync(masterAliasPath, masterBytes);

  const masterMiB = masterBytes.length / (1024 * 1024);
  const masterParsed = await pdfParse(fs.readFileSync(masterPdfPath));
  if (masterParsed.numpages !== 92) {
    throw new Error(`❌ Master Workbook expected 92 pages, got ${masterParsed.numpages}`);
  }
  if (masterMiB >= 24) {
    throw new Error(`❌ Master Workbook PDF too heavy: ${masterMiB.toFixed(2)} MiB >= 24 MiB`);
  }

  const sampleHtml = fs.readFileSync(path.join(ROOT, 'public', 'units', 'warfare_british_society', 'pupil_workbook_medieval.html'), 'utf8');
  const headPart = sampleHtml.split('<body>')[0].replace(/Warfare in Medieval England, c1250–c1500/, 'Complete Master Pupil Workbook (KT1–KT5 • 92 Pages)');
  const tailPart = '  <script>' + sampleHtml.split('<script>')[1];
  const masterHtml = `${headPart}<body>\n${combinedBodyChunks.join('\n')}\n${tailPart}`;
  fs.writeFileSync(path.join(ROOT, 'public', 'units', 'warfare_british_society', 'pupil_workbook.html'), masterHtml, 'utf8');
  fs.writeFileSync(path.join(ROOT, 'units', 'warfare_british_society', 'pupil_workbook.html'), masterHtml, 'utf8');

  console.log(`✅ Merged & Verified Master Pupil Workbook: ${masterParsed.numpages}/92 pages, ${masterMiB.toFixed(2)} MiB -> ${masterPdfPath}`);
}

module.exports = {
  ERA_METADATA,
  buildBookletConfig,
  buildBookletHtml,
  compileAll,
};

if (require.main === module) {
  compileAll()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
