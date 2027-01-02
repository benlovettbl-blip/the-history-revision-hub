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

function cleanGalleryClue(m) {
  const prompt = m?.detectiveRiddle?.question || m?.starterQuestions?.[0]?.question || m?.curatorHook || '';
  return String(prompt).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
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
    dlg.setAttribute('closedby', 'any');
    dlg.setAttribute('aria-labelledby', 'sir-dlg-title');
    dlg.innerHTML = `<div id="sir-dlg-mount"></div>`;
    document.body.appendChild(dlg);
    dlg.addEventListener('close', () => {
      dlg.returnValue = '';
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
      venue.isFree ? 'Free Entry' : '',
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
                    <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>
                    <span>Plan a Visit</span>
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
            Showing <strong>${filteredItems.length}</strong> HistoryStep ${filteredItems.length === 1 ? 'object' : 'objects'} linked to this venue. Always check the museum’s website before travelling — museums sometimes rest objects for conservation or lend them to other galleries.
          </p>

          <div class="sir-obj-grid">
            ${filteredItems
              .map((it) => {
                const clue = String(it.lookCloselyPrompt || it.hook || '').replace(/\s+/g, ' ').trim();
                const shortClue = (() => {
                  if (clue.length <= 195) return clue;
                  const slice = clue.slice(0, 192);
                  const lastSpace = slice.lastIndexOf(' ');
                  const trimmed = (lastSpace > 110 ? slice.slice(0, lastSpace) : slice).replace(/[.,;:\s-]+$/, '');
                  return `${trimmed}…`;
                })();
                const isGallery = it.sourceType === 'gallery';
                const btnLabel = isGallery ? 'Open in Gallery' : 'Open Audio Tour';
                return `
                <article class="sir-obj-card">
                  <div class="sir-obj-thumb">
                    <img src="${esc(getAssetUrl(it.image))}" alt="${esc(it.title)}" loading="lazy" decoding="async" />
                  </div>
                  <div class="sir-obj-info">
                    <h2 class="sir-obj-title">${esc(it.title)}</h2>
                    <div class="sir-obj-meta">${esc([it.date, it.unitTitleShort].filter(Boolean).join(' · '))}</div>
                    ${shortClue ? `<p class="sir-obj-clue">${esc(shortClue)}</p>` : ''}
                    <button
                      type="button"
                      class="sir-obj-btn"
                      data-sir-open-type="${esc(it.sourceType)}"
                      data-sir-open-id="${esc(it.id)}"
                      data-sir-open-unit="${esc(it.unitId || '')}"
                    >${btnLabel} &rarr;</button>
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
          } else {
            import('../masterpiece_studio.js')
              .then((mod) => {
                if (typeof mod.openProjectorMode === 'function') {
                  return mod.openProjectorMode(id);
                }
                if (typeof window !== 'undefined' && typeof window.switchView === 'function') {
                  return window.switchView('masterpiece');
                }
              })
              .catch(() => {
                if (typeof window !== 'undefined' && typeof window.switchView === 'function') {
                  window.switchView('masterpiece');
                }
              });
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
      const label = pin.isLondon
        ? `London · ${matchingVenues.length} venues`
        : `${pin.city} · ${matchingVenues.reduce((s, v) => s + v.objectCount, 0)}`;
      return `
        <button
          type="button"
          class="sir-map-pin ${pin.isLondon ? 'is-london' : ''} ${hasFree ? 'has-free' : ''} ${isActive ? 'is-active' : ''}"
          style="left:${pin.xPct}%;top:${pin.yPct}%;"
          data-sir-pin-city="${esc(pin.city)}"
          data-sir-pin-region="${esc(pin.region)}"
          aria-label="${esc(label)}"
          aria-pressed="${isActive ? 'true' : 'false'}"
        >
          <span class="sir-pin-dot" aria-hidden="true">${pin.isLondon ? matchingVenues.length : ''}</span>
          <span class="sir-pin-label" aria-hidden="true">${esc(label)}</span>
        </button>`;
    }).join('');

    const regionPillsHtml = UK_MUSEUM_REGIONS.map((reg) => {
      const active = filterState.region === reg && !filterState.selectedCity;
      return `<button type="button" class="sir-pill" data-sir-region="${esc(reg)}" aria-pressed="${active ? 'true' : 'false'}">${esc(reg)}</button>`;
    }).join('');

    const venuesHtml = visibleVenues.length
      ? `<ul class="sir-venue-list" aria-label="UK museums holding HistoryStep objects">
          ${visibleVenues
            .map((v) => {
              const thumbs = v.scopedItems.slice(0, 4);
              const moreCount = Math.max(0, v.scopedItems.length - thumbs.length);
              const isHighlighted = v.id === filterState.highlightedVenueId;
              return `
              <li class="sir-venue-card ${isHighlighted ? 'is-highlighted' : ''}" data-sir-venue-card="${esc(v.id)}">
                <div class="sir-venue-top">
                  <div style="min-width:0;">
                    <h3 class="sir-venue-name">${esc(v.name)}</h3>
                    <div class="sir-venue-meta">
                      <span>${esc(v.city || v.region)}</span>
                      ${v.isFree ? `<span class="sir-free-badge">Free Entry</span>` : `<span>${esc(v.location.split('·')[1]?.trim() || 'Check tickets')}</span>`}
                    </div>
                  </div>
                  <span class="sir-count-badge">${v.scopedCount} ${v.scopedCount === 1 ? 'item' : 'items'}</span>
                </div>

                ${v.familyTip ? `<p class="sir-venue-tip">${esc(v.familyTip)}</p>` : ''}

                <div class="sir-thumbs" aria-hidden="true">
                  ${thumbs
                    .map(
                      (it) =>
                        `<div class="sir-thumb-box"><img src="${esc(getAssetUrl(it.image))}" alt="" width="50" height="50" loading="lazy" decoding="async" /></div>`,
                    )
                    .join('')}
                  ${moreCount > 0 ? `<span class="sir-thumb-more">+${moreCount} more</span>` : ''}
                </div>

                <div class="sir-venue-actions">
                  <button type="button" class="sir-btn sir-btn-primary" data-sir-explore="${esc(v.id)}">Explore Objects</button>
                  ${
                    v.scopedTrailItems.length > 0
                      ? `<button type="button" class="sir-btn" data-sir-trail="${esc(v.id)}">
                          <i class="fa-solid fa-print" aria-hidden="true"></i>
                          <span>Spotter Trail</span>
                        </button>`
                      : ''
                  }
                  ${
                    !lockedPupil && v.visitUrl
                      ? `<a href="${esc(v.visitUrl)}" target="_blank" rel="noopener noreferrer" class="sir-btn">
                          <span>Plan a Visit &#8599;</span>
                        </a>`
                      : ''
                  }
                </div>
              </li>`;
            })
            .join('')}
        </ul>`
      : `<div class="sir-empty">
          No UK museums match that filter combination yet.
          <button type="button" class="sir-btn" id="sir-clear-filters" style="margin-left:8px;">Show All UK Venues</button>
        </div>`;

    container.innerHTML = `
      <div class="sir-wrap" id="hh-see-it-real-root">
        <div class="sir-hero-strip">
          <div>
            <div class="sir-hero-kicker">See It In Real Life &bull; UK Museums</div>
            <h2 class="sir-hero-title">Visit the real museums behind your lessons</h2>
            <p class="sir-hero-sub">
              Pick a museum near you to explore every HistoryStep object and painting held there — then print a 1-page A4 Spotter Trail for a free weekend visit or school trip.
            </p>
          </div>
          <div class="sir-stat-row" aria-label="UK museum totals">
            <span class="sir-stat-pill">${catalog.totalVenues} UK Venues</span>
            <span class="sir-stat-pill is-free">${catalog.totalFreeVenues} Free Entry</span>
            <span class="sir-stat-pill">${catalog.totalObjects} Real Objects &amp; Paintings</span>
          </div>
        </div>

        <div class="sir-filters" aria-label="Filter UK museums">
          <div class="sir-region-pills" role="group" aria-label="Filter by UK region">
            ${regionPillsHtml}
          </div>
          <div class="sir-filter-right">
            <button type="button" class="sir-pill is-free-toggle" id="sir-free-toggle" aria-pressed="${filterState.freeOnly ? 'true' : 'false'}">
              Free Entry Only (${catalog.totalFreeVenues})
            </button>
            <select id="sir-course-select" class="sir-select" aria-label="Filter UK museums by course">
              <option value="ALL" ${filterState.unitId === 'ALL' ? 'selected' : ''}>All Courses (${catalog.unitsList.length})</option>
              ${catalog.unitsList
                .map((u) => `<option value="${esc(u.unitId)}" ${filterState.unitId === u.unitId ? 'selected' : ''}>${esc(u.title)}</option>`)
                .join('')}
            </select>
          </div>
        </div>

        <div class="sir-layout">
          <aside class="sir-map-card" aria-label="Interactive UK museum map">
            <div class="sir-map-head">
              <h3 class="sir-map-title">UK Museum Map</h3>
              <span class="sir-map-hint">${visibleVenues.length} shown</span>
            </div>
            <div class="sir-map-stage">
              <svg class="sir-map-svg" viewBox="${UK_MAP_VIEWBOX}" aria-hidden="true" focusable="false">
                <path class="sir-map-context" d="${UK_MAP_CONTEXT_PATH}" />
                <path class="sir-map-uk" d="${UK_MAP_UK_PATH}" />
              </svg>
              ${pinsHtml}
            </div>
            <div class="sir-map-legend">
              <span class="sir-legend-item"><span class="sir-legend-swatch is-free"></span> Free entry</span>
              <span class="sir-legend-item"><span class="sir-legend-swatch"></span> Ticketed / historic site</span>
            </div>
            ${
              filterState.selectedCity || filterState.region !== 'All UK' || filterState.freeOnly || filterState.unitId !== 'ALL'
                ? `<button type="button" class="sir-btn sir-map-reset" id="sir-map-reset">Reset Filters &amp; Show All UK</button>`
                : ''
            }
          </aside>

          <div class="sir-venues-col">
            ${venuesHtml}

            <div class="sir-local-card" aria-label="Local museum detective trail">
              <div class="sir-local-copy">
                <h3 class="sir-local-title">Not near these museums? Check your local town museum!</h3>
                <p class="sir-local-desc">
                  Nearly every county town in Britain holds real Roman finds, Tudor pots, Victorian tools, or local wartime objects — print our blank Detective Sheet and bring it anywhere.
                </p>
              </div>
              <div class="sir-local-actions">
                <button type="button" class="sir-btn sir-btn-primary" id="sir-local-trail-btn">
                  <i class="fa-solid fa-print" aria-hidden="true"></i>
                  <span>Print Local Museum Sheet (A4)</span>
                </button>
                ${
                  !lockedPupil
                    ? `<a href="https://finds.org.uk/" target="_blank" rel="noopener noreferrer" class="sir-btn">
                        <span>Local Finds (PAS) &#8599;</span>
                      </a>`
                    : ''
                }
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    // Wire events
    container.querySelectorAll('[data-sir-region]').forEach((btn) => {
      btn.addEventListener('click', () => {
        filterState.region = btn.getAttribute('data-sir-region') || 'All UK';
        filterState.selectedCity = '';
        filterState.highlightedVenueId = '';
        render();
      });
    });

    container.querySelector('#sir-free-toggle')?.addEventListener('click', () => {
      filterState.freeOnly = !filterState.freeOnly;
      render();
    });

    container.querySelector('#sir-course-select')?.addEventListener('change', (e) => {
      filterState.unitId = e.target.value || 'ALL';
      filterState.selectedCity = '';
      render();
    });

    container.querySelector('#sir-map-reset')?.addEventListener('click', () => {
      filterState.region = 'All UK';
      filterState.freeOnly = false;
      filterState.unitId = 'ALL';
      filterState.selectedCity = '';
      filterState.highlightedVenueId = '';
      render();
    });

    container.querySelector('#sir-clear-filters')?.addEventListener('click', () => {
      filterState.region = 'All UK';
      filterState.freeOnly = false;
      filterState.unitId = 'ALL';
      filterState.selectedCity = '';
      filterState.highlightedVenueId = '';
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
        } else if (visibleVenueIds.has(filterState.highlightedVenueId)) {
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

    container.querySelector('#sir-local-trail-btn')?.addEventListener('click', () => {
      openPrintableSpotterTrail({ isBlankLocal: true });
    });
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
