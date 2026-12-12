/**
 * Confidence Calibration & Trap Mirror Engine
 *
 * Implements a zero-timer, zero-server, non-punitive 3-state confidence check
 * (Guessing / Fairly Sure / Certain) and end-of-round Calibration Mirror with a
 * local 7-day Caught Trap queue (`hh_calibration_traps_v1`).
 *
 * Grounded in Butterfield & Metcalfe (2001, 2006), Metcalfe & Finn (2011),
 * Butler, Fazio & Marsh (2011), Bjork & Bjork (2011), and EEF Metacognition (2025).
 */

import { isKs2UnitId } from '../utils/ks2_mode.js';

export const TRAPS_STORAGE_KEY = 'hh_calibration_traps_v1';
export const CALIBRATION_ENABLED_KEY = 'hh_calibration_enabled_v1';
export const TRAP_RESURFACE_MS = 7 * 24 * 60 * 60 * 1000;
export const MAX_STORED_TRAPS = 50;

export const CALIBRATION_LEVELS = ['guessing', 'fairly_sure', 'certain'];

function escapeHtml(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getSafeStorage() {
  try {
    if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
      return globalThis.localStorage;
    }
  } catch (_) {}
  return null;
}

export function isCalibrationEnabled() {
  const ls = getSafeStorage();
  if (!ls) return true;
  try {
    const raw = ls.getItem(CALIBRATION_ENABLED_KEY);
    if (raw === '0' || raw === 'false') return false;
  } catch (_) {}
  return true;
}

export function setCalibrationEnabled(enabled) {
  const ls = getSafeStorage();
  if (!ls) return Boolean(enabled);
  try {
    ls.setItem(CALIBRATION_ENABLED_KEY, enabled ? '1' : '0');
  } catch (_) {}
  return Boolean(enabled);
}

/**
 * Returns age-calibrated copy for Standard (KS3/GCSE) and KS2 (Ages 7–11).
 * Strictly zero KS3/GCSE jargon in KS2 copy.
 */
export function getCalibrationCopy(isKs2 = false) {
  if (isKs2) {
    return {
      isKs2: true,
      promptLabel: 'How sure do you feel?',
      idleHint: 'Tap an answer above, then pick how sure you feel.',
      toggleLabel: 'Sureness Check',
      levels: [
        { id: 'guessing', label: 'Having a Guess', shortLabel: 'Guess', icon: '🎲' },
        { id: 'fairly_sure', label: 'Pretty Sure', shortLabel: 'Pretty Sure', icon: '🤔' },
        { id: 'certain', label: 'Definitely!', shortLabel: 'Definitely!', icon: '💡' },
      ],
      mirrorTitle: 'How Sure Were You?',
      mirrorSub: 'Checking what felt tricky helps your brain remember the real clues.',
      buckets: {
        solid: 'Locked In',
        lucky: 'Lucky Guesses',
        trap: 'Tricky Traps',
        learn: 'New Clues',
      },
      pickedLabel: 'You picked',
      recordLabel: 'Real clue',
      trapsHeading: 'Tricky Traps You Spotted',
      practiceTrapsLabel: 'Practise Tricky Traps',
      practiceBothLabel: 'Practise Traps & Guesses',
      practiceLuckyLabel: 'Re-Check Lucky Guesses',
      doneLabel: 'Done for Now',
      dueBannerTitle: (n) =>
        `Memory Re-Check: ${n} tricky ${n === 1 ? 'trap' : 'traps'} ready for a quick look`,
      dueBannerSub:
        'You felt sure on these last week, so checking them again helps the real clue stick.',
      dueBannerBtn: 'Try Memory Re-Check',
    };
  }

  return {
    isKs2: false,
    promptLabel: 'How sure are you?',
    idleHint: 'Pick an answer above, then rate how sure you feel.',
    toggleLabel: 'Confidence Check',
    levels: [
      { id: 'guessing', label: 'Guessing', shortLabel: 'Guessing', icon: '🎲' },
      { id: 'fairly_sure', label: 'Fairly Sure', shortLabel: 'Fairly Sure', icon: '🤔' },
      { id: 'certain', label: 'Certain', shortLabel: 'Certain', icon: '🎯' },
    ],
    mirrorTitle: 'Calibration Mirror',
    mirrorSub: 'Comparing how sure you felt with what you recalled.',
    buckets: {
      solid: 'Solid',
      lucky: 'Lucky Hits',
      trap: 'Traps Caught',
      learn: 'To Learn',
    },
    pickedLabel: 'You picked',
    recordLabel: 'Historical record',
    trapsHeading: 'Caught Traps to Review',
    practiceTrapsLabel: 'Practise Caught Traps',
    practiceBothLabel: 'Practise Traps & Lucky',
    practiceLuckyLabel: 'Re-Check Lucky Hits',
    doneLabel: 'Done for Now',
    dueBannerTitle: (n) =>
      `7-Day Trap Re-Check: ${n} caught ${n === 1 ? 'trap' : 'traps'} ready to confirm`,
    dueBannerSub:
      'Optional warm-up on items where a confident slip happened a week ago.',
    dueBannerBtn: 'Re-Check Traps',
  };
}

/**
 * Classifies (confidence, isCorrect) into one of the 4 Calibration Mirror buckets
 * and calm, non-punitive feedback copy.
 */
export function classifyCalibrationOutcome(confidence, isCorrect, isKs2 = false) {
  const normConf = CALIBRATION_LEVELS.includes(confidence) ? confidence : null;

  if (!normConf) {
    if (isCorrect) {
      return {
        confidence: null,
        isCorrect: true,
        uncalibrated: true,
        bucket: 'solid',
        tone: 'emerald',
        badge: isKs2 ? 'Spot On!' : 'Correct!',
        title: isKs2 ? 'Spot On!' : 'Correct!',
        subtext: '',
      };
    }
    return {
      confidence: null,
      isCorrect: false,
      uncalibrated: true,
      bucket: 'learn',
      tone: 'slate',
      badge: isKs2 ? 'Now You Know' : 'Worth Revisiting',
      title: isKs2 ? 'Not Quite — Clue Unlocked' : 'Not Quite — Key Takeaway',
      subtext: '',
    };
  }

  if (normConf === 'certain' && isCorrect) {
    return {
      confidence: normConf,
      isCorrect: true,
      uncalibrated: false,
      bucket: 'solid',
      tone: 'emerald',
      badge: isKs2 ? 'Locked In' : 'Solid Knowledge',
      title: isKs2 ? 'Locked In!' : 'Solid Knowledge',
      subtext: isKs2
        ? 'Brilliant — you were sure and you got it right!'
        : 'Confirmed — your confidence matched the historical record.',
    };
  }

  if (normConf === 'fairly_sure' && isCorrect) {
    return {
      confidence: normConf,
      isCorrect: true,
      uncalibrated: false,
      bucket: 'solid',
      tone: 'emerald',
      badge: isKs2 ? 'Getting Stronger' : 'Growing Solid',
      title: isKs2 ? 'Getting Stronger!' : 'Growing Solid',
      subtext: isKs2
        ? 'Nice work — you are getting really confident with this clue.'
        : 'Good recall — one more check later will lock it in completely.',
    };
  }

  if (normConf === 'guessing' && isCorrect) {
    return {
      confidence: normConf,
      isCorrect: true,
      uncalibrated: false,
      bucket: 'lucky',
      tone: 'sky',
      badge: isKs2 ? 'Lucky Guess' : 'Lucky Hit',
      title: isKs2 ? 'Lucky Guess!' : 'Lucky Hit — worth re-checking later',
      subtext: isKs2
        ? 'Right answer! Because it was a guess, let’s check it once more later so it sticks.'
        : 'Right answer, but it was a guess — re-check this one later so it sticks without guessing.',
    };
  }

  if (normConf === 'certain' && !isCorrect) {
    return {
      confidence: normConf,
      isCorrect: false,
      uncalibrated: false,
      bucket: 'trap',
      tone: 'trap',
      badge: isKs2 ? 'Tricky Trap Spotted' : 'High-Confidence Trap Caught',
      title: isKs2 ? 'Tricky Trap Spotted!' : 'High-Confidence Trap Caught',
      subtext: isKs2
        ? 'Good catch! Spotting a tricky trap now helps your brain remember the real clue.'
        : 'Catching a confident slip is one of the fastest ways to make the true fact stick.',
    };
  }

  if (normConf === 'fairly_sure' && !isCorrect) {
    return {
      confidence: normConf,
      isCorrect: false,
      uncalibrated: false,
      bucket: 'learn',
      tone: 'slate',
      badge: isKs2 ? 'Good Try' : 'Good Check',
      title: isKs2 ? 'Good Try — Now You Know!' : 'Good Check — Worth Revisiting',
      subtext: isKs2
        ? 'Close! Have a quick look at the real clue below.'
        : 'Clarifying a near-miss now sharpens your recall.',
    };
  }

  // guessing + false
  return {
    confidence: normConf,
    isCorrect: false,
    uncalibrated: false,
    bucket: 'learn',
    tone: 'slate',
    badge: isKs2 ? 'Good Guess' : 'Honest Guess',
    title: isKs2 ? 'Good Guess — Clue Unlocked!' : 'Honest Guess — Clue Unlocked',
    subtext: isKs2
      ? 'Great honesty! Now you have the real clue for next time.'
      : 'No penalty for guessing honestly — read the takeaway below.',
  };
}

function sanitizeTrapRecord(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const id = String(raw.id || '').trim().slice(0, 120);
  const q = String(raw.q || '').trim().slice(0, 500);
  const a = String(raw.a || '').trim().slice(0, 400);
  if (!id || !q || !a) return null;

  const caughtAt = Number.isFinite(Number(raw.caughtAt)) ? Number(raw.caughtAt) : Date.now();
  const dueAt = Number.isFinite(Number(raw.dueAt))
    ? Number(raw.dueAt)
    : caughtAt + TRAP_RESURFACE_MS;

  const opts = Array.isArray(raw.options)
    ? raw.options.map((o) => String(o ?? '').trim()).filter(Boolean).slice(0, 6)
    : null;

  return {
    id,
    unitId: String(raw.unitId || '').trim().slice(0, 64),
    q,
    a,
    options: opts && opts.length >= 2 ? opts : null,
    source: String(raw.source || '').trim().slice(0, 160),
    explanation: String(raw.explanation || '').trim().slice(0, 600),
    wrongChoice: String(raw.wrongChoice || '').trim().slice(0, 400),
    caughtAt,
    dueAt,
  };
}

export function loadRawTrapStore() {
  const ls = getSafeStorage();
  if (!ls) return [];
  try {
    const raw = ls.getItem(TRAPS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map(sanitizeTrapRecord).filter(Boolean).slice(0, MAX_STORED_TRAPS);
  } catch (_) {
    return [];
  }
}

export function saveRawTrapStore(list) {
  const ls = getSafeStorage();
  if (!ls) return [];
  const clean = (Array.isArray(list) ? list : [])
    .map(sanitizeTrapRecord)
    .filter(Boolean)
    .sort((a, b) => b.caughtAt - a.caughtAt)
    .slice(0, MAX_STORED_TRAPS);
  try {
    ls.setItem(TRAPS_STORAGE_KEY, JSON.stringify(clean));
  } catch (_) {}
  return clean;
}

export function recordCaughtTrap(entry, nowMs = Date.now()) {
  if (!entry || !entry.id || !entry.q || !entry.a) return null;
  const current = loadRawTrapStore().filter((item) => item.id !== entry.id);
  const record = sanitizeTrapRecord({
    ...entry,
    wrongChoice: entry.wrongChoice || entry.chosen || '',
    caughtAt: nowMs,
    dueAt: nowMs + TRAP_RESURFACE_MS,
  });
  if (!record) return null;
  current.unshift(record);
  saveRawTrapStore(current);
  return record;
}

export function resolveCaughtTrap(id) {
  if (!id) return false;
  const current = loadRawTrapStore();
  const next = current.filter((item) => item.id !== id);
  if (next.length !== current.length) {
    saveRawTrapStore(next);
    return true;
  }
  return false;
}

export function getAllCaughtTraps(unitId = null) {
  const list = loadRawTrapStore();
  if (!unitId) return list;
  const target = String(unitId).trim();
  return list.filter((item) => !item.unitId || item.unitId === target);
}

export function getDueTraps(unitId = null, nowMs = Date.now()) {
  return getAllCaughtTraps(unitId).filter((item) => Number(item.dueAt || 0) <= nowMs);
}

/**
 * Creates an in-memory per-round calibration tracker.
 */
export function createCalibrationSession(isKs2 = false) {
  const entries = [];
  const ks2Flag = Boolean(isKs2);

  return {
    isKs2: ks2Flag,
    record({
      id = '',
      unitId = '',
      q = '',
      a = '',
      options = null,
      source = '',
      explanation = '',
      chosen = '',
      confidence = null,
      isCorrect = false,
    } = {}) {
      const resolvedKs2 = ks2Flag || isKs2UnitId(unitId);
      const outcome = classifyCalibrationOutcome(confidence, isCorrect, resolvedKs2);
      const item = {
        id,
        unitId,
        q,
        a,
        options,
        source,
        explanation,
        chosen,
        confidence: outcome.confidence,
        isCorrect: Boolean(isCorrect),
        outcome,
      };
      entries.push(item);

      if (outcome.bucket === 'trap' && id && q && a) {
        recordCaughtTrap({
          id,
          unitId,
          q,
          a,
          options,
          source,
          explanation,
          wrongChoice: chosen,
        });
      } else if (
        isCorrect &&
        id &&
        outcome.confidence &&
        outcome.confidence !== 'guessing'
      ) {
        resolveCaughtTrap(id);
      }

      return outcome;
    },

    getSummary() {
      const counts = { solid: 0, lucky: 0, trap: 0, learn: 0 };
      const traps = [];
      const luckyItems = [];
      let calibratedCount = 0;

      for (const item of entries) {
        if (!item.outcome.uncalibrated) {
          calibratedCount += 1;
        }
        const bucket = item.outcome.bucket || (item.isCorrect ? 'solid' : 'learn');
        counts[bucket] = (counts[bucket] || 0) + 1;
        if (bucket === 'trap') traps.push(item);
        if (bucket === 'lucky') luckyItems.push(item);
      }

      let reflectionText = '';
      if (ks2Flag) {
        if (counts.trap > 0) {
          reflectionText = `You spotted ${counts.trap} tricky ${counts.trap === 1 ? 'trap' : 'traps'}! Catching ${counts.trap === 1 ? 'it' : 'them'} now helps your brain remember the real clue next time.`;
        } else if (counts.lucky >= 2) {
          reflectionText = `${counts.lucky} right answers were lucky guesses — try them once more to lock them in!`;
        } else if (calibratedCount > 0 && counts.solid === calibratedCount) {
          reflectionText = 'You knew what you knew — calm, steady detective work!';
        } else {
          reflectionText = 'Checking how sure you feel helps your brain grow stronger every round.';
        }
      } else if (counts.trap > 0) {
        reflectionText = `You caught ${counts.trap} high-confidence ${counts.trap === 1 ? 'trap' : 'traps'} — spotting ${counts.trap === 1 ? 'it' : 'those'} now is one of the fastest ways to make the right fact stick.`;
      } else if (counts.lucky >= 2) {
        reflectionText = `${counts.lucky} right answers were guesses — running those back once more turns lucky hits into solid recall.`;
      } else if (calibratedCount > 0 && counts.solid === calibratedCount) {
        reflectionText = 'Your confidence matched what you knew — steady, reliable recall.';
      } else {
        reflectionText = 'Honest self-checking builds stronger memory than fast guessing.';
      }

      return {
        total: entries.length,
        calibratedCount,
        counts,
        traps,
        luckyItems,
        reflectionText,
      };
    },

    getTrapPracticeItems() {
      const seen = new Set();
      const ordered = [];
      const pushUnique = (entry) => {
        const key = entry.id || entry.q;
        if (!key || seen.has(key)) return;
        seen.add(key);
        ordered.push({
          id: entry.id,
          unitId: entry.unitId,
          q: entry.q,
          a: entry.a,
          options: entry.options,
          source: entry.source,
          explanation: entry.explanation,
        });
      };

      for (const e of entries) {
        if (e.outcome.bucket === 'trap') pushUnique(e);
      }
      for (const e of entries) {
        if (e.outcome.bucket === 'lucky') pushUnique(e);
      }
      return ordered;
    },
  };
}

export function renderCalibrationToggleHTML({
  enabled = true,
  isKs2 = false,
  id = '',
  onclickAttr = '',
  compact = false,
} = {}) {
  const copy = getCalibrationCopy(isKs2);
  const stateLabel = enabled ? 'On' : 'Off';
  return `
    <button
      type="button"
      ${id ? `id="${escapeHtml(id)}"` : ''}
      role="switch"
      aria-checked="${enabled ? 'true' : 'false'}"
      class="hh-cal-toggle ${enabled ? 'is-on' : 'is-off'} ${compact ? 'is-compact' : ''}"
      ${onclickAttr ? `onclick="${escapeHtml(onclickAttr)}"` : ''}
    >
      <span class="hh-cal-toggle-dot" aria-hidden="true"></span>
      <span>${escapeHtml(copy.toggleLabel)}: <strong>${stateLabel}</strong></span>
    </button>
  `;
}

export function renderConfidenceBarHTML({
  isKs2 = false,
  hasSelection = false,
  disabled = false,
  compact = false,
  getButtonAttrs = null,
} = {}) {
  const copy = getCalibrationCopy(isKs2);

  if (!hasSelection) {
    return `
      <div class="hh-cal-bar is-idle ${compact ? 'is-compact' : ''}" role="status" aria-live="polite">
        <span class="hh-cal-idle-icon" aria-hidden="true">🧭</span>
        <span class="hh-cal-idle-text">${escapeHtml(copy.idleHint)}</span>
      </div>
    `;
  }

  return `
    <div class="hh-cal-bar is-ready ${compact ? 'is-compact' : ''}" role="group" aria-label="${escapeHtml(copy.promptLabel)}">
      <div class="hh-cal-prompt-row">
        <span class="hh-cal-prompt-label">${escapeHtml(copy.promptLabel)}</span>
      </div>
      <div class="hh-cal-btn-grid">
        ${copy.levels
          .map((lvl) => {
            const extraAttrs = typeof getButtonAttrs === 'function' ? getButtonAttrs(lvl.id) : '';
            return `
              <button
                type="button"
                class="hh-cal-btn hh-cal-btn--${lvl.id}"
                data-confidence="${lvl.id}"
                ${disabled ? 'disabled' : ''}
                ${extraAttrs || ''}
              >
                <span class="hh-cal-btn-icon" aria-hidden="true">${lvl.icon}</span>
                <span class="hh-cal-btn-text">${escapeHtml(lvl.label)}</span>
              </button>
            `;
          })
          .join('')}
      </div>
    </div>
  `;
}

export function renderCalibrationFeedbackHTML({
  outcome,
  chosen = '',
  correctAnswer = '',
  explanation = '',
  isKs2 = false,
  compact = false,
} = {}) {
  const copy = getCalibrationCopy(isKs2);
  const tone = outcome?.tone || (outcome?.isCorrect ? 'emerald' : 'slate');
  const title = outcome?.title || (outcome?.isCorrect ? 'Correct!' : 'Review');
  const subtext = outcome?.subtext || '';
  const isTrap = outcome?.bucket === 'trap';

  const trapContrastHtml =
    isTrap && correctAnswer
      ? `
        <div class="hh-cal-trap-contrast">
          ${
            chosen
              ? `<div class="hh-cal-contrast-row is-picked">
                  <span class="hh-cal-contrast-lbl">${escapeHtml(copy.pickedLabel)}:</span>
                  <span class="hh-cal-contrast-val">${escapeHtml(chosen)}</span>
                </div>`
              : ''
          }
          <div class="hh-cal-contrast-row is-record">
            <span class="hh-cal-contrast-lbl">${escapeHtml(copy.recordLabel)}:</span>
            <span class="hh-cal-contrast-val">${escapeHtml(correctAnswer)}</span>
          </div>
        </div>
      `
      : !outcome?.isCorrect && correctAnswer
        ? `
          <div class="hh-cal-answer-line">
            <span>${escapeHtml(copy.recordLabel)}:</span>
            <strong>${escapeHtml(correctAnswer)}</strong>
          </div>
        `
        : '';

  const explHtml = explanation
    ? `<p class="hh-cal-fb-expl">${escapeHtml(explanation)}</p>`
    : '';

  return `
    <div class="hh-cal-feedback tone-${escapeHtml(tone)} ${compact ? 'is-compact' : ''}">
      <div class="hh-cal-fb-head">
        <span class="hh-cal-fb-pill">${escapeHtml(outcome?.badge || title)}</span>
        <strong class="hh-cal-fb-title">${escapeHtml(title)}</strong>
      </div>
      ${subtext ? `<p class="hh-cal-fb-sub">${escapeHtml(subtext)}</p>` : ''}
      ${trapContrastHtml}
      ${explHtml}
    </div>
  `;
}

export function renderCalibrationMirrorHTML({
  summary,
  isKs2 = false,
  compact = false,
  trapReplayBtnId = '',
  trapReplayOnclick = '',
  doneBtnId = '',
  doneOnclick = '',
} = {}) {
  if (!summary || summary.calibratedCount < 1) return '';

  const copy = getCalibrationCopy(isKs2);
  const { counts, traps, luckyItems, reflectionText } = summary;
  const total = Math.max(1, counts.solid + counts.lucky + counts.trap + counts.learn);
  const pct = (n) => Math.round((n / total) * 100);

  const trapItems = traps || [];
  const luckyList = luckyItems || [];
  const hasPracticePool = trapItems.length > 0 || luckyList.length > 0;
  const practiceLabel =
    trapItems.length > 0 && luckyList.length > 0
      ? `${copy.practiceBothLabel} (${trapItems.length + luckyList.length})`
      : trapItems.length > 0
        ? `${copy.practiceTrapsLabel} (${trapItems.length})`
        : `${copy.practiceLuckyLabel} (${luckyList.length})`;

  const trapsDrawerHtml =
    trapItems.length > 0
      ? `
        <details class="hh-cal-traps-details" ${compact ? '' : 'open'}>
          <summary class="hh-cal-traps-summary">
            <span>${escapeHtml(copy.trapsHeading)} (${trapItems.length})</span>
            <span class="hh-cal-traps-chevron" aria-hidden="true">▾</span>
          </summary>
          <div class="hh-cal-traps-list">
            ${trapItems
              .map(
                (t) => `
                  <div class="hh-cal-trap-item">
                    <div class="hh-cal-trap-q">${escapeHtml(t.q)}</div>
                    <div class="hh-cal-trap-pair">
                      <span class="hh-cal-trap-picked"><strong>${escapeHtml(copy.pickedLabel)}:</strong> ${escapeHtml(t.chosen || '—')}</span>
                      <span class="hh-cal-trap-actual"><strong>${escapeHtml(copy.recordLabel)}:</strong> ${escapeHtml(t.a)}</span>
                    </div>
                    ${t.explanation ? `<div class="hh-cal-trap-expl">${escapeHtml(t.explanation)}</div>` : ''}
                  </div>
                `,
              )
              .join('')}
          </div>
        </details>
      `
      : '';

  const actionsHtml =
    hasPracticePool && (trapReplayBtnId || trapReplayOnclick || doneBtnId || doneOnclick)
      ? `
        <div class="hh-cal-mirror-actions">
          ${
            trapReplayBtnId || trapReplayOnclick
              ? `<button
                  type="button"
                  ${trapReplayBtnId ? `id="${escapeHtml(trapReplayBtnId)}"` : ''}
                  class="hh-cal-mirror-btn is-practice"
                  ${trapReplayOnclick ? `onclick="${escapeHtml(trapReplayOnclick)}"` : ''}
                >
                  <span>${escapeHtml(practiceLabel)}</span>
                </button>`
              : ''
          }
          ${
            doneBtnId || doneOnclick
              ? `<button
                  type="button"
                  ${doneBtnId ? `id="${escapeHtml(doneBtnId)}"` : ''}
                  class="hh-cal-mirror-btn is-done"
                  ${doneOnclick ? `onclick="${escapeHtml(doneOnclick)}"` : ''}
                >
                  <span>${escapeHtml(copy.doneLabel)}</span>
                </button>`
              : ''
          }
        </div>
      `
      : '';

  return `
    <section class="hh-cal-mirror ${compact ? 'is-compact' : ''}" aria-label="${escapeHtml(copy.mirrorTitle)}">
      <div class="hh-cal-mirror-head">
        <div>
          <h3 class="hh-cal-mirror-title">${escapeHtml(copy.mirrorTitle)}</h3>
          <p class="hh-cal-mirror-sub">${escapeHtml(copy.mirrorSub)}</p>
        </div>
      </div>

      <div
        class="hh-cal-meter"
        role="img"
        aria-label="${escapeHtml(
          `${counts.solid} ${copy.buckets.solid}, ${counts.lucky} ${copy.buckets.lucky}, ${counts.trap} ${copy.buckets.trap}, ${counts.learn} ${copy.buckets.learn}`,
        )}"
      >
        ${counts.solid > 0 ? `<span class="hh-cal-seg is-solid" style="width:${pct(counts.solid)}%"></span>` : ''}
        ${counts.lucky > 0 ? `<span class="hh-cal-seg is-lucky" style="width:${pct(counts.lucky)}%"></span>` : ''}
        ${counts.trap > 0 ? `<span class="hh-cal-seg is-trap" style="width:${pct(counts.trap)}%"></span>` : ''}
        ${counts.learn > 0 ? `<span class="hh-cal-seg is-learn" style="width:${pct(counts.learn)}%"></span>` : ''}
      </div>

      <div class="hh-cal-chips">
        <div class="hh-cal-chip is-solid">
          <strong>${counts.solid}</strong>
          <span>${escapeHtml(copy.buckets.solid)}</span>
        </div>
        <div class="hh-cal-chip is-lucky">
          <strong>${counts.lucky}</strong>
          <span>${escapeHtml(copy.buckets.lucky)}</span>
        </div>
        <div class="hh-cal-chip is-trap">
          <strong>${counts.trap}</strong>
          <span>${escapeHtml(copy.buckets.trap)}</span>
        </div>
        <div class="hh-cal-chip is-learn">
          <strong>${counts.learn}</strong>
          <span>${escapeHtml(copy.buckets.learn)}</span>
        </div>
      </div>

      <p class="hh-cal-reflection">${escapeHtml(reflectionText)}</p>
      ${trapsDrawerHtml}
      ${actionsHtml}
    </section>
  `;
}
