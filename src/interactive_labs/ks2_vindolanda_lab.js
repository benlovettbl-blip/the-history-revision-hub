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
  parseEscapePreviewParams,
  createDoorwayPushController,
  renderDoorwayPushBannerHTML,
} from './escape_room_brand.js';
import { createEscapeRoomAmbience } from './escape_room_ambience.js';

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
    tier1: 'Tap all 4 numbered fort zone buttons (1 to 4). Then check what keeps grain dry and fires safe.',
    tier2: 'Cold-air dwarf walls let air flow under the wheat store. Hot bath fires belonged outside the fort walls.',
    tier3: 'Dry grain inside and outside baths lowered fire risk. Click "Guide Me Through This Stage" to log the fort zones.',
  },
  stage2: {
    label: 'Stage 2: Birthday Tablet',
    tier1: 'Put the 4 birch-wood strips in letter order: Greeting → Date → Joyful message → Farewell.',
    tier2: 'Start with who the letter is TO (Lepidina), then 11 September (natalem), then greetings to Cerialis, and end with farewell (Vale).',
    tier3: 'After locking the order, tap the warm personal farewell line (“Vale, soror...”) — Claudia wrote that corner in her own handwriting! Or click "Guide Me Through This Stage".',
  },
  stage3: {
    label: 'Stage 3: Soldier’s Kit',
    tier1: 'Pack exactly 4 real northern winter supplies into the crate (leave the 2 decoys out!).',
    tier2: 'Hint: Roman Britain in AD 100 was cold and far from the Americas — sweetcorn did not reach Europe until the 1500s.',
    tier3: 'Pack Woollen Socks, Leather Sandals, Linen Underpants, and Wheat & Black Pepper. Or click "Guide Me Through This Stage".',
  },
  stage4: {
    label: 'Stage 4: Empire Voices',
    tier1: 'Look closely for place words and names like Hama, Mauretania, Palmyra, and Prefect Cerialis.',
    tier2: 'Batavians came from the Rhine. Hamians came from Syria, Moors from North Africa, and Regina from southern Britain.',
    tier3: 'Troops and families from three continents guarded the Wall. Click "Guide Me Through This Stage" to match the last profiles.',
  },
  stage5: {
    label: 'Stage 5: Dispatch',
    tier1: 'Match each question to a tablet or tombstone clue from Stages 1 to 4.',
    tier2: 'Wet mud stopped rot, Tablet 291 shows Claudia’s hand, Tablet 346 lists socks, and stones show three continents.',
    tier3: 'Ready to file your Frontier Case Report! Click "Guide Me Through This Stage" to verify the final dispatch.',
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
    speaker: 'Optio Marcus • Composite Frontier Voice',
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
    latin: '“...ad nos iucundiorem mihi diem interventu tuo factura, si venies. Cerialem tuum saluta...”',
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
    note: 'Claudia picked up the pen herself. It is the oldest surviving Latin handwriting by a woman in Britain!',
  },
];

/* ── PHASE-2 TACTILE: SPLIT BIRCH-WOOD LETTER REASSEMBLY (TAB. VINDOL. 291) ─ */
const TABLET_STRIPS = [
  {
    id: 'warm',
    badge: 'Fragment',
    latin: '“...factura, si venies. Cerialem tuum saluta...”',
    meaning: '“You will make my day joyful — greet your Cerialis!”',
    author: 'scribe',
  },
  {
    id: 'greeting',
    badge: 'Fragment',
    latin: '“Cl. Severa Lepidinae suae salutem...”',
    meaning: 'From Claudia Severa to her friend Sulpicia Lepidina.',
    author: 'scribe',
  },
  {
    id: 'hand',
    badge: 'Fragment',
    latin: '“Sperabo te, soror. Vale, soror, anima mea...”',
    meaning: '“I expect you, sister. Farewell, dearest soul!”',
    author: 'claudia',
  },
  {
    id: 'date',
    badge: 'Fragment',
    latin: '“...III Idus Septembres, soror, ad diem sollemnem natalem meum...”',
    meaning: 'Invites her to her birthday party on 11 September.',
    author: 'scribe',
  },
];
const TABLET_ORDER_TARGET = ['greeting', 'date', 'warm', 'hand'];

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
    id: 'myth_tunic',
    name: 'Thin Summer Silk Tunic',
    icon: '❄️',
    authentic: false,
    detail:
      'Unsuitable for northern winter! Troops wore heavy wool cloaks, socks, and trousers in rain and frost.',
  },
  {
    id: 'sandals',
    name: 'Two Pairs of Sandals (Soleae)',
    icon: '🥾',
    authentic: true,
    detail:
      'Listed on Tab. Vindol. 346! Hundreds of leather shoes, even tiny baby boots, survived in the wet ditch.',
  },
  {
    id: 'myth_corn',
    name: 'American Sweetcorn Cob',
    icon: '🌽',
    authentic: false,
    detail:
      'Wrong century! Sweetcorn grew in the Americas and did not reach Europe until after 1492 (the 1500s).',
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
      'Tablets list wheat stores, Celtic beer, fish sauce, and black pepper traded all the way from India!',
  },
];

const FRONTIER_PROFILES = [
  {
    id: 'batavian',
    person: 'Ninth Cohort of Batavians (Vindolanda Garrison)',
    clue: 'Auxiliary troops at Vindolanda. They wrote many ink tablets under Prefect Cerialis.',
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
    clue: 'This unit guarded Burgh-by-Sands. Nearby, a stone honours a freedman called Victor.',
    originId: 'africa',
    originLabel: 'Mauretania • North Africa',
    explain:
      'Matched! North African soldiers and residents lived from Cumbria across to the River Tyne.',
  },
  {
    id: 'regina',
    person: 'Regina and Her Husband Barates (Vicus Town, c. AD 160–200)',
    clue: 'Regina was a British Catuvellauni woman. Once enslaved, she was freed (a liberta) and married Barates from Palmyra in Syria.',
    originId: 'brit_syria',
    originLabel: 'Southern British Catuvellauni Tribe and Palmyra (Syria)',
    explain:
      'Matched! Freed British woman Regina married Barates from Palmyra in Syria and lived in the vicus outside Arbeia Fort (c. AD 160–200).',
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

  const { previewAll, requestedRoom } = parseEscapePreviewParams({
    cover: 'cover',
    prologue: 'prologue',
    '1': 'stage1', stage1: 'stage1',
    '2': 'stage2', stage2: 'stage2',
    '3': 'stage3', stage3: 'stage3',
    '4': 'stage4', stage4: 'stage4',
    '5': 'stage5', stage5: 'stage5',
    debrief: 'stage5',
    epilogue: 'epilogue',
  });

  const SCENE_BY_STEP = {
    cover: 'hadrian_wind',
    prologue: 'hadrian_wind',
    stage1: 'hadrian_wind',
    stage2: 'roman_scripts',
    stage3: 'fort_hearth',
    stage4: 'empire_wall',
    stage5: 'vindolanda_finale',
    epilogue: 'vindolanda_finale',
  };

  const DOORWAY_PULL = {
    stage1: { next: 'stage2', line: 'Opening the wet clay ditch — unrolling Claudia Severa’s wooden letter…' },
    stage2: { next: 'stage3', line: 'Letter decoded — stepping into the chilly winter supply hut…' },
    stage3: { next: 'stage4', line: 'Kit packed — tracing soldiers & families across the Roman Empire…' },
    stage4: { next: 'stage5', line: 'All voices mapped — opening your Frontier Case Report…' },
  };

  const mountCfg = normalizeMountOpts(opts, legacyCtx);
  const sound = createSoundAndSpeechController();
  const ambience = createEscapeRoomAmbience();
  const cinemaVoice = createEscapeCinemaVoicePlayer();
  const STAGE_AUDIO_GUIDES = {
    stage1: {
      clip: 'vindolanda_stage_1',
      script:
        'Wind sweeps across northern Britain around A.D. one hundred—even before stone Hadrian’s Wall stood here. Inside timber-and-turf Vindolanda Fort, soldiers baked bread, bathed outside the walls, and dropped scraps into wet clay ditches. Inspect every building!',
    },
    stage2: {
      clip: 'vindolanda_stage_2',
      script:
        'Hold your breath—this wafer-thin sliver of birch wood is almost two thousand years old! Two different Roman writers inked this birthday invitation from Claudia Severa to Sulpicia Lepidina. Piece the four strips together and spot Claudia’s own handwriting.',
    },
    stage3: {
      clip: 'vindolanda_stage_3',
      script:
        'Winter rain is lashing the northern frontier, and the fort quartermaster needs a supply parcel packed. Look carefully at all six items on the bench—four belong in an A.D. one hundred northern fort, while two are clever decoys!',
    },
    stage4: {
      clip: 'vindolanda_stage_4',
      script:
        'Roman Britain’s northern wall was never guarded by soldiers from Rome alone. Auxiliary regiments and their families travelled here from across Europe, the Middle East, and North Africa. Read each frontier clue and match every person to their homeland.',
    },
    stage5: {
      clip: 'vindolanda_stage_5',
      script:
        'Outstanding detective work at Vindolanda! Wet, oxygen-free mud preserved everyday voices that stone monuments never record—from birthday greetings to families from three continents. Complete your final Frontier Dispatch to claim your certificate!',
    },
  };

  let activeGuideStage = '';
  let cinemaAdvanceTimer = null;
  const lastCompleteMap = {};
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
    s1Scored: false,

    // Stage 2: Split Birch-Wood Letter Reassembly + Autograph Detective (Tab. Vindol. 291)
    activePassageIdx: 0,
    decodedPassages: new Set(),
    wrongPassageChoice: '',
    tabletSlots: ['', '', '', ''],
    tabletActiveSlot: 0,
    tabletOrderSolved: false,
    tabletOrderScored: false,
    tabletHandFound: false,
    tabletFeedback: '',
    tabletFeedbackWrong: false,

    // Stage 3: 4-Slot Wooden Supply Crate (4 Authentic + 2 Decoys)
    packedKit: new Set(),
    mythSpotted: false,
    selectedKitId: 'socks',
    crateItems: new Set(),
    crateSealed: false,
    crateScored: false,
    crateFeedback: '',
    crateFeedbackWrong: false,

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
    state.s1Scored = Boolean(saved.s1Scored);
    if (typeof saved.activePassageIdx === 'number') state.activePassageIdx = saved.activePassageIdx;
    if (Array.isArray(saved.decodedPassages)) state.decodedPassages = new Set(saved.decodedPassages);
    if (Array.isArray(saved.tabletSlots) && saved.tabletSlots.length === 4) {
      state.tabletSlots = [...saved.tabletSlots];
    }
    if (typeof saved.tabletActiveSlot === 'number') state.tabletActiveSlot = saved.tabletActiveSlot;
    state.tabletOrderSolved = Boolean(saved.tabletOrderSolved);
    state.tabletOrderScored = Boolean(saved.tabletOrderScored);
    state.tabletHandFound = Boolean(saved.tabletHandFound);
    if (Array.isArray(saved.packedKit)) state.packedKit = new Set(saved.packedKit);
    state.mythSpotted = Boolean(saved.mythSpotted);
    if (typeof saved.selectedKitId === 'string') state.selectedKitId = saved.selectedKitId;
    if (Array.isArray(saved.crateItems)) state.crateItems = new Set(saved.crateItems);
    state.crateSealed = Boolean(saved.crateSealed);
    state.crateScored = Boolean(saved.crateScored);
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
      s1Scored: state.s1Scored,
      activePassageIdx: state.activePassageIdx,
      decodedPassages: [...state.decodedPassages],
      tabletSlots: state.tabletSlots,
      tabletActiveSlot: state.tabletActiveSlot,
      tabletOrderSolved: state.tabletOrderSolved,
      tabletOrderScored: state.tabletOrderScored,
      tabletHandFound: state.tabletHandFound,
      packedKit: [...state.packedKit],
      mythSpotted: state.mythSpotted,
      selectedKitId: state.selectedKitId,
      crateItems: [...state.crateItems],
      crateSealed: state.crateSealed,
      crateScored: state.crateScored,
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

  function updateGuideButtonsOnly() {
    if (!shellEl) return;
    shellEl.querySelectorAll('[data-stage-guide]').forEach((btn) => {
      const sid = btn.getAttribute('data-stage-guide');
      const playing = activeGuideStage === sid && !sound.muted;
      btn.classList.toggle('is-playing', playing);
      btn.setAttribute('aria-pressed', String(playing));
      btn.textContent = playing ? '⏹ Stop Stage Guide' : '🎧 Listen to Stage Guide';
    });
  }

  function stopStageGuide() {
    activeGuideStage = '';
    ambience.setDucked(false);
    cinemaVoice.stop();
    updateGuideButtonsOnly();
  }

  function toggleStageGuide(stageId) {
    const g = STAGE_AUDIO_GUIDES[stageId];
    if (!g) return;
    if (activeGuideStage === stageId && !sound.muted) {
      stopStageGuide();
      return;
    }
    if (sound.muted) {
      sound.toggleMute('');
      cinemaVoice.setMuted(false);
      ambience.setMuted(false);
      ambience.unlock();
      ambience.setScene(SCENE_BY_STEP[state.step] ?? null);
    }
    clearCinemaTimer();
    activeGuideStage = stageId;
    ambience.unlock();
    ambience.setDucked(true);
    updateGuideButtonsOnly();
    cinemaVoice.play(g.clip, {
      onEnded: () => {
        if (activeGuideStage === stageId) {
          activeGuideStage = '';
          ambience.setDucked(false);
          updateGuideButtonsOnly();
        }
      },
      onError: () => {
        if (activeGuideStage === stageId) {
          activeGuideStage = '';
          ambience.setDucked(false);
          updateGuideButtonsOnly();
        }
      },
    });
  }

  function say(icon, speaker, quote, autoRead = false) {
    state.speakerIcon = icon;
    state.speakerName = speaker;
    state.speechText = quote;
    if (autoRead) {
      activeGuideStage = '';
      ambience.setDucked(false);
      cinemaVoice.stop();
      sound.speak(quote);
    }
  }

  function isStageComplete(stepId) {
    if (stepId === 'stage1') return state.fortZonesFound.size >= 4 && state.stage1Check === 'correct';
    if (stepId === 'stage2') return state.tabletOrderSolved && state.tabletHandFound;
    if (stepId === 'stage3') return state.crateSealed;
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

  function canAutoPush() {
    return (
      !unmounted &&
      !previewAll &&
      !state.autoPushPaused &&
      !shellEl?.classList.contains('hh-er-bda-mode')
    );
  }

  function clearCinemaTimer() {
    if (cinemaAdvanceTimer) {
      clearTimeout(cinemaAdvanceTimer);
      cinemaAdvanceTimer = null;
    }
  }

  const doorPush = createDoorwayPushController({
    durationMs: 3200,
    canAutoPush,
    onAdvance: (nextStep) => {
      if (!unmounted) goToStep(nextStep);
    },
  });

  function checkStageFreshUnlock(stageId) {
    if (!DOORWAY_PULL[stageId]) return;
    if (isStageComplete(stageId)) {
      if (!lastCompleteMap[stageId] && state.step === stageId) {
        lastCompleteMap[stageId] = true;
        ambience.playSfx('door_rumble');
        doorPush.trigger(DOORWAY_PULL[stageId].next, DOORWAY_PULL[stageId].line);
      }
    }
  }

  function playVinCinemaClip(kind, idx) {
    const prefix = kind === 'epilogue' ? 'vindolanda_end' : 'vindolanda_pro';
    const maxLen = kind === 'epilogue' ? VINDOLANDA_EPILOGUE.length : VINDOLANDA_PROLOGUE.length;
    clearCinemaTimer();
    ambience.setDucked(true);
    cinemaVoice.play(`${prefix}_${idx + 1}`, () => {
      ambience.setDucked(false);
      if (!canAutoPush() || state.step !== kind) return;
      cinemaAdvanceTimer = setTimeout(() => {
        cinemaAdvanceTimer = null;
        if (!canAutoPush() || state.step !== kind) return;
        if (idx < maxLen - 1) {
          state.cinemaIdx = idx + 1;
          render(false);
          playVinCinemaClip(kind, state.cinemaIdx);
        } else {
          goToStep(kind === 'prologue' ? 'stage1' : 'stage5');
        }
      }, 1400);
    });
  }

  function renderTaskCalloutHTML(stepId, instructionText, nextStepId, nextLabel) {
    if (isStageComplete(stepId)) {
      if (nextStepId && DOORWAY_PULL[stepId]) {
        const ps = doorPush.getState();
        const active = ps.active && ps.targetStep === nextStepId;
        return renderDoorwayPushBannerHTML({
          active,
          line: DOORWAY_PULL[stepId].line,
          continueLabel: `${nextLabel} →`,
          continueClass: 'ks2lab-unlock-btn',
          continueAttrs: `data-step-go="${nextStepId}"`,
          stayAttrs: 'data-hh-cancel-push="1"',
        });
      }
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
      state.tabletSlots = [...TABLET_ORDER_TARGET];
      state.tabletOrderSolved = true;
      state.tabletHandFound = true;
      state.tabletFeedback = '✓ Birch-wood letter assembled and Claudia’s handwriting spotted!';
      state.tabletFeedbackWrong = false;
      state.wrongPassageChoice = '';
      say('💌', 'Dr Hannah Ross • Frontier Guide', 'Claudia Severa’s birthday tablet is assembled and decoded in full!');
    } else if (stageId === 'stage3') {
      state.crateItems.clear();
      KIT_ITEMS.forEach((k) => {
        if (k.authentic) {
          state.packedKit.add(k.id);
          state.crateItems.add(k.id);
        }
      });
      state.crateSealed = true;
      state.mythSpotted = true;
      state.crateFeedback = '✓ Crate sealed with all 4 genuine winter supplies from Tab. Vindol. 346!';
      state.crateFeedbackWrong = false;
      say('🧵', 'Dr Hannah Ross • Frontier Guide', 'Warm winter kit sealed — both unsuitable decoys left behind!');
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
      stageMode: 'ks2',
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
    doorPush.clear();
    clearCinemaTimer();
    stopStageGuide();
    sound.stopSpeech();
    cooldown.reset();
    state.step = nextStep;
    state.resetArmed = false;
    ambience.setScene(SCENE_BY_STEP[nextStep] ?? null);

    if (VINDOLANDA_HINTS[nextStep]) {
      hints.enterStage(nextStep, VINDOLANDA_HINTS[nextStep].label);
      lastCompleteMap[nextStep] = isStageComplete(nextStep);
      if (isStageComplete(nextStep)) hints.markSolved(nextStep);
    }

    if (nextStep === 'prologue' || nextStep === 'epilogue') {
      const idx = state.cinemaIdx || 0;
      save();
      render(true);
      playVinCinemaClip(nextStep, idx);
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
        'Check all 6 items! Load the 4 real winter supplies into the crate and leave the 2 wrong decoys out.',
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
    doorPush.clear();
    clearCinemaTimer();
    stopStageGuide();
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
    state.s1Scored = false;
    state.activePassageIdx = 0;
    state.decodedPassages.clear();
    state.wrongPassageChoice = '';
    state.tabletSlots = ['', '', '', ''];
    state.tabletActiveSlot = 0;
    state.tabletOrderSolved = false;
    state.tabletOrderScored = false;
    state.tabletHandFound = false;
    state.tabletFeedback = '';
    state.tabletFeedbackWrong = false;
    state.packedKit.clear();
    state.mythSpotted = false;
    state.selectedKitId = 'socks';
    state.crateItems.clear();
    state.crateSealed = false;
    state.crateScored = false;
    state.crateFeedback = '';
    state.crateFeedbackWrong = false;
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
    ambience.setScene(SCENE_BY_STEP.cover);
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
        alt: 'Rows of raised Roman stone hypocaust pilae pillars supporting a heated room floor at Chedworth Roman Villa',
        cartouche: '2. HORREUM (GRANARY) • PHOTO: CHEDWORTH HYPOCAUST PILAE',
        caption: 'Vindolanda granaries (horrea) used cold-air dwarf walls to keep grain dry. (Photo shows raised stone pilae from a heated room at Chedworth Roman Villa, where hot furnace air flowed under floors!)',
      },
      bathhouse: {
        src: ASSETS.baths,
        alt: 'Steaming mineral pool surrounded by colonnaded arches at the Roman Baths, Aquae Sulis (Bath) — illustrative Roman Britain parallel',
        cartouche: '3. ROMAN BATHHOUSE (THERMAE) • PARALLEL: AQUAE SULIS (BATH)',
        caption: 'Frontier bathhouses were built outside fort walls to cut fire risk. (Photo shows the larger spa baths at Aquae Sulis / Bath as a Roman Britain parallel.)',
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
        <div class="ks2lab-kit-case-head">
          <strong>ROMAN FRONTIER CURATORIAL CASE • TAB. VINDOL. 346 (AD 97–407 PARALLELS)</strong>
          <span class="ks2lab-kit-case-status ${state.mythSpotted ? 'is-ok' : ''}">${state.packedKit.size}/4 Packed${state.mythSpotted ? ' • ✓ Myth Checked' : ''}</span>
        </div>
        <div class="ks2lab-kit-banner-row">
          <div class="ks2lab-kit-plate">
            <img src="${ASSETS.pepperPot}" alt="Roman silver pepper pot shaped like an empress from the Hoxne Hoard (c. AD 407)" class="archival-image" />
            <span>${state.crateSealed ? 'Silver Pepper Pot (c. AD 407)' : 'Hoxne Spice Pot (c. AD 407)'}</span>
          </div>
          <div class="ks2lab-kit-plate">
            <img src="${ASSETS.enamelledCup}" alt="Enamelled Roman bronze cup naming forts along Hadrian's Wall" class="archival-image" />
            <span>Wall Souvenir Cup (c. AD 130s)</span>
          </div>
          <div class="ks2lab-kit-plate">
            <img src="${ASSETS.armour}" alt="Replica Roman legionary iron strip armour (lorica segmentata) — illustrative parallel alongside auxiliary soldiers" class="archival-image" />
            <span>Legionary Armour (Parallel)</span>
          </div>
        </div>
        <div class="ks2lab-specimen-grid">
          ${cards
            .map((c, idx) => {
              const packed = state.crateSealed && state.packedKit.has(c.id);
              return `<div class="ks2lab-specimen-card ${packed ? 'is-packed' : ''}">
                        <strong>${packed ? `✓ ${c.name}` : `Archive Record #${idx + 1}`}</strong>
                        <small>${packed ? c.sub : 'Seal the winter crate to verify'}</small>
                      </div>`;
            })
            .join('')}
        </div>
      </div>
    `;
  }

  function renderEmpireFrontierSVG() {
    const { wallWest, wallEast, vindolanda, catuvellauni, batavia, syria, mauretania, rome } =
      VINDOLANDA_EMPIRE_GIS.points;
    const hitBat = state.matchedProfiles.has('batavian');
    const hitSyr = state.matchedProfiles.has('hamian');
    const hitAfr = state.matchedProfiles.has('moors');
    const hitReg = state.matchedProfiles.has('regina');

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

        <!-- Provincial journey arcs converging on Vindolanda (glow gold when matched!) -->
        <g fill="none" stroke-linecap="round" pointer-events="none">
          <path d="M ${batavia[0]},${batavia[1]} Q 214,98 ${vindolanda[0]},${vindolanda[1]}" stroke="${hitBat ? '#facc15' : '#38bdf8'}" stroke-width="${hitBat ? '3.4' : '2'}" stroke-dasharray="${hitBat ? 'none' : '5 3'}" />
          <path d="M ${syria[0]},${syria[1]} Q 396,196 ${vindolanda[0]},${vindolanda[1]}" stroke="${hitSyr ? '#facc15' : '#e89448'}" stroke-width="${hitSyr ? '3.4' : '2'}" stroke-dasharray="${hitSyr ? 'none' : '6 4'}" />
          <path d="M ${mauretania[0]},${mauretania[1]} Q 108,210 ${vindolanda[0]},${vindolanda[1]}" stroke="${hitAfr ? '#facc15' : '#5bc48a'}" stroke-width="${hitAfr ? '3.4' : '2'}" stroke-dasharray="${hitAfr ? 'none' : '6 4'}" />
          <path d="M ${catuvellauni[0]},${catuvellauni[1]} L ${vindolanda[0]},${vindolanda[1]}" stroke="${hitReg ? '#facc15' : '#e8a1bd'}" stroke-width="${hitReg ? '3.4' : '1.8'}" stroke-dasharray="${hitReg ? 'none' : '4 3'}" />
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
        <circle cx="${batavia[0]}" cy="${batavia[1]}" r="${hitBat ? '7.5' : '5.5'}" fill="${hitBat ? '#facc15' : '#0284c7'}" stroke="${hitBat ? '#1c1917' : '#f5e3b3'}" stroke-width="1.6" />
        <g transform="translate(${batavia[0] + 10}, ${batavia[1] - 9})" pointer-events="none">
          <rect width="142" height="18" rx="3" fill="${hitBat ? '#064e3b' : '#121822'}" fill-opacity="0.95" stroke="${hitBat ? '#facc15' : '#38bdf8'}" stroke-width="${hitBat ? '1.6' : '1'}" />
          <text x="71" y="12" text-anchor="middle" fill="${hitBat ? '#fef08a' : '#e0f2fe'}" font-family="Georgia, serif" font-size="8.2" font-weight="700">${hitBat ? '✓ ' : ''}Batavia (Lower Rhine)</text>
        </g>

        <circle cx="${catuvellauni[0]}" cy="${catuvellauni[1]}" r="${hitReg ? '7.2' : '5.2'}" fill="${hitReg ? '#facc15' : '#be185d'}" stroke="${hitReg ? '#1c1917' : '#f5e3b3'}" stroke-width="1.6" />
        <g transform="translate(${catuvellauni[0] - 134}, ${catuvellauni[1] + 8})" pointer-events="none">
          <rect width="152" height="18" rx="3" fill="${hitReg ? '#064e3b' : '#121822'}" fill-opacity="0.95" stroke="${hitReg ? '#facc15' : '#e8a1bd'}" stroke-width="${hitReg ? '1.6' : '1'}" />
          <text x="76" y="12" text-anchor="middle" fill="${hitReg ? '#fef08a' : '#fce7f3'}" font-family="Georgia, serif" font-size="8.1" font-weight="700">${hitReg ? '✓ ' : ''}Catuvellauni (S. Britain)</text>
        </g>

        <circle cx="${syria[0]}" cy="${syria[1]}" r="${hitSyr ? '7.5' : '5.8'}" fill="${hitSyr ? '#facc15' : '#c2410c'}" stroke="${hitSyr ? '#1c1917' : '#f5e3b3'}" stroke-width="1.6" />
        <g transform="translate(${syria[0] - 122}, ${syria[1] + 11})" pointer-events="none">
          <rect width="156" height="18" rx="3" fill="${hitSyr ? '#064e3b' : '#121822'}" fill-opacity="0.95" stroke="${hitSyr ? '#facc15' : '#e89448'}" stroke-width="${hitSyr ? '1.6' : '1'}" />
          <text x="78" y="12" text-anchor="middle" fill="${hitSyr ? '#fef08a' : '#ffedd5'}" font-family="Georgia, serif" font-size="8.2" font-weight="700">${hitSyr ? '✓ ' : ''}Hama &amp; Palmyra (Syria)</text>
        </g>

        <circle cx="${mauretania[0]}" cy="${mauretania[1]}" r="${hitAfr ? '7.5' : '5.8'}" fill="${hitAfr ? '#facc15' : '#15803d'}" stroke="${hitAfr ? '#1c1917' : '#f5e3b3'}" stroke-width="1.6" />
        <g transform="translate(${mauretania[0] - 62}, ${mauretania[1] + 11})" pointer-events="none">
          <rect width="154" height="18" rx="3" fill="${hitAfr ? '#064e3b' : '#121822'}" fill-opacity="0.95" stroke="${hitAfr ? '#facc15' : '#5bc48a'}" stroke-width="${hitAfr ? '1.6' : '1'}" />
          <text x="77" y="12" text-anchor="middle" fill="${hitAfr ? '#fef08a' : '#dcfce7'}" font-family="Georgia, serif" font-size="8.2" font-weight="700">${hitAfr ? '✓ ' : ''}Mauretania (N. Africa)</text>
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
    const guide = STAGE_AUDIO_GUIDES[state.step] || null;
    const isPlaying = Boolean(guide && activeGuideStage === state.step && !sound.muted);
    return `
      <div class="ks2lab-speaker-badge" aria-hidden="true">${state.speakerIcon}</div>
      <div class="ks2lab-speech-content">
        <div class="ks2lab-speech-meta">
          <span class="ks2lab-speaker-name">${state.speakerName}</span>
          ${
            guide
              ? `<button type="button" class="ks2lab-guide-btn ${isPlaying ? 'is-playing' : ''}" data-stage-guide="${state.step}" aria-pressed="${isPlaying}">
                   ${isPlaying ? '⏹ Stop Stage Guide' : '🎧 Listen to Stage Guide'}
                 </button>`
              : ''
          }
        </div>
        <p class="ks2lab-speech-quote">“${state.speechText}”</p>
        ${
          guide
            ? `<details class="ks2lab-guide-script">
                 <summary>Read audio script</summary>
                 <p>${guide.script}</p>
               </details>`
            : ''
        }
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
              <h2 class="ks2lab-hero-title">Ink on the Frontier: Vindolanda Roman Postbag Lab</h2>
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
                  ${state.stage1Check === 'correct' ? '✓ ' : ''}Pillars kept wheat dry and mouse-free, while outside baths lowered fire risk.
                </button>
                <button type="button" class="ks2lab-opt-btn ${state.stage1Check === 'wrong' ? 'is-wrong' : ''}" data-s1-check="wrong">
                  ${state.stage1Check === 'wrong' ? '✗ ' : ''}Roman laws banned soldiers from eating wheat bread or washing in Britain.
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
      const usedSet = new Set(state.tabletSlots.filter(Boolean));
      const allPlaced = state.tabletSlots.every(Boolean);
      const getStrip = (id) => TABLET_STRIPS.find((s) => s.id === id);
      const slotLabels = ['Line 1 • Greeting', 'Line 2 • Birthday Date', 'Line 3 • Warm Message', 'Line 4 • Personal Farewell'];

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
              state.tabletOrderSolved
                ? 'Part B: Tap the ONE birch strip written in Claudia Severa’s OWN handwriting to finish Stage 2!'
                : 'Part A: Piece the 4 torn birch-wood strips of Tab. Vindol. 291 into reading order, then check the order!',
              'stage3',
              'Next: Soldier’s Kit',
            )}
            <div class="ks2lab-card">
              <span class="ks2lab-card-kicker">CLASSROOM STRIP RECONSTRUCTION OF TAB. VINDOL. 291 (c. AD 100)</span>
              <h3 class="ks2lab-card-title">Rebuild Claudia Severa’s Birthday Letter</h3>
              <p class="ks2lab-card-prose">
                Tap a strip from the tray (or drag it) into the highlighted wooden line. Use <strong>▲ / ▼</strong> to swap order!
              </p>

              <div class="ks2lab-strata-stack" role="group" aria-label="Four birch-wood letter lines">
                ${slotLabels
                  .map((lbl, sIdx) => {
                    const id = state.tabletSlots[sIdx];
                    const strip = getStrip(id);
                    const isAct = !state.tabletOrderSolved && state.tabletActiveSlot === sIdx;
                    const cls = state.tabletOrderSolved ? 'is-locked' : id ? 'is-filled' : isAct ? 'is-active' : '';
                    return `
                      <div class="ks2lab-strata-slot ks2lab-birch-slot ${cls}" data-strip-slot="${sIdx}">
                        <button type="button" class="ks2lab-strata-slot-btn" data-strip-slot="${sIdx}" ${state.tabletOrderSolved ? 'disabled' : ''}>
                          <small>${lbl}</small>
                          ${
                            strip
                              ? `<span>${state.tabletOrderSolved ? '✓ ' : ''}<em>${strip.latin}</em></span>
                                 <span class="ks2lab-birch-mean">${strip.meaning}</span>`
                              : `<span>${isAct ? 'Tap a birch strip below…' : '(Empty line)'}</span>`
                          }
                        </button>
                        ${
                          !state.tabletOrderSolved && id
                            ? `<div class="ks2lab-move-col">
                                 <button type="button" class="ks2lab-move-btn" data-strip-move="${sIdx}:-1" ${sIdx === 0 ? 'disabled' : ''} aria-label="Move strip earlier">▲</button>
                                 <button type="button" class="ks2lab-move-btn" data-strip-move="${sIdx}:1" ${sIdx === 3 ? 'disabled' : ''} aria-label="Move strip later">▼</button>
                               </div>`
                            : ''
                        }
                      </div>
                    `;
                  })
                  .join('')}
              </div>

              ${
                !state.tabletOrderSolved
                  ? `
                  <div class="ks2lab-strata-tray" role="group" aria-label="Scrambled birch-wood letter strips">
                    ${TABLET_STRIPS.map((s) => {
                      const used = usedSet.has(s.id);
                      return `<button type="button" class="ks2lab-strata-chip ks2lab-birch-chip ${used ? 'is-used' : ''}" data-strip-pick="${s.id}" draggable="true">${used ? '● ' : '+ '}${s.meaning}</button>`;
                    }).join('')}
                  </div>
                  <button type="button" class="ks2lab-cta-primary" id="vin-check-tablet-btn" style="margin-top:9px;" ${allPlaced ? '' : 'disabled'}>
                    Check Birch Letter Order
                  </button>
                `
                  : `
                  <div class="ks2lab-detail-box" style="margin-top:10px;border-left-color:${state.tabletHandFound ? '#22c55e' : '#fbbf24'};">
                    <h4 class="ks2lab-detail-title">Part B • Handwriting Detective</h4>
                    <p class="ks2lab-detail-text">A professional scribe wrote most of this invitation — tap the <strong>ONE strip</strong> written in <strong>Claudia Severa’s own handwriting</strong>:</p>
                    <div class="ks2lab-opt-stack" style="margin-top:7px;">
                      ${TABLET_ORDER_TARGET.map((id, lineIdx) => {
                        const s = getStrip(id);
                        const isRight = state.tabletHandFound && s.author === 'claudia';
                        return `<button type="button" class="ks2lab-opt-btn ${isRight ? 'is-correct' : ''}" data-hand-pick="${s.id}" ${state.tabletHandFound ? 'disabled' : ''}>${isRight ? '✓ ' : ''}<strong>Line ${lineIdx + 1}:</strong> ${s.meaning}</button>`;
                      }).join('')}
                    </div>
                  </div>
                `
              }
              ${
                state.tabletFeedback && !cooldown.isCoolingDown()
                  ? `<p class="ks2lab-quiz-feedback" style="border-left:3px solid ${state.tabletFeedbackWrong ? '#ef4444' : '#22c55e'};">${state.tabletFeedback}</p>`
                  : ''
              }
            </div>
            <div id="ks2-vin-cooldown-slot"></div>
            <div id="ks2-vin-hint-slot">${renderHintSlotHTML('stage2')}</div>
          </div>
        </div>
      `;
    }

    if (state.step === 'stage3') {
      const selItem = KIT_ITEMS.find((k) => k.id === state.selectedKitId) || KIT_ITEMS[0];
      const crateSize = state.crateItems.size;
      const itemById = (id) => KIT_ITEMS.find((k) => k.id === id);

      return `
        <div class="ks2lab-workspace">
          <div class="ks2lab-visual-col">
            <div class="ks2lab-svg-frame">${renderKitBagSVG()}</div>
            <div class="ks2lab-plate-card">
              <div class="ks2lab-plate-frame">
                <img src="${ASSETS.pepperPot}" alt="Roman silver gilt Empress pepper pot from the Hoxne Hoard illustrating luxury spice trade into Roman Britain" class="archival-image" />
              </div>
              <div>
                <div class="ks2lab-plate-kicker">${
                  state.crateSealed
                    ? 'Roman Luxury Trade • Imported Black Pepper'
                    : 'Roman Empire Trade • Hoxne Silver Container (c. AD 407)'
                }</div>
                <p class="ks2lab-plate-caption">${
                  state.crateSealed
                    ? 'Alongside warm woollen socks, Vindolanda tablets record an officer buying pepper shipped across the Empire—like the spices held in this Roman silver pepper pot!'
                    : 'Roman frontier forts stayed linked to long-distance Empire trade routes—carrying rare dried spices, grain, and winter supplies all the way to northern Britain.'
                }</p>
              </div>
            </div>
          </div>

          <div class="ks2lab-panel-col">
            ${renderTaskCalloutHTML(
              'stage3',
              'Load exactly 4 genuine winter supplies into the wooden crate (leave BOTH decoys out!), then press Seal & Dispatch Winter Crate.',
              'stage4',
              'Next: Empire Voices',
            )}
            <div class="ks2lab-card">
              <span class="ks2lab-card-kicker">Stage 3 of 5 • 4-Slot Supply Crate (${state.crateSealed ? 'SEALED ✓' : `${crateSize}/4 Packed`})</span>
              <h3 class="ks2lab-card-title">Pack a Chilly Frontier Soldier’s Parcel</h3>
              <p class="ks2lab-card-prose">
                Tap any of the 6 items below to add or remove it from the <strong>4-slot crate</strong>. Two items are wrong for AD 100 northern Britain!
              </p>

              <div class="ks2lab-crate-slots" aria-label="4-slot winter supply crate">
                ${[0, 1, 2, 3]
                  .map((i) => {
                    const id = [...state.crateItems][i];
                    const it = id ? itemById(id) : null;
                    return `<div class="ks2lab-crate-slot ${state.crateSealed ? 'is-sealed' : it ? 'is-filled' : ''}">${it ? `${state.crateSealed ? '✓ ' : ''}${it.icon} ${it.name.split('(')[0].trim()}` : `Slot ${i + 1} (Empty)`}</div>`;
                  })
                  .join('')}
              </div>

              <div class="ks2lab-sim-steps">
                ${KIT_ITEMS.map((item) => {
                  const inCrate = state.crateItems.has(item.id);
                  const cls = state.crateSealed ? (item.authentic ? 'is-done' : '') : inCrate ? 'is-active' : '';
                  return `
                    <button type="button" class="ks2lab-sim-btn ${cls}" data-kit-pick="${item.id}" ${state.crateSealed ? 'disabled' : ''}>
                      <span>${item.icon} ${item.name}</span>
                      <span>${state.crateSealed ? (item.authentic ? '✓ Sealed' : '✗ Left Out') : inCrate ? '● In Crate' : '+ Add'}</span>
                    </button>
                  `;
                }).join('')}
              </div>

              ${
                !state.crateSealed
                  ? `<button type="button" class="ks2lab-cta-primary" id="vin-seal-crate-btn" style="margin-top:9px;" ${crateSize === 4 ? '' : 'disabled'}>
                       Seal &amp; Dispatch Winter Crate (${crateSize}/4)
                     </button>`
                  : `<p class="ks2lab-quiz-feedback" style="border-left:3px solid #22c55e;">✓ ${state.crateFeedback || 'Winter parcel sealed! Socks, sandals, underpants, and pepper are ready for Hadrian’s Wall.'}</p>`
              }
              ${
                state.crateFeedback && !state.crateSealed && !cooldown.isCoolingDown()
                  ? `<p class="ks2lab-quiz-feedback" style="border-left:3px solid #ef4444;">${state.crateFeedback}</p>`
                  : ''
              }

              <div class="ks2lab-detail-box" style="margin-top:8px;">
                <h4 class="ks2lab-detail-title">${selItem.icon} ${selItem.name}</h4>
                <p class="ks2lab-detail-text">${selItem.detail}</p>
              </div>
            </div>
            <div id="ks2-vin-cooldown-slot"></div>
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
                <p class="ks2lab-plate-caption">Carved at Arbeia (South Shields) in both Latin and Syrian script. Barates of Palmyra made it for his British Catuvellauni wife, Regina.</p>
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
                Soldiers from across the Roman Empire (${renderGlossaryTermHTML('auxiliary', 'Soldiers from across the Roman Empire who guarded the borders.')} troops) made up each fort’s ${renderGlossaryTermHTML('garrison', 'The group of soldiers who live in and guard a fort.')}. Families also lived right outside the gate in busy ${renderGlossaryTermHTML('vicus', 'A town of families and shops just outside a Roman fort gate.')} towns!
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
    if (state.step === 'prologue') {
      statusMsg = '<strong>Opening Story</strong> • Hadrian’s Wall Frontier, c. AD 100';
    } else if (state.step === 'epilogue') {
      statusMsg = '<strong>Final Reveal</strong> • Voices saved beneath the northern mud';
    } else if (state.step === 'stage1') {
      statusMsg = curDone
        ? '<strong>✓ Stage 1 Complete!</strong> Fort layout verified'
        : `<strong>Stage 1 of 5</strong> • Inspect ${state.fortZonesFound.size}/4 fort zones + Quick Check`;
    } else if (state.step === 'stage2') {
      statusMsg = curDone
        ? '<strong>✓ Stage 2 Complete!</strong> Tablet 291 assembled'
        : `<strong>Stage 2 of 5</strong> • Order ${state.tabletOrderSolved ? '✓' : 'open'} • Handwriting ${state.tabletHandFound ? '✓' : 'open'}`;
    } else if (state.step === 'stage3') {
      statusMsg = curDone
        ? '<strong>✓ Stage 3 Complete!</strong> Winter crate sealed'
        : `<strong>Stage 3 of 5</strong> • Crate ${state.crateItems.size}/4 items`;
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
          ? `<button type="button" class="ks2lab-nav-btn ${curDone ? 'is-primary' : ''}" data-step-go="${state.step === 'cover' ? 'stage1' : next.id}">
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

  shellEl.addEventListener('dragstart', (e) => {
    const chip = e.target.closest('[data-strip-pick]');
    if (chip && e.dataTransfer) {
      e.dataTransfer.setData('text/plain', chip.getAttribute('data-strip-pick') || '');
      e.dataTransfer.effectAllowed = 'move';
    }
  });

  shellEl.addEventListener('dragover', (e) => {
    if (e.target.closest('[data-strip-slot]')) e.preventDefault();
  });

  shellEl.addEventListener('drop', (e) => {
    const slotEl = e.target.closest('[data-strip-slot]');
    if (!slotEl || state.tabletOrderSolved) return;
    e.preventDefault();
    const id = e.dataTransfer?.getData('text/plain');
    const sIdx = Number(slotEl.getAttribute('data-strip-slot'));
    if (!TABLET_STRIPS.some((s) => s.id === id) || Number.isNaN(sIdx)) return;
    const prevIdx = state.tabletSlots.indexOf(id);
    if (prevIdx >= 0) state.tabletSlots[prevIdx] = '';
    state.tabletSlots[sIdx] = id;
    const nextEmpty = state.tabletSlots.findIndex((x) => !x);
    if (nextEmpty >= 0) state.tabletActiveSlot = nextEmpty;
    sound.quill();
    save();
    render(false);
  });

  shellEl.addEventListener('click', (e) => {
    ambience.unlock();
    if (e.target.closest('[data-hh-cancel-push]')) {
      doorPush.cancel();
      render(false);
      return;
    }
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
      playVinCinemaClip(mode === 'epilogue' ? 'epilogue' : 'prologue', state.cinemaIdx);
      return;
    }

    const cDot = e.target.closest('[data-cinema-dot]');
    if (cDot) {
      state.cinemaIdx = Number(cDot.getAttribute('data-cinema-dot')) || 0;
      render(false);
      playVinCinemaClip(state.step === 'epilogue' ? 'epilogue' : 'prologue', state.cinemaIdx);
      return;
    }

    if (e.target.closest('[data-cinema-replay]')) {
      cinemaVoice.replay();
      return;
    }

    const guideBtn = e.target.closest('[data-stage-guide]');
    if (guideBtn) {
      toggleStageGuide(guideBtn.getAttribute('data-stage-guide'));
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
        ambience.setMuted(nowMuted);
        if (nowMuted) {
          activeGuideStage = '';
          ambience.setDucked(false);
        } else ambience.setScene(SCENE_BY_STEP[state.step] ?? null);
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
      if (isStageComplete('stage1')) {
        hints.markSolved('stage1');
        checkStageFreshUnlock('stage1');
      }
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
        if (!state.s1Scored) {
          state.s1Scored = true;
          addScore(15);
        }
        state.stage1Check = 'correct';
        cooldown.reset();
        if (isStageComplete('stage1')) {
          hints.markSolved('stage1');
          checkStageFreshUnlock('stage1');
        }
        sound.success();
        say(
          '🌾',
          'Optio Marcus • Composite Frontier Voice',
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

    // Stage 2: Split Birch-Wood Letter Controls (instant experimentation)
    const stripMoveBtn = e.target.closest('[data-strip-move]');
    if (stripMoveBtn && !state.tabletOrderSolved) {
      const [idxStr, dirStr] = (stripMoveBtn.getAttribute('data-strip-move') || '').split(':');
      const sIdx = Number(idxStr);
      const nextIdx = sIdx + Number(dirStr);
      if (sIdx >= 0 && sIdx < 4 && nextIdx >= 0 && nextIdx < 4) {
        const tmp = state.tabletSlots[nextIdx];
        state.tabletSlots[nextIdx] = state.tabletSlots[sIdx];
        state.tabletSlots[sIdx] = tmp;
        state.tabletActiveSlot = nextIdx;
        sound.quill();
        save();
        render(false);
      }
      return;
    }

    const stripSlotBtn = e.target.closest('[data-strip-slot]');
    if (stripSlotBtn && !state.tabletOrderSolved) {
      const sIdx = Number(stripSlotBtn.getAttribute('data-strip-slot'));
      if (!Number.isNaN(sIdx)) {
        if (state.tabletSlots[sIdx] && state.tabletActiveSlot === sIdx) {
          state.tabletSlots[sIdx] = '';
        }
        state.tabletActiveSlot = sIdx;
        sound.quill();
        save();
        render(false);
      }
      return;
    }

    const stripPickBtn = e.target.closest('[data-strip-pick]');
    if (stripPickBtn && !state.tabletOrderSolved) {
      const sid = stripPickBtn.getAttribute('data-strip-pick');
      if (!TABLET_STRIPS.some((s) => s.id === sid)) return;
      const existing = state.tabletSlots.indexOf(sid);
      if (existing >= 0) state.tabletSlots[existing] = '';
      state.tabletSlots[state.tabletActiveSlot] = sid;
      state.tabletFeedback = '';
      const nextEmpty = state.tabletSlots.findIndex((x) => !x);
      if (nextEmpty >= 0) state.tabletActiveSlot = nextEmpty;
      sound.quill();
      save();
      render(false);
      return;
    }

    if (e.target.closest('#vin-check-tablet-btn')) {
      if (cooldown.isCoolingDown() || state.tabletOrderSolved) return;
      if (!state.tabletSlots.every(Boolean)) return;
      const exact = TABLET_ORDER_TARGET.every((id, i) => state.tabletSlots[i] === id);
      if (exact) {
        state.tabletOrderSolved = true;
        TABLET_PASSAGES.forEach((p) => state.decodedPassages.add(p.id));
        state.tabletFeedback = '✓ Birch-wood letter assembled! Now complete Part B below.';
        state.tabletFeedbackWrong = false;
        if (!state.tabletOrderScored) {
          state.tabletOrderScored = true;
          addScore(20);
        }
        cooldown.reset();
        sound.success();
        say('💌', 'Claudia Severa • Order Verified!', 'Now find the ONE strip written in my own handwriting!', !sound.muted);
      } else {
        state.tabletFeedback = 'Start with who the letter is TO, then the 11 September birthday date, then greetings to Cerialis, and finish with Claudia’s farewell!';
        state.tabletFeedbackWrong = true;
        hints.recordWrongAttempt('stage2', 'Order: Greeting → 11 September Birthday → Cerialis → Farewell.');
        cooldown.trigger(state.tabletFeedback);
        sound.warn();
      }
      save();
      render(false);
      return;
    }

    const handBtn = e.target.closest('[data-hand-pick]');
    if (handBtn && state.tabletOrderSolved && !state.tabletHandFound) {
      if (cooldown.isCoolingDown()) return;
      const hid = handBtn.getAttribute('data-hand-pick');
      if (hid === 'hand') {
        state.tabletHandFound = true;
        state.tabletFeedback = '✓ Yes! That farewell holds the oldest surviving Latin handwriting by a woman in Britain!';
        state.tabletFeedbackWrong = false;
        addScore(15);
        cooldown.reset();
        sound.success();
        if (isStageComplete('stage2')) {
          hints.markSolved('stage2');
          checkStageFreshUnlock('stage2');
        }
        say('💌', 'Claudia Severa • Own Hand!', 'I picked up the pen myself to write my farewell!', !sound.muted);
      } else {
        state.tabletFeedback = 'A professional scribe wrote that line — look for the warm personal farewell at the very end!';
        state.tabletFeedbackWrong = true;
        hints.recordWrongAttempt('stage2', 'Claudia wrote the personal farewell in her own hand at the bottom right.');
        cooldown.trigger(state.tabletFeedback);
        sound.warn();
      }
      save();
      render(false);
      return;
    }

    // Stage 3: 4-Slot Wooden Supply Crate (instant toggle + seal verification)
    const kitEl = e.target.closest('[data-kit-pick]');
    if (kitEl && !state.crateSealed) {
      const kId = kitEl.getAttribute('data-kit-pick');
      const item = KIT_ITEMS.find((k) => k.id === kId);
      if (!item) return;
      state.selectedKitId = item.id;
      if (state.crateItems.has(kId)) {
        state.crateItems.delete(kId);
        state.crateFeedback = '';
        sound.click();
      } else if (state.crateItems.size < 4) {
        state.crateItems.add(kId);
        state.crateFeedback = '';
        sound.click();
      } else {
        state.crateFeedback = 'Crate holds 4 items — tap an item inside to remove it first!';
        state.crateFeedbackWrong = true;
        sound.warn();
      }
      save();
      render(false);
      return;
    }

    if (e.target.closest('#vin-seal-crate-btn')) {
      if (cooldown.isCoolingDown() || state.crateSealed || state.crateItems.size !== 4) return;
      const wrongInside = [...state.crateItems]
        .map((id) => KIT_ITEMS.find((k) => k.id === id))
        .filter((it) => it && !it.authentic);
      if (wrongInside.length === 0) {
        state.crateSealed = true;
        state.crateItems.forEach((id) => state.packedKit.add(id));
        state.mythSpotted = true;
        if (!state.crateScored) {
          state.crateScored = true;
          addScore(25);
        }
        state.crateFeedback = 'Crate sealed! Socks, sandals, underpants, and pepper match Tab. Vindol. 346 & frontier trade!';
        state.crateFeedbackWrong = false;
        cooldown.reset();
        sound.success();
        if (isStageComplete('stage3')) {
          hints.markSolved('stage3');
          checkStageFreshUnlock('stage3');
        }
        say('🧵', 'Optio Marcus • Parcel Sealed!', 'Warm layers and black pepper ready for Hadrian’s Wall!', !sound.muted);
      } else {
        const names = wrongInside.map((w) => w.name).join(' and ');
        state.crateFeedback = `Unpack ${names} — unsuitable for AD 100 northern Britain! Swap in the real winter supply.`;
        state.crateFeedbackWrong = true;
        hints.recordWrongAttempt('stage3', `Decoy packed in crate: ${names}`);
        cooldown.trigger(state.crateFeedback);
        sound.warn();
      }
      save();
      render(false);
      return;
    }

    // Stage 2: Tablet 291 Decoder (legacy fallback)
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
        if (isStageComplete('stage2')) {
          hints.markSolved('stage2');
          checkStageFreshUnlock('stage2');
        }
        sound.success();
        say('💌', 'Claudia Severa • Decoded!', passage.note, !sound.muted);
        const nextUnsolved = TABLET_PASSAGES.findIndex((p) => !state.decodedPassages.has(p.id));
        if (nextUnsolved !== -1) state.activePassageIdx = nextUnsolved;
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
        if (isStageComplete('stage4')) {
          hints.markSolved('stage4');
          checkStageFreshUnlock('stage4');
        }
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
    doorPush.destroy();
    clearCinemaTimer();
    activeGuideStage = '';
    if (disconnectObserver) {
      disconnectObserver.disconnect();
      disconnectObserver = null;
    }
    if (resetArmTimer) clearTimeout(resetArmTimer);
    if (hintTickTimer) clearInterval(hintTickTimer);
    cooldown.destroy();
    ambience.destroy();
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

  if (requestedRoom) state.step = requestedRoom;
  else if (previewAll && state.step === 'cover') state.step = 'stage1';
  cinemaVoice.bindHost(shellEl);
  ambience.setScene(SCENE_BY_STEP[state.step] ?? null);
  if (VINDOLANDA_HINTS[state.step]) {
    hints.enterStage(state.step, VINDOLANDA_HINTS[state.step].label);
    lastCompleteMap[state.step] = isStageComplete(state.step);
  }
  preloadStageAssets(state.step);
  render(false);

  return teardown;
}
