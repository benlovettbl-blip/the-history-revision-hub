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

export const RESEARCH_LABS_REGISTRY = [
  {
    tabId: 'audit',
    labSlug: 'evidence-audit',
    title: 'Evidence Audit',
    tabLabel: 'Evidence Audit',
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
    title: 'Cross-Archive Explorer',
    tabLabel: 'Cross-Archive Explorer',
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
    title: 'History Escape Rooms',
    tabLabel: 'Escape Rooms',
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
    title: "The Historian's Cut",
    tabLabel: "The Historian's Cut",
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
    tabId: 'story',
    labSlug: 'story-sims',
    title: 'Interactive Story Prototypes',
    tabLabel: 'Story Prototypes',
    icon: 'fa-book-open-reader',
    iconTone: 'is-rose',
    stage: 'prototype',
    reviewFlag: {
      label: 'Tone & Ethics Review',
      shortLabel: 'Ethics Review',
      cssClass: 'is-review',
    },
    feedbackProfile: 'prototype',
    isSensitive: true,
    reviewNote:
      'We are testing whether interactive story formats handle Conflict in the Middle East with the seriousness and balance it deserves.',
    overviewSummary:
      'Dual-perspective chronicles like Courtyard of Two Keys (Conflict in the Middle East). Zero XP or points — tell us if the tone and balance work.',
    heroSubtitle:
      'Experimental dual-perspective chronicles and crisis simulations currently under <strong>active ethical and classroom review</strong>. We are testing whether interactive story formats handle complex, sensitive history with the seriousness and balance it deserves.',
    testingQuestion:
      'Does the dual-perspective format with Illustrated/Archival toggle handle Conflict in the Middle East with the seriousness, balance, and statutory impartiality classrooms require?',
    researchLog: {
      hypothesis:
        'Teaching emotive, contested 20th-century history requires showing lived human experience on both sides without gamifying trauma or taking a partisan stance. Courtyard of Two Keys removes all XP and points, pairs Israeli and Palestinian scenes (1914–1995), and lets teachers switch between graphic-novel panels and authentic archival photographs.',
      grounding: [
        'Education Act 1996 (ss. 406–407) & DfE Political impartiality in schools (2022, updated Mar 2025): Scenario C balanced, dispassionate presentation of contested modern history.',
        "Historical Association T.E.A.C.H. Report (2007) & Alison Stephen (Teaching History 120): moving pupils past 'black and white' binaries into evidence-led enquiry.",
        'Parallel Histories: side-by-side dual-narrative primary source methodology for GCSE learners.',
        'Solutions Not Sides & Facing History: humanisation, separating governments/factions from civilian communities, and strict zero-XP dignified framing.',
      ],
      evolution: [
        {
          version: 'v1',
          date: '2026',
          note: 'Built initial 12-chapter voiced dual-perspective chronicle (1914–1995) for Edexcel GCSE Option P5.',
        },
        {
          version: 'v2',
          date: 'Dec 2026',
          note: 'Removed all XP, points, and arcade framing; added tone & balance educator feedback tags.',
        },
        {
          version: 'v3',
          date: 'Dec 2026',
          note: 'Restored 41 graphic-novel scenes alongside an instant Illustrated / Archival Photograph toggle; flagged for active Tone & Ethics Review.',
        },
      ],
    },
  },
];

export const RESEARCH_LAB_BY_TAB = Object.fromEntries(
  RESEARCH_LABS_REGISTRY.map((lab) => [lab.tabId, lab]),
);

export const RESEARCH_LAB_BY_SLUG = Object.fromEntries(
  RESEARCH_LABS_REGISTRY.map((lab) => [lab.labSlug, lab]),
);

export function getResearchLabByTabId(tabId) {
  return RESEARCH_LAB_BY_TAB[String(tabId || '')] || null;
}

export function getResearchLabBySlug(slug) {
  return RESEARCH_LAB_BY_SLUG[String(slug || '')] || null;
}

export const RESEARCH_LABS_GLOBAL_CHANGELOG = [
  {
    date: 'Dec 2026',
    tag: 'Open R&D System',
    note: 'Standardised all 5 labs onto a single 3-stage lifecycle (Early Prototype → Classroom Trial → Graduating) with collapsed Research & Build Logs and live staff D1 telemetry.',
  },
  {
    date: 'Dec 2026',
    tag: 'Escape Rooms & Story Prototypes',
    note: 'Upgraded Mary, Queen of Scots to v4 (3-tier scaffolding + self-debrief), restored 41 Courtyard of Two Keys scenes with an Archival toggle and zero XP, and added tone & balance feedback tags.',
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
