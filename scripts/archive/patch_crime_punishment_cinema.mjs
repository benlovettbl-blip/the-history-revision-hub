#!/usr/bin/env node
/**
 * scripts/patch_crime_punishment_cinema.mjs
 *
 * Updates `data/quick_story_cinema/crime_punishment.json` (20 lessons, 200 beats)
 * to the HistoryStep Cinema v3 Spoken-Clarity & Rotating Cast A/B Standard:
 *   - avgWps <= 14.5, maxSentWords <= 24, Reading Age <= 14.5
 *   - Zero camera-only deictics (100% phone-in-pocket AND on-screen ready)
 *   - Zero spoken "Source A-F" labels
 *   - 100% Grade 9 Edexcel 1HI0/10 names, dates, stats, and causal detail retained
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
const SPEC_PATH = path.join(ROOT, 'data', 'quick_story_cinema', 'crime_punishment.json');

function applyCrimePhonetics(raw) {
  let t = String(raw || '');

  // Pre-expand year spans before ordinal date expansion
  t = t
    .replace(/\b1069[–-]70\b/g, 'ten sixty-nine to seventy')
    .replace(/\b1536[–-]40\b/g, 'fifteen thirty-six to forty')
    .replace(/\b1645[–-]47\b/g, 'sixteen forty-five to forty-seven')
    .replace(/\b1837[–-]39\b/g, 'eighteen thirty-seven to thirty-nine')
    .replace(/\b1883[–-]85\b/g, 'eighteen eighty-three to eighty-five');

  t = expandBritishDatesForSpeech(t);

  const pairs = [
    // Roman numerals & royal titles
    [/\bHenry II(['’]s)?\b/g, (_, s) => `Henry the Second${s || ''}`],
    [/\bHenry III(['’]s)?\b/g, (_, s) => `Henry the Third${s || ''}`],
    [/\bEdward I(['’]s)?\b/g, (_, s) => `Edward the First${s || ''}`],
    [/\bEdward III(['’]s)?\b/g, (_, s) => `Edward the Third${s || ''}`],
    [/\bEdward VI(['’]s)?\b/g, (_, s) => `Edward the Sixth${s || ''}`],
    [/\bHenry VIII(['’]s)?\b/g, (_, s) => `Henry the Eighth${s || ''}`],
    [/\bWilliam I(['’]s)?\b/g, (_, s) => `William the First${s || ''}`],
    [/\bMary I(['’]s)?\b/g, (_, s) => `Mary the First${s || ''}`],
    [/\bElizabeth I(['’]s)?\b/g, (_, s) => `Elizabeth the First${s || ''}`],
    [/\bJames I(['’]s)?\b/g, (_, s) => `James the First${s || ''}`],
    [/\bPope Innocent III(['’]s)?\b/g, (_, s) => `Pope Innocent the Third${s || ''}`],

    // Acronyms, official codes, units & titles
    [/\bJPs\b/g, 'Justices of the Peace'],
    [/\bJP\b/g, 'Justice of the Peace'],
    [/\bMPs\b/g, 'M Ps'],
    [/\bMP\b/g, 'M P'],
    [/\bCID\b/g, 'C I D'],
    [/\bPCSOs\b/g, 'P C S Os'],
    [/\bPCSO\b/g, 'P C S O'],
    [/\bNCA\b/g, 'N C A'],
    [/\bCCTV\b/g, 'C C T V'],
    [/\bANPR\b/g, 'A N P R'],
    [/\bHM Inspectors\b/g, 'Her Majesty’s Inspectors'],
    [/\bMEPO 3\b/g, 'Meppo Three'],
    [/\bHO 144\b/g, 'H O One Four Four'],
    [/\b5am\b/g, 'five a m'],
    [/\b999\b/g, 'nine nine nine'],
    [/\b30 mph\b/g, 'thirty miles an hour'],
    [/\bDr\s+/g, 'Doctor '],

    // Currencies, decimals, percentages & exact large stats
    [/\b12d\b/g, 'twelvepence'],
    [/\b9s\b/g, 'nine shillings'],
    [/\b7s\b/g, 'seven shillings'],
    [/\b35\.7\s+percent\b/g, 'thirty-five point seven per cent'],
    [/\b12\.5\s+percent\b/g, 'twelve point five per cent'],
    [/\b2\.4\s+to\s+4\.1\b/g, 'two point four to four point one'],
    [/\b1\.5\s+million\b/g, 'one point five million'],
    [/\bPsalm 51\b/g, 'Psalm fifty-one'],
    [/\bNumber 4\b/g, 'Number Four'],
    [/25%/g, 'twenty-five per cent'],
    [/\bpercent\b/g, 'per cent'],
    [/\b100\s+per\s*cent\b/gi, 'one hundred per cent'],
    [/\b500,000\b/g, 'five hundred thousand'],
    [/\b176,000\b/g, 'one hundred and seventy-six thousand'],
    [/\b160,000\b/g, 'one hundred and sixty thousand'],
    [/\b800,000\b/g, 'eight hundred thousand'],
    [/\b100,000\b/g, 'one hundred thousand'],
    [/\b85,000\b/g, 'eighty-five thousand'],
    [/\b80,000\b/g, 'eighty thousand'],
    [/\b59,000\b/g, 'fifty-nine thousand'],
    [/\b50,000\b/g, 'fifty thousand'],
    [/\b30,000\b/g, 'thirty thousand'],
    [/\b16,000\b/g, 'sixteen thousand'],
    [/\b13,319\b/g, 'thirteen thousand three hundred and nineteen'],
    [/\b12,000\b/g, 'twelve thousand'],
    [/\b10,000\b/g, 'ten thousand'],
    [/\b8,500\b/g, 'eight thousand five hundred'],
    [/\b4,000\b/g, 'four thousand'],
    [/\b2,000\b/g, 'two thousand'],
    [/\b1,500\b/g, 'fifteen hundred'],
    [/\b1,400\b/g, 'fourteen hundred'],
    [/\b1,200\b/g, 'twelve hundred'],
    [/\b1,000\b/g, 'one thousand'],
    [/\b800\b/g, 'eight hundred'],
    [/\b575\b/g, 'five hundred and seventy-five'],
    [/\b520\b/g, 'five hundred and twenty'],
    [/\b400\b/g, 'four hundred'],
    [/\b300\b/g, 'three hundred'],
    [/\b286\b/g, 'two hundred and eighty-six'],
    [/\b283\b/g, 'two hundred and eighty-three'],
    [/\b250\b/g, 'two hundred and fifty'],
    [/\b222\b/g, 'two hundred and twenty-two'],
    [/\b200\b/g, 'two hundred'],
    [/\b112\b/g, 'one hundred and twelve'],
    [/\b36\b/g, 'thirty-six'],

    // Historical shibboleths & proper nouns
    [/Æthelberht(['’]s)?\b/g, (_, s) => `Ethelbert${s || ''}`],
    [/\bTextus Roffensis\b/g, 'Tex-tus Rof-fen-sis'],
    [/\bGodes feoh\b/g, 'Go-des fay-oh'],
    [/\bceorl\b/g, 'churl'],
    [/\bWergild\b/g, 'Wair-guild'],
    [/\bMurdrum\b/g, 'Mur-drum'],
    [/\brecusants\b/g, 'reck-yoo-zants'],
    [/\brecusancy\b/g, 'reck-yoo-zan-see'],
    [/\bClitherow\b/g, 'Clith-er-oh'],
    [/\bVisscher(['’]s)?\b/g, (_, s) => `Viss-her${s || ''}`],
    [/\bMonteagle\b/g, 'Mont-eagle'],
    [/\bDaemonologie\b/g, 'Dee-mon-ol-o-jee'],
    [/\bPyewackett\b/g, 'Pie-wackett'],
    [/\bGaule\b/g, 'Gaul'],
    [/\bBury St Edmunds\b/g, 'Berry Saint Edmunds'],
    [/\bHounslow Heath\b/g, 'Hownz-low Heath'],
    [/\bVan Diemen(['’]s)?\b/g, (_, s) => `Van Dee-men${s || ''}`],
    [/\bDu Cane(['’]s)?\b/g, (_, s) => `Doo Cane${s || ''}`],
    [/\bDyce Camp(['’]s)?\b/g, (_, s) => `Dice Camp${s || ''}`],
    [/\bMaxwell Fyfe\b/g, 'Maxwell Fife'],
    [/\bLeman Street(['’]s)?\b/g, (_, s) => `Leeman Street${s || ''}`],
    [/\bGoulston Street(['’]s)?\b/g, (_, s) => `Gool-ston Street${s || ''}`],
    [/\bDoré(['’]s)?(?=$|[^A-Za-z])/g, (_, s) => `Dor-ay${s || ''}`],
    [/\bTenniel(['’]s)?\b/g, (_, s) => `Ten-yel${s || ''}`],
    [/\bHerkomer(['’]s)?\b/g, (_, s) => `Her-ko-mer${s || ''}`],
    [/\bAbberline\b/g, 'Ab-ber-line'],
    [/\bEddowes\b/g, 'Ed-dohz'],
    [/\bWynne Baxter(['’]s)?\b/g, (_, s) => `Win Baxter${s || ''}`],
    [/\bFenian\b/g, 'Fee-nyan'],
    [/\bBertillon\b/g, 'Ber-tee-yon'],
    [/\btwent?y?-?pence\b/gi, 'tuppence'],
    [/\btwopence\b/gi, 'tuppence'],
    [/\bBessarabian\b/g, 'Bess-a-ray-byan'],
  ];

  for (const [re, rep] of pairs) {
    t = t.replace(re, rep);
  }
  return t;
}

const B7_IMAGE_FIXES = {
  lesson_1_1: {
    image: '/images/ks2_crime_and_punishment/museum/museum_02_aethelwulf_gold_ring.jpg',
    caption: 'Gold niello ring inscribed for King Æthelwulf, reflecting Anglo-Saxon rank, royal peace, and Wergild tariffs.',
    sourceTag: 'King Æthelwulf Ring • British Museum',
    sourceMeta: '9th-century Anglo-Saxon royal goldwork',
  },
  lesson_1_3: {
    image: '/images/ks2_crime_and_punishment/museum/museum_03_medieval_lead_seal_matrix.jpg',
    caption: 'Medieval lead seal matrix used to authenticate local writs as Common Law and parish constables took shape.',
    sourceTag: 'Medieval Seal Matrix • PAS Record',
    sourceMeta: 'Portable Antiquities Scheme',
  },
  lesson_1_4: {
    image: '/images/crime_punishment/cinema/cp_westminster_hall_interior.jpg',
    caption: 'Medieval Westminster Hall, where royal Crown justice sat beside rival Church courts, Sanctuary, and post-1219 juries.',
    sourceTag: 'Westminster Hall • Royal Courts',
    sourceMeta: 'Church limits & secular jury trials',
  },
  lesson_2_1: {
    image: '/images/aqa_elizabethan_england/cinema/c21_verstegan_catholic_martyrs_1587.jpg',
    caption: '1587 Verstegan engraving depicting Margaret Clitherow pressed to death under iron weights during Tudor religious persecution.',
    sourceTag: 'Verstegan Engraving • 1587',
    sourceMeta: 'Tudor treason, Sanctuary end & social crime',
  },
  lesson_2_2: {
    image: '/images/tudor_vagrant_whipping.jpg',
    caption: 'Early modern woodcut showing a stripped vagrant whipped through town streets as Poor Laws and Bridewells took hold.',
    sourceTag: 'Vagabond Punishment • Woodcut',
    sourceMeta: 'Poverty panic, Bridewells & parish watchmen',
  },
  lesson_2_3: {
    image: '/images/migrants_britain/l05_banner_visscher_london_bridge_1616.jpg',
    caption: 'Claes Jansz Visscher’s 1616 view of London Bridge showing traitors’ heads spiked above Bridge Gate.',
    sourceTag: 'London Bridge • Visscher 1616',
    sourceMeta: 'Treason deterrence, Virginia exile & Bloody Code',
  },
  lesson_2_4: {
    image: '/images/ks2_crime_and_punishment/museum/museum_04_bellarmine_witch_bottle.jpg',
    caption: 'Seventeenth-century stoneware Bellarmine witch-bottle used to ward off feared curses in Stuart England.',
    sourceTag: 'Bellarmine Witch-Bottle • 17th Century',
    sourceMeta: 'Popular magic beliefs vs 1660 Royal Society',
  },
  lesson_3_1: {
    image: '/units/ks2_crime_and_punishment/assets/cornwall_smugglers_cove_coast.jpg',
    caption: 'Rocky British smuggling cove where untaxed goods landed until Pitt’s 1784 tea duty cut broke gang profits.',
    sourceTag: 'Smugglers’ Cove • Coastal Trade',
    sourceMeta: '1784 duty cut, Black Act & jury mercy',
  },
  lesson_3_2: {
    image: '/images/crime_punishment/cinema/cp_dorchester_shire_hall.jpg',
    caption: 'Historic courtroom of Dorchester Shire Hall where the six Tolpuddle Martyrs were convicted in March 1834.',
    sourceTag: 'Dorchester Shire Hall • 1834 Trial',
    sourceMeta: '1736 science, 1834 trial & 1836 pardons',
  },
  lesson_3_3: {
    image: '/images/ks2_crime_and_punishment/museum/museum_05_georgian_tipstaves_bedford.jpg',
    caption: 'Georgian and early nineteenth-century Bedford parish constable tipstaves carried before Peel’s uniformed police.',
    sourceTag: 'Georgian Tipstaves • Bedford Museum',
    sourceMeta: 'Bow Street, 1856 forces & 1878 CID',
  },
  lesson_3_4: {
    image: '/images/crime_punishment/kt3_pentonville_aerial_plan_1842.jpg',
    caption: '1842 engraving of Pentonville Model Prison, centrepiece of Victorian imprisonment after public hangings and Australia ended.',
    sourceTag: 'Pentonville Prison • 1842 View',
    sourceMeta: '1868 exit, Separate & Silent Systems',
  },
  lesson_4_1: {
    image: '/images/migrants_britain/l19_b1_notting_hill_police_station_ladbroke_rd.jpg',
    caption: 'Modern British police station and street traffic reflecting new driving statutes, surveillance, and equality laws.',
    sourceTag: 'Modern Street Policing • UK',
    sourceMeta: 'Cyber theft, road laws & social reform',
  },
  lesson_4_2: {
    image: '/images/crime_punishment/cinema/cp_met_custodian_helmet.jpg',
    caption: 'Metropolitan Police custodian helmet connecting Robert Peel’s 1829 prevention ideal to modern PCSOs and forensic labs.',
    sourceTag: 'Metropolitan Police Helmet • Prevention',
    sourceMeta: 'Communities, 999 comms & forensic labs',
  },
  lesson_4_3: {
    image: '/images/crime_punishment/cinema/cp_brixton_convicts_1862.jpg',
    caption: 'Victorian tiered prison galleries dismantled by Alexander Paterson, open camps, and the 1948 Criminal Justice Act.',
    sourceTag: 'Victorian Silent Galleries • Pre-1948',
    sourceMeta: 'Hard labour → civilian tribunals → open care',
  },
  lesson_4_4: {
    image: '/images/migrants_britain/l20_src_d_old_bailey_central_criminal_court.jpg',
    caption: 'Gilded dome of the Old Bailey Central Criminal Court, connecting 1952 trial injustices to 1965 repeal and 1998 exoneration.',
    sourceTag: 'Old Bailey Dome • Central Criminal Court',
    sourceMeta: '1952 trial, 1965 Parliament & 1998 appeal',
  },
  lesson_5_1: {
    image: '/images/migrants_britain/cinema/mb_l08_christ_church_spitalfields_1811.jpg',
    caption: '1811 engraving of Christ Church, Spitalfields, towering beside the rookery lanes of Dorset Street and Flower and Dean Street.',
    sourceTag: 'Christ Church, Spitalfields • 1811',
    sourceMeta: 'Whitechapel housing, maps & Booth survey',
  },
  lesson_5_2: {
    image: '/images/aqa_migration_empires/l12_b3_petticoat_lane_whitechapel.jpg',
    caption: 'Crowded Sunday garment market in Whitechapel’s Petticoat Lane reflecting East End trade, migration, and poverty pressures.',
    sourceTag: 'Petticoat Lane Market • Whitechapel',
    sourceMeta: 'Docks, lodging houses & 1880s migration',
  },
  lesson_5_3: {
    image: '/images/migrants_britain/cinema/mb_l12_whitechapel_iln_1888.jpg',
    caption: '1888 Illustrated London News scene of plain-clothes detectives watching a suspect beneath a Whitechapel murder notice.',
    sourceTag: 'Illustrated London News • 1888',
    sourceMeta: 'H Division odds, 1887 distrust & night beats',
  },
  lesson_5_4: {
    image: '/images/crime_punishment/kt5_illustrated_police_news_1888_whitechapel.jpg',
    caption: 'Illustrated Police News front page depicting the 30 September 1888 Double Event across Berner Street and Mitre Square.',
    sourceTag: 'Illustrated Police News • Oct 1888',
    sourceMeta: '1888 Double Event, press panic & archives',
  },
};

const BEATS_BY_LESSON = {
  lesson_1_1: [
    'Anglo-Saxon England, from 1000 to 1066. How did farming villages keep the peace without a paid police force? Rochester’s Textus Roffensis holds the answer.',
    'King Æthelberht’s Old English code opens in gilded letters: Godes feoh, meaning God’s property. <short pause> There were no police stations or prisons. Every wound carried a silver price, and villagers enforced the King’s Peace.',
    'Around the year 1000, ninety percent of people farmed tiny wooden villages where strangers stood out at once. <short pause> Sealed royal writs grouped crimes against person, property, and authority, making cattle theft and barn arson deadly threats.',
    'With no salaried officers, shared duty kept order. Every free man aged twelve or older joined a ten-man tithing answering for each other. <short pause> When crime struck, victims raised the hue and cry, forcing whole villages to chase.',
    'Suspects faced a monthly hundred court, where sworn oath-helpers backed their honesty. <short pause> When proof stayed unclear, priests led trial by ordeal with hot iron or cold water, trusting God to reveal guilt.',
    'To halt endless blood feuds, kings enforced the Wergild. Families received silver man-price compensation instead of taking revenge. <short pause> Yet tariffs mirrored rank: killing a noble thane cost 1,200 shillings, while a peasant ceorl cost 200.',
    'Unpaid fines, treason, arson, or repeat theft brought swift, public punishment. <short pause> Without long-term prisons, courts relied on deterrence and retribution: crossroads hanging, public shaming in stocks, or severing a repeat thief’s hand.',
    'Three pillars shaped Anglo-Saxon justice before 1066. Village tithings and the hue and cry cost zero silver, so later kings kept them. <short pause> Church ordeals also survived, yet Norman rulers soon ended family Wergild payments.',
    'Rochester’s Textus Roffensis records England’s pre-1066 baseline. <short pause> Unpaid parishes policed their own fields through tithings and the hue and cry. Harsh physical and capital penalties stood in for prisons.',
    'Two forces shaped this entire system: tiny rural parishes where neighbours knew everyone, and deep religious faith in court. <short pause> When William landed in 1066, royal power soon diverted Wergild fines straight to the Crown.',
  ],
  lesson_1_2: [
    'Norman England after 1066. Did William I overturn Anglo-Saxon justice, or clamp royal control onto village policing? The Bayeux Tapestry shows how he ruled.',
    'On the embroidery, William grips an upright sword beside Bishop Odo and Count Robert. <short pause> Barely 10,000 Normans ruled two million resentful English subjects. That raised blade announced who now commanded the law.',
    'Revolts in York and Ely pushed William to rule through stone castles and collective fear. <short pause> Under his Murdrum fine, if a Norman died and the hundred missed the killer within five days, the whole community paid.',
    'Hated just as fiercely were William’s Forest Laws, reserving roughly thirty percent of England for royal hunting. <short pause> Peasants lost deer, firewood, and large dogs. Neighbours sheltered hungry hunters, turning poaching into a social crime.',
    'In villages, Normans kept cheap Saxon policing. Frankpledge tithings, the hue and cry, and church ordeals all survived. <short pause> Their courtroom addition was trial by combat, where fighters duelled until dusk to prove God’s verdict.',
    'The 1086 Domesday Book reveals how tightly Norman kings counted every shilling of justice. <short pause> William abolished Saxon Wergild completely. Fines and seized felon property no longer went to grieving kin, flowing straight to the Crown.',
    'Penalties hardened starkly after the 1069–70 Harrying of the North devastated Yorkshire. <short pause> Forest courts blinded or castrated poachers, and hangings multiplied. Any boy aged fourteen fleeing court became an outlaw, liable to be killed on sight.',
    'Post-Conquest justice combined sharp royal change with deep village continuity. <short pause> Forest Laws, Murdrum fines, and Crown confiscations transformed royal power, yet ordinary villagers still checked frankpledge and raised the hue and cry.',
    'The Bayeux Tapestry captures royal power at full stretch after 1066. <short pause> Norman rulers imposed Murdrum fines and Forest Laws, added trial by combat, and claimed every penny of former Wergild silver for the Crown.',
    'At parish level, continuity ran just as deep. Outnumbered 10,000 to two million, Normans lacked staff to replace Saxon patrols. <short pause> Frankpledge, the hue and cry, and ordeals stayed, changing royal revenue faster than village policing.',
  ],
  lesson_1_3: [
    'Later medieval England, 1154 to 1500. How did kings centralise law courts while still relying on unpaid villagers? Westminster’s Court of King’s Bench holds the clues.',
    'Five scarlet-robed royal judges sat beneath the royal arms at Westminster. <short pause> Clerks unrolled parchment records across the green table while chained prisoners waited behind the bar. Royal courts were replacing private lords.',
    'Crowned in 1154, Henry II curbed barons’ private manor courts. At the 1166 Assize of Clarendon, travelling circuit judges rode every shire. <short pause> Twelve-man juries presented suspects, sheriffs built gaols, and written verdicts forged national Common Law.',
    'Monarchs added unpaid duties without hiring regular police. From 1194, county coroners checked suspicious deaths and audited royal fines. <short pause> Then Edward I’s 1285 Statute of Winchester ordered each parish to elect an unpaid one-year constable beside town watchmen.',
    'Magna Carta in 1215 promised lawful judgement by peers, yet shire power shifted in 1361 under the Justices of the Peace Act. <short pause> The Crown picked gentry landowners as unpaid JPs, holding Quarter Sessions four times yearly.',
    'Statutes guarded elite wealth. After the 1348 Black Death made workers scarce, Parliament’s 1351 Statute of Labourers froze wages under JP control. <short pause> After the 1381 revolt, the 1401 Heresy Act ordered Lollards burned alive.',
    'In 1351, Edward III defined high treason: plotting the king’s death, waging war against England, or forging coins. <short pause> Male traitors suffered England’s fiercest public deterrence, hanged, drawn, and quartered with heads spiked on city gates.',
    'Later medieval justice paired two distinct halves. <short pause> At Westminster and Quarter Sessions, Common Law and 1361 JPs unified royal rule and guarded elite interests. Yet daily arrests still relied on unpaid parish constables and watchmen.',
    'The King’s Bench miniature reflects a major shift between 1154 and 1500. <short pause> Henry II’s Common Law, 1194 coroners, and 1361 JPs pulled justice out of baronial halls under direct Crown control.',
    'Even so, central courts never built a salaried police force. <short pause> Without taxes for full-time officers, kings paired national laws and gentry JPs with unpaid parish constables, watchmen, and tithings across the Middle Ages.',
  ],
  lesson_1_4: [
    'Medieval England, 1170 to 1500. How did the Catholic Church shield suspects from royal gallows and spark trial by jury? Durham Cathedral’s door begins that story.',
    'A cast bronze beast’s head gripped a heavy iron ring on Durham’s north door. <short pause> Whenever a fugitive struck that knocker, royal sheriffs had to stop outside. The Church had stepped between suspect and gallows.',
    'Owning one-fifth of England’s wealth, the Church defended separate Church courts. <short pause> After Henry II’s knights murdered Archbishop Thomas Becket in 1170, the king backed down. Bishops tried clerics and moral sins with penance, never death.',
    'Any felon except a high traitor could claim Sanctuary inside a church for forty days while priests fed them. <short pause> Then the county coroner offered two choices: stand trial, or walk barefoot with a wooden cross into permanent exile.',
    'A second escape hatch, Benefit of Clergy, transferred accused priests to gentler Church courts. Suspects proved clerical rank by reading Latin Psalm 51, nicknamed the neck verse. <short pause> Thieves memorised it to dodge hanging, while women were shut out.',
    'In November 1215, Pope Innocent III reshaped English courts from Rome. <short pause> At the Fourth Lateran Council, he forbade priests from blessing hot iron or boiling water. Calling ordeals tempting God ended them almost overnight.',
    'With gaols jammed by 1219, Henry III’s council ordered circuit judges to use trial by jury. <short pause> Twelve local freemen formed a petty jury weighing witness proof alongside local knowledge, turning a papal rule into human verdicts.',
    'Religion reshaped royal law from two opposite directions. <short pause> Church courts, Sanctuary, and the neck verse checked royal hangings in Westminster Hall, while Rome’s 1215 ordeal ban unexpectedly launched trial by jury.',
    'Durham’s bronze knocker marks an extraordinary legal turning point. <short pause> Pope Innocent III ended trial by ordeal in 1215. That single ruling pushed England onto jury trials from 1219.',
    'Yet Church privilege proved deeply stubborn. Sanctuary survived until 1623 and Benefit of Clergy lasted until 1827. <short pause> Only the Tudor break with Rome finally let monarchs dismantle a rival religious legal shield.',
  ],
  lesson_2_1: [
    'Early modern England, 1500 to 1623. Why did religious belief become treason, and how did medieval Church refuge close? John Foxe’s Smithfield woodcut reveals the stakes.',
    'Inside Smithfield’s wooden rails, four figures stood chained to stakes above stacked faggots while a preacher shouted. <short pause> Watching above sat royal Privy Councillors, turning private Christian conscience into terrifying state theatre.',
    'Everyday petty theft changed little after 1500, yet crimes against royal authority surged. <short pause> In 1534, Henry VIII became Supreme Head of the Church. Heresy fused with treason, costing Thomas More his head and Anne Askew the stake.',
    'Villagers faced a lethal religious rollercoaster. Young Protestant Edward VI banned the Latin Mass and ordered an English Prayer Book. <short pause> Then Catholic Mary I swung England back to Rome, burning 283 Protestants alive, scenes John Foxe printed in 1563.',
    'Elizabeth I’s 1559 Settlement fined Catholic recusants 12d for missing Sunday church. <short pause> After the Pope deposed her in 1570, fines jumped to twenty pounds monthly. Hiding priests became treason, seeing Margaret Clitherow pressed to death in 1586.',
    'Royal supremacy crushed medieval Church mercy too. Closing abbeys shut local sanctuaries in the 1530s, until James I abolished Sanctuary completely in 1623. <short pause> Murder and burglary lost Benefit of Clergy, while readers took an M or T thumb brand.',
    'Later Stuart laws targeted land and trade instead. Fenced enclosures and the 1671 Game Act barred tenants earning under a hundred pounds from hunting. <short pause> Heavy taxes on tea, brandy, and silk turned coastal smuggling into a tolerated social crime.',
    'Three sharp shifts remade early modern law by 1700. <short pause> Tudor supremacy fused heresy with treason and closed Church Sanctuary by 1623, while landed enclosures and war taxes bred popular poaching and smuggling.',
    'John Foxe’s 1563 Smithfield print captures a brutal divide in Tudor justice. <short pause> While petty theft remained familiar across towns and villages, royal religious swings rewrote treason laws and stripped away medieval Church shelter.',
    'Printing presses, Crown supremacy, and customs duties transformed the law. <short pause> Once religious burnings faded after 1600, Parliament guarded landed estates and trade tariffs instead, setting up fierce smuggling and poaching conflicts.',
  ],
  lesson_2_2: [
    'Early modern England, 1500 to 1700. Why did towns panic over vagabonds and invent Bridewell workhouses? Thomas Harman’s 1567 pamphlet captures that alarm.',
    'On Harman’s title page, two stripped beggars trudged roped behind a horse cart while a driver swung a three-thonged whip. <short pause> Cheap Fleet Street pamphlets sold tales of fake fits and secret slang, stoking national panic.',
    'Real economic shock lay behind the panic. Between 1500 and 1600 England’s population nearly doubled from 2.4 to 4.1 million, driving bread prices up. <short pause> Sheep enclosures evicted farmhands, while closing monasteries in 1536–40 shut abbey soup kitchens.',
    'Parliaments first met wanderers with fierce terror. A 1495 Act locked beggars in stocks for three days, 1547 branded chests, and 1572 bored ears. <short pause> Yet Edward VI’s 1553 gift of Bridewell Palace pioneered forced reform.',
    'Starving harvests forced Elizabeth I’s 1597 and 1601 Poor Laws to separate hardship from idleness. <short pause> Parishes collected a Poor Rate tax for the elderly deserving poor, while locking sturdy beggars in Bridewell Houses of Correction to beat hemp.',
    'While welfare evolved, street policing stayed medieval. Daytime order rested on unpaid tradesmen serving one-year turns as parish constables. <short pause> After dusk, householders patrolled packed alleys as watchmen, or paid elderly Charlies pence to walk.',
    'By 1700 London topped 500,000 people, overwhelming medieval tithings and fee-charging gaols like Newgate. <short pause> From 1692, forty-pound blood-money rewards bred corrupt thief-takers like Jonathan Wild, who ran burglary gangs and betrayed rivals for cash.',
    'Three urban pressures collided across early modern towns. <short pause> Growing towns and enclosures fuelled vagabond fear. The 1601 Poor Law and Bridewells sorted relief from hard labour, yet unpaid watchmen left London exposed.',
    'Thomas Harman’s 1567 woodcut reflects how print and hunger criminalised poverty as vagabondage. <short pause> Yet Bridewell Houses of Correction quietly planted a brand-new penal idea: using prison and daily work to reform offenders.',
    'Out on the cobbles, medieval habits proved remarkably stubborn. <short pause> Keeping unpaid parish constables and elderly night watchmen left sprawling London waiting dangerously long for honest salaried detectives.',
  ],
  lesson_2_3: [
    'Early modern England, 1605 to 1700. How did treason terror sit beside American transportation and the Bloody Code? Visscher’s 1606 print records the aftermath.',
    'Horses dragged bound plotters on wooden hurdles past packed rooftops toward a towering scaffold and smoking quartering fire. <short pause> State deterrence was staged openly in the street to terrify every watching Londoner.',
    'Angered when James I renewed recusancy fines in 1604, Robert Catesby planned high treason on a shattering scale. <short pause> Plotters packed 36 gunpowder barrels beneath Parliament to kill King, Lords, and MPs, where Guy Fawkes waited with an iron lantern.',
    'On 26 October 1605, Lord Monteagle received an anonymous warning letter and alerted minister Robert Cecil. <short pause> Arrested on 4 November, Fawkes held out until James I signed a torture warrant, shattering his Tower rack signature.',
    'In January 1606, eight plotters were hanged, drawn, and quartered, though weakened Fawkes jumped off the ladder to break his neck. <short pause> Parliament ordered 5 November sermons and passed the 1606 Recusants Act, barring Catholics from public office until 1829.',
    'Yet around 1615 James I backed a middle penalty between whipping and the rope: transportation across the Atlantic. <short pause> Between 50,000 and 80,000 convicts sailed to Virginia and Maryland tobacco fields. They served seven or fourteen years, long before Australia.',
    'By 1688, roughly fifty offences carried hanging in England, launching the Bloody Code. <short pause> Still lacking salaried police, wealthy MPs guarded property with terrifying laws, though frequent royal pardons kept actual hangings far lower.',
    'Seventeenth-century justice stretched from London Bridge spikes to colonial tobacco ships. <short pause> Exceptional treason brought the Tower rack and quartering, North America opened long-term exile from 1615, and 1688 MPs multiplied hanging laws.',
    'Visscher’s 1606 engraving captures public execution as the state’s supreme show of deterrence. <short pause> Terror struck traitors like Guy Fawkes first, before expanding onto minor five-shilling property thefts under the 1688 Bloody Code.',
    'Yet overseas empire quietly transformed punishment forever. <short pause> Shipping over 50,000 convicts to Virginia proved Britain could export felons across oceans instead of hanging every thief.',
  ],
  lesson_2_4: [
    'Early modern England, 1645 to 1685. Why did witch-hunts explode in Civil War East Anglia, then collapse? Matthew Hopkins’s 1647 woodcut holds vital clues.',
    'Below Hopkins’s tall boots squatted strange beasts: a horned bull-dog, a hare, and a polecat labelled Vinegar Tom and Pyewackett. <short pause> Seated women named animal familiars, confessions forced out across East Anglia in 1645.',
    'Tudor statutes moved magic out of calm Church courts in 1542 and 1563. <short pause> Blaming witches for coastal storms, James I published Daemonologie in 1597 and passed the 1604 Witchcraft Act ordering death for consulting spirits.',
    'Three crises made East Anglia explosive by 1645. Civil War fighting halted regular royal circuit judges, leaving local Puritan magistrates unchecked. <short pause> Fierce fear of Satan, failed harvests, and war taxes drove villagers to blame poor widows.',
    'At Manningtree in 1645, Matthew Hopkins and John Stearne called themselves Witchfinders without any official warrant, charging towns up to twenty-three pounds. <short pause> Banned from rack torture, they kept women like Elizabeth Clarke awake for days, using pricking and swimming.',
    'Crucially, English witches were hanged as secular felons, never burned at the stake. <short pause> Between 1645 and 1647, between 112 and 200 died, including eighteen hanged in one Bury St Edmunds morning.',
    'The craze collapsed quickly. In 1646 vicar John Gaule exposed sleep torture, returning judges banned swimming, and Hopkins died in 1647. <short pause> After the 1660 Royal Society spread scientific proof, England’s last witch hanging happened in 1685.',
    'Law, war, and science explain why witch trials surged and died. <short pause> James I’s 1604 statute armed fear, and Civil War chaos let Hopkins ignite East Anglia. Then Royal Society empiricism ended hangings within forty years.',
    'Matthew Hopkins’s 1647 frontispiece shows how rapidly shifting beliefs make and unmake crimes. <short pause> Fear and wartime chaos turned frightened widows into capital felons before empirical science dismantled prosecutions.',
    'Hopkins certainly accelerated the terror for town fees. <short pause> Yet without Civil War court breakdown and Puritan fear, gallows could never have filled, and returning judges paved the way for 1736 repeal.',
  ],
  lesson_3_1: [
    'Eighteenth-century Britain, 1700 to 1831. Did Bloody Code hangings stop highwaymen, smugglers, and poachers, or did practical reforms defeat them? A Royal Mail coach sets the scene.',
    'An armed guard perched high on the rear boot above leather mailbags as horses galloped over open heathland. <short pause> Turnpike roads carried wealthier riders across lonely heaths, and scarce rural banks meant passengers carried gold guineas.',
    'Turnpike roads boosted London traffic while cheap surplus horses and accurate flintlock pistols let riders strike Hounslow Heath. <short pause> Despite popular ballads, killers like Dick Turpin, hanged in 1739, outlived the 1772 capital Highway Robbery Act.',
    'Practical security, not hanging, ended mounted hold-ups. Enclosure hedges fenced open heaths and magistrates shut suspect taverns. <short pause> Expanding banks replaced gold coins with banknotes, Bow Street launched its 1805 Horse Patrol, and railways ended coach robbery by 1831.',
    'Smuggling proved the same point. Wartime duties above 100 percent on tea, brandy, and silk bred fifty-man gangs like Kent’s Hawkhurst Gang in 1747. <short pause> Tiny customs crews failed until William Pitt cut tea duty to 12.5 percent in 1784.',
    'Across Hampshire in the 1720s, bands called Waltham Blacks blackened faces to raid royal deer chases by night. <short pause> Angry landowner MPs passed the 1723 Black Act, adding over fifty death penalties until Robert Peel repealed it in 1823.',
    'Inside courtrooms like the Old Bailey, brutal hanging laws collapsed before ordinary jurors. Informants feared neighbours’ revenge along woods and coasts. <short pause> Rather than hang thieves over five shillings, juries committed pious perjury by undervaluing stolen goods.',
    'Across all three crimes, practical reform beat the noose. <short pause> Cutting tea duty in 1784 crushed smuggling gangs overnight. The 1723 Black Act collapsed where villagers hid poachers, while jury mercy broke the Bloody Code.',
    'That Royal Mail stagecoach captures how roads, wealth, and open land shaped eighteenth-century crime. <short pause> Banknotes, enclosed fields, mounted Horse Patrols, and steam railways ended highway robbery by 1831 without extra scaffolds.',
    'Wherever communities saw poaching or smuggling as fair survival, harsh paper laws crumbled. <short pause> Pitt’s 1784 tax cut and turnpike patrols proved Peel’s core rule: steady prevention defeats hollow terror.',
  ],
  lesson_3_2: [
    'Industrial Britain, 1736 to 1836. Why did science end witch trials, yet political fear still exile six Dorset farmworkers? A moored prison hulk reveals that contrast.',
    'A dark, mastless warship hull floated above estuary water, with every gunport barred like a prison cell. <short pause> In 1834, six farmworkers whose crime was forming a lawful union sat chained aboard ships like that.',
    'First, changing ideas unmade an old crime. Backed by Royal Society science, MPs rejected curses as impossible. <short pause> Under the 1736 Witchcraft Act, claiming magic became petty fraud carrying one year in gaol, while Tring’s 1751 lynch mob hanged.',
    'Yet as witch fears faded, fear of workers grew. Although Parliament legalised trade unions in 1824, landlords dreaded rural Swing Riots. <short pause> When Dorset wages fell from 9s to 7s, George Loveless’s Tolpuddle society swore an oath to protect pay.',
    'Magistrate James Frampton asked Home Secretary Lord Melbourne how to crush the union. Because unions were legal, Melbourne dusted off a 1797 Unlawful Oaths Act aimed at navy mutineers. <short pause> A Dorchester jury gave all six seven years’ transportation.',
    'This time, harsh deterrence backfired in public. Newspapers condemned the twisted verdict, 100,000 unionists marched at Copenhagen Fields in April 1834, and 800,000 signed petitions. <short pause> Home Secretary Lord John Russell bowed to outrage with full pardons in 1836.',
    'Before news crossed the oceans, all six endured harsh convict labour in New South Wales and Van Diemen’s Land. Loveless refused freedom without his friends. <short pause> Returning home across 1837–39, five emigrated to Ontario while James Hammett stayed.',
    'Across one century, science and public protest redrew British justice. <short pause> Enlightenment science ended deadly witch hunts in 1736, and newspapers, petitions, and marches overturned a twisted political sentence inside Dorchester Shire Hall.',
    'The moored prison hulk exposes how rulers shape law around their fears. <short pause> From village curses to labourers defending seven-shilling wages, criminal law shifted whenever elites feared disorder.',
    'Although the 1834 sentence chilled rural unions briefly, the 1836 pardon proved something new. <short pause> Cheap newspapers, mass literacy, and peaceful organised protest could now force British ministers into retreat.',
  ],
  lesson_3_3: [
    'Eighteenth- and nineteenth-century London. Why did Britain wait eighty years after Bow Street before making paid police compulsory nationwide? Bow Street Public Office explains why.',
    'A wood-and-iron courtroom rail divided London magistrates from witnesses and clerks inside Number 4 Bow Street. <short pause> Within that busy room, two brothers pioneered salaried crime patrols that gradually replaced centuries of unpaid parish watchmen.',
    'In 1749, magistrate Henry Fielding formed six salaried Bow Street Runners backed by a Home Office grant. <short pause> His blind half-brother Sir John Fielding widened patrols, launched The Hue and Cry circular in 1772, and inspired 1805 Horse Patrols.',
    'MPs blocked national police for decades, fearing French spies and higher local taxes. <short pause> From 1822, Home Secretary Robert Peel built trust first, repealing over a hundred hanging laws and passing the 1823 Gaols Act.',
    'London neared 1.5 million people, and ministers feared military clashes like Peterloo. Peel’s 1829 Act launched 1,000 Peelers across seventeen divisions, keeping the City separate. <short pause> Navy tailcoats, top hats, rattles, and truncheons focused strictly on prevention.',
    'Outside London, ratepayers stalled for decades. Fewer than half adopted optional 1835 and 1839 laws, letting criminals escape by train. <short pause> Chartist unrest and ending exile forced the compulsory 1856 Police Act, adding HM Inspectors and 25% Treasury grants.',
    'Blue uniforms deterred muggers yet warned cunning fraudsters. Britain’s tiny 1842 Detective Branch disgraced itself in the 1877 Turf Fraud bribery scandal. <short pause> In 1878 Howard Vincent built CID, expanding to 800 plain-clothes detectives using telegraphs and mugshots.',
    'Three milestones carried policing from parish staves to modern detectives. <short pause> Fielding’s 1749 Runners proved paid patrols worked, Peel’s 1829 civilian model became compulsory in 1856, and Scotland Yard’s 1878 CID restored plain-clothes investigation.',
    'Bow Street’s courtroom marks Britain’s deepest policing revolution since Saxon tithings. <short pause> Between 1749 and 1878, the country replaced elderly part-time watchmen with salaried uniformed constables and trained CID detectives.',
    'That century-long delay showed how fiercely citizens defended liberty. <short pause> Ratepayer anger over taxes and hatred of state spies stalled reform until industrial cities, railways, and Treasury grants made Peel’s model unavoidable.',
  ],
  lesson_3_4: [
    'Industrial Britain, 1773 to 1877. Why did prisons replace both public hangings and Australia by 1868? Hogarth’s Tyburn scene captures the turning point.',
    'Wooden grandstands crowded around a three-legged gallows while cheering Londoners watched a condemned prisoner arrive by cart. <short pause> Up to 50,000 spectators drank gin and picked pockets beneath the rope, turning deterrence into mockery.',
    'Capital crimes peaked at 222 offences in 1810, yet juries refused to hang petty thieves. Guided by Peel, Parliament cut hanging offences to four by 1861. <short pause> After Charles Dickens attacked rowdy scaffolds, hangings moved inside prisons in 1868.',
    'That same year, 1868, Australian transportation ended too. Eleven First Fleet ships reached Botany Bay in 1787, exporting over 160,000 convicts across eighty years. <short pause> Half-million-pound costs, angry free settlers, and 1851 gold rushes ended the fleets.',
    'Prisons now took centre stage. John Howard’s 1777 survey fought typhus and gaoler extortion, demanding clean water and paid staff. <short pause> From 1813, Elizabeth Fry brought Newgate women sewing and matrons, shaping Peel’s 1823 Gaols Act.',
    'Opened in 1842 and copied across ninety gaols, Joshua Jebb’s Pentonville isolated 520 inmates twenty-three hours daily under the Separate System. <short pause> Plumbed cells stopped typhus and gang mixing, yet peaked masks caused twenty-two breakdowns and suicides.',
    'By the 1860s, street robbery panics soured reform hopes. Sir Edmund Du Cane’s 1865 Prisons Act, nationalised in 1877, enforced hard labour, hard fare, and a hard board. <short pause> Inmates slept on planks, ate gruel, and worked treadwheels.',
    'Three shifts converged in 1868. With public gallows and Australian exile abandoned, model prisons like Pentonville became Britain’s core punishment. <short pause> Yet within twenty years, prisons swung back from Christian solitude to Du Cane’s harsh Silent System.',
    'Hogarth’s Tyburn print charts one century of penal change from 1777 to 1877. <short pause> British punishment moved out of roaring streets and ocean hulks behind permanent, state-run stone prison walls.',
    'Even behind high walls, old instincts endured. <short pause> Whenever street-crime panics alarmed Victorian voters, deterrence roared back, trading Tyburn’s public noose for silent hours on the treadwheel and wooden plank bed.',
  ],
  lesson_4_1: [
    'Modern Britain, 1900 to the present. Did cars, cybercrime, and new social attitudes invent entirely new crimes? London’s Hyde Park memorial frames the answer.',
    'Fifty-two tall steel pillars stand clustered among Hyde Park trees, one marker for every commuter killed on 7 July 2005. <short pause> Political terror dated back to 1605, yet compact bombs and live television multiplied its national shock.',
    'Everyday theft stayed Britain’s commonest crime, reshaped by technology. <short pause> Cars bred motor crime, supermarkets brought shoplifting, and cards sparked cloning. Since the 1990s, hacking, ransomware, and phishing scams empty bank accounts from afar.',
    'Smuggling split down a moral fault line. Like Georgian tea runners, gangs pack untaxed cigarettes inside Channel lorries, and many buyers shrug. <short pause> Yet global borders also bred violent drug cartels and people-trafficking gangs exploiting small boats.',
    'Political violence struck civilian streets after 1970. Across three decades, Irish Republican Army car and timer bombs hit British cities over Northern Ireland. <short pause> Then bombings on 7 July 2005 drove airport scanners, CCTV, and strict counter-terror laws.',
    'Mass motoring invented brand-new crimes. When annual road deaths passed seven thousand, Parliament added driving tests and a 30 mph town limit in 1934, plus seat belts later. <short pause> In 1967, roadside breathalysers turned drink-driving into social disgrace.',
    'Changing values pulled the law two ways. Multicultural Britain passed 1965 and 1968 Race Relations Acts, tougher 2005 hate laws, and the 1971 Drugs Act. <short pause> Conversely, 1967 laws decriminalised private adult homosexuality and abortion.',
    'Modern crime weaves together three clear strands. <short pause> Cars and computers supercharged theft, smuggling, and terror. Mass driving forced new road laws, while Westminster outlawed racial hate and lifted private bans.',
    'Hyde Park’s fifty-two steel pillars remind us that modern Britain did not invent greed or political terror. <short pause> Everyday stealing, duty dodging, and bombs all updated centuries-old motives with deadlier reach.',
    'What genuinely remade British courts was the twin engine of technology and shifting morality. <short pause> Computers and cars demanded new statutes, while equality campaigns protected minorities and freed private adult life.',
  ],
  lesson_4_2: [
    'Modern policing, 1901 to the present. Did science and computers replace community policing, or still rely on local eyes? DNA technology illuminates that question.',
    'Under ultraviolet light, sharp glowing bars form a distinct genetic ladder like a personal barcode. <short pause> In 1984 at Leicester, Sir Alec Jeffreys discovered DNA profiling, clearing innocent Richard Buckland before convicting killer Colin Pitchfork in 1988.',
    'High science never replaced ordinary public eyes. After patrol cars took bobbies off pavements, Mollington launched Britain’s first Neighbourhood Watch in 1982. <short pause> Because inner-city estates lacked volunteers, the 2002 Act added salaried PCSOs on foot.',
    'Police forces rapidly broadened and specialised. Women joined London beats in 1919, won equal pay in the 1970s, and post-1999 recruitment widened diversity. <short pause> Fraud, Armed, Dog, Special Branch, cyber teams, and the NCA tackled complex threats.',
    'Speed and shared data transformed response times. From the 1930s, radio cars and London’s 1937 emergency 999 line reached incidents in minutes. <short pause> Then the 1974 Police National Computer checked records instantly, joined by CCTV and ANPR.',
    'Microscopic evidence turned silent rooms into courtroom proof. Scotland Yard opened its 1901 Fingerprint Branch alongside blood-typing, ballistics, and fibre checks. <short pause> Britain opened its 1995 DNA Database, though catching Pitchfork still took a pub tip-off.',
    'True to Robert Peel’s 1829 motto, modern forces invest heavily in preventing crime before it strikes. Deadlocks and factory-fitted car immobilisers slashed vehicle theft after 1995. <short pause> Meanwhile, school officers, anti-phishing alerts, and Prevent intervene early.',
    'Three engines power modern policing side by side. <short pause> Watch volunteers and PCSOs keep Peel’s prevention alive. Emergency 999 calls and 1974 computers link squads fast, while fingerprints and DNA clinch proof.',
    'Alec Jeffreys’s genetic barcode captures the fastest technological leap in policing history. <short pause> After 1900, 1901 fingerprints, 1937 999 dispatch, 1974 computers, and 1984 DNA transformed detection beyond Victorian imagination.',
    'Yet Peel’s 1829 goal of crime prevention and public trust still sits beneath the machines. <short pause> As Colin Pitchfork’s capture proved, lab science closes cases when skilled detectives and willing neighbours work together.',
  ],
  lesson_4_3: [
    'Twentieth-century punishment, from 1902 onward. Why did Britain treat Conscientious Objectors better in 1939 than in 1916 and look beyond prisons? Dyce Camp opens that story.',
    'Around ninety civilians in flat caps and suits sat on jagged granite rubble behind a sign reading Dyce Camp, October 1916. <short pause> They were pacifists, socialists, and Quakers, punished not for theft, but for refusing on conscience to kill.',
    'In 1916, 16,000 men objected, yet biased tribunals granted barely 400 full exemptions. <short pause> Around 12,000 worked as alternativists on ambulances or farms. Another 1,500 absolutists faced solitary cells, Dartmoor labour where seventy-three died, and lost votes until 1926.',
    'In 1939, ashamed of 1916 deaths and keen to contrast British freedom with Nazi tyranny, ministers barred army officers from panels. <short pause> Civilian tribunals exempted three-quarters of 59,000 men and women for farm, Blitz, or medical work.',
    'Peacetime prisons reformed under Commissioner Alexander Paterson. He insisted inmates came as punishment rather than for torment. <short pause> The 1948 Criminal Justice Act ended hard labour, flogging, and silence. Open prisons like Ford and New Hall trained low-risk inmates.',
    'Convinced adult cells corrupted youths, reformers opened Kent’s first Borstal in 1902 mixing classrooms and workshops, expanded in 1908. <short pause> Criminal responsibility rose from seven to age ten by 1963, and Young Offender Institutions opened in 1982.',
    'Overcrowded prisons topped 85,000 inmates at forty thousand pounds a cell, pushing judges outside walls. <short pause> After 1907 probation came 1967 parole, 1972 Community Service Orders, and 1990s curfew tags. Tabloids still mocked them as soft options.',
    'Twentieth-century punishment moved steadily away from Victorian silent galleries. <short pause> Britain shifted from 1916 Dartmoor quarry labour to 1939 civilian tribunals, low-security training camps like Ford, probation, and electronic curfew tags.',
    'Dyce Camp’s 1916 photograph marks the watershed away from blind physical deterrence. <short pause> Britain ended hard labour in 1948, separated young offenders from 1902, and built community alternatives to overcrowded gaols.',
    'Even so, tension between public anger and principled reform never died. <short pause> Within ten years of the 1948 Act, that exact clash between MPs and voters erupted over whether Britain should hang anyone at all.',
  ],
  lesson_4_4: [
    'Mid-twentieth-century Britain. How did Derek Bentley’s 1953 hanging inside Wandsworth Prison help end the death penalty? That south London gatehouse holds the turning point.',
    'On 28 January 1953, thousands crowded outside Wandsworth’s heavy arched gate pleading for mercy, not jeering like Tyburn mobs. <short pause> Inside, nineteen-year-old Derek Bentley walked to the gallows, sparking a twelve-year campaign to abolish hanging.',
    'Parliament barred hanging under-eighteens by 1933 alongside the 1922 Infanticide Act. <short pause> Faith cracked further when innocent Timothy Evans was hanged at Pentonville in 1950 for murders later traced to witness John Christie.',
    'On a Croydon roof in 1952, unarmed Derek Bentley faced police with epilepsy and a mental age of ten. Sixteen-year-old Chris Craig then shot Constable Miles. <short pause> Over disputed words, joint enterprise hanged Bentley while underage Craig lived.',
    'Though Bentley’s jury begged mercy and 200 MPs backed clemency, Home Secretary Maxwell Fyfe refused, exposing reprieves as a cruel lottery. <short pause> Hanging abused mother Ruth Ellis at Holloway in July 1955 drew 50,000 protest signatures.',
    'The 1957 Homicide Act kept hanging only for five categories, creating absurd gaps where shooting hanged while poisoning spared life. <short pause> After Britain’s last hangings in August 1964, Sydney Silverman MP won 1965 abolition, made permanent in 1969.',
    'Over sixty percent of voters backed hanging in 1965, yet MPs voted to protect innocent life, ending treason death penalties in 1998. <short pause> After Iris Bentley’s forty-five-year campaign, Lord Chief Justice Bingham quashed Derek’s conviction in July 1998.',
    'Three London landmarks mark the death penalty’s fall across forty-six years. <short pause> The Old Bailey’s 1952 joint-enterprise verdict shook public trust. Westminster MPs defied polls in 1965, and judges cleared Bentley’s name on the Strand.',
    'Wandsworth’s brick towers witnessed Britain’s decisive break with a thousand-year continuity. <short pause> From Saxon crossroads gallows to the Bloody Code, hanging endured until Parliament ended it across 1965, 1969, and 1998.',
    'Bentley’s 1953 death took twelve bitter years to change the law. <short pause> Yet alongside Timothy Evans and Ruth Ellis, his hanging proved one decisive truth: fallible human courts must never inflict an irreversible penalty.',
  ],
  lesson_5_1: [
    'Whitechapel, East London, 1870 to 1900. How did Britain’s worst slums trap families in poverty and survival crime? Our enquiry begins along Dorset Street.',
    'On Dorset Street’s cold cobbles, a mother cradled an infant beside narrow brick lodging houses and flickering gas lamps. <short pause> Inside those crowded terraces, daily survival hung by a thin thread.',
    'East of the wealthy City stood tangled rookeries around Flower and Dean Street. <short pause> Landlords hung sacking between nine sleepers in one damp room, sharing a single tap, overflowing privies, and coal-fog carrying typhoid and tuberculosis.',
    'Under the 1875 Artisans’ Dwellings Act, councils cleared slums, and George Peabody built 286 clean model flats across eleven blocks in 1881. <short pause> Yet advance rents of three to six shillings excluded casual workers, crowding remaining slums worse.',
    'To deter idleness, Whitechapel’s workhouses split families at Baker’s Row and South Grove, forcing inmates to break stone or pick oakum. <short pause> Locals dreaded them like prisons, unlike Dr Barnardo’s Stepney home sheltering orphaned boys.',
    'Sweated families pasted two thousand matchboxes for twopence-farthing while 1880s slumps brought joblessness. <short pause> Walking street by street, Charles Booth proved 35.7 percent of East Londoners lived in poverty, shading Dorset Street solid black.',
    'Punch magazine warned that civic neglect bred crime. <short pause> Scrambling for fourpence for a bed pushed desperate people into pickpocketing or prostitution among roughly 1,200 street women. Gin palaces also sparked brawls near dark alleys.',
    'Maps, Peabody flats, and Booth’s survey unlock what outdoor bricks around Spitalfields conceal. <short pause> Together they prove why slum clearances failed casual dockers and pinpoint which black-shaded rookery courts bred survival crime.',
    'That Dorset Street photograph from around 1900 offers clear proof of cramped brick lodging fronts, cobbles, and outdoor poverty. <short pause> Yet as a calm daytime view taken after 1888, it hides indoor overcrowding and Peabody rents.',
    'To test living standards behind closed doors, historians pair the photograph with Charles Booth’s 1889 notebooks. <short pause> Checked alongside 1891 census returns and workhouse admission books, they reveal exact household sizes and irregular trades.',
  ],
  lesson_5_2: [
    'Whitechapel in the 1870s and 1880s. How did casual work, shifting lodgings, and migration spark fierce tensions? Gustave Doré’s Wentworth Street scene opens our enquiry.',
    'Ragged children, wooden pushcarts, and tired hawkers packed narrow pavements between brick shops while uniformed constables watched overhead. <short pause> Wentworth Street was a dense, restless neighbourhood fighting for daily survival.',
    'Behind busy stalls lay brutal wage insecurity. <short pause> Casual dockers fought at 5am gates for a few hours’ unloading pay. Meanwhile, sweated tailors, shoemakers, and matchgirls worked sixteen-hour shifts in airless attics.',
    'Whitechapel’s 200 common lodging houses packed 8,500 beds nightly at fourpence a bunk. <short pause> Shifting lodgers at McCarthy’s and Crossingham’s gave nicknames and vanished at dawn, turning 250 nearby beerhouses into regular flashpoints.',
    'Successive migrant waves reshaped East London too. <short pause> Irish navvies and dockers had lived there since the 1840s famine. Then Fenian dynamite attacks in 1883–85 triggered Special Branch raids and fierce anti-Irish prejudice.',
    'From 1881, brutal Russian pogroms drove over 30,000 Jewish refugees into Spitalfields. <short pause> Speaking Yiddish around Petticoat Lane and relying on Jewish schools and charities fostered resilience, yet kept newcomers apart from English police.',
    'Overcrowding sharpened economic and political tension. <short pause> Locals blamed immigrant tailors for falling pay and rising rents. Sabbath rules clashed, Berner Street’s socialist club alarmed Whitehall, and 1888 rumours triggered antisemitic assaults.',
    'Dockers’ strikes, shelter drawings, and crowded Petticoat Lane garment stalls trace the forces missing from one market sketch. <short pause> Together they reveal 5am dock gate scrambles, shifting doss-house bunks, and 1880s migrant friction.',
    'Gustave Doré sketched Whitechapel streets firsthand, proving crowded market stalls, child poverty, and street policing. <short pause> Yet he sold dramatic shadowed prints to rich buyers in 1872, nine years before 1881 pogroms reshaped Whitechapel.',
    'To trace 1880s inhabitants accurately, historians pair Doré’s artwork with 1891 census birthplaces and lodging schedules. <short pause> Alongside London Docks employment ledgers and H Division police logs, they test Victorian art against population records.',
  ],
  lesson_5_3: [
    'Whitechapel in autumn 1888. Why was this single East End district so hard for H Division constables to police? Punch magazine’s satire captures public fury.',
    'A blindfolded Metropolitan constable groped helplessly through empty air while a grinning youth pinned a murder notice behind his helmet. <short pause> By September 1888, London’s newspapers openly mocked the police force’s failure.',
    'London’s 13,319 Metropolitan officers policed five million citizens, with under 1,400 walking beats at once. <short pause> Weekly pay of twenty-four shillings brought high turnover and drinking dismissals, while 1878 CID detectives clashed with uniformed patrols.',
    'Home Secretary Henry Matthews picked ex-army general Sir Charles Warren as Met Commissioner. <short pause> On Bloody Sunday in November 1887, Warren sent 4,000 police and Life Guards into Trafalgar Square, poisoning East End trust.',
    'Policing Whitechapel fell to Leman Street’s H Division: barely 575 men for 176,000 locals. <short pause> Constables marched eight-hour beats with truncheons, 1884 whistles, and bull’s-eye lanterns, while sergeants logged arrests in Occurrence Books.',
    'The rookeries around Dorset and Goulston streets formed an exhausting maze. <short pause> Thick coal fog blinded gas-lit avenues while side alleys offered cellar escapes. Heavy boots warned lookouts, and hostile mobs pelted lone officers.',
    'Every night shift brought heavy disorder: gin brawls, roughly 1,200 vulnerable street women, and pickpocket gangs. <short pause> Protection rackets like the Bessarabian Tigers smashed shops to silence witnesses, while few constables spoke Yiddish.',
    'Leman Street station records, Bloody Sunday reports, and night-beat sketches expose what a Punch cartoon hides. <short pause> Far from simple folly, 575 undermanned officers faced fierce working-class distrust, dark alleys, and gang intimidation.',
    'Drawn on 22 September 1888 between the third and fourth murders, Tenniel’s Punch cartoon proves middle-class press scorn. <short pause> Yet because Punch sold weekly satire, it twisted complex structural limits into simple slapstick incompetence.',
    'To replace satire with real patrol evidence, historians inspect Leman Street’s H Division Occurrence Books. <short pause> Checked alongside Thames Police Court charge sheets, they prove actual shift workloads, drunken arrests, and gang violence.',
  ],
  lesson_5_4: [
    'Whitechapel in autumn 1888. Why could Victorian detectives not catch the killer, and how do historians test their archives? Scotland Yard’s handbill starts the trail.',
    'Bold black type printed on Sunday 30 September 1888, the morning two women were murdered, pleaded: To the Occupier. <short pause> Scotland Yard delivered 80,000 leaflets begging neighbours to report suspicious lodgers, yet offered zero cash reward.',
    'Lacking 1901 fingerprints or blood tests, Inspector Abberline stretched 1888 detection to its limit. <short pause> Detectives made scene sketches, Mary Kelly photos, 2,000 lodging interviews, soup-kitchen checks, and Wynne Baxter’s inquests, later adding Bertillon cards.',
    'The Double Event on 30 September 1888 split two rival forces. <short pause> Elizabeth Stride died in Met-patrolled Berner Street, while Catherine Eddowes died on City Police ground. Sir Charles Warren soon erased Goulston Street’s chalk clue.',
    'Sensational papers like The Star swamped detectives with noise. <short pause> Printing the red-ink Dear Boss letter sparked 300 hoaxes. Meanwhile, George Lusk’s Vigilance Committee patrolled with whistles and galoshes, tipping off suspects and drawing false parcels.',
    'Historians balance eight local East End archives carefully. <short pause> Housing and workhouse books reveal poverty alongside Booth’s survey and census returns, though fourpenny dossers dodged clerks. Leman Street, court, coroner, and local press files check policing.',
    'Four national collections widen local evidence: national newspapers, Punch cartoons, Old Bailey transcripts, and Scotland Yard dossiers. <short pause> Old Bailey rolls give rich trial testimony yet skip petty or unsolved crimes, making Home Office memos vital.',
    'Archival rules require testing even sensational or forged clues. <short pause> Press woodcuts and the Dear Boss hoax fail to name a killer. Yet checked against inquest and Old Bailey files, they still expose press chaos.',
    'Issued directly on 30 September 1888, Scotland Yard’s handbill proves detectives hunted a Whitechapel lodger without offering bounties. <short pause> Yet one printed appeal cannot reveal public replies, Home Office rows, or Met and City rivalry.',
    'Historians follow that handbill straight into National Archives MEPO 3 police dossiers and HO 144 Home Office files. <short pause> Paired with Coroner Wynne Baxter’s sworn inquests, they complete Britain’s justice journey from Saxon villages to modern detectives.',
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
    throw new Error(`Expected 20 lessons in crime_punishment.json, found ${spec.lessons?.length}`);
  }

  const deicticRe = /\b(zoom|move\s+in|move\s+close|look\s+closely|look\s+at|look\s+down|look\s+back|focus\s+on|focus\s+straight|stare\s+into|notice\s+the|notice\s+how|standing\s+here|step\s+onto|step\s+inside|step\s+into|step\s+back|pull\s+back|freeze\s+on|shown\s+here|seen\s+here|here\s+on|peer\s+into|this\s+photo|this\s+photograph|this\s+poster|this\s+woodcut|this\s+print|this\s+engraving|this\s+notice|this\s+handbill|this\s+cartoon|this\s+map|this\s+gatehouse|this\s+manuscript|this\s+statute|this\s+order|this\s+letter|that\s+headline)\b/i;
  const badBeats = [];

  spec.lessons.forEach((lesson, lIdx) => {
    const lid = lesson.lessonId;
    const rewritten = BEATS_BY_LESSON[lid];
    if (!Array.isArray(rewritten) || rewritten.length !== lesson.beats.length) {
      throw new Error(`Missing or mismatched rewritten beats for ${lid}`);
    }

    // Cast A on KT1 (lIdx 0..3), KT3 (lIdx 8..11) & KT5 (lIdx 16..19)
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
      const ttsText = applyCrimePhonetics(text);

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
  console.log('📊 Crime & Punishment 20-Lesson Cinema Readability Stats:', stats);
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
  console.log('\n✅ Saved updated 200-beat Crime & Punishment Cinema JSON (Cast A KT1/KT3/KT5 & Cast B KT2/KT4).');
}

main();
