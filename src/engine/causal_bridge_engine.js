/**
 * Causal Bridge Lab — Pure Deterministic Engine (Zero DOM / Zero LLM)
 *
 * Consumes `data/timelines/*.json` directly to power:
 *  - Step 1: Anchor & Sequence (4-chunk working-memory cap: 2 locked anchors + 2 movable cards)
 *  - Step 2: Build the Causal Bridge (verified `bridgeToNext` vs sequence-only vs misplaced mechanism + precise causal verbs)
 *  - Step 3: Beat the Stimulus Cap (Rung 3 Exam Mode: missing third milestone linking 2 Exam Stimulus Points)
 *  - Deterministic "Claim -> Complicate" diagnostics & Reflective Study Mode (`sensitivityTier`)
 */

export const CAUSAL_BRIDGE_SENSITIVITY_BY_UNIT = {
  weimar_nazi_germany: 'atrocity',
  aqa_germany: 'atrocity',
  the_shoah: 'atrocity',
  american_west: 'sensitive',
  spain_new_world: 'sensitive',
  british_america: 'sensitive',
  cme_new: 'sensitive',
  russia_soviet_union: 'sensitive',
  maos_china: 'sensitive',
};

export function getSensitivityTier(unitId = '') {
  const key = String(unitId || '').trim().toLowerCase();
  return CAUSAL_BRIDGE_SENSITIVITY_BY_UNIT[key] || 'standard';
}

export const CAUSAL_BRIDGE_PILOT_COURSES = [
  {
    unitId: 'gcse_cold_war',
    title: 'Superpower Relations and the Cold War, 1941–91',
    board: 'Edexcel 1HI0',
    examTag: 'Edexcel P2P Q2 · 8m Narrative',
    pathway: 'Edexcel Paper 2P',
    sensitivityTier: 'standard',
    summary: 'Break the Level 2 ceiling across Cold War Origins, Crises, and the End of the Cold War.',
    defaultRoundId: 'gcse_cold_war::kt1',
  },
  {
    unitId: 'american_west',
    title: 'The American West, c1835–c1895',
    board: 'Edexcel 1HI0',
    examTag: 'Edexcel P2P Q2 · 8m Narrative',
    pathway: 'Edexcel Paper 2P',
    sensitivityTier: 'sensitive',
    summary: 'Connect treaties, Plains settlement, and cattle/conflict turning points in Reflective Study Mode.',
    defaultRoundId: 'american_west::kt1',
  },
  {
    unitId: 'aqa_conflict_interwar',
    title: 'Conflict and Tension: The Inter-War Years, 1918–1939',
    board: 'AQA 8145',
    examTag: 'AQA P1B Q3 · 8m Account',
    pathway: 'AQA Paper 1B',
    sensitivityTier: 'standard',
    summary: 'Escape the AQA Description Trap by linking Versailles, League crises, and 1930s aggression.',
    defaultRoundId: 'aqa_conflict_interwar::kt1',
  },
  {
    unitId: 'edexcel_medicine',
    title: 'Medicine in Britain, c1250–Present & The Western Front',
    board: 'Edexcel 1HI0',
    examTag: 'Edexcel P1 · Causal Change',
    pathway: 'Thematic Medicine & Health',
    sensitivityTier: 'standard',
    summary: 'Trace how Renaissance, Industrial, and Modern medical breakthroughs enabled the next shift.',
    defaultRoundId: 'edexcel_medicine::kt1',
  },
  {
    unitId: 'aqa_health_people',
    title: 'Britain: Health and the People, c1000 to the Present Day',
    board: 'AQA 8145',
    examTag: 'AQA P2A · Causal Change',
    pathway: 'Thematic Medicine & Health',
    sensitivityTier: 'standard',
    summary: 'Link medical ideas, surgery, and public health across four longitudinal eras without era drift.',
    defaultRoundId: 'aqa_health_people::kt1',
  },
  {
    unitId: 'weimar_nazi_germany',
    title: 'Weimar and Nazi Germany, 1918–39',
    board: 'Edexcel 1HI0',
    examTag: 'Edexcel P3 · Causal Escalation',
    pathway: 'Reflective Study Validation',
    sensitivityTier: 'atrocity',
    summary: 'Untimed, unranked Reflective Study Mode tracing institutional and human choices from 1918 to 1939.',
    defaultRoundId: 'weimar_nazi_germany::kt1',
  },
];

const PILOT_BY_UNIT = new Map(CAUSAL_BRIDGE_PILOT_COURSES.map((c) => [c.unitId, c]));

export const CAUSAL_BRIDGE_ALL_GCSE_UNITS = [
  { unitId: 'gcse_cold_war', title: 'Superpower Relations and the Cold War, 1941–91', board: 'Edexcel', examTag: 'Paper 2P Q2 Narrative' },
  { unitId: 'american_west', title: 'The American West, c1835–c1895', board: 'Edexcel', examTag: 'Paper 2P Q2 Narrative' },
  { unitId: 'spain_new_world', title: 'Spain and the ‘New World’, c1490–c1555', board: 'Edexcel', examTag: 'Paper 2P Q2 Narrative' },
  { unitId: 'british_america', title: 'British America, 1713–83: empire and revolution', board: 'Edexcel', examTag: 'Paper 2P Q2 Narrative' },
  { unitId: 'aqa_conflict_interwar', title: 'Conflict and Tension: The Inter-War Years, 1918–1939', board: 'AQA', examTag: 'Paper 1B Q3 Account' },
  { unitId: 'edexcel_medicine', title: 'Medicine in Britain, c1250–Present', board: 'Edexcel', examTag: 'Paper 1 Thematic' },
  { unitId: 'aqa_health_people', title: 'Britain: Health and the People, c1000–Present', board: 'AQA', examTag: 'Paper 2A Thematic' },
  { unitId: 'weimar_nazi_germany', title: 'Weimar and Nazi Germany, 1918–39', board: 'Edexcel', examTag: 'Paper 3 Depth' },
  { unitId: 'anglo_saxon_norman', title: 'Anglo-Saxon and Norman England, c1060–88', board: 'Edexcel', examTag: 'Paper 2B Depth' },
  { unitId: 'eee', title: 'Early Elizabethan England, 1558–88', board: 'Edexcel', examTag: 'Paper 2B Depth' },
  { unitId: 'henry_viii_ministers', title: 'Henry VIII and his Ministers, 1509–40', board: 'Edexcel', examTag: 'Paper 2B Depth' },
  { unitId: 'richard_and_john', title: 'King Richard I & King John, 1189–1216', board: 'Edexcel', examTag: 'Paper 2B Depth' },
  { unitId: 'cme_new', title: 'Conflict in the Middle East, 1945–1995', board: 'Edexcel', examTag: 'Paper 2P Narrative' },
  { unitId: 'crime_punishment', title: 'Crime and Punishment in Britain, c1000–Present', board: 'Edexcel', examTag: 'Paper 1 Thematic' },
  { unitId: 'migrants_britain', title: 'Migrants in Britain, c800–Present', board: 'Edexcel', examTag: 'Paper 1 Thematic' },
  { unitId: 'warfare_british_society', title: 'Warfare and British Society, c1250–Present', board: 'Edexcel', examTag: 'Paper 1 Thematic' },
  { unitId: 'russia_soviet_union', title: 'Russia and the Soviet Union, 1917–41', board: 'Edexcel', examTag: 'Paper 3 Depth' },
  { unitId: 'maos_china', title: "Mao's China, 1945–76", board: 'Edexcel', examTag: 'Paper 3 Depth' },
  { unitId: 'usa', title: 'The USA, 1954–75: Conflict at Home and Abroad', board: 'Edexcel', examTag: 'Paper 3 Depth' },
  { unitId: 'aqa_america_opportunity', title: 'America, 1920–1973: Opportunity and Inequality', board: 'AQA', examTag: 'Paper 1A Period' },
  { unitId: 'aqa_germany', title: 'Germany, 1890–1945: Democracy and Dictatorship', board: 'AQA', examTag: 'Paper 1A Period' },
  { unitId: 'aqa_conflict_ww1', title: 'Conflict and Tension: First World War, 1894–1918', board: 'AQA', examTag: 'Paper 1B Q3 Account' },
  { unitId: 'aqa_cold_war', title: 'Conflict and Tension between East and West, 1945–1972', board: 'AQA', examTag: 'Paper 1B Q3 Account' },
  { unitId: 'aqa_conflict_asia', title: 'Conflict and Tension in Asia, 1950–1975', board: 'AQA', examTag: 'Paper 1B Q3 Account' },
  { unitId: 'aqa_power_people', title: 'Britain: Power and the People, c1170–Present', board: 'AQA', examTag: 'Paper 2A Thematic' },
  { unitId: 'aqa_migration_empires', title: 'Britain: Migration, Empires and the People, c790–Present', board: 'AQA', examTag: 'Paper 2A Thematic' },
  { unitId: 'aqa_norman_england', title: 'Norman England, c1066–c1100', board: 'AQA', examTag: 'Paper 2B Depth' },
  { unitId: 'aqa_elizabethan_england', title: 'Elizabethan England, c1568–1603', board: 'AQA', examTag: 'Paper 2B Depth' },
  { unitId: 'ocr_alexander', title: 'Alexander the Great, 356–323 BC', board: 'OCR Ancient', examTag: 'J198/01 Depth' },
  { unitId: 'ocr_persian_empire', title: 'The Persian Empire, 559–465 BC', board: 'OCR Ancient', examTag: 'J198/01 Period' },
  { unitId: 'ocr_foundations_of_rome', title: 'The Foundations of Rome, 753–440 BC', board: 'OCR Ancient', examTag: 'J198/02 Period' },
  { unitId: 'ocr_cleopatra', title: 'Cleopatra: Rome and Egypt, 69–30 BC', board: 'OCR Ancient', examTag: 'J198/02 Depth' },
].map((u) => {
  const pilot = PILOT_BY_UNIT.get(u.unitId);
  return {
    ...u,
    sensitivityTier: getSensitivityTier(u.unitId),
    isPilot: Boolean(pilot),
    pathway: pilot?.pathway || `${u.board} GCSE`,
    defaultRoundId: pilot?.defaultRoundId || `${u.unitId}::kt1`,
  };
});

export const CAUSAL_VERB_SETS = {
  standard: [
    {
      id: 'triggered',
      label: 'Triggered',
      connectorPhrase: 'directly triggered',
      desc: 'Sparked the next event as an immediate catalyst.',
    },
    {
      id: 'enabled',
      label: 'Enabled',
      connectorPhrase: 'created the conditions that enabled',
      desc: 'Put political, economic, or practical conditions in place.',
    },
    {
      id: 'escalated',
      label: 'Escalated',
      connectorPhrase: 'sharply escalated tensions toward',
      desc: 'Raised scale, urgency, or confrontation into the next phase.',
    },
  ],
  political_crisis: [
    {
      id: 'triggered',
      label: 'Triggered',
      connectorPhrase: 'directly triggered',
      desc: 'Sparked the next event as an immediate catalyst.',
    },
    {
      id: 'enabled',
      label: 'Enabled',
      connectorPhrase: 'created the political conditions that enabled',
      desc: 'Put political, economic, or legal pressures in place.',
    },
    {
      id: 'destabilised',
      label: 'Destabilised',
      connectorPhrase: 'destabilised fragile institutions and deepened the crisis around',
      desc: 'Weakened fragile institutions or public trust, widening political crisis.',
    },
  ],
  reflective: [
    {
      id: 'enabled',
      label: 'Enabled',
      connectorPhrase: 'created legal and political conditions that enabled',
      desc: 'Made the next step possible through deliberate choices—never inevitable.',
    },
    {
      id: 'radicalised',
      label: 'Radicalised',
      connectorPhrase: 'pushed policy further and radicalised',
      desc: 'Shifted actions toward harsher exclusion or persecution.',
    },
    {
      id: 'institutionalised',
      label: 'Institutionalised',
      connectorPhrase: 'institutionalised state control over',
      desc: 'Turned ad-hoc measures into permanent state law or apparatus.',
    },
  ],
};

export function resolveVerbSetForEra(unitId = '', eraId = '', isReflective = false) {
  const u = String(unitId || '').trim().toLowerCase();
  const e = String(eraId || '').trim().toLowerCase();
  if (u === 'weimar_nazi_germany' && (e === 'kt1' || e === 'kt2')) {
    return CAUSAL_VERB_SETS.political_crisis;
  }
  if (u === 'aqa_germany' && e === 'kt1') {
    return CAUSAL_VERB_SETS.political_crisis;
  }
  return isReflective ? CAUSAL_VERB_SETS.reflective : CAUSAL_VERB_SETS.standard;
}

export function stripPlainText(raw) {
  if (raw == null) return '';
  return String(raw)
    .replace(/<[^>]+>/g, ' ')
    .replace(/\[\d+\.\d+(?:\s*[–-]\s*\d+(?:\.\d+)?)?\]/g, ' ')
    .replace(/\*\*\*([^*\n]+)\*\*\*/g, '$1')
    .replace(/\*\*((?:(?!\*\*).)+?)\*\*/g, '$1')
    .replace(/\*\*/g, '')
    .replace(/\*([^*\n]+)\*/g, '$1')
    .replace(/`([^`\n]+)`/g, '$1')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .replace(/\s+([,;:.!?])/g, '$1')
    .trim();
}

function hashSeed(str) {
  let h = 2166136261;
  const s = String(str || '');
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function deterministicShuffle(items, seedKey) {
  const arr = [...(items || [])];
  let seed = hashSeed(seedKey) || 1;
  for (let i = arr.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function normalizeMilestone(m, index, eraMap) {
  const eraObj = eraMap.get(m.era) || {};
  const keyTerms = Array.isArray(m.keyTerms)
    ? m.keyTerms
        .map((kt) => ({
          term: stripPlainText(kt?.term || ''),
          definition: stripPlainText(kt?.definition || ''),
        }))
        .filter((kt) => kt.term && kt.definition)
    : [];
  const keyAgents = Array.isArray(m.keyAgents)
    ? m.keyAgents.map((a) => stripPlainText(a)).filter(Boolean)
    : [];
  return {
    id: String(m.id || `ms_${index + 1}`),
    num: Number(m.num || index + 1),
    era: String(m.era || ''),
    eraTitle: stripPlainText(eraObj.title || eraObj.pillLabel || eraObj.code || m.era || ''),
    eraCode: stripPlainText(eraObj.code || m.era || ''),
    shortTitle: stripPlainText(m.shortTitle || m.title || ''),
    title: stripPlainText(m.title || m.shortTitle || ''),
    shortDate: stripPlainText(m.shortDate || m.date || ''),
    date: stripPlainText(m.date || m.shortDate || ''),
    specTag: stripPlainText(m.specTag || ''),
    catalyst: stripPlainText(m.catalyst || ''),
    turningPoint: stripPlainText(m.turningPoint || ''),
    impact: stripPlainText(m.impact || ''),
    bridgeToNext: stripPlainText(m.bridgeToNext || ''),
    keyAgents,
    keyTerms,
    lessonIndex: Number.isFinite(Number(m.lessonIndex)) ? Number(m.lessonIndex) : 0,
    stageNum: Number.isFinite(Number(m.stageNum)) ? Number(m.stageNum) : 1,
    imageUrl: String(m.imageUrl || m.image || ''),
    imageCaption: stripPlainText(m.imageCaption || m.caption || ''),
    mapUrl: String(m.mapUrl || ''),
    mapCaption: stripPlainText(m.mapCaption || ''),
  };
}

function trimTrailingPunct(str) {
  return String(str || '').replace(/[.!?\s]+$/, '').trim();
}

export function buildSequenceOnlyDistractor(fromMs, toMs, seedKey = '') {
  const fromName = trimTrailingPunct(fromMs.shortTitle || fromMs.title);
  const toName = trimTrailingPunct(toMs.shortTitle || toMs.title);
  const dateCue = trimTrailingPunct(toMs.shortDate || toMs.date);
  const variant = hashSeed(`${seedKey}::${fromMs.id}::${toMs.id}`) % 3;
  if (dateCue) {
    if (variant === 0) {
      return `Following ${fromName}, ${toName} happened next (${dateCue}).`;
    }
    if (variant === 1) {
      return `Later (${dateCue}), ${toName} occurred after ${fromName}.`;
    }
    return `Next came ${toName} (${dateCue}), which followed ${fromName}.`;
  }
  if (variant === 0) return `Following ${fromName}, ${toName} happened next.`;
  if (variant === 1) return `Later, ${toName} occurred after ${fromName}.`;
  return `Next came ${toName}, which followed ${fromName}.`;
}

function pickNonAdjacentBridgeDistractor(allMilestones, chainIds, fromMs, usedIds) {
  const candidates = allMilestones.filter(
    (m) =>
      !chainIds.has(m.id) &&
      m.bridgeToNext &&
      m.bridgeToNext.toLowerCase() !== fromMs.bridgeToNext.toLowerCase(),
  );
  const unused = candidates.filter((m) => !usedIds.has(m.id));
  const pool = unused.length > 0 ? unused : candidates;
  if (pool.length > 0) {
    // Prefer same era outside the active 4-card slice so pupils cannot eliminate out-of-era dates by sight
    const sameEra = pool.find((m) => m.era === fromMs.era) || pool[0];
    usedIds.add(sameEra.id);
    return sameEra;
  }
  const fallback =
    allMilestones.find(
      (m) =>
        m.id !== fromMs.id &&
        m.bridgeToNext &&
        m.bridgeToNext.toLowerCase() !== fromMs.bridgeToNext.toLowerCase(),
    ) || null;
  return fallback;
}

function pickContiguousFiveSlice(eraMilestones) {
  if (!Array.isArray(eraMilestones) || eraMilestones.length < 5) return null;
  for (let i = 0; i <= eraMilestones.length - 5; i++) {
    const slice = eraMilestones.slice(i, i + 5);
    const allBeatsReady = slice.every((m) => m.catalyst && m.turningPoint && m.impact);
    const allBridgesReady = slice.slice(0, 4).every((m) => m.bridgeToNext);
    if (allBeatsReady && allBridgesReady) return slice;
  }
  return eraMilestones.slice(0, 5);
}

function pickContiguousFourSlice(eraMilestones) {
  if (!Array.isArray(eraMilestones) || eraMilestones.length < 4) return null;
  for (let i = 0; i <= eraMilestones.length - 4; i++) {
    const slice = eraMilestones.slice(i, i + 4);
    const allBeatsReady = slice.every((m) => m.catalyst && m.turningPoint && m.impact);
    const allBridgesReady = slice.slice(0, 3).every((m) => m.bridgeToNext);
    if (allBeatsReady && allBridgesReady) return slice;
  }
  return eraMilestones.slice(0, 4);
}

function pickStimulusDistractors(allMilestones, roundChain, eraId) {
  const coreIds = new Set(roundChain.slice(0, 3).map((m) => m.id));
  const otherEras = allMilestones.filter((m) => m.era !== eraId && !coreIds.has(m.id));
  const outOfRange =
    otherEras[0] ||
    allMilestones.find((m) => !coreIds.has(m.id) && m.id !== roundChain[3].id) ||
    roundChain[3];

  const offFocusCandidates = allMilestones.filter(
    (m) => !coreIds.has(m.id) && m.id !== outOfRange.id,
  );
  const offFocus =
    offFocusCandidates.find((m) => m.era !== eraId && m.era !== outOfRange.era) ||
    offFocusCandidates.find((m) => m.era !== eraId) ||
    offFocusCandidates.find((m) => Math.abs(m.num - roundChain[1].num) >= 2) ||
    offFocusCandidates[0] ||
    roundChain[3];

  return { outOfRange, offFocus };
}

/**
 * Generates one deterministic Causal Bridge Lab round per Era (4 contiguous milestones/round).
 */
export function buildCausalBridgeRounds(timelineJson, options = {}) {
  if (!timelineJson || !Array.isArray(timelineJson.milestones) || timelineJson.milestones.length < 4) {
    return [];
  }
  const unitId = String(options.unitId || timelineJson.unitId || '').trim();
  const sensitivityTier = options.sensitivityTier || getSensitivityTier(unitId);
  const isReflective = sensitivityTier === 'sensitive' || sensitivityTier === 'atrocity';
  const courseTitle = stripPlainText(timelineJson.courseTitle || unitId);

  const eras = Array.isArray(timelineJson.eras) ? timelineJson.eras : [];
  const eraMap = new Map(eras.map((e) => [e.id, e]));
  const allMilestones = timelineJson.milestones.map((m, idx) => normalizeMilestone(m, idx, eraMap));

  const groupedByEra = new Map();
  for (const m of allMilestones) {
    const key = m.era || 'default';
    if (!groupedByEra.has(key)) groupedByEra.set(key, []);
    groupedByEra.get(key).push(m);
  }

  const orderedEraIds = eras.length > 0 ? eras.map((e) => e.id) : Array.from(groupedByEra.keys());
  const rounds = [];

  for (const eraId of orderedEraIds) {
    const eraList = groupedByEra.get(eraId) || [];
    const examSlice = pickContiguousFiveSlice(eraList);
    const chain = examSlice ? examSlice.slice(0, 4) : pickContiguousFourSlice(eraList);
    if (!chain || chain.length < 4) continue;

    const eraMeta = eraMap.get(eraId) || {};
    const roundId = `${unitId}::${eraId}`;
    const chainIds = new Set(chain.map((m) => m.id));
    const usedMisplacedIds = new Set();

    const bridges = [0, 1, 2].map((bridgeIdx) => {
      const fromMs = chain[bridgeIdx];
      const toMs = chain[bridgeIdx + 1];
      const misplacedMs = pickNonAdjacentBridgeDistractor(
        allMilestones,
        chainIds,
        fromMs,
        usedMisplacedIds,
      );
      const rawOptions = [
        {
          id: 'correct',
          kind: 'correct',
          text: fromMs.bridgeToNext || toMs.catalyst,
          originTitle: fromMs.shortTitle,
          originDate: fromMs.shortDate,
        },
        {
          id: 'seq',
          kind: 'sequence_only',
          text: buildSequenceOnlyDistractor(fromMs, toMs, `${roundId}::b${bridgeIdx}`),
          originTitle: fromMs.shortTitle,
          originDate: toMs.shortDate,
        },
        {
          id: 'misplaced',
          kind: 'misplaced_link',
          text:
            misplacedMs?.bridgeToNext ||
            `Shifted attention onto ${trimTrailingPunct(chain[3].shortTitle)} without altering ${trimTrailingPunct(fromMs.shortTitle)}.`,
          originTitle: misplacedMs?.shortTitle || 'another phase of the course',
          originDate: misplacedMs?.shortDate || '',
          originEraTitle: misplacedMs?.eraTitle || '',
        },
      ];
      return {
        bridgeIdx,
        fromId: fromMs.id,
        toId: toMs.id,
        fromTitle: fromMs.shortTitle,
        toTitle: toMs.shortTitle,
        fromDate: fromMs.shortDate,
        toDate: toMs.shortDate,
        options: deterministicShuffle(rawOptions, `${roundId}::b${bridgeIdx}`),
      };
    });

    const { outOfRange, offFocus } = pickStimulusDistractors(allMilestones, chain, eraId);
    const stimulusCards = deterministicShuffle(
      [
        {
          id: chain[1].id,
          kind: 'valid_bridge',
          milestone: chain[1],
        },
        {
          id: outOfRange.id,
          kind: 'out_of_range',
          milestone: outOfRange,
        },
        {
          id: offFocus.id,
          kind: 'off_focus',
          milestone: offFocus,
        },
      ],
      `${roundId}::stim`,
    );

    rounds.push({
      roundId,
      unitId,
      courseTitle,
      eraId,
      eraCode: stripPlainText(eraMeta.code || eraId.toUpperCase()),
      eraTitle: stripPlainText(eraMeta.title || eraMeta.pillLabel || eraId),
      eraPillLabel: stripPlainText(eraMeta.pillLabel || eraMeta.title || eraId),
      eraColor: String(eraMeta.color || '#0f766e'),
      eraAccent: String(eraMeta.accent || '#0d9488'),
      sensitivityTier,
      isReflective,
      dateSpan:
        chain[0].shortDate && chain[3].shortDate
          ? `${chain[0].shortDate} → ${chain[3].shortDate}`
          : chain[0].date || '',
      chain,
      startAnchor: chain[0],
      endAnchor: chain[3],
      // Deterministically swap movable middle cards so Step 1 never starts solved
      movableCards: [chain[2], chain[1]],
      examChain: examSlice || chain,
      examStartAnchor: (examSlice || chain)[0],
      examEndAnchor: (examSlice || chain)[(examSlice || chain).length - 1],
      examMovableCards:
        examSlice && examSlice.length === 5
          ? [examSlice[3], examSlice[1], examSlice[2]]
          : [chain[2], chain[1]],
      bridges,
      verbSet: resolveVerbSetForEra(unitId, eraId, isReflective),
      stimulusChallenge: {
        stimulusA: chain[0],
        stimulusB: chain[2],
        targetId: chain[1].id,
        cards: stimulusCards,
      },
    });
  }

  return rounds;
}

export function evaluateSequenceAttempt(round, placedMiddleIds, { rung = 1 } = {}) {
  if (!round || !Array.isArray(round.chain) || round.chain.length < 4) {
    return { ok: false, errorClass: 'invalid', heading: 'Check sequence', message: 'Round data incomplete.' };
  }
  const activeChain =
    Number(rung) === 3 && Array.isArray(round.examChain) && round.examChain.length === 5
      ? round.examChain
      : round.chain;
  const expectedMiddle = activeChain.slice(1, activeChain.length - 1);
  const startAnchor = activeChain[0];
  const endAnchor = activeChain[activeChain.length - 1];
  const slotIds = expectedMiddle.map((_, idx) => placedMiddleIds?.[idx] || null);

  if (slotIds.some((id) => !id)) {
    const slotRangeLabel =
      expectedMiddle.length === 3 ? 'Slots 2, 3, and 4' : 'Slot 2 and Slot 3';
    return {
      ok: false,
      errorClass: 'incomplete_slots',
      heading: `Place all ${expectedMiddle.length} middle milestones first`,
      message: `Tap a milestone card into ${slotRangeLabel} between ${startAnchor.shortTitle} and ${endAnchor.shortTitle}.`,
      repairPrompt: 'Fill every middle slot, then test your sequence.',
    };
  }

  const allMatch = expectedMiddle.every((m, idx) => slotIds[idx] === m.id);
  if (allMatch) {
    return {
      ok: true,
      errorClass: null,
      heading: 'Chronological sequence anchored',
      message: `${activeChain.map((m) => m.shortTitle).join(' → ')} matches the historical unfolding.`,
      repairPrompt: '',
    };
  }

  // Find the first inverted pair (an earlier milestone placed after a later milestone)
  const indexInSlot = new Map(slotIds.map((id, idx) => [id, idx]));
  let earlierMs = expectedMiddle[0];
  let laterMs = expectedMiddle[1];
  outer: for (let i = 0; i < expectedMiddle.length; i++) {
    for (let j = i + 1; j < expectedMiddle.length; j++) {
      if ((indexInSlot.get(expectedMiddle[i].id) ?? 0) > (indexInSlot.get(expectedMiddle[j].id) ?? 0)) {
        earlierMs = expectedMiddle[i];
        laterMs = expectedMiddle[j];
        break outer;
      }
    }
  }

  return {
    ok: false,
    errorClass: 'chronological_inversion',
    heading: 'Claim → Complicate: Chronological Inversion',
    message: `You placed "${laterMs.shortTitle}" before "${earlierMs.shortTitle}", yet "${earlierMs.shortTitle}" produced this impact: "${earlierMs.impact}"`,
    repairPrompt: `How could "${laterMs.shortTitle}" happen before that condition existed? Move "${earlierMs.shortTitle}" earlier before "${laterMs.shortTitle}" to repair the chain.`,
  };
}

export function evaluateBridgeChoice(round, bridgeIdx, optionId) {
  const bridge = round?.bridges?.[bridgeIdx];
  if (!bridge) {
    return { ok: false, errorClass: 'invalid', heading: 'Invalid bridge', message: 'Bridge not found.' };
  }
  const chosen = bridge.options.find((o) => o.id === optionId);
  if (!chosen) {
    return { ok: false, errorClass: 'invalid', heading: 'Select a causal bridge', message: 'Choose one of the three bridge statements.' };
  }

  if (chosen.kind === 'correct') {
    return {
      ok: true,
      errorClass: null,
      heading: 'Causal mechanism verified',
      message: `Strong link: this explains how "${bridge.fromTitle}" actively changed conditions to produce "${bridge.toTitle}". Now tag the causal verb below.`,
      repairPrompt: '',
    };
  }

  if (chosen.kind === 'sequence_only') {
    return {
      ok: false,
      errorClass: 'sequence_not_causation',
      heading: 'Claim → Complicate: Sequence, Not Causation',
      message: `That option only describes timeline order ("Following / Later / Next came"), which keeps GCSE narrative answers capped at Level 2 (3–5/8 marks).`,
      repairPrompt: `Look for the link explaining how "${bridge.fromTitle}" created the pressure or opportunity for "${bridge.toTitle}".`,
    };
  }

  const originCue = chosen.originDate
    ? `${chosen.originTitle} (${chosen.originDate})`
    : chosen.originTitle;
  return {
    ok: false,
    errorClass: 'misplaced_mechanism',
    heading: 'Claim → Complicate: Wrong Causal Mechanism',
    message: `That causal bridge belongs to ${originCue}, not the step between "${bridge.fromTitle}" and "${bridge.toTitle}".`,
    repairPrompt: `Re-read "${bridge.fromTitle}"'s turning point and pick the bridge that alters conditions directly before "${bridge.toTitle}".`,
  };
}

export function evaluateStimulusChoice(round, cardId) {
  const stim = round?.stimulusChallenge;
  if (!stim) {
    return { ok: false, errorClass: 'invalid', heading: 'Missing challenge', message: 'No stimulus check found.' };
  }
  const chosen = stim.cards.find((c) => c.id === cardId);
  if (!chosen) {
    return { ok: false, errorClass: 'invalid', heading: 'Select a milestone', message: 'Pick one milestone from the 3-card tray.' };
  }

  if (chosen.kind === 'valid_bridge') {
    return {
      ok: true,
      errorClass: null,
      heading: 'Level 3/4 Third Link Unlocked',
      message: `Bringing in "${chosen.milestone.shortTitle}" (${chosen.milestone.shortDate}) bridges "${stim.stimulusA.shortTitle}" to "${stim.stimulusB.shortTitle}" and clears the two-stimulus ceiling.`,
      repairPrompt: '',
    };
  }

  if (chosen.kind === 'out_of_range') {
    return {
      ok: false,
      errorClass: 'period_boundary_breach',
      heading: 'Claim → Complicate: Period-Boundary Breach',
      message: `"${chosen.milestone.shortTitle}" (${chosen.milestone.shortDate}) sits in ${chosen.milestone.eraTitle || 'another era'}, outside the ${round.eraCode} window (${round.dateSpan}). Examiners cannot credit off-range events.`,
      repairPrompt: `Pick the milestone inside ${round.eraCode} that directly links "${stim.stimulusA.shortTitle}" to "${stim.stimulusB.shortTitle}".`,
    };
  }

  return {
    ok: false,
    errorClass: 'off_focus_knowledge_dump',
    heading: 'Claim → Complicate: Unlinked Knowledge Dump',
    message: `"${chosen.milestone.shortTitle}" (${chosen.milestone.shortDate}) does not explain how "${stim.stimulusA.shortTitle}" led into "${stim.stimulusB.shortTitle}"—dropping unrelated facts reads as a "knowledge dump".`,
    repairPrompt: `Select the specific intermediate milestone that sits causally between the two stimulus points.`,
  };
}

export function buildModelNarrativeParagraph(round, chosenVerbs = {}) {
  if (!round || !Array.isArray(round.chain) || round.chain.length < 4) return [];
  const [m0, m1, m2, m3] = round.chain;
  const verbs = round.verbSet || CAUSAL_VERB_SETS.standard;
  const resolveVerb = (idx) => {
    const id = chosenVerbs[idx];
    return verbs.find((v) => v.id === id) || verbs[0];
  };

  const v0 = resolveVerb(0);
  const v1 = resolveVerb(1);
  const v2 = resolveVerb(2);

  return [
    {
      stepNum: 1,
      milestone: m0,
      verbLabel: v0.label,
      sentence: `Initially, ${m0.turningPoint} ${trimTrailingPunct(m0.bridgeToNext)}.`,
      connectorText: `This ${v0.connectorPhrase} ${m1.shortTitle} (${m1.shortDate}).`,
    },
    {
      stepNum: 2,
      milestone: m1,
      verbLabel: v1.label,
      sentence: `${m1.turningPoint} ${trimTrailingPunct(m1.bridgeToNext)}.`,
      connectorText: `As a result, this ${v1.connectorPhrase} ${m2.shortTitle} (${m2.shortDate}).`,
    },
    {
      stepNum: 3,
      milestone: m2,
      verbLabel: v2.label,
      sentence: `${m2.turningPoint} ${trimTrailingPunct(m2.bridgeToNext)}.`,
      connectorText: `Consequently, this ${v2.connectorPhrase} ${m3.shortTitle} (${m3.shortDate}): ${m3.impact}`,
    },
  ];
}
