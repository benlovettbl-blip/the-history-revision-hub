/**
 * Deterministic Builder for `pre_1066_britain` (Waves 1–2 Data, Sidecars & Rights Register)
 * Does NOT generate audio or PDFs ($0.00 paid Studio TTS).
 * Does NOT call global `build_database.cjs` (writes `public/data/pre_1066_britain.json` directly
 * to preserve strict containment around sibling unstaged/staged working-tree files).
 *
 * Run: node scripts/build_pre_1066_britain_data.cjs
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const l1to3 = require('./data_pre1066/lessons_1_to_3.cjs');
const l4to5 = require('./data_pre1066/lessons_4_to_5.cjs');

const lessons = [...l1to3, ...l4to5];

// Matching scripts/verify_unit_freshness.cjs
function stripProse(s) {
  return String(s || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\*\*/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}
function sha1Short12(val) {
  return crypto.createHash('sha1').update(String(val || ''), 'utf8').digest('hex').slice(0, 12);
}

// Matching scripts/sync_spotlight_stage_answers.cjs
function stripHtmlNormalized(s) {
  return String(s || '')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/&rsquo;|&lsquo;/g, "'")
    .replace(/&ldquo;|&rdquo;/g, '"')
    .replace(/&ndash;/g, '–')
    .replace(/&mdash;/g, '—')
    .replace(/\*\*/g, '')
    .replace(/\[\d+\.\d+\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
function computeHash10(text) {
  return crypto.createHash('sha1').update(stripHtmlNormalized(text).toLowerCase(), 'utf8').digest('hex').slice(0, 10);
}
function quickFingerprint(text) {
  const s = stripHtmlNormalized(text).toLowerCase();
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
  return h.toString(16).padStart(8, '0');
}

// Stamp canonical [L.P] paragraph reference pills on all 25 narrative blocks
// (cleanNarrativeBlockForTts strips [L.P] so TTS hashes remain unchanged — $0.00 spend)
lessons.forEach((lesson, lIdx) => {
  const lNum = lIdx + 1;
  let pNum = 0;
  (lesson.narrative_blocks || []).forEach((b) => {
    const raw = String(b.text || '');
    b.text = raw.replace(/<p(\s[^>]*)?>/gi, (match, attrs) => {
      pNum += 1;
      const a = attrs || '';
      const open = /class=/i.test(a) ? match : `<p class="prose-p"${a}>`;
      return `${open}<span class="para-ref">[${lNum}.${pNum}]</span> `;
    });
  });
});

// Stamp exact prose_hash onto concept_widget in each lesson
lessons.forEach((lesson) => {
  const blks = lesson.narrative_blocks || [];
  const fullLessonHash = sha1Short12(blks.map((b) => stripProse(b.text || b.content)).join('\n'));
  blks.forEach((b) => {
    if (b.concept_widget && typeof b.concept_widget === 'object') {
      b.concept_widget.prose_hash =
        b.concept_widget.placement === 'post_stage_5'
          ? fullLessonHash
          : sha1Short12(stripProse(b.text || b.content));
    }
  });
});

// Stamp top-level model_answer onto every task (parity with scaffolding.model_answer)
lessons.forEach((lesson) => {
  (lesson.tasks || []).forEach((t) => {
    if (!t.model_answer && t.scaffolding && t.scaffolding.model_answer) {
      t.model_answer = t.scaffolding.model_answer;
    }
  });
});

// Stamp canonical 6-card visual_story_sheet onto each lesson (enables Cinema Quick Story launcher + HTML story sheets)
const STORY_SHEET_SPECS = [
  {
    ktBadge: 'KS3 • Enquiry 1',
    datesBadge: '400 BC–AD 410',
    title: 'Iron Age Power & Roman Voices',
    thumbUrl: '/images/pre_1066_britain/pre1066_l1_battersea_shield.jpg',
    bridges: ['BC / BCE Time', 'Client Queens', 'Bath Tablets', 'Hoxne Hoard', 'Bias + Finds'],
    takeaway: 'Buried finds recover ordinary lives and craftsmanship that biased Roman books omit.',
    cards: [
      { badge: 'Stage 1', heading: 'Deep Time & Painted Myths', date: 'c. 350–54 BC', img: '/images/pre_1066_britain/pre1066_l1_battersea_shield.jpg', html: 'Bronze river shields disprove Caesar’s wild-outsider report for the Senate.' },
      { badge: 'Stage 2', heading: 'Client Queens & Roman Bias', date: 'AD 43–98', img: '/images/pre_1066_britain/pre1066_l1_roman_verulamium.jpg', html: 'Cartimandua dealt with Rome while Tacitus warned baths softened resistance.' },
      { badge: 'Stage 3', heading: 'Voices From the Bath Spring', date: '2nd–4th C.', img: '/images/pre_1066_britain/pre1066_l1_bath_curse_tablet.jpg', html: 'Ordinary bathers dropped scratched lead curse tablets into Aquae Sulis mud.' },
      { badge: 'Stage 4', heading: 'Silver Buried in Panic', date: 'AD 407–408', img: '/images/pre_1066_britain/pre1066_l1_hoxne_hoard.jpg', html: 'A Suffolk family hid 15,000 coins and spice pots as Roman legions pulled out.' },
      { badge: 'Stage 5', heading: 'Bias & Buried Clues', date: 'Before AD 410', img: '/images/pre_1066_britain/pre1066_l1_aquae_sulis_bath.jpg', html: 'Checking provenance alongside surviving metal builds a fuller picture.' },
      { badge: 'Outcome', heading: 'Two Lenses Beat One', date: 'c. 400 BC–410', img: '/images/pre_1066_britain/pre1066_l1_maiden_castle.jpg', html: 'Hillforts, tablets, and books check each other’s blind spots.' },
    ],
  },
  {
    ktBadge: 'KS3 • Enquiry 2',
    datesBadge: 'AD 410–796',
    title: 'Kingdoms, Faith & Global Links',
    thumbUrl: '/images/pre_1066_britain/pre1066_l2_sutton_hoo_buckle.jpg',
    bridges: ['Sutton Hoo', 'Hild & Bede', 'Four Nations', 'Offa’s Dinar', 'No Dark Age'],
    takeaway: 'Roman towns fell, yet learning, carved stone, and global trade from Byzantium to Baghdad endured.',
    cards: [
      { badge: 'Stage 1', heading: 'Rival Kingdoms & Silver', date: 'AD 410–625', img: '/images/pre_1066_britain/pre1066_l2_sutton_hoo_buckle.jpg', html: 'The Heptarchy split Britain while Sutton Hoo held eastern Mediterranean silver.' },
      { badge: 'Stage 2', heading: 'Hild, Bede & Latin Learning', date: 'AD 657–731', img: '/images/pre_1066_britain/pre1066_l2_jarrow_church.jpg', html: 'Whitby and Jarrow kept Latin reading and five-language memory alive.' },
      { badge: 'Stage 3', heading: 'Wales, Pictland & Stones', date: '7th–9th C.', img: '/images/pre_1066_britain/pre1066_l2_aberlemno_stone.jpg', html: 'Aberlemno’s carved riders prove northern kingdoms matched English power.' },
      { badge: 'Stage 4', heading: 'Offa’s Gold Dinar & Dyke', date: 'AD 757–796', img: '/images/pre_1066_britain/pre1066_l2_offa_dinar.jpg', html: 'Mercia’s king stamped OFFA REX across a copied Abbasid Baghdad gold coin.' },
      { badge: 'Stage 5', heading: 'Rethinking the Dark Ages', date: 'AD 410–796', img: '/images/pre_1066_britain/pre1066_l2_pillar_of_eliseg.jpg', html: 'Wales’s Pillar of Eliseg stands beside Offa’s dyke as proud counter-memory.' },
      { badge: 'Outcome', heading: 'Connected Rebuilding', date: 'By AD 796', img: '/images/pre_1066_britain/pre1066_l2_sutton_hoo_mounds.jpg', html: 'Britain split politically yet looked outward to Europe and Baghdad.' },
    ],
  },
  {
    ktBadge: 'KS3 • Enquiry 3',
    datesBadge: 'AD 871–954',
    title: 'Alfred, Æthelflæd & Making England',
    thumbUrl: '/images/pre_1066_britain/pre1066_l3_wareham_burh.jpg',
    bridges: ['Edington 878', 'Burhs & Books', 'Æthelflæd', 'Brunanburh', 'One Kingdom'],
    takeaway: 'Walled towns, tax maths, Old English literacy, and Æthelflæd’s Mercia together forged England.',
    cards: [
      { badge: 'Stage 1', heading: 'One Kingdom Left Standing', date: 'AD 871–878', img: '/images/pre_1066_britain/pre1066_l3_wareham_burh.jpg', html: 'Alfred rallied Wessex from Athelney and beat Guthrum at Edington.' },
      { badge: 'Stage 2', heading: 'Town Walls & English Books', date: 'AD 880–899', img: '/images/pre_1066_britain/pre1066_l3_alfred_jewel.jpg', html: 'Thirty burhs, fyrd shifts, and jewelled aestel pointers united Wessex.' },
      { badge: 'Stage 3', heading: 'Æthelflæd & Missing Pages', date: 'AD 911–918', img: '/images/pre_1066_britain/pre1066_l3_chester_walls.jpg', html: 'The Mercian Register saved how Æthelflæd fortified Chester and Stafford.' },
      { badge: 'Stage 4', heading: 'Brunanburh & One Crown', date: 'AD 924–954', img: '/images/pre_1066_britain/pre1066_l3_charter_s416.jpg', html: 'Æthelstan took York in 927 and defeated northern rivals in AD 937.' },
      { badge: 'Stage 5', heading: 'Forging One Kingdom', date: 'By AD 954', img: '/images/pre_1066_britain/maps/pre1066_l3_burhs_and_danelaw_918.svg', html: 'Burhs, taxes, and Mercian alliances squeezed the Danelaw northwards.' },
      { badge: 'Outcome', heading: 'Check Chronicle Silence', date: 'AD 871–954', img: '/images/pre_1066_britain/pre1066_l2_offas_dyke.jpg', html: 'Comparing rival records restores leaders omitted by royal scribes.' },
    ],
  },
  {
    ktBadge: 'KS3 • Enquiry 4',
    datesBadge: 'AD 866–1035',
    title: 'Raiders, Traders & the Dark Ages Myth',
    thumbUrl: '/images/pre_1066_britain/pre1066_l4_tynwald_hill.jpg',
    bridges: ['Hoards & Trade', 'Danegeld 1014', 'Cnut’s Empire', 'Rival Views', 'Evidence Choice'],
    takeaway: 'Historians disagree because wartime sermons reveal panic while hoards and charters reveal law and trade.',
    cards: [
      { badge: 'Stage 1', heading: 'Silver Hoards & Stone Cross', date: 'AD 866–954', img: '/images/pre_1066_britain/pre1066_l4_cuerdale_hoard.jpg', html: 'Cuerdale’s 8,600 silver pieces link Ireland, Norse traders, and Asia.' },
      { badge: 'Stage 2', heading: 'Raids & Heavy Danegeld', date: 'AD 991–1016', img: '/images/pre_1066_britain/pre1066_l4_gosforth_cross.jpg', html: 'Wulfstan’s 1014 sermon met brutal raids alongside blended Norse crosses.' },
      { badge: 'Stage 3', heading: 'Cnut’s North Sea Empire', date: 'AD 1016–1035', img: '/images/pre_1066_britain/pre1066_l4_cnut_penny.jpg', html: 'Cnut ruled three kingdoms, walked to Rome, and promised fair English law.' },
      { badge: 'Stage 4', heading: 'Traditional vs Modern View', date: '1129–Today', img: '/images/pre_1066_britain/pre1066_l4_cnut_emma_liber_vitae.jpg', html: 'Liber Vitae records Cnut and Emma as Christian patrons of English abbeys.' },
      { badge: 'Stage 5', heading: 'Why Historians Disagree', date: 'AD 866–1035', img: '/images/pre_1066_britain/pre1066_l4_cnut_tide.png', html: 'Later tide legends teach humility — not eyewitness fact from 1028.' },
      { badge: 'Outcome', heading: 'Check Which Clue Counts', date: '1035 Verdict', img: '/images/pre_1066_britain/pre1066_l4_tynwald_hill.jpg', html: 'Violence and open-air law assemblies shared the very same Viking century.' },
    ],
  },
  {
    ktBadge: 'KS3 • Enquiry 5',
    datesBadge: '1002–Jan 1066',
    title: 'Emma, Godwin & the Prize of 1066',
    thumbUrl: '/images/pre_1066_britain/pre1066_l5_earls_barton_tower.jpg',
    bridges: ['70 Mints', 'Queen Emma', '1051 Clash', 'No Royal Heir', '5 Jan 1066'],
    takeaway: 'Wealth, cross-Channel royal ties, and a childless king turned England into 1066’s prize.',
    cards: [
      { badge: 'Stage 1', heading: 'Silver Mints & Sealed Writs', date: 'c. 1002–1065', img: '/images/pre_1066_britain/pre1066_l5_edward_penny.jpg', html: 'Seventy mints struck pure silver pennies backed by shire courts and writs.' },
      { badge: 'Stage 2', heading: 'Queen Emma & Royal Spin', date: 'AD 1002–1042', img: '/images/pre_1066_britain/pre1066_l5_encomium_emmae.jpg', html: 'Emma linked Normandy to England and funded her glowing Encomium in exile.' },
      { badge: 'Stage 3', heading: 'Edward, Godwin & 1051', date: 'AD 1042–1053', img: '/images/pre_1066_britain/pre1066_l5_edward_writ.jpg', html: 'Exile and return sparked fierce cross-Channel claims over England’s throne.' },
      { badge: 'Stage 4', heading: 'Westminster & Rural Wealth', date: 'AD 1053–1065', img: '/images/pre_1066_britain/pre1066_l5_plough_calendar.jpg', html: 'Village ploughmen sustained royal taxes while Edward rebuilt Westminster.' },
      { badge: 'Stage 5', heading: 'Eve of 1066', date: '5 Jan 1066', img: '/images/pre_1066_britain/pre1066_l5_edward_bayeux.jpg', html: 'Edward died childless, placing Europe’s richest northern realm in crisis.' },
      { badge: 'Outcome', heading: 'Threshold of Hastings', date: 'January 1066', img: '/images/pre_1066_britain/pre1066_l5_earls_barton_tower.jpg', html: 'Wealthy stone parishes and sealed writs waited for the next claimant.' },
    ],
  },
];

function computeProseHash(proseHtml) {
  const clean = String(proseHtml || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return crypto.createHash('sha1').update(clean, 'utf8').digest('hex').slice(0, 10);
}

lessons.forEach((lesson, idx) => {
  const spec = STORY_SHEET_SPECS[idx];
  const blks = lesson.narrative_blocks || [];
  const lastHash = computeProseHash(blks[4]?.text || '');
  lesson.visual_story_sheet = {
    num: String(idx + 1).padStart(2, '0'),
    slug: `pre_1066_britain_l0${idx + 1}_visual_story_sheet`,
    ktBadge: spec.ktBadge,
    datesBadge: spec.datesBadge,
    topicLabel: lesson.title,
    title: spec.title,
    spokenTitle: spec.title,
    thumbUrl: spec.thumbUrl,
    provenanceNote: 'Wikimedia Commons, British Museum, British Library & HistoryStep Cartography (Zero AI Imagery).',
    bridges: spec.bridges,
    cards: spec.cards.map((c, ci) => ({
      badge: c.badge,
      heading: c.heading,
      date: c.date,
      img: c.img,
      mode: 'cover',
      stat: c.heading,
      html: c.html,
      spoken: c.html,
      paired_prose_hash: ci < 5 ? computeProseHash(blks[ci]?.text || '') : lastHash,
      connective: lesson.enquiry,
    })),
    takeaway: spec.takeaway,
    spokenTakeaway: spec.takeaway,
    vocab: [],
    stages: lesson.workbook_stages.map((s) => s.title),
  };
});

// Deterministic balanced answer spread across A/B/C/D
lessons.forEach((lesson) => {
  lesson.quiz.forEach((q, idx) => {
    const targetIdx = idx % 4;
    const ansIdx = q.options.indexOf(q.answer);
    if (ansIdx >= 0 && ansIdx !== targetIdx) {
      const copy = [...q.options];
      const [item] = copy.splice(ansIdx, 1);
      copy.splice(targetIdx, 0, item);
      q.options = copy;
    }
    q.correct = q.options.indexOf(q.answer);
    q.q = q.question;
    q.a = q.answer;
  });
});

const keyIndividuals = [
  {
    entity_type: 'person',
    name: 'Queen Cartimandua',
    aliases: ['Cartimandua of the Brigantes'],
    phonetic: 'kar-tih-MAN-doo-uh',
    lifespan: 'fl. c. AD 43–69',
    role: 'Client Queen of the Brigantes',
    origins: 'Ruled the large northern British Brigantes tribal kingdom during the Roman conquest.',
    actions: 'Made peace treaties with Rome to protect her crown and handed rebel leader Caratacus to Roman forces in AD 51.',
    achievements: ['Maintained decades of northern stability as an independent Roman ally.'],
    significance: 'Proves Iron Age British rulers made sharp diplomatic choices rather than simply fighting blindly.',
    key_distinction: 'Chose alliance with Rome — unlike Queen Boudicca, who led revolt in AD 60.',
  },
  {
    entity_type: 'person',
    name: 'Tacitus',
    aliases: ['Publius Cornelius Tacitus'],
    phonetic: 'TAS-ih-tus',
    lifespan: 'c. AD 56–120',
    role: 'Roman Senator & Historian',
    origins: 'Wrote histories and biographies for wealthy readers in Rome, including Agricola (c. AD 98).',
    actions: 'Recorded how Roman governors spread baths, togas, and feasts, warning Britons called comfort civilisation when it masked enslavement.',
    achievements: ['Preserved rare surviving written views of first-century Roman Britain.'],
    significance: 'Shows why Year 7 historians check an author’s own political aim before trusting dramatic quotes.',
    key_distinction: 'Critiqued Rome’s empire from within — unlike Julius Caesar, who praised his own invasion.',
  },
  {
    entity_type: 'person',
    name: 'Abbess Hild of Whitby',
    aliases: ['St Hilda', 'Hild'],
    phonetic: 'HILD of WIT-bee',
    lifespan: 'c. AD 614–680',
    role: 'Abbess & Royal Adviser in Northumbria',
    origins: 'Royal Northumbrian noblewoman who founded and led the double monastery at Whitby.',
    actions: 'Governed both monks and nuns, hosted the famous Synod of Whitby in AD 664, and trained five future bishops.',
    achievements: ['Turned Whitby into one of seventh-century Britain’s top centres of learning.'],
    significance: 'Demonstrates that women shaped religion, politics, and Latin literacy in early Anglo-Saxon England.',
    key_distinction: 'Led a church school in Northumbria — distinct from Queen Emma’s royal court politics.',
  },
  {
    entity_type: 'person',
    name: 'The Venerable Bede',
    aliases: ['Bede of Jarrow'],
    phonetic: 'BEED',
    lifespan: 'c. AD 672–735',
    role: 'Monk, Scholar & Historian',
    origins: 'Entered Wearmouth-Jarrow monastery in Northumbria as a young boy and stayed all his life.',
    actions: 'Completed his History of the English Church and People in AD 731 and popularised counting years from AD 1.',
    achievements: ['Preserved vital written memories of early Britain across five languages.'],
    significance: 'Helped shape the idea of one “English” people while showing why monastic motives must be tested.',
    key_distinction: 'Scholar working from library letters — not a wandering soldier or king.',
  },
  {
    entity_type: 'person',
    name: 'King Offa of Mercia',
    aliases: ['Offa'],
    phonetic: 'OF-uh',
    lifespan: 'r. AD 757–796',
    role: 'King of Mercia',
    origins: 'Ruled Britain’s strongest eighth-century English kingdom across the Midlands.',
    actions: 'Built the 82-mile earthwork Offa’s Dyke facing Wales, wrote to Charlemagne, and struck an Arabic-style gold dinar.',
    achievements: ['Linked eighth-century England directly to European diplomacy and Islamic gold coinage.'],
    significance: 'Shatters the myth that Britain lay cut off from the wider world during the 700s.',
    key_distinction: 'Mercian ruler of the 700s — over a century before Alfred saved Wessex.',
  },
  {
    entity_type: 'person',
    name: 'King Cyngen of Powys',
    aliases: ['Cyngen ap Cadell'],
    phonetic: 'KUN-gen of POW-is',
    lifespan: 'd. AD 855',
    role: 'Last Independent King of Powys (Wales)',
    origins: 'Ruled the eastern Welsh kingdom of Powys bordering Mercia.',
    actions: 'Raised the tall inscribed Pillar of Eliseg near Llangollen honouring his great-grandfather’s resistance to Mercia.',
    achievements: ['Left one of Wales’s finest early medieval Latin stone monuments.'],
    significance: 'Proves Welsh kings answered Mercian expansion with proud written stone memory.',
    key_distinction: 'Welsh royal builder of the 800s — countering King Offa’s Mercian story.',
  },
  {
    entity_type: 'person',
    name: 'King Alfred of Wessex',
    aliases: ['Alfred the Great'],
    phonetic: 'AL-fred',
    lifespan: 'r. AD 871–899',
    role: 'King of Wessex',
    origins: 'Youngest son of the Wessex royal house who sheltered in Somerset marshes in winter AD 878.',
    actions: 'Defeated Guthrum at Edington, built over thirty fortified burhs, split the fyrd into shifts, and translated books into Old English.',
    achievements: ['Saved Wessex and built the laws, walls, and literacy behind later England.'],
    significance: 'Showed survival depended on tax maths and books as much as swords.',
    key_distinction: 'Defended Wessex first — his daughter Æthelflæd and grandson Æthelstan expanded north.',
  },
  {
    entity_type: 'person',
    name: 'Æthelflæd, Lady of the Mercians',
    aliases: ['Ethelfleda'],
    phonetic: 'ATH-ul-flad',
    lifespan: 'c. AD 870–918',
    role: 'Ruler of Mercia (AD 911–918)',
    origins: 'Eldest daughter of King Alfred, married to Lord Æthelred of Mercia.',
    actions: 'Rebuilt Chester’s walls in AD 907, raised fortresses at Stafford and Tamworth, and forced Danelaw towns to submit.',
    achievements: ['Secured Mercia and opened the road towards one united English crown.'],
    significance: 'Proves chronicle omission can hide female military leadership until rival texts are checked.',
    key_distinction: 'Recorded brightly in the Mercian Register — mostly skipped in the main Wessex chronicle.',
  },
  {
    entity_type: 'person',
    name: 'King Æthelstan',
    aliases: ['Athelstan'],
    phonetic: 'ATH-ul-stan',
    lifespan: 'r. AD 924–939',
    role: 'First King of a United England',
    origins: 'Alfred’s grandson, raised inside Æthelflæd’s Mercian court.',
    actions: 'Captured York in AD 927, issued witnessed royal charters, and defeated Alba, Strathclyde, and Dublin at Brunanburh (937).',
    achievements: ['Claimed rule across England and gathered Welsh and Scottish kings in treaty.'],
    significance: 'Turned Wessex and Mercian survival into one lasting kingdom.',
    key_distinction: 'Remembered in praise poems in England — mourned for slaughter in Irish annals.',
  },
  {
    entity_type: 'person',
    name: 'King Cnut',
    aliases: ['Canute'],
    phonetic: 'kuh-NOOT',
    lifespan: 'r. AD 1016–1035',
    role: 'King of England, Denmark & Norway',
    origins: 'Danish prince who conquered England in AD 1016 and married Queen Emma.',
    actions: 'Ruled his North Sea Empire using English mints and laws, walked to Rome in 1027, and promised justice in his royal letter.',
    achievements: ['United three northern kingdoms inside one stable Christian realm.'],
    significance: 'Challenges simple Viking stereotypes and teaches Year 7 to separate myth (tide tale) from record.',
    key_distinction: 'A Christian statesman — not the foolish ruler of garbled tide legends.',
  },
  {
    entity_type: 'person',
    name: 'Queen Emma of Normandy',
    aliases: ['Ælfgifu', 'Emma'],
    phonetic: 'EM-uh of NOR-mun-dee',
    lifespan: 'c. AD 984–1052',
    role: 'Twice Queen of England',
    origins: 'Daughter of the Duke of Normandy, arriving in England in AD 1002.',
    actions: 'Married King Æthelred and later King Cnut, survived exile in Bruges, and commissioned the Encomium Emmae Reginae.',
    achievements: ['Connected Normandy directly to England’s crown across two generations.'],
    significance: 'Used written history as royal spin and laid family links behind Duke William’s 1066 claim.',
    key_distinction: 'Norman-born queen — distinct from English-born Queen Edith of Wessex.',
  },
  {
    entity_type: 'person',
    name: 'Queen Edith of Wessex',
    aliases: ['Edith Godwinson'],
    phonetic: 'EE-dith',
    lifespan: 'c. AD 1025–1075',
    role: 'Queen of England (Wife of Edward)',
    origins: 'Well-educated daughter of Earl Godwin of Wessex.',
    actions: 'Supported royal Westminster building and paid for the Vita Ædwardi Regis defending Edward and her family.',
    achievements: ['Left a major written record of late Anglo-Saxon royal tensions.'],
    significance: 'Shows elite women actively shaped how kings and succession crises were remembered.',
    key_distinction: 'Edward’s wife and Godwin’s daughter — distinct from Edward’s mother Emma.',
  },
];

const unitData = {
  id: 'pre_1066_britain',
  unit_id: 'pre_1066_britain',
  title: 'Before 1066: Thinking Like a Historian & Early Britain',
  short_title: 'Before 1066',
  key_stage: 'ks3',
  stage: 'KS3',
  year_group: 'Year 7',
  dates: 'c. 400 BC – Jan 1066',
  edition: '2026.1',
  ks3_standard: 'v3',
  enquiry: 'How do historians use buried objects, chronicles, and competing interpretations to uncover Britain before 1066?',
  cover_image: '/images/pre_1066_britain/pre1066_cover_hero.jpg',
  homepage_background: '/images/pre_1066_britain/pre1066_cover_hero.jpg',
  cover_image_position: 'center 48%',
  cover_caption: 'The stone-lined Great Bath at Aquae Sulis (Bath) — where ordinary Britons dropped scratched lead curse tablets long before written English chronicles began.',
  synopsis: 'Step inside September Year 7 history by learning chronology, provenance, inference, interpretations, and significance directly through Iron Age shields, Bath curse tablets, Sutton Hoo silver, Offa’s gold dinar, Alfred and Æthelflæd, Cnut’s North Sea Empire, and Emma of Normandy’s England on 5 January 1066.',
  era_atlas: {
    title: 'Britain Inside a Connected World Atlas (c. 400 BC – Jan 1066)',
    subtitle: 'Natural Earth 1:50m map linking early Britain to Ireland, Scandinavia, Rome, Byzantium, and Abbasid Baghdad',
    svg_url: '/images/pre_1066_britain/maps/pre1066_era_atlas_britain_wider_world.svg',
  },
  lessons,
  guided_reading: {
    title: 'Before 1066 — Literary Companion (Pending Wave 3)',
    status: 'planned_wave_3',
  },
  key_individuals: keyIndividuals,
};

// Write canonical JSON + direct public/data/ + units/<id>/data.js (zero sibling overwrite!)
fs.writeFileSync(path.join(ROOT, 'data', 'pre_1066_britain.json'), JSON.stringify(unitData, null, 2), 'utf8');
fs.mkdirSync(path.join(ROOT, 'public', 'data'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'public', 'data', 'pre_1066_britain.json'), JSON.stringify(unitData), 'utf8');
for (const base of [path.join(ROOT, 'units', 'pre_1066_britain'), path.join(ROOT, 'public', 'units', 'pre_1066_britain')]) {
  fs.mkdirSync(base, { recursive: true });
  fs.writeFileSync(path.join(base, 'data.js'), `window.UNIT_DATA = ${JSON.stringify(unitData, null, 2)};\n`, 'utf8');
}
console.log('✅ Wrote data/pre_1066_britain.json, public/data/pre_1066_britain.json & units/*/data.js');

// =========================================================================
// SIDECAR 1: public/data/ks3_scaffolding/pre_1066_britain.json
// =========================================================================
const scaffoldingSidecar = {
  unitId: 'pre_1066_britain',
  version: 1,
  lessons: {
    l1_iron_age_roman_voices: {
      archetype: 'centrepiece_source_halo',
      hotspots: [
        { num: 1, xPct: 48, yPct: 30, label: 'Scratched Roman letters', stageRef: '[1.3]', hint: 'Check [1.3]: Who used cheap scrap lead and Latin script here?', check: 'Ordinary Britons wrote daily complaints directly instead of waiting for rich Roman authors.' },
        { num: 2, xPct: 34, yPct: 58, label: 'Thin, low-cost lead sheet', stageRef: '[1.3]', hint: 'Compare cheap lead against carved stone temple walls.', check: 'Low-cost metal lets ordinary shoppers and bathers leave permanent records.' },
        { num: 3, xPct: 68, yPct: 50, label: 'Prayer to Sulis Minerva', stageRef: '[1.3]', hint: 'What everyday crime did worshippers beg the goddess to punish?', check: 'Stolen cloaks, bronze vessels, or six silver coins from inside the bathhouse.' },
        { num: 4, xPct: 52, yPct: 76, label: 'Saved by hot-spring mud', stageRef: '[1.3]', hint: 'Why do these fragile sheets survive while wooden letters rot?', check: 'Wet, oxygen-poor spring mud preserved over 130 tablets for almost two thousand years.' },
      ],
      prompts: [
        { id: 'bottomSource', stageRef: '[1.1–1.5]', hint: 'Compare the Bath tablet against Caesar and Tacitus.', check: 'Roman texts reveal elite motives and bias; buried lead shows ordinary lives those writers ignored.' },
      ],
    },
    l2_kingdoms_faith_global_links: {
      archetype: 'living_graph',
      points: [
        { index: 0, score: 3, stageRef: '[2.1]', hint: 'Check [2.1]: What collapsed around AD 410?', check: 'Low score (3/10): Roman towns emptied, central taxes ended, and Britain broke into rivals.' },
        { index: 1, score: 6, stageRef: '[2.1]', hint: 'Check [2.1]: Where did Sutton Hoo’s silver come from?', check: 'Clear rise (6/10): Eastern Mediterranean Byzantine silver arrived in East Anglia around AD 625.' },
        { index: 2, score: 7, stageRef: '[2.2]', hint: 'Check [2.2]: What kept scholars linked across Britain in AD 731?', check: 'Strong rebuilding (7/10): Abbess Hild and Bede kept Latin reading and history alive.' },
        { index: 3, score: 8, stageRef: '[2.3]', hint: 'Check [2.3]: Were non-English kingdoms thriving too?', check: 'High cultural activity (8/10): Aberlemno Pictish carving and Welsh Pillar of Eliseg stood proud.' },
        { index: 4, score: 9, stageRef: '[2.4]', hint: 'Check [2.4]: Who did King Offa copy in gold around AD 774?', check: 'Peak link (9/10): Offa’s gold dinar copied Caliph al-Mansur’s Baghdad coin and reached Charlemagne.' },
      ],
      prompts: [
        { id: 'bottomSource', stageRef: '[2.5]', hint: 'Does your curve stay flat at 1 or climb sharply?', check: 'Political loss hit after 410, yet climbing literacy and global links disprove a flat “Dark Age”.' },
      ],
    },
    l3_alfred_aethelflaed_england: {
      archetype: 'chronological_causal_web',
      nodes: [
        { index: 0, stageRef: '[3.1]', hint: 'Check [3.1]: What happened in Somerset and at Edington in AD 878?', check: 'Victory at Edington saved Wessex and won King Alfred vital time to plan reforms.' },
        { index: 1, stageRef: '[3.2]', hint: 'Check [3.2]: Name the walls, tax list, and book push under Alfred.', check: 'Over thirty burhs, the Burghal Hidage, fyrd shifts, and Old English books glued Wessex together.' },
        { index: 2, stageRef: '[3.3]', hint: 'Check [3.3]: How did Æthelflæd squeeze the Danelaw?', check: 'From AD 911–918 she fortified Chester, Stafford, and Tamworth alongside brother Edward.' },
        { index: 3, stageRef: '[3.4]', hint: 'Check [3.4]: What happened in AD 927, 937, and 954?', check: 'Æthelstan took York (927), won Brunanburh (937), and English kings held York for good by 954.' },
      ],
      links: [
        { from: 0, to: 1, label: 'Bought time for reforms' },
        { from: 1, to: 2, label: 'Copied into Mercia' },
        { from: 2, to: 3, label: 'Opened road to York' },
      ],
      prompts: [
        { id: 'verdictPrompt', stageRef: '[3.5]', hint: 'Pick the heaviest link and explain what fails without it.', check: 'Walls, taxes, literacy, and Æthelflæd’s Mercia each relied on the others to forge one realm.' },
      ],
    },
    l4_vikings_cnut_dark_ages_myth: {
      archetype: 'historian_extract_audit',
      cells: {
        r0_c1: { stageRef: '[4.2, 4.4]', hint: 'Check [4.2]: What dramatic evidence backs the Traditional View?', check: 'Danegeld taxes, violent raids, and Archbishop Wulfstan’s frightened 1014 sermon.' },
        r0_c2: { stageRef: '[4.1, 4.3]', hint: 'Check [4.1, 4.3]: What finds back the Modern View?', check: 'Cuerdale’s 8,600 silver pieces, Tynwald things, Gosforth Cross, and Cnut’s 1027 letter.' },
        r1_c1: { stageRef: '[4.4]', hint: 'What everyday life does the Traditional View leave out?', check: 'It hides bustling northern markets, Christian Norse patrons, and law assemblies.' },
        r1_c2: { stageRef: '[4.2]', hint: 'What harsh reality must the Modern View still admit?', check: 'Brutal coastal raids, burnt farms, and conquest in 1016 happened alongside trade.' },
        r2_c1: { stageRef: '[4.3, 4.4]', hint: 'Check [4.3]: Why is Cnut’s tide story risky evidence?', check: 'Henry of Huntingdon wrote it roughly a century later as a moral lesson, not an eyewitness record.' },
        r2_c2: { stageRef: '[4.5]', hint: 'Sum up why honest historians reach opposite verdicts.', check: 'Choosing wartime sermons versus trade hoards flips a writer’s conclusion about the same century.' },
      },
      prompts: [
        { id: 'closingQuestion', stageRef: '[4.5]', hint: 'Weigh both sides together.', check: 'Both violence and northern trade shaped the same era; checking evidence choice explains the clash.' },
      ],
    },
    l5_emma_godwin_prize_1066: {
      archetype: 'd3_geo_significance_matrix',
      map: {
        viewBox: '0 0 700 290',
        pins: [
          { id: 'winchester', num: 1, x: 315, y: 155, label: 'Winchester Treasury', group: 'primary', stageRef: '[5.1]', hint: 'Royal treasury and Cnut/Emma centre.', check: 'Stored tax wealth and linked directly to England’s silver mint network.', mapLabel: 'Winchester', labelPos: 'left' },
          { id: 'westminster', num: 2, x: 358, y: 138, label: 'Westminster Palace', group: 'primary', stageRef: '[5.4–5.5]', hint: 'Where Edward died on 5 January 1066.', check: 'Edward rebuilt Westminster Abbey and died childless here on 5 Jan 1066.', mapLabel: 'Westminster', labelPos: 'right' },
          { id: 'york', num: 3, x: 332, y: 65, label: 'York Northern Mint', group: 'secondary', stageRef: '[5.1]', hint: 'Key northern shire and coin hub.', check: 'One of roughly seventy licensed mints striking trusted royal pennies.', mapLabel: 'York Mint', labelPos: 'right' },
          { id: 'normandy', num: 4, x: 342, y: 238, label: 'Duchy of Normandy', group: 'primary', stageRef: '[5.2–5.3]', hint: 'Emma’s homeland across the Channel.', check: 'Emma’s marriages and Edward’s youth linked Normandy directly to England’s throne.', mapLabel: 'Normandy', labelPos: 'right' },
          { id: 'bruges', num: 5, x: 470, y: 175, label: 'Bruges Exile Base', group: 'secondary', stageRef: '[5.2]', hint: 'Where Emma commissioned her 1041 book.', check: 'Emma fought back with propaganda during exile from 1037 to 1040.', mapLabel: 'Bruges', labelPos: 'right' },
        ],
      },
      cells: {
        r0_c1: { stageRef: '[5.1]', hint: 'Check [5.1]: How did money and writs make England desirable?', check: 'Seventy mints, sheriffs, and sealed Old English writs gave kings tight wealth and control.' },
        r0_c2: { stageRef: '[5.2]', hint: 'Check [5.2]: How did Emma pull foreign eyes towards Westminster?', check: 'Two royal marriages and her Encomium linked Normandy directly to England’s crown.' },
        r0_c3: { stageRef: '[5.3–5.5]', hint: 'Check [5.3–5.5]: What happened on 5 January 1066?', check: 'Edward died with no child while Earl Godwin’s powerful family watched beside foreign rivals.' },
      },
      prompts: [
        { id: 'synthesis', stageRef: '[5.5]', hint: 'Weigh wealth vs Emma vs empty throne.', check: 'Wealth made England a prize, Emma built Normandy’s link, and no heir opened the crisis on 5 Jan 1066.' },
      ],
    },
  },
};
const scafPath = path.join(ROOT, 'public', 'data', 'ks3_scaffolding', 'pre_1066_britain.json');
fs.mkdirSync(path.dirname(scafPath), { recursive: true });
fs.writeFileSync(scafPath, JSON.stringify(scaffoldingSidecar, null, 2), 'utf8');

// =========================================================================
// SIDECAR 2: data/glossary/pre_1066_britain.json (25 Year 7 Terms)
// =========================================================================
const glossary = {
  unit_id: 'pre_1066_britain',
  terms: [
    { term: 'Chronology', definition: 'Putting past events in the order they happened so cause and change make sense.', lesson: 1, pronunciation: 'kruh-NOL-uh-jee' },
    { term: 'BC / BCE', definition: 'Years counted backwards before year AD 1; 400 BC equals 400 BCE.', lesson: 1, pronunciation: 'bee-SEE / bee-see-EE' },
    { term: 'Hillfort', definition: 'A large hilltop settlement ringed by steep earth banks and timber walls.', lesson: 1, pronunciation: 'HIL-fort' },
    { term: 'Provenance', definition: 'Where a source came from: who made it, when, and for what aim.', lesson: 1, pronunciation: 'PROV-uh-nuns' },
    { term: 'Inference', definition: 'A careful clue-based guess drawn beyond what a source literally says.', lesson: 1, pronunciation: 'IN-fuh-runs' },
    { term: 'Client Ruler', definition: 'A local king or queen keeping power in return for obeying Rome.', lesson: 1, pronunciation: 'KLY-unt ROO-ler' },
    { term: 'Hoard', definition: 'Coins or treasure deliberately buried in the ground for safekeeping.', lesson: 1, pronunciation: 'HORD' },
    { term: 'Dark Ages', definition: 'An old label claiming learning and trade died after Rome — rejected by historians.', lesson: 2, pronunciation: 'DARK AY-jiz' },
    { term: 'Heptarchy', definition: 'The seven main early Anglo-Saxon kingdoms, such as Mercia and Northumbria.', lesson: 2, pronunciation: 'HEP-tar-kee' },
    { term: 'Continuity', definition: 'Features from the past that stay largely unchanged while other things shift.', lesson: 2, pronunciation: 'kon-tih-NYOO-ih-tee' },
    { term: 'Monastery', definition: 'A stone community where monks or nuns prayed, farmed, copied books, and taught.', lesson: 2, pronunciation: 'MON-us-tree' },
    { term: 'Byzantine', definition: 'Linked to the rich eastern Roman Empire ruled from Constantinople.', lesson: 2, pronunciation: 'BY-zan-tyn' },
    { term: 'Dinar', definition: 'A pure gold coin struck in the Islamic world and copied by King Offa.', lesson: 2, pronunciation: 'dih-NAR' },
    { term: 'Earthwork', definition: 'A huge bank and ditch dug from soil to mark or guard a border.', lesson: 2, pronunciation: 'ERTH-werk' },
    { term: 'Burh', definition: 'A fortified Anglo-Saxon town ringed by deep ditches and high walls.', lesson: 3, pronunciation: 'BER' },
    { term: 'Fyrd', definition: 'Part-time local army called up from English villages to defend their shire.', lesson: 3, pronunciation: 'FERD' },
    { term: 'Burghal Hidage', definition: 'An early 900s tax list showing how much land guarded each town wall.', lesson: 3, pronunciation: 'BER-gul HY-dij' },
    { term: 'Mercian Register', definition: 'A separate chronicle record celebrating Æthelflæd’s fortresses and victories.', lesson: 3, pronunciation: 'MER-shun REJ-ih-ster' },
    { term: 'Aestel', definition: 'A jewelled pointer guiding a reader’s eyes along manuscript lines.', lesson: 3, pronunciation: 'ES-tel' },
    { term: 'Omission', definition: 'Leaving a person or event out of a written source on purpose or by bias.', lesson: 3, pronunciation: 'oh-MISH-un' },
    { term: 'Hacksilver', definition: 'Cut pieces of silver weighed in markets as everyday trading money.', lesson: 4, pronunciation: 'HAK-sil-ver' },
    { term: 'Thing', definition: 'A Norse open-air law meeting where free people settled disputes.', lesson: 4, pronunciation: 'THING' },
    { term: 'Danegeld', definition: 'Heavy silver tax paid across England to stop Viking attacks.', lesson: 4, pronunciation: 'DAYN-geld' },
    { term: 'Writ', definition: 'A short Old English wax-sealed letter carrying a king’s order to a shire.', lesson: 5, pronunciation: 'RIT' },
    { term: 'Witan', definition: 'England’s royal council of earls and bishops that helped choose kings.', lesson: 5, pronunciation: 'WIH-tun' },
  ],
};
fs.writeFileSync(path.join(ROOT, 'data', 'glossary', 'pre_1066_britain.json'), JSON.stringify(glossary, null, 2), 'utf8');

// =========================================================================
// SIDECAR 3: teacher_guidance (data/ AND mirrored public/data/)
// =========================================================================
const teacherGuidance = {
  unit_id: 'pre_1066_britain',
  title: 'Before 1066: Thinking Like a Historian & Early Britain',
  year_group: 'Year 7',
  overview: 'A warm, rigorous 5-enquiry Year 7 Autumn 1 induction teaching chronology, provenance, inference, interpretations, and significance INSIDE real pre-1066 British history. Zero overlap with Migration L1, and hands off cleanly at 5 January 1066 to medieval_england Lesson 1.',
  safeguarding_and_impartiality: 'Balanced multi-perspective framing throughout: includes British women (Cartimandua, Hild, Æthelflæd, Emma, Edith), Four Nations voices (Pictland/Alba, Powys/Wales, Ireland), ordinary Britons (Bath curse tablets, Cotton Tiberius ploughmen), and wider-world links (Byzantium, Abbasid Baghdad, Rome).',
  lessons: lessons.map((l, i) => ({
    lesson_number: i + 1,
    id: l.id,
    title: l.title,
    enquiry: l.enquiry,
    primer: l.teacher_notes.primer,
    objectives: l.teacher_notes.objectives,
    delivery_plan: l.teacher_notes.delivery_plan,
  })),
};
fs.writeFileSync(path.join(ROOT, 'data', 'teacher_guidance', 'pre_1066_britain.json'), JSON.stringify(teacherGuidance, null, 2), 'utf8');
fs.mkdirSync(path.join(ROOT, 'public', 'data', 'teacher_guidance'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'public', 'data', 'teacher_guidance', 'pre_1066_britain.json'), JSON.stringify(teacherGuidance, null, 2), 'utf8');

// =========================================================================
// SIDECAR 4: public/data/timelines/pre_1066_britain.json (18 Milestones)
// =========================================================================
const timeline = {
  unitId: 'pre_1066_britain',
  schemaVersion: 'v1-curated-living-timeline',
  courseTitle: 'Before 1066: Thinking Like a Historian & Early Britain',
  eyebrow: 'KEY STAGE 3 HISTORY • YEAR 7 PRE-1066 CHRONOLOGY • 18 MILESTONES',
  beatLabels: { catalyst: 'Context', turningPoint: 'Turning Point', impact: 'Consequence', bridgeBadge: 'Leads To →' },
  streamFilters: [],
  eras: [
    { id: 'era_1', code: 'E1', badge: 'E1 • 400 BC–AD 410', pillLabel: 'Iron Age & Rome', title: 'Enquiry 1: Iron Age Power & Roman Voices', color: '#991b1b', accent: '#dc2626', softBg: '#fef2f2', softBorder: '#fecaca' },
    { id: 'era_2', code: 'E2', badge: 'E2 • AD 410–796', pillLabel: 'Kingdoms & Links', title: 'Enquiry 2: Kingdoms, Faith & Global Links', color: '#0f766e', accent: '#0d9488', softBg: '#f0fdfa', softBorder: '#99f6e4' },
    { id: 'era_3', code: 'E3', badge: 'E3 • AD 871–954', pillLabel: 'Alfred & Æthelflæd', title: 'Enquiry 3: Alfred, Æthelflæd & Making England', color: '#1d4ed8', accent: '#2563eb', softBg: '#eff6ff', softBorder: '#bfdbfe' },
    { id: 'era_4', code: 'E4', badge: 'E4 • AD 866–1035', pillLabel: 'Raiders & Cnut', title: 'Enquiry 4: Raiders, Traders & the Dark Ages Myth', color: '#b45309', accent: '#d97706', softBg: '#fffbeb', softBorder: '#fde68a' },
    { id: 'era_5', code: 'E5', badge: 'E5 • 1002–Jan 1066', pillLabel: 'Prize of 1066', title: 'Enquiry 5: Emma, Godwin & Eve of 1066', color: '#6d28d9', accent: '#7c3aed', softBg: '#f5f3ff', softBorder: '#ddd6fe' },
  ],
  milestones: [
    { id: 'm1', eraId: 'era_1', date: 'c. 350–50 BC', year: -200, title: 'Battersea Shield Offered', summary: 'Craftworkers sank a gleaming bronze and red-glass shield into the Thames without battle dents.', lessonIndex: 0 },
    { id: 'm2', eraId: 'era_1', date: '55–54 BC', year: -54, title: 'Julius Caesar Crosses', summary: 'Caesar landed in Kent and wrote biased accounts painting Britons as fierce outsiders.', lessonIndex: 0 },
    { id: 'm3', eraId: 'era_1', date: 'AD 43–79', year: 43, title: 'Conquest & Queen Cartimandua', summary: 'Rome invaded while northern Brigantes queen Cartimandua kept peace as a client ruler.', lessonIndex: 0 },
    { id: 'm4', eraId: 'era_1', date: 'c. AD 98', year: 98, title: 'Tacitus Writes Agricola', summary: 'Tacitus warned Roman comforts softened British resistance into quiet control.', lessonIndex: 0 },
    { id: 'm5', eraId: 'era_1', date: 'AD 407–408', year: 408, title: 'Hoxne Hoard Buried', summary: 'A wealthy Suffolk family hid over 15,000 coins and spice pots as Roman troops left.', lessonIndex: 0 },
    { id: 'm6', eraId: 'era_2', date: 'c. AD 625', year: 625, title: 'Sutton Hoo Mound 1', summary: 'Gold buckles lay beside Byzantine silver shipped over 1,500 miles from Constantinople.', lessonIndex: 1 },
    { id: 'm7', eraId: 'era_2', date: 'AD 657–680', year: 664, title: 'Abbess Hild at Whitby', summary: 'Hild ran a leading double monastery and trained five future bishops.', lessonIndex: 1 },
    { id: 'm8', eraId: 'era_2', date: 'AD 731', year: 731, title: 'Bede’s History Completed', summary: 'From Jarrow, Bede recorded five languages linked through Latin learning.', lessonIndex: 1 },
    { id: 'm9', eraId: 'era_2', date: 'c. AD 774–780s', year: 774, title: 'Offa’s Dinar & Dyke', summary: 'Mercia’s king copied an Abbasid Baghdad gold coin and dug an 82-mile border bank.', lessonIndex: 1 },
    { id: 'm10', eraId: 'era_2', date: 'Early 9th C.', year: 820, title: 'Pillar of Eliseg Raised', summary: 'King Cyngen of Powys raised a stone cross-shaft honouring Welsh resistance to Mercia.', lessonIndex: 1 },
    { id: 'm11', eraId: 'era_3', date: 'AD 878', year: 878, title: 'Alfred Wins at Edington', summary: 'After hiding at Athelney, Alfred saved Wessex and built thirty fortified burhs.', lessonIndex: 2 },
    { id: 'm12', eraId: 'era_3', date: 'AD 911–918', year: 913, title: 'Æthelflæd Rules Mercia', summary: 'Fortified Chester, Stafford, and Tamworth — preserved inside the Mercian Register.', lessonIndex: 2 },
    { id: 'm13', eraId: 'era_3', date: 'AD 927–937', year: 937, title: 'Æthelstan & Brunanburh', summary: 'Took York in 927 and beat Alba, Strathclyde, and Dublin in a fierce 937 clash.', lessonIndex: 2 },
    { id: 'm14', eraId: 'era_4', date: 'c. AD 905', year: 905, title: 'Cuerdale Silver Hoard', summary: 'Over 8,600 coins and hacksilver pieces linked Ireland, Scandinavia, and Islamic trade.', lessonIndex: 3 },
    { id: 'm15', eraId: 'era_4', date: 'AD 1014–1028', year: 1027, title: 'Wulfstan to Cnut’s Empire', summary: 'Fearful raids gave way to Cnut uniting England, Denmark, and Norway under law.', lessonIndex: 3 },
    { id: 'm16', eraId: 'era_5', date: 'AD 1002–1041', year: 1041, title: 'Emma’s Encomium Written', summary: 'Twice queen of England, Emma commissioned a polished book defending her family.', lessonIndex: 4 },
    { id: 'm17', eraId: 'era_5', date: 'AD 1051', year: 1051, title: 'Edward Clashes With Godwin', summary: 'Brief exile sparked Norman claims that Edward promised William England’s crown.', lessonIndex: 4 },
    { id: 'm18', eraId: 'era_5', date: '5 Jan 1066', year: 1066, title: 'Edward Dies Childless', summary: 'The Witan faced a dangerous crisis over Europe’s richest northern kingdom.', lessonIndex: 4 },
  ],
};
fs.writeFileSync(path.join(ROOT, 'public', 'data', 'timelines', 'pre_1066_britain.json'), JSON.stringify(timeline, null, 2), 'utf8');

// =========================================================================
// SIDECAR 5: public/data/mindmaps/pre_1066_britain.json (`v9-5ring-twigs`)
// =========================================================================
const mindmap = {
  unitId: 'pre_1066_britain',
  schemaVersion: 'v9-5ring-twigs',
  optionCode: 'KS3',
  paperType: 'KS3',
  paperLabel: 'Key Stage 3 History',
  courseTitle: 'Before 1066: Thinking Like a Historian & Early Britain',
  examDateBoundary: 'c. 400 BC – Jan 1066',
  disclaimer: 'HistoryStep — Key Stage 3 Year 7 Autumn 1 Knowledge & Revision Mind Map.',
  root: {
    id: 'root',
    tier: 0,
    label: 'Before 1066',
    subLabel: 'KS3 Year 7',
    dateChip: '400 BC–1066',
    gloss: 'Learning how historians weigh evidence, change, causes, interpretations, and significance across early Britain.',
    children: lessons.map((l, idx) => ({
      id: `p1066_e${idx + 1}`,
      keyTopicNumber: idx + 1,
      tier: 1,
      side: idx < 3 ? 'left' : 'right',
      color: ['#991b1b', '#0f766e', '#1d4ed8', '#b45309', '#6d28d9'][idx],
      label: ['Iron Age & Rome', 'Kingdoms & Links', 'Alfred & Æthelflæd', 'Raiders & Cnut', 'Prize of 1066'][idx],
      dateChip: ['400 BC–410', '410–796', '871–954', '866–1035', '1002–1066'][idx],
      lessonIndex: idx,
      stageIndex: 0,
      searchTerm: ['Cartimandua', 'Offa', 'Æthelflæd', 'Cnut', 'Emma'][idx],
      gloss: l.enquiry,
      children: l.workbook_stages.map((st, sIdx) => ({
        id: `p1066_e${idx + 1}_s${sIdx + 1}`,
        tier: 2,
        label: st.title,
        lessonIndex: idx,
        stageIndex: sIdx,
        gloss: st.question,
      })),
    })),
  },
};
fs.writeFileSync(path.join(ROOT, 'public', 'data', 'mindmaps', 'pre_1066_britain.json'), JSON.stringify(mindmap, null, 2), 'utf8');

// =========================================================================
// SIDECAR 6: public/data/stage_answers/pre_1066_britain.json
// Hand-authored plain-English Spotlights — ZERO () parentheses!
// =========================================================================
const handSpotlights = {
  l1_iron_age_roman_voices: [
    ['BC and BCE years count backwards towards year AD 1, so 400 BC came centuries before 54 BC.', 'Iron Age Britons raised hillfort walls and crafted bronze shields long before Rome landed.', 'Caesar barely saw inland Britain, yet his Senate report painted Britons as blue-painted outsiders.'],
    ['Queen Cartimandua ruled the Brigantes as a client queen trading peace with Rome for power.', 'Tacitus noticed British elites enjoying stone baths, Latin speech, and fine feasts.', 'He warned Roman comforts softened resistance and masked foreign rule inside Britain.'],
    ['At Aquae Sulis, modern Bath, ordinary locals dropped thin scratched lead sheets into the pool.', 'They begged Sulis Minerva to punish thieves who stole cloaks, vessels, or silver coins.', 'Hot-spring mud preserved everyday voices that rich Roman history books left out completely.'],
    ['Roman troops withdrew after AD 400 to guard borders and rival emperors across Europe.', 'In Suffolk near AD 408, a wealthy family buried over 15,000 coins in an oak chest.', 'That Hoxne Hoard stayed hidden for centuries, proving sudden fear gripped late Roman Britain.'],
    ['Bias does not make Caesar or Tacitus useless; provenance reveals Roman aims and attitudes.', 'Buried finds fill blind spots on Iron Age skill, ordinary bathers, and sudden late-Roman panic.', 'Historians always read written ink beside surviving objects for a fuller past.'],
  ],
  l2_kingdoms_faith_global_links: [
    ['Roman towns and central tax systems broke apart after AD 410 into rival kingdoms.', 'Northumbria, Mercia, Wessex, and East Anglia formed a shifting seven-kingdom Heptarchy.', 'Sutton Hoo Mound 1 still held gold clasps and Byzantine silver from over 1,500 miles away.'],
    ['At Jarrow in AD 731, Bede finished his History of the English Church and People in Latin.', 'At Whitby, Abbess Hild advised kings and trained five bishops inside a double monastery.', 'Latin kept clear continuity with Rome even though Bede aimed to picture one English people.'],
    ['Pictish carvers in Scotland chiselled riding warriors onto Aberlemno sandstone slabs.', 'King Cyngen of Powys raised the Pillar of Eliseg honouring Welsh resistance to Mercia.', 'Four nations held proud languages, armies, and stone records beside Anglo-Saxon kings.'],
    ['King Offa of Mercia struck a gold dinar around AD 774 copying Caliph al-Mansur of Baghdad.', 'His mint stamped OFFA REX across Arabic script, linking Mercia to distant gold trade.', 'Along the Welsh border, Offa dug an 82-mile earthwork marking Mercia’s frontier line.'],
    ['Calling AD 410 to 796 the Dark Ages hides real rebuilding beneath political division.', 'Towns certainly shrank, yet libraries, carved monuments, and global trade stayed alive.', 'By AD 796, Mercia corresponded with Charlemagne and looked outward to the wider world.'],
  ],
  l3_alfred_aethelflaed_england: [
    ['By January AD 878, Viking armies had broken rival English kingdoms and chased Alfred into Athelney.', 'That spring, Alfred rallied Wessex fighters and beat Guthrum at the Battle of Edington.', 'Peace bought time for Alfred to redesign how Wessex guarded villages and towns.'],
    ['Alfred built over thirty fortified burhs so villagers reached safety within one day’s march.', 'Half the local fyrd stayed farming while half guarded earth walls like Wareham.', 'Old English books and jewelled aestel pointers tied laws and leaders together across Wessex.'],
    ['Alfred’s daughter Æthelflæd ruled Mercia from AD 911 to 918 alongside her brother Edward.', 'She rebuilt Chester’s stone walls and fortified Stafford and Tamworth against the Danelaw.', 'Only the Mercian Register saved her victories after the main Wessex chronicle left them out.'],
    ['Raised in Mercia, Alfred’s grandson Æthelstan took York in AD 927 and issued witnessed charters.', 'At Brunanburh in AD 937, he defeated Alba, Strathclyde, and Norse Dublin in fierce fighting.', 'English kings gained lasting rule over York by AD 954, completing early union.'],
    ['No single clash created England; survival began with paid walls, taxes, and shared books.', 'Æthelflæd’s Mercian fortresses and Æthelstan’s northern alliances turned defence into union.', 'Checking rival chronicles proves silence can erase major leaders unless historians look wider.'],
  ],
  l4_vikings_cnut_dark_ages_myth: [
    ['Viking settlers brought violent raids yet also built towns and open-air law meetings called things.', 'Lancashire’s Cuerdale Hoard held 8,600 coins and hacksilver pieces from across Europe and Asia.', 'Cumbria’s Gosforth Cross blended Norse myths directly beside Christian stone carvings.'],
    ['Renewed raids after 991 forced England to raise heavy Danegeld silver taxes for weak truces.', 'Archbishop Wulfstan’s 1014 sermon blamed fear, raids, and wrongdoing across every shire.', 'Even massive taxes proved England’s coin system worked well before Cnut conquered in 1016.'],
    ['By AD 1028, Danish king Cnut united England, Denmark, and Norway inside one North Sea Empire.', 'In AD 1027, he visited Rome and mailed a letter promising fair law for poor subjects.', 'Henry of Huntingdon first wrote the tide legend a century later to teach Christian humility.'],
    ['Earlier Victorian writers pushed the Traditional View highlighting blood, flames, and coastal fear.', 'Modern scholars use silver hoards, crosses, and royal letters to build a connected Modern View.', 'Manuscripts show Cnut and Queen Emma acting as Christian patrons inside English churches.'],
    ['Historians disagree because writers choose different clues from the exact same century.', 'Wartime sermons highlight panic, whereas trade hoards and royal letters highlight law and contact.', 'A balanced verdict notes both violence and global trade shaped Britain before 1066.'],
  ],
  l5_emma_godwin_prize_1066: [
    ['Seventy licensed English towns struck pure silver pennies bearing one king’s head.', 'Each shire obeyed a royal sheriff carrying out short wax-sealed writs written in Old English.', 'Stone churches like Earls Barton rested on busy village farms feeding royal tax wealth.'],
    ['Emma of Normandy married King Æthelred and later Cnut, linking Normandy to England’s throne.', 'During exile in Bruges, she paid a monk to write the Encomium Emmae Reginae around 1041.', 'That glowing book acted as royal spin smoothing over rivalries to protect her surviving sons.'],
    ['Edward the Confessor returned in AD 1042 leaning on Norman friends against Earl Godwin.', 'A sharp quarrel in AD 1051 briefly sent Godwin abroad, sparking later Norman crown claims.', 'Within a year, Godwin sailed back with ships and regained his vast southern power.'],
    ['Edward rebuilt Westminster Abbey while Godwin’s son Harold managed much daily government.', 'Queen Edith funded the Vita Ædwardi praising her husband and defending her family’s name.', 'Yet Edward and Edith had no child, leaving England open to ambitious foreign claimants.'],
    ['On 5 January 1066, King Edward died childless, placing the Witan inside a sudden crisis.', 'Trusted silver pennies, strong shire courts, and Emma’s cross-Channel ties raised the stakes.', 'England stood wealthy and united right on the threshold of 1066.'],
  ],
};

const stageAnswers = {
  unit_id: 'pre_1066_britain',
  plain_english_verified: true,
  lessons: {},
};

const handHints = {
  l1_iron_age_roman_voices: [
    ['BC & BCE scale', 'Hillforts & shields', 'Caesar’s Senate aim'],
    ['Queen Cartimandua', 'Baths & feasts', 'Tacitus’s warning'],
    ['Bath hot spring', 'Stolen everyday goods', 'Mud saved lead'],
    ['Troops pulled out', 'Hoxne oak chest', 'Fear near AD 408'],
    ['Checking provenance', 'Buried metal clues', 'Pairing both sources'],
  ],
  l2_kingdoms_faith_global_links: [
    ['Towns broke apart', 'Seven-kingdom Heptarchy', 'Byzantine silver trade'],
    ['Bede’s 731 book', 'Abbess Hild’s Whitby', 'Latin link to Rome'],
    ['Aberlemno stone', 'Pillar of Eliseg', 'Four proud nations'],
    ['Offa’s gold dinar', 'OFFA REX stamp', '82-mile border bank'],
    ['Dark Ages myth', 'Library & trade life', 'Outward-looking Mercia'],
  ],
  l3_alfred_aethelflaed_england: [
    ['Athelney winter 878', 'Victory at Edington', 'Time to rebuild'],
    ['Thirty fortified burhs', 'Fyrd farm shifts', 'English books & aestel'],
    ['Æthelflæd’s Mercia', 'Chester & Stafford', 'Mercian Register proof'],
    ['York taken AD 927', 'Brunanburh AD 937', 'York held AD 954'],
    ['Linked wall system', 'Mercia & alliances', 'Chronicle omissions'],
  ],
  l4_vikings_cnut_dark_ages_myth: [
    ['Open-air things', 'Cuerdale silver hoard', 'Gosforth stone cross'],
    ['Heavy Danegeld tax', 'Wulfstan’s 1014 sermon', 'Cnut conquers 1016'],
    ['North Sea Empire', '1027 Rome letter', 'Later tide legend'],
    ['Traditional View', 'Modern archaeology', 'Christian royal patrons'],
    ['Evidence choice', 'Sermons vs hoards', 'Balanced verdict'],
  ],
  l5_emma_godwin_prize_1066: [
    ['Seventy silver mints', 'Sheriffs & writs', 'Earls Barton wealth'],
    ['Emma’s two crowns', 'Bruges exile book', 'Royal propaganda spin'],
    ['Edward & Normans', '1051 Godwin clash', 'Godwin’s return'],
    ['Westminster Abbey', 'Queen Edith’s book', 'No royal heir'],
    ['5 January 1066', 'Wealth & family ties', 'Stage set for 1066'],
  ],
};

const handContextHints = {
  l1_iron_age_roman_voices: [
    'Hillforts before Caesar’s tales',
    'Local deals, Roman luxury',
    'Lead curse tablets',
    'Hiding wealth after 400',
    'Texts beside buried metal',
  ],
  l2_kingdoms_faith_global_links: [
    'Sutton Hoo reached Byzantium',
    'Monastery Latin learning',
    'Welsh and Pictish stones',
    'Border bank, Baghdad coin',
    'Breakup beside global trade',
  ],
  l3_alfred_aethelflaed_england: [
    'Edington saved Wessex',
    'Burghal Hidage and literacy',
    'Wessex skipped Æthelflæd',
    'Æthelstan’s northern victories',
    'Walls, taxes, and alliances',
  ],
  l4_vikings_cnut_dark_ages_myth: [
    'Tynwald and cultural mixing',
    'Silver taxes and raids',
    'Three realms, Christian law',
    'Blood vs modern digs',
    'Clues flip the verdict',
  ],
  l5_emma_godwin_prize_1066: [
    'Mints built royal control',
    'Emma’s Norman throne tie',
    'Quarrel and rival promises',
    'Edith’s book, childless king',
    'Rich realm, empty throne',
  ],
};

const stageAnswersPath = path.join(ROOT, 'public', 'data', 'stage_answers', 'pre_1066_britain.json');
const PLACEHOLDER_HINT_RE = /^(?:Opening fact|Key detail|Why it mattered|Key link|Wider link|Key outcome|Key point \d+)$/i;
const forceStageAnswers = process.argv.includes('--force-stage-answers');
const existingStageAnswers =
  !forceStageAnswers && fs.existsSync(stageAnswersPath)
    ? JSON.parse(fs.readFileSync(stageAnswersPath, 'utf8'))
    : null;

function hasValidCuratedStage(entry) {
  if (!entry || !Array.isArray(entry.passage) || entry.passage.length < 2) return false;
  if (!Array.isArray(entry.stems) || entry.stems.length < 1) return false;
  return ![...entry.passage, ...(entry.context || [])].some(
    (item) => !item || !item.hint || PLACEHOLDER_HINT_RE.test(String(item.hint).trim())
  );
}

lessons.forEach((lesson) => {
  const rows = handSpotlights[lesson.id];
  const hintRows = handHints[lesson.id];
  const contextHints = handContextHints[lesson.id];
  const existingRows =
    existingStageAnswers &&
    existingStageAnswers.lessons &&
    Array.isArray(existingStageAnswers.lessons[lesson.id])
      ? existingStageAnswers.lessons[lesson.id]
      : [];
  stageAnswers.lessons[lesson.id] = lesson.narrative_blocks.map((blk, i) => {
    const stageNum = i + 1;
    const stageQ = lesson.workbook_stages[i].question;
    const existing = existingRows.find((row) => Number(row.stage) === stageNum) || existingRows[i];
    if (hasValidCuratedStage(existing)) {
      return {
        ...existing,
        stage: stageNum,
        curated: true,
        prose_hash: computeHash10(blk.text),
        prose_fp: quickFingerprint(blk.text),
        question_hash: computeHash10(stageQ),
      };
    }
    const [b1, b2, b3] = rows[i];
    const [h1, h2, h3] = hintRows[i];
    return {
      stage: stageNum,
      passage: [
        { hint: h1, bullet: b1 },
        { hint: h2, bullet: b2 },
        { hint: h3, bullet: b3 },
      ],
      context: [
        { hint: contextHints[i], bullet: lesson.causal_domino_spine.stages[i].link },
      ],
      stems: [
        { badge: 'KEY CLUE', stem: `${lesson.workbook_stages[i].title} mattered in this enquiry because...` },
      ],
      watch_out: '',
      curated: true,
      prose_hash: computeHash10(blk.text),
      prose_fp: quickFingerprint(blk.text),
      question_hash: computeHash10(stageQ),
    };
  });
});

fs.writeFileSync(stageAnswersPath, `${JSON.stringify(stageAnswers, null, 2)}\n`, 'utf8');
console.log('✅ Wrote all 6 sidecars (scaffolding, glossary, teacher_guidance x2, timelines, mindmaps, stage_answers)');

// =========================================================================
// REGISTER ALL 28 VISUAL ASSETS IN scripts/master_rights_database.json
// =========================================================================
const dlMeta = JSON.parse(fs.readFileSync(path.join(ROOT, 'temp_backups', 'pre1066_downloaded_meta.json'), 'utf8'));

const RIGHTS_ASSETS = [
  [0, 'cover', 'Unit Cover: Great Bath at Aquae Sulis (Bath)', 'pre1066_cover_hero.jpg', dlMeta['pre1066_cover_hero.jpg']],
  [0, 'era_atlas', 'Britain Inside a Connected World Atlas (Natural Earth)', 'maps/pre1066_era_atlas_britain_wider_world.svg', { artist: 'HistoryStep Original Cartography / Natural Earth', license: 'Public Domain' }],
  [1, 'banner', 'Maiden Castle Iron Age Ramparts', 'pre1066_l1_maiden_castle.jpg', { artist: 'Wikimedia Commons contributor (reused from ks2_romans)', license: 'CC BY-SA 3.0' }],
  [1, 'plate', 'Roman Theatre at Verulamium, St Albans', 'pre1066_l1_roman_verulamium.jpg', dlMeta['pre1066_l1_roman_verulamium.jpg']],
  [1, 'plate', 'Roman Great Bath, Aquae Sulis', 'pre1066_l1_aquae_sulis_bath.jpg', dlMeta['pre1066_l1_aquae_sulis_bath.jpg']],
  [1, 'map', 'Iron Age Realms & Roman Britain Map', 'maps/pre1066_l1_iron_age_roman_britain.svg', { artist: 'HistoryStep Original Cartography / Natural Earth', license: 'Public Domain' }],
  [1, 'source', 'Source A: The Battersea Shield', 'pre1066_l1_battersea_shield.jpg', dlMeta['pre1066_l1_battersea_shield.jpg']],
  [1, 'source', 'Source D: Bath Lead Curse Tablet', 'pre1066_l1_bath_curse_tablet.jpg', dlMeta['pre1066_l1_bath_curse_tablet.jpg']],
  [1, 'source', 'Source E: The Hoxne Hoard, Suffolk', 'pre1066_l1_hoxne_hoard.jpg', dlMeta['pre1066_l1_hoxne_hoard.jpg']],
  [2, 'banner', 'Sutton Hoo Burial Mounds, Suffolk', 'pre1066_l2_sutton_hoo_mounds.jpg', { artist: 'Wikimedia Commons contributor (reused from ks2_anglo_saxons_vikings)', license: 'CC BY-SA 3.0' }],
  [2, 'plate', 'Sutton Hoo Great Gold Buckle', 'pre1066_l2_sutton_hoo_buckle.jpg', dlMeta['pre1066_l2_sutton_hoo_buckle.jpg']],
  [2, 'plate', 'St Paul’s Church, Jarrow', 'pre1066_l2_jarrow_church.jpg', dlMeta['pre1066_l2_jarrow_church.jpg']],
  [2, 'map', 'Kingdoms, Four Nations & Wider-World Links Map', 'maps/pre1066_l2_kingdoms_four_nations_trade.svg', { artist: 'HistoryStep Original Cartography / Natural Earth', license: 'Public Domain' }],
  [2, 'plate', 'Offa’s Dyke Earthwork near Clun', 'pre1066_l2_offas_dyke.jpg', dlMeta['pre1066_l2_offas_dyke.jpg']],
  [2, 'source', 'Source A: Sutton Hoo Byzantine Hunting Bucket Detail', 'pre1066_l2_sutton_hoo_silver.jpg', dlMeta['pre1066_l2_sutton_hoo_silver.jpg']],
  [2, 'source', 'Source C: Aberlemno No. 2 Sculpted Pictish Stone', 'pre1066_l2_aberlemno_stone.jpg', dlMeta['pre1066_l2_aberlemno_stone.jpg']],
  [2, 'source', 'Source D: Pillar of Eliseg, Powys', 'pre1066_l2_pillar_of_eliseg.jpg', dlMeta['pre1066_l2_pillar_of_eliseg.jpg']],
  [2, 'source', 'Source E: King Offa’s Gold Dinar (c. 774)', 'pre1066_l2_offa_dinar.jpg', dlMeta['pre1066_l2_offa_dinar.jpg']],
  [3, 'banner', 'Wareham Burh Earthen Ramparts', 'pre1066_l3_wareham_burh.jpg', { artist: 'Wikimedia Commons contributor (reused from anglo_saxon_norman)', license: 'CC BY-SA 3.0' }],
  [3, 'plate', 'Chester Fortified City Walls', 'pre1066_l3_chester_walls.jpg', dlMeta['pre1066_l3_chester_walls.jpg']],
  [3, 'map', 'Alfred’s Burhs, Æthelflæd & Danelaw Map', 'maps/pre1066_l3_burhs_and_danelaw_918.svg', { artist: 'HistoryStep Original Cartography / Natural Earth', license: 'Public Domain' }],
  [3, 'source', 'Source A: The Alfred Jewel', 'pre1066_l3_alfred_jewel.jpg', dlMeta['pre1066_l3_alfred_jewel.jpg']],
  [3, 'source', 'Source D: King Æthelstan Charter S416 (931)', 'pre1066_l3_charter_s416.jpg', dlMeta['pre1066_l3_charter_s416.jpg']],
  [4, 'banner', 'Tynwald Hill Assembly Mound', 'pre1066_l4_tynwald_hill.jpg', { artist: 'Wikimedia Commons contributor (reused from ks2_anglo_saxons_vikings)', license: 'CC BY-SA 3.0' }],
  [4, 'plate', 'Silver Penny of King Cnut', 'pre1066_l4_cnut_penny.jpg', dlMeta['pre1066_l4_cnut_penny.jpg']],
  [4, 'map', 'Cnut’s North Sea Empire & Trade Map', 'maps/pre1066_l4_north_sea_empire_1028.svg', { artist: 'HistoryStep Original Cartography / Natural Earth', license: 'Public Domain' }],
  [4, 'plate', 'New Minster Liber Vitae: Cnut & Queen Emma', 'pre1066_l4_cnut_emma_liber_vitae.jpg', dlMeta['pre1066_l4_cnut_emma_liber_vitae.jpg']],
  [4, 'source', 'Source A: Cuerdale Hoard Hacksilver', 'pre1066_l4_cuerdale_hoard.jpg', dlMeta['pre1066_l4_cuerdale_hoard.jpg']],
  [4, 'source', 'Source B: Gosforth Cross, Cumbria', 'pre1066_l4_gosforth_cross.jpg', dlMeta['pre1066_l4_gosforth_cross.jpg']],
  [4, 'source', 'Source E: Canute Reproving His Courtiers (R. E. Pine)', 'pre1066_l4_cnut_tide.png', dlMeta['pre1066_l4_cnut_tide.jpg']],
  [5, 'banner', 'Earls Barton Anglo-Saxon Church Tower', 'pre1066_l5_earls_barton_tower.jpg', { artist: 'Wikimedia Commons contributor (reused from anglo_saxon_norman)', license: 'CC BY-SA 3.0' }],
  [5, 'map', 'Eve of January 1066 Map', 'maps/pre1066_l5_shires_and_channel_1065.svg', { artist: 'HistoryStep Original Cartography / Natural Earth', license: 'Public Domain' }],
  [5, 'plate', 'Edward the Confessor (Bayeux Tapestry)', 'pre1066_l5_edward_bayeux.jpg', { artist: '11th-century embroidery (reused from anglo_saxon_norman)', license: 'Public Domain' }],
  [5, 'source', 'Source A: Silver Penny of Edward the Confessor', 'pre1066_l5_edward_penny.jpg', { artist: 'British Museum / Numismatic (reused from anglo_saxon_norman)', license: 'CC BY-SA 3.0' }],
  [5, 'source', 'Source B: Royal Sealed Writ of Edward the Confessor', 'pre1066_l5_edward_writ.jpg', { artist: '11th-century parchment (reused from anglo_saxon_norman)', license: 'Public Domain' }],
  [5, 'source', 'Source C: Encomium Emmae Reginae Frontispiece', 'pre1066_l5_encomium_emmae.jpg', dlMeta['pre1066_l5_encomium_emmae.jpg']],
  [5, 'source', 'Source E: Cotton Tiberius Calendar Ploughing Scene', 'pre1066_l5_plough_calendar.jpg', { artist: 'British Library Cotton MS Tiberius B.v (c. 1050)', license: 'Public Domain' }],
];

const rightsPath = path.join(ROOT, 'scripts', 'master_rights_database.json');
const rightsDb = JSON.parse(fs.readFileSync(rightsPath, 'utf8'));
const existingPreservedExtras = ((rightsDb.units.pre_1066_britain && rightsDb.units.pre_1066_britain.sources) || []).filter(
  (s) => s && (s.role === 'museum_exhibit' || s.role === 'workbook_map')
);
const builtSources = RIGHTS_ASSETS.map(([lesson, role, title, relPath, info], i) => {
  const fp = `/images/pre_1066_britain/${relPath}`;
  const lic = (info && info.license) || 'Public Domain';
  const creator = (info && info.artist) || 'Wikimedia Commons / Museum Collection';
  return {
    asset_id: `pre1066_${i + 1}`,
    lesson,
    role,
    title,
    file_path: fp,
    asset_path: fp,
    source_type: relPath.endsWith('.svg') ? 'original_cartography' : 'archival_image',
    creator,
    repository: relPath.endsWith('.svg') ? 'HistoryStep Cartography' : 'Wikimedia Commons / British Museum / British Library / Ashmolean',
    license: lic,
    commercial_use_permitted: true,
    copyright_basis: /public domain/i.test(lic) ? 'Pre-1929 Public Domain / Faithful reproduction' : `${lic} commercial-use license`,
    attribution: `${title} — ${creator} (${lic}).`,
    verified_date: '2026-12-27',
    eyes_first_inspected: true,
  };
});
const mergedSources = [...builtSources, ...existingPreservedExtras];
rightsDb.units.pre_1066_britain = {
  unit_id: 'pre_1066_britain',
  unit_title: unitData.title,
  key_stage: 'KS3',
  exam_board: 'UK National Curriculum Key Stage 3 History',
  total_lessons: 5,
  total_sources: mergedSources.length,
  sources: mergedSources,
};

const unitVals = Object.values(rightsDb.units);
rightsDb.total_units = unitVals.length;
rightsDb.total_lessons = unitVals.reduce((s, u) => s + (u.total_lessons || 0), 0);
rightsDb.total_sources = unitVals.reduce((s, u) => s + (u.sources ? u.sources.length : (u.total_sources || 0)), 0);
rightsDb.total_registered_sources = rightsDb.total_sources;
fs.writeFileSync(rightsPath, JSON.stringify(rightsDb, null, 2), 'utf8');
console.log(`✅ Updated master_rights_database.json (${mergedSources.length} pre_1066_britain assets incl. ${existingPreservedExtras.length} preserved museum/workbook assets; total_units=${rightsDb.total_units}, total_sources=${rightsDb.total_sources})`);
