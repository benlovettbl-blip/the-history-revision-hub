/**
 * src/engine/smart_paper_lens.js
 *
 * Phase 2: "Smart Paper" Workbook Camera Lens (UK-GDPR Ephemeral Vision Coach)
 * - Allows pupils writing on physical Pupil Workbooks or exercise books to snap
 *   a photo of their handwritten work and receive the exact same confidence-first
 *   3-part SEND coaching card + Read-Aloud (`speech.js`).
 * - Strictly ephemeral in-memory processing: zero client or server photo storage,
 *   canvas/buffers wiped on response or modal close, optional top-margin crop to
 *   hide pupil names/headers before leaving the device.
 */

import {
  buildCoachRequestPayload,
  ensureCoachLensStyles,
  escHtml,
  resolveCoachEndpoint,
  speakCoachCard,
  stopCoachSpeech,
} from './coach_lens.js';

let activeDialog = null;
let lastTriggerEl = null;

function ensureSmartPaperStyles() {
  ensureCoachLensStyles();
  if (typeof document === 'undefined' || document.getElementById('hh-smart-paper-styles')) return;
  const st = document.createElement('style');
  st.id = 'hh-smart-paper-styles';
  st.textContent = `
    .hh-smart-paper-trigger {
      padding: 6px 12px;
      font-size: 0.86rem;
      background: #fefce8;
      color: #854d0e;
      border: 1.5px solid #fde047;
      font-weight: 800;
      border-radius: 6px;
      box-shadow: 0 1px 3px rgba(133, 77, 14, 0.1);
      display: inline-flex;
      align-items: center;
      gap: 6px;
      cursor: pointer;
      white-space: nowrap;
      transition: background-color 0.15s ease, border-color 0.15s ease;
    }
    .hh-smart-paper-trigger:hover {
      background: #fef9c3;
      border-color: #eab308;
    }
    .hh-smart-paper-wb-btn {
      background: #fefce8;
      color: #854d0e;
      border: 1.5px solid #facc15;
      border-radius: 6px;
      padding: 5px 10px;
      font-size: 0.78rem;
      font-weight: 800;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      white-space: nowrap;
      transition: background-color 0.15s ease;
    }
    .hh-smart-paper-wb-btn:hover {
      background: #fef08a;
    }
    .hh-smart-paper-trigger:focus-visible,
    .hh-smart-paper-wb-btn:focus-visible,
    .hh-sp-btn:focus-visible,
    .hh-sp-close:focus-visible,
    .hh-sp-select:focus-visible,
    .hh-sp-transcribe-ta:focus-visible {
      outline: 2.5px solid #4338ca;
      outline-offset: 2px;
    }

    dialog.hh-smart-paper-dialog {
      width: min(640px, calc(100vw - 24px));
      max-height: calc(100dvh - 28px);
      margin: auto;
      padding: 0;
      border: 1.5px solid #cbd5e1;
      border-radius: 16px;
      background: #ffffff;
      color: #0f172a;
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
      box-shadow: 0 24px 60px rgba(15, 23, 42, 0.25);
      overflow: hidden;
    }
    dialog.hh-smart-paper-dialog::backdrop {
      background: rgba(15, 23, 42, 0.58);
      backdrop-filter: blur(3px);
    }
    .hh-sp-shell {
      display: flex;
      flex-direction: column;
      max-height: calc(100dvh - 30px);
    }
    .hh-sp-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 12px;
      padding: 14px 18px;
      background: linear-gradient(135deg, #fffbeb 0%, #eef2ff 100%);
      border-bottom: 1px solid #e2e8f0;
    }
    .hh-sp-title {
      margin: 0;
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 1.15rem;
      font-weight: 800;
      color: #0f172a;
      line-height: 1.25;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .hh-sp-privacy {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      margin-top: 5px;
      padding: 3px 9px;
      border-radius: 999px;
      background: #ecfdf5;
      border: 1px solid #86efac;
      color: #065f46;
      font-size: 0.72rem;
      font-weight: 700;
    }
    .hh-sp-close {
      min-width: 34px;
      min-height: 34px;
      border-radius: 8px;
      border: 1px solid #cbd5e1;
      background: #ffffff;
      color: #334155;
      font-size: 1.05rem;
      font-weight: 800;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .hh-sp-close:hover {
      background: #f1f5f9;
      color: #0f172a;
    }

    .hh-sp-body {
      padding: 16px 18px 18px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .hh-sp-step-label {
      display: block;
      font-size: 0.8rem;
      font-weight: 800;
      color: #334155;
      margin-bottom: 6px;
    }
    .hh-sp-select {
      width: 100%;
      min-height: 42px;
      padding: 8px 11px;
      border-radius: 9px;
      border: 1.5px solid #cbd5e1;
      background: #ffffff;
      color: #0f172a;
      font-family: inherit;
      font-size: 1rem;
      font-weight: 600;
    }
    .hh-sp-scope-row {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 6px;
      margin-top: 8px;
    }
    .hh-sp-scope-row[hidden] {
      display: none !important;
    }
    .hh-sp-scope-chip {
      padding: 4px 10px;
      border-radius: 999px;
      border: 1.5px solid #cbd5e1;
      background: #ffffff;
      color: #334155;
      font-family: inherit;
      font-size: 0.74rem;
      font-weight: 700;
      cursor: pointer;
    }
    .hh-sp-scope-chip[aria-pressed="true"] {
      background: #eef2ff;
      border-color: #6366f1;
      color: #312e81;
    }
    .hh-sp-capture-row {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
    }
    .hh-sp-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      min-height: 42px;
      padding: 9px 15px;
      border-radius: 10px;
      font-family: inherit;
      font-size: 0.88rem;
      font-weight: 800;
      cursor: pointer;
      border: 1.5px solid transparent;
      transition: background-color 0.15s ease, border-color 0.15s ease;
    }
    .hh-sp-btn[disabled],
    .hh-sp-btn[aria-disabled="true"] {
      opacity: 0.6;
      cursor: not-allowed;
    }
    .hh-sp-btn-camera {
      flex: 1 1 180px;
      background: #4f46e5;
      color: #ffffff;
      border-color: #4338ca;
    }
    .hh-sp-btn-camera:hover:not(:disabled) {
      background: #4338ca;
    }
    .hh-sp-btn-gallery {
      flex: 1 1 160px;
      background: #f8fafc;
      color: #1e293b;
      border-color: #cbd5e1;
    }
    .hh-sp-btn-gallery:hover:not(:disabled) {
      background: #f1f5f9;
      border-color: #94a3b8;
    }
    .hh-sp-btn-secondary {
      background: #ffffff;
      color: #334155;
      border-color: #cbd5e1;
      min-height: 36px;
      padding: 6px 12px;
      font-size: 0.8rem;
    }
    .hh-sp-btn-secondary:hover:not(:disabled) {
      background: #f8fafc;
      border-color: #6366f1;
    }

    .hh-sp-preview-box[hidden],
    .hh-sp-capture-stage[hidden],
    .hh-sp-error[hidden],
    #hh-sp-result-stage[hidden] {
      display: none !important;
    }

    .hh-sp-preview-box {
      border: 1.5px dashed #cbd5e1;
      border-radius: 12px;
      background: #f8fafc;
      padding: 12px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .hh-sp-canvas {
      max-width: 100%;
      max-height: 290px;
      width: auto;
      height: auto;
      margin: 0 auto;
      display: block;
      border-radius: 8px;
      border: 1px solid #e2e8f0;
      background: #ffffff;
    }
    .hh-sp-preview-tools {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
    }
    .hh-sp-trim-label {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      font-size: 0.8rem;
      font-weight: 700;
      color: #334155;
      cursor: pointer;
    }
    .hh-sp-tip {
      margin: 0;
      font-size: 0.8rem;
      color: #475569;
      line-height: 1.45;
    }

    .hh-sp-error {
      padding: 10px 12px;
      border-radius: 9px;
      background: #fffbeb;
      border: 1px solid #fcd34d;
      color: #78350f;
      font-size: 0.84rem;
      font-weight: 700;
    }

    .hh-sp-transcribe-details {
      border: 1px solid #cbd5e1;
      border-radius: 10px;
      background: #f8fafc;
      padding: 8px 11px;
    }
    .hh-sp-transcribe-details summary {
      font-size: 0.8rem;
      font-weight: 800;
      color: #334155;
      cursor: pointer;
    }
    .hh-sp-transcribe-ta {
      width: 100%;
      margin-top: 8px;
      padding: 8px 10px;
      border-radius: 8px;
      border: 1.5px solid #cbd5e1;
      font-family: inherit;
      font-size: 1rem;
      line-height: 1.45;
      color: #0f172a;
      background: #ffffff;
      box-sizing: border-box;
      resize: vertical;
    }

    body.dyslexia-mode dialog.hh-smart-paper-dialog,
    body.sen-mode dialog.hh-smart-paper-dialog {
      background: #fdfaf3;
      font-family: 'Lexend', 'Inter', sans-serif;
    }

    @media print {
      .hh-smart-paper-trigger,
      .hh-smart-paper-wb-btn,
      dialog.hh-smart-paper-dialog {
        display: none !important;
      }
    }
  `;
  document.head.appendChild(st);
}

async function decodeImageFile(file) {
  if (typeof createImageBitmap === 'function') {
    try {
      const bmp = await createImageBitmap(file);
      return {
        source: bmp,
        width: bmp.width,
        height: bmp.height,
        release: () => {
          try {
            bmp.close();
          } catch (_) {}
        },
      };
    } catch (_) {}
  }

  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve({
        source: img,
        width: img.naturalWidth || img.width,
        height: img.naturalHeight || img.height,
        release: () => {
          img.src = '';
        },
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not read that image file.'));
    };
    img.src = url;
  });
}

function renderPreparedCanvas(canvas, decoded, rotationDeg, trimTopMargin) {
  if (!canvas || !decoded?.source) return;
  const rot = ((rotationDeg % 360) + 360) % 360;
  const swap = rot === 90 || rot === 270;
  const rawW = swap ? decoded.height : decoded.width;
  const rawH = swap ? decoded.width : decoded.height;

  const cropRatioY = trimTopMargin ? 0.14 : 0;
  const cropPxRaw = Math.round(rawH * cropRatioY);
  const croppedH = Math.max(40, rawH - cropPxRaw);

  const maxEdge = 1400;
  const scale = Math.min(1, maxEdge / Math.max(rawW, croppedH));
  const outW = Math.max(1, Math.round(rawW * scale));
  const outH = Math.max(1, Math.round(croppedH * scale));

  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.save();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, outW, outH);
  ctx.translate(0, -Math.round(cropPxRaw * scale));
  ctx.scale(scale, scale);

  if (rot === 90) {
    ctx.translate(rawW, 0);
    ctx.rotate(Math.PI / 2);
  } else if (rot === 180) {
    ctx.translate(rawW, rawH);
    ctx.rotate(Math.PI);
  } else if (rot === 270) {
    ctx.translate(0, rawH);
    ctx.rotate(-Math.PI / 2);
  }
  ctx.drawImage(decoded.source, 0, 0);
  ctx.restore();
}

function wipeCanvasAndInputs(canvas, inputs) {
  if (canvas) {
    try {
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
      canvas.width = 0;
      canvas.height = 0;
    } catch (_) {}
  }
  if (Array.isArray(inputs)) {
    inputs.forEach((inp) => {
      if (inp) {
        try {
          inp.value = '';
        } catch (_) {}
      }
    });
  }
}

function buildFallbackQuestionsFromContext(activeContext) {
  const qs = Array.isArray(activeContext?.questions) ? activeContext.questions : [];
  if (qs.length > 0) return qs;
  const lesson = activeContext?.lesson || {};
  const out = [];
  const stages = Array.isArray(lesson.workbook_stages) ? lesson.workbook_stages : [];
  stages.forEach((stg, idx) => {
    const q = String(stg?.question || stg?.questionHeading || '').trim();
    if (q) {
      out.push({
        ...activeContext,
        questionId: `check_${idx + 1}`,
        questionType: 'check',
        questionLabel: `Stage ${idx + 1}`,
        questionText: q,
        stageNum: idx + 1,
      });
    }
  });
  return out;
}

export function closeSmartPaperLensIfOpen() {
  stopCoachSpeech(null);
  if (activeDialog && activeDialog.open) {
    try {
      activeDialog.close();
    } catch (_) {}
  }
}

export function openSmartPaperLensModal({ activeContext, preselectedQuestionId } = {}) {
  if (typeof document === 'undefined') return;
  ensureSmartPaperStyles();

  const questions = buildFallbackQuestionsFromContext(activeContext);
  if (questions.length === 0) return;

  if (activeDialog) {
    try {
      if (activeDialog.open) activeDialog.close();
      activeDialog.remove();
    } catch (_) {}
    activeDialog = null;
  }

  lastTriggerEl = document.activeElement instanceof HTMLElement ? document.activeElement : null;

  const dialog = document.createElement('dialog');
  dialog.className = 'hh-smart-paper-dialog';
  dialog.setAttribute('aria-labelledby', 'hh-sp-dialog-title');

  const optionsHtml = questions
    .map((q, idx) => {
      const selected =
        preselectedQuestionId && q.questionId === preselectedQuestionId
          ? ' selected'
          : !preselectedQuestionId && idx === 0
            ? ' selected'
            : '';
      const shortQ = String(q.questionText || '').slice(0, 88);
      return `<option value="${escHtml(q.questionId)}"${selected}>${escHtml(q.questionLabel)}: ${escHtml(shortQ)}${String(q.questionText || '').length > 88 ? '...' : ''}</option>`;
    })
    .join('');

  dialog.innerHTML = `
    <div class="hh-sp-shell">
      <div class="hh-sp-header">
        <div>
          <h2 class="hh-sp-title" id="hh-sp-dialog-title">
            <i class="fa-solid fa-camera" style="color:#4f46e5;" aria-hidden="true"></i>
            <span>Smart Paper Workbook Coach</span>
          </h2>
          <div class="hh-sp-privacy">
            <i class="fa-solid fa-shield-halved" aria-hidden="true"></i>
            <span>Checked in memory only &bull; Photo deleted immediately</span>
          </div>
        </div>
        <button type="button" class="hh-sp-close" aria-label="Close Smart Paper Coach">
          <i class="fa-solid fa-xmark" aria-hidden="true"></i>
        </button>
      </div>

      <div class="hh-sp-body">
        <div>
          <label class="hh-sp-step-label" for="hh-sp-question-select">1. Which question did you answer on paper?</label>
          <select id="hh-sp-question-select" class="hh-sp-select">${optionsHtml}</select>
          <div class="hh-sp-scope-row" id="hh-sp-scope-row" role="group" aria-label="Which part of your answer are you checking?" hidden>
            <span style="font-size:0.74rem;font-weight:800;color:#475569;">Part shown:</span>
            <button type="button" class="hh-sp-scope-chip" data-scope="auto" aria-pressed="true">Auto-detect</button>
            <button type="button" class="hh-sp-scope-chip" data-scope="single_paragraph" aria-pressed="false">One Paragraph</button>
            <button type="button" class="hh-sp-scope-chip" data-scope="conclusion" aria-pressed="false">Conclusion Only</button>
            <button type="button" class="hh-sp-scope-chip" data-scope="full_answer" aria-pressed="false">Full Answer</button>
          </div>
        </div>

        <div class="hh-sp-capture-stage">
          <span class="hh-sp-step-label">2. Snap or choose a photo of your handwritten page</span>
          <input type="file" id="hh-sp-input-camera" accept="image/*" capture="environment" hidden>
          <input type="file" id="hh-sp-input-gallery" accept="image/*" hidden>
          <div class="hh-sp-capture-row">
            <button type="button" class="hh-sp-btn hh-sp-btn-camera" id="hh-sp-btn-camera">
              <i class="fa-solid fa-camera" aria-hidden="true"></i>
              <span>Take Photo</span>
            </button>
            <button type="button" class="hh-sp-btn hh-sp-btn-gallery" id="hh-sp-btn-gallery">
              <i class="fa-regular fa-image" aria-hidden="true"></i>
              <span>Choose Photo</span>
            </button>
          </div>
          <p class="hh-sp-tip" style="margin-top:7px;">Hold your phone or webcam steady in bright light above just your written answer.</p>
        </div>

        <div class="hh-sp-preview-box" id="hh-sp-preview-box" hidden>
          <canvas class="hh-sp-canvas" id="hh-sp-canvas" aria-label="Preview of your handwritten answer"></canvas>
          <div class="hh-sp-preview-tools">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <button type="button" class="hh-sp-btn hh-sp-btn-secondary" id="hh-sp-btn-rotate">
                <i class="fa-solid fa-rotate-right" aria-hidden="true"></i> <span>Rotate 90&deg;</span>
              </button>
              <label class="hh-sp-trim-label">
                <input type="checkbox" id="hh-sp-trim-top" checked>
                <span>Trim top margin (hide name)</span>
              </label>
            </div>
            <button type="button" class="hh-sp-btn hh-sp-btn-camera" id="hh-sp-btn-submit" style="flex:0 1 auto;">
              <i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true"></i>
              <span>Check My Handwritten Work</span>
            </button>
          </div>
        </div>

        <div class="hh-sp-error" id="hh-sp-error" role="status" aria-live="polite" hidden></div>

        <div id="hh-sp-result-stage" hidden></div>
      </div>
    </div>
  `;

  document.body.appendChild(dialog);
  activeDialog = dialog;

  const closeBtn = dialog.querySelector('.hh-sp-close');
  const qSelect = dialog.querySelector('#hh-sp-question-select');
  const scopeRow = dialog.querySelector('#hh-sp-scope-row');
  const scopeChips = Array.from(dialog.querySelectorAll('.hh-sp-scope-chip'));
  const cameraInput = dialog.querySelector('#hh-sp-input-camera');
  const galleryInput = dialog.querySelector('#hh-sp-input-gallery');
  const cameraBtn = dialog.querySelector('#hh-sp-btn-camera');
  const galleryBtn = dialog.querySelector('#hh-sp-btn-gallery');
  const captureStage = dialog.querySelector('.hh-sp-capture-stage');
  const previewBox = dialog.querySelector('#hh-sp-preview-box');
  const canvas = dialog.querySelector('#hh-sp-canvas');
  const rotateBtn = dialog.querySelector('#hh-sp-btn-rotate');
  const trimCheck = dialog.querySelector('#hh-sp-trim-top');
  const submitBtn = dialog.querySelector('#hh-sp-btn-submit');
  const errorEl = dialog.querySelector('#hh-sp-error');
  const resultStage = dialog.querySelector('#hh-sp-result-stage');

  let decodedImage = null;
  let rotationDeg = 0;
  let activeSpeakBtn = null;
  let selectedScope = 'auto';
  const historyByQ = new Map();
  const startersByQ = new Map();

  function syncScopeRowVisibility() {
    const meta = getSelectedQuestionMeta();
    const isLongExam = meta?.questionType === 'exam';
    if (scopeRow) scopeRow.hidden = !isLongExam;
    if (!isLongExam) selectedScope = 'auto';
  }

  scopeChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      selectedScope = chip.getAttribute('data-scope') || 'auto';
      scopeChips.forEach((c) => c.setAttribute('aria-pressed', c === chip ? 'true' : 'false'));
    });
  });
  qSelect.addEventListener('change', syncScopeRowVisibility);
  syncScopeRowVisibility();

  function releaseImageMemory() {
    if (decodedImage) {
      decodedImage.release();
      decodedImage = null;
    }
    wipeCanvasAndInputs(canvas, [cameraInput, galleryInput]);
    previewBox.hidden = true;
  }

  function clearAllEphemeralState() {
    stopCoachSpeech(activeSpeakBtn);
    activeSpeakBtn = null;
    releaseImageMemory();
  }

  function showError(msg) {
    if (!msg) {
      errorEl.hidden = true;
      errorEl.textContent = '';
    } else {
      errorEl.hidden = false;
      errorEl.textContent = msg;
    }
  }

  function getSelectedQuestionMeta() {
    const id = qSelect.value;
    return questions.find((q) => q.questionId === id) || questions[0];
  }

  function redrawPreview() {
    if (!decodedImage) return;
    renderPreparedCanvas(canvas, decodedImage, rotationDeg, Boolean(trimCheck.checked));
    previewBox.hidden = false;
  }

  async function handlePickedFile(file) {
    if (!file) return;
    showError('');
    releaseImageMemory();
    resultStage.hidden = true;
    resultStage.innerHTML = '';
    rotationDeg = 0;
    try {
      decodedImage = await decodeImageFile(file);
      redrawPreview();
    } catch (_) {
      showError('Could not open that photo — please try taking another one.');
    }
  }

  function renderCoachingResult(json, meta) {
    const c = json?.coaching || {};
    const badgeLabel = json?.badge?.label || 'Great Start';
    const transText = String(json?.transcription?.text || '').trim();
    const legibility = json?.transcription?.legibility || 'clear';
    const needsClearer = Boolean(json?.needsClearerPhoto);
    const prev = historyByQ.get(meta.questionId);
    const progressLabel =
      !needsClearer && prev && prev.checkCount >= 2 ? `Draft ${prev.checkCount} • Growing Stronger` : '';

    captureStage.hidden = true;
    previewBox.hidden = true;
    resultStage.hidden = false;
    resultStage.innerHTML = `
      <div class="hh-coach-panel" style="margin-top:0;">
        <div class="hh-coach-panel-head">
          <div style="display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <span class="hh-coach-badge">
              <i class="fa-solid fa-seedling" aria-hidden="true"></i>
              <span>${escHtml(badgeLabel)}</span>
            </span>
            ${progressLabel ? `<span class="hh-coach-progress-pill"><i class="fa-solid fa-arrow-up" aria-hidden="true"></i> ${escHtml(progressLabel)}</span>` : ''}
          </div>
          <div class="hh-coach-head-tools">
            <button type="button" class="hh-coach-mini-btn hh-coach-speak-btn" aria-pressed="false">
              <i class="fa-solid fa-volume-high" aria-hidden="true"></i> <span>Hear Coaching</span>
            </button>
            <button type="button" class="hh-coach-mini-btn" id="hh-sp-snap-again-btn">
              <i class="fa-solid fa-camera" aria-hidden="true"></i> <span>Snap Updated Work</span>
            </button>
          </div>
        </div>

        <div class="hh-coach-grid" role="status" aria-live="polite">
          <div class="hh-coach-card hh-coach-card--nailed">
            <div class="hh-coach-card-title">
              <i class="fa-solid fa-circle-check" aria-hidden="true"></i> What You Nailed
            </div>
            <div>${escHtml(c.what_you_nailed)}</div>
          </div>
          <div class="hh-coach-card hh-coach-card--upgrade">
            <div class="hh-coach-card-title">
              <i class="fa-solid fa-arrow-trend-up" aria-hidden="true"></i> One Next-Step Upgrade
            </div>
            <div>${escHtml(c.one_next_upgrade)}</div>
            ${c.reading_clue ? `<div class="hh-coach-clue"><i class="fa-solid fa-book-open" aria-hidden="true"></i> ${escHtml(c.reading_clue)}</div>` : ''}
          </div>
          <div class="hh-coach-card hh-coach-card--starter">
            <div class="hh-coach-card-title">
              <i class="fa-solid fa-pen-nib" aria-hidden="true"></i> Try Adding Next on Paper
            </div>
            <div style="font-style:italic;">&ldquo;${escHtml(c.starter_suggestion)}&rdquo;</div>
          </div>
        </div>

        ${
          c.spag_tip
            ? `<div class="hh-coach-spag-pill"><i class="fa-solid fa-spell-check" style="margin-top:2px;flex-shrink:0;" aria-hidden="true"></i><span><strong>Quick Literacy Tip:</strong> ${escHtml(c.spag_tip)}</span></div>`
            : ''
        }

        ${
          !needsClearer
            ? `<details class="hh-sp-transcribe-details" style="margin-top:10px;"${legibility === 'partial' ? ' open' : ''}>
                <summary>What I read from your page${legibility === 'partial' ? ' (tap to fix any misread word)' : ''}</summary>
                <textarea class="hh-sp-transcribe-ta" rows="3" aria-label="Edit transcribed handwritten text">${escHtml(transText)}</textarea>
                <div style="display:flex;justify-content:flex-end;margin-top:8px;">
                  <button type="button" class="hh-sp-btn hh-sp-btn-secondary" id="hh-sp-recheck-text-btn">
                    <i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true"></i>
                    <span>Re-Check Edited Words</span>
                  </button>
                </div>
              </details>`
            : ''
        }
      </div>
    `;

    const speakBtn = resultStage.querySelector('.hh-coach-speak-btn');
    activeSpeakBtn = speakBtn;
    if (speakBtn) {
      speakBtn.addEventListener('click', () => speakCoachCard(speakBtn, c));
    }

    const snapAgainBtn = resultStage.querySelector('#hh-sp-snap-again-btn');
    if (snapAgainBtn) {
      snapAgainBtn.addEventListener('click', () => {
        stopCoachSpeech(activeSpeakBtn);
        resultStage.hidden = true;
        resultStage.innerHTML = '';
        captureStage.hidden = false;
        showError('');
        cameraBtn.focus();
      });
    }

    const recheckTextBtn = resultStage.querySelector('#hh-sp-recheck-text-btn');
    const transTa = resultStage.querySelector('.hh-sp-transcribe-ta');
    if (recheckTextBtn && transTa) {
      recheckTextBtn.addEventListener('click', async () => {
        const edited = String(transTa.value || '').trim();
        if (edited.split(/\s+/).filter(Boolean).length < 4) {
          showError('Add at least 4 words above before re-checking.');
          return;
        }
        showError('');
        recheckTextBtn.setAttribute('aria-disabled', 'true');
        const origHtml = recheckTextBtn.innerHTML;
        recheckTextBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i> <span>Checking...</span>';
        try {
          const payload = await buildCoachRequestPayload(meta, edited);
          const curPrev = historyByQ.get(meta.questionId);
          const prevStarters = startersByQ.get(meta.questionId) || [];
          payload.draftScope = selectedScope;
          payload.previousStarters = prevStarters.slice(-5);
          if (curPrev) payload.previousCheck = curPrev;
          const res = await fetch(resolveCoachEndpoint(), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });
          const nextJson = await res.json().catch(() => null);
          if (res.ok && nextJson?.ok && nextJson?.coaching) {
            if (nextJson.coaching.starter_suggestion) {
              startersByQ.set(
                meta.questionId,
                [...prevStarters, nextJson.coaching.starter_suggestion].slice(-5),
              );
            }
            historyByQ.set(meta.questionId, {
              checkCount: (curPrev?.checkCount || 1) + 1,
              lastMove: nextJson.meta?.move || '',
              lastUpgrade: nextJson.coaching.one_next_upgrade || '',
              lastWordCount: edited.split(/\s+/).filter(Boolean).length,
            });
            renderCoachingResult({ ...nextJson, transcription: { text: edited, legibility: 'clear' } }, meta);
          } else {
            showError(nextJson?.error || 'Could not re-check right now — try again in a moment.');
          }
        } catch (_) {
          showError('Could not reach the coach right now — check your connection and try again.');
        } finally {
          recheckTextBtn.removeAttribute('aria-disabled');
          recheckTextBtn.innerHTML = origHtml;
        }
      });
    }
  }

  cameraBtn.addEventListener('click', () => cameraInput.click());
  galleryBtn.addEventListener('click', () => galleryInput.click());
  cameraInput.addEventListener('change', (e) => handlePickedFile(e.target?.files?.[0]));
  galleryInput.addEventListener('change', (e) => handlePickedFile(e.target?.files?.[0]));
  rotateBtn.addEventListener('click', () => {
    rotationDeg = (rotationDeg + 90) % 360;
    redrawPreview();
  });
  trimCheck.addEventListener('change', redrawPreview);

  submitBtn.addEventListener('click', async () => {
    if (!decodedImage || submitBtn.getAttribute('aria-disabled') === 'true') return;
    showError('');
    submitBtn.setAttribute('aria-disabled', 'true');
    const origHtml = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i> <span>Reading Handwriting...</span>';

    try {
      const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
      const commaIdx = dataUrl.indexOf(',');
      const b64 = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
      const meta = getSelectedQuestionMeta();
      const payload = await buildCoachRequestPayload(meta, '');
      const prev = historyByQ.get(meta.questionId);
      const prevStarters = startersByQ.get(meta.questionId) || [];
      payload.mode = 'smart_paper';
      payload.draftScope = selectedScope;
      payload.imageBase64 = b64;
      payload.imageMimeType = 'image/jpeg';
      payload.previousStarters = prevStarters.slice(-5);
      if (prev) payload.previousCheck = prev;

      // Immediately wipe raw local canvas & file input once payload is encoded
      releaseImageMemory();

      const res = await fetch(resolveCoachEndpoint(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => null);

      if (res.ok && json?.ok && json?.coaching) {
        if (!json.needsClearerPhoto) {
          if (json.coaching.starter_suggestion) {
            startersByQ.set(meta.questionId, [...prevStarters, json.coaching.starter_suggestion].slice(-5));
          }
          const wordCount = String(json?.transcription?.text || '').split(/\s+/).filter(Boolean).length;
          historyByQ.set(meta.questionId, {
            checkCount: (prev?.checkCount || 0) + 1,
            lastMove: json.meta?.move || '',
            lastUpgrade: json.coaching.one_next_upgrade || '',
            lastWordCount: wordCount,
          });
        }
        renderCoachingResult(json, meta);
      } else {
        captureStage.hidden = false;
        showError(json?.error || 'Could not read that photo right now — please try taking another one.');
      }
    } catch (_) {
      captureStage.hidden = false;
      showError('Could not reach the Smart Paper Coach right now — please check your internet connection.');
    } finally {
      submitBtn.removeAttribute('aria-disabled');
      submitBtn.innerHTML = origHtml;
    }
  });

  closeBtn.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    clearAllEphemeralState();
    try {
      dialog.remove();
    } catch (_) {}
    if (activeDialog === dialog) activeDialog = null;
    if (lastTriggerEl && document.contains(lastTriggerEl)) {
      try {
        lastTriggerEl.focus();
      } catch (_) {}
    }
  });

  dialog.showModal();
}

export function initSmartPaperLensForLesson({ container, activeContext }) {
  if (typeof document === 'undefined' || !container || !activeContext) return;
  ensureSmartPaperStyles();

  const questions = buildFallbackQuestionsFromContext(activeContext);
  if (questions.length === 0) return;

  // 1. Canonical Workbook / OCR Exam Practice button right where pen-and-paper pupils finish writing
  const firstExamQ = questions.find((q) => q.questionType === 'exam')?.questionId;
  const wbActions = container.querySelector('.wb-unified-station .wb-station-actions');
  if (wbActions && !wbActions.querySelector('.hh-smart-paper-wb-btn')) {
    const wbBtn = document.createElement('button');
    wbBtn.type = 'button';
    wbBtn.className = 'hh-smart-paper-wb-btn no-print';
    wbBtn.title = 'Take a photo of your handwritten Pupil Workbook page for instant coaching';
    wbBtn.innerHTML = '<i class="fa-solid fa-camera" aria-hidden="true"></i> <span>Snap Handwritten Answer</span>';
    wbBtn.addEventListener('click', () =>
      openSmartPaperLensModal({ activeContext, preselectedQuestionId: firstExamQ }),
    );
    wbActions.prepend(wbBtn);
  }

  const ocrStation = container.querySelector('#ocr-exam-practice-station');
  const ocrBtnRow = ocrStation?.querySelector('#ocr-toggle-ao-colours-btn')?.parentElement;
  if (ocrBtnRow && !ocrBtnRow.querySelector('.hh-smart-paper-wb-btn')) {
    const ocrBtn = document.createElement('button');
    ocrBtn.type = 'button';
    ocrBtn.className = 'hh-smart-paper-wb-btn no-print';
    ocrBtn.title = 'Take a photo of your handwritten exam answer for instant coaching';
    ocrBtn.innerHTML = '<i class="fa-solid fa-camera" aria-hidden="true"></i> <span>Snap Handwritten Answer</span>';
    ocrBtn.addEventListener('click', () =>
      openSmartPaperLensModal({ activeContext, preselectedQuestionId: firstExamQ }),
    );
    ocrBtnRow.prepend(ocrBtn);
  }

  // 2. Fallback inside Resources popover ONLY on special lessons without a Workbook/OCR station
  const stickyActions =
    container.querySelector('.sticky-lesson-actions') || document.querySelector('.sticky-lesson-actions');
  if (stickyActions) {
    stickyActions.querySelectorAll('.hh-smart-paper-trigger').forEach((el) => el.remove());
  }
  const hasCanonicalWbBtn = Boolean(
    container.querySelector('.hh-smart-paper-wb-btn'),
  );
  if (!hasCanonicalWbBtn) {
    const resourcesPop =
      container.querySelector('#hh-lesson-resources-popover') ||
      document.getElementById('hh-lesson-resources-popover');
    if (resourcesPop) {
      resourcesPop.querySelectorAll('.hh-smart-paper-trigger').forEach((el) => el.remove());
      const menuBtn = document.createElement('button');
      menuBtn.type = 'button';
      menuBtn.className = 'hh-menu-item hh-smart-paper-trigger no-print';
      menuBtn.title = 'Snap a photo of your handwritten workbook or exercise book for instant coaching';
      menuBtn.innerHTML = '<i class="fa-solid fa-camera" style="color: #0284c7;" aria-hidden="true"></i> <span>Check Paper Work</span>';
      menuBtn.addEventListener('click', () => openSmartPaperLensModal({ activeContext }));
      resourcesPop.appendChild(menuBtn);
    } else if (stickyActions) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn hh-smart-paper-trigger no-print';
      btn.title = 'Snap a photo of your handwritten workbook or exercise book for instant coaching';
      btn.innerHTML = '<i class="fa-solid fa-camera" aria-hidden="true"></i> <span>Check Paper Work</span>';
      btn.addEventListener('click', () => openSmartPaperLensModal({ activeContext }));
      stickyActions.appendChild(btn);
    }
  }

  if (typeof window !== 'undefined') {
    window.hhSmartPaperLens = {
      open: (preselectedQuestionId) => openSmartPaperLensModal({ activeContext, preselectedQuestionId }),
      close: closeSmartPaperLensIfOpen,
    };
  }
}
