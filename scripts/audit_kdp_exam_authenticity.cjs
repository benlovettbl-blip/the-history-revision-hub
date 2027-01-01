#!/usr/bin/env node
/**
 * scripts/audit_kdp_exam_authenticity.cjs
 *
 * Hard-fail automated exam-authenticity, 2025/2026+ structure,
 * model-calibration, and Mock Review Studio parity validator for
 * HistoryStep Amazon KDP A4 Paperback Revision Books.
 *
 * Usage:
 *   node scripts/audit_kdp_exam_authenticity.cjs --all
 *   node scripts/audit_kdp_exam_authenticity.cjs --unit=cme_new
 *
 * Exported API:
 *   auditKdpInteriorHtml({ unitId, html, presetsPath, mockIndexDir })
 */

'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { hasRetrievalCollision } = require('./lib/retrieval_selector.cjs');

const CURATED_QUIZ_UNITS = new Set([
  'edexcel_medicine',
  'weimar_nazi_germany',
  'gcse_cold_war',
  'eee',
  'cme_new',
  'crime_punishment',
  'aqa_he_elizabeth_2027_spanish_armada',
  'aqa_he_norman_2027_battle_of_hastings',
]);

const QUIZ_SPEC_CONCEPTS = {
  crime_punishment: [
    ['Tithings', /tithing/i],
    ['Hue and Cry', /hue and cry/i],
    ['Wergild', /wergild/i],
    ['Trial by Ordeal', /ordeal/i],
    ['Forest Laws', /forest law/i],
    ['Murdrum', /murdrum/i],
    ['Sanctuary', /sanctuary/i],
    ['Benefit of Clergy', /benefit of clergy/i],
    ['Heresy', /heresy|heretic/i],
    ['Treason / Gunpowder Plot', /treason|gunpowder/i],
    ['Vagabondage / Vagrancy', /vagabond|vagrancy|vagrant/i],
    ['Witchcraft / Matthew Hopkins', /witchcraft|hopkins/i],
    ['Town Watchmen', /watchm[ae]n/i],
    ['Thief-Takers', /thief[- ]?taker/i],
    ['Transportation', /transportation|australia/i],
    ['Bloody Code', /bloody code/i],
    ['Highway Robbery', /highway/i],
    ['Poaching / Black Act', /poach|black act/i],
    ['Smuggling', /smuggl/i],
    ['Tolpuddle Martyrs', /tolpuddle/i],
    ['Bow Street Runners', /bow street/i],
    ['Robert Peel / Met Police', /peel|metropolitan police/i],
    ['CID (1878)', /\bcid\b|criminal investigation/i],
    ['John Howard', /\bhoward\b/i],
    ['Elizabeth Fry', /\bfry\b/i],
    ['Pentonville / Separate System', /pentonville|separate system/i],
    ['Silent System / 1865 Act', /silent system|1865/i],
    ['Conscientious Objectors', /conscientious objector/i],
    ['Derek Bentley', /\bbentley\b/i],
    ['1965 Abolition', /1965|abolition/i],
    ['Borstals / Open Prisons', /borstal|open prison|young offender/i],
    ['Neighbourhood Watch', /neighbourhood watch/i],
    ['DNA / Cyber / Hate Crime', /\bdna\b|cctv|cyber|hate crime|race relations/i],
    ['Whitechapel Housing / Peabody / Rookeries', /peabody|rookery|rookeries|lodging house/i],
    ['Workhouse / Charles Booth', /workhouse|casual ward|booth/i],
    ['Migration (Irish / Jewish)', /irish|jewish|immigra|fenian|anarchist/i],
    ['H Division / Charles Warren', /h division|warren/i],
    ['Whitechapel Vigilance Committee', /vigilance committee/i],
    ['Whitechapel Murders / Press / Sources', /ripper|whitechapel murders|double event|mepo 3|coroner/i],
  ],
  edexcel_medicine: [
    ['Hippocrates', /\bhippocrates\b/i],
    ['Galen', /\bgalen\b/i],
    ['Four Humours / Bloodletting', /humours?|bloodletting|purging/i],
    ['Miasma', /\bmiasma\b/i],
    ['Barber-surgeons / Apothecaries', /barber[\s-]surgeon|apothecar/i],
    ['Medieval hospitals / home care', /monastic hospital|wise wom/i],
    ['Black Death 1348–49', /black death|\b1348\b/i],
    ['Printing press / Royal Society', /printing press|royal society/i],
    ['Thomas Sydenham', /\bsydenham\b/i],
    ['Vesalius', /\bvesalius\b/i],
    ['Harvey', /\bharvey\b/i],
    ['Renaissance hospitals continuity', /monastic hospitals.*1536|secular charity hospitals/i],
    ['Great Plague 1665', /great plague|\b1665\b/i],
    ['Pasteur / Germ Theory', /\bpasteur\b|germ theory/i],
    ['Robert Koch', /\bkoch\b/i],
    ['Nightingale', /\bnightingale\b/i],
    ['Anaesthetics / Chloroform / Simpson', /chloroform|simpson|anaesthetic/i],
    ['Joseph Lister / Antiseptics', /\blister\b|carbolic|antiseptic/i],
    ['Jenner / Smallpox vaccination', /\bjenner\b|cowpox|smallpox/i],
    ['John Snow / Broad Street', /\bjohn snow\b|broad street/i],
    ['1875 Public Health Act', /\b1875\b/],
    ['DNA / Genetics', /\bdna\b|genetic|haemophilia|mendel|franklin/i],
    ['Lifestyle factors', /lifestyle|smoking/i],
    ['Blood tests / CT / MRI scans', /blood test|ct scan|ct body|mri|x-ray/i],
    ['NHS (1948)', /\bnhs\b|national health service|bevan/i],
    ['Magic bullets / Ehrlich', /magic bullet|ehrlich|salvarsan|prontosil/i],
    ['Penicillin (Fleming, Florey & Chain)', /penicillin|fleming|florey|chain/i],
    ['Modern mass vaccinations', /mass.*vaccin|diphtheria and polio/i],
    ['Lung cancer', /lung cancer|lung tumour/i],
    ['Western Front battles (Ypres/Somme/Arras/Cambrai)', /\bypres\b|\bsomme\b|\barras\b|\bcambrai\b/i],
    ['Trench illnesses (foot/fever)', /trench foot|trench fever/i],
    ['Gas attacks', /chlorine|phosgene|mustard gas|small box respirator/i],
    ['RAMC / Evacuation Chain', /\bramc\b|casualty clearing|base hospital|field ambulance|aid post/i],
    ['Thomas splint', /thomas splint/i],
    ['Mobile X-rays', /mobile x-ray/i],
    ['Blood bank / Robertson', /blood bank|blood depot|robertson|sodium citrate/i],
    ['Archival source types', /hospital records|army statistics|personal diaries|medical articles/i],
  ],
  weimar_nazi_germany: [
    ['Kiel / Ebert / Republic', /kiel|ebert|scheidemann/i],
    ['Weimar Constitution (PR & Article 48)', /proportional representation|article 48/i],
    ['Treaty of Versailles', /versailles|article 231|diktat/i],
    ['Spartacists / Freikorps', /spartacist|freikorps|luxemburg/i],
    ['Kapp Putsch (1920)', /\bkapp\b/i],
    ['1923 Ruhr & Hyperinflation', /\bruhr\b|hyperinflation/i],
    ['Stresemann / Rentenmark / Dawes', /stresemann|rentenmark|dawes/i],
    ['Young Plan (1929)', /young plan/i],
    ['Locarno Pact', /locarno/i],
    ['League of Nations (1926)', /league of nations/i],
    ['Standard of living', /unemployment insurance|housing|modern homes|standard of living/i],
    ['1920s Women', /new woman|neue frau/i],
    ['Weimar Culture (Bauhaus/Dix/Grosz)', /bauhaus|grosz|otto dix|metropolis/i],
    ['DAP / 25-Point Programme / SA', /drexler|25-point|sturmabteilung|\bsa\b/i],
    ['Munich Putsch / Mein Kampf', /munich putsch|mein kampf|lebensraum/i],
    ['Bamberg / Lean Years', /bamberg|führerprinzip|2\.6%/i],
    ['Wall Street Crash / 6 million / KPD', /wall street crash|6 million|\bkpd\b/i],
    ['1932 Elections / Papen / Schleicher / Hindenburg', /brüning|papen|schleicher|hindenburg|230 seats|november 1932/i],
    ['Reichstag Fire', /reichstag fire|lubbe|parliament fire/i],
    ['Enabling Act', /enabling act/i],
    ['Night of the Long Knives / Führer / Army Oath', /long knives|röhm|führer|army oath/i],
    ['SS / Gestapo / Dachau / People\'s Court', /himmler|gestapo|dachau|people's court/i],
    ['Goebbels / Radio / Rallies / Olympics / Chamber', /goebbels|volksempfänger|nuremberg|olympic|chamber of culture/i],
    ['Concordat & Reich Church (Issue 6)', /concordat|reich church/i],
    ['Niemöller / Confessional Church', /niemöller|confessional|confessing church/i],
    ['Conformity / Edelweiss / Swing Youth', /conformity|edelweiss|swing youth/i],
    ['Nazi Women (KKK / Marriage / Mother\'s Cross)', /kinder, küche|encouragement of marriage|mother's cross|14\.6 million/i],
    ['Hitler Youth / BDM / Education', /hitler youth|maidens|\bbdm\b|rassenkunde|teachers' league|nslb/i],
    ['RAD / Autobahn / DAF / KdF', /\brad\b|autobahn|labour front|\bdaf\b|strength through joy|\bkdf\b|invisible unemployment/i],
    ['Minorities (Slavs/Roma/gay/disabled)', /slavs|roma|homosexual|gay men|disabled|disabilities|hereditary health/i],
    ['Jewish persecution (Boycott / Nuremberg / Kristallnacht)', /boycott|nuremberg law|kristallnacht/i],
  ],
  gcse_cold_war: [
    ['Grand Alliance / Tehran / Yalta / Potsdam', /grand alliance|tehran|yalta|potsdam/i],
    ['Atomic bomb', /atomic bomb|hiroshima|nagasaki|trinity|nuclear monopoly/i],
    ['Long & Novikov telegrams', /long telegram|kennan|novikov/i],
    ['Truman Doctrine (1947)', /truman doctrine/i],
    ['Marshall Plan (1947)', /marshall plan|marshall aid/i],
    ['Cominform & Comecon', /cominform|comecon/i],
    ['NATO (1949)', /\bnato\b/i],
    ['Berlin Blockade & Airlift / FRG & GDR', /blockade|airlift|\bfrg\b|\bgdr\b|federal republic/i],
    ['Arms race & Warsaw Pact (1955)', /arms race|warsaw pact|hydrogen bomb|icbm/i],
    ['Hungarian Uprising (1956)', /hungar|imre nagy|nagy/i],
    ['Berlin Ultimatum / Vienna Summit (1961)', /ultimatum|vienna|brain drain|refugee/i],
    ['Berlin Wall (1961) & Kennedy 1963', /berlin wall|13 august 1961|ich bin ein berliner|checkpoint charlie/i],
    ['Cuban Revolution / Bay of Pigs', /castro|bay of pigs|cuban revolution/i],
    ['Cuban Missile Crisis (1962) / Hotline', /missile crisis|thirteen days|quarantine|hotline|jupiter/i],
    ['Test Ban (1963) / Outer Space (1967) / NPT (1968)', /test ban|outer space|non-proliferation|npt/i],
    ['Prague Spring (1968) / Dubček', /prague spring|dubček|dubcek/i],
    ['Brezhnev Doctrine (1968)', /brezhnev doctrine|czechoslovakia.*invasion|soviet tanks.*prague/i],
    ['Détente / SALT 1 / Helsinki / SALT 2', /détente|detente|salt 1|salt i|helsinki|salt 2|salt ii/i],
    ['Afghanistan / Carter Doctrine / Boycotts', /afghanistan|carter doctrine|olympic|boycott/i],
    ['Reagan / Second Cold War / SDI', /reagan|second cold war|strategic defence|\bsdi\b|star wars/i],
    ['Gorbachev new thinking / Summits / INF', /gorbachev|perestroika|glasnost|inf treaty|sinatra/i],
    ['Fall of Berlin Wall (1989) / USSR Collapse (1991)', /fall of the berlin wall|1989|yeltsin|1991|collapse of the soviet/i],
  ],
  eee: [
    ['1558 Government (Privy Council / JP / Cecil)', /privy council|parliament|cecil|justices? of the peace|lord lieutenant/i],
    ['Legitimacy, gender & marriage', /legitima|marriage|virgin queen|suitor|anne boleyn|gender/i],
    ['1558 Challenges (debt / France / Calais)', /£300,000|300,000|debt|calais|french threat|financial/i],
    ['1559 Religious Settlement', /act of supremacy|act of uniformity|royal injunctions|religious settlement|via media|supreme governor/i],
    ['Church of England role', /parish|church court|visitation|clergy|church of england/i],
    ['Puritan challenge', /puritan|vestment|crucifix|parker/i],
    ['Catholic challenge (Papacy / excommunication)', /papal bull|excommunicat|recusant|catholic.*challenge|pope pius/i],
    ['Mary, Queen of Scots (1568–69)', /mary, queen of scots|darnley|bothwell|lochleven|1568/i],
    ['Northern Earls Revolt (1569–70)', /northern earls|northumberland|westmorland|durham cathedral|1569/i],
    ['Plots & Walsingham', /ridolfi|throckmorton|babington|walsingham|cipher|spies/i],
    ['Execution of Mary (1587)', /execution|fotheringhay|1587/i],
    ['Spain rivalry & Drake privateering', /privateer|new world|monopoly|rivalry|drake/i],
    ['Netherlands / Nonsuch / Dudley', /netherlands|dudley|leicester|nonsuch/i],
    ['Cadiz Raid (1587)', /cadiz|singeing/i],
    ['Spanish Armada (1588)', /armada|medina sidonia|parma|fireship|gravelines|1588/i],
    ['Education', /grammar school|petty school|dame school|oxford|cambridge|education/i],
    ['Sport, pastimes & theatre', /theatre|bear-baiting|pastime|sport|hawking|football/i],
    ['Causes of poverty & vagabondage', /vagabond|enclosure|inflation|rack-renting|population|bad harvest/i],
    ['Poor Laws (1563/1572/1576)', /deserving|impotent|idle|1572|1576|vagabonds act|poor rate/i],
    ['Exploration & ship/nav tech', /astrolabe|quadrant|mercator|galleon|lateen/i],
    ['Drake circumnavigation (1577–80)', /circumnavigat|golden hind|1577|1580/i],
    ['Raleigh & Virginia / Roanoke', /raleigh|virginia|roanoke|wingina|manteo/i],
  ],
  cme_new: [
    ['British Mandate / Balfour / White Paper', /mandate|balfour|mcmahon|peel|white paper|1939/i],
    ['King David Hotel & UN Res 181', /king david|irgun|resolution 181|unscop|partition/i],
    ['1948–49 War / Nakba / refugees', /1948|nakba|deir yassin|ben-gurion|refugee|unrwa/i],
    ['IDF, Law of Return & US aid', /law of return|\bidf\b|israeli defence forces|us aid/i],
    ['Nasser, Gaza 1955, Suez 1956 & UAR', /nasser|gaza.*1955|suez|aswan|sèvres|sevres|\buar\b/i],
    ['Cairo Conference / Fatah / Samu / 1967', /cairo conference|fatah|samu|7 april|water/i],
    ['Tiran / UNEF / May 1967 build-up', /tiran|\bunef\b|may 1967|soviet.*intelligence/i],
    ['Six-Day War (June 1967)', /six-day|six day|operation focus|june 1967/i],
    ['UN Res 242 & Occupied Territories', /resolution 242|golan|west bank|east jerusalem|sinai|occupied territor/i],
    ['PFLP / Black September / Munich 1972', /pflp|dawson|black september|munich|1972/i],
    ['Yom Kippur War (1973) & Oil Crisis', /yom kippur|october 1973|bar-lev|opec|oil crisis|sadat/i],
    ['Kissinger Shuttle Diplomacy & Suez 1975', /kissinger|shuttle diplomacy|sinai i|june 1975/i],
    ['Camp David (1978) & Treaty of Washington (1979)', /camp david|treaty of washington|1979|begin|carter/i],
    ['Arafat UN 1974 & PLO in Lebanon', /arafat.*1974|olive branch|lebanon|observer status/i],
    ['1982 Invasion of Lebanon', /1982|peace for galilee|beirut|sabra|shatila/i],
    ['First Intifada (1987–93) & UNLU', /intifada|1987|hamas|iron fist|unlu/i],
    ['Arafat 1988 UN renunciation', /1988|renounc/i],
    ['Gulf War (1991) & Madrid', /gulf war|1991|saddam|madrid/i],
    ['Oslo Accords (1993), PNA & Oslo II (1995)', /oslo|rabin|palestinian national authority|\bpna\b|oslo ii|1995|jordan.*1994/i],
  ],
  aqa_he_elizabeth_2027_spanish_armada: [
    ['Plymouth / weather gauge', /plymouth|weather gauge/i],
    ['Crescent formation (130 ships)', /crescent|130\s+ships/i],
    ['Isle of Wight / Solent', /isle of wight|solent/i],
    ['Calais fireships (8 hulks)', /calais|fireship/i],
    ['Dunkirk / Flemish sandbanks', /dunkirk|sandbank|shoal/i],
    ['Justin of Nassau / Dutch flyboats', /justin of nassau|flyboat/i],
    ['Treaty of Nonsuch (1585)', /nonsuch|1585/i],
    ['Duke of Parma / Army of Flanders', /parma|army of flanders/i],
    ['Gravelines broadsides', /gravelines|broadside/i],
    ['Race-built galleons / Hawkins / Baker', /race[- ]built|hawkins|matthew baker/i],
    ['Four-wheeled gun carriages', /four[- ]wheeled|truck carriage/i],
    ['Charles Howard / Francis Drake', /howard|drake/i],
    ['Duke of Medina Sidonia', /medina sidonia/i],
    ['Cadiz raid (1587)', /cadiz|1587/i],
    ['Tilbury speech (9 Aug OS / 19 Aug NS)', /tilbury|19\s*aug|9\s*aug/i],
    ['Atlantic storms / Scotland / Ireland wrecks', /scotland|ireland|gale|wreck/i],
    ['Flavit Jehovah medals', /flavit jehovah|god blew/i],
    ['Beacon chain / Privy Council', /beacon|privy council|walsingham|burghley/i],
  ],
  aqa_he_norman_2027_battle_of_hastings: [
    ['Pevensey Roman walls (28 Sept)', /pevensey|28\s*sept/i],
    ['Hastings motte-and-bailey', /motte|hastings.*fort|hastings.*castle/i],
    ['Stamford Bridge (25 Sept)', /stamford bridge|hardrada|25\s*sept/i],
    ['Forced march (~250 miles)', /250\s*mile|190\s*mile|forced march/i],
    ['Edwin and Morcar absent', /edwin|morcar/i],
    ['Senlac Ridge (750m / 275 ft ASL)', /senlac|750|275/i],
    ['Telham Hill (~360 ft ASL)', /telham|360/i],
    ['Marshy flanking streams / Anderida Weald', /marsh|boggy|anderida|weald/i],
    ['Housecarls / shieldwall / Danish axes', /housecarl|shieldwall|shield wall|danish axe/i],
    ['Fyrd discipline', /\bfyrd\b/i],
    ['Breton left flank & helmet rally', /breton|helmet/i],
    ['Feigned retreats', /feigned retreat/i],
    ['High-angle archery', /archer|volley|arrow/i],
    ['Papal banner (Alexander II)', /papal banner|alexander ii|pope/i],
    ['Nasal helmet / kite shield / hauberk', /nasal helmet|kite shield|hauberk|chainmail/i],
    ['Battle Abbey Chronicle / high altar', /battle abbey|high altar/i],
    ['Dover / Winchester / Berkhamsted', /dover|winchester|berkhamsted/i],
    ['Westminster coronation (25 Dec 1066)', /westminster|christmas|25\s*dec/i],
  ],
};

function auditKdpQuizBank(unitId, html, sections, errors, warnings, expectedCount = null) {
  const isStrict = CURATED_QUIZ_UNITS.has(unitId);
  const targetCount = expectedCount || PAPER_RULES[unitId]?.quizExpected || 120;
  const pushIssue = (msg) => {
    if (isStrict) errors.push(`[quiz-gate] ${msg}`);
    else warnings.push(`[quiz-gate] ${msg}`);
  };

  // 1. Zero difficulty pips / "difficulty pips" / "tiered recall" copy
  if (/▸|&#x25b8;|&#9656;|class="qz-pip"|class="qa-pip"|\bdifficulty pips\b/i.test(html)) {
    errors.push(`[quiz-gate] [${unitId}] Found banned difficulty pip glyph/markup/label in KDP interior HTML.`);
  }
  const quizSecs = sections.filter((s) => s.kind === 'quiz-bank');
  const ansSecs = sections.filter((s) => s.kind === 'quiz-answers');
  if (/\btiered\b/i.test(quizSecs.map((s) => s.text).join(' ') + ' ' + ansSecs.map((s) => s.text).join(' '))) {
    errors.push(`[quiz-gate] [${unitId}] Found banned "tiered" wording inside quiz/answer sections.`);
  }

  // 2. Parse all 120 questions & 120 answers
  const qItems = [];
  for (const sec of quizSecs) {
    const itemRe = /<div class="qz-item">([\s\S]*?)<\/div>\s*(?=<div class="qz-item">|<\/div>\s*<footer)/gi;
    let m;
    while ((m = itemRe.exec(sec.inner)) !== null) {
      const numM = m[1].match(/<span class="qz-num">Q(\d+)<\/span>/i);
      const qM = m[1].match(/<div class="qz-q">([\s\S]*?)<\/div>/i);
      if (numM && qM) {
        const cleanedQ = stripTags(qM[1].replace(/<span class="qz-era-tag">[\s\S]*?<\/span>/gi, '')).replace(/\s+/g, ' ').trim();
        qItems.push({ num: Number(numM[1]), q: cleanedQ, page: sec.page });
      }
    }
  }

  const aItems = [];
  for (const sec of ansSecs) {
    const re = /<div class="qa-item">[\s\S]*?<span class="qa-num">Q(\d+)<\/span>[\s\S]*?<div class="qa-q">([\s\S]*?)<\/div>\s*<div class="qa-a">([\s\S]*?)<\/div>/gi;
    let m;
    while ((m = re.exec(sec.inner)) !== null) {
      aItems.push({
        num: Number(m[1]),
        q: stripTags(m[2]).replace(/\s+/g, ' ').trim(),
        aHtml: m[3].trim(),
        a: stripTags(m[3]).replace(/\s+/g, ' ').trim(),
        page: sec.page,
      });
    }
  }

  if (qItems.length !== targetCount) errors.push(`[quiz-gate] [${unitId}] Expected ${targetCount} quiz questions, found ${qItems.length}.`);
  if (aItems.length !== targetCount) errors.push(`[quiz-gate] [${unitId}] Expected ${targetCount} Answer Key entries, found ${aItems.length}.`);

  const uniqQ = new Set(qItems.map((x) => normText(x.q)));
  if (uniqQ.size !== qItems.length) {
    errors.push(`[quiz-gate] [${unitId}] Duplicate quiz question text detected (${uniqQ.size}/${qItems.length} unique).`);
  }

  // 3. Zero MCQ-only, source-dependent, or orphan-pronoun stems
  const badStemRe =
    /which of the following|which statement|which option|all of the above|none of the above|select the|tick the|\bsource [a-e]\b|\bthis (?:source|poster|photo|photograph|image|cartoon|extract|graph|chart|speech|document|map)\b|shown above|above extract|in the box|in the passage|^translate\s+(?:those|these|them)\b|\b(?:those|these)\s+(?:two|three|four|five)\s+(?:words?|terms?|laws?|groups?|reasons?|factors?)\b/i;
  for (const item of qItems) {
    if (badStemRe.test(item.q)) {
      errors.push(`[quiz-gate] [${unitId}] Q${item.num} (p.${item.page}) contains banned MCQ/source/orphan wording: "${item.q}"`);
    }
  }

  // 4. Whole-book cross-section collision check
  const collisions = [];
  for (let i = 0; i < aItems.length; i++) {
    for (let j = i + 1; j < aItems.length; j++) {
      if (hasRetrievalCollision(
        { question: aItems[i].q, answer: aItems[i].a },
        { question: aItems[j].q, answer: aItems[j].a },
      )) {
        collisions.push(`Q${aItems[i].num}↔Q${aItems[j].num}`);
      }
    }
  }
  if (collisions.length > 0) {
    pushIssue(`[${unitId}] Cross-section quiz collision(s) (${collisions.length}): ${collisions.slice(0, 8).join(', ')}`);
  }

  // 5. Spec-entity coverage checklist
  const concepts = QUIZ_SPEC_CONCEPTS[unitId] || [];
  const missingConcepts = [];
  for (const [label, re] of concepts) {
    const hit = aItems.some((item) => re.test(`${item.q} ${item.a}`));
    if (!hit) missingConcepts.push(label);
  }
  if (missingConcepts.length > 0) {
    pushIssue(`[${unitId}] Zero-hit mandatory spec concept(s) (${missingConcepts.length}): ${missingConcepts.join(', ')}`);
  }

  // 6. Answer Key clarity: 100% bolded mark-bearing keyword + <= 16 words
  const unbolded = [];
  const tooLong = [];
  for (const item of aItems) {
    if (!/<b>[\s\S]+?<\/b>/i.test(item.aHtml)) {
      unbolded.push(`Q${item.num}`);
    }
    const wc = item.a.split(/\s+/).filter(Boolean).length;
    if (wc > 16) tooLong.push(`Q${item.num}(${wc}w)`);
  }
  if (unbolded.length > 0) {
    pushIssue(`[${unitId}] Answer Key entries missing <b> mark-bearing keyword (${unbolded.length}/${targetCount}): ${unbolded.slice(0, 10).join(', ')}`);
  }
  if (tooLong.length > 0) {
    pushIssue(`[${unitId}] Answer Key entries exceeding 16 words (${tooLong.length}): ${tooLong.join(', ')}`);
  }
}

const ROOT = path.resolve(__dirname, '..');
const DEFAULT_PRESETS_PATH = path.join(ROOT, 'data', 'kdp_book_mock_presets.json');
const DEFAULT_MOCK_INDEX_DIR = path.join(ROOT, 'public', 'data', 'mock_review_index');
const DEFAULT_SPEC_REGISTRY_PATH = path.join(ROOT, 'data', 'specifications', 'spec_unit_registry.json');
const DEFAULT_SPECS_DIR = path.join(ROOT, 'public', 'data', 'specifications');
const DEFAULT_RECENCY_LEDGER_PATH = path.join(ROOT, 'data', 'calibration', 'past_paper_recency_ledger.json');
const DEFAULT_RAPID_RECAP_DIR = path.join(ROOT, 'data', 'rapid_recap');

const PAPER_RULES = {
  // ---- Pearson Edexcel GCSE (9-1) 1HI0 — Paper 1 (Thematic + Historic Environment) ----
  edexcel_medicine: { board: 'edexcel_1hi0', specCode: '11', paper: 'p1', label: 'Edexcel Paper 1 (Option 11)', maxYear: 2026, publishedLock: true },
  crime_punishment: { board: 'edexcel_1hi0', specCode: '10', paper: 'p1', label: 'Edexcel Paper 1 (Option 10)', maxYear: 2026, publishedLock: true },
  warfare_british_society: { board: 'edexcel_1hi0', specCode: '12', paper: 'p1', label: 'Edexcel Paper 1 (Option 12)', maxYear: 2026 },
  migrants_britain: { board: 'edexcel_1hi0', specCode: '13', paper: 'p1', label: 'Edexcel Paper 1 (Option 13)', maxYear: 2026 },
  // ---- Pearson Edexcel GCSE (9-1) 1HI0 — Paper 2B (British Depth Study) ----
  eee: { board: 'edexcel_1hi0', specCode: 'B4', paper: 'p2b', label: 'Edexcel Paper 2B (Option B4)', maxYear: 1588, publishedLock: true },
  anglo_saxon_norman: { board: 'edexcel_1hi0', specCode: 'B1', paper: 'p2b', label: 'Edexcel Paper 2B (Option B1)', maxYear: 1088 },
  richard_and_john: { board: 'edexcel_1hi0', specCode: 'B2', paper: 'p2b', label: 'Edexcel Paper 2B (Option B2)', maxYear: 1216 },
  henry_viii_ministers: { board: 'edexcel_1hi0', specCode: 'B3', paper: 'p2b', label: 'Edexcel Paper 2B (Option B3)', maxYear: 1540 },
  // ---- Pearson Edexcel GCSE (9-1) 1HI0 — Paper 2P (Period Study) ----
  cme_new: { board: 'edexcel_1hi0', specCode: 'P5', paper: 'p2p', label: 'Edexcel Paper 2P (Option P5)', maxYear: 1995, publishedLock: true },
  gcse_cold_war: { board: 'edexcel_1hi0', specCode: 'P4', paper: 'p2p', label: 'Edexcel Paper 2P (Option P4)', maxYear: 1991, publishedLock: true },
  spain_new_world: { board: 'edexcel_1hi0', specCode: 'P1', paper: 'p2p', label: 'Edexcel Paper 2P (Option P1)', maxYear: 1555 },
  british_america: { board: 'edexcel_1hi0', specCode: 'P2', paper: 'p2p', label: 'Edexcel Paper 2P (Option P2)', maxYear: 1783 },
  american_west: { board: 'edexcel_1hi0', specCode: 'P3', paper: 'p2p', label: 'Edexcel Paper 2P (Option P3)', maxYear: 1895 },
  // ---- Pearson Edexcel GCSE (9-1) 1HI0 — Paper 3 (Modern Depth Study) ----
  weimar_nazi_germany: { board: 'edexcel_1hi0', specCode: '31', paper: 'p3', label: 'Edexcel Paper 3 (Option 31)', maxYear: 1939, publishedLock: true },
  russia_soviet_union: { board: 'edexcel_1hi0', specCode: '30', paper: 'p3', label: 'Edexcel Paper 3 (Option 30)', maxYear: 1941 },
  maos_china: { board: 'edexcel_1hi0', specCode: '32', paper: 'p3', label: 'Edexcel Paper 3 (Option 32)', maxYear: 1976 },
  usa: { board: 'edexcel_1hi0', specCode: '33', paper: 'p3', label: 'Edexcel Paper 3 (Option 33)', maxYear: 1975 },

  // ---- AQA GCSE (9-1) History (8145) ----
  aqa_germany: { board: 'aqa_8145', specCode: '1A/B', paper: 'aqa_p1a', label: 'AQA 8145/1A/B Germany 1890–1945', maxYear: 1945 },
  aqa_america_opportunity: { board: 'aqa_8145', specCode: '1A/D', paper: 'aqa_p1a', label: 'AQA 8145/1A/D America 1920–73', maxYear: 1973 },
  aqa_conflict_ww1: { board: 'aqa_8145', specCode: '1B/A', paper: 'aqa_p1b', label: 'AQA 8145/1B/A WW1 1894–1918', maxYear: 1918 },
  aqa_conflict_interwar: { board: 'aqa_8145', specCode: '1B/B', paper: 'aqa_p1b', label: 'AQA 8145/1B/B Inter-war 1918–39', maxYear: 1939 },
  aqa_cold_war: { board: 'aqa_8145', specCode: '1B/C', paper: 'aqa_p1b', label: 'AQA 8145/1B/C East & West 1945–72', maxYear: 1972 },
  aqa_conflict_asia: { board: 'aqa_8145', specCode: '1B/D', paper: 'aqa_p1b', label: 'AQA 8145/1B/D Asia 1950–75', maxYear: 1975 },
  aqa_health_people: { board: 'aqa_8145', specCode: '2A/A', paper: 'aqa_p2a', label: 'AQA 8145/2A/A Health c1000–present', maxYear: 2026 },
  aqa_power_people: { board: 'aqa_8145', specCode: '2A/B', paper: 'aqa_p2a', label: 'AQA 8145/2A/B Power c1170–present', maxYear: 2026 },
  aqa_migration_empires: { board: 'aqa_8145', specCode: '2A/C', paper: 'aqa_p2a', label: 'AQA 8145/2A/C Migration c790–present', maxYear: 2026 },
  aqa_elizabethan_england: { board: 'aqa_8145', specCode: '2B/C', paper: 'aqa_p2b', label: 'AQA 8145/2B/C Elizabethan c1568–1603', maxYear: 1603, rotatingSite: true },
  aqa_norman_england: { board: 'aqa_8145', specCode: '2B/A', paper: 'aqa_p2b', label: 'AQA 8145/2B/A Norman c1066–c1100', maxYear: 1100, rotatingSite: true },
  aqa_he_elizabeth_2027_spanish_armada: {
    board: 'aqa_8145',
    specCode: '8145/2B/C',
    paper: 'aqa_he_16',
    label: 'AQA 8145/2B/C 2027 Spanish Armada (16m, 0 SPaG)',
    maxYear: 1603,
    examYear: 2027,
    quizExpected: 60,
    rotatingSite: true,
  },
  aqa_he_norman_2027_battle_of_hastings: {
    board: 'aqa_8145',
    specCode: '8145/2B/A',
    paper: 'aqa_he_16',
    label: 'AQA 8145/2B/A 2027 Battle of Hastings (16m, 0 SPaG)',
    maxYear: 1100,
    examYear: 2027,
    quizExpected: 60,
    rotatingSite: true,
  },

  // ---- Pearson Edexcel International GCSE (4HI1) ----
  igcse_edexcel_germany: { board: 'edexcel_4hi1', specCode: '4HI1/01-3', paper: 'igcse_4hi1', label: 'Edexcel iGCSE 4HI1 Germany', maxYear: 1945 },
  igcse_edexcel_cold_war: { board: 'edexcel_4hi1', specCode: '4HI1/01-6', paper: 'igcse_4hi1', label: 'Edexcel iGCSE 4HI1 Cold War 1943–72', maxYear: 1972 },
  igcse_edexcel_ussr: { board: 'edexcel_4hi1', specCode: '4HI1/01-5', paper: 'igcse_4hi1', label: 'Edexcel iGCSE 4HI1 USSR 1924–53', maxYear: 1953 },
  igcse_edexcel_usa: { board: 'edexcel_4hi1', specCode: '4HI1/02-A3', paper: 'igcse_4hi1', label: 'Edexcel iGCSE 4HI1 USA 1918–41', maxYear: 1941 },
  igcse_edexcel_medicine: { board: 'edexcel_4hi1', specCode: '4HI1/02-B2', paper: 'igcse_4hi1', label: 'Edexcel iGCSE 4HI1 Medicine 1848–1948', maxYear: 1948 },
  igcse_edexcel_ww1: { board: 'edexcel_4hi1', specCode: '4HI1/02-A1', paper: 'igcse_4hi1', label: 'Edexcel iGCSE 4HI1 WW1 1905–18', maxYear: 1918 },

  // ---- Cambridge IGCSE History (0470/0977) ----
  cie_20c_core: { board: 'cie_0470', specCode: '0470/Core', paper: 'cie_0470', label: 'Cambridge IGCSE 0470 20th-C Core', maxYear: 2000 },
  cie_germany: { board: 'cie_0470', specCode: '0470/Depth-B', paper: 'cie_0470', label: 'Cambridge IGCSE 0470 Germany', maxYear: 1945 },
  cie_russia: { board: 'cie_0470', specCode: '0470/Depth-C', paper: 'cie_0470', label: 'Cambridge IGCSE 0470 Russia', maxYear: 1941 },
  cie_usa: { board: 'cie_0470', specCode: '0470/Depth-D', paper: 'cie_0470', label: 'Cambridge IGCSE 0470 USA', maxYear: 1941 },
  cie_ww1: { board: 'cie_0470', specCode: '0470/Depth-A', paper: 'cie_0470', label: 'Cambridge IGCSE 0470 WW1', maxYear: 1918 },

  // ---- OCR GCSE Ancient History (J198) ----
  ocr_persian_empire: { board: 'ocr_j198', specCode: 'J198/01-A', paper: 'ocr_j198', label: 'OCR J198 Persian Empire', bcDates: true },
  ocr_alexander: { board: 'ocr_j198', specCode: 'J198/01-D', paper: 'ocr_j198', label: 'OCR J198 Alexander', bcDates: true },
  ocr_foundations_of_rome: { board: 'ocr_j198', specCode: 'J198/02-A', paper: 'ocr_j198', label: 'OCR J198 Foundations of Rome', bcDates: true },
  ocr_cleopatra: { board: 'ocr_j198', specCode: 'J198/02-C', paper: 'ocr_j198', label: 'OCR J198 Cleopatra', bcDates: true },
};

// Known textbook-only sub-examples that must NEVER appear as a mandatory unseen question stem
// (belong strictly inside optional "You may use..." stimulus bullets or model prose).
const TEXTBOOK_ONLY_STEM_BANLIST = {
  eee: [
    { label: 'Vestments Controversy (use "Puritan challenge to the Religious Settlement")', re: /\bvestments controversy\b/i },
    { label: 'Treaty of Nonsuch (use "English direct involvement in the Netherlands")', re: /\btreaty of nonsuch\b/i },
    { label: 'Casket Letters (textbook detail — keep in stimulus bullets only)', re: /\bcasket letters\b/i },
    { label: '1601 Poor Law (post-1588 AQA bleed!)', re: /\b1601\b.*\bpoor law|\bpoor law\b.*\b1601\b/i },
    { label: 'Globe Theatre (1599 — post-1588 AQA bleed!)', re: /\bglobe theatre\b/i },
  ],
  gcse_cold_war: [
    { label: 'Reagan–Gorbachev summit meetings (use "Reagan and Gorbachev’s changing attitudes")', re: /\breagan[\s–-]+gorbachev summit meetings\b/i },
  ],
  edexcel_medicine: [
    { label: 'trench fever (use "problems of ill health arising from the trench environment")', re: /\btrench fever\b/i },
  ],
};

// Bridge normal phrasing/synonym equivalents between exam stems and official spec bullets.
const SPEC_CORPUS_SYNONYMS = {
  attitudes: ['reducing', 'tensions', 'changing', 'reagan', 'gorbachev'],
  accords: ['camp', 'david', 'helsinki', 'oslo'],
  process: ['attempts', 'solution', 'negotiations', 'peace'],
  resolve: ['solution', 'negotiations', 'peace'],
  efforts: ['attempts', 'solution'],
  outbreak: ['outbreak', 'war', 'broke'],
  deteriorated: ['deteriorating', 'relations'],
  deteriorate: ['deteriorating', 'relations'],
  increased: ['increase', 'danger', 'threat'],
  significantly: ['change', 'continuity'],
  designed: ['attitudes', 'policies'],
  punish: ['attitudes', 'policies'],
  vagabonds: ['vagabondage', 'poor'],
  help: ['attitudes', 'policies', 'poor'],
  need: ['poor'],
  policies: ['policies', 'attitudes'],
  challenges: ['challenge', 'challenges', 'problems'],
  establish: ['creation', 'dictatorship'],
  persecution: ['persecution', 'minorities', 'jews', 'jewish'],
  jewish: ['jews', 'jewish', 'minorities'],
  usa: ['usa', 'us', 'american', 'united', 'states'],
  ussr: ['ussr', 'soviet', 'union'],
  soviet: ['ussr', 'soviet', 'union'],
  crisis: ['crisis', 'berlin', 'cuban', 'ultimatum', 'wall'],
  attack: ['attacks', 'gaza'],
  first: ['first', 'intifada'],
  creation: ['creation', 'israel', 'end', 'mandate'],
  leading: ['leading', 'creation', 'end'],
  most: ['people', 'society'],
  people: ['society', 'life'],
  problem: ['problem', 'relations'],
  main: ['main', 'reason'],
  open: ['outbreak', 'war'],
  broke: ['outbreak', 'war'],
  out: ['outbreak', 'war'],
  spain: ['spain', 'spanish'],
  direct: ['direct', 'involvement'],
  involvement: ['involvement', 'netherlands'],
  changed: ['change', 'changes', 'changed'],
  significantly: ['change', 'changes', 'continuity', 'impact'],
};

const BANNED_AI_SHEEN = [
  { label: 'tapestry', re: /\btapestry\b/i },
  { label: 'catalysed', re: /\bcatalys(?:ed|ing|e)\b/i },
  { label: 'galvanised', re: /\bgalvanis(?:ed|ing|e)\b/i },
  { label: 'cornerstone', re: /\bcornerstone\b/i },
  { label: 'bedrock', re: /\bbedrock\b/i },
  { label: 'monolithic', re: /\bmonolithic\b/i },
  { label: 'indispensable', re: /\bindispensable\b/i },
  { label: 'wrecking ball', re: /\bwrecking ball\b/i },
  { label: 'trailblazers', re: /\btrailblazers?\b/i },
  { label: 'undeniably', re: /\bundeniably\b/i },
  { label: 'unquestionably', re: /\bunquestionably\b/i },
  { label: 'etiology', re: /\betiology\b/i },
  { label: 'nuanced', re: /\bnuanced\b/i },
  { label: 'glittering', re: /\bglittering\b/i },
  { label: 'from own knowledge,', re: /\bfrom own knowledge,/i },
];

const STOPWORDS = new Set([
  'the', 'and', 'for', 'that', 'this', 'with', 'from', 'into', 'were', 'was', 'are', 'had',
  'have', 'has', 'been', 'being', 'about', 'between', 'during', 'after', 'before', 'under',
  'over', 'through', 'against', 'their', 'there', 'these', 'those', 'which', 'what', 'when',
  'where', 'why', 'how', 'who', 'whom', 'explain', 'one', 'two', 'consequence', 'consequences',
  'describe', 'feature', 'features', 'years', 'year', 'western', 'front', 'middle', 'east',
  'palestine', 'israel', 'israeli', 'arab', 'international', 'attitudes', 'towards', 'involvement',
  'superpower', 'development', 'period', 'britain', 'british', 'england', 'english', 'elizabeth',
  'elizabethan', 'germany', 'german', 'nazi', 'weimar', 'state', 'used', 'use', 'key', 'events',
  'main', 'role', 'impact', 'effect', 'effects', 'change', 'changes', 'relations', 'early', 'late',
]);

const SPEC_STOPWORDS = new Set([
  ...STOPWORDS,
  'write', 'narrative', 'account', 'analysing', 'analyse', 'importance', 'agree', 'disagree',
  'far', 'give', 'things', 'infer', 'source', 'sources', 'study', 'interpretations', 'different',
  'views', 'reason', 'reasons', 'suggest', 'difference', 'useful', 'enquiry', 'follow', 'find',
  'more', 'out', 'could', 'would', 'way', 'ways', 'similar', 'little', 'significant', 'turning',
  'point', 'breakthrough', 'becoming', 'queen', 'king', 'rather', 'than', 'most', 'people',
  'major', 'able', 'methods', 'attempts', 'reach', 'between', 'from', 'towards', 'within',
  'against', 'during', 'across', 'over', 'into', 'onto', 'upon', 'been', 'being', 'those',
  'these', 'some', 'many', 'such', 'other', 'only', 'also', 'well', 'very', 'just', 'after',
  'before', 'through', 'while', 'when', 'where', 'whose', 'both', 'each', 'either', 'neither',
  'explain', 'your', 'answer', 'tick', 'box', 'question', 'marks', 'mark', 'option',
  'you', 'they', 'them', 'their', 'using', 'details', 'both', 'must', 'give', 'ask',
]);

function decodeEntities(raw) {
  return String(raw || '')
    .replace(/&rsquo;|&lsquo;|&#39;|&#8217;|&#8216;/g, "'")
    .replace(/&ldquo;|&rdquo;|&quot;|&#8220;|&#8221;/g, '"')
    .replace(/&ndash;|&#8211;/g, '–')
    .replace(/&mdash;|&#8212;/g, '—')
    .replace(/&middot;|&#183;/g, '·')
    .replace(/&bull;|&#8226;/g, '•')
    .replace(/&times;|&#215;/g, '×')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&auml;/g, 'ä')
    .replace(/&ouml;/g, 'ö')
    .replace(/&uuml;/g, 'ü')
    .replace(/&egrave;/g, 'è')
    .replace(/&eacute;/g, 'é')
    .replace(/&ccedil;/g, 'ç')
    .replace(/&pound;/g, '£');
}

function stripTags(html) {
  return decodeEntities(
    String(html || '')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/p>|<\/div>|<\/li>|<\/tr>/gi, '\n')
      .replace(/<[^>]+>/g, ' '),
  )
    .replace(/[ \t]+/g, ' ')
    .replace(/\n[ \t]*/g, '\n')
    .trim();
}

function cleanParityStem(raw) {
  return decodeEntities(raw)
    .replace(/^Study\s+Sources?\s+[A-C](?:\s+and\s+[A-C])?\.\s*/i, '')
    .replace(/^Study\s+Interpretations?\s+1\s+and\s+2\.\s*/i, '')
    .replace(/\s*Explain your answer(?:\s*,?\s*using[\s\S]*)?\.?$/i, '')
    .replace(/\s*In your answer,?\s*you must[\s\S]*$/i, '')
    .replace(/\s*Complete the \d+ rows[\s\S]*$/i, '')
    .replace(/\s*Explain using details[\s\S]*$/i, '')
    .replace(/\s*Explain using (?:Sources|both interpretations)[\s\S]*$/i, '')
    .replace(/\s*You may use Sources[\s\S]*$/i, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function normText(s) {
  return decodeEntities(s)
    .toLowerCase()
    .replace(/[‘’'“”"]/g, '')
    .replace(/[–—-]/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function extractSections(html) {
  const sections = [];
  const re = /<section\b([^>]*)>([\s\S]*?)<\/section>/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    const attrs = m[1];
    const pageM = attrs.match(/data-page="([^"]+)"/i);
    const kindM = attrs.match(/data-kind="([^"]+)"/i);
    sections.push({
      page: pageM ? Number(pageM[1]) : null,
      kind: kindM ? kindM[1] : '',
      attrs,
      inner: m[2],
      text: stripTags(m[2]),
    });
  }
  return sections;
}

function stripQ1Boilerplate(stem) {
  let s = decodeEntities(stem)
    .replace(/^\(?[ab]\)\s*/i, '')
    .replace(/^\d+\s*\(?[ab]\)?\s*/i, '')
    .replace(/^explain one (?:territorial |human |political |social |economic )?consequence of\s+/i, '')
    .replace(/^describe one feature of\s+(?:the\s+)?(?:use of\s+)?/i, '')
    .replace(/\s*\[\d+(?:\s*marks?)?\]\.?$/i, '')
    .replace(/\s+for\s+[\s\S]+$/i, '')
    .replace(/\s+in the years\s+\d{4}[–-]\d{2,4}\.?$/i, '')
    .replace(/\s+on the western front\.?$/i, '')
    .replace(/[.,;:?!]+$/g, '')
    .trim();
  return s;
}

function contentTokens(stem) {
  const core = stripQ1Boilerplate(stem)
    .toLowerCase()
    .replace(/['’"“”]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
  if (!core) return new Set();
  const toks = core.split(/\s+/).filter((t) => t.length >= 3 && !STOPWORDS.has(t) && !/^\d{4}$/.test(t));
  return new Set(toks);
}

function extractYears(str) {
  return [...new Set([...String(str || '').matchAll(/\b(1[0-9]{3}|20[0-2][0-9])\b/g)].map((m) => Number(m[1])))];
}

function jaccard(a, b) {
  if (!a.size || !b.size) return 0;
  let inter = 0;
  for (const x of a) if (b.has(x)) inter += 1;
  return inter / (a.size + b.size - inter);
}

function checkQ1Pair(label, q1aRaw, q1bRaw, errors) {
  const q1a = decodeEntities(q1aRaw).replace(/\s+/g, ' ').trim();
  const q1b = decodeEntities(q1bRaw).replace(/\s+/g, ' ').trim();
  if (!q1a || !q1b) {
    errors.push(`[${label}] Missing Q1(a) or Q1(b) text.`);
    return;
  }

  const coreA = normText(stripQ1Boilerplate(q1a));
  const coreB = normText(stripQ1Boilerplate(q1b));
  if (coreA && coreB && coreA === coreB) {
    errors.push(`[${label}] Q1(a) and Q1(b) target the exact same event/subject: "${q1a}" vs "${q1b}".`);
    return;
  }

  const yearsA = new Set(extractYears(stripQ1Boilerplate(q1a)));
  const yearsB = extractYears(stripQ1Boilerplate(q1b));
  const sharedYears = yearsB.filter((y) => yearsA.has(y));
  if (sharedYears.length > 0) {
    errors.push(`[${label}] Q1(a) and Q1(b) share the same 4-digit year (${sharedYears.join(', ')}): "${q1a}" vs "${q1b}".`);
  }

  const tokA = contentTokens(q1a);
  const tokB = contentTokens(q1b);
  const sim = jaccard(tokA, tokB);
  if (sim >= 0.35) {
    errors.push(`[${label}] Q1(a) and Q1(b) overlap too closely (Jaccard=${sim.toFixed(2)} >= 0.35): "${q1a}" vs "${q1b}".`);
  }
}

function extractPracticeQ1Pair(sec) {
  const inner = sec.inner;
  // Pattern A: Paper 2P / 2B combined card: <b>(a)</b> ... <b>(b)</b> ...
  let m = inner.match(/<b>\(a\)<\/b>\s*([\s\S]*?)(?:<b>\[\d+\]<\/b>|\[2\]|\[4\])\s*<br\s*\/?>\s*<b>\(b\)<\/b>\s*([\s\S]*?)(?:<b>\[\d+\]<\/b>|\[2\]|\[4\])/i);
  if (m) return [stripTags(m[1]), stripTags(m[2])];

  // Pattern B: Separate cards with pr-qnum 1(a) and 1(b)
  const cardRe = /<span class="pr-qnum">\s*1\s*\(?([ab])\)?\s*<\/span>\s*<span class="pr-qtxt">([\s\S]*?)<\/span>/gi;
  const found = {};
  let cm;
  while ((cm = cardRe.exec(inner)) !== null) {
    found[cm[1].toLowerCase()] = stripTags(cm[2]).replace(/\s+/g, ' ').trim();
  }
  if (found.a && found.b) return [found.a, found.b];
  return null;
}

function extractModelQ1Pair(sec) {
  const text = sec.text.replace(/\s+/g, ' ').trim();
  // Legacy bundled wording
  const bundledM = text.match(/Explain one [a-z]+ consequence\s*\[\d+\]\s*and one [a-z]+ consequence\s*\[\d+\]/i);
  if (bundledM) return { bundled: bundledM[0] };

  // Split wording inside md-stem: "1(a) Explain ... [4] 1(b) Explain ... [4]" or "1(a) Describe ... [2] 1(b) Describe ... [2]"
  const m = text.match(/(?:Question\s*)?1\s*\(a\)[:\s]*((?:Explain|Describe)[\s\S]{10,180}?)\[\d+(?:\s*marks?)?\]\s*(?:Question\s*)?1\s*\(b\)[:\s]*((?:Explain|Describe)[\s\S]{10,180}?)\[\d+(?:\s*marks?)?\]/i);
  if (m) return { pair: [m[1].trim(), m[2].trim()] };

  // Alternate wording: "Question 1: (a) Describe ... [2] (b) Describe ... [2]"
  const m2 = text.match(/Question\s*1[:\s]*\(a\)\s*((?:Explain|Describe)[\s\S]{10,180}?)\[\d+(?:\s*marks?)?\]\s*\(b\)\s*((?:Explain|Describe)[\s\S]{10,180}?)\[\d+(?:\s*marks?)?\]/i);
  if (m2) return { pair: [m2[1].trim(), m2[2].trim()] };

  return null;
}

function extractPracticeStemsFromSection(sec, paperType) {
  const stems = [];
  const inner = sec.inner;

  if (paperType === 'p2p') {
    const q1 = extractPracticeQ1Pair(sec);
    if (q1) {
      stems.push({ slot: 'p2p_q1a', text: q1[0] });
      stems.push({ slot: 'p2p_q1b', text: q1[1] });
    }
    const q2m = inner.match(/<span class="pr-qnum">\s*2\s*<\/span>\s*<span class="pr-qtxt">([\s\S]*?)<\/span>/i);
    if (q2m) stems.push({ slot: 'p2p_q2', text: stripTags(q2m[1]).replace(/\s+/g, ' ').trim() });

    const optRe = /<div class="cme-q3-opt">[\s\S]*?<span[^>]*>([\s\S]*?)<\/span>\s*<\/div>/gi;
    let om;
    while ((om = optRe.exec(inner)) !== null) {
      const cleaned = stripTags(om[1]).replace(/\s*\[\d+\s*marks?\]\.?$/i, '').replace(/\s+/g, ' ').trim();
      stems.push({ slot: 'p2p_q3', text: cleaned });
    }
  } else if (paperType === 'p2b') {
    const q1 = extractPracticeQ1Pair(sec);
    if (q1) {
      stems.push({ slot: 'p2b_q1a', text: q1[0] });
      stems.push({ slot: 'p2b_q1b', text: q1[1] });
    }
    const cardRe = /<span class="pr-qnum">\s*([234])\s*<\/span>\s*<span class="pr-qtxt">([\s\S]*?)<\/span>/gi;
    let cm;
    while ((cm = cardRe.exec(inner)) !== null) {
      const num = cm[1];
      const txt = stripTags(cm[2]).replace(/\s+/g, ' ').trim();
      stems.push({ slot: num === '2' ? 'p2b_q2' : 'p2b_q34', text: txt });
    }
    // EEE renders Q3 & Q4 inside .eee-ec-h blocks
    const eeeRe = /<div class="eee-ec-h">[\s\S]*?<b>(?:EITHER|OR)\s+Question\s*[34]:<\/b>\s*([\s\S]*?)<b>\[\d+\s*marks?\]<\/b>/gi;
    let em;
    while ((em = eeeRe.exec(inner)) !== null) {
      stems.push({ slot: 'p2b_q34', text: stripTags(em[1]).replace(/\s+/g, ' ').trim() });
    }
  } else if (paperType === 'p1') {
    const q1 = extractPracticeQ1Pair(sec);
    if (q1) {
      stems.push({ slot: 'p1_q1a', text: q1[0] });
      stems.push({ slot: 'p1_q1b', text: q1[1] });
    }
    const cardRe = /<span class="pr-qnum">\s*(2\s*\([ab]\)|[3456])\s*<\/span>\s*<span class="pr-qtxt">([\s\S]*?)<\/span>/gi;
    let cm;
    while ((cm = cardRe.exec(inner)) !== null) {
      const lbl = cm[1].replace(/\s+/g, '').toLowerCase();
      const txt = stripTags(cm[2]).replace(/\s+/g, ' ').trim();
      const slot =
        lbl === '2(a)' ? 'p1_q2a' :
        lbl === '2(b)' ? 'p1_q2b' :
        lbl === '3' ? 'p1_q3' :
        lbl === '4' ? 'p1_q4' : 'p1_q56';
      stems.push({ slot, text: txt });
    }
  } else if (paperType === 'p3') {
    const cardRe = /<span class="pr-qnum"[^>]*>\s*(1|2\s*\(?[ab]\)?|2|3\s*\([abcd]\))\s*<\/span>\s*<span class="pr-qtxt"[^>]*>([\s\S]*?)<\/span>/gi;
    let cm;
    while ((cm = cardRe.exec(inner)) !== null) {
      const lbl = cm[1].replace(/\s+/g, '').toLowerCase();
      let txt = stripTags(cm[2]).replace(/\s+/g, ' ').trim();
      // Remove italic helper instruction lines inside p3 prompt cards
      txt = txt.replace(/\s*(?:Complete the two inference frames[\s\S]*|Explain using Sources[\s\S]*|Explain using both interpretations[\s\S]*|You may use Sources[\s\S]*)$/i, '').trim();
      const slot =
        lbl === '1' ? 'p3_q1' :
        lbl.startsWith('2') ? 'p3_q2' :
        `p3_q${lbl.replace(/[^a-d]/g, '')}`;
      stems.push({ slot, label: lbl, text: txt });
    }
  }

  return stems;
}

function extractModelStemsFromSection(sec) {
  const out = [];
  const mdStemRe = /<div class="md-stem[^"]*"[^>]*>([\s\S]*?)<\/div>/gi;
  let m;
  while ((m = mdStemRe.exec(sec.inner)) !== null) {
    const t = stripTags(m[1]).replace(/\s*\[\d+[\s\S]*?\]\.?$/i, '').replace(/\s+/g, ' ').trim();
    if (t) out.push(t);
  }
  return out;
}

function auditAwkwardStem(label, stem, rules, errors) {
  const t = decodeEntities(stem).replace(/\s+/g, ' ').trim();

  // Bundled legacy wording
  if (/Explain two consequences of/i.test(t)) {
    errors.push(`[${label}] Legacy pre-2025 stem "Explain two consequences of": "${t}"`);
  }
  if (/Describe two features of/i.test(t)) {
    errors.push(`[${label}] Legacy pre-2025 stem "Describe two features of": "${t}"`);
  }

  // Clunky double-noun narrative stem
  if (/Write a narrative account analysing the key events in the (?:end|rise|growth|fall) of .+ and the (?:creation|growth|fall|end) of/i.test(t)) {
    errors.push(`[${label}] Clunky double-noun narrative stem: "${t}"`);
  }

  // Bundled two-event Paper 2P Q3 stem before "for"
  if (rules.paper === 'p2p' && /^Explain the importance of /i.test(t)) {
    const beforeFor = t.split(/\bfor\b/i)[0] || '';
    if (/\band\s+(?:the\s+(?:Munich|growth|rise|formation|invasion|outbreak|fall|creation)|Black September|Fatah|PLO)\b/i.test(beforeFor)) {
      errors.push(`[${label}] Bundled two-event Q3 stem (isolate ONE event before "for"): "${t}"`);
    }
  }

  // Out-of-window years (skipped for BC-dated Ancient History units)
  if (!rules.bcDates && rules.maxYear) {
    const years = extractYears(t);
    for (const y of years) {
      if (y > rules.maxYear) {
        errors.push(`[${label}] Out-of-window year ${y} (> ${rules.maxYear}) in stem: "${t}"`);
      }
    }
  }
}

function isEightPlusModelHeading(sec, blockHtml) {
  const kind = sec.kind || '';
  if (/q1\b|secA-q1|models-q1/i.test(kind) && !/q2|q3|q4|q5|q6/i.test(kind)) return false;
  // Determine block header if inside .md-block
  const headM = blockHtml.match(/<span class="ex-qnum">([\s\S]*?)<\/span>/i);
  const marksM = blockHtml.match(/<span class="ex-marks">([\s\S]*?)<\/span>/i);
  const head = headM ? stripTags(headM[1]).trim() : '';
  const marks = marksM ? stripTags(marksM[1]).trim() : '';
  if (/^Q1\s*\(?[ab]?\)?$/i.test(head) || /^Q2\s*\(b\)$/i.test(head) || /^Q3\s*\([bc]\)$/i.test(head)) return false;
  if (/^Q2$|^Q2\s*\([ab]\)$|^Q3|^Q4|^Q5|^Q6|ALT VERDICT/i.test(head)) return true;
  if (/^(?:8|12|16)\s*\/\s*(?:8|12|16)|(?:8|12|16)\s*marks/i.test(marks)) return true;
  return /models-q2|models-q3|models-q4|models-q5|models-q6|models-secB-q3a|models-secB-q3d|practice[AB]?-models-[234]/i.test(kind);
}

function auditMdAnswers(sec, errors) {
  // Split by .md-block when present, else treat whole section as one block
  const blocks = [];
  const blockRe = /<div class="md-block[^"]*"[^>]*>([\s\S]*?)<\/div>\s*(?=<div class="(?:md-block|md-compare|md-cap|md-check|cme-upgrade|cme-plan|weimar-phrase|eee-)|<footer)/gi;
  let bm;
  let foundBlocks = false;
  while ((bm = blockRe.exec(sec.inner)) !== null) {
    foundBlocks = true;
    blocks.push(bm[1]);
  }
  const targets = foundBlocks ? blocks : [sec.inner];

  for (const blk of targets) {
    const isLongModel = isEightPlusModelHeading(sec, blk);
    const ansRe = /<div class="md-answer[^"]*"[^>]*>([\s\S]*?)<\/div>/gi;
    let am;
    while ((am = ansRe.exec(blk)) !== null) {
      const ansText = stripTags(am[1]).replace(/\s+/g, ' ').trim();
      // Remove inline phase tags like "1 · TRIGGER" or "INTRO + VERDICT"
      const cleaned = ansText
        .replace(/^\d+\s*·\s*[A-Z &/-]+\s+/g, '')
        .replace(/^(?:POINT \d+|ASPECT \d+|INTRO(?: \+ VERDICT)?|VERDICT|SUPPORT INT \d|EVALUATE INT \d|ALT INTRO|ALT PROOF|ALT CONCLUSION|OPENING \+ VERDICT|REASON \d|SIDE \d)\s*[·-]?\s*/gi, '');

      // Check AI sheen on ALL models (any mark tariff)
      for (const ban of BANNED_AI_SHEEN) {
        if (ban.re.test(cleaned)) {
          errors.push(`[p.${sec.page} ${sec.kind}] Banned AI-sheen term "${ban.label}" in model answer.`);
        }
      }

      // Check parentheses strictly on >= 8m essays (excluding short bold labels like "Inference 1 [2/2]:")
      if (isLongModel) {
        const parenMatches = cleaned.match(/\([^)]{1,80}\)/g) || [];
        // Ignore pure mark annotations like (8m) or (12/12) if ever present, flag prose parens
        const realParens = parenMatches.filter((p) => !/^\(\d+\s*m\)$|^\(\d+\/\d+\)$/.test(p.trim()));
        if (realParens.length > 0) {
          errors.push(`[p.${sec.page} ${sec.kind}] Parentheses inside >=8m essay prose: ${realParens.slice(0, 4).join(', ')}`);
        }
      }
    }
  }
}

function loadSpecCorpus(unitId) {
  if (!fs.existsSync(DEFAULT_SPEC_REGISTRY_PATH)) return null;
  const reg = JSON.parse(fs.readFileSync(DEFAULT_SPEC_REGISTRY_PATH, 'utf8'));
  const entry = reg.units?.[unitId];
  if (!entry?.specFile) return null;
  const specPath = path.join(DEFAULT_SPECS_DIR, entry.specFile);
  if (!fs.existsSync(specPath)) return null;
  const spec = JSON.parse(fs.readFileSync(specPath, 'utf8'));
  const chunks = [];
  if (spec.subtitle) chunks.push(spec.subtitle);
  for (const sec of spec.sections || []) {
    if (sec.title) chunks.push(sec.title);
    for (const top of sec.topics || []) {
      if (top.title) chunks.push(top.title);
      for (const pt of top.points || []) chunks.push(pt);
    }
  }
  const tokens = new Set(normText(chunks.join(' ')).split(/\s+/).filter((t) => t.length >= 2));
  // Expand simple plural/singular stems so e.g. "attacks" matches "attack"
  const expanded = new Set(tokens);
  for (const tok of tokens) {
    if (tok.endsWith('s') && tok.length > 4) expanded.add(tok.slice(0, -1));
  }
  return { specFile: entry.specFile, tokens: expanded };
}

function tokenMatchesSpec(tok, specTokens) {
  if (specTokens.has(tok)) return true;
  if (tok.endsWith('s') && tok.length > 4 && specTokens.has(tok.slice(0, -1))) return true;
  if (specTokens.has(`${tok}s`)) return true;
  const syns = SPEC_CORPUS_SYNONYMS[tok];
  if (syns && syns.some((s) => specTokens.has(s))) return true;
  return false;
}

function auditKdpInteriorHtml({
  unitId,
  html,
  presetsPath = DEFAULT_PRESETS_PATH,
  mockIndexDir = DEFAULT_MOCK_INDEX_DIR,
  recencyLedgerPath = DEFAULT_RECENCY_LEDGER_PATH,
  rapidRecapDir = DEFAULT_RAPID_RECAP_DIR,
  presetIds = null,
  skipQuizBank = false,
  enforceStrictRecency = false,
}) {
  const errors = [];
  const warnings = [];
  const rules = PAPER_RULES[unitId];
  if (!rules) {
    return { ok: false, unitId, errors: [`Unknown unitId "${unitId}" in PAPER_RULES.`], warnings };
  }

  const pushPolicy = (msg) => {
    if (rules.publishedLock && !enforceStrictRecency) warnings.push(`[publishedLock] ${msg}`);
    else errors.push(msg);
  };

  const sections = extractSections(html);
  const fullText = stripTags(html);
  const examTechSecs = sections.filter((s) => s.kind === 'exam-technique');
  const practiceSecAs = sections.filter((s) => s.kind === 'practice-secA');
  const practiceSecBs = sections.filter((s) => s.kind === 'practice-secB');
  const modelSecs = sections.filter((s) => /^models-/i.test(s.kind) || /^practice[AB]?-models-/i.test(s.kind));

  // 0. Non-Edexcel multi-board anti-bleed checks
  if (rules.board !== 'edexcel_1hi0') {
    if (/\b1HI0\b/.test(fullText)) {
      errors.push(`[${unitId}] Edexcel code "1HI0" leaked into non-Edexcel (${rules.board}) book.`);
    }
    if (/\b3-Aspect Rule\b|\bPEEL Bookends?\b/i.test(fullText)) {
      errors.push(`[${unitId}] Edexcel-specific technique jargon leaked into non-Edexcel (${rules.board}) book.`);
    }
    if (/\bEdexcel\b/i.test(fullText)) {
      errors.push(`[${unitId}] "Edexcel" leaked into non-Edexcel (${rules.board}) book.`);
    }
    if (/\bOfficial\s+AQA\b/i.test(fullText)) {
      errors.push(`[${unitId}] Banned "Official AQA" wording found in ${unitId}.`);
    }
    if (rules.rotatingSite && !/\b(?:202[5-9]|annual site supplement|generic site-method|site study lab)\b/i.test(fullText)) {
      errors.push(`[${unitId}] Rotating Historic Environment (${rules.board}) requires either an explicit exam-year edition badge OR generic Site-Method Lab + annual QR supplement.`);
    }
  }

  // 0B. Dedicated AQA 8145/2B Historic Environment 16-Mark Masterclass path
  if (rules.paper === 'aqa_he_16') {
    if (!/\b0\s*SPaG\b/i.test(fullText)) {
      errors.push(`[${unitId}] Missing explicit "0 SPaG" statement for AQA 8145/2B Q4.`);
    }
    if (!/\b2027\b/.test(fullText)) {
      errors.push(`[${unitId}] Missing explicit "2027" exam-year badge for rotating AQA Historic Environment.`);
    }
    if (/\+\s*4\s*SPaG|\b4\s*marks?\s*SPaG\b|\b20\s*marks?\s*\(incl?\.\s*SPaG\)/i.test(fullText)) {
      errors.push(`[${unitId}] Erroneous +4 SPaG claim found in AQA 8145/2B Q4 book (must be 0 SPaG).`);
    }

    const workedSecs = sections.filter((s) => /^models-q4-\d+$/i.test(s.kind));
    const unseenPromptSecs = sections.filter((s) => /^practice-q4-\d+$/i.test(s.kind));
    const unseenModelSecs = sections.filter((s) => /^practice-q4-model-\d+$/i.test(s.kind));

    if (workedSecs.length !== 3) {
      errors.push(`[${unitId}] Expected 3 worked Q4 model sections (data-kind="models-q4-*"), found ${workedSecs.length}.`);
    }
    if (unseenPromptSecs.length !== 3) {
      errors.push(`[${unitId}] Expected 3 unseen Q4 practice prompt sections (data-kind="practice-q4-1..3"), found ${unseenPromptSecs.length}.`);
    }
    if (unseenModelSecs.length !== 3) {
      errors.push(`[${unitId}] Expected 3 unseen Q4 exemplar sections (data-kind="practice-q4-model-1..3"), found ${unseenModelSecs.length}.`);
    }

    const allQ4Prompts = [];
    for (const sec of [...workedSecs, ...unseenPromptSecs]) {
      const m = sec.inner.match(/<div class="md-stem[^"]*"[^>]*>([\s\S]*?)<\/div>/i);
      const rawStem = m ? stripTags(m[1]).replace(/\s*\[\d+[\s\S]*?\]\.?$/i, '').replace(/\s+/g, ' ').trim() : '';
      if (!rawStem) {
        errors.push(`[p.${sec.page} ${sec.kind}] Missing .md-stem Q4 prompt.`);
        continue;
      }
      // Check year window excluding 2026/2027 edition years
      const years = extractYears(rawStem).filter((y) => y !== 2026 && y !== 2027);
      for (const y of years) {
        if (rules.maxYear && y > rules.maxYear) {
          errors.push(`[p.${sec.page} ${sec.kind}] Out-of-window year ${y} (> ${rules.maxYear}) in Q4 stem: "${rawStem}"`);
        }
      }
      allQ4Prompts.push({ page: sec.page, kind: sec.kind, stem: rawStem, norm: normText(rawStem) });
    }

    // Check zero duplicate / high-overlap stems across all 6 Q4 prompts
    for (let i = 0; i < allQ4Prompts.length; i++) {
      for (let j = i + 1; j < allQ4Prompts.length; j++) {
        const a = allQ4Prompts[i];
        const b = allQ4Prompts[j];
        if (a.norm === b.norm) {
          errors.push(`[${unitId}] Duplicate Q4 prompt: ${a.kind} (p.${a.page}) === ${b.kind} (p.${b.page})`);
        } else {
          // Compare quoted statement clause before "How far" so shared boilerplate doesn't inflate similarity
          const sa = a.stem.split(/how far does a study/i)[0] || a.stem;
          const sb = b.stem.split(/how far does a study/i)[0] || b.stem;
          const sim = jaccard(contentTokens(sa), contentTokens(sb));
          if (sim >= 0.5) {
            errors.push(`[${unitId}] Overlapping Q4 statements (Jaccard=${sim.toFixed(2)} >= 0.50): ${a.kind} "${sa.trim()}" vs ${b.kind} "${sb.trim()}"`);
          }
        }
      }
    }

    // Validate all 6 Q4 essays: 350–435 words, 0 parentheses, 0 banned AI sheen
    const allEssaySecs = [...workedSecs, ...unseenModelSecs];
    for (const sec of allEssaySecs) {
      const am = sec.inner.match(/<div class="md-answer[^"]*"[^>]*>([\s\S]*?)<\/div>/i);
      if (!am) {
        errors.push(`[p.${sec.page} ${sec.kind}] Missing .md-answer Q4 essay.`);
        continue;
      }
      const strippedHtml = am[1].replace(/<span class="md-tag-inline"[^>]*>[\s\S]*?<\/span>/gi, ' ');
      const essayText = stripTags(strippedHtml).replace(/\s+/g, ' ').trim();
      const wc = essayText.split(/\s+/).filter(Boolean).length;
      if (wc < 350 || wc > 435) {
        errors.push(`[p.${sec.page} ${sec.kind}] Q4 essay word count ${wc}w outside calibrated AQA G00574 envelope (350–435w).`);
      }
      const parens = essayText.match(/\([^)]{1,100}\)/g) || [];
      if (parens.length > 0) {
        errors.push(`[p.${sec.page} ${sec.kind}] Parentheses inside 16m essay prose: ${parens.slice(0, 4).join(', ')}`);
      }
      for (const ban of BANNED_AI_SHEEN) {
        if (ban.re.test(essayText)) {
          errors.push(`[p.${sec.page} ${sec.kind}] Banned AI-sheen term "${ban.label}" in Q4 essay.`);
        }
      }
    }

    // Quiz bank validation (60 curated items, pip-free, 100% bolded answers)
    auditKdpQuizBank(unitId, html, sections, errors, warnings, rules.quizExpected || 60);

    return {
      ok: errors.length === 0,
      unitId,
      board: rules.board,
      paper: rules.paper,
      errors,
      warnings,
      practiceCount: unseenPromptSecs.length,
      modelSectionCount: allEssaySecs.length,
    };
  }

  // 1. Check stale global wording & exam durations
  if (rules.paper === 'p3') {
    if (/No Optional Questions/i.test(fullText)) {
      errors.push(`[${unitId}] Stale pre-2025 wording found: "No Optional Questions" (Paper 3 has Q2(a) OR Q2(b) from 2025+).`);
    }
    if (/in case two optional 12-mark prompts/i.test(fullText)) {
      errors.push(`[${unitId}] Hedged Paper 3 Q2 wording found: "in case two optional 12-mark prompts" (must state Q2(a) OR Q2(b) explicitly).`);
    }
    if (/\b1\s*hr\s*20\s*mins?\b|\b80\s*mins?\b/i.test(examTechSecs.map((s) => s.text).join(' '))) {
      errors.push(`[${unitId}] Outdated Paper 3 duration (1 hr 20 mins / 80 mins); must be 1 hr 30 mins / 90 mins.`);
    }
    const techText = examTechSecs.map((s) => s.text).join(' ');
    if (!/1\s*(?:hr|hour)\s*30\s*min/i.test(techText) && !/90\s*mins?/i.test(techText)) {
      errors.push(`[${unitId}] Paper 3 Exam Technique page missing "1 hr 30 mins" / "90 mins".`);
    }
  } else if (rules.paper === 'p1') {
    const techText = examTechSecs.map((s) => s.text).join(' ');
    if (!/1\s*(?:hr|hour)\s*20\s*min/i.test(techText) && !/80\s*mins?/i.test(techText)) {
      errors.push(`[${unitId}] Paper 1 Exam Technique page missing "1 hr 20 mins" / "80 mins".`);
    }
  } else if (rules.paper === 'p2p' || rules.paper === 'p2b') {
    const techText = examTechSecs.map((s) => s.text).join(' ');
    if (/\b1\s*hr\s*45\s*min/i.test(techText) || /\b52\s*mins?\b/i.test(techText)) {
      errors.push(`[${unitId}] Outdated Paper 2 timing found (1h 45m / 52m); must be 1 hr 50 mins / 55 mins.`);
    }
    if (/\+\s*4\s*SPaG|\b4\s*marks?\s*SPaG\b/i.test(practiceSecAs.map((s) => s.text).join(' '))) {
      errors.push(`[${unitId}] Paper 2 Practice Paper erroneously claims SPaG marks (0 SPaG on Paper 2).`);
    }
  }

  // 2. Worked Model Q1(a) vs Q1(b) check (p1, p2b, p2p)
  if (rules.paper === 'p1' || rules.paper === 'p2b' || rules.paper === 'p2p') {
    for (const sec of modelSecs) {
      if (!/^models-.*q1|^models-secA/i.test(sec.kind)) continue;
      const res = extractModelQ1Pair(sec);
      if (res?.bundled) {
        errors.push(`[p.${sec.page} ${sec.kind}] Bundled single-event Q1 model wording: "${res.bundled}" — Q1(a) and Q1(b) MUST test two distinct events/features.`);
      } else if (res?.pair) {
        checkQ1Pair(`p.${sec.page} ${sec.kind}`, res.pair[0], res.pair[1], errors);
      }
    }
  }

  // 3. Unseen Practice Papers structural & stem checks
  if (practiceSecAs.length === 0) {
    errors.push(`[${unitId}] No data-kind="practice-secA" sections found.`);
  }

  const practiceStemsAll = [];
  practiceSecAs.forEach((sec, idx) => {
    const label = `Mock ${idx + 1} p.${sec.page}`;
    const stems = extractPracticeStemsFromSection(sec, rules.paper);
    const secB = practiceSecBs[idx];
    const secBStems = secB ? extractPracticeStemsFromSection(secB, rules.paper) : [];
    const combined = [...stems, ...secBStems];
    practiceStemsAll.push({ label, page: sec.page, stems: combined });

    if (rules.paper === 'p1' || rules.paper === 'p2b' || rules.paper === 'p2p') {
      const q1a = combined.find((s) => s.slot.endsWith('_q1a'));
      const q1b = combined.find((s) => s.slot.endsWith('_q1b'));
      if (!q1a || !q1b) {
        errors.push(`[${label}] Missing split Q1(a) and Q1(b) prompts.`);
      } else {
        checkQ1Pair(label, q1a.text, q1b.text, errors);
      }
    }

    if (rules.paper === 'p2p') {
      const q2 = combined.filter((s) => s.slot === 'p2p_q2');
      const q3 = combined.filter((s) => s.slot === 'p2p_q3');
      if (q2.length !== 1) errors.push(`[${label}] Paper 2P requires exactly 1 Q2 narrative prompt, found ${q2.length}.`);
      if (q3.length !== 3) errors.push(`[${label}] Paper 2P requires exactly 3 Q3 options, found ${q3.length}.`);
    } else if (rules.paper === 'p2b') {
      const q2 = combined.filter((s) => s.slot === 'p2b_q2');
      const q34 = combined.filter((s) => s.slot === 'p2b_q34');
      if (q2.length !== 1) errors.push(`[${label}] Paper 2B requires exactly 1 Q2 Explain why prompt, found ${q2.length}.`);
      if (q34.length !== 2) errors.push(`[${label}] Paper 2B requires Q3 AND Q4 essay options (2 total), found ${q34.length}.`);
      if (!/\bOR\b/.test(sec.text)) errors.push(`[${label}] Paper 2B missing explicit OR choice divider between Q3 and Q4.`);
    } else if (rules.paper === 'p1') {
      for (const req of ['p1_q2a', 'p1_q2b', 'p1_q3', 'p1_q4']) {
        if (!combined.some((s) => s.slot === req)) errors.push(`[${label}] Paper 1 missing ${req}.`);
      }
      const q56 = combined.filter((s) => s.slot === 'p1_q56');
      if (q56.length !== 2) errors.push(`[${label}] Paper 1 requires Q5 AND Q6 essay options (2 total), found ${q56.length}.`);
      if (!/\bOR\b/.test((secB?.text || '') + sec.text)) errors.push(`[${label}] Paper 1 missing explicit OR choice divider between Q5 and Q6.`);
    } else if (rules.paper === 'p3') {
      const q2s = combined.filter((s) => s.slot === 'p3_q2');
      if (q2s.length !== 2) {
        errors.push(`[${label}] Paper 3 (2025/2026+) MUST offer EITHER Q2(a) OR Q2(b) (2 distinct 12m "Explain why" prompts), found ${q2s.length}.`);
      } else {
        if (!/\bEITHER\b/i.test(sec.text) || !/\bOR\b/.test(sec.text)) {
          errors.push(`[${label}] Paper 3 Q2(a)/Q2(b) missing explicit EITHER / OR choice wording.`);
        }
        const tokA = contentTokens(q2s[0].text);
        const tokB = contentTokens(q2s[1].text);
        const sim = jaccard(tokA, tokB);
        if (sim >= 0.35) {
          errors.push(`[${label}] Paper 3 Q2(a) and Q2(b) overlap too closely (Jaccard=${sim.toFixed(2)} >= 0.35).`);
        }
        const yearsA = q2s[0].text.match(/\d{4}[–-]\d{2,4}/g) || [];
        const yearsB = new Set(q2s[1].text.match(/\d{4}[–-]\d{2,4}/g) || []);
        const sharedRanges = yearsA.filter((r) => yearsB.has(r));
        if (sharedRanges.length > 0) {
          errors.push(`[${label}] Paper 3 Q2(a) and Q2(b) share identical date range (${sharedRanges.join(', ')}).`);
        }
      }
      for (const req of ['p3_q1', 'p3_qa', 'p3_qb', 'p3_qc', 'p3_qd']) {
        if (!combined.some((s) => s.slot === req)) errors.push(`[${label}] Paper 3 missing ${req}.`);
      }
    }

    for (const s of combined) {
      auditAwkwardStem(`${label} ${s.slot}`, s.text, rules, errors);
    }
  });

  // 3B. Cross-mock internal duplicate check (protects multi-mock workbooks)
  const seenPracticeStems = new Map();
  for (const mock of practiceStemsAll) {
    for (const s of mock.stems) {
      const k = normText(cleanParityStem(s.text));
      if (k.length <= 20) continue;
      if (seenPracticeStems.has(k)) {
        errors.push(`[${mock.label} ${s.slot}] Duplicate stem across unseen mocks (also in ${seenPracticeStems.get(k)}): "${s.text}"`);
      } else {
        seenPracticeStems.set(k, `${mock.label} ${s.slot}`);
      }
    }
  }

  // 4. Worked Models stem hygiene, calibration, and duplicate check against Unseen Mocks
  const taughtModelStems = new Set();
  const practiceNormSet = new Set();
  for (const mock of practiceStemsAll) {
    for (const s of mock.stems) {
      const k = normText(s.text);
      if (k.length > 20) practiceNormSet.add(k);
    }
  }

  for (const sec of modelSecs) {
    auditMdAnswers(sec, errors);
    if (/^models-/i.test(sec.kind)) {
      const mStems = extractModelStemsFromSection(sec);
      for (const st of mStems) {
        auditAwkwardStem(`Model p.${sec.page}`, st, rules, errors);
        const k = normText(st);
        if (k.length > 25) {
          taughtModelStems.add(k);
          if (practiceNormSet.has(k)) {
            errors.push(`[Model p.${sec.page}] Exact same question repeated in Unseen Practice Paper: "${st}"`);
          }
        }
      }
    }
  }

  // 5. Mock Review Studio Preset & Shard Parity Gate
  if (fs.existsSync(presetsPath)) {
    const presets = JSON.parse(fs.readFileSync(presetsPath, 'utf8'));
    const rawUnitPresets = presets[unitId];
    const unitPresets = Array.isArray(rawUnitPresets)
      ? Array.isArray(presetIds) && presetIds.length > 0
        ? presetIds.map((id) => rawUnitPresets.find((p) => p.id === id)).filter(Boolean)
        : rawUnitPresets.filter((p) => !String(p.id || '').startsWith('kdp_book_mock_'))
      : [];
    if (Array.isArray(presetIds) && presetIds.length > 0 && unitPresets.length !== presetIds.length) {
      const missingIds = presetIds.filter((id) => !unitPresets.some((p) => p.id === id));
      errors.push(`[${unitId}] Missing requested presetId(s) in ${path.relative(ROOT, presetsPath)}: ${missingIds.join(', ')}`);
    }
    if (unitPresets.length === 0) {
      errors.push(`[${unitId}] Missing preset entries in ${path.relative(ROOT, presetsPath)}.`);
    } else {
      if (unitPresets.length !== practiceStemsAll.length) {
        errors.push(`[${unitId}] Preset count (${unitPresets.length}) !== Practice Papers in book (${practiceStemsAll.length}).`);
      }
      unitPresets.forEach((preset, idx) => {
        const bookMock = practiceStemsAll[idx];
        if (!bookMock) return;
        const pQs = preset.questions || [];
        const bQs = bookMock.stems;
        if (pQs.length !== bQs.length) {
          errors.push(`[${unitId} ${preset.id}] Question count mismatch: preset has ${pQs.length}, book ${bookMock.label} has ${bQs.length}.`);
        }
        const presetNorms = pQs.map((q) => normText(cleanParityStem(q.stem)));
        for (const bq of bQs) {
          const bn = normText(cleanParityStem(bq.text));
          if (!presetNorms.includes(bn)) {
            // Check if a close match exists so error message is actionable
            const best = pQs.find((pq) => jaccard(contentTokens(pq.stem), contentTokens(bq.text)) > 0.65);
            errors.push(
              `[${unitId} ${preset.id}] Book stem NOT exact match in presets:\n    Book:   "${bq.text}"${best ? `\n    Preset: "${best.stem}"` : ''}`,
            );
          }
        }
      });

      // Verify shard exists and includes preset IDs + normalized stems
      const shardPath = path.join(mockIndexDir, `${unitId}.json`);
      if (!fs.existsSync(shardPath)) {
        errors.push(`[${unitId}] Missing mock review index shard: ${path.relative(ROOT, shardPath)}.`);
      } else {
        const shard = JSON.parse(fs.readFileSync(shardPath, 'utf8'));
        const byId = new Map();
        for (const arr of Object.values(shard.questionsBySlot || {})) {
          for (const q of arr) byId.set(q.id, q);
        }
        for (const preset of unitPresets) {
          const mp = (shard.mockPapers || []).find((p) => p.id === preset.id);
          if (!mp) {
            errors.push(`[${unitId}] Preset "${preset.id}" missing from mock_review_index/${unitId}.json.`);
            continue;
          }
          if (rules.paper === 'p3') {
            const p3q2Slot = mp.slots?.p3_q2;
            if (!Array.isArray(p3q2Slot) || p3q2Slot.length !== 2) {
              errors.push(`[${unitId}] Shard "${preset.id}" slots.p3_q2 must be a 2-element array for Q2(a)/Q2(b). Got: ${JSON.stringify(p3q2Slot)}`);
            }
          }
          const shardStems = new Set();
          for (const v of Object.values(mp.slots || {})) {
            const ids = Array.isArray(v) ? v : [v];
            for (const id of ids) {
              const qObj = byId.get(id);
              if (qObj?.stem) shardStems.add(normText(cleanParityStem(qObj.stem)));
            }
          }
          for (const pq of preset.questions || []) {
            if (!shardStems.has(normText(cleanParityStem(pq.stem)))) {
              errors.push(`[${unitId}] Preset "${preset.id}" stem missing from compiled shard mock_review_index/${unitId}.json: "${pq.stem}"`);
            }
          }
        }
      }
    }
  } else {
    warnings.push(`Presets file not found: ${presetsPath}`);
  }

  // 6. Verbatim Spec-Stem Grounding Gate (unseen mandatory stems only)
  const specCorpus = loadSpecCorpus(unitId);
  const banList = TEXTBOOK_ONLY_STEM_BANLIST[unitId] || [];
  for (const mock of practiceStemsAll) {
    for (const s of mock.stems) {
      const cleanStem = cleanParityStem(decodeEntities(s.text).replace(/\s+/g, ' ').trim());
      for (const ban of banList) {
        if (ban.re.test(cleanStem)) {
          pushPolicy(`[${mock.label} ${s.slot}] Textbook-only sub-example in mandatory stem — ${ban.label}: "${cleanStem}"`);
        }
      }
      if (specCorpus && !rules.bcDates) {
        const coreToks = [...new Set(
          normText(cleanStem)
            .split(/\s+/)
            .filter((t) => t.length >= 3 && !SPEC_STOPWORDS.has(t) && !/^\d{4}$/.test(t)),
        )];
        if (coreToks.length >= 2) {
          const matched = coreToks.filter((t) => tokenMatchesSpec(t, specCorpus.tokens));
          const missing = coreToks.filter((t) => !tokenMatchesSpec(t, specCorpus.tokens));
          const ratio = matched.length / coreToks.length;
          if (ratio < 0.5) {
            pushPolicy(
              `[${mock.label} ${s.slot}] Low verbatim spec-stem alignment (${matched.length}/${coreToks.length} tokens in ${specCorpus.specFile}; missing: ${missing.join(', ')}): "${cleanStem}"`,
            );
          }
        }
      }
    }
  }

  // 7. Automated Past-Paper Recency Gate (blocks direct repeats of last 2 live series on unseen mocks)
  if (fs.existsSync(recencyLedgerPath)) {
    const ledger = JSON.parse(fs.readFileSync(recencyLedgerPath, 'utf8'));
    const unitLedger = ledger.units?.[unitId];
    for (const entry of unitLedger?.recentPapers || []) {
      const groups = entry.keywordGroups || [];
      for (const mock of practiceStemsAll) {
        for (const s of mock.stems) {
          if (entry.slotFilter && !entry.slotFilter.includes(s.slot)) continue;
          const expandedRaw = decodeEntities(s.text)
            .replace(/['’]s\b/gi, '')
            .replace(/\b(\d{2})(\d{2})\s*[–-]\s*(\d{2})\b/g, '$1$2 $1$3');
          const norm = ` ${normText(expandedRaw)} `;
          const hit = groups.some((grp) => grp.every((kw) => norm.includes(` ${normText(kw)} `)));
          if (hit) {
            pushPolicy(
              `[${mock.label} ${s.slot}] Recency collision with ${entry.series} ${entry.q} ("${entry.topic}"): "${s.text}"`,
            );
          }
        }
      }
    }
  } else {
    warnings.push(`Past-paper recency ledger not found: ${recencyLedgerPath}`);
  }

  // 8. rapid_recap board-code metadata parity (catches typos like P1 vs P5)
  if (rules.board === 'edexcel_1hi0' && rules.specCode && fs.existsSync(rapidRecapDir)) {
    const rrPath = path.join(rapidRecapDir, `${unitId}.json`);
    if (fs.existsSync(rrPath)) {
      const rr = JSON.parse(fs.readFileSync(rrPath, 'utf8'));
      const boards = Array.isArray(rr.boards) ? rr.boards : [];
      const expectedTag = `(${rules.specCode})`;
      if (!boards.some((b) => String(b).includes(expectedTag))) {
        errors.push(`[${unitId}] data/rapid_recap/${unitId}.json boards metadata missing expected code "${expectedTag}" (found: ${JSON.stringify(boards)}).`);
      }
    }
  }

  // 9. KDP 120-Q Quiz Quality Gate (zero pips, uniqueness, spec coverage, Answer Key bolding)
  if (!skipQuizBank) {
    auditKdpQuizBank(unitId, html, sections, errors, warnings);
  }

  return {
    ok: errors.length === 0,
    unitId,
    board: rules.board,
    paper: rules.paper,
    errors,
    warnings,
    practiceCount: practiceStemsAll.length,
    modelSectionCount: modelSecs.length,
  };
}

function runCli() {
  const args = process.argv.slice(2);
  const runAll = args.includes('--all');
  const unitArg = args.find((a) => a.startsWith('--unit='));
  const units = runAll
    ? [
        'edexcel_medicine',
        'weimar_nazi_germany',
        'cme_new',
        'gcse_cold_war',
        'eee',
        'crime_punishment',
        'aqa_he_elizabeth_2027_spanish_armada',
        'aqa_he_norman_2027_battle_of_hastings',
      ]
    : unitArg
      ? [unitArg.split('=')[1]]
      : [];

  if (units.length === 0) {
    console.error('Usage: node scripts/audit_kdp_exam_authenticity.cjs --all | --unit=<unitId>');
    process.exit(2);
  }

  let failed = 0;
  for (const unitId of units) {
    const htmlPath = path.join(ROOT, 'temp_backups', `kdp_tmp_${unitId}`, 'interior.html');
    if (!fs.existsSync(htmlPath)) {
      console.error(`❌ [${unitId}] Missing ${htmlPath}`);
      failed += 1;
      continue;
    }
    const html = fs.readFileSync(htmlPath, 'utf8');
    const res = auditKdpInteriorHtml({ unitId, html });
    if (res.ok) {
      console.log(`✅ [${unitId}] (${res.paper}) PASS — ${res.practiceCount} mock(s), ${res.modelSectionCount} model section(s), 0 errors`);
    } else {
      failed += 1;
      console.log(`❌ [${unitId}] (${res.paper}) FAIL — ${res.errors.length} error(s):`);
      res.errors.forEach((e, i) => console.log(`   ${i + 1}. ${e}`));
    }
    res.warnings.forEach((w) => console.log(`   ⚠️ ${w}`));
  }

  console.log(`\nSummary: ${units.length - failed}/${units.length} passed.`);
  if (failed > 0) process.exit(1);
}

module.exports = { auditKdpInteriorHtml, PAPER_RULES };

if (require.main === module) {
  runCli();
}
