/**
 * Canonical Registry of History Research Labs (Open History R&D)
 * Pure ES module (zero DOM/browser globals).
 *
 * Unifies:
 *  - 3-Stage R&D Lifecycle (Early Prototype -> Classroom Trial -> Graduating)
 *  - Separate Tone & Ethics Review flag (never conflated with maturity stage)
 *  - Per-lab testing prompts & progressive-disclosure Research & Build Logs
 *  - Verified global changelog notes
 */

export const RESEARCH_LAB_STAGES = [
  {
    id: 'prototype',
    stepNum: 1,
    label: 'Early Prototype',
    shortLabel: 'Prototype',
    badgeClass: 'is-stage-prototype',
    summary: '1–5 proof-of-concept cases testing whether a new format works at all.',
    graduationRule:
      'Moves to Classroom Trial once instructions, UX, and tone hold up in initial tests.',
  },
  {
    id: 'trial',
    stepNum: 2,
    label: 'Classroom Trial',
    shortLabel: 'Trial',
    badgeClass: 'is-stage-trial',
    summary: 'Multiple units testing pacing, accessibility, and real classroom fit.',
    graduationRule:
      'Moves to Graduating once teachers report consistent classroom utility and low friction.',
  },
  {
    id: 'graduating',
    stepNum: 3,
    label: 'Graduating',
    shortLabel: 'Graduating',
    badgeClass: 'is-stage-graduating',
    summary: 'Proven at scale across courses; final public check before joining the core Hub.',
    graduationRule:
      'Graduates into main Hub navigation once final feedback signals confirm readiness.',
  },
];

export const RESEARCH_LAB_STAGE_MAP = Object.fromEntries(
  RESEARCH_LAB_STAGES.map((stage) => [stage.id, stage]),
);

export const RESEARCH_LABS_HUB_SEO = {
  slug: 'research-labs',
  aliases: ['research-lab', 'research_labs', 'labs', 'history-research-labs'],
  heading: 'History Research Labs — Interactive Archival & Source Enquiry Studio',
  seoTitle:
    'History Research Labs | GCSE & KS3 Source Analysis, Evidence Audit & Cross-Archive | The History Revision Hub',
  metaDescription:
    'Explore free, zero-login History Research Labs for KS3 and GCSE History (Edexcel, AQA & OCR): Evidence Audit AI fact-checking, Cross-Archive Explorer across 2,056 primary sources, History Escape Rooms, and The Historian’s Cut.',
  priority: '0.92',
};

export const RESEARCH_LABS_REGISTRY = [
  {
    tabId: 'audit',
    labSlug: 'evidence-audit',
    hasDedicatedSeoPage: true,
    keyStages: ['KS3', 'GCSE'],
    title: 'Evidence Audit',
    tabLabel: 'Evidence Audit',
    seoTitle:
      'Evidence Audit: Fact-Check AI History Against Primary Sources (KS3 & GCSE) | The History Revision Hub',
    metaDescription:
      'Free GCSE & KS3 History Research Lab: put AI-written history summaries on trial against real primary sources across 112 verified cases and 38 UK History courses (Edexcel, AQA & OCR).',
    keywords: [
      'history evidence audit',
      'gcse history source analysis game',
      'fact check ai history primary sources',
      'edexcel aqa gcse ao3 sources',
      'ks3 history source evaluation',
      'history research labs',
    ],
    icon: 'fa-scale-balanced',
    iconTone: 'is-indigo',
    stage: 'graduating',
    reviewFlag: null,
    feedbackProfile: 'analytical',
    isSensitive: false,
    reviewNote: '',
    overviewSummary:
      'Put AI-written history summaries on trial against real primary sources. Spot factual errors, sweeping claims, and missing voices.',
    heroSubtitle:
      'Put AI-generated history on trial against primary sources. Cross-check every claim against real archival evidence — decide whether each claim is <strong>Supported</strong>, <strong>Contradicted</strong>, <strong>Overstated</strong>, or <strong>Beyond the Archive</strong>, and cite the exact sources that prove your verdict.',
    testingQuestion:
      'Are the 4 verdict categories clear without teacher prompting, and do the Source A–E badges make corroboration fast on mobile?',
    researchLog: {
      hypothesis:
        'AI summaries often sound authoritative while slipping in subtle anachronisms or over-claims. Evidence Audit turns fact-checking into a 3-minute disciplinary habit where pupils must cite exact primary sources (Sources A–E) rather than relying on gut feeling.',
      grounding: [
        'Sam Wineburg & Sarah McGrew (Stanford History Education Group): sourcing and corroboration must precede evaluating a claim.',
        'Ofsted History Research Review (2021) & Rich Encounters with the Past (2023): disciplinary knowledge requires authentic evidential scrutiny, not generic literacy skills.',
        'Ofqual GCSE History AO3 (15%): critical evaluation of contemporary sources in historical context.',
        'EEF Teacher Feedback Guidance (2021): response-specific explanation moves learning forward where bare right/wrong ticks fail.',
      ],
      evolution: [
        {
          version: 'v1',
          date: 'Nov 2026',
          note: 'Launched initial Catch the AI proof-of-concept with 4-verdict source trials.',
        },
        {
          version: 'v2',
          date: 'Dec 2026',
          note: 'Scaled to 112 verified cases across 38 KS3 & GCSE units; audited claims against lesson sources.',
        },
        {
          version: 'v3',
          date: 'Dec 2026',
          note: 'Simplified Step 2 with clear Source A–E badges and moved to Stage 3 (Graduating) for final public verification.',
        },
      ],
    },
  },
  {
    tabId: 'xarch',
    labSlug: 'cross-archive',
    hasDedicatedSeoPage: true,
    keyStages: ['KS3', 'GCSE'],
    title: 'Cross-Archive Explorer',
    tabLabel: 'Cross-Archive Explorer',
    seoTitle:
      'Cross-Archive Explorer: Compare 2,056 Primary Sources Across Centuries (KS3 & GCSE) | The History Revision Hub',
    metaDescription:
      'Free History Research Lab indexing 2,056 primary sources across 37 UK KS3 & GCSE History courses. Compare historical sources across centuries and audit whose voices are preserved or silenced.',
    keywords: [
      'cross archive history explorer',
      'compare primary sources gcse history',
      'historical archival silences classroom tool',
      'gcse thematic study change over time',
      'ks3 primary source comparison',
      'history research labs',
    ],
    icon: 'fa-compass',
    iconTone: 'is-sky',
    stage: 'graduating',
    reviewFlag: null,
    feedbackProfile: 'analytical',
    isSensitive: false,
    reviewNote: '',
    overviewSummary:
      'Compare primary sources across different centuries side by side and audit whose voices are preserved—or left out.',
    heroSubtitle:
      'Trace recurring historical themes across centuries and eras. Pick any primary source from <strong>37 KS3 &amp; GCSE courses</strong> to compare its closest echoes across history, track change over time, and audit whose voices are preserved — or missing — from the archive.',
    testingQuestion:
      "Does the Two-Tap 'Claim → Complicate' check spark genuine debate about missing voices and timescales without feeling overly dense?",
    researchLog: {
      hypothesis:
        "Single-click green ticks flatten history into superficial 'vibe matching'. Cross-Archive Explorer uses a deterministic Two-Tap 'Claim → Complicate' engine across 2,056 sources to surface archival silence, timescale distortion, and medium contrast in real time—without live LLM calls.",
      grounding: [
        "Sam Wineburg (1991, 2001): productive 'tension between the familiar and the strange' counters presentism (Peter Seixas).",
        "Michel-Rolph Trouillot: 'reading the silences' exposes when two sources both come from authority while ordinary voices are absent.",
        'Kluger & DeNisi (1996), EEF (2021) & Dylan Wiliam: generic affirmation lowers transfer; feedback must cause thinking via a second analytical move.',
        'Denis Shemilt & Ian Dawson: cross-era comparison builds coherent mental timelines and sense of scale across Thematic vs Depth studies.',
      ],
      evolution: [
        {
          version: 'v1',
          date: 'Dec 2026',
          note: "Indexed 2,056 primary sources across 37 KS3 & GCSE courses with 'Who Spoke?' archive voice balance bars.",
        },
        {
          version: 'v2',
          date: 'Dec 2026',
          note: "Replaced single-click affirmation with the pedagogy-backed Two-Tap 'Claim → Complicate' engine, timescale tiers, and IWB Hold Verdict mode.",
        },
        {
          version: 'v3',
          date: 'Dec 2026',
          note: 'Promoted to Stage 3 (Graduating) for final classroom verification.',
        },
      ],
    },
  },
  {
    tabId: 'escape',
    labSlug: 'escape-rooms',
    hasDedicatedSeoPage: false,
    canonicalPath: '/escape-rooms/',
    keyStages: ['KS2', 'KS3', 'GCSE'],
    title: 'History Escape Rooms',
    tabLabel: 'Escape Rooms',
    seoTitle:
      'History Escape Rooms & Archival Missions | GCSE, KS3 & KS2 | The History Revision Hub',
    metaDescription:
      'Play free, zero-login UK History Escape Rooms grounded in real museum documents, maps, and ciphers.',
    keywords: [
      'history escape rooms',
      'gcse history escape room',
      'ks3 history escape room',
    ],
    icon: 'fa-key',
    iconTone: 'is-gold',
    stage: 'trial',
    reviewFlag: null,
    feedbackProfile: 'prototype',
    isSensitive: false,
    reviewNote: '',
    overviewSummary:
      'Solve archival ciphers, tax vaults, and primary-source locks. Help us test pacing, puzzle clarity, and classroom fit.',
    heroSubtitle:
      'Archival puzzle rooms grounded in real museum documents, maps, and ciphers. Try a mission in class or solo and use <strong>Rate Prototype</strong> in the top bar to tell us where instructions or difficulty need adjusting.',
    testingQuestion:
      'Do the archival puzzles fit a 15–20 minute window with the 3-tier hint ladder, and does the automated self-debrief lock in historical knowledge?',
    researchLog: {
      hypothesis:
        'Generic school escape rooms collapse into trivia quizzes in padlock skins and lose effectiveness when played solo online. Our v4 architecture embeds genuine historical reasoning (provenance, ciphers, maps), non-punitive 3-tier scaffolding, BDA accessibility, and a mandatory 2–3 minute automated self-debrief.',
      grounding: [
        'Sonsoles López-Pernas (2024 meta-analysis, 39 escape rooms): remote digital rooms need built-in scaffolding and debriefing to match live classroom gains.',
        'Buchner, Rüter & Kerres (2022): deploying digital escape rooms after explicit instruction improves retention (d = 0.56) and cuts cognitive load.',
        "Mayer's Coherence Principle (Rey, 2012; Sundararajan & Adesope, 2020): every clue must serve historical learning—zero decorative trivia locks.",
        'Historical Association T.E.A.C.H. Report (2007), UCL Centre for Holocaust Education & IHRA (2019): hard ethical red line against gamifying atrocities; distanced investigator framing only.',
        'Veldkamp et al. (2020, 2022), Crookall (2010) & BDA Style Guide (2023): mandatory post-escape self-debrief and dyslexia-friendly HTML + Read-Aloud.',
      ],
      evolution: [
        {
          version: 'v1–v3',
          date: '2026',
          note: 'Built initial archival missions for 1086 Domesday, WW2 Home Front, and American West.',
        },
        {
          version: 'v4',
          date: 'Dec 2026',
          note: 'Completed full pedagogy deep research; rebuilt Mary, Queen of Scots (Cipher of Fotheringhay) to v4 standard with non-punitive hints and self-debrief; housed all rooms cleanly inside Research Labs for Classroom Trial.',
        },
      ],
    },
  },
  {
    tabId: 'hcut',
    labSlug: 'historians-cut',
    hasDedicatedSeoPage: true,
    keyStages: ['KS3', 'GCSE'],
    title: "The Historian's Cut",
    tabLabel: "The Historian's Cut",
    seoTitle:
      "The Historian's Cut: Why Historians Disagree Using the Same Archive (KS3 & GCSE AO4) | The History Revision Hub",
    metaDescription:
      'Free KS3 & GCSE History interpretations lab (AO4): sort the exact same primary archive into two rival historical accounts to see why historians reach different conclusions without falling into simple bias.',
    keywords: [
      'historians cut history lab',
      'why historians disagree gcse ao4',
      'gcse history interpretations activity',
      'ks3 historical interpretations lesson',
      'same archive different interpretations',
      'history research labs',
    ],
    icon: 'fa-scissors',
    iconTone: 'is-amber',
    stage: 'prototype',
    reviewFlag: null,
    feedbackProfile: 'analytical',
    isSensitive: false,
    reviewNote: '',
    overviewSummary:
      'See why two historians using the exact same archive reach opposite conclusions—without falling into "everyone is just biased."',
    heroSubtitle:
      'Reverse-engineer why two historians using the <strong>exact same archive</strong> still write different accounts. Sort what each historian puts front and centre, pinpoint the root of their disagreement, and test your verdict against counter-evidence.',
    testingQuestion:
      'Does the 3-step archive-sorting workflow make sense to KS3/GCSE pupils on first try, and should we expand it beyond the first 2 pilot cases?',
    researchLog: {
      hypothesis:
        "Pupils routinely fall into the 'everyone is just biased' trap when comparing historical interpretations. The Historian's Cut makes pupils sort the exact same primary archive into two rival viewpoints first, proving that historians disagree because of selection, focus, and weighting—not simple dishonesty.",
      grounding: [
        "CHATA Project (Peter Lee, Rosalyn Ashby & Alaric Dickinson) & Arthur Chapman: dismantling naive binary views of historical accounts ('true vs biased').",
        'Ofqual GCSE History AO4 (15%): analysing how and why historical interpretations differ using evidence.',
        'Christine Counsell (Teaching History): sharpening the disciplinary boundary between contemporary sources (AO3) and later interpretations (AO4).',
      ],
      evolution: [
        {
          version: 'v1',
          date: 'Nov 2026',
          note: 'Built 3-step archive sorting prototype with counter-evidence challenge and mobile split tabs across 2 pilot enquiries.',
        },
        {
        version: 'v2',
        date: 'Dec 2026',
        note: 'Added zero-PII tap feedback and clear Stage 1 (Early Prototype) status before deciding whether to scale across units.',
      },
    ],
  },
},
{
  tabId: 'cbridge',
  labSlug: 'causal-bridge',
  hasDedicatedSeoPage: true,
  keyStages: ['GCSE'],
  title: 'Causal Bridge Lab',
  tabLabel: 'Causal Bridge',
  seoTitle:
    'Causal Bridge Lab: Analytical Narrative Sequencer for GCSE History (Edexcel, AQA & OCR) | The History Revision Hub',
  metaDescription:
    'Free GCSE History Research Lab: sequence 4-card turning points, diagnose "Sequence vs Causation" links, and clear the 2-stimulus ceiling across all 28 Edexcel, AQA & OCR courses.',
  keywords: [
    'causal bridge lab gcse history',
    'edexcel paper 2 narrative account revision',
    'aqa write an account gcse history',
    'interactive causal timeline gcse',
    'history research labs',
  ],
  icon: 'fa-link',
  iconTone: 'is-teal',
  stage: 'prototype',
  reviewFlag: null,
  feedbackProfile: 'prototype',
  isSensitive: false,
  reviewNote: '',
  overviewSummary:
    'Turn flat chronological lists into analytical GCSE narratives. Sequence 4-card chains, test causal bridges, and break the 2-stimulus ceiling.',
  heroSubtitle:
    'Break the GCSE Level 2 "first X, then Y" description trap. Anchor and sequence <strong>4-milestone causal chains</strong>, diagnose true causal bridges against mere sequence distractors, and unlock Level 3/4 narrative writing across <strong>6 launch pilot pathways</strong> (and all 28 GCSE courses).',
  testingQuestion:
    'Does the 3-step "Claim → Complicate" causal-bridge loop help pupils spot sequence-only distractors and transfer into Edexcel Q2 / AQA Q3 narratives?',
  researchLog: {
    hypothesis:
      'GCSE candidates stall in Level 2 not because they forget dates, but because they write chronological lists without explaining how one event changed conditions for the next. Causal Bridge Lab enforces a 4-chunk working-memory cap, BDA (2023) readability, fadeable 3-rung scaffolding, and deterministic "Claim → Complicate" diagnostics directly from verified course timelines.',
    grounding: [
      'Denis Shemilt (2000), Ian Dawson (2004) & Blow, Lee & Shemilt (2012): chronological frameworks unify sequence, duration, concurrence, and sense of period rather than rote date trivia.',
      'Arthur Chapman (2003), James Woodcock (2005) & Stoel, van Drie & van Boxtel (2017): separating conditions from catalysts and using precise causal verbs unlocks second-order causal writing.',
      'Nelson Cowan (2001) & John Sweller (2010): capping interactive rounds at 3–4 chunks prevents pairwise comparison overload on 390px mobile screens.',
      'Steven Pan & Timothy Rickard (2018) & Dylan Wiliam (2011): elaborated, response-congruent retrieval (+0.23 transfer boost) paired with task-focused repair feedback.',
      'IHRA (2019) & BDA (2023): untimed, unranked Reflective Study Mode on sensitive/atrocity units paired with dyslexia-friendly spacing and IWB dialogue mode.',
    ],
    evolution: [
      {
        version: 'v1',
        date: 'Dec 2026',
        note: 'Completed GCSE timelines pedagogy Deep Research synthesis and launched Stage 1 (Early Prototype) across 6 high-enrolment pilot courses plus all 28 GCSE units.',
      },
    ],
  },
},
];

export const RESEARCH_LABS_SEO_PAGES = RESEARCH_LABS_REGISTRY.filter(
  (lab) => lab.hasDedicatedSeoPage !== false,
);

export const RESEARCH_LAB_BY_TAB = Object.fromEntries(
  RESEARCH_LABS_REGISTRY.map((lab) => [lab.tabId, lab]),
);

export const RESEARCH_LAB_BY_SLUG = Object.fromEntries(
  RESEARCH_LABS_REGISTRY.map((lab) => [lab.labSlug, lab]),
);

const RESEARCH_LAB_HUB_SLUGS = new Set([
  RESEARCH_LABS_HUB_SEO.slug,
  ...RESEARCH_LABS_HUB_SEO.aliases,
]);

export function normalizeResearchLabSlug(raw = '') {
  const s = String(raw || '').trim().toLowerCase();
  if (!s || s === 'overview') return '';
  if (s === 'audit' || s === 'evidence-audit' || s === 'evidence_audit' || s === 'catch-the-ai') {
    return 'evidence-audit';
  }
  if (
    s === 'xarch' ||
    s === 'cross-archive' ||
    s === 'cross_archive' ||
    s === 'cross-archive-explorer'
  ) {
    return 'cross-archive';
  }
  if (s === 'hcut' || s === 'historians-cut' || s === 'historians_cut') {
    return 'historians-cut';
  }
  if (
    s === 'cbridge' ||
    s === 'causal-bridge' ||
    s === 'causal_bridge' ||
    s === 'causal-bridge-lab'
  ) {
    return 'causal-bridge';
  }
  if (s === 'escape' || s === 'escape-rooms' || s === 'escape_rooms' || s === 'missions') {
    return 'escape-rooms';
  }
  return '';
}

export function getResearchLabByTabId(tabId) {
  return RESEARCH_LAB_BY_TAB[String(tabId || '')] || null;
}

export function getResearchLabBySlug(slug) {
  const norm = normalizeResearchLabSlug(slug);
  return (norm && RESEARCH_LAB_BY_SLUG[norm]) || RESEARCH_LAB_BY_SLUG[String(slug || '')] || null;
}

export function getResearchLabCleanPath(labOrSlug) {
  const lab =
    typeof labOrSlug === 'object' && labOrSlug !== null
      ? labOrSlug
      : getResearchLabByTabId(labOrSlug) || getResearchLabBySlug(labOrSlug);
  if (!lab || !lab.labSlug) return '/research-labs/';
  if (lab.canonicalPath) return lab.canonicalPath;
  return `/research-labs/${lab.labSlug}/`;
}

export function resolveResearchLabPathname(pathname) {
  if (!pathname || typeof pathname !== 'string') return null;
  const cleaned = pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  if (!cleaned) return null;
  if (RESEARCH_LAB_HUB_SLUGS.has(cleaned)) {
    return { isHub: true, lab: null, labSlug: '' };
  }
  const parts = cleaned.split('/').filter(Boolean);
  if (parts.length === 2 && RESEARCH_LAB_HUB_SLUGS.has(parts[0])) {
    const slug = normalizeResearchLabSlug(parts[1]);
    const matched = slug ? RESEARCH_LAB_BY_SLUG[slug] || null : null;
    if (matched) return { isHub: false, lab: matched, labSlug: matched.labSlug };
    return { isHub: true, lab: null, labSlug: '' };
  }
  return null;
}

export const RESEARCH_LABS_GLOBAL_CHANGELOG = [
  {
    date: 'Dec 2026',
    tag: 'Causal Bridge Lab',
    note: 'Launched Stage 1 Early Prototype across 6 GCSE pilot pathways (and all 28 GCSE courses) with 3-rung BDA (2023) scaffolds, IWB classroom mode, and Reflective Study safeguards.',
  },
  {
    date: 'Dec 2026',
    tag: 'Open R&D System',
    note: 'Standardised active Research Labs onto a single 3-stage lifecycle (Early Prototype → Classroom Trial → Graduating) with collapsed Research & Build Logs and live staff D1 telemetry.',
  },
  {
    date: 'Dec 2026',
    tag: 'History Escape Rooms',
    note: 'Upgraded Mary, Queen of Scots to v4 (3-tier scaffolding + self-debrief) across History Escape Rooms.',
  },
  {
    date: 'Dec 2026',
    tag: 'Cross-Archive Explorer',
    note: 'Replaced single-click affirmation with the Two-Tap "Claim → Complicate" engine, depth/thematic timescale tiers, and 2,056-source voice balance audit.',
  },
  {
    date: 'Nov–Dec 2026',
    tag: "Evidence Audit & Historian's Cut",
    note: "Expanded Evidence Audit to 112 verified cases across 38 KS3 & GCSE units with Source A–E badges; launched 2 pilot Historian's Cut archive-sorting cases.",
  },
];
