/**
 * Quacks & Cures: 800 Years on Call (c.1250–Present)
 * Full-Screen 6-Room Non-Mathematical Escape Investigation
 *
 * Rotates across 6 completely different cognitive domains (0 MCQs, 0 SVGs, 0 AI art):
 *  1. Verbal Forgery & Anachronism Redactor (1348 Medieval Apothecary Ledger)
 *  2. Visual & Anatomical Forensics (1543 Vesalius / 1628 Harvey vs Galen)
 *  3. Cartographic & Alibi Forensics (1854 John Snow Broad Street Soho Map)
 *  4. Audio Witness Deduction ("Unheard" style — 3 British Studio Voices)
 *  5. Process & Breakthrough Reconstruction (1917 RAMC Chain of Evacuation)
 *  6. Narrative Case Board ("Golden Idol" style — 1928–1948 Penicillin & NHS)
 */

import './quacks_cinema.css';
import { saveArcadePersonalBest } from '../arcade_audio.js';
import {
  renderEscapeA11yToolbarHTML,
  bindEscapeA11yDelegation,
  renderGlossaryTermHTML,
  createSoftPacingTimer,
  renderSoftPacingClockHTML,
  createDiagnosticCooldown,
  renderDiagnosticCooldownHTML,
  createThreeTierHintController,
  renderThreeTierHintPanelHTML,
  renderAutomatedSelfDebriefHTML,
  bindAutomatedSelfDebrief,
  createEscapeCinemaVoicePlayer,
  stopEscapeReadAloud,
} from '../../interactive_labs/escape_room_brand.js';

const STORAGE_KEY = 'hh_er_quacks_v5_state';
const VERIFICATION_PHRASE = 'GERM THEORY PENICILLIN AND NHS TRANSFORMED SURVIVAL';

const ASSETS = {
  apothecaryPainting: '/images/med_banner_kt2_2_apothecary_hall.jpg',
  plagueStreet1665: '/images/edexcel_medicine/kt12/med_l2_5_banner_plague_street_1665_wellcome_v0010608.jpg',
  fourHumours: '/images/edexcel_medicine/kt12/med_l1_2_four_humours_thurneisser_1574.jpg',
  urineFlask: '/images/edexcel_medicine/kt12/med_l1_2_physician_urine_flask_wellcome.jpg',
  vesaliusMuscle: '/images/edexcel_medicine/kt12/med_l2_3_b1_vesalius_third_muscle_man_wellcome.jpg',
  harveyValves: '/images/harvey_de_motu_cordis_valves.jpg',
  snowMap: '/images/john_snow_cholera_map.jpg',
  nightingaleWard: '/images/edexcel_medicine/kt3/med_kt3_l3_banner_nightingale_scutari_arrival.jpg',
  listerSpray: '/images/lister_carbolic_spray.jpg',
  pasteurLab: '/images/edexcel_medicine/kt3/med_banner_kt3_1_pasteur_lab.jpg',
  stretcherBearers: '/units/edexcel_medicine/assets/stretcher_bearers_gilbert_rogers.jpg',
  trenchFoot: '/images/edexcel_medicine/kt5/med_kt5_l52_b1_trench_foot_inspection_q10622.jpg',
  flemingDish: '/images/fleming_petri_dish.jpg',
  penicillinPoster: '/images/edexcel_medicine/kt4/med_kt4_4_s3_penicillin_saves_soldiers_poster.jpg',
  bevanNhs: '/images/bevan_first_day_nhs_1948.jpg',
};

const ROOM_META = [
  { id: 'room1', num: 1, title: '1348 Forgery Ledger' },
  { id: 'room2', num: 2, title: 'Vesalius vs. Galen' },
  { id: 'room3', num: 3, title: '1854 Broad Street Map' },
  { id: 'room4', num: 4, title: 'Victorian Ward Voices' },
  { id: 'room5', num: 5, title: '1917 RAMC Chain' },
  { id: 'room6', num: 6, title: '1928–1948 Case Board' },
];

const ROOM_AUDIO_GUIDES = {
  room1: {
    clip: 'quacks_room_1',
    voice: 'British Historian • London, 1348',
    script:
      'Listen to the wooden cartwheels rattling down a dark, narrow London lane in 1348. Church bells toll for the Black Death, and the air smells sharply of vinegar and burning rosemary. Before you sits an apothecary’s ledger — but three impossible modern entries have been slipped inside. Strike out every forgery.',
  },
  room2: {
    clip: 'quacks_room_2',
    voice: 'British Historian • Padua, 1543',
    script:
      'Fast-forward two centuries to Padua in 1543. Candles flicker over Andreas Vesalius’s open sketchbook. For 1,400 years, doctors copied Galen’s mistakes from dissecting animals instead of people. Look closely at the real Renaissance plates and reject the three textbook claims that human dissection proved wrong.',
  },
  room3: {
    clip: 'quacks_room_3',
    voice: 'British Historian • Soho, 1854',
    script:
      'September 1854. Over 500 Soho residents lie dead in ten terrifying days. Almost every doctor blames foul miasma drifting through the fog. Doctor John Snow walks street by street with a pen and a map, marking every death as a black bar. Read the three eyewitness slips — and pull the handle of the guilty pump.',
  },
  room4: {
    clip: 'quacks_room_4',
    voice: 'British Historian • 1854–1867',
    script:
      'Between 1854 and 1867, three breakthroughs cracked centuries of medical stagnation wide open. Listen carefully to Voices A, B, and C — each speaks from a real ward or laboratory. Notice the clues in their words, tone, and smells, then match each pioneer to their discovery.',
  },
  room5: {
    clip: 'quacks_room_5',
    voice: 'British Historian • Western Front, 1917',
    script:
      '1917, behind the mud and shell craters of the Western Front. Stretcher-bearers wade knee-deep carrying wounded soldiers down a carefully organised chain from front-line dugouts to surgical tents and base hospitals. Put the four medical stations in order, then match each wartime breakthrough to where it saved the most lives.',
  },
  room6: {
    clip: 'quacks_room_6',
    voice: 'British Historian • 1928–1948',
    script:
      'Twenty years change human survival forever. A forgotten Petri dish in 1928, painstaking chemistry in Oxford, wartime factories crossing the Atlantic, and finally the bright doors of Park Hospital in July 1948. Study the three real exhibits and complete the archive statement to seal eight hundred years of history.',
  },
};

const PROLOGUE = [
  {
    voClip: 'quacks_pro_1',
    credit: 'LONDON • 1348 TO 1665',
    heading: 'Blind to the Invisible Enemy',
    img: ASSETS.plagueStreet1665,
    alt: 'Historic engraving of London streets during the Great Plague of 1665',
    caption: 'The Great Plague in London (1665) • Wellcome Collection',
    narration:
      'For centuries, epidemics tore through crowded towns. University physicians checked star charts and urine flasks, blind to the invisible bacteria spreading disease.',
  },
  {
    voClip: 'quacks_pro_2',
    credit: 'EIGHT HUNDRED YEARS ON CALL • c.1250–1948',
    heading: 'Six Investigations. Six Ways to Think.',
    img: ASSETS.pasteurLab,
    alt: 'Nineteenth-century engraving of Louis Pasteur inside his Paris laboratory',
    caption: 'Louis Pasteur in His Laboratory • Evidence slowly replaced tradition',
    narration:
      'Spot medieval forgeries, audit Renaissance anatomy, solve Soho’s 1854 outbreak map, identify three witness voices, order the 1917 evacuation chain, and seal the 1948 NHS archive.',
  },
];

const EPILOGUE = [
  {
    voClip: 'quacks_end_1',
    credit: 'FINALE • THE SCIENTIFIC TURNING POINT (1854–1900)',
    heading: 'Five Centuries of Stagnation Broken',
    img: ASSETS.listerSpray,
    alt: '1882 surgical engraving of Joseph Lister’s carbolic acid steam spray during an operation',
    caption: 'Antiseptic Operating Theatre (1882) • Post-surgery deaths dropped from 46% to 15%',
    narration:
      'Once Pasteur, Koch, Snow, Nightingale, and Lister tested real evidence instead of copying ancient books, survival rates jumped sharply.',
  },
  {
    voClip: 'quacks_end_2',
    credit: 'FINALE • 5 JULY 1948',
    heading: 'Universal Care & Penicillin',
    img: ASSETS.bevanNhs,
    alt: 'Health Minister Aneurin Bevan greeting young patient Sylvia Diggory at Park Hospital, Manchester on 5 July 1948',
    caption: 'Park Hospital, Manchester • Day 1 of the National Health Service (1948)',
    narration:
      'Government funding, wartime teamwork, mass-produced penicillin, and the NHS built modern healthcare — reminding us that science must always be checked and defended.',
  },
];

const HINT_CONFIG = {
  room1: {
    label: 'Room 1 • 1348 Forgery Ledger',
    tier1: 'Ask: could a medieval clerk in 1348 have owned microscopes, antibiotics, or a modern health service?',
    tier2: 'Real 1348 beliefs were miasma (bad air), balancing the Four Humours, and burning scented herbs.',
    tier3: 'Strike out the three impossible modern entries: penicillin tablets, germ microscope, and free NHS ward.',
  },
  room2: {
    label: 'Room 2 • Vesalius vs. Galen',
    tier1: 'Galen dissected apes and pigs — Vesalius (1543) and Harvey (1628) actually checked human bodies.',
    tier2: 'Check which claims are clearly true from living observation (skull protects brain; wrist pulse beats).',
    tier3: 'Reject the 3 errors: two-bone lower jaw, invisible holes in the heart septum, and liver burning up new blood.',
  },
  room3: {
    label: 'Room 3 • Broad Street Map',
    tier1: 'Read the three eyewitness slips carefully — notice who lived near the deaths yet drank DIFFERENT water.',
    tier2: 'The Hampstead widow lived 4 miles away from Soho bad air, yet died after drinking carted Broad Street water.',
    tier3: 'Select the Broad Street Pump pin in the very centre of the black death cluster and press Remove Pump Handle.',
  },
  room4: {
    label: 'Room 4 • Victorian Ward Voices',
    tier1: 'Listen (or expand the transcript) for each pioneer’s signature clue: drains & sheets, carbolic spray, or swan-neck flask.',
    tier2: 'Voice A mentions Scutari barrack wards; Voice B mentions Glasgow compound fractures; Voice C describes boiled broth.',
    tier3: 'Match: Voice A → Florence Nightingale, Voice B → Joseph Lister, Voice C → Louis Pasteur.',
  },
  room5: {
    label: 'Room 5 • 1917 RAMC Chain',
    tier1: 'Follow a wounded soldier moving AWAY from the trenches: tiny dugout first, largest hospital last.',
    tier2: 'Station order: Regimental Aid Post → Advanced Dressing Station → Casualty Clearing Station → Base Hospital.',
    tier3: 'Pair: Thomas Splint → Aid Post/ADS, Stored Blood Bank → CCS, Mobile X-Ray Unit → Base Hospital.',
  },
  room6: {
    label: 'Room 6 • 1928–1948 Archive Board',
    tier1: 'Match each date on the three exhibits to the blank: 1928 Petri dish, 1941 purification, 1944 D-Day doses, 1948 hospital.',
    tier2: 'Two chips (Galen’s Four Humours and Laissez-faire Councils) are wrong eras — ignore them!',
    tier3: 'Fill left-to-right: Alexander Fleming → Florey & Chain → Wartime Government Funding → Aneurin Bevan’s NHS.',
  },
};

/* ── ROOM 1: 1348 LEDGER PHRASES ────────────────────────────────────────── */
const R1_PHRASES = {
  miasma: { text: 'foul miasma hanging over the gutter', forgery: false, note: 'Authentic 1348 belief: medieval people blamed bad, smelly air for carrying plague.' },
  penicillin: { text: 'antibiotic penicillin tablets', forgery: true, note: 'FORGERY STRUCK: Penicillin was not discovered until 1928!' },
  humours: { text: 'bled the arm to rebalance the Four Humours', forgery: false, note: 'Authentic 1348 belief: physicians followed Galen’s theory of blood, phlegm, and bile.' },
  microscope: { text: 'checked sputum under a high-power germ microscope', forgery: true, note: 'FORGERY STRUCK: Germ microscopes did not exist in the 1300s!' },
  herbs: { text: 'burned rosemary posies and vinegar', forgery: false, note: 'Authentic 1348 belief: strong sweet smells were used to push away bad air.' },
  nhs: { text: 'referred the peasant to a free NHS surgical ward', forgery: true, note: 'FORGERY STRUCK: The NHS did not open until 5 July 1948!' },
};

/* ── ROOM 2: ANATOMY CLAIMS ─────────────────────────────────────────────── */
const R2_CLAIMS = [
  { id: 'jawbone', text: 'The human lower jaw is made of two separate bones.', error: true, explain: 'Rejected! Vesalius proved in 1543 that the human jaw is ONE single bone (Galen only saw two in dogs/apes).' },
  { id: 'skull', text: 'The human skull protects the brain inside hard bone plates.', error: false, explain: 'Accurate! Keep this claim — human dissection confirms the skull shields the brain.' },
  { id: 'septum', text: 'Blood passes through invisible holes in the heart septum.', error: true, explain: 'Rejected! Vesalius proved the heart’s dividing wall (septum) has NO invisible holes.' },
  { id: 'pulse', text: 'A living patient’s pulse can be felt beating in the wrist.', error: false, explain: 'Accurate! Doctors had observed wrist pulses since ancient times.' },
  { id: 'liver', text: 'The liver constantly burns up new blood instead of the heart pumping it round.', error: true, explain: 'Rejected! William Harvey (1628) proved the heart pumps blood continuously in one-way circulation.' },
];

/* ── ROOM 3: JOHN SNOW 1854 MAP ─────────────────────────────────────────── */
const R3_PUMPS = {
  broad: {
    id: 'broad',
    label: 'Broad St Pump',
    left: '53.5%',
    top: '48%',
    report: '<strong>Broad Street Pump:</strong> Surrounded by the densest black bars of deaths on Snow’s map. Shares a wall with a leaking household cesspit.',
  },
  marlborough: {
    id: 'marlborough',
    label: 'Marlborough',
    left: '34%',
    top: '38.5%',
    report: '<strong>Little Marlborough Street Pump:</strong> Very few deaths cluster directly around this pump compared with Broad Street.',
  },
  warwick: {
    id: 'warwick',
    label: 'Warwick St',
    left: '44%',
    top: '72%',
    report: '<strong>Warwick Street Pump:</strong> Residents using only this southern pump stayed far healthier than families near Broad Street.',
  },
  rupert: {
    id: 'rupert',
    label: 'Rupert St',
    left: '79%',
    top: '61%',
    report: '<strong>Rupert Street Pump:</strong> Far east of the main cluster. Deaths here were scattered among visitors from Broad Street.',
  },
};

const R3_WITNESSES = {
  brewery: {
    title: 'Lion Brewery (70 Men)',
    text: 'Seventy brewery workers stood right beside Broad Street every day — yet <strong>0 died</strong>. They drank free beer instead of the street pump water.',
  },
  widow: {
    title: 'Hampstead Widow',
    text: 'She lived <strong>4 miles away</strong> from Soho’s smelly air, yet still died of cholera — because she had a bottle of Broad Street pump water brought to her every day!',
  },
  workhouse: {
    title: 'Poland St Workhouse',
    text: 'All 535 inmates lived right in the middle of the outbreak, yet only <strong>5 died</strong>. Why? The workhouse had its own private well.',
  },
};

/* ── ROOM 4: AUDIO WITNESSES ("UNHEARD" STYLE) ──────────────────────────── */
const R4_VOICES = [
  {
    id: 'a',
    label: 'Voice A',
    clip: 'quacks_voice_a',
    target: 'nightingale',
    transcript:
      '“The stench across these barrack wards is unbearable. I have ordered the drains flushed, the windows thrown wide open, every bed sheet scrubbed clean in hot water, and fresh food cooked for the men. Our mortality charts show far fewer soldiers dying from fever than from battle wounds.”',
  },
  {
    id: 'b',
    label: 'Voice B',
    clip: 'quacks_voice_b',
    target: 'lister',
    transcript:
      '“Gentlemen, before we make a single incision, soak every steel scalpel, every bandage, and both of your hands in sharp-smelling carbolic acid. Our new steam spray fills the operating room with a fine mist. Since we began killing invisible germs, post-surgery deaths dropped from 46% to 15%.”',
  },
  {
    id: 'c',
    label: 'Voice C',
    clip: 'quacks_voice_c',
    target: 'pasteur',
    transcript:
      '“Everyone insisted that rotting broth created tiny creatures out of thin air. Yet look at my glass swan-neck flask! Dust trapped inside the curved neck. As long as the neck stays unbroken, the broth stays crystal clear for months. Invisible microbes travel in from outside.”',
  },
];

const R4_PIONEERS = [
  { id: 'nightingale', name: 'Florence Nightingale' },
  { id: 'lister', name: 'Joseph Lister' },
  { id: 'pasteur', name: 'Louis Pasteur' },
];

/* ── ROOM 5: 1917 RAMC CHAIN ────────────────────────────────────────────── */
const R5_ORDER = ['rap', 'ads', 'ccs', 'base'];
const R5_STATIONS = [
  { id: 'ccs', short: 'CCS', label: 'Casualty Clearing Station (7–10 mi rear)' },
  { id: 'base', short: 'Base Hosp', label: 'Base Hospital (near Channel coast)' },
  { id: 'rap', short: 'RAP', label: 'Regimental Aid Post (front trench dugout)' },
  { id: 'ads', short: 'ADS', label: 'Advanced Dressing Station (relay post)' },
];
const R5_TOOLS = [
  { id: 'splint', name: 'Thomas Splint (cut thigh-fracture deaths 80% → 20%)', want: 'rap' },
  { id: 'blood', name: 'Stored Blood Bank (treated shock before surgery)', want: 'ccs' },
  { id: 'xray', name: 'Mobile X-Ray Unit (located hidden shrapnel safely)', want: 'base' },
];

/* ── ROOM 6: GOLDEN IDOL NARRATIVE BOARD ────────────────────────────────── */
const R6_TOKENS = [
  { id: 'fleming', label: 'Alexander Fleming' },
  { id: 'florey_chain', label: 'Florey & Chain' },
  { id: 'funding', label: 'Wartime Government Funding' },
  { id: 'bevan', label: 'Aneurin Bevan’s NHS' },
  { id: 'galen', label: 'Galen’s Four Humours' },
  { id: 'laissez', label: 'Laissez-faire Councils' },
];
const R6_TARGET = ['fleming', 'florey_chain', 'funding', 'bevan'];

export function mountQuacksAndCures(stageEl) {
  const qs = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : new URLSearchParams();
  const previewAll = ['1', 'true', 'all'].includes((qs.get('preview') || qs.get('unlock') || '').toLowerCase());
  const rawRoom = (qs.get('room') || '').toLowerCase();
  const roomMap = {
    '1': 'room1', room1: 'room1',
    '2': 'room2', room2: 'room2',
    '3': 'room3', room3: 'room3',
    '4': 'room4', room4: 'room4',
    '5': 'room5', room5: 'room5',
    '6': 'room6', room6: 'room6',
    debrief: 'debrief',
    cover: 'cover',
  };
  const requestedRoom = roomMap[rawRoom] || '';

  let saved = {};
  try {
    saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || '{}') || {};
  } catch (_) {}

  const state = {
    step: requestedRoom || (previewAll ? 'room1' : (saved.step || 'cover')),
    cinemaIdx: 0,
    muted: false,
    clueOpen: false,
    clueNudged: false,
    activeAudioClip: '',

    // Room 1
    r1Struck: new Set(Array.isArray(saved.r1Struck) ? saved.r1Struck : []),
    r1KeptNote: '',
    r1Solved: Boolean(saved.r1Solved),

    // Room 2
    r2Flagged: new Set(Array.isArray(saved.r2Flagged) ? saved.r2Flagged : []),
    r2Note: '',
    r2Solved: Boolean(saved.r2Solved),

    // Room 3
    r3Pump: saved.r3Pump || 'broad',
    r3Witness: saved.r3Witness || 'brewery',
    r3Note: '',
    r3Solved: Boolean(saved.r3Solved),

    // Room 4
    r4Assign: saved.r4Assign && typeof saved.r4Assign === 'object' ? { ...saved.r4Assign } : { a: '', b: '', c: '' },
    r4Note: '',
    r4Solved: Boolean(saved.r4Solved),

    // Room 5
    r5Seq: Array.isArray(saved.r5Seq) ? [...saved.r5Seq] : [],
    r5Pairs: saved.r5Pairs && typeof saved.r5Pairs === 'object' ? { ...saved.r5Pairs } : { splint: '', blood: '', xray: '' },
    r5Note: '',
    r5Solved: Boolean(saved.r5Solved),

    // Room 6
    r6Slots: Array.isArray(saved.r6Slots) && saved.r6Slots.length === 4 ? [...saved.r6Slots] : ['', '', '', ''],
    r6ActiveSlot: 0,
    r6Solved: Boolean(saved.r6Solved),

    // Debrief
    debriefSubmitted: Boolean(saved.debriefSubmitted),
    debriefChoice: saved.debriefChoice || '',
    debriefResponse: saved.debriefResponse || '',
    debriefChecks: Array.isArray(saved.debriefChecks) ? saved.debriefChecks : [false, false],
    scoreAwarded: Boolean(saved.scoreAwarded),
  };

  let shellEl = null;
  let unmounted = false;
  const voice = createEscapeCinemaVoicePlayer();

  const timer = createSoftPacingTimer({
    targetMinutes: 20,
    onTick: (snap) => {
      const slot = shellEl?.querySelector('#qac-clock-slot');
      if (slot) slot.innerHTML = renderSoftPacingClockHTML(snap);
    },
  });

  const hintCtrl = createThreeTierHintController({
    stages: HINT_CONFIG,
    waitGateSeconds: 30,
    onUpdate: () => {
      if (state.clueOpen) updateClueSlotOnly();
    },
  });

  if (saved.hints && typeof saved.hints === 'object') {
    Object.keys(HINT_CONFIG).forEach((sid) => {
      if (saved.hints[sid]) hintCtrl.restoreStage(sid, saved.hints[sid]);
    });
  }

  const cooldown = createDiagnosticCooldown({
    cooldownSeconds: 5,
    onTick: () => updateCooldownSlotOnly(),
    onReady: () => {
      updateCooldownSlotOnly();
      const btn = shellEl?.querySelector('#qac-r6-submit');
      if (btn && !state.r6Solved) btn.disabled = false;
    },
  });

  function saveState() {
    const hintsSnap = {};
    Object.keys(HINT_CONFIG).forEach((sid) => {
      const hs = hintCtrl.getStageState(sid);
      hintsSnap[sid] = {
        label: hs.label,
        startedAt: hs.startedAt,
        lastRevealAt: hs.lastRevealAt,
        wrongAttempts: hs.wrongAttempts,
        revealedTier: hs.revealedTier,
        completed: hs.completed,
        completionMode: hs.completionMode,
        misconceptions: hs.misconceptions,
      };
    });
    try {
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          step: state.step,
          r1Struck: [...state.r1Struck],
          r1Solved: state.r1Solved,
          r2Flagged: [...state.r2Flagged],
          r2Solved: state.r2Solved,
          r3Pump: state.r3Pump,
          r3Witness: state.r3Witness,
          r3Solved: state.r3Solved,
          r4Assign: state.r4Assign,
          r4Solved: state.r4Solved,
          r5Seq: state.r5Seq,
          r5Pairs: state.r5Pairs,
          r5Solved: state.r5Solved,
          r6Slots: state.r6Slots,
          r6Solved: state.r6Solved,
          debriefSubmitted: state.debriefSubmitted,
          debriefChoice: state.debriefChoice,
          debriefResponse: state.debriefResponse,
          debriefChecks: state.debriefChecks,
          scoreAwarded: state.scoreAwarded,
          hints: hintsSnap,
        }),
      );
    } catch (_) {}
  }

  function isRoomSolved(rid) {
    if (rid === 'room1') return state.r1Solved;
    if (rid === 'room2') return state.r2Solved;
    if (rid === 'room3') return state.r3Solved;
    if (rid === 'room4') return state.r4Solved;
    if (rid === 'room5') return state.r5Solved;
    if (rid === 'room6') return state.r6Solved;
    return false;
  }

  function playClip(clipId) {
    if (state.muted || !clipId) return;
    state.activeAudioClip = clipId;
    updateAudioButtonsOnly();
    voice.play(clipId, {
      onEnded: () => {
        if (state.activeAudioClip === clipId) {
          state.activeAudioClip = '';
          updateAudioButtonsOnly();
        }
      },
    });
  }

  function stopClip() {
    state.activeAudioClip = '';
    voice.stop();
    updateAudioButtonsOnly();
  }

  function updateAudioButtonsOnly() {
    if (!shellEl) return;
    shellEl.querySelectorAll('[data-qac-room-audio]').forEach((btn) => {
      const clip = btn.getAttribute('data-qac-room-audio');
      const on = state.activeAudioClip === clip && !state.muted;
      btn.classList.toggle('is-playing', on);
      btn.textContent = on ? '⏹ Stop Audio Guide' : '🎧 Listen to Room Guide';
    });
    shellEl.querySelectorAll('[data-qac-voice-play]').forEach((btn) => {
      const vid = btn.getAttribute('data-qac-voice-play');
      const clip = `quacks_voice_${vid}`;
      const on = state.activeAudioClip === clip && !state.muted;
      btn.classList.toggle('is-playing', on);
      btn.textContent = on ? '⏹ Stop Voice' : `▶ Play Voice ${vid.toUpperCase()}`;
    });
  }

  function renderAudioGuideHTML(roomId) {
    const g = ROOM_AUDIO_GUIDES[roomId];
    if (!g) return '';
    const on = state.activeAudioClip === g.clip && !state.muted;
    return `
      <div class="qac-audio-guide">
        <div class="qac-audio-guide-row">
          <button type="button" class="qac-audio-guide-btn ${on ? 'is-playing' : ''}" data-qac-room-audio="${g.clip}">
            ${on ? '⏹ Stop Audio Guide' : '🎧 Listen to Room Guide'}
          </button>
          <span class="qac-audio-guide-label">${g.voice}</span>
        </div>
        <details class="qac-audio-transcript">
          <summary>Read audio script</summary>
          <p>${g.script}</p>
        </details>
      </div>
    `;
  }

  function renderClueInnerHTML() {
    if (!HINT_CONFIG[state.step] || isRoomSolved(state.step)) return '';
    if (!state.clueOpen) {
      return `
        <div class="qac-clue-drawer">
          <button type="button" class="qac-clue-toggle ${state.clueNudged ? 'is-nudged' : ''}" data-qac-toggle-clue="1">💡 Need a clue?</button>
        </div>
      `;
    }
    const cfg = HINT_CONFIG[state.step];
    return `
      <div class="qac-clue-drawer">
        <button type="button" class="qac-clue-toggle" data-qac-toggle-clue="1">Hide clue</button>
        ${renderThreeTierHintPanelHTML({
          stageId: state.step,
          npcName: 'Dr Harriet Brooks',
          npcRole: 'Medical Archivist',
          stageState: hintCtrl.getStageState(state.step),
          tiers: { tier1: cfg.tier1, tier2: cfg.tier2, tier3: cfg.tier3 },
          guidedActionLabel: 'Guided Solve & Unlock Next Room',
          guidedBypassAttr: 'data-hh-guided-unlock',
        })}
      </div>
    `;
  }

  function updateClueSlotOnly() {
    const slot = shellEl?.querySelector('#qac-clue-slot');
    if (slot) slot.innerHTML = renderClueInnerHTML();
  }

  function updateCooldownSlotOnly() {
    const slot = shellEl?.querySelector('#qac-cooldown-slot');
    if (slot) {
      slot.innerHTML = renderDiagnosticCooldownHTML({
        remainingSec: cooldown.getRemainingSeconds(),
        feedbackMessage: cooldown.getFeedback(),
        heading: 'Pause & Check the Evidence',
      });
    }
  }

  function awardOnce() {
    if (!state.scoreAwarded) {
      state.scoreAwarded = true;
      saveArcadePersonalBest('edexcel_medicine', 'quacks', 'all', 100);
    }
  }

  function goToStep(nextStep) {
    if (unmounted) return;
    stopClip();
    stopEscapeReadAloud();
    cooldown.reset();
    state.step = nextStep;
    state.clueOpen = false;
    state.clueNudged = false;
    state.cinemaIdx = 0;
    if (HINT_CONFIG[nextStep]) hintCtrl.enterStage(nextStep);
    saveState();
    renderMain();
    if (nextStep === 'prologue') playClip('quacks_pro_1');
    else if (nextStep === 'epilogue') playClip('quacks_end_1');
    else if (ROOM_AUDIO_GUIDES[nextStep] && !state.muted) playClip(ROOM_AUDIO_GUIDES[nextStep].clip);
  }

  function resetAll() {
    stopClip();
    stopEscapeReadAloud();
    cooldown.reset();
    hintCtrl.reset();
    timer.reset();
    try { sessionStorage.removeItem(STORAGE_KEY); } catch (_) {}
    state.step = 'cover';
    state.cinemaIdx = 0;
    state.clueOpen = false;
    state.clueNudged = false;
    state.r1Struck.clear();
    state.r1KeptNote = '';
    state.r1Solved = false;
    state.r2Flagged.clear();
    state.r2Note = '';
    state.r2Solved = false;
    state.r3Pump = 'broad';
    state.r3Witness = 'brewery';
    state.r3Note = '';
    state.r3Solved = false;
    state.r4Assign = { a: '', b: '', c: '' };
    state.r4Note = '';
    state.r4Solved = false;
    state.r5Seq = [];
    state.r5Pairs = { splint: '', blood: '', xray: '' };
    state.r5Note = '';
    state.r5Solved = false;
    state.r6Slots = ['', '', '', ''];
    state.r6ActiveSlot = 0;
    state.r6Solved = false;
    state.debriefSubmitted = false;
    state.debriefChoice = '';
    state.debriefResponse = '';
    state.debriefChecks = [false, false];
    state.scoreAwarded = false;
    renderMain();
  }

  function applyGuidedUnlock(rid) {
    cooldown.reset();
    if (rid === 'room1') {
      state.r1Struck = new Set(['penicillin', 'microscope', 'nhs']);
      state.r1Solved = true;
    } else if (rid === 'room2') {
      state.r2Flagged = new Set(['jawbone', 'septum', 'liver']);
      state.r2Solved = true;
    } else if (rid === 'room3') {
      state.r3Pump = 'broad';
      state.r3Solved = true;
    } else if (rid === 'room4') {
      state.r4Assign = { a: 'nightingale', b: 'lister', c: 'pasteur' };
      state.r4Solved = true;
    } else if (rid === 'room5') {
      state.r5Seq = [...R5_ORDER];
      state.r5Pairs = { splint: 'rap', blood: 'ccs', xray: 'base' };
      state.r5Solved = true;
    } else if (rid === 'room6') {
      state.r6Slots = [...R6_TARGET];
      state.r6Solved = true;
      awardOnce();
    }
    hintCtrl.markSolved(rid);
    state.clueOpen = false;
    saveState();
    renderMain();
  }

  function currentLabel() {
    if (state.step === 'cover') return 'Quacks & Cures • 6 Investigations';
    if (state.step === 'prologue') return 'Opening Cinema';
    if (state.step === 'epilogue') return '1948 Finale';
    if (state.step === 'debrief') return 'Case Report';
    const m = ROOM_META.find((r) => r.id === state.step);
    return m ? `Room ${m.num} of 6 • ${m.title}` : 'Quacks & Cures';
  }

  function renderBarHTML() {
    return `
      <header class="qac-bar" role="navigation" aria-label="Quacks and Cures progress and accessibility">
        <div class="qac-progress-group">
          <div class="qac-dots">
            ${ROOM_META.map((r) => {
              const done = isRoomSolved(r.id);
              const cur = state.step === r.id;
              const unlocked = previewAll || r.num === 1 || isRoomSolved(ROOM_META[r.num - 2].id) || done || cur;
              return `<button type="button"
                              class="qac-dot ${cur ? 'is-current' : ''} ${done ? 'is-done' : ''}"
                              data-qac-go="${r.id}"
                              ${unlocked ? '' : 'disabled'}
                              title="Room ${r.num}: ${r.title}"
                              aria-label="Room ${r.num}: ${r.title}">${done ? '✓' : r.num}</button>`;
            }).join('')}
            ${previewAll ? `<button type="button" class="qac-dot ${state.step === 'debrief' ? 'is-current' : ''}" data-qac-go="debrief" style="width:auto;padding:0 8px;">Report</button>` : ''}
          </div>
          <span class="qac-bar-label">${currentLabel()}</span>
        </div>

        <div class="qac-bar-controls">
          <span id="qac-clock-slot">${renderSoftPacingClockHTML(timer.getSnapshot())}</span>
          ${renderEscapeA11yToolbarHTML({ showTimerToggle: false })}
          <button type="button" class="qac-icon-btn" id="qac-sound-btn" aria-pressed="${!state.muted}">
            <span>${state.muted ? '🔇' : '🔊'}</span>
            <span>${state.muted ? 'Muted' : 'Sound'}</span>
          </button>
          <button type="button" class="qac-icon-btn" id="qac-restart-btn" aria-label="Restart">↺</button>
        </div>
      </header>
    `;
  }

  function renderCoverHTML() {
    return `
      <section class="qac-hero" aria-label="Quacks and Cures full-screen opening">
        <img class="qac-hero-bg" src="${ASSETS.apothecaryPainting}" alt="Historic painting of a candlelit apothecary grinding herbs beside glass jars" />
        <div class="qac-hero-scrim"></div>
        <div class="qac-cinema-top">
          <span class="qac-cinema-badge">HistoryStep Escape Room • GCSE Medicine (c.1250–Present)</span>
          <span class="qac-cinema-badge">6 Non-Mathematical Investigations</span>
        </div>
        <div class="qac-hero-content">
          <span class="qac-kicker">London 1348 • Padua 1543 • Soho 1854 • Western Front 1917 • NHS 1948</span>
          <h1 class="qac-hero-title">Quacks &amp; Cures</h1>
          <p class="qac-hero-hook">
            Eight hundred years of medical mystery — zero multiple-choice quizzes. Strike out medieval forgeries, audit Renaissance anatomy, crack John Snow’s Soho outbreak map, listen to Victorian ward witnesses, order the 1917 evacuation chain, and seal the 1948 archive board.
          </p>
          <div class="qac-pills">
            <span class="qac-pill">Verbal • Visual • Map • Audio • Process • Narrative</span>
            <span class="qac-pill">British Studio Audio Guides</span>
          </div>
          <div class="qac-hero-actions">
            <button type="button" class="qac-primary-btn" id="qac-prologue-btn">Begin 800-Year Investigation (Voiced) →</button>
            <button type="button" class="qac-quiet-btn" id="qac-start-btn">Jump to Room 1 →</button>
          </div>
          <span class="qac-hero-caption">Historic Apothecary Painting • Wellcome Collection / Public Domain</span>
        </div>
      </section>
    `;
  }

  function renderCinemaHTML(kind) {
    const slides = kind === 'prologue' ? PROLOGUE : EPILOGUE;
    const idx = Math.min(state.cinemaIdx, slides.length - 1);
    const s = slides[idx];
    const isLast = idx >= slides.length - 1;
    return `
      <section class="qac-cinema-full">
        <img class="qac-hero-bg" src="${s.img}" alt="${s.alt}" />
        <div class="qac-hero-scrim"></div>
        <div class="qac-cinema-top">
          <span class="qac-cinema-badge">${kind === 'prologue' ? 'Opening Cinema' : '1948 Finale'} • Scene ${idx + 1} of ${slides.length}</span>
          <div class="qac-cinema-dots">
            ${slides.map((_, i) => `<button type="button" class="qac-cinema-dot ${i === idx ? 'is-active' : ''}" data-qac-cinema-dot="${i}" aria-label="Scene ${i + 1}"></button>`).join('')}
          </div>
        </div>
        <div class="qac-cinema-overlay">
          <span class="qac-kicker">${s.credit}</span>
          <h1 class="qac-hero-title">${s.heading}</h1>
          <p class="qac-hero-hook">${s.narration}</p>
          <div class="qac-hero-actions">
            ${
              !isLast
                ? `<button type="button" class="qac-primary-btn" id="qac-cinema-next">Next Scene →</button>`
                : kind === 'prologue'
                  ? `<button type="button" class="qac-primary-btn" data-qac-go="room1">Enter Room 1 →</button>`
                  : `<button type="button" class="qac-primary-btn" data-qac-go="debrief">Open Case Report →</button>`
            }
            <button type="button" class="qac-quiet-btn" id="qac-cinema-replay">🔊 Replay Narration</button>
            ${kind === 'prologue' ? `<button type="button" class="qac-quiet-btn" data-qac-go="room1">Skip to Room 1 →</button>` : ''}
          </div>
          <span class="qac-hero-caption">${s.caption}</span>
        </div>
      </section>
    `;
  }

  function renderRoom1HTML() {
    const pBtn = (id) => {
      const p = R1_PHRASES[id];
      const struck = state.r1Struck.has(id);
      return `<button type="button" class="qac-phrase ${struck ? 'is-struck' : ''}" data-qac-r1-phrase="${id}" ${state.r1Solved || struck ? 'disabled' : ''}>${p.text}</button>`;
    };
    const foundCount = [...state.r1Struck].filter((id) => R1_PHRASES[id]?.forgery).length;
    return `
      <div class="qac-stage">
        <div class="qac-left-col">
          <div class="qac-board-card">
            <div class="qac-board-meta">
              <span>Parchment Ledger • Forgeries Struck: <strong>${foundCount} / 3</strong></span>
              <span>Click impossible modern phrases</span>
            </div>
            <div class="qac-parchment">
              <div class="qac-parchment-head">London Parish Guild Record • Autumn 1348</div>
              When plague reached East Cheap, the physician blamed ${pBtn('miasma')} and ${pBtn('humours')}. Next, the apprentice gave out ${pBtn('penicillin')} and ${pBtn('microscope')} to confirm the cause. To sweeten the house, neighbours ${pBtn('herbs')}. Finally, the guild ${pBtn('nhs')}.
            </div>
            <div class="qac-plate-pair">
              <figure class="qac-plate"><img src="${ASSETS.fourHumours}" alt="Four Humours woodcut chart" /><figcaption>Galen’s Four Humours (1574 print)</figcaption></figure>
              <figure class="qac-plate"><img src="${ASSETS.urineFlask}" alt="Medieval physician inspecting a urine flask" /><figcaption>Urine chart &amp; flask inspection</figcaption></figure>
            </div>
          </div>
        </div>
        <div class="qac-mystery-card">
          <span class="qac-kicker">Room 1 of 6 • Verbal Forgery Redactor</span>
          <h2 class="qac-title">The 1348 Apothecary’s Ledger</h2>
          ${renderAudioGuideHTML('room1')}
          <p class="qac-story">
            Three modern ${renderGlossaryTermHTML('anachronisms', 'Things placed in the wrong historical period, like penicillin in the 1300s.')} have been forged inside this medieval pestilence ledger. Keep genuine 1348 beliefs intact!
          </p>
          <div class="qac-goal-box"><strong>Your Goal:</strong> Tap the <strong>3 impossible phrases</strong> on the parchment to strike them out in red ink.</div>
          ${state.r1KeptNote ? `<div class="qac-feedback">${state.r1KeptNote}</div>` : ''}
          ${
            state.r1Solved
              ? `<div class="qac-reveal"><strong>Ledger Authenticated!</strong> In 1348, physicians relied on miasma, herbs, religion, and the Four Humours — without microscopes, antibiotics, or the NHS.</div>
                 <button type="button" class="qac-primary-btn" data-qac-go="room2" data-qac-continue="room2">Continue to Room 2 →</button>`
              : ''
          }
          <div id="qac-clue-slot">${renderClueInnerHTML()}</div>
        </div>
      </div>
    `;
  }

  function renderRoom2HTML() {
    const flaggedCount = state.r2Flagged.size;
    return `
      <div class="qac-stage">
        <div class="qac-left-col">
          <div class="qac-board-card">
            <div class="qac-board-meta">
              <span>Authentic Renaissance Plates</span>
              <span>1543 &amp; 1628 Observation</span>
            </div>
            <div class="qac-plate-pair">
              <figure class="qac-plate"><img src="${ASSETS.vesaliusMuscle}" alt="Andreas Vesalius Fabrica muscle man engraving 1543" /><figcaption>Vesalius, <em>De Humani Corporis Fabrica</em> (1543)</figcaption></figure>
              <figure class="qac-plate"><img src="${ASSETS.harveyValves}" alt="William Harvey vein valve experiment illustration 1628" /><figcaption>Harvey, one-way vein valves (1628)</figcaption></figure>
            </div>
          </div>
        </div>
        <div class="qac-mystery-card">
          <span class="qac-kicker">Room 2 of 6 • Visual &amp; Anatomical Forensics</span>
          <h2 class="qac-title">Vesalius vs. Galen Audit</h2>
          ${renderAudioGuideHTML('room2')}
          <p class="qac-story">
            Medieval doctors trusted Galen’s books for 1,400 years — yet Galen dissected animals, not humans. Audit these five textbook statements and reject the <strong>3 claims</strong> disproven by real human ${renderGlossaryTermHTML('dissection', 'Carefully opening a body to study its true structure.')}.
          </p>
          <div class="qac-goal-box"><strong>Rejected: ${flaggedCount} / 3</strong> — Tap the 3 false Galen claims below.</div>
          <div class="qac-claim-list">
            ${R2_CLAIMS.map((c) => {
              const flagged = state.r2Flagged.has(c.id);
              return `<button type="button" class="qac-claim-btn ${flagged ? 'is-flagged' : ''}" data-qac-r2-claim="${c.id}" ${state.r2Solved || flagged ? 'disabled' : ''}>
                        <span>${c.text}</span>
                        <span class="qac-tag">${flagged ? '✕ Rejected' : 'Audit'}</span>
                      </button>`;
            }).join('')}
          </div>
          ${state.r2Note ? `<div class="qac-feedback">${state.r2Note}</div>` : ''}
          ${
            state.r2Solved
              ? `<div class="qac-reveal"><strong>Anatomy Textbook Corrected!</strong> Vesalius (1543) and Harvey (1628) proved direct observation beats blind tradition.</div>
                 <button type="button" class="qac-primary-btn" data-qac-go="room3" data-qac-continue="room3">Continue to Room 3 →</button>`
              : ''
          }
          <div id="qac-clue-slot">${renderClueInnerHTML()}</div>
        </div>
      </div>
    `;
  }

  function renderRoom3HTML() {
    const pump = R3_PUMPS[state.r3Pump] || R3_PUMPS.broad;
    const wit = R3_WITNESSES[state.r3Witness] || R3_WITNESSES.brewery;
    return `
      <div class="qac-stage">
        <div class="qac-left-col">
          <div class="qac-board-card">
            <div class="qac-board-meta">
              <span>John Snow’s Real 1854 Soho Cholera Map</span>
              <span>Black bars = cholera deaths</span>
            </div>
            <div class="qac-map-wrap">
              <img src="${ASSETS.snowMap}" alt="Dr John Snow's 1854 Soho cholera map showing deaths clustered around Broad Street pump" />
              ${Object.values(R3_PUMPS).map((pm) => {
                const active = state.r3Pump === pm.id;
                const ok = state.r3Solved && pm.id === 'broad';
                return `<button type="button" class="qac-pump-pin ${active ? 'is-active' : ''} ${ok ? 'is-solved' : ''}" data-qac-r3-pump="${pm.id}" style="left:${pm.left};top:${pm.top};">${ok ? '✓ ' : ''}${pm.label}</button>`;
              }).join('')}
            </div>
            <div class="qac-dossier-box">${pump.report}</div>
          </div>
        </div>
        <div class="qac-mystery-card">
          <span class="qac-kicker">Room 3 of 6 • Cartographic &amp; Alibi Deduction</span>
          <h2 class="qac-title">Broad Street Detective Map</h2>
          ${renderAudioGuideHTML('room3')}
          <p class="qac-story">
            Check the three real eyewitness alibis below, compare them with the black death bars on John Snow’s map, select the guilty pump, and remove its handle.
          </p>
          <div class="qac-witness-tabs">
            ${Object.entries(R3_WITNESSES).map(([id, w]) => `<button type="button" class="qac-witness-tab ${state.r3Witness === id ? 'is-active' : ''}" data-qac-r3-witness="${id}">${w.title}</button>`).join('')}
          </div>
          <div class="qac-dossier-box">${wit.text}</div>
          ${
            !state.r3Solved
              ? `<button type="button" class="qac-primary-btn" data-qac-r3-pull="${pump.id}">Remove Handle: ${pump.label}</button>`
              : `<div class="qac-reveal"><strong>Outbreak Stopped!</strong> Removing the Broad Street pump handle proved water — not smelly air (${renderGlossaryTermHTML('miasma', 'Bad air blamed for spreading disease before Germ Theory.')}) — carried cholera.</div>
                 <button type="button" class="qac-primary-btn" data-qac-go="room4" data-qac-continue="room4">Continue to Room 4 →</button>`
          }
          ${state.r3Note && !state.r3Solved ? `<div class="qac-feedback">${state.r3Note}</div>` : ''}
          <div id="qac-clue-slot">${renderClueInnerHTML()}</div>
        </div>
      </div>
    `;
  }

  function renderRoom4HTML() {
    const allAssigned = R4_VOICES.every((v) => Boolean(state.r4Assign[v.id]));
    return `
      <div class="qac-stage">
        <div class="qac-left-col">
          ${R4_VOICES.map((v) => {
            const on = state.activeAudioClip === v.clip && !state.muted;
            return `
              <div class="qac-voice-card">
                <div class="qac-voice-head">
                  <span class="qac-voice-title">${v.label} • Eyewitness Recording</span>
                  <button type="button" class="qac-audio-guide-btn ${on ? 'is-playing' : ''}" data-qac-voice-play="${v.id}">
                    ${on ? '⏹ Stop Voice' : `▶ Play ${v.label}`}
                  </button>
                </div>
                <details class="qac-audio-transcript">
                  <summary>Read transcript (silent classroom / captions)</summary>
                  <p>${v.transcript}</p>
                </details>
                <div class="qac-chip-row">
                  ${R4_PIONEERS.map((pn) => {
                    const sel = state.r4Assign[v.id] === pn.id;
                    const ok = state.r4Solved && pn.id === v.target;
                    return `<button type="button" class="qac-chip ${sel ? 'is-selected' : ''} ${ok ? 'is-ok' : ''}" data-qac-r4-assign="${v.id}:${pn.id}" ${state.r4Solved ? 'disabled' : ''}>${pn.name}</button>`;
                  }).join('')}
                </div>
              </div>
            `;
          }).join('')}
          ${
            state.r4Solved
              ? `<div class="qac-plate-pair is-three">
                   <figure class="qac-plate"><img src="${ASSETS.nightingaleWard}" alt="Florence Nightingale Scutari ward" /><figcaption>Nightingale (1854)</figcaption></figure>
                   <figure class="qac-plate"><img src="${ASSETS.listerSpray}" alt="Joseph Lister carbolic spray" /><figcaption>Lister (1865)</figcaption></figure>
                   <figure class="qac-plate"><img src="${ASSETS.pasteurLab}" alt="Louis Pasteur laboratory" /><figcaption>Pasteur (1861)</figcaption></figure>
                 </div>`
              : ''
          }
        </div>
        <div class="qac-mystery-card">
          <span class="qac-kicker">Room 4 of 6 • Audio Witness Deduction</span>
          <h2 class="qac-title">Voices from the Victorian Wards</h2>
          ${renderAudioGuideHTML('room4')}
          <p class="qac-story">
            Listen closely to all three recorded testimonies (or open the transcripts in a quiet classroom). Pay attention to their clues about drains, carbolic acid, and curved glass flasks.
          </p>
          <div class="qac-goal-box"><strong>Your Goal:</strong> Assign <strong>Voice A</strong>, <strong>Voice B</strong>, and <strong>Voice C</strong> to the right pioneer, then verify your matches.</div>
          ${
            !state.r4Solved
              ? `<button type="button" class="qac-primary-btn" id="qac-r4-check" ${allAssigned ? '' : 'disabled'}>Verify Witness Identities</button>`
              : `<div class="qac-reveal"><strong>All Three Pioneers Identified!</strong> Sanitation, antiseptic surgery, and Germ Theory shattered centuries of stagnation.</div>
                 <button type="button" class="qac-primary-btn" data-qac-go="room5" data-qac-continue="room5">Continue to Room 5 →</button>`
          }
          ${state.r4Note && !state.r4Solved ? `<div class="qac-feedback">${state.r4Note}</div>` : ''}
          <div id="qac-clue-slot">${renderClueInnerHTML()}</div>
        </div>
      </div>
    `;
  }

  function renderRoom5HTML() {
    const seqDone = state.r5Seq.length === 4;
    return `
      <div class="qac-stage">
        <div class="qac-left-col">
          <div class="qac-board-card">
            <div class="qac-plate-pair">
              <figure class="qac-plate"><img src="${ASSETS.stretcherBearers}" alt="WWI painting of RAMC stretcher-bearers carrying a wounded soldier" /><figcaption>Stretcher-Bearers, Western Front</figcaption></figure>
              <figure class="qac-plate"><img src="${ASSETS.trenchFoot}" alt="Historical photo of WWI trench foot inspection" /><figcaption>RAMC Frontline Trench Care</figcaption></figure>
            </div>
            <div class="qac-board-meta">
              <span>Part A — Evacuation Chain (Front → Rear)</span>
              ${!state.r5Solved && state.r5Seq.length > 0 ? `<button type="button" class="qac-icon-btn" id="qac-r5-reset-seq">↺ Reset Order</button>` : ''}
            </div>
            <div class="qac-station-track">
              ${R5_ORDER.map((_, i) => {
                const sid = state.r5Seq[i];
                const meta = sid ? R5_STATIONS.find((s) => s.id === sid) : null;
                return `<div class="qac-track-slot ${meta ? 'is-filled' : ''}">${meta ? `✓ ${i + 1}. ${meta.short}` : `Stop ${i + 1}`}</div>`;
              }).join('')}
            </div>
            <div class="qac-chip-row">
              ${R5_STATIONS.map((s) => {
                const used = state.r5Seq.includes(s.id);
                return `<button type="button" class="qac-chip ${used ? 'is-ok' : ''}" data-qac-r5-station="${s.id}" ${used || state.r5Solved ? 'disabled' : ''}>${s.label}</button>`;
              }).join('')}
            </div>
          </div>
        </div>
        <div class="qac-mystery-card">
          <span class="qac-kicker">Room 5 of 6 • Process &amp; Breakthrough Desk</span>
          <h2 class="qac-title">1917 RAMC Chain of Evacuation</h2>
          ${renderAudioGuideHTML('room5')}
          <p class="qac-story">
            In the First World War, the Royal Army Medical Corps built a relay system to move wounded soldiers out of mud and into clean surgical hospitals.
          </p>
          <div class="qac-goal-box"><strong>Two-Part Desk:</strong> (A) Click the 4 stations from <strong>front trench → Base Hospital</strong>. (B) Pair each breakthrough below to where it saved the most lives.</div>
          ${R5_TOOLS.map((tool) => `
            <div class="qac-pair-box">
              <div style="font-size:0.8rem;font-weight:700;color:#fde68a;">${tool.name}</div>
              <div class="qac-chip-row">
                ${[
                  { id: 'rap', lbl: 'Aid Post / ADS' },
                  { id: 'ccs', lbl: 'Casualty Clearing Station' },
                  { id: 'base', lbl: 'Base Hospital' },
                ].map((opt) => {
                  const sel = state.r5Pairs[tool.id] === opt.id;
                  const ok = state.r5Solved && opt.id === tool.want;
                  return `<button type="button" class="qac-chip ${sel ? 'is-selected' : ''} ${ok ? 'is-ok' : ''}" data-qac-r5-pair="${tool.id}:${opt.id}" ${state.r5Solved ? 'disabled' : ''}>${opt.lbl}</button>`;
                }).join('')}
              </div>
            </div>
          `).join('')}
          ${state.r5Note && !state.r5Solved ? `<div class="qac-feedback">${state.r5Note}</div>` : ''}
          ${
            state.r5Solved
              ? `<div class="qac-reveal"><strong>Evacuation Chain Verified!</strong> Fast teamwork, splints, stored blood, and X-rays transformed wartime survival.</div>
                 <button type="button" class="qac-primary-btn" data-qac-go="room6" data-qac-continue="room6">Continue to Room 6 →</button>`
              : seqDone
                ? `<div class="qac-feedback">Part A complete! Now finish pairing all 3 breakthroughs above.</div>`
                : ''
          }
          <div id="qac-clue-slot">${renderClueInnerHTML()}</div>
        </div>
      </div>
    `;
  }

  function renderRoom6HTML() {
    const cooling = cooldown.isCoolingDown();
    const slotHTML = (idx) => {
      const tid = state.r6Slots[idx];
      const tok = tid ? R6_TOKENS.find((t) => t.id === tid) : null;
      return `<button type="button" class="qac-blank ${state.r6ActiveSlot === idx && !state.r6Solved ? 'is-active' : ''} ${tok ? 'is-filled' : ''}" data-qac-r6-slot="${idx}" ${state.r6Solved ? 'disabled' : ''}>${tok ? tok.label : `[ Blank ${idx + 1} ]`}</button>`;
    };
    const allFilled = state.r6Slots.every(Boolean);

    return `
      <div class="qac-stage">
        <div class="qac-left-col">
          <div class="qac-board-card">
            <div class="qac-board-meta">
              <span>Primary Exhibits (1928–1948)</span>
              <span>Match facts to the case statement</span>
            </div>
            <div class="qac-plate-pair is-three">
              <figure class="qac-plate"><img src="${ASSETS.flemingDish}" alt="Fleming's 1928 Penicillium Petri dish" /><figcaption><strong>1928:</strong> Forgotten mould plate killing bacteria</figcaption></figure>
              <figure class="qac-plate"><img src="${ASSETS.penicillinPoster}" alt="1944 US penicillin poster for D-Day" /><figcaption><strong>1944:</strong> 2.3 million doses for D-Day</figcaption></figure>
              <figure class="qac-plate"><img src="${ASSETS.bevanNhs}" alt="Aneurin Bevan on Day 1 of the NHS 1948" /><figcaption><strong>5 July 1948:</strong> Park Hospital, Manchester</figcaption></figure>
            </div>
          </div>
        </div>
        <div class="qac-mystery-card">
          <span class="qac-kicker">Room 6 of 6 • Narrative Case Board</span>
          <h2 class="qac-title">The 1928–1948 Archive Board</h2>
          ${renderAudioGuideHTML('room6')}
          <div class="qac-goal-box"><strong>Your Goal:</strong> Tap a blank slot below, then click the matching evidence chip from the word bank to complete the archive record.</div>
          <div class="qac-idol-paragraph">
            In 1928, ${slotHTML(0)} noticed <em>Penicillium</em> mould killing bacteria on a Petri dish. In 1941, ${slotHTML(1)} purified it into an injectable drug. Mass US factories then made 2.3 million doses for D-Day thanks to ${slotHTML(2)}. Finally, on 5 July 1948, ${slotHTML(3)} opened free healthcare to everyone.
          </div>
          ${
            !state.r6Solved
              ? `<div class="qac-chip-row">
                   ${R6_TOKENS.map((t) => {
                     const used = state.r6Slots.includes(t.id);
                     return `<button type="button" class="qac-chip ${used ? 'is-selected' : ''}" data-qac-r6-token="${t.id}">${t.label}</button>`;
                   }).join('')}
                 </div>`
              : ''
          }
          <div id="qac-cooldown-slot"></div>
          ${
            !state.r6Solved
              ? `<button type="button" class="qac-primary-btn" id="qac-r6-submit" ${allFilled && !cooling ? '' : 'disabled'}>Seal the 800-Year Archive</button>`
              : `<div class="qac-reveal"><strong>Archive Complete!</strong> You solved six completely different historical investigations across 800 years.</div>
                 <div class="qac-action-row">
                   <button type="button" class="qac-primary-btn" data-qac-go="epilogue">Step Into the 1948 Finale →</button>
                   <button type="button" class="qac-quiet-btn" data-qac-go="debrief" data-qac-continue="debrief">Open Case Report →</button>
                 </div>`
          }
          <div id="qac-clue-slot">${renderClueInnerHTML()}</div>
        </div>
      </div>
    `;
  }

  function renderDebriefHTML() {
    const html = renderAutomatedSelfDebriefHTML({
      title: 'Quacks & Cures • 800-Year Medical Report',
      stageMode: 'gcse',
      telemetry: hintCtrl.getTelemetrySummary(),
      evidenceLocker: [
        { stageLabel: 'Room 1 • 1348 Ledger', aoTag: 'AO1', substantive: 'Medieval doctors blamed miasma, Four Humours, and God.', disciplinary: 'Spot anachronisms against period context.' },
        { stageLabel: 'Room 2 • Vesalius vs. Galen', aoTag: 'AO1/AO2', substantive: 'Vesalius (1543) & Harvey (1628) corrected Galen via human dissection.', disciplinary: 'Test authority against direct evidence.' },
        { stageLabel: 'Room 3 • Broad St 1854', aoTag: 'AO2/AO3', substantive: 'John Snow linked cholera deaths to the Broad Street pump.', disciplinary: 'Use spatial patterns and exceptions (brewery/workhouse).' },
        { stageLabel: 'Room 4 • Ward Voices', aoTag: 'AO1/AO3', substantive: 'Nightingale, Lister, and Pasteur cut deaths through sanitation, antiseptics & Germ Theory.', disciplinary: 'Infer identity and significance from testimony.' },
        { stageLabel: 'Room 5 • 1917 RAMC', aoTag: 'AO1/AO2', substantive: 'Chain of evacuation paired with Thomas Splint, blood banks & X-rays.', disciplinary: 'Link organisational systems to surgical breakthroughs.' },
        { stageLabel: 'Room 6 • 1928–1948 Board', aoTag: 'AO2', substantive: 'Fleming discovered penicillin; Florey, Chain, US funding & NHS scaled survival.', disciplinary: 'Distinguish discovery from mass development and access.' },
      ],
      beyondTheRoom:
        'Discovery alone rarely transforms public health: Pasteur needed Koch’s staining methods, Lister’s spray faced decades of doubt, and penicillin required wartime government funding to move beyond one petri dish.',
      coldTransfer: {
        type: 'typed',
        prompt: 'Explain one reason why medical progress speeded up so sharply after 1850 compared with 1348–1700.',
        sentenceStarters: ['After 1850, science replaced tradition because…', 'Wartime and government funding mattered because…'],
        modelAnswer:
          'After 1850, microscopes and Germ Theory proved what caused disease, while governments funded clean water, mass-produced penicillin, and universal NHS care instead of leaving change to individuals.',
        selfCheckPrompts: [
          'Did you link a specific breakthrough (e.g. Germ Theory, Snow, or penicillin) to survival?',
          'Did you explain the role of a wider factor (science, technology, war, or government)?',
        ],
      },
      revisionCard: {
        facts: [
          '1348: Four Humours, miasma, religion, and herbal remedies dominated.',
          '1543 / 1628: Vesalius & Harvey corrected Galen via direct human observation.',
          '1854: John Snow proved cholera spread through Broad Street pump water.',
          '1861–67: Pasteur’s Germ Theory & Lister’s carbolic acid cut deaths dramatically.',
          '1928–48: Penicillin mass production + NHS (5 July 1948) transformed survival.',
        ],
        disciplinaryRule: 'Always explain why a discovery worked and what factor let it spread.',
      },
      verificationPhrase: VERIFICATION_PHRASE,
      unitBridge: {
        unitId: 'edexcel_medicine',
        unitLabel: 'GCSE Medicine Through Time',
        quizLabel: 'Play Medicine Quiz',
      },
      savedResponse: state.debriefResponse,
      selectedChoice: state.debriefChoice,
      submitted: state.debriefSubmitted,
      selfChecks: state.debriefChecks,
    });

    return `
      <div class="qac-debrief-wrap">
        ${html}
        <div class="qac-debrief-actions">
          <button type="button" class="qac-primary-btn" data-qac-go="epilogue">🎬 Replay 1948 Finale</button>
          <button type="button" class="qac-quiet-btn" id="qac-replay-btn">↺ Play Again</button>
        </div>
      </div>
    `;
  }

  function renderMain() {
    if (unmounted || !shellEl) return;
    let bodyHTML = '';
    if (state.step === 'cover') bodyHTML = renderCoverHTML();
    else if (state.step === 'prologue') bodyHTML = renderCinemaHTML('prologue');
    else if (state.step === 'epilogue') bodyHTML = renderCinemaHTML('epilogue');
    else if (state.step === 'room1') bodyHTML = renderRoom1HTML();
    else if (state.step === 'room2') bodyHTML = renderRoom2HTML();
    else if (state.step === 'room3') bodyHTML = renderRoom3HTML();
    else if (state.step === 'room4') bodyHTML = renderRoom4HTML();
    else if (state.step === 'room5') bodyHTML = renderRoom5HTML();
    else if (state.step === 'room6') bodyHTML = renderRoom6HTML();
    else bodyHTML = renderDebriefHTML();

    const barSlot = shellEl.querySelector('#qac-bar-slot');
    const bodySlot = shellEl.querySelector('#qac-body-slot');
    if (barSlot) barSlot.innerHTML = renderBarHTML();
    if (bodySlot) bodySlot.innerHTML = bodyHTML;
    updateCooldownSlotOnly();
  }

  stageEl.innerHTML = `
    <div class="qac-shell">
      <div id="qac-bar-slot"></div>
      <div id="qac-body-slot"></div>
    </div>
  `;
  shellEl = stageEl.querySelector('.qac-shell');
  voice.bindHost(shellEl);

  bindEscapeA11yDelegation(shellEl, {
    onToggleTimer: () => {
      timer.toggleHidden();
      const slot = shellEl.querySelector('#qac-clock-slot');
      if (slot) slot.innerHTML = renderSoftPacingClockHTML(timer.getSnapshot());
    },
    onToggleExtraTime: () => {
      timer.toggleExtraTime();
      const slot = shellEl.querySelector('#qac-clock-slot');
      if (slot) slot.innerHTML = renderSoftPacingClockHTML(timer.getSnapshot());
    },
  });

  bindAutomatedSelfDebrief(shellEl, {
    onSubmitColdTransfer: ({ responseText, selectedChoice }) => {
      state.debriefResponse = responseText;
      state.debriefChoice = selectedChoice;
      state.debriefSubmitted = true;
      saveState();
      renderMain();
    },
    onToggleSelfCheck: (idx, checked) => {
      if (idx >= 0 && idx < 2) {
        state.debriefChecks[idx] = checked;
        saveState();
      }
    },
    getRevisionCardText: () =>
      `Quacks & Cures — 800 Years on Call\nVerification Phrase: ${VERIFICATION_PHRASE}`,
  });

  const onClick = (e) => {
    const t = e.target;
    if (t.closest('#qac-prologue-btn')) { goToStep('prologue'); return; }
    if (t.closest('#qac-start-btn')) { goToStep('room1'); return; }
    if (t.closest('#qac-restart-btn') || t.closest('#qac-replay-btn')) { resetAll(); return; }
    if (t.closest('#qac-sound-btn')) {
      state.muted = !state.muted;
      voice.setMuted(state.muted);
      if (state.muted) state.activeAudioClip = '';
      renderMain();
      return;
    }

    const goBtn = t.closest('[data-qac-go]');
    if (goBtn && !goBtn.disabled) { goToStep(goBtn.getAttribute('data-qac-go')); return; }

    if (t.closest('#qac-cinema-next')) {
      const kind = state.step === 'epilogue' ? 'epilogue' : 'prologue';
      const slides = kind === 'prologue' ? PROLOGUE : EPILOGUE;
      if (state.cinemaIdx < slides.length - 1) {
        state.cinemaIdx += 1;
        renderMain();
        playClip(slides[state.cinemaIdx].voClip);
      }
      return;
    }
    if (t.closest('#qac-cinema-replay')) {
      const kind = state.step === 'epilogue' ? 'epilogue' : 'prologue';
      const slides = kind === 'prologue' ? PROLOGUE : EPILOGUE;
      playClip(slides[state.cinemaIdx]?.voClip);
      return;
    }
    const dotBtn = t.closest('[data-qac-cinema-dot]');
    if (dotBtn) {
      const kind = state.step === 'epilogue' ? 'epilogue' : 'prologue';
      const slides = kind === 'prologue' ? PROLOGUE : EPILOGUE;
      state.cinemaIdx = Number(dotBtn.getAttribute('data-qac-cinema-dot')) || 0;
      renderMain();
      playClip(slides[state.cinemaIdx]?.voClip);
      return;
    }

    const roomAudioBtn = t.closest('[data-qac-room-audio]');
    if (roomAudioBtn) {
      const clip = roomAudioBtn.getAttribute('data-qac-room-audio');
      if (state.activeAudioClip === clip) stopClip();
      else {
        state.muted = false;
        voice.setMuted(false);
        playClip(clip);
      }
      return;
    }
    const voiceBtn = t.closest('[data-qac-voice-play]');
    if (voiceBtn) {
      const vid = voiceBtn.getAttribute('data-qac-voice-play');
      const clip = `quacks_voice_${vid}`;
      if (state.activeAudioClip === clip) stopClip();
      else {
        state.muted = false;
        voice.setMuted(false);
        playClip(clip);
      }
      return;
    }

    // Hints + Tier 3 bypass
    if (t.closest('[data-qac-toggle-clue]')) {
      state.clueOpen = !state.clueOpen;
      state.clueNudged = false;
      updateClueSlotOnly();
      return;
    }
    const hintBtn = t.closest('[data-hh-hint-reveal]');
    if (hintBtn) {
      hintCtrl.revealNextTier(hintBtn.getAttribute('data-hh-hint-reveal'));
      saveState();
      updateClueSlotOnly();
      return;
    }
    const guidedBtn = t.closest('[data-hh-guided-unlock]');
    if (guidedBtn) {
      applyGuidedUnlock(guidedBtn.getAttribute('data-hh-guided-unlock'));
      return;
    }

    // Room 1: Forgery phrases
    const pBtn = t.closest('[data-qac-r1-phrase]');
    if (pBtn && !state.r1Solved) {
      const id = pBtn.getAttribute('data-qac-r1-phrase');
      const info = R1_PHRASES[id];
      if (!info) return;
      if (info.forgery) {
        state.r1Struck.add(id);
        state.r1KeptNote = info.note;
        if (['penicillin', 'microscope', 'nhs'].every((k) => state.r1Struck.has(k))) {
          state.r1Solved = true;
          hintCtrl.markSolved('room1');
        }
      } else {
        state.r1KeptNote = info.note;
        state.clueNudged = true;
        hintCtrl.recordWrongAttempt('room1', 'Mistaking a genuine 1348 belief for a modern forgery.');
      }
      saveState();
      renderMain();
      return;
    }

    // Room 2: Anatomy claims
    const claimBtn = t.closest('[data-qac-r2-claim]');
    if (claimBtn && !state.r2Solved) {
      const id = claimBtn.getAttribute('data-qac-r2-claim');
      const info = R2_CLAIMS.find((c) => c.id === id);
      if (!info) return;
      if (info.error) {
        state.r2Flagged.add(id);
        state.r2Note = info.explain;
        if (['jawbone', 'septum', 'liver'].every((k) => state.r2Flagged.has(k))) {
          state.r2Solved = true;
          hintCtrl.markSolved('room2');
        }
      } else {
        state.r2Note = info.explain;
        state.clueNudged = true;
        hintCtrl.recordWrongAttempt('room2', 'Rejecting a true observation instead of a Galen animal-dissection error.');
      }
      saveState();
      renderMain();
      return;
    }

    // Room 3: John Snow map
    const pumpBtn = t.closest('[data-qac-r3-pump]');
    if (pumpBtn) {
      state.r3Pump = pumpBtn.getAttribute('data-qac-r3-pump');
      state.r3Note = '';
      saveState();
      renderMain();
      return;
    }
    const witBtn = t.closest('[data-qac-r3-witness]');
    if (witBtn) {
      state.r3Witness = witBtn.getAttribute('data-qac-r3-witness');
      saveState();
      renderMain();
      return;
    }
    const pullBtn = t.closest('[data-qac-r3-pull]');
    if (pullBtn && !state.r3Solved) {
      const pid = pullBtn.getAttribute('data-qac-r3-pull');
      if (pid === 'broad') {
        state.r3Solved = true;
        state.r3Note = '';
        hintCtrl.markSolved('room3');
      } else {
        state.r3Note = 'Not that pump — check the Hampstead Widow slip and the densest death bars on Snow’s map.';
        state.clueNudged = true;
        hintCtrl.recordWrongAttempt('room3', 'Blaming a low-death outer pump instead of Broad Street.');
      }
      saveState();
      renderMain();
      return;
    }

    // Room 4: Audio witnesses
    const assignBtn = t.closest('[data-qac-r4-assign]');
    if (assignBtn && !state.r4Solved) {
      const [vid, pid] = assignBtn.getAttribute('data-qac-r4-assign').split(':');
      state.r4Assign[vid] = pid;
      state.r4Note = '';
      saveState();
      renderMain();
      return;
    }
    if (t.closest('#qac-r4-check') && !state.r4Solved) {
      const ok = R4_VOICES.every((v) => state.r4Assign[v.id] === v.target);
      if (ok) {
        state.r4Solved = true;
        state.r4Note = '';
        hintCtrl.markSolved('room4');
      } else {
        state.r4Note = 'One or more voices are swapped! Listen for drains/Scutari (Nightingale), carbolic acid (Lister), or swan-neck flask (Pasteur).';
        state.clueNudged = true;
        hintCtrl.recordWrongAttempt('room4', 'Swapping Victorian pioneer testimonies.');
      }
      saveState();
      renderMain();
      return;
    }

    // Room 5: 1917 RAMC Chain
    if (t.closest('#qac-r5-reset-seq')) {
      state.r5Seq = [];
      state.r5Note = '';
      saveState();
      renderMain();
      return;
    }
    const stBtn = t.closest('[data-qac-r5-station]');
    if (stBtn && !state.r5Solved) {
      const sid = stBtn.getAttribute('data-qac-r5-station');
      const expected = R5_ORDER[state.r5Seq.length];
      if (sid === expected) {
        state.r5Seq.push(sid);
        state.r5Note = '';
      } else {
        state.r5Note = 'Check distance from the front trench: Aid Post → Dressing Station → Casualty Clearing Station → Base Hospital.';
        state.clueNudged = true;
        hintCtrl.recordWrongAttempt('room5', 'Placing RAMC stations out of front-to-rear order.');
      }
      if (state.r5Seq.length === 4 && R5_TOOLS.every((tl) => state.r5Pairs[tl.id] === tl.want)) {
        state.r5Solved = true;
        hintCtrl.markSolved('room5');
      }
      saveState();
      renderMain();
      return;
    }
    const pairBtn = t.closest('[data-qac-r5-pair]');
    if (pairBtn && !state.r5Solved) {
      const [tid, sid] = pairBtn.getAttribute('data-qac-r5-pair').split(':');
      state.r5Pairs[tid] = sid;
      state.r5Note = '';
      if (state.r5Seq.length === 4 && R5_TOOLS.every((tl) => state.r5Pairs[tl.id] === tl.want)) {
        state.r5Solved = true;
        hintCtrl.markSolved('room5');
      }
      saveState();
      renderMain();
      return;
    }

    // Room 6: Golden Idol Narrative Board
    const slotBtn = t.closest('[data-qac-r6-slot]');
    if (slotBtn && !state.r6Solved) {
      state.r6ActiveSlot = Number(slotBtn.getAttribute('data-qac-r6-slot'));
      renderMain();
      return;
    }
    const tokBtn = t.closest('[data-qac-r6-token]');
    if (tokBtn && !state.r6Solved) {
      const tid = tokBtn.getAttribute('data-qac-r6-token');
      // Remove if already placed elsewhere
      state.r6Slots = state.r6Slots.map((v) => (v === tid ? '' : v));
      state.r6Slots[state.r6ActiveSlot] = tid;
      const nextEmpty = state.r6Slots.findIndex((v) => !v);
      if (nextEmpty >= 0) state.r6ActiveSlot = nextEmpty;
      saveState();
      renderMain();
      return;
    }
    if (t.closest('#qac-r6-submit') && !state.r6Solved && !cooldown.isCoolingDown()) {
      const ok = R6_TARGET.every((want, i) => state.r6Slots[i] === want);
      if (ok) {
        cooldown.reset();
        state.r6Solved = true;
        hintCtrl.markSolved('room6');
        awardOnce();
        saveState();
        renderMain();
      } else {
        state.clueNudged = true;
        hintCtrl.recordWrongAttempt('room6', 'Mixing up chronology or roles across Fleming, Florey & Chain, wartime funding, and Bevan’s NHS.');
        cooldown.trigger('Not quite! Check the 3 dates on the exhibit cards: 1928 discovery, 1941 Oxford purification, 1944 D-Day funding, 1948 NHS.');
        saveState();
        renderMain();
      }
    }
  };

  shellEl.addEventListener('click', onClick);
  if (HINT_CONFIG[state.step]) hintCtrl.enterStage(state.step);
  timer.start();
  renderMain();

  return function unmount() {
    unmounted = true;
    stopClip();
    stopEscapeReadAloud();
    cooldown.destroy();
    timer.destroy();
    if (typeof hintCtrl.destroy === 'function') hintCtrl.destroy();
    shellEl.removeEventListener('click', onClick);
  };
}
