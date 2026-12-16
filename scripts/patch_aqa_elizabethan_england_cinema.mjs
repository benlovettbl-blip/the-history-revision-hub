#!/usr/bin/env node
/**
 * scripts/patch_aqa_elizabethan_england_cinema.mjs
 *
 * Upgrades `data/quick_story_cinema/aqa_elizabethan_england.json` (13 lessons, 130 beats)
 * to the HistoryStep Cinema v3 Spoken-Clarity & Rotating Cast A/B Standard:
 *   - avgWps <= 14.5, maxSentWords <= 24, Reading Age <= 14.5
 *   - Zero camera-only deictics (100% phone-in-pocket AND on-screen ready)
 *   - Zero spoken "Source A-F" labels or banned brand/school tokens
 *   - 100% Grade 9 names, dates, stats, and causal detail retained
 *   - Rotating Cast A on Part 1 (lIdx 0..3) & Part 3 (lIdx 8..11)
 *     and Cast B on Part 2 (lIdx 4..7) & Part 4 Historic Environment (lIdx 12)
 *   - Headline graphic stats aligned verbatim with spoken beat text (--strict-numbers)
 *   - Resolves all 13 b7.image --strict-visuals repeat violations with Eyes-First inspected
 *     commercially-cleared non-portrait images, and improves lesson_3/b1 focus coordinates.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HISTORYSTEP_REVISION_VOICES } from './studio_voice_registry.mjs';
import { expandBritishDatesForSpeech } from './spoken_date_normalizer.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SPEC_PATH = path.join(ROOT, 'data', 'quick_story_cinema', 'aqa_elizabethan_england.json');

function countSyllables(word) {
  const w = String(word || '').toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return 0;
  if (w.length <= 3) return 1;
  const cleaned = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
  const m = cleaned.match(/[aeiouy]{1,2}/g);
  return Math.max(1, m ? m.length : 1);
}

function measureReadability(text) {
  const clean = String(text || '').replace(/<[^>]+>/g, ' ').replace(/[—–]/g, ' ').replace(/\s+/g, ' ').trim();
  const sentenceWords = (s) => s.match(/[A-Za-z0-9][A-Za-z0-9'’-]*/g) || [];
  const sents = clean.split(/[.!?]+/).map((s) => s.trim()).filter((s) => sentenceWords(s).length >= 2);
  const words = clean.match(/[A-Za-z][A-Za-z'’-]*/g) || [];
  let syls = 0;
  for (const w of words) syls += countSyllables(w);
  const wps = words.length / Math.max(1, sents.length);
  const spw = syls / Math.max(1, words.length);
  const fkGrade = 0.39 * wps + 11.8 * spw - 15.59;
  const maxSentWords = sents.reduce((mx, s) => Math.max(mx, sentenceWords(s).length), 0);
  return {
    words: words.length,
    sents: sents.length,
    avgWps: Number(wps.toFixed(1)),
    maxSentWords,
    fkGrade: Number(fkGrade.toFixed(1)),
    readingAge: Number((fkGrade + 5).toFixed(1)),
  };
}

function twoDigitToWords(n) {
  const ones = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
  const teens = ['ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  const tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  if (n === 0) return 'hundred';
  if (n < 10) return `oh-${ones[n]}`;
  if (n < 20) return teens[n - 10];
  const t = Math.floor(n / 10);
  const o = n % 10;
  return o ? `${tens[t]}-${ones[o]}` : tens[t];
}

function yearToSpeech(yStr) {
  const y = Number(yStr);
  const cent = Math.floor(y / 100);
  const rem = y % 100;
  const centWord = cent === 15 ? 'fifteen' : cent === 16 ? 'sixteen' : String(cent);
  if (rem === 0) return `${centWord} hundred`;
  return `${centWord} ${twoDigitToWords(rem)}`;
}

function applyElizabethanPhonetics(raw) {
  let t = expandBritishDatesForSpeech(String(raw || ''));

  // Year ranges & decades
  t = t
    .replace(/\b1594[–-]97\b/g, 'fifteen ninety-four to ninety-seven')
    .replace(/\b1577[–-]80\b/g, 'fifteen seventy-seven to eighty')
    .replace(/\b1562[–-]68\b/g, 'fifteen sixty-two to sixty-eight')
    .replace(/\b1558[–-]1603\b/g, 'fifteen fifty-eight to sixteen oh-three')
    .replace(/\b1590s\b/g, 'fifteen-nineties')
    .replace(/\b1580s\b/g, 'fifteen-eighties')
    .replace(/\b1570s\b/g, 'fifteen-seventies')
    .replace(/\b1560s\b/g, 'fifteen-sixties');

  // Comma-formatted figures & currency BEFORE bare 4-digit years
  t = t
    .replace(/£400,000\b/g, 'four hundred thousand pounds')
    .replace(/£20\b/g, 'twenty pounds')
    .replace(/\b4,700%/g, 'four thousand seven hundred per cent')
    .replace(/\b30%/g, 'thirty per cent')
    .replace(/\b10%/g, 'ten per cent')
    .replace(/\b27,000\b/g, 'twenty-seven thousand')
    .replace(/\b16,000\b/g, 'sixteen thousand')
    .replace(/\b4,600\b/g, 'four thousand six hundred')
    .replace(/\b3,000-seat\b/g, 'three-thousand-seat')
    .replace(/\b3,000\b/g, 'three thousand')
    .replace(/\b2,000\b/g, 'two thousand')
    .replace(/\b1,200\b/g, 'one thousand two hundred')
    .replace(/\b1,000\b/g, 'one thousand');

  // Bare 4-digit Tudor / Stuart years
  t = t.replace(/\b(15\d{2}|160\d)\b/g, (m) => yearToSpeech(m));

  const pairs = [
    // Monarchs, Roman numerals & titles
    [/\bElizabeth I([’']s)?\b/g, (_, s) => `Elizabeth the First${s || ''}`],
    [/\bMary I([’']s)?\b/g, (_, s) => `Mary the First${s || ''}`],
    [/\bHenry VIII([’']s)?\b/g, (_, s) => `Henry the Eighth${s || ''}`],
    [/\bHenry VII([’']s)?\b/g, (_, s) => `Henry the Seventh${s || ''}`],
    [/\bPhilip II([’']s)?\b/g, (_, s) => `Philip the Second${s || ''}`],
    [/\bJames VI([’']s)?\b/g, (_, s) => `James the Sixth${s || ''}`],
    [/\bRichard II\b/g, 'Richard the Second'],
    [/\bPope Pius V([’']s)?\b/g, (_, s) => `Pope Pius the Fifth${s || ''}`],

    // Abbreviations & count nouns
    [/\bMPs\b/g, 'Members of Parliament'],
    [/\bMP\b/g, 'Member of Parliament'],
    [/\bJPs\b/g, 'Justices of the Peace'],
    [/\bJP\b/g, 'Justice of the Peace'],
    [/\bSt\.?\s+Paul([’']s)?\b/g, (_, s) => `Saint Paul${s || ''}`],
    [/\b1834\b/g, 'eighteen thirty-four'],
    [/\b400\b/g, 'four hundred'],
    [/\b300\b/g, 'three hundred'],
    [/\b200\b/g, 'two hundred'],
    [/\b140\b/g, 'one hundred and forty'],
    [/\b130\b/g, 'one hundred and thirty'],
    [/\b115\b/g, 'one hundred and fifteen'],
    [/\b60\b/g, 'sixty'],
    [/\bsix a\.m\./gi, 'six AM'],

    // British & European Elizabethan names / places (proven Studio phonetics)
    [/\bBurghley([’']s)?\b/g, (_, s) => `Bur-lee${s || ''}`],
    [/\bFotheringhay([’']s)?\b/g, (_, s) => `Foth-er-ing-gay${s || ''}`],
    [/\bLochleven\b/g, 'Lock-lee-ven'],
    [/\bCalais([’']s)?\b/g, (_, s) => `Cal-ay${s || ''}`],
    [/\bGravelines\b/g, 'Grav-leen'],
    [/\bCádiz\b|\bCadiz\b/g, 'Cah-diz'],
    [/\bAnjou\b/g, 'On-joo'],
    [/\bLa Volta\b/g, 'La Vol-ta'],
    [/\bDevereux\b/g, 'Dev-er-oo'],
    [/\bCacafuego\b/g, 'Cah-cah-fway-go'],
    [/\bRaleigh([’']s)?\b/g, (_, s) => `Raw-lee${s || ''}`],
    [/\bRoanoke\b/g, 'Roh-a-noke'],
    [/\bCroatoan\b/gi, 'Crow-a-tone'],
    [/\bAlgonquian\b/g, 'Al-gon-kwee-an'],
    [/\bRegnans in Excelsis\b/g, 'Reg-nanz in Ex-chel-sis'],
    [/\bDouai\b/g, 'Doo-ay'],
    [/\bPhelippes([’']s)?\b/g, (_, s) => `Fill-ips${s || ''}`],
    [/\bMedina Sidonia([’']s)?\b/g, (_, s) => `Me-dee-na Si-doh-nee-ah${s || ''}`],
    [/\bOrtelius([’']s)?\b/g, (_, s) => `Or-tee-lee-us${s || ''}`],
    [/\bMercator([’']s)?\b/g, (_, s) => `Mer-kay-ter${s || ''}`],
    [/\bBruegel([’']s)?\b/g, (_, s) => `Broy-gel${s || ''}`],
    [/\bHoefnagel([’']s)?\b/g, (_, s) => `Hoof-nah-gel${s || ''}`],
    [/\brecusancy\b/gi, 'reck-yoo-zan-see'],
    [/\bEl Escorial\b/g, 'El Es-cor-ee-al'],
  ];

  for (const [re, rep] of pairs) {
    t = t.replace(re, rep);
  }
  return t.replace(/\s{2,}/g, ' ').trim();
}

const COVER_HOOK_SUBS = {
  lesson_1: 'Press Play to explore Joris Hoefnagel’s 1582 panorama of Nonsuch Palace as two historians unpack royal patronage and court power.',
  lesson_2: 'Press Play to explore Westminster’s sixteenth-century Parliament chamber as two historians trace Privy Council control, MP clashes, and local JPs.',
  lesson_3: 'Press Play to explore Lucas de Heere’s Allegory of the Tudor Succession as two historians unpack marriage diplomacy and royal propaganda.',
  lesson_4: 'Press Play to explore the c.1600 Procession Picture as two historians dissect Robert Cecil, the Earl of Essex, Ireland, and 1601.',
  lesson_5: 'Press Play to explore Hardwick Hall’s towering stone facade as two historians test the ‘Golden Age’ myth against everyday reality.',
  lesson_6: 'Press Play to explore Johannes de Witt’s 1596 sketch of the Swan Theatre as two historians unpack stagecraft, Shakespeare, and royal protection.',
  lesson_7: 'Press Play to explore Pieter Bruegel’s The Harvesters as two historians trace inflation, enclosure, Thomas Harman’s fears, and the 1601 Poor Law.',
  lesson_8: 'Press Play to explore Abraham Ortelius’s 1570 world map as two historians weigh ship tech, Hawkins, Drake, Raleigh, and the East India Company.',
  lesson_9: 'Press Play to explore the hand-coloured 1569 Bishops’ Bible frontispiece as two historians weigh the Middle Way, Durham, and Edmund Campion.',
  lesson_10: 'Press Play to explore Frans Hogenberg’s 1566 iconoclasm engraving as two historians examine Puritan demands, Grindal, Whitgift, and Parliament.',
  lesson_11: 'Press Play to explore the 1587 Dutch eyewitness watercolour of Fotheringhay as two historians trace Lochleven, ciphers, and execution.',
  lesson_12: 'Press Play to explore Cornelis van Wieringen’s Armada battle canvas as two historians trace Antwerp, Cadiz, fireships, Gravelines, and storms.',
  lesson_13: 'Press Play to explore J.M.W. Turner’s engraving of Kenilworth Castle as two historians read three iconic Elizabethan environments.',
};

const B1_FOCUS_FIXES = {
  lesson_3: { scale: 1.56, originX: 84, originY: 56 },
};

const B8_LABELS = {
  lesson_1: '9. Nonsuch Court Verdict',
  lesson_2: '9. Westminster Verdict',
  lesson_3: '9. Succession Verdict',
  lesson_4: '9. Late-Reign Verdict',
  lesson_5: '9. Hardwick Verdict',
  lesson_6: '9. Theatre Verdict',
  lesson_7: '9. Rural Reality Verdict',
  lesson_8: '9. Global Map Verdict',
  lesson_9: '9. Settlement Verdict',
  lesson_10: '9. Puritan Threat Verdict',
  lesson_11: '9. Fotheringhay Verdict',
  lesson_12: '9. Channel Fleet Verdict',
  lesson_13: '9. Kenilworth Verdict',
};

const B7_IMAGE_FIXES = {
  lesson_1: {
    image: '/images/aqa_elizabethan_england/atlas/aqa_elizabethan_england_era_1_court_parliament.svg',
    caption: 'Reference Map of Whitehall, Hampton Court, Kenilworth, and Norwich alongside the Tower of London and Burghley House.',
    sourceTag: 'SYNTHESIS · ROYAL COURT',
    sourceMeta: 'AQA 8145/2B Cartography',
  },
  lesson_2: {
    image: '/images/aqa_elizabethan_england/l01_banner_hampton_court.jpg',
    caption: 'Hampton Court Palace beside the Thames, where Elizabeth’s Privy Council regularly met to steer national policy.',
    sourceTag: 'SYNTHESIS · TUDOR STATE',
    sourceMeta: 'Hampton Court · Council & Crown',
  },
  lesson_3: {
    image: '/images/eee/museum/museum_05_elizabethan_silver_pomander_1580.jpg',
    caption: 'Engraved silver Elizabethan pomander (c.1580), emblem of the courtly splendour projecting the Virgin Queen’s authority.',
    sourceTag: 'SYNTHESIS · GLORIANA',
    sourceMeta: 'Elizabethan Silver Pomander (c.1580)',
  },
  lesson_4: {
    image: '/images/aqa_elizabethan_england/l01_s_whitehall_hollar.jpg',
    caption: 'Wenceslaus Hollar’s view of Whitehall Palace, where Robert Cecil’s faction and Elizabeth’s 1601 Golden Speech steadied late Tudor rule.',
    sourceTag: 'SYNTHESIS · LATE AUTHORITY',
    sourceMeta: 'Whitehall Palace · Crown & Faction',
  },
  lesson_5: {
    image: '/images/aqa_elizabethan_england/atlas/aqa_elizabethan_england_era_2_society_voyages.svg',
    caption: 'Part 2 Atlas linking Hardwick Hall’s gentry prosperity with Norwich, Stamford’s almshouses, and Plymouth’s global ports.',
    sourceTag: 'SYNTHESIS · TWO ENGLANDS',
    sourceMeta: 'AQA 8145/2B Geography',
  },
  lesson_6: {
    image: '/images/aqa_elizabethan_england/cinema/c12_bermondsey_festival_1569.jpg',
    caption: 'A Fête at Bermondsey (c.1569), capturing the music, dancing, and leisure shared across suburban Elizabethan London.',
    sourceTag: 'SYNTHESIS · TUDOR CULTURE',
    sourceMeta: 'Music, Dance & Popular Spectacle',
  },
  lesson_7: {
    image: '/images/aqa_elizabethan_england/l07_norwich_guildhall_tudor.jpg',
    caption: 'Norwich Guildhall, where town magistrates led the 1570 Census of the Poor and piloted local poor rates.',
    sourceTag: 'SYNTHESIS · NORWICH TO 1601',
    sourceMeta: 'Norwich Guildhall · Civic Relief',
  },
  lesson_8: {
    image: '/images/eee/kt3/l11_s0_mercator_world_map_1569.jpg',
    caption: 'Gerardus Mercator’s 1569 world chart projection, allowing Elizabethan mariners to plot true deep-ocean compass bearings.',
    sourceTag: 'SYNTHESIS · GLOBAL CHARTS',
    sourceMeta: 'Gerardus Mercator · 1569 Projection',
  },
  lesson_9: {
    image: '/images/eee/museum/museum_01_elizabethan_communion_cup_1584.jpg',
    caption: 'Elizabethan silver Communion cup (1584), replacing ornate Catholic chalices across English parish churches.',
    sourceTag: 'SYNTHESIS · SETTLEMENT',
    sourceMeta: 'Elizabethan Silver Communion Cup (1584)',
  },
  lesson_10: {
    image: '/images/aqa_elizabethan_england/cinema/c19_book_common_prayer_1559.jpg',
    caption: 'The 1559 Book of Common Prayer, which Elizabeth and Archbishop Whitgift forced every English minister to accept in full.',
    sourceTag: 'SYNTHESIS · CONFORMITY',
    sourceMeta: 'Elizabethan Book of Common Prayer',
  },
  lesson_11: {
    image: '/images/eee/museum/museum_02_mary_stuart_silver_casket.jpg',
    caption: 'Silver casket linked to Mary, Queen of Scots, whose intercepted letters and plots drove nineteen years of Elizabethan security crises.',
    sourceTag: 'SYNTHESIS · MARY STUART',
    sourceMeta: 'Casket Associated With Mary, Queen of Scots',
  },
  lesson_12: {
    image: '/images/aqa_elizabethan_england/armada_phase2_calais_fireships.svg',
    caption: 'Tactical map of Calais Roads and Dunkirk, showing midnight fireships and Dutch blockaders breaking the Spanish invasion link-up.',
    sourceTag: 'SYNTHESIS · ARMADA DEFEAT',
    sourceMeta: 'AQA 8145/2B/C Cartography',
  },
  lesson_13: {
    image: '/images/aqa_elizabethan_england/he_2028_kenilworth_privy_garden.jpg',
    caption: 'Reconstructed Elizabethan Privy Garden at Kenilworth Castle, created by Robert Dudley alongside Leicester’s Building for Elizabeth I’s 1575 visit.',
    sourceTag: 'SYNTHESIS · KENILWORTH GARDENS',
    sourceMeta: 'Kenilworth Castle · Warwickshire',
  },
};

const BEATS_BY_LESSON = {
  lesson_1: [
    'England, 1582. Queen Elizabeth’s gilded coach rolls past Nonsuch Palace. How did she use her court, patronage, and ministers to rule?',
    'Armed guards march beside her red-plumed coach as courtiers ride ahead. <short pause> Every royal trip worked as theatre. Subjects saw majesty, power, and order wherever the Queen went.',
    'Elizabeth knew how fast royal luck could turn. Henry VIII called her illegitimate after killing her mother, Anne Boleyn. <short pause> Mary I even locked her in the Tower in 1554. She took the crown in 1558 cautious and sharp.',
    'Up to 1,000 nobles and servants packed Whitehall Palace when royal barges docked. <short pause> Elizabeth controlled patronage—jobs, land, and trade grants. Summer progresses to noble homes kept great lords loyal and short of spare cash.',
    'Elizabeth prized brains over noble blood. William Cecil, later Lord Burghley, served forty years checking accounts and guiding policy. <short pause> Charming Sir Christopher Hatton steered the Commons and rose to Lord Chancellor.',
    'Beside cautious Burghley stood two bold Protestants. Spy chief Sir Francis Walsingham paid codebreakers and agents across Europe to smash Catholic plots. <short pause> Royal favourite Robert Dudley, Earl of Leicester, urged armed help abroad.',
    'Did Burghley secretly rule England? Even proud Knights of the Garter carried Elizabeth’s canopy. <short pause> When Burghley and Leicester clashed, she listened and stalled. Playing rivals off kept final control in her hands.',
    'Three pillars kept Elizabeth safe. Tower danger taught her sharp caution. Gentry ministers like Burghley ran steady state work. <short pause> Whitehall’s patronage machine turned noble ambition into loyal service.',
    'Across Nonsuch, Whitehall, and country houses, Elizabeth turned her court into a tight arena. <short pause> Flattery, royal favour, and costly visits replaced armed noble revolt.',
    'For thirty years, balancing Burghley, Walsingham, Dudley, and Hatton kept England calm. <short pause> Once those trusted elders died in the 1590s, a far nastier fight for favour broke out.',
  ],
  lesson_2: [
    'Westminster, Tudor England. There was no full-time Parliament and no paid police force. How well did Elizabeth rule through Council, MPs, and counties?',
    'In Parliament’s packed hall, the Queen sits high under a canopy above lords and bishops. <short pause> Four hundred Commons MPs crowd behind a wooden rail. Parliament met only when she chose.',
    'Daily rule sat with the Privy Council, stamping laws under the Great Seal. <short pause> Elizabeth cut Mary I’s forty councillors down to nineteen trusted men. They met almost daily to run trade, defence, and plots.',
    'Parliament sat for just thirteen sessions in forty-four years, passing over 400 Acts. <short pause> Elizabeth called MPs mainly to vote war taxes. Privy Councillors sat in the Commons to guide bills smoothly.',
    'Rows flared when MPs crossed royal lines. Elizabeth allowed talks on trade and roads. Yet she kept marriage, faith, and heirs under her royal prerogative. <short pause> When Puritan MP Peter Wentworth demanded free speech, she jailed him.',
    'By 1601, inflation and Spanish war made Elizabeth pay courtiers with monopolies on salt, starch, and iron. <short pause> Facing angry MPs, she scrapped hated patents and charmed Parliament in her 1601 Golden Speech.',
    'Across every shire on Saxton’s 1579 map, rule relied on unpaid gentry. <short pause> Lords Lieutenant drilled militias and coastal beacons. Unpaid Justices of the Peace fixed wages, judged Quarter Sessions, and enforced poor relief.',
    'Three tiers locked together to hold England steady. A small Privy Council led Whitehall policy. <short pause> Westminster voted taxes and laws. Unpaid county gentry enforced royal orders in every parish.',
    'Despite sharp rows over Peter Wentworth and monopolies, teamwork outweighed conflict at Westminster. <short pause> Queen and MPs shared one deep goal: keeping England safe and Protestant.',
    'Elizabeth mixed steel over her prerogative with timely charm on monopolies for forty-four years. <short pause> Even so, a bolder House of Commons left harder fights waiting for her Stuart heirs.',
  ],
  lesson_3: [
    'England, 1572. An unmarried queen broke every rule of Tudor politics. Why did Elizabeth I never marry, and how did that become strength?',
    'In Lucas de Heere’s painted scene, Mary I and Philip II stand beside Mars, god of war. <short pause> Across from them, Elizabeth leads Peace crushing a sword and Plenty holding fruit—sharp propaganda for ruling alone.',
    'Preachers like John Knox called female rule unnatural in 1558. Law also told wives to obey husbands. <short pause> When smallpox nearly killed Elizabeth in 1562, panicked councillors begged her to wed. Any husband risked taking her power.',
    'King Philip II of Spain offered marriage right away in 1559. <short pause> English folk still blamed Mary I’s Spanish match for war and losing Calais. Elizabeth stalled Philip politely without making a quick foe.',
    'Her heart leaned toward Englishman Robert Dudley, her bold partner in the court dance La Volta. <short pause> When his wife Amy Robsart died mysteriously down stairs in 1560, scandal hit. Burghley warned that wedding Dudley risked war.',
    'In 1578, forty-five-year-old Elizabeth courted Francis, Duke of Anjou, brother of France’s king. <short pause> Furious Protestants marched out, and writer John Stubbs lost his hand. Yet dangling talks kept Catholic France split from Spain.',
    'Refusing every suitor, Elizabeth built the Virgin Queen myth. <short pause> She claimed to be married to England and controlled all royal images. Accession Day jousts on 17 November praised radiant Gloriana.',
    'Three pressures shaped her path: Knox’s attacks on women, the Dudley scandal, and sly French talks. <short pause> Staying single was no accident. It split foreign foes and kept her crown undivided.',
    'Across Henry VIII’s painted family, Elizabeth turned a risky flaw into a shrewd shield. <short pause> Courtship games bought England vital time while blocking a joint Catholic attack.',
    'Gloriana praise built deep loyalty behind an unmarried queen. <short pause> Yet refusing to wed or name an heir left Catholic Mary, Queen of Scots standing dangerously close to the throne.',
  ],
  lesson_4: [
    'London, 1600. War, hunger, and bitter court feuds shook Elizabeth’s ageing court. Did Essex’s 1601 revolt prove her late rule was weak?',
    'Near seventy, Elizabeth rides under a silk canopy painted with a calm, youthful face. <short pause> That smooth mask hid real strain. Old loyal ministers were dead, and royal coffers stood low.',
    'Within ten years, death took Dudley, Walsingham, Hatton, and loyal Lord Burghley in 1598. <short pause> Burghley’s careful son Robert Cecil became Secretary of State. Hungry young nobles fought hard for shrinking prizes.',
    'Along Whitehall and the Strand, Robert Cecil’s quiet desk work clashed with fiery Robert Devereux, Earl of Essex. <short pause> Proud Essex craved war glory. After he turned his back in council, Elizabeth boxed his ear.',
    'Sent to Ireland in 1599 with 16,000 soldiers to crush Hugh O’Neill, Essex wasted months and signed a secret truce. <short pause> He then burst muddy into Elizabeth’s room. Losing his sweet wines monopoly broke him.',
    'On 8 February 1601, Essex paid actors to stage Richard II and locked four councillors inside Essex House. <short pause> He marched 200 armed men into London, yet zero citizens backed him. Essex died a traitor at the Tower.',
    'On 30 November 1601, Elizabeth healed Parliament’s monopolies anger with her Golden Speech. <short pause> Cancelling hated patents before 140 kneeling MPs, she vowed no prince would ever love England more.',
    'Trace that clear chain: Essex failed in Ireland and lost his wealth. His Strand coup folded in hours. <short pause> Months later, Whitehall’s Golden Speech restored royal pride.',
    'Bad harvests, war bills, and bitter feuds truly tested Elizabeth’s last decade. <short pause> Even so, Essex’s fast collapse proved the old Queen never lost grip on London or her state.',
    'When Elizabeth died in March 1603, Robert Cecil smoothly named Protestant James VI of Scotland as King. <short pause> The feared Tudor bloodbath never came—proof of lasting Elizabethan order.',
  ],
  lesson_5: [
    'Derbyshire, 1597. Huge glass walls crown Bess of Hardwick’s new stone hall. Was Elizabeth’s reign a true Golden Age for all English folk?',
    'Hardwick Hall’s tall glass grids and roof E S initials boasted Bess of Hardwick’s vast wealth. <short pause> Builder Robert Smythson made “more glass than wall”—a home for peaceful show, never medieval siege war.',
    'Elizabethans viewed rank through a strict ladder called the Great Chain of Being. <short pause> Below Queen and fifty noble houses sat gentry, yeomen, and poor workers. Sumptuary Laws ruled what cloth each rank could wear.',
    'At rich feasts like Bermondsey, rising gentry showed off gains from old abbey farms and wool sales. <short pause> In the Great Rebuilding, owners added brick chimneys, carpets, pewterware, and crisp lace ruffs.',
    'New wealth built over seventy grammar schools where gentry and yeomen’s sons learned Latin, Greek, and speech from six a.m. <short pause> High fees and long days kept out most girls and farm workers’ children.',
    'Oxford, Cambridge, and London’s law Inns grew fast as Elizabeth set up Jesus College, Oxford in 1571. <short pause> Male literacy neared 30%, training clergy, lawyers, and county Justices of the Peace.',
    'Outside stone halls, the Golden Age faded for workers below the richest 10%. <short pause> Labourers ate dark rye bread and plain pottage in two-room huts, squeezed by rising prices and 1594–97 bad harvests.',
    'Two Englands lived side by side. Rich gentry gained Bermondsey feasts, Hardwick glass, and Oxford seats. <short pause> Meanwhile, landless farm hands lived one wet summer away from hunger.',
    'For gentry, merchants, and richer yeomen, internal peace brought a real Golden Age of homes, schools, and wealth. <short pause> Gains flowed straight to owners selling grain and wool as food prices rose.',
    'Calling the whole reign a Golden Age swallows Gloriana myths. <short pause> Behind Hardwick’s bright windows lay a deeply split land where hunger and plague crushed the working poor.',
  ],
  lesson_6: [
    'Southwark, 1596. London’s first full-time playhouses pack in crowds every afternoon. Why did Elizabethan theatre boom despite sharp Puritan attacks?',
    'Inside the Swan Theatre, actors perform by daylight on a raised wooden thrust stage. <short pause> One-penny groundlings pack the open yard below. Merchants and nobles sit dry inside three timber galleries.',
    'Before permanent playhouses, Tudor fun mirrored strict social rank. <short pause> Elizabeth and her lords rode hawking, hunted deer, and played real tennis. Workers played rough village football or sang ballads in alehouses.',
    'Rich and poor shared a taste for bloody sports. <short pause> Across the Thames in Southwark, roaring crowds bet on cockfights and chained bears fighting dogs—fierce rivals for new stages.',
    'When London’s council banned inn-yard plays inside city walls in 1574, James Burbage built The Theatre in Shoreditch. <short pause> In 1599 his sons moved its oak beams south to raise the 3,000-seat Globe.',
    'Under the 1572 Vagabonds Act, strolling actors without a licence risked whipping as beggars. <short pause> Noble patrons shielded groups like the Lord Chamberlain’s Men, letting William Shakespeare thrill London crowds.',
    'From pulpits like St Paul’s Cross, strict Puritans and City leaders blasted plays as dens of sin, theft, and plague. <short pause> Yet Elizabeth loved Christmas plays and checked scripts via her Master of the Revels.',
    'Three forces drove English theatre forward: court backing and Bankside crowds. <short pause> Gifted licensed writers like Shakespeare also thrilled lords and apprentices alike.',
    'More than fun, playhouses acted as a rare meeting place for every Tudor class. <short pause> History plays even preached loyal duty to the Crown and fear of civil revolt.',
    'Had Puritan preachers and London’s mayor won out, Bankside’s stages would have shut fast. <short pause> Royal backing and noble badges saved a burst of plays still loved today.',
  ],
  lesson_7: [
    'English fields, 1590s. Poverty is turning into an urgent national storm. Why did hardship soar, and how did laws shift by 1601?',
    'Every village hung on a dry August grain harvest cut by hand scythes. <short pause> England’s population swelled past four million. When rain spoiled four straight crops from 1594 to 1597, wheat prices doubled.',
    'Even pure silver shillings bought far less bread than a generation before. <short pause> Earlier coin tampering, Spanish rows blocking Antwerp’s wool sales, and closed abbey shelters wiped out old safety nets.',
    'New farm habits drove still more folk off the land. Landlords hedged open strips for sheep—known as enclosure. <short pause> One shepherd replaced twelve ploughmen, while steep rents pushed poor tenants onto roads.',
    'Gentry feared roaming beggars as rebels. Books like Thomas Harman’s 1567 Caveat mocked tricks by fake beggars. <short pause> Parliament’s 1572 Vagabonds Act ordered sturdy beggars whipped, ear-bored, or hanged.',
    'Smart towns showed whipping could not cure hunger. Norwich’s 1570 count found 2,000 needy folk—mostly women and children. <short pause> Norwich and Ipswich taxed townsfolk for work schemes, while Burghley built Stamford almshouses.',
    'After 1596 food riots shook Oxfordshire, Parliament passed the 1601 Elizabethan Poor Law. <short pause> Every parish raised Poor Rates via Overseers—aiding the sick, giving honest work, and locking idlers in Bridewells.',
    'Three forces reshaped poor relief. Rising prices and enclosure filled roads, and panic brought harsh whippings. <short pause> Norwich’s schemes inspired England’s first national Poor Law.',
    'Elizabethans never wiped out poverty or dropped tough laws on wandering vagrants. <short pause> Still, 1601 accepted that honest families could starve from price shocks and failed crops beyond their power.',
    'By turning Norwich’s ideas into fixed parish taxes, the 1601 Poor Law broke new ground. <short pause> It stayed the main shield of English poor relief for over two centuries until 1834.',
  ],
  lesson_8: [
    'Ortelius’s world map, 1570. English ships once stayed close to Europe. What drove Hawkins, Drake, and Raleigh across deep oceans from 1562 to 1600?',
    'Across the Atlantic, Spain claimed sole control of American silver and sea routes. <short pause> When religious rows cut England’s Antwerp cloth market, bold captains and London backers pushed out onto global seas.',
    'New gear made long sea trips safe to repeat. Brass astrolabes checked latitude beside Mercator’s sea charts. <short pause> Lateen sails and John Hawkins’s sleek, race-built ships outran heavy Spanish carracks.',
    'Tudor voyages also launched England’s cruel role in the Atlantic slave trade. <short pause> From 1562 to 1568, backed by royal investors, John Hawkins raided Guinea—selling over 1,200 enslaved Africans before Spain ambushed him.',
    'Secretly backed by Elizabeth, Francis Drake sailed round the world from 1577 to 1580. <short pause> He seized Spanish treasure ship Cacafuego and landed in California. Bringing £400,000 in silver gave investors a 4,700% return.',
    'Sir Walter Raleigh backed two English colonies on Virginia’s Roanoke Island from 1585. <short pause> Late crops, clashes with Algonquian neighbours, and Armada delays doomed 115 settlers. John White found only one carved word: “Croatoan”.',
    'Lasting sea power grew from joint-stock trade firms, not raids. <short pause> After Muscovy and Levant links, Elizabeth chartered the East India Company on 31 December 1600 for Asian spice and silk trade.',
    'Three threads mark English sea expansion: Hawkins’s brutal Guinea slave raids and Drake’s Pacific plunder. <short pause> Then the 1600 East India charter built lasting world trade.',
    'By 1600, England still held zero living American towns. <short pause> Even so, English ships, maps, and seamen had broken Spain’s grip on the world’s oceans.',
    'Driven by profit, rivalry, and new ships, Tudor sailors sowed both Britain’s global trade empire and its cruel slave trade. <short pause> Their daring raids also pushed England straight into war with Spain.',
  ],
  lesson_9: [
    'England, 1569. Elizabeth’s church compromise kept calm for ten years. How dangerous were English and foreign Catholics once that peace broke?',
    'On the 1569 Bishops’ Bible, Justice and Mercy crown Elizabeth above English prayers. <short pause> Named “Supreme Governor” instead of Head, she kept bishops and robes to calm Catholics while bringing back Protestant faith.',
    'The 1559 Act of Uniformity placed the English Book of Common Prayer in every church. <short pause> Mild Communion words let quiet “Church Papists” attend and dodge one-shilling fines while Elizabeth left hearts alone.',
    'Peace broke in November 1569. Catholic Earls Northumberland and Westmorland led 4,600 rebels into Durham Cathedral. <short pause> They tore up English Bibles and sang Mass—until royal troops crushed them and hanged hundreds.',
    'In February 1570, Pope Pius V issued his Papal Bull Regnans in Excelsis. <short pause> It cast Elizabeth out of the Church and told Catholics not to obey her. To Burghley and Walsingham, faith now meant treason.',
    'To save their faith, William Allen trained priests at Douai from 1568. Jesuits like Edmund Campion arrived in 1580. <short pause> Campion preached faith, not revolt—yet spies caught him and he died at Tyburn.',
    'Parliament hit back with harsh laws. In 1581, recusancy fines leaped to £20 a month. <short pause> By 1585, hiding a foreign priest meant death. Still, most English Catholics stayed loyal when Spain sailed.',
    'Three shifts shaped Crown policy: the broad 1559 Prayer Book bought early peace. <short pause> Durham’s 1569 revolt and Rome’s Bull sparked fear, and 1580s laws crushed Catholic resistance.',
    'English Catholics rarely shook the throne on their own. <short pause> Real peril hit only when foreign armies from Spain, Rome, and Mary Stuart threatened to back local unrest.',
    'Mixing early tact with fierce post-1570 fines and spies, Elizabeth checked the Catholic danger. <short pause> At the same time, strict Puritans inside her Church pushed for far deeper change.',
  ],
  lesson_10: [
    'Europe, 1566. While Catholics missed Rome, strict Puritans claimed Elizabeth’s Church stopped halfway. Why did she clash with Puritans, and why did they fail?',
    'In Antwerp’s church, Calvinist groups climb ladders to smash statues and strip gilded altars. <short pause> Seeing European riots frightened Elizabeth. Dropping bishops and order might soon make subjects question her royal crown.',
    'Many Puritans fled Mary I’s fires to John Calvin’s Geneva and brought back the 1560 Geneva Bible. <short pause> They wanted plain worship tied strictly to scripture—with no stained glass, organs, rings, or kneeling.',
    'Elizabeth loved fine church music, stained glass, and priests in white robes. <short pause> When Puritan clergy refused “popish” gowns in 1566, Archbishop Matthew Parker used his Book of Advertisements to sack thirty-seven priests.',
    'Fights grew over prophesyings—local Bible meetings where clergy practised lively sermons. <short pause> Fearing plots, Elizabeth told bishops to stop them. When Archbishop Edmund Grindal bravely refused in 1576, she suspended him.',
    'In 1583 Elizabeth named hardliner John Whitgift Archbishop at Lambeth Palace. <short pause> Whitgift’s Three Articles forced priests to swear full loyalty to crown rule, bishops, and the Prayer Book—sacking 300 men.',
    'Puritan strength soon split from inside. Coarse 1588 Martin Marprelate tracts mocking bishops shocked gentlefolk. <short pause> Patrons Leicester and Walsingham died, and the 1593 Act hanged Separatists Barrow and Greenwood.',
    'Three archbishops held Elizabeth’s line firm. Parker enforced white vestments, and Grindal fell over Bible talks. <short pause> Later, Whitgift’s Three Articles from Lambeth broke Puritan power.',
    'Unlike foreign-backed Catholic plotters, English Puritans never sought to kill Elizabeth or bring in Spain. <short pause> They needed a living Protestant queen far too badly to launch an armed revolt.',
    'With Whitgift’s Three Articles and iron will, Elizabeth saved her bishops and Prayer Book untouched. <short pause> Quiet Puritan faith still lived on in parishes and Parliament, ready to test her Stuart heirs.',
  ],
  lesson_11: [
    'Fotheringhay Castle, February 1587. For nineteen years, Mary, Queen of Scots menaced Elizabeth’s throne. Why did execution take until 1587?',
    'Inside the Great Hall, Mary kneels at a black wooden block while guards burn her bloodstained clothes outdoors. <short pause> Officials feared Catholic pilgrims would keep any cloth scrap as a saint’s relic.',
    'As Henry VII’s great-granddaughter, Catholic Mary held a strong claim to England’s throne. <short pause> After her husband Darnley died at Kirk o’ Field in 1567, Scots locked her on Lochleven Island until she fled south.',
    'Holding Mary at Carlisle Castle in May 1568 gave Elizabeth four grim choices. <short pause> Freeing her risked French or Spanish troops; killing a queen shocked Europe. Elizabeth chose long English house arrest.',
    'Captive Mary drew Spanish-backed plots from Philip II’s Escorial palace. <short pause> The 1571 Ridolfi Plot killed the Duke of Norfolk. After the 1583 Throckmorton Plot, MPs passed the 1584 Bond of Association.',
    'In 1586 spy chief Sir Francis Walsingham sprung his trap at Chartley Hall. <short pause> Double agent Gilbert Gifford hid Babington’s coded notes in beer barrels for Thomas Phelippes—catching Mary backing Elizabeth’s murder.',
    'Lord Burghley sketched the courtroom for Mary’s October 1586 Fotheringhay trial, with an empty seat for Elizabeth and Mary at A. <short pause> Found guilty, Mary waited until Burghley rushed the signed warrant north.',
    'Three steps sealed Mary Stuart’s doom: her 1568 flight from Lochleven gave rebels a living heir. <short pause> Walsingham’s decoded Babington cipher proved guilt, and Fotheringhay’s trial brought lawful death.',
    'Elizabeth stalled nineteen years because she feared breaking the rule against killing a crowned queen. <short pause> Once Mary’s head fell on 8 February 1587, home Catholic plots dried up fast.',
    'Before death, Mary left her English claim to King Philip II of Spain. <short pause> Killing England’s Catholic heir brought peace at home—while handing Madrid its final trigger for the 1588 Armada.',
  ],
  lesson_12: [
    'The English Channel, July 1588. Spain’s 130 warships sail north toward England. Why did war break out, and how did England win?',
    'Tall Spanish galleons towered above the waves like sea forts built to grapple and board decks. <short pause> Heavy hulls turned slowly against England’s low, fast warships firing broadsides from safe range.',
    'War grew from religion, Drake’s raids, and the Dutch Revolt. <short pause> After Spain took Antwerp in 1585, Elizabeth signed the Treaty of Nonsuch and sent Leicester to Holland. Philip II swore to invade.',
    'Before Spain could sail, Francis Drake raided Cadiz harbour in April 1587. <short pause> Burning thirty ships and seasoned oak staves stalled Spain a full year. Food packed in green wood soon rotted at sea.',
    'Seen off Cornwall on 29 July 1588, Medina Sidonia’s crescent sailed smoothly to Calais, waiting for Parma’s 27,000 troops. <short pause> At midnight on 7 August, eight blazing English fireships scattered his fleet.',
    'At dawn on 8 August off Gravelines, English four-wheeled cannons fired three times faster than clumsy Spanish guns. <short pause> At Tilbury camp, Elizabeth rallied soldiers with “the heart and stomach of a king”.',
    'Driven north without anchors, fierce gales wrecked over 60 Spanish ships off Scotland and rocky Ireland. <short pause> Victory medals thanked God’s winds as Elizabeth rode to St Paul’s in grand triumph.',
    'Three causes broke the Armada: Drake’s Cadiz strike spoiled Spanish food casks. <short pause> Calais fireships and fast Gravelines gunnery shattered the fleet, and Atlantic gales wrecked anchorless hulls.',
    'Wild weather alone never beat Philip II in 1588. <short pause> Spain’s flawed Dunkirk plan, Cadiz’s burned staves, midnight fireships, and English guns broke the invasion before storms hit.',
    'Spain rebuilt its fleets and fighting lasted until 1604. <short pause> Still, beating the 1588 Armada saved Protestant England and Dutch freedom—crowning Elizabeth’s reign with lasting sea power.',
  ],
  lesson_13: [
    'Warwickshire, Tudor England. History lives in coastlines, stone halls, and almshouses as clearly as in books. How do sites reveal Elizabethan power?',
    'Turner’s print shows Kenilworth’s tall sandstone ruins rising beside its calm lake, the Mere. <short pause> A fierce Norman keep stands beside vast Tudor windows—stone proof that nobles prized royal hospitality over war.',
    'To read any historic site like a scholar rather than a day-tripper, use five clear lenses. <short pause> Check location, intended use, physical plan, key people, and wider Tudor culture.',
    'First, trace the 1588 Armada sea route plotted on Robert Adams’s Channel charts. <short pause> English ports supplied swift shot, while shallow Flemish banks denied Medina Sidonia any safe harbour to meet Parma.',
    'Second, Kenilworth Castle in Warwickshire, given to Robert Dudley in 1563. <short pause> Mason William Spicer added glass-walled Leicester’s Building and a Privy Garden. Dudley staged a nineteen-day visit in 1575 to woo Elizabeth.',
    'Third, Lord Burghley’s Almshouses by Stamford’s River Welland bridge on the Great North Road. <short pause> Rebuilt in the 1597 famine for thirteen poor old men, their stone rooms and strict rules show Tudor civic order.',
    'Sharp historical judgement never leans on one cause alone. <short pause> Weigh physical features—Flemish shoals, Kenilworth’s glass, or Stamford’s stone rules—against leadership, money, faith, and rival forces.',
    'Three sites tie local ground to national history: Channel tides shaped 1588 survival. <short pause> Warwickshire glass displayed court ambition, and Stamford stone modelled careful aid for the deserving poor.',
    'Historic sites are never dull scenery behind big events. <short pause> Every sea chart, glazed tower, and almshouse doorway holds real human pride, faith, fear, and duty.',
    'From Flemish sandbanks to Kenilworth glass and Stamford stone, real landscapes anchor Elizabethan England. <short pause> They show power, wealth, poverty, and survival carved straight into England’s soil and seas.',
  ],
};

function main() {
  const spec = JSON.parse(fs.readFileSync(SPEC_PATH, 'utf8'));
  if (!Array.isArray(spec.lessons) || spec.lessons.length !== 13) {
    throw new Error(`Expected 13 lessons in aqa_elizabethan_england.json, found ${spec.lessons?.length}`);
  }

  const deicticRe = /\b(zoom|move\s+in|move\s+close|look\s+closely|look\s+at|look\s+across|look\s+up|notice\s+the|notice\s+how|standing\s+here|pull\s+back|step\s+back|shown\s+here|seen\s+here|here\s+on\s+the|on\s+the\s+left|on\s+the\s+right|peer\s+into|this\s+poster|this\s+photo|this\s+painting|this\s+drawing|this\s+engraving|this\s+bible|this\s+quarto|this\s+very\s+cipher|this\s+courtroom|this\s+Westminster|that\s+headline)\b/i;
  const badBeats = [];

  spec.lessons.forEach((lesson, lIdx) => {
    const lid = lesson.lessonId;
    const rewritten = BEATS_BY_LESSON[lid];
    if (!rewritten || rewritten.length !== lesson.beats.length) {
      throw new Error(`Beat mismatch for ${lid}: expected ${lesson.beats.length}, got ${rewritten?.length}`);
    }

    if (COVER_HOOK_SUBS[lid] && lesson.cover) {
      lesson.cover = { ...lesson.cover, hookSub: COVER_HOOK_SUBS[lid] };
    }

    // Cast A (rev_female_modern_gb + rev_male_northern_gb) on Part 1 (0..3) & Part 3 (8..11)
    // Cast B (rev_female_scottish_gb + rev_male_modern_gb) on Part 2 (4..7) & Part 4 Historic Env (12)
    const useCastA = lIdx < 4 || (lIdx >= 8 && lIdx <= 11);
    const femaleKey = useCastA ? 'rev_female_modern_gb' : 'rev_female_scottish_gb';
    const maleKey = useCastA ? 'rev_male_northern_gb' : 'rev_male_modern_gb';

    lesson.beats = lesson.beats.map((b, bIdx) => {
      const isFemale = bIdx === 0 || bIdx % 2 === 1;
      const voiceKey = isFemale ? femaleKey : maleKey;
      const speaker = isFemale ? 'Presenter A' : 'Presenter B';
      const style = HISTORYSTEP_REVISION_VOICES[voiceKey].style;
      const text = rewritten[bIdx];
      const ttsText = applyElizabethanPhonetics(text);

      if (deicticRe.test(text)) {
        badBeats.push(`${lid}/b${bIdx}: camera deictic -> "${text}"`);
      }
      if (/\bSource\s+[A-F]\b/i.test(text) || /\bSource\s+[A-F]\b/i.test(ttsText)) {
        badBeats.push(`${lid}/b${bIdx}: spoken Source X label`);
      }

      const nextBeat = {
        ...b,
        speaker,
        voiceKey,
        style,
        pauseBeforeSec: bIdx === 0 ? 0.12 : 0.08,
        pauseAfterSec: bIdx === lesson.beats.length - 1 ? 1.5 : 0.16,
        text,
        ttsText,
      };

      if (bIdx === 1 && B1_FOCUS_FIXES[lid]) {
        Object.assign(nextBeat, B1_FOCUS_FIXES[lid]);
      }
      if (bIdx === 7 && B7_IMAGE_FIXES[lid]) {
        Object.assign(nextBeat, B7_IMAGE_FIXES[lid]);
      }
      if (bIdx === 8 && B8_LABELS[lid]) {
        nextBeat.label = B8_LABELS[lid];
      }

      return nextBeat;
    });
  });

  if (badBeats.length) {
    throw new Error(`Deictic/label violations:\n  - ${badBeats.join('\n  - ')}`);
  }

  const allText = spec.lessons.flatMap((l) => l.beats.map((b) => b.text)).join(' ');
  const stats = measureReadability(allText);
  console.log('📊 Elizabethan England 13-Lesson Cinema Readability Stats:', stats);
  spec.lessons.forEach((l) => {
    const ls = measureReadability(l.beats.map((b) => b.text).join(' '));
    console.log(
      `  ${l.lessonId.padEnd(10)} | avgW/s: ${String(ls.avgWps).padEnd(4)} | maxSent: ${String(ls.maxSentWords).padEnd(2)} | RA: ${ls.readingAge}`,
    );
    if (ls.maxSentWords > 24) {
      badBeats.push(`${l.lessonId}: maxSentWords=${ls.maxSentWords} (>24)`);
    }
  });

  if (badBeats.length) {
    throw new Error(`Sentence length violations:\n  - ${badBeats.join('\n  - ')}`);
  }
  if (stats.avgWps > 14.5 || stats.maxSentWords > 24 || stats.readingAge > 14.5) {
    throw new Error(`Readability gate failed: avgWps=${stats.avgWps}, maxSent=${stats.maxSentWords}, RA=${stats.readingAge}`);
  }

  fs.writeFileSync(SPEC_PATH, JSON.stringify(spec, null, 2) + '\n', 'utf8');
  console.log('\n✅ Saved updated 130-beat Elizabethan England Cinema JSON (Cast A Part 1 & 3; Cast B Part 2 & 4).');
}

main();
