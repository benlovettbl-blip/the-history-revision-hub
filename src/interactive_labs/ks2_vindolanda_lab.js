/**
 * INK ON THE FRONTIER: The Vindolanda Roman Postbag Lab (c. AD 100)
 * Target Lesson Hook: `ks2_romans:lesson_4:2` (Enquiry 4: Hadrian's Wall and Frontier Life)
 *
 * 5 Interactive Stages:
 *  - Stage 1: Garrison on the Northern Frontier (Inspect Principia, Granary on pillars, Bathhouse, Waterlogged Ditch)
 *  - Stage 2: Decode Claudia Severa's Birthday Invitation — Tab. Vindol. 291 (Earliest Latin handwriting by a woman)
 *  - Stage 3: Quartermaster's Frontier Kit Bag (Pack woollen socks, sandals, underpants + fort grain & pepper stores)
 *  - Stage 4: Who Lived Beside the Wall? (Batavian cohorts, Syrian archers, North African soldiers, Romano-British traders)
 *  - Stage 5: Frontier Archivist's Dispatch and Ancient Writing Detective Certificate
 */

import './ks2_story_labs.css';
import { VINDOLANDA_EMPIRE_GIS } from './ks2_ancient_atlas_paths.js';
import {
  isCoarseTouchUI,
  createScrollLockManager,
  createSessionPersistence,
  createStageAssetPreloader,
  bindNativeFullscreenSync,
} from './story_lab_engine.js';
import { saveArcadePersonalBest } from '../arcade/arcade_audio.js';
import {
  renderEscapeBrandBarHTML,
  renderEscapeCoverSealHTML,
  renderEscapeA11yToolbarHTML,
  bindEscapeA11yDelegation,
  renderGlossaryTermHTML,
  createThreeTierHintController,
  renderThreeTierHintPanelHTML,
  createDiagnosticCooldown,
  renderDiagnosticCooldownHTML,
  renderAutomatedSelfDebriefHTML,
  bindAutomatedSelfDebrief,
  renderAtmosphericCinemaHTML,
  createEscapeCinemaVoicePlayer,
  stopEscapeReadAloud,
} from './escape_room_brand.js';

const SESSION_KEY = 'hh_ks2_vindolanda_lab_v1';
const UNIT_ID = 'ks2_romans';
const LAB_ID = 'ks2_vindolanda_lab';
const VERIFICATION_PHRASE = 'INK TABLETS REVEALED MULTICULTURAL ROMAN BRITAIN';

const ASSETS = {
  tablet291: '/units/ks2_romans/assets/vindolanda_birthday_tablet_291.jpg',
  fortRuins: '/units/ks2_romans/assets/vindolanda_fort_ruins.jpg',
  milecastle: '/units/ks2_romans/assets/milecastle_39_hadrians_wall.jpg',
  latrines: '/units/ks2_romans/assets/housesteads_roman_latrines.jpg',
  pepperPot: '/units/ks2_romans/assets/hoxne_hoard_empress_pepper_pot.jpg',
  arbeiaGate: '/units/ks2_romans/assets/arbeia_roman_gatehouse.jpg',
  reginaStone: '/units/ks2_romans/assets/regina_tombstone_south_shields.jpg',
  pilae: '/units/ks2_romans/assets/chedworth_hypocaust_pilae.jpg',
  baths: '/units/ks2_romans/assets/great_bath_aquae_sulis.jpg',
  waxTablet: '/images/ks2_romans/museum/museum_05_londinium_wax_tablet_stylus.jpg',
  enamelledCup: '/images/ks2_romans/museum/museum_04_hadrians_wall_enamelled_cup.jpg',
  armour: '/units/ks2_romans/assets/roman_legionary_armour.jpg',
};

const preloadStageAssets = createStageAssetPreloader({
  cover: [ASSETS.tablet291, ASSETS.fortRuins],
  stage1: [ASSETS.fortRuins, ASSETS.tablet291],
  stage2: [ASSETS.tablet291, ASSETS.pepperPot],
  stage3: [ASSETS.pepperPot, ASSETS.arbeiaGate, ASSETS.reginaStone],
  stage4: [ASSETS.arbeiaGate, ASSETS.reginaStone, ASSETS.milecastle],
  stage5: [ASSETS.milecastle],
});

const STEPS = [
  { id: 'cover', short: '🪶 Cover', mob: 'Cover • Vindolanda' },
  { id: 'prologue', short: '🎬 Opening', mob: '🎬 Opening' },
  { id: 'stage1', short: '1. Frontier Fort', mob: '1/5 Frontier Fort' },
  { id: 'stage2', short: '2. Birthday Tablet', mob: '2/5 Tablet 291' },
  { id: 'stage3', short: '3. Soldier’s Kit', mob: '3/5 Soldier’s Kit' },
  { id: 'stage4', short: '4. Empire Voices', mob: '4/5 Empire Voices' },
  { id: 'stage5', short: '5. Dispatch', mob: '5/5 Dispatch' },
  { id: 'epilogue', short: '🎬 Ending', mob: '🎬 Ending' },
];

const VINDOLANDA_PROLOGUE = [
  {
    voClip: 'vindolanda_pro_1',
    credit: 'HISTORYSTEP PRESENTS • NORTHERN BRITAIN, c. AD 100',
    heading: 'The Windy Roman Frontier',
    img: ASSETS.fortRuins,
    alt: 'Stone wall foundations of Vindolanda Roman Fort in Northumberland',
    caption: 'Vindolanda Fort • Guarding northern Britain before Hadrian’s Wall (AD 122)',
    narration:
      'Around AD 100, Roman soldiers guarded windy Vindolanda Fort in the north. Troops came from Europe, Syria in the Middle East, and North Africa.',
  },
  {
    voClip: 'vindolanda_pro_2',
    credit: 'SEALED IN OXYGEN-FREE CLAY • TAB. VINDOL. 291',
    heading: 'Voices Written in Real Roman Ink',
    img: ASSETS.tablet291,
    alt: 'Claudia Severa wooden ink birthday invitation tablet Tab. Vindol. 291',
    caption: 'Tab. Vindol. 291 • The oldest Latin handwriting by a woman in Britain',
    narration:
      'Wet, airless ditch mud saved thin birch-wood ink postcards. Soldiers asked for warm socks, and Claudia Severa sent a birthday note to her friend!',
  },
];

const VINDOLANDA_EPILOGUE = [
  {
    voClip: 'vindolanda_end_1',
    credit: 'FINALE SCENE 1 OF 2 • 1,900 YEARS UNDER THE MUD',
    heading: 'Everyday Voices Rescued From Time',
    img: ASSETS.tablet291,
    alt: 'Claudia Severa wooden ink birthday invitation tablet',
    caption: 'Vindolanda Ink Tablets • Saved in wet Northumberland soil for 1,900 years',
    narration:
      'Stone walls remember emperors and generals. Yet wooden ink tablets saved warm friendships, birthday parties, and chilly toes of real families!',
  },
  {
    voClip: 'vindolanda_end_2',
    credit: 'FINALE SCENE 2 OF 2 • AN EMPIRE OF MANY PEOPLES',
    heading: 'From Syria & North Africa to Tyneside',
    img: ASSETS.reginaStone,
    alt: 'Tombstone of Regina at Arbeia South Shields Roman Fort carved with Latin and Palmyrene script',
    caption: 'Arbeia Fort • Tombstone of British-born Regina by Barates of Palmyra',
    narration:
      'Later, Hadrian’s Wall stretched 73 miles from Wallsend to Bowness-on-Solway. Carved stones show families from three continents living side by side!',
  },
];

const VINDOLANDA_HINTS = {
  stage1: {
    label: 'Stage 1: Frontier Fort',
    tier1: 'Tap all 4 numbered places on the fort map (1 to 4). Then check what keeps grain dry and fires safe.',
    tier2: 'Stone pillars let cool air flow under the wheat store. Hot bath fires belonged outside the fort walls.',
    tier3: 'Pillars kept wheat dry, and outside baths lowered fire risk. Click Confirm to log the fort zones.',
  },
  stage2: {
    label: 'Stage 2: Birthday Tablet',
    tier1: 'Click each ink section (1 to 3) on the wooden tablet. Spot words like Septembres, natalem, and soror.',
    tier2: 'Natalem means birthday, and soror means sister. Claudia took the pen herself for the farewell lines!',
    tier3: 'Tablet 291 invites Sulpicia Lepidina to a birthday on 11 September. Click Confirm to finish decoding.',
  },
  stage3: {
    label: 'Stage 3: Soldier’s Kit',
    tier1: 'Tap the 4 real winter items on the list. Then tap the bare-legged summer tunic to bust the myth.',
    tier2: 'Northern hills were cold and wet! Tablet 346 lists wool socks, sandals, and underpants.',
    tier3: 'Soldiers wore warm layers and ate wheat and pepper. Click Confirm to finish packing the parcel.',
  },
  stage4: {
    label: 'Stage 4: Empire Voices',
    tier1: 'Look closely for place words and names like Hama, Mauretania, Palmyra, and Prefect Cerialis.',
    tier2: 'Batavians came from the Rhine. Hamians came from Syria, Moors from North Africa, and Regina from southern Britain.',
    tier3: 'Troops and families from three continents guarded the Wall. Click Confirm to match the last profiles.',
  },
  stage5: {
    label: 'Stage 5: Dispatch',
    tier1: 'Match each question to a tablet or tombstone clue from Stages 1 to 4.',
    tier2: 'Wet mud stopped rot, Tablet 291 shows Claudia’s hand, Tablet 346 lists socks, and stones show three continents.',
    tier3: 'Ready to file your Frontier Case Report! Click Confirm to verify the final dispatch.',
  },
};

const FORT_ZONES = [
  {
    id: 'principia',
    label: 'Principia Headquarters',
    icon: '🏛️',
    speaker: 'Prefect Flavius Cerialis • Fort Commander',
    quote:
      'At the heart of Vindolanda stands the Principia! Clerks write reports here and guard the soldiers’ pay.',
    detailTitle: 'Principia (Fort Headquarters)',
    detailText:
      'Built where the main fort streets met, the Principia held offices, a parade hall, and a strongroom for pay.',
  },
  {
    id: 'granary',
    label: 'Granary on Stone Pillars',
    icon: '🌾',
    speaker: 'Optio Marcus • Fort Quartermaster',
    quote:
      'Short stone pillars hold the wheat floor off the ground. That keeps grain dry and safe from mice!',
    detailTitle: 'Horreum (Raised Stone Granary)',
    detailText:
      'Thick walls and stone pillars kept cool air moving underneath so grain stayed dry in rainy winters.',
  },
  {
    id: 'bathhouse',
    label: 'Bathhouse Outside the Walls',
    icon: '♨️',
    speaker: 'Sulpicia Lepidina • Commander’s Wife',
    quote:
      'After cold patrols, people visit the warm bathhouse outside the fort. Wooden clogs keep feet off hot tiles!',
    detailTitle: 'Thermae (Heated Frontier Bathhouse)',
    detailText:
      'Built outside the walls to stop fires spreading, the bathhouse had steam rooms, cold pools, and friendly chat.',
  },
  {
    id: 'ditch',
    label: 'Waterlogged Fort Ditch',
    icon: '📜',
    speaker: 'Dr Hannah Ross • Frontier Guide',
    quote:
      'Wet clay ditch mud sealed thin birch-wood ink letters around AD 100. With no air, the wood did not rot!',
    detailTitle: 'Waterlogged Ditch (Tablet Time Capsule)',
    detailText:
      'Thin shavings of birch, alder, and oak written in ink survived in wet, airless soil for 1,900 years.',
  },
];

const TABLET_PASSAGES = [
  {
    id: 'p1',
    sectionLabel: 'Left Column • Scribal Invitation',
    latin: '“Cl. Severa Lepidinae suae salutem. III Idus Septembres, soror, ad diem sollemnem natalem meum rogo libenter facias ut venias...”',
    correctId: 'bday',
    options: [
      {
        id: 'bday',
        label: 'Claudia Severa invites Sulpicia Lepidina to her birthday on 11 September.',
        correct: true,
      },
      {
        id: 'tax',
        label: 'A fort commander asks another fort to send extra wooden shields and spears.',
        correct: false,
      },
    ],
    note: 'Claudia Severa lived at nearby fort Briga and dictated the main note to a scribe.',
  },
  {
    id: 'p2',
    sectionLabel: 'Middle Lines • Warm Frontier Friendship',
    latin: '“...ad nos iucundiorem mihi diem interventu tuo facturus si aderis. Cerialem tuum saluta...”',
    correctId: 'friend',
    options: [
      {
        id: 'war',
        label: 'Send fifty catapults because northern warriors are around the granary.',
        correct: false,
      },
      {
        id: 'friend',
        label: '“You will make my day joyful. Send my greetings to your Cerialis!”',
        correct: true,
      },
    ],
    note: 'This proves officers’ wives and children lived friendly lives beside the northern forts!',
  },
  {
    id: 'p3',
    sectionLabel: 'Bottom Right Corner • Claudia’s Own Hand!',
    latin: '“Sperabo te, soror. Vale, soror, anima mea, ita valeam karissima et have.”',
    correctId: 'handwriting',
    options: [
      {
        id: 'handwriting',
        label: '“I expect you, sister. Farewell, dearest soul!”—in Claudia’s own handwriting!',
        correct: true,
      },
      {
        id: 'stamp',
        label: '“Checked and stamped by the Imperial Brickworks office in Londinium.”',
        correct: false,
      },
    ],
    note: 'Claudia picked up the pen herself. It is the oldest Latin handwriting by a woman in the world!',
  },
];

const KIT_ITEMS = [
  {
    id: 'socks',
    name: 'Warm Woollen Socks (Udones)',
    icon: '🧵',
    authentic: true,
    detail:
      'Real Vindolanda clue (Tab. Vindol. 346)! A parcel sent warm wool socks to beat chilly northern winds.',
  },
  {
    id: 'sandals',
    name: 'Two Pairs of Sandals (Soleae)',
    icon: '🥾',
    authentic: true,
    detail:
      'Listed on the same ink tablet! Hundreds of leather shoes, even tiny baby boots, survived in the wet ditch.',
  },
  {
    id: 'underpants',
    name: 'Two Pairs of Underpants (Subligaria)',
    icon: '📜',
    authentic: true,
    detail:
      'Listed beside socks and sandals on Tab. Vindol. 346. Warm wool and linen layers helped on windy hills!',
  },
  {
    id: 'pepper',
    name: 'Fort Wheat and Imported Black Pepper',
    icon: '🌾',
    authentic: true,
    detail:
      'Tablets list wheat stores, Celtic beer, fish sauce, and even black pepper shipped all the way from India!',
  },
  {
    id: 'myth_tunic',
    name: 'Thin Summer Tunic with Bare Legs in Snow',
    icon: '❄️',
    authentic: false,
    detail:
      'Historical Myth Corrected — northern frontier troops wore wool cloaks, socks, and trousers in cold northern winters.',
  },
];

const FRONTIER_PROFILES = [
  {
    id: 'batavian',
    person: 'Ninth Cohort of Batavians (Vindolanda Garrison)',
    clue: 'Auxiliary troops who guarded Vindolanda and wrote many ink tablets under Prefect Cerialis.',
    originId: 'europe',
    originLabel: 'Lower Rhine • Northern Europe (Modern Netherlands)',
    explain:
      'Matched! Batavian auxiliaries from the Lower Rhine guarded Vindolanda around AD 100.',
  },
  {
    id: 'hamian',
    person: 'First Cohort of Hamian Archers',
    clue: 'Skilled bow archers who patrolled the windy crags along Hadrian’s Wall.',
    originId: 'syria',
    originLabel: 'Hama • Roman Syria (Middle East)',
    explain:
      'Matched! These Middle Eastern archers came from Hama in Syria to guard Britain’s northern wall.',
  },
  {
    id: 'moors',
    person: 'Aurelian Moors and Young Victor',
    clue: 'Unit stationed at Burgh-by-Sands on the Wall, plus freedman Victor honoured on an Arbeia stone.',
    originId: 'africa',
    originLabel: 'Mauretania • North Africa',
    explain:
      'Matched! North African soldiers and residents lived from Cumbria across to the River Tyne.',
  },
  {
    id: 'regina',
    person: 'Regina and Her Husband Barates (Vicus Town)',
    clue: 'Honoured on a carved tombstone at Arbeia Fort in both Latin and Palmyrene script.',
    originId: 'brit_syria',
    originLabel: 'Southern British Catuvellauni Tribe and Palmyra (Syria)',
    explain:
      'Matched! British-born Regina married Barates from Palmyra in Syria and lived outside Arbeia Fort.',
  },
];

const ORIGIN_CHOICES = [
  { id: 'europe', label: '🛡️ Lower Rhine (Northern Europe)' },
  { id: 'syria', label: '🏹 Hama in Syria (Middle East)' },
  { id: 'africa', label: '🌍 Mauretania (North Africa)' },
  { id: 'brit_syria', label: '🤝 British Catuvellauni + Palmyra (Syria)' },
];

const DISPATCH_QUESTIONS = [
  {
    id: 'dq1',
    question: '1. Why did thin wooden ink letters from c. AD 100 survive at Vindolanda?',
    options: [
      {
        id: 'a',
        label: 'Wet, oxygen-free mud beneath forts stopped rot-germs living.',
        correct: true,
      },
      {
        id: 'b',
        label: 'Roman scribes copied every letter onto fired clay roof tiles.',
        correct: false,
      },
    ],
    feedback:
      'Right! Wet, airless soil kept thin wooden tablets safe for nearly 1,900 years.',
  },
  {
    id: 'dq2',
    question: '2. Why is Claudia Severa’s birthday tablet (Tab. Vindol. 291) so special?',
    options: [
      {
        id: 'a',
        label: 'It lists building plans for all 80 milecastles on Hadrian’s Wall.',
        correct: false,
      },
      {
        id: 'b',
        label: 'It holds the oldest Latin handwriting by a woman and shows family life.',
        correct: true,
      },
    ],
    feedback:
      'Spot-on! Claudia’s warm handwritten note to Sulpicia Lepidina brings women’s voices to life.',
  },
  {
    id: 'dq3',
    question: '3. How does Tablet 346 bust myths about Roman soldiers in Britain?',
    options: [
      {
        id: 'a',
        label: 'A parcel of wool socks, sandals, and underpants shows warm winter kit.',
        correct: true,
      },
      {
        id: 'b',
        label: 'It proves auxiliary troops bought thin linen sandals meant for Egypt.',
        correct: false,
      },
    ],
    feedback:
      'Exactly! Frontier troops wore warm wool socks, cloaks, and leather boots in cold rain.',
  },
  {
    id: 'dq4',
    question: '4. What do Vindolanda tablets and Arbeia tombstones show about Hadrian’s Wall?',
    options: [
      {
        id: 'a',
        label: 'Only citizens born in northern Italy were allowed to guard the Wall.',
        correct: false,
      },
      {
        id: 'b',
        label: 'People from Europe, Syria, North Africa, and Britain lived side by side.',
        correct: true,
      },
    ],
    feedback:
      'Verified! Hadrian’s Wall was a busy border shared by people from three continents.',
  },
];

function createSoundAndSpeechController() {
  let audioCtx = null;
  let muted = false;

  function ensureAudio() {
    if (muted || typeof window === 'undefined') return null;
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function tone(freqStart, freqEnd, dur = 0.08, type = 'triangle', gainVal = 0.08, delay = 0) {
    const ctx = ensureAudio();
    if (!ctx) return;
    try {
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), now + dur);
      }
      gain.gain.setValueAtTime(gainVal, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.01);
    } catch (_) {}
  }

  function speak(_text, forceUnmute = false) {
    if (forceUnmute && muted) muted = false;
  }

  function stopSpeech() {
    // Browser Web Speech TTS is disabled platform-wide; Studio MP3 audio is handled by cinemaVoice.
  }

  return {
    get muted() {
      return muted;
    },
    toggleMute(currentText = '') {
      muted = !muted;
      if (muted) stopSpeech();
      else {
        tone(480, 640, 0.07, 'sine', 0.07);
        if (currentText) speak(currentText);
      }
      return muted;
    },
    click() {
      tone(460, 610, 0.045, 'sine', 0.06);
    },
    quill() {
      tone(700, 920, 0.05, 'triangle', 0.06);
    },
    success() {
      tone(523.25, 659.25, 0.09, 'triangle', 0.1, 0);
      tone(659.25, 880, 0.14, 'triangle', 0.11, 0.08);
    },
    warn() {
      tone(210, 145, 0.16, 'sawtooth', 0.08);
    },
    speak,
    stopSpeech,
    destroy() {
      stopSpeech();
      if (audioCtx) {
        try {
          audioCtx.close();
        } catch (_) {}
        audioCtx = null;
      }
    },
  };
}

function normalizeMountOpts(opts = {}, legacyCtx = {}) {
  const merged = {
    ...(opts && typeof opts === 'object' ? opts : {}),
    ...(legacyCtx && typeof legacyCtx === 'object' ? legacyCtx : {}),
  };
  const embeddedInArcade = Boolean(merged.embeddedInArcade);
  return {
    embeddedInArcade,
    preferFullscreen: !embeddedInArcade && Boolean(merged.preferFullscreen ?? merged.autoFullscreen ?? false),
    onClose: merged.onClose || merged.onCloseModal || null,
    onToggleWindowMode: merged.onToggleWindowMode || merged.onFullscreenChange || null,
  };
}

export function mountKs2VindolandaLab(container, opts = {}, legacyCtx = {}) {
  if (!container) return () => {};

  const mountCfg = normalizeMountOpts(opts, legacyCtx);
  const sound = createSoundAndSpeechController();
  const cinemaVoice = createEscapeCinemaVoicePlayer();
  const persistence = createSessionPersistence(SESSION_KEY);

  let shellEl = null;
  let unmounted = false;
  let resetArmTimer = null;
  let hintTickTimer = null;

  const scrollLock = createScrollLockManager(() => shellEl);

  const hints = createThreeTierHintController({
    stages: Object.fromEntries(Object.entries(VINDOLANDA_HINTS).map(([k, v]) => [k, { label: v.label }])),
    waitGateSeconds: 30,
  });

  const cooldown = createDiagnosticCooldown({
    cooldownSeconds: 5,
    onTick: () => updateCooldownSlot(),
    onReady: () => updateCooldownSlot(),
  });

  const state = {
    step: 'cover',
    cinemaIdx: 0,
    isFullscreen: mountCfg.preferFullscreen,
    resetArmed: false,
    score: 0,
    speakerIcon: '🪶',
    speakerName: 'Dr Hannah Ross • Frontier Guide',
    speechText:
      'Welcome to Vindolanda Fort (c. AD 100)! Wet mud saved real wooden ink postcards from across the Roman Empire.',

    // Stage 1: Fort zones
    fortZonesFound: new Set(),
    activeFortZone: 'principia',
    stage1Check: null,

    // Stage 2: Tab. Vindol. 291 decoder
    activePassageIdx: 0,
    decodedPassages: new Set(),
    wrongPassageChoice: '',

    // Stage 3: Soldier's Frontier Kit Bag
    packedKit: new Set(),
    mythSpotted: false,
    selectedKitId: 'socks',

    // Stage 4: Empire Voices Matcher
    matchedProfiles: new Set(),
    profileFeedback: '',
    profileFeedbackWrong: false,

    // Stage 5: 4-Question Dispatch + Self-Debrief
    dispatchAnswers: {},
    dispatchCredited: new Set(),
    dispatchHadWrong: new Set(),
    debriefResponse: '',
    debriefChoice: '',
    debriefSubmitted: false,
    debriefSelfChecks: [false, false],
  };

  function hydrate() {
    const saved = persistence.load();
    if (!saved || typeof saved !== 'object') return;
    if (STEPS.some((s) => s.id === saved.step)) state.step = saved.step;
    if (typeof saved.cinemaIdx === 'number') state.cinemaIdx = saved.cinemaIdx;
    if (typeof saved.score === 'number') state.score = saved.score;
    if (Array.isArray(saved.fortZonesFound)) state.fortZonesFound = new Set(saved.fortZonesFound);
    if (typeof saved.activeFortZone === 'string') state.activeFortZone = saved.activeFortZone;
    if (saved.stage1Check) state.stage1Check = saved.stage1Check;
    if (typeof saved.activePassageIdx === 'number') state.activePassageIdx = saved.activePassageIdx;
    if (Array.isArray(saved.decodedPassages)) state.decodedPassages = new Set(saved.decodedPassages);
    if (Array.isArray(saved.packedKit)) state.packedKit = new Set(saved.packedKit);
    state.mythSpotted = Boolean(saved.mythSpotted);
    if (typeof saved.selectedKitId === 'string') state.selectedKitId = saved.selectedKitId;
    if (Array.isArray(saved.matchedProfiles)) state.matchedProfiles = new Set(saved.matchedProfiles);
    if (saved.dispatchAnswers && typeof saved.dispatchAnswers === 'object') {
      state.dispatchAnswers = saved.dispatchAnswers;
    }
    if (Array.isArray(saved.dispatchCredited)) state.dispatchCredited = new Set(saved.dispatchCredited);
    if (Array.isArray(saved.dispatchHadWrong)) state.dispatchHadWrong = new Set(saved.dispatchHadWrong);
    if (typeof saved.debriefResponse === 'string') state.debriefResponse = saved.debriefResponse;
    if (typeof saved.debriefChoice === 'string') state.debriefChoice = saved.debriefChoice;
    state.debriefSubmitted = Boolean(saved.debriefSubmitted);
    if (Array.isArray(saved.debriefSelfChecks)) state.debriefSelfChecks = saved.debriefSelfChecks.slice(0, 2);
    if (saved.hintSnapshots && typeof saved.hintSnapshots === 'object') {
      Object.entries(saved.hintSnapshots).forEach(([id, snap]) => hints.restoreStage(id, snap));
    }
  }

  function save() {
    const hintSnapshots = {};
    Object.keys(VINDOLANDA_HINTS).forEach((id) => {
      hintSnapshots[id] = hints.getStageState(id);
    });
    persistence.save({
      step: state.step,
      cinemaIdx: state.cinemaIdx,
      score: state.score,
      fortZonesFound: [...state.fortZonesFound],
      activeFortZone: state.activeFortZone,
      stage1Check: state.stage1Check,
      activePassageIdx: state.activePassageIdx,
      decodedPassages: [...state.decodedPassages],
      packedKit: [...state.packedKit],
      mythSpotted: state.mythSpotted,
      selectedKitId: state.selectedKitId,
      matchedProfiles: [...state.matchedProfiles],
      dispatchAnswers: state.dispatchAnswers,
      dispatchCredited: [...state.dispatchCredited],
      dispatchHadWrong: [...state.dispatchHadWrong],
      debriefResponse: state.debriefResponse,
      debriefChoice: state.debriefChoice,
      debriefSubmitted: state.debriefSubmitted,
      debriefSelfChecks: state.debriefSelfChecks,
      hintSnapshots,
    });
  }

  hydrate();

  const fsSync = bindNativeFullscreenSync({
    getShellEl: () => shellEl,
    onExternalExit: () => {
      if (state.isFullscreen) {
        state.isFullscreen = false;
        mountCfg.onToggleWindowMode?.(false);
        render(false);
      }
    },
  });

  function addScore(pts) {
    state.score += pts;
    saveArcadePersonalBest(UNIT_ID, LAB_ID, 'all', state.score);
  }

  function say(icon, speaker, quote, autoRead = false) {
    state.speakerIcon = icon;
    state.speakerName = speaker;
    state.speechText = quote;
    if (autoRead) {
      cinemaVoice.stop();
      sound.speak(quote);
    }
  }

  function isStageComplete(stepId) {
    if (stepId === 'stage1') return state.fortZonesFound.size >= 4 && state.stage1Check === 'correct';
    if (stepId === 'stage2') return state.decodedPassages.size >= TABLET_PASSAGES.length;
    if (stepId === 'stage3') return state.packedKit.size >= 4 && state.mythSpotted;
    if (stepId === 'stage4') return state.matchedProfiles.size >= FRONTIER_PROFILES.length;
    if (stepId === 'stage5') {
      return DISPATCH_QUESTIONS.every((q) => {
        const picked = state.dispatchAnswers[q.id];
        const opt = q.options.find((o) => o.id === picked);
        return Boolean(opt?.correct);
      });
    }
    return false;
  }

  function getLocksCount() {
    return ['stage1', 'stage2', 'stage3', 'stage4'].filter((id) => isStageComplete(id)).length;
  }

  function isLabFullyComplete() {
    return getLocksCount() === 4 && isStageComplete('stage5');
  }

  function renderTaskCalloutHTML(stepId, instructionText, nextStepId, nextLabel) {
    if (isStageComplete(stepId)) {
      return `
        <div class="ks2lab-unlock-ready">
          <span>✅ <strong>Stage Complete!</strong> You unlocked the next frontier investigation.</span>
          ${
            nextStepId
              ? `<button type="button" class="ks2lab-unlock-btn" data-step-go="${nextStepId}">${nextLabel} →</button>`
              : ''
          }
        </div>
      `;
    }
    return `<div class="ks2lab-task-callout">🎯 <strong>Your Task:</strong> ${instructionText}</div>`;
  }

  function renderHintSlotHTML(stageId) {
    const cfg = VINDOLANDA_HINTS[stageId];
    if (!cfg || isStageComplete(stageId)) return '';
    return renderThreeTierHintPanelHTML({
      stageId,
      npcName: 'Dr Hannah Ross',
      npcRole: 'Frontier Guide',
      stageState: hints.getStageState(stageId),
      tiers: cfg,
      guidedActionLabel: 'Guide Me Through This Stage',
    });
  }

  function updateHintSlot() {
    if (unmounted || !shellEl) return;
    const slot = shellEl.querySelector('#ks2-vin-hint-slot');
    if (slot) slot.innerHTML = renderHintSlotHTML(state.step);
  }

  function updateCooldownSlot() {
    if (unmounted || !shellEl) return;
    const slot = shellEl.querySelector('#ks2-vin-cooldown-slot');
    if (!slot) return;
    slot.innerHTML = renderDiagnosticCooldownHTML({
      remainingSec: cooldown.getRemainingSeconds(),
      feedbackMessage: cooldown.getFeedback(),
      heading: 'Pause & Check the Clue',
    });
  }

  function applyGuidedUnlock(stageId) {
    if (stageId === 'stage1') {
      FORT_ZONES.forEach((z) => state.fortZonesFound.add(z.id));
      state.stage1Check = 'correct';
      say('🏛️', 'Dr Hannah Ross • Frontier Guide', 'We checked all four fort zones together. Raised pillars kept wheat dry!');
    } else if (stageId === 'stage2') {
      TABLET_PASSAGES.forEach((p) => state.decodedPassages.add(p.id));
      state.wrongPassageChoice = '';
      say('💌', 'Dr Hannah Ross • Frontier Guide', 'Claudia Severa’s birthday tablet is decoded in full!');
    } else if (stageId === 'stage3') {
      KIT_ITEMS.forEach((k) => {
        if (k.authentic) state.packedKit.add(k.id);
      });
      state.mythSpotted = true;
      say('🧵', 'Dr Hannah Ross • Frontier Guide', 'Warm winter kit packed, and the unsuitable bare-legged summer myth has been corrected.');
    } else if (stageId === 'stage4') {
      FRONTIER_PROFILES.forEach((p) => state.matchedProfiles.add(p.id));
      state.profileFeedback = '✓ Matched together: Europe, Syria, North Africa, and Britain met along the Wall.';
      state.profileFeedbackWrong = false;
      say('🌍', 'Dr Hannah Ross • Frontier Guide', 'Every soldier and family profile is now matched!');
    } else if (stageId === 'stage5') {
      DISPATCH_QUESTIONS.forEach((q) => {
        const right = q.options.find((o) => o.correct);
        if (right) state.dispatchAnswers[q.id] = right.id;
        state.dispatchCredited.add(q.id);
      });
      say('🏅', 'Dr Hannah Ross • Frontier Guide', 'Dispatch verified! Scroll down to file your Historian’s Case Report.');
    }
    hints.markSolved(stageId);
    cooldown.reset();
    sound.success();
    save();
    render(false);
  }

  function buildDebriefConfig() {
    const telemetry = hints.getTelemetrySummary();
    return {
      title: 'Vindolanda Frontier Case Report',
      stageMode: 'ks3',
      telemetry,
      evidenceLocker: [
        {
          stageLabel: 'Stage 1: Frontier Fort',
          substantive: 'Vindolanda Fort (c. AD 100) kept grain dry on stone pillars and sealed tablets in wet mud.',
          disciplinary: 'Buildings show how people stayed fed, dry, and safe.',
        },
        {
          stageLabel: 'Stage 2: Birthday Tablet',
          substantive: 'Claudia Severa invited Sulpicia Lepidina to a birthday in her own Latin hand.',
          disciplinary: 'Personal letters reveal everyday lives beyond kings and battles.',
        },
        {
          stageLabel: 'Stage 3: Soldier’s Kit',
          substantive: 'Tablet 346 listed wool socks, two pairs of sandals, and two pairs of underpants.',
          disciplinary: 'Primary evidence tests and busts modern film myths.',
        },
        {
          stageLabel: 'Stage 4: Empire Voices',
          substantive: 'Batavians, Syrian archers, Aurelian Moors, and British-Syrian families lived on the frontier.',
          disciplinary: 'Checking names and stone carvings shows who really lived there.',
        },
      ],
      beyondTheRoom:
        'In AD 122, Emperor Hadrian built Hadrian’s Wall across 73 miles (80 Roman miles) from Wallsend to Bowness-on-Solway. It split Roman Britain from Caledonia, with 16 forts like Housesteads and busy vici towns outside the gates.',
      coldTransfer: {
        type: 'rank_justify',
        prompt: 'Which clue best shows ordinary families lived warm lives on the Roman frontier?',
        options: [
          'A stone rule telling soldiers to guard the north gate.',
          'Claudia Severa’s handwritten birthday invite to her friend.',
          'A sharp iron spearhead found beside the fort wall.',
        ],
        sentenceStarters: ['Claudia Severa’s letter shows family life because', 'Unlike a weapon, the birthday note'],
        modelAnswer:
          'Claudia Severa’s birthday invite best shows family life because it records warm friendship between two women. She even added affectionate words in her own handwriting.',
        selfCheckPrompts: [
          'Did I pick the clue written by a real family member?',
          'Did I explain what that clue reveals about everyday life?',
        ],
      },
      revisionCard: {
        facts: [
          'Vindolanda Fort (c. AD 100): wet, oxygen-free mud saved wooden ink tablets.',
          'Claudia Severa’s birthday note (Tab. Vindol. 291) holds the oldest Latin handwriting by a woman.',
          'Tab. Vindol. 346 lists wool socks, two pairs of sandals, and two pairs of underpants.',
          'Hadrian’s Wall (AD 122) ran 73 miles (80 Roman miles) from Wallsend to Bowness-on-Solway.',
          'Batavians, Syrian archers, Aurelian Moors, Regina, Barates, and Victor lived on the frontier.',
        ],
        disciplinaryRule: 'Read personal letters and stones to hear everyday voices.',
      },
      verificationPhrase: isLabFullyComplete() ? VERIFICATION_PHRASE : '',
      verificationSlotLabel: 'ROMANS IN BRITAIN • VERDICT PHRASE',
      unitBridge: {
        unitId: UNIT_ID,
        unitLabel: 'Romans in Britain',
        quizLabel: 'Play Quick Unit Quiz',
      },
      savedResponse: state.debriefResponse,
      selectedChoice: state.debriefChoice,
      submitted: state.debriefSubmitted,
      selfChecks: state.debriefSelfChecks,
    };
  }

  function goToStep(nextStep) {
    if (!STEPS.some((s) => s.id === nextStep)) return;
    cinemaVoice.stop();
    sound.stopSpeech();
    cooldown.reset();
    state.step = nextStep;
    state.resetArmed = false;

    if (VINDOLANDA_HINTS[nextStep]) {
      hints.enterStage(nextStep, VINDOLANDA_HINTS[nextStep].label);
      if (isStageComplete(nextStep)) hints.markSolved(nextStep);
    }

    if (nextStep === 'prologue' || nextStep === 'epilogue') {
      const idx = state.cinemaIdx || 0;
      save();
      render(true);
      cinemaVoice.play(`${nextStep === 'epilogue' ? 'vindolanda_end' : 'vindolanda_pro'}_${idx + 1}`);
      return;
    }

    if (nextStep === 'cover') {
      say(
        '🪶',
        'Dr Hannah Ross • Frontier Guide',
        'Open the Vindolanda postbag from around AD 100! Press the button below to begin.',
      );
    } else if (nextStep === 'stage1') {
      say(
        '🏛️',
        'Prefect Flavius Cerialis • Vindolanda Commander',
        isCoarseTouchUI()
          ? 'Tap all 4 places on Vindolanda Fort to see how soldiers lived!'
          : 'Click all 4 places on our fort map to explore Vindolanda!',
      );
    } else if (nextStep === 'stage2') {
      say(
        '💌',
        'Claudia Severa • Tablet 291 (c. AD 100)',
        'Help Sulpicia Lepidina read all 3 ink sections on this wooden letter!',
      );
    } else if (nextStep === 'stage3') {
      say(
        '🧦',
        'Optio Marcus • Fort Quartermaster',
        'Check all 5 items! Pack the 4 real winter supplies and spot the 1 unsuitable item.',
      );
    } else if (nextStep === 'stage4') {
      say(
        '🌍',
        'Barates of Palmyra • Trader at Arbeia',
        'Match all 4 regiments and families to their true homelands across the Empire.',
      );
    } else if (nextStep === 'stage5') {
      say(
        '🏅',
        'Dr Hannah Ross • Frontier Guide',
        'Answer all 4 quick checks below to unlock your Case Report and certificate!',
      );
    }

    preloadStageAssets(nextStep);
    save();
    render(true);
  }

  function resetLab() {
    cinemaVoice.stop();
    sound.stopSpeech();
    cooldown.reset();
    hints.reset();
    persistence.clear();
    state.step = 'cover';
    state.cinemaIdx = 0;
    state.resetArmed = false;
    state.score = 0;
    state.fortZonesFound.clear();
    state.activeFortZone = 'principia';
    state.stage1Check = null;
    state.activePassageIdx = 0;
    state.decodedPassages.clear();
    state.wrongPassageChoice = '';
    state.packedKit.clear();
    state.mythSpotted = false;
    state.selectedKitId = 'socks';
    state.matchedProfiles.clear();
    state.profileFeedback = '';
    state.profileFeedbackWrong = false;
    state.dispatchAnswers = {};
    state.dispatchCredited.clear();
    state.dispatchHadWrong.clear();
    state.debriefResponse = '';
    state.debriefChoice = '';
    state.debriefSubmitted = false;
    state.debriefSelfChecks = [false, false];
    say(
      '🪶',
      'Dr Hannah Ross • Frontier Guide',
      'Ink tablets reset! Ready for a fresh Vindolanda frontier dig.',
    );
    render(true);
  }

  function openCertificateWindow() {
    if (typeof window === 'undefined') return;
    const win = window.open('', '_blank', 'width=860,height=640');
    if (!win) return;
    const dateStr = new Date().toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    win.document.write(`<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Ancient Writing Detective Certificate</title>
<style>
  body { font-family: Georgia, serif; background: #f8fafc; margin: 0; padding: 28px; text-align: center; color: #0f172a; }
  .cert { max-width: 720px; margin: 0 auto; padding: 36px 40px; background: #fffbeb; border: 6px double #dc2626; border-radius: 16px; }
  .kicker { font-family: system-ui, sans-serif; font-size: 12px; font-weight: 800; letter-spacing: 1.4px; color: #991b1b; text-transform: uppercase; }
  h1 { font-size: 28px; margin: 10px 0 6px; color: #1c1917; }
  .sub { font-size: 15px; color: #334155; margin-bottom: 18px; }
  .line { display: inline-block; width: 260px; border-bottom: 2px solid #334155; margin: 14px 0 4px; height: 24px; }
  .pills { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin: 18px 0 22px; font-family: system-ui, sans-serif; font-size: 12px; font-weight: 700; }
  .pill { padding: 5px 12px; border-radius: 999px; background: #dcfce7; border: 1px solid #16a34a; color: #14532d; }
  @media print { .no-print { display: none; } body { background: #fff; padding: 0; } }
</style></head><body>
  <div class="cert">
    <div class="kicker">HistoryStep • Key Stage 2 Roman Britain (c. AD 100–122)</div>
    <div style="font-size:44px;margin:8px 0;">🪶</div>
    <h1>Ancient Writing Detective Certificate</h1>
    <p class="sub">Awarded for decoding primary ink tablets and frontier archaeology in <em>Ink on the Frontier: The Vindolanda Roman Postbag Lab</em></p>
    <div><span class="line"></span><div style="font-size:12px;color:#475569;">Detective’s Name</div></div>
    <div class="pills">
      <span class="pill">✓ Vindolanda Garrison Plan</span>
      <span class="pill">✓ Tab. Vindol. 291 Decoded</span>
      <span class="pill">✓ Frontier Winter Kit Verified</span>
      <span class="pill">✓ Empire-Wide Frontier Voices</span>
      <span class="pill">✓ Score: ${state.score} pts</span>
    </div>
    <div style="font-size:13px;color:#475569;">Verified on ${dateStr} • The History Department</div>
    <div class="no-print" style="margin-top:20px;">
      <button onclick="window.print()" style="padding:10px 22px;font-weight:800;border-radius:8px;border:none;background:#dc2626;color:#fff;cursor:pointer;">🖨️ Print / Save Certificate</button>
    </div>
  </div>
</body></html>`);
    win.document.close();
  }

  function renderFortMapSVG() {
    const active = state.activeFortZone || 'principia';
    const plates = {
      principia: {
        src: ASSETS.fortRuins,
        alt: 'Low stone wall foundations of Vindolanda Roman Fort headquarters set against green Northumberland hills',
        cartouche: '1. VINDOLANDA PRINCIPIA • NORTHUMBERLAND',
        caption: 'Stone wall foundations where clerks kept fort orders, reports, and soldiers’ pay.',
      },
      granary: {
        src: ASSETS.pilae,
        alt: 'Rows of raised Roman stone pilae pillars supporting a suspended floor at Chedworth Roman Villa',
        cartouche: '2. RAISED STONE PILAE • DRY GRAIN FLOOR',
        caption: 'Short stone pillars (pilae) lifted floors so air flowed underneath — keeping grain dry and mouse-free.',
      },
      bathhouse: {
        src: ASSETS.baths,
        alt: 'Steaming mineral pool surrounded by colonnaded arches at the Roman Baths, Aquae Sulis (Bath)',
        cartouche: '3. ROMAN BATHHOUSE (THERMAE) • AQUAE SULIS',
        caption: 'Built outside fort walls to reduce fire risk, baths offered warm pools, steam rooms, and friendship.',
      },
      ditch: {
        src: ASSETS.tablet291,
        alt: 'Original thin wooden Vindolanda ink leaf tablet Tab. Vindol. 291 preserved in wet ditch clay',
        cartouche: '4. WATERLOGGED DITCH • PRESERVED WOOD',
        caption: 'Airless wet ditch clay sealed thin birch-wood ink letters around AD 100 for 1,900 years.',
      },
    };
    const cur = plates[active] || plates.principia;
    const tabs = [
      { id: 'principia', short: '1. Principia' },
      { id: 'granary', short: '2. Pilae Pillars' },
      { id: 'bathhouse', short: '3. Bathhouse' },
      { id: 'ditch', short: '4. Wet Ditch' },
    ];
    return `
      <div>
        <div class="ks2lab-photo-stage" role="img" aria-label="${cur.alt}">
          <img src="${cur.src}" alt="${cur.alt}" class="ks2lab-photo-stage-img archival-image" />
          <div class="ks2lab-photo-cartouche">${cur.cartouche}</div>
          <div class="ks2lab-photo-caption-bar">
            <span>${cur.caption}</span>
          </div>
        </div>
        <div class="ks2lab-station-strip" role="group" aria-label="Switch Roman fort evidence photo">
          ${tabs
            .map((t) => {
              const found = state.fortZonesFound.has(t.id);
              const isAct = active === t.id;
              return `<button type="button" class="ks2lab-station-tab ${isAct ? 'is-active' : ''} ${found ? 'is-found' : ''}" data-fort-zone="${t.id}">${found ? '✓ ' : ''}${t.short}</button>`;
            })
            .join('')}
        </div>
      </div>
    `;
  }

  function renderBirchTabletSVG() {
    const pIdx = state.activePassageIdx;
    const regions = [
      { idx: 0, id: 'p1', left: '3%', top: '25%', width: '43%', height: '35%', label: '1. Scribe’s Opening' },
      { idx: 1, id: 'p2', left: '3%', top: '61%', width: '43%', height: '35%', label: '2. Middle Lines' },
      { idx: 2, id: 'p3', left: '51%', top: '47%', width: '45%', height: '47%', label: '3. Claudia’s Own Hand' },
    ];
    return `
      <div class="ks2lab-photo-stage is-tablet" role="group" aria-label="Real British Museum photograph of Vindolanda wooden birthday invitation Tab. Vindol. 291 with three clickable Latin ink passages">
        <img src="${ASSETS.tablet291}" alt="Genuine British Museum photograph of Vindolanda wooden ink leaf tablet Tab. Vindol. 291 written in cursive Latin around AD 100" class="ks2lab-photo-stage-img archival-image" />
        <div class="ks2lab-photo-cartouche">BRITISH MUSEUM • TAB. VINDOL. 291 (c. AD 100)</div>
        ${regions
          .map((r) => {
            const decoded = state.decodedPassages.has(r.id);
            const active = pIdx === r.idx;
            return `<button type="button"
                            class="ks2lab-tablet-hotspot ${active ? 'is-active' : ''} ${decoded ? 'is-decoded' : ''}"
                            data-pick-passage="${r.idx}"
                            style="left:${r.left};top:${r.top};width:${r.width};height:${r.height};"
                            aria-label="${r.label}${decoded ? ' (decoded)' : ''}">
                      <span class="ks2lab-tablet-tag">${decoded ? '✓ ' : ''}${r.label}</span>
                    </button>`;
          })
          .join('')}
      </div>
    `;
  }

  function renderKitBagSVG() {
    const cards = [
      { id: 'socks', name: 'Woollen Socks (Udones)', sub: 'Tab. Vindol. 346 winter parcel' },
      { id: 'sandals', name: 'Leather Sandals (Soleae)', sub: 'Two pairs sent to the fort' },
      { id: 'underpants', name: 'Linen Layers (Subligaria)', sub: 'Warm under-layers in rain' },
      { id: 'pepper', name: 'Wheat &amp; Imported Pepper', sub: 'Trade across the Roman Empire' },
    ];
    return `
      <div class="ks2lab-kit-case" role="group" aria-label="Roman frontier curatorial evidence case displaying museum artefacts and Tab. Vindol. 346 accession tags">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;padding:0 2px;">
          <strong style="font-family:Georgia,serif;font-size:0.78rem;color:#f5e3b3;letter-spacing:0.04em;">ROMAN FRONTIER CURATORIAL CASE • TAB. VINDOL. 346</strong>
          <span style="font-size:0.7rem;font-weight:800;color:${state.mythSpotted ? '#86efac' : '#fde68a'};">${state.packedKit.size}/4 Packed${state.mythSpotted ? ' • ✓ Myth Checked' : ''}</span>
        </div>
        <div class="ks2lab-kit-banner-row">
          <div class="ks2lab-kit-plate">
            <img src="${ASSETS.pepperPot}" alt="Roman silver pepper pot shaped like an empress from the Hoxne Hoard" class="archival-image" />
            <span>Silver Pepper Pot</span>
          </div>
          <div class="ks2lab-kit-plate">
            <img src="${ASSETS.enamelledCup}" alt="Enamelled Roman bronze cup naming forts along Hadrian's Wall" class="archival-image" />
            <span>Wall Souvenir Cup</span>
          </div>
          <div class="ks2lab-kit-plate">
            <img src="${ASSETS.armour}" alt="Replica Roman iron strip armour (lorica segmentata) worn with warm tunics underneath" class="archival-image" />
            <span>Iron Plate Armour</span>
          </div>
        </div>
        <div class="ks2lab-specimen-grid">
          ${cards
            .map((c) => {
              const packed = state.packedKit.has(c.id);
              return `<button type="button" class="ks2lab-specimen-card ${packed ? 'is-packed' : ''}" data-kit-pick="${c.id}">
                        <strong>${packed ? '✓ ' : ''}${c.name}</strong>
                        <small>${c.sub}</small>
                      </button>`;
            })
            .join('')}
        </div>
      </div>
    `;
  }

  function renderEmpireFrontierSVG() {
    const { wallWest, wallEast, vindolanda, catuvellauni, batavia, syria, mauretania, rome } =
      VINDOLANDA_EMPIRE_GIS.points;

    return `
      <svg viewBox="0 0 640 400" class="ks2lab-svg-scene" role="img" aria-label="Natural Earth map of the Roman Empire connecting Hadrian's Wall in northern Britain with Batavia, Syria, Mauretania, and southern Britain">
        <defs>
          <linearGradient id="vin-sea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#11263b" />
            <stop offset="52%" stop-color="#173550" />
            <stop offset="100%" stop-color="#0d1e2f" />
          </linearGradient>
          <linearGradient id="vin-land" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#efe3ca" />
            <stop offset="100%" stop-color="#d2bc93" />
          </linearGradient>
        </defs>
        <rect width="640" height="400" fill="url(#vin-sea)" />
        <path d="${VINDOLANDA_EMPIRE_GIS.graticule}" fill="none" stroke="rgba(214,196,158,0.11)" stroke-width="0.8" stroke-dasharray="3 4" pointer-events="none" />

        <!-- Bathymetric coastal shelf + Natural Earth 1:50m Roman Empire landmass -->
        <path d="${VINDOLANDA_EMPIRE_GIS.land}" fill="none" stroke="#9ed0e8" stroke-width="5" stroke-opacity="0.13" stroke-linejoin="round" pointer-events="none" />
        <path d="${VINDOLANDA_EMPIRE_GIS.land}" fill="url(#vin-land)" stroke="#614122" stroke-width="0.9" stroke-opacity="0.8" stroke-linejoin="round" pointer-events="none" />
        <path d="${VINDOLANDA_EMPIRE_GIS.britain}" fill="#e2d5b5" stroke="#4d3117" stroke-width="1.2" stroke-linejoin="round" pointer-events="none" />

        <!-- Sea labels -->
        <g font-family="Georgia, serif" font-style="italic" fill="#bcd8ea" fill-opacity="0.58" pointer-events="none">
          <text x="64" y="182" text-anchor="middle" font-size="9.5" letter-spacing="1.2">ATLANTIC</text>
          <text x="342" y="302" text-anchor="middle" font-size="9.5" letter-spacing="1.6">MARE NOSTRUM</text>
        </g>

        <!-- Provincial journey arcs converging on Vindolanda -->
        <g fill="none" stroke-linecap="round" pointer-events="none">
          <path d="M ${batavia[0]},${batavia[1]} Q 214,98 ${vindolanda[0]},${vindolanda[1]}" stroke="#38bdf8" stroke-width="2.2" stroke-dasharray="5 3" />
          <path d="M ${syria[0]},${syria[1]} Q 396,196 ${vindolanda[0]},${vindolanda[1]}" stroke="#e89448" stroke-width="2.2" stroke-dasharray="6 4" />
          <path d="M ${mauretania[0]},${mauretania[1]} Q 108,210 ${vindolanda[0]},${vindolanda[1]}" stroke="#5bc48a" stroke-width="2.2" stroke-dasharray="6 4" />
          <path d="M ${catuvellauni[0]},${catuvellauni[1]} L ${vindolanda[0]},${vindolanda[1]}" stroke="#e8a1bd" stroke-width="1.8" stroke-dasharray="4 3" />
        </g>

        <!-- Hadrian's Wall frontier line -->
        <line x1="${wallWest[0]}" y1="${wallWest[1]}" x2="${wallEast[0]}" y2="${wallEast[1]}" stroke="#b91c1c" stroke-width="3.6" stroke-linecap="round" />
        <g transform="translate(${vindolanda[0] - 60}, ${vindolanda[1] - 32})" pointer-events="none">
          <rect width="120" height="19" rx="3" fill="#121822" fill-opacity="0.93" stroke="#e5bc5b" stroke-width="1.1" />
          <text x="60" y="12.5" text-anchor="middle" fill="#f5e3b3" font-family="Georgia, serif" font-size="8.6" font-weight="700">HADRIAN’S WALL</text>
        </g>

        <!-- Rome subtle reference dot -->
        <circle cx="${rome[0]}" cy="${rome[1]}" r="3.4" fill="#7c2824" stroke="#f5e3b3" stroke-width="1" />
        <text x="${rome[0] + 7}" y="${rome[1] + 3}" fill="#3a2815" font-family="Georgia, serif" font-size="8" font-style="italic" font-weight="700">Roma</text>

        <!-- Projected frontier origin pins & dark-slate serif callout pills -->
        <circle cx="${batavia[0]}" cy="${batavia[1]}" r="5.5" fill="#0284c7" stroke="#f5e3b3" stroke-width="1.5" />
        <g transform="translate(${batavia[0] + 10}, ${batavia[1] - 9})" pointer-events="none">
          <rect width="134" height="18" rx="3" fill="#121822" fill-opacity="0.92" stroke="#38bdf8" stroke-width="1" />
          <text x="67" y="12" text-anchor="middle" fill="#e0f2fe" font-family="Georgia, serif" font-size="8.2" font-weight="700">Batavia (Lower Rhine)</text>
        </g>

        <circle cx="${catuvellauni[0]}" cy="${catuvellauni[1]}" r="5.2" fill="#be185d" stroke="#f5e3b3" stroke-width="1.4" />
        <g transform="translate(${catuvellauni[0] - 134}, ${catuvellauni[1] + 8})" pointer-events="none">
          <rect width="144" height="18" rx="3" fill="#121822" fill-opacity="0.92" stroke="#e8a1bd" stroke-width="1" />
          <text x="72" y="12" text-anchor="middle" fill="#fce7f3" font-family="Georgia, serif" font-size="8.1" font-weight="700">Catuvellauni (S. Britain)</text>
        </g>

        <circle cx="${syria[0]}" cy="${syria[1]}" r="5.8" fill="#c2410c" stroke="#f5e3b3" stroke-width="1.5" />
        <g transform="translate(${syria[0] - 122}, ${syria[1] + 11})" pointer-events="none">
          <rect width="150" height="18" rx="3" fill="#121822" fill-opacity="0.92" stroke="#e89448" stroke-width="1" />
          <text x="75" y="12" text-anchor="middle" fill="#ffedd5" font-family="Georgia, serif" font-size="8.2" font-weight="700">Hama &amp; Palmyra (Syria)</text>
        </g>

        <circle cx="${mauretania[0]}" cy="${mauretania[1]}" r="5.8" fill="#15803d" stroke="#f5e3b3" stroke-width="1.5" />
        <g transform="translate(${mauretania[0] - 62}, ${mauretania[1] + 11})" pointer-events="none">
          <rect width="148" height="18" rx="3" fill="#121822" fill-opacity="0.92" stroke="#5bc48a" stroke-width="1" />
          <text x="74" y="12" text-anchor="middle" fill="#dcfce7" font-family="Georgia, serif" font-size="8.2" font-weight="700">Mauretania (N. Africa)</text>
        </g>

        <!-- Cartouche & Compass Rose -->
        <g transform="translate(412, 16)" pointer-events="none">
          <rect width="212" height="32" rx="3" fill="#f7efe0" fill-opacity="0.94" stroke="#5c3a1e" stroke-width="1.3" />
          <text x="106" y="15" text-anchor="middle" fill="#2e1d0f" font-family="Georgia, serif" font-size="9.2" font-weight="700" letter-spacing="0.5">ROMAN EMPIRE FRONTIER</text>
          <text x="106" y="26" text-anchor="middle" fill="#6b4423" font-family="Georgia, serif" font-size="7.6" font-style="italic">c. AD 100–122 • Natural Earth Coastlines</text>
        </g>
        <g transform="translate(44, 344)" pointer-events="none">
          <circle r="17" fill="#0d1e2f" fill-opacity="0.86" stroke="#c59f56" stroke-width="1.3" />
          <polygon points="0,-12 3,-2.2 0,-4.5 -3,-2.2" fill="#e5bc5b" />
          <polygon points="0,12 3,2.2 0,4.5 -3,2.2" fill="#cbd5e1" />
          <polygon points="-12,0 -2.2,-3 -4.5,0 -2.2,3" fill="#cbd5e1" />
          <polygon points="12,0 2.2,-3 4.5,0 2.2,3" fill="#cbd5e1" />
          <text y="-20" text-anchor="middle" fill="#e5bc5b" font-family="Georgia, serif" font-size="8.2" font-weight="700">N</text>
        </g>
        <rect x="6" y="6" width="628" height="388" fill="none" stroke="#c59f56" stroke-width="1.4" pointer-events="none" />
        <rect x="10" y="10" width="620" height="380" fill="none" stroke="#c59f56" stroke-width="0.6" stroke-opacity="0.65" pointer-events="none" />
      </svg>
    `;
  }

  function renderTopBarHTML() {
    const curIdx = Math.max(0, STEPS.findIndex((s) => s.id === state.step));
    const prevId = curIdx > 0 ? STEPS[curIdx - 1].id : '';
    const nextId = curIdx < STEPS.length - 1 ? STEPS[curIdx + 1].id : '';

    return `
      <div class="ks2lab-step-strip" role="tablist" aria-label="Vindolanda Lab Stages">
        ${STEPS.map((s) => {
          const done = isStageComplete(s.id);
          const cls = state.step === s.id ? 'is-active' : done ? 'is-done' : '';
          return `<button type="button" class="ks2lab-step-pill ${cls}" data-step-go="${s.id}">${done && state.step !== s.id ? '✓ ' : ''}${s.short}</button>`;
        }).join('')}
      </div>

      <div class="ks2lab-mobile-nav">
        <button type="button" class="ks2lab-mob-arrow" data-step-go="${prevId}" ${!prevId ? 'disabled' : ''} aria-label="Previous Stage">◀</button>
        <select class="ks2lab-mobile-select" id="ks2-vin-mob-select" aria-label="Select Lab Stage">
          ${STEPS.map((s) => {
            const done = isStageComplete(s.id);
            return `<option value="${s.id}" ${state.step === s.id ? 'selected' : ''}>${done && state.step !== s.id ? '✓ ' : ''}${s.mob}</option>`;
          }).join('')}
        </select>
        <button type="button" class="ks2lab-mob-arrow" data-step-go="${nextId}" ${!nextId ? 'disabled' : ''} aria-label="Next Stage">▶</button>
      </div>

      <div class="ks2lab-ctrl-group">
        <span class="ks2lab-score-chip" title="Ancient Writing Detective Points">🪶 ${state.score} pts</span>
        <button type="button" class="ks2lab-ctrl-btn ${!sound.muted ? 'is-active' : ''}" data-action="toggle-sound" title="Toggle Studio Audio and Sound Effects">
          <span>${sound.muted ? '🔇' : '🔊'}</span>
          <span class="ks2lab-btn-label">${sound.muted ? 'Muted' : 'Sound On'}</span>
        </button>
        <button type="button" class="ks2lab-ctrl-btn ${state.resetArmed ? 'is-warn' : ''}" data-action="reset-lab" title="${state.resetArmed ? 'Tap again to confirm reset' : 'Restart Lab'}">
          <span>↺</span>
          <span class="ks2lab-btn-label">${state.resetArmed ? 'Sure?' : 'Reset'}</span>
        </button>
        ${
          !mountCfg.embeddedInArcade
            ? `<button type="button" class="ks2lab-ctrl-btn ${state.isFullscreen ? 'is-active' : ''}" data-action="toggle-fs" title="${state.isFullscreen ? 'Switch to Windowed View' : 'Switch to Full-Screen View'}">
                 <span>${state.isFullscreen ? '🗗' : '⛶'}</span>
                 <span class="ks2lab-btn-label">${state.isFullscreen ? 'Windowed' : 'Full-Screen'}</span>
               </button>`
            : ''
        }
        ${
          !mountCfg.embeddedInArcade && mountCfg.onClose
            ? `<button type="button" class="ks2lab-ctrl-btn is-close" data-action="close-lab" aria-label="Close Lab" title="Close Lab">✕</button>`
            : ''
        }
      </div>
    `;
  }

  function renderSpeechBarHTML() {
    return `
      <div class="ks2lab-speaker-badge" aria-hidden="true">${state.speakerIcon}</div>
      <div class="ks2lab-speech-content">
        <div class="ks2lab-speech-meta">
          <span class="ks2lab-speaker-name">${state.speakerName}</span>
        </div>
        <p class="ks2lab-speech-quote">“${state.speechText}”</p>
      </div>
    `;
  }

  function renderStageBodyHTML() {
    if (state.step === 'cover') {
      return `
        <div class="ks2lab-cover-card">
          <div class="ks2lab-cover-visual">
            <div class="ks2lab-svg-frame" style="aspect-ratio:16/10;display:flex;align-items:center;justify-content:center;background:#0d1017;padding:10px;">
              <img src="${ASSETS.tablet291}" alt="Claudia Severa's wooden ink birthday invitation tablet Tab. Vindol. 291 from Vindolanda showing ancient cursive Latin ink lines on thin birch wood" class="archival-image" style="width:100%;height:100%;object-fit:contain;" />
            </div>
            <div class="ks2lab-plate-caption" style="font-size:0.78rem;color:#cbd5e1;">
              <strong>British Museum Primary Artefact (Tab. Vindol. 291):</strong> Folded birch-wood leaf tablet written in carbon ink around AD 100—holding the oldest surviving Latin handwriting by a woman!
            </div>
          </div>

          <div class="ks2lab-cover-info">
            <div>
              ${renderEscapeCoverSealHTML('HISTORYSTEP • KS2 ARCHAEOLOGY LAB')}
              <div class="ks2lab-kicker">🪶 KS2 ARCHAEOLOGY LAB • ROMAN BRITAIN (c. AD 100–122)</div>
              <h2 class="ks2lab-hero-title">Ink on the Frontier: The Vindolanda Postbag Lab</h2>
              <p class="ks2lab-hero-sub">
                Explore Vindolanda Fort (c. AD 100), where wet ${renderGlossaryTermHTML('oxygen-free', 'With no air inside, so tiny germs cannot rot wood or leather.')} mud saved thin ink letters. Meet families from across the Roman Empire!
              </p>
              <div class="ks2lab-badge-row">
                <span class="ks2lab-badge">🎬 Voiced Opening</span>
                <span class="ks2lab-badge">🔒 1. Fort Map</span>
                <span class="ks2lab-badge">🔒 2. Tablet 291</span>
                <span class="ks2lab-badge">🔒 3. Winter Parcel</span>
                <span class="ks2lab-badge">🔒 4. Empire Voices</span>
              </div>
            </div>
            <div style="display:flex;flex-direction:column;gap:8px;">
              <button type="button" class="ks2lab-cta-primary" data-cinema-start="prologue">
                <span>🎬 Watch Voiced Opening &amp; Open Postbag</span>
              </button>
              <button type="button" class="hh-er-cover-secondary-cta" data-step-go="stage1">
                ⚡ Skip Opening → Go to Stage 1 (Vindolanda Fort)
              </button>
            </div>
          </div>
        </div>
      `;
    }

    if (state.step === 'prologue') {
      const idx = state.cinemaIdx || 0;
      const slide = VINDOLANDA_PROLOGUE[idx] || VINDOLANDA_PROLOGUE[0];
      const isLast = idx >= VINDOLANDA_PROLOGUE.length - 1;
      return renderAtmosphericCinemaHTML({
        topLeftLabel: 'HISTORYSTEP • ROMAN FRONTIER ARCHIVE CINEMA',
        topRightLabel: `SCENE ${idx + 1} OF ${VINDOLANDA_PROLOGUE.length} • 🎙️ STUDIO VOICEOVER`,
        slideIndex: idx,
        totalSlides: VINDOLANDA_PROLOGUE.length,
        vignetteTone: 'gold',
        imgSrc: slide.img,
        imgAlt: slide.alt,
        caption: slide.caption,
        credit: slide.credit,
        heading: slide.heading,
        narrationHTML: `<p style="margin:0;">${slide.narration}</p>`,
        actionsHTML: `
          ${
            !isLast
              ? `<button type="button" class="ks2lab-cta-primary" style="width:auto;padding:10px 20px;" data-cinema-next="prologue">Next Scene →</button>`
              : `<button type="button" class="ks2lab-cta-primary" style="width:auto;padding:11px 22px;" data-step-go="stage1">🏛️ Enter Stage 1: Vindolanda Fort →</button>`
          }
          <button type="button" class="hh-er-cover-secondary-cta" style="width:auto;padding:10px 14px;" data-cinema-replay="1">🔊 Replay Voiceover</button>
          <button type="button" class="hh-er-cover-secondary-cta" style="width:auto;padding:10px 14px;" data-step-go="stage1">Skip Prologue →</button>
        `,
        dotAttr: 'data-cinema-dot',
        bottomRightLabel: 'British Studio Narration • Vindolanda Trust & British Museum Plates',
      });
    }

    if (state.step === 'epilogue') {
      const idx = state.cinemaIdx || 0;
      const slide = VINDOLANDA_EPILOGUE[idx] || VINDOLANDA_EPILOGUE[0];
      const isLast = idx >= VINDOLANDA_EPILOGUE.length - 1;
      return renderAtmosphericCinemaHTML({
        topLeftLabel: 'HISTORYSTEP • VINDOLANDA CINEMATIC ENDING',
        topRightLabel: `FINALE ${idx + 1} OF ${VINDOLANDA_EPILOGUE.length} • 🎙️ STUDIO VOICEOVER`,
        slideIndex: idx,
        totalSlides: VINDOLANDA_EPILOGUE.length,
        vignetteTone: 'emerald',
        imgSrc: slide.img,
        imgAlt: slide.alt,
        caption: slide.caption,
        credit: slide.credit,
        heading: slide.heading,
        narrationHTML: `<p style="margin:0;">${slide.narration}</p>`,
        actionsHTML: `
          ${
            !isLast
              ? `<button type="button" class="ks2lab-cta-primary" style="width:auto;padding:10px 20px;" data-cinema-next="epilogue">Next Finale Scene →</button>`
              : `<button type="button" class="ks2lab-cta-primary" style="width:auto;padding:11px 22px;" data-step-go="stage5">🏅 Return to Certificate &amp; Workbook Code →</button>`
          }
          <button type="button" class="hh-er-cover-secondary-cta" style="width:auto;padding:10px 14px;" data-cinema-replay="1">🔊 Replay Voiceover</button>
        `,
        dotAttr: 'data-cinema-dot',
        bottomRightLabel: 'Vindolanda Epilogue • Verified Roman Britain Finds',
      });
    }

    if (state.step === 'stage1') {
      const zone = FORT_ZONES.find((z) => z.id === state.activeFortZone) || FORT_ZONES[0];
      return `
        <div class="ks2lab-workspace">
          <div class="ks2lab-visual-col">
            <div class="ks2lab-svg-frame">${renderFortMapSVG()}</div>
            <div class="ks2lab-hotspot-strip">
              ${FORT_ZONES.map((z, idx) => {
                const found = state.fortZonesFound.has(z.id);
                const active = state.activeFortZone === z.id;
                return `
                  <button type="button" class="ks2lab-spot-chip ${active ? 'is-active' : ''} ${found ? 'is-found' : ''}" data-fort-zone="${z.id}">
                    <span>${idx + 1}. ${z.icon} ${z.label}</span>
                    <span class="ks2lab-spot-status">${found ? '✓ Logged' : 'Inspect'}</span>
                  </button>
                `;
              }).join('')}
            </div>
            <div class="ks2lab-plate-card">
              <div class="ks2lab-plate-frame">
                <img src="${ASSETS.milecastle}" alt="Stone remains of Milecastle 39 along Hadrian's Wall in Northumberland hills" class="archival-image" />
              </div>
              <div>
                <div class="ks2lab-plate-kicker">Hadrian’s Wall Frontier • Milecastle 39</div>
                <p class="ks2lab-plate-caption">A guarded stone milecastle built every Roman mile along the 73-mile frontier wall just north of Vindolanda.</p>
              </div>
            </div>
          </div>

          <div class="ks2lab-panel-col">
            ${renderTaskCalloutHTML(
              'stage1',
              'Click all 4 numbered zones across Vindolanda Fort, then answer the Quick Check below to unlock Stage 2.',
              'stage2',
              'Next: Birthday Tablet',
            )}
            <div class="ks2lab-card">
              <span class="ks2lab-card-kicker">Stage 1 of 5 • Garrison Inspector (${state.fortZonesFound.size}/4 Zones)</span>
              <h3 class="ks2lab-card-title">Garrison on the Northern Frontier</h3>
              <p class="ks2lab-card-prose">
                In AD 122, Hadrian’s Wall ran 73 miles (80 Roman miles) from Wallsend to Bowness-on-Solway. It split Roman Britain from Caledonia (Scotland), with a ${renderGlossaryTermHTML('milecastle', 'A small guarded stone gate built every Roman mile along Hadrian’s Wall.')} every Roman mile and 16 forts like Housesteads!
              </p>
              <div class="ks2lab-detail-box">
                <h4 class="ks2lab-detail-title">${zone.icon} ${zone.detailTitle}</h4>
                <p class="ks2lab-detail-text">${zone.detailText}</p>
              </div>
            </div>

            <div class="ks2lab-card">
              <span class="ks2lab-card-kicker">Quick Check • Unlock Stage 1 Completion</span>
              <p class="ks2lab-quiz-q">Why did engineers raise the granary on pillars AND put the bathhouse outside the walls?</p>
              <div class="ks2lab-opt-stack">
                <button type="button" class="ks2lab-opt-btn ${state.stage1Check === 'correct' ? 'is-correct' : ''}" data-s1-check="correct">
                  Pillars kept wheat dry and mouse-free, while outside baths lowered fire risk.
                </button>
                <button type="button" class="ks2lab-opt-btn ${state.stage1Check === 'wrong' ? 'is-wrong' : ''}" data-s1-check="wrong">
                  Roman laws banned soldiers from eating wheat bread or washing in Britain.
                </button>
              </div>
            </div>
            <div id="ks2-vin-cooldown-slot"></div>
            <div id="ks2-vin-hint-slot">${renderHintSlotHTML('stage1')}</div>
          </div>
        </div>
      `;
    }

    if (state.step === 'stage2') {
      const passage = TABLET_PASSAGES[state.activePassageIdx] || TABLET_PASSAGES[0];
      const isSolved = state.decodedPassages.has(passage.id);

      return `
        <div class="ks2lab-workspace">
          <div class="ks2lab-visual-col">
            <div class="ks2lab-svg-frame">${renderBirchTabletSVG()}</div>
            <div class="ks2lab-plate-card">
              <div class="ks2lab-plate-frame">
                <img src="${ASSETS.waxTablet}" alt="Excavated Roman wooden writing tablet paired with a pointed iron stylus from Londinium" class="archival-image" />
              </div>
              <div>
                <div class="ks2lab-plate-kicker">Comparative Evidence • Roman Writing Tablet &amp; Stylus</div>
                <p class="ks2lab-plate-caption">Most Roman letters scratched wax with an iron stylus (like this Londinium find). Vindolanda’s wet ditch uniquely preserved thin birch-wood ink leaves like Tab. Vindol. 291 above!</p>
              </div>
            </div>
          </div>

          <div class="ks2lab-panel-col">
            ${renderTaskCalloutHTML(
              'stage2',
              'Select each of the 3 ink passages on Claudia Severa’s wooden tablet and choose its matching translation to unlock Stage 3.',
              'stage3',
              'Next: Soldier’s Kit',
            )}
            <div class="ks2lab-card">
              <span class="ks2lab-card-kicker">Stage 2 of 5 • Wooden Leaf-Tablet Decoder (${state.decodedPassages.size}/3 Passages)</span>
              <h3 class="ks2lab-card-title">Decode Claudia Severa’s Birthday Invitation</h3>
              <div class="ks2lab-sim-steps">
                ${TABLET_PASSAGES.map((p, idx) => {
                  const solved = state.decodedPassages.has(p.id);
                  const active = state.activePassageIdx === idx;
                  return `
                    <button type="button" class="ks2lab-sim-btn ${active ? 'is-active' : ''} ${solved ? 'is-done' : ''}" data-pick-passage="${idx}">
                      <span>${idx + 1}. ${p.sectionLabel}</span>
                      <span>${solved ? '✓ Decoded' : 'Read'}</span>
                    </button>
                  `;
                }).join('')}
              </div>

              <div class="ks2lab-detail-box">
                <h4 class="ks2lab-detail-title">${passage.sectionLabel}</h4>
                <p class="ks2lab-detail-text" style="font-style:italic;color:#fde68a;">${passage.latin}</p>
              </div>

              <div class="ks2lab-opt-stack">
                ${passage.options
                  .map((o) => {
                    const cls =
                      isSolved && o.correct
                        ? 'is-correct'
                        : state.wrongPassageChoice === `${passage.id}:${o.id}`
                          ? 'is-wrong'
                          : '';
                    return `<button type="button" class="ks2lab-opt-btn ${cls}" data-decode-opt="${o.id}">${o.label}</button>`;
                  })
                  .join('')}
              </div>

              ${isSolved ? `<p class="ks2lab-quiz-feedback">✓ ${passage.note}</p>` : ''}
            </div>
            <div id="ks2-vin-cooldown-slot"></div>
            <div id="ks2-vin-hint-slot">${renderHintSlotHTML('stage2')}</div>
          </div>
        </div>
      `;
    }

    if (state.step === 'stage3') {
      const selItem = KIT_ITEMS.find((k) => k.id === state.selectedKitId) || KIT_ITEMS[0];

      return `
        <div class="ks2lab-workspace">
          <div class="ks2lab-visual-col">
            <div class="ks2lab-svg-frame">${renderKitBagSVG()}</div>
            <div class="ks2lab-plate-card">
              <div class="ks2lab-plate-frame">
                <img src="${ASSETS.pepperPot}" alt="Roman silver gilt Empress pepper pot from the Hoxne Hoard illustrating luxury spice trade into Roman Britain" class="archival-image" />
              </div>
              <div>
                <div class="ks2lab-plate-kicker">Roman Luxury Trade • Imported Black Pepper</div>
                <p class="ks2lab-plate-caption">Alongside warm woollen socks, Vindolanda tablets record an officer buying pepper shipped across the Empire—like the spices held in this Roman silver pepper pot!</p>
              </div>
            </div>
          </div>

          <div class="ks2lab-panel-col">
            ${renderTaskCalloutHTML(
              'stage3',
              'Test all 5 kit items on the list: pack the 4 real winter supplies and spot the 1 item that did not fit cold northern weather.',
              'stage4',
              'Next: Empire Voices',
            )}
            <div class="ks2lab-card">
              <span class="ks2lab-card-kicker">Stage 3 of 5 • Quartermaster’s Kit (${state.packedKit.size}/4 Packed + ${state.mythSpotted ? '1/1' : '0/1'} Check)</span>
              <h3 class="ks2lab-card-title">Pack a Chilly Frontier Soldier’s Parcel</h3>
              <p class="ks2lab-card-prose">
                Check all five items below. Four were real Vindolanda winter supplies, while one does not fit cold northern winters!
              </p>

              <div class="ks2lab-sim-steps">
                ${KIT_ITEMS.map((item) => {
                  const isDone = item.authentic ? state.packedKit.has(item.id) : state.mythSpotted;
                  const cls = isDone ? (item.authentic ? 'is-done' : 'is-wrong') : '';
                  return `
                    <button type="button" class="ks2lab-sim-btn ${cls}" data-kit-pick="${item.id}">
                      <span>${item.icon} ${item.name}</span>
                      <span>${
                        isDone
                          ? item.authentic
                            ? '✓ Packed'
                            : '✓ Unsuitable Kit Spotted'
                          : 'Inspect'
                      }</span>
                    </button>
                  `;
                }).join('')}
              </div>

              <div class="ks2lab-detail-box">
                <h4 class="ks2lab-detail-title">${selItem.icon} ${selItem.name}</h4>
                <p class="ks2lab-detail-text">${selItem.detail}</p>
              </div>
            </div>
            <div id="ks2-vin-hint-slot">${renderHintSlotHTML('stage3')}</div>
          </div>
        </div>
      `;
    }

    if (state.step === 'stage4') {
      const doneAll = state.matchedProfiles.size >= FRONTIER_PROFILES.length;
      const curProfile =
        FRONTIER_PROFILES.find((p) => !state.matchedProfiles.has(p.id)) ||
        FRONTIER_PROFILES[FRONTIER_PROFILES.length - 1];

      return `
        <div class="ks2lab-workspace">
          <div class="ks2lab-visual-col">
            <div class="ks2lab-svg-frame">${renderEmpireFrontierSVG()}</div>
            <div class="ks2lab-plate-card">
              <div class="ks2lab-plate-frame">
                <img src="${ASSETS.reginaStone}" alt="Carved sandstone tombstone of Regina at Arbeia Roman Fort showing seated Regina with jewellery box and wool basket above Latin and Palmyrene Aramaic inscriptions" class="archival-image" />
              </div>
              <div>
                <div class="ks2lab-plate-kicker">Arbeia Tombstone • Regina and Barates</div>
                <p class="ks2lab-plate-caption">Carved at Arbeia (South Shields) with both Latin letters and Palmyrene script from Syria: Barates of Palmyra mourning his British Catuvellauni wife Regina.</p>
              </div>
            </div>
          </div>

          <div class="ks2lab-panel-col">
            ${renderTaskCalloutHTML(
              'stage4',
              'Read each regiment or family clue below and match all 4 profiles to their homeland across the Roman Empire to unlock Stage 5.',
              'stage5',
              'Next: Frontier Dispatch',
            )}
            <div class="ks2lab-card">
              <span class="ks2lab-card-kicker">Stage 4 of 5 • Diverse Frontier Matcher (${state.matchedProfiles.size}/${FRONTIER_PROFILES.length} Matched)</span>
              <h3 class="ks2lab-card-title">Who Lived Beside Hadrian’s Wall?</h3>
              <p class="ks2lab-card-prose">
                Non-citizen ${renderGlossaryTermHTML('auxiliary', 'Soldiers from across the Roman Empire who guarded the borders.')} troops formed each fort’s ${renderGlossaryTermHTML('garrison', 'The group of soldiers who live in and guard a fort.')}. Families also lived in busy ${renderGlossaryTermHTML('vicus', 'A town of families and shops just outside a Roman fort gate.')} towns!
              </p>

              ${
                doneAll
                  ? `
                <div class="ks2lab-detail-box" style="border-left-color:#22c55e;">
                  <h4 class="ks2lab-detail-title">✓ All 4 Frontier Profiles Matched!</h4>
                  <p class="ks2lab-detail-text">
                    Batavians, Syrian archers, Aurelian Moors, and British-Syrian families shared the frontier across three continents!
                  </p>
                </div>
              `
                  : `
                <div class="ks2lab-sorter-prompt">
                  <div>
                    <div class="ks2lab-card-kicker">Profile ${state.matchedProfiles.size + 1} of ${FRONTIER_PROFILES.length}</div>
                    <h4 class="ks2lab-detail-title" style="font-size:1rem;margin-top:2px;">${curProfile.person}</h4>
                    <p class="ks2lab-detail-text" style="margin-top:4px;">${curProfile.clue}</p>
                  </div>
                  <div class="ks2lab-opt-stack" style="margin-top:8px;">
                    ${ORIGIN_CHOICES.map(
                      (c) =>
                        `<button type="button" class="ks2lab-opt-btn" data-match-origin="${c.id}">${c.label}</button>`,
                    ).join('')}
                  </div>
                </div>
              `
              }

              ${
                state.profileFeedback
                  ? `<p class="ks2lab-quiz-feedback" style="border-left:3px solid ${state.profileFeedbackWrong ? '#ef4444' : '#22c55e'};">${state.profileFeedback}</p>`
                  : ''
              }
            </div>
            <div id="ks2-vin-cooldown-slot"></div>
            <div id="ks2-vin-hint-slot">${renderHintSlotHTML('stage4')}</div>
          </div>
        </div>
      `;
    }

    // Stage 5: Frontier Archivist's Dispatch
    const allSolved = isStageComplete('stage5');
    const locksCount = getLocksCount();
    const remainingLocks = 4 - locksCount;
    const fullyComplete = isLabFullyComplete();
    return `
      <div>
        <div class="ks2lab-card" style="margin-bottom:14px;">
          <div class="ks2lab-card-header">
            <span class="ks2lab-card-kicker">Stage 5 of 5 • Frontier Archivist’s Primary-Evidence Dispatch</span>
            <span class="ks2lab-badge">${state.dispatchCredited.size}/4 Verified</span>
          </div>
          <h3 class="ks2lab-card-title">Seal Your Vindolanda Frontier Report</h3>
          <p class="ks2lab-card-prose">
            Verify all four primary-evidence conclusions from Vindolanda and Hadrian’s Wall to earn your Ancient Writing Detective Certificate!
          </p>
        </div>

        <div class="ks2lab-quiz-grid">
          ${DISPATCH_QUESTIONS.map((q) => {
            const picked = state.dispatchAnswers[q.id];
            const solved = q.options.some((o) => o.id === picked && o.correct);
            return `
              <div class="ks2lab-quiz-card ${solved ? 'is-solved' : ''}">
                <p class="ks2lab-quiz-q">${q.question}</p>
                <div class="ks2lab-opt-stack">
                  ${q.options
                    .map((o) => {
                      let cls = '';
                      if (picked === o.id) cls = o.correct ? 'is-correct' : 'is-wrong';
                      return `<button type="button" class="ks2lab-opt-btn ${cls}" data-dispatch-q="${q.id}" data-dispatch-opt="${o.id}">${o.label}</button>`;
                    })
                    .join('')}
                </div>
                ${
                  picked
                    ? `<p class="ks2lab-quiz-feedback">${solved ? `✓ ${q.feedback}` : 'Check the Vindolanda ink tablets and Arbeia carvings, then try the other option!'}</p>`
                    : ''
                }
              </div>
            `;
          }).join('')}
        </div>

        <div id="ks2-vin-cooldown-slot"></div>
        <div id="ks2-vin-hint-slot">${renderHintSlotHTML('stage5')}</div>

        <div style="margin:10px 0;display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="ks2lab-cta-primary" style="width:auto;padding:10px 18px;" data-cinema-start="epilogue">
            🎬 Watch 2-Scene Voiced Vindolanda Ending
          </button>
        </div>

        ${
          fullyComplete
            ? `
          <div class="ks2lab-cert-banner">
            <div>
              <div class="ks2lab-kicker" style="color:#fde047;">🏅 IMPERIAL FRONTIER ARCHIVE • HISTORYSTEP</div>
              <h3 class="ks2lab-card-title" style="font-size:1.35rem;">Ancient Writing Detective Certificate Unlocked!</h3>
              <div class="ks2lab-cert-pillars">
                <span class="ks2lab-cert-pill">✓ Vindolanda Fort (c. AD 100)</span>
                <span class="ks2lab-cert-pill">✓ Claudia Severa’s Birthday Tablet</span>
                <span class="ks2lab-cert-pill">✓ Tab. Vindol. 346 Winter Parcel</span>
                <span class="ks2lab-cert-pill">✓ Hadrian’s Wall (AD 122)</span>
              </div>
            </div>
            <div class="ks2lab-cert-actions">
              <button type="button" class="ks2lab-print-btn" data-action="print-cert">
                🖨️ Print Detective Certificate
              </button>
            </div>
          </div>
          ${renderAutomatedSelfDebriefHTML(buildDebriefConfig())}
        `
            : allSolved
              ? `
          <div class="ks2lab-debrief-pending">
            🔒 <strong>${remainingLocks} of 4 locks still open</strong> — finish them to unlock your full Certificate and Homework Code.
          </div>
          ${renderAutomatedSelfDebriefHTML(buildDebriefConfig())}
        `
              : `
          <div class="ks2lab-debrief-pending">
            📋 ${
              remainingLocks > 0
                ? `${remainingLocks} of 4 locks still open — finish them and all 4 quick checks above to unlock your full Certificate and Homework Code.`
                : 'Complete all 4 quick checks above to unlock your <strong>Ancient Writing Detective Certificate</strong>, <strong>Historian’s Case Report</strong>, and Homework Code.'
            }
          </div>
        `
        }
      </div>
    `;
  }

  function renderBottomNavHTML() {
    const curIdx = Math.max(0, STEPS.findIndex((s) => s.id === state.step));
    const prev = curIdx > 0 ? STEPS[curIdx - 1] : null;
    const next = curIdx < STEPS.length - 1 ? STEPS[curIdx + 1] : null;
    const curDone = state.step === 'cover' || isStageComplete(state.step);

    let statusMsg = '<strong>Cover</strong> • Ready to open the Vindolanda postbag';
    if (state.step === 'stage1') {
      statusMsg = curDone
        ? '<strong>✓ Stage 1 Complete!</strong> Fort layout verified'
        : `<strong>Stage 1 of 5</strong> • Inspect ${state.fortZonesFound.size}/4 fort zones + Quick Check`;
    } else if (state.step === 'stage2') {
      statusMsg = curDone
        ? '<strong>✓ Stage 2 Complete!</strong> Tablet 291 decoded'
        : `<strong>Stage 2 of 5</strong> • Decoded ${state.decodedPassages.size}/3 ink passages`;
    } else if (state.step === 'stage3') {
      statusMsg = curDone
        ? '<strong>✓ Stage 3 Complete!</strong> Winter kit packed & myth busted'
        : `<strong>Stage 3 of 5</strong> • Packed ${state.packedKit.size}/4 supplies + ${state.mythSpotted ? '1/1' : '0/1'} winter check`;
    } else if (state.step === 'stage4') {
      statusMsg = curDone
        ? '<strong>✓ Stage 4 Complete!</strong> Empire voices matched'
        : `<strong>Stage 4 of 5</strong> • Matched ${state.matchedProfiles.size}/${FRONTIER_PROFILES.length} frontier profiles`;
    } else if (state.step === 'stage5') {
      const remainingLocks = 4 - getLocksCount();
      statusMsg = isLabFullyComplete()
        ? `<strong>🏆 Lab Complete!</strong> Final Score: ${state.score} pts`
        : curDone
          ? `<strong>${remainingLocks} of 4 locks still open</strong> — finish them to unlock your full Certificate and Homework Code.`
          : `<strong>Stage 5 of 5</strong> • Verified ${state.dispatchCredited.size}/4 dispatch questions`;
    }

    const canPrintCert = isLabFullyComplete();
    return `
      <button type="button" class="ks2lab-nav-btn" data-step-go="${prev ? prev.id : ''}" ${!prev ? 'disabled' : ''}>
        ← Back
      </button>
      <div class="ks2lab-nav-status">${statusMsg}</div>
      ${
        next
          ? `<button type="button" class="ks2lab-nav-btn ${curDone ? 'is-primary' : ''}" data-step-go="${next.id}">
               ${state.step === 'cover' ? 'Start Stage 1 →' : 'Next Stage →'}
             </button>`
          : `<button type="button" class="ks2lab-nav-btn ${canPrintCert ? 'is-primary' : ''}" data-action="${canPrintCert ? 'print-cert' : ''}" ${!canPrintCert ? 'disabled' : ''}>
               🖨️ Certificate
             </button>`
      }
    `;
  }

  function renderBrandBarHTML() {
    const locks = ['stage1', 'stage2', 'stage3', 'stage4'].filter((id) => isStageComplete(id)).length;
    const bdaMode = Boolean(shellEl?.classList.contains('hh-er-bda-mode'));
    const lineFocus = Boolean(shellEl?.classList.contains('hh-er-line-focus'));
    return renderEscapeBrandBarHTML({
      seriesLabel: 'KS2 Archaeology Lab',
      eraTag: 'ROMAN BRITAIN • c. AD 100–122',
      locksCracked: locks,
      totalLocks: 4,
      a11yControlsHTML: renderEscapeA11yToolbarHTML({
        bdaMode,
        lineFocus,
        showTimerToggle: false,
      }),
    });
  }

  function render(scrollToTop = false) {
    if (unmounted || !shellEl) return;
    shellEl.classList.toggle('ks2lab-is-fullscreen', state.isFullscreen);

    const mutate = () => {
      const brandEl = shellEl.querySelector('#ks2-vin-brand');
      const topEl = shellEl.querySelector('#ks2-vin-topbar');
      const speechEl = shellEl.querySelector('#ks2-vin-speech');
      const bodyEl = shellEl.querySelector('#ks2-vin-body');
      const navEl = shellEl.querySelector('#ks2-vin-bottom');
      if (brandEl) brandEl.innerHTML = renderBrandBarHTML();
      if (topEl) topEl.innerHTML = renderTopBarHTML();
      if (speechEl) {
        const hideSpeech = state.step === 'cover' || state.step === 'prologue' || state.step === 'epilogue';
        speechEl.style.display = hideSpeech ? 'none' : '';
        if (!hideSpeech) speechEl.innerHTML = renderSpeechBarHTML();
      }
      if (bodyEl) bodyEl.innerHTML = renderStageBodyHTML();
      if (navEl) navEl.innerHTML = renderBottomNavHTML();
      updateCooldownSlot();
    };

    if (scrollToTop) {
      mutate();
      scrollLock.scrollToTopOnStepChange(state.isFullscreen);
    } else {
      scrollLock.preserve(mutate);
    }
  }

  container.innerHTML = `
    <div class="ks2lab-shell theme-vindolanda ${state.isFullscreen ? 'ks2lab-is-fullscreen' : ''}">
      <div id="ks2-vin-brand"></div>
      <div class="ks2lab-topbar" id="ks2-vin-topbar"></div>
      <div class="ks2lab-speech-bar" id="ks2-vin-speech" aria-live="polite"></div>
      <div class="ks2lab-stage-slot" id="ks2-vin-body"></div>
      <div class="ks2lab-bottom-nav" id="ks2-vin-bottom"></div>
    </div>
  `;

  shellEl = container.querySelector('.ks2lab-shell');
  scrollLock.bindShellPointerGuards(shellEl);
  bindEscapeA11yDelegation(shellEl);
  bindAutomatedSelfDebrief(shellEl, {
    onSubmitColdTransfer: ({ responseText, selectedChoice }) => {
      state.debriefResponse = responseText || '';
      state.debriefChoice = selectedChoice || '';
      state.debriefSubmitted = true;
      sound.success();
      save();
      render(false);
    },
    onToggleSelfCheck: (idx, checked) => {
      state.debriefSelfChecks[idx] = Boolean(checked);
      save();
    },
    buildRevisionCardText: () => {
      const cfg = buildDebriefConfig();
      return [
        'HistoryStep — Vindolanda & Hadrian’s Wall Case File (c. AD 100–122)',
        ...cfg.revisionCard.facts.map((f) => `- ${f}`),
        `Key Historical Rule: ${cfg.revisionCard.disciplinaryRule}`,
        state.debriefChoice || state.debriefResponse
          ? `My Takeaway: ${[state.debriefChoice, state.debriefResponse].filter(Boolean).join(' — ')}`
          : '',
        cfg.verificationPhrase ? `Verdict Phrase: ${cfg.verificationPhrase}` : '',
      ]
        .filter(Boolean)
        .join('\n');
    },
  });

  shellEl.addEventListener('change', (e) => {
    const sel = e.target.closest('#ks2-vin-mob-select');
    if (sel && sel.value) {
      sound.click();
      goToStep(sel.value);
    }
  });

  shellEl.addEventListener('click', (e) => {
    const cStart = e.target.closest('[data-cinema-start]');
    if (cStart) {
      const mode = cStart.getAttribute('data-cinema-start');
      state.cinemaIdx = 0;
      goToStep(mode);
      return;
    }

    const cNext = e.target.closest('[data-cinema-next]');
    if (cNext) {
      const mode = cNext.getAttribute('data-cinema-next');
      const arr = mode === 'epilogue' ? VINDOLANDA_EPILOGUE : VINDOLANDA_PROLOGUE;
      state.cinemaIdx = Math.min(arr.length - 1, (state.cinemaIdx || 0) + 1);
      sound.click();
      render(false);
      cinemaVoice.play(`${mode === 'epilogue' ? 'vindolanda_end' : 'vindolanda_pro'}_${state.cinemaIdx + 1}`);
      return;
    }

    const cDot = e.target.closest('[data-cinema-dot]');
    if (cDot) {
      state.cinemaIdx = Number(cDot.getAttribute('data-cinema-dot')) || 0;
      render(false);
      cinemaVoice.play(`${state.step === 'epilogue' ? 'vindolanda_end' : 'vindolanda_pro'}_${state.cinemaIdx + 1}`);
      return;
    }

    if (e.target.closest('[data-cinema-replay]')) {
      cinemaVoice.replay();
      return;
    }

    const stepBtn = e.target.closest('[data-step-go]');
    if (stepBtn) {
      const target = stepBtn.getAttribute('data-step-go');
      if (target) {
        cinemaVoice.stop();
        sound.click();
        goToStep(target);
      }
      return;
    }

    const hintRevealBtn = e.target.closest('[data-hh-hint-reveal]');
    if (hintRevealBtn) {
      const stageId = hintRevealBtn.getAttribute('data-hh-hint-reveal');
      hints.revealNextTier(stageId);
      sound.click();
      save();
      updateHintSlot();
      return;
    }

    const guidedBtn = e.target.closest('[data-hh-guided-unlock]');
    if (guidedBtn) {
      applyGuidedUnlock(guidedBtn.getAttribute('data-hh-guided-unlock'));
      return;
    }

    const actionEl = e.target.closest('[data-action]');
    if (actionEl) {
      const act = actionEl.getAttribute('data-action');
      if (act === 'toggle-sound') {
        const isStage = !['cover', 'prologue', 'epilogue'].includes(state.step);
        const nowMuted = sound.toggleMute(isStage ? state.speechText : '');
        cinemaVoice.setMuted(nowMuted);
        render(false);
      } else if (act === 'reset-lab') {
        if (!state.resetArmed) {
          state.resetArmed = true;
          sound.warn();
          if (resetArmTimer) clearTimeout(resetArmTimer);
          resetArmTimer = setTimeout(() => {
            if (unmounted) return;
            state.resetArmed = false;
            render(false);
          }, 3500);
          render(false);
        } else {
          if (resetArmTimer) clearTimeout(resetArmTimer);
          resetLab();
        }
      } else if (act === 'toggle-fs') {
        if (mountCfg.embeddedInArcade) return;
        state.isFullscreen = !state.isFullscreen;
        if (state.isFullscreen) fsSync.requestFs();
        else fsSync.exitFs();
        mountCfg.onToggleWindowMode?.(state.isFullscreen);
        render(false);
      } else if (act === 'close-lab') {
        teardown();
        mountCfg.onClose?.();
      } else if (act === 'print-cert') {
        openCertificateWindow();
      }
      return;
    }

    // Stage 1: Fort zones
    const fzEl = e.target.closest('[data-fort-zone]');
    if (fzEl) {
      const zId = fzEl.getAttribute('data-fort-zone');
      const z = FORT_ZONES.find((item) => item.id === zId);
      if (!z) return;
      state.activeFortZone = z.id;
      if (!state.fortZonesFound.has(z.id)) {
        state.fortZonesFound.add(z.id);
        addScore(10);
      }
      if (isStageComplete('stage1')) hints.markSolved('stage1');
      sound.click();
      say(z.icon, z.speaker, z.quote, !sound.muted);
      save();
      render(false);
      return;
    }

    const s1Btn = e.target.closest('[data-s1-check]');
    if (s1Btn) {
      if (cooldown.isCoolingDown()) return;
      const v = s1Btn.getAttribute('data-s1-check');
      if (v === 'correct') {
        if (state.stage1Check !== 'correct') addScore(15);
        state.stage1Check = 'correct';
        cooldown.reset();
        if (isStageComplete('stage1')) hints.markSolved('stage1');
        sound.success();
        say(
          '🌾',
          'Optio Marcus • Fort Quartermaster',
          'Spot-on! Dry grain inside the fort and hot baths outside kept everyone safe.',
          !sound.muted,
        );
      } else {
        state.stage1Check = 'wrong';
        hints.recordWrongAttempt('stage1', 'Granary pillars stopped damp air and mice; outside baths stopped fires.');
        cooldown.trigger('Pause and check: soldiers needed dry bread and safe bath fires!');
        sound.warn();
        say(
          '🏛️',
          'Prefect Flavius Cerialis',
          'Check the granary pillars and bathhouse again—soldiers needed bread and hot baths!',
          !sound.muted,
        );
      }
      save();
      render(false);
      return;
    }

    // Stage 2: Tablet 291 Decoder
    const pickPassEl = e.target.closest('[data-pick-passage]');
    if (pickPassEl) {
      const idx = Number(pickPassEl.getAttribute('data-pick-passage'));
      if (TABLET_PASSAGES[idx]) {
        state.activePassageIdx = idx;
        state.wrongPassageChoice = '';
        sound.quill();
        say(
          '💌',
          'Claudia Severa • Tablet 291',
          `Reading ${TABLET_PASSAGES[idx].sectionLabel}. Pick the matching meaning!`,
          !sound.muted,
        );
        save();
        render(false);
      }
      return;
    }

    const decBtn = e.target.closest('[data-decode-opt]');
    if (decBtn) {
      if (cooldown.isCoolingDown()) return;
      const optId = decBtn.getAttribute('data-decode-opt');
      const passage = TABLET_PASSAGES[state.activePassageIdx];
      const chosen = passage?.options.find((o) => o.id === optId);
      if (!passage || !chosen) return;
      if (chosen.correct) {
        state.wrongPassageChoice = '';
        cooldown.reset();
        if (!state.decodedPassages.has(passage.id)) {
          state.decodedPassages.add(passage.id);
          addScore(15);
        }
        if (isStageComplete('stage2')) hints.markSolved('stage2');
        sound.success();
        say('💌', 'Claudia Severa • Decoded!', passage.note, !sound.muted);
        if (state.activePassageIdx < TABLET_PASSAGES.length - 1) {
          const nextUnsolved = TABLET_PASSAGES.findIndex((p) => !state.decodedPassages.has(p.id));
          if (nextUnsolved !== -1) state.activePassageIdx = nextUnsolved;
        }
      } else {
        state.wrongPassageChoice = `${passage.id}:${optId}`;
        hints.recordWrongAttempt('stage2', 'Check Latin words like Septembres, natalem (birthday), and soror (sister).');
        cooldown.trigger('Pause and look for natalem (birthday), Cerialem, and soror (sister)!');
        sound.warn();
        say(
          '🪶',
          'Dr Hannah Ross • Frontier Guide',
          'Look closely at Septembres, natalem (birthday), and soror (sister)!',
          !sound.muted,
        );
      }
      save();
      render(false);
      return;
    }

    // Stage 3: Soldier's Frontier Kit
    const kitEl = e.target.closest('[data-kit-pick]');
    if (kitEl) {
      const kId = kitEl.getAttribute('data-kit-pick');
      const item = KIT_ITEMS.find((k) => k.id === kId);
      if (!item) return;
      state.selectedKitId = item.id;
      if (item.authentic) {
        if (!state.packedKit.has(item.id)) {
          state.packedKit.add(item.id);
          addScore(10);
        }
        sound.success();
        say(item.icon, `Packed • ${item.name}`, item.detail, !sound.muted);
      } else {
        if (!state.mythSpotted) {
          state.mythSpotted = true;
          addScore(15);
        }
        sound.warn();
        say('🥶', 'Myth Busted • Chilly Frontier!', item.detail, !sound.muted);
      }
      if (isStageComplete('stage3')) hints.markSolved('stage3');
      save();
      render(false);
      return;
    }

    // Stage 4: Empire Voices Matcher
    const matchBtn = e.target.closest('[data-match-origin]');
    if (matchBtn) {
      if (cooldown.isCoolingDown()) return;
      const originId = matchBtn.getAttribute('data-match-origin');
      const curProfile = FRONTIER_PROFILES.find((p) => !state.matchedProfiles.has(p.id));
      if (!curProfile) return;
      if (originId === curProfile.originId) {
        state.matchedProfiles.add(curProfile.id);
        state.profileFeedback = `✓ ${curProfile.explain}`;
        state.profileFeedbackWrong = false;
        cooldown.reset();
        addScore(14);
        if (isStageComplete('stage4')) hints.markSolved('stage4');
        sound.success();
        say('🌍', curProfile.person, curProfile.explain, !sound.muted);
      } else {
        state.profileFeedback = `Not quite! Re-read the clue for ${curProfile.person}.`;
        state.profileFeedbackWrong = true;
        hints.recordWrongAttempt('stage4', `Look for homeland words in the clue for ${curProfile.person}.`);
        cooldown.trigger(`Pause and check the homeland clue for ${curProfile.person}.`);
        sound.warn();
        say(
          '🔎',
          'Barates of Palmyra',
          'Look for Rhine, Syria, Mauretania, or Palmyra in the clue!',
          !sound.muted,
        );
      }
      save();
      render(false);
      return;
    }

    // Stage 5: Dispatch Questions
    const dispBtn = e.target.closest('[data-dispatch-q]');
    if (dispBtn) {
      if (cooldown.isCoolingDown()) return;
      const qId = dispBtn.getAttribute('data-dispatch-q');
      const optId = dispBtn.getAttribute('data-dispatch-opt');
      const q = DISPATCH_QUESTIONS.find((item) => item.id === qId);
      const opt = q?.options.find((o) => o.id === optId);
      if (!q || !opt) return;
      state.dispatchAnswers[qId] = optId;
      if (opt.correct) {
        cooldown.reset();
        if (!state.dispatchCredited.has(qId)) {
          state.dispatchCredited.add(qId);
          addScore(state.dispatchHadWrong.has(qId) ? 8 : 15);
        }
        if (isStageComplete('stage5')) hints.markSolved('stage5');
        sound.success();
        say('🏅', 'Dr Hannah Ross • Frontier Guide', q.feedback, !sound.muted);
      } else {
        state.dispatchHadWrong.add(qId);
        hints.recordWrongAttempt('stage5', q.question);
        cooldown.trigger('Pause and check your Vindolanda tablet clues before trying again.');
        sound.warn();
        say('🔎', 'Dr Hannah Ross • Frontier Guide', 'Check your tablet clues and try the other answer!', !sound.muted);
      }
      save();
      render(false);
    }
  });

  let disconnectObserver = null;
  function teardown() {
    if (unmounted) return;
    unmounted = true;
    if (disconnectObserver) {
      disconnectObserver.disconnect();
      disconnectObserver = null;
    }
    if (resetArmTimer) clearTimeout(resetArmTimer);
    if (hintTickTimer) clearInterval(hintTickTimer);
    cooldown.destroy();
    stopEscapeReadAloud();
    if (!mountCfg.embeddedInArcade && state.isFullscreen) fsSync.exitFs();
    scrollLock.dispose();
    fsSync.dispose();
    cinemaVoice.destroy();
    sound.destroy();
  }

  if (typeof MutationObserver !== 'undefined' && typeof document !== 'undefined' && document.body) {
    disconnectObserver = new MutationObserver(() => {
      if (!container?.isConnected || (shellEl && !shellEl.isConnected)) {
        teardown();
      }
    });
    disconnectObserver.observe(document.body, { childList: true, subtree: true });
  }

  hintTickTimer = setInterval(() => {
    if (unmounted || !VINDOLANDA_HINTS[state.step] || isStageComplete(state.step)) return;
    const st = hints.getStageState(state.step);
    if (st.nextTier) updateHintSlot();
  }, 1000);

  if (VINDOLANDA_HINTS[state.step]) hints.enterStage(state.step, VINDOLANDA_HINTS[state.step].label);
  preloadStageAssets(state.step);
  render(false);

  return teardown;
}
