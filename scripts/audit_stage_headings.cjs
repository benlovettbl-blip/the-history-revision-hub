#!/usr/bin/env node
/**
 * scripts/audit_stage_headings.cjs
 *
 * Read-Only Stage Heading & Workbook Anchor Auditor ($0.00 TTS)
 *
 * Scans data/*.json (all unit files, excluding *_spec.json, manifests, registries)
 * and checks every narrative_blocks[i], workbook_stages[i], and causal_domino_spine.stages[i]
 * for:
 *   1. Placeholder headings (HARD ERROR): "Stage 5 Milestone", "Placeholder", "Untitled", TBD/TODO.
 *   2. Bloated / Melodramatic Colon Hooks (HARD ERROR): block.title > 58 chars (after date
 *      stripping) containing ':' where workbook_stages[i].title is shorter & colon-free.
 *   3. Orphan Proper Nouns / Named Entities (ADVISORY WARN, or HARD ERROR with --strict-entities):
 *      Specific named people, places, units, films, acts, or foreign terms in block.title /
 *      workbook_stages[i].title that do not appear anywhere in that block's narrative prose.
 *   4. Leading/trailing date clutter (INFO): Titles that duplicate stage.date.
 *
 * Usage:
 *   node scripts/audit_stage_headings.cjs
 *   node scripts/audit_stage_headings.cjs --unit=weimar_nazi_germany
 *   node scripts/audit_stage_headings.cjs --unit=weimar_nazi_germany --strict --strict-entities
 *   node scripts/audit_stage_headings.cjs --strict
 *   node scripts/audit_stage_headings.cjs --json
 */

'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');

const args = process.argv.slice(2);
const isJson = args.includes('--json');
const isStrict = args.includes('--strict');
const isStrictEntities = args.includes('--strict-entities');
const unitArg = args.find((a) => a.startsWith('--unit='));
const filterUnit = unitArg ? unitArg.split('=')[1].trim() : null;

const PLACEHOLDER_RX = /^(?:stage\s*\d+\b|act\s*\d+\b\s*$)|(?:\bplaceholder\b|\buntitled\b|\btbd\b|\btodo\b|\bmilestone$)/i;
const LEADING_DATE_RX = /^(?:c\.\s*)?(?:\d{1,2}\s+(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+)?(?:AD\s+|BC\s+)?\d[\d,]*s?(?:st|nd|rd|th)?(?:\s*(?:BC|BCE|AD|CE))?(?:\s*[–-]\s*(?:Present|Today|(?:c\.\s*)?(?:\d{1,2}\s+)?(?:January|February|March|April|May|June|July|August|September|October|November|December)(?:\s+\d{2,4})?|(?:c\.\s*)?(?:AD\s+|BC\s+)?\d[\d,]*s?(?:st|nd|rd|th)?)(?:\s*(?:BC|BCE|AD|CE))?)?(?:\s+Century(?:\s+(?:BC|BCE|AD|CE))?)?\s*:\s+/i;

// Common English words, historical concept labels, and generic heading nouns that are
// legitimately used to summarize prose even when the exact word isn't repeated verbatim.
const COMMON_HEADING_WORDS = new Set([
  'the', 'and', 'for', 'with', 'from', 'into', 'over', 'under', 'after', 'before', 'between',
  'through', 'against', 'about', 'across', 'along', 'amid', 'among', 'around', 'away', 'back',
  'down', 'during', 'from', 'near', 'next', 'only', 'open', 'other', 'out', 'past', 'same',
  'some', 'still', 'such', 'than', 'that', 'their', 'them', 'then', 'there', 'these', 'they',
  'this', 'those', 'toward', 'towards', 'until', 'upon', 'what', 'when', 'where', 'which',
  'while', 'white', 'whole', 'whose', 'will', 'with', 'within', 'without', 'world', 'your',
  'also', 'both', 'each', 'even', 'every', 'first', 'second', 'third', 'fourth', 'fifth',
  'early', 'late', 'high', 'deep', 'long', 'short', 'wide', 'dark', 'hard', 'soft', 'true',
  'false', 'real', 'full', 'half', 'main', 'major', 'minor', 'mass', 'vast', 'weak', 'strong',
  'poor', 'rich', 'free', 'fair', 'last', 'final', 'total', 'dual', 'grand', 'great', 'giant',
  'small', 'tiny', 'young', 'older', 'ancient', 'early', 'modern', 'later', 'inner', 'outer',
  'upper', 'lower', 'east', 'west', 'north', 'south', 'eastern', 'western', 'northern', 'southern',
  'central', 'global', 'local', 'rural', 'urban', 'royal', 'regal', 'civil', 'legal', 'moral',
  'social', 'naval', 'equal', 'rival', 'secret', 'public', 'shadow', 'hidden', 'broken', 'failed',
  'rising', 'falling', 'living', 'dying', 'dead', 'lost', 'found', 'saved', 'built', 'born',
  'stage', 'act', 'part', 'key', 'case', 'study', 'view', 'side', 'path', 'road', 'way', 'end',
  'age', 'era', 'time', 'year', 'years', 'day', 'days', 'century', 'decade', 'month', 'night',
  'morning', 'spring', 'summer', 'autumn', 'winter', 'jan', 'feb', 'mar', 'apr', 'may', 'jun',
  'jul', 'aug', 'sep', 'sept', 'oct', 'nov', 'dec', 'january', 'february', 'march', 'april',
  'june', 'july', 'august', 'september', 'october', 'november', 'december', 'today', 'present',
  // Historical category & synthesis nouns
  'rise', 'fall', 'birth', 'death', 'origin', 'origins', 'cause', 'causes', 'effect', 'effects',
  'impact', 'legacy', 'result', 'results', 'outcome', 'outcomes', 'change', 'changes', 'shift',
  'shifts', 'growth', 'decline', 'crisis', 'crises', 'collapse', 'recovery', 'boom', 'bust',
  'crash', 'slump', 'reform', 'reforms', 'rebellion', 'revolt', 'uprising', 'rising', 'mutiny',
  'revolution', 'revolutionary', 'counter', 'reaction', 'backlash', 'division', 'divisions',
  'divide', 'split', 'clash', 'clashes', 'conflict', 'conflicts', 'struggle', 'battle', 'siege',
  'campaign', 'offensive', 'retreat', 'defeat', 'victory', 'triumph', 'disaster', 'tragedy',
  'failure', 'success', 'breakthrough', 'setback', 'turning', 'point', 'points', 'spark',
  'trigger', 'roots', 'foundations', 'architecture', 'design', 'system', 'systems', 'model',
  'policy', 'policies', 'strategy', 'tactics', 'doctrine', 'theory', 'theories', 'belief',
  'beliefs', 'idea', 'ideas', 'ideal', 'ideals', 'vision', 'myth', 'myths', 'legend', 'propaganda',
  'control', 'power', 'authority', 'rule', 'reign', 'order', 'regime', 'state', 'nation',
  'empire', 'kingdom', 'dynasty', 'republic', 'democracy', 'dictatorship', 'monarchy', 'autocracy',
  'tyranny', 'terror', 'repression', 'oppression', 'persecution', 'censorship', 'surveillance',
  'resistance', 'opposition', 'dissent', 'protest', 'protests', 'boycott', 'strike', 'strikes',
  'unrest', 'chaos', 'turmoil', 'panic', 'fear', 'anger', 'fury', 'hatred', 'distrust', 'hope',
  'hopes', 'dream', 'dreams', 'promise', 'promises', 'threat', 'threats', 'danger', 'risk',
  'war', 'wars', 'peace', 'truce', 'treaty', 'treaties', 'pact', 'accord', 'accords', 'alliance',
  'alliances', 'coalition', 'agreement', 'summit', 'conference', 'congress', 'council', 'assembly',
  'parliament', 'senate', 'court', 'courts', 'trial', 'trials', 'justice', 'injustice', 'bias',
  'law', 'laws', 'act', 'acts', 'bill', 'edict', 'decree', 'charter', 'code', 'statute', 'rights',
  'freedom', 'liberty', 'equality', 'slavery', 'abolition', 'emancipation', 'suffrage', 'vote',
  'votes', 'election', 'elections', 'campaign', 'rally', 'rallies', 'march', 'marches', 'parade',
  'coup', 'putsch', 'plot', 'plots', 'conspiracy', 'assassination', 'assassinations', 'murder',
  'killings', 'massacre', 'bloodbath', 'purge', 'purges', 'arrest', 'arrests', 'execution',
  'executions', 'prison', 'exile', 'escape', 'flight', 'return', 'arrival', 'departure', 'entry',
  'exit', 'expansion', 'conquest', 'annexation', 'invasion', 'occupation', 'partition', 'border',
  'borders', 'frontier', 'frontiers', 'colony', 'colonies', 'colonial', 'imperial', 'imperialism',
  'trade', 'commerce', 'wealth', 'gold', 'silver', 'money', 'currency', 'debt', 'debts', 'loan',
  'loans', 'tax', 'taxes', 'taxation', 'budget', 'finance', 'finances', 'financial', 'economy',
  'economic', 'economies', 'industry', 'industrial', 'factory', 'factories', 'labour', 'labor',
  'work', 'worker', 'workers', 'wage', 'wages', 'jobs', 'unemployment', 'poverty', 'hunger',
  'famine', 'bread', 'food', 'housing', 'health', 'disease', 'plague', 'medicine', 'medical',
  'surgery', 'surgical', 'hospital', 'hospitals', 'science', 'scientific', 'technology',
  'education', 'school', 'schools', 'learning', 'knowledge', 'culture', 'cultural', 'society',
  'societal', 'family', 'families', 'women', 'woman', 'youth', 'children', 'child', 'people',
  'citizens', 'workers', 'peasants', 'farmers', 'merchants', 'traders', 'soldiers', 'troops',
  'army', 'armies', 'navy', 'fleet', 'fleets', 'military', 'police', 'guards', 'rebels', 'leaders',
  'leadership', 'rulers', 'elites', 'nobles', 'lords', 'barons', 'kings', 'queens', 'princes',
  'emperors', 'popes', 'bishops', 'priests', 'monks', 'clergy', 'church', 'churches', 'faith',
  'religion', 'religious', 'god', 'gods', 'temple', 'temples', 'holy', 'sacred', 'divine',
  'moral', 'sin', 'soul', 'magic', 'art', 'music', 'film', 'films', 'cinema', 'press', 'media',
  'radio', 'books', 'writing', 'poetry', 'theatre', 'sport', 'games', 'design', 'building',
  'buildings', 'stone', 'iron', 'wood', 'fire', 'water', 'land', 'sea', 'seas', 'river', 'rivers',
  'city', 'cities', 'town', 'towns', 'village', 'villages', 'home', 'homes', 'street', 'streets',
  'house', 'houses', 'palace', 'castle', 'fort', 'wall', 'bridge', 'tower', 'port', 'ports',
  'ship', 'ships', 'rail', 'road', 'roads', 'mine', 'mines', 'oil', 'coal', 'steel', 'grain',
  'cotton', 'salt', 'silk', 'paper', 'glass', 'blood', 'flags', 'flag', 'banner', 'symbol',
  'symbols', 'voice', 'voices', 'words', 'word', 'speech', 'letter', 'letters', 'source', 'sources',
  'evidence', 'record', 'records', 'debate', 'debates', 'view', 'views', 'challenge', 'challenges',
  'problem', 'problems', 'solution', 'solutions', 'response', 'responses', 'reaction', 'reactions',
  'role', 'roles', 'factor', 'factors', 'reason', 'reasons', 'limit', 'limits', 'limited',
  'nature', 'scale', 'scope', 'pattern', 'patterns', 'continuity', 'progress', 'stagnation',
  'survival', 'endurance', 'identity', 'heritage', 'memory', 'tradition', 'modernity', 'global',
  'network', 'networks', 'route', 'routes', 'voyage', 'journey', 'migration', 'settlement',
  'diplomacy', 'diplomatic', 'foreign', 'domestic', 'internal', 'external', 'political',
  'military', 'national', 'regional', 'international', 'popular', 'elite', 'mass', 'extreme',
  'extremism', 'radical', 'moderate', 'conservative', 'liberal', 'socialist', 'communist',
  'nationalist', 'fascist', 'democratic', 'authoritarian', 'totalitarian', 'constitutional',
  'parliamentary', 'electoral', 'judicial', 'penal', 'criminal', 'crime', 'crimes', 'punishment',
  'enforcement', 'policing', 'prevention', 'treatment', 'treatments', 'care', 'cure', 'cures',
  'diagnosis', 'diagnostic', 'deterrence', 'retribution', 'welfare', 'insurance', 'pension',
  'pensions', 'standard', 'living', 'conditions', 'life', 'lives', 'everyday', 'daily', 'reality',
  'routine', 'workplace', 'showcase', 'campaign', 'showcase', 'rebranding', 'formation',
  'creation', 'building', 'making', 'breaking', 'ending', 'opening', 'closing', 'smashing',
  'crushing', 'winning', 'losing', 'taking', 'giving', 'holding', 'losing', 'seizing', 'forging',
  'shaping', 'facing', 'testing', 'fighting', 'defending', 'attacking', 'striking', 'marching',
  'burning', 'killing', 'banning', 'purging', 'silencing', 'controlling', 'expanding', 'growing',
  'collapsing', 'declining', 'changing', 'turning', 'crossing', 'sailing', 'trading', 'farming',
  'hunting', 'digging', 'carving', 'painting', 'printing', 'broadcasting', 'signing', 'passing',
  'joining', 'leaving', 'fleeing', 'ruling', 'governing', 'leading', 'backing', 'funding',
  'paying', 'selling', 'buying', 'stealing', 'looting', 'taxing', 'bombing', 'shelling', 'gas',
  'guns', 'iron', 'gold', 'new', 'old', 'red', 'black', 'white', 'green', 'blue', 'grey', 'gray',
  'hot', 'cold', 'big', 'bad', 'good', 'best', 'worst', 'more', 'less', 'most', 'very', 'how',
  'why', 'who', 'did', 'was', 'were', 'had', 'has', 'have', 'are', 'not', 'but', 'yet', 'nor',
  'via', 'per', 'pre', 'pro', 'non', 'anti', 'post', 'sub', 'mini', 'neo', 'pan', 'mid',
  // Common nationalities / broad regions / adjectives frequently paraphrased
  'british', 'english', 'scottish', 'welsh', 'irish', 'french', 'german', 'spanish', 'italian',
  'russian', 'soviet', 'american', 'chinese', 'japanese', 'indian', 'african', 'european',
  'asian', 'arab', 'egyptian', 'roman', 'greek', 'persian', 'viking', 'norman', 'saxon', 'anglo',
  'tudor', 'stuart', 'elizabethan', 'victorian', 'medieval', 'classical', 'renaissance',
  'christian', 'catholic', 'protestant', 'puritan', 'islamic', 'muslim', 'jewish', 'aryan',
  'papal', 'biblical', 'feudal', 'monastic', 'cavalry', 'infantry', 'artillery', 'trench',
  'trenches', 'weapon', 'weapons', 'armour', 'armor', 'castle', 'castles', 'manor', 'estate',
  'estates', 'guild', 'guilds', 'charter', 'charters', 'treaty', 'treaties', 'tariff', 'tariffs',
  'embargo', 'blockade', 'reparations', 'inflation', 'hyperinflation', 'depression', 'boom',
  'crash', 'strike', 'lockout', 'union', 'unions', 'guild', 'party', 'parties', 'league',
  'front', 'bloc', 'zone', 'sector', 'camp', 'camps', 'ghetto', 'colony', 'dominion', 'mandate',
  'protectorate', 'caliphate', 'sultanate', 'republic', 'commonwealth', 'federation', 'confederacy',
  'twenties', 'thirties', 'forties', 'fifties', 'sixties', 'seventies', 'eighties', 'nineties',
  'decade', 'decades', 'era', 'eras', 'period', 'phase', 'stage', 'stages', 'step', 'steps',
  'background', 'context', 'overview', 'summary', 'conclusion', 'aftermath', 'consequence',
  'consequences', 'significance', 'importance', 'evaluation', 'assessment', 'comparison',
  'contrast', 'connection', 'connections', 'link', 'links', 'relationship', 'balance', 'tension',
  'tensions', 'dilemma', 'paradox', 'irony', 'compromise', 'consensus', 'stalemate', 'deadlock',
  'breakup', 'breakdown', 'collapse', 'meltdown', 'crisis', 'emergency', 'disaster', 'catastrophe',
  'nightmare', 'miracle', 'golden', 'dark', 'grey', 'bitter', 'fierce', 'brutal', 'harsh', 'deadly',
  'bloody', 'violent', 'peaceful', 'quiet', 'calm', 'silent', 'secret', 'hidden', 'open', 'public',
  'private', 'official', 'illegal', 'legal', 'formal', 'informal', 'forced', 'armed', 'mass',
  'widespread', 'limited', 'partial', 'total', 'absolute', 'supreme', 'final', 'first', 'last',
  'early', 'late', 'mid', 'peak', 'height', 'depth', 'core', 'heart', 'edge', 'edge', 'north',
  'south', 'east', 'west', 'upper', 'lower', 'inner', 'outer', 'greater', 'lesser', 'far', 'near',
  'high', 'low', 'front', 'back', 'side', 'left', 'right', 'middle', 'centre', 'center', 'central',
  'top', 'bottom', 'inside', 'outside', 'beyond', 'behind', 'above', 'below', 'between', 'across',
  'toward', 'towards', 'along', 'into', 'onto', 'upon', 'around', 'through', 'without', 'within',
  'double', 'triple', 'single', 'twin', 'dual', 'shared', 'mutual', 'rival', 'common', 'united',
  'divided', 'split', 'mixed', 'diverse', 'shifting', 'growing', 'falling', 'rising', 'moving',
  'spreading', 'lasting', 'brief', 'swift', 'slow', 'rapid', 'sudden', 'gradual', 'steady',
  'uneven', 'fragile', 'stable', 'unstable', 'secure', 'insecure', 'safe', 'unsafe', 'pure',
  'corrupt', 'unfair', 'unjust', 'harsh', 'severe', 'mild', 'light', 'heavy', 'strict', 'loose',
  'tight', 'direct', 'indirect', 'active', 'passive', 'local', 'native', 'foreign', 'overseas',
  'abroad', 'home', 'domestic', 'rural', 'urban', 'coastal', 'inland', 'island', 'mountain',
  'desert', 'forest', 'valley', 'plain', 'plains', 'steppe', 'marsh', 'harbour', 'harbor',
  'bay', 'gulf', 'strait', 'straits', 'channel', 'canal', 'lake', 'ocean', 'coast', 'shore',
  'hill', 'hills', 'field', 'fields', 'farm', 'farms', 'garden', 'market', 'square', 'hall',
  'house', 'houses', 'room', 'chamber', 'office', 'bureau', 'bank', 'banks', 'fund', 'funds',
  'shop', 'shops', 'port', 'ports', 'dock', 'docks', 'road', 'roads', 'route', 'routes',
  'track', 'rails', 'train', 'ship', 'ships', 'boat', 'boats', 'sail', 'sails', 'steam',
  'horse', 'horses', 'cart', 'car', 'cars', 'plane', 'planes', 'bomb', 'bombs', 'gun', 'guns',
  'rifle', 'sword', 'spear', 'bow', 'shield', 'arrow', 'tank', 'tanks', 'gas', 'mine', 'mines',
  'gold', 'coal', 'iron', 'steel', 'oil', 'wool', 'cloth', 'silk', 'tea', 'sugar', 'spice',
  'spices', 'grain', 'wheat', 'corn', 'rice', 'fish', 'meat', 'wine', 'beer', 'food', 'bread',
  'coin', 'coins', 'note', 'notes', 'book', 'books', 'map', 'maps', 'text', 'texts', 'code',
  'charter', 'plan', 'plans', 'scheme', 'deal', 'pact', 'rule', 'rules', 'test', 'trial',
  'vote', 'poll', 'seat', 'seats', 'tier', 'rank', 'ranks', 'class', 'classes', 'caste', 'tribe',
  'tribes', 'clan', 'clans', 'group', 'groups', 'band', 'bands', 'gang', 'gangs', 'mob', 'crowd',
  'crowds', 'fleet', 'crew', 'army', 'corps', 'unit', 'units', 'force', 'forces', 'wing', 'branch',
  'sector', 'level', 'scale', 'range', 'type', 'types', 'form', 'forms', 'kind', 'kinds', 'part',
  'parts', 'half', 'side', 'sides', 'move', 'moves', 'push', 'pull', 'wave', 'waves', 'flow',
  'tide', 'storm', 'fire', 'fires', 'smoke', 'dust', 'ash', 'snow', 'ice', 'rain', 'flood',
  'heat', 'cold', 'wind', 'sun', 'moon', 'star', 'stars', 'sky', 'earth', 'soil', 'sand', 'rock',
  'wood', 'tree', 'trees', 'leaf', 'seed', 'crop', 'crops', 'herd', 'flock', 'beast', 'dog',
  'wolf', 'lion', 'bear', 'bird', 'bull', 'goat', 'oxen', 'mule', 'camel', 'ship', 'wall',
  'walls', 'gate', 'gates', 'door', 'roof', 'floor', 'arch', 'dome', 'pill', 'ring', 'bell',
  'crown', 'throne', 'sword', 'cross', 'flag', 'seal', 'coin', 'mask', 'jar', 'pot', 'bowl',
  'coin', 'tomb', 'grave', 'bone', 'bones', 'skin', 'face', 'hand', 'hands', 'arm', 'arms',
  'eye', 'eyes', 'head', 'mind', 'soul', 'body', 'heart', 'blood', 'pain', 'ill', 'sick', 'well',
  'dead', 'born', 'life', 'name', 'names', 'title', 'rank', 'post', 'job', 'jobs', 'pay', 'cost',
  'costs', 'price', 'value', 'tax', 'fee', 'rent', 'fine', 'bill', 'debt', 'loan', 'gift', 'bribe',
  'loot', 'gain', 'loss', 'risk', 'harm', 'aid', 'help', 'care', 'cure', 'hope', 'wish', 'plan',
  'goal', 'aim', 'aims', 'task', 'duty', 'oath', 'vow', 'law', 'ban', 'fine', 'rule', 'order',
  'case', 'fact', 'facts', 'news', 'talk', 'call', 'cry', 'song', 'poem', 'tale', 'play', 'show',
  'game', 'race', 'sport', 'work', 'rest', 'meal', 'diet', 'wash', 'bath', 'soap', 'pipe', 'well',
  'pump', 'lamp', 'heat', 'coal', 'fuel', 'wood', 'mill', 'loom', 'iron', 'lead', 'tin', 'zinc',
  'clay', 'lime', 'peat', 'tar', 'wax', 'ink', 'pen', 'seal', 'flag', 'horn', 'drum', 'bell',
  'tent', 'hut', 'huts', 'camp', 'fort', 'keep', 'hall', 'barn', 'shop', 'inn', 'pub', 'club',
  'jail', 'yard', 'park', 'lawn', 'pond', 'well', 'mill', 'farm', 'pier', 'quay', 'lock', 'dam',
  'line', 'rail', 'road', 'path', 'lane', 'way', 'gap', 'pass', 'ford', 'peak', 'edge', 'tip',
  'base', 'core', 'root', 'stem', 'knot', 'link', 'bond', 'tie', 'ties', 'Web', 'web', 'net',
  'ring', 'belt', 'zone', 'area', 'site', 'spot', 'post', 'base', 'seat', 'hold', 'grip', 'rule',
  'sway', 'lead', 'head', 'wing', 'hand', 'aid', 'back', 'push', 'pull', 'drag', 'lift', 'drop',
  'fall', 'rise', 'jump', 'leap', 'step', 'walk', 'run', 'ride', 'sail', 'row', 'fly', 'dig',
  'cut', 'hit', 'beat', 'burn', 'sink', 'hold', 'keep', 'save', 'stop', 'halt', 'end', 'quit',
  'win', 'lose', 'pay', 'buy', 'sell', 'lend', 'owe', 'own', 'give', 'take', 'send', 'get',
  'put', 'set', 'make', 'build', 'grow', 'draw', 'read', 'sing', 'pray', 'weep', 'die', 'live',
  'eat', 'feed', 'hunt', 'fish', 'cook', 'wear', 'show', 'hide', 'seek', 'find', 'meet', 'join',
  'part', 'turn', 'move', 'stay', 'wait', 'rest', 'work', 'help', 'harm', 'hurt', 'kill', 'slay',
  'hang', 'jail', 'free', 'rule', 'vote', 'lead', 'sign', 'pass', 'ban', 'tax', 'fine', 'raid',
  'sack', 'loot', 'burn', 'sink', 'flee', 'rush', 'charge', 'storm', 'march', 'drill', 'arm',
  // Common academic descriptor words seen in titles
  'reopening', 'emergence', 'consolidation', 'stabilisation', 'stabilization', 'restoration',
  'reorganisation', 'reorganization', 'centralisation', 'centralization', 'decentralisation',
  'industrialisation', 'modernisation', 'nazifying', 'nazification', 'militarisation',
  'radicalisation', 'polarisation', 'politicisation', 'colonisation', 'decolonisation',
  'mobilisation', 'demobilisation', 'nationalisation', 'privatisation', 'westernisation',
  'americanisation', 'indoctrinating', 'indoctrination', 'compliance', 'conformity',
  'grumbling', 'expropriation', 'evacuation', 'emigration', 'immigration', 'segregation',
  'integration', 'desegregation', 'assimilation', 'discrimination', 'exploitation',
  'subjugation', 'subordination', 'marginalisation', 'exclusion', 'inclusion', 'containment',
  'appeasement', 'détente', 'detente', 'brinkmanship', 'escalation', 'standoff', 'stalemate',
  'capitulation', 'surrender', 'armistice', 'abdication', 'accession', 'succession',
  'coronation', 'annexation', 'disillusionment', 'discontent', 'grievances', 'grievance',
  'repercussions', 'consequence', 'implications', 'perspectives', 'interpretation',
  'interpretations', 'historiography', 'significance', 'assessment', 'framework', 'structure',
  'features', 'characteristics', 'achievements', 'weaknesses', 'strengths', 'limitations',
  'pressures', 'constraints', 'vulnerabilities', 'opportunities', 'obstacles', 'barriers',
  'incentives', 'motives', 'motivations', 'ambitions', 'intentions', 'objectives', 'priorities',
  'methods', 'mechanisms', 'instruments', 'measures', 'initiatives', 'programmes', 'programs',
  'projects', 'enterprises', 'operations', 'interventions', 'expeditions', 'negotiations',
  'concessions', 'sanctions', 'restrictions', 'regulations', 'controls', 'quotas', 'levies',
  'subsidies', 'grants', 'investments', 'speculation', 'bankruptcy', 'defaults', 'shortages',
  'surpluses', 'harvests', 'harvest', 'drought', 'floods', 'epidemics', 'outbreaks', 'outbreak',
  'mortality', 'sanitation', 'hygiene', 'vaccination', 'inoculation', 'anatomy', 'physiology',
  'humours', 'humors', 'humoral', 'equilibrium', 'miasma', 'infection', 'infections', 'surgery',
  'anaesthetics', 'antiseptics', 'aseptic', 'antibiotics', 'genomics', 'genetics', 'lifestyle',
  'rationality', 'superstition', 'intercession', 'pilgrimage', 'relics', 'miracles', 'astrology',
  'zodiac', 'university', 'universities', 'training', 'apprenticeship', 'guilds', 'printing',
  'literacy', 'scholarship', 'humanism', 'enlightenment', 'romanticism', 'modernism', 'modernist',
  'realism', 'degenerate', 'censorship', 'propaganda', 'broadcast', 'showcase', 'spectacle',
  'architecture', 'functional', 'innovation', 'innovations', 'inventions', 'invention',
  'discoveries', 'discovery', 'engineering', 'craftwork', 'metalwork', 'pottery', 'textiles',
  'weaving', 'navigation', 'astronomy', 'mathematics', 'geometry', 'alchemy', 'optics',
  'merchant', 'caravan', 'caravans', 'brokerage', 'banking', 'currency', 'coinage', 'barter',
  'tribute', 'plunder', 'ransom', 'booty', 'fealty', 'homage', 'vassalage', 'serfdom', 'peasantry',
  'gentry', 'aristocracy', 'nobility', 'burghers', 'artisan', 'artisans', 'paupers', 'vagrants',
  'outlaws', 'bandits', 'pirates', 'corsairs', 'settlers', 'pioneers', 'homesteaders', 'ranchers',
  'cowboys', 'miners', 'loggers', 'convicts', 'refugees', 'migrants', 'immigrants', 'emigrants',
  'veterans', 'reservists', 'conscripts', 'volunteers', 'mercenaries', 'paramilitaries',
  'paramilitary', 'partisans', 'insurgents', 'guerrillas', 'informers', 'informer', 'spies',
  'informants', 'collaborators', 'bystanders', 'perpetrators', 'victims', 'survivors', 'martyrs',
  'heroes', 'villains', 'rivals', 'allies', 'enemies', 'foes', 'partners', 'clients', 'patrons',
  'subjects', 'taxpayers', 'voters', 'readers', 'audiences', 'viewers', 'listeners', 'witnesses',
  'chroniclers', 'historians', 'archaeologists', 'scientists', 'engineers', 'doctors', 'surgeons',
  'physicians', 'apothecaries', 'healers', 'nurses', 'midwives', 'chemists', 'biologists',
  'philosophers', 'scholars', 'writers', 'authors', 'poets', 'artists', 'painters', 'sculptors',
  'architects', 'directors', 'actors', 'musicians', 'composers', 'journalists', 'editors',
  'preachers', 'reformers', 'activists', 'suffragettes', 'suffragists', 'abolitionists',
  'unionists', 'strikers', 'demonstrators', 'protesters', 'rioters', 'mutineers', 'deserters',
  'conspirators', 'assassins', 'terrorists', 'extremists', 'radicals', 'moderates', 'royalist',
  'royalists', 'monarchist', 'monarchists', 'republican', 'republicans', 'democrat', 'democrats',
  'socialist', 'socialists', 'communist', 'communists', 'fascist', 'fascists', 'nazi', 'nazis',
  'imperialist', 'nationalist', 'nationalists', 'separatist', 'unionist', 'loyalist', 'patriot',
  'patriots', 'pacifist', 'pacifists', 'dissident', 'dissidents', 'heretic', 'heretics', 'martyr',
  'prophets', 'prophet', 'apostles', 'disciples', 'saints', 'saint', 'abbots', 'abbess',
  'cardinals', 'archbishops', 'rectors', 'vicars', 'chaplains', 'missionaries', 'crusaders',
  'pilgrims', 'scribes', 'magistrates', 'sheriffs', 'constables', 'watchmen', 'detectives',
  'judges', 'juries', 'jury', 'lawyers', 'barristers', 'attorneys', 'prosecutors', 'defendants',
  'witnesses', 'bailiffs', 'wardens', 'executioners', 'officers', 'generals', 'admirals',
  'marshals', 'commanders', 'captains', 'lieutenants', 'sergeants', 'corporals', 'privates',
  'sailors', 'marines', 'pilots', 'airmen', 'knights', 'squires', 'archers', 'pikemen', 'musketeers',
  'dragoon', 'dragoons', 'chancellors', 'ministers', 'premiers', 'presidents', 'governors',
  'mayors', 'aldermen', 'senators', 'deputies', 'envoys', 'ambassadors', 'consuls', 'consul',
  'regents', 'regent', 'viziers', 'satraps', 'pharaohs', 'caesars', 'sultans', 'caliphs', 'khans',
  'shoguns', 'tsars', 'kaisers', 'fuehrer', 'fuhrer', 'dukes', 'earls', 'barons', 'counts',
  'viscounts', 'marquess', 'lords', 'ladies', 'sir', 'dame', 'prince', 'princess', 'princesses',
  'duke', 'earl', 'baron', 'count', 'lord', 'lady', 'king', 'queen', 'emperor', 'empress',
  'pharaoh', 'pope', 'bishop', 'cardinal', 'general', 'admiral', 'colonel', 'captain', 'major',
  'chancellor', 'minister', 'president', 'governor', 'mayor', 'senator', 'consul', 'judge',
  'saint', 'brother', 'father', 'mother', 'sister', 'son', 'daughter', 'wife', 'husband',
  'heir', 'heirs', 'successor', 'successors', 'rival', 'rivals', 'ally', 'enemy', 'hero',
  'villain', 'giant', 'master', 'masters', 'servant', 'servants', 'slave', 'slaves', 'serf',
  'serfs', 'peasant', 'peasantry', 'yeoman', 'artisan', 'apprentice', 'merchant', 'banker',
  'broker', 'dealer', 'trader', 'agent', 'agents', 'chief', 'chiefs', 'elder', 'elders',
  'warrior', 'warriors', 'hunter', 'hunters', 'farmer', 'farmers', 'builder', 'builders',
  'maker', 'makers', 'miner', 'miners', 'sailor', 'sailors', 'worker', 'owner', 'owners',
  'landlord', 'landlords', 'tenant', 'tenants', 'citizen', 'voter', 'taxpayer', 'member',
  'members', 'youth', 'boys', 'girls', 'men', 'women', 'child', 'infant', 'baby', 'adult',
  'couple', 'crowd', 'group', 'party', 'team', 'clan', 'tribe', 'band', 'host', 'horde',
  'mob', 'gang', 'ring', 'cell', 'club', 'guild', 'order', 'house', 'line', 'branch', 'wing',
  'arm', 'leg', 'eye', 'ear', 'lip', 'jaw', 'rib', 'hip', 'toe', 'finger', 'hair', 'beard',
  'voice', 'tone', 'mood', 'mind', 'will', 'soul', 'fate', 'luck', 'doom', 'ruin', 'glory',
  'pride', 'shame', 'guilt', 'blame', 'fault', 'sin', 'crime', 'vice', 'virtue', 'honour',
  'honor', 'grace', 'mercy', 'pity', 'grief', 'pain', 'hurt', 'wound', 'scar', 'fear', 'dread',
  'awe', 'joy', 'hope', 'love', 'hate', 'rage', 'fury', 'wrath', 'scorn', 'envy', 'greed',
  'lust', 'zeal', 'faith', 'trust', 'doubt', 'worry', 'shock', 'alarm', 'panic', 'calm',
  'silence', 'noise', 'sound', 'echo', 'glow', 'flash', 'blaze', 'spark', 'smoke', 'mist',
  'fog', 'dust', 'mud', 'clay', 'sand', 'snow', 'ice', 'frost', 'rain', 'hail', 'wind',
  'gale', 'storm', 'flood', 'drought', 'quake', 'fire', 'heat', 'cold', 'dark', 'shade',
  'light', 'dawn', 'dusk', 'noon', 'night', 'day', 'week', 'month', 'year', 'age', 'era',
  // Common adjectives/verbs in titles that may be paraphrased
  'aborted', 'accused', 'adopted', 'allied', 'altered', 'ancient', 'angry', 'armed', 'bare',
  'bold', 'brave', 'brief', 'bright', 'broad', 'calm', 'cheap', 'chief', 'civil', 'clean',
  'clear', 'close', 'cold', 'cool', 'core', 'cruel', 'dark', 'dead', 'dear', 'deep', 'dense',
  'dirty', 'dread', 'dry', 'dull', 'each', 'east', 'easy', 'empty', 'equal', 'evil', 'exact',
  'extra', 'faint', 'fair', 'false', 'famed', 'fast', 'fatal', 'fierce', 'fine', 'firm',
  'flat', 'fond', 'foul', 'free', 'fresh', 'front', 'full', 'glad', 'good', 'grand', 'grave',
  'gray', 'great', 'green', 'grey', 'grim', 'gross', 'hard', 'harsh', 'heavy', 'high', 'holy',
  'hot', 'huge', 'humble', 'ideal', 'idle', 'ill', 'inner', 'iron', 'just', 'keen', 'kind',
  'known', 'large', 'last', 'late', 'lazy', 'lean', 'left', 'legal', 'less', 'level', 'light',
  'like', 'live', 'local', 'lone', 'long', 'loose', 'loud', 'low', 'loyal', 'lucky', 'mad',
  'main', 'male', 'many', 'mass', 'mean', 'meek', 'mere', 'mild', 'mini', 'minor', 'mixed',
  'mock', 'moral', 'more', 'most', 'much', 'mute', 'near', 'neat', 'new', 'next', 'nice',
  'noble', 'none', 'north', 'odd', 'old', 'only', 'open', 'oral', 'other', 'outer', 'oval',
  'over', 'own', 'pale', 'past', 'peak', 'petty', 'plain', 'poor', 'prime', 'prior', 'proud',
  'pure', 'quick', 'quiet', 'rare', 'rash', 'raw', 'ready', 'real', 'rear', 'red', 'rich',
  'right', 'rigid', 'ripe', 'rival', 'rough', 'round', 'royal', 'rude', 'rural', 'sad', 'safe',
  'same', 'sane', 'scant', 'scarce', 'sharp', 'sheer', 'short', 'shrill', 'shut', 'shy',
  'sick', 'side', 'sly', 'small', 'smart', 'smooth', 'sober', 'soft', 'sole', 'solid', 'some',
  'sore', 'sorry', 'sound', 'sour', 'south', 'spare', 'steep', 'stern', 'stiff', 'still',
  'stout', 'strict', 'strong', 'stuck', 'sure', 'sweet', 'swift', 'tall', 'tame', 'tart',
  'taut', 'tense', 'thick', 'thin', 'third', 'tight', 'tiny', 'tired', 'top', 'total', 'tough',
  'true', 'twin', 'ugly', 'ultra', 'upper', 'urban', 'used', 'usual', 'utter', 'vague', 'vain',
  'valid', 'vast', 'very', 'vile', 'vital', 'vivid', 'void', 'warm', 'weak', 'weary', 'weird',
  'west', 'wet', 'white', 'whole', 'wicked', 'wide', 'wild', 'wise', 'worn', 'worse', 'worst',
  'worth', 'wrong', 'young',
  // Common nouns/concepts used metaphorically or as thematic umbrellas
  'eclipses', 'shadow', 'shadows', 'threshold', 'crossroads', 'watershed', 'milestone',
  'milestones', 'blueprint', 'foundation', 'architecture', 'machinery', 'engine', 'motor',
  'lever', 'levers', 'catalyst', 'catalysts', 'spark', 'ignite', 'ignites', 'ignition',
  'aftershock', 'aftershocks', 'ripple', 'ripples', 'fallout', 'echoes', 'verdict', 'reckoning',
  'showdown', 'standoff', 'tightrope', 'gamble', 'gambit', 'bargain', 'truce', 'stalemate',
  'quagmire', 'trap', 'snare', 'web', 'net', 'grip', 'clamp', 'iron', 'curtain', 'wall',
  'bridge', 'gateway', 'corridor', 'triangle', 'axis', 'orbit', 'sphere', 'nexus', 'hub',
  'stage', 'arena', 'theatre', 'theater', 'spotlight', 'curtain', 'act', 'scene', 'drama',
  'story', 'chronicle', 'portrait', 'canvas', 'lens', 'mirror', 'window', 'doorway', 'key',
  'code', 'codes', 'puzzle', 'mystery', 'secret', 'secrets', 'hidden', 'unspoken', 'forgotten',
  'shattered', 'fractured', 'crumbling', 'fading', 'surging', 'sweeping', 'looming', 'rising',
  'falling', 'shifting', 'evolving', 'emerging', 'enduring', 'lasting', 'fleeting', 'fragile',
  'turbulent', 'explosive', 'volcanic', 'stormy', 'bloody', 'savage', 'brutal', 'grim',
  'bleak', 'hollow', 'empty', 'silent', 'quiet', 'roaring', 'thundering', 'burning', 'blazing',
  'frozen', 'icy', 'boiling', 'toxic', 'poison', 'poisoned', 'lethal', 'deadly', 'fatal',
  'crucial', 'decisive', 'pivotal', 'historic', 'epic', 'dramatic', 'sudden', 'swift',
  'rapid', 'slow', 'long', 'short', 'vast', 'massive', 'huge', 'immense', 'enormous',
  'towering', 'looming', 'crushing', 'overwhelming', 'unprecedented', 'extraordinary',
  'radical', 'extreme', 'sweeping', 'dramatic', 'fundamental', 'structural', 'systemic',
  'institutional', 'ideological', 'political', 'economic', 'social', 'cultural', 'military',
  'diplomatic', 'territorial', 'colonial', 'imperial', 'religious', 'spiritual', 'moral',
  'ethical', 'legal', 'judicial', 'constitutional', 'parliamentary', 'electoral', 'popular',
  'global', 'regional', 'national', 'local', 'domestic', 'foreign', 'internal', 'external',
  'urban', 'rural', 'agrarian', 'industrial', 'commercial', 'maritime', 'mercantile', 'fiscal',
  'monetary', 'financial', 'scientific', 'technological', 'medical', 'public', 'private',
  'civic', 'secular', 'sacred', 'divine', 'traditional', 'modern', 'classical', 'progressive',
  'regressive', 'reactionary', 'conservative', 'liberal', 'socialist', 'communist', 'capitalist',
  'fascist', 'democratic', 'autocratic', 'authoritarian', 'totalitarian', 'tyrannical',
  'despotic', 'repressive', 'oppressive', 'brutal', 'violent', 'coercive', 'punitive',
  'humiliating', 'vindictive', 'lenient', 'generous', 'merciful', 'pragmatic', 'strategic',
  'tactical', 'symbolic', 'ceremonial', 'ritual', 'sacramental', 'heretical', 'orthodox',
  'heterodox', 'schismatic', 'messianic', 'utopian', 'dystopian', 'populist', 'elitist',
  'aristocratic', 'oligarchic', 'plutocratic', 'meritocratic', 'bureaucratic', 'technocratic',
  'feudal', 'manorial', 'guild', 'corporate', 'federal', 'confederal', 'unitary', 'sovereign',
  'autonomous', 'independent', 'dependent', 'satellite', 'client', 'puppet', 'proxy', 'buffer',
  'neutral', 'allied', 'hostile', 'belligerent', 'neutrality', 'sovereignty', 'autonomy',
  'independence', 'hegemony', 'supremacy', 'dominance', 'ascendancy', 'monopoly', 'duopoly',
  'cartel', 'trust', 'syndicate', 'consortium', 'enterprise', 'venture', 'company', 'charter',
  'corporation', 'cooperative', 'collective', 'commune', 'soviet', 'council', 'committee',
  'commission', 'tribunal', 'board', 'agency', 'ministry', 'department', 'bureau', 'office',
  'chancery', 'exchequer', 'treasury', 'admiralty', 'secretariat', 'directorate', 'presidium',
  'politburo', 'cabinet', 'coalition', 'alliance', 'confederation', 'federation', 'union',
  'league', 'bloc', 'axis', 'entente', 'pact', 'accord', 'treaty', 'convention', 'protocol',
  'charter', 'constitution', 'statute', 'ordinance', 'decree', 'edict', 'proclamation',
  'manifesto', 'declaration', 'resolution', 'directive', 'instruction', 'order', 'mandate',
  'programme', 'program', 'campaign', 'crusade', 'drive', 'offensive', 'surge', 'blitz',
  'assault', 'attack', 'raid', 'incursion', 'invasion', 'infiltration', 'subversion',
  'sabotage', 'espionage', 'propaganda', 'agitation', 'mobilization', 'mobilisation',
  'conscription', 'recruitment', 'enlistment', 'desertion', 'mutiny', 'insubordination',
  'dissent', 'defiance', 'nonconformity', 'evasion', 'avoidance', 'flight', 'defection',
  'rebellion', 'insurrection', 'uprising', 'revolt', 'sedition', 'treason', 'coup', 'putsch',
  'revolution', 'upheaval', 'convulsion', 'turmoil', 'anarchy', 'chaos', 'disorder', 'breakdown',
  'collapse', 'implosion', 'disintegration', 'dissolution', 'fragmentation', 'balkanisation',
  'partition', 'annexation', 'secession', 'unification', 'reunification', 'consolidation',
  'integration', 'centralisation', 'decentralisation', 'devolution', 'federalisation',
  'democratisation', 'liberalisation', 'radicalisation', 'polarisation', 'politicisation',
  'militarisation', 'mobilisation', 'demobilisation', 'reconstruction', 'rehabilitation',
  'reconciliation', 'rapprochement', 'normalisation', 'accommodation', 'compromise',
  'settlement', 'resolution', 'mediation', 'arbitration', 'negotiation', 'diplomacy',
  'deterrence', 'containment', 'rollback', 'appeasement', 'isolationism', 'neutrality',
  'nonalignment', 'multilateralism', 'unilateralism', 'bilateralism', 'internationalism',
  'nationalism', 'patriotism', 'chauvinism', 'jingoism', 'xenophobia', 'antisemitism',
  'racism', 'eugenics', 'darwinism', 'colonialism', 'imperialism', 'mercantilism', 'capitalism',
  'socialism', 'communism', 'marxism', 'leninism', 'stalinism', 'maoism', 'trotskyism',
  'fascism', 'nazism', 'corporatism', 'absolutism', 'constitutionalism', 'republicanism',
  'parliamentarianism', 'federalism', 'liberalism', 'conservatism', 'radicalism', 'populism',
  'feminism', 'humanism', 'secularism', 'clericalism', 'protestantism', 'catholicism',
  'puritanism', 'calvinism', 'lutheranism', 'anglicanism', 'islam', 'judaism', 'hinduism',
  'buddhism', 'confucianism', 'shinto', 'atheism', 'agnosticism', 'rationalism', 'empiricism',
  'realism', 'idealism', 'pragmatism', 'utilitarianism', 'positivism', 'romanticism',
  'modernism', 'postmodernism', 'classicism', 'neoclassicism', 'gothic', 'baroque',
  'rococo', 'expressionism', 'impressionism', 'surrealism', 'cubism', 'dadaism', 'futurism',
  'functionalism', 'minimalism', 'brutalism', 'socialist', 'naturalism',
  // Misc frequent title words
  'into', 'onto', 'upon', 'from', 'with', 'over', 'under', 'back', 'home', 'down', 'away',
  'apart', 'ahead', 'below', 'above', 'inside', 'outside', 'across', 'behind', 'beyond',
  'toward', 'towards', 'between', 'among', 'amid', 'during', 'through', 'against', 'without',
  'within', 'around', 'about', 'after', 'before', 'until', 'since', 'while', 'when', 'where',
  'what', 'which', 'whose', 'whom', 'that', 'this', 'these', 'those', 'both', 'each', 'every',
  'either', 'neither', 'some', 'many', 'most', 'more', 'less', 'much', 'such', 'same', 'other',
  'another', 'only', 'just', 'even', 'still', 'also', 'well', 'very', 'here', 'there', 'then',
  'now', 'ever', 'never', 'once', 'twice', 'again', 'soon', 'early', 'late', 'long', 'short',
  'high', 'low', 'deep', 'wide', 'far', 'near', 'next', 'last', 'first', 'second', 'third',
  'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'half', 'quarter', 'part',
  'full', 'true', 'false', 'real', 'fake', 'mock', 'new', 'old', 'young', 'big', 'small',
  'great', 'grand', 'major', 'minor', 'key', 'main', 'core', 'top', 'best', 'worst', 'good',
  'bad', 'evil', 'dark', 'light', 'bright', 'bleak', 'grim', 'harsh', 'mild', 'soft', 'hard',
  'strong', 'weak', 'fast', 'slow', 'quick', 'calm', 'wild', 'free', 'safe', 'pure', 'rich',
  'poor', 'cold', 'hot', 'warm', 'cool', 'wet', 'dry', 'raw', 'bare', 'dead', 'live', 'born',
  'lost', 'gone', 'left', 'right', 'east', 'west', 'north', 'south',
  'film', 'films', 'cinema', 'theatre', 'theater', 'opera', 'music', 'radio', 'press', 'news',
  'tv', 'television', 'magazine', 'newspaper', 'novel', 'poem', 'book', 'books', 'art', 'arts',
  'design', 'fashion', 'sport', 'sports', 'olympic', 'olympics', 'games', 'leisure', 'travel',
  'tourism', 'cars', 'auto', 'rail', 'roads', 'air', 'space', 'atom', 'atomic', 'nuclear',
  'gold', 'silver', 'bronze', 'copper', 'iron', 'steel', 'coal', 'oil', 'gas', 'steam', 'water',
  'stone', 'wood', 'brick', 'glass', 'paper', 'silk', 'wool', 'cotton', 'linen', 'leather',
  'fur', 'bone', 'clay', 'salt', 'spice', 'sugar', 'tea', 'coffee', 'cocoa', 'wine', 'beer',
  'grain', 'wheat', 'barley', 'rye', 'oats', 'rice', 'maize', 'corn', 'potato', 'beans',
  'beef', 'pork', 'lamb', 'fish', 'milk', 'butter', 'cheese', 'egg', 'eggs', 'honey', 'fruit',
  'bread', 'soup', 'meat', 'food', 'drink', 'meal', 'meals', 'feast', 'banquet', 'diet',
  'home', 'house', 'houses', 'room', 'rooms', 'hall', 'halls', 'court', 'courts', 'yard',
  'street', 'streets', 'lane', 'road', 'roads', 'square', 'park', 'garden', 'market', 'shop',
  'store', 'barn', 'mill', 'shed', 'hut', 'tent', 'camp', 'fort', 'keep', 'wall', 'gate',
  'arch', 'dome', 'roof', 'door', 'well', 'bath', 'sink', 'pipe', 'wire', 'pole', 'bell',
  'flag', 'coat', 'hat', 'helm', 'boot', 'shoe', 'ring', 'pin', 'coin', 'note', 'bill',
  'card', 'seal', 'ink', 'pen', 'map', 'chart', 'list', 'plan', 'grid', 'web', 'net', 'box',
  'bag', 'jar', 'pot', 'cup', 'pan', 'tub', 'bin', 'cart', 'sled', 'boat', 'ship', 'raft',
  'dock', 'pier', 'port', 'bay', 'gulf', 'cape', 'isle', 'lake', 'pond', 'pool', 'well',
  'ford', 'dam', 'lock', 'hill', 'peak', 'cliff', 'cave', 'rock', 'vale', 'glen', 'dale',
  'moor', 'fen', 'bog', 'marsh', 'swamp', 'wood', 'grove', 'bush', 'field', 'plot', 'acre',
  'farm', 'ranch', 'mine', 'pit', 'quarry', 'well', 'forge', 'kiln', 'loom', 'press', 'dock',
  'zone', 'site', 'spot', 'area', 'land', 'soil', 'turf', 'peat', 'dust', 'mud', 'ash', 'soot',
  'sand', 'silt', 'lime', 'tar', 'oil', 'gum', 'wax', 'glue', 'dye', 'soap', 'salt', 'acid',
  'pill', 'drug', 'herb', 'root', 'bark', 'seed', 'leaf', 'stem', 'bud', 'bulb', 'nut', 'pod',
  'horn', 'tusk', 'hide', 'pelt', 'wool', 'down', 'hair', 'mane', 'tail', 'claw', 'hoof',
  'beak', 'wing', 'fin', 'gill', 'bone', 'skull', 'jaw', 'rib', 'spine', 'limb', 'knee', 'foot',
  'heel', 'sole', 'toe', 'palm', 'fist', 'thumb', 'nail', 'neck', 'back', 'side', 'hip', 'chest',
  'lung', 'heart', 'gut', 'vein', 'nerve', 'brain', 'brow', 'nose', 'lip', 'chin', 'cheek',
  'ear', 'eye', 'tear', 'sweat', 'spit', 'urine', 'stool', 'pus', 'scab', 'boil', 'rash',
  'wart', 'cyst', 'burn', 'cut', 'gash', 'bruise', 'sprain', 'break', 'crack', 'dent', 'hole',
  'pit', 'scar', 'mark', 'spot', 'blot', 'stain', 'smear', 'streak', 'line', 'band', 'ring',
  'loop', 'knot', 'fold', 'pleat', 'crease', 'seam', 'hem', 'fringe', 'trim', 'edge', 'rim',
  'lip', 'tip', 'end', 'butt', 'stub', 'stump', 'twig', 'limb', 'bough', 'trunk', 'bark',
  'pith', 'sap', 'gum', 'resin', 'pitch', 'moss', 'fern', 'reed', 'rush', 'sedge', 'grass',
  'weed', 'vine', 'ivy', 'briar', 'thorn', 'rose', 'lily', 'iris', 'oak', 'elm', 'ash', 'yew',
  'fir', 'pine', 'cedar', 'birch', 'beech', 'maple', 'hazel', 'alder', 'willow', 'poplar',
  'olive', 'palm', 'date', 'fig', 'pear', 'plum', 'peach', 'apple', 'grape', 'berry', 'lemon',
  'lime', 'melon', 'squash', 'gourd', 'onion', 'leek', 'garlic', 'bean', 'pea', 'lentil',
  'turnip', 'carrot', 'beet', 'cabbage', 'lettuce', 'herb', 'mint', 'sage', 'thyme', 'dill',
  'clove', 'mace', 'pepper', 'ginger', 'cumin', 'saffron', 'nutmeg', 'cinnamon', 'vanilla',
  'versus', 'with', 'plus', 'minus', 'zero', 'one', 'two', 'three', 'four', 'five', 'six',
  'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'twenty', 'thirty', 'forty', 'fifty',
  'hundred', 'thousand', 'million', 'billion', 'trillion', 'dozen', 'score', 'pair', 'triple',
  'single', 'double', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh',
  'eighth', 'ninth', 'tenth', 'half', 'whole', 'quarter', 'percent',
  'modern', 'early', 'late', 'middle', 'ancient', 'classic', 'new', 'old', 'neo', 'pre', 'post',
  'north', 'south', 'east', 'west', 'central', 'upper', 'lower', 'inner', 'outer', 'great',
  'little', 'mini', 'mega', 'super', 'hyper', 'ultra', 'micro', 'macro', 'multi', 'inter',
  'intra', 'trans', 'cross', 'anti', 'pro', 'non', 'un', 're', 'de', 'co', 'sub', 'ex', 'bi',
  'tri', 'semi', 'hemi', 'poly', 'mono', 'pan', 'auto', 'self', 'all', 'any', 'no', 'none',
  'both', 'half', 'full', 'part', 'high', 'low', 'deep', 'long', 'wide', 'tall', 'big', 'tiny',
  'huge', 'vast', 'mass', 'fast', 'slow', 'hard', 'soft', 'hot', 'cold', 'warm', 'cool', 'wet',
  'dry', 'raw', 'pure', 'rich', 'poor', 'free', 'fair', 'true', 'real', 'fake', 'dead', 'live',
  'open', 'shut', 'safe', 'sure', 'fine', 'good', 'bad', 'evil', 'dark', 'pale', 'red', 'blue',
  'green', 'gold', 'grey', 'gray', 'pink', 'brown', 'black', 'white', 'silver', 'bronze',
  'question', 'questions', 'answer', 'answers', 'lesson', 'unit', 'topic', 'theme', 'focus',
  'notes', 'guide', 'chart', 'table', 'graph', 'panel', 'board', 'card', 'page', 'sheet',
  'pack', 'book', 'file', 'clip', 'tape', 'disc', 'disk', 'link', 'site', 'app', 'web', 'net',
  'line', 'path', 'node', 'item', 'list', 'task', 'quiz', 'test', 'exam', 'mock', 'mark',
  'marks', 'grade', 'band', 'tier', 'step', 'goal', 'plan', 'rule', 'hint', 'clue', 'stem',
  'tip', 'tips', 'fact', 'date', 'dates', 'term', 'terms', 'word', 'words', 'name', 'names',
  'life', 'lives', 'work', 'role', 'aim', 'aims', 'use', 'uses', 'pros', 'cons', 'risk', 'cost',
  'gain', 'loss', 'plus', 'side', 'view', 'case', 'form', 'type', 'kind', 'sort', 'mode', 'way',
  'end', 'ends', 'rest', 'last', 'next', 'past', 'now', 'then', 'here', 'there', 'how', 'why',
  'who', 'what', 'when', 'where', 'which', 'yes', 'no', 'not', 'but', 'and', 'or', 'nor', 'for',
  'so', 'yet', 'if', 'as', 'at', 'by', 'in', 'of', 'on', 'to', 'up', 'out', 'off', 'per', 'via',
  'vs', 'etc', 'inc', 'incl', 'al', 'de', 'di', 'du', 'da', 'la', 'le', 'el', 'van', 'von', 'der',
  'die', 'das', 'und', 'des', 'den', 'dem', 'ein', 'eine', 'del', 'los', 'las', 'ibn', 'ben',
  'bin', 'abu', 'abd', 'st', 'dr', 'mr', 'mrs', 'ms', 'sr', 'jr',
  // Specific common multi-unit historical abstractions
  'lazar', 'outpost', 'enclave', 'garrison', 'stronghold', 'citadel', 'fortress', 'bastion',
  'outcasts', 'outcast', 'exiles', 'refuge', 'sanctuary', 'asylum', 'haven', 'shelter',
  'bloodshed', 'slaughter', 'carnage', 'mayhem', 'atrocities', 'atrocity', 'genocide',
  'holocaust', 'pogrom', 'pogroms', 'purges', 'expulsion', 'expulsions', 'deportation',
  'deportations', 'internment', 'captivity', 'bondage', 'servitude', 'oppression', 'tyranny',
  'despotism', 'barbarism', 'savagery', 'cruelty', 'mercy', 'clemency', 'amnesty', 'pardon',
  'reprisal', 'reprisals', 'retaliation', 'revenge', 'vengeance', 'vendetta', 'feud', 'feuds',
  'brawl', 'brawls', 'brawlers', 'brawler', 'riot', 'riots', 'clash', 'clashes', 'skirmish',
  'ambush', 'sabotage', 'arson', 'vandalism', 'boycott', 'boycotts', 'pickets', 'walkout',
  'sit-in', 'sit-ins', 'protest', 'marches', 'rally', 'rallies', 'petition', 'petitions',
  'pamphlet', 'pamphlets', 'leaflet', 'leaflets', 'manifesto', 'charter', 'decree', 'decrees',
  'statute', 'statutes', 'bill', 'bills', 'act', 'acts', 'law', 'laws', 'ban', 'bans',
  'curfew', 'curfews', 'rationing', 'rations', 'conscript', 'draft', 'levy', 'tax', 'tithe',
  'toll', 'tolls', 'tariff', 'customs', 'excise', 'fine', 'fines', 'bail', 'bond', 'oath',
  'pledge', 'vow', 'promise', 'pact', 'truce', 'treaty', 'treaties', 'accord', 'concordat',
  'armistice', 'surrender', 'annexation', 'cession', 'transfer', 'handover', 'takeover',
  'seizure', 'capture', 'fall', 'sack', 'sacking', 'pillage', 'plunder', 'looting', 'loot',
  'raid', 'raids', 'invasion', 'incursions', 'conquest', 'subjugation', 'pacification',
  'occupation', 'liberation', 'withdrawal', 'retreat', 'evacuation', 'departure', 'exodus',
  'flight', 'escape', 'rescue', 'relief', 'recovery', 'revival', 'rebirth', 'renewal',
  'renaissance', 'reformation', 'counter-reformation', 'restoration', 'settlement',
  'colonisation', 'colonization', 'plantation', 'migration', 'immigration', 'emigration',
  'diaspora', 'dispossession', 'displacement', 'clearance', 'clearances', 'enclosure',
  'enclosures', 'eviction', 'evictions', 'famine', 'starvation', 'drought', 'blight',
  'pestilence', 'plague', 'epidemic', 'pandemic', 'cholera', 'typhus', 'smallpox', 'leprosy',
  'scurvy', 'rickets', 'malaria', 'influenza', 'measles', 'diphtheria', 'tetanus', 'sepsis',
  'gangrene', 'infection', 'fever', 'cough', 'pain', 'shock', 'trauma', 'fracture', 'wound',
  'amputation', 'bleeding', 'cupping', 'purging', 'blistering', 'herbalism', 'remedy', 'remedies',
  'potion', 'poultice', 'tonic', 'vaccine', 'serum', 'penicillin', 'insulin', 'ether', 'chloroform',
  'carbolic', 'morphine', 'aspirin', 'salvarsan', 'prontosil', 'magic', 'bullets', 'bullet',
  'x-ray', 'x-rays', 'transfusion', 'transplant', 'dialysis', 'laser', 'scanner', 'imaging',
  'radiology', 'pathology', 'surgery', 'anatomy', 'dissection', 'vivisection', 'autopsy',
  'microscope', 'telescope', 'printing', 'compass', 'astrolabe', 'gunpowder', 'cannon', 'cannons',
  'musket', 'muskets', 'rifle', 'rifles', 'machine', 'tank', 'submarine', 'aircraft', 'bomber',
  'fighter', 'radar', 'sonar', 'missile', 'missiles', 'rocket', 'rockets', 'satellite', 'computer',
  'radio', 'telegraph', 'telephone', 'cinema', 'camera', 'photo', 'photos', 'railway', 'railways',
  'railroad', 'locomotive', 'steamship', 'steamboat', 'canal', 'canals', 'turnpike', 'turnpikes',
  'highway', 'bridge', 'tunnel', 'harbour', 'port', 'depot', 'station', 'terminal', 'airport',
  'factory', 'factories', 'foundry', 'forge', 'furnace', 'smelter', 'textile', 'cotton', 'woollen',
  'linen', 'silk', 'jute', 'coal', 'pit', 'shaft', 'mine', 'quarry', 'oilfield', 'refinery',
  'dam', 'reservoir', 'aqueduct', 'sewer', 'sewers', 'drain', 'drains', 'cesspit', 'privy',
  'latrine', 'conduit', 'fountain', 'well', 'pump', 'trough', 'bathhouse', 'baths', 'hospital',
  'infirmary', 'dispensary', 'clinic', 'asylum', 'workhouse', 'poorhouse', 'almshouse', 'almshouses',
  'school', 'schools', 'college', 'academy', 'university', 'library', 'libraries', 'museum',
  'gallery', 'archive', 'archives', 'theatre', 'opera', 'palace', 'villa', 'manor', 'estate',
  'cottage', 'tenement', 'tenements', 'slum', 'slums', 'suburb', 'suburbs', 'shanty', 'town',
  'city', 'metropolis', 'capital', 'village', 'hamlet', 'parish', 'shire', 'county', 'borough',
  'province', 'district', 'region', 'territory', 'country', 'state', 'nation', 'empire',
  'kingdom', 'duchy', 'principality', 'earldom', 'barony', 'papacy', 'diocese', 'abbey', 'priory',
  'monastery', 'nunnery', 'convent', 'friary', 'cathedral', 'church', 'chapel', 'mosque', 'madrasa',
  'synagogue', 'temple', 'shrine', 'tomb', 'pyramid', 'pyramids', 'sphinx', 'obelisk', 'column',
  'columns', 'forum', 'agora', 'stadium', 'arena', 'circus', 'bath', 'wall', 'walls', 'rampart',
  'ditch', 'moat', 'drawbridge', 'keep', 'bailey', 'motte', 'burh', 'burhs', 'hall', 'halls',
  'longhouse', 'longship', 'longships', 'galley', 'galleon', 'caravel', 'clipper', 'dreadnought',
  'ironclad', 'frigate', 'sloop', 'destroyer', 'cruiser', 'battleship', 'carrier', 'barge',
  'sledge', 'sledges', 'chariot', 'chariots', 'wagon', 'wagons', 'carriage', 'coach', 'tram',
  'trams', 'bus', 'buses', 'lorry', 'truck', 'jeep', 'tractor', 'plough', 'plow', 'seed', 'drill',
  'reaper', 'harvester', 'thresher', 'spinning', 'jenny', 'frame', 'mule', 'power', 'loom',
  'engine', 'turbine', 'dynamo', 'battery', 'bulb', 'wire', 'cable', 'tube', 'valve', 'chip',
  'paper', 'parchment', 'vellum', 'papyrus', 'clay', 'tablet', 'tablets', 'scroll', 'scrolls',
  'codex', 'ledger', 'diary', 'diaries', 'journal', 'memoir', 'chronicle', 'annals', 'treatise',
  'manual', 'textbook', 'primer', 'dictionary', 'atlas', 'almanac', 'gazette', 'poster', 'posters',
  'cartoon', 'cartoons', 'banner', 'banners', 'placard', 'slogan', 'slogans', 'anthem', 'hymn',
  'ballad', 'saga', 'epic', 'myth', 'fable', 'folklore', 'ritual', 'ceremony', 'festival',
  'feast', 'holiday', 'carnival', 'pageant', 'procession', 'parade', 'march', 'rally', 'speech',
  'sermon', 'lecture', 'debate', 'hearing', 'inquiry', 'commission', 'report', 'reports', 'survey',
  'census', 'register', 'charter', 'warrant', 'writ', 'subpoena', 'verdict', 'sentence', 'penalty',
  'torture', 'whipping', 'flogging', 'branding', 'pillory', 'stocks', 'ducking', 'stool', 'hanging',
  'burning', 'beheading', 'execution', 'guillotine', 'gallows', 'gibbet', 'dungeon', 'cell',
  'prison', 'prisons', 'gaol', 'hulk', 'hulks', 'transportation', 'penitentiary', 'reformatory',
  'borstal', 'probation', 'parole', 'police', 'peelers', 'bobbies', 'bow', 'street', 'runners',
  'thief-takers', 'watch', 'constable', 'posse', 'hue', 'cry', 'tithing', 'tithings', 'hundred',
  'hundreds', 'wergild', 'ordeal', 'combat', 'trial', 'jury', 'grand', 'petty', 'assize', 'assizes',
  'quarter', 'sessions', 'star', 'chamber', 'chancery', 'exchequer', 'privy', 'council', 'curia',
  'regis', 'witan', 'moot', 'thing', 'parliament', 'commons', 'lords', 'senate', 'assembly',
  'estates', 'diet', 'reichstag', 'duma', 'soviet', 'congress', 'politburo', 'cortes', 'sejm',
  'cabinet', 'ministry', 'chancellery', 'court', 'palace', 'castle', 'villa', 'bunker', 'camp',
]);

// Known synonym pairs (title word <-> prose word) so accurate concept summaries aren't falsely flagged
const SYNONYM_MAP = {
  sa: ['sturmabteilung', 'brownshirt', 'brownshirts'],
  sturmabteilung: ['sa', 'brownshirt', 'brownshirts'],
  hj: ['hitlerjugend', 'hitler youth'],
  hitlerjugend: ['hj', 'hitler youth'],
  bdm: ['league of german maidens'],
  daf: ['german labour front'],
  rad: ['labour service'],
  kdf: ['strength through joy'],
  sda: ['beauty of labour'],
  dap: ['german workers'],
  nsdap: ['nazi party', 'national socialist'],
  ss: ['schutzstaffel'],
  ussr: ['soviet union', 'soviet'],
  usa: ['united states', 'america', 'american'],
  uk: ['britain', 'british', 'united kingdom'],
  un: ['united nations'],
  unef: ['united nations emergency force'],
  nato: ['north atlantic treaty'],
  plo: ['palestine liberation'],
  pflp: ['popular front'],
  idf: ['israeli'],
  nhs: ['national health service'],
  fdr: ['roosevelt'],
  jfk: ['kennedy'],
  lbj: ['johnson'],
  mlk: ['martin luther king'],
  sncc: ['student nonviolent'],
  naacp: ['national association for the advancement'],
  core: ['congress of racial equality'],
  kmt: ['guomindang', 'nationalist'],
  ccp: ['communist party', 'chinese communist'],
  pla: ['people\'s liberation army'],
  kpd: ['communist'],
  spd: ['social democrat'],
  ww1: ['first world war', 'world war one', 'great war'],
  ww2: ['second world war', 'world war two'],
  wwi: ['first world war'],
  wwii: ['second world war'],
  mad: ['mutually assured destruction'],
  icbm: ['ballistic missile', 'missile'],
  salt: ['strategic arms'],
  sdi: ['star wars', 'strategic defense'],
  eu: ['european union'],
  eec: ['european economic'],
  khrushchev: ['krushchev'],
  gorbachev: ['gorbachev'],
  czar: ['tsar'],
  tsar: ['czar'],
  caligari: ['cabinet of dr. caligari', 'caligari'],
  diktat: ['dictated', 'diktat'],
  fuehrer: ['führer', 'fuhrer'],
  fuhrer: ['führer', 'fuehrer'],
  führerprinzip: ['fuhrerprinzip', 'absolute leadership', 'sole leader'],
  volksempfänger: ['volksempfanger', 'people\'s receiver', 'radio'],
  volksgemeinschaft: ['people\'s community'],
  kristallnacht: ['night of broken glass', 'kristallnacht'],
  lebensraum: ['living space'],
  gleichschaltung: ['coordination', 'nazification'],
  anschluss: ['union with austria', 'anschluss'],
  gestapo: ['secret state police', 'gestapo'],
  reichswehr: ['regular army', 'reichswehr'],
  freikorps: ['free corps', 'freikorps'],
  rentenmark: ['rentenmark', 'new currency'],
  dawes: ['dawes plan'],
  locarno: ['locarno'],
  kellogg: ['kellogg-briand'],
  briand: ['kellogg-briand'],
  bauhaus: ['bauhaus'],
  sachlichkeit: ['new objectivity', 'neue sachlichkeit'],
  neue: ['new objectivity', 'neue sachlichkeit'],
  sterneckerbräu: ['sterneckerbrau'],
  bürgerbräukeller: ['burgerbraukeller', 'beer hall'],
  schroeder: ['schröder', 'schroeder'],
  schröder: ['schroeder', 'schröder'],
  kroll: ['kroll opera'],
  lazar: ['leper', 'leprosy', 'lazar'],
  galenic: ['galen'],
  spartacist: ['spartacist', 'spartacists'],
  spartacists: ['spartacist', 'spartacists'],
  britain: ['british', 'england', 'english', 'uk', 'united kingdom'],
  england: ['english', 'britain', 'british'],
  france: ['french'],
  europe: ['european', 'continent'],
  germany: ['german'],
  spain: ['spanish'],
  russia: ['russian', 'soviet'],
  china: ['chinese'],
  japan: ['japanese'],
  india: ['indian'],
  africa: ['african'],
  asia: ['asian'],
  america: ['american', 'united states', 'u.s.'],
  egypt: ['egyptian'],
  greece: ['greek'],
  rome: ['roman'],
  persia: ['persian'],
  ireland: ['irish'],
  scotland: ['scottish'],
  wales: ['welsh'],
  austria: ['austrian'],
  hungary: ['hungarian'],
  poland: ['polish'],
  italy: ['italian'],
  israel: ['israeli'],
  canada: ['canadian'],
  australia: ['australian'],
  vietnam: ['vietnamese'],
  korea: ['korean'],
  mexico: ['mexican'],
  turkey: ['turkish', 'ottoman'],
  vatican: ['pope', 'papal', 'catholic church'],
};

function normText(raw) {
  return String(raw || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&rsquo;|&lsquo;|&#39;|&apos;/gi, "'")
    .replace(/&rdquo;|&ldquo;|&quot;/gi, '"')
    .replace(/&ndash;|&mdash;/gi, '-')
    .replace(/&nbsp;/gi, ' ')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’‘]/g, "'")
    .toLowerCase();
}

function stripDates(title) {
  return String(title || '')
    .replace(LEADING_DATE_RX, '')
    .replace(/\s*\([^)]*\d{2,4}[^)]*\)\s*$/, '')
    .trim();
}

function wordInProse(rawWord, proseNorm) {
  const w = normText(rawWord).replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, '').replace(/'s$/, '');
  if (!w || w.length < 3) return true;
  if (COMMON_HEADING_WORDS.has(w)) return true;

  // Exact or substring stem match
  if (proseNorm.includes(w)) return true;

  // Check hyphenated parts individually
  if (w.includes('-')) {
    const parts = w.split('-').filter((p) => p.length >= 3);
    if (parts.length > 0 && parts.every((p) => wordInProse(p, proseNorm))) return true;
  }

  // Stem variations (British/American, plurals, possessives, -ed/-ing/-ic/-an/-ist/-ism)
  const stems = [];
  if (w.length >= 5) stems.push(w.slice(0, -1));
  if (w.endsWith('es') && w.length >= 5) stems.push(w.slice(0, -2));
  if (w.endsWith('ies') && w.length >= 5) stems.push(w.slice(0, -3) + 'y');
  if (w.endsWith('s') && w.length >= 4) stems.push(w.slice(0, -1));
  if (w.endsWith('ed') && w.length >= 5) stems.push(w.slice(0, -2));
  if (w.endsWith('ing') && w.length >= 6) stems.push(w.slice(0, -3));
  if (w.endsWith('ian') && w.length >= 5) stems.push(w.slice(0, -3));
  if (w.endsWith('ic') && w.length >= 5) stems.push(w.slice(0, -2));
  if (w.endsWith('isation')) stems.push(w.replace(/isation$/, 'ization'));
  if (w.endsWith('ization')) stems.push(w.replace(/ization$/, 'isation'));
  if (w.endsWith('ise')) stems.push(w.replace(/ise$/, 'ize'));
  if (w.endsWith('ize')) stems.push(w.replace(/ize$/, 'ise'));
  if (w.length >= 7) stems.push(w.slice(0, 6));
  for (const s of stems) {
    if (s.length >= 4 && proseNorm.includes(s)) return true;
  }

  // Check synonyms
  const syns = SYNONYM_MAP[w];
  if (syns && syns.some((syn) => proseNorm.includes(normText(syn)))) return true;

  return false;
}

function isCommonLowerWord(word, commonLowerWords) {
  const w = normText(word).replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, '').replace(/'s$/, '');
  if (!w) return true;
  if (commonLowerWords.has(w)) return true;
  if (w.endsWith('s') && w.length >= 4 && commonLowerWords.has(w.slice(0, -1))) return true;
  if (w.endsWith('es') && w.length >= 5 && commonLowerWords.has(w.slice(0, -2))) return true;
  if (w.endsWith('ies') && w.length >= 5 && commonLowerWords.has(w.slice(0, -3) + 'y')) return true;
  if (w.endsWith('ed') && w.length >= 5 && (commonLowerWords.has(w.slice(0, -2)) || commonLowerWords.has(w.slice(0, -1)))) return true;
  if (w.endsWith('ing') && w.length >= 6 && (commonLowerWords.has(w.slice(0, -3)) || commonLowerWords.has(w.slice(0, -3) + 'e'))) return true;
  if (w.endsWith('s') && w.length >= 5 && commonLowerWords.has(w.slice(0, -1) + 'e')) return true;
  if (w.includes('-') && w.split('-').every((p) => !p || COMMON_HEADING_WORDS.has(p) || commonLowerWords.has(p))) return true;
  return false;
}

function findOrphanEntities(rawTitle, proseNorm, commonLowerWords, allProperNouns) {
  const cleaned = stripDates(rawTitle)
    .replace(/[“”"'()[\]]/g, ' ')
    .replace(/&/g, ' ');
  // Find capitalized tokens (proper nouns, acronyms, foreign terms)
  const matches = cleaned.match(/\b[A-ZÄÖÜÉÈÊËÀÂÇÑ][a-zA-Zäöüßéèêëàâçñ'-]{1,}\b|\b[A-Z]{2,}\b/g) || [];
  const orphans = [];
  const seen = new Set();
  for (const tok of matches) {
    const cleanTok = tok.replace(/^'+|'+$/g, '').replace(/'s$/, '');
    const key = normText(cleanTok);
    if (!key || key.length < 3 || seen.has(key)) continue;
    if (COMMON_HEADING_WORDS.has(key)) continue;
    // Skip short all-caps Roman numerals
    if (/^[ivxlcdm]+$/i.test(key) && key.length <= 4) continue;
    const isAllCapsAcronym = /^[A-Z]{2,}$/.test(cleanTok);
    // Keep checking if it's an acronym, or a known proper noun, or NOT a common lowercase word
    if (!isAllCapsAcronym && isCommonLowerWord(cleanTok, commonLowerWords) && !(allProperNouns && allProperNouns.has(key))) continue;
    seen.add(key);
    if (!wordInProse(cleanTok, proseNorm)) {
      orphans.push(cleanTok);
    }
  }
  return orphans;
}

function buildCommonLowerWords(allUnitFiles) {
  const counts = new Map();
  const properCounts = new Map();
  for (const file of allUnitFiles) {
    let data;
    try {
      data = JSON.parse(fs.readFileSync(path.join(DATA_DIR, file), 'utf8'));
    } catch {
      continue;
    }
    if (!Array.isArray(data.lessons)) continue;
    for (const lesson of data.lessons) {
      for (const blk of lesson.narrative_blocks || []) {
        const raw = String((blk && (blk.text || blk.content)) || '').replace(/<[^>]+>/g, ' ');
        const lows = raw.match(/\b[a-z][a-z'-]{2,}\b/g) || [];
        for (const w of lows) {
          counts.set(w, (counts.get(w) || 0) + 1);
        }
        // Track mid-sentence capitalized tokens as genuine proper nouns
        const mids = raw.match(/(?<=[a-z,;:()]\s+)[A-ZÄÖÜÉÈÊËÀÂÇÑ][a-zA-Zäöüßéèêëàâçñ'-]{2,}\b/g) || [];
        for (const m of mids) {
          const k = normText(m).replace(/'s$/, '');
          properCounts.set(k, (properCounts.get(k) || 0) + 1);
        }
      }
    }
  }
  const common = new Set();
  for (const [w, c] of counts.entries()) {
    if (c >= 1) common.add(w);
  }
  // A word is treated as a real proper noun ONLY if it appears capitalized mid-sentence >= 2 times
  // and does NOT appear lowercase >= 2 times.
  const proper = new Set();
  for (const [w, pc] of properCounts.entries()) {
    if (pc >= 2 && (counts.get(w) || 0) < 2) proper.add(w);
  }
  return { commonLowerWords: common, allProperNouns: proper };
}

function main() {
  const files = fs
    .readdirSync(DATA_DIR)
    .filter((f) => f.endsWith('.json') && !f.endsWith('_spec.json') && !f.includes('manifest') && !f.includes('registry'))
    .sort();

  const { commonLowerWords, allProperNouns } = buildCommonLowerWords(files);

  const errors = [];
  const warnings = [];
  const info = [];
  let totalUnits = 0;
  let totalBlocks = 0;

  for (const file of files) {
    const unitId = file.replace(/\.json$/, '');
    if (filterUnit && unitId !== filterUnit) continue;

    let data;
    try {
      data = JSON.parse(fs.readFileSync(path.join(DATA_DIR, file), 'utf8'));
    } catch {
      continue;
    }
    if (!Array.isArray(data.lessons)) continue;
    totalUnits++;

    for (const lesson of data.lessons) {
      const nb = Array.isArray(lesson.narrative_blocks) ? lesson.narrative_blocks : [];
      const wb = Array.isArray(lesson.workbook_stages) ? lesson.workbook_stages : [];
      const spine =
        lesson.causal_domino_spine && Array.isArray(lesson.causal_domino_spine.stages)
          ? lesson.causal_domino_spine.stages
          : [];

      nb.forEach((blk, idx) => {
        if (!blk || !(blk.text || blk.content)) return;
        totalBlocks++;
        const stage = idx + 1;
        const proseNorm = normText(
          [
            blk.text || '',
            blk.content || '',
            Array.isArray(blk.paragraphs) ? blk.paragraphs.join(' ') : '',
            // Include caption & image_alt? NO — heading must be answerable by prose itself!
          ].join(' '),
        );

        const bt = String(blk.theme_heading || blk.theme || blk.title || '').trim();
        const wt = wb.length === nb.length && wb[idx] ? String(wb[idx].title || '').trim() : '';
        const st = spine.length === nb.length && spine[idx] ? String(spine[idx].title || '').trim() : '';
        const stageDate =
          (wb.length === nb.length && wb[idx] && (wb[idx].date || wb[idx].dates)) ||
          (spine.length === nb.length && spine[idx] && spine[idx].date) ||
          '';

        // 1. Placeholders (HARD ERROR)
        for (const [field, val] of [
          ['block.title', bt],
          ['wb.title', wt],
          ['spine.title', st],
        ]) {
          if (val && PLACEHOLDER_RX.test(val)) {
            errors.push({
              type: 'placeholder',
              unit: unitId,
              lesson: lesson.id,
              stage,
              field,
              title: val,
            });
          }
        }

        // 2. Orphan proper nouns / named entities (ADVISORY WARN, or HARD ERROR with --strict-entities)
        const entityBucket = isStrictEntities ? errors : warnings;
        const btOrphans = bt ? findOrphanEntities(bt, proseNorm, commonLowerWords, allProperNouns) : [];
        if (btOrphans.length > 0) {
          entityBucket.push({
            type: 'orphan_entity',
            unit: unitId,
            lesson: lesson.id,
            stage,
            field: 'block.title',
            title: bt,
            orphans: btOrphans,
            wbTitle: wt,
          });
        }
        if (wt && wt !== bt) {
          const wtOrphans = findOrphanEntities(wt, proseNorm, commonLowerWords, allProperNouns);
          if (wtOrphans.length > 0) {
            entityBucket.push({
              type: 'orphan_entity',
              unit: unitId,
              lesson: lesson.id,
              stage,
              field: 'wb.title',
              title: wt,
              orphans: wtOrphans,
              blockTitle: bt,
            });
          }
        }

        // 3. Bloated / melodramatic colon hooks (HARD ERROR)
        const btNoDate = stripDates(bt);
        if (btNoDate.length > 58 && btNoDate.includes(':') && wt && !wt.includes(':') && wt.length < btNoDate.length - 6) {
          errors.push({
            type: 'colon_bloat',
            unit: unitId,
            lesson: lesson.id,
            stage,
            title: bt,
            wbTitle: wt,
          });
        }

        // 4. Leading-date clutter in title (INFO — renderer now deduplicates automatically)
        if (LEADING_DATE_RX.test(bt)) {
          info.push({
            type: 'leading_date',
            unit: unitId,
            lesson: lesson.id,
            stage,
            title: bt,
            stageDate,
          });
        }
      });
    }
  }

  if (isJson) {
    console.log(
      JSON.stringify(
        {
          totalUnits,
          totalBlocks,
          errorCount: errors.length,
          warningCount: warnings.length,
          infoCount: info.length,
          errors,
          warnings,
          info,
        },
        null,
        2,
      ),
    );
  } else {
    console.log(`=== Stage Heading Audit (${totalUnits} units, ${totalBlocks} blocks) ===`);
    console.log(`Errors:   ${errors.length} (placeholders: ${errors.filter((e) => e.type === 'placeholder').length}, colon_bloat: ${errors.filter((e) => e.type === 'colon_bloat').length}, orphan_entity: ${errors.filter((e) => e.type === 'orphan_entity').length})`);
    console.log(`Warnings: ${warnings.length} (advisory orphan_entity flags)`);
    console.log(`Info:     ${info.length} (leading-date titles, auto-deduped by renderer)`);

    const byUnit = {};
    for (const e of errors) {
      byUnit[e.unit] = byUnit[e.unit] || { errors: 0, warnings: 0 };
      byUnit[e.unit].errors++;
    }
    for (const w of warnings) {
      byUnit[w.unit] = byUnit[w.unit] || { errors: 0, warnings: 0 };
      byUnit[w.unit].warnings++;
    }
    const sortedUnits = Object.entries(byUnit).sort((a, b) => b[1].errors + b[1].warnings - (a[1].errors + a[1].warnings));
    if (sortedUnits.length > 0) {
      console.log('\n--- Units with Errors / Advisory Warnings ---');
      for (const [u, c] of sortedUnits) {
        console.log(`  ${u.padEnd(32)} errors=${String(c.errors).padStart(3)}  warnings=${String(c.warnings).padStart(3)}`);
      }
    }

    if (errors.length > 0) {
      console.log('\n--- Errors (first 60) ---');
      errors.slice(0, 60).forEach((e) => {
        if (e.type === 'placeholder') {
          console.log(`  [PLACEHOLDER] ${e.unit} ${e.lesson} S${e.stage} (${e.field}): "${e.title}"`);
        } else if (e.type === 'colon_bloat') {
          console.log(`  [COLON_BLOAT] ${e.unit} ${e.lesson} S${e.stage}: "${e.title}"  -> WB: "${e.wbTitle}"`);
        } else {
          console.log(`  [ORPHAN]      ${e.unit} ${e.lesson} S${e.stage} (${e.field}) [${e.orphans.join(', ')}]: "${e.title}"`);
        }
      });
      if (errors.length > 60) console.log(`  ... and ${errors.length - 60} more (use --json for full list).`);
    }

    if (warnings.length > 0) {
      console.log('\n--- Advisory Warnings (first 25) ---');
      warnings.slice(0, 25).forEach((w) => {
        console.log(`  [ORPHAN_ADV]  ${w.unit} ${w.lesson} S${w.stage} (${w.field}) [${w.orphans.join(', ')}]: "${w.title}"`);
      });
      if (warnings.length > 25) console.log(`  ... and ${warnings.length - 25} more.`);
    }
  }

  if (isStrict && errors.length > 0) {
    process.exit(1);
  }
}

main();
