#!/usr/bin/env node
/**
 * scripts/patch_medieval_world_connected_cinema.mjs
 *
 * Upgrades `data/quick_story_cinema/medieval_world_connected.json` (6 lessons, 60 beats)
 * to the HistoryStep Cinema v3 Spoken-Clarity & Rotating Cast A/B Standard:
 *   - KS3 targets: avgWps <= 13.5 (hard gate <= 14.5), maxSentWords <= 22 (hard gate <= 24),
 *     Reading Age <= 13.5 (hard gate <= 14.5)
 *   - Zero camera-only deictics (100% phone-in-pocket AND on-screen ready)
 *   - Zero spoken "Source A-F" labels or banned brand/school tokens
 *   - 100% KS3 names, dates, stats, and causal/disciplinary detail retained
 *   - Graphic stats aligned cleanly with spoken beat text
 *   - Rotating Cast A (Part 1: lIdx 0..2) and Cast B (Part 2: lIdx 3..5)
 *   - Resolves all 5 --strict-visuals repeat violations with Eyes-First inspected,
 *     commercially cleared & registered archival assets
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HISTORYSTEP_REVISION_VOICES } from './studio_voice_registry.mjs';
import { expandBritishDatesForSpeech } from './spoken_date_normalizer.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SPEC_PATH = path.join(ROOT, 'data', 'quick_story_cinema', 'medieval_world_connected.json');

const COVER_FIXES = {
  l5_mansa_musa_mali_timbuktu: {
    hookSub:
      'Press Play to explore the 1375 Catalan Atlas beside Timbuktu’s banco mosques, middle-Niger sculptures, and Cairo eyewitnesses—testing modern clickbait against real evidence.',
  },
  l6_connected_worlds_before_1500: {
    hookSub:
      'Press Play to walk Great Zimbabwe’s mortarless stone walls, compare thin-walled Benin brasses, weigh Kilwa gold coins, and see why Europe sat on the edge in 1485.',
  },
};

const GRAPHIC_FIXES = {
  l4_crusader_states_coexistence: {
    3: {
      kicker: 'SHAJAR AL-DURR & ACRE',
    },
  },
};

const BEAT_VISUAL_FIXES = {
  l1_baghdad_cairo_cordoba: {
    1: { scale: 1.55, originX: 50, originY: 34 },
    2: { scale: 1.15, originX: 52, originY: 44 },
    4: { scale: 1.32, originX: 55, originY: 50 },
    5: { scale: 1.45, originX: 50, originY: 56 },
    6: { scale: 1.32, originX: 48, originY: 44 },
  },
  l2_silk_roads_indian_ocean: {
    1: { scale: 1.35, originX: 48, originY: 44 },
    2: { scale: 1.25, originX: 52, originY: 55 },
    3: { scale: 1.22, originX: 50, originY: 42 },
    4: { scale: 1.4, originX: 50, originY: 58 },
    5: {
      dropMid: true,
      scale: 1.3,
      originX: 50,
      originY: 52,
    },
    6: {
      image: '/images/medieval_world_connected/l02_b1_marco_polo_caravan.jpg',
      caption:
        'Fourteenth-century French illumination from Le Livre des Merveilles illustrating overland journeys across Mongol Asia (BnF, Public Domain).',
      sourceTag: 'RABBAN BAR SAUMA · 1287–88',
      sourceMeta: 'Beijing monk meets Edward I in Bordeaux',
      scale: 1.55,
      originX: 52,
      originY: 22,
    },
    7: { scale: 1.38, originX: 48, originY: 32 },
  },
  l3_first_crusade_1095_1099: {
    0: { scale: 1, originX: 50, originY: 50 },
    1: { scale: 1.42, originX: 50, originY: 28 },
    2: { scale: 1.32, originX: 48, originY: 34 },
    3: { scale: 1.24, originX: 54, originY: 46 },
    6: { scale: 1.32, originX: 46, originY: 36 },
    7: {
      image: '/units/ks2_early_islamic_baghdad/assets/eleventh_century_kufic_quran_page.jpg',
      caption:
        'Eleventh-century eastern Islamic manuscript folio with gold illumination, recalling the scholarly world of Damascus preacher al-Sulami (c. 1105, Public Domain).',
      sourceTag: 'AL-SULAMI · DAMASCUS c. 1105',
      sourceMeta: 'Slow Muslim response to Outremer',
      scale: 1.28,
      originX: 50,
      originY: 48,
    },
  },
  l4_crusader_states_coexistence: {
    3: { scale: 1.25, originX: 50, originY: 54 },
    5: { scale: 1.35, originX: 50, originY: 48 },
    6: { scale: 1.32, originX: 50, originY: 50 },
    7: {
      image: '/images/medieval_world_connected/museum_03_port_saint_symeon_bowl_met.jpg',
      caption:
        'Thirteenth-century glazed ceramic bowl from Port Saint Symeon near Antioch, showing everyday Crusader-era Syrian craft and exchange (Met, CC0).',
      sourceTag: 'INTERPRETATIONS · 1951 VS 2014',
      sourceMeta: 'Runciman compared with Cobb & Asbridge',
      scale: 1.3,
      originX: 50,
      originY: 52,
    },
  },
  l5_mansa_musa_mali_timbuktu: {
    1: { scale: 1.45, originX: 48, originY: 42 },
    2: { scale: 1.38, originX: 52, originY: 45 },
    3: {
      image: '/images/medieval_world_connected/museum_01_fatimid_glass_coin_weight_met.jpg',
      caption:
        'Fatimid green glass coin weight from Egypt used to verify gold dinars and silver dirhams in Cairo markets (Met, CC0).',
      sourceTag: 'CAIRO HAJJ · 1324–1325',
      sourceMeta: 'Al-Umari vs “$400bn” internet myth',
      scale: 1.32,
      originX: 50,
      originY: 50,
    },
    4: { scale: 1.35, originX: 44, originY: 36 },
    5: {
      image: '/images/medieval_world_connected/l05_cameo_timbuktu_astronomy_math.jpg',
      caption:
        'Timbuktu scholarly manuscript folio showing circular astronomy and mathematical diagrams preserved in family collections (Public Domain).',
      sourceTag: 'TIMBUKTU MANUSCRIPTS',
      sourceMeta: '400,000–500,000 family manuscripts',
      scale: 1.32,
      originX: 50,
      originY: 46,
    },
    6: { scale: 1.38, originX: 46, originY: 46 },
    7: {
      image: '/images/medieval_world_connected/l05_src_d_mamma_haidara_ms.jpg',
      caption:
        'West African manuscript folio from Timbuktu’s Mamma Haidara Memorial Library paired with Maghribi traveller Ibn Battuta’s 1352–53 visit (Public Domain).',
      sourceTag: 'IBN BATTUTA · 1352–1353',
      sourceMeta: 'Praising courts while revealing bias',
      scale: 1.25,
      originX: 50,
      originY: 45,
    },
  },
  l6_connected_worlds_before_1500: {
    0: { scale: 1, originX: 40, originY: 56 },
    2: { scale: 1.25, originX: 46, originY: 52 },
    4: { scale: 1.38, originX: 48, originY: 44 },
    5: {
      image: '/units/ks2_kingdom_of_benin/assets/benin_portuguese_merchant_manilla_plaque.jpg',
      caption:
        'Sixteenth-century Benin cast-brass plaque depicting Portuguese traders holding brass manilla trading rings (Met, CC0).',
      sourceTag: 'TRADE OF EQUALS · c. 1485–86',
      sourceMeta: 'Oba Ozolua sends an ambassador to Portugal',
      scale: 1.35,
      originX: 50,
      originY: 34,
    },
    7: {
      image: '/images/medieval_world_connected/tour_london_psalter_map_1265.jpg',
      caption:
        'Thirteenth-century London Psalter Mappa Mundi placing Jerusalem at the centre, contrasting with multi-centred medieval Afro-Eurasia (Public Domain).',
      sourceTag: 'BEFORE 1500 · MULTIPLE CENTRES',
      sourceMeta: 'Rejecting Eurocentrism & Orientalism',
      scale: 1.32,
      originX: 50,
      originY: 44,
    },
  },
};

const BEATS_BY_LESSON = {
  l1_baghdad_cairo_cordoba: [
    'Baghdad, around 950. Rival governors broke up the Abbasid empire. Why did ideas and trade still flourish across Baghdad, Cairo, and Córdoba?',
    'Over one hundred booksellers lined a single Baghdad street. <short pause> Cheap rag paper replaced costly animal skin. Even as Buyid generals took Baghdad in 945, scholars kept copying medicine, maths, and star charts.',
    'In 969, Shia Fatimid rulers founded Cairo and Al-Azhar to rival Baghdad. Ships brought Red Sea spices to Fustat markets. <short pause> Master potter Muslim ibn al-Dahhan signed gold-shine bowls, while weavers stitched fine silk.',
    'Meanwhile in Spain, Umayyad rulers declared a third caliphate at Córdoba in 929. <short pause> Unlike small northern towns, Córdoba had paved streets, brass lamps, and royal libraries. Freed scholar Lubna won praise for poetry and maths.',
    'Rivalry between three courts lifted standards. Each caliph tried to hire the finest poets and scientists. <short pause> Workshops produced fine tiraz linen and silk, carved ivory boxes, and gold-inked manuscripts like the Blue Qur’an.',
    'One shared written tongue, Arabic, linked scholars from Spain to Central Asia. <short pause> Around 1030, Persian thinker Al-Biruni carried brass astrolabes into northern India. He learned Sanskrit astronomy and tested Earth’s size directly.',
    'Long-distance trade ran on written trust across faiths. <short pause> Around 1060, Jewish merchant Nahray ibn Nissim kept paper letters in Cairo’s Genizah. His records show Jewish, Muslim, and Christian partners sharing ships from Sicily to Jerusalem.',
    'Three bridges held this split world together. Arabic carried science across borders, and Al-Biruni tested Indian astronomy. <short pause> Cairo Genizah letters prove traders trusted cross-faith deals and moved African ivory and indigo ink across open seas.',
    'Think back to Baghdad’s crowded book market. Neither Baghdad, Cairo, nor Córdoba ruled alone. <short pause> Instead, competition between three rival capitals multiplied libraries, workshops, and trading guilds from Spain to India.',
    'Between 900 and 1100, cheap rag paper, shared Arabic script, and trusted contracts united rival cities. <short pause> Next, we follow those merchant ships and camel trails east across Eurasia and the Indian Ocean.',
  ],
  l2_silk_roads_indian_ocean: [
    'Indian Ocean, 1237. Sailors haul ropes aboard an Arab dhow packed with spices and jars. <short pause> Why do historians doubt the famous label, The Silk Road?',
    'No medieval trader ever called these routes The Silk Road—a German writer coined that phrase in 1877. <short pause> Few caravans walked from China to Europe. Instead, goods hopped between oasis inns: horses, paper, jade, and plain white silk used as money.',
    'Monsoon ships moved far heavier cargo than desert camels. <short pause> In 1154, Muslim geographer al-Idrisi drew a detailed world map for King Roger II of Sicily. In 1225, Song official Zhao Rugua logged African ivory reaching China by sea.',
    'In 1258, Mongol armies shattered that urban balance. <short pause> Hulagu Khan battered Baghdad’s walls, killed tens of thousands, wrecked irrigation canals, and ended five centuries of Abbasid caliphs.',
    'Yet Mongol rule created a striking paradox. Once conquests settled into the Pax Mongolica, imperial law guarded travel. <short pause> Engraved silver-and-iron paiza passes promised envoys fresh horses, rations, and safety from Korea to the Black Sea.',
    'Under that peace, Chinese green celadon dishes sailed all the way to Cairo and East Africa. <short pause> Historians still debate how far Venetian merchant Marco Polo travelled. Yet in 1287, a Beijing-born monk rode the opposite way.',
    'Rabban Bar Sauma, an Uyghur Church of the East monk, carried Mongol letters west. <short pause> Between 1287 and 1288, he met the Pope in Rome and King Philip in Paris. He even met England’s King Edward I in Bordeaux.',
    'Deadly cargo moved beside science and silk. <short pause> In 1224, Iraqi scribes copied Greek plant medicine from Dioscorides into Arabic. Gunpowder and paper moved west, yet in the 1340s the Black Death swept those same routes to Cairo and England.',
    'Think of al-Idrisi’s linked oceans beside overland oasis roads. <short pause> Calling all of this The Silk Road hides the ships, horses, envoys, and germs crossing continents. Historian Valerie Hansen calls it a plural network instead.',
    'By 1350, land relays and monsoon dhows linked Europe’s edge to China and East Africa. <short pause> Next, we turn to the eastern Mediterranean in 1095 to ask why war split four communities.',
  ],
  l3_first_crusade_1095_1099: [
    'Constantinople, 1095. Emperor Alexios I seeks Western knights against Seljuk Turks. <short pause> Why did the First Crusade bring salvation to some and catastrophe to others?',
    'In 1095, Muslim lands were split. <short pause> Seljuk lords in Damascus fought Shia Fatimids in Cairo. Byzantine Emperor Alexios I wanted small bands of hired knights, never huge hosts crossing his lands.',
    'In November 1095, Pope Urban II preached at Clermont in France. <short pause> He promised pardon for sins to violent knights who stopped raiding neighbours at home. Later writers added clearer Jerusalem goals with hindsight.',
    'Bloodshed struck in Germany before armies even left Europe. <short pause> In May 1096, wild mobs under Count Emicho attacked Jewish towns on the Rhine. At Mainz, Kalonymos ben Meshullam armed guards, and Emperor Henry IV later banned forced baptisms.',
    'Main knights set out in 1096, pledging lands for horses and arms. <short pause> Princess Anna Komnene felt alarm as unruly hosts reached Constantinople. Lords swore oaths to Alexios, yet Bohemond broke his vow to seize Antioch in 1098.',
    'On 15 July 1099, crusaders stormed Fatimid Jerusalem. <short pause> Latin writers claimed blood reached horses’ knees, echoing the Bible. Later Arab writer Ibn al-Athir wrote of 70,000 slain, so scholars test both claims against letters.',
    'A real 1100 letter from Ascalon’s Jewish elders survives in Cairo’s Genizah. <short pause> It proves brutal killing happened beside real survival. Jerusalem’s ruler fled safely, and kin paid ransoms for captives, correcting wild death claims.',
    'In Damascus around 1105, scholar Ali ibn Tahir al-Sulami preached urgently to Muslim princes. <short pause> He blamed their bitter quarrels for losing Jerusalem in 1099. His sermon proves there was no instant Muslim war in reply.',
    'Trace the road from Clermont to Jerusalem. <short pause> Latin knights claimed God’s help and won new lands. Yet those same years brought Rhine killings, broken Byzantine oaths, and Jerusalem’s bloody sack.',
    'Most knights sailed home once vows ended, leaving small forces holding four states. <short pause> How did those Christian rulers survive beside Muslim and Jewish neighbours for two hundred years?',
  ],
  l4_crusader_states_coexistence: [
    'Syria, twelfth century. Mighty castles like Krak des Chevaliers guarded Crusader borders while caravans paid tolls below. <short pause> Did holy war or pragmatic coexistence define Outremer?',
    'Few European knights stayed in the East, so minority rulers relied on local skills. <short pause> Queen Melisende, born to a Frankish father and Armenian mother, ruled Jerusalem from 1131 to 1153. Her court blended Latin books, Greek art, and Islamic ivory.',
    'Everyday witnesses reveal surprising links across faiths. <short pause> Syrian noble Usama ibn Munqidh admired a Frankish vinegar cure. Hostile traveller Ibn Jubayr still admitted in 1184 that caravans crossed war zones and Christian clerks kept Acre’s ledgers in Arabic.',
    'Kurdish leader Saladin spent fifteen years fighting Muslim rivals to unite Syria and Egypt. <short pause> At Hattin in July 1187, he crushed the Crusader army. In Jerusalem, fixed ransoms spared most lives, though poor residents were enslaved.',
    'During the Third Crusade, brutal war ran beside polite diplomacy. <short pause> At Acre in 1191, Richard I killed about 2,700 prisoners after talks broke down. Yet Saladin still sent him ice before their 1192 Jaffa truce.',
    'Later English myths rewrote that rivalry. <short pause> Around 1330, the Luttrell Psalter painted King Richard spearing Saladin in a heroic joust. Saladin’s own judge, Baha al-Din, confirms the two rulers never even met face to face.',
    'In 1250, formerly enslaved Shajar al-Durr rose to rule Egypt. <short pause> She helped freed Mamluk troops defeat French King Louis IX and struck gold coins as Queen of the Muslims. Mamluk armies later ended Outremer at Acre in 1291.',
    'Modern historians read those two centuries differently. <short pause> In 1951, Steven Runciman cast the Crusades as a clash between East and West. Since 2010, Paul M. Cobb has stressed Muslim politics, daily trade, and practical truces.',
    'Take the long view across Outremer’s castles and ports. <short pause> Warfare, sieges, and enslavement scarred real lives. Yet shared orchards, Arabic tax books, and hudna truces kept trade turning for two hundred years.',
    'By 1291, Mamluk Cairo stood at the crossroads of Mediterranean spice ships and Saharan gold routes. <short pause> Thirty-three years later, a West African emperor rode into Cairo and amazed Egypt.',
  ],
  l5_mansa_musa_mali_timbuktu: [
    'Majorca, 1375. Mapmaker Abraham Cresques paints a crowned African king holding a solid gold nugget. <short pause> What reveals real power, faith, and connection in Mansa Musa’s Mali?',
    'Mali’s strength began long before Mansa Musa. <short pause> Around 1235, Sundiata Keita joined Manden clans into one strong realm. Oral poets called jeli, or griots, kept Mali’s laws alive while Europe struck coins from Saharan gold.',
    'Mali never lived on gold alone. <short pause> Kings taxed Saharan salt from Taghaza and copper from Takedda, guarding Niger River roads with cavalry. Traveller Ibn Battuta praised Mali’s fair courts and full safety.',
    'Modern blogs invent a fake $400 billion fortune for Mansa Musa. <short pause> Historian Warren Schultz checks Cairo records by al-Umari from 1337. On his 1324 hajj, Musa refused to bow, swayed gold prices, and borrowed silver going home.',
    'Old books claimed Spanish poet Abu Ishaq al-Saheli brought mudbrick mosques to Timbuktu around 1325. <short pause> Digs prove that false. West African builders raised sun-dried banco earth walls for ages, and al-Saheli ran just one royal hall.',
    'Medieval Mali loved books as well as song. <short pause> Family libraries in Timbuktu guarded hundreds of thousands of pages on stars, healing, and law. Their oldest surviving sheets date back to the eleventh century.',
    'Islam thrived in Mali’s towns alongside older local faiths. <short pause> Thirteenth-century clay figures from Djenné show ancestral rites and daily life beside bronze horse riders. Scholars must never squash Mali’s many peoples into one mould.',
    'Every witness brings bias too. <short pause> In 1352, Moroccan judge Ibn Battuta praised Mali’s honest officials and safe roads. Yet he frowned when Malian women kept free friendships, showing why readers must test travel tales carefully.',
    'Think back to the 1375 Catalan Atlas. <short pause> Taghaza salt, Mande griot law, banco walls, and Timbuktu’s books placed Mali at the heart of Saharan trade. European mapmakers painted Mansa Musa because Europe needed West African gold.',
    'Mansa Musa was a shrewd ruler who tied West African learning and trade to Cairo and Europe. <short pause> Next, we sail to Great Zimbabwe, Songhai, and Benin before 1500.',
  ],
  l6_connected_worlds_before_1500: [
    'Masvingo, southern Africa, around 1400. Masons stacked nearly a million granite blocks without mortar. <short pause> How connected was the world before 1500, and was Europe its centre?',
    'Great Zimbabwe’s stone walls sheltered ten to eighteen thousand people. <short pause> Archaeologist Shadreck Chirikure shows its wealth grew from cattle herds and reef gold. Digs inside the city uncovered Indian glass beads and green Chinese celadon dishes.',
    'That gold sailed north through Swahili harbour towns like Kilwa Kisiwani. <short pause> Sultan al-Hasan ibn Sulaiman minted his own gold coins in Arabic script. His port linked inland Zimbabwe miners to Persian, Indian, and Chinese ships.',
    'In West Africa after 1464, the Songhai Empire outgrew Mali. <short pause> Sonni Ali took Timbuktu in 1468 and Djenné in 1475 with a river canoe navy. From 1493, Askia Muhammad set fair weights and carried 300,000 gold coins to Cairo.',
    'In the rainforest Kingdom of Benin, royal guilds mastered lost-wax brasswork under Oba Ewuare. <short pause> Casters shaped thin-walled shrine heads decades before heavy European metal arrived. That workmanship proves deep local skill.',
    'When Portuguese ships reached Benin’s port of Gwato around 1485, they traded on equal terms, not as rulers. <short pause> Historian Toby Green shows Benin set port rules with cowries and copper. Oba Ozolua even sent an envoy to Lisbon.',
    'Venetian mapmakers knew Europe did not sit at the world’s rich heart. <short pause> Between 1450 and 1459, monk Fra Mauro drew a vast South-up world map. It moved Jerusalem off-centre and traced sea routes round Africa toward Asian spice ports.',
    'Historians Catherine Holmes and Naomi Standen show the medieval world had many centres, not one. <short pause> Avoiding Eurocentrism and Orientalism keeps distant kingdoms in clear focus. Sea power tilted toward Europe only after 1492 and 1498.',
    'Trace six hundred years from Baghdad and Sicily, through Outremer and Timbuktu, to Great Zimbabwe. <short pause> Before 1500, global gravity centred on Asia, the Islamic Mediterranean, and Africa. Four continents traded through overlapping webs.',
    'In 1485, Western Europe still bargained as an outsider along African shores. <short pause> Remembering that equal, connected world prepares you for Year 8, when Atlantic empires and slavery changed everything.',
  ],
};

function applyMedievalPhonetics(raw) {
  let t = String(raw || '');

  // Pre-expand clean date spans & approximations so British voices speak smoothly
  t = t
    .replace(/\bYear\s+8\b/g, 'Year Eight')
    .replace(/\bc\.\s*(\d+)/gi, 'around $1')
    .replace(/\b1095[–-]1099\b/g, '1095 to 1099')
    .replace(/\b1095[–-]99\b/g, '1095 to 99')
    .replace(/\b1287[–-]88\b/g, '1287 to 88')
    .replace(/\b1450[–-]59\b/g, '1450 to 59')
    .replace(/\b1485[–-]86\b/g, '1485 to 86');

  const pairs = [
    // Roman numerals & royal titles
    [/\bAlexios\s+I(['’]s)?\b/g, (_, s) => `A-lex-ee-os the First${s || ''}`],
    [/\bRoger\s+II(['’]s)?\b/g, (_, s) => `Roger the Second${s || ''}`],
    [/\bUrban\s+II(['’]s)?\b/g, (_, s) => `Urban the Second${s || ''}`],
    [/\bEdward\s+I(['’]s)?\b/g, (_, s) => `Edward the First${s || ''}`],
    [/\bHenry\s+IV(['’]s)?\b/g, (_, s) => `Henry the Fourth${s || ''}`],
    [/\bRichard\s+I(['’]s)?\b/g, (_, s) => `Richard the First${s || ''}`],
    [/\bLouis\s+IX(['’]s)?\b/g, (_, s) => `Louis the Ninth${s || ''}`],

    // Currency & large figures spoken naturally
    [/\$400\s+billion(?=\s+fortune)/gi, 'four hundred billion dollar'],
    [/\$400\s+billion\b/gi, 'four hundred billion dollars'],
    [/\$400-billion\b/gi, 'four hundred billion dollar'],
    [/\b300,000\b/g, 'three hundred thousand'],
    [/\b70,000\b/g, 'seventy thousand'],
    [/\b2,700\b/g, 'two thousand seven hundred'],

    // Islamic, Eurasian, Crusader & African historical names and terms
    [/\bPaul\s+M\.\s+Cobb\b/g, 'Paul M Cobb'],
    [/\bCórdoba(['’]s)?/g, (_, s) => `Kor-doh-bah${s || ''}`],
    [/\bAl-Andalus\b/g, 'Al An-da-loos'],
    [/\bAbbasid\b/g, 'Ab-bah-sid'],
    [/\bFatimids\b/g, 'Fah-ti-mids'],
    [/\bFatimid\b/g, 'Fah-ti-mid'],
    [/\bUmayyad\b/g, 'Oo-my-yad'],
    [/\bBuyid\b/g, 'Boo-yid'],
    [/\bFustat\b/g, 'Foos-taht'],
    [/\bAl-Azhar\b/g, 'Al Az-har'],
    [/\bMuslim ibn al-Dahhan\b/g, 'Moos-lim ib-un al Dah-hahn'],
    [/\bLubna\b/g, 'Loob-nah'],
    [/\btiraz\b/gi, 'tee-rahz'],
    [/\bQur’an\b/g, 'Koor-ahn'],
    [/\bAl-Biruni(['’]s)?\b/gi, (_, s) => `Al Bee-roo-nee${s || ''}`],
    [/\bGenizah\b/g, 'Ge-nee-zah'],
    [/\bNahray ibn Nissim\b/g, 'Nah-ray ib-un Nis-seem'],
    [/\bdhows\b/g, 'dows'],
    [/\bdhow\b/g, 'dow'],
    [/\bal-Idrisi(['’]s)?\b/gi, (_, s) => `Al Ee-dree-see${s || ''}`],
    [/\bZhao Rugua\b/g, 'Jow Roo-gwah'],
    [/\bHulagu Khan(['’]s)?\b/g, (_, s) => `Hoo-lah-goo Kahn${s || ''}`],
    [/\bPax Mongolica\b/g, 'Paks Mon-gol-i-kah'],
    [/\bpaiza\b/g, 'py-zah'],
    [/\bceladon\b/g, 'sel-a-don'],
    [/\bRabban Bar Sauma\b/g, 'Rah-bahn Bar Sow-mah'],
    [/\ban\s+Uyghur\b/gi, 'a Wee-gur'],
    [/\bUyghur\b/g, 'Wee-gur'],
    [/\bDioscorides\b/g, 'Dy-os-kor-i-deez'],
    [/\bAlexios\b/g, 'A-lex-ee-os'],
    [/\bSeljuk\b/g, 'Sel-jook'],
    [/\bClermont\b/g, 'Clair-mohn'],
    [/\bEmicho\b/g, 'Em-ee-ko'],
    [/\bMainz\b/g, 'Myntz'],
    [/\bKalonymos ben Meshullam\b/g, 'Ka-lon-ee-mos ben Me-shoo-lam'],
    [/\bAnna Komnene\b/g, 'Anna Kom-nay-nay'],
    [/\bBohemond\b/g, 'Bo-he-mond'],
    [/\bIbn al-Athir\b/g, 'Ib-un al A-theer'],
    [/\bAscalon(['’]s)?\b/g, (_, s) => `As-ka-lon${s || ''}`],
    [/\bAli ibn Tahir al-Sulami\b/g, 'Ah-lee ib-un Tah-heer Al Soo-lah-mee'],
    [/\bal-Sulami\b/g, 'Al Soo-lah-mee'],
    [/\bOutremer(['’]s)?\b/g, (_, s) => `Oo-tre-mair${s || ''}`],
    [/\bKrak des Chevaliers\b/g, 'Krak day She-val-yay'],
    [/\bMelisende\b/g, 'Mel-i-send'],
    [/\bUsama ibn Munqidh\b/g, 'Oo-sah-mah ib-un Moon-kid'],
    [/\bIbn Jubayr\b/g, 'Ib-un Joo-bayr'],
    [/\bHattin\b/g, 'Hat-teen'],
    [/\bhudna\b/g, 'hood-nah'],
    [/\bBaha al-Din\b/g, 'Ba-hah al Deen'],
    [/\bShajar al-Durr\b/g, 'Sha-jar al Door'],
    [/\bMamluks\b/g, 'Mam-looks'],
    [/\bMamluk\b/g, 'Mam-look'],
    [/\bLuttrell\b/g, 'Lut-rel'],
    [/\bRunciman\b/g, 'Run-si-man'],
    [/\bCresques\b/g, 'Kres-kes'],
    [/\bMansa Musa(['’]s)?\b/g, (_, s) => `Mahn-sah Moo-sah${s || ''}`],
    [/\bMusa\b/g, 'Moo-sah'],
    [/\bSundiata Keita\b/g, 'Soon-jah-tah Kay-tah'],
    [/\bMande\b/g, 'Mahn-day'],
    [/\bjeli\b/g, 'jel-ee'],
    [/\bgriots\b/g, 'gree-ohs'],
    [/\bgriot\b/g, 'gree-oh'],
    [/\bTaghaza\b/g, 'Ta-gah-zah'],
    [/\bTakedda\b/g, 'Ta-ked-ah'],
    [/\bIbn Battuta\b/g, 'Ib-un Ba-too-tah'],
    [/\bal-Umari\b/g, 'Al Oo-ma-ree'],
    [/\bAbu Ishaq al-Saheli\b/g, 'A-boo Ees-hahk al Sah-hel-ee'],
    [/\bal-Saheli\b/g, 'al Sah-hel-ee'],
    [/\bbanco\b/g, 'bahn-ko'],
    [/\bDjenné/g, 'Jen-nay'],
    [/\bMasvingo\b/g, 'Mas-ving-go'],
    [/\bShadreck Chirikure\b/g, 'Shad-rek Chee-ree-koo-ray'],
    [/\bKilwa Kisiwani\b/g, 'Keel-wah Kee-see-wah-nee'],
    [/\bal-Hasan ibn Sulaiman\b/g, 'Al Ha-san ib-un Soo-lay-mahn'],
    [/\bSonni Ali\b/g, 'Son-nee Ah-lee'],
    [/\bAskia Muhammad\b/g, 'As-kee-ah Moo-ham-mad'],
    [/\bOba Ewuare\b/g, 'Oh-bah Eh-wah-ray'],
    [/\bOba Ozolua\b/g, 'Oh-bah Oh-zoh-loo-ah'],
    [/\bGwato\b/g, 'Gwah-toh'],
    [/\bFra Mauro\b/g, 'Frah Mow-ro'],
    [/\bEurocentrism\b/g, 'Yoor-oh-sen-triz-um'],
    [/\bOrientalism\b/g, 'Or-ee-en-tal-iz-um'],
  ];

  for (const [re, rep] of pairs) {
    t = t.replace(re, rep);
  }
  return t;
}

function countSyllables(word) {
  const w = String(word || '').toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return 0;
  if (w.length <= 3) return 1;
  const cleaned = w
    .replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '')
    .replace(/^y/, '');
  const m = cleaned.match(/[aeiouy]{1,2}/g);
  return Math.max(1, m ? m.length : 1);
}

function measureReadability(text) {
  const clean = String(text || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[—–]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const sentenceWords = (s) => (s.match(/[A-Za-z0-9][A-Za-z0-9'’-]*/g) || []);
  const sents = clean
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => sentenceWords(s).length >= 2);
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
    readingAge: Number((fkGrade + 5).toFixed(1)),
  };
}

function main() {
  const spec = JSON.parse(fs.readFileSync(SPEC_PATH, 'utf8'));
  if (!Array.isArray(spec.lessons) || spec.lessons.length !== 6) {
    throw new Error(`Expected 6 lessons in medieval_world_connected.json, found ${spec.lessons?.length}`);
  }

  const badBeats = [];
  const deicticRe =
    /\b(zoom|move\s+in|move\s+close|look\s+closely|look\s+at|look\s+up|look\s+beyond|look\s+right|look\s+back|pull\s+back|step\s+back|inspect|notice\s+what|notice\s+the|notice\s+how|shown\s+here|seen\s+here|captured\s+right\s+here|standing\s+here|here\s+on\s+the|this\s+photo|this\s+poster|this\s+postcard|this\s+placard|this\s+decree|this\s+card|this\s+brass|this\s+map|this\s+folio|this\s+painting|this\s+famous|this\s+expressive|those\s+shelves|those\s+fitted)\b/i;

  spec.lessons.forEach((lesson, lIdx) => {
    const lid = lesson.lessonId;
    const rewritten = BEATS_BY_LESSON[lid];
    if (!rewritten || rewritten.length !== lesson.beats.length) {
      throw new Error(`Beat mismatch for ${lid}: got ${rewritten?.length}, expected ${lesson.beats.length}`);
    }

    if (COVER_FIXES[lid] && lesson.cover) {
      lesson.cover = { ...lesson.cover, ...COVER_FIXES[lid] };
    }
    if (GRAPHIC_FIXES[lid] && Array.isArray(lesson.graphics)) {
      for (const [gIdxStr, patch] of Object.entries(GRAPHIC_FIXES[lid])) {
        const gIdx = Number(gIdxStr);
        if (lesson.graphics[gIdx]) {
          lesson.graphics[gIdx] = { ...lesson.graphics[gIdx], ...patch };
        }
      }
    }

    // Cast A (rev_female_modern_gb + rev_male_northern_gb): Part 1 (lIdx 0..2)
    // Cast B (rev_female_scottish_gb + rev_male_modern_gb): Part 2 (lIdx 3..5)
    const useCastA = lIdx < 3;
    const femaleKey = useCastA ? 'rev_female_modern_gb' : 'rev_female_scottish_gb';
    const maleKey = useCastA ? 'rev_male_northern_gb' : 'rev_male_modern_gb';

    const vFixes = BEAT_VISUAL_FIXES[lid] || {};

    lesson.beats = lesson.beats.map((b, bIdx) => {
      const isFemale = bIdx === 0 || bIdx % 2 === 1;
      const voiceKey = isFemale ? femaleKey : maleKey;
      const speaker = isFemale ? 'Presenter A' : 'Presenter B';
      const style = HISTORYSTEP_REVISION_VOICES[voiceKey].style;
      const text = rewritten[bIdx];
      const ttsText = expandBritishDatesForSpeech(applyMedievalPhonetics(text));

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

      const fx = vFixes[bIdx];
      if (fx) {
        if (fx.dropMid) {
          delete nextBeat.midImage;
          delete nextBeat.midSourceTag;
          delete nextBeat.midSourceMeta;
          delete nextBeat.midCaption;
        }
        if (fx.image !== undefined) nextBeat.image = fx.image;
        if (fx.caption !== undefined) nextBeat.caption = fx.caption;
        if (fx.sourceTag !== undefined) nextBeat.sourceTag = fx.sourceTag;
        if (fx.sourceMeta !== undefined) nextBeat.sourceMeta = fx.sourceMeta;
        if (fx.scale !== undefined) nextBeat.scale = fx.scale;
        if (fx.originX !== undefined) nextBeat.originX = fx.originX;
        if (fx.originY !== undefined) nextBeat.originY = fx.originY;
      }

      return nextBeat;
    });
  });

  if (badBeats.length) {
    throw new Error(`Deictic/label violations:\n  - ${badBeats.join('\n  - ')}`);
  }

  const allText = spec.lessons.flatMap((l) => l.beats.map((b) => b.text)).join(' ');
  const stats = measureReadability(allText);
  console.log('📊 Medieval World Connected (6-Lesson KS3) Cinema Readability Stats:', stats);
  spec.lessons.forEach((l) => {
    const ls = measureReadability(l.beats.map((b) => b.text).join(' '));
    console.log(
      `  ${l.lessonId.padEnd(32)} | avgW/s: ${String(ls.avgWps).padEnd(4)} | maxSent: ${String(ls.maxSentWords).padEnd(2)} | RA: ${ls.readingAge}`,
    );
    if (ls.maxSentWords > 22) {
      badBeats.push(`${l.lessonId}: maxSentWords=${ls.maxSentWords} (>22 KS3 target)`);
    }
  });

  if (badBeats.length) {
    throw new Error(`Sentence length violations:\n  - ${badBeats.join('\n  - ')}`);
  }
  if (stats.avgWps > 13.5 || stats.maxSentWords > 22 || stats.readingAge > 13.5) {
    throw new Error(
      `KS3 Readability target failed: avgWps=${stats.avgWps} (<=13.5), maxSent=${stats.maxSentWords} (<=22), RA=${stats.readingAge} (<=13.5)`,
    );
  }

  fs.writeFileSync(SPEC_PATH, JSON.stringify(spec, null, 2) + '\n', 'utf8');
  console.log('\n✅ Saved updated 60-beat Medieval World Connected Cinema JSON (Cast A Part 1 l01-l03 & Cast B Part 2 l04-l06).');
}

main();
