/**
 * scripts/audit_readability.cjs
 *
 * Whole-App & Per-Unit Age-Calibrated Readability & Surface Unification Gate
 * (KS2, KS3, GCSE Edexcel & OCR Ancient).
 *
 * Enforces AGENTS.md §4.3 across BOTH Narrative Blocks AND All Student-Facing Surfaces:
 *  - KS2_LOWER (Years 3–4, Ages 7–9) & KS2_UPPER (Years 4–6, Ages 8–11): Lesson avg <= 15.5 w/sent, hard sentence cap <= 22w
 *  - KS3  (Ages 11–14): Lesson avg <= 18.5 w/sent (target 14–18), hard sentence cap <= 25w, >= 2 <p> tags/block
 *  - GCSE (Ages 14–16): Lesson avg <= 20.5 w/sent (target 16–20), hard sentence cap <= 30w, >= 2 <p> tags/block
 *  - Zero US -ize/-ized/-izing/-ization / -or / -er spellings (outside quoted primary extracts & US proper-noun titles)
 *  - Zero banned decorative adult Tier-2 bloat words across ALL surfaces
 *  - Zero KS2/KS3 academic historian shorthand across narrative, Spotlight, do_now, quiz, spine,
 *    vocab/cloze/glossary, non-verbatim source fields, dossiers, tasks, visual_story_sheet,
 *    mindmaps, timelines, and non-extract literary_companions
 *  - Zero \bmarian\b shorthand across ALL cohorts (including GCSE eee) on non-narrative surfaces
 *  - Paragraph Bold-Span Cap: <= 4 bold spans per paragraph (aim 1–3 key terms)
 *  - Clause-Bolding Ban: <= 5 words per bold span (proper-noun titles/acts exempted)
 *
 * Usage:
 *   node scripts/audit_readability.cjs                          # Summary table across all units
 *   node scripts/audit_readability.cjs <unit_id>                # Detailed stage & surface report
 *   node scripts/audit_readability.cjs <unit_id> --strict       # Exit 1 on any readability violation
 *   node scripts/audit_readability.cjs --strict                 # Whole-app strict gate (34/34 units)
 */

const fs = require('fs');
const path = require('path');

const DATA_DIR = path.resolve(__dirname, '..', 'data');
const STAGE_ANSWERS_DIR = path.resolve(__dirname, '..', 'public', 'data', 'stage_answers');
const MAX_SPOTLIGHT_HINT_WORDS = 7;
const MAX_PLAIN_SPOTLIGHT_HINT_WORDS = 4;
const MAX_PLAIN_SPOTLIGHT_BULLET_WORDS = 20;
const MAX_PLAIN_SPOTLIGHT_WATCHOUT_WORDS = 25;

const SPOTLIGHT_HTML_OR_MD_RE = /<\/?[a-z][^>]*>|\*\*[^*]+\*\*/i;
const SPOTLIGHT_RUBRIC_META_RE =
  /\b(AO[1-4]|Level\s*[1-4](?:–|-)[1-4]|Q[1-6]\b|top-level marks|mark scheme|Link facts directly to the question|Tie specific evidence squarely|Anchor (?:specific|exact) names|use causal connective|Connects back to|Leads to Stage|Key evidence from paragraph|paragraph \[\d+\.\d+\]|without Q1 provenance)\b/i;
const SPOTLIGHT_GENERIC_STEM_RE =
  /^(?:Driven by _{3,}|By deploying _{3,}|Consequently, _{3,}|Pressured by _{3,}|Rooted in _{3,}|Faced with serious challenges|Enforcing _{3,} across|As a result of _{3,}|Drawing on wider conditions|As a consequence of _{3,}|Connecting this to wider developments|A central feature of|A defining feature of|This proved decisive for|While (?:urban elites|elite groups|authorities|rulers) enjoyed|Although _{3,} (?:remained|banned)|Ultimately, _{3,} mattered most|For ordinary families|In a society shaped by)/i;
const SPOTLIGHT_TITLE_EXEMPT_RE =
  /\b(?:Acts?\s+of\s+Supremacy|Oath\s+of\s+Supremacy|Truman\s+Doctrine|Doctrine\s+of\s+Lapse|Brezhnev\s+Doctrine|Monroe\s+Doctrine|Two-Power\s+Standard|Pals\s+Battalions|Hindenburg\s+Line|White\s+Australia\s+Policy|Native\s+Title)\b/gi;
const SPOTLIGHT_PLAIN_ENGLISH_RE =
  /\b(deploy(?:ed|ing|ment)?|utilis(?:e|ed|ing|ation)|implement(?:ed|ing|ation)?|consolidat(?:e|ed|ing|ion)|culminat(?:e|ed|ing|ion)|precipitat(?:e|ed|ing)|exacerbat(?:e|ed|ing)|catalys(?:e|ed|ing)|facilitat(?:e|ed|ing)|ameliorat(?:e|ed|ing)|perpetuat(?:e|ed|ing)|legitimis(?:e|ed|ing)|marginali[sz](?:e|ed|ing)|disenfranchis(?:e|ed|ing)|neutralis(?:e|ed|ing)|eradicat(?:e|ed|ing)|curtail(?:ed|ing)?|bolster(?:ed|ing)?|galvanis(?:e|ed|ing)|spearhead(?:ed|ing)?|orchestrat(?:e|ed|ing)|compel(?:led|ling)?|demonstrat(?:e|ed|es|ing)|prioritis(?:e|ed|ing)|expropriat(?:e|ed|ing)|annihilat(?:e|ed|ing)|liquidat(?:e|ed|ing)|subjugat(?:e|ed|ing)|coerc(?:e|ed|ing|ion)|quell(?:ed|ing)?|thwart(?:ed|ing)?|acquiesc(?:e|ed|ing)|placat(?:e|ed|ing)|circumvent(?:ed|ing)?|subvert(?:ed|ing)?|instigat(?:e|ed|ing)|proliferat(?:e|ed|ing)|intensif(?:y|ied|ies)|diminish(?:ed|ing)?|outmatch(?:ed|ing)?|systematically|simultaneously|subsequently|consequently|predominantly|fundamentally|markedly|inexorably|relentlessly|unanimously|ostensibly|unilaterally|disproportionately|nominally|estranged|unwieldy|laden|hitherto|thereby|whereby|wherein|thereafter|amidst|whilst|forthwith|beset|bereft|unprecedented|insurmountable|impregnable|untenable|debilitating|gruelling|cataclysmic|draconian|fervour|ardent|staunch|tumultuous|stringent|arduous|exhilarating|dazzling|drudgery|destitute|impoverished|entrenched|unfettered|irreversible|pedigree|catatonic|malfunctions?|illiterate|precarious|fractious|volatile|traverses|howitzers?|flash-spotting|sound-ranging|breech-loading|salvos?|fusillade|enfilade|casemates?|redoubts?|parapets?|salients?|emplacements?|ordnance|fungal|putrefaction|obliteration|catapulted|pastoralists?|collaborator|enshrined|acquitted|predated|tenements|undersized|righteous|personnel|non-combat|mobilised|supremacy|hegemony|autonomy|autonomous|bureaucratic|archaic|polygamous|stratification|demographics|historiography|historiographical|pragmatism|jingoism)\b/gi;
const SPOTLIGHT_ABSTRACT_BADGE_RE =
  /\b(DOCTRINE|SUPREMACY|MECHANISM|SIGNIFICANCE|PRAGMATISM|POLYGAMOUS|EPIROTE|DILEMMA|ENFORCEMENT|CONTINUITY|SOVEREIGNTY|HEGEMONY|LEGITIMACY|SUBVERSION|EXPROPRIATION|PROLIFERATION|BUREAUCRACY|INTERVENTION|RETRIBUTION|CAPITULATION|ANNEXATION|INSURRECTION|STRATIFICATION|RADICALISATION|POLARISATION|MOBILISATION|AUTONOMY|IDEOLOGICAL)\b/g;

const THRESHOLDS = {
  KS1_Y1: {
    label: 'KS1 Year 1 (Ages 5–6)',
    maxAvgWps: 10.5,
    hardMaxSent: 13,
    minParas: 1,
    maxFkAge: 8.2,
    maxProseFk: 7.8,
    maxComplexPct: 8.5,
    maxBlockWords: 55,
  },
  KS1_Y2: {
    label: 'KS1 Year 2 (Ages 6–7)',
    maxAvgWps: 12.0,
    hardMaxSent: 15,
    minParas: 1,
    maxFkAge: 9.2,
    maxProseFk: 8.8,
    maxComplexPct: 10.0,
    maxBlockWords: 75,
  },
  KS2_LOWER: {
    label: 'KS2 Lower (Years 3–4, Ages 7–9)',
    maxAvgWps: 15.5,
    hardMaxSent: 22,
    minParas: 1,
    maxFkAge: 12.0,
    maxProseFk: 11.5,
    maxComplexPct: 10.5,
    maxBlockWords: 85,
  },
  KS2_UPPER: {
    label: 'KS2 Upper (Years 4–6, Ages 8–11)',
    maxAvgWps: 15.5,
    hardMaxSent: 22,
    minParas: 1,
    maxFkAge: 13.2,
    maxProseFk: 12.6,
    maxComplexPct: 13.5,
    maxBlockWords: 92,
  },
  KS3: {
    label: 'KS3 (Ages 11–14)',
    maxAvgWps: 18.5,
    hardMaxSent: 25,
    minParas: 2,
    maxFkAge: 14.0,
    maxProseFk: 13.5,
    maxComplexPct: 13.0,
    maxBlockWords: 105,
    maxOpeningBlockWords: 115,
    maxFinalBlockWords: 120,
  },
  GCSE: {
    label: 'GCSE (Ages 14–16)',
    maxAvgWps: 20.5,
    hardMaxSent: 30,
    minParas: 2,
    maxFkAge: 17.5,
    maxProseFk: 16.8,
    maxComplexPct: 15.0,
    maxBlockWords: 115,
    maxOpeningBlockWords: 125,
    maxFinalBlockWords: 125,
  },
};

// Off-spec clinical, medical-school, Latin binomial, and hyper-technical jargon pupils never write in exams
const OFFSPEC_JARGON_RE =
  /\b(Clostridium\s+(?:perfringens|tetani|welchii)|Bartonella\s+quintana|Vibrio\s+cholerae|Mycobacterium\s+tuberculosis|Treponema\s+pallidum|Pyrexia\s+of\s+Unknown\s+Origin|hypovolaemic|arterial\s+haemorrhage|femoral|brachial|autoclaves?|manganese\s+steel|anaerobic\s+microbes?|bacilli|vasoconstriction|decontamination|concussive|compound\s+fractures?|penetrating\s+head\s+trauma|chemical\s+neutralisers?|Erf[üu]llungspolitik|Gleichschaltung\s+apparatus|Weltpolitik\s+hegemony)\b/gi;

const GCSE_IDS = new Set([
  'american_west',
  'british_america',
  'spain_new_world',
  'anglo_saxon_norman',
  'cme_new',
  'crime_punishment',
  'eee',
  'edexcel_medicine',
  'henry_viii_ministers',
  'richard_and_john',
  'migrants_britain',
  'warfare_british_society',
  'gcse_cold_war',
  'usa',
  'weimar_nazi_germany',
  'russia_soviet_union',
  'maos_china',
]);

const BANNED_TIER2_RE =
  /\b(outsourcing|syndicates?|bullion|broadcloth|enclaves?|bastions?|pamphleteers?|clamour|hegemony|hegemonic|machinations?|recalcitrant|ostensibly|burgeoning|paramount|commodification|subaltern|fiscal|austerity|titulary|supine|collateral|corv[eé]e|grandees?|naophorous|remission)\b/gi;

// Pure decorative bloat that is NEVER an acceptable taught headword even in KS3/GCSE vocab/glossary
const STRICT_DECORATIVE_BLOAT_RE =
  /\b(outsourcing|syndicates?|bullion|broadcloth|enclaves?|bastions?|pamphleteers?|clamour|machinations?|recalcitrant|ostensibly|burgeoning|paramount|titulary|supine|collateral|grandees?|naophorous|remission)\b/gi;

// Academic historian shorthand & Latinate bloat banned on KS2 & KS3 (keep GCSE safe for board spec terms)
const KS2_KS3_SHORTHAND_RE =
  /\b(marian|henrician|jacobean|wilhelmine|antebellum|ecclesiastical|agrarian|insurrections?|subjugation|subjugated|coerced|coercion|punitive|clandestine|apparatus|metropolitan|historiography|historiographical|autarky|autarkic|disenfranchised|extraterritorial|exacerbated?|exacerbating|precipitated?|catalysed|ameliorated?|ubiquitous|inextricably|perpetuated?|ramifications?|dichotomy|juxtaposition|acquiesced?|untenable|placated?|scriptural)\b/gi;

const MONARCH_SHORTHAND_RE = /\b(marian|henrician|jacobean|wilhelmine|antebellum)\b/gi;

// Natural-English guard against aggressive syllable-shedding swaps
const CLIPPED_ENGLISH_ALL_RE =
  /\b(swim\s+pools?|film\s+halls?|dark\s+dawn|young\s+lungs|meal\s+tables?|gun\s+guard|coin\s+shifts?|rising\s+numbers|faith\s+critics|halt\s+the\s+raid|tiny\s+coastal\s+ring|calm\s+church|scant|(?:German|British|Soviet|US|American|steel|car|war|new|big|old|armaments|munition)\s+plants|(?:yearly|annual|war)\s+bills)\b/gi;
const CLIPPED_ENGLISH_KS2_RE = /\b(folk|kin|lads|kids|chaps|bards)\b/gi;

// Additional shorthand banned in KS2/KS3 Spotlight stage_answers without blocking pre-existing narrative prose
const SPOTLIGHT_KS2_KS3_SHORTHAND_RE = /\b(precedents?)\b/gi;

const MARIAN_RE = /\bmarian\b/gi;

const SHORTHAND_HINTS = {
  marian: "Queen Mary I's",
  henrician: "Henry VIII's",
  jacobean: "King James I's",
  wilhelmine: "Kaiser Wilhelm II's",
  antebellum: 'pre-war',
  ecclesiastical: 'church',
  agrarian: 'farming',
  insurrection: 'uprising',
  insurrections: 'uprisings',
  subjugation: 'conquest / control',
  subjugated: 'conquered',
  coerced: 'forced',
  coercion: 'force',
  punitive: 'harsh / punishing',
  clandestine: 'secret',
  apparatus: 'system',
  metropolitan: 'London / British',
  historiography: "historians' debates",
  historiographical: "historians'",
  autarky: 'self-sufficiency',
  autarkic: 'self-sufficient',
  disenfranchised: 'denied the vote',
  exacerbated: 'worsened',
  exacerbate: 'worsen',
  exacerbating: 'worsening',
  precipitated: 'triggered',
  precipitate: 'trigger',
  catalysed: 'sparked',
  ameliorated: 'improved',
  ameliorate: 'improve',
  ubiquitous: 'everywhere',
  inextricably: 'closely',
  perpetuated: 'kept going',
  perpetuate: 'keep going',
  ramifications: 'consequences',
  ramification: 'consequence',
  acquiesced: 'gave in',
  acquiesce: 'give in',
  untenable: 'impossible to hold',
  placated: 'calmed',
  placate: 'calm',
  scriptural: 'Bible / biblical',
  precedent: 'earlier example',
  precedents: 'earlier examples',
};

// Historical institutions, archives, transport lines & proper-noun events exempt from BANNED_TIER2_RE / KS2_KS3_SHORTHAND_RE
const PROPER_NOUN_JARGON_EXEMPT_RE =
  /\b(?:Metropolitan Police(?:\s+Force|\s+Service|\s+Act)?|Metropolitan Museum(?:\s+of\s+Art)?|Metropolitan Board(?:\s+of\s+Works)?|(?:London\s+)?Metropolitan Archives|Metropolitan Line|Metropolitan Railway|Metropolitan Water(?:\s+Board|\s+Act)?|Metropolitan Cathedral|Papal Bull|(?:1897\s+|Benin\s+)?Punitive Expedition)\b/g;

// Official exam-spec phrases & historical US proper-noun titles exempt from US_SPELLING_RE
const US_PROPER_NOUN_EXEMPT_RE =
  /\b(?:(?:Indian\s+)?Reorganization(?:\s+Act)?|Strategic Hamlet Program|Phoenix Program|Ten-Point Program|Free Breakfast(?:\s+for\s+Children)?\s+Program|Apollo Program|Mercury Program|Gemini Program|Vanguard Program|Space Program|Model Cities Program|Great Society Program|Bracero Program|Food Stamp Program|NAACP Legal Defense(?:\s+and\s+Educational)?\s+Fund|Black Panther Party for Self-Defense|Deacons for Defense(?:\s+and\s+Justice)?|(?:US\s+|U\.S\.\s+|United States\s+)?Department of Defense|Secretary of Defense|National Defense(?:\s+Education\s+Act)?|Civil Defense|Organization of Afro-American Unity|World Health Organization|North Atlantic Treaty Organization|Palestine Liberation Organization|Organization of American States|Vietnam Veterans Against the War|Pearl Harbor|Boston Harbor|New York Harbor|Labor Management Relations Act|Department of Labor|American Federation of Labor|Medals? of Honor|Legion of Honor|[Pp]eace with [Hh]onor|(?:[A-Z][A-Za-z0-9.'’-]*\s+){1,5}Center|Centers? for Disease Control)\b/g;

// US spellings (excluding valid UK words like size, prize, seize, capsize, assize, Bitesize)
const US_SPELLING_RE =
  /\b(unauthori|authori|sensationali|mobili|demobili|industriali|stabili|destabili|centrali|decentrali|standardi|minimi|maximi|coloni|decoloni|militari|demilitari|remilitari|brutali|terrori|polari|marginali|subsidi|nationali|categori|scrutini|weaponi|organi|reorgani|disorgani|recogni|reali|ideali|legali|formali|moderni|urbani|radicali|galvani|systemati|symboli|immortali|personali|hospitali|generali|speciali|visuali|vocali|locali|globali|privati|publici|charateri|characteri|revolutioni|saniti|sympathi|dramati|legitimi|criminali|penali|monopoli|demorali|dehumani|prioriti|fertil|crystalli|synchroni|pressuri|agoni|pulveri|populari|civili|synthesi|energi|mechani|sterili|canoni|ghettoi|incentivi|finali|utili|neutrali|jeopardi|capitali|federali|revitali|lioni|commerciali|contextuali|catholici|demoni|epitomi|collectivi|memor|apologi|critic|emphasi|summar|theor|paraly|cataly|analy)(?:ze|zed|zes|zing|zation|zations)\b|\b(armory|armor|armored|rumor|rumors|labor|labors|labored|laboring|neighbor|neighbors|neighboring|harbor|harbors|harbored|harboring|defense|defenses|defenseless|defenselessness|offense|offenses|program|programs|honors?|honored|honoring|honorable|favors?|favored|favoring|favorable|unfavorable|behaviors?|endeavors?|centers?|centered|centering|grueling|practicing|practiced|labeled|labeling|modeled|modeling|fueled|fueling|traveled|traveling|travelers?|maneuvers?|maneuvered|maneuvering|skeptic|skeptical|skepticism|fulfill|fulfillment|somber|meager|caliber|fibers?|liters?|kilometers?|plowing)\b/gi;

const ABBREV_PROTECT_RE =
  /\b(c|ca|St|Dr|Mr|Mrs|Ms|No|Nos|vs|v|etc|e\.g|i\.e|p|pp|Lt|Gen|Col|Maj|Capt|Sgt|Rev|Prof|Jr|Sr|ft|in|oz|lb|lbs|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sept|Sep|Oct|Nov|Dec)\./gi;

const MAX_BOLD_PER_PARA = 4;
const MAX_BOLD_WORDS = 5;
const MAX_PROPER_NOUN_BOLD_WORDS = 10;
const BOLD_SPAN_RE = /\*\*([\s\S]+?)\*\*|<(?:strong|b)\b[^>]*>([\s\S]+?)<\/(?:strong|b)>/gi;
const BOLD_STOPWORDS = new Set([
  'of',
  'the',
  'and',
  'in',
  'on',
  'for',
  'to',
  'a',
  'an',
  'at',
  'by',
  'with',
  'from',
  'vs',
  'v',
  'or',
]);

function extractBoldSpans(fragment) {
  const cleaned = String(fragment || '').replace(/<span\s+class=["']para-ref["']>[\s\S]*?<\/span>/gi, ' ');
  const spans = [];
  let m;
  BOLD_SPAN_RE.lastIndex = 0;
  while ((m = BOLD_SPAN_RE.exec(cleaned)) !== null) {
    const inner = m[1] !== undefined ? m[1] : m[2];
    const text = stripHtml(inner).replace(/^\*+|\*+$/g, '').trim();
    if (text) spans.push(text);
  }
  return spans;
}

function isExemptProperNounBold(spanText, words) {
  if (words.length > MAX_PROPER_NOUN_BOLD_WORDS) return false;
  if (/[;:]/.test(spanText)) return false;
  const nonStop = words.filter((w) => !BOLD_STOPWORDS.has(w.toLowerCase().replace(/\.$/, '')));
  if (nonStop.length === 0) return false;
  if (!/^[A-Z0-9£$]/.test(nonStop[0])) return false;
  const capCount = nonStop.filter((w) => /^[A-Z0-9£$]/.test(w)).length;
  return capCount / nonStop.length >= 0.6;
}

const KS2_LOWER_IDS = new Set([
  'ks2_stone_to_iron_age',
  'ks2_ancient_egypt',
  'ks2_romans',
]);

function isKs2Cohort(cohort) {
  return cohort === 'KS2_LOWER' || cohort === 'KS2_UPPER';
}

function getCohort(unitId) {
  if (unitId.startsWith('ks1_')) {
    return unitId === 'ks1_toys_homes_seaside' || unitId === 'ks1_castles_and_monarchs' || unitId === 'ks1_local_history_doorstep'
      ? 'KS1_Y1'
      : 'KS1_Y2';
  }
  if (unitId.startsWith('ks2_')) return KS2_LOWER_IDS.has(unitId) ? 'KS2_LOWER' : 'KS2_UPPER';
  if (unitId.startsWith('ocr_') || unitId.startsWith('aqa_') || unitId.startsWith('cie_') || unitId.startsWith('igcse_edexcel_') || GCSE_IDS.has(unitId)) return 'GCSE';
  return 'KS3';
}

function stripHtml(html) {
  return String(html || '')
    .replace(/<span\s+class=["']para-ref["']>[\s\S]*?<\/span>/gi, ' ')
    .replace(/\[\s*\d+\.\d+\s*\]/g, ' ')
    .replace(/\s*\[(?=[A-Za-z' -]*[A-Z]{2,})[A-Za-z' -]+\]/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, 'and')
    .replace(/&mdash;|—/g, ' — ')
    .replace(/&ndash;|–/g, '–')
    .replace(/&ldquo;|&rdquo;/g, '"')
    .replace(/&lsquo;|&rsquo;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function splitSentences(text) {
  const protectedTxt = text
    .replace(ABBREV_PROTECT_RE, '$1∯')
    .replace(/\b([A-Z])\./g, '$1∯');
  return protectedTxt
    .split(/(?<=[.!?]["'”’)]?)\s+/)
    .map((s) => s.replace(/∯/g, '.').trim())
    .filter((s) => s.replace(/[^a-zA-Z0-9]/g, '').length > 1);
}

function countWords(s) {
  return s
    .replace(/—/g, ' ')
    .split(/\s+/)
    .map((w) => w.replace(/^[^a-zA-Z0-9£$]+|[^a-zA-Z0-9%]+$/g, ''))
    .filter(Boolean);
}

function countSyllables(word) {
  const w = word.toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return 0;
  if (w.length <= 3) return 1;
  const cleaned = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
  const m = cleaned.match(/[aeiouy]{1,2}/g);
  return Math.max(1, m ? m.length : 1);
}

function stripQuotedSpeech(text) {
  return String(text || '')
    .replace(/["“][^"”]{1,350}["”]/g, ' ')
    .replace(/(?:^|[\s(])['‘]([^'’]{8,350})['’](?=[,.;:!?)\s]|$)/g, ' ');
}

function formatShorthandList(matches) {
  return [...new Set(matches)].map((w) => {
    const hint = SHORTHAND_HINTS[w.toLowerCase()];
    return hint ? `${w} (use "${hint}")` : w;
  });
}

function checkLexicalAndSpelling(rawVal, cohort, prefix, violations, opts = {}) {
  if (typeof rawVal !== 'string' || !rawVal.trim()) return;

  let baseStr = rawVal;
  if (opts.allowedClozeTerms && opts.allowedClozeTerms.size > 0) {
    baseStr = baseStr.replace(/\[([^\]]+)\]/g, (full, inner) => {
      const termClean = String(inner || '').trim();
      const termLower = termClean.toLowerCase();
      if (!opts.allowedClozeTerms.has(termLower)) return full;
      const exemptCleaned = termClean.replace(PROPER_NOUN_JARGON_EXEMPT_RE, ' ');
      if (STRICT_DECORATIVE_BLOAT_RE.test(exemptCleaned)) {
        STRICT_DECORATIVE_BLOAT_RE.lastIndex = 0;
        return full;
      }
      if (MONARCH_SHORTHAND_RE.test(exemptCleaned)) {
        MONARCH_SHORTHAND_RE.lastIndex = 0;
        return full;
      }
      const usCleaned = termClean.replace(US_PROPER_NOUN_EXEMPT_RE, ' ');
      if (US_SPELLING_RE.test(usCleaned)) {
        US_SPELLING_RE.lastIndex = 0;
        return full;
      }
      return ' ';
    });
  }

  const txt = stripHtml(baseStr);
  if (!txt) return;

  const unquoted = stripQuotedSpeech(txt)
    .replace(/\*+/g, '')
    .replace(/–/g, '-');

  const jargonTarget = unquoted.replace(PROPER_NOUN_JARGON_EXEMPT_RE, ' ');

  if (opts.isTaughtHeadword && !isKs2Cohort(cohort)) {
    const strictMatches = jargonTarget.match(STRICT_DECORATIVE_BLOAT_RE) || [];
    if (strictMatches.length) {
      violations.push(`${prefix} Banned adult Tier-2 jargon [${[...new Set(strictMatches)].join(', ')}]`);
    }
    if (cohort === 'KS3') {
      const monarchMatches = jargonTarget.match(MONARCH_SHORTHAND_RE) || [];
      if (monarchMatches.length) {
        violations.push(
          `${prefix} Academic shorthand/jargon for ${cohort} [${formatShorthandList(monarchMatches).join(', ')}]`
        );
      }
    } else if (opts.banMarian) {
      const marianMatches = jargonTarget.match(MARIAN_RE) || [];
      if (marianMatches.length) {
        violations.push(`${prefix} Academic shorthand [${formatShorthandList(marianMatches).join(', ')}]`);
      }
    }
  } else {
    const tier2Matches = jargonTarget.match(BANNED_TIER2_RE) || [];
    if (tier2Matches.length) {
      violations.push(`${prefix} Banned adult Tier-2 jargon [${[...new Set(tier2Matches)].join(', ')}]`);
    }

    if (isKs2Cohort(cohort) || cohort === 'KS3') {
      const shortMatches = [
        ...(jargonTarget.match(KS2_KS3_SHORTHAND_RE) || []),
        ...(opts.includeSpotlightPrecedent ? jargonTarget.match(SPOTLIGHT_KS2_KS3_SHORTHAND_RE) || [] : []),
      ];
      if (shortMatches.length) {
        violations.push(
          `${prefix} Academic shorthand/jargon for ${cohort} [${formatShorthandList(shortMatches).join(', ')}]`
        );
      }
    } else if (opts.banMarian) {
      const marianMatches = jargonTarget.match(MARIAN_RE) || [];
      if (marianMatches.length) {
        violations.push(`${prefix} Academic shorthand [${formatShorthandList(marianMatches).join(', ')}]`);
      }
    }
  }

  const usTarget = unquoted.replace(US_PROPER_NOUN_EXEMPT_RE, ' ');
  const usMatches = usTarget.match(US_SPELLING_RE) || [];
  if (usMatches.length) {
    violations.push(`${prefix} US spelling [${[...new Set(usMatches)].join(', ')}]`);
  }
}

function auditSpotlightStageAnswers(unitId, cohort, rules, violations, auditOpts = {}) {
  const spotlightPath = path.join(STAGE_ANSWERS_DIR, `${unitId}.json`);
  if (!fs.existsSync(spotlightPath)) return;

  let spotlightData;
  try {
    spotlightData = JSON.parse(fs.readFileSync(spotlightPath, 'utf8'));
  } catch (err) {
    violations.push(`[Spotlight ${unitId}] Failed to parse stage_answers JSON: ${err.message}`);
    return;
  }

  const spotlightLessons =
    spotlightData && spotlightData.lessons && typeof spotlightData.lessons === 'object'
      ? spotlightData.lessons
      : {};
  const plainStrict = Boolean(spotlightData.plain_english_verified || auditOpts.spotlightStrict);

  function checkSpotlightText(rawVal, lKey, stageNum, fieldLabel, opts = {}) {
    if (typeof rawVal !== 'string' || !rawVal.trim()) return;
    const txt = stripHtml(rawVal);
    const prefix = `[Spotlight ${lKey} S${stageNum} ${fieldLabel}]`;

    checkLexicalAndSpelling(rawVal, cohort, prefix, violations, {
      banMarian: true,
      includeSpotlightPrecedent: true,
    });

    if (plainStrict) {
      if (SPOTLIGHT_HTML_OR_MD_RE.test(rawVal)) {
        violations.push(`${prefix} Contains raw HTML or markdown tags: "${rawVal.slice(0, 90)}"`);
      }
      if (SPOTLIGHT_RUBRIC_META_RE.test(rawVal)) {
        violations.push(`${prefix} Contains examiner/rubric meta-boilerplate: "${txt.slice(0, 90)}"`);
      }
      if (opts.isHint && /^Key point \d+$/i.test(txt)) {
        violations.push(`${prefix} Placeholder hint "${txt}" must be replaced with plain cue words`);
      }
      if (opts.isStem && SPOTLIGHT_GENERIC_STEM_RE.test(txt)) {
        violations.push(`${prefix} Generic auto-template stem: "${txt.slice(0, 90)}"`);
      }
      if (opts.isBadge) {
        const badgeHits = txt.match(SPOTLIGHT_ABSTRACT_BADGE_RE) || [];
        if (badgeHits.length) {
          violations.push(`${prefix} Abstract badge term [${[...new Set(badgeHits)].join(', ')}] in "${txt}"`);
        }
      } else {
        const cleanedPlain = txt
          .replace(PROPER_NOUN_JARGON_EXEMPT_RE, ' ')
          .replace(SPOTLIGHT_TITLE_EXEMPT_RE, ' ');
        const plainHits = cleanedPlain.match(SPOTLIGHT_PLAIN_ENGLISH_RE) || [];
        if (plainHits.length) {
          violations.push(`${prefix} Non-plain-English jargon [${[...new Set(plainHits)].join(', ')}]: "${txt.slice(0, 100)}"`);
        }
      }
      if (opts.isBullet) {
        const bw = countWords(txt.replace(/→/g, ' ')).length;
        if (bw > MAX_PLAIN_SPOTLIGHT_BULLET_WORDS) {
          violations.push(`${prefix} Bullet is ${bw}w (cap <= ${MAX_PLAIN_SPOTLIGHT_BULLET_WORDS}w): "${txt.slice(0, 100)}"`);
        }
      }
      if (opts.isWatchOut) {
        const ww = countWords(txt).length;
        if (ww > MAX_PLAIN_SPOTLIGHT_WATCHOUT_WORDS) {
          violations.push(`${prefix} watch_out is ${ww}w (cap <= ${MAX_PLAIN_SPOTLIGHT_WATCHOUT_WORDS}w): "${txt.slice(0, 100)}"`);
        }
      }
    }

    // b) Hint simplicity (<= 4 words on plain-English verified units; <= 7 words legacy)
    if (opts.isHint) {
      const hintCap = plainStrict ? MAX_PLAIN_SPOTLIGHT_HINT_WORDS : MAX_SPOTLIGHT_HINT_WORDS;
      const hw = countWords(txt).length;
      if (hw > hintCap) {
        violations.push(`${prefix} Spotlight ${lKey} S${stageNum} hint >${hintCap}w (${hw}w): "${txt}"`);
      }
    }

    // c) Key-stage sentence/clause length cap (treating → as a clause break)
    if (opts.checkLength) {
      const arrowParts = txt.split(/\s*→\s*/);
      for (const part of arrowParts) {
        const sents = splitSentences(part);
        for (const sent of sents) {
          const n = countWords(sent).length;
          if (n > rules.hardMaxSent) {
            violations.push(
              `${prefix} Sentence/clause is ${n}w (cap <= ${rules.hardMaxSent}w): "${sent.slice(0, 110)}${sent.length > 110 ? '...' : ''}"`
            );
          }
        }
      }
    }

    // d) Zero () parentheses
    if (opts.noParens && /[()]/.test(rawVal)) {
      violations.push(`${prefix} Contains parentheses (): "${txt.slice(0, 110)}${txt.length > 110 ? '...' : ''}"`);
    }
  }

  for (const [lKey, stages] of Object.entries(spotlightLessons)) {
    if (!Array.isArray(stages)) continue;
    for (const st of stages) {
      if (!st || typeof st !== 'object') continue;
      const stageNum = st.stage != null ? st.stage : '?';

      if (Array.isArray(st.passage)) {
        st.passage.forEach((item, i) => {
          if (!item || typeof item !== 'object') return;
          checkSpotlightText(item.hint, lKey, stageNum, `passage[${i}].hint`, { isHint: true, noParens: true });
          checkSpotlightText(item.bullet, lKey, stageNum, `passage[${i}].bullet`, { isBullet: true, checkLength: true, noParens: true });
        });
      }

      if (Array.isArray(st.context)) {
        st.context.forEach((item, i) => {
          if (!item || typeof item !== 'object') return;
          checkSpotlightText(item.hint, lKey, stageNum, `context[${i}].hint`, { isHint: true, noParens: true });
          checkSpotlightText(item.bullet, lKey, stageNum, `context[${i}].bullet`, { isBullet: true, checkLength: true, noParens: true });
        });
      }

      if (Array.isArray(st.stems)) {
        st.stems.forEach((item, i) => {
          if (!item || typeof item !== 'object') return;
          checkSpotlightText(item.badge, lKey, stageNum, `stems[${i}].badge`, { isBadge: true });
          checkSpotlightText(item.stem, lKey, stageNum, `stems[${i}].stem`, { isStem: true, checkLength: true, noParens: true });
        });
      }

      if (typeof st.watch_out === 'string') {
        checkSpotlightText(st.watch_out, lKey, stageNum, 'watch_out', { isWatchOut: true, checkLength: true, noParens: true });
      }
    }
  }
}

function auditNonNarrativeSurfaces(unitId, data, cohort, violations) {
  const allLessons = Array.isArray(data.lessons) ? data.lessons : [];

  // Root-level key_individuals dossiers
  const checkDossierEntry = (ind, prefix) => {
    if (!ind || typeof ind !== 'object') return;
    const fields = [
      'role',
      'bio',
      'origins',
      'significance',
      'achievements',
      'key_distinction',
      'exam_distinction',
      'summary',
      'description',
    ];
    const seen = new Set();
    for (const f of fields) {
      const val = ind[f];
      if (typeof val === 'string' && val.trim() && !seen.has(val)) {
        seen.add(val);
        checkLexicalAndSpelling(val, cohort, prefix, violations, { banMarian: true });
      } else if (Array.isArray(val)) {
        val.forEach((entry) => {
          if (typeof entry === 'string' && entry.trim() && !seen.has(entry)) {
            seen.add(entry);
            checkLexicalAndSpelling(entry, cohort, prefix, violations, { banMarian: true });
          }
        });
      }
    }
  };

  if (Array.isArray(data.key_individuals)) {
    data.key_individuals.forEach((ind) => {
      const label = ind && ind.name ? `[dossier ${ind.name}]` : '[dossier]';
      checkDossierEntry(ind, label);
    });
  }

  allLessons.forEach((lesson, lIdx) => {
    if (!lesson || typeof lesson !== 'object') return;
    const L = lIdx + 1;

    // 1. Do Now
    const dnItems = Array.isArray(lesson.do_now)
      ? lesson.do_now
      : lesson.do_now && Array.isArray(lesson.do_now.items)
        ? lesson.do_now.items
        : lesson.do_now && Array.isArray(lesson.do_now.questions)
          ? lesson.do_now.questions
          : [];
    dnItems.forEach((item, qIdx) => {
      if (!item) return;
      const pfx = `[do_now L${L} Q${qIdx + 1}]`;
      if (typeof item === 'string') {
        checkLexicalAndSpelling(item, cohort, pfx, violations, { banMarian: true });
        return;
      }
      const seen = new Set();
      for (const k of ['question', 'q', 'prompt', 'answer', 'a', 'explanation']) {
        if (typeof item[k] === 'string' && item[k].trim() && !seen.has(item[k])) {
          seen.add(item[k]);
          checkLexicalAndSpelling(item[k], cohort, pfx, violations, { banMarian: true });
        }
      }
      if (Array.isArray(item.options)) {
        item.options.forEach((opt) => {
          if (typeof opt === 'string') checkLexicalAndSpelling(opt, cohort, pfx, violations, { banMarian: true });
        });
      }
    });

    // 2. Quiz & Quick Quiz
    for (const [quizProp, labelBase] of [
      ['quiz', 'quiz'],
      ['quick_quiz', 'quick_quiz'],
    ]) {
      if (!Array.isArray(lesson[quizProp])) continue;
      lesson[quizProp].forEach((qItem, qIdx) => {
        if (!qItem || typeof qItem !== 'object') return;
        const pfx = `[${labelBase} L${L} Q${qIdx + 1}]`;
        const seen = new Set();
        for (const k of ['question', 'q', 'answer', 'a', 'explanation']) {
          if (typeof qItem[k] === 'string' && qItem[k].trim() && !seen.has(qItem[k])) {
            seen.add(qItem[k]);
            checkLexicalAndSpelling(qItem[k], cohort, pfx, violations, { banMarian: true });
          }
        }
        if (Array.isArray(qItem.options)) {
          qItem.options.forEach((opt) => {
            if (typeof opt === 'string') checkLexicalAndSpelling(opt, cohort, pfx, violations, { banMarian: true });
          });
        }
      });
    }

    // 3. Causal Domino Spine & Workbook Stages
    const stageSeen = new Set();
    if (lesson.causal_domino_spine && typeof lesson.causal_domino_spine === 'object') {
      const sp = lesson.causal_domino_spine;
      for (const k of ['title', 'subtitle']) {
        if (typeof sp[k] === 'string' && sp[k].trim()) {
          stageSeen.add(sp[k]);
          checkLexicalAndSpelling(sp[k], cohort, `[spine L${L}]`, violations, { banMarian: true });
        }
      }
      if (Array.isArray(sp.stages)) {
        sp.stages.forEach((st, sIdx) => {
          if (!st || typeof st !== 'object') return;
          const pfx = `[spine L${L} S${sIdx + 1}]`;
          for (const k of [
            'title',
            'heading',
            'question',
            'summary',
            'desc',
            'description',
            'action',
            'mechanism',
            'outcome',
            'detail',
            'model_sentence',
            'bullet',
          ]) {
            if (typeof st[k] === 'string' && st[k].trim() && !stageSeen.has(`S${sIdx}:${st[k]}`)) {
              stageSeen.add(`S${sIdx}:${st[k]}`);
              checkLexicalAndSpelling(st[k], cohort, pfx, violations, { banMarian: true });
            }
          }
        });
      }
    }

    if (Array.isArray(lesson.workbook_stages)) {
      lesson.workbook_stages.forEach((st, sIdx) => {
        if (!st || typeof st !== 'object') return;
        const pfx = `[spine L${L} S${sIdx + 1}]`;
        for (const k of ['title', 'heading', 'question', 'questionHeading', 'summary', 'prompt', 'hint']) {
          if (typeof st[k] === 'string' && st[k].trim() && !stageSeen.has(`S${sIdx}:${st[k]}`)) {
            stageSeen.add(`S${sIdx}:${st[k]}`);
            checkLexicalAndSpelling(st[k], cohort, pfx, violations, { banMarian: true });
          }
        }
      });
    }

    // 4. Vocab & Summary Cloze
    const allowedClozeTerms = new Set();
    for (const vocProp of ['vocab', 'vocabulary', 'key_vocabulary']) {
      if (!Array.isArray(lesson[vocProp])) continue;
      lesson[vocProp].forEach((v) => {
        if (!v || typeof v !== 'object') return;
        const term = String(v.term || v.word || '').trim();
        const def = String(v.definition || v.def || '').trim();
        if (term) {
          allowedClozeTerms.add(term.toLowerCase());
          checkLexicalAndSpelling(term, cohort, `[vocab L${L} "${term}"]`, violations, {
            isTaughtHeadword: true,
            banMarian: true,
          });
        }
        if (def) {
          checkLexicalAndSpelling(def, cohort, `[vocab L${L}${term ? ` "${term}"` : ''}]`, violations, {
            banMarian: true,
          });
        }
      });
    }

    if (typeof lesson.vocab_cloze_text === 'string' && lesson.vocab_cloze_text.trim()) {
      checkLexicalAndSpelling(lesson.vocab_cloze_text, cohort, `[cloze L${L}]`, violations, {
        allowedClozeTerms,
        banMarian: true,
      });
    }

    // 5. Sources (STRICTLY non-verbatim fields ONLY: context, source_context, question, model_answer)
    const checkSourceItem = (src, pfx, srcSeen) => {
      if (!src || typeof src !== 'object') return;
      for (const k of ['context', 'source_context', 'question', 'model_answer']) {
        if (typeof src[k] === 'string' && src[k].trim() && !srcSeen.has(src[k])) {
          srcSeen.add(src[k]);
          checkLexicalAndSpelling(src[k], cohort, pfx, violations, { banMarian: true });
        }
      }
      if (src.teacher_notes && typeof src.teacher_notes === 'object') {
        for (const tk of ['source_context', 'hinge_question']) {
          if (typeof src.teacher_notes[tk] === 'string' && src.teacher_notes[tk].trim() && !srcSeen.has(src.teacher_notes[tk])) {
            srcSeen.add(src.teacher_notes[tk]);
            checkLexicalAndSpelling(src.teacher_notes[tk], cohort, pfx, violations, { banMarian: true });
          }
        }
      }
    };
    const lessonSrcSeen = new Set();
    if (Array.isArray(lesson.sources)) {
      lesson.sources.forEach((src, sIdx) => {
        const letter = (src && (src.letter || src.source_letter)) || String.fromCharCode(65 + sIdx);
        checkSourceItem(src, `[source L${L} ${letter}]`, lessonSrcSeen);
      });
    }
    if (Array.isArray(lesson.narrative_blocks)) {
      lesson.narrative_blocks.forEach((blk, bIdx) => {
        if (!blk || typeof blk !== 'object') return;
        const blkSrcs = Array.isArray(blk.sources)
          ? blk.sources
          : blk.source
            ? Array.isArray(blk.source)
              ? blk.source
              : [blk.source]
            : [];
        blkSrcs.forEach((bSrc, bsIdx) => {
          const letter = (bSrc && (bSrc.letter || bSrc.source_letter)) || `B${bIdx + 1}.${bsIdx + 1}`;
          checkSourceItem(bSrc, `[block_source L${L} ${letter}]`, lessonSrcSeen);
        });
      });
    }

    // 6. Per-lesson Key Individuals
    if (Array.isArray(lesson.key_individuals)) {
      lesson.key_individuals.forEach((ind) => {
        const label = ind && ind.name ? `[dossier L${L} ${ind.name}]` : `[dossier L${L}]`;
        checkDossierEntry(ind, label);
      });
    }
    if (lesson.key_individual && typeof lesson.key_individual === 'object') {
      const label = lesson.key_individual.name
        ? `[dossier L${L} ${lesson.key_individual.name}]`
        : `[dossier L${L}]`;
      checkDossierEntry(lesson.key_individual, label);
    }

    // 7. Tasks, Right-Page Task & Exam Practice (stems/prompts/questions/models)
    const checkTaskNode = (node, pfx, seenSet) => {
      if (!node) return;
      if (typeof node === 'string') {
        if (node.trim() && !seenSet.has(node)) {
          seenSet.add(node);
          checkLexicalAndSpelling(node, cohort, pfx, violations, { banMarian: true });
        }
        return;
      }
      if (Array.isArray(node)) {
        node.forEach((child) => checkTaskNode(child, pfx, seenSet));
        return;
      }
      if (typeof node === 'object') {
        const taskTextKeys = [
          'title',
          'prompt',
          'question',
          'instructions',
          'stem',
          'stems',
          'sentence_starters',
          'scaffold',
          'guidance',
          'model_answer',
          'model',
          'wagoll',
          'questions',
          'sub_questions',
          'parts',
        ];
        for (const k of taskTextKeys) {
          if (node[k] !== undefined) {
            checkTaskNode(node[k], pfx, seenSet);
          }
        }
      }
    };

    const taskSeen = new Set();
    if (lesson.tasks) checkTaskNode(lesson.tasks, `[task L${L}]`, taskSeen);
    if (lesson.right_page_task) checkTaskNode(lesson.right_page_task, `[task L${L}]`, taskSeen);
    if (lesson.exam_practice) checkTaskNode(lesson.exam_practice, `[exam_practice L${L}]`, taskSeen);

    // 8. Visual Story Sheet (JSON Single Source of Truth)
    if (lesson.visual_story_sheet && typeof lesson.visual_story_sheet === 'object') {
      const vss = lesson.visual_story_sheet;
      const pfx = `[visual_sheet L${L}]`;
      const vssSeen = new Set();
      for (const k of ['title', 'spokenTitle', 'topicLabel', 'ktBadge', 'takeaway', 'spokenTakeaway']) {
        if (typeof vss[k] === 'string' && vss[k].trim() && !vssSeen.has(vss[k])) {
          vssSeen.add(vss[k]);
          checkLexicalAndSpelling(vss[k], cohort, pfx, violations, { banMarian: true });
        }
      }
      if (Array.isArray(vss.bridges)) {
        vss.bridges.forEach((br) => {
          if (typeof br === 'string') checkLexicalAndSpelling(br, cohort, pfx, violations, { banMarian: true });
        });
      }
      if (Array.isArray(vss.cards)) {
        vss.cards.forEach((card, cIdx) => {
          if (!card || typeof card !== 'object') return;
          const cPfx = `[visual_sheet L${L} C${cIdx + 1}]`;
          for (const k of ['badge', 'heading', 'stat', 'html', 'spoken', 'connective']) {
            if (typeof card[k] === 'string' && card[k].trim()) {
              checkLexicalAndSpelling(card[k], cohort, cPfx, violations, { banMarian: true });
            }
          }
        });
      }
      if (Array.isArray(vss.vocab)) {
        vss.vocab.forEach((v) => {
          const term = Array.isArray(v) ? v[0] : v && (v.term || v.word);
          const def = Array.isArray(v) ? v[1] : v && (v.def || v.desc || v.definition);
          if (typeof term === 'string' && term.trim()) {
            checkLexicalAndSpelling(term, cohort, pfx, violations, {
              isTaughtHeadword: true,
              banMarian: true,
            });
          }
          if (typeof def === 'string' && def.trim()) {
            checkLexicalAndSpelling(def, cohort, pfx, violations, { banMarian: true });
          }
        });
      }
    }
  });

  // Root-level exam_practice (if any)
  if (data.exam_practice) {
    const rootTaskSeen = new Set();
    const walkRootExam = (node) => {
      if (!node) return;
      if (typeof node === 'string') {
        if (node.trim() && !rootTaskSeen.has(node)) {
          rootTaskSeen.add(node);
          checkLexicalAndSpelling(node, cohort, '[exam_practice]', violations, { banMarian: true });
        }
      } else if (Array.isArray(node)) {
        node.forEach(walkRootExam);
      } else if (typeof node === 'object') {
        for (const k of ['title', 'prompt', 'question', 'instructions', 'stem', 'stems', 'model_answer', 'model', 'wagoll', 'questions']) {
          if (node[k] !== undefined) walkRootExam(node[k]);
        }
      }
    };
    walkRootExam(data.exam_practice);
  }

  // 9. Sidecar: data/glossary/<unit>.json
  const glossaryPath = path.join(DATA_DIR, 'glossary', `${unitId}.json`);
  if (fs.existsSync(glossaryPath)) {
    try {
      const glRaw = JSON.parse(fs.readFileSync(glossaryPath, 'utf8'));
      const glItems = Array.isArray(glRaw) ? glRaw : glRaw.terms || glRaw.items || [];
      glItems.forEach((g) => {
        if (!g || typeof g !== 'object') return;
        const term = String(g.term || g.word || '').trim();
        const def = String(g.definition || g.def || '').trim();
        if (term) {
          checkLexicalAndSpelling(term, cohort, `[glossary "${term}"]`, violations, {
            isTaughtHeadword: true,
            banMarian: true,
          });
        }
        if (def) {
          checkLexicalAndSpelling(def, cohort, `[glossary${term ? ` "${term}"` : ''}]`, violations, {
            banMarian: true,
          });
        }
      });
    } catch (err) {
      violations.push(`[glossary] Failed to parse ${glossaryPath}: ${err.message}`);
    }
  }

  // 10. Sidecar: data/mindmaps/<unit>.json
  const mindmapPath = path.join(DATA_DIR, 'mindmaps', `${unitId}.json`);
  if (fs.existsSync(mindmapPath)) {
    try {
      const mm = JSON.parse(fs.readFileSync(mindmapPath, 'utf8'));
      if (typeof mm.courseTitle === 'string') {
        checkLexicalAndSpelling(mm.courseTitle, cohort, '[mindmap]', violations, { banMarian: true });
      }
      const walkMmNode = (node) => {
        if (!node || typeof node !== 'object') return;
        const nodeLabel = node.id ? `[mindmap ${node.id}]` : '[mindmap]';
        for (const k of ['label', 'subLabel', 'gloss', 'q2Chain', 'tag']) {
          if (typeof node[k] === 'string' && node[k].trim()) {
            checkLexicalAndSpelling(node[k], cohort, nodeLabel, violations, { banMarian: true });
          }
        }
        if (Array.isArray(node.children)) {
          node.children.forEach(walkMmNode);
        }
      };
      if (mm.root) walkMmNode(mm.root);
    } catch (err) {
      violations.push(`[mindmap] Failed to parse ${mindmapPath}: ${err.message}`);
    }
  }

  // 11. Sidecar: data/timelines/<unit>.json
  const timelinePath = path.join(DATA_DIR, 'timelines', `${unitId}.json`);
  if (fs.existsSync(timelinePath)) {
    try {
      const tl = JSON.parse(fs.readFileSync(timelinePath, 'utf8'));
      for (const k of ['courseTitle', 'eyebrow']) {
        if (typeof tl[k] === 'string' && tl[k].trim()) {
          checkLexicalAndSpelling(tl[k], cohort, '[timeline]', violations, { banMarian: true });
        }
      }
      if (Array.isArray(tl.eras)) {
        tl.eras.forEach((era) => {
          if (!era || typeof era !== 'object') return;
          for (const k of ['title', 'pillLabel', 'badge']) {
            if (typeof era[k] === 'string' && era[k].trim()) {
              checkLexicalAndSpelling(era[k], cohort, '[timeline era]', violations, { banMarian: true });
            }
          }
        });
      }
      if (Array.isArray(tl.milestones)) {
        tl.milestones.forEach((ms, mIdx) => {
          if (!ms || typeof ms !== 'object') return;
          const pfx = `[timeline M${ms.num || mIdx + 1}]`;
          for (const k of [
            'shortTitle',
            'title',
            'specTag',
            'enquiryQuestion',
            'catalyst',
            'turningPoint',
            'impact',
            'bridgeBadge',
            'bridgeToNext',
            'imageCaption',
            'mapCaption',
          ]) {
            if (typeof ms[k] === 'string' && ms[k].trim()) {
              checkLexicalAndSpelling(ms[k], cohort, pfx, violations, { banMarian: true });
            }
          }
          if (Array.isArray(ms.keyAgents)) {
            ms.keyAgents.forEach((ag) => {
              if (typeof ag === 'string') checkLexicalAndSpelling(ag, cohort, pfx, violations, { banMarian: true });
            });
          }
          if (Array.isArray(ms.keyTerms)) {
            ms.keyTerms.forEach((kt) => {
              if (!kt || typeof kt !== 'object') return;
              const term = String(kt.term || kt.word || '').trim();
              const def = String(kt.definition || kt.def || '').trim();
              if (term) {
                checkLexicalAndSpelling(term, cohort, pfx, violations, {
                  isTaughtHeadword: true,
                  banMarian: true,
                });
              }
              if (def) {
                checkLexicalAndSpelling(def, cohort, pfx, violations, { banMarian: true });
              }
            });
          }
        });
      }
    } catch (err) {
      violations.push(`[timeline] Failed to parse ${timelinePath}: ${err.message}`);
    }
  }

  // 12. Sidecar: data/literary_companions/<unit>.json
  // STRICTLY non-extract fields ONLY: sceneSetter, whatYouAreReading, vocabVault, parent_discussion
  // (NEVER verbatim historical/literary extract, content, or paragraphs!)
  const litPath = path.join(DATA_DIR, 'literary_companions', `${unitId}.json`);
  if (fs.existsSync(litPath)) {
    try {
      const litRaw = JSON.parse(fs.readFileSync(litPath, 'utf8'));
      const readings = Array.isArray(litRaw) ? litRaw : litRaw.readings || litRaw.items || [];
      readings.forEach((item, rIdx) => {
        if (!item || typeof item !== 'object') return;
        const pfx = `[literary L${(item.lesson_index != null ? item.lesson_index : rIdx) + 1}]`;
        for (const k of ['sceneSetter', 'whatYouAreReading']) {
          if (typeof item[k] === 'string' && item[k].trim()) {
            checkLexicalAndSpelling(item[k], cohort, pfx, violations, { banMarian: true });
          }
        }
        if (Array.isArray(item.vocabVault)) {
          item.vocabVault.forEach((vv) => {
            if (!vv || typeof vv !== 'object') return;
            const term = String(vv.term || vv.word || '').trim();
            const def = String(vv.def || vv.definition || '').trim();
            if (term) {
              checkLexicalAndSpelling(term, cohort, pfx, violations, {
                isTaughtHeadword: true,
                banMarian: true,
              });
            }
            if (def) {
              checkLexicalAndSpelling(def, cohort, pfx, violations, { banMarian: true });
            }
          });
        }
        if (Array.isArray(item.parent_discussion)) {
          item.parent_discussion.forEach((pd) => {
            if (typeof pd === 'string') {
              checkLexicalAndSpelling(pd, cohort, pfx, violations, { banMarian: true });
            } else if (pd && typeof pd === 'object') {
              for (const k of ['question', 'answer', 'prompt']) {
                if (typeof pd[k] === 'string' && pd[k].trim()) {
                  checkLexicalAndSpelling(pd[k], cohort, pfx, violations, { banMarian: true });
                }
              }
            }
          });
        } else if (item.parent_discussion && typeof item.parent_discussion === 'object') {
          for (const val of Object.values(item.parent_discussion)) {
            if (typeof val === 'string' && val.trim()) {
              checkLexicalAndSpelling(val, cohort, pfx, violations, { banMarian: true });
            }
          }
        }
      });
    } catch (err) {
      violations.push(`[literary] Failed to parse ${litPath}: ${err.message}`);
    }
  }

  // 13. Sidecar: data/spec_trees/<unit>.json
  const specTreePath = path.join(DATA_DIR, 'spec_trees', `${unitId}.json`);
  if (fs.existsSync(specTreePath)) {
    try {
      const stRaw = JSON.parse(fs.readFileSync(specTreePath, 'utf8'));
      const walkSpecTree = (node) => {
        if (!node) return;
        if (typeof node === 'string') {
          if (node.trim()) checkLexicalAndSpelling(node, cohort, '[spec_tree]', violations, { banMarian: true });
          return;
        }
        if (Array.isArray(node)) {
          node.forEach(walkSpecTree);
          return;
        }
        if (typeof node === 'object') {
          for (const [k, v] of Object.entries(node)) {
            if (['id', 'slug', 'unitId', 'icon', 'color', 'url', 'image'].includes(k)) continue;
            walkSpecTree(v);
          }
        }
      };
      walkSpecTree(stRaw);
    } catch (err) {
      violations.push(`[spec_tree] Failed to parse ${specTreePath}: ${err.message}`);
    }
  }

  // 14. Concept / Visual Organisers (`block.concept_widget` & `lesson.concept_organisers`)
  const ORGANISER_SKIP_KEYS = new Set([
    'type',
    'layout',
    'placement',
    'color',
    'bg_color',
    'icon',
    'theme',
    'accent',
    'prose_hash',
    'id',
    'portrait',
    'svg',
  ]);
  const walkOrganiser = (node, pfx, seenSet) => {
    if (!node) return;
    if (typeof node === 'string') {
      const clean = node.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      if (clean && !seenSet.has(clean)) {
        seenSet.add(clean);
        checkLexicalAndSpelling(clean, cohort, pfx, violations, { banMarian: true });
      }
      return;
    }
    if (Array.isArray(node)) {
      node.forEach((item) => walkOrganiser(item, pfx, seenSet));
      return;
    }
    if (typeof node === 'object') {
      for (const [k, v] of Object.entries(node)) {
        if (ORGANISER_SKIP_KEYS.has(k)) continue;
        walkOrganiser(v, pfx, seenSet);
      }
    }
  };
  allLessons.forEach((lesson, lIdx) => {
    const L = lIdx + 1;
    (lesson.narrative_blocks || []).forEach((blk, bIdx) => {
      if (blk && blk.concept_widget && typeof blk.concept_widget === 'object') {
        walkOrganiser(blk.concept_widget, `[organiser L${L}.S${bIdx + 1}]`, new Set());
      }
    });
    (lesson.concept_organisers || []).forEach((org, oIdx) => {
      if (org && typeof org === 'object') {
        walkOrganiser(org, `[organiser L${L}.BP${oIdx + 1}]`, new Set());
      }
    });
  });
}

function auditUnit(unitId, auditOpts = {}) {
  const filePath = path.join(DATA_DIR, `${unitId}.json`);
  if (!fs.existsSync(filePath)) {
    throw new Error(`Unit file not found: ${filePath}`);
  }
  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  const cohort = getCohort(unitId);
  const rules = THRESHOLDS[cohort];
  const lessons = (data.lessons || []).filter((l) => !/assessment|masterclass/i.test(l.title || ''));

  const violations = [];
  const oralWarnings = [];
  const languageWarnings = [];
  let unitWords = 0;
  let unitSents = 0;
  let unitSylls = 0;
  let unitProseSylls = 0;
  let unitComplexWords = 0;
  let unitMaxSent = 0;
  let unitBlocks = 0;
  let bloatedBlocks = 0;
  let offspecJargonHits = 0;
  const lessonSummaries = [];

  lessons.forEach((lesson, lIdx) => {
    let lWords = 0;
    let lSents = 0;
    let lSylls = 0;
    let lProseSylls = 0;
    let lComplex = 0;
    let lMax = 0;
    const blocks = Array.isArray(lesson.narrative_blocks) ? lesson.narrative_blocks : [];

    blocks.forEach((block, bIdx) => {
      const ref = `L${lIdx + 1}.${bIdx + 1}`;
      const raw = String(block.content || block.text || '');
      const pTagCount = (raw.match(/<p\b/gi) || []).length;
      const nlParaCount = raw.trim().split(/\n\s*\n/).filter(Boolean).length;
      const pCount = Math.max(pTagCount, nlParaCount);
      const isPlaceholder = Boolean(lesson.is_placeholder || block.is_placeholder || data.is_placeholder);
      if (!isPlaceholder && rules.minParas >= 2 && pCount < 2) {
        violations.push(`${ref}: Only ${pCount} paragraph(s) (expected >= ${rules.minParas} for ${cohort})`);
      }

      if (!isPlaceholder) {
        const rawParas = raw.split(/<\/p>\s*<p[^>]*>|\n\s*\n/).filter((p) => stripHtml(p).length > 0);
        rawParas.forEach((paraRaw, pIdx) => {
          const boldSpans = extractBoldSpans(paraRaw);
          if (boldSpans.length > MAX_BOLD_PER_PARA) {
            violations.push(
              `${ref} P${pIdx + 1}: Over-bolding (${boldSpans.length} bold spans in 1 paragraph; cap <= ${MAX_BOLD_PER_PARA}, aim 1–3 key terms)`
            );
          }
          boldSpans.forEach((spanText) => {
            const bWords = countWords(spanText);
            if (bWords.length > MAX_BOLD_WORDS && !isExemptProperNounBold(spanText, bWords)) {
              violations.push(
                `${ref}: Bolded prose clause >5w ("${spanText}" — bold 1–3 key terms only, never full clauses)`
              );
            }
          });
        });
      }

      const txt = stripHtml(raw);
      unitBlocks += 1;
      const blockWordsCount = countWords(txt).length;
      const isOpeningBlock = blocks.length > 0 && bIdx === 0;
      const isFinalBlock = blocks.length > 0 && bIdx === blocks.length - 1;
      const effectiveMaxBlockWords =
        isFinalBlock && rules.maxFinalBlockWords
          ? rules.maxFinalBlockWords
          : isOpeningBlock && rules.maxOpeningBlockWords
            ? rules.maxOpeningBlockWords
            : rules.maxBlockWords;
      if (!isPlaceholder && blockWordsCount > effectiveMaxBlockWords) {
        bloatedBlocks += 1;
        languageWarnings.push(
          `${ref}: Block is ${blockWordsCount}w (target <= ${effectiveMaxBlockWords}w for ${cohort} — trim padding)`
        );
      }
      const offspecMatches = txt.match(OFFSPEC_JARGON_RE) || [];
      if (offspecMatches.length > 0) {
        const uniqOffspec = [...new Set(offspecMatches.map((m) => m.trim()))];
        offspecJargonHits += uniqOffspec.length;
        languageWarnings.push(
          `${ref}: Off-spec clinical/Latin jargon (${uniqOffspec.join(', ')}) — use student-writable plain English`
        );
      }
      const unquotedClippedTarget = stripQuotedSpeech(txt).replace(/\*+/g, '').replace(/\u2013/g, '-');
      const clippedMatches = [
        ...(unquotedClippedTarget.match(CLIPPED_ENGLISH_ALL_RE) || []),
        ...(isKs2Cohort(cohort) ? unquotedClippedTarget.match(CLIPPED_ENGLISH_KS2_RE) || [] : []),
      ];
      if (clippedMatches.length > 0) {
        languageWarnings.push(
          `L${lIdx + 1} B${bIdx + 1}: Clipped/unnatural syllable-swap phrasing [${[...new Set(clippedMatches.map((m) => m.trim()))].join(', ')}] — use natural plain British English instead`
        );
      }
      const emGlossMatches = txt.match(/\u2014[^.\u2014]{3,50}\u2014/g) || [];
      emGlossMatches.forEach((m) => {
        oralWarnings.push(`${ref}: Mid-sentence em-dash aside/gloss "${m}" (check oral read-aloud rhythm)`);
      });
      const orGlossMatches = txt.match(/,\s+or\s+[a-z][a-z\s]{1,22},/g) || [];
      orGlossMatches.forEach((m) => {
        oralWarnings.push(`${ref}: Mid-sentence ", or ..." gloss "${m.trim()}" (check oral read-aloud rhythm)`);
      });
      if (block.concept_widget && typeof block.concept_widget === 'object') {
        const cwStrings = [];
        const collectCw = (n) => {
          if (!n) return;
          if (typeof n === 'string') cwStrings.push(n);
          else if (Array.isArray(n)) n.forEach(collectCw);
          else if (typeof n === 'object') {
            for (const [k, v] of Object.entries(n)) {
              if (['type', 'layout', 'placement', 'color', 'bg_color', 'icon', 'theme', 'accent', 'prose_hash', 'id', 'portrait', 'svg'].includes(k)) continue;
              collectCw(v);
            }
          }
        };
        collectCw(block.concept_widget);
        const cwWc = cwStrings.join(' ').replace(/<[^>]+>/g, ' ').trim().split(/\s+/).filter(Boolean).length;
        if (cwWc > 150) {
          oralWarnings.push(`${ref}: Visual organiser has ${cwWc}w (>150w text-diet target)`);
        }
      }
      checkLexicalAndSpelling(raw, cohort, `${ref}:`, violations, {
        banMarian: cohort !== 'GCSE',
      });

      const sents = splitSentences(txt);
      sents.forEach((sent, sIdx) => {
        const ws = countWords(sent);
        const n = ws.length;
        if (n === 0) return;
        lWords += n;
        lSents += 1;
        unitWords += n;
        unitSents += 1;
        ws.forEach((w, wIdx) => {
          const sy = countSyllables(w);
          const isProper = wIdx > 0 && /^[A-Z]/.test(w);
          const pSy = isProper ? Math.min(sy, 2) : sy;
          lSylls += sy;
          lProseSylls += pSy;
          unitSylls += sy;
          unitProseSylls += pSy;
          if (sy >= 3) {
            lComplex += 1;
            unitComplexWords += 1;
          }
        });
        if (n > lMax) lMax = n;
        if (n > unitMaxSent) unitMaxSent = n;
        if (n > rules.hardMaxSent) {
          violations.push(
            `${ref} S${sIdx + 1}: Sentence is ${n}w (cap <= ${rules.hardMaxSent}w): "${sent.slice(0, 110)}..."`
          );
        }
      });
    });

    const lAvg = lSents ? lWords / lSents : 0;
    const lFk = lWords ? 0.39 * lAvg + 11.8 * (lSylls / lWords) - 15.59 + 5 : 0;
    const lProseFk = lWords ? 0.39 * lAvg + 11.8 * (lProseSylls / lWords) - 15.59 + 5 : 0;
    const lComplexPct = lWords ? (lComplex / lWords) * 100 : 0;
    const lAvgBlkW = blocks.length ? lWords / blocks.length : 0;
    if (lSents && lAvg > rules.maxAvgWps) {
      violations.push(
        `L${lIdx + 1} (${lesson.title}): Lesson avg ${lAvg.toFixed(1)} w/sent exceeds ${cohort} ceiling (${rules.maxAvgWps})`
      );
    }
    lessonSummaries.push({
      lessonNum: lIdx + 1,
      title: lesson.title,
      words: lWords,
      sents: lSents,
      avgWps: Number(lAvg.toFixed(1)),
      avgBlkW: Number(lAvgBlkW.toFixed(0)),
      maxSent: lMax,
      fkAge: Number(lFk.toFixed(1)),
      proseFk: Number(lProseFk.toFixed(1)),
      complexPct: Number(lComplexPct.toFixed(1)),
    });
  });

  auditSpotlightStageAnswers(unitId, cohort, rules, violations, auditOpts);
  auditNonNarrativeSurfaces(unitId, data, cohort, violations);

  const avgWps = unitSents ? unitWords / unitSents : 0;
  const avgBlockWords = unitBlocks ? unitWords / unitBlocks : 0;
  const fkgl = unitWords ? 0.39 * avgWps + 11.8 * (unitSylls / unitWords) - 15.59 : 0;
  const readingAge = fkgl + 5;
  const proseFkgl = unitWords ? 0.39 * avgWps + 11.8 * (unitProseSylls / unitWords) - 15.59 : 0;
  const proseReadingAge = proseFkgl + 5;
  const complexPct = unitWords ? (unitComplexWords / unitWords) * 100 : 0;

  if (unitWords > 0 && readingAge > rules.maxFkAge) {
    languageWarnings.push(
      `Unit FK Reading Age ${readingAge.toFixed(1)} exceeds ${cohort} ceiling (${rules.maxFkAge})`
    );
  }
  if (unitWords > 0 && proseReadingAge > rules.maxProseFk) {
    languageWarnings.push(
      `Unit Prose-Only FK ${proseReadingAge.toFixed(1)} exceeds ${cohort} ceiling (${rules.maxProseFk})`
    );
  }
  // Track 3+ syllable density as an informational metric only (no hard failure/triage trigger so authentic history vocabulary is preserved)
  if (auditOpts.languageStrict && languageWarnings.length > 0) {
    violations.push(...languageWarnings.map((w) => `[LANGUAGE] ${w}`));
  }

  return {
    unitId,
    cohort,
    rules,
    lessons: lessonSummaries.length,
    words: unitWords,
    sents: unitSents,
    avgWps: Number(avgWps.toFixed(1)),
    avgBlockWords: Number(avgBlockWords.toFixed(0)),
    maxSent: unitMaxSent,
    readingAge: Number(readingAge.toFixed(1)),
    proseReadingAge: Number(proseReadingAge.toFixed(1)),
    complexPct: Number(complexPct.toFixed(1)),
    bloatedBlocks,
    offspecJargonHits,
    violations,
    oralWarnings,
    languageWarnings,
    lessonSummaries,
  };
}

function main() {
  const args = process.argv.slice(2);
  const strict = args.includes('--strict');
  const spotlightStrict = args.includes('--spotlight-strict');
  const languageStrict = args.includes('--language-strict');
  const triage = args.includes('--triage');
  const unitArgs = args.filter((a) => !a.startsWith('--'));

  if (unitArgs.length > 0) {
    let totalViolations = 0;
    for (const u of unitArgs) {
      const res = auditUnit(u, { spotlightStrict, languageStrict });
      console.log(
        `\n📖 READABILITY AUDIT: ${res.unitId} [${res.cohort}] — Avg ${res.avgWps} w/s | Avg ${res.avgBlockWords} w/blk (cap ${res.rules.maxBlockWords}w) | FK ${res.readingAge} (cap ${res.rules.maxFkAge}) | ProseFK ${res.proseReadingAge} (cap ${res.rules.maxProseFk}) | 3+syl ${res.complexPct}% (cap ${res.rules.maxComplexPct}%)`
      );
      res.lessonSummaries.forEach((ls) => {
        const ok = ls.avgWps <= res.rules.maxAvgWps && ls.maxSent <= res.rules.hardMaxSent && ls.proseFk <= res.rules.maxProseFk ? '✅' : '⚠️';
        console.log(
          `  ${ok} L${String(ls.lessonNum).padStart(2)}: ${String(ls.words).padStart(3)}w (${String(ls.avgBlkW).padStart(3)}w/b) | avg ${String(ls.avgWps).padStart(4)} w/s | FK ${String(ls.fkAge).padStart(4)} | ProseFK ${String(ls.proseFk).padStart(4)} | 3+syl ${String(ls.complexPct).padStart(4)}% | ${ls.title.slice(0, 44)}`
        );
      });
      if (res.violations.length === 0) {
        console.log(`✅ 0 readability violations in ${res.unitId}!`);
      } else {
        console.log(`⚠️  ${res.violations.length} violation(s) in ${res.unitId}:`);
        res.violations.forEach((v) => console.log(`   - ${v}`));
        totalViolations += res.violations.length;
      }
      if (!languageStrict && res.languageWarnings.length > 0) {
        console.log(`🔎 ${res.languageWarnings.length} language-level warning(s) in ${res.unitId} (fail with --language-strict):`);
        res.languageWarnings.forEach((w) => console.log(`   - ${w}`));
      }
      if (res.oralWarnings.length > 0) {
        console.log(`💡 ${res.oralWarnings.length} oral-rhythm warning(s) in ${res.unitId}:`);
        res.oralWarnings.forEach((w) => console.log(`   - ${w}`));
      }
    }
    if ((strict || languageStrict) && totalViolations > 0) {
      process.exit(1);
    }
    return;
  }

  // Whole-app summary
  const NON_UNIT_DATA_FILES = new Set([
    'american_west.json',
    'database.json',
    'curriculum_facts_manifest.json',
    'temp_water_backup.json',
    'banner_captions_patch.json',
  ]);
  const files = fs
    .readdirSync(DATA_DIR)
    .filter((f) => f.endsWith('.json') && !NON_UNIT_DATA_FILES.has(f));
  const results = [];
  for (const f of files) {
    const id = f.replace(/\.json$/, '');
    const parsed = JSON.parse(fs.readFileSync(path.join(DATA_DIR, f), 'utf8'));
    if (!Array.isArray((parsed.data || parsed).lessons)) continue;
    const r = auditUnit(id, { spotlightStrict, languageStrict });
    if (r.sents > 0) results.push(r);
  }

  if (triage) {
    console.log('\n🎯 WHOLE-HUB PUBLISHER-CALIBRATED TRIAGE (RED / AMBER / GREEN)');
    for (const cohort of ['GCSE', 'KS3', 'KS2_UPPER', 'KS2_LOWER']) {
      const sub = results.filter((r) => r.cohort === cohort).sort((a, b) => b.proseReadingAge - a.proseReadingAge);
      const { maxFkAge, maxProseFk, maxComplexPct, maxBlockWords } = THRESHOLDS[cohort];
      console.log(
        `\n=== ${THRESHOLDS[cohort].label} (ProseFK <= ${maxProseFk} | FK <= ${maxFkAge} | 3+syl <= ${maxComplexPct}% | Blk <= ${maxBlockWords}w) ===`
      );
      for (const r of sub) {
        const overProse = r.proseReadingAge - maxProseFk;
        let tier = '🟢 GREEN';
        if (overProse >= 1.5 || r.offspecJargonHits >= 3) tier = '🔴 RED  ';
        else if (overProse > 0 || r.offspecJargonHits > 0 || r.bloatedBlocks >= 10) tier = '🟠 AMBER';
        console.log(
          `  ${tier} | ${r.unitId.padEnd(30)} | ProseFK ${String(r.proseReadingAge).padStart(4)} (cap ${maxProseFk}) | RawFK ${String(r.readingAge).padStart(4)} | 3+syl ${String(r.complexPct).padStart(4)}% | ${String(r.avgBlockWords).padStart(3)}w/blk | bloat:${String(r.bloatedBlocks).padStart(2)} | jarg:${String(r.offspecJargonHits).padStart(2)}`
        );
      }
    }
    return;
  }

  for (const cohort of ['KS2_LOWER', 'KS2_UPPER', 'KS3', 'GCSE']) {
    const sub = results.filter((r) => r.cohort === cohort).sort((a, b) => b.avgWps - a.avgWps);
    console.log(`\n=== ${THRESHOLDS[cohort].label} (Ceiling: ${THRESHOLDS[cohort].maxAvgWps} w/s | Cap: ${THRESHOLDS[cohort].hardMaxSent}w) ===`);
    for (const r of sub) {
      const badge = r.violations.length === 0 ? '✅ PASS' : `⚠️  ${String(r.violations.length).padStart(3)} issues`;
      console.log(
        `  ${r.unitId.padEnd(28)} avg ${String(r.avgWps).padStart(4)} w/s | max ${String(r.maxSent).padStart(2)}w | RA ${String(r.readingAge).padStart(4)} | ${badge}`
      );
    }
  }
  const grandTotalViolations = results.reduce((sum, r) => sum + r.violations.length, 0);
  if (strict && grandTotalViolations > 0) {
    console.error(`\n❌ Whole-app strict readability gate failed: ${grandTotalViolations} total violation(s) across ${results.filter((r) => r.violations.length > 0).length} unit(s).`);
    process.exit(1);
  }
}

main();
