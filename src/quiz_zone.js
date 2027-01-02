import {
  updateLeitnerBox,
  saveProgress,
  recordQuestionResult,
  getWeakSpots,
  clearWeakSpots,
  generateQuestionId,
} from './storage.js';
import { state } from './state.js';
import { recordRetrievalXp, recordFlashcardCardMastery } from './engine/study_xp_tracker.js';
import {
  getUnitRelicCollectionSync as getUnitRelicCollection,
  isMuseumExcludedUnit,
} from './data/unit_runtime_loader.js';
import { getUnitCabinetProgress } from './engine/museum_state_lite.js';
import './engine/confidence_calibration.css';
import {
  isCalibrationEnabled,
  setCalibrationEnabled,
  getCalibrationCopy,
  createCalibrationSession,
  getDueTraps,
  renderCalibrationToggleHTML,
  renderConfidenceBarHTML,
  renderCalibrationFeedbackHTML,
  renderCalibrationMirrorHTML,
} from './engine/confidence_calibration.js';
import { isKs2UnitId } from './utils/ks2_mode.js';
import { filterAqaHeLessonQuiz } from './engine/aqa_he_cohort_filter.js';
import { isPeopleStudioV2Unit } from './data/people_v2_units.js';

export function renderQuizZone(container, unitData) {
  // --- 1. DATA PREPARATION ---
  const curUnit = unitData.id || window.currentUnitId || '';
  const isKs2Quiz = isKs2UnitId(curUnit, unitData);
  const hasPeopleStudio =
    isPeopleStudioV2Unit(curUnit) &&
    Array.isArray(unitData?.key_individuals) &&
    unitData.key_individuals.length > 0;
  const calCopy = getCalibrationCopy(isKs2Quiz);
  let quizPack = [];
  let masterBank = [];
  let vocabBank = [];
  let portraitBank = [];
  let examClinicPack = [];

  let groupedLevels = {};
  let groupedFlashcardLevels = {};
  let groupedExamLevels = {};

  // Dynamically build banks (for GCSE `cme_new`, keep `lesson_0` 1915–39 in its individual topic card
  // for class teaching, but exclude it from full-course `quizPack`/`masterBank`/`vocabBank` exam sprints)
  if (unitData.lessons) {
    unitData.lessons.forEach((l, lIdx) => {
      const isPreSpecContextLesson = curUnit === 'cme_new' && (lIdx === 0 || l.id === 'lesson_0');
      let topicKey = l.title; // e.g. "KT1.1: What did Medieval people..."

      if (!groupedLevels[topicKey]) {
        groupedLevels[topicKey] = { title: topicKey, questions: [] };
      }
      if (!groupedFlashcardLevels[topicKey]) {
        groupedFlashcardLevels[topicKey] = { title: topicKey, questions: [] };
      }

      const addQuestion = (q, options, a, img, explanation = '') => {
        const qId = generateQuestionId(curUnit, l.title, q);
        const questionObj = { id: qId, q, a, options, img, source: l.title, explanation };
        if (!isPreSpecContextLesson) quizPack.push(questionObj);
        groupedLevels[topicKey].questions.push(questionObj);
      };

      // For quizPack (structured quizzes)
      const rawLessonQuiz = l.quiz || l.quick_quiz || l.quiz_questions;
      const lessonQuiz = filterAqaHeLessonQuiz(curUnit, l.id || `lesson_${lIdx + 1}`, rawLessonQuiz);
      if (lessonQuiz && Array.isArray(lessonQuiz)) {
        lessonQuiz.forEach((q) => {
          const qText = q.question || q.q;
          if (qText === 'Who is this historical figure?') {
            const qId = generateQuestionId(curUnit, l.title, q.img || qText);
            portraitBank.push({
              id: qId,
              q: qText,
              a: q.options ? q.options[q.answer] : q.a,
              options: q.options,
              img: q.img,
              source: l.title,
            });
          } else {
            // Handle cases where the answer might be an index instead of text, and ensure robust option handling
            let answerText = q.a || q.answer;
            if (q.options && typeof q.answer === 'number') {
              answerText = q.options[q.answer];
            }
            addQuestion(qText, q.options, answerText, q.img, q.explanation || '');
          }
        });
      }

      // For exam clinic questions (structured exam-focused quizzes)
      const lessonExam = l.exam_clinic;
      if (lessonExam && Array.isArray(lessonExam)) {
        if (!groupedExamLevels[topicKey]) {
          groupedExamLevels[topicKey] = { title: topicKey, questions: [] };
        }
        lessonExam.forEach((q) => {
          const qText = q.question || q.q;
          let answerText = q.a || q.answer;
          if (q.options && typeof q.answer === 'number') {
            answerText = q.options[q.answer];
          }
          const qId = generateQuestionId(curUnit, l.title, qText);
          const questionObj = {
            id: qId,
            q: qText,
            options: q.options,
            a: answerText,
            img: q.img,
            source: l.title,
            explanation: q.explanation || q.historian_explanation || '',
            isExamClinic: true,
          };
          examClinicPack.push(questionObj);
          groupedExamLevels[topicKey].questions.push(questionObj);
        });
      }
      if (
        (!lessonQuiz || lessonQuiz.length === 0) &&
        l.do_now &&
        !l.do_now.is_baseline &&
        (l.do_now.type === 'questions' ||
          l.do_now.type === 'retrieval_starter' ||
          l.do_now.items) &&
        l.do_now.items
      ) {
        l.do_now.items.forEach((item) => {
          addQuestion(item.question || item.q, null, item.answer || item.a);
        });
      }

      // For Vocab and Flashcards (masterBank)
      const addFlashcard = (q, a) => {
        const qId = generateQuestionId(curUnit, l.title, q);
        const questionObj = { id: qId, q, a, source: l.title };
        if (!isPreSpecContextLesson) masterBank.push(questionObj);
        groupedFlashcardLevels[topicKey].questions.push(questionObj);
      };

      if (l.vocab) {
        l.vocab.forEach((v) => {
          if (!isPreSpecContextLesson) vocabBank.push({ term: v.term, definition: v.definition });
          if (isKs2Quiz) {
            addFlashcard(`What does "${v.term}" mean?`, v.definition);
            addFlashcard(`Which key word means: "${v.definition}"?`, v.term);
          } else {
            addFlashcard(`What is the definition of "${v.term}"?`, v.definition);
            addFlashcard(`Which term matches this definition: "${v.definition}"?`, v.term);
          }
        });
      }
      if (lessonQuiz && Array.isArray(lessonQuiz) && lessonQuiz.length > 0) {
        lessonQuiz.forEach((item) => {
          const qText = item.question || item.q;
          const aText =
            item.options && typeof item.answer === 'number'
              ? item.options[item.answer]
              : item.a || item.answer;
          if (qText && aText && qText !== 'Who is this historical figure?') {
            addFlashcard(qText, aText);
          }
        });
      } else if (
        l.do_now &&
        !l.do_now.is_baseline &&
        (l.do_now.type === 'questions' || l.do_now.type === 'retrieval_starter' || l.do_now.items)
      ) {
        const items = l.do_now.items || l.do_now.tasks || [];
        items.forEach((item) => {
          const qText = item.question || item.q;
          const aText = item.answer || item.a;
          if (qText && aText) {
            addFlashcard(qText, aText);
          }
        });
      }
      if (l.knowledge_check) {
        l.knowledge_check.forEach((item) => {
          addFlashcard(item.question, item.answer);
        });
      }
    });
  }

  // Deduplicate
  masterBank = masterBank.filter((v, i, a) => a.findIndex((t) => t.q === v.q) === i);
  vocabBank = vocabBank.filter((v, i, a) => a.findIndex((t) => t.term === v.term) === i);

  if (quizPack.length === 0 && masterBank.length === 0) {
    container.innerHTML = `<div style="padding: 40px; text-align: center; color: #64748b;">No quiz or revision data available for this unit.</div>`;
    return;
  }

  // Level setup
  const levels = Object.values(groupedLevels).filter((lvl) => lvl.questions.length > 0);
  const bossQuestions = [...quizPack].sort(() => 0.5 - Math.random()).slice(0, 15);

  // Spaced Repetition Weak Spots helpers
  const getActiveWeak = () => getWeakSpots(curUnit);
  const initialWeak = getActiveWeak();
  const initialWeakCount = initialWeak.length;
  const initialRedCount = initialWeak.filter((w) => w.tier === 'red').length;
  const initialAmberCount = initialWeak.filter((w) => w.tier === 'amber').length;
  const initialDueTraps = getDueTraps(curUnit);

  const hasUnitMuseum = Boolean(
    curUnit && !isMuseumExcludedUnit(curUnit) && getUnitRelicCollection(curUnit),
  );
  const unitMuseumProg = hasUnitMuseum ? getUnitCabinetProgress(curUnit) : null;
  const safeMuseumUnit = String(curUnit || '').replace(/'/g, "\\'");
  const museumHeaderPillHtml = unitMuseumProg?.collection
    ? `<div style="margin-top: 10px;">
         <button
           type="button"
           id="quiz-zone-museum-pill"
           onclick="window.hhOpenMuseumCabinet && window.hhOpenMuseumCabinet({ unitId: '${safeMuseumUnit}' });"
           style="display: inline-flex; align-items: center; gap: 7px; padding: 6px 14px; border-radius: 999px; border: 1.5px solid rgba(251, 191, 36, 0.55); background: rgba(15, 23, 42, 0.72); color: #fde68a; font-size: 0.82rem; font-weight: 800; cursor: pointer; box-shadow: 0 4px 12px rgba(2, 6, 23, 0.25);"
         >
           <span>🏛️ Museum Archive (<span class="hh-museum-live-count" data-museum-unit="${curUnit}">${unitMuseumProg.unlockedCount}/${unitMuseumProg.total}</span>)</span>
         </button>
       </div>`
    : '';

  // --- 2. UI SHELL ---
  container.innerHTML = `
        <style>
          #quiz-feedback:empty { display: none !important; margin-top: 0 !important; min-height: 0 !important; }
        </style>
        <div style="max-width: 880px; margin: 0 auto; padding-bottom: 36px; font-family: 'Inter', sans-serif;">
            <div style="text-align: center; margin-bottom: 16px;">
                <h1 style="font-size: 2rem; color: #ffffff; margin: 0 0 6px 0; font-weight: 800; letter-spacing: -0.5px; text-shadow: 0 2px 10px rgba(0,0,0,0.3);"><i class="fa-solid fa-gamepad" style="color: #60a5fa;"></i> ${isKs2Quiz ? 'Quiz &amp; Flashcard Zone' : 'Interactive Revision Hub'}</h1>
                <p style="color: #cbd5e1; font-size: 0.98rem; margin: 0; text-shadow: 0 1px 3px rgba(0,0,0,0.2);">${isKs2Quiz ? 'Pick a quiz or card game below to test what you have discovered!' : 'Select a game mode below to test your historical recall.'}</p>
                ${museumHeaderPillHtml}
            </div>

            <!-- QUICK WEAK SPOTS BANNER -->
            <div id="weak-spots-quick-banner" style="background: ${isKs2Quiz ? 'linear-gradient(135deg, #fffbeb, #fef3c7)' : 'linear-gradient(135deg, #fef2f2, #fee2e2)'}; border: 1.5px solid ${isKs2Quiz ? '#fcd34d' : '#fca5a5'}; border-radius: 12px; padding: 12px 18px; margin-bottom: 16px; display: ${initialWeakCount > 0 ? 'flex' : 'none'}; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; box-shadow: 0 4px 12px rgba(0,0,0,0.08);">
                <div style="display: flex; align-items: center; gap: 14px;">
                    <div style="width: 42px; height: 42px; border-radius: 50%; background: ${isKs2Quiz ? '#fef3c7' : '#fee2e2'}; display: flex; align-items: center; justify-content: center; color: ${isKs2Quiz ? '#d97706' : '#dc2626'}; font-size: 1.25rem; border: 2px solid ${isKs2Quiz ? '#fbbf24' : '#fca5a5'};">
                        <i class="fa-solid ${isKs2Quiz ? 'fa-star' : 'fa-crosshairs'}"></i>
                    </div>
                    <div>
                        <div class="weak-banner-title" style="font-weight: 800; color: ${isKs2Quiz ? '#92400e' : '#991b1b'}; font-size: 1rem;">${isKs2Quiz ? `Practice Boost: ${initialWeakCount} Tricky ${initialWeakCount === 1 ? 'Question' : 'Questions'} to Try Again!` : `Spaced Repetition: ${initialWeakCount} Target Questions Need Review`}</div>
                        <div class="weak-banner-sub" style="font-size: 0.84rem; color: ${isKs2Quiz ? '#78350f' : '#7f1d1d'};">${isKs2Quiz ? 'Turn tricky questions into gold stars with a quick practice round!' : `${initialRedCount} Urgent (Red) &bull; ${initialAmberCount} Recovering (Amber) &bull; Master them with a 1-click rapid recall test`}</div>
                    </div>
                </div>
                <button id="btn-quick-drill-weak" style="background: ${isKs2Quiz ? '#d97706' : '#dc2626'}; color: #ffffff; border: none; padding: 9px 18px; border-radius: 6px; font-weight: 800; font-size: 0.88rem; cursor: pointer; display: flex; align-items: center; gap: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.2); transition: all 0.15s ease;">
                    <i class="fa-solid fa-bolt" style="color: #fef08a;"></i> ${isKs2Quiz ? 'Practise Tricky Questions' : 'Drill My Weak Spots'}
                </button>
            </div>

            <!-- 7-DAY DUE TRAPS WARM-UP BANNER (OPT-IN) -->
            <div id="due-traps-quick-banner" style="background: linear-gradient(135deg, #fffbeb, #eef2ff); border: 1.5px solid #818cf8; border-radius: 12px; padding: 12px 18px; margin-bottom: 16px; display: ${initialDueTraps.length > 0 ? 'flex' : 'none'}; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; box-shadow: 0 4px 12px rgba(79,70,229,0.08);">
                <div style="display: flex; align-items: center; gap: 14px;">
                    <div style="width: 42px; height: 42px; border-radius: 50%; background: #fef3c7; display: flex; align-items: center; justify-content: center; color: #b45309; font-size: 1.2rem; border: 2px solid #818cf8; flex-shrink: 0;">
                        <i class="fa-solid fa-compass"></i>
                    </div>
                    <div>
                        <div class="due-traps-title" style="font-weight: 800; color: #312e81; font-size: 0.98rem;">${calCopy.dueBannerTitle(initialDueTraps.length)}</div>
                        <div class="due-traps-sub" style="font-size: 0.84rem; color: #475569;">${calCopy.dueBannerSub}</div>
                    </div>
                </div>
                <button type="button" id="btn-quick-due-traps" style="background: #4f46e5; color: #ffffff; border: none; padding: 9px 18px; border-radius: 8px; font-weight: 800; font-size: 0.86rem; cursor: pointer; display: inline-flex; align-items: center; gap: 7px;">
                    <i class="fa-solid fa-rotate-left"></i> ${calCopy.dueBannerBtn}
                </button>
            </div>

            <!-- MODE SELECT MENU -->
            <div id="mode-select-container">
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px;">
                    <!-- TARGETED WEAKNESS / TRICKY QUESTIONS MODE CARD -->
                    <div style="border: 2px solid ${isKs2Quiz ? '#f59e0b' : '#ef4444'}; border-radius: 12px; padding: 25px; text-align: center; cursor: pointer; transition: 0.2s; background: ${isKs2Quiz ? '#fffbeb' : '#fff5f5'}; position: relative;" id="btn-mode-weak-spots">
                        <div style="position: relative; display: inline-block;">
                            <i class="fa-solid ${isKs2Quiz ? 'fa-star' : 'fa-crosshairs'}" style="font-size: 3rem; color: ${isKs2Quiz ? '#d97706' : '#dc2626'}; margin-bottom: 15px;"></i>
                            <span id="weak-spots-count-badge" style="display: ${initialWeakCount > 0 ? 'inline-block' : 'none'}; position: absolute; top: -6px; right: -18px; background: ${isKs2Quiz ? '#d97706' : '#dc2626'}; color: white; border-radius: 999px; padding: 2px 8px; font-size: 0.78rem; font-weight: 800; border: 2px solid #ffffff; box-shadow: 0 2px 5px rgba(0,0,0,0.2);">${initialWeakCount}</span>
                        </div>
                        <h3 style="margin:0 0 10px 0; color: ${isKs2Quiz ? '#92400e' : '#991b1b'}; font-size: 1.5rem;">${isKs2Quiz ? 'Tricky Questions' : 'Targeted Weakness'}</h3>
                        <p id="weak-spots-card-desc" style="color: #64748b; margin:0;">${initialWeakCount === 0 ? (isKs2Quiz ? '🌟 0 tricky questions right now — you are flying through this topic!' : '🎉 0 weak spots! You are 100% on target across this unit.') : isKs2Quiz ? `Practise the ${Math.min(10, initialWeakCount)} ${initialWeakCount === 1 ? 'question' : 'questions'} you missed last time and turn them into stars!` : `${Math.min(10, initialWeakCount)}-question rapid recall drill focusing ONLY on your missed questions (${initialRedCount} Red, ${initialAmberCount} Amber).`}</p>
                    </div>

                    <div style="border: 2px solid #e2e8f0; border-radius: 12px; padding: 25px; text-align: center; cursor: pointer; transition: 0.2s;" onmouseover="this.style.borderColor='#1e3a8a'; this.style.background='#f8fafc';" onmouseout="this.style.borderColor='#e2e8f0'; this.style.background='white';" id="btn-mode-levels">
                        <i class="fa-solid fa-layer-group" style="font-size: 3rem; color: #3b82f6; margin-bottom: 15px;"></i>
                        <h3 style="margin:0 0 10px 0; color: #1e3a8a; font-size: 1.5rem;">${isKs2Quiz ? 'Enquiry Quizzes' : 'Topic Quizzes'}</h3>
                        <p style="color: #64748b; margin:0;">${isKs2Quiz ? 'Step-by-step quizzes for every enquiry in this unit.' : 'Tracked, structured quizzes mapped to the A4 pack.'}</p>
                    </div>
                    ${
                      examClinicPack.length > 0
                        ? `
                    <div style="border: 2px solid #8b5cf6; border-radius: 12px; padding: 25px; text-align: center; cursor: pointer; transition: 0.2s; background: #faf5ff;" onmouseover="this.style.borderColor='#7c3aed'; this.style.background='#f3e8ff';" onmouseout="this.style.borderColor='#8b5cf6'; this.style.background='#faf5ff';" id="btn-mode-exam-clinic">
                        <i class="fa-solid fa-graduation-cap" style="font-size: 3rem; color: #8b5cf6; margin-bottom: 15px;"></i>
                        <h3 style="margin:0 0 10px 0; color: #6d28d9; font-size: 1.5rem;">GCSE Exam Clinic</h3>
                        <p style="color: #64748b; margin:0;">${examClinicPack.length} questions on consequence &amp; importance stems with historian explanations.</p>
                    </div>
                    `
                        : ''
                    }
                    <div style="border: 2px solid #e2e8f0; border-radius: 12px; padding: 25px; text-align: center; cursor: pointer; transition: 0.2s;" onmouseover="this.style.borderColor='#1e3a8a'; this.style.background='#f8fafc';" onmouseout="this.style.borderColor='#e2e8f0'; this.style.background='white';" id="btn-mode-flashcard">
                        <i class="fa-solid fa-bolt" style="font-size: 3rem; color: #f59e0b; margin-bottom: 15px;"></i>
                        <h3 style="margin:0 0 10px 0; color: #1e3a8a; font-size: 1.5rem;">Flashcard Frenzy</h3>
                        <p style="color: #64748b; margin:0;">10 random quick-fire questions. ${masterBank.length} questions available.</p>
                    </div>
                    <div style="border: 2px solid #e2e8f0; border-radius: 12px; padding: 25px; text-align: center; cursor: pointer; transition: 0.2s;" onmouseover="this.style.borderColor='#1e3a8a'; this.style.background='#f8fafc';" onmouseout="this.style.borderColor='#e2e8f0'; this.style.background='white';" id="btn-mode-vocab">
                        <i class="fa-solid fa-link" style="font-size: 3rem; color: #10b981; margin-bottom: 15px;"></i>
                        <h3 style="margin:0 0 10px 0; color: #1e3a8a; font-size: 1.5rem;">Vocab Match-Up</h3>
                        <p style="color: #64748b; margin:0;">Drag and drop to match 5 key terms to their definitions.</p>
                    </div>
                    ${
                      portraitBank.length > 0
                        ? `
                    <div style="border: 2px solid #e2e8f0; border-radius: 12px; padding: 25px; text-align: center; cursor: pointer; transition: 0.2s;" onmouseover="this.style.borderColor='#1e3a8a'; this.style.background='#f8fafc';" onmouseout="this.style.borderColor='#e2e8f0'; this.style.background='white';" id="btn-mode-portrait">
                        <i class="fa-solid fa-user-tie" style="font-size: 3rem; color: #db2777; margin-bottom: 15px;"></i>
                        <h3 style="margin:0 0 10px 0; color: #1e3a8a; font-size: 1.5rem;">Who Am I? (Portraits)</h3>
                        <p style="color: #64748b; margin:0;">Identify ${portraitBank.length} historical figures by their portraits.</p>
                    </div>
                    `
                        : ''
                    }
                    ${
                      hasPeopleStudio
                        ? `
                    <div style="border: 2px solid #0d9488; border-radius: 12px; padding: 25px; text-align: center; cursor: pointer; transition: 0.2s; background: rgba(13, 148, 136, 0.05);" onmouseover="this.style.borderColor='#0f766e'; this.style.background='rgba(13, 148, 136, 0.1)';" onmouseout="this.style.borderColor='#0d9488'; this.style.background='rgba(13, 148, 136, 0.05)';" id="btn-mode-trading-cards">
                        <i class="fa-solid fa-users-rectangle" style="font-size: 3rem; color: #0d9488; margin-bottom: 15px;"></i>
                        <h3 style="margin:0 0 10px 0; color: #0f766e; font-size: 1.5rem;">People &amp; Organisations</h3>
                        <p style="color: #64748b; margin:0;">Specification-anchored archival dossiers for the key people and organisations of this unit.</p>
                    </div>
                    `
                        : ''
                    }
                    <div style="border: 2px solid #06b6d4; border-radius: 12px; padding: 25px; text-align: center; cursor: pointer; transition: 0.2s; background: rgba(6, 182, 212, 0.05);" onmouseover="this.style.borderColor='#0891b2'; this.style.background='rgba(6, 182, 212, 0.1)';" onmouseout="this.style.borderColor='#06b6d4'; this.style.background='rgba(6, 182, 212, 0.05)';" id="btn-mode-falling-blocks">
                        <i class="fa-solid fa-gamepad" style="font-size: 3rem; color: #06b6d4; margin-bottom: 15px;"></i>
                        <h3 style="margin:0 0 10px 0; color: #0891b2; font-size: 1.5rem;">7-Game Revision Games Hub</h3>
                        <p style="color: #64748b; margin:0;">Siege Defence, Examiner's Red Pen, Domino Chain, Timeline Blitz, Connections Wall, 60s Boss Sprint &amp; Archive Detective.</p>
                    </div>
                </div>
            </div>

            <!-- SHARED GAME CONTAINER -->
            <div id="quiz-ui-container" style="display: none; margin-top: 20px;"></div>
        </div>
    `;

  // References
  const modeSelect = container.querySelector('#mode-select-container');
  const uiContainer = container.querySelector('#quiz-ui-container');
  let activeMode = null;

  function refreshWeakSpotUI() {
    const activeWeak = getActiveWeak();
    const count = activeWeak.length;
    const redCount = activeWeak.filter((w) => w.tier === 'red').length;
    const amberCount = activeWeak.filter((w) => w.tier === 'amber').length;

    const badge = container.querySelector('#weak-spots-count-badge');
    if (badge) {
      badge.textContent = count;
      badge.style.display = count > 0 ? 'inline-block' : 'none';
    }

    const desc = container.querySelector('#weak-spots-card-desc');
    if (desc) {
      if (count === 0) {
        desc.innerHTML = '🎉 0 weak spots! You are 100% on target across this unit.';
      } else {
        desc.innerHTML = `${Math.min(10, count)}-question rapid recall drill focusing ONLY on your missed questions (${redCount} Red, ${amberCount} Amber).`;
      }
    }

    const quickBanner = container.querySelector('#weak-spots-quick-banner');
    if (quickBanner) {
      if (count === 0) {
        quickBanner.style.display = 'none';
      } else {
        quickBanner.style.display = 'flex';
        const sub = quickBanner.querySelector('.weak-banner-sub');
        if (sub) {
          sub.textContent = isKs2Quiz
            ? 'Turn tricky questions into gold stars with a quick practice round!'
            : `${redCount} Urgent (Red) • ${amberCount} Recovering (Amber) • Master them with a 1-click rapid recall test`;
        }
        const title = quickBanner.querySelector('.weak-banner-title');
        if (title) {
          title.textContent = isKs2Quiz
            ? `Practice Boost: ${count} Tricky ${count === 1 ? 'Question' : 'Questions'} to Try Again!`
            : `Spaced Repetition: ${count} Target Questions Need Review`;
        }
      }
    }

    const dueBanner = container.querySelector('#due-traps-quick-banner');
    if (dueBanner) {
      const dueNow = getDueTraps(curUnit);
      if (dueNow.length === 0) {
        dueBanner.style.display = 'none';
      } else {
        dueBanner.style.display = 'flex';
        const tEl = dueBanner.querySelector('.due-traps-title');
        if (tEl) tEl.textContent = calCopy.dueBannerTitle(dueNow.length);
      }
    }
  }

  function startWeakSpotsDrill() {
    activeMode = 'weak_spots';
    const activeWeak = getActiveWeak();

    if (activeWeak.length === 0) {
      modeSelect.style.display = 'none';
      uiContainer.style.display = 'block';
      uiContainer.innerHTML = `
        <div style="background: white; border-radius: 12px; padding: 40px 30px; box-shadow: 0 10px 25px rgba(0,0,0,0.05); text-align: center; max-width: 600px; margin: 0 auto;">
          <div style="font-size: 4rem; color: #16a34a; margin-bottom: 15px;"><i class="fa-solid fa-circle-check"></i></div>
          <h2 style="font-size: 1.8rem; color: #0f172a; margin-bottom: 10px; font-weight: 800;">0 Weak Spots!</h2>
          <p style="color: #475569; font-size: 1.05rem; line-height: 1.5; margin-bottom: 25px;">
            You have zero missed questions on your spaced repetition radar. You're 100% on target!
          </p>
          <div style="display: flex; gap: 10px; justify-content: center; flex-wrap: wrap;">
            <button id="btn-weak-back-menu" style="background: #1e3a8a; color: white; border: none; padding: 10px 20px; border-radius: 6px; font-weight: 700; cursor: pointer;">
              <i class="fa-solid fa-arrow-left"></i> Return to Menu
            </button>
            <button id="btn-weak-try-ultimate" style="background: #f59e0b; color: #0f172a; border: none; padding: 10px 20px; border-radius: 6px; font-weight: 800; cursor: pointer;">
              <i class="fa-solid fa-crown"></i> Challenge The Ultimate Test
            </button>
          </div>
        </div>
      `;
      uiContainer.querySelector('#btn-weak-back-menu').addEventListener('click', () => {
        uiContainer.style.display = 'none';
        modeSelect.style.display = 'block';
        refreshWeakSpotUI();
      });
      uiContainer.querySelector('#btn-weak-try-ultimate').addEventListener('click', () => {
        startQuiz(bossQuestions, 'The Ultimate Test', true);
      });
      return;
    }

    // Prioritize Red first, then Amber, then by most missed
    const drillSet = activeWeak.slice(0, 10).map((w) => {
      let options = w.options;
      if (!options || options.length < 2) {
        const poolAnswers = quizPack.map((qp) => qp.a).filter((ans) => ans && ans !== w.a);
        const wrongSample = poolAnswers.sort(() => 0.5 - Math.random()).slice(0, 3);
        while (wrongSample.length < 3) wrongSample.push('Alternative Historical Factor');
        options = [w.a, ...wrongSample].sort(() => 0.5 - Math.random());
      }
      return {
        id: w.id,
        q: w.q,
        a: w.a,
        options: options,
        img: w.img,
        source: w.source || 'Targeted Weak Spot',
        explanation:
          w.explanation ||
          (w.tier === 'red'
            ? '⚠️ High-Priority Weak Spot (Red) - Master this specification point!'
            : '🔄 Reviewing Amber Weak Spot - One more correct recall to master!'),
        isWeakSpotDrill: true,
        tier: w.tier,
      };
    });

    modeSelect.style.display = 'none';
    uiContainer.style.display = 'block';
    startQuiz(drillSet, `🎯 Targeted Weakness Drill (${drillSet.length} Questions)`, true);
  }

  // Menu Navigation
  const btnWeakSpots = container.querySelector('#btn-mode-weak-spots');
  if (btnWeakSpots) {
    btnWeakSpots.addEventListener('click', () => {
      startWeakSpotsDrill();
    });
  }

  const btnQuickDrillWeak = container.querySelector('#btn-quick-drill-weak');
  if (btnQuickDrillWeak) {
    btnQuickDrillWeak.addEventListener('click', () => {
      startWeakSpotsDrill();
    });
  }

  const btnQuickDueTraps = container.querySelector('#btn-quick-due-traps');
  if (btnQuickDueTraps) {
    btnQuickDueTraps.addEventListener('click', () => {
      const dueNow = getDueTraps(curUnit);
      if (dueNow.length === 0) return;
      const trapSet = dueNow.map((t) => {
        let options = t.options;
        if (!options || options.length < 2) {
          const poolAnswers = quizPack.map((qp) => qp.a).filter((ans) => ans && ans !== t.a);
          const wrongSample = poolAnswers.sort(() => 0.5 - Math.random()).slice(0, 3);
          while (wrongSample.length < 3) wrongSample.push('Alternative Historical Factor');
          options = [t.a, ...wrongSample].sort(() => 0.5 - Math.random());
        }
        return {
          id: t.id,
          q: t.q,
          a: t.a,
          options,
          source: t.source || (isKs2Quiz ? 'Memory Re-Check' : '7-Day Trap Re-Check'),
          explanation: t.explanation || '',
        };
      });
      modeSelect.style.display = 'none';
      uiContainer.style.display = 'block';
      startQuiz(
        trapSet,
        isKs2Quiz ? `🧭 Memory Re-Check (${trapSet.length})` : `🧭 7-Day Trap Re-Check (${trapSet.length})`,
        true,
      );
    });
  }

  container.querySelector('#btn-mode-levels').addEventListener('click', () => {
    activeMode = 'levels';
    modeSelect.style.display = 'none';
    uiContainer.style.display = 'block';
    renderLevelSelect(false);
  });

  if (examClinicPack.length > 0) {
    const btnExamClinic = container.querySelector('#btn-mode-exam-clinic');
    if (btnExamClinic) {
      btnExamClinic.addEventListener('click', () => {
        activeMode = 'exam_clinic';
        modeSelect.style.display = 'none';
        uiContainer.style.display = 'block';
        renderLevelSelect(false, true);
      });
    }
  }

  container.querySelector('#btn-mode-flashcard').addEventListener('click', () => {
    activeMode = 'flashcard';
    modeSelect.style.display = 'none';
    uiContainer.style.display = 'block';
    startFlashcardFrenzy();
  });

  container.querySelector('#btn-mode-vocab').addEventListener('click', () => {
    activeMode = 'vocab';
    modeSelect.style.display = 'none';
    uiContainer.style.display = 'block';
    startVocabMatchUp();
  });

  if (portraitBank.length > 0) {
    container.querySelector('#btn-mode-portrait').addEventListener('click', () => {
      activeMode = 'portrait';
      modeSelect.style.display = 'none';
      uiContainer.style.display = 'block';
      startQuiz(portraitBank, 'Who Am I? (Portraits)', false);
    });
  }

  if (hasPeopleStudio) {
    const btnTrading = container.querySelector('#btn-mode-trading-cards');
    if (btnTrading) {
      btnTrading.addEventListener('click', () => {
        if (typeof window.switchView === 'function') {
          window.switchView('individuals', curUnit || window.currentUnitId);
        }
      });
    }
  }

  const btnArcade = container.querySelector('#btn-mode-falling-blocks');
  if (btnArcade) {
    btnArcade.addEventListener('click', () => {
      if (typeof window.launchUnitArcade === 'function') {
        window.launchUnitArcade(curUnit, 'all', 'lobby');
      } else if (typeof window.switchView === 'function') {
        window.switchView('arcade', curUnit);
      }
    });
  }

  function shuffleArray(array) {
    const newArr = [...array];
    for (let i = newArr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
    }
    return newArr;
  }

  // ==========================================
  // 1. LEVELLED QUIZZES LOGIC
  // ==========================================
  function renderLevelSelect(isFlashcard = false, isExamClinic = false) {
    let currentLevels = isFlashcard
      ? Object.values(groupedFlashcardLevels).filter((lvl) => lvl.questions.length > 0)
      : isExamClinic
        ? Object.values(groupedExamLevels).filter((lvl) => lvl.questions.length > 0)
        : levels;

    const groupings = unitData.groupings || unitData.workbooks || [];
    let filterPillsHtml = '';
    if (groupings.length > 1) {
      filterPillsHtml = `
        <div class="level-filter-bar" style="display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 20px;">
          <button class="level-filter-pill active" data-filter="all" style="background: #1e3a8a; color: #ffffff; border: none; padding: 6px 14px; border-radius: 999px; font-size: 0.82rem; font-weight: 700; cursor: pointer; transition: all 0.15s ease;">All Topics</button>
          ${groupings
            .map((g) => {
              const prefix = g.prefix || g.id;
              const name = g.name || g.title || prefix;
              return `<button class="level-filter-pill" data-filter="${prefix}" style="background: #f1f5f9; color: #475569; border: 1px solid #cbd5e1; padding: 6px 14px; border-radius: 999px; font-size: 0.82rem; font-weight: 600; cursor: pointer; transition: all 0.15s ease;">${name}</button>`;
            })
            .join('')}
        </div>
      `;
    }

    const titlePrefix = isFlashcard
      ? 'Select a Flashcard Deck'
      : isExamClinic
        ? 'Select a GCSE Exam Clinic Topic'
        : 'Select a Subtopic Quiz';

    const activeWeakList = getActiveWeak();
    let levelHtml = `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; flex-wrap: wrap; gap: 10px;">
                <h2 style="color: #0f172a; margin: 0;">${titlePrefix}</h2>
                <div style="display: flex; gap: 8px; align-items: center;">
                  ${
                    activeWeakList.length > 0
                      ? `<button id="btn-level-drill-weak" style="background: #dc2626; color: white; border: none; padding: 7px 14px; border-radius: 6px; font-weight: 800; font-size: 0.82rem; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; box-shadow: 0 2px 6px rgba(220,38,38,0.25);"><i class="fa-solid fa-bolt" style="color: #fef08a;"></i> Drill Weak Spots (${activeWeakList.length})</button>`
                      : ''
                  }
                  <button id="btn-back-main" style="background: #f1f5f9; color: #334155; border: 1px solid #cbd5e1; padding: 8px 15px; border-radius: 6px; cursor: pointer;"><i class="fa-solid fa-arrow-left"></i> Back</button>
                </div>
            </div>
            ${filterPillsHtml}
            <div id="quiz-levels-grid" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 15px;">
        `;

    currentLevels.forEach((lvl, index) => {
      const prefix = lvl.title.split(':')[0].trim();
      levelHtml += `
                <div class="quiz-level-card" data-level="${index}" data-title="${lvl.title.replace(/"/g, '&quot;')}" data-prefix="${prefix}" style="background: white; border: 2px solid #e2e8f0; border-radius: 12px; padding: 20px; text-align: center; cursor: pointer; transition: all 0.2s; box-shadow: 0 4px 6px rgba(0,0,0,0.05);">
                    <div style="font-size: 2rem; color: ${isFlashcard ? '#f59e0b' : isExamClinic ? '#8b5cf6' : '#3b82f6'}; margin-bottom: 10px;"><i class="fa-solid ${isFlashcard ? 'fa-bolt' : isExamClinic ? 'fa-graduation-cap' : 'fa-unlock-keyhole'}"></i></div>
                    <span style="display: inline-block; background: #eef2ff; color: #4338ca; font-size: 0.72rem; font-weight: 800; padding: 2px 8px; border-radius: 4px; margin-bottom: 8px;">${prefix}</span>
                    <h3 style="margin: 0 0 5px 0; color: #1e293b; font-size: 1rem; line-height: 1.3;">${lvl.title}</h3>
                    <p style="margin: 0; color: #64748b; font-size: 0.85rem; margin-top: 8px;">${lvl.questions.length} ${isFlashcard ? 'Cards' : 'Questions'}</p>
                </div>
            `;
    });

    if (!isFlashcard) {
      const bossTitle = isExamClinic ? 'Exam Clinic Grand Master' : 'The Ultimate Test';
      const bossSub = isExamClinic ? '15 Random High-Order Exam Questions' : '15 Random Questions';
      levelHtml += `
                <div class="quiz-boss-card" style="background: linear-gradient(135deg, #1e1b4b, #312e81); border: 2px solid #4f46e5; border-radius: 12px; padding: 20px; text-align: center; cursor: pointer; transition: all 0.2s; box-shadow: 0 4px 15px rgba(79, 70, 229, 0.4);">
                    <div style="font-size: 2rem; color: #fbbf24; margin-bottom: 10px;"><i class="fa-solid fa-crown"></i></div>
                    <h3 style="margin: 0 0 5px 0; color: white;">${bossTitle}</h3>
                    <p style="margin: 0; color: #cbd5e1; font-size: 0.9rem;">${bossSub}</p>
                </div>`;
    }
    levelHtml += `</div>`;

    uiContainer.innerHTML = levelHtml;

    uiContainer.querySelector('#btn-back-main').addEventListener('click', () => {
      uiContainer.style.display = 'none';
      modeSelect.style.display = 'block';
    });

    const pills = uiContainer.querySelectorAll('.level-filter-pill');
    pills.forEach((pill) => {
      pill.addEventListener('click', () => {
        pills.forEach((p) => {
          p.style.background = '#f1f5f9';
          p.style.color = '#475569';
          p.style.border = '1px solid #cbd5e1';
          p.classList.remove('active');
        });
        pill.style.background = '#1e293b';
        pill.style.color = '#ffffff';
        pill.style.border = 'none';
        pill.classList.add('active');

        const filter = pill.dataset.filter;
        const levelCards = uiContainer.querySelectorAll('.quiz-level-card');
        levelCards.forEach((c) => {
          const normFilter = filter.replace(/\s+/g, '').toLowerCase();
          const normPrefix = (c.dataset.prefix || '').replace(/\s+/g, '').toLowerCase();
          const normTitle = (c.dataset.title || '').replace(/\s+/g, '').toLowerCase();
          if (
            filter === 'all' ||
            normPrefix.startsWith(normFilter) ||
            normTitle.includes(normFilter)
          ) {
            c.style.display = 'block';
          } else {
            c.style.display = 'none';
          }
        });
      });
    });

    const cards = uiContainer.querySelectorAll('.quiz-level-card');
    cards.forEach((card) => {
      card.addEventListener('mouseover', () => {
        card.style.borderColor = isFlashcard ? '#f59e0b' : '#3b82f6';
        card.style.transform = 'translateY(-3px)';
      });
      card.addEventListener('mouseout', () => {
        card.style.borderColor = '#e2e8f0';
        card.style.transform = 'translateY(0)';
      });
      card.addEventListener('click', () => {
        const idx = parseInt(card.dataset.level);
        if (isFlashcard) {
          startFlashcardUI(currentLevels[idx].questions, currentLevels[idx].title);
        } else {
          startQuiz(currentLevels[idx].questions, currentLevels[idx].title, true);
        }
      });
    });

    if (!isFlashcard) {
      const bossCard = uiContainer.querySelector('.quiz-boss-card');
      bossCard.addEventListener('mouseover', () => {
        bossCard.style.transform = 'translateY(-3px) scale(1.02)';
      });
      bossCard.addEventListener('mouseout', () => {
        bossCard.style.transform = 'translateY(0) scale(1)';
      });
      bossCard.addEventListener('click', () => {
        const bTitle = isExamClinic ? 'Exam Clinic Grand Master' : 'The Ultimate Test';
        const dealFreshBossRound = () => {
          const pool = isExamClinic ? examClinicPack : quizPack;
          const bQuestions = shuffleArray([...pool]).slice(0, 15);
          startQuiz(bQuestions, bTitle, true, dealFreshBossRound);
        };
        dealFreshBossRound();
      });
    }
  }

  function startQuiz(questionsSet, title, trackProgress, onReplay = null) {
    let currentIndex = 0;
    let score = 0;
    const calSession = createCalibrationSession(isKs2Quiz);

    const allAnswers = questionsSet.map((q) => q.a);
    const orderedQuestions = shuffleArray([...questionsSet]);
    const sessionQuestions = orderedQuestions.map((q) => {
      let options = q.options;
      if (!options) {
        const wrongAnswers = allAnswers
          .filter((a) => a !== q.a)
          .sort(() => 0.5 - Math.random())
          .slice(0, 3);
        while (wrongAnswers.length < 3) wrongAnswers.push('Incorrect Option');
        options = [q.a, ...wrongAnswers];
      }
      return { ...q, shuffledOptions: shuffleArray(options) };
    });

    function renderQuestion() {
      if (currentIndex >= sessionQuestions.length) {
        const replayHandler =
          typeof onReplay === 'function'
            ? onReplay
            : () => startQuiz(questionsSet, title, trackProgress);
        renderResults(score, sessionQuestions.length, trackProgress, replayHandler, calSession);
        return;
      }

      const q = sessionQuestions[currentIndex];
      const calEnabled = isCalibrationEnabled();
      let pendingChoice = null;
      let locked = false;

      let qHtml = `
                <div style="background: white; border-radius: 12px; padding: 20px 24px; box-shadow: 0 10px 25px rgba(0,0,0,0.05); text-align: center;">
                    <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; color: #64748b; font-size: 0.88rem;">
                        <span><strong>${title}</strong></span>
                        <div style="display: inline-flex; align-items: center; gap: 10px; flex-wrap: wrap;">
                            ${renderCalibrationToggleHTML({
                              enabled: calEnabled,
                              isKs2: isKs2Quiz,
                              id: 'quiz-cal-toggle',
                            })}
                            <span>Question ${currentIndex + 1} of ${sessionQuestions.length}</span>
                        </div>
                    </div>
                    <h2 style="font-size: 1.35rem; color: #0f172a; margin: 0 0 18px 0; line-height: 1.35;">${q.q}</h2>
                    ${q.img ? `<img src="${q.img}" style="max-height: 210px; max-width: 100%; border-radius: 8px; margin-bottom: 16px; object-fit: contain; box-shadow: 0 4px 10px rgba(0,0,0,0.1);">` : ''}
                    <div id="quiz-options" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 10px; max-width: 740px; margin: 0 auto; text-align: left;">
                        ${q.shuffledOptions
                          .map(
                            (opt, i) => `
                            <button type="button" class="btn-quiz-option quiz-option-btn" data-opt-idx="${i}" data-answer="${opt.replace(/"/g, '&quot;')}" aria-pressed="false" style="display: flex; align-items: center; text-align: left;">
                                <span style="display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; width: 28px; height: 28px; background: #e2e8f0; border-radius: 50%; margin-right: 12px; font-weight: bold; color: #64748b; font-size: 0.85rem;">${String.fromCharCode(65 + i)}</span>
                                <span>${opt}</span>
                            </button>
                        `,
                          )
                          .join('')}
                    </div>
                    <div id="quiz-confidence-slot" class="hh-cal-slot" style="max-width: 740px; margin-left: auto; margin-right: auto;">${
                      calEnabled ? renderConfidenceBarHTML({ isKs2: isKs2Quiz, hasSelection: false }) : ''
                    }</div>
                    <div id="quiz-feedback" style="margin-top: 16px; max-width: 740px; margin-left: auto; margin-right: auto;" aria-live="polite"></div>
                </div>
            `;

      uiContainer.innerHTML = qHtml;

      const btns = uiContainer.querySelectorAll('.quiz-option-btn');
      const confSlot = uiContainer.querySelector('#quiz-confidence-slot');
      const fbEl = uiContainer.querySelector('#quiz-feedback');
      const toggleBtn = uiContainer.querySelector('#quiz-cal-toggle');

      function gradeSelection(selected, confidence) {
        if (locked) return;
        locked = true;
        btns.forEach((b) => {
          b.disabled = true;
          b.classList.remove('hh-cal-option-pending');
        });
        if (confSlot) confSlot.innerHTML = '';

        const correct = q.a;
        const isCorrect = selected === correct;
        const chosenBtn = Array.from(btns).find(
          (b) => q.shuffledOptions[parseInt(b.dataset.optIdx || '0', 10)] === selected,
        );

        if (isCorrect) {
          if (chosenBtn) {
            chosenBtn.style.background = '#dcfce7';
            chosenBtn.style.borderColor = '#22c55e';
            chosenBtn.style.color = '#166534';
          }
          score++;
        } else {
          if (chosenBtn) {
            chosenBtn.style.background = '#fef3c7';
            chosenBtn.style.borderColor = '#f59e0b';
            chosenBtn.style.color = '#78350f';
          }
          const correctBtn = Array.from(btns).find(
            (b) => q.shuffledOptions[parseInt(b.dataset.optIdx || '0', 10)] === correct,
          );
          if (correctBtn) {
            correctBtn.style.background = '#dcfce7';
            correctBtn.style.borderColor = '#22c55e';
            correctBtn.style.color = '#166534';
          }
        }

        const outcome = calSession.record({
          id: q.id,
          unitId: curUnit,
          q: q.q,
          a: q.a,
          options: q.options,
          source: q.source,
          explanation: q.explanation,
          chosen: selected,
          confidence,
          isCorrect,
        });

        if (trackProgress && q.id) {
          recordQuestionResult(q.id, isCorrect, q, curUnit, { confidence });
        }

        if (outcome.uncalibrated) {
          const wasWeak = q.isWeakSpotDrill || (q.id && state.weakSpots && state.weakSpots[q.id]);
          const promoBadge =
            isCorrect && wasWeak
              ? `<span style="display: inline-block; background: #dcfce7; color: #15803d; border: 1px solid #86efac; padding: 2px 8px; border-radius: 4px; font-size: 0.8rem; font-weight: 800; margin-left: 10px;"><i class="fa-solid fa-arrow-trend-up"></i> Promoted to Amber / Mastered!</span>`
              : '';
          fbEl.innerHTML = isCorrect
            ? `<div style="color: #16a34a; font-weight: bold; font-size: 1.15rem;"><i class="fa-solid fa-circle-check"></i> Correct! ${promoBadge}</div>`
            : `<div style="color: #b45309; font-weight: bold; font-size: 1.1rem;"><i class="fa-solid fa-lightbulb"></i> Not quite — the answer is ${correct}</div>`;
          if (q.explanation) {
            const expDiv = document.createElement('div');
            expDiv.className = 'quiz-explanation-box';
            expDiv.style.cssText =
              'margin-top: 12px; padding: 14px 18px; background: #f8fafc; border-left: 4px solid #8b5cf6; border-radius: 6px; font-size: 0.95rem; color: #1e293b; text-align: left; line-height: 1.5; box-shadow: 0 1px 3px rgba(0,0,0,0.05);';
            expDiv.innerHTML = `<strong style="color: #6d28d9; display: block; margin-bottom: 4px; font-size: 0.95rem;">The Explanation:</strong><span>${q.explanation}</span>`;
            fbEl.appendChild(expDiv);
          }
        } else {
          fbEl.innerHTML = renderCalibrationFeedbackHTML({
            outcome,
            chosen: selected,
            correctAnswer: correct,
            explanation: q.explanation,
            isKs2: isKs2Quiz,
          });
        }

        const nextBtn = document.createElement('button');
        nextBtn.type = 'button';
        nextBtn.innerHTML =
          currentIndex === sessionQuestions.length - 1
            ? 'See Results <i class="fa-solid fa-arrow-right"></i>'
            : 'Next Question <i class="fa-solid fa-arrow-right"></i>';
        nextBtn.style.cssText =
          'margin-top: 15px; background: #3b82f6; color: white; border: none; padding: 12px 25px; border-radius: 8px; font-size: 1rem; font-weight: bold; cursor: pointer; transition: background 0.2s;';
        nextBtn.addEventListener('click', () => {
          currentIndex++;
          renderQuestion();
        });
        fbEl.appendChild(nextBtn);
      }

      function bindConfidenceBar() {
        if (!confSlot) return;
        confSlot.querySelectorAll('.hh-cal-btn[data-confidence]').forEach((cBtn) => {
          cBtn.addEventListener('click', () => {
            if (locked || pendingChoice === null) return;
            gradeSelection(pendingChoice, cBtn.dataset.confidence);
          });
        });
      }

      toggleBtn?.addEventListener('click', () => {
        if (locked) return;
        const nextVal = !isCalibrationEnabled();
        setCalibrationEnabled(nextVal);
        toggleBtn.setAttribute('aria-checked', nextVal ? 'true' : 'false');
        toggleBtn.classList.toggle('is-on', nextVal);
        toggleBtn.classList.toggle('is-off', !nextVal);
        const strongEl = toggleBtn.querySelector('strong');
        if (strongEl) strongEl.textContent = nextVal ? 'On' : 'Off';

        if (!nextVal) {
          if (confSlot) confSlot.innerHTML = '';
          if (pendingChoice !== null) {
            gradeSelection(pendingChoice, null);
          }
        } else if (confSlot) {
          confSlot.innerHTML = renderConfidenceBarHTML({
            isKs2: isKs2Quiz,
            hasSelection: pendingChoice !== null,
          });
          bindConfidenceBar();
        }
      });

      btns.forEach((btn) => {
        btn.addEventListener('mouseover', () => {
          if (!btn.disabled && !btn.classList.contains('hh-cal-option-pending')) {
            btn.style.background = '#eff6ff';
            btn.style.borderColor = '#bfdbfe';
          }
        });
        btn.addEventListener('mouseout', () => {
          if (!btn.disabled && !btn.classList.contains('hh-cal-option-pending')) {
            btn.style.background = '#f8fafc';
            btn.style.borderColor = '#e2e8f0';
          }
        });
        btn.addEventListener('click', () => {
          if (btn.disabled || locked) return;
          const optIdx = parseInt(btn.dataset.optIdx || '0', 10);
          const selected = q.shuffledOptions[optIdx];

          if (!isCalibrationEnabled()) {
            gradeSelection(selected, null);
            return;
          }

          pendingChoice = selected;
          btns.forEach((b) => {
            const isThis = b === btn;
            b.classList.toggle('hh-cal-option-pending', isThis);
            b.setAttribute('aria-pressed', isThis ? 'true' : 'false');
            if (!isThis) {
              b.style.background = '#f8fafc';
              b.style.borderColor = '#e2e8f0';
            } else {
              b.style.background = '';
              b.style.borderColor = '';
            }
          });

          if (confSlot) {
            confSlot.innerHTML = renderConfidenceBarHTML({
              isKs2: isKs2Quiz,
              hasSelection: true,
            });
            bindConfidenceBar();
          }
        });
      });
    }
    renderQuestion();
  }

  function renderResults(score, total, fromLevels, onReplay = null, calSession = null) {
    const percentage = Math.round((score / Math.max(1, total)) * 100);
    if (total >= 1) {
      recordRetrievalXp({
        mode: 'quiz',
        accuracy: percentage,
        score,
        total,
        requestedPts: percentage >= 95 ? 25 : percentage >= 80 ? 20 : 15,
        unitId: curUnit,
        alsoAwardLocalXp: true,
      });
    }
    let message = '';
    let color = '';
    let icon = '';

    if (percentage >= 80) {
      message = isKs2Quiz
        ? 'Great detective work! You remembered lots of key clues.'
        : 'Excellent work! You have a great historical memory.';
      color = '#16a34a'; // green
      icon = 'fa-trophy';
    } else if (percentage >= 50) {
      message = isKs2Quiz
        ? 'Good effort! Have another go to lock in even more clues.'
        : "Good effort! Practise again now while it's fresh to lock in 100%.";
      color = '#ca8a04'; // yellow
      icon = 'fa-star';
    } else {
      message = isKs2Quiz
        ? 'Good try! Read the clues below and try again whenever you are ready.'
        : 'Keep practising! Review the answers and run it again shuffled.';
      color = '#0284c7'; // calm sky-blue (non-punitive)
      icon = 'fa-book-open';
    }

    const calSummary = calSession ? calSession.getSummary() : null;
    const trapPracticeItems = calSession ? calSession.getTrapPracticeItems() : [];
    const mirrorHtml = calSummary
      ? renderCalibrationMirrorHTML({
          summary: calSummary,
          isKs2: isKs2Quiz,
          trapReplayBtnId: trapPracticeItems.length > 0 ? 'hh-cal-practise-traps-btn' : '',
        })
      : '';

    let resHtml = `
            <div style="background: white; border-radius: 12px; padding: 34px 26px; box-shadow: 0 10px 25px rgba(0,0,0,0.05); text-align: center;">
                <div style="font-size: 3.5rem; color: ${color}; margin-bottom: 10px;"><i class="fa-solid ${icon}"></i></div>
                <h2 style="font-size: 1.9rem; color: #0f172a; margin-bottom: 8px;">Quiz Complete!</h2>
                <div style="font-size: 2.8rem; font-weight: 800; color: ${color}; margin-bottom: 8px;">${score} / ${total}</div>
                <p style="color: #64748b; font-size: 1.05rem; margin-bottom: 20px;">${message}</p>

                ${mirrorHtml}

                <div style="display: flex; justify-content: center; gap: 10px; flex-wrap: wrap; margin-top: 20px;">
                  ${
                    typeof onReplay === 'function'
                      ? `<button id="replay-quiz-btn" style="background: #16a34a; color: white; border: none; padding: 12px 25px; border-radius: 6px; font-size: 1rem; font-weight: 800; cursor: pointer; box-shadow: 0 4px 12px rgba(22,163,74,0.28);">
                          <i class="fa-solid fa-rotate-right"></i> Practise Again (Shuffled)
                        </button>`
                      : ''
                  }
                  ${
                    fromLevels
                      ? `<button id="back-to-levels-btn" style="background: #3b82f6; color: white; border: none; padding: 12px 25px; border-radius: 6px; font-size: 1rem; font-weight: bold; cursor: pointer;">
                          <i class="fa-solid fa-arrow-left"></i> Back to Levels
                        </button>`
                      : ''
                  }
                  <button id="back-to-menu-btn" style="background: #f1f5f9; color: #334155; border: 1px solid #cbd5e1; padding: 12px 25px; border-radius: 6px; font-size: 1rem; font-weight: bold; cursor: pointer;">
                      <i class="fa-solid fa-list"></i> Main Menu
                  </button>
                </div>
            </div>
        `;
    uiContainer.innerHTML = resHtml;

    uiContainer.querySelector('#hh-cal-practise-traps-btn')?.addEventListener('click', () => {
      if (trapPracticeItems.length === 0) return;
      startQuiz(
        trapPracticeItems,
        isKs2Quiz ? '🧭 Tricky Traps Re-Check' : '🧭 Caught Traps & Lucky Hits',
        fromLevels,
        onReplay,
      );
    });
    uiContainer.querySelector('#replay-quiz-btn')?.addEventListener('click', () => {
      onReplay();
    });
    uiContainer.querySelector('#back-to-menu-btn').addEventListener('click', () => {
      uiContainer.style.display = 'none';
      modeSelect.style.display = 'block';
      refreshWeakSpotUI();
    });
    if (fromLevels) {
      uiContainer
        .querySelector('#back-to-levels-btn')
        .addEventListener('click', () => renderLevelSelect(false));
    }
  }

  // ==========================================
  // 2. FLASHCARD FRENZY LOGIC
  // ==========================================
  function startFlashcardFrenzy() {
    if (masterBank.length === 0) {
      uiContainer.innerHTML = `<div style="text-align: center; padding: 30px;">No flashcard data available.</div><button data-action="quiz-zone-back" style="padding: 10px; cursor: pointer;">Back</button>`;
      return;
    }

    let themeHtml = `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                <h2 style="color: #0f172a; margin: 0;">Select a Flashcard Theme</h2>
                <button id="btn-back-main" style="background: #f1f5f9; color: #334155; border: 1px solid #cbd5e1; padding: 8px 15px; border-radius: 6px; cursor: pointer;"><i class="fa-solid fa-arrow-left"></i> Back</button>
            </div>
            <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 15px;">
        `;

    const isKs2Unit =
      curUnit === 'ks2_ww2' ||
      Boolean(unitData && unitData.is_ks2) ||
      String(curUnit).toLowerCase().startsWith('ks2_');

    const themes = isKs2Unit
      ? [
          {
            id: 'all',
            title: 'All Enquiries (Random)',
            color: '#1e3a8a',
            icon: 'fa-layer-group',
            lessons: [],
          },
          {
            id: 'homefront',
            title: 'Outbreak & Evacuation',
            color: '#2563eb',
            icon: 'fa-suitcase-rolling',
            lessons: ['Outbreak', 'Evacuation', 'Pied Piper'],
          },
          {
            id: 'rescue',
            title: 'Pre-War Life & Rescuers',
            color: '#7c3aed',
            icon: 'fa-train',
            lessons: ['Pre-War', 'Kindertransport', 'Rescuers', 'Winton'],
          },
          {
            id: 'blitz',
            title: 'Blitz, Rationing & Women',
            color: '#059669',
            icon: 'fa-seedling',
            lessons: ['Blitz', 'Rationing', 'Dig for Victory', 'Women'],
          },
          {
            id: 'victory',
            title: 'Codebreakers, VE Day & Healing',
            color: '#d97706',
            icon: 'fa-key',
            lessons: ['Codebreakers', 'Bletchley', 'VE Day', 'Windermere'],
          },
        ]
      : [
          {
            id: 'all',
            title: 'All Units (Random)',
            color: '#1e3a8a',
            icon: 'fa-layer-group',
            lessons: [],
          },
          {
            id: 'trade',
            title: 'Exploration & Trade',
            color: '#10b981',
            icon: 'fa-globe',
            lessons: ['1450', 'Trade or takeover'],
          },
          {
            id: 'conflict',
            title: 'Conflict & Power',
            color: '#ef4444',
            icon: 'fa-gavel',
            lessons: ['Who controlled Britain', 'enslaved Africans'],
          },
          {
            id: 'religion',
            title: 'Religion & Society',
            color: '#8b5cf6',
            icon: 'fa-church',
            lessons: ['religious conflict', 'modern'],
          },
        ];

    themes.forEach((t) => {
      themeHtml += `
                <div class="theme-card" data-theme="${t.id}" style="background: white; border: 2px solid #e2e8f0; border-radius: 12px; padding: 20px; text-align: center; cursor: pointer; transition: all 0.2s; box-shadow: 0 4px 6px rgba(0,0,0,0.05);">
                    <div style="font-size: 2.5rem; color: ${t.color}; margin-bottom: 15px;"><i class="fa-solid ${t.icon}"></i></div>
                    <h3 style="margin: 0 0 5px 0; color: #1e293b; font-size: 1.1rem; line-height: 1.3;">${t.title}</h3>
                </div>
            `;
    });

    themeHtml += `</div>
        <div style="margin-top: 30px; border-top: 1px solid #e2e8f0; padding-top: 20px;">
            <h3 style="color: #475569; font-size: 1rem; margin-bottom: 10px;">Or revise by specific lesson:</h3>
            <button id="btn-by-lesson" style="background: white; color: #3b82f6; border: 2px solid #3b82f6; padding: 10px 20px; border-radius: 6px; cursor: pointer; font-weight: bold; width: 100%;">View Lesson Decks</button>
        </div>`;

    uiContainer.innerHTML = themeHtml;

    uiContainer.querySelector('#btn-back-main').addEventListener('click', () => {
      uiContainer.style.display = 'none';
      modeSelect.style.display = 'block';
    });

    uiContainer.querySelector('#btn-by-lesson').addEventListener('click', () => {
      renderLevelSelect(true);
    });

    uiContainer.querySelectorAll('.theme-card').forEach((card) => {
      card.addEventListener('mouseover', () => {
        card.style.transform = 'translateY(-3px)';
        card.style.borderColor = '#94a3b8';
      });
      card.addEventListener('mouseout', () => {
        card.style.transform = 'translateY(0)';
        card.style.borderColor = '#e2e8f0';
      });
      card.addEventListener('click', () => {
        const themeId = card.dataset.theme;
        const theme = themes.find((t) => t.id === themeId);

        let filteredBank = masterBank;
        if (themeId !== 'all') {
          filteredBank = masterBank.filter((q) =>
            theme.lessons.some(
              (keyword) =>
                q.source && q.source.toLowerCase().includes(String(keyword).toLowerCase()),
            ),
          );
        }

        if (filteredBank.length === 0) {
          alert('No flashcards found for this theme!');
          return;
        }

        startFlashcardUI(filteredBank, theme.title);
      });
    });
  }

  function startFlashcardUI(questionsSet, title) {
    let currentIndex = 0;
    const sessionQuestions = shuffleArray([...questionsSet]); // Shuffle the deck

    function renderCard() {
      if (currentIndex >= sessionQuestions.length) {
        renderFlashcardResults();
        return;
      }

      const q = sessionQuestions[currentIndex];

      let qHtml = `
                <div style="background: white; border-radius: 12px; padding: 30px; box-shadow: 0 10px 25px rgba(0,0,0,0.05); text-align: center; position: relative;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; color: #64748b; font-size: 0.9rem;">
                        <span><strong>${title}</strong></span>
                        <span>Card ${currentIndex + 1} of ${sessionQuestions.length}</span>
                    </div>
                    
                    <div id="flashcard-container" style="perspective: 1000px; width: 100%; max-width: 600px; margin: 0 auto; height: 300px; cursor: pointer;">
                        <div id="flashcard-inner" style="width: 100%; height: 100%; transition: transform 0.6s; transform-style: preserve-3d; position: relative;">
                            
                            <!-- Front of card -->
                            <div style="position: absolute; width: 100%; height: 100%; backface-visibility: hidden; background: #f8fafc; border: 2px solid #e2e8f0; border-radius: 12px; display: flex; align-items: center; justify-content: center; padding: 20px; flex-direction: column;">
                                <h2 style="font-size: 1.5rem; color: #0f172a; margin: 0;">${q.q}</h2>
                                <p style="color: #64748b; margin-top: 20px; font-size: 0.9rem;"><i class="fa-solid fa-hand-pointer"></i> Click to flip</p>
                            </div>

                            <!-- Back of card -->
                            <div style="position: absolute; width: 100%; height: 100%; backface-visibility: hidden; background: #eff6ff; border: 2px solid #3b82f6; border-radius: 12px; display: flex; align-items: center; justify-content: center; padding: 20px; transform: rotateY(180deg); flex-direction: column;">
                                <h2 style="font-size: 1.4rem; color: #1e3a8a; margin: 0 0 10px 0;">${q.a}</h2>
                                ${q.explanation ? `<p style="font-size: 0.92rem; color: #334155; line-height: 1.45; margin: 0; font-style: italic; max-width: 90%; background: rgba(255,255,255,0.7); padding: 8px 12px; border-radius: 6px; border-left: 3px solid #3b82f6;">💡 ${q.explanation}</p>` : ''}
                            </div>

                        </div>
                    </div>

                    <div id="flashcard-actions" style="margin-top: 30px; display: none; justify-content: center; gap: 20px;">
                        <button id="btn-wrong" style="background: #fee2e2; color: #b91c1c; border: 2px solid #fca5a5; padding: 12px 25px; border-radius: 8px; font-size: 1.1rem; font-weight: bold; cursor: pointer; transition: all 0.2s;"><i class="fa-solid fa-xmark"></i> I was wrong</button>
                        <button id="btn-right" style="background: #dcfce7; color: #15803d; border: 2px solid #86efac; padding: 12px 25px; border-radius: 8px; font-size: 1.1rem; font-weight: bold; cursor: pointer; transition: all 0.2s;"><i class="fa-solid fa-check"></i> I got it right!</button>
                    </div>
                </div>
            `;

      uiContainer.innerHTML = qHtml;

      const flashcardInner = uiContainer.querySelector('#flashcard-inner');
      const flashcardContainer = uiContainer.querySelector('#flashcard-container');
      const actions = uiContainer.querySelector('#flashcard-actions');
      let flipped = false;
      const cardShownAt = Date.now();
      let cardFlippedAt = 0;

      flashcardContainer.addEventListener('click', () => {
        if (!flipped) {
          flashcardInner.style.transform = 'rotateY(180deg)';
          actions.style.display = 'flex';
          flipped = true;
          cardFlippedAt = Date.now();
        }
      });

      uiContainer.querySelector('#btn-wrong').addEventListener('click', (e) => {
        e.stopPropagation(); // prevent triggering the container flip click if overlapping
        if (q.id) {
          updateLeitnerBox(q.id, false);
          saveProgress();
          recordQuestionResult(q.id, false, q, curUnit);
        }
        if (currentIndex === sessionQuestions.length - 1) {
          recordFlashcardCardMastery({
            unitId: curUnit,
            flushDeck: true,
            minFlushCards: 3,
          });
        }
        currentIndex++;
        renderCard();
      });

      uiContainer.querySelector('#btn-right').addEventListener('click', (e) => {
        e.stopPropagation();
        if (q.id) {
          updateLeitnerBox(q.id, true);
          saveProgress();
          recordQuestionResult(q.id, true, q, curUnit);
        }
        recordFlashcardCardMastery({
          unitId: curUnit,
          cardKey: `${q.q || ''}||${q.a || ''}`,
          hasFlipped: flipped,
          cardShownAt,
          cardFlippedAt,
          flushDeck: currentIndex === sessionQuestions.length - 1,
          minFlushCards: 3,
        });
        currentIndex++;
        renderCard();
      });
    }

    function renderFlashcardResults() {
      let resHtml = `
                <div style="background: white; border-radius: 12px; padding: 40px 30px; box-shadow: 0 10px 25px rgba(0,0,0,0.05); text-align: center;">
                    <div style="font-size: 4rem; color: #f59e0b; margin-bottom: 10px;"><i class="fa-solid fa-bolt"></i></div>
                    <h2 style="font-size: 2rem; color: #0f172a; margin-bottom: 10px;">Deck Complete!</h2>
                    <p style="color: #64748b; font-size: 1.1rem; margin-bottom: 30px;">You've reviewed all cards in this topic.</p>
                    
                    <div style="display: flex; justify-content: center; gap: 10px; flex-wrap: wrap;">
                      <button id="replay-flashcards-btn" style="background: #16a34a; color: white; border: none; padding: 12px 25px; border-radius: 6px; font-size: 1rem; font-weight: 800; cursor: pointer; box-shadow: 0 4px 12px rgba(22,163,74,0.28);">
                          <i class="fa-solid fa-rotate-right"></i> Practise Deck Again (Shuffled)
                      </button>
                      <button id="back-to-levels-btn" style="background: #f59e0b; color: white; border: none; padding: 12px 25px; border-radius: 6px; font-size: 1rem; font-weight: bold; cursor: pointer;">
                          <i class="fa-solid fa-arrow-left"></i> Back to Decks
                      </button>
                      <button id="back-to-menu-btn" style="background: #f1f5f9; color: #334155; border: 1px solid #cbd5e1; padding: 12px 25px; border-radius: 6px; font-size: 1rem; font-weight: bold; cursor: pointer;">
                          <i class="fa-solid fa-list"></i> Main Menu
                      </button>
                    </div>
                </div>
            `;
      uiContainer.innerHTML = resHtml;

      uiContainer.querySelector('#replay-flashcards-btn')?.addEventListener('click', () => {
        startFlashcardUI(questionsSet, title);
      });

      uiContainer.querySelector('#back-to-menu-btn').addEventListener('click', () => {
        uiContainer.style.display = 'none';
        modeSelect.style.display = 'block';
        refreshWeakSpotUI();
      });
      uiContainer
        .querySelector('#back-to-levels-btn')
        .addEventListener('click', () => renderLevelSelect(true));
    }

    renderCard();
  }

  // ==========================================
  // 3. VOCAB MATCH-UP LOGIC
  // ==========================================
  function startVocabMatchUp() {
    if (vocabBank.length < 5) {
      uiContainer.innerHTML = `<div style="text-align: center; padding: 30px;">Not enough vocabulary data available for match-up (needs 5).</div><button data-action="quiz-zone-back" style="padding: 10px; cursor: pointer;">Back</button>`;
      return;
    }

    let shuffledVocab = shuffleArray([...vocabBank]).slice(0, 5);
    let terms = shuffleArray([...shuffledVocab]);
    let defs = shuffleArray([...shuffledVocab]);

    // Global functions for drag and drop
    window.dragVocab = function (ev) {
      ev.dataTransfer.setData('text', ev.target.id);
    };
    window.allowDropVocab = function (ev) {
      ev.preventDefault();
    };
    window.dropVocab = function (ev) {
      ev.preventDefault();
      const data = ev.dataTransfer.getData('text');
      const draggedEl = document.getElementById(data);
      let target = ev.target;
      while (target && !target.classList.contains('vocab-dropzone')) target = target.parentElement;
      if (target && draggedEl) {
        if (target.children.length > 0)
          document.getElementById('vocab-terms-column').appendChild(target.children[0]);
        target.appendChild(draggedEl);
      }
    };

    let html = `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                <h2 style="color: #0f172a; margin: 0;">Vocab Match-Up</h2>
                <button id="btn-back-main-vocab" style="background: #f1f5f9; color: #334155; border: 1px solid #cbd5e1; padding: 8px 15px; border-radius: 6px; cursor: pointer;"><i class="fa-solid fa-arrow-left"></i> Back</button>
            </div>
            <p style="text-align:center; margin-bottom: 20px; color: #475569;">Drag the Terms on the left to the correct Definitions on the right.</p>
            <div style="display: grid; grid-template-columns: 1fr 1.5fr; gap: 20px; margin-bottom: 20px;">
                <div id="vocab-terms-column" style="display:flex; flex-direction: column; gap:15px; border-right: 2px dashed #cbd5e1; padding-right: 20px;">
                    ${terms.map((v, i) => `<div id="vocab-term-${i}" data-term="${v.term.replace(/"/g, '&quot;')}" class="vocab-term-card" draggable="true" ondragstart="window.dragVocab(event)" style="background: #eff6ff; border: 2px solid #3b82f6; border-radius: 8px; padding: 15px; font-weight: bold; cursor: grab; text-align: center;">${v.term}</div>`).join('')}
                </div>
                <div id="vocab-defs-column" style="display:flex; flex-direction: column; gap:15px;">
                    ${defs
                      .map(
                        (v) => `
                        <div style="background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; display: flex; align-items: stretch; min-height: 60px;">
                            <div class="vocab-dropzone" data-def="${v.term.replace(/"/g, '&quot;')}" ondragover="window.allowDropVocab(event)" ondrop="window.dropVocab(event)" style="flex: 0 0 150px; border-right: 2px dashed #94a3b8; background: white; border-top-left-radius: 8px; border-bottom-left-radius: 8px; padding: 10px; display:flex; align-items:center; justify-content:center;"></div>
                            <div style="padding: 15px; flex: 1; display:flex; align-items:center;">${v.definition}</div>
                        </div>
                    `,
                      )
                      .join('')}
                </div>
            </div>
            <div style="text-align: center;">
                <button id="btn-check-vocab" style="background: #3b82f6; color: white; border: none; font-size: 1.2rem; padding: 12px 30px; border-radius: 6px; font-weight: bold; cursor: pointer;">Check Answers</button>
                <div id="vocab-feedback" style="margin-top: 15px; font-weight: bold; font-size: 1.2rem; min-height: 2em;"></div>
            </div>
        `;

    uiContainer.innerHTML = html;

    uiContainer.querySelector('#btn-back-main-vocab').addEventListener('click', () => {
      uiContainer.style.display = 'none';
      modeSelect.style.display = 'block';
    });

    uiContainer.querySelector('#btn-check-vocab').addEventListener('click', () => {
      let correct = 0;
      const dropzones = uiContainer.querySelectorAll('.vocab-dropzone');
      let allFilled = true;

      dropzones.forEach((dz) => {
        dz.style.background = 'white';
        if (dz.children.length === 0) {
          allFilled = false;
          return;
        }
        const termEl = dz.children[0];
        if (termEl.getAttribute('data-term') === dz.getAttribute('data-def')) {
          correct++;
          dz.style.background = '#dcfce7';
          termEl.style.borderColor = '#16a34a';
        } else {
          dz.style.background = '#fee2e2';
          termEl.style.borderColor = '#dc2626';
        }
      });

      const feedback = uiContainer.querySelector('#vocab-feedback');
      if (!allFilled) {
        feedback.style.color = '#d97706';
        feedback.innerText = 'Please match all terms before checking!';
        return;
      }

      if (correct === 5) {
        feedback.style.color = '#16a34a';
        feedback.innerText = 'Perfect! 5/5 Correct.';
        setTimeout(() => renderResults(5, 5, false, () => startVocabMatchUp()), 1200);
      } else {
        feedback.style.color = '#dc2626';
        feedback.innerText = `You got ${correct}/5 correct. Check the red boxes and try again!`;
      }
    });
  }
}
