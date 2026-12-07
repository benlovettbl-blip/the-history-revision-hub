/**
 * Cross-Archive Explorer — Anti-Mad-Libs Pattern-Authored Copy Bank
 *
 * Pure British English, KS3 (ages 11–14) and GCSE (ages 14–16) registers.
 * Enforces:
 *   - Clean "Source A" / "Source B" phrasing (zero clumsy full-title slots)
 *   - Strictly 2 concise sentences (~35–50 words) per Tap 1 feedback card
 *   - Zero "Hinge" visible labels (always "Class Discussion")
 *   - Crisp Tap 2 chip labels (<= 6 words), bold strategy tags, and corrective
 *     nudge copy for metadata-contradicted distractors
 */

const STRATEGY_LABELS = {
  sourcing: 'Sourcing check',
  silence: 'Archival silence',
  timescale: 'Timescale check',
  context: 'Contextualisation check',
  change: 'Change check',
  representativeness: 'Representativeness check',
};

function fmtGapPhrase(signals) {
  if (typeof signals?.yearGap === 'number') {
    if (signals.yearGap === 0) return 'the very same year';
    if (signals.yearGap === 1) return 'just 1 year';
    if (signals.yearGap <= 4) return `only ${signals.yearGap} years`;
    return `${signals.yearGap} years`;
  }
  return 'different points in time';
}

function fmtGapApart(signals) {
  if (typeof signals?.yearGap === 'number') {
    if (signals.yearGap === 0) return 'in the very same year';
    if (signals.yearGap === 1) return 'just 1 year apart';
    if (signals.yearGap <= 4) return `only ${signals.yearGap} years apart`;
    return `${signals.yearGap} years apart`;
  }
  return 'at different points in time';
}

function fmtVoiceLabel(src, taxonomy) {
  return taxonomy?.[src?.vc]?.label || 'Archive Record';
}

function fmtMedium(src) {
  return src?.med || 'source';
}

function buildPatternCopy(patternId, signals, taxonomy) {
  const gapStr = fmtGapPhrase(signals);
  const gapApart = fmtGapApart(signals);
  const vA = fmtVoiceLabel(signals.anchor, taxonomy);
  const vB = fmtVoiceLabel(signals.echo, taxonomy);
  const medA = fmtMedium(signals.anchor);
  const medB = fmtMedium(signals.echo);
  const eraA = signals.anchor?.yd || signals.anchor?.era || 'its era';
  const eraB = signals.echo?.yd || signals.echo?.era || 'its era';
  const sharedTheme = signals.sharedThemes?.[0] || 'power and society';

  switch (patternId) {
    // ── LENS 1: CONTINUITY ───────────────────────────────────────────────
    case 'STRONG_CONTINUITY_CROSS_ERA':
      return {
        headline: 'Strongest Fit — Shared Pattern Across Eras',
        ks3: `Both records wrestle with ${sharedTheme.toLowerCase()} across ${gapStr} (${eraA} and ${eraB}). Look past the obvious differences in clothing or technology to spot what stayed familiar in how leaders or communities reacted.`,
        gcse: `Across ${gapStr} (${eraA} vs ${eraB}), both sources point to recurring structural pressures around ${sharedTheme.toLowerCase()}. Pin down which methods or fears persisted across eras rather than assuming attitudes were identical.`,
        discussion: 'What concrete pressure or tactic appears in Source B that would still make sense to someone living in Source A’s world?',
      };

    case 'STRONG_CONTINUITY_THEMATIC':
      return {
        headline: 'Strongest Fit — Long-Term Continuity',
        ks3: `Sitting ${gapApart} on the same topic, Source A (${eraA}) and Source B (${eraB}) show how slowly deep habits change. Even when new tools appeared, older worries or obstacles often stayed firmly in place.`,
        gcse: `Over ${gapStr} (${eraA} to ${eraB}), these records expose long-term continuity beneath surface developments. Identify exactly which underlying beliefs, limits, or social barriers persisted despite the passage of time.`,
        discussion: 'Why do deep habits or problems in this course survive for centuries even when new rulers or inventions arrive?',
      };

    case 'STRONG_CONTINUITY_SAME_ERA':
      return {
        headline: 'Strongest Fit — Recurring Pattern',
        ks3: `Source A (${medA}) and Source B (${medB}) sit ${gapApart} and tackle the same core issue of ${sharedTheme.toLowerCase()}. Comparing them shows a repeated way people responded to pressure across this period.`,
        gcse: `Sitting ${gapApart} within the same historical sweep, both sources demonstrate a recurring pattern in ${sharedTheme.toLowerCase()}. Test how closely the later reaction echoed the earlier one—and where stakes shifted.`,
        discussion: 'Did people in Source B repeat the exact same response as Source A, or merely face a similar dilemma?',
      };

    case 'DEFENSIBLE_CONTINUITY_OPPOSING_VOICES':
      return {
        headline: 'Defensible — if you prove both sides felt the same pull',
        ks3: `Watch the voice badges: Source A comes from ${vA}, while Source B speaks from ${vB}. You can argue for continuity here, but only if you prove both sides were reacting to the same underlying problem.`,
        gcse: `This pairing crosses the archival divide (${vA} vs ${vB}) over ${gapStr}. A continuity argument holds only if you prove that official aims and grassroots experience were shaped by the same structural constraint.`,
        discussion: 'Where do these two opposing perspectives still point to the same underlying fear or pressure?',
      };

    case 'DEFENSIBLE_CONTINUITY_THEMATIC_LONG':
      return {
        headline: 'Defensible — if you pin down what really persisted',
        ks3: `Most people expect a jump of ${gapStr} (${eraA} to ${eraB}) to shout total change, so spotting continuity is sharp. Make your point stick by naming one exact barrier or habit that refused to disappear.`,
        gcse: `Arguing for continuity across ${gapStr} (${eraA} to ${eraB}) avoids the "progress fallacy", provided you stay precise. Specify what persisted in practice—even as ${medB.toLowerCase()} methods reshaped how people understood the problem.`,
        discussion: 'Would you describe the shift between Source A and Source B as a clean breakthrough, a slow crawl, or a mixture of both?',
      };

    case 'DEFENSIBLE_CONTINUITY_MODERATE':
      return {
        headline: 'Defensible — if you anchor the comparison carefully',
        ks3: `Source A (${eraA}) and Source B (${eraB}) share a loose link, so avoid vague claims that "nothing changed". Point to one specific detail in each source that shows a similar pressure at work.`,
        gcse: `The thematic overlap here is partial rather than total. To defend continuity, anchor your point in one shared mechanism—such as enforcement, survival, or persuasion—without flattening two distinct contexts.`,
        discussion: 'Which single detail links these two records, and where does the comparison begin to stretch too far?',
      };

    case 'TRAP_WEAK_THEME_CONTINUITY':
      return {
        headline: 'Check the Evidence — watch the surface-match trap',
        ks3: `Be careful: Source A (${medA}, ${eraA}) and Source B (${medB}, ${eraB}) come from very different situations with weak topic overlap. Calling this a "shared pattern" risks forcing a shallow comparison that ignores context.`,
        gcse: `Watch out for forced analogies: the provenance and thematic link between Source A (${eraA}) and Source B (${eraB}) are thin. Grouping them under simple continuity risks collapsing genuine historical differences into vague generalisations.`,
        discussion: 'Before comparing these two sources, what crucial difference in time, place, or purpose would a careful historian warn you about?',
      };

    case 'TRAP_MICRO_GAP_CONTINUITY':
      return {
        headline: 'Check the Evidence — too short a gap for continuity',
        ks3: `Source A and Source B sit ${gapApart} inside the same unit. Proving things stayed the same across such a tiny slice of time isn't really long-term continuity—it's almost the same moment.`,
        gcse: `These records sit ${gapApart} inside a single phase of the course. Claiming "continuity over time" across a micro-gap conflates short-term stability within one crisis with genuine long-term persistence.`,
        discussion: 'Why does a historian need a wider gap in time before calling something "continuity"?',
      };

    // ── LENS 2: CHANGE / ESCALATION ──────────────────────────────────────
    case 'STRONG_CHANGE_THEMATIC_SHIFT':
      return {
        headline: 'Strongest Fit — Major Turning Point & Change',
        ks3: `Across ${gapStr} (${eraA} to ${eraB}), the tools, beliefs, and scale of action shifted dramatically. Comparing Source A (${medA}) with Source B (${medB}) reveals how far society or technology had moved.`,
        gcse: `Spanning ${gapStr} (${eraA} to ${eraB}), this pairing captures genuine structural change—not just a passing event. Contrast how ${medA.toLowerCase()} evidence and ${medB.toLowerCase()} evidence reflect transformed ideas, institutions, or pace.`,
        discussion: 'What single change in tools, law, or belief between Source A and Source B made the biggest difference to ordinary outcomes?',
      };

    case 'STRONG_DEPTH_ESCALATION':
      return {
        headline: 'Strongest Fit — Escalation Across This Study',
        ks3: `Inside a tight ${signals.courseSpan}-year study, ${gapStr} (${eraA} to ${eraB}) marks a real shift in temperature. Compare how Source A and Source B show tensions hardening or policy taking a sharper turn.`,
        gcse: `Within a compressed ${signals.courseSpan}-year depth study, a gap of ${gapStr} (${eraA} to ${eraB}) tracks significant escalation across distinct phases. Trace how earlier pressures or rivalries tightened into a sharper crisis.`,
        discussion: 'Why did leaders or participants react far more sharply in Source B than they did in Source A?',
      };

    case 'STRONG_CHANGE_CROSS_ERA':
      return {
        headline: 'Strongest Fit — Shifting Worlds Across Eras',
        ks3: `Jumping ${gapStr} (${eraA} to ${eraB}) highlights how differently power and society worked in each world. Contrast Source A (${medA}) with Source B (${medB}) to see what new institutions or technologies changed the rules.`,
        gcse: `Separated by ${gapStr} (${eraA} vs ${eraB}) and contrasting media (${medA} vs ${medB}), these records expose shifting historical conditions. Use the contrast to explain how altered state power or technology reshaped human choices.`,
        discussion: 'What could actors in Source B do—or suffer—that would have been impossible in Source A’s world?',
      };

    case 'DEFENSIBLE_DEPTH_SAME_MOMENT':
      return {
        headline: 'Defensible — Same Crisis, Rival Pressures',
        ks3: `Source A (${eraA}) and Source B (${eraB}) sit ${gapApart} inside this short study—too close for long-term change, yet ideal for seeing how different pressures collided at once.`,
        gcse: `Sitting ${gapApart} inside a ${signals.courseSpan}-year depth study, these sources capture interlocking pressures within one phase rather than sweeping long-term change. Explain how the two pressures fed off each other.`,
        discussion: 'Rather than asking what changed over decades, how did the pressure in Source A make the dilemma in Source B harder to solve?',
      };

    case 'DEFENSIBLE_DEPTH_PHASE_SHIFT':
      return {
        headline: 'Defensible — if you prove why this shift mattered',
        ks3: `Source A (${eraA}) and Source B (${eraB}) sit ${gapApart}. That's enough to trace a tactical shift, as long as you explain what new pressure pushed events onto a harder path.`,
        gcse: `Across ${gapStr} inside this depth study, change is visible mainly as tactical escalation rather than total transformation. Prove your claim by pinpointing the catalytic event that shifted attitudes between Source A and Source B.`,
        discussion: 'Was the shift between these two dates a genuine turning point, or simply a sharper stage of the same struggle?',
      };

    case 'DEFENSIBLE_CHANGE_PHASE_SHIFT':
      return {
        headline: 'Defensible — if you weigh pace and limits',
        ks3: `Source A (${eraA}) and Source B (${eraB}) show things moving on over ${gapStr}, though not everything changed overnight. Build your argument by spotting both what shifted and what stayed stubbornly intact.`,
        gcse: `Sitting ${gapApart}, this pairing supports a nuanced change claim if you assess pace and extent. Show what genuinely developed without falling into the trap of assuming later automatically meant better.`,
        discussion: 'If Source B shows real development, what older problem from Source A’s era still remained unresolved?',
      };

    case 'DEFENSIBLE_CHANGE_WEAK_THEME':
      return {
        headline: 'Defensible — if you avoid comparing apples with pears',
        ks3: `These sources sit ${gapApart}, so the world clearly moved on—but they focus on slightly different topics. Keep your comparison tight by focusing on one shared theme rather than unrelated details.`,
        gcse: `Although ${gapStr} separate Source A and Source B, their direct thematic overlap is modest. Defend a change argument only by isolating a specific shared thread rather than treating unrelated differences as progress.`,
        discussion: 'Which difference between Source A and Source B actually shows historical change, and which simply reflects two different subjects?',
      };

    case 'TRAP_SAME_LESSON_CHANGE':
      return {
        headline: 'Check the Evidence — same event or lesson',
        ks3: `Look closely at the lesson tags: both Source A and Source B come from the exact same lesson topic. You can compare perspectives here, but you cannot prove "change over time" within one single moment.`,
        gcse: `Both sources sit inside the same lesson enquiry. Using a single moment to argue for "turning point / change over time" breaks chronological scale—test perspective or power instead.`,
        discussion: 'When two sources come from the exact same moment, what can they tell us—and what can they never prove on their own?',
      };

    case 'TRAP_MICRO_GAP_DEPTH_CHANGE':
      return {
        headline: 'Check the Evidence — watch the micro-gap trap',
        ks3: `Look at the dates: Source A (${eraA}) and Source B (${eraB}) sit ${gapApart} inside a ${signals.courseSpan}-year study. A gap that small usually shows a crisis hotting up, not sweeping long-term change.`,
        gcse: `These sources sit ${gapApart} (${eraA} and ${eraB}) within a ${signals.courseSpan}-year depth study—too narrow to claim sweeping structural change. Look closer at interlocking pressures inside the same crisis instead.`,
        discussion: 'Both sources fall inside the same short window—why might Source B still have alarmed contemporaries far more than Source A?',
      };

    case 'TRAP_MICRO_GAP_CHANGE':
      return {
        headline: 'Check the Evidence — too close for a turning point',
        ks3: `Source A (${eraA}) and Source B (${eraB}) sit ${gapApart} in a course spanning ${signals.courseSpan} years. Calling a gap that tiny a major turning point exaggerates short-term ripples.`,
        gcse: `Across a ${signals.courseSpan}-year sweep, ${gapStr} (${eraA} to ${eraB}) is a micro-interval. Treat this as a close-up snapshot of one phase rather than evidence of long-term transformation.`,
        discussion: 'How many years or decades would you need to jump in this course to test whether anything truly changed?',
      };

    case 'TRAP_UNCONNECTED_CROSS_CHANGE':
      return {
        headline: 'Check the Evidence — unconnected eras trap',
        ks3: `Jumping between ${eraA} and ${eraB} across unrelated topics creates an illusion of direct change. Source B did not grow out of Source A—these are two separate historical worlds.`,
        gcse: `Difference across distant eras does not prove causal change when the thematic link is weak. Source A (${eraA}) and Source B (${eraB}) illuminate contrasting contexts, not a direct line of development.`,
        discussion: 'Why is spotting a difference between two distant centuries not the same as proving one caused the other?',
      };

    // ── LENS 3: DIFFERENT VOICES / LENSES ────────────────────────────────
    case 'STRONG_PUBLIC_VS_PRIVATE_CONTRAST':
      return {
        headline: 'Strongest Fit — Power vs Lived Voice',
        ks3: `Look at the contrast in voice and format: Source A (${vA}, ${medA}) meets Source B (${vB}, ${medB}). Putting an official or elite perspective beside an everyday or dissenting record exposes what top-down accounts leave out.`,
        gcse: `Here you have a sharp contrast in both provenance and medium: ${vA} (${medA}) set directly against ${vB} (${medB}). Comparing them reveals how public claims or official aims collided with lived experience or pushback.`,
        discussion: 'What does the less powerful voice reveal here that the official record either hides or takes for granted?',
      };

    case 'STRONG_DIFFERENT_VOICES_LENSES':
      return {
        headline: 'Strongest Fit — Contrasting Archival Lenses',
        ks3: `These sources speak through genuinely different channels: Source A comes from ${vA} (${medA}), while Source B uses ${vB} (${medB}). Comparing who made each record shows how audience shapes the story.`,
        gcse: `Crossing between ${vA} (${medA}) and ${vB} (${medB}) exposes how authorship and medium filter the past. Test what each creator needed their audience to believe—and whose perspective remains off-stage.`,
        discussion: 'How would Source A’s message change if its creator had to answer directly to the people behind Source B?',
      };

    case 'DEFENSIBLE_SAME_GROUP_HIGH_MEDIUM_CONTRAST':
      return {
        headline: 'Defensible — if you focus on contrasting formats',
        ks3: `Check the voice badges: both sources actually sit on a similar shelf, even though one is a ${medA.toLowerCase()} and the other is a ${medB.toLowerCase()}. Different formats create different angles—but whole groups are still missing.`,
        gcse: `Although ${medA.toLowerCase()} and ${medB.toLowerCase()} serve very different purposes, both creators still occupy the same broad archival layer. You can contrast format and audience here, provided you acknowledge who remains unheard.`,
        discussion: 'Changing from a visual or public format to a written record shifts the angle—but whose voice is still missing from both?',
      };

    case 'TRAP_BOTH_AUTHORITY_ON_DIFF_VOICES':
      return {
        headline: 'Check the Evidence — watch the archival silence trap',
        ks3: `Look at the voice badges: BOTH sources come from the top (${vA} and ${vB}). Two different dates or artists don't automatically give you two sides—ordinary or colonised voices are silent here.`,
        gcse: `Watch the archival silence: both records originate inside authority or elite circles (${vA} and ${vB}). Calling this "different voices" mistakes two top-down perspectives for genuine social breadth.`,
        discussion: 'Both sources were shaped by people holding status or official power. If ordinary subjects or outsiders had built this shelf, what would change?',
      };

    case 'TRAP_BOTH_BELOW_ON_DIFF_VOICES':
      return {
        headline: 'Check the Evidence — same side of the archive',
        ks3: `Look at the badges: both Source A and Source B come from ordinary eyewitnesses or protesters (${vA} and ${vB}). You can compare two personal experiences here, yet you are missing how rulers or officials justified their actions.`,
        gcse: `Both sources sit inside grassroots or dissenting layers (${vA} and ${vB}). While individual details differ, this pairing leaves official motives out of frame—avoid treating one personal testimony as the whole picture.`,
        discussion: 'Both voices speak from below—what official record would you place beside them to test how typical or influential they were?',
      };

    case 'TRAP_SAME_LENS_MEDIA_ECHO':
      return {
        headline: 'Check the Evidence — same archival lens',
        ks3: `Check the voice and medium badges: Source A (${medA}) and Source B (${medB}) speak through the very same type of public lens (${vA}). Two similar media pieces rarely give you contrasting viewpoints on their own.`,
        gcse: `Both records belong to the same archival category (${vA}) without strong medium contrast (${medA} vs ${medB}). Treating two matching lenses as "different voices" overlooks who produced—and filtered—both records.`,
        discussion: 'Why do two sources from the exact same type of publisher or mapmaker often share the same blind spots?',
      };

    // ── LENS 4: STATE POWER VS EVERYDAY LIFE ─────────────────────────────
    case 'STRONG_AUTH_VS_BELOW_CROSS_ERA':
      return {
        headline: 'Strongest Fit — Authority Meets Resistance Across Time',
        ks3: `Source A (${vA}) meets Source B (${vB}) across ${gapStr} (${eraA} vs ${eraB}). Comparing rule from above against voices from below is powerful—just remember how differently power operated in each century.`,
        gcse: `This pairing tests ${vA} against ${vB} across ${gapStr}. It sharply illuminates friction between state power and lived resistance, provided you account for huge differences in legal reach and enforcement between ${eraA} and ${eraB}.`,
        discussion: 'How did the tools available to rulers—and the ways ordinary people pushed back—differ between these two eras?',
      };

    case 'STRONG_AUTH_VS_BELOW_SAME_ERA':
      return {
        headline: 'Strongest Fit — Top-Down Order vs Lived Experience',
        ks3: `Here rule from above (${vA}) collides directly with lived reality (${vB}). Putting them side by side proves that what leaders ordered on paper did not always match life on the ground.`,
        gcse: `Direct vertical contrast: ${vA} (${medA}) placed alongside ${vB} (${medB}). Comparing state intent against grassroots testimony reveals where authority succeeded, where it compromised, and where it met pushback.`,
        discussion: 'What gap opens up here between what authority wanted to happen and what people actually experienced?',
      };

    case 'DEFENSIBLE_AUTH_VS_MEDIA_POWER':
      return {
        headline: 'Defensible — if you remember media filters everyday life',
        ks3: `Source A or B is ${medA === 'Cartoon' || medB === 'Cartoon' ? 'a cartoon or public print' : 'a map or public media source'} commenting on authority. It shows how power was argued over in public—though not always directly by ordinary people themselves.`,
        gcse: `This tests official power against published media (${vA} vs ${vB}) rather than unmediated private life. Use it to trace how public opinion mocked, mapped, or challenged authority while noting whose voice still sits off-stage.`,
        discussion: 'Does the public media source here speak genuinely for ordinary people, or for a specific publisher trying to sway opinion?',
      };

    case 'DEFENSIBLE_AUTH_VS_BELOW_LOOSE_THEME':
      return {
        headline: 'Defensible — if you link the power clash clearly',
        ks3: `You have a real top-vs-bottom voice contrast (${vA} vs ${vB}), even though the two sources come from slightly different topics. Explain carefully how the same type of power struggle shows up in both.`,
        gcse: `The vertical contrast (${vA} vs ${vB}) is genuine, though the thematic tie is looser. Keep your argument grounded by specifying how each record illuminates obedience, negotiation, or resistance.`,
        discussion: 'What makes comparing an official source with an ordinary voice illuminating here despite their different settings?',
      };

    case 'TRAP_BOTH_BELOW_NO_STATE':
      return {
        headline: 'Check the Evidence — where is state authority?',
        ks3: `Both records here come from ordinary people or protesters (${vA} and ${vB}). You can see lived experience clearly, but you have to guess what the government or elites actually ordered.`,
        gcse: `Both sources sit "from below" (${vA} and ${vB}), leaving state policy and official enforcement off-screen. Claiming "State Power vs Everyday Life" works only if you bring external contextual knowledge of the law to bear.`,
        discussion: 'Both sources show reaction from below—what specific law, decree, or official policy would you fetch to complete the picture?',
      };

    case 'TRAP_BOTH_AUTHORITY_NO_EVERYDAY':
    default:
      return {
        headline: 'Check the Evidence — no everyday voice on screen',
        ks3: `Look at the voice badges: neither source comes from ordinary people living through events (${vA} and ${vB}). Reading only official or elite records shows what rulers wanted—not how ordinary families actually felt.`,
        gcse: `Neither source speaks from everyday experience (${vA} and ${vB}). Judging "everyday life" solely from top-down or public-official records risks confusing state intentions with popular reality.`,
        discussion: 'If Source A and Source B only show the view from above or through public media, what kind of everyday record would test whether their claims held true?',
      };
  }
}

export function getPatternFeedbackCopy({ patternId, signals, taxonomy, keyStage = 'GCSE' }) {
  const entry = buildPatternCopy(patternId, signals, taxonomy);
  const isKs3 = String(keyStage || '').toUpperCase() === 'KS3';
  return {
    headline: entry.headline,
    explanation: isKs3 ? entry.ks3 : entry.gcse,
    discussion: entry.discussion,
  };
}

const CATCH_DICTIONARY = {
  missing_top_voices: {
    label: 'Missing voices (both from top)',
    tag: STRATEGY_LABELS.silence,
    confirm: 'Spotting archival silence is sharp: two different creators or dates do not guarantee diverse viewpoints when both come from authority.',
  },
  only_few_years_apart: {
    label: 'Only a few years apart',
    tag: STRATEGY_LABELS.timescale,
    confirm: 'Good timescale check: a narrow gap usually reveals immediate escalation inside one crisis rather than deep structural transformation.',
  },
  different_world_rules: {
    label: 'Centuries of different context',
    tag: STRATEGY_LABELS.context,
    confirm: 'Vital anti-presentism check: similar surface pressures across centuries never mean people held identical beliefs, laws, or power.',
  },
  what_stayed_same: {
    label: 'What actually stayed the same?',
    tag: STRATEGY_LABELS.change,
    confirm: 'Strong check against the progress fallacy: even dramatic breakthroughs rarely sweep away older fears, beliefs, or inequalities overnight.',
  },
  one_voice_not_all: {
    label: 'One voice ≠ everyone',
    tag: STRATEGY_LABELS.representativeness,
    confirm: 'Crucial representativeness check: a single eyewitness or dissenter proves one experience happened—not that most people shared it.',
  },
  staged_vs_private: {
    label: 'Public performance vs private view',
    tag: STRATEGY_LABELS.sourcing,
    confirm: 'Sharp sourcing move: public portraits, decrees, and posters perform for an audience, whereas private letters or diaries speak differently.',
  },
  media_audience_filter: {
    label: 'Filtered for public audience',
    tag: STRATEGY_LABELS.sourcing,
    confirm: 'Good media check: cartoons, posters, and maps always simplify or exaggerate to persuade or inform a particular public audience.',
  },
  surface_similarity_trap: {
    label: 'Loose link — don’t force it',
    tag: STRATEGY_LABELS.context,
    confirm: 'Disciplined caution: spotting a keyword echo across different settings is only useful if you test whether the historical mechanisms actually match.',
  },
  state_absent_infer: {
    label: 'Official law is off-screen',
    tag: STRATEGY_LABELS.silence,
    confirm: 'Sharp gap check: hearing two voices from below shows lived impact, but you still need official records to test state intentions.',
  },
  same_side_echo: {
    label: 'Same side of archive',
    tag: STRATEGY_LABELS.silence,
    confirm: 'Good archival awareness: both records sit in a similar layer of society, leaving other groups outside the frame.',
  },
  missing_middle_ground: {
    label: 'Silent majority still missing',
    tag: STRATEGY_LABELS.representativeness,
    confirm: 'Important check: dramatic records from rulers or protesters often leave out quiet, everyday people caught in the middle.',
  },
  context_beyond_frame: {
    label: 'Crucial context sits off-page',
    tag: STRATEGY_LABELS.context,
    confirm: 'Smart historical instinct: primary sources never explain themselves—you always need wider unit knowledge to weigh their significance.',
  },

  // Metadata-contradicted distractors
  distractor_both_elite: {
    label: 'Both are official elite records',
    tag: STRATEGY_LABELS.sourcing,
    distractorReply: 'Check the voice badges again—at least one source here comes directly from ordinary eyewitnesses or dissenters, not elites.',
  },
  distractor_few_years_apart: {
    label: 'Only a few years apart',
    tag: STRATEGY_LABELS.timescale,
    distractorReply: 'Check the dates above each card—these records sit decades or centuries apart, not just a few years.',
  },
  distractor_centuries_apart: {
    label: 'Centuries of different context',
    tag: STRATEGY_LABELS.timescale,
    distractorReply: 'Look again at the date pills—both sources come from the very same era, just a short time apart.',
  },
  distractor_identical_medium: {
    label: 'Both use identical formats',
    tag: STRATEGY_LABELS.sourcing,
    distractorReply: 'Look at the medium badges—one source is a visual or private record while the other uses a contrasting format.',
  },
  distractor_grassroots_only: {
    label: 'Both come from ordinary people',
    tag: STRATEGY_LABELS.silence,
    distractorReply: 'Check the voice badges—both sources actually originate from authority, official, or elite creators rather than ordinary people.',
  },
};

export function getTap2ChipFeedback(chipObj, signals) {
  const def = CATCH_DICTIONARY[chipObj.id] || CATCH_DICTIONARY.context_beyond_frame;
  if (chipObj.rank === 'distractor') {
    return {
      id: chipObj.id,
      label: def.label,
      rank: 'distractor',
      tag: def.tag,
      message: def.distractorReply,
      discussion: 'Re-read the Date, Voice, and Medium pills above Source A and Source B—which real catch actually applies to this pair?',
    };
  }
  const gapHint = fmtGapApart(signals);
  return {
    id: chipObj.id,
    label: def.label,
    rank: chipObj.rank,
    tag: def.tag,
    message:
      chipObj.rank === 'best'
        ? def.confirm
        : `Also true here (${gapHint}): ${def.confirm.charAt(0).toLowerCase()}${def.confirm.slice(1)}`,
  };
}
