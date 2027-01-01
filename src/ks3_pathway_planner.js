/**
 * HistoryStep — Free KS3 → GCSE Spiral Mastery Pathway Planner (/planner/)
 *
 * 100% client-side, zero logins, zero server storage, zero AI calls.
 * Shareable plans encode selections cleanly in URL query parameters.
 */

import './ks3_pathway_planner.css';
import {
  GCSE_BOARDS_CATALOG,
  GCSE_PAPERS_BY_ID,
  KS3_UNITS_BY_ID,
  PLANNER_PRESETS,
  computeKs3Pathway,
  parsePlannerParams,
  serializePlannerParams,
} from './data/ks3_pathway_matrix.js';
import { getCourseDirectoryCounts } from './data/seo_routes.js';
import { resolvePdfUrl } from './engine/assets.js';

function esc(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function renderTeacherHubSubnav(activeKey = 'schools') {
  const dirCounts = getCourseDirectoryCounts();
  const items = [
    {
      key: 'schools',
      label: 'Overview',
      href: '/schools/',
      icon: 'fa-chalkboard-user',
      onclick: "if(window.switchView){event.preventDefault();window.switchView('schools', null, false, { forceSchoolsPath: true });}",
    },
    {
      key: 'planner',
      label: 'KS3 → GCSE Planner',
      href: '/planner/',
      icon: 'fa-route',
      onclick: "if(window.switchView){event.preventDefault();window.switchView('planner');}",
    },
    {
      key: 'recaps',
      label: '1-Min Recaps',
      href: '/recaps/',
      icon: 'fa-headphones',
      onclick: "if(window.switchView){event.preventDefault();window.switchView('recaps');}",
    },
    {
      key: 'postcards',
      label: 'Postcards',
      href: '/praise-postcards/',
      icon: 'fa-award',
      onclick: '',
    },
    {
      key: 'international',
      label: 'International',
      href: '/international/',
      icon: 'fa-globe',
      onclick:
        "if(window.switchView){event.preventDefault();window.switchView('schools', null, false, { internationalRoute: true, role: 'international' });}",
    },
    {
      key: 'home-ed',
      label: 'Home Ed',
      href: '/home-ed/',
      icon: 'fa-house-user',
      onclick: '',
    },
    {
      key: 'courses',
      label: `${dirCounts.total} Courses`,
      href: '/',
      icon: 'fa-compass',
      onclick:
        "if(window.switchView){event.preventDefault();Promise.resolve(window.switchView('dashboard')).then(function(){if(window.__hhApplyDashboardStageFilter){window.__hhApplyDashboardStageFilter('all');}});}",
    },
  ];

  return `
    <nav class="hs-teacher-hub-nav no-print" aria-label="For Teachers and Schools">
      ${items
        .map(
          (item) => `
        <a
          href="${esc(item.href)}"
          class="hs-teacher-hub-link"
          ${item.key === activeKey ? 'aria-current="page"' : ''}
          ${item.onclick ? `onclick="${item.onclick}"` : ''}
        >
          <i class="fa-solid ${esc(item.icon)}" aria-hidden="true"></i>
          <span>${esc(item.label)}</span>
        </a>`,
        )
        .join('')}
    </nav>
  `;
}

function getActivePresetId(state) {
  const sortedChosen = [...state.paperIds].sort().join(',');
  for (const preset of PLANNER_PRESETS) {
    if (preset.board !== state.board) continue;
    const sortedPreset = [...preset.papers].sort().join(',');
    if (sortedChosen === sortedPreset) return preset.id;
  }
  return null;
}

function syncUrlQuery(state) {
  if (typeof window === 'undefined' || !window.history?.replaceState) return;
  try {
    const params = serializePlannerParams(state);
    const qs = params.toString();
    const target = `/planner/${qs ? `?${qs}` : ''}`;
    window.history.replaceState(window.history.state, '', target);
  } catch {
    // ignore
  }
}

function renderPlannerUnitCard(unit, state) {
  const sampleUrl = resolvePdfUrl(unit.samplePdf);
  const hasSpiral = unit.spiralLinks.length > 0;
  const linkItemsHtml = unit.links
    .slice(0, 2)
    .map(
      (lk) => `
      <li class="planner-link-item${lk.type === 'hinterland' ? ' is-hinterland' : ''}">
        <strong>${lk.type === 'spiral' ? 'Spiral' : 'Hinterland'} → ${esc(lk.paperShort)}:</strong>
        ${esc(lk.reason)}
      </li>`,
    )
    .join('');

  const twinHtml =
    unit.depthTwin && state.mode === 'spiral'
      ? `
      <div class="planner-twin-box">
        <span><i class="fa-solid fa-code-branch" aria-hidden="true"></i> <strong>Direct Depth Twin:</strong> ${esc(unit.depthTwin.note)}</span>
        ${
          !unit.depthTwin.swapUnavailable && KS3_UNITS_BY_ID[unit.depthTwin.swapTo]
            ? `<button type="button" class="planner-twin-swap-btn" data-quick-swap-from="${esc(unit.unitId)}" data-quick-swap-to="${esc(unit.depthTwin.swapTo)}">
                <i class="fa-solid fa-repeat" aria-hidden="true"></i>
                Swap for ${esc(KS3_UNITS_BY_ID[unit.depthTwin.swapTo].shortTitle)}
              </button>`
            : ''
        }
      </div>`
      : '';

  return `
    <article class="planner-unit-card${unit.isStatutoryCore ? ' is-statutory' : ''}">
      <header>
        <div class="planner-unit-meta-row">
          <span class="planner-badge planner-badge-era">${esc(unit.periodLabel)}</span>
          <span class="planner-badge planner-badge-lessons">${unit.lessons} lessons</span>
          ${unit.isStatutoryCore ? '<span class="planner-badge planner-badge-stat">Statutory</span>' : ''}
          ${hasSpiral ? `<span class="planner-badge planner-badge-spiral">${unit.spiralLinks.length} Spiral link${unit.spiralLinks.length > 1 ? 's' : ''}</span>` : ''}
        </div>
        <h4 class="planner-unit-heading">
          <a
            href="/${esc(unit.slug)}/"
            onclick="if(window.switchView){event.preventDefault();window.switchView('lessons','${esc(unit.unitId)}');}"
          >${esc(unit.title)}</a>
        </h4>
      </header>
      <div class="planner-unit-body">
        <p class="planner-unit-entitlement">${esc(unit.entitlementSummary)}</p>
        ${linkItemsHtml ? `<ul class="planner-links-list">${linkItemsHtml}</ul>` : ''}
        ${twinHtml}
      </div>
      <footer>
        <a
          href="/${esc(unit.slug)}/"
          class="planner-card-btn is-primary"
          onclick="if(window.switchView){event.preventDefault();window.switchView('lessons','${esc(unit.unitId)}');}"
        >
          <i class="fa-solid fa-book-open" aria-hidden="true"></i>
          <span>Open Unit</span>
        </a>
        <a
          href="${esc(sampleUrl)}"
          target="_blank"
          rel="noopener"
          class="planner-card-btn"
        >
          <i class="fa-solid fa-file-pdf" aria-hidden="true"></i>
          <span>Sample L1 PDF</span>
        </a>
        ${
          !unit.isStatutoryCore
            ? `<button type="button" class="planner-card-btn" data-open-swap="${esc(unit.unitId)}" aria-label="Swap ${esc(unit.shortTitle)} for another KS3 unit">
                <i class="fa-solid fa-arrows-rotate" aria-hidden="true"></i>
                <span>Swap</span>
              </button>`
            : ''
        }
      </footer>
    </article>
  `;
}

export function renderKs3PathwayPlanner() {
  const container = document.getElementById('main-content');
  if (!container) return;

  const plannerState = parsePlannerParams(
    typeof window !== 'undefined' ? window.location.search : '',
  );

  const renderAll = () => {
    const plan = computeKs3Pathway(plannerState);
    const activePresetId = getActivePresetId(plannerState);
    const activeBoard =
      GCSE_BOARDS_CATALOG.find((b) => b.id === plannerState.board) || GCSE_BOARDS_CATALOG[0];
    const swapCount = Object.keys(plan.swaps || {}).length;
    const ncCoveredCount = plan.ncChecklist.filter((n) => n.covered).length;
    const modeLabel =
      plannerState.mode === 'spiral'
        ? 'Spiral Mastery & Entitlement'
        : 'Minimal Direct Overlap';
    const sizeLabel =
      plannerState.size === 'core'
        ? 'Core Plug-In (2 units/yr)'
        : plannerState.size === 'compact'
          ? 'Compact / 2-Year (3 units/yr)'
          : 'Full 3-Year KS3 (4 units/yr)';
    const chosenPapersText =
      plan.selectedPapers.length > 0
        ? plan.selectedPapers.map((p) => p.label.split('(')[0].trim()).join(' • ')
        : 'General UK National Curriculum KS3 (No GCSE Tie-In)';

    // Save/restore dialog state carefully on re-render
    container.innerHTML = `
      <article class="planner-wrap" aria-labelledby="planner-hero-heading">
        ${renderTeacherHubSubnav('planner')}

        <header class="planner-print-header">
          <h1>HistoryStep — KS3 to GCSE History Curriculum Pathway (${esc(activeBoard.label)})</h1>
          <p><strong>GCSE Papers:</strong> ${esc(chosenPapersText)} &bull; <strong>Model:</strong> ${esc(sizeLabel)} &bull; <strong>Approach:</strong> ${esc(modeLabel)} &bull; <strong>Free Resource:</strong> historystep.co.uk/planner/</p>
        </header>

        <section class="planner-hero">
          <div class="planner-eyebrow">
            <i class="fa-solid fa-route" aria-hidden="true"></i>
            <span>100% Free Planning Tool &bull; Zero Logins &bull; Print or Share with SLT</span>
          </div>
          <h1 id="planner-hero-heading" class="planner-title">
            KS3 to GCSE History Pathway Planner
          </h1>
          <p class="planner-lead">
            Pick your GCSE papers and timetable size to map HistoryStep&rsquo;s <strong>23 ready-to-teach KS3 units</strong> into a coherent Year 7–9 curriculum. Defaults to <strong>Spiral Mastery &amp; Entitlement</strong> so every pupil meets the big stories while building mental coat-hangers for Year 10–11.
          </p>
        </section>

        <!-- STEP 1: Selectors -->
        <section class="planner-panel planner-controls-panel" aria-labelledby="planner-step1-heading">
          <div class="planner-section-head">
            <h2 id="planner-step1-heading" class="planner-section-title">
              <span class="planner-step-num" aria-hidden="true">1</span>
              <span>Choose Your GCSE Setup &amp; KS3 Space</span>
            </h2>
            <p class="planner-section-sub">Your choices stay in the page URL — nothing is stored on any server.</p>
          </div>

          <span class="planner-presets-label">Quick-Start Department Presets</span>
          <div class="planner-presets-row" role="group" aria-label="Quick-start department presets">
            ${PLANNER_PRESETS.map(
              (pr) => `
              <button
                type="button"
                class="planner-preset-btn${activePresetId === pr.id ? ' is-active' : ''}"
                data-preset-id="${esc(pr.id)}"
                aria-pressed="${activePresetId === pr.id ? 'true' : 'false'}"
              >
                <strong>${esc(pr.label)}</strong>
                <span>${esc(pr.subtitle)}</span>
              </button>`,
            ).join('')}
          </div>

          <div class="planner-controls-top">
            <fieldset class="planner-fieldset">
              <legend>Exam Board</legend>
              <div class="planner-chip-group" role="group" aria-label="Select exam board">
                ${GCSE_BOARDS_CATALOG.map(
                  (b) => `
                  <button
                    type="button"
                    class="planner-chip-btn"
                    data-board-id="${esc(b.id)}"
                    aria-pressed="${plannerState.board === b.id ? 'true' : 'false'}"
                  >${esc(b.label)}</button>`,
                ).join('')}
              </div>
            </fieldset>

            <fieldset class="planner-fieldset">
              <legend>KS3 Curriculum Space</legend>
              <div class="planner-chip-group" role="group" aria-label="Select KS3 timetable size">
                <button type="button" class="planner-chip-btn" data-size-id="full" aria-pressed="${plannerState.size === 'full' ? 'true' : 'false'}">Full 3-Year (4/yr)</button>
                <button type="button" class="planner-chip-btn" data-size-id="compact" aria-pressed="${plannerState.size === 'compact' ? 'true' : 'false'}">Compact / 2-Year (3/yr)</button>
                <button type="button" class="planner-chip-btn" data-size-id="core" aria-pressed="${plannerState.size === 'core' ? 'true' : 'false'}">Core Plug-In (2/yr)</button>
              </div>
            </fieldset>

            <fieldset class="planner-fieldset">
              <legend>Curriculum Approach</legend>
              <div class="planner-chip-group" role="group" aria-label="Select curriculum approach">
                <button type="button" class="planner-chip-btn" data-mode-id="spiral" aria-pressed="${plannerState.mode === 'spiral' ? 'true' : 'false'}">Spiral Mastery</button>
                <button type="button" class="planner-chip-btn" data-mode-id="hinterland" aria-pressed="${plannerState.mode === 'hinterland' ? 'true' : 'false'}">Minimal Overlap</button>
              </div>
            </fieldset>
          </div>

          ${
            activeBoard.slots.length > 0
              ? `
            <div class="planner-papers-grid">
              ${activeBoard.slots
                .map((slot) => {
                  const chosenInSlot =
                    plannerState.paperIds.find((id) =>
                      slot.papers.some((p) => p.id === id),
                    ) || '';
                  return `
                  <div class="planner-select-wrap">
                    <label class="planner-select-label" for="planner-slot-${esc(slot.id)}">${esc(slot.label)}</label>
                    <select id="planner-slot-${esc(slot.id)}" class="planner-select" data-slot-id="${esc(slot.id)}">
                      <option value="">— None / Not taught —</option>
                      ${slot.papers
                        .map(
                          (p) =>
                            `<option value="${esc(p.id)}"${chosenInSlot === p.id ? ' selected' : ''}>${esc(p.label)}</option>`,
                        )
                        .join('')}
                    </select>
                  </div>`;
                })
                .join('')}
            </div>`
              : `<p class="planner-section-sub" style="margin-top: 6px;">Showing a broad, balanced UK National Curriculum pathway with no specific GCSE paper tie-in.</p>`
          }
        </section>

        <!-- STEP 2: Year 7 / Year 8 / Year 9 Roadmap -->
        <section class="planner-panel" aria-labelledby="planner-step2-heading">
          <div class="planner-section-head">
            <h2 id="planner-step2-heading" class="planner-section-title">
              <span class="planner-step-num" aria-hidden="true">2</span>
              <span>Recommended Year 7, Year 8 &amp; Year 9 Pathway</span>
            </h2>
            <p class="planner-section-sub">Whole, coherent 5–7 lesson enquiries — zero cut-and-paste PDFs required.</p>
          </div>

          <div class="planner-summary-bar" aria-live="polite">
            <div class="planner-summary-pills">
              <span class="planner-summary-stat"><i class="fa-solid fa-layer-group" aria-hidden="true"></i> ${plan.totalUnits} whole KS3 units</span>
              <span class="planner-summary-stat"><i class="fa-solid fa-clock" aria-hidden="true"></i> ${plan.totalLessons} enquiry lessons</span>
              ${
                plan.selectedPapers.length > 0
                  ? `<span class="planner-summary-stat"><i class="fa-solid fa-diagram-project" aria-hidden="true"></i> ${plan.spiralLinksCount} direct Spiral Mastery links</span>`
                  : ''
              }
              <span class="planner-summary-stat"><i class="fa-solid fa-circle-check" aria-hidden="true"></i> ${ncCoveredCount}/7 NC checks covered</span>
            </div>
            <span>${esc(modeLabel)}</span>
          </div>

          <div class="planner-years-grid" style="margin-top: 14px;">
            ${[7, 8, 9]
              .map((yr) => {
                const yrUnits = plan.years[yr] || [];
                const yrLessons = yrUnits.reduce((s, u) => s + u.lessons, 0);
                return `
                <section class="planner-year-col" aria-label="Year ${yr} pathway">
                  <div class="planner-year-header is-y${yr}">
                    <h3 class="planner-year-title">Year ${yr}</h3>
                    <span class="planner-year-meta">${yrUnits.length} units &bull; ${yrLessons} lessons</span>
                  </div>
                  ${yrUnits.map((u) => renderPlannerUnitCard(u, plannerState)).join('')}
                </section>`;
              })
              .join('')}
          </div>
        </section>

        <!-- STEP 3: National Curriculum Checklist & Share/Print -->
        <section class="planner-panel" aria-labelledby="planner-step3-heading">
          <div class="planner-section-head">
            <h2 id="planner-step3-heading" class="planner-section-title">
              <span class="planner-step-num" aria-hidden="true">3</span>
              <span>Statutory National Curriculum Check &amp; Share</span>
            </h2>
            <p class="planner-section-sub">Verify breadth across periods before printing or sharing with colleagues and SLT.</p>
          </div>

          <div class="planner-nc-grid">
            ${plan.ncChecklist
              .map(
                (nc) => `
              <div class="planner-nc-item${nc.covered ? '' : ' is-missing'}">
                <div class="planner-nc-item-head">
                  <i class="fa-solid ${nc.covered ? 'fa-circle-check' : 'fa-circle-info'}" aria-hidden="true"></i>
                  <span>${esc(nc.label)}</span>
                </div>
                <span class="planner-nc-units">${
                  nc.covered
                    ? esc(nc.units.slice(0, 2).join(', '))
                    : esc(nc.missingTip || 'Not slotted — add an alternative KS3 unit.')
                }</span>
              </div>`,
              )
              .join('')}
          </div>

          <div class="planner-actions-bar">
            <button type="button" id="planner-copy-link-btn" class="planner-btn is-primary">
              <i class="fa-solid fa-link" aria-hidden="true"></i>
              <span id="planner-copy-link-label">Copy Shareable Link for SLT</span>
            </button>
            <button type="button" id="planner-print-btn" class="planner-btn">
              <i class="fa-solid fa-print" aria-hidden="true"></i>
              <span>Print 1-Page SLT Summary</span>
            </button>
            ${
              swapCount > 0
                ? `<button type="button" id="planner-reset-swaps-btn" class="planner-btn">
                    <i class="fa-solid fa-rotate-left" aria-hidden="true"></i>
                    <span>Reset ${swapCount} Custom Swap${swapCount > 1 ? 's' : ''}</span>
                  </button>`
                : ''
            }
            <a
              href="/schools/"
              class="planner-btn"
              onclick="if(window.switchView){event.preventDefault();window.switchView('schools', null, false, { forceSchoolsPath: true });}"
            >
              <i class="fa-solid fa-chalkboard-user" aria-hidden="true"></i>
              <span>Back to Teachers Hub</span>
            </a>
          </div>
        </section>

        <aside class="planner-free-note no-print" aria-label="Free sharing notice">
          <strong>Free to use and share — zero subscriptions, zero logins.</strong> Every KS3 unit and GCSE course on HistoryStep is free online for teachers, pupils, and families, alongside British studio audio, quizzes, and printable Lesson 1 sample sheets.
        </aside>

        <!-- Native Swap Unit Dialog (<dialog closedby="any">) -->
        <dialog id="planner-swap-dialog" class="planner-swap-dialog" closedby="any" aria-labelledby="planner-swap-title">
          <div class="planner-swap-head">
            <h2 id="planner-swap-title">Swap KS3 Unit</h2>
            <button type="button" id="planner-swap-close" class="planner-card-btn" aria-label="Close swap menu">Close</button>
          </div>
          <div id="planner-swap-list" class="planner-swap-list"></div>
        </dialog>
      </article>
    `;

    // Wire presets
    container.querySelectorAll('[data-preset-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const preset = PLANNER_PRESETS.find((p) => p.id === btn.dataset.presetId);
        if (!preset) return;
        plannerState.board = preset.board;
        plannerState.paperIds = [...preset.papers];
        plannerState.swaps = {};
        syncUrlQuery(plannerState);
        renderAll();
      });
    });

    // Wire exam board switch
    container.querySelectorAll('[data-board-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextBoard = btn.dataset.boardId;
        if (!nextBoard || nextBoard === plannerState.board) return;
        plannerState.board = nextBoard;
        plannerState.swaps = {};
        if (nextBoard === 'general') {
          plannerState.paperIds = [];
        } else {
          const preset = PLANNER_PRESETS.find((p) => p.board === nextBoard);
          plannerState.paperIds = preset
            ? [...preset.papers]
            : (GCSE_BOARDS_CATALOG.find((b) => b.id === nextBoard)?.slots || [])
                .map((s) => s.papers[0]?.id)
                .filter(Boolean);
        }
        syncUrlQuery(plannerState);
        renderAll();
      });
    });

    // Wire size switch
    container.querySelectorAll('[data-size-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        plannerState.size = btn.dataset.sizeId || 'full';
        syncUrlQuery(plannerState);
        renderAll();
      });
    });

    // Wire approach mode switch
    container.querySelectorAll('[data-mode-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        plannerState.mode = btn.dataset.modeId === 'hinterland' ? 'hinterland' : 'spiral';
        plannerState.swaps = {};
        syncUrlQuery(plannerState);
        renderAll();
      });
    });

    // Wire paper dropdowns
    container.querySelectorAll('[data-slot-id]').forEach((sel) => {
      sel.addEventListener('change', () => {
        const slotId = sel.dataset.slotId;
        const boardObj = GCSE_BOARDS_CATALOG.find((b) => b.id === plannerState.board);
        const slotObj = boardObj?.slots.find((s) => s.id === slotId);
        if (!slotObj) return;
        const slotIds = new Set(slotObj.papers.map((p) => p.id));
        const others = plannerState.paperIds.filter((id) => !slotIds.has(id));
        if (sel.value && GCSE_PAPERS_BY_ID[sel.value]) {
          others.push(sel.value);
        }
        plannerState.paperIds = others;
        plannerState.swaps = {};
        syncUrlQuery(plannerState);
        renderAll();
      });
    });

    // Wire 1-click depth twin swap
    container.querySelectorAll('[data-quick-swap-from]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const fromId = btn.dataset.quickSwapFrom;
        const toId = btn.dataset.quickSwapTo;
        if (!fromId || !toId) return;
        plannerState.swaps = { ...(plannerState.swaps || {}), [fromId]: toId };
        syncUrlQuery(plannerState);
        renderAll();
      });
    });

    // Wire generic Swap dialog
    const swapDialog = container.querySelector('#planner-swap-dialog');
    const swapTitle = container.querySelector('#planner-swap-title');
    const swapList = container.querySelector('#planner-swap-list');
    const swapClose = container.querySelector('#planner-swap-close');
    if (swapDialog && swapList) {
      swapClose?.addEventListener('click', () => swapDialog.close());
      if (typeof HTMLDialogElement !== 'undefined' && !('closedBy' in HTMLDialogElement.prototype)) {
        const outside = (e) => {
          const r = swapDialog.getBoundingClientRect();
          return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
        };
        let pressedOutside = false;
        swapDialog.addEventListener('pointerdown', (e) => {
          pressedOutside = outside(e);
        });
        swapDialog.addEventListener('pointerup', (e) => {
          if (pressedOutside && outside(e)) swapDialog.close();
          pressedOutside = false;
        });
      }

      container.querySelectorAll('[data-open-swap]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const fromId = btn.dataset.openSwap;
          const fromUnit = KS3_UNITS_BY_ID[fromId];
          if (!fromUnit) return;
          if (swapTitle) swapTitle.textContent = `Replace “${fromUnit.shortTitle}”`;
          swapList.innerHTML = plan.remainingUnits
            .map(
              (alt) => `
              <button type="button" class="planner-swap-option" data-choose-swap-to="${esc(alt.unitId)}">
                <strong>${esc(alt.title)} (${alt.lessons} lessons)</strong>
                <span>${esc(alt.periodLabel)} &bull; ${esc(alt.entitlementSummary)}</span>
              </button>`,
            )
            .join('');
          swapList.querySelectorAll('[data-choose-swap-to]').forEach((optBtn) => {
            optBtn.addEventListener('click', () => {
              const toId = optBtn.dataset.chooseSwapTo;
              plannerState.swaps = { ...(plannerState.swaps || {}), [fromId]: toId };
              swapDialog.close();
              syncUrlQuery(plannerState);
              renderAll();
            });
          });
          if (typeof swapDialog.showModal === 'function') swapDialog.showModal();
          else swapDialog.setAttribute('open', '');
        });
      });
    }

    // Wire Copy Shareable Link
    const copyBtn = container.querySelector('#planner-copy-link-btn');
    const copyLbl = container.querySelector('#planner-copy-link-label');
    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        const params = serializePlannerParams(plannerState);
        const origin = typeof window !== 'undefined' ? window.location.origin : 'https://historystep.co.uk';
        const shareUrl = `${origin}/planner/${params.toString() ? `?${params.toString()}` : ''}`;
        let copied = false;
        try {
          if (navigator.clipboard?.writeText) {
            await navigator.clipboard.writeText(shareUrl);
            copied = true;
          }
        } catch {
          copied = false;
        }
        if (!copied) {
          try {
            const ta = document.createElement('textarea');
            ta.value = shareUrl;
            ta.setAttribute('readonly', '');
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            copied = document.execCommand('copy');
            document.body.removeChild(ta);
          } catch {
            copied = false;
          }
        }
        if (copyLbl) copyLbl.textContent = copied ? 'Shareable Link Copied!' : 'Ready in URL Bar';
        setTimeout(() => {
          if (copyLbl) copyLbl.textContent = 'Copy Shareable Link for SLT';
        }, 2400);
      });
    }

    // Wire Print Summary
    container.querySelector('#planner-print-btn')?.addEventListener('click', () => {
      if (typeof window !== 'undefined' && typeof window.print === 'function') {
        window.print();
      }
    });

    // Wire Reset Custom Swaps
    container.querySelector('#planner-reset-swaps-btn')?.addEventListener('click', () => {
      plannerState.swaps = {};
      syncUrlQuery(plannerState);
      renderAll();
    });
  };

  renderAll();
}
