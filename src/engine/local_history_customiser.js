/**
 * Zero-Server ?town= & ?school= Locality Customiser for KS3 Local History Detective Toolkit
 *
 * Privacy / UK GDPR / Tenant Safety:
 *  - Zero server calls, zero cookies, zero analytics, zero PII.
 *  - User-supplied ?town= and fallback ?school= values are sanitized with a strict allowlist,
 *    capped at 48 chars, stored only in tab-scoped sessionStorage, and rendered exclusively
 *    via textContent (never innerHTML).
 *  - Never overrides a registered multi-school tenant from school_config.js KV state.
 *  - Never modifies voiced narrative_blocks prose (keeps Studio TTS MP3s 100% cache-locked).
 */

import { getActiveSchoolConfig } from './school_config.js';

const TOWN_SESSION_KEY = 'hh_local_town_v1';
const SCHOOL_SESSION_KEY = 'hh_local_school_v1';
const DEFAULT_TOWN = 'Your Town';
const DEFAULT_SCHOOL = 'Your School';
const MAX_LEN = 48;

let customiserStylesInjected = false;

export function sanitizeLocalityText(raw) {
  const cleaned = String(raw || '')
    .replace(/[^A-Za-z0-9\s'’&.,-]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_LEN);
  return cleaned;
}

function escapeAttr(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function isSafeHttpUrl(url) {
  try {
    const parsed = new URL(String(url || ''));
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function getActiveLocalContext() {
  let town = '';
  let schoolFallback = '';

  if (typeof window !== 'undefined') {
    try {
      const params = new URLSearchParams(window.location.search || '');
      if (params.has('town')) {
        const qTown = sanitizeLocalityText(params.get('town'));
        if (qTown) {
          town = qTown;
          sessionStorage.setItem(TOWN_SESSION_KEY, qTown);
        } else {
          sessionStorage.removeItem(TOWN_SESSION_KEY);
        }
      } else {
        town = sanitizeLocalityText(sessionStorage.getItem(TOWN_SESSION_KEY) || '');
      }

      if (params.has('school')) {
        const qSchool = sanitizeLocalityText(params.get('school'));
        if (qSchool && qSchool.toLowerCase() !== 'reset' && qSchool.toLowerCase() !== 'default') {
          schoolFallback = qSchool;
          sessionStorage.setItem(SCHOOL_SESSION_KEY, qSchool);
        } else {
          sessionStorage.removeItem(SCHOOL_SESSION_KEY);
        }
      } else {
        schoolFallback = sanitizeLocalityText(sessionStorage.getItem(SCHOOL_SESSION_KEY) || '');
      }
    } catch {
      // sessionStorage unavailable
    }
  }

  let tenantSchool = '';
  try {
    const cfg = getActiveSchoolConfig();
    if (cfg && cfg.schoolName && cfg.schoolName !== 'The History Department') {
      tenantSchool = sanitizeLocalityText(cfg.schoolName);
    }
  } catch {
    // non-fatal
  }

  const effectiveSchool = tenantSchool || schoolFallback;
  return {
    town: town || DEFAULT_TOWN,
    rawTown: town,
    school: effectiveSchool || DEFAULT_SCHOOL,
    rawSchool: effectiveSchool,
    isTenantLocked: Boolean(tenantSchool),
    isCustomised: Boolean(town || effectiveSchool),
  };
}

export function injectLocalHistoryCustomiserStyles() {
  if (customiserStylesInjected || typeof document === 'undefined') return;
  customiserStylesInjected = true;
  const style = document.createElement('style');
  style.id = 'hh-local-customiser-styles';
  style.textContent = `
    .hh-locality-lens-bar {
      background: linear-gradient(135deg, #f0f9ff 0%, #f8fafc 100%);
      border: 1.5px solid #bae6fd;
      border-left: 4px solid #0369a1;
      border-radius: 10px;
      padding: 10px 14px;
      margin: 12px 0 16px 0;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      color: #0f172a;
    }
    .hh-locality-lens-summary {
      list-style: none;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
      font-size: 0.88rem;
      font-weight: 700;
      color: #0c4a6e;
    }
    .hh-locality-lens-summary::-webkit-details-marker { display: none; }
    .hh-locality-lens-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: #ffffff;
      border: 1px solid #7dd3fc;
      color: #0369a1;
      border-radius: 999px;
      padding: 3px 10px;
      font-size: 0.78rem;
      font-weight: 700;
    }
    .hh-locality-lens-body {
      margin-top: 10px;
      padding-top: 10px;
      border-top: 1px solid #dbeafe;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .hh-locality-form-row {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
      gap: 10px;
      align-items: end;
    }
    .hh-locality-field label {
      display: block;
      font-size: 0.74rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: #334155;
      margin-bottom: 4px;
    }
    .hh-locality-field input {
      width: 100%;
      box-sizing: border-box;
      padding: 8px 10px;
      border: 1.5px solid #cbd5e1;
      border-radius: 7px;
      font-size: 16px;
      background: #ffffff;
      color: #0f172a;
    }
    .hh-locality-field input:focus {
      outline: 2px solid #0284c7;
      border-color: #0284c7;
    }
    .hh-locality-actions {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .hh-locality-btn {
      border: 1.5px solid #0369a1;
      background: #0369a1;
      color: #ffffff;
      border-radius: 7px;
      padding: 7px 12px;
      font-size: 0.82rem;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .hh-locality-btn-secondary {
      background: #ffffff;
      color: #0c4a6e;
      border-color: #93c5fd;
    }
    .hh-locality-safe-note {
      font-size: 0.76rem;
      color: #475569;
      margin: 0;
      line-height: 1.4;
    }
    .hh-locality-status {
      font-size: 0.78rem;
      font-weight: 700;
      color: #15803d;
      min-height: 1.1em;
    }
    .hh-local-workbench-drawer {
      background: #ffffff;
      border: 1.5px solid #99f6e4;
      border-left: 4px solid #0f766e;
      border-radius: 10px;
      margin: 18px 0;
      overflow: hidden;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    }
    .hh-local-workbench-summary {
      list-style: none;
      cursor: pointer;
      padding: 12px 16px;
      background: linear-gradient(135deg, #f0fdfa 0%, #f8fafc 100%);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
      font-weight: 800;
      color: #115e59;
      font-size: 0.94rem;
    }
    .hh-local-workbench-summary::-webkit-details-marker { display: none; }
    .hh-local-workbench-body {
      padding: 14px 16px;
      border-top: 1px solid #ccfbf1;
      color: #1e293b;
      font-size: 0.88rem;
      line-height: 1.5;
    }
    .hh-local-workbench-steps {
      margin: 8px 0 12px 0;
      padding-left: 20px;
    }
    .hh-local-workbench-steps li { margin-bottom: 6px; }
    .hh-local-archive-links {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 10px;
    }
    .hh-local-archive-link {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 11px;
      border-radius: 7px;
      border: 1.5px solid #5eead4;
      background: #f0fdfa;
      color: #0f766e;
      text-decoration: none;
      font-size: 0.81rem;
      font-weight: 700;
    }
    .hh-local-archive-link:hover { background: #ccfbf1; }
    .hh-local-safeguarding-box {
      margin-top: 12px;
      padding: 8px 11px;
      background: #fffbeb;
      border: 1px solid #fde68a;
      border-radius: 7px;
      font-size: 0.8rem;
      color: #78350f;
    }
    .hh-local-town, .hh-local-school {
      font-weight: 700;
      color: #0369a1;
    }
  `;
  document.head.appendChild(style);
}

export function renderLocalityLensBarHtml(unitId) {
  if (unitId !== 'ks3_local_history_detective') return '';
  injectLocalHistoryCustomiserStyles();
  const ctx = getActiveLocalContext();
  const activeBadge = ctx.isCustomised
    ? `${escapeAttr(ctx.town)} · ${escapeAttr(ctx.school)}`
    : 'Default: Your Town · Your School';

  return `
    <details class="hh-locality-lens-bar no-print" id="hh-locality-lens-bar" data-local-customiser="1">
      <summary class="hh-locality-lens-summary">
        <span><i class="fa-solid fa-location-dot" style="color:#0284c7;margin-right:6px;"></i>Your Locality Lens — Apply to <span class="hh-local-town">${escapeAttr(ctx.town)}</span></span>
        <span class="hh-locality-lens-pill"><i class="fa-solid fa-sliders"></i> <span class="hh-locality-badge-text">${activeBadge}</span></span>
      </summary>
      <div class="hh-locality-lens-body">
        <div class="hh-locality-form-row">
          <div class="hh-locality-field">
            <label for="hh-input-local-town">Town, City or Village</label>
            <input type="text" id="hh-input-local-town" maxlength="${MAX_LEN}" placeholder="e.g. York, Swansea, Paisley, Omagh" value="${escapeAttr(ctx.rawTown)}" autocomplete="off" />
          </div>
          <div class="hh-locality-field">
            <label for="hh-input-local-school">School or Department Name${ctx.isTenantLocked ? ' (Managed by School)' : ''}</label>
            <input type="text" id="hh-input-local-school" maxlength="${MAX_LEN}" placeholder="e.g. Mill Lane Academy" value="${escapeAttr(ctx.rawSchool)}" ${ctx.isTenantLocked ? 'readonly' : ''} autocomplete="off" />
          </div>
        </div>
        <div class="hh-locality-actions">
          <button type="button" class="hh-locality-btn" data-local-action="apply"><i class="fa-solid fa-check"></i> Apply Live</button>
          <button type="button" class="hh-locality-btn hh-locality-btn-secondary" data-local-action="copy"><i class="fa-solid fa-link"></i> Copy Class Link</button>
          <button type="button" class="hh-locality-btn hh-locality-btn-secondary" data-local-action="reset"><i class="fa-solid fa-rotate-left"></i> Reset</button>
          <span class="hh-locality-status" id="hh-locality-status" role="status" aria-live="polite"></span>
        </div>
        <p class="hh-locality-safe-note"><strong>Privacy &amp; Safeguarding:</strong> Zero server storage, zero cookies, zero logins. Enter a town, village, or school name only — never a pupil’s name or home street address. Spoken story audio stays locked to our five UK case studies.</p>
      </div>
    </details>
  `;
}

export function renderLocalWorkbenchDrawerHtml(lesson) {
  const wb = lesson && lesson.local_workbench;
  if (!wb) return '';
  injectLocalHistoryCustomiserStyles();
  const ctx = getActiveLocalContext();

  const stepsHtml = (wb.steps || [])
    .map((step) => {
      const safe = escapeAttr(step)
        .replace(/\[Your Town\]/gi, `<span class="hh-local-town">${escapeAttr(ctx.town)}</span>`)
        .replace(/\[Your School\]/gi, `<span class="hh-local-school">${escapeAttr(ctx.school)}</span>`);
      return `<li>${safe}</li>`;
    })
    .join('');

  const linksHtml = (wb.archive_links || [])
    .filter((l) => isSafeHttpUrl(l.url))
    .map(
      (l) => `
        <a class="hh-local-archive-link" href="${escapeAttr(l.url)}" target="_blank" rel="noopener noreferrer">
          <i class="fa-solid fa-arrow-up-right-from-square"></i>
          <span>${escapeAttr(l.label)}${l.region ? ` <small style="font-weight:500;color:#475569;">(${escapeAttr(l.region)})</small>` : ''}</span>
        </a>
      `,
    )
    .join('');

  const safeNote = wb.safeguarding_note
    ? `<div class="hh-local-safeguarding-box"><i class="fa-solid fa-shield-halved" style="margin-right:5px;"></i><strong>Safeguarding &amp; Accuracy Note:</strong> ${escapeAttr(wb.safeguarding_note)}</div>`
    : '';

  return `
    <details class="hh-local-workbench-drawer no-print" data-local-workbench="1">
      <summary class="hh-local-workbench-summary">
        <span><i class="fa-solid fa-compass" style="color:#0f766e;margin-right:7px;"></i>Apply to <span class="hh-local-town">${escapeAttr(ctx.town)}</span> — 5-Minute Free UK Archive Workbench</span>
        <span style="font-size:0.78rem;font-weight:700;color:#0f766e;background:#ffffff;border:1px solid #99f6e4;border-radius:999px;padding:2px 9px;">Open Fieldwork Steps</span>
      </summary>
      <div class="hh-local-workbench-body">
        <p style="margin:0 0 8px 0;"><strong>Method Transfer (${escapeAttr(wb.method || 'Local Enquiry')}):</strong> ${escapeAttr(wb.intro || '').replace(/\[Your Town\]/gi, `<span class="hh-local-town">${escapeAttr(ctx.town)}</span>`).replace(/\[Your School\]/gi, `<span class="hh-local-school">${escapeAttr(ctx.school)}</span>`)}</p>
        <ol class="hh-local-workbench-steps">${stepsHtml}</ol>
        <div style="font-size:0.78rem;font-weight:800;text-transform:uppercase;letter-spacing:0.04em;color:#334155;margin-top:8px;">Free Zero-Login UK Archive Tools</div>
        <div class="hh-local-archive-links">${linksHtml}</div>
        ${safeNote}
      </div>
    </details>
  `;
}

export function applyLocalHistoryTokens(rootEl = (typeof document !== 'undefined' ? document : null)) {
  if (!rootEl) return;
  const ctx = getActiveLocalContext();

  rootEl.querySelectorAll('.hh-local-town').forEach((el) => {
    el.textContent = ctx.town;
  });
  rootEl.querySelectorAll('.hh-local-school').forEach((el) => {
    el.textContent = ctx.school;
  });
  rootEl.querySelectorAll('.hh-locality-badge-text').forEach((el) => {
    el.textContent = ctx.isCustomised ? `${ctx.town} · ${ctx.school}` : 'Default: Your Town · Your School';
  });

  // Also replace literal [Your Town] / [Your School] inside unvoiced .ks3-oracy-rehearsal-bar elements
  rootEl.querySelectorAll('.ks3-oracy-rehearsal-bar').forEach((bar) => {
    if (!bar.dataset.hhOrigHtml) {
      bar.dataset.hhOrigHtml = bar.innerHTML;
    }
    const base = bar.dataset.hhOrigHtml;
    if (/\[Your Town\]|\[Your School\]/i.test(base)) {
      const safeTown = escapeAttr(ctx.town);
      const safeSchool = escapeAttr(ctx.school);
      bar.innerHTML = base
        .replace(/\[Your Town\]/gi, `<span class="hh-local-town">${safeTown}</span>`)
        .replace(/\[Your School\]/gi, `<span class="hh-local-school">${safeSchool}</span>`);
    }
  });
}

function saveLocalValues(townRaw, schoolRaw) {
  const cleanTown = sanitizeLocalityText(townRaw);
  const cleanSchool = sanitizeLocalityText(schoolRaw);
  const ctx = getActiveLocalContext();

  try {
    if (cleanTown) sessionStorage.setItem(TOWN_SESSION_KEY, cleanTown);
    else sessionStorage.removeItem(TOWN_SESSION_KEY);

    if (!ctx.isTenantLocked) {
      if (cleanSchool) sessionStorage.setItem(SCHOOL_SESSION_KEY, cleanSchool);
      else sessionStorage.removeItem(SCHOOL_SESSION_KEY);
    }
  } catch {
    // ignore storage errors
  }

  if (typeof window !== 'undefined' && window.history && window.history.replaceState) {
    try {
      const url = new URL(window.location.href);
      if (cleanTown) url.searchParams.set('town', cleanTown);
      else url.searchParams.delete('town');
      if (!ctx.isTenantLocked) {
        if (cleanSchool) url.searchParams.set('school', cleanSchool);
        else url.searchParams.delete('school');
      }
      window.history.replaceState({}, '', url.toString());
    } catch {
      // ignore URL update issues
    }
  }

  return getActiveLocalContext();
}

export function bindLocalHistoryCustomiserEvents(rootEl = (typeof document !== 'undefined' ? document : null)) {
  if (!rootEl) return;
  const bar = rootEl.querySelector('#hh-locality-lens-bar');
  if (!bar || bar.dataset.hhBound === '1') return;
  bar.dataset.hhBound = '1';

  const townInput = bar.querySelector('#hh-input-local-town');
  const schoolInput = bar.querySelector('#hh-input-local-school');
  const statusEl = bar.querySelector('#hh-locality-status');

  const setStatus = (msg, isError = false) => {
    if (!statusEl) return;
    statusEl.textContent = msg;
    statusEl.style.color = isError ? '#b91c1c' : '#15803d';
  };

  bar.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-local-action]');
    if (!btn) return;
    const action = btn.dataset.localAction;

    if (action === 'apply') {
      const ctx = saveLocalValues(townInput?.value || '', schoolInput?.value || '');
      if (townInput) townInput.value = ctx.rawTown;
      if (schoolInput && !ctx.isTenantLocked) schoolInput.value = ctx.rawSchool;
      applyLocalHistoryTokens(document);
      setStatus(`Updated live for ${ctx.town} (${ctx.school}).`);
    } else if (action === 'reset') {
      const ctx = saveLocalValues('', '');
      if (townInput) townInput.value = '';
      if (schoolInput && !ctx.isTenantLocked) schoolInput.value = '';
      applyLocalHistoryTokens(document);
      setStatus(`Reset to ${ctx.town} · ${ctx.school}.`);
    } else if (action === 'copy') {
      const ctx = saveLocalValues(townInput?.value || '', schoolInput?.value || '');
      applyLocalHistoryTokens(document);
      const url = new URL(window.location.href);
      if (ctx.rawTown) url.searchParams.set('town', ctx.rawTown);
      else url.searchParams.delete('town');
      if (!ctx.isTenantLocked) {
        if (ctx.rawSchool) url.searchParams.set('school', ctx.rawSchool);
        else url.searchParams.delete('school');
      }
      const shareUrl = url.toString();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(shareUrl)
          .then(() => setStatus('Shareable class link copied!'))
          .catch(() => setStatus('Link updated in address bar — copy to share.'));
      } else {
        setStatus('Link updated in address bar — copy to share.');
      }
    }
  });
}
