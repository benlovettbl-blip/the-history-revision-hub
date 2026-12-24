/**
 * Dedicated Calm Key Stage 1 Lesson Launchpad (`src/engine/ks1_lesson_renderer.js`)
 *
 * Built for UK Year 1 & Year 2 classrooms (Ages 5–7):
 *  - Soft warm cream canvas (#FDF8EE) with self-hosted Lexend font (zero italics / all-caps blocks)
 *  - Giant Carpet Story Mode launch button + 1-click Classroom Print & Slide Shelf (.pptx + 6 PDFs + Web Storybook)
 *  - Oak-benchmarked Teacher Quick-Brief drawer (Learning Outcome, Key Learning Points, Common Misconception, Oral Warm-Up, Reassurance)
 *  - 100% pre-rendered British Edge Neural MP3 read-aloud (ZERO window.speechSynthesis!)
 *  - Zero secondary-school jargon ("Provenance:", "Historical Context:", "SEN", "Exam", "Hinge")
 */

import { getAssetUrl, resolveAudioUrl, resolvePdfUrl } from './assets.js';
import { openKs1CarpetPresenter } from '../ks1_carpet_presenter.js';
import { translateKs1SourceBadge } from '../utils/ks1_mode.js';
import { getKs1LessonMuseumObject } from '../data/museum_v2/units/ks1_museum.js';
import { getStepIntoForLesson, getStepIntoForUnit } from '../data/step_into_catalog.js';
import {
  isKs1SfxEnabled,
  toggleKs1Sfx,
  playKs1Tap,
  playKs1Correct,
  playKs1SoftFail,
  playKs1Complete,
} from '../utils/ks1_sfx.js';

let activeKs1Audio = null;
let activeKs1Btn = null;

function stopKs1LessonAudio() {
  if (activeKs1Audio) {
    try {
      activeKs1Audio.pause();
      activeKs1Audio.currentTime = 0;
    } catch (_) {}
    activeKs1Audio = null;
  }
  if (activeKs1Btn) {
    resetKs1Btn(activeKs1Btn);
    activeKs1Btn = null;
  }
}

function resetKs1Btn(btn) {
  if (!btn) return;
  btn.setAttribute('data-playing', 'false');
  const label = btn.getAttribute('data-idle-label') || 'Read Aloud';
  btn.innerHTML = `<i class="fa-solid fa-volume-high" aria-hidden="true"></i> <span>${esc(label)}</span>`;
}

function playKs1Clip(audioPath, btn) {
  if (!audioPath) return;
  if (activeKs1Btn === btn && activeKs1Audio) {
    stopKs1LessonAudio();
    return;
  }
  stopKs1LessonAudio();
  const src = resolveAudioUrl(audioPath);
  const audio = new Audio(src);
  activeKs1Audio = audio;
  activeKs1Btn = btn;
  if (btn) {
    btn.setAttribute('data-playing', 'true');
    btn.innerHTML = '<i class="fa-solid fa-stop" aria-hidden="true"></i> <span>Stop Sound</span>';
  }
  const done = () => {
    if (activeKs1Btn === btn) {
      resetKs1Btn(btn);
      activeKs1Audio = null;
      activeKs1Btn = null;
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

function formatStarWords(s) {
  return esc(s).replace(
    /\*\*([^*]+)\*\*/g,
    '<strong class="ks1-star-inline">$1</strong>',
  );
}

function ensureKs1LessonStyles() {
  if (typeof document === 'undefined' || document.getElementById('ks1-lesson-renderer-styles')) return;
  const st = document.createElement('style');
  st.id = 'ks1-lesson-renderer-styles';
  st.textContent = `
    .ks1-shell {
      max-width: 1120px;
      margin: 0 auto;
      padding: 16px 18px 88px 18px;
      box-sizing: border-box;
      font-family: 'Lexend', Arial, sans-serif;
      color: #1e293b;
      background: #fdf8ee;
      border-radius: 22px;
    }
    .ks1-shell em, .ks1-shell i.text {
      font-style: normal;
    }
    .ks1-topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
      margin-bottom: 14px;
    }
    .ks1-nav-group {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .ks1-pill-btn {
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
      transition: transform 0.12s ease, background 0.12s ease;
    }
    .ks1-pill-btn:hover {
      border-color: #c2410c;
      color: #7c2d12;
    }
    .ks1-pill-btn.is-active {
      background: #c2410c;
      border-color: #c2410c;
      color: #ffffff;
    }
    .ks1-pill-btn.is-muted {
      background: #f5f5f4;
      border-style: dashed;
      color: #64748b;
    }
    .ks1-lesson-strip {
      display: flex;
      gap: 7px;
      flex-wrap: wrap;
      margin-bottom: 16px;
    }
    .ks1-lesson-tab {
      min-height: 44px;
      min-width: 52px;
      padding: 0 13px;
      border-radius: 12px;
      border: 2px solid #e2d6c3;
      background: #ffffff;
      color: #475569;
      font-family: 'Lexend', Arial, sans-serif;
      font-size: 0.9rem;
      font-weight: 700;
      cursor: pointer;
    }
    .ks1-lesson-tab.is-active {
      background: #7c2d12;
      border-color: #7c2d12;
      color: #ffffff;
    }
    .ks1-hero {
      background: #ffffff;
      border: 2.5px solid #e2d6c3;
      border-radius: 20px;
      padding: 20px;
      display: grid;
      grid-template-columns: minmax(0, 1.35fr) minmax(240px, 0.95fr);
      gap: 20px;
      align-items: center;
      margin-bottom: 16px;
      box-shadow: 0 6px 20px rgba(124, 45, 18, 0.06);
    }
    .ks1-badge-row {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
      margin-bottom: 10px;
    }
    .ks1-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 12px;
      border-radius: 999px;
      font-size: 0.8rem;
      font-weight: 700;
      background: #c2410c;
      color: #ffffff;
    }
    .ks1-badge.teal {
      background: #0f766e;
    }
    .ks1-badge.amber {
      background: #fef3c7;
      color: #78350f;
      border: 1.5px solid #d97706;
    }
    .ks1-hero h1 {
      margin: 0 0 8px 0;
      font-size: clamp(1.5rem, 2.8vw, 2.05rem);
      line-height: 1.24;
      color: #7c2d12;
      font-weight: 700;
    }
    .ks1-outcome-pill {
      background: #f0fdfa;
      border: 1.5px solid #14b8a6;
      color: #134e4a;
      border-radius: 12px;
      padding: 8px 13px;
      font-size: 0.95rem;
      font-weight: 600;
      line-height: 1.4;
      margin-bottom: 12px;
    }
    .ks1-prologue {
      font-size: 1.05rem;
      line-height: 1.58;
      color: #334155;
      margin: 0 0 14px 0;
    }
    .ks1-cta-row {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
      align-items: center;
    }
    .ks1-carpet-btn {
      min-height: 54px;
      padding: 0 22px;
      border-radius: 16px;
      border: none;
      background: #c2410c;
      color: #ffffff;
      font-family: 'Lexend', Arial, sans-serif;
      font-size: 1rem;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 10px;
      box-shadow: 0 6px 16px rgba(194, 65, 12, 0.25);
    }
    .ks1-carpet-btn:hover {
      background: #9a3412;
    }
    .ks1-audio-btn {
      min-height: 44px;
      padding: 0 16px;
      border-radius: 999px;
      border: none;
      background: #0f766e;
      color: #ffffff;
      font-family: 'Lexend', Arial, sans-serif;
      font-size: 0.9rem;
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
      min-height: 36px;
      padding: 0 12px;
      font-size: 0.82rem;
    }
    .ks1-hero-img-box {
      background: #fdf8ee;
      border: 2px solid #e2d6c3;
      border-radius: 16px;
      padding: 10px;
      text-align: center;
    }
    .ks1-hero-img-box img {
      max-width: 100%;
      max-height: 245px;
      margin: 0 auto;
      object-fit: contain;
      border-radius: 10px;
      display: block;
      cursor: zoom-in;
    }
    .ks1-caption {
      margin-top: 8px;
      font-size: 0.8rem;
      color: #475569;
      line-height: 1.38;
    }
    .ks1-teacher-drawer {
      background: #fffbeb;
      border: 2px solid #d97706;
      border-radius: 16px;
      margin-bottom: 18px;
      overflow: hidden;
    }
    .ks1-teacher-drawer summary {
      padding: 13px 18px;
      font-size: 0.98rem;
      font-weight: 700;
      color: #78350f;
      cursor: pointer;
      list-style: none;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }
    .ks1-teacher-body {
      padding: 0 18px 16px 18px;
      border-top: 1.5px solid #fde68a;
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 12px;
      padding-top: 14px;
    }
    .ks1-mini-card {
      background: #ffffff;
      border: 1.5px solid #e2d6c3;
      border-radius: 12px;
      padding: 12px 14px;
      font-size: 0.9rem;
      line-height: 1.5;
    }
    .ks1-mini-card h3 {
      margin: 0 0 6px 0;
      font-size: 0.92rem;
      color: #7c2d12;
    }
    .ks1-section {
      margin-bottom: 22px;
    }
    .ks1-section-title {
      margin: 0 0 12px 0;
      font-size: 1.28rem;
      color: #7c2d12;
      display: flex;
      align-items: center;
      gap: 9px;
      font-weight: 700;
    }
    .ks1-shelf-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
      gap: 10px;
    }
    .ks1-shelf-card {
      background: #ffffff;
      border: 2px solid #e2d6c3;
      border-radius: 14px;
      padding: 12px 14px;
      text-decoration: none;
      color: #1e293b;
      display: flex;
      align-items: flex-start;
      gap: 11px;
      transition: border-color 0.12s ease, transform 0.12s ease;
    }
    .ks1-shelf-card:hover {
      border-color: #c2410c;
      transform: translateY(-1px);
    }
    .ks1-shelf-icon {
      width: 40px;
      height: 40px;
      border-radius: 11px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.1rem;
      color: #ffffff;
      background: #c2410c;
      flex-shrink: 0;
    }
    .ks1-shelf-icon.teal { background: #0f766e; }
    .ks1-shelf-icon.slate { background: #334155; }
    .ks1-shelf-icon.amber { background: #d97706; }
    .ks1-shelf-card strong {
      display: block;
      font-size: 0.92rem;
      color: #0f172a;
      line-height: 1.3;
    }
    .ks1-shelf-card span {
      display: block;
      font-size: 0.78rem;
      color: #475569;
      margin-top: 2px;
      line-height: 1.3;
    }
    .ks1-vocab-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
      gap: 12px;
    }
    .ks1-vocab-card {
      background: #ffffff;
      border: 2px solid #cbd5e1;
      border-radius: 16px;
      padding: 12px;
      display: flex;
      gap: 12px;
      align-items: center;
    }
    .ks1-vocab-card img {
      width: 72px;
      height: 72px;
      object-fit: cover;
      border-radius: 10px;
      border: 1px solid #e2d6c3;
      flex-shrink: 0;
      background: #fdf8ee;
    }
    .ks1-beat-card {
      background: #ffffff;
      border: 2px solid #e2d6c3;
      border-radius: 18px;
      padding: 18px;
      display: grid;
      grid-template-columns: minmax(0, 1.05fr) minmax(0, 1.2fr);
      gap: 18px;
      align-items: center;
      margin-bottom: 14px;
    }
    .ks1-beat-card.is-reversed .ks1-beat-media { order: 2; }
    .ks1-beat-media {
      background: #fdf8ee;
      border: 1.5px solid #e2d6c3;
      border-radius: 14px;
      padding: 10px;
      text-align: center;
    }
    .ks1-beat-media img {
      max-width: 100%;
      max-height: 270px;
      margin: 0 auto;
      object-fit: contain;
      border-radius: 8px;
      display: block;
      cursor: zoom-in;
    }
    .ks1-beat-hdr {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
      margin-bottom: 8px;
    }
    .ks1-beat-hdr h3 {
      margin: 0;
      font-size: 1.22rem;
      color: #7c2d12;
    }
    .ks1-beat-text {
      font-size: 1.06rem;
      line-height: 1.62;
      color: #1e293b;
      margin: 0 0 12px 0;
    }
    .ks1-star-inline {
      background: #fef3c7;
      color: #7c2d12;
      padding: 1px 6px;
      border-radius: 6px;
      font-weight: 700;
    }
    .ks1-talk-box {
      background: #fef3c7;
      border-left: 5px solid #d97706;
      border-radius: 10px;
      padding: 10px 14px;
      font-size: 0.94rem;
      color: #78350f;
      line-height: 1.45;
    }
    .ks1-clues-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 14px;
    }
    .ks1-clue-card {
      background: #ffffff;
      border: 2px solid #99f6e4;
      border-radius: 18px;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .ks1-clue-img-wrap {
      background: #f8fafc;
      border: 1.5px solid #e2e8f0;
      border-radius: 12px;
      padding: 8px;
      text-align: center;
    }
    .ks1-clue-img-wrap img {
      max-width: 100%;
      max-height: 220px;
      margin: 0 auto;
      object-fit: contain;
      border-radius: 8px;
      display: block;
      cursor: zoom-in;
    }
    .ks1-clue-details {
      background: #f0fdfa;
      border: 1.5px solid #14b8a6;
      border-radius: 12px;
      overflow: hidden;
      margin-top: auto;
    }
    .ks1-clue-details summary {
      padding: 10px 14px;
      font-weight: 700;
      font-size: 0.9rem;
      color: #0f766e;
      cursor: pointer;
    }
    .ks1-clue-details div {
      padding: 0 14px 12px 14px;
      font-size: 0.92rem;
      line-height: 1.5;
      color: #134e4a;
    }
    .ks1-people-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 12px;
    }
    .ks1-person-card {
      background: #ffffff;
      border: 2px solid #e2d6c3;
      border-radius: 16px;
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .ks1-person-card .ks1-audio-btn {
      margin-top: auto;
    }
    .ks1-person-top {
      display: flex;
      gap: 12px;
      align-items: center;
    }
    .ks1-person-top img {
      width: 66px;
      height: 66px;
      border-radius: 12px;
      object-fit: cover;
      object-position: center top;
      border: 2px solid #fed7aa;
      flex-shrink: 0;
    }
    .ks1-quiz-card {
      background: #ffffff;
      border: 2px solid #cbd5e1;
      border-radius: 16px;
      padding: 16px;
      margin-bottom: 12px;
    }
    .ks1-quiz-opts {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 9px;
      margin-top: 10px;
    }
    .ks1-quiz-opt {
      min-height: 52px;
      padding: 10px 14px;
      border-radius: 12px;
      border: 2px solid #cbd5e1;
      background: #f8fafc;
      color: #1e293b;
      font-family: 'Lexend', Arial, sans-serif;
      font-size: 0.96rem;
      font-weight: 600;
      text-align: left;
      cursor: pointer;
    }
    .ks1-quiz-opt:hover:not(:disabled) {
      border-color: #0f766e;
      background: #f0fdfa;
    }
    .ks1-quiz-opt.is-correct {
      background: #dcfce7;
      border-color: #16a34a;
      color: #14532d;
    }
    .ks1-quiz-opt.is-wrong {
      background: #fef3c7;
      border-color: #d97706;
      color: #78350f;
    }
    .ks1-quiz-fb {
      margin-top: 10px;
      border-radius: 10px;
      padding: 10px 13px;
      font-size: 0.92rem;
      font-weight: 600;
      line-height: 1.45;
    }
    .ks1-quiz-fb.good { background: #dcfce7; color: #14532d; }
    .ks1-quiz-fb.try-again { background: #fef3c7; color: #78350f; }
    .ks1-bottom-nav {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      margin-top: 24px;
      padding-top: 16px;
      border-top: 2px solid #e2d6c3;
    }
    @media (max-width: 780px) {
      .ks1-hero, .ks1-beat-card, .ks1-people-grid {
        grid-template-columns: 1fr;
      }
      .ks1-beat-card.is-reversed .ks1-beat-media { order: 0; }
      .ks1-shell { padding: 12px 12px 96px 12px; }
    }
  `;
  document.head.appendChild(st);
}

export function renderKs1Lesson(lesson, unitData = {}, unitId = '') {
  ensureKs1LessonStyles();
  stopKs1LessonAudio();

  const contentArea = document.getElementById('content-area') || document.getElementById('main-content');
  if (!contentArea || !lesson) return;

  const lessons = Array.isArray(unitData?.lessons) ? unitData.lessons : [];
  const currentIdx = Math.max(
    0,
    lessons.findIndex((l) => l === lesson || (l && lesson.id && l.id === lesson.id)),
  );
  const lid = lesson.id || `l${currentIdx + 1}`;
  const kp = lesson.ks1_pack || {};
  const tn = lesson.teacher_notes || {};
  const wb = unitData?.workbooks || {};
  const glossaryMap = new Map((unitData?.glossary || []).map((g) => [String(g.term || '').toLowerCase(), g]));
  const people = Array.isArray(unitData?.key_individuals) ? unitData.key_individuals : [];
  const quiz = Array.isArray(lesson.quiz) ? lesson.quiz : [];
  const keyPoints = Array.isArray(tn.key_learning_points) ? tn.key_learning_points : [];
  const mis = tn.common_misconception || null;
  const doNow = Array.isArray(lesson.do_now) ? lesson.do_now : [];
  const stepIntoMatch = getStepIntoForLesson(unitId, lid);
  const stepIntoPlace = stepIntoMatch?.place || getStepIntoForUnit(unitId);
  const showStepIntoBtn = Boolean(stepIntoPlace && stepIntoPlace.ks1Safe === true);
  const stepIntoStandIdx = stepIntoMatch ? Number(stepIntoMatch.standIdx) || 0 : 0;
  const stepIntoLabel = stepIntoMatch?.label || stepIntoPlace?.title || 'Step Into: 1666 London';
  const lessonMuseumObj = getKs1LessonMuseumObject(unitId, currentIdx);

  const resources = [
    {
      title: 'Editable PowerPoint (.pptx)',
      desc: '49 slides + Speaker Notes for every lesson',
      href: resolvePdfUrl(wb.carpet_slides_pptx || `/pdfs/${unitId}/${unitId}_carpet_slides.pptx`),
      icon: 'fa-file-powerpoint',
      cls: '',
      download: true,
    },
    {
      title: 'Offline Carpet Slides PDF',
      desc: '49 printable large-type slides',
      href: resolvePdfUrl(wb.carpet_slides_pdf || `/pdfs/${unitId}/${unitId}_carpet_slides.pdf`),
      icon: 'fa-display',
      cls: 'amber',
    },
    {
      title: 'Glue-In & Floorbook Pack',
      desc: '8 full-colour low-write infant sheets',
      href: resolvePdfUrl(wb.floorbook_topic_pack_pdf || `/pdfs/${unitId}/${unitId}_floorbook_topic_pack.pdf`),
      icon: 'fa-scissors',
      cls: 'teal',
    },
    {
      title: 'Laminated Table Cards',
      desc: '4p PE-hoop & sorting cards',
      href: resolvePdfUrl(wb.table_cards_pdf || `/pdfs/${unitId}/${unitId}_table_cards.pdf`),
      icon: 'fa-layer-group',
      cls: 'slate',
    },
    {
      title: 'Knowledge Organiser & Wall',
      desc: '6p KO, Word Wall & Timeline',
      href: resolvePdfUrl(wb.ko_working_wall_pdf || `/pdfs/${unitId}/${unitId}_ko_and_working_wall.pdf`),
      icon: 'fa-map',
      cls: 'teal',
    },
    {
      title: 'Teacher Quick-Card (2p)',
      desc: 'Double-sided crib sheet & myths busted',
      href: resolvePdfUrl(wb.teacher_quick_card_pdf || `/pdfs/${unitId}/${unitId}_teacher_quick_card.pdf`),
      icon: 'fa-clipboard-check',
      cls: 'slate',
    },
    {
      title: '16p Class Storybook PDF',
      desc: 'Reading-corner picture anthology',
      href: resolvePdfUrl(wb.storybook_pdf || `/pdfs/${unitId}/${unitId}_storybook.pdf`),
      icon: 'fa-book-open',
      cls: '',
    },
    {
      title: 'Read-Aloud Web Storybook',
      desc: 'Interactive audio book for carpet or tablet',
      href: `/units/${unitId}/textbook.html`,
      icon: 'fa-headphones',
      cls: 'amber',
    },
  ];

  const heroImg = getAssetUrl(lesson.card_image || lesson.hero_image || unitData.cover_image, unitId);

  const html = `
    <div class="ks1-shell" id="ks1-lesson-root">
      <!-- Calm Top Bar -->
      <nav class="ks1-topbar" aria-label="KS1 Lesson Navigation">
        <div class="ks1-nav-group">
          <button type="button" class="ks1-pill-btn" id="ks1-back-home">
            <i class="fa-solid fa-house" aria-hidden="true"></i> <span>KS1 Home</span>
          </button>
          <button type="button" class="ks1-pill-btn" id="ks1-open-timeline">
            <i class="fa-solid fa-timeline" aria-hidden="true"></i> <span>Story Timeline</span>
          </button>
          <button type="button" class="ks1-pill-btn" id="ks1-open-museum" style="background:#fffbeb;border-color:#d97706;color:#78350f;">
            <i class="fa-solid fa-landmark" style="color:#c2410c;" aria-hidden="true"></i> <span>Object Museum</span>
          </button>
        </div>
        <div class="ks1-nav-group">
          <button type="button" class="ks1-pill-btn ${isKs1SfxEnabled() ? '' : 'is-muted'}" id="ks1-sfx-toggle" aria-pressed="${isKs1SfxEnabled() ? 'true' : 'false'}" title="Turn gentle tap and chime sounds on or off">
            <i class="fa-solid ${isKs1SfxEnabled() ? 'fa-music' : 'fa-volume-xmark'}" ${isKs1SfxEnabled() ? 'style="color:#0f766e;"' : ''} aria-hidden="true"></i> <span>Sound FX: ${isKs1SfxEnabled() ? 'On' : 'Off'}</span>
          </button>
        </div>
      </nav>

      <!-- Lesson Switcher Strip -->
      <div class="ks1-lesson-strip" role="tablist" aria-label="Choose a Lesson">
        ${lessons
          .map(
            (l, i) => `
          <button type="button" class="ks1-lesson-tab ${i === currentIdx ? 'is-active' : ''}" data-ks1-jump="${i}" role="tab" aria-selected="${i === currentIdx ? 'true' : 'false'}">
            Lesson ${l.num || i + 1}
          </button>`,
          )
          .join('')}
      </div>

      <!-- Hero Carpet Launchpad -->
      <section class="ks1-hero">
        <div>
          <div class="ks1-badge-row">
            <span class="ks1-badge">${esc(unitData.year_group || 'Year 2')} History • Lesson ${esc(lesson.num || currentIdx + 1)} of ${lessons.length || 6}</span>
            <span class="ks1-badge teal">${esc(lesson.skill || 'Story Clue')}</span>
          </div>
          <h1>${esc(lesson.enquiryQuestion || lesson.title)}</h1>
          ${
            tn.learning_outcome
              ? `<div class="ks1-outcome-pill"><i class="fa-solid fa-star" style="color:#0f766e;" aria-hidden="true"></i> ${esc(tn.learning_outcome)}</div>`
              : ''
          }
          <p class="ks1-prologue">${esc(lesson.prologue || '')}</p>
          <div class="ks1-cta-row">
            <button type="button" class="ks1-carpet-btn" id="ks1-launch-carpet">
              <i class="fa-solid fa-play" aria-hidden="true"></i>
              <span>Launch Carpet Story Mode (40-min Lesson)</span>
            </button>
            ${
              showStepIntoBtn
                ? `<button type="button" class="ks1-pill-btn" id="ks1-launch-step-into" style="background:#fef3c7;border-color:#d97706;color:#78350f;">
                    <i class="fa-solid fa-location-dot" style="color:#c2410c;" aria-hidden="true"></i> <span>${esc(stepIntoLabel)}</span>
                  </button>`
                : ''
            }
            ${
              lesson.prologue_audio
                ? `<button type="button" class="ks1-audio-btn" data-ks1-audio="${esc(lesson.prologue_audio)}" data-idle-label="Hear Intro">
                    <i class="fa-solid fa-volume-high" aria-hidden="true"></i> <span>Hear Intro</span>
                  </button>`
                : ''
            }
          </div>
        </div>
        <div class="ks1-hero-img-box">
          <img src="${esc(heroImg)}" alt="${esc(lesson.title || '')}" data-action="open-modal" data-src="${esc(heroImg)}" data-caption="${esc(lesson.banner_caption || lesson.title || '')}" />
          <div class="ks1-caption">${esc(lesson.title || '')}</div>
        </div>
      </section>

      <!-- Collapsible Teacher Quick-Brief (Oak-aligned!) -->
      <details class="ks1-teacher-drawer">
        <summary>
          <span><i class="fa-solid fa-chalkboard-user" aria-hidden="true"></i> Teacher Quick-Brief: 40-Min Plan, Key Points &amp; Common Misconception</span>
          <span>Open / Close ▾</span>
        </summary>
        <div class="ks1-teacher-body">
          <div class="ks1-mini-card">
            <h3>3 Key Learning Points</h3>
            <ul style="margin:0;padding-left:18px;">
              ${keyPoints.map((pt) => `<li style="margin-bottom:5px;">${esc(pt)}</li>`).join('')}
            </ul>
            ${tn.teacher_tip ? `<div style="margin-top:8px;color:#0f766e;"><strong>Teacher Tip:</strong> ${esc(tn.teacher_tip)}</div>` : ''}
          </div>
          ${
            mis
              ? `<div class="ks1-mini-card" style="background:#fff7ed;border-color:#fdba74;">
                  <h3>Common Misconception</h3>
                  <div style="margin-bottom:6px;"><strong>Watch out for:</strong> ${esc(mis.myth)}</div>
                  <div><strong>Say instead:</strong> ${esc(mis.fix)}</div>
                </div>`
              : ''
          }
          <div class="ks1-mini-card" style="background:#f0fdfa;border-color:#99f6e4;">
            <h3>Look &amp; Remember (3 Oral Warm-Ups)</h3>
            ${doNow
              .map(
                (d, di) => `
              <details style="margin-bottom:5px;">
                <summary style="cursor:pointer;font-weight:600;color:#134e4a;">${di + 1}. ${esc(d.q)}</summary>
                <div style="color:#0f766e;padding:3px 0 3px 14px;">${esc(d.a)}</div>
              </details>`,
              )
              .join('')}
            ${tn.reassurance_script ? `<div style="margin-top:8px;padding-top:8px;border-top:1px dashed #14b8a6;font-size:0.84rem;color:#065f46;"><strong>Gentle Reassurance:</strong> “${esc(tn.reassurance_script)}”</div>` : ''}
          </div>
        </div>
      </details>

      <!-- Classroom Print & Slide Shelf -->
      <section class="ks1-section" aria-label="Classroom Downloads">
        <h2 class="ks1-section-title"><i class="fa-solid fa-folder-open" style="color:#c2410c;" aria-hidden="true"></i> Classroom Print &amp; Slide Shelf</h2>
        <div class="ks1-shelf-grid">
          ${resources
            .map(
              (r) => `
            <a class="ks1-shelf-card" href="${esc(r.href)}" target="_blank" rel="noopener" ${r.download ? 'download' : ''}>
              <div class="ks1-shelf-icon ${r.cls}"><i class="fa-solid ${r.icon}" aria-hidden="true"></i></div>
              <div><strong>${esc(r.title)}</strong><span>${esc(r.desc)}</span></div>
            </a>`,
            )
            .join('')}
        </div>
      </section>

      <!-- Today's Star Words -->
      ${
        Array.isArray(lesson.vocab) && lesson.vocab.length
          ? `<section class="ks1-section">
              <h2 class="ks1-section-title"><i class="fa-solid fa-star" style="color:#d97706;" aria-hidden="true"></i> Today’s Star Words</h2>
              <div class="ks1-vocab-grid">
                ${lesson.vocab
                  .map((v) => {
                    const g = glossaryMap.get(String(v.term || '').toLowerCase()) || v;
                    const vImg = g.image ? getAssetUrl(g.image, unitId) : '';
                    const vAudio = g.studio_audio || `/audio/vocab/${unitId}/vocab_${String(v.term || '').toLowerCase()}.mp3`;
                    return `
                  <div class="ks1-vocab-card">
                    ${vImg ? `<img src="${esc(vImg)}" alt="${esc(v.term)}" />` : ''}
                    <div style="flex:1;min-width:0;">
                      <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;">
                        <strong style="font-size:1.1rem;color:#7c2d12;">${esc(v.term)}</strong>
                        <button type="button" class="ks1-audio-btn small" data-ks1-audio="${esc(vAudio)}" data-idle-label="Hear">
                          <i class="fa-solid fa-volume-high" aria-hidden="true"></i> <span>Hear</span>
                        </button>
                      </div>
                      <div style="font-size:0.8rem;font-weight:700;color:#c2410c;">${esc(v.syllables || '')}</div>
                      <div style="font-size:0.88rem;color:#334155;line-height:1.38;margin-top:3px;">${esc(v.definition || '')}</div>
                    </div>
                  </div>`;
                  })
                  .join('')}
              </div>
            </section>`
          : ''
      }

      <!-- 4 Story Beats -->
      <section class="ks1-section">
        <h2 class="ks1-section-title"><i class="fa-solid fa-book-open-reader" style="color:#c2410c;" aria-hidden="true"></i> Our 4 Story Parts</h2>
        ${(lesson.narrative_blocks || [])
          .map((b, bi) => {
            const bImg = getAssetUrl(b.image, unitId);
            const bAudio = b.studio_audio || `/audio/lessons/${unitId}/${lid}_b${bi + 1}.mp3`;
            return `
          <article class="ks1-beat-card ${bi % 2 === 1 ? 'is-reversed' : ''}">
            <div class="ks1-beat-media">
              <img src="${esc(bImg)}" alt="${esc(b.image_alt || b.title)}" data-action="open-modal" data-src="${esc(bImg)}" data-caption="${esc(b.caption || b.title)}" />
              ${b.caption ? `<div class="ks1-caption">${esc(b.caption)}</div>` : ''}
            </div>
            <div>
              <div class="ks1-beat-hdr">
                <h3>${bi + 1}. ${esc(b.title)}</h3>
                <button type="button" class="ks1-audio-btn small" data-ks1-audio="${esc(bAudio)}" data-idle-label="Read Aloud">
                  <i class="fa-solid fa-volume-high" aria-hidden="true"></i> <span>Read Aloud</span>
                </button>
              </div>
              <p class="ks1-beat-text">${formatStarWords(b.text || b.content || '')}</p>
              ${b.talk_prompt ? `<div class="ks1-talk-box"><strong>Talk Together:</strong> ${esc(b.talk_prompt)}</div>` : ''}
            </div>
          </article>`;
          })
          .join('')}
      </section>

      <!-- 2 Real Museum Clues -->
      <section class="ks1-section">
        <h2 class="ks1-section-title"><i class="fa-solid fa-magnifying-glass" style="color:#0f766e;" aria-hidden="true"></i> Real Museum Clues</h2>
        <div class="ks1-clues-grid">
          ${(lesson.sources || [])
            .map((s) => {
              const sImg = getAssetUrl(s.image || s.src, unitId);
              const sBadge = translateKs1SourceBadge(s.question_badge);
              const sAudio = s.studio_audio || `/audio/sources/${unitId}/${lid}_s${s.letter}.mp3`;
              const cleanNote = String(s.source_context || '').replace(/^[^:]+:\s*/, (m) => m);
              return `
            <article class="ks1-clue-card">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                <span class="ks1-badge teal">Clue ${esc(s.letter)} • ${esc(sBadge)}</span>
                <button type="button" class="ks1-audio-btn small" data-ks1-audio="${esc(sAudio)}" data-idle-label="Hear Clue">
                  <i class="fa-solid fa-volume-high" aria-hidden="true"></i> <span>Hear Clue</span>
                </button>
              </div>
              <h3 style="margin:0;font-size:1.12rem;color:#0f172a;">${esc(s.title)}</h3>
              <div class="ks1-clue-img-wrap">
                <img src="${esc(sImg)}" alt="${esc(s.image_alt || s.title)}" data-action="open-modal" data-src="${esc(sImg)}" data-caption="${esc(s.caption || s.title)}" />
                ${s.caption ? `<div class="ks1-caption">${esc(s.caption)}</div>` : ''}
              </div>
              <p style="margin:0;font-size:0.98rem;font-weight:600;color:#1e293b;line-height:1.48;">${esc(s.question)}</p>
              <details class="ks1-clue-details">
                <summary>Show Clue Answer &amp; Class Discussion</summary>
                <div>
                  <p style="margin:0 0 6px 0;"><strong>Answer:</strong> ${esc(s.model_answer || '')}</p>
                  ${cleanNote ? `<p style="margin:0;font-size:0.86rem;color:#334155;">${esc(cleanNote)}</p>` : ''}
                </div>
              </details>
            </article>`;
            })
            .join('')}
        </div>
      </section>

      ${
        lessonMuseumObj
          ? `<!-- Quiet KS1 Object Museum Bridge -->
      <section class="ks1-section" aria-label="Object Museum Spotlight">
        <div class="ks1-mini-card" style="background:#fffbeb;border:2px solid #d97706;border-radius:18px;padding:16px 18px;display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;">
          <div style="display:flex;align-items:center;gap:14px;min-width:240px;flex:1;">
            <img src="${esc(getAssetUrl(lessonMuseumObj.image, unitId))}" alt="${esc(lessonMuseumObj.alt || lessonMuseumObj.title)}" style="width:76px;height:76px;object-fit:contain;border-radius:12px;background:#ffffff;border:1.5px solid #e2d6c3;padding:4px;flex-shrink:0;" />
            <div style="min-width:0;">
              <div style="font-size:0.78rem;font-weight:700;color:#c2410c;margin-bottom:2px;">From Our Object Museum &middot; ${esc(lessonMuseumObj.date)}</div>
              <strong style="display:block;font-size:1.08rem;color:#7c2d12;line-height:1.25;">${esc(lessonMuseumObj.title)}</strong>
              <span style="display:block;font-size:0.88rem;color:#334155;margin-top:3px;line-height:1.4;">${esc(lessonMuseumObj.hook)}</span>
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="ks1-audio-btn" id="ks1-inspect-museum-obj" data-obj-id="${esc(lessonMuseumObj.id)}" style="background:#0f766e;">
              <i class="fa-solid fa-headphones" aria-hidden="true"></i> <span>Look Closer &amp; Listen</span>
            </button>
            <button type="button" class="ks1-pill-btn" id="ks1-open-unit-museum">
              <i class="fa-solid fa-landmark" aria-hidden="true"></i> <span>All 4 Objects</span>
            </button>
          </div>
        </div>
      </section>`
          : ''
      }

      <!-- Practical Drama & Glue-In Table Time -->
      <section class="ks1-section">
        <div class="ks1-mini-card" style="background:#ecfdf5;border:2px solid #10b981;border-radius:18px;padding:18px;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:10px;">
            <h2 class="ks1-section-title" style="margin:0;color:#065f46;"><i class="fa-solid fa-hands-holding-circle" aria-hidden="true"></i> Table &amp; Drama Time</h2>
            <button type="button" class="ks1-audio-btn small" data-ks1-audio="/audio/lessons/${esc(unitId)}/${esc(lid)}_task.mp3" data-idle-label="Hear Instructions">
              <i class="fa-solid fa-volume-high" aria-hidden="true"></i> <span>Hear Instructions</span>
            </button>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;">
            <div class="ks1-mini-card">
              <h3>Drama / Practical Routine</h3>
              <p style="margin:0;">${esc(kp.drama_activity || '')}</p>
            </div>
            <div class="ks1-mini-card">
              <h3>Glue-In Sheet: ${esc(kp.glue_in_family || '')}</h3>
              <p style="margin:0;">${esc(kp.glue_in_prompt || '')}</p>
            </div>
            ${
              Array.isArray(kp.floorbook_prompts) && kp.floorbook_prompts.length
                ? `<div class="ks1-mini-card">
                    <h3>Floorbook Talking Prompts</h3>
                    <ul style="margin:0;padding-left:18px;">${kp.floorbook_prompts.map((fp) => `<li>${esc(fp)}</li>`).join('')}</ul>
                  </div>`
                : ''
            }
          </div>
        </div>
      </section>

      <!-- People Who Shaped the Story -->
      ${
        people.length
          ? `<section class="ks1-section">
              <h2 class="ks1-section-title"><i class="fa-solid fa-users" style="color:#7c2d12;" aria-hidden="true"></i> People Who Shaped the Story</h2>
              <div class="ks1-people-grid">
                ${people
                  .map((p) => {
                    const pImg = p.image ? getAssetUrl(p.image, unitId) : '';
                    const pAudio = p.studio_audio || `/audio/people/${unitId}/person_${p.id}.mp3`;
                    return `
                  <article class="ks1-person-card">
                    <div class="ks1-person-top">
                      ${pImg ? `<img src="${esc(pImg)}" alt="${esc(p.name)}" />` : ''}
                      <div style="min-width:0;">
                        <strong style="font-size:1rem;color:#7c2d12;display:block;line-height:1.25;">${esc(p.name)}</strong>
                        <span style="font-size:0.8rem;font-weight:700;color:#0f766e;display:block;">${esc(p.role)}</span>
                        <span style="font-size:0.76rem;color:#64748b;">${esc(p.dates || '')}</span>
                      </div>
                    </div>
                    <p style="margin:0;font-size:0.86rem;line-height:1.42;color:#334155;">${esc(p.summary)}</p>
                    <div style="font-size:0.82rem;background:#fffbeb;border-radius:8px;padding:6px 9px;color:#78350f;"><strong>Cool Clue:</strong> ${esc(p.cool_clue)}</div>
                    <button type="button" class="ks1-audio-btn small" style="align-self:flex-start;" data-ks1-audio="${esc(pAudio)}" data-idle-label="Hear Story">
                      <i class="fa-solid fa-volume-high" aria-hidden="true"></i> <span>Hear Story</span>
                    </button>
                  </article>`;
                  })
                  .join('')}
              </div>
            </section>`
          : ''
      }

      <!-- Audio-Enabled Quick Picture Check (Quiz) -->
      ${
        quiz.length
          ? `<section class="ks1-section" id="ks1-quiz-section">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:12px;">
                <h2 class="ks1-section-title" style="margin:0;"><i class="fa-solid fa-circle-check" style="color:#0f766e;" aria-hidden="true"></i> Quick Picture Check (${quiz.length} Questions)</h2>
                <div style="display:flex;align-items:center;gap:8px;">
                  <span class="ks1-badge amber" id="ks1-quiz-score">Score: 0 / ${quiz.length}</span>
                  <button type="button" class="ks1-pill-btn" id="ks1-quiz-reset" style="min-height:38px;font-size:0.84rem;">Try Again</button>
                </div>
              </div>
              ${quiz
                .map((q, qi) => {
                  const qAudio = q.audio || `/audio/quiz/${unitId}/${lid}_q${qi + 1}.mp3`;
                  return `
                <div class="ks1-quiz-card" data-qi="${qi}" data-correct="${Number(q.correct || 0)}">
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
                    <strong style="font-size:1.05rem;color:#0f172a;">${qi + 1}. ${esc(q.question || q.q)}</strong>
                    <button type="button" class="ks1-audio-btn small" data-ks1-audio="${esc(qAudio)}" data-idle-label="Hear Q${qi + 1}">
                      <i class="fa-solid fa-volume-high" aria-hidden="true"></i> <span>Hear Q${qi + 1}</span>
                    </button>
                  </div>
                  <div class="ks1-quiz-opts">
                    ${(q.options || [])
                      .map(
                        (opt, oi) => `
                      <button type="button" class="ks1-quiz-opt" data-opt="${oi}">${esc(opt)}</button>`,
                      )
                      .join('')}
                  </div>
                  <div class="ks1-quiz-fb" id="ks1-qfb-${qi}" style="display:none;" data-exp="${esc(q.explanation || '')}"></div>
                </div>`;
                })
                .join('')}
            </section>`
          : ''
      }

      <!-- Bottom Prev / Next Lesson -->
      <div class="ks1-bottom-nav">
        ${
          currentIdx > 0
            ? `<button type="button" class="ks1-pill-btn" data-ks1-jump="${currentIdx - 1}"><i class="fa-solid fa-arrow-left" aria-hidden="true"></i> Previous Lesson</button>`
            : '<span></span>'
        }
        ${
          currentIdx < lessons.length - 1
            ? `<button type="button" class="ks1-carpet-btn" style="min-height:48px;font-size:0.96rem;" data-ks1-jump="${currentIdx + 1}">Next Lesson <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></button>`
            : `<button type="button" class="ks1-carpet-btn" style="min-height:48px;font-size:0.96rem;background:#0f766e;" id="ks1-finish-home">Back to KS1 Home <i class="fa-solid fa-house" aria-hidden="true"></i></button>`
        }
      </div>
    </div>
  `;

  contentArea.innerHTML = html;

  const root = document.getElementById('ks1-lesson-root');
  if (!root) return;

  // Navigation handlers
  const goHome = () => {
    stopKs1LessonAudio();
    if (typeof window.returnToDashboard === 'function') window.returnToDashboard();
  };
  root.querySelector('#ks1-back-home')?.addEventListener('click', goHome);
  root.querySelector('#ks1-finish-home')?.addEventListener('click', goHome);
  root.querySelector('#ks1-open-timeline')?.addEventListener('click', () => {
    stopKs1LessonAudio();
    if (typeof window.switchView === 'function') window.switchView('timeline', unitId);
  });
  root.querySelector('#ks1-open-museum')?.addEventListener('click', () => {
    playKs1Tap();
    stopKs1LessonAudio();
    if (typeof window.switchView === 'function') window.switchView('museum', unitId);
  });
  root.querySelector('#ks1-open-unit-museum')?.addEventListener('click', () => {
    playKs1Tap();
    stopKs1LessonAudio();
    if (typeof window.switchView === 'function') window.switchView('museum', unitId);
  });
  root.querySelector('#ks1-inspect-museum-obj')?.addEventListener('click', (e) => {
    playKs1Tap();
    stopKs1LessonAudio();
    const objId = e.currentTarget.getAttribute('data-obj-id');
    if (objId && typeof window.hhOpenMuseumExhibit === 'function') {
      window.hhOpenMuseumExhibit({ exhibitId: objId, unitId, autoPlayAudio: true });
    }
  });
  root.querySelector('#ks1-launch-carpet')?.addEventListener('click', () => {
    playKs1Tap();
    stopKs1LessonAudio();
    openKs1CarpetPresenter(unitId, currentIdx);
  });
  root.querySelector('#ks1-launch-step-into')?.addEventListener('click', () => {
    playKs1Tap();
    stopKs1LessonAudio();
    if (showStepIntoBtn && stepIntoPlace && typeof window.hhOpenStepInto === 'function') {
      window.hhOpenStepInto(stepIntoPlace.id, {
        standIdx: stepIntoStandIdx,
        backLabel: 'Back to Lesson',
        ks1Only: true,
      });
    }
  });
  root.querySelector('#ks1-sfx-toggle')?.addEventListener('click', (e) => {
    const btn = e.currentTarget;
    const on = toggleKs1Sfx();
    btn.classList.toggle('is-muted', !on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.innerHTML = `<i class="fa-solid ${on ? 'fa-music' : 'fa-volume-xmark'}" ${on ? 'style="color:#0f766e;"' : ''} aria-hidden="true"></i> <span>Sound FX: ${on ? 'On' : 'Off'}</span>`;
    if (on) playKs1Tap();
  });

  // Jump between lessons 1..6 cleanly
  root.querySelectorAll('[data-ks1-jump]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playKs1Tap();
      const nextIdx = Number(btn.getAttribute('data-ks1-jump'));
      stopKs1LessonAudio();
      if (typeof window.loadLesson === 'function') {
        window.loadLesson(nextIdx);
      } else if (lessons[nextIdx]) {
        window.currentLessonIndex = nextIdx;
        renderKs1Lesson(lessons[nextIdx], unitData, unitId);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  // Single-channel HTML5 MP3 audio buttons (ZERO window.speechSynthesis!)
  root.querySelectorAll('[data-ks1-audio]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playKs1Clip(btn.getAttribute('data-ks1-audio'), btn);
    });
  });

  // Interactive Quiz Engine
  let score = 0;
  let wrongStreak = 0;
  const answered = new Set();
  const scoreEl = root.querySelector('#ks1-quiz-score');
  const updateScore = () => {
    if (scoreEl) scoreEl.textContent = `Score: ${score} / ${quiz.length}`;
  };

  root.querySelectorAll('.ks1-quiz-card').forEach((card) => {
    const qi = Number(card.getAttribute('data-qi'));
    const correctIdx = Number(card.getAttribute('data-correct'));
    const fb = card.querySelector(`#ks1-qfb-${qi}`);
    const exp = fb?.getAttribute('data-exp') || '';
    card.querySelectorAll('.ks1-quiz-opt').forEach((optBtn) => {
      optBtn.addEventListener('click', () => {
        if (answered.has(qi)) return;
        const chosen = Number(optBtn.getAttribute('data-opt'));
        answered.add(qi);
        card.querySelectorAll('.ks1-quiz-opt').forEach((b) => {
          b.disabled = true;
          if (Number(b.getAttribute('data-opt')) === correctIdx) {
            b.classList.add('is-correct');
          }
        });
        if (chosen === correctIdx) {
          score++;
          wrongStreak = 0;
          playKs1Correct();
          if (fb) {
            fb.className = 'ks1-quiz-fb good';
            fb.textContent = `Well done! ${exp}`;
            fb.style.display = 'block';
          }
          if (answered.size === quiz.length) {
            setTimeout(() => playKs1Complete(), 380);
          }
        } else {
          wrongStreak++;
          playKs1SoftFail(wrongStreak);
          optBtn.classList.add('is-wrong');
          if (fb) {
            fb.className = 'ks1-quiz-fb try-again';
            fb.textContent = `Good try! ${exp}`;
            fb.style.display = 'block';
          }
        }
        updateScore();
      });
    });
  });

  root.querySelector('#ks1-quiz-reset')?.addEventListener('click', () => {
    playKs1Tap();
    score = 0;
    wrongStreak = 0;
    answered.clear();
    updateScore();
    root.querySelectorAll('.ks1-quiz-opt').forEach((b) => {
      b.disabled = false;
      b.classList.remove('is-correct', 'is-wrong');
    });
    root.querySelectorAll('.ks1-quiz-fb').forEach((fb) => {
      fb.style.display = 'none';
    });
  });
}
