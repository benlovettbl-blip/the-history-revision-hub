/**
 * HistoryStep — Dual-Spread In-Page Digital Textbook Flipbook Reader
 *
 * Interactive two-page spread reader allowing pupils and teachers to read all 42 course
 * textbooks across all 26 curriculum units (KS2, KS3, and GCSE) with 1:1 reprographic
 * fidelity matching physical printed booklets.
 */

import { state } from './state.js';
import { getAssetUrl, resolvePdfUrl } from './engine/assets.js';
import { canAccessUnitPdfs } from './data/unit_resources_catalog.js';
import { primeAudioElementForIos, tryConfigureIosPlaybackSession } from './engine/ios_audio_unlock.js';

let sharedReaderAudioEl = null;

function getSharedReaderAudioEl() {
  if (!sharedReaderAudioEl && typeof Audio !== 'undefined') {
    sharedReaderAudioEl = new Audio();
    sharedReaderAudioEl.preload = 'auto';
  }
  return sharedReaderAudioEl;
}

function makeKs2TwelvePageBook(unitId, shortTitle, title, period, enquiryTitles) {
  return {
    unitTitle: title,
    shortTitle,
    unitCode: 'Key Stage 2 History',
    badgeColor: '#0284c7',
    lessonPageType: 'ks2_12p',
    keyTopics: {
      MAIN: {
        id: 'MAIN',
        title: `${shortTitle} (${period})`,
        shortTitle,
        period,
        htmlUrl: `/units/${unitId}/textbook.html`,
        pdfUrl: `/pdfs/${unitId}_textbook.pdf`,
        spreads: [
          { index: 0, pages: [1], label: 'Front Cover', subtitle: `${shortTitle} Overview`, isCover: true },
          { index: 1, pages: [2, 3], label: 'Spine & Map', subtitle: 'Chronological Steps & Historical Map' },
          { index: 2, pages: [4, 5], label: 'Enquiries 1–2', subtitle: `${enquiryTitles[0]} • ${enquiryTitles[1]}` },
          { index: 3, pages: [6, 7], label: 'Enquiries 3–4', subtitle: `${enquiryTitles[2]} • ${enquiryTitles[3]}` },
          { index: 4, pages: [8, 9], label: 'Enquiries 5–6', subtitle: `${enquiryTitles[4]} • ${enquiryTitles[5]}` },
          { index: 5, pages: [10, 11], label: 'Quiz & Words', subtitle: 'Knowledge Check & Phonetic Word Bank' },
          { index: 6, pages: [12], label: 'Back Cover', subtitle: '10 Key Turning Points Summary', isBackCover: true },
        ],
      },
    },
  };
}

function makeKs2SixteenPageIllustratedBook(unitId, shortTitle, title, period, enquiryTitles, summarySubtitle = 'How Britain Changed & Picture Word Bank') {
  return {
    unitTitle: title,
    shortTitle,
    unitCode: 'Key Stage 2 History',
    badgeColor: '#0284c7',
    lessonPageType: 'ks2_16p_illustrated',
    keyTopics: {
      MAIN: {
        id: 'MAIN',
        title: `${shortTitle} (${period})`,
        shortTitle,
        period,
        htmlUrl: `/units/${unitId}/textbook.html`,
        pdfUrl: `/pdfs/${unitId}_textbook.pdf`,
        spreads: [
          { index: 0, pages: [1], label: 'Front Cover', subtitle: `${shortTitle} Overview`, isCover: true },
          { index: 1, pages: [2, 3], label: 'Lesson 1', subtitle: enquiryTitles[0] },
          { index: 2, pages: [4, 5], label: 'Lesson 2', subtitle: enquiryTitles[1] },
          { index: 3, pages: [6, 7], label: 'Lesson 3', subtitle: enquiryTitles[2] },
          { index: 4, pages: [8, 9], label: 'Lesson 4', subtitle: enquiryTitles[3] },
          { index: 5, pages: [10, 11], label: 'Lesson 5', subtitle: enquiryTitles[4] },
          { index: 6, pages: [12, 13], label: 'Lesson 6', subtitle: enquiryTitles[5] },
          { index: 7, pages: [14, 15], label: 'Summary & Words', subtitle: summarySubtitle },
          { index: 8, pages: [16], label: 'Back Cover', subtitle: 'Timeline & Big Ideas', isBackCover: true },
        ],
      },
    },
  };
}

function makeKs3EightPageBook(unitId, shortTitle, title, yearLabel, period, enquiryTitles) {
  return {
    unitTitle: title,
    shortTitle,
    unitCode: `Key Stage 3 • ${yearLabel}`,
    badgeColor: '#0284c7',
    lessonPageType: 'ks3_8p',
    keyTopics: {
      MAIN: {
        id: 'MAIN',
        title: `${shortTitle} (${period})`,
        shortTitle,
        period,
        htmlUrl: `/units/${unitId}/textbook.html`,
        pdfUrl: `/pdfs/${unitId}_textbook.pdf`,
        spreads: [
          { index: 0, pages: [1], label: 'Front Cover', subtitle: `${shortTitle} Overview`, isCover: true },
          { index: 1, pages: [2, 3], label: 'Spine & Enq 01', subtitle: `Turning Points • ${enquiryTitles[0]}` },
          { index: 2, pages: [4, 5], label: 'Enquiries 02–03', subtitle: `${enquiryTitles[1]} • ${enquiryTitles[2]}` },
          { index: 3, pages: [6, 7], label: 'Enquiries 04–05', subtitle: `${enquiryTitles[3]} • ${enquiryTitles[4]}` },
          { index: 4, pages: [8], label: 'Back Cover', subtitle: '25-Question Master Retrieval Quiz', isBackCover: true },
        ],
      },
    },
  };
}

function makeKs3SixteenPageFiveSpreadsBook(unitId, shortTitle, title, yearLabel, period, enquiryTitles) {
  return {
    unitTitle: title,
    shortTitle,
    unitCode: `Key Stage 3 • ${yearLabel}`,
    badgeColor: '#0284c7',
    lessonPageType: 'ks3_16p_5spreads',
    keyTopics: {
      MAIN: {
        id: 'MAIN',
        title: `${shortTitle} (${period})`,
        shortTitle,
        period,
        htmlUrl: `/units/${unitId}/textbook.html`,
        pdfUrl: `/pdfs/${unitId}_textbook.pdf`,
        spreads: [
          { index: 0, pages: [1], label: 'Front Cover', subtitle: 'Overview & Canonical TOC', isCover: true },
          { index: 1, pages: [2, 3], label: 'Dossier & Spine', subtitle: 'Key Figures & 12 Pivotal Flashpoints' },
          { index: 2, pages: [4, 5], label: 'Enquiry 01', subtitle: enquiryTitles[0] },
          { index: 3, pages: [6, 7], label: 'Enquiry 02', subtitle: enquiryTitles[1] },
          { index: 4, pages: [8, 9], label: 'Enquiry 03', subtitle: enquiryTitles[2] },
          { index: 5, pages: [10, 11], label: 'Enquiry 04', subtitle: enquiryTitles[3] },
          { index: 6, pages: [12, 13], label: 'Enquiry 05', subtitle: enquiryTitles[4] },
          { index: 7, pages: [14, 15], label: 'Glossary & Quiz I', subtitle: 'Core Terminology & Retrieval Qs 1–12' },
          { index: 8, pages: [16], label: 'Back Cover', subtitle: 'Retrieval Quiz Part II (Qs 13–30)', isBackCover: true },
        ],
      },
    },
  };
}

function makeKs3TwentyPageSevenSpreadsBook(unitId, shortTitle, title, yearLabel, period, enquiryTitles, opts = {}) {
  return {
    unitTitle: title,
    shortTitle,
    unitCode: `Key Stage 3 • ${yearLabel}`,
    badgeColor: '#0284c7',
    lessonPageType: 'ks3_20p_7spreads',
    keyTopics: {
      MAIN: {
        id: 'MAIN',
        title: `${shortTitle} (${period})`,
        shortTitle,
        period,
        htmlUrl: `/units/${unitId}/textbook.html`,
        pdfUrl: `/pdfs/${unitId}_textbook.pdf`,
        spreads: [
          { index: 0, pages: [1], label: 'Front Cover', subtitle: 'Overview & 7-Enquiry Directory', isCover: true },
          { index: 1, pages: [2, 3], label: 'Dossier & Spine', subtitle: 'Key Actors & 12 Defining Turning Points' },
          { index: 2, pages: [4, 5], label: 'Enquiry 01', subtitle: enquiryTitles[0] },
          { index: 3, pages: [6, 7], label: 'Enquiry 02', subtitle: enquiryTitles[1] },
          { index: 4, pages: [8, 9], label: 'Enquiry 03', subtitle: enquiryTitles[2] },
          { index: 5, pages: [10, 11], label: 'Enquiry 04', subtitle: enquiryTitles[3] },
          { index: 6, pages: [12, 13], label: 'Enquiry 05', subtitle: enquiryTitles[4] },
          { index: 7, pages: [14, 15], label: 'Enquiry 06', subtitle: enquiryTitles[5] },
          { index: 8, pages: [16, 17], label: 'Enquiry 07', subtitle: enquiryTitles[6] },
          { index: 9, pages: [18, 19], label: opts.glossaryLabel || 'Glossary & Quiz I', subtitle: opts.glossarySub || 'Core Terminology & Retrieval Qs 1–20' },
          { index: 10, pages: [20], label: 'Back Cover', subtitle: 'Master Retrieval Quiz Part II (Qs 21–35)', isBackCover: true },
        ],
      },
    },
  };
}

function makeGcseFourEnquiryKtEdition(unitId, ktId, shortTitle, title, period, enquiryTitles) {
  return {
    id: ktId,
    title,
    shortTitle,
    period,
    htmlUrl: `/units/${unitId}/textbook_${ktId}_PUBLISHER.html`,
    pdfUrl: `/pdfs/${unitId}_textbook_${ktId}.pdf`,
    spreads: [
      { index: 0, pages: [1], label: 'Front Cover', subtitle: 'Overview & Canonical TOC', isCover: true },
      { index: 1, pages: [2, 3], label: 'Dossier & Spine', subtitle: 'Key Actors & Chronological Turning Points' },
      { index: 2, pages: [4, 5], label: 'Enquiry 01', subtitle: enquiryTitles[0] },
      { index: 3, pages: [6, 7], label: 'Enquiry 02', subtitle: enquiryTitles[1] },
      { index: 4, pages: [8, 9], label: 'Enquiry 03', subtitle: enquiryTitles[2] },
      { index: 5, pages: [10, 11], label: 'Enquiry 04', subtitle: enquiryTitles[3] },
      { index: 6, pages: [12], label: 'Back Cover', subtitle: '20-Question Retrieval Quiz', isBackCover: true },
    ],
  };
}

function makeKs1SixteenPageStorybook(unitId, shortTitle, title, yearLabel, period, chapterTitles) {
  return {
    unitTitle: title,
    shortTitle,
    unitCode: `Key Stage 1 • ${yearLabel}`,
    badgeColor: '#0284c7',
    lessonPageType: 'ks1_16p_storybook',
    keyTopics: {
      MAIN: {
        id: 'MAIN',
        title: `${shortTitle} (${period})`,
        shortTitle,
        period,
        htmlUrl: `/units/${unitId}/textbook.html`,
        pdfUrl: `/pdfs/${unitId}/${unitId}_storybook.pdf`,
        spreads: [
          { index: 0, pages: [1], label: 'Front Cover', subtitle: `${shortTitle} Storybook`, isCover: true },
          { index: 1, pages: [2, 3], label: 'Timeline & Ch. 1', subtitle: chapterTitles[0] },
          { index: 2, pages: [4, 5], label: 'Ch. 1–2', subtitle: chapterTitles[1] },
          { index: 3, pages: [6, 7], label: 'Ch. 2–3', subtitle: chapterTitles[2] },
          { index: 4, pages: [8, 9], label: 'Ch. 3–4', subtitle: chapterTitles[3] },
          { index: 5, pages: [10, 11], label: 'Ch. 4–5', subtitle: chapterTitles[4] },
          { index: 6, pages: [12, 13], label: 'Ch. 5–6', subtitle: chapterTitles[5] },
          { index: 7, pages: [14, 15], label: 'Talk & Word Bank', subtitle: 'Look & Talk • Picture Word Bank' },
          { index: 8, pages: [16], label: 'Back Cover', subtitle: 'How Did We Find Out?', isBackCover: true },
        ],
      },
    },
  };
}

function makeGcse28PageMasterSpreads(enquiryTitles, specLabel = 'Course Specification & Chronological Spine') {
  return [
    { index: 0, pages: [1], label: 'Front Cover', subtitle: 'Master Course Overview & TOC', isCover: true },
    { index: 1, pages: [2, 3], label: 'Spec & Spine', subtitle: specLabel },
    ...enquiryTitles.map((subtitle, i) => ({
      index: 2 + i,
      pages: [4 + i * 2, 5 + i * 2],
      label: `Enquiry ${String(i + 1).padStart(2, '0')}`,
      subtitle,
    })),
    { index: 14, pages: [28], label: 'Back Cover', subtitle: '60-Question Master Retrieval Quiz', isBackCover: true },
  ];
}

function makeGcse28PageMasterBook(unitId, shortTitle, title, unitCode, badgeColor, period, enquiryTitles, specLabel) {
  return {
    unitTitle: title,
    shortTitle,
    unitCode,
    badgeColor,
    lessonPageType: 'gcse_28p_master',
    keyTopics: {
      MAIN: {
        id: 'MAIN',
        title: `${shortTitle} (${period})`,
        shortTitle: `${shortTitle} (28p)`,
        period,
        htmlUrl: `/units/${unitId}/textbook.html`,
        pdfUrl: `/pdfs/${unitId}_textbook.pdf`,
        spreads: makeGcse28PageMasterSpreads(enquiryTitles, specLabel),
      },
    },
  };
}

// Complete Curriculum Registry (All Published Classroom Textbooks & Storybooks)
export const TEXTBOOK_CATALOG = {
  // =========================================================================
  // KEY STAGE 1 (6 UNITS)
  // =========================================================================
  ks1_toys_homes_seaside: makeKs1SixteenPageStorybook(
    'ks1_toys_homes_seaside',
    'Toys, Homes & Seaside Holidays',
    'Toys, Homes & Seaside Holidays — Year 1',
    'Year 1',
    '1900s–Today',
    [
      'How Have I Changed?',
      'Toys From Long Ago',
      'Wood, Tin & Plastic',
      'Inside Old Homes',
      'Seaside Holidays!',
      'Living-Memory Detective!',
    ],
  ),
  ks1_local_history_doorstep: makeKs1SixteenPageStorybook(
    'ks1_local_history_doorstep',
    'History on Our Doorstep',
    'History on Our Doorstep (Local Clues & Royal Postboxes) — Year 1',
    'Year 1',
    '1800s–Today',
    [
      'Our Street Long Ago',
      'Royal Red Postboxes',
      'Schools Long Ago',
      'Maps & Stone Dates',
      'Buses, Boats & Trains',
      'Our Town’s Story!',
    ],
  ),
  ks1_castles_and_monarchs: makeKs1SixteenPageStorybook(
    'ks1_castles_and_monarchs',
    'Castles, Kings & Queens',
    'Castles, Kings & Queens (1066–Today) — Year 1',
    'Year 1',
    '1066–Today',
    [
      'Why Build a Castle?',
      'Moats & Tall Towers',
      'Inside a Castle Home',
      'Queens Long Ago',
      'Monarchs Today!',
      'Castles & Palaces',
    ],
  ),
  ks1_great_fire_of_london: makeKs1SixteenPageStorybook(
    'ks1_great_fire_of_london',
    'The Great Fire of London',
    'The Great Fire of London (1666) — Year 2',
    'Year 2',
    '1666',
    [
      'London Long Ago (1666)',
      'A Spark in Pudding Lane',
      'Samuel Pepys’s Secret Diary',
      'Buckets, Hooks & Firebreaks!',
      'Rebuilding a Brick City',
      'Remembering 1666',
    ],
  ),
  ks1_nurses_who_changed_history: makeKs1SixteenPageStorybook(
    'ks1_nurses_who_changed_history',
    'Nurses & Healers',
    'Nurses & Healers: Florence Nightingale & Mary Seacole (1854–1860) — Year 2',
    'Year 2',
    '1854–1860',
    [
      'Old & New Hospitals',
      'Meet Florence Nightingale',
      'The Lamp at Scutari',
      'Meet Mary Seacole',
      'The British Hotel',
      'Two Ways to Remember',
    ],
  ),
  ks1_pioneers_flight_exploration: makeKs1SixteenPageStorybook(
    'ks1_pioneers_flight_exploration',
    'Pioneers of Flight',
    'Up, Up & Away! Pioneers of Flight & Exploration (1903–1969) — Year 2',
    'Year 2',
    '1903–1969',
    [
      'Dreaming of Wings (1783)',
      'The Wright Brothers',
      'Twelve Seconds in 1903!',
      'Bessie Coleman (1921)',
      'Amelia Earhart (1932)',
      'Footprints on the Moon!',
    ],
  ),

  // =========================================================================
  // KEY STAGE 2 (8 UNITS)
  // =========================================================================
  ks2_stone_to_iron_age: makeKs2SixteenPageIllustratedBook(
    'ks2_stone_to_iron_age',
    'Stone Age to Iron Age',
    'Stone Age to Iron Age Britain (c. 800,000 BC–AD 43)',
    'c. 800,000 BC–AD 43',
    [
      'Ice Age Hunters & Doggerland',
      'First Farmers & Skara Brae',
      'Secrets of Stonehenge',
      'Bronze Age & Beaker People',
      'Must Farm ("Britain\'s Pompeii")',
      'Iron Age Celts & Hillforts',
    ],
  ),
  ks2_ancient_egypt: makeKs2SixteenPageIllustratedBook(
    'ks2_ancient_egypt',
    'Ancient Egypt',
    'Ancient Egypt: River Nile, Pyramids & Pharaohs (c. 3100–30 BC)',
    'c. 3100–30 BC',
    [
      'River Cradles & Gift of the Nile',
      'Pyramids of Giza & Great Sphinx',
      'Scribes, Hieroglyphs & Daily Life',
      'Gods, Mummies & Afterlife',
      'Hatshepsut, Nefertiti & Ramesses II',
      'Tutankhamun & Cleopatra VII',
    ],
    'How Egypt Changed & Picture Word Bank',
  ),
  ks2_ancient_greece: makeKs2SixteenPageIllustratedBook(
    'ks2_ancient_greece',
    'Ancient Greece',
    'Ancient Greece: City-States, Democracy & Legacy (c. 800–146 BC)',
    'c. 800–146 BC',
    [
      'Mountains & Rival City-States',
      'Growing Up in Athens & Sparta',
      'Olympian Gods & Ancient Olympics',
      'Marathon, Thermopylae & Salamis',
      'Theatre, Philosophy & Medicine',
      'Alexander & Greek Legacy',
    ],
    'How Greece Changed & Picture Word Bank',
  ),
  ks2_early_islamic_baghdad: makeKs2SixteenPageIllustratedBook(
    'ks2_early_islamic_baghdad',
    'Early Islamic Baghdad',
    'Early Islamic Civilisation: Round City of Baghdad (c. AD 750–1258)',
    'c. AD 750–1258',
    [
      'Building the Round City of Baghdad',
      'Paper & The House of Wisdom',
      'Zero, Astrolabes & Hospitals',
      'Silk Roads, Dhows & Viking Coins',
      'Courtyards, Tilework & Chess',
      '1258 Siege & Surviving Ideas',
    ],
    'Baghdad’s Golden Age & Picture Word Bank',
  ),
  ks2_maya_civilisation: makeKs2SixteenPageIllustratedBook(
    'ks2_maya_civilisation',
    'The Ancient Maya',
    'The Ancient Maya: Rainforest Cities, Glyphs & Cacao (c. 2000 BC–AD 1500)',
    'c. 2000 BC–AD 1500',
    [
      'Rainforest Cities & Cenotes',
      'Step Pyramids & King Pakal',
      'Maya Glyphs, Codices & Zero',
      'Tortillas, Cacao & Pok-ta-Pok',
      'Maize Gods & Chichén Itzá',
      'AD 900 Mystery & Living Maya',
    ],
    'How the Maya World Changed & Picture Word Bank',
  ),
  ks2_crime_and_punishment: makeKs2SixteenPageIllustratedBook(
    'ks2_crime_and_punishment',
    'Crime and Punishment',
    'Crime and Punishment Through Time: Roman Courts to Modern Forensics (AD 43–Present)',
    'AD 43–Present',
    [
      'Roman Courts & Bath Curse Tablets',
      'Saxon Wergild & Trial by Ordeal',
      'Forest Laws & 1215 Magna Carta',
      'Tudor Rogues & 17th-Century Trials',
      'Highwaymen & The Bloody Code',
      '1829 Peelers, Prisons & DNA Proof',
    ],
    'How Justice Changed & Picture Word Bank',
  ),
  ks2_kingdom_of_benin: makeKs2SixteenPageIllustratedBook(
    'ks2_kingdom_of_benin',
    'Kingdom of Benin',
    'The Kingdom of Benin: Rainforest Earthworks, Oba Court & Bronzes (c. AD 900–1897)',
    'c. AD 900–1897',
    [
      'Rainforest Villages & Great Iya',
      'From Ogiso to Oba Ewuare',
      'Lost-Wax Brass & Igun Street',
      'Sacred Court & Queen Mother Idia',
      'Gwato Trade & Portuguese Bronzes',
      '1897 Invasion & Living Heritage',
    ],
    'How Benin Changed & Picture Word Bank',
  ),
  ks2_victorian_britain: makeKs2SixteenPageIllustratedBook(
    'ks2_victorian_britain',
    'Victorian Britain',
    'Victorian Britain: Steam Railways, Factories, Workhouses & Classrooms (1837–1901)',
    '1837–1901',
    [
      'Steam Railways & Penny Black',
      'Cotton Mills & Dark Coal Pits',
      'Workhouses, Shaftesbury & Barnardo',
      'Inside a Victorian Board School',
      '1851 Great Exhibition & Pioneers',
      'Two Britains & Seaside Holidays',
    ],
    'How Britain Changed & Picture Word Bank',
  ),
  ks2_local_history_detective: makeKs2SixteenPageIllustratedBook(
    'ks2_local_history_detective',
    'Local History Detective',
    'History on Our Doorstep: Local History Detective Toolkit (AD 43–Present)',
    'AD 43–Present',
    [
      'Secret Place-Names & Old OS Maps',
      'High Street Bricks, Roofs & Postboxes',
      'Voices Inside the 1881 Census',
      'How Our Town Earned Its Living',
      'War Memorials & CWGC Stories',
      'Living Memory & Local Treasures',
    ],
    'Detective Toolkit & Picture Word Bank',
  ),
  ks2_romans: makeKs2SixteenPageIllustratedBook(
    'ks2_romans',
    'The Romans in Britain',
    'The Romans in Britain: Invasion, Resistance & Legacy (55 BC–AD 410)',
    '55 BC–AD 410',
    [
      'Celtic Britain Before Rome',
      'Claudius Invades Britain (AD 43)',
      'Boudicca\'s Iceni Rebellion',
      'Hadrian\'s Wall & Frontier Life',
      'Roman Towns, Roads & Villas',
      'AD 410 & Roman Legacy',
    ],
  ),
  ks2_anglo_saxons_vikings: makeKs2SixteenPageIllustratedBook(
    'ks2_anglo_saxons_vikings',
    'Anglo-Saxons & Vikings',
    'Anglo-Saxons & Vikings: Struggle for England (AD 410–1066)',
    'AD 410–1066',
    [
      'Angles, Saxons & Jutes Settle',
      'Sutton Hoo & Monasteries',
      'Lindisfarne & Heathen Army',
      'Alfred the Great & Danelaw',
      'Everyday Life in Viking Jorvik',
      'Athelstan, Cnut & 1066',
    ],
  ),
  ks2_ww2: {
    unitTitle: 'World War II & The Home Front (1933–1945)',
    shortTitle: 'WWII & The Home Front',
    unitCode: 'Key Stage 2 History',
    badgeColor: '#0284c7',
    lessonPageType: 'ks2_28p_illustrated',
    keyTopics: {
      MAIN: {
        id: 'MAIN',
        title: 'World War II & The Home Front (1933–1945)',
        shortTitle: 'WWII & Home Front',
        period: '1933–1945',
        htmlUrl: '/units/ks2_ww2/textbook.html',
        pdfUrl: '/pdfs/ks2_ww2_textbook.pdf',
        spreads: [
          { index: 0, pages: [1], label: 'Front Cover', subtitle: 'Overview & 11-Lesson Directory', isCover: true },
          { index: 1, pages: [2, 3], label: 'Lesson 1', subtitle: 'Outbreak 1939 & Home Front Mobilisation' },
          { index: 2, pages: [4, 5], label: 'Lesson 2', subtitle: 'Operation Pied Piper & British Evacuation' },
          { index: 3, pages: [6, 7], label: 'Lesson 3', subtitle: 'Pre-War Jewish Life & Rights Lost' },
          { index: 4, pages: [8, 9], label: 'Lesson 4', subtitle: 'One Small Suitcase — The Kindertransport' },
          { index: 5, pages: [10, 11], label: 'Lesson 5', subtitle: 'Rescuing 669 Children from Prague' },
          { index: 6, pages: [12, 13], label: 'Lesson 6', subtitle: 'The Blitz & Air Raid Shelters' },
          { index: 7, pages: [14, 15], label: 'Lesson 7', subtitle: 'Dig for Victory & Wartime Rationing' },
          { index: 8, pages: [16, 17], label: 'Lesson 8', subtitle: 'Women at War' },
          { index: 9, pages: [18, 19], label: 'Lesson 9', subtitle: 'Secret Codebreakers & Bletchley Park' },
          { index: 10, pages: [20, 21], label: 'Lesson 10', subtitle: 'VE Day, Rebuilding Britain & Remembrance' },
          { index: 11, pages: [22, 23], label: 'Lesson 11', subtitle: 'After the War — The Windermere Children' },
          { index: 12, pages: [24, 25], label: 'Stages & Courage', subtitle: 'Four Wartime Stages & Extraordinary Courage' },
          { index: 13, pages: [26, 27], label: 'Picture Word Bank', subtitle: '24 Dual-Coded Key Words & Syllables' },
          { index: 14, pages: [28], label: 'Back Cover', subtitle: '1933–1945 Timeline & Two Big Ideas', isBackCover: true },
        ],
      },
    },
  },

  // =========================================================================
  // KEY STAGE 3 (12 UNITS)
  // =========================================================================
  water_and_sanitation: makeKs3SixteenPageFiveSpreadsBook(
    'water_and_sanitation',
    'Water & Sanitation',
    'Water & Sanitation Through Time (AD 43–1900)',
    'Year 7',
    'AD 43–1900',
    [
      'Roman Aqueducts, Baths & Sewers',
      'Medieval Towns & Monasteries',
      'Early Modern Cesspits & Plague',
      'Industrial Slums, Cholera & Great Stink',
      'John Snow, Germ Theory & 1875 Act',
    ],
  ),
  medieval_england: makeKs3EightPageBook(
    'medieval_england',
    'Medieval England',
    'Medieval England: Power, Church & Crisis (1066–1381)',
    'Year 7',
    '1066–1381',
    [
      '1066 & Battle of Hastings',
      'Castles, Terror & Domesday Book',
      'Henry II & Thomas Becket',
      'King John & Magna Carta',
      'Black Death & Peasants\' Revolt',
    ],
  ),
  monarchy_religion_power: makeKs3EightPageBook(
    'monarchy_religion_power',
    'Crown, Church & Parliament',
    'Crown, Church & Parliament (1517–1689)',
    'Year 8',
    '1517–1689',
    [
      'Reformation & Break with Rome',
      'Elizabeth I & The Middle Way',
      'Spanish Armada & Naval Warfare',
      'Civil War, Regicide & Bill of Rights',
      'Shifting Power: Crown & Parliament',
    ],
  ),
  first_british_empire: makeKs3TwentyPageSevenSpreadsBook(
    'first_british_empire',
    'First British Empire',
    'The First British Empire (1600–1838)',
    'Year 8',
    '1600–1838',
    [
      'East India Company & Mughal Bengal (1600–1757)',
      'Slave Trade, Middle Passage & Zong Trial',
      'Plantation Reality, Queen Nanny & Maroons',
      'Thirteen Colonies, 1763 & Boston Tea Party',
      'American Revolution, 1776 & Black Loyalists',
      'Haitian Revolution & 1807 Abolition Act',
      'Baptist War, £20m & Emancipation (1833–1838)',
    ],
  ),
  us_civil_rights: makeKs3TwentyPageSevenSpreadsBook(
    'us_civil_rights',
    'US Civil Rights & Protest',
    'US Civil Rights & Global Protest (1954–1968)',
    'Year 9',
    '1954–1968',
    [
      'Jim Crow, Brown v. Board & Emmett Till (1954–1955)',
      'Montgomery & the Little Rock Nine (1955–1957)',
      'Sit-Ins & Freedom Rides (1960–1961)',
      'Birmingham & March on Washington (1963)',
      'Freedom Summer, Selma & the Vote (1964–1965)',
      'Malcolm X, Black Power & the North (1964–1968)',
      'Global Protest: Bristol, Britain & 1968',
    ],
  ),
  age_of_revolutions: makeKs3TwentyPageSevenSpreadsBook(
    'age_of_revolutions',
    'Revolutions & Suffrage',
    'Age of Revolutions & Votes for Women (1789–1928)',
    'Year 8/9',
    '1789–1928',
    [
      'The Fall of the Old Regime (1789)',
      'Liberty, Equality — or Terror? (1791–1794)',
      'Napoleon Bonaparte (1799–1815)',
      'Revolution Abroad, Reform at Home? (1792–1848)',
      'Petitions to “Deeds, Not Words” (1866–1910)',
      'Militancy, Martyrdom & Backlash (1909–1914)',
      'War, 1918 & the Ten-Year Wait (1914–1928)',
    ],
  ),
  industrialisation_and_empire: makeKs3SixteenPageFiveSpreadsBook(
    'industrialisation_and_empire',
    'Industrialisation & Protest',
    'Industrialisation, Power & Protest (1750–1872)',
    'Year 8',
    '1750–1872',
    [
      'Steam, Coal & Cort\'s Iron Revolution',
      'Factory Mills & 1833 Factory Act',
      'Boomtowns, Cholera & Reform',
      'Luddites, Peterloo & Tolpuddle',
      'Rotten Boroughs & Chartism',
    ],
  ),
  second_british_empire: makeKs3SixteenPageFiveSpreadsBook(
    'second_british_empire',
    'Second British Empire',
    'The Second British Empire (1783–1914)',
    'Year 8',
    '1783–1914',
    [
      'Engines of Empire & Naval Hegemony',
      'De-industrialisation of India',
      '1857 Indian Rebellion & The Raj',
      'Scramble for Africa & Ideology',
      'The Imperial Verdict',
    ],
  ),
  australia: makeKs3SixteenPageFiveSpreadsBook(
    'australia',
    'History of Australia',
    'Invasion & Survival in Australia (1768–1901)',
    'Year 8',
    '1768–1901',
    [
      'Cook, Tupaia & Terra Nullius',
      'First Fleet & Penal Colony',
      'Smallpox, Bennelong & Pemulwuy',
      'Frontier Wars & The Black War',
      'Gold Rush, Eureka & Legacy',
    ],
  ),
  great_war: makeKs3SixteenPageFiveSpreadsBook(
    'great_war',
    'Causes of the Great War',
    'Causes of the Great War (1871–1914)',
    'Year 9',
    '1871–1914',
    [
      'German Unification & Bismarck',
      'Imperial Rivalry & Moroccan Crises',
      'Anglo-German Naval Arms Race',
      'Alliance Systems & Balkan Powder Keg',
      'Sarajevo & The July Crisis (1914)',
    ],
  ),
  great_war_part2: makeKs3EightPageBook(
    'great_war_part2',
    'The Great War 1914–1919',
    'The Great War: Fronts, Home Front & Peace (1914–1919)',
    'Year 9',
    '1914–1919',
    [
      '1914 & Rush to the Colours',
      'Trench Warfare & Haig Debate',
      'Global Empire & Forgotten Fronts',
      'Home Front & Women\'s Total War',
      'Treaty of Versailles (1919)',
    ],
  ),
  interwar_ww2: {
    unitTitle: 'Interwar Dictatorships & The Second World War (1919–1945)',
    shortTitle: 'Interwar & WWII',
    unitCode: 'Key Stage 3 • Year 9',
    badgeColor: '#1e3a5f',
    lessonPageType: 'ks3_16p_spreads',
    keyTopics: {
      MAIN: {
        id: 'MAIN',
        title: 'Interwar Dictatorships & The Second World War (1919–1945)',
        shortTitle: 'Interwar & WWII (1919–45)',
        period: '1919–1945',
        htmlUrl: '/units/interwar_ww2/textbook.html',
        pdfUrl: '/pdfs/interwar_ww2_textbook.pdf',
        spreads: [
          { index: 0, pages: [1], label: 'Front Cover', subtitle: 'Overview & 6-Enquiry Directory', isCover: true },
          { index: 1, pages: [2, 3], label: 'Dossier & Spine', subtitle: 'Key Voices & 12 Pivotal Flashpoints' },
          { index: 2, pages: [4, 5], label: 'Enquiry 01', subtitle: 'Collapse of Democracy (1919–1933)' },
          { index: 3, pages: [6, 7], label: 'Enquiry 02', subtitle: 'Appeasement & Road to War (1933–1939)' },
          { index: 4, pages: [8, 9], label: 'Enquiry 03', subtitle: '1940 Survival & The Blitz (1940–1941)' },
          { index: 5, pages: [10, 11], label: 'Enquiry 04', subtitle: 'Stalingrad, El Alamein & D-Day (1941–1944)' },
          { index: 6, pages: [12, 13], label: 'Enquiry 05', subtitle: 'Global Empire & Commonwealth Forces' },
          { index: 7, pages: [14, 15], label: 'Enquiry 06', subtitle: 'Pacific War, Hiroshima & 1945 Aftermath' },
          { index: 8, pages: [16], label: 'Back Cover', subtitle: '30-Question Master Retrieval Quiz', isBackCover: true },
        ],
      },
    },
  },
  medieval_world_connected: {
    unitTitle: 'The Medieval World Connected (c. 900–1500)',
    shortTitle: 'The Medieval World Connected',
    unitCode: 'Key Stage 3',
    badgeColor: '#163a5f',
    lessonPageType: 'ks3_16p_spreads',
    keyTopics: {
      MAIN: {
        id: 'MAIN',
        title: 'The Medieval World Connected (c. 900–1500)',
        shortTitle: 'Medieval World Connected (c. 900–1500)',
        period: 'c. 900–1500',
        htmlUrl: '/units/medieval_world_connected/textbook.html',
        pdfUrl: '/pdfs/medieval_world_connected_textbook.pdf',
        spreads: [
          { index: 0, pages: [1], label: 'Front Cover', subtitle: 'Overview & 6-Enquiry Directory', isCover: true },
          { index: 1, pages: [2, 3], label: 'Dossier & Spine', subtitle: 'Key Voices & 12 Defining Turning Points' },
          { index: 2, pages: [4, 5], label: 'Enquiry 01', subtitle: 'Baghdad, Cairo & Córdoba (c. 900–1100)' },
          { index: 3, pages: [6, 7], label: 'Enquiry 02', subtitle: 'Highways of Silk, Silver & Ideas (c. 900–1350)' },
          { index: 4, pages: [8, 9], label: 'Enquiry 03', subtitle: 'The First Crusade (1095–1099)' },
          { index: 5, pages: [10, 11], label: 'Enquiry 04', subtitle: 'Coexistence, Diplomacy & Conflict in Outremer' },
          { index: 6, pages: [12, 13], label: 'Enquiry 05', subtitle: 'Mansa Musa, Mali & Timbuktu (c. 1235–1450)' },
          { index: 7, pages: [14, 15], label: 'Enquiry 06', subtitle: 'Songhai, Benin & Great Zimbabwe Before 1500' },
          { index: 8, pages: [16], label: 'Back Cover', subtitle: '30-Question Master Retrieval Quiz', isBackCover: true },
        ],
      },
    },
  },
  the_shoah: makeKs3TwentyPageSevenSpreadsBook(
    'the_shoah',
    'The Shoah (1933–1948)',
    'The Shoah / The Holocaust (1933–1948)',
    'Year 9',
    '1933–1948',
    [
      'Pre-War Jewish Diversity & Antisemitism',
      'Stripping Rights & Kristallnacht (1933–1939)',
      'WWII Outbreak & Ghettoisation (1939–1941)',
      'Barbarossa & The Holocaust by Bullets',
      'The "Final Solution" & Armed Resistance',
      'Complicity, Bystanders & Rescue',
      'Liberation, Aftermath & Memory (1945–1948)',
    ],
  ),
  cold_war: {
    unitTitle: 'The Cold War: Superpower Relations (1945–1991)',
    shortTitle: 'The Cold War (KS3)',
    unitCode: 'Key Stage 3 • Year 9',
    badgeColor: '#1d4ed8',
    lessonPageType: 'ks3_16p_spreads',
    keyTopics: {
      MAIN: {
        id: 'MAIN',
        title: 'The Cold War: Superpower Relations (1945–1991)',
        shortTitle: 'Cold War (1945–91)',
        period: '1945–1991',
        htmlUrl: '/units/cold_war/textbook.html',
        pdfUrl: '/pdfs/cold_war_textbook.pdf',
        spreads: [
          { index: 0, pages: [1], label: 'Front Cover', subtitle: 'Overview & Canonical TOC', isCover: true },
          { index: 1, pages: [2, 3], label: 'Dossier & Spine', subtitle: 'Key Leaders & 12 Pivotal Flashpoints' },
          { index: 2, pages: [4, 5], label: 'Enquiry 01', subtitle: 'Ideological Clash: Capitalism vs Communism' },
          { index: 3, pages: [6, 7], label: 'Enquiry 02', subtitle: 'Yalta to Potsdam: End of Grand Alliance' },
          { index: 4, pages: [8, 9], label: 'Enquiry 03', subtitle: 'Iron Curtain & Berlin Blockade (1946–49)' },
          { index: 5, pages: [10, 11], label: 'Enquiry 04', subtitle: 'Cuban Missile Crisis (1962)' },
          { index: 6, pages: [12, 13], label: 'Enquiry 05', subtitle: 'Cold War Proxy Wars: Korea & Vietnam' },
          { index: 7, pages: [14, 15], label: 'Enquiry 06', subtitle: 'Berlin Wall & Collapse of the USSR' },
          { index: 8, pages: [16], label: 'Back Cover', subtitle: '30-Question Master Retrieval Quiz', isBackCover: true },
        ],
      },
    },
  },
  post_war_britain: {
    unitTitle: 'Rights, Protest & Post-War Britain (1900–Present)',
    shortTitle: 'Post-War Britain',
    unitCode: 'Key Stage 3 • Year 9',
    badgeColor: '#0284c7',
    lessonPageType: 'ks3_16p_spreads',
    keyTopics: {
      MAIN: {
        id: 'MAIN',
        title: 'Rights, Protest & Post-War Britain (1900–Present)',
        shortTitle: 'Post-War Britain',
        period: '1900–Present',
        htmlUrl: '/units/post_war_britain/textbook.html',
        pdfUrl: '/pdfs/post_war_britain_textbook.pdf',
        spreads: [
          { index: 0, pages: [1], label: 'Front Cover', subtitle: 'Overview & 6-Enquiry Directory', isCover: true },
          { index: 1, pages: [2, 3], label: 'Dossier & Spine', subtitle: 'Key Campaigners & 12 Pivotal Flashpoints' },
          { index: 2, pages: [4, 5], label: 'Enquiry 01', subtitle: 'Votes for Women: Suffragettes & 1918' },
          { index: 3, pages: [6, 7], label: 'Enquiry 02', subtitle: '1945: Welfare State & Birth of NHS' },
          { index: 4, pages: [8, 9], label: 'Enquiry 03', subtitle: 'Empire Windrush & Pioneers' },
          { index: 5, pages: [10, 11], label: 'Enquiry 04', subtitle: 'Bristol Bus Boycott & Race Laws' },
          { index: 6, pages: [12, 13], label: 'Enquiry 05', subtitle: 'Nuclear Fear, CND & Cold War Britain' },
          { index: 7, pages: [14, 15], label: 'Enquiry 06', subtitle: 'Equal Pay, LGBTQ+, Unions & Disability' },
          { index: 8, pages: [16], label: 'Back Cover', subtitle: '30-Question Master Retrieval Quiz', isBackCover: true },
        ],
      },
    },
  },

  // =========================================================================
  // GCSE / KEY STAGE 4 (COURSES & BOOKLETS)
  // =========================================================================
  aqa_germany: {
    unitTitle: 'Germany, 1890–1945: Democracy and Dictatorship',
    shortTitle: 'AQA Germany (1890–1945)',
    unitCode: 'AQA Paper 1 Sec A (8145/1A/B)',
    badgeColor: '#5b21b6',
    lessonPageType: 'gcse_kt_4',
    keyTopics: {
      KT1: {
        id: 'KT1',
        title: 'Part 1: Germany and the Growth of Democracy (1890–1929)',
        shortTitle: 'Part 1: 1890–1929 (12p)',
        period: '1890–1929',
        htmlUrl: '/units/aqa_germany/textbook_KT1.html',
        pdfUrl: '/pdfs/aqa_germany_textbook_KT1.pdf',
      },
      KT2: {
        id: 'KT2',
        title: 'Part 2: Germany and the Depression (1929–1934)',
        shortTitle: 'Part 2: 1929–1934 (12p)',
        period: '1929–1934',
        htmlUrl: '/units/aqa_germany/textbook_KT2.html',
        pdfUrl: '/pdfs/aqa_germany_textbook_KT2.pdf',
      },
      KT3: {
        id: 'KT3',
        title: 'Part 3: Experiences of Germans under the Nazis (1933–1945)',
        shortTitle: 'Part 3: 1933–1945 (12p)',
        period: '1933–1945',
        htmlUrl: '/units/aqa_germany/textbook_KT3.html',
        pdfUrl: '/pdfs/aqa_germany_textbook_KT3.pdf',
      },
    },
  },

  aqa_america_opportunity: {
    unitTitle: 'America, 1920–1973: Opportunity and Inequality',
    shortTitle: 'AQA America (1920–1973)',
    unitCode: 'AQA Paper 1 Sec A (8145/1A/D)',
    badgeColor: '#5b21b6',
    lessonPageType: 'gcse_kt_4',
    keyTopics: {
      KT1: {
        id: 'KT1',
        title: 'Part 1: American People and the ‘Boom’ (1920–1929)',
        shortTitle: 'Part 1: 1920–1929 (12p)',
        period: '1920–1929',
        htmlUrl: '/units/aqa_america_opportunity/textbook_KT1.html',
        pdfUrl: '/pdfs/aqa_america_opportunity_textbook_KT1.pdf',
      },
      KT2: {
        id: 'KT2',
        title: 'Part 2: Bust — Depression and New Deal (1929–1945)',
        shortTitle: 'Part 2: 1929–1945 (12p)',
        period: '1929–1945',
        htmlUrl: '/units/aqa_america_opportunity/textbook_KT2.html',
        pdfUrl: '/pdfs/aqa_america_opportunity_textbook_KT2.pdf',
      },
      KT3: {
        id: 'KT3',
        title: 'Part 3: Post-War America (1945–1973)',
        shortTitle: 'Part 3: 1945–1973 (12p)',
        period: '1945–1973',
        htmlUrl: '/units/aqa_america_opportunity/textbook_KT3.html',
        pdfUrl: '/pdfs/aqa_america_opportunity_textbook_KT3.pdf',
      },
    },
  },

  aqa_conflict_ww1: {
    unitTitle: 'Conflict and Tension: The First World War, 1894–1918',
    shortTitle: 'AQA First World War (1894–1918)',
    unitCode: 'AQA Paper 1 Sec B (8145/1B/A)',
    badgeColor: '#7f1d1d',
    lessonPageType: 'gcse_kt_4',
    keyTopics: {
      KT1: {
        id: 'KT1',
        title: 'Part 1: The Causes of the First World War (1894–1914)',
        shortTitle: 'Part 1: 1894–1914 (12p)',
        period: '1894–1914',
        htmlUrl: '/units/aqa_conflict_ww1/textbook_KT1.html',
        pdfUrl: '/pdfs/aqa_conflict_ww1_textbook_KT1.pdf',
      },
      KT2: {
        id: 'KT2',
        title: 'Part 2: The First World War: Stalemate (1914–1917)',
        shortTitle: 'Part 2: 1914–1917 (12p)',
        period: '1914–1917',
        htmlUrl: '/units/aqa_conflict_ww1/textbook_KT2.html',
        pdfUrl: '/pdfs/aqa_conflict_ww1_textbook_KT2.pdf',
      },
      KT3: {
        id: 'KT3',
        title: 'Part 3: Ending the War (1917–1918)',
        shortTitle: 'Part 3: 1917–1918 (12p)',
        period: '1917–1918',
        htmlUrl: '/units/aqa_conflict_ww1/textbook_KT3.html',
        pdfUrl: '/pdfs/aqa_conflict_ww1_textbook_KT3.pdf',
      },
    },
  },

  cie_20c_core: {
    unitTitle: '20th Century International Relations, 1919–1989',
    shortTitle: 'CIE 20th Century Core (1919–1989)',
    unitCode: 'Cambridge IGCSE (0470/0977 Option B)',
    badgeColor: '#0f766e',
    lessonPageType: 'gcse_kt_4',
    keyTopics: {
      KT1: {
        id: 'KT1',
        title: 'Booklet 1: Peacemaking & the League of Nations (1919–1936)',
        shortTitle: 'Booklet 1: 1919–1936 (12p)',
        period: '1919–1936',
        htmlUrl: '/units/cie_20c_core/textbook_KT1.html',
        pdfUrl: '/pdfs/cie_20c_core_textbook_KT1.pdf',
        spreads: [
          { index: 0, pages: [1], label: 'Front Cover', subtitle: 'Overview & Canonical TOC', isCover: true },
          { index: 1, pages: [2, 3], label: 'Dossier & Spine', subtitle: 'Key Actors & Chronological Turning Points' },
          { index: 2, pages: [4, 5], label: 'Enquiry 01', subtitle: 'Paris Peace Conference & Versailles (1919)' },
          { index: 3, pages: [6, 7], label: 'Enquiry 02', subtitle: 'Impact & Fairness of Versailles (1919–23)' },
          { index: 4, pages: [8, 9], label: 'Enquiry 03', subtitle: 'League of Nations in the 1920s' },
          { index: 5, pages: [10, 11], label: 'Enquiry 04', subtitle: 'Collapse of the League (1931–36)' },
          { index: 6, pages: [12], label: 'Back Cover', subtitle: '20-Question Retrieval Quiz', isBackCover: true },
        ],
      },
      KT2: {
        id: 'KT2',
        title: 'Booklet 2: Road to War & Cold War Origins (1933–1949)',
        shortTitle: 'Booklet 2: 1933–1949 (12p)',
        period: '1933–1949',
        htmlUrl: '/units/cie_20c_core/textbook_KT2.html',
        pdfUrl: '/pdfs/cie_20c_core_textbook_KT2.pdf',
        spreads: [
          { index: 0, pages: [1], label: 'Front Cover', subtitle: 'Overview & Canonical TOC', isCover: true },
          { index: 1, pages: [2, 3], label: 'Dossier & Spine', subtitle: 'Key Actors & Chronological Turning Points' },
          { index: 2, pages: [4, 5], label: 'Enquiry 01', subtitle: 'Hitler’s Foreign Policy (1933–38)' },
          { index: 3, pages: [6, 7], label: 'Enquiry 02', subtitle: 'Appeasement & Outbreak of War (1938–39)' },
          { index: 4, pages: [8, 9], label: 'Enquiry 03', subtitle: 'Yalta, Potsdam & Soviet Control (1945–47)' },
          { index: 5, pages: [10, 11], label: 'Enquiry 04', subtitle: 'Truman Doctrine, Marshall Plan & Berlin (1947–49)' },
          { index: 6, pages: [12], label: 'Back Cover', subtitle: '20-Question Retrieval Quiz', isBackCover: true },
        ],
      },
      KT3: {
        id: 'KT3',
        title: 'Booklet 3: US Containment & Eastern Europe (1950–1989)',
        shortTitle: 'Booklet 3: 1950–1989 (12p)',
        period: '1950–1989',
        htmlUrl: '/units/cie_20c_core/textbook_KT3.html',
        pdfUrl: '/pdfs/cie_20c_core_textbook_KT3.pdf',
        spreads: [
          { index: 0, pages: [1], label: 'Front Cover', subtitle: 'Overview & Canonical TOC', isCover: true },
          { index: 1, pages: [2, 3], label: 'Dossier & Spine', subtitle: 'Key Actors & Chronological Turning Points' },
          { index: 2, pages: [4, 5], label: 'Enquiry 01', subtitle: 'Korean War (1950–53)' },
          { index: 3, pages: [6, 7], label: 'Enquiry 02', subtitle: 'Cuban Missile Crisis (1959–62)' },
          { index: 4, pages: [8, 9], label: 'Enquiry 03', subtitle: 'Vietnam War (1954–75)' },
          { index: 5, pages: [10, 11], label: 'Enquiry 04', subtitle: 'Eastern Europe & Fall of the Wall (1956–89)' },
          { index: 6, pages: [12], label: 'Back Cover', subtitle: '20-Question Retrieval Quiz', isBackCover: true },
        ],
      },
    },
  },

  igcse_edexcel_germany: {
    unitTitle: 'Germany: development of dictatorship, 1918–45',
    shortTitle: '4HI1 Germany, 1918–45 (Opt 3)',
    unitCode: 'Pearson Edexcel International GCSE (4HI1/01 Option 3)',
    badgeColor: '#1d4ed8',
    lessonPageType: 'gcse_kt_4',
    keyTopics: {
      KT1: makeGcseFourEnquiryKtEdition('igcse_edexcel_germany', 'KT1', 'Booklet 1: Weimar & Recovery (12p)', 'Booklet 1: Weimar Republic & Recovery (1918–1929)', '1918–1929', ['German Revolution & Constitution', 'Versailles & Early Uprisings', 'Ruhr Crisis & Hyperinflation', 'Stresemann Recovery & Culture']),
      KT2: makeGcseFourEnquiryKtEdition('igcse_edexcel_germany', 'KT2', 'Booklet 2: Rise & Control (12p)', 'Booklet 2: Hitler’s Rise & Nazi Control (1919–1939)', '1919–1939', ['Early NSDAP & Munich Putsch', 'Depression & Chancellor 1933', 'Enabling Act & Police State', 'Propaganda, Economy & Society']),
      KT3: makeGcseFourEnquiryKtEdition('igcse_edexcel_germany', 'KT3', 'Booklet 3: Persecution & WWII (12p)', 'Booklet 3: Persecution, Opposition & WWII (1933–1945)', '1933–1945', ['Weimar Culture & Context', 'Nuremberg Laws & Kristallnacht', 'Home Front & Opposition', 'Occupied Territories & Final Solution']),
    },
  },

  igcse_edexcel_cold_war: {
    unitTitle: 'A world divided: superpower relations, 1943–72',
    shortTitle: '4HI1 Cold War, 1943–72 (Opt 6)',
    unitCode: 'Pearson Edexcel International GCSE (4HI1/01 Option 6)',
    badgeColor: '#1d4ed8',
    lessonPageType: 'gcse_kt_4',
    keyTopics: {
      KT1: makeGcseFourEnquiryKtEdition('igcse_edexcel_cold_war', 'KT1', 'Booklet 1: Origins & Division (12p)', 'Booklet 1: Origins & Early Division (1943–1948)', '1943–1948', ['Ideology & Tehran (1943)', 'Yalta & Potsdam (1945)', 'Satellite States & Iron Curtain', 'Truman Doctrine & Marshall Plan']),
      KT2: makeGcseFourEnquiryKtEdition('igcse_edexcel_cold_war', 'KT2', 'Booklet 2: Berlin & 1950s (12p)', 'Booklet 2: Berlin Blockade, Arms Race & Hungary (1948–1958)', '1948–1958', ['Berlin Blockade & NATO', 'Arms Race & Coexistence', 'Warsaw Pact & Hungary 1956', 'Berlin Ultimatum & Wall']),
      KT3: makeGcseFourEnquiryKtEdition('igcse_edexcel_cold_war', 'KT3', 'Booklet 3: Crises & Détente (12p)', 'Booklet 3: Cuba, Prague Spring & Détente (1962–1972)', '1962–1972', ['Cuba Missile Crisis (1962)', 'Prague Spring (1968)', 'Hotline & Test Ban Treaties', 'Nixon in China & SALT 1']),
    },
  },

  igcse_edexcel_ussr: {
    unitTitle: 'Dictatorship and conflict in the USSR, 1924–53',
    shortTitle: '4HI1 The USSR, 1924–53 (Opt 5)',
    unitCode: 'Pearson Edexcel International GCSE (4HI1/01 Option 5)',
    badgeColor: '#991b1b',
    lessonPageType: 'gcse_kt_4',
    keyTopics: {
      KT1: makeGcseFourEnquiryKtEdition('igcse_edexcel_ussr', 'KT1', 'Booklet 1: Rise & Industry (12p)', 'Booklet 1: Rise, Collectivisation & Industry (1924–1934)', '1924–1934', ['Lenin’s Death & Rivals', 'Stalin’s Victory (1929)', 'Collectivisation & Famine', 'Gosplan & Five-Year Plans']),
      KT2: makeGcseFourEnquiryKtEdition('igcse_edexcel_ussr', 'KT2', 'Booklet 2: Terror & Youth (12p)', 'Booklet 2: Purges, Propaganda & Youth (1924–1941)', '1924–1941', ['Great Purges & Gulags', 'Cult of Stalin & Censorship', 'Towns vs Countryside', 'Education & Komsomol']),
      KT3: makeGcseFourEnquiryKtEdition('igcse_edexcel_ussr', 'KT3', 'Booklet 3: Society & WWII (12p)', 'Booklet 3: Society, WWII & Late Stalin (1924–1953)', '1924–1953', ['Women, Faith & Minorities', 'Operation Barbarossa (1941)', 'Stalingrad & Total War', 'Post-War USSR (1945–53)']),
    },
  },

  igcse_edexcel_usa: {
    unitTitle: 'The USA, 1918–41',
    shortTitle: '4HI1 The USA, 1918–41 (Opt A3)',
    unitCode: 'Pearson Edexcel International GCSE (4HI1/02 Option A3)',
    badgeColor: '#b45309',
    lessonPageType: 'gcse_kt_4',
    keyTopics: {
      KT1: makeGcseFourEnquiryKtEdition('igcse_edexcel_usa', 'KT1', 'Booklet 1: Boom & Flappers (12p)', 'Booklet 1: Roaring Twenties & Uneven Boom (1918–1929)', '1918–1929', ['1920s Boom & Credit', 'Ford & Assembly Line', 'Women, Flappers & Cinema', 'Farmers & Black Americans']),
      KT2: makeGcseFourEnquiryKtEdition('igcse_edexcel_usa', 'KT2', 'Booklet 2: Tensions & Crash (12p)', 'Booklet 2: Prohibition, Intolerance & Crash (1920–1933)', '1920–1933', ['Prohibition & Capone', 'Red Scare, KKK & Quotas', 'Wall Street Crash (1929)', 'Hoovervilles & Dust Bowl']),
      KT3: makeGcseFourEnquiryKtEdition('igcse_edexcel_usa', 'KT3', 'Booklet 3: New Deal & Critics (12p)', 'Booklet 3: New Deal & Opposition (1932–1941)', '1932–1941', ['Bonus March & 1932 Vote', 'Hundred Days (AAA/CCC/TVA)', 'WPA, Social Security & 1941', 'Supreme Court & Critics']),
    },
  },

  igcse_edexcel_medicine: {
    unitTitle: 'Changes in medicine, c1848–c1948',
    shortTitle: '4HI1 Medicine, c1848–c1948 (Opt B2)',
    unitCode: 'Pearson Edexcel International GCSE (4HI1/02 Option B2)',
    badgeColor: '#047857',
    lessonPageType: 'gcse_kt_4',
    keyTopics: {
      KT1: makeGcseFourEnquiryKtEdition('igcse_edexcel_medicine', 'KT1', 'Booklet 1: Reform & Germs (12p)', 'Booklet 1: Mid-Century Reform & Germ Theory (1848–1883)', '1848–1883', ['Miasma & Simpson (1847)', 'Nightingale & Chadwick', 'John Snow & Broad Street', 'Pasteur & Koch']),
      KT2: makeGcseFourEnquiryKtEdition('igcse_edexcel_medicine', 'KT2', 'Booklet 2: Antiseptics & 1875 (12p)', 'Booklet 2: Antiseptics, Magic Bullets & Public Health (1865–1914)', '1865–1914', ['Lister & Carbolic Acid', 'Vaccines & Paul Ehrlich', '1875 Public Health Act', 'Liberal Reforms (1906–14)']),
      KT3: makeGcseFourEnquiryKtEdition('igcse_edexcel_medicine', 'KT3', 'Booklet 3: Wars, Penicillin & NHS (12p)', 'Booklet 3: World Wars, Penicillin & the NHS (1914–1948)', '1914–1948', ['Thomas Splint & X-Rays', 'Blood Banks & Plastic Surgery', 'Penicillin & WWII Factories', 'Immunisation & 1948 NHS']),
    },
  },

  igcse_edexcel_ww1: {
    unitTitle: 'The origins and course of the First World War, 1905–18',
    shortTitle: '4HI1 First World War, 1905–18 (Opt A1)',
    unitCode: 'Pearson Edexcel International GCSE (4HI1/02 Option A1)',
    badgeColor: '#475569',
    lessonPageType: 'gcse_kt_4',
    keyTopics: {
      KT1: makeGcseFourEnquiryKtEdition('igcse_edexcel_ww1', 'KT1', 'Booklet 1: Alliances & Sarajevo (12p)', 'Booklet 1: Alliances, Rivalry & Sarajevo (1905–1914)', '1905–1914', ['Alliances & Entente', 'Dreadnought Naval Race', 'Morocco, Bosnia & Balkans', 'Sarajevo & July Crisis']),
      KT2: makeGcseFourEnquiryKtEdition('igcse_edexcel_ww1', 'KT2', 'Booklet 2: Trenches & Sea (12p)', 'Booklet 2: Stalemate, Attrition & War at Sea (1914–1917)', '1914–1917', ['Schlieffen Plan & Marne', 'Trenches & Weapons', 'Verdun, Somme & Ypres', 'Jutland, U-Boats & Convoys']),
      KT3: makeGcseFourEnquiryKtEdition('igcse_edexcel_ww1', 'KT3', 'Booklet 3: 1917–18 Defeat (12p)', 'Booklet 3: Blockade, US Entry & Armistice (1917–1918)', '1917–1918', ['German Home Front', 'Russia Exit & US Entry', 'Spring Push & Hundred Days', 'Kiel Mutiny & Armistice']),
    },
  },

  cie_germany: {
    unitTitle: 'Germany, 1918–45',
    shortTitle: 'CIE Germany, 1918–45 (Depth B)',
    unitCode: 'Cambridge IGCSE (0470/0977 Depth Study B)',
    badgeColor: '#991b1b',
    lessonPageType: 'gcse_kt_4',
    keyTopics: {
      KT1: makeGcseFourEnquiryKtEdition('cie_germany', 'KT1', 'Booklet 1: 1918–1929 (12p)', 'Booklet 1: Weimar Republic (1918–1929)', '1918–1929', ['Collapse & Weimar Constitution', 'Treaty of Versailles & 1923 Crisis', 'Stresemann Recovery Era', 'Weimar Culture & Fragility']),
      KT2: makeGcseFourEnquiryKtEdition('cie_germany', 'KT2', 'Booklet 2: 1919–1939 (12p)', 'Booklet 2: Hitler’s Rise & Police State (1919–1939)', '1919–1939', ['Early Nazi Party & Munich Putsch', 'Depression & Rise to Power', 'Night of the Long Knives & Fuhrer', 'Police State & Propaganda']),
      KT3: makeGcseFourEnquiryKtEdition('cie_germany', 'KT3', 'Booklet 3: 1933–1945 (12p)', 'Booklet 3: Daily Life, Persecution & WWII (1933–1945)', '1933–1945', ['Workers, Women & Youth', 'Persecution & Nuremberg Laws', 'Opposition & Resistance', 'World War Two & Defeat']),
    },
  },

  cie_russia: {
    unitTitle: 'Russia, 1905–41',
    shortTitle: 'CIE Russia, 1905–41 (Depth C)',
    unitCode: 'Cambridge IGCSE (0470/0977 Depth Study C)',
    badgeColor: '#b91c1c',
    lessonPageType: 'gcse_kt_4',
    keyTopics: {
      KT1: makeGcseFourEnquiryKtEdition('cie_russia', 'KT1', 'Booklet 1: 1905–1917 (12p)', 'Booklet 1: Tsarist Collapse & 1917 Upheaval (1905–1917)', '1905–1917', ['Tsarist Autocracy & 1905 Revolution', 'Stolypin & Pre-War Reform', 'World War One & Collapse', '1917 Revolutions']),
      KT2: makeGcseFourEnquiryKtEdition('cie_russia', 'KT2', 'Booklet 2: 1917–1939 (12p)', 'Booklet 2: Bolsheviks, Civil War & Stalin’s Terror (1917–1939)', '1917–1939', ['Bolshevik Takeover & Civil War', 'War Communism & NEP', 'Stalin’s Rise to Power', 'Purges & the Great Terror']),
      KT3: makeGcseFourEnquiryKtEdition('cie_russia', 'KT3', 'Booklet 3: 1928–1941 (12p)', 'Booklet 3: Cult, Economy & Life Under Stalin (1928–1941)', '1928–1941', ['Cult of Personality & Control', 'Collectivisation & Famine', 'Five-Year Plans & Industry', 'Daily Life & Women (1928–41)']),
    },
  },

  cie_usa: {
    unitTitle: 'The United States, 1919–41',
    shortTitle: 'CIE The USA, 1919–41 (Depth D)',
    unitCode: 'Cambridge IGCSE (0470/0977 Depth Study D)',
    badgeColor: '#1e3a8a',
    lessonPageType: 'gcse_kt_4',
    keyTopics: {
      KT1: makeGcseFourEnquiryKtEdition('cie_usa', 'KT1', 'Booklet 1: 1919–1929 (12p)', 'Booklet 1: Boom, Mass Production & Roaring Culture (1919–1929)', '1919–1929', ['Causes of the Economic Boom', 'Ford & Mass Production', 'Those Left Behind', 'Roaring Twenties Culture']),
      KT2: makeGcseFourEnquiryKtEdition('cie_usa', 'KT2', 'Booklet 2: 1919–1936 (12p)', 'Booklet 2: Prohibition, Intolerance & the Crash (1919–1936)', '1919–1936', ['Prohibition & Gangsters', 'Immigration, Red Scare & KKK', 'Wall Street Crash (1929)', 'Great Depression & Hoover']),
      KT3: makeGcseFourEnquiryKtEdition('cie_usa', 'KT3', 'Booklet 3: 1932–1941 (12p)', 'Booklet 3: Hoover, FDR & the New Deal Legacy (1932–1941)', '1932–1941', ['1932 Election & First Hundred Days', 'Alphabet Agencies & Second New Deal', 'Opposition to the New Deal', 'Success & Legacy by 1941']),
    },
  },

  cie_ww1: {
    unitTitle: 'The First World War, 1914–18',
    shortTitle: 'CIE First World War, 1914–18 (Depth A)',
    unitCode: 'Cambridge IGCSE (0470/0977 Depth Study A)',
    badgeColor: '#7f1d1d',
    lessonPageType: 'gcse_kt_4',
    keyTopics: {
      KT1: makeGcseFourEnquiryKtEdition('cie_ww1', 'KT1', 'Booklet 1: Western & East (12p)', 'Booklet 1: Western Front & Eastern Collapse (1914–1918)', '1914–1918', ['Schlieffen Plan & Marne (1914)', 'Trench Warfare & New Weapons', 'Verdun, Somme & Passchendaele', 'Eastern Front & Brest-Litovsk']),
      KT2: makeGcseFourEnquiryKtEdition('cie_ww1', 'KT2', 'Booklet 2: Global & Home (12p)', 'Booklet 2: Global War, Sea & Home Fronts (1914–1918)', '1914–1918', ['Gallipoli & Global Fronts', 'War at Sea: Jutland & U-Boats', 'British Home Front & DORA', 'German Home Front & Hunger']),
      KT3: makeGcseFourEnquiryKtEdition('cie_ww1', 'KT3', 'Booklet 3: 1917–1918 Endgame (12p)', 'Booklet 3: Propaganda, US Entry & Armistice (1914–1918)', '1914–1918', ['Propaganda & Conscientious Objectors', 'US Entry (1917)', 'Spring Offensive & Hundred Days', 'Kiel Mutiny & Armistice (1918)']),
    },
  },

  aqa_conflict_interwar: {
    unitTitle: 'Conflict and Tension: The Inter-War Years, 1918–1939',
    shortTitle: 'AQA Inter-War Conflict (1918–1939)',
    unitCode: 'AQA Paper 1 Sec B (8145/1B/B)',
    badgeColor: '#5b21b6',
    lessonPageType: 'gcse_kt_4',
    keyTopics: {
      KT1: {
        id: 'KT1',
        title: 'Part 1: Peacemaking (1918–1919)',
        shortTitle: 'Part 1: 1918–1919 (12p)',
        period: '1918–1919',
        htmlUrl: '/units/aqa_conflict_interwar/textbook_KT1.html',
        pdfUrl: '/pdfs/aqa_conflict_interwar_textbook_KT1.pdf',
      },
      KT2: {
        id: 'KT2',
        title: 'Part 2: The League of Nations & International Peace (1920–1936)',
        shortTitle: 'Part 2: 1920–1936 (12p)',
        period: '1920–1936',
        htmlUrl: '/units/aqa_conflict_interwar/textbook_KT2.html',
        pdfUrl: '/pdfs/aqa_conflict_interwar_textbook_KT2.pdf',
      },
      KT3: {
        id: 'KT3',
        title: 'Part 3: The Origins & Outbreak of the Second World War (1933–1939)',
        shortTitle: 'Part 3: 1933–1939 (12p)',
        period: '1933–1939',
        htmlUrl: '/units/aqa_conflict_interwar/textbook_KT3.html',
        pdfUrl: '/pdfs/aqa_conflict_interwar_textbook_KT3.pdf',
      },
    },
  },

  aqa_cold_war: {
    unitTitle: 'Conflict and Tension between East and West, 1945–1972',
    shortTitle: 'AQA Cold War: East & West (1945–1972)',
    unitCode: 'AQA Paper 1 Sec B (8145/1B/C)',
    badgeColor: '#0f172a',
    lessonPageType: 'gcse_kt_4',
    keyTopics: {
      KT1: {
        id: 'KT1',
        title: 'Part 1: The origins of the Cold War (1945–1949)',
        shortTitle: 'Part 1: 1945–1949 (12p)',
        period: '1945–1949',
        htmlUrl: '/units/aqa_cold_war/textbook_KT1.html',
        pdfUrl: '/pdfs/aqa_cold_war_textbook_KT1.pdf',
      },
      KT2: {
        id: 'KT2',
        title: 'Part 2: The development of the Cold War (1949–1960)',
        shortTitle: 'Part 2: 1949–1960 (12p)',
        period: '1949–1960',
        htmlUrl: '/units/aqa_cold_war/textbook_KT2.html',
        pdfUrl: '/pdfs/aqa_cold_war_textbook_KT2.pdf',
      },
      KT3: {
        id: 'KT3',
        title: 'Part 3: Transformation of the Cold War (1961–1972)',
        shortTitle: 'Part 3: 1961–1972 (12p)',
        period: '1961–1972',
        htmlUrl: '/units/aqa_cold_war/textbook_KT3.html',
        pdfUrl: '/pdfs/aqa_cold_war_textbook_KT3.pdf',
      },
    },
  },

  aqa_conflict_asia: {
    unitTitle: 'Conflict and Tension in Asia, 1950–1975',
    shortTitle: 'AQA Conflict in Asia (1950–1975)',
    unitCode: 'AQA Paper 1 Sec B (8145/1B/D)',
    badgeColor: '#1e3a5f',
    lessonPageType: 'gcse_kt_4',
    keyTopics: {
      KT1: {
        id: 'KT1',
        title: 'Part 1: Conflict in Korea (1950–1953)',
        shortTitle: 'Part 1: 1950–1953 (12p)',
        period: '1950–1953',
        htmlUrl: '/units/aqa_conflict_asia/textbook_KT1.html',
        pdfUrl: '/pdfs/aqa_conflict_asia_textbook_KT1.pdf',
      },
      KT2: {
        id: 'KT2',
        title: 'Part 2: Escalation of Conflict in Vietnam (1954–1968)',
        shortTitle: 'Part 2: 1954–1968 (12p)',
        period: '1954–1968',
        htmlUrl: '/units/aqa_conflict_asia/textbook_KT2.html',
        pdfUrl: '/pdfs/aqa_conflict_asia_textbook_KT2.pdf',
      },
      KT3: {
        id: 'KT3',
        title: 'Part 3: The Ending of Conflict in Vietnam (1969–1975)',
        shortTitle: 'Part 3: 1969–1975 (12p)',
        period: '1969–1975',
        htmlUrl: '/units/aqa_conflict_asia/textbook_KT3.html',
        pdfUrl: '/pdfs/aqa_conflict_asia_textbook_KT3.pdf',
      },
    },
  },

  aqa_health_people: {
    unitTitle: 'Britain: Health and the People, c1000 to the Present Day',
    shortTitle: 'AQA Health & the People (c1000–Present)',
    unitCode: 'AQA Paper 2 Sec A (8145/2A/A)',
    badgeColor: '#0f284e',
    lessonPageType: 'gcse_kt_4',
    keyTopics: {
      KT1: {
        id: 'KT1',
        title: 'Part 1: Medicine Stands Still (c1000–c1500)',
        shortTitle: 'Part 1: Medieval (12p)',
        period: 'c1000–c1500',
        htmlUrl: '/units/aqa_health_people/textbook_medieval.html',
        pdfUrl: '/pdfs/aqa_health_people_textbook_medieval.pdf',
      },
      KT2: {
        id: 'KT2',
        title: 'Part 2: The Beginnings of Change (c1500–c1800)',
        shortTitle: 'Part 2: Renaissance (12p)',
        period: 'c1500–c1800',
        htmlUrl: '/units/aqa_health_people/textbook_renaissance.html',
        pdfUrl: '/pdfs/aqa_health_people_textbook_renaissance.pdf',
      },
      KT3: {
        id: 'KT3',
        title: 'Part 3: A Revolution in Medicine (c1800–c1900)',
        shortTitle: 'Part 3: 19th Century (12p)',
        period: 'c1800–c1900',
        htmlUrl: '/units/aqa_health_people/textbook_nineteenth.html',
        pdfUrl: '/pdfs/aqa_health_people_textbook_nineteenth.pdf',
      },
      KT4: {
        id: 'KT4',
        title: 'Part 4: Modern Medicine & the NHS (c1900–Present)',
        shortTitle: 'Part 4: Modern (12p)',
        period: 'c1900–Present',
        htmlUrl: '/units/aqa_health_people/textbook_modern.html',
        pdfUrl: '/pdfs/aqa_health_people_textbook_modern.pdf',
      },
    },
  },

  aqa_power_people: {
    unitTitle: 'Britain: Power and the people: c1170 to the present day',
    shortTitle: 'AQA Power & the People (c1170–Present)',
    unitCode: 'AQA Paper 2 Sec A (8145/2A/B)',
    badgeColor: '#0f284e',
    lessonPageType: 'gcse_kt_4',
    keyTopics: {
      KT1: {
        id: 'KT1',
        title: 'Part 1: Challenging authority and feudalism (c1170–1381)',
        shortTitle: 'Part 1: Feudalism (12p)',
        period: 'c1170–1381',
        htmlUrl: '/units/aqa_power_people/textbook_part1.html',
        pdfUrl: '/pdfs/aqa_power_people_textbook_part1.pdf',
      },
      KT2: {
        id: 'KT2',
        title: 'Part 2: Challenging royal authority (c1500–c1800)',
        shortTitle: 'Part 2: Royal Rule (12p)',
        period: 'c1500–c1800',
        htmlUrl: '/units/aqa_power_people/textbook_part2.html',
        pdfUrl: '/pdfs/aqa_power_people_textbook_part2.pdf',
      },
      KT3: {
        id: 'KT3',
        title: 'Part 3: Reform and reformers (1789–1900)',
        shortTitle: 'Part 3: Reformers (12p)',
        period: '1789–1900',
        htmlUrl: '/units/aqa_power_people/textbook_part3.html',
        pdfUrl: '/pdfs/aqa_power_people_textbook_part3.pdf',
      },
      KT4: {
        id: 'KT4',
        title: 'Part 4: Equality and rights (c1900–Present)',
        shortTitle: 'Part 4: Equality (12p)',
        period: 'c1900–Present',
        htmlUrl: '/units/aqa_power_people/textbook_part4.html',
        pdfUrl: '/pdfs/aqa_power_people_textbook_part4.pdf',
      },
    },
  },

  aqa_migration_empires: {
    unitTitle: 'Britain: Migration, empires and the people: c790 to the present day',
    shortTitle: 'AQA Migration, Empires & People (c790–Present)',
    unitCode: 'AQA Paper 2 Sec A (8145/2A/C)',
    badgeColor: '#0f284e',
    lessonPageType: 'gcse_kt_4',
    keyTopics: {
      KT1: {
        id: 'KT1',
        title: 'Part 1: Conquered and conquerors (c790–c1500)',
        shortTitle: 'Part 1: Conquered (12p)',
        period: 'c790–c1500',
        htmlUrl: '/units/aqa_migration_empires/textbook_part1.html',
        pdfUrl: '/pdfs/aqa_migration_empires_textbook_part1.pdf',
      },
      KT2: {
        id: 'KT2',
        title: 'Part 2: Looking west (c1500–c1800)',
        shortTitle: 'Part 2: Looking West (12p)',
        period: 'c1500–c1800',
        htmlUrl: '/units/aqa_migration_empires/textbook_part2.html',
        pdfUrl: '/pdfs/aqa_migration_empires_textbook_part2.pdf',
      },
      KT3: {
        id: 'KT3',
        title: 'Part 3: Expansion and empire (c1800–c1900)',
        shortTitle: 'Part 3: Expansion (12p)',
        period: 'c1800–c1900',
        htmlUrl: '/units/aqa_migration_empires/textbook_part3.html',
        pdfUrl: '/pdfs/aqa_migration_empires_textbook_part3.pdf',
      },
      KT4: {
        id: 'KT4',
        title: 'Part 4: Britain in the 20th century (c1900–Present)',
        shortTitle: 'Part 4: 20th Century (12p)',
        period: 'c1900–Present',
        htmlUrl: '/units/aqa_migration_empires/textbook_part4.html',
        pdfUrl: '/pdfs/aqa_migration_empires_textbook_part4.pdf',
      },
    },
  },

  aqa_elizabethan_england: {
    unitTitle: 'Elizabethan England, c1568–1603',
    shortTitle: 'AQA Elizabethan England (c1568–1603)',
    unitCode: 'AQA Paper 2 Sec B (8145/2B/C)',
    badgeColor: '#6b1d2f',
    lessonPageType: 'gcse_kt_3',
    keyTopics: {
      MASTER: {
        id: 'MASTER',
        title: 'Complete 28-Page Master Classroom Textbook (Parts 1–3)',
        shortTitle: '28p Master Textbook',
        period: 'c1568–1603',
        htmlUrl: '/units/aqa_elizabethan_england/textbook.html',
        pdfUrl: '/pdfs/aqa_elizabethan_england_textbook.pdf',
        spreads: makeGcse28PageMasterSpreads(
          [
            'Elizabeth I’s Background, Royal Court, Patronage & Key Ministers',
            'The Privy Council, Parliament & Local Government',
            'Difficulties of a Female Ruler: Marriage, Suitors & Propaganda',
            'Factional Rivalry, Essex’s Rebellion (1601) & Late Elizabethan Rule',
            'A ‘Golden Age’ — Living Standards, Gentry & the Great Rebuilding',
            'Culture, Pastimes & the Elizabethan Theatre',
            'Poverty, Attitudes to the Poor & the 1601 Poor Law',
            'English Sailors: Hawkins, Drake, Raleigh & Global Trade',
            'Religious Matters: The Middle Way, Jesuits & Catholic Threat',
            'The Puritan Challenge: Grindal, Whitgift & Limits of Dissent',
            'Mary, Queen of Scots: Arrival, Plots, Walsingham & Execution',
            'Conflict with Spain & the Spanish Armada (1585–1588)',
          ],
          '8145/2B/C Syllabus Directory & Chronological Spine',
        ),
      },
      KT1: {
        id: 'KT1',
        title: 'Part 1: Elizabeth’s Court and Parliament (c1568–1603)',
        shortTitle: 'Part 1: Court & Parliament (12p)',
        period: 'c1568–1603',
        htmlUrl: '/units/aqa_elizabethan_england/textbook_KT1.html',
        pdfUrl: '/pdfs/aqa_elizabethan_england_textbook_KT1.pdf',
      },
      KT2: {
        id: 'KT2',
        title: 'Part 2: Life in Elizabethan Times',
        shortTitle: 'Part 2: Life & Theatre (12p)',
        period: 'c1568–1603',
        htmlUrl: '/units/aqa_elizabethan_england/textbook_KT2.html',
        pdfUrl: '/pdfs/aqa_elizabethan_england_textbook_KT2.pdf',
      },
      KT3: {
        id: 'KT3',
        title: 'Part 3: Troubles at Home and Abroad (c1568–1603)',
        shortTitle: 'Part 3: Troubles & Armada (12p)',
        period: 'c1568–1603',
        htmlUrl: '/units/aqa_elizabethan_england/textbook_KT3.html',
        pdfUrl: '/pdfs/aqa_elizabethan_england_textbook_KT3.pdf',
      },
    },
  },

  aqa_norman_england: {
    unitTitle: 'Norman England, c1066–c1100',
    shortTitle: 'AQA Norman England (c1066–c1100)',
    unitCode: 'AQA Paper 2 Sec B (8145/2B/A)',
    badgeColor: '#1e3a8a',
    lessonPageType: 'gcse_kt_3',
    keyTopics: {
      MASTER: {
        id: 'MASTER',
        title: 'Complete 28-Page Master Classroom Textbook (Parts 1–3)',
        shortTitle: '28p Master Textbook',
        period: 'c1066–c1100',
        htmlUrl: '/units/aqa_norman_england/textbook.html',
        pdfUrl: '/pdfs/aqa_norman_england_textbook.pdf',
        spreads: makeGcse28PageMasterSpreads(
          [
            'Causes of Norman Conquest — Claimants and Claims (1066)',
            'Military Aspects — Stamford Bridge, Hastings & Tactics (1066)',
            'Establishing Control — Harrying, Castles & Revolts (1067–1075)',
            'William’s Government & William II’s Inheritance (1087–c1100)',
            'Feudalism, Landholding, Lordship & Patronage',
            'Law, Justice, Forest Laws & the Domesday Book',
            'Continuity & Change in Rural Villages (c1066–c1100)',
            'Norman Towns, Trade, Guilds & Social Consequences',
            'The Anglo-Saxon Church & Archbishop Lanfranc’s Reforms',
            'Cathedrals, Romanesque Architecture, Wealth & Education',
            'Crown, Papacy, William II Rufus & Archbishop Anselm',
            'Norman Monasticism, Cluniac Orders & Monastic Life',
          ],
          '8145/2B/A Syllabus Directory & Chronological Spine',
        ),
      },
      KT1: {
        id: 'KT1',
        title: 'Part 1: The Normans: conquest and control (c1066–c1100)',
        shortTitle: 'Part 1: Conquest & Control (12p)',
        period: 'c1066–c1100',
        htmlUrl: '/units/aqa_norman_england/textbook_KT1.html',
        pdfUrl: '/pdfs/aqa_norman_england_textbook_KT1.pdf',
      },
      KT2: {
        id: 'KT2',
        title: 'Part 2: Life under the Normans (c1066–c1100)',
        shortTitle: 'Part 2: Feudalism & Domesday (12p)',
        period: 'c1066–c1100',
        htmlUrl: '/units/aqa_norman_england/textbook_KT2.html',
        pdfUrl: '/pdfs/aqa_norman_england_textbook_KT2.pdf',
      },
      KT3: {
        id: 'KT3',
        title: 'Part 3: The Norman Church and monasticism (c1066–c1100)',
        shortTitle: 'Part 3: Church & Abbeys (12p)',
        period: 'c1066–c1100',
        htmlUrl: '/units/aqa_norman_england/textbook_KT3.html',
        pdfUrl: '/pdfs/aqa_norman_england_textbook_KT3.pdf',
      },
    },
  },

  migrants_britain: {
    unitTitle: 'Migrants in Britain, c800–present & Notting Hill, c1948–c1970',
    shortTitle: 'Migrants in Britain',
    unitCode: 'Option 13 (Paper 1 • 1HI0/13)',
    badgeColor: '#0f766e',
    lessonPageType: 'gcse_kt_4',
    keyTopics: {
      KT1: {
        id: 'KT1',
        title: 'KT1: Medieval England (c800–c1500)',
        shortTitle: 'KT1: Medieval (12p)',
        period: 'c800–c1500',
        htmlUrl: '/units/migrants_britain/textbook_medieval.html',
        pdfUrl: '/pdfs/migrants_britain_textbook_medieval.pdf',
      },
      KT2: {
        id: 'KT2',
        title: 'KT2: Early Modern England (c1500–c1700)',
        shortTitle: 'KT2: Early Modern (12p)',
        period: 'c1500–c1700',
        htmlUrl: '/units/migrants_britain/textbook_early_modern.html',
        pdfUrl: '/pdfs/migrants_britain_textbook_early_modern.pdf',
      },
      KT3: {
        id: 'KT3',
        title: 'KT3: 18th & 19th C. Britain (c1700–c1900)',
        shortTitle: 'KT3: 18th–19th C. (12p)',
        period: 'c1700–c1900',
        htmlUrl: '/units/migrants_britain/textbook_18th_19th.html',
        pdfUrl: '/pdfs/migrants_britain_textbook_18th_19th.pdf',
      },
      KT4: {
        id: 'KT4',
        title: 'KT4: Modern Britain (c1900–present)',
        shortTitle: 'KT4: Modern (12p)',
        period: 'c1900–present',
        htmlUrl: '/units/migrants_britain/textbook_modern.html',
        pdfUrl: '/pdfs/migrants_britain_textbook_modern.pdf',
      },
      KT5: {
        id: 'KT5',
        title: 'Sec A: Notting Hill (c1948–c1970)',
        shortTitle: 'KT5: Notting Hill (12p)',
        period: 'c1948–c1970',
        htmlUrl: '/units/migrants_britain/textbook_notting_hill.html',
        pdfUrl: '/pdfs/migrants_britain_textbook_notting_hill.pdf',
      },
    },
  },

  warfare_british_society: {
    unitTitle: 'Warfare and British society, c1250–present & London and the Second World War, 1939–45',
    shortTitle: 'Warfare & British Society',
    unitCode: 'Option 12 (Paper 1 • 1HI0/12)',
    badgeColor: '#b91c1c',
    lessonPageType: 'gcse_kt_4',
    keyTopics: {
      KT1: {
        id: 'KT1',
        title: 'KT1: Medieval Warfare (c1250–c1500)',
        shortTitle: 'KT1: Medieval (12p)',
        period: 'c1250–c1500',
        htmlUrl: '/units/warfare_british_society/textbook_medieval.html',
        pdfUrl: '/pdfs/warfare_british_society_textbook_medieval.pdf',
      },
      KT2: {
        id: 'KT2',
        title: 'KT2: Early Modern Warfare (c1500–c1700)',
        shortTitle: 'KT2: Early Modern (12p)',
        period: 'c1500–c1700',
        htmlUrl: '/units/warfare_british_society/textbook_early_modern.html',
        pdfUrl: '/pdfs/warfare_british_society_textbook_early_modern.pdf',
      },
      KT3: {
        id: 'KT3',
        title: 'KT3: Industrial Warfare (c1700–c1900)',
        shortTitle: 'KT3: 18th–19th C. (12p)',
        period: 'c1700–c1900',
        htmlUrl: '/units/warfare_british_society/textbook_18th_19th.html',
        pdfUrl: '/pdfs/warfare_british_society_textbook_18th_19th.pdf',
      },
      KT4: {
        id: 'KT4',
        title: 'KT4: Modern Warfare (c1900–present)',
        shortTitle: 'KT4: Modern (12p)',
        period: 'c1900–present',
        htmlUrl: '/units/warfare_british_society/textbook_modern.html',
        pdfUrl: '/pdfs/warfare_british_society_textbook_modern.pdf',
      },
      KT5: {
        id: 'KT5',
        title: 'Sec A: London & WWII (1939–45)',
        shortTitle: 'KT5: London WWII (16p)',
        period: '1939–1945',
        htmlUrl: '/units/warfare_british_society/textbook_london_ww2.html',
        pdfUrl: '/pdfs/warfare_british_society_textbook_london_ww2.pdf',
      },
    },
  },

  crime_punishment: {
    unitTitle: 'Crime and Punishment in Britain, c1000–present & Whitechapel, c1870–c1900',
    shortTitle: 'Crime & Punishment in Britain',
    unitCode: 'Option 10 (Paper 1 • 1HI0/10)',
    badgeColor: '#4338ca',
    lessonPageType: 'gcse_kt_4',
    keyTopics: {
      KT1: makeGcseFourEnquiryKtEdition(
        'crime_punishment',
        'KT1',
        'KT1: Medieval England (c1000–c1500)',
        'Key Topic 1: Crime and Punishment in Medieval England (c1000–c1500)',
        'c1000–c1500',
        [
          'Anglo-Saxon Crime, Tithings & the Saxon Wergild',
          'The Norman Conquest: Forest Laws, Murdrum & Deterrence',
          'Later Medieval Justice: Henry II, Constables & JPs',
          'Case Study: The Medieval Church — Sanctuary, Clergy & 1215',
        ],
      ),
      KT2: makeGcseFourEnquiryKtEdition(
        'crime_punishment',
        'KT2',
        'KT2: Early Modern England (c1500–c1700)',
        'Key Topic 2: Crime and Punishment in Early Modern England (c1500–c1700)',
        'c1500–c1700',
        [
          'Heresy, Treason & the Tudor Religious Rollercoaster',
          'Vagabondage, Poor Laws, Town Watchmen & Bridewells',
          'Case Study 1: Gunpowder Plotters (1605) & Bloody Code',
          'Case Study 2: Matthew Hopkins & Witch-Hunts (1645–47)',
        ],
      ),
      KT3: makeGcseFourEnquiryKtEdition(
        'crime_punishment',
        'KT3',
        'KT3: 18th & 19th C. Britain (c1700–c1900)',
        'Key Topic 3: Crime and Punishment in 18th- & 19th-Century Britain (c1700–c1900)',
        'c1700–c1900',
        [
          'Highway Robbery, Poaching & 18th-Century Smuggling',
          'Ending Witchcraft Laws (1736) & Tolpuddle Martyrs (1834)',
          'Case Study 1: Fielding Brothers, Peel’s 1829 Met & CID',
          'Case Study 2: Howard, Fry & Pentonville Prison (1842)',
        ],
      ),
      KT4: makeGcseFourEnquiryKtEdition(
        'crime_punishment',
        'KT4',
        'KT4: Modern Britain (c1900–present)',
        'Key Topic 4: Crime and Punishment in Modern Britain (c1900–present)',
        'c1900–present',
        [
          'Modern Crimes: Cybercrime, Smuggling, Driving, Race & Drugs',
          'Modern Enforcement: Forensics, 1984 DNA & Specialisation',
          'Modern Prisons, Non-Custodial & WWI/WWII COs',
          'Case Study 2: Derek Bentley (1953) & Ending the Gallows',
        ],
      ),
      KT5: makeGcseFourEnquiryKtEdition(
        'crime_punishment',
        'KT5',
        'Sec A: Whitechapel (c1870–c1900)',
        'Historic Environment: Whitechapel, c1870–c1900 — Crime, Policing & the Inner City',
        'c1870–c1900',
        [
          'Rookeries, 4d Lodging Houses, Workhouses & Peabody Estate',
          'Migration, Poverty & Tensions: Irish & Jewish Communities',
          'Policing Whitechapel: Sir Charles Warren & H Division Beats',
          'Investigative Policing in 1888: Rival Forces, Media & Sources',
        ],
      ),
      UNIFIED: {
        id: 'UNIFIED',
        title: 'Complete Course Master Textbook (28 Pages • c1000–Present & Whitechapel)',
        shortTitle: 'Master Textbook (28p)',
        period: 'c1000–Present',
        htmlUrl: '/units/crime_punishment/textbook_UNIFIED.html',
        pdfUrl: '/pdfs/crime_punishment_textbook.pdf',
        spreads: [
          { index: 0, pages: [1], label: 'Front Cover', subtitle: 'Master Course Overview & TOC', isCover: true },
          { index: 1, pages: [2, 3], label: 'Spec & Spine', subtitle: '1HI0/10 Syllabus Directory & Turning Points' },
          { index: 2, pages: [4, 5], label: 'Spread 01', subtitle: 'Anglo-Saxon Crime, Tithings & Wergild' },
          { index: 3, pages: [6, 7], label: 'Spread 02', subtitle: 'Norman Forest Laws, Henry II & JPs' },
          { index: 4, pages: [8, 9], label: 'Spread 03', subtitle: 'Medieval Church: Sanctuary, Clergy & 1215' },
          { index: 5, pages: [10, 11], label: 'Spread 04', subtitle: 'Tudor Heresy, Treason & Vagabondage' },
          { index: 6, pages: [12, 13], label: 'Spread 05', subtitle: '1605 Gunpowder Plot & Bloody Code' },
          { index: 7, pages: [14, 15], label: 'Spread 06', subtitle: 'Matthew Hopkins Witch-Hunts (1645–47)' },
          { index: 8, pages: [16, 17], label: 'Spread 07', subtitle: 'Highwaymen, Smugglers & Tolpuddle (1834)' },
          { index: 9, pages: [18, 19], label: 'Spread 08', subtitle: 'Bow Street, Peel’s 1829 Met & CID' },
          { index: 10, pages: [20, 21], label: 'Spread 09', subtitle: 'Howard, Fry & Pentonville Prison (1842)' },
          { index: 11, pages: [22, 23], label: 'Spread 10', subtitle: 'Modern Crime, 1984 DNA & Specialisation' },
          { index: 12, pages: [24, 25], label: 'Spread 11', subtitle: 'WWI/WWII COs, Bentley & Abolition (1965)' },
          { index: 13, pages: [26, 27], label: 'Spread 12', subtitle: 'Whitechapel Inner City & 1888 Policing' },
          { index: 14, pages: [28], label: 'Back Cover', subtitle: '60-Question Master Retrieval Quiz', isBackCover: true },
        ],
      },
    },
  },
  edexcel_medicine: {
    unitTitle: 'Medicine in Britain, c1250–present & The Western Front, 1914–18',
    shortTitle: 'Medicine in Britain',
    unitCode: 'Option 11 (Paper 1)',
    badgeColor: '#0284c7',
    lessonPageType: 'medicine_eras',
    keyTopics: {
      medieval: {
        id: 'medieval',
        pillLabel: 'KT1: Medieval',
        title: 'KT1: Medicine in Medieval England (c1250–c1500)',
        shortTitle: 'KT1: Medieval Medicine',
        period: 'c1250–c1500',
        htmlUrl: '/units/edexcel_medicine/textbook_medieval_PUBLISHER.html',
        pdfUrl: '/pdfs/edexcel_medicine_textbook_medieval.pdf',
        spreads: [
          { index: 0, pages: [1], label: 'Front Cover', subtitle: 'Overview & Medieval Spine', isCover: true },
          { index: 1, pages: [2, 3], label: 'KT 1.1', subtitle: 'Supernatural & Religious Explanations' },
          { index: 2, pages: [4, 5], label: 'KT 1.2', subtitle: 'Galen, Four Humours & Miasma' },
          { index: 3, pages: [6, 7], label: 'KT 1.3', subtitle: 'Prevention & Treatment: Bleeding & Purging' },
          { index: 4, pages: [8, 9], label: 'KT 1.4', subtitle: 'Care Providers & Monastic Hospitals' },
          { index: 5, pages: [10, 11], label: 'KT 1.5', subtitle: 'Case Study: The Black Death (1348–49)' },
          { index: 6, pages: [12], label: 'Back Cover', subtitle: 'Master Knowledge Retrieval Quiz', isBackCover: true },
        ],
      },
      renaissance: {
        id: 'renaissance',
        pillLabel: 'KT2: Renaissance',
        title: 'KT2: The Medical Renaissance in England (c1500–c1700)',
        shortTitle: 'KT2: Medical Renaissance',
        period: 'c1500–c1700',
        htmlUrl: '/units/edexcel_medicine/textbook_renaissance_PUBLISHER.html',
        pdfUrl: '/pdfs/edexcel_medicine_textbook_renaissance.pdf',
        spreads: [
          { index: 0, pages: [1], label: 'Front Cover', subtitle: 'Overview & Renaissance Spine', isCover: true },
          { index: 1, pages: [2, 3], label: 'KT 2.1', subtitle: 'Humanism, Printing Press & Royal Society' },
          { index: 2, pages: [4, 5], label: 'KT 2.2', subtitle: 'Thomas Sydenham & Bedside Observation' },
          { index: 3, pages: [6, 7], label: 'KT 2.3', subtitle: 'Andreas Vesalius & Anatomy (1543)' },
          { index: 4, pages: [8, 9], label: 'KT 2.4', subtitle: 'William Harvey & Blood Circulation (1628)' },
          { index: 5, pages: [10, 11], label: 'KT 2.5', subtitle: 'Case Study: Great Plague of London (1665)' },
          { index: 6, pages: [12], label: 'Back Cover', subtitle: 'Master Knowledge Retrieval Quiz', isBackCover: true },
        ],
      },
      '18th_19th': {
        id: '18th_19th',
        pillLabel: 'KT3: 18th–19th C.',
        title: 'KT3: Medicine in 18th & 19th-Century Britain (c1700–c1900)',
        shortTitle: 'KT3: 18th–19th C. Medicine',
        period: 'c1700–c1900',
        htmlUrl: '/units/edexcel_medicine/textbook_18th_19th_PUBLISHER.html',
        pdfUrl: '/pdfs/edexcel_medicine_textbook_18th_19th.pdf',
        spreads: [
          { index: 0, pages: [1], label: 'Front Cover', subtitle: 'Overview & Industrial Medicine Spine', isCover: true },
          { index: 1, pages: [2, 3], label: 'KT 3.1', subtitle: 'Pasteur\'s Germ Theory & Koch\'s Microbes' },
          { index: 2, pages: [4, 5], label: 'KT 3.2', subtitle: 'Edward Jenner & Smallpox Vaccination' },
          { index: 3, pages: [6, 7], label: 'KT 3.3', subtitle: 'Nightingale & British Hospital Reform' },
          { index: 4, pages: [8, 9], label: 'KT 3.4', subtitle: 'Simpson, Lister & Surgical Revolution' },
          { index: 5, pages: [10, 11], label: 'KT 3.5', subtitle: 'John Snow, Cholera & 1875 Public Health Act' },
          { index: 6, pages: [12], label: 'Back Cover', subtitle: 'Master Knowledge Retrieval Quiz', isBackCover: true },
        ],
      },
      modern: {
        id: 'modern',
        pillLabel: 'KT4: Modern',
        title: 'KT4: Medicine in Modern Britain (c1900–present)',
        shortTitle: 'KT4: Modern Medicine',
        period: 'c1900–present',
        htmlUrl: '/units/edexcel_medicine/textbook_modern_PUBLISHER.html',
        pdfUrl: '/pdfs/edexcel_medicine_textbook_modern.pdf',
        spreads: [
          { index: 0, pages: [1], label: 'Front Cover', subtitle: 'Overview & Modern Medicine Spine', isCover: true },
          { index: 1, pages: [2, 3], label: 'KT 4.1', subtitle: 'Genetics, DNA & Human Genome Project' },
          { index: 2, pages: [4, 5], label: 'KT 4.2', subtitle: 'Lifestyle Factors & Diagnostic Tech' },
          { index: 3, pages: [6, 7], label: 'KT 4.3', subtitle: 'Magic Bullets, High-Tech Care & The NHS' },
          { index: 4, pages: [8, 9], label: 'KT 4.4', subtitle: 'Fleming, Florey, Chain & Penicillin' },
          { index: 5, pages: [10, 11], label: 'KT 4.5', subtitle: 'Public Health & Fight Against Lung Cancer' },
          { index: 6, pages: [12], label: 'Back Cover', subtitle: 'Master Knowledge Retrieval Quiz', isBackCover: true },
        ],
      },
      western_front: {
        id: 'western_front',
        pillLabel: 'KT5: Western Front',
        title: 'Section A: The British Sector of the Western Front (1914–1918)',
        shortTitle: 'Western Front (1914–18)',
        period: '1914–1918',
        htmlUrl: '/units/edexcel_medicine/textbook_western_front_PUBLISHER.html',
        pdfUrl: '/pdfs/edexcel_medicine_textbook_western_front.pdf',
        spreads: [
          { index: 0, pages: [1], label: 'Front Cover', subtitle: 'Western Front Overview & TOC', isCover: true },
          { index: 1, pages: [2], label: 'Turning Points', subtitle: '12 Pivotal Turning Points of Trauma & Surgery' },
          { index: 2, pages: [3, 4], label: 'KT 5.1', subtitle: 'British Sector, Ypres, Somme, Arras & Cambrai' },
          { index: 3, pages: [5, 6], label: 'KT 5.2', subtitle: 'Trench Mud, Trench Foot & Trench Fever' },
          { index: 4, pages: [7, 8], label: 'KT 5.3', subtitle: 'Shrapnel, Gas Attacks & Wound Infection' },
          { index: 5, pages: [9, 10], label: 'KT 5.4', subtitle: 'Chain of Evacuation: RAP, ADS, MDS & CCS' },
          { index: 6, pages: [11, 12], label: 'KT 5.5', subtitle: 'Thomas Splint, Carrel-Dakin & Mobile X-Rays' },
          { index: 7, pages: [13, 14], label: 'KT 5.6', subtitle: 'Cambrai Blood Bank, Brain & Plastic Surgery' },
          { index: 8, pages: [15, 16], label: 'Atlas & Quiz', subtitle: 'RAMC Evacuation Atlas & Retrieval Quiz' },
        ],
      },
    },
  },

  eee: {
    unitTitle: 'Early Elizabethan England, 1558–1588',
    shortTitle: 'Early Elizabethan England',
    unitCode: 'Option B4 (Paper 2)',
    badgeColor: '#0284c7',
    lessonPageType: 'gcse_kt_4',
    keyTopics: {
      KT1: makeGcseFourEnquiryKtEdition(
        'eee',
        'KT1',
        'KT1: Queen, Gov & Religion',
        'Key Topic 1: Queen, Government & Religion (1558–69)',
        '1558–1569',
        [
          'Situation on Elizabeth\'s Accession (1558)',
          'The \'Settlement\' of Religion (1559)',
          'Challenge to the Religious Settlement',
          'The Problem of Mary, Queen of Scots (1568–69)',
        ],
      ),
      KT2: makeGcseFourEnquiryKtEdition(
        'eee',
        'KT2',
        'KT2: Challenges (1569–88)',
        'Key Topic 2: Challenges to Elizabeth at Home & Abroad (1569–88)',
        '1569–1588',
        [
          'Plots and Revolts at Home (1569–87)',
          'Relations with Spain (1569–85)',
          'Outbreak of War with Spain (1585–88)',
          'The Spanish Armada: Strategy & Defeat (1588)',
        ],
      ),
      KT3: makeGcseFourEnquiryKtEdition(
        'eee',
        'KT3',
        'KT3: Society & Exploration',
        'Key Topic 3: Elizabethan Society in the Age of Exploration (1558–88)',
        '1558–1588',
        [
          'Education and Leisure in Elizabethan England',
          'The Problem of the Poor and Vagabondage',
          'Exploration and Voyages of Discovery',
          'Raleigh and the Colonisation of Virginia',
        ],
      ),
    },
  },

  cme_new: {
    unitTitle: 'Conflict in the Middle East, 1945–1995',
    shortTitle: 'Conflict in the Middle East',
    unitCode: 'Option P5 (Paper 2)',
    badgeColor: '#0284c7',
    lessonPageType: 'cme_kt',
    keyTopics: {
      KT1: {
        id: 'KT1',
        title: 'Key Topic 1: Birth of Israel & Suez (1945–63)',
        shortTitle: 'KT1: Birth of Israel',
        period: '1945–1963',
        htmlUrl: '/units/cme_new/textbook_KT1_PUBLISHER.html',
        pdfUrl: '/pdfs/cme_new_textbook_KT1.pdf',
        spreads: [
          { index: 0, pages: [1], label: 'Front Cover', subtitle: 'Overview & Canonical TOC', isCover: true },
          { index: 1, pages: [2, 3], label: 'Dossier & Spine', subtitle: 'Key Actors & Chronological Turning Points' },
          { index: 2, pages: [4, 5], label: 'Enquiry 01', subtitle: 'Broken Promises & Imperial Borders (1915–39)' },
          { index: 3, pages: [6, 7], label: 'Enquiry 02', subtitle: 'End of the Mandate & Partition (1945–49)' },
          { index: 4, pages: [8, 9], label: 'Enquiry 03', subtitle: '1948–49 War & Palestinian Refugee Crisis' },
          { index: 5, pages: [10, 11], label: 'Enquiry 04', subtitle: 'Nasser & the 1956 Suez Crisis' },
          { index: 6, pages: [12], label: 'Back Cover', subtitle: '20-Question Retrieval Quiz', isBackCover: true },
        ],
      },
      KT2: {
        id: 'KT2',
        title: 'Key Topic 2: The Escalating Conflict (1963–73)',
        shortTitle: 'KT2: Escalating Conflict',
        period: '1963–1973',
        htmlUrl: '/units/cme_new/textbook_KT2_PUBLISHER.html',
        pdfUrl: '/pdfs/cme_new_textbook_KT2.pdf',
        spreads: [
          { index: 0, pages: [1], label: 'Front Cover', subtitle: 'Overview & Canonical TOC', isCover: true },
          { index: 1, pages: [2, 3], label: 'Dossier & Spine', subtitle: 'Key Actors & Chronological Turning Points' },
          { index: 2, pages: [4, 5], label: 'Enquiry 01', subtitle: 'Water, Raids & Road to 1967 (1964–67)' },
          { index: 3, pages: [6, 7], label: 'Enquiry 02', subtitle: 'The Six-Day War (May–June 1967)' },
          { index: 4, pages: [8, 9], label: 'Enquiry 03', subtitle: 'Occupied Territories & UN Resolution 242' },
          { index: 5, pages: [10, 11], label: 'Enquiry 04', subtitle: 'PLO, Black September & Munich (1968–72)' },
          { index: 6, pages: [12, 13], label: 'Enquiry 05', subtitle: 'War of Attrition & Yom Kippur War (1969–73)' },
          { index: 7, pages: [14, 15], label: 'Glossary & Quiz I', subtitle: 'Specification Terms & Recall Qs 1–18' },
          { index: 8, pages: [16], label: 'Back Cover', subtitle: 'Recall Quiz Part II (Qs 19–30)', isBackCover: true },
        ],
      },
      KT3: {
        id: 'KT3',
        title: 'Key Topic 3: Attempts at a Solution (1974–95)',
        shortTitle: 'KT3: Attempts at a Solution',
        period: '1974–1995',
        htmlUrl: '/units/cme_new/textbook_KT3_PUBLISHER.html',
        pdfUrl: '/pdfs/cme_new_textbook_KT3.pdf',
        spreads: [
          { index: 0, pages: [1], label: 'Front Cover', subtitle: 'Overview & Canonical TOC', isCover: true },
          { index: 1, pages: [2, 3], label: 'Dossier & Spine', subtitle: 'Key Actors & Chronological Turning Points' },
          { index: 2, pages: [4, 5], label: 'Enquiry 01', subtitle: 'Shuttle Diplomacy to Camp David (1974–79)' },
          { index: 3, pages: [6, 7], label: 'Enquiry 02', subtitle: 'Lebanon, Sabra-Shatila & First Intifada' },
          { index: 4, pages: [8, 9], label: 'Enquiry 03', subtitle: 'Madrid to the Oslo Accords (1988–95)' },
          { index: 5, pages: [10, 11], label: 'Glossary & Quiz I', subtitle: 'Specification Terms & Recall Qs 1–12' },
          { index: 6, pages: [12], label: 'Back Cover', subtitle: 'Recall Quiz Part II (Qs 13–24)', isBackCover: true },
        ],
      },
    },
  },

  richard_and_john: {
    unitTitle: 'The reigns of King Richard I and King John, 1189–1216',
    shortTitle: 'Richard I & King John',
    unitCode: 'Option B2 (Paper 2)',
    badgeColor: '#b45309',
    lessonPageType: 'gcse_kt_4',
    keyTopics: {
      KT1: makeGcseFourEnquiryKtEdition(
        'richard_and_john',
        'KT1',
        'KT1: Life & Gov in England (1189–1216)',
        'Key Topic 1: Life and government in England (1189–1216)',
        '1189–1216',
        [
          'The Feudal System & Role of the Church',
          'Kingship, Richard I & King John’s Claims',
          'Royal Government, Sheriffs & Crown Finances',
          'Countryside, Towns & Jews in Medieval England',
        ],
      ),
      KT2: makeGcseFourEnquiryKtEdition(
        'richard_and_john',
        'KT2',
        'KT2: Involvements Overseas (1189–1204)',
        'Key Topic 2: Involvements overseas (1189–1204)',
        '1189–1204',
        [
          'The Concept of Crusade & English Army',
          'Richard, Saladin, Acre, Arsuf & Jerusalem',
          'Capture, 150,000-Mark Ransom & Return',
          'Chateau Gaillard & the Loss of Normandy (1204)',
        ],
      ),
      KT3: makeGcseFourEnquiryKtEdition(
        'richard_and_john',
        'KT3',
        'KT3: King John’s Downfall (1205–16)',
        'Key Topic 3: King John’s downfall (1205–16)',
        '1205–16',
        [
          'Dispute with the Papacy & 1208–13 Interdict',
          'Baronial Fines, 1212 Plot & Bouvines (1214)',
          'Magna Carta, Rochester & Prince Louis',
          'John’s Death, 1216 Succession & William Marshal',
        ],
      ),
    },
  },

  henry_viii_ministers: {
    unitTitle: 'Henry VIII and his Ministers, 1509–40',
    shortTitle: 'Henry VIII & his Ministers',
    unitCode: 'Option B3 (Paper 2)',
    badgeColor: '#991b1b',
    lessonPageType: 'gcse_kt_4',
    keyTopics: {
      KT1: makeGcseFourEnquiryKtEdition(
        'henry_viii_ministers',
        'KT1',
        'KT1: Henry VIII & Wolsey (1509–29)',
        'Key Topic 1: Henry VIII and Wolsey (1509–29)',
        '1509–29',
        [
          'Henry VIII, Renaissance Prince (1509)',
          'Wolsey’s Rise, Reforms & Amicable Grant',
          'Wolsey’s Foreign Policy (1518–29)',
          'Catherine of Aragon, Annulment & Wolsey’s Fall',
        ],
      ),
      KT2: makeGcseFourEnquiryKtEdition(
        'henry_viii_ministers',
        'KT2',
        'KT2: Henry VIII & Cromwell (1529–40)',
        'Key Topic 2: Henry VIII and Cromwell (1529–40)',
        '1529–40',
        [
          'Cromwell’s Rise & Chief Minister Role',
          'Anne Boleyn, Jane Seymour & Anne of Cleves',
          'Cromwell’s Government, Finance & Parliament',
          'The Fall of Thomas Cromwell (1540)',
        ],
      ),
      KT3: makeGcseFourEnquiryKtEdition(
        'henry_viii_ministers',
        'KT3',
        'KT3: The Reformation & Impact (1529–40)',
        'Key Topic 3: The Reformation and its Impact (1529–40)',
        '1529–40',
        [
          'The Break with Rome & Act of Supremacy (1534)',
          'Opposition: Barton, Fisher, More & Cranmer',
          'The Dissolution of the Monasteries (1535–40)',
          'The Pilgrimage of Grace (1536)',
        ],
      ),
    },
  },

  anglo_saxon_norman: {
    unitTitle: 'Anglo-Saxon and Norman England, c1060–88',
    shortTitle: 'Anglo-Saxon & Norman England',
    unitCode: 'Option B1 (Paper 2)',
    badgeColor: '#991b1b',
    lessonPageType: 'gcse_kt_4',
    keyTopics: {
      KT1: makeGcseFourEnquiryKtEdition(
        'anglo_saxon_norman',
        'KT1',
        'KT1: Anglo-Saxon England & Conquest (1060–66)',
        'Key Topic 1: Anglo-Saxon England and the Norman Conquest (1060–66)',
        '1060–66',
        [
          'Anglo-Saxon Society, Economy & Earldoms',
          'House of Godwin & the 1066 Succession Crisis',
          'Fulford Gate & Stamford Bridge (1066)',
          'The Battle of Hastings (14 October 1066)',
        ],
      ),
      KT2: makeGcseFourEnquiryKtEdition(
        'anglo_saxon_norman',
        'KT2',
        'KT2: Securing the Kingdom (1066–87)',
        'Key Topic 2: William in Power: Securing the Kingdom (1066–87)',
        '1066–87',
        [
          'Submission of the Earls, Marchers & Castles',
          'Rebellions of 1068–71 (Exeter, York & Ely)',
          'Harrying of the North & Landholding Revolution',
          'The Revolt of the Earls (1075)',
        ],
      ),
      KT3: makeGcseFourEnquiryKtEdition(
        'anglo_saxon_norman',
        'KT3',
        'KT3: Norman England (1066–88)',
        'Key Topic 3: Norman England (1066–88)',
        '1066–88',
        [
          'The Feudal System & Norman Aristocracy',
          'Archbishop Lanfranc & Normanisation of the Church',
          'Norman Government, Forest Laws & Domesday Book',
          'William I, Bishop Odo & the 1088 Succession Crisis',
        ],
      ),
    },
  },

  spain_new_world: {
    unitTitle: 'Spain and the ‘New World’, c1490–c1555',
    shortTitle: 'Spain and the ‘New World’',
    unitCode: 'Option P1 (Paper 2)',
    badgeColor: '#c2410c',
    lessonPageType: 'gcse_kt_4',
    keyTopics: {
      KT1: makeGcseFourEnquiryKtEdition(
        'spain_new_world',
        'KT1',
        'KT1: Spain & Caribbean (c1490–1512)',
        'Key Topic 1: Spain and the ‘New World’ (c1490–1512)',
        'c1490–1512',
        [
          'Spain c1490, Isabella & Columbus',
          'First Voyage (1492) & La Navidad',
          'Tainos, Caribs, Gold & Tordesillas (1494)',
          'Santo Domingo, Smallpox & Imperial Policy',
        ],
      ),
      KT2: {
        id: 'KT2',
        title: 'Key Topic 2: The Conquistadors (1511–1528)',
        shortTitle: 'KT2: Conquistadors (1511–28)',
        period: '1511–1528',
        htmlUrl: '/units/spain_new_world/textbook_KT2_PUBLISHER.html',
        pdfUrl: '/pdfs/spain_new_world_textbook_KT2.pdf',
        spreads: [
          { index: 0, pages: [1], label: 'Front Cover', subtitle: 'Overview & Canonical TOC', isCover: true },
          { index: 1, pages: [2, 3], label: 'Dossier & Spine', subtitle: 'Key Actors & Chronological Turning Points' },
          { index: 2, pages: [4, 5], label: 'Enquiry 05', subtitle: 'Conquest of Cuba & Balboa’s Pacific Claim' },
          { index: 3, pages: [6, 7], label: 'Enquiry 06', subtitle: 'Magellan’s Voyage & the Philippines' },
          { index: 4, pages: [8, 9], label: 'Enquiry 07', subtitle: 'Cortés in Mexico (1519) & Tlaxcalans' },
          { index: 5, pages: [10, 11], label: 'Enquiry 08', subtitle: 'Fall of Tenochtitlan (1521) & Surrender' },
          { index: 6, pages: [12, 13], label: 'Enquiry 09', subtitle: 'New Spain (1523–28) & Base at Panama' },
          { index: 7, pages: [14, 15], label: 'Key Figures & Glossary', subtitle: 'People & Vocabulary Review' },
          { index: 8, pages: [16], label: 'Back Cover', subtitle: '20-Question Retrieval Quiz', isBackCover: true },
        ],
      },
      KT3: {
        id: 'KT3',
        title: 'Key Topic 3: The Spanish Empire (1528–c1555)',
        shortTitle: 'KT3: Spanish Empire (1528–55)',
        period: '1528–c1555',
        htmlUrl: '/units/spain_new_world/textbook_KT3_PUBLISHER.html',
        pdfUrl: '/pdfs/spain_new_world_textbook_KT3.pdf',
        spreads: [
          { index: 0, pages: [1], label: 'Front Cover', subtitle: 'Overview & Canonical TOC', isCover: true },
          { index: 1, pages: [2, 3], label: 'Dossier & Spine', subtitle: 'Key Actors & Chronological Turning Points' },
          { index: 2, pages: [4, 5], label: 'Enquiry 10', subtitle: 'Contact with Incas, Civil War & Pizarro' },
          { index: 3, pages: [6, 7], label: 'Enquiry 11', subtitle: 'Cajamarca, Revolt & Siege of Cuzco' },
          { index: 4, pages: [8, 9], label: 'Enquiry 12', subtitle: 'Viceroys, Encomiendas & New Laws (1542)' },
          { index: 5, pages: [10, 11], label: 'Enquiry 13', subtitle: 'Silver at Potosí, Zacatecas & La Paz' },
          { index: 6, pages: [12, 13], label: 'Enquiry 14', subtitle: 'Impact on Spain, Slavery & Government' },
          { index: 7, pages: [14, 15], label: 'Key Figures & Glossary', subtitle: 'People & Vocabulary Review' },
          { index: 8, pages: [16], label: 'Back Cover', subtitle: '20-Question Retrieval Quiz', isBackCover: true },
        ],
      },
    },
  },

  british_america: {
    unitTitle: 'British America, 1713–83: empire and revolution',
    shortTitle: 'British America (1713–83)',
    unitCode: 'Option P2 (Paper 2)',
    badgeColor: '#0369a1',
    lessonPageType: 'gcse_kt_5',
    keyTopics: {
      KT1: {
        id: 'KT1', title: 'Key Topic 1: British Settlement (1713–41)', shortTitle: 'KT1: Settlement (1713–41)', period: '1713–41',
        htmlUrl: '/units/british_america/textbook_KT1_PUBLISHER.html', pdfUrl: '/pdfs/british_america_textbook_KT1.pdf',
        spreads: [
          { index: 0, pages: [1], label: 'Front Cover', subtitle: 'Overview & Canonical TOC', isCover: true },
          { index: 1, pages: [2, 3], label: 'Spec & Spine', subtitle: 'Specification & Chronological Turning Points' },
          { index: 2, pages: [4, 5], label: 'Enquiry 01', subtitle: 'Colonial Society, Expansion & Immigration' },
          { index: 3, pages: [6, 7], label: 'Enquiry 02', subtitle: 'Atlantic Trade, Piracy & Spotswood' },
          { index: 4, pages: [8, 9], label: 'Enquiry 03', subtitle: 'Transatlantic Slavery & Plantations' },
          { index: 5, pages: [10, 11], label: 'Enquiry 04', subtitle: 'Stono (1739) & New York (1741)' },
          { index: 6, pages: [12, 13], label: 'Enquiry 05', subtitle: 'Smuggling, Customs & Fur Trade' },
          { index: 7, pages: [14, 15], label: 'Figures & Synthesis', subtitle: 'Key People, Terms & Overview' },
          { index: 8, pages: [16], label: 'Back Cover', subtitle: 'Retrieval Quiz', isBackCover: true },
        ],
      },
      KT2: {
        id: 'KT2', title: 'Key Topic 2: A Disrupted Society (1742–64)', shortTitle: 'KT2: Disrupted (1742–64)', period: '1742–64',
        htmlUrl: '/units/british_america/textbook_KT2_PUBLISHER.html', pdfUrl: '/pdfs/british_america_textbook_KT2.pdf',
        spreads: [
          { index: 0, pages: [1], label: 'Front Cover', subtitle: 'Overview & Canonical TOC', isCover: true },
          { index: 1, pages: [2, 3], label: 'Spec & Spine', subtitle: 'Specification & Chronological Turning Points' },
          { index: 2, pages: [4, 5], label: 'Enquiry 06', subtitle: 'Great Awakening & Whitefield' },
          { index: 3, pages: [6, 7], label: 'Enquiry 07', subtitle: 'Enlightenment & Benjamin Franklin' },
          { index: 4, pages: [8, 9], label: 'Enquiry 08', subtitle: 'King George’s War & Outbreak' },
          { index: 5, pages: [10, 11], label: 'Enquiry 09', subtitle: 'Pitt, Wolfe at Quebec & 1763 Peace' },
          { index: 6, pages: [12, 13], label: 'Enquiry 10', subtitle: 'Pontiac, Proclamation & Paxton Boys' },
          { index: 7, pages: [14, 15], label: 'Enquiry 11', subtitle: 'War Debt & Sugar Act (1764)' },
          { index: 8, pages: [16, 17], label: 'Figures & Synthesis', subtitle: 'Key People, Terms & Overview' },
          { index: 9, pages: [18, 19], label: 'Reading Notes', subtitle: 'Notes Canvas' },
          { index: 10, pages: [20], label: 'Back Cover', subtitle: 'Retrieval Quiz', isBackCover: true },
        ],
      },
      KT3: {
        id: 'KT3', title: 'Key Topic 3: The Loss of an Empire (1765–83)', shortTitle: 'KT3: Revolution (1765–83)', period: '1765–83',
        htmlUrl: '/units/british_america/textbook_KT3_PUBLISHER.html', pdfUrl: '/pdfs/british_america_textbook_KT3.pdf',
        spreads: [
          { index: 0, pages: [1], label: 'Front Cover', subtitle: 'Overview & Canonical TOC', isCover: true },
          { index: 1, pages: [2, 3], label: 'Spec & Spine', subtitle: 'Specification & Chronological Turning Points' },
          { index: 2, pages: [4, 5], label: 'Enquiry 12', subtitle: 'Stamp Act, Townshend & Massacre' },
          { index: 3, pages: [6, 7], label: 'Enquiry 13', subtitle: 'Tea Party, Intolerable Acts & Congress' },
          { index: 4, pages: [8, 9], label: 'Enquiry 14', subtitle: 'Common Sense, Independence & Saratoga' },
          { index: 5, pages: [10, 11], label: 'Enquiry 15', subtitle: 'British Mistakes, Yorktown & Peace' },
          { index: 6, pages: [12, 13], label: 'Enquiry 16', subtitle: 'Aftermath: Slavery, Indigenous & Loyalists' },
          { index: 7, pages: [14, 15], label: 'Figures & Synthesis', subtitle: 'Key People, Terms & Overview' },
          { index: 8, pages: [16], label: 'Back Cover', subtitle: 'Retrieval Quiz', isBackCover: true },
        ],
      },
    },
  },

  american_west: {
    unitTitle: 'The American West, c1835–c1895',
    shortTitle: 'The American West',
    unitCode: 'Option P3 (Paper 2)',
    badgeColor: '#b45309',
    lessonPageType: 'gcse_kt_4',
    keyTopics: {
      KT1: makeGcseFourEnquiryKtEdition(
        'american_west',
        'KT1',
        'KT1: Early Settlement (c1835–62)',
        'Key Topic 1: The Early Settlement of the West (c1835–c1862)',
        'c1835–c1862',
        [
          'Indigenous Peoples: Beliefs & Ways of Life',
          'Migration & Early Settlement (1836–50)',
          'Farming Problems & Mining Lawlessness',
          'Permanent Indian Frontier & 1851 Treaties',
        ],
      ),
      KT2: makeGcseFourEnquiryKtEdition(
        'american_west',
        'KT2',
        'KT2: Development of Plains (c1862–76)',
        'Key Topic 2: Development of the Plains (c1862–c1876)',
        'c1862–c1876',
        [
          'Railroads, 1862 Homestead Act & Solutions',
          'Ranching, Cowboys & Cattle Barons',
          'Law & Order in Cow Towns & Rail Settlements',
          'Plains Wars & 1868 Fort Laramie Treaty',
        ],
      ),
      KT3: makeGcseFourEnquiryKtEdition(
        'american_west',
        'KT3',
        'KT3: Conflict & Conquest (c1876–95)',
        'Key Topic 3: Later Developments in the West (c1876–c1895)',
        'c1876–c1895',
        [
          'Dry Farming, 1886–87 Winter & Exodusters',
          'Billy the Kid, OK Corral & Johnson County War',
          'Little Bighorn (1876) & Wounded Knee (1890)',
          'Buffalo Extermination, Reservations & Dawes Act',
        ],
      ),
    },
  },

  gcse_cold_war: {
    unitTitle: 'Superpower Relations and the Cold War, 1941–91',
    shortTitle: 'Superpower Relations & Cold War',
    unitCode: 'Option P4 (Paper 2)',
    badgeColor: '#1d4ed8',
    lessonPageType: 'gcse_kt_4',
    keyTopics: {
      KT1: makeGcseFourEnquiryKtEdition(
        'gcse_cold_war',
        'KT1',
        'KT1: Origins (1941–58)',
        'Key Topic 1: The Origins of the Cold War (1941–58)',
        '1941–1958',
        [
          'Grand Alliance & Wartime Conferences (1941–45)',
          'Telegrams, Satellite States & Containment (1946–48)',
          'Berlin Blockade, NATO & Arms Race (1948–55)',
          'Hungarian Uprising of 1956 (1953–58)',
        ],
      ),
      KT2: makeGcseFourEnquiryKtEdition(
        'gcse_cold_war',
        'KT2',
        'KT2: Crises (1958–70)',
        'Key Topic 2: Cold War Crises (1958–70)',
        '1958–1970',
        [
          'Berlin Crisis, Summits & Berlin Wall (1958–63)',
          'Cuba, Bay of Pigs & Thirteen Days (1959–68)',
          'Opposition & Dubček\'s Prague Spring (1968)',
          'Soviet Invasion & Brezhnev Doctrine (1968–70)',
        ],
      ),
      KT3: makeGcseFourEnquiryKtEdition(
        'gcse_cold_war',
        'KT3',
        'KT3: End of Cold War (1970–91)',
        'Key Topic 3: The End of the Cold War (1970–91)',
        '1970–1991',
        [
          'Détente: SALT 1, Helsinki & SALT 2 (1970–79)',
          'Afghanistan, Boycotts & Reagan\'s SDI (1979–85)',
          'Gorbachev\'s New Thinking & Summits (1985–89)',
          'Fall of Berlin Wall & Collapse of USSR (1989–91)',
        ],
      ),
    },
  },

  maos_china: {
    unitTitle: 'Mao’s China, 1945–76',
    shortTitle: 'Mao’s China',
    unitCode: 'Option 32 (Paper 3)',
    badgeColor: '#dc2626',
    lessonPageType: 'gcse_kt_4',
    keyTopics: {
      KT1: makeGcseFourEnquiryKtEdition(
        'maos_china',
        'KT1',
        'KT1: Establishing Rule',
        'Key Topic 1: Establishing Communist Rule, 1945–57',
        '1945–1957',
        [
          'The Civil War, 1945–49',
          'Building Communist Rule & Korean War',
          'Hundred Flowers & Anti-Rightist Campaign',
          'Mao’s Thought Reform & Party Control',
        ],
      ),
      KT2: makeGcseFourEnquiryKtEdition(
        'maos_china',
        'KT2',
        'KT2: Economy & Famine',
        'Key Topic 2: Agriculture & Industry, 1949–65',
        '1949–1965',
        [
          'Early Changes in Agriculture, 1949–57',
          'First Five-Year Plan & Soviet Aid, 1953–57',
          'The Great Leap Forward & Communes, 1958–62',
          'Famine Crisis & Economic Recovery, 1959–65',
        ],
      ),
      KT3: makeGcseFourEnquiryKtEdition(
        'maos_china',
        'KT3',
        'KT3: Cultural Revolution',
        'Key Topic 3: Cultural Revolution & Aftermath, 1966–76',
        '1966–1976',
        [
          'Reasons for the Cultural Revolution',
          'The Red Guards and the Red Terror, 1966–67',
          'Youth Exile, Lin Biao & Downfall, 1968–72',
          'Gang of Four & Mao’s Final Legacy, 1972–76',
        ],
      ),
      KT4: makeGcseFourEnquiryKtEdition(
        'maos_china',
        'KT4',
        'KT4: Life & Society',
        'Key Topic 4: Social and Cultural Changes, 1949–76',
        '1949–1976',
        [
          'Women, Marriage & Family Transformation',
          'Literacy Campaigns & Mass Education',
          'Health Care & The Barefoot Doctors',
          'Propaganda, Culture & Religious Belief',
        ],
      ),
    },
  },

  russia_soviet_union: {
    unitTitle: 'Russia and the Soviet Union, 1917–1941',
    shortTitle: 'Russia & Soviet Union',
    unitCode: 'Option 30 (Paper 3)',
    badgeColor: '#b91c1c',
    lessonPageType: 'gcse_kt_4',
    keyTopics: {
      KT1: makeGcseFourEnquiryKtEdition(
        'russia_soviet_union',
        'KT1',
        'KT1: 1917 Revolutions',
        'Key Topic 1: The Revolutions of 1917',
        '1917',
        [
          'Opposition to the Tsar (Early 1917)',
          'The February Revolution, 1917',
          'Provisional Government & Dual Control',
          'Lenin, Trotsky & the October Coup',
        ],
      ),
      KT2: makeGcseFourEnquiryKtEdition(
        'russia_soviet_union',
        'KT2',
        'KT2: Bolshevik Rule',
        'Key Topic 2: The Bolsheviks in Power (1917–24)',
        '1917–1924',
        [
          'Early Decrees & Brest-Litovsk (1917–18)',
          'The Civil War & Foreign Intervention',
          'Red Terror, War Communism & Kronstadt',
          'The NEP & Bolshevik Social Change',
        ],
      ),
      KT3: makeGcseFourEnquiryKtEdition(
        'russia_soviet_union',
        'KT3',
        'KT3: Stalin Dictatorship',
        'Key Topic 3: Stalin in Power (1924–41)',
        '1924–1941',
        [
          'Struggle for Power (1924–29)',
          'Purges, NKVD, Gulag & Show Trials',
          'Propaganda, Culture & 1936 Constitution',
          'Education, Youth & Rewriting History',
        ],
      ),
      KT4: makeGcseFourEnquiryKtEdition(
        'russia_soviet_union',
        'KT4',
        'KT4: Economy & Society',
        'Key Topic 4: Economy & Society (1924–41)',
        '1924–1941',
        [
          'Collectivisation & Famine in Ukraine',
          'Gosplan Five-Year Plans & Stakhanovites',
          'Town vs Countryside Living Standards',
          'Women, Family & Ethnic Persecution',
        ],
      ),
    },
  },

  weimar_nazi_germany: {
    unitTitle: 'Weimar and Nazi Germany, 1918–1939',
    shortTitle: 'Weimar & Nazi Germany',
    unitCode: 'Option 31 (Paper 3)',
    badgeColor: '#0284c7',
    lessonPageType: 'gcse_kt_4',
    keyTopics: {
      KT1: makeGcseFourEnquiryKtEdition(
        'weimar_nazi_germany',
        'KT1',
        'KT1: Weimar Republic',
        'Key Topic 1: The Weimar Republic (1918–29)',
        '1918–1929',
        [
          'Origins of the Republic (1918–19)',
          'Early Challenges to the Republic (1919–23)',
          'Recovery of the Republic (1924–29)',
          'Changes in Society (1924–29)',
        ],
      ),
      KT2: makeGcseFourEnquiryKtEdition(
        'weimar_nazi_germany',
        'KT2',
        'KT2: Rise of Hitler',
        'Key Topic 2: Hitler\'s Rise to Power (1919–33)',
        '1919–1933',
        [
          'Early Development of the Nazi Party (1919–22)',
          'Munich Putsch & The Lean Years (1923–29)',
          'Growth of Nazi Support (1929–32)',
          'Hitler\'s Appointment as Chancellor (1932–33)',
        ],
      ),
      KT3: makeGcseFourEnquiryKtEdition(
        'weimar_nazi_germany',
        'KT3',
        'KT3: Nazi Dictatorship',
        'Key Topic 3: Nazi Control & Dictatorship (1933–39)',
        '1933–1939',
        [
          'Creation of a Dictatorship (1933–34)',
          'The Police State and Religion (1933–39)',
          'Controlling and Influencing Attitudes',
          'Opposition, Resistance and Conformity',
        ],
      ),
      KT4: makeGcseFourEnquiryKtEdition(
        'weimar_nazi_germany',
        'KT4',
        'KT4: Life in Nazi Germany',
        'Key Topic 4: Life in Nazi Germany (1933–39)',
        '1933–1939',
        [
          'Nazi Policies Towards Women (1933–39)',
          'Nazi Policies Towards the Young (1933–39)',
          'Employment and Living Standards (1933–39)',
          'The Persecution of Minorities (1933–39)',
        ],
      ),
    },
  },

  usa: {
    unitTitle: 'The USA, 1954–75: Conflict at Home and Abroad',
    shortTitle: 'The USA, 1954–1975',
    unitCode: 'Option 33 (Paper 3)',
    badgeColor: '#0284c7',
    lessonPageType: 'gcse_kt_4',
    keyTopics: {
      KT1: makeGcseFourEnquiryKtEdition(
        'usa',
        'KT1',
        'KT1: Civil Rights (1954–60)',
        'Key Topic 1: Development of Civil Rights (1954–60)',
        '1954–1960',
        [
          'Segregation & Early Civil Rights (c.1950–54)',
          'Education: Brown v. Topeka & Little Rock',
          'The Montgomery Bus Boycott (1955–56)',
          'Southern White Resistance & The KKK',
        ],
      ),
      KT2: makeGcseFourEnquiryKtEdition(
        'usa',
        'KT2',
        'KT2: Protest & Radicalism',
        'Key Topic 2: Protest, Progress & Radicalism (1960–75)',
        '1960–1975',
        [
          'Sit-Ins, Freedom Rides & James Meredith',
          'Birmingham, Selma & 1964–65 Laws',
          'Malcolm X, Black Power & Black Panthers',
          'Urban Riots, King\'s Assassination & 1975',
        ],
      ),
      KT3: makeGcseFourEnquiryKtEdition(
        'usa',
        'KT3',
        'KT3: US in Vietnam',
        'Key Topic 3: US Involvement in the Vietnam War (1954–75)',
        '1954–1975',
        [
          'Early US Involvement & Ngo Dinh Diem',
          'Escalation Under Johnson & Gulf of Tonkin',
          'Vietcong Guerrilla Tactics vs US Warfare',
          'Tet Offensive, Nixon & Vietnamisation',
        ],
      ),
      KT4: makeGcseFourEnquiryKtEdition(
        'usa',
        'KT4',
        'KT4: Opposition & Exit',
        'Key Topic 4: Reactions & End of US Involvement (1964–75)',
        '1964–1975',
        [
          'Growing Opposition: Media, My Lai & Kent State',
          'Support for the War & \'Silent Majority\'',
          'Paris Peace Accords & Fall of Saigon',
          'Explaining US Failure in Vietnam',
        ],
      ),
    },
  },

  // =========================================================================
  // OCR GCSE ANCIENT HISTORY (J198 — 4 UNITS, 28-PAGE MASTER TEXTBOOKS)
  // =========================================================================
  ocr_persian_empire: makeGcse28PageMasterBook(
    'ocr_persian_empire',
    'The Persian Empire',
    'The Persian Empire, 559–465 BC',
    'OCR Ancient History (J198/01 Sec A)',
    '#92400e',
    '559–465 BC',
    [
      'Rise of Cyrus & Conquest of Lydia (559–c.546 BC)',
      'Conquest of Babylon & Toleration (539–538 BC)',
      'Pasargadae & Death of Cyrus (c.546–530 BC)',
      'Cambyses’ Conquest of Egypt (530–525 BC)',
      'Cambyses II, Pharaonic Rule & Culture (525–522 BC)',
      'Cambyses’ Death & Darius’ Overthrow of Bardiya (522 BC)',
      'Pacification, Royal Palaces & Administration (522–c.500 BC)',
      'Aegean, India, Scythia & Ionian Revolt (c.518–493 BC)',
      'Mardonius, Battle of Marathon & Aftermath (493–486 BC)',
      'Accession of Xerxes, Revolts & Persian Army (486–481 BC)',
      '480 BC Invasion: Thermopylae & Sack of Athens',
      'Salamis, Persepolis & Battle of Eurymedon (480–465 BC)',
    ],
    'J198/01 Syllabus Directory & Chronological Spine',
  ),

  ocr_alexander: makeGcse28PageMasterBook(
    'ocr_alexander',
    'Alexander the Great',
    'Alexander the Great, 356–323 BC',
    'OCR Ancient History (J198/01 Sec D)',
    '#1d4ed8',
    '356–323 BC',
    [
      'Youth, Olympias, Philip II & Accession (356–336 BC)',
      'Murder of Philip II & Expedition to Persia (336–334 BC)',
      'Character, Religious Beliefs & Macedonian Warfare',
      'Battle of the Granicus & Gordian Knot (334–333 BC)',
      'Siege of Tyre, Issus & Foundation Cities (333–331 BC)',
      'Gaugamela, Persian Gates & Persepolis (331–330 BC)',
      'Darius, Bessus, Parmenio & Murder of Cleitus (330–328 BC)',
      'Persian Dress, Proskynesis & Callisthenes (330–327 BC)',
      'Aornus Rock, Indus Campaign & Hyphasis Mutiny (327–325 BC)',
      'Return Journey, Susa Marriages & Army Relations (325–324 BC)',
      'Hephaestion’s Death & Royal Grief (324–323 BC)',
      'Alexander’s Death in Babylon & Competing Views (323 BC)',
    ],
    'J198/01 Syllabus Directory & Chronological Spine',
  ),

  ocr_foundations_of_rome: makeGcse28PageMasterBook(
    'ocr_foundations_of_rome',
    'Foundations of Rome',
    'The Foundations of Rome: From Kingship to Republic, 753–440 BC',
    'OCR Ancient History (J198/02 Sec A)',
    '#991b1b',
    '753–440 BC',
    [
      'Aeneas, Romulus & Archaeological Origins (c.1000–753 BC)',
      'Romulus’ Institutions, Sabines, Senate & Army (753–716 BC)',
      'Numa Pompilius, Tullus Hostilius & Ancus Marcius (715–616 BC)',
      'Tarquinius Priscus, Urban Rome & Etruscan Power (616–579 BC)',
      'Servius Tullius: Omens, Reforms & Army (578–535 BC)',
      'Tyranny of Tarquinius Superbus & Etruscan Era (534–509 BC)',
      'Expulsion of Superbus, Consulship & Senate (509 BC)',
      'Silva Arsia, Lars Porsena & Lake Regillus (509–493 BC)',
      'Patrician–Plebeian Tensions & Early Evidence (509–494 BC)',
      'Sicinius, First Secession & Plebeian Leverage (494–491 BC)',
      'Volero Publilius (471 BC) & Appius Claudius (486–470 BC)',
      'Decemvirates, Twelve Tables & 440s Reforms (462–440 BC)',
    ],
    'J198/02 Syllabus Directory & Chronological Spine',
  ),

  ocr_cleopatra: makeGcse28PageMasterBook(
    'ocr_cleopatra',
    'Cleopatra: Rome & Egypt',
    'Cleopatra: Rome and Egypt, 69–30 BC',
    'OCR Ancient History (J198/02 Sec C)',
    '#7c2d12',
    '69–30 BC',
    [
      'Family, Education, Character & Roman Clientage (69–51 BC)',
      'Accession, Civil War with Ptolemy XIII & Rivalry (51–48 BC)',
      'Meeting Caesar, Alexandrian War & Caesarion (48–47 BC)',
      'Graeco-Egyptian Persona, Isis & Archaeology',
      'Domestic Rule, Egyptian Subjects & Ambition (47–44 BC)',
      'Cleopatra’s Visit to Rome & Caesar’s Murder (46–44 BC)',
      'Mark Antony’s Position & Meeting at Tarsus (44–41 BC)',
      'Alliance, Eastern Territories & Octavia (40–35 BC)',
      'Donations of Alexandria & Breakdown with Octavian (34–32 BC)',
      'Causes of War & Preparations for Actium (32–31 BC)',
      'Battle of Actium: Roles, Outcome & Views (31 BC)',
      'Fall of Alexandria, Suicides & Significance (31–30 BC)',
    ],
    'J198/02 Syllabus Directory & Chronological Spine',
  ),
};

/**
 * Resolve exact physical textbook page/spread anchor for any lesson across all 26 units.
 */
export function getLessonTextbookLocator(unitId, lessonIndex = 0, lesson = null) {
  const unitCfg = TEXTBOOK_CATALOG[unitId];
  if (!unitCfg) return null;

  const idx = Math.max(0, Number(lessonIndex) || 0);
  const type = unitCfg.lessonPageType;

  const buildResult = (ktId, page, endPage, spreadIndex, prefixOverride = '') => {
    const ktData = unitCfg.keyTopics[ktId];
    if (!ktData) return null;
    const pageLabel = endPage && endPage !== page ? `pp. ${page}–${endPage}` : `Page ${page}`;
    const prefix = prefixOverride || (ktId === 'MAIN' ? 'Textbook' : `${ktId} Textbook`);
    return {
      unitId,
      ktId,
      page,
      endPage: endPage || page,
      pageLabel,
      fullLabel: `${prefix}: ${pageLabel}`,
      spreadIndex,
      htmlUrl: ktData.htmlUrl,
      pdfUrl: ktData.pdfUrl,
    };
  };

  if (type === 'ks1_16p_storybook') {
    const clamped = Math.min(5, idx);
    const page = 3 + clamped * 2;
    return buildResult('MAIN', page, page + 1, 1 + clamped, 'Storybook');
  }

  if (type === 'gcse_28p_master') {
    const clamped = Math.min(11, idx);
    const startPage = 4 + clamped * 2;
    return buildResult('MAIN', startPage, startPage + 1, 2 + clamped, 'Textbook');
  }

  if (type === 'ks2_12p') {
    const page = Math.min(9, idx + 4);
    const spreadIdx = Math.floor(page / 2); // 4,5 -> 2; 6,7 -> 3; 8,9 -> 4
    return buildResult('MAIN', page, page, spreadIdx, 'Textbook');
  }

  if (type === 'ks2_16p_illustrated') {
    const startPage = Math.min(12, 2 + idx * 2);
    const spreadIdx = Math.min(6, 1 + idx); // L1: pp. 2-3 (spread 1) .. L6: pp. 12-13 (spread 6)
    return buildResult('MAIN', startPage, startPage + 1, spreadIdx, 'Textbook');
  }

  if (type === 'ks2_28p_illustrated') {
    const startPage = Math.min(22, 2 + idx * 2);
    const spreadIdx = Math.min(11, 1 + idx); // L1: pp. 2-3 (spread 1) .. L11: pp. 22-23 (spread 11)
    return buildResult('MAIN', startPage, startPage + 1, spreadIdx, 'Textbook');
  }

  if (type === 'ks2_16p') {
    const page = Math.min(13, idx + 3);
    const spreadIdx = Math.floor(page / 2); // 3 -> 1; 4,5 -> 2 ... 12,13 -> 6
    return buildResult('MAIN', page, page, spreadIdx, 'Textbook');
  }

  if (type === 'ks2_20p') {
    const page = Math.min(14, idx + 4);
    const spreadIdx = Math.floor(page / 2); // 4,5 -> 2 ... 14 -> 7
    return buildResult('MAIN', page, page, spreadIdx, 'Textbook');
  }

  if (type === 'ks3_8p') {
    if (idx >= 5 || /assessment\s+masterclass|synoptic\s+assessment/i.test(lesson?.title || '')) {
      return buildResult('MAIN', 8, 8, 4, 'Textbook Quiz');
    }
    const page = idx + 3; // 3..7
    const spreadIdx = Math.floor(page / 2); // 3 -> 1; 4,5 -> 2; 6,7 -> 3
    return buildResult('MAIN', page, page, spreadIdx, 'Textbook');
  }

  if (type === 'ks3_12p') {
    const page = Math.min(9, idx + 3); // 3..9
    const spreadIdx = Math.floor(page / 2);
    return buildResult('MAIN', page, page, spreadIdx, 'Textbook');
  }

  if (type === 'ks3_16p_spreads') {
    if (idx >= 6 || /synoptic\s+assessment/i.test(lesson?.title || '')) {
      return buildResult('MAIN', 16, 16, 8, 'Textbook Quiz');
    }
    const page = 4 + idx * 2;
    return buildResult('MAIN', page, page + 1, 2 + idx, 'Textbook');
  }

  if (type === 'ks3_16p_5spreads') {
    if (idx >= 5 || /assessment|masterclass/i.test(lesson?.title || '')) {
      return buildResult('MAIN', 16, 16, 8, 'Textbook Quiz');
    }
    const page = 4 + idx * 2;
    return buildResult('MAIN', page, page + 1, 2 + idx, 'Textbook');
  }

  if (type === 'ks3_20p_7spreads') {
    if (idx >= 7 || /assessment|masterclass/i.test(lesson?.title || '')) {
      return buildResult('MAIN', 20, 20, 10, 'Textbook Quiz');
    }
    const page = 4 + idx * 2;
    return buildResult('MAIN', page, page + 1, 2 + idx, 'Textbook');
  }

  if (type === 'cme_kt') {
    if (idx <= 3) {
      const k = idx;
      return buildResult('KT1', 4 + k * 2, 5 + k * 2, 2 + k, 'KT1 Textbook');
    }
    if (idx <= 8) {
      const k = idx - 4;
      return buildResult('KT2', 4 + k * 2, 5 + k * 2, 2 + k, 'KT2 Textbook');
    }
    const k = Math.min(2, idx - 9);
    return buildResult('KT3', 4 + k * 2, 5 + k * 2, 2 + k, 'KT3 Textbook');
  }

  if (type === 'gcse_kt_4') {
    const ktNum = Math.floor(idx / 4) + 1;
    const ktId = `KT${ktNum}`;
    const k = idx % 4;
    if (!unitCfg.keyTopics[ktId]) return null;
    return buildResult(ktId, 4 + k * 2, 5 + k * 2, 2 + k, `${ktId} Textbook`);
  }

  if (type === 'medicine_eras') {
    if (idx <= 4) {
      const k = idx;
      return buildResult('medieval', 2 + k * 2, 3 + k * 2, 1 + k, 'KT1 Textbook');
    }
    if (idx <= 9) {
      const k = idx - 5;
      return buildResult('renaissance', 2 + k * 2, 3 + k * 2, 1 + k, 'KT2 Textbook');
    }
    if (idx <= 14) {
      const k = idx - 10;
      return buildResult('18th_19th', 2 + k * 2, 3 + k * 2, 1 + k, 'KT3 Textbook');
    }
    if (idx <= 19) {
      const k = idx - 15;
      return buildResult('modern', 2 + k * 2, 3 + k * 2, 1 + k, 'KT4 Textbook');
    }
    const k = Math.min(5, idx - 20);
    return buildResult('western_front', 3 + k * 2, 4 + k * 2, 2 + k, 'Western Front Textbook');
  }

  return null;
}

// Internal Cache for Parsed Textbook Documents & Unit JSON Data
const parsedBookCache = new Map();
const unitDataCache = new Map();

// Active Reader State
let currentReader = {
  unitId: 'cme_new',
  ktId: 'KT1',
  spreadIndex: 1,
  viewMode: 'dual', // 'dual' | 'single'
  userForcedMode: false,
  singlePageIndex: 2, // 1-indexed page number
  zoomLevel: 1.0,
  panX: 0,
  panY: 0,
  isAudioPlaying: false,
  isAudioPaused: false,
  audioEl: null,
  audioPlaylist: [],
  audioTrackIdx: 0,
  audioRunId: 0,
  iframeLoaded: false,
  returnView: 'lessons',
  returnLessonIndex: null,
  isOverlay: false,
  onOverlayClose: null,
};

let activeReaderKeydownHandler = null;
let activeReaderResizeHandler = null;

function getDefaultKtId(unitId) {
  const keys = Object.keys(TEXTBOOK_CATALOG[unitId]?.keyTopics || {});
  return keys[0] || 'MAIN';
}

function findSpreadIndexForPage(ktData, pageNum) {
  if (!ktData || !Array.isArray(ktData.spreads)) return 0;
  const match = ktData.spreads.find((s) => Array.isArray(s.pages) && s.pages.includes(pageNum));
  if (match) return match.index;
  if (pageNum <= 1) return 0;
  return ktData.spreads.length - 1;
}

function isMobileReaderSingleDefault() {
  if (typeof window === 'undefined') return false;
  const isPortraitNarrow = window.innerWidth < 768 && window.innerHeight >= window.innerWidth;
  return isPortraitNarrow || window.innerWidth < 900;
}

function isMobileTouchOrStandalonePrintFallback() {
  if (typeof window === 'undefined') return false;
  const isStandalone =
    Boolean(window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
    window.navigator?.standalone === true;
  const isMobileUa = /Android|iPhone|iPad|iPod/i.test(window.navigator?.userAgent || '');
  const isNarrowTouch =
    window.innerWidth < 933 && ('ontouchstart' in window || (navigator.maxTouchPoints || 0) > 0);
  const printMissing = typeof window.print !== 'function';
  return isStandalone || isMobileUa || isNarrowTouch || printMissing;
}

function showReaderToast(message, sharePayload = null) {
  const root = document.getElementById('digital-reader-root');
  if (!root) return;
  let toast = document.getElementById('reader-mobile-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'reader-mobile-toast';
    toast.className = 'reader-mobile-toast';
    root.appendChild(toast);
  }
  const canShare = Boolean(sharePayload && typeof navigator !== 'undefined' && navigator.share);
  toast.innerHTML = `
    <span><i class="fa-solid fa-file-pdf"></i> ${message}</span>
    ${canShare ? '<button type="button" id="reader-toast-share-btn" class="reader-toast-share-btn"><i class="fa-solid fa-share-nodes"></i> Share</button>' : ''}
  `;
  toast.classList.add('is-visible');
  if (canShare) {
    const shareBtn = toast.querySelector('#reader-toast-share-btn');
    if (shareBtn) {
      shareBtn.onclick = () => {
        navigator.share(sharePayload).catch(() => {});
      };
    }
  }
  clearTimeout(toast._hideTimer);
  toast._hideTimer = setTimeout(() => {
    toast.classList.remove('is-visible');
  }, 4200);
}

function openOrShareTextbookPdfFallback() {
  const unitConfig = TEXTBOOK_CATALOG[currentReader.unitId];
  const ktData = unitConfig?.keyTopics?.[currentReader.ktId];
  const pdfUrl = ktData?.pdfUrl || document.getElementById('reader-btn-download')?.getAttribute('href');
  if (!pdfUrl || pdfUrl === '#') return;
  const resolvedPdfUrl = resolvePdfUrl(pdfUrl);

  const absUrl = new URL(resolvedPdfUrl, window.location.origin).href;
  const sharePayload = {
    title: `${unitConfig?.unitTitle || 'History Textbook'} — ${ktData?.shortTitle || currentReader.ktId}`,
    url: absUrl,
  };

  const isStandalone =
    Boolean(window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
    window.navigator?.standalone === true;

  const openedWin = window.open(resolvedPdfUrl, '_blank', 'noopener');
  if (!openedWin && isStandalone && typeof navigator !== 'undefined' && navigator.share) {
    navigator.share(sharePayload).catch(() => {
      window.location.href = resolvedPdfUrl;
    });
    return;
  }
  showReaderToast('Opened high-res PDF for mobile printing or saving', sharePayload);
}

/**
 * Fetch and extract pages and CSS styles from any published textbook HTML file
 * across Unified Engine (.textbook-page), KS2 Print Suite (.tb-page), and Medicine (div.page).
 */
async function loadTextbookData(unitId, ktId) {
  const cacheKey = `${unitId}_${ktId}`;
  if (parsedBookCache.has(cacheKey)) {
    return parsedBookCache.get(cacheKey);
  }

  const unitConfig = TEXTBOOK_CATALOG[unitId];
  if (!unitConfig || !unitConfig.keyTopics[ktId]) {
    throw new Error(`Textbook configuration not found for ${unitId} (${ktId})`);
  }

  const ktData = unitConfig.keyTopics[ktId];
  const response = await fetch(ktData.htmlUrl);
  if (!response.ok) {
    throw new Error(`Failed to load textbook HTML (${response.status}) from ${ktData.htmlUrl}`);
  }

  const htmlText = await response.text();
  const parser = new DOMParser();
  const doc = parser.parseFromString(htmlText, 'text/html');

  const fontLinks = Array.from(
    doc.querySelectorAll('link[rel="stylesheet"], link[rel="preconnect"]'),
  )
    .map((el) => el.outerHTML)
    .join('\n');

  const styleContents = Array.from(doc.querySelectorAll('style'))
    .map((el) => el.textContent)
    .join('\n');

  // Support all 4 page container classes while preserving outer attributes, classes & cover gradients
  let rawPages = Array.from(doc.querySelectorAll('.a4-page'));
  if (rawPages.length === 0) {
    rawPages = Array.from(doc.querySelectorAll('.textbook-page'));
  }
  if (rawPages.length === 0) {
    rawPages = Array.from(doc.querySelectorAll('.tb-page'));
  }
  if (rawPages.length === 0) {
    rawPages = Array.from(doc.body.children).filter(
      (el) => el.classList && el.classList.contains('page'),
    );
  }
  if (rawPages.length === 0) {
    rawPages = Array.from(doc.querySelectorAll('section.page, div.page'));
  }

  const pagesHtml = rawPages.map((pageEl) => {
    const clone = pageEl.cloneNode(true);
    clone
      .querySelectorAll('.screen-toolbar, .no-print-toolbar, .print-bar')
      .forEach((t) => t.remove());
    return clone.outerHTML;
  });

  const bundle = {
    unitId,
    ktId,
    fontLinks,
    styleContents,
    pagesHtml,
    pageCount: pagesHtml.length,
    ktData,
  };

  parsedBookCache.set(cacheKey, bundle);
  return bundle;
}

/**
 * Primary View Renderer for the Dual-Spread Digital Reader
 */
export async function renderDigitalReaderView(param, targetContainer = null, options = {}) {
  const contentArea = targetContainer || document.getElementById('main-content');
  if (!contentArea) return;

  const isOverlay = Boolean(options && options.isOverlay);
  currentReader.isOverlay = isOverlay;
  currentReader.onOverlayClose =
    isOverlay && typeof options?.onClose === 'function' ? options.onClose : null;

  // Parse param: "unitId:ktId:spreadIndex:pageNum"
  let initialUnit = state.selectedUnitId && TEXTBOOK_CATALOG[state.selectedUnitId]
    ? state.selectedUnitId
    : 'cme_new';
  let initialKT = getDefaultKtId(initialUnit);
  let initialSpread = 0;
  let explicitPage = null;

  let resolvedParam = param;
  if (
    resolvedParam &&
    !String(resolvedParam).includes(':') &&
    typeof window !== 'undefined'
  ) {
    const bookParam = new URLSearchParams(window.location.search).get('book');
    if (bookParam) {
      resolvedParam = `${resolvedParam}:${bookParam}`;
    }
  }

  if (resolvedParam) {
    const parts = String(resolvedParam).split(':');
    if (parts[0] && TEXTBOOK_CATALOG[parts[0]]) {
      initialUnit = parts[0];
      initialKT = getDefaultKtId(initialUnit);
    }
    if (parts[1] && TEXTBOOK_CATALOG[initialUnit]?.keyTopics?.[parts[1]]) {
      initialKT = parts[1];
    }
    if (parts[2] !== undefined && parts[2] !== '' && !isNaN(parseInt(parts[2], 10))) {
      initialSpread = parseInt(parts[2], 10);
    }
    if (parts[3] !== undefined && parts[3] !== '' && !isNaN(parseInt(parts[3], 10))) {
      explicitPage = parseInt(parts[3], 10);
    }
  }

  const unitConfig = TEXTBOOK_CATALOG[initialUnit];
  const ktData = unitConfig.keyTopics[initialKT];
  if (!Array.isArray(ktData.spreads) || ktData.spreads.length === 0) {
    ktData.spreads = [
      { index: 0, pages: [1], label: 'Front Cover', subtitle: 'Overview & Canonical TOC', isCover: true },
      { index: 1, pages: [2, 3], label: 'Dossier & Spine', subtitle: 'Key Actors & Chronological Turning Points' },
      { index: 2, pages: [4, 5], label: 'Enquiry 01', subtitle: 'Lesson 1' },
      { index: 3, pages: [6, 7], label: 'Enquiry 02', subtitle: 'Lesson 2' },
      { index: 4, pages: [8, 9], label: 'Enquiry 03', subtitle: 'Lesson 3' },
      { index: 5, pages: [10, 11], label: 'Enquiry 04', subtitle: 'Lesson 4' },
      { index: 6, pages: [12], label: 'Back Cover', subtitle: '20-Question Retrieval Quiz', isBackCover: true },
    ];
  }
  const clampedSpread = Math.max(0, Math.min(ktData.spreads.length - 1, initialSpread));

  currentReader.unitId = initialUnit;
  currentReader.ktId = initialKT;
  currentReader.spreadIndex = explicitPage
    ? findSpreadIndexForPage(ktData, explicitPage)
    : clampedSpread;
  const activeSpreadObj = ktData.spreads[currentReader.spreadIndex] || ktData.spreads[0];
  currentReader.singlePageIndex = explicitPage || activeSpreadObj.pages[0] || 1;
  currentReader.zoomLevel = 1.0;
  currentReader.panX = 0;
  currentReader.panY = 0;
  currentReader.userForcedMode = false;

  if (isMobileReaderSingleDefault()) {
    currentReader.viewMode = 'single';
  } else {
    currentReader.viewMode = 'dual';
  }

  const ktEntries = Object.values(unitConfig.keyTopics);
  const hasMultipleEditions = ktEntries.length > 1;
  const exitBtnLabel =
    isOverlay && options?.backLabel
      ? String(options.backLabel)
      : typeof currentReader.returnLessonIndex === 'number' && currentReader.returnLessonIndex >= 0
        ? 'Back to Lesson'
        : currentReader.returnView === 'department-portal'
          ? 'Portal'
          : 'Unit';

  const rootHeightCss = isOverlay ? '100%' : 'calc(100vh - 70px)';
  const exitBtnStyle = isOverlay
    ? 'background: #ffffff; border: 1px solid #cbd5e1; color: #0f172a; border-radius: 6px; padding: 5px 12px; font-size: 0.78rem; font-weight: 800; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; transition: background-color 0.15s ease; white-space: nowrap;'
    : 'background: rgba(255, 255, 255, 0.08); border: 1px solid rgba(255, 255, 255, 0.15); color: #cbd5e1; border-radius: 6px; padding: 5px 10px; font-size: 0.76rem; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; gap: 5px; transition: all 0.15s ease; white-space: nowrap;';
  const exitBtnTitle = isOverlay ? `${exitBtnLabel} (Esc)` : 'Exit Textbook Reader';
  const spreadTitleTag = isOverlay ? 'h1' : 'div';

  contentArea.innerHTML = `
    <div id="digital-reader-root" style="display: flex; flex-direction: column; width: 100%; height: ${rootHeightCss}; max-height: ${rootHeightCss}; background: #090d16; color: #f8fafc; font-family: 'Inter', system-ui, -apple-system, sans-serif; position: relative; overflow: hidden; box-sizing: border-box;">
      
      <!-- Top Archival Navigation & Toolstrip -->
      <header style="background: rgba(15, 23, 42, 0.95); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); border-bottom: 1px solid rgba(255, 255, 255, 0.1); padding: 6px 14px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; z-index: 40; box-shadow: 0 4px 20px rgba(0,0,0,0.4); flex-shrink: 0;">
        
        <!-- Left: Back Button & Topic Selector -->
        <div style="display: flex; align-items: center; gap: 10px; flex-wrap: nowrap;">
          <button id="reader-btn-exit" type="button"${isOverlay ? ' autofocus' : ''} style="${exitBtnStyle}" title="${exitBtnTitle}">
            <i class="fa-solid fa-arrow-left" aria-hidden="true"></i> ${exitBtnLabel}
          </button>

          <div style="height: 22px; width: 1px; background: rgba(255, 255, 255, 0.15);"></div>

          <div style="display: flex; align-items: center; gap: 6px;">
            <span style="font-size: 0.62rem; font-weight: 900; letter-spacing: 0.06em; text-transform: uppercase; background: rgba(2, 132, 199, 0.2); color: #38bdf8; padding: 2px 6px; border-radius: 4px; border: 1px solid rgba(56, 189, 248, 0.35); white-space: nowrap;">
              FLIPBOOK READER
            </span>

            ${
              hasMultipleEditions
                ? `
              <div id="reader-topic-pills" style="display: flex; align-items: center; background: rgba(0, 0, 0, 0.35); padding: 2px; border-radius: 6px; border: 1px solid rgba(255, 255, 255, 0.08); gap: 3px; flex-wrap: wrap;">
                ${ktEntries
                  .map(
                    (ed) => `
                  <button type="button" data-kt="${ed.id}" class="reader-kt-pill" style="background: ${currentReader.ktId === ed.id ? '#0284c7' : 'transparent'}; color: ${currentReader.ktId === ed.id ? '#ffffff' : '#94a3b8'}; border: none; border-radius: 4px; padding: 3px 8px; font-size: 0.72rem; font-weight: 800; cursor: pointer; transition: all 0.15s ease; white-space: nowrap;">
                    ${ed.pillLabel || ed.id}
                  </button>
                `,
                  )
                  .join('')}
              </div>
            `
                : `
              <span style="font-size: 0.78rem; font-weight: 800; color: #e2e8f0; white-space: nowrap;">
                ${unitConfig.shortTitle || unitConfig.unitTitle}
              </span>
            `
            }
          </div>
        </div>

        <!-- Center: Current Spread Title & Pagination -->
        <div style="display: flex; flex-direction: column; align-items: center; text-align: center; min-width: 0; flex: 1 1 160px;">
          <div id="reader-spread-badge" style="font-size: 0.68rem; font-weight: 800; color: #38bdf8; text-transform: uppercase; letter-spacing: 0.04em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: clamp(160px, 28vw, 440px);">
            Loading Textbook...
          </div>
          <${spreadTitleTag} id="reader-spread-title" style="margin: 0; font-size: 0.86rem; font-weight: 800; color: #ffffff; letter-spacing: -0.01em; max-width: clamp(160px, 26vw, 420px); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
            Preparing Archival Spread...
          </${spreadTitleTag}>
        </div>

        <!-- Right: Audio, View Mode, Zoom & PDF Tools -->
        <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
          
          <button id="reader-btn-audio" type="button" style="background: rgba(245, 158, 11, 0.15); border: 1px solid rgba(245, 158, 11, 0.35); color: #fbbf24; border-radius: 6px; padding: 6px 12px; font-size: 0.76rem; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; transition: all 0.15s ease;" title="Read Active Page or Spread Aloud">
            <i class="fa-solid fa-volume-high"></i> <span id="reader-audio-label">${currentReader.viewMode === 'single' ? 'Read Page' : 'Read Spread'}</span>
          </button>

          <div style="display: flex; align-items: center; background: rgba(0, 0, 0, 0.35); padding: 3px; border-radius: 6px; border: 1px solid rgba(255, 255, 255, 0.08); gap: 2px;">
            <button id="reader-btn-mode-dual" type="button" style="background: ${currentReader.viewMode === 'dual' ? '#334155' : 'transparent'}; color: ${currentReader.viewMode === 'dual' ? '#ffffff' : '#94a3b8'}; border: none; border-radius: 4px; padding: 4px 8px; font-size: 0.72rem; font-weight: 700; cursor: pointer;" title="Two-Page Spread Mode">
              <i class="fa-solid fa-book-open"></i> Spread
            </button>
            <button id="reader-btn-mode-single" type="button" style="background: ${currentReader.viewMode === 'single' ? '#334155' : 'transparent'}; color: ${currentReader.viewMode === 'single' ? '#ffffff' : '#94a3b8'}; border: none; border-radius: 4px; padding: 4px 8px; font-size: 0.72rem; font-weight: 700; cursor: pointer;" title="Single Page Mode">
              <i class="fa-solid fa-file"></i> Page
            </button>
          </div>

          <div style="display: flex; align-items: center; background: rgba(0, 0, 0, 0.35); padding: 3px; border-radius: 6px; border: 1px solid rgba(255, 255, 255, 0.08); gap: 4px;">
            <button id="reader-btn-zoom-out" type="button" style="background: transparent; border: none; color: #cbd5e1; padding: 4px 8px; cursor: pointer; font-size: 0.8rem;" title="Zoom Out">-</button>
            <button id="reader-btn-zoom-fit" type="button" style="background: transparent; border: none; color: #38bdf8; padding: 2px 6px; cursor: pointer; font-size: 0.72rem; font-weight: 800;" title="Reset Zoom to Fit">FIT</button>
            <button id="reader-btn-zoom-in" type="button" style="background: transparent; border: none; color: #cbd5e1; padding: 4px 8px; cursor: pointer; font-size: 0.8rem;" title="Zoom In">+</button>
          </div>

          <button id="reader-btn-print" type="button" style="background: rgba(255, 255, 255, 0.08); border: 1px solid rgba(255, 255, 255, 0.15); color: #cbd5e1; border-radius: 6px; padding: 6px 10px; font-size: 0.76rem; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; gap: 5px;" title="Print Active Spread">
            <i class="fa-solid fa-print"></i>
          </button>
          
          <a id="reader-btn-download" href="#" target="_blank" download style="background: rgba(16, 185, 129, 0.15); border: 1px solid rgba(16, 185, 129, 0.35); color: #34d399; border-radius: 6px; padding: 6px 12px; font-size: 0.76rem; font-weight: 700; text-decoration: none; display: inline-flex; align-items: center; gap: 6px;" title="Download Official High-Res PDF">
            <i class="fa-solid fa-file-arrow-down"></i> PDF
          </a>

          <button id="reader-btn-fullscreen" type="button" style="background: rgba(255, 255, 255, 0.08); border: 1px solid rgba(255, 255, 255, 0.15); color: #cbd5e1; border-radius: 6px; width: 32px; height: 32px; font-size: 0.82rem; cursor: pointer; display: flex; align-items: center; justify-content: center;" title="Toggle Fullscreen">
            <i class="fa-solid fa-expand"></i>
          </button>

        </div>
      </header>

      <!-- Main Stage Viewport -->
      <main id="reader-viewport" style="flex: 1; min-height: 0; position: relative; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; background: radial-gradient(circle at center, #131d31 0%, #080c14 100%); overflow: hidden; touch-action: none;">
        
        <div id="reader-loader" style="position: absolute; display: flex; flex-direction: column; align-items: center; gap: 14px; color: #94a3b8; font-size: 0.95rem; font-weight: 600; z-index: 10;">
          <div style="width: 44px; height: 44px; border: 3px solid rgba(56, 189, 248, 0.2); border-top-color: #38bdf8; border-radius: 50%; animation: readerSpin 0.8s linear infinite;"></div>
          <span>Loading Classroom Textbook...</span>
        </div>

        <button id="reader-arrow-prev" type="button" style="position: absolute; left: 16px; top: 50%; transform: translateY(-50%); width: 48px; height: 48px; border-radius: 50%; background: rgba(15, 23, 42, 0.75); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); border: 1px solid rgba(255, 255, 255, 0.15); color: #ffffff; font-size: 1.25rem; display: flex; align-items: center; justify-content: center; cursor: pointer; z-index: 30; transition: all 0.2s ease; box-shadow: 0 4px 16px rgba(0,0,0,0.5);" title="Previous Spread (Left Arrow)">
          <i class="fa-solid fa-chevron-left"></i>
        </button>

        <button id="reader-arrow-next" type="button" style="position: absolute; right: 16px; top: 50%; transform: translateY(-50%); width: 48px; height: 48px; border-radius: 50%; background: rgba(15, 23, 42, 0.75); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); border: 1px solid rgba(255, 255, 255, 0.15); color: #ffffff; font-size: 1.25rem; display: flex; align-items: center; justify-content: center; cursor: pointer; z-index: 30; transition: all 0.2s ease; box-shadow: 0 4px 16px rgba(0,0,0,0.5);" title="Next Spread (Right Arrow)">
          <i class="fa-solid fa-chevron-right"></i>
        </button>

        <iframe id="readerStageIframe" src="about:blank" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: none; background: transparent; opacity: 0; transition: opacity 0.25s ease; z-index: 5;"></iframe>

      </main>

      <!-- Bottom Filmstrip -->
      <footer style="background: rgba(15, 23, 42, 0.95); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); border-top: 1px solid rgba(255, 255, 255, 0.1); padding: 8px 16px; display: flex; align-items: center; justify-content: center; z-index: 40; box-shadow: 0 -4px 20px rgba(0,0,0,0.3); flex-shrink: 0;">
        <div id="reader-filmstrip" style="display: flex; align-items: center; gap: 8px; overflow-x: auto; max-width: 100%; padding: 4px 2px; scrollbar-width: thin;"></div>
      </footer>

      <style>
        #digital-reader-root:fullscreen,
        #digital-reader-root:-webkit-full-screen {
          height: 100vh !important;
          max-height: 100vh !important;
          height: 100dvh !important;
          max-height: 100dvh !important;
        }
        @media (max-width: 932px) {
          #reader-btn-fullscreen {
            display: none !important;
          }
        }
        @keyframes readerSpin {
          to { transform: rotate(360deg); }
        }
        .reader-kt-pill:hover {
          color: #ffffff !important;
          background: rgba(255, 255, 255, 0.1) !important;
        }
        .reader-filmstrip-tab {
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 6px 12px;
          border-radius: 6px;
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid rgba(255, 255, 255, 0.08);
          color: #94a3b8;
          font-size: 0.72rem;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.15s ease;
          white-space: nowrap;
          user-select: none;
        }
        .reader-filmstrip-tab:hover {
          background: rgba(255, 255, 255, 0.1);
          color: #f8fafc;
          border-color: rgba(255, 255, 255, 0.2);
        }
        .reader-filmstrip-tab.active {
          background: #0284c7;
          border-color: #38bdf8;
          color: #ffffff;
          box-shadow: 0 2px 10px rgba(2, 132, 199, 0.4);
        }
        .reader-filmstrip-tab.active span.badge {
          background: #ffffff;
          color: #0369a1;
        }
        #reader-arrow-prev:hover, #reader-arrow-next:hover {
          background: #0284c7 !important;
          border-color: #38bdf8 !important;
          transform: translateY(-50%) scale(1.08) !important;
        }
        @keyframes pulseEqualizer {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.75; transform: scale(1.04); }
        }
        .audio-playing {
          animation: pulseEqualizer 1.5s ease-in-out infinite;
          background: #d97706 !important;
          color: #ffffff !important;
          border-color: #f59e0b !important;
        }
      </style>
    </div>
  `;

  attachReaderEvents(options);
  await loadAndDisplaySpread();
}

function attachReaderEvents(options = {}) {
  const btnExit = document.getElementById('reader-btn-exit');
  if (btnExit) {
    btnExit.onclick = () => {
      stopAudioNarration();
      if (typeof options?.onClose === 'function') {
        options.onClose();
        return;
      }
      const targetUnit = currentReader.unitId;
      const savedLessonIdx = currentReader.returnLessonIndex;
      const savedView = currentReader.returnView;
      currentReader.returnLessonIndex = null;
      currentReader.returnView = 'lessons';

      if (savedView === 'department-portal' && window.switchView) {
        window.switchView('department-portal');
        return;
      }
      if (window.switchView) {
        Promise.resolve(window.switchView('lessons', targetUnit)).then(() => {
          if (
            typeof savedLessonIdx === 'number' &&
            savedLessonIdx >= 0 &&
            typeof window.viewLessonDetail === 'function'
          ) {
            setTimeout(() => {
              window.viewLessonDetail(savedLessonIdx);
            }, 60);
          }
        });
      }
    };
  }

  const topicPills = document.querySelectorAll('.reader-kt-pill');
  topicPills.forEach((pill) => {
    pill.onclick = async () => {
      const kt = pill.dataset.kt;
      if (kt && kt !== currentReader.ktId) {
        stopAudioNarration();
        currentReader.ktId = kt;
        currentReader.spreadIndex = 0;
        currentReader.singlePageIndex = 1;
        updateTopicPillsUI();
        await loadAndDisplaySpread();
      }
    };
  });

  const btnPrev = document.getElementById('reader-arrow-prev');
  const btnNext = document.getElementById('reader-arrow-next');
  if (btnPrev) btnPrev.onclick = () => navigateSpread(-1);
  if (btnNext) btnNext.onclick = () => navigateSpread(1);

  const btnDual = document.getElementById('reader-btn-mode-dual');
  const btnSingle = document.getElementById('reader-btn-mode-single');
  const syncModeButtonsUI = () => {
    const isDual = currentReader.viewMode === 'dual';
    if (btnDual) {
      btnDual.style.background = isDual ? '#334155' : 'transparent';
      btnDual.style.color = isDual ? '#ffffff' : '#94a3b8';
    }
    if (btnSingle) {
      btnSingle.style.background = !isDual ? '#334155' : 'transparent';
      btnSingle.style.color = !isDual ? '#ffffff' : '#94a3b8';
    }
    if (!currentReader.isAudioPlaying) {
      const audioLabel = document.getElementById('reader-audio-label');
      if (audioLabel) audioLabel.textContent = isDual ? 'Read Spread' : 'Read Page';
    }
  };
  if (btnDual) {
    btnDual.onclick = () => {
      currentReader.userForcedMode = true;
      if (currentReader.viewMode !== 'dual') {
        currentReader.viewMode = 'dual';
        const ktData = TEXTBOOK_CATALOG[currentReader.unitId]?.keyTopics?.[currentReader.ktId];
        if (ktData) {
          currentReader.spreadIndex = findSpreadIndexForPage(ktData, currentReader.singlePageIndex);
        }
        syncModeButtonsUI();
        renderSpreadInIframe();
      }
    };
  }
  if (btnSingle) {
    btnSingle.onclick = () => {
      currentReader.userForcedMode = true;
      if (currentReader.viewMode !== 'single') {
        currentReader.viewMode = 'single';
        syncModeButtonsUI();
        renderSpreadInIframe();
      }
    };
  }

  const btnZoomIn = document.getElementById('reader-btn-zoom-in');
  const btnZoomOut = document.getElementById('reader-btn-zoom-out');
  const btnZoomFit = document.getElementById('reader-btn-zoom-fit');

  if (btnZoomIn) {
    btnZoomIn.onclick = () => {
      currentReader.zoomLevel = Math.min(currentReader.zoomLevel + 0.2, 3.2);
      applyIframeZoom();
    };
  }
  if (btnZoomOut) {
    btnZoomOut.onclick = () => {
      currentReader.zoomLevel = Math.max(currentReader.zoomLevel - 0.2, 0.5);
      if (currentReader.zoomLevel <= 1.02) {
        currentReader.panX = 0;
        currentReader.panY = 0;
      }
      applyIframeZoom();
    };
  }
  if (btnZoomFit) {
    btnZoomFit.onclick = () => {
      currentReader.zoomLevel = 1.0;
      currentReader.panX = 0;
      currentReader.panY = 0;
      applyIframeZoom(true);
    };
  }

  const btnAudio = document.getElementById('reader-btn-audio');
  if (btnAudio) {
    btnAudio.onclick = () => toggleAudioNarration();
  }

  const btnPrint = document.getElementById('reader-btn-print');
  if (btnPrint) {
    btnPrint.onclick = () => {
      const iframe = document.getElementById('readerStageIframe');
      const canPrintIframe =
        iframe &&
        iframe.contentWindow &&
        typeof iframe.contentWindow.print === 'function' &&
        !isMobileTouchOrStandalonePrintFallback();
      if (!canPrintIframe) {
        openOrShareTextbookPdfFallback();
        return;
      }
      try {
        iframe.contentWindow.focus();
        iframe.contentWindow.print();
      } catch (e) {
        openOrShareTextbookPdfFallback();
      }
    };
  }

  const btnFullscreen = document.getElementById('reader-btn-fullscreen');
  if (btnFullscreen) {
    btnFullscreen.onclick = () => {
      const root = document.getElementById('digital-reader-root');
      const isMobileViewport = typeof window !== 'undefined' && window.innerWidth <= 932;
      if (!document.fullscreenElement) {
        if (!isMobileViewport && root && root.requestFullscreen) {
          root.requestFullscreen().catch(() => {});
        }
      } else if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    };
  }

  const readerViewport = document.getElementById('reader-viewport');
  if (readerViewport) {
    bindZoomAndPanGestures(readerViewport);
  }

  if (!window.__hhReaderFullscreenBound) {
    window.__hhReaderFullscreenBound = true;
    document.addEventListener('fullscreenchange', () => {
      if (!document.getElementById('digital-reader-root')) return;
      setTimeout(() => applyIframeZoom(currentReader.zoomLevel <= 1.02), 60);
    });
  }

  activeReaderKeydownHandler = (e) => {
    if (!document.getElementById('digital-reader-root')) return;

    if (e.key === 'ArrowRight' || e.key === 'PageDown') {
      e.preventDefault();
      navigateSpread(1);
    } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
      e.preventDefault();
      navigateSpread(-1);
    } else if (e.key === ' ' && !e.target.matches('input, textarea, button, a')) {
      e.preventDefault();
      navigateSpread(1);
    } else if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey && !e.altKey) {
      if (btnFullscreen) btnFullscreen.click();
    } else if (
      e.key === 'Escape' &&
      document.fullscreenElement &&
      document.fullscreenElement === document.getElementById('digital-reader-root')
    ) {
      document.exitFullscreen();
    }
  };
  window.onkeydown = activeReaderKeydownHandler;

  activeReaderResizeHandler = () => {
    if (!document.getElementById('digital-reader-root')) return;
    if (!currentReader.userForcedMode) {
      const wantSingle = isMobileReaderSingleDefault();
      const targetMode = wantSingle ? 'single' : 'dual';
      if (currentReader.viewMode !== targetMode) {
        currentReader.viewMode = targetMode;
        syncModeButtonsUI();
        renderSpreadInIframe();
        return;
      }
    }
    applyIframeZoom(true);
  };
  window.onresize = activeReaderResizeHandler;
}

function updateTopicPillsUI() {
  const topicPills = document.querySelectorAll('.reader-kt-pill');
  topicPills.forEach((pill) => {
    const isTarget = pill.dataset.kt === currentReader.ktId;
    pill.style.background = isTarget ? '#0284c7' : 'transparent';
    pill.style.color = isTarget ? '#ffffff' : '#94a3b8';
  });
}

function navigateSpread(direction) {
  stopAudioNarration();
  currentReader.zoomLevel = 1.0;
  currentReader.panX = 0;
  currentReader.panY = 0;

  const unitConfig = TEXTBOOK_CATALOG[currentReader.unitId];
  const ktData = unitConfig.keyTopics[currentReader.ktId];
  const maxSpread = ktData.spreads.length - 1;

  if (currentReader.viewMode === 'single') {
    const cacheKey = `${currentReader.unitId}_${currentReader.ktId}`;
    const lastPages = ktData.spreads[maxSpread].pages;
    const maxPages = parsedBookCache.get(cacheKey)?.pageCount || lastPages[lastPages.length - 1] || 12;
    const newPage = currentReader.singlePageIndex + direction;
    if (newPage >= 1 && newPage <= maxPages) {
      currentReader.singlePageIndex = newPage;
      currentReader.spreadIndex = findSpreadIndexForPage(ktData, newPage);
      renderSpreadInIframe();
    }
  } else {
    const newSpread = currentReader.spreadIndex + direction;
    if (newSpread >= 0 && newSpread <= maxSpread) {
      currentReader.spreadIndex = newSpread;
      currentReader.singlePageIndex = ktData.spreads[newSpread].pages[0] || 1;
      renderSpreadInIframe();
    }
  }
}

async function loadAndDisplaySpread() {
  const loader = document.getElementById('reader-loader');
  const iframe = document.getElementById('readerStageIframe');
  if (loader) loader.style.display = 'flex';
  if (iframe) iframe.style.opacity = '0';

  try {
    const bundle = await loadTextbookData(currentReader.unitId, currentReader.ktId);

    const btnDownload = document.getElementById('reader-btn-download');
    if (btnDownload) {
      if (canAccessUnitPdfs(currentReader.unitId)) {
        btnDownload.href = resolvePdfUrl(bundle.ktData.pdfUrl);
        const dlSuffix = currentReader.ktId === 'MAIN' ? '' : `_${currentReader.ktId}`;
        btnDownload.download = `${currentReader.unitId}_textbook${dlSuffix}.pdf`;
        btnDownload.style.display = 'inline-flex';
      } else {
        btnDownload.removeAttribute('href');
        btnDownload.style.display = 'none';
      }
    }

    renderFilmstrip(bundle.ktData);
    renderSpreadInIframe(bundle);
  } catch (err) {
    console.error('Failed to render textbook spread:', err);
    if (loader) {
      loader.innerHTML = `
        <i class="fa-solid fa-triangle-exclamation" style="color: #ef4444; font-size: 2rem;"></i>
        <span style="color: #f87171;">Failed to load textbook: ${err.message}</span>
        <button type="button" id="reader-btn-retry" style="background: #0284c7; color: #fff; border: none; padding: 6px 14px; border-radius: 4px; font-weight: 700; cursor: pointer;">
          Retry Loading
        </button>
      `;
      const retryBtn = loader.querySelector('#reader-btn-retry');
      if (retryBtn) {
        retryBtn.onclick = () => loadAndDisplaySpread();
      }
    }
  }
}

function renderFilmstrip(ktData) {
  const filmstrip = document.getElementById('reader-filmstrip');
  if (!filmstrip) return;

  filmstrip.innerHTML = ktData.spreads
    .map((spread) => {
      const isActive = spread.index === currentReader.spreadIndex;
      const pageLabel =
        spread.pages.length === 1
          ? `p. ${spread.pages[0]}`
          : `pp. ${spread.pages[0]}–${spread.pages[1]}`;

      return `
      <div class="reader-filmstrip-tab ${isActive ? 'active' : ''}" data-index="${spread.index}" onclick="window.jumpToSpread(${spread.index})">
        <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 2px;">
          <span style="font-size: 0.62rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em;">${spread.label}</span>
          <span class="badge" style="font-size: 0.6rem; font-weight: 800; padding: 1px 4px; border-radius: 2px; background: rgba(255, 255, 255, 0.15); color: inherit;">
            ${pageLabel}
          </span>
        </div>
        <span style="font-size: 0.68rem; opacity: 0.85; max-width: 155px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
          ${spread.subtitle}
        </span>
      </div>
    `;
    })
    .join('');
}

window.jumpToSpread = function (index) {
  stopAudioNarration();
  currentReader.zoomLevel = 1.0;
  currentReader.panX = 0;
  currentReader.panY = 0;
  const ktData = TEXTBOOK_CATALOG[currentReader.unitId]?.keyTopics?.[currentReader.ktId];
  currentReader.spreadIndex = index;
  currentReader.singlePageIndex = ktData?.spreads?.[index]?.pages?.[0] || (index === 0 ? 1 : index * 2);
  renderSpreadInIframe();
};

function renderSpreadInIframe(preloadedBundle = null) {
  const cacheKey = `${currentReader.unitId}_${currentReader.ktId}`;
  const bundle = preloadedBundle || parsedBookCache.get(cacheKey);
  if (!bundle) return;

  const iframe = document.getElementById('readerStageIframe');
  const loader = document.getElementById('reader-loader');
  const spreadTitleEl = document.getElementById('reader-spread-title');
  const spreadBadgeEl = document.getElementById('reader-spread-badge');
  const btnPrev = document.getElementById('reader-arrow-prev');
  const btnNext = document.getElementById('reader-arrow-next');

  if (!iframe) return;

  const ktData = bundle.ktData;
  const currentSpread = ktData.spreads[currentReader.spreadIndex] || ktData.spreads[0];
  const isOnePageSpread = currentSpread.pages.length === 1;

  if (spreadBadgeEl) {
    if (currentReader.viewMode === 'single') {
      spreadBadgeEl.textContent = `${bundle.ktData.shortTitle} • Page ${currentReader.singlePageIndex} of ${bundle.pageCount}`;
    } else {
      spreadBadgeEl.textContent = `${bundle.ktData.shortTitle} • ${isOnePageSpread ? `Page ${currentSpread.pages[0]}` : `Pages ${currentSpread.pages[0]}–${currentSpread.pages[1]}`} of ${bundle.pageCount}`;
    }
  }
  if (spreadTitleEl) {
    spreadTitleEl.textContent = currentSpread.subtitle;
  }

  if (btnPrev) {
    const isFirst =
      currentReader.viewMode === 'single'
        ? currentReader.singlePageIndex <= 1
        : currentReader.spreadIndex <= 0;
    btnPrev.style.opacity = isFirst ? '0.3' : '1';
    btnPrev.style.pointerEvents = isFirst ? 'none' : 'auto';
  }
  if (btnNext) {
    const isLast =
      currentReader.viewMode === 'single'
        ? currentReader.singlePageIndex >= bundle.pageCount
        : currentReader.spreadIndex >= ktData.spreads.length - 1;
    btnNext.style.opacity = isLast ? '0.3' : '1';
    btnNext.style.pointerEvents = isLast ? 'none' : 'auto';
  }

  const tabs = document.querySelectorAll('.reader-filmstrip-tab');
  tabs.forEach((tab) => {
    const idx = parseInt(tab.dataset.index, 10);
    if (idx === currentReader.spreadIndex) tab.classList.add('active');
    else tab.classList.remove('active');
  });

  let leftPageContent = '';
  let rightPageContent = '';
  let isSingleCard = false;

  if (currentReader.viewMode === 'single') {
    const pIndex = Math.max(0, Math.min(bundle.pageCount - 1, currentReader.singlePageIndex - 1));
    rightPageContent = bundle.pagesHtml[pIndex] || '';
    isSingleCard = true;
  } else if (isOnePageSpread) {
    const pIndex = Math.max(0, Math.min(bundle.pageCount - 1, (currentSpread.pages[0] || 1) - 1));
    rightPageContent = bundle.pagesHtml[pIndex] || '';
    isSingleCard = true;
  } else {
    const leftPageNum = currentSpread.pages[0];
    const rightPageNum = currentSpread.pages[1];
    leftPageContent = bundle.pagesHtml[leftPageNum - 1] || '';
    rightPageContent = bundle.pagesHtml[rightPageNum - 1] || '';
    isSingleCard = false;
  }

  const baseHref = new URL(bundle.ktData.htmlUrl, window.location.origin).href;

  const iframeDocHtml = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <base href="${baseHref}">
      ${bundle.fontLinks}
      <style>
        ${bundle.styleContents}

        *, *:before, *:after { box-sizing: border-box; }

        html, body {
          margin: 0 !important;
          padding: 0 !important;
          width: 100% !important;
          height: 100% !important;
          background: transparent !important;
          overflow: hidden !important;
          touch-action: none !important;
          display: flex !important;
          justify-content: center !important;
          align-items: center !important;
          user-select: text;
        }

        #spread-scaler-stage {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 10px;
          transform-origin: center center;
          transition: transform 0.16s cubic-bezier(0.16, 1, 0.3, 1);
          will-change: transform;
        }
        #spread-scaler-stage.is-gesturing {
          transition: none !important;
        }

        .page-card {
          width: 210mm;
          height: 297mm;
          max-height: 297mm;
          background: #ffffff;
          padding: 0 !important;
          position: relative;
          overflow: hidden;
          flex-shrink: 0;
          box-sizing: border-box;
        }

        .page-card.left-page {
          box-shadow: -12px 20px 45px rgba(0, 0, 0, 0.55);
          border-radius: 4px 2px 2px 4px;
        }
        .page-card.left-page::after {
          content: '';
          position: absolute;
          top: 0;
          right: 0;
          bottom: 0;
          width: 22px;
          background: linear-gradient(to left, rgba(15, 23, 42, 0.12), transparent);
          pointer-events: none;
          z-index: 20;
        }

        .page-card.right-page {
          box-shadow: 12px 20px 45px rgba(0, 0, 0, 0.55);
          border-radius: 2px 4px 4px 2px;
        }
        .page-card.right-page::after {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          bottom: 0;
          width: 22px;
          background: linear-gradient(to right, rgba(15, 23, 42, 0.12), transparent);
          pointer-events: none;
          z-index: 20;
        }

        .page-card.single-page {
          box-shadow: 0 25px 55px rgba(0, 0, 0, 0.65);
          border-radius: 6px;
        }

        /* Let all 4 textbook page families render with native padding, covers & flexbox */
        .page-card > .a4-page,
        .page-card > .textbook-page,
        .page-card > .tb-page,
        .page-card > .page {
          width: 210mm !important;
          height: 297mm !important;
          min-height: 297mm !important;
          max-height: 297mm !important;
          margin: 0 !important;
          box-shadow: none !important;
          page-break-after: unset !important;
          break-after: unset !important;
        }
      </style>
    </head>
    <body>
      <div id="spread-scaler-stage">
        ${leftPageContent ? `<div class="page-card left-page">${leftPageContent}</div>` : ''}
        ${rightPageContent ? `<div class="page-card ${isSingleCard ? 'single-page' : 'right-page'}">${rightPageContent}</div>` : ''}
      </div>
    </body>
    </html>
  `;

  let settled = false;
  const onIframeReady = () => {
    if (settled) return;
    settled = true;
    try {
      const doc = iframe.contentDocument;
      if (doc) {
        // Gentle screen auto-fit guard for KS2 .tb-page single-column reading pages
        doc.querySelectorAll('.page-card > .tb-page').forEach((pg) => {
          let steps = 0;
          while (pg.scrollHeight > pg.clientHeight + 2 && steps < 8) {
            steps++;
            const scale = 1 - steps * 0.02;
            pg.querySelectorAll('.prose-para, .single-reading-col p').forEach((p) => {
              p.style.fontSize = `${(12 * scale).toFixed(2)}pt`;
              p.style.lineHeight = `${Math.max(1.42, 1.62 - steps * 0.025).toFixed(2)}`;
            });
          }
        });
      }
    } catch (e) {}

    if (loader) loader.style.display = 'none';
    iframe.style.opacity = '1';
    currentReader.iframeLoaded = true;
    applyIframeZoom(true);

    try {
      const doc = iframe.contentDocument;
      const win = iframe.contentWindow;
      if (doc) {
        bindZoomAndPanGestures(doc);
        doc.addEventListener('keydown', (e) => {
          if (e.key === 'Escape') {
            if (
              document.fullscreenElement &&
              document.fullscreenElement === document.getElementById('digital-reader-root')
            ) {
              document.exitFullscreen();
            } else if (currentReader.isOverlay && typeof currentReader.onOverlayClose === 'function') {
              e.preventDefault();
              currentReader.onOverlayClose();
            }
          } else if (e.key === 'ArrowRight' || e.key === 'PageDown') {
            e.preventDefault();
            navigateSpread(1);
          } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
            e.preventDefault();
            navigateSpread(-1);
          }
        });
      }
      if (win && isMobileTouchOrStandalonePrintFallback()) {
        win.print = () => openOrShareTextbookPdfFallback();
      }
    } catch (e) {}
  };

  // Bind onload BEFORE assigning srcdoc so fast/cached loads can never race past the handler
  iframe.onload = onIframeReady;
  iframe.srcdoc = iframeDocHtml;

  // Fallback reveal if onload is delayed by an external stylesheet/asset after DOM is ready
  setTimeout(() => {
    if (settled) return;
    try {
      if (iframe.contentDocument && iframe.contentDocument.querySelector('.page-card')) {
        onIframeReady();
      }
    } catch (e) {}
  }, 3000);
}

/**
 * Bind two-finger touchscreen pinch-to-zoom, laptop trackpad pinch (Ctrl+Wheel),
 * double-tap/double-click quick zoom, drag-to-pan when zoomed, and swipe-to-turn-page.
 * Works identically in normal view AND native Fullscreen mode.
 */
function bindZoomAndPanGestures(targetEl) {
  if (!targetEl || targetEl.__hhZoomGesturesBound) return;
  targetEl.__hhZoomGesturesBound = true;

  let isPinching = false;
  let isPanningTouch = false;
  let isPanningMouse = false;
  let pinchStartDist = 0;
  let pinchStartZoom = 1.0;
  let pinchStartMidX = 0;
  let pinchStartMidY = 0;
  let pinchStartPanX = 0;
  let pinchStartPanY = 0;

  let singleStartX = 0;
  let singleStartY = 0;
  let panOriginX = 0;
  let panOriginY = 0;
  let lastTapTime = 0;

  const setGesturing = (active) => {
    const iframe = document.getElementById('readerStageIframe');
    const stage = iframe?.contentDocument?.getElementById('spread-scaler-stage');
    if (stage) stage.classList.toggle('is-gesturing', Boolean(active));
  };

  // 1. Touch: Two-finger Pinch-to-Zoom + One-finger Pan (zoomed) / Swipe (unzoomed) + Double-Tap Zoom
  targetEl.addEventListener(
    'touchstart',
    (e) => {
      if (!e.touches) return;
      if (e.touches.length === 2) {
        e.preventDefault();
        isPinching = true;
        isPanningTouch = false;
        const t0 = e.touches[0];
        const t1 = e.touches[1];
        pinchStartDist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY) || 1;
        pinchStartZoom = currentReader.zoomLevel;
        pinchStartMidX = (t0.clientX + t1.clientX) / 2;
        pinchStartMidY = (t0.clientY + t1.clientY) / 2;
        pinchStartPanX = currentReader.panX;
        pinchStartPanY = currentReader.panY;
        setGesturing(true);
      } else if (e.touches.length === 1) {
        isPinching = false;
        singleStartX = e.touches[0].clientX;
        singleStartY = e.touches[0].clientY;
        if (currentReader.zoomLevel > 1.02) {
          isPanningTouch = true;
          panOriginX = currentReader.panX;
          panOriginY = currentReader.panY;
          setGesturing(true);
        } else {
          isPanningTouch = false;
        }
      }
    },
    { passive: false },
  );

  targetEl.addEventListener(
    'touchmove',
    (e) => {
      if (!e.touches) return;
      if (isPinching && e.touches.length === 2) {
        e.preventDefault();
        const t0 = e.touches[0];
        const t1 = e.touches[1];
        const dist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY) || 1;
        const midX = (t0.clientX + t1.clientX) / 2;
        const midY = (t0.clientY + t1.clientY) / 2;
        const nextZoom = Math.max(0.6, Math.min(3.2, pinchStartZoom * (dist / pinchStartDist)));
        currentReader.zoomLevel = nextZoom;
        if (nextZoom <= 1.02) {
          currentReader.panX = 0;
          currentReader.panY = 0;
        } else {
          currentReader.panX = pinchStartPanX + (midX - pinchStartMidX);
          currentReader.panY = pinchStartPanY + (midY - pinchStartMidY);
        }
        applyIframeZoom(false, true);
      } else if (isPanningTouch && e.touches.length === 1 && currentReader.zoomLevel > 1.02) {
        e.preventDefault();
        currentReader.panX = panOriginX + (e.touches[0].clientX - singleStartX);
        currentReader.panY = panOriginY + (e.touches[0].clientY - singleStartY);
        applyIframeZoom(false, true);
      }
    },
    { passive: false },
  );

  targetEl.addEventListener(
    'touchend',
    (e) => {
      if (isPinching) {
        if (!e.touches || e.touches.length < 2) {
          isPinching = false;
          setGesturing(false);
          if (currentReader.zoomLevel < 1.04) {
            currentReader.zoomLevel = 1.0;
            currentReader.panX = 0;
            currentReader.panY = 0;
            applyIframeZoom(true);
          }
        }
        return;
      }

      if (isPanningTouch) {
        isPanningTouch = false;
        setGesturing(false);
      }

      if (!e.changedTouches || e.changedTouches.length !== 1) return;
      const dx = e.changedTouches[0].clientX - singleStartX;
      const dy = e.changedTouches[0].clientY - singleStartY;

      // Double-tap quick zoom toggle (1.0x <-> 1.85x)
      if (Math.abs(dx) < 12 && Math.abs(dy) < 12) {
        const now = Date.now();
        if (now - lastTapTime < 280) {
          lastTapTime = 0;
          if (currentReader.zoomLevel > 1.15) {
            currentReader.zoomLevel = 1.0;
            currentReader.panX = 0;
            currentReader.panY = 0;
            applyIframeZoom(true);
          } else {
            currentReader.zoomLevel = 1.85;
            currentReader.panX = 0;
            currentReader.panY = 0;
            applyIframeZoom(false);
          }
          return;
        }
        lastTapTime = now;
        return;
      }

      // Single-finger horizontal swipe to turn spreads when at fit zoom
      if (currentReader.zoomLevel <= 1.05 && Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.3) {
        navigateSpread(dx < 0 ? 1 : -1);
      }
    },
    { passive: true },
  );

  // 2. Laptop Trackpad Pinch & Ctrl/Cmd + Mouse Wheel Zoom (and Scroll-Pan when zoomed)
  targetEl.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        const factor = Math.exp(-e.deltaY * 0.008);
        const nextZoom = Math.max(0.6, Math.min(3.2, currentReader.zoomLevel * factor));
        currentReader.zoomLevel = nextZoom;
        if (nextZoom <= 1.02) {
          currentReader.panX = 0;
          currentReader.panY = 0;
        }
        applyIframeZoom(false, true);
      } else if (currentReader.zoomLevel > 1.02) {
        e.preventDefault();
        currentReader.panX -= e.deltaX;
        currentReader.panY -= e.deltaY;
        applyIframeZoom(false, true);
      }
    },
    { passive: false },
  );

  // 3. Mouse Click-and-Drag Pan when zoomed in + Double-Click Zoom Toggle
  targetEl.addEventListener('mousedown', (e) => {
    if (e.button !== 0 || currentReader.zoomLevel <= 1.02) return;
    isPanningMouse = true;
    singleStartX = e.clientX;
    singleStartY = e.clientY;
    panOriginX = currentReader.panX;
    panOriginY = currentReader.panY;
    setGesturing(true);
    if (targetEl.body) targetEl.body.style.cursor = 'grabbing';
  });

  targetEl.addEventListener('mousemove', (e) => {
    if (!isPanningMouse) return;
    e.preventDefault();
    currentReader.panX = panOriginX + (e.clientX - singleStartX);
    currentReader.panY = panOriginY + (e.clientY - singleStartY);
    applyIframeZoom(false, true);
  });

  const endMousePan = () => {
    if (!isPanningMouse) return;
    isPanningMouse = false;
    setGesturing(false);
    if (targetEl.body) targetEl.body.style.cursor = currentReader.zoomLevel > 1.02 ? 'grab' : '';
  };
  targetEl.addEventListener('mouseup', endMousePan);
  targetEl.addEventListener('mouseleave', endMousePan);

  targetEl.addEventListener('dblclick', (e) => {
    if (e.target && e.target.closest && e.target.closest('button, a')) return;
    if (currentReader.zoomLevel > 1.15) {
      currentReader.zoomLevel = 1.0;
      currentReader.panX = 0;
      currentReader.panY = 0;
      applyIframeZoom(true);
    } else {
      currentReader.zoomLevel = 1.85;
      currentReader.panX = 0;
      currentReader.panY = 0;
      applyIframeZoom(false);
    }
  });
}

function applyIframeZoom(isAutoFit = false, immediate = false) {
  const iframe = document.getElementById('readerStageIframe');
  if (!iframe || !iframe.contentDocument) return;

  const stage = iframe.contentDocument.getElementById('spread-scaler-stage');
  if (!stage) return;

  const viewport = document.getElementById('reader-viewport');
  if (!viewport) return;

  const viewportWidth = viewport.clientWidth;
  const viewportHeight = viewport.clientHeight;

  const pxPerMm = 3.779527559;
  const singlePageWidthPx = 210 * pxPerMm;
  const pageHeightPx = 297 * pxPerMm;

  const ktData = TEXTBOOK_CATALOG[currentReader.unitId]?.keyTopics?.[currentReader.ktId];
  const currentSpread = ktData?.spreads?.[currentReader.spreadIndex];

  let naturalSpreadWidth = singlePageWidthPx;
  if (
    currentReader.viewMode === 'dual' &&
    currentSpread &&
    Array.isArray(currentSpread.pages) &&
    currentSpread.pages.length > 1
  ) {
    naturalSpreadWidth = singlePageWidthPx * 2 + 10;
  }

  const isCompactMobile = typeof window !== 'undefined' && window.innerWidth < 768;
  const paddingX = isCompactMobile ? 14 : 80;
  const paddingY = isCompactMobile ? 14 : 34;
  const fitScaleX = (viewportWidth - paddingX) / naturalSpreadWidth;
  const fitScaleY = (viewportHeight - paddingY) / pageHeightPx;
  const baseFitScale = Math.min(fitScaleX, fitScaleY, 1.25);

  if (isAutoFit) {
    currentReader.zoomLevel = 1.0;
    currentReader.panX = 0;
    currentReader.panY = 0;
  }

  const finalScale = baseFitScale * currentReader.zoomLevel;

  // Clamp pan offsets so the zoomed spread never drifts off-screen
  const scaledW = naturalSpreadWidth * finalScale;
  const scaledH = pageHeightPx * finalScale;
  const maxPanX = Math.max(0, (scaledW - viewportWidth) / 2 + 60);
  const maxPanY = Math.max(0, (scaledH - viewportHeight) / 2 + 60);
  currentReader.panX = Math.max(-maxPanX, Math.min(maxPanX, currentReader.panX));
  currentReader.panY = Math.max(-maxPanY, Math.min(maxPanY, currentReader.panY));

  if (immediate) stage.classList.add('is-gesturing');
  stage.style.transform = `translate3d(${currentReader.panX.toFixed(1)}px, ${currentReader.panY.toFixed(1)}px, 0) scale(${finalScale.toFixed(3)})`;

  if (iframe.contentDocument.body) {
    iframe.contentDocument.body.style.cursor = currentReader.zoomLevel > 1.02 ? 'grab' : '';
  }

  const btnFit = document.getElementById('reader-btn-zoom-fit');
  if (btnFit) {
    btnFit.textContent =
      Math.abs(currentReader.zoomLevel - 1.0) < 0.03
        ? 'FIT'
        : `${Math.round(currentReader.zoomLevel * 100)}%`;
  }
}

async function loadReaderUnitData(unitId) {
  const cleanId = String(unitId || '').trim();
  if (!cleanId) return null;
  if (typeof window !== 'undefined' && window.currentUnitData && window.currentUnitData.id === cleanId) {
    return window.currentUnitData;
  }
  if (unitDataCache.has(cleanId)) return unitDataCache.get(cleanId);
  try {
    const res = await fetch(getAssetUrl(`/data/${encodeURIComponent(cleanId)}.json`));
    if (!res.ok) {
      unitDataCache.set(cleanId, null);
      return null;
    }
    const json = await res.json();
    unitDataCache.set(cleanId, json);
    return json;
  } catch (_) {
    unitDataCache.set(cleanId, null);
    return null;
  }
}

function normReaderTitle(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function resolveSpreadLessonAudioUrls(unitData) {
  const lessons = Array.isArray(unitData?.lessons) ? unitData.lessons : [];
  if (!lessons.length) return [];

  const ktData = TEXTBOOK_CATALOG[currentReader.unitId]?.keyTopics?.[currentReader.ktId];
  if (!ktData || !Array.isArray(ktData.spreads)) return [];
  const spreadObj =
    currentReader.viewMode === 'single'
      ? ktData.spreads.find((s) => Array.isArray(s.pages) && s.pages.includes(currentReader.singlePageIndex))
      : ktData.spreads[currentReader.spreadIndex];
  if (!spreadObj) return [];

  const label = String(spreadObj.label || '').trim();
  const subtitle = String(spreadObj.subtitle || '').trim();
  const ktMatch = String(currentReader.ktId || '').match(/^KT(\d+)$/i);
  const ktNum = ktMatch ? Number(ktMatch[1]) : null;
  const pages = Array.isArray(spreadObj.pages) ? spreadObj.pages : [];
  const isSingleLeft = currentReader.viewMode === 'single' && pages.length >= 2 && currentReader.singlePageIndex === pages[0];
  const isSingleRight = currentReader.viewMode === 'single' && pages.length >= 2 && currentReader.singlePageIndex === pages[1];

  let matchedLessons = [];

  const ktDotMatch = label.match(/^KT\s*(\d+)\.(\d+)$/i);
  const pairMatch = label.match(/^Enquiries?\s+0?(\d+)\s*[–-]\s*0?(\d+)$/i);
  const spineEnqMatch = label.match(/^Spine\s*&\s*Enq\s+0?(\d+)$/i);
  const singleMatch = label.match(/^(?:Lesson|Enquiry)\s+0?(\d+)$/i);
  const spreadMatch = label.match(/^Spread\s+0?(\d+)$/i);

  if (ktDotMatch) {
    const k = Number(ktDotMatch[1]);
    const n = Number(ktDotMatch[2]);
    const byId = lessons.find((l) => new RegExp(`^lesson_${k}_${n}(?:$|_)`, 'i').test(String(l.id || '')));
    if (byId) matchedLessons = [byId];
  } else if (pairMatch) {
    const a = Number(pairMatch[1]);
    const b = Number(pairMatch[2]);
    if (isSingleLeft && lessons[a - 1]) matchedLessons = [lessons[a - 1]];
    else if (isSingleRight && lessons[b - 1]) matchedLessons = [lessons[b - 1]];
    else matchedLessons = [lessons[a - 1], lessons[b - 1]].filter(Boolean);
  } else if (spineEnqMatch) {
    const n = Number(spineEnqMatch[1]);
    if (!isSingleLeft && lessons[n - 1]) matchedLessons = [lessons[n - 1]];
  } else if (singleMatch) {
    const n = Number(singleMatch[1]);
    if (ktNum) {
      const byId = lessons.find((l) => new RegExp(`^lesson_${ktNum}_${n}(?:$|_)`, 'i').test(String(l.id || '')));
      if (byId) matchedLessons = [byId];
      else {
        const ktPrefixLessons = lessons.filter((l) => new RegExp(`^lesson_${ktNum}_`, 'i').test(String(l.id || '')));
        if (ktPrefixLessons[n - 1]) matchedLessons = [ktPrefixLessons[n - 1]];
      }
    }
    if (!matchedLessons.length && lessons[n - 1]) matchedLessons = [lessons[n - 1]];
  } else if (spreadMatch) {
    const n = Number(spreadMatch[1]);
    if (ktNum) {
      const byId = lessons.find((l) => new RegExp(`^lesson_${ktNum}_${n}(?:$|_)`, 'i').test(String(l.id || '')));
      if (byId) matchedLessons = [byId];
    }
    if (!matchedLessons.length && lessons[n - 1]) matchedLessons = [lessons[n - 1]];
  }

  if (!matchedLessons.length && subtitle) {
    const normSub = normReaderTitle(subtitle);
    const byTitle = lessons.find((l) => {
      const nt = normReaderTitle(l.title);
      return nt && (normSub.includes(nt) || nt.includes(normSub));
    });
    if (byTitle) matchedLessons = [byTitle];
  }

  const urls = [];
  for (const lesson of matchedLessons) {
    const blocks = Array.isArray(lesson.narrative_blocks) ? lesson.narrative_blocks : [];
    for (let i = 0; i < blocks.length; i++) {
      urls.push(getAssetUrl(`/audio/lessons/${currentReader.unitId}/${lesson.id}_b${i + 1}.mp3`));
    }
  }
  return urls;
}

function pauseAllOtherAudioForReader(exceptEl = null) {
  if (typeof window === 'undefined') return;
  if (window.speechSynthesis && window.speechSynthesis.speaking) {
    try {
      window.speechSynthesis.cancel();
    } catch (_) {}
  }
  if (typeof document !== 'undefined') {
    document.querySelectorAll('audio').forEach((el) => {
      if (el !== exceptEl && !el.paused) {
        try {
          el.pause();
        } catch (_) {}
      }
    });
  }
  for (const k of ['currentNarrativeAudio', '_activeStudioAudio', '__hrhCurrentAudio', '__hrhActiveTourAudio']) {
    const a = window[k];
    if (a && a !== exceptEl && typeof a.pause === 'function') {
      try {
        a.pause();
      } catch (_) {}
    }
  }
}

function playReaderTrackAtIndex(idx, runId) {
  if (runId !== currentReader.audioRunId) return;
  const playlist = currentReader.audioPlaylist || [];
  if (idx < 0 || idx >= playlist.length) {
    stopAudioNarration();
    return;
  }

  currentReader.audioTrackIdx = idx;
  const btnAudio = document.getElementById('reader-btn-audio');
  const audioLabel = document.getElementById('reader-audio-label');

  tryConfigureIosPlaybackSession();
  const audio = getSharedReaderAudioEl();
  if (!audio) {
    stopAudioNarration();
    return;
  }
  audio.onplay = null;
  audio.onended = null;
  audio.onerror = null;
  try {
    if (!audio.paused) audio.pause();
  } catch (_) {}

  currentReader.audioEl = audio;
  pauseAllOtherAudioForReader(audio);
  if (typeof window !== 'undefined') window.__hrhCurrentAudio = audio;

  audio.onplay = () => {
    if (runId !== currentReader.audioRunId) return;
    currentReader.isAudioPlaying = true;
    currentReader.isAudioPaused = false;
    if (btnAudio) btnAudio.classList.add('audio-playing');
    if (audioLabel) audioLabel.textContent = 'Reading...';
  };

  audio.onended = () => {
    if (runId !== currentReader.audioRunId) return;
    playReaderTrackAtIndex(idx + 1, runId);
  };

  audio.onerror = () => {
    if (runId !== currentReader.audioRunId) return;
    playReaderTrackAtIndex(idx + 1, runId);
  };

  audio.src = playlist[idx];
  audio.play().catch((err) => {
    if (err && err.name === 'AbortError') return;
    if (runId === currentReader.audioRunId) stopAudioNarration();
  });
}

async function toggleAudioNarration() {
  const btnAudio = document.getElementById('reader-btn-audio');
  const audioLabel = document.getElementById('reader-audio-label');

  if (currentReader.isAudioPlaying && currentReader.audioEl) {
    if (currentReader.isAudioPaused) {
      pauseAllOtherAudioForReader(currentReader.audioEl);
      currentReader.audioEl.play().catch(() => stopAudioNarration());
      currentReader.isAudioPaused = false;
      if (audioLabel) audioLabel.textContent = 'Reading...';
      if (btnAudio) btnAudio.classList.add('audio-playing');
    } else {
      currentReader.audioEl.pause();
      currentReader.isAudioPaused = true;
      if (audioLabel) audioLabel.textContent = 'Paused';
      if (btnAudio) btnAudio.classList.remove('audio-playing');
    }
    return;
  }

  // Unlock the singleton audio element synchronously inside the tap before async JSON fetch
  const readerAudio = getSharedReaderAudioEl();
  if (readerAudio) {
    primeAudioElementForIos(readerAudio);
  }

  const unitData = await loadReaderUnitData(currentReader.unitId);
  const playlist = resolveSpreadLessonAudioUrls(unitData);
  if (!playlist.length) {
    if (audioLabel) {
      const resetLabel = currentReader.viewMode === 'dual' ? 'Read Spread' : 'Read Page';
      audioLabel.textContent = 'Open an Enquiry spread';
      setTimeout(() => {
        if (!currentReader.isAudioPlaying && audioLabel) {
          audioLabel.textContent = resetLabel;
        }
      }, 2200);
    }
    return;
  }

  currentReader.audioRunId += 1;
  currentReader.audioPlaylist = playlist;
  currentReader.audioTrackIdx = 0;
  currentReader.isAudioPlaying = true;
  currentReader.isAudioPaused = false;
  if (btnAudio) btnAudio.classList.add('audio-playing');
  if (audioLabel) audioLabel.textContent = 'Reading...';
  playReaderTrackAtIndex(0, currentReader.audioRunId);
}

function stopAudioNarration() {
  currentReader.audioRunId += 1;
  if (currentReader.audioEl) {
    try {
      currentReader.audioEl.onplay = null;
      currentReader.audioEl.onended = null;
      currentReader.audioEl.onerror = null;
      currentReader.audioEl.pause();
    } catch (_) {}
    if (typeof window !== 'undefined' && window.__hrhCurrentAudio === currentReader.audioEl) {
      window.__hrhCurrentAudio = null;
    }
    currentReader.audioEl = null;
  }
  currentReader.audioPlaylist = [];
  currentReader.audioTrackIdx = 0;
  currentReader.isAudioPlaying = false;
  currentReader.isAudioPaused = false;

  const btnAudio = document.getElementById('reader-btn-audio');
  const audioLabel = document.getElementById('reader-audio-label');
  if (btnAudio) btnAudio.classList.remove('audio-playing');
  if (audioLabel) {
    audioLabel.textContent = currentReader.viewMode === 'single' ? 'Read Page' : 'Read Spread';
  }
}

/**
 * Global Helper to Open the Flipbook Reader from anywhere in the application
 * (Lesson Desk-Locator Strip, Unit Booklets Drawer, or Department Portal)
 */
export function openDigitalTextbookReader(
  unitId = 'cme_new',
  ktId = '',
  spreadIndex = 0,
  targetPage = null,
) {
  const safeUnit = TEXTBOOK_CATALOG[unitId] ? unitId : 'cme_new';
  const safeKt =
    ktId && TEXTBOOK_CATALOG[safeUnit]?.keyTopics?.[ktId]
      ? ktId
      : getDefaultKtId(safeUnit);

  if (typeof window !== 'undefined') {
    currentReader.returnView = state.currentView !== 'reader' ? state.currentView || 'lessons' : 'lessons';
    currentReader.returnLessonIndex =
      state.currentView === 'lessons' && typeof window.currentLessonIndex === 'number'
        ? window.currentLessonIndex
        : null;
  }

  const pageSuffix = targetPage ? `:${targetPage}` : '';
  if (window.switchView) {
    window.switchView('reader', `${safeUnit}:${safeKt}:${spreadIndex}${pageSuffix}`);
  }
}

function ensureDigitalTextbookOverlayStyles() {
  if (typeof document === 'undefined') return;
  if (document.getElementById('hh-textbook-overlay-styles')) return;
  const style = document.createElement('style');
  style.id = 'hh-textbook-overlay-styles';
  style.textContent = `
    dialog.hh-textbook-overlay-dialog {
      width: 100vw;
      max-width: 100vw;
      height: 100dvh;
      max-height: 100dvh;
      margin: 0;
      padding: 0;
      border: none;
      background: #090d16;
      color: #f8fafc;
      overflow: hidden;
    }
    dialog.hh-textbook-overlay-dialog[open] {
      display: flex;
      flex-direction: column;
    }
    dialog.hh-textbook-overlay-dialog:modal {
      overscroll-behavior: contain;
    }
    dialog.hh-textbook-overlay-dialog::backdrop {
      background: rgba(9, 13, 22, 0.88);
      overflow: hidden;
      overscroll-behavior: contain;
    }
    dialog.hh-textbook-overlay-dialog #reader-btn-exit:hover {
      background: #e2e8f0 !important;
    }
    dialog.hh-textbook-overlay-dialog #reader-btn-exit:focus-visible {
      outline: 2px solid #38bdf8;
      outline-offset: 2px;
    }
  `;
  document.head.appendChild(style);
}

/**
 * Open the Dual-Spread Digital Textbook Flipbook in a native top-layer <dialog> overlay
 * on top of classroom projectors (5 Stage Questions Board, Do Now Whiteboard, etc.)
 * without closing the underlying projector, stopping its timer, or losing reveal state.
 */
export function openDigitalTextbookOverlay(
  unitOrOpts = 'cme_new',
  ktIdArg = '',
  spreadIndexArg = 0,
  targetPageArg = null,
  backLabelArg = 'Back',
) {
  if (typeof document === 'undefined') return null;

  const opts =
    unitOrOpts && typeof unitOrOpts === 'object'
      ? unitOrOpts
      : {
          unitId: unitOrOpts,
          ktId: ktIdArg,
          spreadIndex: spreadIndexArg,
          page: targetPageArg,
          backLabel: backLabelArg,
        };

  const safeUnit = TEXTBOOK_CATALOG[opts.unitId] ? opts.unitId : null;
  if (!safeUnit) return null;

  const safeKt =
    opts.ktId && TEXTBOOK_CATALOG[safeUnit]?.keyTopics?.[opts.ktId]
      ? opts.ktId
      : getDefaultKtId(safeUnit);
  const safeSpread = Number.isFinite(Number(opts.spreadIndex)) ? Number(opts.spreadIndex) : 0;
  const safePage = Number.isFinite(Number(opts.page)) && Number(opts.page) > 0 ? Number(opts.page) : null;
  const backLabel = String(opts.backLabel || 'Back').trim() || 'Back';

  ensureDigitalTextbookOverlayStyles();

  const existing = document.getElementById('hh-textbook-overlay-dialog');
  if (existing) {
    try {
      if (existing.open) existing.close();
    } catch (_) {}
    existing.remove();
  }

  const dialog = document.createElement('dialog');
  dialog.id = 'hh-textbook-overlay-dialog';
  dialog.className = 'hh-textbook-overlay-dialog no-print';
  dialog.setAttribute('aria-labelledby', 'reader-spread-title');
  const mountHost =
    document.fullscreenElement && document.fullscreenElement !== document.documentElement
      ? document.fullscreenElement
      : document.body;
  mountHost.appendChild(dialog);
  dialog.showModal();

  const closeOverlay = () => {
    try {
      if (dialog.open) dialog.close();
    } catch (_) {}
  };

  dialog.addEventListener('cancel', () => {
    window.__hhTextbookOverlayClosedAt = Date.now();
  });

  dialog.addEventListener('close', () => {
    window.__hhTextbookOverlayClosedAt = Date.now();
    stopAudioNarration();
    currentReader.isOverlay = false;
    currentReader.onOverlayClose = null;
    if (window.onkeydown === activeReaderKeydownHandler) {
      window.onkeydown = null;
    }
    if (window.onresize === activeReaderResizeHandler) {
      window.onresize = null;
    }
    dialog.returnValue = '';
    dialog.remove();
  });

  const pageSuffix = safePage ? `:${safePage}` : '';
  renderDigitalReaderView(`${safeUnit}:${safeKt}:${safeSpread}${pageSuffix}`, dialog, {
    isOverlay: true,
    backLabel,
    onClose: closeOverlay,
  });

  return dialog;
}

if (typeof window !== 'undefined') {
  window.openDigitalReader = openDigitalTextbookReader;
  window.openDigitalTextbookReader = openDigitalTextbookReader;
  window.openDigitalTextbookOverlay = openDigitalTextbookOverlay;
  window.renderDigitalReaderView = renderDigitalReaderView;
  window.getLessonTextbookLocator = getLessonTextbookLocator;
}
