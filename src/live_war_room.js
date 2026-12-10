/**
 * The History Revision Hub — Live Classroom Decision Room (v2)
 * Zero-Login, Zero-PII, Zero-Free-Text Synchronous Historical Decision & Peer Instruction Engine
 * Tailored for Year 7 Medieval England Lesson 1 (1066 & Hastings) & Lesson 2 (Castles, Law & Domesday)
 */

import { getScopedChessEndpoint } from './engine/staff_auth.js';
import { isStaffModeActive } from './data/unit_resources_catalog.js';
import { getCallsignsForUnit } from './data/historical_callsigns.js';

const BASE_SYNC_URL =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
    ? 'https://historyrevisionhub.co.uk/api/chess_sync'
    : '/api/chess_sync';

export const MEDIEVAL_CALLSIGNS = getCallsignsForUnit('medieval_england');

export const WARROOM_TEAM_PRESETS = {
  realms: [
    { id: 'wessex', name: 'Wessex', full: 'Earldom of Wessex', icon: '🐉', color: '#2563eb', bg: 'rgba(37,99,235,0.16)', border: '#60a5fa' },
    { id: 'normandy', name: 'Normandy', full: 'Duchy of Normandy', icon: '🦁', color: '#d97706', bg: 'rgba(217,119,6,0.16)', border: '#fbbf24' },
    { id: 'mercia', name: 'Mercia', full: 'Earldom of Mercia', icon: '🦅', color: '#7c3aed', bg: 'rgba(124,58,237,0.16)', border: '#a78bfa' },
    { id: 'northumbria', name: 'Northumbria', full: 'Earldom of Northumbria', icon: '🐺', color: '#0d9488', bg: 'rgba(13,148,136,0.16)', border: '#2dd4bf' },
  ],
  houses: [
    { id: 'warrior', name: 'Warrior', full: 'Warrior House', icon: '🛡️', color: '#2563eb', bg: 'rgba(37,99,235,0.16)', border: '#60a5fa' },
    { id: 'invincible', name: 'Invincible', full: 'Invincible House', icon: '⚡', color: '#d97706', bg: 'rgba(217,119,6,0.16)', border: '#fbbf24' },
    { id: 'dreadnought', name: 'Dreadnought', full: 'Dreadnought House', icon: '⚓', color: '#0d9488', bg: 'rgba(13,148,136,0.16)', border: '#2dd4bf' },
    { id: 'victory', name: 'Victory', full: 'Victory House', icon: '👑', color: '#7c3aed', bg: 'rgba(124,58,237,0.16)', border: '#a78bfa' },
  ],
};

export const WARROOM_SCENARIOS = {
  med7_l1: {
    id: 'med7_l1',
    ethicalTier: 'green',
    badge: 'YEAR 7 · MEDIEVAL LESSON 1',
    title: '1066: Battle for the English Crown',
    enquiry: 'Why did William of Normandy win the Battle of Hastings in 1066?',
    codeWords: ['SENLAC', 'HASTINGS', 'CROWN', 'WITAN', 'BAYEUX'],
    lockInTakeaways: {
      constraint: 'Harold fought at Hastings after a 435-mile forced march and victory at Stamford Bridge just 19 days earlier.',
      misconception: 'William did not win simply by outnumbering England—both armies at Senlac Hill were roughly 7,000–8,000 strong; tactical discipline and timing decided the day.',
      keyTerm: 'Feigned Retreat — a deliberate cavalry fake-withdrawal used to lure defenders out of their Shield Wall.',
    },
    rounds: [
      {
        type: 'check',
        date: '5–6 January 1066 · Westminster',
        title: 'Quick Check 1: The Succession Void',
        roleMandate: '5–6 Jan 1066 · Historical Analyst Checking the Rules of Succession',
        constraints: [
          'King Edward the Confessor died on 5 January 1066 with no surviving children.',
          'England faced rival claimants across the North Sea and English Channel.',
        ],
        fogOfWar: 'Unknown on 6 Jan: Whether Duke William or Harald Hardrada could assemble an invasion fleet before autumn.',
        prompt:
          'King Edward the Confessor dies childless. What gave Harold Godwinson the immediate practical advantage inside England within 24 hours?',
        options: [
          'A signed royal will naming Harold automatically overruled all foreign claims without approval',
          'Being chosen by the Witan and crowned immediately gave him control of the treasury and army',
          'Harold was Edward’s closest surviving blood relative, making his claim legally unbeatable',
          'Pope Alexander II immediately sent a Papal Banner backing Harold’s coronation in Westminster',
        ],
        correctIdx: 1,
        glossary: [
          { term: 'Witan', def: 'The royal council of senior English earls and bishops who chose and advised the king.' },
          { term: 'Fyrd', def: 'Part-time Anglo-Saxon soldiers called up to defend their shire for a limited time.' },
        ],
        talkPrompt: 'Turn & Talk (45s): Explain to your partner why control of the Witan and treasury mattered more on 6 January than a foreign promise.',
        revealHeadline: 'Harold Godwinson Crowned Within 24 Hours!',
        revealFact:
          'England had no automatic eldest-son rule in 1066. Being elected by the Witan and crowned in Westminster Abbey on 6 January gave Harold the royal treasury and the right to summon the fyrd — forcing both rivals to risk dangerous sea invasions.',
        realityMirrorPrompt: 'Class Discussion: If Harold held the treasury and home advantage in January, why was his position still fragile by September?',
      },
      {
        type: 'dilemma',
        date: '20 September 1066 · London & Yorkshire',
        title: 'Decision 2: The Twin-Invasion Trap',
        roleMandate: '20 Sept 1066 · Advisor to King Harold II in London',
        constraints: [
          'Your fyrd militia stood down for the harvest on 8 September; William’s fleet is still stuck in Normandy.',
          'Urgent riders report Harald Hardrada has crushed the northern earls near York with 300 Viking ships.',
        ],
        fogOfWar: 'Unknown to Harold: Channel winds will shift on 27 September, landing Duke William at Pevensey just 3 days after Stamford Bridge.',
        prompt:
          'Hardrada’s Vikings are seizing York while William waits across the Channel. What strategic gamble should Harold take right now?',
        options: [
          'Hold the south coast to block William and leave northern earls to fight Hardrada alone',
          'Offer Hardrada silver Danegeld to sail his Viking fleet back to Norway',
          'Force-march north to smash Hardrada by surprise, then race straight back south',
          'Split the elite Housecarls in half so one group guards Sussex while one marches north',
        ],
        historicalIdx: 2,
        reasons: [
          'Stops the northern invasion fast before York falls',
          'Protects London and southern coasts first',
          'Avoids splitting elite troops against two armies',
        ],
        glossary: [
          { term: 'Housecarls', def: 'Harold’s elite, full-time professional bodyguard troops armed with two-handed battleaxes.' },
          { term: 'Danegeld', def: 'Silver paid to Viking invaders to persuade them to leave without fighting.' },
        ],
        talkPrompt: 'Turn & Talk (45s): Convince your neighbour which gamble keeps England safest — and name the biggest risk your option creates.',
        revealHeadline: 'Harold Force-Marched North — Triumph at Stamford Bridge, Exhaustion Before Hastings!',
        revealFact:
          'Harold marched 185 miles north in 4 days and annihilated Hardrada at Stamford Bridge (25 Sept). Three days later, shifting winds landed William at Pevensey, forcing Harold to march 250 miles south with depleted Housecarls.',
        realityMirrorPrompt: 'Class Discussion: Knowing Channel winds pinned William down all summer, was Harold’s northern gamble brilliant leadership or a fatal mistake?',
      },
      {
        type: 'dilemma',
        date: 'Afternoon, 14 October 1066 · Senlac Hill',
        title: 'Decision 3: Breaking the Shield Wall',
        roleMandate: 'Mid-Afternoon, 14 Oct 1066 · Commander in Duke William’s Council',
        constraints: [
          'For six hours, your archers and uphill cavalry charges have bounced off Harold’s locked Shield Wall.',
          'Your left flank panicked when rumour spread that you were killed; daylight is fading and supplies are low.',
        ],
        fogOfWar: 'Unknown to William at noon: Exhausted fyrd militia on Harold’s flanks are tempted to break ranks and chase retreating riders.',
        prompt:
          'The sun is dropping and the Anglo-Saxon Shield Wall still holds the ridge. What decisive order does William’s Council give next?',
        options: [
          'Withdraw back to Hastings before dusk and dig a fortified camp for the winter',
          'Order every remaining knight to launch one massive all-out cavalry charge straight uphill',
          'Rally the troops and stage a Feigned Retreat to lure defenders downhill off the ridge',
          'Send bishops up Senlac Hill to offer Harold a truce dividing England in two',
        ],
        historicalIdx: 2,
        reasons: [
          'Uses cavalry speed to break the locked ridge line',
          'Saves men from heavy losses in another uphill charge',
          'Exploits tired militia discipline late in the day',
        ],
        glossary: [
          { term: 'Shield Wall', def: 'A tight wall of overlapping wooden shields protecting foot soldiers from arrows and horses.' },
          { term: 'Feigned Retreat', def: 'Pretending to flee in panic so defenders break formation and chase downhill.' },
        ],
        talkPrompt: 'Turn & Talk (45s): Why would another straight uphill charge fail — and why is a fake retreat risky if your own troops really panic?',
        revealHeadline: 'Helmet Tipped Back + The Feigned Retreat Shatters the Ridge!',
        revealFact:
          'William tipped back his helmet to prove he lived, then twice ordered cavalry to stage a Feigned Retreat. Exhausted fyrd defenders chased downhill and were surrounded, opening fatal gaps around Harold before Norman victory.',
        realityMirrorPrompt: 'Class Discussion: If the Shield Wall held for six hours, did Norman tactics win the battle or did Saxon exhaustion break it?',
      },
      {
        type: 'check',
        date: '14 October 1066 · Historical Explanation',
        title: 'Quick Check 4: Busting the 1066 Myth',
        roleMandate: 'Post-Battle Review · Historian Weighing the Causes of Victory',
        constraints: [
          'Both armies at Senlac Hill numbered roughly 7,000 to 8,000 fighters.',
          'Harold fought with tired troops and lost his brothers early, yet held the ridge until late afternoon.',
        ],
        fogOfWar: 'Key Verdict Check: Separate popular myths from what chroniclers and battlefield archaeology actually support.',
        prompt:
          'Which explanation BEST accounts for why William won at Hastings instead of relying on a common 1066 myth?',
        options: [
          'William brought nearly 25,000 knights, outnumbering the Anglo-Saxon army three to one',
          'William combined archers, infantry, and Feigned Retreats against an exhausted, depleted army',
          'Anglo-Saxon warriors lacked metal armour or axes and fought mostly with wooden farm tools',
          'Heavy rain flooded the top of Senlac Hill so Harold’s Shield Wall collapsed into the mud',
        ],
        correctIdx: 1,
        glossary: [
          { term: 'Combined Arms', def: 'Coordinating archers, foot soldiers, and mounted knights together in one battle plan.' },
          { term: 'Bayeux Tapestry', def: 'An 11th-century embroidered cloth recording the Norman version of the conquest.' },
        ],
        talkPrompt: 'Turn & Talk (45s): Spot which three options are myths — and test how sure your partner feels about their pick.',
        revealHeadline: 'Tactics, Leadership & Exhaustion — Not Huge Numbers!',
        revealFact:
          'William did not have a giant numerical advantage, and Harold’s Housecarls were elite, armoured warriors. Victory came from combining archers, infantry, and Feigned Retreats against an army weakened by 435 miles of marching.',
        realityMirrorPrompt: 'Class Discussion: Which single factor would you move onto first in an essay on why William won?',
      },
    ],
    spectrum: {
      question: 'What mattered MORE in deciding who won in 1066?',
      leftLabel: '⚔️ William’s Skill & Tactics',
      leftSub: 'Papal banner, combined archers & cavalry, Feigned Retreat',
      rightLabel: '🎲 Harold’s Bad Luck & Exhaustion',
      rightSub: 'Twin invasions, shifting Channel winds, 435-mile march',
      evidenceCards: [
        '⚔️ The Feigned Retreat lured defenders off Senlac Hill',
        '⛵ Shifting winds landed William 3 days after Stamford Bridge',
        '🥾 435 miles of forced marching exhausted Harold’s Housecarls',
        '🏹 Combined Norman archers, infantry & mounted knights',
      ],
    },
  },

  med7_l2: {
    id: 'med7_l2',
    ethicalTier: 'amber_mixed',
    badge: 'YEAR 7 · MEDIEVAL LESSON 2',
    title: 'Castles, Law & Domesday (1066–1086)',
    enquiry: 'How did fewer than 10,000 Normans control two million Anglo-Saxons?',
    codeWords: ['DOMESDAY', 'MOTTE', 'CASTLE', 'NORMAN', 'FEUDAL'],
    lockInTakeaways: {
      constraint: 'Fewer than 10,000 Normans ruled roughly 2 million Anglo-Saxons by pairing rapid castles with land reform and written tax records.',
      misconception: 'Norman control did not rely on force alone—by 1086, legal land transfers (Feudalism) and the Domesday audit locked in long-term rule.',
      keyTerm: 'Feudal System — granting seized English land to Norman barons in return for knight service and loyalty.',
    },
    rounds: [
      {
        type: 'dilemma',
        date: '1066–1068 · Across the English Shires',
        title: 'Decision 1: Securing the Shires',
        roleMandate: 'Late 1066 · Master Castellan Advising King William',
        constraints: [
          'Fewer than 10,000 Normans face 2 million hostile Anglo-Saxons across towns and countryside.',
          'Stone keeps take several years to quarry and build, while rebellions can erupt in days.',
        ],
        fogOfWar: 'Unknown in late 1066: Major rebellions will soon break out in Exeter, Mercia, and Yorkshire.',
        prompt:
          'You need fortified bases across English towns within two weeks, not two years. How do William’s commanders lock down the shires?',
        options: [
          'Build rapid timber Motte-and-Bailey forts on earth mounds using forced local labour',
          'Station two armed Norman guards inside every Anglo-Saxon parish church',
          'Import pre-cut stone fortress blocks across the Channel from Normandy',
          'Hold only coastal ports like Dover and leave inland shires to Saxon earls',
        ],
        historicalIdx: 0,
        reasons: [
          'Can be raised in 7–14 days to deter rebels fast',
          'Uses local materials and existing town roads',
          'Creates a secure base for mounted patrols',
        ],
        glossary: [
          { term: 'Motte-and-Bailey', def: 'A wooden keep on a steep earth mound (motte) overlooking a fenced courtyard (bailey).' },
          { term: 'Castellan', def: 'The Norman commander placed in charge of a castle and surrounding district.' },
        ],
        talkPrompt: 'Turn & Talk (45s): Why were wooden castles more useful in 1067 than waiting years for stone keeps, even though wood can burn?',
        revealHeadline: '500+ Motte-and-Bailey Castles Spring Up Across England!',
        revealFact:
          'Raised in 7–14 days with forced local labour, Motte-and-Bailey forts towered over towns and housed mounted Norman garrisons ready to ride out and crush trouble within hours.',
        realityMirrorPrompt: 'Class Discussion: Later, William rebuilt key forts like Portchester Castle in stone. Why switch from wood to stone once power was steadier?',
      },
      {
        type: 'check',
        ethicalAnalytical: true,
        date: 'Winter 1069–1070 · Yorkshire & The North',
        title: 'Analytical Quick Check 2: The Harrying of the North',
        roleMandate: 'Historian Analysis · Examining Northern Rebellion & Scorched-Earth Rule',
        constraints: [
          'In 1069, northern rebels joined a Danish invasion fleet and wiped out the Norman garrison at York.',
          'William feared a combined Danish and English rising could topple his thin Norman grip.',
        ],
        fogOfWar: 'Historical Record: Chronicler Orderic Vitalis and the 1086 Domesday Book later recorded severe famine and vast tracts marked "waste".',
        prompt:
          'Looking as a historian at 1069: why did William respond to the York rebellion with the scorched-earth Harrying of the North rather than normal fines?',
        options: [
          'He wanted to win northern popularity by cancelling taxes across Yorkshire',
          'He aimed to permanently break northern power and deny Danish fleets food or shelter',
          'He planned to build a stone border wall stretching all the way from Chester to Hull',
          'He lacked cavalry in winter so he withdrew Norman troops south of the River Thames',
        ],
        correctIdx: 1,
        glossary: [
          { term: 'Harrying of the North', def: 'William’s 1069–70 winter campaign destroying northern crops, homes, and livestock to crush rebellion.' },
          { term: 'Waste', def: 'The Domesday Book term for land recorded as ruined, abandoned, or worth zero tax.' },
        ],
        talkPrompt: 'Turn & Talk (45s): Discuss as historians — what threat made William choose extreme destruction, and what was the human cost?',
        revealHeadline: 'Strategic Deterrence Through Severe Devastation',
        revealFact:
          'William’s troops burned villages, crops, and livestock between York and Durham to make future rebellion and Danish wintering impossible. Chronicler Orderic Vitalis condemned the resulting famine, and 16 years later Domesday still marked vast areas as "waste".',
        realityMirrorPrompt: 'Class Discussion: Why do chroniclers like Orderic Vitalis—who was half-English and half-Norman—judge this campaign so harshly?',
      },
      {
        type: 'dilemma',
        date: '1070–1086 · Land, Barons & Loyalty',
        title: 'Decision 3: Replacing the Ruling Class',
        roleMandate: '1070 · Royal Chancellor Organising Long-Term Norman Rule',
        constraints: [
          'Paying cash mercenaries every month drains the royal silver treasury fast.',
          'Several Anglo-Saxon earls who kept land after 1066 have joined plots or rebellions.',
        ],
        fogOfWar: 'Unknown in 1070: Over the next 16 years, rebellions will come not only from English rebels, but from ambitious Norman barons too.',
        prompt:
          'How should William permanently replace the Anglo-Saxon ruling class while securing thousands of loyal knights without paying weekly cash wages?',
        options: [
          'Hire foreign mercenaries funded by raising silver taxes every month',
          'Grant seized Saxon estates to Norman barons in return for sworn knight service',
          'Hold annual village elections so shires choose their own local leaders',
          'Leave all land with Saxon earls provided they learn to speak Norman French',
        ],
        historicalIdx: 1,
        reasons: [
          'Ties barons’ wealth directly to loyal military service',
          'Removes rebellious English earls from power',
          'Avoids draining royal silver on weekly wages',
        ],
        glossary: [
          { term: 'Feudalism', def: 'A hierarchy where the king lent land to barons in exchange for loyalty, taxes, and knights.' },
          { term: 'Barons', def: 'Wealthy Norman lords given large English estates directly from the King.' },
        ],
        talkPrompt: 'Turn & Talk (45s): Why does lending land (which the king can take back) give William stronger control than paying cash wages?',
        revealHeadline: 'Over 80% of English Land Transferred Under Feudalism!',
        revealFact:
          'William confiscated most Anglo-Saxon estates and redistributed over 80% of land to Norman barons and church leaders, binding every baron’s wealth to loyalty and supplying knights for the Crown.',
        realityMirrorPrompt: 'Class Discussion: How did scattering each baron’s estates across different counties stop barons growing strong enough to overthrow William?',
      },
      {
        type: 'check',
        date: 'Christmas 1085–1086 · Gloucester to Winchester',
        title: 'Quick Check 4: Why "Domesday"?',
        roleMandate: '1086 · Historian Checking the Purpose of the Great Survey',
        constraints: [
          'In 1085, a fresh Danish invasion threat forced William to check how much tax and troops England could raise.',
          'Royal commissioners audited 13,418 settlements under oath, counting every manor, ox, mill, and plough.',
        ],
        fogOfWar: 'Key Verdict Check: Test why ordinary Anglo-Saxons gave this survey such a dramatic nickname.',
        prompt:
          'Why did Anglo-Saxons nickname William’s 1086 Great Survey the "Domesday" (Judgement Day) Book?',
        options: [
          'Because commissioners wrote the book inside ruined monasteries after the Harrying',
          'Because, like the Last Judgement, its written verdict on land and tax could not be appealed',
          'Because it predicted the exact year when Norman rule over England would end',
          'Because every baron had to sign a peace charter limiting the king’s power at Winchester',
        ],
        correctIdx: 1,
        glossary: [
          { term: 'Domesday Book', def: 'The 1086 written survey recording who owned land and what taxes were owed across England.' },
          { term: 'Commissioners', def: 'Royal officials sent to counties to question villagers and lords under oath.' },
        ],
        talkPrompt: 'Turn & Talk (45s): Spot the anachronistic Magna Carta trap in Option D, and check how sure your partner is.',
        revealHeadline: '1086: Written Knowledge Seals Norman Control!',
        revealFact:
          'Anglo-Saxons called it "Domesday" (Judgement Day) because its written record of land ownership, feudal duty, and tax was final — giving the king total administrative knowledge of his realm.',
        realityMirrorPrompt: 'Class Discussion: If castles terrified rebels in 1067, why did a giant tax book matter even more by 1086?',
      },
    ],
    spectrum: {
      question: 'How did 10,000 Normans REALLY hold down 2 Million Anglo-Saxons?',
      leftLabel: '🔥 Force & Deterrence',
      leftSub: '500+ Castle Garrisons & the 1069–70 Harrying of the North',
      rightLabel: '📜 Law, Land & Organisation',
      rightSub: 'Feudal Land Transfers & the 1086 Domesday Audit',
      evidenceCards: [
        '🏰 500+ Motte-and-Bailey & stone castles policed every shire',
        '🔥 Harrying of the North left Yorkshire "waste" for 16 years',
        '⛓️ Feudalism transferred 80%+ of land to loyal Norman barons',
        '📖 Domesday Book audited 13,418 settlements for royal tax',
      ],
    },
  },
};

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];
// Colourblind-safe palette (Blue, Amber, Purple, Teal — zero red/green choice encoding)
const OPTION_COLORS = ['#2563eb', '#d97706', '#7c3aed', '#0d9488'];
const CERTAINTY_META = {
  1: { label: 'Unsure', short: '1 · Unsure', rightPts: 1, wrongPts: 0 },
  2: { label: 'Fairly Sure', short: '2 · Fairly Sure', rightPts: 2, wrongPts: -2 },
  3: { label: 'Very Sure', short: '3 · Very Sure', rightPts: 3, wrongPts: -6 },
};

function esc(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getOrCreatePupilDeviceId() {
  try {
    let id = localStorage.getItem('hh_warroom_pupil_id');
    if (!id) {
      id = 'wr_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
      localStorage.setItem('hh_warroom_pupil_id', id);
    }
    return id;
  } catch {
    return 'wr_' + Math.random().toString(36).slice(2, 10);
  }
}

function generateRoomCode(scenarioId) {
  const words = WARROOM_SCENARIOS[scenarioId]?.codeWords || ['CROWN', 'SENLAC', 'CASTLE'];
  const word = words[Math.floor(Math.random() * words.length)];
  const num = Math.floor(10 + Math.random() * 89);
  return `${word}-${num}`;
}

async function apiPost(payload) {
  const url = getScopedChessEndpoint(BASE_SYNC_URL);
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return res.json();
}

async function apiPoll(roomCode) {
  const base = getScopedChessEndpoint(BASE_SYNC_URL);
  const sep = base.includes('?') ? '&' : '?';
  const res = await fetch(
    `${base}${sep}action=warroom_poll&roomCode=${encodeURIComponent(roomCode)}`,
    { cache: 'no-store' },
  );
  return res.json();
}

const WARROOM_SESSION_KEY = 'hh_warroom_active_session_v1';

// ============================================================================
// CALM CLASSROOM AUDIO DIRECTOR (Silent by Default per SEND & Cognitive Load)
// ============================================================================
const WR_MUSIC_MELODY = [
  523.25, 0, 659.25, 587.33, 659.25, 0, 783.99, 0,
  659.25, 587.33, 523.25, 0, 587.33, 0, 0, 0,
  440.0, 0, 523.25, 659.25, 587.33, 0, 523.25, 0,
  493.88, 0, 440.0, 392.0, 440.0, 0, 0, 0,
];
const WR_MUSIC_BASS = [
  130.81, 0, 0, 130.81, 196.0, 0, 130.81, 0,
  110.0, 0, 0, 110.0, 164.81, 0, 110.0, 0,
];

class DecisionRoomAudioDirector {
  constructor() {
    this.ctx = null;
    this.musicEnabled = false;
    this.sfxEnabled = false;
    this.timerId = null;
    this.step = 0;
    this.mode = 'lobby';
  }

  ensureCtx() {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
      window.__hhRegisterAudioCtx?.(this.ctx);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  startMusic(mode = 'lobby') {
    this.mode = mode;
    if (!this.musicEnabled) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    if (this.timerId) clearInterval(this.timerId);
    const stepMs = mode === 'round' ? 210 : 250;
    this.timerId = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      if (!this.musicEnabled || !this.ctx || this.ctx.state !== 'running') return;
      this.playStep(this.step++);
    }, stepMs);
  }

  setMode(mode) {
    if (this.mode === mode && this.timerId) return;
    this.mode = mode;
    if (this.musicEnabled && this.timerId) {
      this.startMusic(mode);
    }
  }

  stopMusic() {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  toggleMusic() {
    this.musicEnabled = !this.musicEnabled;
    if (this.musicEnabled) this.startMusic(this.mode);
    else this.stopMusic();
    return this.musicEnabled;
  }

  toggleSfx() {
    this.sfxEnabled = !this.sfxEnabled;
    if (this.sfxEnabled) this.ensureCtx();
    return this.sfxEnabled;
  }

  playStep(idx) {
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;
    const mel = WR_MUSIC_MELODY[idx % WR_MUSIC_MELODY.length];
    const bass = WR_MUSIC_BASS[idx % WR_MUSIC_BASS.length];
    if (mel) this.tone(mel, 'triangle', now, 0.16, 0.045);
    if (bass) this.tone(bass, 'sine', now, 0.22, 0.055);
  }

  tone(freq, type, start, dur, vol) {
    const ctx = this.ctx;
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    g.gain.setValueAtTime(0.0008, start);
    g.gain.linearRampToValueAtTime(vol, start + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0008, start + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + dur + 0.02);
  }

  playJoinPop() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.tone(587.33, 'sine', now, 0.09, 0.07);
    this.tone(880.0, 'sine', now + 0.06, 0.12, 0.07);
  }

  playRevealChord() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((f, i) => {
      this.tone(f, 'triangle', now + i * 0.06, 0.3, 0.07);
    });
  }

  playPodiumFanfare() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.tone(f, 'triangle', now + i * 0.09, 0.4, 0.08);
    });
  }
}

const wrAudio = new DecisionRoomAudioDirector();

function saveActivePupilSession(data) {
  try {
    if (!data) sessionStorage.removeItem(WARROOM_SESSION_KEY);
    else sessionStorage.setItem(WARROOM_SESSION_KEY, JSON.stringify(data));
  } catch {}
}

function loadActivePupilSession() {
  try {
    const raw = sessionStorage.getItem(WARROOM_SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

// Live in-memory UI state
const wrState = {
  role: null, // 'host' | 'pupil' | null
  roomCode: '',
  hostToken: '',
  ctrl: null,
  pupils: [],
  pollTimer: null,
  tickTimer: null,
  prevPupilCount: 0,
  wasReadLocked: false,
  // Host local accessibility & discreet controls
  hostTheme: 'dark', // 'dark' | 'cream'
  hostLargeText: false,
  hostPeekSplit: false,
  // Pupil local state
  pupilId: '',
  selectedCallsign: MEDIEVAL_CALLSIGNS[0],
  selectedFaction: 'wessex',
  joinCodeInput: '',
  joinError: '',
  localAnswers: [null, null, null, null],
  localVote1: [null, null, null, null],
  localReasons: [null, null, null, null],
  localCertainty: [2, 2, 2, 2],
  localSliderVal: 50,
  localSliderTouched: false,
  localEvidenceIdx: 0,
  submitting: false,
};

function stopTimers() {
  if (wrState.pollTimer) {
    clearInterval(wrState.pollTimer);
    wrState.pollTimer = null;
  }
  if (wrState.tickTimer) {
    clearInterval(wrState.tickTimer);
    wrState.tickTimer = null;
  }
}

function getOverlayRoot() {
  let el = document.getElementById('hh-live-warroom-overlay');
  if (!el) {
    el = document.createElement('div');
    el.id = 'hh-live-warroom-overlay';
    document.body.appendChild(el);
  }
  return el;
}

/**
 * Calm Team Council Overview: evaluates Quick Check accuracy across non-analytical
 * 'check' rounds only (never gamifies open dilemmas or ethicalAnalytical topics).
 */
function computeTeamStandings(scenario, teamMode, pupils, upToRoundIdx, includeCurrentReveal) {
  const teams = WARROOM_TEAM_PRESETS[teamMode === 'houses' ? 'houses' : 'realms'];
  const maxRound = includeCurrentReveal ? upToRoundIdx : upToRoundIdx - 1;

  return teams
    .map((t) => {
      const members = pupils.filter((p) => p.faction === t.id);
      let correct = 0;
      let attempted = 0;
      let participatedRounds = 0;

      members.forEach((m) => {
        for (let r = 0; r <= maxRound && r < scenario.rounds.length; r++) {
          const rd = scenario.rounds[r];
          const ans = m.answers?.[r];
          if (ans !== null && ans !== undefined) {
            participatedRounds++;
            if (rd.type === 'check' && !rd.ethicalAnalytical) {
              attempted++;
              if (ans === rd.correctIdx) correct++;
            }
          }
        }
      });

      const accuracyPct = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
      return {
        ...t,
        memberCount: members.length,
        correct,
        attempted,
        participatedRounds,
        accuracyPct,
      };
    })
    .sort(
      (a, b) =>
        (b.memberCount > 0 ? 1 : 0) - (a.memberCount > 0 ? 1 : 0) ||
        b.accuracyPct - a.accuracyPct ||
        b.participatedRounds - a.participatedRounds,
    );
}

function getRoundAnswerTarget(round) {
  return round.type === 'check' ? round.correctIdx : round.historicalIdx;
}

function computeTopMisconception(scenario, pupils) {
  let worstRound = null;
  let worstErrRate = -1;
  let worstWrongOption = null;

  scenario.rounds.forEach((rd, rIdx) => {
    if (rd.type !== 'check') return;
    const answered = pupils.filter((p) => p.answers?.[rIdx] !== null && p.answers?.[rIdx] !== undefined);
    if (answered.length === 0) return;
    const wrong = answered.filter((p) => p.answers[rIdx] !== rd.correctIdx);
    const errRate = wrong.length / answered.length;
    if (errRate > worstErrRate && wrong.length > 0) {
      worstErrRate = errRate;
      worstRound = rd;
      const counts = [0, 0, 0, 0];
      wrong.forEach((p) => {
        if (counts[p.answers[rIdx]] !== undefined) counts[p.answers[rIdx]]++;
      });
      const topIdx = counts.indexOf(Math.max(...counts));
      worstWrongOption = rd.options[topIdx];
    }
  });

  if (worstRound && worstWrongOption) {
    return `${worstRound.title}: ${Math.round(worstErrRate * 100)}% initially tripped on "${worstWrongOption}". Remember: ${worstRound.revealHeadline}`;
  }
  return scenario.lockInTakeaways.misconception;
}

function getHostPalette() {
  const cream = wrState.hostTheme === 'cream';
  return {
    isCream: cream,
    rootBg: cream ? '#FAF6EE' : 'radial-gradient(circle at top, #1e293b 0%, #090d16 70%)',
    rootColor: cream ? '#1E293B' : '#f8fafc',
    cardBg: cream ? '#FFFFFF' : 'rgba(15,23,42,0.88)',
    cardHeroBg: cream ? '#FFFDF9' : 'linear-gradient(135deg, #111827 0%, #1e293b 100%)',
    cardSubBg: cream ? '#F3EDE0' : '#030712',
    border: cream ? '#D6CBB8' : '#334155',
    borderAccent: cream ? '#0369A1' : '#38bdf8',
    textMain: cream ? '#1E293B' : '#ffffff',
    textMuted: cream ? '#475569' : '#cbd5e1',
    textSoft: cream ? '#64748B' : '#94a3b8',
    badgeBg: cream ? '#FEF3C7' : 'rgba(251,191,36,0.18)',
    badgeText: cream ? '#92400E' : '#fbbf24',
    badgeBorder: cream ? '#D97706' : '#fbbf24',
    fogBg: cream ? '#F1F5F9' : 'rgba(30,41,59,0.9)',
    fogText: cream ? '#334155' : '#e2e8f0',
    revealBg: cream ? '#FFFBEB' : 'linear-gradient(135deg, rgba(251,191,36,0.16) 0%, rgba(15,23,42,0.95) 100%)',
    btnSecondaryBg: cream ? '#E2E8F0' : 'rgba(255,255,255,0.1)',
    btnSecondaryText: cream ? '#1E293B' : '#f8fafc',
    scaleFont: wrState.hostLargeText ? '1.12' : '1',
  };
}

// ============================================================================
// TEACHER BIG-SCREEN PROJECTOR RENDERER
// ============================================================================
function renderHostProjectorHtml() {
  const ctrl = wrState.ctrl;
  if (!ctrl) return '';
  const scenario = WARROOM_SCENARIOS[ctrl.scenarioId] || WARROOM_SCENARIOS.med7_l1;
  const teams = WARROOM_TEAM_PRESETS[ctrl.teamMode === 'houses' ? 'houses' : 'realms'];
  const pupils = wrState.pupils || [];
  const phase = ctrl.phase || 'lobby';
  const rIdx = ctrl.roundIdx || 0;
  const round = scenario.rounds[rIdx] || scenario.rounds[0];
  const pal = getHostPalette();

  const timerBudget = ctrl.timerSecs || 30;
  const elapsedSecs = ctrl.roundStartedAt ? Math.floor((Date.now() - ctrl.roundStartedAt) / 1000) : 0;
  const remainingSecs = Math.max(0, timerBudget - elapsedSecs);

  const lockSecsCfg = typeof ctrl.readLockSecs === 'number' ? ctrl.readLockSecs : 15;
  const readLockRemaining =
    phase === 'round' && ctrl.readLockUntil ? Math.max(0, Math.ceil((ctrl.readLockUntil - Date.now()) / 1000)) : 0;
  const isReadLocked = readLockRemaining > 0;

  const talkBudget = 45;
  const talkElapsed = ctrl.talkStartedAt ? Math.floor((Date.now() - ctrl.talkStartedAt) / 1000) : 0;
  const talkRemaining = Math.max(0, talkBudget - talkElapsed);

  const standings = computeTeamStandings(
    scenario,
    ctrl.teamMode,
    pupils,
    rIdx,
    phase === 'reveal' || phase === 'spectrum' || phase === 'revote' || phase === 'podium',
  );

  let bodyHtml = '';

  if (phase === 'lobby') {
    const joinUrl = `${window.location.origin}/?warroom=${ctrl.roomCode}`;
    bodyHtml = `
      <div style="display: grid; grid-template-columns: 1.05fr 1.25fr; gap: 20px; align-items: stretch; flex: 1;">
        <!-- Left: Room Code & Teacher Setup -->
        <div style="background: ${pal.cardHeroBg}; border: 2px solid ${pal.badgeBorder}; border-radius: 18px; padding: 20px 22px; display: flex; flex-direction: column; justify-content: space-between; box-shadow: 0 14px 34px rgba(0,0,0,0.22);">
          <div>
            <div style="font-size: 0.75rem; font-weight: 900; letter-spacing: 0.08em; text-transform: uppercase; color: ${pal.badgeText}; margin-bottom: 6px;">
              📡 STEP 1 · JOIN ON CLASSROOM DEVICES
            </div>
            <div style="font-size: 0.95rem; color: ${pal.textMuted}; margin-bottom: 10px; line-height: 1.4;">
              Click <strong>📡 Join Code</strong> at the top of The History Revision Hub and enter:
            </div>
            <div id="warroom-display-code" style="background: ${pal.cardSubBg}; border: 2.5px solid ${pal.borderAccent}; border-radius: 14px; padding: 14px; text-align: center; font-family: 'JetBrains Mono', monospace; font-size: 2.9rem; font-weight: 900; letter-spacing: 0.08em; color: ${pal.textMain}; margin-bottom: 10px;">
              ${esc(ctrl.roomCode)}
            </div>
            <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 14px;">
              <button type="button" onclick="window.copyWarRoomClassLink('${esc(joinUrl)}')" style="flex: 1; background: rgba(37,99,235,0.14); color: ${pal.isCream ? '#1d4ed8' : '#7dd3fc'}; border: 1px solid #2563eb; border-radius: 9px; padding: 9px 12px; font-size: 0.8rem; font-weight: 800; cursor: pointer;">
                📋 Copy 1-Click Pupil Join Link
              </button>
            </div>

            <!-- Lesson Mission, Team Structure, Read-First Lock & Timer -->
            <div style="border-top: 1px solid ${pal.border}; padding-top: 12px; display: flex; flex-direction: column; gap: 10px;">
              <div>
                <div style="font-size: 0.68rem; font-weight: 800; color: ${pal.textSoft}; text-transform: uppercase; margin-bottom: 5px;">Year 7 Decision Mission:</div>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px;">
                  <button type="button" onclick="window.hostSetWarRoomConfig({ scenarioId: 'med7_l1' })" style="background: ${ctrl.scenarioId === 'med7_l1' ? '#d97706' : pal.cardSubBg}; color: ${ctrl.scenarioId === 'med7_l1' ? '#ffffff' : pal.textMuted}; border: 1px solid ${ctrl.scenarioId === 'med7_l1' ? '#f59e0b' : pal.border}; border-radius: 8px; padding: 8px 10px; font-size: 0.78rem; font-weight: 900; cursor: pointer;">
                    ⚔️ Lesson 1: 1066 &amp; Hastings
                  </button>
                  <button type="button" onclick="window.hostSetWarRoomConfig({ scenarioId: 'med7_l2' })" style="background: ${ctrl.scenarioId === 'med7_l2' ? '#d97706' : pal.cardSubBg}; color: ${ctrl.scenarioId === 'med7_l2' ? '#ffffff' : pal.textMuted}; border: 1px solid ${ctrl.scenarioId === 'med7_l2' ? '#f59e0b' : pal.border}; border-radius: 8px; padding: 8px 10px; font-size: 0.78rem; font-weight: 900; cursor: pointer;">
                    🏰 Lesson 2: Castles &amp; Domesday
                  </button>
                </div>
              </div>

              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
                <div>
                  <div style="font-size: 0.68rem; font-weight: 800; color: ${pal.textSoft}; text-transform: uppercase; margin-bottom: 5px;">Council Groups:</div>
                  <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 5px;">
                    <button type="button" onclick="window.hostSetWarRoomConfig({ teamMode: 'realms' })" style="background: ${ctrl.teamMode !== 'houses' ? '#2563eb' : pal.cardSubBg}; color: ${ctrl.teamMode !== 'houses' ? '#ffffff' : pal.textMuted}; border: 1px solid ${ctrl.teamMode !== 'houses' ? '#3b82f6' : pal.border}; border-radius: 8px; padding: 6px 8px; font-size: 0.74rem; font-weight: 800; cursor: pointer;">
                      🛡️ Realms
                    </button>
                    <button type="button" onclick="window.hostSetWarRoomConfig({ teamMode: 'houses' })" style="background: ${ctrl.teamMode === 'houses' ? '#2563eb' : pal.cardSubBg}; color: ${ctrl.teamMode === 'houses' ? '#ffffff' : pal.textMuted}; border: 1px solid ${ctrl.teamMode === 'houses' ? '#3b82f6' : pal.border}; border-radius: 8px; padding: 6px 8px; font-size: 0.74rem; font-weight: 800; cursor: pointer;">
                      ⚓ Houses
                    </button>
                  </div>
                </div>
                <div>
                  <div style="font-size: 0.68rem; font-weight: 800; color: ${pal.textSoft}; text-transform: uppercase; margin-bottom: 5px;">📖 Read-First Lock:</div>
                  <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 5px;">
                    <button type="button" onclick="window.hostSetWarRoomConfig({ readLockSecs: 15 })" style="background: ${lockSecsCfg > 0 ? '#0d9488' : pal.cardSubBg}; color: ${lockSecsCfg > 0 ? '#ffffff' : pal.textMuted}; border: 1px solid ${lockSecsCfg > 0 ? '#14b8a6' : pal.border}; border-radius: 8px; padding: 6px 8px; font-size: 0.74rem; font-weight: 800; cursor: pointer;">
                      15s ON ★
                    </button>
                    <button type="button" onclick="window.hostSetWarRoomConfig({ readLockSecs: 0 })" style="background: ${lockSecsCfg === 0 ? '#0d9488' : pal.cardSubBg}; color: ${lockSecsCfg === 0 ? '#ffffff' : pal.textMuted}; border: 1px solid ${lockSecsCfg === 0 ? '#14b8a6' : pal.border}; border-radius: 8px; padding: 6px 8px; font-size: 0.74rem; font-weight: 800; cursor: pointer;">
                      OFF
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <div style="font-size: 0.68rem; font-weight: 800; color: ${pal.textSoft}; text-transform: uppercase; margin-bottom: 5px;">⏱️ Thinking Clock per Round (No Speed Bonuses):</div>
                <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px;">
                  ${[30, 45, 60]
                    .map(
                      (secs) => `
                    <button type="button" onclick="window.hostSetWarRoomConfig({ timerSecs: ${secs} })" style="background: ${timerBudget === secs ? '#2563eb' : pal.cardSubBg}; color: ${timerBudget === secs ? '#ffffff' : pal.textMuted}; border: 1px solid ${timerBudget === secs ? '#3b82f6' : pal.border}; border-radius: 8px; padding: 6px 8px; font-size: 0.76rem; font-weight: 900; cursor: pointer;">
                      ${secs}s${secs === 30 ? ' ★' : ''}
                    </button>
                  `,
                    )
                    .join('')}
                </div>
              </div>
            </div>
          </div>

          <button id="btn-warroom-start-r1" type="button" onclick="window.hostAdvanceWarRoom('round', 0)" style="margin-top: 14px; background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%); color: #ffffff; border: 2px solid #60a5fa; border-radius: 12px; padding: 13px 20px; font-size: 1.05rem; font-weight: 900; cursor: pointer; box-shadow: 0 8px 20px rgba(37,99,235,0.32);">
            📜 Launch Round 1 (${pupils.length} ${pupils.length === 1 ? 'Advisor' : 'Advisors'} Ready) →
          </button>
        </div>

        <!-- Right: 4 Council Groups Muster Roll -->
        <div style="background: ${pal.cardBg}; border: 1.5px solid ${pal.border}; border-radius: 18px; padding: 20px; display: flex; flex-direction: column; gap: 12px;">
          <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap;">
            <h3 style="margin: 0; font-size: 1.25rem; font-weight: 800; color: ${pal.textMain};">
              🛡️ Council Muster Roll (${pupils.length} Joined · Zero Personal Data)
            </h3>
            <span style="background: rgba(13,148,136,0.16); color: ${pal.isCream ? '#0f766e' : '#5eead4'}; border: 1px solid rgba(13,148,136,0.4); border-radius: 999px; padding: 3px 10px; font-size: 0.72rem; font-weight: 800;">
              🔒 Callsign-Safe · Tap any name to remove
            </span>
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; flex: 1;">
            ${teams
              .map((t) => {
                const members = pupils.filter((p) => p.faction === t.id);
                return `
                <div style="background: ${t.bg}; border: 1.5px solid ${t.border}; border-radius: 12px; padding: 12px; display: flex; flex-direction: column; gap: 8px;">
                  <div style="display: flex; justify-content: space-between; align-items: center;">
                    <span style="font-size: 0.95rem; font-weight: 900; color: ${pal.textMain};">${t.icon} ${esc(t.full)}</span>
                    <span style="background: rgba(15,23,42,0.55); color: #f8fafc; font-family: monospace; font-size: 0.8rem; font-weight: 900; padding: 2px 8px; border-radius: 999px;">${members.length}</span>
                  </div>
                  <div style="display: flex; flex-wrap: wrap; gap: 5px;">
                    ${
                      members.length > 0
                        ? members
                            .map(
                              (m) =>
                                `<button type="button" title="Tap to remove ${esc(m.callsign)}" onclick="window.hostKickWarRoomPupil('${esc(m.id)}', '${esc(m.callsign).replace(/'/g, '&#39;')}')" style="background: ${pal.isCream ? '#ffffff' : 'rgba(15,23,42,0.88)'}; color: ${pal.textMain}; border: 1px solid ${pal.border}; border-radius: 6px; padding: 3px 8px; font-size: 0.74rem; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; gap: 5px;"><span>${esc(m.callsign)}</span><span style="color:#d97706;font-weight:900;">&times;</span></button>`,
                            )
                            .join('')
                        : `<span style="font-size: 0.76rem; color: ${pal.textSoft}; font-style: italic;">Awaiting advisors…</span>`
                    }
                  </div>
                </div>
              `;
              })
              .join('')}
          </div>
        </div>
      </div>
    `;
  } else if (phase === 'round' || phase === 'talk' || phase === 'revote_round' || phase === 'reveal') {
    const isReveal = phase === 'reveal';
    const isTalk = phase === 'talk';
    const isRevoteRound = phase === 'revote_round';
    const isCheck = round.type === 'check';
    const targetIdx = getRoundAnswerTarget(round);
    const votedCount = pupils.filter(
      (p) => p.answers?.[rIdx] !== null && p.answers?.[rIdx] !== undefined,
    ).length;

    const typeBadgeLabel = round.ethicalAnalytical
      ? '🔍 ANALYTICAL QUICK CHECK (NO POINTS)'
      : isCheck
        ? '🎯 QUICK CHECK (PRIVATE CERTAINTY)'
        : '⚖️ HISTORICAL DILEMMA';

    const phasePill = isReveal
      ? '📜 REALITY MIRROR'
      : isTalk
        ? '🗣️ TURN & TALK (45s)'
        : isRevoteRound
          ? '🔄 VOTE 2 (PEER REVOTE)'
          : '🔒 BLIND VOTE 1';

    // Vote 1 vs Vote 2 delta counts
    const hasVote1Data = pupils.some((p) => p.vote1?.[rIdx] !== null && p.vote1?.[rIdx] !== undefined);
    const vote1Total = pupils.filter((p) => p.vote1?.[rIdx] !== null && p.vote1?.[rIdx] !== undefined).length;
    const revoteShifters = hasVote1Data
      ? pupils.filter(
          (p) =>
            p.vote1?.[rIdx] !== null &&
            p.vote1?.[rIdx] !== undefined &&
            p.answers?.[rIdx] !== null &&
            p.answers?.[rIdx] !== undefined &&
            p.vote1[rIdx] !== p.answers[rIdx],
        ).length
      : 0;

    // Anonymised CBM Alert on Quick Check reveal
    const highCertWrongCount =
      isReveal && isCheck
        ? pupils.filter(
            (p) =>
              p.answers?.[rIdx] !== null &&
              p.answers?.[rIdx] !== undefined &&
              p.answers[rIdx] !== targetIdx &&
              p.certainty?.[rIdx] === 3,
          ).length
        : 0;

    bodyHtml = `
      <div style="display: flex; flex-direction: column; gap: 12px; flex: 1;">
        <!-- Intelligence Anchor + Prompt Banner -->
        <div style="background: ${pal.cardHeroBg}; border: 2px solid ${isReveal ? pal.badgeBorder : isTalk ? '#7c3aed' : pal.borderAccent}; border-radius: 16px; padding: 16px 20px; display: flex; justify-content: space-between; align-items: stretch; gap: 18px; flex-wrap: wrap;">
          <div style="flex: 1; min-width: 300px;">
            <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 6px;">
              <span style="background: ${pal.badgeBg}; color: ${pal.badgeText}; border: 1px solid ${pal.badgeBorder}; font-size: 0.72rem; font-weight: 900; padding: 2px 9px; border-radius: 999px;">
                Round ${rIdx + 1}/${scenario.rounds.length} · ${typeBadgeLabel}
              </span>
              <span style="background: rgba(37,99,235,0.16); color: ${pal.isCream ? '#1d4ed8' : '#93c5fd'}; border: 1px solid rgba(59,130,246,0.45); font-size: 0.72rem; font-weight: 900; padding: 2px 9px; border-radius: 999px;">
                ${phasePill}
              </span>
              <span style="font-size: 0.78rem; font-weight: 700; color: ${pal.textSoft}; font-family: monospace;">
                ${esc(round.roleMandate)}
              </span>
            </div>

            <h2 style="margin: 0 0 6px 0; font-size: calc(1.38rem * ${pal.scaleFont}); font-weight: 800; color: ${pal.textMain};">
              ${esc(round.title)}
            </h2>

            <!-- 3-Line Contemporaneous Intelligence Anchor -->
            <div style="background: ${pal.fogBg}; border: 1px solid ${pal.border}; border-radius: 10px; padding: 9px 12px; margin-bottom: 8px; display: flex; flex-direction: column; gap: 3px; font-size: calc(0.84rem * ${pal.scaleFont}); color: ${pal.fogText}; line-height: 1.4;">
              <div><strong>What They Knew:</strong> ${esc(round.constraints[0])} ${esc(round.constraints[1])}</div>
              <div style="color: ${isReveal ? (pal.isCream ? '#92400e' : '#fde047') : pal.textSoft};">
                ${isReveal ? `<strong>🔓 Fog-of-War Unsealed:</strong> ${esc(round.fogOfWar)}` : '<strong>🔒 Fog-of-War Seal:</strong> Hindsight sealed until Reality Mirror.'}
              </div>
            </div>

            <div style="font-size: calc(1.04rem * ${pal.scaleFont}); color: ${pal.textMain}; line-height: 1.45; font-weight: 700;">
              ${esc(round.prompt)}
            </div>
          </div>

          <!-- Clock & Participation Box -->
          <div style="background: ${pal.cardSubBg}; border: 2px solid ${pal.border}; border-radius: 14px; padding: 12px 16px; text-align: center; min-width: 170px; display: flex; flex-direction: column; justify-content: center; gap: 4px;">
            ${
              isReveal
                ? `<div style="font-size: 0.7rem; font-weight: 900; color: ${pal.badgeText}; text-transform: uppercase;">REALITY MIRROR</div>
                   <div style="font-size: 1.5rem; font-weight: 900; color: ${pal.textMain};">${votedCount}/${pupils.length} Voted</div>
                   ${revoteShifters > 0 ? `<div style="font-size: 0.76rem; font-weight: 800; color: #38bdf8;">↔ ${revoteShifters} shifted in Vote 2</div>` : ''}`
                : isTalk
                  ? `<div style="font-size: 0.7rem; font-weight: 900; color: #a78bfa; text-transform: uppercase;">TURN &amp; TALK</div>
                     <div id="warroom-host-talk-clock" style="font-family: monospace; font-size: 2.2rem; font-weight: 900; color: ${pal.textMain}; line-height: 1.05;">${talkRemaining}s</div>
                     <div style="font-size: 0.74rem; color: ${pal.textSoft}; font-weight: 700;">Silent Peer Dialogue</div>`
                  : isReadLocked
                    ? `<div style="font-size: 0.7rem; font-weight: 900; color: #f59e0b; text-transform: uppercase;">📖 READ-FIRST LOCK</div>
                       <div id="warroom-host-lock-clock" style="font-family: monospace; font-size: 2.2rem; font-weight: 900; color: #f59e0b; line-height: 1.05;">${readLockRemaining}s</div>
                       <button type="button" onclick="window.hostUnlockWarRoomVoting()" style="margin-top: 4px; background: #2563eb; color: #ffffff; border: none; border-radius: 7px; padding: 5px 10px; font-size: 0.74rem; font-weight: 800; cursor: pointer;">🔓 Open Voting Now</button>`
                    : `<div style="font-size: 0.68rem; font-weight: 800; color: ${pal.textSoft}; text-transform: uppercase;">Thinking Clock</div>
                       <div id="warroom-host-clock" style="font-family: monospace; font-size: 2.2rem; font-weight: 900; color: ${pal.textMain}; line-height: 1.05;">${remainingSecs}s</div>
                       <div style="font-size: 0.78rem; font-weight: 800; color: ${pal.borderAccent};">🔒 ${votedCount} / ${pupils.length} Advisors Ready</div>`
            }
          </div>
        </div>

        ${
          isTalk
            ? `<div style="background: rgba(124,58,237,0.14); border: 2px solid #7c3aed; border-radius: 14px; padding: 14px 18px; display: flex; justify-content: space-between; align-items: center; gap: 14px; flex-wrap: wrap;">
                 <div>
                   <div style="font-size: 0.74rem; font-weight: 900; color: ${pal.isCream ? '#5b21b6' : '#c4b5fd'}; text-transform: uppercase; letter-spacing: 0.05em;">
                     🗣️ CLASS DISCUSSION · PEER INSTRUCTION (VOTE 1 BARS STAY HIDDEN)
                   </div>
                   <div style="font-size: calc(1.06rem * ${pal.scaleFont}); font-weight: 800; color: ${pal.textMain}; margin-top: 3px;">
                     ${esc(round.talkPrompt)}
                   </div>
                 </div>
               </div>`
            : ''
        }

        <!-- 4 Option Cards (Colourblind-safe Blue/Amber/Purple/Teal, bars strictly hidden until Reveal) -->
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
          ${round.options
            .map((opt, idx) => {
              const count = pupils.filter((p) => p.answers?.[rIdx] === idx).length;
              const pct = votedCount > 0 ? Math.round((count / votedCount) * 100) : 0;
              const v1Count = pupils.filter((p) => p.vote1?.[rIdx] === idx).length;
              const v1Pct = vote1Total > 0 ? Math.round((v1Count / vote1Total) * 100) : 0;
              const deltaPct = pct - v1Pct;
              const isHist = idx === targetIdx;
              const borderCol = isReveal
                ? isHist
                  ? '#d97706'
                  : pal.border
                : OPTION_COLORS[idx];
              const cardBg = isReveal
                ? isHist
                  ? pal.isCream
                    ? '#FEF3C7'
                    : 'linear-gradient(135deg, rgba(217,119,6,0.24) 0%, rgba(15,23,42,0.95) 100%)'
                  : pal.cardBg
                : pal.cardBg;

              return `
              <div style="background: ${cardBg}; border: 2px solid ${borderCol}; border-radius: 14px; padding: 13px 15px; display: flex; flex-direction: column; justify-content: space-between; gap: 9px; opacity: ${isReveal && !isHist ? '0.82' : '1'};">
                <div style="display: flex; align-items: flex-start; gap: 11px;">
                  <span style="width: 32px; height: 32px; border-radius: 8px; background: ${OPTION_COLORS[idx]}; color: #ffffff; font-weight: 900; font-size: 0.96rem; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                    ${isReveal && isHist ? '★' : OPTION_LETTERS[idx]}
                  </span>
                  <div style="font-size: calc(0.98rem * ${pal.scaleFont}); font-weight: 700; color: ${pal.textMain}; line-height: 1.42;">
                    ${esc(opt)}
                  </div>
                </div>
                ${
                  isReveal
                    ? `
                  <div>
                    <div style="display: flex; justify-content: space-between; font-size: 0.78rem; font-weight: 800; color: ${isHist ? pal.badgeText : pal.textMuted}; margin-bottom: 4px; gap: 6px; flex-wrap: wrap;">
                      <span>${isHist ? (isCheck ? '✓ Historians’ Answer' : '📜 Actual Historical Decision') : 'Class Votes'}</span>
                      <span>
                        ${count} ${count === 1 ? 'vote' : 'votes'} (${pct}%)
                        ${hasVote1Data && revoteShifters > 0 ? ` · <span style="color: ${deltaPct >= 0 ? '#38bdf8' : '#94a3b8'};">V1 ${v1Pct}% → V2 ${pct}% (${deltaPct >= 0 ? '+' : ''}${deltaPct}%)</span>` : ''}
                      </span>
                    </div>
                    <div style="height: 8px; background: rgba(148,163,184,0.22); border-radius: 999px; overflow: hidden;">
                      <div style="width: ${pct}%; height: 100%; background: ${OPTION_COLORS[idx]}; transition: width 0.4s ease;"></div>
                    </div>
                  </div>
                `
                    : ''
                }
              </div>
            `;
            })
            .join('')}
        </div>

        ${
          isReveal
            ? (() => {
                // Justification breakdown for dilemma rounds
                const reasonHtml =
                  !isCheck && Array.isArray(round.reasons)
                    ? `<div style="display: flex; gap: 8px; flex-wrap: wrap; margin-top: 8px;">
                         <span style="font-size: 0.74rem; font-weight: 900; color: ${pal.textSoft};">Class Reasoning:</span>
                         ${round.reasons
                           .map((rsn, idx) => {
                             const c = pupils.filter((p) => p.reasons?.[rIdx] === idx).length;
                             return `<span style="background: ${pal.cardSubBg}; border: 1px solid ${pal.border}; color: ${pal.textMuted}; border-radius: 999px; padding: 2px 9px; font-size: 0.74rem; font-weight: 700;">${esc(rsn)} (${c})</span>`;
                           })
                           .join('')}
                       </div>`
                    : '';

                const cbmAlertHtml =
                  highCertWrongCount > 0
                    ? `<div style="margin-top: 8px; background: rgba(217,119,6,0.16); border: 1px solid #d97706; color: ${pal.isCream ? '#92400e' : '#fde68a'}; border-radius: 9px; padding: 6px 11px; font-size: 0.8rem; font-weight: 800;">
                         ⚠️ ${highCertWrongCount} ${highCertWrongCount === 1 ? 'advisor was' : 'advisors were'} "Very Sure" on a common misconception — let’s unpack why historians reject it.
                       </div>`
                    : '';

                return `
          <div style="background: ${pal.revealBg}; border: 1.5px solid ${pal.badgeBorder}; border-radius: 14px; padding: 14px 18px; display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap;">
            <div style="flex: 1; min-width: 280px;">
              <div style="font-size: 0.76rem; font-weight: 900; color: ${pal.badgeText}; text-transform: uppercase; letter-spacing: 0.05em;">
                📜 REALITY MIRROR · ${esc(round.revealHeadline)}
              </div>
              <div style="font-size: calc(0.94rem * ${pal.scaleFont}); color: ${pal.textMain}; line-height: 1.45; margin-top: 3px;">
                ${esc(round.revealFact)}
              </div>
              <div style="font-size: 0.84rem; color: ${pal.isCream ? '#1d4ed8' : '#93c5fd'}; font-weight: 800; margin-top: 6px;">
                💬 ${esc(round.realityMirrorPrompt)}
              </div>
              ${reasonHtml}
              ${cbmAlertHtml}
            </div>
            ${
              rIdx + 1 < scenario.rounds.length
                ? `<button id="btn-warroom-next-round" type="button" onclick="window.hostAdvanceWarRoom('round', ${rIdx + 1})" style="background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%); color: #ffffff; border: 1.5px solid #60a5fa; border-radius: 10px; padding: 12px 20px; font-size: 0.95rem; font-weight: 900; cursor: pointer; flex-shrink: 0;">
                     Next: Round ${rIdx + 2} →
                   </button>`
                : `<button id="btn-warroom-goto-spectrum" type="button" onclick="window.hostAdvanceWarRoom('spectrum', ${rIdx})" style="background: linear-gradient(135deg, #d97706 0%, #b45309 100%); color: #ffffff; border: 1.5px solid #fbbf24; border-radius: 10px; padding: 12px 20px; font-size: 0.95rem; font-weight: 900; cursor: pointer; flex-shrink: 0;">
                     ⚖️ Debrief: Live Judgement Spectrum →
                   </button>`
            }
          </div>
        `;
              })()
            : (() => {
                const votedPupils = pupils.filter(
                  (p) => p.answers?.[rIdx] !== null && p.answers?.[rIdx] !== undefined,
                );
                const waitingPupils = pupils.filter(
                  (p) => p.answers?.[rIdx] === null || p.answers?.[rIdx] === undefined,
                );
                const everyoneVoted = pupils.length > 0 && waitingPupils.length === 0;
                const teamIconMap = new Map(teams.map((t) => [t.id, t.icon]));

                const peekHtml =
                  wrState.hostPeekSplit && votedPupils.length > 0
                    ? `<div style="background: ${pal.cardSubBg}; border: 1px dashed ${pal.borderAccent}; border-radius: 10px; padding: 8px 12px; display: flex; gap: 10px; align-items: center; flex-wrap: wrap; font-size: 0.76rem; font-weight: 800; color: ${pal.textMuted};">
                         <span style="color: ${pal.borderAccent};">👁️ Teacher Peek (Vote Split):</span>
                         ${OPTION_LETTERS.map((ltr, idx) => {
                           const c = pupils.filter((p) => p.answers?.[rIdx] === idx).length;
                           const p = Math.round((c / votedPupils.length) * 100);
                           return `<span style="background: ${OPTION_COLORS[idx]}; color: #ffffff; padding: 2px 8px; border-radius: 6px;">${ltr}: ${p}% (${c})</span>`;
                         }).join('')}
                       </div>`
                    : '';

                return `
          ${peekHtml}
          <!-- Callsign Participation Strip (Bars Hidden to Prevent Herding) -->
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
            <div style="background: ${pal.cardBg}; border: 1.5px solid ${waitingPupils.length > 0 ? '#d97706' : pal.border}; border-radius: 12px; padding: 9px 12px;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 5px;">
                <span style="font-size: 0.76rem; font-weight: 900; color: ${pal.badgeText}; text-transform: uppercase;">
                  ⏳ Still Thinking (${waitingPupils.length})
                </span>
                <span style="font-size: 0.68rem; color: ${pal.textSoft}; font-weight: 700;">Tap name to remove</span>
              </div>
              <div style="display: flex; flex-wrap: wrap; gap: 5px; min-height: 24px; align-items: center;">
                ${
                  waitingPupils.length > 0
                    ? waitingPupils
                        .map(
                          (m) =>
                            `<button type="button" title="Remove ${esc(m.callsign)}" onclick="window.hostKickWarRoomPupil('${esc(m.id)}', '${esc(m.callsign).replace(/'/g, '&#39;')}')" style="background: rgba(217,119,6,0.14); color: ${pal.textMain}; border: 1px solid rgba(217,119,6,0.45); border-radius: 6px; padding: 2px 7px; font-size: 0.72rem; font-weight: 800; cursor: pointer; display: inline-flex; align-items: center; gap: 4px;"><span>${teamIconMap.get(m.faction) || '🛡️'} ${esc(m.callsign)}</span><span style="color:#d97706;">&times;</span></button>`,
                        )
                        .join('')
                    : `<span style="font-size: 0.76rem; color: ${pal.isCream ? '#0f766e' : '#5eead4'}; font-weight: 800;">✓ All advisors ready!</span>`
                }
              </div>
            </div>

            <div style="background: ${pal.cardBg}; border: 1.5px solid #0d9488; border-radius: 12px; padding: 9px 12px;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 5px;">
                <span style="font-size: 0.76rem; font-weight: 900; color: ${pal.isCream ? '#0f766e' : '#5eead4'}; text-transform: uppercase;">
                  ✅ Locked In (${votedPupils.length})
                </span>
                <span style="font-size: 0.68rem; color: ${pal.textSoft}; font-weight: 700;">Vote split hidden until Reveal</span>
              </div>
              <div style="display: flex; flex-wrap: wrap; gap: 5px; min-height: 24px; align-items: center;">
                ${
                  votedPupils.length > 0
                    ? votedPupils
                        .map(
                          (m) =>
                            `<button type="button" title="Remove ${esc(m.callsign)}" onclick="window.hostKickWarRoomPupil('${esc(m.id)}', '${esc(m.callsign).replace(/'/g, '&#39;')}')" style="background: rgba(13,148,136,0.16); color: ${pal.textMain}; border: 1px solid rgba(13,148,136,0.45); border-radius: 6px; padding: 2px 7px; font-size: 0.72rem; font-weight: 800; cursor: pointer; display: inline-flex; align-items: center; gap: 4px;"><span>✓ ${teamIconMap.get(m.faction) || '🛡️'} ${esc(m.callsign)}</span><span style="color:#d97706;">&times;</span></button>`,
                        )
                        .join('')
                    : `<span style="font-size: 0.74rem; color: ${pal.textSoft}; font-style: italic;">Votes appear here without revealing choices…</span>`
                }
              </div>
            </div>
          </div>

          <!-- Teacher Pacing Controls -->
          <div style="background: ${pal.cardBg}; border: 1px solid ${everyoneVoted ? '#0d9488' : pal.border}; border-radius: 14px; padding: 10px 14px; display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap;">
            <button type="button" onclick="window.hostToggleWarRoomPeek()" style="background: ${pal.btnSecondaryBg}; color: ${pal.btnSecondaryText}; border: 1px solid ${pal.border}; border-radius: 9px; padding: 8px 12px; font-size: 0.78rem; font-weight: 800; cursor: pointer;">
              ${wrState.hostPeekSplit ? '🙈 Hide Peek' : '👁️ Peek Vote Split'}
            </button>

            <div style="display: flex; gap: 8px; flex-wrap: wrap;">
              ${
                isTalk
                  ? `<button type="button" onclick="window.hostAdvanceWarRoom('revote_round', ${rIdx})" style="background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%); color: #ffffff; border: 1.5px solid #60a5fa; border-radius: 10px; padding: 10px 18px; font-size: 0.9rem; font-weight: 900; cursor: pointer;">
                       🔄 Open Vote 2 (Revote) →
                     </button>
                     <button id="btn-warroom-reveal" type="button" onclick="window.hostAdvanceWarRoom('reveal', ${rIdx})" style="background: ${pal.btnSecondaryBg}; color: ${pal.btnSecondaryText}; border: 1px solid ${pal.border}; border-radius: 10px; padding: 10px 14px; font-size: 0.86rem; font-weight: 800; cursor: pointer;">
                       ✨ Skip to Reality Mirror
                     </button>`
                  : `${
                      !isRevoteRound
                        ? `<button type="button" onclick="window.hostAdvanceWarRoom('talk', ${rIdx})" style="background: linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%); color: #ffffff; border: 1.5px solid #a78bfa; border-radius: 10px; padding: 10px 16px; font-size: 0.88rem; font-weight: 900; cursor: pointer;">
                             🗣️ Turn &amp; Talk (45s) →
                           </button>`
                        : ''
                    }
                     <button id="btn-warroom-reveal" type="button" onclick="window.hostAdvanceWarRoom('reveal', ${rIdx})" style="background: linear-gradient(135deg, #d97706 0%, #b45309 100%); color: #ffffff; border: 1.5px solid #fbbf24; border-radius: 10px; padding: 10px 18px; font-size: 0.9rem; font-weight: 900; cursor: pointer;">
                       ${everyoneVoted ? `✨ Reveal Reality Mirror (${votedPupils.length}/${pupils.length})` : '✨ Reveal Reality Mirror'}
                     </button>`
              }
            </div>
          </div>
        `;
              })()
        }
      </div>
    `;
  } else if (phase === 'spectrum' || phase === 'revote') {
    const isRevote = phase === 'revote';
    const spec = scenario.spectrum;
    const activeVotes = pupils
      .map((p) => {
        const val = isRevote && p.slider2 !== null && p.slider2 !== undefined ? p.slider2 : p.slider1;
        const shifted =
          p.slider1 !== null &&
          p.slider1 !== undefined &&
          p.slider2 !== null &&
          p.slider2 !== undefined &&
          Math.abs(p.slider2 - p.slider1) >= 8;
        return { ...p, val, shifted };
      })
      .filter((p) => p.val !== null && p.val !== undefined);

    const avgVal =
      activeVotes.length > 0
        ? Math.round(activeVotes.reduce((s, p) => s + p.val, 0) / activeVotes.length)
        : 50;
    const mindChangers = activeVotes.filter((p) => p.shifted).length;
    const teamColorMap = new Map(teams.map((t) => [t.id, t.color]));

    bodyHtml = `
      <div style="display: flex; flex-direction: column; gap: 16px; flex: 1;">
        <div style="background: ${pal.cardHeroBg}; border: 2px solid ${pal.badgeBorder}; border-radius: 16px; padding: 16px 20px; display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap;">
          <div>
            <div style="font-size: 0.72rem; font-weight: 900; color: ${pal.badgeText}; text-transform: uppercase; letter-spacing: 0.08em;">
              ⚖️ DEBRIEF · JUDGEMENT SPECTRUM ${isRevote ? '· 🔄 MIND-CHANGER RE-VOTE LIVE' : ''}
            </div>
            <h2 style="margin: 4px 0 0 0; font-size: calc(1.45rem * ${pal.scaleFont}); font-weight: 800; color: ${pal.textMain};">
              ${esc(spec.question)}
            </h2>
          </div>
          <div style="display: flex; gap: 10px; align-items: center;">
            ${
              isRevote
                ? `<span style="background: rgba(13,148,136,0.2); border: 1.5px solid #2dd4bf; color: ${pal.isCream ? '#0f766e' : '#5eead4'}; padding: 6px 12px; border-radius: 999px; font-size: 0.82rem; font-weight: 900;">↔ ${mindChangers} ${mindChangers === 1 ? 'Advisor' : 'Advisors'} Shifted Verdict!</span>`
                : `<button id="btn-warroom-open-revote" type="button" onclick="window.hostAdvanceWarRoom('revote', ${rIdx})" style="background: #2563eb; color: #ffffff; border: 1.5px solid #60a5fa; border-radius: 10px; padding: 10px 16px; font-size: 0.86rem; font-weight: 900; cursor: pointer;">
                     🗣️ Debate &amp; Open Re-Vote
                   </button>`
            }
            <button id="btn-warroom-podium" type="button" onclick="window.hostAdvanceWarRoom('podium', ${rIdx})" style="background: linear-gradient(135deg, #0d9488 0%, #0f766e 100%); color: #ffffff; border: 1.5px solid #2dd4bf; border-radius: 10px; padding: 10px 18px; font-size: 0.88rem; font-weight: 900; cursor: pointer;">
              📜 3-Point Knowledge Lock-In →
            </button>
          </div>
        </div>

        <div style="background: ${pal.cardBg}; border: 1.5px solid ${pal.border}; border-radius: 16px; padding: 20px 22px;">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; margin-bottom: 16px;">
            <div style="max-width: 42%;">
              <div style="font-size: 1.1rem; font-weight: 900; color: #d97706;">${esc(spec.leftLabel)}</div>
              <div style="font-size: 0.82rem; color: ${pal.textMuted};">${esc(spec.leftSub)}</div>
            </div>
            <div style="text-align: center; background: ${pal.cardSubBg}; border: 1px solid ${pal.border}; border-radius: 999px; padding: 5px 14px;">
              <span style="font-size: 0.75rem; font-weight: 800; color: ${pal.textSoft};">Class Balance (${activeVotes.length}/${pupils.length}): </span>
              <strong style="font-family: monospace; font-size: 0.9rem; color: ${pal.borderAccent};">${avgVal < 45 ? 'Leaning Left' : avgVal > 55 ? 'Leaning Right' : 'Balanced Split'} (${avgVal}%)</strong>
            </div>
            <div style="max-width: 42%; text-align: right;">
              <div style="font-size: 1.1rem; font-weight: 900; color: #2563eb;">${esc(spec.rightLabel)}</div>
              <div style="font-size: 0.82rem; color: ${pal.textMuted};">${esc(spec.rightSub)}</div>
            </div>
          </div>

          <div style="position: relative; height: 84px; background: linear-gradient(90deg, rgba(217,119,6,0.24) 0%, rgba(148,163,184,0.18) 50%, rgba(37,99,235,0.24) 100%); border: 2px solid ${pal.border}; border-radius: 14px; margin: 10px 0 18px 0;">
            <div style="position: absolute; left: 50%; top: 0; bottom: 0; width: 2px; background: rgba(148,163,184,0.45);"></div>
            <div style="position: absolute; left: ${avgVal}%; top: -8px; bottom: -8px; width: 4px; background: ${pal.textMain}; border-radius: 4px; transition: left 0.4s ease;"></div>
            ${activeVotes
              .map((p, idx) => {
                const rowY = 12 + (idx % 3) * 24;
                const dotCol = teamColorMap.get(p.faction) || '#2563eb';
                return `
                <div title="${esc(p.callsign)} (${p.val}%)" style="position: absolute; left: calc(${p.val}% - 12px); top: ${rowY}px; width: 24px; height: 24px; border-radius: 50%; background: ${dotCol}; border: 2.5px solid ${p.shifted ? '#fbbf24' : '#ffffff'}; box-shadow: 0 2px 8px rgba(0,0,0,0.4); transition: left 0.45s cubic-bezier(0.22,1,0.36,1); display: flex; align-items: center; justify-content: center; font-size: 0.62rem; font-weight: 900; color: #ffffff;">
                  ${p.shifted ? '↔' : '•'}
                </div>
              `;
              })
              .join('')}
          </div>

          <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px;">
            ${spec.evidenceCards
              .map((evText, idx) => {
                const cnt = pupils.filter((p) => p.evidenceIdx === idx).length;
                return `
                <div style="background: ${pal.cardSubBg}; border: 1px solid ${pal.border}; border-radius: 10px; padding: 10px 14px; display: flex; justify-content: space-between; align-items: center; gap: 10px;">
                  <span style="font-size: 0.86rem; font-weight: 700; color: ${pal.textMain};">${esc(evText)}</span>
                  <span style="background: ${pal.badgeBg}; color: ${pal.badgeText}; border: 1px solid ${pal.badgeBorder}; border-radius: 999px; padding: 2px 10px; font-size: 0.78rem; font-weight: 900; flex-shrink: 0;">${cnt} cited</span>
                </div>
              `;
              })
              .join('')}
          </div>
        </div>
      </div>
    `;
  } else {
    // COUNCIL DEBRIEF & 3-POINT KNOWLEDGE LOCK-IN (Zero public individual leaderboard!)
    const topMisconception = computeTopMisconception(scenario, pupils);

    bodyHtml = `
      <div style="display: grid; grid-template-columns: 1.12fr 1fr; gap: 18px; flex: 1; align-items: stretch;">
        <!-- Left: Reality Mirror Recap + Calm Council Consensus -->
        <div style="background: ${pal.cardHeroBg}; border: 2px solid ${pal.badgeBorder}; border-radius: 18px; padding: 20px; display: flex; flex-direction: column; gap: 12px;">
          <div style="font-size: 0.74rem; font-weight: 900; color: ${pal.badgeText}; text-transform: uppercase; letter-spacing: 0.08em;">
            🪞 REALITY MIRROR RECAP · CLASS CONSENSUS VS. HISTORY
          </div>
          <div style="display: flex; flex-direction: column; gap: 8px;">
            ${scenario.rounds
              .map((rd, idx) => {
                const tIdx = getRoundAnswerTarget(rd);
                const counts = [0, 0, 0, 0];
                let total = 0;
                pupils.forEach((p) => {
                  const a = p.answers?.[idx];
                  if (a !== null && a !== undefined && counts[a] !== undefined) {
                    counts[a]++;
                    total++;
                  }
                });
                const topChoice = total > 0 ? counts.indexOf(Math.max(...counts)) : null;
                const aligned = topChoice === tIdx;
                return `
                  <div style="background: ${pal.cardSubBg}; border: 1px solid ${pal.border}; border-radius: 11px; padding: 10px 13px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px;">
                      <strong style="font-size: 0.88rem; color: ${pal.textMain};">${esc(rd.title)}</strong>
                      <span style="font-size: 0.72rem; font-weight: 900; padding: 2px 8px; border-radius: 999px; background: ${aligned ? 'rgba(13,148,136,0.18)' : 'rgba(217,119,6,0.18)'}; color: ${aligned ? (pal.isCream ? '#0f766e' : '#5eead4') : pal.badgeText};">
                        ${topChoice === null ? 'No votes' : aligned ? `Class matched (${OPTION_LETTERS[tIdx]})` : `Class chose ${OPTION_LETTERS[topChoice]} · History: ${OPTION_LETTERS[tIdx]}`}
                      </span>
                    </div>
                    <div style="font-size: 0.8rem; color: ${pal.textMuted}; margin-top: 3px;">${esc(rd.revealHeadline)}</div>
                  </div>
                `;
              })
              .join('')}
          </div>

          <div style="border-top: 1px solid ${pal.border}; padding-top: 10px;">
            <div style="font-size: 0.72rem; font-weight: 900; color: ${pal.textSoft}; text-transform: uppercase; margin-bottom: 6px;">
              🛡️ Team Council Overview (Quick-Check Accuracy · Zero Individual Ranking)
            </div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
              ${standings
                .map(
                  (st) => `
                <div style="background: ${st.bg}; border: 1px solid ${st.border}; border-radius: 10px; padding: 8px 11px; display: flex; justify-content: space-between; align-items: center;">
                  <span style="font-size: 0.82rem; font-weight: 800; color: ${pal.textMain};">${st.icon} ${esc(st.name)} (${st.memberCount})</span>
                  <span style="font-family: monospace; font-size: 0.82rem; font-weight: 900; color: ${pal.textMain};">${st.attempted > 0 ? `${st.accuracyPct}%` : 'Active'}</span>
                </div>
              `,
                )
                .join('')}
            </div>
          </div>
        </div>

        <!-- Right: 3-Point Knowledge Lock-In -->
        <div style="background: ${pal.cardBg}; border: 1.5px solid ${pal.border}; border-radius: 18px; padding: 20px; display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <div style="font-size: 0.74rem; font-weight: 900; color: ${pal.borderAccent}; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 6px;">
              🧠 3-POINT KNOWLEDGE LOCK-IN (20-SECOND WORKBOOK / VERBAL ECHO)
            </div>
            <h2 style="margin: 0 0 12px 0; font-size: 1.35rem; font-weight: 800; color: ${pal.textMain};">
              What We Must Remember From Today
            </h2>
            <div style="display: flex; flex-direction: column; gap: 10px;">
              <div style="background: ${pal.cardSubBg}; border-left: 4px solid #2563eb; border-radius: 10px; padding: 11px 14px;">
                <div style="font-size: 0.72rem; font-weight: 900; color: #2563eb; text-transform: uppercase;">1. Core Historical Constraint</div>
                <div style="font-size: calc(0.92rem * ${pal.scaleFont}); color: ${pal.textMain}; line-height: 1.45; margin-top: 2px;">${esc(scenario.lockInTakeaways.constraint)}</div>
              </div>
              <div style="background: ${pal.cardSubBg}; border-left: 4px solid #d97706; border-radius: 10px; padding: 11px 14px;">
                <div style="font-size: 0.72rem; font-weight: 900; color: #d97706; text-transform: uppercase;">2. Misconception Cleared</div>
                <div style="font-size: calc(0.92rem * ${pal.scaleFont}); color: ${pal.textMain}; line-height: 1.45; margin-top: 2px;">${esc(topMisconception)}</div>
              </div>
              <div style="background: ${pal.cardSubBg}; border-left: 4px solid #0d9488; border-radius: 10px; padding: 11px 14px;">
                <div style="font-size: 0.72rem; font-weight: 900; color: #0d9488; text-transform: uppercase;">3. Essential Key Term</div>
                <div style="font-size: calc(0.92rem * ${pal.scaleFont}); color: ${pal.textMain}; line-height: 1.45; margin-top: 2px;">${esc(scenario.lockInTakeaways.keyTerm)}</div>
              </div>
            </div>
          </div>

          <div style="display: flex; gap: 10px; margin-top: 16px;">
            <button type="button" onclick="window.openLiveWarRoomHost({ scenarioId: '${ctrl.scenarioId === 'med7_l1' ? 'med7_l2' : 'med7_l1'}' })" style="flex: 1; background: #2563eb; color: #ffffff; border: none; border-radius: 10px; padding: 12px; font-size: 0.86rem; font-weight: 900; cursor: pointer;">
              📜 New Decision Room (${ctrl.scenarioId === 'med7_l1' ? 'Lesson 2' : 'Lesson 1'})
            </button>
            <button type="button" onclick="window.closeLiveWarRoom()" style="background: ${pal.btnSecondaryBg}; color: ${pal.btnSecondaryText}; border: 1px solid ${pal.border}; border-radius: 10px; padding: 12px 18px; font-size: 0.86rem; font-weight: 900; cursor: pointer;">
              ✕ Finish &amp; Close
            </button>
          </div>
        </div>
      </div>
    `;
  }

  return `
    <div style="position: fixed; inset: 0; z-index: 99995; background: ${pal.rootBg}; color: ${pal.rootColor}; padding: 14px 22px; display: flex; flex-direction: column; gap: 12px; overflow-y: auto; font-family: 'Open Sans', 'Outfit', system-ui, sans-serif; box-sizing: border-box;">
      <!-- Top Projector Accessibility & Status Header -->
      <div style="display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; border-bottom: 1px solid ${pal.border}; padding-bottom: 10px;">
        <div style="display: flex; align-items: center; gap: 12px;">
          <span style="background: ${pal.badgeBg}; color: ${pal.badgeText}; border: 1.5px solid ${pal.badgeBorder}; padding: 4px 10px; border-radius: 8px; font-size: 0.74rem; font-weight: 900; letter-spacing: 0.04em;">
            LIVE DECISION ROOM · ${esc(scenario.badge)}
          </span>
          <div>
            <h1 style="margin: 0; font-size: 1.25rem; font-weight: 800; color: ${pal.textMain};">
              ${esc(scenario.title)}
            </h1>
            <div style="font-size: 0.78rem; color: ${pal.textSoft};">${esc(scenario.enquiry)}</div>
          </div>
        </div>

        <div style="display: flex; align-items: center; gap: 7px; flex-wrap: wrap;">
          <span style="background: ${pal.cardSubBg}; border: 1.5px solid ${pal.borderAccent}; color: ${pal.textMain}; font-family: monospace; font-size: 0.88rem; font-weight: 900; padding: 5px 12px; border-radius: 8px;">
            CODE: ${esc(ctrl.roomCode)}
          </span>
          <button type="button" onclick="window.hostToggleWarRoomTheme()" title="Switch Dark / Warm Cream Low-Glare IWB Surface" style="background: ${pal.btnSecondaryBg}; color: ${pal.btnSecondaryText}; border: 1px solid ${pal.border}; border-radius: 8px; padding: 6px 10px; font-size: 0.76rem; font-weight: 800; cursor: pointer;">
            ${pal.isCream ? '🌙 Dark IWB' : '☀️ Warm Cream'}
          </button>
          <button type="button" onclick="window.hostToggleWarRoomLargeText()" title="Toggle Extra-Large IWB Text" style="background: ${wrState.hostLargeText ? '#2563eb' : pal.btnSecondaryBg}; color: ${wrState.hostLargeText ? '#ffffff' : pal.btnSecondaryText}; border: 1px solid ${pal.border}; border-radius: 8px; padding: 6px 10px; font-size: 0.76rem; font-weight: 800; cursor: pointer;">
            A+ Text
          </button>
          <button type="button" onclick="window.toggleWarRoomMusic()" title="Toggle Calm Background Music (Off by Default)" style="background: ${wrAudio.musicEnabled ? '#0d9488' : pal.btnSecondaryBg}; color: ${wrAudio.musicEnabled ? '#ffffff' : pal.btnSecondaryText}; border: 1px solid ${pal.border}; border-radius: 8px; padding: 6px 10px; font-size: 0.76rem; font-weight: 800; cursor: pointer;">
            ${wrAudio.musicEnabled ? '🎵 Music' : '🔇 Music'}
          </button>
          <button type="button" onclick="window.toggleWarRoomSfx()" title="Toggle Subtle Chimes (Off by Default)" style="background: ${wrAudio.sfxEnabled ? '#2563eb' : pal.btnSecondaryBg}; color: ${wrAudio.sfxEnabled ? '#ffffff' : pal.btnSecondaryText}; border: 1px solid ${pal.border}; border-radius: 8px; padding: 6px 10px; font-size: 0.76rem; font-weight: 800; cursor: pointer;">
            ${wrAudio.sfxEnabled ? '🔊 Chimes' : '🔇 Chimes'}
          </button>
          <button type="button" onclick="window.closeLiveWarRoom()" style="background: ${pal.btnSecondaryBg}; color: ${pal.btnSecondaryText}; border: 1px solid ${pal.border}; border-radius: 8px; padding: 6px 12px; font-size: 0.8rem; font-weight: 800; cursor: pointer;">
            ✕ Exit
          </button>
        </div>
      </div>

      ${bodyHtml}
    </div>
  `;
}

// ============================================================================
// PUPIL DEVICE RENDERER (BDA 2023 Low-Glare Warm Cream, Mirrored Text, Zero Split-Attention)
// ============================================================================
function renderPupilLaptopHtml() {
  const ctrl = wrState.ctrl;
  const me = (wrState.pupils || []).find((p) => p.id === wrState.pupilId);

  // BDA 2023 Low-Glare Surface Palette
  const creamCard = '#FAF6EE';
  const creamInset = '#F2EBDC';
  const darkInk = '#1E293B';
  const softInk = '#475569';
  const borderWarm = '#D6CBB8';

  if (!ctrl || !me) {
    const previewTeams = WARROOM_TEAM_PRESETS[ctrl?.teamMode === 'houses' ? 'houses' : 'realms'];
    return `
      <div style="position: fixed; inset: 0; z-index: 99995; background: rgba(15, 23, 42, 0.84); backdrop-filter: blur(6px); display: flex; align-items: center; justify-content: center; padding: 14px; font-family: 'Open Sans', 'Outfit', system-ui, sans-serif; box-sizing: border-box;">
        <div style="background: ${creamCard}; border-radius: 18px; max-width: 500px; width: 100%; padding: 22px 24px; box-shadow: 0 24px 60px rgba(0,0,0,0.45); border: 2px solid #2563eb; color: ${darkInk}; line-height: 1.5; text-align: left;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
            <span style="background: #DBEAFE; color: #1E40AF; font-size: 0.74rem; font-weight: 800; padding: 3px 10px; border-radius: 999px;">
              📜 LIVE DECISION ROOM
            </span>
            <button type="button" onclick="window.closeLiveWarRoom()" aria-label="Close" style="background: none; border: none; font-size: 1.4rem; color: ${softInk}; cursor: pointer;">&times;</button>
          </div>

          <h2 style="margin: 0 0 4px 0; font-size: 1.35rem; font-weight: 800; color: ${darkInk};">
            Join Your Teacher’s Live Code
          </h2>
          <p style="margin: 0 0 14px 0; font-size: 16px; color: ${softInk};">
            No login needed. Enter the whiteboard code and choose your historical callsign.
          </p>

          <div style="display: flex; flex-direction: column; gap: 12px;">
            <div>
              <label for="wr-pupil-code-input" style="display: block; font-size: 0.82rem; font-weight: 800; color: ${darkInk}; margin-bottom: 4px;">1. Classroom Whiteboard Code:</label>
              <input id="wr-pupil-code-input" type="text" value="${esc(wrState.joinCodeInput)}" oninput="window.wrUpdateJoinField('code', this.value)" placeholder="e.g. SENLAC-42" maxlength="14" style="width: 100%; box-sizing: border-box; padding: 10px 12px; border-radius: 10px; border: 2px solid ${borderWarm}; background: #ffffff; font-family: monospace; font-size: 1.2rem; font-weight: 900; text-transform: uppercase; text-align: center; color: ${darkInk};" />
            </div>

            <div>
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
                <label for="wr-pupil-callsign-select" style="font-size: 0.82rem; font-weight: 800; color: ${darkInk};">2. Choose Your Historical Callsign:</label>
                <button type="button" onclick="window.wrRandomizeCallsign()" style="background: none; border: none; color: #1d4ed8; font-size: 0.8rem; font-weight: 800; cursor: pointer;">🎲 Randomize</button>
              </div>
              <select id="wr-pupil-callsign-select" onchange="window.wrUpdateJoinField('callsign', this.value)" style="width: 100%; padding: 9px 10px; border-radius: 9px; border: 1.5px solid ${borderWarm}; font-size: 16px; font-weight: 700; color: ${darkInk}; background: #ffffff;">
                ${MEDIEVAL_CALLSIGNS.map(
                  (cs) => `<option value="${esc(cs)}" ${wrState.selectedCallsign === cs ? 'selected' : ''}>${esc(cs)}</option>`,
                ).join('')}
              </select>
            </div>

            <div>
              <div style="font-size: 0.82rem; font-weight: 800; color: ${darkInk}; margin-bottom: 5px;">3. Pick Your Council Group:</div>
              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 7px;">
                ${previewTeams
                  .map(
                    (t) => `
                  <button type="button" onclick="window.wrUpdateJoinField('faction', '${t.id}')" style="background: ${wrState.selectedFaction === t.id ? '#1E293B' : '#ffffff'}; color: ${wrState.selectedFaction === t.id ? '#ffffff' : darkInk}; border: 2px solid ${wrState.selectedFaction === t.id ? t.color : borderWarm}; border-radius: 9px; padding: 9px; font-size: 15px; font-weight: 800; cursor: pointer;">
                    ${t.icon} ${esc(t.name)}
                  </button>
                `,
                  )
                  .join('')}
              </div>
            </div>

            ${wrState.joinError ? `<div style="background: #FEF3C7; color: #92400E; border: 1px solid #D97706; border-radius: 8px; padding: 8px 10px; font-size: 15px; font-weight: 800;">⚠️ ${esc(wrState.joinError)}</div>` : ''}

            <button id="btn-wr-pupil-join" type="button" onclick="window.submitWarRoomJoin()" ${wrState.submitting ? 'disabled' : ''} style="background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%); color: #ffffff; border: none; border-radius: 11px; padding: 12px; font-size: 16px; font-weight: 900; cursor: pointer;">
              ${wrState.submitting ? 'Joining Decision Room…' : '📜 Enter Decision Room →'}
            </button>
          </div>
        </div>
      </div>
    `;
  }

  const scenario = WARROOM_SCENARIOS[ctrl.scenarioId] || WARROOM_SCENARIOS.med7_l1;
  const teams = WARROOM_TEAM_PRESETS[ctrl.teamMode === 'houses' ? 'houses' : 'realms'];
  const myTeam = teams.find((t) => t.id === me.faction) || teams[0];
  const phase = ctrl.phase;
  const rIdx = ctrl.roundIdx || 0;
  const round = scenario.rounds[rIdx] || scenario.rounds[0];
  const isCheck = round.type === 'check';
  const targetIdx = getRoundAnswerTarget(round);

  const myChoice = me.answers?.[rIdx] ?? wrState.localAnswers?.[rIdx] ?? null;
  const myReason = me.reasons?.[rIdx] ?? wrState.localReasons?.[rIdx] ?? null;
  const myCert = me.certainty?.[rIdx] ?? wrState.localCertainty?.[rIdx] ?? 2;

  const timerBudget = ctrl.timerSecs || 30;
  const elapsedSecs = ctrl.roundStartedAt ? Math.floor((Date.now() - ctrl.roundStartedAt) / 1000) : 0;
  const remainingSecs = Math.max(0, timerBudget - elapsedSecs);
  const pctLeft = Math.max(0, Math.min(100, Math.round((remainingSecs / timerBudget) * 100)));

  const readLockRemaining =
    phase === 'round' && ctrl.readLockUntil ? Math.max(0, Math.ceil((ctrl.readLockUntil - Date.now()) / 1000)) : 0;
  const isReadLocked = readLockRemaining > 0;

  let stageContent = '';

  if (phase === 'lobby') {
    stageContent = `
      <div style="text-align: left; padding: 16px 6px;">
        <div style="font-size: 2.2rem; margin-bottom: 6px;">${myTeam.icon}</div>
        <h3 style="margin: 0 0 6px 0; font-size: 1.25rem; font-weight: 800; color: ${darkInk};">You are in — listen to your teacher</h3>
        <p style="margin: 0; font-size: 16px; color: ${softInk}; line-height: 1.5;">
          Signed in as <strong>${esc(me.callsign)}</strong> for <strong>${esc(myTeam.full)}</strong>. Round 1 will appear here automatically.
        </p>
      </div>
    `;
  } else if (phase === 'round' || phase === 'revote_round') {
    const isVote2 = phase === 'revote_round';
    const glossaryHtml =
      Array.isArray(round.glossary) && round.glossary.length > 0
        ? `<details style="background: ${creamInset}; border: 1px solid ${borderWarm}; border-radius: 9px; padding: 7px 11px;">
             <summary style="cursor: pointer; font-size: 14px; font-weight: 800; color: #1d4ed8;">📖 Key Terms (${round.glossary.length})</summary>
             <div style="margin-top: 6px; display: flex; flex-direction: column; gap: 4px; font-size: 14px; color: ${darkInk}; line-height: 1.45;">
               ${round.glossary.map((g) => `<div><strong>${esc(g.term)}:</strong> ${esc(g.def)}</div>`).join('')}
             </div>
           </details>`
        : '';

    stageContent = `
      <div style="display: flex; flex-direction: column; gap: 10px; text-align: left;">
        <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px;">
          <div style="font-size: 13px; font-weight: 800; color: ${isVote2 ? '#6d28d9' : '#1d4ed8'};">
            ${isVote2 ? `🔄 Vote 2 · ${esc(round.title)}` : `Round ${rIdx + 1} · ${esc(round.title)}`}
          </div>
          <div id="warroom-pupil-clock" style="font-family: monospace; font-size: 14px; font-weight: 900; color: ${darkInk}; background: ${creamInset}; border: 1px solid ${borderWarm}; padding: 2px 9px; border-radius: 999px;">
            ${isReadLocked ? `📖 ${readLockRemaining}s` : `⏱️ ${remainingSecs}s`}
          </div>
        </div>
        <div style="height: 6px; background: ${borderWarm}; border-radius: 999px; overflow: hidden;">
          <div id="warroom-pupil-bar" style="width: ${pctLeft}%; height: 100%; background: ${isReadLocked ? '#d97706' : '#2563eb'}; transition: width 0.45s linear;"></div>
        </div>

        <!-- Mirrored 3-Line Intelligence Brief (Eliminates Split-Attention) -->
        <div style="background: ${creamInset}; border: 1px solid ${borderWarm}; border-radius: 10px; padding: 9px 11px; font-size: 14px; color: ${darkInk}; line-height: 1.45;">
          <div style="font-weight: 800; color: ${softInk}; margin-bottom: 3px;">${esc(round.roleMandate)}</div>
          <div>• ${esc(round.constraints[0])}</div>
          <div>• ${esc(round.constraints[1])}</div>
          <div style="margin-top: 3px; color: ${softInk};"><strong>🔒 Fog-of-War:</strong> Hindsight sealed until reveal.</div>
        </div>

        ${glossaryHtml}

        ${
          isReadLocked
            ? `<div id="warroom-pupil-readlock-banner" style="background: #FEF3C7; border: 1.5px solid #D97706; color: #92400E; border-radius: 10px; padding: 9px 11px; font-size: 15px; font-weight: 800;">
                 📖 Read-First Lock (<span id="warroom-pupil-lock-secs">${readLockRemaining}</span>s): Listen while your teacher reads the brief. Voting opens in a moment.
               </div>`
            : ''
        }

        <div style="font-size: 17px; font-weight: 800; color: ${darkInk}; line-height: 1.45;">
          ${esc(round.prompt)}
        </div>

        ${
          isCheck && !round.ethicalAnalytical
            ? `<div style="background: ${creamInset}; border: 1px solid ${borderWarm}; border-radius: 10px; padding: 8px 10px;">
                 <div style="font-size: 13px; font-weight: 800; color: ${softInk}; margin-bottom: 5px;">Private Certainty Check (only shown to you):</div>
                 <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px;">
                   ${[1, 2, 3]
                     .map(
                       (lvl) => `
                     <button type="button" ${isReadLocked ? 'disabled' : ''} onclick="window.submitWarRoomCertainty(${lvl})" style="padding: 6px 4px; border-radius: 8px; border: 1.5px solid ${myCert === lvl ? '#2563eb' : borderWarm}; background: ${myCert === lvl ? '#DBEAFE' : '#ffffff'}; color: ${darkInk}; font-size: 13px; font-weight: 800; cursor: ${isReadLocked ? 'not-allowed' : 'pointer'}; opacity: ${isReadLocked ? '0.6' : '1'};">
                       ${CERTAINTY_META[lvl].short}
                     </button>
                   `,
                     )
                     .join('')}
                 </div>
               </div>`
            : ''
        }

        <div style="display: flex; flex-direction: column; gap: 8px;">
          ${round.options
            .map(
              (opt, idx) => `
            <button type="button" class="wr-pupil-opt-btn" data-opt="${idx}" ${isReadLocked ? 'disabled' : ''} onclick="window.submitWarRoomRoundChoice(${idx})" style="text-align: left; display: flex; align-items: flex-start; gap: 10px; padding: 11px 12px; border-radius: 11px; border: 2px solid ${myChoice === idx ? OPTION_COLORS[idx] : borderWarm}; background: ${myChoice === idx ? '#EFF6FF' : '#ffffff'}; color: ${darkInk}; font-size: 16px; font-weight: 700; line-height: 1.45; cursor: ${isReadLocked ? 'not-allowed' : 'pointer'}; opacity: ${isReadLocked ? '0.62' : '1'};">
              <span style="width: 28px; height: 28px; border-radius: 7px; background: ${myChoice === idx ? OPTION_COLORS[idx] : creamInset}; color: ${myChoice === idx ? '#ffffff' : darkInk}; display: flex; align-items: center; justify-content: center; font-weight: 900; flex-shrink: 0; margin-top: 2px;">
                ${OPTION_LETTERS[idx]}
              </span>
              <span>${esc(opt)}</span>
            </button>
          `,
            )
            .join('')}
        </div>

        ${
          !isCheck && myChoice !== null && myChoice !== undefined && Array.isArray(round.reasons)
            ? `<div style="background: ${creamInset}; border: 1.5px solid #2563eb; border-radius: 11px; padding: 10px 11px;">
                 <div style="font-size: 14px; font-weight: 800; color: ${darkInk}; margin-bottom: 6px;">1-Tap Reason: Why did you choose ${OPTION_LETTERS[myChoice]}?</div>
                 <div style="display: flex; flex-direction: column; gap: 6px;">
                   ${round.reasons
                     .map(
                       (rsn, rsnIdx) => `
                     <button type="button" onclick="window.submitWarRoomReason(${rsnIdx})" style="text-align: left; padding: 8px 10px; border-radius: 8px; border: 1.5px solid ${myReason === rsnIdx ? '#2563eb' : borderWarm}; background: ${myReason === rsnIdx ? '#DBEAFE' : '#ffffff'}; color: ${darkInk}; font-size: 14px; font-weight: 700; cursor: pointer;">
                       ${myReason === rsnIdx ? '✓ ' : ''}${esc(rsn)}
                     </button>
                   `,
                     )
                     .join('')}
                 </div>
               </div>`
            : ''
        }

        ${
          myChoice !== null && myChoice !== undefined
            ? `<div style="background: #DBEAFE; color: #1E40AF; border: 1px solid #60A5FA; border-radius: 8px; padding: 8px 10px; font-size: 14px; font-weight: 800;">
                 🔒 Choice ${OPTION_LETTERS[myChoice]} locked in. Watch the whiteboard for the next step.
               </div>`
            : ''
        }
      </div>
    `;
  } else if (phase === 'talk') {
    stageContent = `
      <div style="display: flex; flex-direction: column; gap: 12px; text-align: left;">
        <div style="background: #EDE9FE; border: 1.5px solid #7C3AED; border-radius: 12px; padding: 14px; color: ${darkInk};">
          <div style="font-size: 13px; font-weight: 900; color: #5B21B6; margin-bottom: 4px;">🗣️ TURN &amp; TALK WITH YOUR PARTNER</div>
          <div style="font-size: 16px; font-weight: 800; line-height: 1.45;">${esc(round.talkPrompt)}</div>
        </div>
        <div style="background: ${creamInset}; border: 1px solid ${borderWarm}; border-radius: 10px; padding: 11px 13px; font-size: 15px; color: ${darkInk};">
          <strong>Your Vote 1 Choice:</strong> ${myChoice !== null && myChoice !== undefined ? `${OPTION_LETTERS[myChoice]} — ${esc(round.options[myChoice])}` : 'No vote recorded yet.'}
        </div>
        <div style="font-size: 15px; color: ${softInk}; font-weight: 700;">
          Voting is paused during peer discussion. Vote 2 will open when your teacher triggers it.
        </div>
      </div>
    `;
  } else if (phase === 'reveal') {
    const matched = myChoice === targetIdx;
    let feedbackBanner = '';
    if (round.ethicalAnalytical) {
      feedbackBanner = `
        <div style="background: ${creamInset}; border: 1.5px solid #0d9488; color: ${darkInk}; border-radius: 12px; padding: 12px 14px;">
          <div style="font-size: 16px; font-weight: 800;">
            ${matched ? '🔍 Your analysis matches the historical evidence.' : `🔍 Historians point to Option ${OPTION_LETTERS[targetIdx]} here.`}
          </div>
        </div>
      `;
    } else if (isCheck) {
      const cbmMsg = matched
        ? myCert === 3
          ? 'Calibrated Historian! High certainty and spot-on.'
          : myCert === 1
            ? 'Correct choice — you knew more than you thought!'
            : 'Spot-on historical judgement!'
        : myCert === 3
          ? 'High-Certainty Misconception — read below why historians reject this.'
          : `Not quite — Option ${OPTION_LETTERS[targetIdx]} fits the evidence.`;
      feedbackBanner = `
        <div style="background: ${matched ? '#CCFBF1' : '#FEF3C7'}; border: 1.5px solid ${matched ? '#0D9488' : '#D97706'}; color: ${darkInk}; border-radius: 12px; padding: 12px 14px;">
          <div style="font-size: 16px; font-weight: 800;">${matched ? '🎯' : '🔎'} ${cbmMsg}</div>
        </div>
      `;
    } else {
      feedbackBanner = `
        <div style="background: #FEF3C7; border: 1.5px solid #D97706; color: ${darkInk}; border-radius: 12px; padding: 12px 14px;">
          <div style="font-size: 16px; font-weight: 800;">
            ${matched ? `📜 You backed the actual historical choice (${OPTION_LETTERS[targetIdx]})!` : `📜 You chose ${myChoice !== null && myChoice !== undefined ? OPTION_LETTERS[myChoice] : 'none'}; in reality, leaders chose ${OPTION_LETTERS[targetIdx]}.`}
          </div>
        </div>
      `;
    }

    stageContent = `
      <div style="display: flex; flex-direction: column; gap: 10px; text-align: left;">
        ${feedbackBanner}
        <div style="background: #ffffff; border: 1px solid ${borderWarm}; border-radius: 10px; padding: 12px; font-size: 15px; color: ${darkInk}; line-height: 1.5;">
          <strong>📜 ${esc(round.revealHeadline)}:</strong> ${esc(round.revealFact)}
        </div>
        <div style="background: ${creamInset}; border: 1px solid ${borderWarm}; border-radius: 10px; padding: 10px 12px; font-size: 14px; color: ${darkInk}; line-height: 1.45;">
          <strong>🔓 Fog-of-War Unsealed:</strong> ${esc(round.fogOfWar)}
        </div>
      </div>
    `;
  } else if (phase === 'spectrum' || phase === 'revote') {
    const isRevote = phase === 'revote';
    const spec = scenario.spectrum;
    const savedVal = isRevote ? me.slider2 ?? me.slider1 : me.slider1;
    const displayVal = wrState.localSliderTouched ? wrState.localSliderVal : savedVal ?? 50;
    const evChoice = wrState.localEvidenceIdx ?? me.evidenceIdx ?? 0;

    stageContent = `
      <div style="display: flex; flex-direction: column; gap: 12px; text-align: left;">
        <div style="font-size: 13px; font-weight: 900; color: #92400E;">
          ${isRevote ? '🔄 MIND-CHANGER RE-VOTE — DID CLASS TALK SHIFT YOUR VIEW?' : '⚖️ FINAL HISTORICAL JUDGEMENT'}
        </div>
        <div style="font-size: 17px; font-weight: 800; color: ${darkInk}; line-height: 1.45;">${esc(spec.question)}</div>

        <div style="background: #ffffff; border: 1.5px solid ${borderWarm}; border-radius: 12px; padding: 12px;">
          <div style="display: flex; justify-content: space-between; font-size: 14px; font-weight: 800; margin-bottom: 8px; gap: 8px;">
            <span style="color: #B45309;">${esc(spec.leftLabel)}</span>
            <span style="color: #1D4ED8; text-align: right;">${esc(spec.rightLabel)}</span>
          </div>
          <input id="wr-pupil-spectrum-slider" type="range" min="0" max="100" value="${displayVal}" oninput="window.wrUpdateSpectrumLocal(this.value)" style="width: 100%; cursor: pointer;" />
          <div style="text-align: center; font-family: monospace; font-size: 14px; font-weight: 800; color: ${softInk}; margin-top: 4px;">
            Your Position: ${displayVal}%
          </div>
        </div>

        <div>
          <div style="font-size: 14px; font-weight: 800; color: ${darkInk}; margin-bottom: 6px;">Tap 1 Key Evidence Card to Back Your Verdict:</div>
          <div style="display: flex; flex-direction: column; gap: 6px;">
            ${spec.evidenceCards
              .map(
                (ev, idx) => `
              <button type="button" onclick="window.wrSelectEvidence(${idx})" style="text-align: left; padding: 9px 11px; border-radius: 8px; border: 1.5px solid ${evChoice === idx ? '#2563eb' : borderWarm}; background: ${evChoice === idx ? '#EFF6FF' : '#ffffff'}; font-size: 15px; font-weight: 700; color: ${darkInk}; cursor: pointer; line-height: 1.4;">
                ${esc(ev)}
              </button>
            `,
              )
              .join('')}
          </div>
        </div>

        <button id="btn-wr-submit-spectrum" type="button" onclick="window.submitWarRoomSpectrum()" style="background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%); color: #ffffff; border: none; border-radius: 10px; padding: 12px; font-size: 16px; font-weight: 900; cursor: pointer;">
          ${savedVal !== null && savedVal !== undefined ? '✓ Update My Dot on the Whiteboard' : '📡 Send My Dot to the Whiteboard →'}
        </button>
      </div>
    `;
  } else {
    // Private Reflection & 3-Point Takeaways (Zero individual ranking!)
    const checkRounds = scenario.rounds.filter((rd) => rd.type === 'check' && !rd.ethicalAnalytical);
    let checkCorrect = 0;
    scenario.rounds.forEach((rd, idx) => {
      if (rd.type === 'check' && !rd.ethicalAnalytical && me.answers?.[idx] === rd.correctIdx) {
        checkCorrect++;
      }
    });
    const shiftedSpectrum =
      me.slider1 !== null &&
      me.slider1 !== undefined &&
      me.slider2 !== null &&
      me.slider2 !== undefined &&
      Math.abs(me.slider2 - me.slider1) >= 8;

    stageContent = `
      <div style="text-align: left; padding: 6px 2px; display: flex; flex-direction: column; gap: 10px;">
        <h3 style="margin: 0; font-size: 1.25rem; font-weight: 800; color: ${darkInk};">📜 Decision Room Reflection</h3>
        <div style="background: ${creamInset}; border: 1px solid ${borderWarm}; border-radius: 10px; padding: 10px 12px; font-size: 15px; color: ${darkInk}; line-height: 1.5;">
          <strong>${esc(me.callsign)}</strong> · Quick Checks: <strong>${checkCorrect}/${checkRounds.length}</strong>
          ${shiftedSpectrum ? '<br/>↔ <strong>Mind-Changer:</strong> You revised your judgement after class debate!' : ''}
        </div>
        <div style="background: #ffffff; border: 1px solid ${borderWarm}; border-radius: 10px; padding: 11px 13px; font-size: 14px; color: ${darkInk}; line-height: 1.5;">
          <div style="font-weight: 800; color: #1d4ed8; margin-bottom: 4px;">3 Takeaways to Remember:</div>
          <div>1. ${esc(scenario.lockInTakeaways.constraint)}</div>
          <div style="margin-top: 4px;">2. ${esc(scenario.lockInTakeaways.misconception)}</div>
          <div style="margin-top: 4px;">3. ${esc(scenario.lockInTakeaways.keyTerm)}</div>
        </div>
        <button type="button" onclick="window.closeLiveWarRoom()" style="background: #1E293B; color: #ffffff; border: none; border-radius: 10px; padding: 11px 18px; font-size: 16px; font-weight: 800; cursor: pointer;">
          Return to Lesson
        </button>
      </div>
    `;
  }

  return `
    <div style="position: fixed; inset: 0; z-index: 99995; background: rgba(9, 13, 22, 0.84); backdrop-filter: blur(5px); display: flex; align-items: center; justify-content: center; padding: 12px; font-family: 'Open Sans', 'Outfit', system-ui, sans-serif; box-sizing: border-box;">
      <div style="background: ${creamCard}; border-radius: 18px; max-width: 560px; width: 100%; max-height: 93vh; overflow-y: auto; padding: 18px 20px; box-shadow: 0 24px 60px rgba(0,0,0,0.45); border: 2px solid ${myTeam.color}; color: ${darkInk};">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid ${borderWarm}; padding-bottom: 9px; margin-bottom: 12px;">
          <div>
            <div style="font-size: 12px; font-weight: 900; color: ${softInk}; font-family: monospace;">ROOM ${esc(ctrl.roomCode)} · ${myTeam.icon} ${esc(myTeam.name)}</div>
            <div style="font-size: 15px; font-weight: 900; color: ${darkInk};">${esc(me.callsign)}</div>
          </div>
          <button type="button" onclick="window.closeLiveWarRoom()" style="background: ${creamInset}; border: 1px solid ${borderWarm}; border-radius: 7px; padding: 5px 10px; font-size: 13px; font-weight: 800; color: ${darkInk}; cursor: pointer;">Leave</button>
        </div>
        ${stageContent}
      </div>
    </div>
  `;
}

function renderWarRoomOverlay() {
  const root = getOverlayRoot();
  if (!wrState.role) {
    root.innerHTML = '';
    return;
  }
  root.innerHTML = wrState.role === 'host' ? renderHostProjectorHtml() : renderPupilLaptopHtml();
}

function mergeLocalArray(serverArr, localArr) {
  const out = Array.isArray(serverArr) ? [...serverArr] : [null, null, null, null];
  for (let i = 0; i < 4; i++) {
    if ((out[i] === null || out[i] === undefined) && localArr[i] !== null && localArr[i] !== undefined) {
      out[i] = localArr[i];
    }
  }
  return out;
}

function startWarRoomPolling() {
  stopTimers();
  wrState.pollTimer = setInterval(async () => {
    if (!wrState.roomCode || !wrState.role) return;
    try {
      const res = await apiPoll(wrState.roomCode);
      if (res?.ok && res.ctrl) {
        const prevPhase = wrState.ctrl?.phase;
        const prevRound = wrState.ctrl?.roundIdx;
        wrState.ctrl = res.ctrl;

        if (
          wrState.role === 'pupil' &&
          Array.isArray(res.ctrl.kickedIds) &&
          res.ctrl.kickedIds.includes(wrState.pupilId)
        ) {
          stopTimers();
          saveActivePupilSession(null);
          wrState.roomCode = '';
          wrState.ctrl = null;
          wrState.pupils = [];
          wrState.localAnswers = [null, null, null, null];
          wrState.localVote1 = [null, null, null, null];
          wrState.localReasons = [null, null, null, null];
          wrState.joinError = 'You were removed from the room by your teacher.';
          renderWarRoomOverlay();
          return;
        }

        const incomingPupils = res.pupils || [];
        if (wrState.role === 'pupil') {
          const meIn = incomingPupils.find((p) => p.id === wrState.pupilId);
          if (meIn) {
            meIn.answers = mergeLocalArray(meIn.answers, wrState.localAnswers);
            meIn.vote1 = mergeLocalArray(meIn.vote1, wrState.localVote1);
            meIn.reasons = mergeLocalArray(meIn.reasons, wrState.localReasons);
          }
        }
        wrState.pupils = incomingPupils;

        if (wrState.role === 'host') {
          if (incomingPupils.length > wrState.prevPupilCount) {
            wrAudio.playJoinPop();
          }
          wrState.prevPupilCount = incomingPupils.length;
        }

        if (prevPhase !== res.ctrl.phase || prevRound !== res.ctrl.roundIdx) {
          wrState.localSliderTouched = false;
          wrState.wasReadLocked =
            res.ctrl.phase === 'round' && Boolean(res.ctrl.readLockUntil && res.ctrl.readLockUntil > Date.now());
        }

        const activeId = document.activeElement?.id || '';
        const openDetails = document.querySelector('#hh-live-warroom-overlay details[open]');
        if (activeId !== 'wr-pupil-code-input' && activeId !== 'wr-pupil-callsign-select' && !openDetails) {
          renderWarRoomOverlay();
        }
      }
    } catch {}
  }, 1200);

  wrState.tickTimer = setInterval(() => {
    const ctrl = wrState.ctrl;
    if (!ctrl) return;

    if (ctrl.phase === 'talk' && ctrl.talkStartedAt) {
      const remTalk = Math.max(0, 45 - Math.floor((Date.now() - ctrl.talkStartedAt) / 1000));
      const tEl = document.getElementById('warroom-host-talk-clock');
      if (tEl) tEl.textContent = `${remTalk}s`;
      return;
    }

    if (ctrl.phase !== 'round' && ctrl.phase !== 'revote_round') return;
    const budget = ctrl.timerSecs || 30;
    const elapsed = ctrl.roundStartedAt ? Math.floor((Date.now() - ctrl.roundStartedAt) / 1000) : 0;
    const rem = Math.max(0, budget - elapsed);
    const lockRem =
      ctrl.phase === 'round' && ctrl.readLockUntil
        ? Math.max(0, Math.ceil((ctrl.readLockUntil - Date.now()) / 1000))
        : 0;

    if (wrState.wasReadLocked && lockRem === 0) {
      wrState.wasReadLocked = false;
      renderWarRoomOverlay();
      return;
    }
    if (lockRem > 0) wrState.wasReadLocked = true;

    if (wrState.role === 'host') {
      const lockClockEl = document.getElementById('warroom-host-lock-clock');
      if (lockClockEl) lockClockEl.textContent = `${lockRem}s`;
      const clockEl = document.getElementById('warroom-host-clock');
      if (clockEl) clockEl.textContent = `${rem}s`;
    } else if (wrState.role === 'pupil') {
      const pClock = document.getElementById('warroom-pupil-clock');
      const pBar = document.getElementById('warroom-pupil-bar');
      const pLockSecs = document.getElementById('warroom-pupil-lock-secs');
      if (pLockSecs) pLockSecs.textContent = String(lockRem);
      if (pClock) {
        pClock.textContent = lockRem > 0 ? `📖 ${lockRem}s` : `⏱️ ${rem}s`;
      }
      if (pBar) {
        const pct = Math.max(0, Math.min(100, Math.round((rem / budget) * 100)));
        pBar.style.width = `${pct}%`;
        pBar.style.background = lockRem > 0 ? '#d97706' : '#2563eb';
      }
    }
  }, 500);
}

// ============================================================================
// PUBLIC LAUNCHERS & GLOBAL HANDLERS
// ============================================================================
export function renderMedievalWarRoomLessonCardHTML(lessonIndex) {
  const scenarioId = lessonIndex === 1 ? 'med7_l2' : 'med7_l1';
  const sc = WARROOM_SCENARIOS[scenarioId];
  const staff = isStaffModeActive();

  return `
    <div class="hh-warroom-lesson-card no-print" style="margin: 22px 0; background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); border: 2px solid #fbbf24; border-radius: 14px; padding: 16px 20px; color: #ffffff; display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap; box-shadow: 0 10px 26px rgba(15,23,42,0.18);">
      <div style="flex: 1; min-width: 240px;">
        <div style="display: inline-flex; align-items: center; gap: 6px; font-size: 0.7rem; font-weight: 900; color: #fbbf24; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 4px;">
          <span>📜 LIVE DECISION ROOM</span> · <span>ZERO LOGINS</span>
        </div>
        <h3 style="margin: 0 0 4px 0; font-family: 'Playfair Display', Georgia, serif; font-size: 1.2rem; color: #ffffff;">
          ${esc(sc.title)} — Live Decision Room
        </h3>
        <div style="font-size: 0.84rem; color: #cbd5e1; line-height: 1.4;">
          4 whole-class historical dilemma &amp; quick-check rounds with Turn-and-Talk peer voting and a live Judgement Spectrum.
        </div>
      </div>
      <div style="display: flex; gap: 10px; flex-wrap: wrap;">
        ${
          staff
            ? `<button type="button" onclick="window.openLiveWarRoomHost({ scenarioId: '${scenarioId}' })" style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: #0f172a; border: none; border-radius: 9px; padding: 10px 16px; font-size: 0.86rem; font-weight: 900; cursor: pointer;">
                 📡 Launch Decision Room
               </button>`
            : ''
        }
        <button type="button" onclick="window.openLiveWarRoomJoin()" style="background: #2563eb; color: #ffffff; border: 1.5px solid #60a5fa; border-radius: 9px; padding: 10px 16px; font-size: 0.86rem; font-weight: 900; cursor: pointer;">
          🔑 Join Teacher’s Code
        </button>
      </div>
    </div>
  `;
}

export function registerLiveWarRoomGlobals() {
  if (typeof window === 'undefined' || window.__liveWarRoomRegistered) return;
  window.__liveWarRoomRegistered = true;

  window.openLiveWarRoomHost = async function (opts = {}) {
    const scenarioId = opts.scenarioId === 'med7_l2' ? 'med7_l2' : 'med7_l1';
    const code = generateRoomCode(scenarioId);
    const res = await apiPost({
      action: 'warroom_create',
      roomCode: code,
      scenarioId,
      teamMode: 'realms',
    });
    if (!res?.ok || !res.ctrl) return;
    wrState.role = 'host';
    wrState.roomCode = res.ctrl.roomCode;
    wrState.hostToken = res.hostToken;
    wrState.ctrl = res.ctrl;
    wrState.pupils = [];
    wrState.prevPupilCount = 0;
    wrState.wasReadLocked = false;
    wrState.hostPeekSplit = false;
    renderWarRoomOverlay();
    startWarRoomPolling();
  };

  window.hostSetWarRoomConfig = async function (patch = {}) {
    if (wrState.role !== 'host' || !wrState.roomCode) return;
    const res = await apiPost({
      action: 'warroom_host',
      roomCode: wrState.roomCode,
      hostToken: wrState.hostToken,
      ...patch,
    });
    if (res?.ok && res.ctrl) {
      wrState.ctrl = res.ctrl;
      if (Array.isArray(res.pupils)) wrState.pupils = res.pupils;
      renderWarRoomOverlay();
    }
  };

  window.hostUnlockWarRoomVoting = async function () {
    if (wrState.role !== 'host' || !wrState.roomCode) return;
    const res = await apiPost({
      action: 'warroom_host',
      roomCode: wrState.roomCode,
      hostToken: wrState.hostToken,
      unlockVoting: true,
    });
    if (res?.ok && res.ctrl) {
      wrState.ctrl = res.ctrl;
      wrState.wasReadLocked = false;
      renderWarRoomOverlay();
    }
  };

  window.hostToggleWarRoomPeek = function () {
    wrState.hostPeekSplit = !wrState.hostPeekSplit;
    renderWarRoomOverlay();
  };

  window.hostToggleWarRoomTheme = function () {
    wrState.hostTheme = wrState.hostTheme === 'cream' ? 'dark' : 'cream';
    renderWarRoomOverlay();
  };

  window.hostToggleWarRoomLargeText = function () {
    wrState.hostLargeText = !wrState.hostLargeText;
    renderWarRoomOverlay();
  };

  window.hostKickWarRoomPupil = async function (pupilId, callsign = '') {
    if (wrState.role !== 'host' || !wrState.roomCode || !pupilId) return;
    const label = callsign ? `"${callsign}"` : 'this pupil';
    if (typeof window.confirm === 'function' && !window.confirm(`Remove ${label} from the Decision Room?`)) {
      return;
    }
    wrState.pupils = (wrState.pupils || []).filter((p) => p.id !== pupilId);
    renderWarRoomOverlay();
    const res = await apiPost({
      action: 'warroom_host',
      roomCode: wrState.roomCode,
      hostToken: wrState.hostToken,
      kickPupilId: pupilId,
    });
    if (res?.ok && res.ctrl) {
      wrState.ctrl = res.ctrl;
      if (Array.isArray(res.pupils)) wrState.pupils = res.pupils;
      wrState.prevPupilCount = wrState.pupils.length;
      renderWarRoomOverlay();
    }
  };

  window.toggleWarRoomMusic = function () {
    wrAudio.toggleMusic();
    renderWarRoomOverlay();
  };

  window.toggleWarRoomSfx = function () {
    wrAudio.toggleSfx();
    renderWarRoomOverlay();
  };

  window.hostAdvanceWarRoom = async function (phase, roundIdx = 0) {
    if (wrState.role !== 'host' || !wrState.roomCode) return;
    const res = await apiPost({
      action: 'warroom_host',
      roomCode: wrState.roomCode,
      hostToken: wrState.hostToken,
      phase,
      roundIdx,
    });
    if (res?.ok && res.ctrl) {
      wrState.ctrl = res.ctrl;
      wrState.hostPeekSplit = false;
      wrState.wasReadLocked =
        phase === 'round' && Boolean(res.ctrl.readLockUntil && res.ctrl.readLockUntil > Date.now());
      if (Array.isArray(res.pupils)) {
        wrState.pupils = res.pupils;
      }
      if (phase === 'round') {
        wrAudio.setMode('round');
      } else if (phase === 'reveal') {
        wrAudio.setMode('lobby');
        wrAudio.playRevealChord();
      } else if (phase === 'podium') {
        wrAudio.stopMusic();
        wrAudio.playPodiumFanfare();
      } else {
        wrAudio.setMode('lobby');
      }
      renderWarRoomOverlay();
    }
  };

  window.copyWarRoomClassLink = function (url) {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    if (typeof window.showChessToast === 'function') {
      window.showChessToast('📋 Copied 1-Click Pupil Decision Room Link!', 'success');
    }
  };

  window.openLiveWarRoomJoin = async function (prefillCode = '') {
    stopTimers();
    const savedSess = loadActivePupilSession();
    wrState.role = 'pupil';
    wrState.roomCode = '';
    wrState.pupilId = getOrCreatePupilDeviceId();
    wrState.joinError = '';
    wrState.submitting = false;
    wrState.ctrl = null;
    wrState.pupils = [];
    wrState.localAnswers = [null, null, null, null];
    wrState.localVote1 = [null, null, null, null];
    wrState.localReasons = [null, null, null, null];
    wrState.localCertainty = [2, 2, 2, 2];
    wrState.selectedCallsign =
      savedSess?.callsign ||
      MEDIEVAL_CALLSIGNS[Math.floor(Math.random() * MEDIEVAL_CALLSIGNS.length)];
    const factions = ['wessex', 'normandy', 'mercia', 'northumbria'];
    wrState.selectedFaction =
      savedSess?.faction || factions[Math.floor(Math.random() * factions.length)];
    wrState.joinCodeInput = prefillCode
      ? String(prefillCode).trim().toUpperCase()
      : savedSess?.roomCode || '';
    renderWarRoomOverlay();

    if (wrState.joinCodeInput) {
      try {
        const pre = await apiPoll(wrState.joinCodeInput);
        if (pre?.ok && pre.ctrl && wrState.role === 'pupil' && !wrState.roomCode) {
          const prevMode = wrState.ctrl?.teamMode || 'realms';
          wrState.ctrl = pre.ctrl;
          if (pre.ctrl.teamMode === 'houses' && prevMode !== 'houses') {
            const validIds = WARROOM_TEAM_PRESETS.houses.map((x) => x.id);
            if (!validIds.includes(wrState.selectedFaction)) wrState.selectedFaction = 'warrior';
            renderWarRoomOverlay();
          }
        }
      } catch {}
    }
  };

  window.wrUpdateJoinField = async function (field, val) {
    if (field === 'code') {
      wrState.joinCodeInput = String(val || '').toUpperCase();
      if (/^[A-Z]{4,8}-\d{2,3}$/.test(wrState.joinCodeInput.trim())) {
        try {
          const pre = await apiPoll(wrState.joinCodeInput.trim());
          if (pre?.ok && pre.ctrl && !wrState.roomCode) {
            const prevMode = wrState.ctrl?.teamMode || 'realms';
            wrState.ctrl = pre.ctrl;
            if (pre.ctrl.teamMode !== prevMode) {
              const isHouses = pre.ctrl.teamMode === 'houses';
              const validIds = WARROOM_TEAM_PRESETS[isHouses ? 'houses' : 'realms'].map((x) => x.id);
              if (!validIds.includes(wrState.selectedFaction)) {
                wrState.selectedFaction = validIds[0];
              }
              renderWarRoomOverlay();
            }
          }
        } catch {}
      }
    } else if (field === 'callsign') {
      wrState.selectedCallsign = val;
    } else if (field === 'faction') {
      wrState.selectedFaction = val;
      renderWarRoomOverlay();
    }
  };

  window.wrRandomizeCallsign = function () {
    wrState.selectedCallsign =
      MEDIEVAL_CALLSIGNS[Math.floor(Math.random() * MEDIEVAL_CALLSIGNS.length)];
    renderWarRoomOverlay();
  };

  window.submitWarRoomJoin = async function () {
    const code = String(wrState.joinCodeInput || '')
      .trim()
      .toUpperCase();
    if (!/^[A-Z]{4,8}-\d{2,3}$/.test(code)) {
      wrState.joinError = 'Type the code from the whiteboard (for example: SENLAC-42).';
      renderWarRoomOverlay();
      return;
    }
    wrState.submitting = true;
    wrState.joinError = '';
    renderWarRoomOverlay();

    try {
      if (typeof window.openLiveThinkingLabPupil === 'function') {
        const tlCheck = await fetch(
          `${getScopedChessEndpoint(BASE_SYNC_URL)}${getScopedChessEndpoint(BASE_SYNC_URL).includes('?') ? '&' : '?'}action=tlab_poll&roomCode=${encodeURIComponent(code)}`,
          { cache: 'no-store' },
        )
          .then((r) => r.json())
          .catch(() => null);
        if (tlCheck?.ok && tlCheck.kind === 'tlab') {
          window.closeLiveWarRoom();
          await window.openLiveThinkingLabPupil(code, true);
          return;
        }
      }

      const res = await apiPost({
        action: 'warroom_pupil',
        roomCode: code,
        pupilId: wrState.pupilId,
        callsign: wrState.selectedCallsign,
        faction: wrState.selectedFaction,
      });
      wrState.submitting = false;
      if (!res?.ok) {
        wrState.joinError = res?.error || 'Room not found — check the whiteboard code!';
        renderWarRoomOverlay();
        return;
      }
      wrState.roomCode = code;
      wrState.ctrl = res.ctrl;
      if (res.pupil?.callsign) wrState.selectedCallsign = res.pupil.callsign;
      if (Array.isArray(res.pupil?.answers)) wrState.localAnswers = [...res.pupil.answers];
      if (Array.isArray(res.pupil?.vote1)) wrState.localVote1 = [...res.pupil.vote1];
      if (Array.isArray(res.pupil?.reasons)) wrState.localReasons = [...res.pupil.reasons];
      if (Array.isArray(res.pupil?.certainty)) {
        wrState.localCertainty = res.pupil.certainty.map((c) => c ?? 2);
      }
      saveActivePupilSession({
        roomCode: code,
        callsign: wrState.selectedCallsign,
        faction: res.pupil?.faction || wrState.selectedFaction,
      });
      const pollRes = await apiPoll(code);
      if (pollRes?.ok) {
        wrState.ctrl = pollRes.ctrl;
        wrState.pupils = pollRes.pupils || [res.pupil];
      } else {
        wrState.pupils = [res.pupil];
      }
      renderWarRoomOverlay();
      startWarRoomPolling();
    } catch {
      wrState.submitting = false;
      wrState.joinError = 'Network error — please check Wi-Fi and try again.';
      renderWarRoomOverlay();
    }
  };

  window.submitWarRoomRoundChoice = async function (choiceIdx) {
    if (wrState.role !== 'pupil' || !wrState.roomCode || !wrState.ctrl) return;
    if (wrState.ctrl.phase === 'round' && wrState.ctrl.readLockUntil && wrState.ctrl.readLockUntil > Date.now()) {
      return;
    }
    const rIdx = wrState.ctrl.roundIdx || 0;
    wrState.localAnswers[rIdx] = choiceIdx;
    if (wrState.ctrl.phase === 'round') {
      wrState.localVote1[rIdx] = choiceIdx;
    }
    const me = (wrState.pupils || []).find((p) => p.id === wrState.pupilId);
    let fullAnswers = [...wrState.localAnswers];
    if (me) {
      me.answers = me.answers || [null, null, null, null];
      me.answers[rIdx] = choiceIdx;
      if (wrState.ctrl.phase === 'round') {
        me.vote1 = me.vote1 || [null, null, null, null];
        me.vote1[rIdx] = choiceIdx;
      }
      fullAnswers = [...me.answers];
      renderWarRoomOverlay();
    }
    const res = await apiPost({
      action: 'warroom_pupil',
      roomCode: wrState.roomCode,
      pupilId: wrState.pupilId,
      roundIdx: rIdx,
      choiceIdx,
      answers: fullAnswers,
    });
    if (res?.kicked) {
      stopTimers();
      saveActivePupilSession(null);
      wrState.roomCode = '';
      wrState.ctrl = null;
      wrState.pupils = [];
      wrState.joinError = 'You were removed from the room by your teacher.';
      renderWarRoomOverlay();
      return;
    }
    if (res?.ok && res.pupil) {
      const idx = (wrState.pupils || []).findIndex((p) => p.id === wrState.pupilId);
      if (idx >= 0) wrState.pupils[idx] = res.pupil;
    }
  };

  window.submitWarRoomReason = async function (reasonIdx) {
    if (wrState.role !== 'pupil' || !wrState.roomCode || !wrState.ctrl) return;
    const rIdx = wrState.ctrl.roundIdx || 0;
    wrState.localReasons[rIdx] = reasonIdx;
    const me = (wrState.pupils || []).find((p) => p.id === wrState.pupilId);
    if (me) {
      me.reasons = me.reasons || [null, null, null, null];
      me.reasons[rIdx] = reasonIdx;
      renderWarRoomOverlay();
    }
    const res = await apiPost({
      action: 'warroom_pupil',
      roomCode: wrState.roomCode,
      pupilId: wrState.pupilId,
      roundIdx: rIdx,
      reasonIdx,
    });
    if (res?.ok && res.pupil) {
      const idx = (wrState.pupils || []).findIndex((p) => p.id === wrState.pupilId);
      if (idx >= 0) wrState.pupils[idx] = res.pupil;
    }
  };

  window.submitWarRoomCertainty = async function (certaintyVal) {
    if (wrState.role !== 'pupil' || !wrState.roomCode || !wrState.ctrl) return;
    const rIdx = wrState.ctrl.roundIdx || 0;
    wrState.localCertainty[rIdx] = certaintyVal;
    const me = (wrState.pupils || []).find((p) => p.id === wrState.pupilId);
    if (me) {
      me.certainty = me.certainty || [null, null, null, null];
      me.certainty[rIdx] = certaintyVal;
      renderWarRoomOverlay();
    }
    const res = await apiPost({
      action: 'warroom_pupil',
      roomCode: wrState.roomCode,
      pupilId: wrState.pupilId,
      roundIdx: rIdx,
      certaintyVal,
    });
    if (res?.ok && res.pupil) {
      const idx = (wrState.pupils || []).findIndex((p) => p.id === wrState.pupilId);
      if (idx >= 0) wrState.pupils[idx] = res.pupil;
    }
  };

  window.wrUpdateSpectrumLocal = function (val) {
    wrState.localSliderTouched = true;
    wrState.localSliderVal = Number(val);
    renderWarRoomOverlay();
  };

  window.wrSelectEvidence = function (idx) {
    wrState.localEvidenceIdx = idx;
    renderWarRoomOverlay();
  };

  window.submitWarRoomSpectrum = async function () {
    if (wrState.role !== 'pupil' || !wrState.roomCode || !wrState.ctrl) return;
    const isRevote = wrState.ctrl.phase === 'revote';
    const val = wrState.localSliderTouched ? wrState.localSliderVal : 50;
    const payload = {
      action: 'warroom_pupil',
      roomCode: wrState.roomCode,
      pupilId: wrState.pupilId,
      evidenceIdx: wrState.localEvidenceIdx ?? 0,
    };
    if (isRevote) payload.slider2 = val;
    else payload.slider1 = val;

    const res = await apiPost(payload);
    if (res?.ok && res.pupil) {
      const idx = (wrState.pupils || []).findIndex((p) => p.id === wrState.pupilId);
      if (idx >= 0) wrState.pupils[idx] = res.pupil;
      renderWarRoomOverlay();
    }
  };

  window.closeLiveWarRoom = function () {
    stopTimers();
    wrAudio.stopMusic();
    wrState.role = null;
    wrState.roomCode = '';
    wrState.ctrl = null;
    wrState.pupils = [];
    wrState.localAnswers = [null, null, null, null];
    wrState.localVote1 = [null, null, null, null];
    wrState.localReasons = [null, null, null, null];
    wrState.localCertainty = [2, 2, 2, 2];
    renderWarRoomOverlay();
  };
}
