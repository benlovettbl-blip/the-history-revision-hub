/**
 * Pupil & Teacher Viral Share Links, Question Deep-Links & Schools Bridge
 * Zero-login, zero-PII clean URL sharing across WhatsApp, iMessage, Discord, Reddit, Teams & Classroom.
 */

import { SITE_ORIGIN, getCleanPathForLesson, getCleanPathForUnit } from '../data/seo_routes.js';
import { state } from '../state.js';

function getActiveLessonContext(
  explicitUnitId = null,
  explicitLessonIndex = null,
  explicitUnitData = null,
) {
  const unitId =
    explicitUnitId ||
    state.selectedUnitId ||
    (typeof window !== 'undefined' &&
      ((window.appStore && window.appStore.state && window.appStore.state.selectedUnitId) ||
        window.currentUnitId ||
        (window.state && window.state.selectedUnitId))) ||
    '';

  const dbEntry =
    (unitId && state.db && state.db[unitId]) ||
    (unitId && typeof window !== 'undefined' && window.db && window.db[unitId]) ||
    null;
  const dbUnitData =
    dbEntry && !dbEntry._isIndexStub ? dbEntry.data || (dbEntry.lessons ? dbEntry : null) : null;

  const activeUnitMatches =
    !unitId ||
    state.selectedUnitId === unitId ||
    (state.activeUnitData && state.activeUnitData.id === unitId);

  const unitData =
    explicitUnitData ||
    dbUnitData ||
    (activeUnitMatches && state.activeUnitData) ||
    (activeUnitMatches &&
      typeof window !== 'undefined' &&
      ((window.appStore && window.appStore.state && window.appStore.state.activeUnitData) ||
        window.currentUnitData)) ||
    (typeof window !== 'undefined' && typeof window.getUnitData === 'function'
      ? window.getUnitData(unitId)
      : null) ||
    {};

  const lessons = unitData.lessons || unitData.subtopics || [];
  const lessonIndex =
    typeof explicitLessonIndex === 'number' && explicitLessonIndex >= 0
      ? explicitLessonIndex
      : typeof window !== 'undefined' && typeof window.currentLessonIndex === 'number'
        ? window.currentLessonIndex
        : 0;

  const lesson = lessons[lessonIndex] || null;
  const cleanTitle = String(lesson?.title || unitData?.title || 'History Revision')
    .replace(/^(?:Enquiry|Lesson)\s*\d+:\s*/i, '')
    .trim();

  return { unitId, unitData, lessons, lessonIndex, lesson, cleanTitle };
}

export function buildPublicShareUrl({
  unitId = null,
  lessonIndex = null,
  unitData = null,
  questionNum = null,
  examQuestionNum = null,
  stageNum = null,
  taskNum = null,
  section = null,
  tab = null,
} = {}) {
  const ctx = getActiveLessonContext(unitId, lessonIndex, unitData);
  const isLocal =
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
  const origin = isLocal ? window.location.origin : SITE_ORIGIN;

  let cleanPath = null;
  if (ctx.unitId && ctx.lesson) {
    cleanPath = getCleanPathForLesson(ctx.unitId, ctx.lesson, ctx.lessonIndex, ctx.lessons);
  }
  if (!cleanPath && ctx.unitId) {
    cleanPath = getCleanPathForUnit(ctx.unitId);
  }

  let urlObj;
  if (cleanPath) {
    urlObj = new URL(cleanPath, origin);
  } else if (typeof window !== 'undefined') {
    urlObj = new URL(window.location.pathname + window.location.search, origin);
    ['s', 'access', 'staff', 'teacher', 'passkey', 'preview', 'portal'].forEach((p) =>
      urlObj.searchParams.delete(p),
    );
  } else {
    urlObj = new URL('/', SITE_ORIGIN);
  }

  if (stageNum && Number(stageNum) > 0) {
    urlObj.searchParams.set('stage', String(Number(stageNum)));
  } else if (examQuestionNum && Number(examQuestionNum) > 0) {
    urlObj.searchParams.set('eq', String(Number(examQuestionNum)));
  } else if (taskNum && Number(taskNum) > 0) {
    urlObj.searchParams.set('task', String(Number(taskNum)));
  } else if (questionNum && Number(questionNum) > 0) {
    urlObj.searchParams.set('q', String(Number(questionNum)));
  }
  if (section) {
    urlObj.searchParams.set('section', String(section));
  }
  if (tab) {
    urlObj.searchParams.set('tab', String(tab));
  }
  return urlObj.toString();
}

export function normalizeResearchLabSlug(rawLab = '') {
  const s = String(rawLab || '').trim().toLowerCase();
  if (s === 'hcut' || s === 'historians-cut' || s === 'historians_cut') {
    return 'historians-cut';
  }
  if (
    s === 'xarch' ||
    s === 'cross-archive' ||
    s === 'cross_archive' ||
    s === 'cross-archive-explorer'
  ) {
    return 'cross-archive';
  }
  return 'evidence-audit';
}

export function buildResearchLabShareUrl(lab = 'evidence-audit', caseId = '') {
  const isLocal =
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
  const origin = isLocal ? window.location.origin : SITE_ORIGIN;
  const normLab = normalizeResearchLabSlug(lab);
  const urlObj = new URL(`/research-labs/${normLab}/`, origin);
  if (caseId) {
    urlObj.searchParams.set('case', String(caseId));
  }
  return urlObj.toString();
}

export function buildCurrentPageShareUrl() {
  if (typeof window === 'undefined') return SITE_ORIGIN;
  const current = new URL(window.location.href);
  const isLocal = current.hostname === 'localhost' || current.hostname === '127.0.0.1';
  const isHubHost =
    current.hostname === 'historyrevisionhub.co.uk' ||
    current.hostname.endsWith('.historyrevisionhub.co.uk');
  const baseOrigin = isLocal || isHubHost ? current.origin : SITE_ORIGIN;
  const shareUrl = new URL(current.pathname + current.search + current.hash, baseOrigin);
  ['s', 'access', 'staff', 'teacher', 'passkey', 'preview', 'portal', '_v'].forEach((p) =>
    shareUrl.searchParams.delete(p),
  );
  return shareUrl.toString();
}

export function showShareToast(message) {
  if (typeof document === 'undefined') return;
  const supportsPopover =
    typeof HTMLElement !== 'undefined' && 'showPopover' in HTMLElement.prototype;
  let toast = document.getElementById('hh-share-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'hh-share-toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    if (supportsPopover) {
      toast.setAttribute('popover', 'manual');
    }
    toast.style.cssText =
      'position:fixed;inset:auto 22px 22px auto;margin:0;z-index:99999;background:#0f172a;color:#f8fafc;border:1.5px solid #10b981;border-radius:10px;padding:11px 16px;font-family:Inter,system-ui,sans-serif;font-size:0.86rem;font-weight:700;box-shadow:0 12px 28px rgba(15,23,42,0.38);display:flex;align-items:center;gap:9px;max-width:min(420px,calc(100vw - 32px));transform:translateY(14px);opacity:0;transition:opacity 0.2s ease,transform 0.2s ease;pointer-events:none;';
  }

  if (supportsPopover) {
    if (!toast.parentElement || toast.parentElement !== document.body) {
      document.body.appendChild(toast);
    }
  } else {
    const openDialog = document.querySelector('dialog[open]');
    const targetParent = openDialog || document.body;
    if (toast.parentElement !== targetParent) {
      targetParent.appendChild(toast);
    }
  }

  toast.innerHTML = `<i class="fa-solid fa-circle-check" style="color:#34d399;font-size:1rem;flex-shrink:0;"></i><span>${message}</span>`;

  if (supportsPopover) {
    try {
      toast.hidePopover();
    } catch (_) {}
    try {
      toast.showPopover();
    } catch (_) {}
  }

  clearTimeout(window.__hhShareToastHidePopoverTimer);
  requestAnimationFrame(() => {
    toast.style.opacity = '1';
    toast.style.transform = 'translateY(0)';
  });
  clearTimeout(window.__hhShareToastTimer);
  window.__hhShareToastTimer = setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(14px)';
    if (supportsPopover) {
      window.__hhShareToastHidePopoverTimer = setTimeout(() => {
        try {
          toast.hidePopover();
        } catch (_) {}
      }, 220);
    }
  }, 2800);
}

function flashShareButtonFeedback(btnEl, copiedLabel = 'Copied!') {
  if (!btnEl || btnEl.dataset.flashActive === '1') return;
  btnEl.dataset.flashActive = '1';
  const prevHtml = btnEl.innerHTML;
  const isIconOnly = btnEl.dataset.iconOnly === '1' || !btnEl.querySelector('span');
  btnEl.classList.add('is-copied');
  btnEl.innerHTML = isIconOnly
    ? `<i class="fa-solid fa-check" style="color:#10b981;"></i>`
    : `<i class="fa-solid fa-check" style="color:#10b981;"></i> <span>${copiedLabel}</span>`;
  setTimeout(() => {
    btnEl.innerHTML = prevHtml;
    btnEl.classList.remove('is-copied');
    delete btnEl.dataset.flashActive;
  }, 1900);
}

function copyExecFallback(text) {
  if (typeof document === 'undefined') return false;
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;left:-9999px;top:-9999px;opacity:0;';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    return true;
  } catch (e) {
    return false;
  }
}

async function copyTextSafe(text) {
  if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (e) {
      return copyExecFallback(text);
    }
  }
  return copyExecFallback(text);
}

export async function triggerShareOrCopy({ title, text, url, btnEl, toastMsg, copiedBtnLabel }) {
  const isCoarsePointer =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(pointer: coarse)').matches;

  if (isCoarsePointer && typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({ title, text, url });
      return url;
    } catch (err) {
      if (err && err.name === 'AbortError') return url;
    }
  }

  const payload = text ? `${text}\n${url}` : url;
  await copyTextSafe(payload);
  flashShareButtonFeedback(btnEl, copiedBtnLabel || 'Copied!');
  showShareToast(toastMsg || 'Clean lesson link copied to clipboard!');
  return url;
}

export function shareResearchLabCase({
  lab = 'evidence-audit',
  caseId = '',
  title = '',
  btnEl = null,
} = {}) {
  const normLab = normalizeResearchLabSlug(lab);
  const labTitle =
    normLab === 'historians-cut'
      ? "The Historian's Cut"
      : normLab === 'cross-archive'
        ? 'Cross-Archive Explorer'
        : 'Evidence Audit';
  const url = buildResearchLabShareUrl(normLab, caseId);
  const shareTitle = title
    ? `${title} — ${labTitle} | The History Revision Hub`
    : `${labTitle} | The History Revision Hub`;
  return triggerShareOrCopy({
    title: shareTitle,
    text: '',
    url,
    btnEl,
    copiedBtnLabel: 'Copied!',
    toastMsg:
      'Direct link to this Research Lab task copied — ready for Google Classroom, Teams, or WhatsApp!',
  });
}

export function shareCurrentPage(btnEl = null) {
  const url = buildCurrentPageShareUrl();
  const title =
    (typeof document !== 'undefined' && document.title) || 'The History Revision Hub';
  return triggerShareOrCopy({
    title,
    text: '',
    url,
    btnEl,
    copiedBtnLabel: 'Copied!',
    toastMsg: 'Direct link copied — ready for Google Classroom, Teams, or WhatsApp!',
  });
}

export function shareHubLesson(btnEl, explicitUnitId = null, explicitLessonIndex = null) {
  const ctx = getActiveLessonContext(explicitUnitId, explicitLessonIndex);
  const url = buildPublicShareUrl({ unitId: ctx.unitId, lessonIndex: ctx.lessonIndex });
  return triggerShareOrCopy({
    title: `${ctx.cleanTitle} | The History Revision Hub`,
    text: '',
    url,
    btnEl,
    copiedBtnLabel: 'Link Copied!',
    toastMsg: 'Clean lesson link copied — ready for Google Classroom, Teams, or WhatsApp!',
  });
}

export function shareHubQuestion(btnEl) {
  const ctx = getActiveLessonContext();
  let qNum = 1;
  if (btnEl && typeof document !== 'undefined') {
    const strip = btnEl.closest('details.wb-question-strip');
    if (strip) {
      const allStrips = Array.from(document.querySelectorAll('details.wb-question-strip'));
      const foundIdx = allStrips.indexOf(strip);
      if (foundIdx >= 0) qNum = foundIdx + 1;
    }
  }
  const url = buildPublicShareUrl({
    unitId: ctx.unitId,
    lessonIndex: ctx.lessonIndex,
    questionNum: qNum,
  });
  return triggerShareOrCopy({
    title: `Question ${qNum} & Model Answer — ${ctx.cleanTitle}`,
    text: '',
    url,
    btnEl,
    copiedBtnLabel: `Q${qNum} Copied!`,
    toastMsg: `Direct link to Question ${qNum} & Model Answer copied!`,
  });
}

export function shareHubExamQuestion({
  btnEl = null,
  unitId = null,
  lessonIndex = null,
  questionNum = 1,
  questionText = '',
  marks = '',
} = {}) {
  const ctx = getActiveLessonContext(unitId, lessonIndex);
  const safeQNum = Math.max(1, Number(questionNum) || 1);
  const url = buildPublicShareUrl({
    unitId: ctx.unitId,
    lessonIndex: ctx.lessonIndex,
    examQuestionNum: safeQNum,
  });
  const marksTag = marks ? `[${marks} Marks] ` : '';
  const snippet = questionText
    ? `${marksTag}${String(questionText).replace(/<[^>]+>/g, '').trim()}`
    : `GCSE Exam Question ${safeQNum} & Grade 9 Model Answer — ${ctx.cleanTitle}`;
  return triggerShareOrCopy({
    title: `${marksTag}${ctx.cleanTitle} | GCSE Exam Trainer`,
    text: `🎯 Practise this GCSE History question + Grade 9 Model Answer:\n"${snippet}"`,
    url,
    btnEl,
    copiedBtnLabel: 'Shared!',
    toastMsg: 'Direct link to this Exam Question & Grade 9 Answer copied!',
  });
}

export function shareHubChallengeScore(btnEl, mode = 'quiz', score = 0, total = 5) {
  const ctx = getActiveLessonContext();
  const url = buildPublicShareUrl({ unitId: ctx.unitId, lessonIndex: ctx.lessonIndex });
  const pct = total > 0 ? Math.round((score / total) * 100) : 100;
  const challengeText =
    mode === 'vocab'
      ? `⚡ I just mastered all key vocabulary on "${ctx.cleanTitle}" — test yourself here:`
      : mode === 'cloze'
        ? `⚡ I completed the Gap Fill on "${ctx.cleanTitle}" with 100% accuracy — try it here:`
        : `🏆 I scored ${score}/${total} (${pct}%) on "${ctx.cleanTitle}" — can you beat my score?`;

  return triggerShareOrCopy({
    title: `${ctx.cleanTitle} | History Challenge`,
    text: challengeText,
    url,
    btnEl,
    copiedBtnLabel: 'Challenge Copied!',
    toastMsg: 'Challenge & link copied — paste it into your group chat to test a friend!',
  });
}

export function runPendingQuestionDeepLink() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  try {
    const cleanUrl = new URL(window.location.href);
    const params = cleanUrl.searchParams;
    const sectionRaw = (params.get('section') || '').toLowerCase();
    const tabRaw = (params.get('tab') || '').toLowerCase();
    const taskRaw = params.get('task');
    const qRaw = params.get('eq') || params.get('q');

    const highlightTarget = (el, color = '#f59e0b', rgb = '245, 158, 11') => {
      if (!el) return;
      if (el.tagName === 'DETAILS') el.open = true;
      const parentDetails = el.closest && el.closest('details');
      if (parentDetails) parentDetails.open = true;
      setTimeout(() => {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        const prevOutline = el.style.boxShadow;
        el.style.transition = 'box-shadow 0.35s ease';
        el.style.boxShadow = `0 0 0 3px ${color}, 0 10px 26px rgba(${rgb}, 0.25)`;
        setTimeout(() => {
          el.style.boxShadow = prevOutline || '';
        }, 2800);
      }, 150);
    };

    let handled = false;

    if (sectionRaw === 'story' || tabRaw === 'story') {
      const activeUnit =
        state.selectedUnitId ||
        (typeof window !== 'undefined' && window.currentUnitId) ||
        '';
      const activeLesson =
        (typeof window !== 'undefined' && (window.currentLessonId ?? window.currentLessonIndex)) ?? 0;
      setTimeout(() => {
        if (typeof window.openLessonInfographicModal === 'function') {
          window.openLessonInfographicModal(activeLesson, activeUnit);
        } else {
          import('../infographic_viewer.js')
            .then((m) => m.openLessonInfographicModal?.(activeLesson, activeUnit))
            .catch(() => {});
        }
      }, 220);
      handled = true;
    } else if (sectionRaw === 'consolidate') {
      const masthead =
        document.querySelector('[id^="station-masthead-"]') ||
        document.querySelector('.consolidate-station-card');
      if (masthead) {
        if (tabRaw && typeof window.switchConsolidateTab === 'function') {
          const idMatch = String(masthead.id || '').match(/^station-masthead-(.+)$/);
          const lessonId = idMatch ? idMatch[1] : null;
          if (lessonId) {
            try {
              window.switchConsolidateTab(lessonId, tabRaw);
            } catch (_) {}
          }
        }
        highlightTarget(masthead.closest('.consolidate-station-card') || masthead, '#2563eb', '37, 99, 235');
        handled = true;
      }
    } else if (taskRaw) {
      const tNum = parseInt(taskRaw, 10);
      if (!isNaN(tNum) && tNum >= 1) {
        const taskCards = Array.from(
          document.querySelectorAll('.extended-writing-task-card, .task-box'),
        );
        const fallbackCards =
          taskCards.length > 0
            ? taskCards
            : Array.from(document.querySelectorAll('.met-question-card, details.wb-question-strip'));
        const targetTask = fallbackCards[tNum - 1] || fallbackCards[0];
        if (targetTask) {
          highlightTarget(targetTask);
          handled = true;
        }
      }
    } else if (qRaw) {
      const qNum = parseInt(qRaw, 10);
      if (!isNaN(qNum) && qNum >= 1) {
        const examCards = Array.from(
          document.querySelectorAll('.met-question-card, #ocr-exam-practice-station details'),
        );
        const allStrips =
          examCards.length > 0
            ? examCards
            : Array.from(document.querySelectorAll('details.wb-question-strip'));
        const targetStrip = allStrips[qNum - 1] || allStrips[0];
        if (targetStrip) {
          highlightTarget(targetStrip);
          handled = true;
        }
      }
    }

    if (handled) {
      ['section', 'tab', 'task', 'eq', 'q'].forEach((k) => cleanUrl.searchParams.delete(k));
      try {
        window.history.replaceState(window.history.state || {}, '', cleanUrl);
      } catch (_) {}
    }
  } catch (e) {}
}

export function initShareUtilsGlobals() {
  if (typeof window !== 'undefined') {
    window.shareHubLesson = shareHubLesson;
    window.shareHubQuestion = shareHubQuestion;
    window.shareHubExamQuestion = shareHubExamQuestion;
    window.shareHubChallengeScore = shareHubChallengeScore;
    window.runPendingQuestionDeepLink = runPendingQuestionDeepLink;
    window.shareResearchLabCase = shareResearchLabCase;
    window.shareCurrentPage = shareCurrentPage;
    window.buildResearchLabShareUrl = buildResearchLabShareUrl;
    window.showShareToast = showShareToast;
  }
}

export function renderTopShareLessonBtnHTML(unitId, lessonIndex) {
  initShareUtilsGlobals();
  return `<button type="button" class="btn-quiet-copy-link no-print" onclick="window.shareHubLesson && window.shareHubLesson(this, '${unitId}', ${lessonIndex})" style="padding: 6px 9px; font-size: 0.82rem; background: #f8fafc; color: #475569; border: 1px solid #cbd5e1; border-radius: 6px; display: inline-flex; align-items: center; justify-content: center; gap: 5px; cursor: pointer; line-height: 1;" title="Copy clean link to this lesson" aria-label="Copy link to this lesson"><i class="fa-solid fa-link"></i></button>`;
}

export function renderQuestionShareBtnHTML() {
  return `<button type="button" onclick="window.shareHubQuestion && window.shareHubQuestion(this)" title="Copy direct link to this question &amp; model answer" style="background: #f8fafc; color: #334155; border: 1.5px solid #cbd5e1; padding: 5px 9px; border-radius: 7px; font-weight: 700; font-size: 0.79rem; cursor: pointer; display: inline-flex; align-items: center; gap: 5px;"><i class="fa-solid fa-link" style="color: #059669;"></i> <span>Share</span></button>`;
}

export function renderTeacherSchoolsBridgeFooterHTML() {
  return `
    <div class="lesson-schools-bridge no-print" style="margin-top: 28px; padding: 11px 16px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; display: flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: 8px; font-family: 'Inter', sans-serif; font-size: 0.83rem; color: #475569; text-align: center;">
      <span><i class="fa-solid fa-chalkboard-user" style="color: #1e3a8a; margin-right: 5px;"></i><strong style="color: #0f172a;">History Teacher?</strong> Explore matching print-ready A3 saddle-stitch Pupil Workbooks, Textbooks &amp; Walk-In Schemes of Work.</span>
      <a href="/schools/" onclick="if(window.switchView){event.preventDefault();window.switchView('schools');}" style="color: #1d4ed8; font-weight: 800; text-decoration: none; white-space: nowrap;">For Schools &rarr;</a>
    </div>
  `;
}

export function renderFurtherReadingShelfHTML(lesson, getAssetUrlFn) {
  if (!Array.isArray(lesson?.reading_shelf) || lesson.reading_shelf.length === 0) return '';
  const esc = (v) =>
    String(v || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  const escAttr = (v) => esc(v).replace(/"/g, '&quot;');
  const cards = lesson.reading_shelf
    .filter((item) => item && (item.title || item.cover))
    .map((item) => {
      const coverUrl = item.cover && typeof getAssetUrlFn === 'function' ? getAssetUrlFn(item.cover) : item.cover || '';
      return `<article class="reading-shelf-item">${
        coverUrl
          ? `<div class="reading-shelf-cover-wrap"><img src="${coverUrl}" alt="${escAttr(item.title || 'Book cover')}" class="archival-image reading-shelf-cover" data-action="open-modal" data-src="${coverUrl}" /></div>`
          : ''
      }<div class="reading-shelf-meta">${item.title ? `<h4 class="reading-shelf-book-title">${esc(item.title)}</h4>` : ''}${
        item.author ? `<div class="reading-shelf-author">${esc(item.author)}</div>` : ''
      }${item.perspective_note ? `<p class="reading-shelf-note">${esc(item.perspective_note)}</p>` : ''}</div></article>`;
    })
    .join('');
  if (!cards) return '';
  return `<section class="phase-card reading-shelf-card" aria-label="Further reading: two narratives"><div class="reading-shelf-header"><span class="reading-shelf-eyebrow">Historiography &amp; Memoir</span><h3 class="reading-shelf-heading">Further reading: two narratives</h3></div><div class="reading-shelf-grid">${cards}</div></section>`;
}

if (typeof window !== 'undefined') {
  window.shareHubLesson = shareHubLesson;
  window.shareHubQuestion = shareHubQuestion;
  window.shareHubExamQuestion = shareHubExamQuestion;
  window.shareHubChallengeScore = shareHubChallengeScore;
  window.runPendingQuestionDeepLink = runPendingQuestionDeepLink;
  window.shareResearchLabCase = shareResearchLabCase;
  window.shareCurrentPage = shareCurrentPage;
  window.buildResearchLabShareUrl = buildResearchLabShareUrl;
  window.showShareToast = showShareToast;
}
