/**
 * Lexicon Forge — Pure Orthographic Mapping, Tri-Class Routing & Spaced Mastery Engine
 * Zero DOM dependencies: shared by the browser Arcade game and Node CI guardrails.
 *
 * Grounded in:
 *  - Orthographic Mapping & Self-Teaching Decoding
 *  - Systematic Spelling & Morphology Instruction
 *  - Dyslexia-Friendly Structured Literacy (morphology, phonics, orthography)
 *  - Spelling Pronunciations ("Spellspeak")
 *  - Zero-Lure Anti-Interference Rule
 *  - Guidance Fading & Spaced Retrieval
 */

export const STORAGE_PROGRESS_KEY = 'hh_lexicon_forge_v1';
export const STORAGE_PREFS_KEY = 'hh_lexicon_forge_prefs_v1';

export const SAFE_AFFIX_FOILS = Object.freeze([
  'tion', 'sion', 'ment', 'ance', 'ence', 'ism', 'ist', 'ity', 'ous',
  'able', 'ible', 'al', 'er', 'or', 'ry', 'ary', 'ory', 'ship',
  'hood', 'dom', 'ness', 'ful', 'less', 'ly', 're', 'un', 'dis',
  'de', 'pre', 'con', 'anti', 'inter', 'trans', 'sub',
]);

const SAFE_AFFIX_FOIL_SET = new Set(SAFE_AFFIX_FOILS);

const PREFIX_DEFS = [
  { p: 'inter', gloss: 'between / among' },
  { p: 'trans', gloss: 'across / beyond' },
  { p: 'anti', gloss: 'against' },
  { p: 'con', gloss: 'with / together' },
  { p: 'com', gloss: 'with / together' },
  { p: 'dis', gloss: 'apart / reversal' },
  { p: 'pre', gloss: 'before' },
  { p: 'sub', gloss: 'under / beneath' },
  { p: 're', gloss: 'again / back' },
  { p: 'un', gloss: 'not / opposite' },
  { p: 'de', gloss: 'down / away / undo' },
  { p: 'ex', gloss: 'out of / former' },
  { p: 'in', gloss: 'in / into / not' },
  { p: 'im', gloss: 'in / not' },
  { p: 'ap', gloss: 'towards / to' },
];

const SUFFIX_DEFS = [
  { s: 'isation', gloss: 'process of making', foils: ['ation', 'ment', 'ism'] },
  { s: 'ization', gloss: 'process of making', foils: ['ation', 'ment', 'ism'] },
  { s: 'ation', gloss: 'action or process', foils: ['ment', 'ance', 'ism'] },
  { s: 'ition', gloss: 'state or process', foils: ['ment', 'ance', 'sion'] },
  { s: 'tion', gloss: 'act or state of', foils: ['sion', 'ment', 'ance'] },
  { s: 'sion', gloss: 'act or state of', foils: ['tion', 'ment', 'ence'] },
  { s: 'ment', gloss: 'state, policy, or result', foils: ['tion', 'ance', 'ism'] },
  { s: 'ance', gloss: 'state or quality', foils: ['ence', 'ment', 'tion'] },
  { s: 'ence', gloss: 'state or quality', foils: ['ance', 'ment', 'tion'] },
  { s: 'ship', gloss: 'office, status, or skill', foils: ['hood', 'dom', 'ment'] },
  { s: 'hood', gloss: 'state or condition', foils: ['ship', 'dom', 'ness'] },
  { s: 'ness', gloss: 'quality or state', foils: ['ment', 'ity', 'dom'] },
  { s: 'able', gloss: 'capable of being', foils: ['ible', 'ous', 'ful'] },
  { s: 'ible', gloss: 'capable of being', foils: ['able', 'ous', 'al'] },
  { s: 'ism', gloss: 'belief, system, or doctrine', foils: ['ist', 'ity', 'tion'] },
  { s: 'ist', gloss: 'follower or specialist', foils: ['ism', 'er', 'or'] },
  { s: 'ity', gloss: 'state or condition', foils: ['ness', 'ism', 'ance'] },
  { s: 'ous', gloss: 'full of / having', foils: ['al', 'ful', 'ible'] },
  { s: 'ary', gloss: 'connected with', foils: ['ory', 'al', 'er'] },
  { s: 'ory', gloss: 'place or relating to', foils: ['ary', 'al', 'er'] },
  { s: 'al', gloss: 'relating to', foils: ['ous', 'ary', 'ly'] },
  { s: 'ry', gloss: 'collective body or place', foils: ['er', 'ly', 'ary'] },
  { s: 'er', gloss: 'person or thing doing', foils: ['or', 'ist', 'ary'] },
  { s: 'or', gloss: 'person or agent doing', foils: ['er', 'ist', 'ory'] },
];

function makeSpan(term, sub, cue) {
  const idx = term.indexOf(sub);
  if (idx >= 0) {
    return {
      start_index: idx,
      end_index: idx + sub.length,
      text: term.slice(idx, idx + sub.length),
      cue,
    };
  }
  const lowIdx = term.toLowerCase().indexOf(sub.toLowerCase());
  if (lowIdx >= 0) {
    return {
      start_index: lowIdx,
      end_index: lowIdx + sub.length,
      text: term.slice(lowIdx, lowIdx + sub.length),
      cue,
    };
  }
  const fallbackStart = Math.max(0, Math.floor(term.length / 2) - 1);
  const fallbackEnd = Math.min(term.length, fallbackStart + 3);
  return {
    start_index: fallbackStart,
    end_index: fallbackEnd,
    text: term.slice(fallbackStart, fallbackEnd),
    cue,
  };
}

function buildCuratedEntry(spec) {
  const {
    term,
    word_class,
    requires_capital = false,
    chunks,
    chunk_foils = [],
    tricky_sub,
    tricky_cue,
    spellspeak_hint,
    confusable_pair = null,
    default_cloze = '',
    default_def = '',
  } = spec;

  return {
    term,
    word_class,
    requires_capital,
    syllables: chunks.map((c) => c.text),
    chunks,
    chunk_foils: word_class === 'opaque_proper_noun' ? [] : chunk_foils.filter((f) => SAFE_AFFIX_FOIL_SET.has(f)),
    tricky_span: makeSpan(term, tricky_sub, tricky_cue),
    spellspeak_hint,
    confusable_pair,
    default_cloze,
    default_def,
  };
}

const RAW_CURATED_SPECS = [
  {
    term: 'Versailles',
    word_class: 'opaque_proper_noun',
    requires_capital: true,
    chunks: [
      { text: 'V', role: 'syllable', gloss: null },
      { text: 'er', role: 'syllable', gloss: null },
      { text: 's', role: 'syllable', gloss: null },
      { text: 'ailles', role: 'tricky_syllable', gloss: 'French silent -illes ending' },
    ],
    chunk_foils: [],
    tricky_sub: 'ailles',
    tricky_cue: 'French ending -ailles: say "Ver-sail-les" in your head to lock in the silent l-l-e-s.',
    spellspeak_hint: 'Ver-sail-les',
    default_cloze: 'The 1919 Treaty of _____ imposed harsh territorial and financial terms on Germany.',
    default_def: 'The French palace near Paris where the peace treaty ending the First World War was signed.',
  },
  {
    term: 'Appeasement',
    word_class: 'morphological',
    requires_capital: false,
    chunks: [
      { text: 'Ap', role: 'prefix', gloss: 'towards / to' },
      { text: 'pease', role: 'root', gloss: 'peace (Old French pais)' },
      { text: 'ment', role: 'suffix', gloss: 'state or policy of' },
    ],
    chunk_foils: ['tion', 'ance'],
    tricky_sub: 'ppease',
    tricky_cue: 'Double "p" from ap- + pease, and keep the silent "e" before the consonant suffix -ment.',
    spellspeak_hint: 'ap-PEASE-ment',
    default_cloze: 'Britain’s policy of _____ aimed to avoid war by granting concessions in the 1930s.',
    default_def: 'The foreign policy of making concessions to an aggressive power to avoid conflict.',
  },
  {
    term: 'cavalry',
    word_class: 'confusable',
    requires_capital: false,
    chunks: [
      { text: 'cav', role: 'root', gloss: 'horse (from Italian cavallo)' },
      { text: 'al', role: 'medial', gloss: 'keep "al" before -ry' },
      { text: 'ry', role: 'suffix', gloss: 'collective military body' },
    ],
    chunk_foils: ['er', 'ly'],
    tricky_sub: 'alry',
    tricky_cue: 'Say "cav-AL-ry" (horse) — do not swap v and l (Calvary is a biblical hill).',
    spellspeak_hint: 'cav-AL-ry',
    confusable_pair: {
      term: 'Calvary',
      contrast_note: 'cavalry = mounted soldiers (cavallo = horse); Calvary = the hill outside Jerusalem.',
    },
    default_cloze: 'At Waterloo, British infantry formed squares to repel repeated French _____ charges.',
    default_def: 'Soldiers who fought on horseback.',
  },
  {
    term: 'Reformation',
    word_class: 'morphological',
    chunks: [
      { text: 'Re', role: 'prefix', gloss: 'again / anew' },
      { text: 'form', role: 'root', gloss: 'shape or structure' },
      { text: 'ation', role: 'suffix', gloss: 'action or process' },
    ],
    chunk_foils: ['ment', 'ism'],
    tricky_sub: 'ation',
    tricky_cue: 'Built from re + form + ation: ends in -tion (never -shun).',
    spellspeak_hint: 're-form-A-tion',
  },
  {
    term: 'Absolutism',
    word_class: 'morphological',
    chunks: [
      { text: 'Ab', role: 'prefix', gloss: 'complete / away from' },
      { text: 'solut', role: 'root', gloss: 'free / unbound' },
      { text: 'ism', role: 'suffix', gloss: 'political belief or system' },
    ],
    chunk_foils: ['ist', 'ity'],
    tricky_sub: 'olut',
    tricky_cue: 'Drop the final "e" of absolute before adding -ism.',
    spellspeak_hint: 'ab-SOL-ut-ism',
  },
  {
    term: 'Constitutional',
    word_class: 'morphological',
    chunks: [
      { text: 'Con', role: 'prefix', gloss: 'together' },
      { text: 'stitut', role: 'root', gloss: 'set up / establish' },
      { text: 'ion', role: 'suffix', gloss: 'noun form' },
      { text: 'al', role: 'suffix', gloss: 'relating to' },
    ],
    chunk_foils: ['ous', 'ment'],
    tricky_sub: 'stitut',
    tricky_cue: 'Keep both "t"s around the "i" and "u" in -stitut- before -ional.',
    spellspeak_hint: 'con-STI-tu-tion-al',
  },
  {
    term: 'Industrialisation',
    word_class: 'morphological',
    chunks: [
      { text: 'In', role: 'prefix', gloss: 'into' },
      { text: 'dustri', role: 'root', gloss: 'diligent work (industry)' },
      { text: 'al', role: 'suffix', gloss: 'relating to' },
      { text: 'isation', role: 'suffix', gloss: 'British -is- process suffix' },
    ],
    chunk_foils: ['ment', 'ance'],
    tricky_sub: 'isation',
    tricky_cue: 'British English uses -isation with an "s", and "y" turns to "i" in dustri + al.',
    spellspeak_hint: 'in-dus-tri-al-I-sa-tion',
  },
  {
    term: 'Propaganda',
    word_class: 'opaque_proper_noun',
    chunks: [
      { text: 'Prop', role: 'syllable', gloss: null },
      { text: 'a', role: 'tricky_syllable', gloss: 'unstressed schwa "a"' },
      { text: 'gan', role: 'syllable', gloss: null },
      { text: 'da', role: 'syllable', gloss: null },
    ],
    chunk_foils: [],
    tricky_sub: 'paga',
    tricky_cue: 'Say "PROP-a-GAN-da" clearly — two "a"s in the middle, single "p" after "pro".',
    spellspeak_hint: 'PROP-a-GAN-da',
  },
  {
    term: 'Pharaoh',
    word_class: 'opaque_proper_noun',
    requires_capital: true,
    chunks: [
      { text: 'Ph', role: 'tricky_syllable', gloss: 'Greek "ph" sounds like /f/' },
      { text: 'ar', role: 'syllable', gloss: null },
      { text: 'aoh', role: 'tricky_syllable', gloss: 'silent "a" before -oh' },
    ],
    chunk_foils: [],
    tricky_sub: 'aoh',
    tricky_cue: 'Starts with "Ph" (/f/) and ends in -aoh: say "Pha-ra-oh" in your head.',
    spellspeak_hint: 'Pha-ra-oh',
  },
  {
    term: 'Weimar',
    word_class: 'opaque_proper_noun',
    requires_capital: true,
    chunks: [
      { text: 'W', role: 'syllable', gloss: null },
      { text: 'ei', role: 'tricky_syllable', gloss: 'German "ei" sounds like "eye"' },
      { text: 'm', role: 'syllable', gloss: null },
      { text: 'ar', role: 'syllable', gloss: null },
    ],
    chunk_foils: [],
    tricky_sub: 'Wei',
    tricky_cue: 'German "ei" makes the "eye" sound (W-e-i), pronounced "VY-mar".',
    spellspeak_hint: 'Wei-mar (Vye-mar)',
  },
  {
    term: 'Kristallnacht',
    word_class: 'opaque_proper_noun',
    requires_capital: true,
    chunks: [
      { text: 'Kris', role: 'syllable', gloss: 'German crystal (with K)' },
      { text: 'tall', role: 'tricky_syllable', gloss: 'double "l" in German Kristall' },
      { text: 'nacht', role: 'tricky_syllable', gloss: 'German -cht (night)' },
    ],
    chunk_foils: [],
    tricky_sub: 'llnacht',
    tricky_cue: 'Starts with "K", keeps double "l" in -tall-, and ends in German -nacht.',
    spellspeak_hint: 'Kris-TALL-nacht',
  },
  {
    term: 'Bourgeoisie',
    word_class: 'opaque_proper_noun',
    chunks: [
      { text: 'Bour', role: 'syllable', gloss: 'French town/burgher root' },
      { text: 'geois', role: 'tricky_syllable', gloss: 'French -geois ("zhwah")' },
      { text: 'ie', role: 'tricky_syllable', gloss: 'long -ie ending' },
    ],
    chunk_foils: [],
    tricky_sub: 'geoisie',
    tricky_cue: 'French cluster g-e-o-i-s-i-e: keep the "e" after "g" and end with -ie.',
    spellspeak_hint: 'Bour-ge-oi-sie',
  },
  {
    term: 'Czechoslovakia',
    word_class: 'opaque_proper_noun',
    requires_capital: true,
    chunks: [
      { text: 'Cze', role: 'tricky_syllable', gloss: 'Cz- makes the /ch/ sound' },
      { text: 'cho', role: 'tricky_syllable', gloss: 'ch sounds like /k/' },
      { text: 'slo', role: 'syllable', gloss: null },
      { text: 'vak', role: 'syllable', gloss: null },
      { text: 'ia', role: 'syllable', gloss: null },
    ],
    chunk_foils: [],
    tricky_sub: 'Czecho',
    tricky_cue: 'Starts with "Cz" (/ch/) followed by "echo": Cz-echo-slovak-ia.',
    spellspeak_hint: 'Cz-ECHO-slo-VAK-ia',
  },
  {
    term: 'Blitzkrieg',
    word_class: 'opaque_proper_noun',
    requires_capital: true,
    chunks: [
      { text: 'Bl', role: 'syllable', gloss: null },
      { text: 'itz', role: 'syllable', gloss: 'German for lightning (-tz)' },
      { text: 'kr', role: 'syllable', gloss: null },
      { text: 'ieg', role: 'tricky_syllable', gloss: 'German "ie" = /ee/ ("war")' },
    ],
    chunk_foils: [],
    tricky_sub: 'krieg',
    tricky_cue: 'Two German words: Blitz (-tz) + krieg (-ie- sounds like "ee").',
    spellspeak_hint: 'Blitz-KREEG',
  },
  {
    term: 'Feudalism',
    word_class: 'morphological',
    chunks: [
      { text: 'Feud', role: 'root', gloss: 'fief / land grant' },
      { text: 'al', role: 'suffix', gloss: 'relating to' },
      { text: 'ism', role: 'suffix', gloss: 'social system' },
    ],
    chunk_foils: ['ist', 'ity'],
    tricky_sub: 'Feud',
    tricky_cue: 'Starts with "eu" (F-e-u-d) before -al-ism.',
    spellspeak_hint: 'FEU-dal-ism',
  },
  {
    term: 'Armistice',
    word_class: 'morphological',
    chunks: [
      { text: 'Arm', role: 'root', gloss: 'weapons (Latin arma)' },
      { text: 'i', role: 'medial', gloss: 'linking vowel "i"' },
      { text: 'stice', role: 'root', gloss: 'standstill (Latin stitium)' },
    ],
    chunk_foils: ['ment', 'tion'],
    tricky_sub: 'istice',
    tricky_cue: 'Linking "i" after arm- and soft -ice ending (not -iss).',
    spellspeak_hint: 'ARM-i-stice',
  },
  {
    term: 'Reparations',
    word_class: 'morphological',
    chunks: [
      { text: 'Re', role: 'prefix', gloss: 'back / again' },
      { text: 'par', role: 'root', gloss: 'make ready / repair' },
      { text: 'ations', role: 'suffix', gloss: 'payments for damage' },
    ],
    chunk_foils: ['ment', 'ence'],
    tricky_sub: 'par',
    tricky_cue: 'Single "p" and "a" in rep-AR-ations (not "repair-ations").',
    spellspeak_hint: 'rep-AR-a-tions',
  },
  {
    term: 'Demilitarisation',
    word_class: 'morphological',
    chunks: [
      { text: 'De', role: 'prefix', gloss: 'remove' },
      { text: 'milit', role: 'root', gloss: 'soldier (Latin miles)' },
      { text: 'ar', role: 'medial', gloss: 'relating to' },
      { text: 'isation', role: 'suffix', gloss: 'process of' },
    ],
    chunk_foils: ['ment', 'ance'],
    tricky_sub: 'militar',
    tricky_cue: 'Built from de + militar(y) + isation — watch the three "i"s and British -s-.',
    spellspeak_hint: 'de-MIL-i-tar-i-SA-tion',
  },
  {
    term: 'Diktat',
    word_class: 'opaque_proper_noun',
    requires_capital: true,
    chunks: [
      { text: 'D', role: 'syllable', gloss: null },
      { text: 'ik', role: 'tricky_syllable', gloss: 'German spelling with "k"' },
      { text: 't', role: 'syllable', gloss: null },
      { text: 'at', role: 'syllable', gloss: null },
    ],
    chunk_foils: [],
    tricky_sub: 'ik',
    tricky_cue: 'German spelling uses "k" instead of "c": Dik-tat.',
    spellspeak_hint: 'DIK-taht',
  },
  {
    term: 'Parliament',
    word_class: 'opaque_proper_noun',
    requires_capital: true,
    chunks: [
      { text: 'Par', role: 'syllable', gloss: null },
      { text: 'lia', role: 'tricky_syllable', gloss: 'silent "i" before "a" (French parler)' },
      { text: 'ment', role: 'syllable', gloss: null },
    ],
    chunk_foils: [],
    tricky_sub: 'lia',
    tricky_cue: 'Say "Par-li-a-ment" in your head so you never drop the silent "i".',
    spellspeak_hint: 'Par-LI-a-ment',
  },
  {
    term: 'Sovereignty',
    word_class: 'opaque_proper_noun',
    chunks: [
      { text: 'Sov', role: 'syllable', gloss: null },
      { text: 'er', role: 'syllable', gloss: null },
      { text: 'eign', role: 'tricky_syllable', gloss: 'silent "g" + "ei" (like reign)' },
      { text: 'ty', role: 'syllable', gloss: null },
    ],
    chunk_foils: [],
    tricky_sub: 'eign',
    tricky_cue: 'Contains "reign" inside it (sov-er-eign-ty) with a silent "g".',
    spellspeak_hint: 'Sov-er-EIGN-ty',
  },
  {
    term: 'Abolition',
    word_class: 'morphological',
    chunks: [
      { text: 'Ab', role: 'prefix', gloss: 'away' },
      { text: 'ol', role: 'root', gloss: 'grow / destroy' },
      { text: 'ition', role: 'suffix', gloss: 'act of ending' },
    ],
    chunk_foils: ['ment', 'ance'],
    tricky_sub: 'olition',
    tricky_cue: 'Abolish drops -sh and adds -ition (o-l-i-t-i-o-n).',
    spellspeak_hint: 'ab-o-LI-tion',
  },
  {
    term: 'Persecution',
    word_class: 'confusable',
    chunks: [
      { text: 'Per', role: 'prefix', gloss: 'through / relentlessly' },
      { text: 'secut', role: 'root', gloss: 'follow / pursue' },
      { text: 'ion', role: 'suffix', gloss: 'act of' },
    ],
    chunk_foils: ['ment', 'ance'],
    tricky_sub: 'Persec',
    tricky_cue: 'Persecution = cruel mistreatment (starts Per-); prosecution = legal trial (starts Pro-).',
    spellspeak_hint: 'PER-se-cu-tion',
    confusable_pair: {
      term: 'Prosecution',
      contrast_note: 'persecution = mistreating a group; prosecution = bringing someone to court.',
    },
  },
  {
    term: 'Suffragette',
    word_class: 'morphological',
    chunks: [
      { text: 'Suf', role: 'prefix', gloss: 'under' },
      { text: 'frage', role: 'root', gloss: 'right to vote' },
      { text: 'tte', role: 'suffix', gloss: 'female campaigner (-ette)' },
    ],
    chunk_foils: ['ist', 'ism'],
    tricky_sub: 'ffrag',
    tricky_cue: 'Double "f" in suff- and double "t" + silent "e" in -ette.',
    spellspeak_hint: 'SUFF-ra-gette',
  },
  {
    term: 'Totalitarianism',
    word_class: 'morphological',
    chunks: [
      { text: 'Total', role: 'root', gloss: 'whole / complete' },
      { text: 'itar', role: 'medial', gloss: 'relating to' },
      { text: 'ian', role: 'suffix', gloss: 'one who' },
      { text: 'ism', role: 'suffix', gloss: 'political system' },
    ],
    chunk_foils: ['ist', 'tion'],
    tricky_sub: 'itar',
    tricky_cue: 'Build from "total" + "itarian" + "ism" — one "l" in total.',
    spellspeak_hint: 'to-tal-i-TAR-i-an-ism',
  },
  {
    term: 'Nationalism',
    word_class: 'morphological',
    chunks: [
      { text: 'Na', role: 'root', gloss: 'birth / nation' },
      { text: 'tion', role: 'suffix', gloss: 'nation' },
      { text: 'al', role: 'suffix', gloss: 'relating to' },
      { text: 'ism', role: 'suffix', gloss: 'devotion to' },
    ],
    chunk_foils: ['ist', 'ity'],
    tricky_sub: 'tional',
    tricky_cue: 'Nation + al + ism: keep the "a" in -al before -ism.',
    spellspeak_hint: 'NA-tion-al-ism',
  },
  {
    term: 'Imperialism',
    word_class: 'morphological',
    chunks: [
      { text: 'Im', role: 'prefix', gloss: 'upon / over' },
      { text: 'peri', role: 'root', gloss: 'command / empire' },
      { text: 'al', role: 'suffix', gloss: 'relating to' },
      { text: 'ism', role: 'suffix', gloss: 'policy of empire' },
    ],
    chunk_foils: ['ist', 'ity'],
    tricky_sub: 'peri',
    tricky_cue: 'Empire changes -re to -ri before -al-ism.',
    spellspeak_hint: 'im-PEER-i-al-ism',
  },
  {
    term: 'reign',
    word_class: 'confusable',
    chunks: [
      { text: 'r', role: 'onset', gloss: null },
      { text: 'ei', role: 'tricky_syllable', gloss: 'vowel team "ei"' },
      { text: 'gn', role: 'tricky_syllable', gloss: 'silent "g" (like sovereign)' },
    ],
    chunk_foils: [],
    tricky_sub: 'eign',
    tricky_cue: 'Royal rule has a silent "g" (r-e-i-g-n, linked to sovereign).',
    spellspeak_hint: 'r-e-i-g-n (silent g)',
    confusable_pair: {
      term: 'rein',
      contrast_note: 'reign = monarch’s rule (silent g); rein = strap used to steer a horse.',
    },
  },
  {
    term: 'treaty',
    word_class: 'confusable',
    chunks: [
      { text: 'tr', role: 'onset', gloss: null },
      { text: 'eat', role: 'root', gloss: 'negotiate / deal with (ea)' },
      { text: 'y', role: 'suffix', gloss: 'formal agreement' },
    ],
    chunk_foils: ['ment', 'ance'],
    tricky_sub: 'eaty',
    tricky_cue: 'Peace agreement ends in -y (treat-y); a long written essay is a treat-ise.',
    spellspeak_hint: 'TREAT-y',
    confusable_pair: {
      term: 'treatise',
      contrast_note: 'treaty = peace agreement between states; treatise = formal book or essay.',
    },
  },
  {
    term: 'secede',
    word_class: 'confusable',
    chunks: [
      { text: 'se', role: 'prefix', gloss: 'apart / away' },
      { text: 'c', role: 'root', gloss: 'single "c"' },
      { text: 'ede', role: 'root', gloss: 'go / yield (-ede)' },
    ],
    chunk_foils: ['con', 'pre'],
    tricky_sub: 'cede',
    tricky_cue: 'Leave a union = se-cede (one "c"); achieve a goal = suc-ceed (double "c", -eed).',
    spellspeak_hint: 'se-CEDE',
    confusable_pair: {
      term: 'succeed',
      contrast_note: 'secede = break away from a state; succeed = achieve a goal or take the throne next.',
    },
  },
  {
    term: 'Allies',
    word_class: 'confusable',
    requires_capital: true,
    chunks: [
      { text: 'Al', role: 'prefix', gloss: 'together (Latin ad)' },
      { text: 'l', role: 'root', gloss: 'double "l"' },
      { text: 'ies', role: 'suffix', gloss: 'ally changes y -> ies' },
    ],
    chunk_foils: ['ment', 'ance'],
    tricky_sub: 'llies',
    tricky_cue: 'Double "l" + -ies (ally -> allies), never "alleys" (narrow streets).',
    spellspeak_hint: 'AL-lies',
    confusable_pair: {
      term: 'alleys',
      contrast_note: 'Allies = partner nations; alleys = narrow passages between buildings.',
    },
  },
  {
    term: 'Emperor',
    word_class: 'confusable',
    chunks: [
      { text: 'Em', role: 'prefix', gloss: 'in / over' },
      { text: 'per', role: 'root', gloss: 'command' },
      { text: 'or', role: 'suffix', gloss: 'ruler (-or, not -er)' },
    ],
    chunk_foils: ['er', 'ist'],
    tricky_sub: 'peror',
    tricky_cue: 'No "i" like empire, and ends in -or (Em-per-or).',
    spellspeak_hint: 'EM-per-OR',
    confusable_pair: {
      term: 'Empire',
      contrast_note: 'Emperor = the ruler (-or); Empire = the territory ruled (-ire).',
    },
  },
  {
    term: 'Monastery',
    word_class: 'morphological',
    chunks: [
      { text: 'Mon', role: 'root', gloss: 'alone (monk)' },
      { text: 'ast', role: 'medial', gloss: 'living as' },
      { text: 'ery', role: 'suffix', gloss: 'place for' },
    ],
    chunk_foils: ['ary', 'ory'],
    tricky_sub: 'astery',
    tricky_cue: 'Say "MON-as-TER-y" — "a" in the middle, -ery at the end.',
    spellspeak_hint: 'MON-as-ter-y',
  },
  {
    term: 'Excommunication',
    word_class: 'morphological',
    chunks: [
      { text: 'Ex', role: 'prefix', gloss: 'out of' },
      { text: 'communic', role: 'root', gloss: 'share / Church fellowship' },
      { text: 'ation', role: 'suffix', gloss: 'act of expelling' },
    ],
    chunk_foils: ['ment', 'ance'],
    tricky_sub: 'mmunic',
    tricky_cue: 'Double "m" in commun- (think community) + -ication.',
    spellspeak_hint: 'ex-com-mu-ni-CA-tion',
  },
  {
    term: 'Assassination',
    word_class: 'morphological',
    chunks: [
      { text: 'As', role: 'syllable', gloss: 'double s #1' },
      { text: 'sas', role: 'syllable', gloss: 'double s #2' },
      { text: 'sin', role: 'root', gloss: 'assassin' },
      { text: 'ation', role: 'suffix', gloss: 'act of' },
    ],
    chunk_foils: ['ment', 'ance'],
    tricky_sub: 'ssass',
    tricky_cue: 'Two sets of double "s": as-sas-sin-ation.',
    spellspeak_hint: 'as-SAS-sin-A-tion',
  },
  {
    term: 'Evacuation',
    word_class: 'morphological',
    chunks: [
      { text: 'E', role: 'prefix', gloss: 'out' },
      { text: 'vacu', role: 'root', gloss: 'empty (Latin vacuus)' },
      { text: 'ation', role: 'suffix', gloss: 'process of' },
    ],
    chunk_foils: ['ment', 'ance'],
    tricky_sub: 'vacu',
    tricky_cue: 'Only one "c" and one "u" in e-vac-u-ation (unlike vacuum).',
    spellspeak_hint: 'e-VAC-u-A-tion',
  },
  {
    term: 'Rationing',
    word_class: 'morphological',
    chunks: [
      { text: 'Ra', role: 'root', gloss: 'fixed allowance' },
      { text: 'tion', role: 'suffix', gloss: 'shun sound' },
      { text: 'ing', role: 'suffix', gloss: 'ongoing system' },
    ],
    chunk_foils: ['sion', 'ment'],
    tricky_sub: 'tion',
    tricky_cue: 'Single "t" + -ion in ra-tion-ing (never "rashoning").',
    spellspeak_hint: 'RA-tion-ing',
  },
  {
    term: 'Conscription',
    word_class: 'morphological',
    chunks: [
      { text: 'Con', role: 'prefix', gloss: 'together' },
      { text: 'script', role: 'root', gloss: 'write / enrol on a list' },
      { text: 'ion', role: 'suffix', gloss: 'act of' },
    ],
    chunk_foils: ['ment', 'ance'],
    tricky_sub: 'script',
    tricky_cue: 'Contains "script" (written onto an army list) + -ion.',
    spellspeak_hint: 'con-SCRIPT-ion',
  },
  {
    term: 'Hieroglyphs',
    word_class: 'opaque_proper_noun',
    chunks: [
      { text: 'Hi', role: 'syllable', gloss: null },
      { text: 'ero', role: 'tricky_syllable', gloss: 'Greek "sacred"' },
      { text: 'glyphs', role: 'tricky_syllable', gloss: 'Greek "y" + "ph" (/f/)' },
    ],
    chunk_foils: [],
    tricky_sub: 'glyphs',
    tricky_cue: 'Greek root: "ie" in hiero- and "y" + "ph" (/f/) in -glyphs.',
    spellspeak_hint: 'HI-er-o-GLYPHS',
  },
  {
    term: 'Mummification',
    word_class: 'morphological',
    chunks: [
      { text: 'Mum', role: 'root', gloss: 'mummy (double m)' },
      { text: 'mi', role: 'medial', gloss: 'mummy y -> i' },
      { text: 'fic', role: 'root', gloss: 'make' },
      { text: 'ation', role: 'suffix', gloss: 'process of' },
    ],
    chunk_foils: ['ment', 'ism'],
    tricky_sub: 'mmif',
    tricky_cue: 'Three "m"s in Mum-mi-fication ("y" turns to "i" before -fication).',
    spellspeak_hint: 'MUM-mi-fi-CA-tion',
  },
  {
    term: 'Archaeologist',
    word_class: 'opaque_proper_noun',
    chunks: [
      { text: 'Ar', role: 'syllable', gloss: null },
      { text: 'chae', role: 'tricky_syllable', gloss: 'Greek "ae" = /ee/ after ch (/k/)' },
      { text: 'ol', role: 'syllable', gloss: null },
      { text: 'ogist', role: 'syllable', gloss: 'specialist' },
    ],
    chunk_foils: [],
    tricky_sub: 'chae',
    tricky_cue: 'Keep the silent "a" before "e" in ar-CHAE-ologist.',
    spellspeak_hint: 'ar-CHAE-ol-o-gist',
  },
  {
    term: 'Gladiator',
    word_class: 'morphological',
    chunks: [
      { text: 'Glad', role: 'root', gloss: 'sword (Latin gladius)' },
      { text: 'i', role: 'medial', gloss: null },
      { text: 'at', role: 'medial', gloss: null },
      { text: 'or', role: 'suffix', gloss: 'fighter (-or)' },
    ],
    chunk_foils: ['er', 'ist'],
    tricky_sub: 'ator',
    tricky_cue: 'Ends in -or (like emperor), not -er.',
    spellspeak_hint: 'GLAD-i-a-TOR',
  },
  {
    term: 'Aqueduct',
    word_class: 'morphological',
    chunks: [
      { text: 'A', role: 'root', gloss: 'water' },
      { text: 'que', role: 'root', gloss: 'q-u-e (not aqua)' },
      { text: 'duct', role: 'root', gloss: 'channel / lead' },
    ],
    chunk_foils: ['tion', 'ment'],
    tricky_sub: 'que',
    tricky_cue: 'Notice "e" (aque-duct), NOT "aqua" like aquarium.',
    spellspeak_hint: 'A-que-duct',
  },
  {
    term: 'Democracy',
    word_class: 'morphological',
    chunks: [
      { text: 'De', role: 'root', gloss: 'people' },
      { text: 'mo', role: 'root', gloss: 'Greek demos' },
      { text: 'cracy', role: 'suffix', gloss: 'rule by (-cracy)' },
    ],
    chunk_foils: ['ism', 'ity'],
    tricky_sub: 'cracy',
    tricky_cue: 'Ends in -cracy (c-r-a-c-y), meaning rule by the people.',
    spellspeak_hint: 'de-MOC-ra-cy',
  },
  {
    term: 'Caliphate',
    word_class: 'opaque_proper_noun',
    chunks: [
      { text: 'Cal', role: 'syllable', gloss: null },
      { text: 'iph', role: 'tricky_syllable', gloss: '"ph" makes the /f/ sound' },
      { text: 'ate', role: 'syllable', gloss: 'territory/office' },
    ],
    chunk_foils: [],
    tricky_sub: 'iph',
    tricky_cue: 'Spelled with "ph" (/f/) in the middle: Cal-iph-ate.',
    spellspeak_hint: 'CAL-iph-ate',
  },
  {
    term: 'Cholera',
    word_class: 'opaque_proper_noun',
    chunks: [
      { text: 'Ch', role: 'tricky_syllable', gloss: 'Greek "ch" sounds like /k/' },
      { text: 'ol', role: 'syllable', gloss: null },
      { text: 'er', role: 'syllable', gloss: null },
      { text: 'a', role: 'syllable', gloss: null },
    ],
    chunk_foils: [],
    tricky_sub: 'Chol',
    tricky_cue: 'Starts with "Ch" sounding like /k/: Ch-o-l-e-r-a.',
    spellspeak_hint: 'CHOL-er-a',
  },
  {
    term: 'Vaccination',
    word_class: 'morphological',
    chunks: [
      { text: 'Vac', role: 'root', gloss: 'cow (Latin vacca)' },
      { text: 'cin', role: 'root', gloss: 'double "c"' },
      { text: 'ation', role: 'suffix', gloss: 'process of' },
    ],
    chunk_foils: ['ment', 'ance'],
    tricky_sub: 'cc',
    tricky_cue: 'Double "c" (first hard /k/, second soft /s/): vac-cin-ation.',
    spellspeak_hint: 'vac-CIN-a-tion',
  },
  {
    term: 'Antiseptic',
    word_class: 'morphological',
    chunks: [
      { text: 'Anti', role: 'prefix', gloss: 'against' },
      { text: 'sept', role: 'root', gloss: 'rot / infection' },
      { text: 'ic', role: 'suffix', gloss: 'relating to' },
    ],
    chunk_foils: ['sub', 'pre'],
    tricky_sub: 'Anti',
    tricky_cue: 'Prefix anti- ("against", ends in i) + septic.',
    spellspeak_hint: 'AN-ti-sep-tic',
  },
  {
    term: 'Anaesthetic',
    word_class: 'opaque_proper_noun',
    chunks: [
      { text: 'An', role: 'syllable', gloss: 'without' },
      { text: 'aes', role: 'tricky_syllable', gloss: 'British "ae" spelling' },
      { text: 'thetic', role: 'syllable', gloss: 'feeling / sensation' },
    ],
    chunk_foils: [],
    tricky_sub: 'aest',
    tricky_cue: 'British spelling keeps "ae" and "th": an-aes-thetic.',
    spellspeak_hint: 'an-AES-thet-ic',
  },
  {
    term: 'Penicillin',
    word_class: 'opaque_proper_noun',
    chunks: [
      { text: 'Pen', role: 'syllable', gloss: null },
      { text: 'i', role: 'syllable', gloss: null },
      { text: 'cil', role: 'tricky_syllable', gloss: 'single "c" then double "l"' },
      { text: 'lin', role: 'tricky_syllable', gloss: 'double "l" ending -lin' },
    ],
    chunk_foils: [],
    tricky_sub: 'cill',
    tricky_cue: 'One "c", two "l"s: pen-i-cil-lin.',
    spellspeak_hint: 'pen-i-CIL-lin',
  },
  {
    term: 'Partition',
    word_class: 'morphological',
    chunks: [
      { text: 'Par', role: 'root', gloss: 'divide / part' },
      { text: 't', role: 'root', gloss: 'single "t"' },
      { text: 'ition', role: 'suffix', gloss: 'act of dividing' },
    ],
    chunk_foils: ['ment', 'ance'],
    tricky_sub: 'ition',
    tricky_cue: 'Word "part" + -ition (single "t" before -ition).',
    spellspeak_hint: 'par-TI-tion',
  },
  {
    term: 'Guerrilla',
    word_class: 'opaque_proper_noun',
    chunks: [
      { text: 'Guer', role: 'tricky_syllable', gloss: 'Spanish silent "u" after g' },
      { text: 'ril', role: 'tricky_syllable', gloss: 'double "r" + double "l"' },
      { text: 'la', role: 'syllable', gloss: null },
    ],
    chunk_foils: [],
    tricky_sub: 'uerrill',
    tricky_cue: 'Silent "u", double "r", double "l": gu-er-ril-la (unlike gorilla).',
    spellspeak_hint: 'guer-RIL-la',
  },
  {
    term: 'Communism',
    word_class: 'morphological',
    chunks: [
      { text: 'Com', role: 'prefix', gloss: 'together' },
      { text: 'mun', role: 'root', gloss: 'shared / common' },
      { text: 'ism', role: 'suffix', gloss: 'political ideology' },
    ],
    chunk_foils: ['ist', 'ity'],
    tricky_sub: 'mmun',
    tricky_cue: 'Double "m" from com + mun + ism.',
    spellspeak_hint: 'COM-mun-ism',
  },
  {
    term: 'Capitalism',
    word_class: 'morphological',
    chunks: [
      { text: 'Capit', role: 'root', gloss: 'wealth / head' },
      { text: 'al', role: 'suffix', gloss: 'relating to' },
      { text: 'ism', role: 'suffix', gloss: 'economic system' },
    ],
    chunk_foils: ['ist', 'ity'],
    tricky_sub: 'ital',
    tricky_cue: 'Capital (with -al, never -ol) + -ism.',
    spellspeak_hint: 'CAP-it-al-ism',
  },
  {
    term: 'Containment',
    word_class: 'morphological',
    chunks: [
      { text: 'Con', role: 'prefix', gloss: 'hold in' },
      { text: 'tain', role: 'root', gloss: 'hold (a-i)' },
      { text: 'ment', role: 'suffix', gloss: 'policy of' },
    ],
    chunk_foils: ['tion', 'ance'],
    tricky_sub: 'tain',
    tricky_cue: 'Keep "ai" inside contain before adding -ment.',
    spellspeak_hint: 'con-TAIN-ment',
  },
  {
    term: 'Reichstag',
    word_class: 'opaque_proper_noun',
    requires_capital: true,
    chunks: [
      { text: 'R', role: 'syllable', gloss: null },
      { text: 'eich', role: 'tricky_syllable', gloss: 'German ei + ch' },
      { text: 'st', role: 'syllable', gloss: null },
      { text: 'ag', role: 'syllable', gloss: 'parliament / diet' },
    ],
    chunk_foils: [],
    tricky_sub: 'eich',
    tricky_cue: 'German "ei" + "ch" before "s-tag": Reich-stag.',
    spellspeak_hint: 'REICH-stag',
  },
  {
    term: 'Lebensraum',
    word_class: 'opaque_proper_noun',
    requires_capital: true,
    chunks: [
      { text: 'Le', role: 'syllable', gloss: null },
      { text: 'bens', role: 'syllable', gloss: 'living (German Leben)' },
      { text: 'raum', role: 'tricky_syllable', gloss: 'German "au" = /ow/ ("space")' },
    ],
    chunk_foils: [],
    tricky_sub: 'raum',
    tricky_cue: 'Ends in -raum (r-a-u-m, pronounced like "ow").',
    spellspeak_hint: 'LE-bens-raum',
  },
  {
    term: 'Autarky',
    word_class: 'opaque_proper_noun',
    chunks: [
      { text: 'Au', role: 'syllable', gloss: 'self' },
      { text: 'tar', role: 'syllable', gloss: null },
      { text: 'ky', role: 'tricky_syllable', gloss: 'spelled -ky (not -chy)' },
    ],
    chunk_foils: [],
    tricky_sub: 'ky',
    tricky_cue: 'Economic self-sufficiency ends in -ky (not -chy).',
    spellspeak_hint: 'AU-tar-ky',
  },
  {
    term: 'Collectivisation',
    word_class: 'morphological',
    chunks: [
      { text: 'Col', role: 'prefix', gloss: 'together (double l)' },
      { text: 'lect', role: 'root', gloss: 'gather' },
      { text: 'iv', role: 'medial', gloss: 'collective' },
      { text: 'isation', role: 'suffix', gloss: 'British -is- process' },
    ],
    chunk_foils: ['ment', 'ance'],
    tricky_sub: 'llect',
    tricky_cue: 'Double "l" in col-lect, plus British -isation.',
    spellspeak_hint: 'col-LEC-tiv-i-sa-tion',
  },
  {
    term: 'Bolshevik',
    word_class: 'opaque_proper_noun',
    requires_capital: true,
    chunks: [
      { text: 'Bol', role: 'syllable', gloss: null },
      { text: 'she', role: 'syllable', gloss: null },
      { text: 'vik', role: 'tricky_syllable', gloss: 'Russian -vik (with k)' },
    ],
    chunk_foils: [],
    tricky_sub: 'vik',
    tricky_cue: 'Russian ending -vik uses "v" and "k" (Bol-she-vik).',
    spellspeak_hint: 'BOL-she-vik',
  },
  {
    term: 'Proletariat',
    word_class: 'opaque_proper_noun',
    chunks: [
      { text: 'Pro', role: 'syllable', gloss: null },
      { text: 'le', role: 'syllable', gloss: null },
      { text: 'tar', role: 'syllable', gloss: null },
      { text: 'iat', role: 'tricky_syllable', gloss: 'ends in -iat (silent or light i-a-t)' },
    ],
    chunk_foils: [],
    tricky_sub: 'iat',
    tricky_cue: 'Ends in -iat: say "pro-le-TAR-i-at" in your head.',
    spellspeak_hint: 'pro-le-TAR-i-at',
  },
  {
    term: 'Renaissance',
    word_class: 'opaque_proper_noun',
    requires_capital: true,
    chunks: [
      { text: 'Re', role: 'syllable', gloss: 'again' },
      { text: 'nais', role: 'tricky_syllable', gloss: 'single "n", "ai" vowel' },
      { text: 'sance', role: 'tricky_syllable', gloss: 'double "s" + -ance' },
    ],
    chunk_foils: [],
    tricky_sub: 'ssance',
    tricky_cue: 'One "n" after re-, "ai" in the middle, and double "s" in -ssance.',
    spellspeak_hint: 'Re-NAIS-sance',
  },
  {
    term: 'Mercantilism',
    word_class: 'morphological',
    chunks: [
      { text: 'Mer', role: 'root', gloss: 'trade (merchant)' },
      { text: 'cant', role: 'root', gloss: 'trade' },
      { text: 'il', role: 'medial', gloss: null },
      { text: 'ism', role: 'suffix', gloss: 'economic system' },
    ],
    chunk_foils: ['ist', 'ity'],
    tricky_sub: 'cantil',
    tricky_cue: 'Merchant changes -ch- to -c- in mer-cant-il-ism.',
    spellspeak_hint: 'mer-CAN-til-ism',
  },
  {
    term: 'Plantation',
    word_class: 'morphological',
    chunks: [
      { text: 'Pl', role: 'root', gloss: null },
      { text: 'ant', role: 'root', gloss: 'estate / plant' },
      { text: 'ation', role: 'suffix', gloss: 'place or system' },
    ],
    chunk_foils: ['ment', 'ance'],
    tricky_sub: 'ation',
    tricky_cue: 'Root "plant" + -ation.',
    spellspeak_hint: 'plan-TA-tion',
  },
  {
    term: 'Chartism',
    word_class: 'morphological',
    requires_capital: true,
    chunks: [
      { text: 'Ch', role: 'root', gloss: 'ch digraph' },
      { text: 'art', role: 'root', gloss: 'People’s Charter' },
      { text: 'ism', role: 'suffix', gloss: 'political movement' },
    ],
    chunk_foils: ['ist', 'ery'],
    tricky_sub: 'ism',
    tricky_cue: 'Drop -er from Charter before adding -ism.',
    spellspeak_hint: 'CHART-ism',
  },
  {
    term: 'Workhouse',
    word_class: 'morphological',
    chunks: [
      { text: 'W', role: 'root', gloss: null },
      { text: 'ork', role: 'root', gloss: 'labour' },
      { text: 'house', role: 'root', gloss: 'building (silent e)' },
    ],
    chunk_foils: ['ship', 'hood'],
    tricky_sub: 'house',
    tricky_cue: 'Compound noun: work + house (one word, ends in silent e).',
    spellspeak_hint: 'WORK-house',
  },
  {
    term: 'Sanitation',
    word_class: 'morphological',
    chunks: [
      { text: 'San', role: 'root', gloss: 'clean / healthy' },
      { text: 'it', role: 'medial', gloss: null },
      { text: 'ation', role: 'suffix', gloss: 'system of' },
    ],
    chunk_foils: ['ment', 'ence'],
    tricky_sub: 'it',
    tricky_cue: 'Single "n" and "i" in san-it-ation.',
    spellspeak_hint: 'san-i-TA-tion',
  },
  {
    term: 'Miasma',
    word_class: 'opaque_proper_noun',
    chunks: [
      { text: 'Mi', role: 'syllable', gloss: null },
      { text: 'as', role: 'tricky_syllable', gloss: 'i-a vowel pair' },
      { text: 'ma', role: 'syllable', gloss: null },
    ],
    chunk_foils: [],
    tricky_sub: 'ias',
    tricky_cue: 'Greek root: "i" followed by "a" (mi-as-ma).',
    spellspeak_hint: 'mi-AS-ma',
  },
  {
    term: 'Inoculation',
    word_class: 'morphological',
    chunks: [
      { text: 'In', role: 'prefix', gloss: 'into' },
      { text: 'ocul', role: 'root', gloss: 'bud / eye (single c)' },
      { text: 'ation', role: 'suffix', gloss: 'process of' },
    ],
    chunk_foils: ['ment', 'ance'],
    tricky_sub: 'ocul',
    tricky_cue: 'Single "n" and single "c" in in-oc-u-lation.',
    spellspeak_hint: 'in-OC-u-la-tion',
  },
  {
    term: 'Pasteurisation',
    word_class: 'morphological',
    chunks: [
      { text: 'Pas', role: 'root', gloss: 'Louis Pasteur' },
      { text: 'teur', role: 'root', gloss: 'French -eur ending' },
      { text: 'isation', role: 'suffix', gloss: 'British -is- process' },
    ],
    chunk_foils: ['ment', 'ance'],
    tricky_sub: 'eur',
    tricky_cue: 'Named after Louis Pasteur: keep French -eur before -isation.',
    spellspeak_hint: 'pas-TEUR-i-sa-tion',
  },
  {
    term: 'Quarantine',
    word_class: 'opaque_proper_noun',
    chunks: [
      { text: 'Quar', role: 'tricky_syllable', gloss: '"quar" sounds like /kwor/' },
      { text: 'an', role: 'syllable', gloss: null },
      { text: 'tine', role: 'tricky_syllable', gloss: '-ine sounds like /een/' },
    ],
    chunk_foils: [],
    tricky_sub: 'Quar',
    tricky_cue: 'Italian quaranta ("forty"): q-u-a-r-a-n-t-i-n-e.',
    spellspeak_hint: 'QUAR-an-tine',
  },
  {
    term: 'Segregation',
    word_class: 'morphological',
    chunks: [
      { text: 'Se', role: 'prefix', gloss: 'apart' },
      { text: 'greg', role: 'root', gloss: 'flock / group' },
      { text: 'ation', role: 'suffix', gloss: 'act of separating' },
    ],
    chunk_foils: ['ment', 'ance'],
    tricky_sub: 'greg',
    tricky_cue: 'Two "e"s in se-greg-ation (not "segragation").',
    spellspeak_hint: 'seg-REG-a-tion',
  },
  {
    term: 'Desegregation',
    word_class: 'morphological',
    chunks: [
      { text: 'De', role: 'prefix', gloss: 'undo / end' },
      { text: 'se', role: 'prefix', gloss: 'apart' },
      { text: 'greg', role: 'root', gloss: 'group' },
      { text: 'ation', role: 'suffix', gloss: 'act of ending' },
    ],
    chunk_foils: ['ment', 'ance'],
    tricky_sub: 'segreg',
    tricky_cue: 'Prefix de- + segregation — keep the "e" in -greg-.',
    spellspeak_hint: 'de-seg-REG-a-tion',
  },
  {
    term: 'Boycott',
    word_class: 'opaque_proper_noun',
    chunks: [
      { text: 'B', role: 'syllable', gloss: null },
      { text: 'oy', role: 'syllable', gloss: 'oy vowel team' },
      { text: 'cott', role: 'tricky_syllable', gloss: 'double "t" (Captain Boycott)' },
    ],
    chunk_foils: [],
    tricky_sub: 'cott',
    tricky_cue: 'Named after Charles Boycott: ends with double "t".',
    spellspeak_hint: 'BOY-cott',
  },
  {
    term: 'Assimilation',
    word_class: 'morphological',
    chunks: [
      { text: 'As', role: 'prefix', gloss: 'to (double s)' },
      { text: 'simil', role: 'root', gloss: 'like / similar' },
      { text: 'ation', role: 'suffix', gloss: 'process of' },
    ],
    chunk_foils: ['ment', 'ance'],
    tricky_sub: 'ssimil',
    tricky_cue: 'Double "s", single "m" (think "similar"): as-simil-ation.',
    spellspeak_hint: 'as-SIM-il-a-tion',
  },
  {
    term: 'Homestead',
    word_class: 'morphological',
    chunks: [
      { text: 'Home', role: 'root', gloss: 'home (silent e)' },
      { text: 'st', role: 'root', gloss: null },
      { text: 'ead', role: 'root', gloss: 'place / farm (ea = /e/)' },
    ],
    chunk_foils: ['ship', 'hood'],
    tricky_sub: 'stead',
    tricky_cue: 'Keep silent "e" in home + "ea" in -stead.',
    spellspeak_hint: 'HOME-stead',
  },
  {
    term: 'Reservation',
    word_class: 'morphological',
    chunks: [
      { text: 'Re', role: 'prefix', gloss: 'back' },
      { text: 'serv', role: 'root', gloss: 'keep / set aside' },
      { text: 'ation', role: 'suffix', gloss: 'set-aside land' },
    ],
    chunk_foils: ['ment', 'ence'],
    tricky_sub: 'serv',
    tricky_cue: 'Word "reserve" drops final "e" before -ation.',
    spellspeak_hint: 're-SERV-a-tion',
  },
  {
    term: 'Vigilante',
    word_class: 'opaque_proper_noun',
    chunks: [
      { text: 'Vig', role: 'syllable', gloss: null },
      { text: 'il', role: 'syllable', gloss: null },
      { text: 'an', role: 'syllable', gloss: null },
      { text: 'te', role: 'tricky_syllable', gloss: 'Spanish -te pronounced /tee/' },
    ],
    chunk_foils: [],
    tricky_sub: 'lante',
    tricky_cue: 'Root "vigil" (watchful) + -ante (pronounced -tee at the end).',
    spellspeak_hint: 'vig-il-AN-te',
  },
  {
    term: 'Armada',
    word_class: 'opaque_proper_noun',
    requires_capital: true,
    chunks: [
      { text: 'Ar', role: 'syllable', gloss: null },
      { text: 'ma', role: 'syllable', gloss: null },
      { text: 'da', role: 'syllable', gloss: null },
    ],
    chunk_foils: [],
    tricky_sub: 'mada',
    tricky_cue: 'Spanish fleet: three open "a"s (Ar-ma-da).',
    spellspeak_hint: 'ar-MA-da',
  },
  {
    term: 'Recusant',
    word_class: 'morphological',
    chunks: [
      { text: 'Re', role: 'prefix', gloss: 'against / back' },
      { text: 'cus', role: 'root', gloss: 'cause / refuse' },
      { text: 'ant', role: 'suffix', gloss: 'person who refuses (-ant)' },
    ],
    chunk_foils: ['ist', 'er'],
    tricky_sub: 'usant',
    tricky_cue: 'Ends in -ant (not -ent): re-cus-ant.',
    spellspeak_hint: 'REC-u-sant',
  },
  {
    term: 'Puritan',
    word_class: 'morphological',
    requires_capital: true,
    chunks: [
      { text: 'Pur', role: 'root', gloss: 'pure' },
      { text: 'it', role: 'medial', gloss: null },
      { text: 'an', role: 'suffix', gloss: 'follower' },
    ],
    chunk_foils: ['ist', 'ism'],
    tricky_sub: 'itan',
    tricky_cue: 'Pure drops final "e" and adds -itan.',
    spellspeak_hint: 'PUR-i-tan',
  },
  {
    term: 'Dissolution',
    word_class: 'morphological',
    chunks: [
      { text: 'Dis', role: 'prefix', gloss: 'apart' },
      { text: 'solut', role: 'root', gloss: 'loosen / dissolve' },
      { text: 'ion', role: 'suffix', gloss: 'act of closing' },
    ],
    chunk_foils: ['ment', 'ance'],
    tricky_sub: 'ssolut',
    tricky_cue: 'Double "s" from dis + solut + ion.',
    spellspeak_hint: 'dis-so-LU-tion',
  },
  {
    term: 'Supremacy',
    word_class: 'morphological',
    chunks: [
      { text: 'Su', role: 'prefix', gloss: 'above' },
      { text: 'prem', role: 'root', gloss: 'highest (supreme)' },
      { text: 'acy', role: 'suffix', gloss: 'state of highest power' },
    ],
    chunk_foils: ['ity', 'ism'],
    tricky_sub: 'emacy',
    tricky_cue: 'Supreme drops final "e" and adds -acy (not -esy).',
    spellspeak_hint: 'su-PREM-a-cy',
  },
  {
    term: 'Domesday',
    word_class: 'opaque_proper_noun',
    requires_capital: true,
    chunks: [
      { text: 'D', role: 'syllable', gloss: null },
      { text: 'omes', role: 'tricky_syllable', gloss: 'Old English spelling of "doom"' },
      { text: 'd', role: 'syllable', gloss: null },
      { text: 'ay', role: 'syllable', gloss: 'judgement day' },
    ],
    chunk_foils: [],
    tricky_sub: 'omes',
    tricky_cue: 'Old English spelling uses "o-m-e-s" (not "Dooms"): Domes-day.',
    spellspeak_hint: 'DOMES-day',
  },
  {
    term: 'Conqueror',
    word_class: 'morphological',
    requires_capital: true,
    chunks: [
      { text: 'Con', role: 'prefix', gloss: 'thoroughly' },
      { text: 'quer', role: 'root', gloss: 'seek / win (qu)' },
      { text: 'or', role: 'suffix', gloss: 'person who (-or)' },
    ],
    chunk_foils: ['er', 'ist'],
    tricky_sub: 'queror',
    tricky_cue: 'Contains "qu" and ends in -or (Con-quer-or).',
    spellspeak_hint: 'CON-quer-or',
  },
  {
    term: 'Bayeux',
    word_class: 'opaque_proper_noun',
    requires_capital: true,
    chunks: [
      { text: 'B', role: 'syllable', gloss: null },
      { text: 'ay', role: 'syllable', gloss: null },
      { text: 'eux', role: 'tricky_syllable', gloss: 'French silent -x ending' },
    ],
    chunk_foils: [],
    tricky_sub: 'eux',
    tricky_cue: 'French town ending in -eux (silent x): Bay-eux.',
    spellspeak_hint: 'Bay-EUX',
  },
  {
    term: 'Crusade',
    word_class: 'morphological',
    requires_capital: true,
    chunks: [
      { text: 'Cr', role: 'root', gloss: null },
      { text: 'us', role: 'root', gloss: 'cross (Latin crux)' },
      { text: 'ade', role: 'suffix', gloss: 'expedition' },
    ],
    chunk_foils: ['tion', 'ment'],
    tricky_sub: 'ade',
    tricky_cue: 'Single "s" and silent "e" at the end: Cru-sade.',
    spellspeak_hint: 'cru-SADE',
  },
  {
    term: 'Exchequer',
    word_class: 'opaque_proper_noun',
    requires_capital: true,
    chunks: [
      { text: 'Ex', role: 'syllable', gloss: null },
      { text: 'che', role: 'syllable', gloss: null },
      { text: 'quer', role: 'tricky_syllable', gloss: 'French -quer (chequered cloth)' },
    ],
    chunk_foils: [],
    tricky_sub: 'cheq',
    tricky_cue: 'Spelled with "ch" and "qu" (named after a chequered counting cloth).',
    spellspeak_hint: 'ex-CHEQ-uer',
  },
  {
    term: 'Chivalry',
    word_class: 'opaque_proper_noun',
    chunks: [
      { text: 'Chiv', role: 'tricky_syllable', gloss: 'French "ch" sounds like /sh/' },
      { text: 'al', role: 'syllable', gloss: null },
      { text: 'ry', role: 'syllable', gloss: null },
    ],
    chunk_foils: [],
    tricky_sub: 'Chiv',
    tricky_cue: 'Starts with French "ch" (/sh/) and keeps "al" before -ry.',
    spellspeak_hint: 'CHIV-al-ry',
  },
  {
    term: 'Succession',
    word_class: 'morphological',
    chunks: [
      { text: 'Suc', role: 'prefix', gloss: 'next after' },
      { text: 'ces', role: 'root', gloss: 'double "c"' },
      { text: 'sion', role: 'suffix', gloss: 'order of inheriting (-ssion)' },
    ],
    chunk_foils: ['tion', 'ment'],
    tricky_sub: 'ccess',
    tricky_cue: 'Double "c" AND double "s": suc-ces-sion.',
    spellspeak_hint: 'suhk-SESH-un',
  },
  {
    term: 'Witan',
    word_class: 'opaque_proper_noun',
    requires_capital: true,
    chunks: [
      { text: 'W', role: 'syllable', gloss: null },
      { text: 'i', role: 'syllable', gloss: 'short /i/' },
      { text: 't', role: 'syllable', gloss: null },
      { text: 'an', role: 'syllable', gloss: null },
    ],
    chunk_foils: [],
    tricky_sub: 'Wit',
    tricky_cue: 'Anglo-Saxon council of wise men ("wit" = wisdom) + -an.',
    spellspeak_hint: 'WIT-an',
  },
  {
    term: 'Housecarl',
    word_class: 'opaque_proper_noun',
    chunks: [
      { text: 'H', role: 'syllable', gloss: null },
      { text: 'ou', role: 'tricky_syllable', gloss: 'ow sound spelled "ou"' },
      { text: 'se', role: 'syllable', gloss: 'silent "e"' },
      { text: 'carl', role: 'syllable', gloss: 'Norse "karl" (warrior)' },
    ],
    chunk_foils: [],
    tricky_sub: 'ouse',
    tricky_cue: 'Compound word: "house" (keep silent e) + "carl".',
    spellspeak_hint: 'HOUSE-kahrl',
  },
  {
    term: 'Fyrd',
    word_class: 'opaque_proper_noun',
    chunks: [
      { text: 'F', role: 'syllable', gloss: null },
      { text: 'yr', role: 'tricky_syllable', gloss: 'Old English "y" = /ur/ sound' },
      { text: 'd', role: 'syllable', gloss: null },
    ],
    chunk_foils: [],
    tricky_sub: 'yr',
    tricky_cue: 'Spelled with "y" (never "e" or "i"): F-y-r-d.',
    spellspeak_hint: 'F-y-r-d (feard)',
  },
  {
    term: 'Feigned',
    word_class: 'opaque_proper_noun',
    chunks: [
      { text: 'F', role: 'syllable', gloss: null },
      { text: 'ei', role: 'tricky_syllable', gloss: '"ei" makes long /ay/ sound' },
      { text: 'gn', role: 'tricky_syllable', gloss: 'silent "g" (like reign)' },
      { text: 'ed', role: 'syllable', gloss: 'past ending' },
    ],
    chunk_foils: [],
    tricky_sub: 'eign',
    tricky_cue: 'Like "reign" — "ei" + silent "g" before -ed: f-e-i-g-n-e-d.',
    spellspeak_hint: 'FAYN-ed (silent g)',
  },
  {
    term: 'Serfdom',
    word_class: 'morphological',
    chunks: [
      { text: 'S', role: 'root', gloss: null },
      { text: 'erf', role: 'root', gloss: 'unfree peasant (serf)' },
      { text: 'dom', role: 'suffix', gloss: 'condition or state' },
    ],
    chunk_foils: ['ship', 'hood'],
    tricky_sub: 'erf',
    tricky_cue: 'Word "serf" (with "e", not "u") + -dom.',
    spellspeak_hint: 'SERF-dom',
  },
  {
    term: 'Scutage',
    word_class: 'opaque_proper_noun',
    chunks: [
      { text: 'Sc', role: 'tricky_syllable', gloss: 'Latin scutum (shield)' },
      { text: 'ut', role: 'syllable', gloss: null },
      { text: 'age', role: 'syllable', gloss: 'tax/payment (-age)' },
    ],
    chunk_foils: [],
    tricky_sub: 'Scu',
    tricky_cue: 'Starts with "Sc" (not "Sk") + -ut-age.',
    spellspeak_hint: 'SKYOO-tidge',
  },
  {
    term: 'Interdict',
    word_class: 'morphological',
    chunks: [
      { text: 'In', role: 'prefix', gloss: 'between / forbid' },
      { text: 'ter', role: 'prefix', gloss: 'between' },
      { text: 'dict', role: 'root', gloss: 'speak / decree (Latin dicere)' },
    ],
    chunk_foils: ['ment', 'tion'],
    tricky_sub: 'dict',
    tricky_cue: 'Prefix inter- + dict (like verdict / dictate).',
    spellspeak_hint: 'IN-ter-dict',
  },
  {
    term: 'Demography',
    word_class: 'morphological',
    chunks: [
      { text: 'De', role: 'root', gloss: 'people' },
      { text: 'mog', role: 'root', gloss: 'Greek demos' },
      { text: 'ra', role: 'root', gloss: null },
      { text: 'phy', role: 'suffix', gloss: 'study / writing (-ph- = /f/)' },
    ],
    chunk_foils: ['ism', 'ity'],
    tricky_sub: 'phy',
    tricky_cue: 'Ends in -graphy with "ph" (/f/), never "-fy".',
    spellspeak_hint: 'de-MOG-ra-phy',
  },
  {
    term: 'Harrying',
    word_class: 'opaque_proper_noun',
    chunks: [
      { text: 'Har', role: 'syllable', gloss: null },
      { text: 'ry', role: 'tricky_syllable', gloss: 'double "r" + keep "y"' },
      { text: 'ing', role: 'syllable', gloss: null },
    ],
    chunk_foils: [],
    tricky_sub: 'rry',
    tricky_cue: 'Double "r" and keep the "y" before -ing: har-ry-ing.',
    spellspeak_hint: 'HAR-ry-ing',
  },
  {
    term: 'Castellan',
    word_class: 'opaque_proper_noun',
    chunks: [
      { text: 'Cas', role: 'syllable', gloss: null },
      { text: 'tel', role: 'syllable', gloss: 'castle (with "e")' },
      { text: 'lan', role: 'tricky_syllable', gloss: 'double "l" (-llan)' },
    ],
    chunk_foils: [],
    tricky_sub: 'llan',
    tricky_cue: 'One "t", double "l", ends in -an: cas-tel-lan.',
    spellspeak_hint: 'CAS-tel-lan',
  },
  {
    term: 'Criminous',
    word_class: 'morphological',
    chunks: [
      { text: 'Crim', role: 'root', gloss: 'crime' },
      { text: 'in', role: 'medial', gloss: null },
      { text: 'ous', role: 'suffix', gloss: 'full of / guilty of (-ous)' },
    ],
    chunk_foils: ['al', 'ful'],
    tricky_sub: 'inous',
    tricky_cue: 'Root "crim-" + -in- + -ous (never "-us").',
    spellspeak_hint: 'CRIM-in-ous',
  },
  {
    term: 'Habeas',
    word_class: 'opaque_proper_noun',
    requires_capital: true,
    chunks: [
      { text: 'Ha', role: 'syllable', gloss: null },
      { text: 'be', role: 'syllable', gloss: null },
      { text: 'as', role: 'tricky_syllable', gloss: 'Latin e-a vowel pair' },
    ],
    chunk_foils: [],
    tricky_sub: 'beas',
    tricky_cue: 'Latin for "you shall have": ha-be-as (e before a).',
    spellspeak_hint: 'HAY-be-as',
  },
  {
    term: 'Magna',
    word_class: 'opaque_proper_noun',
    requires_capital: true,
    chunks: [
      { text: 'Mag', role: 'syllable', gloss: 'Latin "great"' },
      { text: 'n', role: 'syllable', gloss: null },
      { text: 'a', role: 'syllable', gloss: null },
    ],
    chunk_foils: [],
    tricky_sub: 'gn',
    tricky_cue: 'Latin "great": M-a-g-n-a (g-n pronounced cleanly).',
    spellspeak_hint: 'MAG-na',
  },
  {
    term: 'Estates-General',
    word_class: 'opaque_proper_noun',
    requires_capital: true,
    chunks: [
      { text: 'Es', role: 'syllable', gloss: null },
      { text: 'tates-', role: 'tricky_syllable', gloss: 'plural -es before hyphen' },
      { text: 'Gen', role: 'syllable', gloss: null },
      { text: 'er', role: 'syllable', gloss: null },
      { text: 'al', role: 'syllable', gloss: null },
    ],
    chunk_foils: [],
    tricky_sub: 'tates',
    tricky_cue: 'Capitalised hyphenated assembly: Es-tates-Gen-er-al (keep the "e" in -er-al).',
    spellspeak_hint: 'es-TATES-JEN-er-al',
  },
  {
    term: 'Sans-culottes',
    word_class: 'opaque_proper_noun',
    requires_capital: true,
    chunks: [
      { text: 'Sans-', role: 'syllable', gloss: 'French "without"' },
      { text: 'cu', role: 'syllable', gloss: null },
      { text: 'lot', role: 'tricky_syllable', gloss: 'double "t" in -lottes' },
      { text: 'tes', role: 'syllable', gloss: null },
    ],
    chunk_foils: [],
    tricky_sub: 'lott',
    tricky_cue: 'French "without knee-breeches": Sans-cu-lot-tes (double "t" before -es).',
    spellspeak_hint: 'sahn-kyoo-LOT',
  },
  {
    term: 'Bastille',
    word_class: 'opaque_proper_noun',
    requires_capital: true,
    chunks: [
      { text: 'Bas', role: 'syllable', gloss: null },
      { text: 'til', role: 'tricky_syllable', gloss: 'French double "l"' },
      { text: 'le', role: 'syllable', gloss: null },
    ],
    chunk_foils: [],
    tricky_sub: 'ille',
    tricky_cue: 'French fortress-prison: Bas-til-le (double "l" followed by silent "e").',
    spellspeak_hint: 'bas-TEEL-le',
  },
  {
    term: 'Guillotine',
    word_class: 'opaque_proper_noun',
    requires_capital: true,
    chunks: [
      { text: 'Guil', role: 'tricky_syllable', gloss: 'silent "u" after g' },
      { text: 'lo', role: 'tricky_syllable', gloss: 'double "l"' },
      { text: 'tine', role: 'syllable', gloss: null },
    ],
    chunk_foils: [],
    tricky_sub: 'uill',
    tricky_cue: 'Silent "u" after "g" and double "l": gu-il-lo-tine (ends in -tine).',
    spellspeak_hint: 'GEE-oh-teen',
  },
  {
    term: 'Jacobin',
    word_class: 'opaque_proper_noun',
    requires_capital: true,
    chunks: [
      { text: 'Ja', role: 'syllable', gloss: null },
      { text: 'co', role: 'tricky_syllable', gloss: 'single "c", vowel "o"' },
      { text: 'bin', role: 'syllable', gloss: null },
    ],
    chunk_foils: [],
    tricky_sub: 'cob',
    tricky_cue: 'Radical Paris club: Ja-co-bin (single "c", "o", ends in -bin).',
    spellspeak_hint: 'JAK-oh-bin',
  },
  {
    term: 'Suffragist',
    word_class: 'morphological',
    chunks: [
      { text: 'Suf', role: 'prefix', gloss: 'double "f" in suff-' },
      { text: 'frag', role: 'root', gloss: 'right to vote' },
      { text: 'ist', role: 'suffix', gloss: 'peaceful campaigner (-ist)' },
    ],
    chunk_foils: ['ism', 'er'],
    tricky_sub: 'ffrag',
    tricky_cue: 'Double "f" in suf-frag- and -ist (not -ette) for peaceful NUWSS campaigners.',
    spellspeak_hint: 'SUFF-ra-jist',
  },
  {
    term: 'Suffrage',
    word_class: 'opaque_proper_noun',
    chunks: [
      { text: 'Suf', role: 'tricky_syllable', gloss: 'double "f"' },
      { text: 'fra', role: 'syllable', gloss: null },
      { text: 'ge', role: 'syllable', gloss: 'soft -ge ending' },
    ],
    chunk_foils: [],
    tricky_sub: 'ffra',
    tricky_cue: 'Double "f" in suf- and ends in soft -ge (the legal right to vote).',
    spellspeak_hint: 'SUFF-rij',
  },
  {
    term: 'Pankhurst',
    word_class: 'opaque_proper_noun',
    requires_capital: true,
    chunks: [
      { text: 'Pa', role: 'syllable', gloss: null },
      { text: 'nk', role: 'tricky_syllable', gloss: 'nk cluster' },
      { text: 'hurst', role: 'tricky_syllable', gloss: '-hurst (u-r-s-t)' },
    ],
    chunk_foils: [],
    tricky_sub: 'khur',
    tricky_cue: 'WSPU leaders: Pank + hurst (keep the "u" in -hurst).',
    spellspeak_hint: 'PANK-hurst',
  },
  {
    term: 'Peterloo',
    word_class: 'opaque_proper_noun',
    requires_capital: true,
    chunks: [
      { text: 'Pe', role: 'syllable', gloss: null },
      { text: 'ter', role: 'syllable', gloss: 'St Peter’s Field' },
      { text: 'loo', role: 'tricky_syllable', gloss: 'echoing Waterloo (-loo)' },
    ],
    chunk_foils: [],
    tricky_sub: 'loo',
    tricky_cue: 'Named ironically after St Peter’s Field + Waterloo: ends in double "o".',
    spellspeak_hint: 'PEE-ter-loo',
  },
  {
    term: 'Waterloo',
    word_class: 'opaque_proper_noun',
    requires_capital: true,
    chunks: [
      { text: 'Wa', role: 'syllable', gloss: null },
      { text: 'ter', role: 'syllable', gloss: null },
      { text: 'loo', role: 'tricky_syllable', gloss: 'double "o"' },
    ],
    chunk_foils: [],
    tricky_sub: 'loo',
    tricky_cue: 'Belgian battlefield of 1815: Wa-ter-loo (double "o" at the end).',
    spellspeak_hint: 'WAW-ter-loo',
  },
  {
    term: 'Force-Feeding',
    word_class: 'opaque_proper_noun',
    requires_capital: true,
    chunks: [
      { text: 'Force-', role: 'syllable', gloss: 'keep silent "e" before hyphen' },
      { text: 'Feed', role: 'tricky_syllable', gloss: 'double "e"' },
      { text: 'ing', role: 'syllable', gloss: null },
    ],
    chunk_foils: [],
    tricky_sub: 'eed',
    tricky_cue: 'Hyphenated term: Force- (with "e") + double "e" in Feeding.',
    spellspeak_hint: 'FORCE-FEED-ing',
  },
  {
    term: 'Jiu-jitsu',
    word_class: 'opaque_proper_noun',
    requires_capital: true,
    chunks: [
      { text: 'Jiu-', role: 'tricky_syllable', gloss: 'j-i-u before hyphen' },
      { text: 'jit', role: 'syllable', gloss: null },
      { text: 'su', role: 'syllable', gloss: null },
    ],
    chunk_foils: [],
    tricky_sub: 'jiu',
    tricky_cue: 'Japanese martial art: J-i-u before the hyphen, then -jitsu.',
    spellspeak_hint: 'joo-JIT-soo',
  },
  {
    term: 'Barricade',
    word_class: 'opaque_proper_noun',
    chunks: [
      { text: 'Bar', role: 'syllable', gloss: null },
      { text: 'ri', role: 'tricky_syllable', gloss: 'double "r"' },
      { text: 'cade', role: 'syllable', gloss: null },
    ],
    chunk_foils: [],
    tricky_sub: 'rri',
    tricky_cue: 'Double "r" after ba- and -cade at the end: bar-ri-cade.',
    spellspeak_hint: 'BAR-ri-kade',
  },
];

export const CURATED_HISTORY_WORDS = Object.freeze(
  RAW_CURATED_SPECS.map((spec) => [spec.term.toLowerCase(), buildCuratedEntry(spec)]),
).reduce((acc, [k, v]) => {
  acc[k] = v;
  return acc;
}, {});

function cleanText(raw) {
  return String(raw || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\[\d+\.\d+(?:[–\-]\d+\.\d+)?\]/g, '')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/&ldquo;|&rdquo;|&quot;/g, '"')
    .replace(/&lsquo;|&rsquo;|&#39;/g, "'")
    .replace(/&ndash;/g, '–')
    .replace(/&mdash;/g, '—')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

export function isEligibleSpellingTerm(rawTerm) {
  const t = cleanText(rawTerm);
  if (!t || t.length < 4 || t.length > 24) return false;
  if (/^\d+$/.test(t)) return false;
  if (/\d/.test(t)) return false;
  // Reject all-caps acronyms like UN, USSR, NHS, NSDAP
  if (/^[A-Z.\-]{2,8}$/.test(t)) return false;
  const words = t.split(/\s+/);
  if (words.length > 2) return false;
  if (words.length === 2 && (words[0].length < 3 || words[1].length < 3)) return false;
  // Must contain letters only (allow single hyphen or space inside 2-word proper nouns)
  if (!/^[A-Za-z][A-Za-z\s\-]*[A-Za-z]$/.test(t)) return false;
  return true;
}

const GENERIC_PHRASE_WORDS = new Set([
  'total', 'control', 'poll', 'tax', 'law', 'book', 'act', 'bill', 'war', 'peace',
  'king', 'queen', 'rule', 'plan', 'new', 'old', 'great', 'first', 'second', 'third',
  'dark', 'red', 'black', 'white', 'cold', 'hot', 'home', 'front', 'civil', 'world',
  'iron', 'age', 'stone', 'bronze', 'power', 'right', 'rights', 'vote', 'land',
  'trade', 'state', 'court', 'church', 'house', 'city', 'town', 'time', 'way', 'system',
  'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday',
  'january', 'february', 'march', 'april', 'may', 'june', 'july', 'august',
  'september', 'october', 'november', 'december',
  'hunger', 'strike', 'canary', 'girls', 'boys', 'women', 'woman', 'night',
  'winter', 'summer', 'spring', 'autumn', 'national', 'modern', 'early', 'middle',
  'upper', 'lower', 'north', 'south', 'east', 'west', 'british', 'english',
  'french', 'german', 'russian', 'american', 'chinese', 'indian', 'korean',
  'hungarian', 'royal', 'party', 'board', 'group', 'order', 'police', 'prison',
  'street', 'square', 'bridge', 'market', 'money', 'prices', 'worker', 'school',
  'paper', 'letter', 'speech', 'blood', 'silver', 'cotton', 'sugar', 'bread',
  'water', 'river', 'ocean', 'island', 'valley', 'border', 'yellow', 'green',
  'golden', 'bloody', 'colour', 'color', 'ruling', 'freedom', 'campaign',
  'agreement', 'landings', 'perimeter', 'reservoir', 'democratic', 'crisis',
  'attack', 'battle', 'revolt', 'rising', 'little', 'people', 'public', 'local',
  'common', 'general', 'special', 'united', 'union',
]);

const PHONICS_GRAPHEMES = [
  'ailles', 'eigh', 'ough', 'augh', 'tion', 'sion', 'cion', 'ious', 'eous',
  'igh', 'tch', 'dge', 'eau', 'air', 'are', 'ear', 'eer', 'oor', 'our', 'ure',
  'ph', 'ch', 'sh', 'th', 'wh', 'qu', 'ck', 'ng', 'kn', 'wr', 'gn', 'mb', 'sc',
  'ou', 'ow', 'ea', 'ee', 'ai', 'ay', 'ei', 'ie', 'au', 'aw', 'oo', 'oi', 'oy',
  'oa', 'oe', 'ue', 'ui', 'ar', 'er', 'ir', 'or', 'ur',
  'll', 'ss', 'rr', 'tt', 'cc', 'mm', 'nn', 'pp', 'ff', 'dd', 'gg', 'bb', 'zz',
];

function splitIntoPhonicsChunks(word, minChunks = 3) {
  if (!word) return [word];
  if (word.includes('-')) {
    const parts = word.split('-').filter(Boolean);
    const out = [];
    parts.forEach((p, idx) => {
      const sub =
        p.length >= 6 && parts.length <= 2
          ? splitWordIntoSyllables(p, 2)
          : p.length >= 5 && parts.length <= 2
            ? splitIntoPhonicsChunks(p, 2)
            : [p];
      sub.forEach((s, sIdx) => {
        const isEndOfPart = sIdx === sub.length - 1 && idx < parts.length - 1;
        out.push(isEndOfPart ? `${s}-` : s);
      });
    });
    const maxHyphenChunks = word.length >= 14 ? 6 : 5;
    while (out.length > maxHyphenChunks) {
      let bestIdx = -1;
      let bestLen = Infinity;
      for (let k = 0; k < out.length - 1; k++) {
        if (out[k].endsWith('-')) continue;
        const combinedLen = out[k].length + out[k + 1].length;
        if (combinedLen < bestLen) {
          bestLen = combinedLen;
          bestIdx = k;
        }
      }
      if (bestIdx < 0) break;
      out.splice(bestIdx, 2, out[bestIdx] + out[bestIdx + 1]);
    }
    if (out.join('') === word && out.length >= minChunks) return out;
  }

  const tokens = [];
  let i = 0;
  const low = word.toLowerCase();
  while (i < word.length) {
    let matched = '';
    for (const g of PHONICS_GRAPHEMES) {
      if (low.startsWith(g, i)) {
        matched = word.slice(i, i + g.length);
        break;
      }
    }
    if (matched) {
      tokens.push(matched);
      i += matched.length;
    } else {
      tokens.push(word[i]);
      i += 1;
    }
  }

  // Coalesce isolated 1-letter shards (especially single consonants) before capping
  const hasVowel = (s) => /[aeiouy]/i.test(s);
  let mergeGuard = 0;
  while (tokens.length > minChunks && mergeGuard++ < 32) {
    const singleIdx = tokens.findIndex((t, idx) => {
      if (t.length !== 1) return false;
      if (!hasVowel(t)) return true;
      return idx > 0 && tokens[idx - 1].length === 1 && !hasVowel(tokens[idx - 1]);
    });
    const targetIdx = singleIdx >= 0 ? singleIdx : tokens.findIndex((t) => t.length === 1);
    if (targetIdx < 0) break;

    if (targetIdx === 0) {
      tokens.splice(0, 2, tokens[0] + tokens[1]);
    } else if (targetIdx === tokens.length - 1) {
      tokens.splice(targetIdx - 1, 2, tokens[targetIdx - 1] + tokens[targetIdx]);
    } else if (!hasVowel(tokens[targetIdx]) && hasVowel(tokens[targetIdx + 1]) && tokens[targetIdx + 1].length <= 3) {
      tokens.splice(targetIdx, 2, tokens[targetIdx] + tokens[targetIdx + 1]);
    } else if (tokens[targetIdx - 1].length <= tokens[targetIdx + 1].length) {
      tokens.splice(targetIdx - 1, 2, tokens[targetIdx - 1] + tokens[targetIdx]);
    } else {
      tokens.splice(targetIdx, 2, tokens[targetIdx] + tokens[targetIdx + 1]);
    }
  }

  // If still > 5 tokens, merge shortest adjacent pair cleanly without exceeding 5 chunks
  while (tokens.length > 5) {
    let bestIdx = 0;
    let bestLen = Infinity;
    for (let k = 0; k < tokens.length - 1; k++) {
      const combinedLen = tokens[k].length + tokens[k + 1].length;
      if (combinedLen < bestLen) {
        bestLen = combinedLen;
        bestIdx = k;
      }
    }
    tokens.splice(bestIdx, 2, tokens[bestIdx] + tokens[bestIdx + 1]);
  }

  // Guarantee >= minChunks for multi-letter words (splitting longest token only if strictly needed)
  while (tokens.length < minChunks && tokens.some((t) => t.length >= 2)) {
    let maxIdx = 0;
    for (let k = 1; k < tokens.length; k++) {
      if (tokens[k].length > tokens[maxIdx].length) maxIdx = k;
    }
    const target = tokens[maxIdx];
    if (target.length < 2) break;
    const splitAt = Math.ceil(target.length / 2);
    tokens.splice(maxIdx, 1, target.slice(0, splitAt), target.slice(splitAt));
  }

  return tokens.join('') === word ? tokens : [word];
}

function splitWordIntoSyllables(word, minChunks = 3) {
  if (!word || word.length <= 4) return splitIntoPhonicsChunks(word, minChunks);
  if (word.includes('-')) {
    const parts = word.split('-').filter(Boolean);
    if (parts.length >= 3) {
      return parts.map((p, idx) => (idx < parts.length - 1 ? `${p}-` : p));
    }
    return splitIntoPhonicsChunks(word, minChunks);
  }
  // Protect multi-letter consonant digraphs before heuristic vowel-syllable splitting
  const protectedWord = word.replace(/(ph|ch|sh|th|wh|qu|ck|gn|kn|wr)/gi, (m) => `\u0001${m}\u0002`);
  const rawMatch = protectedWord.match(/(?:\u0001[^\u0002]+\u0002|[^aeiouy\u0001\u0002])*[aeiouy]+(?:(?:\u0001[^\u0002]+\u0002|[^aeiouy\u0001\u0002])(?=[^aeiouy]))?/gi);
  if (!rawMatch) return splitIntoPhonicsChunks(word, minChunks);
  const chunks = rawMatch.map((c) => c.replace(/[\u0001\u0002]/g, ''));
  const joined = chunks.join('');
  if (joined.length < word.length) {
    chunks[chunks.length - 1] += word.slice(joined.length);
  }
  const merged = [];
  for (const ch of chunks) {
    if (merged.length > 0 && (ch.length === 1 || !/[aeiouy]/i.test(ch))) {
      merged[merged.length - 1] += ch;
    } else if (merged.length === 1 && merged[0].length === 1) {
      merged[0] += ch;
    } else {
      merged.push(ch);
    }
  }
  if (merged.join('') !== word || merged.length < minChunks) {
    return splitIntoPhonicsChunks(word, minChunks);
  }
  if (merged.length > 5) {
    return splitIntoPhonicsChunks(word, minChunks);
  }
  return merged;
}

function scoreOrthographicDistinctiveness(word) {
  let score = 0;
  if (/^[A-Z]/.test(word)) score += 3;
  if (/([a-z])\1/i.test(word)) score += 2;
  if (/tion|sion|cion|ph|gh|kn|wr|qu|eau|ae|oe|cz|tz|sch/i.test(word)) score += 2;
  if (word.includes('-')) score += 2;
  return score * 100 + word.length;
}

function resolveTargetTermFromPhrase(candidate) {
  if (!candidate || !candidate.includes(' ')) {
    return { target: candidate, phrasePattern: '' };
  }
  const words = candidate.split(/\s+/).filter(Boolean);
  if (words.length !== 2) return { target: '', phrasePattern: '' };

  const curatedHit = words.find((w) => CURATED_HISTORY_WORDS[w.toLowerCase()]);
  if (curatedHit) {
    return {
      target: curatedHit,
      phrasePattern: candidate.replace(new RegExp(`\\b${escapeRegExp(curatedHit)}\\b`, 'i'), '_____'),
    };
  }

  const nonGeneric = words
    .filter((w) => !GENERIC_PHRASE_WORDS.has(w.toLowerCase()) && w.length >= 6)
    .sort((a, b) => scoreOrthographicDistinctiveness(b) - scoreOrthographicDistinctiveness(a));

  if (nonGeneric.length > 0) {
    const picked = nonGeneric[0];
    return {
      target: picked,
      phrasePattern: candidate.replace(new RegExp(`\\b${escapeRegExp(picked)}\\b`, 'i'), '_____'),
    };
  }
  return { target: '', phrasePattern: '' };
}

function detectMorphologicalChunks(term, providedSyllables = '') {
  if (term.includes('-')) {
    const parts = splitIntoPhonicsChunks(term, 3);
    return {
      word_class: /^[A-Z]/.test(term) ? 'opaque_proper_noun' : 'morphological',
      chunks: parts.slice(0, 6).map((p) => ({ text: p, role: 'syllable', gloss: null })),
      chunk_foils: [],
    };
  }

  const low = term.toLowerCase();

  // Respect curated/unit syllable splits FIRST if they have 3..6 clean segments
  if (providedSyllables) {
    const rawParts = providedSyllables.split(/[·•\-\/\s]+/).filter(Boolean);
    if (rawParts.length >= 3 && rawParts.length <= 6 && rawParts.join('').toLowerCase() === low) {
      let cursor = 0;
      const aligned = rawParts.map((rp) => {
        const seg = term.slice(cursor, cursor + rp.length);
        cursor += rp.length;
        return { text: seg, role: 'syllable', gloss: null };
      });
      return {
        word_class: /^[A-Z]/.test(term) ? 'opaque_proper_noun' : 'morphological',
        chunks: aligned,
        chunk_foils: [],
      };
    }
  }

  let prefix = '';
  let prefixGloss = null;
  let suffix = '';
  let suffixGloss = null;
  let suffixFoils = [];

  for (const cand of PREFIX_DEFS) {
    if (low.startsWith(cand.p) && term.length - cand.p.length >= 4) {
      prefix = term.slice(0, cand.p.length);
      prefixGloss = cand.gloss;
      break;
    }
  }

  for (const cand of SUFFIX_DEFS) {
    const minPrefixLen = prefix ? prefix.length + 3 : 3;
    if (low.endsWith(cand.s) && term.length - cand.s.length >= minPrefixLen) {
      suffix = term.slice(term.length - cand.s.length);
      suffixGloss = cand.gloss;
      suffixFoils = cand.foils || [];
      break;
    }
  }

  if (prefix || suffix) {
    const rootStart = prefix.length;
    const rootEnd = term.length - suffix.length;
    const root = term.slice(rootStart, rootEnd);
    const chunks = [];
    if (prefix) chunks.push({ text: prefix, role: 'prefix', gloss: prefixGloss });
    if (root) {
      const minRootChunks = Math.max(1, 3 - (prefix ? 1 : 0) - (suffix ? 1 : 0));
      if (root.length >= 4 && (root.length > 5 || (!prefix && suffix) || (prefix && !suffix) || minRootChunks > 1)) {
        const subParts = splitIntoPhonicsChunks(root, minRootChunks);
        if (subParts.length >= minRootChunks && chunks.length + subParts.length + (suffix ? 1 : 0) <= 6) {
          subParts.forEach((sp, i) =>
            chunks.push({ text: sp, role: i === 0 ? 'root' : 'medial', gloss: null }),
          );
        } else {
          chunks.push({ text: root, role: 'root', gloss: null });
        }
      } else {
        chunks.push({ text: root, role: 'root', gloss: null });
      }
    }
    if (suffix) chunks.push({ text: suffix, role: 'suffix', gloss: suffixGloss });

    const chunkTextSet = new Set(chunks.map((c) => c.text.toLowerCase()));
    const safeFoils = suffixFoils.filter(
      (f) => SAFE_AFFIX_FOIL_SET.has(f) && !chunkTextSet.has(f.toLowerCase()),
    );

    if (chunks.length >= 3 && chunks.length <= 6 && chunks.map((c) => c.text).join('') === term) {
      return {
        word_class: 'morphological',
        chunks,
        chunk_foils: safeFoils.slice(0, 2),
      };
    }
  }

  const sylls = splitWordIntoSyllables(term, 3).slice(0, 6);
  const isProper = /^[A-Z]/.test(term);
  return {
    word_class: isProper ? 'opaque_proper_noun' : 'morphological',
    chunks: sylls.map((s) => ({ text: s, role: 'syllable', gloss: null })),
    chunk_foils: [],
  };
}

function detectTrickySpan(term) {
  const patterns = [
    { re: /ailles|eois|aoh|krieg|nacht|Cze|chae|glyphs|ssance|cill|uerrill/i, cue: 'Watch the irregular foreign letter cluster inside this highlighted chunk.' },
    { re: /([bcdfglmnprst])\1/i, cue: 'Watch the doubled consonant letter here.' },
    { re: /tion|sion|cion/i, cue: 'Lock in the exact ending spelling (-tion / -sion).' },
    { re: /ph|gh|kn|wr|sc(?=[eiy])|qu/i, cue: 'Notice the silent or digraph consonant pattern here.' },
    { re: /ei|ie|au|eau|ae|oe|ai|ea|ou/i, cue: 'Focus on this vowel team — say the word slowly in your head.' },
  ];

  for (const pat of patterns) {
    const m = pat.re.exec(term);
    if (m && m.index >= 0) {
      const start = Math.max(0, m.index);
      const end = Math.min(term.length, start + Math.max(2, m[0].length));
      const slice = term.slice(start, end);
      if (slice.length >= 2 && !/[\s\-]/.test(slice)) {
        return {
          start_index: start,
          end_index: end,
          text: slice,
          cue: pat.cue,
        };
      }
    }
  }

  // Fallback: pick contiguous >=2-letter alpha segment near center (zero spaces/hyphens)
  const alphaRuns = [...term.matchAll(/[A-Za-z]{2,}/g)].sort((a, b) => b[0].length - a[0].length);
  const bestRun = alphaRuns[0];
  if (bestRun) {
    const runStart = bestRun.index;
    const runText = bestRun[0];
    const offset = Math.max(0, Math.floor(runText.length / 2) - 1);
    const len = Math.min(runText.length - offset, Math.min(4, Math.max(2, Math.floor(runText.length / 3))));
    const start = runStart + offset;
    const end = start + Math.max(2, len);
    return {
      start_index: start,
      end_index: end,
      text: term.slice(start, end),
      cue: 'Focus on this middle letter pattern when recalling the word from sound.',
    };
  }

  return {
    start_index: 0,
    end_index: Math.min(term.length, 3),
    text: term.slice(0, Math.min(term.length, 3)),
    cue: 'Focus on this letter pattern when recalling the word from sound.',
  };
}

function escapeRegExp(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function maskTermInText(text, term) {
  const clean = cleanText(text);
  if (!clean || !term) return '';
  // Match target word or simple plural (e.g. housecarls -> Housecarl)
  const re = new RegExp(`\\b${escapeRegExp(term)}(?:s|es)?\\b`, 'gi');
  let count = 0;
  const masked = clean.replace(re, () => {
    count += 1;
    return count === 1 ? '_____' : 'this term';
  });
  return count > 0 ? masked : '';
}

function buildContextCloze(term, contextSentence, definition, defaultCloze, phrasePattern = '') {
  const fromNarrative = maskTermInText(contextSentence, term);
  if (fromNarrative && fromNarrative.length >= 24 && fromNarrative.length <= 280) {
    return fromNarrative;
  }
  if (defaultCloze && (defaultCloze.match(/_____/g) || []).length === 1) {
    return defaultCloze;
  }
  const cleanDef = cleanText(definition);
  if (cleanDef) {
    const defMasked = maskTermInText(cleanDef, term);
    if (defMasked) return defMasked;
    const stem = term.length >= 5 ? term.slice(0, term.length - 1) : term;
    const safeDef = cleanDef.replace(new RegExp(`\\b${escapeRegExp(stem)}[a-z]*\\b`, 'gi'), 'this concept');
    if (phrasePattern && phrasePattern.includes('_____')) {
      return `Key term (${phrasePattern}): ${safeDef}`;
    }
    return `Key term: _____ — ${safeDef}`;
  }
  return phrasePattern ? `Complete the key phrase: ${phrasePattern}.` : `Complete the historical key term: _____.`;
}

export function analyzeSpellingTerm({
  id,
  term,
  coreTerm,
  definition = '',
  syllables = '',
  phonetic = '',
  contextSentence = '',
  lessonTitle = '',
  lessonIdx = 0,
  audio = null,
}) {
  const rawCandidate = cleanText(coreTerm || term);
  if (!isEligibleSpellingTerm(rawCandidate)) return null;

  const { target: candidate, phrasePattern } = resolveTargetTermFromPhrase(rawCandidate);
  if (!candidate || candidate.length < 4) return null;

  const curated = CURATED_HISTORY_WORDS[candidate.toLowerCase()];
  if (curated) {
    const finalTerm = curated.term;
    const contextCloze = buildContextCloze(
      finalTerm,
      contextSentence,
      definition || curated.default_def,
      curated.default_cloze,
      phrasePattern,
    );
    return {
      id: id || `lf_${finalTerm.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`,
      term: finalTerm,
      word_class: curated.word_class,
      requires_capital: Boolean(curated.requires_capital || /^[A-Z]/.test(finalTerm)),
      syllables: curated.syllables,
      chunks: curated.chunks,
      chunk_foils: curated.chunk_foils,
      tricky_span: curated.tricky_span,
      spellspeak_hint: curated.spellspeak_hint,
      phonetic: phrasePattern ? '' : cleanText(phonetic || ''),
      context_cloze: contextCloze,
      definition: cleanText(definition || curated.default_def) || `Key historical term: ${finalTerm}.`,
      confusable_pair: curated.confusable_pair || null,
      lessonTitle: cleanText(lessonTitle),
      lessonIdx,
      audio: audio || null,
    };
  }

  const { word_class, chunks, chunk_foils } = detectMorphologicalChunks(candidate, syllables);
  const trickySpan = detectTrickySpan(candidate);
  const contextCloze = buildContextCloze(candidate, contextSentence, definition, '', phrasePattern);

  return {
    id: id || `lf_${candidate.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`,
    term: candidate,
    word_class,
    requires_capital: /^[A-Z]/.test(candidate),
    syllables: chunks.map((c) => c.text),
    chunks,
    chunk_foils: word_class === 'opaque_proper_noun' ? [] : chunk_foils,
    tricky_span: trickySpan,
    spellspeak_hint: chunks.map((c) => c.text).join('-'),
    phonetic: phrasePattern ? '' : cleanText(phonetic || ''),
    context_cloze: contextCloze,
    definition: cleanText(definition) || `Key historical term from ${cleanText(lessonTitle) || 'this unit'}.`,
    confusable_pair: null,
    lessonTitle: cleanText(lessonTitle),
    lessonIdx,
    audio: audio || null,
  };
}

/**
 * CI Guardrail Validator (§4 of Deep Research Blueprint + Zero 2-Tile Flip Invariant)
 * Checks Rule 2 (zero plausible misspelling lures), >= 3 chunks, exact chunk concatenation,
 * exact non-whitespace tricky_span substring bounds (>= 2 chars), and single _____ cloze integrity.
 */
export function validateSpellingWord(wordObj) {
  const errors = [];
  if (!wordObj || typeof wordObj !== 'object') {
    return { ok: false, errors: ['Word entry is not an object'] };
  }

  const { term, word_class, chunks, chunk_foils, tricky_span, context_cloze } = wordObj;
  if (!term || typeof term !== 'string') errors.push('Missing term string');

  if (!Array.isArray(chunks) || chunks.length < 3 || chunks.length > 6) {
    errors.push(`${term}: expected 3..6 phonics/morpheme chunks (found ${chunks?.length || 0})`);
  } else {
    const joined = chunks.map((c) => c?.text || '').join('');
    if (joined.toLowerCase() !== String(term || '').toLowerCase()) {
      errors.push(`${term}: chunks concat "${joined}" !== "${term}"`);
    }
  }

  if (word_class === 'opaque_proper_noun') {
    if (Array.isArray(chunk_foils) && chunk_foils.length > 0) {
      errors.push(`${term}: opaque_proper_noun must have chunk_foils: [] (found ${chunk_foils.join(', ')})`);
    }
  } else if (Array.isArray(chunk_foils)) {
    for (const foil of chunk_foils) {
      if (!SAFE_AFFIX_FOIL_SET.has(foil)) {
        errors.push(`${term}: unsafe foil "${foil}" not in SAFE_AFFIX_FOILS`);
      }
    }
  }

  if (!tricky_span || typeof tricky_span.start_index !== 'number' || typeof tricky_span.end_index !== 'number') {
    errors.push(`${term}: missing tricky_span indices`);
  } else {
    const slice = String(term || '').slice(tricky_span.start_index, tricky_span.end_index);
    if (!slice || slice !== tricky_span.text) {
      errors.push(`${term}: tricky_span slice "${slice}" !== "${tricky_span.text}"`);
    }
    if (/\s/.test(slice) || slice.length < 2) {
      errors.push(`${term}: tricky_span "${slice}" must be >= 2 non-whitespace characters`);
    }
  }

  const clozeMatches = String(context_cloze || '').match(/_____/g) || [];
  if (clozeMatches.length !== 1) {
    errors.push(`${term}: context_cloze must contain exactly one _____ slot (found ${clozeMatches.length})`);
  }
  if (term && new RegExp(`\\b${escapeRegExp(term)}\\b`, 'i').test(String(context_cloze || ''))) {
    errors.push(`${term}: context_cloze leaks target term`);
  }

  return { ok: errors.length === 0, errors };
}

// =========================================================================
// COHORT CALIBRATION (KS2 / KS3 / GCSE)
// =========================================================================

export function detectCohortKeyStage(unitId = '') {
  const low = String(unitId || '').toLowerCase();
  if (low.startsWith('ks2_')) return 'KS2';
  const ks3Ids = new Set([
    'water_and_sanitation',
    'medieval_england',
    'monarchy_religion_power',
    'first_british_empire',
    'age_of_revolutions',
    'industrialisation_and_empire',
    'second_british_empire',
    'australia',
    'great_war',
    'great_war_part2',
    'interwar_ww2',
    'medieval_world_connected',
    'the_shoah',
    'post_war_britain',
    'us_civil_rights',
    'cold_war',
  ]);
  if (ks3Ids.has(low)) return 'KS3';
  return 'GCSE';
}

export function getCohortConfig(unitId = '') {
  const keyStage = detectCohortKeyStage(unitId);
  if (keyStage === 'KS2') {
    return {
      keyStage: 'KS2',
      isKs2: true,
      burstSize: 5,
      defaultStartStage: 1,
      diagnosticPreCheck: false,
      allowFoils: false,
      maxFoils: 0,
      showStage3CharSlots: true,
      allowSyllableHint: true,
      strictCaps: false,
      showDefinitionByDefault: true,
      autoReadSentence: true,
      defaultTracking: '0.15em',
      tileMinHeight: 48,
    };
  }
  if (keyStage === 'KS3') {
    return {
      keyStage: 'KS3',
      isKs2: false,
      burstSize: 6,
      defaultStartStage: 1,
      diagnosticPreCheck: false,
      allowFoils: true,
      maxFoils: 1,
      showStage3CharSlots: false,
      allowSyllableHint: true,
      strictCaps: false,
      showDefinitionByDefault: true,
      autoReadSentence: false,
      defaultTracking: '0.13em',
      tileMinHeight: 44,
    };
  }
  return {
    keyStage: 'GCSE',
    isKs2: false,
    burstSize: 6,
    defaultStartStage: 4,
    diagnosticPreCheck: true,
    allowFoils: true,
    maxFoils: 2,
    showStage3CharSlots: false,
    allowSyllableHint: true,
    strictCaps: true,
    showDefinitionByDefault: true,
    autoReadSentence: false,
    defaultTracking: '0.13em',
    tileMinHeight: 44,
  };
}

// =========================================================================
// SPACED MASTERY SCHEDULER & PERSISTENCE
// =========================================================================

const DAY_MS = 24 * 60 * 60 * 1000;

export function getWordProgressKey(unitId, word) {
  return `${String(unitId || 'unit')}::${String(word?.term || word?.id || '').toLowerCase()}`;
}

export function loadForgeProgress(storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  if (!storage) return {};
  try {
    const raw = storage.getItem(STORAGE_PROGRESS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch (_) {
    return {};
  }
}

export function saveForgeProgress(map, storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  if (!storage) return;
  try {
    storage.setItem(STORAGE_PROGRESS_KEY, JSON.stringify(map || {}));
  } catch (_) {}
}

export function loadForgePrefs(storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  const defaults = {
    spacing: 'default', // 'default' | 'wide' | 'extra'
    fontChoice: 'sans', // 'sans' | 'verdana' | 'lexend'
    silentRoom: false,
    startMode: 'auto', // 'auto' | 'guided' | 'direct'
  };
  if (!storage) return defaults;
  try {
    const raw = storage.getItem(STORAGE_PREFS_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    return { ...defaults, ...(parsed || {}) };
  } catch (_) {
    return defaults;
  }
}

export function saveForgePrefs(prefs, storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  if (!storage) return;
  try {
    storage.setItem(STORAGE_PREFS_KEY, JSON.stringify(prefs || {}));
  } catch (_) {}
}

export function getEffectiveWordStage(record, cohortCfg, startMode = 'auto') {
  if (!record || !record.stage || record.status === 'unmapped') {
    if (startMode === 'guided') return 1;
    if (startMode === 'direct') return 4;
    return cohortCfg?.defaultStartStage || 1;
  }
  return Math.max(1, Math.min(5, record.stage));
}

export function applyWordAttemptResult(existingRecord, outcome, cohortCfg, nowMs = Date.now()) {
  const prev = existingRecord || {
    stage: cohortCfg?.defaultStartStage || 1,
    status: 'unmapped',
    delayedPasses: 0,
    nextReviewAt: 0,
    attempts: 0,
    cleanCount: 0,
    lastPracticedAt: 0,
  };

  const currentStage = outcome.activeStage
    ? Math.max(1, Math.min(5, outcome.activeStage))
    : getEffectiveWordStage(prev, cohortCfg);
  const next = {
    ...prev,
    attempts: (prev.attempts || 0) + 1,
    lastPracticedAt: nowMs,
  };

  if (!outcome.cleanFirstTry) {
    // Missed on first try: drop from Stage 5 to Stage 3; GCSE Diagnostic Pre-Check (Stage 4 unmapped) drops to Stage 2/3
    if (currentStage === 5) {
      next.stage = 3;
      next.status = 'forging';
      next.delayedPasses = 0;
      next.nextReviewAt = nowMs;
    } else if (currentStage === 4 && prev.status === 'unmapped') {
      next.stage = outcome.chunksLength >= 2 ? 2 : 3;
      next.status = 'forging';
      next.nextReviewAt = nowMs;
    } else {
      next.stage = Math.max(1, currentStage);
      next.status = currentStage >= 4 ? 'tempered' : 'forging';
    }
    return next;
  }

  // Clean first-try pass!
  next.cleanCount = (prev.cleanCount || 0) + 1;

  if (currentStage === 1) {
    next.stage = outcome.skipStage2 ? 3 : 2;
    next.status = 'forging';
    return next;
  }
  if (currentStage === 2) {
    next.stage = 3;
    next.status = 'forging';
    return next;
  }
  if (currentStage === 3) {
    next.stage = 4;
    next.status = 'forging';
    return next;
  }
  if (currentStage === 4) {
    next.stage = 5;
    next.status = 'tempered';
    next.delayedPasses = prev.delayedPasses || 0;
    next.nextReviewAt = nowMs + DAY_MS; // 24h expanding lag
    return next;
  }

  // Stage 5: Spaced Verification
  const isDue = !prev.nextReviewAt || nowMs >= prev.nextReviewAt;
  if (isDue) {
    const passes = (prev.delayedPasses || 0) + 1;
    next.delayedPasses = passes;
    if (passes >= 2) {
      next.status = 'mastered';
      next.nextReviewAt = nowMs + 21 * DAY_MS;
    } else {
      next.status = 'tempered';
      next.nextReviewAt = nowMs + 7 * DAY_MS;
    }
  } else {
    next.status = prev.status === 'mastered' ? 'mastered' : 'tempered';
  }
  next.stage = 5;
  return next;
}

/**
 * Assemble a 2-2-2 priority Forge Burst (2 Due Spaced-Review, 2 Forging, 2 Unmapped)
 * auto-filling cleanly from remaining available terms.
 */
export function assembleForgeBurst(pool, progressMap, unitId, cohortCfg, nowMs = Date.now()) {
  if (!Array.isArray(pool) || pool.length === 0) return [];
  const targetCount = Math.min(cohortCfg?.burstSize || 6, pool.length);

  const due = [];
  const forging = [];
  const unmapped = [];
  const temperedNotDue = [];

  for (const word of pool) {
    const rec = progressMap?.[getWordProgressKey(unitId, word)];
    if (!rec || rec.status === 'unmapped' || !rec.attempts) {
      unmapped.push(word);
    } else if ((rec.status === 'tempered' || rec.status === 'mastered') && rec.nextReviewAt && nowMs >= rec.nextReviewAt) {
      due.push(word);
    } else if (rec.status === 'forging' || (rec.stage && rec.stage < 4)) {
      forging.push(word);
    } else {
      temperedNotDue.push(word);
    }
  }

  const pickSlice = (arr, n) => arr.slice(0, n);
  const chosen = [];
  const chosenSet = new Set();
  const pushWord = (w) => {
    const k = w.term.toLowerCase();
    if (!chosenSet.has(k) && chosen.length < targetCount) {
      chosenSet.add(k);
      chosen.push(w);
    }
  };

  pickSlice(due, 2).forEach(pushWord);
  pickSlice(forging, 2).forEach(pushWord);
  pickSlice(unmapped, 2).forEach(pushWord);

  for (const bucket of [forging, unmapped, due, temperedNotDue]) {
    for (const w of bucket) {
      if (chosen.length >= targetCount) break;
      pushWord(w);
    }
  }

  return chosen;
}

export function computeUnitSpagReadiness(pool, progressMap, unitId) {
  if (!Array.isArray(pool) || pool.length === 0) {
    return { total: 0, unmapped: 0, forging: 0, tempered: 0, mastered: 0, readinessPct: 0 };
  }
  let unmapped = 0;
  let forging = 0;
  let tempered = 0;
  let mastered = 0;

  for (const w of pool) {
    const rec = progressMap?.[getWordProgressKey(unitId, w)];
    const status = rec?.status || 'unmapped';
    if (status === 'mastered') mastered += 1;
    else if (status === 'tempered') tempered += 1;
    else if (status === 'forging') forging += 1;
    else unmapped += 1;
  }

  const ready = tempered + mastered;
  const readinessPct = Math.round((ready / pool.length) * 100);
  return { total: pool.length, unmapped, forging, tempered, mastered, readinessPct };
}
