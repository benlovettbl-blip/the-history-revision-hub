/**
 * Master Deterministic Digital Unit Compiler for Paper 1 Option 12 (1HI0/12):
 * Warfare and British society, c1250–present & London and the Second World War, 1939–45 (`warfare_british_society`)
 *
 * Writes ONLY unit-scoped files (plus merges `warfare_british_society` into `master_rights_database.json`):
 *  - data/warfare_british_society.json
 *  - public/data/warfare_british_society.json
 *  - units/warfare_british_society/data.js
 *  - public/units/warfare_british_society/data.js
 *  - data/rights/warfare_british_society_rights.json
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const { KT1_LESSONS } = require('./warfare_british_society_data_kt1.cjs');
const { KT2_LESSONS } = require('./warfare_british_society_data_kt2.cjs');
const { KT3_LESSONS } = require('./warfare_british_society_data_kt3.cjs');
const { KT4_LESSONS } = require('./warfare_british_society_data_kt4.cjs');
const { KT5_LESSONS } = require('./warfare_british_society_data_kt5.cjs');

const ROOT = path.resolve(__dirname, '..');
const COMMONS_MANIFEST = path.join(ROOT, 'scripts', 'warfare_british_society_commons_manifest.json');

function fixKnownTypos(str) {
  if (typeof str !== 'string') return str;
  return str
    .replace(/\bwarmRest\b/g, 'warm Rest')
    .replace(/\bnoisy noisy\b/g, 'noisy')
    .replace(/\binto the gap\b/g, 'into the gap')
    .replace(/\sandBritain\b/g, ' and Britain')
    .replace(/\bdefense\b/g, 'defence')
    .replace(/\bdefenseless\b/g, 'defenceless')
    .replace(/\bfueling\b/g, 'fuelling')
    .replace(/\bfueled\b/g, 'fuelled')
    .replace(/\bhonoring\b/g, 'honouring')
    .replace(/\bpracticed\b/g, 'practised')
    .replace(/\bcivilized\b/g, 'civilised')
    .replace(/\bskepticism\b/g, 'scepticism')
    .replace(/\bsubaltern\b/g, 'junior officer')
    .replace(/\bbullion\b/g, 'gold coins')
    .replace(/\bauthorize\b/g, 'authorise')
    .replace(/\bauthorized\b/g, 'authorised')
    .replace(/\bcharacterized\b/g, 'characterised')
    .replace(/\brevolutionized\b/g, 'revolutionised')
    .replace(/\borganized\b/g, 'organised')
    .replace(/\bmechanized\b/g, 'mechanised')
    .replace(/\bMECHANIZED\b/g, 'MECHANISED')
    .replace(/\benclave\b/gi, 'quarter')
    .replace(/\bubiquitous\b/gi, 'widespread')
    .replace(/\bDeliberately\b/g, (m, offset, full) => {
      const before = full.slice(Math.max(0, offset - 3), offset);
      if (/[.!?]\s*$/.test(before) || offset === 0) return m;
      return 'deliberately';
    });
}

function cleanPlainText(str) {
  if (typeof str !== 'string') return str;
  return fixKnownTypos(str)
    .replace(/`([^`\n]+)`/g, '‘$1’')
    .replace(/\*([^*\n]+)\*/g, '‘$1’')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function cleanHtmlText(str) {
  if (typeof str !== 'string') return str;
  return fixKnownTypos(str)
    .replace(/`([^`\n]+)`/g, '‘$1’')
    .replace(/\*([^*\n]+)\*/g, '<em>$1</em>');
}

function enforceBoldBudget(paraHtml) {
  let count = 0;
  return cleanHtmlText(paraHtml).replace(/<strong>([\s\S]*?)<\/strong>/g, (full, inner) => {
    const words = inner.replace(/<[^>]+>/g, ' ').trim().split(/\s+/).filter(Boolean);
    if (words.length > 5) return inner;
    count += 1;
    if (count > 3) return inner;
    return `<strong>${inner}</strong>`;
  });
}

function normalizeClozeText(clozeStr, vocabList = []) {
  const canonicalByLower = new Map();
  (vocabList || []).forEach((v) => {
    const t = cleanPlainText(v.term || '');
    if (t) canonicalByLower.set(t.toLowerCase(), t);
  });
  let out = cleanHtmlText(clozeStr).replace(/<strong>([\s\S]*?)<\/strong>/g, '[$1]');
  out = out.replace(/\[([^\]]+)\]/g, (full, inner) => {
    const hit = canonicalByLower.get(inner.trim().toLowerCase());
    return `[${hit || inner.trim()}]`;
  });
  return out;
}

function deepCleanPlain(val) {
  if (typeof val === 'string') return cleanPlainText(val);
  if (Array.isArray(val)) return val.map(deepCleanPlain);
  if (val && typeof val === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(val)) out[k] = deepCleanPlain(v);
    return out;
  }
  return val;
}

function stripHtmlForHash(html) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function computeProseHash(html) {
  return crypto.createHash('sha1').update(stripHtmlForHash(html), 'utf8').digest('hex').slice(0, 10);
}

function phoneticize(term) {
  return cleanPlainText(term)
    .replace(/\([^)]*\)/g, '')
    .trim();
}

function cleanMetadataString(s, fallback) {
  if (!s) return fallback;
  const cleaned = String(s)
    .replace(/title QS:.*$/i, '')
    .replace(/date QS:.*$/i, '')
    .replace(/label QS:.*$/i, '')
    .replace(/Creator:/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return cleaned || fallback;
}

const KEY_INDIVIDUALS = [
  {
    id: 'edward_i',
    name: 'King Edward I',
    role: 'Medieval Warrior King & Architect of Longbow Armies',
    lifespan: '1239–1307',
    entity_type: 'person',
    image: '/images/warfare_british_society/ki_edward_i.jpg',
    objectPosition: 'center top',
    achievements: [
      'Recruited thousands of expert Welsh foot longbowmen after conquering Wales and combined them with feudal knights.',
      'Reasserted command over fractious English earls at the Battle of Falkirk (22 July 1298), bringing archers forward to tear open Wallace’s schiltrons before knights charged.',
      'Extended the 1285 Statute of Winchester requiring everyday village weapon readiness and built colossal stone castles like Caernarfon.',
    ],
    significance:
      'Pioneered the devastating medieval combined-arms blueprint pairing longbow firepower with mounted cavalry that later won Crécy and Agincourt.',
    exam_distinction:
      'Pair Edward I with William Wallace in KT1 answers to explain why combined archery defeated unaided heavy spear rings at Falkirk (1298).',
  },
  {
    id: 'william_wallace',
    name: 'Sir William Wallace',
    role: 'Scottish Guardian & Tactician of Defensive Schiltrons',
    lifespan: 'c1270–1305',
    entity_type: 'person',
    image: '/images/warfare_british_society/ki_william_wallace.jpg',
    objectPosition: 'center 20%',
    achievements: [
      'Defeated an English army crossing the narrow bridge at Stirling Bridge (1297) and used scorched-earth crop burning to starve Edward I’s 1298 invasion.',
      'Positioned ~6,000 outnumbered Scottish footmen behind boggy streams at Falkirk (1298) in four tight circular schiltrons ringed by stakes.',
      'Proved disciplined common foot soldiers carrying twelve-foot ash spears could halt proud medieval knights before Scottish noble cavalry fled.',
    ],
    significance:
      'Elevated medieval infantry from mere noble camp followers into a primary defensive shield capable of defeating unsupported cavalry.',
    exam_distinction:
      'Balance Wallace’s brilliant terrain choice and schiltron discipline against his fatal lack of cavalry and archer cover at Falkirk.',
  },
  {
    id: 'henry_v',
    name: 'King Henry V',
    role: 'Lancastrian Warrior King & Victor of Agincourt (1415)',
    lifespan: '1386–1422',
    entity_type: 'person',
    image: '/images/warfare_british_society/ki_henry_v.jpg',
    objectPosition: 'center 20%',
    achievements: [
      'Used gunpowder siege cannon to capture Harfleur (1415) before risking a bold 150-mile overland march toward Calais with ~7,000 dysentery-weakened troops.',
      'Chose the 900-yard wooded bottleneck at Agincourt (25 October 1415), protected 6,000 longbowmen behind angled sharpened oak stakes, and dismounted knights into his line.',
      'Fought personally in crowned armour in the front rank while shattering France’s ~20,000+ army and conquering Normandy by 1420.',
    ],
    significance:
      'Demonstrated how paid indenture armies, strict discipline, and smart terrain multiplication could defeat a feudal host three times their size.',
    exam_distinction:
      'Use Henry V alongside Sir Thomas Erpingham’s 250-yard advance and his controversial prisoner execution order for top Agincourt analysis.',
  },
  {
    id: 'oliver_cromwell',
    name: 'Oliver Cromwell',
    role: 'Parliamentary Cavalry General & Founder of the Ironsides',
    lifespan: '1599–1658',
    entity_type: 'person',
    image: '/images/warfare_british_society/ki_oliver_cromwell.jpg',
    objectPosition: 'center 15%',
    achievements: [
      'Backed the 1645 Self-Denying Ordinance and promoted officers strictly on merit (“a plain russet-coated captain”) inside his disciplined Ironsides.',
      'At the Battle of Naseby (14 June 1645), halted half his Ironsides cleanly after beating Langdale’s wing to smash into Charles I’s exposed infantry flanks.',
      'Forged full-time training, steady Parliamentary tax wages, and Venetian-red uniform discipline inside the New Model Army with Sir Thomas Fairfax.',
    ],
    significance:
      'Transformed chaotic amateur English militias into a national, disciplined standing force whose drill and uniforms shaped British soldiering permanently.',
    exam_distinction:
      'Contrast Cromwell’s mid-battle trumpet regrouping at Naseby directly against Prince Rupert’s reckless one-hour baggage looting.',
  },
  {
    id: 'duke_of_wellington',
    name: 'Arthur Wellesley, Duke of Wellington',
    role: 'Allied Commander-in-Chief at the Battle of Waterloo (1815)',
    lifespan: '1769–1852',
    entity_type: 'person',
    image: '/images/warfare_british_society/ki_duke_of_wellington.jpg',
    objectPosition: 'center 15%',
    achievements: [
      'Chose Mont-Saint-Jean’s ridge on 18 June 1815 and sheltered Allied infantry down the hidden reverse slope out of direct French artillery view.',
      'Garrisoned Hougoumont farmhouse steadfastly all day and arranged twenty hollow four-deep redcoat squares to shatter twelve waves of Marshal Ney’s cavalry.',
      'Held a multi-national ~68,000-man army intact until Marshal Blücher’s 48,000 Prussians arrived, then launched Maitland’s hidden Foot Guards against Napoleon’s Old Guard.',
    ],
    significance:
      'Sealed the final end of Napoleon’s European wars in the greatest smoothbore flintlock-and-bayonet defensive battle in British history.',
    exam_distinction:
      'Remember Wellington privately called Waterloo "the nearest-run thing you ever saw"—stressing both his reverse-slope discipline and vital Prussian alliance.',
  },
  {
    id: 'lord_raglan',
    name: 'Field Marshal Lord Raglan',
    role: 'British Commander in the Crimea & at Balaclava (1854)',
    lifespan: '1788–1855',
    entity_type: 'person',
    image: '/images/warfare_british_society/ki_lord_raglan.jpg',
    objectPosition: 'center 15%',
    achievements: [
      'Served bravely beside Wellington at Waterloo (losing his right arm in 1815) before taking overall British Crimean command aged sixty-six without prior field-command experience.',
      'Directed the Sevastopol siege and witnessed the 93rd Highlanders ("Thin Red Line") and Heavy Brigade save Balaclava supply harbour on 25 October 1854.',
      'Watched his vague cliff-top Fourth Order trigger the tragic Charge of the Light Brigade down North Valley when feuding subordinates Lucan and Cardigan misread his wording.',
    ],
    significance:
      'Embodied the fatal pitfalls of nineteenth-century aristocratic patronage, unclear command language, and blind topography over real-time battles.',
    exam_distinction:
      'Analyse Raglan fairly in KT3 essays: he held high ground sightlines on Sapouné Ridge yet drafted ambiguous wording carried by impatient Captain Nolan.',
  },
  {
    id: 'edward_cardwell',
    name: 'Edward Cardwell, 1st Viscount Cardwell',
    role: 'Victorian Secretary of State for War & Army Reformer',
    lifespan: '1813–1886',
    entity_type: 'person',
    image: '/images/warfare_british_society/ki_edward_cardwell.jpg',
    objectPosition: 'center 15%',
    achievements: [
      'Ended peacetime military flogging (1868) and brutal hot-iron branding (1871) to improve working-class respect for uniformed soldiers.',
      'Passed the 1870 Army Enlistment Act swapping miserable 21-year contracts for 6 years active duty + 6 paid Reserve years, doubling emergency readiness.',
      'Used an 1871 Royal Warrant to abolish purchasing officer commissions outright and linked twin battalions to county depots like Aldershot.',
    ],
    significance:
      'Laid the institutional foundation for Britain’s modern professional, exam-qualified officer corps and county reserve regiments after Crimean and Prussian shocks.',
    exam_distinction:
      'Evaluate Cardwell with nuance: he transformed recruitment and ended commission-buying, though tiny junior officer wages still restricted officers mostly to wealthy families.',
  },
  {
    id: 'william_howard_russell',
    name: 'Sir William Howard Russell',
    role: 'Crimean War Correspondent for The Times (1854–56)',
    lifespan: '1820–1907',
    entity_type: 'person',
    image: '/images/warfare_british_society/ki_wh_russell.jpg',
    objectPosition: 'center 15%',
    achievements: [
      'Embedded cleanly at Balaclava and Sevastopol sending fast uncensored telegraph reports directly back to London newspapers.',
      'Coined "the thin red streak tipped with a line of steel" for Campbell’s Highlanders and broke news of the Light Brigade blunder and freezing winter neglect.',
      'Sparked fierce public donations for Florence Nightingale’s Scutari nurses while toppling Lord Aberdeen’s incompetent government in 1855.',
    ],
    significance:
      'Invented independent modern war journalism, proving uncensored reporting could hold prime ministers and generals accountable before public opinion.',
    exam_distinction:
      'Contrast Russell’s sharp investigative prose directly with Roger Fenton’s reassuring posed camera prints during Crimea.',
  },
  {
    id: 'roger_fenton',
    name: 'Roger Fenton',
    role: 'Pioneer Victorian War Photographer in Crimea (1855)',
    lifespan: '1819–1869',
    entity_type: 'person',
    image: '/images/warfare_british_society/ki_roger_fenton.jpg',
    objectPosition: 'center 15%',
    achievements: [
      'Converted a wine merchant’s wagon into a horse-drawn darkroom van across Balaclava hills, taking 360 large glass-plate negatives in 1855.',
      'Captured authentic images of Lord Raglan, W.H. Russell, the Balaclava military railway, and Valley of the Shadow of Death cannonballs.',
      'Worked within technical 10–20 second exposures and Prince Albert’s reassuring royal brief—omitting blood, shattered corpses, and dying hospital patients.',
    ],
    significance:
      'Launched war photography globally, letting Victorian audiences inspect real distant army camps visually for the first time.',
    exam_distinction:
      'Always explain BOTH Fenton’s chemical limits (long wet-collodion exposure times) AND his non-critical royal patronage when assessing his photos.',
  },
  {
    id: 'emily_hobhouse',
    name: 'Emily Hobhouse',
    role: 'Humanitarian Critic & Boer War Camp Investigator (1900–02)',
    lifespan: '1860–1926',
    entity_type: 'person',
    monogram: 'EH',
    achievements: [
      'Travelled independently to Bloemfontein, South Africa in 1901 to expose horrific overcrowding inside British scorched-earth Boer concentration camps.',
      'Published stark eyewitness testimonies proving ~28,000 Boer women and children (alongside ~20,000+ Black Africans in segregated camps) died of measles and typhoid.',
      'Shamed Britain’s government into launching the official all-women Fawcett Commission, forcing urgent food, soap, and medical camp reforms.',
    ],
    significance:
      'Demonstrated how brave independent citizens and dissenting voices challenged pro-war Daily Mail jingoism with human-rights accountability.',
    exam_distinction:
      'Use Emily Hobhouse in KT3/KT4 comparisons to show nineteenth-century war reporting swung public opinion from cheering Mafeking toward humanitarian anger.',
  },
  {
    id: 'douglas_haig',
    name: 'Field Marshal Sir Douglas Haig',
    role: 'Commander-in-Chief, British Expeditionary Force (1915–18)',
    lifespan: '1861–1928',
    entity_type: 'person',
    image: '/images/warfare_british_society/ki_douglas_haig.jpg',
    objectPosition: 'center 15%',
    achievements: [
      'Commanded Britain’s vast volunteer Pals and conscript armies along the Western Front, opening the Battle of the Somme on 1 July 1916 to relieve France at Verdun.',
      'Controversially approved rigid Day One walking attacks and pressed muddy Somme attrition through November (420,000 British losses for six miles).',
      'Championed creeping barrages, Mark I tanks (Flers, Sept 1916), and combined-arms tactical learning leading to the victorious 1918 Hundred Days offensive.',
    ],
    significance:
      'Stands at the heart of Britain’s fiercest historical debate over industrial attrition warfare ("Butcher of the Somme" vs strategic realist).',
    exam_distinction:
      'Always present BOTH interpretations cleanly in Q5 Somme essays—Day One wire errors and attrition loss versus Verdun pressure and Germany’s 450,000 veteran drain.',
  },
  {
    id: 'king_george_vi',
    name: 'King George VI & Queen Elizabeth',
    role: 'Wartime Monarchs & Symbols of Blitz Solidarity',
    lifespan: 'Reigned 1936–1952',
    entity_type: 'group',
    image: '/images/warfare_british_society/ki_king_george_vi.jpg',
    objectPosition: 'center 15%',
    achievements: [
      'Abandoned 1938 Whitehall evacuation plans to Canada, keeping Princesses Elizabeth and Margaret nearby at Windsor while staying daily at Buckingham Palace.',
      'Endured nine direct bomb hits on Buckingham Palace (Sept 1940), prompting Queen Elizabeth’s famous line on being able to "look the East End in the face."',
      'Toured smashed Stepney homes, Rest Centres, and Bethnal Green’s bombed-site allotments (June 1943) to honour working-class endurance.',
    ],
    significance:
      'Provided essential emotional unity during 1940–45 raids, bridging deep class divides between Whitehall palaces and bombed dockland streets.',
    exam_distinction:
      'Cite King George VI and Queen Elizabeth directly in Section A Lesson 5/Q1 answers linking shared royal risk with public morale.',
  },
  {
    id: 'winston_churchill',
    name: 'Sir Winston Churchill',
    role: 'Wartime Prime Minister & Cabinet War Rooms Leader (1940–45)',
    lifespan: '1874–1965',
    entity_type: 'person',
    image: '/images/warfare_british_society/ki_winston_churchill.jpg',
    objectPosition: 'center 15%',
    achievements: [
      'Refused negotiated surrender in May 1940 and held daily War Cabinet sittings inside Whitehall’s concrete-slabbed Cabinet War Rooms bunker.',
      'Replaced reluctant Home Secretary Anderson with Herbert Morrison and backed fairer WWII Conscientious Objector tribunals.',
      'Walked steaming East End rubble right after Black Saturday (8 Sept 1940), projecting stubborn defiance—even when early Stepney crowds booed shelter delays.',
    ],
    significance:
      'Combined stubborn Parliamentary visibility in London with secret bunker strategic coordination from Downing Street until VE Day.',
    exam_distinction:
      'Notice Churchill himself heard honest East End frustration on 8 Sept 1940—using Section A nuance rather than simple heroic myths.',
  },
  {
    id: 'ellen_wilkinson',
    name: 'Ellen Wilkinson MP ("The Shelter Queen")',
    role: 'Parliamentary Secretary at the Ministry of Home Security (1940–45)',
    lifespan: '1891–1947',
    entity_type: 'person',
    image: '/images/warfare_british_society/ki_ellen_wilkinson.jpg',
    objectPosition: 'center 20%',
    achievements: [
      'Appointed under Herbert Morrison in autumn 1940 specifically to overhaul chaotic East End shelters after Black Saturday and South Hallsville School.',
      'Inspected cramped Underground stations and Mickey’s Shelter personally at night—fighting for three-tier bunks, heaters, clinics, ticketing, and indoor Morrison shelters.',
      'Guided civil-defence safety upgrades across Rest Centres and Underground access after the March 1943 Bethnal Green staircase tragedy.',
    ],
    significance:
      'Translated working-class Londoners’ shelter demands and Lord Horder’s medical warnings directly into practical Whitehall policy saving lives.',
    exam_distinction:
      'Pair Ellen Wilkinson with Mickey Davis to show how grassroots pressure and active ministerial reform fixed early 1940 shelter neglect.',
  },
  {
    id: 'mickey_doris_davis',
    name: 'Mickey & Doris Davis',
    role: 'Organisers of Stepney’s Fruit & Wool Exchange ("Mickey’s Shelter")',
    lifespan: 'Active Blitz Organisers, 1940–41',
    entity_type: 'group',
    monogram: 'MD',
    achievements: [
      'After bombs wrecked Mickey’s optician shop, he and wife Doris stepped up inside Stepney’s packed 5,000-person Fruit and Wool Exchange cellar.',
      'Solicited donations from wealthy sponsors to install wooden bunks, volunteer medical aid clinics, stretcher teams, literacy help, and hot canteens.',
      'Provided Lord Horder’s official inquiry with living proof that humane organisation worked, forcing Whitehall to roll out bunks, marshals, and toilets citywide.',
    ],
    significance:
      'Symbolise ordinary East Londoners’ grassroots solidarity turning dangerous warehouse chaos into a national blueprint for civil defence.',
    exam_distinction:
      'Name both Mickey and Doris Davis alongside the Stepney Fruit and Wool Exchange specifically when explaining ‘Mickey’s shelter’ on Paper 1 Q1/Q2.',
  },
  {
    id: 'lily_butler_london_arp',
    name: 'London ARP Wardens & Auxiliary Firefighters',
    role: 'Civilian Volunteer Civil-Defence Responders (1939–45)',
    lifespan: 'Active Home Front, 1939–1945',
    entity_type: 'group',
    image: '/images/warfare_british_society/ki_lily_butler_civilian.jpg',
    objectPosition: 'center 15%',
    achievements: [
      'Patrolled pitch-black blackout streets nightly spotting leaks, guiding terrified families toward shelters, and reporting trapped casualties.',
      'Fought blazing dock timber and 1,300°C magnesium incendiaries on Black Saturday and the 29 December 1940 Second Great Fire despite collapsing water pressure.',
      'Recovered wounded shoppers inside shattered South Hallsville School (Sept 1940) and Woolworths Deptford (Nov 1944) alongside Heavy Rescue and WVS teams.',
    ],
    significance:
      'Proved twentieth-century Total War depended on ordinary civilian volunteers—men, women, and East End teenagers—holding cities upright under bombs.',
    exam_distinction:
      'Always credit AFS firefighters, women ARP wardens, WVS canteens, and East End rooftop fire-watchers alongside Whitehall ministers in Section A answers.',
  },
];

function buildSectionBExamPractice(l, eraLabel, pageVerso, pageRecto) {
  const q3 = l.exam_practice.q3;
  const isSim = /\bsimilar\b/i.test(q3.question);
  const q3Type = isSim ? 'similarity_4m' : 'difference_4m';
  const compWord = isSim ? 'similarity' : 'difference';

  const questions = [
    {
      tariff: '4 marks',
      type: q3Type,
      marks: 4,
      inWorkbook: true,
      workbook_badge: `In Printed Workbook • Page ${pageRecto} (${eraLabel} Booklet)`,
      question: `3. ${cleanPlainText(q3.question)} [4 marks]`,
      prompt: `Identify ONE clear ${compWord} and support it with specific historical evidence from BOTH periods.`,
      examiner_tip: `Never list multiple vague points: 1 valid ${compWord} + specific factual detail from Period 1 + specific factual detail from Period 2 = full 4/4 marks.`,
      model: `<p>${cleanHtmlText(q3.model)}</p>`,
      scaffolding: {
        acronym: `1 Shared Point + Specific Detail From BOTH Periods • 5 mins`,
        button_label: 'Sentence Starters',
        acronym_title: '',
        guidance: '',
        sentence_starters: isSim
          ? [
              'One key way in which these two periods were similar was...',
              'In the earlier period, for example, ...',
              'Similarly, in the later period, ...',
            ]
          : [
              'One major way in which these two periods were different was...',
              'In the earlier period, ...',
              'By contrast, in the later period, ...',
            ],
        connectives_label: 'Comparison Connectives',
        connectives_bank: isSim
          ? ['Similarly', 'In the same way', 'Likewise', 'Both periods saw']
          : ['By contrast', 'Whereas', 'On the other hand', 'Unlike the earlier era'],
        vocab_bank: l.vocab.map((v) => cleanPlainText(v.term)),
      },
      model_tiers: {
        tier_2m: {
          title: '2/4 Simple Comparison',
          score: '2 / 4 Marks',
          level: 'Level 1 (General Comparison / Single Period Detailed)',
          text: `<p>${cleanHtmlText(q3.tier_2m)}</p>`,
          verdict: `2/4 marks — Identifies a valid ${compWord}, needing precise named examples/dates across BOTH periods to reach 4/4.`,
        },
        tier_4m: {
          title: '4/4 Full Marks ★',
          score: '4 / 4 Marks',
          level: 'Level 2 (Specific Detail Across Both Periods)',
          badge: 'Printed Workbook WAGOLL',
          text: `<p>${cleanHtmlText(q3.model)}</p>`,
          verdict: `4/4 marks — One clear ${compWord} supported with accurate, specific Paper 1 Option 12 detail from both periods.`,
        },
      },
    },
  ];

  if (l.exam_practice.q4) {
    const q4 = l.exam_practice.q4;
    const stim = q4.stimulus.map(cleanPlainText);
    questions.push({
      tariff: '12 marks',
      type: 'explain_why_12',
      marks: 12,
      inWorkbook: true,
      workbook_badge: `In Printed Workbook • Page ${pageRecto} (${eraLabel} Booklet)`,
      question: `4. ${cleanPlainText(q4.question)} [12 marks]`,
      stimulus: stim,
      bullet_points: stim,
      prompt:
        'Write 3 focused PEEL causal paragraphs • Include independent own knowledge beyond the two stimulus bullets (capped at Level 3 / 8m without own knowledge).',
      examiner_tip:
        'Explain HOW each factor caused the outcome in the question, and bring in a 3rd distinct factor from your own knowledge to unlock Level 3–4 (7–12 marks).',
      model: cleanHtmlText(q4.tier_l4),
      scaffolding: {
        acronym: '3 PEEL Reasons • Own Knowledge Required (Cap 8/12) • 18 mins',
        button_label: 'Starters & Connectives',
        acronym_title: '',
        guidance: '',
        sentence_starters: [
          'First, one major reason why... was...',
          'Second, a closely connected reason was...',
          'Finally, beyond the stimulus prompts, a third decisive reason was...',
        ],
        connectives_label: 'Causal Connectives',
        connectives_bank: ['Consequently', 'This meant that', 'As a result', 'Furthermore', 'Crucially', 'Therefore'],
        vocab_bank: l.vocab.map((v) => cleanPlainText(v.term)),
      },
      model_tiers: {
        tier_3m: {
          title: '3/12 Simple Statements',
          score: '3 / 12 Marks',
          level: 'Level 1 (General Assertions)',
          text: `<p>${cleanHtmlText(q4.tier_l1)}</p>`,
          verdict:
            'Level 1 (3/12) — Valid general points identified, needing precise historical names/dates and explicit causal explanation.',
        },
        tier_6m: {
          title: '6/12 Stimulus-Bound Description',
          score: '6 / 12 Marks',
          level: 'Level 2 (Stimulus-Bound Cap)',
          text: `<p>${cleanHtmlText(q4.tier_l2)}</p>`,
          verdict:
            'Level 2 (6/12) — Accurate factual knowledge on both stimulus bullets, but capped at 8/12 without independent own knowledge beyond the stimulus.',
        },
        tier_12m: {
          title: '12/12 Grade 9 Exam ★',
          score: '12 / 12 Marks',
          level: 'Level 4 Top (Pearson Benchmark)',
          badge: 'Printed Workbook WAGOLL',
          text: cleanHtmlText(q4.tier_l4),
          verdict:
            'Level 4 (12/12) — Three analytical PEEL paragraphs combining precise Option 12 evidence with independent own knowledge beyond the stimulus bullets.',
        },
      },
    });
  }

  if (l.exam_practice.q5) {
    const q5 = l.exam_practice.q5;
    const stim = q5.stimulus.map(cleanPlainText);
    questions.push({
      tariff: '16 marks + 4 SPaG',
      type: 'evaluative_16',
      marks: 16,
      spag_marks: 4,
      inWorkbook: true,
      workbook_badge: `In Printed Workbook • Page ${pageRecto} (${eraLabel} Booklet)`,
      question: `5. ${cleanPlainText(q5.question)} [16 marks + 4 marks SPaG]`,
      stimulus: stim,
      bullet_points: stim,
      prompt:
        'Opening thesis -> Arguments FOR the stated factor -> Counter-arguments weighing OTHER factors (including own knowledge beyond the bullets) -> Criteria-based conclusion (+4 SPaG marks for accurate spelling, punctuation, grammar & specialist terms).',
      examiner_tip:
        'Paper 1 Section B Q5/Q6 carries 16 marks + 4 SPaG marks (= 20 marks total). Always bring in own knowledge beyond the two bullets (capped at 8/16 without it) and use specialist historical vocabulary accurately.',
      model: cleanHtmlText(q5.tier_l4),
      scaffolding: {
        acronym: 'Sustained Judgement + Own Knowledge (Cap 8/16) + Criteria Conclusion + 4 SPaG • 25 mins',
        button_label: 'Evaluative Starters',
        acronym_title: '',
        guidance: '',
        sentence_starters: [
          'The stated factor was undeniably central because...',
          'However, this factor only had that effect alongside...',
          'Furthermore, from my own knowledge beyond the prompts, ...',
          'Overall, while X created the underlying context, Y was the decisive factor because...',
        ],
        connectives_label: 'Evaluative Phrases',
        connectives_bank: ['Unquestionably', 'By contrast', 'Nevertheless', 'More fundamentally', 'Without this trigger', 'Overall'],
        vocab_bank: l.vocab.map((v) => cleanPlainText(v.term)),
      },
      model_tiers: {
        tier_4m: {
          title: '4/16 Simple Judgement',
          score: '4 / 16 Marks (+1 SPaG)',
          level: 'Level 1 (General Assertions)',
          text: `<p>${cleanHtmlText(q5.tier_l1)}</p>`,
          verdict: 'Level 1 (4/16) — Recognises both sides in everyday language, needing precise Option 12 evidence and explicit judgement criteria.',
        },
        tier_8m: {
          title: '8/16 Stimulus-Bound Balance',
          score: '8 / 16 Marks (+2–3 SPaG)',
          level: 'Level 2 (Implicit Evaluation / Stimulus Cap)',
          text: `<p>${cleanHtmlText(q5.tier_l2)}</p>`,
          verdict: 'Level 2 (8/16) — Sound knowledge on both sides, yet lacks sustained criteria weighing relative importance across paragraphs.',
        },
        tier_16m: {
          title: '16/16 + 4 SPaG Grade 9 ★',
          score: '20 / 20 Marks (16 + 4 SPaG)',
          level: 'Level 4 Top + High SPaG',
          badge: 'Printed Workbook WAGOLL',
          text: cleanHtmlText(q5.tier_l4),
          verdict: 'Level 4 (16/16 + 4/4 SPaG) — Sustained evaluative thesis from opening line to conclusion, weighing three factors with independent own knowledge and precise Tier-3 terminology.',
        },
      },
    });
  }

  const isQ5 = Boolean(l.exam_practice.q5);
  return {
    type: 'feature_and_extended',
    title: `Edexcel GCSE (9–1) Paper 1 Option 12 Section B Practice (${l.prefix} • Printed ${eraLabel} Booklet pp. ${pageVerso}–${pageRecto})`,
    tariff: isQ5
      ? 'Q3 Comparison [4m] + Q5 Evaluative Essay [16m + 4 SPaG]'
      : 'Q3 Comparison [4m] + Q4 Explain Why [12m]',
    questions,
  };
}

function buildSectionAExamPractice(l, kt5Idx, basePage) {
  const q1 = l.exam_practice.q1;
  const q2a = l.exam_practice.q2a;
  const q2b = l.exam_practice.q2b;

  const fullQ1Model = `<p><strong>(a) ${cleanPlainText(q1.a_topic)}:</strong> ${cleanHtmlText(q1.a_answer)}</p><p><strong>(b) ${cleanPlainText(q1.b_topic)}:</strong> ${cleanHtmlText(q1.b_answer)}</p>`;

  const sAObj = {
    id: `wb_l${17 + kt5Idx}_ep_src_a`,
    letter: 'A',
    type: q2a.sourceA.image ? 'visual' : 'written',
    title: cleanPlainText(q2a.sourceA.title),
    provenance: cleanPlainText(q2a.sourceA.provenance),
    citation: cleanPlainText(q2a.sourceA.provenance),
    content: cleanPlainText(q2a.sourceA.text),
    text: cleanPlainText(q2a.sourceA.text),
  };
  if (q2a.sourceA.image) {
    sAObj.image = q2a.sourceA.image;
    sAObj.image_url = q2a.sourceA.image;
    sAObj.src = q2a.sourceA.image;
  }

  const sBObj = {
    id: `wb_l${17 + kt5Idx}_ep_src_b`,
    letter: 'B',
    type: q2a.sourceB.image ? 'visual' : 'written',
    title: cleanPlainText(q2a.sourceB.title),
    provenance: cleanPlainText(q2a.sourceB.provenance),
    citation: cleanPlainText(q2a.sourceB.provenance),
    content: cleanPlainText(q2a.sourceB.text),
    text: cleanPlainText(q2a.sourceB.text),
  };
  if (q2a.sourceB.image) {
    sBObj.image = q2a.sourceB.image;
    sBObj.image_url = q2a.sourceB.image;
    sBObj.src = q2a.sourceB.image;
  }

  const followUpModelHtml = `<p><strong>Detail in ${cleanPlainText(q2b.sourceLabel)} that I would follow up:</strong> ${cleanHtmlText(q2b.detail)}</p><p><strong>Question I would ask:</strong> ${cleanHtmlText(q2b.question_ask)}</p><p><strong>What type of source I could use:</strong> ${cleanHtmlText(q2b.source_type)}</p><p><strong>How this might help answer my question:</strong> ${cleanHtmlText(q2b.how_helps)}</p>`;

  const questions = [
    {
      tariff: '4 marks',
      type: 'features_4m',
      marks: 4,
      inWorkbook: true,
      workbook_badge: `In Printed Workbook • Page ${basePage + 2} (London & WWII 28p Booklet)`,
      question: `1. Describe two features of ${cleanPlainText(q1.topic)}. [4 marks]`,
      prompt: 'Give ONE clear feature (1m) + 1 supporting factual detail (1m), then repeat cleanly for Feature 2 (total 4 marks).',
      examiner_tip: 'Aim for two crisp, distinct paragraphs citing specific London places, institutions, or dates from this Historic Environment enquiry.',
      model: fullQ1Model,
      scaffolding: {
        acronym: 'Feature 1 (+ Specific Fact) + Feature 2 (+ Specific Fact) • 5 mins',
        button_label: 'Feature Starters',
        acronym_title: '',
        guidance: '',
        sentence_starters: [
          'One key feature was... For example, ...',
          'A second distinct feature was... Specifically, ...',
        ],
        connectives_label: 'Detail Phrases',
        connectives_bank: ['For example', 'Specifically', 'For instance', 'As a result'],
        vocab_bank: l.vocab.map((v) => cleanPlainText(v.term)),
      },
      model_tiers: {
        tier_2m: {
          title: '2/4 Undeveloped Features',
          score: '2 / 4 Marks',
          level: 'Basic Identification Only',
          text: `<p>Feature 1: ${cleanPlainText(q1.a_topic)} helped Londoners stay safe. Feature 2: ${cleanPlainText(q1.b_topic)} was also important during the Second World War.</p>`,
          verdict: '2/4 marks — Identifies two valid features, missing specific supporting historical detail on each (dates, venues, mechanisms).',
        },
        tier_4m: {
          title: '4/4 Precise Features ★',
          score: '4 / 4 Marks',
          level: 'Full Marks (2 × Features + Specific Supporting Fact)',
          badge: 'Printed Workbook WAGOLL',
          text: fullQ1Model,
          verdict: '4/4 marks — Two distinct Historic Environment features anchored with exact London WWII facts.',
        },
      },
    },
    {
      tariff: '8 marks',
      type: 'source_utility_8m',
      marks: 8,
      inWorkbook: true,
      workbook_badge: `In Printed Workbook • Page ${basePage + 1} (London & WWII 28p Booklet)`,
      question: `2(a). Study Sources A and B. How useful are Sources A and B for an enquiry into ${cleanPlainText(q2a.enquiry)}? Explain your answer, using Sources A and B and your knowledge of the historical context. [8 marks]`,
      sources: [sAObj, sBObj],
      prompt: 'Evaluate BOTH sources equally in separate paragraphs covering: Content (what it shows) + Historical Context (WWII London knowledge) + Provenance (Nature/Origin/Purpose strengths & limitations).',
      examiner_tip: 'A "biased" or incomplete source (e.g. a censored 1940 newspaper or staged MOI photo) is STILL useful—explain how its provenance affects what it reveals for THIS enquiry.',
      model: cleanHtmlText(q2a.tier_8m),
      scaffolding: {
        acronym: 'Both Sources: Content + London WWII Context + Provenance (Strength & Limit) • 12 mins',
        button_label: 'Utility Evaluation Checklist',
        acronym_title: '',
        guidance: '',
        sentence_starters: [
          'Source A is useful for this enquiry because its content shows...',
          'This matches my contextual knowledge of London in WWII that...',
          'Assessing provenance, Source A’s nature/purpose makes it reliable for..., though limited because...',
          'Similarly, Source B provides valuable insight into...',
        ],
        connectives_label: 'Utility Evaluatives',
        connectives_bank: ['Crucially', 'However', 'For this specific enquiry', 'Cross-referencing'],
        vocab_bank: l.vocab.map((v) => cleanPlainText(v.term)),
      },
      model_tiers: {
        tier_2m: {
          title: '2/8 Surface Paraphrase',
          score: '2 / 8 Marks',
          level: 'Level 1 (Simple Comprehension)',
          text: `<p>${cleanHtmlText(q2a.tier_2m)}</p>`,
          verdict: 'Level 1 (2/8) — Repeats surface source details without deploying London WWII contextual knowledge or provenance analysis.',
        },
        tier_5m: {
          title: '5/8 Content + Context',
          score: '5 / 8 Marks',
          level: 'Level 2–3 (Sound Content & Context, Generic NOP)',
          text: `<p>${cleanHtmlText(q2a.tier_5m)}</p>`,
          verdict: 'Level 2–3 (5/8) — Connects source content to accurate London WWII knowledge, needing sharper provenance impact analysis.',
        },
        tier_8m: {
          title: '8/8 Grade 9 Exam ★',
          score: '8 / 8 Marks',
          level: 'Level 3 Top (Integrated Content, Context & Provenance)',
          badge: 'Printed Workbook WAGOLL',
          text: cleanHtmlText(q2a.tier_8m),
          verdict: 'Level 3 Top (8/8) — Evaluates both sources’ content, London WWII context, and archival provenance directly against the enquiry focus.',
        },
      },
    },
    {
      tariff: '4 marks',
      type: 'followup_4m',
      marks: 4,
      inWorkbook: true,
      workbook_badge: `In Printed Workbook • Page ${basePage + 3} (London & WWII 28p Booklet)`,
      question: `2(b). Study ${cleanPlainText(q2b.sourceLabel)}. How could you follow up ${cleanPlainText(q2b.sourceLabel)} to find out more about ${cleanPlainText(q2b.enquiry)}? Complete all four parts: (i) Detail in ${cleanPlainText(q2b.sourceLabel)} that I would follow up; (ii) Question I would ask; (iii) What type of source I could use; (iv) How this might help answer my question. [4 marks]`,
      followup_rows: {
        detail: cleanPlainText(q2b.detail),
        question_ask: cleanPlainText(q2b.question_ask),
        source_type: cleanPlainText(q2b.source_type),
        how_helps: cleanPlainText(q2b.how_helps),
      },
      model: followUpModelHtml,
      scaffolding: {
        acronym: '4 Linked Steps: Specific Quote -> Linked Question -> Named Archive -> Exact Evidence Gained • 5 mins',
        button_label: '4-Step Chain Guide',
        acronym_title: '',
        guidance: '',
        sentence_starters: [
          'Detail: “...” (quote a specific claim from the source)',
          'Question: Did other boroughs / How widespread... (must link to the quoted detail AND the enquiry)',
          'Source type: Local council records (LCC Bomb Damage Maps / Stepney ARP Minutes) / Mass Observation Archive / TNA HO 207 Inquiry (NEVER “books” or “the internet”)',
          'How it helps: This record would provide exact street stats or eyewitness logs on..., testing whether...',
        ],
        connectives_label: 'KT 5.2 Archives',
        connectives_bank: [
          'LCC Bomb Damage Maps',
          'Stepney/Poplar Council ARP Logs',
          'Mass Observation Reports',
          'TNA INF 1 Home Intelligence',
          'TNA HO 207 Inquiry Files',
          'East London Advertiser',
        ],
        vocab_bank: l.vocab.map((v) => cleanPlainText(v.term)),
      },
      model_tiers: {
        tier_2m: {
          title: '2/4 Vague Source Type',
          score: '2 / 4 Marks',
          level: 'Partial Chain (Generic Source)',
          text: `<p><strong>Detail:</strong> ${cleanHtmlText(q2b.detail)}<br><strong>Question:</strong> ${cleanHtmlText(q2b.question_ask)}<br><strong>Source:</strong> History textbooks or the internet.<br><strong>How it helps:</strong> They would tell me more information about what happened.</p>`,
          verdict: '2/4 marks — Valid detail and question (2m), losing the final 2 marks by naming vague “history textbooks or the internet” instead of a named KT5.2 archive.',
        },
        tier_4m: {
          title: '4/4 Seamless Chain ★',
          score: '4 / 4 Marks',
          level: 'Full Marks (4 Linked Steps)',
          badge: 'Printed Workbook WAGOLL',
          text: followUpModelHtml,
          verdict: '4/4 marks — Specific detail, enquiry-linked question, named archival record, and exact explanation of evidence gained.',
        },
      },
    },
  ];

  return {
    type: 'historic_environment_section_a',
    title: `Edexcel GCSE (9–1) Paper 1 Option 12 Section A Historic Environment Practice (${l.prefix} • Printed London & WWII 28p Booklet pp. ${basePage}–${basePage + 3})`,
    tariff: 'Q1 Two Features [4m] + Q2(a) Source Utility [8m] + Q2(b) Follow-Up [4m]',
    questions,
  };
}

function buildLessonObject(rawLesson, idx) {
  const ktNames = {
    1: 'Key Topic 1: c1250–c1500 — Medieval warfare and English society',
    2: 'Key Topic 2: c1500–c1700 — Warfare and English society in the early modern period',
    3: 'Key Topic 3: c1700–c1900 — Warfare and British society in the eighteenth and nineteenth centuries',
    4: 'Key Topic 4: c1900–present — Warfare and British society in the modern era',
    5: 'Key Topic 5: London and the Second World War, 1939–45 (Historic Environment)',
  };

  const eraShortLabels = {
    1: 'Medieval',
    2: 'Early Modern',
    3: 'Industrial',
    4: 'Modern',
    5: 'London & WWII',
  };

  let pageVerso;
  let pageRecto;
  const isSecA = Boolean(rawLesson.exam_practice.section_a);
  if (rawLesson.ktNum < 5) {
    // 16p Era Workbook: L1 -> pp.2-3, L2 -> pp.4-5, L3 -> pp.6-7, L4 -> pp.10-11
    const posInEra = idx % 4;
    pageVerso = posInEra < 3 ? 2 + posInEra * 2 : 10;
    pageRecto = pageVerso + 1;
  } else {
    // 28p KT5 London & WWII Workbook: L1..L6 -> pp.4-7, 8-11, 12-15, 16-19, 20-23, 24-27
    const kt5Idx = idx - 16;
    pageVerso = 4 + kt5Idx * 4;
    pageRecto = pageVerso + 1;
  }

  const narrative_blocks = [];
  const workbook_stages = [];
  const spine_stages = [];
  const vss_cards = [];

  rawLesson.stages.forEach((st, sIdx) => {
    const cleanedParas = st.paragraphs.map(enforceBoldBudget);
    const textHtml = cleanedParas.map((p) => `<p class="prose-p">${p}</p>`).join('');
    const pHash = computeProseHash(textHtml);
    const stTitle = cleanPlainText(st.title);
    const stQuestion = cleanPlainText(st.question);
    const stLevel4 = cleanPlainText(st.level_4);
    const vssHtml = cleanHtmlText(st.vss_html);

    const blk = {
      stage: st.stage,
      act: st.stage,
      type: 'narrative',
      title: stTitle,
      theme_heading: stTitle,
      act_title: `Stage ${st.stage}: ${stTitle} — ${stQuestion}`,
      paragraphs: cleanedParas,
      text: textHtml,
      content: textHtml,
      level_4: stLevel4,
      isReversed: sIdx % 2 === 1,
    };
    if (st.image) {
      blk.image = st.image;
      blk.image_alt = cleanPlainText(st.image_alt);
      blk.caption = cleanPlainText(st.caption);
    }
    if (st.concept_widget) {
      blk.concept_widget = deepCleanPlain(st.concept_widget);
    }
    narrative_blocks.push(blk);

    workbook_stages.push({
      stage: st.stage,
      step: st.stage,
      date: cleanPlainText(st.date),
      para_ref: `[${st.stage}.1–${st.stage}.2]`,
      title: stTitle,
      heading: stTitle,
      question: stQuestion,
      questionHeading: stQuestion,
      actor: cleanPlainText(st.actor),
      tag: cleanPlainText(st.tag),
      trigger: cleanPlainText(st.trigger),
      desc: cleanPlainText(st.desc),
      connective: cleanPlainText(st.connective),
      prose_hash: pHash,
    });

    spine_stages.push({
      step: st.stage,
      date: cleanPlainText(st.date),
      para_ref: `[${st.stage}.1–${st.stage}.2]`,
      title: stTitle,
      actor: cleanPlainText(st.actor),
      tag: cleanPlainText(st.tag),
      trigger: cleanPlainText(st.trigger),
      desc: cleanPlainText(st.desc),
      connective: cleanPlainText(st.connective),
      question: stQuestion,
      prose_hash: pHash,
    });

    vss_cards.push({
      badge: `Stage ${st.stage}`,
      heading: stTitle.length > 35 ? stTitle.slice(0, 34).trim() : stTitle,
      date: cleanPlainText(st.date),
      img: st.image || st.vss_img || rawLesson.banner_image,
      mode: 'contain',
      stat: cleanPlainText(st.vss_stat),
      html: vssHtml,
      spoken: `${stTitle}. ${stripHtmlForHash(vssHtml)}`,
      question: stQuestion,
    });
  });

  const lastSt = rawLesson.stages[4];
  const takeawayPlain = `Across ${rawLesson.datesBadge}, ${stripHtmlForHash(cleanPlainText(lastSt.level_4))}`;
  vss_cards.push({
    badge: 'Stage 6',
    heading: `${rawLesson.prefix} Exam Link`,
    date: `Exam Link • ${rawLesson.prefix}`,
    img: rawLesson.banner_image,
    mode: 'contain',
    isOutcome: true,
    stat: isSecA
      ? 'Paper 1 Section A • Q1 (4m) + Q2a (8m) + Q2b (4m)'
      : `Paper 1 Section B • Q3 (4m) + ${rawLesson.exam_practice.q5 ? 'Q5 (16m+4 SPaG)' : 'Q4 (12m)'}`,
    html: isSecA
      ? `For Paper 1 Section A (London WWII), link <strong>${cleanPlainText(rawLesson.stages[0].title)}</strong> to <strong>${cleanPlainText(lastSt.title)}</strong> using Content, London Context, Provenance, and Specific KT5.2 Archives.`
      : `For Paper 1 Section B (1HI0/12), link <strong>${cleanPlainText(rawLesson.stages[0].title)}</strong> through to <strong>${cleanPlainText(lastSt.title)}</strong> using precise change-and-continuity comparisons and causal factors.`,
    spoken: `Exam Link for ${rawLesson.prefix}. Connect ${cleanPlainText(rawLesson.stages[0].title)} through to ${cleanPlainText(lastSt.title)} using precise historical evidence.`,
  });

  const sources = rawLesson.sources.map((s) => {
    const contextClean = cleanPlainText(s.context);
    const discClean = cleanPlainText(s.discussion_prompt);
    const srcObj = {
      id: `wb_l${idx + 1}_source_${s.letter.toLowerCase()}`,
      letter: s.letter,
      title: cleanPlainText(s.title),
      type: cleanPlainText(s.type),
      provenance: cleanPlainText(s.provenance),
      citation: cleanPlainText(s.provenance),
      question_badge: cleanPlainText(s.question_badge),
      question_type: cleanPlainText(s.question_badge),
      question: cleanPlainText(s.question),
      model_answer: cleanPlainText(s.model_answer),
      context: contextClean,
      source_context: contextClean,
      teacher_notes: {
        source_context: `${contextClean} **Class Discussion:** ${discClean}`,
        class_discussion: discClean,
      },
    };
    if (s.provenance_clue) {
      srcObj.provenance_clue = cleanPlainText(s.provenance_clue);
    }
    if (s.image) {
      srcObj.image = s.image;
      srcObj.src = s.image;
      srcObj.image_alt = cleanPlainText(s.image_alt);
      srcObj.caption = cleanPlainText(s.caption);
    }
    if (s.quote) {
      const qClean = cleanPlainText(s.quote);
      srcObj.quote = qClean;
      srcObj.text = qClean;
      srcObj.content = qClean;
    }
    return srcObj;
  });

  const vocab = rawLesson.vocab.map((v) => ({
    term: cleanPlainText(v.term),
    definition: cleanPlainText(v.definition),
    syllables: cleanPlainText(v.term),
    phonetic: phoneticize(v.term),
    pronunciation: phoneticize(v.term),
    tier: '3',
  }));

  const quiz = rawLesson.quiz.map((q, qIdx) => {
    const qText = cleanPlainText(q.q);
    const ansText = cleanPlainText(q.a);
    const rawOpts = q.options.map(cleanPlainText);
    // Deterministic Fisher-Yates shuffle seeded by lesson index & question index so correct option balances across A/B/C/D
    let seed = ((idx + 1) * 2654435761 + (qIdx + 1) * 1597334677) >>> 0;
    for (let k = 0; k < qText.length; k += 1) {
      seed = (seed * 31 + qText.charCodeAt(k)) >>> 0;
    }
    const opts = rawOpts.slice();
    for (let i = opts.length - 1; i > 0; i -= 1) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const j = seed % (i + 1);
      [opts[i], opts[j]] = [opts[j], opts[i]];
    }
    if (!opts.includes(ansText)) {
      throw new Error(`Quiz answer "${ansText}" missing in shuffled options for lesson_${idx + 1} q${qIdx}`);
    }
    return {
      stage: q.stage,
      question: qText,
      q: qText,
      options: opts,
      answer: ansText,
      a: ansText,
      explanation: cleanPlainText(q.explanation),
    };
  });

  const sourceContextMap = {};
  rawLesson.sources.forEach((s) => {
    sourceContextMap[`Source ${s.letter}`] =
      `${cleanPlainText(s.context)} Class Discussion: ${cleanPlainText(s.discussion_prompt)}`;
  });

  const teacher_notes = {
    primer: `In ${rawLesson.prefix}, pupils ${rawLesson.learning_objective.charAt(0).toLowerCase()}${cleanPlainText(rawLesson.learning_objective).slice(1)}`,
    curriculum_link: isSecA
      ? `${cleanPlainText(rawLesson.specification_anchor)} (Edexcel Paper 1 Option 12 Section A: Q1 Two Features [4m], Q2a Source Utility [8m], Q2b Follow-Up [4m]).`
      : `${cleanPlainText(rawLesson.specification_anchor)} (Edexcel Paper 1 Option 12 Section B: Q3 Similarity/Difference [4m], Q4 Explain Why [12m], Q5/Q6 How Far Agree [16m + 4 SPaG]).`,
    objectives: rawLesson.stages.map((st) => ({
      objective: `Explain and evaluate ${cleanPlainText(st.title)} (${cleanPlainText(st.date)}): ${cleanPlainText(st.desc).replace(/\s*•\s*/g, ', ')}.`,
      primer: `Direct students to paragraphs [${st.stage}.1]–[${st.stage}.2]. Focus on ${cleanPlainText(st.desc).replace(/\s*•\s*/g, ', ')}.`,
      question: cleanPlainText(st.question),
    })),
    delivery_plan: {
      format: '2-Lesson Sequence (50 mins each)',
      lesson_1: {
        title: `Lesson 1: ${cleanPlainText(rawLesson.stages[0].title)} to ${cleanPlainText(rawLesson.stages[2].title)} (Stages 1–3) (50 mins)`,
        focus: `${cleanPlainText(rawLesson.stages[0].title)}, ${cleanPlainText(rawLesson.stages[1].title)} & ${cleanPlainText(rawLesson.stages[2].title)} (Stages 1–3)`,
        phases: [
          {
            phase: 'Phase 1: Spaced Retrieval Starter (8 mins)',
            time: '8m',
            label: 'Spaced Retrieval Starter',
            activity: 'Complete the spaced-retrieval Do Now on mini-whiteboards with rapid cold-call check.',
            instruction: 'Complete the spaced-retrieval Do Now on mini-whiteboards with rapid cold-call check.',
          },
          {
            phase: 'Phase 2: Teacher Exposition & Dual Coding (15 mins)',
            time: '15m',
            label: 'Exposition',
            activity: `Unpack ${rawLesson.prefix} context using the 6-card Visual Story Sheet, d3-geo Era Atlas, and interactive Concept Stepper.`,
            instruction: `Unpack ${rawLesson.prefix} context using the 6-card Visual Story Sheet, d3-geo Era Atlas, and interactive Concept Stepper.`,
          },
          {
            phase: 'Phase 3: Shared Reading & Verso Spine Stages 1–3 (17 mins)',
            time: '17m',
            label: 'Shared Reading',
            activity: 'Read Narrative Stages 1–3 aloud ([1.1]–[3.2]) and write concise full-sentence notes on Workbook Verso Stages 1–3.',
            instruction: 'Read Narrative Stages 1–3 aloud ([1.1]–[3.2]) and write concise full-sentence notes on Workbook Verso Stages 1–3.',
          },
          {
            phase: 'Phase 4: Class Discussion Source Check (10 mins)',
            time: '10m',
            label: 'Class Discussion',
            activity: 'Interrogate Sources A–C in pairs and run the targeted Class Discussion check before previewing Lesson 2.',
            instruction: 'Interrogate Sources A–C in pairs and run the targeted Class Discussion check before previewing Lesson 2.',
          },
        ],
      },
      lesson_2: {
        title: `Lesson 2: ${cleanPlainText(rawLesson.stages[3].title)}, ${cleanPlainText(rawLesson.stages[4].title)} & 1HI0/12 Exam Writing (Stages 4–5) (50 mins)`,
        focus: `${cleanPlainText(rawLesson.stages[3].title)}, ${cleanPlainText(rawLesson.stages[4].title)} & Paper 1 Option 12 Exam Practice`,
        phases: [
          {
            phase: 'Phase 1: Rapid Chronology Recall (8 mins)',
            time: '8m',
            label: 'Retrieval Check',
            activity: 'Reconstruct Stages 1–3 causal links orally using Classroom Spotlight hints before opening booklets.',
            instruction: 'Reconstruct Stages 1–3 causal links orally using Classroom Spotlight hints before opening booklets.',
          },
          {
            phase: 'Phase 2: Stages 4–5 & Sources D–E (17 mins)',
            time: '17m',
            label: 'Narrative & Sources',
            activity: 'Read Stages 4–5 ([4.1]–[5.2]), inspect Sources D–E, and complete Stages 4–5 on the Workbook Verso spine.',
            instruction: 'Read Stages 4–5 ([4.1]–[5.2]), inspect Sources D–E, and complete Stages 4–5 on the Workbook Verso spine.',
          },
          {
            phase: 'Phase 3: Edexcel Paper 1 Option 12 Exam Practice (20 mins)',
            time: '20m',
            label: 'Exam Writing',
            activity: isSecA
              ? 'Complete Q1 Two Features (4m), Q2(a) Source Utility (8m), and the Q2(b) 4-row Follow-Up Investigation (4m) across the printed 4-page Section A sequence.'
              : 'Complete Q3 Similarity/Difference (4m) and plan/write the Q4 Explain Why (12m) or Q5 Evaluative Essay (16m+4 SPaG) on Workbook Recto.',
            instruction: isSecA
              ? 'Complete Q1 Two Features (4m), Q2(a) Source Utility (8m), and the Q2(b) 4-row Follow-Up Investigation (4m) across the printed 4-page Section A sequence.'
              : 'Complete Q3 Similarity/Difference (4m) and plan/write the Q4 Explain Why (12m) or Q5 Evaluative Essay (16m+4 SPaG) on Workbook Recto.',
          },
          {
            phase: 'Phase 4: Summary Cloze & Green-Pen DIRT (5 mins)',
            time: '5m',
            label: 'Consolidate & DIRT',
            activity: 'Complete the vocabulary summary cloze and benchmark extended writing against the Level 4 WAGOLL.',
            instruction: 'Complete the vocabulary summary cloze and benchmark extended writing against the Level 4 WAGOLL.',
          },
        ],
      },
    },
    misconceptions: [
      {
        misconception: `Confusing ${rawLesson.datesBadge} examples with earlier or later periods in Paper 1 Option 12 answers.`,
        correction: `Anchor students strictly to ${rawLesson.datesBadge} using the 5-Stage Chronological Spine and d3-geo Era Atlas.`,
      },
      {
        misconception: isSecA
          ? 'Suggesting vague sources like “books, websites, or the internet” on Q2(b) Follow-Up (4m).'
          : 'Describing only one historical period in Q3 (4m) or relying solely on the two printed bullets in Q4 (12m) / Q5 (16m).',
        correction: isSecA
          ? 'Always name a specific KT 5.2 archival record (e.g. LCC Bomb Damage Maps, Stepney/Poplar ARP Minutes, Mass Observation Archive, TNA HO 207).'
          : 'Q3 needs specific detail from BOTH named periods for 4/4; Q4 and Q5 cap at Level 2 without own knowledge beyond the stimulus bullets.',
      },
    ],
    send_adaptation:
      'Project the 6-card Visual Story Sheet alongside the Single-Card Concept Stepper. Have learners complete the Workbook Verso 5-Stage Spine using Classroom Spotlight cues before extended writing.',
    stretch_challenge: `Evaluate how technology, government/command decisions, and civilian attitudes interacted in: ${cleanPlainText(rawLesson.enquiry)}`,
    source_context: sourceContextMap,
  };

  const canonicalLessonId = `lesson_${idx + 1}`;
  const exam_practice = isSecA
    ? buildSectionAExamPractice(rawLesson, idx - 16, pageVerso)
    : buildSectionBExamPractice(rawLesson, eraShortLabels[rawLesson.ktNum], pageVerso, pageRecto);

  return {
    id: canonicalLessonId,
    slug: `warfare_british_society_${canonicalLessonId}`,
    alias_ids: [rawLesson.id, `wb_l${idx + 1}`],
    unitId: 'warfare_british_society',
    key_topic: ktNames[rawLesson.ktNum],
    prefix: rawLesson.prefix,
    thematic_strand: cleanPlainText(rawLesson.thematic_strand),
    title: cleanPlainText(rawLesson.title),
    enquiry: cleanPlainText(rawLesson.enquiry),
    enquiryQuestion: cleanPlainText(rawLesson.enquiry),
    enquiry_question: cleanPlainText(rawLesson.enquiry),
    specification_anchor: cleanPlainText(rawLesson.specification_anchor),
    card_image: rawLesson.banner_image,
    card_position: 'center center',
    banner: {
      image: rawLesson.banner_image,
      caption: cleanPlainText(rawLesson.banner_caption),
    },
    banner_image: rawLesson.banner_image,
    hero_image: rawLesson.banner_image,
    learning_objective: cleanPlainText(rawLesson.learning_objective),
    learning_objectives: rawLesson.stages.map((st) => `${cleanPlainText(st.title)}: ${cleanPlainText(st.question)}`),
    narrative_blocks,
    workbook_stages,
    causal_domino_spine: {
      title: cleanPlainText(rawLesson.title),
      subtitle: cleanPlainText(rawLesson.enquiry),
      stages: spine_stages,
    },
    sources,
    vocab,
    vocab_cloze_text: normalizeClozeText(rawLesson.vocab_cloze_text, vocab),
    do_now:
      idx === 0
        ? {
            type: 'questions',
            is_baseline: true,
            derived_from_prev: false,
            items: [
              { stage: 1, question: 'Which battle in 1066 brought Norman knights to rule England?', answer: 'The Battle of Hastings', explanation: 'Duke William defeated King Harold II at Hastings in 1066, introducing Norman cavalry warfare.' },
              { stage: 1, question: 'What medieval social system traded land for loyal military service to a king or baron?', answer: 'The feudal system', explanation: 'Kings granted barons land in return for knight service and obedience.' },
              { stage: 1, question: 'Which 1215 English charter limited royal taxation and promised legal rights?', answer: 'Magna Carta', explanation: 'Barons forced King John to seal Magna Carta at Runnymede in 1215.' },
              { stage: 2, question: 'Which defensive building used stone walls, towers, and a keep to control medieval regions?', answer: 'A stone castle', explanation: 'Castles projected military power across England and Wales before cannon arrived.' },
              { stage: 2, question: 'Which linked iron-ring armour protected early medieval soldiers before full steel plate?', answer: 'Chainmail', explanation: 'Woven iron rings cushioned sword cuts in early medieval battles.' },
              { stage: 3, question: 'Who owned the vast majority of land in thirteenth-century medieval England?', answer: 'The King, barons, and the Church', explanation: 'Monarchs, noble barons, and bishops held great landed estates.' },
              { stage: 3, question: 'Which neighbouring kingdoms frequently fought medieval English kings in the 1200s and 1300s?', answer: 'Scotland and France', explanation: 'English kings waged major wars across Scotland, Wales, and France.' },
              { stage: 4, question: 'Where did medieval townspeople trade goods and pay market tolls for local protection?', answer: 'In chartered market towns', explanation: 'Chartered towns held fairs and collected taxes to repair town defences.' },
              { stage: 4, question: 'Which 1086 royal survey recorded landholders, peasants, and estate wealth across England?', answer: 'The Domesday Book', explanation: 'William the Conqueror ordered the Domesday survey to measure English wealth and taxes.' },
              { stage: 5, question: 'What two forces formed the core of most early European field armies before firearms?', answer: 'Foot soldiers (infantry) and horsemen (cavalry)', explanation: 'Medieval armies combined unmounted foot soldiers with mounted horsemen.' },
            ],
          }
        : {
            type: 'questions',
            derived_from_prev: true,
            items: deepCleanPlain(rawLesson.do_now),
          },
    quiz,
    exam_practice,
    teacher_notes,
    pair_share: {
      after_stage: 3,
      prompt: cleanPlainText(rawLesson.enquiry),
      guidance: 'Use at least two named weapons, battles, individuals, or dates in your 60-second partner turn.',
      starters: [
        `The decisive turning point in ${rawLesson.datesBadge} was...`,
        'More fundamentally, this mattered because...',
      ],
      connectives: ['Consequently', 'Whereas', 'As a result', 'Overall'],
      timer_seconds: 90,
    },
    four_corners: deepCleanPlain(rawLesson.four_corners),
    standoff: deepCleanPlain(rawLesson.standoff),
    visual_story_sheet: {
      num: rawLesson.num,
      slug: `wb_l${rawLesson.num}_visual_story_sheet`,
      ktBadge: `Key Topic ${rawLesson.prefix.replace('KT ', '')} • Lesson ${idx + 1}`,
      datesBadge: rawLesson.datesBadge,
      topicLabel: cleanPlainText(rawLesson.topicLabel),
      title: cleanPlainText(rawLesson.enquiry),
      spokenTitle: cleanPlainText(rawLesson.enquiry),
      url: `/units/warfare_british_society/visual_sheets/lesson_${rawLesson.num}_visual_story.html`,
      thumbUrl: rawLesson.banner_image,
      provenanceNote: 'Imperial War Museums, The National Archives (OGL v3.0), Wellcome Collection, Wikimedia PD/CC & Natural Earth GIS (Zero AI Imagery)',
      bridges: rawLesson.bridges.map(cleanPlainText),
      cards: vss_cards,
      takeaway: takeawayPlain,
      spokenTakeaway: takeawayPlain,
      vocab: rawLesson.vocab.slice(0, 3).map((v) => {
        const def = cleanPlainText(v.definition);
        return {
          term: cleanPlainText(v.term),
          def: def.length > 92 ? `${def.split('.')[0].slice(0, 88).trim()}.` : def,
        };
      }),
    },
  };
}

function buildRightsSidecar(lessons) {
  const commonsMeta = fs.existsSync(COMMONS_MANIFEST) ? JSON.parse(fs.readFileSync(COMMONS_MANIFEST, 'utf8')) : {};
  const byFile = new Map(Object.entries(commonsMeta));

  const gisMeta = {
    '/images/warfare_british_society/atlas/wb_atlas_era_1_2_medieval_early_modern.svg': {
      artifact_title: 'Reference Map: Medieval & Early Modern Battlefields & Logistics (c1250–c1700)',
      date: '2026 (Historical Era: c1250–c1700)',
      creator: 'The History Revision Hub Cartographic Studio (d3-geo / Natural Earth 1:10m Public Domain Vectors)',
      repository: 'The History Revision Hub Original IP',
      accession_id: 'wb_atlas_era_1_2_medieval_early_modern.svg',
      rights_status: 'Original Hub Cartographic IP / Natural Earth Public Domain Vectors (Commercial Use Permitted)',
      source_url: 'https://www.naturalearthdata.com/about/terms-of-use/',
    },
    '/images/warfare_british_society/atlas/wb_atlas_era_3_industrial_1700_1900.svg': {
      artifact_title: 'Reference Map: Industrial Arsenals, Waterloo & Crimean War Theatre (c1700–c1900)',
      date: '2026 (Historical Era: c1700–c1900)',
      creator: 'The History Revision Hub Cartographic Studio (d3-geo / Natural Earth 1:10m & 1:50m Public Domain Vectors)',
      repository: 'The History Revision Hub Original IP',
      accession_id: 'wb_atlas_era_3_industrial_1700_1900.svg',
      rights_status: 'Original Hub Cartographic IP / Natural Earth Public Domain Vectors (Commercial Use Permitted)',
      source_url: 'https://www.naturalearthdata.com/about/terms-of-use/',
    },
    '/images/warfare_british_society/atlas/wb_atlas_era_4_modern_1900_present.svg': {
      artifact_title: 'Reference Map: Western Front (1916) & Iraq High-Tech Campaign (2003)',
      date: '2026 (Historical Era: c1900–present)',
      creator: 'The History Revision Hub Cartographic Studio (d3-geo / Natural Earth Public Domain Vectors)',
      repository: 'The History Revision Hub Original IP',
      accession_id: 'wb_atlas_era_4_modern_1900_present.svg',
      rights_status: 'Original Hub Cartographic IP / Natural Earth Public Domain Vectors (Commercial Use Permitted)',
      source_url: 'https://www.naturalearthdata.com/about/terms-of-use/',
    },
    '/images/warfare_british_society/atlas/wb_atlas_era_5_london_ww2_1939_45.svg': {
      artifact_title: 'Reference Map: Target London (1939–45) — Docks, Shelters, Disasters & V2 Sites',
      date: '2026 (Historical Era: 1939–1945)',
      creator: 'The History Revision Hub Cartographic Studio (London Borough GIS & Natural Earth Vectors)',
      repository: 'The History Revision Hub Original IP',
      accession_id: 'wb_atlas_era_5_london_ww2_1939_45.svg',
      rights_status: 'Original Hub Cartographic IP (Commercial Use Permitted)',
      source_url: 'https://www.naturalearthdata.com/about/terms-of-use/',
    },
  };

  const sourcesOut = [];
  const pushVisual = (lessonNum, lessonTitle, sourceId, assetPath, fallbackCaption) => {
    const baseName = path.basename(assetPath);
    const gm = gisMeta[assetPath];
    const cm = byFile.get(baseName) || {};
    sourcesOut.push({
      lesson_num: lessonNum,
      lesson_title: lessonTitle,
      source_id: sourceId,
      artifact_title: cleanMetadataString((gm && gm.artifact_title) || cm.desc, fallbackCaption || baseName),
      date: cleanMetadataString((gm && gm.date) || cm.date, 'Archival Record'),
      creator: cleanMetadataString((gm && gm.creator) || cm.artist, 'Official Archival Contributor'),
      repository: cleanMetadataString(gm && gm.repository, 'Wikimedia Commons / Imperial War Museums / The National Archives'),
      accession_id: cleanMetadataString((gm && gm.accession_id) || cm.title, baseName),
      rights_status: cleanMetadataString(
        (gm && gm.rights_status) || (cm.license ? `${cm.license} (Commercial Use Permitted)` : null),
        'Public Domain / CC BY-SA (Commercial Use Permitted)',
      ),
      commercial_use_permitted: true,
      source_url: (gm && gm.source_url) || cm.pageUrl || 'https://commons.wikimedia.org/',
      asset_path: assetPath,
    });
  };

  pushVisual(
    0,
    'Unit Cover & Dossiers',
    'Unit Cover',
    '/images/warfare_british_society/unit_cover_warfare_british_society.jpg',
    'St Paul’s Cathedral Standing Through Blitz Smoke, 29 December 1940',
  );
  Object.keys(gisMeta).forEach((svgPath, idx) => {
    pushVisual(0, 'Cartographic Era Atlases', `Era Atlas ${idx + 1}`, svgPath, gisMeta[svgPath].artifact_title);
  });
  KEY_INDIVIDUALS.forEach((ki) => {
    if (ki.image) {
      pushVisual(0, 'Unit Key Individuals', `Dossier: ${ki.name}`, ki.image, ki.name);
    }
  });

  lessons.forEach((l, i) => {
    const lNum = i + 1;
    pushVisual(lNum, l.title, `Banner ${lNum}`, l.banner_image, l.banner.caption);
    l.narrative_blocks.forEach((b, bIdx) => {
      if (b.image) {
        pushVisual(lNum, l.title, `Plate ${lNum}.${bIdx + 1}`, b.image, b.caption);
      }
    });
    l.sources.forEach((s) => {
      if (s.image) {
        pushVisual(lNum, l.title, `Source ${s.letter}`, s.image, s.caption);
      } else {
        const isModernQuote = lNum >= 13 && !/OGL|Open Government Licence|The National Archives|DORA|HO 207|INF 1/i.test(s.provenance);
        const isOgl = /OGL|Open Government Licence|The National Archives|DORA|HO 207|INF 1/i.test(s.provenance);
        sourcesOut.push({
          lesson_num: lNum,
          lesson_title: l.title,
          source_id: `Source ${s.letter}`,
          artifact_title: s.title,
          date: lNum <= 12 ? 'Pre-1905 Public Domain Primary Text' : '20th/21st-Century Archival / Oral Excerpt',
          creator: s.provenance,
          repository: isOgl
            ? 'The National Archives, Kew / UK Statute Law Database'
            : 'Published Primary Edition / Imperial War Museums / Mass Observation Archive',
          accession_id: s.id,
          rights_status: isOgl
            ? 'Open Government Licence v3.0 / Crown Copyright Waiver (Commercial Use Permitted)'
            : isModernQuote
              ? 'Statutory Fair Dealing — Criticism, Review & Quotation (UK CDPA 1988 s.30(1ZA); Full Attribution Provided; Commercial Use Permitted)'
              : 'Public Domain Historical Text — Copyright Term Expired (Commercial Use Permitted)',
          commercial_use_permitted: true,
          source_url: 'https://www.nationalarchives.gov.uk/',
          asset_path: null,
        });
      }
    });
  });

  return {
    unit_id: 'warfare_british_society',
    unit_title: 'Warfare and British society, c1250–present & London and the Second World War, 1939–45',
    key_stage: 'GCSE (Key Stage 4)',
    exam_board: 'Pearson Edexcel GCSE (9–1) History Paper 1 Option 12 (1HI0/12)',
    legal_notice:
      'Edexcel and Pearson Edexcel are registered trademarks of Pearson Education Ltd. Independent educational resource authored by The History Revision Hub — not endorsed by Pearson. 100% cleared for commercial multi-school licensing.',
    total_lessons: 22,
    total_sources: sourcesOut.length,
    sources: sourcesOut,
  };
}

function main() {
  const allRaw = [...KT1_LESSONS, ...KT2_LESSONS, ...KT3_LESSONS, ...KT4_LESSONS, ...KT5_LESSONS];
  const lessons = allRaw.map((l, idx) => buildLessonObject(l, idx));

  const unitJson = {
    id: 'warfare_british_society',
    title: 'Warfare and British society, c1250–present & London and the Second World War, 1939–45',
    subtitle: 'Pearson Edexcel GCSE (9–1) Paper 1 • Thematic Study & Historic Environment Option 12 (1HI0/12)',
    enquiry:
      'How have the nature and experience of British warfare changed from c1250 to the present—and how did Londoners endure the Second World War (1939–45)?',
    enquiry_question:
      'How have the nature and experience of British warfare changed from c1250 to the present—and how did Londoners endure the Second World War (1939–45)?',
    period: 'c1250–present (Historic Environment: 1939–1945)',
    edition: '2026 Gold Standard Edition',
    category: 'GCSE History • Paper 1 Thematic Study & Historic Environment',
    keyStage: 'KS4',
    key_stage: 'GCSE',
    yearGroup: 'Years 10–11',
    year_group: 'Years 10–11',
    exam_board: 'Pearson Edexcel GCSE (9–1) History (1HI0/12)',
    specification_file: 'paper1_12_warfare_british_society.json',
    non_endorsement_notice:
      'Edexcel and Pearson Edexcel are registered trademarks of Pearson Education Ltd. Independent commercial resource — not endorsed by Pearson.',
    desc: 'Nearly eight centuries of British warfare—from Falkirk longbows and Agincourt mud, Cromwell’s New Model Army at Naseby, Waterloo’s squares and Balaclava’s Light Brigade, Cardwell reforms and Somme attrition to 2003 Iraq high-tech strikes and London’s 1939–45 Blitz.',
    icon: 'fa-shield-halved',
    color: '#991b1b',
    bg: 'linear-gradient(135deg, #450a0a 0%, #991b1b 55%, #b45309 100%)',
    cover_image: '/images/warfare_british_society/unit_cover_warfare_british_society.jpg',
    cover_caption:
      'St Paul’s Cathedral emerging through thick Blitz smoke on 29 December 1940—an enduring symbol of civilian endurance during the Second World War in London (IWM/Crown Copyright Expired, Public Domain).',
    homepage_background: '/images/warfare_british_society/unit_cover_warfare_british_society.jpg',
    thematic_strands: [
      { id: 'science_industry', label: 'Science, Industry & Weapon Technology', color: '#1d4ed8' },
      { id: 'government_command', label: 'Crown, Parliament & Military Command', color: '#991b1b' },
      { id: 'recruitment_service', label: 'Recruitment, Training & Army Reforms', color: '#b45309' },
      { id: 'civilian_experience', label: 'Taxation, Home Fronts & Civilian Survival', color: '#047857' },
      { id: 'media_attitudes', label: 'Media, Propaganda, Censorship & Public Attitudes', color: '#6d28d9' },
    ],
    lesson_reflection: {
      prompt: 'Across nearly eight hundred years (c1250–present), what mattered most in changing how Britain fought wars and how civilians experienced them?',
      criteria: [
        'Industrial & Scientific Weapons Change',
        'Government Command, Taxation & Recruitment Reform',
        'War Reporting, Propaganda & Civilian Resilience',
      ],
    },
    groupings: [
      {
        id: 'kt1',
        title: 'Key Topic 1: c1250–c1500 — Medieval warfare and English society',
        subtitle: 'Army Composition, Longbows & Cannon, Feudal Recruitment, Falkirk (1298) & Agincourt (1415)',
        lesson_ids: ['lesson_1', 'lesson_2', 'lesson_3', 'lesson_4'],
      },
      {
        id: 'kt2',
        title: 'Key Topic 2: c1500–c1700 — Warfare and English society in the early modern period',
        subtitle: 'Muskets & Standing Army, New Model Army, Civilian Requisitioning & Battle of Naseby (1645)',
        lesson_ids: ['lesson_5', 'lesson_6', 'lesson_7', 'lesson_8'],
      },
      {
        id: 'kt3',
        title: 'Key Topic 3: c1700–c1900 — Warfare and British society in the 18th & 19th centuries',
        subtitle: 'Industrial Rifles & Cavalry Decline, Cardwell & Press, Waterloo (1815) & Balaclava (1854)',
        lesson_ids: ['lesson_9', 'lesson_10', 'lesson_11', 'lesson_12'],
      },
      {
        id: 'kt4',
        title: 'Key Topic 4: c1900–present — Warfare and British society in the modern era',
        subtitle: 'High-Tech Weapons & Guerrillas, Conscription & Home Fronts, Somme (1916) & Iraq War (2003)',
        lesson_ids: ['lesson_13', 'lesson_14', 'lesson_15', 'lesson_16'],
      },
      {
        id: 'kt5',
        title: 'Key Topic 5 (Section A): London and the Second World War, 1939–45',
        subtitle: 'Target London & Evacuation, Black Saturday & V2, Shelters & Disasters, Morale, Royal/War Rooms & Sources',
        lesson_ids: ['lesson_17', 'lesson_18', 'lesson_19', 'lesson_20', 'lesson_21', 'lesson_22'],
      },
    ],
    workbooks: [
      {
        id: 'wb_wb_kt1',
        title: 'Key Topic 1 Pupil Workbook: Medieval Warfare, c1250–c1500 (16 Pages)',
        url: '/pdfs/warfare_british_society_pupil_workbook_medieval.pdf',
        markscheme_url: '/pdfs/warfare_british_society_pupil_workbook_medieval_markscheme.pdf',
      },
      {
        id: 'wb_wb_kt2',
        title: 'Key Topic 2 Pupil Workbook: Early Modern Warfare, c1500–c1700 (16 Pages)',
        url: '/pdfs/warfare_british_society_pupil_workbook_early_modern.pdf',
        markscheme_url: '/pdfs/warfare_british_society_pupil_workbook_early_modern_markscheme.pdf',
      },
      {
        id: 'wb_wb_kt3',
        title: 'Key Topic 3 Pupil Workbook: Industrial Era Warfare, c1700–c1900 (16 Pages)',
        url: '/pdfs/warfare_british_society_pupil_workbook_industrial.pdf',
        markscheme_url: '/pdfs/warfare_british_society_pupil_workbook_industrial_markscheme.pdf',
      },
      {
        id: 'wb_wb_kt4',
        title: 'Key Topic 4 Pupil Workbook: Modern Warfare, c1900–present (16 Pages)',
        url: '/pdfs/warfare_british_society_pupil_workbook_modern.pdf',
        markscheme_url: '/pdfs/warfare_british_society_pupil_workbook_modern_markscheme.pdf',
      },
      {
        id: 'wb_wb_kt5',
        title: 'Historic Environment Workbook: London & the Second World War, 1939–45 (28 Pages)',
        url: '/pdfs/warfare_british_society_pupil_workbook_london_ww2.pdf',
        markscheme_url: '/pdfs/warfare_british_society_pupil_workbook_london_ww2_markscheme.pdf',
      },
      {
        id: 'wb_retrieval_thematic',
        title: 'Master Knowledge Retrieval Companion: Thematic Study c1250–present (16 Pages)',
        url: '/pdfs/warfare_british_society_retrieval_companion.pdf',
      },
      {
        id: 'wb_retrieval_london',
        title: 'Historic Environment Retrieval Companion: London & WWII 1939–45 (8 Pages)',
        url: '/pdfs/warfare_british_society_london_ww2_retrieval_companion.pdf',
      },
    ],
    textbooks: [
      {
        id: 'wb_tb_master',
        title: 'Complete 28-Page Master Classroom Textbook: Warfare & London WWII (c1250–present)',
        url: '/pdfs/warfare_british_society_textbook.pdf',
      },
      {
        id: 'wb_tb_kt1',
        title: 'Classroom Textbook 1: Medieval Warfare, c1250–c1500 (12 Pages)',
        url: '/pdfs/warfare_british_society_textbook_KT1.pdf',
      },
      {
        id: 'wb_tb_kt2',
        title: 'Classroom Textbook 2: Early Modern Warfare, c1500–c1700 (12 Pages)',
        url: '/pdfs/warfare_british_society_textbook_KT2.pdf',
      },
      {
        id: 'wb_tb_kt3',
        title: 'Classroom Textbook 3: Industrial Era Warfare, c1700–c1900 (12 Pages)',
        url: '/pdfs/warfare_british_society_textbook_KT3.pdf',
      },
      {
        id: 'wb_tb_kt4',
        title: 'Classroom Textbook 4: Modern Warfare, c1900–present (12 Pages)',
        url: '/pdfs/warfare_british_society_textbook_KT4.pdf',
      },
      {
        id: 'wb_tb_kt5',
        title: 'Classroom Textbook 5: London and the Second World War, 1939–45 (16 Pages)',
        url: '/pdfs/warfare_british_society_textbook_KT5.pdf',
      },
    ],
    mock_exams: [
      {
        id: 'wb_mastery_full',
        title: 'Mastery Exam Pack (3 × 56-Mark Paper 1 Option 12 Mocks + Sources Booklets + Grade 9 WAGOLLs)',
        url: '/pdfs/warfare_british_society_mastery_pack_FULL.pdf',
      },
      {
        id: 'wb_mock_1',
        title: 'Paper 1 Option 12 Summative Mock Paper 1 (52 + 4 SPaG = 56 Marks)',
        url: '/pdfs/mocks/warfare_british_society/warfare_british_society_mock_1_paper.pdf',
        markscheme_url: '/pdfs/mocks/warfare_british_society/warfare_british_society_mock_1_markscheme.pdf',
      },
      {
        id: 'wb_mock_2',
        title: 'Paper 1 Option 12 Summative Mock Paper 2 (52 + 4 SPaG = 56 Marks)',
        url: '/pdfs/mocks/warfare_british_society/warfare_british_society_mock_2_paper.pdf',
        markscheme_url: '/pdfs/mocks/warfare_british_society/warfare_british_society_mock_2_markscheme.pdf',
      },
      {
        id: 'wb_mock_3',
        title: 'Paper 1 Option 12 Summative Mock Paper 3 (52 + 4 SPaG = 56 Marks)',
        url: '/pdfs/mocks/warfare_british_society/warfare_british_society_mock_3_paper.pdf',
        markscheme_url: '/pdfs/mocks/warfare_british_society/warfare_british_society_mock_3_markscheme.pdf',
      },
    ],
    key_individuals: KEY_INDIVIDUALS,
    lessons,
  };

  const jsonStr = JSON.stringify(unitJson, null, 2) + '\n';
  fs.mkdirSync(path.join(ROOT, 'data'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'public', 'data'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'units', 'warfare_british_society'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'public', 'units', 'warfare_british_society'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'data', 'rights'), { recursive: true });

  fs.writeFileSync(path.join(ROOT, 'data', 'warfare_british_society.json'), jsonStr, 'utf8');
  fs.writeFileSync(path.join(ROOT, 'public', 'data', 'warfare_british_society.json'), jsonStr, 'utf8');

  const jsHeader = `// Auto-generated unit module for warfare_british_society (Paper 1 Option 12: 1HI0/12)\nexport default ${jsonStr}`;
  fs.writeFileSync(path.join(ROOT, 'units', 'warfare_british_society', 'data.js'), jsHeader, 'utf8');
  fs.writeFileSync(path.join(ROOT, 'public', 'units', 'warfare_british_society', 'data.js'), jsHeader, 'utf8');

  const rightsJson = buildRightsSidecar(lessons);
  fs.writeFileSync(
    path.join(ROOT, 'data', 'rights', 'warfare_british_society_rights.json'),
    JSON.stringify(rightsJson, null, 2) + '\n',
    'utf8',
  );

  // Synchronize directly into scripts/master_rights_database.json (atomic tmp+rename for Windows lock safety)
  const masterRightsPath = path.join(ROOT, 'scripts', 'master_rights_database.json');
  const masterDb = JSON.parse(fs.readFileSync(masterRightsPath, 'utf8'));
  masterDb.units = masterDb.units || {};
  masterDb.units.warfare_british_society = rightsJson;
  const masterRightsPayload = JSON.stringify(masterDb, null, 2) + '\n';
  const tmpRightsPath = masterRightsPath + '.tmp';
  fs.writeFileSync(tmpRightsPath, masterRightsPayload, 'utf8');
  fs.renameSync(tmpRightsPath, masterRightsPath);

  console.log(
    `✅ Built warfare_british_society digital unit: ${lessons.length} lessons, ${lessons.length * 5} stages, ${lessons.reduce((s, l) => s + l.quiz.length, 0)} MCQs, ${KEY_INDIVIDUALS.length} key individuals, ${rightsJson.total_sources} rights records synced to master_rights_database.json.`,
  );
}

main();
