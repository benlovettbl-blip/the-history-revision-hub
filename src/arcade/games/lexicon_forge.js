/**
 * Lexicon Forge — Audio-First Speech-to-Print Orthographic Spelling Game
 * (KS2 skin: "Word Builder")
 *
 * Implements the 4-Stage Guidance-Fading Ladder + Stage 5 Spaced Verification,
 * immediate Stage 1 phonics-chunk -> tricky-spot typing transition, pixel-by-pixel
 * Surgical Error Correction, BDA (2023) defaults, rock-solid zero-jump geometry,
 * and Chrome-safe British English Web Speech / Studio MP3 playback.
 */

import './lexicon_forge.css';
import {
  assembleForgeBurst,
  applyWordAttemptResult,
  computeUnitSpagReadiness,
  getCohortConfig,
  getEffectiveWordStage,
  getWordProgressKey,
  loadForgePrefs,
  loadForgeProgress,
  saveForgePrefs,
  saveForgeProgress,
} from './lexicon_forge_engine.js';
import { arcadeAudio, saveArcadePersonalBest } from '../arcade_audio.js';
import { shuffleList } from '../arcade_data_adapter.js';
import { resolveAudioUrl } from '../../engine/assets.js';
import { recordQuestionResult } from '../../storage.js';
import {
  isLabFeedbackAllowed,
  getSentLabVerdict,
  submitLabFeedback,
} from '../../engine/lab_feedback_widget.js';
import { isStaffModeActive } from '../../data/unit_resources_catalog.js';

function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const STAGE_META = {
  1: { name: 'Step 1 · Map & Anchor' },
  2: { name: 'Step 2 · Structural Build' },
  3: { name: 'Step 3 · Tricky-Spot Cloze' },
  4: { name: 'Step 4 · Unassisted Dictation' },
  5: { name: 'Step 5 · Spaced Check' },
};

const WORD_CLASS_LABELS = {
  morphological: 'Word Chunks',
  opaque_proper_noun: 'Sound & Tricky Spot',
  confusable: 'Meaning & Context',
};

const lexiconAudioManifestCache = new Map();
const lexiconAudioManifestInflight = new Map();

function loadUnitLexiconAudioManifest(unitId) {
  if (!unitId || typeof fetch !== 'function') return Promise.resolve(null);
  if (lexiconAudioManifestCache.has(unitId)) {
    return Promise.resolve(lexiconAudioManifestCache.get(unitId));
  }
  if (lexiconAudioManifestInflight.has(unitId)) {
    return lexiconAudioManifestInflight.get(unitId);
  }
  const url = `/data/lexicon_audio/${encodeURIComponent(unitId)}.json`;
  const req = fetch(url, { headers: { Accept: 'application/json' } })
    .then((res) => (res.ok ? res.json() : null))
    .then((json) => {
      const terms = json && json.terms && typeof json.terms === 'object' ? json.terms : null;
      lexiconAudioManifestCache.set(unitId, terms);
      return terms;
    })
    .catch(() => {
      lexiconAudioManifestCache.set(unitId, null);
      return null;
    })
    .finally(() => {
      lexiconAudioManifestInflight.delete(unitId);
    });
  lexiconAudioManifestInflight.set(unitId, req);
  return req;
}

const QUICK_REACTION_PILLS = [
  {
    id: 'helped',
    label: 'Helped my spelling',
    icon: 'fa-circle-check',
    verdict: 'works_well',
    tags: ['helped_my_spelling'],
  },
  {
    id: 'fun',
    label: 'Fun to play',
    icon: 'fa-fire',
    verdict: 'works_well',
    tags: ['fun_to_play'],
  },
  {
    id: 'tricky',
    label: 'A bit tricky',
    icon: 'fa-puzzle-piece',
    verdict: 'needs_tweaks',
    tags: ['too_hard'],
  },
  {
    id: 'confusing',
    label: 'Confusing',
    icon: 'fa-circle-question',
    verdict: 'unclear_what_to_do',
    tags: ['unclear_instructions'],
  },
];

export function mountLexiconForge(stageEl, pools, ctx = {}) {
  const pool = Array.isArray(pools?.lexiconForgePool) ? pools.lexiconForgePool : [];
  if (pool.length === 0) {
    stageEl.innerHTML = `<div class="arcade-empty">No spellable key terms found in this lesson selection. Switch scope to "Full Unit Syllabus".</div>`;
    return () => {};
  }

  const unitId = ctx.unitId || 'unit';
  let prefs = loadForgePrefs();
  let progressMap = loadForgeProgress();
  const cohortCfg = getCohortConfig(unitId);

  function getResolvedStartMode() {
    if (cohortCfg.isKs2) return 'guided';
    if (prefs.startMode === 'guided' || prefs.startMode === 'direct') return prefs.startMode;
    return cohortCfg.defaultStartStage >= 4 ? 'direct' : 'guided';
  }
  let manifestTerms = lexiconAudioManifestCache.has(unitId)
    ? lexiconAudioManifestCache.get(unitId)
    : undefined;
  const manifestPromise =
    manifestTerms === undefined
      ? loadUnitLexiconAudioManifest(unitId).then((terms) => {
          manifestTerms = terms;
          return terms;
        })
      : Promise.resolve(manifestTerms);

  let destroyed = false;
  const activeTimers = new Set();
  const failedVoiceURIs = new Set();
  let activeAudioEl = null;
  let activeUtterance = null;
  let speakingKind = null; // null | 'word' | 'sentence' | 'soundout' | 'def'
  let lastAttemptedKind = null;
  let ttsStatusError = '';
  let synthRunToken = 0;
  let soundOutToken = 0;
  let audioUnlockedByGesture = false;

  // Session state
  let queue = [];
  let initialBurstCount = 0;
  let completedSet = new Set();
  let wordIndex = 0;
  let currentCard = null;
  let viewMode = 'play'; // 'play' | 'summary' | 'wall'

  // Stage-specific interaction state
  let stage1Phase = 'study'; // 'study' | 'build'
  let tileOptions = []; // [{ id, text, isFoil }]
  let selectedTileIds = [];
  let repairState = null;
  let successBanner = null;
  let showSyllableHint = false;
  let cleanStreak = 0;
  let bestCleanStreak = 0;
  let sessionResults = [];
  let liveAnnouncement = '';
  const feedbackCaseId = String(unitId || 'unit')
    .replace(/[^a-zA-Z0-9_.:-]/g, '_')
    .slice(0, 120);
  let feedbackSubmitting = false;
  let feedbackError = '';
  let feedbackSentLabel = '';

  function addTimer(fn, ms) {
    const id = setTimeout(() => {
      activeTimers.delete(id);
      if (!destroyed) fn();
    }, ms);
    activeTimers.add(id);
    return id;
  }

  function clearAllTimers() {
    activeTimers.forEach((id) => clearTimeout(id));
    activeTimers.clear();
  }

  function syncAudioButtonsDom() {
    const wordBtn = stageEl.querySelector('#lf-play-word-btn');
    const sentBtn = stageEl.querySelector('#lf-play-sentence-btn');
    const soundOutBtn = stageEl.querySelector('#lf-sound-out-btn');
    const defBtn = stageEl.querySelector('#lf-play-def-btn');
    const errText = ttsStatusError && !speakingKind ? ttsStatusError : '';
    if (wordBtn) {
      wordBtn.classList.toggle('is-speaking', speakingKind === 'word');
      wordBtn.setAttribute('aria-busy', speakingKind === 'word' ? 'true' : 'false');
      const label = speakingKind === 'word' ? 'Speaking...' : errText && lastAttemptedKind === 'word' ? errText : 'Play Word';
      wordBtn.innerHTML = `<i class="fa-solid fa-volume-high" aria-hidden="true"></i> ${escHtml(label)}`;
    }
    if (sentBtn) {
      sentBtn.classList.toggle('is-speaking', speakingKind === 'sentence');
      sentBtn.setAttribute('aria-busy', speakingKind === 'sentence' ? 'true' : 'false');
      const label = speakingKind === 'sentence' ? 'Speaking...' : errText && lastAttemptedKind === 'sentence' ? errText : 'In Sentence';
      sentBtn.innerHTML = `<i class="fa-solid fa-comment-dots" aria-hidden="true"></i> ${escHtml(label)}`;
    }
    if (soundOutBtn) {
      soundOutBtn.classList.toggle('is-speaking', speakingKind === 'soundout');
      soundOutBtn.setAttribute('aria-busy', speakingKind === 'soundout' ? 'true' : 'false');
      const label = speakingKind === 'soundout' ? 'Sounding...' : errText && lastAttemptedKind === 'soundout' ? errText : 'Sound Out';
      soundOutBtn.innerHTML = `<i class="fa-solid fa-ear-listen" aria-hidden="true"></i> ${escHtml(label)}`;
    }
    if (defBtn) {
      defBtn.classList.toggle('is-speaking', speakingKind === 'def');
      defBtn.setAttribute('aria-busy', speakingKind === 'def' ? 'true' : 'false');
      const label = speakingKind === 'def' ? 'Speaking' : errText && lastAttemptedKind === 'def' ? errText : 'Hear';
      defBtn.innerHTML = `<i class="fa-solid fa-volume-high" aria-hidden="true"></i> ${escHtml(label)}`;
    }
  }

  function stopSpeechAndAudio(preserveSoundOutToken = false) {
    if (!preserveSoundOutToken) soundOutToken += 1;
    synthRunToken += 1;
    let hadActiveSynth = false;
    if (activeAudioEl) {
      try {
        activeAudioEl.pause();
        activeAudioEl.currentTime = 0;
      } catch (_) {}
      activeAudioEl = null;
    }
    activeUtterance = null;
    if (typeof window !== 'undefined') {
      window._lfActiveUtterance = null;
    }
    speakingKind = null;
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      try {
        hadActiveSynth = Boolean(
          window.speechSynthesis.speaking ||
            window.speechSynthesis.pending ||
            window.speechSynthesis.paused,
        );
        if (hadActiveSynth) {
          window.speechSynthesis.cancel();
        }
      } catch (_) {}
    }
    syncAudioButtonsDom();
    return hadActiveSynth;
  }

  function getVoiceCandidates() {
    if (typeof window === 'undefined' || !window.speechSynthesis) return [null];
    const voices = (window.speechSynthesis.getVoices() || []).filter(
      (v) => v && !failedVoiceURIs.has(v.voiceURI),
    );
    const seen = new Set();
    const ordered = [];
    const pushUnique = (list) => {
      for (const v of list) {
        const key = v.voiceURI || `${v.name}|${v.lang}`;
        if (!seen.has(key)) {
          seen.add(key);
          ordered.push(v);
        }
      }
    };

    const isGb = (v) => /^en[-_]GB/i.test(v.lang || '');
    const isEn = (v) => /^en/i.test(v.lang || '');
    const isNatural = (v) => /natural|neural|google|sonia|libby|ryan|serena|daniel|kate/i.test(v.name || '');

    // Tier 1: Local OS en-GB voices (instant, offline-safe, school-firewall-proof)
    pushUnique(voices.filter((v) => v.localService === true && isGb(v) && !/espeak/i.test(v.name || '')));
    // Tier 2: Online/Natural en-GB voices
    pushUnique(voices.filter((v) => isGb(v) && isNatural(v)));
    // Tier 3: Any other en-GB, local English, then any English voice
    pushUnique(voices.filter((v) => isGb(v)));
    pushUnique(voices.filter((v) => v.localService === true && isEn(v) && !/espeak/i.test(v.name || '')));
    pushUnique(voices.filter((v) => isEn(v)));
    // Tier 4: System default voice
    ordered.push(null);
    return ordered;
  }

  const onVoicesChanged = () => {
    getVoiceCandidates();
  };
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    try {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.addEventListener?.('voiceschanged', onVoicesChanged);
    } catch (_) {}
  }

  function speakText(text, { audioUrl = null, rate = null, kind = 'word', preserveSoundOutToken = false, onEnd = null } = {}) {
    if (destroyed) return;
    const hadActiveSynth = stopSpeechAndAudio(preserveSoundOutToken);
    ttsStatusError = '';
    lastAttemptedKind = kind;
    speakingKind = kind;
    syncAudioButtonsDom();

    const resolvedUrl = audioUrl ? resolveAudioUrl(audioUrl) : '';
    if (resolvedUrl && typeof Audio !== 'undefined') {
      try {
        const audio = new Audio(resolvedUrl);
        activeAudioEl = audio;
        audio.onended = () => {
          if (activeAudioEl === audio) activeAudioEl = null;
          speakingKind = null;
          syncAudioButtonsDom();
          if (!destroyed && typeof onEnd === 'function') onEnd();
        };
        audio.onerror = () => {
          if (activeAudioEl === audio) activeAudioEl = null;
          speakViaSynthesis(text, rate, kind, hadActiveSynth, onEnd);
        };
        const playPromise = audio.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => speakViaSynthesis(text, rate, kind, hadActiveSynth, onEnd));
        }
        return;
      } catch (_) {
        // Fallback cleanly to SpeechSynthesis
      }
    }
    speakViaSynthesis(text, rate, kind, hadActiveSynth, onEnd);
  }

  function speakViaSynthesis(text, rate = null, kind = 'word', deferAfterCancel = false, onEnd = null) {
    if (destroyed || typeof window === 'undefined' || !window.speechSynthesis || !text) {
      speakingKind = null;
      syncAudioButtonsDom();
      if (typeof onEnd === 'function') onEnd();
      return;
    }

    const candidates = getVoiceCandidates();
    let candidateIdx = 0;
    const runToken = ++synthRunToken;
    let remainingOnEnd = onEnd;

    const tryCandidate = () => {
      if (destroyed || runToken !== synthRunToken) return;

      if (candidateIdx >= candidates.length) {
        console.warn('[Lexicon Forge TTS] All speech candidates failed for:', text);
        activeUtterance = null;
        window._lfActiveUtterance = null;
        speakingKind = null;
        ttsStatusError = 'No Voice';
        lastAttemptedKind = kind;
        syncAudioButtonsDom();
        addTimer(() => {
          if (ttsStatusError && speakingKind === null) {
            ttsStatusError = '';
            lastAttemptedKind = null;
            syncAudioButtonsDom();
          }
        }, 2200);
        if (typeof remainingOnEnd === 'function') {
          const cb = remainingOnEnd;
          remainingOnEnd = null;
          cb();
        }
        return;
      }

      const voice = candidates[candidateIdx++];
      try {
        const utter = new SpeechSynthesisUtterance(String(text));
        activeUtterance = utter;
        window._lfActiveUtterance = utter;
        speakingKind = kind;

        if (voice) {
          utter.voice = voice;
          utter.lang = voice.lang || 'en-GB';
        } else {
          utter.lang = 'en-GB';
        }
        utter.volume = 1.0;
        utter.pitch = 1.0;
        utter.rate = rate || (cohortCfg.isKs2 ? 0.88 : 0.94);

        let hasStarted = false;
        let settled = false;
        let startupTimer = null;
        let safetyTimer = null;

        const clearWatchdogs = () => {
          if (startupTimer !== null) {
            clearTimeout(startupTimer);
            activeTimers.delete(startupTimer);
            startupTimer = null;
          }
          if (safetyTimer !== null) {
            clearTimeout(safetyTimer);
            activeTimers.delete(safetyTimer);
            safetyTimer = null;
          }
        };

        const finishSpeak = () => {
          if (settled) return;
          settled = true;
          clearWatchdogs();
          if (activeUtterance === utter) activeUtterance = null;
          if (window._lfActiveUtterance === utter) window._lfActiveUtterance = null;
          if (runToken === synthRunToken && speakingKind === kind) {
            speakingKind = null;
            syncAudioButtonsDom();
          }
          if (!destroyed && runToken === synthRunToken && typeof remainingOnEnd === 'function') {
            const cb = remainingOnEnd;
            remainingOnEnd = null;
            cb();
          }
        };

        const failAndFallback = () => {
          if (settled) return;
          settled = true;
          clearWatchdogs();
          if (activeUtterance === utter) activeUtterance = null;
          if (window._lfActiveUtterance === utter) window._lfActiveUtterance = null;
          if (destroyed || runToken !== synthRunToken) return;
          if (voice?.voiceURI) failedVoiceURIs.add(voice.voiceURI);
          try {
            window.speechSynthesis.cancel();
          } catch (_) {}
          addTimer(tryCandidate, 30);
        };

        utter.onstart = () => {
          if (destroyed || runToken !== synthRunToken || activeUtterance !== utter) return;
          hasStarted = true;
          if (startupTimer !== null) {
            clearTimeout(startupTimer);
            activeTimers.delete(startupTimer);
            startupTimer = null;
          }
          safetyTimer = addTimer(() => {
            if (activeUtterance === utter && !settled) finishSpeak();
          }, kind === 'sentence' ? 12000 : 5000);
        };
        utter.onend = finishSpeak;
        utter.onerror = (e) => {
          const errName = String(e?.error || '');
          if (errName === 'canceled' || errName === 'interrupted') {
            finishSpeak();
            return;
          }
          failAndFallback();
        };

        startupTimer = addTimer(() => {
          if (!hasStarted && !settled && runToken === synthRunToken && activeUtterance === utter) {
            failAndFallback();
          }
        }, 900);

        syncAudioButtonsDom();
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
        window.speechSynthesis.speak(utter);
      } catch (_) {
        if (voice?.voiceURI) failedVoiceURIs.add(voice.voiceURI);
        addTimer(tryCandidate, 30);
      }
    };

    if (deferAfterCancel) {
      addTimer(tryCandidate, 35);
    } else {
      tryCandidate();
    }
  }

  function resolveWordAudio(w) {
    if (!w) return {};
    const base = w.audio && typeof w.audio === 'object' ? w.audio : {};
    const low = String(w.term || '').trim().toLowerCase();
    const coreLow = String(w.coreTerm || '').trim().toLowerCase();
    const fromManifest =
      (manifestTerms && (manifestTerms[low] || (coreLow ? manifestTerms[coreLow] : null))) || null;
    if (!fromManifest) return base;
    return {
      word_url: base.word_url || fromManifest.word_url || null,
      slow_url: base.slow_url || fromManifest.slow_url || null,
      sentence_url: base.sentence_url || fromManifest.sentence_url || null,
      def_url: base.def_url || fromManifest.def_url || null,
    };
  }

  function withAudioManifestReady(fn) {
    if (manifestTerms !== undefined) {
      fn();
      return;
    }
    Promise.race([
      manifestPromise,
      new Promise((resolve) => addTimer(resolve, 450)),
    ]).then(() => {
      if (!destroyed) fn();
    });
  }

  function playCurrentWord({ includeSentenceAfter = false } = {}) {
    if (!currentCard?.word) return;
    const w = currentCard.word;
    const spokenSentence = w.context_cloze.replace(/_____/g, w.term);
    withAudioManifestReady(() => {
      if (!currentCard?.word || currentCard.word.id !== w.id) return;
      const audio = resolveWordAudio(w);
      speakText(w.term, {
        audioUrl: audio.word_url || null,
        kind: 'word',
        onEnd: () => {
          if (includeSentenceAfter && !prefs.silentRoom && !destroyed) {
            addTimer(() => {
              if (!currentCard?.word || currentCard.word.id !== w.id) return;
              speakText(spokenSentence, { audioUrl: audio.sentence_url || null, kind: 'sentence' });
            }, 260);
          }
        },
      });
    });
  }

  function playCurrentSentence() {
    if (!currentCard?.word) return;
    const w = currentCard.word;
    const spokenSentence = w.context_cloze.replace(/_____/g, w.term);
    withAudioManifestReady(() => {
      if (!currentCard?.word || currentCard.word.id !== w.id) return;
      const audio = resolveWordAudio(w);
      speakText(spokenSentence, { audioUrl: audio.sentence_url || null, kind: 'sentence' });
    });
  }

  function playDefinitionAloud() {
    if (!currentCard?.word?.definition) return;
    const w = currentCard.word;
    withAudioManifestReady(() => {
      if (!currentCard?.word || currentCard.word.id !== w.id) return;
      const audio = resolveWordAudio(w);
      speakText(w.definition, {
        audioUrl: audio.def_url || null,
        rate: 0.88,
        kind: 'def',
      });
    });
  }

  function playSoundOutSlowly() {
    if (!currentCard?.word) return;
    const w = currentCard.word;
    withAudioManifestReady(() => {
      if (!currentCard?.word || currentCard.word.id !== w.id) return;
      const audio = resolveWordAudio(w);
      if (audio.slow_url) {
        speakText(w.term, {
          audioUrl: audio.slow_url,
          kind: 'soundout',
        });
        return;
      }
      const chunks = (w.chunks || []).map((c) => c.text.replace(/[\-\s]+$/g, '')).filter(Boolean);
      if (chunks.length === 0) {
        playCurrentWord();
        return;
      }
      const token = ++soundOutToken;
      const steps = [
        ...chunks.map((ch) => ({ text: ch, rate: 0.72 })),
        { text: w.term, rate: 0.86 },
      ];
      let stepIdx = 0;
      const runNext = () => {
        if (destroyed || token !== soundOutToken || stepIdx >= steps.length) {
          if (speakingKind === 'soundout') {
            speakingKind = null;
            syncAudioButtonsDom();
          }
          return;
        }
        const step = steps[stepIdx++];
        speakText(step.text, {
          rate: step.rate,
          kind: 'soundout',
          preserveSoundOutToken: true,
          onEnd: () => {
            if (destroyed || token !== soundOutToken) return;
            if (stepIdx < steps.length) {
              addTimer(runNext, 280);
            } else {
              speakingKind = null;
              syncAudioButtonsDom();
            }
          },
        });
      };
      runNext();
    });
  }

  function buildTileBankForCard(word, activeStage) {
    const baseChunks = (word.chunks || []).map((c, idx) => ({
      id: `c_${idx}`,
      text: c.text,
      isFoil: false,
    }));

    if (activeStage === 1) {
      tileOptions = shuffleList(baseChunks);
      if (tileOptions.length >= 2 && tileOptions.map((t) => t.id).join('|') === baseChunks.map((t) => t.id).join('|')) {
        tileOptions = [tileOptions[tileOptions.length - 1], ...tileOptions.slice(0, -1)];
      }
      selectedTileIds = [];
      return;
    }

    let foils = [];
    if (
      cohortCfg.allowFoils &&
      word.word_class !== 'opaque_proper_noun' &&
      Array.isArray(word.chunk_foils) &&
      word.chunk_foils.length > 0
    ) {
      foils = word.chunk_foils.slice(0, cohortCfg.maxFoils).map((f, idx) => ({
        id: `f_${idx}`,
        text: f,
        isFoil: true,
      }));
    }

    tileOptions = shuffleList([...baseChunks, ...foils]);
    selectedTileIds = [];
  }

  function startBurst() {
    const startMode = getResolvedStartMode();
    const chosen = assembleForgeBurst(pool, progressMap, unitId, cohortCfg);
    queue = chosen.map((w) => {
      const rec = progressMap[getWordProgressKey(unitId, w)];
      let stage = getEffectiveWordStage(rec, cohortCfg, startMode);
      if (stage === 2 && (w.chunks?.length || 0) < 2) stage = 3;
      return {
        word: w,
        activeStage: stage,
        inTrickyBeat: false,
        trickyCheckDone: false,
        isRequeued: false,
        retryCount: 0,
        usedHint: false,
        firstTryClean: true,
      };
    });
    initialBurstCount = queue.length;
    completedSet = new Set();
    wordIndex = 0;
    cleanStreak = 0;
    bestCleanStreak = 0;
    sessionResults = [];
    viewMode = 'play';
    loadCardAtCursor();
  }

  function loadCardAtCursor() {
    clearAllTimers();
    stopSpeechAndAudio();
    repairState = null;
    successBanner = null;
    showSyllableHint = false;

    if (wordIndex >= queue.length) {
      finishBurst();
      return;
    }

    currentCard = queue[wordIndex];
    if (currentCard.activeStage === 2 && (currentCard.word.chunks?.length || 0) < 2) {
      currentCard.activeStage = 3;
    }

    stage1Phase = currentCard.activeStage === 1 && !currentCard.inTrickyBeat ? 'study' : 'build';
    if ((currentCard.activeStage === 1 || currentCard.activeStage === 2) && !currentCard.inTrickyBeat) {
      buildTileBankForCard(currentCard.word, currentCard.activeStage);
    } else {
      tileOptions = [];
      selectedTileIds = [];
    }

    liveAnnouncement = `Word ${Math.min(completedSet.size + 1, initialBurstCount)} of ${initialBurstCount}. ${STAGE_META[currentCard.activeStage].name}.`;
    render();

    const canAutoSpeak = audioUnlockedByGesture || Boolean(typeof navigator !== 'undefined' && navigator?.userActivation?.hasBeenActive);
    if (!prefs.silentRoom && canAutoSpeak) {
      addTimer(() => {
        playCurrentWord({ includeSentenceAfter: cohortCfg.autoReadSentence });
      }, 140);
    }
    focusPrimaryControl();
  }

  function focusPrimaryControl() {
    addTimer(() => {
      if (destroyed) return;
      const input = stageEl.querySelector('#lf-answer-input');
      if (input && !input.disabled) {
        input.focus();
        return;
      }
      const readyBtn = stageEl.querySelector('#lf-ready-build-btn');
      if (readyBtn && !readyBtn.disabled) {
        readyBtn.focus();
      }
    }, 60);
  }

  function finishBurst() {
    clearAllTimers();
    stopSpeechAndAudio();
    viewMode = 'summary';
    const readiness = computeUnitSpagReadiness(pool, progressMap, unitId);
    saveArcadePersonalBest(unitId, 'lexicon_forge', ctx.scope || 'all', readiness.readinessPct);
    if (typeof ctx.onRoundComplete === 'function') {
      ctx.onRoundComplete();
    }
    arcadeAudio.levelUp();
    render();
  }

  function checkCapitalAndSpelling(attempt, target, activeStage) {
    const cleanAttempt = String(attempt || '')
      .trim()
      .replace(/[\u2010-\u2015\u2212]/g, '-')
      .replace(/\s+/g, ' ');
    const exactMatch = cleanAttempt === target;
    const ciMatch = cleanAttempt.toLowerCase() === target.toLowerCase();
    const spaceForHyphenMatch =
      !ciMatch &&
      target.includes('-') &&
      cleanAttempt.toLowerCase() === target.replace(/-/g, ' ').toLowerCase();

    if (!ciMatch && !spaceForHyphenMatch) {
      return { ok: false, capWarning: '' };
    }

    const needsStrictCap =
      cohortCfg.strictCaps &&
      currentCard.word.requires_capital &&
      (activeStage === 4 || activeStage === 5);

    const hasCorrectLeadingCap =
      !currentCard.word.requires_capital ||
      cleanAttempt[0] === target[0];

    if (needsStrictCap && ((!exactMatch && !spaceForHyphenMatch) || !hasCorrectLeadingCap)) {
      return {
        ok: false,
        capWarning: `Proper noun — remember the capital "${target[0]}" in ${target}.`,
      };
    }

    if (spaceForHyphenMatch) {
      return {
        ok: true,
        capWarning: `Great spelling — remember the hyphen in ${target}.`,
      };
    }

    if (!exactMatch && currentCard.word.requires_capital && !cohortCfg.strictCaps) {
      return {
        ok: true,
        capWarning: `Proper noun tip: remember the capital "${target[0]}" in ${target}.`,
      };
    }

    return { ok: true, capWarning: '' };
  }

  function handleCleanSuccess(capNotice = '') {
    const w = currentCard.word;
    const key = getWordProgressKey(unitId, w);

    if (currentCard.activeStage === 1 && !currentCard.inTrickyBeat && !currentCard.trickyCheckDone) {
      currentCard.inTrickyBeat = true;
      arcadeAudio.move();
      liveAnnouncement = `Chunks snapped. Now type the tricky part of ${w.term}.`;
      render();
      if (!prefs.silentRoom && audioUnlockedByGesture) {
        addTimer(() => playCurrentWord(), 80);
      }
      focusPrimaryControl();
      return;
    }

    const wasCleanFirstTry =
      currentCard.firstTryClean && !currentCard.usedHint && currentCard.retryCount === 0 && !currentCard.isRequeued;

    if (wasCleanFirstTry) {
      cleanStreak += 1;
      if (cleanStreak > bestCleanStreak) bestCleanStreak = cleanStreak;
    } else if (currentCard.retryCount > 0) {
      cleanStreak = 0;
    }

    let nextRec = progressMap[key];
    if (!currentCard.isRequeued) {
      nextRec = applyWordAttemptResult(
        progressMap[key],
        {
          cleanFirstTry: wasCleanFirstTry,
          chunksLength: w.chunks?.length || 1,
          skipStage2: (w.chunks?.length || 0) < 2 || currentCard.trickyCheckDone,
          activeStage: currentCard.activeStage,
        },
        cohortCfg,
      );
      progressMap[key] = nextRec;
      saveForgeProgress(progressMap);
      recordQuestionResult(w.id, wasCleanFirstTry, { q: w.context_cloze, a: w.term, source: w.lessonTitle }, unitId);
    }

    completedSet.add(w.term.toLowerCase());
    sessionResults.push({
      word: w,
      status: nextRec?.status || 'forging',
      trickyText: w.tricky_span?.text || '',
      cleanFirstTry: wasCleanFirstTry,
      wasRepaired: currentCard.retryCount > 0 || currentCard.isRequeued,
    });

    const spotFixed =
      currentCard.retryCount > 0 || currentCard.isRequeued
        ? `Spot fixed: ${w.tricky_span?.text || w.term}`
        : '';

    const note =
      capNotice ||
      (w.word_class === 'morphological'
        ? w.chunks.map((c) => c.text).join(' + ')
        : `Tricky spot locked: ${w.tricky_span?.text || w.term}`);

    successBanner = {
      word: w,
      note,
      spotFixed,
    };

    if (currentCard.retryCount > 0 && !currentCard.isRequeued) {
      const insertAt = Math.min(queue.length, wordIndex + 3);
      queue.splice(insertAt, 0, {
        word: w,
        activeStage: Math.max(2, currentCard.activeStage),
        inTrickyBeat: false,
        trickyCheckDone: false,
        isRequeued: true,
        retryCount: 0,
        usedHint: false,
        firstTryClean: false,
      });
    }

    arcadeAudio.correct();
    liveAnnouncement = `Correct: ${w.term}. ${note}`;
    render();
    addTimer(() => {
      const nextBtn = stageEl.querySelector('#lf-next-word-btn');
      nextBtn?.focus();
    }, 50);
  }

  function triggerSurgicalErrorCorrection(wrongString, customCue = '') {
    clearAllTimers();
    const w = currentCard.word;
    currentCard.firstTryClean = false;
    currentCard.retryCount += 1;
    cleanStreak = 0;

    arcadeAudio.drop();
    liveAnnouncement = `Check spelling of ${w.term}. ${customCue || w.tricky_span?.cue || ''}`;

    const inputEl = stageEl.querySelector('#lf-answer-input');
    if (inputEl) {
      inputEl.classList.add('is-nudge');
      addTimer(() => {
        inputEl.classList.add('is-fade-clear');
        addTimer(() => {
          if (inputEl) {
            inputEl.value = '';
            inputEl.classList.remove('is-fade-clear', 'is-nudge');
          }
        }, 200);
      }, 250);
    }

    addTimer(() => {
      let nextRetryStage = currentCard.activeStage;
      if (currentCard.retryCount >= 2 && nextRetryStage > 1 && !currentCard.inTrickyBeat) {
        nextRetryStage = nextRetryStage - 1;
        if (nextRetryStage === 2 && (w.chunks?.length || 0) < 2) nextRetryStage = 1;
        currentCard.activeStage = nextRetryStage;
      }

      repairState = {
        active: true,
        wrongText: wrongString,
        cue: customCue || w.tricky_span?.cue || w.spellspeak_hint,
        coverUnlocked: false,
      };
      render();

      if (!prefs.silentRoom && audioUnlockedByGesture) {
        addTimer(() => {
          playCurrentWord();
        }, 50);
      }

      addTimer(() => {
        if (repairState) {
          repairState.coverUnlocked = true;
          const coverBtn = stageEl.querySelector('#lf-cover-retry-btn');
          if (coverBtn) {
            coverBtn.removeAttribute('aria-disabled');
            coverBtn.disabled = false;
            coverBtn.focus();
          }
        }
      }, 750);
    }, 450);
  }

  function submitTileAssembly() {
    if (!currentCard || repairState?.active || successBanner) return;
    const assembled = selectedTileIds
      .map((id) => tileOptions.find((t) => t.id === id)?.text || '')
      .join('');
    if (!assembled) return;

    if (assembled.toLowerCase() === currentCard.word.term.toLowerCase()) {
      handleCleanSuccess();
    } else {
      selectedTileIds = [];
      triggerSurgicalErrorCorrection(assembled);
    }
  }

  function submitTypedAnswer(rawVal) {
    if (!currentCard || repairState?.active || successBanner) return;
    const w = currentCard.word;
    const stage = currentCard.inTrickyBeat ? 3 : currentCard.activeStage;

    if (stage === 3) {
      const expectedSpan = w.tricky_span?.text || '';
      const cleanInput = String(rawVal || '').trim();
      if (!cleanInput) return;
      if (cleanInput.toLowerCase() === expectedSpan.toLowerCase()) {
        currentCard.trickyCheckDone = true;
        handleCleanSuccess();
      } else {
        triggerSurgicalErrorCorrection(cleanInput);
      }
      return;
    }

    const cleanInput = String(rawVal || '').trim();
    if (!cleanInput) return;
    const check = checkCapitalAndSpelling(cleanInput, w.term, stage);
    if (check.ok) {
      handleCleanSuccess(check.capWarning);
    } else {
      triggerSurgicalErrorCorrection(cleanInput, check.capWarning);
    }
  }

  function renderSegmentedModelHtml(word) {
    const trickyText = (word.tricky_span?.text || '').toLowerCase();
    if (word.word_class === 'morphological' && Array.isArray(word.chunks) && word.chunks.length > 0) {
      return word.chunks
        .map((c, idx) => {
          const isTricky =
            c.role === 'tricky_syllable' ||
            (trickyText && (c.text.toLowerCase().includes(trickyText) || trickyText.includes(c.text.toLowerCase())));
          return `
            ${idx > 0 ? '<span class="lf-segment-dot" aria-hidden="true">·</span>' : ''}
            <span class="lf-segment-chip ${isTricky ? 'is-tricky' : ''}">
              <span class="lf-segment-text">${escHtml(c.text)}</span>
              ${c.gloss ? `<span class="lf-segment-gloss">${escHtml(c.gloss)}</span>` : ''}
            </span>
          `;
        })
        .join('');
    }

    const span = word.tricky_span;
    if (span && span.start_index >= 0 && span.end_index <= word.term.length) {
      const before = word.term.slice(0, span.start_index);
      const spot = word.term.slice(span.start_index, span.end_index);
      const after = word.term.slice(span.end_index);
      return `
        <span class="lf-repair-model">
          ${before ? `<span class="lf-repair-plain">${escHtml(before)}</span>` : ''}
          <span class="lf-repair-spot">${escHtml(spot)}</span>
          ${after ? `<span class="lf-repair-plain">${escHtml(after)}</span>` : ''}
        </span>
      `;
    }
    return `<span class="lf-repair-spot">${escHtml(word.term)}</span>`;
  }

  function renderContextHtml(word, filled = false) {
    const slotHtml = filled
      ? `<span class="lf-blank-slot is-filled">${escHtml(word.term)}</span>`
      : `<span class="lf-blank-slot" aria-label="blank word">_____</span>`;
    return escHtml(word.context_cloze).replace('_____', slotHtml);
  }

  function getShellClasses() {
    return cohortCfg.isKs2 ? 'lf-shell lf-ks2' : 'lf-shell';
  }

  function renderTopBarHtml(readiness) {
    const progressLabel = cohortCfg.isKs2
      ? `Spelling Progress: ${readiness.readinessPct}% (${readiness.tempered + readiness.mastered}/${readiness.total})`
      : `SPaG Readiness: ${readiness.readinessPct}% (${readiness.tempered + readiness.mastered}/${readiness.total})`;
    const burstPos = Math.min(completedSet.size + (viewMode === 'summary' ? 0 : 1), initialBurstCount);

    return `
      <header class="lf-topbar">
        <div class="lf-burst-meta">
          <span class="lf-pill lf-pill--stage">
            Word ${burstPos} of ${initialBurstCount}
          </span>
          <span class="lf-pill lf-pill--streak" title="Replaying audio never breaks your clean streak">
            Clean Streak: ${cleanStreak}
          </span>
        </div>
        <div class="lf-progress-inline">
          <div class="lf-readiness-label">${escHtml(progressLabel)}</div>
          <div class="lf-progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${readiness.readinessPct}" aria-label="${escHtml(progressLabel)}">
            <div class="lf-progress-fill" style="width:${readiness.readinessPct}%;"></div>
          </div>
        </div>
        <div class="lf-controls-row">
          ${
            !cohortCfg.isKs2
              ? `<button type="button" id="lf-mode-btn" class="lf-ctrl-btn" aria-pressed="${getResolvedStartMode() === 'guided' ? 'true' : 'false'}" title="${getResolvedStartMode() === 'guided' ? 'Switch to Direct Spelling to test yourself from memory right away' : 'Switch to Guided Chunks to study and snap word parts first'}">${getResolvedStartMode() === 'guided' ? 'Guided Chunks' : 'Direct Spelling'}</button>`
              : ''
          }
          <button type="button" id="lf-silent-btn" class="lf-ctrl-btn" aria-pressed="${prefs.silentRoom ? 'true' : 'false'}" title="Mute automatic audio playback">
            ${prefs.silentRoom ? 'Muted' : 'Auto-Voice'}
          </button>
          <button type="button" id="lf-wall-btn" class="lf-ctrl-btn" aria-pressed="${viewMode === 'wall' ? 'true' : 'false'}">
            ${viewMode === 'wall' ? 'Back to Burst' : `Word Wall (${pool.length})`}
          </button>
        </div>
      </header>
    `;
  }

  function renderWordWallHtml(readiness) {
    const cards = pool
      .map((w) => {
        const rec = progressMap[getWordProgressKey(unitId, w)];
        const status = rec?.status || 'unmapped';
        const statusLabel =
          status === 'mastered'
            ? 'Mastered'
            : status === 'tempered'
              ? 'Tempered'
              : status === 'forging'
                ? 'Forging'
                : 'Unmapped';
        return `
          <article class="lf-wall-card">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
              <span class="lf-wall-term">${escHtml(w.term)}</span>
              <span class="lf-state-pill is-${status}">${statusLabel}</span>
            </div>
            <div style="font-size:0.84rem;color:var(--lf-muted);">${escHtml(w.definition)}</div>
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:auto;">
              <span class="lf-tricky-chip">Spot: ${escHtml(w.tricky_span?.text || '')}</span>
              <button type="button" class="lf-ctrl-btn lf-wall-speak" data-term="${escHtml(w.term)}" style="min-height:44px;padding:6px 10px;">
                <i class="fa-solid fa-volume-high" aria-hidden="true"></i> Hear
              </button>
            </div>
          </article>
        `;
      })
      .join('');

    return `
      <section class="lf-card" aria-labelledby="lf-wall-heading">
        <div class="lf-stage-banner">
          <h2 id="lf-wall-heading" style="margin:0;font-size:1.2rem;">Unit Vocabulary Wall (${readiness.mastered} Mastered · ${readiness.tempered} Tempered · ${readiness.forging} Forging)</h2>
          <button type="button" id="lf-wall-resume-btn" class="lf-btn-primary">Return to Burst</button>
        </div>
        <div class="lf-wall-grid">${cards}</div>
      </section>
    `;
  }

  function renderSummaryHtml(readiness) {
    const conquered = sessionResults.filter((r) => r.wasRepaired || r.status === 'mastered');
    return `
      <section class="lf-card" aria-labelledby="lf-summary-heading">
        <h2 id="lf-summary-heading" style="margin:0 0 6px;font-size:1.3rem;">Burst Complete</h2>
        <p style="margin:0 0 12px;color:var(--lf-muted);font-size:0.95rem;">
          Words at Tempered stay scheduled for 24–48h, 7-day, and 21-day spaced checks before locking Mastered.
        </p>

        <div class="lf-summary-grid">
          <div class="lf-stat-box">
            <div class="lf-stat-val">${completedSet.size}</div>
            <div class="lf-stat-lbl">Words Forged</div>
          </div>
          <div class="lf-stat-box">
            <div class="lf-stat-val">${bestCleanStreak}</div>
            <div class="lf-stat-lbl">Best Clean Streak</div>
          </div>
          <div class="lf-stat-box">
            <div class="lf-stat-val">${readiness.readinessPct}%</div>
            <div class="lf-stat-lbl">${cohortCfg.isKs2 ? 'Spelling Progress' : 'Unit SPaG Readiness'}</div>
          </div>
        </div>

        ${
          conquered.length > 0
            ? `<div style="margin-bottom:14px;">
                <div style="font-size:0.86rem;font-weight:800;text-transform:uppercase;color:var(--lf-amber-ink);margin-bottom:8px;">Tricky Spots Conquered</div>
                <div style="display:flex;flex-wrap:wrap;gap:8px;">
                  ${conquered
                    .map(
                      (r) =>
                        `<span class="lf-tricky-chip">${escHtml(r.trickyText)} in ${escHtml(r.word.term)}</span>`,
                    )
                    .join('')}
                </div>
              </div>`
            : ''
        }

        <ul class="lf-summary-list">
          ${sessionResults
            .filter((r, i, arr) => arr.findIndex((x) => x.word.term === r.word.term) === i)
            .map((r) => {
              const rec = progressMap[getWordProgressKey(unitId, r.word)];
              const status = rec?.status || r.status || 'forging';
              const label =
                status === 'mastered'
                  ? 'Mastered'
                  : status === 'tempered'
                    ? 'Tempered (24h check queued)'
                    : 'Forging';
              return `
                <li class="lf-summary-item">
                  <span><strong>${escHtml(r.word.term)}</strong></span>
                  <span class="lf-state-pill is-${status}">${label}</span>
                </li>
              `;
            })
            .join('')}
        </ul>

        <div class="lf-stage-footer" style="padding-top:0;">
          <button type="button" id="lf-play-another-btn" class="lf-btn-primary">Play Another Burst</button>
          <button type="button" id="lf-summary-wall-btn" class="lf-btn-secondary">View Word Wall</button>
        </div>

        ${renderPostRoundFeedbackHtml()}
      </section>
    `;
  }

  function renderPostRoundFeedbackHtml() {
    if (cohortCfg.isKs2 || !isLabFeedbackAllowed()) return '';
    const alreadySent = Boolean(feedbackSentLabel || getSentLabVerdict('lexicon-forge', feedbackCaseId));
    if (alreadySent) {
      return `
        <div class="lf-feedback-strip is-sent" role="status" aria-live="polite">
          <div class="lf-feedback-sent-row">
            <i class="fa-solid fa-circle-check" aria-hidden="true"></i>
            <span>Thanks — your anonymous reaction${feedbackSentLabel ? ` (“${escHtml(feedbackSentLabel)}”)` : ''} was recorded.</span>
          </div>
        </div>
      `;
    }
    return `
      <div class="lf-feedback-strip" role="region" aria-label="Quick reaction to Lexicon Forge">
        <div class="lf-feedback-head">
          <span class="lf-feedback-title">What did you think of Lexicon Forge?</span>
          <span class="lf-feedback-meta">1 tap · anonymous</span>
        </div>
        <div class="lf-feedback-pills" role="group" aria-label="Tap your reaction">
          ${QUICK_REACTION_PILLS.map(
            (pill) => `
              <button
                type="button"
                class="lf-feedback-pill"
                data-lf-reaction="${escHtml(pill.id)}"
                ${feedbackSubmitting ? 'disabled' : ''}
              >
                <i class="fa-solid ${escHtml(pill.icon)}" aria-hidden="true"></i>
                <span>${escHtml(pill.label)}</span>
              </button>
            `,
          ).join('')}
        </div>
        ${feedbackError ? `<div class="lf-feedback-error" role="status">${escHtml(feedbackError)}</div>` : ''}
      </div>
    `;
  }

  function renderInteractionStageHtml(w, effectiveStage, isSolved) {
    if (isSolved && successBanner) {
      return `
        <div class="lf-interaction-stage is-success" role="region" aria-label="Word locked in">
          <div class="lf-stage-eyebrow">${escHtml(successBanner.spotFixed || 'Word Locked In')}</div>
          <div class="lf-stage-body">
            <div class="lf-success-word">${escHtml(w.term)}</div>
            <div class="lf-success-detail">${escHtml(successBanner.note)}</div>
            ${
              w.word_class === 'confusable' && w.confusable_pair
                ? `<p class="lf-confusable-note">${escHtml(w.confusable_pair.contrast_note)}</p>`
                : ''
            }
          </div>
          <div class="lf-stage-footer">
            <button type="button" id="lf-next-word-btn" class="lf-btn-primary">
              ${wordIndex + 1 >= queue.length ? 'Finish Burst' : 'Next Word'}
            </button>
          </div>
        </div>
      `;
    }

    if (repairState?.active) {
      return `
        <div class="lf-interaction-stage is-repair" role="region" aria-label="Spelling repair spotlight">
          <div class="lf-stage-eyebrow">Check the tricky spot — then spell cleanly from memory</div>
          <div class="lf-stage-body">
            <div class="lf-word-segments">
              ${renderSegmentedModelHtml(w)}
            </div>
            <p class="lf-cue-line">${escHtml(repairState.cue)}</p>
            ${
              w.confusable_pair
                ? `<p class="lf-confusable-note">${escHtml(w.confusable_pair.contrast_note)}</p>`
                : ''
            }
          </div>
          <div class="lf-stage-footer">
            <button type="button" id="lf-cover-retry-btn" class="lf-btn-primary" ${
              repairState.coverUnlocked ? '' : 'disabled aria-disabled="true"'
            }>
              Got it — Hide &amp; Try Again
            </button>
          </div>
        </div>
      `;
    }

    if (effectiveStage === 1 && stage1Phase === 'study') {
      return `
        <div class="lf-interaction-stage">
          <div class="lf-stage-eyebrow">
            Study the sound &amp; structure, then hide to snap together
            ${w.phonetic ? `<span class="lf-phonetic-badge">Say: ${escHtml(w.phonetic)}</span>` : ''}
          </div>
          <div class="lf-stage-body">
            <div class="lf-word-segments">
              ${renderSegmentedModelHtml(w)}
            </div>
            <p class="lf-cue-line">${escHtml(w.tricky_span?.cue || `Memory sound cue: ${w.spellspeak_hint}`)}</p>
          </div>
          <div class="lf-stage-footer">
            <button type="button" id="lf-ready-build-btn" class="lf-btn-primary">
              Ready to Build
            </button>
          </div>
        </div>
      `;
    }

    if (effectiveStage === 1 || effectiveStage === 2) {
      const assembledTiles = selectedTileIds.map((id) => tileOptions.find((t) => t.id === id)).filter(Boolean);
      return `
        <div class="lf-interaction-stage">
          <div class="lf-stage-eyebrow">Snap the ${tileOptions.length} sound chunks in order (or press 1–${tileOptions.length})</div>
          <div class="lf-stage-body">
            <div class="lf-assembled-tray" aria-label="Assembled word chunks">
              ${
                assembledTiles.length === 0
                  ? `<span class="lf-assembled-placeholder">Tap chunks below to build the word...</span>`
                  : assembledTiles
                      .map(
                        (t) =>
                          `<button type="button" class="lf-assembled-chunk" data-remove-id="${escHtml(t.id)}" title="Tap to remove chunk">${escHtml(t.text)}</button>`,
                      )
                      .join('')
              }
            </div>
            <div class="lf-tile-pool" role="group" aria-label="Available word chunks">
              ${tileOptions
                .map((t, idx) => {
                  const isUsed = selectedTileIds.includes(t.id);
                  return `
                    <button type="button" class="lf-tile-btn" data-tile-id="${escHtml(t.id)}" ${isUsed ? 'disabled' : ''}>
                      <span class="lf-tile-key" aria-hidden="true">${idx + 1}</span>
                      <span>${escHtml(t.text)}</span>
                    </button>
                  `;
                })
                .join('')}
            </div>
          </div>
          <div class="lf-stage-footer">
            <button type="button" id="lf-submit-tiles-btn" class="lf-btn-primary" ${
              assembledTiles.length === 0 ? 'disabled' : ''
            }>Check Word</button>
            <button type="button" id="lf-clear-tiles-btn" class="lf-btn-secondary" ${
              assembledTiles.length === 0 ? 'disabled' : ''
            }>Clear</button>
          </div>
        </div>
      `;
    }

    if (effectiveStage === 3) {
      const span = w.tricky_span;
      const before = w.term.slice(0, span.start_index);
      const after = w.term.slice(span.end_index);
      const slotHint =
        cohortCfg.showStage3CharSlots || currentCard.inTrickyBeat
          ? `(${span.text.length} letters)`
          : 'Missing letters';
      return `
        <div class="lf-interaction-stage">
          <form id="lf-type-form" class="lf-form" novalidate>
            <label for="lf-answer-input" class="lf-stage-eyebrow" style="display:block;">Now type the tricky letters from memory</label>
            <div class="lf-stage-body">
              <div class="lf-tricky-frame">
                ${before ? `<span class="lf-frame-static">${escHtml(before)}</span>` : ''}
                <input
                  id="lf-answer-input"
                  class="lf-input lf-input--inline"
                  type="text"
                  autocomplete="off"
                  autocorrect="off"
                  autocapitalize="off"
                  spellcheck="false"
                  inputmode="text"
                  placeholder="${escHtml(slotHint)}"
                />
                ${after ? `<span class="lf-frame-static">${escHtml(after)}</span>` : ''}
              </div>
            </div>
            <div class="lf-stage-footer">
              <button type="submit" id="lf-submit-btn" class="lf-btn-primary">Check Spelling</button>
              ${
                cohortCfg.isKs2 || getResolvedStartMode() === 'guided' || currentCard.retryCount >= 1
                  ? `<button type="button" id="lf-peek-letter-btn" class="lf-btn-secondary">Peek Next Letter</button>`
                  : ''
              }
            </div>
          </form>
        </div>
      `;
    }

    const step4Placeholder = prefs.silentRoom
      ? `Type the ${w.term.length}-letter word...`
      : 'Listen and type here...';

    return `
      <div class="lf-interaction-stage">
        <form id="lf-type-form" class="lf-form" novalidate>
          <label for="lf-answer-input" class="lf-stage-eyebrow" style="display:block;">
            Type the full word from memory${cohortCfg.strictCaps && w.requires_capital ? ' (proper noun — check capital letter)' : ''}
          </label>
          <div class="lf-stage-body">
            <input
              id="lf-answer-input"
              class="lf-input"
              type="text"
              autocomplete="off"
              autocorrect="off"
              autocapitalize="off"
              spellcheck="false"
              inputmode="text"
              placeholder="${escHtml(step4Placeholder)}"
            />
            ${
              showSyllableHint
                ? `<div class="lf-confusable-note">Sound chunks: ${w.chunks.length} parts (${w.chunks.map((s) => `${s.text.length}`).join('-')} letters)</div>`
                : ''
            }
          </div>
          <div class="lf-stage-footer">
            <button type="submit" id="lf-submit-btn" class="lf-btn-primary">Check Spelling</button>
            ${
              cohortCfg.isKs2 || getResolvedStartMode() === 'guided' || currentCard.retryCount >= 1
                ? `<button type="button" id="lf-peek-letter-btn" class="lf-btn-secondary">Peek Next Letter</button>`
                : ''
            }
            ${
              cohortCfg.allowSyllableHint && !showSyllableHint
                ? `<button type="button" id="lf-syllable-hint-btn" class="lf-btn-secondary">Sound Chunk Hint</button>`
                : ''
            }
          </div>
        </form>
      </div>
    `;
  }

  function renderPlayCardHtml() {
    const w = currentCard.word;
    const effectiveStage = currentCard.inTrickyBeat ? 3 : currentCard.activeStage;
    const meta = currentCard.inTrickyBeat
      ? { name: 'Step 1b · Lock the Tricky Bit' }
      : STAGE_META[effectiveStage];
    const isSolved = Boolean(successBanner);
    const hasDuplicateDefCloze =
      w.context_cloze.startsWith('Key term: _____') ||
      w.context_cloze.startsWith('Key term (') ||
      w.context_cloze.startsWith('In History, _____');

    return `
      <main class="lf-card" aria-label="Active spelling card">
        <div class="lf-stage-banner">
          <span class="lf-stage-title">${escHtml(meta.name)}</span>
          <span class="lf-word-class-tag">${escHtml(WORD_CLASS_LABELS[w.word_class] || 'History Term')}</span>
        </div>

        <div class="lf-workspace">
          <section class="lf-context-pane" aria-label="Historical context and audio">
            <div class="lf-context-box">
              <p class="lf-context-sentence">${renderContextHtml(w, isSolved)}</p>
              <div class="lf-def-row">
                <p class="lf-definition-text">${hasDuplicateDefCloze ? '' : `<strong>Meaning:</strong> ${escHtml(w.definition)}`}</p>
                <button type="button" id="lf-play-def-btn" class="lf-hear-def-btn ${speakingKind === 'def' ? 'is-speaking' : ''}" aria-busy="${speakingKind === 'def' ? 'true' : 'false'}">
                  <i class="fa-solid fa-volume-high" aria-hidden="true"></i> ${speakingKind === 'def' ? 'Speaking' : 'Hear'}
                </button>
              </div>
            </div>

            <div class="lf-audio-bar">
              <button type="button" id="lf-play-word-btn" class="lf-audio-btn ${speakingKind === 'word' ? 'is-speaking' : ''}" aria-label="Play word aloud" aria-busy="${speakingKind === 'word' ? 'true' : 'false'}">
                <i class="fa-solid fa-volume-high" aria-hidden="true"></i> ${speakingKind === 'word' ? 'Speaking...' : 'Play Word'}
              </button>
              <button type="button" id="lf-play-sentence-btn" class="lf-audio-btn lf-audio-btn--secondary ${speakingKind === 'sentence' ? 'is-speaking' : ''}" aria-label="Play word in sentence" aria-busy="${speakingKind === 'sentence' ? 'true' : 'false'}">
                <i class="fa-solid fa-comment-dots" aria-hidden="true"></i> ${speakingKind === 'sentence' ? 'Speaking...' : 'In Sentence'}
              </button>
              <button type="button" id="lf-sound-out-btn" class="lf-audio-btn lf-audio-btn--soundout ${speakingKind === 'soundout' ? 'is-speaking' : ''}" aria-label="Sound out word slowly" aria-busy="${speakingKind === 'soundout' ? 'true' : 'false'}">
                <i class="fa-solid fa-ear-listen" aria-hidden="true"></i> ${speakingKind === 'soundout' ? 'Sounding...' : 'Sound Out'}
              </button>
            </div>
          </section>

          ${renderInteractionStageHtml(w, effectiveStage, isSolved)}
        </div>
      </main>
    `;
  }

  function render() {
    if (destroyed) return;
    const readiness = computeUnitSpagReadiness(pool, progressMap, unitId);

    let bodyHtml = '';
    if (viewMode === 'wall') bodyHtml = renderWordWallHtml(readiness);
    else if (viewMode === 'summary') bodyHtml = renderSummaryHtml(readiness);
    else if (currentCard) bodyHtml = renderPlayCardHtml();

    stageEl.innerHTML = `
      <div class="${getShellClasses()}">
        <div class="lf-visually-hidden" aria-live="polite">${escHtml(liveAnnouncement)}</div>
        ${renderTopBarHtml(readiness)}
        ${bodyHtml}
      </div>
    `;

    bindEvents();
  }

  function markGestureUnlocked() {
    audioUnlockedByGesture = true;
  }

  function bindEvents() {
    stageEl.querySelector('#lf-mode-btn')?.addEventListener('click', () => {
      markGestureUnlocked();
      const nextMode = getResolvedStartMode() === 'guided' ? 'direct' : 'guided';
      prefs.startMode = nextMode;
      saveForgePrefs(prefs);
      if (currentCard && !successBanner && !repairState?.active) {
        const rec = progressMap[getWordProgressKey(unitId, currentCard.word)];
        if (!rec || !rec.stage || rec.status === 'unmapped' || currentCard.activeStage === 1 || currentCard.activeStage === 4) {
          const nextStage = nextMode === 'guided' ? 1 : 4;
          currentCard.activeStage = nextStage;
          currentCard.inTrickyBeat = false;
          stage1Phase = nextStage === 1 ? 'study' : 'build';
          if (nextStage === 1) buildTileBankForCard(currentCard.word, 1);
          else {
            tileOptions = [];
            selectedTileIds = [];
          }
        }
      }
      render();
      focusPrimaryControl();
    });

    stageEl.querySelector('#lf-silent-btn')?.addEventListener('click', () => {
      markGestureUnlocked();
      prefs.silentRoom = !prefs.silentRoom;
      saveForgePrefs(prefs);
      if (prefs.silentRoom) stopSpeechAndAudio();
      render();
    });

    stageEl.querySelector('#lf-wall-btn')?.addEventListener('click', () => {
      markGestureUnlocked();
      viewMode = viewMode === 'wall' ? 'play' : 'wall';
      render();
    });

    stageEl.querySelector('#lf-wall-resume-btn')?.addEventListener('click', () => {
      markGestureUnlocked();
      viewMode = wordIndex >= queue.length ? 'summary' : 'play';
      render();
    });

    stageEl.querySelectorAll('.lf-wall-speak').forEach((btn) => {
      btn.addEventListener('click', () => {
        markGestureUnlocked();
        const term = btn.dataset.term || '';
        const found = pool.find((w) => w.term === term);
        withAudioManifestReady(() => {
          const audio = resolveWordAudio(found);
          speakText(term, { audioUrl: audio.word_url || null, kind: 'word' });
        });
      });
    });

    stageEl.querySelector('#lf-play-word-btn')?.addEventListener('click', () => {
      markGestureUnlocked();
      playCurrentWord();
    });
    stageEl.querySelector('#lf-play-sentence-btn')?.addEventListener('click', () => {
      markGestureUnlocked();
      playCurrentSentence();
    });
    stageEl.querySelector('#lf-sound-out-btn')?.addEventListener('click', () => {
      markGestureUnlocked();
      playSoundOutSlowly();
    });
    stageEl.querySelector('#lf-play-def-btn')?.addEventListener('click', () => {
      markGestureUnlocked();
      playDefinitionAloud();
    });

    stageEl.querySelector('#lf-peek-letter-btn')?.addEventListener('click', () => {
      markGestureUnlocked();
      const inputEl = stageEl.querySelector('#lf-answer-input');
      if (!inputEl || !currentCard?.word) return;
      const stage = currentCard.inTrickyBeat ? 3 : currentCard.activeStage;
      const expected = stage === 3 ? currentCard.word.tricky_span?.text || '' : currentCard.word.term || '';
      if (!expected) return;
      const typed = String(inputEl.value || '');
      let prefixLen = 0;
      while (
        prefixLen < typed.length &&
        prefixLen < expected.length &&
        typed[prefixLen].toLowerCase() === expected[prefixLen].toLowerCase()
      ) {
        prefixLen += 1;
      }
      const nextLen = Math.min(expected.length, prefixLen + 1);
      inputEl.value = expected.slice(0, nextLen);
      currentCard.usedHint = true;
      arcadeAudio.move();
      inputEl.focus();
      inputEl.setSelectionRange?.(nextLen, nextLen);
    });

    stageEl.querySelector('#lf-ready-build-btn')?.addEventListener('click', () => {
      markGestureUnlocked();
      stage1Phase = 'build';
      render();
      if (!prefs.silentRoom) playCurrentWord();
    });

    stageEl.querySelectorAll('.lf-tile-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        markGestureUnlocked();
        const id = btn.dataset.tileId;
        if (id && !selectedTileIds.includes(id)) {
          selectedTileIds.push(id);
          arcadeAudio.move();
          render();
        }
      });
    });

    stageEl.querySelectorAll('.lf-assembled-chunk').forEach((btn) => {
      btn.addEventListener('click', () => {
        markGestureUnlocked();
        const id = btn.dataset.removeId;
        selectedTileIds = selectedTileIds.filter((x) => x !== id);
        render();
      });
    });

    stageEl.querySelector('#lf-clear-tiles-btn')?.addEventListener('click', () => {
      markGestureUnlocked();
      selectedTileIds = [];
      render();
    });

    stageEl.querySelector('#lf-submit-tiles-btn')?.addEventListener('click', () => {
      markGestureUnlocked();
      submitTileAssembly();
    });

    const formEl = stageEl.querySelector('#lf-type-form');
    const inputEl = stageEl.querySelector('#lf-answer-input');
    if (formEl && inputEl) {
      inputEl.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
          event.preventDefault();
          if (event.isComposing || event.keyCode === 229) return;
          formEl.requestSubmit();
        }
      });
      formEl.addEventListener('submit', (event) => {
        event.preventDefault();
        markGestureUnlocked();
        submitTypedAnswer(inputEl.value);
      });
    }

    stageEl.querySelector('#lf-syllable-hint-btn')?.addEventListener('click', () => {
      markGestureUnlocked();
      if (currentCard) currentCard.usedHint = true;
      showSyllableHint = true;
      render();
      focusPrimaryControl();
    });

    stageEl.querySelector('#lf-cover-retry-btn')?.addEventListener('click', () => {
      markGestureUnlocked();
      if (!repairState?.coverUnlocked) return;
      repairState = null;
      if (currentCard && !currentCard.inTrickyBeat && (currentCard.activeStage === 1 || currentCard.activeStage === 2)) {
        stage1Phase = 'build';
        buildTileBankForCard(currentCard.word, currentCard.activeStage);
      }
      render();
      if (!prefs.silentRoom) {
        addTimer(() => playCurrentWord(), 80);
      }
      focusPrimaryControl();
    });

    stageEl.querySelector('#lf-next-word-btn')?.addEventListener('click', () => {
      markGestureUnlocked();
      wordIndex += 1;
      loadCardAtCursor();
    });

    stageEl.querySelector('#lf-play-another-btn')?.addEventListener('click', () => {
      markGestureUnlocked();
      startBurst();
    });
    stageEl.querySelector('#lf-summary-wall-btn')?.addEventListener('click', () => {
      markGestureUnlocked();
      viewMode = 'wall';
      render();
    });

    stageEl.querySelectorAll('[data-lf-reaction]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (feedbackSubmitting) return;
        markGestureUnlocked();
        const pillId = btn.dataset.lfReaction || '';
        const pill = QUICK_REACTION_PILLS.find((p) => p.id === pillId);
        if (!pill) return;
        feedbackSubmitting = true;
        feedbackError = '';
        render();
        try {
          await submitLabFeedback({
            labId: 'lexicon-forge',
            caseId: feedbackCaseId,
            verdict: pill.verdict,
            tags: pill.tags,
            role: isStaffModeActive() ? 'teacher' : 'student',
          });
          feedbackSentLabel = pill.label;
          arcadeAudio.move();
        } catch (err) {
          feedbackError = err?.message || 'Could not send right now — please try again.';
        } finally {
          feedbackSubmitting = false;
          if (!destroyed) render();
        }
      });
    });
  }

  function onGlobalKeyDown(event) {
    if (destroyed || viewMode !== 'play' || !currentCard) return;
    if (event.isComposing || event.keyCode === 229) return;

    const activeTag = document.activeElement?.tagName?.toLowerCase();
    const isTypingInInput = activeTag === 'input' || activeTag === 'textarea';

    if (
      !isTypingInInput &&
      !currentCard.inTrickyBeat &&
      (currentCard.activeStage === 1 || currentCard.activeStage === 2) &&
      stage1Phase === 'build' &&
      !repairState?.active &&
      !successBanner
    ) {
      const num = parseInt(event.key, 10);
      if (num >= 1 && num <= tileOptions.length) {
        event.preventDefault();
        const tile = tileOptions[num - 1];
        if (tile && !selectedTileIds.includes(tile.id)) {
          selectedTileIds.push(tile.id);
          arcadeAudio.move();
          render();
        }
        return;
      }
      if (event.key === 'Backspace' && selectedTileIds.length > 0) {
        event.preventDefault();
        selectedTileIds.pop();
        render();
        return;
      }
      if (event.key === 'Enter' && selectedTileIds.length > 0) {
        event.preventDefault();
        submitTileAssembly();
        return;
      }
    }

    if (successBanner && event.key === 'Enter') {
      event.preventDefault();
      wordIndex += 1;
      loadCardAtCursor();
    }
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('keydown', onGlobalKeyDown);
  }

  startBurst();

  return () => {
    destroyed = true;
    clearAllTimers();
    stopSpeechAndAudio();
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      try {
        window.speechSynthesis.removeEventListener?.('voiceschanged', onVoicesChanged);
      } catch (_) {}
    }
    if (typeof document !== 'undefined') {
      document.removeEventListener('keydown', onGlobalKeyDown);
    }
  };
}
