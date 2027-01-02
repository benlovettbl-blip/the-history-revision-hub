import { appStore } from '../store.js';
import { getAssetUrl, resolvePdfUrl } from '../assets.js';
import { updateLeitnerBox, generateQuestionId } from '../../storage.js';
import {
  getSourceTourForAsset,
  isSolemnTour,
} from '../source_tour_engine.js';
import {
  getMasterpiecesForLesson,
  findMasterpieceByExactImagePath,
} from '../../data/lesson_masterpiece_map.js';
import {
  getWorkbookTaskAnchorSync as getWorkbookTaskAnchor,
  isStaffModeActive,
  canAccessUnitPdfs,
  getUnitCatalogEntrySync,
} from '../../data/unit_runtime_loader.js';
import { resolveLessonPdfSliceInfo } from '../lesson_pdf_slicer.js';
import {
  renderClassroomDeskLocatorHTML,
  renderClassroomDeskResourcesMenuItemsHTML,
} from '../classroom_spotlight_and_locator.js';
import {
  parseDurationToSeconds,
  formatShortDuration,
  formatProminentDuration,
  cleanVideoDisplayTitle,
  getSortedLessonVideos,
  formatInteractiveTimestamps,
  formatShortChannelBadge,
} from '../video_utils.js';
import { resolvePostcardsForUnit } from '../../data/postcards_helper.js';
import { renderLocalityLensBarHtml } from '../local_history_customiser.js';
import { renderGcseDoNowPanelHTML, initGcseDoNowEngine } from '../gcse_donow_engine.js';
import {
  getLessonInfographicCount,
  getLessonInfographicsSync,
} from '../../infographic_viewer.js';
import { getIconicLessonVisuals } from '../../data/iconic_lesson_visuals.js';
import { getStepIntoForLesson } from '../../data/step_into_catalog.js';
import {
  checkIsKs2,
  checkIsKs3,
  checkIsGCSE,
  formatBold,
} from './lesson_taxonomy.js';
import {
  jumpToNarrativeBlock,
  isPaintingSource,
} from './source_drawer_renderer.js';

export function lookupLessonVocabEntry(rawTerm, lessonObj) {
  if (!rawTerm) return { term: '', phonetic: '' };
  if (typeof rawTerm === 'object') {
    const t = String(rawTerm.term || '').trim();
    const p = String(rawTerm.phonetic || rawTerm.pronunciation || '').trim();
    if (p || !lessonObj) return { term: t, phonetic: p };
  }
  const termStr = typeof rawTerm === 'object' ? String(rawTerm.term || '').trim() : String(rawTerm || '').trim();
  if (!termStr) return { term: '', phonetic: '' };
  const list = Array.isArray(lessonObj?.vocab)
    ? lessonObj.vocab
    : Array.isArray(lessonObj?.vocabulary)
      ? lessonObj.vocabulary
      : [];
  const lower = termStr.toLowerCase();
  const match = list.find(
    (v) => v && typeof v === 'object' && String(v.term || '').trim().toLowerCase() === lower,
  );
  const phonetic = match ? String(match.phonetic || match.pronunciation || '').trim() : '';
  return { term: termStr, phonetic };
}

export function renderSpeakableVocabChipHTML(rawTerm, lessonObj = null, opts = {}) {
  const { term, phonetic } = lookupLessonVocabEntry(rawTerm, lessonObj);
  if (!term) return '';
  const safeJs = term
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/"/g, '&quot;')
    .replace(/\r?\n/g, ' ');
  const safeAttr = term
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  const safePhoneticHtml = phonetic
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  const safePhoneticAttr = safePhoneticHtml.replace(/"/g, '&quot;');
  const speakTitle = phonetic
    ? `Pronounce ${safeAttr} [${safePhoneticAttr}]`
    : `Pronounce ${safeAttr} (British English)`;

  if (opts.interactive === false) {
    return `<button type="button" class="vocab-pronounce-btn wb-static-speak-pill" onclick="event.stopPropagation(); if (window.speakVocabWord) { window.speakVocabWord('${safeJs}', this); }" title="${speakTitle}"><i class="fa-solid fa-volume-high"></i><span>${term}</span>${phonetic ? `<span class="vocab-phonetic-tag">[${safePhoneticHtml}]</span>` : ''}</button>`;
  }

  const isSourceVariant = opts.variant === 'source';
  const baseTitle =
    opts.title ||
    (isSourceVariant
      ? 'In Source / Provenance (useful for quotes & NOP — tap word to cross off)'
      : opts.variant === 'own'
        ? 'External Own Knowledge (beyond the source — tap word to cross off)'
        : 'Tap word to cross off once used');
  const chipTitle = phonetic ? `${baseTitle} • [${safePhoneticAttr}]` : baseTitle;
  const bg = isSourceVariant ? '#eff6ff' : '#f0fdfa';
  const border = isSourceVariant ? '#bfdbfe' : '#99f6e4';
  const color = isSourceVariant ? '#1e40af' : '#115e59';

  return `<span class="wb-interactive-chip wb-vocab-speak-chip" data-action="toggle-wb-chip" role="button" tabindex="0" title="${chipTitle}" style="background: ${bg}; border: 1px solid ${border}; color: ${color}; font-size: 0.8rem; font-weight: 700; padding: 2px 6px 2px 9px; border-radius: 12px;"><span class="wb-chip-term-text">${term}</span>${phonetic ? `<span class="wb-chip-phonetic-hint">[${safePhoneticHtml}]</span>` : ''}<button type="button" class="wb-chip-speak-btn no-print" onclick="event.stopPropagation(); if (window.speakVocabWord) { window.speakVocabWord('${safeJs}', this); }" title="${speakTitle}" aria-label="${speakTitle}"><i class="fa-solid fa-volume-high"></i></button></span>`;
}

export function getGoldenSentenceExemplar(lesson, vocabTermsList = []) {
  if (lesson && lesson.vocab_golden_sentence) {
    return lesson.vocab_golden_sentence;
  }
  const terms =
    vocabTermsList && vocabTermsList.length > 0
      ? vocabTermsList
      : lesson && lesson.vocab
        ? lesson.vocab.map((v) => (v.term || '').trim()).filter(Boolean)
        : [];
  const t1 = terms[0] || 'the initial developments';
  const t2 = terms[1] || 'subsequent events';
  return `Although ${t1} significantly shaped the early trajectory of this era, ${t2} proved equally decisive because it fundamentally transformed the social and political balance of power.`;
}
if (typeof window !== 'undefined') {
  window.getGoldenSentenceExemplar = getGoldenSentenceExemplar;
}

export function getOddOneOutExemplars(lesson, vocabTermsList = [], isKs2 = false) {
  if (
    lesson &&
    Array.isArray(lesson.vocab_odd_one_out_exemplars) &&
    lesson.vocab_odd_one_out_exemplars.length > 0
  ) {
    return lesson.vocab_odd_one_out_exemplars;
  }
  const isKs2Effective = Boolean(
    isKs2 ||
      (lesson && lesson.is_ks2) ||
      (typeof window !== 'undefined' && String(window.currentUnitId || '').toLowerCase().startsWith('ks2_'))
  );
  const terms =
    vocabTermsList && vocabTermsList.length > 0
      ? vocabTermsList
      : lesson && lesson.vocab
        ? lesson.vocab.map((v) => (v.term || '').trim()).filter(Boolean)
        : [];

  if (terms.length < 3) {
    return [
      {
        title: isKs2Effective ? 'Different Ways to Group Words' : 'Categorical Distinction',
        trio: terms.slice(0, 3),
        odd: terms[0] || 'Term 1',
        reason: isKs2Effective
          ? 'Historians can group words in more than one way — for example by whether they describe real objects, people, or big wartime rules!'
          : 'Multiple valid historical criteria can distinguish these terms depending on whether you group by political authority, economic trade, or ideological perspective.',
      },
    ];
  }

  const t0 = terms[0];
  const t1 = terms[1];
  const t2 = terms[2];
  const t3 = terms[3] || terms[0];
  const last = terms[terms.length - 1];

  if (isKs2Effective) {
    return [
      {
        title: 'Everyday Object or Place vs Big Historical Idea',
        trio: [t0, t1, last],
        odd: last,
        reason: `You could link ${t0} and ${t1} if they describe real objects, places, or roles people saw at the time, while ${last} describes a bigger rule, event, or historical idea.`,
      },
      {
        title: 'People Taking Action vs Rules & Warnings',
        trio: [t0, t1, t2],
        odd: t2,
        reason: `Discuss with your partner: do ${t0} and ${t1} connect to how ordinary families or helpers acted, while ${t2} connects to an official government rule, machine, or warning?`,
      },
      {
        title: 'What Happened First vs What Came Next',
        trio: [t1, t2, t3],
        odd: t1,
        reason: `Check the timeline: did ${t1} happen first as a starting trigger, while ${t2} and ${t3} show how people responded afterwards?`,
      },
    ];
  }

  return [
    {
      title: 'Structural Entity vs Broader Concept / Event',
      trio: [t0, t1, last],
      odd: last,
      reason: `${t0} and ${t1} represent concrete institutions or organised polities of this era, whereas ${last} represents a broader concept, event, or overarching historical perspective.`,
    },
    {
      title: 'Regional / Operational Scope',
      trio: [t0, t1, t2],
      odd: t2,
      reason: `While ${t0} and ${t1} operated primarily within the central political power structures of this period, ${t2} played a distinct economic, religious, or external role.`,
    },
    {
      title: 'Cause vs Systemic Consequence',
      trio: [t1, t2, t3],
      odd: t1,
      reason: `${t1} acted as an initial catalyst, whereas ${t2} and ${t3} were sustained, institutional consequences that developed across multiple generations.`,
    },
  ];
}
if (typeof window !== 'undefined') {
  window.getOddOneOutExemplars = getOddOneOutExemplars;
}

export function getRetrievalStarterActions(lesson, currentUnitId) {
  return `
    <button class="btn btn-primary" data-action="switch-view" data-view="interactive" data-unit="${currentUnitId || ''}" style="display: inline-flex; align-items: center; gap: 8px; font-size: 0.88rem; padding: 8px 16px; background: #2563eb; color: #ffffff; border: none; font-weight: 600; border-radius: 6px; cursor: pointer; box-shadow: 0 2px 5px rgba(37,99,235,0.25); transition: all 0.2s ease;">
      <i class="fa-solid fa-circle-question" style="color: #fde047;"></i>
      Jump to Unit Quizzing
    </button>
  `;
}

export function renderDoNowInlineTimerHTML(timerId = 'donow-timer') {
  return `
    <div class="donow-inline-timer-bar" id="${timerId}-bar" style="display: inline-flex; align-items: center; gap: 5px; flex-wrap: wrap; background: #ffffff; border: 1.2px solid #cbd5e1; border-radius: 20px; padding: 2.5px 8px; box-shadow: 0 1px 2px rgba(0,0,0,0.03);">
      <i class="fa-solid fa-stopwatch" style="color: #0284c7; font-size: 0.85rem; margin-left: 2px;"></i>
      <span id="${timerId}-display" style="font-size: 0.95rem; font-weight: 800; font-family: 'Courier New', monospace; color: #0f172a; min-width: 44px; text-align: center;">05:00</span>
      <span id="${timerId}-summary-badge" style="display: none;">05:00</span>
      <span id="${timerId}-mode-pill" style="display: none;">5 Mins</span>
      
      <div id="${timerId}-presets" style="display: inline-flex; align-items: center; gap: 3px;">
        <button type="button" class="btn-timer-pill" data-sec="180" onclick="event.stopPropagation(); window.setDoNowTimerPreset('${timerId}', 180);" style="padding: 1px 6px; font-size: 0.7rem; font-weight: 700; border-radius: 10px; border: 1px solid #cbd5e1; background: #ffffff; color: #475569; cursor: pointer;" title="3 minutes">3m</button>
        <button type="button" class="btn-timer-pill active-preset" data-sec="300" onclick="event.stopPropagation(); window.setDoNowTimerPreset('${timerId}', 300);" style="padding: 1px 6px; font-size: 0.7rem; font-weight: 700; border-radius: 10px; border: 1.2px solid #0284c7; background: #e0f2fe; color: #0284c7; cursor: pointer;" title="5 minutes">5m</button>
        <button type="button" class="btn-timer-pill" data-sec="480" onclick="event.stopPropagation(); window.setDoNowTimerPreset('${timerId}', 480);" style="padding: 1px 6px; font-size: 0.7rem; font-weight: 700; border-radius: 10px; border: 1px solid #cbd5e1; background: #ffffff; color: #475569; cursor: pointer;" title="8 minutes">8m</button>
        <button type="button" class="btn-timer-pill" data-sec="600" onclick="event.stopPropagation(); window.setDoNowTimerPreset('${timerId}', 600);" style="padding: 1px 6px; font-size: 0.7rem; font-weight: 700; border-radius: 10px; border: 1px solid #cbd5e1; background: #ffffff; color: #475569; cursor: pointer;" title="10 minutes">10m</button>
        <button type="button" class="btn-timer-pill" data-sec="900" onclick="event.stopPropagation(); window.setDoNowTimerPreset('${timerId}', 900);" style="padding: 1px 6px; font-size: 0.7rem; font-weight: 700; border-radius: 10px; border: 1px solid #cbd5e1; background: #ffffff; color: #475569; cursor: pointer;" title="15 minutes">15m</button>
      </div>

      <div style="display: inline-flex; align-items: center; gap: 2px; border-left: 1px solid #e2e8f0; padding-left: 4px;">
        <button type="button" id="${timerId}-sub1-btn" onclick="event.stopPropagation(); window.toggleDoNowTimer('${timerId}', 'sub1');" style="padding: 1px 5px; font-size: 0.68rem; font-weight: 700; border-radius: 8px; border: 1px solid #e2e8f0; background: #f8fafc; color: #475569; cursor: pointer;" title="Subtract 1 minute">−1m</button>
        <button type="button" id="${timerId}-add1-btn" onclick="event.stopPropagation(); window.toggleDoNowTimer('${timerId}', 'add1');" style="padding: 1px 5px; font-size: 0.68rem; font-weight: 700; border-radius: 8px; border: 1px solid #e2e8f0; background: #f8fafc; color: #475569; cursor: pointer;" title="Add 1 minute">+1m</button>
      </div>

      <button type="button" class="btn-timer-ctl" id="${timerId}-start-btn" onclick="event.stopPropagation(); window.toggleDoNowTimer('${timerId}', 'start');" style="padding: 2px 8px; font-weight: 700; font-size: 0.73rem; border-radius: 12px; cursor: pointer; background: #0284c7; color: #ffffff; border: none; display: inline-flex; align-items: center; gap: 3px;" title="Start countdown">
        <i class="fa-solid fa-play" style="font-size: 0.6rem;"></i> Start
      </button>
      <button type="button" class="btn-timer-ctl" id="${timerId}-pause-btn" onclick="event.stopPropagation(); window.toggleDoNowTimer('${timerId}', 'pause');" style="padding: 2px 8px; font-weight: 700; font-size: 0.73rem; border-radius: 12px; cursor: pointer; background: #f59e0b; color: #ffffff; border: none; display: none; align-items: center; gap: 3px;" title="Pause countdown">
        <i class="fa-solid fa-pause" style="font-size: 0.6rem;"></i> Pause
      </button>
      <button type="button" id="${timerId}-reset-btn" onclick="event.stopPropagation(); window.toggleDoNowTimer('${timerId}', 'reset');" style="padding: 2px 5px; font-size: 0.72rem; color: #64748b; background: transparent; border: none; cursor: pointer;" title="Reset timer">
        <i class="fa-solid fa-rotate-right"></i>
      </button>
      <button type="button" id="${timerId}-sound-btn" onclick="event.stopPropagation(); window.toggleDoNowTimerSound('${timerId}');" style="padding: 2px 5px; font-size: 0.72rem; color: #64748b; background: transparent; border: none; cursor: pointer;" title="Toggle audio chime">
        <i class="fa-solid fa-bell-slash" id="${timerId}-sound-icon"></i>
      </button>
    </div>
  `;
}

export function renderDoNowHeaderWithTimerHTML({
  timerId = 'donow-timer',
  title = 'Do Now Tasks',
  badgeText = 'Prior Knowledge',
  icon = 'fa-solid fa-list-check',
  showRevealAll = true,
  includeTimer = true,
}) {
  return `
    <div class="donow-streamlined-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; padding-bottom: 6px; border-bottom: 1px solid #e2e8f0; flex-wrap: wrap; gap: 8px;">
      <!-- Title & Pedagogical Badge -->
      <div style="display: flex; align-items: center; gap: 8px; min-width: 0; flex-wrap: wrap;">
        <span style="font-weight: 800; font-size: 0.92rem; color: #0f172a; display: inline-flex; align-items: center; gap: 6px; white-space: nowrap;">
          <i class="${icon}" style="color: #0284c7;"></i> ${title}
        </span>
        ${badgeText ? `<span style="font-size: 0.68rem; font-weight: 700; color: #475569; background: #f1f5f9; border: 1px solid #e2e8f0; padding: 1.5px 7px; border-radius: 10px; text-transform: uppercase; letter-spacing: 0.4px;">${badgeText}</span>` : '<!--DONOW_SUBTITLE_SLOT-->'}
      </div>

      <!-- Discreet Inline Stopwatch Timer -->
      ${includeTimer ? renderDoNowInlineTimerHTML(timerId) : ''}

      <!-- Actions on Far Right: Reveal All Answers -->
      <div style="display: flex; align-items: center; gap: 8px; margin-left: auto;">
        ${showRevealAll
      ? `
          <button class="btn btn-secondary btn-sm" data-action="toggle-all-answers" onclick="if(window.toggleAllAnswers){window.toggleAllAnswers(this);}event.stopPropagation();" style="font-size: 0.78rem; font-weight: 700; padding: 3px 10px; border-radius: 6px; border: 1px solid #cbd5e1; background: #ffffff; color: #334155; cursor: pointer; display: inline-flex; align-items: center; gap: 5px;">
            <i class="fa-solid fa-eye" style="color: #0284c7; font-size: 0.72rem;"></i>
            <span>Reveal All Answers</span>
          </button>
        `
      : ''
    }
      </div>
    </div>
  `;
}

export function renderDoNowTimerBarHTML(timerId = 'donow-timer') {
  return `
    <div class="donow-timer-bar" id="${timerId}-bar" style="grid-column: 1 / -1; width: 100%; display: flex; flex-direction: column; gap: 8px; background: #ffffff; border: 1.5px solid #cbd5e1; border-left: 4px solid #0284c7; border-radius: 8px; padding: 10px 14px; margin-bottom: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.03); box-sizing: border-box;">
      <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px;">
        <!-- Left: Stopwatch icon + display + mode -->
        <div style="display: flex; align-items: center; gap: 10px;">
          <div style="width: 34px; height: 34px; border-radius: 6px; background: #e0f2fe; color: #0284c7; display: flex; align-items: center; justify-content: center; font-size: 1.1rem; flex-shrink: 0;">
            <i class="fa-solid fa-stopwatch"></i>
          </div>
          <div>
            <div style="display: flex; align-items: center; gap: 8px;">
              <span style="font-size: 0.72rem; font-weight: 700; text-transform: uppercase; color: #64748b; letter-spacing: 0.05em;">Retrieval Timer</span>
              <span id="${timerId}-mode-pill" style="font-size: 0.7rem; font-weight: 700; color: #0369a1; background: #f0f9ff; padding: 1px 6px; border-radius: 10px; border: 1px solid #bae6fd;">5 Mins</span>
            </div>
            <div style="font-size: 1.35rem; font-weight: 800; font-family: 'Courier New', monospace; color: #0f172a; line-height: 1.1;" id="${timerId}-display">05:00</div>
          </div>
        </div>

        <!-- Center: Quick Preset Pills (Flexi Timer for Teachers) -->
        <div class="timer-preset-pills" id="${timerId}-presets" style="display: flex; align-items: center; gap: 5px; flex-wrap: wrap;">
          <span style="font-size: 0.72rem; font-weight: 700; color: #64748b; margin-right: 2px;">Presets:</span>
          <button type="button" class="btn-timer-pill" data-sec="120" onclick="event.stopPropagation(); window.setDoNowTimerPreset('${timerId}', 120);" style="padding: 3px 8px; font-size: 0.75rem; font-weight: 700; border-radius: 4px; border: 1px solid #cbd5e1; background: #f8fafc; color: #334155; cursor: pointer;">2m</button>
          <button type="button" class="btn-timer-pill" data-sec="180" onclick="event.stopPropagation(); window.setDoNowTimerPreset('${timerId}', 180);" style="padding: 3px 8px; font-size: 0.75rem; font-weight: 700; border-radius: 4px; border: 1px solid #cbd5e1; background: #f8fafc; color: #334155; cursor: pointer;">3m</button>
          <button type="button" class="btn-timer-pill active-preset" data-sec="300" onclick="event.stopPropagation(); window.setDoNowTimerPreset('${timerId}', 300);" style="padding: 3px 8px; font-size: 0.75rem; font-weight: 700; border-radius: 4px; border: 1.5px solid #0284c7; background: #e0f2fe; color: #0369a1; cursor: pointer;">5m</button>
          <button type="button" class="btn-timer-pill" data-sec="480" onclick="event.stopPropagation(); window.setDoNowTimerPreset('${timerId}', 480);" style="padding: 3px 8px; font-size: 0.75rem; font-weight: 700; border-radius: 4px; border: 1px solid #cbd5e1; background: #f8fafc; color: #334155; cursor: pointer;">8m</button>
          <button type="button" class="btn-timer-pill" data-sec="600" onclick="event.stopPropagation(); window.setDoNowTimerPreset('${timerId}', 600);" style="padding: 3px 8px; font-size: 0.75rem; font-weight: 700; border-radius: 4px; border: 1px solid #cbd5e1; background: #f8fafc; color: #334155; cursor: pointer;">10m</button>
        </div>

        <!-- Right: Controls (Start / Pause / Reset / +/- 1m / Mute) -->
        <div style="display: flex; align-items: center; gap: 5px; flex-wrap: wrap;">
          <button type="button" class="btn btn-primary btn-sm" id="${timerId}-start-btn" onclick="event.stopPropagation(); window.toggleDoNowTimer('${timerId}', 'start');" style="padding: 5px 12px; font-weight: 700; font-size: 0.82rem; border-radius: 6px; cursor: pointer; display: inline-flex; align-items: center; gap: 5px; background: #0284c7; color: #fff; border: none;">
            <i class="fa-solid fa-play"></i> Start
          </button>
          <button type="button" class="btn btn-secondary btn-sm" id="${timerId}-pause-btn" onclick="event.stopPropagation(); window.toggleDoNowTimer('${timerId}', 'pause');" style="padding: 5px 12px; font-size: 0.82rem; font-weight: 600; border-radius: 6px; cursor: pointer; display: none; align-items: center; gap: 5px;">
            <i class="fa-solid fa-pause"></i> Pause
          </button>
          <button type="button" class="btn btn-secondary btn-sm" id="${timerId}-sub1-btn" onclick="event.stopPropagation(); window.toggleDoNowTimer('${timerId}', 'sub1');" style="padding: 5px 8px; font-size: 0.8rem; font-weight: 700; border-radius: 6px; cursor: pointer;" title="Subtract 1 minute">-1m</button>
          <button type="button" class="btn btn-secondary btn-sm" id="${timerId}-add1-btn" onclick="event.stopPropagation(); window.toggleDoNowTimer('${timerId}', 'add1');" style="padding: 5px 8px; font-size: 0.8rem; font-weight: 700; border-radius: 6px; cursor: pointer;" title="Add 1 minute">+1m</button>
          <button type="button" class="btn btn-secondary btn-sm" id="${timerId}-reset-btn" onclick="event.stopPropagation(); window.toggleDoNowTimer('${timerId}', 'reset');" style="padding: 5px 10px; font-size: 0.82rem; font-weight: 600; border-radius: 6px; cursor: pointer; display: inline-flex; align-items: center; gap: 5px;" title="Reset timer to start of chosen duration">
            <i class="fa-solid fa-rotate-right"></i> Reset
          </button>
          <button type="button" class="btn btn-secondary btn-sm" id="${timerId}-sound-btn" onclick="event.stopPropagation(); window.toggleDoNowTimerSound('${timerId}');" style="padding: 5px 8px; font-size: 0.8rem; font-weight: 600; border-radius: 6px; cursor: pointer;" title="Toggle audio chime on/off">
            <i class="fa-solid fa-bell-slash" id="${timerId}-sound-icon" style="color: #64748b;"></i>
          </button>
        </div>
      </div>

      <!-- Slim Visual Progress Bar -->
      <div style="width: 100%; height: 4px; background: #e2e8f0; border-radius: 2px; overflow: hidden;">
        <div id="${timerId}-progress" style="width: 100%; height: 100%; background: #0284c7; transition: width 0.5s linear, background 0.3s ease;"></div>
      </div>
    </div>
  `;
}

export function parseDurationMinutes(durationStr) {
  if (!durationStr || typeof durationStr !== 'string') return 0;
  const colonMatch = durationStr.match(/(?:(\d+):)?(\d+):(\d+)/);
  if (colonMatch) {
    const hours = colonMatch[1] ? parseInt(colonMatch[1], 10) : 0;
    const minutes = parseInt(colonMatch[2], 10);
    return hours * 60 + minutes;
  }
  let mins = 0;
  const hrMatch = durationStr.match(/(\d+)\s*(?:h|hr|hour)/i);
  if (hrMatch) mins += parseInt(hrMatch[1], 10) * 60;
  const minMatch = durationStr.match(/(\d+)\s*(?:m|min|minute)/i);
  if (minMatch) mins += parseInt(minMatch[1], 10);
  return mins;
}

export function resolveVideoPathway(vid) {
  const mins = parseDurationMinutes(vid.duration);
  let pathway = vid.pathway;
  let guidance = vid.teacher_guidance;
  let icon = 'fa-solid fa-route';

  if (!pathway || /^cinematic(?:\s+(?:focus|feature))?$/i.test(String(pathway).trim())) {
    if (mins > 0 && mins < 5) {
      pathway = 'Quick Summary';
    } else if (mins >= 15) {
      pathway = 'Documentary';
    } else {
      pathway = 'Core Overview';
    }
  }

  const pLower = pathway.toLowerCase();
  if (
    pLower.includes('quick') ||
    pLower.includes('starter') ||
    pLower.includes('summary') ||
    pLower.includes('recap')
  ) {
    icon = 'fa-solid fa-bolt';
  } else if (
    pLower.includes('dramatisation') ||
    pLower.includes('dramatized') ||
    pLower.includes('archive')
  ) {
    icon = 'fa-solid fa-film';
  } else if (pLower.includes('israeli')) {
    icon = 'fa-solid fa-landmark';
  } else if (pLower.includes('palestinian') || pLower.includes('arab')) {
    icon = 'fa-solid fa-users';
  } else if (
    pLower.includes('deep') ||
    pLower.includes('documentary') ||
    pLower.includes('in-depth') ||
    pLower.includes('tactics') ||
    pLower.includes('mechanics') ||
    pLower.includes('masterclass')
  ) {
    icon = 'fa-solid fa-magnifying-glass-chart';
  } else if (
    pLower.includes('context') ||
    pLower.includes('causes') ||
    pLower.includes('strategic')
  ) {
    icon = 'fa-solid fa-globe';
  } else if (pLower.includes('alliance') || pLower.includes('camp')) {
    icon = 'fa-solid fa-handshake';
  } else if (
    pLower.includes('balkan') ||
    pLower.includes('flashpoint') ||
    pLower.includes('narrative')
  ) {
    icon = 'fa-solid fa-fire';
  }

  if (!guidance) {
    if (mins > 0 && mins < 5) {
      guidance = 'Ideal for starter recaps, rapid retrieval hooks, or SEN visual scaffolding.';
    } else if (mins >= 15) {
      guidance = 'Recommended for flipped homework, independent research, or high-attainer depth.';
    } else {
      guidance = 'Recommended for direct whole-class instruction or guided dual-coding notes.';
    }
  }

  return { pathway, guidance, icon };
}

export function renderCausalDominoSpine(spine, lesson = null) {
  if (!spine || !Array.isArray(spine.stages) || spine.stages.length === 0) return '';
  const stages = spine.stages;
  const isThematic = Boolean(
    (spine && spine.mode === 'thematic') || (lesson && lesson.spine_mode === 'thematic'),
  );
  const escSpineAttr = (v) =>
    String(v ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  const connectives = [
    'In direct reaction to this...',
    'Alarmed by Soviet arms, the West...',
    'Outraged by canal seizure, Eden colludes...',
    'Furious at unapproved war, Eisenhower ultimatums...',
  ];

  let stagesHtml = stages
    .map((s, idx) => {
      const isLast = idx === stages.length - 1;
      const connective = !isLast ? s.connective || connectives[idx] || 'Consequently...' : null;

      const stageBadge = isThematic ? s.theme || s.date || '' : s.date || '';

      return `
      <div class="causal-domino-card" data-stage="${s.step}" style="background: #ffffff; border: 1.5px solid #cbd5e1; border-top: 4px solid ${idx === 4 ? '#10b981' : '#0284c7'}; border-radius: 8px; padding: 12px 10px; display: flex; flex-direction: column; justify-content: space-between; box-shadow: 0 2px 6px rgba(0,0,0,0.04); min-width: 0; box-sizing: border-box; position: relative;">
        <div>
          <!-- Header -->
          <div style="display: flex; align-items: center; justify-content: flex-end; gap: 4px; margin-bottom: 6px;">
            ${
              isThematic && stageBadge
                ? `<span style="font-family: 'Inter', sans-serif; font-size: 0.68rem; font-weight: 800; color: #0f766e; background: #f0fdfa; border: 1px solid #99f6e4; padding: 1px 6px; border-radius: 4px; text-align: right; line-height: 1.25;" title="${escSpineAttr(stageBadge)}">${escSpineAttr(stageBadge)}</span>`
                : `<span style="font-family: 'Inter', sans-serif; font-size: 0.68rem; font-weight: 800; color: #0284c7; text-align: right; line-height: 1.25;" title="${escSpineAttr(stageBadge)}">${escSpineAttr(stageBadge)}</span>`
            }
          </div>
          <div style="font-family: 'Inter', sans-serif; font-size: 0.63rem; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.3px; margin-bottom: 5px; line-height: 1.35;" title="${escSpineAttr(s.tag)} &bull; ${escSpineAttr(s.actor)}">
            ${s.tag} &bull; <strong style="color: #334155;">${s.actor}</strong>
          </div>
          <h4 style="font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); font-size: 0.98rem; font-weight: 800; color: #0f172a; margin: 0 0 10px 0; line-height: 1.25; min-height: 2.4em;">
            ${s.title}
          </h4>

          <!-- Row 1: The Action / Trigger -->
          <div style="background: #f8fafc; border-left: 3px solid #0284c7; padding: 6px 8px; border-radius: 0 4px 4px 0; margin-bottom: 8px;">
            <div style="font-size: 0.62rem; font-weight: 800; color: #0369a1; text-transform: uppercase; letter-spacing: 0.4px; margin-bottom: 2px;">
              Action / Trigger:
            </div>
            <div style="font-size: 0.78rem; color: #1e293b; line-height: 1.35;">
              ${s.trigger}
            </div>
          </div>

          <!-- Row 2: The 'Because' (Motive) -->
          <div class="domino-because-box" style="background: #fefce8; border-left: 3px solid #eab308; padding: 6px 8px; border-radius: 0 4px 4px 0; margin-bottom: 8px;">
            <div style="font-size: 0.62rem; font-weight: 800; color: #854d0e; text-transform: uppercase; letter-spacing: 0.4px; margin-bottom: 2px;">
              Motive:
            </div>
            <div class="domino-content-model" style="font-size: 0.78rem; color: #713f12; line-height: 1.35;">
              ${s.because}
            </div>
            <div class="domino-content-practice" style="display: none; font-size: 0.74rem; color: #a16207; font-style: italic; background: rgba(254, 240, 138, 0.45); padding: 4px 6px; border-radius: 4px; border: 1px dashed #fde047;">
              ❓ <em>Why did they take this action? (Recall motive...)</em>
            </div>
          </div>

          <!-- Row 3: The 'Therefore' (Consequence) -->
          <div class="domino-therefore-box" style="background: #f0fdf4; border-left: 3px solid #22c55e; padding: 6px 8px; border-radius: 0 4px 4px 0; margin-bottom: 8px;">
            <div style="font-size: 0.62rem; font-weight: 800; color: #166534; text-transform: uppercase; letter-spacing: 0.4px; margin-bottom: 2px;">
              Consequence:
            </div>
            <div class="domino-content-model" style="font-size: 0.78rem; color: #14532d; line-height: 1.35;">
              ${s.therefore}
            </div>
            <div class="domino-content-practice" style="display: none; font-size: 0.74rem; color: #15803d; font-style: italic; background: rgba(187, 247, 208, 0.45); padding: 4px 6px; border-radius: 4px; border: 1px dashed #86efac;">
              ⚡ <em>What direct outcome occurred? (Recall result...)</em>
            </div>
          </div>

          <!-- Per-Card Interactive Reveal Button (Practice Mode) -->
          <button type="button" class="domino-card-reveal-btn" id="btn-reveal-stage-${s.step}" onclick="window.revealSingleStage(${s.step})" style="display: none; width: 100%; margin-top: 4px; margin-bottom: 6px; padding: 5px 8px; font-size: 0.72rem; font-weight: 700; background: #0284c7; color: #ffffff; border: none; border-radius: 4px; cursor: pointer; transition: all 0.2s ease;">
            <i class="fa-solid fa-eye"></i> Click to Reveal Stage ${s.step} Motive &amp; Result
          </button>

          <!-- Connective Step Banner -->
          ${connective
          ? `
            <div style="margin: 4px 0 8px 0; padding: 4px 6px; background: #eff6ff; border: 1px dashed #bfdbfe; border-radius: 4px; font-size: 0.68rem; color: #1e40af; font-weight: 700; line-height: 1.25; text-align: center;">
              <i class="fa-solid fa-arrow-down" style="color: #2563eb; display: block; margin-bottom: 2px;"></i>
              ${connective}
            </div>
          `
          : ''
        }
        </div>

        <!-- Exam Link Footer -->
        <div style="border-top: 1px solid #e2e8f0; padding-top: 6px; margin-top: auto;">
          <div style="display: flex; align-items: flex-start; gap: 4px; font-size: 0.68rem; font-weight: 700; color: #475569; line-height: 1.25;">
            <i class="fa-solid fa-bullseye" style="color: #dc2626; margin-top: 2px; flex-shrink: 0;"></i>
            <span>${s.exam_link}</span>
          </div>
        </div>
      </div>
    `;
    })
    .join('');

  return `
    <section class="causal-domino-section" id="causal-domino-scaffold" style="margin: 30px 0 35px 0; background: #ffffff; border: 2px solid #0f172a; border-radius: 10px; box-shadow: 0 4px 16px rgba(15, 23, 42, 0.08); overflow: hidden;">
      <style>
        .causal-domino-grid-layout {
          display: grid;
          grid-template-columns: repeat(5, minmax(0, 1fr));
          gap: 10px;
          padding: 16px;
          background: #f8fafc;
          box-sizing: border-box;
          width: 100%;
          overflow-x: hidden;
        }
        @media (max-width: 1024px) {
          .causal-domino-grid-layout {
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 12px;
          }
        }
        @media (max-width: 680px) {
          .causal-domino-grid-layout {
            grid-template-columns: 1fr;
          }
        }
        .btn-domino-mode {
          transition: all 0.15s ease;
        }
        .btn-domino-mode:hover {
          filter: brightness(1.1);
        }
      </style>

      <!-- Scaffold Header Bar -->
      <div style="background: #0f172a; color: #ffffff; padding: 12px 18px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px;">
        <div style="display: flex; align-items: center; gap: 12px; flex-wrap: wrap;">
          <span style="background: #eab308; color: #000000; font-family: 'Inter', sans-serif; font-size: 0.72rem; font-weight: 900; padding: 3px 8px; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.5px;">
            BOARD MODE &bull; PRE-EXAM CAUSAL CONSOLIDATION
          </span>
          <div>
            <h3 style="margin: 0; font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); font-size: 1.25rem; font-weight: 800; color: #ffffff;">
              ${spine.title}
            </h3>
            <div style="font-family: 'Inter', sans-serif; font-size: 0.76rem; color: #cbd5e1; margin-top: 2px;">
              ${spine.subtitle}
            </div>
          </div>
        </div>

        <!-- Mode Toggle & Copy Actions -->
        <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
          <!-- Dual Mode Toggle Button Group -->
          <div style="display: inline-flex; background: #1e293b; border-radius: 6px; padding: 2px; border: 1px solid #334155;">
            <button type="button" id="domino-btn-model" class="btn-domino-mode active" onclick="window.switchDominoMode('model')" style="padding: 5px 12px; font-size: 0.74rem; font-weight: 800; background: #0284c7; color: #ffffff; border: none; border-radius: 4px; cursor: pointer; display: inline-flex; align-items: center; gap: 5px;">
              <i class="fa-solid fa-chalkboard-user"></i> Full Model
            </button>
            <button type="button" id="domino-btn-practice" class="btn-domino-mode" onclick="window.switchDominoMode('practice')" style="padding: 5px 12px; font-size: 0.74rem; font-weight: 800; background: transparent; color: #94a3b8; border: none; border-radius: 4px; cursor: pointer; display: inline-flex; align-items: center; gap: 5px;">
              <i class="fa-solid fa-mask"></i> Active Recall Quiz
            </button>
          </div>
          <button type="button" onclick="window.copyDominoNotes()" id="btn-copy-domino" style="padding: 6px 12px; font-size: 0.74rem; font-weight: 700; background: #334155; color: #f8fafc; border: 1px solid #475569; border-radius: 5px; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; transition: all 0.2s ease;" title="Copy all 5 stages as text notes to paste into your book/OneNote">
            <i class="fa-solid fa-copy"></i> Copy Notes
          </button>
        </div>
      </div>

      <!-- Live Interactive Status Banner -->
      <div id="domino-status-banner" style="background: #ecfdf5; border-bottom: 1px solid #a7f3d0; padding: 7px 18px; font-size: 0.8rem; font-weight: 700; color: #065f46; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px;">
        <span id="domino-status-text" style="display: flex; align-items: center; gap: 6px;">
          <i class="fa-solid fa-circle-check" style="color: #10b981;"></i> <strong>Teacher Answer Key Active:</strong> All 5 causal triggers, motives, and consequences are fully revealed for whole-class board instruction.
        </span>
        <span style="font-size: 0.72rem; font-weight: 800; color: #047857; text-transform: uppercase; letter-spacing: 0.5px;">
          <i class="fa-solid fa-graduation-cap"></i> Edexcel Paper 2 Synthesis Bridge
        </span>
      </div>

      <!-- Strategy Strip -->
      <div style="background: #f8fafc; border-bottom: 1px solid #e2e8f0; padding: 8px 18px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; font-size: 0.8rem; color: #475569;">
        <div style="display: flex; align-items: center; gap: 8px;">
          <i class="fa-solid fa-lightbulb" style="color: #eab308; font-size: 0.95rem;"></i>
          <span><strong>The 3-Step Disciplinary Rule:</strong> To write an 8-mark Paper 2 narrative account, record <strong>1. The Action</strong> &rarr; <strong>2. The 'Because' (Motive)</strong> &rarr; <strong>3. The 'Therefore' (Consequence)</strong>.</span>
        </div>
        <span style="font-size: 0.72rem; font-weight: 700; color: #0284c7; text-transform: uppercase; letter-spacing: 0.5px;">
          5-Stage Non-Scrollable Smartboard View
        </span>
      </div>

      <!-- 5-Stage Non-Scrollable Grid Container -->
      <div class="causal-domino-grid-layout">
        ${stagesHtml}
      </div>
    </section>
  `;
}

// Client helper bindings
if (typeof window !== 'undefined') {
  window.switchDominoMode = function (mode) {
    const btnModel = document.getElementById('domino-btn-model');
    const btnPractice = document.getElementById('domino-btn-practice');
    const statusBanner = document.getElementById('domino-status-banner');
    const statusText = document.getElementById('domino-status-text');
    const modelEls = document.querySelectorAll('.domino-content-model');
    const practiceEls = document.querySelectorAll('.domino-content-practice');
    const revealBtns = document.querySelectorAll('.domino-card-reveal-btn');

    if (mode === 'practice') {
      if (btnModel) {
        btnModel.style.background = 'transparent';
        btnModel.style.color = '#94a3b8';
        btnModel.classList.remove('active');
      }
      if (btnPractice) {
        btnPractice.style.background = '#0284c7';
        btnPractice.style.color = '#ffffff';
        btnPractice.classList.add('active');
      }
      if (statusBanner && statusText) {
        statusBanner.style.background = '#fffbeb';
        statusBanner.style.borderBottom = '1px solid #fde68a';
        statusBanner.style.color = '#92400e';
        statusText.innerHTML =
          '<i class="fa-solid fa-pen-to-square" style="color: #f59e0b;"></i> <strong>Student Practice Mode Active:</strong> Motives & results are blanked out. Tap "Reveal Stage" on any card below to reveal step-by-step.';
      }
      modelEls.forEach((el) => (el.style.display = 'none'));
      practiceEls.forEach((el) => (el.style.display = 'block'));
      revealBtns.forEach((el) => (el.style.display = 'block'));
    } else {
      if (btnModel) {
        btnModel.style.background = '#0284c7';
        btnModel.style.color = '#ffffff';
        btnModel.classList.add('active');
      }
      if (btnPractice) {
        btnPractice.style.background = 'transparent';
        btnPractice.style.color = '#94a3b8';
        btnPractice.classList.remove('active');
      }
      if (statusBanner && statusText) {
        statusBanner.style.background = '#ecfdf5';
        statusBanner.style.borderBottom = '1px solid #a7f3d0';
        statusBanner.style.color = '#065f46';
        statusText.innerHTML =
          '<i class="fa-solid fa-circle-check" style="color: #10b981;"></i> <strong>Teacher Answer Key Active:</strong> All 5 causal triggers, motives, and consequences are fully revealed for whole-class board instruction.';
      }
      modelEls.forEach((el) => (el.style.display = 'block'));
      practiceEls.forEach((el) => (el.style.display = 'none'));
      revealBtns.forEach((el) => (el.style.display = 'none'));
    }
  };

  window.revealSingleStage = function (step) {
    const card = document.querySelector(`.causal-domino-card[data-stage="${step}"]`);
    if (!card) return;
    const modelEls = card.querySelectorAll('.domino-content-model');
    const practiceEls = card.querySelectorAll('.domino-content-practice');
    const btn = document.getElementById(`btn-reveal-stage-${step}`);

    const isCurrentlyHidden = modelEls[0] && modelEls[0].style.display === 'none';
    if (isCurrentlyHidden) {
      modelEls.forEach((el) => (el.style.display = 'block'));
      practiceEls.forEach((el) => (el.style.display = 'none'));
      if (btn) {
        btn.innerHTML = `<i class="fa-solid fa-check"></i> Stage ${step} Revealed (Hide)`;
        btn.style.background = '#16a34a';
      }
    } else {
      modelEls.forEach((el) => (el.style.display = 'none'));
      practiceEls.forEach((el) => (el.style.display = 'block'));
      if (btn) {
        btn.innerHTML = `<i class="fa-solid fa-eye"></i> Reveal Stage ${step} Model`;
        btn.style.background = '#0284c7';
      }
    }
  };

  window.copyDominoNotes = function () {
    const cards = document.querySelectorAll('.causal-domino-card, .cme-spine-card');
    if (!cards || cards.length === 0) return;
    const titleEl = document.querySelector(
      '#causal-domino-scaffold h3, #lesson-chronology-spine summary span',
    );
    const spineEl = document.querySelector('#lesson-chronology-spine');
    const isThematicDomino = Boolean(
      spineEl && /Enquiry Roadmap/i.test(spineEl.textContent || ''),
    );
    const rawTitle = titleEl
      ? titleEl.textContent.trim()
      : isThematicDomino
        ? `${cards.length}-Stage Enquiry Roadmap`
        : `${cards.length}-Stage Causal Domino Chain`;
    const pageTitle = rawTitle.replace(/\s+/g, ' ');
    let out =
      `${pageTitle} (Edexcel Paper 2)\n` +
      '===================================================================\n\n';
    cards.forEach((c) => {
      const stage = c.dataset.stage || '';
      const title = c.querySelector('h4, h5')?.textContent?.trim() || '';
      const question =
        c
          .querySelector('.cme-spine-question')
          ?.textContent?.replace(/Workbook Enquiry:/i, '')
          ?.trim() || '';
      const trigger =
        c.querySelector('.cme-action-content')?.textContent?.trim() ||
        c.querySelector('.cme-spine-desc')?.textContent?.trim() ||
        '';
      const because =
        c.querySelector('.cme-motive-content')?.textContent?.trim() ||
        c.querySelector('.cme-spine-motive')?.textContent?.trim() ||
        '';
      const therefore =
        c.querySelector('.cme-outcome-content')?.textContent?.trim() ||
        c.querySelector('.cme-spine-therefore')?.textContent?.trim() ||
        '';
      const connective =
        c.querySelector('.cme-chain-content')?.textContent?.trim() ||
        c.querySelector('.cme-spine-consequence')?.textContent?.trim() ||
        '';

      out += `STAGE ${stage}: ${title}\n`;
      if (question) out += `• Enquiry Question: ${question}\n`;
      if (trigger) out += `• 1. Action / Trigger: ${trigger}\n`;
      if (because) out += `• 2. Motive (Why): ${because}\n`;
      if (therefore) out += `• 3. Outcome (Consequence): ${therefore}\n`;
      if (connective) out += `• 4. Domino Link: ${connective}\n`;
      out += '\n';
    });

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(out).then(() => {
        const btn =
          document.getElementById('btn-copy-domino') ||
          document.querySelector('.cme-chronology-spine button[onclick*="copyDominoNotes"]');
        if (btn) {
          const orig = btn.innerHTML;
          btn.innerHTML = '<i class="fa-solid fa-check"></i> Copied Notes!';
          btn.style.background = '#16a34a';
          btn.style.color = '#ffffff';
          setTimeout(() => {
            btn.innerHTML = orig;
            btn.style.background = '';
            btn.style.color = '';
          }, 2000);
        }
      });
    }
  };

  function updateMasterSpineToggleState() {
    const spine = document.getElementById('lesson-chronology-spine');
    if (!spine) return;
    const masterBtn =
      spine.querySelector('.btn-toggle-all-stages') ||
      spine.querySelector('.btn-toggle-all-consequences');
    if (!masterBtn) return;
    const bodies = spine.querySelectorAll('.spine-stage-body');
    if (bodies.length === 0) return;
    const allOpen = Array.from(bodies).every(
      (b) => b.style.display === 'flex' || b.style.display === 'block',
    );
    const labelSpan =
      masterBtn.querySelector('.toggle-stage-text') ||
      masterBtn.querySelector('.toggle-consequence-text');
    const icon = masterBtn.querySelector('i');
    if (labelSpan) {
      labelSpan.textContent = allOpen ? 'Collapse All Stages' : 'Reveal All Stages';
    }
    if (icon) {
      icon.className = allOpen ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye';
    }
  }

  window.toggleCardSpineStage = function (btn) {
    if (!btn) return;
    const card = btn.closest('.universal-spine-card') || btn.parentElement;
    if (!card) return;
    const body = card.querySelector('.spine-stage-body');
    const chevron = btn.querySelector('.stage-chevron');
    const label = btn.querySelector('.stage-toggle-label');
    if (!body) return;
    const isClosed = body.style.display === 'none' || !body.style.display;
    body.style.display = isClosed ? 'flex' : 'none';
    btn.setAttribute('aria-expanded', isClosed ? 'true' : 'false');
    btn.style.borderColor = isClosed ? '#0284c7' : '#cbd5e1';
    btn.style.background = isClosed ? '#f0f9ff' : '#f8fafc';
    if (chevron) {
      chevron.style.transform = isClosed ? 'rotate(180deg)' : 'rotate(0deg)';
    }
    if (label) {
      label.textContent = isClosed ? 'Hide' : 'Reveal';
    }
    updateMasterSpineToggleState();
  };
  window.toggleCardConsequence = window.toggleCardSpineStage;

  window.toggleAllSpineStages = function (btn) {
    const spine = document.getElementById('lesson-chronology-spine');
    if (!spine) return;
    const bodies = spine.querySelectorAll('.spine-stage-body');
    const buttons = spine.querySelectorAll('.spine-question-toggle-card');
    const anyClosed = Array.from(bodies).some(
      (b) => b.style.display === 'none' || !b.style.display,
    );
    bodies.forEach((b) => {
      b.style.display = anyClosed ? 'flex' : 'none';
    });
    buttons.forEach((btnEl) => {
      btnEl.setAttribute('aria-expanded', anyClosed ? 'true' : 'false');
      btnEl.style.borderColor = anyClosed ? '#0284c7' : '#cbd5e1';
      btnEl.style.background = anyClosed ? '#f0f9ff' : '#f8fafc';
      const chevron = btnEl.querySelector('.stage-chevron');
      const label = btnEl.querySelector('.stage-toggle-label');
      if (chevron) {
        chevron.style.transform = anyClosed ? 'rotate(180deg)' : 'rotate(0deg)';
      }
      if (label) {
        label.textContent = anyClosed ? 'Hide' : 'Reveal';
      }
    });
    updateMasterSpineToggleState();
  };
  window.toggleAllSpineConsequences = window.toggleAllSpineStages;
  window.toggleAllCausalSpineDrawers = window.toggleAllSpineStages;
  window.toggleAllSpineDrawers = window.toggleAllSpineStages;

  window.jumpToNarrativeBlock = jumpToNarrativeBlock;

  window.openSpineTabAndScroll = function () {
    const launchpad = document.querySelector('.lesson-launchpad-container');
    if (launchpad) {
      const drawer = launchpad.querySelector('.lesson-launchpad-drawer');
      const allTabs = launchpad.querySelectorAll('.launchpad-tab-btn');
      const allPanels = launchpad.querySelectorAll('.launchpad-panel');
      const closeBtn = launchpad.querySelector('.launchpad-close-btn');

      if (drawer) drawer.style.display = 'block';
      allTabs.forEach((t) => t.classList.toggle('active', t.dataset.tab === 'spine'));
      allPanels.forEach((p) => {
        p.style.display = p.dataset.panel === 'spine' ? 'block' : 'none';
      });
      if (closeBtn) closeBtn.style.display = 'inline-flex';
    }

    const spine = document.getElementById('lesson-chronology-spine');
    if (spine) {
      setTimeout(() => {
        spine.scrollIntoView({ behavior: 'smooth', block: 'start' });
        spine.style.transition = 'all 0.4s ease';
        spine.style.boxShadow = '0 0 0 4px #0284c7, 0 8px 24px rgba(2,132,199,0.25)';
        setTimeout(() => {
          spine.style.boxShadow = '';
        }, 2500);
      }, 80);
    }
  };

  window.openInfographicTabAndScroll = function () {
    const launchpad = document.querySelector('.lesson-launchpad-container');
    if (launchpad) {
      const drawer = launchpad.querySelector('.lesson-launchpad-drawer');
      const allTabs = launchpad.querySelectorAll('.launchpad-tab-btn');
      const allPanels = launchpad.querySelectorAll('.launchpad-panel');
      const closeBtn = launchpad.querySelector('.launchpad-close-btn');

      if (drawer) drawer.style.display = 'block';
      allTabs.forEach((t) => t.classList.toggle('active', t.dataset.tab === 'infographic'));
      allPanels.forEach((p) => {
        const isInfo = p.dataset.panel === 'infographic';
        p.style.display = isInfo ? 'block' : 'none';
        if (isInfo) {
          p.querySelectorAll('.launchpad-mat-item').forEach((item) => {
            if (item.style.display !== 'none') {
              const iframe = item.querySelector('iframe[data-src]');
              if (iframe && (!iframe.getAttribute('src') || iframe.getAttribute('src') === 'about:blank')) {
                iframe.src = iframe.getAttribute('data-src');
              }
            }
          });
        }
      });
      if (closeBtn) closeBtn.style.display = 'inline-flex';
    }

    const panel = document.querySelector('.launchpad-infographic-panel-content');
    if (panel) {
      setTimeout(() => {
        panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    }
  };

  window.switchLaunchpadMat = function (btn, lessonId, matIndex) {
    if (!btn) return;
    const targetBtn = btn.closest('.launchpad-mat-switch-btn') || btn;
    const container = targetBtn.closest('.launchpad-infographic-panel-content') || document.querySelector('.launchpad-infographic-panel-content');
    if (!container) return;
    const targetIndex = typeof matIndex === 'number' ? matIndex : parseInt(targetBtn.getAttribute('data-mat-index') || '0', 10);
    const allBtns = container.querySelectorAll('.launchpad-mat-switch-btn');
    const allPanels = container.querySelectorAll('.launchpad-mat-item');
    allBtns.forEach((b, idx) => {
      const active = idx === targetIndex;
      b.classList.toggle('active', active);
      b.style.background = active ? '#0284c7' : '#ffffff';
      b.style.color = active ? '#ffffff' : '#334155';
      b.style.borderColor = active ? '#0284c7' : '#cbd5e1';
      b.style.boxShadow = active ? '0 1px 4px rgba(2, 132, 199, 0.35)' : 'none';
    });
    allPanels.forEach((p, idx) => {
      const isTarget = idx === targetIndex;
      p.style.display = isTarget ? 'block' : 'none';
      if (isTarget) {
        const iframe = p.querySelector('iframe[data-src]');
        if (iframe && (!iframe.src || iframe.src === 'about:blank')) {
          iframe.src = iframe.getAttribute('data-src');
        }
      }
    });
  };
}

// ============================================================================
// BESPOKE LESSON NOTE-TAKING SCAFFOLD (Digital Web App Active Reading Standard)
// ============================================================================
export function renderLessonNoteScaffold(lesson, unitId) {
  if (!lesson || !lesson.note_scaffold || !Array.isArray(lesson.note_scaffold.blocks)) {
    return '';
  }

  const scaffold = lesson.note_scaffold;
  const blocks = scaffold.blocks;
  const lessonId = lesson.id || 'lesson';

  let blocksHtml = blocks
    .map((b, idx) => {
      const blockNum = b.num || idx + 1;
      const blockBadge = b.badge || 'ENQUIRY';
      const blockTitle = b.title || `Enquiry ${blockNum}`;
      const blockPrompt = b.prompt || '';
      const keyTerms = Array.isArray(b.key_terms) ? b.key_terms : [];
      const modelNotes = Array.isArray(b.model_notes) ? b.model_notes : [];

      const keyTermsHtml =
        keyTerms.length > 0
          ? `
          <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap; margin-bottom: 8px;">
            <span style="font-size: 0.67rem; font-weight: 800; color: #475569; text-transform: uppercase; letter-spacing: 0.4px;">
              <i class="fa-solid fa-key" style="color: #64748b; margin-right: 3px;"></i> Must-Use Terms:
            </span>
            ${keyTerms
            .map(
              (t) =>
                `<span style="background: #f1f5f9; color: #0f172a; border: 1px solid #cbd5e1; font-size: 0.72rem; font-weight: 700; padding: 2px 7px; border-radius: 4px; font-family: 'Inter', sans-serif;">${t}</span>`,
            )
            .join('')}
          </div>
        `
          : '';

      return `
      <div class="note-scaffold-card" data-block="${blockNum}" style="background: #ffffff; border: 1.5px solid #cbd5e1; border-top: 4px solid #0284c7; border-radius: 8px; padding: 14px; display: flex; flex-direction: column; justify-content: space-between; box-shadow: 0 1px 4px rgba(0,0,0,0.03); min-width: 0; box-sizing: border-box;">
        <div>
          <!-- Header -->
          <div style="display: flex; align-items: center; justify-content: space-between; gap: 6px; margin-bottom: 6px;">
            <span style="background: #0f172a; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 0.65rem; font-weight: 800; padding: 2px 7px; border-radius: 3px; text-transform: uppercase; letter-spacing: 0.5px;">ENQUIRY ${blockNum}</span>
            <span style="font-family: 'Inter', sans-serif; font-size: 0.66rem; font-weight: 800; color: #0284c7; background: #e0f2fe; padding: 2px 7px; border-radius: 3px; text-transform: uppercase; letter-spacing: 0.4px;">${blockBadge}</span>
          </div>

          <h4 style="font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); font-size: 1.02rem; font-weight: 800; color: #0f172a; margin: 0 0 8px 0; line-height: 1.3; min-height: 2.6em;">
            ${blockTitle}
          </h4>

          ${keyTermsHtml}

          <!-- Prompt Box (Cleaned - No AI Fluff) -->
          <div style="background: #f8fafc; border-left: 3px solid #0284c7; padding: 9px 12px; border-radius: 0 4px 4px 0; margin-bottom: 10px;">
            <div style="font-size: 0.84rem; color: #1e293b; line-height: 1.45; font-weight: 600;">
              ${blockPrompt}
            </div>
          </div>

          <!-- Pupil Interactive Textarea (Streamlined - Max Writing Room, Typing Mode Only) -->
          <div class="laptop-only-response-box" style="margin-bottom: 10px; position: relative;">
            <textarea class="note-scaffold-textarea" id="note-text-${lessonId}-${idx}" rows="4" placeholder="" oninput="window.saveNoteScaffoldInput('${lessonId}', ${idx}, this.value);" style="width: 100%; box-sizing: border-box; border: 1.5px solid #cbd5e1; border-radius: 6px; padding: 9px 11px; font-family: 'Inter', sans-serif; font-size: 0.83rem; line-height: 1.45; color: #0f172a; resize: vertical; min-height: 85px; background: #ffffff; transition: border-color 0.2s ease;" onfocus="this.style.borderColor='#0284c7';" onblur="this.style.borderColor='#cbd5e1';"></textarea>
            <span id="note-card-saved-${lessonId}-${idx}" style="position: absolute; right: 8px; bottom: 8px; font-size: 0.65rem; font-weight: 700; color: #10b981; opacity: 0; transition: opacity 0.2s ease; background: rgba(255,255,255,0.92); padding: 1px 5px; border-radius: 3px; pointer-events: none; border: 1px solid #bbf7d0;">✓ Saved</span>
          </div>

          <!-- Model Exemplar Notes Box -->
          <div class="note-model-drawer" id="note-model-${lessonId}-${idx}" style="background: #f0fdf4; border: 1.5px solid #bbf7d0; border-radius: 6px; padding: 10px 12px; margin-top: 6px;">
            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px;">
              <span style="font-size: 0.68rem; font-weight: 800; color: #166534; text-transform: uppercase; letter-spacing: 0.5px;">
                <i class="fa-solid fa-award" style="color: #16a34a; margin-right: 4px;"></i> Core Historical Evidence
              </span>
              <button type="button" class="btn-reveal-model" id="btn-toggle-model-${lessonId}-${idx}" onclick="window.toggleSingleNoteModel('${lessonId}', ${idx}, event);" style="font-size: 0.68rem; font-weight: 700; color: #15803d; background: #dcfce7; border: 1px solid #86efac; border-radius: 3px; padding: 1px 6px; cursor: pointer;">
                Hide Model
              </button>
            </div>
            <ul class="note-model-bullets" id="bullets-${lessonId}-${idx}" style="margin: 0; padding-left: 18px; font-size: 0.78rem; color: #14532d; line-height: 1.45;">
              ${modelNotes.map((m) => `<li style="margin-bottom: 4px;">${m}</li>`).join('')}
            </ul>
            <div class="note-quiz-mask" id="mask-${lessonId}-${idx}" style="display: none; padding: 8px 6px; text-align: center;">
              <button type="button" class="btn-quiz-mask" id="btn-quiz-mask-${lessonId}-${idx}" onclick="window.revealSingleNoteQuizMask('${lessonId}', ${idx}, event);" style="padding: 5px 12px; font-size: 0.74rem; font-weight: 700; background: #16a34a; color: #ffffff; border: 1px solid #15803d; border-radius: 4px; cursor: pointer; display: inline-flex; align-items: center; gap: 5px; transition: all 0.15s ease;">
                <i class="fa-solid fa-eye"></i> Click to Reveal Model Evidence
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
    })
    .join('');

  return `
    <details id="lesson-note-scaffold" class="lesson-note-scaffold-details" style="background: #ffffff; border: 1.5px solid #cbd5e1; border-top: 4px solid #0284c7; border-radius: 8px; margin-bottom: 20px; overflow: hidden; box-shadow: 0 2px 6px rgba(0,0,0,0.04);" closed>
      <summary style="padding: 11px 16px; cursor: pointer; color: #0f172a; font-weight: bold; font-size: 1.05rem; background: #f8fafc; list-style: none; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #e2e8f0; user-select: none;">
        <span style="display: flex; align-items: center; gap: 10px;">
          <span style="background: #0284c7; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 0.68rem; font-weight: 800; padding: 2.5px 8px; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.5px;">Core Task</span>
          <span style="font-weight: 800; font-size: 0.98rem; color: #0f172a; font-family: 'Inter', sans-serif;">Active Reading Notes &bull; 3 Core Enquiries</span>
        </span>
        <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;" onclick="event.stopPropagation();">
          <button type="button" onclick="window.copyNoteScaffoldToClipboard('${lessonId}', event);" id="btn-copy-notes-${lessonId}" style="font-size: 0.82rem; padding: 3px 9px; background: #eff6ff; color: #1d4ed8; border: 1px solid #bfdbfe; border-radius: 4px; cursor: pointer; display: inline-flex; align-items: center; gap: 5px; font-weight: 700;" title="Copy notes to clipboard">
            <i class="fa-solid fa-copy"></i> <span id="copy-notes-label-${lessonId}">Copy Notes</span>
          </button>
          <button type="button" onclick="window.printNoteScaffoldSheet('${lessonId}', event);" style="font-size: 0.82rem; padding: 3px 9px; background: #f1f5f9; color: #334155; border: 1px solid #cbd5e1; border-radius: 4px; cursor: pointer; display: inline-flex; align-items: center; gap: 5px; font-weight: 700;" title="Print clean 1-page A4 note-taking sheet">
            <i class="fa-solid fa-print"></i> Print A4 Sheet
          </button>
          <span id="note-scaffold-save-indicator-${lessonId}" style="font-size: 0.72rem; font-weight: 700; color: #10b981; opacity: 0; transition: opacity 0.3s ease;">✓ Auto-Saved</span>
          <i class="fa-solid fa-chevron-down" style="color: #64748b; margin-left: 6px;"></i>
        </div>
      </summary>

      <!-- Active Instructions Sub-Bar -->
      <div style="padding: 9px 16px; background: #f0f9ff; border-bottom: 1px solid #bae6fd; font-size: 0.83rem; color: #0369a1; line-height: 1.45;">
        <strong style="color: #0c4a6e;"><i class="fa-solid fa-pen-to-square" style="color: #0284c7; margin-right: 5px;"></i> Active Lesson Task:</strong> ${scaffold.instruction} <span style="color: #475569; margin-left: 6px;">(Complete these 3 enquiry notes from the chapter narrative below before completing your printed workbook).</span>
      </div>

      <!-- 3-Block Grid -->
      <div class="note-scaffold-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 14px; padding: 16px; background: #f8fafc;">
        ${blocksHtml}
      </div>
    </details>
  `;
}

if (typeof window !== 'undefined') {
  window.saveNoteScaffoldInput = function (lessonId, blockIdx, val) {
    try {
      localStorage.setItem(`med_note_${lessonId}_${blockIdx}`, val);
      const cardSaved = document.getElementById(`note-card-saved-${lessonId}-${blockIdx}`);
      const overallSaved = document.getElementById(`note-scaffold-save-indicator-${lessonId}`);
      if (cardSaved) {
        cardSaved.style.opacity = '1';
        clearTimeout(window[`cardSaveTimer_${lessonId}_${blockIdx}`]);
        window[`cardSaveTimer_${lessonId}_${blockIdx}`] = setTimeout(() => {
          cardSaved.style.opacity = '0';
        }, 1200);
      }
      if (overallSaved) {
        overallSaved.style.opacity = '1';
        clearTimeout(window[`saveTimer_${lessonId}`]);
        window[`saveTimer_${lessonId}`] = setTimeout(() => {
          overallSaved.style.opacity = '0';
        }, 1500);
      }
    } catch (e) {
      console.error('Failed to save note to localStorage:', e);
    }
  };

  window.toggleSingleNoteModel = function (lessonId, blockIdx, event) {
    if (event && event.stopPropagation) event.stopPropagation();
    const bullets = document.getElementById(`bullets-${lessonId}-${blockIdx}`);
    const btn = document.getElementById(`btn-toggle-model-${lessonId}-${blockIdx}`);
    if (!bullets || !btn) return;
    const isHidden = bullets.style.display === 'none';
    if (isHidden) {
      bullets.style.display = 'block';
      btn.textContent = 'Hide Model';
    } else {
      bullets.style.display = 'none';
      btn.textContent = 'Show Model';
    }
  };

  window.toggleNoteScaffoldQuizMode = function (lessonId, event) {
    if (event && event.stopPropagation) event.stopPropagation();
    window.noteScaffoldQuizActive = !window.noteScaffoldQuizActive;
    const label = document.getElementById('note-scaffold-quiz-label');
    const btn = document.getElementById('btn-note-scaffold-quiz-mode');
    const cards = document.querySelectorAll('#lesson-note-scaffold .note-scaffold-card');

    if (window.noteScaffoldQuizActive) {
      if (label) label.textContent = 'Exit Quiz Mode';
      if (btn) {
        btn.style.background = '#fef08a';
        btn.style.borderColor = '#ca8a04';
        btn.style.color = '#713f12';
      }
      cards.forEach((card, idx) => {
        const bullets = document.getElementById(`bullets-${lessonId}-${idx}`);
        const mask = document.getElementById(`mask-${lessonId}-${idx}`);
        const toggleBtn = document.getElementById(`btn-toggle-model-${lessonId}-${idx}`);
        const maskBtn = document.getElementById(`btn-quiz-mask-${lessonId}-${idx}`);
        if (bullets) bullets.style.display = 'none';
        if (mask) mask.style.display = 'block';
        if (toggleBtn) toggleBtn.style.display = 'none';
        if (maskBtn) {
          maskBtn.innerHTML = '<i class="fa-solid fa-eye"></i> Click to Reveal Model Evidence';
          maskBtn.style.background = '#16a34a';
          maskBtn.style.color = '#ffffff';
          maskBtn.style.border = '1px solid #15803d';
        }
      });
    } else {
      if (label) label.textContent = 'Self-Quiz Mode';
      if (btn) {
        btn.style.background = '#fefce8';
        btn.style.borderColor = '#fde047';
        btn.style.color = '#854d0e';
      }
      cards.forEach((card, idx) => {
        const bullets = document.getElementById(`bullets-${lessonId}-${idx}`);
        const mask = document.getElementById(`mask-${lessonId}-${idx}`);
        const toggleBtn = document.getElementById(`btn-toggle-model-${lessonId}-${idx}`);
        const maskBtn = document.getElementById(`btn-quiz-mask-${lessonId}-${idx}`);
        if (bullets) bullets.style.display = 'block';
        if (mask) mask.style.display = 'none';
        if (toggleBtn) {
          toggleBtn.style.display = 'inline-block';
          toggleBtn.textContent = 'Hide Model';
        }
        if (maskBtn) {
          maskBtn.innerHTML = '<i class="fa-solid fa-eye"></i> Click to Reveal Model Evidence';
          maskBtn.style.background = '#16a34a';
          maskBtn.style.color = '#ffffff';
          maskBtn.style.border = '1px solid #15803d';
        }
      });
    }
  };

  window.revealSingleNoteQuizMask = function (lessonId, blockIdx, event) {
    if (event && event.stopPropagation) event.stopPropagation();
    const bullets = document.getElementById(`bullets-${lessonId}-${blockIdx}`);
    const maskBtn = document.getElementById(`btn-quiz-mask-${lessonId}-${blockIdx}`);
    if (!bullets || !maskBtn) return;

    const isCurrentlyVisible = bullets.style.display !== 'none';
    if (isCurrentlyVisible) {
      bullets.style.display = 'none';
      maskBtn.innerHTML = '<i class="fa-solid fa-eye"></i> Click to Reveal Model Evidence';
      maskBtn.style.background = '#16a34a';
      maskBtn.style.color = '#ffffff';
      maskBtn.style.border = '1px solid #15803d';
    } else {
      bullets.style.display = 'block';
      maskBtn.innerHTML = '<i class="fa-solid fa-eye-slash"></i> Collapse Model Evidence';
      maskBtn.style.background = '#f1f5f9';
      maskBtn.style.color = '#15803d';
      maskBtn.style.border = '1.5px solid #86efac';
    }
  };

  window.copyNoteScaffoldToClipboard = function (lessonId, event) {
    if (event && event.stopPropagation) event.stopPropagation();
    const lesson = window.currentActiveLesson;
    if (!lesson || !lesson.note_scaffold) return;
    const blocks = lesson.note_scaffold.blocks || [];
    let text = `=== ${lesson.title || 'Lesson Task Notes'} ===\n\n`;
    blocks.forEach((b, idx) => {
      const userNote = localStorage.getItem(`med_note_${lessonId}_${idx}`) || '(No notes entered)';
      const keyTerms =
        Array.isArray(b.key_terms) && b.key_terms.length > 0
          ? ` [Key Terms: ${b.key_terms.join(', ')}]`
          : '';
      text += `ENQUIRY ${b.num || idx + 1}: ${b.title} [${b.badge}]${keyTerms}\n`;
      text += `Prompt: ${b.prompt}\n`;
      text += `My Notes:\n${userNote}\n\n`;
      text += `Core Model Evidence:\n`;
      (b.model_notes || []).forEach((m) => {
        text += `• ${m}\n`;
      });
      text += `\n----------------------------------------\n\n`;
    });

    navigator.clipboard.writeText(text).then(() => {
      const btnLabel = document.getElementById(`copy-notes-label-${lessonId}`);
      if (btnLabel) {
        const original = btnLabel.textContent;
        btnLabel.textContent = '✓ Copied!';
        setTimeout(() => {
          btnLabel.textContent = original;
        }, 2000);
      }
    });
  };

  window.printNoteScaffoldSheet = function (lessonId, event) {
    if (event && event.stopPropagation) event.stopPropagation();
    const lesson = window.currentActiveLesson;
    if (!lesson || !lesson.note_scaffold) return;
    const scaffold = lesson.note_scaffold;
    const blocks = scaffold.blocks || [];

    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    let printHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>${lesson.title} - Lesson Task Sheet</title>
        <style>
          @page { size: A4 portrait; margin: 12mm 15mm; }
          body { font-family: 'Times New Roman', serif; color: #000; margin: 0; padding: 0; }
          h1 { font-size: 13.5pt; margin: 0 0 4pt 0; text-align: center; }
          .subhead { font-size: 8.5pt; text-align: center; margin-bottom: 10pt; text-transform: uppercase; letter-spacing: 0.5px; }
          .inst { font-size: 9pt; font-style: italic; margin-bottom: 10pt; border: 1px solid #000; padding: 6pt; }
          .block { border: 1.2px solid #000; margin-bottom: 10pt; padding: 8pt; page-break-inside: avoid; }
          .block-title { font-weight: bold; font-size: 10pt; margin-bottom: 3pt; display: flex; justify-content: space-between; }
          .key-terms { font-size: 8pt; font-weight: bold; margin-bottom: 4pt; color: #1e293b; }
          .prompt { font-size: 8.8pt; font-weight: bold; margin-bottom: 6pt; }
          .lines { display: flex; flex-direction: column; gap: 16pt; margin-top: 14pt; }
          .line { border-bottom: 1px solid #000; height: 1px; }
          .user-note { font-family: 'Courier New', monospace; font-size: 8.8pt; white-space: pre-wrap; margin-bottom: 4pt; }
        </style>
      </head>
      <body>
        <h1>${lesson.title}</h1>
        <div class="subhead">The History Department &bull; Lesson Task & Disciplinary Note-Taking Sheet</div>
        <div class="inst"><strong>Instructions:</strong> ${scaffold.instruction}</div>
    `;

    blocks.forEach((b, idx) => {
      const userNote = localStorage.getItem(`med_note_${lessonId}_${idx}`) || '';
      const keyTermsText =
        Array.isArray(b.key_terms) && b.key_terms.length > 0
          ? `<div class="key-terms">Must-Use Terms: ${b.key_terms.join(' &bull; ')}</div>`
          : '';
      printHtml += `
        <div class="block">
          <div class="block-title">
            <span>ENQUIRY ${b.num || idx + 1}: ${b.title}</span>
            <span>[${b.badge}]</span>
          </div>
          ${keyTermsText}
          <div class="prompt">Prompt: ${b.prompt}</div>
          ${userNote
          ? `<div class="user-note"><strong>Student Notes:</strong>\n${userNote}</div>`
          : `<div class="lines"><div class="line"></div><div class="line"></div><div class="line"></div><div class="line"></div></div>`
        }
        </div>
      `;
    });

    printHtml += `
      </body>
      </html>
    `;

    printWindow.document.write(printHtml);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 250);
  };
}

export function renderLessonVideos(videos, lesson, unitId) {
  if (!videos || videos.length === 0) return '';
  const formatBold = window.formatBold || ((s) => s);

  // Always sort videos shortest to longest
  const sortedVideos = getSortedLessonVideos(videos);
  if (sortedVideos.length === 0) return '';

  const safeLessonId = (
    lesson && (lesson.id || lesson.title) ? String(lesson.id || lesson.title) : 'lesson'
  ).replace(/[^a-zA-Z0-9_-]/g, '_');
  const shelfContainerId = 'video-shelf-' + safeLessonId;
  const drawerId = 'video-task-drawer-' + safeLessonId;

  // Calculate duration summary for the header pill
  let countPillText = '';
  if (sortedVideos.length === 1) {
    const singleDur = formatProminentDuration(sortedVideos[0].duration);
    countPillText = singleDur ? `1 Video &bull; ⏱️ ${singleDur}` : `1 Video`;
  } else {
    const minDur = formatShortDuration(sortedVideos[0].duration);
    const maxDur = formatShortDuration(sortedVideos[sortedVideos.length - 1].duration);
    const validRange = minDur && maxDur && minDur !== maxDur;
    countPillText = validRange
      ? `${sortedVideos.length} Videos &bull; Shortest First (${minDur} &ndash; ${maxDur})`
      : minDur
        ? `${sortedVideos.length} Videos &bull; Shortest First (~${minDur})`
        : `${sortedVideos.length} Videos &bull; Shortest First`;
  }

  let videoCardsHtml = '';
  let taskPanelsHtml = '';
  let hasAnyTasks = false;

  sortedVideos.forEach((vid, idx) => {
    const isYt =
      vid.type === 'youtube' ||
      (vid.url && (vid.url.includes('youtube.com') || vid.url.includes('youtu.be')));
    const isEra = vid.type === 'era' || (vid.url && vid.url.includes('era.org.uk'));

    let ytId = null;
    if (isYt && vid.url) {
      const match = vid.url.match(
        /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/i,
      );
      ytId = match ? match[1] : null;
    }

    const shortDur = formatShortDuration(vid.duration);
    const prominentDur = formatProminentDuration(vid.duration);
    const providerName = isEra ? 'ERA' : isYt ? 'YouTube' : 'Video';
    const providerIcon = isEra ? 'fa-solid fa-graduation-cap' : 'fa-brands fa-youtube';
    const pathwayInfo = resolveVideoPathway(vid);
    const cleanTitle = (vid.title || 'Historical Documentary Resource').replace(/"/g, '&quot;');
    const rawCleanTitle = vid.title || 'Historical Documentary Resource';
    const displayTitle = cleanVideoDisplayTitle(rawCleanTitle);
    const fullChannel = String(vid.channel || '').trim();
    const shortChannel = formatShortChannelBadge(fullChannel, isEra);
    const escChannel = (shortChannel || fullChannel)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
    const escFullChannel = (fullChannel || shortChannel).replace(/"/g, '&quot;');
    const videoKey = `${safeLessonId}_${idx}`;

    if (typeof window !== 'undefined') {
      window.__videoStore = window.__videoStore || {};
      window.__videoStore[videoKey] = {
        ...vid,
        pathwayInfo,
        cleanTitle,
        displayTitle,
        shortDur,
        prominentDur,
        providerName,
        providerIcon,
        ytId,
        safeLessonId,
        idx,
      };
    }

    // Left thumbnail element (100% zero-ping local poster — zero YouTube network requests until clicked)
    let thumbHtml = '';
    if (ytId) {
      thumbHtml = `
        <div class="video-shelf-thumb-wrap yt-local-poster" data-action="open-video-modal" data-youtube="${ytId}" data-video-key="${videoKey}" role="button" tabindex="0" aria-label="Play video in privacy-enhanced player: ${cleanTitle}" title="Click to Play (YouTube privacy-enhanced mode): ${cleanTitle}">
          <div class="video-shelf-yt-poster">
            <div class="video-shelf-poster-badge video-shelf-yt-badge">
              <i class="fa-solid fa-film" aria-hidden="true"></i> ${shortDur || 'Clip'}
            </div>
            <div class="video-shelf-poster-play video-shelf-yt-play">
              <i class="fa-solid fa-play" aria-hidden="true"></i>
            </div>
          </div>
        </div>
      `;
    } else if (isEra) {
      thumbHtml = `
        <a href="${vid.url}" target="_blank" rel="noopener noreferrer" class="video-shelf-thumb-wrap era" title="Open Stream on ERA (School SSO): ${cleanTitle}">
          <div class="video-shelf-era-poster">
            <div class="video-shelf-poster-badge">
              <i class="fa-solid fa-graduation-cap"></i> ERA
            </div>
            <div class="video-shelf-poster-play">
              <i class="fa-solid fa-arrow-up-right-from-square"></i>
            </div>
          </div>
        </a>
      `;
    } else {
      thumbHtml = `
        <a href="${vid.url}" target="_blank" rel="noopener noreferrer" class="video-shelf-thumb-wrap generic" title="Open Video: ${cleanTitle}">
          <div class="video-shelf-generic-poster">
            <div class="video-shelf-poster-badge">
              <i class="fa-solid fa-video"></i> Video
            </div>
            <div class="video-shelf-poster-play">
              <i class="fa-solid fa-play"></i>
            </div>
          </div>
        </a>
      `;
    }

    // Action buttons: Clean Cinema launch
    let actionButtonsHtml = '';
    if (ytId) {
      actionButtonsHtml += `
        <button type="button" class="btn-video-shelf-action watch" data-action="open-video-modal" data-youtube="${ytId}" data-video-key="${videoKey}" title="Watch in Cinema Player: ${cleanTitle}">
          <i class="fa-solid fa-play"></i> Watch
        </button>
      `;
    } else if (isEra) {
      actionButtonsHtml += `
        <a href="${vid.url}" target="_blank" rel="noopener noreferrer" class="btn-video-shelf-action era" title="Stream on Educational Recording Agency">
          <i class="fa-solid fa-arrow-up-right-from-square"></i> Stream
        </a>
      `;
    } else {
      actionButtonsHtml += `
        <a href="${vid.url}" target="_blank" rel="noopener noreferrer" class="btn-video-shelf-action generic" title="Open Video Resource">
          <i class="fa-solid fa-arrow-up-right-from-square"></i> Open
        </a>
      `;
    }

    // 1 Horizontal Line Card
    videoCardsHtml += `
      <div class="video-shelf-card ${isEra ? 'era-card' : 'yt-card'}" id="${shelfContainerId}-card-${idx}">
        ${thumbHtml}
        <div class="video-shelf-card-info">
          <div class="video-shelf-card-tags">
            ${
              vid.hub_original
                ? `
              <span class="video-shelf-hub-badge" style="display:inline-flex;align-items:center;gap:4px;background:#fef3c7;color:#92400e;border:1px solid #f59e0b;padding:2px 8px;border-radius:999px;font-size:0.72rem;font-weight:800;letter-spacing:0.2px;" title="Original Painting Tour by HistoryStep">
                <i class="fa-solid fa-star" style="color:#d97706;"></i> Hub Original
              </span>
            `
                : escChannel
                  ? `<span class="video-shelf-channel-pill" style="background: #f1f5f9; color: #334155; border: 1px solid #cbd5e1; padding: 2px 7px; border-radius: 999px; font-size: 0.7rem; font-weight: 700; display: inline-flex; align-items: center; gap: 4px;" title="Verified Channel: ${escFullChannel}"><i class="fa-solid fa-circle-check" style="color: #059669; font-size: 0.66rem;"></i> ${escChannel}</span>`
                  : ''
            }
            ${
              prominentDur
                ? `
              <span class="video-shelf-duration-badge" title="Exact Runtime: ${vid.duration || prominentDur}">
                <i class="fa-solid fa-clock"></i> ${prominentDur}
              </span>
            `
                : ''
            }
            <span class="video-shelf-pathway-pill" title="${(pathwayInfo.guidance || '').replace(/"/g, '&quot;')}">
              <i class="${pathwayInfo.icon || 'fa-solid fa-route'}"></i> ${pathwayInfo.pathway}
            </span>
            ${
              vid.moment
                ? `<span class="video-shelf-moment-pill" style="background: #eff6ff; color: #1d4ed8; border: 1px solid #bfdbfe; padding: 2px 7px; border-radius: 999px; font-size: 0.7rem; font-weight: 700; display: inline-flex; align-items: center; gap: 4px;"><i class="fa-solid fa-location-dot"></i> ${String(vid.moment).replace(/"/g, '&quot;')}</span>`
                : ''
            }
          </div>
          <div class="video-shelf-card-title" title="${cleanTitle}">
            ${displayTitle}
          </div>
          <div class="video-shelf-card-actions">
            ${actionButtonsHtml}
          </div>
        </div>
      </div>
    `;
  });

  return `
    <div id="${shelfContainerId}" class="lesson-video-shelf-container no-print">
      <div class="lesson-video-shelf-header">
        <div class="video-shelf-title">
          <i class="fa-solid fa-film"></i>
          <span>Classroom Video Library</span>
          <span class="video-shelf-count-pill">${countPillText}</span>
        </div>
        <div class="video-shelf-hint">
          ${sortedVideos.length > 1 ? '<i class="fa-solid fa-arrow-left-long"></i> <span>Scroll horizontal</span> <i class="fa-solid fa-arrow-right-long"></i>' : '<span class="video-shelf-instant-badge"><i class="fa-solid fa-bolt"></i> One-Click Cinema Playback</span>'}
        </div>
      </div>

      <!-- 1 Single Horizontal Line Row of Video Cards -->
      <div class="lesson-video-shelf-row">
        ${videoCardsHtml}
      </div>
    </div>
  `;
}

export function extractLearningObjectivesData(lesson) {
  if (!lesson) return null;

  // 1. Direct pupil-facing learning_objectives property
  if (lesson.learning_objectives) {
    const cleanTitle = (lesson.title || '').replace(/^Lesson\s*\d+:\s*/i, '').trim();
    const rawOverarching =
      !Array.isArray(lesson.learning_objectives) && lesson.learning_objectives.overarching
        ? lesson.learning_objectives.overarching.trim()
        : '';
    const overarching = rawOverarching && rawOverarching !== cleanTitle ? rawOverarching : '';

    let scaffolded = [];
    if (Array.isArray(lesson.learning_objectives)) {
      scaffolded = lesson.learning_objectives;
    } else if (Array.isArray(lesson.learning_objectives.scaffolded)) {
      scaffolded = lesson.learning_objectives.scaffolded;
    }

    if (scaffolded.length > 0 || overarching) {
      return {
        overarching,
        scaffolded,
      };
    }
  }

  // 2. Structured fallback to teacher_notes.objectives across all key stages
  if (
    lesson.teacher_notes &&
    Array.isArray(lesson.teacher_notes.objectives) &&
    lesson.teacher_notes.objectives.length > 0
  ) {
    const scaffolded = lesson.teacher_notes.objectives
      .map((item) => {
        if (!item) return '';
        if (typeof item === 'string') return item.trim();
        return (item.objective || item.desc || item.title || '').trim();
      })
      .filter(Boolean);

    if (scaffolded.length > 0) {
      return {
        overarching: '',
        scaffolded,
      };
    }
  }

  return null;
}

export function renderLearningObjectivesSidebarHTML(objectivesData) {
  if (!objectivesData) return '';
  const { overarching, scaffolded } = objectivesData;
  return `
    <div class="donow-objectives-sidebar">
      <div class="donow-objectives-card">
        <div class="donow-objectives-header">
          <div class="donow-objectives-eyebrow">
            <i class="fa-solid fa-compass" style="color: #059669;"></i>
            <span>Today's Enquiry Direction</span>
          </div>
          <h4 class="donow-objectives-title">
            <i class="fa-solid fa-bullseye" style="color: #10b981;"></i>
            <span>Learning Objectives</span>
          </h4>
        </div>
        ${overarching ? `
          <div class="donow-objectives-overarching">
            ${overarching}
          </div>
        ` : ''}
        <ul class="donow-objectives-list">
          ${scaffolded.map((obj) => `
            <li class="donow-objectives-item">
              <span class="donow-obj-bullet"></span>
              <span class="donow-obj-text">${obj}</span>
            </li>
          `).join('')}
        </ul>
      </div>
    </div>
  `;
}

export function renderLearningObjectivesPanelHTML(objectivesData, lesson) {
  if (!objectivesData) return '';
  const { overarching, scaffolded } = objectivesData;
  const resolvedLessonEnquiry =
    lesson && (lesson.enquiry || lesson.enquiry_question || lesson.enquiryQuestion || lesson.inquiry_question);
  const enquiryPrompt = resolvedLessonEnquiry || (lesson && lesson.title) || '';
  return `
    <div class="launchpad-objectives-panel-content" style="padding: 16px 20px; background: #ffffff;">
      <div style="display: flex; align-items: center; justify-content: space-between; border-bottom: 1.5px solid #e2e8f0; padding-bottom: 12px; margin-bottom: 14px; flex-wrap: wrap; gap: 8px;">
        <div style="display: flex; align-items: center; gap: 10px;">
          <span style="display: inline-flex; align-items: center; justify-content: center; width: 34px; height: 34px; border-radius: 8px; background: #ecfdf5; border: 1px solid #a7f3d0; color: #059669;">
            <i class="fa-solid fa-bullseye" style="font-size: 1.1rem;"></i>
          </span>
          <div>
            <div style="font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.6px; color: #059669;">Curriculum Focus &amp; Goals</div>
            <h3 style="margin: 0; font-size: 1.15rem; font-weight: 800; color: #0f172a;">Learning Objectives &amp; Enquiry Direction</h3>
          </div>
        </div>
        <span style="font-size: 0.75rem; font-weight: 700; color: #059669; background: #ecfdf5; border: 1px solid #a7f3d0; padding: 4px 11px; border-radius: 12px; display: inline-flex; align-items: center; gap: 5px;">
          <i class="fa-solid fa-list-check"></i> ${scaffolded.length} Target Milestones
        </span>
      </div>
      ${enquiryPrompt ? `
        <div style="margin-bottom: 14px; padding: 10px 14px; background: #f0fdf4; border-left: 3.5px solid #10b981; border-radius: 4px; font-size: 0.95rem; font-weight: 700; color: #065f46;">
          <i class="fa-solid fa-circle-question" style="margin-right: 6px; color: #059669;"></i> ${enquiryPrompt}
        </div>
      ` : ''}
      ${overarching ? `
        <p style="font-size: 1.02rem; font-weight: 600; color: #1e3a8a; margin-bottom: 14px; line-height: 1.5;">
          ${overarching}
        </p>
      ` : ''}
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 12px;">
        ${scaffolded.map((obj, idx) => `
          <div style="display: flex; gap: 12px; align-items: flex-start; padding: 12px 14px; background: #f8fafc; border: 1.2px solid #e2e8f0; border-radius: 6px; box-shadow: 0 1px 2px rgba(0,0,0,0.03);">
            <span style="display: inline-flex; align-items: center; justify-content: center; width: 24px; height: 24px; border-radius: 50%; background: #10b981; color: #ffffff; font-size: 0.75rem; font-weight: 800; flex-shrink: 0; line-height: 1;">${idx + 1}</span>
            <span style="font-size: 0.9rem; line-height: 1.45; color: #1e293b; font-weight: 600; flex: 1;">${obj}</span>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

export function renderLaunchpadInfographicPanelHTML(lesson, unitId, infographics = []) {
  if (!infographics || infographics.length === 0) return '';
  const effectiveUnitId = unitId || (typeof window !== 'undefined' ? window.currentUnitId : '');
  const lessonId = lesson?.id || '';

  const multiTabsHtml =
    infographics.length > 1
      ? `
    <div class="launchpad-mat-switcher" style="display: flex; gap: 8px; margin-bottom: 16px; overflow-x: auto; padding-bottom: 6px; border-bottom: 1.5px solid #f1f5f9;">
      ${infographics
        .map((mat, idx) => {
          let cleanTitle = mat.title || `Mat ${idx + 1}`;
          cleanTitle = cleanTitle.split(':')[0].replace(/^(Key Topic \d+(\.\d+)?|KT\s*\d+(\.\d+)?)\s*[:-]?\s*/i, '').trim();
          if (cleanTitle.length > 28) cleanTitle = cleanTitle.substring(0, 26) + '...';
          return `
            <button type="button"
              class="launchpad-mat-switch-btn ${idx === 0 ? 'active' : ''}"
              data-mat-index="${idx}"
              data-lesson-id="${lessonId}"
              onclick="if(window.switchLaunchpadMat){window.switchLaunchpadMat(this, '${lessonId}', ${idx});}"
              onmouseenter="if(!this.classList.contains('active')){this.style.background='#f0f9ff'; this.style.borderColor='#38bdf8';}"
              onmouseleave="if(!this.classList.contains('active')){this.style.background='#ffffff'; this.style.borderColor='#cbd5e1';}"
              style="padding: 5px 12px; font-size: 0.78rem; font-weight: 700; border-radius: 6px; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; border: 1.2px solid ${idx === 0 ? '#0284c7' : '#cbd5e1'}; background: ${idx === 0 ? '#0284c7' : '#ffffff'}; color: ${idx === 0 ? '#ffffff' : '#334155'}; transition: all 0.15s ease; white-space: nowrap;">
              <i class="fa-solid fa-image" style="font-size: 0.74rem;"></i>
              <span>Mat ${idx + 1}: ${cleanTitle}</span>
            </button>
          `;
        })
        .join('')}
    </div>
  `
      : '';

  const matsHtml = infographics
    .map((mat, idx) => {
      const isVisible = idx === 0;

      // If this mat has an interactive HTML or 1-Page Visual Story Sheet version, embed it directly!
      if (mat.interactiveUrl) {
        const isStorySheet = mat.type === 'visual_story_sheet';
        const isKs2Mat = String(effectiveUnitId || '').toLowerCase().startsWith('ks2');
        const badgeLabel = isKs2Mat ? 'Storytime Cinema' : '2-Min Story';
        const frameHeightStyle = isStorySheet
          ? 'width: 100%; aspect-ratio: 1123 / 794; max-height: 760px;'
          : 'width: 100%; height: 860px;';
        return `
        <div class="launchpad-mat-item" data-mat-index="${idx}" style="display: ${isVisible ? 'block' : 'none'};">
          <div style="background: #0b1120; border: 1.5px solid #1e293b; border-radius: 12px; overflow: hidden; box-shadow: 0 10px 30px -10px rgba(0,0,0,0.5);">
            <!-- Interactive Mat Top Strip -->
            <div style="display: flex; align-items: center; justify-content: space-between; padding: 12px 18px; background: #0f172a; border-bottom: 1.5px solid #1e293b; flex-wrap: wrap; gap: 10px;">
              <div style="display: flex; align-items: center; gap: 10px; min-width: 0; flex-wrap: wrap;">
                <span style="font-size: 0.72rem; font-weight: 800; color: #f59e0b; background: rgba(245, 158, 11, 0.15); border: 1px solid rgba(245, 158, 11, 0.4); padding: 3px 9px; border-radius: 6px; text-transform: uppercase; letter-spacing: 0.5px; display: inline-flex; align-items: center; gap: 5px; flex-shrink: 0;">
                  <i class="fa-solid ${isStorySheet ? 'fa-diagram-project' : 'fa-wand-magic-sparkles'}"></i> ${badgeLabel}
                </span>
                <h4 style="margin: 0; font-size: 0.96rem; font-weight: 700; color: #f8fafc; font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); white-space: normal; overflow-wrap: break-word;">
                  ${mat.title}
                </h4>
              </div>
              <div style="display: flex; align-items: center; gap: 8px; flex-shrink: 0;">
                <a href="${mat.interactiveUrl}" target="_blank"
                  style="display: inline-flex; align-items: center; gap: 6px; padding: 6px 14px; background: #f59e0b; color: #000000; text-decoration: none; border-radius: 6px; font-size: 0.8rem; font-weight: 700; transition: all 0.15s ease; box-shadow: 0 2px 8px rgba(245, 158, 11, 0.3);"
                  title="Open 1-page visual sheet in a new full browser tab (for printing or projection)">
                  <i class="fa-solid fa-arrow-up-right-from-square"></i> Open / Print A4
                </a>
                <button type="button"
                  onclick="if(window.openLessonInfographicModal){window.openLessonInfographicModal('${lessonId}', '${effectiveUnitId}', { startIndex: ${idx} });}else if(window.openInfographicModal){window.openInfographicModal('${mat.slug}');}"
                  style="display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px; background: #1e293b; color: #e2e8f0; border: 1px solid #334155; border-radius: 6px; font-size: 0.8rem; font-weight: 600; cursor: pointer; transition: all 0.15s ease;"
                  title="Open in expanded modal viewer">
                  <i class="fa-solid fa-expand"></i> Fullscreen
                </button>
              </div>
            </div>
            <!-- Live Interactive Embed Frame (lazy-hydrated only when Quick Story tab opens) -->
            <div style="position: relative; ${frameHeightStyle} background: #070d18;">
              <iframe data-src="${mat.interactiveUrl}"
                style="width: 100%; height: 100%; border: none; display: block;"
                title="${mat.title}"
                loading="lazy"></iframe>
            </div>
          </div>
        </div>
        `;
      }

      const keyPointsList =
        Array.isArray(mat.keyPoints) && mat.keyPoints.length > 0
          ? `
          <div style="margin-top: 12px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 14px 16px;">
            <div style="font-size: 0.72rem; font-weight: 800; color: #475569; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px; display: flex; align-items: center; gap: 6px;">
              <i class="fa-solid fa-list-check" style="color: #0284c7;"></i> Core Syllabus Knowledge Points
            </div>
            <ul style="margin: 0; padding-left: 18px; font-size: 0.86rem; color: #334155; line-height: 1.5; display: flex; flex-direction: column; gap: 6px;">
              ${mat.keyPoints.map((pt) => `<li style="padding-left: 2px;">${pt}</li>`).join('')}
            </ul>
          </div>
        `
          : '';

      return `
        <div class="launchpad-mat-item" data-mat-index="${idx}" style="display: ${isVisible ? 'block' : 'none'};">
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 20px; align-items: start;">
            <!-- Visual Plate -->
            <div style="display: flex; flex-direction: column; gap: 8px;">
              <div onclick="if(window.openLessonInfographicModal){window.openLessonInfographicModal('${lessonId}', '${effectiveUnitId}', { startIndex: ${idx} });}else if(window.openInfographicModal){window.openInfographicModal('${mat.slug}');}"
                title="Click to view full-resolution interactive lightbox with zoom & pan"
                style="cursor: zoom-in; position: relative; border-radius: 8px; overflow: hidden; border: 1.5px solid #cbd5e1; background: #0b1120; box-shadow: 0 3px 10px rgba(0,0,0,0.08); transition: all 0.2s ease;"
                onmouseover="this.style.borderColor='#38bdf8'; this.style.boxShadow='0 6px 20px rgba(2,132,199,0.2)';"
                onmouseout="this.style.borderColor='#cbd5e1'; this.style.boxShadow='0 3px 10px rgba(0,0,0,0.08)';">
                <img src="${mat.image}"
                  alt="${mat.title}"
                  loading="lazy"
                  style="width: 100%; max-height: 480px; object-fit: contain; display: block; margin: 0 auto; background: #0f172a;" />
                <div style="position: absolute; bottom: 10px; right: 10px; background: rgba(15, 23, 42, 0.88); color: #ffffff; padding: 4px 10px; border-radius: 6px; font-size: 0.72rem; font-weight: 700; display: inline-flex; align-items: center; gap: 5px; backdrop-filter: blur(4px); box-shadow: 0 2px 6px rgba(0,0,0,0.3); pointer-events: none;">
                  <i class="fa-solid fa-magnifying-glass-plus" style="color: #38bdf8;"></i> Click to Zoom Fullscreen
                </div>
              </div>
              <div style="display: flex; justify-content: space-between; align-items: center; font-size: 0.72rem; color: #64748b; padding: 0 4px;">
                <span><i class="fa-solid fa-file-image" style="margin-right: 4px;"></i> High-Resolution Visual Revision Mat</span>
                <a href="${mat.image}" download target="_blank" style="color: #0284c7; text-decoration: none; font-weight: 700; display: inline-flex; align-items: center; gap: 4px;">
                  <i class="fa-solid fa-download"></i> Save Image
                </a>
              </div>
            </div>

            <!-- Syllabus Context & Actions -->
            <div style="display: flex; flex-direction: column; gap: 14px;">
              <div style="background: #f8fafc; border: 1.5px solid #e2e8f0; border-radius: 8px; padding: 16px;">
                <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; flex-wrap: wrap; gap: 6px;">
                  <span style="font-size: 0.7rem; font-weight: 800; color: #0369a1; background: #e0f2fe; border: 1px solid #bae6fd; padding: 2px 8px; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.4px;">
                    ${mat.topic || 'Syllabus Specification'}
                  </span>
                  <span style="font-size: 0.7rem; color: #64748b; font-weight: 600;">
                    ${mat.aspect === 'landscape' ? 'Landscape Mat' : 'Portrait Mat'}
                  </span>
                </div>
                <h4 style="margin: 0 0 10px 0; font-size: 1.05rem; font-weight: 800; color: #0f172a; line-height: 1.35; font-family: var(--font-display, 'Outfit', 'Inter', sans-serif);">
                  ${mat.title}
                </h4>
                ${keyPointsList}
              </div>

              <button type="button"
                onclick="if(window.openLessonInfographicModal){window.openLessonInfographicModal('${lessonId}', '${effectiveUnitId}', { startIndex: ${idx} });}else if(window.openInfographicModal){window.openInfographicModal('${mat.slug}');}"
                style="width: 100%; padding: 10px 16px; background: linear-gradient(135deg, #0284c7 0%, #1e40af 100%); color: #ffffff; border: none; border-radius: 8px; font-weight: 700; font-size: 0.85rem; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px; box-shadow: 0 2px 8px rgba(2, 132, 199, 0.25); transition: all 0.15s ease;"
                onmouseover="this.style.boxShadow='0 4px 12px rgba(2, 132, 199, 0.4)'; this.style.transform='translateY(-1px)';"
                onmouseout="this.style.boxShadow='0 2px 8px rgba(2, 132, 199, 0.25)'; this.style.transform='translateY(0)';">
                <i class="fa-solid fa-up-right-and-down-left-from-center"></i>
                <span>Open Interactive Study Hub (Zoom, Pan &amp; Exam Strategy)</span>
              </button>
            </div>
          </div>
        </div>
      `;
    })
    .join('');

  return `
    <div class="launchpad-infographic-panel-content" style="padding: 16px 20px; background: #ffffff; border-radius: 0 0 8px 8px;">
      <div style="display: flex; align-items: center; justify-content: space-between; border-bottom: 1.5px solid #e2e8f0; padding-bottom: 12px; margin-bottom: 16px; flex-wrap: wrap; gap: 10px;">
        <div style="display: flex; align-items: center; gap: 10px;">
          <span style="display: inline-flex; align-items: center; justify-content: center; width: 34px; height: 34px; border-radius: 8px; background: #e0f2fe; border: 1px solid #bae6fd; color: #0284c7;">
            <i class="fa-solid fa-chart-pie" style="font-size: 1.1rem;"></i>
          </span>
          <div>
            <div style="font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.6px; color: #0284c7;">
              Disciplinary Visual Synthesis
            </div>
            <h3 style="margin: 0; font-size: 1.15rem; font-weight: 800; color: #0f172a; font-family: var(--font-display, 'Outfit', 'Inter', sans-serif);">
              ${infographics.length > 1 ? 'Visual Revision Mats' : infographics[0].title}
            </h3>
          </div>
        </div>
        <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
          <button type="button" class="btn btn-secondary btn-sm"
            onclick="event.stopPropagation(); if(window.openLessonInfographicModal){window.openLessonInfographicModal('${lessonId}', '${effectiveUnitId}');}"
            style="padding: 5px 12px; font-size: 0.8rem; font-weight: 700; color: #0284c7; background: #f0f9ff; border: 1.2px solid #bae6fd; border-radius: 6px; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; transition: all 0.15s ease;"
            title="Open interactive zoom, pan and exam strategy lightbox">
            <i class="fa-solid fa-expand"></i> Fullscreen &amp; Zoom
          </button>
        </div>
      </div>
      ${multiTabsHtml}
      ${matsHtml}
    </div>
  `;
}

const VOCAB_VIEW_STORAGE_KEY = 'hh_vocab_view_mode';

function escVocabHtml(val) {
  return String(val || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escVocabJsSingle(val) {
  return String(val || '')
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/"/g, '&quot;')
    .replace(/\r?\n/g, ' ');
}

export function resolveDefaultVocabViewMode() {
  try {
    if (typeof sessionStorage !== 'undefined') {
      const saved = sessionStorage.getItem(VOCAB_VIEW_STORAGE_KEY);
      if (saved === 'flip' || saved === 'list') return saved;
    }
  } catch (e) {}
  if (typeof window !== 'undefined' && window.innerWidth < 933) {
    return 'flip';
  }
  return 'list';
}

function buildVocabFlipStageInnerHTML(deck, deckKey) {
  if (!deck || !Array.isArray(deck.items) || deck.items.length === 0) {
    return '';
  }
  const safeKeyJs = escVocabJsSingle(deckKey);
  const totalTerms = deck.items.length;
  const masteredCount = deck.masteredIndices ? deck.masteredIndices.length : 0;

  if (deck.completed || deck.cursor >= deck.queue.length) {
    const pct = totalTerms > 0 ? Math.round((deck.firstTryCorrect / totalTerms) * 100) : 100;
    return `
      <div class="hh-vocab-complete-card">
        <div class="hh-vocab-complete-badge-pill">
          <i class="fa-solid fa-award"></i>
          <span>Key Vocabulary Complete</span>
        </div>
        <h4 class="hh-vocab-complete-title">All ${totalTerms} Key Terms Mastered!</h4>
        <p class="hh-vocab-complete-sub">
          <strong>${deck.firstTryCorrect} / ${totalTerms} First-Try (${pct}%)</strong> &bull; Saved to your Leitner spaced-repetition memory
        </p>
        <div class="hh-vocab-complete-actions">
          <button type="button" class="hh-vocab-action-btn primary" onclick="event.stopPropagation(); window.hhResetVocabDeck('${safeKeyJs}');">
            <i class="fa-solid fa-rotate-right"></i>
            <span>Practice Again</span>
          </button>
          <button type="button" class="hh-vocab-action-btn secondary" onclick="event.stopPropagation(); window.hhSetVocabMode('${safeKeyJs}', 'list');">
            <i class="fa-solid fa-list-check"></i>
            <span>Glossary List</span>
          </button>
        </div>
      </div>
    `;
  }

  const currentEntry = deck.queue[deck.cursor];
  const item = currentEntry.item;
  const isReviewPass = currentEntry.attempt > 1;
  const stepLabel = isReviewPass
    ? `Review Pass &bull; ${deck.queue.length - deck.cursor} left (${masteredCount}/${totalTerms} Mastered)`
    : `Term ${currentEntry.origIndex + 1} of ${totalTerms}`;
  const progressPct = Math.min(
    100,
    Math.max(8, Math.round(((isReviewPass ? masteredCount : currentEntry.origIndex) / totalTerms) * 100)),
  );

  const safeTermHtml = escVocabHtml(item.term);
  const safeDefHtml = escVocabHtml(item.definition);
  const safePhoneticHtml = item.phonetic ? escVocabHtml(item.phonetic) : '';
  const safeSpeakJs = escVocabJsSingle(item.term);

  return `
    <div class="hh-vocab-flip-stage-inner">
      <div class="hh-vocab-progress-row">
        <span class="hh-vocab-step-counter">
          <i class="fa-solid ${isReviewPass ? 'fa-rotate' : 'fa-layer-group'}"></i>
          <span>${stepLabel}</span>
        </span>
        <span class="hh-vocab-mastered-pill">${masteredCount} / ${totalTerms} Secured</span>
      </div>
      <div class="hh-vocab-progress-track" role="progressbar" aria-valuenow="${progressPct}" aria-valuemin="0" aria-valuemax="100">
        <div class="hh-vocab-progress-fill" style="width: ${progressPct}%;"></div>
      </div>

      <div class="hh-vocab-flip-card ${deck.isFlipped ? 'is-flipped' : ''}"
        role="button"
        tabindex="0"
        aria-expanded="${deck.isFlipped ? 'true' : 'false'}"
        onclick="event.stopPropagation(); window.hhToggleVocabFlip('${safeKeyJs}');"
        onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();event.stopPropagation();window.hhToggleVocabFlip('${safeKeyJs}');}">
        <div class="hh-vocab-card-top-meta">
          <span class="hh-vocab-face-tag">${deck.isFlipped ? 'Definition Revealed' : 'Key Term'}</span>
          <button type="button"
            class="hh-vocab-card-speak-btn no-print"
            onclick="event.stopPropagation(); if (window.speakVocabWord) { window.speakVocabWord('${safeSpeakJs}', this); }"
            title="Listen to pronunciation in British English"
            aria-label="Listen to ${safeTermHtml}">
            <i class="fa-solid fa-volume-high"></i>
            <span>Listen</span>
          </button>
        </div>

        <div class="hh-vocab-card-term-wrap">
          <div class="hh-vocab-card-term">${safeTermHtml}</div>
          ${safePhoneticHtml ? `<div class="hh-vocab-card-phonetic">[${safePhoneticHtml}]</div>` : ''}
        </div>

        ${
          deck.isFlipped
            ? `
            <div class="hh-vocab-card-def-divider"></div>
            <div class="hh-vocab-card-definition">${safeDefHtml}</div>
          `
            : `
            <div class="hh-vocab-tap-hint">
              <i class="fa-solid fa-rotate"></i>
              <span>Think of the definition, then tap card to flip</span>
            </div>
          `
        }
      </div>

      ${
        !deck.isFlipped
          ? `
          <button type="button"
            class="hh-vocab-reveal-btn"
            onclick="event.stopPropagation(); window.hhToggleVocabFlip('${safeKeyJs}');">
            <i class="fa-solid fa-eye"></i>
            <span>Tap to Flip &amp; Reveal Definition</span>
          </button>
        `
          : `
          <div class="hh-vocab-grade-row">
            <button type="button"
              class="hh-vocab-grade-btn again"
              onclick="event.stopPropagation(); window.hhGradeVocabCard('${safeKeyJs}', false);">
              <i class="fa-solid fa-rotate-right"></i>
              <span>Again &#8635;</span>
            </button>
            <button type="button"
              class="hh-vocab-grade-btn gotit"
              onclick="event.stopPropagation(); window.hhGradeVocabCard('${safeKeyJs}', true);">
              <i class="fa-solid fa-check"></i>
              <span>Got it &#10003;</span>
            </button>
          </div>
        `
      }
    </div>
  `;
}

function ensureVocabFlipWindowHandlers() {
  if (typeof window === 'undefined' || window._hhVocabFlipHandlersBound) return;
  window._hhVocabFlipHandlersBound = true;
  window.__hhVocabDecks = window.__hhVocabDecks || {};

  const refreshVocabFlipDOM = (deckKey) => {
    if (typeof document === 'undefined') return;
    const deck = window.__hhVocabDecks && window.__hhVocabDecks[deckKey];
    if (!deck) return;
    const wrapper = document.querySelector(`.hh-vocab-dual-wrapper[data-deck-key="${CSS && CSS.escape ? CSS.escape(deckKey) : deckKey}"]`) ||
      Array.from(document.querySelectorAll('.hh-vocab-dual-wrapper')).find((el) => el.dataset.deckKey === deckKey);
    if (!wrapper) return;
    const flipPane = wrapper.querySelector('.hh-vocab-flip-pane');
    if (flipPane) {
      flipPane.innerHTML = buildVocabFlipStageInnerHTML(deck, deckKey);
    }
  };

  window.hhSetVocabMode = function (deckKey, mode) {
    const cleanMode = mode === 'flip' ? 'flip' : 'list';
    try {
      if (typeof sessionStorage !== 'undefined') {
        sessionStorage.setItem(VOCAB_VIEW_STORAGE_KEY, cleanMode);
      }
    } catch (e) {}
    if (typeof document === 'undefined') return;
    document.querySelectorAll('.hh-vocab-dual-wrapper').forEach((wrapper) => {
      if (deckKey && wrapper.dataset.deckKey !== deckKey) return;
      wrapper.setAttribute('data-vocab-mode', cleanMode);
      wrapper.querySelectorAll('.hh-vocab-mode-pill').forEach((pill) => {
        const isAct = pill.dataset.vocabModeBtn === cleanMode;
        pill.classList.toggle('active', isAct);
        pill.setAttribute('aria-selected', isAct ? 'true' : 'false');
      });
      const flipPane = wrapper.querySelector('.hh-vocab-flip-pane');
      const listPane = wrapper.querySelector('.hh-vocab-list-pane');
      if (flipPane) flipPane.style.display = cleanMode === 'flip' ? 'block' : 'none';
      if (listPane) listPane.style.display = cleanMode === 'list' ? 'block' : 'none';
    });
  };

  window.hhToggleVocabFlip = function (deckKey) {
    const deck = window.__hhVocabDecks && window.__hhVocabDecks[deckKey];
    if (!deck || deck.completed) return;
    deck.isFlipped = !deck.isFlipped;
    refreshVocabFlipDOM(deckKey);
  };

  window.hhGradeVocabCard = function (deckKey, isCorrect) {
    const deck = window.__hhVocabDecks && window.__hhVocabDecks[deckKey];
    if (!deck || deck.completed || deck.cursor >= deck.queue.length) return;
    const entry = deck.queue[deck.cursor];
    const termText = String(entry?.item?.term || '').trim();
    if (termText) {
      try {
        const qId = generateQuestionId(deck.unitId || 'general', 'vocab', termText);
        updateLeitnerBox(qId, Boolean(isCorrect));
      } catch (e) {}
    }

    if (entry.attempt === 1 && isCorrect) {
      deck.firstTryCorrect += 1;
    }
    if (isCorrect) {
      if (!deck.masteredIndices.includes(entry.origIndex)) {
        deck.masteredIndices.push(entry.origIndex);
      }
    } else {
      deck.queue.push({
        item: entry.item,
        origIndex: entry.origIndex,
        attempt: entry.attempt + 1,
      });
    }

    deck.cursor += 1;
    deck.isFlipped = false;
    if (deck.cursor >= deck.queue.length) {
      deck.completed = true;
    }
    refreshVocabFlipDOM(deckKey);
  };

  window.hhResetVocabDeck = function (deckKey) {
    const deck = window.__hhVocabDecks && window.__hhVocabDecks[deckKey];
    if (!deck) return;
    deck.queue = deck.items.map((item, idx) => ({ item, origIndex: idx, attempt: 1 }));
    deck.cursor = 0;
    deck.isFlipped = false;
    deck.firstTryCorrect = 0;
    deck.masteredIndices = [];
    deck.completed = false;
    refreshVocabFlipDOM(deckKey);
  };
}
ensureVocabFlipWindowHandlers();

export function renderVocabLaunchpadPanelHTML(lesson, unitId = '', htmlVocabInner = '') {
  ensureVocabFlipWindowHandlers();
  const rawVocab = Array.isArray(lesson?.vocab)
    ? lesson.vocab
    : Array.isArray(lesson?.vocabulary)
      ? lesson.vocabulary
      : [];
  const vocabItems = rawVocab
    .map((v) => ({
      term: String(v?.term || v?.word || '').trim(),
      definition: String(v?.definition || v?.def || '').trim(),
      phonetic: String(v?.phonetic || v?.pronunciation || '').trim(),
    }))
    .filter((v) => v.term && v.definition);

  if (vocabItems.length === 0) {
    return htmlVocabInner || '';
  }

  const effectiveUnitId = unitId || (typeof window !== 'undefined' ? window.currentUnitId : '') || 'general';
  const lessonKey = String(lesson?.id || lesson?.title || 'current').replace(/[^a-zA-Z0-9_-]/g, '_');
  const deckKey = `${effectiveUnitId}__${lessonKey}`;
  const safeKeyAttr = escVocabHtml(deckKey);
  const safeKeyJs = escVocabJsSingle(deckKey);
  const initialMode = resolveDefaultVocabViewMode();

  const deckState = {
    unitId: effectiveUnitId,
    lessonId: lesson?.id || '',
    items: vocabItems,
    queue: vocabItems.map((item, idx) => ({ item, origIndex: idx, attempt: 1 })),
    cursor: 0,
    isFlipped: false,
    firstTryCorrect: 0,
    masteredIndices: [],
    completed: false,
  };

  if (typeof window !== 'undefined') {
    window.__hhVocabDecks = window.__hhVocabDecks || {};
    window.__hhVocabDecks[deckKey] = deckState;
  }

  const flipStageHtml = buildVocabFlipStageInnerHTML(deckState, deckKey);
  const glossaryRowsHtml = vocabItems
    .map((item) => {
      const safeTerm = escVocabHtml(item.term);
      const safeDef = escVocabHtml(item.definition);
      const safePhon = item.phonetic ? escVocabHtml(item.phonetic) : '';
      const safeSpeakJs = escVocabJsSingle(item.term);
      return `
        <div class="hh-vocab-glossary-item">
          <div class="hh-vocab-glossary-term-row">
            <div class="hh-vocab-glossary-term-group">
              <strong class="hh-vocab-glossary-term">${safeTerm}</strong>
              ${safePhon ? `<span class="hh-vocab-glossary-phonetic">[${safePhon}]</span>` : ''}
            </div>
            <button type="button"
              class="hh-vocab-glossary-speak no-print"
              onclick="event.stopPropagation(); if (window.speakVocabWord) { window.speakVocabWord('${safeSpeakJs}', this); }"
              title="Pronounce ${safeTerm} (British English)"
              aria-label="Pronounce ${safeTerm}">
              <i class="fa-solid fa-volume-high"></i>
            </button>
          </div>
          <div class="hh-vocab-glossary-def">${safeDef}</div>
        </div>
      `;
    })
    .join('');

  const openMatchByDefault = typeof window !== 'undefined' ? window.innerWidth >= 933 : true;

  return `
    <div class="hh-vocab-dual-wrapper" data-deck-key="${safeKeyAttr}" data-vocab-mode="${initialMode}">
      <div class="hh-vocab-mode-header">
        <div class="hh-vocab-header-left">
          <span class="hh-vocab-header-icon"><i class="fa-solid fa-book-bookmark"></i></span>
          <span class="hh-vocab-header-title">Key Vocabulary</span>
          <span class="hh-vocab-header-count">${vocabItems.length} Terms</span>
        </div>
        <div class="hh-vocab-mode-toggle" role="tablist" aria-label="Vocabulary study mode">
          <button type="button"
            class="hh-vocab-mode-pill ${initialMode === 'flip' ? 'active' : ''}"
            data-vocab-mode-btn="flip"
            role="tab"
            aria-selected="${initialMode === 'flip' ? 'true' : 'false'}"
            onclick="event.stopPropagation(); window.hhSetVocabMode('${safeKeyJs}', 'flip');">
            <i class="fa-solid fa-layer-group"></i>
            <span>Flip Cards</span>
          </button>
          <button type="button"
            class="hh-vocab-mode-pill ${initialMode === 'list' ? 'active' : ''}"
            data-vocab-mode-btn="list"
            role="tab"
            aria-selected="${initialMode === 'list' ? 'true' : 'false'}"
            onclick="event.stopPropagation(); window.hhSetVocabMode('${safeKeyJs}', 'list');">
            <i class="fa-solid fa-list-check"></i>
            <span>Glossary List</span>
          </button>
        </div>
      </div>

      <div class="hh-vocab-flip-pane" style="display: ${initialMode === 'flip' ? 'block' : 'none'};">
        ${flipStageHtml}
      </div>

      <div class="hh-vocab-list-pane" style="display: ${initialMode === 'list' ? 'block' : 'none'};">
        <div class="hh-vocab-clean-glossary-list">
          ${glossaryRowsHtml}
        </div>
        ${
          htmlVocabInner
            ? `
          <details class="hh-vocab-match-details no-print" ${openMatchByDefault ? 'open' : ''}>
            <summary class="hh-vocab-match-summary">
              <span><i class="fa-solid fa-puzzle-piece"></i> Interactive Tap-to-Match Challenge</span>
              <i class="fa-solid fa-chevron-down hh-vocab-match-caret"></i>
            </summary>
            <div class="hh-vocab-match-inner">
              ${htmlVocabInner}
            </div>
          </details>
        `
            : ''
        }
      </div>
    </div>
  `;
}

export function openLessonEraAtlas(unitId, lessonIndex = 0, lessonTitle = '') {
  if (typeof window === 'undefined' || !unitId) return;
  const idx = Number.isFinite(Number(lessonIndex)) ? Number(lessonIndex) : 0;
  if (String(unitId).startsWith('ocr_')) {
    import('../../ocr_ancient_atlas.js').then((m) => m.openOcrAncientAtlasModal?.(unitId, 'all'));
    return;
  }
  if (unitId === 'cme_new' || unitId === 'gcse_middle_east_1945_1995') {
    import('../../cme_theater_map.js').then((m) => m.openCmeTheaterMapModal?.({ lessonIndex: idx }));
    return;
  }
  if (unitId === 'first_british_empire') {
    import('../../fbe_empire_atlas.js').then((m) => m.openFbeEmpireAtlasModal?.({ lessonIndex: idx }));
    return;
  }
  if (unitId === 'american_west') {
    import('../../aw_frontier_atlas.js').then((m) => m.openAwFrontierAtlasModal?.({ lessonIndex: idx }));
    return;
  }
  if (unitId === 'crime_punishment') {
    import('../../cp_britain_whitechapel_atlas.js').then((m) => m.openCpBritainAtlasModal?.({ lessonIndex: idx }));
    return;
  }
  if (getUnitCatalogEntrySync(unitId)?.eraAtlases?.length > 0) {
    const lessons = Array.isArray(window.currentUnitLessons) ? window.currentUnitLessons : [];
    import('../../unit_era_atlas_modal.js').then((m) =>
      m.openUnitEraAtlasModal?.(unitId, {
        lessonIndex: idx,
        lessonTitle: lessonTitle || (lessons[idx] && lessons[idx].title) || '',
        totalLessons: lessons.length,
      }),
    );
  }
}

if (typeof window !== 'undefined') {
  window.openLessonEraAtlas = openLessonEraAtlas;
}

export function renderLessonLaunchpad({
  lesson,
  unitId,
  lessonIndex = -1,
  videos = [],
  htmlVideo = '',
  htmlDoNowInner = '',
  htmlVocabInner = '',
  htmlSpineInner = '',
  htmlObjectivesInner = '',
  htmlInfographicInner = '',
  defaultTab = '',
  stageQuestionCount = 0,
}) {
  const isCme =
    unitId === 'cme_new' ||
    (typeof window !== 'undefined' && window.currentUnitId === 'cme_new');
  const resolvedLessonIndex =
    typeof lessonIndex === 'number' && Number.isFinite(lessonIndex) && lessonIndex >= 0
      ? lessonIndex
      : (() => {
          const idStr = String((lesson && lesson.id) || '');
          const idMatch = idStr.match(/^lesson_(\d+)$/i);
          if (idMatch) return parseInt(idMatch[1], 10);
          const unitLessons =
            (typeof window !== 'undefined' &&
              window.currentUnitData &&
              Array.isArray(window.currentUnitData.lessons) &&
              window.currentUnitData.lessons) ||
            [];
          const found = unitLessons.findIndex(
            (l) =>
              l &&
              ((lesson && lesson.id && l.id === lesson.id) ||
                (lesson && lesson.title && l.title === lesson.title)),
          );
          return found >= 0 ? found : 0;
        })();
  const tabs = [];

  // 1. Do Now Starter Tab
  const hasDoNow = Boolean(
    (lesson &&
      lesson.do_now &&
      ((lesson.do_now.items && lesson.do_now.items.length > 0) ||
        (lesson.do_now.questions && lesson.do_now.questions.length > 0) ||
        (lesson.do_now.tasks && lesson.do_now.tasks.length > 0) ||
        (lesson.do_now.events && lesson.do_now.events.length > 0))) ||
    (htmlDoNowInner && htmlDoNowInner.trim().length > 0),
  );

  const effectiveUnitId = unitId || (typeof window !== 'undefined' ? window.currentUnitId : '');
  const isKs2Launchpad = String(effectiveUnitId || '').toLowerCase().startsWith('ks2');

  if (hasDoNow) {
    tabs.push({
      key: 'donow',
      label: isKs2Launchpad ? 'Quick Start' : 'Do Now',
      mobileLabel: isKs2Launchpad ? 'Quick Start' : 'Quick Recall',
      icon: 'fa-solid fa-stopwatch icon-donow',
    });
  }

  // 2. Vocab Tab
  const hasVocab = Boolean(
    (lesson && lesson.vocab && lesson.vocab.length > 0) ||
    (htmlVocabInner && htmlVocabInner.trim().length > 0),
  );
  if (hasVocab) {
    tabs.push({
      key: 'vocab',
      label: isKs2Launchpad ? 'Key Words' : 'Vocab',
      mobileLabel: isKs2Launchpad ? 'Key Words' : 'Vocab',
      icon: 'fa-solid fa-book-bookmark icon-vocab',
    });
  }

  // 3. Video Tab (only show when at least one released video exists)
  const releasedVideos = getSortedLessonVideos(videos);
  const hasVideo = Boolean(
    releasedVideos.length > 0 || (htmlVideo && htmlVideo.trim().length > 0),
  );
  if (hasVideo) {
    tabs.push({
      key: 'video',
      label: 'Video',
      mobileLabel: 'Video',
      icon: 'fa-solid fa-play icon-video',
    });
  }

  // 4. Infographic Tab
  let lessonInfographics = [];
  if (typeof getLessonInfographicsSync === 'function') {
    lessonInfographics = getLessonInfographicsSync(effectiveUnitId, lesson?.id);
  } else if (typeof window !== 'undefined' && typeof window.getLessonInfographicsSync === 'function') {
    lessonInfographics = window.getLessonInfographicsSync(effectiveUnitId, lesson?.id);
  }
  const hasInfographic = Boolean(
    (lessonInfographics && lessonInfographics.length > 0) ||
    (htmlInfographicInner && htmlInfographicInner.trim().length > 0),
  );
  if (hasInfographic) {
    const hasInteractive = lessonInfographics && lessonInfographics.some((m) => m.interactiveUrl);
    const isKs2Tab = String(effectiveUnitId || '').toLowerCase().startsWith('ks2');
    tabs.push({
      key: 'infographic',
      label: isKs2Tab ? 'Storytime Cinema' : '2-Min Story',
      mobileLabel: isKs2Tab ? 'Storytime' : '2-Min Story',
      icon: hasInteractive
        ? 'fa-solid fa-wand-magic-sparkles icon-infographic'
        : 'fa-solid fa-image icon-infographic',
    });
  }

  // 4b. 1-Min Recap Tab (1-minute 2-Pass revision modal, scoped to units with a Rapid Map manifest)
  const hasRapidMap = Boolean(
    effectiveUnitId &&
      lesson?.id &&
      typeof window !== 'undefined' &&
      typeof window.hasRapidMapUnit === 'function' &&
      window.hasRapidMapUnit(effectiveUnitId),
  );
  if (hasRapidMap) {
    const safeUnitIdJs = String(effectiveUnitId).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
    const safeLessonIdJs = String(lesson.id).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
    tabs.push({
      key: 'rapid_map',
      label: '1-Min Recap',
      mobileLabel: '1-Min Recap',
      icon: 'fa-solid fa-bolt',
      iconStyle: 'color: #10b981;',
      externalAction: `window.openRapidMapModal && window.openRapidMapModal('${safeUnitIdJs}', '${safeLessonIdJs}');`,
      tooltip: 'Open 1-minute recap (3 key points + verdict + Hide & Blurt)',
    });
  }

  // Note: Mind Map & Timeline live in the left sidebar and Resources menu to keep the lesson bar calm.
  if (effectiveUnitId) {
    // 5. Unit Era Atlas (opens bespoke or shared multi-era historical atlas synced to this lesson)
    const isCpWhitechapel =
      effectiveUnitId === 'crime_punishment' &&
      (resolvedLessonIndex >= 16 || /KT\s*5|Whitechapel/i.test(lesson.title || ''));
    const isBespokeAtlas =
      effectiveUnitId === 'cme_new' ||
      effectiveUnitId === 'gcse_middle_east_1945_1995' ||
      effectiveUnitId === 'first_british_empire' ||
      effectiveUnitId === 'american_west' ||
      isCpWhitechapel;
    const hasCatalogAtlas = Boolean(getUnitCatalogEntrySync(effectiveUnitId)?.eraAtlases?.length > 0);
    if (isBespokeAtlas || hasCatalogAtlas) {
      const safeTitleJs = String(lesson.title || '')
        .replace(/\\/g, '\\\\')
        .replace(/'/g, "\\'")
        .replace(/"/g, '&quot;');
      tabs.push({
        key: 'era_atlas',
        label: 'Atlas',
        mobileLabel: 'Atlas',
        icon: 'fa-solid fa-map-location-dot',
        iconStyle: 'color: #38bdf8;',
        externalAction: `window.openLessonEraAtlas && window.openLessonEraAtlas('${effectiveUnitId}', ${resolvedLessonIndex}, '${safeTitleJs}');`,
        tooltip:
          effectiveUnitId === 'crime_punishment'
            ? 'Open Whitechapel Street & Booth 1889 Map (Shortcut: M)'
            : 'Open interactive historical map (Shortcut: M)',
      });
    }
  }

  if (tabs.length === 0) return '';

  // Active tab selection: only set active if defaultTab is explicitly specified and exists
  const activeTabKey = defaultTab && tabs.some((t) => t.key === defaultTab && !t.externalAction) ? defaultTab : '';
  const upgradedVocabPanelHtml = hasVocab
    ? renderVocabLaunchpadPanelHTML(lesson, effectiveUnitId, htmlVocabInner)
    : '';

  const primaryKeys = new Set(['donow', 'vocab', 'video', 'infographic', 'rapid_map']);
  const primaryTabs = tabs.filter((t) => primaryKeys.has(t.key));
  const overviewTabs = tabs.filter((t) => !primaryKeys.has(t.key));

  const renderLaunchpadTabItem = (tab, isMenuItem = false) => {
    const labelDualHtml = tab.mobileLabel
      ? `<span class="lp-lbl-desktop">${tab.label}</span><span class="lp-lbl-mobile">${tab.mobileLabel}</span>`
      : `<span>${tab.label}</span>`;
    const cls = isMenuItem ? 'hh-menu-item launchpad-tab-btn' : 'launchpad-tab-btn';
    if (tab.externalAction) {
      return `
        <button type="button"
          class="${cls}"
          data-tab="${tab.key}"
          onclick="${tab.externalAction}"
          title="${tab.tooltip || tab.label}">
          <i class="${tab.icon}"${tab.iconStyle ? ` style="${tab.iconStyle}"` : ''}></i>
          ${labelDualHtml}
        </button>
      `;
    }
    const isActive = tab.key === activeTabKey;
    return `
      <button type="button"
        class="${cls} ${isActive ? 'active' : ''}"
        data-action="switch-launchpad-tab"
        data-tab="${tab.key}"
        onclick="if(!this.closest('[popover]')&&this.scrollIntoView){this.scrollIntoView({behavior:'smooth',inline:'center',block:'nearest'});}"
        ${isMenuItem ? 'role="button"' : `aria-pressed="${isActive ? 'true' : 'false'}"`}
        title="${tab.label}">
        <i class="${tab.icon}"></i>
        ${labelDualHtml}
      </button>
    `;
  };

  const groupSepHtml =
    primaryTabs.length > 0 && overviewTabs.length > 0
      ? '<span class="lp-group-sep" aria-hidden="true"></span>'
      : '';

  return `
    <div class="lesson-launchpad-container" id="lesson-launchpad-${lesson.id || 'current'}">
      <div class="launchpad-bar">
        <div class="launchpad-tabs-group" role="toolbar" aria-label="Lesson study tools">
          ${primaryTabs.map((t) => renderLaunchpadTabItem(t, false)).join('')}
          ${groupSepHtml}
          ${overviewTabs.map((t) => renderLaunchpadTabItem(t, false)).join('')}
        </div>
        <div style="display: flex; align-items: center; gap: 6px; flex-shrink: 0;">
          ${
            !isKs2Launchpad && stageQuestionCount > 0
              ? `<button type="button"
                  class="hh-sq-board-launch-btn no-print"
                  onclick="window.openStageQuestionsBoard && window.openStageQuestionsBoard()"
                  title="Project all ${stageQuestionCount} narrative questions on one calm smartboard screen with Hints, Sentence Starters &amp; Answers">
                  <i class="fa-solid fa-list-ol" aria-hidden="true"></i>
                  <span class="lp-sq-lbl-full">Project ${stageQuestionCount} Questions</span>
                  <span class="lp-sq-lbl-short" style="display: none">${stageQuestionCount} Qs</span>
                </button>`
              : ''
          }
          <div class="launchpad-actions-group">
            <button type="button"
              class="launchpad-close-btn"
              data-action="close-launchpad"
              title="Collapse drawer"
              aria-label="Close panel"
              style="${activeTabKey ? 'display: inline-flex;' : 'display: none;'}">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>
        </div>
      </div>
      <div class="lesson-launchpad-drawer" id="launchpad-drawer-${lesson.id || 'current'}" style="${activeTabKey ? 'display: block;' : 'display: none;'}">
        ${hasDoNow
          ? `
          <div class="launchpad-panel ${activeTabKey === 'donow' ? 'active' : ''}" data-panel="donow" style="${activeTabKey === 'donow' ? 'display: block;' : 'display: none;'}">
            ${htmlDoNowInner}
          </div>
        `
          : ''
        }
        ${hasVocab
          ? `
          <div class="launchpad-panel ${activeTabKey === 'vocab' ? 'active' : ''}" data-panel="vocab" style="${activeTabKey === 'vocab' ? 'display: block;' : 'display: none;'}">
            ${upgradedVocabPanelHtml}
          </div>
        `
          : ''
        }
        ${hasVideo
          ? `
          <div class="launchpad-panel ${activeTabKey === 'video' ? 'active' : ''}" data-panel="video" style="${activeTabKey === 'video' ? 'display: block;' : 'display: none;'}">
            ${htmlVideo}
          </div>
        `
          : ''
        }
        ${hasInfographic
          ? `
          <div class="launchpad-panel ${activeTabKey === 'infographic' ? 'active' : ''}" data-panel="infographic" style="${activeTabKey === 'infographic' ? 'display: block;' : 'display: none;'}">
            ${htmlInfographicInner || renderLaunchpadInfographicPanelHTML(lesson, effectiveUnitId, lessonInfographics)}
          </div>
        `
          : ''
        }
      </div>
    </div>
  `;
}


export function renderLessonStickyBarAndHeroSection({
  lesson,
  activeUnit,
  unitId,
  isKs1,
  isKs2,
  isGCSE,
  exerciseBookOn,
  isUnitFrozen,
}) {
  let html = '';
  // Tabs container logic
  let heroImage = '';
  if (lesson.banner) {
    if (typeof lesson.banner === 'string') {
      heroImage = lesson.banner;
    } else if (typeof lesson.banner === 'object' && lesson.banner !== null) {
      heroImage = lesson.banner.image || lesson.banner.url || lesson.banner.src || '';
    }
  }
  if (!heroImage && lesson.banner_image) {
    heroImage =
      typeof lesson.banner_image === 'string'
        ? lesson.banner_image
        : lesson.banner_image.image || lesson.banner_image.url || '';
  }
  if (!heroImage && lesson.hero_image) {
    heroImage =
      typeof lesson.hero_image === 'string'
        ? lesson.hero_image
        : lesson.hero_image.image || lesson.hero_image.url || '';
  }
  if (!heroImage && lesson.cover_image) {
    heroImage =
      typeof lesson.cover_image === 'string'
        ? lesson.cover_image
        : lesson.cover_image.image ||
        (Array.isArray(lesson.cover_image) ? lesson.cover_image[0] : '');
  }
  if (!heroImage && lesson.card_image) {
    heroImage =
      typeof lesson.card_image === 'string'
        ? lesson.card_image
        : lesson.card_image.image || lesson.card_image.url || '';
  }

  const isTrip =
    (window.currentUnitData && window.currentUnitData.type === 'trip') ||
    (appStore.state.activeUnitData && appStore.state.activeUnitData.type === 'trip') ||
    window.currentUnitId === 'trip_ypres' ||
    appStore.state.selectedUnitId === 'trip_ypres' ||
    lesson.cwgc_data !== undefined ||
    lesson.id === 'day_0' ||
    (lesson.id && (lesson.id.startsWith('day_') || lesson.id.startsWith('hero_')));
  let lessonPrefix = 'Lesson';
  let ktMatch = lesson.title ? lesson.title.match(/^(?:KT|Key Topic)\s*([\d\.]+)/i) : null;

  if (!heroImage) {
    if (window.currentUnitId === 'cme_new' && ktMatch) {
      if (ktMatch[1].startsWith('1')) heroImage = '/assets/cme_new_kt1_cover.png';
      else if (ktMatch[1].startsWith('2')) heroImage = '/assets/cme_new_kt2_cover.png';
      else if (ktMatch[1].startsWith('3')) heroImage = '/assets/cme_new_kt3_cover.png';
    } else if (window.currentUnitId === 'crime_punishment' && ktMatch) {
      if (ktMatch[1].startsWith('1')) heroImage = '/units/ks2_crime_and_punishment/assets/banner_l2_winchester_anglo_saxon.jpg';
      else if (ktMatch[1].startsWith('2')) heroImage = '/units/ks2_crime_and_punishment/assets/banner_l4_tower_of_london_thames.jpg';
      else if (ktMatch[1].startsWith('3')) heroImage = '/images/crime_punishment/kt3_bow_street_public_office.jpg';
      else if (ktMatch[1].startsWith('4')) heroImage = '/units/ks2_crime_and_punishment/assets/fingerprint_whorl_forensic_card.jpg';
      else if (ktMatch[1].startsWith('5')) heroImage = '/images/crime_punishment/kt5_peabody_buildings_whitechapel.jpg';
    } else if (window.currentUnitId === 'edexcel_medicine' && ktMatch) {
      if (ktMatch[1].startsWith('1')) heroImage = '/images/banner_medicine_medieval.jpg';
      else if (ktMatch[1].startsWith('2')) heroImage = '/images/banner_medicine_renaissance.jpg';
      else if (ktMatch[1].startsWith('3')) heroImage = '/images/banner_medicine_18th_19th.jpg';
      else if (ktMatch[1].startsWith('4')) heroImage = '/images/banner_medicine_modern.jpg';
      else if (ktMatch[1].startsWith('5')) heroImage = '/images/banner_medicine_western_front.jpg';
    } else if (window.currentUnitId === 'usa' && ktMatch) {
      if (ktMatch[1].startsWith('1'))
        heroImage = '/units/usa/assets/sources/airborne-little-rock-patrol.jpg';
      else if (ktMatch[1].startsWith('2'))
        heroImage = '/images/usa/kt2/usa_1963_civil_rights_march_police_line_loc.jpg';
      else if (ktMatch[1].startsWith('3'))
        heroImage = '/units/usa/assets/sources/us-soldier-patrolling-swamp.jpg';
      else if (ktMatch[1].startsWith('4'))
        heroImage = '/units/usa/assets/sources/antiwar-pentagon-protest-1967.jpg';
    } else {
      heroImage = window.currentUnitData?.homepage_background || '';
    }
  }

  if (isTrip) {
    if (lesson.id === 'day_0') {
      lessonPrefix = 'Expedition Briefing';
    } else if (lesson.id && lesson.id.startsWith('day_')) {
      lessonPrefix = `Day ${lesson.id.split('_')[1]} · Field Guide`;
    } else if (lesson.id === 'hero_crummack') {
      lessonPrefix = 'Pupil Family Archive · Year 10 Family';
    } else if (lesson.id && lesson.id.startsWith('hero_lowry_')) {
      lessonPrefix = 'Home Front Memorial · Manor Way Grange';
    } else if (lesson.id && lesson.id.startsWith('hero_')) {
      lessonPrefix = 'Local Hero · Fallen of the Salient';
    }
  } else if (ktMatch) {
    lessonPrefix = `KT ${ktMatch[1]}`;
  } else if (lesson.id && lesson.id.startsWith('lesson_')) {
    const parts = lesson.id.split('_');
    const rawNum = parseInt(parts[1], 10);
    const lessonNum = isNaN(rawNum) || rawNum === 0 ? 1 : rawNum;
    if (parts.length > 2) {
      lessonPrefix = `Lesson ${lessonNum}.${parts.slice(2).join('.')}`;
    } else {
      lessonPrefix = `Lesson ${lessonNum}`;
    }
  }

  let headerEnquiry =
    lesson.enquiry || lesson.enquiry_question || lesson.enquiryQuestion || lesson.inquiry_question;
  let targetText = headerEnquiry || lesson.title || '';
  if (targetText && targetText.length > 90) {
    targetText = lesson.title || targetText;
  }
  // Sticky Header (Clean spatial curriculum anchor with streamlined Classroom Tools)
  const allUnitLessons =
    (appStore.state.activeUnitData && appStore.state.activeUnitData.lessons) ||
    (window.currentUnitData && window.currentUnitData.lessons) ||
    [];
  const currentIndex = allUnitLessons.findIndex(
    (l) => l.title === lesson.title || (lesson.id && l.id === lesson.id),
  );
  const activeLessonId = (lesson && lesson.id) || `lesson_${Math.max(0, currentIndex) + 1}`;
  if (typeof window !== 'undefined') {
    window.currentLessonId = activeLessonId;
  }
  // Guided Reading / Literary Companion is strictly a KS2–KS3 literacy feature (never shown on GCSE units)
  const activeGrList = Array.isArray(activeUnit?.guided_reading) ? activeUnit.guided_reading : [];
  const winGrList = Array.isArray(window.currentUnitData?.guided_reading) ? window.currentUnitData.guided_reading : [];
  const grEntry = isGCSE
    ? null
    : activeGrList.find((gr) => gr.lesson_index === currentIndex || (lesson && gr.lesson_id === lesson.id)) ||
      winGrList.find((gr) => gr.lesson_index === currentIndex || (lesson && gr.lesson_id === lesson.id));

  const isTeacherActive = isStaffModeActive();
  const isWbActive =
    typeof document !== 'undefined' && document.body.classList.contains('whiteboard-mode-active');
  const hasActiveTool = isTeacherActive || isWbActive;

  const hasLessonZero = allUnitLessons.length > 0 && (allUnitLessons[0].id === 'lesson_0' || (allUnitLessons[0].title && allUnitLessons[0].title.includes('KT 1.0')));
  const isLessonZero = hasLessonZero && (currentIndex === 0 || lesson.id === 'lesson_0' || (lesson.title && lesson.title.includes('KT 1.0')));
  const isGCSEUnit = isGCSE;
  let stickyCountLabel = '';
  if (allUnitLessons.length > 0) {
    if (isLessonZero) {
      stickyCountLabel = 'Introductory Context Lesson';
    } else if (hasLessonZero) {
      stickyCountLabel = isGCSEUnit
        ? `Lesson ${currentIndex} of ${allUnitLessons.length - 1}`
        : `Enquiry ${currentIndex} of ${allUnitLessons.length - 1}`;
    } else {
      stickyCountLabel = isGCSEUnit
        ? `Lesson ${currentIndex + 1} of ${allUnitLessons.length}`
        : `Enquiry ${currentIndex + 1} of ${allUnitLessons.length}`;
    }
  } else {
    stickyCountLabel = lesson.title || '';
  }

  let stickyAnchorText = '';
  if (isTrip) {
    stickyAnchorText = `${lessonPrefix}: ${lesson.title.split('(')[0].trim()}`;
  } else if (isGCSEUnit && ktMatch) {
    if (isLessonZero) {
      stickyAnchorText = `<span class="sticky-lesson-prefix" style="color: #1e3a8a; font-weight: 800; font-family: 'Inter', sans-serif; font-size: 0.95rem; text-transform: uppercase; letter-spacing: 0.5px;">${lessonPrefix}</span> <span style="color: #94a3b8; margin: 0 4px;">&bull;</span> <span class="sticky-lesson-enquiry-count" style="color: #475569; font-weight: 600; font-family: 'Inter', sans-serif; font-size: 0.92rem;">Introductory Context Lesson</span>`;
    } else {
      const lessonNum = hasLessonZero ? currentIndex : currentIndex + 1;
      const totalCount = hasLessonZero ? allUnitLessons.length - 1 : allUnitLessons.length;
      stickyAnchorText = `<span class="sticky-lesson-prefix" style="color: #1e3a8a; font-weight: 800; font-family: 'Inter', sans-serif; font-size: 0.95rem; text-transform: uppercase; letter-spacing: 0.5px;">${lessonPrefix}</span> <span style="color: #94a3b8; margin: 0 4px;">&bull;</span> <span class="sticky-lesson-enquiry-count" style="color: #475569; font-weight: 600; font-family: 'Inter', sans-serif; font-size: 0.92rem;">Lesson ${lessonNum} of ${totalCount}</span>`;
    }
  } else {
    stickyAnchorText = `<span class="sticky-lesson-enquiry-count" style="color: #1e3a8a; font-weight: 800; font-family: 'Inter', sans-serif; font-size: 0.95rem; text-transform: uppercase; letter-spacing: 0.5px;">${stickyCountLabel}</span>`;
  }

  let isFullWidth = false;
  if (typeof document !== 'undefined' && document.body) {
    try {
      if (sessionStorage.getItem('hh_lesson_full_width') === 'true') {
        document.body.classList.add('lesson-full-width');
      }
    } catch (e) { }
    isFullWidth = document.body.classList.contains('lesson-full-width');
  }

  const topWbAnchor = getWorkbookTaskAnchor(unitId, lesson, currentIndex);
  const sliceInfo = resolveLessonPdfSliceInfo(unitId, lesson, currentIndex);
  const safeLessonIdJs = String(lesson.id || `lesson_${currentIndex + 1}`).replace(/'/g, "\\'");
  const staffNow = isStaffModeActive();
  const calmActive =
    typeof document !== 'undefined' &&
    document.body?.classList?.contains('hh-calm-reading-mode');

  const contextualLabBtnHtml = '';

  const ks1CarpetBtnHtml =
    isKs1 && !isTrip && Array.isArray(lesson.ks1_pack?.carpet_slides) && lesson.ks1_pack.carpet_slides.length > 0
      ? `<button type="button" class="hh-bar-btn no-print" onclick="window.openKs1CarpetPresenter && window.openKs1CarpetPresenter('${unitId}', ${currentIndex})" style="background:#c2410c;color:#ffffff;border:none;border-radius:10px;min-height:44px;padding:0 14px;font-family:'Lexend',sans-serif;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:7px;" title="Launch fullscreen Interactive Whiteboard Carpet Story Mode"><i class="fa-solid fa-chalkboard"></i> <span>Carpet Story Mode</span></button>`
      : '';
  const ks2CalmBtnHtml =
    (isKs2 || isKs1) && !isTrip
      ? `${ks1CarpetBtnHtml}<button type="button" class="hh-bar-btn hh-bar-btn-calm no-print${calmActive ? ' is-active' : ''}" onclick="const on = document.body.classList.toggle('hh-calm-reading-mode'); document.querySelectorAll('.hh-bar-btn-calm, .launchpad-calm-btn').forEach((b) => { b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });" aria-pressed="${calmActive ? 'true' : 'false'}" title="Calm Read: hide inline name chips and dotted underlines for distraction-free reading"><i class="fa-solid fa-feather-pointed"></i> <span class="hh-bar-lbl-desktop">${isKs1 ? 'Soft Page' : 'Calm Read'}</span><span class="hh-bar-lbl-mobile">Calm</span></button>`
      : '';

  const resolvedHeroImage = getAssetUrl(heroImage);
  const cleanLessonHeading = (lesson.title || '')
    .replace(/^(?:Enquiry|Lesson)\s*\d+:\s*/i, '')
    .trim();
  const iconicVisuals = getIconicLessonVisuals(unitId, lesson);
  const lessonMasterpieces = getMasterpiecesForLesson(unitId, lesson.id);
  const formatTourDurationShort = (tour) => {
    const secs = Number(tour && tour.durationSec);
    if (!Number.isFinite(secs) || secs <= 0) return '';
    const total = Math.round(secs);
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  let hasPupilStudyTools = false;
  const resourcesMenuHtml = isTrip
    ? `<div id="hh-lesson-resources-popover" popover="auto" class="header-native-popover hh-lesson-menu-popover no-print">
        <div class="hh-menu-group-label">Share</div>
        <button type="button" class="hh-menu-item" onclick="window.shareHubLesson && window.shareHubLesson(this, '${unitId}', ${currentIndex})">
          <i class="fa-solid fa-link" style="color: #475569;"></i> <span>Copy Lesson Link</span>
        </button>
      </div>`
    : (() => {
        const allowFullPdfs = canAccessUnitPdfs(unitId);
        const printItems = [];
        const deskRes = renderClassroomDeskResourcesMenuItemsHTML({
          unitId,
          lesson,
          currentIndex,
          isKs2,
          isTrip,
        });
        if (deskRes.items.length) {
          printItems.push(...deskRes.items);
        }
        if (!isKs2 && sliceInfo && !deskRes.hasLessonWorkbookPdf) {
          const pgCount = sliceInfo.pageCount || topWbAnchor?.lessonPageCount || 2;
          printItems.push(
            `<button type="button" class="hh-menu-item btn-lesson-workbook-pdf" onclick="window.openSlicedLessonPdf && window.openSlicedLessonPdf('${unitId}', '${safeLessonIdJs}', ${currentIndex}, this)" title="Download printable ${pgCount}-page Lesson Worksheet (${sliceInfo.spread}) — auto-stamped with your School Name"><i class="fa-solid fa-file-pdf" style="color: #dc2626;"></i> <span>Lesson PDF (${pgCount}p)</span></button>`,
          );
        }
        if (isKs1 && allowFullPdfs) {
          const ks1Wb = activeUnit?.workbooks || {};
          const ks1Links = [
            [ks1Wb.carpet_slides_pdf, 'fa-chalkboard', '#c2410c', 'Carpet Slides (Offline PDF)'],
            [ks1Wb.carpet_slides_pptx, 'fa-file-powerpoint', '#ea580c', 'Carpet Slides (Editable .pptx)'],
            [ks1Wb.table_cards_pdf, 'fa-scissors', '#0f766e', 'Laminated Table Cards'],
            [ks1Wb.floorbook_topic_pack_pdf, 'fa-note-sticky', '#2563eb', 'Floorbook & Topic-Book Pack'],
            [ks1Wb.ko_working_wall_pdf, 'fa-thumbtack', '#7c3aed', 'Knowledge Organiser & Wall'],
            [ks1Wb.teacher_quick_card_pdf, 'fa-chalkboard-user', '#be185d', 'Teacher Quick-Card (2p)'],
            [ks1Wb.storybook_pdf, 'fa-book-open', '#92400e', 'Class Storybook (16p)'],
          ];
          ks1Links.forEach(([href, icon, colour, label]) => {
            if (href) {
              printItems.push(
                `<a href="${href}" target="_blank" rel="noopener" class="hh-menu-item"><i class="fa-solid ${icon}" style="color: ${colour};"></i> <span>${label}</span></a>`,
              );
            }
          });
        }
        if (isKs2) {
          printItems.push(
            `<button type="button" class="hh-menu-item btn-ks2-worksheet-launcher" onclick="window.openKs2WorksheetModal && window.openKs2WorksheetModal('${lesson.id}', ${currentIndex}, '${unitId}')" title="${allowFullPdfs ? 'Open Lesson Worksheet &amp; Full Illustrated Workbook (PDF &amp; Print)' : 'Open Printable Lesson Worksheet (PDF &amp; Print)'}"><i class="fa-solid fa-file-lines" style="color: #2563eb;"></i> <span>${allowFullPdfs ? 'Worksheet &amp; Workbook' : 'Lesson Worksheet (PDF)'}</span></button>`,
          );
          const unitCatalogEntry = getUnitCatalogEntrySync(unitId);
          const sowHref = unitCatalogEntry?.schemeOfWork?.pdfUrl
            ? resolvePdfUrl(unitCatalogEntry.schemeOfWork.pdfUrl)
            : unitCatalogEntry?.schemeOfWork?.htmlUrl;
          if (sowHref) {
            printItems.push(
              `<a href="${sowHref}" target="_blank" rel="noopener" class="hh-menu-item hh-hide-mobile-pupil hh-teacher-only-item" title="Open Walk-In Teacher Guide &amp; Scheme of Work (PDF)"><i class="fa-solid fa-table-list" style="color: #0369a1;"></i> <span>Teacher Guide &amp; SOW</span></a>`,
            );
          }
        }

        const studyItems = [];
        if (!isTrip && !isKs1 && unitId) {
          studyItems.push(
            `<button type="button" class="hh-menu-item" onclick="window._tmmFocusLessonIdx = ${currentIndex}; if(typeof window.saveUnitReturnOrigin === 'function') window.saveUnitReturnOrigin(); if(typeof window.switchView === 'function') window.switchView('mindmap', '${unitId}');" title="Open interactive Mind Map focused on this lesson"><i class="fa-solid fa-diagram-project" style="color: #d97706;"></i> <span>Mind Map</span></button>`,
          );
          studyItems.push(
            `<button type="button" class="hh-menu-item" onclick="window._ultFocusLessonIdx = ${currentIndex}; if(typeof window.saveUnitReturnOrigin === 'function') window.saveUnitReturnOrigin(); if(typeof window.switchView === 'function') window.switchView('timeline', '${unitId}');" title="Open interactive Living Timeline at this lesson"><i class="fa-solid fa-clock-rotate-left" style="color: #059669;"></i> <span>Timeline</span></button>`,
          );
        }
        if (grEntry) {
          studyItems.push(
            `<button type="button" class="hh-menu-item btn-guided-reading-launcher" onclick="if(window.saveUnitReturnOrigin){window.saveUnitReturnOrigin();} if(window.switchView){ window.switchView('reading', '${unitId}', false, { rawLesson: '${grEntry.lesson_key || grEntry.lesson_id || (currentIndex + 1)}', lessonIndex: ${currentIndex} }); } else { window.location.href = '/?view=reading&unit=${unitId}&lesson=${grEntry.lesson_key || grEntry.lesson_id || (currentIndex + 1)}'; }" title="Open Literary Companion &amp; Audio Read-Aloud"><i class="fa-solid fa-book-open-reader" style="color: #be185d;"></i> <span>Literary Companion</span></button>`,
          );
        }
        if (unitId === 'first_british_empire' || (typeof window !== 'undefined' && window.currentUnitId === 'first_british_empire')) {
          studyItems.push(
            `<button type="button" class="hh-menu-item btn-empire-atlas-launcher" onclick="window.openFbeEmpireAtlasModal && window.openFbeEmpireAtlasModal({ lessonIndex: ${currentIndex} })"><i class="fa-solid fa-earth-americas" style="color: #0284c7;"></i> <span>Empire Atlas</span></button>`,
          );
        } else if (unitId === 'american_west' || (typeof window !== 'undefined' && window.currentUnitId === 'american_west')) {
          studyItems.push(
            `<button type="button" class="hh-menu-item btn-frontier-atlas-launcher" onclick="window.openAwFrontierAtlasModal && window.openAwFrontierAtlasModal({ lessonIndex: ${currentIndex} })"><i class="fa-solid fa-compass" style="color: #b45309;"></i> <span>Frontier Era Atlas</span></button>`,
          );
        } else if (
          (unitId === 'crime_punishment' || (typeof window !== 'undefined' && window.currentUnitId === 'crime_punishment')) &&
          (currentIndex >= 16 || /KT\s*5/i.test(lesson.title || ''))
        ) {
          studyItems.push(
            `<button type="button" class="hh-menu-item btn-cp-atlas-launcher" onclick="window.openCpBritainAtlasModal && window.openCpBritainAtlasModal({ lessonIndex: ${currentIndex} })"><i class="fa-solid fa-map-location-dot" style="color: #4338ca;"></i> <span>Whitechapel Street Map</span></button>`,
          );
        }
        if (lesson.note_scaffold) {
          studyItems.push(
            `<button type="button" class="hh-menu-item btn-note-scaffold-jump" onclick="const sc = document.getElementById('lesson-note-scaffold'); if(sc) { sc.open = true; sc.scrollIntoView({ behavior: 'smooth' }); }"><i class="fa-solid fa-pen-to-square" style="color: #16a34a;"></i> <span>Core Lesson Task</span></button>`,
          );
        }
        if (isKs1) {
          studyItems.push(
            `<button type="button" class="hh-menu-item btn-ks1-quiz-jump" onclick="if(window.consolidateStations && window.consolidateStations['${lesson.id}'] && !window.consolidateStations['${lesson.id}'].isOpen){ window.switchConsolidateTab('${lesson.id}', 'quiz'); } else if(window.consolidateStations && window.consolidateStations['${lesson.id}'] && window.consolidateStations['${lesson.id}'].mode !== 'quiz'){ window.switchConsolidateTab('${lesson.id}', 'quiz'); } const qb = document.getElementById('tab-btn-quiz-${lesson.id}'); if(qb) qb.scrollIntoView({ behavior: 'smooth', block: 'start' });"><i class="fa-solid fa-circle-question" style="color: #d97706;"></i> <span>Quick Picture Check</span></button>`,
          );
        }
        if (isKs2) {
          studyItems.push(
            `<button type="button" class="hh-menu-item btn-ks2-quiz-jump" onclick="if(window.consolidateStations && window.consolidateStations['${lesson.id}'] && !window.consolidateStations['${lesson.id}'].isOpen){ window.switchConsolidateTab('${lesson.id}', 'quiz'); } else if(window.consolidateStations && window.consolidateStations['${lesson.id}'] && window.consolidateStations['${lesson.id}'].mode !== 'quiz'){ window.switchConsolidateTab('${lesson.id}', 'quiz'); } const qb = document.getElementById('tab-btn-quiz-${lesson.id}'); if(qb) qb.scrollIntoView({ behavior: 'smooth', block: 'start' });"><i class="fa-solid fa-circle-question" style="color: #d97706;"></i> <span>Lesson Quiz</span></button>`,
          );
          studyItems.push(
            `<button type="button" class="hh-menu-item btn-teacher-guidance-launcher hh-hide-mobile-pupil hh-teacher-only-item" onclick="window.openUnifiedTeacherGuidance && window.openUnifiedTeacherGuidance('${lesson.id}', ${currentIndex}, '${unitId}')" title="Open Teacher Guidance, Subject Knowledge &amp; Answer Keys"><i class="fa-solid fa-chalkboard-user" style="color: #be185d;"></i> <span>Teacher Guidance</span></button>`,
          );
        }

        hasPupilStudyTools = studyItems.some((html) => !html.includes('hh-hide-mobile-pupil'));
        return `<div id="hh-lesson-resources-popover" popover="auto" class="header-native-popover hh-lesson-menu-popover no-print">
          ${printItems.length ? `<div class="hh-menu-print-group"><div class="hh-menu-group-label">Print &amp; PDFs</div>${printItems.join('')}<div class="hh-menu-group-divider"></div></div>` : ''}
          ${studyItems.length ? `<div class="hh-menu-group-label">Study Tools</div>${studyItems.join('')}<div class="hh-menu-group-divider"></div>` : ''}
          <div class="hh-menu-group-label">Share</div>
          <button type="button" class="hh-menu-item" onclick="window.shareHubLesson && window.shareHubLesson(this, '${unitId}', ${currentIndex})">
            <i class="fa-solid fa-link" style="color: #475569;"></i> <span>Copy Lesson Link</span>
          </button>
        </div>`;
      })();

  const staffMenuHtml = isTrip
    ? ''
    : `<button type="button" class="hh-bar-btn hh-bar-btn-staff hh-staff-only-sticky-btn no-print" popovertarget="hh-lesson-staff-popover" style="display: ${staffNow ? 'inline-flex' : 'none'};" title="Teacher Guidance &amp; Plenary Projector">
        <i class="fa-solid fa-chalkboard-user" style="color: #be185d;"></i> <span class="hh-bar-lbl-desktop">Staff</span> <i class="fa-solid fa-chevron-down" style="font-size: 0.65rem;"></i>
      </button>
      <div id="hh-lesson-staff-popover" popover="auto" class="header-native-popover hh-lesson-menu-popover no-print">
        <div class="hh-menu-group-label">Classroom Teaching</div>
        ${
          !isKs2 && Array.isArray(lesson.narrative_blocks) && lesson.narrative_blocks.length > 0
            ? `<button type="button" class="hh-menu-item hh-staff-teach-flow-btn" onclick="const pop=document.getElementById('hh-lesson-staff-popover'); if(pop&&pop.hidePopover) try{pop.hidePopover();}catch{}; window.startTeachLessonFlow && window.startTeachLessonFlow();" title="Run Do Now, Key Words, Stage Questions, Main Activity &amp; Plenary in one seamless board flow">
                 <i class="fa-solid fa-chalkboard" style="color: #059669;"></i> <span><strong>Teach Lesson</strong> (Board Flow)</span>
               </button>`
            : ''
        }
        <button type="button" class="hh-menu-item hh-staff-pin-class-btn" onclick="const pop=document.getElementById('hh-lesson-staff-popover'); if(pop&&pop.hidePopover) try{pop.hidePopover();}catch{}; window.openPinCurrentLessonToClassDialog && window.openPinCurrentLessonToClassDialog();" title="Pin this lesson to a class code on your Home Dashboard for 1-click period changeovers">
          <i class="fa-solid fa-thumbtack" style="color: #1d4ed8;"></i> <span>Pin to My Classes</span>
        </button>
        <button type="button" class="hh-menu-item btn-teacher-guidance-launcher" style="display: ${staffNow ? 'inline-flex' : 'none'};" onclick="window.openUnifiedTeacherGuidance && window.openUnifiedTeacherGuidance('${lesson.id}', ${currentIndex}, '${unitId}')">
          <i class="fa-solid fa-chalkboard-user" style="color: #be185d;"></i> <span>Teacher Guidance</span>
        </button>
        ${(() => {
          const pc = resolvePostcardsForUnit(unitId);
          return `<a href="${pc.studioUrl}" target="_blank" rel="noopener" class="hh-menu-item" title="${pc.label}">
            <i class="fa-solid fa-award" style="color: #d97706;"></i> <span>${pc.isDirectUnitPack || pc.isSisterMatch ? 'Unit Praise Postcards (8)' : 'Praise Postcards (Series I)'}</span>
          </a>`;
        })()}
        <button type="button" class="hh-menu-item teacher-only-plenary-btn" style="display: ${staffNow ? 'inline-flex' : 'none'};" onclick="window.openTeacherPlenaryProjector && window.openTeacherPlenaryProjector('${lesson.id}')">
          <i class="fa-solid fa-tv" style="color: #ea580c;"></i> <span>Plenary Projector</span>
        </button>
        ${
          !isKs2 && Array.isArray(lesson.narrative_blocks) && lesson.narrative_blocks.length > 0
            ? `<button type="button" class="hh-menu-item" onclick="const pop=document.getElementById('hh-lesson-staff-popover'); if(pop&&pop.hidePopover) try{pop.hidePopover();}catch{}; window.openStageQuestionsBoard && window.openStageQuestionsBoard();">
                 <i class="fa-solid fa-list-ol" style="color: #2563eb;"></i> <span>Project Stage Questions</span>
               </button>`
            : ''
        }
        <div class="hh-menu-group-divider"></div>
        ${
          isUnitFrozen
            ? `<button type="button" class="hh-menu-item" disabled title="This unit is currently classroom-frozen for printed desk copies" style="opacity:0.65;cursor:not-allowed;">
                 <i class="fa-solid fa-lock" style="color: #94a3b8;"></i> <span>Exercise Book Mode (Frozen)</span>
               </button>`
            : `<button type="button" class="hh-menu-item hh-staff-exbook-toggle" onclick="window.toggleStaffExerciseBookMode && window.toggleStaffExerciseBookMode()" title="Switch between Printed Workbooks and Exercise Books + Paper Textbooks">
                 <i class="fa-solid ${exerciseBookOn ? 'fa-toggle-on' : 'fa-toggle-off'}" style="color: ${exerciseBookOn ? '#059669' : '#64748b'};"></i> <span>Exercise Book Mode: <strong>${exerciseBookOn ? 'ON' : 'OFF'}</strong></span>
               </button>`
        }
      </div>`;

  html += `
      <div class="sticky-lesson-header hh-lesson-bar-v2">
        <div class="hh-bar-left">
          <button type="button" class="btn-fullwidth-unit-back no-print" onclick="window.exitFullWidthToUnit()" title="Return to Unit Overview">
            <i class="fa-solid fa-arrow-left" style="font-size: 0.74rem; color: #2563eb;"></i>
            <span>Unit</span>
          </button>
          <h4 class="sticky-lesson-title" title="${(lesson.title || '').replace(/"/g, '&quot;')}">
            ${stickyAnchorText}
          </h4>
        </div>
        <nav class="hh-stage-rail no-print" aria-label="Lesson sections" data-wb-label="${topWbAnchor?.taskSpread || ''}"></nav>
        <div class="sticky-lesson-actions hh-bar-utils no-print">
          ${contextualLabBtnHtml}
          ${ks2CalmBtnHtml}
          <button type="button" class="hh-bar-btn hh-bar-da-btn" popovertarget="display-access-popover" title="Display, Font &amp; Typing Mode" aria-label="Display and Access">
            <span style="font-weight: 900; letter-spacing: -0.02em;">Aa</span>
          </button>
          <button type="button" class="hh-bar-btn hh-bar-share-btn" data-icon-only="1" onclick="window.shareHubLesson && window.shareHubLesson(this, '${unitId}', ${currentIndex})" title="Share or copy direct link to this lesson" aria-label="Share direct link to this lesson">
            <i class="fa-solid fa-share-nodes" style="color: #059669;"></i>
          </button>
          <button type="button" class="hh-bar-btn${hasPupilStudyTools ? '' : ' hh-bar-files-print-only'}" popovertarget="hh-lesson-resources-popover" title="PDFs, Companions &amp; Share">
            <i class="fa-solid fa-folder-open" style="color: #0284c7;"></i> <span class="hh-bar-lbl-desktop">Resources</span><span class="hh-bar-lbl-mobile">Tools</span> <i class="fa-solid fa-chevron-down" style="font-size: 0.65rem;"></i>
          </button>
          ${resourcesMenuHtml}
          ${staffMenuHtml}
          <button type="button" class="hh-bar-btn btn-fullwidth-toggle no-print ${isFullWidth ? 'active' : ''}" onclick="window.toggleLessonFullWidth()" title="${isFullWidth ? 'Restore outer sidebar and top bar' : 'Hide outer sidebar and top bar for full-width classroom view'}">
            <i class="fa-solid ${isFullWidth ? 'fa-compress' : 'fa-expand'}"></i>
            <span class="fw-btn-label hh-bar-lbl-desktop">${isFullWidth ? 'Exit Focus' : staffNow ? 'Present' : 'Focus'}</span>
          </button>
        </div>
        <div id="progress-container"><div id="progress-bar"></div></div>
      </div>
      <nav class="hh-mobile-stage-strip no-print" aria-label="Jump to lesson section"></nav>
      <div id="lesson-top-anchor" tabindex="-1" style="height: 0; overflow: hidden;"></div>
    `;
  let bannerPosition =
    lesson.banner_position ||
    (typeof lesson.banner === 'object' && lesson.banner ? lesson.banner.position : null);

  if (!bannerPosition) bannerPosition = isKs2 ? 'center 25%' : 'center 38%';
  bannerPosition = String(bannerPosition).replace(/\bcentre\b/gi, 'center');
  const isFamilyHero =
    lesson.id &&
    (lesson.id.startsWith('hero_') ||
      lesson.title?.includes('Pupil Family Hero') ||
      lesson.title?.includes('Local Hero'));
  const heroExtraClass = isFamilyHero ? ' family-archive-hero' : '';

  const existingFloatingBtn = document.getElementById('floating-stop-navigator-btn');
  if (existingFloatingBtn) existingFloatingBtn.remove();

  // Contextual Gallery Launcher Button on Hero Banner (Only shown for authentic historical paintings / artworks)
  let bannerGalleryBtn = '';
  if (resolvedHeroImage) {
    const bannerCaption =
      typeof lesson.banner === 'object' && lesson.banner ? lesson.banner.caption || '' : '';
    const isBannerArtwork = isPaintingSource(
      typeof lesson.banner === 'object' && lesson.banner
        ? lesson.banner
        : { title: lesson.title, caption: bannerCaption, image: resolvedHeroImage },
      lesson.title,
    );

    if (isBannerArtwork) {
      bannerGalleryBtn = `
        <button type="button" class="btn-banner-gallery" data-action="open-masterpiece" data-banner-lesson="${lesson.id}" style="position: relative; z-index: 10;" title="Launch Art Spotlight">
          <i class="fa-solid fa-palette" style="color: #fbbf24; font-size: 0.85rem;"></i>
          <span>Art Spotlight</span>
        </button>
      `;
    }
  }

  // Full-Bleed Hero Image (Calibrated Height: 210px for KS2, 192px for Secondary/GCSE panoramic + Split-Hero banners)
  const heroBannerHeight = isKs2 ? '184px' : '174px';

  const rawBannerCaption =
    (typeof lesson.banner === 'object' && lesson.banner ? lesson.banner.caption : '') ||
    lesson.banner_caption ||
    lesson.hero_caption ||
    activeUnit?.cover_caption ||
    cleanLessonHeading ||
    '';
  const safeBannerCap = String(rawBannerCaption)
    .replace(/<[^>]+>/g, ' ')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/"/g, '&quot;');

  const isHeadingAQuestion =
    /\?\s*$/.test(cleanLessonHeading) ||
    /^(?:How|Why|Who|What|Where|When|Was|Were|To what extent)\b/i.test(cleanLessonHeading);

  const enquiryText =
    lesson.enquiry || lesson.enquiry_question || lesson.enquiryQuestion || lesson.inquiry_question || '';

  let enquirySubtitle = '';
  if (isKs2 && enquiryText) {
    enquirySubtitle = `<p class="lesson-hero-enquiry-sub" style="font-family: var(--font-body, 'Inter', system-ui, sans-serif); font-style: normal; font-weight: 500; color: #fef08a; font-size: 0.96rem; margin: 0.4rem 0 0 0; line-height: 1.4; text-shadow: 0 1px 4px rgba(0,0,0,0.75);">&ldquo;${enquiryText}&rdquo;</p>`;
  } else if (isHeadingAQuestion && lesson.subtitle) {
    enquirySubtitle = `<p class="lesson-hero-subtitle" style="font-family: var(--font-body, 'Inter', system-ui, sans-serif); color: #e2e8f0; font-size: 0.9rem; font-weight: 500; margin: 0.4rem 0 0 0; line-height: 1.35; text-shadow: 0 1px 4px rgba(0,0,0,0.7);">${lesson.subtitle}</p>`;
  } else if (enquiryText && enquiryText !== cleanLessonHeading && !isHeadingAQuestion) {
    enquirySubtitle = `<p class="lesson-hero-enquiry-sub" style="font-family: var(--font-body, 'Inter', system-ui, sans-serif); font-style: normal; font-weight: 500; color: #fef08a; font-size: 0.96rem; margin: 0.4rem 0 0 0; line-height: 1.4; text-shadow: 0 1px 3px rgba(0,0,0,0.7);">&ldquo;${enquiryText}&rdquo;</p>`;
  } else if (lesson.subtitle) {
    enquirySubtitle = `<p class="lesson-hero-subtitle" style="font-family: var(--font-body, 'Inter', system-ui, sans-serif); color: #e2e8f0; font-size: 0.88rem; margin: 0.35rem 0 0 0; line-height: 1.35; text-shadow: 0 1px 3px rgba(0,0,0,0.7);">${lesson.subtitle}</p>`;
  }

  const rawUnitBadgeTitle = isKs2
    ? activeUnit?.shortTitle ||
      (activeUnit?.title
        ? activeUnit.title
            .replace(/^KS2:\s*/i, '')
            .replace(/\s*[—–-]\s*.*$/, '')
            .replace(/\s*\([^)]*\)\s*$/, '')
            .trim()
        : 'Key Stage 2 History')
    : activeUnit?.title
      ? activeUnit.title.replace(/\s*\([\d–\-]+\)/, '').trim()
      : 'Curriculum Unit';
  const unitBadgeTitle = rawUnitBadgeTitle || 'Curriculum Unit';
  const heroLessonLabel = isLessonZero
    ? 'Introductory Context Lesson'
    : hasLessonZero
      ? isGCSE
        ? 'Lesson ' + currentIndex
        : 'Enquiry ' + currentIndex
      : isGCSE
        ? 'Lesson ' + (currentIndex + 1)
        : 'Enquiry ' + (currentIndex + 1);
  const heroEyebrow = isTrip
    ? lessonPrefix
    : `${unitBadgeTitle} &bull; ${heroLessonLabel}`;

  const bannerTour = getSourceTourForAsset(resolvedHeroImage, `${unitId}_${lesson.id}_banner`);

  const heroZoomAttrs = bannerTour
    ? ` data-action="open-source-tour" data-tour-id="${bannerTour.id}" data-src="${resolvedHeroImage}" data-caption="${safeBannerCap}" data-banner-clue="${safeBannerCap}"`
    : resolvedHeroImage
      ? ` data-action="open-modal" data-src="${resolvedHeroImage}" data-caption="${safeBannerCap}" data-banner-clue="${safeBannerCap}"`
      : '';
  const heroCursorRule = bannerTour ? ' cursor: pointer;' : resolvedHeroImage ? ' cursor: zoom-in;' : '';

  const useSplitHero = Boolean(resolvedHeroImage && !isFamilyHero);

  const heroContainerStyle = useSplitHero
    ? `position: relative; width: 100%; margin-left: 0; margin-right: 0; margin-top: 0.15rem; min-height: ${isKs2 ? '176px' : '170px'}; background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); margin-bottom: ${isKs2 ? '0.45rem' : '0.4rem'}; border-radius: ${isKs2 ? '12px' : '10px'}; overflow: hidden; border: 1px solid rgba(15,23,42,0.14); box-shadow: 0 4px 16px rgba(0,0,0,0.09);${heroCursorRule}`
    : isKs2
      ? `position: relative; width: 100%; margin-left: 0; margin-top: 0.15rem; min-height: ${heroBannerHeight}; background: #0f172a; margin-bottom: 0.45rem; border-radius: 12px; overflow: hidden; border: 1px solid rgba(15,23,42,0.12); box-shadow: 0 6px 18px rgba(15,23,42,0.12);${heroCursorRule}`
      : `position: relative; width: 100%; margin-left: 0; margin-right: 0; margin-top: 0.15rem; min-height: ${heroBannerHeight}; background: #0f172a; margin-bottom: 0.4rem; border-radius: 10px; overflow: hidden; border: 1px solid rgba(15,23,42,0.14); box-shadow: 0 4px 16px rgba(0,0,0,0.08);${heroCursorRule}`;
  const heroBgImgHtml = resolvedHeroImage
    ? `<img class="lesson-hero-bg-img" src="${resolvedHeroImage}" alt="" aria-hidden="true" fetchpriority="high" decoding="async" style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: ${bannerPosition}; pointer-events: none; z-index: 0;" />`
    : '';
  const heroOverlayStyle = isKs2
    ? `position: absolute; inset: 0; z-index: 1; background: linear-gradient(90deg, rgba(15,23,42,0.86) 0%, rgba(15,23,42,0.46) 54%, rgba(15,23,42,0.08) 100%), linear-gradient(to top, rgba(15,23,42,0.78) 0%, rgba(15,23,42,0.18) 55%, rgba(15,23,42,0.04) 100%);`
    : `position: absolute; inset: 0; z-index: 1; background: linear-gradient(90deg, rgba(15,23,42,0.88) 0%, rgba(15,23,42,0.48) 54%, rgba(15,23,42,0.08) 100%), linear-gradient(to top, rgba(15,23,42,0.80) 0%, rgba(15,23,42,0.20) 55%, rgba(15,23,42,0.04) 100%);`;
  const heroContentPadding = isKs2
    ? '0.75rem 1.75rem 1.6rem 1.75rem'
    : '0.65rem 1.5rem 1.55rem 1.5rem';

  const bannerTourSolemn = bannerTour ? isSolemnTour(bannerTour, unitId) : false;

  const bannerMatchedMp = bannerTour
    ? findMasterpieceByExactImagePath(bannerTour.image) || findMasterpieceByExactImagePath(resolvedHeroImage)
    : null;
  const bannerHasOverlap = Boolean(
    bannerMatchedMp && lessonMasterpieces.some((mp) => mp.id === bannerMatchedMp.id),
  );
  const bannerDurLabel = formatTourDurationShort(bannerTour);
  const bannerListenLabel = bannerTourSolemn
    ? `Archival Context${bannerDurLabel ? ` (${bannerDurLabel})` : ''}`
    : `Enter the Scene${bannerDurLabel ? ` (${bannerDurLabel})` : ''}`;
  const bannerListenTitle = bannerHasOverlap
    ? `Quick scene-setter${bannerDurLabel ? ` (${bannerDurLabel})` : ''} — or choose Go Deeper for the full Two-Voice Story`
    : bannerTourSolemn
      ? `Quick archival context for this photograph${bannerDurLabel ? ` (${bannerDurLabel})` : ''}`
      : `Enter the Scene — quick audio opener for this image${bannerDurLabel ? ` (${bannerDurLabel})` : ''}`;

  const bannerListenBtnHtml = bannerTour
    ? `<button type="button" class="btn-banner-listen" data-action="open-source-tour" data-tour-id="${bannerTour.id}" title="${bannerListenTitle}">
        <i class="fas fa-headphones" aria-hidden="true"></i>
        <span>${bannerListenLabel}</span>
      </button>`
    : '';

  const bannerInspectHtml = resolvedHeroImage
    ? `
      <div class="lesson-hero-bottom-tools no-print">
        ${bannerListenBtnHtml}
        ${bannerGalleryBtn}
        ${safeBannerCap ? `<div class="lesson-banner-tooltip" role="tooltip">${safeBannerCap}</div>` : ''}
      </div>
    `
    : '';

  const isNarrativeAudioPending = Boolean(lesson.narrative_audio_pending);
  const heroListenLessonPillHtml = !isTrip
    ? `<button type="button" class="lesson-hero-inline-pill hh-hero-listen-pill no-print" onclick="event.stopPropagation(); window.hhPlayFullLessonPodcast && window.hhPlayFullLessonPodcast(this);" title="Listen to the full lesson read aloud hands-free">
        <i class="fa-solid fa-headphones" aria-hidden="true"></i>
        <span>Listen to Lesson</span>
      </button>`
    : '';
  const rawStepIntoLink = !isTrip ? getStepIntoForLesson(window.currentUnitId || unitId, lesson?.id) : null;
  const stepIntoLink = rawStepIntoLink && (!isKs2 || rawStepIntoLink.place?.ks2Safe === true) ? rawStepIntoLink : null;
  const heroStepIntoPillHtml = stepIntoLink
    ? `<button type="button" class="lesson-hero-inline-pill hh-hero-stepinto-pill no-print" onclick="event.stopPropagation(); window.hhOpenStepInto && window.hhOpenStepInto('${stepIntoLink.place.id}', { standIdx: ${stepIntoLink.standIdx}, beatIdx: ${stepIntoLink.beatIdx || 0}, backLabel: 'Back to Lesson' });" title="Launch interactive spatial location tour for this enquiry" style="border-color: rgba(245, 158, 11, 0.55); background: rgba(15, 23, 42, 0.88); color: #fef3c7;">
        <i class="fa-solid fa-location-dot" aria-hidden="true" style="color: #f59e0b;"></i>
        <span>${stepIntoLink.label}</span>
      </button>`
    : '';

  const formatMasterpiecePillMeta = (mp) => {
    const isParallel = mp.kind === 'parallel_witness';
    const isCartoon = mp.kind === 'cartoon';
    const isArtefact = mp.kind === 'artefact';
    const isBannerOverlap = Boolean(bannerMatchedMp && bannerMatchedMp.id === mp.id);
    const isHeroOverlap = isBannerOverlap;
    const prefix = isParallel
      ? 'Parallel Witness'
      : isCartoon
        ? 'Cartoon Story'
        : isArtefact
          ? 'Artefact Story'
          : 'Masterpiece';
    const mpIcon = isParallel
      ? 'fas fa-scale-balanced'
      : isCartoon
        ? 'fas fa-newspaper'
        : isArtefact
          ? 'fas fa-landmark'
          : 'fas fa-palette';
    let mpLabel = `${prefix}: ${mp.shortTitle} (${mp.duration})`;
    let mpTitle = `Open ${mpLabel}`;
    if (isHeroOverlap) {
      if (isParallel) {
        mpLabel = `Go Deeper: Parallel Witness (${mp.duration})`;
      } else if (isBannerOverlap && lessonMasterpieces.length === 1) {
        mpLabel = `Go Deeper: Two-Voice Story (${mp.duration})`;
      } else {
        mpLabel = `Go Deeper: Two-Voice · ${mp.shortTitle} (${mp.duration})`;
      }
      mpTitle = `Go Deeper: full Two-Voice Story on ${mp.shortTitle} (${mp.duration})`;
    }
    return {
      isParallel,
      isHeroOverlap,
      mpIcon,
      mpLabel,
      mpTitle,
    };
  };

  const splitHeroMasterpiecePillHtml =
    useSplitHero && (lessonMasterpieces.length > 0 || heroListenLessonPillHtml || heroStepIntoPillHtml)
      ? (() => {
          const mpBtnsHtml = lessonMasterpieces
            .map((mp) => {
              const { isParallel, isHeroOverlap, mpIcon, mpLabel, mpTitle } = formatMasterpiecePillMeta(mp);
              return `
                <button type="button" class="lesson-hero-inline-pill${isParallel ? ' is-parallel-witness' : ''}${isHeroOverlap ? ' is-go-deeper' : ''}" data-action="open-masterpiece" data-source-id="${mp.id}"${isHeroOverlap ? ' data-overlap-role="go-deeper"' : ''} title="${mpTitle}">
                  <i class="${mpIcon}" aria-hidden="true"></i>
                  <span>${mpLabel}</span>
                </button>
              `;
            })
            .join('');
          return `
            <div class="lesson-hero-inline-pills no-print">
              ${heroListenLessonPillHtml}
              ${heroStepIntoPillHtml}
              ${mpBtnsHtml}
            </div>
          `;
        })()
      : '';

  const bannerTourPillHtml =
    !useSplitHero && (lessonMasterpieces.length > 0 || heroListenLessonPillHtml || heroStepIntoPillHtml)
      ? `
      <div style="margin-top: 8px; pointer-events: auto; display: flex; flex-wrap: wrap; gap: 8px; align-items: center;">
        ${heroListenLessonPillHtml}
        ${heroStepIntoPillHtml}
        ${lessonMasterpieces
          .map((mp) => {
            const { isParallel, isHeroOverlap, mpIcon, mpLabel, mpTitle } = formatMasterpiecePillMeta(mp);
            return `<button type="button" class="hrh-lesson-masterpiece-pill${isHeroOverlap ? ' is-go-deeper' : ''}" data-action="open-masterpiece" data-source-id="${mp.id}"${isHeroOverlap ? ' data-overlap-role="go-deeper"' : ''} title="${mpTitle}" style="background: rgba(15, 23, 42, 0.9); color: ${isParallel ? '#e2e8f0' : '#fef3c7'}; border: 1px solid ${isParallel ? 'rgba(148,163,184,0.55)' : 'rgba(251,191,36,0.55)'}; border-radius: 999px; padding: 5px 12px; font-family: 'Inter', sans-serif; font-size: 0.78rem; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; gap: 7px; box-shadow: 0 3px 10px rgba(0,0,0,0.35);">
              <i class="${mpIcon}" style="color: ${isParallel ? '#cbd5e1' : '#fbbf24'};"></i>
              <span>${mpLabel}</span>
            </button>`;
          })
          .join('')}
      </div>
    `
      : '';

  const inlineHeroDeskLocatorHtml = renderClassroomDeskLocatorHTML({
    unitId,
    lesson,
    currentIndex,
    isKs2,
    isTrip,
    inlineHero: true,
  });

  html += useSplitHero
    ? `
      <div class="lesson-hero lesson-hero-split${heroExtraClass}${isKs2 ? ' ks2-hero' : ''}"${heroZoomAttrs} style="${heroContainerStyle}">
        <div class="lesson-hero-content">
          <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; margin-bottom: 2px;">
            <span class="lesson-hero-eyebrow" style="color: #cbd5e1; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; font-size: 0.75rem; text-shadow: 0 1px 3px rgba(0,0,0,0.6);">${heroEyebrow}</span>
          </div>
          <h2 style="font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); color: white; font-size: 1.5rem; margin: 0.1rem 0 0 0; line-height: 1.2; text-shadow: 0 2px 8px rgba(0,0,0,0.55);">${cleanLessonHeading}</h2>
          ${enquirySubtitle}
          ${splitHeroMasterpiecePillHtml}
          ${inlineHeroDeskLocatorHtml}
        </div>
        <div class="lesson-hero-media">
          ${heroBgImgHtml}
          ${bannerInspectHtml}
        </div>
      </div>
    `
    : `
      <div class="lesson-hero${heroExtraClass}${isKs2 ? ' ks2-hero' : ''}"${heroZoomAttrs} style="${heroContainerStyle}">
        ${heroBgImgHtml}
        <div style="${heroOverlayStyle}"></div>
        <div class="lesson-hero-content" style="position: relative; z-index: 4; display: flex; flex-direction: column; justify-content: center; gap: 3px; width: 100%; padding: ${heroContentPadding}; box-sizing: border-box; pointer-events: none;">
          <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; margin-bottom: 2px;">
            <span class="lesson-hero-eyebrow" style="color: #e2e8f0; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; font-size: 0.76rem; text-shadow: 0 1px 3px rgba(0,0,0,0.8);">${heroEyebrow}</span>
          </div>
          <h2 style="font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); color: white; font-size: 1.5rem; margin: 0.1rem 0 0 0; line-height: 1.2; text-shadow: 0 2px 8px rgba(0,0,0,0.75);">${cleanLessonHeading}</h2>
          ${enquirySubtitle}
          ${bannerTourPillHtml}
          ${inlineHeroDeskLocatorHtml}
        </div>
        ${bannerInspectHtml}
      </div>
    `;

  html += renderLocalityLensBarHtml(unitId);
  return {
    stickyAndHeroHtml: html,
    isTrip,
    currentIndex,
    allUnitLessons,
    cleanLessonHeading,
    lessonMasterpieces,
    enquiryText,
    isNarrativeAudioPending,
  };
}

export function renderLessonDoNowVocabAndVideosSection({
  lesson,
  activeUnit,
  unitId,
  isTrip,
  isGCSE,
  isKs2,
}) {
  let htmlDoNow = '';
  let htmlDoNowInner = '';
  let htmlVocabInner = '';
  let htmlVideo = '';
  if (lesson.do_now && lesson.do_now.type === 'timeline' && lesson.do_now.events) {
    if (isTrip) {
      htmlDoNowInner += `
          <div style="background: #ffffff; border: 1.5px solid #e2e8f0; border-radius: 6px; margin-bottom: 20px; overflow: hidden; box-shadow: 0 1px 2px rgba(0,0,0,0.05);">
              <div style="padding: 18px;">
                <div style="margin-bottom: 16px; font-size: 1.15rem; color: #1e3a8a;"><strong>${lesson.do_now.prediction_question || ''}</strong></div>
                <div style="display: flex; flex-wrap: wrap; gap: 15px; justify-content: space-between;">
        `;
      lesson.do_now.events.forEach((ev, idx) => {
        htmlDoNowInner += `
            <div style="width: 45%; border: 2px solid #cbd5e1; border-radius: 8px; padding: 15px; background: #fff; box-shadow: 2px 2px 0px #94a3b8; margin-bottom: 15px;">
              <div style="font-weight: 800; color: #1e40af; font-size: 1.2rem; margin-bottom: 5px;"><i class="fa-regular fa-clock" style="margin-right: 6px;"></i>${ev.year}</div>
              <div style="font-weight: 600; color: #0f172a; margin-bottom: 8px;">${ev.title}</div>
              <div style="font-size: 0.95rem; color: #475569;">${ev.detail}</div>
              ${ev.img ? `<div style="text-align: center; margin-top: 15px;"><img src="${getAssetUrl(ev.img)}" style="max-width: 40%; border-radius: 4px; border: 1px solid #e2e8f0; box-shadow: 0 2px 4px rgba(0,0,0,0.1);"></div>` : ''}
            </div>
          `;
      });
      htmlDoNowInner += `</div></div></div>`;

      // Add Map Container
      const eventsWithLoc = lesson.do_now.events.filter((e) => e.lat && e.lng);
      if (eventsWithLoc.length > 0) {
        htmlDoNowInner += `
            <div style="background: #ffffff; border: 1.5px solid #e2e8f0; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.05); margin-bottom: 20px;">
              <div style="padding: 12px 18px; background: #f8fafc; border-bottom: 1px solid #e2e8f0; font-weight: bold; font-size: 1.05rem; color: #1e293b;">
                <i class="fa-solid fa-map-location-dot" style="color: #ef4444; margin-right: 8px;"></i> Interactive Trip Map
              </div>
              <div id="trip-map-container" style="height: 500px; width: 100%;"></div>
            </div>
          `;
      }
    } else {
      htmlDoNowInner += `
          <div class="donow-panel-content">
            ${renderDoNowHeaderWithTimerHTML({
        timerId: 'donow-timeline-timer',
        title: 'Timeline Starter',
        badgeText: 'Chronological Sequence',
        icon: 'fa-solid fa-clock-rotate-left',
        showRevealAll: false,
      })}
            <div style="margin-bottom: 14px; font-size: 1rem; color: #1e3a8a;"><strong>${lesson.do_now.prediction_question || ''}</strong></div>
            <div style="display: flex; flex-wrap: wrap; gap: 12px; justify-content: space-between;">
      `;
      lesson.do_now.events.forEach((ev, idx) => {
        htmlDoNowInner += `
            <div style="width: 48%; border: 1.5px solid #cbd5e1; border-radius: 6px; padding: 12px; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,0.03); margin-bottom: 10px;">
              <div style="font-weight: 800; color: #0284c7; font-size: 1.05rem; margin-bottom: 4px;"><i class="fa-regular fa-clock" style="margin-right: 6px;"></i>${ev.year}</div>
              <div style="font-weight: 600; color: #0f172a; margin-bottom: 6px; font-size: 0.92rem;">${ev.title}</div>
              <div style="font-size: 0.88rem; color: #475569; line-height: 1.35;">${ev.detail}</div>
              ${ev.img ? `<div style="text-align: center; margin-top: 10px;"><img src="${getAssetUrl(ev.img)}" style="max-width: 40%; border-radius: 4px; border: 1px solid #e2e8f0; box-shadow: 0 2px 4px rgba(0,0,0,0.08);"></div>` : ''}
            </div>
          `;
      });
      htmlDoNowInner += `</div></div>`;
    }
  } else if (
    !isTrip &&
    ((lesson.do_now &&
      (lesson.do_now.items || lesson.do_now.questions || lesson.do_now.tasks)) ||
      (Array.isArray(lesson.quiz) && lesson.quiz.length > 0))
  ) {
    const headerHtml = renderDoNowHeaderWithTimerHTML({
      timerId: 'donow-timer',
      title: 'Do Now',
      badgeText: '',
      icon: 'fa-solid fa-list-check',
      showRevealAll: true,
      includeTimer: true,
    });
    const timerHtml = '';
    const currentDb =
      typeof window !== 'undefined'
        ? window.db || (appStore && appStore.state && appStore.state.db)
        : null;
    htmlDoNowInner = renderGcseDoNowPanelHTML({
      lesson,
      activeUnit,
      unitId,
      db: currentDb,
      headerHtml,
      timerHtml,
      isKs3: !isGCSE && !isKs2,
      isKs2,
    });
    window.postRenderHooks.push(() => {
      initGcseDoNowEngine(
        lesson,
        activeUnit,
        typeof window !== 'undefined'
          ? window.db || (appStore && appStore.state && appStore.state.db)
          : null,
        !isGCSE && !isKs2,
        isKs2,
      );
    });
  }
  htmlDoNow = htmlDoNowInner;

  const hasVocab = lesson.vocab && lesson.vocab.length > 0;
  if (hasVocab) {
    const pronounceStripPills = lesson.vocab
      .map((v) => {
        const termText = String(v?.term || '').trim();
        if (!termText) return '';
        const phonetic = String(v?.phonetic || v?.pronunciation || '').trim();
        const safeJs = termText
          .replace(/\\/g, '\\\\')
          .replace(/'/g, "\\'")
          .replace(/"/g, '&quot;')
          .replace(/\r?\n/g, ' ');
        const safeAttr = termText
          .replace(/&/g, '&amp;')
          .replace(/"/g, '&quot;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;');
        const safePhoneticHtml = phonetic
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;');
        const safePhoneticAttr = safePhoneticHtml.replace(/"/g, '&quot;');
        const titleAttr = phonetic
          ? `Listen to ${safeAttr} [${safePhoneticAttr}] in British English`
          : `Listen to ${safeAttr} in British English`;
        return `<button type="button" class="vocab-pronounce-btn" onclick="event.stopPropagation(); if (window.speakVocabWord) { window.speakVocabWord('${safeJs}', this); }" title="${titleAttr}"><i class="fa-solid fa-volume-high"></i><span>${termText}</span>${phonetic ? `<span class="vocab-phonetic-tag">[${safePhoneticHtml}]</span>` : ''}</button>`;
      })
      .filter(Boolean)
      .join('');

    htmlVocabInner += `
        <div class="vocab-panel-content">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; padding-bottom: 8px; border-bottom: 1px solid #e2e8f0; flex-wrap: wrap; gap: 8px;">
              <span style="font-weight: 800; font-size: 0.95rem; color: #b45309; display: flex; align-items: center; gap: 8px;">
                <i class="fa-solid fa-spell-check" style="color: #b45309;"></i> Key Vocabulary Mastery &bull; Tap-to-Match
              </span>
            </div>
            <div style="padding: 4px 0;">
              ${
                pronounceStripPills
                  ? `<div class="vocab-pronounce-strip no-print">
                      <span class="vocab-pronounce-strip-label"><i class="fa-solid fa-volume-high"></i> Reference &amp; Pronunciation (UK):</span>
                      <div class="vocab-pronounce-strip-pills">${pronounceStripPills}</div>
                    </div>`
                  : ''
              }
              <p style="color: #475569; margin-bottom: 16px; font-size: 0.95rem;"><strong>Vocabulary Practice:</strong> Tap a term on the left, then tap its matching definition on the right to master the key vocabulary.</p>
              <div id="vocab-match-game" class="vocab-match-asymmetric">
                <div class="match-terms">
      `;

    lesson.vocab.forEach((v, idx) => {
      const termText = String(v?.term || '').trim();
      const phonetic = String(v?.phonetic || v?.pronunciation || '').trim();
      const safeJs = termText
        .replace(/\\/g, '\\\\')
        .replace(/'/g, "\\'")
        .replace(/"/g, '&quot;')
        .replace(/\r?\n/g, ' ');
      const safeAttr = termText
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
      const safePhoneticAttr = phonetic
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
      const btnTitle = phonetic
        ? `Pronounce ${safeAttr} [${safePhoneticAttr}]`
        : `Pronounce ${safeAttr} (British English)`;
      htmlVocabInner += `<div class="match-term-row"><button class="btn btn-secondary match-term-btn" data-idx="${idx}">${v.term}</button><button type="button" class="match-term-speak-btn no-print" onclick="event.stopPropagation(); if (window.speakVocabWord) { window.speakVocabWord('${safeJs}', this); }" title="${btnTitle}" aria-label="${btnTitle}"><i class="fa-solid fa-volume-high"></i></button></div>`;
    });

    htmlVocabInner += `</div><div class="match-defs">`;

    let defs = lesson.vocab.map((v, idx) => ({ def: v.definition || v.def || '', idx: idx }));
    if (defs.length > 1) {
      // Guaranteed derangement shuffle: ensures NO definition starts on the same horizontal row as its matching term
      let attempts = 0;
      let hasFixedPoint = true;
      while (hasFixedPoint && attempts < 50) {
        attempts++;
        for (let i = defs.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [defs[i], defs[j]] = [defs[j], defs[i]];
        }
        hasFixedPoint = defs.some((d, i) => d.idx === i);
      }
      if (hasFixedPoint) {
        defs = defs.map((_, i) => defs[(i + 1) % defs.length]);
      }
    }

    defs.forEach((d) => {
      htmlVocabInner += `<button class="btn btn-secondary match-def-btn" data-idx="${d.idx}">${d.def}</button>`;
    });

    htmlVocabInner += `
                </div>
              </div>
              <div id="unlock-success" style="display: none; margin-top: 20px; padding: 15px; background: #ecfdf5; border: 2px solid #10b981; border-radius: 8px; color: #047857; font-weight: bold; text-align: center; font-size: 1.2rem;">
                <i class="fa-solid fa-star"></i> Vocabulary Mastered!
              </div>
            </div>
          </div>
      `;
  }

  // ==========================================
  // TAB 2: THE HISTORY
  // ==========================================

  // Note: Learning objectives are now integrated directly into the Launchpad bar
  // (dedicated tab) and docked side-by-side to the left of the Do Now retrieval starter.
  // This keeps the Historical Narrative 100% clean and eliminates bulky vertical spacing.

  let videos = [];
  if (lesson.video) {
    videos = videos.concat(Array.isArray(lesson.video) ? lesson.video : [lesson.video]);
  }
  if (lesson.extra_videos && Array.isArray(lesson.extra_videos)) {
    videos = videos.concat(lesson.extra_videos);
  }
  if (lesson.video_append && Array.isArray(lesson.video_append)) {
    const seenVideoUrls = new Set(videos.map((v) => v && v.url).filter(Boolean));
    lesson.video_append.forEach((v) => {
      if (v && (!v.url || !seenVideoUrls.has(v.url))) {
        videos.push(v);
        if (v.url) seenVideoUrls.add(v.url);
      }
    });
  }

  if (videos.length > 0) {
    htmlVideo = renderLessonVideos(videos, lesson, unitId);
  }

  return {
    htmlDoNow,
    htmlDoNowInner,
    htmlVocabInner,
    videos,
    htmlVideo,
  };
}
