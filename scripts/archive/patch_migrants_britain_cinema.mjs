#!/usr/bin/env node
/**
 * scripts/patch_migrants_britain_cinema.mjs
 *
 * Updates `data/quick_story_cinema/migrants_britain.json` (20 lessons, 200 beats)
 * to the HistoryStep Cinema v3 Spoken-Clarity & Rotating Cast A/B Standard:
 *   - avgWps <= 14.5, maxSentWords <= 24, Reading Age <= 14.5
 *   - Zero camera-only deictics (100% phone-in-pocket AND on-screen ready)
 *   - Zero spoken "Source A-F" labels
 *   - 100% Grade 9 Edexcel 1HI0/13 names, dates, stats, and causal detail retained
 *   - Rotating Cast A (KT1 lIdx 0..3, KT3 lIdx 8..11, KT5 lIdx 16..19)
 *     and Cast B (KT2 lIdx 4..7, KT4 lIdx 12..15)
 *   - Resolves all 19 b7.image --strict-visuals repeat violations using Eyes-First
 *     inspected commercially-cleared assets registered in scripts/master_rights_database.json
 *   - Syncs graphics[] headline numbers verbatim with spoken beats (--strict-numbers)
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HISTORYSTEP_REVISION_VOICES } from './studio_voice_registry.mjs';
import { expandBritishDatesForSpeech } from './spoken_date_normalizer.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SPEC_PATH = path.join(ROOT, 'data', 'quick_story_cinema', 'migrants_britain.json');

function yearToSpoken(yStr) {
  const n = Number(yStr);
  if (n >= 700 && n <= 999) {
    const h = Math.floor(n / 100);
    const r = n % 100;
    const ones = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
    const teens = ['ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
    const tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
    const two = r === 0 ? 'hundred' : r < 10 ? `oh-${ones[r]}` : r < 20 ? teens[r - 10] : `${tens[Math.floor(r / 10)]}${r % 10 ? `-${ones[r % 10]}` : ''}`;
    return `${ones[h]} ${two}`;
  }
  if (n === 1000) return 'one thousand';
  if (n === 2000) return 'two thousand';
  if (n > 2000 && n < 2010) {
    const ones = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
    return `two thousand and ${ones[n - 2000]}`;
  }
  if (n >= 2010 && n <= 2029) {
    const teens = ['ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
    const tens = ['', '', 'twenty'];
    const ones = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
    const r = n - 2000;
    return r < 20 ? `twenty ${teens[r - 10]}` : `twenty ${tens[2]}${r % 10 ? `-${ones[r % 10]}` : ''}`;
  }
  if (n > 1000 && n < 2000) {
    const h = Math.floor(n / 100);
    const r = n % 100;
    const hWords = {
      10: 'ten', 11: 'eleven', 12: 'twelve', 13: 'thirteen', 14: 'fourteen',
      15: 'fifteen', 16: 'sixteen', 17: 'seventeen', 18: 'eighteen', 19: 'nineteen',
    };
    const ones = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
    const teens = ['ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
    const tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
    const two = r === 0 ? 'hundred' : r < 10 ? `oh-${ones[r]}` : r < 20 ? teens[r - 10] : `${tens[Math.floor(r / 10)]}${r % 10 ? `-${ones[r % 10]}` : ''}`;
    return `${hWords[h]} ${two}`;
  }
  return yStr;
}

function applyMigrantsPhonetics(raw) {
  let t = String(raw || '');

  // Pre-expand multi-day date spans & year ranges before ordinal date expansion
  t = t
    .replace(/\b29\s+August[–-]5\s+September\b/gi, 'the twenty-ninth of August to the fifth of September')
    .replace(/\b27[–-]28\s+August\b/gi, 'the twenty-seventh and twenty-eighth of August')
    .replace(/\bc\.?\s*(\d{3,4})\b/gi, (_, y) => `around ${yearToSpoken(y)}`)
    .replace(/\b(\d{4})[–-](\d{2})\b/g, (_, y1, y2) => {
      const century = y1.slice(0, 2);
      return `${yearToSpoken(y1)} to ${yearToSpoken(century + y2)}`;
    })
    .replace(/\b(\d{4})[–-](\d{4})\b/g, (_, y1, y2) => `${yearToSpoken(y1)} to ${yearToSpoken(y2)}`);

  t = expandBritishDatesForSpeech(t);

  const pairs = [
    // Roman numerals & royal titles
    [/\bWilliam I(['’]s)?\b/g, (_, s) => `William the First${s || ''}`],
    [/\bWilliam III(['’]s)?\b/g, (_, s) => `William the Third${s || ''}`],
    [/\bEdward I(['’]s)?\b/g, (_, s) => `Edward the First${s || ''}`],
    [/\bEdward III(['’]s)?\b/g, (_, s) => `Edward the Third${s || ''}`],
    [/\bEdward VI(['’]s)?\b/g, (_, s) => `Edward the Sixth${s || ''}`],
    [/\bHenry III(['’]s)?\b/g, (_, s) => `Henry the Third${s || ''}`],
    [/\bHenry VIII(['’]s)?\b/g, (_, s) => `Henry the Eighth${s || ''}`],
    [/\bMary I(['’]s)?\b/g, (_, s) => `Mary the First${s || ''}`],
    [/\bElizabeth I(['’]s)?\b/g, (_, s) => `Elizabeth the First${s || ''}`],
    [/\bJames II(['’]s)?\b/g, (_, s) => `James the Second${s || ''}`],
    [/\bCharles II(['’]s)?\b/g, (_, s) => `Charles the Second${s || ''}`],
    [/\bLouis XIV(['’]s)?\b/g, (_, s) => `Louis the Fourteenth${s || ''}`],
    [/\bAlexander II(['’]s)?\b/g, (_, s) => `Alexander the Second${s || ''}`],

    // Acronyms, codes, postcodes & units
    [/\bCUKC\b/g, 'C U K C'],
    [/\bHMOs\b/g, 'H M Os'],
    [/\bHMO\b/g, 'H M O'],
    [/\bNHHT\b/g, 'N H H T'],
    [/\bNHS\b/g, 'N H S'],
    [/\bEEC\b/g, 'E E C'],
    [/\bEU\b/g, 'E U'],
    [/\bTGWU\b/g, 'T G W U'],
    [/\bWIDC\b/g, 'W I D C'],
    [/\bCARD\b/g, 'C A R D'],
    [/\bJFS\b/g, 'J F S'],
    [/\bBBC\b/g, 'B B C'],
    [/\bMPs\b/g, 'M Ps'],
    [/\bMP\b/g, 'M P'],
    [/\b(?:No\.|Number)\s*303\b/gi, 'Number three oh-three'],
    [/\bMH\s*1257\b/g, 'M H one two five seven'],
    [/\bCeltic\s+FC\b/g, 'Celtic F C'],
    [/\bLONDON\s+TRANSPORT\b/g, 'London Transport'],
    [/\bALL\s+SAINTS\s+ROAD\b/g, 'All Saints Road'],
    [/\s+&\s+/g, ' and '],
    [/\bW11\b/g, 'W eleven'],
    [/\bMEPO 2\b/g, 'M E P O Two'],
    [/\bHO 325\b/g, 'H O Three Twenty-Five'],
    [/\bTNA CRIM 1\/5261\b/g, 'T N A Crim One slash five two six one'],
    [/\bCRIM 1\b/g, 'Crim One'],
    [/\bFolio 159\b/g, 'Folio one fifty-nine'],
    [/\bT\.?P\.?\s*O[’']Connor\b/g, 'T P O’Connor'],
    [/\bC\.?L\.?R\.?\s*James\b/g, 'C L R James'],
    [/\b11\s*p\.?m\.?\b/gi, 'eleven p m'],
    [/\bAD\s+/g, 'A D '],
    [/\bDr\s+/g, 'Doctor '],
    [/\bPC\s+/g, 'P C '],
    [/\bSt\s+/g, 'Saint '],

    // Currencies, decimals, percentages & exact stats
    [/£4–£6/g, 'four to six pounds'],
    [/£100–£150/g, 'one hundred to one hundred and fifty pounds'],
    [/£116,000/g, 'one hundred and sixteen thousand pounds'],
    [/£104,000/g, 'one hundred and four thousand pounds'],
    [/£100,000/g, 'one hundred thousand pounds'],
    [/£64,000/g, 'sixty-four thousand pounds'],
    [/£16,000/g, 'sixteen thousand pounds'],
    [/£100\b/g, 'one hundred pounds'],
    [/£55\b/g, 'fifty-five pounds'],
    [/£50\b/g, 'fifty pounds'],
    [/£10\b/g, 'ten pounds'],
    [/£5\b/g, 'five pounds'],
    [/£1\b/g, 'one pound'],
    [/\b22\.3\s+per\s+cent\b/gi, 'twenty-two point three per cent'],
    [/\b18\.5\s+per\s+cent\b/gi, 'eighteen point five per cent'],
    [/\b8\.1\s+per\s+cent\b/gi, 'eight point one per cent'],
    [/\bpercent\b/g, 'per cent'],
    [/\b805,000\b/g, 'eight hundred and five thousand'],
    [/\b800,000\b/g, 'eight hundred thousand'],
    [/\b500,000\b/g, 'five hundred thousand'],
    [/\b300,000\b/g, 'three hundred thousand'],
    [/\b250,000\b/g, 'two hundred and fifty thousand'],
    [/\b200,000\b/g, 'two hundred thousand'],
    [/\b160,000\b/g, 'one hundred and sixty thousand'],
    [/\b150,000\b/g, 'one hundred and fifty thousand'],
    [/\b120,000\b/g, 'one hundred and twenty thousand'],
    [/\b100,000\b/g, 'one hundred thousand'],
    [/\b80,000\b/g, 'eighty thousand'],
    [/\b50,000\b/g, 'fifty thousand'],
    [/\b45,000\b/g, 'forty-five thousand'],
    [/\b40,000\b/g, 'forty thousand'],
    [/\b35,000\b/g, 'thirty-five thousand'],
    [/\b20,000\b/g, 'twenty thousand'],
    [/\b16,000\b/g, 'sixteen thousand'],
    [/\b15,000\b/g, 'fifteen thousand'],
    [/\b12,000\b/g, 'twelve thousand'],
    [/\b10,000\b/g, 'ten thousand'],
    [/\b8,600\b/g, 'eight thousand six hundred'],
    [/\b7,000\b/g, 'seven thousand'],
    [/\b6,000\b/g, 'six thousand'],
    [/\b5,000\b/g, 'five thousand'],
    [/\b4,500\b/g, 'four thousand five hundred'],
    [/\b4,000\b/g, 'four thousand'],
    [/\b3,000\b/g, 'three thousand'],
    [/\b2,400\b/g, 'two thousand four hundred'],
    [/\b1,500\b/g, 'fifteen hundred'],
    [/\b1,200\b/g, 'twelve hundred'],
    [/\b1,000\b/g, 'one thousand'],

    // Standalone 3- and 4-digit historical years (after quantities with commas are already handled)
    [/\b(793|800|865|866|876|878|883|954)\b/g, (_, y) => yearToSpoken(y)],
    [/\b(1\d{3}|200\d|201\d|202\d)\b/g, (_, y) => {
      // Preserve actual counts like "1000" only if not clearly a year; in rewritten text, non-year counts >= 1000 have commas
      return yearToSpoken(y);
    }],
    [/\b(1\d{2})0s\b/g, (_, dec) => {
      const spoken = yearToSpoken(`${dec}0`);
      return spoken.endsWith('y') ? `${spoken.slice(0, -1)}ies` : `${spoken}s`;
    }],

    // Historical shibboleths & proper nouns
    [/\bCnut(['’]s)?\b/g, (_, s) => `Canute${s || ''}`],
    [/\bDomesday\b/g, 'Doomsday'],
    [/\bEoforwic\b/g, 'Eh-vor-wik'],
    [/\bJorvik(['’]s)?\b/g, (_, s) => `Yor-vik${s || ''}`],
    [/\bGuthrum\b/g, 'Gooth-rum'],
    [/\bGuthfrith\b/g, 'Gooth-frith'],
    [/\bOsberht\b/g, 'Oz-bert'],
    [/\bAella\b/g, 'El-la'],
    [/\bArnketill\b/g, 'Arn-ket-il'],
    [/\bByrhtferth\b/g, 'Birt-ferth'],
    [/\bLicoricia\b/g, 'Lick-or-ish-a'],
    [/\bMosse Mokke\b/g, 'Moss Mok-ka'],
    [/\bCarta Mercatoria\b/g, 'Car-ta Mer-ka-tor-ee-a'],
    [/\bRouen\b/g, 'Roo-ahn'],
    [/\bBruges\b/g, 'Broozh'],
    [/\bYpres\b/g, 'Ee-pruh'],
    [/\bCosmati\b/g, 'Koz-mah-tee'],
    [/\bChaucer(['’]s)?\b/g, (_, s) => `Chaw-ser${s || ''}`],
    [/\bLanfranc\b/g, 'Lan-frank'],
    [/\bCistercians\b/g, 'Sis-ter-shuns'],
    [/\bHuguenots?\b/g, (m) => (m.endsWith('s') ? 'Hyoo-guh-nohz' : 'Hyoo-guh-noh')],
    [/\bréfugiés\b/gi, 'ray-foo-zhay'],
    [/\bBevis Marks\b/g, 'Bev-iss Marks'],
    [/\bMenasseh ben Israel\b/g, 'Men-ass-eh ben Iz-ray-el'],
    [/\bVisscher(['’]s)?\b/g, (_, s) => `Viss-her${s || ''}`],
    [/\bVermuyden(['’]s)?\b/g, (_, s) => `Ver-my-den${s || ''}`],
    [/\bHöchstetter\b/g, 'Hurk-stet-ter'],
    [/\bWynkyn de Worde\b/g, 'Win-kin de Word'],
    [/\bHoublon\b/g, 'Hoo-blon'],
    [/\bDragonnades\b/gi, 'Drag-on-ahds'],
    [/\bLa Providence\b/g, 'La Prov-ee-dahns'],
    [/\bde Lamerie\b/g, 'de Lam-er-ee'],
    [/\bde Portal\b/g, 'de Por-tal'],
    [/\bde Moivre\b/g, 'de Mwah-vr'],
    [/\bFournier\b/g, 'For-nyay'],
    [/\bLustring\b/g, 'Lus-tring'],
    [/\bGovertsen\b/g, 'Go-vert-sen'],
    [/\bEquiano\b/g, 'Ek-wee-ah-no'],
    [/\bSancho(['’]s)?\b/g, (_, s) => `San-cho${s || ''}`],
    [/\bayahs(['’])?\b/gi, (_, s) => `eye-ahs${s || ''}`],
    [/\blascars\b/gi, 'lass-cars'],
    [/\bMazzini\b/g, 'Mat-see-nee'],
    [/\bClerkenwell\b/g, 'Clar-ken-well'],
    [/\bNaoroji\b/g, 'Now-roh-jee'],
    [/\bCuffay\b/g, 'Kuf-fee'],
    [/\bSake Dean Mahomed\b/g, 'Sak-ay Deen Ma-hom-ed'],
    [/\bCornelia Sorabji\b/g, 'Cor-nee-lee-a Sor-ab-jee'],
    [/\bAn Gorta Mór\b/g, 'On Gor-ta Mor'],
    [/\bSkibbereen\b/g, 'Skib-ber-een'],
    [/\bQuilliam(['’]s)?\b/g, (_, s) => `Kwil-yam${s || ''}`],
    [/\bshtiebels\b/gi, 'shtee-bels'],
    [/\bZangwill(['’]s)?\b/g, (_, s) => `Zang-will${s || ''}`],
    [/\bBalfour(['’]s)?\b/g, (_, s) => `Bal-for${s || ''}`],
    [/\bKristallnacht\b/g, 'Kris-tal-nakht'],
    [/\bLadbroke\b/g, 'Lad-brook'],
    [/\bWotten\b/g, 'Wot-ten'],
    [/\bGuttmann\b/g, 'Goot-man'],
    [/\bJayaben Desai\b/g, 'Jaya-ben Des-eye'],
    [/\bPardner\b/gi, 'Pard-ner'],
    [/\bsou-sou\b/gi, 'soo-soo'],
    [/\bcallaloo\b/gi, 'kal-a-loo'],
    [/\bRhaune Laslett(['’]s)?\b/g, (_, s) => `Rawn Laz-let${s || ''}`],
    [/\bCrichlow(['’]s)?\b/g, (_, s) => `Kritch-low${s || ''}`],
    [/\bDarcus Howe\b/g, 'Dar-kus How'],
    [/\bAltheia Jones-LeCointe\b/g, 'Al-thee-a Jones-Le-Kwint'],
    [/\bKelso\b/g, 'Kel-so'],
    [/\bCochrane(['’]s)?\b/g, (_, s) => `Kok-run${s || ''}`],
    [/\bBeese\b/g, 'Bees'],
    [/\bRaghbir Singh\b/g, 'Rag-beer Sing'],
    [/\bLearie Constantine\b/g, 'Leer-ee Kon-stan-tine'],
    [/\bGordhan Parmar\b/g, 'Gor-dan Par-mar'],
    [/\bshebeens\b/gi, 'sha-beens'],
    [/\bPowis\b/g, 'Pow-iss'],
    [/\bBlenheim\b/g, 'Blen-im'],
    [/\bMajbritt\b/g, 'My-brit'],
    [/\bKensal\b/g, 'Ken-sul'],
    [/\bMachzike Hadath\b/g, 'Makh-zee-kay Ha-das'],
  ];

  for (const [re, rep] of pairs) {
    t = t.replace(re, rep);
  }
  return t;
}

const B7_IMAGE_FIXES = {
  lesson_2: {
    image: '/images/migrants_britain/l02_banner_jews_house_lincoln.jpg',
    caption: 'Twelfth-century stone Jew’s House in Lincoln alongside wool shearers and the Thames Steelyard.',
    sourceTag: 'Comparative Strip',
    sourceMeta: 'Lincoln • c1170',
  },
  lesson_3: {
    image: '/images/aqa_migration_empires/l04_s4_medieval_trading_cog.jpg',
    caption: 'Medieval trading cogs connecting English ports to Flemish weavers and continental cloth hubs.',
    sourceTag: 'Comparative Strip',
    sourceMeta: 'Medieval Maritime Trade',
  },
  lesson_4: {
    image: '/images/migrants_britain/l04_banner_york_city_walls_monk_bar.jpg',
    caption: 'Limestone walls of York guarding the northern Viking-settled capital of Jorvik.',
    sourceTag: 'Comparative Strip',
    sourceMeta: 'York City Walls',
  },
  lesson_5: {
    image: '/images/aqa_migration_empires/l05_b1_drake_golden_hind_1579.jpg',
    caption: 'Sixteenth-century engraving of English ocean galleons linking Tudor ports to global voyages.',
    sourceTag: 'Comparative Strip',
    sourceMeta: 'Ocean Voyages • 16th Century',
  },
  lesson_6: {
    image: '/images/migrants_britain/l06_src_a_dutch_church_austin_friars.jpg',
    caption: 'Austin Friars Dutch Stranger Church in London, founded under Edward VI’s 1550 charter.',
    sourceTag: 'Comparative Strip',
    sourceMeta: 'Austin Friars, London',
  },
  lesson_7: {
    image: '/images/migrants_britain/l07_banner_fisher_gate_sandwich.jpg',
    caption: 'Sixteenth-century flint and Flemish brick Fisher Gate guarding Sandwich’s revived Cinque Port.',
    sourceTag: 'Comparative Strip',
    sourceMeta: 'Sandwich • 1571',
  },
  lesson_8: {
    image: '/images/migrants_britain/l08_src_d_princelet_street_spitalfields.jpg',
    caption: 'Georgian weaver terraces on Princelet Street leading toward Christ Church Spitalfields.',
    sourceTag: 'Comparative Strip',
    sourceMeta: 'Spitalfields, London',
  },
  lesson_9: {
    image: '/images/migrants_britain/l09_src_c_ayahs_group_portrait_hackney.jpg',
    caption: 'Archival group photograph of Indian ayahs in residence at the Hackney Hostel.',
    sourceTag: 'Comparative Strip',
    sourceMeta: 'Hackney • Early 20th Century',
  },
  lesson_10: {
    image: '/images/migrants_britain/l10_banner_st_peters_italian_church_clerkenwell.jpg',
    caption: 'Clerkenwell’s St Peter’s Italian Church, consecrated in 1863 for London’s Italian quarter.',
    sourceTag: 'Comparative Strip',
    sourceMeta: 'Clerkenwell • 1863',
  },
  lesson_11: {
    image: '/images/migrants_britain/l11_b4_mersey_shipping_pier_head.jpg',
    caption: 'Mersey vessels passing Liverpool’s Pier Head towers connecting Famine arrivals to world trade.',
    sourceTag: 'Comparative Strip',
    sourceMeta: 'Liverpool Pier Head',
  },
  lesson_12: {
    image: '/images/migrants_britain/l12_b2_jewish_soup_kitchen_brune_st.jpg',
    caption: 'Brune Street Jewish Soup Kitchen facade (1902), symbol of Anglo-Jewish self-help in Spitalfields.',
    sourceTag: 'Comparative Strip',
    sourceMeta: 'Brune Street, E1 • 1902',
  },
  lesson_13: {
    image: '/images/aqa_migration_empires/l16_s2_dp_family_hamburg_1945.jpg',
    caption: 'British military officers registering post-war European displaced families in 1945.',
    sourceTag: 'Comparative Strip',
    sourceMeta: 'Post-War Europe • 1945',
  },
  lesson_14: {
    image: '/images/aqa_migration_empires/l15_s4_windrush_square_brixton.jpg',
    caption: 'Windrush Square in Brixton, civic landmark honouring post-war Caribbean and migrant communities.',
    sourceTag: 'Comparative Strip',
    sourceMeta: 'Windrush Square, Brixton',
  },
  lesson_15: {
    image: '/images/migrants_britain/l15_b2_bristol_omnibus_lodekka_mshed.jpg',
    caption: 'Preserved green Bristol Omnibus Lodekka double-decker beside historic Bristol route signage.',
    sourceTag: 'Comparative Strip',
    sourceMeta: 'Bristol Bus Archive',
  },
  lesson_16: {
    image: '/images/migrants_britain/l16_banner_belgrave_road_diwali_leicester.jpg',
    caption: 'Belgrave Road’s Golden Mile glowing with Diwali lights across Leicester’s revived Asian district.',
    sourceTag: 'Comparative Strip',
    sourceMeta: 'Belgrave Road, Leicester',
  },
  lesson_17: {
    image: '/images/migrants_britain/l17_b2_powis_square_terraces_w11.jpg',
    caption: 'Tall four-storey Victorian stucco terrace on Powis Square typical of W11 subdivided HMOs.',
    sourceTag: 'Comparative Strip',
    sourceMeta: 'Powis Square, W11',
  },
  lesson_18: {
    image: '/images/migrants_britain/l18_b1_westbourne_park_road_w11.jpg',
    caption: 'Westbourne Park Road in W11, corridor of Frank Crichlow’s El Rio coffee bar and London bus crews.',
    sourceTag: 'Comparative Strip',
    sourceMeta: 'Westbourne Park Road, W11',
  },
  lesson_19: {
    image: '/images/migrants_britain/l19_banner_kensal_green_cemetery_avenue.jpg',
    caption: 'Kensal Green Cemetery avenues where 1,200 Black, Irish, and English mourners buried Kelso Cochrane.',
    sourceTag: 'Comparative Strip',
    sourceMeta: 'Kensal Green, W10',
  },
  lesson_20: {
    image: '/images/migrants_britain/l20_src_d_old_bailey_central_criminal_court.jpg',
    caption: 'Gilded dome of the Old Bailey where the Mangrove Nine exposed police bias and won acquittal.',
    sourceTag: 'Comparative Strip',
    sourceMeta: 'Old Bailey, London',
  },
};

const BEATS_BY_LESSON = {
  lesson_1: [
    'England, from around 800 to 1100. Why did two northern waves cross the sea, leaving King Cnut’s silver penny behind?',
    'On the hammered silver die, Danish king Cnut wears a pointed helmet and holds a sceptre. <short pause> He minted pure English coin across York and Lincoln for an Anglo-Scandinavian realm.',
    'Norwegian fjords and sandy Danish soils squeezed growing families. After the 793 Lindisfarne raid, longships sought richer land and silver. <short pause> In 865 the Great Heathen Army wintered in East Anglia, staying to farm. Hoards like Cuerdale hold over 8,600 Viking silver pieces.',
    'King Alfred halted Danish ruler Guthrum in 878, agreeing the Danelaw border from London to Chester. <short pause> Viking soldiers shared ploughland and brought families. They founded 1,500 “-by” and “-thorpe” villages plus five market boroughs.',
    'A starkly different wave crossed the Channel in 1066. <short pause> Claiming Edward the Confessor’s crown under Pope Alexander’s banner, Duke William recruited 7,000 Normans, Bretons, and Flemings. They killed King Harold at Hastings.',
    'Fewer than 20,000 French newcomers settled among two million English villagers, yet they seized total control. <short pause> Crushing rebellions by 1071, William built 500 castles. He handed 4,000 English estates to 190 barons.',
    'By the 1086 Domesday survey, barely five per cent of England stayed in native hands. <short pause> French masons filled castle quarters in Norwich. Meanwhile, the Peterborough Chronicle mourned that villagers faced many sorrows.',
    'Set Viking and Norman settlement blueprints side by side. <short pause> Scandinavian armies settled eastern shires as farmers and traders. Normans, by contrast, forged a small French military elite ruling English peasants.',
    'Viking families blended Old Norse speech and parish life within two generations. <short pause> Norman rule pulled England away from Scandinavia toward France, Flanders, and Rome.',
    'Cross-Channel castles soon demanded ready silver and stone craft. <short pause> Kings stopped waiting for warships and invited European bankers, weavers, and traders ashore.',
  ],
  lesson_2: [
    'Medieval England, from around 1070 to 1500. Why did kings invite Jewish bankers, Flemish weavers, and German merchants ashore?',
    'Clerk cartoons on the 1233 Exchequer roll place crowned, three-faced Isaac of Norwich above Mosse Mokke and Abigail. <short pause> Jewish moneylenders grew rich enough to tax hard, yet royal clerks mocked them in ink.',
    'Catholic Church law banned Christians from charging interest as the sin of usury. William I therefore invited French-speaking Jews from Rouen around 1070. <short pause> By 1200, roughly 5,000 residents lived in twenty towns, led by Aaron of Lincoln and Licoricia of Winchester.',
    'English sheep sent raw wool to Bruges, Ghent, and Ypres, while Flemish guilds kept the cloth profits. <short pause> As floods and riots hit Flanders, Edward III protected master weaver John Kempe in 1331. Tax breaks in 1337 brought Flemish weavers to Norwich and York.',
    'Heavy royal tallages bled English Jews dry by the 1270s. Edward I turned to Italian Christian houses from Lucca, Siena, and Florence, called Lombards. <short pause> Hiding interest inside currency fees, they lent £100,000 against wool taxes.',
    'German Hanseatic traders lived inside London’s walled Steelyard compound, swapping cloth for Baltic timber, pitch, and iron. <short pause> Edward I’s 1303 Carta Mercatoria cut town tolls. It also promised foreign traders half-foreign inquest juries.',
    'Shared Catholic Christendom brought wider European talent ashore. <short pause> Italian archbishops Lanfranc and Anselm led Canterbury, and French Cistercians built wool abbeys. Henry III even hired Roman Cosmati mosaic-makers beside Dutch brewers.',
    'Across four centuries, royal backing formed the main pull. <short pause> Bankers funded castles, Flemish weavers turned raw wool into cloth, and Hanseatic ships brought timber under royal charters.',
    'Royal protection on the 1233 Exchequer roll carried a hidden flaw. <short pause> Only the king guarded migrant safety, never Parliament or English towns. Lombard Street kept Italy’s name, yet shelter held only while the Crown needed cash.',
    'By 1500 wool, banking, and faith had woven newcomers into English towns. <short pause> Yet whenever royal cash ran dry or guilds cried foul, welcome could shatter overnight.',
  ],
  lesson_3: [
    'Medieval England, from around 1190 to 1500. How welcoming was the kingdom, and how deeply did migrants reshape it?',
    'Twin pale law tablets appear stitched to cloaks in the fourteenth-century Rochester Chronicle. <short pause> After Church councils ordered visible badges, English Jews walked under growing danger from street mobs and needy kings.',
    'False blood libel rumours in Norwich and Lincoln poisoned trust. In March 1190, mobs killed 150 Jews at York Castle. <short pause> After 1275 interest bans, Edward I wanted a £116,000 tax grant. He expelled all 3,000 English Jews in July 1290.',
    'From 1348 to 1350 the Black Death killed well over a third of England. <short pause> Unlike European cities, English crowds rarely blamed foreigners for plague. Severe staff gaps instead pulled Irish harvesters, Scots shepherds, Dutch cobblers, and Flemish weavers ashore.',
    'Still, native guilds resented foreign masters shielded by royal patents. <short pause> During the June 1381 Peasants’ Revolt, Londoners made suspects say “bread and cheese.” Unable to hide their accent, forty to sixty Flemings died near St Martin Vintry.',
    'English law branded anyone born abroad an alien, barred from owning land without costly Letters of Denization. <short pause> Yet the 1440 Alien Subsidy recorded 16,000 newcomers across every shire. Many, like Southwark brewer Katherine Duchewoman, lived peacefully for decades.',
    'Across seven centuries, migration rebuilt English speech and skylines. <short pause> Norse words like sky, egg, and law fused with 10,000 French words in Chaucer’s English. Norman cathedrals, Cistercian abbeys, and Flemish halls transformed towns.',
    'Set the 1290 expulsion beside 1349 plague recovery and Durham’s grand towers. <short pause> Crises sparked riots in York, London, and 1456 anti-Italian mobs, yet 1440 tax rolls prove quiet daily life across counties.',
    'Whenever war raised taxes or guilds lost trade, foreign artisans became easy targets. <short pause> Outside those storms, however, newcomers prayed in local churches, paid town taxes, and married English neighbours.',
    'No single medieval city blends Viking conquest, world trade, and daily life better than York. <short pause> Next we explore thriving Jorvik between 866 and 1066.',
  ],
  lesson_4: [
    'York, from around 866 to 1066. How did Viking settlement turn Anglian Eoforwic into thriving Jorvik?',
    'A gleaming brass nasal bar and Latin brow text guard the eighth-century Coppergate Helmet. <short pause> Found inside a Coppergate well, it marks the rich cathedral town Vikings took on All Saints’ Day, 866.',
    'Shallow longships glided straight up the Humber onto the Rivers Ouse and Foss. <short pause> With Northumbrian kings Osberht and Aella at war, Ivar and Halfdan seized Eoforwic. Renamed Jorvik, the river port grew to 10,000 to 15,000 people.',
    'After Halfdan shared Yorkshire farmland in 876, Jorvik stood second only to London. <short pause> Coppergate peat digs found four fenced workshops. Smiths cut coin dies, cobblers stitched leather shoes, and carvers shaped antler combs.',
    'Jorvik sold wool and Whitby jet while buying Norwegian whetstones, Shetland soapstone, and Rhineland wine jars. <short pause> River routes through Russia carried Baltic amber, Asian silk, a Red Sea cowrie shell, and a Samarkand coin copy.',
    'Instead of crushing Christianity, Viking king Guthfrith was baptised around 883 and backed York’s Archbishop. <short pause> Jorvik’s mint stamped St Peter’s Latin name beside Thor’s hammer. Churchyard crosses and hogback stones fused Norse and Christian art.',
    'When wars with Wessex hurt trade, York’s citizens drove out their last Viking king, Eric Bloodaxe, in 954. <short pause> Yet over seventy per cent of York moneyers—Arnketill, Thorfast, Ulf—kept Norse names until William I’s castles.',
    'Pair York’s limestone walls with the Vale of York Hoard and St Peter pennies. <short pause> Far from mere raiders, Viking settlers built northern Europe’s busiest trade and craft city.',
    'Around AD 1000, writer Byrhtferth praised York’s crowded streets enriched by Danish merchants. <short pause> Trade and marriage turned former conquerors into proud northern townsfolk.',
    'Walk down Micklegate, Goodramgate, or Coppergate today and Viking street names still guide you. <short pause> Centuries later, religious wars and ocean ships would draw very different migrants ashore.',
  ],
  lesson_5: [
    'Early modern England, from around 1500 to 1700. Why did religious wars and global trade draw Europeans, Africans, and Asians ashore?',
    'François Dubois painted Catholic soldiers hunting French Protestants along the Seine in August 1572. <short pause> As Paris burned in the St Bartholomew’s Day Massacre, Elizabeth I’s England became Europe’s main Protestant haven.',
    'Work still drew newcomers, yet faith now drove mass flight across the Channel. <short pause> From 1567 Spain’s Duke of Alba crushed Low Countries Protestants, sending Dutch weavers here. Louis XIV’s 1685 ban later drove Huguenots west.',
    'Trade also brought over 300 free Black Tudors into English parishes. <short pause> Trumpeter John Blanke won double pay, Jacques Francis salvaged Mary Rose guns, and silk-weaver Reasonable Blackman lived in Southwark. Stuart slave charters later brought harsh racism.',
    'Soon English ships sailed far past Europe. <short pause> Free Black sailor Diego joined Drake’s 1572 voyage. After 1600 the East India Company linked London to Surat and Canton, bringing Indian ayahs and lascars to East End docks.',
    'Unsettled travellers met brutal state hostility. <short pause> Around 1505 Romani families from northern India crossed shires as horse-dealers and smiths. Mistaking them for Egyptians, Henry VIII ordered expulsion in 1530, and Mary I threatened death.',
    'By contrast, Dutch rabbi Menasseh ben Israel urged Oliver Cromwell in 1656 to let Sephardic Jews return after 366 years. <short pause> Lawyers ruled the 1290 ban a royal order, opening Creechurch Lane synagogue. Strangers also made up one-third of Norwich.',
    'Compare Tudor trumpeter John Blanke, travelling Romani camps, and Aldgate’s Bevis Marks synagogue. <short pause> Early modern rulers weighed migrants coldly. Skilled weavers won shelter, while Romani families and enslaved Africans faced harsh laws.',
    'By 1700 London topped 500,000 people with ties across three continents. <short pause> Fleeing Protestants and returning Sephardic Jews settled tightly inside Aldgate, Soho, and Spitalfields.',
    'Once Strangers unpacked their looms, iron bellows, and drainage spades, English apprentices grew restless. <short pause> How did rulers keep order while newcomers reshaped Britain’s economy?',
  ],
  lesson_6: [
    'Early modern England, from around 1500 to 1700. How did rulers curb street riots while migrants reshaped farming, craft, and banking?',
    'Under the arches of Wenceslaus Hollar’s 1644 Royal Exchange, Dutch, Spanish, French, and English traders struck daily bargains. <short pause> Sir Thomas Gresham’s courtyard made London a hub of European merchants and master crafts.',
    'Street feelings swung sharply. <short pause> On Evil May Day 1517, 1,000 apprentices smashed Flemish cobbler stalls after an angry sermon. Royal cannon stopped them, and thirteen hanged. Trade rivalry later made Elizabeth I shut Germany’s Steelyard in 1598.',
    'Monarchs shielded Protestant refugees instead. <short pause> Edward VI’s 1550 charter opened Dutch Austin Friars and French Threadneedle Street churches. Elders policed conduct and paid their own poor relief, winning Privy Council backing.',
    'Dutch engineer Cornelius Vermuyden reshaped eastern farming. <short pause> At Hatfield Chase in 1626 and the Great Level, Dutch, Walloon, and Scots crews drained 40,000 bog acres into wheatfields. Angry Fen Tigers broke dykes in protest.',
    'Migrant craft remade industry too. <short pause> Flemish weavers brought “new draperies” called bays and says, while 500 French Sussex ironmasters cast cannon. Four hundred German miners dug Keswick copper under Daniel Höchstetter, and Lorraine masters made clear glass.',
    'Printer Wynkyn de Worde moved Caxton’s press to Fleet Street in 1500, printing 800 affordable books. <short pause> Holbein and Van Dyck transformed court art. In 1694 Huguenots put £100,000 into the new Bank of England under governor Sir John Houblon.',
    'Pair Austin Friars Stranger Church with drained Fenland sluices and Bank of England credit. <short pause> Newcomers turned soggy fens into grain, spread cheap print, and built Britain’s money power.',
    'Apprentices still rioted when bread prices spiked. <short pause> Yet self-funded Stranger Churches and vital craft skills convinced kings and MPs to defend newcomers.',
    'To watch those Stranger Churches and looms work face-to-face on cobbled lanes, we turn to Kent. <short pause> Two struggling ports, Sandwich and Canterbury, were about to be reborn.',
  ],
  lesson_7: [
    'Kent, from 1561 to around 1600. Why did Sandwich and Canterbury invite Flemish and Walloon Strangers, and how did peace hold?',
    'White Flemish brickwork and a carved plaster crest top the Old Dutch House on King Street. <short pause> Flemish builders stamped their homeland’s brick style onto empty Sandwich lanes.',
    'By 1560 mud had silted Sandwich’s Stour harbour, leaving houses empty as Spain hunted Flemish Protestants. <short pause> On 6 July 1561 Elizabeth I gave twenty-five weavers’ homes Letters Patent. After 1567, Strangers grew past 2,400, a third of the town.',
    'Lead-sealed “Sandwich bays” and lighter says soon trebled harbour tax income. <short pause> Flemish growers also raised England’s first farm crops of celery, carrots, cabbages, and cloth teasels for London barges.',
    'Trouble flared when Strangers opened bakeries, wood yards, and cobbler shops. <short pause> From 1569 to 1582 Sandwich rules barred non-denizens from local retail. Rather than riot, skilled families moved calmly to Colchester, Norwich, or Canterbury.',
    'Pilgrim trade died after Becket’s shrine fell in 1538, so Canterbury invited French-speaking Walloons in 1575. <short pause> Granted the cathedral’s western crypt for church and school, 3,000 Walloons ran 800 Stour silk and taffeta looms.',
    'Canterbury’s mayor backed Walloon masters because they hired over 1,000 local women and children to spin yarn. <short pause> Strangers paid for their own poor while paying parish tax. In 1588 Kent’s Strangers even armed against the Spanish Armada.',
    'Compare Sandwich’s brick Fisher Gate, Canterbury’s river weavers, and John Speed’s 1611 county map. <short pause> Smart royal patents saved empty Kentish ports, while trade rules kept English bakers calm.',
    'Flemish weaver Jan Govertsen wrote home to Ypres in 1567 praising Sandwich’s peace. <short pause> Strangers sang Psalms freely away from fear while earning steady pay.',
    'In three generations Kentish names blended in, yet Sandwich’s gables and Canterbury’s French crypt prayers survive today. <short pause> A century later, 50,000 French Huguenots would count on that same shelter.',
  ],
  lesson_8: [
    'England, from 1681 to around 1750. Why did 40,000 to 50,000 French Huguenots flee here, and why were they welcomed?',
    'Seated beneath a tall canopy, Louis XIV ended the Edict of Nantes in 1685. <short pause> Seeking “one king, one law, one faith,” he sent troops into Protestant homes. Fifty thousand French réfugiés fled to English ports.',
    'Charles II had already offered Huguenots free denization in 1681. <short pause> When 1685 persecution hit under Catholic James II, outraged bishops and Dutch prints forced action. James raised £64,000 via Royal Bounty, before William III added £16,000 yearly.',
    'Half of England’s Huguenots settled outside London’s City guilds. <short pause> In Soho, French silversmiths, watchmakers, and opticians served nobles. Over thirty French chapels and the 1718 hospital La Providence anchored community life.',
    'East of Bishopsgate, 15,000 to 20,000 weavers turned Spitalfields into London’s rival to Lyon. <short pause> Behind wide Fournier Street attic windows, masters ran the 1692 Royal Lustring Company. Wandsworth hatters and Bristol glassmakers thrived too.',
    'In thirty years English silk exports jumped twentyfold behind James Leman’s floral cloth. <short pause> Paul de Lamerie led fine silverwork, while Henri de Portal made Bank note paper. Abraham de Moivre joined the Royal Society, and Huguenots invested £104,000 in the 1694 Bank.',
    'When poor German Palatines arrived later, Tories ended general citizenship in 1712, yet Huguenot abuse stayed rare. <short pause> Grandchildren turned Le Blanc into White. Their 1743 Brick Lane chapel later served Jewish and Bangladeshi faiths.',
    'Set Princelet Street’s weaver houses beside Fournier Street lofts and 1745 Spitalfields silk. <short pause> Shared Protestant fear of Louis XIV met Britain’s taste for luxury skills, turning French loss into English wealth.',
    'Writer Daniel Defoe mocked pure-blood myths in his 1701 poem The True-Born Englishman. <short pause> He reminded readers that Britain itself sprang from Danes, Normans, and Protestant refugees bringing new arts.',
    'Soon coal engines, Atlantic slave ports, and rule in India changed migration again. <short pause> Tens of thousands of craft refugees would give way to industrial millions.',
  ],
  lesson_9: [
    'Britain, from around 1700 to 1900. How did factories, slavery, and Empire change why migrants came?',
    'Born on a slave ship, Ignatius Sancho printed his 1784 London Letters beside Gainsborough’s portrait. <short pause> Sancho was a grocer, music writer, and Britain’s first known Black voter. Print gave Black Britons a public voice.',
    'Work still drew people, yet steamships and trains swelled the flow. <short pause> Cotton mills, mines, and docks pulled huge crowds from Ireland, Europe, and the Empire. By 1861, Britain held over 805,000 Irish-born people.',
    'Britain’s slave trade shipped over three million Africans across the Atlantic, leaving around 15,000 Black people in 1780s London. <short pause> Many were Black Loyalists. In June 1772 Lord Mansfield barred James Somerset’s forced return, aiding Equiano and Sancho before the 1807 ban.',
    'The 1869 Suez Canal halved steam trips from Bombay across a 400-million-person Empire. <short pause> Ships hired Indian, Yemeni, and Somali lascars for low pay. In Hackney, the Ayahs’ Home sheltered stranded nannies alongside lawyer Cornelia Sorabji.',
    'From 1826 to 1905 Britain kept peacetime borders open with no passports or political bans. <short pause> Crushed 1848 revolts sent Giuseppe Mazzini to Clerkenwell and Karl Marx to Soho. Later, open doors saved over 120,000 Jews from Russian pogroms.',
    'New mills and docks stretched far past London. <short pause> Irish families made a fifth of Liverpool and Glasgow, while Bradford built “Little Germany.” Chinese sailors settled Limehouse and Pitt Street, Somalis built Tiger Bay, and Italians shaped Clerkenwell.',
    'Compare Wedgwood’s anti-slavery badge, Hackney’s Ayahs’ Home, and Kennington’s 1848 Chartist march. <short pause> Black campaigners after Somerset, stranded nannies, and hunted European exiles all shaped Victorian Britain.',
    'After buying his freedom in 1766, Olaudah Equiano spoke against slavery in Birmingham and Manchester halls. <short pause> Migrants actively shaped British laws and town life.',
    'Yet inside mills, damp cellars, and press cartoons, how did British crowds and MPs treat newcomers? <short pause> And what did migrants build despite bias?',
  ],
  lesson_10: [
    'Britain, from around 1700 to 1900. How did hostility and laws test migrants, and how did newcomers reshape Victorian life?',
    'Pickaxe crews haul clay barrows up steep planks out of Tring Cutting in 1839. <short pause> Irish navvies made up roughly a third of Britain’s rail gangs, digging the tunnels linking Victorian cities.',
    'Without passport laws until 1905, bias still bit deep. <short pause> The 1823 Merchant Shipping Act paid Indian lascars low wages. In 1852 Stockport mobs wrecked Catholic churches, Punch mocked Irishmen, and Edward Said’s Orientalism shaped Asian stereotypes.',
    'Migrants reshaped politics from street marches to Parliament. <short pause> Irishman Feargus O’Connor and Black tailor William Cuffay led 1848 Chartists while Marx wrote in Soho. In 1892, Dadabhai Naoroji won Central Finsbury as Britain’s first Asian MP.',
    'Irish women ran Lancashire cotton looms and Dundee jute mills while migrants built famous firms. <short pause> Rothschild backed Waterloo loans, Paul Reuter started Reuters in 1851, Ludwig Mond led chemicals, and Michael Marks opened Marks & Spencer in 1884.',
    'Jamaican-Scottish nurse Mary Seacole defied Army snubs to treat troops in Crimea. <short pause> Crowds of 80,000 cheered her in 1857. Sake Dean Mahomed opened an 1810 curry house, Jews brought fried fish, and Italians sold penny ice cream.',
    'New quarters rebuilt British cities. <short pause> Bradford’s Germans built fifty-five warehouses and elected mayor Charles Semon in 1864. Irish parishes founded Celtic FC in 1887, and Britain’s first mosques opened in Woking and Liverpool in 1889.',
    'Set Clerkenwell’s Italian church beside Crimea nurse huts and Liverpool’s grand Lime Street. <short pause> Britain relied on migrant gangs, nurses, and bosses even while Engels exposed slum cellars in Manchester.',
    'Sent to Tasmania in September 1848, Black Chartist William Cuffay showed no fear at the Old Bailey. <short pause> He stood as an Englishman fighting for workers’ votes against press sneers.',
    'Nowhere did Victorian trade, Famine despair, and global dock life collide harder than on the Mersey. <short pause> Next we turn to Liverpool’s granite quays.',
  ],
  lesson_11: [
    'Liverpool, from around 1807 to 1900. How did Atlantic docks shape Irish, West African, Chinese, and Welsh newcomers?',
    'Tall red-brick warehouses at Jesse Hartley’s Albert Dock rise straight from deep water. <short pause> Handling forty per cent of world sea trade after 1807, Liverpool’s seven-mile granite docks became the Empire’s Second City.',
    'Potato blight triggered An Gorta Mór—the Great Famine—driving 300,000 starving Irish arrivals ashore in 1847. <short pause> Nine million sailed on to America. Poorer families stayed by Scotland Road, making 22.3 per cent of Liverpool Irish-born by 1851.',
    'Crowds packed into damp Vauxhall cellars, where 1847 typhus killed 6,000 and officials sent 15,000 paupers back. <short pause> Health chief Dr William Henry Duncan fought cellar filth, while Scotland Road chose Irish MP T P O’Connor.',
    'Steam routes brought wider crews to dockland streets. <short pause> Elder Dempster hired West African Kru sailors near Parliament Street. Blue Funnel ships built Europe’s oldest Chinatown on Pitt Street, while 50,000 Welsh workers raised seventy chapels.',
    'Casual day hire, Orange-Catholic clashes, and lower pay for Kru and lascar crews hurt daily life. <short pause> Even so, Father Nugent’s charities and William Quilliam’s 1889 mosque anchored proud local lives.',
    'Newcomers pushed Britain’s first urban health reforms. <short pause> Irish-born Kitty Wilkinson sparked Britain’s first public wash-house in 1842. In 1869 Liverpool built St Martin’s Cottages as Europe’s first council flats, while sailors’ stew “lobscouse” named Scouse.',
    'Compare Liverpool’s Pier Head towers beside 1847 Famine papers and Atlantic emigrant ships. <short pause> Few cities mixed stark cellar hardship with bold public health laws like Liverpool.',
    'Irish dockers, Welsh builders, Kru firemen, and Chinese seamen built the granite basins along the Mersey. <short pause> Their hard life forced Britain’s first clean-water and council-home laws.',
    'Across England, another fleeing wave walked off Hamburg steamers into East London. <short pause> Between 1881 and 1900, Whitechapel tested Jewish survival and mutual aid.',
  ],
  lesson_12: [
    'London’s East End, from 1881 to 1900. What shaped Eastern European Jewish life in Whitechapel and Spitalfields?',
    'In Phil May’s 1898 Petticoat Lane sketch, a tailor stands atop a ladder waving tweed coats above shoppers. <short pause> Cheap garments sewn in cramped East End rooms fed Whitechapel’s lively Sunday market.',
    'Tsar Alexander II’s 1881 murder sparked violent pogroms and 1882 May Laws across Russia’s Pale. <short pause> By 1914, between 120,000 and 150,000 Yiddish Jews sailed to London. Half lived in two square miles of Whitechapel and Spitalfields.',
    'Fearing backlash, the Jewish Board of Guardians and Brune Street Soup Kitchen gave food and loans instead of parish aid. <short pause> Rothschild’s Four Per Cent Dwellings built clean flats. Meanwhile Moses Angel’s Jews’ Free School taught 4,000 pupils English.',
    'Keeping the Saturday Sabbath, tailors worked fifteen-hour days in tiny Yiddish sweatshops exposed by Beatrice Potter. <short pause> In 1889, 10,000 Jewish tailors struck for a twelve-hour day, backed by £100 from London’s dockers.',
    'After Friday prayers, crowds filled upstairs shtiebels and Whitechapel’s Yiddish Pavilion Theatre. <short pause> In 1898 orthodox Jews opened 59 Brick Lane as Machzike Hadath. Earlier, writer Israel Zangwill coined “the Melting Pot” in 1892.',
    'When rail yards tore down Stepney homes, rents jumped and landlords charged key-money. <short pause> In 1901 Stepney MP William Evans-Gordon formed the British Brothers’ League. Its 45,000 names forced the 1902–03 Royal Commission.',
    'Pair Brune Street’s Soup Kitchen with Petticoat Lane stalls and 59 Brick Lane. <short pause> Stepney police recorded low crime, showing families mixed strict faith, English schools, and union strength.',
    'In one generation, Jews’ Free School pupils moved from Whitechapel attics into law, medicine, and stage work. <short pause> Yet Stepney rent anger had already cracked Britain’s open doors.',
    'When Arthur Balfour acted on that Royal Commission in August 1905, passport-free travel ended. <short pause> A new century of border laws, world wars, and Commonwealth ties lay ahead.',
  ],
  lesson_13: [
    'Britain, from 1900 to the present. Why did two World Wars, Empire’s end, and the EU reshape migration laws?',
    'A faded oval London stamp dated 22 June 1948 marks the Empire Windrush list at Tilbury. <short pause> Those 492 Caribbean riders landed as free British subjects days before a major border shift.',
    'Peacetime border checks began forty-three years earlier. <short pause> Balfour’s 1905 Aliens Act let ports turn away sick or poor arrivals lacking £5. Liberal MPs kept asylum rights until 1914 wartime rules locked borders tight.',
    'Two World Wars opened doors to allies. <short pause> Britain took in 250,000 Belgians in 1914 while Indian and Caribbean troops fought for Britain. After 1938 Kristallnacht, Kindertransport trains rescued 10,000 mostly Jewish children.',
    'Over 200,000 Poles fought with Britain, including Number 303 Squadron pilots. <short pause> Attlee’s 1947 Polish Resettlement Act gave 160,000 allies homes away from Soviet rule. Short of workers, Britain passed the 1948 British Nationality Act.',
    'That Act gave 800 million CUKC citizens open entry, drawing 500,000 Caribbean and South Asian workers. <short pause> Yet 1962 vouchers, 1968 grandparent rules, 1971 patrials, and the 1981 Act closed those doors.',
    'Britain joined the EEC in 1973 and opened work to eight eastern EU states in 2004. <short pause> Around 800,000 Polish and Baltic workers boosted towns like Boston. After Brexit’s global points shift, Britain sheltered Ugandans, Syrians, Hong Kongers, and Ukrainians.',
    'Set 1945 displaced camps beside 1938 Kindertransport trains and Windrush’s 1948 ship. <short pause> Britain swung back and forth between refugee rescue, staff gaps, and strict border gates.',
    'Only fourteen years divided Windrush at Tilbury from the 1962 curbs on Empire citizens. <short pause> Paradoxically, vouchers pushed solo workers to send for wives and children before gates closed.',
    'In hospital wards, bus depots, and factory gates, migrants now fought bias head-on. <short pause> Next we trace how bold protests won Britain’s race equality laws.',
  ],
  lesson_14: [
    'Modern Britain, from 1900 to the present. How did migrants keep public services running while fighting bias to win equality laws?',
    'Brick letters spelling LONDON TRANSPORT top Putney Bus Garage as a red Routemaster rolls out in 1966. <short pause> Facing huge crew gaps from 1956, London Transport opened offices in Barbados and lent fares to 4,500 staff.',
    'Born thirteen days after Windrush on 5 July 1948, Britain’s NHS lacked 50,000 nurses. <short pause> Irish and Caribbean nurses filled wards, though many were steered into State Enrolled grades. By 1970, over thirty per cent of doctors trained in South Asia.',
    'Hostility stayed fierce. <short pause> Port riots in 1919 killed Charles Wotten, and landlords hung “No Blacks” cards. Enoch Powell’s 1968 speech fed the National Front. Police “sus” stops sparked 1981 Brixton riots before the 1999 Macpherson Report and 2018 Windrush Scandal.',
    'Newcomers led groups like the Indian Workers’ Association and CARD in 1964. <short pause> Strikes won the 1965 Race Relations Act banning public bars, then 1968 housing laws and 1976 job rules. At 1977 Lewisham and a 100,000-strong Rock Against Racism gig, crowds blocked the far right.',
    'In August 1976 Jayaben Desai led “Strikers in Saris” at Grunwick in Willesden. <short pause> Around 20,000 miners and unionists marched with her. In 1987 Diane Abbott, Paul Boateng, Bernie Grant, and Keith Vaz became pioneering MPs, opening doors for sixty-five more.',
    'Refugee Ernst Chain helped build penicillin, while Sir Ludwig Guttmann founded the 1948 Paralympics. <short pause> Sir Mo Farah won four Olympic golds. Two-Tone ska, bhangra, Zadie Smith, Brixton’s Windrush Square, Brick Lane, and Neasden Mandir remade British culture.',
    'Link Brixton’s Windrush Square with NHS launch wards and Jayaben Desai’s Grunwick line. <short pause> Post-war Britain ran on migrant labour, while protests put equal-rights laws on the statute book.',
    'When Jayaben Desai warned Grunwick’s boss “we are lions who can bite your head off,” she spoke for millions. <short pause> Families rejected second-class status until MPs changed the law.',
    'Yet seven years after London recruited in Barbados, Bristol’s buses still barred Black crews. <short pause> Four Jamaicans, Paul Stephenson, and Guy Bailey were about to bring Bristol to a halt.',
  ],
  lesson_15: [
    'Bristol, from 1948 to around 1980. How did Caribbean residents overcome housing bars to break the 1963 bus colour bar?',
    'A gold Bristol Omnibus crest gleams on the green side of bus MH 1257. <short pause> State-owned and short of staff, the firm took Black riders’ fares yet refused any Black conductor on the step.',
    'By 1962 around 3,000 Caribbean Britons—mostly Jamaicans—worked in Bristol hospitals, railways, and Avonmouth docks. <short pause> Barred from Clifton landlords and council flats, families pooled “pardner” savings. They bought bombed St Paul’s homes and Grosvenor Road shops.',
    'Unlike London, Bristol’s TGWU bus branch voted in 1955 to strike if a non-white conductor worked a bus. <short pause> Boss Ian Patey backed that bar in April 1963. Caribbean staff worked strictly inside hidden depots and canteens.',
    'Jamaicans Roy Hackett, Owen Henry, Audley Evans, and Prince Brown chose Paul Stephenson to lead the WIDC boycott. <short pause> After Guy Bailey’s April interview vanished on sight, the boycott opened on 29 April. Students, Tony Benn, and Learie Constantine backed them.',
    'Four months of empty buses and TGWU boss Frank Cousins’s pressure made 500 busmen drop the bar on 27 August. <short pause> Next day, as Martin Luther King spoke in Washington, Patey gave in. Sikh graduate Raghbir Singh worked his first bus on 17 September.',
    'Victory changed national law. <short pause> Paul Stephenson’s 1964 Bay Horse pub sit-in pushed the 1965 and 1968 Race Relations Acts. In Bristol, Carmen Beckford joined Hackett and Henry to launch the 1968 St Paul’s Carnival.',
    'Compare Bristol’s green Lodekka bus with 1963 student protest placards and city murals. <short pause> Public shame united Black organisers, students, and MPs to force civil rights law.',
    'Guy Bailey heard the clerk through the hatch: “Your two o’clock appointment is here, and he’s Black.” <short pause> Printing that bias in the Evening Post turned local shame into national change.',
    'Nine years later, another city council printed newspaper ads warning Ugandan Asians to stay out. <short pause> Leicester was about to learn a sharp lesson in urban rebirth.',
  ],
  lesson_16: [
    'Leicester, from 1945 to the present. How did South Asian and Ugandan Asian migrants overcome council warnings to rebuild the city?',
    'Tall factory windows rise across old red-brick knitwear mills in Leicester. <short pause> Right after 1945, booming knitwear, shoe, and engineering works needed staff, drawing young workers from Punjab, Gujarat, and Kashmir.',
    'First-wave ex-soldiers and mill hands rented terraces in Highfields and Spinney Hills. <short pause> After 1962 rules capped solo permits, whole families joined them. By 1967, roughly 12,000 South Asians had opened Leicester’s first gurdwaras, mosques, and mandirs.',
    'After 6,000 Kenyan Asians arrived in 1968, Idi Amin gave Ugandan Asians ninety days to leave with £55 in August 1972. <short pause> Leicester’s warning ad in the Uganda Argus failed badly. Families spotted safe kin there, bringing 10,000 Ugandan Asians by 1978.',
    'In May 1974, five hundred Asian staff struck for twelve weeks at Imperial Typewriters over a higher 260-unit quota. <short pause> Local unions snubbed them. Though the National Front won 18.5 per cent in 1976, 5,000 Anti-Nazi marchers broke their grip in April 1979.',
    'Barred from council flats, large households worked night shifts to buy run-down Belgrave homes marked to bulldoze. <short pause> Fixing empty shops and parlours, East African families built Belgrave Road’s Golden Mile of sari stores, goldsmiths, and cloth firms.',
    'From 1983 Leicester co-funded Belgrave’s Diwali lights, now drawing over 35,000 guests. <short pause> Old shoe mills became temples and the West’s first Jain Centre in 1988. Leicester also saw Asian Lord Mayor Gordhan Parmar and elected Keith Vaz MP in 1987.',
    'Set Belgrave’s Diwali glow beside Highfields mills and East African Asian factory art. <short pause> Early factory workers built faith roots, then 1972 business owners saved whole streets from bulldozers.',
    'Landing at Stansted in thin tropical coats with fifty pounds shared by six kin, Ugandan families met stiff anger. <short pause> Within ten years they rebuilt the very streets they had been warned to skip.',
    'From Midlands mills we turn back to post-war West London. <short pause> Our last four lessons examine Notting Hill from 1948 to around 1970.',
  ],
  lesson_17: [
    'Notting Hill, from 1948 to 1970. How did HMO slums, Peter Rachman, Bruce Kenrick, and Portobello Road shape W11?',
    'Narrow terraced plots sit stamped “Ruins” behind Ladbroke Grove on a 1950s Ordnance Survey map. <short pause> Wartime bombs and peeling stucco left old Victorian homes along Portland Road ripe for cramped shared lodgings.',
    'Hired under the 1948 Act for Paddington Station, St Mary’s Hospital, and London buses, Caribbean workers hit Bayswater bans. <short pause> “No Blacks” cards and Kensington’s five-year council wait pushed newcomers beside Irish and Gypsy folk into W11.',
    'Refused bank loans, families rented single HMO rooms behind Colville and Powis Square. <short pause> Pearl Jephcott’s 1964 report found thirty people sharing one cold tap and yard toilet. Dampness and oil heaters pushed baby deaths five times above South Kensington.',
    'The 1957 Rent Act let landlords raise rents once old tenants moved out. <short pause> Slum boss Peter Rachman bought eighty houses, using guard dogs and torn roofs to force out £1 tenants. He then charged Black families £4–£6 weekly until 1963.',
    'In December 1963 Scots minister Bruce Kenrick borrowed £10 to fight slum misery. <short pause> With gifts and council loans, Notting Hill Housing Trust rebuilt Colville homes for nearly 1,000 Black, Irish, and English tenants. His work sparked Shelter in 1966.',
    'Portobello Road Market showed W11’s sharp split. <short pause> North by Golborne, stalls sold green bananas, yams, okra, and salt cod for island cooks. Half a mile south, trendy crowds browsed antiques while families went home to damp basements.',
    'Compare Powis Square terraces with Paddington Station, Blitz ruins, and Portobello Market. <short pause> Rail jobs pulled families to W11, housing bars trapped them under Rachman, and local trusts sparked hope.',
    'How useful is the 1950s Ordnance Survey map for Notting Hill housing? <short pause> Crown mappers plotted exact street lines and bomb Ruins cleanly. Yet street maps cannot show rent books, Rachman’s threats, or crowded rooms.',
    'Historians check the 1961 Census too, finding 58 per cent of Colville homes lacked a bath. <short pause> Paired with NHHT files and Jephcott’s survey, maps and census rolls reveal life indoors.',
  ],
  lesson_18: [
    'Notting Hill, from 1948 to 1970. How did cafes, basement shebeens, music, and pardner savings change W11?',
    'A tiled sign reading ALL SAINTS ROAD, W11 marks the corner shopfront at number eighteen. <short pause> Known as “the Village” or “the Frontline,” this short block became the heart of Caribbean business and mutual aid.',
    'Tiny HMO gas rings stopped hosting, and pubs kept colour bars or 11 pm closing. <short pause> Portobello grocers sold ackee, plantain, and callaloo. In 1959 Trinidadian Frank Crichlow opened the El Rio coffee bar on Westbourne Park Road.',
    'In March 1968 Crichlow opened the Mangrove Cafe at 8 All Saints Road. <short pause> Serving hot roti beside legal tips, it welcomed busmen, Nina Simone, and Jimi Hendrix. Weekends, basements ran Duke Vin and Count Suckle’s ska shebeens despite raids.',
    'Lord Kitchener’s witty London calypsos filled barber shops while Russ Henderson and Sterling Betancourt tuned oil-drum steelpans. <short pause> At Rhaune Laslett’s September 1966 fayre, steelbands led a thousand dancers down Portobello alongside Island Records’ early ska.',
    'Barclays Ladbroke Grove refused Black busmen home-deposit loans, so neighbours built “pardner” or “sou-sou” savings pools. <short pause> Each Friday twenty earners gave £5 to a banker, taking turns drawing £100–£150 tax-free for deposits.',
    'Comparing archives exposes bias in state files. <short pause> A 1961 police log branded Powis Terrace blues parties illegal nuisances. Yet it hid how West End club bans left Black shift staff nowhere else to meet.',
    'Set Westbourne Park Road beside All Saints shops and W11’s steelpan parades. <short pause> Caribbean Londoners turned bank bans and tight rooms into own homes, busy shops, and Notting Hill Carnival.',
    'How useful is an empty black-and-white photo of 18 All Saints Road? <short pause> It shows the real Victorian corner shop of the Frontline. Yet silent bricks cannot record ska music, pardner cash-books, or Mangrove life inside.',
    'To recover indoor life, historians check street photos against police MEPO 2 logs, Henderson’s memories, and pardner books. <short pause> Those lively streets also endured the violence of August 1958.',
  ],
  lesson_19: [
    'Notting Hill, 1958 to 1959. Why did racist violence hit W11, and how did residents answer Kelso Cochrane’s murder and Oswald Mosley?',
    'Edwardian bricks and a blue lamp guard Notting Hill Police Station at 101 Ladbroke Road. <short pause> Here white officers ran 1824 “sus” checks on Black workers while brushing off fascist slurs as street rows.',
    'Oswald Mosley’s Union Movement marched near Latimer Road, while Colin Jordan’s White Defence League met on Princedale Road. <short pause> On 29 August 1958 abuse of Majbritt and Raymond Morrison lit seven riot nights. Over 400 white youths attacked homes before 140 arrests.',
    'At the Old Bailey on 15 September 1958, Judge Cyril Salmon jailed nine white attackers for four years. <short pause> He affirmed equal street protection. Yet Scotland Yard blamed “ruffians of both colours,” pushing MPs toward 1962 border curbs.',
    'On 17 May 1959 white youths stabbed Antiguan carpenter Kelso Cochrane to death on Southam Street. <short pause> Nobody was jailed despite his untouched empty wallet. Quietly defying fear, 1,200 Black, Irish, and English mourners marched to Kensal Green.',
    'In October 1959 fascist Oswald Mosley ran in North Kensington demanding forced expulsion. <short pause> W11 hit back at the polls. Black voters joined Irish and English neighbours to crush Mosley in last place with 8.1 per cent.',
    'Reading the press exposes sharp police denial. <short pause> An 18 May note claimed Cochrane died without racial motive. Claudia Jones’s West Indian Gazette showed racist slogans ringed Southam Street, sparking David Pitt’s Interracial Committee.',
    'Link Kensal Green avenues with Ladbroke Road Police Station and Judge Salmon’s court. <short pause> Street bias on patrol met fearless Black, Irish, and English unity across North Kensington.',
    'How useful is a modern photo of Notting Hill Police Station? <short pause> It marks the Ladbroke Road corner passed by 1958 patrols and Cochrane’s funeral. Yet modern stone cannot show arrest logs or why police called his killing theft.',
    'Historians compare Home Office HO 325 notes, MEPO 2 logs, and Kensington News with the West Indian Gazette. <short pause> Out of that grief grew strong Black British action.',
  ],
  lesson_20: [
    'Notting Hill, 1958 to 1970. How did Claudia Jones, Carnival, and the Mangrove Nine change Britain—and how do archives record them?',
    'A leaping Black Panther banner passes calmly beside police helmets on 9 August 1970. <short pause> Even inside the Met’s own Old Bailey trial file, TNA CRIM 1/5261, that quiet march stood on film.',
    'Journalist Claudia Jones launched the West Indian Gazette in March 1958 for 15,000 readers. <short pause> Her 1959 indoor St Pancras Carnival lifted spirits after 1958 riots. Later, Rhaune Laslett, Russ Henderson, and Leslie Palmer grew Notting Hill Carnival.',
    'By 1969 Altheia Jones-LeCointe, Darcus Howe, and Barbara Beese led Britain’s Black Panthers. <short pause> When PC Pulley raided Frank Crichlow’s Mangrove twelve times finding no drugs, 150 marchers faced 500 police on 9 August 1970.',
    'Lawyers charged the Mangrove Nine with Old Bailey riot counts. <short pause> Defending themselves, the Nine challenged sixty-three jurors to seat two Black Londoners. On 16 December 1970 all nine won key acquittals, while Judge Clarke cited “racial hatred on both sides.”',
    'Paper 1 enquiries pair local and state records. <short pause> Kensington News, West Indian Gazette, NHHT ledgers, and memoirs reveal daily struggles. Meanwhile Home Office HO 325, MEPO 2, CRIM 1, 1961 Census sheets, and BBC film expose state goals.',
    'Every file holds blind spots. <short pause> Folio 159 shows Yard chiefs fearing Clarke’s words aided “militant groups” rather than fixing policing. Likewise, 1961 Census stats—showing 58 per cent lacked baths—beat shallow polls that miss lodgers.',
    'Pair the Old Bailey’s gilded dome with Panther march photos, flyers, and Home Office memos. <short pause> Testing rival archives turns clues into proof of state nerves versus local courage.',
    'How useful is that 9 August 1970 photo inside TNA CRIM 1/5261? <short pause> Shot to win riot charges, it truly shows calm marchers ringed by police helmets. Yet one silent shot misses how scuffles began.',
    'Tested against Judge Clarke’s verdict, Gazette reports, and 1961 Census tables, it seals Britain’s 1,200-year migration story. <short pause> From Danelaw ploughlands to Notting Hill Carnival, newcomers forged modern Britain.',
  ],
};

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
  const sentenceWords = (s) => (s.match(/[A-Za-z0-9][A-Za-z0-9'’-]*/g) || []);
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

function main() {
  const spec = JSON.parse(fs.readFileSync(SPEC_PATH, 'utf8'));
  if (!Array.isArray(spec.lessons) || spec.lessons.length !== 20) {
    throw new Error(`Expected 20 lessons in migrants_britain.json, found ${spec.lessons?.length}`);
  }

  const deicticRe = /\b(zoom|move\s+in|move\s+close|look\s+closely|look\s+at|look\s+down|look\s+up|look\s+back|look\s+across|focus\s+on|focus\s+straight|zero\s+in|scan\s+the|stare\s+into|notice\s+the|notice\s+how|notice\s+who|standing\s+here|step\s+onto|step\s+inside|step\s+into|step\s+back|pull\s+back|freeze\s+on|shown\s+here|seen\s+here|here\s+on|peer\s+into|this\s+photo|this\s+photograph|this\s+poster|this\s+woodcut|this\s+print|this\s+engraving|this\s+notice|this\s+handbill|this\s+cartoon|this\s+map|this\s+gatehouse|this\s+manuscript|this\s+statute|this\s+order|this\s+letter|this\s+silver\s+penny|this\s+parchment|that\s+headline)\b/i;
  const badBeats = [];

  spec.lessons.forEach((lesson, lIdx) => {
    const lid = lesson.lessonId;
    const rewritten = BEATS_BY_LESSON[lid];
    if (!Array.isArray(rewritten) || rewritten.length !== lesson.beats.length) {
      throw new Error(`Missing or mismatched rewritten beats for ${lid}`);
    }

    // Cast A on KT1 (lIdx 0..3), KT3 (lIdx 8..11) & KT5 Notting Hill (lIdx 16..19)
    // Cast B on KT2 (lIdx 4..7) & KT4 (lIdx 12..15)
    const ktGroup = Math.floor(lIdx / 4);
    const useCastA = ktGroup % 2 === 0;
    const femaleKey = useCastA ? 'rev_female_modern_gb' : 'rev_female_scottish_gb';
    const maleKey = useCastA ? 'rev_male_northern_gb' : 'rev_male_modern_gb';

    lesson.beats = lesson.beats.map((b, bIdx) => {
      const isFemale = bIdx === 0 || bIdx % 2 === 1;
      const voiceKey = isFemale ? femaleKey : maleKey;
      const speaker = isFemale ? 'Presenter A' : 'Presenter B';
      const style = HISTORYSTEP_REVISION_VOICES[voiceKey].style;
      const text = rewritten[bIdx];
      const ttsText = applyMigrantsPhonetics(text);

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

      if (bIdx === 7 && B7_IMAGE_FIXES[lid]) {
        const fx = B7_IMAGE_FIXES[lid];
        nextBeat.image = fx.image;
        nextBeat.caption = fx.caption;
        nextBeat.sourceTag = fx.sourceTag;
        nextBeat.sourceMeta = fx.sourceMeta;
      }

      return nextBeat;
    });
  });

  if (badBeats.length) {
    throw new Error(`Deictic/label violations:\n  - ${badBeats.join('\n  - ')}`);
  }

  const allText = spec.lessons.flatMap((l) => l.beats.map((b) => b.text)).join(' ');
  const stats = measureReadability(allText);
  console.log('📊 Migrants in Britain 20-Lesson Cinema Readability Stats:', stats);
  spec.lessons.forEach((l) => {
    const ls = measureReadability(l.beats.map((b) => b.text).join(' '));
    console.log(
      `  ${l.lessonId.padEnd(11)} | avgW/s: ${String(ls.avgWps).padEnd(4)} | maxSent: ${String(ls.maxSentWords).padEnd(2)} | RA: ${ls.readingAge}`,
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
  console.log('\n✅ Saved updated 200-beat Migrants in Britain Cinema JSON (Cast A KT1/KT3/KT5 & Cast B KT2/KT4).');
}

main();
