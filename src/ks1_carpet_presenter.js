/**
 * Fullscreen Interactive Whiteboard (IWB) "Carpet Story Mode" Presenter (`ks1_carpet_presenter.js`)
 *
 * Built specifically for UK Year 1 & Year 2 classrooms (ages 5–7):
 *  - Soft cream anti-glare canvas (#FDF8EE) with self-hosted Lexend font (zero italics / all-caps)
 *  - Giant `object-fit: contain` verified museum artwork per slide
 *  - >= 56px × 56px touch targets + Arrow / Space / Escape wireless clicker controls
 *  - Turn & Tell Your Partner oracy pause pill every 2–3 minutes
 *  - Pre-rendered British Edge Neural MP3 audio playback (ZERO window.speechSynthesis!)
 */

import { getAssetUrl } from './engine/assets.js';
import { playKs1Tap } from './utils/ks1_sfx.js';

let activeAudio = null;
let keyHandler = null;
let currentIdx = 0;
let activeSlides = [];
let activeLessonTitle = '';

function stopAudio() {
  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.currentTime = 0;
    } catch (_) {}
    activeAudio = null;
  }
}

function escapeHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatStarWords(s) {
  return escapeHtml(s).replace(
    /\*\*([^*]+)\*\*/g,
    '<strong style="background:#fef3c7;color:#7c2d12;padding:1px 6px;border-radius:6px;font-weight:700;">$1</strong>',
  );
}

export function closeKs1CarpetPresenter() {
  stopAudio();
  if (keyHandler) {
    window.removeEventListener('keydown', keyHandler);
    keyHandler = null;
  }
  const existing = document.getElementById('ks1-carpet-overlay');
  if (existing) existing.remove();
  document.body.style.overflow = '';
}

function playSlideAudio(audioPath, btn) {
  stopAudio();
  if (!audioPath) return;
  const resolved = getAssetUrl(audioPath);
  const audio = new Audio(resolved);
  activeAudio = audio;
  if (btn) {
    btn.setAttribute('data-playing', 'true');
    btn.innerHTML = '<i class="fa-solid fa-stop"></i> <span>Stop Sound</span>';
  }
  const reset = () => {
    if (btn) {
      btn.setAttribute('data-playing', 'false');
      btn.innerHTML = '<i class="fa-solid fa-volume-high"></i> <span>Read Aloud</span>';
    }
    if (activeAudio === audio) activeAudio = null;
  };
  audio.addEventListener('ended', reset);
  audio.addEventListener('error', reset);
  audio.play().catch(reset);
}

function renderCurrentSlide() {
  const overlay = document.getElementById('ks1-carpet-overlay');
  if (!overlay) return;
  const slide = activeSlides[currentIdx];
  if (!slide) return;
  stopAudio();

  const imgSrc = slide.image ? getAssetUrl(slide.image) : '';
  const isWidePlate = Boolean(
    slide.wide_plate || /_(three_causes|comparison|journey|timeline)_plate\.png/i.test(slide.image || ''),
  );
  const bodyHtml =
    slide.kind === 'plenary' && Array.isArray(slide.checks)
      ? `<div style="display:flex;flex-direction:column;gap:14px;width:100%;">
          ${slide.checks
            .map(
              (c, i) => `
            <details style="background:#ffffff;border:2px solid #cbd5e1;border-radius:16px;padding:14px 18px;cursor:pointer;">
              <summary style="font-size:22px;font-weight:600;color:#1e293b;list-style:none;">${i + 1}. ${escapeHtml(c.q)}</summary>
              <div style="margin-top:8px;font-size:20px;color:#0f766e;font-weight:600;">${escapeHtml(c.a)}</div>
            </details>`,
            )
            .join('')}
        </div>`
      : `<p style="font-size:clamp(22px, 2.3vw, 31px);line-height:1.58;color:#1e293b;margin:0;text-align:left;">${formatStarWords(slide.text)}</p>
         ${slide.drama ? `<div style="margin-top:16px;background:#ecfdf5;border:2px solid #10b981;border-radius:14px;padding:12px 16px;font-size:19px;color:#065f46;line-height:1.45;"><strong>Practical Idea:</strong> ${escapeHtml(slide.drama)}</div>` : ''}
         ${slide.answer ? `<details style="margin-top:14px;background:#f0fdfa;border:2px solid #14b8a6;border-radius:14px;padding:10px 16px;cursor:pointer;"><summary style="font-size:19px;font-weight:700;color:#0f766e;">Show Clue Answer</summary><div style="margin-top:6px;font-size:19px;color:#134e4a;line-height:1.45;">${escapeHtml(slide.answer)}</div></details>` : ''}`;

  overlay.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;padding:12px 22px;background:#fff7ed;border-bottom:2px solid #fed7aa;gap:12px;">
      <div style="display:flex;align-items:center;gap:12px;min-width:0;">
        <span style="background:#c2410c;color:#ffffff;font-size:14px;font-weight:700;padding:6px 14px;border-radius:999px;white-space:nowrap;">Carpet Story Mode</span>
        <span style="font-size:18px;font-weight:700;color:#1e293b;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(activeLessonTitle)}</span>
      </div>
      <div style="display:flex;align-items:center;gap:12px;">
        <span style="font-size:17px;font-weight:700;color:#78350f;background:#fef3c7;padding:6px 14px;border-radius:999px;">Slide ${currentIdx + 1} of ${activeSlides.length}</span>
        <button type="button" id="ks1-carpet-close" style="min-height:56px;min-width:56px;padding:0 18px;border-radius:14px;border:2px solid #94a3b8;background:#ffffff;color:#1e293b;font-size:18px;font-weight:700;cursor:pointer;font-family:'Lexend',sans-serif;">Exit</button>
      </div>
    </div>

    ${
      isWidePlate
        ? `<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:14px 28px;gap:12px;overflow-y:auto;">
            <div style="width:100%;max-width:1180px;display:flex;flex-direction:column;align-items:center;background:#ffffff;border:2px solid #e2d6c3;border-radius:20px;padding:10px;">
              <img src="${imgSrc}" alt="${escapeHtml(slide.heading || slide.title)}" style="width:100%;max-height:62vh;object-fit:contain;border-radius:12px;display:block;" />
            </div>
            ${slide.prompt ? `<div style="width:100%;max-width:1180px;box-sizing:border-box;background:#fef3c7;border-left:6px solid #d97706;border-radius:14px;padding:10px 18px;font-size:19px;color:#78350f;line-height:1.4;text-align:center;"><strong>Talk Together:</strong> ${escapeHtml(slide.prompt)}</div>` : ''}
          </div>`
        : `<div style="flex:1;display:grid;grid-template-columns:${imgSrc ? 'minmax(0,1.12fr) minmax(0,1fr)' : '1fr'};gap:24px;padding:24px 32px;align-items:center;overflow-y:auto;">
            ${
              imgSrc
                ? `<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;background:#ffffff;border:2px solid #e2d6c3;border-radius:20px;padding:14px;max-height:100%;">
                    <img src="${imgSrc}" alt="${escapeHtml(slide.heading || slide.title)}" style="max-width:100%;max-height:56vh;object-fit:contain;border-radius:12px;display:block;" />
                    ${slide.caption ? `<div style="margin-top:10px;font-size:15px;color:#475569;text-align:center;line-height:1.4;">${escapeHtml(slide.caption)}</div>` : ''}
                  </div>`
                : ''
            }
            <div style="display:flex;flex-direction:column;gap:18px;align-items:flex-start;justify-content:center;max-width:680px;">
              <h2 style="margin:0;font-size:clamp(28px, 3vw, 40px);font-weight:700;color:#7c2d12;line-height:1.22;">${escapeHtml(slide.heading || slide.title)}</h2>
              ${bodyHtml}
              ${
                slide.prompt
                  ? `<div style="width:100%;box-sizing:border-box;background:#fef3c7;border-left:6px solid #d97706;border-radius:14px;padding:14px 18px;font-size:19px;color:#78350f;line-height:1.45;">
                      <strong>Talk Together:</strong> ${escapeHtml(slide.prompt)}
                    </div>`
                  : ''
              }
            </div>
          </div>`
    }

    <div style="display:flex;align-items:center;justify-content:space-between;padding:14px 28px;background:#fff7ed;border-top:2px solid #fed7aa;gap:16px;">
      <button type="button" id="ks1-carpet-prev" ${currentIdx === 0 ? 'disabled' : ''} style="min-height:60px;min-width:150px;padding:0 24px;border-radius:16px;border:2px solid #c2410c;background:${currentIdx === 0 ? '#f1f5f9' : '#ffffff'};color:${currentIdx === 0 ? '#94a3b8' : '#c2410c'};font-size:20px;font-weight:700;cursor:${currentIdx === 0 ? 'not-allowed' : 'pointer'};font-family:'Lexend',sans-serif;">
        <i class="fa-solid fa-arrow-left"></i> Back
      </button>

      ${
        slide.audio
          ? `<button type="button" id="ks1-carpet-audio" data-playing="false" style="min-height:64px;min-width:210px;padding:0 28px;border-radius:999px;border:none;background:#0f766e;color:#ffffff;font-size:21px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:10px;box-shadow:0 4px 14px rgba(15,118,110,0.28);font-family:'Lexend',sans-serif;">
              <i class="fa-solid fa-volume-high"></i> <span>Read Aloud</span>
            </button>`
          : '<div></div>'
      }

      <button type="button" id="ks1-carpet-next" style="min-height:60px;min-width:150px;padding:0 24px;border-radius:16px;border:none;background:#c2410c;color:#ffffff;font-size:20px;font-weight:700;cursor:pointer;font-family:'Lexend',sans-serif;">
        ${currentIdx === activeSlides.length - 1 ? 'Finish' : 'Next <i class="fa-solid fa-arrow-right"></i>'}
      </button>
    </div>
  `;

  overlay.querySelector('#ks1-carpet-close')?.addEventListener('click', closeKs1CarpetPresenter);
  overlay.querySelector('#ks1-carpet-prev')?.addEventListener('click', () => {
    if (currentIdx > 0) {
      playKs1Tap();
      currentIdx--;
      renderCurrentSlide();
    }
  });
  overlay.querySelector('#ks1-carpet-next')?.addEventListener('click', () => {
    playKs1Tap();
    if (currentIdx < activeSlides.length - 1) {
      currentIdx++;
      renderCurrentSlide();
    } else {
      closeKs1CarpetPresenter();
    }
  });
  const audioBtn = overlay.querySelector('#ks1-carpet-audio');
  if (audioBtn) {
    audioBtn.addEventListener('click', () => {
      if (audioBtn.getAttribute('data-playing') === 'true') {
        stopAudio();
        audioBtn.setAttribute('data-playing', 'false');
        audioBtn.innerHTML = '<i class="fa-solid fa-volume-high"></i> <span>Read Aloud</span>';
      } else {
        playSlideAudio(slide.audio, audioBtn);
      }
    });
  }
}

export function openKs1CarpetPresenter(unitId, lessonIndex = 0) {
  const wrapper = window.db?.[unitId] || window.state?.db?.[unitId];
  const unitData = wrapper?.data || wrapper || window[`${unitId}_data`] || window.currentUnitData;
  const lesson = unitData?.lessons?.[lessonIndex];
  if (!lesson) return;
  const slides = lesson.ks1_pack?.carpet_slides;
  if (!Array.isArray(slides) || slides.length === 0) return;

  closeKs1CarpetPresenter();
  activeSlides = slides;
  activeLessonTitle = lesson.title || unitData.shortTitle || 'KS1 Lesson';
  currentIdx = 0;

  const overlay = document.createElement('div');
  overlay.id = 'ks1-carpet-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', 'Carpet Story Mode');
  overlay.style.cssText =
    'position:fixed;inset:0;z-index:99999;background:#FDF8EE;display:flex;flex-direction:column;font-family:"Lexend",sans-serif;overflow:hidden;';
  document.body.appendChild(overlay);
  document.body.style.overflow = 'hidden';

  keyHandler = (e) => {
    if (e.key === 'Escape') closeKs1CarpetPresenter();
    else if (e.key === 'ArrowRight' || e.key === ' ') {
      e.preventDefault();
      if (currentIdx < activeSlides.length - 1) {
        currentIdx++;
        renderCurrentSlide();
      }
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      if (currentIdx > 0) {
        currentIdx--;
        renderCurrentSlide();
      }
    }
  };
  window.addEventListener('keydown', keyHandler);
  renderCurrentSlide();
}

if (typeof window !== 'undefined') {
  window.openKs1CarpetPresenter = openKs1CarpetPresenter;
  window.closeKs1CarpetPresenter = closeKs1CarpetPresenter;
}
