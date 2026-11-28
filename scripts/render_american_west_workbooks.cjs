/**
 * scripts/render_american_west_workbooks.cjs
 *
 * Compiles the three 16-Page (4 folded A3 sheets) Golden-Template Pupil Workbooks AND the
 * 48-Page Combined Master Workbook for Pearson Edexcel GCSE (9–1) History Paper 2 (Option P3 / 1HI0/P3):
 * The American West, c1835–c1895 (KT1, KT2, KT3).
 *
 * Enforces:
 *  - Multi-Perspective Archival Covers across KT1, KT2 & KT3 (Indigenous, Settler & Exoduster voices)
 *  - Uniform 8.5mm handwriting line pitch across Verso & Recto
 *  - Stage 1 Worked Historian Shorthand Example on KT1 Enquiry 1 (Page 2) ONLY
 *  - Pure #000000 monochrome interior (Pages 2–15) + 0px overflow + exact 16/48 page Skia gate
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { PDFDocument } = require('pdf-lib');
const {
  renderStandardFrontCover,
  renderStandardBackCover,
  renderVersoLessonQr,
  generateQrSvg,
} = require('./components/render_standard_cover.cjs');

const ROOT = path.resolve(__dirname, '..');
const HUB_BASE = 'https://historyrevisionhub.co.uk';

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function cleanQuestionStem(q) {
  return String(q || '')
    .replace(/^(?:\d+(?:\([a-b]\))?\.?\s*)/i, '')
    .replace(/\s*\[\d+\s*marks?\]\s*$/i, '')
    .trim();
}

const RAW_LESSON_VOCAB_10 = {
  "0": [
    "Band",
    "Tipi",
    "Travois",
    "Wakan Tanka",
    "Pahá Sápa",
    "Counting coup",
    "Great Plains",
    "Lakota Sioux",
    "chiefs",
    "Council elders"
  ],
  "1": [
    "Manifest Destiny",
    "Oregon Trail",
    "Donner Party",
    "Brigham Young",
    "Forty-Niners",
    "1837 financial crash",
    "South Pass",
    "1841 Pre-emption Act",
    "Independence, Missouri",
    "Sierra Nevada"
  ],
  "2": [
    "Claim jumping",
    "Road agents",
    "US Marshal",
    "Miners’ courts",
    "Vigilance Committee",
    "Sydney Ducks",
    "mining camps",
    "saloons",
    "gold dust",
    "Chinese"
  ],
  "3": [
    "Reservation",
    "Annuities",
    "US government policy",
    "Oregon Territory",
    "1848",
    "buffalo",
    "cholera",
    "reservations",
    "$100,000",
    "assimilate"
  ],
  "4": [
    "Pacific Railroad Act",
    "Homestead Act",
    "Timber Culture Act",
    "Sod house",
    "Barbed wire",
    "Dry farming",
    "Union Pacific",
    "Central Pacific",
    "12,000 Chinese workers",
    "Promontory Summit"
  ],
  "5": [
    "Texas Longhorn",
    "Texas fever",
    "Goodnight-Loving Trail",
    "Chisholm Trail",
    "Chuckwagon",
    "Open range",
    "Cattle barons",
    "$4 a head",
    "quarantine laws",
    "Charles Goodnight"
  ],
  "6": [
    "Hell on Wheels",
    "Cow towns",
    "Gun-control ordinances",
    "Bass Reeves",
    "\"Hell on Wheels\"",
    "Abilene",
    "Dodge City",
    "train robbery",
    "Reno Gang",
    "James-Younger Gang"
  ],
  "7": [
    "Little Crow’s War",
    "Sand Creek Massacre",
    "Bozeman Trail",
    "Red Cloud’s War",
    "hide hunters",
    "Montana",
    "Conflict on the Plains",
    "Santee Dakota Sioux",
    "Little Crow",
    "38 Dakota men"
  ],
  "8": [
    "All-metal wind pump",
    "Winter of 1886–87",
    "End of the open range",
    "Exoduster movement",
    "Benjamin \"Pap\" Singleton",
    "Oklahoma Land Rush",
    "all-metal wind pumps",
    "sulky ploughs",
    "dry farming",
    "overstocked"
  ],
  "9": [
    "Billy the Kid",
    "OK Corral",
    "Vendetta ride",
    "Johnson County War",
    "sheriffs and marshals",
    "Lincoln County",
    "John Tunstall",
    "Regulators",
    "Pat Garrett",
    "silver ore"
  ],
  "10": [
    "Battle of the Rosebud",
    "Ghost Dance",
    "Spotted Elk",
    "Pahá Sápa",
    "Black Hills",
    "2,000 warriors",
    "George Crook",
    "Crazy Horse",
    "Greasy Grass",
    "Custer"
  ],
  "11": [
    "Indian Agency Police",
    "Dawes Act",
    "southern herd by 1875",
    "northern herd by 1883",
    "chiefs",
    "Sun Dance",
    "Wakan Tanka",
    "boarding schools",
    "the Dawes Act",
    "160 acres"
  ]
};

const SHUFFLE_ORDER = [5, 1, 8, 3, 0, 9, 4, 2, 7, 6];

function getShuffledVocab10(lessonGlobalIdx) {
  const raw = RAW_LESSON_VOCAB_10[lessonGlobalIdx] || [];
  return SHUFFLE_ORDER.map((i) => raw[i]).filter(Boolean);
}

const WORKBOOK_FALLBACK_QUESTIONS = {
  2: {
    extended: {
      type: 'narrative_8',
      extType: 'Q2',
      extLabel: 'Q2 Narr',
      tariff: 'Question 2 &bull; Analytical Narrative Account (12 mins)',
      stem: 'Write a narrative account analysing the key events in the growth of lawlessness and vigilance committees in California in the years 1848–56. [8 marks]',
      stimulus: ['the California Gold Rush (1848–49)', 'the San Francisco Vigilance Committee (1851)'],
      wagoll: 'Following James Marshall’s January 1848 gold strike at Sutter’s Mill, over 100,000 Forty-Niners flooded into remote California camps where federal US Marshals and courts hardly existed. Fierce competition over diggings, heavy saloon drinking, and anti-immigrant racism fuelled rampant claim-jumping, stagecoach holdups, and violence against Mexican and Chinese miners.\n\nBecause official judges were hundreds of miles away, prospectors improvised rough miners’ courts to settle claim disputes, while crime gangs such as the "Sydney Ducks" overwhelmed booming San Francisco. In June 1851, 700 San Francisco businessmen formed a Committee of Vigilance that seized suspects, held secret trials without legal due process, hanged four men, and banished dozens.\n\nAlthough the 1851 committee disbanded once arson and robberies briefly fell, political corruption and murder prompted 6,000 armed citizens to revive the San Francisco Vigilance Committee in 1856. While vigilantes restored commercial order for wealthy merchants, their lynch law bypassed constitutional jury trials and inspired copycat vigilante hangings across western mining towns.',
    },
  },
  5: {
    q1: {
      question: 'Explain one consequence of Joseph McCoy’s establishment of Abilene as a railhead cow town in 1867. [4 marks]',
      wagoll: 'One consequence of Joseph McCoy building stockyards and a hotel beside the Kansas Pacific Railroad at Abilene in 1867—west of Missouri and eastern Kansas Texas-fever quarantine lines—was a dramatic boom in the Long Drive along the Chisholm Trail. By advertising safe rail transport directly to Chicago meatpackers, McCoy turned $4 Texas Longhorns into $40 northern steers, with over three million cattle driven through Abilene between 1867 and 1871.',
      options: [],
    },
  },
  6: {
    extended: {
      type: 'narrative_8',
      extType: 'Q2',
      extLabel: 'Q2 Narr',
      tariff: 'Question 2 &bull; Analytical Narrative Account (12 mins)',
      stem: 'Write a narrative account analysing the key events in attempts to establish law and order in Abilene in the years 1870–72. [8 marks]',
      stimulus: ['Marshal Thomas "Bear River" Smith (1870)', 'banning Texas cattle drives (1872)'],
      wagoll: 'Every autumn after 1867, thousands of armed, freshly paid Texas cowboys rode into Abilene at the end of the Chisholm Trail, sparking drunken saloon brawls and fatal shootings that overwhelmed wooden lock-ups. Determined to protect townsfolk without losing cattle profits, Mayor Theodore Henry built a stone jail, passed gun-carry ordinances in 1870, and hired former New York policeman Thomas "Bear River" Smith as Town Marshal.\n\nEnforcing the gun ban using boxing fists rather than revolvers, Smith curbed street shootings until he was murdered arresting a homesteader in November 1870. To replace him in spring 1871, Abilene hired famous gunfighter James Butler "Wild Bill" Hickok at $150 a month; however, Hickok spent hours gambling in the Alamo Saloon and accidentally shot dead his own deputy, Mike Williams, during an October 1871 shootout with Texas gambler Phil Coe.\n\nShocked by continuing bloodshed and growing surrounding farm settlement, respectable citizens defeated saloon owners on Abilene’s council, sacked Hickok, and formally banned Texas cattle drives from entering Dickinson County in 1872—ending Abilene’s rowdy cow-town era and pushing the Long Drive west to Wichita and Dodge City.',
    },
  },
  7: {
    q1: {
      question: 'Explain one consequence of Custer’s 1874 expedition to the Black Hills (Pahá Sápa). [4 marks]',
      wagoll: 'One consequence of Lt Col George Armstrong Custer’s 1874 military survey confirming gold in Pahá Sápa (the Black Hills) was a massive illegal gold rush that shattered the 1868 Second Fort Laramie Treaty. Within months thousands of white miners poured onto sacred Sioux territory, and when Sitting Bull, Crazy Horse, and Red Cloud refused US offers to buy or lease the Hills for $6 million, Washington ordered all off-reservation bands in by January 1876—igniting the Great Sioux War.',
      options: [],
    },
  },
  11: {
    q1: {
      question: 'Explain one consequence of off-reservation boarding schools and reservation courts in the 1880s for Indigenous peoples. [4 marks]',
      wagoll: 'One consequence of off-reservation boarding schools such as Carlisle (founded 1879) alongside Courts of Indian Offences (1883) was systematic cultural suppression aimed at erasing Indigenous identity. Children had their long hair cut, were punished for speaking Lakota or Cheyenne, and were trained for menial work under the slogan "Kill the Indian, save the man", while Indian Police and agency courts outlawed tribal chiefs’ justice, medicine men, and the Sun Dance.',
      options: [],
    },
  },
};

function buildLessonConfig(lesson, globalIdx, idxInKt, ktNum) {
  const code = `KT ${ktNum}.${idxInKt + 1}`;
  const pages = idxInKt === 3 ? 'pp. 10–11' : `pp. ${2 + idxInKt * 2}–${3 + idxInKt * 2}`;
  const textbookPages = `pp. ${4 + idxInKt * 2}–${5 + idxInKt * 2}`;
  const subTitle = lesson.title.replace(/^KT\s*\d+\.\d+:\s*/i, '').trim();
  const qs = (lesson.exam_practice && lesson.exam_practice.questions) || [];
  const fb = WORKBOOK_FALLBACK_QUESTIONS[globalIdx] || {};
  const q4 = qs.find((q) => q.marks === 4 || String(q.type).includes('4')) || null;
  const qNarr = qs.find((q) => String(q.type).toLowerCase().includes('narrative')) || null;
  const qImp = qs.find((q) => String(q.type).toLowerCase().includes('importance')) || null;
  const useNarrative = idxInKt % 2 === 0 ? Boolean(qNarr) : !qImp && Boolean(qNarr);
  const chosen8 = useNarrative ? qNarr || qImp : qImp || qNarr;

  return {
    code,
    pages,
    lessonSlug: lesson.slug || lesson.id,
    inquiryQuestion: lesson.enquiry || lesson.enquiryQuestion,
    subTitle,
    textbookPages,
    spineMode: lesson.spine_mode || 'chronological',
    stages: lesson.workbook_stages.map((st, sIdx) => ({
      step: sIdx + 1,
      date: st.date || st.dates || '',
      theme: st.theme || '',
      questionHeading: st.questionHeading || st.question,
    })),
    vocabBank: getShuffledVocab10(globalIdx),
    q1: q4
      ? {
          question: `${cleanQuestionStem(q4.question)} [4 marks]`,
          wagoll: q4.model || q4.model_answer || q4.wagoll || (q4.model_tiers && q4.model_tiers.tier_4m && q4.model_tiers.tier_4m.text) || '',
          options: (q4.model_tiers && q4.model_tiers.tier_4m && q4.model_tiers.tier_4m.options) || [],
        }
      : fb.q1,
    extended: chosen8
      ? useNarrative
        ? {
            type: 'narrative_8',
            extType: 'Q2',
            extLabel: 'Q2 Narr',
            tariff: 'Question 2 &bull; Analytical Narrative Account (12 mins)',
            stem: `${cleanQuestionStem(chosen8.question)} [8 marks]`,
            stimulus: chosen8.stimulus || chosen8.bullet_points || [],
            wagoll: chosen8.model || chosen8.model_answer || chosen8.wagoll || (chosen8.model_tiers && chosen8.model_tiers.tier_8m && chosen8.model_tiers.tier_8m.text) || '',
          }
        : {
            type: 'importance_8',
            extType: 'Q3',
            extLabel: 'Q3 Imp',
            tariff: 'Question 3 &bull; Explain Importance (12 mins)',
            stem: `${cleanQuestionStem(chosen8.question)} [8 marks]`,
            stimulus: [],
            wagoll: chosen8.model || chosen8.model_answer || chosen8.wagoll || (chosen8.model_tiers && chosen8.model_tiers.tier_8m && chosen8.model_tiers.tier_8m.text) || '',
          }
      : fb.extended,
  };
}

const KT_METADATA = {
  KT1: {
    id: 'KT1',
    keyTopicNum: 1,
    totalPages: 16,
    dateRange: 'c1835–c1862',
    title: 'The Early Settlement of the West, c1835–c1862',
    subtitle: 'Indigenous Plains Life, Overland Trails, Mormons, 1849 Gold Rush, Lawlessness & 1851 Treaties',
    runningFooterLeft: 'Pearson Edexcel GCSE History (1HI0/P3) • The American West, c1835–c1895',
    runningFooterRight: 'Key Topic 1: The Early Settlement of the West, c1835–c1862',
    lessonIndices: [0, 1, 2, 3],
    cover: {
      imgRel: '/images/american_west/l04_banner_fort_laramie_miller.jpg',
      mime: 'image/jpeg',
      cmeHeroHeightMm: 60,
      alt: 'Alfred Jacob Miller watercolour showing Lakota tipis and mounted riders gathered beside the log walls of Fort Laramie along the Platte River corridor, c. 1837',
      photographer: 'Alfred Jacob Miller (Eyewitness Expedition Artist)',
      date: 'c. 1837',
      repository: 'The Walters Art Museum, Baltimore (Public Domain)',
      title: 'Lakota Encampment & Traders at Fort Laramie on the Platte Corridor',
      caption: 'Painted from eyewitness sketches in 1837, Miller’s scene captures Lakota lodges and horsemen trading alongside Fort Laramie—the exact crossroads where Oregon Trail wagon trains soon collided with Plains hunting grounds.',
      clues: [
        'Conical buffalo-hide tipis pitched near the river for rapid seasonal packing onto horse-drawn travois.',
        'Mounted Indigenous riders whose horsemanship underpinned both buffalo surrounds and warrior prestige.',
        'Timber stockade of Fort Laramie—soon transformed from a fur post into a US Army base under the 1851 Treaty.',
      ],
      hingeQuestion: 'Why did peaceful fur-trade encounters at Fort Laramie in 1837 turn into fierce territorial tension once mass pioneer wagon trains arrived in the 1840s?',
      hubUrl: `${HUB_BASE}/?view=lessons&unit=american_west&lesson=lesson_1`,
    },
    centrefold: {
      subtitle: 'KEY TOPIC 1 MASTER TIMELINE (c1835–c1862)',
      titleLeft: 'Indigenous Plains Life, Trails & 1846–47 Migrations',
      titleRight: '1849 Gold Rush, Lawlessness & The 1851 Treaties',
      qrUrl: `${HUB_BASE}/?view=lessons&unit=american_west`,
      leftBoxes: [
        { boxNum: 1, date: 'c1835', title: 'Plains Buffalo & Sacred Land', kt: 'KT 1.1', leftCue: 'Bands, Tipis & Travois', rightCue: 'Wakan Tanka & Counting Coup', teacherLeft: 'Lakota and Cheyenne lived in flexible bands governed by council consensus and warrior societies, relying on every part of the buffalo.', teacherRight: 'Revered Wakan Tanka and sacred sites like Pahá Sápa (Black Hills) as unploughed relatives; counted coup for honour rather than territorial conquest.' },
        { boxNum: 2, date: '1834 & 1836', title: 'Permanent Frontier & Oregon Trail', kt: 'KT 1.2', leftCue: '1834 Trade & Intercourse Act', rightCue: 'Whitmans Cross South Pass', teacherLeft: 'US Congress set a Permanent Indian Frontier along the 95th meridian promising Plains land west of Missouri permanently to Indigenous nations.', teacherRight: 'In 1836 Marcus and Narcissa Whitman proved wheeled wagons could cross the Rockies via South Pass, opening the 2,000-mile Oregon Trail.' },
        { boxNum: 3, date: '1837–1845', title: 'Eastern Crash & Manifest Destiny', kt: 'KT 1.2', leftCue: '1837 Bank Panic & Pre-emption', rightCue: '1843 Great Migration', teacherLeft: '1837 eastern unemployment and the 1841 Pre-emption Bill (160 cheap Oregon acres) pushed thousands of farming families westward.', teacherRight: 'John O’Sullivan coined "Manifest Destiny" in 1845, claiming God willed white Americans to populate and civilise the entire continent.' },
        { boxNum: 4, date: '1846–1847', title: 'Donner Party vs Mormon Trek', kt: 'KT 1.2', leftCue: 'Hastings Cutoff Disaster', rightCue: 'Brigham Young & Salt Lake', teacherLeft: 'Leaving late onto Lansford Hastings’s untested shortcut trapped the Donner Party in Sierra Nevada snows, killing nearly half.', teacherRight: 'Brigham Young drilled disciplined companies at Winter Quarters and used Church water/land sharing and irrigation to settle Salt Lake Valley.' },
      ],
      rightBoxes: [
        { boxNum: 5, date: '1848–1849', title: 'California Gold Rush Surge', kt: 'KT 1.2', leftCue: 'Sutter’s Mill Discovery', rightCue: '100,000+ Forty-Niners', teacherLeft: 'James Marshall’s Jan 1848 gold strike drew over 100,000 Forty-Niners from eastern states, Mexico, Europe, and China in 1849.', teacherRight: 'Accelerated California statehood (1850) while heavy wagon traffic stripped Plains river timber, grass, and buffalo pastures.' },
        { boxNum: 6, date: '1849–1856', title: 'Boomtowns & Vigilance Committees', kt: 'KT 1.3', leftCue: 'Claim-Jumping & Few Marshals', rightCue: 'San Francisco Vigilantes (1851)', teacherLeft: 'Overcrowded camps suffered claim-jumping, saloon shootings, and racist Foreign Miners’ Taxes while official US Marshals were scarce.', teacherRight: 'Citizens formed miners’ courts and San Francisco Vigilance Committees (1851, 1856), hanging suspects by lynch law without jury due process.' },
        { boxNum: 7, date: 'FEB 1851', title: 'Indian Appropriations Act', kt: 'KT 1.3', leftCue: 'Federal Reservation Funds', rightCue: 'Concentrate & Assimilate', teacherLeft: 'Congress voted federal money to move Indigenous peoples onto fixed, bounded reservations (initially in Indian Territory / Oklahoma).', teacherRight: 'Aimed to clear white settler corridors, restrict nomadic hunting grounds, and pressure Indigenous families into Euro-American farming.' },
        { boxNum: 8, date: 'SEPT 1851', title: 'First Fort Laramie Treaty', kt: 'KT 1.3', leftCue: 'Safe Trails & Fixed Borders', rightCue: 'Senate Cuts Annuities to 10 Yrs', teacherLeft: 'Plains nations promised safe trail/fort passage in return for mapped tribal territories and $50,000 annual goods annuities for 50 years.', teacherRight: 'English translation gaps, invented "head chiefs", white trespass, and the Senate cutting annuities to 10 years quickly undermined peace.' },
      ],
    },
    workout: {
      kicker: 'Key Topic 1 Consolidation • Chronology & Causation',
      titleLeft: 'Sequencing Early Migration, Lawlessness & The 1851 Treaties (1834–1851)',
      specColLabel: 'Key Topic 1 Specification Event (1834–51)',
      chronologyItems: [
        { letter: 'A', event: 'Ten thousand Plains people sign the First Fort Laramie Treaty mapping tribal territories', year: 'Sept 1851', order: 8 },
        { letter: 'B', event: 'Trade and Intercourse Act establishes the Permanent Indian Frontier west of Missouri', year: 'June 1834', order: 1 },
        { letter: 'C', event: 'Over 100,000 Forty-Niners flood west during the peak of the California Gold Rush', year: '1849', order: 5 },
        { letter: 'D', event: 'Brigham Young’s advance Pioneer Band reaches the Great Salt Lake Valley', year: 'July 1847', order: 4 },
        { letter: 'E', event: 'Congress passes the Indian Appropriations Act funding bounded reservations', year: 'Feb 1851', order: 6 },
        { letter: 'F', event: 'Marcus and Narcissa Whitman prove wheeled wagons can cross South Pass to Oregon', year: '1836', order: 2 },
        { letter: 'G', event: 'San Francisco businessmen form the first Committee of Vigilance against the Sydney Ducks', year: 'June 1851', order: 7 },
        { letter: 'H', event: 'Journalist John O’Sullivan coins the phrase "Manifest Destiny" to justify expansion', year: '1845', order: 3 },
      ],
      causeConsequenceRows: [
        { cause: '1. Eastern bank failures and unemployment in the 1837 financial crash', prompt: 'Explain how this combined with federal laws to encourage Oregon Trail migration:', answer: 'Bankrupt farmers and jobless workers sought a fresh start; combined with the 1841 Pre-emption Bill promising cheap 160-acre plots, thousands joined the 1843 Great Migration.' },
        { cause: '2. Donner Party leaves Fort Bridger late onto the untested Hastings Cutoff (1846)', prompt: 'Explain the consequence in the Sierra Nevada compared with Brigham Young’s 1847 trek:', answer: 'Lost weeks hacking trails trapped the Donner Party in October snowdrifts where nearly half died, whereas Young’s disciplined companies and advance planning reached Salt Lake safely.' },
        { cause: '3. Sudden influx of 100,000+ prospectors into remote California gold camps (1849–51)', prompt: 'Explain why official law failed and how communities responded:', answer: 'Vast distances and tiny numbers of US Marshals left claim-jumping unchecked, prompting miners’ courts and Vigilance Committees that enforced rough lynch law without fair trials.' },
        { cause: '4. Mass white wagon traffic scatters buffalo herds along the Platte Valley (1840s)', prompt: 'Explain what US commissioners sought to achieve in the 1851 Fort Laramie Treaty:', answer: 'Washington negotiated safe passage for trails and forts while mapping fixed tribal boundaries so inter-tribal raids end and nations could be held accountable for settler clashes.' },
      ],
      titleRight: 'High-Tariff Consequence Drills (KT1 Exam Readiness)',
      drill1: {
        question: 'Explain one consequence of the belief in Manifest Destiny in the 1840s. [4 marks]',
        wagoll: 'One consequence of the belief in Manifest Destiny—coined by John O’Sullivan in 1845—was that tens of thousands of white pioneers felt morally and religiously justified in migrating across Indigenous lands to settle Oregon and California. Convinced Providence ordained American rule from coast to coast, settlers and politicians dismissed Plains nations’ unploughed hunting grounds as "unused" wilderness and dismantled the 1834 Permanent Indian Frontier.',
      },
      drill2: {
        question: 'Explain one consequence of the Donner Party disaster (1846–47). [4 marks]',
        wagoll: 'One consequence of the Donner Party’s entrapment in Sierra Nevada snows during the winter of 1846–47—in which nearly half of the 87 travellers died and survivors resorted to cannibalism—was a sharp warning to future migrants against untested shortcuts like the Hastings Cutoff. Subsequent wagon trains stuck strictly to established guidebooks, elected experienced trail captains, and timed departures in April–May to clear western mountains before autumn blizzards.',
      },
    },
    miniMock: {
      title: 'Key Topic 1 Assessment: Early Settlement of the West, c1835–c1862',
      q1: {
        stem: 'Explain two consequences of the First Fort Laramie Treaty (1851). [8 marks]',
        wagoll1: 'One consequence of the First Fort Laramie Treaty (September 1851) was an expansion of white overland migration and US military presence across the Great Plains. Because signatory chiefs guaranteed safe passage along the Oregon Trail and permitted the government to build roads and army posts, settler traffic surged westward while new forts brought soldiers directly onto Plains hunting grounds.',
        wagoll2: 'A second consequence was that mapping fixed territorial boundaries for each Plains nation laid the legal foundation for future reservation confinement and broken promises. Written solely in English with appointed "head chiefs" who could not control independent warrior societies—and undermined when the US Senate cut $50,000 annuities from 50 years to 10—the treaty bred mutual accusations of bad faith and 1850s conflict.',
      },
      extended: {
        type: 'narrative_8',
        questionNum: '2',
        tariff: 'Question 2 &bull; Analytical Narrative Account [8 Marks]',
        stem: 'Write a narrative account analysing the key events of the Mormon migration in the years 1846–47. [8 marks]',
        stimulus: ['Winter Quarters (1846–47)', 'the Great Salt Lake'],
        wagoll: 'Following fierce anti-Mormon hostility over rapid community growth, bloc voting, and polygamy that culminated in Joseph Smith’s murder in Illinois in June 1844, new leader Brigham Young decided in 1846 to lead 16,000 Latter-day Saints west beyond US jurisdiction. Forced out of Nauvoo in freezing February weather before spring grass grew, Young halted the exhausted exodus along the Missouri River at Winter Quarters (1846–47), where hundreds died of scurvy and fever while Young drilled families into disciplined companies of hundreds, fifties, and tens.\n\nThis thorough preparation enabled a highly organised crossing in spring 1847. In April 1847 Young led a 148-strong advance Pioneer Band equipped with blacksmiths, surveyors, and boat-builders west along the north bank of the Platte River—mapping waterholes, building ferries, and planting crops so following wagon trains could cross safely to the Great Salt Lake Valley by July 1847.\n\nOnce inside the arid Salt Lake basin (ceded by Mexico to the USA in 1848), Young’s religious authority turned survival into permanent settlement. Abolishing private water speculation, the Church dug communal mountain irrigation ditches, allocated farm plots according to family size, and established the Perpetual Emigrating Fund (1849) to finance thousands of European converts into a thriving Utah Territory.',
      },
    },
  },

  KT2: {
    id: 'KT2',
    keyTopicNum: 2,
    totalPages: 16,
    dateRange: 'c1862–c1876',
    title: 'Development of the Plains, c1862–c1876',
    subtitle: 'Railroads, Homesteading, Cattle Ranching, Cow-Town Law & Order & Plains Wars (1862–68)',
    runningFooterLeft: 'Pearson Edexcel GCSE History (1HI0/P3) • The American West, c1835–c1895',
    runningFooterRight: 'Key Topic 2: Development of the Plains, c1862–c1876',
    lessonIndices: [4, 5, 6, 7],
    cover: {
      imgRel: '/images/american_west/l08_banner_fort_laramie_1868.jpg',
      mime: 'image/jpeg',
      cmeHeroHeightMm: 60,
      alt: 'Alexander Gardner photograph of US Peace Commissioners and Lakota leaders seated inside a canvas council tent during the Second Fort Laramie Treaty negotiations, May 1868',
      photographer: 'Alexander Gardner',
      date: 'May 1868',
      repository: 'Smithsonian Institution / National Anthropological Archives (Public Domain)',
      title: 'US Peace Commissioners & Lakota Leaders at Fort Laramie, May 1868',
      caption: 'After Red Cloud’s two-year war paralysed the Bozeman Trail, US generals including William T. Sherman sat inside this canvas tent at Fort Laramie in 1868 and agreed to abandon three army forts and recognise the Great Sioux Reservation.',
      clues: [
        'US Peace Commissioners and Lakota spokesmen seated face-to-face inside a military council tent.',
        'Interpreters bridging English treaty clauses and Lakota oral diplomacy.',
        'Marked the rare moment an Indigenous coalition forced the US Army to close forts—until 1874 Black Hills gold broke the pact.',
      ],
      hingeQuestion: 'Why did the 1868 Second Fort Laramie Treaty appear to be a major triumph for Red Cloud yet contain hidden seeds of future conflict?',
      hubUrl: `${HUB_BASE}/?view=lessons&unit=american_west&lesson=lesson_8`,
    },
    centrefold: {
      subtitle: 'KEY TOPIC 2 MASTER TIMELINE (c1862–c1876)',
      titleLeft: '1862 Acts, Early Plains Wars & Cattle Trails (1862–67)',
      titleRight: '1868 Treaty, Transcontinental Rail & Farm Tech (1868–75)',
      qrUrl: `${HUB_BASE}/?view=lessons&unit=american_west`,
      leftBoxes: [
        { boxNum: 1, date: 'MAY & JUL 1862', title: 'Homestead & Railroad Acts', kt: 'KT 2.1', leftCue: '160 Acres for $10 Fee', rightCue: '45m Acres Rail Land Grants', teacherLeft: 'Homestead Act granted 160-acre family plots (including single women and freedpeople) after 5 years’ farming.', teacherRight: 'Pacific Railroad Act gave federal loans and checkerboard land grants to Union Pacific and Central Pacific railroads.' },
        { boxNum: 2, date: 'AUG 1862 & NOV 1864', title: 'Little Crow & Sand Creek', kt: 'KT 2.3', leftCue: 'Minnesota Dakota Starvation', rightCue: 'Chivington Attacks Black Kettle', teacherLeft: 'Late annuities and starving families sparked Little Crow’s War (1862), ending in 38 hangings and expulsion to Crow Creek.', teacherRight: 'In Nov 1864 Colonel Chivington’s militia slaughtered 150+ peaceful Cheyenne under US and truce flags at Sand Creek.' },
        { boxNum: 3, date: '1866–1867', title: 'Goodnight, Iliff & Abilene', kt: 'KT 2.2', leftCue: 'Goodnight-Loving & Open Range', rightCue: 'McCoy’s Abilene Railhead', teacherLeft: 'Goodnight & Loving blazed western trails to Fort Sumner (1866) while John Iliff pioneered Colorado open-range ranching.', teacherRight: 'Joseph McCoy built Kansas Pacific stockyards at Abilene (1867) beyond Texas-fever lines, shipping 35,000 steers in year one.' },
        { boxNum: 4, date: '1866–APR 1868', title: 'Red Cloud’s War & 1868 Treaty', kt: 'KT 2.3', leftCue: 'Bozeman Forts & Fetterman', rightCue: 'Great Sioux Reservation', teacherLeft: 'Red Cloud, Crazy Horse, and Sitting Bull besieged illegal Bozeman Trail forts, wiping out 81 soldiers in Dec 1866.', teacherRight: 'Second Fort Laramie Treaty (1868) closed three Bozeman forts and guaranteed sacred Pahá Sápa exclusively to the Sioux.' },
      ],
      rightBoxes: [
        { boxNum: 5, date: '10 MAY 1869', title: 'Promontory Summit Rail Link', kt: 'KT 2.1', leftCue: 'Irish & 12,000 Chinese Crews', rightCue: '1-Week Travel & Land Bureaus', teacherLeft: 'Union Pacific and Central Pacific met in Utah after Chinese crews blasted Sierra tunnels.', teacherRight: 'Railroad land bureaus recruited US and European farmers, shipped machinery west, and split Plains buffalo herds.' },
        { boxNum: 6, date: '1870–1872', title: 'Cow-Town Law in Abilene', kt: 'KT 2.1', leftCue: 'Gun Bans, Smith & Hickok', rightCue: '1872 Texas Cattle Ban', teacherLeft: 'To curb rowdy cowboys, Abilene passed gun bans and hired Thomas Smith (killed 1870) and Wild Bill Hickok (sacked 1871).', teacherRight: 'Settled townsfolk banned Texas drives from Abilene in 1872, shifting Long Drives west to Wichita and Dodge City.' },
        { boxNum: 7, date: '1873–1874', title: 'Timber Culture & Barbed Wire', kt: 'KT 2.1', leftCue: '160 Extra Acres for 40a Trees', rightCue: 'Wind Pumps & Glidden Wire', teacherLeft: '1873 Timber Culture Act granted 160 extra acres to homesteaders planting 40 acres of windbreak trees.', teacherRight: 'Halladay self-regulating wind pumps and Glidden’s 1874 barbed wire solved Plains water and crop-fencing shortages.' },
        { boxNum: 8, date: '1874–1875', title: 'Black Hills Gold & Range Clash', kt: 'KT 2.3', leftCue: 'Custer’s Pahá Sápa Expedition', rightCue: 'Ranchers vs Homesteaders', teacherLeft: 'Custer’s 1874 army survey confirmed gold in sacred Pahá Sápa, triggering thousands of miners to break the 1868 Treaty.', teacherRight: 'Meanwhile, open-range cattle barons clashed bitterly with barbed-wire homesteaders over scarce Plains waterholes.' },
      ],
    },
    workout: {
      kicker: 'Key Topic 2 Consolidation • Chronology & Causation',
      titleLeft: 'Sequencing Railroads, Cattle Boom & Plains Wars (1862–1874)',
      specColLabel: 'Key Topic 2 Specification Event (1862–74)',
      chronologyItems: [
        { letter: 'A', event: 'Joseph Glidden patents mass-produced barbed wire to fence treeless Plains farms', year: 'Nov 1874', order: 8 },
        { letter: 'B', event: 'President Lincoln signs the Homestead Act offering 160-acre family plots for $10', year: 'May 1862', order: 1 },
        { letter: 'C', event: 'Union Pacific and Central Pacific join rails at Promontory Summit, Utah', year: 'May 1869', order: 6 },
        { letter: 'D', event: 'Colonel Chivington’s Colorado Volunteers attack Black Kettle’s camp at Sand Creek', year: 'Nov 1864', order: 3 },
        { letter: 'E', event: 'US signs the Second Fort Laramie Treaty abandoning forts on the Bozeman Trail', year: 'Apr 1868', order: 5 },
        { letter: 'F', event: 'Starving Santee Dakota warriors launch Little Crow’s War in Minnesota', year: 'Aug 1862', order: 2 },
        { letter: 'G', event: 'Congress passes the Timber Culture Act granting 160 acres for planting 40a of trees', year: 'Mar 1873', order: 7 },
        { letter: 'H', event: 'Joseph McCoy opens stockyards at Abilene, Kansas on the Chisholm Trail', year: 'Sept 1867', order: 4 },
      ],
      causeConsequenceRows: [
        { cause: '1. Missouri farmers blockade Texas Longhorn drives at Sedalia (1865–66)', prompt: 'Explain why farmers blocked the herds and how McCoy and Goodnight responded:', answer: 'Longhorns carried ticks spreading fatal Texas fever to northern cattle; Goodnight trailed west to New Mexico (1866) while McCoy built Abilene stockyards west of quarantine lines (1867).' },
        { cause: '2. US Army builds forts along John Bozeman’s gold-rush trail without Lakota consent (1866)', prompt: 'Explain how Red Cloud responded and what the 1868 Treaty decided:', answer: 'Red Cloud, Crazy Horse, and Sitting Bull wiped out Fetterman’s 81 troops and besieged the forts, forcing the US to burn them and create the Great Sioux Reservation in 1868.' },
        { cause: '3. Completion of the First Transcontinental Railroad at Promontory (May 1869)', prompt: 'Explain one positive impact for homesteaders and one negative impact for Plains nations:', answer: 'Homesteaders gained fast migration, factory wind pumps, and eastern grain markets, whereas tracks and hide hunters bisected Plains buffalo migration routes.' },
        { cause: '4. Joseph Glidden patents cheap twisted barbed wire (1874)', prompt: 'Explain how barbed wire worsened relations between cattle ranchers and homesteaders:', answer: 'Homesteaders fenced off crops and waterholes against trampling steers, prompting open-range cattle barons to accuse "nesters" of blocking public grass and cut fences.' },
      ],
      titleRight: 'High-Tariff Consequence Drills (KT2 Exam Readiness)',
      drill1: {
        question: 'Explain one consequence of the Timber Culture Act (1873). [4 marks]',
        wagoll: 'One consequence of the Timber Culture Act (1873) was that existing homesteaders could double their farms from 160 to 320 acres free of charge if they planted trees across 40 acres. Although dry prairie winds killed many saplings before requirements were eased in 1878, larger 320-acre holdings made semi-arid grain farming far more viable while enabling land speculators to snap up extra public plots.',
      },
      drill2: {
        question: 'Explain one consequence of Little Crow’s War (1862). [4 marks]',
        wagoll: 'One consequence of Little Crow’s War in Minnesota between August and December 1862—sparked by withheld annuities and agency starvation—was harsh federal retribution and forced mass expulsion of the Santee Dakota. After military trials, 38 Dakota men were hanged at Mankato in the largest mass execution in US history, and Congress cancelled Dakota treaties, expelling surviving families onto the barren Crow Creek reservation.',
      },
    },
    miniMock: {
      title: 'Key Topic 2 Assessment: Development of the Plains, c1862–c1876',
      q1: {
        stem: 'Explain two consequences of the Homestead Act (1862). [8 marks]',
        wagoll1: 'One consequence of the May 1862 Homestead Act was a major surge in diverse family settlement across the Great Plains, particularly in Nebraska and Kansas after the Civil War ended. By offering 160 acres of public land for a $10 filing fee to any citizen or intended citizen—including single women, European immigrants, and formerly enslaved African Americans from 1866—over 600,000 claims were filed, turning former open grassland into fenced farm counties.',
        wagoll2: 'A second consequence was widespread land speculation and high early failure rates on arid plots. Because 160 acres was too dry without expensive wind pumps and fencing, roughly 60% of early claimants failed to "prove up" five years’ residence, while wealthy speculators and cattle barons used dummy claimants and the $1.25-per-acre cash buyout clause to amass huge estates alongside railroad grant lands.',
      },
      extended: {
        type: 'narrative_8',
        questionNum: '2',
        tariff: 'Question 2 &bull; Analytical Narrative Account [8 Marks]',
        stem: 'Write a narrative account analysing the key events of Red Cloud’s War in the years 1866–68. [8 marks]',
        stimulus: ['the Bozeman Trail', 'the Second Fort Laramie Treaty (1868)'],
        wagoll: 'Conflict erupted after the 1862–63 Montana gold rush prompted John Bozeman to blaze the Bozeman Trail straight across Powder River hunting grounds guaranteed to the Lakota Sioux under the 1851 Fort Laramie Treaty. When thousands of white prospectors scattered buffalo herds and the US Army began building Forts Reno, Phil Kearny, and C.F. Smith in summer 1866 while pretending to negotiate, Oglala leader Red Cloud walked out of talks and united Lakota, Cheyenne, and Arapaho warriors.\n\nInstead of attacking fortified walls head-on, Red Cloud and young war leader Crazy Horse waged a disciplined two-year guerrilla siege along the trail. On 21 December 1866 Crazy Horse lured reckless Captain William Fetterman and 80 soldiers into an ambush ("Fetterman’s Trap"), wiping out the entire detachment and trapping terrified US garrisons inside snowbound forts throughout 1867.\n\nUnable to defeat Red Cloud militarily while building the Union Pacific Railroad further south, Washington sued for peace in the Second Fort Laramie Treaty (April–November 1868). The US Army abandoned and burned its three Bozeman Trail forts and guaranteed the Great Sioux Reservation (including sacred Pahá Sápa) exclusively to the Sioux—though leaders like Sitting Bull and Crazy Horse refused to sign, distrusting reservation clauses.',
      },
    },
  },

  KT3: {
    id: 'KT3',
    keyTopicNum: 3,
    totalPages: 16,
    dateRange: 'c1876–c1895',
    title: 'Later Developments in the West, c1876–c1895',
    subtitle: 'End of Open Range, Exodusters, Range Wars, Little Bighorn, Wounded Knee, Buffalo & Dawes Act',
    runningFooterLeft: 'Pearson Edexcel GCSE History (1HI0/P3) • The American West, c1835–c1895',
    runningFooterRight: 'Key Topic 3: Later Developments in the West, c1876–c1895',
    lessonIndices: [8, 9, 10, 11],
    cover: {
      imgRel: '/images/american_west/l09_p3_exodusters_nicodemus_homestead.jpg',
      mime: 'image/jpeg',
      cmeHeroHeightMm: 60,
      alt: 'Solomon D. Butcher archival photograph of formerly enslaved African American Exoduster homesteaders standing with horses and wagon outside their Plains sod house, c. 1880s',
      photographer: 'Solomon D. Butcher',
      date: 'c. 1880s',
      repository: 'Library of Congress, Prints & Photographs Division (Public Domain)',
      title: 'Black Homesteading Pioneers Outside Their Plains Sod House',
      caption: 'Fleeing Southern sharecropping debt and Ku Klux Klan terror after 1877, over 40,000 African American "Exodusters" migrated to Kansas in 1879 and built self-governing farming communities across the central Plains.',
      clues: [
        'Hand-cut prairie sod bricks forming walls where timber was scarce and costly.',
        'Multi-generational Black farming family with team horses and plough gear proving up a 160-acre Homestead claim.',
        'Disproves white-only frontier myths while highlighting tough dry-farming realities.',
      ],
      hingeQuestion: 'How did the 1879 Exoduster movement transform Plains settlement while exposing persistent racial and economic barriers in the West?',
      hubUrl: `${HUB_BASE}/?view=lessons&unit=american_west&lesson=lesson_9`,
    },
    centrefold: {
      subtitle: 'KEY TOPIC 3 MASTER TIMELINE (c1876–c1895)',
      titleLeft: 'Little Bighorn, Exodusters, OK Corral & Buffalo (1876–83)',
      titleRight: 'End of Open Range, Dawes Act, Wounded Knee & Closure (1886–93)',
      qrUrl: `${HUB_BASE}/?view=lessons&unit=american_west`,
      leftBoxes: [
        { boxNum: 1, date: 'JUN 1876–1877', title: 'Little Bighorn & Black Hills', kt: 'KT 3.2', leftCue: 'Greasy Grass Defeats Custer', rightCue: 'Winter Campaigns Seize Pahá Sápa', teacherLeft: 'On 25 June 1876 Sitting Bull and Crazy Horse wiped out Custer and ~260 troopers of the split 7th Cavalry.', teacherRight: 'Centennial fury unleashed ruthless winter army campaigns and the 1877 Manypenny Act seizing the sacred Black Hills.' },
        { boxNum: 2, date: '1879', title: 'Kansas Exoduster Movement', kt: 'KT 3.1', leftCue: 'Pap Singleton & Nicodemus', rightCue: '40,000 Flee Southern Racism', teacherLeft: 'Inspired by Benjamin "Pap" Singleton and Nicodemus (1877), 40,000 African Americans migrated north to Kansas in 1879.', teacherRight: 'Faced dry upland plots and white hostility, aided by Governor St John’s Freedmen’s Relief Association.' },
        { boxNum: 3, date: 'JUL & OCT 1881', title: 'Billy the Kid & OK Corral', kt: 'KT 3.2', leftCue: 'Pat Garrett Ends Lincoln Outlaw', rightCue: 'Tombstone Shootout & Vendetta', teacherLeft: 'Born out of the corrupt 1878 Lincoln County War, Billy the Kid was shot by Sheriff Pat Garrett in July 1881.', teacherRight: 'In Tombstone (26 Oct 1881), the Earps and Doc Holliday killed three Cowboys near the OK Corral, sparking Wyatt’s 1882 Vendetta Ride.' },
        { boxNum: 4, date: '1875 & 1883', title: 'Extermination of the Buffalo', kt: 'KT 3.3', leftCue: '1871 Tanning & Sharps Rifles', rightCue: 'Northern Herd Gone by 1883', teacherLeft: 'Factory leather belts ($1–$3 hides), railroads, and Army backing drove mass slaughter of southern (1875) and northern (1883) herds.', teacherRight: 'Destroyed nomadic food, tipis, and Sun Dance ceremonies, starving every remaining band onto policed reservations.' },
      ],
      rightBoxes: [
        { boxNum: 5, date: '1886–1887', title: 'Great Die-Up Ends Open Range', kt: 'KT 3.1', leftCue: 'Overstocking + -55°C Blizzards', rightCue: 'Smaller Fenced Hereford Ranches', teacherLeft: 'After early-1880s overgrazing and 1886 drought, arctic blizzards killed millions of cattle against wire fences.', teacherRight: 'Bankrupted open-range barons; ranches fenced pastures, pumped water, and grew winter hay for pedigree stock.' },
        { boxNum: 6, date: 'FEB 1887', title: 'The Dawes Allotment Act', kt: 'KT 3.3', leftCue: '160-Acre Individual Plots', rightCue: 'Half of Reservation Land Lost', teacherLeft: 'Divided communal tribal reservations into 160-acre family allotments to force individual Euro-American farming and assimilation.', teacherRight: 'Unassigned "surplus" reservation land was sold to white settlers and railroads, costing nations over half their 1887 estate.' },
        { boxNum: 7, date: 'DEC 1890', title: 'Ghost Dance & Wounded Knee', kt: 'KT 3.2', leftCue: 'Wovoka Revival & Sitting Bull Killed', rightCue: '250+ Massacred at Čhaŋkpé Ópi', teacherLeft: 'Ration cuts and 1889 land losses spread Wovoka’s peaceful Ghost Dance; Indian Police killed Sitting Bull on 15 Dec 1890.', teacherRight: 'On 29 Dec 1890 the 7th Cavalry surrounded Spotted Elk’s band and killed 250+ men, women, and children, ending Plains resistance.' },
        { boxNum: 8, date: '1892 & SEPT 1893', title: 'Johnson County & Oklahoma Run', kt: 'KT 3.1/2', leftCue: 'KC Ranch & TA Ranch Siege (1892)', rightCue: '100,000 Race into Cherokee Strip', teacherLeft: 'WSGA cattle barons hired 22 Texas gunmen, delayed at KC Ranch by Nate Champion and besieged by 300 locals at TA Ranch.', teacherRight: 'Following the 1890 Census frontier closure, 100,000 settlers raced in the Sept 1893 Oklahoma Land Rush.' },
      ],
    },
    workout: {
      kicker: 'Key Topic 3 Consolidation • Chronology & Causation',
      titleLeft: 'Sequencing Conquest, Range Wars & Closure of the Frontier (1876–1893)',
      specColLabel: 'Key Topic 3 Specification Event (1876–93)',
      chronologyItems: [
        { letter: 'A', event: '100,000 settlers race on horseback and wagons in the Cherokee Outlet Oklahoma Land Rush', year: 'Sept 1893', order: 8 },
        { letter: 'B', event: 'Sitting Bull and Crazy Horse defeat Lt Col Custer at the Battle of the Little Bighorn', year: 'June 1876', order: 1 },
        { letter: 'C', event: 'White hide hunters destroy the last wild northern Plains buffalo herd', year: '1883', order: 4 },
        { letter: 'D', event: 'Congress passes the Dawes General Allotment Act dividing tribal reservations into 160a plots', year: 'Feb 1887', order: 5 },
        { letter: 'E', event: 'The Earps and Doc Holliday clash with the Clantons and McLaurys near the OK Corral', year: 'Oct 1881', order: 3 },
        { letter: 'F', event: '7th Cavalry troops massacre over 250 Lakota followers of Spotted Elk at Wounded Knee', year: 'Dec 1890', order: 6 },
        { letter: 'G', event: 'Over 40,000 formerly enslaved Exodusters migrate from the Deep South to Kansas', year: '1879', order: 2 },
        { letter: 'H', event: 'Wyoming Stock Growers Association gunmen invade Johnson County and attack KC Ranch', year: 'Apr 1892', order: 7 },
      ],
      causeConsequenceRows: [
        { cause: '1. Lt Col Custer’s 7th Cavalry detachment is wiped out at Little Bighorn (June 1876)', prompt: 'Explain how the US government and Army responded over the following twelve months:', answer: 'Outraged during the 1876 Centennial, Congress funded 2,500 extra troops and forts; winter army campaigns forced surrenders and the 1877 Manypenny Act seized the Black Hills.' },
        { cause: '2. Overstocking, falling beef prices, and the arctic winter of 1886–87 ("Great Die-Up")', prompt: 'Explain how ranching and the cowboy’s job changed after 1887:', answer: 'Open-range ranching ended; smaller fenced ranches bred pedigree Herefords fed on winter hay while cowboys mended barbed wire, harvested hay, and rode boundary lines.' },
        { cause: '3. Passage of the Dawes General Allotment Act (February 1887)', prompt: 'Explain the consequence for communal Indigenous landholding and tribal reservations:', answer: 'Communal ownership was abolished for dry 160-acre individual plots; millions of "surplus" acres were sold to white settlers, costing Indigenous nations over half their 1887 land.' },
        { cause: '4. Nate Champion holds off 50 WSGA Invaders all day at KC Ranch (9 April 1892)', prompt: 'Explain why this ruined the cattle barons’ plan in the Johnson County War:', answer: 'Champion’s stand gave passing riders time to alert Sheriff Red Angus in Buffalo, who raised 300 armed citizens to trap the Invaders at TA Ranch until US Cavalry rescued them.' },
      ],
      titleRight: 'High-Tariff Consequence Drills (KT3 Exam Readiness)',
      drill1: {
        question: 'Explain one consequence of the Dawes Act (1887). [4 marks]',
        wagoll: 'One consequence of the Dawes General Allotment Act (February 1887) was catastrophic land loss and poverty for Indigenous peoples of the Plains. By breaking communal tribal reservations into individual 160-acre family plots unsuited to dry farming—and declaring all remaining reservation territory "surplus" open for white purchase—Indigenous nations lost over half of their 138 million acres within thirteen years.',
      },
      drill2: {
        question: 'Explain one consequence of the Oklahoma Land Rush of 1893. [4 marks]',
        wagoll: 'One consequence of the Cherokee Outlet Oklahoma Land Rush on 16 September 1893—the largest single land run in US history—was the overnight transfer of over six million acres of former Indigenous territory into white farms and boomtowns. As 100,000 settlers raced for 42,000 plots, towns like Enid and Perry sprang up in a single afternoon, confirming the permanent closure of the "Indian Frontier".',
      },
    },
    miniMock: {
      title: 'Key Topic 3 Assessment: Later Developments in the West, c1876–c1895',
      q1: {
        stem: 'Explain two consequences of the winter of 1886–87 for the cattle industry. [8 marks]',
        wagoll1: 'One consequence of the catastrophic winter of 1886–87 ("the Great Die-Up")—in which -55°C blizzards followed summer drought on overstocked pastures—was widespread bankruptcy that ended open-range ranching. With millions of starving steers freezing to death piled against barbed-wire drift fences, eastern and British investors pulled their money out and giant speculative cattle companies collapsed.',
        wagoll2: 'A second consequence was a permanent shift to smaller, fenced ranches raising higher-quality pedigree cattle alongside transformed cowboy work. Surviving ranchers fenced pastures with barbed wire, installed wind pumps, and grew winter hay for hardier Hereford stock, turning former trail cowboys into waged ranch hands who mended fences, harvested fodder, and patrolled boundaries.',
      },
      extended: {
        type: 'narrative_8',
        questionNum: '2',
        tariff: 'Question 2 &bull; Analytical Narrative Account [8 Marks]',
        stem: 'Write a narrative account analysing the key events of the Johnson County War in 1892. [8 marks]',
        stimulus: ['the Wyoming Stock Growers Association (WSGA)', 'the siege at the TA Ranch (April 1892)'],
        wagoll: 'Following severe financial losses in the 1886–87 winter, wealthy cattle barons in the Wyoming Stock Growers Association (WSGA) blamed small homesteaders and ranchers in Johnson County for cattle rustling. After the 1889 lynching of homesteaders Ella Watson and Jim Averell failed to intimidate settlers—who instead formed a rival association and scheduled their own spring 1892 round-up—WSGA leaders secretly hired 22 Texas gunmen ($5 a day plus $50 per kill) with a 70-name death list and a private Union Pacific train.\n\nCutting telegraph wires north of Casper in April 1892, the 50-strong WSGA "Invaders" marched toward Buffalo, but fatally lost the element of surprise at the KC Ranch on 9 April. Besieged inside his cabin, small rancher Nate Champion held off the entire force single-handedly all day before being burned out and shot—allowing passing witnesses to gallop ahead and warn Buffalo.\n\nConsequently, Sheriff Red Angus mobilised nearly 300 armed Johnson County citizens who surrounded the Invaders inside the fortified TA Ranch for three days until Wyoming’s WSGA-backed governor persuaded President Harrison to send US Cavalry from Fort McKinney to rescue them. Although wealthy WSGA lawyers later bankrupted Johnson County’s prosecution so charges were dropped, public outrage permanently broke the cattle barons’ political grip on Wyoming.',
      },
    },
  },
};

// Re-use the exact battle-tested CSS and page layout from render_cme_golden_booklet.cjs
const cmeGoldenSrc = fs.readFileSync(path.join(__dirname, 'components', 'render_cme_golden_booklet.cjs'), 'utf8');
const styleBlockMatch = cmeGoldenSrc.match(/<style>[\s\S]*?<\/style>/);
if (!styleBlockMatch) throw new Error('Could not extract CSS from render_cme_golden_booklet.cjs');
const GOLDEN_STYLE = styleBlockMatch[0];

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

function formatMarksNowrap(text) {
  return String(text || '').replace(/\[(\d+\s*marks?)\]/gi, '<span style="white-space: nowrap;">[$1]</span>');
}

function renderLessonSpread(cfg, leftPageNum, rightPageNum, booklet, totalPages = 16) {
  const lessonUrl = `${HUB_BASE}/?view=lessons&unit=american_west&lesson=${cfg.lessonSlug}`;
  const rx = cfg.extended;
  const isThematic = cfg.spineMode === 'thematic';

  const stagesHtml = cfg.stages
    .map((st) => {
      const pillText = isThematic ? st.theme || st.date || st.dates || '' : st.date || st.dates || '';
      const badgeHtml = pillText
        ? isThematic
          ? `<span style="font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 800; color: #000000; background: #ffffff; border: 1.2px solid #000000; padding: 0.3px 4.5px; border-radius: 2px; text-transform: uppercase; white-space: nowrap; flex-shrink: 0;">${esc(pillText)}</span>`
          : `<span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; color: #000000; white-space: nowrap; flex-shrink: 0;">${esc(pillText)}</span>`
        : '';
      return `
        <div class="spine-stage-block" style="display: flex; flex-direction: column; flex: 1; min-height: 0; border: 1.3px solid #000000; border-radius: 2.5px; overflow: hidden; background: #ffffff;">
          <div class="stage-banner" style="background: #f4f4f5; color: #000000; padding: 2.5px 7px; display: flex; align-items: baseline; gap: 5.5px; border-bottom: 1.2px solid #000000; flex-shrink: 0;">
            <span style="background: #000000; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 900; padding: 0.5px 5px; border-radius: 2px; white-space: nowrap; flex-shrink: 0;">
              Stage ${st.step}
            </span>
            ${badgeHtml}
            ${pillText ? '<span style="font-weight: 900; font-size: 7.3pt; flex-shrink: 0;">&bull;</span>' : ''}
            <span style="font-family: 'Georgia', serif; font-size: 7.8pt; font-weight: 700; color: #000000; line-height: 1.16; white-space: normal; flex: 1; min-width: 0;">
              ${st.questionHeading}
            </span>
          </div>
          ${leftPageNum === 2 && booklet.keyTopicNum === 1 && st.step === 1
            ? `<div style="display: flex; flex-direction: column; flex: 1; min-height: 0; justify-content: flex-start; padding: 0 5px;">
                <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; display: flex; align-items: flex-end; padding-bottom: 1px; font-family: 'Inter', sans-serif; font-size: 6.7pt; font-style: italic; color: #334155;">
                  <strong style="font-style: normal; color: #000000; margin-right: 4px;">[MODELLED STAGE 1 SHORTHAND]:</strong> Bands (20–50 families) &rarr; council consensus + warrior societies = mobile survival
                </div>
                <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; display: flex; align-items: flex-end; padding-bottom: 1px; font-family: 'Inter', sans-serif; font-size: 6.7pt; font-style: italic; color: #334155;">
                  Every buffalo part used (tipi hides, pemmican, sinew) + travois horses &rarr; followed herds across harsh Plains
                </div>
                <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000;"></div>
              </div>`
            : `<div data-auto-lines data-line-height="8.5" style="display: flex; flex-direction: column; flex: 1; min-height: 0; justify-content: flex-start; padding: 0 5px;"></div>`
          }
        </div>`;
    })
    .join('\n');

  const vocabItemsHtml = (cfg.vocabBank || [])
    .slice(0, 10)
    .map(
      (term) => `
        <div style="display: flex; align-items: center; gap: 3.5px; font-family: 'Inter', sans-serif; font-size: 6.15pt; font-weight: 700; color: #000000; line-height: 1.15; white-space: nowrap;">
          <span style="display: inline-block; width: 8.5px; height: 8.5px; border: 1.2px solid #000000; border-radius: 1px; flex-shrink: 0; background: #ffffff;"></span>
          <span>${term}</span>
        </div>`
    )
    .join('\n');

  const methodStripHtml =
    rx.type === 'narrative_8'
      ? `
        <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; border-bottom: 1px solid #000000; background: #f4f4f5;">
          <div style="padding: 2.5px 5px; border-right: 1px solid #000000; font-family: 'Inter', sans-serif; font-size: 6.4pt; line-height: 1.15;">
            <strong style="display: block; text-transform: uppercase;">1. Beginning</strong>
            <span>Opening event / trigger in chronological order</span>
          </div>
          <div style="padding: 2.5px 5px; border-right: 1px solid #000000; font-family: 'Inter', sans-serif; font-size: 6.4pt; line-height: 1.15;">
            <strong style="display: block; text-transform: uppercase;">2. Key Developments</strong>
            <span>How &amp; why this led to the main turning point</span>
          </div>
          <div style="padding: 2.5px 5px; font-family: 'Inter', sans-serif; font-size: 6.4pt; line-height: 1.15;">
            <strong style="display: block; text-transform: uppercase;">3. Outcome</strong>
            <span>Final result &amp; how the sequence ended</span>
          </div>
        </div>
        <div style="padding: 2px 6px; background: #ffffff; font-family: 'Inter', sans-serif; font-size: 6.3pt; color: #000000; line-height: 1.15;">
          <strong>Causal Linkers:</strong> <em>This led directly to... &bull; Consequently... &bull; As a result of this... &bull; This prompted... &bull; Ultimately, this resulted in...</em>
        </div>`
      : `
        <div style="display: grid; grid-template-columns: 1fr 1fr; border-bottom: 1px solid #000000; background: #f4f4f5;">
          <div style="padding: 2.5px 6px; border-right: 1px solid #000000; font-family: 'Inter', sans-serif; font-size: 6.4pt; line-height: 1.15;">
            <strong style="display: block; text-transform: uppercase;">Paragraph 1 &bull; First Way It Was Important</strong>
            <span>Point + specific dates/facts + explain <em>why</em> this mattered for the question focus</span>
          </div>
          <div style="padding: 2.5px 6px; font-family: 'Inter', sans-serif; font-size: 6.4pt; line-height: 1.15;">
            <strong style="display: block; text-transform: uppercase;">Paragraph 2 &bull; Second Way It Was Important</strong>
            <span>Second distinct reason + specific evidence + direct link back to the question stem</span>
          </div>
        </div>
        <div style="padding: 2px 6px; background: #ffffff; font-family: 'Inter', sans-serif; font-size: 6.3pt; color: #000000; line-height: 1.15;">
          <strong>Importance Linkers:</strong> <em>This was important for... because... &bull; Specifically, this meant that... &bull; Furthermore, it transformed... &bull; Without this...</em>
        </div>`;

  const stimulusHtml =
    rx.type === 'narrative_8' && Array.isArray(rx.stimulus) && rx.stimulus.length >= 2
      ? `
        <div style="background: #f4f4f5; border: 1px solid #000000; border-left: 3px solid #000000; padding: 2px 6px; margin-top: 2.5px; font-family: 'Inter', sans-serif; font-size: 6.8pt; line-height: 1.16; color: #000000;">
          <strong>You may use the following in your answer:</strong> &bull; ${rx.stimulus[0]} &bull; ${rx.stimulus[1]}<br>
          <em>You must also use information of your own.</em>
        </div>`
      : '';

  return `
  <div class="page page-container verso-page interior-monochrome" id="page-${leftPageNum}" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 3px; flex-shrink: 0;">
        <div style="flex: 1; min-width: 0;">
          <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 2px; flex-wrap: wrap;">
            <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; letter-spacing: 0.4px; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px;">
              ${cfg.code} &bull; ${isThematic ? `${cfg.stages.length}-STAGE ENQUIRY ROADMAP` : 'Enquiry Notes'}
            </span>
            <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 900; color: #000000; border: 1.2px solid #000000; padding: 0.5px 5.5px; border-radius: 2px; background: #f4f4f5;">
              Textbook ${cfg.textbookPages}
            </span>
          </div>
          <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.2pt; color: #000000; margin: 0 0 1px 0; font-weight: 900; line-height: 1.14;">
            ${cfg.inquiryQuestion}
          </h2>
          <div style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 600; color: #000000; line-height: 1.14;">
            ${cfg.subTitle}
          </div>
        </div>
        ${renderVersoLessonQr({
          unitId: 'american_west',
          lessonId: cfg.lessonSlug,
          hubUrl: lessonUrl,
          label: 'Audio &bull; Quiz',
          sizeMm: 13.5,
        })}
      </div>

      <div class="spine-notes-container" style="display: flex; flex-direction: column; flex: 1; min-height: 0; gap: 3px; margin-bottom: 3px;">
        ${stagesHtml}
      </div>

      <div style="border: 1.3px solid #000000; border-radius: 2.5px; background: #ffffff; overflow: hidden; flex-shrink: 0; margin-bottom: 2px;">
        <div style="background: #000000; color: #ffffff; padding: 1.5px 6px; font-family: 'Inter', sans-serif; font-size: 6.0pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px; display: flex; justify-content: space-between;">
          <span>Key Specification Terms &bull; Tick Each Term Used in Your Stage Notes</span>
          <span>10 Core Terms</span>
        </div>
        <div style="padding: 3px 6px; display: grid; grid-template-columns: repeat(5, 1fr); gap: 2.5px 5px;">
          ${vocabItemsHtml}
        </div>
      </div>

      ${renderClassicFooter(leftPageNum, booklet, totalPages)}
    </div>
  </div>

  <div class="page page-container recto-page interior-monochrome" id="page-${rightPageNum}" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2px solid #000000; padding-bottom: 2px; margin-bottom: 3.5px; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px;">
          ${cfg.code} &bull; Edexcel Paper 2 (Option P3) Exam Practice
        </span>
        <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 800; text-transform: uppercase;">
          12 Marks Total &bull; 17 Minutes
        </span>
      </div>

      <div style="border: 1.3px solid #000000; border-radius: 3px; padding: 3.5px 7px; margin-bottom: 4px; background: #ffffff; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; gap: 8px;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; text-transform: uppercase;">
            Question 1 &bull; Explain One Consequence (5 mins)
          </strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; border: 1.3px solid #000000; padding: 1px 6px; border-radius: 2px; background: #f4f4f5; white-space: nowrap;">
            Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 4
          </span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.8pt; font-weight: 800; color: #000000; line-height: 1.18; margin-bottom: 2px;">
          ${formatMarksNowrap(cfg.q1.question)}
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 6.4pt; color: #000000; margin-bottom: 2px; border-top: 0.8px dashed #000000; padding-top: 1.5px;">
          <strong>Method:</strong> State one clear consequence &rarr; add a specific date, name, or fact &rarr; explain what this directly led to.
        </div>
        <div class="task-line" style="height: 8.5mm; flex: none;"></div>
        <div class="task-line" style="height: 8.5mm; flex: none;"></div>
        <div class="task-line" style="height: 8.5mm; flex: none;"></div>
        <div class="task-line" style="height: 8.5mm; flex: none;"></div>
      </div>

      <div style="border: 1.3px solid #000000; border-radius: 3px; overflow: hidden; margin-bottom: 3px; background: #ffffff; flex-shrink: 0;">
        <div style="padding: 3.5px 7px; border-bottom: 1px solid #000000; background: #ffffff;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; gap: 8px;">
            <strong style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; text-transform: uppercase;">
              ${rx.tariff}
            </strong>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; border: 1.3px solid #000000; padding: 1px 6px; border-radius: 2px; background: #f4f4f5; white-space: nowrap;">
              Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 8
            </span>
          </div>
          <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.9pt; font-weight: 800; color: #000000; line-height: 1.18;">
            ${formatMarksNowrap(rx.stem)}
          </div>
          ${stimulusHtml}
        </div>
        ${methodStripHtml}
      </div>

      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: space-between; margin: 1px 0 3px 0;"></div>

      ${renderClassicFooter(rightPageNum, booklet, totalPages)}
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
            <div style="flex: 1; text-align: right; font-family: 'Inter', sans-serif; font-size: 6.0pt; font-weight: 800; color: #000000; text-transform: uppercase; line-height: 1.15;">
              &#9666; ${b.leftCue}
            </div>
            <div style="background: #000000; color: #ffffff; padding: 4px 9px; border-radius: 20px; font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; text-align: center; white-space: nowrap; display: inline-flex; align-items: center; gap: 5px; box-shadow: 0 0 0 6px #ffffff; border: 1.5px solid #000000; flex-shrink: 0;">
              <span style="background: #ffffff; color: #000000; padding: 1px 5px; border-radius: 10px; font-size: 6.2pt; font-weight: 900;">${b.date}</span>
              <span style="color: #ffffff;">${b.title}</span>
              <span style="font-size: 6.0pt; font-weight: 700; color: #ffffff;">(${b.kt})</span>
            </div>
            <div style="flex: 1; text-align: left; font-family: 'Inter', sans-serif; font-size: 6.0pt; font-weight: 800; color: #000000; text-transform: uppercase; line-height: 1.15;">
              ${b.rightCue} &#9656;
            </div>
          </div>
        </div>`
      )
      .join('\n');

  return `
  <div class="page page-container verso-page interior-monochrome" id="page-${leftPageNum}" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%; position: relative;">
      <div style="border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1.5px 7px; border-radius: 2px;">
            Centrefold Spread &bull; Part 1
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 800; text-transform: uppercase; color: #000000;">
            ${cf.subtitle}
          </span>
        </div>
        <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.6pt; color: #000000; margin: 1px 0 2px 0; font-weight: 900; line-height: 1.15;">
          ${cf.titleLeft}
        </h2>
        <div style="border: 1.2px solid #000000; border-radius: 2.5px; background: #ffffff; padding: 2px 6px; font-family: 'Inter', sans-serif; font-size: 6.85pt; color: #000000; line-height: 1.2;">
          <strong>REVISION MIND-MAP CANVAS (pp. 8–9):</strong> At the end of each lesson, use the app&rsquo;s <em>Consolidate Station</em> to retrieve your keywords and branch out your mind-map across the open page (Causes, Leaders &amp; Key Details to the left &bull; Direct Consequences to the right).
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

  <div class="page page-container recto-page interior-monochrome" id="page-${rightPageNum}" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%; position: relative;">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px; flex-shrink: 0; gap: 8px;">
        <div style="flex: 1; min-width: 0;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
            <span style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1.5px 7px; border-radius: 2px;">
              Centrefold Spread &bull; Part 2
            </span>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 800; text-transform: uppercase; color: #000000;">
              Interactive Hub QR &rarr;
            </span>
          </div>
          <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.6pt; color: #000000; margin: 1px 0 2px 0; font-weight: 900; line-height: 1.15;">
            ${cf.titleRight}
          </h2>
          <div style="border: 1.2px solid #000000; border-radius: 2.5px; background: #ffffff; padding: 2px 6px; font-family: 'Inter', sans-serif; font-size: 6.85pt; color: #000000; line-height: 1.2;">
            <strong>CHECK &amp; REVISE:</strong> Rehearse your chronological chains across both centrefold pages before sitting the closed-book Mini-Mock on Pages 14–15.
          </div>
        </div>
        <div style="display: flex; flex-direction: column; align-items: center; flex-shrink: 0;">
          <div style="width: 12.5mm; height: 12.5mm; border: 1.1px solid #000000; padding: 1px; background: #ffffff;">
            ${timelineQrSvg}
          </div>
          <span style="font-family: 'Inter', sans-serif; font-size: 4.8pt; font-weight: 900; text-transform: uppercase; margin-top: 1px; white-space: nowrap;">Course Hub</span>
        </div>
      </div>
      <div style="position: relative; flex: 1; display: flex; flex-direction: column; justify-content: space-between; min-height: 0; margin: 6px 0 2px 0;">
        <div style="position: absolute; left: 50%; top: 15px; bottom: 15px; width: 2.5px; background: #000000; transform: translateX(-50%); z-index: 1;"></div>
        ${renderNodes(cf.rightBoxes)}
      </div>
      <div style="display: flex; justify-content: flex-end; align-items: center; padding: 0 2px 1px 0; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 6.5pt; font-weight: 800; color: #000000; text-transform: uppercase;">
          Key Topic ${booklet.keyTopicNum} Chronological Spine Complete &#10132;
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
        <td style="width: 9mm; text-align: center; font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; border-right: 1px solid #000000; padding: 3px 2px;">${item.letter}</td>
        <td style="padding: 3px 6px; font-family: 'Georgia', serif; font-size: 7.5pt; line-height: 1.16; border-right: 1px solid #000000;">${item.event}</td>
        <td style="width: 22mm; text-align: center; border-right: 1px solid #000000; padding: 2px 4px;"><div style="border-bottom: 1.2px solid #000000; height: 13px; width: 100%;"></div></td>
        <td style="width: 16mm; text-align: center; padding: 2px 3px;"><span style="display: inline-block; width: 18px; height: 16px; border: 1.3px solid #000000; border-radius: 2px;"></span></td>
      </tr>`
    )
    .join('\n');

  const matrixRowsHtml = wk.causeConsequenceRows
    .map(
      (row) => `
      <div style="border: 1.2px solid #000000; border-radius: 2.5px; padding: 3px 6px; background: #ffffff; flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div style="flex-shrink: 0; margin-bottom: 1px;">
          <div style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 900; color: #000000;">${row.cause}</div>
          <div style="font-family: 'Inter', sans-serif; font-size: 6.3pt; font-style: italic; color: #000000;">${row.prompt}</div>
        </div>
        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: space-evenly;"></div>
      </div>`
    )
    .join('\n');

  return `
  <div class="page page-container verso-page interior-monochrome" id="page-12" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px;">${wk.kicker}</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; border: 1.2px solid #000000; padding: 0.5px 6px; border-radius: 2px; background: #f4f4f5;">Score: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 12</span>
        </div>
        <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.4pt; color: #000000; margin: 0; font-weight: 900; line-height: 1.15;">${wk.titleLeft}</h2>
      </div>
      <div style="border: 1.3px solid #000000; border-radius: 3px; overflow: hidden; margin-bottom: 4px; flex-shrink: 0;">
        <div style="background: #f4f4f5; border-bottom: 1.2px solid #000000; padding: 2.5px 7px; font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 900; display: flex; justify-content: space-between;">
          <span>TASK A &bull; Number Events A–H in Chronological Order (1 = Earliest, 8 = Latest) &amp; Write the Month/Year</span>
          <span>[8 Marks]</span>
        </div>
        <table style="width: 100%; border-collapse: collapse;">
          <thead>
            <tr style="background: #000000; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 6.1pt; text-transform: uppercase;">
              <th style="padding: 2px; border-right: 1px solid #ffffff;">ID</th>
              <th style="padding: 2px 6px; text-align: left; border-right: 1px solid #ffffff;">${wk.specColLabel}</th>
              <th style="padding: 2px; border-right: 1px solid #ffffff;">Month / Year</th>
              <th style="padding: 2px;">Order</th>
            </tr>
          </thead>
          <tbody>${seqRowsHtml}</tbody>
        </table>
      </div>
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; text-transform: uppercase;">TASK B &bull; Cause &rarr; Direct Historical Consequence Chain</span>
        <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 900;">[4 Marks]</span>
      </div>
      <div style="display: flex; flex-direction: column; flex: 1; min-height: 0; gap: 3px; margin-bottom: 2px;">${matrixRowsHtml}</div>
      ${renderClassicFooter(12, booklet, totalPages)}
    </div>
  </div>

  <div class="page page-container recto-page interior-monochrome" id="page-13" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px;">Key Topic ${booklet.keyTopicNum} Exam Workout &bull; Consequence Practice</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 800; text-transform: uppercase;">8 Marks Total &bull; 10 Minutes</span>
        </div>
        <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.4pt; color: #000000; margin: 0; font-weight: 900; line-height: 1.15;">${wk.titleRight}</h2>
      </div>
      <div style="display: flex; flex-direction: column; flex: 1; min-height: 0; gap: 6px; margin-bottom: 3px;">
        ${[wk.drill1, wk.drill2]
          .map(
            (dr, idx) => `
        <div style="flex: 1; min-height: 0; border: 1.3px solid #000000; border-radius: 3px; padding: 5px 8px; display: flex; flex-direction: column; background: #ffffff;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; gap: 8px; flex-shrink: 0;">
            <strong style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; text-transform: uppercase;">Consequence Drill ${idx + 1} (5 mins)</strong>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; border: 1.3px solid #000000; padding: 1px 6px; border-radius: 2px; background: #f4f4f5; white-space: nowrap;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
          </div>
          <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.0pt; font-weight: 800; color: #000000; line-height: 1.2; margin-bottom: 2px; flex-shrink: 0;">${formatMarksNowrap(dr.question)}</div>
          <div style="font-family: 'Inter', sans-serif; font-size: 6.4pt; color: #000000; border-top: 0.8px dashed #000000; padding-top: 2px; margin-bottom: 3px; flex-shrink: 0;">
            <strong>Checklist:</strong> &#9633; Clear consequence stated &nbsp;&bull;&nbsp; &#9633; Specific date/detail included &nbsp;&bull;&nbsp; &#9633; Direct historical outcome explained
          </div>
          <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: space-between;"></div>
        </div>`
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
    Array.isArray(mm.extended.stimulus) && mm.extended.stimulus.length >= 2
      ? `
        <div style="background: #f4f4f5; border: 1px solid #000000; border-left: 3px solid #000000; padding: 3px 7px; margin-top: 3px; font-family: 'Inter', sans-serif; font-size: 7.0pt; line-height: 1.22; color: #000000;">
          <strong>You may use the following in your answer:</strong>
          <div style="margin: 1.5px 0 1.5px 6px;">&bull; ${mm.extended.stimulus[0]}<br>&bull; ${mm.extended.stimulus[1]}</div>
          <em>You must also use information of your own.</em>
        </div>`
      : '';

  return `
  <div class="page page-container verso-page interior-monochrome" id="page-${leftPageNum}" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="border: 1.8px solid #000000; border-radius: 3px; padding: 4px 8px; margin-bottom: 5px; background: #f4f4f5; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1.2px solid #000000; padding-bottom: 2px; margin-bottom: 2px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 7px; border-radius: 2px;">End-of-Topic Mini-Mock &bull; Closed Book</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; text-transform: uppercase;">25 Minutes &bull; Total Score (pp. ${leftPageNum}–${rightPageNum}): &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 16</span>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px;">
          <span style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.8pt; font-weight: 900;">${mm.title}</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.5pt; font-weight: 700; white-space: nowrap;">Answer BOTH Question 1 (p. ${leftPageNum}) and Question ${mm.extended.questionNum} (p. ${rightPageNum}) without notes.</span>
        </div>
      </div>
      <div style="margin-bottom: 4px; flex-shrink: 0;">
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.4pt; font-weight: 900; color: #000000; line-height: 1.2;"><strong>1</strong> &nbsp;${formatMarksNowrap(mm.q1.stem)}</div>
      </div>
      <div style="display: flex; flex-direction: column; flex: 1; min-height: 0; gap: 6px; margin-bottom: 3px;">
        <div style="flex: 1; min-height: 0; border: 1.3px solid #000000; border-radius: 3px; padding: 5px 8px; display: flex; flex-direction: column; background: #ffffff;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 3px; flex-shrink: 0;">
            <strong style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; text-transform: uppercase;">Consequence 1:</strong>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; border: 1.3px solid #000000; padding: 1px 6px; border-radius: 2px; background: #f4f4f5;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
          </div>
          <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: space-between;"></div>
        </div>
        <div style="flex: 1; min-height: 0; border: 1.3px solid #000000; border-radius: 3px; padding: 5px 8px; display: flex; flex-direction: column; background: #ffffff;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 3px; flex-shrink: 0;">
            <strong style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; text-transform: uppercase;">Consequence 2:</strong>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; border: 1.3px solid #000000; padding: 1px 6px; border-radius: 2px; background: #f4f4f5;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
          </div>
          <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: space-between;"></div>
        </div>
      </div>
      ${renderClassicFooter(leftPageNum, booklet, totalPages)}
    </div>
  </div>

  <div class="page page-container recto-page interior-monochrome" id="page-${rightPageNum}" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="border: 1.5px solid #000000; border-radius: 3px; padding: 4px 8px; margin-bottom: 4px; background: #ffffff; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; gap: 8px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; text-transform: uppercase;">${mm.extended.tariff} &bull; Unscaffolded Exam Practice (13–15 mins)</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; border: 1.3px solid #000000; padding: 1px 7px; border-radius: 2px; background: #f4f4f5; white-space: nowrap;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 8</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.1pt; font-weight: 900; color: #000000; line-height: 1.2;"><strong>${mm.extended.questionNum}</strong> &nbsp;${formatMarksNowrap(mm.extended.stem)}</div>
        ${stimulusBoxHtml}
      </div>
      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: space-between; margin: 1px 0 4px 0;"></div>
      <div style="border: 1.4px solid #000000; border-radius: 3px; padding: 3.5px 8px; background: #f4f4f5; margin-bottom: 2px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 900; text-transform: uppercase;">Post-Mock Green-Pen Feedback &amp; Improvement Target (DIRT)</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.4pt; font-weight: 700;">Record your total (/16) on the Back Cover (Page ${totalPages})</span>
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 800; display: flex; align-items: baseline; gap: 5px; margin-bottom: 2px;">
          <span style="white-space: nowrap;">Strength (WWW):</span>
          <div style="flex: 1; border-bottom: 1.1px solid #000000; height: 12px;"></div>
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 800; display: flex; align-items: baseline; gap: 5px; margin-bottom: 2px;">
          <span style="white-space: nowrap;">Target / Missing Spec Detail to Add (EBI):</span>
          <div style="flex: 1; border-bottom: 1.1px solid #000000; height: 12px;"></div>
        </div>
        <div style="border-bottom: 1.1px solid #000000; height: 6.2mm;"></div>
      </div>
      ${renderClassicFooter(rightPageNum, booklet, totalPages)}
    </div>
  </div>`;
}

function buildBookletConfig(ktKey) {
  const freshUnitData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'american_west.json'), 'utf8'));
  const meta = KT_METADATA[ktKey];
  const lessons = meta.lessonIndices.map((lIdx, idxInKt) =>
    buildLessonConfig(freshUnitData.lessons[lIdx], lIdx, idxInKt, meta.keyTopicNum)
  );
  return { ...meta, lessons };
}

function buildBookletHtml(ktKey) {
  const booklet = buildBookletConfig(ktKey);
  const { lessons } = booklet;
  const coverDiskPath = path.join(ROOT, 'public', booklet.cover.imgRel.replace(/^\//, ''));
  const coverB64 = `data:${booklet.cover.mime};base64,${fs.readFileSync(coverDiskPath).toString('base64')}`;

  // 5-row Golden-Template Back Cover schema (4 Enquiries + 1 Consolidation Workout Spread; Mini-Mock /16 sits in top bar)
  const backCoverRows = [
    ...lessons.map((l, idx) => ({
      num: idx + 1,
      code: l.code,
      pages: l.pages,
      title: l.subTitle,
      enquiryQuestion: l.inquiryQuestion,
      qrUrl: `${HUB_BASE}/?view=lessons&unit=american_west&lesson=${l.lessonSlug}`,
      doNowMarks: 10,
      q1aMarks: 4,
      extType: l.extended.extType,
      extLabel: l.extended.extLabel,
      extMarks: 8,
    })),
    {
      isWorkout: true,
      code: `KT ${booklet.keyTopicNum}.W`,
      pages: 'pp. 12–13',
      title: 'Chronology, Causation & Consequence Workout',
      enquiryQuestion: '8-event chronological order, 4-row cause-to-consequence matrix & two 4-mark consequence drills.',
      wCol1Label: 'Chronology',
      wCol1Marks: 8,
      wCol2Label: 'Causal',
      wCol2Marks: 4,
      wCol3Label: '2×Conseq',
      wCol3Marks: 8,
    },
  ];

  let html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>The American West (${booklet.dateRange}) — Key Topic ${booklet.keyTopicNum} Pupil Workbook</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Playfair+Display:wght@700;800;900&display=swap" rel="stylesheet">
  ${GOLDEN_STYLE}
</head>
<body>
`;

  html += renderStandardFrontCover({
    unitId: 'american_west',
    keyTopicNum: booklet.keyTopicNum,
    dateRange: booklet.dateRange,
    title: booklet.title,
    subtitle: booklet.subtitle,
    heroImage: {
      src: coverB64,
      cmeHeroHeightMm: booklet.cover.cmeHeroHeightMm,
      alt: booklet.cover.alt,
      photographer: booklet.cover.photographer,
      date: booklet.cover.date,
      repository: booklet.cover.repository,
      title: booklet.cover.title,
      caption: booklet.cover.caption,
      clues: booklet.cover.clues,
      hingeQuestion: booklet.cover.hingeQuestion,
      hubUrl: booklet.cover.hubUrl,
    },
    footerQuip: `${booklet.runningFooterLeft} • ${booklet.runningFooterRight}`,
    totalPageCount: 16,
    renderFooterStrip: (p, _q, tot) => renderClassicFooter(p, booklet, tot),
  });

  html += renderLessonSpread(lessons[0], 2, 3, booklet, 16);
  html += renderLessonSpread(lessons[1], 4, 5, booklet, 16);
  html += renderLessonSpread(lessons[2], 6, 7, booklet, 16);
  html += renderCentrefoldTimeline(booklet, 8, 9, 16);
  html += renderLessonSpread(lessons[3], 10, 11, booklet, 16);
  html += renderWorkoutSpread(booklet, 16);
  html += renderColdMiniMockSpread(booklet, 14, 15, 16);

  html += renderStandardBackCover({
    unitId: 'american_west',
    keyTopicNum: booklet.keyTopicNum,
    enquiries: backCoverRows,
    footerQuip: booklet.runningFooterLeft,
    totalPageCount: 16,
    renderFooterStrip: (p, _q, tot) => renderClassicFooter(p, booklet, tot),
  });

  html += `
  <script>
    function autoFillWritingLines() {
      document.querySelectorAll('[data-auto-lines]').forEach(function (el) {
        el.innerHTML = '';
        var availablePx = el.clientHeight;
        var lineHMm = parseFloat(el.dataset.lineHeight || '7.5');
        var lineHPx = lineHMm * (96 / 25.4);
        var count = Math.max(2, Math.floor(availablePx / lineHPx));
        el.innerHTML = Array(count)
          .fill('<div class="task-line" style="height: ' + lineHMm + 'mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>')
          .join('');
      });
    }
    window.addEventListener('DOMContentLoaded', autoFillWritingLines);
    if (document.readyState !== 'loading') autoFillWritingLines();
  </script>
</body>
</html>`;

  return html;
}

async function compileAll() {
  const chromePath =
    process.env.PUPPETEER_EXECUTABLE_PATH ||
    (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
      ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
      : undefined);

  const browser = await puppeteer.launch({
    headless: true,
    executablePath: chromePath,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const compiledPdfs = [];
  const combinedBodyChunks = [];

  try {
    for (const ktKey of ['KT1', 'KT2', 'KT3']) {
      const html = buildBookletHtml(ktKey);
      const pubHtml = path.join(ROOT, 'public', 'units', 'american_west', `pupil_workbook_${ktKey}.html`);
      const srcHtml = path.join(ROOT, 'units', 'american_west', `pupil_workbook_${ktKey}.html`);
      fs.mkdirSync(path.dirname(pubHtml), { recursive: true });
      fs.mkdirSync(path.dirname(srcHtml), { recursive: true });
      fs.writeFileSync(pubHtml, html, 'utf8');
      fs.writeFileSync(srcHtml, html, 'utf8');

      const bodyInner = (html.match(/<body>([\s\S]*?)<script>/) || [])[1] || '';
      combinedBodyChunks.push(bodyInner);

      const page = await browser.newPage();
      await page.goto('file:///' + pubHtml.replace(/\\/g, '/'), { waitUntil: 'networkidle0', timeout: 60000 });
      await page.evaluateHandle('document.fonts.ready');
      await page.evaluate(() => {
        if (typeof window.autoFillWritingLines === 'function') window.autoFillWritingLines();
      });

      const checkOverflowsScript = path.join(ROOT, 'scripts', 'check_overflows.cjs');
      execSync(`node "${checkOverflowsScript}" "${pubHtml}" --strict`, { stdio: 'inherit' });

      const pdfPath = path.join(ROOT, 'public', 'pdfs', `american_west_pupil_workbook_${ktKey}.pdf`);
      await page.pdf({
        path: pdfPath,
        format: 'A4',
        printBackground: true,
        preferCSSPageSize: true,
        timeout: 120000,
      });
      if (ktKey === 'KT1') {
        const prevDir = path.join(ROOT, 'temp_backups', 'gis_renders_american_west', 'wb_previews');
        fs.mkdirSync(prevDir, { recursive: true });
        await page.setViewport({ width: 1122, height: 1587, deviceScaleFactor: 2 });
        for (const pNum of [1, 2, 3, 8, 12, 14]) {
          const el = await page.$('#page-' + pNum);
          if (el) await el.screenshot({ path: path.join(prevDir, 'kt1_page_' + String(pNum).padStart(2, '0') + '.png') });
        }
      } else {
        const prevDir = path.join(ROOT, 'temp_backups', 'gis_renders_american_west', 'wb_previews');
        fs.mkdirSync(prevDir, { recursive: true });
        await page.setViewport({ width: 1122, height: 1587, deviceScaleFactor: 2 });
        const el = await page.$('#page-1');
        if (el) await el.screenshot({ path: path.join(prevDir, ktKey.toLowerCase() + '_page_01.png') });
      }
      await page.close();

      const parsed = await pdfParse(fs.readFileSync(pdfPath));
      if (parsed.numpages !== 16) {
        throw new Error(`❌ Skia Spillover on ${ktKey}: got ${parsed.numpages} pages (expected 16)!`);
      }
      compiledPdfs.push(pdfPath);
      console.log(`✅ Compiled & Verified ${ktKey}: 16/16 pages, 0px overflow -> ${pdfPath}`);
    }
  } finally {
    await browser.close();
  }

  // Merge KT1 + KT2 + KT3 into 48-page Master Pupil Workbook PDF + HTML
  const mergedPdf = await PDFDocument.create();
  for (const p of compiledPdfs) {
    const doc = await PDFDocument.load(fs.readFileSync(p));
    const copied = await mergedPdf.copyPages(doc, doc.getPageIndices());
    copied.forEach((pg) => mergedPdf.addPage(pg));
  }
  const masterPdfPath = path.join(ROOT, 'public', 'pdfs', 'american_west_pupil_workbook_master.pdf');
  const masterBytes = await mergedPdf.save();
  fs.writeFileSync(masterPdfPath, masterBytes);
  fs.writeFileSync(path.join(ROOT, 'public', 'pdfs', 'american_west_pupil_workbook.pdf'), masterBytes);
  const masterParsed = await pdfParse(fs.readFileSync(masterPdfPath));
  if (masterParsed.numpages !== 48) {
    throw new Error(`❌ Master Workbook expected 48 pages, got ${masterParsed.numpages}`);
  }

  const kt1Sample = fs.readFileSync(path.join(ROOT, 'public', 'units', 'american_west', 'pupil_workbook_KT1.html'), 'utf8');
  const headPart = kt1Sample.split('<body>')[0];
  const tailPart = '  <script>' + kt1Sample.split('<script>')[1];
  const masterHtml = `${headPart}<body>\n${combinedBodyChunks.join('\n')}\n${tailPart}`;
  fs.writeFileSync(path.join(ROOT, 'public', 'units', 'american_west', 'pupil_workbook.html'), masterHtml, 'utf8');
  fs.writeFileSync(path.join(ROOT, 'units', 'american_west', 'pupil_workbook.html'), masterHtml, 'utf8');

  console.log(`✅ Merged & Verified Master Pupil Workbook: ${masterParsed.numpages}/48 pages -> ${masterPdfPath}`);
}

module.exports = {
  KT_METADATA,
  buildBookletConfig,
  buildBookletHtml,
  compileAll,
};

if (require.main === module) {
  compileAll().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
