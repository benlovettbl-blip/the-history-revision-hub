/**
 * Dedicated Key Stage 1 (Years 1–2, Ages 5–7) Calm Study & Audio Views (`src/engine/ks1_study_views.js`)
 *
 * Replaces GCSE/KS3 secondary revision tools (`Self-Quiz & Flashcards`, `Key Individuals` dossiers)
 * with an age-calibrated, audio-first infant experience:
 *  - Warm anti-glare cream canvas (#FDF8EE) & self-hosted Lexend single-storey typography
 *  - 100% pre-rendered British MP3 read-aloud via `resolveAudioUrl` (ZERO `window.speechSynthesis`!)
 *  - Untimed Picture Quiz (1 calm card at a time with real historical artwork & gentle chimes)
 *  - Illustrated Star Words Flip-Cards + Word Wall (syllables, picture clues, MP3 pronunciation)
 *  - People Who Shaped the Story audio gallery
 *  - Calm KS1 Safeguarding Gate for upper-stage global hubs (Museum, Library, Gallery, Research Labs)
 */

import { getAssetUrl, resolveAudioUrl } from './assets.js';
import {
  isKs1SfxEnabled,
  toggleKs1Sfx,
  playKs1Tap,
  playKs1Correct,
  playKs1SoftFail,
  playKs1Complete,
} from '../utils/ks1_sfx.js';

let activeStudyAudio = null;
let activeStudyBtn = null;

export function stopKs1StudyAudio() {
  if (activeStudyAudio) {
    try {
      activeStudyAudio.pause();
      activeStudyAudio.currentTime = 0;
    } catch (_) {}
    activeStudyAudio = null;
  }
  if (activeStudyBtn) {
    resetAudioBtn(activeStudyBtn);
    activeStudyBtn = null;
  }
}

function resetAudioBtn(btn) {
  if (!btn) return;
  btn.setAttribute('data-playing', 'false');
  const label = btn.getAttribute('data-idle-label') || 'Read Aloud';
  btn.innerHTML = `<i class="fa-solid fa-volume-high" aria-hidden="true"></i> <span>${esc(label)}</span>`;
}

function playStudyClip(audioPath, btn) {
  if (!audioPath) return;
  if (activeStudyBtn === btn && activeStudyAudio) {
    stopKs1StudyAudio();
    return;
  }
  stopKs1StudyAudio();
  const src = resolveAudioUrl(audioPath);
  const audio = new Audio(src);
  activeStudyAudio = audio;
  activeStudyBtn = btn;
  if (btn) {
    btn.setAttribute('data-playing', 'true');
    btn.innerHTML = '<i class="fa-solid fa-stop" aria-hidden="true"></i> <span>Stop Sound</span>';
  }
  const done = () => {
    if (activeStudyBtn === btn) {
      resetAudioBtn(btn);
      activeStudyAudio = null;
      activeStudyBtn = null;
    }
  };
  audio.addEventListener('ended', done);
  audio.addEventListener('error', done);
  audio.play().catch(done);
}

function getWhiteLabelTokens() {
  let school = 'Our School';
  let town = 'Our Town';
  let hasCustomSchool = false;
  let hasCustomTown = false;
  try {
    const params = new URLSearchParams(window.location.search || '');
    const s = (params.get('school') || '').trim().slice(0, 60);
    const t = (params.get('town') || '').trim().slice(0, 60);
    if (s) {
      school = s;
      hasCustomSchool = true;
    }
    if (t) {
      town = t;
      hasCustomTown = true;
    }
  } catch (_) {}
  return { school, town, hasCustomSchool, hasCustomTown };
}

function applyKs1WhiteLabel(text) {
  const { school, town, hasCustomSchool, hasCustomTown } = getWhiteLabelTokens();
  let out = String(text ?? '')
    .replace(/\{\{SCHOOL\}\}/g, school)
    .replace(/\{\{TOWN\}\}/g, town);
  if (hasCustomSchool) out = out.replace(/\bour school\b/gi, school);
  if (hasCustomTown) out = out.replace(/\bour town\b/gi, town);
  return out;
}

function esc(s) {
  return applyKs1WhiteLabel(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function ensureKs1StudyStyles() {
  if (typeof document === 'undefined' || document.getElementById('ks1-study-views-styles')) return;
  const st = document.createElement('style');
  st.id = 'ks1-study-views-styles';
  st.textContent = `
    .ks1-study-shell {
      max-width: 1060px;
      margin: 0 auto;
      padding: 18px 18px 96px 18px;
      box-sizing: border-box;
      font-family: 'Lexend', Arial, sans-serif;
      color: #1e293b;
      background: #fdf8ee;
      border-radius: 22px;
    }
    .ks1-study-shell em { font-style: normal; }
    .ks1-study-topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
      margin-bottom: 16px;
    }
    .ks1-study-nav-row {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .ks1-study-pill {
      min-height: 44px;
      padding: 0 15px;
      border-radius: 999px;
      border: 2px solid #d6c7b2;
      background: #ffffff;
      color: #334155;
      font-family: 'Lexend', Arial, sans-serif;
      font-size: 0.9rem;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 7px;
      text-decoration: none;
      transition: transform 0.12s ease, border-color 0.12s ease, background 0.12s ease;
    }
    .ks1-study-pill:hover {
      border-color: #c2410c;
      color: #7c2d12;
    }
    .ks1-study-pill.is-muted {
      background: #f5f5f4;
      border-style: dashed;
      color: #64748b;
    }
    .ks1-study-header {
      background: #ffffff;
      border: 2.5px solid #e2d6c3;
      border-radius: 20px;
      padding: 18px 20px;
      margin-bottom: 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
      box-shadow: 0 6px 18px rgba(124, 45, 18, 0.05);
    }
    .ks1-study-header h1 {
      margin: 4px 0 4px 0;
      font-size: clamp(1.38rem, 2.5vw, 1.82rem);
      color: #7c2d12;
      line-height: 1.24;
      font-weight: 700;
    }
    .ks1-study-header p {
      margin: 0;
      font-size: 0.95rem;
      color: #475569;
      line-height: 1.45;
    }
    .ks1-study-kicker {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 12px;
      border-radius: 999px;
      font-size: 0.78rem;
      font-weight: 700;
      background: #fef3c7;
      color: #78350f;
      border: 1.5px solid #d97706;
    }
    .ks1-mode-tabs {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
      margin-bottom: 16px;
    }
    .ks1-mode-tab {
      flex: 1 1 210px;
      min-height: 54px;
      padding: 10px 18px;
      border-radius: 16px;
      border: 2.5px solid #d6c7b2;
      background: #ffffff;
      color: #334155;
      font-family: 'Lexend', Arial, sans-serif;
      font-size: 1rem;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      transition: background 0.12s ease, border-color 0.12s ease, transform 0.12s ease;
    }
    .ks1-mode-tab:hover {
      border-color: #c2410c;
      color: #7c2d12;
    }
    .ks1-mode-tab.is-active {
      background: #c2410c;
      border-color: #c2410c;
      color: #ffffff;
      box-shadow: 0 6px 16px rgba(194, 65, 12, 0.22);
    }
    .ks1-filter-strip {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
      margin-bottom: 16px;
    }
    .ks1-filter-btn {
      min-height: 44px;
      padding: 0 14px;
      border-radius: 12px;
      border: 2px solid #e2d6c3;
      background: #ffffff;
      color: #475569;
      font-family: 'Lexend', Arial, sans-serif;
      font-size: 0.88rem;
      font-weight: 700;
      cursor: pointer;
    }
    .ks1-filter-btn:hover {
      border-color: #0f766e;
      color: #0f766e;
    }
    .ks1-filter-btn.is-active {
      background: #0f766e;
      border-color: #0f766e;
      color: #ffffff;
    }
    .ks1-audio-btn {
      min-height: 46px;
      padding: 0 18px;
      border-radius: 999px;
      border: none;
      background: #0f766e;
      color: #ffffff;
      font-family: 'Lexend', Arial, sans-serif;
      font-size: 0.92rem;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      white-space: nowrap;
    }
    .ks1-audio-btn[data-playing="true"] {
      background: #b91c1c;
    }
    .ks1-audio-btn.small {
      min-height: 38px;
      padding: 0 13px;
      font-size: 0.84rem;
    }
    .ks1-primary-btn {
      min-height: 50px;
      padding: 0 22px;
      border-radius: 14px;
      border: none;
      background: #c2410c;
      color: #ffffff;
      font-family: 'Lexend', Arial, sans-serif;
      font-size: 0.98rem;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 9px;
      box-shadow: 0 6px 16px rgba(194, 65, 12, 0.22);
    }
    .ks1-primary-btn:hover {
      background: #9a3412;
    }
    .ks1-primary-btn.teal {
      background: #0f766e;
      box-shadow: 0 6px 16px rgba(15, 118, 110, 0.2);
    }
    .ks1-primary-btn.teal:hover {
      background: #115e59;
    }
    .ks1-quiz-stage {
      background: #ffffff;
      border: 2.5px solid #e2d6c3;
      border-radius: 22px;
      padding: 20px;
      box-shadow: 0 8px 24px rgba(124, 45, 18, 0.06);
    }
    .ks1-quiz-progress-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
      margin-bottom: 14px;
    }
    .ks1-star-dots {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
      align-items: center;
    }
    .ks1-star-dot {
      width: 24px;
      height: 24px;
      border-radius: 999px;
      border: 2px solid #cbd5e1;
      background: #f8fafc;
      color: #94a3b8;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 0.72rem;
      font-weight: 700;
    }
    .ks1-star-dot.is-current {
      border-color: #c2410c;
      background: #fff7ed;
      color: #c2410c;
      transform: scale(1.08);
    }
    .ks1-star-dot.is-good {
      border-color: #16a34a;
      background: #dcfce7;
      color: #15803d;
    }
    .ks1-star-dot.is-tried {
      border-color: #d97706;
      background: #fef3c7;
      color: #b45309;
    }
    .ks1-quiz-grid {
      display: grid;
      grid-template-columns: minmax(220px, 0.85fr) minmax(0, 1.35fr);
      gap: 20px;
      align-items: center;
    }
    .ks1-quiz-photo-box {
      background: #fdf8ee;
      border: 2px solid #e2d6c3;
      border-radius: 16px;
      padding: 10px;
      text-align: center;
    }
    .ks1-quiz-photo-box img {
      max-width: 100%;
      max-height: 240px;
      margin: 0 auto;
      object-fit: contain;
      border-radius: 10px;
      display: block;
      cursor: zoom-in;
    }
    .ks1-quiz-photo-label {
      margin-top: 8px;
      font-size: 0.8rem;
      color: #64748b;
      font-weight: 600;
    }
    .ks1-quiz-q-text {
      margin: 0 0 12px 0;
      font-size: clamp(1.18rem, 2.2vw, 1.48rem);
      line-height: 1.38;
      color: #0f172a;
      font-weight: 700;
    }
    .ks1-quiz-opts-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
      gap: 10px;
      margin-top: 14px;
    }
    .ks1-quiz-choice {
      min-height: 58px;
      padding: 12px 16px;
      border-radius: 14px;
      border: 2.5px solid #cbd5e1;
      background: #f8fafc;
      color: #0f172a;
      font-family: 'Lexend', Arial, sans-serif;
      font-size: 1.02rem;
      font-weight: 700;
      text-align: left;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 10px;
      transition: border-color 0.12s ease, background 0.12s ease, transform 0.1s ease;
    }
    .ks1-quiz-choice:hover:not(:disabled) {
      border-color: #0f766e;
      background: #f0fdfa;
      transform: translateY(-1px);
    }
    .ks1-quiz-choice.is-correct {
      background: #dcfce7;
      border-color: #16a34a;
      color: #14532d;
    }
    .ks1-quiz-choice.is-wrong {
      background: #fef3c7;
      border-color: #d97706;
      color: #78350f;
    }
    .ks1-choice-letter {
      width: 30px;
      height: 30px;
      border-radius: 999px;
      background: #ffffff;
      border: 2px solid #cbd5e1;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 0.85rem;
      flex-shrink: 0;
      color: #334155;
    }
    .ks1-quiz-choice.is-correct .ks1-choice-letter {
      background: #16a34a;
      border-color: #16a34a;
      color: #ffffff;
    }
    .ks1-quiz-choice.is-wrong .ks1-choice-letter {
      background: #d97706;
      border-color: #d97706;
      color: #ffffff;
    }
    .ks1-quiz-feedback {
      margin-top: 14px;
      border-radius: 14px;
      padding: 13px 16px;
      font-size: 0.98rem;
      font-weight: 600;
      line-height: 1.48;
      display: none;
    }
    .ks1-quiz-feedback.good {
      background: #dcfce7;
      border: 2px solid #86efac;
      color: #14532d;
    }
    .ks1-quiz-feedback.try-again {
      background: #fef3c7;
      border: 2px solid #fcd34d;
      color: #78350f;
    }
    .ks1-quiz-footer {
      margin-top: 18px;
      padding-top: 14px;
      border-top: 2px solid #f1ebe0;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
    }
    .ks1-celebrate-box {
      text-align: center;
      padding: 28px 18px;
    }
    .ks1-celebrate-icon {
      width: 74px;
      height: 74px;
      border-radius: 999px;
      background: #fef3c7;
      border: 3px solid #d97706;
      color: #d97706;
      font-size: 2rem;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 12px;
    }
    .ks1-word-spotlight {
      background: #ffffff;
      border: 2.5px solid #e2d6c3;
      border-radius: 22px;
      padding: 22px;
      margin-bottom: 20px;
      display: grid;
      grid-template-columns: minmax(200px, 0.85fr) minmax(0, 1.35fr);
      gap: 20px;
      align-items: center;
      box-shadow: 0 8px 24px rgba(124, 45, 18, 0.06);
    }
    .ks1-word-spotlight-img {
      background: #fdf8ee;
      border: 2px solid #e2d6c3;
      border-radius: 16px;
      padding: 10px;
      text-align: center;
    }
    .ks1-word-spotlight-img img {
      max-width: 100%;
      max-height: 220px;
      margin: 0 auto;
      object-fit: contain;
      border-radius: 10px;
      display: block;
      cursor: zoom-in;
    }
    .ks1-word-meaning-box {
      margin-top: 14px;
      background: #f0fdfa;
      border: 2px solid #14b8a6;
      border-radius: 14px;
      padding: 14px 16px;
      font-size: 1.05rem;
      line-height: 1.5;
      color: #134e4a;
    }
    .ks1-words-wall {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
      gap: 12px;
    }
    .ks1-word-tile {
      background: #ffffff;
      border: 2px solid #cbd5e1;
      border-radius: 16px;
      padding: 13px;
      display: flex;
      gap: 12px;
      align-items: center;
      cursor: pointer;
      text-align: left;
      transition: border-color 0.12s ease, transform 0.12s ease;
    }
    .ks1-word-tile:hover {
      border-color: #c2410c;
      transform: translateY(-1px);
    }
    .ks1-word-tile.is-selected {
      border-color: #c2410c;
      background: #fffbeb;
    }
    .ks1-word-tile img {
      width: 70px;
      height: 70px;
      object-fit: cover;
      border-radius: 10px;
      border: 1.5px solid #e2d6c3;
      flex-shrink: 0;
      background: #fdf8ee;
    }
    .ks1-people-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 16px;
    }
    .ks1-person-card {
      background: #ffffff;
      border: 2px solid #e2d6c3;
      border-radius: 18px;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      box-shadow: 0 5px 14px rgba(124, 45, 18, 0.05);
    }
    .ks1-person-top {
      display: flex;
      gap: 14px;
      align-items: center;
    }
    .ks1-person-top img {
      width: 78px;
      height: 78px;
      border-radius: 14px;
      object-fit: cover;
      object-position: center top;
      border: 2px solid #fed7aa;
      flex-shrink: 0;
      cursor: zoom-in;
      background: #fdf8ee;
    }
    .ks1-person-initials {
      width: 78px;
      height: 78px;
      border-radius: 14px;
      background: #fef3c7;
      border: 2px solid #d97706;
      color: #78350f;
      font-size: 1.4rem;
      font-weight: 700;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .ks1-person-clue {
      background: #fffbeb;
      border-left: 4px solid #d97706;
      border-radius: 10px;
      padding: 8px 11px;
      font-size: 0.88rem;
      color: #78350f;
      line-height: 1.42;
    }
    .ks1-safeguard-gate {
      max-width: 660px;
      margin: 34px auto;
      background: #fdf8ee;
      border: 2.5px solid #e2d6c3;
      border-radius: 22px;
      padding: 30px 26px;
      text-align: center;
      font-family: 'Lexend', Arial, sans-serif;
      color: #1e293b;
      box-shadow: 0 10px 28px rgba(124, 45, 18, 0.08);
    }
    @media (max-width: 760px) {
      .ks1-study-shell { padding: 12px 12px 104px 12px; }
      .ks1-quiz-grid, .ks1-word-spotlight { grid-template-columns: 1fr; }
      .ks1-quiz-photo-box img, .ks1-word-spotlight-img img { max-height: 190px; }
      .ks1-mode-tab { font-size: 0.94rem; min-height: 48px; }
    }
  `;
  document.head.appendChild(st);
}

function buildKs1QuizBank(unitData, unitId) {
  const lessons = Array.isArray(unitData?.lessons) ? unitData.lessons : [];
  const items = [];
  lessons.forEach((lesson, lIdx) => {
    const lid = lesson.id || `l${lIdx + 1}`;
    const lessonNum = lesson.num || lIdx + 1;
    const rawQuiz = Array.isArray(lesson.quiz) ? lesson.quiz : [];
    const blocks = Array.isArray(lesson.narrative_blocks) ? lesson.narrative_blocks : [];
    rawQuiz.forEach((q, qIdx) => {
      const text = String(q.question || q.q || '').trim();
      const opts = Array.isArray(q.options) ? q.options.map((o) => String(o || '').trim()).filter(Boolean) : [];
      if (!text || opts.length < 2) return;

      let correctIdx = 0;
      if (typeof q.correct === 'number' && q.correct >= 0 && q.correct < opts.length) {
        correctIdx = q.correct;
      } else if (typeof q.answer === 'number' && q.answer >= 0 && q.answer < opts.length) {
        correctIdx = q.answer;
      } else if (q.answer || q.a) {
        const target = String(q.answer || q.a).trim().toLowerCase();
        const found = opts.findIndex((o) => o.toLowerCase() === target);
        correctIdx = found >= 0 ? found : 0;
      }

      const stageIdx = Math.max(0, Math.min(blocks.length - 1, (Number(q.stage) || (qIdx % Math.max(1, blocks.length)) + 1) - 1));
      const rawImg =
        q.image ||
        blocks[stageIdx]?.image ||
        lesson.card_image ||
        lesson.hero_image ||
        unitData.cover_image ||
        '';
      const caption = blocks[stageIdx]?.title || lesson.title || `Lesson ${lessonNum}`;
      const audio = q.audio || `/audio/quiz/${unitId}/${lid}_q${qIdx + 1}.mp3`;
      const explanation =
        q.explanation ||
        `The right answer is ${opts[correctIdx]}.`;

      items.push({
        lessonIndex: lIdx,
        lessonNum,
        lessonTitle: String(lesson.title || `Lesson ${lessonNum}`).replace(/^Lesson\s*\d+\s*:\s*/i, ''),
        question: text,
        options: opts,
        correctIdx,
        explanation,
        audio,
        image: rawImg ? getAssetUrl(rawImg, unitId) : '',
        caption,
      });
    });
  });
  return items;
}

function buildKs1StarWords(unitData, unitId) {
  const map = new Map();
  const glossary = Array.isArray(unitData?.glossary) ? unitData.glossary : [];
  glossary.forEach((g) => {
    const term = String(g?.term || '').trim();
    if (!term) return;
    const key = term.toLowerCase();
    map.set(key, {
      term,
      definition: String(g.definition || '').trim(),
      syllables: String(g.syllables || '').trim(),
      image: g.image ? getAssetUrl(g.image, unitId) : '',
      audio: g.studio_audio || `/audio/vocab/${unitId}/vocab_${key.replace(/[^a-z0-9]+/g, '_')}.mp3`,
    });
  });

  const lessons = Array.isArray(unitData?.lessons) ? unitData.lessons : [];
  lessons.forEach((lesson) => {
    (lesson.vocab || []).forEach((v) => {
      const term = String(v?.term || '').trim();
      if (!term) return;
      const key = term.toLowerCase();
      if (!map.has(key)) {
        const fallbackImg = lesson.card_image || lesson.hero_image || unitData.cover_image || '';
        map.set(key, {
          term,
          definition: String(v.definition || '').trim(),
          syllables: String(v.syllables || '').trim(),
          image: fallbackImg ? getAssetUrl(fallbackImg, unitId) : '',
          audio: v.studio_audio || `/audio/vocab/${unitId}/vocab_${key.replace(/[^a-z0-9]+/g, '_')}.mp3`,
        });
      }
    });
  });

  return Array.from(map.values());
}

function pickQuickMix(allItems, lessonCount) {
  const chosen = [];
  for (let lIdx = 0; lIdx < lessonCount; lIdx++) {
    const fromLesson = allItems.filter((it) => it.lessonIndex === lIdx);
    if (fromLesson.length > 0) {
      const pick = fromLesson[Math.floor(Math.random() * fromLesson.length)];
      chosen.push(pick);
    }
  }
  return chosen.length > 0 ? chosen : allItems.slice(0, 6);
}

/**
 * Renders the dedicated KS1 "Picture Quiz & Star Words" screen.
 */
export function renderKs1PictureQuizView(container, unitData = {}, unitId = '', options = {}) {
  if (!container) return;
  ensureKs1StudyStyles();
  stopKs1StudyAudio();

  const lessons = Array.isArray(unitData?.lessons) ? unitData.lessons : [];
  const allQuestions = buildKs1QuizBank(unitData, unitId);
  const starWords = buildKs1StarWords(unitData, unitId);
  const shortTitle = unitData.shortTitle || String(unitData.title || 'Story Topic').replace(/^KS1:\s*/i, '');
  const initialMode =
    options?.mode === 'words' || options?.mode === 'flashcards' ? 'words' : 'quiz';

  const uiState = {
    mode: initialMode, // 'quiz' | 'words'
    filter: 'mix', // 'mix' | 'all' | '0'..'5'
    questions: pickQuickMix(allQuestions, lessons.length),
    qIdx: 0,
    score: 0,
    wrongStreak: 0,
    results: new Map(), // qIdx -> 'good' | 'tried'
    finished: false,
    wordIdx: 0,
    wordRevealed: false,
  };

  if (typeof options?.lessonIndex === 'number' && options.lessonIndex >= 0 && options.lessonIndex < lessons.length) {
    uiState.filter = String(options.lessonIndex);
    uiState.questions = allQuestions.filter((q) => q.lessonIndex === options.lessonIndex);
  }

  function applyQuizFilter(filterKey) {
    stopKs1StudyAudio();
    uiState.filter = filterKey;
    if (filterKey === 'mix') {
      uiState.questions = pickQuickMix(allQuestions, lessons.length);
    } else if (filterKey === 'all') {
      uiState.questions = [...allQuestions];
    } else {
      const idx = Number(filterKey);
      uiState.questions = allQuestions.filter((q) => q.lessonIndex === idx);
    }
    uiState.qIdx = 0;
    uiState.score = 0;
    uiState.wrongStreak = 0;
    uiState.results = new Map();
    uiState.finished = false;
    render();
  }

  function renderQuizPanel() {
    const qs = uiState.questions;
    if (!qs.length) {
      return `
        <div class="ks1-quiz-stage" style="text-align:center;padding:30px;">
          <p style="font-size:1.05rem;margin:0 0 14px 0;">No picture questions found for this part yet.</p>
          <button type="button" class="ks1-primary-btn" data-ks1-filter="mix">Try Quick Mix</button>
        </div>
      `;
    }

    const filterStrip = `
      <div class="ks1-filter-strip" role="group" aria-label="Choose which lessons to practise">
        <button type="button" class="ks1-filter-btn ${uiState.filter === 'mix' ? 'is-active' : ''}" data-ks1-filter="mix">
          <i class="fa-solid fa-shuffle" aria-hidden="true"></i> Quick Mix (${Math.min(6, lessons.length || 6)})
        </button>
        ${lessons
          .map(
            (l, i) => `
          <button type="button" class="ks1-filter-btn ${uiState.filter === String(i) ? 'is-active' : ''}" data-ks1-filter="${i}">
            Lesson ${l.num || i + 1}
          </button>`,
          )
          .join('')}
        <button type="button" class="ks1-filter-btn ${uiState.filter === 'all' ? 'is-active' : ''}" data-ks1-filter="all">
          All (${allQuestions.length})
        </button>
      </div>
    `;

    if (uiState.finished) {
      return `
        ${filterStrip}
        <div class="ks1-quiz-stage ks1-celebrate-box">
          <div class="ks1-celebrate-icon"><i class="fa-solid fa-star" aria-hidden="true"></i></div>
          <h2 style="margin:0 0 8px 0;font-size:1.6rem;color:#7c2d12;">Brilliant History Detective Work!</h2>
          <p style="margin:0 0 18px 0;font-size:1.08rem;color:#334155;">
            You got <strong>${uiState.score} out of ${qs.length}</strong> right on <strong>${esc(shortTitle)}</strong>.
          </p>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
            <button type="button" class="ks1-primary-btn" id="ks1-quiz-replay">
              <i class="fa-solid fa-rotate-right" aria-hidden="true"></i> Play Again
            </button>
            ${
              starWords.length > 0
                ? `<button type="button" class="ks1-primary-btn teal" id="ks1-quiz-go-words">
                    <i class="fa-solid fa-star" aria-hidden="true"></i> Practise Star Words
                  </button>`
                : ''
            }
            <button type="button" class="ks1-study-pill" id="ks1-quiz-go-unit">
              <i class="fa-solid fa-book-open" aria-hidden="true"></i> Back to Lessons
            </button>
          </div>
        </div>
      `;
    }

    const q = qs[uiState.qIdx];
    const letters = ['A', 'B', 'C', 'D'];
    const dotsHtml =
      qs.length <= 12
        ? `<div class="ks1-star-dots" aria-label="Question progress">
            ${qs
              .map((_, i) => {
                const res = uiState.results.get(i);
                const cls =
                  res === 'good'
                    ? 'is-good'
                    : res === 'tried'
                      ? 'is-tried'
                      : i === uiState.qIdx
                        ? 'is-current'
                        : '';
                const icon = res === 'good' ? '★' : res === 'tried' ? '•' : String(i + 1);
                return `<span class="ks1-star-dot ${cls}">${icon}</span>`;
              })
              .join('')}
          </div>`
        : `<span class="ks1-study-kicker">Question ${uiState.qIdx + 1} of ${qs.length}</span>`;

    return `
      ${filterStrip}
      <div class="ks1-quiz-stage" id="ks1-active-quiz-card">
        <div class="ks1-quiz-progress-row">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <span class="ks1-study-kicker">Lesson ${q.lessonNum} • ${esc(q.lessonTitle)}</span>
            ${dotsHtml}
          </div>
          <span class="ks1-study-kicker" style="background:#f0fdfa;border-color:#14b8a6;color:#134e4a;">
            <i class="fa-solid fa-star" style="color:#0f766e;" aria-hidden="true"></i> Score: ${uiState.score} / ${qs.length}
          </span>
        </div>

        <div class="ks1-quiz-grid">
          ${
            q.image
              ? `<div class="ks1-quiz-photo-box">
                  <img src="${esc(q.image)}" alt="${esc(q.caption)}" data-action="open-modal" data-src="${esc(q.image)}" data-caption="${esc(q.caption)}" />
                  <div class="ks1-quiz-photo-label">${esc(q.caption)}</div>
                </div>`
              : ''
          }
          <div>
            <div style="margin-bottom:10px;">
              <button type="button" class="ks1-audio-btn" data-ks1-study-audio="${esc(q.audio)}" data-idle-label="Hear Question">
                <i class="fa-solid fa-volume-high" aria-hidden="true"></i> <span>Hear Question</span>
              </button>
            </div>
            <h2 class="ks1-quiz-q-text">${uiState.qIdx + 1}. ${esc(q.question)}</h2>
            <div class="ks1-quiz-opts-grid">
              ${q.options
                .map(
                  (opt, oi) => `
                <button type="button" class="ks1-quiz-choice" data-ks1-opt="${oi}">
                  <span class="ks1-choice-letter">${letters[oi] || oi + 1}</span>
                  <span>${esc(opt)}</span>
                </button>`,
                )
                .join('')}
            </div>
            <div class="ks1-quiz-feedback" id="ks1-single-fb"></div>
          </div>
        </div>

        <div class="ks1-quiz-footer">
          <button type="button" class="ks1-study-pill" id="ks1-q-prev" ${uiState.qIdx === 0 ? 'disabled style="opacity:0.45;cursor:not-allowed;"' : ''}>
            <i class="fa-solid fa-arrow-left" aria-hidden="true"></i> Previous
          </button>
          <button type="button" class="ks1-primary-btn" id="ks1-q-next">
            <span>${uiState.qIdx === qs.length - 1 ? 'See My Stars' : 'Next Question'}</span>
            <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
          </button>
        </div>
      </div>
    `;
  }

  function renderStarWordsPanel() {
    if (!starWords.length) {
      return `
        <div class="ks1-quiz-stage" style="text-align:center;padding:30px;">
          <p style="font-size:1.05rem;margin:0;">Star Words for this topic are coming soon.</p>
        </div>
      `;
    }

    const w = starWords[uiState.wordIdx] || starWords[0];
    return `
      <div class="ks1-word-spotlight">
        ${
          w.image
            ? `<div class="ks1-word-spotlight-img">
                <img src="${esc(w.image)}" alt="${esc(w.term)}" data-action="open-modal" data-src="${esc(w.image)}" data-caption="${esc(w.term)}: ${esc(w.definition)}" />
              </div>`
            : ''
        }
        <div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:8px;">
            <span class="ks1-study-kicker">Star Word ${uiState.wordIdx + 1} of ${starWords.length}</span>
            <button type="button" class="ks1-audio-btn" data-ks1-study-audio="${esc(w.audio)}" data-idle-label="Hear Word">
              <i class="fa-solid fa-volume-high" aria-hidden="true"></i> <span>Hear Word</span>
            </button>
          </div>
          <h2 style="margin:0;font-size:clamp(1.7rem, 3vw, 2.3rem);color:#7c2d12;line-height:1.18;">${esc(w.term)}</h2>
          ${w.syllables ? `<div style="font-size:1rem;font-weight:700;color:#c2410c;margin-top:4px;">${esc(w.syllables)}</div>` : ''}

          ${
            uiState.wordRevealed
              ? `<div class="ks1-word-meaning-box">
                  <strong>What it means:</strong> ${esc(w.definition)}
                </div>`
              : `<div style="margin-top:16px;">
                  <button type="button" class="ks1-primary-btn teal" id="ks1-word-reveal">
                    <i class="fa-solid fa-eye" aria-hidden="true"></i> Tap to See Meaning
                  </button>
                </div>`
          }

          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:18px;">
            <button type="button" class="ks1-study-pill" id="ks1-word-prev">
              <i class="fa-solid fa-arrow-left" aria-hidden="true"></i> Previous Word
            </button>
            <button type="button" class="ks1-primary-btn" id="ks1-word-next">
              <span>Next Star Word</span> <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
            </button>
          </div>
        </div>
      </div>

      <h3 style="margin:0 0 10px 0;font-size:1.15rem;color:#7c2d12;">
        <i class="fa-solid fa-star" style="color:#d97706;margin-right:6px;" aria-hidden="true"></i> All Star Words in This Topic
      </h3>
      <div class="ks1-words-wall">
        ${starWords
          .map(
            (sw, idx) => `
          <div class="ks1-word-tile ${idx === uiState.wordIdx ? 'is-selected' : ''}" data-ks1-word-pick="${idx}" role="button" tabindex="0">
            ${sw.image ? `<img src="${esc(sw.image)}" alt="${esc(sw.term)}" />` : ''}
            <div style="flex:1;min-width:0;">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
                <strong style="font-size:1.05rem;color:#7c2d12;">${esc(sw.term)}</strong>
                <button type="button" class="ks1-audio-btn small" data-ks1-study-audio="${esc(sw.audio)}" data-idle-label="Hear">
                  <i class="fa-solid fa-volume-high" aria-hidden="true"></i> <span>Hear</span>
                </button>
              </div>
              ${sw.syllables ? `<div style="font-size:0.78rem;font-weight:700;color:#c2410c;">${esc(sw.syllables)}</div>` : ''}
              <div style="font-size:0.86rem;color:#334155;line-height:1.38;margin-top:3px;">${esc(sw.definition)}</div>
            </div>
          </div>`,
          )
          .join('')}
      </div>
    `;
  }

  function render() {
    stopKs1StudyAudio();
    const sfxOn = isKs1SfxEnabled();
    container.innerHTML = `
      <div class="ks1-study-shell" id="ks1-study-root">
        <nav class="ks1-study-topbar" aria-label="KS1 Picture Quiz Navigation">
          <div class="ks1-study-nav-row">
            <button type="button" class="ks1-study-pill" id="ks1-study-back-unit">
              <i class="fa-solid fa-arrow-left" aria-hidden="true"></i> <span>Back to Topic</span>
            </button>
            <button type="button" class="ks1-study-pill" id="ks1-study-open-timeline">
              <i class="fa-solid fa-timeline" aria-hidden="true"></i> <span>Story Timeline</span>
            </button>
          </div>
          <div class="ks1-study-nav-row">
            <button type="button" class="ks1-study-pill ${sfxOn ? '' : 'is-muted'}" id="ks1-study-sfx-toggle" aria-pressed="${sfxOn ? 'true' : 'false'}">
              <i class="fa-solid ${sfxOn ? 'fa-music' : 'fa-volume-xmark'}" ${sfxOn ? 'style="color:#0f766e;"' : ''} aria-hidden="true"></i>
              <span>Sound FX: ${sfxOn ? 'On' : 'Off'}</span>
            </button>
          </div>
        </nav>

        <header class="ks1-study-header">
          <div>
            <span class="ks1-study-kicker">${esc(unitData.year_group || 'KS1')} History • Listen &amp; Play</span>
            <h1>${esc(shortTitle)}: Picture Quiz &amp; Star Words</h1>
            <p>Tap <strong>Hear Question</strong> or <strong>Hear Word</strong> to listen aloud. Take your time — there is no timer!</p>
          </div>
        </header>

        <div class="ks1-mode-tabs" role="tablist" aria-label="Choose activity">
          <button type="button" class="ks1-mode-tab ${uiState.mode === 'quiz' ? 'is-active' : ''}" id="ks1-tab-quiz" role="tab" aria-selected="${uiState.mode === 'quiz' ? 'true' : 'false'}">
            <i class="fa-solid fa-circle-check" aria-hidden="true"></i>
            <span>Picture Quiz (${allQuestions.length})</span>
          </button>
          <button type="button" class="ks1-mode-tab ${uiState.mode === 'words' ? 'is-active' : ''}" id="ks1-tab-words" role="tab" aria-selected="${uiState.mode === 'words' ? 'true' : 'false'}">
            <i class="fa-solid fa-star" aria-hidden="true"></i>
            <span>Star Words (${starWords.length})</span>
          </button>
        </div>

        ${uiState.mode === 'quiz' ? renderQuizPanel() : renderStarWordsPanel()}
      </div>
    `;

    const root = container.querySelector('#ks1-study-root');
    if (!root) return;

    root.querySelector('#ks1-study-back-unit')?.addEventListener('click', () => {
      stopKs1StudyAudio();
      if (typeof window.switchView === 'function') window.switchView('lessons', unitId);
    });
    root.querySelector('#ks1-study-open-timeline')?.addEventListener('click', () => {
      stopKs1StudyAudio();
      if (typeof window.switchView === 'function') window.switchView('timeline', unitId);
    });
    root.querySelector('#ks1-study-sfx-toggle')?.addEventListener('click', (e) => {
      const btn = e.currentTarget;
      const on = toggleKs1Sfx();
      btn.classList.toggle('is-muted', !on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.innerHTML = `<i class="fa-solid ${on ? 'fa-music' : 'fa-volume-xmark'}" ${on ? 'style="color:#0f766e;"' : ''} aria-hidden="true"></i><span>Sound FX: ${on ? 'On' : 'Off'}</span>`;
      if (on) playKs1Tap();
    });

    root.querySelector('#ks1-tab-quiz')?.addEventListener('click', () => {
      playKs1Tap();
      uiState.mode = 'quiz';
      render();
    });
    root.querySelector('#ks1-tab-words')?.addEventListener('click', () => {
      playKs1Tap();
      uiState.mode = 'words';
      render();
    });

    root.querySelectorAll('[data-ks1-study-audio]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        playStudyClip(btn.getAttribute('data-ks1-study-audio'), btn);
      });
    });

    root.querySelectorAll('[data-ks1-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        playKs1Tap();
        applyQuizFilter(btn.getAttribute('data-ks1-filter') || 'mix');
      });
    });

    // Quiz bindings
    const q = uiState.questions[uiState.qIdx];
    const fbEl = root.querySelector('#ks1-single-fb');
    let answeredCurrent = uiState.results.has(uiState.qIdx);

    if (q && answeredCurrent) {
      root.querySelectorAll('[data-ks1-opt]').forEach((b) => {
        b.disabled = true;
        if (Number(b.getAttribute('data-ks1-opt')) === q.correctIdx) b.classList.add('is-correct');
      });
      if (fbEl) {
        fbEl.className = `ks1-quiz-feedback ${uiState.results.get(uiState.qIdx) === 'good' ? 'good' : 'try-again'}`;
        fbEl.textContent = `${uiState.results.get(uiState.qIdx) === 'good' ? 'Well done!' : 'Good try!'} ${applyKs1WhiteLabel(q.explanation)}`;
        fbEl.style.display = 'block';
      }
    }

    root.querySelectorAll('[data-ks1-opt]').forEach((optBtn) => {
      optBtn.addEventListener('click', () => {
        if (!q || answeredCurrent) return;
        answeredCurrent = true;
        const chosen = Number(optBtn.getAttribute('data-ks1-opt'));
        root.querySelectorAll('[data-ks1-opt]').forEach((b) => {
          b.disabled = true;
          if (Number(b.getAttribute('data-ks1-opt')) === q.correctIdx) b.classList.add('is-correct');
        });
        if (chosen === q.correctIdx) {
          uiState.score += 1;
          uiState.wrongStreak = 0;
          uiState.results.set(uiState.qIdx, 'good');
          playKs1Correct();
          if (fbEl) {
            fbEl.className = 'ks1-quiz-feedback good';
            fbEl.textContent = `Well done! ${applyKs1WhiteLabel(q.explanation)}`;
            fbEl.style.display = 'block';
          }
        } else {
          uiState.wrongStreak += 1;
          uiState.results.set(uiState.qIdx, 'tried');
          optBtn.classList.add('is-wrong');
          playKs1SoftFail(uiState.wrongStreak);
          if (fbEl) {
            fbEl.className = 'ks1-quiz-feedback try-again';
            fbEl.textContent = `Good try! ${applyKs1WhiteLabel(q.explanation)}`;
            fbEl.style.display = 'block';
          }
        }
      });
    });

    root.querySelector('#ks1-q-prev')?.addEventListener('click', () => {
      if (uiState.qIdx > 0) {
        playKs1Tap();
        uiState.qIdx -= 1;
        render();
      }
    });
    root.querySelector('#ks1-q-next')?.addEventListener('click', () => {
      playKs1Tap();
      if (uiState.qIdx < uiState.questions.length - 1) {
        uiState.qIdx += 1;
        render();
      } else {
        uiState.finished = true;
        playKs1Complete();
        render();
      }
    });
    root.querySelector('#ks1-quiz-replay')?.addEventListener('click', () => {
      playKs1Tap();
      applyQuizFilter(uiState.filter);
    });
    root.querySelector('#ks1-quiz-go-words')?.addEventListener('click', () => {
      playKs1Tap();
      uiState.mode = 'words';
      render();
    });
    root.querySelector('#ks1-quiz-go-unit')?.addEventListener('click', () => {
      stopKs1StudyAudio();
      if (typeof window.switchView === 'function') window.switchView('lessons', unitId);
    });

    // Star Words bindings
    root.querySelector('#ks1-word-reveal')?.addEventListener('click', () => {
      playKs1Tap();
      uiState.wordRevealed = true;
      render();
    });
    root.querySelector('#ks1-word-prev')?.addEventListener('click', () => {
      playKs1Tap();
      uiState.wordIdx = (uiState.wordIdx - 1 + starWords.length) % starWords.length;
      uiState.wordRevealed = false;
      render();
    });
    root.querySelector('#ks1-word-next')?.addEventListener('click', () => {
      playKs1Tap();
      uiState.wordIdx = (uiState.wordIdx + 1) % starWords.length;
      uiState.wordRevealed = false;
      render();
    });
    root.querySelectorAll('[data-ks1-word-pick]').forEach((tile) => {
      const pick = () => {
        playKs1Tap();
        uiState.wordIdx = Number(tile.getAttribute('data-ks1-word-pick')) || 0;
        uiState.wordRevealed = true;
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      };
      tile.addEventListener('click', pick);
      tile.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          pick();
        }
      });
    });
  }

  render();
}

/**
 * Renders the dedicated KS1 "People in the Story" audio card gallery.
 */
export function renderKs1PeopleView(container, unitData = {}, unitId = '') {
  if (!container) return;
  ensureKs1StudyStyles();
  stopKs1StudyAudio();

  const people = Array.isArray(unitData?.key_individuals) ? unitData.key_individuals : [];
  const shortTitle = unitData.shortTitle || String(unitData.title || 'Story Topic').replace(/^KS1:\s*/i, '');

  container.innerHTML = `
    <div class="ks1-study-shell" id="ks1-people-root">
      <nav class="ks1-study-topbar" aria-label="KS1 People Navigation">
        <div class="ks1-study-nav-row">
          <button type="button" class="ks1-study-pill" id="ks1-people-back">
            <i class="fa-solid fa-arrow-left" aria-hidden="true"></i> <span>Back to Topic</span>
          </button>
          <button type="button" class="ks1-study-pill" id="ks1-people-quiz">
            <i class="fa-solid fa-circle-check" aria-hidden="true"></i> <span>Picture Quiz &amp; Star Words</span>
          </button>
          <button type="button" class="ks1-study-pill" id="ks1-people-timeline">
            <i class="fa-solid fa-timeline" aria-hidden="true"></i> <span>Story Timeline</span>
          </button>
        </div>
      </nav>

      <header class="ks1-study-header">
        <div>
          <span class="ks1-study-kicker">${esc(unitData.year_group || 'KS1')} History • Meet the People</span>
          <h1>People Who Shaped ${esc(shortTitle)}</h1>
          <p>Tap <strong>Hear Story</strong> on any card to listen aloud, or tap a picture to look closer.</p>
        </div>
      </header>

      <div class="ks1-people-grid">
        ${people
          .map((p) => {
            const pImg = p.image ? getAssetUrl(p.image, unitId) : '';
            const pAudio = p.studio_audio || `/audio/people/${unitId}/person_${p.id}.mp3`;
            return `
          <article class="ks1-person-card">
            <div class="ks1-person-top">
              ${
                pImg
                  ? `<img src="${esc(pImg)}" alt="${esc(p.name)}" data-action="open-modal" data-src="${esc(pImg)}" data-caption="${esc(p.name)} (${esc(p.dates || '')}) — ${esc(p.role || '')}" />`
                  : `<div class="ks1-person-initials" aria-hidden="true">${esc(p.initials || String(p.name || '?').slice(0, 2).toUpperCase())}</div>`
              }
              <div style="min-width:0;">
                <strong style="font-size:1.08rem;color:#7c2d12;display:block;line-height:1.25;">${esc(p.name)}</strong>
                ${p.role ? `<span style="font-size:0.84rem;font-weight:700;color:#0f766e;display:block;margin-top:2px;">${esc(p.role)}</span>` : ''}
                ${p.dates ? `<span style="font-size:0.78rem;color:#64748b;display:block;">${esc(p.dates)}</span>` : ''}
              </div>
            </div>
            ${p.summary ? `<p style="margin:0;font-size:0.93rem;line-height:1.5;color:#1e293b;">${esc(p.summary)}</p>` : ''}
            ${p.famous_for ? `<div style="font-size:0.86rem;color:#0f766e;"><strong>Famous for:</strong> ${esc(p.famous_for)}</div>` : ''}
            ${p.cool_clue ? `<div class="ks1-person-clue"><strong>Cool Clue:</strong> ${esc(p.cool_clue)}</div>` : ''}
            <button type="button" class="ks1-audio-btn small" style="align-self:flex-start;margin-top:auto;" data-ks1-study-audio="${esc(pAudio)}" data-idle-label="Hear Story">
              <i class="fa-solid fa-volume-high" aria-hidden="true"></i> <span>Hear Story</span>
            </button>
          </article>`;
          })
          .join('')}
      </div>
    </div>
  `;

  const root = container.querySelector('#ks1-people-root');
  if (!root) return;

  root.querySelector('#ks1-people-back')?.addEventListener('click', () => {
    stopKs1StudyAudio();
    if (typeof window.switchView === 'function') window.switchView('lessons', unitId);
  });
  root.querySelector('#ks1-people-quiz')?.addEventListener('click', () => {
    stopKs1StudyAudio();
    if (typeof window.switchView === 'function') window.switchView('interactive', unitId);
  });
  root.querySelector('#ks1-people-timeline')?.addEventListener('click', () => {
    stopKs1StudyAudio();
    if (typeof window.switchView === 'function') window.switchView('timeline', unitId);
  });
  root.querySelectorAll('[data-ks1-study-audio]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playStudyClip(btn.getAttribute('data-ks1-study-audio'), btn);
    });
  });
}

/**
 * Calm KS1 Safeguarding Gate shown if a locked KS1 portal session opens an upper-stage global hub.
 */
export function renderKs1SafeguardGate(container, areaLabel = 'This Area') {
  if (!container) return;
  ensureKs1StudyStyles();
  stopKs1StudyAudio();

  container.innerHTML = `
    <div class="ks1-safeguard-gate">
      <div style="width:62px;height:62px;border-radius:18px;background:#fef3c7;border:2px solid #d97706;color:#c2410c;display:inline-flex;align-items:center;justify-content:center;font-size:1.6rem;margin-bottom:14px;">
        <i class="fa-solid fa-book-open-reader" aria-hidden="true"></i>
      </div>
      <h2 style="margin:0 0 8px 0;font-size:1.45rem;color:#7c2d12;">${esc(areaLabel)} Is for Older Pupils</h2>
      <p style="margin:0 0 20px 0;font-size:1rem;color:#475569;line-height:1.55;">
        Your Key Stage 1 Story Hub has calm stories, picture clues, Star Words, and read-aloud audio made specially for Years 1 and 2.
      </p>
      <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
        <button type="button" class="ks1-primary-btn" onclick="window.switchView && window.switchView('dashboard')">
          <i class="fa-solid fa-house" aria-hidden="true"></i> <span>Back to KS1 Story Hub</span>
        </button>
        <button type="button" class="ks1-primary-btn teal" onclick="window.hhOpenStepInto && window.hhOpenStepInto('london_1666', { standIdx: 0, backLabel: 'KS1 Story Hub', ks1Only: true })">
          <i class="fa-solid fa-compass" aria-hidden="true"></i> <span>Step Into: 1666 London</span>
        </button>
      </div>
    </div>
  `;
}
