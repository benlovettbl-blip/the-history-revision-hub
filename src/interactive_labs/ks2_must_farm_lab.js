/**
 * EMBERS OVER THE FEN: The Must Farm Bronze Age Detective Lab (c. 900–850 BC)
 * Target Lesson Hook: `ks2_stone_to_iron_age:lesson_5:2` (Enquiry 5: "Britain's Pompeii" — Must Farm, c. 1200–800 BC)
 *
 * 5 Interactive Stages:
 *  - Stage 1: Step Inside the Stilted Roundhouse (4 roof/floor architectural zones)
 *  - Stage 2: The Sudden Fire and Waterlogged Time Capsule (3-phase preservation simulator + dry-soil comparison)
 *  - Stage 3: Excavate the Trench Grid (6-tile dig uncovering real Must Farm organic & bronze artefacts)
 *  - Stage 4: Trade Clues Sorter (Sort Must Farm finds into Local Fenland Craft vs Overseas Trade Networks)
 *  - Stage 5: Chief Archaeologist's Report and Junior Archaeologist Detective Certificate
 */

import './ks2_story_labs.css';
import { MUST_FARM_TRADE_GIS } from './ks2_ancient_atlas_paths.js';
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

const SESSION_KEY = 'hh_ks2_must_farm_lab_v1';
const UNIT_ID = 'ks2_stone_to_iron_age';
const LAB_ID = 'ks2_must_farm_lab';
const VERIFICATION_PHRASE = 'WET FENLAND MUD PRESERVED BRONZE AGE BRITAIN';

const ASSETS = {
  digSite: '/units/ks2_stone_to_iron_age/assets/must_farm_stilt_village_dig.jpg',
  roundhouse: '/units/ks2_stone_to_iron_age/assets/flag_fen_bronze_age_roundhouse.jpg',
  storagePot: '/units/ks2_stone_to_iron_age/assets/must_farm_charred_storage_pot.jpg',
  eelTrap: '/units/ks2_stone_to_iron_age/assets/must_farm_wicker_eel_trap.jpg',
  bronzeAxes: '/units/ks2_stone_to_iron_age/assets/flag_fen_bronze_axes_spearhead.jpg',
  doverBoat: '/units/ks2_stone_to_iron_age/assets/dover_bronze_age_oak_boat.jpg',
  causeway: '/units/ks2_stone_to_iron_age/assets/flag_fen_wetland_causeway.jpg',
  dryPottery: '/units/ks2_stone_to_iron_age/assets/bell_beaker_pottery_vessels.jpg',
  hearthInterior: '/units/ks2_stone_to_iron_age/assets/durrington_neolithic_house_interior.jpg',
};

const preloadStageAssets = createStageAssetPreloader({
  cover: [ASSETS.digSite, ASSETS.roundhouse],
  stage1: [ASSETS.roundhouse, ASSETS.storagePot],
  stage2: [ASSETS.storagePot, ASSETS.eelTrap, ASSETS.bronzeAxes],
  stage3: [ASSETS.eelTrap, ASSETS.bronzeAxes, ASSETS.doverBoat],
  stage4: [ASSETS.doverBoat, ASSETS.digSite],
  stage5: [ASSETS.digSite],
});

const STEPS = [
  { id: 'cover', short: '🔥 Cover', mob: 'Cover • Must Farm' },
  { id: 'prologue', short: '🎬 Opening', mob: '🎬 Opening' },
  { id: 'stage1', short: '1. Stilt House', mob: '1/5 Stilt House' },
  { id: 'stage2', short: '2. Wet Mud Seal', mob: '2/5 Wet Mud Seal' },
  { id: 'stage3', short: '3. Dig Trench', mob: '3/5 Dig Trench' },
  { id: 'stage4', short: '4. Trade Sorter', mob: '4/5 Trade Sorter' },
  { id: 'stage5', short: '5. Field Report', mob: '5/5 Field Report' },
  { id: 'epilogue', short: '🎬 Ending', mob: '🎬 Ending' },
];

const MUST_FARM_PROLOGUE = [
  {
    voClip: 'mustfarm_pro_1',
    credit: 'HISTORYSTEP PRESENTS • CAMBRIDGESHIRE FENS, c. 900–850 BC',
    heading: 'Houses Above the Slow River',
    img: ASSETS.roundhouse,
    alt: 'Reconstructed Bronze Age circular roundhouse with conical reed roof and woven wattle walls',
    caption: 'Bronze Age Fenland Home • Oak stilts held roundhouses above a slow river',
    narration:
      'About 3,000 years ago, around 900–850 BC, families built roundhouses on oak stilts. Nearby at Flag Fen, builders raised a timber causeway across the marshes.',
  },
  {
    voClip: 'mustfarm_pro_2',
    credit: 'SUDDEN FIRE • BRITAIN’S POMPEII FROZEN IN TIME',
    heading: 'Plunged Into Oxygen-Free Mud',
    img: ASSETS.digSite,
    alt: 'Must Farm excavation trench showing fallen Bronze Age roundhouse rafters preserved in wet river silt',
    caption: 'Must Farm Dig • Every villager escaped safely as wet mud sealed the homes',
    narration:
      'Sparks soon caught the dry reed roofs! Everyone escaped safely. Burning homes plunged into wet river mud, locking out air and freezing everyday life.',
  },
];

const MUST_FARM_EPILOGUE = [
  {
    voClip: 'mustfarm_end_1',
    credit: 'FINALE SCENE 1 OF 2 • BRITAIN’S POMPEII UNLOCKED',
    heading: 'Three Thousand Years Without Oxygen',
    img: ASSETS.storagePot,
    alt: 'Charred Must Farm Bronze Age pottery vessel preserved in Cambridgeshire silt',
    caption: 'Must Farm Finds • Charred porridge, wooden spoon, lime-bast cloth, and a 1m wheel',
    narration:
      'Thick, airless river mud stopped tiny germs from eating wood and cloth. Fragile treasures survived almost untouched for three thousand years!',
  },
  {
    voClip: 'mustfarm_end_2',
    credit: 'FINALE SCENE 2 OF 2 • REWRITING PREHISTORIC BRITAIN',
    heading: 'Connected Across the Sea',
    img: ASSETS.doverBoat,
    alt: 'Dover Bronze Age oak plank boat (c. 1550 BC — roughly 700 years earlier than Must Farm, showing sewn-plank boatbuilding)',
    caption: 'Cross-Channel Links • Dover Boat (c. 1550 BC, ~700 yrs earlier than Must Farm)',
    narration:
      'Must Farm shows Bronze Age Britons were skilled builders and weavers. Traders sailed sewn-plank oak boats to Europe — linking long-distance networks reaching the Near East (Iran) and Egypt!',
  },
];

const MUST_FARM_HINTS = {
  stage1: {
    label: 'Stage 1: Stilt House',
    tier1: 'Tap every numbered pin on the house (1 to 4). Then think about what a slow river gives a family.',
    tier2: 'Willow traps caught eels right below the floor. Reeds covered the roof, and oak axes cut big trees.',
    tier3: 'Families built over water for eels, reeds, and boat travel. Click "Guide Me Through This Stage" to log the remaining zones.',
  },
  stage2: {
    label: 'Stage 2: Wet Mud Seal',
    tier1: 'In archaeology, the OLDEST layer sits at the BOTTOM of the trench and today’s dig sits at the TOP.',
    tier2: 'Start at the bottom with the fire (c. 850 BC), then river mud sealing out air, then 3,000 years of peat, then the modern dig on top.',
    tier3: 'Order from Bottom to Top: Fire & Collapse → Airless Wet Silt → Peat & Clay → 2015–16 Dig, then press Dry Land Soil. Or click "Guide Me Through This Stage".',
  },
  stage3: {
    label: 'Stage 3: Dig Trench',
    tier1: 'Tap every muddy square from A1 to B3, then sort the 4 finds in the Preservation Tray below.',
    tier2: 'Wood and plant cloth rot away when air gets in. Metal bronze and glass beads survive even in dry soil.',
    tier3: 'Saved ONLY by Wet Mud: Wooden Wheel & Lime-Bast Cloth. Survives in Dry Soil Too: Bronze Axe & Glass Beads. Or click "Guide Me Through This Stage".',
  },
  stage4: {
    label: 'Stage 4: Trade Sorter',
    tier1: 'Ask: did this raw material grow in the Fens, or come from far away?',
    tier2: 'Willow, reeds, alder, and oak grew nearby. Glass beads, amber, copper, and tin travelled far.',
    tier3: 'Local woodcraft met overseas trade routes via oak boats. Click "Guide Me Through This Stage" to sort the last clues.',
  },
  stage5: {
    label: 'Stage 5: Field Report',
    tier1: 'Match each question to a clue you dug up in Stages 1 to 4.',
    tier2: 'Remember: airless mud saved wood, wet traps + dry-land wheel show both habitats, and beads prove trade.',
    tier3: 'Ready to file your Historian’s Case Report! Click "Guide Me Through This Stage" to verify the report checks.',
  },
};

const ROUNDHOUSE_ZONES = [
  {
    id: 'thatch',
    label: 'Reed Thatch Roof',
    icon: '🌾',
    speaker: 'Dr Maya Patel • Museum Guide',
    quote:
      'Thick river reeds kept rain out and let hearth smoke drift gently up.',
    detailTitle: 'Waterproof Fenland Reed Thatch',
    detailText:
      'Cut from riverside reed-beds, tight bundles of thatch kept families warm in winter and dry in storms.',
  },
  {
    id: 'rafters',
    label: 'Roof Thatch & Framing',
    icon: '🪵',
    speaker: 'Bryn • Imagined Bronze Age Voice (no written names survive)',
    quote:
      'Straight poles fan out like wheel spokes. We hang smoked meat and baskets safely from the roof timbers.',
    detailTitle: 'Radiating Roof Framing (Illustrative)',
    detailText:
      'This photo shows the modern Flag Fen roundhouse reconstruction built on dry ground. At real Must Farm (c. 900–850 BC), similar timber frames stood on oak stilts above the River Nene.',
  },
  {
    id: 'wattle',
    label: 'Woven Wattle Walls',
    icon: '🧺',
    speaker: 'Bryn • Imagined Bronze Age Voice (no written names survive)',
    quote:
      'We weave bendy hazel and willow rods between upright posts. That blocks cold winds from the marsh.',
    detailTitle: 'Woven Wattle Hurdle Walls',
    detailText:
      'Families split the round space into zones. Sleeping furs sat on one side, with pots near the warm hearth.',
  },
  {
    id: 'silt',
    label: 'Timber Posts & River Setting',
    icon: '🌊',
    speaker: 'Dr Maya Patel • Museum Guide',
    quote:
      'Oak stilts held the floor above a slow river. Nearby at Flag Fen, a timber causeway crossed the marsh.',
    detailTitle: 'Timber Posts & Fenland Silt (Illustrative Note)',
    detailText:
      'Note: the Flag Fen photo stands on dry grass, not river silt. At real Must Farm (c. 900–850 BC), oak stilts stood inside slow water above airless river mud.',
  },
];

const FIRE_PHASES = [
  {
    id: 'spark',
    stepNum: 1,
    title: 'Phase 1: Sparks Catch the Dry Reed Roof',
    summary:
      'About 3,000 years ago (c. 900–850 BC), a fierce fire raced across the roofs. Every villager escaped safely.',
    speech:
      'Everyone got out alive! Yet bowls of hot grain porridge were left right inside the burning rooms.',
  },
  {
    id: 'plunge',
    stepNum: 2,
    title: 'Phase 2: Charred Timbers Plunge Into the River',
    summary:
      'Stilts burned at the waterline. Whole roundhouses dropped straight into the cool, slow river below.',
    speech:
      'Cold river water quenched the flames rapidly—saving wooden wheels, spoons, and woven cloth from turning to ash.',
  },
  {
    id: 'capsule',
    stepNum: 3,
    title: 'Phase 3: Waterlogged Mud Locks Out Oxygen',
    summary:
      'Thick river mud covered the sunken village. With zero air inside, wood-eating germs could not survive.',
    speech:
      'On dry land, air lets germs rot wood fast. Wet Fenland mud made a 3,000-year time capsule!',
  },
];

const TRENCH_FINDS = [
  {
    id: 'wheel',
    coord: 'Square A1',
    name: 'Complete 1m Wooden Wheel',
    icon: '🛞',
    plate: ASSETS.digSite,
    plateCaption:
      'Must Farm dig shelter in Cambridgeshire, where diggers found a complete one-metre wooden wheel.',
    summary:
      'Three alder planks joined with an oak hub, braces, and axle (c. 900–850 BC). It is Britain’s oldest complete wheel and proves carts ran nearby!',
  },
  {
    id: 'axe',
    coord: 'Square A2',
    name: 'Socketed Bronze Axe and Handle',
    icon: '🪓',
    plate: ASSETS.bronzeAxes,
    plateCaption:
      'Bronze Age axeheads and a spearhead from the Flag Fen and Whittlesey area in Peterborough Museum.',
    summary:
      'A hollow bronze axehead still fitted on its oak handle. Carpenters could swap sharp blades onto one handle!',
  },
  {
    id: 'textile',
    coord: 'Square A3',
    name: 'Lime-Bast Plant-Fibre Cloth',
    icon: '🧵',
    plate: ASSETS.digSite,
    plateCaption:
      'Wet mud inside Must Farm kept bobbins of thread and finely woven plant-fibre cloth.',
    summary:
      'Fine threads spun from flax and inner lime-tree bark (lime-bast). Families wove them into soft, strong clothes!',
  },
  {
    id: 'beads',
    coord: 'Square B1',
    name: 'Near Eastern & Egyptian Glass Beads',
    icon: '📿',
    plate: ASSETS.doverBoat,
    plateCaption:
      'The Dover Bronze Age Boat (c. 1550 BC — ~700 yrs earlier than Must Farm, showing sewn-plank sea craft).',
    summary:
      'Chemical tests proved 48 of 49 Must Farm glass beads came from Iran (Near East) and 1 from Egypt! Traders passed them along long-distance exchange networks.',
  },
  {
    id: 'porridge',
    coord: 'Square B2',
    name: 'Porridge Bowl & Wooden Spoon',
    icon: '🥣',
    plate: ASSETS.storagePot,
    plateCaption:
      'Reconstructed Must Farm pottery vessel (MUS06 913) showing dark scorch marks from the fire.',
    summary:
      'A clay bowl still held charred wheat porridge. A carved wooden spoon rested inside when the fire broke out!',
  },
  {
    id: 'eeltrap',
    coord: 'Square B3',
    name: 'Wicker Willow Eel Trap',
    icon: '🐟',
    plate: ASSETS.eelTrap,
    plateCaption:
      'Cone-shaped woven willow eel trap preserved for 3,000 years beneath Must Farm.',
    summary:
      'Bendy willow twigs woven into a one-way funnel trap. Families dropped it under the floor to catch eels!',
  },
];

/* ── PHASE-2 TACTILE: 4-LAYER STRATIGRAPHY STACKER & PRESERVATION SORT ─── */
const STRATA_LAYERS = [
  { id: 'peat', short: 'Peat & Clay (3,000 yrs)', label: '🌿 Fenland Peat & Clay Build Up Over 3,000 Years', phaseIdx: 2, slotLabel: 'Layer 3 • Centuries Later' },
  { id: 'fire', short: 'Fire & Collapse (c. 850 BC)', label: '🔥 Sparks Catch Reed Roof & Timbers Drop Into River (c. 850 BC)', phaseIdx: 0, slotLabel: 'Layer 1 • Bottom (Earliest)' },
  { id: 'dig', short: '2015–16 Dig & Quarry', label: '⛏️ Brick-Pit Quarry & 2015–16 Archaeological Excavation', phaseIdx: 2, slotLabel: 'Layer 4 • Top (Today)' },
  { id: 'silt', short: 'Airless River Silt', label: '🌊 Airless Wet River Silt (0% Oxygen) Seals Wood & Porridge', phaseIdx: 1, slotLabel: 'Layer 2 • Soon After Fire' },
];
const STRATA_TARGET = ['fire', 'silt', 'peat', 'dig']; // index 0 = Bottom (Oldest), index 3 = Top (Today)
const STRATA_SLOT_NAMES = [
  'Bottom • Layer 1 (Oldest: c. 850 BC)',
  'Layer 2 (Soon After Fire)',
  'Layer 3 (Next 3,000 Years)',
  'Top • Layer 4 (Today)',
];

const PRESERVATION_SORT_ITEMS = [
  { id: 'wheel', icon: '🛞', name: '1m Alder & Oak Wheel', bucket: 'wet_only', explain: 'Wood rots quickly in dry soil with air — wet silt saved it!' },
  { id: 'axe', icon: '🪓', name: 'Bronze Axehead (Metal)', bucket: 'dry_ok', explain: 'Solid bronze metal resists rot and survives in dry soil too!' },
  { id: 'cloth', icon: '🧵', name: 'Lime-Bast Plant-Fibre Cloth', bucket: 'wet_only', explain: 'Soft plant-fibre cloth vanishes in dry air — only airless mud kept it!' },
  { id: 'beads', icon: '📿', name: 'Egyptian & Iranian Glass Beads', bucket: 'dry_ok', explain: 'Hard glass does not rot — glass beads survive on dry sites too!' },
];

const TRADE_ITEMS = [
  {
    id: 't_eel',
    name: 'Wicker Willow Eel Trap',
    clue: 'Bendy willow twigs woven into a narrow fish cone.',
    bucket: 'local',
    explain: 'Made locally! Families cut bendy willow twigs right beside their stilt houses.',
  },
  {
    id: 't_beads',
    name: 'Glass Trade Beads',
    clue: 'Chemical tests trace 48 of 49 beads to Iran (Near East) and 1 to Egypt.',
    bucket: 'overseas',
    explain: 'Long-distance trade! Exotic glass beads travelled across Europe and the Channel.',
  },
  {
    id: 't_wheel',
    name: 'One-Metre Alder and Oak Wheel',
    clue: 'Carved from alder planks with an oak hub, braces, and axle using bronze chisels.',
    bucket: 'local',
    explain: 'Made locally! Skilled local builders shaped alder and oak from nearby woods.',
  },
  {
    id: 't_bronze',
    name: 'Bronze Metal for Axes & Flag Fen Gifts',
    clue: 'Cambridgeshire has no copper or tin mines. Metal arrived from distant lands.',
    bucket: 'overseas',
    explain: 'Long-distance trade! Sailors carried tin and bronze in sewn-plank oak boats.',
  },
  {
    id: 't_thatch',
    name: 'Reed Thatch and Wattle Walls',
    clue: 'Freshwater reeds and hazel rods gathered from marshes around Must Farm.',
    bucket: 'local',
    explain: 'Made locally! Every roundhouse used local Fenland reeds, oak, and hazel.',
  },
  {
    id: 't_amber',
    name: 'Polished Golden Amber Bead',
    clue: 'Hard pine-tree resin washed up along distant Baltic and North Sea coasts.',
    bucket: 'overseas',
    explain: 'Long-distance trade! Golden Baltic amber travelled across sea networks with bronze.',
  },
];

const REPORT_QUESTIONS = [
  {
    id: 'rq1',
    question: '1. Why do historians nickname Must Farm “Britain’s Pompeii”?',
    options: [
      {
        id: 'a',
        label: 'A sudden fire sank homes into wet mud, freezing one day in time.',
        correct: true,
      },
      {
        id: 'b',
        label: 'A nearby volcano covered Cambridgeshire roundhouses in hot ash.',
        correct: false,
      },
      {
        id: 'c',
        label: 'Roman soldiers buried the village under stone roads after invading Britain.',
        correct: false,
      },
    ],
    feedback:
      'Spot-on! Wet river mud sealed one sudden day around 900–850 BC, just like ash sealed Pompeii.',
  },
  {
    id: 'rq2',
    question: '2. Why did wooden spoons, cloth, and porridge last 3,000 years?',
    options: [
      {
        id: 'a',
        label: 'Villagers coated their spoons and cloth in melted bronze to seal them.',
        correct: false,
      },
      {
        id: 'b',
        label: 'River water stopped the fire, and airless mud stopped germs rotting wood.',
        correct: true,
      },
      {
        id: 'c',
        label: 'Freezing Ice Age glaciers kept the wooden village frozen solid underground.',
        correct: false,
      },
    ],
    feedback:
      'Right! Without air inside the wet silt, rot-germs could not break down wood or cloth.',
  },
  {
    id: 'rq3',
    question: '3. What do BOTH a willow eel trap AND a 1m wooden wheel prove?',
    options: [
      {
        id: 'a',
        label: 'Families fished in the river and also farmed nearby dry land with carts.',
        correct: true,
      },
      {
        id: 'b',
        label: 'Families lived only on boats and never used dry land or farmland.',
        correct: false,
      },
      {
        id: 'c',
        label: 'The wooden wheel was only a floating raft ring used to trap river eels.',
        correct: false,
      },
    ],
    feedback:
      'Great detective work! Families combined river eels with dryland grain, lamb, and wooden carts.',
  },
  {
    id: 'rq4',
    question: '4. What do glass beads and the Dover oak boat show us?',
    options: [
      {
        id: 'a',
        label: 'Fenland villages were cut off from traders in Britain and Europe.',
        correct: false,
      },
      {
        id: 'b',
        label: 'Sewn-plank boats linked Bronze Age Britain to European, Near Eastern (Iran), and Egyptian trade.',
        correct: true,
      },
      {
        id: 'c',
        label: 'Must Farm villagers mined their own tin, copper, and glass locally in Cambridgeshire.',
        correct: false,
      },
    ],
    feedback:
      'Verified! Stitched oak boats carried tin and bronze across the Channel while beads arrived here.',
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
      if (muted) {
        stopSpeech();
      } else {
        tone(520, 680, 0.07, 'sine', 0.07);
        if (currentText) speak(currentText);
      }
      return muted;
    },
    click() {
      tone(440, 580, 0.05, 'sine', 0.06);
    },
    dig() {
      tone(240, 150, 0.08, 'triangle', 0.09);
      tone(580, 760, 0.07, 'sine', 0.06, 0.06);
    },
    success() {
      tone(523.25, 659.25, 0.09, 'triangle', 0.1, 0);
      tone(659.25, 880, 0.14, 'triangle', 0.11, 0.08);
    },
    warn() {
      tone(220, 155, 0.16, 'sawtooth', 0.08);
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

export function mountKs2MustFarmLab(container, opts = {}, legacyCtx = {}) {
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
    cover: 'fen_roundhouse',
    prologue: 'fen_roundhouse',
    stage1: 'fen_roundhouse',
    stage2: 'fen_fire',
    stage3: 'fen_trench',
    stage4: 'fen_channel',
    stage5: 'fen_finale',
    epilogue: 'fen_finale',
  };

  const DOORWAY_PULL = {
    stage1: { next: 'stage2', line: 'Stepping forward to the night of the roundhouse fire…' },
    stage2: { next: 'stage3', line: 'River mud sealed the village — entering the modern dig trench…' },
    stage3: { next: 'stage4', line: 'Six finds logged — sailing along Bronze Age trade routes…' },
    stage4: { next: 'stage5', line: 'Trade routes mapped — opening the Chief Archaeologist’s Report…' },
  };

  const mountCfg = normalizeMountOpts(opts, legacyCtx);
  const sound = createSoundAndSpeechController();
  const ambience = createEscapeRoomAmbience();
  const cinemaVoice = createEscapeCinemaVoicePlayer();
  const STAGE_AUDIO_GUIDES = {
    stage1: {
      clip: 'mustfarm_stage_1',
      script:
        'Picture standing on oak stilts above a slow Cambridgeshire river, nearly three thousand years ago. Reeds rustle beneath your feet, hearth smoke curls through the thatch, and log boats wait below. Explore all four parts of the roundhouse first!',
    },
    stage2: {
      clip: 'mustfarm_stage_2',
      script:
        'Now imagine the night sparks caught the dry roofs. Everyone escaped safely, yet burning timbers splashed straight into cold, airless river silt. Think like an archaeologist: stack the trench layers from oldest at the bottom to today at the top.',
    },
    stage3: {
      clip: 'mustfarm_stage_3',
      script:
        'Step down into the muddy Cambridgeshire dig trench! Brush away the wet river silt across all six grid squares, inspect every find closely, and then test which objects survive only in airless mud versus ordinary dry soil.',
    },
    stage4: {
      clip: 'mustfarm_stage_4',
      script:
        'Bronze Age Britain was never cut off from the world. Oak plank boats stitched with yew branches carried precious cargoes across the Channel. Read each scientific clue and sort what was made locally from long-distance trade.',
    },
    stage5: {
      clip: 'mustfarm_stage_5',
      script:
        'Brilliant fieldwork! You have climbed inside a stilt home, stacked the river mud layers, dug the trench, and mapped prehistoric trade routes. Now review your evidence to complete your Chief Archaeologist’s Field Report!',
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
    stages: Object.fromEntries(Object.entries(MUST_FARM_HINTS).map(([k, v]) => [k, { label: v.label }])),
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
    speakerIcon: '🔥',
    speakerName: 'Dr Maya Patel • Museum Guide',
    speechText:
      'Welcome to Must Farm! About 3,000 years ago (c. 900–850 BC), wet river mud saved a Bronze Age village.',

    // Stage 1: Roundhouse zones + quick check
    zonesFound: new Set(),
    activeZoneId: 'thatch',
    stage1Check: null,
    s1Scored: false,

    // Stage 2: 4-Layer Fenland Stratigraphy Stacker + Soil Compare
    firePhaseIdx: 0,
    phasesVisited: new Set(['spark']),
    soilCompareMode: 'waterlogged', // 'waterlogged' | 'dry'
    comparedBothSoils: false,
    strataSlots: ['', '', '', ''], // index 0 = Bottom (Earliest) .. index 3 = Top (Today)
    strataActiveSlot: 0,
    strataSolved: false,
    strataScored: false,
    strataFeedback: '',
    strataFeedbackWrong: false,

    // Stage 3: 6-Tile Trench Dig + 4-Find Wet-vs-Dry Preservation Sort
    dugFinds: new Set(),
    selectedFindId: 'wheel',
    presSortedIds: new Set(),
    presFeedback: '',
    presFeedbackWrong: false,

    // Stage 4: Trade Clues Sorter
    tradeIdx: 0,
    sortedTradeIds: new Set(),
    tradeFeedback: '',
    tradeFeedbackWrong: false,

    // Stage 5: 4-Question Synthesis Report + Self-Debrief
    reportAnswers: {},
    reportCredited: new Set(),
    reportHadWrong: new Set(),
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
    if (Array.isArray(saved.zonesFound)) state.zonesFound = new Set(saved.zonesFound);
    if (typeof saved.activeZoneId === 'string') state.activeZoneId = saved.activeZoneId;
    if (saved.stage1Check) state.stage1Check = saved.stage1Check;
    state.s1Scored = Boolean(saved.s1Scored);
    if (typeof saved.firePhaseIdx === 'number') state.firePhaseIdx = saved.firePhaseIdx;
    if (Array.isArray(saved.phasesVisited)) state.phasesVisited = new Set(saved.phasesVisited);
    if (saved.soilCompareMode === 'dry' || saved.soilCompareMode === 'waterlogged') {
      state.soilCompareMode = saved.soilCompareMode;
    }
    state.comparedBothSoils = Boolean(saved.comparedBothSoils);
    if (Array.isArray(saved.strataSlots) && saved.strataSlots.length === 4) {
      state.strataSlots = [...saved.strataSlots];
    }
    if (typeof saved.strataActiveSlot === 'number') state.strataActiveSlot = saved.strataActiveSlot;
    state.strataSolved = Boolean(saved.strataSolved);
    state.strataScored = Boolean(saved.strataScored);
    if (Array.isArray(saved.dugFinds)) state.dugFinds = new Set(saved.dugFinds);
    if (typeof saved.selectedFindId === 'string') state.selectedFindId = saved.selectedFindId;
    if (Array.isArray(saved.presSortedIds)) state.presSortedIds = new Set(saved.presSortedIds);
    if (typeof saved.tradeIdx === 'number') state.tradeIdx = saved.tradeIdx;
    if (Array.isArray(saved.sortedTradeIds)) state.sortedTradeIds = new Set(saved.sortedTradeIds);
    if (saved.reportAnswers && typeof saved.reportAnswers === 'object') state.reportAnswers = saved.reportAnswers;
    if (Array.isArray(saved.reportCredited)) state.reportCredited = new Set(saved.reportCredited);
    if (Array.isArray(saved.reportHadWrong)) state.reportHadWrong = new Set(saved.reportHadWrong);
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
    Object.keys(MUST_FARM_HINTS).forEach((id) => {
      hintSnapshots[id] = hints.getStageState(id);
    });
    persistence.save({
      step: state.step,
      cinemaIdx: state.cinemaIdx,
      score: state.score,
      zonesFound: [...state.zonesFound],
      activeZoneId: state.activeZoneId,
      stage1Check: state.stage1Check,
      s1Scored: state.s1Scored,
      firePhaseIdx: state.firePhaseIdx,
      phasesVisited: [...state.phasesVisited],
      soilCompareMode: state.soilCompareMode,
      comparedBothSoils: state.comparedBothSoils,
      strataSlots: state.strataSlots,
      strataActiveSlot: state.strataActiveSlot,
      strataSolved: state.strataSolved,
      strataScored: state.strataScored,
      dugFinds: [...state.dugFinds],
      selectedFindId: state.selectedFindId,
      presSortedIds: [...state.presSortedIds],
      tradeIdx: state.tradeIdx,
      sortedTradeIds: [...state.sortedTradeIds],
      reportAnswers: state.reportAnswers,
      reportCredited: [...state.reportCredited],
      reportHadWrong: [...state.reportHadWrong],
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
    if (stepId === 'stage1') return state.zonesFound.size >= 4 && state.stage1Check === 'correct';
    if (stepId === 'stage2') return state.strataSolved && state.comparedBothSoils;
    if (stepId === 'stage3') return state.dugFinds.size >= 6 && state.presSortedIds.size >= PRESERVATION_SORT_ITEMS.length;
    if (stepId === 'stage4') return state.sortedTradeIds.size >= TRADE_ITEMS.length;
    if (stepId === 'stage5') {
      return REPORT_QUESTIONS.every((q) => {
        const picked = state.reportAnswers[q.id];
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

  function playMfCinemaClip(kind, idx) {
    const prefix = kind === 'epilogue' ? 'mustfarm_end' : 'mustfarm_pro';
    const maxLen = kind === 'epilogue' ? MUST_FARM_EPILOGUE.length : MUST_FARM_PROLOGUE.length;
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
          playMfCinemaClip(kind, state.cinemaIdx);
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
          <span>✅ <strong>Stage Complete!</strong> You unlocked the next part of the Must Farm dig.</span>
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
    const cfg = MUST_FARM_HINTS[stageId];
    if (!cfg || isStageComplete(stageId)) return '';
    return renderThreeTierHintPanelHTML({
      stageId,
      npcName: 'Dr Maya Patel',
      npcRole: 'Museum Guide',
      stageState: hints.getStageState(stageId),
      tiers: cfg,
      guidedActionLabel: 'Guide Me Through This Stage',
    });
  }

  function updateHintSlot() {
    if (unmounted || !shellEl) return;
    const slot = shellEl.querySelector('#ks2-mf-hint-slot');
    if (slot) slot.innerHTML = renderHintSlotHTML(state.step);
  }

  function updateCooldownSlot() {
    if (unmounted || !shellEl) return;
    const slot = shellEl.querySelector('#ks2-mf-cooldown-slot');
    if (!slot) return;
    slot.innerHTML = renderDiagnosticCooldownHTML({
      remainingSec: cooldown.getRemainingSeconds(),
      feedbackMessage: cooldown.getFeedback(),
      heading: 'Pause & Check the Clue',
    });
  }

  function applyGuidedUnlock(stageId) {
    if (stageId === 'stage1') {
      ROUNDHOUSE_ZONES.forEach((z) => state.zonesFound.add(z.id));
      state.stage1Check = 'correct';
      say('🪵', 'Dr Maya Patel • Museum Guide', 'We checked all four house parts together. Rivers gave food, reeds, and boat travel!');
    } else if (stageId === 'stage2') {
      FIRE_PHASES.forEach((p) => state.phasesVisited.add(p.id));
      state.strataSlots = [...STRATA_TARGET];
      state.strataSolved = true;
      state.strataFeedback = '✓ Ordered from Bottom (c. 850 BC) to Top (2015–16 dig)!';
      state.strataFeedbackWrong = false;
      state.firePhaseIdx = 2;
      state.soilCompareMode = 'waterlogged';
      state.comparedBothSoils = true;
      say('🌊', 'Dr Maya Patel • Museum Guide', 'Wet mud shut out oxygen for 3,000 years. You are ready to excavate!');
    } else if (stageId === 'stage3') {
      TRENCH_FINDS.forEach((f) => state.dugFinds.add(f.id));
      PRESERVATION_SORT_ITEMS.forEach((p) => state.presSortedIds.add(p.id));
      state.presFeedback = '✓ All 4 finds sorted between Wet Mud Only and Dry Soil Too!';
      state.presFeedbackWrong = false;
      state.selectedFindId = 'porridge';
      say('⛏️', 'Dr Maya Patel • Museum Guide', 'All six Must Farm finds are logged safely in your notebook!');
    } else if (stageId === 'stage4') {
      TRADE_ITEMS.forEach((t) => state.sortedTradeIds.add(t.id));
      state.tradeFeedback = '✓ Sorted together: local Fenland crafts met overseas Bronze Age trade.';
      state.tradeFeedbackWrong = false;
      say('⛵', 'Dr Maya Patel • Museum Guide', 'Local woodcraft worked beside trade routes across the Channel!');
    } else if (stageId === 'stage5') {
      REPORT_QUESTIONS.forEach((q) => {
        const right = q.options.find((o) => o.correct);
        if (right) state.reportAnswers[q.id] = right.id;
        state.reportCredited.add(q.id);
      });
      say('🏅', 'Dr Maya Patel • Museum Guide', 'Your report checks are verified. Scroll down to file your Historian’s Case Report!');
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
      title: 'Must Farm Historian’s Case Report',
      stageMode: 'ks2',
      telemetry,
      evidenceLocker: [
        {
          stageLabel: 'Stage 1: Stilt House',
          substantive: 'Roundhouses sat on oak stilts above a slow river around 900–850 BC.',
          disciplinary: 'Historians link buildings to the land and water around them.',
        },
        {
          stageLabel: 'Stage 2: Wet Mud Seal',
          substantive: 'River water stopped the fire, and airless mud stopped rot-germs.',
          disciplinary: 'Soil clues explain why wood and cloth survive in some places.',
        },
        {
          stageLabel: 'Stage 3: Dig Trench',
          substantive: 'Charred porridge, a wooden spoon, willow eel traps, lime-bast cloth, and a 1m wheel.',
          disciplinary: 'Everyday objects reveal how real families cooked, fished, and worked.',
        },
        {
          stageLabel: 'Stage 4: Trade Sorter',
          substantive: 'Mediterranean glass beads and bronze linked Must Farm to Dover oak boats.',
          disciplinary: 'Testing materials shows where traded objects began their journey.',
        },
      ],
      beyondTheRoom:
        'Nearby at Flag Fen, Bronze Age builders drove thousands of posts for a wooden causeway across marshes. Villagers lowered shiny bronze shields and swords into those sacred waters as gifts.',
      coldTransfer: {
        type: 'rank_justify',
        prompt: 'Which find best proves Bronze Age Britons traded with places far away?',
        options: [
          'The wicker willow eel trap found under the house floor.',
          'The tiny glass beads traced to Iran (Near East) and Egypt.',
          'The reed thatch roof built from riverside marshes.',
        ],
        sentenceStarters: ['The glass beads prove trade because', 'Unlike willow reeds, glass beads'],
        modelAnswer:
          'The glass beads best prove long-distance trade because chemical tests trace 48 of 49 beads to Iran (Near East) and 1 to Egypt. Local willow and reeds grew right beside the Fenland houses.',
        selfCheckPrompts: [
          'Did I pick the find that came from far outside Cambridgeshire?',
          'Did I give one clear reason why it shows trade?',
        ],
      },
      revisionCard: {
        facts: [
          'Must Farm (c. 900–850 BC) is called “Britain’s Pompeii”.',
          'Airless, waterlogged river mud kept wood, food, and cloth safe for 3,000 years.',
          'Finds included a charred porridge bowl, wooden spoon, willow eel traps, lime-bast cloth, and a 1m wheel.',
          'Nearby Flag Fen had a wooden causeway and sacred water gifts of bronze shields and swords.',
          'The Dover Bronze Age Boat stitched oak planks with yew and moss to cross the Channel.',
        ],
        disciplinaryRule: 'Ask where an object was made AND what soil saved it.',
      },
      verificationPhrase: isLabFullyComplete() ? VERIFICATION_PHRASE : '',
      verificationSlotLabel: 'STONE AGE TO IRON AGE • VERDICT PHRASE',
      unitBridge: {
        unitId: UNIT_ID,
        unitLabel: 'Stone Age to Iron Age',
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

    if (MUST_FARM_HINTS[nextStep]) {
      hints.enterStage(nextStep, MUST_FARM_HINTS[nextStep].label);
      lastCompleteMap[nextStep] = isStageComplete(nextStep);
      if (isStageComplete(nextStep)) hints.markSolved(nextStep);
    }

    if (nextStep === 'prologue' || nextStep === 'epilogue') {
      const idx = state.cinemaIdx || 0;
      save();
      render(true);
      playMfCinemaClip(nextStep, idx);
      return;
    }

    if (nextStep === 'cover') {
      say(
        '🔥',
        'Dr Maya Patel • Museum Guide',
        'Welcome to Must Farm! Press the button below to step inside a 3,000-year-old stilt village.',
      );
    } else if (nextStep === 'stage1') {
      say(
        '🪵',
        'Bryn • Bronze Age Carpenter (c. 900–850 BC)',
        isCoarseTouchUI()
          ? 'Tap all 4 parts of our stilted house above the slow river!'
          : 'Click all 4 parts of our stilted house to see how we lived above the river!',
      );
    } else if (nextStep === 'stage2') {
      say(
        '🌊',
        'Dr Maya Patel • Museum Guide',
        'Stack all 4 Fenland trench layers from bottom (oldest) to top (today), then compare Wet Mud with Dry Land Soil!',
      );
    } else if (nextStep === 'stage3') {
      say(
        '⛏️',
        'Dr Maya Patel • Museum Guide',
        'Excavate all 6 squares in the wet mud trench to log real Must Farm finds.',
      );
    } else if (nextStep === 'stage4') {
      say(
        '⛵',
        'Maelor • Imagined Bronze Age Voice (no written names survive)',
        'Was each item made right here in the Fens, or traded across the sea? Sort all 6 clues!',
      );
    } else if (nextStep === 'stage5') {
      say(
        '🏅',
        'Dr Maya Patel • Museum Guide',
        'Answer all 4 quick checks below to unlock your Case Report and badge!',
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
    state.zonesFound.clear();
    state.activeZoneId = 'thatch';
    state.stage1Check = null;
    state.s1Scored = false;
    state.firePhaseIdx = 0;
    state.phasesVisited = new Set(['spark']);
    state.soilCompareMode = 'waterlogged';
    state.comparedBothSoils = false;
    state.strataSlots = ['', '', '', ''];
    state.strataActiveSlot = 0;
    state.strataSolved = false;
    state.strataScored = false;
    state.strataFeedback = '';
    state.strataFeedbackWrong = false;
    state.dugFinds.clear();
    state.selectedFindId = 'wheel';
    state.presSortedIds.clear();
    state.presFeedback = '';
    state.presFeedbackWrong = false;
    state.tradeIdx = 0;
    state.sortedTradeIds.clear();
    state.tradeFeedback = '';
    state.tradeFeedbackWrong = false;
    state.reportAnswers = {};
    state.reportCredited.clear();
    state.reportHadWrong.clear();
    state.debriefResponse = '';
    state.debriefChoice = '';
    state.debriefSubmitted = false;
    state.debriefSelfChecks = [false, false];
    ambience.setScene(SCENE_BY_STEP.cover);
    say(
      '🔥',
      'Dr Maya Patel • Museum Guide',
      'Trench flags reset! Ready for a fresh dig at Must Farm.',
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
<html lang="en"><head><meta charset="utf-8"><title>Junior Bronze Age Archaeologist Certificate</title>
<style>
  body { font-family: Georgia, serif; background: #f8fafc; margin: 0; padding: 28px; text-align: center; color: #0f172a; }
  .cert { max-width: 720px; margin: 0 auto; padding: 36px 40px; background: #fffbeb; border: 6px double #b45309; border-radius: 16px; }
  .kicker { font-family: system-ui, sans-serif; font-size: 12px; font-weight: 800; letter-spacing: 1.4px; color: #92400e; text-transform: uppercase; }
  h1 { font-size: 28px; margin: 10px 0 6px; color: #1c1917; }
  .sub { font-size: 15px; color: #334155; margin-bottom: 18px; }
  .line { display: inline-block; width: 260px; border-bottom: 2px solid #334155; margin: 14px 0 4px; height: 24px; }
  .pills { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin: 18px 0 22px; font-family: system-ui, sans-serif; font-size: 12px; font-weight: 700; }
  .pill { padding: 5px 12px; border-radius: 999px; background: #dcfce7; border: 1px solid #16a34a; color: #14532d; }
  @media print { .no-print { display: none; } body { background: #fff; padding: 0; } }
</style></head><body>
  <div class="cert">
    <div class="kicker">HistoryStep • KS2 Bronze Age Britain (c. 1200–800 BC)</div>
    <div style="font-size:44px;margin:8px 0;">🏺</div>
    <h1>Junior Bronze Age Archaeologist Badge</h1>
    <p class="sub">Awarded for excavating and checking wetland clues in <em>Embers Over the Fen: The Must Farm Detective Lab</em></p>
    <div><span class="line"></span><div style="font-size:12px;color:#475569;">Archaeologist’s Name</div></div>
    <div class="pills">
      <span class="pill">✓ Stilted Roundhouse (c. 900–850 BC)</span>
      <span class="pill">✓ Waterlogged Mud Preservation</span>
      <span class="pill">✓ 6/6 Must Farm Trench Finds</span>
      <span class="pill">✓ Fenland vs Overseas Trade</span>
      <span class="pill">✓ Score: ${state.score} pts</span>
    </div>
    <div style="font-size:13px;color:#475569;">Verified on ${dateStr} • The History Department</div>
    <div class="no-print" style="margin-top:20px;">
      <button onclick="window.print()" style="padding:10px 22px;font-weight:800;border-radius:8px;border:none;background:#d97706;color:#fff;cursor:pointer;">🖨️ Print / Save Certificate</button>
    </div>
  </div>
</body></html>`);
    win.document.close();
  }

  function renderRoundhouseCutawaySVG() {
    const active = state.activeZoneId;
    const pins = [
      { id: 'thatch', num: '1', left: '50%', top: '24%', label: 'Reed Thatch Roof' },
      { id: 'rafters', num: '2', left: '36%', top: '44%', label: 'Roof Rafters' },
      { id: 'wattle', num: '3', left: '65%', top: '62%', label: 'Woven Wattle Walls' },
      { id: 'silt', num: '4', left: '82%', top: '62%', label: 'River Silt & Surroundings' },
    ];
    const curPin = pins.find((p) => p.id === active) || pins[0];
    return `
      <div class="ks2lab-photo-stage" role="group" aria-label="Reconstructed Bronze Age roundhouse at Flag Fen with four clickable archaeological inspection pins">
        <img src="${ASSETS.roundhouse}" alt="Reconstructed Bronze Age circular roundhouse at Flag Fen near Must Farm with steep thatched roof, daubed walls, and woven wattle hurdle door" class="ks2lab-photo-stage-img archival-image" />
        <div class="ks2lab-photo-cartouche">FLAG FEN RECONSTRUCTION • c. 900 BC</div>
        ${pins
          .map((p) => {
            const found = state.zonesFound.has(p.id);
            const isAct = active === p.id;
            return `<button type="button"
                            class="ks2lab-hotspot-pin ${isAct ? 'is-active' : ''} ${found ? 'is-found' : ''}"
                            data-zone-pick="${p.id}"
                            style="left:${p.left};top:${p.top};"
                            aria-label="${p.num}. ${p.label}${found ? ' (inspected)' : ''}"
                            title="${p.num}. ${p.label}">${found ? '✓' : p.num}</button>`;
          })
          .join('')}
        <div class="ks2lab-photo-caption-bar">
          <span>Selected: ${curPin.num}. ${curPin.label}</span>
          <span>${state.zonesFound.size}/4 Features Inspected</span>
        </div>
      </div>
    `;
  }

  function renderFireMudSimulatorSVG() {
    const phase = FIRE_PHASES[state.firePhaseIdx] || FIRE_PHASES[0];
    const isDry = state.soilCompareMode === 'dry';
    const plate = isDry
      ? {
          src: ASSETS.dryPottery,
          alt: 'Museum display case of dry-land Bronze Age pottery, stone, and metal artefacts where organic wood, cloth, and food have rotted away',
          cartouche: 'ORDINARY DRY-LAND SOIL • OXYGEN PRESENT',
          caption: 'Air and rain let bacteria decay wood, cloth, and food — only clay pots, flint, and bronze survive.',
          readoutLeft: 'Dry Land Soil (Oxygen Present):',
          readoutRight: 'Pottery &amp; Bronze ✓ • Wood, Cloth &amp; Food Rotted ✗',
          cls: 'is-dry',
        }
      : phase.stepNum === 1
        ? {
            src: ASSETS.hearthInterior,
            alt: 'Modern reconstruction of a Neolithic house interior at Durrington Walls (c. 2500 BC — ~1,650 yrs earlier than Must Farm, shown for hearth scale)',
            cartouche: 'PHASE 1 • HEARTH &amp; DRY REED ROOF (DURRINGTON PARALLEL, c. 2500 BC)',
            caption: 'Sparks spread quickly across dry thatch roofs beside indoor hearths. (Photo: Durrington Walls Neolithic reconstruction, ~1,650 yrs earlier, for hearth scale.)',
            readoutLeft: 'Wet Silt Site (Before Collapse):',
            readoutRight: 'All wooden bowls, baskets &amp; cloth left inside',
            cls: 'is-wet',
          }
        : phase.stepNum === 2
          ? {
              src: ASSETS.storagePot,
              alt: 'Reconstructed Must Farm Bronze Age storage vessel MUS06 913 showing dark scorch marks from the fire that destroyed the stilt village',
              cartouche: 'PHASE 2 • SCORCHED VESSEL (MUS06 913)',
              caption: 'Real Must Farm pot showing dark fire scorch marks — quenched when timbers dropped into the slow river.',
              readoutLeft: 'Cool River Water Quenched Flames:',
              readoutRight: 'Charred Wood ✓ • Scorched Pots ✓ • Zero Ash Collapse',
              cls: 'is-wet',
            }
          : {
              src: ASSETS.digSite,
              alt: 'Archaeological excavation of the waterlogged Must Farm Bronze Age stilt village showing intact blackened oak timbers sealed in Fenland silt',
              cartouche: 'PHASE 3 • AIRLESS WET RIVER MUD (ANAEROBIC SILT)',
              caption: 'Thick waterlogged river mud blocked oxygen completely — preserving timbers and daily objects for 3,000 years.',
              readoutLeft: 'Wet Silt (0% Oxygen):',
              readoutRight: 'Wood ✓ • Cloth ✓ • Porridge ✓',
              cls: 'is-wet',
            };

    return `
      <div>
        <div class="ks2lab-photo-stage" role="img" aria-label="${plate.alt}">
          <img src="${plate.src}" alt="${plate.alt}" class="ks2lab-photo-stage-img archival-image" />
          <div class="ks2lab-photo-cartouche">${plate.cartouche}</div>
          <div class="ks2lab-photo-caption-bar">
            <span>${plate.caption}</span>
          </div>
        </div>
        <div class="ks2lab-photo-readout-bar ${plate.cls}">
          <strong>${plate.readoutLeft}</strong>
          <span>${plate.readoutRight}</span>
        </div>
      </div>
    `;
  }

  function renderTrenchMapSVG() {
    return `
      <div class="ks2lab-trench-stage" role="group" aria-label="Must Farm excavation grid overlaid on the real archaeological dig photograph">
        <img src="${ASSETS.digSite}" alt="" class="ks2lab-trench-bg" aria-hidden="true" />
        <div class="ks2lab-trench-head">
          <span>MUST FARM EXCAVATION GRID • CAMBRIDGESHIRE FEN SILT</span>
          <span>${state.dugFinds.size}/6 Logged</span>
        </div>
        <div class="ks2lab-trench-grid">
          ${TRENCH_FINDS.map((f) => {
            const dug = state.dugFinds.has(f.id);
            const sel = state.selectedFindId === f.id;
            return `
              <button type="button"
                      class="ks2lab-trench-cell ${dug ? 'is-dug' : ''} ${sel ? 'is-active' : ''}"
                      data-dig-tile="${f.id}"
                      aria-label="${f.coord}: ${dug ? f.name : 'Tap to excavate silt'}">
                <span class="ks2lab-trench-cell-coord">${dug ? '✓ ' : ''}${f.coord}</span>
                ${
                  dug
                    ? `<img src="${f.plate}" alt="${f.name}" class="ks2lab-trench-cell-img archival-image" />
                       <span class="ks2lab-trench-cell-title">${f.name}</span>`
                    : `<span class="ks2lab-trench-cell-title">Unexcavated Silt</span>
                       <span style="font-size:0.65rem;color:#d6cbb8;">Tap to Trowel</span>`
                }
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderTradeMapSVG() {
    const localCount = TRADE_ITEMS.filter((t) => state.sortedTradeIds.has(t.id) && t.bucket === 'local').length;
    const seaCount = TRADE_ITEMS.filter((t) => state.sortedTradeIds.has(t.id) && t.bucket === 'overseas').length;
    const { mustFarm, dover, cornwall, alps, mediterranean } = MUST_FARM_TRADE_GIS.points;
    const boatX = (dover[0] + alps[0]) / 2 - 44;
    const boatY = dover[1] + 24;

    return `
      <svg viewBox="0 0 640 400" class="ks2lab-svg-scene" role="img" aria-label="Natural Earth map of Bronze Age trade routes linking Must Farm in the Cambridgeshire Fens with the English Channel, Central Europe, and the Mediterranean">
        <defs>
          <linearGradient id="mf-sea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#11263b" />
            <stop offset="55%" stop-color="#173550" />
            <stop offset="100%" stop-color="#0d1e2f" />
          </linearGradient>
          <linearGradient id="mf-land" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#f2e6ce" />
            <stop offset="100%" stop-color="#d5bf96" />
          </linearGradient>
        </defs>
        <rect width="640" height="400" fill="url(#mf-sea)" />
        <path d="${MUST_FARM_TRADE_GIS.graticule}" fill="none" stroke="rgba(214,196,158,0.12)" stroke-width="0.8" stroke-dasharray="3 4" pointer-events="none" />

        <!-- Bathymetric shelf halo + real Natural Earth 1:50m European coastlines -->
        <path d="${MUST_FARM_TRADE_GIS.land}" fill="none" stroke="#9ed0e8" stroke-width="6" stroke-opacity="0.14" stroke-linejoin="round" pointer-events="none" />
        <path d="${MUST_FARM_TRADE_GIS.land}" fill="url(#mf-land)" stroke="#5c3a1e" stroke-width="1.0" stroke-opacity="0.85" stroke-linejoin="round" pointer-events="none" />
        <path d="${MUST_FARM_TRADE_GIS.britain}" fill="#e6d9ba" stroke="#4a2e16" stroke-width="1.25" stroke-linejoin="round" pointer-events="none" />

        <!-- Subtle sea typography -->
        <g font-family="Georgia, serif" font-style="italic" fill="#bcd8ea" fill-opacity="0.58" pointer-events="none">
          <text x="140" y="106" text-anchor="middle" font-size="10.5" letter-spacing="1.2">ATLANTIC</text>
          <text x="354" y="96" text-anchor="middle" font-size="10" letter-spacing="1">NORTH SEA</text>
          <text x="206" y="226" text-anchor="middle" font-size="8.6">English Channel</text>
        </g>

        <!-- Bronze Age trade corridors -->
        <g fill="none" stroke-linecap="round" pointer-events="none">
          <path d="M ${cornwall[0]},${cornwall[1]} Q ${(cornwall[0] + mustFarm[0]) / 2},${cornwall[1] - 10} ${mustFarm[0]},${mustFarm[1]}" stroke="#d49e3a" stroke-width="1.8" stroke-dasharray="4 4" />
          <path d="M ${mustFarm[0]},${mustFarm[1]} L ${dover[0]},${dover[1]} Q ${(dover[0] + alps[0]) / 2 + 12},${(dover[1] + alps[1]) / 2 - 14} ${alps[0]},${alps[1]} L ${mediterranean[0]},${mediterranean[1]}" stroke="#e5bc5b" stroke-width="2.6" stroke-dasharray="6 4" />
        </g>

        <!-- Sewn-plank oak boat silhouette crossing Channel -->
        <g transform="translate(${dover[0] - 46}, ${dover[1] + 6})" pointer-events="none">
          <path d="M0 0 Q18 10 36 0 L30 7 L6 7 Z" fill="#8b4d16" stroke="#f5e0a3" stroke-width="1.1" />
          <rect x="-28" y="10" width="92" height="14" rx="3" fill="#121822" fill-opacity="0.9" stroke="#c59f56" stroke-width="0.9" />
          <text x="18" y="20" text-anchor="middle" fill="#f5e0a3" font-family="Georgia, serif" font-size="7.8" font-weight="700">Dover Oak Boat</text>
        </g>

        <!-- Key projected trade nodes -->
        <circle cx="${cornwall[0]}" cy="${cornwall[1]}" r="4.5" fill="#9c752b" stroke="#f5e0a3" stroke-width="1.3" />
        <text x="${cornwall[0] - 4}" y="${cornwall[1] + 14}" text-anchor="middle" fill="#3a2815" font-family="Georgia, serif" font-size="8" font-weight="700">Cornwall Tin</text>

        <circle cx="${alps[0]}" cy="${alps[1]}" r="5" fill="#b45309" stroke="#f5e0a3" stroke-width="1.4" />
        <g pointer-events="none">
          <rect x="${alps[0] + 6}" y="${alps[1] - 8}" width="78" height="15" rx="3" fill="#121822" fill-opacity="0.9" stroke="#c59f56" stroke-width="0.8" />
          <text x="${alps[0] + 45}" y="${alps[1] + 2.5}" text-anchor="middle" fill="#f5e3b3" font-family="Georgia, serif" font-size="8" font-weight="700">Alpine Bronze</text>
        </g>

        <circle cx="${mustFarm[0]}" cy="${mustFarm[1]}" r="7.5" fill="#1e5c3a" stroke="#f5e0a3" stroke-width="2" />
        <g transform="translate(${mustFarm[0] - 116}, ${mustFarm[1] - 32})" pointer-events="none">
          <rect width="184" height="20" rx="3" fill="#121822" fill-opacity="0.93" stroke="#78be8c" stroke-width="1.2" />
          <text x="92" y="13.5" text-anchor="middle" fill="#cde8d6" font-family="Georgia, serif" font-size="9.5" font-weight="700">Must Farm Fens (${localCount}/3 Local)</text>
        </g>

        <circle cx="${mediterranean[0]}" cy="${mediterranean[1]}" r="7.5" fill="#b45309" stroke="#f5e0a3" stroke-width="2" />
        <g transform="translate(${Math.min(346, mediterranean[0] - 140)}, ${mediterranean[1] + 11})" pointer-events="none">
          <rect width="278" height="20" rx="3" fill="#121822" fill-opacity="0.93" stroke="#e5bc5b" stroke-width="1.2" />
          <text x="139" y="13.5" text-anchor="middle" fill="#f5e3b3" font-family="Georgia, serif" font-size="9.2" font-weight="700">Channel &amp; Mediterranean Routes (${seaCount}/3 Overseas)</text>
        </g>

        <!-- Cartouche & Engraved Compass Rose -->
        <g transform="translate(16, 16)" pointer-events="none">
          <rect width="218" height="32" rx="3" fill="#f7efe0" fill-opacity="0.94" stroke="#5c3a1e" stroke-width="1.4" />
          <text x="109" y="15" text-anchor="middle" fill="#2e1d0f" font-family="Georgia, serif" font-size="9.4" font-weight="700" letter-spacing="0.6">BRONZE AGE TRADE NETWORKS</text>
          <text x="109" y="26" text-anchor="middle" fill="#6b4423" font-family="Georgia, serif" font-size="7.8" font-style="italic">c. 900–850 BC • Natural Earth Coastlines</text>
        </g>
        <g transform="translate(50, 344)" pointer-events="none">
          <circle r="18" fill="#0d1e2f" fill-opacity="0.86" stroke="#c59f56" stroke-width="1.3" />
          <polygon points="0,-13 3,-2.5 0,-5 -3,-2.5" fill="#e5bc5b" />
          <polygon points="0,13 3,2.5 0,5 -3,2.5" fill="#cbd5e1" />
          <polygon points="-13,0 -2.5,-3 -5,0 -2.5,3" fill="#cbd5e1" />
          <polygon points="13,0 2.5,-3 5,0 2.5,3" fill="#cbd5e1" />
          <text y="-21" text-anchor="middle" fill="#e5bc5b" font-family="Georgia, serif" font-size="8.5" font-weight="700">N</text>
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
      <div class="ks2lab-step-strip" role="tablist" aria-label="Must Farm Lab Stages">
        ${STEPS.map((s) => {
          const done = isStageComplete(s.id);
          const cls = state.step === s.id ? 'is-active' : done ? 'is-done' : '';
          return `<button type="button" class="ks2lab-step-pill ${cls}" data-step-go="${s.id}">${done && state.step !== s.id ? '✓ ' : ''}${s.short}</button>`;
        }).join('')}
      </div>

      <div class="ks2lab-mobile-nav">
        <button type="button" class="ks2lab-mob-arrow" data-step-go="${prevId}" ${!prevId ? 'disabled' : ''} aria-label="Previous Stage">◀</button>
        <select class="ks2lab-mobile-select" id="ks2-mf-mob-select" aria-label="Select Lab Stage">
          ${STEPS.map((s) => {
            const done = isStageComplete(s.id);
            return `<option value="${s.id}" ${state.step === s.id ? 'selected' : ''}>${done && state.step !== s.id ? '✓ ' : ''}${s.mob}</option>`;
          }).join('')}
        </select>
        <button type="button" class="ks2lab-mob-arrow" data-step-go="${nextId}" ${!nextId ? 'disabled' : ''} aria-label="Next Stage">▶</button>
      </div>

      <div class="ks2lab-ctrl-group">
        <span class="ks2lab-score-chip" title="Archaeologist Detective Points">🏺 ${state.score} pts</span>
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
            <div class="ks2lab-svg-frame" style="aspect-ratio:16/10;display:flex;align-items:center;justify-content:center;background:#070a10;">
              <img src="${ASSETS.digSite}" alt="Archaeologist standing inside the Must Farm excavation shelter surrounded by preserved Bronze Age oak stilt posts and fallen roof rafters in dark Cambridgeshire river silt" class="archival-image" style="width:100%;height:100%;object-fit:contain;" />
            </div>
            <div class="ks2lab-plate-caption" style="font-size:0.78rem;color:#cbd5e1;">
              <strong>Archival Dig Photograph:</strong> Inside the Must Farm excavation shelter in Cambridgeshire, where fallen Bronze Age roundhouse timbers and Britain’s oldest complete wheel emerged from wet river mud.
            </div>
          </div>

          <div class="ks2lab-cover-info">
            <div>
              ${renderEscapeCoverSealHTML('HISTORYSTEP • KS2 ARCHAEOLOGY LAB')}
              <div class="ks2lab-kicker">🔥 KS2 ARCHAEOLOGY LAB • BRONZE AGE (c. 900–850 BC)</div>
              <h2 class="ks2lab-hero-title">Embers Over the Fen: Must Farm Bronze Age Lab</h2>
              <p class="ks2lab-hero-sub">
                Step inside a Bronze Age stilt home about 3,000 years ago. See how ${renderGlossaryTermHTML('waterlogged', 'Soaked in water with no air inside, which stops wood from rotting.')} mud saved porridge, cloth, and a wooden wheel!
              </p>
              <div class="ks2lab-badge-row">
                <span class="ks2lab-badge">🎬 Voiced Opening</span>
                <span class="ks2lab-badge">🔒 1. Stilt House</span>
                <span class="ks2lab-badge">🔒 2. Wet Mud Lab</span>
                <span class="ks2lab-badge">🔒 3. Trench Dig</span>
                <span class="ks2lab-badge">🔒 4. Trade Sorter</span>
              </div>
            </div>
            <div style="display:flex;flex-direction:column;gap:8px;">
              <button type="button" class="ks2lab-cta-primary" data-cinema-start="prologue">
                <span>🎬 Watch Voiced Opening &amp; Begin Dig</span>
              </button>
              <button type="button" class="hh-er-cover-secondary-cta" data-step-go="stage1">
                ⚡ Skip Opening → Go to Stage 1 (Stilt House)
              </button>
            </div>
          </div>
        </div>
      `;
    }

    if (state.step === 'prologue') {
      const idx = state.cinemaIdx || 0;
      const slide = MUST_FARM_PROLOGUE[idx] || MUST_FARM_PROLOGUE[0];
      const isLast = idx >= MUST_FARM_PROLOGUE.length - 1;
      return renderAtmosphericCinemaHTML({
        topLeftLabel: 'HISTORYSTEP • BRONZE AGE ARCHIVE CINEMA',
        topRightLabel: `SCENE ${idx + 1} OF ${MUST_FARM_PROLOGUE.length} • 🎙️ STUDIO VOICEOVER`,
        slideIndex: idx,
        totalSlides: MUST_FARM_PROLOGUE.length,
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
              : `<button type="button" class="ks2lab-cta-primary" style="width:auto;padding:11px 22px;" data-step-go="stage1">⛏️ Enter Stage 1: Stilted Roundhouse →</button>`
          }
          <button type="button" class="hh-er-cover-secondary-cta" style="width:auto;padding:10px 14px;" data-cinema-replay="1">🔊 Replay Voiceover</button>
          <button type="button" class="hh-er-cover-secondary-cta" style="width:auto;padding:10px 14px;" data-step-go="stage1">Skip Prologue →</button>
        `,
        dotAttr: 'data-cinema-dot',
        bottomRightLabel: 'British Studio Narration • Must Farm Archaeological Archive',
      });
    }

    if (state.step === 'epilogue') {
      const idx = state.cinemaIdx || 0;
      const slide = MUST_FARM_EPILOGUE[idx] || MUST_FARM_EPILOGUE[0];
      const isLast = idx >= MUST_FARM_EPILOGUE.length - 1;
      return renderAtmosphericCinemaHTML({
        topLeftLabel: 'HISTORYSTEP • MUST FARM CINEMATIC ENDING',
        topRightLabel: `FINALE ${idx + 1} OF ${MUST_FARM_EPILOGUE.length} • 🎙️ STUDIO VOICEOVER`,
        slideIndex: idx,
        totalSlides: MUST_FARM_EPILOGUE.length,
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
        bottomRightLabel: 'Must Farm Epilogue • Verified Cambridgeshire Finds',
      });
    }

    if (state.step === 'stage1') {
      const zone = ROUNDHOUSE_ZONES.find((z) => z.id === state.activeZoneId) || ROUNDHOUSE_ZONES[0];
      return `
        <div class="ks2lab-workspace">
          <div class="ks2lab-visual-col">
            <div class="ks2lab-svg-frame">${renderRoundhouseCutawaySVG()}</div>
            <div class="ks2lab-hotspot-strip">
              ${ROUNDHOUSE_ZONES.map((z, idx) => {
                const found = state.zonesFound.has(z.id);
                const active = state.activeZoneId === z.id;
                return `
                  <button type="button" class="ks2lab-spot-chip ${active ? 'is-active' : ''} ${found ? 'is-found' : ''}" data-zone-pick="${z.id}">
                    <span>${idx + 1}. ${z.icon} ${z.label}</span>
                    <span class="ks2lab-spot-status">${found ? '✓ Inspected' : 'Inspect'}</span>
                  </button>
                `;
              }).join('')}
            </div>
            <div class="ks2lab-plate-card">
              <div class="ks2lab-plate-frame">
                <img src="${ASSETS.causeway}" alt="Wetland marshland landscape at Flag Fen near Peterborough along the line of the Bronze Age timber causeway" class="archival-image" />
              </div>
              <div>
                <div class="ks2lab-plate-kicker">Nearby Site • Flag Fen Wetland Landscape</div>
                <p class="ks2lab-plate-caption">Broad marshland around Flag Fen and Must Farm, where Bronze Age families crossed boggy channels along a mile-long timber causeway.</p>
              </div>
            </div>
          </div>

          <div class="ks2lab-panel-col">
            ${renderTaskCalloutHTML(
              'stage1',
              'Click all 4 numbered parts of the stilted roundhouse, then answer the Quick Check below to unlock Stage 2.',
              'stage2',
              'Next: Wet Mud Lab',
            )}
            <div class="ks2lab-card">
              <div class="ks2lab-card-header">
                <span class="ks2lab-card-kicker">Stage 1 of 5 • Modern Reconstruction Reference (${state.zonesFound.size}/4 Zones)</span>
              </div>
              <h3 class="ks2lab-card-title">Step Inside the Stilted Roundhouse</h3>
              <p class="ks2lab-card-prose">
                Around 900–850 BC, families built roundhouses with ${renderGlossaryTermHTML('wattle', 'Bendy hazel or willow twigs woven together to make house walls.')} walls above a slow river (<em>note: the photo shows the Flag Fen reconstruction on dry ground; real Must Farm stood on oak stilts over water</em>). Nearby at Flag Fen, a timber ${renderGlossaryTermHTML('causeway', 'A raised wooden walkway built across wet marshland.')} crossed the marshes!
              </p>
              <div class="ks2lab-detail-box">
                <h4 class="ks2lab-detail-title">${zone.icon} ${zone.detailTitle}</h4>
                <p class="ks2lab-detail-text">${zone.detailText}</p>
              </div>
            </div>

            <div class="ks2lab-card">
              <span class="ks2lab-card-kicker">Quick Check • Unlock Stage 1 Completion</span>
              <p class="ks2lab-quiz-q">Why did families build on oak stilts above a slow river?</p>
              <div class="ks2lab-opt-stack">
                <button type="button" class="ks2lab-opt-btn ${state.stage1Check === 'correct' ? 'is-correct' : ''}" data-s1-check="correct">
                  ${state.stage1Check === 'correct' ? '✓ ' : ''}It gave families eels under their floor, reeds for roofs, and river boats.
                </button>
                <button type="button" class="ks2lab-opt-btn ${state.stage1Check === 'wrong' ? 'is-wrong' : ''}" data-s1-check="wrong">
                  ${state.stage1Check === 'wrong' ? '✗ ' : ''}The slow river turned wooden waterwheels to grind wheat flour.
                </button>
                <button type="button" class="ks2lab-opt-btn ${state.stage1Check === 'wrong2' ? 'is-wrong' : ''}" data-s1-check="wrong2">
                  ${state.stage1Check === 'wrong2' ? '✗ ' : ''}Dry Fenland ground nearby was too rocky to dig wooden postholes.
                </button>
              </div>
            </div>
            <div id="ks2-mf-cooldown-slot"></div>
            <div id="ks2-mf-hint-slot">${renderHintSlotHTML('stage1')}</div>
          </div>
        </div>
      `;
    }

    if (state.step === 'stage2') {
      const usedSet = new Set(state.strataSlots.filter(Boolean));
      const allPlaced = state.strataSlots.every(Boolean);
      const labelOf = (id) => STRATA_LAYERS.find((l) => l.id === id)?.label || '';
      const displayIndices = [3, 2, 1, 0]; // Render Top (Today) down to Bottom (Oldest c. 850 BC)
      return `
        <div class="ks2lab-workspace">
          <div class="ks2lab-visual-col">
            <div class="ks2lab-svg-frame">${renderFireMudSimulatorSVG()}</div>
            <div class="ks2lab-bucket-row">
              <button type="button" class="ks2lab-bucket-btn ${state.soilCompareMode === 'waterlogged' ? 'is-soil-active-wet' : ''}" data-soil-mode="waterlogged">
                ${state.soilCompareMode === 'waterlogged' ? '✓ ' : ''}🌊 Must Farm Airless Wet Mud (Anaerobic Silt)
              </button>
              <button type="button" class="ks2lab-bucket-btn ${state.soilCompareMode === 'dry' ? 'is-soil-active-dry' : ''}" data-soil-mode="dry">
                ${state.soilCompareMode === 'dry' ? '✓ ' : ''}🏜️ Compare: Ordinary Dry Land Soil
              </button>
            </div>
            <div class="ks2lab-plate-card">
              <div class="ks2lab-plate-frame">
                <img src="${ASSETS.storagePot}" alt="Reconstructed large Must Farm pottery storage vessel MUS06 913 displaying dark scorch marks on its side from the Bronze Age fire" class="archival-image" />
              </div>
              <div>
                <div class="ks2lab-plate-kicker">Museum Evidence • Scorched Vessel (MUS06 913)</div>
                <p class="ks2lab-plate-caption">Large storage pot from a Must Farm roundhouse showing dark fire scorch marks along its side before river mud sealed it.</p>
              </div>
            </div>
          </div>

          <div class="ks2lab-panel-col">
            ${renderTaskCalloutHTML(
              'stage2',
              'Stack all 4 Fenland trench layers from BOTTOM (oldest: c. 850 BC) to TOP (today), press Check Trench Layers, then click “🏜️ Compare: Ordinary Dry Land Soil”.',
              'stage3',
              'Next: Dig Trench',
            )}
            <div class="ks2lab-card">
              <span class="ks2lab-card-kicker">Stage 2 of 5 • Stratigraphy Stacker (${state.strataSolved ? '4/4 Locked ✓' : `${usedSet.size}/4 Placed`})</span>
              <h3 class="ks2lab-card-title">Stack the Must Farm Trench Layers</h3>
              <p class="ks2lab-card-prose">
                Build the cross-section like an archaeologist: the <strong>oldest event goes at the BOTTOM</strong> and today’s dig goes at the <strong>TOP</strong>. Tap a layer chip (or drag it) to fill the highlighted slot! Compare with ${renderGlossaryTermHTML('waterlogged', 'Soaked in water with no air inside, stopping rot-germs from living.')} mud afterwards.
              </p>

              <div class="ks2lab-strata-stack" role="group" aria-label="Fenland trench cross-section slots from top to bottom">
                ${displayIndices
                  .map((slotIdx) => {
                    const val = state.strataSlots[slotIdx];
                    const isAct = !state.strataSolved && state.strataActiveSlot === slotIdx;
                    const cls = state.strataSolved ? 'is-locked' : val ? 'is-filled' : isAct ? 'is-active' : '';
                    return `
                      <div class="ks2lab-strata-slot ${cls}" data-strata-slot="${slotIdx}">
                        <button type="button" class="ks2lab-strata-slot-btn" data-strata-slot="${slotIdx}" ${state.strataSolved ? 'disabled' : ''}>
                          <small>${STRATA_SLOT_NAMES[slotIdx]}</small>
                          <span>${val ? `${state.strataSolved ? '✓ ' : ''}${labelOf(val)}` : isAct ? 'Tap a layer below to place here…' : '(Empty layer)'}</span>
                        </button>
                        ${
                          !state.strataSolved && val
                            ? `<div class="ks2lab-move-col">
                                 <button type="button" class="ks2lab-move-btn" data-strata-move="${slotIdx}:1" ${slotIdx === 3 ? 'disabled' : ''} aria-label="Move layer up">▲</button>
                                 <button type="button" class="ks2lab-move-btn" data-strata-move="${slotIdx}:-1" ${slotIdx === 0 ? 'disabled' : ''} aria-label="Move layer down">▼</button>
                               </div>`
                            : ''
                        }
                      </div>
                    `;
                  })
                  .join('')}
              </div>

              ${
                !state.strataSolved
                  ? `
                  <div class="ks2lab-strata-tray" role="group" aria-label="Scrambled archaeological layers">
                    ${STRATA_LAYERS.map((l) => {
                      const used = usedSet.has(l.id);
                      return `<button type="button" class="ks2lab-strata-chip ${used ? 'is-used' : ''}" data-strata-pick="${l.id}" draggable="true">${used ? '● ' : '+ '}${l.short}</button>`;
                    }).join('')}
                  </div>
                  <button type="button" class="ks2lab-cta-primary" id="mf-check-strata-btn" style="margin-top:9px;" ${allPlaced ? '' : 'disabled'}>
                    Check Trench Layers
                  </button>
                `
                  : `<p class="ks2lab-quiz-feedback" style="border-left:3px solid #22c55e;">✓ ${state.strataFeedback || 'Stratigraphy locked! Now click “🏜️ Compare: Ordinary Dry Land Soil” on the left!'}</p>`
              }
              ${
                state.strataFeedback && !state.strataSolved && !cooldown.isCoolingDown()
                  ? `<p class="ks2lab-quiz-feedback" style="border-left:3px solid #ef4444;">${state.strataFeedback}</p>`
                  : ''
              }
            </div>
            <div id="ks2-mf-cooldown-slot"></div>
            <div id="ks2-mf-hint-slot">${renderHintSlotHTML('stage2')}</div>
          </div>
        </div>
      `;
    }

    if (state.step === 'stage3') {
      const selected = TRENCH_FINDS.find((f) => f.id === state.selectedFindId) || TRENCH_FINDS[0];
      const selectedIsDug = state.dugFinds.has(selected.id);
      const allDug = state.dugFinds.size >= 6;
      const presDone = state.presSortedIds.size >= PRESERVATION_SORT_ITEMS.length;
      const curPres =
        PRESERVATION_SORT_ITEMS.find((p) => !state.presSortedIds.has(p.id)) ||
        PRESERVATION_SORT_ITEMS[PRESERVATION_SORT_ITEMS.length - 1];

      return `
        <div class="ks2lab-workspace">
          <div class="ks2lab-visual-col">
            <div class="ks2lab-svg-frame">${renderTrenchMapSVG()}</div>
            <div class="ks2lab-plate-card">
              <div class="ks2lab-plate-frame">
                <img src="${selectedIsDug ? selected.plate : ASSETS.digSite}" alt="${selectedIsDug ? selected.name : 'Must Farm excavation trench'}" class="archival-image" />
              </div>
              <div>
                <div class="ks2lab-plate-kicker">Verified Trench Plate • ${selectedIsDug ? selected.coord : 'Cambridgeshire Silt'}</div>
                <p class="ks2lab-plate-caption">${selectedIsDug ? selected.plateCaption : 'Tap any trench square on the photo grid above to gently brush away wet silt and inspect the find!'}</p>
              </div>
            </div>
          </div>

          <div class="ks2lab-panel-col">
            ${renderTaskCalloutHTML(
              'stage3',
              allDug
                ? 'Now sort the 4 finds in the Preservation Tray below: Saved ONLY by Wet Mud vs. Survives in Dry Soil Too!'
                : 'Tap all 6 trench squares (A1–B3) to uncover every find, then sort 4 finds in the Preservation Tray to unlock Stage 4.',
              'stage4',
              'Next: Trade Sorter',
            )}
            <div class="ks2lab-card">
              <span class="ks2lab-card-kicker">Stage 3 of 5 • Dig (${state.dugFinds.size}/6) + Preservation Sort (${state.presSortedIds.size}/4)</span>
              <h3 class="ks2lab-card-title">Excavate the Must Farm Trench Grid</h3>
              <p class="ks2lab-card-prose">
                Like an ${renderGlossaryTermHTML('archaeologist', 'A scientist who digs carefully to learn how people lived long ago.')}, tap all six grid squares! Inspect porridge, ${renderGlossaryTermHTML('lime-bast', 'Soft inner bark from lime trees, spun into fine thread for cloth.')} cloth, and bronze tools.
              </p>
              <div class="ks2lab-find-log" role="list" aria-label="Excavation Find Log">
                ${TRENCH_FINDS.map((f) => {
                  const dug = state.dugFinds.has(f.id);
                  const sel = state.selectedFindId === f.id;
                  return `
                    <div role="listitem" class="ks2lab-find-log-row ${dug ? 'is-dug' : ''} ${sel ? 'is-selected' : ''}">
                      <strong>${dug ? `✓ ${f.icon} ${f.name}` : `◻ ${f.coord} (unexcavated)`}</strong>
                      <small>${dug ? f.coord : 'Tap photo grid'}</small>
                    </div>
                  `;
                }).join('')}
              </div>

              ${
                allDug
                  ? `
                  <div class="ks2lab-sorter-prompt" style="margin-top:10px;">
                    <div class="ks2lab-card-kicker">Museum Preservation Tray • ${presDone ? '4/4 Sorted ✓' : `Item ${state.presSortedIds.size + 1} of 4`}</div>
                    ${
                      presDone
                        ? `<p class="ks2lab-detail-text" style="color:#86efac;font-weight:700;">✓ Brilliant! Organic wood and cloth needed airless wet mud, while bronze and glass last in dry soil too.</p>`
                        : `
                        <h4 class="ks2lab-detail-title" style="font-size:0.96rem;margin-top:2px;">${curPres.icon} ${curPres.name}</h4>
                        <div class="ks2lab-bucket-row" style="margin-top:6px;">
                          <button type="button" class="ks2lab-bucket-btn" data-pres-sort="wet_only">🌊 Saved ONLY by Wet Mud</button>
                          <button type="button" class="ks2lab-bucket-btn" data-pres-sort="dry_ok">🪨 Survives in Dry Soil Too</button>
                        </div>
                      `
                    }
                    ${
                      state.presFeedback && !cooldown.isCoolingDown()
                        ? `<p class="ks2lab-quiz-feedback" style="border-left:3px solid ${state.presFeedbackWrong ? '#ef4444' : '#22c55e'};">${state.presFeedback}</p>`
                        : ''
                    }
                  </div>
                `
                  : `
                  <div class="ks2lab-detail-box">
                    <h4 class="ks2lab-detail-title">${selectedIsDug ? `${selected.icon} ${selected.name} (${selected.coord})` : 'Trowel Ready!'}</h4>
                    <p class="ks2lab-detail-text">
                      ${selectedIsDug ? selected.summary : 'Tap any muddy square to gently uncover your first Bronze Age find.'}
                    </p>
                  </div>
                `
              }
            </div>
            <div id="ks2-mf-cooldown-slot"></div>
            <div id="ks2-mf-hint-slot">${renderHintSlotHTML('stage3')}</div>
          </div>
        </div>
      `;
    }

    if (state.step === 'stage4') {
      const doneAll = state.sortedTradeIds.size >= TRADE_ITEMS.length;
      const currentItem =
        TRADE_ITEMS.find((t) => !state.sortedTradeIds.has(t.id)) || TRADE_ITEMS[TRADE_ITEMS.length - 1];

      return `
        <div class="ks2lab-workspace">
          <div class="ks2lab-visual-col">
            <div class="ks2lab-svg-frame">${renderTradeMapSVG()}</div>
            <div class="ks2lab-plate-card">
              <div class="ks2lab-plate-frame">
                <img src="${ASSETS.doverBoat}" alt="The Dover Bronze Age sewn-plank oak boat displayed in Dover Museum glass gallery" class="archival-image" />
              </div>
              <div>
                <div class="ks2lab-plate-kicker">Channel Crossing • Dover Boat (c. 1550 BC — ~700 yrs earlier than Must Farm)</div>
                <p class="ks2lab-plate-caption">Thick oak planks stitched together with twisted yew branches and sealed with moss carried metal ingots and beads across the English Channel.</p>
              </div>
            </div>
          </div>

          <div class="ks2lab-panel-col">
            ${renderTaskCalloutHTML(
              'stage4',
              'Read each scientific clue below and sort all 6 Must Farm finds into Local Fenland Craft or Long-Distance Trade to unlock Stage 5.',
              'stage5',
              'Next: Field Report',
            )}
            <div class="ks2lab-card">
              <span class="ks2lab-card-kicker">Stage 4 of 5 • Evidence Sorter (${state.sortedTradeIds.size}/${TRADE_ITEMS.length} Sorted)</span>
              <h3 class="ks2lab-card-title">Made Locally in the Fens vs Overseas Trade</h3>
              <p class="ks2lab-card-prose">
                Traders sailed a ${renderGlossaryTermHTML('sewn-plank boat', 'A boat made of oak planks stitched tight with twisted yew branches and moss.')} across the Channel. Sort each clue into the matching basket!
              </p>

              ${
                doneAll
                  ? `
                <div class="ks2lab-detail-box" style="border-left-color:#22c55e;">
                  <h4 class="ks2lab-detail-title">✓ All 6 Trade Clues Sorted!</h4>
                  <p class="ks2lab-detail-text">
                    Families made woodcraft at home and traded across Europe for bronze and beads. At Flag Fen, people also lowered bronze shields and swords into sacred waters!
                  </p>
                </div>
              `
                  : `
                <div class="ks2lab-sorter-prompt">
                  <div>
                    <div class="ks2lab-card-kicker">Clue ${state.sortedTradeIds.size + 1} of ${TRADE_ITEMS.length}</div>
                    <h4 class="ks2lab-detail-title" style="font-size:1rem;margin-top:2px;">${currentItem.name}</h4>
                    <p class="ks2lab-detail-text" style="margin-top:4px;">${currentItem.clue}</p>
                  </div>
                  <div class="ks2lab-bucket-row">
                    <button type="button" class="ks2lab-bucket-btn" data-sort-bucket="local">
                      🌾 Made Locally in the Fens
                    </button>
                    <button type="button" class="ks2lab-bucket-btn" data-sort-bucket="overseas">
                      ⛵ Traded Across Long Networks
                    </button>
                  </div>
                </div>
              `
              }

              ${
                state.tradeFeedback && !(state.tradeFeedbackWrong && cooldown.isCoolingDown())
                  ? `<p class="ks2lab-quiz-feedback" style="border-left:3px solid ${state.tradeFeedbackWrong ? '#ef4444' : '#22c55e'};">${state.tradeFeedback}</p>`
                  : ''
              }
            </div>
            <div id="ks2-mf-cooldown-slot"></div>
            <div id="ks2-mf-hint-slot">${renderHintSlotHTML('stage4')}</div>
          </div>
        </div>
      `;
    }

    // Stage 5: Chief Archaeologist's Report & Detective Certificate
    const allSolved = isStageComplete('stage5');
    const locksCount = getLocksCount();
    const remainingLocks = 4 - locksCount;
    const fullyComplete = isLabFullyComplete();
    return `
      <div>
        <div class="ks2lab-card" style="margin-bottom:14px;">
          <div class="ks2lab-card-header">
            <span class="ks2lab-card-kicker">Stage 5 of 5 • Chief Archaeologist’s Evidence Synthesis</span>
            <span class="ks2lab-badge">${state.reportCredited.size}/4 Verified</span>
          </div>
          <h3 class="ks2lab-card-title">Complete Your Must Farm Excavation Report</h3>
          <p class="ks2lab-card-prose">
            Use the primary clues you uncovered across Stages 1 to 4 to verify all four findings in the Cambridgeshire Wetland Archive.
          </p>
        </div>

        <div class="ks2lab-quiz-grid">
          ${REPORT_QUESTIONS.map((q) => {
            const picked = state.reportAnswers[q.id];
            const solved = q.options.some((o) => o.id === picked && o.correct);
            return `
              <div class="ks2lab-quiz-card ${solved ? 'is-solved' : ''}">
                <p class="ks2lab-quiz-q">${q.question}</p>
                <div class="ks2lab-opt-stack">
                  ${q.options
                    .map((o) => {
                      let cls = '';
                      if (picked === o.id) cls = o.correct ? 'is-correct' : 'is-wrong';
                      return `<button type="button" class="ks2lab-opt-btn ${cls}" data-report-q="${q.id}" data-report-opt="${o.id}">${o.label}</button>`;
                    })
                    .join('')}
                </div>
                ${
                  picked
                    ? `<p class="ks2lab-quiz-feedback">${solved ? `✓ ${q.feedback}` : 'Not quite—check your wetland excavation clues and try the other evidence statement!'}</p>`
                    : ''
                }
              </div>
            `;
          }).join('')}
        </div>

        <div id="ks2-mf-cooldown-slot"></div>
        <div id="ks2-mf-hint-slot">${renderHintSlotHTML('stage5')}</div>

        <div style="margin:10px 0;display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="ks2lab-cta-primary" style="width:auto;padding:10px 18px;" data-cinema-start="epilogue">
            🎬 Watch 2-Scene Voiced Must Farm Ending
          </button>
        </div>

        ${
          fullyComplete
            ? `
          <div class="ks2lab-cert-banner">
            <div>
              <div class="ks2lab-kicker" style="color:#fde047;">🏅 OFFICIAL FIELDWORK COMMENDATION • HISTORYSTEP</div>
              <h3 class="ks2lab-card-title" style="font-size:1.35rem;">Junior Bronze Age Archaeologist Badge Unlocked!</h3>
              <div class="ks2lab-cert-pillars">
                <span class="ks2lab-cert-pill">✓ Stilted Roundhouse (c. 900–850 BC)</span>
                <span class="ks2lab-cert-pill">✓ Waterlogged Mud Preservation</span>
                <span class="ks2lab-cert-pill">✓ 6/6 Must Farm Trench Finds</span>
                <span class="ks2lab-cert-pill">✓ Overseas Bronze Age Trade</span>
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
                : 'Complete all 4 quick checks above to unlock your <strong>Junior Archaeologist Badge</strong>, <strong>Historian’s Case Report</strong>, and Homework Code.'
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

    let statusMsg = '<strong>Cover</strong> • Ready to launch Stage 1';
    if (state.step === 'prologue') {
      statusMsg = '<strong>Opening Story</strong> • Meet Must Farm, c. 900–850 BC';
    } else if (state.step === 'epilogue') {
      statusMsg = '<strong>Final Reveal</strong> • 3,000 years beneath Cambridgeshire mud';
    } else if (state.step === 'stage1') {
      statusMsg = curDone
        ? '<strong>✓ Stage 1 Complete!</strong> Ready for Stage 2'
        : `<strong>Stage 1 of 5</strong> • Inspect ${state.zonesFound.size}/4 zones + Quick Check`;
    } else if (state.step === 'stage2') {
      statusMsg = curDone
        ? '<strong>✓ Stage 2 Complete!</strong> Ready to excavate'
        : `<strong>Stage 2 of 5</strong> • Stack 4 layers (${state.strataSolved ? '✓' : 'open'}) + Dry Soil`;
    } else if (state.step === 'stage3') {
      statusMsg = curDone
        ? '<strong>✓ Stage 3 Complete!</strong> Dig &amp; preservation sort done'
        : `<strong>Stage 3 of 5</strong> • Dug ${state.dugFinds.size}/6 • Sorted ${state.presSortedIds.size}/4`;
    } else if (state.step === 'stage4') {
      statusMsg = curDone
        ? '<strong>✓ Stage 4 Complete!</strong> Trade network mapped'
        : `<strong>Stage 4 of 5</strong> • Sorted ${state.sortedTradeIds.size}/${TRADE_ITEMS.length} trade clues`;
    } else if (state.step === 'stage5') {
      const remainingLocks = 4 - getLocksCount();
      statusMsg = isLabFullyComplete()
        ? `<strong>🏆 Lab Complete!</strong> Final Score: ${state.score} pts`
        : curDone
          ? `<strong>${remainingLocks} of 4 locks still open</strong> — finish them to unlock your full Certificate and Homework Code.`
          : `<strong>Stage 5 of 5</strong> • Verified ${state.reportCredited.size}/4 report findings`;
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
      eraTag: 'BRONZE AGE • c. 900–850 BC',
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
      const brandEl = shellEl.querySelector('#ks2-mf-brand');
      const topEl = shellEl.querySelector('#ks2-mf-topbar');
      const speechEl = shellEl.querySelector('#ks2-mf-speech');
      const bodyEl = shellEl.querySelector('#ks2-mf-body');
      const navEl = shellEl.querySelector('#ks2-mf-bottom');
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

  // Mount persistent shell once (`CLS = 0`)
  container.innerHTML = `
    <div class="ks2lab-shell theme-must-farm ${state.isFullscreen ? 'ks2lab-is-fullscreen' : ''}">
      <div id="ks2-mf-brand"></div>
      <div class="ks2lab-topbar" id="ks2-mf-topbar"></div>
      <div class="ks2lab-speech-bar" id="ks2-mf-speech" aria-live="polite"></div>
      <div class="ks2lab-stage-slot" id="ks2-mf-body"></div>
      <div class="ks2lab-bottom-nav" id="ks2-mf-bottom"></div>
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
        'HistoryStep — Must Farm Case File (c. 900–850 BC)',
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
    const sel = e.target.closest('#ks2-mf-mob-select');
    if (sel && sel.value) {
      sound.click();
      goToStep(sel.value);
    }
  });

  shellEl.addEventListener('dragstart', (e) => {
    const chip = e.target.closest('[data-strata-pick]');
    if (chip && e.dataTransfer) {
      e.dataTransfer.setData('text/plain', chip.getAttribute('data-strata-pick') || '');
      e.dataTransfer.effectAllowed = 'move';
    }
  });

  shellEl.addEventListener('dragover', (e) => {
    if (e.target.closest('[data-strata-slot]')) e.preventDefault();
  });

  shellEl.addEventListener('drop', (e) => {
    const slotEl = e.target.closest('[data-strata-slot]');
    if (!slotEl || state.strataSolved) return;
    e.preventDefault();
    const id = e.dataTransfer?.getData('text/plain');
    const sIdx = Number(slotEl.getAttribute('data-strata-slot'));
    const layer = STRATA_LAYERS.find((l) => l.id === id);
    if (!layer || Number.isNaN(sIdx)) return;
    const prevIdx = state.strataSlots.indexOf(id);
    if (prevIdx >= 0) state.strataSlots[prevIdx] = '';
    state.strataSlots[sIdx] = id;
    state.firePhaseIdx = layer.phaseIdx;
    state.soilCompareMode = 'waterlogged';
    const nextEmpty = state.strataSlots.findIndex((x) => !x);
    if (nextEmpty >= 0) state.strataActiveSlot = nextEmpty;
    sound.click();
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
      const arr = mode === 'epilogue' ? MUST_FARM_EPILOGUE : MUST_FARM_PROLOGUE;
      state.cinemaIdx = Math.min(arr.length - 1, (state.cinemaIdx || 0) + 1);
      sound.click();
      render(false);
      playMfCinemaClip(mode === 'epilogue' ? 'epilogue' : 'prologue', state.cinemaIdx);
      return;
    }

    const cDot = e.target.closest('[data-cinema-dot]');
    if (cDot) {
      state.cinemaIdx = Number(cDot.getAttribute('data-cinema-dot')) || 0;
      render(false);
      playMfCinemaClip(state.step === 'epilogue' ? 'epilogue' : 'prologue', state.cinemaIdx);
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

    // Stage 1: Roundhouse zones
    const zoneEl = e.target.closest('[data-zone-pick]');
    if (zoneEl) {
      const zId = zoneEl.getAttribute('data-zone-pick');
      const z = ROUNDHOUSE_ZONES.find((item) => item.id === zId);
      if (!z) return;
      state.activeZoneId = z.id;
      if (!state.zonesFound.has(z.id)) {
        state.zonesFound.add(z.id);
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

    const s1CheckBtn = e.target.closest('[data-s1-check]');
    if (s1CheckBtn) {
      if (cooldown.isCoolingDown()) return;
      const v = s1CheckBtn.getAttribute('data-s1-check');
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
          '🪵',
          'Bryn • Imagined Bronze Age Voice',
          'Spot-on! Eels swam below our floor, reeds made roofs, and log boats floated nearby.',
          !sound.muted,
        );
      } else {
        state.stage1Check = v || 'wrong';
        hints.recordWrongAttempt('stage1', 'Check the 4 roundhouse zones: river reeds, eels, and log boats explain why families built over the water.');
        cooldown.trigger('Think about the flat Fenland rivers. Why build on stilts above slow water?');
        sound.warn();
        say(
          '🔥',
          'Dr Maya Patel • Museum Guide',
          'Think about the flat Fenland rivers. What useful things did slow water give families?',
          !sound.muted,
        );
      }
      save();
      render(false);
      return;
    }

    // Stage 2: Stratigraphy Stacker Controls (instant experimentation)
    const strataMoveBtn = e.target.closest('[data-strata-move]');
    if (strataMoveBtn && !state.strataSolved) {
      const [idxStr, dirStr] = (strataMoveBtn.getAttribute('data-strata-move') || '').split(':');
      const sIdx = Number(idxStr);
      const nextIdx = sIdx + Number(dirStr);
      if (sIdx >= 0 && sIdx < 4 && nextIdx >= 0 && nextIdx < 4) {
        const tmp = state.strataSlots[nextIdx];
        state.strataSlots[nextIdx] = state.strataSlots[sIdx];
        state.strataSlots[sIdx] = tmp;
        state.strataActiveSlot = nextIdx;
        sound.click();
        save();
        render(false);
      }
      return;
    }

    const strataSlotBtn = e.target.closest('[data-strata-slot]');
    if (strataSlotBtn && !state.strataSolved) {
      const sIdx = Number(strataSlotBtn.getAttribute('data-strata-slot'));
      if (!Number.isNaN(sIdx)) {
        if (state.strataSlots[sIdx] && state.strataActiveSlot === sIdx) {
          state.strataSlots[sIdx] = '';
        }
        state.strataActiveSlot = sIdx;
        sound.click();
        save();
        render(false);
      }
      return;
    }

    const strataPickBtn = e.target.closest('[data-strata-pick]');
    if (strataPickBtn && !state.strataSolved) {
      const lid = strataPickBtn.getAttribute('data-strata-pick');
      const layer = STRATA_LAYERS.find((l) => l.id === lid);
      if (!layer) return;
      const existing = state.strataSlots.indexOf(lid);
      if (existing >= 0) state.strataSlots[existing] = '';
      state.strataSlots[state.strataActiveSlot] = lid;
      state.firePhaseIdx = layer.phaseIdx;
      state.soilCompareMode = 'waterlogged';
      state.strataFeedback = '';
      const nextEmpty = state.strataSlots.findIndex((x) => !x);
      if (nextEmpty >= 0) state.strataActiveSlot = nextEmpty;
      sound.click();
      save();
      render(false);
      return;
    }

    if (e.target.closest('#mf-check-strata-btn')) {
      if (cooldown.isCoolingDown() || state.strataSolved) return;
      if (!state.strataSlots.every(Boolean)) return;
      const exact = STRATA_TARGET.every((id, i) => state.strataSlots[i] === id);
      if (exact) {
        state.strataSolved = true;
        FIRE_PHASES.forEach((p) => state.phasesVisited.add(p.id));
        state.strataFeedback = 'Order verified: Fire (c. 850 BC) → Airless River Silt → 3,000 yrs Peat → 2015–16 Dig!';
        state.strataFeedbackWrong = false;
        if (!state.strataScored) {
          state.strataScored = true;
          addScore(25);
        }
        cooldown.reset();
        sound.success();
        say('🌊', 'Dr Maya Patel • Stratigraphy Verified!', 'Spot-on! Now click Dry Land Soil under the photo to see why air makes wood rot!', !sound.muted);
        if (isStageComplete('stage2')) {
          hints.markSolved('stage2');
          checkStageFreshUnlock('stage2');
        }
      } else {
        state.strataFeedback = 'In archaeology, the OLDEST layer sits at the BOTTOM (Layer 1) and today’s dig sits at the TOP (Layer 4)!';
        state.strataFeedbackWrong = true;
        hints.recordWrongAttempt('stage2', 'Stratigraphy order: fire happened first (bottom), then silt, then peat, then today’s dig (top).');
        cooldown.trigger(state.strataFeedback);
        sound.warn();
      }
      save();
      render(false);
      return;
    }

    // Stage 3: Preservation Sort (Wet Mud Only vs Dry Soil Too)
    const presBtn = e.target.closest('[data-pres-sort]');
    if (presBtn) {
      if (cooldown.isCoolingDown()) return;
      const bucket = presBtn.getAttribute('data-pres-sort');
      const curItem = PRESERVATION_SORT_ITEMS.find((p) => !state.presSortedIds.has(p.id));
      if (!curItem) return;
      if (bucket === curItem.bucket) {
        state.presSortedIds.add(curItem.id);
        state.presFeedback = `✓ ${curItem.explain}`;
        state.presFeedbackWrong = false;
        cooldown.reset();
        addScore(10);
        sound.success();
        if (isStageComplete('stage3')) {
          hints.markSolved('stage3');
          checkStageFreshUnlock('stage3');
        }
      } else {
        state.presFeedback = `Try the other tray! Ask: does ${curItem.name} rot when oxygen gets in?`;
        state.presFeedbackWrong = true;
        hints.recordWrongAttempt('stage3', `Preservation check for ${curItem.name}: organic wood/cloth needs airless wet mud.`);
        cooldown.trigger(state.presFeedback);
        sound.warn();
      }
      save();
      render(false);
      return;
    }

    // Stage 2: Fire & Mud Simulator
    const phaseBtn = e.target.closest('[data-fire-phase]');
    if (phaseBtn) {
      const idx = Number(phaseBtn.getAttribute('data-fire-phase'));
      const p = FIRE_PHASES[idx];
      if (!p) return;
      state.firePhaseIdx = idx;
      state.soilCompareMode = 'waterlogged';
      if (!state.phasesVisited.has(p.id)) {
        state.phasesVisited.add(p.id);
        addScore(10);
      }
      if (isStageComplete('stage2')) {
        hints.markSolved('stage2');
        checkStageFreshUnlock('stage2');
      }
      sound.click();
      say('🌊', 'Dr Maya Patel • Museum Guide', p.speech, !sound.muted);
      save();
      render(false);
      return;
    }

    const soilBtn = e.target.closest('[data-soil-mode]');
    if (soilBtn) {
      const mode = soilBtn.getAttribute('data-soil-mode');
      state.soilCompareMode = mode === 'dry' ? 'dry' : 'waterlogged';
      if (state.soilCompareMode === 'dry' && !state.comparedBothSoils) {
        state.comparedBothSoils = true;
        addScore(15);
        sound.success();
      } else {
        sound.click();
      }
      if (isStageComplete('stage2')) {
        hints.markSolved('stage2');
        checkStageFreshUnlock('stage2');
      }
      say(
        state.soilCompareMode === 'dry' ? '🏜️' : '🌊',
        'Dr Maya Patel • Museum Guide',
        state.soilCompareMode === 'dry'
          ? 'In dry soil, air lets germs rot wood and cloth away!'
          : 'Airless wet mud saved wooden wheels, spoons, and porridge for 3,000 years!',
        !sound.muted,
      );
      save();
      render(false);
      return;
    }

    // Stage 3: Trench Grid Dig
    const digEl = e.target.closest('[data-dig-tile]');
    if (digEl) {
      const fId = digEl.getAttribute('data-dig-tile');
      const find = TRENCH_FINDS.find((f) => f.id === fId);
      if (!find) return;
      state.selectedFindId = find.id;
      if (!state.dugFinds.has(find.id)) {
        state.dugFinds.add(find.id);
        addScore(12);
        sound.dig();
      } else {
        sound.click();
      }
      if (isStageComplete('stage3')) {
        hints.markSolved('stage3');
        checkStageFreshUnlock('stage3');
      }
      say(find.icon, `Found ${find.coord} • ${find.name}`, find.summary, !sound.muted);
      save();
      render(false);
      return;
    }

    // Stage 4: Trade Sorter
    const bucketBtn = e.target.closest('[data-sort-bucket]');
    if (bucketBtn) {
      if (cooldown.isCoolingDown()) return;
      const chosenBucket = bucketBtn.getAttribute('data-sort-bucket');
      const curItem = TRADE_ITEMS.find((t) => !state.sortedTradeIds.has(t.id));
      if (!curItem) return;
      if (chosenBucket === curItem.bucket) {
        state.sortedTradeIds.add(curItem.id);
        state.tradeFeedback = `✓ ${curItem.explain}`;
        state.tradeFeedbackWrong = false;
        cooldown.reset();
        addScore(12);
        if (isStageComplete('stage4')) {
          hints.markSolved('stage4');
          checkStageFreshUnlock('stage4');
        }
        sound.success();
        say('⛵', 'Maelor • Imagined Bronze Age Voice', curItem.explain, !sound.muted);
      } else {
        state.tradeFeedback = `Try the other basket! Re-read the clue for ${curItem.name}.`;
        state.tradeFeedbackWrong = true;
        hints.recordWrongAttempt('stage4', `Check where the raw material for ${curItem.name} came from.`);
        cooldown.trigger(`Pause and check: did ${curItem.name} come from local Fen plants or far away?`);
        sound.warn();
        say(
          '🔎',
          'Dr Maya Patel • Museum Guide',
          `Check where ${curItem.name} began—right beside the river or far across the sea?`,
          !sound.muted,
        );
      }
      save();
      render(false);
      return;
    }

    // Stage 5: Chief Archaeologist's Report
    const repBtn = e.target.closest('[data-report-q]');
    if (repBtn) {
      if (cooldown.isCoolingDown()) return;
      const qId = repBtn.getAttribute('data-report-q');
      const optId = repBtn.getAttribute('data-report-opt');
      const q = REPORT_QUESTIONS.find((item) => item.id === qId);
      const opt = q?.options.find((o) => o.id === optId);
      if (!q || !opt) return;
      state.reportAnswers[qId] = optId;
      if (opt.correct) {
        cooldown.reset();
        if (!state.reportCredited.has(qId)) {
          state.reportCredited.add(qId);
          addScore(state.reportHadWrong.has(qId) ? 8 : 15);
        }
        if (isStageComplete('stage5')) hints.markSolved('stage5');
        sound.success();
        say('🏅', 'Dr Maya Patel • Museum Guide', q.feedback, !sound.muted);
      } else {
        state.reportHadWrong.add(qId);
        hints.recordWrongAttempt('stage5', q.question);
        cooldown.trigger('Pause and check your Must Farm clues before picking again.');
        sound.warn();
        say('🔎', 'Dr Maya Patel • Museum Guide', 'Check your dig clues and try another answer!', !sound.muted);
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
    if (unmounted || !MUST_FARM_HINTS[state.step] || isStageComplete(state.step)) return;
    const st = hints.getStageState(state.step);
    if (st.nextTier) updateHintSlot();
  }, 1000);

  if (requestedRoom) state.step = requestedRoom;
  else if (previewAll && state.step === 'cover') state.step = 'stage1';
  cinemaVoice.bindHost(shellEl);
  ambience.setScene(SCENE_BY_STEP[state.step] ?? null);
  if (MUST_FARM_HINTS[state.step]) {
    hints.enterStage(state.step, MUST_FARM_HINTS[state.step].label);
    lastCompleteMap[state.step] = isStageComplete(state.step);
  }
  preloadStageAssets(state.step);
  render(false);

  return teardown;
}
