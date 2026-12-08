/**
 * Lexicon Forge — Audio-First Speech-to-Print Orthographic Spelling Game
 * (KS2 skin: "Word Builder")
 *
 * Implements the 4-Stage Guidance-Fading Ladder + Stage 5 Spaced Verification,
 * immediate Stage 1 phonics-chunk -> tricky-spot typing transition, pixel-by-pixel
 * Surgical Error Correction, BDA (2023) defaults, dignified "Extra Support" mode,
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
import { recordQuestionResult } from '../../storage.js';

function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const STAGE_META = {
  1: { name: 'Step 1 · Map & Anchor', desc: 'Study the sound chunks, hide the model, then snap them together.' },
  2: { name: 'Step 2 · Structural Build', desc: 'Listen carefully and snap the chunks together from memory.' },
  3: { name: 'Step 3 · Tricky-Spot Cloze', desc: 'Type only the highlighted tricky part of the word.' },
  4: { name: 'Step 4 · Unassisted Dictation', desc: 'Listen to the word in context and spell it from memory.' },
  5: { name: 'Step 5 · Spaced Check', desc: 'Delayed memory check — spell it cleanly from memory.' },
};

const WORD_CLASS_LABELS = {
  morphological: 'Word Chunks',
  opaque_proper_noun: 'Sound & Tricky Spot',
  confusable: 'Meaning & Context',
};

export function mountLexiconForge(stageEl, pools, ctx = {}) {
  const pool = Array.isArray(pools?.lexiconForgePool) ? pools.lexiconForgePool : [];
  if (pool.length === 0) {
    stageEl.innerHTML = `<div class="arcade-empty">No spellable key terms found in this lesson selection. Switch scope to "Full Unit Syllabus".</div>`;
    return () => {};
  }

  const unitId = ctx.unitId || 'unit';
  let prefs = loadForgePrefs();
  let progressMap = loadForgeProgress();
  let cohortCfg = getCohortConfig(unitId, prefs.extraSupport);

  let destroyed = false;
  const activeTimers = new Set();
  let activeAudioEl = null;
  let activeUtterance = null;
  let speakingKind = null; // null | 'word' | 'sentence' | 'soundout' | 'def'
  let soundOutToken = 0;
  let audioUnlockedByGesture = false;
  let displayMenuOpen = false;
  let practiceMode = 'guided'; // 'guided' | 'dictation'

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
  let showDefinition = cohortCfg.showDefinitionByDefault;
  let showSyllableHint = false;
  let cleanStreak = 0;
  let bestCleanStreak = 0;
  let sessionResults = [];
  let liveAnnouncement = '';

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
    if (wordBtn) {
      wordBtn.classList.toggle('is-speaking', speakingKind === 'word');
      wordBtn.setAttribute('aria-busy', speakingKind === 'word' ? 'true' : 'false');
      wordBtn.innerHTML = `<i class="fa-solid fa-volume-high" aria-hidden="true"></i> ${speakingKind === 'word' ? 'Speaking...' : 'Play Word'}`;
    }
    if (sentBtn) {
      sentBtn.classList.toggle('is-speaking', speakingKind === 'sentence');
      sentBtn.setAttribute('aria-busy', speakingKind === 'sentence' ? 'true' : 'false');
      sentBtn.innerHTML = `<i class="fa-solid fa-comment-dots" aria-hidden="true"></i> ${speakingKind === 'sentence' ? 'Speaking...' : 'Play in Sentence'}`;
    }
    if (soundOutBtn) {
      soundOutBtn.classList.toggle('is-speaking', speakingKind === 'soundout');
      soundOutBtn.setAttribute('aria-busy', speakingKind === 'soundout' ? 'true' : 'false');
      soundOutBtn.innerHTML = `<i class="fa-solid fa-ear-listen" aria-hidden="true"></i> ${speakingKind === 'soundout' ? 'Sounding out...' : 'Sound Out Slowly'}`;
    }
    if (defBtn) {
      defBtn.classList.toggle('is-speaking', speakingKind === 'def');
      defBtn.setAttribute('aria-busy', speakingKind === 'def' ? 'true' : 'false');
      defBtn.innerHTML = `<i class="fa-solid fa-volume-high" aria-hidden="true"></i> ${speakingKind === 'def' ? 'Speaking...' : 'Hear Meaning'}`;
    }
    const hintEl = stageEl.querySelector('#lf-audio-unlock-hint');
    if (hintEl && audioUnlockedByGesture) {
      hintEl.hidden = true;
    }
  }

  function stopSpeechAndAudio(preserveSoundOutToken = false) {
    if (!preserveSoundOutToken) soundOutToken += 1;
    let hadActiveSynth = false;
    if (activeAudioEl) {
      try {
        activeAudioEl.pause();
        activeAudioEl.currentTime = 0;
      } catch (_) {}
      activeAudioEl = null;
    }
    activeUtterance = null;
    speakingKind = null;
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      try {
        hadActiveSynth = Boolean(window.speechSynthesis.speaking || window.speechSynthesis.pending);
        if (hadActiveSynth) {
          window.speechSynthesis.cancel();
        }
      } catch (_) {}
    }
    syncAudioButtonsDom();
    return hadActiveSynth;
  }

  function pickBritishVoice() {
    if (typeof window === 'undefined' || !window.speechSynthesis) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    return (
      voices.find((v) => /^en[-_]GB/i.test(v.lang) && /neural|natural|google|libby|ryan|serena|daniel|kate/i.test(v.name)) ||
      voices.find((v) => /^en[-_]GB/i.test(v.lang)) ||
      voices.find((v) => /^en/i.test(v.lang)) ||
      null
    );
  }

  const onVoicesChanged = () => {
    pickBritishVoice();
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
    speakingKind = kind;
    syncAudioButtonsDom();

    if (audioUrl && typeof Audio !== 'undefined') {
      try {
        const audio = new Audio(audioUrl);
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

    const startSpeak = () => {
      if (destroyed) return;
      try {
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
        const utter = new SpeechSynthesisUtterance(String(text));
        activeUtterance = utter;
        speakingKind = kind;
        const voice = pickBritishVoice();
        if (voice) utter.voice = voice;
        utter.lang = 'en-GB';
        utter.rate = rate || (cohortCfg.extraSupport ? 0.82 : cohortCfg.isKs2 ? 0.88 : 0.95);
        utter.pitch = 1.0;
        const finishSpeak = () => {
          if (activeUtterance === utter) activeUtterance = null;
          if (speakingKind === kind) {
            speakingKind = null;
            syncAudioButtonsDom();
          }
          if (!destroyed && typeof onEnd === 'function') {
            const cb = onEnd;
            onEnd = null;
            cb();
          }
        };
        utter.onend = finishSpeak;
        utter.onerror = finishSpeak;
        // Safety timeout in case a headless/muted browser never dispatches utterance onend
        addTimer(() => {
          if (activeUtterance === utter) finishSpeak();
        }, kind === 'sentence' ? 6500 : 2500);
        syncAudioButtonsDom();
        window.speechSynthesis.speak(utter);
      } catch (_) {
        speakingKind = null;
        syncAudioButtonsDom();
        if (typeof onEnd === 'function') onEnd();
      }
    };

    // Defer 45ms if cancel() was just called so Chromium does not swallow the new utterance
    if (deferAfterCancel) {
      addTimer(startSpeak, 45);
    } else {
      startSpeak();
    }
  }

  function playCurrentWord({ includeSentenceAfter = false } = {}) {
    if (!currentCard?.word) return;
    const w = currentCard.word;
    const spokenSentence = w.context_cloze.replace(/_____/g, w.term);
    speakText(w.term, {
      audioUrl: w.audio?.word_url || null,
      kind: 'word',
      onEnd: () => {
        if (includeSentenceAfter && !prefs.silentRoom && !destroyed) {
          addTimer(() => {
            speakText(spokenSentence, { audioUrl: w.audio?.sentence_url || null, kind: 'sentence' });
          }, 260);
        }
      },
    });
  }

  function playCurrentSentence() {
    if (!currentCard?.word) return;
    const w = currentCard.word;
    const spokenSentence = w.context_cloze.replace(/_____/g, w.term);
    speakText(spokenSentence, { audioUrl: w.audio?.sentence_url || null, kind: 'sentence' });
  }

  function playDefinitionAloud() {
    if (!currentCard?.word?.definition) return;
    speakText(currentCard.word.definition, { rate: 0.82, kind: 'def' });
  }

  function playSoundOutSlowly() {
    if (!currentCard?.word) return;
    const w = currentCard.word;
    const chunks = (w.chunks || []).map((c) => c.text.replace(/[\-\s]+$/g, '')).filter(Boolean);
    if (chunks.length === 0) {
      playCurrentWord();
      return;
    }
    const token = ++soundOutToken;
    const steps = [
      ...chunks.map((ch) => ({ text: ch, rate: 0.72 })),
      { text: w.term, rate: 0.84 },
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
    cohortCfg = getCohortConfig(unitId, prefs.extraSupport);
    const chosen = assembleForgeBurst(pool, progressMap, unitId, cohortCfg);
    queue = chosen.map((w) => {
      const rec = progressMap[getWordProgressKey(unitId, w)];
      let stage = practiceMode === 'dictation' ? 4 : getEffectiveWordStage(rec, cohortCfg);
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
    showDefinition = cohortCfg.showDefinitionByDefault;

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

    if (!prefs.silentRoom && audioUnlockedByGesture) {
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
    const cleanAttempt = String(attempt || '').trim();
    const exactMatch = cleanAttempt === target;
    const ciMatch = cleanAttempt.toLowerCase() === target.toLowerCase();

    if (!ciMatch) {
      return { ok: false, capWarning: '' };
    }

    const needsStrictCap =
      cohortCfg.strictCaps &&
      currentCard.word.requires_capital &&
      (activeStage === 4 || activeStage === 5);

    if (needsStrictCap && !exactMatch) {
      return {
        ok: false,
        capWarning: `Proper noun — remember the capital "${target[0]}" in ${target}.`,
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

    // Immediate Stage 1b ("Lock the Tricky Bit") after snapping phonics chunks in Stage 1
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
      if (cohortCfg.extraSupport) {
        const expectedChunks = currentCard.word.chunks || [];
        let keepCount = 0;
        while (
          keepCount < selectedTileIds.length &&
          keepCount < expectedChunks.length &&
          (tileOptions.find((t) => t.id === selectedTileIds[keepCount])?.text || '').toLowerCase() ===
            (expectedChunks[keepCount]?.text || '').toLowerCase()
        ) {
          keepCount += 1;
        }
        selectedTileIds = selectedTileIds.slice(0, keepCount);
      } else {
        selectedTileIds = [];
      }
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
    const classes = ['lf-shell'];
    if (cohortCfg.isKs2) classes.push('lf-ks2');
    if (cohortCfg.extraSupport) classes.push('lf-extra-support');
    if (prefs.spacing === 'wide') classes.push('lf-spacing-wide');
    if (prefs.spacing === 'extra') classes.push('lf-spacing-extra');
    if (prefs.fontChoice === 'verdana') classes.push('lf-font-verdana');
    else if (prefs.fontChoice === 'lexend') classes.push('lf-font-lexend');
    else classes.push('lf-font-sans');
    return classes.join(' ');
  }

  function renderTopBarHtml(readiness) {
    const spacingLabel =
      prefs.spacing === 'extra' ? 'Spacing: XL' : prefs.spacing === 'wide' ? 'Spacing: Wide' : 'Spacing: BDA';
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
        <div class="lf-controls-row">
          ${
            !cohortCfg.isKs2
              ? `<button type="button" id="lf-extra-support-btn" class="lf-ctrl-btn" aria-pressed="${prefs.extraSupport ? 'true' : 'false'}" title="Auto-reads sentences, starts at Step 1, removes decoy chunks, and widens spacing">
                  Extra Support: ${prefs.extraSupport ? 'On' : 'Off'}
                </button>`
              : ''
          }
          <button type="button" id="lf-wall-btn" class="lf-ctrl-btn" aria-pressed="${viewMode === 'wall' ? 'true' : 'false'}">
            ${viewMode === 'wall' ? 'Back to Burst' : `Word Wall (${pool.length})`}
          </button>
          <button type="button" id="lf-display-toggle-btn" class="lf-ctrl-btn" aria-expanded="${displayMenuOpen ? 'true' : 'false'}">
            Display ${displayMenuOpen ? '▴' : '▾'}
          </button>
        </div>
      </header>
      ${
        displayMenuOpen
          ? `<div class="lf-display-drawer" role="region" aria-label="Display and audio options">
              <button type="button" id="lf-spacing-btn" class="lf-ctrl-btn">${spacingLabel}</button>
              <button type="button" id="lf-silent-btn" class="lf-ctrl-btn" aria-pressed="${prefs.silentRoom ? 'true' : 'false'}">
                ${prefs.silentRoom ? 'Silent Room: On' : 'Auto-Voice: On'}
              </button>
              ${
                !cohortCfg.isKs2 && !prefs.extraSupport
                  ? `<button type="button" id="lf-mode-btn" class="lf-ctrl-btn" aria-pressed="${practiceMode === 'dictation' ? 'true' : 'false'}">
                      Mode: ${practiceMode === 'dictation' ? 'Quick Dictation' : 'Guided Ladder'}
                    </button>`
                  : ''
              }
            </div>`
          : ''
      }
      <div class="lf-progress-wrap">
        <div class="lf-progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${readiness.readinessPct}" aria-label="${escHtml(progressLabel)}">
          <div class="lf-progress-fill" style="width:${readiness.readinessPct}%;"></div>
        </div>
        <div class="lf-readiness-label">${escHtml(progressLabel)}</div>
      </div>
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

        <div class="lf-actions-row">
          <button type="button" id="lf-play-another-btn" class="lf-btn-primary">Play Another Burst</button>
          <button type="button" id="lf-summary-wall-btn" class="lf-btn-secondary">View Word Wall</button>
        </div>
      </section>
    `;
  }

  function renderPlayCardHtml() {
    const w = currentCard.word;
    const effectiveStage = currentCard.inTrickyBeat ? 3 : currentCard.activeStage;
    const meta = currentCard.inTrickyBeat
      ? { name: 'Step 1b · Lock the Tricky Bit', desc: 'Now type the highlighted tricky letters from memory.' }
      : STAGE_META[effectiveStage];
    const isSolved = Boolean(successBanner);
    const hasDuplicateDefCloze = w.context_cloze.startsWith('Key term: _____') || w.context_cloze.startsWith('In History, _____');

    let interactionHtml = '';

    if (repairState?.active) {
      interactionHtml = `
        <div class="lf-repair-card" role="region" aria-label="Spelling repair spotlight">
          <div class="lf-repair-eyebrow">Check the tricky spot — then spell cleanly from memory</div>
          <div class="lf-word-segments">
            ${renderSegmentedModelHtml(w)}
          </div>
          <p class="lf-repair-cue">${escHtml(repairState.cue)}</p>
          ${
            w.confusable_pair
              ? `<p class="lf-confusable-note">${escHtml(w.confusable_pair.contrast_note)}</p>`
              : ''
          }
          <div class="lf-actions-row" style="margin-top:12px;">
            <button type="button" id="lf-cover-retry-btn" class="lf-btn-primary" ${
              repairState.coverUnlocked ? '' : 'disabled aria-disabled="true"'
            }>
              Got it — Hide &amp; Try Again
            </button>
          </div>
        </div>
      `;
    } else if (!isSolved && effectiveStage === 1 && stage1Phase === 'study') {
      interactionHtml = `
        <div class="lf-study-card">
          <div style="font-size:0.84rem;font-weight:800;color:var(--lf-muted);margin-bottom:8px;text-transform:uppercase;">
            Study the sound &amp; structure, then hide to snap together:
            ${w.phonetic ? `<span class="lf-phonetic-badge">Say: ${escHtml(w.phonetic)}</span>` : ''}
          </div>
          <div class="lf-word-segments">
            ${renderSegmentedModelHtml(w)}
          </div>
          <p class="lf-cue-line">${escHtml(w.tricky_span?.cue || `Memory sound cue: ${w.spellspeak_hint}`)}</p>
          <button type="button" id="lf-ready-build-btn" class="lf-btn-primary">
            Ready to Build
          </button>
        </div>
      `;
    } else if (!isSolved && (effectiveStage === 1 || effectiveStage === 2)) {
      const assembledTiles = selectedTileIds.map((id) => tileOptions.find((t) => t.id === id)).filter(Boolean);
      interactionHtml = `
        <div class="lf-assembled-tray" aria-label="Assembled word chunks">
          ${
            assembledTiles.length === 0
              ? `<span class="lf-assembled-placeholder">Tap the ${tileOptions.length} sound chunks below (or press 1–${tileOptions.length}) in order...</span>`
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
        <div class="lf-actions-row">
          <button type="button" id="lf-submit-tiles-btn" class="lf-btn-primary" ${
            assembledTiles.length === 0 ? 'disabled' : ''
          }>Check Word</button>
          <button type="button" id="lf-clear-tiles-btn" class="lf-btn-secondary" ${
            assembledTiles.length === 0 ? 'disabled' : ''
          }>Clear</button>
        </div>
      `;
    } else if (!isSolved && effectiveStage === 3) {
      const span = w.tricky_span;
      const before = w.term.slice(0, span.start_index);
      const after = w.term.slice(span.end_index);
      const slotHint = cohortCfg.showStage3CharSlots
        ? `(${span.text.length} letters: ${'_ '.repeat(span.text.length).trim()})`
        : 'Type missing letters...';
      interactionHtml = `
        <form id="lf-type-form" class="lf-form" novalidate>
          <label for="lf-answer-input" class="lf-label">Now type the tricky letters from memory:</label>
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
          <div class="lf-actions-row">
            <button type="submit" id="lf-submit-btn" class="lf-btn-primary">Check Spelling</button>
            ${
              cohortCfg.extraSupport || cohortCfg.isKs2
                ? `<button type="button" id="lf-peek-letter-btn" class="lf-btn-secondary">Peek Next Letter</button>`
                : ''
            }
          </div>
        </form>
      `;
    } else if (!isSolved) {
      interactionHtml = `
        <form id="lf-type-form" class="lf-form" novalidate>
          <label for="lf-answer-input" class="lf-label">
            Type the full word from memory${cohortCfg.strictCaps && w.requires_capital ? ' (proper noun — check capital letter)' : ''}:
          </label>
          <input
            id="lf-answer-input"
            class="lf-input"
            type="text"
            autocomplete="off"
            autocorrect="off"
            autocapitalize="off"
            spellcheck="false"
            inputmode="text"
            placeholder="Listen and type here..."
          />
          ${
            showSyllableHint
              ? `<div class="lf-confusable-note">Sound chunks: ${w.chunks.length} parts (${w.chunks.map((s) => `${s.text.length}`).join('-')} letters)</div>`
              : ''
          }
          <div class="lf-actions-row">
            <button type="submit" id="lf-submit-btn" class="lf-btn-primary">Check Spelling</button>
            ${
              cohortCfg.extraSupport || cohortCfg.isKs2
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
      `;
    }

    return `
      ${
        cohortCfg.extraSupport
          ? `<div class="lf-support-banner" role="status">
              Extra Support On · Slower British voice · Sound Out Slowly · Spoken definitions · Letter helper · Zero trick tiles
            </div>`
          : ''
      }
      <main class="lf-card" aria-label="Active spelling card">
        <div class="lf-stage-banner">
          <span class="lf-stage-title">${escHtml(meta.name)}</span>
          <span class="lf-word-class-tag">${escHtml(WORD_CLASS_LABELS[w.word_class] || 'History Term')}</span>
        </div>

        <div class="lf-audio-bar">
          <button type="button" id="lf-play-word-btn" class="lf-audio-btn ${speakingKind === 'word' ? 'is-speaking' : ''}" aria-busy="${speakingKind === 'word' ? 'true' : 'false'}">
            <i class="fa-solid fa-volume-high" aria-hidden="true"></i> ${speakingKind === 'word' ? 'Speaking...' : 'Play Word'}
          </button>
          <button type="button" id="lf-play-sentence-btn" class="lf-audio-btn lf-audio-btn--secondary ${speakingKind === 'sentence' ? 'is-speaking' : ''}" aria-busy="${speakingKind === 'sentence' ? 'true' : 'false'}">
            <i class="fa-solid fa-comment-dots" aria-hidden="true"></i> ${speakingKind === 'sentence' ? 'Speaking...' : 'Play in Sentence'}
          </button>
          ${
            cohortCfg.extraSupport || cohortCfg.isKs2
              ? `<button type="button" id="lf-sound-out-btn" class="lf-audio-btn lf-audio-btn--soundout ${speakingKind === 'soundout' ? 'is-speaking' : ''}" aria-busy="${speakingKind === 'soundout' ? 'true' : 'false'}">
                  <i class="fa-solid fa-ear-listen" aria-hidden="true"></i> ${speakingKind === 'soundout' ? 'Sounding out...' : 'Sound Out Slowly'}
                </button>`
              : ''
          }
          ${
            !audioUnlockedByGesture
              ? `<p id="lf-audio-unlock-hint" class="lf-audio-hint">Tap Play Word to hear aloud (uses your browser’s British voice).</p>`
              : ''
          }
        </div>

        <div class="lf-context-box">
          <p class="lf-context-sentence">${renderContextHtml(w, isSolved)}</p>
          ${
            w.word_class === 'confusable' && w.confusable_pair && isSolved
              ? `<p class="lf-confusable-note">${escHtml(w.confusable_pair.contrast_note)}</p>`
              : ''
          }
          ${
            !hasDuplicateDefCloze
              ? `<div class="lf-def-toggle-wrap">
                  ${
                    !cohortCfg.showDefinitionByDefault && !showDefinition
                      ? `<button type="button" id="lf-show-def-btn" class="lf-def-btn">Show Definition</button>`
                      : `<div class="lf-def-row">
                          <p class="lf-definition-text" style="margin:0;flex:1 1 220px;"><strong>Meaning:</strong> ${escHtml(w.definition)}</p>
                          ${
                            cohortCfg.extraSupport || cohortCfg.isKs2
                              ? `<button type="button" id="lf-play-def-btn" class="lf-hear-def-btn ${speakingKind === 'def' ? 'is-speaking' : ''}">
                                  <i class="fa-solid fa-volume-high" aria-hidden="true"></i> ${speakingKind === 'def' ? 'Speaking...' : 'Hear Meaning'}
                                </button>`
                              : ''
                          }
                        </div>`
                  }
                </div>`
              : ''
          }
        </div>

        ${interactionHtml}

        ${
          successBanner
            ? `<div class="lf-success-banner">
                <div class="lf-success-head">${escHtml(successBanner.spotFixed || `Locked in: ${w.term}`)}</div>
                <div class="lf-success-detail">${escHtml(successBanner.note)}</div>
                <button type="button" id="lf-next-word-btn" class="lf-btn-primary">
                  ${wordIndex + 1 >= queue.length ? 'Finish Burst' : 'Next Word'}
                </button>
              </div>`
            : ''
        }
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
    stageEl.querySelector('#lf-extra-support-btn')?.addEventListener('click', () => {
      markGestureUnlocked();
      prefs.extraSupport = !prefs.extraSupport;
      saveForgePrefs(prefs);
      cohortCfg = getCohortConfig(unitId, prefs.extraSupport);
      if (prefs.extraSupport && currentCard) {
        practiceMode = 'guided';
        currentCard.activeStage = 1;
        currentCard.inTrickyBeat = false;
        currentCard.trickyCheckDone = false;
        stage1Phase = 'study';
        buildTileBankForCard(currentCard.word, 1);
      }
      showDefinition = cohortCfg.showDefinitionByDefault || showDefinition;
      render();
      if (prefs.extraSupport && !prefs.silentRoom && viewMode === 'play') {
        playCurrentWord({ includeSentenceAfter: true });
      }
    });

    stageEl.querySelector('#lf-display-toggle-btn')?.addEventListener('click', () => {
      markGestureUnlocked();
      displayMenuOpen = !displayMenuOpen;
      render();
    });

    stageEl.querySelector('#lf-spacing-btn')?.addEventListener('click', () => {
      markGestureUnlocked();
      prefs.spacing = prefs.spacing === 'default' ? 'wide' : prefs.spacing === 'wide' ? 'extra' : 'default';
      saveForgePrefs(prefs);
      render();
    });

    stageEl.querySelector('#lf-silent-btn')?.addEventListener('click', () => {
      markGestureUnlocked();
      prefs.silentRoom = !prefs.silentRoom;
      saveForgePrefs(prefs);
      if (prefs.silentRoom) stopSpeechAndAudio();
      render();
    });

    stageEl.querySelector('#lf-mode-btn')?.addEventListener('click', () => {
      markGestureUnlocked();
      practiceMode = practiceMode === 'guided' ? 'dictation' : 'guided';
      startBurst();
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
        speakText(term, { audioUrl: found?.audio?.word_url || null, kind: 'word' });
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

    stageEl.querySelector('#lf-show-def-btn')?.addEventListener('click', () => {
      markGestureUnlocked();
      showDefinition = true;
      render();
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
