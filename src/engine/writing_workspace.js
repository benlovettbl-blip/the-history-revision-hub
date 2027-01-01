/**
 * src/engine/writing_workspace.js
 *
 * Wave 2: Non-Occluding Docked Writing Workspace & Zero-API 3-Tier Scaffolding Engine
 * - Preserves 100% paper-first zero-clutter when Laptop Mode is OFF.
 * - Replaces auto-expanded inline <textarea> boxes with a single Docked Split-Pane
 *   (desktop >= 1024px) or 54vh Bottom Sheet (< 1024px) alongside left-hand prose.
 * - Eliminates "copy-paste-blank" passivity via:
 *     Tier 1: Strictly read-only, non-copyable retrieval cue chips
 *     Tier 2: Spoken Key Vocabulary bank (speechSynthesis preview + tap to insert)
 *     Tier 3: Locked-Prefix Open Analytical Starter (strips legacy ___ / ... templates)
 * - Runs instant zero-API writing workspace with graduated 3-tier scaffolding.
 */

import {
  fetchStageAnswersForUnit,
  findMatchingExamQuestion,
  resolveStageAnswersEntry,
} from './coach_lens.js';
import { cancelSpeech, getBestVoice, getSpeechRate } from './speech.js';
import { isKs2ActiveContext } from '../utils/ks2_mode.js';
import { OCR_REDUCTIVE_TRAPS } from './stage5_board_configs.js';
import { detectExamBoardId } from './exam_practice_adapter.js';

const PLACEHOLDER_RX = /_{2,}|\.{3,}|\[[^\]]*\]/;
const DANGLING_ENDING_RX =
  /\b(?:because|but|so|such as|which meant|for example|therefore|however|although|whereas|leading to|this caused|this showed)\s*$/i;
const CAUSAL_OR_DATE_RX =
  /\b(?:1\d{3}|20[0-2]\d|\d{1,4}\s*(?:BC|AD|BCE|CE)|because|therefore|consequently|led to|meant that|caused|however|although|as a result|so that|whereas|due to)\b/i;

const GENERIC_BOILERPLATE_STEM_RX =
  /^(?:(?:by\s+)?combining\s+_{2,}|despite\s+resistance\s+from\s+_{2,}|in\s+a\s+society\s+shaped\s+by\s+_{2,}|this\s+shows\s+that\s+_{2,})/i;

const GENERIC_BOILERPLATE_BADGES = new Set([
  'WIDER CONTEXT', 'STRATEGIC BALANCE', 'OVERCOMING OBSTACLES', 'TURNING POINT',
  'KEY MECHANISM', 'CORE FEATURE', 'OVERALL VERDICT', 'DIRECT IMPACT',
  'CAUSAL DRIVER', 'SIGNIFICANCE', 'DECISIVE ACTION', 'HUMAN CONSEQUENCE',
  'TRIGGER', 'COMBINED FACTORS', 'CONTRASTING FORCE', 'STRATEGIC DILEMMA',
  'CONSEQUENCE', 'HISTORICAL IMPACT', 'WIDER SIGNIFICANCE', 'CONTRASTING VIEW',
  'LONG-TERM LEGACY', 'ENFORCEMENT',
]);

const IRREGULAR_PAST = {
  arise: 'arose', awake: 'awoke', be: 'was', bear: 'bore', beat: 'beat', become: 'became',
  begin: 'began', bend: 'bent', bet: 'bet', bind: 'bound', bite: 'bit', bleed: 'bled',
  blow: 'blew', break: 'broke', breed: 'bred', bring: 'brought', broadcast: 'broadcast',
  build: 'built', burst: 'burst', buy: 'bought', cast: 'cast', catch: 'caught',
  choose: 'chose', cling: 'clung', come: 'came', cost: 'cost', creep: 'crept', cut: 'cut',
  deal: 'dealt', dig: 'dug', do: 'did', draw: 'drew', drink: 'drank', drive: 'drove',
  eat: 'ate', fall: 'fell', feed: 'fed', feel: 'felt', fight: 'fought', find: 'found',
  flee: 'fled', fling: 'flung', fly: 'flew', forbid: 'forbade', foresee: 'foresaw',
  forget: 'forgot', forgive: 'forgave', freeze: 'froze', get: 'got', give: 'gave',
  go: 'went', grind: 'ground', grow: 'grew', hang: 'hung', have: 'had', hear: 'heard',
  hide: 'hid', hit: 'hit', hold: 'held', hurt: 'hurt', keep: 'kept', kneel: 'knelt',
  know: 'knew', lay: 'laid', lead: 'led', leave: 'left', lend: 'lent', let: 'let',
  lie: 'lay', light: 'lit', lose: 'lost', make: 'made', mean: 'meant', meet: 'met',
  mislead: 'misled', overcome: 'overcame', overhear: 'overheard', oversee: 'oversaw',
  overtake: 'overtook', overthrow: 'overthrew', pay: 'paid', put: 'put', quit: 'quit',
  read: 'read', rebuild: 'rebuilt', remake: 'remade', repay: 'repaid', rewrite: 'rewrote',
  rid: 'rid', ride: 'rode', ring: 'rang', rise: 'rose', run: 'ran', say: 'said',
  see: 'saw', seek: 'sought', sell: 'sold', send: 'sent', set: 'set', shake: 'shook',
  shed: 'shed', shine: 'shone', shoot: 'shot', show: 'showed', shrink: 'shrank',
  shut: 'shut', sing: 'sang', sink: 'sank', sit: 'sat', slay: 'slew', sleep: 'slept',
  slide: 'slid', sling: 'slung', slit: 'slit', speak: 'spoke', speed: 'sped',
  spend: 'spent', spin: 'spun', split: 'split', spread: 'spread', spring: 'sprang',
  stand: 'stood', steal: 'stole', stick: 'stuck', sting: 'stung', stink: 'stank',
  stride: 'strode', strike: 'struck', string: 'strung', strive: 'strove', swear: 'swore',
  sweep: 'swept', swell: 'swelled', swim: 'swam', swing: 'swung', take: 'took',
  teach: 'taught', tear: 'tore', tell: 'told', think: 'thought', throw: 'threw',
  thrust: 'thrust', tread: 'trod', undercut: 'undercut', undergo: 'underwent',
  understand: 'understood', undertake: 'undertook', undo: 'undid', uphold: 'upheld',
  upset: 'upset', wake: 'woke', wear: 'wore', weave: 'wove', weep: 'wept', win: 'won',
  wind: 'wound', withdraw: 'withdrew', withhold: 'withheld', withstand: 'withstood',
  wring: 'wrung', write: 'wrote',
};

const COMMON_LOWERCASE_OPENER_RX =
  /^(?:They|The|It|This|That|These|Those|He|She|We|Doctors|Physicians|Students|Universities|People|Sailors|Workers|Soldiers|Kings|Queens|Rulers|Because|Using|By|Through|Teaching|Copying|Many|Most|Some|After|Before|When|While|Both|However|Although|For|In|On|At|As)\b(?:\s|$)/;

const STOPWORDS = new Set([
  'about', 'after', 'also', 'and', 'are', 'because', 'been', 'before', 'being',
  'between', 'both', 'but', 'can', 'could', 'did', 'does', 'doing', 'during',
  'each', 'even', 'explain', 'for', 'from', 'further', 'had', 'has', 'have',
  'having', 'here', 'how', 'into', 'its', 'more', 'most', 'not', 'now', 'only',
  'other', 'our', 'out', 'over', 'own', 'same', 'she', 'should', 'some', 'such',
  'than', 'that', 'the', 'their', 'them', 'then', 'there', 'these', 'they',
  'this', 'those', 'through', 'under', 'until', 'very', 'was', 'were', 'what',
  'when', 'where', 'which', 'while', 'who', 'why', 'will', 'with', 'would', 'your',
]);

function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function stripTags(html) {
  return String(html ?? '')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<\/(?:p|div|li|h[1-6])>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&ndash;/gi, '–')
    .replace(/&mdash;/gi, '—')
    .replace(/&ldquo;|&rdquo;|&quot;/gi, '"')
    .replace(/&#39;|&rsquo;|&lsquo;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

export function countTokens(text) {
  const clean = String(text || '').trim();
  if (!clean) return 0;
  return clean.split(/\s+/).filter(Boolean).length;
}

function toPastTenseVerb(verb) {
  const low = String(verb || '').trim().toLowerCase();
  if (!low) return '';
  if (IRREGULAR_PAST[low]) return IRREGULAR_PAST[low];
  if (low.endsWith('e')) return `${low}d`;
  if (/[^aeiou]y$/.test(low)) return `${low.slice(0, -1)}ied`;
  if (/^(?:panic|mimic|traffic|picnic)$/.test(low)) return `${low}ked`;
  if (/^(?:control|stop|plan|ban|ship|step|drop|fit|grab|spot|trap)$/.test(low)) {
    return `${low}${low.slice(-1)}ed`;
  }
  return `${low}ed`;
}

const VERB_BASES_RX =
  /^(?:accept|achieve|act|adapt|add|adopt|advance|affect|allow|ally|alter|anger|annex|appeal|appear|apply|argue|arrest|arrive|ask|assassinate|assist|attack|attempt|attract|avoid|back|balance|ban|beat|become|begin|believe|benefit|blame|block|boost|break|bring|build|burn|buy|capture|carry|catch|cause|celebrate|centralise|centralize|challenge|change|check|choose|cite|claim|clean|clear|close|coerce|collapse|collect|colonise|colonize|combine|command|commit|compare|compel|compete|complain|complete|concentrate|conclude|condemn|conduct|confront|conquer|consider|consolidate|construct|contain|continue|contribute|control|convert|convince|cooperate|cope|copy|corrupt|cost|counter|create|criticise|criticize|crush|cut|damage|dare|deal|debate|decide|declare|decline|decrease|defeat|defend|delay|deliver|demand|demonstrate|deny|depend|deploy|deport|depose|deprive|describe|deserve|design|desire|destroy|deter|determine|develop|diagnose|dictate|die|differ|diminish|direct|disagree|disappear|disarm|discourage|discover|discriminate|discuss|dismiss|displace|display|dispute|disrupt|distribute|distrust|divide|document|dominate|doubt|draft|drain|draw|drive|drop|earn|ease|educate|elect|eliminate|embody|emerge|emigrate|employ|empower|enable|enact|encounter|encourage|end|endanger|endorse|endure|enforce|engage|engineer|enhance|enjoy|enlist|ensure|enter|equip|eradicate|escalate|escape|establish|evacuate|evaluate|evict|evolve|exacerbate|examine|exclude|execute|exercise|exert|exhibit|exile|exist|expand|expel|experience|experiment|explain|exploit|explore|export|expose|express|extend|extract|face|facilitate|fail|fall|favour|favor|fear|feed|feel|fight|finance|find|finish|flee|flourish|focus|follow|forbid|force|forge|form|foster|found|frame|free|frustrate|fuel|fulfil|fulfill|fund|gain|gather|generate|give|govern|grant|grow|guarantee|guard|guide|halt|handle|happen|harm|harness|hate|have|heal|hear|help|hide|highlight|hinder|hire|hit|hold|honour|honor|hope|host|humiliate|hunt|hurt|identify|ignore|illustrate|imagine|imitate|impact|impose|imprison|improve|incite|include|incorporate|increase|induce|industrialise|industrialize|infect|inflame|inflict|influence|inform|inherit|initiate|injure|innovate|insist|inspect|inspire|install|institute|instruct|integrate|intend|intensify|interact|interfere|interpret|intervene|intimidate|introduce|invade|invent|invest|investigate|invite|involve|isolate|issue|join|judge|justify|keep|kill|know|label|lack|land|last|launch|lay|lead|learn|leave|legalise|legalize|legislate|lend|lessen|let|levy|liberate|lift|limit|link|listen|live|loan|lobby|locate|lock|look|lose|lower|maintain|make|manage|manipulate|manufacture|march|marginalise|marginalize|mark|marry|massacre|master|match|matter|maximise|maximize|mean|measure|mediate|meet|mention|merge|migrate|militarise|militarize|minimise|minimize|mislead|miss|misunderstand|mobilise|mobilize|mock|model|modernise|modernize|modify|monitor|monopolise|monopolize|motivate|mount|move|murder|name|narrow|nationalise|nationalize|navigate|need|neglect|negotiate|neutralise|neutralize|notice|nurture|obey|object|oblige|observe|obtain|occupy|occur|offend|offer|omit|open|operate|oppose|orchestrate|order|organise|organize|outlaw|outnumber|overcome|overhaul|overlook|oversee|overthrow|overturn|owe|own|pacify|paint|panic|pardon|participate|partition|pass|patrol|pay|penalise|penalize|penetrate|perceive|perform|permit|perpetuate|persecute|persist|persuade|petition|pioneer|place|plan|plant|play|plead|pledge|plot|plunder|point|poison|police|politicise|politicize|pollute|portray|pose|possess|postpone|pour|practise|practice|praise|pray|preach|precede|predict|prefer|prepare|prescribe|present|preserve|press|pressure|pretend|prevail|prevent|price|print|prioritise|prioritize|privatise|privatize|probe|proceed|process|proclaim|produce|profit|prohibit|project|prolong|promise|promote|prompt|propagate|propose|prosecute|prosper|protect|protest|prove|provide|provoke|publicise|publicize|publish|pull|punish|purchase|purge|pursue|push|put|qualify|question|quit|radicalise|radicalize|raid|raise|rally|rank|ratify|ration|reach|react|read|realise|realize|reap|rear|reason|reassert|reassure|rebel|rebuild|recall|recapture|receive|recognise|recognize|recommend|reconcile|reconstruct|record|recover|recruit|redeem|redefine|redirect|redistribute|reduce|reestablish|refer|refine|reflect|reform|refuse|regain|regard|register|regret|regulate|rehabilitate|reign|reinforce|reintroduce|reject|rejoin|relate|relax|release|relieve|relocate|rely|remain|remilitarise|remilitarize|remind|remove|rename|render|renew|renounce|reorganise|reorganize|repair|repay|repeal|repeat|repel|replace|report|represent|repress|reproduce|request|require|rescue|research|resemble|resent|reserve|reshape|reside|resign|resist|resolve|respect|respond|restore|restrain|restrict|result|resume|retain|retaliate|retire|retreat|return|reunite|reveal|revenge|reverse|review|revise|revive|revoke|revolt|reward|rid|ride|ring|rise|risk|rival|rob|roll|root|rotate|rouse|ruin|rule|run|rush|sabotage|sacrifice|safeguard|sail|sanction|satisfy|save|say|scale|scare|scatter|schedule|scheme|scorn|scrutinise|scrutinize|seal|search|secede|secure|see|seek|seem|seize|select|sell|send|sentence|separate|serve|set|settle|sever|shake|shame|shape|share|shatter|shelter|shield|shift|ship|shock|shoot|shorten|shout|show|shrink|shut|side|signal|sign|silence|simplify|sing|sink|sit|sketch|skip|slaughter|sleep|slide|slip|slow|smash|smuggle|snatch|soar|soften|solve|sort|sow|spare|spark|speak|specialise|specialize|specify|speculate|speed|spend|spin|split|spoil|sponsor|spot|spread|stabilise|stabilize|stack|stage|stagnate|stamp|stand|standardise|standardize|start|starve|state|station|stay|steal|steer|stem|step|stereotype|stifle|stimulate|stir|stock|stop|store|storm|strain|strand|strengthen|stress|stretch|strike|strip|strive|structure|struggle|study|stun|subdue|subject|submit|subordinate|subscribe|subsidise|subsidize|substitute|subvert|succeed|sue|suffer|suggest|suit|summon|supervise|supplement|supply|support|suppress|surge|surpass|surprise|surrender|surround|survey|survive|suspect|suspend|sustain|swallow|swap|sway|swear|sweep|swell|switch|symbolise|symbolize|sympathise|sympathize|systematise|systematize|tackle|tag|tailor|take|talk|tame|tap|target|tax|teach|tear|tell|tempt|tend|terminate|terrify|terrorise|terrorize|test|testify|thank|think|threaten|thwart|tie|tighten|time|tip|tolerate|topple|torment|torture|toss|total|touch|tour|trace|track|trade|train|trample|transfer|transform|translate|transmit|transport|trap|travel|treasure|treat|tremble|trick|trigger|trim|triumph|trouble|trust|try|tumble|turn|twist|uncover|undercut|undergo|undermine|understand|undertake|undo|unearth|unfold|unify|unite|unleash|unlock|unmask|unpack|unravel|unseat|unsettle|unveil|update|upgrade|uphold|uplift|uproot|upset|urge|use|usher|usurp|utilise|utilize|vacate|vaccinate|validate|value|vanish|vary|venture|verify|veto|view|violate|visit|visualise|visualize|voice|volunteer|vote|vow|wage|wait|waive|wake|walk|wander|want|ward|warn|warrant|wash|waste|watch|water|wave|waver|weaken|wear|weave|wed|weed|weigh|welcome|widen|wield|win|wipe|wire|wish|withdraw|withhold|withstand|witness|wonder|woo|work|worship|wound|wrap|wreck|wrestle|write|yield)$/i;

const BE_PREDICATE_BOUNDARY_RX =
  /\b(?:a\s|an\s|the\s+most\b|the\s+only\b|the\s+main\b|the\s+first\b|the\s+key\b|the\s+primary\b|the\s+biggest\b|the\s+largest\b|the\s+greatest\b|so\s|far\s|much\s|more\s|less\s|such\s|too\s|very\s|quite\s|only\s|not\s|never\s|still\s|often\s|rarely\s|largely\s|widely\s|deeply\s|heavily\s|completely\s|totally\s|nearly\s|almost\s|extremely\s|particularly\s|especially\s|increasingly\s|deliberately\s|fiercely\s|bitterly\s|initially\s|eventually\s|frequently\s|commonly\s|regularly\s|strictly\s|tightly\s|closely\s|poorly\s|badly\s|well\s|able\s+to\b|unable\s+to\b|accessible\b|crucial\b|vital\b|essential\b|useless\b|deadly\b|deadlier\b|dangerous\b|effective\b|ineffective\b|successful\b|unsuccessful\b|popular\b|unpopular\b|important\b|significant\b|insignificant\b|difficult\b|hard\b|easy\b|powerful\b|weak\b|strong\b|expensive\b|costly\b|cheap\b|scarce\b|rare\b|common\b|universal\b|controversial\b|alarming\b|shocking\b|decisive\b|catastrophic\b|devastating\b|harmful\b|helpful\b|beneficial\b|attractive\b|appealing\b|vulnerable\b|fragile\b|unstable\b|stable\b|key\b|central\b|critical\b|urgent\b|necessary\b|impossible\b|possible\b|dominant\b|influential\b|hostile\b|sympathetic\b|afraid\b|keen\b|eager\b|angry\b|suspicious\b|confident\b|reluctant\b|determined\b|willing\b|unwilling\b|ready\b|slow\b|quick\b|fast\b|strict\b|harsh\b|brutal\b|severe\b|lenient\b|chaotic\b|corrupt\b|inefficient\b|efficient\b|overcrowded\b|unsanitary\b|unhygienic\b|clean\b|safe\b|unsafe\b|loyal\b|disloyal\b|dependent\b|independent\b|reliant\b|responsible\b|guilty\b|innocent\b|unprepared\b|resistant\b|favourable\b|favorable\b|unfavourable\b|unfavorable\b|terrified\b|outraged\b|desperate\b|anxious\b|worried\b|sceptical\b|skeptical\b|supportive\b|useful\b|valuable\b|worthless\b|fatal\b|lethal\b|rampant\b|widespread\b|prevalent\b|held\b|seen\b|viewed\b|felt\b|made\b|built\b|kept\b|sent\b|lost\b|sold\b|told\b|paid\b|laid\b|led\b|fed\b|met\b|set\b|put\b|cut\b|hit\b|hurt\b|left\b|known\b|shown\b|grown\b|drawn\b|driven\b|written\b|spoken\b|broken\b|chosen\b|taken\b|given\b|forgotten\b|frozen\b|hidden\b|ridden\b|risen\b|shaken\b|stolen\b|sworn\b|torn\b|worn\b|begun\b|done\b|gone\b|won\b|found\b|bound\b|brought\b|bought\b|caught\b|fought\b|sought\b|taught\b|thought\b|struck\b|stuck\b|hung\b|spread\b|born\b|borne\b|spent\b|dealt\b|slept\b|swept\b|shot\b|understood\b|overthrown\b|withdrawn\b|withheld\b|[a-z]{3,}ed\b)/i;

const CHOPPED_STEM_END_RX =
  /\b(?:a|an|the|of|to|for|with|in|on|at|into|from|between|and|or|their|his|her|its|our|ordered|overflowing|surrounding|combining|showing|proving|using|making|giving|taking|becoming|seeing|causing|creating|leading|forcing)\s*$/i;

const CLEAN_STEM_END_RX =
  /(?:,|\b(?:because|by|that|when|while|as|since|which|through|was|were|had|did|could|would|should|can|is|are))\s*$/i;

function isHighQualityLegacyStem(prefix, liveQuestionText = '') {
  const clean = String(prefix || '').trim();
  if (!clean || countTokens(clean) < 3) return false;
  if (CHOPPED_STEM_END_RX.test(clean)) return false;
  if (!CLEAN_STEM_END_RX.test(clean)) return false;
  if (/^(?:Why|Explain\s+why)\b/i.test(stripTags(liveQuestionText)) && /^(?:Consequently|As a result|Therefore)\b/i.test(clean)) {
    return false;
  }
  return true;
}

function stripTrailingPeriodParens(raw) {
  const clean = String(raw || '').trim();
  const stripped = clean.replace(/\s*\((?:c\.?\s*)?\d{3,4}[^)]*\)\s*$/i, '').trim();
  if (clean.length > 70 && stripped.length >= 16) return stripped;
  return clean;
}

export function buildQuestionGroundedStarters(questionText = '', hints = [], isKs2 = false) {
  const q = stripTags(questionText || '').replace(/[?.!]+$/, '').trim();
  const primary = [];
  let pairSecond = null;

  // 1-3. "How / Why / In what ways + did/could/would/should/might <subj> <verb> <rest>"
  const whMatch = q.match(/^(How|Why|In what ways)\s+(did|could|would|should|might)\s+(.+)$/i);
  if (whMatch && primary.length === 0) {
    const [, wh, aux, tail] = whMatch;
    const words = tail.split(/\s+/);
    let verbIdx = -1;
    const auxLow = aux.toLowerCase();
    const NOUN_COMPOUND_HEAD_RX =
      /^(?:growth|routes?|rates?|levels?|systems?|polic(?:y|ies)|programmes?|programs?|leadership|rights?|laws?|reforms?|powers?|control|support|cuts?|prices?|taxes?|workers?|earners?|leaders?|forces?|camps?|trials?|acts?|bills?|treat(?:y|ies)|debts?|loans?|banks?|courts?|schools?|churches?|hospitals?|ships?|weapons?|arms|soldiers?|troops?|groups?|parties|classes?|movements?|campaigns?|ideas?|beliefs?|methods?|rules?|orders?|plans?|schemes?|markets?|towns?|cities|villages?|families?|people|men|women|children)$/i;
    const PREV_NOUN_MODIFIER_RX =
      /^(?:the|a|an|my|your|his|her|its|our|their|this|that|these|those|of|in|on|at|for|with|from|into|by|to|between|through|under|during|after|before|against)$/i;
    for (let i = 1; i < Math.min(words.length - 1, 13); i++) {
      const cleanW = words[i].replace(/[^a-z]/gi, '').toLowerCase();
      const prevRaw = words[i - 1] || '';
      const prevClean = prevRaw.replace(/[^a-z]/gi, '').toLowerCase();
      const nextClean = (words[i + 1] || '').replace(/[^a-z]/gi, '').toLowerCase();
      if (VERB_BASES_RX.test(cleanW) && cleanW === words[i].toLowerCase()) {
        // Avoid misreading nouns after possessives ("Emmett Till's murder") or determiners/prepositions ("the collapse") as the main verb
        if (/(?:['’]s|s['’])$/i.test(prevRaw) || PREV_NOUN_MODIFIER_RX.test(prevClean)) {
          continue;
        }
        // Avoid misreading the first noun of a coordinated subject ("murder and trial expose") when a later verb exists
        if ((nextClean === 'and' || nextClean === 'or') && words.slice(i + 2).some((w) => {
          const cw = w.replace(/[^a-z]/gi, '').toLowerCase();
          return cw === w.toLowerCase() && VERB_BASES_RX.test(cw);
        })) {
          continue;
        }
        // Avoid misreading noun modifiers like "real wage growth" or "trade routes" as the main verb
        if (NOUN_COMPOUND_HEAD_RX.test(nextClean) && !/^(?:cause|create|shape|force|make|give|take|bring|build|break|change|close|cut|end|face|fight|find|form|gain|grow|harm|help|hold|hurt|keep|lead|leave|limit|lose|meet|need|open|pass|pay|play|protect|provide|raise|reach|reduce|reject|rely|remove|replace|resist|restore|restrict|save|secure|see|seize|sell|send|set|show|spark|spread|start|stop|strengthen|support|teach|threaten|train|treat|trigger|undermine|use|view|weaken|win)$/i.test(cleanW)) {
          continue;
        }
        verbIdx = i;
        break;
      }
    }
    if (verbIdx >= 1) {
      const subjRaw = words.slice(0, verbIdx).join(' ');
      const verb = words[verbIdx];
      let rest = stripTrailingPeriodParens(words.slice(verbIdx + 1).join(' '));
      if (auxLow === 'did') {
        rest = rest.replace(/\b(but|yet)\s+([a-z]+)\b/i, (m, conj, v2) =>
          VERB_BASES_RX.test(v2) ? `${conj} ${toPastTenseVerb(v2)}` : m,
        );
      }
      const subjCap = subjRaw.charAt(0).toUpperCase() + subjRaw.slice(1);
      const verbPhrase = auxLow === 'did' ? toPastTenseVerb(verb) : `${auxLow} ${verb.toLowerCase()}`;
      const hinge = wh.toLowerCase() === 'why' ? 'because' : 'by';
      const reframed = `${subjCap} ${verbPhrase} ${rest.trim()} ${hinge} `.replace(/\s{2,}/g, ' ');
      if (reframed.length <= 145) {
        primary.push(reframed);
      }
    }
  }

  // 3b. "What role did <subj> play in <rest>"
  const roleMatch = q.match(/^What\s+role\s+did\s+(.+?)\s+play\s+(in|during|for)\s+(.+)$/i);
  if (roleMatch && primary.length === 0) {
    const [, subj, prep, rest] = roleMatch;
    const capSubj = subj.charAt(0).toUpperCase() + subj.slice(1);
    primary.push(`${capSubj} played a key role ${prep} ${stripTrailingPeriodParens(rest)} by `);
  }

  // 4. "Explain why <rest>"
  const explainWhyMatch = q.match(/^Explain\s+why\s+(.+)$/i);
  if (explainWhyMatch && primary.length === 0) {
    const body = stripTrailingPeriodParens(explainWhyMatch[1]);
    primary.push(`One key reason why ${body} was that `);
  }

  // 5. "Explain one way in which <rest>"
  const explainWayMatch = q.match(/^Explain\s+one\s+way\s+(?:in\s+which\s+)?(.+)$/i);
  if (explainWayMatch && primary.length === 0) {
    const body = stripTrailingPeriodParens(explainWayMatch[1]);
    primary.push(`One way in which ${body} was that `);
  }

  // 6. "Explain the importance of <A> for/to/in <B>"
  const impMatch = q.match(/^Explain\s+the\s+importance\s+of\s+(.+?)\s+(for|to|in)\s+(.+)$/i);
  if (impMatch && primary.length === 0) {
    const [, subjA, prep, subjB] = impMatch;
    const capA = subjA.charAt(0).toUpperCase() + subjA.slice(1);
    primary.push(`${capA} was important ${prep} ${stripTrailingPeriodParens(subjB)} because `);
  }

  // 7. "Describe two features of <topic>"
  const twoFeatMatch = q.match(/^Describe\s+two\s+(?:key\s+)?features\s+of\s+(.+)$/i);
  if (twoFeatMatch && primary.length === 0) {
    const topic = stripTrailingPeriodParens(twoFeatMatch[1]);
    primary.push(`One key feature of ${topic} was `);
    pairSecond = `A second important feature of ${topic} was `;
  }

  // 8. "How far do you agree / To what extent"
  if (/^(?:How\s+far\s+do\s+you\s+agree|To\s+what\s+extent)/i.test(q) && primary.length === 0) {
    primary.push('I agree to a large extent with this view because ');
    pairSecond = 'However, this view can be challenged because ';
  }

  // 9. "How useful are/is Source..."
  if (/^How\s+useful\s+(?:are|is)\s+Sources?/i.test(q) && primary.length === 0) {
    primary.push('This source is useful for this enquiry because ');
    pairSecond = 'However, its usefulness is limited because ';
  }

  // 10. "Write a narrative account analysing <topic>"
  const narrMatch = q.match(/^Write\s+a\s+narrative\s+account\s+(?:analysing|analyzing)\s+(.+)$/i);
  if (narrMatch && primary.length === 0) {
    const topic = stripTrailingPeriodParens(narrMatch[1]);
    primary.push(`At the start of ${topic}, `);
    pairSecond = 'This led directly to ';
  }

  // 10b. "How were <subj> alike or different / similar or different"
  const alikeDiffMatch = q.match(
    /^How\s+(?:was|were)\s+(.+?)\s+(?:alike\s+or\s+different|similar\s+or\s+different|similar\s+and\s+different)$/i,
  );
  if (alikeDiffMatch && primary.length === 0) {
    const subj = stripTrailingPeriodParens(alikeDiffMatch[1]);
    const capSubj = subj.charAt(0).toUpperCase() + subj.slice(1);
    primary.push(`${capSubj} were similar because `);
    pairSecond = 'However, they differed sharply because ';
  }

  // 11. "Why / How was/were <subj> <pred>"
  const whBeMatch = q.match(/^(Why|How)\s+(was|were)\s+(.+)$/i);
  if (whBeMatch && primary.length === 0) {
    const [, wh, verb, tail] = whBeMatch;
    // Skip leading determiners/adjectives inside the subject (e.g. "the pneumonic strain", "a major ...")
    const words = tail.split(/\s+/);
    let splitCharIdx = -1;
    let offset = 0;
    for (let i = 0; i < words.length; i++) {
      if (i >= 1) {
        const sliceFromHere = tail.slice(offset);
        const m = sliceFromHere.match(BE_PREDICATE_BOUNDARY_RX);
        if (m && m.index === 0) {
          // Avoid splitting right inside a compound noun phrase like "right-wing" or "working-class" or prepositional phrase of subject
          const prevWord = words[i - 1].toLowerCase();
          if (!/^(?:the|a|an|of|to|in|on|for|with|and|or|from|by|at|into|their|his|her|its|our)$/i.test(prevWord)) {
            splitCharIdx = offset;
            break;
          }
        }
      }
      offset += words[i].length + 1;
    }
    if (splitCharIdx > 1) {
      const subj = tail.slice(0, splitCharIdx).trim();
      const pred = stripTrailingPeriodParens(tail.slice(splitCharIdx).trim());
      const capSubj = subj.charAt(0).toUpperCase() + subj.slice(1);
      const hinge =
        wh.toLowerCase() === 'why' || /^(?:believed|thought|considered|seen|viewed)\b/i.test(pred)
          ? 'because'
          : 'by';
      primary.push(`${capSubj} ${verb.toLowerCase()} ${pred} ${hinge} `);
    }
  }

  // 11b. "What made <subj> <pred>"
  const whatMadeMatch = q.match(/^What\s+made\s+(.+)$/i);
  if (whatMadeMatch && primary.length === 0) {
    primary.push(`A key factor that made ${stripTrailingPeriodParens(whatMadeMatch[1])} was `);
  }

  // 12. "What caused / led to <topic>"
  const whatCauseMatch = q.match(/^What\s+(?:caused|led\s+to)\s+(.+)$/i);
  if (whatCauseMatch && primary.length === 0) {
    primary.push(`A major cause of ${stripTrailingPeriodParens(whatCauseMatch[1])} was `);
  }

  // 13. "What was/were <topic>"
  const whatWasMatch = q.match(/^What\s+(was|were)\s+(.+)$/i);
  if (whatWasMatch && primary.length === 0) {
    const [, verb, topic] = whatWasMatch;
    const cleanT = stripTrailingPeriodParens(topic);
    const capT = cleanT.charAt(0).toUpperCase() + cleanT.slice(1);
    primary.push(`${capT} ${verb.toLowerCase()} `);
  }

  // 13b. "What happened when/after/during <clause>"
  const whatHappenedMatch = q.match(/^What\s+happened\s+(when|after|during)\s+(.+)$/i);
  if (whatHappenedMatch && primary.length === 0) {
    const [, conj, clause] = whatHappenedMatch;
    const capConj = conj.charAt(0).toUpperCase() + conj.slice(1).toLowerCase();
    primary.push(`${capConj} ${stripTrailingPeriodParens(clause)}, `);
  }

  // Build concise Hint/Command-matched fallback for Slot 2 when no pairSecond exists
  let hintFallback = null;
  if (Array.isArray(hints) && hints.length > 0) {
    const rawH = stripTags(hints[0] || '');
    if (rawH) {
      const looksLikeProperPhrase = /^[A-Z][a-z’']+\s+[A-Z]/.test(rawH);
      const formatted =
        looksLikeProperPhrase ||
        /^(?:Galen|Hippocrates|Britain|Rome|Caesar|Hitler|Weimar|Versailles|Church|Oxford|Cambridge|Paris|Germany|England|Cleopatra|Alexandria|Egypt|William|Elizabeth|Norman|Tudor|Avicenna|Parliament|Scotland|Ireland|Charles|James|Cromwell|Ulster|Nottingham|London)/i.test(rawH)
          ? rawH
          : rawH.charAt(0).toLowerCase() + rawH.slice(1);
      if (/^(?:Why|Explain\s+why)/i.test(q)) {
        hintFallback = isKs2 ? `One important clue about ${formatted} is that ` : `Because of ${formatted}, `;
      } else if (/^(?:How|In\s+what\s+ways)/i.test(q)) {
        hintFallback = `Through ${formatted}, `;
      } else {
        hintFallback = `Focusing on ${formatted}, `;
      }
    }
  }

  return { primary: primary[0] || null, pairSecond, hintFallback };
}

/**
 * Strips any legacy `___`, `...`, or `[placeholder]` template into a clean open
 * analytical prefix ending with a single space, rejecting generic boilerplate.
 */
export function sanitizeStemToOpenPrefix(rawStem, badge = '') {
  const rawClean = stripTags(rawStem || '');
  if (!rawClean || GENERIC_BOILERPLATE_STEM_RX.test(rawClean)) return null;

  let clean = rawClean;
  const phMatch = clean.match(PLACEHOLDER_RX);
  if (phMatch) {
    clean = clean.slice(0, phMatch.index);
    clean = clean.replace(/[,:;—–\-\s]+$/, '').trim();
  } else {
    clean = clean.replace(/[:;—–\-\s]+$/, '').trim();
  }

  if (countTokens(clean) < 3) return null;
  if (!clean || PLACEHOLDER_RX.test(clean)) return null;
  return `${clean} `;
}

export function composeFinalAnswerText(lockedPrefix, pupilText) {
  let pupil = String(pupilText || '').trim();
  if (!pupil) return '';
  const prefix = String(lockedPrefix || '').trim();
  if (!prefix) return pupil;
  if (!/[.!?]$/.test(prefix) && COMMON_LOWERCASE_OPENER_RX.test(pupil)) {
    pupil = pupil.charAt(0).toLowerCase() + pupil.slice(1);
  }
  return `${prefix} ${pupil}`;
}

function stripKnownPrefixEcho(rawPupilText, lockedPrefix, knownPrefixes = []) {
  let remaining = String(rawPupilText || '').trim();
  if (!remaining) return '';

  const candidates = [];
  if (lockedPrefix) candidates.push(lockedPrefix);
  if (Array.isArray(knownPrefixes)) candidates.push(...knownPrefixes);

  const low = remaining.toLowerCase();
  for (const cand of candidates) {
    const norm = String(cand || '').replace(/\.{3}\s*$/, '').trim().toLowerCase();
    if (!norm || norm.length < 12) continue;
    if (low.startsWith(norm)) {
      remaining = remaining.slice(norm.length).replace(/^[,:;\s]+/, '').trim();
      break;
    }
  }
  return remaining;
}

function extractMeaningfulTokens(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 3 && !STOPWORDS.has(t));
}

export function analyzeDraftGuardrails({
  pupilText = '',
  lockedPrefix = '',
  questionText = '',
  vocabTerms = [],
  stageHints = [],
  knownPrefixes = [],
  isKs2 = false,
} = {}) {
  const raw = String(pupilText || '').trim();
  const originalText = stripKnownPrefixEcho(raw, lockedPrefix, knownPrefixes);
  const originalWords = countTokens(originalText);

  const hasPlaceholder = PLACEHOLDER_RX.test(raw);
  const hasDanglingEnding = Boolean(raw) && DANGLING_ENDING_RX.test(raw);

  const pupilTokens = extractMeaningfulTokens(originalText);
  const qTokenSet = new Set(extractMeaningfulTokens(questionText));
  const sharedTokens = pupilTokens.filter((t) => qTokenSet.has(t));
  const isPromptEcho = pupilTokens.length >= 4 && sharedTokens.length / pupilTokens.length >= 0.85;

  const fullText = composeFinalAnswerText(lockedPrefix, originalText);
  const fullLow = fullText.toLowerCase();
  const normTokenSet = new Set(
    fullLow
      .replace(/['’]s\b/g, '')
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter(Boolean),
  );
  const matchedTerms = [];
  const matchedSeen = new Set();
  const checkPool = [...(Array.isArray(vocabTerms) ? vocabTerms : []), ...(Array.isArray(stageHints) ? stageHints : [])];
  for (const term of checkPool) {
    const cleanTerm = String(term || '').trim();
    if (!cleanTerm || cleanTerm.length < 3) continue;
    const low = cleanTerm.toLowerCase();
    if (matchedSeen.has(low)) continue;
    if (fullLow.includes(low)) {
      matchedSeen.add(low);
      matchedTerms.push(cleanTerm);
    } else {
      // Also credit distinctive single historical tokens (e.g. "Galen" from "Claudius Galen" or "Galen's Latin texts")
      const subTokens = cleanTerm
        .replace(/['’]s\b/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .split(/\s+/)
        .filter((t) => t.length >= 5 && !STOPWORDS.has(t));
      const hitTok = subTokens.find((t) => normTokenSet.has(t) || normTokenSet.has(t.replace(/s$/, '')));
      if (hitTok) {
        matchedSeen.add(low);
        matchedTerms.push(cleanTerm);
      }
    }
    if (matchedTerms.length >= 6) break;
  }
  const hasEvidenceOrCausal = matchedTerms.length > 0 || CAUSAL_OR_DATE_RX.test(fullText);

  if (originalWords === 0 && !String(lockedPrefix || '').trim()) {
    return {
      status: 'not_started',
      tone: 'neutral',
      originalWords: 0,
      matchedTerms: [],
      hasPlaceholder: false,
      hasDanglingEnding: false,
      isPromptEcho: false,
      hasEvidenceOrCausal: false,
      message: 'Type your answer in your own words above. Use "Need a step up?" if you want a hint or starter.',
    };
  }

  if (originalWords === 0 && String(lockedPrefix || '').trim()) {
    return {
      status: 'starter_only',
      tone: 'amber',
      originalWords: 0,
      matchedTerms: [],
      hasPlaceholder: false,
      hasDanglingEnding: false,
      isPromptEcho: false,
      hasEvidenceOrCausal: false,
      message: 'Starter ready — finish the thought in your own words inside the box.',
    };
  }

  if (hasPlaceholder || hasDanglingEnding) {
    return {
      status: 'needs_fix',
      tone: 'amber',
      originalWords,
      matchedTerms,
      hasPlaceholder,
      hasDanglingEnding,
      isPromptEcho: false,
      hasEvidenceOrCausal,
      message:
        'Looks like a gap (___) or unfinished ending is still in your sentence — add the historical detail to complete it.',
    };
  }

  if (isPromptEcho) {
    return {
      status: 'needs_fix',
      tone: 'amber',
      originalWords,
      matchedTerms,
      hasPlaceholder: false,
      hasDanglingEnding: false,
      isPromptEcho: true,
      hasEvidenceOrCausal,
      message:
        "You've repeated the question words — add one specific fact, date, or reason from the reading on the left.",
    };
  }

  const minWords = isKs2 ? 4 : 8;
  if (originalWords < minWords) {
    return {
      status: 'early_draft',
      tone: 'amber',
      originalWords,
      matchedTerms,
      hasPlaceholder: false,
      hasDanglingEnding: false,
      isPromptEcho: false,
      hasEvidenceOrCausal,
      message: isKs2
        ? `Good start (${originalWords} words)! Try adding one more clue or fact from the story.`
        : `Good start (${originalWords} words)! Add one specific name, date, or "because" detail.`,
    };
  }

  if (!isKs2 && !hasEvidenceOrCausal) {
    return {
      status: 'early_draft',
      tone: 'amber',
      originalWords,
      matchedTerms,
      hasPlaceholder: false,
      hasDanglingEnding: false,
      isPromptEcho: false,
      hasEvidenceOrCausal: false,
      message: 'Good length! Strengthen it with a key historical term, date, or "because" explanation.',
    };
  }

  return {
    status: 'ready',
    tone: 'green',
    originalWords,
    matchedTerms,
    hasPlaceholder: false,
    hasDanglingEnding: false,
    isPromptEcho: false,
    hasEvidenceOrCausal,
    message: 'Strong draft — written in your own words and ready to export.',
  };
}

function speakWordPreview(word) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || !word) return;
  try {
    cancelSpeech();
    const utt = new SpeechSynthesisUtterance(String(word));
    const voice = getBestVoice();
    if (voice) utt.voice = voice;
    utt.lang = 'en-GB';
    utt.rate = Math.max(0.85, (getSpeechRate() || 0.98) - 0.05);
    window.speechSynthesis.speak(utt);
  } catch (_) {}
}

async function buildStageScaffoldData(qMeta, ctx, isKs2) {
  const lesson = ctx?.lesson || {};
  const bank = await fetchStageAnswersForUnit(ctx?.unitId);
  const stageNum = Number(qMeta?.stageNum) || 1;
  const wbStages = Array.isArray(lesson.workbook_stages) ? lesson.workbook_stages : [];
  const blocks = Array.isArray(lesson.narrative_blocks) ? lesson.narrative_blocks : [];
  const isCheck = qMeta?.questionType === 'check';

  const hints = [];
  const keywords = [];
  const kwSeen = new Set();
  const pushKw = (term) => {
    const clean = stripTags(term || '');
    if (!clean || clean.length < 2 || clean.length > 48) return;
    const low = clean.toLowerCase();
    if (kwSeen.has(low)) return;
    kwSeen.add(low);
    keywords.push(clean);
  };

  const liveQuestionText = String(
    qMeta?.anchorEl?.getAttribute?.('data-stage-question') ||
      qMeta?.anchorEl?.querySelector?.('.stage-question-prompt, .stage-banner-question, .wb-stem-preview')?.textContent ||
      qMeta?.questionText ||
      '',
  )
    .replace(/\s+/g, ' ')
    .trim();

  const legacyStarters = [];
  const legacySeen = new Set();
  const collectLegacy = (raw, badge = '') => {
    const clean = sanitizeStemToOpenPrefix(raw, badge);
    if (!clean) return;
    const low = clean.toLowerCase();
    if (legacySeen.has(low)) return;
    legacySeen.add(low);
    legacyStarters.push(clean);
  };

  let watchOut = '';

  if (isCheck) {
    const block = blocks[stageNum - 1] || {};
    const wbStage = wbStages[stageNum - 1] || {};
    const saEntry = resolveStageAnswersEntry(bank, ctx.lessonId, Number(ctx.lessonNum || 1) - 1, stageNum);

    if (Array.isArray(saEntry?.passage)) {
      saEntry.passage.slice(0, 3).forEach((p) => {
        const h = stripTags(p?.hint || '');
        if (h && !/^Key point \d+$/i.test(h)) hints.push(h);
      });
    }
    if (hints.length < 2 && Array.isArray(saEntry?.context)) {
      saEntry.context.slice(0, 3 - hints.length).forEach((c) => {
        const h = stripTags(c?.hint || '');
        if (h && !/^Key point \d+$/i.test(h)) hints.push(h);
      });
    }
    if (hints.length === 0) {
      if (block.heading || block.title) hints.push(stripTags(block.heading || block.title));
      if (wbStage.title) hints.push(stripTags(wbStage.title));
    }

    if (Array.isArray(wbStage.words)) {
      wbStage.words.forEach((w) => pushKw(w?.term || w));
    }
    const blockProse = stripTags(
      block.text || block.content || (Array.isArray(block.paragraphs) ? block.paragraphs.join(' ') : ''),
    ).toLowerCase();
    (ctx.vocabTerms || []).forEach((vt) => {
      if (keywords.length >= 6) return;
      if (blockProse.includes(vt.toLowerCase())) pushKw(vt);
    });
    (ctx.vocabTerms || []).forEach((vt) => {
      if (keywords.length >= 6) return;
      pushKw(vt);
    });

    if (Array.isArray(saEntry?.stems)) {
      saEntry.stems.slice(0, 3).forEach((s) => collectLegacy(s?.stem || s, s?.badge || ''));
    }
    const rawWatchOut = stripTags(saEntry?.watch_out || '');
    watchOut =
      rawWatchOut.length >= 20 && !/^Link facts directly to the question:/i.test(rawWatchOut)
        ? rawWatchOut
        : '';
  } else {
    const matched = findMatchingExamQuestion({
      ...qMeta,
      lesson,
      unitId: ctx.unitId,
      unitData: ctx.unitData,
    });
    if (Array.isArray(matched?.scaffolding?.hints)) {
      matched.scaffolding.hints.slice(0, 3).forEach((h) => {
        const clean = stripTags(h);
        if (clean) hints.push(clean);
      });
    } else if (Array.isArray(matched?.bullet_points)) {
      matched.bullet_points.slice(0, 3).forEach((b) => {
        const clean = stripTags(b).split(/\s+/).slice(0, 5).join(' ');
        if (clean) hints.push(clean);
      });
    }
    if (hints.length === 0) {
      blocks.slice(0, 3).forEach((b) => {
        const h = stripTags(b?.title || b?.heading || '');
        if (h) hints.push(h);
      });
    }

    if (Array.isArray(matched?.key_terms)) {
      matched.key_terms.forEach((k) => pushKw(k));
    }
    (ctx.vocabTerms || []).forEach((vt) => {
      if (keywords.length >= 6) return;
      pushKw(vt);
    });

    const rawStarters =
      matched?.scaffolding?.sentence_starters ||
      (typeof matched?.starter === 'string' ? [matched.starter] : null) ||
      matched?.sentence_stems ||
      matched?.stems ||
      [];
    if (Array.isArray(rawStarters)) {
      rawStarters.slice(0, 3).forEach((s) => collectLegacy(s?.stem || s, s?.badge || ''));
    }
    watchOut = stripTags(matched?.examiner_tip || matched?.exam_tip || '');
  }

  const starters = [];
  const stSeen = new Set();
  const pushFinal = (raw) => {
    const clean = String(raw || '');
    if (!clean.trim()) return false;
    const low = clean.trim().toLowerCase();
    if (stSeen.has(low)) return false;
    stSeen.add(low);
    starters.push(clean);
    return true;
  };

  // Slot 1: ALWAYS prioritize live question-mirroring starter
  const grounded = buildQuestionGroundedStarters(liveQuestionText, hints, isKs2);
  if (grounded.primary) {
    pushFinal(grounded.primary);
  }

  // Slot 2: Natural balanced/two-part pair -> OR 1 clean quality-filtered legacy stem -> OR 1 hint/command hinge
  if (grounded.pairSecond && starters.length < 2) {
    pushFinal(grounded.pairSecond);
  }

  if (starters.length < 2) {
    const slot1Low = (starters[0] || '').trim().toLowerCase();
    const slot1Start = slot1Low.split(/\s+/).slice(0, 3).join(' ');
    const bestLegacy = legacyStarters.find((cand) => {
      if (!isHighQualityLegacyStem(cand, liveQuestionText)) return false;
      const candLow = cand.trim().toLowerCase();
      const candStart = candLow.split(/\s+/).slice(0, 3).join(' ');
      if (slot1Start && candStart === slot1Start) return false;
      // Avoid near-duplicate "First, one major reason..." when Slot 1 is already "One key reason..."
      if (slot1Low.startsWith('one key reason') && /^first,?\s+one\s+(?:key|major)\s+reason/.test(candLow)) {
        return false;
      }
      return true;
    });
    if (bestLegacy) pushFinal(bestLegacy);
  }

  if (starters.length < 2 && grounded.hintFallback) {
    pushFinal(grounded.hintFallback);
  }

  if (starters.length < 2) {
    const defaultOpener = isKs2
      ? 'One important clue from the story shows that '
      : /^(?:Why|Explain\s+why)/i.test(liveQuestionText)
        ? 'Another important reason was that '
        : 'Another key point is that ';
    pushFinal(defaultOpener);
  }

  const finalStarters = starters.slice(0, 2);
  const knownPrefixes = Array.from(new Set([...finalStarters, ...legacyStarters]));

  return {
    hints: hints.slice(0, 4),
    keywords: keywords.slice(0, 6),
    starters: finalStarters,
    watchOut,
    knownPrefixes,
  };
}

export function createWritingWorkspaceController({
  getContext,
  getQuestions,
  getStore,
  buildKey,
  saveRecord,
  getPupilMeta,
  savePupilMeta,
  onPrintExport,
  onCopyExport,
  onWordExport,
  onBackupJson,
  onSyncSummary,
  onDisableTypingMode,
} = {}) {
  let dockEl = null;
  let activeQId = null;
  let activeTab = 'write'; // 'write' | 'export'
  let openTier = null; // null | 'hints' | 'keywords' | 'starters'
  let activeScaffold = { hints: [], keywords: [], starters: [], watchOut: '', knownPrefixes: [] };
  let lastTriggerBtn = null;
  let activeLeftTargetEl = null;
  let isHydratingQuestion = false;
  let openSeq = 0;
  let pendingExportAction = null;
  let escBound = false;
  let lifecycleBound = false;

  const triggerPillsByQId = new Map();

  function clearLeftHighlight() {
    if (activeLeftTargetEl) {
      activeLeftTargetEl.classList.remove('hh-writing-active-target');
      activeLeftTargetEl = null;
    }
    triggerPillsByQId.forEach((pill) => pill.classList.remove('is-active-target'));
  }

  function highlightLeftTarget(qId, anchorEl) {
    clearLeftHighlight();
    if (anchorEl) {
      const host =
        anchorEl.closest('.hh-stage-question-bar, .unified-stage-header-card, article.ocr-beat-station, details.wb-question-strip, .extended-writing-box, .extended-writing-task-card, .essay-planning-card') ||
        anchorEl;
      if (host) {
        host.classList.add('hh-writing-active-target');
        activeLeftTargetEl = host;
      }
    }
    const pill = triggerPillsByQId.get(qId);
    if (pill) pill.classList.add('is-active-target');
  }

  function ensureDockElement() {
    if (typeof document === 'undefined') return null;
    let existing = document.getElementById('hh-writing-dock');
    if (existing && dockEl === existing) return existing;
    if (existing) existing.remove();

    dockEl = document.createElement('aside');
    dockEl.id = 'hh-writing-dock';
    dockEl.className = 'hh-writing-dock no-print';
    dockEl.setAttribute('role', 'complementary');
    dockEl.setAttribute('aria-label', 'Writing Workspace');
    dockEl.hidden = true;
    dockEl.inert = true;

    dockEl.innerHTML = `
      <div class="hh-dock-header">
        <div class="hh-dock-nav-group">
          <button type="button" class="hh-dock-icon-btn" id="hh-dock-prev-btn" title="Previous question" aria-label="Previous question">
            <i class="fa-solid fa-chevron-left"></i>
          </button>
          <select id="hh-dock-q-select" class="hh-dock-select" aria-label="Choose question"></select>
          <button type="button" class="hh-dock-icon-btn" id="hh-dock-next-btn" title="Next question" aria-label="Next question">
            <i class="fa-solid fa-chevron-right"></i>
          </button>
        </div>
        <button type="button" class="hh-dock-tab-btn" id="hh-dock-tab-export" title="Check progress & export work">
          <i class="fa-solid fa-file-export"></i> <span id="hh-dock-export-lbl">Export (0/0)</span>
        </button>
        <button type="button" class="hh-dock-icon-btn" id="hh-dock-close-btn" title="Close Writing Workspace (Esc)" aria-label="Close Writing Workspace">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>

      <div class="hh-dock-scroll-body" id="hh-dock-write-view">
        <div class="hh-dock-q-card">
          <div class="hh-dock-q-meta">
            <span class="hh-dock-q-badge" id="hh-dock-q-badge">Stage 1</span>
            <span class="hh-dock-saved-badge" id="hh-dock-saved-badge">Auto-saves on this device</span>
          </div>
          <p class="hh-dock-q-text" id="hh-dock-q-text"></p>
        </div>

        <div class="hh-scaffold-shell" aria-label="Graduated writing support">
          <div class="hh-scaffold-bar">
            <span class="hh-scaffold-label">Need a step up?</span>
            <div class="hh-tier-btn-group">
              <button type="button" class="hh-tier-btn" data-tier="hints" aria-expanded="false">1. Hints</button>
              <button type="button" class="hh-tier-btn" data-tier="keywords" aria-expanded="false">2. Key Words</button>
              <button type="button" class="hh-tier-btn" data-tier="starters" aria-expanded="false">3. Starter</button>
            </div>
          </div>
          <div class="hh-tier-drawer" id="hh-tier-drawer-hints" hidden></div>
          <div class="hh-tier-drawer" id="hh-tier-drawer-keywords" hidden></div>
          <div class="hh-tier-drawer" id="hh-tier-drawer-starters" hidden></div>
        </div>

        <div class="hh-split-editor-frame">
          <div class="hh-locked-prefix-chip" id="hh-locked-prefix-chip" hidden>
            <span id="hh-locked-prefix-text"></span>
            <button type="button" class="hh-prefix-clear-btn" id="hh-prefix-clear-btn" title="Remove or change sentence starter">× Clear</button>
          </div>
          <textarea
            id="hh-dock-textarea"
            class="hh-dock-textarea"
            rows="5"
            placeholder="Write your answer in your own words..."
            aria-label="Your written historical explanation"
          ></textarea>
        </div>

        <div class="hh-dock-status-row">
          <span class="hh-dock-word-counter" id="hh-dock-word-counter">Your own words: 0</span>
          <span id="hh-dock-matched-kws" style="font-weight:700;color:#4338ca;"></span>
        </div>

        <div class="hh-guardrail-pill" id="hh-guardrail-pill" role="status" aria-live="polite">
          <i class="fa-solid fa-pen-nib" style="margin-top:2px;flex-shrink:0;"></i>
          <span id="hh-guardrail-msg">Type your answer in your own words above.</span>
        </div>

        <div class="hh-ocr-trap-alert" id="hh-ocr-trap-alert" role="alert" hidden></div>

        <div class="hh-selfcheck-panel" id="hh-selfcheck-panel" hidden></div>
        <div class="hh-dock-mode-footer">
          <button type="button" class="hh-dock-disable-typing-btn" id="hh-dock-disable-typing-btn">
            <i class="fa-solid fa-power-off" aria-hidden="true"></i>
            <span>Turn Off Typing Mode</span>
          </button>
        </div>
      </div>

      <div class="hh-dock-scroll-body" id="hh-dock-export-view" hidden>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <strong style="font-size:0.95rem;">This Lesson Readiness &amp; Export</strong>
          <button type="button" class="hh-dock-secondary-btn" id="hh-dock-back-write-btn">
            <i class="fa-solid fa-pen"></i> Back to Writing
          </button>
        </div>
        <div class="hh-dock-export-list" id="hh-dock-export-list"></div>
        <div class="hh-laptop-meta-inputs" style="margin-top:4px;">
          <input type="text" id="hh-dock-pupil-name" placeholder="First Name or Initials (session only)" aria-label="Pupil Name" />
          <input type="text" id="hh-dock-pupil-class" placeholder="Class / Group (optional)" aria-label="Class or Group" />
        </div>
        <div style="font-size:0.72rem;color:#475569;margin:2px 0 4px;">
          Stays on this laptop only &mdash; your name wipes when the browser closes. Shared laptop? Tap <strong>Manage Device Storage &rarr; Clear Local Data</strong> in the footer after downloading.
        </div>
        <div class="hh-laptop-action-row" style="margin-top:4px;">
          <button type="button" class="hh-laptop-action-btn slate" id="hh-dock-btn-print">
            <i class="fa-solid fa-print"></i> Print
          </button>
          <button type="button" class="hh-laptop-action-btn teal" id="hh-dock-btn-copy">
            <i class="fa-solid fa-copy"></i> Copy Cleanly
          </button>
          <button type="button" class="hh-laptop-action-btn primary" id="hh-dock-btn-word">
            <i class="fa-solid fa-file-word"></i> Word (.doc)
          </button>
        </div>
        <div class="hh-export-nudge" id="hh-dock-export-nudge" role="alert" hidden></div>
        <div class="hh-dock-export-footer-row">
          <button type="button" class="hh-dock-secondary-btn" id="hh-dock-btn-backup">
            <i class="fa-solid fa-download"></i> Save Portable Backup (.json)
          </button>
          <button type="button" class="hh-dock-disable-typing-btn" id="hh-dock-export-disable-btn">
            <i class="fa-solid fa-power-off" aria-hidden="true"></i>
            <span>Turn Off Typing Mode</span>
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(dockEl);
    wireDockInteractions();
    return dockEl;
  }

  function getActiveQuestionMeta() {
    const qs = getQuestions?.() || [];
    return qs.find((q) => q.questionId === activeQId) || qs[0] || null;
  }

  function readSavedFieldsForQ(qMeta) {
    const ctx = getContext?.() || {};
    const store = getStore?.() || {};
    const key = buildKey(ctx.unitId, ctx.lessonId, qMeta.questionId);
    const rec = store[key];
    if (!rec) {
      return { lockedPrefix: '', pupilText: '', insertedKeywords: [], tierUsed: 0, updatedAt: '' };
    }
    const pupilText =
      typeof rec.pupilText === 'string'
        ? rec.pupilText
        : typeof rec.answerText === 'string'
          ? rec.answerText
          : '';
    return {
      lockedPrefix: String(rec.lockedPrefix || ''),
      pupilText,
      insertedKeywords: Array.isArray(rec.insertedKeywords) ? rec.insertedKeywords : [],
      tierUsed: Number(rec.tierUsed) || 0,
      updatedAt: String(rec.updatedAt || ''),
    };
  }

  function computeGuardrailsForQ(qMeta, savedFields, knownPrefixes = activeScaffold.knownPrefixes) {
    const ctx = getContext?.() || {};
    const isKs2 = isKs2ActiveContext(ctx.unitId, ctx.unitData);
    return analyzeDraftGuardrails({
      pupilText: savedFields.pupilText,
      lockedPrefix: savedFields.lockedPrefix,
      questionText: qMeta.questionText,
      vocabTerms: ctx.vocabTerms || [],
      stageHints: activeScaffold.hints || [],
      knownPrefixes,
      isKs2,
    });
  }

  function syncTriggerPills() {
    const qs = getQuestions?.() || [];
    let answeredCount = 0;
    const reqList = qs.filter((q) => q.required !== false);

    qs.forEach((q) => {
      const saved = readSavedFieldsForQ(q);
      const analysis = computeGuardrailsForQ(q, saved, []);
      if (q.required !== false && analysis.originalWords > 0) answeredCount += 1;

      const pill = triggerPillsByQId.get(q.questionId);
      if (!pill) return;
      pill.setAttribute('data-status', analysis.status);
      const lbl = pill.querySelector('.hh-write-pill-lbl');
      const cnt = pill.querySelector('.hh-write-pill-wc');
      if (analysis.originalWords > 0) {
        if (lbl) lbl.textContent = 'Edit';
        if (cnt) {
          cnt.textContent = `${analysis.originalWords}w`;
          cnt.hidden = false;
        }
      } else if (saved.lockedPrefix) {
        if (lbl) lbl.textContent = 'Finish';
        if (cnt) {
          cnt.textContent = '0w';
          cnt.hidden = false;
        }
      } else {
        if (lbl) lbl.textContent = 'Write';
        if (cnt) cnt.hidden = true;
      }
    });

    const totalReq = reqList.length;
    const topPill = document.getElementById('hh-bar-typing-pill');
    if (topPill) {
      const textEl = topPill.querySelector('#hh-bar-typing-pill-text');
      if (textEl) {
        textEl.innerHTML = `<span class="hh-typing-on-prefix">Typing: ON</span><span class="hh-typing-short-prefix">Typing</span> (${answeredCount}/${totalReq})`;
      }
    }
    const dockTabLbl = dockEl?.querySelector('#hh-dock-export-lbl');
    if (dockTabLbl) {
      dockTabLbl.textContent = `Export (${answeredCount}/${totalReq})`;
    }
  }

  function updateWriteViewUI(qMeta, savedFields) {
    if (!dockEl || !qMeta) return;
    const analysis = computeGuardrailsForQ(qMeta, savedFields);

    const counterEl = dockEl.querySelector('#hh-dock-word-counter');
    if (counterEl) counterEl.textContent = `Your own words: ${analysis.originalWords}`;

    const matchedEl = dockEl.querySelector('#hh-dock-matched-kws');
    if (matchedEl) {
      matchedEl.textContent =
        analysis.matchedTerms.length > 0
          ? `Key terms used: ${analysis.matchedTerms.slice(0, 3).join(', ')}`
          : '';
    }

    const railEl = dockEl.querySelector('#hh-guardrail-pill');
    const railMsgEl = dockEl.querySelector('#hh-guardrail-msg');
    if (railEl && railMsgEl) {
      railEl.classList.remove('is-amber', 'is-green');
      if (analysis.tone === 'amber') railEl.classList.add('is-amber');
      else if (analysis.tone === 'green') railEl.classList.add('is-green');
      railMsgEl.textContent = analysis.message;
    }

    const trapEl = dockEl.querySelector('#hh-ocr-trap-alert');
    if (trapEl) {
      const ctx = getContext?.() || {};
      const isOcr = detectExamBoardId(ctx.unitId, ctx.unitData) === 'OCR_J198';
      const combinedText = isOcr
        ? composeFinalAnswerText(savedFields.lockedPrefix, savedFields.pupilText)
        : '';
      const hits = isOcr ? OCR_REDUCTIVE_TRAPS.filter((t) => t.rx.test(combinedText)) : [];
      if (hits.length === 0) {
        trapEl.hidden = true;
        trapEl.innerHTML = '';
      } else {
        trapEl.hidden = false;
        trapEl.innerHTML = hits
          .map(
            (h) =>
              `<div class="hh-ocr-trap-item"><strong><i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i> OCR Examiner Trap (${escHtml(h.bad)}):</strong> ${escHtml(h.fix)}</div>`,
          )
          .join('');
      }
    }

    const prefixChip = dockEl.querySelector('#hh-locked-prefix-chip');
    const prefixTxt = dockEl.querySelector('#hh-locked-prefix-text');
    if (prefixChip && prefixTxt) {
      if (savedFields.lockedPrefix) {
        prefixTxt.textContent = savedFields.lockedPrefix.trim();
        prefixChip.hidden = false;
      } else {
        prefixTxt.textContent = '';
        prefixChip.hidden = true;
      }
    }

    dockEl.querySelectorAll('.hh-starter-choice-btn').forEach((b) => {
      b.classList.toggle('is-chosen', b.dataset.prefix === savedFields.lockedPrefix);
    });

    const savedBadge = dockEl.querySelector('#hh-dock-saved-badge');
    if (savedBadge) {
      if (analysis.originalWords > 0) {
        savedBadge.textContent = 'Saved on this device';
      } else if (String(savedFields.lockedPrefix || '').trim()) {
        savedBadge.textContent = 'Starter saved — add your words';
      } else {
        savedBadge.textContent = 'Ready to type';
      }
    }
  }

  function persistCurrentDraft({ tierUsedOverride } = {}) {
    if (!dockEl || dockEl.hidden || isHydratingQuestion || !activeQId) return;
    const qMeta = getActiveQuestionMeta();
    const ctx = getContext?.() || {};
    if (!qMeta || qMeta.questionId !== activeQId) return;

    const ta = dockEl.querySelector('#hh-dock-textarea');
    const pupilText = ta ? ta.value : '';
    const prefixChip = dockEl.querySelector('#hh-locked-prefix-chip');
    const lockedPrefix =
      prefixChip && !prefixChip.hidden ? `${dockEl.querySelector('#hh-locked-prefix-text')?.textContent || ''} ` : '';

    const prevSaved = readSavedFieldsForQ(qMeta);
    const analysis = computeGuardrailsForQ(qMeta, { ...prevSaved, lockedPrefix: lockedPrefix.trim() ? lockedPrefix : '', pupilText });
    const finalAnswerText = composeFinalAnswerText(lockedPrefix, pupilText);
    const tierUsed = Math.max(Number(prevSaved.tierUsed) || 0, Number(tierUsedOverride) || 0);

    saveRecord({
      ...qMeta,
      unitId: ctx.unitId,
      unitTitle: ctx.unitTitle,
      lessonNum: ctx.lessonNum,
      lessonId: ctx.lessonId,
      lessonTitle: ctx.lessonTitle,
      answerText: finalAnswerText,
      pupilText,
      lockedPrefix: lockedPrefix.trim() ? lockedPrefix : '',
      insertedKeywords: prevSaved.insertedKeywords,
      tierUsed,
      originalWordCount: analysis.originalWords,
      readinessStatus: analysis.status,
    });

    updateWriteViewUI(qMeta, {
      ...prevSaved,
      lockedPrefix: lockedPrefix.trim() ? lockedPrefix : '',
      pupilText,
    });
    syncTriggerPills();
    onSyncSummary?.();
  }

  function setTierDrawer(nextTier) {
    if (!dockEl) return;
    openTier = openTier === nextTier ? null : nextTier;
    ['hints', 'keywords', 'starters'].forEach((t) => {
      const btn = dockEl.querySelector(`.hh-tier-btn[data-tier="${t}"]`);
      const panel = dockEl.querySelector(`#hh-tier-drawer-${t}`);
      const isOpen = openTier === t;
      if (btn) {
        btn.classList.toggle('is-open', isOpen);
        btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      }
      if (panel) panel.hidden = !isOpen;
    });
  }

  function renderScaffoldDrawers(scaffold) {
    if (!dockEl) return;
    const hintsEl = dockEl.querySelector('#hh-tier-drawer-hints');
    const kwEl = dockEl.querySelector('#hh-tier-drawer-keywords');
    const startersEl = dockEl.querySelector('#hh-tier-drawer-starters');

    if (hintsEl) {
      hintsEl.innerHTML = `
        <p class="hh-tier-help-note">Look back at the reading on the left for these clues (read-only cues):</p>
        <div class="hh-chip-wrap">
          ${(scaffold.hints.length > 0 ? scaffold.hints : ['Check the bold key dates and cause words on the left'])
            .map((h) => `<span class="hh-hint-chip"><i class="fa-solid fa-compass"></i> ${escHtml(h)}</span>`)
            .join('')}
        </div>
      `;
    }

    if (kwEl) {
      kwEl.innerHTML = `
        <p class="hh-tier-help-note">Tap the speaker to hear a word, or tap the word to place it into your sentence:</p>
        <div class="hh-chip-wrap">
          ${scaffold.keywords
            .map(
              (kw) => `
            <span class="hh-kw-chip">
              <button type="button" class="hh-kw-speak-btn" data-speak="${escHtml(kw)}" title="Hear ${escHtml(kw)}" aria-label="Hear ${escHtml(kw)}">
                <i class="fa-solid fa-volume-high"></i>
              </button>
              <button type="button" class="hh-kw-insert-btn" data-insert="${escHtml(kw)}" title="Insert ${escHtml(kw)} at cursor">+ ${escHtml(kw)}</button>
            </span>`,
            )
            .join('')}
        </div>
      `;
      kwEl.querySelectorAll('.hh-kw-speak-btn').forEach((b) => {
        b.addEventListener('click', () => speakWordPreview(b.dataset.speak || ''));
      });
      kwEl.querySelectorAll('.hh-kw-insert-btn').forEach((b) => {
        b.addEventListener('click', () => {
          const ta = dockEl.querySelector('#hh-dock-textarea');
          const word = b.dataset.insert || '';
          if (!ta || !word) return;
          const s = typeof ta.selectionStart === 'number' ? ta.selectionStart : ta.value.length;
          const e = typeof ta.selectionEnd === 'number' ? ta.selectionEnd : s;
          const before = ta.value.slice(0, s);
          const after = ta.value.slice(e);
          const needL = before.length > 0 && !/\s$/.test(before) ? ' ' : '';
          const needR = after.length > 0 && !/^\s/.test(after) ? ' ' : '';
          ta.value = `${before}${needL}${word}${needR}${after}`;
          const pos = before.length + needL.length + word.length;
          ta.focus({ preventScroll: true });
          try {
            ta.setSelectionRange(pos, pos);
          } catch (_) {}
          persistCurrentDraft({ tierUsedOverride: 2 });
        });
      });
    }

    if (startersEl) {
      const ta = dockEl.querySelector('#hh-dock-textarea');
      const prefixChip = dockEl.querySelector('#hh-locked-prefix-chip');
      const prefixTxt = dockEl.querySelector('#hh-locked-prefix-text');
      const currentPrefix = prefixChip && !prefixChip.hidden ? `${prefixTxt?.textContent || ''} ` : '';

      startersEl.innerHTML = `
        <p class="hh-tier-help-note">Pick an opening below — it mirrors the question and locks above your box so you finish it in your own words:</p>
        <div class="hh-starter-choice-list">
          ${scaffold.starters
            .map(
              (st) => `
            <button type="button" class="hh-starter-choice-btn${currentPrefix === st ? ' is-chosen' : ''}" data-prefix="${escHtml(st)}">
              <span>${escHtml(st.trim())} &hellip;</span>
              <i class="fa-solid fa-lock-open" style="opacity:0.6;font-size:0.72rem;"></i>
            </button>`,
            )
            .join('')}
        </div>
      `;
      startersEl.querySelectorAll('.hh-starter-choice-btn').forEach((b) => {
        b.addEventListener('click', () => {
          const chosenPrefix = b.dataset.prefix || '';
          if (prefixChip && prefixTxt) {
            prefixTxt.textContent = chosenPrefix.trim();
            prefixChip.hidden = false;
          }
          persistCurrentDraft({ tierUsedOverride: 3 });
          ta?.focus({ preventScroll: true });
        });
      });
    }
  }

  function renderLocalSelfCheck() {
    const qMeta = getActiveQuestionMeta();
    if (!dockEl || !qMeta) return;
    const panel = dockEl.querySelector('#hh-selfcheck-panel');
    if (!panel) return;
    const saved = readSavedFieldsForQ(qMeta);
    const ta = dockEl.querySelector('#hh-dock-textarea');
    const liveFields = { ...saved, pupilText: ta ? ta.value : saved.pupilText };
    const analysis = computeGuardrailsForQ(qMeta, liveFields);
    const hasOnline = typeof navigator === 'undefined' || navigator.onLine !== false;

    const checkRow = (ok, label) =>
      `<li><i class="fa-solid ${ok ? 'fa-circle-check' : 'fa-circle'}" style="color:${ok ? '#059669' : '#64748b'};margin-right:6px;"></i>${escHtml(label)}</li>`;

    panel.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
        <strong><i class="fa-solid fa-clipboard-check"></i> Local Self-Check (${analysis.originalWords} original words)</strong>
        <button type="button" class="hh-coach-mini-btn" id="hh-selfcheck-close-btn">Hide</button>
      </div>
      <ul class="hh-selfcheck-list">
        ${checkRow(analysis.originalWords > 0 && !analysis.isPromptEcho, 'Written in your own historical words (not just a starter or repeated question)')}
        ${checkRow(analysis.hasEvidenceOrCausal, analysis.matchedTerms.length > 0 ? `Includes lesson evidence (${analysis.matchedTerms.slice(0, 3).join(', ')})` : 'Includes at least one specific historical detail, date, or causal connective')}
        ${checkRow(!analysis.hasPlaceholder && !analysis.hasDanglingEnding, 'No blank gaps (___) or unfinished sentence endings')}
      </ul>
      ${
        activeScaffold.watchOut
          ? `<div class="hh-selfcheck-watchout"><strong>Watch out:</strong> ${escHtml(activeScaffold.watchOut)}</div>`
          : ''
      }
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-top:8px;">
        <span style="font-size:0.74rem;opacity:0.85;">Works 100% locally on this device &mdash; zero data sent online.</span>
      </div>
    `;
    panel.hidden = false;

    panel.querySelector('#hh-selfcheck-close-btn')?.addEventListener('click', () => {
      panel.hidden = true;
    });
  }

  function renderDockExportList() {
    if (!dockEl) return;
    const listEl = dockEl.querySelector('#hh-dock-export-list');
    if (!listEl) return;
    const qs = getQuestions?.() || [];
    listEl.innerHTML = qs
      .map((q) => {
        const saved = readSavedFieldsForQ(q);
        const analysis = computeGuardrailsForQ(q, saved, []);
        let badgeCls = 'is-empty';
        let badgeTxt = 'Not started';
        if (analysis.status === 'ready') {
          badgeCls = 'is-ready';
          badgeTxt = `Ready (${analysis.originalWords}w)`;
        } else if (analysis.status === 'early_draft') {
          badgeCls = 'is-amber';
          badgeTxt = `Early Draft (${analysis.originalWords}w)`;
        } else if (analysis.status === 'starter_only' || analysis.status === 'needs_fix') {
          badgeCls = 'is-amber';
          badgeTxt = 'Needs your own words';
        }
        return `
          <button type="button" class="hh-dock-export-item" data-jump-q="${escHtml(q.questionId)}">
            <div style="min-width:0;">
              <div style="font-size:0.78rem;font-weight:800;">${escHtml(q.questionLabel)}</div>
              <div style="font-size:0.72rem;opacity:0.8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:250px;">${escHtml(q.questionText)}</div>
            </div>
            <span class="hh-export-status-pill ${badgeCls}">${escHtml(badgeTxt)}</span>
          </button>
        `;
      })
      .join('');

    listEl.querySelectorAll('.hh-dock-export-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetId = btn.dataset.jumpQ;
        if (targetId) openQuestion(targetId);
      });
    });

    const meta = getPupilMeta?.() || { name: '', className: '' };
    const nIn = dockEl.querySelector('#hh-dock-pupil-name');
    const cIn = dockEl.querySelector('#hh-dock-pupil-class');
    if (nIn && nIn.value !== meta.name) nIn.value = meta.name || '';
    if (cIn && cIn.value !== meta.className) cIn.value = meta.className || '';
  }

  function showTab(tabName) {
    if (!dockEl) return;
    if (tabName === 'export' && !dockEl.hidden && activeQId && !isHydratingQuestion) {
      persistCurrentDraft();
    }
    activeTab = tabName === 'export' ? 'export' : 'write';
    const writeView = dockEl.querySelector('#hh-dock-write-view');
    const exportView = dockEl.querySelector('#hh-dock-export-view');
    const exportBtn = dockEl.querySelector('#hh-dock-tab-export');

    if (writeView) writeView.hidden = activeTab !== 'write';
    if (exportView) exportView.hidden = activeTab !== 'export';
    if (exportBtn) exportBtn.classList.toggle('is-active', activeTab === 'export');

    if (activeTab === 'export') {
      clearExportNudge();
      renderDockExportList();
    } else {
      clearExportNudge();
    }
  }

  function clearExportNudge() {
    pendingExportAction = null;
    const nudgeEl = dockEl?.querySelector('#hh-dock-export-nudge');
    if (nudgeEl) {
      nudgeEl.hidden = true;
      nudgeEl.innerHTML = '';
    }
  }

  function formatShortQLabel(rawLabel, fallbackIdx) {
    const clean = String(rawLabel || '').replace(/\s*\([^)]*\)\s*/g, '').replace(/^Workbook\s+/i, '').trim();
    return clean || `Question ${fallbackIdx + 1}`;
  }

  function findExportGaps() {
    const qs = (getQuestions?.() || []).filter((q) => q.required !== false);
    const states = qs.map((q, idx) => {
      const saved = readSavedFieldsForQ(q);
      const analysis = computeGuardrailsForQ(q, saved, []);
      return {
        q,
        idx,
        shortLabel: formatShortQLabel(q.questionLabel, idx),
        answered: analysis.originalWords > 0,
      };
    });
    const answeredCount = states.filter((s) => s.answered).length;
    const lastAnsweredIdx = states.reduce((acc, s, i) => (s.answered ? i : acc), -1);
    const skippedInterior = states.filter((s, i) => !s.answered && i < lastAnsweredIdx);
    const missingAll = states.filter((s) => !s.answered);
    return { answeredCount, skippedInterior, missingAll };
  }

  function runGuardedExport(kind, label, callback) {
    if (!callback) return;
    const { answeredCount, skippedInterior, missingAll } = findExportGaps();
    // If nothing is answered yet, or everything required is answered, or pupil already confirmed this action -> export immediately
    if (answeredCount === 0 || missingAll.length === 0 || pendingExportAction === kind) {
      clearExportNudge();
      callback('lesson');
      return;
    }

    const nudgeEl = dockEl?.querySelector('#hh-dock-export-nudge');
    if (!nudgeEl) {
      callback('lesson');
      return;
    }

    pendingExportAction = kind;
    const hasInteriorSkip = skippedInterior.length > 0;
    const highlightItems = hasInteriorSkip ? skippedInterior : missingAll;
    const namesStr = highlightItems.map((item) => item.shortLabel).join(', ');
    const headline = hasInteriorSkip
      ? `Wait — you skipped ${namesStr}!`
      : `Still ${missingAll.length} ${missingAll.length === 1 ? 'item' : 'items'} left to finish`;
    const subtext = hasInteriorSkip
      ? `Want to jump back and complete ${skippedInterior.length === 1 ? 'it' : 'them'} before exporting?`
      : `Unfinished: ${namesStr}. Jump straight there, or export what you have so far.`;

    nudgeEl.innerHTML = `
      <div class="hh-export-nudge-head">
        <i class="fa-solid fa-circle-exclamation" aria-hidden="true"></i>
        <span>${escHtml(headline)}</span>
      </div>
      <p class="hh-export-nudge-copy">${escHtml(subtext)}</p>
      <div class="hh-export-nudge-actions">
        ${highlightItems
          .slice(0, 3)
          .map(
            (item) => `
          <button type="button" class="hh-export-nudge-jump" data-nudge-jump="${escHtml(item.q.questionId)}">
            Jump to ${escHtml(item.shortLabel)}
          </button>`,
          )
          .join('')}
        <button type="button" class="hh-export-nudge-proceed" id="hh-dock-nudge-proceed">
          ${escHtml(label)} anyway
        </button>
      </div>
    `;
    nudgeEl.hidden = false;

    nudgeEl.querySelectorAll('[data-nudge-jump]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-nudge-jump');
        clearExportNudge();
        if (targetId) openQuestion(targetId);
      });
    });

    nudgeEl.querySelector('#hh-dock-nudge-proceed')?.addEventListener('click', () => {
      clearExportNudge();
      callback('lesson');
    });

    try {
      nudgeEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } catch (_) {}
  }

  function wireDockInteractions() {
    if (!dockEl) return;

    dockEl.querySelector('#hh-dock-close-btn')?.addEventListener('click', () => closeDock());
    dockEl.querySelector('#hh-dock-back-write-btn')?.addEventListener('click', () => showTab('write'));
    dockEl.querySelector('#hh-dock-tab-export')?.addEventListener('click', () => {
      showTab(activeTab === 'export' ? 'write' : 'export');
    });

    dockEl.querySelector('#hh-dock-prev-btn')?.addEventListener('click', () => {
      const qs = getQuestions?.() || [];
      const idx = qs.findIndex((q) => q.questionId === activeQId);
      if (idx > 0) openQuestion(qs[idx - 1].questionId);
    });
    dockEl.querySelector('#hh-dock-next-btn')?.addEventListener('click', () => {
      const qs = getQuestions?.() || [];
      const idx = qs.findIndex((q) => q.questionId === activeQId);
      if (idx >= 0 && idx < qs.length - 1) openQuestion(qs[idx + 1].questionId);
    });
    dockEl.querySelector('#hh-dock-q-select')?.addEventListener('change', (e) => {
      if (e.target.value) openQuestion(e.target.value);
    });

    dockEl.querySelectorAll('.hh-tier-btn').forEach((btn) => {
      btn.addEventListener('click', () => setTierDrawer(btn.dataset.tier));
    });

    dockEl.querySelector('#hh-prefix-clear-btn')?.addEventListener('click', () => {
      const chip = dockEl.querySelector('#hh-locked-prefix-chip');
      const txt = dockEl.querySelector('#hh-locked-prefix-text');
      if (chip) chip.hidden = true;
      if (txt) txt.textContent = '';
      persistCurrentDraft();
      dockEl.querySelector('#hh-dock-textarea')?.focus({ preventScroll: true });
    });

    const ta = dockEl.querySelector('#hh-dock-textarea');
    if (ta) {
      ta.addEventListener('input', () => {
        persistCurrentDraft();
      });
      ta.addEventListener('blur', () => {
        persistCurrentDraft();
      });
    }

    // Export tab bindings
    const nIn = dockEl.querySelector('#hh-dock-pupil-name');
    const cIn = dockEl.querySelector('#hh-dock-pupil-class');
    const syncMeta = () => {
      savePupilMeta?.({ name: nIn?.value || '', className: cIn?.value || '' });
      const bottomN = document.getElementById('hh-laptop-pupil-name');
      const bottomC = document.getElementById('hh-laptop-pupil-class');
      if (bottomN && nIn) bottomN.value = nIn.value;
      if (bottomC && cIn) bottomC.value = cIn.value;
    };
    nIn?.addEventListener('input', syncMeta);
    cIn?.addEventListener('input', syncMeta);

    dockEl.querySelector('#hh-dock-btn-print')?.addEventListener('click', () =>
      runGuardedExport('print', 'Print', onPrintExport),
    );
    dockEl.querySelector('#hh-dock-btn-copy')?.addEventListener('click', () =>
      runGuardedExport('copy', 'Copy', onCopyExport),
    );
    dockEl.querySelector('#hh-dock-btn-word')?.addEventListener('click', () =>
      runGuardedExport('word', 'Download Word', onWordExport),
    );
    dockEl.querySelector('#hh-dock-btn-backup')?.addEventListener('click', () => onBackupJson?.());
    dockEl.querySelector('#hh-dock-disable-typing-btn')?.addEventListener('click', () => {
      onDisableTypingMode?.();
    });
    dockEl.querySelector('#hh-dock-export-disable-btn')?.addEventListener('click', () => {
      onDisableTypingMode?.();
    });

    if (!escBound) {
      escBound = true;
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !e.defaultPrevented && dockEl && !dockEl.hidden) {
          closeDock({ restoreFocus: true });
        }
      });
    }

    if (!lifecycleBound && typeof window !== 'undefined') {
      lifecycleBound = true;
      const flushOnLeave = () => {
        if (dockEl && !dockEl.hidden && activeQId && !isHydratingQuestion) {
          persistCurrentDraft();
        }
      };
      window.addEventListener('pagehide', flushOnLeave);
      window.addEventListener('beforeunload', flushOnLeave);
    }
  }

  async function openQuestion(questionId, { triggerEl, openExport = false } = {}) {
    const qs = getQuestions?.() || [];
    if (qs.length === 0) return;

    const qMeta = qs.find((q) => q.questionId === questionId) || qs[0];
    const qIdx = qs.indexOf(qMeta);

    // Flush any active question synchronously BEFORE switching activeQId or DOM fields
    if (dockEl && !dockEl.hidden && activeQId && !isHydratingQuestion) {
      persistCurrentDraft();
    }
    clearExportNudge();

    isHydratingQuestion = true;
    const seq = ++openSeq;
    activeQId = qMeta.questionId;
    if (triggerEl) lastTriggerBtn = triggerEl;
    else if (triggerPillsByQId.has(qMeta.questionId)) lastTriggerBtn = triggerPillsByQId.get(qMeta.questionId);

    const dock = ensureDockElement();
    if (!dock) {
      isHydratingQuestion = false;
      return;
    }

    // Populate dropdown selector & prev/next state
    const sel = dock.querySelector('#hh-dock-q-select');
    if (sel) {
      sel.innerHTML = qs
        .map((q) => `<option value="${escHtml(q.questionId)}">${escHtml(q.questionLabel)}</option>`)
        .join('');
      sel.value = qMeta.questionId;
    }
    const prevBtn = dock.querySelector('#hh-dock-prev-btn');
    const nextBtn = dock.querySelector('#hh-dock-next-btn');
    if (prevBtn) prevBtn.disabled = qIdx <= 0;
    if (nextBtn) nextBtn.disabled = qIdx >= qs.length - 1;

    // Resolve live question text from DOM first so edited Stage/Exam questions update prompts & starters immediately
    const liveQuestionText = String(
      qMeta?.anchorEl?.querySelector?.('.stage-banner-question, .wb-stem-preview')?.textContent ||
        qMeta?.questionText ||
        '',
    )
      .replace(/\s+/g, ' ')
      .trim();
    if (liveQuestionText && liveQuestionText !== qMeta.questionText) {
      qMeta.questionText = liveQuestionText;
    }

    // Question prompt
    const badgeEl = dock.querySelector('#hh-dock-q-badge');
    const qTextEl = dock.querySelector('#hh-dock-q-text');
    if (badgeEl) badgeEl.textContent = qMeta.questionLabel;
    if (qTextEl) qTextEl.textContent = liveQuestionText || qMeta.questionText;

    // Auto-reset all 3 helper tiers + self-check panels to State 0 on question switch
    setTierDrawer(null);
    const selfPanel = dock.querySelector('#hh-selfcheck-panel');
    if (selfPanel) {
      selfPanel.hidden = true;
      selfPanel.innerHTML = '';
    }
    const trapEl = dock.querySelector('#hh-ocr-trap-alert');
    if (trapEl) {
      trapEl.hidden = true;
      trapEl.innerHTML = '';
    }

    // Synchronously restore BOTH textarea & locked starter BEFORE async scaffold fetch so old state never leaks
    const ctx = getContext?.() || {};
    const isOcr = detectExamBoardId(ctx.unitId, ctx.unitData) === 'OCR_J198';
    const saved = readSavedFieldsForQ(qMeta);
    const ta = dock.querySelector('#hh-dock-textarea');
    if (ta) {
      ta.value = saved.pupilText;
      ta.placeholder =
        isOcr && qMeta.questionType === 'exam'
          ? 'Draft your answer here — place short direct quotes from the ancient source inside "quotation marks"...'
          : 'Write your answer in your own words...';
    }
    const prefixChip = dock.querySelector('#hh-locked-prefix-chip');
    const prefixTxt = dock.querySelector('#hh-locked-prefix-text');
    if (prefixChip && prefixTxt) {
      if (saved.lockedPrefix) {
        prefixTxt.textContent = saved.lockedPrefix.trim();
        prefixChip.hidden = false;
      } else {
        prefixTxt.textContent = '';
        prefixChip.hidden = true;
      }
    }

    const isKs2 = isKs2ActiveContext(ctx.unitId, ctx.unitData);
    activeScaffold = await buildStageScaffoldData(qMeta, ctx, isKs2);
    if (seq !== openSeq) return;
    renderScaffoldDrawers(activeScaffold);
    updateWriteViewUI(qMeta, saved);
    isHydratingQuestion = false;

    const wasOpen = Boolean(dockEl && !dockEl.hidden);

    // Reveal non-occluding dock
    dock.hidden = false;
    dock.inert = false;
    document.body.classList.add('hh-writing-dock-open');
    showTab(openExport ? 'export' : 'write');

    // Sync left-hand scroll & highlight without unnecessary jump/jitter when already in view
    highlightLeftTarget(qMeta.questionId, qMeta.anchorEl);
    if (qMeta.anchorEl && !openExport) {
      if (qMeta.anchorEl.tagName === 'DETAILS') qMeta.anchorEl.open = true;
      requestAnimationFrame(() => {
        try {
          const rect = qMeta.anchorEl.getBoundingClientRect();
          if (rect.top < 48 || rect.top > 240) {
            qMeta.anchorEl.scrollIntoView({
              behavior: wasOpen ? 'smooth' : 'instant',
              block: 'start',
            });
          }
        } catch (_) {}
      });
    }

    if (!openExport && ta) {
      setTimeout(() => {
        if (dockEl?.hidden || seq !== openSeq) return;
        try {
          ta.focus({ preventScroll: true });
        } catch (_) {
          ta.focus();
        }
      }, 60);
    }
    syncTriggerPills();
  }

  function closeDock({ restoreFocus = false } = {}) {
    if (dockEl && !dockEl.hidden && activeQId && !isHydratingQuestion) {
      persistCurrentDraft();
    }
    clearExportNudge();
    openSeq += 1;
    isHydratingQuestion = false;
    if (dockEl) {
      dockEl.hidden = true;
      dockEl.inert = true;
    }
    document.body?.classList.remove('hh-writing-dock-open');
    clearLeftHighlight();
    if (restoreFocus && lastTriggerBtn && document.body.contains(lastTriggerBtn)) {
      try {
        lastTriggerBtn.focus({ preventScroll: true });
      } catch (_) {}
    }
  }

  function registerTriggerPill(qId, pillEl) {
    triggerPillsByQId.set(qId, pillEl);
    syncTriggerPills();
  }

  function clearTriggers() {
    triggerPillsByQId.clear();
    activeQId = null;
    isHydratingQuestion = false;
    openSeq += 1;
  }

  function toggleOrOpen({ openExport = false } = {}) {
    if (dockEl && !dockEl.hidden) {
      if (openExport && activeTab !== 'export') {
        showTab('export');
      } else {
        closeDock({ restoreFocus: true });
      }
      return;
    }
    const qs = getQuestions?.() || [];
    if (qs.length > 0) {
      openQuestion(activeQId || qs[0].questionId, { openExport });
    }
  }

  return {
    registerTriggerPill,
    clearTriggers,
    syncTriggerPills,
    openQuestion,
    openExportTab: () => toggleOrOpen({ openExport: true }),
    toggleOrOpen,
    closeDock,
    isOpen: () => Boolean(dockEl && !dockEl.hidden),
  };
}
