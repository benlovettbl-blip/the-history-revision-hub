/**
 * Cross-Archive Explorer — Deterministic Disciplinary Rule Engine
 *
 * Pure ES module (zero DOM, zero live LLM calls).
 * Computes 6 derived signals from client-side source metadata, adapts Lens 2
 * across Thematic / Period / Depth timescales, grades each of the 4 historical
 * lenses on a tiered evidential spectrum (`strongest` | `defensible` | `check`),
 * and generates deterministic 3-chip Tap 2 complications ("Spot the Catch").
 */

const DEFAULT_TIMESCALE = { study_type: 'period', span: 100 };

export const LENS_KEYS = ['continuity', 'change', 'voice_shift', 'power_control'];

function getEffectiveScale(unitMeta) {
  const st = unitMeta?.study_type || DEFAULT_TIMESCALE.study_type;
  const span = Number(unitMeta?.span || DEFAULT_TIMESCALE.span);
  if (st === 'thematic' || span >= 200) return 'thematic';
  if (st === 'depth' || span < 50) return 'depth';
  return 'period';
}

function stableHashInt(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Derive deterministic historical comparison signals for a source pair (A, B).
 */
export function derivePairSignals({ anchor, echo, score = 0, mode = 'across', units = {} }) {
  const unitMeta = units[anchor?.u] || DEFAULT_TIMESCALE;
  const courseSpan = Number(unitMeta.span || DEFAULT_TIMESCALE.span);
  const studyType = unitMeta.study_type || DEFAULT_TIMESCALE.study_type;
  const effectiveScale = getEffectiveScale(unitMeta);

  const sameVoiceGroup = Boolean(anchor?.vg && echo?.vg && anchor.vg === echo.vg);
  const bothEliteOrState = anchor?.vg === 'authority' && echo?.vg === 'authority';
  const bothFromBelow = anchor?.vg === 'from_below' && echo?.vg === 'from_below';
  const bothMediaVisual = anchor?.vg === 'media_visual' && echo?.vg === 'media_visual';
  const authorityVsBelow =
    (anchor?.vg === 'authority' && echo?.vg === 'from_below') ||
    (anchor?.vg === 'from_below' && echo?.vg === 'authority');
  const authorityVsMedia =
    (anchor?.vg === 'authority' && echo?.vg === 'media_visual') ||
    (anchor?.vg === 'media_visual' && echo?.vg === 'authority');
  const sameVoiceCategory = Boolean(anchor?.vc && echo?.vc && anchor.vc === echo.vc);

  const sameUnit = anchor?.u === echo?.u;
  const anchorFamily = unitMeta.family || anchor?.u;
  const echoFamily = units[echo?.u]?.family || echo?.u;
  const sameFamily = Boolean(anchorFamily && echoFamily && anchorFamily === echoFamily);
  const sameLessonFlag = Boolean(sameUnit && anchor?.li === echo?.li);

  const hasYears =
    typeof anchor?.yr === 'number' &&
    !Number.isNaN(anchor.yr) &&
    typeof echo?.yr === 'number' &&
    !Number.isNaN(echo.yr);
  const yearGap = hasYears ? Math.abs(anchor.yr - echo.yr) : null;
  const gapRatio = yearGap !== null && courseSpan > 0 ? yearGap / courseSpan : null;

  let dateGapTier = 'phase_shift';
  if (mode === 'across') {
    const diffEra = Boolean(anchor?.era && echo?.era && anchor.era !== echo.era);
    dateGapTier = diffEra || (yearGap !== null && yearGap >= 75) ? 'era_shift' : 'cross_unit_near';
  } else {
    if (yearGap === null) {
      dateGapTier = sameLessonFlag ? 'micro' : 'phase_shift';
    } else if (effectiveScale === 'thematic') {
      if (yearGap < 15) dateGapTier = 'micro';
      else if (yearGap >= 75 || (anchor.era && echo.era && anchor.era !== echo.era)) dateGapTier = 'era_shift';
      else dateGapTier = 'phase_shift';
    } else if (effectiveScale === 'depth') {
      if (yearGap <= 4 || (gapRatio !== null && gapRatio < 0.15)) dateGapTier = 'micro';
      else if (yearGap >= 10 || (gapRatio !== null && gapRatio >= 0.3)) dateGapTier = 'era_shift';
      else dateGapTier = 'phase_shift';
    } else {
      // Period study (50–199 yrs)
      if (yearGap <= 4 || (gapRatio !== null && gapRatio < 0.12)) dateGapTier = 'micro';
      else if (gapRatio !== null && gapRatio >= 0.35) dateGapTier = 'era_shift';
      else dateGapTier = 'phase_shift';
    }
  }

  const mcA = anchor?.mc || 'official_public';
  const mcB = echo?.mc || 'official_public';
  const medA = anchor?.med || '';
  const medB = echo?.med || '';

  let mediumContrast = 'moderate';
  if (
    (mcA === 'visual') !== (mcB === 'visual') ||
    (mcA === 'official_public' && mcB === 'personal_private') ||
    (mcB === 'official_public' && mcA === 'personal_private')
  ) {
    mediumContrast = 'high';
  } else if (medA && medB && medA === medB) {
    mediumContrast = 'none';
  }

  const anchorThemes = Array.isArray(anchor?.th) ? anchor.th : [];
  const echoThemes = Array.isArray(echo?.th) ? echo.th : [];
  const sharedThemes = anchorThemes.filter((t) => echoThemes.includes(t));
  const simScore = Number(score || 0);

  // Calibrated to real corpus gemini-embedding-2 distribution (p10=0.787, p50=0.823, p90=0.865)
  let themeOverlap = 'weak';
  if (sharedThemes.length >= 2 || (sharedThemes.length >= 1 && simScore >= 0.845) || simScore >= 0.86) {
    themeOverlap = 'strong';
  } else if (sharedThemes.length >= 1 || simScore >= 0.805) {
    themeOverlap = 'moderate';
  }

  return {
    mode,
    studyType,
    effectiveScale,
    courseSpan,
    sameVoiceGroup,
    bothEliteOrState,
    bothFromBelow,
    bothMediaVisual,
    authorityVsBelow,
    authorityVsMedia,
    sameVoiceCategory,
    sameUnit,
    sameFamily,
    sameLessonFlag,
    yearGap,
    gapRatio,
    dateGapTier,
    mediumContrast,
    sharedThemes,
    themeOverlap,
    simScore,
    anchor,
    echo,
  };
}

/**
 * Scale-calibrated lens labels & descriptions.
 */
export function getLensOptions(signals, mode = 'across') {
  let changeTitle = 'Turning Point / Change';
  let changeDesc = 'Same theme, but shifted tools, scale, or ideas';

  if (mode === 'over_time') {
    if (signals?.effectiveScale === 'depth') {
      if (signals.dateGapTier === 'micro') {
        changeTitle = 'Same Moment, Different Pressures';
        changeDesc = 'How rival pressures collided inside one crisis';
      } else {
        changeTitle = 'Escalation / Shift';
        changeDesc = 'How policy, threat, or pressure intensified across this study';
      }
    } else if (signals?.effectiveScale === 'period') {
      changeTitle = 'Shift / Turning Point';
      changeDesc = 'How events moved into a distinct new phase';
    }
  }

  return [
    {
      key: 'continuity',
      title: 'Shared Pattern / Continuity',
      desc: 'Recurring pressures, methods, or reactions across time',
    },
    {
      key: 'change',
      title: changeTitle,
      desc: changeDesc,
    },
    {
      key: 'voice_shift',
      title: 'Different Voices / Lenses',
      desc: 'Authority vs ordinary eyewitness, media, or resistance',
    },
    {
      key: 'power_control',
      title: 'State Power vs Everyday Life',
      desc: 'How rule from above met lived experience',
    },
  ];
}

function rawEvaluateSingleLens(lensKey, s) {
  const isOverTime = s.mode === 'over_time';
  const isAcross = !isOverTime;

  if (lensKey === 'continuity') {
    if (s.themeOverlap === 'weak') {
      return {
        tier: 'check',
        patternId: 'TRAP_WEAK_THEME_CONTINUITY',
        pulsePills: ['date', 'medium'],
      };
    }
    if (isOverTime && s.dateGapTier === 'micro') {
      return {
        tier: 'check',
        patternId: 'TRAP_MICRO_GAP_CONTINUITY',
        pulsePills: ['date'],
      };
    }
    if (
      s.themeOverlap === 'strong' &&
      (s.dateGapTier === 'era_shift' || s.dateGapTier === 'phase_shift' || s.dateGapTier === 'cross_unit_near') &&
      (s.sameVoiceGroup || !s.sameLessonFlag)
    ) {
      if (isAcross && s.dateGapTier === 'era_shift') {
        return {
          tier: s.authorityVsBelow ? 'defensible' : 'strongest',
          patternId: s.authorityVsBelow
            ? 'DEFENSIBLE_CONTINUITY_OPPOSING_VOICES'
            : 'STRONG_CONTINUITY_CROSS_ERA',
          pulsePills: ['date'],
        };
      }
      return {
        tier: s.authorityVsBelow ? 'defensible' : 'strongest',
        patternId: s.authorityVsBelow
          ? 'DEFENSIBLE_CONTINUITY_OPPOSING_VOICES'
          : isOverTime && s.effectiveScale === 'thematic'
            ? 'STRONG_CONTINUITY_THEMATIC'
            : 'STRONG_CONTINUITY_SAME_ERA',
        pulsePills: ['date'],
      };
    }
    if (s.dateGapTier === 'era_shift' && isOverTime && s.effectiveScale === 'thematic') {
      return {
        tier: 'defensible',
        patternId: 'DEFENSIBLE_CONTINUITY_THEMATIC_LONG',
        pulsePills: ['date'],
      };
    }
    return {
      tier: 'defensible',
      patternId: s.authorityVsBelow
        ? 'DEFENSIBLE_CONTINUITY_OPPOSING_VOICES'
        : 'DEFENSIBLE_CONTINUITY_MODERATE',
      pulsePills: ['date'],
    };
  }

  if (lensKey === 'change') {
    if (s.sameLessonFlag) {
      return {
        tier: 'check',
        patternId: 'TRAP_SAME_LESSON_CHANGE',
        pulsePills: ['date'],
      };
    }
    if (s.dateGapTier === 'micro') {
      if (isOverTime && s.effectiveScale === 'depth' && !s.sameLessonFlag && s.themeOverlap !== 'weak') {
        return {
          tier: 'defensible',
          patternId: 'DEFENSIBLE_DEPTH_SAME_MOMENT',
          pulsePills: ['date', 'voice'],
        };
      }
      return {
        tier: 'check',
        patternId: s.effectiveScale === 'depth' ? 'TRAP_MICRO_GAP_DEPTH_CHANGE' : 'TRAP_MICRO_GAP_CHANGE',
        pulsePills: ['date'],
      };
    }
    if (isAcross && s.themeOverlap === 'weak') {
      return {
        tier: 'check',
        patternId: 'TRAP_UNCONNECTED_CROSS_CHANGE',
        pulsePills: ['date', 'medium'],
      };
    }
    if (
      (isOverTime && s.dateGapTier === 'era_shift' && s.themeOverlap !== 'weak') ||
      (isAcross && s.dateGapTier === 'era_shift' && s.mediumContrast !== 'none' && s.themeOverlap === 'strong')
    ) {
      return {
        tier: 'strongest',
        patternId:
          isOverTime && s.effectiveScale === 'depth'
            ? 'STRONG_DEPTH_ESCALATION'
            : isOverTime
              ? 'STRONG_CHANGE_THEMATIC_SHIFT'
              : 'STRONG_CHANGE_CROSS_ERA',
        pulsePills: ['date', 'medium'],
      };
    }
    if (s.dateGapTier === 'phase_shift' && s.themeOverlap !== 'weak') {
      return {
        tier: 'defensible',
        patternId: s.effectiveScale === 'depth' ? 'DEFENSIBLE_DEPTH_PHASE_SHIFT' : 'DEFENSIBLE_CHANGE_PHASE_SHIFT',
        pulsePills: ['date'],
      };
    }
    return {
      tier: 'defensible',
      patternId: 'DEFENSIBLE_CHANGE_WEAK_THEME',
      pulsePills: ['date'],
    };
  }

  if (lensKey === 'voice_shift') {
    if (!s.sameVoiceGroup && !s.sameVoiceCategory) {
      return {
        tier: 'strongest',
        patternId: s.authorityVsBelow ? 'STRONG_PUBLIC_VS_PRIVATE_CONTRAST' : 'STRONG_DIFFERENT_VOICES_LENSES',
        pulsePills: ['voice', 'medium'],
      };
    }
    if (s.sameVoiceGroup && !s.sameVoiceCategory && s.mediumContrast !== 'none') {
      return {
        tier: 'defensible',
        patternId: 'DEFENSIBLE_SAME_GROUP_HIGH_MEDIUM_CONTRAST',
        pulsePills: ['voice', 'medium'],
      };
    }
    return {
      tier: 'check',
      patternId: s.bothEliteOrState
        ? 'TRAP_BOTH_AUTHORITY_ON_DIFF_VOICES'
        : s.bothFromBelow
          ? 'TRAP_BOTH_BELOW_ON_DIFF_VOICES'
          : 'TRAP_SAME_LENS_MEDIA_ECHO',
      pulsePills: ['voice'],
    };
  }

  // lensKey === 'power_control'
  if (s.authorityVsBelow && s.themeOverlap !== 'weak') {
    return {
      tier: 'strongest',
      patternId: isAcross && s.dateGapTier === 'era_shift' ? 'STRONG_AUTH_VS_BELOW_CROSS_ERA' : 'STRONG_AUTH_VS_BELOW_SAME_ERA',
      pulsePills: ['voice', 'date'],
    };
  }
  if (s.authorityVsMedia || (s.authorityVsBelow && s.themeOverlap === 'weak')) {
    return {
      tier: 'defensible',
      patternId: s.authorityVsMedia ? 'DEFENSIBLE_AUTH_VS_MEDIA_POWER' : 'DEFENSIBLE_AUTH_VS_BELOW_LOOSE_THEME',
      pulsePills: ['voice'],
    };
  }
  return {
    tier: 'check',
    patternId: s.bothFromBelow
      ? 'TRAP_BOTH_BELOW_NO_STATE'
      : 'TRAP_BOTH_AUTHORITY_NO_EVERYDAY',
    pulsePills: ['voice'],
  };
}

/**
 * Evaluate all 4 lenses simultaneously for a pair so UI can highlight stronger
 * alternatives only if requested or during audit calibration.
 */
export function evaluateAllLenses({ signals, mode = 'across' }) {
  const s = signals?.mode === mode ? signals : { ...signals, mode };
  const results = {};
  for (const key of LENS_KEYS) {
    results[key] = rawEvaluateSingleLens(key, s);
  }
  return results;
}

/**
 * Evaluate a single chosen lens and attach non-spoiler stronger alternatives when `tier === 'check'`.
 */
export function evaluateLens({ lensKey, signals, mode = 'across' }) {
  const all = evaluateAllLenses({ signals, mode });
  const picked = all[lensKey] || all.continuity;
  const strongerSuggestions = LENS_KEYS.filter(
    (k) => k !== lensKey && (all[k].tier === 'strongest' || all[k].tier === 'defensible'),
  ).sort((a, b) => {
    const rank = { strongest: 0, defensible: 1, check: 2 };
    return rank[all[a].tier] - rank[all[b].tier];
  });
  return {
    lensKey,
    ...picked,
    strongerSuggestions,
  };
}

/**
 * Deterministically build 3 tactile Tap 2 chips ("Spot the Catch"):
 *   - 1 `best` (strongest metadata-backed complication)
 *   - 1 `defensible` (secondary true complication)
 *   - 1 `distractor` (provably contradicted by pair metadata)
 */
export function buildTap2Chips({ lensKey, evaluation, signals }) {
  const s = signals;
  const candidates = [];

  // Rank true complications applicable to this pair + lens
  if (s.bothEliteOrState) {
    candidates.push({
      id: 'missing_top_voices',
      priority: lensKey === 'voice_shift' || lensKey === 'power_control' ? 100 : 84,
    });
  }
  if (s.dateGapTier === 'micro' || s.sameLessonFlag) {
    candidates.push({
      id: 'only_few_years_apart',
      priority: lensKey === 'change' || lensKey === 'continuity' ? 98 : 75,
    });
  }
  if (s.mode === 'across' && s.dateGapTier === 'era_shift') {
    candidates.push({
      id: 'different_world_rules',
      priority: lensKey === 'continuity' || lensKey === 'power_control' ? 94 : 80,
    });
  }
  if (s.dateGapTier === 'era_shift' && (lensKey === 'change' || s.effectiveScale === 'thematic')) {
    candidates.push({
      id: 'what_stayed_same',
      priority: lensKey === 'change' ? 95 : 74,
    });
  }
  if (s.anchor?.vg === 'from_below' || s.echo?.vg === 'from_below') {
    candidates.push({
      id: 'one_voice_not_all',
      priority: s.bothFromBelow ? 94 : 78,
    });
  }
  if (s.mediumContrast === 'high') {
    candidates.push({
      id: 'staged_vs_private',
      priority: lensKey === 'voice_shift' ? 92 : 76,
    });
  }
  if (s.bothMediaVisual) {
    candidates.push({
      id: 'media_audience_filter',
      priority: 82,
    });
  }
  if (s.themeOverlap === 'weak') {
    candidates.push({
      id: 'surface_similarity_trap',
      priority: 90,
    });
  }
  if (s.bothFromBelow && lensKey === 'power_control') {
    candidates.push({
      id: 'state_absent_infer',
      priority: 96,
    });
  }

  // Fallback general complications if fewer than 2 matched above
  if (candidates.length < 2) {
    if (s.sameVoiceGroup) {
      candidates.push({ id: 'same_side_echo', priority: 70 });
    } else {
      candidates.push({ id: 'missing_middle_ground', priority: 70 });
    }
    candidates.push({ id: 'context_beyond_frame', priority: 60 });
  }

  // Deduplicate and sort descending
  const seen = new Set();
  const uniqueTrue = [];
  candidates
    .sort((a, b) => b.priority - a.priority)
    .forEach((c) => {
      if (!seen.has(c.id)) {
        seen.add(c.id);
        uniqueTrue.push(c.id);
      }
    });

  const bestId = uniqueTrue[0];
  const secondaryId = uniqueTrue[1] || (bestId === 'context_beyond_frame' ? 'same_side_echo' : 'context_beyond_frame');

  // Choose a distractor that is PROVABLY contradicted by this pair's metadata
  let distractorId = 'distractor_identical_medium';
  if (!s.bothEliteOrState && (s.anchor?.vg === 'from_below' || s.echo?.vg === 'from_below')) {
    distractorId = 'distractor_both_elite';
  } else if (s.dateGapTier === 'era_shift' && (s.yearGap === null || s.yearGap >= 40)) {
    distractorId = 'distractor_few_years_apart';
  } else if (s.dateGapTier === 'micro' || (s.yearGap !== null && s.yearGap <= 6)) {
    distractorId = 'distractor_centuries_apart';
  } else if (s.mediumContrast === 'high') {
    distractorId = 'distractor_identical_medium';
  } else if (s.bothEliteOrState) {
    distractorId = 'distractor_grassroots_only';
  }

  const rawChips = [
    { id: bestId, rank: 'best' },
    { id: secondaryId, rank: 'defensible' },
    { id: distractorId, rank: 'distractor' },
  ];

  // Deterministic seeded shuffle so `best` isn't always slot 0
  const seed = stableHashInt(`${s.anchor?.uid || ''}|${s.echo?.uid || ''}|${lensKey}|${evaluation?.patternId || ''}`);
  const orderIdx = [
    [0, 1, 2],
    [1, 0, 2],
    [1, 2, 0],
    [2, 0, 1],
    [0, 2, 1],
    [2, 1, 0],
  ][seed % 6];

  return orderIdx.map((idx) => rawChips[idx]);
}
