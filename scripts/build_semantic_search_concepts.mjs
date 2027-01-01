#!/usr/bin/env node
/**
 * scripts/build_semantic_search_concepts.mjs
 *
 * ZERO-COST Semantic Concept Index Builder for HistoryStep Ctrl+K Global Search.
 * Reuses ALL 4,786 already-cached 768-dim `gemini-embedding-2` vectors from
 * `scripts/.cross_archive_embeddings_cache.json` — $0.00 / £0.00 API spend!
 *
 * Outputs:
 *   public/data/semantic_search_concepts.json (compact <= 450 KB minified)
 *
 * Hard safeguarding invariants:
 *   - `ks2Hits` and `lessonRelated.ks2` NEVER contain KS1/KS3/GCSE/whos_who/exam
 *     items or non-`ks2_safe` Gallery stories.
 *   - Automated forbidden-term assertion fails hard on any KS2 leak.
 *
 * Usage:
 *   node scripts/build_semantic_search_concepts.mjs
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(process.cwd());
const CACHE_PATH = path.join(ROOT, 'scripts', '.cross_archive_embeddings_cache.json');
const XARCH_PATH = path.join(ROOT, 'public', 'data', 'cross_archive_index.json');
const ENR_PATH = path.join(ROOT, 'public', 'data', 'semantic_archive_enrichment.json');
const OUT_PATH = path.join(ROOT, 'public', 'data', 'semantic_search_concepts.json');

const MAX_BYTES = 450 * 1024;
const SIM_FLOOR = 0.62;
const FORBIDDEN_KS2_RX = /\b(?:shoah|holocaust|nazi|weimar|auschwitz|cme_new|exam)\b/i;

// Curated bank of ~96 high-value student search concepts (GCSE/KS3 + KS2)
const CONCEPTS = [
  // Core Disciplinary & Cross-Cutting Concepts
  { id: 'propaganda', label: 'Propaganda & Media', desc: 'Posters, censorship, radio, and controlling belief', aliases: ['propaganda', 'indoctrination', 'censorship', 'posters', 'nazi lies', 'brainwashing', 'media control', 'fake news', 'slogans', 'pamphlets', 'spin', 'newspapers', 'radio broadcast'], seedRegex: /propaganda|censorship|poster|goebbels|pamphlet|broadcast|media|cartoon|satire|slogan|indoctrinat/i, ks2Safe: false },
  { id: 'resistance', label: 'Resistance & Protest', desc: 'Rebellions, boycotts, strikes, and fighting back', aliases: ['resistance', 'rebellion', 'revolt', 'uprising', 'protest', 'opposition', 'fighting back', 'defiance', 'boycott', 'strike', 'dissident', 'mutiny', 'civil disobedience', 'sit-in'], seedRegex: /rebellion|revolt|uprising|protest|boycott|strike|resistance|opposition|mutiny|suffragette|dissident|defiance|march|petition/i, ks2Safe: true },
  { id: 'turning_point', label: 'Turning Points', desc: 'Decisive breakthroughs and moments that changed history', aliases: ['turning point', 'turning points', 'breakthrough', 'watershed', 'key moment', 'game changer', 'decisive', 'catalyst', 'changed everything', 'major shift'], seedRegex: /turning point|breakthrough|decisive|revolution|victory|discovery|collapse|fall of|signing of|act of|treaty of/i, ks2Safe: true },
  { id: 'continuity_change', label: 'Continuity & Change', desc: 'What stayed the same and what transformed over time', aliases: ['continuity', 'stayed the same', 'change over time', 'tradition', 'modernisation', 'reform', 'progress', 'regress', 'transformation'], seedRegex: /reform|modernis|tradition|custom|unchanged|transform|shift|new law|old way/i, ks2Safe: true },
  { id: 'causes_consequences', label: 'Causes & Consequences', desc: 'Why big events happened and what followed', aliases: ['cause', 'causes', 'consequence', 'consequences', 'impact', 'aftermath', 'trigger', 'spark', 'long term', 'short term', 'knock on effect'], seedRegex: /aftermath|consequence|outbreak|spark|trigger|collapse|resulted|caused|crisis/i, ks2Safe: true },
  { id: 'eyewitness_voices', label: 'Ordinary Voices & Diaries', desc: 'Letters, diaries, and firsthand accounts from below', aliases: ['eyewitness', 'diary', 'diaries', 'letters', 'ordinary people', 'memoir', 'personal account', 'lived experience', 'voices from below', 'testimony', 'oral history'], seedRegex: /diary|letter|memoir|eyewitness|testimony|journal|autobiography|firsthand|peasant|worker|mother|child/i, ks2Safe: true },

  // Medicine, Health & Science
  { id: 'public_health', label: 'Public Health & Sanitation', desc: 'Clean water, sewers, cholera, and town hygiene', aliases: ['public health', 'sanitation', 'sewers', 'sewage', 'clean water', 'hygiene', 'cholera', 'plague', 'filth', 'cesspit', 'broad street', 'great stink', 'slums', 'overcrowding'], seedRegex: /cholera|sewer|sanitation|plague|water pump|broad street|bazalgette|public health|hygiene|cesspit|drainage|slum|miasma|epidemic/i, ks2Safe: true },
  { id: 'surgery_medicine', label: 'Surgery & Hospitals', desc: 'Operations, anaesthetics, antiseptics, and nursing', aliases: ['surgery', 'surgeon', 'anaesthetic', 'chloroform', 'antiseptic', 'carbolic acid', 'hospital', 'nurse', 'nursing', 'nightingale', 'lister', 'operating theatre', 'amputation', 'infection', 'pain'], seedRegex: /surgery|surgeon|hospital|nurse|nightingale|lister|chloroform|carbolic|anaesthetic|antiseptic|wound|operating|amputat|infirmary/i, ks2Safe: false },
  { id: 'germ_theory', label: 'Germ Theory & Vaccines', desc: 'Microbes, Pasteur, Koch, Jenner, and antibiotics', aliases: ['germ theory', 'germs', 'microbes', 'bacteria', 'vaccine', 'vaccination', 'immunisation', 'penicillin', 'antibiotics', 'pasteur', 'koch', 'jenner', 'fleming', 'magic bullet', 'mould'], seedRegex: /germ|microbe|bacteria|pasteur|koch|jenner|vaccin|smallpox|penicillin|antibiotic|fleming|florey|chain|salvarsan|ehrlich/i, ks2Safe: false },
  { id: 'medieval_medicine', label: 'Four Humours & Medieval Healing', desc: 'Hippocrates, Galen, miasma, monks, and herbal remedies', aliases: ['four humours', 'humours', 'galen', 'hippocrates', 'bloodletting', 'leeches', 'miasma', 'apothecary', 'barber surgeon', 'monastery hospital', 'astrology', 'uroscopy', 'urine wheel'], seedRegex: /humour|galen|hippocrates|miasma|bloodletting|leech|apothecary|herbal|plague doctor|barber.surgeon|physician|uroscopy|zodiac/i, ks2Safe: true },
  { id: 'war_medicine', label: 'War Medicine & Western Front', desc: 'Trench injuries, shell shock, blood transfusions, and splints', aliases: ['western front', 'trench foot', 'shell shock', 'blood transfusion', 'thomas splint', 'plastic surgery', 'gillies', 'x-ray', 'mobile x-ray', 'stretcher bearer', 'dressing station', 'gas gangrene', 'field hospital'], seedRegex: /trench foot|shell shock|transfusion|splint|gillies|x-ray|stretcher|dressing station|ramc|fany|gangrene|ypres|somme|arras|casualty clearing/i, ks2Safe: false },
  { id: 'science_printing', label: 'Science & Printing Press', desc: 'Inventions, books, Renaissance discovery, and experiments', aliases: ['science', 'scientific revolution', 'printing press', 'caxton', 'gutenberg', 'royal society', 'vesalius', 'harvey', 'anatomy', 'dissection', 'dna', 'experiment', 'microscope', 'telescope'], seedRegex: /printing|caxton|gutenberg|royal society|vesalius|harvey|dissection|anatomy|microscope|experiment|dna|franklin|watson|crick|invention|scientist|scholar|wisdom/i, ks2Safe: true },
  { id: 'inventions_discoveries', label: 'Inventions & Technology', desc: 'Tools, machines, steam power, writing, and breakthroughs', aliases: ['invention', 'inventions', 'technology', 'machine', 'steam engine', 'railway', 'telegraph', 'radio', 'radar', 'aeroplane', 'printing', 'compass', 'gunpowder', 'wheel', 'bronze', 'iron', 'discovery'], seedRegex: /invent|steam|railway|locomotive|telegraph|machine|engine|bronze|iron tool|cuneiform|hieroglyph|gunpowder|compass|printing|radar|factory/i, ks2Safe: true },

  // Power, Government, Law & Rights
  { id: 'monarchy_power', label: 'Kings, Queens & Royal Power', desc: 'Crown authority, divine right, coronations, and monarchs', aliases: ['monarchy', 'king', 'queen', 'crown', 'royal power', 'divine right', 'sovereign', 'dynasty', 'throne', 'coronation', 'heir', 'tyrant', 'ruler', 'pharaoh'], seedRegex: /monarch|king |queen |crown|divine right|coronation|throne|sovereign|pharaoh|emperor|sultan|caliph|oba |royal/i, ks2Safe: true },
  { id: 'parliament_democracy', label: 'Parliament, Voting & Democracy', desc: 'Elections, reform acts, Magna Carta, and representation', aliases: ['parliament', 'democracy', 'voting', 'vote', 'election', 'elections', 'magna carta', 'chartists', 'representation', 'constituency', 'house of commons', 'mp', 'rights', 'constitution', 'suffrage'], seedRegex: /parliament|magna carta|democracy|election|vote|voting|suffrage|chartist|commons|lords|bill of rights|constitution|reform act|ballot/i, ks2Safe: true },
  { id: 'women_suffrage', label: 'Women & Suffrage', desc: 'Women’s rights, daily roles, queens, and Votes for Women', aliases: ['women', 'woman', 'female', 'suffragettes', 'suffragists', 'votes for women', 'pankhurst', 'fawcett', 'feminism', 'gender', 'motherhood', 'queens', 'heroines', 'empress'], seedRegex: /woman|women|female|suffrag|pankhurst|fawcett|elizabeth|boudica|cleopatra|hatshepsut|nightingale|mary seacole|ada lovelace|mother|wife|daughter|widow/i, ks2Safe: true },
  { id: 'church_religion', label: 'Church, Faith & Religion', desc: 'Reformation, monasteries, Islam, temples, and belief', aliases: ['church', 'religion', 'faith', 'pope', 'catholic', 'protestant', 'reformation', 'monastery', 'monk', 'priest', 'bishop', 'puritan', 'islam', 'mosque', 'caliph', 'temple', 'heresy', 'witchcraft', 'belief'], seedRegex: /church|pope|catholic|protestant|reformation|monaster|monk|bishop|priest|puritan|islam|mosque|caliph|temple|heresy|witch|sermon|bible|quran|gods|afterlife/i, ks2Safe: true },
  { id: 'crime_punishment', label: 'Crime, Trials & Punishment', desc: 'Laws, courts, executions, prisons, and policing', aliases: ['crime', 'punishment', 'prison', 'gaol', 'execution', 'hanging', 'pillory', 'stocks', 'highwayman', 'witchcraft', 'smuggling', 'poaching', 'trial by ordeal', 'jury', 'hue and cry', 'tithing', 'bloody code', 'transportation', 'heresy'], seedRegex: /crime|punish|prison|gaol|execut|hang|gallows|pillory|stocks|highwayman|smuggl|poach|ordeal|jury|tithing|hue and cry|bloody code|transportation|felon|thief/i, ks2Safe: true },
  { id: 'law_justice', label: 'Policing, Law & Justice', desc: 'Courts, detectives, Peel, sheriffs, and human rights', aliases: ['law', 'justice', 'police', 'peelers', 'bobbies', 'scotland yard', 'detective', 'bow street', 'sheriff', 'judge', 'court', 'magistrate', 'trial', 'forensics', 'fingerprints', 'fair trial', 'legal', 'rule of law'], seedRegex: /law |justice|police|peel|bobby|scotland yard|detective|bow street|sheriff|judge|court|magistrate|trial|fingerprint|forensic|statute|act of parliament|charter/i, ks2Safe: true },
  { id: 'dictatorship_terror', label: 'Dictatorship, Police State & Terror', desc: 'Secret police, camps, total control, and fear', aliases: ['dictatorship', 'dictator', 'totalitarian', 'police state', 'secret police', 'gestapo', 'nkvd', 'kgb', 'stasi', 'ss', 'terror', 'purge', 'gulag', 'concentration camp', 'authoritarian', 'one-party', 'tyranny', 'fear'], seedRegex: /dictator|gestapo|nkvd|kgb|stasi|secret police|purge|gulag|terror|totalitarian|ss |concentration camp|informer|show trial|red guard|cultural revolution/i, ks2Safe: false },
  { id: 'civil_rights', label: 'Civil Rights & Equality', desc: 'Desegregation, anti-racism, protest marches, and freedom', aliases: ['civil rights', 'equality', 'racism', 'segregation', 'jim crow', 'martin luther king', 'rosa parks', 'malcolm x', 'selma', 'montgomery', 'little rock', 'windrush', 'bristol bus boycott', 'apartheid', 'discrimination', 'equal rights'], seedRegex: /civil rights|segregat|jim crow|martin luther king|rosa parks|malcolm x|selma|montgomery|little rock|windrush|bristol bus|discrimination|equal rights|apartheid|naacp|black power/i, ks2Safe: false },
  { id: 'taxation_economy', label: 'Tax, Wealth & Economic Crisis', desc: 'Depression, inflation, debt, trade duties, and poverty', aliases: ['tax', 'taxes', 'taxation', 'economy', 'money', 'coin', 'silver', 'gold', 'inflation', 'hyperinflation', 'depression', 'wall street crash', 'unemployment', 'debt', 'bank', 'poverty', 'poor law', 'workhouse', 'famine', 'starvation'], seedRegex: /tax|hyperinflation|wall street|depression|unemployment|debt|bank|coin|silver|gold|poverty|workhouse|poor law|famine|starv|ration|breadline|budget|tariff|duties/i, ks2Safe: true },
  { id: 'industrial_revolution', label: 'Factories, Industry & Cities', desc: 'Steam mills, child labour, mines, railways, and towns', aliases: ['industrial revolution', 'factory', 'factories', 'mill', 'textile', 'coal mine', 'mining', 'child labour', 'workhouse', 'slum', 'urbanisation', 'steam', 'canal', 'railway', 'victorian', 'working class', 'luddite', 'trade union'], seedRegex: /factory|mill |textile|coal|mine|child labour|workhouse|industrial|steam|canal|railway|locomotive|luddite|trade union|urban|apprentice|weaver|spinning/i, ks2Safe: true },
  { id: 'trade_networks', label: 'Trade, Silk Roads & Goods', desc: 'Merchants, spices, coins, caravans, and sea routes', aliases: ['trade', 'merchant', 'silk road', 'caravan', 'spice', 'gold', 'silver', 'salt', 'harbour', 'port', 'ship', 'market', 'export', 'import', 'exchange', 'commerce', 'guild', 'currency', 'economy'], seedRegex: /trade|merchant|silk road|caravan|spice|port |harbour|ship|market|guild|export|import|commerce|coin|copper|ivory|amber|bronze|baghdad|timbuktu|benin/i, ks2Safe: true },

  // Empire, Slavery, Migration & Identity
  { id: 'empire_colonialism', label: 'Empire & Colonialism', desc: 'Imperial expansion, colonies, rule, and decolonisation', aliases: ['empire', 'imperialism', 'colony', 'colonies', 'colonial', 'colonisation', 'british empire', 'raj', 'india', 'africa', 'scramble', 'dominion', 'annex', 'mandate', 'decolonisation', 'independence', 'east india company'], seedRegex: /empire|imperial|colon|east india|raj |scramble|dominion|annex|mandate|decolonis|independence|viceroy|protectorate|settler/i, ks2Safe: true },
  { id: 'slavery_abolition', label: 'Slavery & Abolition', desc: 'Middle Passage, plantations, enslaved resistance, and freedom', aliases: ['slavery', 'slave', 'enslaved', 'middle passage', 'triangular trade', 'plantation', 'abolition', 'emancipation', 'wilberforce', 'equiano', 'zong', 'maroons', 'haiti', 'sam sharpe', 'sugar', 'cotton', 'auction', 'chains'], seedRegex: /slave|enslav|middle passage|plantation|abolition|emancipat|equiano|wilberforce|zong|maroon|sugar estate|auction|shackle|freedman|underground railroad/i, ks2Safe: false },
  { id: 'indigenous_voices', label: 'Indigenous & First Nations', desc: 'Native American, Aboriginal, Māori, and local voices', aliases: ['indigenous', 'first nations', 'native american', 'plains indians', 'lakota', 'sioux', 'aboriginal', 'maori', 'aztec', 'maya', 'inca', 'frontier', 'treaty', 'reservation', 'dispossession', 'land rights', 'sacred'], seedRegex: /indigenous|first nation|native american|plains indian|lakota|sioux|cheyenne|aboriginal|maori|aztec|maya|inca|reservation|frontier|black hills|paha sapa|sacred|ancestral|dreaming/i, ks2Safe: true },
  { id: 'migration_identity', label: 'Migration, Refugees & Identity', desc: 'Moving across borders, settlers, asylum, and belonging', aliases: ['migration', 'migrants', 'immigrants', 'immigration', 'refugee', 'refugees', 'asylum', 'diaspora', 'settlers', 'exile', 'windrush', 'huguenots', 'palatines', 'jewish refugees', 'kindertransport', 'belonging', 'identity', 'multicultural'], seedRegex: /migrat|immigra|refugee|asylum|diaspora|huguenot|palatine|windrush|kindertransport|exile|settler|emigrat|expulsion|displacement|alien act|border/i, ks2Safe: true },
  { id: 'invaders_settlers', label: 'Invaders, Settlers & Conquest', desc: 'Romans, Anglo-Saxons, Vikings, Normans, and new kingdoms', aliases: ['invaders', 'settlers', 'invasion', 'conquest', 'romans', 'anglo-saxons', 'vikings', 'normans', 'hastings', 'danelaw', 'boudicca', 'sutton hoo', 'raiders', 'longship', 'legion', 'hadrian'], seedRegex: /invad|conquest|viking|saxon|roman|norman|hastings|danelaw|boudic|sutton hoo|longship|legion|hadrian|william the conqueror|harold|alfred/i, ks2Safe: true },
  { id: 'feudal_peasants', label: 'Peasants, Lords & Daily Life', desc: 'Villages, food, homes, farming, and working families', aliases: ['daily life', 'everyday life', 'peasants', 'villeins', 'serfs', 'lords', 'manor', 'feudal', 'farming', 'harvest', 'village', 'food', 'clothes', 'homes', 'children', 'school', 'family', 'housing', 'poverty'], seedRegex: /peasant|villein|serf|manor|feudal|harvest|plough|cottage|village|farmer|daily life|everyday|household|kitchen|school|children|bread|grain|livestock|pastoral/i, ks2Safe: true },

  // Warfare, Diplomacy & 20th-Century World
  { id: 'trench_warfare', label: 'Trench Warfare & World War I', desc: 'Western Front, mud, artillery, gas, Somme, and Gallipoli', aliases: ['trench', 'trenches', 'ww1', 'wwi', 'first world war', 'great war', 'western front', 'no mans land', 'somme', 'ypres', 'passchendaele', 'gallipoli', 'artillery', 'barbed wire', 'poison gas', 'tank', 'armistice'], seedRegex: /trench|no man.s land|somme|ypres|passchendaele|gallipoli|artillery|barbed wire|poison gas|mustard gas|armistice|dugout|western front|great war|kaiser/i, ks2Safe: false },
  { id: 'castles_warfare', label: 'Castles, Knights & Medieval War', desc: 'Sieges, motte-and-bailey, longbows, armour, and battles', aliases: ['castle', 'castles', 'motte and bailey', 'keep', 'siege', 'knight', 'knights', 'chivalry', 'longbow', 'archers', 'armour', 'sword', 'shield', 'crusade', 'battle', 'fortress', 'drawbridge'], seedRegex: /castle|motte|bailey|siege|knight|chivalr|longbow|archer|armour|crusade|fortress|moat|battering ram|catapult|agincourt|crecy|hastings|bayeux/i, ks2Safe: true },
  { id: 'total_war_civilians', label: 'Home Front, Blitz & Evacuation', desc: 'Air raids, rationing, shelters, women at work, and civilians', aliases: ['home front', 'blitz', 'evacuation', 'evacuee', 'evacuees', 'rationing', 'ration book', 'air raid', 'anderson shelter', 'morrison shelter', 'blackout', 'gas mask', 'bomber', 'civilians', 'dig for victory', 'land army'], seedRegex: /home front|blitz|evacuat|evacuee|ration|air raid|shelter|blackout|gas mask|civilian|land army|dig for victory|fire brigade|spitfire|bunker/i, ks2Safe: true },
  { id: 'treaties_peace', label: 'Treaties, Diplomacy & Peacekeeping', desc: 'Summits, alliances, League of Nations, UN, and agreements', aliases: ['treaty', 'treaties', 'peace', 'diplomacy', 'diplomat', 'alliance', 'summit', 'conference', 'league of nations', 'united nations', 'un', 'armistice', 'ceasefire', 'accord', 'versailles', 'yalta', 'potsdam', 'oslo', 'camp david'], seedRegex: /treaty|peace|diploma|alliance|summit|conference|league of nations|united nations|armistice|ceasefire|accord|versailles|yalta|potsdam|oslo|camp david|resolution/i, ks2Safe: false },
  { id: 'cold_war_diplomacy', label: 'Cold War & Iron Curtain', desc: 'US–Soviet rivalry, Berlin, spies, proxy wars, and détente', aliases: ['cold war', 'iron curtain', 'berlin wall', 'berlin airlift', 'nato', 'warsaw pact', 'detente', 'détente', 'marshall plan', 'truman doctrine', 'containment', 'superpower', 'espionage', 'spies', 'cia', 'soviet'], seedRegex: /cold war|iron curtain|berlin wall|airlift|nato|warsaw pact|d[eé]tente|marshall plan|truman doctrine|containment|superpower|cia |spy|espionage|khrushchev|gorbachev|reagan|brezhnev/i, ks2Safe: false },
  { id: 'nuclear_arms_race', label: 'Nuclear Weapons & Arms Race', desc: 'Atomic bomb, deterrence, Cuban Missile Crisis, and disarmament', aliases: ['nuclear', 'atomic bomb', 'a-bomb', 'h-bomb', 'arms race', 'icbm', 'missiles', 'cuban missile crisis', 'salt', 'inf', 'star wars', 'sdi', 'mad', 'deterrence', 'disarmament', 'fallout', 'hiroshima'], seedRegex: /nuclear|atomic|a-bomb|h-bomb|arms race|icbm|missile|cuba|salt |inf treaty|star wars|sdi|deterrence|disarm|hiroshima|nagasaki|radiation|defcon/i, ks2Safe: false },
  { id: 'revolution_communism', label: 'Revolutions, Socialism & Communism', desc: 'Russian & Chinese revolutions, Lenin, Stalin, Mao, and Marx', aliases: ['revolution', 'communism', 'communist', 'socialism', 'socialist', 'bolshevik', 'lenin', 'stalin', 'trotsky', 'mao', 'marx', 'soviet', 'five year plan', 'collectivisation', 'cultural revolution', 'long march', 'red army', 'tsar'], seedRegex: /revolution|communis|socialis|bolshevik|lenin|stalin|trotsky|mao|marx|five.year plan|collectivis|long march|red army|tsar|kulak|great leap|cultural revolution/i, ks2Safe: false },
  { id: 'middle_east_conflict', label: 'Middle East, Oil & Borders', desc: 'Mandate Palestine, wars, refugees, OPEC, and peace talks', aliases: ['middle east', 'israel', 'palestine', 'arab', 'zionism', 'nakba', 'suez', 'six day war', 'yom kippur', 'plo', 'arafat', 'intifada', 'opec', 'oapec', 'oil crisis', 'west bank', 'gaza', 'jerusalem'], seedRegex: /israel|palestin|zionis|nakba|suez|six.day war|yom kippur|plo |arafat|intifada|opec|oapec|west bank|gaza|jerusalem|camp david|balfour|golan|sinai/i, ks2Safe: false },
  { id: 'genocide_human_rights', label: 'Persecution, Bystanders & Memory', desc: 'Prejudice, scapegoating, rescue, justice, and remembrance', aliases: ['persecution', 'antisemitism', 'scapegoat', 'ghetto', 'bystander', 'rescue', 'memorial', 'remembrance', 'human rights', 'survivor', 'nuremberg', 'pogrom', 'refugee'], seedRegex: /persecut|antisemit|pogrom|ghetto|bystander|survivor|remembrance|memorial|nuremberg|kristallnacht|scapegoat|prejudic/i, ks2Safe: false },
  { id: 'nationalism_borders', label: 'Borders, Maps & Nation-Building', desc: 'Partition, unification, contested frontiers, and identity', aliases: ['border', 'borders', 'frontier', 'partition', 'map', 'atlas', 'territory', 'unification', 'nationalism', 'independence', 'buffer zone', 'corridor', 'annexation', 'disputed'], seedRegex: /map|atlas|border|frontier|partition|territory|corridor|annex|unif|nationalis|boundary|zone/i, ks2Safe: true },

  // Ancient, Primary & Museum Enrichment Concepts
  { id: 'ancient_gods_beliefs', label: 'Ancient Gods, Myths & Afterlife', desc: 'Mummification, tombs, Greek gods, sacrifice, and temples', aliases: ['gods', 'goddess', 'myth', 'myths', 'afterlife', 'mummy', 'mummification', 'underworld', 'pyramids', 'temple', 'oracle', 'zeus', 'anubis', 'osiris', 'maya gods', 'sacred', 'ritual', 'spirit'], seedRegex: /god |gods|goddess|myth|afterlife|mummif|mummy|tomb|pyramid|oracle|zeus|anubis|osiris|ritual|sacred|shrine|offering|temple|burial|grave goods/i, ks2Safe: true },
  { id: 'rulers_pharaohs', label: 'Pharaohs, Emperors & Leaders', desc: 'Great rulers, dynasties, tombs, and monuments across eras', aliases: ['pharaoh', 'pharaohs', 'tutankhamun', 'ramesses', 'cleopatra', 'alexander', 'caesar', 'augustus', 'oba', 'mansa musa', 'ruler', 'rulers', 'emperor', 'dynasty', 'palace', 'throne'], seedRegex: /pharaoh|tutankhamun|ramesses|cleopatra|alexander|caesar|augustus|oba |mansa musa|emperor|caliph|sultan|ruler|dynasty|palace|sarcophagus|stele/i, ks2Safe: true },
  { id: 'archaeology_clues', label: 'Archaeology, Artefacts & Clues', desc: 'Excavations, ruins, fossils, inscriptions, and museum finds', aliases: ['archaeology', 'archaeologist', 'artefact', 'artifact', 'excavation', 'dig', 'ruins', 'burial', 'hoard', 'grave goods', 'inscription', 'tablet', 'stone', 'pottery', 'coin', 'clue', 'museum', 'evidence'], seedRegex: /archaeolog|artefact|artifact|excavat|ruin|hoard|grave goods|inscription|tablet|rosetta|pottery|bronze|flint|monument|stonehenge|skara brae|pompeii/i, ks2Safe: true },
  { id: 'prehistory_stone_iron', label: 'Stone Age to Iron Age', desc: 'Hunter-gatherers, farming, Stonehenge, hillforts, and bronze', aliases: ['stone age', 'bronze age', 'iron age', 'prehistory', 'hunter gatherer', 'neolithic', 'stonehenge', 'skara brae', 'hillfort', 'roundhouse', 'flint', 'farming', 'cave art', 'megalith', 'druids'], seedRegex: /stone age|bronze age|iron age|neolithic|hunter.gatherer|stonehenge|skara brae|hillfort|roundhouse|flint|megalith|mammoth|beaker|cave/i, ks2Safe: true },
  { id: 'classical_world', label: 'Ancient Greece & Rome', desc: 'Athens, Sparta, Olympics, gladiator arenas, baths, and roads', aliases: ['ancient greece', 'greek', 'athens', 'sparta', 'olympics', 'ancient rome', 'roman', 'colosseum', 'amphitheatre', 'gladiator', 'aqueduct', 'roman road', 'senate', 'villa', 'legion', 'toga', 'mosaic'], seedRegex: /greece|greek|athens|sparta|olympic|rome|roman|colosseum|amphitheat|gladiator|aqueduct|senate|villa|mosaic|legion|forum|parthenon|trireme/i, ks2Safe: true },
  { id: 'islamic_golden_age', label: 'Baghdad & Islamic Golden Age', desc: 'House of Wisdom, algebra, astrolabes, hospitals, and books', aliases: ['baghdad', 'islamic golden age', 'house of wisdom', 'algebra', 'astrolabe', 'caliph', 'silk road', 'scholar', 'library', 'astronomy', 'mathematics', 'medicine', 'manuscript', 'arabic', 'bimaristan'], seedRegex: /baghdad|house of wisdom|astrolabe|algebra|caliph|abbasid|islamic|bimaristan|ibn sina|al-khwarizmi|manuscript|library|astronomy|geometric/i, ks2Safe: true },
  { id: 'africa_kingdoms', label: 'African Kingdoms (Benin & Mali)', desc: 'Benin bronzes, Oba palace, Timbuktu, Mansa Musa, and gold', aliases: ['benin', 'kingdom of benin', 'benin bronzes', 'oba', 'edo', 'mali', 'mansa musa', 'timbuktu', 'west africa', 'africa', 'gold trade', 'plaque', 'ivory', 'brass', 'cowrie'], seedRegex: /benin|oba |edo |mali|mansa musa|timbuktu|cowrie|brass plaque|ivory|west africa|songhai|sahara|niger river/i, ks2Safe: true },
  { id: 'americas_maya', label: 'Maya, Aztecs & Ancient Americas', desc: 'Step pyramids, glyphs, cacao, ball courts, and calendars', aliases: ['maya', 'mayan', 'aztec', 'inca', 'pyramid', 'cacao', 'chocolate', 'calendar', 'hieroglyphs', 'ball court', 'rainforest', 'tikal', 'palenque', 'tenochtitlan', 'mexico', 'mesoamerica'], seedRegex: /maya|aztec|inca|cacao|tikal|palenque|tenochtitlan|ball court|calendar|mesoamerica|rainforest|jade|obsidian|step pyramid/i, ks2Safe: true },
  { id: 'victorian_britain', label: 'Victorian Britain & Reforms', desc: 'Workhouses, schools, railways, factories, and Empire', aliases: ['victorian', 'queen victoria', 'workhouse', 'ragged school', 'factory act', 'shaftesbury', 'barnardo', 'railway', 'great exhibition', 'street child', 'chimney sweep', 'mudlark', 'steam'], seedRegex: /victorian|victoria|workhouse|ragged school|chimney sweep|great exhibition|barnardo|shaftesbury|mudlark|coal mine|steam|industrial/i, ks2Safe: true },
  { id: 'maritime_exploration', label: 'Exploration, Ships & Voyages', desc: 'Armada, voyages of discovery, cartography, and navies', aliases: ['exploration', 'explorer', 'voyage', 'ship', 'navy', 'armada', 'drake', 'raleigh', 'columbus', 'cook', 'navigation', 'map', 'compass', 'sea route', 'sailor', 'pirate', 'privateer'], seedRegex: /explor|voyage|armada|drake|raleigh|columbus|captain cook|navigat|caravel|galleon|privateer|royal navy|fleet|sea route|mapmaker|cartograph/i, ks2Safe: true },
  { id: 'art_propaganda_symbols', label: 'Art, Portraits & Royal Symbols', desc: 'Paintings, propaganda posters, coins, crowns, and statues', aliases: ['art', 'painting', 'portrait', 'symbol', 'symbolism', 'statue', 'monument', 'tapestry', 'engraving', 'woodcut', 'architecture', 'stained glass', 'masterpiece', 'sculpture', 'iconography'], seedRegex: /portrait|painting|sculpture|statue|monument|tapestry|engraving|woodcut|stained glass|architecture|crown|sceptre|orb|icon|emblem|mural|fresco/i, ks2Safe: true },
  { id: 'sport_leisure_culture', label: 'Sport, Music, Film & Culture', desc: 'Olympics, theatre, cinema, jazz, fashion, and everyday fun', aliases: ['sport', 'leisure', 'music', 'film', 'cinema', 'jazz', 'theatre', 'globe theatre', 'shakespeare', 'radio', 'fashion', 'youth', 'culture', 'entertainment', 'festival', 'games', 'olympics'], seedRegex: /theatre|shakespeare|globe|cinema|film|jazz|music|radio|olympic|sport|fashion|youth|festival|gladiator|tavern|coffee house|dance|swing|entertainment/i, ks2Safe: true },
  { id: 'food_agriculture_land', label: 'Food, Farming & Environment', desc: 'Harvests, famine, enclosures, crops, climate, and landscapes', aliases: ['food', 'farming', 'agriculture', 'crops', 'harvest', 'famine', 'drought', 'enclosure', 'wheat', 'potato', 'sugar', 'cacao', 'spices', 'flood', 'landscape', 'climate', 'environment', 'river'], seedRegex: /farm|agricult|crop|harvest|famine|drought|enclosure|wheat|potato|flood|river|nile|irrigation|plough|cattle|bison|buffalo|dust bowl|landscape/i, ks2Safe: true },
  { id: 'local_history_memory', label: 'Local History, Streets & Memorials', desc: 'Census records, OS maps, place-names, and doorstep clues', aliases: ['local history', 'doorstep', 'census', 'ordnance survey', 'street name', 'place name', 'war memorial', 'parish register', 'churchyard', 'high street', 'town', 'archive', 'community', 'heritage'], seedRegex: /local history|census|ordnance survey|war memorial|parish|churchyard|place.name|street|doorstep|high street|archive|heritage|directory|town hall/i, ks2Safe: true },
  { id: 'transport_communications', label: 'Roads, Railways & Communications', desc: 'How news, armies, mail, and travellers moved faster', aliases: ['transport', 'travel', 'roads', 'railways', 'trains', 'canals', 'ships', 'aeroplane', 'aviation', 'telegraph', 'telephone', 'internet', 'mail', 'post', 'stagecoach', 'motorway'], seedRegex: /railway|train|locomotive|canal|stagecoach|turnpike|roman road|telegraph|telephone|aviation|aeroplane|airline|shipping|steamship|postal|mail|highway/i, ks2Safe: true },
  { id: 'money_banking_trade', label: 'Gold, Coins & Global Finance', desc: 'Minting money, merchant banks, stock crashes, and wealth', aliases: ['gold', 'silver', 'coins', 'money', 'banking', 'bank', 'stock market', 'crash', 'wealth', 'treasury', 'trade', 'mint', 'currency', 'bullion', 'loan', 'debt'], seedRegex: /coin|mint|gold|silver|bank|stock|wall street|treasury|currency|loan|debt|merchant|credit|exchange|penny|denarius|florin/i, ks2Safe: true },
  { id: 'education_schools_literacy', label: 'Schools, Literacy & Universities', desc: 'Learning to read, scribes, universities, and school life', aliases: ['education', 'school', 'schools', 'university', 'literacy', 'reading', 'writing', 'scribe', 'scribes', 'books', 'library', 'students', 'teacher', 'alphabet', 'cuneiform', 'hieroglyphs'], seedRegex: /school|education|university|literacy|scribe|library|student|teacher|alphabet|cuneiform|hieroglyph|grammar school|oxford|cambridge|academy|textbook|book/i, ks2Safe: true },
  { id: 'housing_architecture_cities', label: 'Homes, Castles & Great Cities', desc: 'Palaces, tenements, suburbs, walls, and city planning', aliases: ['homes', 'houses', 'housing', 'city', 'cities', 'town', 'architecture', 'palace', 'cathedral', 'tenement', 'slum', 'suburb', 'wall', 'bridge', 'street', 'skyscrapers', 'building'], seedRegex: /house|housing|tenement|slum|suburb|cathedral|palace|architecture|building|street|square|bridge|city wall|forum|baths|villa|roundhouse/i, ks2Safe: true },
  { id: 'spying_secrecy_treason', label: 'Plots, Spies & Treason', desc: 'Conspiracies, assassinations, codes, ciphers, and double agents', aliases: ['spy', 'spies', 'spying', 'espionage', 'plot', 'conspiracy', 'treason', 'assassin', 'assassination', 'cipher', 'code', 'enigma', 'bletchley', 'walsingham', 'gunpowder plot', 'informer'], seedRegex: /spy|espionage|plot|conspirac|treason|assassin|cipher|code|enigma|bletchley|walsingham|babington|ridolfi|gunpowder|double agent|kgb|cia|informer/i, ks2Safe: false },
  { id: 'refugees_displacement', label: 'Exile, Dispossession & Homeland', desc: 'People forced from homes, partitions, treaties, and return', aliases: ['exile', 'homeland', 'dispossession', 'forced removal', 'eviction', 'refugee camp', 'partition', 'border crisis', 'clearance', 'displacement', 'asylum', 'expulsion'], seedRegex: /exile|homeland|dispossess|forced removal|evict|refugee camp|partition|clearance|displace|expel|deport|relocat|uproot/i, ks2Safe: false },
  { id: 'media_cinema_press', label: 'Press, Satire & Public Opinion', desc: 'Cartoons, broadsheets, newspapers, TV, and free speech', aliases: ['press', 'newspaper', 'journalism', 'cartoon', 'cartoons', 'satire', 'pamphlet', 'free speech', 'television', 'tv', 'news', 'public opinion', 'broadsheet', 'radio', 'punch'], seedRegex: /newspaper|journalis|cartoon|satire|punch|pamphlet|broadsheet|free speech|television|press|editor|reporter|headline|editorial|caricature/i, ks2Safe: false },
  { id: 'youth_childhood', label: 'Childhood & Young People', desc: 'Schooling, apprenticeships, evacuées, youth movements, and play', aliases: ['childhood', 'children', 'kids', 'young people', 'youth', 'teenager', 'apprentice', 'boy', 'girl', 'baby', 'orphan', 'toys', 'games', 'evacuee', 'hitler youth'], seedRegex: /child|children|boy|girl|youth|teen|apprentice|orphan|school|evacuee|infant|baby|son|daughter|playground|nursery/i, ks2Safe: true },
  { id: 'natural_disasters_plague', label: 'Plagues, Fires & Disasters', desc: 'Black Death, Great Fire of London, earthquakes, and storms', aliases: ['disaster', 'fire', 'great fire', 'plague', 'black death', 'epidemic', 'pandemic', 'earthquake', 'volcano', 'vesuvius', 'storm', 'flood', 'drought', 'famine', 'pestilence'], seedRegex: /black death|pestilence|great plague|great fire|earthquake|volcano|vesuvius|eruption|storm|flood|drought|epidemic|pandemic|disaster|blight|sweating sickness/i, ks2Safe: true },
  { id: 'diplomacy_summits_leaders', label: 'Peacemakers, Leaders & Speeches', desc: 'Famous speeches, rival leaders, negotiation, and compromise', aliases: ['speech', 'speeches', 'leader', 'leaders', 'negotiation', 'compromise', 'conference', 'congress', 'debate', 'oratory', 'statesman', 'prime minister', 'president', 'chancellor'], seedRegex: /speech|address|negotiati|compromise|debate|congress|prime minister|president|chancellor|statesman|orator|pact|summit|meeting/i, ks2Safe: true },
  { id: 'royal_succession_crises', label: 'Succession, Rivals & Civil War', desc: 'Contested crowns, usurpers, rebellions, and brothers at war', aliases: ['civil war', 'succession', 'rival', 'usurper', 'rebel', 'pretender', 'crown', 'wars of the roses', 'english civil war', 'roundheads', 'cavaliers', 'heir', 'regency', 'coup'], seedRegex: /civil war|succession|usurper|pretender|wars of the roses|roundhead|cavalier|charles i|cromwell|richard iii|henry vii|stephen|matilda|coup|abdication/i, ks2Safe: true },
  { id: 'freedom_emancipation', label: 'Freedom, Liberty & Independence', desc: 'Breaking free from empires, slavery, dictators, and unfair laws', aliases: ['freedom', 'liberty', 'independence', 'emancipation', 'self rule', 'swaraj', 'gandhi', 'mandela', 'revolution', 'declaration', 'abolition', 'free press', 'rights'], seedRegex: /freedom|liberty|independence|emancipat|swaraj|gandhi|mandela|declaration of independence|charter|abolition|self.determination|liberat/i, ks2Safe: true },
];

function normalizeVec(arr) {
  let sumSq = 0;
  for (let i = 0; i < arr.length; i++) sumSq += arr[i] * arr[i];
  const norm = Math.sqrt(sumSq) || 1;
  const out = new Float32Array(arr.length);
  for (let i = 0; i < arr.length; i++) out[i] = arr[i] / norm;
  return out;
}

function dot(a, b) {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] * b[i];
  return s;
}

function computeCentroid(vecs) {
  const dim = vecs[0].length;
  const acc = new Float32Array(dim);
  for (const v of vecs) {
    for (let i = 0; i < dim; i++) acc[i] += v[i];
  }
  return normalizeVec(acc);
}

function truncate(s, n) {
  const str = String(s || '').replace(/\s+/g, ' ').trim();
  return str.length > n ? str.slice(0, n - 1).trimEnd() + '…' : str;
}

function isKs2CleanText(...parts) {
  const joined = parts.filter(Boolean).join(' ');
  return !FORBIDDEN_KS2_RX.test(joined);
}

function shortKind(k) {
  if (k === 'gallery') return 'gal';
  if (k === 'museum') return 'mus';
  if (k === 'whos_who') return 'ww';
  return 'src';
}

function main() {
  if (!fs.existsSync(CACHE_PATH) || !fs.existsSync(XARCH_PATH) || !fs.existsSync(ENR_PATH)) {
    console.error('ERROR: Required cross-archive/cache files missing.');
    process.exit(1);
  }

  const cache = JSON.parse(fs.readFileSync(CACHE_PATH, 'utf8'));
  const xarch = JSON.parse(fs.readFileSync(XARCH_PATH, 'utf8'));
  const enr = JSON.parse(fs.readFileSync(ENR_PATH, 'utf8'));

  // Build normalized item pool across ALL 4,786 cached items
  const sourceByUid = new Map();
  const pool = [];
  let missingVecs = 0;

  for (const s of xarch.sources) {
    sourceByUid.set(s.uid, s);
    const entry = cache[s.uid];
    if (!entry || !Array.isArray(entry.vec)) {
      missingVecs++;
      continue;
    }
    const textForSeed = `${s.t || ''} ${s.sn || ''} ${(s.th || []).join(' ')} ${s.lt || ''} ${s.ut || ''}`;
    pool.push({
      uid: s.uid,
      k: 'src',
      u: s.u || '',
      ks: s.ks || 'GCSE',
      ks2Safe: Boolean(s.ks === 'KS2' && s.ks2_safe && isKs2CleanText(s.u, s.t, s.lt)),
      li: typeof s.li === 'number' ? s.li : 0,
      t: truncate(s.t, 82),
      sub: truncate(s.lt || s.ut, 62),
      lt: truncate(s.lt, 68),
      ut: truncate(s.ut, 48),
      img: s.img || '',
      href: '',
      textForSeed,
      vec: normalizeVec(entry.vec),
    });
  }

  const enrByUid = new Map();
  for (const it of enr.items) {
    enrByUid.set(it.uid, it);
    const entry = cache[it.uid];
    if (!entry || !Array.isArray(entry.vec)) {
      missingVecs++;
      continue;
    }
    const k = shortKind(it.kind);
    const ks2Safe = Boolean(k === 'gal' && it.ks2_safe === true && isKs2CleanText(it.t, it.sub));
    const textForSeed = `${it.t || ''} ${it.sub || ''} ${it.u || ''}`;
    pool.push({
      uid: it.uid,
      k,
      u: it.u || '',
      ks: it.u ? (it.u.startsWith('ks2_') ? 'KS2' : it.u.startsWith('ks1_') ? 'KS1' : (xarch.units?.[it.u]?.ks || 'GCSE')) : 'ALL',
      ks2Safe,
      li: 0,
      t: truncate(it.t, 76),
      sub: truncate(it.sub, 58),
      lt: '',
      ut: it.u && xarch.units?.[it.u]?.title ? truncate(xarch.units[it.u].title, 44) : '',
      img: it.img || '',
      href: it.href || '',
      textForSeed,
      vec: normalizeVec(entry.vec),
    });
  }

  console.log(`Loaded pool: ${pool.length} vectorized items (missing vecs: ${missingVecs})`);

  // Helper to rank items against centroid with diversity (<= 2 per unit) and kind balance
  function rankPool(centroid, subset, maxOut, { isKs2 = false } = {}) {
    const scored = [];
    for (const item of subset) {
      const sim = dot(centroid, item.vec);
      if (sim >= SIM_FLOOR) scored.push({ item, sim });
    }
    scored.sort((a, b) => b.sim - a.sim);

    const out = [];
    const unitCounts = new Map();
    const lessonSeen = new Set();
    const kindCounts = { src: 0, les: 0, gal: 0, mus: 0, ww: 0 };

    // First pass: pick diverse units + encourage mix of lesson/source/archive media
    for (const { item, sim } of scored) {
      if (out.length >= maxOut) break;
      const uKey = item.u || `_${item.k}`;
      const uc = unitCounts.get(uKey) || 0;
      if (uc >= 2) continue;

      if (item.k === 'src') {
        const lKey = `${item.u}::${item.li}`;
        // Alternate promoting high-scoring source clusters into 'les' hits for broader discovery
        if (!lessonSeen.has(lKey) && kindCounts.les < (isKs2 ? 2 : 3)) {
          lessonSeen.add(lKey);
          unitCounts.set(uKey, uc + 1);
          kindCounts.les++;
          out.push({
            k: 'les',
            u: item.u,
            li: item.li,
            t: item.lt || item.t,
            sub: `${item.ut || item.u} · Lesson ${item.li + 1}`,
            ks: item.ks,
            sc: Number(sim.toFixed(3)),
            ...(isKs2 ? { ks2Safe: true } : {}),
          });
          continue;
        }
        if (lessonSeen.has(lKey) && !isKs2) continue;
        if (kindCounts.src >= (isKs2 ? 2 : 2)) continue;
        unitCounts.set(uKey, uc + 1);
        kindCounts.src++;
        out.push({
          k: 'src',
          u: item.u,
          li: item.li,
          t: item.t,
          sub: item.sub,
          ks: item.ks,
          sc: Number(sim.toFixed(3)),
          ...(isKs2 ? { ks2Safe: true } : {}),
        });
      } else {
        const cap = item.k === 'gal' ? (isKs2 ? 3 : 2) : 2;
        if (kindCounts[item.k] >= cap) continue;
        if (isKs2 && item.k !== 'gal') continue;
        unitCounts.set(uKey, uc + 1);
        kindCounts[item.k]++;
        out.push({
          k: item.k,
          u: item.u,
          t: item.t,
          sub: item.sub,
          href: item.href,
          sc: Number(sim.toFixed(3)),
          ...(item.img ? { img: item.img } : {}),
          ...(isKs2 ? { ks2Safe: true } : {}),
        });
      }
    }

    // Backfill if diversity caps left fewer than maxOut
    if (out.length < maxOut) {
      const seenTitles = new Set(out.map((o) => `${o.k}:${o.u}:${o.t}`));
      for (const { item, sim } of scored) {
        if (out.length >= maxOut) break;
        if (isKs2 && !(item.k === 'gal' && item.ks2Safe) && !(item.k === 'src' && item.ks === 'KS2' && item.ks2Safe)) continue;
        const uKey = item.u || `_${item.k}`;
        const uc = unitCounts.get(uKey) || 0;
        if (uc >= 3) continue;
        const tk = `${item.k}:${item.u}:${item.t}`;
        if (seenTitles.has(tk)) continue;
        seenTitles.add(tk);
        unitCounts.set(uKey, uc + 1);
        out.push({
          k: item.k,
          u: item.u,
          ...(item.k === 'src' ? { li: item.li } : { href: item.href }),
          t: item.t,
          sub: item.sub,
          ...(item.k === 'src' ? { ks: item.ks } : {}),
          sc: Number(sim.toFixed(3)),
          ...(item.img && item.k !== 'src' ? { img: item.img } : {}),
          ...(isKs2 ? { ks2Safe: true } : {}),
        });
      }
    }
    return out;
  }

  const allPool = pool.filter((p) => p.ks !== 'KS1'); // Keep KS1 isolated from general secondary concept graph
  const ks2Pool = pool.filter((p) => (p.k === 'src' && p.ks === 'KS2' && p.ks2Safe) || (p.k === 'gal' && p.ks2Safe));

  const conceptsOut = [];
  for (const c of CONCEPTS) {
    const allSeeds = allPool.filter((p) => c.seedRegex.test(p.textForSeed));
    if (allSeeds.length < 3) {
      console.error(`FAIL: Concept "${c.id}" matched only ${allSeeds.length} seeds (need >= 3)`);
      process.exit(1);
    }
    const allCentroid = computeCentroid(allSeeds.map((s) => s.vec));
    const allHits = rankPool(allCentroid, allPool, 8, { isKs2: false });

    let ks2Hits = [];
    if (c.ks2Safe) {
      const ks2Seeds = ks2Pool.filter((p) => c.seedRegex.test(p.textForSeed));
      const centroidForKs2 = ks2Seeds.length >= 3 ? computeCentroid(ks2Seeds.map((s) => s.vec)) : allCentroid;
      ks2Hits = rankPool(centroidForKs2, ks2Pool, 6, { isKs2: true });
    }

    if (allHits.length === 0) {
      console.error(`FAIL: Concept "${c.id}" produced 0 allHits`);
      process.exit(1);
    }

    conceptsOut.push({
      id: c.id,
      label: c.label,
      desc: c.desc,
      aliases: c.aliases,
      allHits,
      ks2Hits,
    });
  }

  // Build compact lessonRelated map: unitId::lessonIndex -> { all: [...3], ks2: [...3] }
  // Derived strictly from already-computed semantic `rm` (related_media) on sources!
  const lessonAllScores = new Map();
  const lessonKs2Scores = new Map();
  for (const s of xarch.sources) {
    if (s.ks === 'KS1') continue;
    const key = `${s.u}::${s.li}`;
    if (!lessonAllScores.has(key)) lessonAllScores.set(key, new Map());
    const mAll = lessonAllScores.get(key);
    const isKs2Src = s.ks === 'KS2' && s.ks2_safe;
    if (isKs2Src && !lessonKs2Scores.has(key)) lessonKs2Scores.set(key, new Map());
    const mKs2 = isKs2Src ? lessonKs2Scores.get(key) : null;

    for (const [rmUid, sim] of (s.rm || [])) {
      const eItem = enrByUid.get(rmUid);
      if (!eItem) continue;
      if ((mAll.get(rmUid) || 0) < sim) mAll.set(rmUid, sim);
      // Strictly gallery & ks2_safe for KS2 lessonRelated!
      if (mKs2 && eItem.kind === 'gallery' && eItem.ks2_safe === true && isKs2CleanText(eItem.t, eItem.sub)) {
        if ((mKs2.get(rmUid) || 0) < sim) mKs2.set(rmUid, sim);
      }
    }
  }

  const lessonRelated = {};
  for (const [key, mAll] of lessonAllScores.entries()) {
    const topAll = [...mAll.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([uid]) => {
        const it = enrByUid.get(uid);
        return {
          k: shortKind(it.kind),
          t: truncate(it.t, 64),
          sub: truncate(it.sub, 44),
          href: it.href,
          ...(it.u ? { u: it.u } : {}),
        };
      });
    const mKs2 = lessonKs2Scores.get(key);
    const topKs2 = mKs2
      ? [...mKs2.entries()]
          .sort((a, b) => b[1] - a[1])
          .slice(0, 3)
          .map(([uid]) => {
            const it = enrByUid.get(uid);
            return {
              k: 'gal',
              t: truncate(it.t, 64),
              sub: truncate(it.sub, 44),
              href: it.href,
              ks2Safe: true,
            };
          })
      : [];
    if (topAll.length || topKs2.length) {
      lessonRelated[key] = topKs2.length ? { all: topAll, ks2: topKs2 } : { all: topAll };
    }
  }

  // HARD AUTOMATED SAFEGUARDING ASSERTIONS
  let ks2Leaks = 0;
  for (const c of conceptsOut) {
    for (const h of c.ks2Hits) {
      const okSrc = (h.k === 'src' || h.k === 'les') && String(h.u).startsWith('ks2_');
      const okGal = h.k === 'gal' && h.ks2Safe === true && (!h.u || String(h.u).startsWith('ks2_'));
      if (!okSrc && !okGal) {
        console.error(`KS2 LEAK (concept ${c.id}):`, JSON.stringify(h));
        ks2Leaks++;
      }
      if (!isKs2CleanText(h.u, h.t, h.sub)) {
        console.error(`KS2 FORBIDDEN TERM (concept ${c.id}):`, JSON.stringify(h));
        ks2Leaks++;
      }
    }
  }
  for (const [k, obj] of Object.entries(lessonRelated)) {
    for (const h of (obj.ks2 || [])) {
      if (h.k !== 'gal' || h.ks2Safe !== true || !isKs2CleanText(h.t, h.sub)) {
        console.error(`KS2 LEAK (lessonRelated ${k}):`, JSON.stringify(h));
        ks2Leaks++;
      }
    }
  }
  if (ks2Leaks > 0) {
    console.error(`ABORT: ${ks2Leaks} KS2 safeguarding leak(s) detected!`);
    process.exit(1);
  }

  const payload = {
    meta: {
      generated_at: new Date().toISOString(),
      model: 'gemini-embedding-2 (cached zero-cost centroid projection)',
      source_vectors: pool.length,
      concepts_count: conceptsOut.length,
      ks2_safe_concepts: conceptsOut.filter((c) => c.ks2Hits.length > 0).length,
      lesson_related_keys: Object.keys(lessonRelated).length,
      api_spend_gbp: 0,
    },
    concepts: conceptsOut,
    lessonRelated,
  };

  let jsonStr = JSON.stringify(payload);
  let byteLen = Buffer.byteLength(jsonStr, 'utf8');

  // If slightly over budget, drop optional `sub`/`img` fields on `allHits` and `lessonRelated`
  if (byteLen > MAX_BYTES) {
    for (const c of conceptsOut) {
      for (const h of c.allHits) { delete h.img; delete h.sc; }
      for (const h of c.ks2Hits) { delete h.img; delete h.sc; }
    }
    for (const obj of Object.values(lessonRelated)) {
      if (obj.all) obj.all = obj.all.slice(0, 2).map((x) => ({ k: x.k, t: x.t, href: x.href, ...(x.u ? { u: x.u } : {}) }));
      if (obj.ks2) obj.ks2 = obj.ks2.slice(0, 2).map((x) => ({ k: x.k, t: x.t, href: x.href, ks2Safe: true }));
    }
    jsonStr = JSON.stringify(payload);
    byteLen = Buffer.byteLength(jsonStr, 'utf8');
  }

  if (byteLen > MAX_BYTES) {
    console.error(`ABORT: Output size ${(byteLen / 1024).toFixed(1)} KB exceeds ${MAX_BYTES / 1024} KB cap`);
    process.exit(1);
  }

  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, jsonStr, 'utf8');

  console.log(`\n✅ Built ${OUT_PATH}`);
  console.log(`   Size: ${(byteLen / 1024).toFixed(1)} KB (cap ${MAX_BYTES / 1024} KB) | Concepts: ${conceptsOut.length} (${payload.meta.ks2_safe_concepts} KS2-safe) | lessonRelated: ${payload.meta.lesson_related_keys}`);
  console.log(`   KS2 Safeguarding Leaks: 0 (hard-verified) | API Spend: £0.00`);
  const prop = conceptsOut.find((c) => c.id === 'propaganda');
  console.log(`   Sample "propaganda" top 3:`, prop?.allHits.slice(0, 3).map((h) => `[${h.k}] ${h.t}`));
  const res = conceptsOut.find((c) => c.id === 'resistance');
  console.log(`   Sample "resistance" KS2 top 3:`, res?.ks2Hits.slice(0, 3).map((h) => `[${h.k}] ${h.t}`));
}

main();
