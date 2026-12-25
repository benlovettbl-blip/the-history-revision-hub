/**
 * GCSE Edexcel (1HI0) Mock Review & Personalised Revision Builder
 * 100% client-side (localStorage only — zero server upload, UK-GDPR clean).
 */

import './mock_review_studio.css';
import { buildMockReviewDocxBlob } from './utils/client_docx_builder.js';
import { formatExamCopyForViewer } from './utils/pupil_exam_copy.js';

const STORAGE_KEY = 'hh_gcse_mock_review_v1';
const IDENTITY_SESSION_KEY = 'hh_gcse_mock_review_identity_v1';
const SITE_ORIGIN_FALLBACK = 'https://historystep.co.uk';

export const EDEXCEL_OPTIONS = [
  // Paper 1: Thematic Study & Historic Environment (52 marks)
  {
    code: '10',
    paperSlot: 'p1',
    specId: 'paper1_10_crime_punishment',
    specFile: '/data/specifications/paper1_10_crime_punishment.json',
    shortTitle: 'Crime & Punishment + Whitechapel',
    fullTitle: 'Crime and punishment in Britain, c1000–present & Whitechapel, c1870–c1900',
    unitId: 'crime_punishment',
    hasFullUnit: true,
    historicEnvLabel: 'Historic Environment: Whitechapel, c1870–c1900',
  },
  {
    code: '11',
    paperSlot: 'p1',
    specId: 'paper1_11_medicine_britain',
    specFile: '/data/specifications/paper1_11_medicine_britain.json',
    shortTitle: 'Medicine + Western Front',
    fullTitle: 'Medicine in Britain, c1250–present & Western Front, 1914–18',
    unitId: 'edexcel_medicine',
    hasFullUnit: true,
    historicEnvLabel: 'Historic Environment: British sector of the Western Front, 1914–18',
  },
  {
    code: '12',
    paperSlot: 'p1',
    specId: 'paper1_12_warfare_british_society',
    specFile: '/data/specifications/paper1_12_warfare_british_society.json',
    shortTitle: 'Warfare + London Blitz',
    fullTitle: 'Warfare and British society, c1250–present & London WWII, 1939–45',
    unitId: 'warfare_british_society',
    hasFullUnit: true,
    historicEnvLabel: 'Historic Environment: London and the Second World War, 1939–45',
  },
  {
    code: '13',
    paperSlot: 'p1',
    specId: 'paper1_13_migrants_britain',
    specFile: '/data/specifications/paper1_13_migrants_britain.json',
    shortTitle: 'Migrants + Notting Hill',
    fullTitle: 'Migrants in Britain, c800–present & Notting Hill, c1948–c1970',
    unitId: 'migrants_britain',
    hasFullUnit: true,
    historicEnvLabel: 'Historic Environment: Notting Hill, c1948–c1970',
  },

  // Paper 2 Booklet B: British Depth Study (32 marks)
  {
    code: 'B1',
    paperSlot: 'p2b',
    specId: 'paper2_b1_anglo_saxon_norman',
    specFile: '/data/specifications/paper2_b1_anglo_saxon_norman.json',
    shortTitle: 'Anglo-Saxon & Norman England',
    fullTitle: 'Anglo-Saxon and Norman England, c1060–88',
    unitId: 'anglo_saxon_norman',
    hasFullUnit: true,
  },
  {
    code: 'B2',
    paperSlot: 'p2b',
    specId: 'paper2_b2_richard_and_john',
    specFile: '/data/specifications/paper2_b2_richard_and_john.json',
    shortTitle: 'Richard I & King John',
    fullTitle: 'The reigns of King Richard I and King John, 1189–1216',
    unitId: 'richard_and_john',
    hasFullUnit: true,
  },
  {
    code: 'B3',
    paperSlot: 'p2b',
    specId: 'paper2_b3_henry_viii_ministers',
    specFile: '/data/specifications/paper2_b3_henry_viii_ministers.json',
    shortTitle: 'Henry VIII & his Ministers',
    fullTitle: 'Henry VIII and his ministers, 1509–40',
    unitId: 'henry_viii_ministers',
    hasFullUnit: true,
  },
  {
    code: 'B4',
    paperSlot: 'p2b',
    specId: 'paper2_b4_early_elizabethan_england',
    specFile: '/data/specifications/paper2_b4_early_elizabethan_england.json',
    shortTitle: 'Early Elizabethan England',
    fullTitle: 'Early Elizabethan England, 1558–88',
    unitId: 'eee',
    hasFullUnit: true,
  },

  // Paper 2 Booklet P: Period Study (32 marks)
  {
    code: 'P1',
    paperSlot: 'p2p',
    specId: 'paper2_p1_spain_new_world',
    specFile: '/data/specifications/paper2_p1_spain_new_world.json',
    shortTitle: 'Spain & the New World',
    fullTitle: 'Spain and the ‘New World’, c1490–c1555',
    unitId: 'spain_new_world',
    hasFullUnit: true,
  },
  {
    code: 'P2',
    paperSlot: 'p2p',
    specId: 'paper2_p2_british_america',
    specFile: '/data/specifications/paper2_p2_british_america.json',
    shortTitle: 'British America',
    fullTitle: 'British America, 1713–83: empire and revolution',
    unitId: 'british_america',
    hasFullUnit: true,
  },
  {
    code: 'P3',
    paperSlot: 'p2p',
    specId: 'paper2_p3_american_west',
    specFile: '/data/specifications/paper2_p3_american_west.json',
    shortTitle: 'The American West',
    fullTitle: 'The American West, c1835–c1895',
    unitId: 'american_west',
    hasFullUnit: true,
  },
  {
    code: 'P4',
    paperSlot: 'p2p',
    specId: 'paper2_p4_superpower_cold_war',
    specFile: '/data/specifications/paper2_p4_superpower_cold_war.json',
    shortTitle: 'Superpower Relations & Cold War',
    fullTitle: 'Superpower relations and the Cold War, 1941–91',
    unitId: 'gcse_cold_war',
    hasFullUnit: true,
  },
  {
    code: 'P5',
    paperSlot: 'p2p',
    specId: 'paper2_p5_middle_east',
    specFile: '/data/specifications/paper2_p5_middle_east.json',
    shortTitle: 'Conflict in the Middle East',
    fullTitle: 'Conflict in the Middle East, 1945–95',
    unitId: 'cme_new',
    hasFullUnit: true,
  },

  // Paper 3: Modern Depth Study (52 marks)
  {
    code: '30',
    paperSlot: 'p3',
    specId: 'paper3_30_russia_soviet_union',
    specFile: '/data/specifications/paper3_30_russia_soviet_union.json',
    shortTitle: 'Russia & Soviet Union',
    fullTitle: 'Russia and the Soviet Union, 1917–41',
    unitId: 'russia_soviet_union',
    hasFullUnit: true,
  },
  {
    code: '31',
    paperSlot: 'p3',
    specId: 'paper3_31_weimar_nazi_germany',
    specFile: '/data/specifications/paper3_31_weimar_nazi_germany.json',
    shortTitle: 'Weimar & Nazi Germany',
    fullTitle: 'Weimar and Nazi Germany, 1918–39',
    unitId: 'weimar_nazi_germany',
    hasFullUnit: true,
  },
  {
    code: '32',
    paperSlot: 'p3',
    specId: 'paper3_32_maos_china',
    specFile: '/data/specifications/paper3_32_maos_china.json',
    shortTitle: 'Mao’s China',
    fullTitle: 'Mao’s China, 1945–76',
    unitId: 'maos_china',
    hasFullUnit: true,
  },
  {
    code: '33',
    paperSlot: 'p3',
    specId: 'paper3_33_usa_conflict_home_abroad',
    specFile: '/data/specifications/paper3_33_usa_conflict_home_abroad.json',
    shortTitle: 'USA: Conflict at Home & Abroad',
    fullTitle: 'The USA, 1954–75: conflict at home and abroad',
    unitId: 'usa',
    hasFullUnit: true,
  },
];

const OPTION_BY_CODE = new Map(EDEXCEL_OPTIONS.map((o) => [o.code.toUpperCase(), o]));
const OPTION_BY_UNIT_ID = new Map(
  EDEXCEL_OPTIONS.filter((o) => o.unitId).map((o) => [o.unitId, o]),
);
const OPTION_BY_SPEC_ID = new Map(EDEXCEL_OPTIONS.map((o) => [o.specId, o]));

const PAPER_META = {
  p1: {
    id: 'p1',
    label: 'Paper 1',
    subtitle: 'Thematic & Historic Env.',
    maxMarks: 52,
    duration: '1h 20m',
  },
  p2b: {
    id: 'p2b',
    label: 'Paper 2 (Booklet B)',
    subtitle: 'British Depth Study',
    maxMarks: 32,
    duration: '55m (of 1h 50m)',
  },
  p2p: {
    id: 'p2p',
    label: 'Paper 2 (Booklet P)',
    subtitle: 'Period Study',
    maxMarks: 32,
    duration: '55m (of 1h 50m)',
  },
  p3: {
    id: 'p3',
    label: 'Paper 3',
    subtitle: 'Modern Depth Study',
    maxMarks: 52,
    duration: '1h 30m',
  },
};

const REVISION_HABITS = [
  { id: 'none', label: 'No revision done', tier: 'warning', isWarning: true },
  { id: 'cram', label: 'Last-minute cramming', tier: 'warning', isWarning: true },
  { id: 'reread', label: 'Re-read notes or revision guide', tier: 'passive', isWarning: false },
  { id: 'highlight', label: 'Highlighted notes', tier: 'passive', isWarning: false },
  { id: 'videos_passive', label: 'Watched videos (just watching)', tier: 'passive', isWarning: false },
  { id: 'videos_notes', label: 'Watched videos + made notes', tier: 'active', isWarning: false },
  { id: 'flashcards', label: 'Made & tested flashcards (from guide/notes)', tier: 'active', isWarning: false },
  { id: 'blurt', label: 'Brain dumps / Blurt', tier: 'active', isWarning: false },
  { id: 'quizzes', label: 'Hub quizzes & self-testing', tier: 'active', isWarning: false },
  { id: 'timed', label: 'Practised timed exam questions', tier: 'active', isWarning: false },
];

const CAT_BADGE_LABELS = {
  K: 'Facts',
  T: 'Answer Craft',
  P: 'Timing',
};

const SPAG_REASONS = [
  { id: 'spag_vocab', label: 'Needed more specialist historical vocabulary & key terms' },
  { id: 'spag_punct', label: 'Needed clearer sentence punctuation, capital letters & paragraphing' },
  { id: 'spag_spell', label: 'Lost marks on spelling of key historical names, places, or terms' },
];

const TOPIC_ANCHOR_HINTS = {
  '33': {
    'key-topic-1': 'KT1: Civil Rights 1954–60 (Brown v. Topeka, Little Rock, Montgomery Bus Boycott, Emmett Till)',
    'key-topic-2': 'KT2: Civil Rights 1960–75 (Sit-ins, MLK, Selma, Malcolm X, Black Power, Panthers)',
    'key-topic-3': 'KT3: Vietnam War 1954–75 (Diem, Gulf of Tonkin, Vietcong, Tet, Vietnamisation, Nixon)',
    'key-topic-4': 'KT4: Anti-War Protests & US Exit (Media, My Lai, Kent State, Hard Hats, Paris Peace)',
  },
  P5: {
    'key-topic-1': 'KT1: Birth of Israel 1945–63 (Mandate, 1948 War, Refugees, US Aid, Gaza 1955, Suez 1956)',
    'key-topic-2': 'KT2: Escalating Conflict 1964–73 (Cairo Conf., Six Day War 1967, PLO, Munich, Yom Kippur 1973)',
    'key-topic-3': 'KT3: Attempts at Peace 1974–95 (Shuttle Diplomacy, Camp David, Lebanon 1982, Intifada, Oslo I & II)',
  },
  B4: {
    'key-topic-1': 'KT1: Queen, Government & Religion 1558–69 (Religious Settlement, Puritans, Mary Q. of Scots)',
    'key-topic-2': 'KT2: Plots & Spain 1569–88 (Northern Earls, Ridolfi/Babington, Drake, Spanish Armada)',
    'key-topic-3': 'KT3: Elizabethan Society & Exploration 1558–88 (Education, Poor Laws, Voyages, Roanoke)',
  },
  '11': {
    'thematic-era-1': 'Medieval c1250–c1500 (Four Humours, Galen, Church, Black Death)',
    'thematic-era-2': 'Renaissance c1500–c1700 (Vesalius, Harvey, Great Plague, Printing Press)',
    'thematic-era-3': 'Industrial c1700–c1900 (Jenner, Pasteur, Koch, Snow, Nightingale, Lister, 1875 Act)',
    'thematic-era-4': 'Modern c1900–present (Fleming, Penicillin, DNA, NHS, Lung Cancer)',
  },
  '31': {
    'key-topic-1': 'KT1: Weimar Republic 1918–29 (Versailles, Spartacists, 1923 Hyperinflation, Stresemann)',
    'key-topic-2': 'KT2: Hitler’s Rise 1919–33 (Munich Putsch, Wall St Crash, Propaganda, Chancellor 1933)',
    'key-topic-3': 'KT3: Nazi Control 1933–39 (Reichstag Fire, Night of Long Knives, SS/Gestapo, Churches)',
    'key-topic-4': 'KT4: Life in Nazi Germany 1933–39 (Women, Hitler Youth, Jobs/Strength Through Joy, Persecution)',
  },
  P4: {
    'key-topic-1': 'KT1: Origins 1941–58 (Yalta/Potsdam, Truman Doctrine, Marshall Plan, Berlin Airlift, Hungary 1956)',
    'key-topic-2': 'KT2: Crises 1958–70 (Berlin Wall 1961, Cuban Missile Crisis 1962, Prague Spring 1968)',
    'key-topic-3': 'KT3: End of Cold War 1970–91 (Détente, Afghanistan, Reagan, Gorbachev, Fall of Berlin Wall)',
  },
};

// Indicative Pearson Edexcel June 2025 raw boundaries out of 168
const EDEXCEL_168_BOUNDARIES = [
  { grade: 9, min: 145 },
  { grade: 8, min: 134 },
  { grade: 7, min: 123 },
  { grade: 6, min: 110 },
  { grade: 5, min: 98 },
  { grade: 4, min: 85 },
  { grade: 3, min: 64 },
  { grade: 2, min: 43 },
  { grade: 1, min: 23 },
];

const UNIT_SLOT_MAP = {
  edexcel_medicine: {
    p1_q1a: 'med_q1',
    p1_q1b: 'med_q1',
    p1_q2a: 'med_q2a',
    p1_q2b: 'med_q2b',
    p1_q3: 'med_q3',
    p1_q4: 'med_q4',
    p1_q56: 'med_q56',
  },
  crime_punishment: {
    p1_q1a: 'cp_q1',
    p1_q1b: 'cp_q1',
    p1_q2a: 'cp_q2a',
    p1_q2b: 'cp_q2b',
    p1_q3: 'cp_q3',
    p1_q4: 'cp_q4',
    p1_q56: 'cp_q56',
  },
  migrants_britain: {
    p1_q1a: 'mb_q1',
    p1_q1b: 'mb_q1',
    p1_q2a: 'mb_q2a',
    p1_q2b: 'mb_q2b',
    p1_q3: 'mb_q3',
    p1_q4: 'mb_q4',
    p1_q56: 'mb_q56',
  },
  warfare_british_society: {
    p1_q1a: 'wb_q1',
    p1_q1b: 'wb_q1',
    p1_q2a: 'wb_q2a',
    p1_q2b: 'wb_q2b',
    p1_q3: 'wb_q3',
    p1_q4: 'wb_q4',
    p1_q56: 'wb_q56',
  },
  eee: {
    p2b_q1a: 'eee_q1',
    p2b_q1b: 'eee_q1',
    p2b_q2: 'eee_q2',
    p2b_q34: 'eee_q3',
  },
  anglo_saxon_norman: {
    p2b_q1a: 'asn_q4a',
    p2b_q1b: 'asn_q4a',
    p2b_q2: 'asn_q4b',
    p2b_q34: 'asn_q4c',
  },
  richard_and_john: {
    p2b_q1a: 'rj_q4a',
    p2b_q1b: 'rj_q4a',
    p2b_q2: 'rj_q4b',
    p2b_q34: 'rj_q4c',
  },
  henry_viii_ministers: {
    p2b_q1a: 'h8_q4a',
    p2b_q1b: 'h8_q4a',
    p2b_q2: 'h8_q4b',
    p2b_q34: 'h8_q4c',
  },
  cme_new: {
    p2p_q1a: 'p2p_q1',
    p2p_q1b: 'p2p_q1',
    p2p_q2: 'p2p_q2',
    p2p_q3a: 'p2p_q3',
    p2p_q3b: 'p2p_q3',
  },
  spain_new_world: {
    p2p_q1a: 'snw_q1',
    p2p_q1b: 'snw_q1',
    p2p_q2: 'snw_q2',
    p2p_q3a: 'snw_q3',
    p2p_q3b: 'snw_q3',
  },
  british_america: {
    p2p_q1a: 'ba_q1',
    p2p_q1b: 'ba_q1',
    p2p_q2: 'ba_q2',
    p2p_q3a: 'ba_q3',
    p2p_q3b: 'ba_q3',
  },
  american_west: {
    p2p_q1a: 'aw_q1',
    p2p_q1b: 'aw_q1',
    p2p_q2: 'aw_q2',
    p2p_q3a: 'aw_q3',
    p2p_q3b: 'aw_q3',
  },
  gcse_cold_war: {
    p2p_q1a: 'cw_q1',
    p2p_q1b: 'cw_q1',
    p2p_q2: 'cw_q2',
    p2p_q3a: 'cw_q3',
    p2p_q3b: 'cw_q3',
  },
  weimar_nazi_germany: {
    p3_q1: 'wng_q1',
    p3_q2: 'wng_q2',
    p3_q3a: 'wng_q3a',
    p3_q3b: 'wng_q3b',
    p3_q3c: 'wng_q3c',
    p3_q3d: 'wng_q3d',
  },
  russia_soviet_union: {
    p3_q1: 'rsu_q1',
    p3_q2: 'rsu_q2',
    p3_q3a: 'rsu_q3a',
    p3_q3b: 'rsu_q3b',
    p3_q3c: 'rsu_q3c',
    p3_q3d: 'rsu_q3d',
  },
  maos_china: {
    p3_q1: 'mc_q1',
    p3_q2: 'mc_q2',
    p3_q3a: 'mc_q3a',
    p3_q3b: 'mc_q3b',
    p3_q3c: 'mc_q3c',
    p3_q3d: 'mc_q3d',
  },
  usa: {
    p3_q1: 'usa_q1',
    p3_q2: 'usa_q2',
    p3_q3a: 'usa_q3a',
    p3_q3b: 'usa_q3b',
    p3_q3c: 'usa_q3c',
    p3_q3d: 'usa_q3d',
  },
};

const PAPER_QUESTIONS = {
  p1: [
    {
      id: 'p1_q1a',
      slotGroup: 'p1_q1',
      label: 'Q1(a) Feature 1',
      hint: 'Describe one feature of… (Historic Environment)',
      maxMarks: 2,
      ktMode: 'historic_env',
      skillKey: 'features_2',
      blankReasonId: 'p1q1a_blank',
      fixRule:
        'Write 1–2 crisp sentences (~25 words): state one clear feature [1m], comma, plus one specific site detail [1m].',
      rescueFixRule:
        'Aim for 2/2 fast: name one clear feature from the site [1m], comma, plus one exact fact or example [1m].',
      reasons: [
        {
          id: 'p1q1a_t1',
          cat: 'T',
          label: 'Named a feature, but didn’t add a specific supporting detail (fact, comma, supported fact)',
        },
        {
          id: 'p1q1a_k1',
          cat: 'K',
          label: 'Didn’t know enough facts about the Historic Environment site / hadn’t revised it',
        },
        {
          id: 'p1q1a_p1',
          cat: 'P',
          label: 'Wrote a full paragraph instead of 1–2 crisp sentences (wasted time)',
        },
        {
          id: 'p1q1a_blank',
          cat: 'T',
          label: 'Didn’t know how to start / left blank (need model check)',
        },
      ],
    },
    {
      id: 'p1_q1b',
      slotGroup: 'p1_q1',
      label: 'Q1(b) Feature 2',
      hint: 'Describe one feature of… (Historic Environment)',
      maxMarks: 2,
      ktMode: 'historic_env',
      skillKey: 'features_2',
      blankReasonId: 'p1q1b_blank',
      fixRule:
        'Write 1–2 crisp sentences (~25 words): state a second distinct feature [1m], comma, plus one specific detail [1m].',
      rescueFixRule:
        'Aim for 2/2 fast: name a second different feature [1m], comma, plus one specific fact [1m].',
      reasons: [
        {
          id: 'p1q1b_t1',
          cat: 'T',
          label: 'Named a feature, but didn’t add a specific supporting detail (fact, comma, supported fact)',
        },
        {
          id: 'p1q1b_k1',
          cat: 'K',
          label: 'Didn’t know enough facts about the Historic Environment site / hadn’t revised it',
        },
        {
          id: 'p1q1b_p1',
          cat: 'P',
          label: 'Wrote a full paragraph instead of 1–2 crisp sentences (wasted time)',
        },
        {
          id: 'p1q1b_blank',
          cat: 'T',
          label: 'Didn’t know how to start / left blank (need model check)',
        },
      ],
    },
    {
      id: 'p1_q2a',
      slotGroup: 'p1_q2a',
      label: 'Q2(a) Source Utility',
      hint: 'How useful are Sources A and B for an enquiry into…?',
      maxMarks: 8,
      ktMode: 'historic_env',
      skillKey: 'utility_8',
      blankReasonId: 'p1q2a_blank',
      fixRule:
        'Judge BOTH sources on Content (inference) + Provenance (who/when/why) + Own Site Knowledge. Never compare them.',
      rescueFixRule:
        'Bank 4–5/8 easily: for Source A and Source B, quote ONE detail + say what it shows + write ONE line on who made it and why.',
      stretchFixRule:
        'Move past generic provenance ("newspaper = biased"): use exact site/period facts to test WHY that author, at that exact date and for that audience, helps this specific enquiry.',
      reasons: [
        {
          id: 'p1q2a_t1',
          cat: 'T',
          label: 'Used Content only — forgot Provenance (who, when, why it was made)',
        },
        {
          id: 'p1q2a_t2',
          cat: 'T',
          label: 'Dismissed a source as “biased” instead of explaining how provenance helps the enquiry',
        },
        {
          id: 'p1q2a_k1',
          cat: 'K',
          label: 'Didn’t know enough own Historic Environment knowledge to test the sources',
        },
        {
          id: 'p1q2a_t3',
          cat: 'T',
          label: 'Wasted time comparing Source A with Source B (0 marks for comparing)',
        },
        {
          id: 'p1q2a_blank',
          cat: 'T',
          label: 'Didn’t know how to start / left blank (need model check)',
        },
        {
          id: 'p1q2a_s1',
          cat: 'T',
          stretch: true,
          label: 'G7–9 polish: Provenance comment was too generic instead of tied closely to the exact enquiry focus',
        },
      ],
    },
    {
      id: 'p1_q2b',
      slotGroup: 'p1_q2b',
      label: 'Q2(b) Source Follow-Up',
      hint: 'How could you follow up Source A/B to find out more…?',
      maxMarks: 4,
      ktMode: 'historic_env',
      skillKey: 'followup_4',
      blankReasonId: 'p1q2b_blank',
      fixRule:
        'Keep all 4 boxes chained: exact quote → focused question on that quote → named contemporary archive record → specific detail inside it.',
      rescueFixRule:
        'Easy 4/4 template: Box 1 = copy 1 short quote; Box 2 = ask "How common was [that quote]?"; Box 3 = name 1 real site record; Box 4 = say what numbers/facts it gives.',
      reasons: [
        {
          id: 'p1q2b_t1',
          cat: 'T',
          label: 'My follow-up question didn’t match the quote/detail I picked in Box 1',
        },
        {
          id: 'p1q2b_k1',
          cat: 'K',
          label: 'Named a vague source (“diaries / records”) instead of a specific contemporary archive record',
        },
        {
          id: 'p1q2b_t2',
          cat: 'T',
          label: 'Final box (“How this helps”) just repeated my question instead of what the record shows',
        },
        {
          id: 'p1q2b_blank',
          cat: 'T',
          label: 'Didn’t know how to start / left blank (need model check)',
        },
      ],
    },
    {
      id: 'p1_q3',
      slotGroup: 'p1_q3',
      label: 'Q3 Similarity / Difference',
      hint: 'Explain one way in which X was similar/different across two eras',
      maxMarks: 4,
      ktMode: 'thematic_only',
      skillKey: 'comparison_4',
      blankReasonId: 'p1q3_blank',
      fixRule:
        'Open with the direct similarity/difference in sentence 1, then splice matching specific details from BOTH eras in one paragraph.',
      rescueFixRule:
        'Write 3 sentences: "One way X was similar/different was… In [Era 1], … Similarly/In contrast, in [Era 2], …"',
      reasons: [
        {
          id: 'p1q3_t1',
          cat: 'T',
          label: 'Wrote two separate mini-stories without directly comparing the two eras',
        },
        {
          id: 'p1q3_k1',
          cat: 'K',
          label: 'Didn’t know enough facts / hadn’t revised one or both eras',
        },
        {
          id: 'p1q3_k2',
          cat: 'K',
          label: 'Mixed up centuries or answered on the wrong theme (e.g. treatment instead of prevention)',
        },
        {
          id: 'p1q3_blank',
          cat: 'T',
          label: 'Didn’t know how to start / left blank (need model check)',
        },
      ],
    },
    {
      id: 'p1_q4',
      slotGroup: 'p1_q4',
      label: 'Q4 Explain why…',
      hint: 'Causation / change across the thematic study (3 paragraphs)',
      maxMarks: 12,
      ktMode: 'thematic_only',
      skillKey: 'explain_why_12',
      blankReasonId: 'p1q4_blank',
      fixRule:
        'Write 3 paragraphs (2 stimulus + 1 own factor — missing a 3rd factor caps you at 8/12) and finish EVERY paragraph with a mini-judgement back to the question.',
      rescueFixRule:
        'Start with a simple 3-paragraph plan: Bullet 1 + Bullet 2 + 1 short 3rd factor from memory. End every paragraph with: "Therefore, this caused [question] because…"',
      stretchFixRule:
        'To hit 11–12/12, connect your 3 factors explicitly (show how Factor 1 triggered or amplified Factor 2) and keep every mini-judgement laser-focused on the exact wording of the stem.',
      reasons: [
        {
          id: 'p1q4_t1',
          cat: 'T',
          label: 'Told the story of what happened instead of explaining WHY',
        },
        {
          id: 'p1q4_t2',
          cat: 'T',
          label: 'Didn’t wrap up each paragraph with a mini-judgement linking my evidence back to the exact question',
        },
        {
          id: 'p1q4_t3',
          cat: 'T',
          label: 'Stuck to the 2 bullet points — didn’t add a 3rd point from own knowledge (caps mark at 8/12)',
        },
        {
          id: 'p1q4_k1',
          cat: 'K',
          label: 'Didn’t know enough precise names, dates, or facts / hadn’t revised this topic',
        },
        {
          id: 'p1q4_p1',
          cat: 'P',
          label: 'Only wrote 1–2 paragraphs / ran short of time',
        },
        {
          id: 'p1q4_blank',
          cat: 'T',
          label: 'Didn’t know how to start / left blank (need model check)',
        },
        {
          id: 'p1q4_s1',
          cat: 'T',
          stretch: true,
          label: 'G7–9 polish: Treated the 3 reasons separately instead of linking how one factor drove or enabled another',
        },
      ],
    },
    {
      id: 'p1_q56',
      slotGroup: 'p1_q56',
      label: 'Q5 or Q6 Essay',
      hint: '‘Statement.’ How far do you agree? (Pick ONE essay only)',
      maxMarks: 16,
      spagMax: 4,
      choiceOptions: ['Q5', 'Q6'],
      ktMode: 'thematic_only',
      skillKey: 'essay_16',
      blankReasonId: 'p1q56_blank',
      fixRule:
        'Pick Q5 OR Q6 only. Weigh named factor vs 2 alternatives across the time span, end each paragraph with a mini-judgement, and reach a criteria-led verdict.',
      rescueFixRule:
        'Pick ONE essay only. Write 2 agree + 1 disagree paragraph + 3-line conclusion saying how far you agree. Even 2 solid paragraphs picks up 6–8/16.',
      stretchFixRule:
        'For 14–16/16, establish clear evaluative criteria from paragraph 1 (catalyst vs precondition, scale, or longevity) and weigh relative importance between factors rather than listing them equally.',
      reasons: [
        {
          id: 'p1q56_p1',
          cat: 'P',
          label: 'Ran out of time at the end of the paper',
        },
        {
          id: 'p1q56_t1',
          cat: 'T',
          label: 'One-sided — didn’t weigh the named factor against other factors across the time span',
        },
        {
          id: 'p1q56_t2',
          cat: 'T',
          label: 'Weak or missing conclusion — didn’t judge “how far” with clear criteria',
        },
        {
          id: 'p1q56_t3',
          cat: 'T',
          label: 'Didn’t link each paragraph back to the question with a clear mini-judgement',
        },
        {
          id: 'p1q56_k1',
          cat: 'K',
          label: 'Didn’t know enough specific factual evidence / hadn’t revised this topic',
        },
        {
          id: 'p1q56_p2',
          cat: 'P',
          label: 'Accidentally answered BOTH Q5 and Q6',
        },
        {
          id: 'p1q56_blank',
          cat: 'T',
          label: 'Didn’t know how to start / left blank (need model check)',
        },
        {
          id: 'p1q56_s1',
          cat: 'T',
          stretch: true,
          label: 'G7–9 polish: Criteria & relative weight (why one factor outweighed others) wasn’t sustained throughout',
        },
        {
          id: 'p1q56_s2',
          cat: 'K',
          stretch: true,
          label: 'G7–9 polish: Needed sharper period coverage or 1–2 extra precise specifics to lock Level 4',
        },
      ],
    },
  ],

  p2p: [
    {
      id: 'p2p_q1a',
      slotGroup: 'p2p_q1',
      label: 'Q1(a) Consequence 1',
      hint: 'Explain one consequence of [Event A]',
      maxMarks: 4,
      ktMode: 'all',
      skillKey: 'consequence_4',
      blankReasonId: 'p2pq1a_blank',
      fixRule:
        'State one clear consequence, add specific aftermath evidence, and explain how the event caused that outcome.',
      rescueFixRule:
        'Easy 3–4/4 formula: "One consequence was… After this event, [add 1 specific fact/number]… This mattered because…"',
      reasons: [
        {
          id: 'p2pq1a_t1',
          cat: 'T',
          label: 'Described the event itself instead of what happened AFTER it (its consequence)',
        },
        {
          id: 'p2pq1a_k1',
          cat: 'K',
          label: 'Stated a consequence in 1 line without specific factual development',
        },
        {
          id: 'p2pq1a_k2',
          cat: 'K',
          label: 'Didn’t know the facts / hadn’t revised this topic',
        },
        {
          id: 'p2pq1a_blank',
          cat: 'T',
          label: 'Didn’t know how to start / left blank (need model check)',
        },
      ],
    },
    {
      id: 'p2p_q1b',
      slotGroup: 'p2p_q1',
      label: 'Q1(b) Consequence 2',
      hint: 'Explain one consequence of [Event B]',
      maxMarks: 4,
      ktMode: 'all',
      skillKey: 'consequence_4',
      blankReasonId: 'p2pq1b_blank',
      fixRule:
        'State one clear consequence for Event B with specific aftermath detail — avoid repeating Q1(a).',
      rescueFixRule:
        'Easy 3–4/4 formula: focus strictly on what changed AFTER Event B (never retell Event B itself), using 1–2 exact details.',
      reasons: [
        {
          id: 'p2pq1b_t1',
          cat: 'T',
          label: 'Described the event itself instead of what happened AFTER it (its consequence)',
        },
        {
          id: 'p2pq1b_k1',
          cat: 'K',
          label: 'Stated a consequence in 1 line without specific factual development',
        },
        {
          id: 'p2pq1b_k2',
          cat: 'K',
          label: 'Didn’t know the facts / hadn’t revised this topic',
        },
        {
          id: 'p2pq1b_blank',
          cat: 'T',
          label: 'Didn’t know how to start / left blank (need model check)',
        },
      ],
    },
    {
      id: 'p2p_q2',
      slotGroup: 'p2p_q2',
      label: 'Q2 Narrative Account',
      hint: 'Write a narrative account analysing…',
      maxMarks: 8,
      ktMode: 'all',
      skillKey: 'narrative_8',
      blankReasonId: 'p2pq2_blank',
      fixRule:
        'Build 3 chronological stages (Beginning → Catalyst → Outcome) joined by causal links (“Consequently / This triggered”) + a 3rd step from own knowledge.',
      rescueFixRule:
        'Get 5–6/8 reliably: put Bullet 1, Bullet 2, and 1 extra event in date order, and join each step with "Because of this / This led to…"',
      stretchFixRule:
        'For 7–8/8, sharpen the turning-point mechanism between stages: prove WHY Stage 1 forced Stage 2 and Stage 3 rather than just joining events with "consequently".',
      reasons: [
        {
          id: 'p2pq2_t1',
          cat: 'T',
          label: 'Wrote a plain story (“then… next…”) without causal links (“consequently / this triggered…”)',
        },
        {
          id: 'p2pq2_t2',
          cat: 'T',
          label: 'Didn’t go beyond the 2 stimulus bullets with a 3rd step of own knowledge',
        },
        {
          id: 'p2pq2_k1',
          cat: 'K',
          label: 'Got events out of order or drifted outside the dates in the question',
        },
        {
          id: 'p2pq2_k2',
          cat: 'K',
          label: 'Didn’t know enough facts / hadn’t revised this topic',
        },
        {
          id: 'p2pq2_blank',
          cat: 'T',
          label: 'Didn’t know how to start / left blank (need model check)',
        },
        {
          id: 'p2pq2_s1',
          cat: 'T',
          stretch: true,
          label: 'G7–9 polish: Analytical links between the 3 stages needed tighter causal explanation to reach 8/8',
        },
      ],
    },
    {
      id: 'p2p_q3a',
      slotGroup: 'p2p_q3',
      label: 'Q3 Choice 1 (Importance)',
      hint: 'Explain the importance of X for Y (First chosen option)',
      maxMarks: 8,
      ktMode: 'all',
      skillKey: 'importance_8',
      blankReasonId: 'p2pq3a_blank',
      fixRule:
        'Do not just describe X: prove WHY X mattered specifically for Y (the second half of the prompt) and end each paragraph with a mini-judgement.',
      rescueFixRule:
        'Circle the second half of the question ("for Y")! Write 2 short paragraphs, ending both with: "This was important for [Y] because…"',
      stretchFixRule:
        'For 7–8/8, show two distinct ways X shaped Y (e.g. immediate shift vs longer-term consequence) and anchor every final sentence directly to the exact "for Y" wording.',
      reasons: [
        {
          id: 'p2pq3a_t1',
          cat: 'T',
          label: 'Described X instead of proving WHY it mattered for Y (the second half of the prompt)',
        },
        {
          id: 'p2pq3a_t2',
          cat: 'T',
          label: 'Didn’t wrap up each paragraph with a mini-judgement linking back to the question',
        },
        {
          id: 'p2pq3a_k1',
          cat: 'K',
          label: 'Didn’t know enough facts / hadn’t revised this topic',
        },
        {
          id: 'p2pq3a_p1',
          cat: 'P',
          label: 'Ran short of time on this booklet',
        },
        {
          id: 'p2pq3a_blank',
          cat: 'T',
          label: 'Didn’t know how to start / left blank (need model check)',
        },
        {
          id: 'p2pq3a_s1',
          cat: 'T',
          stretch: true,
          label: 'G7–9 polish: Second analytical strand or direct link to the "for Y" half needed sharpening for 8/8',
        },
      ],
    },
    {
      id: 'p2p_q3b',
      slotGroup: 'p2p_q3',
      label: 'Q3 Choice 2 (Importance)',
      hint: 'Explain the importance of X for Y (Second chosen option — pick 2 of 3 only)',
      maxMarks: 8,
      ktMode: 'all',
      skillKey: 'importance_8',
      blankReasonId: 'p2pq3b_blank',
      fixRule:
        'Pick ONLY 2 of 3 options, protect 55 mins strictly for this booklet, and explicitly prove why X mattered for Y.',
      rescueFixRule:
        'Always leave 12–14 mins for Choice 2 (pick only 2 of the 3 options) and end with: "This changed [Y] because…"',
      stretchFixRule:
        'For 7–8/8, show two distinct ways X shaped Y (e.g. immediate shift vs longer-term consequence) and keep your second Q3 choice just as developed as your first.',
      reasons: [
        {
          id: 'p2pq3b_t1',
          cat: 'T',
          label: 'Described X instead of proving WHY it mattered for Y (the second half of the prompt)',
        },
        {
          id: 'p2pq3b_t2',
          cat: 'T',
          label: 'Didn’t wrap up each paragraph with a mini-judgement linking back to the question',
        },
        {
          id: 'p2pq3b_k1',
          cat: 'K',
          label: 'Didn’t know enough facts / hadn’t revised this topic',
        },
        {
          id: 'p2pq3b_p1',
          cat: 'P',
          label: 'Ran out of time (spent over 55 mins on the other Paper 2 booklet)',
        },
        {
          id: 'p2pq3b_p2',
          cat: 'P',
          label: 'Accidentally answered all 3 options instead of 2',
        },
        {
          id: 'p2pq3b_blank',
          cat: 'T',
          label: 'Didn’t know how to start / left blank (need model check)',
        },
        {
          id: 'p2pq3b_s1',
          cat: 'T',
          stretch: true,
          label: 'G7–9 polish: Second Q3 choice was slightly thinner than Choice 1 or drifted from "for Y"',
        },
      ],
    },
  ],

  p2b: [
    {
      id: 'p2b_q1a',
      slotGroup: 'p2b_q1',
      label: 'Q1(a) Feature 1',
      hint: 'Describe one feature of…',
      maxMarks: 2,
      ktMode: 'all',
      skillKey: 'features_2',
      blankReasonId: 'p2bq1a_blank',
      fixRule:
        'Write 1–2 crisp sentences (~25 words): state one clear feature [1m], comma, plus one specific historical detail [1m].',
      rescueFixRule:
        'Aim for 2/2 fast: name one clear feature [1m], comma, plus one exact detail [1m].',
      reasons: [
        {
          id: 'p2bq1a_t1',
          cat: 'T',
          label: 'Named a feature, but didn’t add a specific supporting detail (fact, comma, supported fact)',
        },
        {
          id: 'p2bq1a_k1',
          cat: 'K',
          label: 'Didn’t know the facts / hadn’t revised this topic',
        },
        {
          id: 'p2bq1a_p1',
          cat: 'P',
          label: 'Wrote a full paragraph instead of 1–2 crisp sentences (wasted time)',
        },
        {
          id: 'p2bq1a_blank',
          cat: 'T',
          label: 'Didn’t know how to start / left blank (need model check)',
        },
      ],
    },
    {
      id: 'p2b_q1b',
      slotGroup: 'p2b_q1',
      label: 'Q1(b) Feature 2',
      hint: 'Describe one feature of…',
      maxMarks: 2,
      ktMode: 'all',
      skillKey: 'features_2',
      blankReasonId: 'p2bq1b_blank',
      fixRule:
        'Write 1–2 crisp sentences (~25 words): state a second distinct feature [1m], comma, plus one specific detail [1m].',
      rescueFixRule:
        'Aim for 2/2 fast: name a second different feature [1m], comma, plus one exact detail [1m].',
      reasons: [
        {
          id: 'p2bq1b_t1',
          cat: 'T',
          label: 'Named a feature, but didn’t add a specific supporting detail (fact, comma, supported fact)',
        },
        {
          id: 'p2bq1b_k1',
          cat: 'K',
          label: 'Didn’t know the facts / hadn’t revised this topic',
        },
        {
          id: 'p2bq1b_p1',
          cat: 'P',
          label: 'Wrote a full paragraph instead of 1–2 crisp sentences (wasted time)',
        },
        {
          id: 'p2bq1b_blank',
          cat: 'T',
          label: 'Didn’t know how to start / left blank (need model check)',
        },
      ],
    },
    {
      id: 'p2b_q2',
      slotGroup: 'p2b_q2',
      label: 'Q2 Explain why…',
      hint: 'Causation in British Depth Study (3 paragraphs)',
      maxMarks: 12,
      ktMode: 'all',
      skillKey: 'explain_why_12',
      blankReasonId: 'p2bq2_blank',
      fixRule:
        'Write 3 paragraphs (2 stimulus + 1 own factor — missing a 3rd factor caps you at 8/12) and finish EVERY paragraph with a mini-judgement back to the question.',
      rescueFixRule:
        'Start with 3 simple paragraphs: Bullet 1 + Bullet 2 + 1 short 3rd point from own knowledge. Finish each with: "This led to [question] because…"',
      stretchFixRule:
        'For 11–12/12, connect how one cause triggered or intensified another rather than writing 3 isolated paragraphs, and anchor every mini-judgement to the exact question.',
      reasons: [
        {
          id: 'p2bq2_t1',
          cat: 'T',
          label: 'Told the story of what happened instead of explaining WHY',
        },
        {
          id: 'p2bq2_t2',
          cat: 'T',
          label: 'Didn’t wrap up each paragraph with a mini-judgement linking my evidence back to the exact question',
        },
        {
          id: 'p2bq2_t3',
          cat: 'T',
          label: 'Stuck to the 2 bullet points — didn’t add a 3rd point from own knowledge (caps mark at 8/12)',
        },
        {
          id: 'p2bq2_k1',
          cat: 'K',
          label: 'Didn’t know enough precise names, dates, or facts / hadn’t revised this topic',
        },
        {
          id: 'p2bq2_p1',
          cat: 'P',
          label: 'Only wrote 1–2 paragraphs / ran short of time',
        },
        {
          id: 'p2bq2_blank',
          cat: 'T',
          label: 'Didn’t know how to start / left blank (need model check)',
        },
        {
          id: 'p2bq2_s1',
          cat: 'T',
          stretch: true,
          label: 'G7–9 polish: Treated the 3 reasons separately instead of linking how one factor drove another',
        },
      ],
    },
    {
      id: 'p2b_q34',
      slotGroup: 'p2b_q34',
      label: 'Q3 or Q4 Essay',
      hint: '‘Statement.’ How far do you agree? (Pick ONE essay only · 0 SPaG)',
      maxMarks: 16,
      choiceOptions: ['Q3', 'Q4'],
      ktMode: 'all',
      skillKey: 'essay_16',
      blankReasonId: 'p2bq34_blank',
      fixRule:
        'Choose 1 essay only, guard 55 mins strictly for Booklet B, weigh FOR vs AGAINST with a mini-judgement per paragraph, and end with a clear verdict.',
      rescueFixRule:
        'Pick ONE essay only. Write 1 agree + 1 disagree paragraph + 3-line verdict so you never leave a 16-marker blank.',
      stretchFixRule:
        'For 14–16/16, sustain clear evaluative criteria from paragraph 1 (e.g. direct survival threat vs short-term disruption) and prove why one factor outweighed the others.',
      reasons: [
        {
          id: 'p2bq34_p1',
          cat: 'P',
          label: 'Ran out of time (overran the 55-minute limit for this booklet)',
        },
        {
          id: 'p2bq34_t1',
          cat: 'T',
          label: 'One-sided — didn’t weigh FOR and AGAINST clearly',
        },
        {
          id: 'p2bq34_t2',
          cat: 'T',
          label: 'Weak or missing conclusion — didn’t judge “how far” with clear criteria',
        },
        {
          id: 'p2bq34_t3',
          cat: 'T',
          label: 'Didn’t link each paragraph back to the question with a clear mini-judgement',
        },
        {
          id: 'p2bq34_k1',
          cat: 'K',
          label: 'Didn’t know enough facts / hadn’t revised this topic',
        },
        {
          id: 'p2bq34_p2',
          cat: 'P',
          label: 'Accidentally answered BOTH Q3 and Q4',
        },
        {
          id: 'p2bq34_blank',
          cat: 'T',
          label: 'Didn’t know how to start / left blank (need model check)',
        },
        {
          id: 'p2bq34_s1',
          cat: 'T',
          stretch: true,
          label: 'G7–9 polish: Criteria & relative weight between factors wasn’t sustained from paragraph 1 to verdict',
        },
      ],
    },
  ],

  p3: [
    {
      id: 'p3_q1',
      slotGroup: 'p3_q1',
      label: 'Q1 Source Inference',
      hint: 'Give two things you can infer from Source A (Pure AO3 — no own knowledge needed)',
      maxMarks: 4,
      ktMode: 'none',
      skillKey: 'inference_4',
      blankReasonId: 'p3q1_blank',
      fixRule:
        'Put your deduction (“What I can infer”) FIRST, then the exact quote/visual detail from Source A (“Details in the source”) SECOND — never swap them.',
      rescueFixRule:
        'Easiest 4/4 on Paper 3 (0 facts needed): Box 1 = "I can infer that…" (what it hints at). Box 2 = copy 1 exact short quote/detail that proves it.',
      reasons: [
        {
          id: 'p3q1_t1',
          cat: 'T',
          label: 'Put the inference and the quote/detail the wrong way around (swapped the boxes)',
        },
        {
          id: 'p3q1_t2',
          cat: 'T',
          label: 'Copied/paraphrased Source A instead of reading between the lines',
        },
        {
          id: 'p3q1_t3',
          cat: 'T',
          label: 'Made an inference, but forgot the supporting quote/detail from Source A',
        },
        {
          id: 'p3q1_t4',
          cat: 'T',
          label: 'Repeated the same inference twice in different words',
        },
        {
          id: 'p3q1_blank',
          cat: 'T',
          label: 'Didn’t know how to start / left blank (need model check)',
        },
      ],
    },
    {
      id: 'p3_q2',
      slotGroup: 'p3_q2',
      label: 'Q2(a) or Q2(b) Explain why…',
      hint: 'Pick ONE causation prompt (3 paragraphs · 2025/2026+ Paper 3)',
      choiceOptions: ['Q2(a)', 'Q2(b)'],
      maxMarks: 12,
      ktMode: 'all',
      skillKey: 'explain_why_12',
      blankReasonId: 'p3q2_blank',
      fixRule:
        'Write 3 paragraphs (2 stimulus + 1 own factor — missing a 3rd factor caps you at 8/12) and finish EVERY paragraph with a mini-judgement back to the question.',
      rescueFixRule:
        'Start with 3 short paragraphs: Bullet 1 + Bullet 2 + 1 extra factor from own knowledge. Finish each with: "Therefore, this caused [question] because…"',
      stretchFixRule:
        'For 11–12/12, build explicit causal links between your 3 factors (showing how one drove or enabled the next) and sharpen every mini-judgement.',
      reasons: [
        {
          id: 'p3q2_t1',
          cat: 'T',
          label: 'Told the story of what happened instead of explaining WHY',
        },
        {
          id: 'p3q2_t2',
          cat: 'T',
          label: 'Didn’t wrap up each paragraph with a mini-judgement linking my evidence back to the exact question',
        },
        {
          id: 'p3q2_t3',
          cat: 'T',
          label: 'Stuck to the 2 bullet points — didn’t add a 3rd point from own knowledge (caps mark at 8/12)',
        },
        {
          id: 'p3q2_k1',
          cat: 'K',
          label: 'Didn’t know enough precise names, dates, or facts / hadn’t revised this topic',
        },
        {
          id: 'p3q2_p1',
          cat: 'P',
          label: 'Only wrote 1–2 paragraphs / ran short of time',
        },
        {
          id: 'p3q2_blank',
          cat: 'T',
          label: 'Didn’t know how to start / left blank (need model check)',
        },
        {
          id: 'p3q2_s1',
          cat: 'T',
          stretch: true,
          label: 'G7–9 polish: Treated the 3 reasons separately instead of linking how one factor drove another',
        },
      ],
    },
    {
      id: 'p3_q3a',
      slotGroup: 'p3_q3a',
      label: 'Q3(a) Source Utility',
      hint: 'How useful are Sources B and C for an enquiry into…?',
      maxMarks: 8,
      ktMode: 'all',
      skillKey: 'utility_8',
      blankReasonId: 'p3q3a_blank',
      fixRule:
        'Evaluate Content (inference) + Provenance (who/when/why) + Own Knowledge for BOTH Source B and Source C. Never compare them.',
      rescueFixRule:
        'Bank 4–5/8 fast: for Source B and Source C, quote 1 detail + say what it shows + add 1 line on who made it and why + 1 own fact.',
      stretchFixRule:
        'For 7–8/8, replace generic provenance ("propaganda = unreliable") with contextualised provenance: use exact period knowledge to show why that author/purpose makes the source useful for THIS enquiry.',
      reasons: [
        {
          id: 'p3q3a_t1',
          cat: 'T',
          label: 'Used Content only — forgot Provenance (who, when, why it was made)',
        },
        {
          id: 'p3q3a_t2',
          cat: 'T',
          label: 'Dismissed a source as “biased” instead of explaining how provenance affects usefulness',
        },
        {
          id: 'p3q3a_k1',
          cat: 'K',
          label: 'Didn’t know enough own contextual knowledge to test the sources',
        },
        {
          id: 'p3q3a_t3',
          cat: 'T',
          label: 'Wasted time comparing Source B and Source C (0 marks for comparing)',
        },
        {
          id: 'p3q3a_blank',
          cat: 'T',
          label: 'Didn’t know how to start / left blank (need model check)',
        },
        {
          id: 'p3q3a_s1',
          cat: 'T',
          stretch: true,
          label: 'G7–9 polish: Provenance point was slightly generic rather than tied closely to the exact enquiry focus',
        },
      ],
    },
    {
      id: 'p3_q3b',
      slotGroup: 'p3_q3b',
      label: 'Q3(b) Interp Difference',
      hint: 'What is the main difference between Interpretations 1 and 2? (Pure AO4)',
      maxMarks: 4,
      ktMode: 'none',
      skillKey: 'interp_diff_4',
      blankReasonId: 'p3q3b_blank',
      fixRule:
        'State the clear contrasting overarching view of Interpretation 1 + short quote, vs the contrasting view of Interpretation 2 + short quote. Do NOT explain why they differ here.',
      rescueFixRule:
        'Easy 4/4 (0 own facts needed): "Interpretation 1 argues [view] shown by ‘[quote]’. However, Interpretation 2 argues [opposite view] shown by ‘[quote]’."',
      reasons: [
        {
          id: 'p3q3b_t1',
          cat: 'T',
          label: 'Wrote about who/why they wrote it (that’s Q3c!) instead of what their views say',
        },
        {
          id: 'p3q3b_t2',
          cat: 'T',
          label: 'Quoted both interpretations without stating the overarching contrasting viewpoint',
        },
        {
          id: 'p3q3b_t3',
          cat: 'T',
          label: 'Only explained one interpretation and forgot to contrast the other',
        },
        {
          id: 'p3q3b_blank',
          cat: 'T',
          label: 'Didn’t know how to start / left blank (need model check)',
        },
      ],
    },
    {
      id: 'p3_q3c',
      slotGroup: 'p3_q3c',
      label: 'Q3(c) Why Interps Differ',
      hint: 'Suggest one reason why Interpretations 1 and 2 give different views (Pure AO4)',
      maxMarks: 4,
      ktMode: 'none',
      skillKey: 'interp_why_4',
      blankReasonId: 'p3q3c_blank',
      fixRule:
        'Show they gave weight to different sources of evidence: pair Interpretation 1 with Source B/C and Interpretation 2 with the other.',
      rescueFixRule:
        'Easy 4/4 template (0 own facts needed): "The historians gave weight to different sources. Interpretation 1 focuses on [quote] which matches Source B/C, whereas Interpretation 2 focuses on [quote] matching Source C/B."',
      reasons: [
        {
          id: 'p3q3c_t1',
          cat: 'T',
          label: 'Said “they are biased / wrote at different times” instead of showing they weighted different evidence',
        },
        {
          id: 'p3q3c_t2',
          cat: 'T',
          label: 'Didn’t link Interpretations 1 & 2 to Sources B & C to prove different emphasis',
        },
        {
          id: 'p3q3c_blank',
          cat: 'T',
          label: 'Didn’t know how to start / left blank (need model check)',
        },
      ],
    },
    {
      id: 'p3_q3d',
      slotGroup: 'p3_q3d',
      label: 'Q3(d) Interp Judgement',
      hint: 'How far do you agree with Interpretation 2? (16m + 4 SPaG = 20 marks)',
      maxMarks: 16,
      spagMax: 4,
      ktMode: 'all',
      skillKey: 'interp_verdict_16',
      blankReasonId: 'p3q3d_blank',
      fixRule:
        'Protect ~34 mins at the end! Quote & evaluate Interpretation 2, counter using Interpretation 1, test BOTH with precise own knowledge (you may briefly draw supporting facts from Sources B & C without critiquing provenance), and give a clear verdict.',
      rescueFixRule:
        'Never leave Q3(d) blank (it is 20 marks!). Use this 3-step starter: Para 1 = quote Int. 2 + 2 facts that support it; Para 2 = quote Int. 1 + 2 facts against Int. 2; Verdict = 3 lines saying how far you agree.',
      stretchFixRule:
        'For 14–16/16 (+4 SPaG), interrogate each historian’s emphasis, framing, and selection of evidence across BOTH interpretations—judging how convincing the overall argument is rather than writing a standard essay with quotes.',
      reasons: [
        {
          id: 'p3q3d_p1',
          cat: 'P',
          label: 'Ran out of time (didn’t protect ~34 mins for this 20-mark question)',
        },
        {
          id: 'p3q3d_t1',
          cat: 'T',
          label: 'Wrote a normal own-knowledge essay without quoting & evaluating the interpretations (major AO4 cap)',
        },
        {
          id: 'p3q3d_t2',
          cat: 'T',
          label: 'Discussed Interpretation 2 only — forgot to use Interpretation 1 as the counter-view',
        },
        {
          id: 'p3q3d_k1',
          cat: 'K',
          label: 'Quoted the interpretations, but lacked specific own knowledge to test their claims',
        },
        {
          id: 'p3q3d_k2',
          cat: 'K',
          label: 'Didn’t know enough facts / hadn’t revised this topic',
        },
        {
          id: 'p3q3d_t3',
          cat: 'T',
          label: 'Weak or rushed final judgement',
        },
        {
          id: 'p3q3d_blank',
          cat: 'T',
          label: 'Didn’t know how to start / left blank (need model check)',
        },
        {
          id: 'p3q3d_s1',
          cat: 'T',
          stretch: true,
          label: 'G7–9 polish: Tested isolated quotes rather than judging each historian’s overall emphasis and framing',
        },
        {
          id: 'p3q3d_s2',
          cat: 'K',
          stretch: true,
          label: 'G7–9 polish: Lost 1–2 marks on SPaG or needed sharper contextual detail to validate/challenge Interpretation 1',
        },
      ],
    },
  ],
};

const specCache = new Map();
const mockIndexCache = new Map();
let activeState = null;
let activeMountId = 'ehub-review-mount';
let activeTabPaper = 'p1';
let toastTimer = null;
let warnedMissingName = false;
let lastRequestedExportFormat = 'pdf';

async function loadPdfBuilder() {
  return import('./utils/client_pdf_builder.js');
}

function esc(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function resolveOptionInput(raw, slot) {
  const clean = String(raw || '').trim();
  if (!clean) return null;
  const byCode = OPTION_BY_CODE.get(clean.toUpperCase());
  if (byCode && (!slot || byCode.paperSlot === slot)) return byCode;
  const byUnit = OPTION_BY_UNIT_ID.get(clean);
  if (byUnit && (!slot || byUnit.paperSlot === slot)) return byUnit;
  const bySpec = OPTION_BY_SPEC_ID.get(clean);
  if (bySpec && (!slot || bySpec.paperSlot === slot)) return bySpec;
  return null;
}

function getDefaultState() {
  return {
    pupilName: '',
    className: '',
    targetGrade: '',
    revisionHabits: [],
    revisionHabitOther: '',
    selectedOptions: {
      p1: '11',
      p2b: 'B4',
      p2p: 'P5',
      p3: '31',
    },
    selectedMockPapers: {
      p1: '',
      p2b: '',
      p2p: '',
      p3: '',
    },
    satPapers: {
      p1: true,
      p2b: true,
      p2p: true,
      p3: true,
    },
    responses: {}, // { [qId]: { score: null|number, spagScore: null|number, choice: '', ktId: '', questionId: '', topicClue: '', notAttempted: false, spagReasons: [], reasons: [], note: '', expanded: false } }
    greenPenFix: {
      targetQId: '',
      response: '',
      completed: false,
    },
    sessionChecks: [false, false, false],
    xpAwardedSession: '',
    previousSnapshot: null,
  };
}

function loadSavedState() {
  const base = getDefaultState();
  let sessionIdentity = { pupilName: '', className: '' };
  try {
    const rawId = sessionStorage.getItem(IDENTITY_SESSION_KEY);
    if (rawId) {
      const parsedId = JSON.parse(rawId);
      if (parsedId && typeof parsedId === 'object') {
        sessionIdentity = {
          pupilName: String(parsedId.pupilName || ''),
          className: String(parsedId.className || ''),
        };
      }
    }
  } catch (_) {}
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...base, ...sessionIdentity };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return { ...base, ...sessionIdentity };
    const rawChecks = Array.isArray(parsed.sessionChecks) ? parsed.sessionChecks : [];
    const rawGp = parsed.greenPenFix && typeof parsed.greenPenFix === 'object' ? parsed.greenPenFix : {};
    return {
      ...base,
      ...parsed,
      pupilName: sessionIdentity.pupilName,
      className: sessionIdentity.className,
      selectedOptions: { ...base.selectedOptions, ...(parsed.selectedOptions || {}) },
      selectedMockPapers: { ...base.selectedMockPapers, ...(parsed.selectedMockPapers || {}) },
      satPapers: { ...base.satPapers, ...(parsed.satPapers || {}) },
      revisionHabits: Array.isArray(parsed.revisionHabits) ? parsed.revisionHabits : [],
      revisionHabitOther: String(parsed.revisionHabitOther || ''),
      responses: parsed.responses && typeof parsed.responses === 'object' ? parsed.responses : {},
      greenPenFix: {
        targetQId: String(rawGp.targetQId || ''),
        response: String(rawGp.response || ''),
        completed: Boolean(rawGp.completed),
      },
      sessionChecks: [Boolean(rawChecks[0]), Boolean(rawChecks[1]), Boolean(rawChecks[2])],
      xpAwardedSession: String(parsed.xpAwardedSession || ''),
      previousSnapshot: parsed.previousSnapshot && typeof parsed.previousSnapshot === 'object' ? parsed.previousSnapshot : null,
    };
  } catch (_) {
    return { ...base, ...sessionIdentity };
  }
}

function saveState() {
  if (!activeState) return;
  try {
    sessionStorage.setItem(
      IDENTITY_SESSION_KEY,
      JSON.stringify({
        pupilName: String(activeState.pupilName || ''),
        className: String(activeState.className || ''),
      }),
    );
  } catch (_) {}
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        ...activeState,
        pupilName: '',
        className: '',
      }),
    );
  } catch (_) {}
}

function applyUrlOverrides(st, urlParams) {
  const explicitMpSlots = new Set();
  if (!urlParams) return explicitMpSlots;
  ['p1', 'p2b', 'p2p', 'p3'].forEach((slot) => {
    const val = urlParams.get(slot);
    if (val) {
      const opt = resolveOptionInput(val, slot);
      if (opt) st.selectedOptions[slot] = opt.code;
    }
    const mpVal = urlParams.get(`mp_${slot}`);
    if (mpVal !== null) {
      const trimmed = mpVal.trim();
      st.selectedMockPapers[slot] = trimmed;
      if (trimmed) explicitMpSlots.add(slot);
    }
  });
  const papersParam = urlParams.get('papers');
  if (papersParam) {
    const wanted = new Set(
      papersParam
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean),
    );
    ['p1', 'p2b', 'p2p', 'p3'].forEach((slot) => {
      st.satPapers[slot] = wanted.has(slot);
    });
  }
  if (!Object.values(st.satPapers).some(Boolean)) {
    st.satPapers.p1 = true;
  }
  return explicitMpSlots;
}

async function fetchSpec(specFile) {
  if (!specFile) return null;
  if (specCache.has(specFile)) return specCache.get(specFile);
  try {
    const res = await fetch(specFile);
    if (!res.ok) return null;
    const json = await res.json();
    specCache.set(specFile, json);
    return json;
  } catch (_) {
    return null;
  }
}

async function fetchUnitMockIndex(unitId) {
  if (!unitId) return null;
  if (mockIndexCache.has(unitId)) return mockIndexCache.get(unitId);
  try {
    const res = await fetch(`/data/mock_review_index/${encodeURIComponent(unitId)}.json`);
    if (!res.ok) return null;
    const json = await res.json();
    mockIndexCache.set(unitId, json);
    return json;
  } catch (_) {
    return null;
  }
}

async function ensureSelectedSpecsLoaded(st) {
  const jobs = ['p1', 'p2b', 'p2p', 'p3'].flatMap((slot) => {
    const opt = OPTION_BY_CODE.get(st.selectedOptions[slot]);
    if (!opt) return [];
    const list = [fetchSpec(opt.specFile)];
    if (opt.hasFullUnit && opt.unitId) {
      list.push(fetchUnitMockIndex(opt.unitId));
    }
    return list;
  });
  await Promise.all(jobs);
}

function formatPlainTopicOption(section, opt) {
  if (!section) return '';
  const hint = opt?.code && TOPIC_ANCHOR_HINTS[opt.code]?.[section.id];
  if (hint) return hint;

  const baseTitle = String(section.title || '').trim();
  const topicClues = (section.topics || [])
    .map((t) => String(t.title || '').replace(/^\d+\.\s*/, '').trim())
    .filter(Boolean)
    .slice(0, 3)
    .join(', ');
  if (!topicClues) return baseTitle;
  const trimmedClues = topicClues.length > 74 ? `${topicClues.slice(0, 71)}…` : topicClues;
  return `${baseTitle} (${trimmedClues})`;
}

function getKeyTopicChoicesForQuestion(qDef, opt, specJson) {
  if (qDef.ktMode === 'none' || !specJson || !Array.isArray(specJson.sections)) {
    return [];
  }
  const sections = specJson.sections;
  if (qDef.ktMode === 'historic_env') {
    const he = sections.find((s) => s.id === 'historic-environment') || sections[sections.length - 1];
    return he
      ? [
          {
            id: he.id,
            title: he.title,
            plainLabel: formatPlainTopicOption(he, opt),
            points: collectSectionPoints(he),
          },
        ]
      : [];
  }
  if (qDef.ktMode === 'thematic_only') {
    const thematic = sections
      .filter((s) => s.id !== 'historic-environment')
      .map((s) => ({
        id: s.id,
        title: s.title,
        plainLabel: formatPlainTopicOption(s, opt),
        points: collectSectionPoints(s),
      }));
    thematic.push({
      id: 'cross_period',
      title: 'Cross-period / Multiple Eras',
      plainLabel: 'Cross-period / Multiple Eras (spans 2+ time periods)',
      points: [],
    });
    return thematic;
  }
  return sections.map((s) => ({
    id: s.id,
    title: s.title,
    plainLabel: formatPlainTopicOption(s, opt),
    points: collectSectionPoints(s),
  }));
}

const CLUE_STOPWORDS = new Set([
  'the', 'and', 'for', 'that', 'this', 'with', 'from', 'into', 'were', 'was', 'are', 'had', 'have',
  'has', 'been', 'being', 'about', 'between', 'during', 'after', 'before', 'under', 'over', 'add',
  'info', 'information', 'remember', 'should', 'more', 'some', 'detail', 'details', 'forgot',
  'could', 'didnt', 'didn', 'not', 'sure', 'what', 'wrong', 'wrote', 'write', 'anything', 'need',
  'check', 'answer', 'question', 'essay', 'paragraph', 'source', 'sources', 'interpretation',
  'focus', 'tried', 'plan', 'much', 'less', 'also', 'well', 'very', 'just', 'like', 'know',
  'used', 'using', 'made', 'make', 'only', 'both', 'than', 'other', 'such', 'couldnt', 'would',
]);

function levenshteinBounded(a, b, maxDist = 2) {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > maxDist) return maxDist + 1;
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      const val = Math.min(cur[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
      cur.push(val);
      if (val < rowMin) rowMin = val;
    }
    if (rowMin > maxDist) return maxDist + 1;
    for (let j = 0; j <= b.length; j++) prev[j] = cur[j];
  }
  return prev[b.length];
}

function tokenMatchesText(tok, targetText, targetTokens) {
  if (!tok || !targetText) return 0;
  if (targetTokens.includes(tok)) return 1;
  if (tok.length >= 4 && targetTokens.some((tt) => tt.startsWith(tok) || (tt.length >= 4 && tok.startsWith(tt)))) {
    return 0.75;
  }
  if (tok.length >= 6 && targetTokens.some((tt) => tt.length >= 6 && levenshteinBounded(tok, tt, 2) <= 2)) {
    return 0.65;
  }
  return 0;
}

function extractClueTokens(rawText) {
  const clean = String(rawText || '')
    .toLowerCase()
    .replace(/[‘’'“”"]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
  if (!clean) return { clean: '', tokens: [] };
  const tokens = clean
    .split(/\s+/)
    .filter((t) => (t.length >= 3 || ['un', 'us', 'uk', 'sa', 'ss'].includes(t)) && !CLUE_STOPWORDS.has(t));
  return { clean, tokens: [...new Set(tokens)] };
}

export function matchClueToTopicAndLessons(clueText, noteText, qDef, opt, specJson, unitMockIndex) {
  if (!qDef || qDef.ktMode === 'none' || qDef.ktMode === 'historic_env' || !specJson?.sections) {
    return null;
  }
  const combined = `${clueText || ''} ${noteText || ''}`.trim();
  if (!combined) return null;
  const { clean, tokens } = extractClueTokens(combined);
  if (tokens.length === 0) return null;

  const candidateSections = specJson.sections.filter((s) =>
    qDef.ktMode === 'thematic_only' ? s.id !== 'historic-environment' : true,
  );
  if (candidateSections.length === 0) return null;

  const ktScores = new Map();
  candidateSections.forEach((s) => ktScores.set(s.id, 0));

  for (const s of candidateSections) {
    const hintText = (opt?.code && TOPIC_ANCHOR_HINTS[opt.code]?.[s.id]) || '';
    const secTopicsText = (s.topics || [])
      .map((t) => `${t.title || ''} ${(t.points || []).join(' ')}`)
      .join(' ');
    const hintNorm = extractClueTokens(hintText);
    const titleNorm = extractClueTokens(s.title || '');
    const bodyNorm = extractClueTokens(secTopicsText);

    let sc = 0;
    for (const tok of tokens) {
      const hHit = tokenMatchesText(tok, hintNorm.clean, hintNorm.tokens);
      const tHit = tokenMatchesText(tok, titleNorm.clean, titleNorm.tokens);
      const bHit = tokenMatchesText(tok, bodyNorm.clean, bodyNorm.tokens);
      if (hHit) sc += 3.2 * hHit;
      if (tHit) sc += 2.6 * tHit;
      if (bHit) sc += 2.2 * bHit;
    }

    // Explicit KT number mentions like "kt3" or "key topic 3"
    const ktNumMatch = clean.match(/\b(?:kt|key topic)\s*([1-4])\b/);
    if (ktNumMatch && s.id.endsWith(`-${ktNumMatch[1]}`)) {
      sc += 5;
    }

    ktScores.set(s.id, sc);
  }

  const catalog = Array.isArray(unitMockIndex?.lessonCatalog) ? unitMockIndex.lessonCatalog : [];
  const candidateLessons = catalog.filter((l) =>
    qDef.ktMode === 'thematic_only' ? l.ktId !== 'historic-environment' : true,
  );

  const scoredLessons = candidateLessons.map((l) => {
    const titleNorm = extractClueTokens(l.cleanTitle || '');
    const kwList = Array.isArray(l.keywords) ? l.keywords : [];
    const kwClean = kwList.join(' ').toLowerCase();
    const kwTokens = extractClueTokens(kwClean).tokens;

    let lScore = 0;
    for (const tok of tokens) {
      const tHit = tokenMatchesText(tok, titleNorm.clean, titleNorm.tokens);
      const kHit = tokenMatchesText(tok, kwClean, kwTokens);
      if (tHit) lScore += 3.5 * tHit;
      if (kHit) lScore += 2.6 * kHit;
    }
    for (const phrase of kwList) {
      if (phrase.includes(' ') && phrase.length >= 5 && clean.includes(phrase)) {
        lScore += 4.5;
      }
    }
    return { ...l, score: lScore };
  });

  scoredLessons.forEach((l) => {
    if (l.score > 0 && ktScores.has(l.ktId)) {
      ktScores.set(l.ktId, ktScores.get(l.ktId) + l.score * 0.65);
    }
  });

  const rankedKts = [...ktScores.entries()].sort((a, b) => b[1] - a[1]);
  const [bestKtId, bestKtScore] = rankedKts[0] || ['', 0];
  if (!bestKtId || bestKtScore < 2.0) return null;

  const matchedSec = candidateSections.find((s) => s.id === bestKtId);
  const plainLabel = formatPlainTopicOption(matchedSec, opt);
  const shortLabel = plainLabel.split('(')[0].trim();

  const matchedLessons = scoredLessons
    .filter((l) => l.ktId === bestKtId && l.score >= 2.0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2);

  return {
    matchedKtId: bestKtId,
    matchedKtTitle: matchedSec?.title || bestKtId,
    matchedKtShort: shortLabel,
    matchedLessons,
    confidenceScore: Math.round(bestKtScore * 10) / 10,
  };
}

function collectSectionPoints(section) {
  const pts = [];
  (section?.topics || []).forEach((t) => {
    if (Array.isArray(t.points)) {
      t.points.forEach((p) => pts.push(String(p)));
    }
  });
  return pts;
}

function buildHubOrigin() {
  if (typeof window !== 'undefined' && window.location?.origin && !window.location.origin.startsWith('file:')) {
    return window.location.origin;
  }
  return SITE_ORIGIN_FALLBACK;
}

function buildClassShareUrl(st) {
  const origin = buildHubOrigin();
  const satCsv = ['p1', 'p2b', 'p2p', 'p3'].filter((s) => st.satPapers[s]).join(',') || 'p1';
  const params = new URLSearchParams({
    view: 'mock-review',
    p1: st.selectedOptions.p1,
    p2b: st.selectedOptions.p2b,
    p2p: st.selectedOptions.p2p,
    p3: st.selectedOptions.p3,
    papers: satCsv,
  });
  ['p1', 'p2b', 'p2p', 'p3'].forEach((s) => {
    if (st.selectedMockPapers?.[s]) {
      params.set(`mp_${s}`, st.selectedMockPapers[s]);
    }
  });
  return `${origin}/?${params.toString()}`;
}

function getScaledBoundaries(totalMax) {
  if (!totalMax || totalMax <= 0) return [];
  return EDEXCEL_168_BOUNDARIES.map((b) => ({
    grade: b.grade,
    min: Math.round((b.min / 168) * totalMax),
  }));
}

function computeGradeInfo(score, totalMax) {
  if (!totalMax || totalMax <= 0) {
    return { indicativeGrade: '—', nextGrade: null, marksToNextGrade: 0, lowerGrade: null, marksAboveLowerGrade: 0 };
  }
  const scaled = getScaledBoundaries(totalMax);
  let achieved = 'U';
  let nextGrade = scaled[scaled.length - 1]?.grade || 1;
  let nextMin = scaled[scaled.length - 1]?.min || 1;
  let currentMin = 0;
  let lowerGrade = null;

  for (let i = 0; i < scaled.length; i++) {
    if (score >= scaled[i].min) {
      achieved = String(scaled[i].grade);
      currentMin = scaled[i].min;
      lowerGrade = i + 1 < scaled.length ? String(scaled[i + 1].grade) : 'U';
      if (i > 0) {
        nextGrade = scaled[i - 1].grade;
        nextMin = scaled[i - 1].min;
      } else {
        nextGrade = null;
        nextMin = 0;
      }
      break;
    }
  }

  const marksToNextGrade = nextGrade ? Math.max(0, nextMin - score) : 0;
  const marksAboveLowerGrade = lowerGrade ? Math.max(1, score - currentMin + 1) : 0;
  return { indicativeGrade: achieved, nextGrade, marksToNextGrade, lowerGrade, marksAboveLowerGrade };
}

function getRowMaxTotal(qDef) {
  return qDef.maxMarks + (qDef.spagMax || 0);
}

function getRowEnteredTotal(qDef, resp) {
  const raw = typeof resp?.score === 'number' && !Number.isNaN(resp.score) ? resp.score : 0;
  const spag =
    qDef.spagMax && typeof resp?.spagScore === 'number' && !Number.isNaN(resp.spagScore)
      ? resp.spagScore
      : 0;
  return { raw, spag, total: raw + spag };
}

function findQuestionInUnitIndex(unitMockIndex, slotGroup, questionId) {
  if (!unitMockIndex || !slotGroup || !questionId) return null;
  const list = unitMockIndex.questionsBySlot?.[slotGroup];
  if (!Array.isArray(list)) return null;
  return list.find((q) => q.id === questionId) || null;
}

function buildRevisionUpgradeRecommendations(habits = [], habitOther = '', primaryUnitId = 'cme_new', origin = SITE_ORIGIN_FALLBACK) {
  const list = Array.isArray(habits) ? habits : [];
  const otherText = String(habitOther || '').trim();
  const hasNone = list.includes('No revision done');
  const hasCram = list.includes('Last-minute cramming');
  const hasVideoNotes = list.includes('Watched videos + made notes');
  const hasFlashcards = list.includes('Made & tested flashcards (from guide/notes)') || list.includes('Flashcards / self-quizzed');
  const hasBlurt = list.includes('Brain dumps / Blurt');
  const hasQuizzes = list.includes('Hub quizzes & self-testing');
  const hasTimed = list.includes('Practised timed exam questions');
  const hasPassive = list.some((h) =>
    [
      'Re-read notes or revision guide',
      'Re-read notes or textbook',
      'Highlighted notes',
      'Watched videos (just watching)',
      'Watched videos passively',
    ].includes(h),
  );

  const otherSoundsLikeCram = Boolean(
    otherText &&
      /\b(cram|cramm\w*|last[\s-]?minute|didn['’]?t\s+(?:get|do|revise)|forgot\s+to\s+revise|no\s+revision|not\s+much\s+revision|barely\s+revised)\b/i.test(
        otherText,
      ),
  );

  const strengths = [];
  if (hasVideoNotes) strengths.push('making notes from videos');
  if (hasFlashcards) strengths.push('making & testing flashcards');
  if (hasBlurt) strengths.push('Brain dumps / Blurt');
  if (hasQuizzes) strengths.push('Hub quizzes');
  if (hasTimed) strengths.push('timed exam questions');

  let headline = '';
  if (hasNone) {
    headline = 'Start small and active: 15 minutes of closed-book recall beats hours of reading.';
  } else if (hasCram || otherSoundsLikeCram) {
    headline = 'Replace last-minute cramming with short spaced retrieval sessions across the week.';
  } else if (strengths.length > 0) {
    headline = `Good active foundation (${strengths.join(', ')}). Add these next-step methods to lock in top marks:`;
  } else if (hasPassive) {
    headline = 'Re-reading and highlighting create an “illusion of knowing” — switch half that time to active recall:';
  } else {
    headline = 'Combine these evidence-based revision methods before your next mock or final paper:';
  }

  const tips = [];
  const quizUrl = primaryUnitId ? `${origin}/?view=quiz&unit=${encodeURIComponent(primaryUnitId)}` : '';
  const examUrl = primaryUnitId ? `${origin}/?view=mock-exams&unit=${encodeURIComponent(primaryUnitId)}&tab=questions` : '';

  if (!hasBlurt) {
    tips.push({
      title: 'Closed-Book Blurt + Green-Pen Check (Retrieval Practice)',
      why: 'Forcing your brain to pull facts from memory — then checking what you missed — builds far stronger recall than re-reading.',
      how: 'Pick one Key Topic, write everything you know on blank paper for 5 minutes with notes shut, then open your Hub lesson/spec to fill gaps in a different colour.',
    });
  }

  if (!hasQuizzes || !hasFlashcards) {
    tips.push({
      title: 'Spaced 1–3–7 Self-Testing (Spacing Effect)',
      why: 'Short, spaced retrieval bursts (Day 1, Day 3, Day 7) beat one long block by stopping forgetting before it sets in.',
      how: hasFlashcards
        ? 'Shuffle your flashcards so topics mix up, say the answer aloud before flipping, and revisit missed cards 3 days later via Hub quizzes.'
        : 'Turn key dates, turning points, and causes into quick self-test questions (or Hub topic quizzes) and retest the ones you miss 3 days later.',
      ...(quizUrl ? { linkLabel: 'Open Hub Topic Quiz', linkUrl: quizUrl, action: 'interactive', unitId: primaryUnitId } : {}),
    });
  }

  if (!hasTimed && tips.length < 2) {
    tips.push({
      title: 'Interleaved 60-Second Exam Plans + WAGOLL Checks',
      why: 'Practising mixed question types under time pressure trains you to spot what the second half of the question actually asks.',
      how: 'Before writing full essays, bullet-plan 3 factors + your mini-judgement in 60 seconds against a Hub question, then compare with the Grade 9 model.',
      ...(examUrl ? { linkLabel: 'Practise Exam Plans & WAGOLLs', linkUrl: examUrl, action: 'mock-questions', unitId: primaryUnitId } : {}),
    });
  }

  if (tips.length < 2) {
    tips.push({
      title: 'Generative Teach-Back & Causal Chains (Elaboration)',
      why: 'Explaining why one event triggered the next without notes deepens causal understanding for 12-mark and 16-mark essays.',
      how: 'Explain a 5-step story aloud to someone else (or voice-note it) using "because", "consequently", and "therefore" — never just listing dates.',
    });
  }

  if (tips.length < 2 && !hasTimed) {
    tips.push({
      title: 'Timed Exam Transfer (Bridge Facts to Marks)',
      why: 'Knowing facts is step one; timed practice stops you running out of minutes on 16-mark essays.',
      how: 'Set a strict timer (18 mins for 12m, 28–34 mins for 16m) and practise finishing every paragraph with a mini-judgement.',
      ...(examUrl ? { linkLabel: 'Open Timed Question Trainer', linkUrl: examUrl, action: 'mock-questions', unitId: primaryUnitId } : {}),
    });
  }

  return {
    headline,
    tips: tips.slice(0, 2),
  };
}

function getRevisionHabitNudge(habits) {
  if (!Array.isArray(habits) || habits.length === 0) return '';
  if (habits.includes('No revision done')) {
    return 'You ticked “No revision done” — even 15 minutes a day of closed-book Blurt and Hub quizzes will lift your score quickly.';
  }
  if (habits.includes('Last-minute cramming') || habits.includes('Limited / last-minute cram')) {
    return 'Cramming fades fast under exam pressure — switch to short, spaced Hub Quizzes + 60-Second Essay Plans across the week.';
  }
  const passiveOnly =
    habits.some((h) =>
      [
        'Re-read notes or revision guide',
        'Re-read notes or textbook',
        'Highlighted notes',
        'Watched videos (just watching)',
        'Watched videos passively',
      ].includes(h),
    ) &&
    !habits.some((h) =>
      [
        'Watched videos + made notes',
        'Made & tested flashcards (from guide/notes)',
        'Flashcards / self-quizzed',
        'Brain dumps / Blurt',
        'Hub quizzes & self-testing',
        'Practised timed exam questions',
      ].includes(h),
    );
  if (passiveOnly) {
    return 'Re-reading and highlighting create an “illusion of knowing” — swap half of that time for closed-book Blurt, flashcards, and timed questions.';
  }
  return '';
}

function buildTopicTargetLinks(t, origin) {
  const qObj = t.questionObj;
  if (t.hasFullUnit && qObj && qObj.linkScope && qObj.linkScope !== 'none' && Array.isArray(qObj.lessonTargets) && qObj.lessonTargets.length > 0) {
    const links = [];
    const primary = qObj.lessonTargets[0];

    if (qObj.linkScope === 'block' && typeof qObj.blockIndex === 'number' && qObj.stageNum) {
      const aftermathNote = t.isConsequence ? ' (+ aftermath below)' : '';
      links.push({
        label: `Read ${primary.lessonCode} · Block ${qObj.stageNum}: ${qObj.blockTitle}${aftermathNote}`,
        url: `${origin}/?view=lessons&unit=${encodeURIComponent(t.unitId)}&lesson=${encodeURIComponent(primary.lessonId)}&stage=${qObj.stageNum}`,
        action: 'lesson-block',
        unitId: t.unitId,
        lessonIndex: primary.lessonIndex,
        blockIndex: qObj.blockIndex,
      });
    } else if (qObj.linkScope === 'lesson') {
      links.push({
        label: `Revise ${primary.lessonCode}: ${primary.cleanTitle}`,
        url: `${origin}/?view=lessons&unit=${encodeURIComponent(t.unitId)}&lesson=${encodeURIComponent(primary.lessonId)}`,
        action: 'lesson',
        unitId: t.unitId,
        lessonIndex: primary.lessonIndex,
      });
    } else if (qObj.linkScope === 'multi_lesson') {
      qObj.lessonTargets.slice(0, 3).forEach((lt) => {
        links.push({
          label: `Revise ${lt.lessonCode}: ${lt.cleanTitle}`,
          url: `${origin}/?view=lessons&unit=${encodeURIComponent(t.unitId)}&lesson=${encodeURIComponent(lt.lessonId)}`,
          action: 'lesson',
          unitId: t.unitId,
          lessonIndex: lt.lessonIndex,
        });
      });
    }

    if (qObj.eqNum && primary) {
      links.push({
        label: 'Grade 9 Model Answer',
        url: `${origin}/?view=exam-trainer&unit=${encodeURIComponent(t.unitId)}&lesson=${encodeURIComponent(primary.lessonId)}&eq=${qObj.eqNum}`,
        action: 'wagoll',
        unitId: t.unitId,
        lessonIndex: primary.lessonIndex,
        questionNum: qObj.eqNum,
      });
    }

    links.push({
      label: 'Topic Quiz & Flashcards',
      url: `${origin}/?view=quiz&unit=${encodeURIComponent(t.unitId)}`,
      action: 'interactive',
      unitId: t.unitId,
    });
    return links;
  }

  const clueLessons = Array.isArray(t.matchedLessons) && t.matchedLessons.length > 0 ? t.matchedLessons : [];
  const ktLessons = Array.isArray(t.ktFallbackLessons) && t.ktFallbackLessons.length > 0 ? t.ktFallbackLessons : [];
  const targetedLessons = clueLessons.length > 0 ? clueLessons : ktLessons.slice(0, 2);

  if (t.hasFullUnit && targetedLessons.length > 0) {
    const links = targetedLessons.map((lt) => ({
      label: `Revise ${lt.lessonCode}: ${lt.cleanTitle}`,
      url: `${origin}/?view=lessons&unit=${encodeURIComponent(t.unitId)}&lesson=${encodeURIComponent(lt.lessonId)}`,
      action: 'lesson',
      unitId: t.unitId,
      lessonIndex: lt.lessonIndex,
    }));
    links.push({
      label: 'Topic Quiz & Flashcards',
      url: `${origin}/?view=quiz&unit=${encodeURIComponent(t.unitId)}`,
      action: 'interactive',
      unitId: t.unitId,
    });
    links.push({
      label: 'Spec & Mind Map',
      url: `${origin}/?view=mock-exams&unit=${encodeURIComponent(t.unitId)}&tab=spec`,
      action: 'spec',
      unitId: t.unitId,
    });
    return links;
  }

  return t.hasFullUnit
    ? [
        {
          label: 'Revise Lessons & Audio',
          url: `${origin}/?view=lessons&unit=${encodeURIComponent(t.unitId)}`,
          action: 'lessons',
          unitId: t.unitId,
        },
        {
          label: 'Topic Quiz & Flashcards',
          url: `${origin}/?view=quiz&unit=${encodeURIComponent(t.unitId)}`,
          action: 'interactive',
          unitId: t.unitId,
        },
        {
          label: 'Spec & Mind Map',
          url: `${origin}/?view=mock-exams&unit=${encodeURIComponent(t.unitId)}&tab=spec`,
          action: 'spec',
          unitId: t.unitId,
        },
      ]
    : [
        {
          label: `Open ${t.optionCode} Official Spec Sheet`,
          url: `${origin}/?view=mock-review&spec=${encodeURIComponent(t.specId)}`,
          action: 'open-spec',
          specId: t.specId,
        },
      ];
}

function buildCoachingBandMeta(curGradeNum, targetNum, enteredQuestionsCount) {
  if (enteredQuestionsCount > 0 && curGradeNum <= 3) {
    return {
      id: 'rescue',
      label: 'Grade 1–3 Rescue Ladder (Fastest +15 Marks First)',
      badge: 'Rescue Ladder',
      summary:
        'Start with the fastest accessible marks first: 4-mark source/consequence questions, clear 3rd factors, and zero blank questions.',
    };
  }
  if (enteredQuestionsCount > 0 && (curGradeNum >= 7 || (targetNum >= 7 && curGradeNum >= 6))) {
    return {
      id: 'grade79',
      label: 'Grade 7–9 Surgical Polish',
      badge: 'Grade 7–9 Polish',
      summary:
        'Your core foundation is strong — sharpen Level 4 criteria judgements, contextualised provenance, and historian emphasis to lock in Grades 8–9.',
    };
  }
  return {
    id: 'cap_breaker',
    label: 'Grade 4–6 Cap-Breaker Playbook',
    badge: 'Cap-Breaker',
    summary:
      'Focus on breaking Edexcel ceilings: always add a 3rd own-knowledge factor (past 8/12), link provenance to the enquiry, and finish every paragraph back to the question.',
  };
}

function buildGreenPenPrompt(candidates = [], coachingBandId = 'cap_breaker', origin = SITE_ORIGIN_FALLBACK) {
  const lostList = candidates.filter((c) => c.entered && c.lostMarks > 0);
  if (lostList.length === 0) return null;

  const rescueOrder = [
    'inference_4',
    'interp_diff_4',
    'interp_why_4',
    'features_2',
    'consequence_4',
    'comparison_4',
    'followup_4',
    'explain_why_12',
    'utility_8',
    'narrative_8',
    'importance_8',
    'essay_16',
    'interp_verdict_16',
  ];

  const sorted = [...lostList].sort((a, b) => {
    if (coachingBandId === 'rescue') {
      const ia = rescueOrder.indexOf(a.skillKey);
      const ib = rescueOrder.indexOf(b.skillKey);
      if (ia !== ib) return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    }
    return b.lostMarks - a.lostMarks || b.maxMarks - a.maxMarks;
  });

  const c = sorted[0];
  let title = `Upgrade ${c.paperShort} • ${c.qLabel}`;
  let instruction = '';
  let checklist = [];
  let placeholder = 'Write your 15-minute Green-Pen fix here (aim for 4–6 focused sentences)…';

  switch (c.skillKey) {
    case 'inference_4':
      instruction = `Rewrite TWO crisp inference pairs for ${c.paperShort} ${c.qLabel} without copying the source or adding own knowledge.`;
      checklist = [
        'Line 1: "What I can infer: …" (read between the lines)',
        'Line 2: "Details in the source: ‘…’" (exact short quote/detail)',
        'Make Inference 2 clearly different from Inference 1',
      ];
      placeholder = 'Inference 1: I can infer that...\nDetails in the source: "..."\n\nInference 2: I can infer that...\nDetails in the source: "..."';
      break;
    case 'interp_diff_4':
      instruction = `Write a 4-sentence answer for ${c.paperShort} ${c.qLabel} contrasting Interpretation 1 and Interpretation 2 (NO reasons why yet).`;
      checklist = [
        'State Interpretation 1’s main message + 1 short quote',
        'Use "However / In contrast" to state Interpretation 2’s opposite view + 1 short quote',
      ];
      break;
    case 'interp_why_4':
      instruction = `Write 3–4 sentences for ${c.paperShort} ${c.qLabel} proving Interpretations 1 & 2 gave weight to different sources.`;
      checklist = [
        'Pair Interpretation 1 + quote with Source B or Source C',
        'Pair Interpretation 2 + quote with the other source to show different emphasis',
      ];
      break;
    case 'features_2':
      instruction = `Write 4 crisp sentences for ${c.paperShort} ${c.qLabel}: 2 features, each backed by 1 exact site/period fact.`;
      checklist = ['Feature 1 + specific detail (2 sentences)', 'Feature 2 + specific detail (2 sentences)'];
      break;
    case 'consequence_4':
      instruction = `Write ONE 3–4 sentence consequence paragraph for ${c.paperShort} ${c.qLabel} focusing strictly on what changed AFTER the event.`;
      checklist = [
        'Name one clear consequence in sentence 1',
        'Add 1–2 exact aftermath facts/dates',
        'Explain why the event caused that outcome',
      ];
      break;
    case 'utility_8':
      instruction = `Upgrade ONE source paragraph from ${c.paperShort} ${c.qLabel}: combine Content inference + Contextualised Provenance + Own Knowledge.`;
      checklist = [
        'Quote 1 useful detail and state what it reveals',
        'Explain how who/when/why makes it useful (avoid "biased = useless")',
        'Test the claim against 1–2 exact period facts',
      ];
      break;
    case 'narrative_8':
      instruction = `Write ONE missing chronological stage + causal link for ${c.paperShort} ${c.qLabel} (moving from story to "Consequently / This triggered…").`;
      checklist = [
        'State what triggered this stage in exact date order',
        'Include 2 specific names/dates/terms from own knowledge',
        'End with how this directly forced the next event',
      ];
      break;
    case 'importance_8':
      instruction = `Write ONE 4–5 sentence paragraph for ${c.paperShort} ${c.qLabel} proving WHY X mattered specifically for the second half of the question ("for Y").`;
      checklist = [
        'Do not just retell X — explain the direct effect on Y',
        'Include 2 precise historical specifics',
        'End with: "Therefore, X was crucial for [Y] because…"',
      ];
      break;
    case 'explain_why_12':
      instruction = `Write ONE missing 3rd own-knowledge factor paragraph (4–5 sentences) for ${c.paperShort} ${c.qLabel}, ending with a mini-judgement.`;
      checklist = [
        'Introduce a 3rd factor NOT on the 2 stimulus bullet points',
        'Support with 2 precise names, dates, or events',
        'Link the final sentence explicitly to the exact question stem',
      ];
      break;
    case 'interp_verdict_16':
    case 'essay_16':
      if (coachingBandId === 'rescue') {
        instruction = `Build a starter 4–5 sentence paragraph for ${c.paperShort} ${c.qLabel}: state your side, quote/name the main point, and prove it with 2 real facts.`;
        checklist = [
          'Open by directly answering "How far do you agree?"',
          'Add 2 specific facts/dates from memory',
          'Finish with: "This supports/challenges the view because…"',
        ];
      } else if (coachingBandId === 'grade79') {
        instruction = `Upgrade ONE paragraph + your verdict for ${c.paperShort} ${c.qLabel} using explicit evaluative criteria (why one factor/historian is more convincing than the other).`;
        checklist = [
          c.skillKey === 'interp_verdict_16'
            ? 'Interrogate the historian’s emphasis/framing across BOTH interpretations'
            : 'Weigh relative importance using clear criteria (e.g. catalyst vs precondition)',
          'Test claims with 2 precise contextual facts',
          'Finish with a decisive, criteria-led judgement',
        ];
      } else {
        instruction = `Write ONE balanced counter-paragraph + a 3-sentence verdict for ${c.paperShort} ${c.qLabel}.`;
        checklist = [
          c.skillKey === 'interp_verdict_16'
            ? 'Quote Interpretation 1 as the counter-view and test with own knowledge'
            : 'Weigh an alternative factor against the one named in the question',
          'Finish with a clear "How far do you agree?" verdict',
        ];
      }
      break;
    default:
      instruction = `Write ONE improved 4-sentence paragraph for ${c.paperShort} ${c.qLabel} fixing your main dropped-mark gap.`;
      checklist = ['Include 2 specific historical facts', 'Finish with a direct link back to the question'];
  }

  const practiceUrl = c.wagollUrl || (c.hasFullUnit
    ? `${origin}/?view=mock-exams&unit=${encodeURIComponent(c.unitId)}&tab=questions${c.slotId ? `&slot=${encodeURIComponent(c.slotId)}` : ''}`
    : `${origin}/?view=mock-review&spec=${encodeURIComponent(c.specId)}`);

  return {
    targetQId: c.id,
    qLabel: c.qLabel,
    paperShort: c.paperShort,
    scoreLabel: c.scoreLabel,
    lostMarks: c.lostMarks,
    title,
    instruction,
    checklist,
    placeholder,
    practiceLabel: c.wagollLabel || (c.hasFullUnit ? `Open ${c.qLabel} Model / Trainer` : `View ${c.optionCode} Spec`),
    practiceUrl,
    wagollAction: c.wagollAction || (c.hasFullUnit ? 'slot' : 'open-spec'),
    unitId: c.unitId,
    slotId: c.slotId,
    specId: c.specId,
    lessonIndex: c.lessonIndex ?? null,
    questionNum: c.questionNum ?? null,
  };
}

function buildRevisionSessions(topWeakTopics, topSkillFixes, grade79Guidance, spagGuidance, coachingBand, habits, primaryUnitId, origin) {
  const sessions = [];
  const t1 = topWeakTopics[0] || null;
  const t2 = topWeakTopics[1] || null;
  const s1 = topSkillFixes[0] || grade79Guidance[0] || null;
  const s2 = topSkillFixes[1] || grade79Guidance[1] || null;

  // Session 1: #1 Knowledge Gap (Read/Audio -> Closed-Book Blurt -> Quiz)
  if (t1) {
    sessions.push({
      index: 0,
      badge: 'Session 1 • 20 mins',
      title: `Close #1 Topic Gap: ${t1.keyTopicTitle}`,
      steps: '5m Read/Audio Hub lesson → 5m Closed-Book Blurt (notes shut) → 10m Hub Topic Quiz',
      links: (t1.links || []).slice(0, 2),
    });
  } else {
    const unit = primaryUnitId || 'cme_new';
    sessions.push({
      index: 0,
      badge: 'Session 1 • 20 mins',
      title: 'Active Recall Warm-Up (Blurt + Hub Quiz)',
      steps: '5m Closed-Book Blurt on a weak Key Topic → 5m Green-Pen spec check → 10m Hub Quiz',
      links: [
        {
          label: 'Open Hub Topic Quiz',
          url: `${origin}/?view=quiz&unit=${encodeURIComponent(unit)}`,
          action: 'interactive',
          unitId: unit,
        },
      ],
    });
  }

  // Session 2: #1 Exam Craft Fix (WAGOLL -> 60s Plan -> Timed Paragraph)
  if (s1) {
    const skillTitle = s1.qLabel ? `Fix #1 Question Skill: ${s1.paperShort} ${s1.qLabel}` : 'Fix #1 Question Skill';
    const url = s1.practiceUrl || s1.wagollUrl || '';
    const action = s1.wagollAction || (s1.hasFullUnit ? 'slot' : 'open-spec');
    sessions.push({
      index: 1,
      badge: 'Session 2 • 20 mins',
      title: skillTitle,
      steps:
        coachingBand.id === 'rescue'
          ? '5m Read Grade 9 WAGOLL starter → 5m copy structure plan → 10m write 1 clean timed paragraph'
          : '5m Compare with Grade 9 WAGOLL → 3m 60-Second Plan → 12m write 1 timed paragraph applying fix rule',
      links: url
        ? [
            {
              label: s1.practiceLabel || s1.wagollLabel || 'Open WAGOLL & Question Drill',
              url,
              action,
              unitId: s1.unitId,
              slotId: s1.slotId,
              specId: s1.specId,
              lessonIndex: s1.lessonIndex,
              questionNum: s1.questionNum,
            },
          ]
        : [],
    });
  } else {
    const unit = primaryUnitId || 'cme_new';
    sessions.push({
      index: 1,
      badge: 'Session 2 • 20 mins',
      title: '60-Second Exam Plan + Grade 9 WAGOLL Check',
      steps: '5m Bullet-plan 3 factors in 60 seconds → 5m compare vs Grade 9 WAGOLL → 10m timed paragraph',
      links: [
        {
          label: 'Open Exam Question Trainer',
          url: `${origin}/?view=mock-exams&unit=${encodeURIComponent(unit)}&tab=questions`,
          action: 'mock-questions',
          unitId: unit,
        },
      ],
    });
  }

  // Session 3: Spaced Day-3 Re-Test + #2 Topic or SPaG / #2 Skill
  if (t2) {
    sessions.push({
      index: 2,
      badge: 'Session 3 (3 Days Later) • 20 mins',
      title: `Spaced Re-Test + #2 Gap: ${t2.keyTopicTitle}`,
      steps: `5m Re-test Session 1 flashcards/quiz from memory → 10m Revise #2 topic gap → 5m Mini-test`,
      links: (t2.links || []).slice(0, 2),
    });
  } else if (spagGuidance) {
    sessions.push({
      index: 2,
      badge: 'Session 3 (3 Days Later) • 20 mins',
      title: `Spaced Re-Test + Boost SPaG (${spagGuidance.spagScore}/${spagGuidance.spagMax} → 4/4)`,
      steps: '5m Re-test Session 1 topic → 10m Build 8-term specialist vocabulary bank → 5m Edit essay punctuation',
      links: primaryUnitId
        ? [
            {
              label: 'Flashcards & Key Terms',
              url: `${origin}/?view=quiz&unit=${encodeURIComponent(primaryUnitId)}`,
              action: 'interactive',
              unitId: primaryUnitId,
            },
          ]
        : [],
    });
  } else if (s2) {
    const url = s2.practiceUrl || s2.wagollUrl || '';
    sessions.push({
      index: 2,
      badge: 'Session 3 (3 Days Later) • 20 mins',
      title: `Spaced Re-Test + ${s2.qLabel || 'Exam Timing Drill'}`,
      steps: '5m Re-test Session 1 topic → 15m Timed question sprint sticking strictly to minute limits',
      links: url
        ? [
            {
              label: s2.practiceLabel || s2.wagollLabel || 'Practise Question',
              url,
              action: s2.wagollAction || (s2.hasFullUnit ? 'slot' : 'open-spec'),
              unitId: s2.unitId,
              slotId: s2.slotId,
              specId: s2.specId,
            },
          ]
        : [],
    });
  } else {
    const unit = primaryUnitId || 'cme_new';
    sessions.push({
      index: 2,
      badge: 'Session 3 (3 Days Later) • 20 mins',
      title: 'Spaced Day-3 Retrieval Check',
      steps: '10m Mixed Hub Quiz across weaker topics → 10m Check missed answers against Spec Checklist',
      links: [
        {
          label: 'Open Spec & Mind Map',
          url: `${origin}/?view=mock-exams&unit=${encodeURIComponent(unit)}&tab=spec`,
          action: 'spec',
          unitId: unit,
        },
      ],
    });
  }

  return sessions;
}

function computeReadinessWarnings(st, satSlots, loadedSpecs, loadedMockIndices) {
  const warnings = [];
  if (!String(st.pupilName || '').trim()) {
    warnings.push({
      id: 'missing_name',
      text: 'Add your First Name + Initial at the top so your teacher knows whose review this is.',
      focusId: 'mrs-pupil-name',
    });
  }

  let blankNoScoreCount = 0;
  let firstBlankQ = null;
  let missingKtCount = 0;
  let firstMissingKtQ = null;

  for (const slot of satSlots) {
    const opt = OPTION_BY_CODE.get(st.selectedOptions[slot]);
    if (!opt) continue;
    const pMeta = PAPER_META[slot];
    const specJson = loadedSpecs.get(opt.specFile) || null;
    const unitMockIndex = opt.unitId ? loadedMockIndices.get(opt.unitId) || null : null;

    for (const qDef of PAPER_QUESTIONS[slot] || []) {
      const resp = st.responses[qDef.id] || {};
      const hasScore = typeof resp.score === 'number' && !Number.isNaN(resp.score);
      const hasActivity = (resp.reasons?.length || 0) > 0 || Boolean(String(resp.note || '').trim());
      if (!hasScore) {
        if (hasActivity) {
          warnings.push({
            id: `blank_with_reason_${qDef.id}`,
            text: `${pMeta.label} ${qDef.label}: you ticked a reason or wrote a note, but left the mark empty — enter 0 or tap "0 / Blank".`,
            paperSlot: slot,
            qId: qDef.id,
          });
        } else {
          blankNoScoreCount += 1;
          if (!firstBlankQ) firstBlankQ = { slot, qId: qDef.id };
        }
        continue;
      }

      const rowMax = getRowMaxTotal(qDef);
      const { total } = getRowEnteredTotal(qDef, resp);
      const lostMarks = Math.max(0, rowMax - total);
      const selectedMockQ = findQuestionInUnitIndex(unitMockIndex, qDef.slotGroup, resp.questionId);
      const resolvedKt = resp.ktId || selectedMockQ?.ktId || '';
      if (lostMarks > 0 && qDef.ktMode !== 'none' && qDef.ktMode !== 'historic_env' && !resolvedKt) {
        missingKtCount += 1;
        if (!firstMissingKtQ) firstMissingKtQ = { slot, qId: qDef.id };
      }
    }
  }

  if (blankNoScoreCount > 0 && firstBlankQ) {
    warnings.push({
      id: 'blank_scores',
      text: `${blankNoScoreCount} question${blankNoScoreCount === 1 ? '' : 's'} still ${blankNoScoreCount === 1 ? 'has' : 'have'} no mark entered (if you skipped it, tap "0 / Blank").`,
      paperSlot: firstBlankQ.slot,
      qId: firstBlankQ.qId,
    });
  }

  if (missingKtCount > 0 && firstMissingKtQ) {
    warnings.push({
      id: 'missing_kt',
      text: `${missingKtCount} dropped-mark question${missingKtCount === 1 ? '' : 's'} ${missingKtCount === 1 ? 'needs' : 'need'} a Key Topic (or type a 1-word topic clue like "Diem" or "Oslo") so your Hub links match the exact lesson.`,
      paperSlot: firstMissingKtQ.slot,
      qId: firstMissingKtQ.qId,
    });
  }

  if ((st.revisionHabits?.length || 0) === 0 && !String(st.revisionHabitOther || '').trim()) {
    warnings.push({
      id: 'missing_habits',
      text: 'Tap at least one "How did you mostly revise?" pill at the top so your plan tailors your study tips.',
      focusId: 'mrs-habits-anchor',
    });
  }

  return warnings;
}

function normalizeCatalogLessonCode(lesson) {
  let code = String(lesson?.lessonCode || '').trim();
  // Strip leading "L19: " when followed by "KT..." (e.g. "L19: KT 5.3a" -> "KT 5.3a")
  code = code.replace(/^L\d+:\s*(?=KT)/i, '').trim();
  // Strip trailing " Case Study" suffix from codes like "KT 1.3 Case Study"
  code = code.replace(/\s+Case Study$/i, '').trim();
  // Convert bare "L1".."L16" into "KT X.Y" when lessonId is lesson_X_Y
  if (/^L\d+$/i.test(code)) {
    const m = String(lesson?.lessonId || '').match(/^lesson_(\d+)_(\d+)$/);
    if (m) {
      code = `KT ${m[1]}.${m[2]}`;
    }
  }
  // Normalize "KT1.1" -> "KT 1.1"
  code = code.replace(/^KT(\d)/i, 'KT $1');
  return code || String(lesson?.lessonId || '');
}

function formatKtCardHeading(section, index) {
  const title = String(section?.title || '').trim();
  const ktMatch = title.match(/^Key topic\s*(\d+):\s*(.+)$/i);
  if (ktMatch) {
    let ktTitle = ktMatch[2].trim();
    if (ktTitle.length > 56) {
      ktTitle = ktTitle
        .replace(/^Reactions to, and the end of,\s*/i, 'Reactions & end of ')
        .replace(/\s*,\s*and the\s+/gi, ' & ');
    }
    return { ktBadge: `KT${ktMatch[1]}`, ktTitle };
  }

  if (section?.id === 'historic-environment' || /^Historic Environment:/i.test(title)) {
    const stripped = title.replace(/^Historic Environment:\s*/i, '').trim();
    const primary = (stripped.split(':')[0].trim() || stripped)
      .replace(/^The British sector of the\s+/i, '')
      .replace(/\band the Second World War\b/i, '& WWII');
    return { ktBadge: 'Hist Env', ktTitle: primary };
  }

  if (String(section?.id || '').startsWith('thematic-era-')) {
    const eraNum = String(section.id).replace('thematic-era-', '');
    const datePrefix = (title.split(':')[0] || '').trim() || `Era ${eraNum}`;
    return { ktBadge: `Era ${eraNum}`, ktTitle: datePrefix };
  }

  return { ktBadge: `KT${index + 1}`, ktTitle: title || section?.id || '' };
}

function cleanLaunchpadLessonTitle(rawTitle, isPaper1MultiEra) {
  let t = String(rawTitle || '').trim();
  if (isPaper1MultiEra) {
    t = t
      .replace(/\s*\(c?\.?\d{3,4}[–-](?:c?\.?\d{2,4}|present)\)\s*$/i, '')
      .replace(/,\s*c\d{3,4}[–-](?:c?\d{3,4}|present)\s*$/i, '')
      .replace(/^Case Study(?:\s*\d+)?\s*[—:-]\s*/i, 'CS: ')
      .trim();
  }
  return t;
}

function buildPaperKtLessonGroups(opt, specJson, unitMockIndex, paperKtStats, paperPriorityLessons, origin) {
  const sections = Array.isArray(specJson?.sections) ? specJson.sections : [];
  if (sections.length === 0) return [];

  const catalog = Array.isArray(unitMockIndex?.lessonCatalog) ? unitMockIndex.lessonCatalog : [];
  const hasMultiKtSpec = sections.some((s) => s.id === 'key-topic-2');
  const allCatalogTaggedKt1 = catalog.length > 0 && catalog.every((l) => l.ktId === 'key-topic-1');
  const isPaper1MultiEra = sections.length >= 5;

  return sections.map((section, idx) => {
    const { ktBadge, ktTitle } = formatKtCardHeading(section, idx);
    const st = paperKtStats.get(section.id);

    let status = 'untested';
    let statusLabel = 'NOT IN MOCK';
    let lostMarks = 0;

    if (st && st.testedCount > 0) {
      lostMarks = Math.round(st.lostMarks || 0);
      if (lostMarks === 0) {
        status = 'strong';
        statusLabel = 'STRONG';
      } else if (lostMarks >= 4 || (st.maxMarks > 0 && st.earnedMarks / st.maxMarks < 0.65)) {
        status = 'priority';
        statusLabel = `GAP -${lostMarks}m`;
      } else {
        status = 'developing';
        statusLabel = `POLISH -${lostMarks}m`;
      }
    }

    const matchingLessons = catalog.filter((l) => {
      let resolvedKt = l.ktId;
      if (hasMultiKtSpec && allCatalogTaggedKt1) {
        const m = String(l.lessonId || '').match(/^lesson_(\d+)_\d+$/);
        if (m) resolvedKt = `key-topic-${m[1]}`;
      }
      return resolvedKt === section.id;
    });

    let lessons;
    if (opt?.hasFullUnit && opt?.unitId && matchingLessons.length > 0) {
      lessons = matchingLessons.map((l) => {
        const pInfo = paperPriorityLessons.get(l.lessonId);
        return {
          lessonId: l.lessonId,
          code: normalizeCatalogLessonCode(l),
          title: cleanLaunchpadLessonTitle(l.cleanTitle, isPaper1MultiEra),
          url: `${origin}/?view=lessons&unit=${encodeURIComponent(opt.unitId)}&lesson=${encodeURIComponent(l.lessonId)}`,
          isPriority: Boolean(pInfo),
          lostMarks: pInfo ? Math.round(pInfo.lostMarks || 0) : 0,
        };
      });
    } else {
      lessons = (section.topics || []).slice(0, 4).map((t, tIdx) => ({
        lessonId: `${section.id}_${tIdx + 1}`,
        code: `${ktBadge}.${tIdx + 1}`,
        title: String(t.title || '').replace(/^\d+\.?\s*/, '').trim(),
        url: `${origin}/?view=mock-review&spec=${encodeURIComponent(opt?.specId || '')}`,
        isPriority: status === 'priority',
        lostMarks: 0,
      }));
    }

    return {
      ktId: section.id,
      ktBadge,
      ktTitle,
      status,
      statusLabel,
      lostMarks,
      lessons,
    };
  });
}

export function buildReviewAnalysisPayload(st, loadedSpecs = specCache, loadedMockIndices = mockIndexCache) {
  const origin = buildHubOrigin();
  const satSlots = ['p1', 'p2b', 'p2p', 'p3'].filter((s) => st.satPapers[s]);
  const papersOut = [];
  const lostByCategory = { K: 0, T: 0, P: 0, uncategorised: 0 };
  const patternCounts = { K: 0, T: 0, P: 0, flaggedQuestions: 0 };
  const topicBuckets = new Map();
  const skillBuckets = new Map();
  const grade79Candidates = [];
  const allQuestionRecords = [];
  const spagDrops = [];

  let totalScore = 0;
  let totalMax = 0;
  let enteredQuestionsCount = 0;
  let totalQuestionsCount = 0;
  let primaryUnitId = '';

  for (const slot of satSlots) {
    const opt = OPTION_BY_CODE.get(st.selectedOptions[slot]);
    if (!opt) continue;
    if (!primaryUnitId && opt.hasFullUnit && opt.unitId) {
      primaryUnitId = opt.unitId;
    }
    const specJson = loadedSpecs.get(opt.specFile) || null;
    const unitMockIndex = opt.unitId ? loadedMockIndices.get(opt.unitId) || null : null;
    const pMeta = PAPER_META[slot];
    const qDefs = PAPER_QUESTIONS[slot] || [];

    let paperScore = 0;
    const paperMax = pMeta.maxMarks;
    const questionsOut = [];
    const paperKtStats = new Map();
    const paperPriorityLessons = new Map();

    for (const qDef of qDefs) {
      totalQuestionsCount += 1;
      const resp = st.responses[qDef.id] || {};
      const hasScore = typeof resp.score === 'number' && !Number.isNaN(resp.score);
      const { raw, spag, total } = getRowEnteredTotal(qDef, resp);
      const rowMax = getRowMaxTotal(qDef);
      const lostMarks = hasScore ? Math.max(0, rowMax - total) : 0;

      if (hasScore) {
        enteredQuestionsCount += 1;
        paperScore += total;
      }

      const selectedMockQ = findQuestionInUnitIndex(unitMockIndex, qDef.slotGroup, resp.questionId);
      const ktChoices = getKeyTopicChoicesForQuestion(qDef, opt, specJson);
      const clueMatch = matchClueToTopicAndLessons(
        resp.topicClue || '',
        resp.note || '',
        qDef,
        opt,
        specJson,
        unitMockIndex,
      );

      let resolvedKtId = resp.ktId || selectedMockQ?.ktId || clueMatch?.matchedKtId || '';
      let resolvedKtObj = ktChoices.find((k) => k.id === resolvedKtId) || null;
      if (qDef.ktMode === 'historic_env' && ktChoices[0]) {
        resolvedKtObj = ktChoices[0];
        resolvedKtId = resolvedKtObj.id;
      }

      const ktFallbackLessons =
        resolvedKtId && Array.isArray(unitMockIndex?.lessonCatalog)
          ? unitMockIndex.lessonCatalog.filter((l) => l.ktId === resolvedKtId)
          : [];

      if (hasScore && resolvedKtId) {
        if (!paperKtStats.has(resolvedKtId)) {
          paperKtStats.set(resolvedKtId, { testedCount: 0, earnedMarks: 0, maxMarks: 0, lostMarks: 0 });
        }
        const ktEntry = paperKtStats.get(resolvedKtId);
        ktEntry.testedCount += 1;
        ktEntry.earnedMarks += total;
        ktEntry.maxMarks += rowMax;
        ktEntry.lostMarks += lostMarks;

        if (lostMarks > 0) {
          const targets =
            Array.isArray(selectedMockQ?.lessonTargets) && selectedMockQ.lessonTargets.length > 0
              ? selectedMockQ.lessonTargets
              : clueMatch && clueMatch.matchedKtId === resolvedKtId && Array.isArray(clueMatch.matchedLessons)
                ? clueMatch.matchedLessons.slice(0, 2)
                : [];
          targets.forEach((tl) => {
            if (!tl?.lessonId) return;
            const prev = paperPriorityLessons.get(tl.lessonId) || { lostMarks: 0 };
            prev.lostMarks += lostMarks;
            paperPriorityLessons.set(tl.lessonId, prev);
          });
        }
      }

      const selectedReasonObjs = (resp.reasons || [])
        .map((rid) => qDef.reasons.find((r) => r.id === rid))
        .filter(Boolean);

      if (selectedReasonObjs.length > 0) {
        patternCounts.flaggedQuestions += 1;
        const cats = [...new Set(selectedReasonObjs.map((r) => r.cat))];
        cats.forEach((c) => {
          if (patternCounts[c] !== undefined) patternCounts[c] += 1;
        });
      }

      const slotId = opt.unitId && UNIT_SLOT_MAP[opt.unitId] ? UNIT_SLOT_MAP[opt.unitId][qDef.id] : null;
      const isHighScoreWithLoss = hasScore && lostMarks > 0 && total >= rowMax * 0.75;
      const displayLabel =
        qDef.choiceOptions && resp.choice
          ? `${qDef.label.replace(/Q5 or Q6|Q3 or Q4/, resp.choice)}`
          : qDef.label;

      const wagollTarget = selectedMockQ?.eqNum && selectedMockQ.lessonTargets?.[0];
      const wagollUrl = wagollTarget
        ? `${origin}/?view=exam-trainer&unit=${encodeURIComponent(opt.unitId)}&lesson=${encodeURIComponent(
            wagollTarget.lessonId,
          )}&eq=${selectedMockQ.eqNum}`
        : opt.hasFullUnit
          ? `${origin}/?view=mock-exams&unit=${encodeURIComponent(opt.unitId)}&tab=questions${
              slotId ? `&slot=${encodeURIComponent(slotId)}` : ''
            }`
          : `${origin}/?view=mock-review&spec=${encodeURIComponent(opt.specId)}`;

      allQuestionRecords.push({
        id: qDef.id,
        paperSlot: slot,
        optionCode: opt.code,
        paperShort: `${pMeta.label} (${opt.shortTitle})`,
        qLabel: displayLabel,
        skillKey: qDef.skillKey,
        maxMarks: rowMax,
        entered: hasScore,
        scoreTotal: total,
        lostMarks,
        ratio: rowMax > 0 ? total / rowMax : 0,
        scoreLabel: `${total}/${rowMax}`,
        unitId: opt.unitId,
        hasFullUnit: opt.hasFullUnit,
        specId: opt.specId,
        slotId,
        wagollAction: wagollTarget ? 'wagoll' : opt.hasFullUnit ? 'slot' : 'open-spec',
        lessonIndex: wagollTarget ? wagollTarget.lessonIndex : null,
        questionNum: wagollTarget ? selectedMockQ.eqNum : null,
        wagollLabel: wagollTarget
          ? 'Compare with Grade 9 Model Answer'
          : opt.hasFullUnit
            ? `View Grade 9 ${qDef.label} WAGOLLs`
            : `View ${opt.code} Spec`,
        wagollUrl,
      });

      if (qDef.spagMax && hasScore && typeof resp.spagScore === 'number' && resp.spagScore <= 2) {
        const spagSelectedLabels = (resp.spagReasons || [])
          .map((id) => SPAG_REASONS.find((sr) => sr.id === id)?.label)
          .filter(Boolean);
        spagDrops.push({
          qId: qDef.id,
          qLabel: `${pMeta.label} ${displayLabel}`,
          spagScore: resp.spagScore,
          spagMax: qDef.spagMax,
          selectedReasons: spagSelectedLabels,
          tip:
            spagSelectedLabels.length > 0
              ? `SPaG (${resp.spagScore}/${qDef.spagMax}): focus on ${spagSelectedLabels.join(' & ').toLowerCase()}.`
              : `SPaG (${resp.spagScore}/${qDef.spagMax}): add 5–6 accurate historical terms, proofread capitals/full stops, and check spelling of key names to gain +${qDef.spagMax - resp.spagScore} quick marks.`,
        });
      }

      if (lostMarks > 0) {
        if (selectedReasonObjs.length > 0) {
          const cats = [...new Set(selectedReasonObjs.map((r) => r.cat))];
          const perCat = lostMarks / cats.length;
          cats.forEach((c) => {
            lostByCategory[c] = (lostByCategory[c] || 0) + perCat;
          });
        } else {
          lostByCategory.uncategorised += lostMarks;
        }

        // Topic Bucket (only for questions with content knowledge)
        if (qDef.ktMode !== 'none') {
          const topicKey = selectedMockQ
            ? `${opt.code}::q::${selectedMockQ.id}`
            : `${opt.code}::${resolvedKtId || 'general'}`;
          const cleanClue = String(resp.topicClue || '').trim();
          const topicTitle = selectedMockQ
            ? `${resolvedKtObj?.title || opt.shortTitle} — “${selectedMockQ.stem.slice(0, 74)}${
                selectedMockQ.stem.length > 74 ? '…' : ''
              }”`
            : resolvedKtObj?.title ||
              (cleanClue ? `${opt.shortTitle} — ${cleanClue}` : `${opt.shortTitle} (General Topic Review)`);
          if (!topicBuckets.has(topicKey)) {
            topicBuckets.set(topicKey, {
              key: topicKey,
              paperSlot: slot,
              optionCode: opt.code,
              paperShort: `${pMeta.label} (${opt.shortTitle})`,
              unitId: opt.unitId,
              hasFullUnit: opt.hasFullUnit,
              specId: opt.specId,
              keyTopicId: resolvedKtId || 'general',
              keyTopicTitle: topicTitle,
              points: resolvedKtObj?.points || [],
              questionObj: selectedMockQ,
              matchedLessons: [],
              ktFallbackLessons,
              isConsequence: qDef.slotGroup === 'p2p_q1',
              lostMarks: 0,
            });
          }
          const tb = topicBuckets.get(topicKey);
          tb.lostMarks += lostMarks;
          if (clueMatch && clueMatch.matchedKtId === resolvedKtId && clueMatch.matchedLessons?.length > 0) {
            clueMatch.matchedLessons.forEach((ml) => {
              if (!tb.matchedLessons.some((x) => x.lessonId === ml.lessonId)) {
                tb.matchedLessons.push(ml);
              }
            });
          }
        }

        // Skill Bucket
        const skillBucketKey = `${opt.code}::${qDef.skillKey}${isHighScoreWithLoss ? '::stretch' : ''}`;
        const chosenFixRule = isHighScoreWithLoss && qDef.stretchFixRule ? qDef.stretchFixRule : qDef.fixRule;
        if (!skillBuckets.has(skillBucketKey)) {
          skillBuckets.set(skillBucketKey, {
            key: skillBucketKey,
            baseKey: `${opt.code}::${qDef.skillKey}`,
            paperSlot: slot,
            optionCode: opt.code,
            paperShort: `${pMeta.label} (${opt.shortTitle})`,
            qLabel: displayLabel,
            skillKey: qDef.skillKey,
            fixRule: chosenFixRule,
            rescueFixRule: qDef.rescueFixRule || qDef.fixRule,
            isStretch: isHighScoreWithLoss && Boolean(qDef.stretchFixRule),
            unitId: opt.unitId,
            hasFullUnit: opt.hasFullUnit,
            specId: opt.specId,
            slotId,
            lostMarks: 0,
            practiceLabel: opt.hasFullUnit
              ? `Practise ${qDef.label} & Grade 9 WAGOLLs`
              : `View ${opt.code} Exam Structure & Spec`,
            practiceUrl: opt.hasFullUnit
              ? `${origin}/?view=mock-exams&unit=${encodeURIComponent(opt.unitId)}&tab=questions${
                  slotId ? `&slot=${encodeURIComponent(slotId)}` : ''
                }`
              : `${origin}/?view=mock-review&spec=${encodeURIComponent(opt.specId)}`,
          });
        }
        skillBuckets.get(skillBucketKey).lostMarks += lostMarks;

        if (qDef.stretchFixRule && (total >= rowMax * 0.7 || qDef.maxMarks >= 8)) {
          grade79Candidates.push({
            baseKey: `${opt.code}::${qDef.skillKey}`,
            qLabel: displayLabel,
            paperShort: `${pMeta.label} (${opt.shortTitle})`,
            scoreLabel: `${total}/${rowMax}`,
            lostMarks,
            ratio: rowMax > 0 ? total / rowMax : 0,
            tip: qDef.stretchFixRule,
            unitId: opt.unitId,
            hasFullUnit: opt.hasFullUnit,
            specId: opt.specId,
            slotId,
            wagollAction: wagollTarget ? 'wagoll' : opt.hasFullUnit ? 'slot' : 'open-spec',
            lessonIndex: wagollTarget ? wagollTarget.lessonIndex : null,
            questionNum: wagollTarget ? selectedMockQ.eqNum : null,
            wagollLabel: wagollTarget
              ? 'Compare with Grade 9 Model Answer'
              : opt.hasFullUnit
                ? `View Grade 9 ${qDef.label} WAGOLLs`
                : `View ${opt.code} Spec`,
            wagollUrl,
          });
        }
      }

      questionsOut.push({
        id: qDef.id,
        label: displayLabel,
        skillKey: qDef.skillKey,
        slotId,
        maxMarks: qDef.maxMarks,
        spagMax: qDef.spagMax || null,
        score: hasScore ? raw : 0,
        spagScore: qDef.spagMax && hasScore ? spag : null,
        entered: hasScore,
        notAttempted: Boolean(resp.notAttempted),
        lostMarks,
        choice: resp.choice || '',
        questionId: selectedMockQ?.id || '',
        questionStem: selectedMockQ?.stem || String(resp.preservedStem || '').trim(),
        topicClue: String(resp.topicClue || '').trim(),
        keyTopicId: resolvedKtId,
        keyTopicTitle: resolvedKtObj?.title || (qDef.ktMode === 'none' ? 'Source / Interp Skill' : 'Not selected'),
        wagollUrl,
        wagollLabel: wagollTarget
          ? 'Compare with Grade 9 Model Answer'
          : opt.hasFullUnit
            ? `View Grade 9 ${qDef.label} WAGOLLs`
            : `View ${opt.code} Spec`,
        selectedReasons: selectedReasonObjs,
        spagReasons: Array.isArray(resp.spagReasons) ? [...resp.spagReasons] : [],
        note: String(resp.note || '').trim(),
      });
    }

    totalScore += paperScore;
    totalMax += paperMax;

    const ktLessonGroups = buildPaperKtLessonGroups(
      opt,
      specJson,
      unitMockIndex,
      paperKtStats,
      paperPriorityLessons,
      origin,
    );

    papersOut.push({
      slot,
      paperLabel: pMeta.label,
      optionCode: `1HI0/${opt.code}`,
      code: opt.code,
      shortTitle: opt.shortTitle,
      title: opt.fullTitle,
      unitId: opt.unitId,
      hasFullUnit: Boolean(opt.hasFullUnit),
      specId: opt.specId,
      score: paperScore,
      maxMarks: paperMax,
      pct: paperMax > 0 ? Math.round((paperScore / paperMax) * 100) : 0,
      questions: questionsOut,
      ktLessonGroups,
    });
  }

  const roundedCats = {
    K: Math.round(lostByCategory.K),
    T: Math.round(lostByCategory.T),
    P: Math.round(lostByCategory.P),
    uncategorised: Math.round(lostByCategory.uncategorised),
  };

  const overallPct = totalMax > 0 ? Math.round((totalScore / totalMax) * 100) : 0;
  const gradeInfo = computeGradeInfo(totalScore, totalMax);
  const curGradeNum = gradeInfo.indicativeGrade === 'U' || gradeInfo.indicativeGrade === '—' ? 0 : Number(gradeInfo.indicativeGrade);
  const targetNum = Number(st.targetGrade || 0);
  const coachingBand = buildCoachingBandMeta(curGradeNum, targetNum, enteredQuestionsCount);

  // Banked Strengths First
  const strong75 = allQuestionRecords
    .filter((q) => q.entered && q.ratio >= 0.75 && q.scoreTotal > 0)
    .sort((a, b) => b.ratio - a.ratio || b.scoreTotal - a.scoreTotal);
  const strengths = (
    strong75.length > 0
      ? strong75
      : allQuestionRecords
          .filter((q) => q.entered && q.ratio >= 0.5 && q.scoreTotal > 0)
          .sort((a, b) => b.ratio - a.ratio || b.scoreTotal - a.scoreTotal)
  )
    .slice(0, 4)
    .map((q) => ({
      paperShort: q.paperShort,
      qLabel: q.qLabel,
      scoreLabel: q.scoreLabel,
      pct: Math.round(q.ratio * 100),
    }));

  const topWeakTopics = [...topicBuckets.values()]
    .sort((a, b) => b.lostMarks - a.lostMarks)
    .slice(0, 3)
    .map((t) => ({
      ...t,
      links: buildTopicTargetLinks(t, origin),
    }));

  const showGrade79 = coachingBand.id === 'grade79';
  let grade79Guidance = [];
  const shownStretchBaseKeys = new Set();
  const shownStretchTips = new Set();

  if (showGrade79) {
    grade79Guidance = [...grade79Candidates]
      .sort((a, b) => b.ratio - a.ratio || b.lostMarks - a.lostMarks)
      .slice(0, 3);
    if (grade79Guidance.length === 0) {
      grade79Guidance = [
        {
          baseKey: 'all::consistency',
          qLabel: 'Exam-Hall Consistency (Grade 9 Margin)',
          paperShort: 'All Papers',
          scoreLabel: 'Near full marks',
          lostMarks: 0,
          tip: 'Protect every Level 4 criteria judgement from paragraph 1 and interrogate historians’ emphasis on unseen Paper 3 extracts under timed pressure.',
          wagollAction: primaryUnitId ? 'mock-questions' : '',
          unitId: primaryUnitId,
          wagollLabel: 'Test Yourself on Unseen Grade 9 WAGOLLs',
          wagollUrl: primaryUnitId ? `${origin}/?view=mock-exams&unit=${encodeURIComponent(primaryUnitId)}&tab=questions` : '',
        },
      ];
    }
    grade79Guidance.forEach((g) => {
      if (g.baseKey) shownStretchBaseKeys.add(g.baseKey);
      if (g.tip) shownStretchTips.add(g.tip);
    });
  }

  const rescueSkillOrder = [
    'inference_4',
    'interp_diff_4',
    'interp_why_4',
    'features_2',
    'consequence_4',
    'comparison_4',
    'followup_4',
    'explain_why_12',
    'utility_8',
    'narrative_8',
    'importance_8',
    'essay_16',
    'interp_verdict_16',
  ];

  const topSkillFixes = [...skillBuckets.values()]
    .filter((s) => !(showGrade79 && (shownStretchTips.has(s.fixRule) || (s.isStretch && shownStretchBaseKeys.has(s.baseKey)))))
    .map((s) => ({
      ...s,
      fixRule: coachingBand.id === 'rescue' ? s.rescueFixRule || s.fixRule : s.fixRule,
    }))
    .sort((a, b) => {
      if (coachingBand.id === 'rescue') {
        const ia = rescueSkillOrder.indexOf(a.skillKey);
        const ib = rescueSkillOrder.indexOf(b.skillKey);
        if (ia !== ib) return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
      }
      return b.lostMarks - a.lostMarks;
    })
    .slice(0, 3);

  const spagGuidance = spagDrops.length > 0 ? spagDrops[0] : null;
  const greenPenPrompt = buildGreenPenPrompt(allQuestionRecords, coachingBand.id, origin);
  const revisionSessions =
    enteredQuestionsCount > 0 || topWeakTopics.length > 0 || topSkillFixes.length > 0
      ? buildRevisionSessions(
          topWeakTopics,
          topSkillFixes,
          grade79Guidance,
          spagGuidance,
          coachingBand,
          st.revisionHabits,
          primaryUnitId,
          origin,
        )
      : [];

  const readinessWarnings = computeReadinessWarnings(st, satSlots, loadedSpecs, loadedMockIndices);
  const habitNudge = getRevisionHabitNudge(st.revisionHabits);
  const revisionUpgrades = buildRevisionUpgradeRecommendations(
    st.revisionHabits,
    st.revisionHabitOther,
    primaryUnitId || 'cme_new',
    origin,
  );

  let mockDelta = null;
  if (st.previousSnapshot && typeof st.previousSnapshot.totalScore === 'number' && st.previousSnapshot.totalMax === totalMax && enteredQuestionsCount > 0) {
    mockDelta = {
      prevScore: st.previousSnapshot.totalScore,
      prevGrade: st.previousSnapshot.indicativeGrade || '—',
      prevDate: st.previousSnapshot.dateLabel || 'Mock 1',
      diff: totalScore - st.previousSnapshot.totalScore,
    };
  }

  return {
    pupil: {
      name: String(st.pupilName || '').trim(),
      className: String(st.className || '').trim(),
      targetGrade: String(st.targetGrade || '').trim(),
      revisionHabits: [...(st.revisionHabits || [])],
      revisionHabitOther: String(st.revisionHabitOther || '').trim(),
    },
    dateLabel: new Date().toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }),
    summary: {
      totalScore,
      totalMax,
      overallPct,
      enteredQuestionsCount,
      totalQuestionsCount,
      indicativeGrade: gradeInfo.indicativeGrade,
      nextGrade: gradeInfo.nextGrade,
      marksToNextGrade: gradeInfo.marksToNextGrade,
      lowerGrade: gradeInfo.lowerGrade,
      marksAboveLowerGrade: gradeInfo.marksAboveLowerGrade,
      lostByCategory: roundedCats,
      patternCounts,
      coachingBand,
      strengths,
      spagGuidance,
      mockDelta,
      habitNudge,
      revisionUpgrades,
    },
    papers: papersOut,
    topWeakTopics,
    topSkillFixes,
    grade79Guidance,
    greenPenFix: {
      prompt: greenPenPrompt,
      targetQId: st.greenPenFix?.targetQId || greenPenPrompt?.targetQId || '',
      response: String(st.greenPenFix?.response || ''),
      completed: Boolean(st.greenPenFix?.completed),
    },
    revisionSessions,
    sessionChecks: Array.isArray(st.sessionChecks) ? [...st.sessionChecks] : [false, false, false],
    readinessWarnings,
  };
}

function renderPaperSelectOptions(slot, selectedCode) {
  return EDEXCEL_OPTIONS.filter((o) => o.paperSlot === slot)
    .map(
      (o) =>
        `<option value="${esc(o.code)}" ${o.code === selectedCode ? 'selected' : ''}>${esc(
          `${o.code}: ${o.shortTitle}${o.hasFullUnit ? '' : ' (Spec Only)'}`,
        )}</option>`,
    )
    .join('');
}

function renderClueStatusHTML(qDef, resp = {}, opt, specJson, unitMockIndex) {
  if (!qDef || qDef.ktMode === 'none' || qDef.ktMode === 'historic_env') return '';
  const match = matchClueToTopicAndLessons(
    resp.topicClue || '',
    resp.note || '',
    qDef,
    opt,
    specJson,
    unitMockIndex,
  );
  if (!match) return '';
  if (!resp.ktId || resp.ktId === match.matchedKtId) {
    const lessonTag = match.matchedLessons?.[0] ? ` → ${match.matchedLessons[0].lessonCode}` : '';
    return `<span class="mrs-auto-match-pill">✓ Matched: ${esc(match.matchedKtShort)}${esc(lessonTag)}</span>`;
  }
  if (resp.ktId && resp.ktId !== match.matchedKtId && resp.ktId !== 'cross_period') {
    return `<span class="mrs-mismatch-alert">💡 Your clue/note mentions <strong>${esc(
      match.matchedKtShort,
    )}</strong> <button type="button" class="mrs-switch-kt-btn" data-mrs-apply-kt="${esc(
      qDef.id,
    )}" data-kt-val="${esc(match.matchedKtId)}">Switch?</button></span>`;
  }
  return '';
}

function renderDashboardAndShelvesHTML(analysis) {
  const {
    summary,
    papers,
    topWeakTopics,
    topSkillFixes,
    grade79Guidance = [],
    pupil,
    greenPenFix = {},
    revisionSessions = [],
    sessionChecks = [false, false, false],
  } = analysis;
  const pc = summary.patternCounts || { K: 0, T: 0, P: 0, flaggedQuestions: 0 };
  const upgrades = summary.revisionUpgrades || { headline: '', tips: [] };
  const band = summary.coachingBand || { id: 'cap_breaker', label: 'Grade 4–6 Cap-Breaker Playbook', summary: '' };
  const strengths = Array.isArray(summary.strengths) ? summary.strengths : [];
  const spagG = summary.spagGuidance || null;

  let targetNote = '';
  if (pupil.targetGrade && summary.indicativeGrade !== '—') {
    const tNum = Number(pupil.targetGrade);
    const curNum = summary.indicativeGrade === 'U' ? 0 : Number(summary.indicativeGrade);
    if (curNum >= tNum) {
      targetNote = `On/above Target (Grade ${tNum}) ✓`;
    } else {
      targetNote = `Target: Grade ${tNum}`;
    }
  }

  const lowerMsg = summary.lowerGrade
    ? ` · ${summary.marksAboveLowerGrade} mark${summary.marksAboveLowerGrade === 1 ? '' : 's'} above Grade ${summary.lowerGrade}`
    : '';
  const nextMsg =
    (summary.nextGrade
      ? `${summary.marksToNextGrade} mark${summary.marksToNextGrade === 1 ? '' : 's'} unlocks Grade ${summary.nextGrade}`
      : 'Top Grade 9 band') + lowerMsg;

  const deltaBadgeHtml = summary.mockDelta
    ? `<div class="mrs-delta-pill ${summary.mockDelta.diff >= 0 ? 'is-up' : 'is-down'}">${
        summary.mockDelta.diff >= 0 ? '+' : ''
      }${summary.mockDelta.diff} mark${Math.abs(summary.mockDelta.diff) === 1 ? '' : 's'} vs ${esc(
        summary.mockDelta.prevDate,
      )} (${summary.mockDelta.prevScore}, Grade ${esc(summary.mockDelta.prevGrade)})</div>`
    : '';

  const strengthsHtml =
    strengths.length > 0
      ? `<div class="mrs-strengths-strip">
          <div class="mrs-strengths-head"><i class="fa-solid fa-circle-check"></i> What You Already Banked</div>
          <div class="mrs-strengths-pills">
            ${strengths
              .map(
                (s) =>
                  `<span class="mrs-strength-pill">${esc(s.paperShort)} &bull; ${esc(s.qLabel)} <strong>${esc(
                    s.scoreLabel,
                  )}</strong> (${s.pct}%)</span>`,
              )
              .join('')}
          </div>
        </div>`
      : '';

  const paperBarsHtml = papers
    .map(
      (p) => `
      <div style="margin-top:7px;">
        <div style="display:flex;justify-content:space-between;font-size:0.78rem;font-weight:700;">
          <span>${esc(p.paperLabel)} (${esc(p.code)})</span>
          <span>${p.score}/${p.maxMarks} (${p.pct}%)</span>
        </div>
        <div class="mrs-bar-track"><div class="mrs-bar-fill" style="width:${Math.min(100, p.pct)}%;"></div></div>
      </div>`,
    )
    .join('');

  const patternsHtml =
    pc.flaggedQuestions === 0
      ? `<p style="margin:6px 0 0;font-size:0.8rem;color:#475569;line-height:1.4;">Tick the boxes under questions where you dropped marks to see whether gaps are mostly <strong>Facts</strong>, <strong>Answer Craft</strong>, or <strong>Timing</strong>.</p>`
      : `<div style="display:flex;flex-direction:column;gap:5px;margin-top:6px;font-size:0.82rem;font-weight:700;">
          <div><span class="mrs-cat-tag mrs-cat-K">Facts</span> Topic recall gaps: ${pc.K} question${pc.K === 1 ? '' : 's'}</div>
          <div><span class="mrs-cat-tag mrs-cat-T">Answer Craft</span> How you answered: ${pc.T} question${pc.T === 1 ? '' : 's'}</div>
          <div><span class="mrs-cat-tag mrs-cat-P">Timing</span> Pacing / time pressure: ${pc.P} question${pc.P === 1 ? '' : 's'}</div>
        </div>`;

  const topicsTitle =
    band.id === 'grade79' && summary.overallPct >= 88
      ? 'Fine-Margin Content Checks'
      : 'Top 3 Topics to &ldquo;Knowledge Up&rdquo;';

  const topicsHtml =
    topWeakTopics.length === 0
      ? `<p style="margin:0;font-size:0.84rem;color:#64748b;">Enter marks on questions where you dropped marks (and pick the Key Topic or type a 1-word clue) to build your direct Hub revision links.</p>`
      : topWeakTopics
          .map(
            (t, idx) => `
          <div class="mrs-plan-item">
            <div class="mrs-plan-item-head">
              <span class="mrs-plan-item-name">${idx + 1}. ${esc(t.paperShort)} — ${esc(t.keyTopicTitle)}</span>
              <span class="mrs-lost-pill">-${t.lostMarks} marks</span>
            </div>
            <div class="mrs-plan-links">
              ${t.links
                .map(
                  (lnk) =>
                    `<a class="mrs-plan-link" href="${esc(lnk.url)}" data-mrs-nav="${esc(
                      lnk.action,
                    )}" data-unit-id="${esc(lnk.unitId || '')}" data-spec-id="${esc(
                      lnk.specId || '',
                    )}" data-lesson-index="${
                      typeof lnk.lessonIndex === 'number' ? lnk.lessonIndex : ''
                    }" data-block-index="${
                      typeof lnk.blockIndex === 'number' ? lnk.blockIndex : ''
                    }" data-question-num="${
                      typeof lnk.questionNum === 'number' ? lnk.questionNum : ''
                    }">
                      <i class="fa-solid fa-arrow-up-right-from-square"></i> ${esc(lnk.label)}
                    </a>`,
                )
                .join('')}
            </div>
            ${
              !t.hasFullUnit && t.points.length > 0
                ? `<details class="mrs-spec-details">
                    <summary>View Official Spec Checklist Points (${t.points.length})</summary>
                    <ul>${t.points.map((pt) => `<li>${esc(pt)}</li>`).join('')}</ul>
                  </details>`
                : ''
            }
          </div>`,
          )
          .join('');

  const spagHtml = spagG
    ? `<div class="mrs-plan-item is-spag">
        <div class="mrs-plan-item-head">
          <span class="mrs-plan-item-name">SPaG Quick Gain &bull; ${esc(spagG.qLabel)}</span>
          <span class="mrs-lost-pill">${spagG.spagScore}/${spagG.spagMax} SPaG</span>
        </div>
        <div style="font-size:0.8rem;color:#334155;line-height:1.4;">${esc(spagG.tip)}</div>
      </div>`
    : '';

  const skillsHtml =
    topSkillFixes.length === 0 && !spagG
      ? `<p style="margin:0;font-size:0.84rem;color:#64748b;">${
          band.id === 'grade79' && grade79Guidance.length > 0
            ? 'Your core exam technique is already strong — use the Grade 7–9 Fine-Margin Targets below for final polish.'
            : 'Once marks are entered, your 3 highest-gain question fixes and WAGOLL drills appear here.'
        }</p>`
      : `${topSkillFixes
          .map(
            (s, idx) => `
          <div class="mrs-plan-item is-skill">
            <div class="mrs-plan-item-head">
              <span class="mrs-plan-item-name">${idx + 1}. ${esc(s.paperShort)} &bull; ${esc(s.qLabel)}</span>
              <span class="mrs-lost-pill">-${s.lostMarks} marks</span>
            </div>
            <div style="font-size:0.8rem;color:#334155;line-height:1.4;">${esc(s.fixRule)}</div>
            <div class="mrs-plan-links">
              <a class="mrs-plan-link" href="${esc(s.practiceUrl)}" data-mrs-nav="${
                s.hasFullUnit ? 'slot' : 'open-spec'
              }" data-unit-id="${esc(s.unitId || '')}" data-slot-id="${esc(s.slotId || '')}" data-spec-id="${esc(
                s.specId || '',
              )}">
                <i class="fa-solid fa-bolt"></i> ${esc(s.practiceLabel)}
              </a>
            </div>
          </div>`,
          )
          .join('')}${spagHtml}`;

  const gp = greenPenFix.prompt;
  const gpWordCount = String(greenPenFix.response || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  const greenPenHtml = gp
    ? `<div class="mrs-greenpen-card ${greenPenFix.completed ? 'is-done' : ''}">
        <div class="mrs-card-head" style="margin-bottom:8px;">
          <div>
            <div class="mrs-greenpen-kicker"><i class="fa-solid fa-pen-nib"></i> 15-Minute Green-Pen Fix (Do This Now in Lesson)</div>
            <h3 class="mrs-card-title" style="margin-top:3px;">${esc(gp.title)} <span class="mrs-lost-pill">-${gp.lostMarks} marks (${esc(gp.scoreLabel)})</span></h3>
          </div>
          ${
            gp.practiceUrl
              ? `<a class="mrs-plan-link" href="${esc(gp.practiceUrl)}" data-mrs-nav="${esc(
                  gp.wagollAction || 'slot',
                )}" data-unit-id="${esc(gp.unitId || '')}" data-slot-id="${esc(gp.slotId || '')}" data-spec-id="${esc(
                  gp.specId || '',
                )}" data-lesson-index="${
                  typeof gp.lessonIndex === 'number' ? gp.lessonIndex : ''
                }" data-question-num="${typeof gp.questionNum === 'number' ? gp.questionNum : ''}">
                  <i class="fa-solid fa-star"></i> ${esc(gp.practiceLabel)}
                </a>`
              : ''
          }
        </div>
        <p class="mrs-greenpen-instruction">${esc(gp.instruction)}</p>
        <ul class="mrs-greenpen-checklist">
          ${(gp.checklist || []).map((c) => `<li>${esc(c)}</li>`).join('')}
        </ul>
        <textarea class="mrs-greenpen-textarea" id="mrs-greenpen-input" rows="4" maxlength="1600"
          placeholder="${esc(gp.placeholder)}">${esc(greenPenFix.response || '')}</textarea>
        <div class="mrs-greenpen-footer">
          <span class="mrs-greenpen-wc" id="mrs-greenpen-wc">${gpWordCount} word${gpWordCount === 1 ? '' : 's'}</span>
          <button type="button" class="mrs-btn ${greenPenFix.completed ? 'mrs-btn-emerald' : 'mrs-btn-primary'}" id="mrs-greenpen-done-btn">
            <i class="fa-solid ${greenPenFix.completed ? 'fa-circle-check' : 'fa-check'}"></i>
            ${greenPenFix.completed ? 'Green-Pen Fix Completed ✓' : 'Mark Green-Pen Fix Done (+25 XP)'}
          </button>
        </div>
      </div>`
    : '';

  const sessionsHtml =
    revisionSessions.length > 0
      ? `<div class="mrs-card">
          <div class="mrs-card-head" style="margin-bottom:8px;">
            <h3 class="mrs-card-title"><i class="fa-solid fa-calendar-check" style="color:#059669;"></i> Your Next 3 &times; 20-Minute Revision Sessions</h3>
            <span style="font-size:0.75rem;color:#475569;font-weight:700;">Short, spaced bursts beat marathon cramming</span>
          </div>
          <div class="mrs-sessions-grid">
            ${revisionSessions
              .map((sess, i) => {
                const isDone = Boolean(sessionChecks[i]);
                return `
                  <article class="mrs-session-card ${isDone ? 'is-done' : ''}">
                    <div class="mrs-session-top">
                      <span class="mrs-session-badge">${esc(sess.badge)}</span>
                      <button type="button" class="mrs-session-check-btn ${isDone ? 'is-done' : ''}" data-mrs-session-check="${i}">
                        ${isDone ? '✓ Done' : 'Mark Done'}
                      </button>
                    </div>
                    <div class="mrs-session-title">${esc(sess.title)}</div>
                    <div class="mrs-session-steps">${esc(sess.steps)}</div>
                    ${
                      sess.links?.length > 0
                        ? `<div class="mrs-plan-links" style="margin-top:auto;padding-top:4px;">
                            ${sess.links
                              .map(
                                (lnk) =>
                                  `<a class="mrs-plan-link" href="${esc(lnk.url)}" data-mrs-nav="${esc(
                                    lnk.action,
                                  )}" data-unit-id="${esc(lnk.unitId || '')}" data-spec-id="${esc(
                                    lnk.specId || '',
                                  )}" data-slot-id="${esc(lnk.slotId || '')}" data-lesson-index="${
                                    typeof lnk.lessonIndex === 'number' ? lnk.lessonIndex : ''
                                  }" data-block-index="${
                                    typeof lnk.blockIndex === 'number' ? lnk.blockIndex : ''
                                  }" data-question-num="${
                                    typeof lnk.questionNum === 'number' ? lnk.questionNum : ''
                                  }">
                                    <i class="fa-solid fa-arrow-up-right-from-square"></i> ${esc(lnk.label)}
                                  </a>`,
                              )
                              .join('')}
                          </div>`
                        : ''
                    }
                  </article>`;
              })
              .join('')}
          </div>
        </div>`
      : '';

  const grade79ShelfHtml =
    grade79Guidance.length > 0
      ? `
      <div class="mrs-shelf">
        <h3 class="mrs-shelf-title"><i class="fa-solid fa-award" style="color:#7c3aed;"></i> Sustaining &amp; Pushing Grade 7–9 (Fine-Margin Targets)</h3>
        ${grade79Guidance
          .map(
            (g, idx) => `
          <div class="mrs-plan-item is-stretch">
            <div class="mrs-plan-item-head">
              <span class="mrs-plan-item-name">${idx + 1}. ${esc(g.paperShort)} &bull; ${esc(g.qLabel)} (${esc(g.scoreLabel)})</span>
              ${g.lostMarks > 0 ? `<span class="mrs-lost-pill">-${g.lostMarks} to full marks</span>` : ''}
            </div>
            <div style="font-size:0.8rem;color:#334155;line-height:1.4;">${esc(g.tip)}</div>
            ${
              g.wagollUrl
                ? `<div class="mrs-plan-links">
                    <a class="mrs-plan-link" href="${esc(g.wagollUrl)}" data-mrs-nav="${esc(
                      g.wagollAction || 'slot',
                    )}" data-unit-id="${esc(g.unitId || '')}" data-slot-id="${esc(
                      g.slotId || '',
                    )}" data-spec-id="${esc(g.specId || '')}" data-lesson-index="${
                      typeof g.lessonIndex === 'number' ? g.lessonIndex : ''
                    }" data-question-num="${typeof g.questionNum === 'number' ? g.questionNum : ''}">
                      <i class="fa-solid fa-star"></i> ${esc(g.wagollLabel)}
                    </a>
                  </div>`
                : ''
            }
          </div>`,
          )
          .join('')}
      </div>`
      : '';

  const revisionUpgradeShelfHtml = `
    <div class="mrs-shelf">
      <h3 class="mrs-shelf-title"><i class="fa-solid fa-brain" style="color:#059669;"></i> Upgrade How You Revise (What Works Best)</h3>
      <p style="margin:0;font-size:0.81rem;color:#334155;font-weight:600;line-height:1.4;">${esc(upgrades.headline)}</p>
      ${(upgrades.tips || [])
        .map(
          (tip) => `
        <div class="mrs-plan-item is-upgrade">
          <div class="mrs-plan-item-name">${esc(tip.title)}</div>
          <div style="font-size:0.78rem;color:#475569;line-height:1.38;"><strong>Why it works:</strong> ${esc(tip.why)}</div>
          <div style="font-size:0.79rem;color:#0f172a;line-height:1.38;"><strong>Try this next:</strong> ${esc(tip.how)}</div>
          ${
            tip.linkUrl
              ? `<div class="mrs-plan-links">
                  <a class="mrs-plan-link" href="${esc(tip.linkUrl)}" data-mrs-nav="${esc(
                    tip.action || 'interactive',
                  )}" data-unit-id="${esc(tip.unitId || '')}">
                    <i class="fa-solid fa-arrow-up-right-from-square"></i> ${esc(tip.linkLabel)}
                  </a>
                </div>`
              : ''
          }
        </div>`,
        )
        .join('')}
    </div>`;

  return {
    dashboardHtml: `
      <div class="mrs-card-head">
        <h3 class="mrs-card-title"><i class="fa-solid fa-chart-line" style="color:#2563eb;"></i> Live Mock Score &amp; Diagnosis</h3>
        <span style="font-size:0.75rem;color:#64748b;font-weight:700;">Indicative published 2025 boundaries for Edexcel 1HI0 (scaled if partial mock; independent Hub tool, not endorsed by Pearson)</span>
      </div>
      <div class="mrs-band-banner is-${esc(band.id)}">
        <span class="mrs-band-pill">${esc(band.label)}</span>
        <span class="mrs-band-summary">${esc(band.summary)}</span>
      </div>
      <div class="mrs-dash-grid">
        <div class="mrs-stat-box">
          <div class="mrs-label">Total Mock Score (${summary.enteredQuestionsCount} of ${summary.totalQuestionsCount} questions entered)</div>
          <div class="mrs-stat-big">${summary.totalScore} / ${summary.totalMax} <span style="font-size:1rem;color:#2563eb;">(${summary.overallPct}%)</span></div>
          <div class="mrs-stat-sub">
            Indicative <strong>Grade ${esc(summary.indicativeGrade)}</strong> &bull; ${esc(nextMsg)}
            ${targetNote ? `<br/><span style="color:#0f172a;">${esc(targetNote)}</span>` : ''}
          </div>
          ${deltaBadgeHtml}
          ${
            summary.enteredQuestionsCount > 0 && summary.enteredQuestionsCount < summary.totalQuestionsCount
              ? `<div class="mrs-progress-pill">In progress &mdash; keep entering remaining papers for full grade</div>`
              : ''
          }
        </div>
        <div class="mrs-stat-box">
          <div class="mrs-label">Patterns You Flagged</div>
          ${patternsHtml}
          ${
            summary.habitNudge
              ? `<div style="margin-top:8px;padding:7px 9px;background:#fffbeb;border:1px solid #fde68a;border-radius:8px;font-size:0.77rem;color:#92400e;line-height:1.35;">${esc(summary.habitNudge)}</div>`
              : ''
          }
        </div>
        <div class="mrs-stat-box">
          <div class="mrs-label">Paper-by-Paper Breakdown</div>
          ${paperBarsHtml}
        </div>
      </div>
      ${strengthsHtml}
    `,
    greenPenHtml,
    sessionsHtml,
    shelvesHtml: `
      <div class="mrs-shelf">
        <h3 class="mrs-shelf-title"><i class="fa-solid fa-book-open-reader" style="color:#2563eb;"></i> ${topicsTitle}</h3>
        ${topicsHtml}
      </div>
      <div class="mrs-shelf">
        <h3 class="mrs-shelf-title"><i class="fa-solid fa-screwdriver-wrench" style="color:#d97706;"></i> Top 3 &ldquo;Exam Craft&rdquo; Fixes</h3>
        ${skillsHtml}
      </div>
    `,
    extraShelvesHtml: `${grade79ShelfHtml}${revisionUpgradeShelfHtml}`,
  };
}

function buildQuestionBadgeSlotHTML(qDef, hasScore, lostMarks, total, rowMax, showDiag) {
  const isFullMarks = hasScore && lostMarks === 0;
  const isNearFull = hasScore && lostMarks > 0 && total >= rowMax * 0.75;
  if (isFullMarks) {
    return `<span class="mrs-q-badge-strong">Full marks ✓</span>
      <button type="button" class="mrs-collapse-toggle" data-mrs-toggle-diag="${esc(qDef.id)}">${
        showDiag ? 'Hide note ▴' : '+ Add note ▾'
      }</button>`;
  }
  if (isNearFull) {
    return `<span class="mrs-q-badge-near">Strong &mdash; ${lostMarks} mark${lostMarks === 1 ? '' : 's'} to full marks</span>`;
  }
  return '';
}

function renderQuestionRowHTML(qDef, opt, specJson, unitMockIndex, resp = {}, selectedMockPaperObj = null, allSlotResponses = {}) {
  const rowMax = getRowMaxTotal(qDef);
  const hasScore = typeof resp.score === 'number' && !Number.isNaN(resp.score);
  const { total } = getRowEnteredTotal(qDef, resp);
  const lostMarks = hasScore ? Math.max(0, rowMax - total) : 0;
  const isFullMarks = hasScore && lostMarks === 0;
  const isNearFull = hasScore && lostMarks > 0 && total >= rowMax * 0.75;
  const isPriority = hasScore && total < rowMax * 0.5;
  const showDiag = !isFullMarks || Boolean(resp.expanded) || (resp.reasons?.length || 0) > 0 || Boolean(resp.note);
  const isZeroBlank = Boolean(resp.notAttempted && resp.score === 0);

  const ktChoices = getKeyTopicChoicesForQuestion(qDef, opt, specJson);
  let ktControlHtml = '';
  if (qDef.ktMode === 'historic_env') {
    const label = opt.historicEnvLabel || ktChoices[0]?.title || 'Historic Environment';
    ktControlHtml = `<div class="mrs-q-auto-kt"><i class="fa-solid fa-location-dot"></i> ${esc(label)}</div>`;
  } else if (qDef.ktMode === 'none') {
    ktControlHtml = `<div class="mrs-q-auto-kt" style="background:#f8fafc;border-color:#cbd5e1;color:#475569;">Pure Source / Interpretation Skill</div>`;
  } else {
    ktControlHtml = `
      <select class="mrs-select" data-mrs-kt="${esc(qDef.id)}" aria-label="Key Topic for ${esc(qDef.label)}">
        <option value="">-- Select Key Topic / Era --</option>
        ${ktChoices
          .map(
            (k) =>
              `<option value="${esc(k.id)}" ${resp.ktId === k.id ? 'selected' : ''}>${esc(k.plainLabel || k.title)}</option>`,
          )
          .join('')}
      </select>`;
  }

  const clueRowHtml =
    qDef.ktMode !== 'none' && qDef.ktMode !== 'historic_env'
      ? `<div class="mrs-clue-row">
          <input class="mrs-clue-input" type="text" maxlength="80" data-mrs-clue="${esc(qDef.id)}"
            value="${esc(resp.topicClue || '')}"
            placeholder="Optional 1-word topic clue (e.g. Diem, Oslo, Gaza) to auto-match lesson…"
            aria-label="Topic clue for ${esc(qDef.label)}" />
          <span class="mrs-clue-status-slot" data-mrs-clue-status="${esc(qDef.id)}">${renderClueStatusHTML(
            qDef,
            resp,
            opt,
            specJson,
            unitMockIndex,
          )}</span>
        </div>`
      : '';

  // Optional 3-option or 2-essay quick pills when a Hub Mock Paper preset is active
  let presetChoicePillsHtml = '';
  if (selectedMockPaperObj?.slots) {
    if ((qDef.id === 'p2p_q3a' || qDef.id === 'p2p_q3b') && Array.isArray(selectedMockPaperObj.slots.p2p_q3_options)) {
      const siblingId = qDef.id === 'p2p_q3a' ? 'p2p_q3b' : 'p2p_q3a';
      const siblingPicked = allSlotResponses[siblingId]?.questionId || '';
      const q3Opts = selectedMockPaperObj.slots.p2p_q3_options
        .map((qid) => findQuestionInUnitIndex(unitMockIndex, qDef.slotGroup, qid))
        .filter(Boolean);
      if (q3Opts.length > 0) {
        presetChoicePillsHtml = `
          <div class="mrs-mock-choice-pills">
            <span class="mrs-q-picker-label">Pick Q3 option you wrote:</span>
            ${q3Opts
              .map((oq) => {
                const isActive = resp.questionId === oq.id;
                const isTakenByOther = siblingPicked && siblingPicked === oq.id && !isActive;
                const shortStem = oq.stem.length > 58 ? `${oq.stem.slice(0, 55)}…` : oq.stem;
                return `<button type="button" class="mrs-mock-pill ${isActive ? 'is-active' : ''}" data-mrs-preset-q="${esc(
                  qDef.id,
                )}" data-qid="${esc(oq.id)}" ${isTakenByOther ? 'disabled title="Already chosen for your other Q3 slot"' : ''}>${esc(
                  shortStem,
                )}</button>`;
              })
              .join('')}
          </div>`;
      }
    } else if ((qDef.id === 'p1_q56' || qDef.id === 'p2b_q34' || qDef.id === 'p3_q2') && Array.isArray(selectedMockPaperObj.slots[qDef.id])) {
      const essayOpts = selectedMockPaperObj.slots[qDef.id]
        .map((qid, idx) => ({
          obj: findQuestionInUnitIndex(unitMockIndex, qDef.slotGroup, qid),
          choiceTag: qDef.choiceOptions?.[idx] || `Opt ${idx + 1}`,
        }))
        .filter((x) => x.obj);
      if (essayOpts.length > 0) {
        const pickLabel = qDef.id === 'p3_q2' ? 'Pick Q2 option you answered:' : 'Pick essay you answered:';
        presetChoicePillsHtml = `
          <div class="mrs-mock-choice-pills">
            <span class="mrs-q-picker-label">${pickLabel}</span>
            ${essayOpts
              .map(({ obj, choiceTag }) => {
                const isActive = resp.questionId === obj.id;
                const shortStem = obj.stem.length > 62 ? `${obj.stem.slice(0, 59)}…` : obj.stem;
                return `<button type="button" class="mrs-mock-pill ${isActive ? 'is-active' : ''}" data-mrs-preset-q="${esc(
                  qDef.id,
                )}" data-qid="${esc(obj.id)}" data-choice-sync="${esc(choiceTag)}"><strong>${esc(
                  choiceTag,
                )}:</strong> ${esc(shortStem)}</button>`;
              })
              .join('')}
          </div>`;
      }
    }
  }

  const indexedQs = unitMockIndex?.questionsBySlot?.[qDef.slotGroup] || [];
  const questionPickerHtml =
    opt.hasFullUnit && indexedQs.length > 0
      ? `<div class="mrs-q-picker-row">
          <span class="mrs-q-picker-label">Exact Question:</span>
          <select class="mrs-q-picker-select" data-mrs-qselect="${esc(qDef.id)}" aria-label="Exact question for ${esc(qDef.label)}">
            <option value="">-- Optional: pick question from bank (auto-links to lesson) --</option>
            ${indexedQs
              .map((iq) => {
                const srcTag = iq.sources?.[0] ? ` [${iq.sources[0]}]` : '';
                const labelText = iq.stem.length > 96 ? `${iq.stem.slice(0, 93)}…` : iq.stem;
                return `<option value="${esc(iq.id)}" ${resp.questionId === iq.id ? 'selected' : ''}>${esc(
                  `${labelText}${srcTag}`,
                )}</option>`;
              })
              .join('')}
            <option value="__other__" ${resp.questionId === '__other__' ? 'selected' : ''}>Other question (choose Key Topic manually)</option>
          </select>
        </div>`
      : '';

  const choiceHtml = qDef.choiceOptions
    ? `<span class="mrs-q-choice-pills">
        ${qDef.choiceOptions
          .map(
            (ch) =>
              `<button type="button" class="mrs-choice-pill ${resp.choice === ch ? 'is-active' : ''}" data-mrs-choice="${esc(
                qDef.id,
              )}" data-choice-val="${esc(ch)}">${esc(ch)}</button>`,
          )
          .join('')}
      </span>`
    : '';

  const spagHtml = qDef.spagMax
    ? `<div class="mrs-mark-box" title="SPaG marks out of ${qDef.spagMax}">
        <span class="mrs-mark-max">SPaG</span>
        <input class="mrs-mark-input" type="number" min="0" max="${qDef.spagMax}" step="1" inputmode="numeric"
          data-mrs-spag="${esc(qDef.id)}" value="${typeof resp.spagScore === 'number' ? resp.spagScore : ''}" placeholder="–" aria-label="SPaG mark for ${esc(qDef.label)}"/>
        <span class="mrs-mark-max">/${qDef.spagMax}</span>
      </div>`
    : '';

  const showSpagReasons =
    Boolean(qDef.spagMax) &&
    ((typeof resp.spagScore === 'number' && resp.spagScore <= 2) || (resp.spagReasons?.length || 0) > 0);
  const spagReasonsHtml = qDef.spagMax
    ? `<div class="mrs-spag-panel" data-mrs-spag-panel="${esc(qDef.id)}" style="display:${
        showSpagReasons ? 'flex' : 'none'
      };">
        <div class="mrs-spag-panel-head"><span class="mrs-cat-tag mrs-cat-S">SPaG</span> What cost you SPaG marks?</div>
        <div class="mrs-reasons-grid">
          ${SPAG_REASONS.map((sr) => {
            const checked = Array.isArray(resp.spagReasons) && resp.spagReasons.includes(sr.id);
            return `
              <label class="mrs-reason-item is-spag-item ${checked ? 'is-checked' : ''}">
                <input type="checkbox" data-mrs-spag-reason="${esc(qDef.id)}" value="${esc(sr.id)}" ${
                  checked ? 'checked' : ''
                } />
                <span>${esc(sr.label)}</span>
              </label>`;
          }).join('')}
        </div>
      </div>`
    : '';

  const reasonsHtml = qDef.reasons
    .map((r) => {
      const checked = Array.isArray(resp.reasons) && resp.reasons.includes(r.id);
      const badgeText = CAT_BADGE_LABELS[r.cat] || r.cat;
      return `
        <label class="mrs-reason-item ${r.stretch ? 'is-stretch' : ''} ${checked ? 'is-checked' : ''}">
          <input type="checkbox" data-mrs-reason="${esc(qDef.id)}" value="${esc(r.id)}" ${checked ? 'checked' : ''} />
          <span><span class="mrs-cat-tag mrs-cat-${r.cat}">${esc(badgeText)}</span>${esc(r.label)}</span>
        </label>`;
    })
    .join('');

  return `
    <article class="mrs-q-card ${isFullMarks || isNearFull ? 'is-strong' : ''} ${isPriority ? 'is-priority' : ''}" data-mrs-qcard="${esc(qDef.id)}">
      <div class="mrs-q-top">
        <div>
          <div class="mrs-q-heading">
            <span class="mrs-q-num">${esc(qDef.label)}</span>
            ${choiceHtml}
            <span data-mrs-badge-slot="${esc(qDef.id)}" style="display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;">
              ${buildQuestionBadgeSlotHTML(qDef, hasScore, lostMarks, total, rowMax, showDiag)}
            </span>
          </div>
          <div class="mrs-q-hint">${esc(formatExamCopyForViewer(qDef.hint))}</div>
        </div>

        <div class="mrs-score-group">
          <div class="mrs-mark-box">
            <input class="mrs-mark-input" type="number" min="0" max="${qDef.maxMarks}" step="1" inputmode="numeric"
              data-mrs-score="${esc(qDef.id)}" value="${hasScore ? resp.score : ''}" placeholder="–" aria-label="Mark for ${esc(qDef.label)}"/>
            <span class="mrs-mark-max">/${qDef.maxMarks}</span>
          </div>
          ${spagHtml}
          <button type="button" class="mrs-zero-btn ${isZeroBlank ? 'is-active' : ''}" data-mrs-zero-blank="${esc(
            qDef.id,
          )}" title="Mark as left blank (0 marks)">0 / Blank</button>
        </div>

        <div>${ktControlHtml}${clueRowHtml}</div>
      </div>

      ${presetChoicePillsHtml}
      ${questionPickerHtml}

      <div class="mrs-q-diag-body" style="display:${showDiag ? 'flex' : 'none'};">
        <div class="mrs-reasons-grid">${reasonsHtml}</div>
        ${spagReasonsHtml}
        <input class="mrs-note-input" type="text" maxlength="240" data-mrs-note="${esc(qDef.id)}"
          value="${esc(resp.note || '')}" placeholder="Other / my own note (optional)…" />
      </div>
    </article>`;
}

function renderActivePaperQuestionsHTML(st) {
  const slot = activeTabPaper;
  const opt = OPTION_BY_CODE.get(st.selectedOptions[slot]);
  const pMeta = PAPER_META[slot];
  if (!opt || !pMeta) return '';
  const specJson = specCache.get(opt.specFile) || null;
  const unitMockIndex = opt.unitId ? mockIndexCache.get(opt.unitId) || null : null;
  const qDefs = PAPER_QUESTIONS[slot] || [];
  const selectedPreset = st.selectedMockPapers?.[slot] || '';
  const mockPapers = unitMockIndex?.mockPapers || [];
  const selectedMockPaperObj = selectedPreset ? mockPapers.find((m) => m.id === selectedPreset) || null : null;

  const rowsHtml = qDefs
    .map((qDef) =>
      renderQuestionRowHTML(qDef, opt, specJson, unitMockIndex, st.responses[qDef.id], selectedMockPaperObj, st.responses),
    )
    .join('');

  const presetBarHtml =
    mockPapers.length > 0
      ? `<div class="mrs-mock-preset-bar">
          <label for="mrs-mock-preset-${esc(slot)}"><i class="fa-solid fa-wand-magic-sparkles" style="color:#2563eb;"></i> Sat a Hub Mock Paper? (optional quick-fill):</label>
          <select id="mrs-mock-preset-${esc(slot)}" data-mrs-mock-preset="${esc(slot)}">
            <option value="">-- Optional: sat a Hub Mock Paper? Choose here to auto-fill --</option>
            ${mockPapers
              .map(
                (mp) =>
                  `<option value="${esc(mp.id)}" ${selectedPreset === mp.id ? 'selected' : ''}>${esc(mp.title)}</option>`,
              )
              .join('')}
          </select>
        </div>`
      : '';

  const satSlots = ['p1', 'p2b', 'p2p', 'p3'].filter((s) => st.satPapers[s]);
  const curIdx = satSlots.indexOf(slot);
  const nextSlot = curIdx !== -1 && curIdx + 1 < satSlots.length ? satSlots[curIdx + 1] : null;
  const nextMeta = nextSlot ? PAPER_META[nextSlot] : null;

  const bookBannerHtml =
    selectedMockPaperObj && String(selectedPreset).startsWith('kdp_book_')
      ? `<div class="mrs-book-banner" style="display:flex;align-items:center;gap:10px;padding:10px 14px;margin:0 0 12px;border:1.5px solid #1e3a8a;border-left:4px solid #d9a441;border-radius:8px;background:#f8fafc;color:#0f172a;font-size:0.84rem;line-height:1.4;">
          <i class="fa-solid fa-book-open" style="color:#1e3a8a;font-size:1rem;flex-shrink:0;"></i>
          <div><b>HistoryStep Revision Book loaded (${esc(selectedMockPaperObj.bookPages || 'Unseen Practice Paper')})</b> &mdash; all questions below are pre-filled. Copy your marks from ${esc(selectedMockPaperObj.selfMarkPage || 'your self-mark table')} (toggle Q5 or Q6 for your chosen essay) to generate tailored feedback and a personalised revision plan.</div>
        </div>`
      : '';

  return `
    <div class="mrs-card-head">
      <div>
        <h3 class="mrs-card-title">${esc(pMeta.label)}: ${esc(opt.code)} — ${esc(opt.fullTitle)}</h3>
        <div style="font-size:0.78rem;color:#475569;margin-top:2px;">${esc(pMeta.maxMarks)} Marks &bull; ${esc(pMeta.duration)}</div>
      </div>
    </div>
    ${presetBarHtml}
    ${bookBannerHtml}
    <div class="mrs-q-list">${rowsHtml}</div>
    ${
      nextSlot && nextMeta
        ? `<div class="mrs-paper-next-row">
            <button type="button" class="mrs-btn mrs-btn-primary" data-mrs-next-paper="${esc(nextSlot)}">
              Next Paper: ${esc(nextMeta.label)} <i class="fa-solid fa-arrow-right"></i>
            </button>
          </div>`
        : ''
    }
  `;
}

function renderPaperTabsHTML(st, analysis) {
  const satSlots = ['p1', 'p2b', 'p2p', 'p3'].filter((s) => st.satPapers[s]);
  if (!satSlots.includes(activeTabPaper)) {
    activeTabPaper = satSlots[0] || 'p1';
  }
  return satSlots
    .map((slot) => {
      const opt = OPTION_BY_CODE.get(st.selectedOptions[slot]);
      const pMeta = PAPER_META[slot];
      const pStats = analysis.papers.find((p) => p.slot === slot);
      const isActive = slot === activeTabPaper;
      return `
        <button type="button" class="mrs-paper-tab ${isActive ? 'is-active' : ''}" data-mrs-paper-tab="${slot}">
          <div class="mrs-paper-tab-top">
            <span>${esc(pMeta.label)} (${esc(opt?.code || '')})</span>
            <span>${pStats ? `${pStats.score}/${pStats.maxMarks}` : `0/${pMeta.maxMarks}`}</span>
          </div>
          <div class="mrs-paper-tab-sub">${esc(opt?.shortTitle || '')}</div>
        </button>`;
    })
    .join('');
}

function renderReadinessBannerHTML(warnings = []) {
  if (!Array.isArray(warnings) || warnings.length === 0) return '';
  return `
    <div class="mrs-readiness-banner" role="alert">
      <div class="mrs-readiness-head">
        <strong><i class="fa-solid fa-triangle-exclamation"></i> Quick Check Before You Download (${warnings.length} item${
          warnings.length === 1 ? '' : 's'
        })</strong>
        <button type="button" class="mrs-btn mrs-btn-emerald" id="mrs-download-anyway-btn">
          Download Anyway
        </button>
      </div>
      <ul class="mrs-readiness-list">
        ${warnings
          .map(
            (w) => `
          <li>
            <span>${esc(w.text)}</span>
            ${
              w.qId || w.focusId
                ? `<button type="button" class="mrs-jump-fix-btn" data-mrs-jump-slot="${esc(
                    w.paperSlot || '',
                  )}" data-mrs-jump-q="${esc(w.qId || '')}" data-mrs-jump-el="${esc(w.focusId || '')}">Jump to fix</button>`
                : ''
            }
          </li>`,
          )
          .join('')}
      </ul>
    </div>`;
}

function refreshLiveOutputsOnly(root, st) {
  const analysis = buildReviewAnalysisPayload(st, specCache, mockIndexCache);
  const tabsEl = root.querySelector('#mrs-paper-tabs');
  if (tabsEl) tabsEl.innerHTML = renderPaperTabsHTML(st, analysis);

  const dashEl = root.querySelector('#mrs-dashboard-mount');
  const gpEl = root.querySelector('#mrs-greenpen-mount');
  const sessEl = root.querySelector('#mrs-sessions-mount');
  const shelvesEl = root.querySelector('#mrs-shelves-mount');
  const extraShelvesEl = root.querySelector('#mrs-extra-shelves-mount');
  const { dashboardHtml, greenPenHtml, sessionsHtml, shelvesHtml, extraShelvesHtml } =
    renderDashboardAndShelvesHTML(analysis);
  if (dashEl) dashEl.innerHTML = dashboardHtml;
  if (gpEl && (typeof document === 'undefined' || document.activeElement?.id !== 'mrs-greenpen-input')) {
    gpEl.innerHTML = greenPenHtml;
  }
  if (sessEl) sessEl.innerHTML = sessionsHtml;
  if (shelvesEl) shelvesEl.innerHTML = shelvesHtml;
  if (extraShelvesEl) extraShelvesEl.innerHTML = extraShelvesHtml;

  const readyEl = root.querySelector('#mrs-readiness-mount');
  if (readyEl && readyEl.innerHTML.trim() !== '') {
    readyEl.innerHTML = renderReadinessBannerHTML(analysis.readinessWarnings);
  }
}

function showToast(root, msg) {
  const el = root.querySelector('#mrs-toast-slot');
  if (!el) return;
  el.innerHTML = `<span class="mrs-toast">${esc(msg)}</span>`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    if (el) el.innerHTML = '';
  }, 4200);
}

async function openSpecModal(specId) {
  const opt = OPTION_BY_SPEC_ID.get(specId);
  if (!opt) return;
  document.getElementById('mrs-spec-modal-backdrop')?.remove();
  const backdrop = document.createElement('div');
  backdrop.id = 'mrs-spec-modal-backdrop';
  backdrop.style.cssText =
    'position:fixed;inset:0;background:rgba(15,23,42,0.72);z-index:9999;overflow:auto;padding:24px 12px;';
  backdrop.innerHTML = `
    <div style="max-width:920px;margin:0 auto;position:relative;">
      <button type="button" id="mrs-spec-modal-close" style="position:sticky;top:8px;float:right;z-index:2;background:#0f172a;color:#fff;border:1px solid #475569;border-radius:8px;padding:7px 14px;font-weight:800;cursor:pointer;">Close ✕</button>
      <div id="mrs-spec-modal-body"></div>
    </div>`;
  document.body.appendChild(backdrop);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop || e.target.id === 'mrs-spec-modal-close') {
      backdrop.remove();
    }
  });
  const { initSpecViewer } = await import('./spec_viewer.js');
  initSpecViewer(document.getElementById('mrs-spec-modal-body'), opt.specFile);
}

function applyMockPaperPresetToSlot(st, slot, presetId) {
  st.selectedMockPapers = st.selectedMockPapers || {};
  st.selectedMockPapers[slot] = presetId || '';
  if (!presetId) return;

  const opt = OPTION_BY_CODE.get(st.selectedOptions[slot]);
  const unitMockIndex = opt?.unitId ? mockIndexCache.get(opt.unitId) || null : null;
  const mp = unitMockIndex?.mockPapers?.find((m) => m.id === presetId);
  if (!mp || !mp.slots) return;

  const qDefs = PAPER_QUESTIONS[slot] || [];
  qDefs.forEach((qDef) => {
    let targetQId = '';
    if (mp.slots[qDef.id]) {
      const val = mp.slots[qDef.id];
      if (Array.isArray(val)) {
        const curChoice = st.responses[qDef.id]?.choice || '';
        const idx = curChoice === 'Q6' || curChoice === 'Q4' || curChoice === 'Q2(b)' ? 1 : 0;
        targetQId = val[idx] || val[0] || '';
      } else {
        targetQId = val;
      }
    } else if (qDef.id === 'p2p_q3a' && Array.isArray(mp.slots.p2p_q3_options)) {
      targetQId = mp.slots.p2p_q3_options[0] || '';
    } else if (qDef.id === 'p2p_q3b' && Array.isArray(mp.slots.p2p_q3_options)) {
      targetQId = mp.slots.p2p_q3_options[1] || mp.slots.p2p_q3_options[0] || '';
    }

    if (!targetQId) return;
    const qObj = findQuestionInUnitIndex(unitMockIndex, qDef.slotGroup, targetQId);
    const cur = st.responses[qDef.id] || {};
    const nextKt =
      qDef.ktMode !== 'none' && qDef.ktMode !== 'historic_env' && qObj?.ktId
        ? qObj.ktId
        : cur.ktId || '';
    st.responses[qDef.id] = { ...cur, questionId: targetQId, ktId: nextKt };
  });
}

function syncQuestionCardLiveDOM(root, qDef) {
  if (!qDef) return;
  const qId = qDef.id;
  const card = root.querySelector(`[data-mrs-qcard="${qId}"]`);
  if (!card) return;
  const resp = activeState.responses[qId] || {};
  const rowMax = getRowMaxTotal(qDef);
  const { total } = getRowEnteredTotal(qDef, resp);
  const hasScore = typeof resp.score === 'number' && !Number.isNaN(resp.score);
  const lostMarks = hasScore ? Math.max(0, rowMax - total) : 0;
  const isFullMarks = hasScore && lostMarks === 0;
  const isNearFull = hasScore && lostMarks > 0 && total >= rowMax * 0.75;
  const isPriority = hasScore && total < rowMax * 0.5;
  const showDiag = !isFullMarks || Boolean(resp.expanded) || (resp.reasons?.length || 0) > 0 || Boolean(resp.note);

  card.classList.toggle('is-strong', isFullMarks || isNearFull);
  card.classList.toggle('is-priority', isPriority);

  const badgeSlot = card.querySelector(`[data-mrs-badge-slot="${qId}"]`);
  if (badgeSlot) {
    badgeSlot.innerHTML = buildQuestionBadgeSlotHTML(qDef, hasScore, lostMarks, total, rowMax, showDiag);
  }

  const zeroBtn = card.querySelector(`[data-mrs-zero-blank="${qId}"]`);
  if (zeroBtn) {
    zeroBtn.classList.toggle('is-active', Boolean(resp.notAttempted && resp.score === 0));
  }

  const spagPanel = card.querySelector(`[data-mrs-spag-panel="${qId}"]`);
  if (spagPanel) {
    const showSpag =
      (typeof resp.spagScore === 'number' && resp.spagScore <= 2) || (resp.spagReasons?.length || 0) > 0;
    spagPanel.style.display = showSpag ? 'flex' : 'none';
  }

  const diag = card.querySelector('.mrs-q-diag-body');
  if (diag) {
    diag.style.display = showDiag ? 'flex' : 'none';
  }
}

function handleClueOrNoteTopicSync(root, qId) {
  const qDef = (PAPER_QUESTIONS[activeTabPaper] || []).find((q) => q.id === qId);
  if (!qDef || qDef.ktMode === 'none' || qDef.ktMode === 'historic_env') return;
  const opt = OPTION_BY_CODE.get(activeState.selectedOptions[activeTabPaper]);
  if (!opt) return;
  const specJson = specCache.get(opt.specFile) || null;
  const unitMockIndex = opt.unitId ? mockIndexCache.get(opt.unitId) || null : null;
  const resp = activeState.responses[qId] || {};

  const match = matchClueToTopicAndLessons(
    resp.topicClue || '',
    resp.note || '',
    qDef,
    opt,
    specJson,
    unitMockIndex,
  );

  if (match && !resp.ktId) {
    activeState.responses[qId] = { ...resp, ktId: match.matchedKtId };
    const ktDom = root.querySelector(`[data-mrs-kt="${qId}"]`);
    if (ktDom) ktDom.value = match.matchedKtId;
  }

  const statusSlot = root.querySelector(`[data-mrs-clue-status="${qId}"]`);
  if (statusSlot) {
    statusSlot.innerHTML = renderClueStatusHTML(
      qDef,
      activeState.responses[qId] || {},
      opt,
      specJson,
      unitMockIndex,
    );
  }
}

function renderFullStudio(root, st) {
  const analysis = buildReviewAnalysisPayload(st, specCache, mockIndexCache);
  const { dashboardHtml, greenPenHtml, sessionsHtml, shelvesHtml, extraShelvesHtml } =
    renderDashboardAndShelvesHTML(analysis);

  root.innerHTML = `
    <div class="mrs-wrap">
      <!-- Setup Card -->
      <section class="mrs-card" aria-label="Mock Setup & Revision Habits">
        <div class="mrs-card-head">
          <div>
            <h2 class="mrs-card-title"><i class="fa-solid fa-clipboard-check" style="color:#1d4ed8;"></i> GCSE Mock Review &amp; Revision Builder (for Edexcel 1HI0)</h2>
            <div style="font-size:0.76rem;color:#64748b;margin-top:2px;">Independent diagnostic tool by HistoryStep — not affiliated with or endorsed by Pearson Education Ltd.</div>
          </div>
          <span class="mrs-privacy-pill"><i class="fa-solid fa-shield-halved"></i> Saved only on this device (0 server upload)</span>
        </div>

        <div class="mrs-setup-grid">
          <div class="mrs-field">
            <label class="mrs-label" for="mrs-pupil-name">First Name + Initial</label>
            <input class="mrs-input" id="mrs-pupil-name" type="text" maxlength="60" value="${esc(st.pupilName)}" placeholder="e.g. Sam T" />
            <div class="mrs-name-warn" id="mrs-name-warn" style="display:none;"></div>
          </div>
          <div class="mrs-field">
            <label class="mrs-label" for="mrs-class-name">Class</label>
            <input class="mrs-input" id="mrs-class-name" type="text" maxlength="30" value="${esc(st.className)}" placeholder="e.g. 11Hi1" />
          </div>
          <div class="mrs-field">
            <label class="mrs-label" for="mrs-target-grade">Target Grade (1–9)</label>
            <select class="mrs-select" id="mrs-target-grade">
              <option value="">Not set</option>
              ${[9, 8, 7, 6, 5, 4, 3, 2, 1]
                .map((g) => `<option value="${g}" ${String(st.targetGrade) === String(g) ? 'selected' : ''}>Grade ${g}</option>`)
                .join('')}
            </select>
          </div>
        </div>

        <div class="mrs-paper-picker-grid">
          ${['p1', 'p2b', 'p2p', 'p3']
            .map((slot) => {
              const pMeta = PAPER_META[slot];
              const isSat = Boolean(st.satPapers[slot]);
              return `
                <div class="mrs-paper-pick-box ${isSat ? 'is-sat' : ''}">
                  <div class="mrs-paper-pick-top">
                    <span class="mrs-paper-pick-name">${esc(pMeta.label)} &bull; ${esc(pMeta.subtitle)}</span>
                    <label class="mrs-sat-toggle">
                      <input type="checkbox" data-mrs-sat="${slot}" ${isSat ? 'checked' : ''} />
                      <span>Sat in this mock</span>
                    </label>
                  </div>
                  <select class="mrs-select" data-mrs-paper-opt="${slot}" ${isSat ? '' : 'disabled'}>
                    ${renderPaperSelectOptions(slot, st.selectedOptions[slot])}
                  </select>
                </div>`;
            })
            .join('')}
        </div>

        <div class="mrs-habits-wrap" id="mrs-habits-anchor">
          <div class="mrs-label">How did you mostly revise for this mock? (Tap all that apply)</div>
          <div class="mrs-habits-chips">
            ${REVISION_HABITS.map((h) => {
              const active = st.revisionHabits.includes(h.label);
              return `<button type="button" class="mrs-habit-chip ${h.isWarning ? 'is-warning' : ''} ${
                active ? 'is-active' : ''
              }" data-mrs-habit="${esc(h.label)}">${esc(h.label)}</button>`;
            }).join('')}
          </div>
          <div class="mrs-habit-other-row">
            <input class="mrs-habit-other-input" id="mrs-habit-other" type="text" maxlength="160"
              value="${esc(st.revisionHabitOther || '')}"
              placeholder="Other way I revised (optional — type your own, e.g. flashcards, timeline cards, study group)…"
              aria-label="Other way I revised" />
          </div>
        </div>

        <div class="mrs-setup-actions">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <button type="button" class="mrs-btn" id="mrs-copy-class-link">
              <i class="fa-solid fa-link"></i> Copy Class Setup Link
            </button>
            <span id="mrs-toast-slot"></span>
          </div>
          <button type="button" class="mrs-btn mrs-btn-emerald" id="mrs-download-pdf-top">
            <i class="fa-solid fa-file-pdf"></i> Download My Mock Review (.pdf)
          </button>
        </div>
      </section>

      <!-- Paper Sub-Tabs -->
      <div class="mrs-paper-tabs" id="mrs-paper-tabs" role="tablist" aria-label="Select Mock Paper to Review">
        ${renderPaperTabsHTML(st, analysis)}
      </div>

      <!-- Active Paper Question List -->
      <section class="mrs-card" id="mrs-questions-mount">
        ${renderActivePaperQuestionsHTML(st)}
      </section>

      <!-- Live Score & Grade Dashboard -->
      <section class="mrs-card" id="mrs-dashboard-mount">
        ${dashboardHtml}
      </section>

      <!-- Immediate 15-Minute Green-Pen Fix -->
      <section id="mrs-greenpen-mount">
        ${greenPenHtml}
      </section>

      <!-- Next 3 x 20-Minute Revision Sessions -->
      <section id="mrs-sessions-mount">
        ${sessionsHtml}
      </section>

      <!-- Personalised Revision Plan Shelves -->
      <section class="mrs-shelves-grid" id="mrs-shelves-mount">
        ${shelvesHtml}
      </section>

      <!-- Grade 7-9 Fine-Margin & Evidence-Based Revision Upgrade Shelves -->
      <section class="mrs-extra-shelves-grid" id="mrs-extra-shelves-mount">
        ${extraShelvesHtml}
      </section>

      <!-- Readiness Check Banner -->
      <div id="mrs-readiness-mount"></div>

      <!-- Bottom Export Bar -->
      <div class="mrs-export-bar">
        <div class="mrs-export-copy">
          <h3>Finished Entering Your Mock?</h3>
          <p>Download your personalised PDF dossier with clickable Hub links &amp; upload it to your class Teams / OneDrive assignment.</p>
        </div>
        <div class="mrs-export-btns">
          <button type="button" class="mrs-btn mrs-btn-emerald" id="mrs-download-pdf-bottom">
            <i class="fa-solid fa-file-pdf"></i> Download My Mock Review (.pdf)
          </button>
          <button type="button" class="mrs-btn" id="mrs-print-btn">
            <i class="fa-solid fa-print"></i> Open / Print PDF
          </button>
          <button type="button" class="mrs-btn" id="mrs-download-docx-bottom">
            <i class="fa-solid fa-file-word"></i> Word (.docx)
          </button>
          <button type="button" class="mrs-btn" id="mrs-save-snapshot-btn">
            <i class="fa-solid fa-flag-checkered"></i> Save as Mock 1 &amp; Start New Mock
          </button>
          <button type="button" class="mrs-btn" id="mrs-reset-btn">
            <i class="fa-solid fa-rotate-left"></i> Reset Scores
          </button>
        </div>
      </div>
    </div>
  `;

  bindStudioEvents(root);
}

async function handleExportDownload(root, format = 'pdf', forceBypass = false) {
  lastRequestedExportFormat = format === 'docx' ? 'docx' : 'pdf';
  await ensureSelectedSpecsLoaded(activeState);
  const nameInput = root.querySelector('#mrs-pupil-name');
  const nameWarn = root.querySelector('#mrs-name-warn');
  const trimmedName = String(activeState.pupilName || '').trim();
  const payload = buildReviewAnalysisPayload(activeState, specCache, mockIndexCache);
  const warnings = payload.readinessWarnings || [];
  const readyMount = root.querySelector('#mrs-readiness-mount');

  if (!forceBypass && warnings.length > 0) {
    if (readyMount) {
      readyMount.innerHTML = renderReadinessBannerHTML(warnings);
      readyMount.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    if (!trimmedName && !warnedMissingName) {
      warnedMissingName = true;
      if (nameInput) nameInput.classList.add('is-needs-attention');
      if (nameWarn) {
        nameWarn.textContent = 'Add your First Name + Initial above so your teacher knows whose file this is.';
        nameWarn.style.display = 'block';
      }
    }
    showToast(root, `Check ${warnings.length} quick item${warnings.length === 1 ? '' : 's'} below — or click "Download Anyway".`);
    return;
  }

  if (readyMount) readyMount.innerHTML = '';
  if (nameInput) nameInput.classList.remove('is-needs-attention');
  if (nameWarn) nameWarn.style.display = 'none';

  saveState();
  const safeClass = (activeState.className || '')
    .replace(/[^a-z0-9]+/gi, '_')
    .replace(/^_+|_+$/g, '');
  const safeName =
    (activeState.pupilName || 'Pupil').replace(/[^a-z0-9]+/gi, '_').replace(/^_+|_+$/g, '') || 'Pupil';
  const datePart = new Date().toISOString().slice(0, 10);

  let blob;
  let ext = 'pdf';
  if (lastRequestedExportFormat === 'docx') {
    blob = buildMockReviewDocxBlob(payload);
    ext = 'docx';
  } else {
    const { buildMockReviewPdfBlob } = await loadPdfBuilder();
    blob = await buildMockReviewPdfBlob(payload);
    ext = 'pdf';
  }
  const filename = `Mock_Review_${safeClass ? `${safeClass}_` : ''}${safeName}_${datePart}.${ext}`;

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  showToast(
    root,
    `Downloaded ${filename} — upload it to your class Teams / OneDrive assignment (or attach to email).`,
  );
}

async function handlePrintPdf(root) {
  await ensureSelectedSpecsLoaded(activeState);
  saveState();
  const payload = buildReviewAnalysisPayload(activeState, specCache, mockIndexCache);
  const { buildMockReviewPdfBlob } = await loadPdfBuilder();
  const blob = await buildMockReviewPdfBlob(payload);
  const url = URL.createObjectURL(blob);
  const win = window.open(url, '_blank');
  if (!win) {
    const safeName =
      (activeState.pupilName || 'Pupil').replace(/[^a-z0-9]+/gi, '_').replace(/^_+|_+$/g, '') || 'Pupil';
    const a = document.createElement('a');
    a.href = url;
    a.download = `Mock_Review_${safeName}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

function bindStudioEvents(root) {
  if (root.__mrsEventsBound) return;
  root.__mrsEventsBound = true;

  // Single delegated change handler
  root.addEventListener('change', async (e) => {
    if (e.target.id === 'mrs-target-grade') {
      activeState.targetGrade = e.target.value;
      saveState();
      refreshLiveOutputsOnly(root, activeState);
      return;
    }

    const satCb = e.target.closest('[data-mrs-sat]');
    if (satCb) {
      const slot = satCb.getAttribute('data-mrs-sat');
      activeState.satPapers[slot] = satCb.checked;
      if (!Object.values(activeState.satPapers).some(Boolean)) {
        activeState.satPapers[slot] = true;
        satCb.checked = true;
        showToast(root, 'Keep at least one paper ticked.');
        return;
      }
      saveState();
      renderFullStudio(root, activeState);
      return;
    }

    const optSel = e.target.closest('[data-mrs-paper-opt]');
    if (optSel) {
      const slot = optSel.getAttribute('data-mrs-paper-opt');
      activeState.selectedOptions[slot] = optSel.value;
      if (activeState.selectedMockPapers) {
        activeState.selectedMockPapers[slot] = '';
      }
      saveState();
      await ensureSelectedSpecsLoaded(activeState);
      renderFullStudio(root, activeState);
      return;
    }

    const mockPresetSel = e.target.closest('[data-mrs-mock-preset]');
    if (mockPresetSel) {
      const slot = mockPresetSel.getAttribute('data-mrs-mock-preset');
      applyMockPaperPresetToSlot(activeState, slot, mockPresetSel.value);
      saveState();
      const qMount = root.querySelector('#mrs-questions-mount');
      if (qMount) qMount.innerHTML = renderActivePaperQuestionsHTML(activeState);
      refreshLiveOutputsOnly(root, activeState);
      return;
    }

    const qSel = e.target.closest('[data-mrs-qselect]');
    if (qSel) {
      const qId = qSel.getAttribute('data-mrs-qselect');
      const val = qSel.value;
      const cur = activeState.responses[qId] || {};
      const qDef = (PAPER_QUESTIONS[activeTabPaper] || []).find((q) => q.id === qId);
      const opt = OPTION_BY_CODE.get(activeState.selectedOptions[activeTabPaper]);
      const unitMockIndex = opt?.unitId ? mockIndexCache.get(opt.unitId) || null : null;
      const qObj = val && val !== '__other__' ? findQuestionInUnitIndex(unitMockIndex, qDef?.slotGroup, val) : null;
      const nextKt =
        qDef && qDef.ktMode !== 'none' && qDef.ktMode !== 'historic_env' && qObj?.ktId
          ? qObj.ktId
          : cur.ktId || '';
      activeState.responses[qId] = { ...cur, questionId: val, ktId: nextKt };
      if (nextKt) {
        const ktDom = root.querySelector(`[data-mrs-kt="${qId}"]`);
        if (ktDom) ktDom.value = nextKt;
      }
      saveState();
      refreshLiveOutputsOnly(root, activeState);
      return;
    }

    const ktSel = e.target.closest('[data-mrs-kt]');
    if (ktSel) {
      const qId = ktSel.getAttribute('data-mrs-kt');
      activeState.responses[qId] = { ...(activeState.responses[qId] || {}), ktId: ktSel.value };
      handleClueOrNoteTopicSync(root, qId);
      saveState();
      refreshLiveOutputsOnly(root, activeState);
      return;
    }

    const spagReasonCb = e.target.closest('[data-mrs-spag-reason]');
    if (spagReasonCb) {
      const qId = spagReasonCb.getAttribute('data-mrs-spag-reason');
      const val = spagReasonCb.value;
      const cur = activeState.responses[qId] || {};
      const list = new Set(Array.isArray(cur.spagReasons) ? cur.spagReasons : []);
      if (spagReasonCb.checked) list.add(val);
      else list.delete(val);
      activeState.responses[qId] = { ...cur, spagReasons: [...list] };
      spagReasonCb.closest('.mrs-reason-item')?.classList.toggle('is-checked', spagReasonCb.checked);
      saveState();
      refreshLiveOutputsOnly(root, activeState);
      return;
    }

    const reasonCb = e.target.closest('[data-mrs-reason]');
    if (reasonCb) {
      const qId = reasonCb.getAttribute('data-mrs-reason');
      const val = reasonCb.value;
      const cur = activeState.responses[qId] || {};
      const list = new Set(Array.isArray(cur.reasons) ? cur.reasons : []);
      if (reasonCb.checked) list.add(val);
      else list.delete(val);
      activeState.responses[qId] = { ...cur, reasons: [...list] };
      reasonCb.closest('.mrs-reason-item')?.classList.toggle('is-checked', reasonCb.checked);
      saveState();
      refreshLiveOutputsOnly(root, activeState);
    }
  });

  // Single delegated input handler (never re-renders active inputs)
  root.addEventListener('input', (e) => {
    if (e.target.id === 'mrs-pupil-name') {
      activeState.pupilName = e.target.value;
      warnedMissingName = false;
      e.target.classList.remove('is-needs-attention');
      const nameWarn = root.querySelector('#mrs-name-warn');
      if (nameWarn) nameWarn.style.display = 'none';
      saveState();
      return;
    }

    if (e.target.id === 'mrs-class-name') {
      activeState.className = e.target.value;
      saveState();
      return;
    }

    if (e.target.id === 'mrs-habit-other') {
      activeState.revisionHabitOther = e.target.value;
      saveState();
      refreshLiveOutputsOnly(root, activeState);
      return;
    }

    if (e.target.id === 'mrs-greenpen-input') {
      activeState.greenPenFix = {
        ...(activeState.greenPenFix || {}),
        response: e.target.value,
      };
      saveState();
      const wcEl = root.querySelector('#mrs-greenpen-wc');
      if (wcEl) {
        const wc = String(e.target.value || '')
          .trim()
          .split(/\s+/)
          .filter(Boolean).length;
        wcEl.textContent = `${wc} word${wc === 1 ? '' : 's'}`;
      }
      return;
    }

    const scoreInp = e.target.closest('[data-mrs-score]');
    if (scoreInp) {
      const qId = scoreInp.getAttribute('data-mrs-score');
      const qDef = (PAPER_QUESTIONS[activeTabPaper] || []).find((q) => q.id === qId);
      const rawStr = scoreInp.value.trim();
      let val = rawStr === '' ? null : Number(rawStr);
      if (val !== null && qDef) {
        if (Number.isNaN(val) || val < 0) val = 0;
        if (val > qDef.maxMarks) {
          val = qDef.maxMarks;
          scoreInp.value = String(val);
        }
      }
      const cur = activeState.responses[qId] || {};
      activeState.responses[qId] = {
        ...cur,
        score: val,
        notAttempted: val === 0 ? Boolean(cur.notAttempted) : false,
      };
      saveState();
      syncQuestionCardLiveDOM(root, qDef);
      refreshLiveOutputsOnly(root, activeState);
      return;
    }

    const spagInp = e.target.closest('[data-mrs-spag]');
    if (spagInp) {
      const qId = spagInp.getAttribute('data-mrs-spag');
      const qDef = (PAPER_QUESTIONS[activeTabPaper] || []).find((q) => q.id === qId);
      const maxS = qDef?.spagMax || 4;
      const rawStr = spagInp.value.trim();
      let val = rawStr === '' ? null : Number(rawStr);
      if (val !== null) {
        if (Number.isNaN(val) || val < 0) val = 0;
        if (val > maxS) {
          val = maxS;
          spagInp.value = String(val);
        }
      }
      activeState.responses[qId] = { ...(activeState.responses[qId] || {}), spagScore: val };
      saveState();
      syncQuestionCardLiveDOM(root, qDef);
      refreshLiveOutputsOnly(root, activeState);
      return;
    }

    const clueInp = e.target.closest('[data-mrs-clue]');
    if (clueInp) {
      const qId = clueInp.getAttribute('data-mrs-clue');
      activeState.responses[qId] = { ...(activeState.responses[qId] || {}), topicClue: clueInp.value };
      handleClueOrNoteTopicSync(root, qId);
      saveState();
      refreshLiveOutputsOnly(root, activeState);
      return;
    }

    const noteInp = e.target.closest('[data-mrs-note]');
    if (noteInp) {
      const qId = noteInp.getAttribute('data-mrs-note');
      activeState.responses[qId] = { ...(activeState.responses[qId] || {}), note: noteInp.value };
      handleClueOrNoteTopicSync(root, qId);
      saveState();
      refreshLiveOutputsOnly(root, activeState);
    }
  });

  // Single delegated click handler for buttons, tabs, habits, choice pills, collapse toggle, and Hub navigation links
  root.addEventListener('click', async (e) => {
    if (e.target.closest('#mrs-copy-class-link')) {
      const url = buildClassShareUrl(activeState);
      try {
        await navigator.clipboard.writeText(url);
        showToast(root, 'Copied 1-click Class Setup Link!');
      } catch (_) {
        window.prompt('Copy this 1-click Class Setup Link:', url);
      }
      return;
    }

    if (e.target.closest('#mrs-download-pdf-top') || e.target.closest('#mrs-download-pdf-bottom')) {
      handleExportDownload(root, 'pdf', false);
      return;
    }

    if (e.target.closest('#mrs-download-docx-bottom')) {
      handleExportDownload(root, 'docx', false);
      return;
    }

    if (e.target.closest('#mrs-download-anyway-btn')) {
      handleExportDownload(root, lastRequestedExportFormat, true);
      return;
    }

    if (e.target.closest('#mrs-print-btn')) {
      handlePrintPdf(root);
      return;
    }

    if (e.target.closest('#mrs-save-snapshot-btn')) {
      const payload = buildReviewAnalysisPayload(activeState, specCache, mockIndexCache);
      if (payload.summary.enteredQuestionsCount === 0) {
        showToast(root, 'Enter at least one question mark before saving a snapshot.');
        return;
      }
      if (!window.confirm('Save your current mock total for comparison and clear scores to enter a new mock?')) {
        return;
      }
      activeState.previousSnapshot = {
        dateLabel: payload.dateLabel,
        totalScore: payload.summary.totalScore,
        totalMax: payload.summary.totalMax,
        overallPct: payload.summary.overallPct,
        indicativeGrade: payload.summary.indicativeGrade,
      };
      activeState.responses = {};
      activeState.greenPenFix = { targetQId: '', response: '', completed: false };
      activeState.sessionChecks = [false, false, false];
      activeState.xpAwardedSession = '';
      activeState.selectedMockPapers = { p1: '', p2b: '', p2p: '', p3: '' };
      saveState();
      renderFullStudio(root, activeState);
      showToast(root, `Saved ${activeState.previousSnapshot.totalScore}/${activeState.previousSnapshot.totalMax} (Grade ${activeState.previousSnapshot.indicativeGrade}) for Mock 2 comparison.`);
      return;
    }

    if (e.target.closest('#mrs-reset-btn')) {
      if (!window.confirm('Clear all entered marks, ticked reasons, and notes?')) return;
      activeState.responses = {};
      activeState.revisionHabits = [];
      activeState.revisionHabitOther = '';
      activeState.greenPenFix = { targetQId: '', response: '', completed: false };
      activeState.sessionChecks = [false, false, false];
      activeState.selectedMockPapers = { p1: '', p2b: '', p2p: '', p3: '' };
      saveState();
      renderFullStudio(root, activeState);
      return;
    }

    const zeroBtn = e.target.closest('[data-mrs-zero-blank]');
    if (zeroBtn) {
      const qId = zeroBtn.getAttribute('data-mrs-zero-blank');
      const qDef = (PAPER_QUESTIONS[activeTabPaper] || []).find((q) => q.id === qId);
      if (!qDef) return;
      const cur = activeState.responses[qId] || {};
      const togglingOff = Boolean(cur.notAttempted && cur.score === 0);
      const reasons = new Set(Array.isArray(cur.reasons) ? cur.reasons : []);

      if (togglingOff) {
        if (qDef.blankReasonId) reasons.delete(qDef.blankReasonId);
        activeState.responses[qId] = {
          ...cur,
          score: null,
          ...(qDef.spagMax ? { spagScore: null } : {}),
          notAttempted: false,
          reasons: [...reasons],
        };
      } else {
        if (qDef.blankReasonId) reasons.add(qDef.blankReasonId);
        activeState.responses[qId] = {
          ...cur,
          score: 0,
          ...(qDef.spagMax ? { spagScore: 0 } : {}),
          notAttempted: true,
          reasons: [...reasons],
        };
      }

      const card = root.querySelector(`[data-mrs-qcard="${qId}"]`);
      if (card) {
        const sInp = card.querySelector(`[data-mrs-score="${qId}"]`);
        if (sInp) sInp.value = togglingOff ? '' : '0';
        const spInp = card.querySelector(`[data-mrs-spag="${qId}"]`);
        if (spInp) spInp.value = togglingOff ? '' : '0';
        if (qDef.blankReasonId) {
          const cb = card.querySelector(`[data-mrs-reason="${qId}"][value="${qDef.blankReasonId}"]`);
          if (cb) {
            cb.checked = !togglingOff;
            cb.closest('.mrs-reason-item')?.classList.toggle('is-checked', !togglingOff);
          }
        }
      }
      saveState();
      syncQuestionCardLiveDOM(root, qDef);
      refreshLiveOutputsOnly(root, activeState);
      return;
    }

    const applyKtBtn = e.target.closest('[data-mrs-apply-kt]');
    if (applyKtBtn) {
      const qId = applyKtBtn.getAttribute('data-mrs-apply-kt');
      const nextKt = applyKtBtn.getAttribute('data-kt-val') || '';
      if (qId && nextKt) {
        activeState.responses[qId] = { ...(activeState.responses[qId] || {}), ktId: nextKt };
        const ktDom = root.querySelector(`[data-mrs-kt="${qId}"]`);
        if (ktDom) ktDom.value = nextKt;
        handleClueOrNoteTopicSync(root, qId);
        saveState();
        refreshLiveOutputsOnly(root, activeState);
      }
      return;
    }

    const presetQBtn = e.target.closest('[data-mrs-preset-q]');
    if (presetQBtn) {
      const qId = presetQBtn.getAttribute('data-mrs-preset-q');
      const targetQId = presetQBtn.getAttribute('data-qid') || '';
      const choiceSync = presetQBtn.getAttribute('data-choice-sync') || '';
      const qDef = (PAPER_QUESTIONS[activeTabPaper] || []).find((q) => q.id === qId);
      const opt = OPTION_BY_CODE.get(activeState.selectedOptions[activeTabPaper]);
      const unitMockIndex = opt?.unitId ? mockIndexCache.get(opt.unitId) || null : null;
      const qObj = findQuestionInUnitIndex(unitMockIndex, qDef?.slotGroup, targetQId);
      const cur = activeState.responses[qId] || {};
      activeState.responses[qId] = {
        ...cur,
        questionId: targetQId,
        ...(choiceSync ? { choice: choiceSync } : {}),
        ...(qDef && qDef.ktMode !== 'none' && qDef.ktMode !== 'historic_env' && qObj?.ktId ? { ktId: qObj.ktId } : {}),
      };
      saveState();
      const qMount = root.querySelector('#mrs-questions-mount');
      if (qMount) qMount.innerHTML = renderActivePaperQuestionsHTML(activeState);
      refreshLiveOutputsOnly(root, activeState);
      return;
    }

    if (e.target.closest('#mrs-greenpen-done-btn')) {
      const payload = buildReviewAnalysisPayload(activeState, specCache, mockIndexCache);
      const nextDone = !Boolean(activeState.greenPenFix?.completed);
      activeState.greenPenFix = {
        ...(activeState.greenPenFix || {}),
        targetQId: payload.greenPenFix?.prompt?.targetQId || activeState.greenPenFix?.targetQId || '',
        completed: nextDone,
      };
      if (nextDone && typeof window !== 'undefined' && !activeState.xpAwardedSession) {
        const todayIso = new Date().toISOString().slice(0, 10);
        activeState.xpAwardedSession = todayIso;
        try {
          const { awardXp } = await import('./mobile_gamification.js');
          const primaryOpt = ['p1', 'p2b', 'p2p', 'p3']
            .filter((s) => activeState.satPapers[s])
            .map((s) => OPTION_BY_CODE.get(activeState.selectedOptions[s]))
            .find((o) => o?.unitId);
          awardXp({
            amount: 25,
            source: 'mock_review_greenpen',
            unitId: primaryOpt?.unitId || 'gcse',
          });
        } catch (_) {}
        showToast(root, 'Green-Pen Fix completed! +25 Study XP awarded.');
      }
      saveState();
      const gpEl = root.querySelector('#mrs-greenpen-mount');
      if (gpEl) {
        const refreshed = buildReviewAnalysisPayload(activeState, specCache, mockIndexCache);
        gpEl.innerHTML = renderDashboardAndShelvesHTML(refreshed).greenPenHtml;
      }
      return;
    }

    const sessBtn = e.target.closest('[data-mrs-session-check]');
    if (sessBtn) {
      const idx = Number(sessBtn.getAttribute('data-mrs-session-check'));
      if (!Number.isNaN(idx) && idx >= 0 && idx < 3) {
        const nextChecks = Array.isArray(activeState.sessionChecks) ? [...activeState.sessionChecks] : [false, false, false];
        nextChecks[idx] = !nextChecks[idx];
        activeState.sessionChecks = nextChecks;
        saveState();
        refreshLiveOutputsOnly(root, activeState);
      }
      return;
    }

    const jumpBtn = e.target.closest('[data-mrs-jump-slot], [data-mrs-jump-el]');
    if (jumpBtn) {
      const targetSlot = jumpBtn.getAttribute('data-mrs-jump-slot');
      const targetQId = jumpBtn.getAttribute('data-mrs-jump-q');
      const targetElId = jumpBtn.getAttribute('data-mrs-jump-el');
      if (targetSlot && targetSlot !== activeTabPaper) {
        activeTabPaper = targetSlot;
        const qMount = root.querySelector('#mrs-questions-mount');
        if (qMount) qMount.innerHTML = renderActivePaperQuestionsHTML(activeState);
        const analysis = buildReviewAnalysisPayload(activeState, specCache, mockIndexCache);
        const tabsEl = root.querySelector('#mrs-paper-tabs');
        if (tabsEl) tabsEl.innerHTML = renderPaperTabsHTML(activeState, analysis);
      }
      const targetNode = targetQId
        ? root.querySelector(`[data-mrs-qcard="${targetQId}"]`)
        : targetElId
          ? root.querySelector(`#${targetElId}`)
          : null;
      if (targetNode) {
        targetNode.scrollIntoView({ behavior: 'smooth', block: 'center' });
        const focusTarget = targetNode.querySelector('input, select') || targetNode;
        if (typeof focusTarget.focus === 'function') focusTarget.focus({ preventScroll: true });
      }
      return;
    }

    const habitBtn = e.target.closest('[data-mrs-habit]');
    if (habitBtn) {
      const label = habitBtn.getAttribute('data-mrs-habit');
      const set = new Set(activeState.revisionHabits || []);
      if (set.has(label)) set.delete(label);
      else set.add(label);
      activeState.revisionHabits = [...set];
      habitBtn.classList.toggle('is-active', set.has(label));
      saveState();
      refreshLiveOutputsOnly(root, activeState);
      return;
    }

    const paperTabBtn = e.target.closest('[data-mrs-paper-tab]');
    if (paperTabBtn) {
      activeTabPaper = paperTabBtn.getAttribute('data-mrs-paper-tab') || 'p1';
      const qMount = root.querySelector('#mrs-questions-mount');
      if (qMount) qMount.innerHTML = renderActivePaperQuestionsHTML(activeState);
      const analysis = buildReviewAnalysisPayload(activeState, specCache, mockIndexCache);
      const tabsEl = root.querySelector('#mrs-paper-tabs');
      if (tabsEl) tabsEl.innerHTML = renderPaperTabsHTML(activeState, analysis);
      return;
    }

    const nextPaperBtn = e.target.closest('[data-mrs-next-paper]');
    if (nextPaperBtn) {
      activeTabPaper = nextPaperBtn.getAttribute('data-mrs-next-paper') || 'p1';
      const qMount = root.querySelector('#mrs-questions-mount');
      if (qMount) qMount.innerHTML = renderActivePaperQuestionsHTML(activeState);
      const analysis = buildReviewAnalysisPayload(activeState, specCache, mockIndexCache);
      const tabsEl = root.querySelector('#mrs-paper-tabs');
      if (tabsEl) {
        tabsEl.innerHTML = renderPaperTabsHTML(activeState, analysis);
        tabsEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return;
    }

    const choiceBtn = e.target.closest('[data-mrs-choice]');
    if (choiceBtn) {
      const qId = choiceBtn.getAttribute('data-mrs-choice');
      const val = choiceBtn.getAttribute('data-choice-val');
      const cur = activeState.responses[qId] || {};
      const nextChoice = cur.choice === val ? '' : val;
      activeState.responses[qId] = { ...cur, choice: nextChoice };
      if (activeState.selectedMockPapers?.[activeTabPaper]) {
        applyMockPaperPresetToSlot(activeState, activeTabPaper, activeState.selectedMockPapers[activeTabPaper]);
      }
      saveState();
      const qMount = root.querySelector('#mrs-questions-mount');
      if (qMount) qMount.innerHTML = renderActivePaperQuestionsHTML(activeState);
      refreshLiveOutputsOnly(root, activeState);
      return;
    }

    const diagBtn = e.target.closest('[data-mrs-toggle-diag]');
    if (diagBtn) {
      const qId = diagBtn.getAttribute('data-mrs-toggle-diag');
      const cur = activeState.responses[qId] || {};
      activeState.responses[qId] = { ...cur, expanded: !cur.expanded };
      saveState();
      const qMount = root.querySelector('#mrs-questions-mount');
      if (qMount) qMount.innerHTML = renderActivePaperQuestionsHTML(activeState);
      return;
    }

    const navLink = e.target.closest('[data-mrs-nav]');
    if (navLink) {
      const action = navLink.getAttribute('data-mrs-nav');
      const unitId = navLink.getAttribute('data-unit-id');
      const slotId = navLink.getAttribute('data-slot-id');
      const specId = navLink.getAttribute('data-spec-id');
      const lessonIdxAttr = navLink.getAttribute('data-lesson-index');
      const blockIdxAttr = navLink.getAttribute('data-block-index');
      const qNumAttr = navLink.getAttribute('data-question-num');
      if (action === 'open-spec' && specId) {
        e.preventDefault();
        openSpecModal(specId);
        return;
      }
      if (typeof window !== 'undefined' && typeof window.switchView === 'function' && unitId) {
        e.preventDefault();
        if (action === 'lesson-block' && lessonIdxAttr !== '' && blockIdxAttr !== '') {
          window.switchView('lessons', unitId, false, {
            lessonIndex: Number(lessonIdxAttr),
            blockIndex: Number(blockIdxAttr),
          });
        } else if (action === 'lesson' && lessonIdxAttr !== '') {
          window.switchView('lessons', unitId, false, {
            lessonIndex: Number(lessonIdxAttr),
          });
        } else if (action === 'wagoll' && lessonIdxAttr !== '' && qNumAttr !== '') {
          window.switchView('exam-trainer', unitId, false, {
            lessonIndex: Number(lessonIdxAttr),
            questionNum: Number(qNumAttr),
          });
        } else if (action === 'lessons') {
          window.switchView('lessons', unitId);
        } else if (action === 'interactive') {
          window.switchView('interactive', unitId);
        } else if (action === 'spec') {
          window.switchView('mock-exams', unitId, false, { initialTab: 'spec' });
        } else if (action === 'mock-questions') {
          window.switchView('mock-exams', unitId, false, { initialTab: 'questions' });
        } else if (action === 'slot') {
          window.switchView('mock-exams', unitId, false, {
            initialTab: 'questions',
            slotId: slotId || null,
          });
        }
      }
    }
  });
}

export async function renderMockReviewStudio(mountId = 'ehub-review-mount', options = {}) {
  activeMountId = mountId;
  const root = typeof document !== 'undefined' ? document.getElementById(mountId) : null;
  if (!root) return;

  activeState = loadSavedState();
  const prevSelectedMockPapers = { ...(activeState.selectedMockPapers || {}) };
  const urlParams =
    options.urlParams ||
    (typeof window !== 'undefined' ? new URLSearchParams(window.location.search || '') : null);
  const explicitMpSlots = applyUrlOverrides(activeState, urlParams);
  if (explicitMpSlots.size > 0) {
    activeTabPaper = ['p1', 'p2b', 'p2p', 'p3'].find((s) => explicitMpSlots.has(s)) || activeTabPaper;
  }

  root.innerHTML = `<div class="mrs-card" style="text-align:center;padding:28px;color:#475569;font-weight:700;">Loading Edexcel 1HI0 Specifications…</div>`;
  await ensureSelectedSpecsLoaded(activeState);

  ['p1', 'p2b', 'p2p', 'p3'].forEach((slot) => {
    const mpId = activeState.selectedMockPapers?.[slot];
    const prevMpId = prevSelectedMockPapers[slot] || '';
    const wasExplicit = explicitMpSlots.has(slot);
    if (mpId) {
      const anyPicked = (PAPER_QUESTIONS[slot] || []).some((q) => activeState.responses[q.id]?.questionId);
      if (!anyPicked || (wasExplicit && prevMpId !== mpId)) {
        if (wasExplicit && prevMpId && prevMpId !== mpId) {
          (PAPER_QUESTIONS[slot] || []).forEach((q) => {
            const cur = activeState.responses[q.id] || {};
            activeState.responses[q.id] = {
              ...cur,
              score: null,
              spagScore: null,
              reasons: [],
              spagReasons: [],
              notAttempted: false,
              note: '',
              choice: '',
            };
          });
        }
        applyMockPaperPresetToSlot(activeState, slot, mpId);
      }
    }
  });

  saveState();
  renderFullStudio(root, activeState);

  const specParam = urlParams?.get('spec');
  if (specParam && OPTION_BY_SPEC_ID.has(specParam)) {
    openSpecModal(specParam);
  }
}
