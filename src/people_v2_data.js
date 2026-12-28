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
  'spain_new_world',
  'british_america',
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
    id.startsWith('eduqas_') ||
    id.startsWith('alevel_')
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
  if (/ball.*tyler/i.test(s)) {
    return '1381 Revolt';
  }
  // Never collapse multi-event, non-range, or living-person strings into fake year spans.
  if (/[·&]|present|excavated|published|breakthrough|congress|glorious revolution/i.test(s)) {
    return s;
  }
  if (/\bdied\b.*&|\bborn\b.*\(/i.test(s)) {
    return s;
  }

  const formatEraRange = (src) => {
    const cleanSrc = String(src || '').trim();
    const rx =
      /^(?:(?:reigned|lived|flourished|active(?:\s+home\s+front)?|community\s+presence|founded|r\.|fl\.)\s+)?(?:(\d{1,2}(?:\/\d{1,2})?\s+[A-Za-z]+\s+))?(c\.?\s*)?(AD\s+|CE\s+)?(\d{3,4})(?:\s*(BC|BCE|AD|CE))?\s*[–—-]\s*(?:(\d{1,2}(?:\/\d{1,2})?\s+[A-Za-z]+\s+))?(after\s+)?(c\.?\s*)?(AD\s+|CE\s+)?(\d{3,4})(?:\s*(BC|BCE|AD|CE))?$/i;
    const m = cleanSrc.match(rx);
    if (!m) return null;

    const cStart = m[2] ? 'c. ' : '';
    const eraStartPrefix = m[3] ? `${m[3].trim().toUpperCase()} ` : '';
    const y1 = m[4];
    const eraStartSuffix = m[5] ? ` ${m[5].toUpperCase()}` : '';
    const afterEnd = m[7] ? 'after ' : '';
    const cEnd = m[8] && !afterEnd ? 'c. ' : '';
    const eraEndPrefix = m[9] ? `${m[9].trim().toUpperCase()} ` : '';
    const y2 = m[10];
    const eraEndSuffix = m[11] ? ` ${m[11].toUpperCase()}` : '';

    // Mixed BC–AD span (e.g. "c. 400 BC–AD 43")
    if ((eraStartSuffix === ' BC' || eraStartSuffix === ' BCE') && (eraEndPrefix || eraEndSuffix === ' AD' || eraEndSuffix === ' CE')) {
      const endEra = eraEndPrefix ? `${eraEndPrefix}${y2}` : `${y2}${eraEndSuffix}`;
      return `${cStart}${y1}${eraStartSuffix}–${afterEnd}${cEnd}${endEra}`;
    }
    // Shared BC/BCE range (e.g. "c. 2670–2560 BC", "1479–1458 BC")
    if (eraEndSuffix === ' BC' || eraEndSuffix === ' BCE') {
      return `${cStart}${y1}–${afterEnd}${cEnd}${y2}${eraEndSuffix}`;
    }
    // Plain AD/CE or bare year range (e.g. "1748–1793", "c. 1788–after 1833")
    return `${cStart}${y1}–${afterEnd}${y2}`;
  };

  // Case 1: Leading prose/role with a single parenthetical range and no other years outside
  const parenMatch = s.match(/^([^()0-9]+)\(([^()]+)\)$/);
  if (parenMatch) {
    const formatted = formatEraRange(parenMatch[2]);
    if (formatted) return formatted;
  }

  // Case 2: Single range optionally followed by a parenthetical note containing no years
  const trailingNoteMatch = s.match(/^([^()]+?)(?:\s*\([^()0-9]*\))?$/);
  if (trailingNoteMatch) {
    const candidate = trailingNoteMatch[1].trim();
    const formatted = formatEraRange(candidate);
    if (formatted) return formatted;
  }

  // Case 3: Single range followed by a short parenthetical containing only non-year info like "(18th Dynasty)" or "(63 Years & 7 Months)"
  const simpleLead = s.match(/^((?:reigned|lived|flourished|active(?:\s+home\s+front)?|community\s+presence|r\.|fl\.)\s+[^()]+?)\s*\(([^()]+)\)$/i);
  if (simpleLead && !/\b(?:1\d{3}|20\d{2})\b/.test(simpleLead[2])) {
    const formatted = formatEraRange(simpleLead[1]);
    if (formatted) return formatted;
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

  american_west: [
    {
      label: 'Sitting Bull vs Crazy Horse',
      badge: 'Lakota Resistance · 1876',
      a: 'Sitting Bull (Tȟatȟáŋka Íyotake)',
      b: 'Crazy Horse (Tȟašúŋke Witkó)',
      takeaway:
        'Sitting Bull was the Hunkpapa holy man and spiritual leader uniting the Plains alliance; Crazy Horse was the brilliant Oglala war leader who led decisive attacks at Rosebud and Little Bighorn.',
    },
    {
      label: 'Sitting Bull vs Custer',
      badge: 'Little Bighorn · 1876',
      a: 'Sitting Bull (Tȟatȟáŋka Íyotake)',
      b: 'Lt-Col. George Armstrong Custer',
      takeaway:
        'Sitting Bull rallied Lakota, Northern Cheyenne, and Arapaho defenders to protect the Black Hills; Custer ignored scouts and split his 7th Cavalry into a fatal defeat at the Greasy Grass.',
    },
    {
      label: 'Red Cloud vs Black Kettle',
      badge: 'Two Plains Strategies · 1860s',
      a: 'Red Cloud (Maȟpíya Lúta)',
      b: 'Black Kettle (Mo’ôhtávêheto’o)',
      takeaway:
        'Red Cloud waged successful war along the Bozeman Trail to force the 1868 Fort Laramie Treaty; Black Kettle pursued peace treaties with US officials yet saw his village attacked at Sand Creek and Washita.',
    },
    {
      label: 'McCoy vs Iliff',
      badge: 'Cow Towns vs Open Range',
      a: 'Joseph G. McCoy',
      b: 'John Wesley Iliff',
      takeaway:
        'McCoy built the first major Kansas cow town at Abilene linked to the railway; Iliff proved cattle could survive Northern Plains winters year-round on open-range ranches in Colorado.',
    },
  ],

  aqa_america_opportunity: [
    {
      label: 'Hoover vs Roosevelt',
      badge: 'Depression & New Deal · 1929–33',
      a: 'Herbert Hoover',
      b: 'Franklin D. Roosevelt',
      takeaway:
        'Hoover trusted "rugged individualism" and limited government intervention during the Depression; Roosevelt launched the sweeping New Deal to deliver relief, recovery, and reform.',
    },
    {
      label: 'Roosevelt vs Huey Long',
      badge: 'New Deal vs Radical Critics',
      a: 'Franklin D. Roosevelt',
      b: 'Huey Long',
      takeaway:
        'Roosevelt tried to rescue capitalism through regulated reforms and jobs agencies; Louisiana Senator Huey Long argued the New Deal did not go far enough and campaigned to "Share Our Wealth".',
    },
    {
      label: 'Martin Luther King Jr. vs Malcolm X',
      badge: 'Two Civil Rights Visions · 1960s',
      a: 'Dr Martin Luther King Jr.',
      b: 'Malcolm X',
      takeaway:
        'MLK pressed for racial integration through non-violent protest and federal laws; Malcolm X challenged gradualism by championing Black pride, independence, and self-defence.',
    },
    {
      label: 'Rosa Parks vs Fannie Lou Hamer',
      badge: 'Grassroots Organisers · 1955–64',
      a: 'Rosa Parks',
      b: 'Fannie Lou Hamer',
      takeaway:
        'Parks sparked the year-long Montgomery Bus Boycott as a disciplined NAACP strategist; Hamer rallied Mississippi sharecroppers for voting rights and challenged segregation at the 1964 Democratic Convention.',
    },
  ],

  aqa_cold_war: [
    {
      label: 'Truman vs Stalin',
      badge: 'Origins of the Cold War · 1945–53',
      a: 'Harry S. Truman',
      b: 'Joseph Stalin',
      takeaway:
        'Truman backed containment, the Marshall Plan, and NATO to stop communist expansion; Stalin secured a buffer zone of loyal Soviet-controlled states across Eastern Europe.',
    },
    {
      label: 'Kennedy vs Khrushchev',
      badge: 'Berlin & Cuba · 1961–62',
      a: 'John F. Kennedy',
      b: 'Nikita Khrushchev',
      takeaway:
        'Faced off over the Berlin Wall and Soviet missiles in Cuba before choosing negotiation, a direct hotline, and the 1963 Test Ban Treaty to step back from nuclear war.',
    },
    {
      label: 'Nagy vs Dubček',
      badge: 'Hungary 1956 vs Prague 1968',
      a: 'Imre Nagy',
      b: 'Alexander Dubček',
      takeaway:
        'Nagy tried to pull Hungary out of the Warsaw Pact and was executed after Soviet tanks crushed the 1956 uprising; Dubček sought "socialism with a human face" inside the bloc before Warsaw Pact troops ended the Prague Spring.',
    },
    {
      label: 'Gagarin vs Katherine Johnson',
      badge: 'The Space Race · 1960s',
      a: 'Yuri Gagarin',
      b: 'Katherine Johnson',
      takeaway:
        'Soviet cosmonaut Gagarin became the first human in space in 1961; NASA mathematician Johnson calculated the orbital trajectories that carried US astronauts safely into orbit and to the Moon.',
    },
  ],

  aqa_conflict_asia: [
    {
      label: 'Kim Il Sung vs Syngman Rhee',
      badge: 'Divided Korea · 1948–53',
      a: 'Kim Il Sung',
      b: 'Syngman Rhee',
      takeaway:
        'Both leaders wanted to reunite Korea under their own rule — Kim led Soviet-backed communist North Korea while Rhee led US-backed anti-communist South Korea.',
    },
    {
      label: 'Truman vs MacArthur',
      badge: 'Limited War vs Escalation · 1950–51',
      a: 'President Harry S. Truman',
      b: 'General Douglas MacArthur',
      takeaway:
        'Truman wanted a limited Korean War to prevent a direct clash with China or the USSR; MacArthur pushed publicly for total victory and nuclear escalation until Truman dismissed him in 1951.',
    },
    {
      label: 'Ho Chi Minh vs Ngo Dinh Diem',
      badge: 'Divided Vietnam · 1955–63',
      a: 'Ho Chi Minh',
      b: 'President Ngo Dinh Diem',
      takeaway:
        'Ho Chi Minh led communist North Vietnam with strong anti-colonial appeal; US-backed Diem ruled South Vietnam through authoritarian policies that deepened Buddhist and rural opposition.',
    },
    {
      label: 'General Giap vs Westmoreland',
      badge: 'Guerrilla War vs Attrition · 1964–68',
      a: 'General Vo Nguyen Giap',
      b: 'General William Westmoreland',
      takeaway:
        'Giap used flexible guerrilla tactics, tunnels, and long-term endurance to outlast a superpower; Westmoreland relied on search-and-destroy missions and heavy firepower to measure enemy losses.',
    },
  ],

  aqa_conflict_interwar: [
    {
      label: 'Wilson vs Clemenceau',
      badge: 'Treaty of Versailles · 1919',
      a: 'Woodrow Wilson',
      b: 'Georges Clemenceau',
      takeaway:
        'Wilson pushed his Fourteen Points and League of Nations to build a fair, lasting peace; Clemenceau demanded harsh reparations and border security to stop Germany attacking France again.',
    },
    {
      label: 'Stresemann vs Briand',
      badge: 'Locarno Diplomacy · 1925–28',
      a: 'Gustav Stresemann',
      b: 'Aristide Briand',
      takeaway:
        'Former wartime rivals who led the 1925 Locarno Treaties and Kellogg-Briand Pact, temporarily easing Franco-German tensions and bringing Germany into the League of Nations.',
    },
    {
      label: 'Haile Selassie vs Mussolini',
      badge: 'Abyssinian Crisis · 1935–36',
      a: 'Emperor Haile Selassie I',
      b: 'Benito Mussolini',
      takeaway:
        'Mussolini invaded Abyssinia to build a fascist empire with modern weapons and poison gas; Emperor Haile Selassie appealed directly to the League of Nations, exposing its failure to stop aggression.',
    },
    {
      label: 'Chamberlain vs Churchill',
      badge: 'Appeasement Debate · 1937–39',
      a: 'Neville Chamberlain',
      b: 'Winston Churchill',
      takeaway:
        'Chamberlain signed the 1938 Munich Agreement hoping to avoid another world war while Britain rearmed; Churchill warned that appeasing Hitler would only encourage further aggression.',
    },
  ],

  aqa_conflict_ww1: [
    {
      label: 'Tirpitz vs Fisher',
      badge: 'Anglo-German Naval Race',
      a: 'Grand Admiral Alfred von Tirpitz',
      b: 'Admiral Sir John "Jackie" Fisher',
      takeaway:
        'Tirpitz expanded Germany’s High Seas Fleet to challenge British sea power; Fisher answered by launching HMS Dreadnought (1906), sparking an expensive battleship arms race.',
    },
    {
      label: 'Franz Ferdinand vs Princip',
      badge: 'Sarajevo · June 1914',
      a: 'Archduke Franz Ferdinand',
      b: 'Gavrilo Princip',
      takeaway:
        'Franz Ferdinand was heir to the Austro-Hungarian Empire touring Sarajevo; Bosnian Serb nationalist Princip assassinated him on 28 June 1914, triggering the July Crisis and world war.',
    },
    {
      label: 'Haig vs Sassoon',
      badge: 'High Command vs Trench Protest',
      a: 'Field Marshal Sir Douglas Haig',
      b: 'Captain Siegfried Sassoon MC',
      takeaway:
        'Haig commanded massive British offensives on the Western Front believing attrition would break Germany; decorated officer Sassoon risked court-martial to protest the war’s human cost.',
    },
    {
      label: 'Ludendorff vs Foch',
      badge: 'Final Offensives · 1918',
      a: 'General Erich Ludendorff',
      b: 'Marshal Ferdinand Foch',
      takeaway:
        'Ludendorff gambled everything on Germany’s Spring Offensive of 1918 before exhausting his army; Allied Supreme Commander Foch coordinated the Hundred Days counter-offensive that forced the Armistice.',
    },
  ],

  aqa_migration_empires: [
    {
      label: 'Henry V vs Joan of Arc',
      badge: 'Hundred Years’ War · 1415–31',
      a: 'King Henry V',
      b: 'Joan of Arc',
      takeaway:
        'Henry V won Agincourt (1415) and brought English armies deep into France; Joan of Arc rallied French morale at Orléans (1429) and helped turn the war decisively against England.',
    },
    {
      label: 'Hawkins vs Equiano',
      badge: 'Slave Trade vs Abolition',
      a: 'Sir John Hawkins',
      b: 'Olaudah Equiano',
      takeaway:
        'Hawkins pioneered early English involvement in the transatlantic slave trade in the 1560s; formerly enslaved author Equiano exposed its brutality to help build the British abolition movement.',
    },
    {
      label: 'Clive vs Rani Lakshmibai',
      badge: 'Company Rule vs 1857 Rebellion',
      a: 'Robert Clive',
      b: 'Rani Lakshmibai of Jhansi',
      takeaway:
        'Clive secured East India Company dominance over Bengal at Plassey (1757); a century later, Queen Lakshmibai led fierce armed resistance in the 1857 Rebellion against British expansion.',
    },
    {
      label: 'Rhodes vs Gandhi',
      badge: 'Imperialism vs Independence',
      a: 'Cecil Rhodes',
      b: 'Mahatma Gandhi',
      takeaway:
        'Rhodes promoted aggressive British expansion across southern Africa through mining monopolies and colonial politics; Gandhi championed non-violent civil disobedience to win Indian independence.',
    },
  ],

  aqa_power_people: [
    {
      label: 'King John vs Langton',
      badge: 'Magna Carta · 1215',
      a: 'King John (John Lackland)',
      b: 'Archbishop Stephen Langton',
      takeaway:
        'King John abused royal justice and taxes to fund wars in France; Archbishop Langton helped steer the rebellious barons toward the 1215 Magna Carta limiting royal power by law.',
    },
    {
      label: 'Charles I vs Cromwell',
      badge: 'Crown vs Parliament · 1642–49',
      a: 'King Charles I',
      b: 'Oliver Cromwell',
      takeaway:
        'Charles I defended the Divine Right of Kings and ruled without Parliament; Cromwell built the disciplined New Model Army that defeated the Royalists and later led the English Commonwealth.',
    },
    {
      label: 'Cromwell vs Lilburne',
      badge: 'Army Command vs Levellers · 1647',
      a: 'Oliver Cromwell',
      b: 'John Lilburne ("Freeborn John")',
      takeaway:
        'Both fought against Charles I, but split over what should replace monarchy: Cromwell wanted order led by property owners, while Leveller John Lilburne demanded wider votes and legal equality.',
    },
    {
      label: 'Lovett vs Cobden',
      badge: 'Chartists vs Middle-Class Reform',
      a: 'William Lovett',
      b: 'Richard Cobden MP',
      takeaway:
        'Working-class Chartist Lovett drafted the 1838 People’s Charter demanding universal male suffrage; middle-class manufacturer Cobden led the Anti-Corn Law League focused on free trade and cheaper bread.',
    },
  ],

  migrants_britain: [
    {
      label: 'Flemish ‘Strangers’ vs Huguenots',
      badge: 'Protestant Refugee Waves',
      a: 'Flemish & Walloon ‘Strangers’ of Sandwich & Canterbury',
      b: 'Huguenot Refugees of Spitalfields & Soho',
      takeaway:
        'Both fled religious persecution in Europe and strengthened English crafts: the ‘Strangers’ transformed Kent weaving and market gardening in the 1560s, while French Huguenots boosted silk-weaving and banking after 1685.',
    },
    {
      label: 'Sancho vs Equiano',
      badge: 'Georgian Black Londoners',
      a: 'Ignatius Sancho',
      b: 'Olaudah Equiano (Gustavus Vassa)',
      takeaway:
        'Sancho became a respected Westminster grocer, writer, and Britain’s first recorded Black voter; Equiano published a bestselling autobiography and campaigned tirelessly across Britain against the slave trade.',
    },
    {
      label: 'Claudia Jones vs Paul Stephenson',
      badge: 'Post-War Anti-Racism · 1958–63',
      a: 'Claudia Jones',
      b: 'Paul Stephenson OBE',
      takeaway:
        'Jones founded the West Indian Gazette and Notting Hill’s Caribbean Carnival to unite communities after the 1958 riots; Stephenson led the 1963 Bristol Bus Boycott that helped end workplace colour bars.',
    },
    {
      label: 'Mangrove Nine vs Jayaben Desai',
      badge: 'Courtroom & Workplace Campaigns · 1970s',
      a: 'Frank Crichlow, Altheia Jones-LeCointe & Darcus Howe',
      b: 'Jayaben Desai',
      takeaway:
        'The Mangrove Nine defeated police harassment charges at the Old Bailey (1970), exposing institutional bias; Jayaben Desai led East African Asian women workers during the landmark 1976–78 Grunwick strike.',
    },
  ],

  ocr_alexander: [
    {
      label: 'Philip II vs Alexander',
      badge: 'Father & Son · Macedon',
      a: 'King Philip II of Macedon',
      b: 'Alexander III of Macedon ("Alexander the Great")',
      takeaway:
        'Philip II forged the sarissa phalanx and united Greece through diplomacy and force; Alexander inherited his father’s battle-tested army and used it to conquer the Persian Empire.',
    },
    {
      label: 'Alexander vs Darius III',
      badge: 'Fall of Persia · 334–330 BC',
      a: 'Alexander III of Macedon ("Alexander the Great")',
      b: 'King Darius III of Persia',
      takeaway:
        'Alexander led aggressive shock cavalry charges in person at Issus and Gaugamela; Darius III relied on vast imperial armies and retreated when his centre collapsed, losing his empire and throne.',
    },
    {
      label: 'Alexander vs Cleitus',
      badge: 'Persian Customs vs Macedonian Loyalty',
      a: 'Alexander III of Macedon ("Alexander the Great")',
      b: 'Cleitus the Black',
      takeaway:
        'Alexander adopted Persian court dress and praised his own achievements to rule a vast empire; veteran commander Cleitus defended old Macedonian equality and was killed in a drunken rage in 328 BC.',
    },
    {
      label: 'Alexander vs Porus',
      badge: 'Battle of the Hydaspes · 326 BC',
      a: 'Alexander III of Macedon ("Alexander the Great")',
      b: 'King Porus of Paurava',
      takeaway:
        'Alexander outflanked Porus across a monsoon-swollen river to win a costly victory; impressed by the Indian king’s courage against overwhelming odds, Alexander restored Porus to rule as an ally.',
    },
  ],

  ocr_cleopatra: [
    {
      label: 'Cleopatra vs Ptolemy XIII',
      badge: 'Alexandrian Civil War · 48–47 BC',
      a: 'Queen Cleopatra VII Thea Philopator',
      b: 'King Ptolemy XIII & His Regency Council (Pothinus, Achillas, Theodotus)',
      takeaway:
        'Co-rulers split into civil war: Ptolemy XIII’s court advisers tried to win Rome’s favour by killing Pompey, while Cleopatra outmanoeuvred them by winning Julius Caesar’s direct backing.',
    },
    {
      label: 'Julius Caesar vs Mark Antony',
      badge: 'Cleopatra’s Two Roman Allies',
      a: 'Gaius Julius Caesar',
      b: 'Marcus Antonius (Mark Antony)',
      takeaway:
        'Caesar restored Cleopatra to Egypt’s throne and kept her alliance centred in Rome until his murder in 44 BC; Mark Antony partnered with her openly in the East, turning Roman opinion against them both.',
    },
    {
      label: 'Cleopatra vs Octavia',
      badge: 'Rival Wives & Roman Propaganda',
      a: 'Queen Cleopatra VII Thea Philopator',
      b: 'Octavia Minor',
      takeaway:
        'Octavian’s propaganda cast his sister Octavia as the loyal, modest Roman wife wronged by Antony — portraying Egyptian Queen Cleopatra as a dangerous foreign ruler threatening Rome itself.',
    },
    {
      label: 'Mark Antony vs Octavian',
      badge: 'Battle of Actium · 31 BC',
      a: 'Marcus Antonius (Mark Antony)',
      b: 'Gaius Julius Caesar Octavianus (Octavian / Augustus)',
      takeaway:
        'Mark Antony relied on eastern wealth, Cleopatra’s fleet, and his battlefield reputation; Octavian weaponised propaganda, Senate loyalty, and Agrippa’s naval skill to win the final civil war.',
    },
  ],

  ocr_foundations_of_rome: [
    {
      label: 'Romulus vs Numa Pompilius',
      badge: 'Warrior Founder vs Peace King',
      a: 'Romulus',
      b: 'Numa Pompilius of Cures',
      takeaway:
        'Tradition credited Romulus with founding Rome through warfare, walls, and the Senate; his Sabine successor Numa built Rome’s religious calendar, priesthoods, and lasting traditions of peace.',
    },
    {
      label: 'Servius Tullius vs Tarquin the Proud',
      badge: 'Reformer vs Tyrant King',
      a: 'Servius Tullius (Etruscan Mastarna)',
      b: "Lucius Tarquinius Superbus ('Tarquin the Proud')",
      takeaway:
        'Servius Tullius organised the Roman census and citizen assembly to share civic duties; Tarquin seized power without Senate approval and ruled by fear as Rome’s final king.',
    },
    {
      label: 'Tarquin the Proud vs Brutus',
      badge: 'Birth of the Republic · 509 BC',
      a: "Lucius Tarquinius Superbus ('Tarquin the Proud')",
      b: 'Lucius Junius Brutus',
      takeaway:
        'Tarquin symbolised unchecked royal tyranny; after the outrage against Lucretia, Brutus rallied Romans to expel the kings and swear never to tolerate a monarch again.',
    },
    {
      label: 'Sicinius Vellutus vs Appius Claudius',
      badge: 'Plebeian Secession & Rights',
      a: 'Lucius Sicinius Vellutus',
      b: 'Verginia, Lucius Icilius and Appius Claudius',
      takeaway:
        'Sicinius led the 494 BC plebeian walkout that won the Tribunes of the Plebs to defend ordinary citizens; decades later, patrician Decemvir Appius Claudius abused his power until a second secession restored plebeian protections.',
    },
  ],

  ocr_persian_empire: [
    {
      label: 'Cyrus II vs Croesus',
      badge: 'Conquest of Lydia · c. 546 BC',
      a: 'Cyrus II ("Cyrus the Great")',
      b: 'King Croesus of Lydia',
      takeaway:
        'Croesus ruled wealthy Lydia and misread the Delphic oracle before attacking Persia; Cyrus outmanoeuvred his cavalry at Sardis and absorbed Asia Minor into the growing Persian Empire.',
    },
    {
      label: 'Cyrus II vs Cambyses II',
      badge: 'Empire Founder vs Egypt Conqueror',
      a: 'Cyrus II ("Cyrus the Great")',
      b: 'Cambyses II',
      takeaway:
        'Cyrus built the Achaemenid Empire across Media, Lydia, and Babylon using respected local customs; his son Cambyses expanded it further by conquering Egypt, though Greek writers portrayed him far more harshly.',
    },
    {
      label: 'Darius I vs Miltiades',
      badge: 'Battle of Marathon · 490 BC',
      a: 'Darius I ("Darius the Great")',
      b: 'Miltiades the Younger',
      takeaway:
        'Darius I sent a seaborne punitive expedition to punish Athens for backing the Ionian Revolt; Athenian general Miltiades used a double-envelopment charge on Marathon’s plain to halt the Persians.',
    },
    {
      label: 'Xerxes I vs Leonidas & Themistocles',
      badge: 'Thermopylae & Salamis · 480 BC',
      a: 'Xerxes I ("King of Kings")',
      b: 'King Leonidas of Sparta and Themistocles of Athens',
      takeaway:
        'Xerxes launched a vast land-and-sea invasion of mainland Greece; Leonidas delayed his army at Thermopylae’s narrow pass while Themistocles trapped the Persian navy in the straits of Salamis.',
    },
  ],

  richard_and_john: [
    {
      label: 'Richard I vs King John',
      badge: 'Exam Classic · Two Angevin Brothers',
      a: 'King Richard I (‘Lionheart’)',
      b: 'King John (‘Lackland’)',
      takeaway:
        'Richard won fame as a crusader and kept Normandy intact while ruling from abroad; John stayed in England yet lost Normandy, clashed with the Pope, and faced rebellion over Magna Carta.',
    },
    {
      label: 'Richard I vs Saladin',
      badge: 'Third Crusade · 1191–92',
      a: 'King Richard I (‘Lionheart’)',
      b: 'Sultan Saladin (Salah al-Din Yusuf)',
      takeaway:
        'Two respected military rivals who fought to a stalemate across the Holy Land — signing the 1192 Treaty of Jaffa, leaving Jerusalem under Muslim rule with guaranteed access for Christian pilgrims.',
    },
    {
      label: 'King John vs Philip II',
      badge: 'Loss of Normandy · 1202–04',
      a: 'King John (‘Lackland’)',
      b: 'King Philip II Augustus of France',
      takeaway:
        'John alienated key barons across his French lands through harsh justice and the fate of Arthur of Brittany; patient Capetian king Philip II exploited those mistakes to capture Château Gaillard and Normandy.',
    },
    {
      label: 'King John vs Stephen Langton',
      badge: 'Interdict & Magna Carta · 1207–15',
      a: 'King John (‘Lackland’)',
      b: 'Archbishop Stephen Langton',
      takeaway:
        'John refused to accept Langton as Archbishop of Canterbury, sparking a six-year Papal Interdict; once reconciled, Langton helped shape the 1215 Magna Carta limiting royal abuses.',
    },
  ],

  warfare_british_society: [
    {
      label: 'Edward I vs William Wallace',
      badge: 'Longbows vs Schiltrons · 1298',
      a: 'King Edward I',
      b: 'Sir William Wallace',
      takeaway:
        'Wallace used dense pike schiltrons to defeat English cavalry at Stirling Bridge (1297); Edward I adapted at Falkirk (1298) by massing Welsh longbows to tear gaps through the static Scottish squares.',
    },
    {
      label: 'Raglan vs Cardwell',
      badge: 'Crimean Failings vs Army Reform',
      a: 'Field Marshal Lord Raglan',
      b: 'Edward Cardwell, 1st Viscount Cardwell',
      takeaway:
        'Raglan’s Crimean command exposed confused orders and aristocratic promotion by purchase; War Secretary Cardwell reformed the army in 1868–74 by ending commission sales and professionalising regiments.',
    },
    {
      label: 'Russell vs Fenton',
      badge: 'War Reporting vs Photography · 1854–56',
      a: 'Sir William Howard Russell',
      b: 'Roger Fenton',
      takeaway:
        'Times reporter Russell shocked the British public with stark written accounts of neglect in Crimea; pioneer photographer Fenton captured careful, staged images avoiding graphic battlefield suffering.',
    },
    {
      label: 'Wilkinson vs Mickey & Doris Davis',
      badge: 'State vs Grassroots Blitz Shelters',
      a: 'Ellen Wilkinson MP ("The Shelter Queen")',
      b: 'Mickey & Doris Davis',
      takeaway:
        'Minister Wilkinson rolled out Morrison shelters and improved official London protection; Stepney organisers Mickey and Doris Davis improvised safe, fair community life inside East End underground shelters.',
    },
  ],

  australia: [
    {
      label: 'Cook vs Tupaia',
      badge: 'Two Pacific Navigators · 1768–70',
      a: 'Captain James Cook',
      b: 'Tupaia',
      takeaway:
        'Cook led HMS Endeavour using British charts and instruments to claim eastern Australia for the Crown; Raʻiātean navigator Tupaia guided the voyage with deep Polynesian star-and-swell knowledge and mapped over 70 Pacific islands.',
    },
    {
      label: 'Phillip vs Bennelong',
      badge: 'First Fleet Diplomacy · 1788–92',
      a: 'Governor Arthur Phillip',
      b: 'Woollarawarre Bennelong',
      takeaway:
        'Phillip established the first British colony at Sydney Cove under orders to keep peaceful contact; Wangal leader Bennelong navigated both worlds to protect Eora interests and even sailed to Britain.',
    },
    {
      label: 'Bennelong vs Pemulwuy',
      badge: 'Negotiation vs Frontier Resistance',
      a: 'Woollarawarre Bennelong',
      b: 'Pemulwuy',
      takeaway:
        'Bennelong chose diplomacy and cultural exchange with the British settlement; Bidjigal leader Pemulwuy waged twelve years of guerrilla resistance against farms seized from Eora Country.',
    },
    {
      label: 'Ballarat League vs APA (1938)',
      badge: 'Two Campaigns for Rights',
      a: 'Ballarat Reform League (Eureka Stockade)',
      b: 'Aborigines Progressive Association (1938 Day of Mourning)',
      takeaway:
        'Gold miners at Eureka (1854) demanded voting rights and fair licences for settlers; over eighty years later, the APA protested exclusion from citizenship on the 1938 Day of Mourning.',
    },
  ],

  first_british_empire: [
    {
      label: 'Jahangir vs Thomas Roe',
      badge: 'Mughal Empire vs English Envoys · 1615',
      a: 'Emperor Jahangir (Nur-ud-din Muhammad Salim)',
      b: 'Sir Thomas Roe',
      takeaway:
        'Jahangir ruled one of the world’s wealthiest empires from a magnificent court; English ambassador Thomas Roe had to negotiate respectfully for limited trading rights at Surat.',
    },
    {
      label: 'Siraj ud-Daulah vs Clive',
      badge: 'Bengal & Plassey · 1756–57',
      a: 'Nawab Siraj ud-Daulah',
      b: 'Robert Clive (1st Baron Clive)',
      takeaway:
        'Young Nawab Siraj ud-Daulah tried to stop the East India Company fortifying Calcutta without permission; Clive struck secret deals with rivals to win Plassey (1757) and seize Bengal’s wealth.',
    },
    {
      label: 'George III vs Jefferson & Washington',
      badge: 'American Revolution · 1775–83',
      a: 'King George III',
      b: 'Thomas Jefferson & George Washington',
      takeaway:
        'George III backed Parliament’s right to tax and govern the thirteen American colonies; Jefferson penned the 1776 Declaration of Independence while Washington led the Continental Army to victory.',
    },
    {
      label: 'Equiano vs Clarkson & Wilberforce',
      badge: 'Abolition Campaigners · 1787–1807',
      a: 'Olaudah Equiano (Gustavus Vassa)',
      b: 'Thomas Clarkson & William Wilberforce',
      takeaway:
        'Formerly enslaved author Equiano spoke from lived experience to sway British readers; Clarkson gathered nationwide evidence while Wilberforce pushed abolition bills through Parliament.',
    },
  ],

  pre_1066_britain: [
    {
      label: 'Tacitus vs Cartimandua',
      badge: 'Iron Age & Rome',
      a: 'Tacitus',
      b: 'Queen Cartimandua',
      takeaway:
        'Tacitus critiqued Roman conquest and comforts from inside the Senate; Queen Cartimandua cut sharp deals with Rome to keep Brigantes power in northern Britain.',
    },
    {
      label: 'Abbess Hild vs Bede',
      badge: 'Learning & Faith',
      a: 'Abbess Hild of Whitby',
      b: 'The Venerable Bede',
      takeaway:
        'Hild led a major northern monastery hosting scholars and kings; Bede recorded Britain’s five living languages and Latin learning by AD 731.',
    },
    {
      label: 'King Offa vs King Cyngen',
      badge: 'Four Nations Borders',
      a: 'King Offa of Mercia',
      b: 'King Cyngen of Powys',
      takeaway:
        'Offa raised a frontier dyke and copied Baghdad’s gold dinar; Cyngen raised the Pillar of Eliseg in Wales remembering resistance to Mercia.',
    },
    {
      label: 'Alfred vs Æthelflæd',
      badge: 'Forging England',
      a: 'King Alfred of Wessex',
      b: 'Æthelflæd, Lady of the Mercians',
      takeaway:
        'Alfred rebuilt walled burhs and Old English books in Wessex; his daughter Æthelflæd fortified Mercian towns and pushed Viking frontiers north.',
    },
    {
      label: 'Cnut vs Queen Emma',
      badge: 'North Sea & 1066',
      a: 'King Cnut',
      b: 'Queen Emma of Normandy',
      takeaway:
        'Cnut ruled England, Denmark, and Norway together; Queen Emma linked rival courts through marriage and commissioned her own Latin book.',
    },
  ],
  medieval_lives_and_wars: [
    {
      label: 'Eleanor vs Margery Kempe',
      badge: 'Two Ranks of Agency',
      a: 'Eleanor of Aquitaine',
      b: 'Margery Kempe',
      takeaway:
        'Eleanor wielded direct crown power as Duchess and regent; townswoman Margery debated bishops aloud and dictated England’s earliest autobiography.',
    },
    {
      label: 'Margery Kempe vs Margaret Paston',
      badge: 'Faith vs Manor Defence',
      a: 'Margery Kempe',
      b: 'Margaret Paston',
      takeaway:
        'Both women relied on hired scribes to turn spoken words into lasting ink — Margery fighting church critics, Margaret defending Gresham Manor.',
    },
    {
      label: 'Llywelyn vs Robert the Bruce',
      badge: 'Four Nations Fates',
      a: 'Llywelyn ap Gruffudd',
      b: 'Robert the Bruce',
      takeaway:
        'Llywelyn faced divided Welsh lords close to Edward I’s sea castles; Bruce led one united Scotland using schiltrons at Bannockburn (1314).',
    },
    {
      label: 'Henry V vs Joan of Arc',
      badge: 'Warfare Turning Points',
      a: 'King Henry V',
      b: 'Joan of Arc',
      takeaway:
        'Henry V won Agincourt through paid archers and muster rolls (1415); peasant-born Joan turned morale around at Orléans (1429).',
    },
    {
      label: 'Richard III vs Henry VII',
      badge: 'Bosworth & Memory',
      a: 'King Richard III',
      b: 'King Henry VII',
      takeaway:
        'Tudor writers blackened Richard to praise Henry Tudor; modern digs refine Richard’s image while confirming Henry VII built calm Tudor stability.',
    },
  ],
  ks3_migration_britain: [
    {
      label: 'Regina vs John Blanke',
      badge: 'Early & Tudor Presence',
      a: 'Regina of Arbeia',
      b: 'John Blanke',
      takeaway:
        'Regina’s Roman tombstone shows mixed families beside Hadrian’s Wall; John Blanke’s 1509 petition proves free Black workers earned wages and spoke up at Henry VIII’s court.',
    },
    {
      label: 'Equiano vs Sancho',
      badge: 'Black Georgian Voices',
      a: 'Olaudah Equiano',
      b: 'Ignatius Sancho',
      takeaway:
        'Equiano swayed readers against the slave trade through his 1789 narrative; Sancho ran a Westminster grocery shop and became Britain’s first known Black voter in 1774.',
    },
    {
      label: 'Ayahs & Lascars vs Zangwill',
      badge: '19th-Century London',
      a: 'South Asian Ayahs & Lascar Sailors',
      b: 'Israel Zangwill',
      takeaway:
        'Ayahs and Lascar crews powered empire ships into London’s docks; Zangwill captured immigrant East End life from inside to counter harsh Victorian caricatures.',
    },
  ],

  ks3_local_history_detective: [
    {
      label: 'W. G. Hoskins vs Alessandro Portelli',
      badge: 'Reading Land vs Voice',
      a: 'W. G. Hoskins',
      b: 'Alessandro Portelli',
      takeaway:
        'Hoskins read physical hedges, roads, and fields as a layered palimpsest; Portelli read spoken memories for human meaning alongside archival cross-checking.',
    },
    {
      label: 'Helen Southwood vs James Cox',
      badge: 'Archives & Industry',
      a: 'Helen Southwood',
      b: 'James Cox & Camperdown Mill Workers',
      takeaway:
        'School archives and logbooks let pupils test official views against lived working-class reality — like female jute spinners in Dundee’s Lochee.',
    },
    {
      label: 'Edward Colston vs Sir Geoff Palmer',
      badge: 'Public Memory Debate',
      a: 'Edward Colston',
      b: 'Henry Dundas & Sir Geoff Palmer',
      takeaway:
        'Bristol’s M Shed relocation and Edinburgh’s Melville Monument plaque review show communities separating archival evidence from civic pedestal honour.',
    },
  ],

  early_modern_empires: [
    {
      label: 'Suleiman I vs Hurrem Sultan',
      badge: 'Ottoman Court Power',
      a: 'Sultan Suleiman I',
      b: 'Hurrem Sultan',
      takeaway:
        'Suleiman commanded Janissaries and wrote Kanun law across three continents; Hurrem turned palace letters, diplomacy with Poland, and public charity into lasting political influence.',
    },
    {
      label: 'Akbar vs Empress Nur Jahan',
      badge: 'Mughal Governance',
      a: 'Emperor Akbar',
      b: 'Empress Nur Jahan',
      takeaway:
        'Akbar built stability across faiths through Sulh-i-kul and fair tax surveys; Nur Jahan extended royal power as co-ruler, issuing farmans and striking silver rupees in her name.',
    },
    {
      label: 'Zheng He vs The Kangxi Emperor',
      badge: 'Ming Sea vs Qing Land',
      a: 'Admiral Zheng He',
      b: 'The Kangxi Emperor',
      takeaway:
        'Zheng He projected Ming prestige across the Indian Ocean by giant treasure fleets; Kangxi expanded Qing borders by land while engaging European astronomers on China’s own terms.',
    },
    {
      label: 'Ibn al-Haytham vs Galileo Galilei',
      badge: 'Connected Empirical Science',
      a: 'Ibn al-Haytham (Alhazen)',
      b: 'Galileo Galilei',
      takeaway:
        'Printed in Basel in 1572, Ibn al-Haytham’s light experiments laid experimental foundations that Galileo pushed further with his 1610 telescope sketches of Moon craters.',
    },
    {
      label: 'Malintzin vs Felipe Guaman Poma',
      badge: 'Indigenous Voices & Archives',
      a: 'Malintzin (Doña Marina)',
      b: 'Felipe Guaman Poma de Ayala',
      takeaway:
        'Both navigated Spanish colonial power through language and records—Malintzin translating Tlaxcalan alliances in 1519, Guaman Poma drawing 1,200 pages of Andean protest in 1615.',
    },
  ],

  russia_china_revolutions: [
    {
      label: 'Petrograd Women Textile Workers vs Vladimir Lenin',
      badge: '1917: Street Spark vs Party Seizure',
      a: 'Petrograd Women Textile Workers (1917)',
      b: 'Vladimir Lenin',
      takeaway:
        'Vyborg textile women sparked the February Revolution on bread lines without party orders; Lenin returned in April promising “Peace, Bread, and Land” and directed the Bolshevik seizure in October.',
    },
    {
      label: 'Joseph Stalin vs Anna Akhmatova',
      badge: 'State Power vs Witness of Terror',
      a: 'Joseph Stalin',
      b: 'Anna Akhmatova',
      takeaway:
        'Stalin drove rapid heavy industry alongside forced collectivisation, the Holodomor, and the Great Terror; Akhmatova stood seventeen months in Leningrad’s prison queues preserving victims’ memory in verse.',
    },
    {
      label: 'Alexandra Kollontai vs Chinese Rural Women (1950)',
      badge: 'Women’s Rights Across Two Revolutions',
      a: 'Alexandra Kollontai',
      b: 'Chinese Rural Women (1950 Marriage Law)',
      takeaway:
        'Kollontai championed early Soviet legal equality and nurseries, while millions of rural Chinese women used the 1950 Marriage Law and literacy classes to challenge arranged marriages and claim ballots.',
    },
    {
      label: 'Dr Sun Yat-sen vs Mao Zedong',
      badge: 'Two Paths After the Qing Fall',
      a: 'Dr Sun Yat-sen',
      b: 'Mao Zedong',
      takeaway:
        'Sun Yat-sen ended two millennia of emperors in 1911–12 with republican ideals, whereas Mao rebuilt Communist power in rural peasant bases after the Long March to proclaim the PRC in 1949.',
    },
    {
      label: 'Marshal Peng Dehuai vs China’s Sent-Down Youth',
      badge: 'Dissent & Youth Lived Experience',
      a: 'Marshal Peng Dehuai',
      b: 'China’s Sent-Down Youth (Zhiqing)',
      takeaway:
        'Peng Dehuai risked purge at Lushan in 1959 to warn Mao about rural famine, while seventeen million zhiqing relocated after 1968 witnessed countryside poverty first-hand beyond glowing posters.',
    },
  ],

  stuarts_civil_war: [
    {
      label: 'James VI & I vs Jenny Geddes (Tradition)',
      badge: 'Three Kingdoms Clash',
      a: 'King James VI & I',
      b: 'Jenny Geddes (Tradition)',
      takeaway:
        'James VI & I tried to steer three separate kingdoms through Divine Right; Scottish resistance in St Giles’ Cathedral showed ordinary worshippers pushed back against imposed worship.',
    },
    {
      label: 'Rainsborough vs Leveller Women',
      badge: 'Radical Voices (1647–49)',
      a: 'Colonel Thomas Rainsborough',
      b: 'Elizabeth Lilburne & London Petitioners',
      takeaway:
        'Rainsborough championed voting consent for ordinary men at Putney (1647); London women went further in May 1649, claiming equal standing before God in public petitions.',
    },
    {
      label: 'Oliver Cromwell vs John Gaule',
      badge: 'Power & Conscience',
      a: 'Oliver Cromwell',
      b: 'Rev. John Gaule',
      takeaway:
        'Cromwell wielded unmatched military power across Ireland, Scotland, and England while sparking fierce debate; parish vicar John Gaule showed quiet moral courage by condemning witchfinders in 1646.',
    },
  ],

  medieval_world_connected: [
    {
      label: 'Lubna vs Al-Biruni',
      badge: 'Centres of Medieval Learning',
      a: 'Lubna of Córdoba',
      b: 'Al-Biruni',
      takeaway:
        'Lubna directed the vast royal library of Muslim Spain and copied mathematical works in Córdoba; Al-Biruni measured Earth’s circumference and wrote richly about India’s science and cultures.',
    },
    {
      label: 'Richard I vs Saladin',
      badge: 'Third Crusade · 1191–92',
      a: 'King Richard I',
      b: 'Saladin (Salah al-Din)',
      takeaway:
        'Rival commanders who balanced warfare with diplomacy across the Levant, agreeing the 1192 truce that kept Jerusalem under Muslim rule while opening pilgrimage routes to Christians.',
    },
    {
      label: 'Sundiata vs Mansa Musa',
      badge: 'Building the Mali Empire',
      a: 'Sundiata Keita',
      b: 'Mansa Musa',
      takeaway:
        'Sundiata founded the Mali Empire in the 1230s by uniting West African kingdoms and trade routes; Mansa Musa later showcased Mali’s gold wealth and turned Timbuktu into a centre of scholarship.',
    },
    {
      label: 'Ibn Battuta vs Al-Idrisi',
      badge: 'Mapping the Medieval World',
      a: 'Ibn Battuta',
      b: 'Muhammad al-Idrisi',
      takeaway:
        'Al-Idrisi compiled interviews and charts in Sicily to produce one of the most accurate medieval world maps (1154); Ibn Battuta travelled over 70,000 miles in person across Afro-Eurasia to record daily life.',
    },
  ],

  post_war_britain: [
    {
      label: 'Fawcett vs Pankhurst',
      badge: 'Suffragists vs Suffragettes',
      a: 'Dame Millicent Garrett Fawcett',
      b: 'Emmeline Pankhurst',
      takeaway:
        'Fawcett led peaceful petitions, marches, and lobbying through the NUWSS; Pankhurst’s WSPU turned to militant direct action under the slogan "Deeds not words".',
    },
    {
      label: 'Beveridge vs Bevan',
      badge: 'Welfare Report vs Building the NHS',
      a: 'Sir William Beveridge',
      b: 'Aneurin \'Nye\' Bevan',
      takeaway:
        'Economist Beveridge mapped out the 1942 blueprint to fight the "Five Giants" of poverty; Labour minister Bevan faced fierce doctors’ opposition to launch the free National Health Service in 1948.',
    },
    {
      label: 'Claudia Jones vs Paul Stephenson',
      badge: 'Community vs Boycott · 1958–63',
      a: 'Claudia Jones',
      b: 'Paul Stephenson OBE',
      takeaway:
        'Jones built cultural pride and political solidarity through London’s Caribbean Carnival and newspaper; Stephenson organised the 1963 Bristol Bus Boycott to overturn a racist hiring bar.',
    },
    {
      label: 'Barbara Castle vs Jayaben Desai',
      badge: 'Parliament Law vs Picket Line · 1970s',
      a: 'Barbara Castle MP',
      b: 'Jayaben Desai',
      takeaway:
        'Cabinet minister Castle used Parliament to pass the 1970 Equal Pay Act; striker Jayaben Desai led migrant women on the Grunwick picket line to win dignity and union rights at work.',
    },
  ],

  second_british_empire: [
    {
      label: 'Dalhousie vs Rani Lakshmibai',
      badge: 'Annexation vs 1857 Rebellion',
      a: 'Lord Dalhousie',
      b: 'Rani Lakshmibai of Jhansi',
      takeaway:
        'Dalhousie used the Doctrine of Lapse to annex Indian princely states like Jhansi into British rule; Rani Lakshmibai defied that takeover and became a fearless commander in the 1857 Rebellion.',
    },
    {
      label: 'Rhodes vs Cetshwayo',
      badge: 'Imperial Expansion vs Zulu Resistance',
      a: 'Cecil Rhodes',
      b: 'King Cetshwayo kaMpande',
      takeaway:
        'Mining magnate Rhodes pushed British expansion across southern Africa for diamonds and land; Zulu king Cetshwayo defended his kingdom’s independence, defeating British troops at Isandlwana (1879).',
    },
    {
      label: 'Kipling vs Naoroji',
      badge: 'Imperial Ideology vs Economic Critique',
      a: 'Rudyard Kipling',
      b: 'Dadabhai Naoroji',
      takeaway:
        'Kipling celebrated empire as a heroic duty in poems like "The White Man’s Burden"; Britain’s first Asian MP, Naoroji, used economic statistics to expose how colonial rule drained wealth from India.',
    },
    {
      label: 'Gandhi vs Nkrumah',
      badge: 'Pathways to Independence',
      a: 'Mahatma Gandhi',
      b: 'Kwame Nkrumah',
      takeaway:
        'Gandhi mobilised mass non-violent protest to end British rule in India (1947); Nkrumah combined boycotts, strikes, and Pan-African politics to lead Ghana to independence in 1957.',
    },
  ],

  water_and_sanitation: [
    {
      label: 'Harington vs Myddelton',
      badge: 'Early Water Innovations · 1596–1613',
      a: 'Sir John Harington',
      b: 'Sir Hugh Myddelton',
      takeaway:
        'Harington designed an early flushing toilet for Queen Elizabeth I, though it stayed rare; Myddelton engineered the 38-mile New River canal to bring fresh drinking water directly into London.',
    },
    {
      label: 'Chadwick vs John Snow',
      badge: 'Miasma Report vs Waterborne Proof',
      a: 'Edwin Chadwick',
      b: 'Dr John Snow',
      takeaway:
        'Chadwick urged cleaner streets in his 1842 report while blaming disease on bad air (miasma); Dr Snow mapped Soho deaths in 1854 to prove cholera spread through polluted drinking water.',
    },
    {
      label: 'Bazalgette vs Pasteur',
      badge: 'London Sewers vs Germ Theory',
      a: 'Sir Joseph Bazalgette',
      b: 'Louis Pasteur',
      takeaway:
        'Engineer Bazalgette built London’s huge interceptor sewers after the 1858 Great Stink to stop waste poisoning the Thames; chemist Pasteur proved in 1861 that microscopic germs cause decay and disease.',
    },
  ],

  ks2_ancient_egypt: [
    {
      label: 'Narmer vs Khufu & Imhotep',
      badge: 'Uniting Egypt & Building Pyramids',
      a: 'King Narmer (c. 3100 BC)',
      b: 'Pharaoh Khufu & Architect Imhotep (c. 2670–2560 BC)',
      takeaway:
        'King Narmer brought Upper and Lower Egypt together as one kingdom; hundreds of years later, Imhotep and Pharaoh Khufu built stone pyramids that still tower over Egypt today.',
    },
    {
      label: 'Hatshepsut vs Ramesses II',
      badge: 'Trade Ruler vs Warrior Builder',
      a: 'Pharaoh Hatshepsut (c. 1507–1458 BC)',
      b: 'Pharaoh Ramesses II (c. 1303–1213 BC)',
      takeaway:
        'Hatshepsut focused on peaceful trade voyages and grand temples as a powerful female pharaoh; Ramesses II ruled for 66 years, fought at Kadesh, and carved giant statues across Egypt.',
    },
    {
      label: 'Tutankhamun vs Cleopatra VII',
      badge: 'Boy-Pharaoh vs Final Queen',
      a: 'Pharaoh Tutankhamun (c. 1341–1323 BC)',
      b: 'Queen Cleopatra VII (69–30 BC)',
      takeaway:
        'Tutankhamun died young around 1323 BC and is famous for his untouched tomb packed with treasure; Cleopatra VII ruled over 1,300 years later as the very last pharaoh of Ancient Egypt.',
    },
  ],

  ks2_ancient_greece: [
    {
      label: 'Pericles vs Leonidas & Themistocles',
      badge: 'Golden Age vs Persian Wars',
      a: 'Pericles of Athens (c. 495–429 BC)',
      b: 'King Leonidas & Themistocles (480 BC)',
      takeaway:
        'Leonidas and Themistocles worked together to stop the huge Persian invasion in 480 BC; later, Pericles helped Athens rebuild with democracy, plays, and the Parthenon temple.',
    },
    {
      label: 'Socrates vs Aristotle',
      badge: 'Two Greek Thinkers',
      a: 'Socrates (c. 470–399 BC)',
      b: 'Aristotle (384–322 BC)',
      takeaway:
        'Socrates loved asking tricky questions in the marketplace to make people think carefully; Aristotle sorted plants, animals, and science into careful lists at his school in Athens.',
    },
    {
      label: 'Aristotle vs Alexander the Great',
      badge: 'Teacher and Famous Student',
      a: 'Aristotle (384–322 BC)',
      b: 'Alexander the Great (356–323 BC)',
      takeaway:
        'Aristotle was the wise teacher who taught young Prince Alexander about science and Greek stories; Alexander grew up to lead an army across three continents without losing a single battle.',
    },
  ],

  ks2_anglo_saxons_vikings: [
    {
      label: 'Alfred vs Aethelflaed',
      badge: 'Father and Daughter Defenders',
      a: 'King Alfred the Great',
      b: 'Aethelflaed, Lady of the Mercians',
      takeaway:
        'King Alfred defended Wessex by building walled towns called burhs and starting schools; his daughter Aethelflaed protected Mercia by building forts and winning back Viking lands.',
    },
    {
      label: 'Athelstan vs Cnut & Emma',
      badge: 'First King of England vs North Sea Rulers',
      a: 'King Athelstan',
      b: 'King Cnut & Queen Emma',
      takeaway:
        'Athelstan became the first Anglo-Saxon king to rule all of England in AD 927; nearly a century later, Danish King Cnut and Queen Emma brought England, Denmark, and Norway under one peaceful empire.',
    },
    {
      label: 'Raedwald vs Bede',
      badge: 'Treasure Clues vs Written History',
      a: 'King Raedwald of East Anglia & Edith Pretty',
      b: 'The Venerable Bede',
      takeaway:
        'We know about King Raedwald from amazing buried clues like the Sutton Hoo helmet; we know about early England from monk Bede, who carefully wrote down history books in his monastery.',
    },
  ],

  ks2_crime_and_punishment: [
    {
      label: 'Alfred vs Henry II',
      badge: 'Early Laws vs Travelling Judges',
      a: 'King Alfred the Great (AD 849–899)',
      b: 'King Henry II (AD 1133–1189)',
      takeaway:
        'Alfred wrote down Old English laws so rules were clearer for everyone; nearly 300 years later, Henry II sent travelling judges across England and helped start fair trial by jury.',
    },
    {
      label: 'Elizabeth Fry vs Robert Peel',
      badge: 'Better Prisons vs First Police',
      a: 'Elizabeth Fry (1780–1845)',
      b: 'Sir Robert Peel (1788–1850)',
      takeaway:
        'Elizabeth Fry visited crowded jails to bring warmth, lessons, and kinder rules for women prisoners; Sir Robert Peel created London’s first full-time police force in 1829 to stop crime.',
    },
    {
      label: 'Robert Peel vs Alec Jeffreys',
      badge: '1829 Police vs Modern DNA Science',
      a: 'Sir Robert Peel (1788–1850)',
      b: 'Professor Sir Alec Jeffreys (b. 1950)',
      takeaway:
        'Peel changed policing by putting trained officers on Britain’s streets; scientist Sir Alec Jeffreys changed detective work in 1984 by inventing DNA fingerprinting to match clues fairly.',
    },
  ],

  ks2_early_islamic_baghdad: [
    {
      label: 'Al-Mansur vs Harun al-Rashid',
      badge: 'Building Baghdad vs Golden Age Court',
      a: "Caliph Abu Ja'far al-Mansur (AD 714–775)",
      b: 'Caliph Harun al-Rashid & Queen Zubayda (c. AD 766–831)',
      takeaway:
        'Caliph al-Mansur planned and built the famous Round City of Baghdad; Harun al-Rashid and Queen Zubayda turned it into a sparkling centre of books, hospitals, and world trade.',
    },
    {
      label: 'Al-Khwarizmi vs Ibn al-Haytham',
      badge: 'Maths Pioneer vs Science Experimenter',
      a: 'Muhammad ibn Musa al-Khwarizmi (c. AD 780–850)',
      b: 'Ibn al-Haytham (Alhazen, c. AD 965–1040)',
      takeaway:
        'Al-Khwarizmi helped invent algebra and step-by-step problem solving at the House of Wisdom; Ibn al-Haytham tested ideas about light with careful experiments to find out how eyes see.',
    },
    {
      label: 'Fatima & Mariam vs Al-Razi & Al-Zahrawi',
      badge: 'Stars & Learning vs Early Medicine',
      a: 'Fatima al-Fihri & Mariam al-Asturlabi (9th–10th Century AD)',
      b: 'Al-Razi & Al-Zahrawi (9th–10th Century AD)',
      takeaway:
        'Fatima founded a lasting university and Mariam crafted brass star-measuring astrolabes; Al-Razi and Al-Zahrawi improved hospitals and invented surgical tools still remembered today.',
    },
  ],

  ks2_kingdom_of_benin: [
    {
      label: 'Oba Ewuare vs Oba Esigie',
      badge: 'City Builder vs Trade Diplomat',
      a: 'Oba Ewuare the Great (r. c. AD 1440–1473)',
      b: 'Oba Esigie (r. c. AD 1504–1550)',
      takeaway:
        'Oba Ewuare rebuilt Benin City with grand gates and massive protective earthworks; Oba Esigie grew Benin’s wealth through skilled diplomacy and trade with Portuguese visitors.',
    },
    {
      label: 'Queen Mother Idia vs Oba Esigie',
      badge: 'Royal Adviser and Son',
      a: 'Queen Mother (Iyoba) Idia (c. AD 1500–1550)',
      b: 'Oba Esigie (r. c. AD 1504–1550)',
      takeaway:
        'Iyoba Idia gave wise advice and helped support her son’s armies during tough battles; Oba Esigie honoured her by creating the famous title of Queen Mother in Benin.',
    },
    {
      label: 'Oba Ovonramwen vs Oba Ewuare II',
      badge: '1897 Invasion vs Living Heritage Today',
      a: 'Oba Ovonramwen Nogbaisi (r. AD 1888–1914)',
      b: 'Oba Ewuare II and Living Edo Restitution Champions (2016–Present)',
      takeaway:
        'Oba Ovonramwen tried to protect Benin’s freedom before British troops attacked and took its treasures in 1897; today, Oba Ewuare II leads Edo people celebrating living culture and welcoming treasures home.',
    },
  ],

  ks2_local_history_detective: [
    {
      label: 'Domesday Book vs William Roy',
      badge: 'Medieval Lists vs Accurate Maps',
      a: 'King William I and the 1086 Domesday Commissioners',
      b: 'Major-General William Roy (1726–1790)',
      takeaway:
        'The 1086 Domesday writers listed every village, farm, and mill in words; centuries later, surveyor William Roy measured distances carefully to start accurate Ordnance Survey maps.',
    },
    {
      label: 'William Farr vs Octavia Hill',
      badge: 'Counting People vs Saving Places',
      a: 'Dr William Farr (1807–1883)',
      b: 'Octavia Hill (1838–1912)',
      takeaway:
        'Dr Farr used census numbers to spot where people needed healthier homes; Octavia Hill helped found the National Trust so historic buildings and green spaces stayed open for everyone.',
    },
    {
      label: 'Fabian Ware vs Community Archivists',
      badge: 'War Memorials vs Local Memories',
      a: 'Major-General Sir Fabian Ware (1869–1949)',
      b: 'Community Archivists and Oral Historians (1947–Present)',
      takeaway:
        'Sir Fabian Ware made sure every fallen soldier received an equal, lasting headstone; local archivists today keep old photos, school logbooks, and voice recordings safe for future generations.',
    },
  ],

  ks2_maya_civilisation: [
    {
      label: 'Pakal vs Lady Six Sky',
      badge: 'Classic Maya Rulers',
      a: "King K'inich Janaab' Pakal of Palenque (AD 603–683)",
      b: 'Lady Six Sky & Royal Maya Queens (7th–8th Century AD)',
      takeaway:
        'King Pakal ruled Palenque for 68 years and built towering stone temples; powerful royal queens like Lady Six Sky led cities, kept royal families strong, and guided important ceremonies.',
    },
    {
      label: "Pakal vs Jasaw Chan K'awiil I",
      badge: 'Two Great Pyramid Cities',
      a: "King K'inich Janaab' Pakal of Palenque (AD 603–683)",
      b: "Jasaw Chan K'awiil I of Tikal (r. AD 682–734)",
      takeaway:
        'Pakal made Palenque famous for intricate carvings and his Temple of the Inscriptions; Jasaw Chan K’awiil I restored Tikal’s power and built huge pyramids around its Great Plaza.',
    },
    {
      label: 'Maya Scribes vs Living Maya Today',
      badge: 'Ancient Writing & Living Culture',
      a: 'Classic Maya Scribes & Astronomers (c. AD 300–900)',
      b: 'Living Maya Weavers, Farmers & Scholars Today',
      takeaway:
        'Ancient scribes painted picture-glyph books and tracked the stars using the number zero; millions of Maya people today still speak Mayan languages, weave bright cloth, and study their history.',
    },
  ],

  ks2_romans: [
    {
      label: 'Julius Caesar vs Claudius',
      badge: 'First Visits vs Full Invasion',
      a: 'Julius Caesar',
      b: 'Emperor Claudius',
      takeaway:
        'Julius Caesar sailed to Britain in 55 and 54 BC but left without conquering it; nearly 100 years later, Emperor Claudius sent a massive army and made southern Britain part of Rome’s empire.',
    },
    {
      label: 'Claudius vs Boudicca',
      badge: 'Roman Invasion vs Iceni Rebellion',
      a: 'Emperor Claudius',
      b: 'Queen Boudicca',
      takeaway:
        'Emperor Claudius wanted Roman towns, roads, and taxes across Britain; Iceni Queen Boudicca led a fierce rebellion to fight back against unfair Roman rule.',
    },
    {
      label: 'Claudia Severa vs Regina & Barates',
      badge: 'Everyday Life on Hadrian’s Wall',
      a: 'Claudia Severa',
      b: 'Regina & Barates of Palmyra',
      takeaway:
        'Claudia Severa wrote a warm birthday party invitation on a thin wooden tablet at Vindolanda; Regina and Syrian merchant Barates show how families from across the Roman Empire made homes in Britain.',
    },
  ],

  ks2_stone_to_iron_age: [
    {
      label: 'Star Carr vs Skara Brae',
      badge: 'Hunter-Gatherers vs First Farmers',
      a: 'The Star Carr Hunter-Gatherers (c. 9000 BC)',
      b: 'The Skara Brae Villagers (c. 3100–2500 BC)',
      takeaway:
        'Star Carr families built lakeside camps and hunted wild animals with flint tools; thousands of years later, Skara Brae villagers farmed crops and built sturdy stone homes with built-in beds.',
    },
    {
      label: 'Amesbury Archer vs Must Farm',
      badge: 'Early vs Late Bronze Age',
      a: 'The Amesbury Archer (c. 2300 BC)',
      b: 'The Must Farm Families (c. 900 BC)',
      takeaway:
        'The Amesbury Archer travelled from the Alps with rare copper and gold metalworking skills; centuries later, Must Farm families lived in busy wooden stilt houses packed with woven cloth and bronze tools.',
    },
    {
      label: 'Skara Brae vs Iron Age Chieftains',
      badge: 'Stone Villages vs Iron Hillforts',
      a: 'The Skara Brae Villagers (c. 3100–2500 BC)',
      b: 'Iron Age Celtic Craftworkers & Chieftains (c. 400 BC–AD 43)',
      takeaway:
        'Neolithic villagers at Skara Brae lived peacefully in small stone houses without tall walls; late Iron Age tribes forged tough iron tools, minted coins, and guarded busy hilltop forts.',
    },
  ],

  ks2_victorian_britain: [
    {
      label: 'Lord Shaftesbury vs Dr Barnardo',
      badge: 'Changing Laws vs Opening Homes',
      a: 'Anthony Ashley-Cooper, 7th Earl of Shaftesbury (1801–1885)',
      b: 'Dr Thomas John Barnardo (1845–1905)',
      takeaway:
        'Lord Shaftesbury fought in Parliament to pass laws stopping young children working in mines and chimneys; Dr Barnardo opened free schools and safe homes directly on London’s streets.',
    },
    {
      label: 'Brunel vs Ada Lovelace',
      badge: 'Giant Railways vs Early Computing',
      a: 'Isambard Kingdom Brunel (1806–1859)',
      b: 'Ada Lovelace (1815–1852)',
      takeaway:
        'Brunel shaped Victorian travel with huge bridges, tunnels, railways, and iron steamships; mathematician Ada Lovelace imagined the future by writing the world’s first computer algorithm.',
    },
    {
      label: 'Queen Victoria vs Mary Seacole',
      badge: 'Royal Palace vs Frontline Nurse',
      a: 'Queen Victoria (1819–1901)',
      b: 'Mary Seacole (1805–1881)',
      takeaway:
        'Queen Victoria ruled over 63 years of fast change from Britain’s palaces; Jamaican-Scottish nurse Mary Seacole travelled all the way to the Crimea to care for sick and wounded soldiers herself.',
    },
  ],

  ks2_ww2: [
    {
      label: 'Chamberlain vs Churchill',
      badge: 'Two Wartime Prime Ministers',
      a: 'Neville Chamberlain',
      b: 'Winston Churchill',
      takeaway:
        'Neville Chamberlain hoped talking could prevent war before Britain had to fight in 1939; Winston Churchill became Prime Minister in 1940 and rallied the country through its darkest moments.',
    },
    {
      label: 'Churchill vs Hitler',
      badge: 'Britain vs Nazi Germany',
      a: 'Winston Churchill',
      b: 'Adolf Hitler',
      takeaway:
        'Hitler was the dictator of Nazi Germany who started World War II in Europe; Churchill led democratic Britain in standing firm and working with allies to defeat him.',
    },
    {
      label: 'Nicholas Winton vs Chadwick & Warriner',
      badge: 'Kindertransport Rescue Team',
      a: 'Sir Nicholas Winton',
      b: 'Trevor Chadwick & Doreen Warriner',
      takeaway:
        'Nicholas Winton arranged homes, papers, and trains from London to bring 669 children safely to Britain; Trevor Chadwick and Doreen Warriner stayed in Prague itself to put the children onto those trains.',
    },
    {
      label: 'Princess Elizabeth vs Maureen Dunlop',
      badge: 'Women Serving in Wartime Britain',
      a: 'Princess Elizabeth',
      b: 'Maureen Dunlop',
      takeaway:
        'Both women stepped forward to help win the war: Princess Elizabeth trained to drive and fix heavy army trucks, while pilot Maureen Dunlop flew Spitfires and bombers between factories and airfields.',
    },
  ],

  cie_20c_core: [
    {
      label: 'Wilson vs Clemenceau',
      badge: 'Treaty of Versailles · 1919',
      a: 'Woodrow Wilson',
      b: 'Georges Clemenceau',
      takeaway:
        'Wilson pushed his Fourteen Points and the League of Nations to build lasting peace; Clemenceau demanded strict security and heavy reparations to stop Germany invading France again.',
    },
    {
      label: 'Chamberlain vs Churchill',
      badge: 'Appeasement Debate · 1937–39',
      a: 'Neville Chamberlain',
      b: 'Winston Churchill',
      takeaway:
        'Chamberlain pursued appeasement at Munich (1938) hoping to buy peace and rearm; Churchill warned Hitler could not be satisfied and led Britain from May 1940.',
    },
    {
      label: 'Truman vs Stalin',
      badge: 'Origins of the Cold War · 1945–53',
      a: 'Harry S. Truman',
      b: 'Joseph Stalin',
      takeaway:
        'Truman promoted containment, the Truman Doctrine, and the Marshall Plan; Stalin consolidated a Soviet sphere of influence across Eastern Europe as a defensive buffer.',
    },
    {
      label: 'Nagy vs Dubček',
      badge: 'Hungary 1956 vs Prague 1968',
      a: 'Imre Nagy',
      b: 'Alexander Dubček',
      takeaway:
        'Nagy tried to take Hungary out of the Warsaw Pact in 1956 before Soviet tanks crushed the revolt; Dubček pursued reforms inside communism before Warsaw Pact troops ended the Prague Spring.',
    },
  ],

  cie_germany: [
    {
      label: 'Ebert vs Luxemburg',
      badge: 'Weimar vs Spartacists · 1919',
      a: 'Friedrich Ebert',
      b: 'Rosa Luxemburg',
      takeaway:
        'Ebert backed a parliamentary republic and used the Freikorps to restore order; Spartacist co-founder Luxemburg pushed for a radical workers’ revolution and was murdered in January 1919.',
    },
    {
      label: 'Stresemann vs Brüning',
      badge: 'Recovery vs Depression · 1923–32',
      a: 'Gustav Stresemann',
      b: 'Heinrich Brüning',
      takeaway:
        'Stresemann stabilised Weimar with the Rentenmark, Dawes Plan, and Locarno Treaties; Brüning cut welfare and relied on Article 48 decrees during the Great Depression.',
    },
    {
      label: 'Hindenburg vs Hitler',
      badge: 'Conservative Elite vs Nazi Takeover',
      a: 'Paul von Hindenburg',
      b: 'Adolf Hitler',
      takeaway:
        'Monarchist President Hindenburg underestimated Hitler and appointed him Chancellor in January 1933; once Hindenburg died in 1934, Hitler merged both offices into absolute dictatorship.',
    },
    {
      label: 'Sophie Scholl vs Stauffenberg',
      badge: 'Forms of Resistance · 1943–44',
      a: 'Sophie Scholl',
      b: 'Claus von Stauffenberg',
      takeaway:
        'Student Sophie Scholl spread non-violent White Rose leaflets exposing Nazi crimes; Army Colonel Stauffenberg planted a bomb in July 1944 trying to assassinate Hitler and end the war.',
    },
  ],

  cie_russia: [
    {
      label: 'Nicholas II vs Kerensky',
      badge: '1917 · Tsar vs Provisional Govt',
      a: 'Tsar Nicholas II',
      b: 'Alexander Kerensky',
      takeaway:
        'Nicholas II’s centuries-old autocracy fell in the February Revolution of 1917; Kerensky’s Provisional Government refused to leave World War I and steadily lost support to the Bolsheviks.',
    },
    {
      label: 'Kerensky vs Lenin',
      badge: 'Dual Power & October 1917',
      a: 'Alexander Kerensky',
      b: 'Vladimir Lenin',
      takeaway:
        'Kerensky delayed land reform and kept fighting Germany; Lenin promised "Peace, Bread, Land" and "All Power to the Soviets" to seize control in October 1917.',
    },
    {
      label: 'Trotsky vs Stalin',
      badge: 'Leadership Struggle · 1924–28',
      a: 'Leon Trotsky',
      b: 'Joseph Stalin',
      takeaway:
        'Trotsky backed Permanent Revolution and relied on his fame as Red Army chief; Stalin used his post as General Secretary to pack the Party with loyalists and champion "Socialism in One Country".',
    },
    {
      label: 'Bukharin vs Stalin',
      badge: 'NEP vs Rapid Industrialisation',
      a: 'Nikolai Bukharin',
      b: 'Joseph Stalin',
      takeaway:
        'Bukharin defended Lenin’s gradual New Economic Policy and peasant market incentives; Stalin broke with him after 1928 to force collectivisation and rapid Five-Year Plans.',
    },
  ],

  cie_usa: [
    {
      label: 'Hoover vs Roosevelt',
      badge: 'Depression & New Deal · 1929–33',
      a: 'Herbert Hoover',
      b: 'Franklin D. Roosevelt',
      takeaway:
        'Hoover preferred limited federal aid and voluntary business action during the Depression; Roosevelt launched the New Deal to create jobs, regulate banks, and expand federal relief.',
    },
    {
      label: 'Roosevelt vs Huey Long',
      badge: 'New Deal vs Radical Critics',
      a: 'Franklin D. Roosevelt',
      b: 'Huey Long',
      takeaway:
        'Roosevelt tried to fix the existing US economy through reform laws; Louisiana Senator Huey Long campaigned for far steeper wealth taxes under his "Share Our Wealth" programme.',
    },
    {
      label: 'Perkins vs Bethune',
      badge: 'Shaping the New Deal · 1933–45',
      a: 'Frances Perkins',
      b: 'Mary McLeod Bethune',
      takeaway:
        'As the first female US Cabinet secretary, Perkins helped design Social Security and labour protections; educator Bethune led the informal "Black Cabinet" to push New Deal jobs toward African Americans.',
    },
  ],

  cie_ww1: [
    {
      label: 'Haig vs Sassoon',
      badge: 'Command vs Anti-War Protest',
      a: 'Sir Douglas Haig',
      b: 'Siegfried Sassoon',
      takeaway:
        'Commander-in-Chief Haig maintained that grinding Western Front offensives would wear Germany down; decorated officer and poet Sassoon publicly denounced the war’s mounting human cost.',
    },
    {
      label: 'Ludendorff vs Foch',
      badge: 'Decisive Campaigns of 1918',
      a: 'Erich Ludendorff',
      b: 'Marshal Ferdinand Foch',
      takeaway:
        'Ludendorff drove Germany’s all-out Spring Offensive of 1918 before his armies ran short of men and supplies; Supreme Allied Commander Foch led the unified Hundred Days counter-attack to victory.',
    },
    {
      label: 'Lloyd George vs Wilson',
      badge: 'Wartime Leadership & Peacemaking',
      a: 'David Lloyd George',
      b: 'Woodrow Wilson',
      takeaway:
        'Lloyd George sought British security, imperial gains, and enough German recovery to keep trading; Wilson campaigned for his Fourteen Points and a League of Nations to prevent future wars.',
    },
  ],

  igcse_edexcel_cold_war: [
    {
      label: 'Truman vs Stalin',
      badge: 'Origins of the Cold War · 1945–53',
      a: 'Harry S. Truman',
      b: 'Joseph Stalin',
      takeaway:
        'Truman pushed containment, the Marshall Plan, and Western alliances; Stalin tightened Soviet control across Eastern Europe to guard against future invasion.',
    },
    {
      label: 'Kennedy vs Khrushchev',
      badge: 'Berlin Wall & Cuba · 1961–62',
      a: 'John F. Kennedy',
      b: 'Nikita Khrushchev',
      takeaway:
        'Clashed at Vienna, Berlin, and during the 13-day Cuban Missile Crisis before setting up the Hotline and Test Ban Treaty to lower nuclear risk.',
    },
    {
      label: 'Dubček vs Brezhnev',
      badge: 'Prague Spring & Brezhnev Doctrine · 1968',
      a: 'Alexander Dubček',
      b: 'Leonid Brezhnev',
      takeaway:
        'Dubček introduced cautious freedoms during Czechoslovakia’s Prague Spring; Brezhnev sent Warsaw Pact forces in August 1968 and declared the right to intervene in any satellite state.',
    },
    {
      label: 'Nixon vs Mao',
      badge: 'Détente & China · 1972',
      a: 'Richard Nixon',
      b: 'Mao Zedong',
      takeaway:
        'Once bitter ideological foes, US President Nixon and Chairman Mao met in Beijing in 1972 to exploit the Sino-Soviet split and reshape Cold War diplomacy.',
    },
  ],

  igcse_edexcel_germany: [
    {
      label: 'Ebert vs Luxemburg',
      badge: 'Weimar vs Spartacists · 1919',
      a: 'Friedrich Ebert',
      b: 'Rosa Luxemburg',
      takeaway:
        'Ebert defended a parliamentary republic using the Freikorps to crush uprisings; Spartacist leader Luxemburg demanded a socialist revolution and was killed in January 1919.',
    },
    {
      label: 'Stresemann vs Brüning',
      badge: 'Recovery vs Depression · 1923–32',
      a: 'Gustav Stresemann',
      b: 'Heinrich Brüning',
      takeaway:
        'Stresemann restored Weimar’s economy and foreign standing through Dawes, Locarno, and the League; Brüning oversaw harsh austerity cuts and rule by Article 48 during the slump.',
    },
    {
      label: 'Hindenburg vs Hitler',
      badge: 'Conservative Elite vs Nazi Takeover',
      a: 'Paul von Hindenburg',
      b: 'Adolf Hitler',
      takeaway:
        'Hindenburg believed he could restrain Hitler by naming him Chancellor in January 1933; within eighteen months, Hitler dismantled Weimar democracy and seized total power.',
    },
    {
      label: 'Sophie Scholl vs Stauffenberg',
      badge: 'Student vs Military Resistance',
      a: 'Sophie Scholl',
      b: 'Claus von Stauffenberg',
      takeaway:
        'Sophie Scholl led non-violent White Rose student leaflets calling Germans to reject Nazism; Colonel Stauffenberg mounted the July 1944 bomb plot inside Hitler’s headquarters.',
    },
  ],

  igcse_edexcel_ussr: [
    {
      label: 'Lenin vs Stalin',
      badge: 'NEP vs Command Economy',
      a: 'Vladimir Lenin',
      b: 'Joseph Stalin',
      takeaway:
        'Lenin led the 1917 Revolution and stabilised Russia with the mixed-economy NEP (1921); Stalin replaced it with forced collectivisation, rapid Five-Year Plans, and mass terror.',
    },
    {
      label: 'Trotsky vs Stalin',
      badge: 'Leadership Struggle · 1924–28',
      a: 'Leon Trotsky',
      b: 'Joseph Stalin',
      takeaway:
        'Trotsky championed "Permanent Revolution" abroad; Stalin used control over Party appointments to defeat his rivals and push "Socialism in One Country".',
    },
    {
      label: 'Bukharin vs Stalin',
      badge: 'Right Opposition vs Collectivisation',
      a: 'Nikolai Bukharin',
      b: 'Joseph Stalin',
      takeaway:
        'Bukharin favoured gradual growth through the NEP and keeping peasant markets intact; Stalin ousted him in 1929 to drive breakneck industrialisation and state-controlled farms.',
    },
    {
      label: 'Stakhanov vs Akhmatova',
      badge: 'Propaganda Hero vs Witness',
      a: 'Alexei Stakhanov',
      b: 'Anna Akhmatova',
      takeaway:
        'Miner Stakhanov was celebrated by Soviet propaganda as a record-breaking socialist hero; poet Akhmatova endured censorship and wrote secretly about the human grief of the Great Terror.',
    },
  ],

  igcse_edexcel_usa: [
    {
      label: 'Hoover vs Roosevelt',
      badge: 'Depression Response · 1929–33',
      a: 'Herbert Hoover',
      b: 'Franklin D. Roosevelt',
      takeaway:
        'Hoover relied on "rugged individualism" and limited voluntary aid during the Great Depression; Roosevelt launched the Hundred Days and alphabet agencies expanding federal intervention.',
    },
    {
      label: 'FDR vs Huey Long',
      badge: 'New Deal vs Radical Left',
      a: 'Franklin D. Roosevelt',
      b: 'Huey Long',
      takeaway:
        'Roosevelt aimed to rescue capitalism through regulated relief and Social Security; Huey Long demanded sweeping wealth taxes funding $5,000 grants for every family.',
    },
    {
      label: 'Ford vs Bessie Smith',
      badge: '1920s Boom vs Uneven Society',
      a: 'Henry Ford',
      b: 'Bessie Smith',
      takeaway:
        'Ford symbolised mass-production prosperity through the Model T assembly line; Bessie Smith pioneered blues recording success while navigating enduring Jim Crow barriers.',
    },
    {
      label: 'Perkins vs Coughlin',
      badge: 'Policy Builder vs Radio Critic',
      a: 'Frances Perkins',
      b: 'Father Charles Coughlin',
      takeaway:
        'Secretary of Labour Frances Perkins shaped Social Security and minimum-wage protections; radio priest Father Coughlin turned millions of listeners against New Deal banking policies.',
    },
  ],

  igcse_edexcel_medicine: [
    {
      label: 'Nightingale vs Seacole',
      badge: 'Crimean War Nursing · 1854–56',
      a: 'Florence Nightingale',
      b: 'Mary Seacole',
      takeaway:
        'Nightingale drove official sanitary reform at Scutari and opened formal nurse training at St Thomas’s; Jamaican–Scottish nurse Seacole funded her own care independently at Balaclava.',
    },
    {
      label: 'Pasteur vs Koch',
      badge: 'Germ Theory & Bacteriology',
      a: 'Louis Pasteur',
      b: 'Robert Koch',
      takeaway:
        'French chemist Pasteur proved germs caused decay and developed vaccines (1861–85); German doctor Koch isolated specific TB and cholera bacteria using solid agar and chemical stains.',
    },
    {
      label: 'Snow vs Chadwick',
      badge: 'Waterborne Proof vs Sanitary Law',
      a: 'John Snow',
      b: 'Edwin Chadwick',
      takeaway:
        'John Snow mapped Soho’s 1854 pump proving dirty water carried cholera; Edwin Chadwick drove Britain’s first 1848 Public Health Act while still accepting miasma theory.',
    },
    {
      label: 'Fleming vs Florey & Chain',
      badge: 'Discovery vs Mass Production',
      a: 'Alexander Fleming',
      b: 'Howard Florey & Ernst Chain',
      takeaway:
        'Fleming spotted penicillin mould by chance in 1928 yet lacked resources to purify it; Florey, Chain, and WWII US funding transformed it into a mass life-saving antibiotic.',
    },
  ],

  igcse_edexcel_ww1: [
    {
      label: 'Fisher vs Tirpitz',
      badge: 'Anglo-German Naval Race',
      a: 'Admiral Jackie Fisher',
      b: 'Alfred von Tirpitz',
      takeaway:
        'Fisher launched HMS Dreadnought (1906) preserving Britain’s North Sea blockade; Tirpitz drove Germany’s Naval Laws and later unrestricted U-boat warfare.',
    },
    {
      label: 'Haig vs Sassoon',
      badge: 'High Command vs Trench Witness',
      a: 'Field Marshal Douglas Haig',
      b: 'Siegfried Sassoon',
      takeaway:
        'Haig directed attrition battles at the Somme and Passchendaele before winning the 1918 Hundred Days; decorated officer Sassoon protested relentless slaughter in bitter poetry.',
    },
    {
      label: 'Wilson vs Ludendorff',
      badge: '1917–18 Turning Points',
      a: 'President Woodrow Wilson',
      b: 'Erich Ludendorff',
      takeaway:
        'Wilson brought fresh US soldiers, loans, and morale into the Allied cause in 1917; Ludendorff gambled Germany’s last reserves on the failed March 1918 Spring Offensive.',
    },
    {
      label: 'Cavell vs Luxemburg',
      badge: 'Women’s Voices in Wartime',
      a: 'Edith Cavell',
      b: 'Rosa Luxemburg',
      takeaway:
        'Nurse Edith Cavell risked her life helping Allied troops escape occupied Belgium; socialist Rosa Luxemburg opposed imperial war relentlessly inside Germany’s starving home front.',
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
      isCurated: true,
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
    isCurated: false,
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
