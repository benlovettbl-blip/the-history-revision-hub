/**
 * Research Labs — Strict Tier-1 Zero-PII Tap-Only Feedback & Ballot Client
 *
 * Guarantees:
 * - Zero free-text inputs anywhere in the DOM or network payloads.
 * - Zero IP/cookie/user identifiers transmitted.
 * - Automatically disabled in KS2-only sessions and wrapped mobile apps (Capacitor / Android WebView).
 */

import './lab_feedback_widget.css';
import { isKs2PortalSession, hasOnlyKs2PinnedUnits } from '../utils/ks2_mode.js';
import { RESEARCH_LABS_GLOBAL_CHANGELOG } from '../data/research_labs_registry.js';

export const LAB_VERDICTS = [
  { id: 'works_well', label: 'Works well', icon: 'fa-circle-check' },
  { id: 'needs_tweaks', label: 'Promising, needs tweaks', icon: 'fa-sliders' },
  { id: 'unclear_what_to_do', label: 'Unclear what to do', icon: 'fa-circle-question' },
  { id: 'not_right_for_class', label: 'Not right for class', icon: 'fa-hand' },
];

const LEGACY_VERDICT_LABELS = {
  brilliant: 'Works well',
  confusing: 'Unclear what to do',
  buggy: 'Technical issue',
};

const TAG_DEFS = {
  strong_historical_thinking: { id: 'strong_historical_thinking', label: 'Strong historical thinking' },
  authentic_sources: { id: 'authentic_sources', label: 'Sources felt authentic' },
  answer_debatable: { id: 'answer_debatable', label: 'Answer felt debatable' },
  good_balance_fun_history: { id: 'good_balance_fun_history', label: 'Good balance of fun & history' },
  felt_gimmicky: { id: 'felt_gimmicky', label: 'Felt gimmicky / light on history' },
  too_long_for_lesson: { id: 'too_long_for_lesson', label: 'Too long for a lesson' },
  respectful_and_balanced: { id: 'respectful_and_balanced', label: 'Respectful & balanced' },
  tone_too_game_like: { id: 'tone_too_game_like', label: 'Tone felt too game-like' },
  felt_one_sided: { id: 'felt_one_sided', label: 'Felt one-sided / unbalanced' },
  unclear_instructions: { id: 'unclear_instructions', label: 'Unclear instructions' },
  great_for_class: { id: 'great_for_class', label: 'Great for class' },
  too_hard: { id: 'too_hard', label: 'Too hard' },
  too_easy: { id: 'too_easy', label: 'Too easy' },
  want_more_topics: { id: 'want_more_topics', label: 'Want more topics' },
  technical_glitch: { id: 'technical_glitch', label: 'Technical glitch' },
};

export function getTagsForFeedbackContext({ profile = 'analytical', isSensitive = false } = {}) {
  let keys;
  if (profile === 'prototype' && isSensitive) {
    keys = [
      'respectful_and_balanced',
      'tone_too_game_like',
      'felt_one_sided',
      'strong_historical_thinking',
      'unclear_instructions',
      'too_long_for_lesson',
      'technical_glitch',
    ];
  } else if (profile === 'prototype') {
    keys = [
      'good_balance_fun_history',
      'strong_historical_thinking',
      'felt_gimmicky',
      'unclear_instructions',
      'too_long_for_lesson',
      'too_hard',
      'technical_glitch',
    ];
  } else if (profile === 'hub') {
    keys = [
      'strong_historical_thinking',
      'great_for_class',
      'unclear_instructions',
      'want_more_topics',
      'technical_glitch',
    ];
  } else if (isSensitive) {
    keys = [
      'respectful_and_balanced',
      'felt_one_sided',
      'strong_historical_thinking',
      'authentic_sources',
      'answer_debatable',
      'unclear_instructions',
      'technical_glitch',
    ];
  } else {
    keys = [
      'strong_historical_thinking',
      'authentic_sources',
      'answer_debatable',
      'great_for_class',
      'unclear_instructions',
      'too_hard',
      'too_easy',
      'technical_glitch',
    ];
  }
  return keys.map((k) => TAG_DEFS[k]).filter(Boolean);
}

export const LAB_TAGS = getTagsForFeedbackContext({ profile: 'analytical', isSensitive: false });

export const LAB_ROLES = [
  { id: 'teacher', label: 'Teacher' },
  { id: 'student', label: 'Student' },
  { id: 'enthusiast', label: 'History Enthusiast' },
  { id: 'parent', label: 'Parent' },
];

export const NEXT_EXPERIMENT_PROPOSALS = [
  {
    id: 'forgery_detector',
    badge: 'Proposed',
    icon: 'fa-stamp',
    title: 'Archive Forgery Detector',
    summary:
      'Spot planted anachronisms, doctored captions, and forged dates inside authentic historical documents.',
  },
  {
    id: 'archival_map_diff',
    badge: 'Proposed',
    icon: 'fa-map-location-dot',
    title: 'Living Border & Map Diff',
    summary:
      'Scrub treaties and territorial boundaries year by year to watch empires, frontlines, and towns reshape.',
  },
  {
    id: 'diplomatic_crisis_sim',
    badge: 'Proposed',
    icon: 'fa-tower-broadcast',
    title: 'Cabinet Telegram Wire',
    summary:
      'Weigh incoming dispatches under time pressure in a 3-turn historical crisis and compare with the real decision.',
  },
  {
    id: 'examiner_marking_bench',
    badge: 'Proposed',
    icon: 'fa-pen-ruler',
    title: 'Be the Examiner: Marking Bench',
    summary:
      'Grade two anonymous GCSE paragraphs against real examiner level descriptors, spot the ceiling trap, and compare with the moderator verdict.',
  },
  {
    id: 'witness_timeline_clash',
    badge: 'Proposed',
    icon: 'fa-timeline',
    title: 'Clash of Eyewitnesses',
    summary:
      'Reconcile conflicting times, memories, and omissions from three bystanders who watched the same event.',
  },
];

export const LAB_CHANGELOG_NOTES = RESEARCH_LABS_GLOBAL_CHANGELOG;

const SENT_PREFIX = 'hh_rlab_fb_sent_v1_';
const VOTE_STORAGE_KEY = 'hh_rlab_next_vote_v1';

let cachedStats = null;
let statsFetchPromise = null;
const widgetUiState = new Map();

function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function isLabFeedbackAllowed() {
  if (typeof window === 'undefined') return false;
  try {
    if (isKs2PortalSession() || hasOnlyKs2PinnedUnits()) return false;
    if (window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform()) {
      return false;
    }
    const ua = String(window.navigator?.userAgent || '');
    if (/; wv\)/i.test(ua)) return false;
  } catch (_) {}
  return true;
}

export function resolveLabFeedbackEndpoint() {
  if (typeof window !== 'undefined' && window.HH_LAB_FEEDBACK_API_URL) {
    return String(window.HH_LAB_FEEDBACK_API_URL);
  }
  if (typeof window !== 'undefined') {
    const h = window.location.hostname;
    if (h === 'localhost' || h === '127.0.0.1') {
      return 'https://historyrevisionhub.co.uk/api/lab_feedback';
    }
  }
  return '/api/lab_feedback';
}

function getViewportClass() {
  if (typeof window === 'undefined') return 'desktop';
  const w = window.innerWidth || 1280;
  if (w < 640) return 'mobile';
  if (w < 1024) return 'tablet';
  return 'desktop';
}

function makeFeedbackKey(labId, caseId) {
  return `${labId || 'research-labs-hub'}::${caseId || 'hub'}`;
}

export function getSentLabVerdict(labId, caseId = '') {
  try {
    if (typeof localStorage === 'undefined') return '';
    return localStorage.getItem(`${SENT_PREFIX}${labId}_${caseId || 'hub'}`) || '';
  } catch (_) {
    return '';
  }
}

export function getSavedExperimentVote() {
  try {
    if (typeof localStorage === 'undefined') return '';
    return localStorage.getItem(VOTE_STORAGE_KEY) || '';
  } catch (_) {
    return '';
  }
}

export async function fetchLabPublicStats(forceRefresh = false) {
  if (!forceRefresh && cachedStats) return cachedStats;
  if (!forceRefresh && statsFetchPromise) return statsFetchPromise;

  statsFetchPromise = (async () => {
    try {
      const res = await fetch(resolveLabFeedbackEndpoint(), {
        method: 'GET',
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (json && json.ok) {
        cachedStats = {
          totalSignals: Number(json.totalSignals || 0),
          byLab: json.byLab && typeof json.byLab === 'object' ? json.byLab : {},
          votes: json.votes && typeof json.votes === 'object' ? json.votes : {},
        };
        return cachedStats;
      }
    } catch (_) {}
    return cachedStats || { totalSignals: 0, byLab: {}, votes: {} };
  })();

  try {
    return await statsFetchPromise;
  } finally {
    statsFetchPromise = null;
  }
}

export async function submitLabFeedback({ labId, caseId = '', verdict, tags = [], role = 'unspecified' }) {
  const payload = {
    action: 'feedback',
    labId: String(labId || 'research-labs-hub'),
    caseId: String(caseId || ''),
    verdict: String(verdict || ''),
    tags: Array.isArray(tags) ? tags.slice(0, 3) : [],
    role: String(role || 'unspecified'),
    viewportClass: getViewportClass(),
  };

  const res = await fetch(resolveLabFeedbackEndpoint(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json.ok) {
    throw new Error(json.error || 'Could not record feedback right now');
  }

  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(`${SENT_PREFIX}${payload.labId}_${payload.caseId || 'hub'}`, payload.verdict);
    }
  } catch (_) {}

  if (cachedStats) {
    cachedStats = {
      ...cachedStats,
      totalSignals: Number(cachedStats.totalSignals || 0) + 1,
      byLab: {
        ...(cachedStats.byLab || {}),
        [payload.labId]: Number(cachedStats.byLab?.[payload.labId] || 0) + 1,
      },
    };
  }
  return json;
}

export async function submitLabVote(proposalId) {
  const res = await fetch(resolveLabFeedbackEndpoint(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: 'vote',
      proposalId: String(proposalId || ''),
    }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json.ok) {
    throw new Error(json.error || 'Could not record vote right now');
  }

  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(VOTE_STORAGE_KEY, String(proposalId));
    }
  } catch (_) {}

  if (json.votes && typeof json.votes === 'object') {
    cachedStats = {
      totalSignals: Number(cachedStats?.totalSignals || 0),
      byLab: cachedStats?.byLab || {},
      votes: json.votes,
    };
  }
  return json;
}

export async function fetchLabStaffSummary(staffPasskey) {
  const cleanKey = String(staffPasskey || '').trim();
  if (!cleanKey || /^digest:/i.test(cleanKey)) {
    throw new Error('Verified staff passkey required');
  }
  const base = resolveLabFeedbackEndpoint();
  const sep = base.includes('?') ? '&' : '?';
  const res = await fetch(`${base}${sep}summary=staff`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
      'X-Staff-Auth': cleanKey,
    },
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json.ok) {
    throw new Error(json.error || `HTTP ${res.status} loading staff R&D telemetry`);
  }
  return json;
}

function getUiState(key) {
  if (!widgetUiState.has(key)) {
    widgetUiState.set(key, {
      verdict: '',
      tags: [],
      role: 'unspecified',
      submitting: false,
      error: '',
    });
  }
  return widgetUiState.get(key);
}

function renderCardInnerHtml({
  labId,
  caseId = '',
  title = 'How is this Research Lab working?',
  profile = 'analytical',
  isSensitive = false,
  reviewNote = '',
}) {
  const key = makeFeedbackKey(labId, caseId);
  const sentVerdict = getSentLabVerdict(labId, caseId);

  if (sentVerdict) {
    const verdictLabel =
      LAB_VERDICTS.find((v) => v.id === sentVerdict)?.label ||
      LEGACY_VERDICT_LABELS[sentVerdict] ||
      sentVerdict;
    return `
      <div class="hh-rlab-fb-sent-row" role="status" aria-live="polite">
        <span>
          <i class="fa-solid fa-circle-check" aria-hidden="true"></i>
          Thanks — anonymous feedback recorded (${escHtml(verdictLabel)}).
        </span>
        <span class="hh-rlab-fb-privacy-note">Zero PII · Tap-only</span>
      </div>
    `;
  }

  const st = getUiState(key);
  const activeTags = getTagsForFeedbackContext({ profile, isSensitive });

  const verdictsHtml = LAB_VERDICTS.map(
    (v) => `
      <button
        type="button"
        class="hh-rlab-fb-verdict-btn"
        data-lab-fb-verdict="${escHtml(v.id)}"
        aria-pressed="${st.verdict === v.id ? 'true' : 'false'}"
      >
        <i class="fa-solid ${escHtml(v.icon)}" aria-hidden="true"></i>
        <span>${escHtml(v.label)}</span>
      </button>
    `,
  ).join('');

  const step2Html = st.verdict
    ? `
      <div class="hh-rlab-fb-step2">
        <div>
          <div class="hh-rlab-fb-sublabel">Optional quick tags (up to 3)</div>
          <div class="hh-rlab-fb-chips" role="group" aria-label="Optional feedback tags">
            ${activeTags.map((t) => {
              const active = st.tags.includes(t.id);
              return `
                <button
                  type="button"
                  class="hh-rlab-fb-chip"
                  data-lab-fb-tag="${escHtml(t.id)}"
                  aria-pressed="${active ? 'true' : 'false'}"
                >
                  ${escHtml(t.label)}
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <div>
          <div class="hh-rlab-fb-sublabel">Optional tester role</div>
          <div class="hh-rlab-fb-chips" role="group" aria-label="Optional tester role">
            ${LAB_ROLES.map((r) => {
              const active = st.role === r.id;
              return `
                <button
                  type="button"
                  class="hh-rlab-fb-chip"
                  data-lab-fb-role="${escHtml(r.id)}"
                  aria-pressed="${active ? 'true' : 'false'}"
                >
                  ${escHtml(r.label)}
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <div class="hh-rlab-fb-actions">
          <button
            type="button"
            class="hh-rlab-fb-submit"
            data-lab-fb-submit
            ${st.submitting ? 'disabled' : ''}
          >
            <i class="fa-solid fa-paper-plane" aria-hidden="true"></i>
            <span>${st.submitting ? 'Sending…' : 'Send Anonymous Tap Feedback'}</span>
          </button>
          <p class="hh-rlab-fb-privacy-note">
            100% anonymous · Tap-only · Zero cookies or personal data
          </p>
        </div>

        <div class="hh-rlab-fb-status" role="status" aria-live="polite">
          ${st.error ? escHtml(st.error) : ''}
        </div>
      </div>
    `
    : `
      <p class="hh-rlab-fb-privacy-note" style="margin-top:8px;">
        Tap a reaction above — 100% anonymous, tap-only, zero cookies or personal data.
      </p>
      <div class="hh-rlab-fb-status" role="status" aria-live="polite"></div>
    `;

  const reviewNoteHtml = reviewNote
    ? `<p class="hh-rlab-fb-review-note">${escHtml(reviewNote)}</p>`
    : '';

  return `
    <div class="hh-rlab-fb-head">
      <h3 class="hh-rlab-fb-title">
        <i class="fa-solid fa-flask" aria-hidden="true"></i>
        <span>${escHtml(title)}</span>
      </h3>
      <span class="hh-rlab-fb-pill">Tap-Only · Zero PII</span>
    </div>
    ${reviewNoteHtml}
    <div class="hh-rlab-fb-verdicts" role="group" aria-label="${escHtml(title)}">
      ${verdictsHtml}
    </div>
    ${step2Html}
  `;
}

export function renderLabFeedbackStripHtml({
  labId = 'research-labs-hub',
  caseId = '',
  title = 'How is this Research Lab working for you?',
  compact = false,
  profile = 'analytical',
  isSensitive = false,
  reviewNote = '',
} = {}) {
  if (!isLabFeedbackAllowed()) return '';
  const sentVerdict = getSentLabVerdict(labId, caseId);
  return `
    <section
      class="hh-rlab-fb-card ${compact ? 'is-compact' : ''} ${sentVerdict ? 'is-sent' : ''}"
      data-lab-fb-root
      data-lab-fb-lab="${escHtml(labId)}"
      data-lab-fb-case="${escHtml(caseId)}"
      data-lab-fb-title="${escHtml(title)}"
      data-lab-fb-compact="${compact ? '1' : '0'}"
      data-lab-fb-profile="${escHtml(profile)}"
      data-lab-fb-sensitive="${isSensitive ? '1' : '0'}"
      data-lab-fb-review-note="${escHtml(reviewNote)}"
      aria-label="${escHtml(title)}"
    >
      ${renderCardInnerHtml({ labId, caseId, title, profile, isSensitive, reviewNote })}
    </section>
  `;
}

function rerenderWidgetNode(rootNode) {
  if (!rootNode) return;
  const labId = rootNode.dataset.labFbLab || 'research-labs-hub';
  const caseId = rootNode.dataset.labFbCase || '';
  const title = rootNode.dataset.labFbTitle || 'How is this Research Lab working for you?';
  const profile = rootNode.dataset.labFbProfile || 'analytical';
  const isSensitive = rootNode.dataset.labFbSensitive === '1';
  const reviewNote = rootNode.dataset.labFbReviewNote || '';
  const sent = Boolean(getSentLabVerdict(labId, caseId));
  rootNode.classList.toggle('is-sent', sent);
  rootNode.innerHTML = renderCardInnerHtml({ labId, caseId, title, profile, isSensitive, reviewNote });
}

export function bindLabFeedbackContainer(containerEl) {
  if (!containerEl || containerEl.dataset.labFbBound === '1') return;
  containerEl.dataset.labFbBound = '1';

  containerEl.addEventListener('click', async (e) => {
    const rootNode = e.target.closest('[data-lab-fb-root]');
    if (!rootNode) return;

    const labId = rootNode.dataset.labFbLab || 'research-labs-hub';
    const caseId = rootNode.dataset.labFbCase || '';
    const key = makeFeedbackKey(labId, caseId);
    const st = getUiState(key);

    const verdictBtn = e.target.closest('[data-lab-fb-verdict]');
    if (verdictBtn) {
      e.stopPropagation();
      const val = verdictBtn.dataset.labFbVerdict || '';
      st.verdict = st.verdict === val ? '' : val;
      st.error = '';
      rerenderWidgetNode(rootNode);
      return;
    }

    const tagBtn = e.target.closest('[data-lab-fb-tag]');
    if (tagBtn) {
      e.stopPropagation();
      const val = tagBtn.dataset.labFbTag || '';
      if (!val) return;
      const idx = st.tags.indexOf(val);
      if (idx >= 0) {
        st.tags.splice(idx, 1);
      } else {
        if (st.tags.length >= 3) st.tags.shift();
        st.tags.push(val);
      }
      st.error = '';
      rerenderWidgetNode(rootNode);
      return;
    }

    const roleBtn = e.target.closest('[data-lab-fb-role]');
    if (roleBtn) {
      e.stopPropagation();
      const val = roleBtn.dataset.labFbRole || 'unspecified';
      st.role = st.role === val ? 'unspecified' : val;
      st.error = '';
      rerenderWidgetNode(rootNode);
      return;
    }

    const submitBtn = e.target.closest('[data-lab-fb-submit]');
    if (submitBtn && !st.submitting && st.verdict) {
      e.stopPropagation();
      st.submitting = true;
      st.error = '';
      rerenderWidgetNode(rootNode);
      try {
        await submitLabFeedback({
          labId,
          caseId,
          verdict: st.verdict,
          tags: st.tags,
          role: st.role,
        });
        st.submitting = false;
        rerenderWidgetNode(rootNode);
        const globalBadge = document.querySelector('[data-rlab-signals-badge]');
        if (globalBadge && cachedStats) {
          const cnt = Number(cachedStats.totalSignals || 0);
          if (cnt > 0) {
            globalBadge.hidden = false;
            const spanEl = globalBadge.querySelector('[data-rlab-signals-count]');
            if (spanEl) spanEl.textContent = `${cnt.toLocaleString()} tester signal${cnt === 1 ? '' : 's'} logged`;
          }
        }
      } catch (err) {
        st.submitting = false;
        st.error = err?.message || 'Unable to send right now — please try again.';
        rerenderWidgetNode(rootNode);
      }
    }
  });
}
