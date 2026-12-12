/**
 * Lightweight "Go Deeper" Extension Sheet Registry (`extension_registry.js`)
 *
 * Fetches tiny manifest `/data/extensions/index.json` on demand (never on cold
 * dashboard boot), caches O(1) lookup maps by `${unitId}:${lessonIndex}` and
 * `slug`, enforces the KS2 Safeguarding Fence, and lazy-loads
 * `./extension_sheet_modal.js` ONLY when a pupil clicks to open or print.
 */

import { getAssetUrl } from './engine/assets.js';
import { isLocalHistoryPackEnabledForSchool } from './engine/school_config.js';
import { isKs2ActiveContext, isKs2UnitId } from './utils/ks2_mode.js';

let indexLoaded = false;
let indexPromise = null;
const byUnitLesson = new Map();
const bySlug = new Map();

function escHtml(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function isKs2ExtensionEntry(entryOrData) {
  if (!entryOrData) return false;
  const uid = String(entryOrData.unitId || '').trim();
  const ks = String(entryOrData.keyStage || '').trim().toUpperCase();
  return ks === 'KS2' && isKs2UnitId(uid);
}

export function isExtensionAllowedByLocalPack(entryOrData) {
  if (!entryOrData) return true;
  const pack = String(entryOrData.localPack || '').trim();
  if (!pack) return true;
  return isLocalHistoryPackEnabledForSchool(pack);
}

/**
 * Strict KS2 Safeguarding Fence + Regional Local History Pack Gate:
 * - Outside KS2 context: allow national sheets + regional sheets whose `localPack`
 *   is enabled in School Controls (`localHistoryPacks`).
 * - Inside KS2 context (ks2_* unit, ?portal=ks2, or KS2-only pinned view):
 *   permit ONLY sheets explicitly tagged `keyStage === "KS2"` and bound to a `ks2_*` unitId
 *   (and permitted by `localPack`, if regional).
 *   All KS3/GCSE extension sheets remain strictly unreachable.
 */
export function isExtensionBlockedContext(explicitUnitId = '', entryOrData = null) {
  const inKs2 = isKs2ActiveContext(explicitUnitId);
  if (inKs2) {
    if (entryOrData) {
      if (!isKs2ExtensionEntry(entryOrData)) return true;
      return !isExtensionAllowedByLocalPack(entryOrData);
    }
    if (explicitUnitId && isKs2UnitId(explicitUnitId)) {
      return false;
    }
    return true;
  }
  if (entryOrData && !isExtensionAllowedByLocalPack(entryOrData)) {
    return true;
  }
  return false;
}

export function isExtensionIndexLoaded() {
  return indexLoaded;
}

function registerManifestEntries(raw) {
  const list = Array.isArray(raw)
    ? raw
    : raw && Array.isArray(raw.extensions)
      ? raw.extensions
      : [];

  byUnitLesson.clear();
  bySlug.clear();

  for (const item of list) {
    if (!item || !item.slug || !item.unitId) continue;
    const lessonIndex = Number(item.lessonIndex);
    if (!Number.isInteger(lessonIndex) || lessonIndex < 0) continue;

    const normalized = {
      ...item,
      lessonIndex,
      unitId: String(item.unitId).trim(),
      slug: String(item.slug).trim(),
      keyStage: String(item.keyStage || (isKs2UnitId(item.unitId) ? 'KS2' : 'KS3')).trim(),
      format: String(item.format || 'historiography_debate').trim(),
      localPack: String(item.localPack || '').trim(),
      pdfUrl: String(item.pdfUrl || '').trim(),
      pdfLabel: String(item.pdfLabel || '').trim(),
      readingMinutes: Number(item.readingMinutes) || 5,
      triggerKeywords: Array.isArray(item.triggerKeywords) ? item.triggerKeywords : [],
      personNames: Array.isArray(item.personNames) ? item.personNames : [],
    };

    const key = `${normalized.unitId}:${normalized.lessonIndex}`;
    if (!byUnitLesson.has(key)) byUnitLesson.set(key, []);
    byUnitLesson.get(key).push(normalized);
    bySlug.set(normalized.slug, normalized);
  }
}

export function preloadExtensionIndex() {
  if (typeof window === 'undefined' || typeof fetch !== 'function') {
    return Promise.resolve(false);
  }
  if (indexLoaded) return Promise.resolve(true);
  if (indexPromise) return indexPromise;

  const url = getAssetUrl('/data/extensions/index.json');
  indexPromise = fetch(url)
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      if (data) registerManifestEntries(data);
      indexLoaded = true;
      return true;
    })
    .catch(() => {
      indexLoaded = true;
      return false;
    })
    .finally(() => {
      indexPromise = null;
    });

  return indexPromise;
}

export function getExtensionsForLessonSync(unitId, lessonIndex) {
  if (!indexLoaded || !unitId || isExtensionBlockedContext(unitId)) return [];
  const idx = Number(lessonIndex);
  if (!Number.isInteger(idx) || idx < 0) return [];
  const raw = byUnitLesson.get(`${String(unitId).trim()}:${idx}`) || [];
  return raw.filter((entry) => !isExtensionBlockedContext(unitId, entry));
}

export function getExtensionsForPersonSync(unitId, personName) {
  if (!indexLoaded || !unitId || !personName || isExtensionBlockedContext(unitId)) return [];
  const needle = String(personName).trim().toLowerCase();
  if (!needle) return [];
  const uid = String(unitId).trim();
  const hits = [];
  for (const entry of bySlug.values()) {
    if (entry.unitId !== uid) continue;
    if (isExtensionBlockedContext(uid, entry)) continue;
    const personMatch = entry.personNames.some((p) => {
      const lp = String(p || '').trim().toLowerCase();
      return lp && (lp === needle || needle.includes(lp) || lp.includes(needle));
    });
    if (personMatch) hits.push(entry);
  }
  return hits;
}

export function getExtensionManifestBySlug(slug) {
  if (!slug || !indexLoaded) return null;
  const entry = bySlug.get(String(slug).trim()) || null;
  if (!entry) return null;
  if (isExtensionBlockedContext(entry.unitId, entry)) return null;
  return entry;
}

export function matchExtensionForBlock(extensions, block) {
  if (!Array.isArray(extensions) || extensions.length === 0 || !block) return null;
  const haystack = `${block.theme_heading || ''} ${block.title || ''} ${block.text || ''} ${block.content || ''}`
    .replace(/<[^>]+>/g, ' ')
    .toLowerCase();
  for (const ext of extensions) {
    if (
      ext.triggerKeywords.some((kw) => {
        const cleanKw = String(kw || '').trim().toLowerCase();
        return cleanKw && haystack.includes(cleanKw);
      })
    ) {
      return ext;
    }
  }
  return null;
}

export function renderStretchBarHTML(ext) {
  if (!ext || isExtensionBlockedContext(ext.unitId, ext)) return '';
  const isKs2Sheet = isKs2ExtensionEntry(ext);
  const slug = escHtml(ext.slug);
  const unitId = escHtml(ext.unitId);
  const lessonIndex = escHtml(ext.lessonIndex);
  const mins = Number(ext.readingMinutes) || 5;
  const badgeHtml = ext.badge ? `<span class="hh-ext-badge">${escHtml(ext.badge)}</span>` : '';
  const kickerText = isKs2Sheet ? 'History Detective Challenge' : 'Finished early? Go Deeper';
  const openBtnLabel = isKs2Sheet
    ? `Open Detective Sheet (${mins}-min read)`
    : `Open Stretch Sheet (${mins}-min read)`;

  const pdfHref =
    ext.pdfUrl && (/^\/pdfs\//i.test(ext.pdfUrl) || /^https?:\/\//i.test(ext.pdfUrl))
      ? escHtml(getAssetUrl(ext.pdfUrl))
      : '';
  const pdfBtnHtml = pdfHref
    ? `<a
          class="hh-ext-btn-print"
          href="${pdfHref}"
          target="_blank"
          rel="noopener noreferrer"
          style="text-decoration:none;display:inline-flex;align-items:center;gap:6px;"
        >
          <i class="fa-solid fa-file-pdf" aria-hidden="true"></i>
          <span>${escHtml(ext.pdfLabel || 'Download PDF Pack')}</span>
        </a>`
    : '';

  return `
    <aside class="hh-ext-stretch-bar${isKs2Sheet ? ' is-ks2-detective' : ''} no-print" aria-label="${isKs2Sheet ? 'History Detective Extension Sheet' : 'Go Deeper Extension Sheet'}" data-extension-slug="${slug}">
      <div class="hh-ext-stretch-copy">
        <div class="hh-ext-stretch-kicker-row">
          <span class="hh-ext-kicker">
            <i class="fa-solid ${isKs2Sheet ? 'fa-magnifying-glass' : 'fa-compass'}" aria-hidden="true"></i> ${kickerText}
          </span>
          ${badgeHtml}
        </div>
        <h3 class="hh-ext-stretch-title">${escHtml(ext.title)}</h3>
        ${ext.subtitle ? `<p class="hh-ext-stretch-sub">${escHtml(ext.subtitle)}</p>` : ''}
      </div>
      <div class="hh-ext-stretch-actions">
        <button
          type="button"
          class="hh-ext-btn-primary"
          data-action="open-extension-sheet"
          data-extension-slug="${slug}"
          data-unit-id="${unitId}"
          data-lesson-index="${lessonIndex}"
        >
          <i class="fa-solid fa-book-open" aria-hidden="true"></i>
          <span>${openBtnLabel}</span>
        </button>
        ${pdfBtnHtml}
        <button
          type="button"
          class="hh-ext-btn-print"
          data-action="print-extension-sheet"
          data-extension-slug="${slug}"
          data-unit-id="${unitId}"
          data-lesson-index="${lessonIndex}"
        >
          <i class="fa-solid fa-print" aria-hidden="true"></i>
          <span>Print A4 Sheet</span>
        </button>
      </div>
    </aside>
  `;
}

export function renderInlineExtensionPillHTML(ext, variant = 'block') {
  if (!ext || isExtensionBlockedContext(ext.unitId, ext)) return '';
  const isKs2Sheet = isKs2ExtensionEntry(ext);
  const slug = escHtml(ext.slug);
  const unitId = escHtml(ext.unitId);
  const lessonIndex = escHtml(ext.lessonIndex);
  const mins = Number(ext.readingMinutes) || 5;
  const label = escHtml(ext.pillTitle || ext.title);
  const prefix = isKs2Sheet ? 'History Detective:' : 'Go Deeper:';
  const extraClass =
    variant === 'dossier'
      ? ' hh-ext-inline-pill--dossier'
      : variant === 'card'
        ? ' hh-ext-inline-pill--card'
        : '';

  return `
    <button
      type="button"
      class="hh-ext-inline-pill${extraClass}${isKs2Sheet ? ' is-ks2-detective' : ''} no-print"
      data-action="open-extension-sheet"
      data-extension-slug="${slug}"
      data-unit-id="${unitId}"
      data-lesson-index="${lessonIndex}"
      onclick="event.stopPropagation();"
    >
      <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
      <span>${prefix} <strong>${label}</strong></span>
      <span class="hh-ext-pill-meta">${mins}-min read</span>
    </button>
  `;
}

export function renderEndOfLessonStretchSlotHTML(unitId, lessonIndex) {
  if (!unitId || isExtensionBlockedContext(unitId)) return '';
  const idx = Number(lessonIndex);
  if (!Number.isInteger(idx) || idx < 0) return '';
  const exts = getExtensionsForLessonSync(unitId, idx);
  const inner = exts.length > 0 ? exts.map((ext) => renderStretchBarHTML(ext)).join('') : '';
  return `<div id="hh-extension-stretch-slot" data-ext-unit="${escHtml(unitId)}" data-ext-lesson-index="${idx}" data-ext-hydrated="${exts.length > 0 ? '1' : '0'}">${inner}</div>`;
}

export function hydrateLessonExtensionSlots(container, unitId, lessonIndex) {
  if (!container || !unitId || isExtensionBlockedContext(unitId)) return;
  const idx = Number(lessonIndex);
  if (!Number.isInteger(idx) || idx < 0) return;

  preloadExtensionIndex().then((ok) => {
    if (!ok) return;
    const exts = getExtensionsForLessonSync(unitId, idx);

    const slot = container.querySelector('#hh-extension-stretch-slot');
    if (slot) {
      slot.innerHTML = exts.map((ext) => renderStretchBarHTML(ext)).join('');
      slot.setAttribute('data-ext-hydrated', exts.length > 0 ? '1' : '0');
    }

    // Remove any previously injected inline callouts whose regional pack is now switched off
    const allowedSlugs = new Set(exts.map((e) => e.slug));
    container.querySelectorAll('.hh-ext-inline-callout').forEach((node) => {
      const btn = node.querySelector('[data-extension-slug]');
      const sl = btn ? btn.getAttribute('data-extension-slug') : '';
      if (sl && !allowedSlugs.has(sl)) node.remove();
    });

    if (exts.length === 0) return;

    // Hydrate inline block trigger on the first matching narrative block if not already rendered synchronously
    const renderedSlugs = new Set(
      Array.from(container.querySelectorAll('.hh-ext-inline-callout [data-extension-slug]')).map(
        (el) => el.getAttribute('data-extension-slug'),
      ),
    );

    const chunks = Array.from(container.querySelectorAll('.narrative-chunk[id^="para-"]'));
    for (const ext of exts) {
      if (renderedSlugs.has(ext.slug)) continue;
      for (const chunk of chunks) {
        if (chunk.id.startsWith('para-l4-')) continue;
        const text = (chunk.textContent || '').toLowerCase();
        const hit = ext.triggerKeywords.some((kw) => {
          const cleanKw = String(kw || '').trim().toLowerCase();
          return cleanKw && text.includes(cleanKw);
        });
        if (hit) {
          const callout = document.createElement('div');
          callout.className = 'hh-ext-inline-callout no-print';
          callout.innerHTML = renderInlineExtensionPillHTML(ext, 'block');
          chunk.appendChild(callout);
          renderedSlugs.add(ext.slug);
          break;
        }
      }
    }
  });
}

export function hydrateKeyIndividualExtensions(container, unitId) {
  if (!container || !unitId || isExtensionBlockedContext(unitId)) return;
  preloadExtensionIndex().then((ok) => {
    if (!ok) return;
    const cards = container.querySelectorAll('.person-card[data-agent-name]');
    cards.forEach((card) => {
      const name = card.getAttribute('data-agent-name') || '';
      const exts = getExtensionsForPersonSync(unitId, name);
      if (exts.length === 0) return;
      const back = card.querySelector('.card-back');
      if (!back || back.querySelector('.hh-ext-card-slot')) return;
      const slot = document.createElement('div');
      slot.className = 'hh-ext-card-slot no-print';
      slot.innerHTML = exts.map((ext) => renderInlineExtensionPillHTML(ext, 'card')).join('');
      const tapBack = back.lastElementChild;
      if (tapBack && /tap to flip back/i.test(tapBack.textContent || '')) {
        back.insertBefore(slot, tapBack);
      } else {
        back.appendChild(slot);
      }
    });
  });
}

export async function openExtensionSheet(slug, options = {}) {
  if (!slug) return;
  const manifestEntry = indexLoaded ? bySlug.get(String(slug).trim()) || null : null;
  if (manifestEntry && isExtensionBlockedContext(options.unitId || manifestEntry.unitId, manifestEntry)) {
    return;
  }
  const mod = await import('./extension_sheet_modal.js');
  return mod.openExtensionSheetModal(slug, options);
}

export async function printExtensionSheet(slug, options = {}) {
  if (!slug) return;
  const manifestEntry = indexLoaded ? bySlug.get(String(slug).trim()) || null : null;
  if (manifestEntry && isExtensionBlockedContext(options.unitId || manifestEntry.unitId, manifestEntry)) {
    return;
  }
  const mod = await import('./extension_sheet_modal.js');
  return mod.printExtensionSheetBySlug(slug, options);
}

if (typeof window !== 'undefined') {
  window.openExtensionSheet = openExtensionSheet;
  window.printExtensionSheet = printExtensionSheet;

  // Keep mounted lesson Go Deeper slots in sync immediately if School Controls toggles a Local History pack
  if (typeof window.addEventListener === 'function') {
    window.addEventListener('hh:school-config-updated', () => {
      const slot = document.getElementById('hh-extension-stretch-slot');
      if (!slot) return;
      const unitId = slot.getAttribute('data-ext-unit') || '';
      const lessonIndex = Number(slot.getAttribute('data-ext-lesson-index'));
      if (!unitId || !Number.isInteger(lessonIndex) || lessonIndex < 0) return;
      const container = slot.closest('#lesson-content-area') || slot.parentElement || document;
      hydrateLessonExtensionSlots(container, unitId, lessonIndex);
    });
  }
}
