import { getAssetUrl, resolvePdfUrl } from './engine/assets.js';
import { isStaffModeActive } from './data/unit_resources_catalog.js';
import { LITERARY_FURTHER_READING, buildBookshopUkUrl } from './data/literary_further_reading.js';
import {
  isReadingStoryCreditedLocally,
  recordLiteraryCompanionXp,
} from './engine/study_xp_tracker.js';
import {
  getCleanPathForReading,
  buildCleanReadingPageTitle,
} from './data/seo_routes.js';
import QRCode from 'qrcode';
import {
  readAloudContainer,
  cancelSpeech,
  pauseSpeechIfPlaying,
  getSpeechRate,
  setSpeechRate,
} from './engine/speech.js';

const COMFORT_STORAGE_KEY = 'hh_literary_comfort_v1';
let cachedEditorialPromise = null;

function loadLiteraryEditorialJson() {
  if (typeof fetch !== 'function') return Promise.resolve({});
  if (!cachedEditorialPromise) {
    cachedEditorialPromise = fetch(getAssetUrl('/data/literary_companion_editorial.json'))
      .then((res) => (res.ok ? res.json() : {}))
      .catch(() => ({}));
  }
  return cachedEditorialPromise;
}

const UPPER_KS3_UNITS = new Set([
  'medieval_world_connected',
  'monarchy_religion_power',
  'first_british_empire',
  'age_of_revolutions',
  'industrialisation_and_empire',
  'second_british_empire',
  'australia',
  'great_war',
  'great_war_part2',
  'interwar_ww2',
  'the_shoah',
  'cold_war',
  'post_war_britain',
  'us_civil_rights',
]);

function loadComfortPrefs() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = localStorage.getItem(COMFORT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          tint: ['white', 'cream', 'sage'].includes(parsed.tint) ? parsed.tint : 'cream',
          font: parsed.font === 'sans' ? 'sans' : 'serif',
          size: parsed.size === 'large' ? 'large' : 'normal',
          readMode: ['aloud', 'listen', 'shared'].includes(parsed.readMode) ? parsed.readMode : 'aloud',
          turnsSwapped: Boolean(parsed.turnsSwapped),
        };
      }
    }
  } catch (_) {}
  return { tint: 'cream', font: 'serif', size: 'normal', readMode: 'aloud', turnsSwapped: false };
}

function saveComfortPrefs(prefs) {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem(COMFORT_STORAGE_KEY, JSON.stringify(prefs));
    }
  } catch (_) {}
}

export function cancelReadingSpeech() {
  cancelSpeech();
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    try {
      window.speechSynthesis.cancel();
    } catch (_) {}
  }
}

let activeVocabUtterance = null;
let vocabSpeakDelayTimer = null;
let vocabFallbackTimer = null;
let vocabCleanupTimer = null;
let activeVocabBtn = null;
let vocabVoicesPrimed = false;

function primeVocabVoices() {
  if (vocabVoicesPrimed || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  vocabVoicesPrimed = true;
  try {
    window.speechSynthesis.getVoices();
    if (typeof window.speechSynthesis.addEventListener === 'function') {
      window.speechSynthesis.addEventListener('voiceschanged', () => {
        try {
          window.speechSynthesis.getVoices();
        } catch (_) {}
      });
    }
  } catch (_) {}
}

function clearVocabSpeechTimers() {
  if (vocabSpeakDelayTimer) {
    clearTimeout(vocabSpeakDelayTimer);
    vocabSpeakDelayTimer = null;
  }
  if (vocabFallbackTimer) {
    clearTimeout(vocabFallbackTimer);
    vocabFallbackTimer = null;
  }
  if (vocabCleanupTimer) {
    clearTimeout(vocabCleanupTimer);
    vocabCleanupTimer = null;
  }
}

function finishVocabButtonState(btnEl) {
  clearVocabSpeechTimers();
  if (btnEl) btnEl.classList.remove('is-speaking');
  if (activeVocabBtn && activeVocabBtn !== btnEl) {
    activeVocabBtn.classList.remove('is-speaking');
  }
  activeVocabBtn = null;
  activeVocabUtterance = null;
}

function pickLocalUkVoice(voices) {
  if (!Array.isArray(voices) || voices.length === 0) return null;
  const isLocalGb = (v) =>
    /en[-_]GB/i.test(v.lang || '') && v.localService !== false && !/espeak/i.test(v.name || '');
  return (
    voices.find((v) => isLocalGb(v) && /natural|neural|google|serena|daniel|kate|oliver/i.test(v.name || '')) ||
    voices.find((v) => isLocalGb(v) && !/desktop|hazel|david|zira|george|susan/i.test(v.name || '')) ||
    voices.find((v) => isLocalGb(v)) ||
    null
  );
}

function pickOnlineUkVoice(voices) {
  if (!Array.isArray(voices) || voices.length === 0) return null;
  return (
    voices.find(
      (v) =>
        /en[-_]GB/i.test(v.lang || '') &&
        v.localService === false &&
        /natural|sonia|ryan|google|serena/i.test(v.name || ''),
    ) ||
    voices.find((v) => /en[-_]GB/i.test(v.lang || '') && v.localService === false) ||
    null
  );
}

function speakVocabularyTerm(termText, btnEl) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || !termText) return;
  const cleanTerm = String(termText).trim();
  if (!cleanTerm) return;

  primeVocabVoices();
  clearVocabSpeechTimers();
  if (activeVocabBtn) {
    activeVocabBtn.classList.remove('is-speaking');
  }

  try {
    pauseSpeechIfPlaying();
  } catch (_) {}

  try {
    window.speechSynthesis.cancel();
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    }
  } catch (_) {}

  if (btnEl) {
    btnEl.classList.add('is-speaking');
    activeVocabBtn = btnEl;
  }

  const runSpeakAttempt = (allowOnline) => {
    try {
      const voices = window.speechSynthesis.getVoices() || [];
      const localGb = pickLocalUkVoice(voices);
      const onlineGb = allowOnline ? pickOnlineUkVoice(voices) : null;
      const chosenVoice = allowOnline ? localGb || onlineGb : localGb;

      const utter = new SpeechSynthesisUtterance(cleanTerm);
      utter.lang = 'en-GB';
      utter.rate = 0.88;
      if (chosenVoice) utter.voice = chosenVoice;

      activeVocabUtterance = utter;
      let started = false;
      let retried = false;

      const retryWithLocalFallback = () => {
        if (retried || activeVocabUtterance !== utter) return;
        retried = true;
        if (vocabFallbackTimer) {
          clearTimeout(vocabFallbackTimer);
          vocabFallbackTimer = null;
        }
        try {
          window.speechSynthesis.cancel();
          if (window.speechSynthesis.paused) window.speechSynthesis.resume();
        } catch (_) {}
        const fallbackVoices = window.speechSynthesis.getVoices() || [];
        const fallbackVoice = pickLocalUkVoice(fallbackVoices);
        const fbUtter = new SpeechSynthesisUtterance(cleanTerm);
        fbUtter.lang = 'en-GB';
        fbUtter.rate = 0.88;
        if (fallbackVoice) fbUtter.voice = fallbackVoice;
        activeVocabUtterance = fbUtter;
        fbUtter.onend = () => {
          if (activeVocabUtterance === fbUtter) finishVocabButtonState(btnEl);
        };
        fbUtter.onerror = () => {
          if (activeVocabUtterance === fbUtter) finishVocabButtonState(btnEl);
        };
        window.speechSynthesis.speak(fbUtter);
      };

      utter.onstart = () => {
        started = true;
        if (vocabFallbackTimer) {
          clearTimeout(vocabFallbackTimer);
          vocabFallbackTimer = null;
        }
      };
      utter.onend = () => {
        if (activeVocabUtterance === utter) finishVocabButtonState(btnEl);
      };
      utter.onerror = () => {
        if (activeVocabUtterance !== utter) return;
        if (allowOnline && chosenVoice && chosenVoice.localService === false) {
          retryWithLocalFallback();
        } else {
          finishVocabButtonState(btnEl);
        }
      };

      window.speechSynthesis.speak(utter);

      if (allowOnline && chosenVoice && chosenVoice.localService === false) {
        vocabFallbackTimer = setTimeout(() => {
          vocabFallbackTimer = null;
          if (!started && activeVocabUtterance === utter) {
            retryWithLocalFallback();
          }
        }, 750);
      }

      vocabCleanupTimer = setTimeout(() => {
        if (activeVocabBtn === btnEl) finishVocabButtonState(btnEl);
      }, 4000);
    } catch (_) {
      finishVocabButtonState(btnEl);
    }
  };

  vocabSpeakDelayTimer = setTimeout(() => {
    vocabSpeakDelayTimer = null;
    runSpeakAttempt(true);
  }, 60);
}

export function ensureGuidedReadingStyles() {
  if (typeof document === 'undefined') return;
  if (document.getElementById('guided-reading-layout-styles')) return;
  const styleEl = document.createElement('style');
  styleEl.id = 'guided-reading-layout-styles';
  styleEl.textContent = `
    @keyframes readingModalFadeIn {
      from { opacity: 0; transform: scale(0.96); }
      to { opacity: 1; transform: scale(1); }
    }
    .speech-word.speech-interactive-sentence {
      cursor: pointer;
      transition: background-color 0.12s ease;
      border-radius: 2px;
    }
    .speech-word.speech-interactive-sentence:hover {
      background-color: rgba(56, 189, 248, 0.2) !important;
      box-shadow: 0 0 0 1px rgba(56, 189, 248, 0.4);
    }
    .literary-companion-studio {
      width: 100%;
      box-sizing: border-box;
    }
    .literary-companion-studio * {
      box-sizing: border-box;
    }
    .reading-mobile-select-wrap {
      display: none;
    }
    .guided-reading-card {
      container: reading-card / inline-size;
      background: #ffffff;
      border-radius: 12px;
      box-shadow: 0 4px 20px rgba(15, 23, 42, 0.06);
      border: 1.5px solid #cbd5e1;
      overflow: clip;
    }
    .reading-v3-header {
      padding: 16px 24px 13px 24px;
      background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
      border-bottom: 1.5px solid #e2e8f0;
    }
    .reading-v3-kicker-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
      margin-bottom: 7px;
    }
    .reading-v3-lead {
      font-size: 0.92rem;
      line-height: 1.46;
      color: #475569;
      margin: 6px 0 0 0;
      max-width: 74ch;
    }
    .reading-era-opener {
      margin-top: 9px;
      background: #fffbeb;
      border: 1px solid #fde68a;
      border-left: 4px solid #d97706;
      border-radius: 7px;
      padding: 6px 11px;
    }
    .reading-era-opener > summary {
      list-style: none;
      cursor: pointer;
      user-select: none;
      font-size: 0.78rem;
      font-weight: 800;
      color: #92400e;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .reading-era-opener > summary::-webkit-details-marker {
      display: none;
    }
    .reading-era-opener[open] .era-opener-chevron {
      transform: rotate(180deg);
    }
    .reading-v3-controls-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      border-radius: 9px;
      padding: 7px 11px;
      margin-bottom: 12px;
    }
    .reading-v3-spread {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: 18px;
      align-items: start;
    }
    @container reading-card (inline-size >= 820px) {
      .reading-v3-spread:not(.is-plain-open) {
        grid-template-columns: minmax(0, 1fr) 288px;
        gap: 24px;
      }
    }
    .reading-margin-rail {
      display: flex;
      flex-direction: column;
      gap: 14px;
      min-width: 0;
    }
    .reading-hero-cover-frame {
      position: relative;
      background: #f8fafc;
      border: 1.5px solid #cbd5e1;
      border-radius: 8px;
      overflow: hidden;
      aspect-ratio: 4 / 3;
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: zoom-in;
      padding: 6px;
      transition: border-color 0.15s ease, box-shadow 0.15s ease;
    }
    .reading-hero-cover-frame:hover {
      border-color: #3b82f6;
      box-shadow: 0 4px 12px rgba(37, 99, 235, 0.12);
    }
    .reading-hero-cover-frame img {
      max-width: 100%;
      max-height: 100%;
      width: auto;
      height: auto;
      display: block;
      object-fit: contain;
      border-radius: 4px;
    }
    .reading-zoom-chip {
      position: absolute;
      bottom: 7px;
      right: 7px;
      background: rgba(15, 23, 42, 0.78);
      color: #f8fafc;
      font-size: 0.68rem;
      font-weight: 700;
      padding: 3px 8px;
      border-radius: 5px;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      pointer-events: none;
    }
    .reading-whispers-panel {
      background: #ffffff;
      border-top: 2.5px solid #0284c7;
      padding-top: 9px;
    }
    .reading-whispers-kicker {
      font-size: 0.72rem;
      font-weight: 900;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #0369a1;
      margin-bottom: 8px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
    }
    .reading-whisper-item {
      padding: 7px 0;
      border-bottom: 1px dashed #cbd5e1;
    }
    .reading-whisper-item:last-child {
      border-bottom: none;
      padding-bottom: 0;
    }
    .reading-provenance-drawer {
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      padding: 8px 11px;
      font-size: 0.8rem;
      color: #334155;
      max-width: 68ch;
      width: 100%;
    }
    .reading-main-col.is-wide .reading-provenance-drawer {
      max-width: 75ch;
    }
    .reading-main-col.is-plain-open .reading-provenance-drawer {
      max-width: 100%;
    }
    .reading-provenance-drawer > summary {
      list-style: none;
      cursor: pointer;
      user-select: none;
      font-weight: 800;
      font-size: 0.76rem;
      color: #1e3a8a;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
    }
    .reading-provenance-drawer > summary::-webkit-details-marker {
      display: none;
    }
    .reading-provenance-drawer[open] .prov-chevron {
      transform: rotate(180deg);
    }
    .reading-book-title {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: clamp(1.36rem, 1.08rem + 1.25vw, 1.84rem);
      font-weight: 900;
      color: #0f172a;
      line-height: 1.18;
      margin: 0 0 4px 0;
      word-break: break-word;
      overflow-wrap: break-word;
    }
    .reading-extract-section {
      padding: 16px 24px 26px 24px;
      background: #ffffff;
      width: 100%;
      box-sizing: border-box;
    }
    .vocab-pronounce-btn {
      font-size: 0.74rem;
      font-weight: 700;
      color: #0369a1;
      background: #e0f2fe;
      border: 1px solid #7dd3fc;
      padding: 2px 8px;
      border-radius: 999px;
      font-family: 'Inter', sans-serif;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      transition: all 0.14s ease;
    }
    .vocab-pronounce-btn:hover,
    .vocab-pronounce-btn.is-speaking {
      background: #0284c7;
      color: #ffffff;
      border-color: #0369a1;
    }
    .audio-docked-bar {
      position: sticky;
      top: 12px;
      z-index: 25;
      background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
      color: #ffffff;
      padding: 11px 16px;
      border-radius: 10px;
      border: 1.5px solid #334155;
      box-shadow: 0 6px 16px rgba(15, 23, 42, 0.16);
      margin-bottom: 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 10px;
    }
    .reading-extract-sheet {
      max-width: 68ch;
      margin: 0;
      padding: 24px 28px;
      border-radius: 11px;
      border: 1.5px solid #e2e8f0;
      background: #ffffff;
      transition: background-color 0.2s ease, max-width 0.15s ease;
    }
    .reading-extract-sheet.sheet-wide {
      max-width: 75ch;
    }
    .reading-extract-sheet.plain-english-open {
      max-width: 100%;
    }
    .reading-extract-sheet.tint-cream {
      background: #fdfaf3;
      border-color: #e6dec8;
    }
    .reading-extract-sheet.tint-sage {
      background: #f1f7f2;
      border-color: #cbe0cf;
    }
    .reading-mode-bar {
      background: #f8fafc;
      border: 1.5px solid #cbd5e1;
      border-radius: 10px;
      padding: 10px 14px;
      margin-bottom: 10px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 10px;
    }
    .reading-mode-segmented {
      display: inline-flex;
      flex-wrap: wrap;
      background: #e2e8f0;
      border-radius: 8px;
      padding: 3px;
      gap: 3px;
    }
    .reading-mode-btn {
      border: none;
      border-radius: 6px;
      padding: 6px 12px;
      font-size: 0.79rem;
      font-weight: 800;
      font-family: 'Inter', sans-serif;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: transparent;
      color: #334155;
      transition: all 0.15s ease;
      white-space: nowrap;
    }
    .reading-mode-btn:hover {
      color: #0f172a;
      background: rgba(255, 255, 255, 0.55);
    }
    .reading-mode-btn.is-active {
      background: #1e3a8a;
      color: #ffffff;
      box-shadow: 0 1px 4px rgba(30, 58, 138, 0.28);
    }
    .reading-plain-toggle-btn {
      border: 1.5px solid #6366f1;
      background: #eef2ff;
      color: #3730a3;
      border-radius: 7px;
      padding: 6px 12px;
      font-size: 0.78rem;
      font-weight: 800;
      font-family: 'Inter', sans-serif;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: all 0.15s ease;
      white-space: nowrap;
    }
    .reading-plain-toggle-btn.is-active {
      background: #4f46e5;
      color: #ffffff;
      border-color: #4338ca;
    }
    .reading-mode-helper {
      background: #eff6ff;
      border: 1px solid #bfdbfe;
      border-radius: 8px;
      padding: 8px 13px;
      margin-bottom: 12px;
      font-size: 0.81rem;
      color: #1e3a8a;
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
    }
    .reading-mode-helper.is-shared-helper {
      background: #f0fdf4;
      border-color: #86efac;
      color: #14532d;
    }
    .audio-docked-bar.audio-bar-emphasized {
      border-color: #38bdf8;
      box-shadow: 0 0 0 3px rgba(56, 189, 248, 0.28), 0 8px 20px rgba(15, 23, 42, 0.22);
    }
    .reading-extract-columns {
      display: block;
    }
    .reading-extract-sheet.plain-english-open .reading-extract-columns {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
      gap: 24px;
      align-items: start;
    }
    .reading-col-pill {
      display: none;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 12px;
      padding-bottom: 8px;
      border-bottom: 1.5px solid #e2e8f0;
    }
    .reading-extract-sheet.plain-english-open .reading-col-pill {
      display: flex;
    }
    #extract-plain-english-panel {
      display: none;
      background: #f8fafc;
      border: 1.5px solid #cbd5e1;
      border-left: 4px solid #4f46e5;
      border-radius: 10px;
      padding: 16px 18px;
    }
    .reading-extract-sheet.plain-english-open #extract-plain-english-panel {
      display: block;
    }
    .plain-english-listen-btn {
      border: 1px solid #6366f1;
      background: #ffffff;
      color: #3730a3;
      border-radius: 6px;
      padding: 4px 10px;
      font-size: 0.74rem;
      font-weight: 800;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }
    .plain-english-listen-btn.is-speaking {
      background: #4f46e5;
      color: #ffffff;
    }
    .reading-extract-sheet.mode-shared [data-turn] {
      position: relative;
      padding: 12px 15px 12px 16px;
      border-radius: 8px;
      margin-bottom: 1.15rem !important;
      transition: background-color 0.15s ease, border-color 0.15s ease;
    }
    .reading-extract-sheet.mode-shared [data-turn]::before {
      display: inline-block;
      font-family: 'Inter', sans-serif;
      font-size: 0.67rem;
      font-weight: 900;
      letter-spacing: 0.7px;
      text-transform: uppercase;
      padding: 2px 8px;
      border-radius: 999px;
      margin-bottom: 7px;
      margin-right: 8px;
      vertical-align: middle;
    }
    .reading-extract-sheet.mode-shared:not(.turns-swapped) [data-turn="a"],
    .reading-extract-sheet.mode-shared.turns-swapped [data-turn="b"] {
      background: rgba(37, 99, 235, 0.055);
      border-left: 4px solid #2563eb;
    }
    .reading-extract-sheet.mode-shared:not(.turns-swapped) [data-turn="b"],
    .reading-extract-sheet.mode-shared.turns-swapped [data-turn="a"] {
      background: rgba(5, 150, 105, 0.065);
      border-left: 4px solid #059669;
    }
    .reading-extract-sheet.mode-shared:not(.is-upper-ks3):not(.turns-swapped) [data-turn="a"]::before,
    .reading-extract-sheet.mode-shared:not(.is-upper-ks3).turns-swapped [data-turn="b"]::before {
      content: "ADULT READS";
      background: #dbeafe;
      color: #1e40af;
    }
    .reading-extract-sheet.mode-shared:not(.is-upper-ks3):not(.turns-swapped) [data-turn="b"]::before,
    .reading-extract-sheet.mode-shared:not(.is-upper-ks3).turns-swapped [data-turn="a"]::before {
      content: "CHILD'S TURN";
      background: #d1fae5;
      color: #065f46;
    }
    .reading-extract-sheet.mode-shared.is-upper-ks3:not(.turns-swapped) [data-turn="a"]::before,
    .reading-extract-sheet.mode-shared.is-upper-ks3.turns-swapped [data-turn="b"]::before {
      content: "READER A";
      background: #dbeafe;
      color: #1e40af;
    }
    .reading-extract-sheet.mode-shared.is-upper-ks3:not(.turns-swapped) [data-turn="b"]::before,
    .reading-extract-sheet.mode-shared.is-upper-ks3.turns-swapped [data-turn="a"]::before {
      content: "READER B";
      background: #d1fae5;
      color: #065f46;
    }
    .reading-go-further-drawer {
      margin-top: 18px;
      background: #fffbeb;
      border: 1.5px solid #fcd34d;
      border-left: 5px solid #d97706;
      border-radius: 10px;
      padding: 12px 18px;
    }
    .reading-go-further-drawer > summary {
      list-style: none;
      cursor: pointer;
      outline: none;
      user-select: none;
    }
    .reading-go-further-drawer > summary::-webkit-details-marker {
      display: none;
    }
    .reading-go-further-drawer[open] .go-further-chevron {
      transform: rotate(180deg);
    }
    .go-further-book-links {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-top: 8px;
      padding-top: 8px;
      border-top: 1px dashed #fde68a;
    }
    .go-further-book-link {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-size: 0.74rem;
      font-weight: 700;
      text-decoration: none;
      padding: 4px 9px;
      border-radius: 6px;
      border: 1px solid #fcd34d;
      background: #fffbeb;
      color: #78350f;
      line-height: 1.2;
      transition: background-color 0.14s ease, border-color 0.14s ease, color 0.14s ease;
    }
    .go-further-book-link:hover {
      background: #fef3c7;
      border-color: #d97706;
      color: #451a03;
    }
    .go-further-book-link.is-author {
      background: #f1f5f9;
      border-color: #cbd5e1;
      color: #1e3a8a;
    }
    .go-further-book-link.is-author:hover {
      background: #e0f2fe;
      border-color: #60a5fa;
      color: #1e3a8a;
    }
    .reading-extract-body {
      font-family: 'Lora', Georgia, Cambria, serif;
      font-size: 1.17rem;
      line-height: 1.84;
      color: #0f172a;
      word-break: normal;
      overflow-wrap: break-word;
      hyphens: none;
    }
    .reading-extract-body.font-sans {
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
      font-size: 1.08rem;
      line-height: 1.8;
      letter-spacing: 0.01em;
    }
    .reading-extract-body.size-large {
      font-size: 1.32rem;
      line-height: 1.9;
    }
    .reading-extract-body.font-sans.size-large {
      font-size: 1.22rem;
    }
    .reading-extract-body p.reading-prose-para {
      margin: 0 0 1.24rem 0;
      text-indent: 0;
    }
    .reading-extract-sheet:not(.mode-shared) .reading-extract-body p.reading-prose-para.has-dropcap::first-letter {
      float: left;
      font-family: 'Outfit', 'Inter', sans-serif;
      font-weight: 800;
      font-size: 2.95rem;
      line-height: 0.84;
      padding-top: 0.08rem;
      padding-right: 0.48rem;
      color: #1e3a8a;
    }
    .reading-extract-body p.reading-prose-para:last-child {
      margin-bottom: 0;
    }
    .reading-extract-body .reading-stanza {
      padding: 13px 18px;
      margin: 0 0 1.28rem 0;
      border-left: 3.5px solid #6366f1;
      background: rgba(99, 102, 241, 0.055);
      border-radius: 0 8px 8px 0;
      font-style: italic;
      line-height: 1.92;
    }
    .reading-extract-body .reading-stanza:last-child {
      margin-bottom: 0;
    }
    .story-mcq-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 8px;
    }
    .parent-guide-details > summary {
      list-style: none;
    }
    .parent-guide-details > summary::-webkit-details-marker {
      display: none;
    }
    .parent-guide-details[open] .guide-chevron {
      transform: rotate(180deg);
    }
    .print-only-homework-header,
    .print-only-parent-signoff {
      display: none;
    }

    @media print {
      @page {
        size: A4 portrait;
        margin: 11mm 13mm;
      }
      body * {
        visibility: hidden;
      }
      .literary-companion-studio,
      .literary-companion-studio * {
        visibility: visible;
      }
      .literary-companion-studio {
        position: absolute !important;
        left: 0 !important;
        top: 0 !important;
        width: 100% !important;
        max-width: 100% !important;
        padding: 0 !important;
        margin: 0 !important;
      }
      .reading-masthead,
      .reading-tab-bar,
      .reading-mobile-select-wrap,
      .reading-era-opener,
      .reading-v3-controls-bar,
      .reading-hero-cover-frame,
      .reading-provenance-drawer,
      .reading-mode-bar,
      .reading-mode-helper,
      .reading-col-pill,
      #extract-plain-english-panel,
      .audio-docked-bar,
      .reading-comfort-toolbar,
      .reading-story-check-card,
      .reading-go-further-drawer,
      .reading-optional-quiz-bar,
      .parent-guide-details,
      .no-print-reading {
        display: none !important;
      }
      .reading-v3-spread {
        display: block !important;
      }
      .reading-whispers-panel {
        margin-top: 10px !important;
        padding-top: 6px !important;
        border-top: 1.5px solid #000000 !important;
      }
      .reading-extract-sheet.mode-shared [data-turn] {
        background: transparent !important;
        border-left: none !important;
        padding: 0 !important;
      }
      .reading-extract-sheet.mode-shared [data-turn]::before {
        display: none !important;
        content: none !important;
      }
      .reading-extract-sheet.plain-english-open .reading-extract-columns {
        display: block !important;
      }
      .print-only-homework-header {
        display: flex !important;
        justify-content: space-between;
        align-items: center;
        gap: 14px;
        border-bottom: 2px solid #000000;
        padding-bottom: 8px;
        margin-bottom: 10px;
        color: #000000;
      }
      .guided-reading-card {
        border: none !important;
        box-shadow: none !important;
      }
      .reading-v3-header {
        padding: 0 0 8px 0 !important;
        background: #ffffff !important;
        border-bottom: 1px solid #000000 !important;
      }
      .reading-book-title {
        font-size: 14pt !important;
        color: #000000 !important;
      }
      .reading-extract-section {
        padding: 8px 0 0 0 !important;
      }
      .reading-extract-sheet {
        max-width: 100% !important;
        padding: 6px 0 !important;
        border: none !important;
        background: #ffffff !important;
      }
      .reading-extract-body {
        font-size: 10.4pt !important;
        line-height: 1.52 !important;
        color: #000000 !important;
      }
      .reading-extract-body p.reading-prose-para {
        margin-bottom: 7px !important;
      }
      .reading-discussion-card {
        margin-top: 10px !important;
        padding: 8px 10px !important;
        border: 1.5px solid #000000 !important;
        box-shadow: none !important;
        break-inside: avoid;
      }
      .print-only-parent-signoff {
        display: flex !important;
        justify-content: space-between;
        align-items: center;
        margin-top: 10px;
        padding-top: 8px;
        border-top: 1.5px dashed #000000;
        font-size: 9pt;
        font-weight: 700;
        color: #000000;
      }
    }

    @media (max-width: 860px) {
      .reading-extract-sheet.plain-english-open .reading-extract-columns {
        grid-template-columns: 1fr !important;
        gap: 16px !important;
      }
    }

    @media (max-width: 820px) {
      .reading-how-to-grid {
        grid-template-columns: 1fr !important;
        gap: 7px !important;
      }
    }

    @media (max-width: 768px) {
      .literary-companion-studio {
        padding: 8px 8px 98px 8px !important;
      }
      .literary-companion-studio .reading-masthead {
        padding: 10px 12px !important;
        gap: 8px !important;
        border-radius: 10px !important;
        margin-bottom: 8px !important;
      }
      .literary-companion-studio .reading-masthead h1 {
        font-size: 1.12rem !important;
        line-height: 1.2 !important;
      }
      .literary-companion-studio .reading-tab-bar {
        display: none !important;
      }
      .literary-companion-studio .reading-mobile-select-wrap {
        display: flex !important;
        align-items: center;
        gap: 8px;
        margin-bottom: 9px;
        background: #ffffff;
        border: 1.5px solid #cbd5e1;
        border-radius: 8px;
        padding: 7px 11px;
        box-shadow: 0 1px 4px rgba(15,23,42,0.05);
      }
      .literary-companion-studio .reading-v3-header {
        padding: 13px 13px 11px 13px !important;
      }
      .reading-extract-section {
        padding: 12px 12px 18px 12px !important;
      }
      #reading-mobile-enquiry-select {
        font-size: 16px !important;
      }
      .audio-docked-bar {
        position: static !important;
        padding: 9px 11px !important;
        gap: 8px !important;
      }
      .hide-print-on-phone {
        display: none !important;
      }
      .reading-extract-sheet {
        max-width: 100% !important;
        padding: 15px 14px !important;
        border-radius: 9px !important;
      }
      .reading-mode-bar {
        padding: 9px 10px !important;
      }
      .reading-mode-btn {
        padding: 5px 9px !important;
        font-size: 0.74rem !important;
      }
      .reading-go-further-drawer {
        padding: 11px 12px !important;
      }
      .reading-extract-body {
        font-size: 1.06rem !important;
        line-height: 1.74 !important;
      }
      .reading-extract-body.size-large {
        font-size: 1.18rem !important;
        line-height: 1.8 !important;
      }
      .reading-extract-body .reading-stanza {
        padding: 10px 12px !important;
      }
      .story-mcq-grid {
        grid-template-columns: 1fr !important;
      }
      .reading-discussion-card {
        padding: 14px 12px !important;
      }
      .parent-guide-details {
        margin-left: 0 !important;
      }
      .reading-optional-quiz-bar {
        padding: 13px 12px !important;
        flex-direction: column !important;
        align-items: stretch !important;
      }
    }
  `;
  document.head.appendChild(styleEl);
}

function resolveUnitReadingsList(unitId) {
  if (typeof window === 'undefined') return [];
  const activeUnit =
    (window.state && window.state.activeUnitData && window.state.selectedUnitId === unitId
      ? window.state.activeUnitData
      : null) ||
    (window.state && window.state.db && window.state.db[unitId]
      ? window.state.db[unitId].data || window.state.db[unitId]
      : null) ||
    window.currentUnitData ||
    null;
  return activeUnit && Array.isArray(activeUnit.guided_reading) ? activeUnit.guided_reading : [];
}

function buildCleanHomeworkUrl(unitId, lessonIndex, explicitReading = null, explicitReadings = null) {
  const isLocalhost =
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1' ||
      window.location.hostname === '0.0.0.0');

  const productionOrigin =
    (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_PUBLIC_SITE_URL) ||
    'https://historystep.co.uk';
  const origin = isLocalhost ? productionOrigin : window.location.origin;

  const readings = Array.isArray(explicitReadings) && explicitReadings.length
    ? explicitReadings
    : resolveUnitReadingsList(unitId);
  const readingItem = explicitReading || readings[lessonIndex] || null;
  const cleanPath = getCleanPathForReading(unitId, readingItem, lessonIndex, readings);
  if (cleanPath) {
    return `${origin}${cleanPath}`;
  }
  return `${origin}/?view=reading&unit=${unitId}&lesson=${lessonIndex + 1}`;
}

function resolvePassageNoun(readingData) {
  const raw = String(readingData?.extract || '');
  const st = `${readingData?.source_type || ''} ${readingData?.source_type_label || ''}`.toLowerCase();
  if (/<div\s+class=["']reading-stanza["']/i.test(raw) || /poem|verse|hymn|ballad|ode|satire/i.test(st)) {
    return { lower: 'poem', title: 'Poem' };
  }
  const mode = readingData?.literary_mode || readingData?.provenance_tier || '';
  if (mode === 'storied_micro_history') {
    return { lower: 'story', title: 'Story' };
  }
  if (mode === 'verbatim_literature') {
    return { lower: 'extract', title: 'Extract' };
  }
  if (/speech|oration|broadcast/i.test(st)) {
    return { lower: 'speech', title: 'Speech' };
  }
  return { lower: 'account', title: 'Account' };
}

export async function openReadingShareModal(unitId, lessonIndex, bookTitle) {
  if (typeof window === 'undefined') return;

  const isLocalhost =
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1' ||
    window.location.hostname === '0.0.0.0';

  const isStaff = isStaffModeActive();
  const homeworkUrl = buildCleanHomeworkUrl(unitId, lessonIndex);
  const displayTitle = bookTitle || 'Home Literary Companion';
  const readyHomeworkPost = `History Read-Aloud Homework (5–8 mins): "${displayTitle}"\n1. Check the helpful words together.\n2. Read aloud (or tap Listen to follow the UK narrator).\n3. Discuss the 3 questions & complete the 3-Q Check.\nNo login needed: ${homeworkUrl}`;

  let qrDataUrl = '';
  try {
    qrDataUrl = await QRCode.toDataURL(homeworkUrl, {
      width: 260,
      margin: 2,
      color: { dark: '#0f172a', light: '#ffffff' },
    });
  } catch (err) {
    console.error('Error generating reading QR code:', err);
  }

  let modalOverlay = document.getElementById('reading-qr-modal-overlay');
  if (!modalOverlay) {
    modalOverlay = document.createElement('div');
    modalOverlay.id = 'reading-qr-modal-overlay';
    document.body.appendChild(modalOverlay);
  }

  modalOverlay.innerHTML = `
    <div id="reading-modal-backdrop" style="position: fixed; inset: 0; background: rgba(15, 23, 42, 0.82); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; z-index: 999999; padding: 16px;">
      <div role="dialog" aria-modal="true" style="background: #ffffff; border-radius: 16px; max-width: 470px; width: 100%; padding: 24px 22px; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.35); text-align: center; font-family: Inter, sans-serif; position: relative; border: 1px solid #cbd5e1; animation: readingModalFadeIn 0.18s ease-out;">
        
        <button type="button" id="btn-close-reading-modal" aria-label="Close modal" style="position: absolute; top: 12px; right: 12px; background: #f1f5f9; border: 1px solid #e2e8f0; width: 32px; height: 32px; border-radius: 50%; color: #475569; font-size: 1rem; cursor: pointer; display: flex; align-items: center; justify-content: center;">
          <i class="fa-solid fa-xmark"></i>
        </button>

        <div style="font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.8px; color: #be185d; margin-bottom: 5px; padding: 0 36px;">
          Enquiry ${lessonIndex + 1} • ${isStaff ? 'Homework & QR Link' : 'Phone QR & Link'}
        </div>

        <h3 style="margin: 0 0 8px 0; font-family: 'Playfair Display', Georgia, serif; font-size: 1.26rem; color: #0f172a; font-weight: 800; line-height: 1.25; padding: 0 12px;">
          ${displayTitle}
        </h3>

        <p style="font-size: 0.83rem; color: #64748b; margin: 0 0 12px 0; line-height: 1.46;">
          ${
            isStaff
              ? 'Scan with any phone camera or paste into your school VLE, Google Classroom, or Teams. Zero pupil login required.'
              : 'Scan with any phone camera to open this Literary Companion and UK audio player on mobile—no login needed.'
          }
        </p>

        <div style="background: #f8fafc; border: 1.5px solid #e2e8f0; border-radius: 12px; padding: 10px; display: inline-block; margin-bottom: 12px;">
          ${
            qrDataUrl
              ? `<img src="${qrDataUrl}" alt="Reading Homework QR Code" style="display: block; width: 184px; height: 184px; border-radius: 6px;">`
              : `<div style="color: #dc2626; font-size: 0.85rem; padding: 20px;">Could not generate QR code</div>`
          }
        </div>

        <div style="background: #f1f5f9; border-radius: 8px; padding: 8px 11px; font-family: monospace; font-size: 0.75rem; color: #334155; white-space: nowrap; overflow-x: auto; margin-bottom: 10px; border: 1px solid #cbd5e1; text-align: left;">
          ${homeworkUrl}
        </div>
        ${
          isLocalhost
            ? `<div style="font-size: 0.71rem; color: #0369a1; background: #e0f2fe; border: 1px solid #bae6fd; border-radius: 6px; padding: 4px 10px; margin-bottom: 10px; display: inline-flex; align-items: center; gap: 6px;">
                <i class="fa-solid fa-cloud-arrow-up"></i> <span>Targeted to live HistoryStep URL for phone scanning</span>
              </div>`
            : ''
        }

        <div style="display: flex; flex-direction: column; gap: 8px;">
          ${
            isStaff
              ? `<button type="button" id="btn-copy-homework-post" style="width: 100%; background: #be185d; color: #ffffff; border: none; padding: 10px 14px; border-radius: 8px; font-weight: 800; font-size: 0.84rem; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 8px; box-shadow: 0 2px 8px rgba(190,24,93,0.25);">
                  <i class="fa-solid fa-clipboard-list"></i> <span id="copy-post-label">Copy Homework Post (Classroom / Teams)</span>
                </button>`
              : ''
          }
          <button type="button" id="btn-copy-reading-modal-url" style="width: 100%; background: #0284c7; color: #ffffff; border: none; padding: 10px 14px; border-radius: 8px; font-weight: 700; font-size: 0.84rem; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 7px;">
            <i class="fa-solid fa-link"></i> <span id="copy-modal-label">Copy Direct Reading Link</span>
          </button>
        </div>

      </div>
    </div>
  `;

  function closeModal() {
    document.removeEventListener('keydown', onEscKey);
    if (modalOverlay) modalOverlay.innerHTML = '';
  }

  function onEscKey(e) {
    if (e.key === 'Escape') closeModal();
  }
  document.addEventListener('keydown', onEscKey);

  const backdrop = modalOverlay.querySelector('#reading-modal-backdrop');
  const closeBtn = modalOverlay.querySelector('#btn-close-reading-modal');
  const copyBtn = modalOverlay.querySelector('#btn-copy-reading-modal-url');
  const copyPostBtn = modalOverlay.querySelector('#btn-copy-homework-post');

  if (backdrop) backdrop.onclick = (e) => { if (e.target === backdrop) closeModal(); };
  if (closeBtn) closeBtn.onclick = closeModal;

  if (copyPostBtn) {
    copyPostBtn.onclick = () => {
      navigator.clipboard.writeText(readyHomeworkPost).then(() => {
        const label = copyPostBtn.querySelector('#copy-post-label');
        if (label) label.textContent = 'Homework Post Copied!';
        copyPostBtn.style.background = '#059669';
        setTimeout(() => {
          if (label) label.textContent = 'Copy Homework Post (Classroom / Teams)';
          copyPostBtn.style.background = '#be185d';
        }, 2200);
      });
    };
  }

  if (copyBtn) {
    copyBtn.onclick = () => {
      navigator.clipboard.writeText(homeworkUrl).then(() => {
        const label = copyBtn.querySelector('#copy-modal-label');
        if (label) label.textContent = 'Link Copied!';
        copyBtn.style.background = '#059669';
        setTimeout(() => {
          if (label) label.textContent = 'Copy Direct Reading Link';
          copyBtn.style.background = '#0284c7';
        }, 2200);
      });
    };
  }
}

function extractGlossaryItems(rawExtract, vocabVault) {
  const items = [];
  if (Array.isArray(vocabVault) && vocabVault.length > 0) {
    return vocabVault;
  }
  if (!rawExtract) return items;

  const liRegex = /<li>\s*<strong>([^<:]+):?\s*<\/strong>\s*([\s\S]*?)\s*<\/li>/gi;
  let match;
  while ((match = liRegex.exec(rawExtract)) !== null) {
    items.push({
      term: match[1].trim(),
      def: match[2].trim(),
    });
  }
  return items;
}

function resolveProvenancePresentation(readingData) {
  const mode = readingData.literary_mode || readingData.provenance_tier || (
    readingData.source_type === 'historical_scholarship' || readingData.source_type === 'historiographical_debate'
      ? 'scholarly_summary'
      : readingData.is_adapted
        ? 'adapted_primary'
        : readingData.is_primary
          ? 'verbatim_primary'
          : 'verbatim_literature'
  );

  if (mode === 'storied_micro_history') {
    return {
      pillLabel: 'True Historical Story',
      icon: 'fa-solid fa-book-open',
      bg: '#fdf2f8',
      color: '#9d174d',
      border: '#fbcfe8',
      defaultNote: 'A vivid, 100% factual historical story grounded in archaeological and primary evidence—zero invented characters.',
    };
  }
  if (mode === 'verbatim_literature') {
    return {
      pillLabel: 'Classic Literature, Myth & Verse',
      icon: 'fa-solid fa-feather-pointed',
      bg: '#eef2ff',
      color: '#3730a3',
      border: '#c7d2fe',
      defaultNote: 'Authentic passage from canonical period literature, poetry, myth, or balladry.',
    };
  }
  if (mode === 'verbatim_primary' || mode === 'intimate_eyewitness') {
    return {
      pillLabel: 'Eyewitness Diary, Letter & Speech',
      icon: 'fa-solid fa-scroll',
      bg: '#ecfdf5',
      color: '#065f46',
      border: '#6ee7b7',
      defaultNote: 'Original eyewitness words from a historical letter, diary, memoir, or broadcast.',
    };
  }
  if (mode === 'scholarly_summary') {
    return {
      pillLabel: 'Historian & Literary Perspective',
      icon: 'fa-solid fa-graduation-cap',
      bg: '#f5f3ff',
      color: '#5b21b6',
      border: '#c4b5fd',
      defaultNote: 'Accessible synthesis of a landmark historical argument.',
    };
  }
  return {
    pillLabel: 'Adapted Eyewitness Companion',
    icon: 'fa-solid fa-file-pen',
    bg: '#fffbeb',
    color: '#92400e',
    border: '#fcd34d',
    defaultNote: 'Translated or lightly condensed from a named eyewitness record for smooth aloud reading.',
  };
}

function cleanDeduplicatedSubtype(rawSubtype, pillLabel) {
  if (!rawSubtype) return '';
  let s = String(rawSubtype).trim();
  // Remove exact prefix duplication like "True Historical Story (14 October 1066)" -> "14 October 1066"
  s = s
    .replace(/^True\s+Historical\s+Story\s*[·•:\-–—]?\s*/i, '')
    .replace(/^\(([^)]+)\)$/, '$1')
    .trim();
  if (!s) return '';
  if (s.toLowerCase() === String(pillLabel || '').toLowerCase()) return '';
  if (/^true\s+\w+\s+story$/i.test(s) && /true historical story/i.test(pillLabel)) return '';
  return s;
}

function renderWordWhispersRailHTML(items) {
  if (!items || items.length === 0) return '';

  return `
    <div class="reading-whispers-panel" aria-label="Word Whispers vocabulary help">
      <div class="reading-whispers-kicker">
        <span>Word Whispers</span>
        <span class="no-print-reading" style="font-size: 0.68rem; font-weight: 600; text-transform: none; letter-spacing: 0; color: #64748b;">
          Tap pill to hear
        </span>
      </div>
      <div>
        ${items
          .map(
            (item) => `
          <div class="reading-whisper-item">
            <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap; margin-bottom: 3px;">
              <strong style="font-size: 0.85rem; color: #0f172a;">${item.term}</strong>
              ${
                item.pronunciation
                  ? `<button type="button" class="vocab-pronounce-btn no-print-reading" data-speak-term="${String(item.term || '').replace(/"/g, '&quot;')}" title="Tap to hear '${String(item.term || '').replace(/"/g, '&quot;')}' pronounced aloud">
                      <i class="fa-solid fa-volume-high" style="font-size: 0.62rem;"></i>
                      <span>${item.pronunciation}</span>
                    </button>`
                  : ''
              }
            </div>
            <div style="font-size: 0.8rem; color: #475569; line-height: 1.4;">
              ${item.def}
            </div>
          </div>
        `
          )
          .join('')}
      </div>
    </div>
  `;
}

function escapeReadingHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildReadingXpActionRowHtml(unitId, lessonIndex, statusOverride = null) {
  const cleanUnit = String(unitId || '').trim();
  const storyKey = `lc:${cleanUnit}__${lessonIndex}`;
  const alreadyCredited =
    Boolean(statusOverride?.alreadyCredited) ||
    Number(statusOverride?.grantedPts || 0) > 0 ||
    isReadingStoryCreditedLocally(storyKey);

  if (alreadyCredited) {
    return `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
        <span style="font-size:0.82rem;font-weight:700;color:#065f46;">
          ✅ Story Complete &middot; +25 Local XP saved on this device
        </span>
      </div>
    `;
  }

  return `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
      <button type="button" class="lc-bank-xp-btn" data-action="bank-now" style="background:#059669;color:#ffffff;border:1px solid #047857;padding:8px 14px;border-radius:8px;font-size:0.82rem;font-weight:800;cursor:pointer;display:inline-flex;align-items:center;gap:6px;box-shadow:0 2px 6px rgba(5,150,105,0.22);">
        ✓ Mark Story Complete (+25 Local XP)
      </button>
    </div>
  `;
}

function hashStoryCheckSeed(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

function shuffleStoryCheckOptions(options, correctIndex, seedStr) {
  const items = (options || []).map((text, idx) => ({
    text,
    isCorrect: idx === correctIndex,
  }));
  let state = hashStoryCheckSeed(seedStr) || 1;
  for (let i = items.length - 1; i > 0; i--) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = state % (i + 1);
    const tmp = items[i];
    items[i] = items[j];
    items[j] = tmp;
  }
  const newCorrectIndex = items.findIndex((it) => it.isCorrect);
  return {
    options: items.map((it) => it.text),
    correctIndex: newCorrectIndex >= 0 ? newCorrectIndex : 0,
  };
}

function renderStoryCheckHTML(storyCheck, unitId, lessonIndex, noun) {
  if (!Array.isArray(storyCheck) || storyCheck.length === 0) return '';
  const storageKey = `hh_lc_done_${unitId}_${lessonIndex}`;
  let alreadyDone = false;
  try {
    alreadyDone = localStorage.getItem(storageKey) === '1';
  } catch (_) {}

  const letters = ['A', 'B', 'C', 'D'];
  const preparedQuestions = storyCheck.map((q, qIdx) => {
    const shuffled = shuffleStoryCheckOptions(
      q.options || [],
      q.correctIndex,
      `${unitId}:${lessonIndex}:${qIdx}:${q.question || ''}`
    );
    return { ...q, options: shuffled.options, correctIndex: shuffled.correctIndex };
  });

  return `
    <div class="reading-story-check-card" data-storage-key="${storageKey}" data-unit-id="${escapeReadingHtml(unitId)}" data-lesson-index="${lessonIndex}" style="margin-top: 22px; background: #faf5ff; border: 1.5px solid #d8b4fe; border-left: 5px solid #7c3aed; border-radius: 10px; padding: 18px 20px;">
      <div style="display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; margin-bottom: 12px;">
        <div style="display: flex; align-items: center; gap: 10px;">
          <div style="width: 28px; height: 28px; border-radius: 50%; background: #7c3aed; color: #ffffff; display: flex; align-items: center; justify-content: center; font-size: 0.8rem; font-weight: 900; flex-shrink: 0;">
            <i class="fa-solid fa-bolt"></i>
          </div>
          <div>
            <h3 style="margin: 0; font-size: 1.02rem; font-weight: 800; color: #0f172a;">
              60-Second ${noun.title} Check (Tap A, B, C or D)
            </h3>
            <div style="font-size: 0.8rem; color: #581c87;">
              Answer all 3 quick checks on the ${noun.lower} above to earn your Read-Aloud Complete badge &amp; +25 Reading Points.
            </div>
          </div>
        </div>
        <div id="story-check-badge" style="display: ${alreadyDone ? 'inline-flex' : 'none'}; align-items: center; gap: 6px; background: #dcfce7; color: #166534; border: 1.5px solid #86efac; padding: 4px 11px; border-radius: 999px; font-size: 0.78rem; font-weight: 800;">
          <i class="fa-solid fa-medal" style="color: #16a34a;"></i> <span>Read-Aloud Complete (3/3)!</span>
        </div>
      </div>

      <div style="display: flex; flex-direction: column; gap: 12px;">
        ${preparedQuestions
          .map(
            (q, qIdx) => `
          <div class="story-mcq-block" data-qidx="${qIdx}" data-correct="${q.correctIndex}" style="background: #ffffff; border: 1px solid #e9d5ff; border-radius: 8px; padding: 12px 14px;">
            <div style="font-weight: 700; font-size: 0.92rem; color: #0f172a; margin-bottom: 9px; line-height: 1.4;">
              ${qIdx + 1}. ${q.question}
            </div>
            <div class="story-mcq-grid">
              ${(q.options || [])
                .map(
                  (opt, oIdx) => `
                <button type="button" class="story-mcq-opt" data-oidx="${oIdx}" style="text-align: left; padding: 8px 11px; border-radius: 7px; border: 1.5px solid #cbd5e1; background: #f8fafc; color: #1e293b; font-size: 0.84rem; font-weight: 600; cursor: pointer; display: flex; align-items: flex-start; gap: 8px; line-height: 1.38; transition: all 0.14s ease;">
                  <span class="mcq-letter-pill" style="background: #e2e8f0; color: #334155; font-size: 0.72rem; font-weight: 800; width: 20px; height: 20px; border-radius: 5px; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; margin-top: 1px;">${letters[oIdx] || oIdx + 1}</span>
                  <span>${opt}</span>
                </button>
              `
                )
                .join('')}
            </div>
            <div class="story-mcq-feedback" data-feedback="${String(q.feedback || 'Spot on!').replace(/"/g, '&quot;')}" style="display: none; margin-top: 8px; font-size: 0.82rem; font-weight: 700; padding: 6px 10px; border-radius: 6px;"></div>
          </div>
        `
          )
          .join('')}
      </div>

      <div id="story-check-xp-panel" class="no-print" style="display: ${alreadyDone ? 'block' : 'none'}; margin-top: 14px; background: #ecfdf5; border: 1.5px solid #86efac; border-radius: 9px; padding: 12px 14px;">
        <p style="margin: 0 0 9px 0; font-size: 0.83rem; color: #065f46; line-height: 1.45;">
          <strong>📖 Literacy Impact:</strong> Reading aloud together builds historical vocabulary, fluency, and background knowledge — even 5–8 minutes a week makes a real difference.
        </p>
        <div id="story-check-xp-actions">
          ${buildReadingXpActionRowHtml(unitId, lessonIndex)}
        </div>
      </div>
    </div>
  `;
}

function renderBottomPracticeSectionHTML(readingData, unitId, lessonIndex, actualQuizCount = 20) {
  const quizTargetId = readingData.lesson_id || lessonIndex;
  const qCount = Number(actualQuizCount) > 0 ? Number(actualQuizCount) : 15;
  const storageKey = `hh_lc_done_${unitId}_${lessonIndex}`;
  let alreadyDone = false;
  try {
    alreadyDone = localStorage.getItem(storageKey) === '1';
  } catch (_) {}

  return `
    <div id="reading-bottom-bar" class="reading-optional-quiz-bar" style="margin-top: 20px; padding: 14px 18px; background: ${alreadyDone ? '#f0fdf4' : '#f8fafc'}; border: 1.5px solid ${alreadyDone ? '#86efac' : '#cbd5e1'}; border-radius: 10px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; transition: all 0.2s ease;">
      <div style="display: flex; align-items: center; gap: 11px; min-width: 220px; flex: 1;">
        <div id="bottom-bar-icon-box" style="width: 34px; height: 34px; border-radius: 8px; background: ${alreadyDone ? '#dcfce7' : '#e0f2fe'}; border: 1px solid ${alreadyDone ? '#86efac' : '#bae6fd'}; color: ${alreadyDone ? '#059669' : '#0284c7'}; display: flex; align-items: center; justify-content: center; font-size: 0.95rem; flex-shrink: 0;">
          <i class="fa-solid ${alreadyDone ? 'fa-circle-check' : 'fa-graduation-cap'}"></i>
        </div>
        <div>
          <div id="bottom-bar-heading" style="font-size: 0.92rem; font-weight: 800; color: #0f172a;">
            ${alreadyDone ? 'All 3 Checks Complete — Great Job!' : 'Optional Extra Stretch: Whole-Lesson Recall'}
          </div>
          <div style="font-size: 0.81rem; color: #475569; line-height: 1.38;">
            Want extra practice? Test your whole-enquiry memory with the ${qCount}-question multiple-choice quiz.
          </div>
        </div>
      </div>
      <div class="quiz-bar-btns" style="display: flex; gap: 8px; flex-wrap: wrap; align-items: center;">
        <button type="button" onclick="if(window.startQuiz) { window.startQuiz('${quizTargetId}', true); }" class="btn" style="background: #059669; color: #ffffff; border: 1px solid #047857; padding: 8px 14px; border-radius: 7px; font-size: 0.83rem; font-weight: 800; cursor: pointer; display: inline-flex; align-items: center; gap: 7px;">
          <i class="fa-solid fa-play"></i> <span>Optional: ${qCount}-Q Lesson Quiz</span>
        </button>
        <button type="button" id="btn-hw-qr-bottom-${lessonIndex}" class="btn" style="background: #ffffff; color: #0284c7; border: 1px solid #bae6fd; padding: 8px 12px; border-radius: 7px; font-size: 0.81rem; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; gap: 6px;">
          <i class="fa-solid fa-qrcode"></i> <span>${isStaffModeActive() ? 'Set Homework / QR' : 'Phone QR'}</span>
        </button>
      </div>
    </div>
  `;
}

function extractStretchPrompt(readingData) {
  const raw = String(readingData?.hinge_question || '').trim();
  if (!raw) return '';
  const shareMatch = raw.match(/<strong>\s*Share:\s*<\/strong>\s*([\s\S]+)$/i);
  const picked = shareMatch ? shareMatch[1] : raw;
  return picked.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function renderGoFurtherDrawerHTML(readingData, unitId, isUpperKs3) {
  const stretchPrompt = extractStretchPrompt(readingData);
  const books = Array.isArray(LITERARY_FURTHER_READING[unitId])
    ? LITERARY_FURTHER_READING[unitId]
    : [];

  if (!stretchPrompt && books.length === 0) return '';

  return `
    <details class="reading-go-further-drawer no-print-reading">
      <summary style="display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;">
        <span style="display: inline-flex; align-items: center; gap: 9px;">
          <span style="width: 26px; height: 26px; border-radius: 50%; background: #d97706; color: #ffffff; display: inline-flex; align-items: center; justify-content: center; font-size: 0.78rem; flex-shrink: 0;">
            <i class="fa-solid fa-compass"></i>
          </span>
          <span style="font-size: 0.94rem; font-weight: 800; color: #78350f;">
            Want to Go Further? ${isUpperKs3 ? '(Deeper Debate & Reading Next)' : '(Curious Minds & Books to Read Next)'}
          </span>
        </span>
        <span style="display: inline-flex; align-items: center; gap: 8px;">
          <span style="font-size: 0.71rem; font-weight: 700; color: #92400e; background: #fef3c7; border: 1px solid #fde68a; padding: 2px 9px; border-radius: 999px;">
            Optional Stretch
          </span>
          <i class="fa-solid fa-chevron-down go-further-chevron" style="font-size: 0.75rem; color: #b45309; transition: transform 0.15s ease;"></i>
        </span>
      </summary>
      <div style="margin-top: 12px; padding-top: 12px; border-top: 1px dashed #fcd34d; display: flex; flex-direction: column; gap: 12px;">
        ${
          stretchPrompt
            ? `<div style="background: #ffffff; border: 1px solid #fde68a; border-radius: 8px; padding: 11px 14px;">
                <div style="font-size: 0.72rem; font-weight: 900; text-transform: uppercase; letter-spacing: 0.6px; color: #b45309; margin-bottom: 4px;">
                  Big Curiosity Question
                </div>
                <div style="font-size: 0.91rem; font-weight: 700; color: #0f172a; line-height: 1.46;">
                  ${stretchPrompt}
                </div>
              </div>`
            : ''
        }
        ${
          books.length > 0
            ? `<div>
                <div style="font-size: 0.72rem; font-weight: 900; text-transform: uppercase; letter-spacing: 0.6px; color: #92400e; margin-bottom: 7px;">
                  Real Books to Explore Next
                </div>
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 9px;">
                  ${books
                    .map(
                      (bk) => `
                    <div style="background: #ffffff; border: 1px solid #fde68a; border-radius: 8px; padding: 11px 13px; display: flex; flex-direction: column; justify-content: space-between; gap: 6px;">
                      <div>
                        <div style="display: flex; align-items: center; justify-content: space-between; gap: 6px; margin-bottom: 3px; flex-wrap: wrap;">
                          <strong style="font-size: 0.88rem; color: #0f172a;">${escapeReadingHtml(bk.title)}</strong>
                          <span style="font-size: 0.68rem; font-weight: 800; color: #92400e; background: #fef3c7; padding: 1px 7px; border-radius: 999px;">${escapeReadingHtml(bk.kind)}</span>
                        </div>
                        <div style="font-size: 0.78rem; font-weight: 700; color: #475569; margin-bottom: 4px;">by ${escapeReadingHtml(bk.author)}</div>
                        <div style="font-size: 0.81rem; color: #334155; line-height: 1.42;">${escapeReadingHtml(bk.pitch)}</div>
                      </div>
                      <div class="go-further-book-links">
                        ${
                          bk.authorUrl
                            ? `<a href="${escapeReadingHtml(bk.authorUrl)}" target="_blank" rel="noopener noreferrer" class="go-further-book-link is-author"><i class="fa-solid fa-globe" aria-hidden="true"></i><span>${escapeReadingHtml(bk.authorLinkLabel || 'Author website')}</span><i class="fa-solid fa-arrow-up-right-from-square" style="font-size: 0.62rem; opacity: 0.8;" aria-hidden="true"></i></a>`
                            : ''
                        }
                        <a href="${escapeReadingHtml(buildBookshopUkUrl(bk))}" target="_blank" rel="noopener noreferrer" class="go-further-book-link"><i class="fa-solid fa-book-open" aria-hidden="true"></i><span>View on Bookshop.org UK</span><i class="fa-solid fa-arrow-up-right-from-square" style="font-size: 0.62rem; opacity: 0.8;" aria-hidden="true"></i></a>
                      </div>
                    </div>
                  `
                    )
                    .join('')}
                </div>
                <div style="margin-top: 9px; font-size: 0.77rem; color: #78350f; display: flex; align-items: flex-start; gap: 6px; line-height: 1.4;">
                  <i class="fa-solid fa-building-columns" style="color: #b45309; margin-top: 2px; flex-shrink: 0;" aria-hidden="true"></i>
                  <span><strong>Library tip:</strong> Most of these titles can be borrowed free from your school or local library (including via BorrowBox or Libby).</span>
                </div>
              </div>`
            : ''
        }
      </div>
    </details>
  `;
}

function normalizeInlineMarkdown(htmlStr) {
  return String(htmlStr || '')
    .replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*\n]+)\*/g, '<em>$1</em>');
}

function formatExtractBlocksHTML(bodyExtractOnly) {
  const normalized = normalizeInlineMarkdown(bodyExtractOnly);
  const chunks = normalized
    .split(/(?:<br\s*\/?>\s*){2,}|\n\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return chunks
    .map((chunk, idx) => {
      const turn = idx % 2 === 0 ? 'a' : 'b';
      if (/^<div\s+class=["']reading-stanza["']/i.test(chunk)) {
        return chunk.replace(/^<div\b/i, `<div data-turn="${turn}"`);
      }
      const plainStart = chunk.replace(/<[^>]+>/g, '').trim();
      const dropCapClass = idx === 0 && /^[A-Za-z]/.test(plainStart) ? ' has-dropcap' : '';
      return `<p class="reading-prose-para${dropCapClass}" data-turn="${turn}">${chunk}</p>`;
    })
    .join('');
}

export function initGuidedReadingTask(container, guidedReadingData, globalState = {}) {
  cancelReadingSpeech();

  const currentLessonIndex =
    typeof globalState.currentLessonIndex === 'number' ? globalState.currentLessonIndex : 0;
  const unitId = globalState.unitId || window.currentUnitId || 'medieval_england';

  if (!guidedReadingData || guidedReadingData.length === 0) {
    container.innerHTML = `
      <div style="padding: 3rem; text-align: center; color: #64748b; font-family: Inter, sans-serif;">
        <i class="fa-solid fa-book-open" style="font-size: 2.5rem; color: #94a3b8; margin-bottom: 12px; display: block;"></i>
        <h3 style="font-size: 1.25rem; color: #1e293b; margin-bottom: 6px;">No Literary Companions Found</h3>
        <p>This unit currently does not have Literary Companion passages attached.</p>
        <button class="btn btn-primary" onclick="if(window.switchView) window.switchView('lessons', '${unitId}');" style="margin-top: 12px;">
          Return to Unit Lessons
        </button>
      </div>
    `;
    return;
  }

  const urlParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const rawLesson = globalState.rawLesson || (urlParams ? urlParams.get('lesson') : null);

  let activeIndex = -1;
  if (rawLesson !== null) {
    const rawLower = String(rawLesson).trim().toLowerCase();
    activeIndex = guidedReadingData.findIndex((d) => d.lesson_id && d.lesson_id.toLowerCase() === rawLower);
    if (activeIndex === -1) {
      activeIndex = guidedReadingData.findIndex(
        (d) => d.lesson_label && d.lesson_label.toLowerCase() === rawLower
      );
    }
    if (activeIndex === -1) {
      const parsedNum = parseInt(rawLower.replace(/[^0-9]/g, ''), 10);
      if (!isNaN(parsedNum)) {
        activeIndex = guidedReadingData.findIndex(
          (d) => d.lesson_index === parsedNum - 1 || d.lesson_index === parsedNum
        );
        if (activeIndex === -1 && parsedNum >= 1 && parsedNum <= guidedReadingData.length) {
          activeIndex = parsedNum - 1;
        }
      }
    }
  }
  if (activeIndex === -1) {
    activeIndex = guidedReadingData.findIndex((d) => d.lesson_index === currentLessonIndex);
  }
  if (activeIndex === -1) activeIndex = 0;
  let activeReading = guidedReadingData[activeIndex];
  if (typeof document !== 'undefined' && activeReading) {
    document.title = buildCleanReadingPageTitle(activeReading);
  }
  if (typeof window !== 'undefined' && window.history && window.history.replaceState && activeReading) {
    const cleanReadPath = getCleanPathForReading(unitId, activeReading, activeIndex, guidedReadingData);
    if (cleanReadPath) {
      const nextUrl = new URL(cleanReadPath, window.location.origin);
      window.history.replaceState(
        { hhNav: true, view: 'reading', unit: unitId, unitId, lesson: activeIndex, lessonIndex: activeIndex },
        '',
        nextUrl.pathname + nextUrl.search + nextUrl.hash,
      );
    }
  }

  ensureGuidedReadingStyles();

  const outerWrapper = document.createElement('div');
  outerWrapper.className = 'literary-companion-studio';
  outerWrapper.style.cssText =
    'max-width: 1080px; margin: 0 auto; padding: 12px 14px 64px 14px; font-family: Inter, sans-serif;';

  const isKs2Course = Boolean(
    unitId.startsWith('ks2') ||
      (globalState.unitData &&
        (globalState.unitData.is_ks2 ||
          globalState.unitData.keyStage === 'KS2' ||
          globalState.unitData.keyStage === 'Key Stage 2'))
  );
  const isUpperKs3 = UPPER_KS3_UNITS.has(unitId);

  let bookletUrl = isKs2Course
    ? `/pdfs/${unitId}_pupil_workbook.pdf`
    : `/units/${unitId}/pupil_workbook.html`;
  let bookletLabel = isKs2Course ? 'Workbook (PDF)' : 'Pupil Workbook';
  let isBookletPdf = isKs2Course;

  if (unitId === 'great_war') {
    bookletUrl = '/pdfs/great_war_retrieval_companion.pdf';
    bookletLabel = 'Quiz Pack (PDF)';
    isBookletPdf = true;
  } else if (unitId === 'great_war_part2') {
    bookletUrl = '/pdfs/great_war_part2_retrieval_companion.pdf';
    bookletLabel = 'Quiz Pack (PDF)';
    isBookletPdf = true;
  } else if (unitId === 'industrialisation_and_empire') {
    bookletUrl = '/pdfs/industrialisation_and_empire_pupil_workbook.pdf';
    bookletLabel = 'Workbook (PDF)';
    isBookletPdf = true;
  }

  const stageBadge = isKs2Course
    ? 'Key Stage 2 • Read-Aloud'
    : isUpperKs3
      ? 'Key Stage 3 • Literary & Historical Companion'
      : 'Key Stage 3 • Read-Aloud & Literary Companion';

  // Sleek Single-Row Masthead (No Duplicate Back Button)
  const masthead = document.createElement('div');
  masthead.className = 'reading-masthead';
  masthead.style.cssText = `
    background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
    color: #ffffff;
    padding: 11px 18px;
    border-radius: 10px;
    margin-bottom: 10px;
    box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px;
  `;

  masthead.innerHTML = `
    <div style="display: flex; align-items: center; gap: 12px; flex-wrap: wrap;">
      <h1 style="margin: 0; font-family: 'Playfair Display', Georgia, serif; font-size: 1.28rem; font-weight: 900; line-height: 1.15; color: #ffffff; display: inline-flex; align-items: center; gap: 8px;">
        <i class="fa-solid fa-book-open-reader" style="color: #f59e0b; font-size: 1.05rem;"></i>
        <span>Literary Companion</span>
      </h1>
      <span style="font-size: 0.72rem; font-weight: 800; letter-spacing: 0.7px; text-transform: uppercase; color: #fbbf24; background: rgba(251, 191, 36, 0.12); border: 1px solid rgba(251, 191, 36, 0.28); padding: 2px 9px; border-radius: 999px;">
        ${stageBadge}
      </span>
    </div>
    <div style="display: flex; gap: 8px; flex-wrap: wrap; align-items: center;">
      <button type="button" id="btn-masthead-qr-share" class="btn" style="background: #be185d; color: #ffffff; border: 1px solid #f472b6; font-weight: 800; font-size: 0.8rem; padding: 6px 11px; border-radius: 6px; display: inline-flex; align-items: center; gap: 6px; cursor: pointer; white-space: nowrap;">
        <i class="fa-solid fa-qrcode"></i> <span>${isStaffModeActive() ? 'Set Homework / QR' : 'Phone QR'}</span>
      </button>
      <a href="${resolvePdfUrl(`/pdfs/${unitId}_literary_companion.pdf`)}" data-anthology-html="/units/${unitId}/literary_companion.html" id="btn-masthead-anthology-pdf" target="_blank" rel="noopener noreferrer" class="btn" title="Preview or download the Optional Saddle-Stitch Literary Companion Anthology PDF booklet" style="background: #4f46e5; color: #ffffff; border: 1px solid #818cf8; font-weight: 800; font-size: 0.8rem; padding: 6px 11px; border-radius: 6px; display: inline-flex; align-items: center; gap: 6px; text-decoration: none; white-space: nowrap;">
        <i class="fa-solid fa-file-pdf" style="color: #fde68a;"></i> <span>Anthology PDF</span>
      </a>
      <a href="${isBookletPdf ? resolvePdfUrl(bookletUrl) : bookletUrl}" target="_blank" rel="noopener noreferrer" class="btn" style="background: rgba(255,255,255,0.12); color: #ffffff; border: 1px solid rgba(255,255,255,0.25); font-weight: 700; font-size: 0.8rem; padding: 6px 11px; border-radius: 6px; display: inline-flex; align-items: center; gap: 6px; text-decoration: none; white-space: nowrap;">
        <i class="fa-solid ${isBookletPdf ? 'fa-file-pdf' : 'fa-book-open'}" style="color: ${isBookletPdf ? '#f87171' : '#38bdf8'};"></i> <span>${bookletLabel}</span>
      </a>
    </div>
  `;
  outerWrapper.appendChild(masthead);

  const mastheadQrBtn = masthead.querySelector('#btn-masthead-qr-share');
  if (mastheadQrBtn) {
    mastheadQrBtn.onclick = () => {
      openReadingShareModal(unitId, activeIndex, activeReading ? activeReading.book_title : '');
    };
  }

  const mastheadAnthologyBtn = masthead.querySelector('#btn-masthead-anthology-pdf');
  if (mastheadAnthologyBtn) {
    mastheadAnthologyBtn.onclick = (ev) => {
      const htmlPath = `/units/${unitId}/literary_companion.html`;
      const pdfPath = resolvePdfUrl(`/pdfs/${unitId}_literary_companion.pdf`);
      if (typeof window !== 'undefined' && typeof window.openCurricularPillar === 'function') {
        ev.preventDefault();
        window.openCurricularPillar(
          htmlPath,
          'Literary Companion Anthology',
          pdfPath,
          'OPTIONAL ANTHOLOGY'
        );
      }
    };
  }

  const buildShortTabTopic = (data, idx) => {
    const lessonIdx = typeof data.lesson_index === 'number' ? data.lesson_index : idx;
    const matchedLesson = globalState?.unitData?.lessons?.[lessonIdx];
    let raw = String(data.short_tab_title || matchedLesson?.title || data.book_title || '').trim();
    raw = raw
      .replace(/^\d+\.\s*/, '')
      .replace(/^(?:Enquiry|Lesson|Stage)\s*\d+\s*[:\-–—.]\s*/i, '')
      .replace(/\s*\([^)]*\)\s*/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (raw.length > 26 && raw.includes(':')) {
      const firstSeg = raw.split(':')[0].trim();
      if (firstSeg.length >= 6 && firstSeg.length <= 28) raw = firstSeg;
    }
    if (raw.length > 28) {
      raw = raw.slice(0, 26).replace(/[\s,:;–—-]+$/, '') + '…';
    }
    return raw || `Enquiry ${idx + 1}`;
  };

  const tabBar = document.createElement('div');
  tabBar.className = 'reading-tab-bar';
  tabBar.style.cssText = 'display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 10px;';

  const mobileSelectWrap = document.createElement('div');
  mobileSelectWrap.className = 'reading-mobile-select-wrap';
  const mobileLabel = document.createElement('label');
  mobileLabel.setAttribute('for', 'reading-mobile-enquiry-select');
  mobileLabel.style.cssText =
    'font-size: 0.78rem; font-weight: 800; color: #1e3a8a; white-space: nowrap; display: inline-flex; align-items: center; gap: 6px;';
  mobileLabel.innerHTML = '<i class="fa-solid fa-book-bookmark" style="color: #2563eb;"></i><span>Enquiry:</span>';

  const mobileSelect = document.createElement('select');
  mobileSelect.id = 'reading-mobile-enquiry-select';
  mobileSelect.style.cssText =
    'flex: 1; min-width: 0; font-size: 0.85rem; font-weight: 700; color: #0f172a; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 6px; padding: 6px 8px; outline: none;';

  function switchActiveReading(newIndex) {
    const data = guidedReadingData[newIndex];
    if (!data) return;
    cancelReadingSpeech();
    activeIndex = newIndex;
    activeReading = data;

    Array.from(tabBar.children).forEach((c, idx) => {
      const isCurrent = idx === newIndex;
      c.style.background = isCurrent ? '#1e3a8a' : '#ffffff';
      c.style.color = isCurrent ? '#ffffff' : '#334155';
      c.style.borderColor = isCurrent ? '#1e3a8a' : '#cbd5e1';
      c.style.boxShadow = isCurrent ? '0 2px 6px rgba(30,58,138,0.22)' : 'none';
      const icon = c.querySelector('i');
      if (icon) icon.style.color = isCurrent ? '#93c5fd' : '#64748b';
    });

    if (mobileSelect.value !== String(newIndex)) {
      mobileSelect.value = String(newIndex);
    }

    renderReadingContent(contentDiv, data);

    if (typeof document !== 'undefined' && data) {
      document.title = buildCleanReadingPageTitle(data);
    }
    if (typeof window !== 'undefined' && window.history && window.history.replaceState) {
      const cleanReadPath = getCleanPathForReading(unitId, data, newIndex, guidedReadingData);
      if (cleanReadPath) {
        window.history.replaceState(
          { hhNav: true, view: 'reading', unit: unitId, unitId, lesson: newIndex, lessonIndex: newIndex },
          '',
          cleanReadPath,
        );
      } else {
        const url = new URL(window.location);
        url.searchParams.set('view', 'reading');
        url.searchParams.set('unit', unitId);
        url.searchParams.set('lesson', String(newIndex + 1));
        window.history.replaceState({ view: 'reading', unit: unitId, lesson: newIndex }, '', url);
      }
    }
  }

  guidedReadingData.forEach((data, i) => {
    const isSelected = i === activeIndex;
    const num = typeof data.lesson_index === 'number' ? data.lesson_index + 1 : i + 1;
    const shortTopic = buildShortTabTopic(data, i);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.title = `Enquiry ${num}: ${data.book_title || shortTopic}`;
    btn.style.cssText = `
      padding: 6px 11px;
      font-size: 0.8rem;
      font-weight: 700;
      border-radius: 7px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      white-space: nowrap;
      transition: all 0.16s ease;
      ${
        isSelected
          ? 'background: #1e3a8a; color: #ffffff; border: 1.5px solid #1e3a8a; box-shadow: 0 2px 6px rgba(30,58,138,0.22);'
          : 'background: #ffffff; color: #334155; border: 1.5px solid #cbd5e1;'
      }
    `;
    btn.innerHTML = `<i class="fa-solid fa-book-bookmark" style="font-size: 0.74rem; ${isSelected ? 'color: #93c5fd;' : 'color: #64748b;'}"></i> <span>${num}. ${shortTopic}</span>`;
    btn.onclick = () => switchActiveReading(i);
    tabBar.appendChild(btn);

    const opt = document.createElement('option');
    opt.value = String(i);
    opt.textContent = `Enquiry ${num}: ${shortTopic}`;
    if (isSelected) opt.selected = true;
    mobileSelect.appendChild(opt);
  });

  mobileSelect.onchange = (e) => {
    const idx = parseInt(e.target.value, 10);
    if (!isNaN(idx)) switchActiveReading(idx);
  };
  mobileSelectWrap.appendChild(mobileLabel);
  mobileSelectWrap.appendChild(mobileSelect);

  outerWrapper.appendChild(tabBar);
  outerWrapper.appendChild(mobileSelectWrap);

  const contentDiv = document.createElement('div');
  contentDiv.id = 'reading-content-target';
  outerWrapper.appendChild(contentDiv);

  container.innerHTML = '';
  container.appendChild(outerWrapper);

  renderReadingContent(contentDiv, activeReading);

  async function renderReadingContent(target, readingData) {
    const editorialAll = await loadLiteraryEditorialJson();
    const unitEditorial = editorialAll && editorialAll[unitId] ? editorialAll[unitId] : null;
    const rawExtract = readingData.extract || '';
    const bodyExtractOnly = rawExtract
      .replace(/<div class="reading-glossary"[\s\S]*?<\/div>/gi, '')
      .replace(/<div style="background: #f8fafc;[\s\S]*?<\/div>/gi, '')
      .trim();

    const cleanText = normalizeInlineMarkdown(bodyExtractOnly)
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    const noun = resolvePassageNoun(readingData);
    const glossaryItems = extractGlossaryItems(rawExtract, readingData.vocabVault);
    const wordWhispersHtml = renderWordWhispersRailHTML(glossaryItems);

    const resolvedStudioReadingUrl =
      readingData.studio_audio ||
      (String(readingData.audio_file || '').startsWith('/audio/reading/')
        ? readingData.audio_file
        : '');
    const resolvedStudioReadingLabel =
      readingData.studio_voice_label || 'Studio Cast Narration';

    const prov = resolveProvenancePresentation(readingData);
    const provNote = readingData.provenance_note || prov.defaultNote;
    const recordSubtype = cleanDeduplicatedSubtype(readingData.source_type_label, prov.pillLabel);
    const lessonIdx = typeof readingData.lesson_index === 'number' ? readingData.lesson_index : activeIndex;
    const storyNum = lessonIdx + 1;
    const totalStories = guidedReadingData.length;
    const storyEd = Array.isArray(unitEditorial?.stories) ? unitEditorial.stories[lessonIdx] || {} : {};
    const sceneLead = storyEd.sceneLead || '';
    const displayCredit = storyEd.printCredit || readingData.author;
    const enquiryLabel = readingData.lesson_label || `Enquiry ${storyNum}`;
    const resolvedCoverUrl = getAssetUrl(readingData.cover_image);
    const parentQuestions = Array.isArray(readingData.parent_discussion)
      ? readingData.parent_discussion
      : [];

    const comfort = loadComfortPrefs();
    const readWordCount = cleanText ? cleanText.split(/\s+/).filter(Boolean).length : 0;
    const estReadMins = Math.max(1, Math.round(readWordCount / 130));
    const hasPlainEnglish =
      typeof readingData.plain_english === 'string' && readingData.plain_english.trim().length > 20;
    const plainEnglishText = hasPlainEnglish ? readingData.plain_english.trim() : '';
    const readModeLabels = {
      aloud: isUpperKs3 ? 'Read Aloud' : 'Parent Reads Aloud',
      listen: 'Listen Together',
      shared: isUpperKs3 ? 'Shared Read' : 'Take Turns',
    };
    const buildModeHelperHTML = (mode, swapped) => {
      if (mode === 'listen') {
        return `<span><i class="fa-solid fa-headphones" style="margin-right: 6px;"></i><strong>Listen Together:</strong> Press <strong>Listen Aloud</strong> (or tap any sentence) to follow along with the UK narrator.</span>`;
      }
      if (mode === 'shared') {
        const whoStarts = isUpperKs3
          ? swapped
            ? 'Reader B starts'
            : 'Reader A starts'
          : swapped
            ? 'Child starts'
            : 'Adult starts';
        return `
          <span><i class="fa-solid fa-people-arrows" style="margin-right: 6px;"></i><strong>${readModeLabels.shared} (${whoStarts}):</strong> Alternate blocks below—blue and green bars show whose turn it is.</span>
          <button type="button" id="btn-swap-turns" style="background: #ffffff; color: #065f46; border: 1px solid #34d399; border-radius: 6px; padding: 3px 10px; font-size: 0.74rem; font-weight: 800; cursor: pointer; display: inline-flex; align-items: center; gap: 5px;">
            <i class="fa-solid fa-arrows-rotate"></i> <span>Swap who starts</span>
          </button>
        `;
      }
      return `<span><i class="fa-solid fa-book-open-reader" style="margin-right: 6px;"></i><strong>${readModeLabels.aloud}:</strong> Dive right into the ${noun.lower}—check <strong>Word Whispers</strong> in the margin if any term looks unfamiliar.</span>`;
    };
    const homeworkUrl = buildCleanHomeworkUrl(unitId, lessonIdx, readingData);
    let inlinePrintQr = '';
    try {
      inlinePrintQr = await QRCode.toDataURL(homeworkUrl, {
        width: 110,
        margin: 1,
        color: { dark: '#000000', light: '#ffffff' },
      });
    } catch (_) {}

    const guideBtnLabel = isUpperKs3 ? 'Answer Guide' : 'Parent Answer Guide';
    const showAllGuidesLabel = isUpperKs3 ? 'Show All Answer Guides' : 'Show All Parent Guides';

    target.innerHTML = `
      <div class="guided-reading-card">

        <!-- 1-Sheet Offline Print Header (Hidden on Screen, Shown Only on @media print) -->
        <div class="print-only-homework-header">
          <div>
            <div style="font-size: 8.5pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.8px;">
              HistoryStep • ${enquiryLabel} Literary Companion
            </div>
            <div style="font-size: 9pt; margin-top: 2px;">
              Pupil Name: ____________________________ &nbsp;&nbsp; Class: __________
            </div>
          </div>
          ${
            inlinePrintQr
              ? `<div style="display: flex; align-items: center; gap: 8px; text-align: right;">
                  <div style="font-size: 7.5pt; line-height: 1.25; max-width: 135px;">
                    <strong>Scan for UK Audio &amp; Answer Guide:</strong><br>${homeworkUrl.replace(/^https?:\/\//, '')}
                  </div>
                  <img src="${inlinePrintQr}" alt="Audio QR" style="width: 54px; height: 54px; display: block;">
                </div>`
              : ''
          }
        </div>

        <!-- Clean v3 Magazine Story Header (Reading First) -->
        <div class="reading-v3-header">
          <div class="reading-v3-kicker-row">
            <div style="display: flex; align-items: center; gap: 7px; flex-wrap: wrap;">
              <span style="font-size: 0.72rem; font-weight: 900; text-transform: uppercase; letter-spacing: 0.06em; background: #1e3a8a; color: #ffffff; padding: 2px 8px; border-radius: 4px;">
                Story ${storyNum} of ${totalStories}
              </span>
              <span style="font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; background: ${prov.bg}; color: ${prov.color}; padding: 2px 9px; border-radius: 5px; border: 1px solid ${prov.border}; display: inline-flex; align-items: center; gap: 5px;">
                <i class="${prov.icon}"></i> <span>${prov.pillLabel}</span>
              </span>
              ${
                recordSubtype
                  ? `<span class="no-print-reading" style="font-size: 0.72rem; font-weight: 700; color: #475569; background: #f1f5f9; border: 1px solid #cbd5e1; padding: 2px 8px; border-radius: 5px;">
                      ${recordSubtype}
                    </span>`
                  : ''
              }
            </div>
            <span class="no-print-reading" style="font-size: 0.73rem; font-weight: 800; color: #1d4ed8; background: #eff6ff; border: 1px solid #bfdbfe; padding: 2px 9px; border-radius: 999px; white-space: nowrap;">
              ~${estReadMins} min read aloud
            </span>
          </div>

          <h2 class="reading-book-title">${readingData.book_title}</h2>

          <div style="font-size: 0.85rem; font-weight: 700; color: #1e3a8a;">
            ${displayCredit}
          </div>

          ${
            sceneLead
              ? `<p class="reading-v3-lead">${sceneLead}</p>`
              : ''
          }

          ${
            unitEditorial?.eraSceneSetter
              ? `<details class="reading-era-opener no-print-reading">
                  <summary>
                    <span style="display:inline-flex;align-items:center;gap:6px;">
                      <i class="fa-solid fa-sparkles"></i>
                      <span>Step Into This Issue &middot; Featured Quote &amp; Era Context</span>
                    </span>
                    <i class="fa-solid fa-chevron-down era-opener-chevron" style="font-size:0.72rem;transition:transform 0.15s ease;"></i>
                  </summary>
                  <div style="margin-top:8px;padding-top:8px;border-top:1px dashed #fcd34d;font-size:0.84rem;line-height:1.48;color:#1e293b;">
                    ${
                      unitEditorial.coverPullQuote
                        ? `<blockquote style="margin:0 0 6px 0;padding:5px 10px;background:#ffffff;border-left:3.5px solid #d97706;border-radius:0 6px 6px 0;font-family:'Lora',Georgia,serif;font-style:italic;color:#0f172a;">${unitEditorial.coverPullQuote} <span style="font-family:'Inter',sans-serif;font-style:normal;font-size:0.74rem;font-weight:700;color:#92400e;">&mdash; ${unitEditorial.coverPullAttribution || ''}</span></blockquote>`
                        : ''
                    }
                    <div>${unitEditorial.eraSceneSetter}</div>
                  </div>
                </details>`
              : ''
          }
        </div>

        <!-- Main Reading Body (Prose + Margin Rail Directly Above the Fold) -->
        <div class="reading-extract-section">

          <!-- Sticky Docked Audio Player -->
          <div class="audio-docked-bar${comfort.readMode === 'listen' ? ' audio-bar-emphasized' : ''}">
            <div style="display: flex; align-items: center; gap: 7px; flex-wrap: wrap;">
              <button type="button" id="btn-read-aloud-play" class="btn btn-primary" style="padding: 7px 14px; font-size: 0.86rem; font-weight: 800; background: #2563eb; color: #ffffff; border: 1.5px solid #3b82f6; border-radius: 6px; display: inline-flex; align-items: center; gap: 7px; cursor: pointer; white-space: nowrap; box-shadow: 0 2px 6px rgba(37,99,235,0.35);">
                <i class="fa-solid fa-play" id="play-icon"></i> <span id="play-btn-text">Listen Aloud</span>
              </button>
              <button type="button" id="btn-read-aloud-stop" class="btn btn-secondary" style="display: none; padding: 7px 11px; font-size: 0.82rem; font-weight: 700; background: rgba(255,255,255,0.12); color: #e2e8f0; border: 1px solid rgba(255,255,255,0.2); border-radius: 6px; align-items: center; gap: 5px; cursor: pointer; white-space: nowrap;">
                <i class="fa-solid fa-stop"></i> <span>Stop</span>
              </button>

              <div class="reading-speed-group" style="display: inline-flex; background: rgba(0,0,0,0.3); border: 1px solid #334155; border-radius: 6px; padding: 2px; gap: 2px;">
                <button type="button" class="speed-pill" data-rate="0.85" style="padding: 4px 8px; font-size: 0.74rem; font-weight: 700; border-radius: 4px; border: none; cursor: pointer; background: transparent; color: #94a3b8;">0.85x</button>
                <button type="button" class="speed-pill active-speed" data-rate="1.0" style="padding: 4px 8px; font-size: 0.74rem; font-weight: 700; border-radius: 4px; border: none; cursor: pointer; background: #3b82f6; color: #ffffff;">1.0x</button>
                <button type="button" class="speed-pill" data-rate="1.15" style="padding: 4px 8px; font-size: 0.74rem; font-weight: 700; border-radius: 4px; border: none; cursor: pointer; background: transparent; color: #94a3b8;">1.15x</button>
              </div>
              <span class="no-print-reading" style="font-size: 0.72rem; color: #94a3b8; font-weight: 600;">
                Tap any sentence to play from there
              </span>
            </div>

            <div style="display: flex; align-items: center; gap: 7px; flex-wrap: wrap;">
              <i class="fa-solid fa-microphone-lines" style="color: #f59e0b; font-size: 0.78rem;" aria-hidden="true"></i>
              <span id="speech-status-indicator" style="font-size: 0.75rem; color: #bae6fd; font-weight: 600;">
                ${resolvedStudioReadingLabel}
              </span>
              <span id="reading-voice-name-label" style="display: none;">${resolvedStudioReadingLabel}</span>
            </div>
          </div>

          <!-- Slim Unified Mode & Comfort Strip -->
          <div class="reading-v3-controls-bar no-print-reading">
            <div style="display: flex; align-items: center; gap: 7px; flex-wrap: wrap;">
              <div class="reading-mode-segmented" role="group" aria-label="Reading mode">
                <button type="button" class="reading-mode-btn${comfort.readMode === 'aloud' ? ' is-active' : ''}" data-read-mode="aloud">
                  <i class="fa-solid fa-book-open-reader"></i> <span>${readModeLabels.aloud}</span>
                </button>
                <button type="button" class="reading-mode-btn${comfort.readMode === 'listen' ? ' is-active' : ''}" data-read-mode="listen">
                  <i class="fa-solid fa-headphones"></i> <span>${readModeLabels.listen}</span>
                </button>
                <button type="button" class="reading-mode-btn${comfort.readMode === 'shared' ? ' is-active' : ''}" data-read-mode="shared">
                  <i class="fa-solid fa-people-arrows"></i> <span>${readModeLabels.shared}</span>
                </button>
              </div>
              ${
                hasPlainEnglish
                  ? `<button type="button" id="btn-toggle-plain-english" class="reading-plain-toggle-btn" aria-pressed="false">
                      <i class="fa-solid fa-language"></i> <span id="plain-english-btn-label">Plain English Alongside</span>
                    </button>`
                  : ''
              }
            </div>

            <div class="reading-comfort-toolbar" style="display: flex; gap: 5px; flex-wrap: wrap; align-items: center;">
              <div style="display: inline-flex; align-items: center; background: #f1f5f9; border: 1px solid #cbd5e1; border-radius: 6px; padding: 2px; gap: 2px;">
                <button type="button" class="comfort-tint-btn" data-tint="white" style="padding: 3px 7px; font-size: 0.72rem; font-weight: 700; border-radius: 4px; cursor: pointer; background: #ffffff; color: #0f172a; border: ${comfort.tint === 'white' ? '1.5px solid #2563eb' : '1px solid transparent'};">White</button>
                <button type="button" class="comfort-tint-btn" data-tint="cream" style="padding: 3px 7px; font-size: 0.72rem; font-weight: 700; border-radius: 4px; cursor: pointer; background: #fdfaf3; color: #78350f; border: ${comfort.tint === 'cream' ? '1.5px solid #2563eb' : '1px solid transparent'};">Cream</button>
                <button type="button" class="comfort-tint-btn" data-tint="sage" style="padding: 3px 7px; font-size: 0.72rem; font-weight: 700; border-radius: 4px; cursor: pointer; background: #e6f2e8; color: #14532d; border: ${comfort.tint === 'sage' ? '1.5px solid #2563eb' : '1px solid transparent'};">Sage</button>
              </div>
              <div style="display: inline-flex; align-items: center; background: #f1f5f9; border: 1px solid #cbd5e1; border-radius: 6px; padding: 2px; gap: 2px;">
                <button type="button" class="comfort-font-opt" data-font="serif" style="padding: 3px 7px; font-size: 0.72rem; font-weight: 700; border-radius: 4px; border: none; cursor: pointer; background: ${comfort.font === 'serif' ? '#1e3a8a' : 'transparent'}; color: ${comfort.font === 'serif' ? '#ffffff' : '#475569'};">Serif</button>
                <button type="button" class="comfort-font-opt" data-font="sans" style="padding: 3px 7px; font-size: 0.72rem; font-weight: 700; border-radius: 4px; border: none; cursor: pointer; background: ${comfort.font === 'sans' ? '#1e3a8a' : 'transparent'}; color: ${comfort.font === 'sans' ? '#ffffff' : '#475569'};">Sans</button>
              </div>
              <button type="button" id="btn-comfort-size" style="padding: 4px 8px; font-size: 0.73rem; font-weight: 800; background: ${comfort.size === 'large' ? '#1e3a8a' : '#ffffff'}; color: ${comfort.size === 'large' ? '#ffffff' : '#1e293b'}; border: 1px solid ${comfort.size === 'large' ? '#1e3a8a' : '#cbd5e1'}; border-radius: 6px; cursor: pointer;" title="Toggle Larger Reading Text">
                A+
              </button>
              <button type="button" id="btn-print-single-sheet" class="btn hide-print-on-phone" style="padding: 4px 8px; font-size: 0.73rem; font-weight: 700; background: #ffffff; color: #334155; border: 1px solid #cbd5e1; border-radius: 6px; cursor: pointer; display: inline-flex; align-items: center; gap: 5px;" title="Print onto 1 A4 sheet for offline homework">
                <i class="fa-solid fa-print"></i> <span>Print A4</span>
              </button>
              <button type="button" id="btn-copy-reading-text" class="btn" style="padding: 4px 8px; font-size: 0.73rem; font-weight: 700; background: #ffffff; color: #475569; border: 1px solid #cbd5e1; border-radius: 6px; cursor: pointer; display: inline-flex; align-items: center; gap: 5px;">
                <i class="fa-solid fa-copy"></i> <span>Copy</span>
              </button>
            </div>
          </div>

          <div id="reading-mode-helper" class="reading-mode-helper no-print-reading${comfort.readMode === 'shared' ? ' is-shared-helper' : ''}" style="${comfort.readMode === 'aloud' ? 'display:none;' : ''}">
            ${buildModeHelperHTML(comfort.readMode, comfort.turnsSwapped)}
          </div>

          <!-- Two-Zone v3 Magazine Reading Spread (Left: Warm Lora Reading Sheet + Context · Right: Visual + Word Whispers) -->
          <div id="reading-v3-spread" class="reading-v3-spread">

            <div id="reading-main-col" class="reading-main-col${comfort.size === 'large' ? ' is-wide' : ''}" style="min-width: 0; display: flex; flex-direction: column; gap: 12px;">
              <div id="extract-comfort-sheet" class="reading-extract-sheet ${isUpperKs3 ? 'is-upper-ks3 ' : ''}${comfort.readMode === 'shared' ? 'mode-shared ' : ''}${comfort.turnsSwapped ? 'turns-swapped ' : ''}${comfort.size === 'large' ? 'sheet-wide ' : ''}${comfort.tint === 'cream' ? 'tint-cream' : comfort.tint === 'sage' ? 'tint-sage' : ''}">
                <div class="reading-extract-columns">
                  <div>
                    <div class="reading-col-pill no-print-reading">
                      <span style="font-size: 0.72rem; font-weight: 900; text-transform: uppercase; letter-spacing: 0.6px; color: #1e3a8a; background: #dbeafe; padding: 2px 9px; border-radius: 999px;">
                        Original Text
                      </span>
                    </div>
                    <div id="extract-body-container" class="reading-extract-body ${comfort.font === 'sans' ? 'font-sans' : ''} ${comfort.size === 'large' ? 'size-large' : ''}">
                      ${formatExtractBlocksHTML(bodyExtractOnly)}
                    </div>
                  </div>
                  ${
                    hasPlainEnglish
                      ? `<div id="extract-plain-english-panel" class="no-print-reading">
                          <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; margin-bottom: 12px; padding-bottom: 8px; border-bottom: 1.5px solid #cbd5e1;">
                            <span style="font-size: 0.72rem; font-weight: 900; text-transform: uppercase; letter-spacing: 0.6px; color: #3730a3; background: #e0e7ff; padding: 2px 9px; border-radius: 999px;">
                              Plain English Meaning
                            </span>
                          </div>
                          <div id="extract-plain-english-body" class="reading-extract-body ${comfort.font === 'sans' ? 'font-sans' : ''} ${comfort.size === 'large' ? 'size-large' : ''}">
                            ${formatExtractBlocksHTML(plainEnglishText)}
                          </div>
                        </div>`
                      : ''
                  }
                </div>
              </div>

              ${
                readingData.author_context || provNote
                  ? `<details class="reading-provenance-drawer no-print-reading">
                      <summary>
                        <span><i class="fa-solid fa-scroll" style="margin-right: 5px; color: #2563eb;"></i>Historical Context &amp; Provenance</span>
                        <i class="fa-solid fa-chevron-down prov-chevron" style="font-size: 0.7rem; color: #64748b; transition: transform 0.15s ease;"></i>
                      </summary>
                      <div style="margin-top: 7px; padding-top: 7px; border-top: 1px dashed #cbd5e1; line-height: 1.46;">
                        ${readingData.author_context ? `<p style="margin: 0 0 6px 0;">${readingData.author_context}</p>` : ''}
                        <div style="font-size: 0.75rem; color: #475569;"><strong style="color:${prov.color};">Source Note:</strong> ${provNote}</div>
                      </div>
                    </details>`
                  : ''
              }
            </div>

            <aside class="reading-margin-rail">
              <div>
                <div class="reading-hero-cover-frame" data-action="open-modal" data-src="${resolvedCoverUrl}" title="Click to enlarge historical visual">
                  <img src="${resolvedCoverUrl}" alt="${String(readingData.book_title || '').replace(/"/g, '&quot;')}" data-action="open-modal" data-src="${resolvedCoverUrl}">
                  <span class="reading-zoom-chip no-print-reading">
                    <i class="fa-solid fa-magnifying-glass-plus"></i> <span>Enlarge</span>
                  </span>
                </div>
                ${
                  readingData.cover_caption
                    ? `<div style="margin-top: 6px; font-size: 0.74rem; color: #475569; line-height: 1.38;">${readingData.cover_caption}</div>`
                    : ''
                }
              </div>

              ${wordWhispersHtml}
            </aside>

          </div>

          <!-- Discussion Prompts: After You Read · Spark a Chat -->
          <div class="reading-discussion-card" style="margin-top: 24px; background: #ffffff; border: 2px solid #bfdbfe; border-left: 5px solid #1e40af; border-radius: 10px; padding: 18px 20px; box-shadow: 0 2px 8px rgba(0,0,0,0.04);">
            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; flex-wrap: wrap; gap: 10px;">
              <div style="display: flex; align-items: center; gap: 10px;">
                <div style="width: 28px; height: 28px; border-radius: 50%; background: #1e40af; color: #ffffff; display: flex; align-items: center; justify-content: center; font-size: 0.82rem; font-weight: 900; flex-shrink: 0;">
                  <i class="fa-solid fa-comments"></i>
                </div>
                <div>
                  <h3 style="margin: 0; font-size: 1.04rem; font-weight: 800; color: #0f172a;">
                    ${isUpperKs3 ? 'After You Read · Spark a Chat &amp; Reflection' : 'After You Read · 3-Minute Spark a Chat'}
                  </h3>
                  <div class="no-print-reading" style="font-size: 0.8rem; color: #475569;">
                    ${
                      isUpperKs3
                        ? `Discuss at home or answer aloud solo—tap each green ${guideBtnLabel} to check key historical points`
                        : `Ask these ${parentQuestions.length || 3} questions in everyday conversation—tap each green ${guideBtnLabel} for what to listen for`
                    }
                  </div>
                </div>
              </div>
              ${
                parentQuestions.length > 0
                  ? `<button type="button" id="btn-toggle-all-parent-guides" class="no-print-reading" style="font-size: 0.77rem; font-weight: 800; background: #f0fdf4; color: #166534; border: 1.5px solid #86efac; padding: 5px 11px; border-radius: 6px; cursor: pointer; display: inline-flex; align-items: center; gap: 6px;">
                      <i class="fa-solid fa-eye"></i> <span id="toggle-all-guides-label">${showAllGuidesLabel}</span>
                    </button>`
                  : ''
              }
            </div>

            ${
              parentQuestions.length > 0
                ? `
              <div style="display: flex; flex-direction: column; gap: 10px;">
                ${parentQuestions
                  .map(
                    (item, idx) => `
                  <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px 14px;">
                    <div style="display: flex; align-items: flex-start; gap: 10px; font-weight: 700; font-size: 0.94rem; color: #0f172a; line-height: 1.44;">
                      <span style="background: #1e3a8a; color: #ffffff; width: 22px; height: 22px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 0.73rem; flex-shrink: 0; margin-top: 1px;">${idx + 1}</span>
                      <span>${item.question}</span>
                    </div>
                    <details class="parent-guide-details" style="background: #f0fdf4; border: 1px solid #86efac; border-radius: 6px; padding: 7px 11px; margin-top: 8px; margin-left: 32px; cursor: pointer;">
                      <summary style="font-size: 0.79rem; font-weight: 800; color: #166534; display: flex; align-items: center; justify-content: space-between; gap: 8px; outline: none; user-select: none;">
                        <span style="display: inline-flex; align-items: center; gap: 6px;">
                          <i class="fa-solid fa-lightbulb" style="color: #16a34a;"></i>
                          <span>${guideBtnLabel} (Tap to check key ideas)</span>
                        </span>
                        <i class="fa-solid fa-chevron-down guide-chevron" style="font-size: 0.72rem; transition: transform 0.15s ease;"></i>
                      </summary>
                      <div style="font-size: 0.87rem; color: #14532d; line-height: 1.46; margin-top: 6px; padding-top: 6px; border-top: 1px dashed #bbf7d0;">
                        ${item.answer}
                      </div>
                    </details>
                  </div>
                `
                  )
                  .join('')}
              </div>
            `
                : `
              <div style="font-size: 0.94rem; color: #1e293b; line-height: 1.55;">
                ${readingData.hinge_question || 'Discuss the central historical question raised in this passage.'}
              </div>
            `
            }

            <div class="print-only-parent-signoff">
              <span>[ &nbsp; ] Read aloud &amp; discussed the 3 questions</span>
              <span>Parent / Carer Initials: __________________ &nbsp;&nbsp; Date: ____________</span>
            </div>
          </div>

          <!-- 60-Second Interactive 2x2 A/B/C/D Check -->
          ${renderStoryCheckHTML(readingData.story_check, unitId, lessonIdx, noun)}

          <!-- Optional Collapsed Stretch & Library Recommendations -->
          ${renderGoFurtherDrawerHTML(readingData, unitId, isUpperKs3)}

          <!-- Optional Lesson Quiz Bar -->
          ${(() => {
            const lessonsArr =
              (globalState.unitData && globalState.unitData.lessons) ||
              (typeof window !== 'undefined' && window.currentUnitData && window.currentUnitData.lessons) ||
              [];
            const targetKey = readingData.lesson_id || lessonIdx;
            let matched = lessonsArr.find((l) => l.id === targetKey);
            if (!matched) matched = lessonsArr[lessonIdx];
            const quizArr = matched ? matched.quiz || matched.quick_quiz || matched.quiz_questions || [] : [];
            const actualCount = quizArr.length || (isKs2Course ? 15 : 20);
            return renderBottomPracticeSectionHTML(readingData, unitId, lessonIdx, actualCount);
          })()}

        </div>

      </div>
    `;

    // Wire Tap-to-Hear Pronunciation Pills in Step 1
    target.querySelectorAll('.vocab-pronounce-btn').forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        speakVocabularyTerm(btn.dataset.speakTerm, btn);
      };
    });

    // Wire Labeled Comfort Controls (Tint, Segmented Font, A+ Size, Print)
    const sheetEl = target.querySelector('#extract-comfort-sheet');
    const bodyEl = target.querySelector('#extract-body-container');
    const plainBodyEl = target.querySelector('#extract-plain-english-body');
    const tintBtns = target.querySelectorAll('.comfort-tint-btn');
    const fontOpts = target.querySelectorAll('.comfort-font-opt');
    const sizeBtn = target.querySelector('#btn-comfort-size');
    const printBtn = target.querySelector('#btn-print-single-sheet');

    // Wire "How Are You Reading Tonight?" Mode Switcher + Swap Turns
    const modeBtns = target.querySelectorAll('.reading-mode-btn');
    const modeHelperEl = target.querySelector('#reading-mode-helper');
    const audioBarEl = target.querySelector('.audio-docked-bar');
    const spreadEl = target.querySelector('#reading-v3-spread');

    const wireSwapTurnsBtn = () => {
      const swapBtn = target.querySelector('#btn-swap-turns');
      if (!swapBtn) return;
      swapBtn.onclick = () => {
        const cur = loadComfortPrefs();
        cur.turnsSwapped = !cur.turnsSwapped;
        saveComfortPrefs(cur);
        if (sheetEl) sheetEl.classList.toggle('turns-swapped', cur.turnsSwapped);
        if (modeHelperEl) {
          modeHelperEl.innerHTML = buildModeHelperHTML(cur.readMode, cur.turnsSwapped);
          wireSwapTurnsBtn();
        }
      };
    };
    wireSwapTurnsBtn();

    modeBtns.forEach((btn) => {
      btn.onclick = () => {
        const nextMode = btn.dataset.readMode || 'aloud';
        const cur = loadComfortPrefs();
        cur.readMode = ['aloud', 'listen', 'shared'].includes(nextMode) ? nextMode : 'aloud';
        saveComfortPrefs(cur);

        modeBtns.forEach((b) => {
          b.classList.toggle('is-active', b.dataset.readMode === cur.readMode);
        });
        if (sheetEl) {
          sheetEl.classList.toggle('mode-shared', cur.readMode === 'shared');
        }
        if (audioBarEl) {
          audioBarEl.classList.toggle('audio-bar-emphasized', cur.readMode === 'listen');
        }
        if (modeHelperEl) {
          modeHelperEl.style.display = cur.readMode === 'aloud' ? 'none' : 'flex';
          modeHelperEl.classList.toggle('is-shared-helper', cur.readMode === 'shared');
          modeHelperEl.innerHTML = buildModeHelperHTML(cur.readMode, cur.turnsSwapped);
          wireSwapTurnsBtn();
        }
      };
    });

    // Wire 1-Tap Plain English Side-by-Side Toggle
    const plainToggleBtn = target.querySelector('#btn-toggle-plain-english');
    const mainColEl = target.querySelector('#reading-main-col');

    if (plainToggleBtn && sheetEl) {
      plainToggleBtn.onclick = () => {
        const isOpen = sheetEl.classList.toggle('plain-english-open');
        if (spreadEl) spreadEl.classList.toggle('is-plain-open', isOpen);
        if (mainColEl) mainColEl.classList.toggle('is-plain-open', isOpen);
        plainToggleBtn.classList.toggle('is-active', isOpen);
        plainToggleBtn.setAttribute('aria-pressed', isOpen ? 'true' : 'false');
        const lbl = plainToggleBtn.querySelector('#plain-english-btn-label');
        if (lbl) lbl.textContent = isOpen ? 'Hide Plain English' : 'Plain English Alongside';
      };
    }

    tintBtns.forEach((btn) => {
      btn.onclick = () => {
        const cur = loadComfortPrefs();
        cur.tint = btn.dataset.tint || 'white';
        saveComfortPrefs(cur);
        if (sheetEl) {
          sheetEl.classList.remove('tint-cream', 'tint-sage');
          if (cur.tint === 'cream') sheetEl.classList.add('tint-cream');
          if (cur.tint === 'sage') sheetEl.classList.add('tint-sage');
        }
        tintBtns.forEach((b) => {
          b.style.border = b.dataset.tint === cur.tint ? '1.5px solid #2563eb' : '1px solid transparent';
        });
      };
    });

    fontOpts.forEach((opt) => {
      opt.onclick = () => {
        const cur = loadComfortPrefs();
        cur.font = opt.dataset.font === 'sans' ? 'sans' : 'serif';
        saveComfortPrefs(cur);
        if (bodyEl) bodyEl.classList.toggle('font-sans', cur.font === 'sans');
        if (plainBodyEl) plainBodyEl.classList.toggle('font-sans', cur.font === 'sans');
        fontOpts.forEach((b) => {
          const active = b.dataset.font === cur.font;
          b.style.background = active ? '#1e3a8a' : 'transparent';
          b.style.color = active ? '#ffffff' : '#475569';
        });
      };
    });

    if (sizeBtn) {
      sizeBtn.onclick = () => {
        const cur = loadComfortPrefs();
        cur.size = cur.size === 'large' ? 'normal' : 'large';
        saveComfortPrefs(cur);
        const isLarge = cur.size === 'large';
        if (bodyEl) bodyEl.classList.toggle('size-large', isLarge);
        if (plainBodyEl) plainBodyEl.classList.toggle('size-large', isLarge);
        if (sheetEl) sheetEl.classList.toggle('sheet-wide', isLarge);
        if (mainColEl) mainColEl.classList.toggle('is-wide', isLarge);
        sizeBtn.style.background = isLarge ? '#1e3a8a' : '#f8fafc';
        sizeBtn.style.color = isLarge ? '#ffffff' : '#1e293b';
        sizeBtn.style.borderColor = isLarge ? '#1e3a8a' : '#cbd5e1';
      };
    }

    if (printBtn) {
      printBtn.onclick = () => { window.print(); };
    }

    // Wire 3-Question 2x2 A/B/C/D Comprehension Check + Bottom Bar Sync + Literary XP Banking
    const storyCard = target.querySelector('.reading-story-check-card');
    if (storyCard) {
      const blocks = Array.from(storyCard.querySelectorAll('.story-mcq-block'));
      const badge = storyCard.querySelector('#story-check-badge');
      const xpPanel = storyCard.querySelector('#story-check-xp-panel');
      const xpActions = storyCard.querySelector('#story-check-xp-actions');
      const bottomBar = target.querySelector('#reading-bottom-bar');
      const bottomIcon = target.querySelector('#bottom-bar-icon-box');
      const bottomHeading = target.querySelector('#bottom-bar-heading');
      const sKey = storyCard.dataset.storageKey;
      const cardUnitId = storyCard.dataset.unitId || unitId;
      const cardLessonIdx = parseInt(storyCard.dataset.lessonIndex || String(lessonIdx), 10);
      let readingXpSubmittedForRender = false;

      const wireXpActionButtons = () => {
        if (!xpActions) return;
        const bankNowBtn = xpActions.querySelector('[data-action="bank-now"]');
        if (bankNowBtn) {
          bankNowBtn.onclick = async () => {
            bankNowBtn.disabled = true;
            bankNowBtn.textContent = 'Saving…';
            const res = await recordLiteraryCompanionXp({
              unitId: cardUnitId,
              lessonIndex: cardLessonIdx,
            });
            refreshXpPanel(res);
          };
        }
      };

      const refreshXpPanel = (statusOverride = null) => {
        if (!xpActions) return;
        xpActions.innerHTML = buildReadingXpActionRowHtml(cardUnitId, cardLessonIdx, statusOverride);
        wireXpActionButtons();
      };

      wireXpActionButtons();

      const checkCompletion = async () => {
        const allCorrect = blocks.every((b) => b.dataset.solved === '1');
        if (allCorrect) {
          if (badge) badge.style.display = 'inline-flex';
          if (xpPanel) xpPanel.style.display = 'block';
          if (bottomBar) {
            bottomBar.style.background = '#f0fdf4';
            bottomBar.style.borderColor = '#86efac';
          }
          if (bottomIcon) {
            bottomIcon.style.background = '#dcfce7';
            bottomIcon.style.borderColor = '#86efac';
            bottomIcon.style.color = '#059669';
            bottomIcon.innerHTML = '<i class="fa-solid fa-circle-check"></i>';
          }
          if (bottomHeading) {
            bottomHeading.textContent = 'All 3 Checks Complete — Great Job!';
          }
          try {
            if (sKey) localStorage.setItem(sKey, '1');
          } catch (_) {}

          if (!readingXpSubmittedForRender) {
            readingXpSubmittedForRender = true;
            const res = await recordLiteraryCompanionXp({
              unitId: cardUnitId,
              lessonIndex: cardLessonIdx,
            });
            refreshXpPanel(res);
          }
        }
      };

      blocks.forEach((block) => {
        const correctIdx = parseInt(block.dataset.correct, 10);
        const fbEl = block.querySelector('.story-mcq-feedback');
        const opts = Array.from(block.querySelectorAll('.story-mcq-opt'));
        opts.forEach((optBtn) => {
          optBtn.onclick = () => {
            const chosen = parseInt(optBtn.dataset.oidx, 10);
            const isRight = chosen === correctIdx;
            opts.forEach((b) => {
              b.style.borderColor = '#cbd5e1';
              b.style.background = '#f8fafc';
              b.style.color = '#1e293b';
              const pill = b.querySelector('.mcq-letter-pill');
              if (pill) {
                pill.style.background = '#e2e8f0';
                pill.style.color = '#334155';
              }
            });
            const activePill = optBtn.querySelector('.mcq-letter-pill');
            if (isRight) {
              block.dataset.solved = '1';
              optBtn.style.borderColor = '#16a34a';
              optBtn.style.background = '#dcfce7';
              optBtn.style.color = '#14532d';
              if (activePill) {
                activePill.style.background = '#16a34a';
                activePill.style.color = '#ffffff';
              }
              if (fbEl) {
                fbEl.style.display = 'block';
                fbEl.style.background = '#f0fdf4';
                fbEl.style.color = '#166534';
                fbEl.textContent = `✓ ${fbEl.dataset.feedback || 'Correct!'}`;
              }
              checkCompletion();
            } else {
              optBtn.style.borderColor = '#dc2626';
              optBtn.style.background = '#fef2f2';
              optBtn.style.color = '#991b1b';
              if (activePill) {
                activePill.style.background = '#dc2626';
                activePill.style.color = '#ffffff';
              }
              if (fbEl) {
                fbEl.style.display = 'block';
                fbEl.style.background = '#fef2f2';
                fbEl.style.color = '#991b1b';
                fbEl.textContent = `Not quite—check the ${noun.lower} above and try another option!`;
              }
            }
          };
        });
      });
    }

    // Wire Show/Hide All Answer Guides toggle
    const toggleAllBtn = target.querySelector('#btn-toggle-all-parent-guides');
    const guideDetailsList = Array.from(target.querySelectorAll('.parent-guide-details'));
    if (toggleAllBtn && guideDetailsList.length > 0) {
      const hideAllLabel = isUpperKs3 ? 'Hide Answer Guides' : 'Hide Parent Guides';
      const updateToggleAllBtn = () => {
        const allOpen = guideDetailsList.every((d) => d.open);
        const label = toggleAllBtn.querySelector('#toggle-all-guides-label');
        const icon = toggleAllBtn.querySelector('i');
        if (label) label.textContent = allOpen ? hideAllLabel : showAllGuidesLabel;
        if (icon) icon.className = allOpen ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye';
      };
      toggleAllBtn.onclick = () => {
        const shouldOpen = !guideDetailsList.every((d) => d.open);
        guideDetailsList.forEach((d) => { d.open = shouldOpen; });
        updateToggleAllBtn();
      };
      guideDetailsList.forEach((d) => d.addEventListener('toggle', updateToggleAllBtn));
    }

    // Wire QR Code Share Modal
    const btnHwQrBottom = target.querySelector(`#btn-hw-qr-bottom-${lessonIdx}`);
    if (btnHwQrBottom) {
      btnHwQrBottom.onclick = () => {
        openReadingShareModal(unitId, lessonIdx, readingData.book_title);
      };
    }

    // Wire Copy Text
    const btnCopy = target.querySelector('#btn-copy-reading-text');
    if (btnCopy) {
      btnCopy.onclick = () => {
        navigator.clipboard.writeText(cleanText).then(() => {
          const original = btnCopy.innerHTML;
          btnCopy.innerHTML =
            '<i class="fa-solid fa-check" style="color: #16a34a;"></i> <span>Copied!</span>';
          setTimeout(() => { btnCopy.innerHTML = original; }, 2000);
        });
      };
    }

    // Wire Speed Selector
    const speedPills = target.querySelectorAll('.speed-pill');
    const updateSpeedPillsUI = () => {
      const curRate = getSpeechRate();
      speedPills.forEach((pill) => {
        const rate = parseFloat(pill.dataset.rate) || 1.0;
        if (Math.abs(rate - curRate) < 0.05) {
          pill.classList.add('active-speed');
          pill.style.background = '#3b82f6';
          pill.style.color = '#ffffff';
        } else {
          pill.classList.remove('active-speed');
          pill.style.background = 'transparent';
          pill.style.color = '#94a3b8';
        }
      });
    };
    updateSpeedPillsUI();
    speedPills.forEach((pill) => {
      pill.onclick = () => {
        setSpeechRate(parseFloat(pill.dataset.rate) || 1.0);
        updateSpeedPillsUI();
      };
    });

    // Wire Play/Stop (Studio narration only)
    const activeVoiceLabel = target.querySelector('#reading-voice-name-label');
    const statusText = target.querySelector('#speech-status-indicator');
    const playBtn = target.querySelector('#btn-read-aloud-play');
    const stopBtn = target.querySelector('#btn-read-aloud-stop');
    const extractContainer = target.querySelector('#extract-body-container');

    if (playBtn && extractContainer) {
      playBtn.onclick = () => {
        readAloudContainer(extractContainer, {
          playBtn,
          stopBtn,
          statusEl: statusText,
          activeVoiceEl: activeVoiceLabel,
          studioAudioUrl: resolvedStudioReadingUrl,
          studioVoiceLabel: resolvedStudioReadingLabel,
        });
      };
    }
    if (stopBtn) {
      stopBtn.onclick = () => {
        cancelReadingSpeech();
      };
    }
  }
}
