/**
 * Staff "School Controls" Modal
 * Allows each school's Staff Key (or the Platform Owner) to toggle visible courses,
 * enable/disable the Games Hub, individual games, Escape Rooms, Chess Club,
 * Term Challenge banner, and Pupil Access Code.
 */

import { CANONICAL_COURSES } from './mobile_app_shell.js';
import {
  ARCADE_GAME_CATALOG_META,
  LOCAL_HISTORY_PACKS_CATALOG,
  getActiveSchoolSlug,
  getActiveSchoolConfig,
  getSavedSchoolStaffSession,
  clearSavedSchoolStaffSession,
  verifySchoolStaffKey,
  fetchSchoolConfigDirect,
  saveSchoolConfig,
  listSchools,
  createSchool,
  deleteSchool,
  applySchoolBrandingAndNavGuards,
  normalizeSchoolSlug,
} from './engine/school_config.js';
import { isStaffModeActive } from './data/unit_resources_catalog.js';

const COURSE_GROUPS = [
  { key: 'ks2', label: 'Key Stage 2 (Primary)', filter: (c) => c.group === 'ks2' },
  { key: 'ks3', label: 'Key Stage 3', filter: (c) => c.group === 'ks3' },
  {
    key: 'edexcel',
    label: 'Edexcel GCSE (1HI0)',
    filter: (c) => c.group === 'gcse' && String(c.badge || '').startsWith('Edexcel'),
  },
  {
    key: 'aqa',
    label: 'AQA GCSE (8145)',
    filter: (c) => c.group === 'gcse' && String(c.badge || '').startsWith('AQA'),
  },
  {
    key: 'ocr',
    label: 'OCR GCSE Ancient (J198)',
    filter: (c) => c.group === 'gcse' && String(c.badge || '').startsWith('OCR'),
  },
  {
    key: 'cie',
    label: 'Cambridge IGCSE (0470/0977)',
    filter: (c) => c.group === 'gcse' && String(c.badge || '').startsWith('CIE'),
  },
  {
    key: 'igcse_edexcel',
    label: 'Pearson Edexcel IGCSE (4HI1)',
    filter: (c) => c.group === 'gcse' && String(c.badge || '').includes('4HI1'),
  },
];

function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getSchoolPreviewUrl(slug) {
  if (typeof window === 'undefined') return `https://${slug}.historystep.co.uk`;
  const host = window.location.hostname || '';
  if (host === 'localhost' || host === '127.0.0.1') {
    const u = new URL(window.location.href);
    if (slug === 'default') {
      u.searchParams.set('school', 'reset');
    } else {
      u.searchParams.set('school', slug);
    }
    return u.toString();
  }
  return slug === 'default'
    ? 'https://historystep.co.uk'
    : `https://${slug}.historystep.co.uk`;
}

function getInitialModalSlug() {
  return getActiveSchoolSlug() || 'default';
}

export async function openSchoolControlsModal() {
  if (typeof document === 'undefined') return;
  const existing = document.getElementById('hh-school-controls-modal');
  if (existing) existing.remove();

  const overlay = document.createElement('div');
  overlay.id = 'hh-school-controls-modal';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', 'School Controls');
  overlay.style.cssText =
    'position:fixed;inset:0;z-index:999985;background:rgba(15,23,42,0.72);backdrop-filter:blur(5px);display:flex;align-items:center;justify-content:center;padding:16px;';

  const modalState = {
    session: getSavedSchoolStaffSession(),
    activeTab: 'settings', // 'settings' | 'schools'
    editingSlug: getInitialModalSlug(),
    config: getActiveSchoolConfig(),
    schoolsList: [],
    statusMsg: '',
    statusTone: 'info',
  };

  function closeModal() {
    document.removeEventListener('keydown', onKeyDown);
    overlay.remove();
  }

  function onKeyDown(e) {
    if (e.key === 'Escape') closeModal();
  }
  document.addEventListener('keydown', onKeyDown);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeModal();
  });

  document.body.appendChild(overlay);

  async function loadTargetSchool(slug) {
    const res = await fetchSchoolConfigDirect(slug);
    if (res.ok && res.config) {
      modalState.editingSlug = slug;
      modalState.config = res.config;
    }
  }

  async function loadSchoolsRegistry() {
    if (modalState.session?.role !== 'super_admin') return;
    const res = await listSchools();
    if (res.ok && Array.isArray(res.schools)) {
      modalState.schoolsList = res.schools;
    }
  }

  function renderAuthGate() {
    overlay.style.padding = '16px';
    const slug = getActiveSchoolSlug();
    const hostHint =
      slug === 'default' ? 'historystep.co.uk' : `${slug}.historystep.co.uk`;

    overlay.innerHTML = `
      <div style="background:#ffffff;color:#0f172a;border-radius:16px;max-width:440px;width:100%;padding:26px 24px;box-shadow:0 24px 56px rgba(0,0,0,0.34);border:1px solid #e2e8f0;">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;">
          <div style="display:flex;align-items:center;gap:10px;">
            <span style="width:38px;height:38px;border-radius:10px;background:#ecfdf5;color:#059669;display:inline-flex;align-items:center;justify-content:center;font-size:1.05rem;">
              <i class="fa-solid fa-sliders"></i>
            </span>
            <div>
              <h3 style="margin:0;font-size:1.12rem;font-weight:800;">School Controls</h3>
              <div style="font-size:0.75rem;color:#64748b;font-weight:600;">${escHtml(hostHint)}</div>
            </div>
          </div>
          <button type="button" id="hh-sc-close" aria-label="Close" style="background:#f1f5f9;border:none;border-radius:8px;width:32px;height:32px;cursor:pointer;font-size:1rem;color:#475569;">✕</button>
        </div>

        <p style="margin:0 0 14px 0;font-size:0.86rem;color:#475569;line-height:1.45;">
          Enter your <strong>School Staff Key</strong> or <strong>Platform Owner Key</strong> to manage visible courses, Games Hub locks, and access codes.
        </p>

        <form id="hh-sc-auth-form" style="display:flex;flex-direction:column;gap:10px;">
          <input id="hh-sc-key-input" type="password" autocomplete="current-password" placeholder="Enter Staff Key..."
            style="width:100%;box-sizing:border-box;padding:11px 13px;font-size:16px;border:1.5px solid #cbd5e1;border-radius:10px;color:#0f172a;background:#f8fafc;" />
          <div id="hh-sc-auth-err" style="display:none;color:#dc2626;font-size:0.82rem;font-weight:600;"></div>
          <button type="submit" id="hh-sc-auth-btn" style="padding:11px 16px;font-size:0.92rem;font-weight:700;background:#0f172a;color:#ffffff;border:none;border-radius:10px;cursor:pointer;">
            Unlock School Controls
          </button>
        </form>
      </div>
    `;

    overlay.querySelector('#hh-sc-close')?.addEventListener('click', closeModal);
    const keyInput = overlay.querySelector('#hh-sc-key-input');
    const errEl = overlay.querySelector('#hh-sc-auth-err');
    const btn = overlay.querySelector('#hh-sc-auth-btn');
    setTimeout(() => keyInput?.focus(), 50);

    overlay.querySelector('#hh-sc-auth-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const rawKey = keyInput?.value || '';
      if (!rawKey.trim()) return;
      if (btn) {
        btn.disabled = true;
        btn.textContent = 'Verifying...';
      }
      const res = await verifySchoolStaffKey(slug, rawKey);
      if (res.ok) {
        modalState.session = { role: res.role, slug: res.slug, digest: res.digest };
        await loadTargetSchool(modalState.editingSlug);
        if (res.role === 'super_admin') await loadSchoolsRegistry();
        renderBody();
      } else {
        if (errEl) {
          errEl.textContent = res.error || 'Staff key not recognised.';
          errEl.style.display = 'block';
        }
        if (btn) {
          btn.disabled = false;
          btn.textContent = 'Unlock School Controls';
        }
      }
    });
  }

  function renderSettingsTab(cfg) {
    const isSuper = modalState.session?.role === 'super_admin';
    const enabledSet = Array.isArray(cfg.enabledUnits)
      ? new Set(cfg.enabledUnits)
      : new Set(CANONICAL_COURSES.map((c) => c.id));
    const allowedGameSet = Array.isArray(cfg.allowedGames)
      ? new Set(cfg.allowedGames)
      : new Set(ARCADE_GAME_CATALOG_META.map((g) => g.id));
    const localPackSet = Array.isArray(cfg.localHistoryPacks)
      ? new Set(cfg.localHistoryPacks)
      : new Set();

    const schoolSwitcherHtml =
      isSuper && modalState.schoolsList.length > 0
        ? `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;background:#eff6ff;border:1px solid #bfdbfe;border-radius:10px;padding:10px 12px;margin-bottom:14px;">
        <label for="hh-sc-school-select" style="font-size:0.82rem;font-weight:700;color:#1e3a8a;">
          <i class="fa-solid fa-building-columns" style="margin-right:5px;"></i>Editing School:
        </label>
        <select id="hh-sc-school-select" style="flex:1;min-width:200px;padding:7px 10px;border-radius:8px;border:1px solid #93c5fd;font-size:16px;font-weight:600;color:#0f172a;background:#fff;">
          ${modalState.schoolsList
            .map(
              (s) =>
                `<option value="${escHtml(s.slug)}" ${s.slug === modalState.editingSlug ? 'selected' : ''}>${escHtml(s.schoolName)} (${escHtml(s.slug)})</option>`,
            )
            .join('')}
        </select>
      </div>
    `
        : '';

    const gamesRowsHtml = ARCADE_GAME_CATALOG_META.map(
      (g) => `
      <label style="display:flex;align-items:center;gap:8px;padding:7px 10px;border:1px solid #e2e8f0;border-radius:8px;background:#f8fafc;cursor:pointer;font-size:0.82rem;font-weight:600;">
        <input type="checkbox" class="hh-sc-game-cb" value="${escHtml(g.id)}" ${allowedGameSet.has(g.id) ? 'checked' : ''} style="width:16px;height:16px;accent-color:#2563eb;" />
        <span>${g.emoji} ${escHtml(g.title)}</span>
      </label>
    `,
    ).join('');

    const localPacksRowsHtml = LOCAL_HISTORY_PACKS_CATALOG.map(
      (pack) => `
      <label style="display:flex;align-items:flex-start;gap:10px;padding:10px 12px;border:1.5px solid ${localPackSet.has(pack.id) ? '#86efac' : '#cbd5e1'};border-radius:10px;background:${localPackSet.has(pack.id) ? '#f0fdf4' : '#f8fafc'};cursor:pointer;">
        <input type="checkbox" class="hh-sc-local-pack-cb" value="${escHtml(pack.id)}" ${localPackSet.has(pack.id) ? 'checked' : ''} style="margin-top:3px;width:17px;height:17px;accent-color:#059669;flex-shrink:0;" />
        <span style="display:block;">
          <strong style="display:inline-flex;align-items:center;gap:6px;font-size:0.85rem;color:#0f172a;">
            <span>${pack.emoji}</span>
            <span>${escHtml(pack.title)}</span>
            <span style="font-size:0.7rem;font-weight:700;padding:1px 7px;border-radius:999px;background:#dcfce7;color:#166534;">${escHtml(pack.regionLabel)}</span>
          </strong>
          <span style="display:block;font-size:0.76rem;color:#475569;line-height:1.4;margin-top:3px;">${escHtml(pack.description)}</span>
        </span>
      </label>
    `,
    ).join('');

    const courseGroupsHtml = COURSE_GROUPS.map((grp) => {
      const list = CANONICAL_COURSES.filter(grp.filter);
      return `
        <div style="border:1px solid #e2e8f0;border-radius:10px;padding:12px;margin-bottom:10px;background:#ffffff;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
            <strong style="font-size:0.84rem;color:#0f172a;">${escHtml(grp.label)}</strong>
            <div style="display:flex;gap:6px;">
              <button type="button" class="hh-sc-grp-all" data-group="${grp.key}" style="padding:3px 9px;font-size:0.72rem;font-weight:700;background:#eff6ff;color:#1d4ed8;border:1px solid #bfdbfe;border-radius:6px;cursor:pointer;">Select All</button>
              <button type="button" class="hh-sc-grp-none" data-group="${grp.key}" style="padding:3px 9px;font-size:0.72rem;font-weight:700;background:#f8fafc;color:#475569;border:1px solid #cbd5e1;border-radius:6px;cursor:pointer;">Clear</button>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:8px;">
            ${list
              .map(
                (c) => `
              <label style="display:flex;align-items:flex-start;gap:7px;padding:5px 7px;border-radius:7px;font-size:0.78rem;line-height:1.3;cursor:pointer;background:#f8fafc;border:1px solid #f1f5f9;">
                <input type="checkbox" class="hh-sc-unit-cb" data-group="${grp.key}" value="${escHtml(c.id)}" ${enabledSet.has(c.id) ? 'checked' : ''} style="margin-top:2px;width:15px;height:15px;accent-color:#059669;flex-shrink:0;" />
                <span>${escHtml(c.title)}</span>
              </label>
            `,
              )
              .join('')}
          </div>
        </div>
      `;
    }).join('');

    return `
      ${schoolSwitcherHtml}

      <div style="display:flex;flex-direction:column;gap:16px;">
        <!-- Section A: School Branding -->
        <section style="border:1px solid #e2e8f0;border-radius:12px;padding:14px;background:#f8fafc;">
          <h4 style="margin:0 0 8px 0;font-size:0.88rem;font-weight:800;color:#0f172a;">1. School / Department Name</h4>
          <input id="hh-sc-school-name" type="text" maxlength="80" value="${escHtml(cfg.schoolName || 'The History Department')}"
            style="width:100%;box-sizing:border-box;padding:9px 12px;font-size:16px;border:1.5px solid #cbd5e1;border-radius:9px;background:#fff;color:#0f172a;font-weight:600;" />
          <div style="margin-top:5px;font-size:0.74rem;color:#64748b;">Shown in the portal sidebar and printable workbook headers.</div>
        </section>

        <!-- Section A2: Classroom Book Format -->
        <section style="border:1px solid #e2e8f0;border-radius:12px;padding:14px;background:#ffffff;">
          <h4 style="margin:0 0 6px 0;font-size:0.88rem;font-weight:800;color:#0f172a;">Classroom Book Format</h4>
          <p style="margin:0 0 10px 0;font-size:0.77rem;color:#64748b;line-height:1.45;">
            Choose whether pupils write inside printed unit workbooks or standard exercise books alongside paper textbooks. <em>Currently taught frozen KS3 units remain on printed workbooks until lifted.</em>
          </p>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:8px;">
            <label style="display:flex;align-items:flex-start;gap:9px;padding:10px 12px;border:1.5px solid ${cfg.classroomBookFormat !== 'exercise_book' ? '#2563eb' : '#cbd5e1'};border-radius:10px;background:${cfg.classroomBookFormat !== 'exercise_book' ? '#eff6ff' : '#f8fafc'};cursor:pointer;font-size:0.83rem;">
              <input type="radio" name="hh-sc-book-format" value="workbook" ${cfg.classroomBookFormat !== 'exercise_book' ? 'checked' : ''} style="margin-top:3px;width:16px;height:16px;accent-color:#2563eb;flex-shrink:0;" />
              <span>
                <strong style="display:block;color:#0f172a;">Printed Workbooks (Default)</strong>
                <span style="display:block;font-size:0.75rem;color:#475569;margin-top:2px;">Shows Workbook page numbers alongside Textbooks across lessons, Cover &amp; Homework Studios.</span>
              </span>
            </label>
            <label style="display:flex;align-items:flex-start;gap:9px;padding:10px 12px;border:1.5px solid ${cfg.classroomBookFormat === 'exercise_book' ? '#059669' : '#cbd5e1'};border-radius:10px;background:${cfg.classroomBookFormat === 'exercise_book' ? '#f0fdf4' : '#f8fafc'};cursor:pointer;font-size:0.83rem;">
              <input type="radio" name="hh-sc-book-format" value="exercise_book" ${cfg.classroomBookFormat === 'exercise_book' ? 'checked' : ''} style="margin-top:3px;width:16px;height:16px;accent-color:#059669;flex-shrink:0;" />
              <span>
                <strong style="display:block;color:#0f172a;">Exercise Books + Paper Textbooks</strong>
                <span style="display:block;font-size:0.75rem;color:#475569;margin-top:2px;">Hides workbook page badges, switches labels to Exercise Book tasks, and adapts Cover &amp; Homework Studios.</span>
              </span>
            </label>
          </div>
        </section>

        <!-- Section B: Games & Features -->
        <section style="border:1px solid #e2e8f0;border-radius:12px;padding:14px;background:#ffffff;">
          <h4 style="margin:0 0 10px 0;font-size:0.88rem;font-weight:800;color:#0f172a;">2. Games Hub &amp; Feature Controls</h4>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px;margin-bottom:12px;">
            <label style="display:flex;align-items:center;gap:9px;padding:9px 11px;border:1.5px solid #cbd5e1;border-radius:9px;cursor:pointer;font-size:0.84rem;font-weight:700;background:#f8fafc;">
              <input type="checkbox" id="hh-sc-games-hub" ${cfg.gamesHubEnabled !== false ? 'checked' : ''} style="width:17px;height:17px;accent-color:#2563eb;" />
              <span>🎮 Games Hub (Master Switch)</span>
            </label>
            <label style="display:flex;align-items:center;gap:9px;padding:9px 11px;border:1.5px solid #cbd5e1;border-radius:9px;cursor:pointer;font-size:0.84rem;font-weight:700;background:#f8fafc;">
              <input type="checkbox" id="hh-sc-escape-rooms" ${cfg.escapeRoomsEnabled !== false ? 'checked' : ''} style="width:17px;height:17px;accent-color:#2563eb;" />
              <span>🔐 History Escape Rooms</span>
            </label>
            <label style="display:flex;align-items:center;gap:9px;padding:9px 11px;border:1.5px solid #cbd5e1;border-radius:9px;cursor:pointer;font-size:0.84rem;font-weight:700;background:#f8fafc;">
              <input type="checkbox" id="hh-sc-chess-club" ${cfg.chessClubEnabled !== false ? 'checked' : ''} style="width:17px;height:17px;accent-color:#2563eb;" />
              <span>♟️ Chess Club</span>
            </label>
          </div>

          <div id="hh-sc-games-grid-wrap" style="transition:opacity 0.15s;${cfg.gamesHubEnabled === false ? 'opacity:0.45;' : ''}">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
              <span style="font-size:0.78rem;font-weight:700;color:#475569;">Allowed Individual Games:</span>
              <div style="display:flex;gap:6px;">
                <button type="button" id="hh-sc-games-all" style="padding:2px 8px;font-size:0.72rem;font-weight:700;background:#eff6ff;color:#1d4ed8;border:1px solid #bfdbfe;border-radius:6px;cursor:pointer;">All</button>
                <button type="button" id="hh-sc-games-none" style="padding:2px 8px;font-size:0.72rem;font-weight:700;background:#f8fafc;color:#475569;border:1px solid #cbd5e1;border-radius:6px;cursor:pointer;">None</button>
              </div>
            </div>
            <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(175px,1fr));gap:6px;">
              ${gamesRowsHtml}
            </div>
          </div>
        </section>

        <!-- Section B2: Regional Local History Packs (Go Deeper) -->
        <section style="border:1px solid #e2e8f0;border-radius:12px;padding:14px;background:#ffffff;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
            <h4 style="margin:0;font-size:0.88rem;font-weight:800;color:#0f172a;">3. Regional Local History Packs (Go Deeper)</h4>
            <span id="hh-sc-local-packs-pill" style="font-size:0.72rem;font-weight:700;background:${localPackSet.size > 0 ? '#ecfdf5' : '#f1f5f9'};color:${localPackSet.size > 0 ? '#047857' : '#475569'};border:1px solid ${localPackSet.size > 0 ? '#a7f3d0' : '#cbd5e1'};padding:2px 9px;border-radius:999px;">
              ${localPackSet.size > 0 ? `${localPackSet.size} Regional Pack Active` : 'National Core Only (0 Local Packs)'}
            </span>
          </div>
          <p style="margin:0 0 10px 0;font-size:0.77rem;color:#64748b;line-height:1.45;">
            Toggle regional <strong>Go Deeper</strong> case studies ON for your local area or OFF for a 100% national view. Works immediately on the main site and transfers automatically to school subdomains.
          </p>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px;">
            ${localPacksRowsHtml}
          </div>
        </section>

        <!-- Section C: Visible Courses -->
        <section style="border:1px solid #e2e8f0;border-radius:12px;padding:14px;background:#f8fafc;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <h4 style="margin:0;font-size:0.88rem;font-weight:800;color:#0f172a;">4. Visible Courses &amp; Units</h4>
              <span id="hh-sc-unit-counter" style="font-size:0.74rem;font-weight:700;background:#ecfdf5;color:#047857;border:1px solid #a7f3d0;padding:2px 8px;border-radius:999px;"></span>
            </div>
            <button type="button" id="hh-sc-units-all" style="padding:4px 10px;font-size:0.74rem;font-weight:700;background:#0f172a;color:#fff;border:none;border-radius:7px;cursor:pointer;">Enable All ${CANONICAL_COURSES.length} Courses</button>
          </div>
          ${courseGroupsHtml}
        </section>

        <!-- Section D: Access & Keys -->
        <section style="border:1px solid #e2e8f0;border-radius:12px;padding:14px;background:#ffffff;">
          <h4 style="margin:0 0 10px 0;font-size:0.88rem;font-weight:800;color:#0f172a;">5. Pupil Access Code &amp; Staff Key</h4>
          <label style="display:flex;align-items:flex-start;gap:9px;margin-bottom:10px;cursor:pointer;font-size:0.83rem;">
            <input type="checkbox" id="hh-sc-require-code" ${cfg.requireAccessCode ? 'checked' : ''} style="margin-top:2px;width:16px;height:16px;accent-color:#2563eb;" />
            <span>
              <strong>Require Pupil School Access Code</strong><br />
              <span style="font-size:0.75rem;color:#64748b;">Leave unticked for open access; tick when you want pupils to enter a 1-word code once per device.</span>
            </span>
          </label>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;">
            <div>
              <label style="display:block;font-size:0.76rem;font-weight:700;color:#334155;margin-bottom:4px;">
                Set / Change Pupil Access Code
                ${cfg.hasAccessCode ? '<span style="color:#059669;margin-left:4px;">(Code currently set)</span>' : ''}
              </label>
              <div style="display:flex;gap:6px;">
                <input id="hh-sc-new-code" type="text" placeholder="e.g. OAK26" autocomplete="off"
                  style="flex:1;padding:8px 10px;font-size:16px;border:1px solid #cbd5e1;border-radius:8px;" />
                ${
                  cfg.hasAccessCode
                    ? `<button type="button" id="hh-sc-clear-code" style="padding:7px 10px;font-size:0.75rem;font-weight:700;background:#fef2f2;color:#dc2626;border:1px solid #fecaca;border-radius:8px;cursor:pointer;">Clear</button>`
                    : ''
                }
              </div>
            </div>
            <div>
              <label style="display:block;font-size:0.76rem;font-weight:700;color:#334155;margin-bottom:4px;">
                Set / Rotate School Staff Key
                ${cfg.hasCustomStaffKey ? '<span style="color:#2563eb;margin-left:4px;">(Custom Key active)</span>' : ''}
              </label>
              <input id="hh-sc-new-staff-key" type="password" placeholder="Leave blank to keep existing" autocomplete="new-password"
                style="width:100%;box-sizing:border-box;padding:8px 10px;font-size:16px;border:1px solid #cbd5e1;border-radius:8px;" />
            </div>
          </div>
        </section>
      </div>
    `;
  }

  function renderSchoolsTab() {
    const cardsHtml = modalState.schoolsList
      .map((s) => {
        const unitCountLabel =
          s.enabledUnitsCount === null ? 'All courses' : `${s.enabledUnitsCount} courses`;
        const localPacksCount = Array.isArray(s.localHistoryPacks) ? s.localHistoryPacks.length : 0;
        const localPackLabel =
          localPacksCount > 0 ? `${localPacksCount} Local Pack${localPacksCount > 1 ? 's' : ''}` : 'National Only';
        const canDelete = s.slug !== 'default' && s.slug !== 'demo';
        const previewUrl = getSchoolPreviewUrl(s.slug);
        return `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:12px 14px;border:1px solid #e2e8f0;border-radius:10px;background:#ffffff;">
            <div style="min-width:200px;flex:1;">
              <div style="font-weight:800;font-size:0.92rem;color:#0f172a;">${escHtml(s.schoolName)}</div>
              <div style="font-size:0.75rem;color:#64748b;margin-top:2px;">
                <code>${escHtml(s.slug)}</code> &bull; ${escHtml(unitCountLabel)} &bull; ${escHtml(localPackLabel)} &bull; Games ${s.gamesHubEnabled ? 'ON' : 'OFF'} &bull; ${s.requireAccessCode ? 'Code Locked' : 'Open'}
              </div>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button type="button" class="hh-sc-edit-school" data-slug="${escHtml(s.slug)}" style="padding:6px 10px;font-size:0.76rem;font-weight:700;background:#eff6ff;color:#1d4ed8;border:1px solid #bfdbfe;border-radius:7px;cursor:pointer;">Edit</button>
              <button type="button" class="hh-sc-copy-school" data-url="${escHtml(previewUrl)}" style="padding:6px 10px;font-size:0.76rem;font-weight:700;background:#f8fafc;color:#334155;border:1px solid #cbd5e1;border-radius:7px;cursor:pointer;">Copy Link</button>
              <a href="${escHtml(previewUrl)}" style="padding:6px 10px;font-size:0.76rem;font-weight:700;background:#ecfdf5;color:#047857;border:1px solid #a7f3d0;border-radius:7px;text-decoration:none;">Preview</a>
              ${
                canDelete
                  ? `<button type="button" class="hh-sc-del-school" data-slug="${escHtml(s.slug)}" style="padding:6px 10px;font-size:0.76rem;font-weight:700;background:#fef2f2;color:#dc2626;border:1px solid #fecaca;border-radius:7px;cursor:pointer;">Delete</button>`
                  : ''
              }
            </div>
          </div>
        `;
      })
      .join('');

    return `
      <div style="display:flex;flex-direction:column;gap:14px;">
        <div style="border:1.5px solid #bfdbfe;border-radius:12px;padding:14px;background:#eff6ff;">
          <h4 style="margin:0 0 10px 0;font-size:0.9rem;font-weight:800;color:#1e3a8a;">+ Create Pilot School</h4>
          <form id="hh-sc-create-form" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:8px;align-items:end;">
            <div>
              <label style="display:block;font-size:0.74rem;font-weight:700;color:#1e3a8a;margin-bottom:3px;">Subdomain Slug</label>
              <input id="hh-sc-new-slug" type="text" placeholder="e.g. oakwood" required style="width:100%;box-sizing:border-box;padding:8px 10px;font-size:16px;border:1px solid #93c5fd;border-radius:8px;background:#fff;" />
            </div>
            <div>
              <label style="display:block;font-size:0.74rem;font-weight:700;color:#1e3a8a;margin-bottom:3px;">School Name</label>
              <input id="hh-sc-new-sname" type="text" placeholder="e.g. Oakwood Prep" required style="width:100%;box-sizing:border-box;padding:8px 10px;font-size:16px;border:1px solid #93c5fd;border-radius:8px;background:#fff;" />
            </div>
            <div>
              <label style="display:block;font-size:0.74rem;font-weight:700;color:#1e3a8a;margin-bottom:3px;">School Staff Key</label>
              <input id="hh-sc-new-skey" type="text" placeholder="e.g. oakwood-staff-26" style="width:100%;box-sizing:border-box;padding:8px 10px;font-size:16px;border:1px solid #93c5fd;border-radius:8px;background:#fff;" />
            </div>
            <div>
              <label style="display:block;font-size:0.74rem;font-weight:700;color:#1e3a8a;margin-bottom:3px;">Pupil Code (optional)</label>
              <input id="hh-sc-new-pcode" type="text" placeholder="e.g. OAK26" style="width:100%;box-sizing:border-box;padding:8px 10px;font-size:16px;border:1px solid #93c5fd;border-radius:8px;background:#fff;" />
            </div>
            <button type="submit" style="padding:9px 14px;font-size:0.84rem;font-weight:700;background:#1d4ed8;color:#fff;border:none;border-radius:8px;cursor:pointer;">Create Pilot School</button>
          </form>
        </div>

        <div style="display:flex;flex-direction:column;gap:8px;">
          ${cardsHtml || '<div style="font-size:0.84rem;color:#64748b;">No schools registered yet.</div>'}
        </div>
      </div>
    `;
  }

  function renderBody() {
    overlay.style.padding = '0';
    const isSuper = modalState.session?.role === 'super_admin';
    const cfg = modalState.config || getActiveSchoolConfig();
    const slugBadge =
      modalState.editingSlug === 'default'
        ? 'historystep.co.uk'
        : `${modalState.editingSlug}.historystep.co.uk`;

    overlay.innerHTML = `
      <div style="background:#f1f5f9;color:#0f172a;border-radius:0;max-width:none;width:100%;height:100%;max-height:none;display:flex;flex-direction:column;border:none;overflow:hidden;">
        <!-- Full-Width Header -->
        <div style="border-bottom:1px solid #e2e8f0;background:#ffffff;padding:14px 24px;flex-shrink:0;">
          <div style="max-width:1160px;margin:0 auto;width:100%;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
            <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
              <span style="width:38px;height:38px;border-radius:10px;background:#ecfdf5;color:#059669;display:inline-flex;align-items:center;justify-content:center;font-size:1.05rem;">
                <i class="fa-solid fa-sliders"></i>
              </span>
              <div>
                <h3 style="margin:0;font-size:1.15rem;font-weight:800;">School Controls</h3>
                <div style="font-size:0.75rem;color:#64748b;font-weight:600;">${escHtml(slugBadge)}</div>
              </div>
              ${
                isSuper
                  ? `<div style="display:inline-flex;gap:4px;margin-left:8px;background:#e2e8f0;padding:3px;border-radius:9px;">
                      <button type="button" id="hh-sc-tab-settings" style="padding:6px 13px;font-size:0.8rem;font-weight:700;border:none;border-radius:6px;cursor:pointer;background:${modalState.activeTab === 'settings' ? '#ffffff' : 'transparent'};color:#0f172a;box-shadow:${modalState.activeTab === 'settings' ? '0 1px 3px rgba(0,0,0,0.08)' : 'none'};">School Settings</button>
                      <button type="button" id="hh-sc-tab-schools" style="padding:6px 13px;font-size:0.8rem;font-weight:700;border:none;border-radius:6px;cursor:pointer;background:${modalState.activeTab === 'schools' ? '#ffffff' : 'transparent'};color:#0f172a;box-shadow:${modalState.activeTab === 'schools' ? '0 1px 3px rgba(0,0,0,0.08)' : 'none'};">Pilot Schools (${modalState.schoolsList.length})</button>
                    </div>`
                  : ''
              }
            </div>
            <div style="display:flex;align-items:center;gap:8px;">
              <button type="button" id="hh-sc-lock" title="Lock School Controls" style="padding:7px 12px;font-size:0.78rem;font-weight:700;background:#f8fafc;color:#475569;border:1px solid #cbd5e1;border-radius:8px;cursor:pointer;">Lock</button>
              <button type="button" id="hh-sc-close" aria-label="Back to Hub" style="padding:7px 14px;font-size:0.82rem;font-weight:700;background:#0f172a;color:#ffffff;border:none;border-radius:8px;cursor:pointer;display:inline-flex;align-items:center;gap:6px;">
                <i class="fa-solid fa-arrow-left"></i> <span>Back to Hub</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Scrollable Full-Height Body -->
        <div style="padding:24px;overflow-y:auto;flex:1;">
          <div style="max-width:1160px;margin:0 auto;width:100%;">
            ${modalState.activeTab === 'schools' && isSuper ? renderSchoolsTab() : renderSettingsTab(cfg)}
          </div>
        </div>

        <!-- Pinned Full-Width Footer -->
        <div style="border-top:1px solid #e2e8f0;background:#ffffff;padding:14px 24px;flex-shrink:0;">
          <div style="max-width:1160px;margin:0 auto;width:100%;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
            <div id="hh-sc-status" style="font-size:0.84rem;font-weight:600;color:${modalState.statusTone === 'error' ? '#dc2626' : '#059669'};">
              ${escHtml(modalState.statusMsg)}
            </div>
            ${
              modalState.activeTab === 'settings'
                ? `<button type="button" id="hh-sc-save-btn" style="padding:10px 22px;font-size:0.92rem;font-weight:800;background:#059669;color:#ffffff;border:none;border-radius:9px;cursor:pointer;box-shadow:0 2px 8px rgba(5,150,105,0.25);">
                    Save &amp; Apply Live
                  </button>`
                : `<button type="button" id="hh-sc-done-btn" style="padding:10px 20px;font-size:0.9rem;font-weight:700;background:#0f172a;color:#ffffff;border:none;border-radius:9px;cursor:pointer;">Back to Hub</button>`
            }
          </div>
        </div>
      </div>
    `;

    bindBodyEvents();
  }

  function updateUnitCounter() {
    const counter = overlay.querySelector('#hh-sc-unit-counter');
    if (!counter) return;
    const allCbs = overlay.querySelectorAll('.hh-sc-unit-cb');
    const checked = overlay.querySelectorAll('.hh-sc-unit-cb:checked');
    counter.textContent =
      checked.length === allCbs.length
        ? `All ${allCbs.length} courses visible`
        : `${checked.length} of ${allCbs.length} courses selected`;
  }

  function bindBodyEvents() {
    overlay.querySelector('#hh-sc-close')?.addEventListener('click', closeModal);
    overlay.querySelector('#hh-sc-done-btn')?.addEventListener('click', closeModal);
    overlay.querySelector('#hh-sc-lock')?.addEventListener('click', () => {
      clearSavedSchoolStaffSession();
      modalState.session = null;
      renderAuthGate();
    });

    overlay.querySelector('#hh-sc-tab-settings')?.addEventListener('click', () => {
      modalState.activeTab = 'settings';
      modalState.statusMsg = '';
      renderBody();
    });
    overlay.querySelector('#hh-sc-tab-schools')?.addEventListener('click', async () => {
      modalState.activeTab = 'schools';
      modalState.statusMsg = '';
      await loadSchoolsRegistry();
      renderBody();
    });

    overlay.querySelector('#hh-sc-school-select')?.addEventListener('change', async (e) => {
      modalState.statusMsg = '';
      await loadTargetSchool(e.target.value);
      renderBody();
    });

    const gamesHubCb = overlay.querySelector('#hh-sc-games-hub');
    const gamesWrap = overlay.querySelector('#hh-sc-games-grid-wrap');
    gamesHubCb?.addEventListener('change', () => {
      if (gamesWrap) gamesWrap.style.opacity = gamesHubCb.checked ? '1' : '0.45';
    });

    overlay.querySelector('#hh-sc-games-all')?.addEventListener('click', () => {
      overlay.querySelectorAll('.hh-sc-game-cb').forEach((cb) => (cb.checked = true));
    });
    overlay.querySelector('#hh-sc-games-none')?.addEventListener('click', () => {
      overlay.querySelectorAll('.hh-sc-game-cb').forEach((cb) => (cb.checked = false));
    });

    overlay.querySelectorAll('.hh-sc-local-pack-cb').forEach((cb) => {
      cb.addEventListener('change', () => {
        const lbl = cb.closest('label');
        if (lbl) {
          lbl.style.borderColor = cb.checked ? '#86efac' : '#cbd5e1';
          lbl.style.background = cb.checked ? '#f0fdf4' : '#f8fafc';
        }
        const pill = overlay.querySelector('#hh-sc-local-packs-pill');
        if (pill) {
          const cnt = overlay.querySelectorAll('.hh-sc-local-pack-cb:checked').length;
          pill.textContent =
            cnt > 0
              ? `${cnt} Regional Pack${cnt > 1 ? 's' : ''} Active`
              : 'National Core Only (0 Local Packs)';
          pill.style.background = cnt > 0 ? '#ecfdf5' : '#f1f5f9';
          pill.style.color = cnt > 0 ? '#047857' : '#475569';
          pill.style.borderColor = cnt > 0 ? '#a7f3d0' : '#cbd5e1';
        }
      });
    });

    overlay.querySelector('#hh-sc-units-all')?.addEventListener('click', () => {
      overlay.querySelectorAll('.hh-sc-unit-cb').forEach((cb) => (cb.checked = true));
      updateUnitCounter();
    });
    overlay.querySelectorAll('.hh-sc-grp-all').forEach((btn) => {
      btn.addEventListener('click', () => {
        const g = btn.dataset.group;
        overlay.querySelectorAll(`.hh-sc-unit-cb[data-group="${g}"]`).forEach((cb) => (cb.checked = true));
        updateUnitCounter();
      });
    });
    overlay.querySelectorAll('.hh-sc-grp-none').forEach((btn) => {
      btn.addEventListener('click', () => {
        const g = btn.dataset.group;
        overlay.querySelectorAll(`.hh-sc-unit-cb[data-group="${g}"]`).forEach((cb) => (cb.checked = false));
        updateUnitCounter();
      });
    });
    overlay.querySelectorAll('.hh-sc-unit-cb').forEach((cb) => {
      cb.addEventListener('change', updateUnitCounter);
    });
    updateUnitCounter();

    overlay.querySelector('#hh-sc-clear-code')?.addEventListener('click', async () => {
      const res = await saveSchoolConfig(modalState.editingSlug, { clearAccessCode: true });
      if (res.ok) {
        modalState.config = res.config;
        modalState.statusTone = 'info';
        modalState.statusMsg = 'Access code cleared.';
        renderBody();
      } else {
        modalState.statusTone = 'error';
        modalState.statusMsg = res.error || 'Could not clear code.';
        renderBody();
      }
    });

    overlay.querySelector('#hh-sc-save-btn')?.addEventListener('click', async () => {
      const saveBtn = overlay.querySelector('#hh-sc-save-btn');
      const statusEl = overlay.querySelector('#hh-sc-status');
      const allUnitCbs = Array.from(overlay.querySelectorAll('.hh-sc-unit-cb'));
      const checkedUnits = allUnitCbs.filter((cb) => cb.checked).map((cb) => cb.value);
      const enabledUnits = checkedUnits.length === allUnitCbs.length ? null : checkedUnits;

      const allGameCbs = Array.from(overlay.querySelectorAll('.hh-sc-game-cb'));
      const checkedGames = allGameCbs.filter((cb) => cb.checked).map((cb) => cb.value);
      const allowedGames = checkedGames.length === allGameCbs.length ? null : checkedGames;

      const localHistoryPacks = Array.from(
        overlay.querySelectorAll('.hh-sc-local-pack-cb:checked'),
      ).map((cb) => cb.value);

      const bookFormatEl = overlay.querySelector('input[name="hh-sc-book-format"]:checked');
      const classroomBookFormat = bookFormatEl?.value === 'exercise_book' ? 'exercise_book' : 'workbook';

      const patch = {
        schoolName: overlay.querySelector('#hh-sc-school-name')?.value?.trim() || 'The History Department',
        classroomBookFormat,
        enabledUnits,
        gamesHubEnabled: Boolean(overlay.querySelector('#hh-sc-games-hub')?.checked),
        allowedGames,
        escapeRoomsEnabled: Boolean(overlay.querySelector('#hh-sc-escape-rooms')?.checked),
        chessClubEnabled: Boolean(overlay.querySelector('#hh-sc-chess-club')?.checked),
        localHistoryPacks,
        requireAccessCode: Boolean(overlay.querySelector('#hh-sc-require-code')?.checked),
      };

      const newCode = overlay.querySelector('#hh-sc-new-code')?.value?.trim();
      if (newCode) patch.newAccessCode = newCode;

      const newStaffKey = overlay.querySelector('#hh-sc-new-staff-key')?.value?.trim();
      if (newStaffKey) patch.newStaffKey = newStaffKey;

      if (saveBtn) {
        saveBtn.disabled = true;
        saveBtn.textContent = 'Saving...';
      }
      const res = await saveSchoolConfig(modalState.editingSlug, patch);
      if (saveBtn) {
        saveBtn.disabled = false;
        saveBtn.textContent = 'Save & Apply Live';
      }

      if (res.ok) {
        modalState.config = res.config;
        modalState.statusTone = 'info';
        modalState.statusMsg =
          res.source === 'local'
            ? 'Saved locally (dev mode) and applied live!'
            : 'Saved to Cloudflare KV and applied live!';
        if (modalState.editingSlug === getActiveSchoolSlug()) {
          applySchoolBrandingAndNavGuards();
          if (typeof window.refreshSidebarUnits === 'function') window.refreshSidebarUnits();
          const curView = window.currentView || window.state?.currentView || 'dashboard';
          if (typeof window.switchView === 'function') {
            window.switchView(curView, window.currentUnitId || window.state?.selectedUnitId || null, true);
          }
        }
        renderBody();
      } else {
        modalState.statusTone = 'error';
        modalState.statusMsg = res.error || 'Could not save changes.';
        if (statusEl) {
          statusEl.style.color = '#dc2626';
          statusEl.textContent = modalState.statusMsg;
        }
      }
    });

    // Pilot Schools tab events
    overlay.querySelector('#hh-sc-create-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const slugVal = normalizeSchoolSlug(overlay.querySelector('#hh-sc-new-slug')?.value || '');
      const nameVal = overlay.querySelector('#hh-sc-new-sname')?.value?.trim() || '';
      const skeyVal = overlay.querySelector('#hh-sc-new-skey')?.value?.trim() || '';
      const pcodeVal = overlay.querySelector('#hh-sc-new-pcode')?.value?.trim() || '';

      const res = await createSchool({
        slug: slugVal,
        schoolName: nameVal,
        staffKey: skeyVal,
        accessCode: pcodeVal,
        requireAccessCode: Boolean(pcodeVal),
      });
      if (res.ok) {
        modalState.statusTone = 'info';
        modalState.statusMsg = `Created pilot school "${res.slug}".`;
        await loadSchoolsRegistry();
        renderBody();
      } else {
        modalState.statusTone = 'error';
        modalState.statusMsg = res.error || 'Could not create pilot school.';
        renderBody();
      }
    });

    overlay.querySelectorAll('.hh-sc-edit-school').forEach((btn) => {
      btn.addEventListener('click', async () => {
        modalState.activeTab = 'settings';
        modalState.statusMsg = '';
        await loadTargetSchool(btn.dataset.slug);
        renderBody();
      });
    });

    overlay.querySelectorAll('.hh-sc-copy-school').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(btn.dataset.url || '');
          modalState.statusTone = 'info';
          modalState.statusMsg = `Copied link: ${btn.dataset.url}`;
          renderBody();
        } catch (_) {}
      });
    });

    overlay.querySelectorAll('.hh-sc-del-school').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const s = btn.dataset.slug;
        if (!s || !window.confirm(`Delete pilot school "${s}"? This cannot be undone.`)) return;
        const res = await deleteSchool(s);
        if (res.ok) {
          if (modalState.editingSlug === s) modalState.editingSlug = 'default';
          modalState.statusTone = 'info';
          modalState.statusMsg = `Deleted school "${s}".`;
          await loadSchoolsRegistry();
          renderBody();
        } else {
          modalState.statusTone = 'error';
          modalState.statusMsg = res.error || 'Could not delete school.';
          renderBody();
        }
      });
    });
  }

  // Entry logic: verify session or prompt for Staff Key
  if (modalState.session && isStaffModeActive()) {
    await loadTargetSchool(modalState.editingSlug);
    if (modalState.session.role === 'super_admin') {
      await loadSchoolsRegistry();
    }
    renderBody();
  } else {
    renderAuthGate();
  }
}

if (typeof window !== 'undefined') {
  window.openSchoolControlsModal = openSchoolControlsModal;
}
