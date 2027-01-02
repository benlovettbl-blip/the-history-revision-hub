/**
 * HistoryStep — "See It In Real Life" Unified UK Museums Hub
 *
 * Unites Museum V2 objects + Gallery artworks held inside visitable UK museums,
 * paired with a pre-projected Natural Earth UK map (zero runtime d3-geo/CDN),
 * course/region/Free-Entry filtering, accessible native `<dialog>` venue exploration,
 * and 1-click printable A4 Spotter Trails.
 *
 * Safeguarding:
 *  - `ks1Only`: strictly `ks1_*` museum objects only (zero Gallery, zero KS2/KS3/GCSE/Shoah).
 *  - `ks2Only`: strictly `ks2_*` museum objects + Gallery items mapped to `ks2_*` lessons.
 *  - Solemn witnesses (`tone === 'solemn'` / `the_shoah`) are excluded from playful Spotter Trails.
 */

import './see_it_real_hub.css';
import { getAssetUrl } from './assets.js';
import {
  UK_MUSEUM_REGIONS,
  getInstitutionById,
  getInstitutionVisitUrl,
  isFreeEntryInstitution,
  isVisitableUkInstitution,
} from '../data/museum_institutions.js';
import {
  UK_MAP_CITY_PINS,
  UK_MAP_CONTEXT_PATH,
  UK_MAP_UK_PATH,
  UK_MAP_VIEWBOX,
} from '../data/uk_museum_map_paths.js';
import { getMuseumV2Exhibits } from '../data/museum_v2/pilot_curated.js';
import { MASTERPIECES_DATA } from '../data/masterpieces_data.js';
import { resolveGalleryMuseumLink } from '../data/gallery_curation_registry.js';
import {
  PENDING_STUDIO_AUDIO_IDS,
  getLessonsForMasterpiece,
} from '../data/lesson_masterpiece_map.js';
import { getShortUnitTitle } from '../data/unit_titles.js';
import { isKs1UnitId } from '../utils/ks1_mode.js';
import { isKs2UnitId } from '../utils/ks2_mode.js';
import {
  isTrailEligibleItem,
  openPrintableSpotterTrail,
} from './museum_spotter_trail.js';

const ANCHOR_PIN_SIDE = {
  Edinburgh: 'right',
  Belfast: 'left',
  Manchester: 'left',
  York: 'right',
  London: 'right',
};

function esc(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function normImageKey(imgPath = '') {
  return String(imgPath || '')
    .trim()
    .replace(/^https?:\/\/[^/]+/i, '')
    .replace(/^\/+/, '')
    .toLowerCase();
}

function isLockedPupilMode() {
  if (typeof window === 'undefined') return false;
  try {
    const p = new URLSearchParams(window.location.search);
    return (
      p.get('locked') === 'true' ||
      p.get('mode') === 'pupil' ||
      p.get('safeguard') === 'true'
    );
  } catch {
    return false;
  }
}

function clearVenueUrlParam() {
  if (typeof window === 'undefined' || typeof window.history?.replaceState !== 'function') return;
  try {
    const url = new URL(window.location.href);
    if (!url.searchParams.has('venue')) return;
    url.searchParams.delete('venue');
    window.history.replaceState(window.history.state || {}, '', url.toString());
  } catch {
    // Ignore restricted history contexts
  }
}

function cleanGalleryClue(m) {
  const prompt = m?.detectiveRiddle?.question || m?.starterQuestions?.[0]?.question || m?.curatorHook || '';
  return String(prompt).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function cleanShortTitle(raw = '') {
  return String(raw || '')
    .replace(/\s*\([^)]{22,}\)\s*/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function formatFeaturedObjects(items = []) {
  const unique = [];
  const seen = new Set();
  for (const it of items) {
    const t = cleanShortTitle(it?.title || '');
    if (!t) continue;
    const key = t.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(t);
  }
  if (unique.length === 0) return '';
  const shown = unique.slice(0, unique.length === 3 ? 3 : 2);
  const rest = Math.max(0, unique.length - shown.length);
  return rest > 0 ? `${shown.join(' · ')} · +${rest} more` : shown.join(' · ');
}

function renderVitrineImg(item, { highPriority = false, decorative = true, useMat = true } = {}) {
  const src = esc(getAssetUrl(item.image));
  const alt = decorative ? '' : esc(item.title || '');
  const attrs = highPriority
    ? 'fetchpriority="high" decoding="async"'
    : 'loading="lazy" decoding="async"';
  const img = `<img src="${src}" alt="${alt}" ${attrs} />`;
  return useMat && item.lightBackdrop ? `<div class="sir-archival-mat">${img}</div>` : img;
}

function renderVenueVitrine(items = [], isFirstCard = false) {
  const withImg = items.filter((it) => Boolean(it?.image));
  const shown = withImg.slice(0, 3);
  if (shown.length === 0) {
    return `<div class="sir-stage is-empty" aria-hidden="true"><span>Archival collection</span></div>`;
  }
  if (shown.length === 1) {
    return `
      <div class="sir-stage is-single" aria-hidden="true">
        <div class="sir-stage-cell">
          ${renderVitrineImg(shown[0], { highPriority: isFirstCard, decorative: true, useMat: false })}
        </div>
      </div>`;
  }
  if (shown.length === 2) {
    return `
      <div class="sir-stage is-diptych" aria-hidden="true">
        <div class="sir-stage-cell">
          ${renderVitrineImg(shown[0], { highPriority: isFirstCard, decorative: true, useMat: false })}
        </div>
        <div class="sir-stage-cell">
          ${renderVitrineImg(shown[1], { highPriority: false, decorative: true, useMat: false })}
        </div>
      </div>`;
  }
  const extra = Math.max(0, items.length - 3);
  return `
    <div class="sir-stage is-triptych" aria-hidden="true">
      <div class="sir-stage-cell is-lead">
        ${renderVitrineImg(shown[0], { highPriority: isFirstCard, decorative: true, useMat: false })}
      </div>
      <div class="sir-stage-cell">
        ${renderVitrineImg(shown[1], { highPriority: false, decorative: true, useMat: false })}
      </div>
      <div class="sir-stage-cell">
        ${renderVitrineImg(shown[2], { highPriority: false, decorative: true, useMat: false })}
        ${extra > 0 ? `<span class="sir-stage-more">+${extra}</span>` : ''}
      </div>
    </div>`;
}

export function buildSeeItRealCatalog({ ks1Only = false, ks2Only = false } = {}) {
  const museumItems = getMuseumV2Exhibits({ unitId: 'ALL', ks1Only, ks2Only });
  const byVenueMap = new Map();
  const seenImgByVenue = new Map();
  const unitsSet = new Map();

  const addItem = (inst, item) => {
    if (!isVisitableUkInstitution(inst)) return;
    if (!byVenueMap.has(inst.id)) {
      byVenueMap.set(inst.id, {
        id: inst.id,
        name: inst.name,
        city: inst.city || '',
        region: inst.ukRegion || 'London',
        location: inst.location || '',
        isFree: isFreeEntryInstitution(inst),
        url: inst.url || '',
        visitUrl: getInstitutionVisitUrl(inst),
        familyTip: inst.familyTip || '',
        items: [],
      });
      seenImgByVenue.set(inst.id, new Set());
    }
    const imgKey = normImageKey(item.image);
    const seen = seenImgByVenue.get(inst.id);
    if (imgKey && seen.has(imgKey)) return;
    if (imgKey) seen.add(imgKey);

    byVenueMap.get(inst.id).items.push(item);
    for (const uid of item.unitIds || []) {
      if (!uid) continue;
      if (ks1Only && !isKs1UnitId(uid)) continue;
      if (ks2Only && !isKs2UnitId(uid)) continue;
      if (!unitsSet.has(uid)) {
        unitsSet.set(uid, getShortUnitTitle(uid) || uid);
      }
    }
  };

  // 1. Museum V2 exhibits
  for (const ex of museumItems) {
    if (!ex.isVisitableUkMuseum || !ex.institutionId) continue;
    if (ks1Only && !isKs1UnitId(ex.unitId)) continue;
    if (ks2Only && !isKs2UnitId(ex.unitId)) continue;
    const inst = getInstitutionById(ex.institutionId);
    if (!inst) continue;

    const unitIds = Array.from(
      new Set([ex.unitId, ...(ex.lessons || []).map((l) => l.unitId)].filter(Boolean)),
    ).filter((uid) => (ks1Only ? isKs1UnitId(uid) : ks2Only ? isKs2UnitId(uid) : true));

    addItem(inst, {
      id: ex.id,
      sourceType: 'museum',
      title: ex.title,
      date: ex.date || '',
      image: ex.image || '',
      lightBackdrop: Boolean(ex.lightBackdrop),
      unitId: ex.unitId || '',
      unitTitle: ex.unitTitle || getShortUnitTitle(ex.unitId) || '',
      unitTitleShort: getShortUnitTitle(ex.unitId) || ex.unitTitle || '',
      unitIds,
      keyStage: ex.keyStage || '',
      tone: ex.tone || 'standard',
      isCuratedV2: Boolean(ex.isCuratedV2),
      lookCloselyPrompt: ex.hideLabelPrompt || ex.hook || ex.wallLabel || '',
      hook: ex.hook || '',
      wallLabel: ex.wallLabel || '',
    });
  }

  // 2. Gallery masterpieces (never included in KS1-only mode; strictly KS2-mapped in KS2-only mode)
  if (!ks1Only && Array.isArray(MASTERPIECES_DATA)) {
    for (const m of MASTERPIECES_DATA) {
      if (!m || !m.id || PENDING_STUDIO_AUDIO_IDS.has(m.id)) continue;
      const gLink = resolveGalleryMuseumLink(m);
      if (!gLink.isVisitableUk || !gLink.institution) continue;

      const rawKind = String(m.kind || 'painting').toLowerCase();
      if (ks2Only && (rawKind === 'parallel_witness' || rawKind === 'compare_canvas')) continue;

      const lessonLinks = getLessonsForMasterpiece(m.id) || [];
      const allUnitIds = Array.from(new Set(lessonLinks.map((l) => l.unitId).filter(Boolean)));
      if (allUnitIds.includes('the_shoah') && ks2Only) continue;

      const scopedUnitIds = ks2Only ? allUnitIds.filter((uid) => isKs2UnitId(uid)) : allUnitIds;
      if (ks2Only && scopedUnitIds.length === 0) continue;

      const primaryUnitId = scopedUnitIds[0] || '';
      const shortUnit = primaryUnitId ? getShortUnitTitle(primaryUnitId) || primaryUnitId : 'The Gallery';

      addItem(gLink.institution, {
        id: m.id,
        sourceType: 'gallery',
        title: String(m.title || '').replace(/\s*\([^)]{30,}\)\s*$/, ''),
        date: m.date || '',
        image: m.image || '',
        lightBackdrop: false,
        unitId: primaryUnitId,
        unitTitle: shortUnit,
        unitTitleShort: shortUnit,
        unitIds: scopedUnitIds,
        keyStage: ks2Only ? 'KS2' : '',
        tone: rawKind === 'solemn' ? 'solemn' : 'standard',
        isCuratedV2: true,
        lookCloselyPrompt: cleanGalleryClue(m),
        hook: m.curatorHook || '',
        wallLabel: m.curatorHook || '',
      });
    }
  }

  const venues = Array.from(byVenueMap.values())
    .map((v) => {
      const trailItems = v.items.filter(isTrailEligibleItem);
      const unitIds = Array.from(new Set(v.items.flatMap((it) => it.unitIds || []).filter(Boolean)));
      return {
        ...v,
        objectCount: v.items.length,
        trailCount: trailItems.length,
        trailItems,
        unitIds,
      };
    })
    .sort((a, b) => b.objectCount - a.objectCount || a.name.localeCompare(b.name));

  const byVenueId = new Map(venues.map((v) => [v.id, v]));
  const totalObjects = venues.reduce((sum, v) => sum + v.objectCount, 0);
  const totalFreeObjects = venues
    .filter((v) => v.isFree)
    .reduce((sum, v) => sum + v.objectCount, 0);
  const totalFreeVenues = venues.filter((v) => v.isFree).length;
  const unitsList = Array.from(unitsSet.entries())
    .map(([unitId, title]) => ({ unitId, title }))
    .sort((a, b) => a.title.localeCompare(b.title));

  return {
    venues,
    byVenueId,
    totalVenues: venues.length,
    totalFreeVenues,
    totalObjects,
    totalFreeObjects,
    unitsList,
  };
}

export function getUkVenuesForUnit(unitId, { ks1Only = false, ks2Only = false } = {}) {
  const clean = String(unitId || '').trim();
  if (!clean || clean === 'ALL') return [];
  const catalog = buildSeeItRealCatalog({ ks1Only, ks2Only });
  return catalog.venues
    .filter((v) => v.unitIds.includes(clean))
    .map((v) => {
      const matchingItems = v.items.filter((it) => (it.unitIds || []).includes(clean));
      return {
        ...v,
        matchingItems,
        matchingCount: matchingItems.length,
      };
    })
    .sort((a, b) => b.matchingCount - a.matchingCount || a.name.localeCompare(b.name));
}

function wireDialogLightDismissFallback(dlg) {
  if (!dlg || 'closedBy' in HTMLDialogElement.prototype) return;
  let pressedOutside = false;
  const outside = (e) => {
    const r = dlg.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  dlg.addEventListener('pointerdown', (e) => {
    pressedOutside = outside(e);
  });
  dlg.addEventListener('pointerup', (e) => {
    if (pressedOutside && outside(e)) dlg.close();
  });
}

function ensureVenueDialog() {
  if (typeof document === 'undefined') return null;
  let dlg = document.getElementById('hh-see-it-real-dialog');
  if (!dlg) {
    dlg = document.createElement('dialog');
    dlg.id = 'hh-see-it-real-dialog';
    dlg.className = 'sir-dialog';
    dlg.tabIndex = -1;
    dlg.setAttribute('closedby', 'any');
    dlg.setAttribute('aria-labelledby', 'sir-dlg-title');
    dlg.innerHTML = `<div id="sir-dlg-mount" class="sir-dlg-mount"></div>`;
    document.body.appendChild(dlg);
    dlg.addEventListener('close', () => {
      dlg.returnValue = '';
      clearVenueUrlParam();
    });
    wireDialogLightDismissFallback(dlg);
  }
  return dlg;
}

export function openSeeItRealVenueDialog({
  venueId,
  courseUnitId = 'ALL',
  ks1Only = false,
  ks2Only = false,
  catalog = null,
  onOpenExhibit = null,
  onOpenGalleryPiece = null,
} = {}) {
  if (typeof document === 'undefined') return;
  const data = catalog || buildSeeItRealCatalog({ ks1Only, ks2Only });
  const venue = data.byVenueId.get(String(venueId || '').trim());
  if (!venue) return;

  const dlg = ensureVenueDialog();
  const mount = dlg?.querySelector('#sir-dlg-mount');
  if (!dlg || !mount) return;

  const lockedPupil = ks1Only && isLockedPupilMode();
  let activeCourse =
    courseUnitId && courseUnitId !== 'ALL' && venue.unitIds.includes(courseUnitId)
      ? courseUnitId
      : 'ALL';

  const renderInner = () => {
    const filteredItems =
      activeCourse === 'ALL'
        ? venue.items
        : venue.items.filter((it) => (it.unitIds || []).includes(activeCourse));
    const trailItems = filteredItems.filter(isTrailEligibleItem);
    const activeCourseLabel =
      activeCourse === 'ALL' ? '' : getShortUnitTitle(activeCourse) || activeCourse;

    const courseOptions = venue.unitIds
      .map((uid) => ({ uid, title: getShortUnitTitle(uid) || uid }))
      .sort((a, b) => a.title.localeCompare(b.title));

    const locationKickerParts = [
      venue.region,
      venue.city && venue.city !== venue.region ? venue.city : '',
      venue.isFree ? 'Free Entry' : venue.location.split('·')[1]?.trim() || 'Ticketed Entry',
    ].filter(Boolean);

    mount.innerHTML = `
      <header class="sir-dlg-head">
        <div class="sir-dlg-inner sir-dlg-head-row">
          <div style="min-width:0;">
            <div class="sir-dlg-kicker">${esc(locationKickerParts.join(' · '))}</div>
            <h1 id="sir-dlg-title" class="sir-dlg-title">${esc(venue.name)}</h1>
            ${venue.familyTip ? `<p class="sir-dlg-tip">${esc(venue.familyTip)}</p>` : ''}
          </div>
          <form method="dialog" style="margin:0;flex-shrink:0;">
            <button type="submit" class="sir-dlg-back-btn">&larr; Back to UK Museums</button>
          </form>
        </div>
      </header>

      <div class="sir-dlg-bar">
        <div class="sir-dlg-inner sir-dlg-bar-row">
          <div class="sir-dlg-actions">
            ${
              trailItems.length > 0
                ? `<button type="button" class="sir-btn sir-btn-primary" id="sir-dlg-print-trail">
                    <i class="fa-solid fa-print" aria-hidden="true"></i>
                    <span>Print A4 Spotter Trail (${Math.min(6, trailItems.length)} Stops)</span>
                  </button>`
                : ''
            }
            ${
              !lockedPupil && venue.visitUrl
                ? `<a href="${esc(venue.visitUrl)}" target="_blank" rel="noopener noreferrer" class="sir-btn">
                    <span>Plan a Visit &#8599;</span>
                  </a>`
                : ''
            }
          </div>
          ${
            courseOptions.length > 1
              ? `<select id="sir-dlg-course-select" class="sir-select" aria-label="Filter objects at this museum by course">
                  <option value="ALL" ${activeCourse === 'ALL' ? 'selected' : ''}>All Courses (${venue.items.length})</option>
                  ${courseOptions
                    .map((c) => `<option value="${esc(c.uid)}" ${activeCourse === c.uid ? 'selected' : ''}>${esc(c.title)}</option>`)
                    .join('')}
                </select>`
              : ''
          }
        </div>
      </div>

      <div class="sir-dlg-body">
        <div class="sir-dlg-inner">
          <p class="sir-dlg-notice">
            Showing <strong>${filteredItems.length}</strong> HistoryStep ${filteredItems.length === 1 ? 'object' : 'objects'} linked to this venue. Check the museum’s website before travelling — objects occasionally rest for conservation or go on loan.
          </p>

          <div class="sir-obj-grid">
            ${filteredItems
              .map((it, idx) => {
                const clue = String(it.lookCloselyPrompt || it.hook || '').replace(/\s+/g, ' ').trim();
                const shortClue = (() => {
                  if (clue.length <= 165) return clue;
                  const slice = clue.slice(0, 162);
                  const lastSpace = slice.lastIndexOf(' ');
                  const trimmed = (lastSpace > 95 ? slice.slice(0, lastSpace) : slice).replace(/[.,;:\s-]+$/, '');
                  return `${trimmed}…`;
                })();
                const isGallery = it.sourceType === 'gallery';
                const btnLabel = isGallery ? 'Open in Gallery' : 'Open Audio Tour';
                return `
                <article class="sir-obj-card">
                  <div class="sir-obj-stage" aria-hidden="true">
                    ${renderVitrineImg(it, { highPriority: idx === 0, decorative: true })}
                  </div>
                  <div class="sir-obj-body">
                    <div class="sir-obj-kicker">
                      ${it.date ? `<span class="sir-obj-date">${esc(it.date)}</span><span aria-hidden="true">&middot;</span>` : ''}
                      <span>${esc(it.unitTitleShort)}</span>
                    </div>
                    <h2 class="sir-obj-title">
                      <button
                        type="button"
                        class="sir-obj-trigger"
                        data-sir-open-type="${esc(it.sourceType)}"
                        data-sir-open-id="${esc(it.id)}"
                        data-sir-open-unit="${esc(it.unitId || '')}"
                      >${esc(it.title)}</button>
                    </h2>
                    ${shortClue ? `<p class="sir-obj-clue">${esc(shortClue)}</p>` : ''}
                    <div class="sir-obj-foot">
                      <span class="sir-obj-cta" aria-hidden="true">${btnLabel} &rarr;</span>
                    </div>
                  </div>
                </article>`;
              })
              .join('')}
          </div>
        </div>
      </div>
    `;

    mount.querySelector('#sir-dlg-print-trail')?.addEventListener('click', () => {
      openPrintableSpotterTrail({
        venue,
        items: trailItems,
        courseFilterLabel: activeCourseLabel,
      });
    });

    mount.querySelector('#sir-dlg-course-select')?.addEventListener('change', (e) => {
      activeCourse = e.target.value || 'ALL';
      renderInner();
      dlg.scrollTop = 0;
    });

    mount.querySelectorAll('[data-sir-open-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const type = btn.getAttribute('data-sir-open-type');
        const id = btn.getAttribute('data-sir-open-id');
        const unit = btn.getAttribute('data-sir-open-unit') || '';
        if (dlg.open) dlg.close();
        if (type === 'gallery') {
          if (typeof onOpenGalleryPiece === 'function') {
            onOpenGalleryPiece(id);
          } else if (typeof window !== 'undefined' && typeof window.openMasterpieceProjector === 'function') {
            window.openMasterpieceProjector(id);
          } else if (typeof window !== 'undefined' && typeof window.switchView === 'function') {
            window.switchView('masterpiece');
          }
        } else if (typeof onOpenExhibit === 'function') {
          onOpenExhibit(id, unit);
        } else if (typeof window !== 'undefined' && typeof window.hhOpenMuseumExhibit === 'function') {
          window.hhOpenMuseumExhibit({ exhibitId: id, unitId: unit });
        }
      });
    });
  };

  renderInner();
  if (!dlg.open) dlg.showModal();
  dlg.scrollTop = 0;
}

export function renderSeeItRealSection(
  container,
  {
    ks1Only = false,
    ks2Only = false,
    initialVenueId = '',
    initialUnitId = 'ALL',
    onOpenExhibit = null,
    onOpenGalleryPiece = null,
  } = {},
) {
  if (!container) return;
  const catalog = buildSeeItRealCatalog({ ks1Only, ks2Only });
  const lockedPupil = ks1Only && isLockedPupilMode();

  const filterState = {
    region: 'All UK',
    freeOnly: false,
    unitId:
      initialUnitId && initialUnitId !== 'ALL' && catalog.unitsList.some((u) => u.unitId === initialUnitId)
        ? initialUnitId
        : 'ALL',
    selectedCity: '',
    highlightedVenueId: initialVenueId && catalog.byVenueId.has(initialVenueId) ? initialVenueId : '',
    mobileMapOpen: false,
  };

  if (filterState.highlightedVenueId) {
    const hv = catalog.byVenueId.get(filterState.highlightedVenueId);
    if (hv?.region) filterState.region = hv.region;
  }

  const getFilteredVenues = () =>
    catalog.venues
      .map((v) => {
        const scopedItems =
          filterState.unitId === 'ALL'
            ? v.items
            : v.items.filter((it) => (it.unitIds || []).includes(filterState.unitId));
        return {
          ...v,
          scopedItems,
          scopedCount: scopedItems.length,
          scopedTrailItems: scopedItems.filter(isTrailEligibleItem),
        };
      })
      .filter((v) => {
        if (v.scopedCount === 0) return false;
        if (filterState.freeOnly && !v.isFree) return false;
        if (filterState.region !== 'All UK' && v.region !== filterState.region) return false;
        if (filterState.selectedCity) {
          const pinCity = v.region === 'London' ? 'London' : v.city || v.name;
          if (pinCity !== filterState.selectedCity) return false;
        }
        return true;
      });

  const render = () => {
    const visibleVenues = getFilteredVenues();
    const visibleVenueIds = new Set(visibleVenues.map((v) => v.id));
    const activeCourseLabel =
      filterState.unitId === 'ALL' ? '' : getShortUnitTitle(filterState.unitId) || filterState.unitId;
    const hasActiveFilter = Boolean(
      filterState.selectedCity ||
        filterState.region !== 'All UK' ||
        filterState.freeOnly ||
        filterState.unitId !== 'ALL',
    );
    const shownObjects = visibleVenues.reduce((sum, v) => sum + v.scopedCount, 0);
    const shownFreeVenues = visibleVenues.filter((v) => v.isFree).length;

    // Build visible map pins based on active free/unit filters (show all regions on map so users can hop!)
    const preRegionVenues = catalog.venues.filter((v) => {
      if (filterState.freeOnly && !v.isFree) return false;
      if (filterState.unitId !== 'ALL' && !v.unitIds.includes(filterState.unitId)) return false;
      return true;
    });
    const preRegionById = new Map(preRegionVenues.map((v) => [v.id, v]));

    const pinsHtml = UK_MAP_CITY_PINS.map((pin) => {
      const matchingVenues = pin.venueIds.map((vid) => preRegionById.get(vid)).filter(Boolean);
      if (matchingVenues.length === 0) return '';
      const hasFree = matchingVenues.some((v) => v.isFree);
      const isActive =
        (filterState.selectedCity && filterState.selectedCity === pin.city) ||
        (pin.isLondon && filterState.region === 'London' && !filterState.selectedCity) ||
        matchingVenues.some((v) => v.id === filterState.highlightedVenueId);
      const countTotal = matchingVenues.reduce((s, v) => s + v.objectCount, 0);
      const label = pin.isLondon
        ? `London · ${matchingVenues.length} museums`
        : `${pin.city} · ${matchingVenues.length} ${matchingVenues.length === 1 ? 'museum' : 'museums'} (${countTotal})`;
      const anchorSide = ANCHOR_PIN_SIDE[pin.city] || '';
      const anchorHtml =
        anchorSide && !isActive
          ? `<span class="sir-pin-anchor is-${anchorSide}" aria-hidden="true">${esc(pin.city)}</span>`
          : '';
      return `
        <button
          type="button"
          class="sir-map-pin ${pin.isLondon ? 'is-london' : ''} ${hasFree ? 'has-free' : 'is-ticketed'} ${isActive ? 'is-active' : ''}"
          style="left:${pin.xPct}%;top:${pin.yPct}%;"
          data-sir-pin-city="${esc(pin.city)}"
          data-sir-pin-region="${esc(pin.region)}"
          aria-label="${esc(label)}"
          aria-pressed="${isActive ? 'true' : 'false'}"
        >
          <span class="sir-pin-dot" aria-hidden="true">${pin.isLondon ? matchingVenues.length : ''}</span>
          ${anchorHtml}
          <span class="sir-pin-label" aria-hidden="true">${esc(pin.isLondon ? `London · ${matchingVenues.length} museums` : `${pin.city} · ${countTotal} ${countTotal === 1 ? 'object' : 'objects'}`)}</span>
        </button>`;
    }).join('');

    const regionTabsHtml = UK_MUSEUM_REGIONS.map((reg) => {
      const active = filterState.region === reg && !filterState.selectedCity;
      return `<button type="button" class="sir-tab" data-sir-region="${esc(reg)}" aria-pressed="${active ? 'true' : 'false'}">${esc(reg)}</button>`;
    }).join('');

    const ledgerSummaryHtml = filterState.selectedCity
      ? `<strong>${esc(filterState.selectedCity)}</strong> &middot; ${visibleVenues.length} ${visibleVenues.length === 1 ? 'museum' : 'museums'} &middot; ${shownObjects} ${shownObjects === 1 ? 'object' : 'objects'} on display`
      : filterState.region !== 'All UK'
        ? `<strong>${esc(filterState.region)}</strong> &middot; ${visibleVenues.length} ${visibleVenues.length === 1 ? 'museum' : 'museums'} &middot; ${shownFreeVenues} free entry &middot; ${shownObjects} objects`
        : `<strong>${visibleVenues.length} UK museums</strong> &middot; ${shownFreeVenues} free entry &middot; ${shownObjects} objects &amp; paintings`;

    const venuesHtml = visibleVenues.length
      ? `<ul class="sir-venue-list" data-count="${visibleVenues.length}" aria-label="UK museums holding HistoryStep objects">
          ${visibleVenues
            .map((v, idx) => {
              const isHighlighted = v.id === filterState.highlightedVenueId;
              const featuredStr = formatFeaturedObjects(v.scopedItems);
              const entryLabel = v.isFree
                ? 'Free entry'
                : v.location.split('·')[1]?.trim() || 'Ticketed entry';
              return `
              <li class="sir-venue-item">
                <article class="sir-venue-card ${isHighlighted ? 'is-highlighted' : ''}" data-sir-venue-card="${esc(v.id)}">
                  ${renderVenueVitrine(v.scopedItems, idx === 0)}
                  <div class="sir-venue-body">
                    <div class="sir-venue-kicker">
                      <span class="sir-venue-loc">
                        <span>${esc(v.city || v.region)}</span>
                        <span aria-hidden="true">&middot;</span>
                        <span class="${v.isFree ? 'sir-entry-free' : 'sir-entry-ticket'}">${esc(entryLabel)}</span>
                      </span>
                      <span class="sir-venue-count">${v.scopedCount} ${v.scopedCount === 1 ? 'object' : 'objects'}</span>
                    </div>

                    <h3 class="sir-venue-name">
                      <button type="button" class="sir-card-trigger" data-sir-explore="${esc(v.id)}">${esc(v.name)}</button>
                    </h3>

                    ${
                      featuredStr
                        ? `<p class="sir-venue-highlights"><span class="sir-highlights-label">On display:</span> ${esc(featuredStr)}</p>`
                        : ''
                    }

                    ${v.familyTip ? `<p class="sir-venue-tip">${esc(v.familyTip)}</p>` : ''}
                  </div>

                  <footer class="sir-venue-footer">
                    <span class="sir-explore-hint" aria-hidden="true">Explore objects &rarr;</span>
                    <div class="sir-venue-utils">
                      ${
                        v.scopedTrailItems.length > 0
                          ? `<button type="button" class="sir-util-link" data-sir-trail="${esc(v.id)}" aria-label="Print A4 Spotter Trail for ${esc(v.name)}">
                              <i class="fa-solid fa-print" aria-hidden="true"></i>
                              <span>Spotter Trail</span>
                            </button>`
                          : ''
                      }
                      ${
                        !lockedPupil && v.visitUrl
                          ? `<a href="${esc(v.visitUrl)}" target="_blank" rel="noopener noreferrer" class="sir-util-link" aria-label="Plan a visit to ${esc(v.name)}">
                              <span>Visit &#8599;</span>
                            </a>`
                          : ''
                      }
                    </div>
                  </footer>
                </article>
              </li>`;
            })
            .join('')}
        </ul>`
      : `<div class="sir-empty">
          No UK museums match that filter combination yet.
          <button type="button" class="sir-text-action" id="sir-clear-filters" style="margin-left:10px;">Show all UK museums</button>
        </div>`;

    container.innerHTML = `
      <div class="sir-wrap" id="hh-see-it-real-root">
        <div class="sir-toolbar" aria-label="Filter UK museums">
          <div class="sir-region-tabs" role="group" aria-label="Filter by UK region">
            ${regionTabsHtml}
          </div>
          <div class="sir-toolbar-controls">
            <button type="button" class="sir-free-toggle" id="sir-free-toggle" aria-pressed="${filterState.freeOnly ? 'true' : 'false'}">
              <span class="sir-free-dot" aria-hidden="true"></span>
              <span>Free entry (${catalog.totalFreeVenues})</span>
            </button>
            <select id="sir-course-select" class="sir-select" aria-label="Filter UK museums by course">
              <option value="ALL" ${filterState.unitId === 'ALL' ? 'selected' : ''}>All Courses (${catalog.unitsList.length})</option>
              ${catalog.unitsList
                .map((u) => `<option value="${esc(u.unitId)}" ${filterState.unitId === u.unitId ? 'selected' : ''}>${esc(u.title)}</option>`)
                .join('')}
            </select>
          </div>
        </div>

        <div class="sir-ledger" aria-live="polite">
          <div class="sir-ledger-left">
            <span class="sir-ledger-summary">${ledgerSummaryHtml}</span>
            ${
              hasActiveFilter
                ? `<button type="button" class="sir-text-action" id="sir-ledger-reset">Reset filters</button>`
                : ''
            }
          </div>
          <button type="button" class="sir-text-action sir-local-trigger" id="sir-ledger-local-btn">
            <i class="fa-solid fa-print" aria-hidden="true"></i>
            <span>Blank local museum sheet (A4)</span>
          </button>
        </div>

        <div class="sir-layout">
          <aside class="sir-map-card ${filterState.mobileMapOpen ? 'is-mobile-open' : ''}" aria-label="Interactive UK museum atlas">
            <div class="sir-map-head">
              <div class="sir-map-head-left">
                <h2 class="sir-map-title">UK Museum Atlas</h2>
                <span class="sir-map-hint">${visibleVenues.length} shown</span>
              </div>
              <button type="button" class="sir-map-toggle-btn" id="sir-map-toggle" aria-expanded="${filterState.mobileMapOpen ? 'true' : 'false'}" aria-controls="sir-map-collapsible">
                <span>${filterState.mobileMapOpen ? 'Hide map' : 'Explore map'}</span>
                <span aria-hidden="true">${filterState.mobileMapOpen ? '&#9652;' : '&#9662;'}</span>
              </button>
            </div>
            <div class="sir-map-collapsible" id="sir-map-collapsible">
              <div class="sir-map-stage">
                <svg class="sir-map-svg" viewBox="${UK_MAP_VIEWBOX}" aria-hidden="true" focusable="false">
                  <g class="sir-map-graticule">
                    <line x1="0" y1="80" x2="360" y2="80" />
                    <line x1="0" y1="160" x2="360" y2="160" />
                    <line x1="0" y1="240" x2="360" y2="240" />
                    <line x1="0" y1="320" x2="360" y2="320" />
                    <line x1="0" y1="400" x2="360" y2="400" />
                    <line x1="72" y1="0" x2="72" y2="440" />
                    <line x1="144" y1="0" x2="144" y2="440" />
                    <line x1="216" y1="0" x2="216" y2="440" />
                    <line x1="288" y1="0" x2="288" y2="440" />
                  </g>
                  <g class="sir-map-compass" transform="translate(28, 30)">
                    <line x1="0" y1="-11" x2="0" y2="11" />
                    <line x1="-7" y1="0" x2="7" y2="0" />
                    <polygon points="0,-13 -2.6,-6 2.6,-6" />
                    <text x="0" y="-16" text-anchor="middle">N</text>
                  </g>
                  <text class="sir-map-sea" x="294" y="142" text-anchor="middle">North Sea</text>
                  <text class="sir-map-sea" x="134" y="330" text-anchor="middle">Irish Sea</text>
                  <text class="sir-map-sea" x="228" y="410" text-anchor="middle">English Channel</text>
                  <path class="sir-map-context" d="${UK_MAP_CONTEXT_PATH}" />
                  <path class="sir-map-uk" d="${UK_MAP_UK_PATH}" />
                </svg>
                ${pinsHtml}
              </div>
              <div class="sir-map-legend">
                <span class="sir-legend-item"><span class="sir-legend-swatch is-free"></span> Free entry</span>
                <span class="sir-legend-item"><span class="sir-legend-swatch is-ticket"></span> Ticketed / historic site</span>
              </div>
              ${
                hasActiveFilter
                  ? `<button type="button" class="sir-btn sir-map-reset" id="sir-map-reset">Show All UK Museums</button>`
                  : ''
              }
            </div>
          </aside>

          <div class="sir-venues-col">
            ${venuesHtml}

            <div class="sir-local-card" aria-label="Local museum detective trail">
              <div class="sir-local-copy">
                <div class="sir-local-kicker">Any Town Museum in Britain</div>
                <h3 class="sir-local-title">Visiting a local county or town museum instead?</h3>
                <p class="sir-local-desc">
                  Nearly every county town holds real Roman finds, Tudor ceramics, Victorian tools, or wartime records — print our blank Detective Sheet and bring it anywhere.
                </p>
              </div>
              <div class="sir-local-actions">
                <button type="button" class="sir-btn sir-btn-primary" id="sir-local-trail-btn">
                  <i class="fa-solid fa-print" aria-hidden="true"></i>
                  <span>Print Local Sheet (A4)</span>
                </button>
                ${
                  !lockedPupil
                    ? `<a href="https://finds.org.uk/" target="_blank" rel="noopener noreferrer" class="sir-btn">
                        <span>Portable Antiquities &#8599;</span>
                      </a>`
                    : ''
                }
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    const resetAllFilters = () => {
      filterState.region = 'All UK';
      filterState.freeOnly = false;
      filterState.unitId = 'ALL';
      filterState.selectedCity = '';
      filterState.highlightedVenueId = '';
      clearVenueUrlParam();
      render();
    };

    // Wire events
    container.querySelectorAll('[data-sir-region]').forEach((btn) => {
      btn.addEventListener('click', () => {
        filterState.region = btn.getAttribute('data-sir-region') || 'All UK';
        filterState.selectedCity = '';
        filterState.highlightedVenueId = '';
        clearVenueUrlParam();
        render();
      });
    });

    container.querySelector('#sir-free-toggle')?.addEventListener('click', () => {
      filterState.freeOnly = !filterState.freeOnly;
      clearVenueUrlParam();
      render();
    });

    container.querySelector('#sir-course-select')?.addEventListener('change', (e) => {
      filterState.unitId = e.target.value || 'ALL';
      filterState.selectedCity = '';
      clearVenueUrlParam();
      render();
    });

    container.querySelector('#sir-map-reset')?.addEventListener('click', resetAllFilters);
    container.querySelector('#sir-ledger-reset')?.addEventListener('click', resetAllFilters);
    container.querySelector('#sir-clear-filters')?.addEventListener('click', resetAllFilters);
    container.querySelector('#sir-map-toggle')?.addEventListener('click', () => {
      filterState.mobileMapOpen = !filterState.mobileMapOpen;
      render();
    });

    container.querySelectorAll('[data-sir-pin-city]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const city = btn.getAttribute('data-sir-pin-city') || '';
        const region = btn.getAttribute('data-sir-pin-region') || 'All UK';
        const matchingPin = UK_MAP_CITY_PINS.find((p) => p.city === city);
        const matching = matchingPin
          ? matchingPin.venueIds.map((vid) => preRegionById.get(vid)).filter(Boolean)
          : [];
        clearVenueUrlParam();
        if (city === 'London') {
          filterState.region = 'London';
          filterState.selectedCity = '';
          filterState.highlightedVenueId = '';
          render();
          return;
        }
        filterState.region = region;
        filterState.selectedCity = city;
        filterState.highlightedVenueId = matching[0]?.id || '';
        render();
        if (matching.length === 1) {
          openSeeItRealVenueDialog({
            venueId: matching[0].id,
            courseUnitId: filterState.unitId,
            ks1Only,
            ks2Only,
            catalog,
            onOpenExhibit,
            onOpenGalleryPiece,
          });
        } else if (
          typeof window !== 'undefined' &&
          window.innerWidth <= 1020 &&
          visibleVenueIds.has(filterState.highlightedVenueId)
        ) {
          container
            .querySelector(`[data-sir-venue-card="${filterState.highlightedVenueId}"]`)
            ?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      });
    });

    container.querySelectorAll('[data-sir-explore]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const vid = btn.getAttribute('data-sir-explore');
        openSeeItRealVenueDialog({
          venueId: vid,
          courseUnitId: filterState.unitId,
          ks1Only,
          ks2Only,
          catalog,
          onOpenExhibit,
          onOpenGalleryPiece,
        });
      });
    });

    container.querySelectorAll('[data-sir-trail]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const vid = btn.getAttribute('data-sir-trail');
        const v = visibleVenues.find((x) => x.id === vid);
        if (!v) return;
        openPrintableSpotterTrail({
          venue: v,
          items: v.scopedTrailItems,
          courseFilterLabel: activeCourseLabel,
        });
      });
    });

    const openBlankLocal = () => openPrintableSpotterTrail({ isBlankLocal: true });
    container.querySelector('#sir-local-trail-btn')?.addEventListener('click', openBlankLocal);
    container.querySelector('#sir-ledger-local-btn')?.addEventListener('click', openBlankLocal);
  };

  render();

  if (initialVenueId && catalog.byVenueId.has(initialVenueId)) {
    setTimeout(() => {
      openSeeItRealVenueDialog({
        venueId: initialVenueId,
        courseUnitId: filterState.unitId,
        ks1Only,
        ks2Only,
        catalog,
        onOpenExhibit,
        onOpenGalleryPiece,
      });
    }, 60);
  }
}
