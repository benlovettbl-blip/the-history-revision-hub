import { appStore } from './store.js';
import { renderKeyTopicLessonsHTML } from '../lesson_cards.js';
import { renderCoverSourcesHTML } from '../cover_sources.js';
import { renderUnitSynopsis } from '../unit_synopses.js';
import { getAssetUrl } from './assets.js';
import { getUnitHeroDiptych } from '../data/unit_hero_diptychs.js';
import {
  renderHeroCurricularLaunchpad,
  renderStickyUnitResourceBar,
} from './hero_launchpad.js';
import { renderUnitVideoLibraryHTML } from './video_utils.js';
import {
  getSourceTourForAsset,
  isSolemnTour,
  isUnitSourceToursLoaded,
  preloadUnitSourceTours,
} from './source_tour_engine.js';

/**
 * Single Canonical Hero Focal-Point Registry (shared across SPA desktop & legacy unit views).
 */
export const HERO_POSITION_FALLBACKS = {
  ks2_stone_to_iron_age: 'center 78%',
  ks2_romans: 'center 38%',
  ks2_anglo_saxons_vikings: 'center 42%',
  ks2_ww2: 'center center',
  ks2_ancient_egypt: 'center 48%',
  ks2_ancient_greece: 'center 42%',
  ks2_early_islamic_baghdad: 'center 40%',
  ks2_maya_civilisation: 'center 46%',
  ks2_kingdom_of_benin: 'center 35%',
  ks2_victorian_britain: 'center 48%',
  ks2_crime_and_punishment: 'center 25%',
  ks2_local_history_detective: 'center 42%',
  monarchy_religion_power: 'center 12%',
  medieval_world_connected: 'center 35%',
  age_of_revolutions: 'center 35%',
  interwar_ww2: 'center 25%',
  us_civil_rights: 'center 25%',
  first_british_empire: 'center 35%',
  industrialisation_and_empire: 'center 52%',
  eee: 'center 10%',
  crime_punishment: 'center 25%',
  edexcel_medicine: 'center 32%',
  cme_new: 'center 20%',
  great_war_part2: 'center 18%',
  australia: 'center 70%',
  russia_soviet_union: 'center 25%',
  maos_china: 'center 20%',
  weimar_nazi_germany: 'center 20%',
  usa: 'center 25%',
  aqa_cold_war: 'center 28%',
};

function sanitizeCoverCaption(rawCap) {
  return String(rawCap || 'Historical Unit Cover Artwork')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/"/g, '&quot;');
}

function resolveHeroImageUrl(data) {
  if (!data) return '';
  if (
    data.cover_image &&
    typeof data.cover_image === 'string' &&
    !data.cover_image.includes('placeholder_cover')
  ) {
    return getAssetUrl(data.cover_image);
  }
  if (
    Array.isArray(data.cover_image) &&
    data.cover_image.length > 0 &&
    !String(data.cover_image[0]).includes('placeholder_cover')
  ) {
    return getAssetUrl(data.cover_image[0]);
  }
  if (data.homepage_background) {
    return getAssetUrl(data.homepage_background);
  }
  if (Array.isArray(data.cover_sources) && data.cover_sources.length > 0 && data.cover_sources[0]?.image) {
    return getAssetUrl(data.cover_sources[0].image);
  }
  return '';
}

function resolveUnitHeroEyebrow(unitId, data) {
  const idStr = String(unitId || data?.id || '');
  const isKs2 = idStr.startsWith('ks2_') || Boolean(data?.is_ks2);
  const isGcse =
    Boolean(data?.exam_board) ||
    data?.level === 'GCSE' ||
    /^(crime_punishment|edexcel_medicine|russia_soviet_union|maos_china|weimar_nazi_germany|eee|aqa_|migrants_britain|warfare_british_society|henry_viii_ministers|anglo_saxon_norman|richard_and_john|american_west|gcse_cold_war|cme_new|usa|ocr_)/.test(
      idStr,
    );
  const stageLabel = isKs2 ? 'KS2 UNIT' : isGcse ? 'GCSE UNIT' : 'KS3 UNIT';
  let period = String(data?.period || '').trim();
  if (!period && data?.title) {
    const m = String(data.title).match(/\(([^)]*\d{3,4}[^)]*)\)/);
    if (m) period = m[1].trim();
  }
  return period ? `${stageLabel} &bull; ${period}` : stageLabel;
}

function buildUnitCoverToolsHTML({ unitCoverTour, isSolemnCover, heroImageUrl, safeUnitCoverCap, hasCoverCaption }) {
  const btnHtml = unitCoverTour
    ? unitCoverTour.isOverture && !isSolemnCover
      ? `<button type="button" class="btn-unit-overture-cta unit-cover-listen-btn" data-action="open-source-tour" data-tour-id="${unitCoverTour.id}" title="Watch the Two-Voice Documentary Unit Trailer">
          <span class="overture-play-dot"><i class="fa-solid fa-play" aria-hidden="true"></i></span>
          <span>${unitCoverTour.ctaLabel || 'Unit Trailer · The Big Story'}</span>
        </button>`
      : `<button type="button" class="btn-banner-listen unit-cover-listen-btn" data-action="open-source-tour" data-tour-id="${unitCoverTour.id}" title="${isSolemnCover ? 'Watch archival context for this unit' : 'Listen to whole-unit audio introduction for this cover artwork'}">
          <i class="fas fa-headphones" aria-hidden="true"></i>
          <span>${isSolemnCover ? (unitCoverTour.ctaLabel || 'Archival Context') : 'Listen'}</span>
        </button>`
    : hasCoverCaption
      ? `<button type="button" class="btn-unit-cover-source" data-action="open-modal" data-src="${heroImageUrl}" data-caption="${safeUnitCoverCap}" title="${safeUnitCoverCap}" aria-label="View cover image source and caption">
          <i class="fa-solid fa-circle-info" aria-hidden="true"></i>
          <span>Cover Source</span>
        </button>`
      : '';
  const tooltipHtml = safeUnitCoverCap
    ? `<div class="lesson-banner-tooltip" role="tooltip">${safeUnitCoverCap}</div>`
    : '';
  return `${btnHtml}${tooltipHtml}`;
}

export function hydrateUnitHomeCoverTour(unitId, containerEl = document) {
  const key = String(unitId || '').trim();
  if (!key || typeof document === 'undefined') return;
  const root = containerEl || document;

  const applyHydration = () => {
    const heroEl = root.querySelector(`.unit-home-hero-split[data-unit-id="${key}"]`);
    if (!heroEl) return;
    const tour = getSourceTourForAsset(heroEl.dataset.src || '', `${key}_unit_cover`);
    if (!tour || heroEl.dataset.tourId === tour.id) return;

    const isSolemnCover = isSolemnTour(tour, key);
    heroEl.dataset.action = 'open-source-tour';
    heroEl.dataset.tourId = tour.id;
    heroEl.style.cursor = 'pointer';

    const toolsEl = heroEl.querySelector('.unit-home-hero-tools');
    if (toolsEl) {
      const tooltipEl = toolsEl.querySelector('.lesson-banner-tooltip');
      const existingTooltip = tooltipEl ? tooltipEl.outerHTML : '';
      toolsEl.innerHTML = `${buildUnitCoverToolsHTML({
        unitCoverTour: tour,
        isSolemnCover,
        heroImageUrl: heroEl.dataset.src || '',
        safeUnitCoverCap: '',
        hasCoverCaption: false,
      })}${existingTooltip}`;
    }
  };

  if (isUnitSourceToursLoaded(key)) {
    applyHydration();
  } else {
    preloadUnitSourceTours(key).then((loaded) => {
      if (loaded) applyHydration();
    });
  }
}

/**
 * Uniform Unit Home Tab Engine — single source of truth used by both desktop SPA (`src/views.js`)
 * and `renderHomepage()` (`src/core_app.js`).
 *
 * Layout Stack:
 *   1. Split-Hero Photographic Header (Unit Eyebrow + Enquiry Question + Unit Title | Faded-in Artwork + optional Cover Tour Listen pill)
 *   2. Sticky Unit Resource Bar (Resume, KT jump pills, Booklets, Infographics, Practice, Exam)
 *   3. Uniform Concise Unit Overview Card (2-sentence hook <= 46w + Key Milestone tags)
 *   4. Optional Unit Video Library
 *   5. Uniform Key Topic / Enquiry Lesson Grid
 */
export function renderUnitHomeTabHTML(unitData, unitId, options = {}) {
  const data = unitData || {};
  const activeUnitId = unitId || data.id || '';
  const launchpadHTML = renderHeroCurricularLaunchpad(activeUnitId, data);
  const isTripUnit = data.type === 'trip' || activeUnitId === 'trip_ypres';

  let headerHtml = '';
  if (isTripUnit) {
    const coverImage = data.cover_image ? getAssetUrl(data.cover_image) : '';
    let prepLessonIndex = -1;
    let prepLesson = null;
    if (Array.isArray(data.lessons)) {
      data.lessons.forEach((l, i) => {
        if (l.id === 'day_0') {
          prepLessonIndex = i;
          prepLesson = l;
        }
      });
    }
    headerHtml = `
      <div style="display: flex; flex-wrap: wrap; gap: 20px; align-items: stretch;">
        <div style="flex: 1.2; min-width: 300px; padding: 36px;">
          <h1 style="font-family: 'Playfair Display', serif; font-size: 2.5rem; color: #1a237e; margin: 0 0 10px 0; line-height: 1.15;">
            ${data.title || 'Featured Battlefield Tour'}
          </h1>
          <h2 style="font-size: 1.2rem; color: #64748b; font-weight: 400; margin: 0 0 24px 0;">
            ${data.enquiry_question || data.enquiry || 'Join the expedition'}
          </h2>
          ${
            prepLesson
              ? `
          <div style="background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; padding: 20px; margin-top: 16px;">
            <h3 style="margin: 0 0 8px 0; color: #334155; font-size: 1.1rem; display: flex; align-items: center; gap: 8px;">
              <i class="fa-solid fa-suitcase-rolling" style="color: #f59e0b;"></i> Final Preparations
            </h3>
            <p style="margin: 0 0 14px 0; color: #475569; font-size: 0.94rem;">
              ${prepLesson.enquiry || 'What to Pack & Logistics'}
            </p>
            <button class="btn-pedagogy-primary" data-action="render-lesson" data-index="${prepLessonIndex}" style="background: #2563eb; color: white; padding: 10px 20px; border-radius: 6px; font-weight: 600; border: none; cursor: pointer;">
              View Prep Pack
            </button>
          </div>`
              : ''
          }
        </div>
        <div style="flex: 1; min-width: 300px; padding: 20px;">
          <div style="width: 100%; height: 100%; min-height: 280px; background-image: url('${coverImage}'); background-size: cover; background-position: center; border-radius: 12px; box-shadow: 0 8px 25px rgba(0,0,0,0.15);"></div>
        </div>
      </div>
    `;
  } else {
    const diptych = getUnitHeroDiptych(activeUnitId);
    const heroImageUrl = resolveHeroImageUrl(data);
    if (heroImageUrl || diptych) {
      const heroBgPos =
        data.cover_image_position ||
        HERO_POSITION_FALLBACKS[activeUnitId] ||
        HERO_POSITION_FALLBACKS[data.id] ||
        'center';
      const isKs2Hero =
        String(activeUnitId).startsWith('ks2_') ||
        String(data.id || '').startsWith('ks2_') ||
        Boolean(data.is_ks2);
      const safeUnitCoverCap = sanitizeCoverCaption(
        data.cover_caption || data.banner_caption || data.title,
      );
      const hasCoverCaption = !diptych && Boolean(data.cover_caption || data.banner_caption);
      const unitCoverTour = getSourceTourForAsset(heroImageUrl, `${activeUnitId}_unit_cover`);
      const isSolemnCover = unitCoverTour ? isSolemnTour(unitCoverTour, activeUnitId) : false;
      const eyebrowText = resolveUnitHeroEyebrow(activeUnitId, data);
      const heroActionAttrs = unitCoverTour
        ? `data-action="open-source-tour" data-tour-id="${unitCoverTour.id}" data-src="${heroImageUrl}" data-caption="${safeUnitCoverCap}" style="cursor: pointer;"`
        : diptych
          ? `data-src="${heroImageUrl}"`
          : `data-action="open-modal" data-src="${heroImageUrl}" data-caption="${safeUnitCoverCap}" style="cursor: zoom-in;"`;
      const toolsInnerHTML = buildUnitCoverToolsHTML({
        unitCoverTour,
        isSolemnCover,
        heroImageUrl,
        safeUnitCoverCap: diptych ? '' : safeUnitCoverCap,
        hasCoverCaption,
      });

      let heroMediaInnerHTML = '';
      let diptychCaptionBarHTML = '';
      if (diptych) {
        const leftUrl = getAssetUrl(diptych.left.image);
        const rightUrl = getAssetUrl(diptych.right.image);
        const leftFullCap = sanitizeCoverCaption(`${diptych.left.label}: ${diptych.left.caption}`);
        const rightFullCap = sanitizeCoverCaption(`${diptych.right.label}: ${diptych.right.caption}`);
        const leftScale = Number(diptych.left.scale) || 1;
        const leftHoverScale = Number((leftScale * 1.03).toFixed(3));
        const leftOrigin = diptych.left.origin || 'center';
        const rightScale = Number(diptych.right.scale) || 1;
        const rightHoverScale = Number((rightScale * 1.03).toFixed(3));
        const rightOrigin = diptych.right.origin || 'center';
        heroMediaInnerHTML = `
          <div class="unit-home-hero-diptych-grid">
            <button type="button" class="unit-home-hero-diptych-panel" data-action="open-modal" data-src="${leftUrl}" data-caption="${leftFullCap}" aria-label="${leftFullCap}">
              <img src="${leftUrl}" alt="${leftFullCap}" fetchpriority="high" decoding="async" style="object-position: ${diptych.left.position || 'center'}; --diptych-scale: ${leftScale}; --diptych-hover-scale: ${leftHoverScale}; transform-origin: ${leftOrigin};" />
            </button>
            <div class="unit-home-hero-diptych-divider" aria-hidden="true"></div>
            <button type="button" class="unit-home-hero-diptych-panel" data-action="open-modal" data-src="${rightUrl}" data-caption="${rightFullCap}" aria-label="${rightFullCap}">
              <img src="${rightUrl}" alt="${rightFullCap}" fetchpriority="high" decoding="async" style="object-position: ${diptych.right.position || 'center'}; --diptych-scale: ${rightScale}; --diptych-hover-scale: ${rightHoverScale}; transform-origin: ${rightOrigin};" />
            </button>
          </div>
          <div class="unit-home-hero-tools no-print">${toolsInnerHTML}</div>
        `;
        diptychCaptionBarHTML = `
          <div class="unit-home-diptych-caption-bar" aria-label="Unit Cover Perspectives">
            <button type="button" class="unit-home-diptych-cap-item" data-action="open-modal" data-src="${leftUrl}" data-caption="${leftFullCap}">
              <span class="unit-home-diptych-cap-label">${diptych.left.label}</span>
              <span class="unit-home-diptych-cap-text">${diptych.left.caption}</span>
            </button>
            <div class="unit-home-diptych-cap-sep" aria-hidden="true"></div>
            <button type="button" class="unit-home-diptych-cap-item" data-action="open-modal" data-src="${rightUrl}" data-caption="${rightFullCap}">
              <span class="unit-home-diptych-cap-label">${diptych.right.label}</span>
              <span class="unit-home-diptych-cap-text">${diptych.right.caption}</span>
            </button>
          </div>
        `;
      } else {
        heroMediaInnerHTML = `
          <img class="unit-home-hero-bg-img" src="${heroImageUrl}" alt="" aria-hidden="true" fetchpriority="high" decoding="async" style="object-position: ${heroBgPos};" />
          ${toolsInnerHTML ? `<div class="unit-home-hero-tools no-print">${toolsInnerHTML}</div>` : ''}
        `;
      }

      const heroEnquiryText = String(data.enquiry_question || data.enquiry || 'Unit Enquiry').trim();
      headerHtml = `
        <div class="unit-home-hero unit-home-hero-split${isKs2Hero ? ' is-ks2-unit-hero' : ''}${diptych ? ' is-diptych-hero' : ''}" data-unit-id="${activeUnitId}" ${heroActionAttrs}>
          <div class="unit-home-hero-content">
            <div class="unit-home-hero-eyebrow">${eyebrowText}</div>
            <h1 class="enquiry-title unit-home-hero-title${heroEnquiryText.length > 105 ? ' is-long-title' : ''}">
              ${heroEnquiryText}
            </h1>
            <h2 class="unit-home-hero-subtitle">
              ${data.title || ''}
            </h2>
            ${launchpadHTML}
          </div>
          <div class="unit-home-hero-media">
            ${heroMediaInnerHTML}
          </div>
        </div>
        ${diptychCaptionBarHTML}
        ${renderCoverSourcesHTML(data, true) ? `<div style="padding: 16px 26px 0 26px; background: white;">${renderCoverSourcesHTML(data, true)}</div>` : ''}
      `;
    } else {
      headerHtml = `
        <div style="text-align: center; padding: 28px 24px 18px 24px; background: white; max-width: 900px; margin: 0 auto;">
          <h1 class="enquiry-title" style="font-family: 'Playfair Display', serif; font-size: clamp(1.45rem, 3.8vw, 2.25rem); line-height: 1.22; color: #1a237e; margin: 0 0 8px 0; hyphens: none; -webkit-hyphens: none; word-break: normal; overflow-wrap: normal; text-wrap: balance;">
            ${data.enquiry_question || data.enquiry || 'Unit Enquiry'}
          </h1>
          <h2 style="font-size: clamp(0.95rem, 2.3vw, 1.12rem); color: #475569; font-weight: 500; margin: 0 0 10px 0;">
            ${data.title || ''}
          </h2>
          ${launchpadHTML}
          ${renderCoverSourcesHTML(data)}
        </div>
      `;
    }
  }

  const stickyResourceBarHTML = renderStickyUnitResourceBar(activeUnitId, data);
  const videoLibraryHTML =
    typeof options.videoLibraryHTML === 'string'
      ? options.videoLibraryHTML
      : renderUnitVideoLibraryHTML(data, activeUnitId);
  const lessonsHTML = renderKeyTopicLessonsHTML(data, activeUnitId, data);

  return `
    <div class="card unit-home-unified-shell" style="animation: fadeInUp 0.3s ease-out; padding: 0; overflow: visible; background: white;">
      ${headerHtml}
      ${stickyResourceBarHTML}
      <div class="lessons-view-body" style="padding: 22px 26px 34px 26px; border-top: 1px solid #e2e8f0; max-width: 100%; box-sizing: border-box;">
        ${renderUnitSynopsis(data, activeUnitId)}
        ${videoLibraryHTML}
        ${lessonsHTML}
      </div>
    </div>
  `;
}

export function renderHomepage() {
  const unitData = appStore.state.activeUnitData;
  const activeUnitId =
    window.currentUnitId || appStore.state.currentUnitId || appStore.state.activeUnitData?.id;

  contentArea.innerHTML = renderUnitHomeTabHTML(unitData, activeUnitId);
  hydrateUnitHomeCoverTour(activeUnitId, contentArea);

  // Add click listeners to cards
  const cards = contentArea.querySelectorAll('.homepage-lesson-card');
  cards.forEach((card) => {
    card.addEventListener('mouseover', () => {
      card.style.transform = 'translateY(-4px)';
      card.style.boxShadow = '0 12px 24px -4px rgba(15,23,42,0.12)';
      card.style.borderColor = '#cbd5e1';
      const img = card.querySelector('.lesson-card-banner-img');
      if (img) img.style.transform = 'scale(1.05)';
    });
    card.addEventListener('mouseout', () => {
      card.style.transform = 'none';
      card.style.boxShadow = '0 4px 6px -1px rgba(0,0,0,0.05), 0 2px 4px -2px rgba(0,0,0,0.05)';
      card.style.borderColor = '#e2e8f0';
      const img = card.querySelector('.lesson-card-banner-img');
      if (img) img.style.transform = 'scale(1)';
    });
    card.addEventListener('click', async () => {
      if (!card.hasAttribute('data-index')) return;
      const idx = parseInt(card.dataset.index);
      document.querySelectorAll('.lesson-link').forEach((l) => l.classList.remove('active'));
      const { renderLesson } = await import('./lesson_renderer.js');
      renderLesson(appStore.state.activeUnitData.lessons[idx]);
      (document.getElementById('content-area') || window).scrollTo({ top: 0, behavior: 'smooth' });
    });
  });
}

export function renderSidebar() {
  const navContainer = document.getElementById('sidebar-nav-container') || sidebar;
  const unitData = appStore.state.activeUnitData;
  navContainer.innerHTML = '';

  // Unit Homepage Tab
  const homeLink = document.createElement('a');
  homeLink.className = 'lesson-link active';
  homeLink.innerHTML = '<i class="fa-solid fa-home" style="margin-right: 8px;"></i> Unit Homepage';
  homeLink.addEventListener('click', (e) => {
    e.preventDefault();
    document.querySelectorAll('.lesson-link').forEach((l) => l.classList.remove('active'));
    homeLink.classList.add('active');
    renderHomepage();
    (document.getElementById('content-area') || window).scrollTo({ top: 0, behavior: 'smooth' });
  });
  navContainer.appendChild(homeLink);

  // Trip Days Sidebar Tabs
  if (appStore.state.activeUnitData.type === 'trip') {
    let prepPack = null;
    const days = [];
    let crummackPack = null;

    appStore.state.activeUnitData.lessons.forEach((lesson, index) => {
      if (lesson.id === 'day_0') prepPack = { lesson, index };
      else if (lesson.id === 'day_1' || lesson.id === 'day_2' || lesson.id === 'day_3')
        days.push({ lesson, index });
      else if (lesson.id === 'hero_crummack') crummackPack = { lesson, index };
    });

    if (prepPack) {
      const prepLink = document.createElement('a');
      prepLink.className = 'lesson-link';
      prepLink.dataset.index = String(prepPack.index);
      prepLink.innerHTML =
        '<i class="fa-solid fa-suitcase-rolling" style="margin-right: 8px; color: #0284c7;"></i> Pre-Trip Information';
      prepLink.href = '#';
      prepLink.onclick = (e) => {
        e.preventDefault();
        document.querySelectorAll('.lesson-link').forEach((l) => l.classList.remove('active'));
        prepLink.classList.add('active');
        window.renderLessonByIndex(prepPack.index);
      };
      navContainer.appendChild(prepLink);
    }

    days.forEach((d) => {
      const dayLink = document.createElement('a');
      dayLink.className = 'lesson-link';
      dayLink.dataset.index = String(d.index);
      dayLink.innerHTML =
        '<i class="fa-solid fa-map-location-dot" style="margin-right: 8px;"></i> ' +
        (d.lesson.title.split(':')[0] || d.lesson.title);
      dayLink.href = '#';
      dayLink.onclick = (e) => {
        e.preventDefault();
        document.querySelectorAll('.lesson-link').forEach((l) => l.classList.remove('active'));
        dayLink.classList.add('active');
        window.renderLessonByIndex(d.index);
      };
      navContainer.appendChild(dayLink);
    });

    if (crummackPack) {
      const crummackLink = document.createElement('a');
      crummackLink.className = 'lesson-link';
      crummackLink.dataset.index = String(crummackPack.index);
      crummackLink.innerHTML =
        '<i class="fa-solid fa-medal" style="margin-right: 8px; color: #d97706;"></i> 2nd Lt Crummack (Family Hero)';
      crummackLink.href = '#';
      crummackLink.onclick = (e) => {
        e.preventDefault();
        document.querySelectorAll('.lesson-link').forEach((l) => l.classList.remove('active'));
        crummackLink.classList.add('active');
        window.renderLessonByIndex(crummackPack.index);
      };
      navContainer.appendChild(crummackLink);
    }
  }

  // The Fallen / Local Heroes Sidebar Accordion (Trips only) - Removed per user request

  // Exam Specification Tab
  if (appStore.state.activeUnitData.specification_file) {
    const specLink = document.createElement('a');
    specLink.className = 'lesson-link';
    const specTitle =
      appStore.state.activeUnitData.title && appStore.state.activeUnitData.title.includes('KS3')
        ? 'Curriculum Overview'
        : 'Exam Specification';
    specLink.innerHTML = `<i class="fa-solid fa-list-check" style="margin-right: 8px;"></i> ${specTitle}`;
    specLink.href = appStore.state.activeUnitData.specification_file;
    specLink.onclick = (e) => {
      e.preventDefault();
      document.querySelectorAll('.lesson-link').forEach((l) => l.classList.remove('active'));
      specLink.classList.add('active');
      const contentArea = document.getElementById('content-area');
      contentArea.innerHTML = '';
      import('../spec_viewer.js').then((module) => {
        module.initSpecViewer(contentArea, appStore.state.activeUnitData.specification_file);
      });
    };
    navContainer.appendChild(specLink);
  }

  // Exam Masterclass Guide Tab - ONLY for KS4 units
  if (
    appStore.state.activeUnitData.type !== 'trip' &&
    (!appStore.state.activeUnitData.title || !appStore.state.activeUnitData.title.includes('KS3'))
  ) {
    const guideLink = document.createElement('a');
    guideLink.className = 'lesson-link';
    guideLink.innerHTML =
      '<i class="fa-solid fa-graduation-cap" style="margin-right: 8px;"></i> Exam Masterclass Guide';
    guideLink.addEventListener('click', (e) => {
      e.preventDefault();
      document.querySelectorAll('.lesson-link').forEach((l) => l.classList.remove('active'));
      guideLink.classList.add('active');
      renderExamGuide();
      (document.getElementById('content-area') || window).scrollTo({ top: 0, behavior: 'smooth' });
    });
    navContainer.appendChild(guideLink);
  }

  // Thematic Matrix Tab (Change & Continuity) - Only for Medicine
  if (window.currentUnitId === 'edexcel_medicine') {
    const thematicLink = document.createElement('a');
    thematicLink.className = 'lesson-link';
    thematicLink.innerHTML =
      '<i class="fa-solid fa-timeline" style="margin-right: 8px;"></i> Thematic Matrix (Change & Continuity)';
    thematicLink.style.background = 'rgba(56, 189, 248, 0.1)';
    thematicLink.style.borderLeft = '3px solid #38bdf8';
    thematicLink.addEventListener('click', async (e) => {
      e.preventDefault();
      document.querySelectorAll('.lesson-link').forEach((l) => l.classList.remove('active'));
      thematicLink.classList.add('active');

      const { renderThematicMatrix } = await import('../thematic_matrix.js');
      const contentArea = document.getElementById('content-area');
      renderThematicMatrix(contentArea, unitData);

      (document.getElementById('content-area') || window).scrollTo({ top: 0, behavior: 'smooth' });
    });
    navContainer.appendChild(thematicLink);

  }

  if (
    appStore.state.activeUnitData.type !== 'trip' &&
    window.currentUnitId !== 'medieval_england' &&
    window.currentUnitId !== 'industrialisation_and_empire' &&
    window.currentUnitId !== 'australia'
  ) {
    const examPracticeLink = document.createElement('a');
    examPracticeLink.className = 'lesson-link';
    examPracticeLink.innerHTML =
      appStore.state.activeUnitData.title && appStore.state.activeUnitData.title.includes('KS3')
        ? '✍️ Assessments'
        : '✍️ Assessments & Exam Practice';
    examPracticeLink.style.marginTop = '15px';
    examPracticeLink.style.color = '#60a5fa'; // Blue-400
    examPracticeLink.addEventListener('click', async (e) => {
      e.preventDefault();
      document.querySelectorAll('.lesson-link').forEach((l) => l.classList.remove('active'));
      examPracticeLink.classList.add('active');
      const contentArea = document.getElementById('content-area');
      contentArea.innerHTML = ''; // clear
      const { renderExamPracticeZone } = await import('../exam_practice_zone.js');
      renderExamPracticeZone(contentArea, unitData);
      (document.getElementById('content-area') || window).scrollTo({ top: 0, behavior: 'smooth' });
    });
    navContainer.appendChild(examPracticeLink);
  }

  if (
    appStore.state.activeUnitData.type !== 'trip' &&
    unitData.mock_exams &&
    Array.isArray(unitData.mock_exams) &&
    unitData.mock_exams.length > 0
  ) {
    const mockExamsLink = document.createElement('a');
    mockExamsLink.className = 'lesson-link';
    mockExamsLink.innerHTML =
      '<i class="fa-solid fa-file-signature" style="margin-right: 8px; color: #ef4444;"></i> GCSE Mock Exams';
    mockExamsLink.style.marginTop = '15px';
    mockExamsLink.style.color = '#f87171'; // Red-400
    mockExamsLink.addEventListener('click', async (e) => {
      e.preventDefault();
      document.querySelectorAll('.lesson-link').forEach((l) => l.classList.remove('active'));
      mockExamsLink.classList.add('active');
      if (window.switchView) {
        window.switchView('mock-exams', window.currentUnitId);
      } else {
        const { renderMockExamsView } = await import('../views.js');
        renderMockExamsView();
      }
      (document.getElementById('content-area') || window).scrollTo({ top: 0, behavior: 'smooth' });
    });
    navContainer.appendChild(mockExamsLink);
  }

  if (appStore.state.activeUnitData.type !== 'trip') {
    const quizPackLink = document.createElement('a');
    quizPackLink.id = 'quiz-zone-link';
    quizPackLink.className = 'lesson-link';
    quizPackLink.innerHTML = '<i class="fa-solid fa-layer-group"></i> Interactive Revision Hub';
    quizPackLink.style.marginTop = '15px';
    quizPackLink.style.color = '#34d399'; // Emerald-400
    quizPackLink.style.cursor = 'pointer';
    quizPackLink.addEventListener('click', async (e) => {
      e.preventDefault();
      document.querySelectorAll('.lesson-link').forEach((l) => l.classList.remove('active'));
      quizPackLink.classList.add('active');
      const contentArea = document.getElementById('content-area');
      contentArea.innerHTML = '';
      const { renderQuizZone } = await import('../quiz_zone.js');
      renderQuizZone(contentArea, unitData);
      (document.getElementById('content-area') || window).scrollTo({ top: 0, behavior: 'smooth' });
    });
    navContainer.appendChild(quizPackLink);
  }

  if (window.currentUnitId && window.currentUnitId !== 'battlefield_trip') {
    const arcadeLink = document.createElement('a');
    arcadeLink.className = 'lesson-link';
    arcadeLink.innerHTML =
      '<i class="fa-solid fa-gamepad" style="color: #38bdf8; margin-right: 8px;"></i> Games Hub';
    arcadeLink.href = '#';
    arcadeLink.style.marginTop = '12px';
    arcadeLink.onclick = (e) => {
      e.preventDefault();
      if (typeof window.launchUnitArcade === 'function') {
        window.launchUnitArcade(window.currentUnitId, 'all', 'lobby');
      }
    };
    navContainer.appendChild(arcadeLink);
  }

  if (window.currentUnitId === 'usa') {
    if (Array.isArray(unitData?.key_individuals) && unitData.key_individuals.length > 0) {
      const individualsLink = document.createElement('a');
      individualsLink.className = 'lesson-link';
      individualsLink.innerHTML =
        '<i class="fa-solid fa-id-card" style="color: #facc15; margin-right: 8px;"></i> Key Individuals & Organisations';
      individualsLink.href = '#';
      individualsLink.style.marginTop = '8px';
      individualsLink.addEventListener('click', async (e) => {
        e.preventDefault();
        document.querySelectorAll('.lesson-link').forEach((l) => l.classList.remove('active'));
        individualsLink.classList.add('active');
        const { initKeyIndividualsTask } = await import('../key_individuals.js');
        const contentArea = document.getElementById('content-area');
        contentArea.innerHTML = '';
        initKeyIndividualsTask(contentArea, unitData.key_individuals);
        (document.getElementById('content-area') || window).scrollTo({ top: 0, behavior: 'smooth' });
      });
      navContainer.appendChild(individualsLink);
    }

    const worksheetLink = document.createElement('a');
    worksheetLink.className = 'lesson-link';
    worksheetLink.innerHTML =
      '<i class="fa-solid fa-file-pen" style="color: #3b82f6; margin-right: 8px;"></i> Civil Rights Revision Worksheet';
    worksheetLink.href = '/units/usa/revision_worksheet_civil_rights.html';
    worksheetLink.target = '_blank';
    worksheetLink.style.marginTop = '8px';
    navContainer.appendChild(worksheetLink);
  }

  const activeSelId = String(appStore.state.selectedUnitId || window.currentUnitId || '');
  const isGcseActiveUnit =
    ['crime_punishment', 'edexcel_medicine', 'anglo_saxon_norman', 'richard_and_john', 'henry_viii_ministers', 'migrants_britain', 'warfare_british_society', 'eee', 'american_west', 'gcse_cold_war', 'cme_new', 'russia_soviet_union', 'maos_china', 'weimar_nazi_germany', 'usa'].includes(activeSelId) ||
    activeSelId.startsWith('ocr_') ||
    activeSelId.startsWith('aqa_');
  if (!isGcseActiveUnit && Array.isArray(appStore.state.activeUnitData.guided_reading) && appStore.state.activeUnitData.guided_reading.length > 0) {
    const grLink = document.createElement('a');
    grLink.className = 'lesson-link';
    grLink.innerHTML =
      '<i class="fa-solid fa-book-open-reader" style="margin-right: 8px;"></i> Guided Reading';
    grLink.style.marginTop = '15px';
    grLink.style.color = '#10b981'; // Emerald-500
    grLink.href = '#';
    grLink.addEventListener('click', async (e) => {
      e.preventDefault();

      if (e.isTrusted !== false) {
        const url = new URL(window.location);
        url.searchParams.set('tab', 'guided_reading');
        history.pushState({ customTab: 'guided_reading' }, '', url);
      }

      document.querySelectorAll('.lesson-link').forEach((l) => l.classList.remove('active'));
      grLink.classList.add('active');

      const { initGuidedReadingTask } = await import('../guided_reading.js');
      const contentArea = document.getElementById('content-area');
      contentArea.innerHTML = '';
      initGuidedReadingTask(contentArea, appStore.state.activeUnitData.guided_reading);
      (document.getElementById('content-area') || window).scrollTo({ top: 0, behavior: 'smooth' });
    });
    navContainer.appendChild(grLink);
  }

  // Attach Pupil Workbooks dynamically as a single Zone
  if (
    appStore.state.activeUnitData.type !== 'trip' &&
    appStore.state.activeUnitData.workbooks &&
    appStore.state.activeUnitData.workbooks.length > 0
  ) {
    const wbLink = document.createElement('a');
    wbLink.className = 'lesson-link';
    wbLink.innerHTML = `<i class="fa-solid fa-print"></i> Print & PDF Hub`;
    wbLink.style.marginTop = '15px';
    wbLink.style.color = '#8b5cf6'; // Purple icon/text focus
    wbLink.addEventListener('click', async (e) => {
      e.preventDefault();
      document.querySelectorAll('.lesson-link').forEach((l) => l.classList.remove('active'));
      wbLink.classList.add('active');
      const contentArea = document.getElementById('content-area');
      contentArea.innerHTML = '';
      const { renderWorkbooksZone } = await import('../workbooks_zone.js');
      renderWorkbooksZone(contentArea, appStore.state.activeUnitData);
      (document.getElementById('content-area') || window).scrollTo({ top: 0, behavior: 'smooth' });
    });
    navContainer.appendChild(wbLink);
  }
}

export async function renderExamGuide() {
  const {
    sectionAGuide,
    sectionBGuide,
    middleEastGuide,
    weimarGuide,
    elizabethGuide,
  } = await import('../exam_guide_content.js');
  const contentArea = document.getElementById('content-area');
  contentArea.innerHTML = '';
  const container = document.createElement('div');
  container.className = 'dashboard-container';

  let contentHtml = '';
  if (
    appStore.state.activeUnitData.title &&
    appStore.state.activeUnitData.title.toLowerCase().includes('medicine')
  ) {
    contentHtml = `
        <div class="welcome-banner" style="background: linear-gradient(135deg, #1a237e 0%, #0d47a1 100%); padding: 40px; border-radius: 8px; margin-bottom: 20px;">
          <div>
            <h1 class="welcome-title" style="color: #ffffff; margin-top: 0; margin-bottom: 10px;">Exam Masterclass Guide</h1>
            <p class="welcome-subtitle" style="color: #e2e8f0; font-size: 1.15rem; margin: 0;">The Pearson Edexcel GCSE (9-1) History Paper 1</p>
          </div>
        </div>
        <div style="background: #fff; padding: 30px; border-radius: 8px; box-shadow: 0 4px 15px rgba(0,0,0,0.05); margin-top: 30px;">
          ${typeof sectionAGuide !== 'undefined' ? sectionAGuide : ''}
          ${typeof sectionBGuide !== 'undefined' ? sectionBGuide : ''}
        </div>
      `;
  } else if (
    appStore.state.activeUnitData.title &&
    appStore.state.activeUnitData.title.toLowerCase().includes('middle east')
  ) {
    contentHtml = `
        <div class="welcome-banner" style="background: linear-gradient(135deg, #7f1d1d 0%, #991b1b 100%); padding: 40px; border-radius: 8px; margin-bottom: 20px;">
          <div>
            <h1 class="welcome-title" style="color: #ffffff; margin-top: 0; margin-bottom: 10px;">Exam Masterclass Guide</h1>
            <p class="welcome-subtitle" style="color: #fecaca; font-size: 1.15rem; margin: 0;">The Pearson Edexcel GCSE (9-1) History Paper 2</p>
          </div>
        </div>
        <div style="background: #fff; padding: 30px; border-radius: 8px; box-shadow: 0 4px 15px rgba(0,0,0,0.05); margin-top: 30px;">
          ${typeof middleEastGuide !== 'undefined' ? middleEastGuide : ''}
        </div>
      `;
  } else if (
    appStore.state.activeUnitData.title &&
    (appStore.state.activeUnitData.title.toLowerCase().includes('weimar') ||
      appStore.state.activeUnitData.title.toLowerCase().includes('germany'))
  ) {
    contentHtml = `
        <div class="welcome-banner" style="background: linear-gradient(135deg, #334155 0%, #0f172a 100%); padding: 40px; border-radius: 8px; margin-bottom: 20px;">
          <div>
            <h1 class="welcome-title" style="color: #ffffff; margin-top: 0; margin-bottom: 10px;">Exam Masterclass Guide</h1>
            <p class="welcome-subtitle" style="color: #cbd5e1; font-size: 1.15rem; margin: 0;">The Pearson Edexcel GCSE (9-1) History Paper 3</p>
          </div>
        </div>
        <div style="background: #fff; padding: 30px; border-radius: 8px; box-shadow: 0 4px 15px rgba(0,0,0,0.05); margin-top: 30px;">
          ${typeof weimarGuide !== 'undefined' ? weimarGuide : ''}
        </div>
      `;
  } else if (
    appStore.state.activeUnitData.title &&
    (appStore.state.activeUnitData.title.toLowerCase().includes('elizabeth') ||
      appStore.state.activeUnitData.title.toLowerCase().includes('armada'))
  ) {
    contentHtml = `
        <div class="welcome-banner" style="background: linear-gradient(135deg, #4c1d95 0%, #7c3aed 100%); padding: 40px; border-radius: 8px; margin-bottom: 20px;">
          <div>
            <h1 class="welcome-title" style="color: #ffffff; margin-top: 0; margin-bottom: 10px;">Exam Masterclass Guide</h1>
            <p class="welcome-subtitle" style="color: #ddd6fe; font-size: 1.15rem; margin: 0;">The Pearson Edexcel GCSE (9-1) History Paper 2</p>
          </div>
        </div>
        <div style="background: #fff; padding: 30px; border-radius: 8px; box-shadow: 0 4px 15px rgba(0,0,0,0.05); margin-top: 30px;">
          ${typeof elizabethGuide !== 'undefined' ? elizabethGuide : ''}
        </div>
      `;
  } else {
    contentHtml = `
        <div class="welcome-banner" style="background: linear-gradient(135deg, #1a237e 0%, #0d47a1 100%); padding: 40px; border-radius: 8px; margin-bottom: 20px;">
          <div>
            <h1 class="welcome-title" style="color: #ffffff; margin-top: 0; margin-bottom: 10px;">Exam Masterclass Guide</h1>
            <p class="welcome-subtitle" style="color: #e2e8f0; font-size: 1.15rem; margin: 0;">Revision strategies for this unit</p>
          </div>
        </div>
        <div style="background: #fff; padding: 30px; border-radius: 8px; box-shadow: 0 4px 15px rgba(0,0,0,0.05); margin-top: 30px;">
          <p>No specific exam guidance is available for this unit yet.</p>
        </div>
      `;
  }

  container.innerHTML = contentHtml;
  contentArea.appendChild(container);
}
