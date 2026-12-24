/**
 * Single Cold-Open Blurb Engine (`src/engine/cold_open_engine.js`)
 *
 * Canonical frontend specification and renderer for Lesson Cold-Open Ledes
 * ("The Historical Setting" / KS2 "Setting the Scene") across all KS2, KS3,
 * GCSE, and OCR Ancient units.
 *
 * Purpose of a Cold-Open:
 *  - Anchor the starting time, place, and historical reality BEFORE Stage 1 turns.
 *  - Spark the central tension or paradox without spoiling Stages 2–5.
 *  - Never repeat the Hero Enquiry Question at the end.
 */

export const COLD_OPEN_SPEC = {
  KS2: {
    minWords: 20,
    maxWords: 48,
    targetWords: '25–42',
    maxSentences: 2,
    eyebrow: 'Setting the Scene',
    audioLabel: 'Listen to Scene Setter',
  },
  SECONDARY: {
    minWords: 24,
    maxWords: 50,
    targetWords: '30–45',
    maxSentences: 2,
    eyebrow: 'The Historical Setting',
    audioLabel: 'Listen to Historical Setting',
  },
};

function escapeAttr(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtml(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * Resolve the canonical Cold-Open text without mutating DOM content away from
 * the spoken/aligned `timings.json` text.
 */
export function resolveLessonColdOpen(lesson) {
  if (!lesson || typeof lesson !== 'object') return '';
  return String(lesson.prologue || lesson.hook_text || lesson.blurb || '').trim();
}

/**
 * Render the single unified Cold-Open Lede card above Stage 1.
 */
export function renderColdOpenLede(lesson, { isKs2 = false, renderAudioPlaybackBar } = {}) {
  const prologueText = resolveLessonColdOpen(lesson);
  if (!prologueText) return '';

  const spec = isKs2 ? COLD_OPEN_SPEC.KS2 : COLD_OPEN_SPEC.SECONDARY;
  const studioAudio = String(lesson.prologue_audio || '').trim();
  const rawVoiceLabel = String(lesson.prologue_voice_label || '').trim();
  const voiceLabel =
    !rawVoiceLabel || /^(?:Studio\s+)?Cold-Open\s*[·•-]\s*Historian$|^Studio\s+Historian$/i.test(rawVoiceLabel)
      ? 'Historian Intro'
      : rawVoiceLabel;

  const studioAttrs = studioAudio
    ? ` data-studio-audio="${escapeAttr(studioAudio)}" data-studio-voice-label="${escapeAttr(voiceLabel)}"`
    : '';

  const voiceBadge =
    studioAudio && !isKs2
      ? `<span class="prologue-studio-badge" style="font-size: 0.68rem; font-weight: 700; color: #0369a1; background: #e0f2fe; border: 1px solid #bae6fd; padding: 2px 8px; border-radius: 999px; text-transform: none; letter-spacing: 0;">${escapeHtml(voiceLabel)}</span>`
      : '';

  const audioBarClass = isKs2 ? 'prologue-audio-bar ks2-prologue-audio-bar' : 'prologue-audio-bar';
  const audioBarHtml =
    typeof renderAudioPlaybackBar === 'function'
      ? renderAudioPlaybackBar(spec.audioLabel, audioBarClass)
      : '';

  return `
        <div class="historical-editorial-lede${isKs2 ? ' is-ks2-lede' : ''}"${studioAttrs}>
          <div class="lede-eyebrow" style="display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;">
            <div style="display: inline-flex; align-items: center; gap: 8px;">
              <i class="fa-solid fa-compass"></i>
              <span>${spec.eyebrow}</span>
            </div>
            <div style="display: inline-flex; align-items: center; gap: 8px;">
              ${voiceBadge}
              ${audioBarHtml}
            </div>
          </div>
          <p class="historical-editorial-lede-text">
            ${prologueText}
          </p>
        </div>
      `;
}
