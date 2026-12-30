import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HISTORYSTEP_REVISION_VOICES } from './studio_voice_registry.mjs';
import { expandBritishDatesForSpeech } from './spoken_date_normalizer.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const SPEC_PATH = path.join(ROOT, 'data/quick_story_cinema/warfare_british_society.json');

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
  let words = 0;
  let syllables = 0;
  let maxSentWords = 0;
  for (const s of sents) {
    const sw = sentenceWords(s);
    words += sw.length;
    if (sw.length > maxSentWords) maxSentWords = sw.length;
    for (const w of sw) syllables += countSyllables(w);
  }
  const avgWps = sents.length ? +(words / sents.length).toFixed(1) : 0;
  const avgSyl = words ? +(syllables / words).toFixed(2) : 0;
  const fkGrade = sents.length && words ? +(0.39 * (words / sents.length) + 11.8 * (syllables / words) - 15.59).toFixed(1) : 0;
  const readingAge = +(fkGrade + 5).toFixed(1);
  return { words, sents: sents.length, avgWps, maxSentWords, avgSyl, fkGrade, readingAge };
}

function numberToBritishWords(n) {
  const ones = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine',
    'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  const tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  if (n === 0) return 'zero';
  if (n < 20) return ones[n];
  if (n < 100) {
    const rem = n % 10;
    return tens[Math.floor(n / 10)] + (rem ? '-' + ones[rem] : '');
  }
  if (n < 1000) {
    const rem = n % 100;
    return ones[Math.floor(n / 100)] + ' hundred' + (rem ? ' and ' + numberToBritishWords(rem) : '');
  }
  if (n < 1000000) {
    const thou = Math.floor(n / 1000);
    const rem = n % 1000;
    if (!rem) return numberToBritishWords(thou) + ' thousand';
    const joiner = rem < 100 ? ' and ' : ', ';
    return numberToBritishWords(thou) + ' thousand' + joiner + numberToBritishWords(rem);
  }
  const mil = Math.floor(n / 1000000);
  const rem = n % 1000000;
  if (!rem) return numberToBritishWords(mil) + ' million';
  return numberToBritishWords(mil) + ' million, ' + numberToBritishWords(rem);
}

function yearToSpoken(yStr) {
  const y = Number(yStr);
  if (Number.isNaN(y) || y < 1000 || y > 2099) return yStr;
  if (y === 2000) return 'two thousand';
  if (y > 2000 && y < 2010) return 'two thousand and ' + numberToBritishWords(y - 2000);
  if (y >= 2010) return 'twenty ' + numberToBritishWords(y - 2000);
  const hi = Math.floor(y / 100);
  const lo = y % 100;
  if (lo === 0) return numberToBritishWords(hi) + ' hundred';
  if (lo < 10) return numberToBritishWords(hi) + ' oh-' + numberToBritishWords(lo);
  return numberToBritishWords(hi) + ' ' + numberToBritishWords(lo);
}

function applyWarfarePhonetics(raw) {
  let t = String(raw || '');

  // Pre-expand date & year ranges before expandBritishDatesForSpeech
  t = t
    .replace(/\bc\.?\s*(\d{4})\s*[–-]\s*present\b/gi, (_, y) => `around ${yearToSpoken(y)} to the present`)
    .replace(/\bc\.?\s*(\d{4})\s*[–-]\s*(\d{4})\b/gi, (_, y1, y2) => `around ${yearToSpoken(y1)} to ${yearToSpoken(y2)}`)
    .replace(/\bc\.?\s*(\d{4})\b/gi, (_, y) => `around ${yearToSpoken(y)}`)
    .replace(/\b(\d{4})\s*[–-]\s*(\d{4})\b/g, (_, y1, y2) => `${yearToSpoken(y1)} to ${yearToSpoken(y2)}`)
    .replace(/\b(1[0-9]|20)(\d{2})\s*[–-]\s*(\d{2})\b/g, (_, cen, y1, y2) => `${yearToSpoken(cen + y1)} to ${numberToBritishWords(Number(y2))}`)
    .replace(/(\d+)\s*[–-]\s*(\d+)\s+(pounds?|yards?|nights?|days?|years?|percent|per cent|kilometres?|miles?|men|seconds?|minutes?)\b/gi,
      (_, a, b, u) => `${numberToBritishWords(Number(a.replace(/,/g, '')))} to ${numberToBritishWords(Number(b.replace(/,/g, '')))} ${u}`)
    .replace(/\b(\d{1,2}):(\d{2})\s*(a\.m\.|p\.m\.|am|pm)(?=\s|$|[,.!?;])/gi, (_, h, m, ap) => {
      const hNum = Number(h);
      const mNum = Number(m);
      const apSpoken = ap.toLowerCase().startsWith('a') ? 'a m' : 'p m';
      const minSpoken = mNum === 0 ? "o'clock" : mNum < 10 ? `oh ${numberToBritishWords(mNum)}` : numberToBritishWords(mNum);
      return `${numberToBritishWords(hNum)} ${minSpoken} ${apSpoken}`;
    });

  t = expandBritishDatesForSpeech(t);

  const pairs = [
    // Roman numerals, sovereigns & ship/mark designations
    [/\bEdward I\b(?!['’]s|\s+to|\s+built|\s+ordered)/g, 'Edward the First'],
    [/\bEdward I's\b|\bEdward I’s\b/g, "Edward the First's"],
    [/\bEdward I\s+/g, 'Edward the First '],
    [/\bEdward III\b/g, 'Edward the Third'],
    [/\bEdward III['’]s\b/g, "Edward the Third's"],
    [/\bHenry V\b/g, 'Henry the Fifth'],
    [/\bHenry V['’]s\b/g, "Henry the Fifth's"],
    [/\bCharles I\b/g, 'Charles the First'],
    [/\bCharles I['’]s\b/g, "Charles the First's"],
    [/\bCharles II\b/g, 'Charles the Second'],
    [/\bGeorge VI\b/g, 'George the Sixth'],
    [/\bMark I\b/g, 'Mark One'],
    [/\bMark IV\b/g, 'Mark Four'],
    [/\bF-117\b/g, 'F one-seventeen'],
    [/\bT-72\b/g, 'T seventy-two'],
    [/\bV1s?\b/g, (m) => (m === 'V1s' ? 'V ones' : 'V one')],
    [/\bV2s?\b/g, (m) => (m === 'V2s' ? 'V twos' : 'V two')],
    [/\bNo\.?\s*88\b/gi, 'Number eighty-eight'],

    // Acronyms & British military terms
    [/\bRAF\b/g, 'R A F'],
    [/\bWWI\b/g, 'World War One'],
    [/\bWWII\b/g, 'World War Two'],
    [/\bDORA\b/g, 'Dora'],
    [/\bCOs\b/g, 'conscientious objectors'],
    [/\bMPs\b/g, 'M Ps'],
    [/\bMP\b/g, 'M P'],
    [/\bARP\b/g, 'A R P'],
    [/\bAFS\b/g, 'A F S'],
    [/\bATS\b/g, 'A T S'],
    [/\bWVS\b/g, 'W V S'],
    [/\bWAAC\b/g, 'W A A C'],
    [/\bWRNS\b/g, 'W R N S'],
    [/\bWRAF\b/g, 'W R A F'],
    [/\bREME\b/g, 'R E M E'],
    [/\bRASC\b/g, 'R A S C'],
    [/\bCND\b/g, 'C N D'],
    [/\bIEDs\b/g, 'I E Ds'],
    [/\bIED\b/g, 'I E D'],
    [/\bEOD\b/g, 'E O D'],
    [/\bGPS\b/g, 'G P S'],
    [/\bUAVs?\b/g, (m) => (m === 'UAVs' ? 'U A Vs' : 'U A V')],
    [/\bWMDs?\b/g, (m) => (m === 'WMDs' ? 'W M Ds' : 'W M D')],
    [/\bMOI\b/g, 'M O I'],
    [/\bLCC\b/g, 'L C C'],
    [/\bBBC\b/g, 'B B C'],
    [/\bIWM\b/g, 'I W M'],
    [/\bTNA\b/g, 'The National Archives'],
    [/\bPOWs\b/g, 'prisoners of war'],
    [/\bTNT\b/g, 'T N T'],
    [/\bW\.H\.\s*Russell\b/g, 'W H Russell'],
    [/\bUK\b/g, 'U K'],
    [/\bU\.S\.\b|\bUS\b/g, 'U S'],
    [/\bmph\b/gi, 'miles per hour'],
    [/\brpm\b/gi, 'rounds per minute'],
    [/\bTNT\b/g, 'T N T'],
    [/\bZ-battery\b/gi, 'Zed-battery'],

    // Currency & compact metrics
    [/\b6d\b/g, 'sixpence'],
    [/\b1½d\b/g, 'three halfpence'],
    [/\b1kg\b/gi, 'one kilogram'],
    [/\b46k\b/gi, 'forty-six thousand'],
    [/\b16\.5k\b/gi, 'sixteen thousand, five hundred'],
    [/\b600k\b/gi, 'six hundred thousand'],
    [/\b600\+/g, 'over six hundred'],
    [/\b30,000\+/g, 'over thirty thousand'],
    [/\bpercent\b/gi, 'per cent'],
    [/\b(\d+)\s*%/g, (_, n) => `${numberToBritishWords(Number(n))} per cent`],
    [/\b(\d+)\.(\d+)\s+million\b/gi, (_, a, b) => `${numberToBritishWords(Number(a))} point ${numberToBritishWords(Number(b))} million`],
    [/~\s*(\d{1,3}(?:,\d{3})+|\d+)\b/g, (_, n) => `around ${numberToBritishWords(Number(n.replace(/,/g, '')))}`],

    // French, German, Scottish & period pronunciations
    [/\bchevauch[eé]e\b/gi, 'shev-oh-shay'],
    [/\bschiltrons?\b/gi, (m) => (m.toLowerCase().endsWith('s') ? 'skil-trons' : 'skil-tron')],
    [/\bmurage\b/gi, 'myoor-idge'],
    [/\bdestrier\b/gi, 'dess-tree-ay'],
    [/\bpurveyance\b/gi, 'per-vay-unce'],
    [/\bindenture\b/gi, 'in-den-cher'],
    [/\bGesta Henrici Quinti\b/gi, 'Gess-ta Hen-ree-kee Kwin-tee'],
    [/\bFroissart\b/gi, 'Frwah-sar'],
    [/\bAzincourt\b|\bAgincourt\b/gi, 'Azh-in-court'],
    [/\bHarfleur\b/gi, 'Har-fler'],
    [/\bTramecourt\b/gi, 'Tram-court'],
    [/\bd['’]Erlon\b/gi, 'dare-lon'],
    [/\bBl[uü]cher(['’]s)?\b/gi, (_, s) => `Bloo-ker${s || ''}`],
    [/\bHougoumont\b/gi, 'Oo-goo-mon'],
    [/\bLa Haye Sainte\b/gi, 'Lah Hay Sant'],
    [/\bPlancenoit\b/gi, 'Plahn-sen-wah'],
    [/\bGrouchy\b/gi, 'Groo-shee'],
    [/\bMini[eé]\b/gi, 'Min-yay'],
    [/\bJacobs?\s+de\s+Gheyn\b|\bde\s+Gheyn(['’]s)?\b/gi, (m) => m.replace(/de\s+Gheyn/i, 'der Khayn')],
    [/\bBalaclava\b/gi, 'Bal-ah-klah-vah'],
    [/\bSevastopol\b/gi, 'Sev-ass-top-ol'],
    [/\bScutari\b/gi, 'Skoo-tar-ee'],
    [/\bCaf[eé] de Paris\b/gi, 'Kaf-ay der Par-ee'],
    [/\bLuftwaffe\b/gi, 'Looft-vaff-er'],
    [/\bBalham\b/gi, 'Bal-um'],
    [/\bWoolwich\b/gi, 'Wool-idge'],
    [/\bBethnal\b/gi, 'Beth-nul'],
    [/\bSouthwark\b/gi, 'Suth-uck'],
    [/\bDeptford\b/gi, 'Det-furd'],
    [/\bAldwych\b/gi, 'Awl-dwitch'],
    [/\bFlers\b/gi, 'Flair'],
    [/\bVerdun\b/gi, 'Vair-dun'],
    [/\bSaddam Hussein\b/gi, 'Sad-am Hoo-sayn'],
    [/\bguerrillas?\b/gi, (m) => (m.toLowerCase().endsWith('s') ? 'guh-rillas' : 'guh-rilla')],
    [/\bmunitionettes?\b/gi, (m) => (m.toLowerCase().endsWith('s') ? 'myoo-nish-un-nets' : 'myoo-nish-un-net')],
  ];

  for (const [re, rep] of pairs) t = t.replace(re, rep);

  // Ordinals: 1st, 2nd, 3rd, 20th, 21st, 28th, 93rd
  const ordMap = {
    1: 'first', 2: 'second', 3: 'third', 4: 'fourth', 5: 'fifth',
    6: 'sixth', 7: 'seventh', 8: 'eighth', 9: 'ninth', 10: 'tenth',
    11: 'eleventh', 12: 'twelfth', 13: 'thirteenth', 14: 'fourteenth', 15: 'fifteenth',
    16: 'sixteenth', 17: 'seventeenth', 18: 'eighteenth', 19: 'nineteenth',
    20: 'twentieth', 21: 'twenty-first', 28: 'twenty-eighth', 93: 'ninety-third',
  };
  t = t.replace(/\b(\d+)(?:st|nd|rd|th)\b/gi, (m, num) => ordMap[Number(num)] || `${numberToBritishWords(Number(num))}th`);

  // Decades: 1860s, 1940s
  t = t.replace(/\b(1[0-9]|20)(\d0)s\b/g, (_, cen, dec) => {
    const decWords = { '00': 'hundreds', '10': 'tens', '20': 'twenties', '30': 'thirties', '40': 'forties',
      '50': 'fifties', '60': 'sixties', '70': 'seventies', '80': 'eighties', '90': 'nineties' };
    return `${numberToBritishWords(Number(cen))} ${decWords[dec] || dec + 's'}`;
  });

  // Comma-formatted large numbers (e.g. 22,000 -> twenty-two thousand)
  t = t.replace(/\b(\d{1,3}(?:,\d{3})+)\b/g, (_, n) => numberToBritishWords(Number(n.replace(/,/g, ''))));

  // Years 1000..2099 standing alone
  t = t.replace(/\b(1[0-9]{3}|20[0-9]{2})\b/g, (_, y) => yearToSpoken(y));

  // Remaining integers 1..999
  t = t.replace(/\b(\d{1,3})\b/g, (_, n) => numberToBritishWords(Number(n)));

  return t
    .replace(/\s*&amp;\s*|\s*&\s*/g, ' and ')
    .replace(/\s*—\s*/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
}

const BEATS_BY_LESSON = {
  lesson_1: [
    "Medieval England, c.1250–1500. How did English armies fight before guns ruled the battlefield? <short pause> French knights and crossbowmen clash here with King Edward the Third's disciplined English forces.",
    "Quartered royal English banners rise above foot archers stringing six-foot yew bows. <short pause> Earlier, wealthy knights and heavy cavalry dominated the field. <short pause> By 1500, deadly longbows, pikemen, and early gunpowder siege cannon challenged their monopoly.",
    "Early medieval kings built their armies around mounted knights in chainmail and surcoats. <short pause> Noble lords charged with couched lances on warhorses called destriers. <short pause> Defeated nobles expected ransom payouts rather than death on the field.",
    "Yet cheap yew longbows changed English battle tactics after 1300. <short pause> Forged iron bodkin arrowheads slipped through mail links at two hundred yards. <short pause> Skilled archers loosed ten to fifteen arrows every minute, shattering enemy charges before contact.",
    "After 1320, gunpowder mixed saltpetre, charcoal, and sulphur to crack royal castles. <short pause> Enormous iron bombards like Mons Meg hurled three-hundred-pound stone balls against stone walls. <short pause> Castles that once resisted months of siege could soon be battered open.",
    "Defensive spear walls also proved that humble infantry could stop proud cavalry. <short pause> At Bannockburn in 1314, dense Scottish schiltrons halted charging English horsemen cleanly. <short pause> Knights soon learned to fight on foot beside humble yeomen.",
    "By 1450, English captains joined dismounted knights directly beside massed longbow wings. <short pause> Plate armour replaced chainmail, yet horses remained terribly exposed to arrow storms. <short pause> Kings no longer waited passively while stone castles starved.",
    "Three medieval shifts locked tightly together across these years. <short pause> Mounted knights lost their monopoly as cheap bodkin arrows shredded enemy ranks. <short pause> Meanwhile, massive wrought-iron bombards broke the strongest castle curtain walls.",
    "Think about the balance of change and continuity from 1250 to 1500. <short pause> Weaponry transformed combat through longbows and artillery. <short pause> Infantry grew in status, forcing expensive knights out of the saddle.",
    "Still, noble commanders never lost their grip on army leadership. <short pause> High-born lords held top command, claimed glorious banners, and shaped medieval chivalry. <short pause> Technology reshaped tactics faster than feudal rank broke apart.",
  ],
  lesson_2: [
    "Medieval Kent, beneath the stone keep of Rochester Castle. Royal wars reached deep into peaceful parishes across England. <short pause> Fortress garrisons needed grain, timber carts, and silver coins drawn from nearby farms.",
    "Ragstone towers like Rochester still needed constant soldiers, provisions, and wall repairs. <short pause> Because kings kept no standing peacetime army, raising forces disrupted daily life across shires. <short pause> Taxes, carts, and armed levies flowed out from villages every spring.",
    "At first, feudal homage bound knights to kneel and owe forty days of service. <short pause> Forty days collapsed once overseas wars in France dragged across whole seasons. <short pause> Kings switched to scutage cash taxes and paid indenture contracts with nobles.",
    "With no royal barracks or drill masters, kings ordered townsmen and peasants to train themselves. <short pause> Edward the Third's 1363 archery law forced every able man to practise on Sunday. <short pause> Town butts replaced sports like football, keeping parish skills sharp for war.",
    "Ordinary peasants paid the steepest hidden price for long campaigns abroad. <short pause> Sheriffs used purveyance to buy wheat and wagons at fixed low prices. <short pause> Poll taxes drained silver coins, helping ignite the 1381 Peasants' Revolt.",
    "Civilians on the Scottish border or the French coast suffered worst of all. <short pause> Raiders burned crops and carried out fast chevauchée terror strikes. <short pause> Yet garrison towns like Caernarfon built stout walls using local murage tolls.",
    "Recruitment and civilian life stayed tightly bound together throughout medieval centuries. <short pause> Written indenture contracts paid nobles, while parish laws forced villagers to train. <short pause> Meanwhile, royal fortresses like Dover Castle guarded vital Channel supply routes.",
    "Think back across the entire period from 1250 to 1500. <short pause> No permanent barracks yet existed, so villages and parish musters filled the gap. <short pause> Feudal duty gave way to paid contracts as armies stayed longer overseas.",
    "War fell lightly on merchants selling bows, ale, and armour inside thriving guilds. <short pause> It crushed poor border villages hit by tax collectors and raiding armies. <short pause> For ordinary families, war meant Sunday bows, seized carts, and heavy coin.",
    "Across 250 years, feudal knight service gave way to written pay contracts and 6d daily infantry wages. <short pause> Sunday parish archery kept skills alive, while heavy taxes and raids left deep scars on ordinary villages.",
  ],
  lesson_3: [
    "Falkirk, central Scotland, 22 July 1298. Fierce combat here tested whether proud English knights could smash Scottish peasants. <short pause> Ten months after an embarrassing defeat, King Edward the First marched north for revenge.",
    "Chargers lowered long lances beneath royal pennants across soft Scottish moorland. <short pause> Edward brought feudal barons and thousands of Welsh foot archers to crush resistance. <short pause> Standing uphill behind a muddy marsh waited William Wallace's outnumbered infantry host.",
    "Just ten months earlier in September 1297, Wallace had ambushed English troops at Stirling Bridge. <short pause> Narrow timber planking trapped half the English army over the freezing River Forth. <short pause> That shock triumph taught Wallace to trust tight defensive infantry against careless cavalry.",
    "At Falkirk, Wallace arranged four thick circular spear walls called schiltrons. <short pause> Dense twelve-foot ash pikes locked outward into spiky wooden hedgehogs. <short pause> Scottish noble horsemen fled the field immediately, abandoning ordinary spearmen to fight alone.",
    "First, English cavalry waves crashed vainly against Wallace's bristling pike walls and stalled. <short pause> Impatient barons lost horses and men until Edward the First reined them back. <short pause> With cool discipline, the king brought forward his decisive trump card.",
    "Trained in south Wales, Edward's archers stepped forward with six-foot yew bows. <short pause> Unlike cavalry, longbowmen loosed storms of armour-piercing arrows straight over Scottish pikes. <short pause> Tight schiltron formations could not dodge or break ranks to chase nimble bowmen.",
    "Once falling bodies punched wide gaps in the spear rings, Edward ordered his knights forward. <short pause> Combined arms of ranged arrows and heavy horse smashed the broken Scottish lines. <short pause> Over 2,000 Scots fell across the marshy slopes before dusk.",
    "Three forces explain Edward's decisive win on 22 July 1298. <short pause> Wallace chose wise marshland terrain, yet Scottish cavalry fled early without covering flanks. <short pause> William Wallace's monument in Scotland still recalls that bitter, stubborn stand.",
    "Compare Stirling Bridge with Falkirk to spot why combined arms proved unstoppable. <short pause> Unassisted knights failed at both battles when attacking prepared infantry head-on. <short pause> Only when Edward mixed patient command with Welsh longbows did resistance break.",
    "Over 2,000 Scots died at Falkirk, and Wallace went on the run until 1305. <short pause> Yet Scottish resistance survived, and English kings learned never to leave archers behind. <short pause> Falkirk proved firepower and discipline beat blind chivalry every time.",
  ],
  lesson_4: [
    "Northern France, 25 October 1415. Heavy rain turned fresh ploughland into sticky, ankle-deep mud outside Azincourt. <short pause> Exhausted and vastly outnumbered English troops blocked the mighty French royal army.",
    "St George's cross banners rose over muddy English ranks surrounded by heavy French men-at-arms. <short pause> Weeks earlier, King Henry the Fifth sailed for Normandy with twelve thousand soldiers. <short pause> Disease had cut his weary marching column roughly in half by October.",
    "A brutal autumn siege at watery Harfleur cost Henry thousands of men to dysentery. <short pause> Only around six thousand archers and fifteen hundred men-at-arms staggered northward toward Calais. <short pause> Near the River Somme, twenty-four thousand fresh French knights blocked his escape.",
    "Contemporary writer Thomas Walsingham noted how tattered archers wore little heavy plate armour. <short pause> Four out of five English soldiers held deadly six-foot yew longbows. <short pause> Henry hammered sharp ash stakes forward into the earth to stop horsemen.",
    "French knights wore sixty to eighty pounds of articulated steel plate armour. <short pause> That heavy armour turned muddy slopes between Tramecourt and Azincourt woods into an exhausting trap. <short pause> Thousands pressed forward together so tightly they could barely swing weapons.",
    "Dense woods squeezed the wet Azincourt battlefield down to a narrow bottleneck. <short pause> Modern Azincourt markers stand between those exact woodland belts today. <short pause> Around sixty thousand arrows per minute tore into panicked French riders and horses.",
    "Late in the afternoon, Henry ordered grim executions of captured French prisoners. <short pause> Fearful of a surprise third attack on his baggage, he spared few enemies. <short pause> The chronicle Gesta Henrici Quinti records how ruthlessly survival drove that hour.",
    "Three decisive mechanisms tipped staggering three-to-one odds firmly toward England. <short pause> Narrow woods, deep churned ploughland, and planted stakes ruined France's cavalry charge. <short pause> Shipped across the Channel under royal banners, small English bands conquered chaos.",
    "Consider why outnumbered troops crushed France on St Crispin's Day. <short pause> Henry V matched his 60,000 arrows per minute straight to narrow muddy ground. <short pause> Aristocratic French pride ignored terrain, crushing knights inside their own crowded columns.",
    "Thousands of French nobles died or fell captive while English losses stayed tiny. <short pause> Agincourt marked the glowing peak of England's medieval yew longbow supremacy. <short pause> Within one generation, French royal artillery would force English rule out forever.",
  ],
  lesson_5: [
    "Early modern England, c.1500–1700. Gunpowder finally pushed wooden bows off European battlefields after centuries of pride. <short pause> Jacob de Gheyn's 1607 drill book shows every step of the new musketeer trade.",
    "First came a glowing slow-burning match cord coiled carefully between gloved fingers. <short pause> Every early modern shot demanded black powder, heavy lead ball, and calm nerve. <short pause> Let us trace how firearms, pikes, and brass cannon rebuilt combat.",
    "Early Tudor generals still prized fast wooden longbows well into the 1590s. <short pause> Clumsy matchlock muskets jammed in rain, glowed at night, and loaded dangerously slowly. <short pause> Only by 1600 did trained firearm squads dominate English field warfare completely.",
    "Slow musketeers faced instant slaughter from enemy horsemen unless protected during reloading. <short pause> Generals grouped muskets inside square formations guarded by tall sixteen-foot ash pikes. <short pause> This fierce pike-and-shot square stayed Europe's battle backbone for over a century.",
    "Heavy stone-smashing siege bombards also gave way to nimble mobile bronze field guns. <short pause> Mounted on sturdy spoked wooden carriages, light cannon rolled straight into battle lines. <short pause> Brass ordnance hammered dense enemy pike blocks from half a mile away.",
    "Cavalry adapted swiftly too as deadly gunpowder shot pierced costly steel plate. <short pause> Horsemen tossed aside medieval leg armour for tough leather buff coats and helmets. <short pause> Fast mounted dragoons even galloped ahead with guns, then dismounted to shoot.",
    "Just before 1700, two inventions killed the heavy sixteen-foot pike forever. <short pause> Spring-fired flintlocks ditched slow matches, firing fast with one sharp flint spark. <short pause> Socket bayonets clipped onto gun muzzles, turning every musketeer into his own pikeman.",
    "Three technological leaps reshaped combat between 1500 and 1700. <short pause> Heavy matchlocks evolved into rapid flintlocks, pikes vanished, and field cannon joined the line. <short pause> Harquebusier lobster-tail helmets guarded cavalry riders through fierce seventeenth-century charges.",
    "Pull these fast two centuries together to spot both deep change and tradition. <short pause> Firepower ended the medieval bow and shrank expensive armour across infantry and horse. <short pause> Moreover, William the Third's wars finally locked in a permanent peacetime regular army.",
    "By 1700, trained lines of redcoats fired coordinated volleys without waiting for war. <short pause> Socket bayonets, bronze cannon, and flintlocks set Britain's template for empire armies. <short pause> Warfare had left medieval feudal bands far behind for good.",
  ],
  lesson_6: [
    "England, mid-Civil War, 1645. Out of bitter conflict came Britain's first modern paid army. <short pause> Thick powder smoke rolls around trained redcoats holding their ranks calmly under fire.",
    "Trained pikemen and redcoated musketeers kept tight ranks amidst choking gunfire. <short pause> Before 1645, amateur county squads struggled to outlast harsh winter campaigns. <short pause> Everything changed once M Ps built one unified fighting force.",
    "Under Elizabeth the First's 1558 Militia Act, counties held quarterly drills. <short pause> Local Lords Lieutenant ran Trained Bands, hating long marches far from home farms. <short pause> When war broke out in 1642, both sides pressed reluctant men.",
    "February 1645 brought the Self-Denying Ordinance banning M Ps from army command. <short pause> Leaders forged 22,000 national redcoats led by Sir Thomas Fairfax and Oliver Cromwell. <short pause> Men won rank by skill, not birth, wearing crisp Venetian red coats.",
    "Strict training under Cromwell's Ironsides transformed heavy horse tactics cleanly. <short pause> Wearing iron lobster-tail pot helmets, disciplined troopers stayed tight on the bit. <short pause> Unlike wild Royalist horse, Ironsides stopped and rallied straight after a charge.",
    "Redcoats tucked tiny booklets like the 1643 Souldiers Pocket Bible inside jackets. <short pause> Chaplains preached fierce discipline while strict courts punished swearing and looting. <short pause> Regular cash wages cut desertion far below starving county bands.",
    "Steady pay and shared wins sparked bold Putney Church debates in 1647. <short pause> Radical soldiers and Levellers argued poor men who fought earned the vote. <short pause> Colonel Rainsborough claimed the poorest man had rights beside rich lords.",
    "Army life changed sharply from 1558 parish drills to 1645 redcoats. <short pause> London's Trained Bands aided Parliament early, yet full-time troops settled the war. <short pause> National central pay replaced chaotic, part-time county bands across England.",
    "Across 1500 to 1700, 22,000 New Model troops set bold new standards. <short pause> Fair wages and skilled generals proved part-timers could never match regular troops. <short pause> Central Westminster taxes funded armies cleanly without leaning on rich nobles.",
    "True, 1660 Restoration kings broke up the army and restored bought ranks. <short pause> Rich men bought commissions again, blocking poor officers for two more centuries. <short pause> Still, permanent paid regiments took root on British soil for good.",
  ],
  lesson_7: [
    "Colchester, Essex, summer 1648. For the first time since the Anarchy, war tore straight across English villages. <short pause> An encirclement of earthen siege trenches starved townspeople inside Colchester for eleven grim weeks.",
    "Jagged Parliamentarian forts and supply ditches sealed every road into the besieged town. <short pause> Roughly one in four adult British men served in arms between 1642 and 1651. <short pause> Almost two hundred thousand Britons died of wounds, typhus, and starvation.",
    "Unlike French wars fought safely abroad, domestic battles disrupted London and shire towns directly. <short pause> Nearly one in four men fought, and roughly ten percent of Britons perished. <short pause> Parliament collected permanent weekly assessments and hated excise taxes on beer and bread.",
    "When army wages fell months behind, both sides took free quarter in homes. <short pause> Soldiers handed angry cottagers worthless paper IOUs for grain, horses, and beds. <short pause> Royalist garrisons like Basing House endured fierce siege bombardment before Parliament stormed it.",
    "Angry printed woodcuts exposed plundering troopers stealing silver, cattle, and village harvests. <short pause> Desperate farmers across Dorset and Wiltshire armed themselves into neutral Clubmen bands. <short pause> Carrying clubs and pitchforks, Clubmen fought off any soldier stealing local sheep.",
    "Great sprawling towns around Whitehall and Westminster faced massive defensive burdens too. <short pause> Thousands of Londoners dug an eighteen-mile earthen ring of ditches and bastions. <short pause> Civilians tore up fields, lost winter food, and paid endless parish taxes.",
    "Heavy artillery bombardments ruined manor houses, parish churches, and bustling trade workshops. <short pause> At Colchester in 1648, hungry citizens even ate dogs, horses, and boiled leather boots. <short pause> Yet gunsmiths, tailors, and ironworks boomed quietly on lucrative state war contracts.",
    "Weigh the three harsh trials that tested ordinary civilians between 1642 and 1651. <short pause> Free quarter ruined farms, siege towns starved, and Charles the First even stood trial in 1649. <short pause> Endless taxation forced unprecedented anger across country roads and cities alike.",
    "Across the entire early modern era, the 1640s brought Britain's darkest domestic toll. <short pause> Ten-fold tax rises and bitter free quarter dwarfed earlier medieval purveyance demands. <short pause> Over 180,000 deaths struck communities directly on English soil.",
    "Yet out of that bitter home agony came modern state power. <short pause> Permanent excise taxes outlived war, turning England into a fiscal military giant. <short pause> Ordinary villagers had sparked both Clubmen resistance and lasting suspicion of domestic armies.",
  ],
  lesson_8: [
    "Naseby ridge, Northamptonshire, 14 June 1645. Parliament's brand-new army faced its first supreme test in open battle. <short pause> High stone markers recall where twelve weeks of drill met veteran Royalist soldiers.",
    "Low rolling hills hid Parliament's fresh redcoats cleanly out of Royalist artillery sight. <short pause> Mocked by Cavaliers as green apprentices, Sir Thomas Fairfax led fourteen thousand troops. <short pause> Outnumbered King Charles the First marched confidently over the brow with nine thousand veterans.",
    "Hedged pastures along Sulby Hedges bordered the entire western edge of the battlefield. <short pause> Fairfax deployed John Okey's nimble dragoons secretly along those thick leafy hedgerows. <short pause> Meanwhile, Parliament's infantry crouched forty yards behind the reverse crest of Mill Hill.",
    "Across the muddy Broad Moor hollow, veteran Cavaliers struck Parliament's line very hard. <short pause> Single pikemen and musketeers fought hand to hand amidst stifling white powder clouds. <short pause> On the western edge, Prince Rupert's cavalry shattered Ireton's horse and charged uphill.",
    "Rather than stopping to help the king's struggling foot soldiers, Rupert made one fatal mistake. <short pause> Galloping straight off the battlefield, Cavaliers looted Parliament's baggage wagons two miles back. <short pause> That classic lack of discipline stripped King Charles of his finest horse.",
    "Across the opposite flank, Oliver Cromwell's lobster-helmeted Ironsides showed total self-control. <short pause> Crushing Langdale's horse, Cromwell halted half his troops cleanly instead of chasing. <short pause> His disciplined horsemen wheeled sharply inward straight onto King Charles's exposed infantry flanks.",
    "When Rupert finally straggled back across empty grass, the battle was over. <short pause> Cavaliers watched Okey's dragoons fire into their flanks as Fairfax swept the field. <short pause> Captured baggage wagons surrendered the king's private letters, sealed before his 1649 death warrant.",
    "Three decisive forces won Parliament the Crown's last main field army at Naseby. <short pause> Hidden behind a reverse slope, Fairfax and Cromwell combined terrain, discipline, and patience. <short pause> Rupert's greedy gallop doomed a smaller Royalist army fighting in the open.",
    "Assess the verdict across Broad Moor on 14 June 1645. <short pause> Naseby proved regular pay and strict drill beat brave but undisciplined Cavaliers. <short pause> Cromwell's 3,600 Ironsides captured 5,000 prisoners and smashed Charles's last major field host.",
    "Parliament published Charles's captured correspondence to expose royal plots with foreign armies. <short pause> Although Charles escaped the field alive, he could never rebuild a winning army again. <short pause> Within four years, Parliament put the king on trial and reshaped Britain.",
  ],
  lesson_9: [
    "The Royal Arsenal at Woolwich, Victorian Britain. Factories made war a precise machine trade between 1700 and 1900. <short pause> Brick workshops beside the Thames forged rifled steel guns on a huge scale.",
    "Inside Cannon House at Woolwich, steam power replaced slow blacksmith handwork. <short pause> Machines bored heavy steel barrels to exact fractions of an inch cleanly. <short pause> Steam power and precision mills changed battlefield danger across two continents.",
    "For over a century after 1700, soldiers trusted rough smoothbore Brown Bess muskets. <short pause> After 1851, Minié bullets gripped spiralled rifle grooves inside new Enfield locks. <short pause> Dead-on range jumped fast from eighty yards to well past nine hundred.",
    "Workers at Enfield Lock turned out standard Pattern 1853 rifles using steam lathes. <short pause> Brass rounds, Martini-Henry breech-loaders, and smokeless Lee-Metford guns soon came next. <short pause> Troops could lie flat and reload fast without white smoke giving them away.",
    "Big guns leaped ahead under Newcastle engineer Sir William Armstrong after 1858. <short pause> Rifled iron breech-loaders fired sharp explosive shells over two full miles. <short pause> Heavy siege guns smashed old stone forts, turning fields into deep craters.",
    "Steam trains moved heavy shells far faster than slow medieval ox carts. <short pause> Built in winter 1855, the Balaclava railway hauled guns up steep Crimean cliffs. <short pause> Telegraph wires flashed urgent army news back to London in mere hours.",
    "In 1884, Hiram Maxim built Britain's deadliest nineteenth-century firearm invention. <short pause> Water cooling let one brass barrel fire six hundred rounds every minute. <short pause> Maxim guns ended tight foot charges and bright red battle coats forever.",
    "Factory gauges, steam railways, and machine guns remade Victorian war completely. <short pause> Endless rows of shells turned whole home factories into war engines. <short pause> By 1900, lone bravery bowed down before mass machine firepower.",
    "Think across the whole industrial age from 1700 to 1900. <short pause> Slow smoothbores gave way to Lee-Metford rifles and fast breech-loading field guns. <short pause> Trains hauled shells while telegraph wires brought news straight to morning papers.",
    "Gone were the proud scarlet redcoats shoulder to shoulder under open flags. <short pause> Facing smokeless Maxim fire by 1900, British soldiers wore drab khaki and dug trenches. <short pause> Factory might had built the harsh tools of 1914.",
  ],
  lesson_10: [
    "Crimea, 1855. Packed inside a dusty horse-drawn wagon, pioneer photographer Roger Fenton changed news forever. <short pause> Heavy glass plates brought raw foreign war home to British parlours.",
    "Inside his hot darkroom van, chemicals coated wet glass plates swiftly. <short pause> Long waits forced weary soldiers to hold still while lenses clicked shut. <short pause> Photos and telegraph wires ended state silence over camp suffering.",
    "For years, rich generals controlled news through rosy private letters home. <short pause> In 1854, W.H. Russell of The Times exposed filthy camps and cold Scutari wards. <short pause> Readers gasped when William Simpson's prints matched Russell's grim reports.",
    "To calm public anger, London sent Fenton to shoot neat, hopeful scenes. <short pause> Even without dead bodies, his bleak valley full of cannonballs shocked drawing rooms. <short pause> Voters began calling generals to account for how they fed troops.",
    "Yet Britain fought few home wars, trusting the Royal Navy to guard coasts. <short pause> Rich men still bought officer ranks, while poor men signed on for twenty-one years. <short pause> Troops outside Balaclava paid a cruel price for weak noble leadership.",
    "Outrage drove War Chief Edward Cardwell to reform the army between 1868 and 1881. <short pause> Cardwell banned peacetime floggings, cut service terms to six years, and ended bought ranks in 1871. <short pause> Linking new units to county towns quietly raised soldier pride at home.",
    "By the 1899 Boer War, small pocket cameras slipped past strict army censors. <short pause> Raw wash sketches and press shots showed khaki troops pinned in dry trenches. <short pause> Worse still, forty percent of city volunteers failed basic Boer War health checks.",
    "Single-needle telegraphs rushed fresh battle news straight to London newsrooms overnight. <short pause> Russell's bold Times reports paired with Fenton's lens forced huge Victorian reforms. <short pause> Distant blunders could no longer hide behind polite letters.",
    "Trace the broad social change from Waterloo right up to 1900. <short pause> Early wars saw poor redcoats flogged beneath rich lords who bought their rank. <short pause> Honest reporting cracked that closed club open inside one short lifetime.",
    "Cardwell's 1871 laws replaced bought rank with fair tests and local links. <short pause> Better barracks, shorter terms, and ending branding restored pride to soldiers. <short pause> Ordinary working men earned greater respect when marching off to serve.",
  ],
  lesson_11: [
    "Mont Saint Jean ridge near Waterloo, 18 June 1815. Napoleon Bonaparte sought one last gamble to crush Britain's coalition army. <short pause> William Sadler's dramatic painting captures British squares roaring back inside thick gunpowder smoke.",
    "Flames tore across distant châteaux while tired redcoats fired desperate musket volleys in front. <short pause> Duke of Wellington fielded sixty-eight thousand mixed British, Dutch, and German soldiers. <short pause> Standing uphill, he waited desperately for Blücher's Prussian allies against seventy-two thousand French troops.",
    "Wellington chose every yard of Waterloo ground with cool mathematical care. <short pause> His infantry sheltered behind the reverse slope, hiding neatly from Napoleon's grand cannon battery. <short pause> Below, tough garrisons inside Hougoumont and La Haye Sainte soaked up massive French assaults.",
    "Around two o'clock, massive French columns marched toward Wellington's thin line. <short pause> Uxbridge hurled Britain's Heavy Cavalry, including the Royal Scots Greys, downhill in shock waves. <short pause> Charging too far into cannon cost heavy British lives, yet saved the ridge cleanly.",
    "Mistakenly thinking Wellington was retreating, Marshal Ney launched unsupported French cavalry uphill at four o'clock. <short pause> Forming twenty tight hollow squares bristling with steel bayonets, allied foot held firm. <short pause> Trapped horses swerved blindly past unbreakable British walls while artillery cut them down.",
    "Remember how early nineteenth-century infantry fought with cumbersome smoothbore flintlock muskets. <short pause> Soldiers stood upright shoulder to shoulder firing barely three shots a minute across smoke. <short pause> Only fierce hollow square discipline saved foot soldiers when heavy horsemen attacked.",
    "Napoleon lost because he delayed attacking until 11:30 a.m. over wet mud. <short pause> Worse, Marshal Grouchy chased the wrong trail with thirty-three thousand missing French soldiers. <short pause> By dusk, Prussian soldiers smashed France's right flank at Plancenoit, crushing Napoleon's Imperial Guard.",
    "After 1815, rifled breech-loaders like Sir William Armstrong's guns soon retired smoothbore tactics. <short pause> Yet at Waterloo, solid bayonets, fortified farms, and Prussian support won the day. <short pause> Wellington turned defensive slope and steady nerves into lasting military legend.",
    "Pull together all three causes explaining Napoleon's final defeat on 18 June 1815. <short pause> Wellington's reverse slope and hollow squares absorbed hours of hammering French blows. <short pause> Meanwhile, Blücher arrived with roughly 50,000 Prussians to break France's eastern flank.",
    "Napoleon waited too long over muddy ground and lost thirty-three thousand troops under Grouchy. <short pause> Victory ended twenty-two years of bitter European conflict at terrifying human cost. <short pause> Within decades, however, rifled firepower made tight upright Waterloo squares lethal suicide.",
  ],
  lesson_12: [
    "Balaclava, Crimea, 25 October 1854. Amidst chaotic docks, one noble blunder made Balaclava infamous in Britain. <short pause> William Simpson's print shows the Light Brigade riding straight toward Russian guns.",
    "Blue and red riders surged down a narrow valley ringed by Russian cannon. <short pause> In twenty minutes, one third of Britain's finest cavalry horses lay dead. <short pause> Why did noble officers send men charging into the Valley of Death?",
    "Everything turned on holding Balaclava's tight steep harbour just south of Sevastopol. <short pause> Ship masts crowded that one dock landing food, coats, and shells for the siege. <short pause> On 25 October, twenty-five thousand Russians stormed nearby hills and took British guns.",
    "Earlier that morning, two sharp wins actually saved Balaclava's supply port cleanly. <short pause> Campbell's 93rd Highlanders formed a Thin Red Line, breaking horse with Minié rifles. <short pause> Then the Heavy Brigade charged uphill and drove back two thousand Russian riders.",
    "Next came dark tragedy born straight out of bought rank and cold pride. <short pause> Chief commander Lord Raglan scribbled unclear notes from a high cliff far above. <short pause> Bitter rivals Lord Lucan and Lord Cardigan barely spoke one polite word.",
    "Furious courier Captain Nolan gave Raglan's unclear note and pointed down the wrong valley. <short pause> Lord Cardigan led 673 riders straight into crossfire across that open funnel. <short pause> Cannon raked both flanks of their lines while Nolan fell dead fast.",
    "A handful cut straight through Russian guns before limping slowly back uphill. <short pause> Worse hit that winter: mud traps left soldiers freezing in thin summer tents. <short pause> British anger soon turned hard on incompetent lords who had bought ranks.",
    "Months later, British engineers laid the Balaclava railway uphill to rescue camp supplies. <short pause> Train tracks showed Balaclava needed solid planning, not gentlemen buying command. <short pause> Brave troopers fought hard, yet weak command nearly lost the whole dock.",
    "Hold both sides of Balaclava's harsh verdict closely together in mind. <short pause> Campbell's 93rd proved Minié rifles could stop horse charges in two thin ranks. <short pause> Yet Cardigan's doomed charge of 673 riders exposed deadly flaws in bought ranks.",
    "Shocked by Raglan's mess and winter hunger, M Ps listened to loud public press. <short pause> Within seventeen years, Edward Cardwell banned rank purchase and launched merit tests. <short pause> Out of Balaclava's smoke grew Britain's modern professional army.",
  ],
  lesson_13: [
    "Western Front tank trials, 1917. Machine guns and wire trapped armies in bloody trench deadlock. <short pause> British engineers fought back with riveted steel giants like this Mark Four tank.",
    "Wide steel tracks rolled cleanly over deep mud trenches where horses died fast. <short pause> After 1900, science transformed war beyond anything old generals had seen. <short pause> From radar masts to smart drones, combat grew ever more technical.",
    "In World War One, Vickers machine guns fired six hundred rounds every minute. <short pause> Paired with thick wire and heavy shells, machine guns froze whole fronts still. <short pause> Engineers built tanks, mortars, gas hoods, and spotter planes to break stalemate.",
    "By 1940, hidden radio waves carried war straight up into British skies. <short pause> Tall steel Chain Home radar masts spotted Nazi bombers across the sea. <short pause> Paired with fast Spitfires, early radar warning won the Battle of Britain.",
    "Machine warfare needed whole army corps of trained technical hands behind lines. <short pause> R A S C fuel trucks and R E M E crews kept divisions rolling across France. <short pause> Codebreakers, mechanics, and radar teams mattered just as much as riflemen.",
    "Then came July 1945: scientists split the atom over Alamogordo desert. <short pause> Fierce mushroom clouds changed Cold War strategy completely overnight. <short pause> Britain fielded hidden Polaris and Trident nuclear submarines as a lasting shield.",
    "Today, pilotless drones fly high above desert towns guided by space satellites. <short pause> Smart laser bombs and G P S cut wide area bombing down sharply. <short pause> Yet heavy tanks still stall fast when cheap hidden bombs blow up roads.",
    "High aerial lens maps from 1917 turned tangled trenches into neat grids. <short pause> Chain Home radar, nuclear subs, and modern drones tied labs right to battlefields. <short pause> High science became the main measure of British battle edge.",
    "Trace this dizzying modern sweep from 1900 right through to today. <short pause> As machines replaced warhorses, modern forces grew smaller, sharper, and far costlier. <short pause> Trident and Polaris kept giant great-power wars off European soil.",
    "Still, one hard truth lived on from Flanders mud to Iraq alleys. <short pause> Stealth jets and drones can smash field armies, yet cannot hold streets alone. <short pause> Ground foot patrols still carry heavy human risk every single day.",
  ],
  lesson_14: [
    "London, August 1914. As Europe slid into total war, cheering men lined recruiting streets. <short pause> Clerks and dockers queued in straw hats before long trenches claimed a generation.",
    "Over two and a half million men volunteered to join Pals battalions before 1916. <short pause> Soon, monstrous Somme losses forced M Ps to end free choice for good. <short pause> Total war would bind men, women, and children under tight state laws.",
    "Lord Kitchener's bold street posters pushed intense social pressure across town halls. <short pause> By January 1916, falling sign-ups forced Britain's first Military Service draft act. <short pause> Yet by 1960, peacetime National Service ended to bring back volunteer armies.",
    "In World War One, sixteen thousand five hundred conscientious objectors refused combat. <short pause> Harsh tribunals locked strict refusers on bread and water inside bleak stone cells. <short pause> By World War Two, 60,000 objectors mostly took farm, clinic, or rescue work.",
    "Meanwhile, total war reshaped British women's working lives on a vast scale. <short pause> Almost nine hundred thousand World War One munitionettes faced T N T fume risks daily. <short pause> In 1941, laws drafted single women, while Princess Elizabeth trained as a mechanic.",
    "Across both World Wars, Whitehall ran life via DORA, blackouts, and food rationing. <short pause> Later, stark Cold War leaflets like Protect and Survive bred deep dread at home. <short pause> Families saw brick walls gave weak shelter against giant hydrogen blasts.",
    "Deep nuclear dread sparked huge C N D marches from Aldermaston to London. <short pause> Later, twenty-four-hour television screens turned citizens against far-off wars live on air. <short pause> Over a million people marched in London in 2003 to try stopping war.",
    "Even 1915 Zeppelin posters proved air raids hit civilians just like frontline troops. <short pause> From 1916 quarry camps to C N D marches, war touched every British home. <short pause> No citizen escaped the long reach of wartime law.",
    "Trace Britain's changing citizen pact right across the entire twentieth century. <short pause> In 1916, M Ps sent young men to trenches under stiff wartime rules. <short pause> Slowly, 60,000 World War Two objectors won fairer boards as women ran heavy plants.",
    "When National Service closed in 1960, Britain rebuilt an all-volunteer force. <short pause> Television cameras replaced quiet press control, sparking loud protest over every foreign crisis. <short pause> Voters no longer bowed to war plans without raising hard public doubts.",
  ],
  lesson_15: [
    "The Somme sector, northern France, 1916. Wounded British soldiers lie along muddy roads beside smashed supply lorries. <short pause> On 1 July 1916, the British Army endured the bloodiest single day in its history.",
    "Ordered out across cratered chalk ridges, Kitchener's civilian Pals walked straight into hidden wire. <short pause> Mud, blood, and smashed wagons lined routes back from No Man's Land all summer. <short pause> How did careful British planning turn into catastrophic slaughter within hours?",
    "Sir Douglas Haig launched the Somme early to pull German pressure away from French Verdun. <short pause> Weeks of artillery fired 1.5 million shells across the ridge, yet thirty percent failed. <short pause> Worse, detonating Hawthorn Ridge mine at 7:20 a.m. woke German bunker defenders ten minutes early.",
    "British artillery shells used faulty shrapnel fuzes instead of heavy explosive nose-caps. <short pause> Barbed wire stayed tangled while forty-foot deep German chalk dugouts survived unharmed. <short pause> Carrying sixty-six-pound packs, slow lines lost 57,470 casualties, including 19,240 killed on Day One.",
    "Within moments of barrage silence, German gunners dragged machine guns up from chalk tunnels. <short pause> Rapid-fire crews similar to this hooded Vickers gun team swept open slopes ruthlessly. <short pause> Trapped on wire, whole Pals regiments were wiped out before reaching the first trench.",
    "Yet Haig was no stubborn fool ignoring science amidst shocking autumn losses. <short pause> In September at Flers, he rushed Britain's secret Mark One tanks into combat early. <short pause> Creeping artillery barrages kept German heads low directly ahead of advancing foot units.",
    "Soon relentless autumn rain turned broken Somme craters into drowning swamps by October. <short pause> Supply troops hauled fresh ammunition through sucking mud while starving horses collapsed in harness. <short pause> Haig kept grinding battles open until bitter winter froze the front in November.",
    "Sir Edwin Lutyens's towering Thiepval Memorial now lists seventy-two thousand missing Somme soldiers. <short pause> Faulty shells, early mine blasts, and early tanks sit side by side here. <short pause> July catastrophe taught hard survival lessons that shaped future British victory.",
    "Weigh the fierce historical debate over Haig and 57,470 casualties on 1 July 1916. <short pause> Without working trench radios, rigid timetables chained men to suicidal walking waves. <short pause> Hundreds of thousands died across 141 agonising days for six miles of mud.",
    "Yet balanced historians see vital stepping stones beneath Somme tragedy toward final 1918 triumph. <short pause> Britain saved France at Verdun, bled Germany's veteran army dry, and perfected creeping barrages. <short pause> Combined arms of tanks, planes, and artillery finally broke open the Western Front.",
  ],
  lesson_16: [
    "Southern Iraq, March 2003. Two centuries of machine war ended in digital high-tech combat. <short pause> A wrecked Iraqi battle tank sits beside desert roads with open steel hatches.",
    "On 20 March 2003, forty-six thousand volunteer British troops joined American forces hitting Iraq. <short pause> Claiming Saddam Hussein hid lethal weapons, allied armies took Baghdad in weeks. <short pause> Yet high-tech warfare soon hit sharp limits once regular troops fled.",
    "Coalition air supremacy opened cleanly in pitch-black night desert skies. <short pause> Black F-117 Nighthawk stealth jets slipped straight past enemy radar screens unseen. <short pause> Guided from space by G P S, smart bombs hit targets within yards.",
    "In days, Iraqi tank units broke while soldiers marched down dusty city streets. <short pause> Live television news crews rode beside tanks, streaming war non-stop round the clock. <short pause> Early British losses stayed tiny beside twentieth-century trench massacres.",
    "Back home, live television tore away Whitehall's old shield of tight wartime control. <short pause> Over one million marched through London streets on 15 February 2003. <short pause> Finding zero hidden chemical arms sparked deep public anger at British leaders.",
    "Once Iraq's old army broke up, smart stealth jets could not guard towns. <short pause> British foot patrols walked down narrow southern streets under fierce sniper fire. <short pause> Small guerrilla fighters turned big steel tanks into slow targets inside slums.",
    "Hidden fighters beat high-cost satellites using cheap phones and buried roadside bombs. <short pause> British E O D squads sent tracked robots out to defuse hidden wired bombs. <short pause> Slowly, 179 British troops died before final forces pulled out home.",
    "Later wars saw remote Reaper drones scan towns from miles up in clouds. <short pause> Stealth raids, London marches, and bomb robots expose modern war's sharp limits. <short pause> Street ambush still proved able to stall mighty modern forces.",
    "Look across the finish line of Britain's long story of war and society. <short pause> Paid specialist troops toppled Saddam's army in three fast desert weeks. <short pause> Still, 179 British deaths proved guerrilla fighters can wear down smart power.",
    "Compare Agincourt's muddy yew archers with Baghdad drone skies and home news protests. <short pause> Science shrank field army size while raising public voices back at home. <short pause> War now plays out live in living rooms across the whole globe.",
  ],
  lesson_17: [
    "London, September 1939. War reached London homes before a single German bomb ever dropped. <short pause> Young schoolchildren crowd station rails holding neat name tags and cloth bundles.",
    "Whitehall launched Operation Pied Piper days before Britain declared war on Germany. <short pause> Roughly 600,000 mothers and pupils left London by train for rural country towns. <short pause> Planners feared German raids would smash the capital in the first week.",
    "Why did Berlin view London as Britain's weakest open target? <short pause> Silver bends along the Thames acted like a bright moonlit guide for night pilots. <short pause> Crowded East End docks handled over forty percent of Britain's food ships.",
    "High above rooftops, silver barrage balloons hung on wires to block dive-bombers. <short pause> Across three days, Operation Pied Piper moved 1.5 million Britons out of towns. <short pause> Nearly 600,000 left London, though country stays often shocked rich and poor hosts alike.",
    "Experts warned gas raids could kill two hundred thousand Londoners in one week. <short pause> Britain made thirty-eight million cardboard-boxed masks for strict town drills. <short pause> Pupils practised wearing eerie rubber masks outdoors long before sirens rang out.",
    "Two million homes got curved steel Anderson shelters sunk four feet into earth. <short pause> Soil mounds saved lives in suburbs, yet East End clay filled pits with rain. <short pause> Tight dockland streets lacked back gardens, leaving poor homes badly exposed.",
    "When raids stayed quiet during 1939, half of London's children came home fast. <short pause> State posters begged mothers to keep sons and daughters safe in country villages. <short pause> Worse still, cheap brick street shelters collapsed hard once big blasts hit near.",
    "Across busy rail platforms, friendly police checked children's luggage tags in 1939. <short pause> Exposed docks, hasty trains, and wet clay pits shaped London's early test. <short pause> Planners feared poison gas most, yet missed deep working-class shelter gaps.",
    "Judge how ready London stood when war began in autumn 1939. <short pause> State files prove Whitehall pushed balloons, gas masks, and evacuation trains fast. <short pause> Still, wet clay yards and weak street brickwork left glaring early gaps.",
    "Keep in mind what cheerful evacuation posters quietly hid from home readers. <short pause> Homesickness, odd country rules, and class friction drew children straight back to London. <short pause> Checking personal letters reveals deep fear across London before September 1940.",
  ],
  lesson_18: [
    "London docks, September 1940. Five years of aerial terror transformed London streets into scarred wartime front lines. <short pause> An Auxiliary Fire Service pump parks beside torn steel girders and smoking masonry.",
    "Smashing fire engines and burst water mains forced heroic crews to improvise beneath falling rubble. <short pause> After failing in the Battle of Britain, Hitler turned the Luftwaffe onto cities. <short pause> On 7 September 1940, Black Saturday set dockland streets ablaze for months.",
    "Across Stepney, Poplar, and Bermondsey, three hundred German bombers targeted crowded timber wharves and warehouses. <short pause> Pilots mixed giant high-explosive bombs alongside thousands of tiny one-kilogram magnesium incendiaries. <short pause> Blazing fires guided follow-up waves mile after mile across the night capital.",
    "For fifty-seven consecutive nights, auxiliary firefighters battled blazing streets without regular breaks or enough water. <short pause> On 29 December 1940, incendiary raids sparked a Second Great Fire around St Paul's. <short pause> Yet civic lifelines kept London running despite over 30,000 deaths and 116,000 destroyed homes.",
    "Behind firelines worked unpaid A R P wardens patrolling pitch-black lanes in tin helmets. <short pause> Wardens checked blackout curtains, guided rescue teams, and poured sweet tea beside ruined cellars. <short pause> Total London raids eventually flattened over one million houses across the capital.",
    "Just weeks after D-Day in June 1944, noisy unmanned V1 flying bombs struck again. <short pause> Around 2,400 pilotless Doodlebugs droned across Kent before cutting out abruptly above crowded homes. <short pause> Starting near Bethnal Green on 13 June, terror returned for anxious summer months.",
    "Worse followed on 8 September 1944 when supersonic V2 rockets fell straight down from space. <short pause> Racing at 3,500 miles per hour, silent rockets hit faster than warning sirens could sound. <short pause> One blast tore open Deptford Woolworths on 25 November, killing 168 shoppers instantly.",
    "Black Saturday smoke towers behind Tower Bridge still capture that terrifying September assault. <short pause> From 1940 firestorms through buzzing V1s to supersonic V2s, attack methods shifted relentlessly. <short pause> Yet emergency responders adapted swiftly across four grinding years of air attack.",
    "Step across the full 1940 to 1945 toll: over 30,000 Londoners killed under fire. <short pause> Around 2,400 V1s and 3,500 mile-per-hour V2 blasts hammered suburbs right to spring 1945. <short pause> Calm clean-up scenes confirm massive destruction while quietly masking raw shock behind order.",
    "Smart historians always ask what calm official camera frames choose not to display. <short pause> Delayed V2 shock trauma and blackout street disasters stayed hidden behind wartime press rules. <short pause> Checking Deptford inquests and Home Office logs uncovers London's true hidden cost.",
  ],
  lesson_19: [
    "Aldwych Underground station, autumn 1940. Ordinary people forced shelter change by seizing deep Tube lines. <short pause> Blankets stretch down curved platform tiles inches from live steel tracks.",
    "Folded coats and beds ran along damp Tube tunnels deep beneath streets. <short pause> Whitehall shut station gates early, fearing deep-bunker laziness among workers. <short pause> East End crowds ignored bans, bought three-halfpenny tickets, and stayed all night.",
    "Locals ran their own tight shelter life beneath Stepney basement wine vaults too. <short pause> Up to fourteen thousand shared the Fruit and Wool Exchange under Mickey Davis. <short pause> Marshals signed families in and pressed Lord Horder's team to fix toilets and health.",
    "Grim school hits proved poor streets needed safe deep shelters without delay. <short pause> On 10 September 1940, over six hundred homeless locals waited inside South Hallsville School. <short pause> Council rescue buses missed their time before one bomb crushed the hall.",
    "Worse loss struck Bethnal Green Tube station steps on 3 March 1943. <short pause> Loud new Zed-battery rocket blasts scared crowds rushing down damp dark stairs. <short pause> In seconds, 173 men, women, and children died crushed in one awful jam.",
    "Anger over rich guests dining safely beneath the Savoy pushed ministers hard. <short pause> By 1941, strong steel Morrison table shelters kept families safe inside front rooms. <short pause> Steel crush bars were also bolted along dark Tube stairs nationwide.",
    "Across 79 Tube stations, people power turned damp platforms into lively night towns. <short pause> W V S crews pushed hot tea carts past nurses and new steel bunks. <short pause> Nearly 177,000 sleepers proved bold protests forced ministers to save lives.",
    "Home Security bomb maps prove working East End streets bore the worst hits. <short pause> From Stepney's arches to Bethnal Green steps and hot tea, shelters grew safer. <short pause> Everyday grit forced leaders to meet real working-class needs underground.",
    "Read late-1940 Tube photos with a sharp eye for official spin. <short pause> State cameras snapped tidy bunks after ministers gave way, hiding earlier chaos. <short pause> Public dirt and citizen grit had dragged Whitehall kicking into action.",
    "Press rules hid true loss totals at South Hallsville and Bethnal Green for years. <short pause> Reading Lord Horder's files and Dunne's report unlocks those hidden tragedies. <short pause> Pairing neat photos with health files brings out the real tunnel story.",
  ],
  lesson_20: [
    "Balham High Road, South London, 14 October 1940. Myth claims Londoners breezed through bombs with carefree smiles. <short pause> Seeing Number 88 double-decker bus wedged nose-down inside a flooded street crater shatters that fairy tale.",
    "A giant high-explosive bomb tore street tarmac open straight into a busy Tube tunnel below. <short pause> Fractured water mains flooded sleeping platforms underground, drowning sixty-six trapped shelterers in darkness. <short pause> Somehow London commuters carried on getting to work through mud, glass, and chaos.",
    "Every evening at dusk, strict blackout rules plunged capital streets into dangerous darkness. <short pause> White paint stripes along pavement kerbs guided stumbling shoppers across unlit crossings at night. <short pause> Road accidents killed around 9,169 Britons during 1940 alone, before drivers adapted safely.",
    "Car headlamps wore slotted metal masks reducing night beams to narrow ground slits. <short pause> While the Bank of England shipped gold to Canada, typists climbed past bomb cordons daily. <short pause> Small shopkeepers chalked dry jokes onto shuttered wood saying More Open Than Usual.",
    "Whitehall closed cinemas on war outbreak, yet reopened London venues just days later in September. <short pause> Packed open street gatherings, the Windmill Theatre, and Myra Hess's concerts raised spirits steadily. <short pause> Cricket matches at Lord's paused cleanly when raiders flew past, then resumed cleanly.",
    "Swiss Cottage Tube station buzzed with tired families chatting warmly across three-tier steel bunks. <short pause> Yet leisure still carried grim risk: a bomb at Café de Paris killed thirty-four in 1941. <short pause> Shared community warmth underground eased exhaustion without erasing real danger upstairs.",
    "Inside Holland House's burned-out library, three hatted readers calmly browsed surviving shelves beneath fallen beams. <short pause> Pre-war doctors had stocked giant neurosis hospitals fearing mass mental collapse under raids. <short pause> Instead, factories hit strong war targets even amidst black-market theft and bitter fatigue.",
    "Along bombed Oxford Circus corners, city office workers stepped smartly past wrecked bricks beside red buses. <short pause> Daily commuting, crowded Tube bunks, and quiet library resilience balanced fear with fierce habit. <short pause> Londoners kept working through sleepless nights without breaking.",
    "Test the famous Blitz Spirit myth against real historical scenes from Balham to Stepney. <short pause> Londoners never smiled cheerfully through terror, yet stubborn daily routines held war work steady. <short pause> Pre-war panic forecasts collapsed because ordinary people refused to surrender normal pride.",
    "Dramatic crater photos explain vividly why blackout exhaustion weighed so heavily on tired minds. <short pause> Pairing news snapshots with private Mass Observation diaries catches grumbles alongside steady courage. <short pause> True resilience meant sweating through sleepless grief yet turning up again next morning.",
  ],
  lesson_21: [
    "Buckingham Palace courtyard, September 1940. Did survival depend on strong leaders or garden work? <short pause> King George the Sixth and Queen Elizabeth stepped over palace rubble beside tin-helmeted wardens.",
    "Guards and royal coats stand amid smashed palace glass after raids hit home. <short pause> Palace staff dropped royal escape plans when the King refused to leave. <short pause> Queen Elizabeth said the bombs let her look the East End in the face.",
    "Winston Churchill stayed in Whitehall through raids, flashing bold V-signs to packed crowds. <short pause> His fierce speeches and walks stitched public spirit tight across town. <short pause> Earlier East End jeers died down once leaders shared daily bomb risk.",
    "Five feet of concrete hid Churchill's key nerve room: the Cabinet War Rooms. <short pause> Inside damp map rooms, staff tracked Atlantic food ships night and day. <short pause> Even after bombs wrecked Commons rooms in May 1941, state rule stayed strong.",
    "As U-boats sank food ships, bright Dig for Victory posters urged home farming. <short pause> Garden posters showed kids with spades turning grass lawns into potato rows. <short pause> Ministers urged every home to grow food and beat German sea blockades.",
    "Zero lawn stayed safe once hungry families picked up bright steel forks. <short pause> People dug crisp crop beds across Kensington Gardens, Victoria Park, and Tower moat. <short pause> Nearly one point four million plots fed towns and broke sea starvation.",
    "Locals even cleared bomb craters to plant food in tight East End streets. <short pause> Clubs hauled bricks out with lorries and fed pigs and rabbits on scraps. <short pause> Park workers and city diggers kept Britain fed right through the war.",
    "Tea breaks beside Acton allotment spades capture shared grit driving war endurance on. <short pause> Churchill's concrete war rooms worked right alongside families digging turf for food. <short pause> High leadership and backyard food work leaned tightly upon each other.",
    "Judge this bombed palace shot carefully as a smart piece of state news. <short pause> Palace aides rushed rubble photos to press to win East End trust fast. <short pause> Shared royal danger swung grumbling towns back toward firm unity.",
    "Cheering palace crowds show only the upper layer of London war life. <short pause> Bethnal Green garden notes and Stepney diaries reveal rough daily hard work. <short pause> Together, firm leaders and gritty gardeners carried London cleanly through siege.",
  ],
  lesson_22: [
    "Central London, 1940 to 1945. Colour-coded Bomb Damage Maps close our study of London's Blitz. <short pause> Town clerks painted black and dark purple blocks where bombs flattened entire streets.",
    "Bright ink sorted smashed walls cleanly from cracked glass across every London street. <short pause> How well do war records balance real home feelings against state spin? <short pause> Testing public papers against private notes unlocks sound history.",
    "Why did Germany bomb cities? After stalling in air fights, Hitler hit morale. <short pause> Inside Whitehall, Churchill spoke stern strength behind live B B C microphones. <short pause> Upbeat radio talks spun long nights of terror as proud home grit.",
    "In 1939, the Ministry of Information kept Keep Calm posters locked indoors. <short pause> Stored for dark invasion days, red crown sheets barely reached outdoor walls. <short pause> Meanwhile, tight D-Notice bans hid awful deaths at Bethnal Green.",
    "Three-fold Ministry of Food tracts mixed warm thrift tips with stark shipping counts. <short pause> Pages shared clear recipes alongside urgent calls not to waste scarce bread. <short pause> News rules banned exact bomb sites so enemy crews gained zero targets.",
    "Cute figures like Potato Pete cheered queues beside Pathé news clips mocking raids. <short pause> Cartoons nudged cooks toward home-grown oats when U-boats sank wheat ships. <short pause> Warm jokes often shifted eating habits faster than dry state orders.",
    "Did London buyers reading War Extras really trust every bright press headline? <short pause> Historians check newspaper claims against secret Mass Observation street diaries. <short pause> Honest notebooks catch grumbles, dark fatigue, and fear hid beneath print.",
    "Staged Blitz scenes like The Current Is Carried On blended grit and spin cleanly. <short pause> Official posters expose Whitehall goals, while LCC maps track raw brick loss. <short pause> Pairing both stops students from swallowing neat myths whole.",
    "Come back to the LCC Bomb Damage Map for one clear lesson in method. <short pause> Town engineers kept honest bomb logs since builders needed true facts to rebuild. <short pause> Even so, stone maps never show tired nerves in damp cellars.",
    "Use this golden rule on every war source you face in class. <short pause> One-sided spin still teaches truth once you ask who wrote it and why. <short pause> Pair public posters with Mass Observation diaries, and real London shines clear.",
  ],
};

// Fix eyes-first mislabelled images + ensure 22 unique non-portrait b7 images
const BEAT_IMAGE_PATCHES = {
  lesson_1: {
    b1: { originX: 72, originY: 72, caption: "Fourteenth-century French chronicle miniature showing French knights on the left facing Edward III's dismounted archers and quartered banner." },
    b7: { image: "/images/richard_and_john/l01_b3_knight_service_armour_ms.jpg", caption: "Illuminated manuscript miniature of a medieval knight kneeling in chainmail and surcoat before battle.", compareFixIdx: 0 },
  },
  lesson_2: {
    b3: { caption: "Matthew Paris illumination depicting medieval mailed knights preparing helmets and equipment for royal campaign levies." },
    b4: { caption: "Fourteenth-century Luttrell Psalter scene showing rural farmers whose harvests funded royal purveyance and taxes." },
    b7: { image: "/images/richard_and_john/l03_banner_dover_castle_great_tower.jpg", caption: "Massive twelfth-century stone keep of Dover Castle sustained by medieval taxation, cart levies, and garrison wages." },
  },
  lesson_3: {
    b7: { image: "/images/warfare_british_society/l03_src_b_wallace_statue.jpg", caption: "Victorian bronze statue of William Wallace in Aberdeen honouring Scottish resistance before and after Falkirk (1298)." },
  },
  lesson_4: {
    b1: { originX: 54, originY: 54, caption: "Fifteenth-century French chronicle miniature showing English soldiers wearing St George crosses escorting captured French nobles." },
    b5: { caption: "Stone 1415–2015 memorial rising on the flat Azincourt field bordered by woodland thickets that squeezed French columns." },
    b7: { image: "/images/richard_and_john/l05_b3_crusaders_embarking_ms.jpg", caption: "Medieval manuscript painting of mail-clad forces and knights boarding timber war galleys to campaign overseas." },
  },
  lesson_5: {
    b7: { image: "/images/monarchy_religion_power/museum/museum_04_civil_war_lobster_pot_helmet.jpg", caption: "Seventeenth-century iron harquebusier lobster-tail pot helmet protecting early modern cavalry riders." },
  },
  lesson_6: {
    b2: { caption: "Oil painting depicting seventeenth-century Civil War horsemen and infantry locked in fierce melee." },
    b3: { image: "/images/ks3_mrp/mrp_l4_card_cromwell_at_dunbar_gow.jpg", caption: "Andrew Carrick Gow's painting of Oliver Cromwell's disciplined New Model Army redcoats and cavalry rallying together.", sourceTag: "Tate Britain / PD", sourceMeta: "1886 historical painting (Public Domain)" },
    b7: { image: "/images/migrants_britain/l05_banner_visscher_london_bridge_1616.jpg", caption: "Claes Jansz Visscher's 1616 panorama of London whose Trained Bands marched to defend Parliament before 1645." },
  },
  lesson_7: {
    b3: { caption: "Contemporary seventeenth-century woodcut broadsheet depicting the violent 1645 siege of Basing House." },
    b5: { image: "/images/aqa_elizabethan_england/cinema/c04_agas_map_london_strand.jpg", caption: "Early modern Civitas Londinum map tracing Westminster and London's sprawling streets fortified during Civil War sieges.", sourceTag: "Bibliothèque nationale de France / PD", sourceMeta: "Agas woodcut plan (Public Domain)" },
    b7: { image: "/images/monarchy_religion_power/trial_charles_i_westminster_1649.jpg", caption: "Engraving of King Charles I standing trial inside Westminster Hall in January 1649 after devastating civil wars.", compareImages: [
      { src: "/images/aqa_elizabethan_england/cinema/c04_agas_map_london_strand.jpg", label: "CITY FORTIFIED", sub: "18-mile London ramparts built", tone: "blue" },
      { src: "/images/warfare_british_society/l07_cameo_basing_house.jpg", label: "STORMED HOUSES", sub: "Sieges smashed estates", tone: "red" },
      { src: "/images/warfare_british_society/l07_b3_17c_plunder_broadside.jpg", label: "FREE QUARTER", sub: "Sparked angry Clubmen", tone: "gold" }
    ] },
  },
  lesson_8: {
    b3: { caption: "Seventeenth-century pikeman standing firm from Jacob de Gheyn's drill manual, representing infantry pike squares at Naseby." },
    b6: { image: "/images/monarchy_religion_power/death_warrant_charles_i_1649.jpg", caption: "Original parchment Death Warrant of King Charles I (1649) bearing fifty-nine red wax seals, final outcome of Parliament's Naseby triumph.", sourceTag: "Parliamentary Archives / PD", sourceMeta: "1649 State Record (Public Domain)" },
    b7: { image: "/images/monarchy_religion_power/battle_of_naseby_1645.jpg", caption: "George Cattermole's engraving of New Model Army horsemen and gunners clashing on the ridge at Naseby, 14 June 1645.", compareImages: [
      { src: "/images/warfare_british_society/l08_b4_naseby_field.jpg", label: "SULBY TERRAIN", sub: "Reverse ridge + hedge fire", tone: "blue" },
      { src: "/images/warfare_british_society/l06_b3_lobster_helmet_ironside.jpg", label: "CROMWELL HORSE", sub: "Restrained flank wheel", tone: "green" },
      { src: "/images/monarchy_religion_power/death_warrant_charles_i_1649.jpg", label: "CROWN SHATTERED", sub: "Led directly to 1649 verdict", tone: "gold" }
    ] },
  },
  lesson_9: {
    b0: { caption: "Brick facade of Cannon House (Building 25) at the Royal Arsenal, Woolwich, hub of Victorian ordnance production." },
    b1: { caption: "Building 25 at the Royal Arsenal, Woolwich, where industrial steam power transformed British artillery manufacture." },
    b7: { image: "/images/great_war_part2/gw2_l4_b1_ministry_of_munitions_shells_q30013.jpg", caption: "British factory inspector pacing endless rows of industrially filled artillery shells produced by mass munitions workshops." },
  },
  lesson_10: {
    b2: { caption: "William Simpson's Victorian lithograph revealing cold, overcrowded corridors inside Scutari military hospital during Crimea." },
    b6: { caption: "Richard Caton Woodville's 1899 wash artwork depicting khaki-clad British troops digging trenches under Boer rifle fire." },
    b7: { image: "/images/crime_punishment/cinema/kt3_electric_telegraph_needle.jpg", caption: "Victorian single-needle electric telegraph machine capable of transmitting front-line Crimean news swiftly to London." },
  },
  lesson_11: {
    b2: { caption: "Contemporary bronze sculpture outside Hougoumont farm showing Coldstream Guards forcing closed the splintered courtyard gates in 1815." },
    b7: { image: "/images/warfare_british_society/l09_b1_armstrong_gun.jpg", caption: "Sir William Armstrong's rifled breech-loading steel cannon demonstrating the post-1815 artillery leap beyond Waterloo smoothbores." },
  },
  lesson_12: {
    b7: { image: "/images/warfare_british_society/l09_b4_balaclava_railway_1855.jpg", caption: "Roger Fenton's 1855 photograph of the Grand Crimean Central Railway built up from Balaclava docks after winter famine." },
  },
  lesson_13: {
    b2: { caption: "Australian infantry wearing box gas respirators across churned Western Front mud near Ypres in 1917." },
    b7: { image: "/images/aqa_conflict_ww1/l06_banner_aerial_trenches_loos_1917.jpg", caption: "1917 aerial reconnaissance photograph revealing zigzag Western Front trench webs mapped from aircraft." },
  },
  lesson_14: {
    b4: { caption: "Princess Elizabeth standing in Auxiliary Territorial Service (ATS) uniform beside her military ambulance in 1945." },
    b7: { image: "/images/great_war_part2/gw2_l4_b0_dora_zeppelin_poster_1915.jpg", caption: "1915 First World War recruiting poster warning British civilians of Zeppelin air raids above St Paul's Cathedral." },
  },
  lesson_15: {
    b0: { caption: "Wounded British soldiers resting on stretchers beside a wrecked army supply lorry (Number 13) near the Somme front, 1916." },
    b1: { caption: "Exhausted Somme casualties lying on stretchers along a shattered supply road beside wrecked transport, July 1916." },
    b4: { image: "/images/aqa_conflict_ww1/l06_src_c_vickers_machine_gun_1916.jpg", caption: "British Vickers machine-gun crew wearing anti-gas helmets near Ovillers on the Somme battlefield, July 1916.", sourceTag: "IWM Q 3995 / Crown Exp.", sourceMeta: "1916 Somme Official Photo (PD)" },
    b7: { image: "/images/aqa_conflict_ww1/l07_src_d_thiepval_somme.jpg", caption: "Sir Edwin Lutyens's towering Thiepval Memorial overlooking golden Somme ridges, inscribed with over 72,000 missing soldiers." },
  },
  lesson_16: {
    b0: { caption: "Knocked-out Iraqi T-72 battle tank parked beside southern desert asphalt with open turret hatches, March 2003." },
    b1: { caption: "Abandoned Iraqi T-72 tank sitting with open upper hatches along an Iraqi highway after precision Coalition attacks." },
    b3: { caption: "Armed Iraqi soldiers carrying national flags down a daylight avenue amidst rising tension before Baghdad fell in 2003." },
    b7: { image: "/images/warfare_british_society/l13_b4_reaper_drone_uav.jpg", caption: "Remote-piloted Reaper surveillance and precision-strike UAV drone patrol craft used in twenty-first-century conflicts." },
  },
  lesson_17: {
    b0: { caption: "Evacuated London schoolchildren carrying handwritten luggage tags and wrapped bundles before boarding September 1939 trains." },
    b1: { caption: "Handwritten lapel labels and neatly tied bundles carried by evacuees departing London stations under Operation Pied Piper." },
    b4: { caption: "Primary schoolchildren practising wearing civilian rubber gas masks while walking outside bomb-damaged classroom walls." },
    b7: { image: "/units/ks2_ww2/assets/evacuees_railway_1939.jpg", caption: "London police sergeant checking a young evacuee's luggage label beside crowded railway carriages, September 1939." },
  },
  lesson_18: {
    b3: { caption: "Auxiliary Fire Service firemen spraying hoses onto smoking timber rubble in broad daylight after Luftwaffe Blitz raids." },
    b5: { caption: "British military commanders briefing reporters before a national target map plotting Nazi flying-bomb attacks on Britain." },
    b7: { image: "/images/upgraded/ks2-ww2/l06_banner_london_blitz_thames_7sep1940.jpg", caption: "Dense black smoke clouds towering above Tower Bridge during the opening Black Saturday docklands raid on 7 September 1940." },
  },
  lesson_19: {
    b2: { image: "/images/warfare_british_society/l19_cameo_henry_moore_shelter.jpg", caption: "Shelter Marshals checking registration tickets for families settling beneath London Underground station tunnels, 1940." },
    b3: { image: "/images/warfare_british_society/l19_b3_school_blitz_ruins.jpg", caption: "Shattered masonry and exposed steel joists inside a bombed London school during autumn 1940 Blitz raids." },
    b4: { image: "/images/warfare_british_society/l19_src_a_bethnal_green_station.jpg", caption: "Entrance staircase into Bethnal Green Underground showing central steel safety crush rails fitted later." },
    b5: { image: "/images/warfare_british_society/l19_b1_stepney_basement_shelter.jpg", caption: "Official Ministry cutaway illustration of an indoor steel-topped Morrison table shelter fitted inside ground-floor homes." },
    b7: { image: "/units/ks2_ww2/assets/blitz_targets_map.jpg", caption: "November 1941 Ministry of Home Security map revealing dense high-explosive bomb strikes across Stepney and docklands.", compareImages: [
      { src: "/images/warfare_british_society/l19_cameo_henry_moore_shelter.jpg", label: "SHELTER MARSHALS", sub: "Self-help Tube registration", tone: "gold" },
      { src: "/images/warfare_british_society/l19_src_a_bethnal_green_station.jpg", label: "1943 TRAGEDY", sub: "173 killed forced handrails", tone: "red" },
      { src: "/images/warfare_british_society/l19_b1_stepney_basement_shelter.jpg", label: "MORRISON TABLES", sub: "Indoor steel home protection", tone: "green" }
    ] },
  },
  lesson_20: {
    b3: { caption: "Slotted metal blackout headlamp shield mounted onto a wartime British car bonnet to dim street beams at dusk." },
    b4: { caption: "Packed wartime London crowds gathering joyfully around a mounted officer outside massive central civic stone facades." },
    b5: { caption: "Smiling Londoners tucked inside three-tier bunks along Swiss Cottage Underground Bakerloo Line platform during the Blitz." },
    b7: { image: "/units/ks2_ww2/assets/blitz_bomb_damage_london_1940.jpg", caption: "Pedestrians and red buses continuing daily routines past bomb-shattered Peter Robinson department store at Oxford Circus, 1940.", compareImages: [
      { src: "/images/warfare_british_society/l20_b1_commuters_blitz_rubble.jpg", label: "BLACKOUT LIGHTS", sub: "Slotted car shields cut glare", tone: "blue" },
      { src: "/images/warfare_british_society/l20_b3_dancehall_blitz_london.jpg", label: "SWISS COTTAGE", sub: "Tube bunks built shared calm", tone: "green" },
      { src: "/images/warfare_british_society/l20_src_a_holland_house_library.jpg", label: "PLUCKY IMAGE", sub: "Posed photo hid real strain", tone: "gold" }
    ] },
  },
  lesson_21: {
    b5: { caption: "London woman and serviceman digging fresh wartime vegetable beds in front of Kensington Gardens' Albert Memorial." },
    b7: { image: "/images/upgraded/ks2-ww2/l07_banner_dig_for_victory_acton_d477.jpg", caption: "Acton residents resting with spades and teacups along a long shared table on their Dig for Victory allotment.", compareImages: [
      { src: "/images/warfare_british_society/l21_cameo_cabinet_war_rooms.jpg", label: "WAR ROOMS", sub: "Five-foot slab kept Whitehall", tone: "indigo" },
      { src: "/images/warfare_british_society/l21_src_a_dig_for_victory_poster.jpg", label: "DIG CAMPAIGN", sub: "Beat U-boat food squeeze", tone: "green" },
      { src: "/images/warfare_british_society/l21_b3_tower_moat_allotments.jpg", label: "PARKLAND BEDS", sub: "Kensington, Victoria & moat", tone: "gold" }
    ] },
  },
  lesson_22: {
    b7: { image: "/images/interwar_ww2/l03_src_a_staged_milkman_1940.jpg", caption: "Famous 1940 staged Blitz photograph showing firefighters and rescue workers clearing ruined timber streets.", compareImages: [
      { src: "/images/warfare_british_society/l22_cameo_moi_blitz_poster.jpg", label: "INVASION SPIN", sub: "Kept calm messaging ready", tone: "red" },
      { src: "/images/warfare_british_society/l22_b1_bbc_newsreel_camera.jpg", label: "LIGHT PERSUASION", sub: "Potato Pete eased rationing", tone: "gold" },
      { src: "/images/warfare_british_society/l22_src_d_mass_observation_archive.jpg", label: "DAILY READERS", sub: "Test news against Mass Obs", tone: "blue" }
    ] },
  },
};

function patchGraphicsAndCovers(lesson, lid) {
  // Clean any exam/tariff wording from cover.hookSub
  if (lesson.cover && lesson.cover.hookSub) {
    lesson.cover.hookSub = lesson.cover.hookSub
      .replace(/\binspect\b/gi, 'explore')
      .replace(/Section A/gi, 'London Blitz');
  }

  // L17: idempotently align g3 (38M gas masks -> b4) and g4 (Anderson vs East End Clay -> b5)
  if (lid === 'lesson_17' && lesson.graphics.length >= 8) {
    const gClay = lesson.graphics.find((g) => (g?.top?.num || '').includes('Anderson vs East End Clay'));
    const gMasks = lesson.graphics.find((g) => (g?.top?.title || '').includes('38M Cardboard Masks'));
    if (gMasks && gClay) {
      lesson.graphics[3] = gMasks;
      lesson.graphics[4] = gClay;
    }
  }

  // L18: idempotently align g2..g5 with b3..b6 (AFS/Fire -> Phases/ARP -> ~2,400 V1s -> 3,500 mph V2s)
  if (lid === 'lesson_18' && lesson.graphics.length >= 8) {
    const gV1 = lesson.graphics.find((g) => (g?.num || '').includes('2,400 V1'));
    const gV2 = lesson.graphics.find((g) => (g?.top?.num || '').includes('3,500 mph'));
    const gAfs = lesson.graphics.find((g) => (g?.top?.title || '').includes('Volunteers Fought Flames'));
    const gPhases = lesson.graphics.find((g) => (g?.top?.title || '').includes('Mass Night Piloted Raids'));
    if (gAfs && gPhases && gV1 && gV2) {
      lesson.graphics[2] = gAfs;
      lesson.graphics[3] = gPhases;
      lesson.graphics[4] = gV1;
      lesson.graphics[5] = gV2;
    }
  }

  // L22: remove tariff labels from g4, g5, g6
  if (lid === 'lesson_22' && lesson.graphics.length >= 7) {
    lesson.graphics[3].date = 'Official Archives';
    lesson.graphics[4].badge = 'Utility Check';
    lesson.graphics[4].date = '3-Step Method';
    lesson.graphics[5].badge = 'Follow-Up Record';
    lesson.graphics[5].date = 'Archive Choice';
    if (lesson.graphics[6]?.rows?.[2]) {
      lesson.graphics[6].rows[2].kicker = 'ARCHIVE METHOD';
    }
  }
}

const deicticRe = /\b(zoom(?:\s+(?:in|onto|down|right|out))?|move\s+close|look\s+(?:at|right|closely|along|down)|focus\s+(?:on|closely)|scan\s+across|inspect\s+(?:this|that|those)|standing\s+here|pull\s+back(?:\s+(?:to|across|over))?|step\s+back(?:\s+(?:to|across|over))?|stand\s+back(?:\s+(?:to|across|over))?|shown\s+here|this\s+(?:photo|photograph|painting|engraving|print|poster|woodcut|illustration|diagram|map|picture))\b/i;
const bannedRe = new RegExp(`\\b(${['meon', 'cross'].join('')}|gcse\\s*pod|gcsepod|teacher|examiner|section\\s*a|\\d+\\s*marks)\\b`, 'i');

function main() {
  const spec = JSON.parse(fs.readFileSync(SPEC_PATH, 'utf8'));
  const errors = [];

  spec.lessons.forEach((lesson, lIdx) => {
    const lid = lesson.lessonId;
    const rewritten = BEATS_BY_LESSON[lid];
    if (!rewritten || rewritten.length !== lesson.beats.length) {
      throw new Error(`Beat count mismatch for ${lid}: got ${rewritten?.length}, expected ${lesson.beats.length}`);
    }

    patchGraphicsAndCovers(lesson, lid);

    // Cast A (rev_female_modern_gb + rev_male_northern_gb) on KT1 (0..3), KT3 (8..11), KT5 (16..21)
    // Cast B (rev_female_scottish_gb + rev_male_modern_gb) on KT2 (4..7), KT4 (12..15)
    const useCastA = lIdx < 4 || (lIdx >= 8 && lIdx < 12) || lIdx >= 16;
    const femaleKey = useCastA ? 'rev_female_modern_gb' : 'rev_female_scottish_gb';
    const maleKey = useCastA ? 'rev_male_northern_gb' : 'rev_male_modern_gb';
    const patches = BEAT_IMAGE_PATCHES[lid] || {};

    lesson.beats = lesson.beats.map((b, bIdx) => {
      const isFemale = bIdx === 0 || bIdx % 2 === 1;
      const voiceKey = isFemale ? femaleKey : maleKey;
      const speaker = isFemale ? 'Presenter A' : 'Presenter B';
      const style = HISTORYSTEP_REVISION_VOICES[voiceKey].style;
      const text = rewritten[bIdx];
      const ttsText = applyWarfarePhonetics(text);

      if (deicticRe.test(text)) {
        errors.push(`${lid}/b${bIdx}: camera deictic in "${text}"`);
      }
      if (/\bSource\s+[A-F]\b/i.test(text) || /\bSource\s+[A-F]\b/i.test(ttsText)) {
        errors.push(`${lid}/b${bIdx}: spoken Source label`);
      }
      if (bannedRe.test(text) || bannedRe.test(ttsText)) {
        errors.push(`${lid}/b${bIdx}: banned phrase`);
      }

      const bPatch = patches[`b${bIdx}`] || {};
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

      if (bPatch.image) nextBeat.image = bPatch.image;
      if (bPatch.caption) nextBeat.caption = bPatch.caption;
      if (bPatch.sourceTag) nextBeat.sourceTag = bPatch.sourceTag;
      if (bPatch.sourceMeta) nextBeat.sourceMeta = bPatch.sourceMeta;
      if (typeof bPatch.originX === 'number') nextBeat.originX = bPatch.originX;
      if (typeof bPatch.originY === 'number') nextBeat.originY = bPatch.originY;
      if (bPatch.compareImages) nextBeat.compareImages = bPatch.compareImages;

      return nextBeat;
    });
  });

  if (errors.length) {
    throw new Error(`Clarity/label violations:\n  - ${errors.join('\n  - ')}`);
  }

  const allText = spec.lessons.flatMap((l) => l.beats.map((b) => b.text)).join(' ');
  const stats = measureReadability(allText);
  console.log('📊 Warfare and British Society 22-Lesson Cinema Readability Stats:', stats);
  spec.lessons.forEach((l) => {
    const ls = measureReadability(l.beats.map((b) => b.text).join(' '));
    console.log(
      `  ${l.lessonId.padEnd(10)} | avgW/s: ${String(ls.avgWps).padEnd(4)} | maxSent: ${String(ls.maxSentWords).padEnd(2)} | RA: ${ls.readingAge}`,
    );
    if (ls.maxSentWords > 24) {
      errors.push(`${l.lessonId}: maxSentWords=${ls.maxSentWords} (>24)`);
    }
    if (ls.avgWps > 14.5) {
      errors.push(`${l.lessonId}: avgWps=${ls.avgWps} (>14.5)`);
    }
    if (ls.readingAge > 14.5) {
      errors.push(`${l.lessonId}: readingAge=${ls.readingAge} (>14.5)`);
    }
  });

  if (errors.length) {
    throw new Error(`Readability gate failed:\n  - ${errors.join('\n  - ')}`);
  }
  if (stats.avgWps > 14.5 || stats.maxSentWords > 24 || stats.readingAge > 14.5) {
    throw new Error(`Global readability gate failed: avgWps=${stats.avgWps}, maxSent=${stats.maxSentWords}, RA=${stats.readingAge}`);
  }

  fs.writeFileSync(SPEC_PATH, JSON.stringify(spec, null, 2) + '\n', 'utf8');
  console.log('\n✅ Saved updated 220-beat Warfare & British Society Cinema JSON (Cast A KT1/KT3/KT5 & Cast B KT2/KT4).');
}

main();
