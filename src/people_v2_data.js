/**
 * Key People v2 — Universal Data Overlay, Stage Classifier & Rival Pair Engine
 *
 * Powers all 61 KS2, KS3, GCSE & iGCSE units (leaving `ks1_*` on its dedicated
 * infant renderer). Zero edits to `data/*.json` and zero heavy UI imports so
 * `narrative_annotator.js` stays ultra-light.
 */

const GCSE_UNIT_IDS = new Set([
  'cme_new',
  'american_west',
  'anglo_saxon_norman',
  'richard_and_john',
  'henry_viii_ministers',
  'migrants_britain',
  'warfare_british_society',
  'gcse_cold_war',
  'crime_punishment',
  'eee',
  'edexcel_medicine',
  'usa',
  'russia_soviet_union',
  'maos_china',
  'weimar_nazi_germany',
]);

const SOLEMN_PEOPLE_UNITS = new Set(['the_shoah']);

export function isSolemnPeopleUnit(unitId) {
  return SOLEMN_PEOPLE_UNITS.has(String(unitId || '').trim().toLowerCase());
}

export function getPeopleUnitStage(unitId) {
  const id = String(unitId || '').trim().toLowerCase();
  if (!id) return 'ks3';
  if (id.startsWith('ks1_')) return 'ks1';
  if (id.startsWith('ks2_')) return 'ks2';
  if (id.startsWith('cie_') || id.startsWith('igcse_')) return 'igcse';
  if (
    GCSE_UNIT_IDS.has(id) ||
    id.startsWith('aqa_') ||
    id.startsWith('ocr_') ||
    id.startsWith('eduqas_')
  ) {
    return 'gcse';
  }
  return 'ks3';
}

export function isPeopleStudioV2Unit(unitId) {
  const id = String(unitId || '').trim().toLowerCase();
  if (!id) return false;
  return !id.startsWith('ks1_');
}

function normKey(raw) {
  return String(raw || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\([^)]*\)/g, ' ')
    .replace(/[^\p{L}\p{N}\s&-]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

export function firstSentence(text, maxWords = 38) {
  const clean = String(text || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*\n]+)\*/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
  if (!clean) return '';
  const protectedStr = clean
    .replace(/(\d)\.(\d)/g, '$1__DOT__$2')
    .replace(/\b(c|ca|Dr|Prof|St|Mr|Mrs|Gen|Lt|Col|Capt|Sgt|No|Nr|Jr|Sr|vs|v|e\.g|i\.e)\.\s+/gi, '$1__DOT__ ')
    .replace(/\b([A-Z])\.\s+/g, '$1__DOT__ ');
  const m = protectedStr.match(/^(.+?[.!?])(?:\s|$)/);
  const sentence = (m ? m[1] : protectedStr).replace(/__DOT__/g, '.').trim();
  const words = sentence.split(/\s+/);
  if (words.length <= maxWords) return sentence;
  // Prefer breaking neatly at a clause boundary (semicolon, em-dash, comma) in the back half
  let trimmed = words.slice(0, maxWords).join(' ');
  const clauseMatch = trimmed.match(/^(.{35,}[,;—–])(?:\s|$)/);
  if (clauseMatch && clauseMatch[1].split(/\s+/).length >= Math.floor(maxWords * 0.5)) {
    trimmed = clauseMatch[1].replace(/[,;—–]+$/, '');
  }
  const stopRx = /\s+\b(of|to|in|for|with|by|from|at|on|into|onto|and|or|but|the|a|an|that|which|as|their|his|her|its|was|were|is|are|who|where|when|than|such)\b$/i;
  trimmed = trimmed.replace(/[,;:\-–—]+$/, '').trim();
  while (stopRx.test(trimmed) && trimmed.split(/\s+/).length > 6) {
    trimmed = trimmed.replace(stopRx, '').replace(/[,;:\-–—]+$/, '').trim();
  }
  return trimmed + '…';
}

function shortLifespan(raw) {
  const s = String(raw || '').trim();
  if (!s) return '';
  const years = s.match(/\d{4}/g);
  if (years && years.length === 2 && !/ball|tyler/i.test(s)) {
    const prefix = /^c\.\s*/i.test(s) ? 'c. ' : '';
    return `${prefix}${years[0]}–${years[1]}`;
  }
  if (/ball.*tyler/i.test(s)) {
    return '1381 Revolt';
  }
  return s;
}

function humanizeRole(rawRole) {
  const s = String(rawRole || '').trim();
  if (!s) return '';
  const letters = s.replace(/[^A-Za-z]/g, '');
  if (letters.length >= 6 && letters === letters.toUpperCase()) {
    return s
      .toLowerCase()
      .replace(/(^|[\s&/–—(-])([a-z])/g, (m, sep, ch) => sep + ch.toUpperCase())
      .replace(/\b(Of|The|And|To|In|For|At|On|De|Von|Van)\b/g, (w, _p, offset) =>
        offset === 0 ? w : w.toLowerCase(),
      );
  }
  return s;
}

function cleanDisplayName(rawName) {
  const s = String(rawName || '').trim();
  // Strip trailing pure date/year parentheticals e.g. "(1908–1993)" or "(c. 8000 BC)"
  return s
    .replace(/\s*\(\s*(?:c\.\s*)?(?:b\.\s*|d\.\s*)?\d{1,4}(?:\s*(?:BC|AD|BCE|CE))?(?:\s*[–-]\s*(?:c\.\s*)?\d{1,4}(?:\s*(?:BC|AD|BCE|CE))?)?\s*\)\s*$/i, '')
    .trim() || s;
}

function cleanLessonChipTitle(rawTitle) {
  let clean = String(rawTitle || '')
    .replace(/^(?:Enquiry|Lesson|Unit)\s+\d+\s*:\s*/i, '')
    .replace(/^KT\s*\d+(?:\.\d+)?\s*:\s*/i, '')
    .replace(/^(?:Synoptic Assessment|Summative Assessment(?: Masterclass)?|Case Study|Depth Study|Historic Environment)\s*:\s*/i, '')
    .replace(/\s*\([^)]*\)\s*/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const shortMap = {
    '1066 & The Battle of Hastings': '1066 & Hastings',
    'Castles, Terror & The Domesday Book': 'Castles & Domesday',
    'Crown vs Church: Henry II & Thomas Becket': 'Henry II & Becket',
    'King John & Magna Carta': 'John & Magna Carta',
    'The Black Death & The Peasants’ Revolt': 'Black Death & Revolt',
    "The Black Death & The Peasants' Revolt": 'Black Death & Revolt',
  };
  if (shortMap[clean]) return shortMap[clean];
  if (clean.length <= 36) return clean;

  // Prefer a crisp headline before the first colon or dash
  const splitMatch = clean.match(/^(.{8,36}?)\s*[:—–]\s+/);
  if (splitMatch) return splitMatch[1].trim();

  // Otherwise keep the longest natural comma / "&" clause prefix <= 36 chars
  const clauses = clean.split(/\s*(?:,|&)\s*/).filter(Boolean);
  if (clauses.length > 1) {
    let built = clauses[0];
    for (let i = 1; i < clauses.length; i++) {
      const candidate = `${built} & ${clauses[i]}`;
      if (candidate.length <= 36) built = candidate;
      else break;
    }
    if (built.length <= 36 && built.length >= 8) {
      return built.replace(/\s+(?:of|the|and|to|in|for|with|on|from)$/i, '').trim();
    }
  }

  // Final word-boundary fallback (zero mid-word slice, zero dangling stopwords)
  const words = clean.split(/\s+/);
  let out = '';
  for (const w of words) {
    const next = out ? `${out} ${w}` : w;
    if (next.length > 34) break;
    out = next;
  }
  const stopRx = /\s+\b(of|to|in|for|with|by|from|at|on|and|or|the|a|an|vs)$/i;
  while (stopRx.test(out) && out.split(/\s+/).length > 2) {
    out = out.replace(stopRx, '').trim();
  }
  return out || clean.split(/\s+/)[0];
}

export function shortenGroupLabel(rawGroup) {
  let s = String(rawGroup || '').trim();
  if (!s) return 'General';
  if (/Jewish Life.*Persecution/i.test(s)) return 'Persecution & Defiance';
  if (/Ghettoisation.*Spiritual/i.test(s)) return 'Ghettos & Resistance';
  if (/Perpetrators.*Bureaucra/i.test(s)) return 'Perpetrators';
  if (/Resistance.*Rescue.*Liberation/i.test(s)) return 'Rescue & Resistance';
  if (/Civil Rights Movement/i.test(s)) return 'Civil Rights';
  if (/Vietnam War/i.test(s)) return 'Vietnam War';
  if (/Whitechapel/i.test(s)) return 'Whitechapel';
  if (/Western Front/i.test(s)) return 'Western Front';
  if (/Tier 1.*Monarch/i.test(s)) return 'Monarchs';
  if (/Tier 2.*Nobility/i.test(s)) return 'The Nobility';
  if (/Tier 3.*Gentry/i.test(s)) return 'The Gentry';
  if (/Tier 4.*(?:Professionals|Clergy)/i.test(s)) return 'Clergy & Scholars';
  if (/Tier 5.*Middling/i.test(s)) return 'Middling Sort';
  if (/Indigenous Leadership/i.test(s)) return 'Indigenous Leaders';

  // Strip leading emoji/symbol prefixes and parentheticals
  s = s.replace(/^[\p{Extended_Pictographic}\uFE0F\u200D\s]+/u, '');
  const colonIdx = s.indexOf(':');
  if (colonIdx > 0 && colonIdx < 28) {
    s = s.slice(colonIdx + 1).trim();
  }
  s = s
    .replace(/\s*\([^)]*\)\s*/g, ' ')
    .replace(/\bHistoric Environment\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
  const shortKnown = {
    'Medieval Medicine': 'Medieval',
    'Medical Renaissance': 'Renaissance',
    'Industrial Revolution Medicine': 'Industrial',
    'Modern Medicine': 'Modern',
    'Western Front': 'Western Front',
  };
  if (shortKnown[s]) return shortKnown[s];
  if (s.length <= 28) return s;
  const splitHead = s.match(/^(.{6,28}?)\s*[:—–,&]\s+/);
  if (splitHead) return splitHead[1].trim();
  const words = s.split(/\s+/);
  let out = '';
  for (const w of words) {
    const next = out ? `${out} ${w}` : w;
    if (next.length > 26) break;
    out = next;
  }
  return out.replace(/\s+(?:of|the|and|to|in|for|with|on)$/i, '').trim() || words[0];
}

const GROUP_TONES = ['blue', 'purple', 'amber', 'emerald', 'rose', 'teal'];

function groupToneFor(label, idx = 0) {
  const l = String(label || '').toLowerCase();
  if (/medieval|church|pope|bishop|witness/.test(l)) return 'purple';
  if (/renaissance|norman|civil rights|empire|nazi/.test(l)) return 'amber';
  if (/industrial|revolt|reform|resistance|rescuer|modern/.test(l)) return 'emerald';
  if (/western front|war|viking|persecut/.test(l)) return 'rose';
  if (/org|group|institution/.test(l)) return 'teal';
  return GROUP_TONES[idx % GROUP_TONES.length];
}

const GENERIC_NAME_STOPWORDS = new Set([
  'king', 'queen', 'prince', 'princess', 'pope', 'lord', 'lady', 'duke', 'duchess',
  'earl', 'count', 'sir', 'dame', 'saint', 'archbishop', 'bishop', 'cardinal',
  'pastor', 'father', 'doctor', 'prof', 'professor', 'president', 'governor',
  'general', 'marshal', 'field', 'admiral', 'grand', 'colonel', 'captain',
  'sergeant', 'major', 'lieutenant', 'chief', 'justice', 'emperor', 'empress',
  'tsar', 'pharaoh', 'kaiser', 'minister', 'chancellor', 'church', 'catholic',
  'royal', 'british', 'english', 'french', 'german', 'russian', 'soviet',
  'american', 'roman', 'greek', 'norman', 'saxon', 'anglo', 'viking', 'medieval',
  'national', 'health', 'service', 'party', 'league', 'union', 'alliance',
  'entente', 'society', 'committee', 'council', 'army', 'navy', 'forces', 'police',
  'women', 'men', 'people', 'poor', 'rural', 'town', 'city', 'state', 'house',
  'north', 'south', 'east', 'west', 'great', 'young', 'first', 'second', 'third',
  'with', 'from', 'that', 'this', 'their', 'about', 'into', 'over', 'under',
  'john', 'mary', 'henry', 'edward', 'william', 'george', 'charles', 'james',
  'richard', 'robert', 'thomas', 'martin', 'paul', 'peter', 'anne', 'jane',
  'elizabeth', 'alexander', 'joseph', 'david', 'franklin', 'walter', 'arthur',
  'johnny', 'theodore', 'friedrich', 'wilhelm', 'karl', 'ernst', 'heinrich',
]);

function escapeRegex(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Masks the target person's/group's own name & distinctive surname inside
 * auto-generated `Who Am I?` clues so the quiz never gives away the answer.
 */
export function maskEntityNameInClue(rawClue, entity) {
  let text = String(rawClue || '').trim();
  if (!text) return '';

  const isOrg = /^(?:org|group)/i.test(String(entity?.entity_type || entity?.entityType || entity?.type || '').trim());
  const replacement = isOrg ? 'this group' : 'this figure';

  const rawPhrases = [
    entity?.name,
    String(entity?.name || '').replace(/\([^)]*\)/g, ' '),
    ...(Array.isArray(entity?.aliases) ? entity.aliases : []),
  ]
    .map((s) => String(s || '').trim())
    .filter((s) => s.length >= 3);

  // Extract distinctive name parts (e.g. surnames >= 4 chars, avoiding common titles/first names)
  const tokenSet = new Set();
  for (const phrase of rawPhrases) {
    const cleaned = phrase.replace(/[()[\]“”"‘’']/g, ' ');
    cleaned.split(/[\s,&/–-]+/).forEach((tok) => {
      const bare = tok.replace(/[.,:;!?]+$/g, '');
      if (bare.length >= 5 && !GENERIC_NAME_STOPWORDS.has(bare.toLowerCase())) {
        tokenSet.add(bare);
      }
    });
  }

  // Sort longest phrases first so full names mask cleanly before tokens
  const phrases = [...new Set([...rawPhrases, ...tokenSet])]
    .filter((p) => p.length >= 4)
    .sort((a, b) => b.length - a.length);

  for (const p of phrases) {
    try {
      const rx = new RegExp(`(?<![A-Za-zÀ-ÿ])${escapeRegex(p)}(?:['’]s)?(?![A-Za-zÀ-ÿ])`, 'gi');
      text = text.replace(rx, (match) => {
        const isPoss = /['’]s$/i.test(match);
        return isPoss ? `${replacement}’s` : replacement;
      });
    } catch {
      // Ignore malformed token
    }
  }

  // Tidy duplicate adjacent replacements & leading capitalisation
  text = text
    .replace(new RegExp(`(${escapeRegex(replacement)})(\\s+${escapeRegex(replacement)})+`, 'gi'), replacement)
    .replace(/\s+/g, ' ')
    .trim();
  if (text) {
    text = text.charAt(0).toUpperCase() + text.slice(1);
  }
  if (text.length < 18) {
    const fallbackRole = humanizeRole(entity?.role || '');
    return fallbackRole ? `Known for this role: ${fallbackRole}.` : '';
  }
  return text;
}

const CURATED_PROFILES = {
  medieval_england: {
    'king edward the confessor': {
      shortName: 'Edward the Confessor',
      shortRole: 'Anglo-Saxon King of England (1042–1066)',
      side: { label: 'Anglo-Saxon Crown', tone: 'blue' },
      peek: 'Anglo-Saxon king who ruled for 24 years and rebuilt Westminster Abbey, but died in January 1066 with no child to inherit the throne.',
      bullets: [
        'Died childless in January 1066, sparking the crisis',
        'Both Harold Godwinson and Duke William claimed his promise',
      ],
      wanted: 'A peaceful Christian kingdom and a secure successor to Westminster’s throne.',
      keyMove: 'Died with no direct heir in January 1066, leaving three rivals to fight for England.',
      whoClue: 'I ruled England for 24 years, rebuilt Westminster Abbey, and died with no children in January 1066.',
    },
    'king harold ii': {
      shortName: 'Harold Godwinson',
      shortRole: 'Earl of Wessex & Anglo-Saxon King (1066)',
      side: { label: 'Anglo-Saxon', tone: 'blue' },
      peek: 'England’s wealthiest nobleman, chosen by the Witan as king in January 1066 after Edward the Confessor died.',
      bullets: [
        'Beat Harald Hardrada’s Vikings at Stamford Bridge (25 Sept)',
        'Fought William for five hours on Senlac Hill at Hastings',
      ],
      wanted: 'To defend England’s Anglo-Saxon throne against both Viking and Norman invaders.',
      keyMove: 'Force-marched 190 miles north to smash the Vikings, then 250 miles south to face William.',
      whoClue: 'Chosen king by the Witan in 1066, I beat the Vikings in Yorkshire before facing William at Hastings.',
    },
    'king harald hardrada': {
      shortName: 'Harald Hardrada',
      shortRole: 'Viking King of Norway (1046–1066)',
      side: { label: 'Viking Invader', tone: 'rose' },
      peek: 'Fierce Viking warrior-king of Norway ("Hard-Ruler") who sailed 300 longships to Yorkshire in 1066 to claim England.',
      bullets: [
        'Invaded northern England with 300 Viking longships',
        'Killed at Stamford Bridge — exhausting Harold’s army before Hastings',
      ],
      wanted: 'To restore a Viking empire over England using an old Scandinavian claim.',
      keyMove: 'Drew Harold’s army 190 miles north days before William landed in the south.',
      whoClue: 'Known as "Hard-Ruler", I sailed 300 Viking longships from Norway to claim England in September 1066.',
    },
    'william the conqueror': {
      shortName: 'William the Conqueror',
      shortRole: 'Duke of Normandy & First Norman King (1066–1087)',
      side: { label: 'Norman', tone: 'amber' },
      peek: 'Duke of Normandy who claimed Edward had promised him England and sailed across the Channel with Papal backing in 1066.',
      bullets: [
        'Won Hastings (1066) using cavalry feigned retreats',
        'Locked down England with 500 castles, terror and the Domesday Book',
      ],
      wanted: 'To seize the English crown and replace Anglo-Saxon lords with loyal Normans.',
      keyMove: 'Crushed the Harrying of the North (1069–70) and surveyed every shire in 1086.',
      whoClue: 'I crossed the Channel from Normandy, built 500 motte-and-bailey castles, and ordered the 1086 Domesday Book.',
    },
    'king henry ii': {
      shortName: 'King Henry II',
      shortRole: 'First Plantagenet King of England (1154–1189)',
      side: { label: 'The Crown', tone: 'blue' },
      peek: 'Energetic Plantagenet king determined to bring all of England — including the Church’s own courts — under royal law.',
      bullets: [
        'Made his friend Thomas Becket Archbishop in 1162',
        'Clashed over Church courts and walked barefoot in penance (1174)',
      ],
      wanted: 'One royal legal system where criminal priests faced the king’s courts.',
      keyMove: 'Issued the 1164 Constitutions of Clarendon, sparking a bitter feud with Becket.',
      whoClue: 'I made my best friend Archbishop of Canterbury hoping he would help me control Church courts.',
    },
    'archbishop thomas becket': {
      shortName: 'Thomas Becket',
      shortRole: 'Lord Chancellor & Archbishop of Canterbury',
      side: { label: 'The Church', tone: 'purple' },
      peek: 'Henry II’s close friend and wealthy Lord Chancellor, appointed Archbishop of Canterbury in 1162.',
      bullets: [
        'Defended independent Church courts against Henry II at Clarendon (1164)',
        'Murdered in Canterbury Cathedral (1170) and made a saint',
      ],
      wanted: 'To protect the independence of the Church and answer to the Pope, not the king.',
      keyMove: 'Resigned as Chancellor, refused to seal the Constitutions of Clarendon, and defied Henry.',
      whoClue: 'I traded silk robes for a rough hairshirt after becoming Archbishop and clashed with Henry II over Church courts.',
    },
    'king john': {
      shortName: 'King John',
      shortRole: 'King of England (1199–1216)',
      side: { label: 'The Crown', tone: 'blue' },
      peek: 'Younger brother of Richard the Lionheart who lost lands in France and raised heavy taxes on England’s barons.',
      bullets: [
        'Quarrelled with Pope Innocent III during a 5-year Interdict',
        'Forced by rebel barons to seal Magna Carta at Runnymede (1215)',
      ],
      wanted: 'Money and full royal power to win back his lost French empire.',
      keyMove: 'Sealed Magna Carta on 15 June 1215 — then got the Pope to cancel it.',
      whoClue: 'Nicknamed "Softsword" after losing Normandy, I was forced by rebel barons to seal Magna Carta in 1215.',
    },
    'pope innocent iii': {
      shortName: 'Pope Innocent III',
      shortRole: 'Head of the Catholic Church (1198–1216)',
      side: { label: 'The Church', tone: 'purple' },
      peek: 'The most powerful medieval Pope in Rome, claiming spiritual authority above every European king.',
      bullets: [
        'Locked English churches for five years under the 1208 Interdict',
        'Excommunicated King John (1209), then later annulled Magna Carta',
      ],
      wanted: 'Kings across Europe — including King John — to obey Rome over Church appointments.',
      keyMove: 'Used the Interdict and excommunication until John surrendered England as a papal fief.',
      whoClue: 'From Rome I locked English church doors for five years and excommunicated King John in 1209.',
    },
    'john ball & wat tyler': {
      shortName: 'John Ball & Wat Tyler',
      shortRole: 'Leaders of the 1381 Peasants’ Revolt',
      side: { label: 'Rebels', tone: 'emerald' },
      peek: 'Radical preacher John Ball and Kentish rebel leader Wat Tyler, who marched angry villagers toward London in 1381.',
      bullets: [
        'Protested the hated Poll Tax and harsh serfdom laws',
        'Led 30,000 rebels into London demanding freedom and fair rents',
      ],
      wanted: 'An end to serfdom, the Poll Tax, and unfair power held by rich lords.',
      keyMove: 'Marched 30,000 rebels into London and confronted King Richard II face to face.',
      whoClue: 'We led 30,000 rebels from Essex and Kent into London in 1381 against the Poll Tax and serfdom.',
    },
    'king richard ii': {
      shortName: 'King Richard II',
      shortRole: 'Boy King of England (1377–1399)',
      side: { label: 'The Crown', tone: 'blue' },
      peek: 'Only fourteen years old in 1381 when rebel peasants marched on London to protest his government’s Poll Taxes.',
      bullets: [
        'Rode out at age 14 to meet rebels at Mile End and Smithfield',
        'Promised freedom charters to send them home — then broke every promise',
      ],
      wanted: 'To calm the armed rebel army in London and restore royal control.',
      keyMove: 'Shouted "I shall be your captain!" after Tyler was stabbed, dispersing the revolt.',
      whoClue: 'At just fourteen years old, I rode out to Smithfield in 1381 to face the Peasant rebels.',
    },
  },
};

export const CURATED_COMPARE_PAIRS = {
  medieval_england: [
    {
      label: 'Harold vs Hardrada',
      badge: "Don't Mix Them Up · 1066",
      a: 'King Harold II (Harold Godwinson)',
      b: 'King Harald Hardrada',
      takeaway:
        'Almost identical names — completely different sides! Harold Godwinson was the Anglo-Saxon King of England; Harald Hardrada was the Viking King of Norway who invaded Yorkshire.',
    },
    {
      label: 'Harold vs William',
      badge: 'Battle of Hastings · 1066',
      a: 'King Harold II (Harold Godwinson)',
      b: 'William the Conqueror (Duke William of Normandy)',
      takeaway:
        'Harold fought on foot behind a Saxon shield wall after marching from Yorkshire; William used Norman knights and feigned retreats to win the English crown.',
    },
    {
      label: 'Henry II vs Becket',
      badge: 'Crown vs Church · 1162–74',
      a: 'King Henry II',
      b: 'Archbishop Thomas Becket',
      takeaway:
        'Former best friends who split over one question: should criminal priests be tried in royal courts (Henry) or independent Church courts (Becket)?',
    },
    {
      label: 'John vs Innocent III',
      badge: 'King vs Rome · 1208–15',
      a: 'King John',
      b: 'Pope Innocent III',
      takeaway:
        'John tried to control who became Archbishop of Canterbury; Pope Innocent III used the Interdict and excommunication to force John to kneel — then backed John by cancelling Magna Carta.',
    },
    {
      label: 'Ball & Tyler vs Richard II',
      badge: "Peasants' Revolt · 1381",
      a: 'John Ball & Wat Tyler',
      b: 'King Richard II',
      takeaway:
        'Rebels demanded freedom from serfdom and the Poll Tax; 14-year-old Richard II promised charters to send them home safely, then broke his word and executed the leaders.',
    },
  ],

  edexcel_medicine: [
    {
      label: 'Hippocrates vs Galen',
      badge: 'Exam Classic · Ancient Ideas',
      a: 'Hippocrates',
      b: 'Claudius Galen',
      takeaway:
        'Hippocrates (Greek) created the Four Humours and clinical observation; Galen (Roman) built the Theory of Opposites 500 years later and used animal dissection — endorsed by the Church for 1,400 years.',
    },
    {
      label: 'Vesalius vs Harvey',
      badge: 'Exam Classic · Renaissance',
      a: 'Andreas Vesalius',
      b: 'William Harvey',
      takeaway:
        'Vesalius (1543) mapped anatomy (structure) using human dissection and corrected 200+ Galen errors; Harvey (1628) proved physiology (how blood circulates in one direction pumped by the heart).',
    },
    {
      label: 'Pasteur vs Koch',
      badge: 'Exam Classic · Germ Theory',
      a: 'Louis Pasteur',
      b: 'Robert Koch',
      takeaway:
        'Pasteur (French, 1861) proved Germ Theory in general and later made vaccines; Koch (German) identified specific bacteria for individual diseases like anthrax, TB, and cholera using dyes and agar.',
    },
    {
      label: 'Simpson vs Lister',
      badge: 'Exam Classic · Surgery',
      a: 'James Simpson',
      b: 'Joseph Lister',
      takeaway:
        'Simpson solved pain with chloroform (anaesthetic, 1847); Lister solved infection with carbolic acid spray (antiseptic, 1865) — inspired by Pasteur’s Germ Theory.',
    },
    {
      label: 'Chadwick vs John Snow',
      badge: 'Exam Classic · Public Health',
      a: 'Edwin Chadwick',
      b: 'John Snow',
      takeaway:
        'Chadwick (1842) blamed disease on miasma and poverty, sparking the 1848 Public Health Act; John Snow (1854) used the Broad Street pump map to prove cholera spread through dirty water, not air.',
    },
    {
      label: 'Fleming vs Florey & Chain',
      badge: 'Exam Classic · Penicillin',
      a: 'Alexander Fleming',
      b: 'Howard Florey & Ernst Chain',
      takeaway:
        'Fleming discovered penicillin mould by accident in 1928 but stopped researching it; Florey and Chain (1939–41) purified it, tested it on mice and humans, and turned it into a mass-produced wartime drug.',
    },
  ],

  aqa_health_people: [
    {
      label: 'Vesalius vs Harvey',
      badge: 'Exam Classic · Renaissance',
      a: 'Andreas Vesalius',
      b: 'William Harvey',
      takeaway:
        'Vesalius mapped human anatomy (structure) through direct dissection; Harvey proved how blood circulates around the body pumped by the heart.',
    },
    {
      label: 'Pasteur vs Koch',
      badge: 'Exam Classic · Germ Theory',
      a: 'Louis Pasteur',
      b: 'Dr Robert Koch',
      takeaway:
        'Pasteur proved Germ Theory in 1861; Koch built on it by isolating the exact bacteria causing anthrax, tuberculosis, and cholera.',
    },
    {
      label: 'Simpson vs Lister',
      badge: 'Exam Classic · Surgery',
      a: 'Sir James Young Simpson',
      b: 'Joseph Lister',
      takeaway:
        'Simpson solved surgical pain with chloroform (1847); Lister solved surgical infection with carbolic acid antiseptic (1865).',
    },
    {
      label: 'Chadwick vs John Snow',
      badge: 'Exam Classic · Public Health',
      a: 'Edwin Chadwick',
      b: 'Dr John Snow',
      takeaway:
        'Chadwick linked poor sanitation to disease while still believing in miasma; Snow proved cholera was waterborne at the Broad Street pump (1854).',
    },
    {
      label: 'Jenner vs Montagu',
      badge: 'Vaccination vs Inoculation',
      a: 'Edward Jenner',
      b: 'Lady Mary Wortley Montagu',
      takeaway:
        'Lady Mary introduced smallpox inoculation (using live smallpox) from the Ottoman Empire; Jenner later developed safer vaccination using mild cowpox (1796).',
    },
  ],

  weimar_nazi_germany: [
    {
      label: 'Stresemann vs Brüning',
      badge: 'Exam Classic · Recovery vs Crisis',
      a: 'Gustav Stresemann',
      b: 'Heinrich Brüning',
      takeaway:
        'Stresemann (1923–29) stabilised Weimar with the Rentenmark, Dawes Plan, and Locarno Pact; Brüning ("the Hunger Chancellor", 1930–32) cut welfare during the Depression and ruled via Article 48.',
    },
    {
      label: 'von Papen vs von Schleicher',
      badge: 'Exam Classic · Backstairs Intrigue',
      a: 'Franz von Papen',
      b: 'Kurt von Schleicher',
      takeaway:
        'Rival aristocratic Chancellors in 1932 whose scheming persuaded Hindenburg to make Hitler Chancellor in January 1933 — believing they could control him.',
    },
    {
      label: 'Ebert vs Hindenburg',
      badge: 'Two Weimar Presidents',
      a: 'Friedrich Ebert',
      b: 'Paul von Hindenburg',
      takeaway:
        'Ebert (SPD) built the Weimar Republic and used Article 48 rarely to save democracy; Hindenburg (monarchist general) used Article 48 constantly and appointed Hitler in 1933.',
    },
    {
      label: 'Röhm vs Himmler',
      badge: 'SA vs SS · 1934',
      a: 'Ernst Röhm',
      b: 'Heinrich Himmler',
      takeaway:
        'Röhm led the 3-million-strong SA and wanted a socialist "second revolution" — purged in the Night of the Long Knives; Himmler’s loyal SS replaced them and ran the police state and camps.',
    },
    {
      label: 'Niemöller vs Bonhoeffer',
      badge: 'Church Resistance',
      a: 'Martin Niemöller',
      b: 'Dietrich Bonhoeffer',
      takeaway:
        'Both helped lead the Confessing Church against Nazi interference; Niemöller survived concentration camps after preaching openly, while Bonhoeffer joined the anti-Hitler plot and was executed in 1945.',
    },
  ],

  aqa_germany: [
    {
      label: 'Stresemann vs Brüning',
      badge: 'Recovery vs Depression',
      a: 'Gustav Stresemann',
      b: 'Heinrich Brüning',
      takeaway:
        'Stresemann oversaw the 1924–29 Weimar recovery; Brüning governed through austerity cuts and Article 48 during the Depression.',
    },
    {
      label: 'Ebert vs Hindenburg',
      badge: 'Two Weimar Presidents',
      a: 'Friedrich Ebert',
      b: 'Field Marshal Paul von Hindenburg',
      takeaway:
        'Ebert founded and defended Weimar democracy; Hindenburg favoured conservative rule by decree and appointed Hitler Chancellor in 1933.',
    },
    {
      label: 'Sophie Scholl vs Bonhoeffer',
      badge: 'Opposition in Nazi Germany',
      a: 'Sophie Scholl (with Hans Scholl)',
      b: 'Dietrich Bonhoeffer',
      takeaway:
        'Sophie Scholl led non-violent student leaflet resistance (White Rose); Dietrich Bonhoeffer combined Church opposition with involvement in the plot to remove Hitler.',
    },
  ],

  eee: [
    {
      label: 'Elizabeth I vs Mary, Queen of Scots',
      badge: 'Exam Classic · Rival Queens',
      a: 'Queen Elizabeth I',
      b: 'Mary, Queen of Scots (Mary Stuart)',
      takeaway:
        'Elizabeth was the Protestant ruler holding the English crown; her Catholic cousin Mary claimed a stronger hereditary right — becoming the focal point of plots until her execution in 1587.',
    },
    {
      label: 'Cecil vs Walsingham',
      badge: 'Elizabeth’s Two Key Ministers',
      a: 'Sir William Cecil (Lord Burghley)',
      b: 'Sir Francis Walsingham',
      takeaway:
        'Cecil managed government, finance, and cautious diplomacy as chief minister; Walsingham ran Elizabeth’s spy network and broke the Babington Plot.',
    },
    {
      label: 'Drake vs Raleigh',
      badge: 'Explorers & Privateers',
      a: 'Sir Francis Drake',
      b: 'Sir Walter Raleigh',
      takeaway:
        'Drake circumnavigated the globe (1577–80), raided Spanish treasure, and fought the Armada; Raleigh sponsored the Roanoke colony attempts in Virginia (1585–87).',
    },
    {
      label: 'Elizabeth I vs Philip II',
      badge: 'England vs Spain · 1588',
      a: 'Queen Elizabeth I',
      b: 'King Philip II of Spain',
      takeaway:
        'Rival Protestant and Catholic monarchs whose clashes over the Netherlands, piracy, and Mary’s execution escalated into the 1588 Spanish Armada.',
    },
  ],

  aqa_elizabethan_england: [
    {
      label: 'Elizabeth I vs Mary, Queen of Scots',
      badge: 'Exam Classic · Rival Queens',
      a: 'Queen Elizabeth I',
      b: 'Mary, Queen of Scots (Mary Stuart)',
      takeaway:
        'Elizabeth steered Protestant England carefully; Catholic Mary arrived in England in 1568 and became the figurehead for multiple plots.',
    },
    {
      label: 'Cecil vs Walsingham',
      badge: 'Policy vs Espionage',
      a: 'William Cecil, Lord Burghley',
      b: 'Sir Francis Walsingham',
      takeaway:
        'Cecil steered statecraft, finance, and Parliament; Walsingham uncovered Catholic conspiracies through his network of spies and codebreakers.',
    },
    {
      label: 'Drake vs Raleigh',
      badge: 'Exploration & Colonies',
      a: 'Sir Francis Drake (with John Hawkins)',
      b: 'Sir Walter Raleigh',
      takeaway:
        'Drake led privateering raids and fought the Armada; Raleigh organised and financed early settlement attempts in Virginia.',
    },
  ],

  crime_punishment: [
    {
      label: 'Howard vs Elizabeth Fry',
      badge: 'Exam Classic · Prison Reform',
      a: 'John Howard',
      b: 'Elizabeth Fry',
      takeaway:
        'John Howard (1770s) inspected prisons nationwide and pushed for clean cells, paid gaolers, and separation of prisoners; Elizabeth Fry (1817) pioneered education and fair treatment for women and children in Newgate Prison.',
    },
    {
      label: 'Fieldings vs Robert Peel',
      badge: 'Exam Classic · Policing',
      a: 'Henry Fielding & Sir John Fielding',
      b: 'Sir Robert Peel',
      takeaway:
        'The Fielding brothers founded the small London Bow Street Runners (1749); Home Secretary Robert Peel created the first full-time, salaried Metropolitan Police Force (1829).',
    },
    {
      label: 'William I vs Henry II',
      badge: 'Medieval Royal Law',
      a: 'King William I (William the Conqueror)',
      b: 'King Henry II',
      takeaway:
        'William used brutal deterrence (Forest Laws, murdrum fine, castles) to control conquered England; Henry II later standardised royal courts, travelling judges, and trial by jury.',
    },
    {
      label: 'Hopkins vs Fawkes',
      badge: 'Two Early Modern Threats',
      a: 'Matthew Hopkins',
      b: 'Robert Catesby & Guy Fawkes',
      takeaway:
        'Hopkins exploited Civil War chaos as the paid "Witchfinder General" (1645–47); Catesby and Fawkes led the Catholic 1605 Gunpowder Plot against Parliament.',
    },
  ],

  gcse_cold_war: [
    {
      label: 'Truman vs Stalin',
      badge: 'Origins of the Cold War',
      a: 'Harry S. Truman',
      b: 'Joseph Stalin',
      takeaway:
        'Truman pushed containment, the Marshall Plan, and nuclear deterrence; Stalin sought a Soviet buffer zone of loyal communist states across Eastern Europe.',
    },
    {
      label: 'Kennedy vs Khrushchev',
      badge: 'Berlin & Cuba · 1961–62',
      a: 'John F. Kennedy',
      b: 'Nikita Khrushchev',
      takeaway:
        'Faced off at Vienna, the Berlin Wall (1961), and the Cuban Missile Crisis (1962) — stepping back from nuclear war with the 1963 Hotline and Test Ban Treaty.',
    },
    {
      label: 'Reagan vs Gorbachev',
      badge: 'End of the Cold War',
      a: 'Ronald Reagan',
      b: 'Mikhail Gorbachev',
      takeaway:
        'Reagan ramped up US defence spending (SDI) while negotiating; Gorbachev’s glasnost, perestroika, and refusal to use force let Eastern Europe break free peacefully.',
    },
    {
      label: 'NATO vs Warsaw Pact',
      badge: 'Rival Military Alliances',
      a: 'NATO (North Atlantic Treaty Organisation)',
      b: 'The Warsaw Pact',
      takeaway:
        'NATO (1949) united the USA and Western European democracies; the Warsaw Pact (1955) locked the USSR and Eastern Bloc states into a Soviet-led military bloc.',
    },
  ],

  cold_war: [
    {
      label: 'Truman vs Stalin',
      badge: 'Origins of the Cold War',
      a: 'Harry S. Truman',
      b: 'Joseph Stalin',
      takeaway:
        'Truman championed containment and the Marshall Plan; Stalin consolidated Soviet control across Eastern Europe as a buffer zone.',
    },
    {
      label: 'Kennedy vs Khrushchev',
      badge: 'Berlin & Cuba · 1961–62',
      a: 'John F. Kennedy',
      b: 'Nikita Khrushchev',
      takeaway:
        'Clashed over the Berlin Wall and Cuban missiles before creating the direct Hotline to avoid accidental nuclear war.',
    },
    {
      label: 'Reagan vs Gorbachev',
      badge: 'End of the Cold War',
      a: 'Ronald Reagan',
      b: 'Mikhail Gorbachev',
      takeaway:
        'Moved from heightened Second Cold War tensions to the INF Treaty and the end of superpower rivalry.',
    },
  ],

  cme_new: [
    {
      label: 'Ben-Gurion vs Nasser',
      badge: 'Regional Leadership · 1948–56',
      a: 'David Ben-Gurion',
      b: 'Gamal Abdel Nasser',
      takeaway:
        'Ben-Gurion led the founding of Israel in 1948 and pushed military self-reliance; Nasser championed Arab nationalism, nationalised the Suez Canal (1956), and led Egypt until 1970.',
    },
    {
      label: 'Begin vs Sadat',
      badge: 'Camp David Accords · 1978–79',
      a: 'Menachem Begin',
      b: 'Anwar Sadat',
      takeaway:
        'Former adversaries who signed the first Israel–Egypt peace treaty at Camp David (1978–79), exchanging Sinai for formal diplomatic recognition.',
    },
    {
      label: 'Rabin vs Arafat',
      badge: 'Oslo Accords · 1993',
      a: 'Yitzhak Rabin',
      b: 'Yasser Arafat',
      takeaway:
        'Historic handshake at the White House (1993) establishing mutual recognition and the Palestinian Authority, though core final-status issues remained unresolved.',
    },
    {
      label: 'PLO / Fatah vs Hamas',
      badge: 'Palestinian Movements',
      a: 'Palestine Liberation Organization (PLO) & Fatah',
      b: 'Hamas (Islamic Resistance Movement)',
      takeaway:
        'The secular PLO/Fatah recognised Israel in the 1993 Oslo process; Islamist Hamas rejected Oslo and later took control of Gaza after the 2006–07 split.',
    },
  ],

  usa: [
    {
      label: 'Martin Luther King Jr. vs Malcolm X',
      badge: 'Exam Classic · Two Visions',
      a: 'Dr Martin Luther King Jr.',
      b: 'Malcolm X',
      takeaway:
        'MLK campaigned for integration through non-violent direct action and federal laws; Malcolm X argued for Black self-reliance, dignity, and "by any means necessary" (before softening on integration in 1964).',
    },
    {
      label: 'Marshall vs Parks & Robinson',
      badge: 'Lawsuits vs Grassroots Action',
      a: 'Thurgood Marshall',
      b: 'Rosa Parks & Jo Ann Robinson',
      takeaway:
        'Marshall fought segregation inside the Supreme Court (Brown v. Board, 1954); Parks and Robinson sparked mass grassroots boycotts on the streets of Montgomery (1955–56).',
    },
    {
      label: 'SNCC & CORE vs Black Panthers',
      badge: 'Direct Action vs Black Power',
      a: 'SNCC & CORE (Student Sit-Ins & Freedom Rides)',
      b: 'Black Panther Party (Huey P. Newton & Bobby Seale)',
      takeaway:
        'SNCC & CORE led integrated sit-ins and Freedom Rides; the Black Panthers combined armed self-defence patrols with free breakfast and community health programmes.',
    },
    {
      label: 'JFK vs LBJ',
      badge: 'Two Civil Rights Presidents',
      a: 'President John F. Kennedy',
      b: 'President Lyndon B. Johnson',
      takeaway:
        'Kennedy initially moved cautiously before proposing a major Civil Rights bill in 1963; Johnson used huge political leverage to pass the landmark 1964 Civil Rights Act and 1965 Voting Rights Act.',
    },
  ],

  us_civil_rights: [
    {
      label: 'MLK Jr. vs Malcolm X',
      badge: 'Two Approaches',
      a: 'Martin Luther King Jr. (1929–1968)',
      b: 'Malcolm X (1925–1965)',
      takeaway:
        'MLK championed non-violent integration and federal legislation; Malcolm X emphasised Black pride, independence, and self-defence.',
    },
    {
      label: 'Marshall vs Rosa Parks',
      badge: 'Courtroom vs Boycott',
      a: 'Thurgood Marshall (1908–1993)',
      b: 'Rosa Parks (1913–2005)',
      takeaway:
        'Marshall won landmark legal victories in the Supreme Court; Parks sparked the 381-day Montgomery Bus Boycott.',
    },
    {
      label: 'Ella Baker vs Fannie Lou Hamer',
      badge: 'Grassroots Organisers',
      a: 'Ella Baker (1903–1986)',
      b: 'Fannie Lou Hamer (1917–1977)',
      takeaway:
        'Baker mentored student leaders inside SNCC to build local power; Hamer challenged all-white Mississippi politics at the 1964 Democratic Convention.',
    },
  ],

  russia_soviet_union: [
    {
      label: 'Lenin vs Stalin',
      badge: 'Bolshevik Leader vs Totalitarian State',
      a: 'Vladimir Lenin',
      b: 'Joseph Stalin',
      takeaway:
        'Lenin led the 1917 October Revolution and introduced the mixed-economy NEP (1921); Stalin dismantled the NEP for rapid Five-Year Plans, forced collectivisation, and the Great Terror.',
    },
    {
      label: 'Trotsky vs Stalin',
      badge: '1924–28 Leadership Struggle',
      a: 'Leon Trotsky',
      b: 'Joseph Stalin',
      takeaway:
        'Trotsky backed "Permanent Revolution" worldwide and led the Red Army; Stalin controlled Party appointments, pushed "Socialism in One Country", and exiled Trotsky.',
    },
    {
      label: 'Nicholas II vs Kerensky',
      badge: '1917 · Tsar vs Provisional Govt',
      a: 'Tsar Nicholas II',
      b: 'Alexander Kerensky',
      takeaway:
        'Nicholas II’s autocratic rule collapsed in February 1917; Kerensky’s Provisional Government kept Russia inside WWI and lost support to the Bolsheviks by October.',
    },
  ],

  maos_china: [
    {
      label: 'Mao vs Chiang Kai-shek',
      badge: 'Civil War Rivals',
      a: 'Mao Zedong',
      b: 'Chiang Kai-shek',
      takeaway:
        'Mao led the Communist CCP powered by peasant support and guerrilla war; Chiang led the Nationalist KMT before retreating to Taiwan in 1949.',
    },
    {
      label: 'Mao vs Deng Xiaoping',
      badge: 'Ideology vs Pragmatism',
      a: 'Mao Zedong',
      b: 'Deng Xiaoping',
      takeaway:
        'Mao drove mass ideological campaigns like the Great Leap Forward and Cultural Revolution; Deng focused on practical economic recovery after the famine and post-Mao transition.',
    },
    {
      label: 'Liu Shaoqi vs Lin Biao',
      badge: 'Economic Pragmatist vs Mao Loyalists',
      a: 'Liu Shaoqi',
      b: 'Marshal Lin Biao',
      takeaway:
        'Liu helped rebuild China’s economy after 1961 and was purged as a "capitalist roader"; Lin Biao promoted Mao’s Little Red Book and led the PLA during the early Cultural Revolution.',
    },
  ],

  anglo_saxon_norman: [
    {
      label: 'Harold vs Hardrada',
      badge: "Don't Mix Them Up · 1066",
      a: 'King Harold II Godwinson',
      b: 'King Harald Hardrada of Norway',
      takeaway:
        'Similar names, totally different kingdoms! Harold Godwinson was England’s Anglo-Saxon king; Harald Hardrada was the Viking King of Norway killed at Stamford Bridge.',
    },
    {
      label: 'Harold vs William I',
      badge: 'Hastings · 1066',
      a: 'King Harold II Godwinson',
      b: 'King William I (‘the Conqueror’)',
      takeaway:
        'Harold relied on housecarls and the Saxon shield wall on foot; William combined archers, infantry, and Norman cavalry feigned retreats.',
    },
    {
      label: 'Edwin & Morcar vs Hereward',
      badge: 'Rebellions Against William',
      a: 'Earls Edwin of Mercia & Morcar of Northumbria',
      b: 'Hereward the Wake',
      takeaway:
        'Edwin and Morcar were wealthy northern earls who submitted early then revolted cautiously; Hereward led fierce local guerrilla resistance around the Isle of Ely (1070–71).',
    },
    {
      label: 'Stigand vs Lanfranc',
      badge: 'Two Archbishops of Canterbury',
      a: 'Archbishop Stigand of Canterbury',
      b: 'Archbishop Lanfranc of Canterbury',
      takeaway:
        'Stigand was the wealthy Anglo-Saxon archbishop accused of pluralism and removed in 1070; Norman Lanfranc rebuilt English churches and enforced strict Church discipline.',
    },
  ],

  aqa_norman_england: [
    {
      label: 'Harold vs Hardrada',
      badge: "Don't Mix Them Up · 1066",
      a: 'Harold II (Harold Godwinson)',
      b: 'Harald Hardrada (King of Norway)',
      takeaway:
        'Harold Godwinson defended England; Harald Hardrada invaded Yorkshire from Norway and died at Stamford Bridge.',
    },
    {
      label: 'Harold vs William I',
      badge: 'Battle of Hastings · 1066',
      a: 'Harold II (Harold Godwinson)',
      b: 'William I (Duke of Normandy & King)',
      takeaway:
        'Harold held Senlac Hill behind a shield wall; William’s Norman cavalry broke the line to claim the English crown.',
    },
    {
      label: 'Stigand vs Lanfranc',
      badge: 'Norman Church Reforms',
      a: 'Archbishop Stigand of Canterbury',
      b: 'Archbishop Lanfranc of Canterbury',
      takeaway:
        'Stigand symbolised old Anglo-Saxon Church abuses; Lanfranc replaced him in 1070 to centralise Norman monastic and cathedral reform.',
    },
  ],

  henry_viii_ministers: [
    {
      label: 'Wolsey vs Cromwell',
      badge: 'Exam Classic · Two Chief Ministers',
      a: 'Cardinal Thomas Wolsey',
      b: 'Thomas Cromwell, Earl of Essex',
      takeaway:
        'Wolsey served as a lavish Cardinal seeking papal permission for Henry’s annulment; Cromwell broke directly with Rome via Parliament and managed the Dissolution of the Monasteries.',
    },
    {
      label: 'Catherine of Aragon vs Anne Boleyn',
      badge: 'Two Tudor Queens',
      a: 'Queen Catherine of Aragon',
      b: 'Queen Anne Boleyn',
      takeaway:
        'Catherine was Henry’s devout Spanish wife for 24 years and mother of Mary I; Anne pushed Henry toward the Break with Rome and gave birth to Elizabeth I before her execution in 1536.',
    },
    {
      label: 'Thomas More vs Thomas Cranmer',
      badge: 'Conscience vs Reform',
      a: 'Sir Thomas More',
      b: 'Archbishop Thomas Cranmer',
      takeaway:
        'More refused the Oath of Supremacy and was executed for defending Catholic papal authority; Cranmer annulled Henry’s first marriage and moved England toward Protestant worship.',
    },
  ],

  monarchy_religion_power: [
    {
      label: 'Henry VIII vs Martin Luther',
      badge: 'Two Kinds of Reformation',
      a: 'King Henry VIII',
      b: 'Martin Luther',
      takeaway:
        'Luther challenged Catholic beliefs for religious reasons in Germany; Henry broke with Rome mainly for a royal annulment and political control of the English Church.',
    },
    {
      label: 'Elizabeth I vs Mary, Queen of Scots',
      badge: 'Rival Tudor Queens',
      a: 'Queen Elizabeth I',
      b: 'Mary, Queen of Scots',
      takeaway:
        'Elizabeth kept England Protestant with her Religious Settlement; Catholic cousin Mary became the focus of plots against Elizabeth’s throne.',
    },
    {
      label: 'James I / Charles I vs Cromwell',
      badge: 'Crown vs Parliament',
      a: 'King James I & King Charles I',
      b: 'Oliver Cromwell & The New Model Army',
      takeaway:
        'Stuart monarchs believed in the Divine Right of Kings; Cromwell led Parliament’s disciplined New Model Army to win the Civil War and establish the Commonwealth.',
    },
  ],

  great_war: [
    {
      label: 'Bismarck vs Kaiser Wilhelm II',
      badge: 'Cautious Diplomacy vs Weltpolitik',
      a: 'Otto von Bismarck',
      b: 'Kaiser Wilhelm II',
      takeaway:
        'Bismarck built careful alliances to keep France isolated and Germany secure; Wilhelm II sacked him in 1890, chased global empire (Weltpolitik), and built a rival navy.',
    },
    {
      label: 'Tirpitz vs Fisher',
      badge: 'Anglo-German Naval Race',
      a: 'Admiral Alfred von Tirpitz',
      b: 'Admiral Sir John "Jackie" Fisher',
      takeaway:
        'Tirpitz led Germany’s Naval Laws to rival Britain at sea; Fisher responded with HMS Dreadnought (1906), making older battleships obsolete overnight.',
    },
  ],

  great_war_part2: [
    {
      label: 'Wilson vs Clemenceau',
      badge: 'Treaty of Versailles · 1919',
      a: 'Woodrow Wilson',
      b: 'Georges Clemenceau',
      takeaway:
        'Wilson sought a fair, lasting peace through his 14 Points and League of Nations; Clemenceau demanded harsh reparations and security to stop Germany invading France again.',
    },
    {
      label: 'Haig vs Lloyd George',
      badge: 'Western Front Leadership',
      a: 'Field Marshal Sir Douglas Haig',
      b: 'David Lloyd George',
      takeaway:
        'Haig commanded British troops in major offensives like the Somme and Passchendaele; Prime Minister Lloyd George criticised heavy casualties and pushed for tighter political control.',
    },
  ],

  interwar_ww2: [
    {
      label: 'Chamberlain vs Churchill',
      badge: 'Appeasement vs Resistance',
      a: 'Neville Chamberlain',
      b: 'Winston Churchill',
      takeaway:
        'Chamberlain pursued appeasement at Munich (1938) hoping to avoid another world war while rearming; Churchill warned Hitler could not be trusted and led Britain from May 1940.',
    },
    {
      label: 'Hitler vs Stalin',
      badge: 'Rival Dictators · 1939–45',
      a: 'Adolf Hitler',
      b: 'Joseph Stalin',
      takeaway:
        'Brief tactical pact in August 1939 shattered by Germany’s 1941 invasion; Stalin’s Soviet Union then fought the bloodiest front of WWII to defeat Nazi Germany.',
    },
    {
      label: 'Alan Turing vs Joan Clarke',
      badge: 'Bletchley Park Codebreakers',
      a: 'Alan Turing',
      b: 'Joan Clarke',
      takeaway:
        'Turing designed the electromechanical Bombe machine to crack Enigma settings; Clarke broke crucial German naval codes inside Hut 8 while battling wartime gender barriers.',
    },
  ],

  age_of_revolutions: [
    {
      label: 'Fawcett vs Pankhurst',
      badge: 'Suffragists vs Suffragettes',
      a: 'Millicent Fawcett',
      b: 'Emmeline Pankhurst',
      takeaway:
        'Fawcett led peaceful, constitutional campaigning through the NUWSS (Suffragists); Pankhurst’s WSPU (Suffragettes) used militant direct action ("Deeds not words").',
    },
    {
      label: 'Louis XVI vs Robespierre',
      badge: 'French Revolution',
      a: 'King Louis XVI',
      b: 'Maximilien Robespierre',
      takeaway:
        'Absolute monarch Louis XVI lost power after financial collapse and was executed in 1793; Robespierre then led the radical Jacobins during the Reign of Terror.',
    },
    {
      label: 'Toussaint Louverture vs Napoleon',
      badge: 'Haitian Revolution vs Empire',
      a: 'Toussaint Louverture',
      b: 'Napoleon Bonaparte',
      takeaway:
        'Toussaint led enslaved revolutionaries in Saint-Domingue to win freedom; Napoleon sent armies trying to restore French rule and slavery — leading to Haiti’s independence in 1804.',
    },
  ],

  industrialisation_and_empire: [
    {
      label: 'Chadwick vs Bazalgette',
      badge: 'Public Health Reforms',
      a: 'Edwin Chadwick',
      b: 'Sir Joseph Bazalgette',
      takeaway:
        'Chadwick wrote the 1842 report proving sanitation shaped poverty and disease; engineer Bazalgette built London’s massive sewer network after the 1858 Great Stink.',
    },
    {
      label: 'Henry Cort vs James Watt',
      badge: 'Industrial Pioneers',
      a: 'Henry Cort',
      b: 'James Watt',
      takeaway:
        'Cort invented puddling and rolling to mass-produce wrought iron in Hampshire; Watt perfected the efficient steam engine powering factories, mines, and railways.',
    },
  ],
};

function findCuratedProfile(entity, unitId) {
  const unitKey = String(unitId || entity?.unitId || '').trim().toLowerCase();
  const unitMap = CURATED_PROFILES[unitKey];
  if (!unitMap) return null;

  const candidates = [
    entity?.name,
    entity?.displayName,
    entity?.jumpName,
    ...(Array.isArray(entity?.aliases) ? entity.aliases : []),
  ]
    .filter(Boolean)
    .map(normKey);

  for (const c of candidates) {
    if (unitMap[c]) return unitMap[c];
  }
  for (const [k, profile] of Object.entries(unitMap)) {
    if (candidates.some((c) => c && (c.includes(k) || k.includes(c)))) {
      return profile;
    }
  }
  return null;
}

/**
 * Automatically maps every `key_individuals` entity to the lesson number(s)
 * in which they appear — works generically across all 61 units with zero
 * manual JSON tagging.
 */
export function mapIndividualsToLessons(individuals = [], lessons = []) {
  const personLessonMap = new Map();
  const lessonCounts = lessons.map(() => 0);

  const lessonTexts = lessons.map((l) => {
    try {
      return JSON.stringify([l.title, l.key_enquiry, l.narrative_blocks, l.sources]).toLowerCase();
    } catch {
      return String(l?.title || '').toLowerCase();
    }
  });

  for (const person of individuals) {
    const needles = [
      person?.name,
      ...(Array.isArray(person?.aliases) ? person.aliases : []),
    ]
      .map((s) =>
        String(s || '')
          .replace(/\([^)]*\)/g, ' ')
          .replace(/\s+/g, ' ')
          .trim()
          .toLowerCase(),
      )
      .filter((s) => s.length >= 3);

    const nums = [];
    lessonTexts.forEach((txt, idx) => {
      if (needles.some((n) => txt.includes(n))) {
        nums.push(idx + 1);
        lessonCounts[idx]++;
      }
    });
    personLessonMap.set(person, nums);
  }

  const lessonFilters = lessons.map((l, idx) => ({
    index: idx + 1,
    key: `L${idx + 1}`,
    shortLabel: `L${idx + 1} · ${cleanLessonChipTitle(l.title)}`,
    fullTitle: String(l.title || `Lesson ${idx + 1}`),
    count: lessonCounts[idx],
  }));

  return { lessonFilters, personLessonMap };
}

/**
 * Returns a clean, spoiler-safe, age-calibrated profile object for both the
 * inline lesson Cast Peek and the People Studio v2 gallery/games across all
 * KS2, KS3, GCSE & iGCSE units.
 */
export function getQuickPeekData(entity, unitId, lessons = []) {
  const curated = findCuratedProfile(entity, unitId);
  const stage = getPeopleUnitStage(unitId);
  const isKs2 = stage === 'ks2';
  const rawType = String(entity?.entity_type || entity?.entityType || entity?.type || '').trim();
  const isGroup = /^group/i.test(rawType);
  const isOrg = /^(?:org|group)/i.test(rawType);
  const rawName = String(entity?.displayName || entity?.name || '').trim();
  const rawRole = humanizeRole(entity?.role || '');
  const rawDates = shortLifespan(entity?.lifespan || entity?.active_dates || '');

  let lessonNums = [];
  if (Array.isArray(lessons) && lessons.length > 0 && entity) {
    const { personLessonMap } = mapIndividualsToLessons([entity], lessons);
    lessonNums = personLessonMap.get(entity) || [];
  }

  if (curated) {
    return {
      shortName: curated.shortName,
      shortRole: curated.shortRole,
      lifespan: rawDates,
      side: curated.side,
      peek: curated.peek,
      bullets: curated.bullets,
      wanted: curated.wanted,
      keyMove: curated.keyMove,
      whoClue: curated.whoClue,
      lessonNums,
    };
  }

  const rawActions = Array.isArray(entity?.strategic_actions)
    ? entity.strategic_actions
    : Array.isArray(entity?.achievements)
      ? entity.achievements
      : entity?.actions
        ? [entity.actions]
        : [];

  const shortGroup = entity?.group ? shortenGroupLabel(entity.group) : '';
  const sideLabel = isOrg
    ? isKs2
      ? 'Key Group'
      : isGroup
        ? 'Community Group'
        : 'Organisation'
    : shortGroup
      ? shortGroup
      : isKs2
        ? 'Historical Person'
        : 'Key Figure';
  const sideTone = isOrg ? 'teal' : shortGroup ? groupToneFor(shortGroup) : 'blue';

  const peekSource = entity?.origins || entity?.bio || entity?.significance || '';
  const maxBulletWords = isKs2 ? 32 : 36;
  let bullets = rawActions
    .slice(0, 2)
    .map((a) => firstSentence(a, maxBulletWords))
    .filter(Boolean);
  if (bullets.length === 0 && entity?.significance) {
    bullets = [firstSentence(entity.significance, 40)];
  }

  const rawClueSource = entity?.significance || rawActions[0] || entity?.origins || entity?.bio || '';
  const clueCandidate = firstSentence(rawClueSource, isKs2 ? 32 : 36);
  const whoClue = maskEntityNameInClue(clueCandidate, entity);

  return {
    shortName: cleanDisplayName(rawName),
    shortRole: rawRole || (entity?.group ? shortenGroupLabel(entity.group) : ''),
    lifespan: rawDates,
    side: { label: sideLabel, tone: sideTone },
    peek: firstSentence(peekSource, isKs2 ? 34 : 40),
    bullets,
    wanted: firstSentence(entity?.origins || rawRole || entity?.bio || '', isKs2 ? 30 : 36),
    keyMove: firstSentence(entity?.significance || rawActions[0] || entity?.bio || '', isKs2 ? 32 : 38),
    whoClue,
    lessonNums,
  };
}
