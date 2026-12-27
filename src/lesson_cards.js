import { getAssetUrl } from './engine/assets.js'; // refreshed
import { renderSidebarVideoBadgeHTML } from './engine/video_utils.js';
import { getIconicLessonVisuals } from './data/iconic_lesson_visuals.js';

export function getLessonEnquiryQuestion(lesson) {
  if (!lesson) return '';
  if (lesson.enquiry && typeof lesson.enquiry === 'string') {
    const text = lesson.enquiry.trim();
    if (text.split(/\s+/).length > 35) {
      const qMatch = text.match(/([^.?!]+[?])/g);
      if (qMatch && qMatch.length > 0) return qMatch[qMatch.length - 1].trim();
    }
    if (text) return text;
  }
  if (lesson.enquiry_question && typeof lesson.enquiry_question === 'string' && lesson.enquiry_question.trim()) {
    return lesson.enquiry_question.trim();
  }
  if (lesson.enquiryQuestion && typeof lesson.enquiryQuestion === 'string' && lesson.enquiryQuestion.trim()) {
    return lesson.enquiryQuestion.trim();
  }
  if (lesson.inquiry_question && typeof lesson.inquiry_question === 'string' && lesson.inquiry_question.trim()) {
    return lesson.inquiry_question.trim();
  }
  if (lesson.hook_text && typeof lesson.hook_text === 'string') {
    const qMatch = lesson.hook_text.trim().match(/([^.?!]+[?])/g);
    if (qMatch && qMatch.length > 0) return qMatch[qMatch.length - 1].trim();
  }
  if (lesson.subtitle && typeof lesson.subtitle === 'string') {
    return lesson.subtitle.trim();
  }
  return '';
}

/**
 * Evaluates whether an image candidate is an authentic historical photographic/documentary asset
 * suitable for display on a lesson card banner (strictly rejecting SVGs, diagrams, flowcharts,
 * and legacy AI/synthetic cover artwork).
 */
export function isValidCardPhoto(url) {
  if (!url || typeof url !== 'string') return false;
  const clean = url.trim().toLowerCase();
  if (clean.length === 0) return false;
  // Disallow SVGs and generic vector flowcharts
  if (clean.endsWith('.svg') || clean.includes('.svg?')) return false;
  // Disallow synthetic / AI parchment cover illustrations
  if (
    clean.includes('oslo_cover') ||
    clean.includes('cover_placeholder') ||
    clean.includes('placeholder_cover')
  ) {
    return false;
  }
  // Disallow flowcharts, schematics, and diagrams
  if (
    clean.includes('flowchart') ||
    clean.includes('diagram') ||
    clean.includes('schematic') ||
    clean.includes('infographic')
  ) {
    return false;
  }
  return true;
}

export function resolveLessonCardImage(lesson, unitIdOverride = '') {
  if (!lesson) return null;

  // 0. Curated Iconic Visual Registry (prioritises high-recognition portraits/artefacts over generic skylines)
  const activeUnitId =
    unitIdOverride ||
    lesson.unitId ||
    lesson.unit_id ||
    (typeof window !== 'undefined' && window.currentUnitId) ||
    '';
  const iconic = getIconicLessonVisuals(activeUnitId, lesson);
  if (iconic && iconic.cardImage && isValidCardPhoto(iconic.cardImage)) {
    return iconic.cardImage;
  }

  // 1. Mandatory hardcoded historical protections for Conflict in the Middle East (strictly unit-scoped)
  const isCME = activeUnitId === 'cme_new' || activeUnitId === 'cme' || activeUnitId.startsWith('cme_');

  if (
    isCME &&
    (lesson.id === 'lesson_11' ||
      lesson.id === 'lesson_13' ||
      (lesson.title && lesson.title.includes('Oslo') && lesson.title.includes('Attempts at a Solution')))
  ) {
    return '/images/cme_oslo_handshake_1993.jpg';
  }
  if (
    isCME &&
    lesson.id === 'lesson_9' &&
    lesson.title &&
    (lesson.title.includes('Black September') || lesson.title.includes('Munich'))
  ) {
    return '/images/cme_munich_1972_memorial_plaque.jpg';
  }

  // 2. Explicitly configured card image or banner
  const directCandidates = [
    lesson.card_image,
    lesson.banner,
    lesson.hero_image,
    lesson.cover_image,
  ];

  for (let cand of directCandidates) {
    if (cand && typeof cand === 'object') {
      cand = cand.image || cand.src || cand.image_url || cand.url || null;
    }
    if (cand && isValidCardPhoto(cand)) {
      return cand;
    }
  }

  // 3. Scan narrative blocks for authentic photographic plates
  if (lesson.narrative_blocks && lesson.narrative_blocks.length > 0) {
    for (const b of lesson.narrative_blocks) {
      if (b.image && isValidCardPhoto(b.image)) {
        return b.image;
      }
      if (b.source) {
        const sImg = b.source.image || b.source.src || b.source.image_url;
        if (sImg && isValidCardPhoto(sImg)) {
          return sImg;
        }
      }
    }
  }

  // 4. Scan primary sources for authentic archival photographs
  if (lesson.sources && lesson.sources.length > 0) {
    for (const s of lesson.sources) {
      const sImg = s.image || s.src || s.image_url;
      if (sImg && isValidCardPhoto(sImg)) {
        return sImg;
      }
    }
  }

  // 5. Scan acts if present
  if (lesson.acts && lesson.acts.length > 0) {
    for (const a of lesson.acts) {
      if (a.source) {
        const aImg = a.source.image || a.source.src || a.source.image_url;
        if (aImg && isValidCardPhoto(aImg)) {
          return aImg;
        }
      }
    }
  }

  // 6. Safe fallback (anything except SVGs and oslo_cover)
  for (let cand of directCandidates) {
    if (cand && typeof cand === 'object') {
      cand = cand.image || cand.src || cand.image_url || cand.url || null;
    }
    if (
      cand &&
      typeof cand === 'string' &&
      !cand.endsWith('.svg') &&
      !cand.includes('oslo_cover')
    ) {
      return cand;
    }
  }

  return null;
}

function renderLessonCardMediaHTML(lesson, unitId, overlayBadge, fallbackBorder = '#1e3a8a') {
  const candidateImg = resolveLessonCardImage(lesson, unitId);
  if (!candidateImg) {
    return `
      <div style="position: relative; width: 100%; height: 42px; background: linear-gradient(135deg, ${fallbackBorder} 0%, #3b82f6 100%); display: flex; align-items: center; padding: 0 12px; flex-shrink: 0;">
        <span style="background: rgba(255,255,255,0.22); color: #ffffff; font-size: 0.68rem; font-weight: 800; padding: 2.5px 9px; border-radius: 12px; text-transform: uppercase; letter-spacing: 0.04em;">
          ${overlayBadge}
        </span>
      </div>
    `;
  }

  const imgUrl = getAssetUrl(candidateImg);
  const iconic = getIconicLessonVisuals(unitId, lesson);
  const isIconicCard = Boolean(iconic && iconic.cardImage && iconic.cardImage === candidateImg);

  let cardPos;
  if (isIconicCard) {
    cardPos = iconic.cardPosition || 'center 35%';
  } else {
    cardPos =
      lesson.card_position ||
      lesson.card_image_position ||
      (typeof lesson.card_image === 'object' && lesson.card_image?.position) ||
      (typeof lesson.banner === 'object' && lesson.banner
        ? lesson.banner.card_position || lesson.banner.position
        : null) ||
      lesson.banner_position ||
      'center 22%';
  }

  if (imgUrl.includes('edward_jenner')) {
    cardPos = 'center 15%';
  } else if (
    imgUrl.includes('oslo_handshake') ||
    (unitId === 'cme_new' && (lesson.id === 'lesson_11' || lesson.id === 'lesson_13'))
  ) {
    cardPos = 'center 20%';
  }
  cardPos = String(cardPos || 'center 22%').replace(/\bcentre\b/gi, 'center');
  const hasExplicitCardPos = Boolean(
    (isIconicCard && iconic.cardPosition) || lesson.card_position || lesson.card_image_position,
  );
  const isContain = isIconicCard && iconic.cardFit === 'contain';
  const isMobileLessonCard = typeof window !== 'undefined' && window.innerWidth < 933;
  const backdropHtml =
    isContain && !isMobileLessonCard
      ? `<div aria-hidden="true" style="position: absolute; inset: -12px; z-index: 1; background-image: url('${imgUrl}'); background-size: cover; background-position: center; filter: blur(10px) brightness(0.45); transform: scale(1.1);"></div>`
      : '';
  const fitRule = isContain ? 'object-fit: contain; object-position: center;' : `object-fit: cover; object-position: ${cardPos}${hasExplicitCardPos ? ' !important' : ''};`;

  return `
    <div class="lesson-card-media-wrap" style="background: ${isContain ? '#0f172a' : '#e2e8f0'};">
      ${backdropHtml}
      <img src="${imgUrl}" alt="${lesson.title}" class="lesson-card-banner-img" loading="lazy" decoding="async" style="${fitRule}" />
    </div>
  `;
}

export function renderKeyTopicLessonsHTML(unitData, currentUnitId, currentUnitData) {
  if (!currentUnitId && unitData?.id) {
    currentUnitId = unitData.id;
  }
  const __allLessonsRef = Array.isArray(unitData?.lessons) ? unitData.lessons : [];
  let __resumeLessonIdx = null;
  let __qsUnitMap = {};
  if (typeof window !== 'undefined' && currentUnitId) {
    try {
      const rawLast = localStorage.getItem(`hh_last_lesson_${currentUnitId}`);
      if (rawLast !== null) {
        const parsed = parseInt(rawLast, 10);
        if (!isNaN(parsed) && parsed >= 0 && parsed < __allLessonsRef.length) {
          __resumeLessonIdx = parsed;
        }
      }
      const qsAll = JSON.parse(localStorage.getItem('hh_quick_story_progress_v1') || '{}');
      __qsUnitMap = qsAll[currentUnitId] || {};
    } catch (_) {}
  }
  const __isLessonDone = (l) => {
    if (!l || !l.id) return false;
    if (__qsUnitMap[l.id]?.watched) return true;
    if (typeof window !== 'undefined') {
      try {
        return Boolean(localStorage.getItem(`history_quiz_${l.id}`));
      } catch (_) {}
    }
    return false;
  };
  const __anyLessonDone = __allLessonsRef.some((l) => __isLessonDone(l));
  const __targetStartIdx = __resumeLessonIdx !== null ? __resumeLessonIdx : 0;
  const renderCardStatusBadge = (l, idx) => {
    if (__isLessonDone(l)) {
      return '<span class="hh-card-status-pill is-done"><i class="fa-solid fa-check" aria-hidden="true"></i> Done</span>';
    }
    if (idx === __targetStartIdx) {
      return `<span class="hh-card-status-pill is-next">${__anyLessonDone || __resumeLessonIdx !== null ? 'Up Next' : 'Start Here'}</span>`;
    }
    return '';
  };
  let lessonsHTML = `
      <style>
        .premium-banner {
          position: relative; overflow: hidden; border-radius: 10px; padding: 13px 20px; margin-top: 22px; margin-bottom: 14px;
          scroll-margin-top: 66px;
          box-shadow: 0 6px 16px -8px rgba(0,0,0,0.35); display: flex; flex-direction: row; align-items: center; justify-content: space-between; gap: 12px;
          cursor: default;
        }
        .premium-banner-bg {
          position: absolute; top: -5%; left: -5%; width: 110%; height: 110%; 
          background-position: center; background-size: cover; 
          z-index: 1; filter: brightness(0.88); transition: transform 0.6s ease;
        }
        .premium-banner:hover .premium-banner-bg {
          transform: scale(1.02);
        }
        .premium-banner-overlay-1 {
          position: absolute; top: 0; left: 0; width: 100%; height: 100%; 
          background: linear-gradient(135deg, rgba(15,23,42,0.78) 0%, rgba(15,23,42,0.32) 100%); z-index: 2;
        }
        .premium-banner-overlay-2 {
          position: absolute; top: 0; left: 0; width: 100%; height: 100%; 
          opacity: 0.42; mix-blend-mode: multiply; z-index: 3;
        }
        .premium-banner-glow {
          position: absolute; bottom: -50px; right: -50px; width: 240px; height: 240px; 
          z-index: 3; opacity: 0.22; border-radius: 50%; pointer-events: none;
        }
        .premium-banner-content {
          position: relative; z-index: 4; padding-left: 14px;
        }
        .premium-banner-title {
          margin: 0; color: #ffffff; font-size: 1.24rem; font-weight: 800; line-height: 1.22;
          font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); text-shadow: 0px 2px 8px rgba(0,0,0,0.75); letter-spacing: -0.2px;
        }
        .premium-banner-enquiry {
          margin: 3px 0 0 0; color: #e2e8f0; font-size: 0.86rem; font-style: italic; line-height: 1.35;
          max-width: 820px; font-weight: 400; text-shadow: 0px 1px 6px rgba(0,0,0,0.75);
        }
        .compact-lessons-grid {
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          gap: 14px;
          text-align: left;
        }
        @container lesson-grid-shell (inline-size >= 560px) {
          .compact-lessons-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 16px;
          }
          .compact-lessons-grid[data-count="1"] {
            grid-template-columns: minmax(0, 1fr);
          }
        }
        @container lesson-grid-shell (inline-size >= 820px) {
          .compact-lessons-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 18px;
          }
          .compact-lessons-grid[data-count="1"] {
            grid-template-columns: minmax(0, 1fr);
          }
          .compact-lessons-grid[data-count="2"],
          .compact-lessons-grid[data-count="4"] {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
        @container lesson-grid-shell (inline-size >= 1040px) {
          .compact-lessons-grid[data-count="4"],
          .compact-lessons-grid[data-layout="flat"]:not([data-count="1"]):not([data-count="2"]):not([data-count="3"]):not([data-count="5"]):not([data-count="6"]):not([data-count="9"]) {
            grid-template-columns: repeat(4, minmax(0, 1fr));
            gap: 16px;
          }
        }
        .homepage-lesson-card {
          container: lesson-card / inline-size;
          background: #ffffff;
          border: 1.5px solid #e2e8f0;
          border-top: 3.5px solid var(--card-accent, #2563eb);
          border-radius: 10px;
          overflow: clip;
          box-shadow: 0 2px 6px rgba(15, 23, 42, 0.05);
          cursor: pointer;
          transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s;
          display: flex;
          flex-direction: column;
          min-inline-size: 0;
        }
        .homepage-lesson-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 22px -6px rgba(15, 23, 42, 0.12);
          border-color: #cbd5e1;
        }
        .homepage-lesson-card:hover .lesson-card-banner-img {
          transform: scale(1.04);
        }
        .homepage-lesson-card-layout {
          display: flex;
          flex-direction: column;
          flex: 1;
          min-inline-size: 0;
        }
        .lesson-card-media-wrap {
          position: relative;
          inline-size: 100%;
          aspect-ratio: 16 / 9;
          min-block-size: 136px;
          max-block-size: 174px;
          overflow: hidden;
          flex-shrink: 0;
        }
        .lesson-card-banner-img {
          position: relative;
          z-index: 2;
          inline-size: 100%;
          block-size: 100%;
          display: block;
          transition: transform 0.35s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .homepage-lesson-card-body {
          padding: 13px 15px 15px 15px;
          display: flex;
          flex-direction: column;
          flex: 1;
          justify-content: space-between;
          gap: 6px;
          min-inline-size: 0;
        }
        @container lesson-card (inline-size >= 520px) {
          .homepage-lesson-card-layout:has(> .lesson-card-media-wrap) {
            display: grid;
            grid-template-columns: clamp(210px, 40%, 380px) minmax(0, 1fr);
            align-items: stretch;
          }
          .homepage-lesson-card-layout:has(> .lesson-card-media-wrap) > .lesson-card-media-wrap {
            aspect-ratio: auto;
            min-block-size: 168px;
            max-block-size: none;
            block-size: 100%;
          }
          .homepage-lesson-card-layout:has(> .lesson-card-media-wrap) > .lesson-card-media-wrap > .lesson-card-banner-img {
            position: absolute;
            inset: 0;
            inline-size: 100%;
            block-size: 100%;
          }
          .homepage-lesson-card-layout:has(> .lesson-card-media-wrap) > .homepage-lesson-card-body {
            padding: 16px 20px;
            justify-content: center;
          }
        }
        .lesson-enquiry-clamp {
          display: block;
          overflow: visible;
        }
      </style>
    `;

  if (
    currentUnitId === 'crime_punishment' ||
    currentUnitId === 'migrants_britain' ||
    currentUnitId === 'warfare_british_society' ||
    currentUnitId === 'edexcel_medicine' ||
    currentUnitId === 'cme_new' ||
    currentUnitId === 'weimar_nazi_germany' ||
    currentUnitId === 'russia_soviet_union' ||
    currentUnitId === 'maos_china' ||
    currentUnitId === 'eee' ||
    currentUnitId === 'usa' ||
    currentUnitId === 'spain_new_world' ||
    currentUnitId === 'british_america' ||
    currentUnitId === 'american_west' ||
    currentUnitId === 'anglo_saxon_norman' ||
    currentUnitId === 'richard_and_john' ||
    currentUnitId === 'henry_viii_ministers' ||
    currentUnitId === 'gcse_cold_war' ||
    currentUnitId === 'aqa_germany' ||
    currentUnitId === 'aqa_america_opportunity' ||
    currentUnitId === 'aqa_conflict_ww1' ||
    currentUnitId === 'aqa_conflict_interwar' ||
    currentUnitId === 'aqa_cold_war' ||
    currentUnitId === 'aqa_conflict_asia' ||
    currentUnitId === 'aqa_health_people' ||
    currentUnitId === 'aqa_power_people' ||
    currentUnitId === 'aqa_migration_empires' ||
    currentUnitId === 'aqa_elizabethan_england' ||
    currentUnitId === 'aqa_norman_england' ||
    currentUnitId === 'ocr_persian_empire' ||
    currentUnitId === 'ocr_alexander' ||
    currentUnitId === 'ocr_foundations_of_rome' ||
    currentUnitId === 'ocr_cleopatra' ||
    currentUnitId === 'cie_20c_core' ||
    currentUnitId === 'cie_germany' ||
    currentUnitId === 'cie_russia' ||
    currentUnitId === 'cie_usa' ||
    currentUnitId === 'cie_ww1' ||
    currentUnitId === 'igcse_edexcel_germany' ||
    currentUnitId === 'igcse_edexcel_cold_war' ||
    currentUnitId === 'igcse_edexcel_ussr' ||
    currentUnitId === 'igcse_edexcel_usa' ||
    currentUnitId === 'igcse_edexcel_medicine' ||
    currentUnitId === 'igcse_edexcel_ww1'
  ) {
    let periods = [];
    if (currentUnitId === 'migrants_britain') {
      periods = [
        {
          id: 'KT1',
          title: 'Key Topic 1: Migration in Medieval England, c800–c1500',
          prefix: 'KT 1',
          gradient: 'linear-gradient(135deg, #7f1d1d, #dc2626)',
          border: '#dc2626',
          image: '/images/migrants_britain/l04_banner_york_city_walls_monk_bar.jpg',
          bgPos: 'center 35%',
          enquiry: 'Why did Vikings, Normans, Jews, and European craftspeople settle in medieval England, and how did they transform York and English life?',
        },
        {
          id: 'KT2',
          title: 'Key Topic 2: Migration in Early Modern England, c1500–c1700',
          prefix: 'KT 2',
          gradient: 'linear-gradient(135deg, #78350f, #d97706)',
          border: '#d97706',
          image: '/images/migrants_britain/l06_banner_hollar_royal_exchange.jpg',
          bgPos: 'center 35%',
          enquiry: 'How did Protestant refuge and global trade bring Flemish, Walloon, Huguenot, and African migrants to early modern England?',
        },
        {
          id: 'KT3',
          title: 'Key Topic 3: Migration in 18th- & 19th-Century Britain, c1700–c1900',
          prefix: 'KT 3',
          gradient: 'linear-gradient(135deg, #1e3a8a, #2563eb)',
          border: '#2563eb',
          image: '/images/migrants_britain/l05_banner_visscher_london_bridge_1616.jpg',
          bgPos: 'center 35%',
          enquiry: 'How did industrialisation, Empire, and persecution reshape Irish Liverpool and London’s Jewish East End?',
        },
        {
          id: 'KT4',
          title: 'Key Topic 4: Migration in Modern Britain, c1900–present',
          prefix: 'KT 4',
          gradient: 'linear-gradient(135deg, #0f766e, #0d9488)',
          border: '#0d9488',
          image: '/images/migrants_britain/unit_cover_hmt_empire_windrush.jpg',
          bgPos: 'center 35%',
          enquiry: 'How did decolonisation, immigration laws, Bristol’s 1963 Bus Boycott, and Asian communities in Leicester reshape modern Britain?',
        },
        {
          id: 'KT5',
          title: 'Section A Historic Environment: Notting Hill, c1948–c1970',
          prefix: 'KT 5',
          gradient: 'linear-gradient(135deg, #4c1d95, #7c3aed)',
          border: '#7c3aed',
          image: '/images/migrants_britain/unit_cover_hmt_empire_windrush.jpg',
          bgPos: 'center 35%',
          enquiry: 'How did Caribbean communities build vibrant culture, confront racism and policing, and pioneer activism in Notting Hill?',
        },
      ];
    } else if (currentUnitId === 'warfare_british_society') {
      periods = [
        {
          id: 'KT1',
          title: 'Key Topic 1: Medieval Warfare and English Society, c1250–c1500',
          prefix: 'KT 1',
          gradient: 'linear-gradient(135deg, #7f1d1d, #dc2626)',
          border: '#dc2626',
          image: '/images/warfare_british_society/l01_banner_medieval_army.jpg',
          bgPos: 'center 35%',
          enquiry: 'Why did infantry longbowmen rise while the mounted knight declined across Falkirk (1298) and Agincourt (1415)?',
        },
        {
          id: 'KT2',
          title: 'Key Topic 2: Early Modern Warfare and English Society, c1500–c1700',
          prefix: 'KT 2',
          gradient: 'linear-gradient(135deg, #78350f, #d97706)',
          border: '#d97706',
          image: '/images/warfare_british_society/l05_banner_de_gheyn_musketeer.jpg',
          bgPos: 'center 35%',
          enquiry: 'How did pike-and-shot, the New Model Army (1645), Naseby, and Civil War requisitioning reshape warfare and society?',
        },
        {
          id: 'KT3',
          title: 'Key Topic 3: Warfare and British Society in 18th & 19th C., c1700–c1900',
          prefix: 'KT 3',
          gradient: 'linear-gradient(135deg, #1e3a8a, #2563eb)',
          border: '#2563eb',
          image: '/images/warfare_british_society/l09_banner_woolwich_arsenal.jpg',
          bgPos: 'center 35%',
          enquiry: 'How did industrialisation, Cardwell’s reforms, war reporting, Waterloo (1815), and Balaclava (1854) modernise British war?',
        },
        {
          id: 'KT4',
          title: 'Key Topic 4: Warfare and British Society in Modern Era, c1900–present',
          prefix: 'KT 4',
          gradient: 'linear-gradient(135deg, #0f766e, #0d9488)',
          border: '#0d9488',
          image: '/images/warfare_british_society/l13_banner_mark_iv_tank.jpg',
          bgPos: 'center 35%',
          enquiry: 'How did Total War conscription, industrial slaughter at the Somme (1916), nuclear fear, and Iraq (2003) change war and society?',
        },
        {
          id: 'KT5',
          title: 'Section A Historic Environment: London and the Second World War, 1939–45',
          prefix: 'KT 5',
          gradient: 'linear-gradient(135deg, #4c1d95, #7c3aed)',
          border: '#7c3aed',
          image: '/images/warfare_british_society/l17_banner_london_evacuation_1939.jpg',
          bgPos: 'center 35%',
          enquiry: 'How did Londoners endure the Blitz, V1/V2 attacks, Tube shelters, morale campaigns, and wartime censorship?',
        },
      ];
    } else if (currentUnitId === 'crime_punishment') {
      periods = [
        {
          id: 'KT1',
          title: 'Key Topic 1: Medieval England (c1000–c1500)',
          prefix: 'lesson_1_',
          gradient: 'linear-gradient(135deg, #7f1d1d, #b91c1c)',
          border: '#dc2626',
          image: '/images/crime_punishment/kt1_bayeux_william_normans.jpg',
          bgPos: 'center 35%',
          enquiry: 'How far did the Norman Conquest, royal courts, and the Medieval Church reshape Anglo-Saxon justice?',
        },
        {
          id: 'KT2',
          title: 'Key Topic 2: Early Modern England (c1500–c1700)',
          prefix: 'lesson_2_',
          gradient: 'linear-gradient(135deg, #78350f, #d97706)',
          border: '#d97706',
          image: '/images/crime_punishment/kt2_gunpowder_plot_execution_1606.jpg',
          bgPos: 'center 35%',
          enquiry: 'Why did religious upheaval, vagabondage, the 1605 Gunpowder Plot, and witch-hunts transform authority crimes?',
        },
        {
          id: 'KT3',
          title: 'Key Topic 3: 18th & 19th Century Britain (c1700–c1900)',
          prefix: 'lesson_3_',
          gradient: 'linear-gradient(135deg, #1e3a8a, #0284c7)',
          border: '#0284c7',
          image: '/images/crime_punishment/kt3_bow_street_public_office.jpg',
          bgPos: 'center 38%',
          enquiry: 'How did industrialisation end the Bloody Code and forge Peel’s 1829 Metropolitan Police and Pentonville Prison?',
        },
        {
          id: 'KT4',
          title: 'Key Topic 4: Modern Britain (c1900–present)',
          prefix: 'lesson_4_',
          gradient: 'linear-gradient(135deg, #064e3b, #0d9488)',
          border: '#0d9488',
          image: '/images/crime_punishment/kt4_galton_fingerprints.jpg',
          bgPos: 'center 35%',
          enquiry: 'How did forensics, DNA, changing social attitudes, and Derek Bentley’s case revolutionise modern justice?',
        },
        {
          id: 'KT5',
          title: 'Section A: Whitechapel, c1870–c1900 (Historic Environment)',
          prefix: 'lesson_5_',
          gradient: 'linear-gradient(135deg, #1e1b4b, #4338ca)',
          border: '#4f46e5',
          image: '/images/crime_punishment/kt5_peabody_buildings_whitechapel.jpg',
          bgPos: 'center 38%',
          enquiry: 'Why did rookeries, transient poverty, and policing limits hinder H Division in Whitechapel (c1870–c1900)?',
        },
      ];
    } else if (currentUnitId === 'edexcel_medicine') {
      periods = [
        {
          id: 'medieval',
          title: 'Medieval (c1250–c1500)',
          prefix: 'lesson_1_',
          gradient: 'linear-gradient(135deg, #7f1d1d, #dc2626)',
          border: '#dc2626',
          image: '/images/banner_medicine_medieval.jpg',
          bgPos: 'center 42%',
          enquiry: 'How much did medicine really change in Medieval England?',
        },
        {
          id: 'renaissance',
          title: 'Renaissance (c1500–c1700)',
          prefix: 'lesson_2_',
          gradient: 'linear-gradient(135deg, #064e3b, #059669)',
          border: '#059669',
          image: '/images/med_era_banner_renaissance_tulp.jpg',
          bgPos: 'center 35%',
          enquiry: 'Why did the Medical Renaissance have so little impact on everyday treatments?',
        },
        {
          id: '18th_19th',
          title: '18th & 19th C (c1700–c1900)',
          prefix: 'lesson_3_',
          gradient: 'linear-gradient(135deg, #475569, #d97706)',
          border: '#d97706',
          image: '/images/banner_medicine_18th_19th.jpg',
          bgPos: 'center 48%',
          enquiry:
            'How did the Industrial Revolution transform the understanding and prevention of disease?',
        },
        {
          id: 'modern',
          title: 'Modern (c1900–present)',
          prefix: 'lesson_4_',
          gradient: 'linear-gradient(135deg, #0c4a6e, #0284c7)',
          border: '#0284c7',
          image: '/images/banner_medicine_modern.jpg',
          bgPos: 'center 32%',
          enquiry:
            'How did technology and government intervention revolutionise 20th-century medicine?',
        },
        {
          id: 'western_front',
          title: 'Western Front (1914–1918)',
          prefix: 'lesson_5_',
          gradient: 'linear-gradient(135deg, #422006, #65a30d)',
          border: '#65a30d',
          image: '/images/banner_medicine_western_front.jpg',
          bgPos: 'center 42%',
          enquiry:
            'How did the horrific conditions of trench warfare drive rapid medical innovation?',
        },
      ];
    } else if (currentUnitId === 'cme_new') {
      periods = [
        {
          id: 'KT1',
          title: 'Key Topic 1: The Birth of Israel, 1945–63',
          prefix: 'KT 1',
          gradient: 'linear-gradient(135deg, #1e3a8a, #3b82f6)',
          border: '#3b82f6',
          image: '/assets/cme_ben_gurion.jpg',
          bgPos: 'center 25%',
          enquiry: 'How and why was the state of Israel established, and why did conflict escalate by 1956?',
        },
        {
          id: 'KT2',
          title: 'Key Topic 2: Escalating Conflict, 1963–73',
          prefix: 'KT 2',
          gradient: 'linear-gradient(135deg, #7f1d1d, #ef4444)',
          border: '#ef4444',
          image: '/assets/cme_new_yom_kippur_crossing.png',
          enquiry: 'What drove the major wars in the Middle East between 1967 and 1973?',
        },
        {
          id: 'KT3',
          title: 'Key Topic 3: Attempts at Peace, 1974–95',
          prefix: 'KT 3',
          gradient: 'linear-gradient(135deg, #064e3b, #10b981)',
          border: '#10b981',
          image: '/assets/cme_new_camp_david_accords.png',
          enquiry: 'Why did diplomatic breakthroughs still leave lasting peace elusive by 1995?',
          bgPos: 'center 20%',
        },
      ];
    } else if (
      currentUnitId === 'weimar_nazi_germany' ||
      (!String(currentUnitId || '').startsWith('igcse_') &&
        !String(currentUnitId || '').startsWith('cie_') &&
        currentUnitData &&
        currentUnitData.title &&
        currentUnitData.title.includes('Weimar'))
    ) {
      periods = [
        {
          id: 'KT1',
          title: 'Key Topic 1: The Weimar Republic (1918–29)',
          prefix: 'lesson_1_',
          gradient: 'linear-gradient(135deg, #1e3a8a, #3b82f6)',
          border: '#3b82f6',
          image: '/images/weimar_kt1_cover.jpg',
          enquiry: 'To what extent did the Weimar Republic recover from its early crises by 1929?',
        },
        {
          id: 'KT2',
          title: "Key Topic 2: Hitler's Rise to Power (1919–33)",
          prefix: 'lesson_2_',
          gradient: 'linear-gradient(135deg, #7f1d1d, #dc2626)',
          border: '#dc2626',
          image: '/images/weimar_kt2_cover.jpg',
          enquiry: 'How did the Nazi Party grow from a fringe movement into the ruling party of Germany by 1933?',
        },
        {
          id: 'KT3',
          title: 'Key Topic 3: Nazi Control and Dictatorship (1933–39)',
          prefix: 'lesson_3_',
          gradient: 'linear-gradient(135deg, #4b5563, #1f2937)',
          border: '#1f2937',
          image: '/images/weimar_kt3_cover.jpg',
          enquiry: 'How did Hitler dismantle democracy and maintain control through terror and propaganda?',
        },
        {
          id: 'KT4',
          title: 'Key Topic 4: Life in Nazi Germany (1933–39)',
          prefix: 'lesson_4_',
          gradient: 'linear-gradient(135deg, #4d7c0f, #65a30d)',
          border: '#65a30d',
          image: '/images/weimar_kt4_cover.jpg',
          enquiry: 'How far did Nazi policies transform everyday life for women, youth, workers, and minorities?',
        },
      ];
    } else if (
      currentUnitId === 'maos_china' ||
      (currentUnitData && currentUnitData.title && currentUnitData.title.includes('Mao'))
    ) {
      periods = [
        {
          id: 'KT1',
          title: 'Key Topic 1: Establishing Communist Rule, 1945–57',
          prefix: 'lesson_1_',
          gradient: 'linear-gradient(135deg, #991b1b, #dc2626)',
          border: '#dc2626',
          image: '/images/maos_china/cover_kt1_civil_war.jpg',
          enquiry: 'How did Mao win the Civil War and consolidate Communist control by 1957?',
        },
        {
          id: 'KT2',
          title: 'Key Topic 2: Agriculture & Industry, 1949–65',
          prefix: 'lesson_2_',
          gradient: 'linear-gradient(135deg, #1e3a8a, #3b82f6)',
          border: '#3b82f6',
          image: '/images/maos_china/cover_kt2_economy_glf.jpg',
          enquiry: 'Why did collectivisation and the Great Leap Forward spark famine and reform by 1965?',
        },
        {
          id: 'KT3',
          title: 'Key Topic 3: Cultural Revolution & Aftermath, 1966–76',
          prefix: 'lesson_3_',
          gradient: 'linear-gradient(135deg, #7c2d12, #ea580c)',
          border: '#ea580c',
          image: '/images/maos_china/cover_kt3_cultural_rev.jpg',
          enquiry: 'Why did Mao unleash the Cultural Revolution and how did succession resolve by 1976?',
        },
        {
          id: 'KT4',
          title: 'Key Topic 4: Social and Cultural Changes, 1949–76',
          prefix: 'lesson_4_',
          gradient: 'linear-gradient(135deg, #065f46, #059669)',
          border: '#059669',
          image: '/images/maos_china/cover_kt4_life_society.jpg',
          enquiry: 'How deeply did CCP rule reshape family, education, health, and belief in China?',
        },
      ];
    } else if (
      currentUnitId === 'russia_soviet_union' ||
      (!String(currentUnitId || '').startsWith('igcse_') &&
        !String(currentUnitId || '').startsWith('cie_') &&
        currentUnitData &&
        currentUnitData.title &&
        currentUnitData.title.includes('Soviet Union'))
    ) {
      periods = [
        {
          id: 'KT1',
          title: 'Key Topic 1: The Revolutions of 1917',
          prefix: 'lesson_1_',
          gradient: 'linear-gradient(135deg, #1e3a8a, #3b82f6)',
          border: '#3b82f6',
          image: '/images/russia_soviet_union/cover_kt1_1917_revolution.jpg',
          enquiry: 'Why did two revolutions topple both Tsarist autocracy and the Provisional Government in 1917?',
        },
        {
          id: 'KT2',
          title: 'Key Topic 2: The Bolsheviks in Power (1917–24)',
          prefix: 'lesson_2_',
          gradient: 'linear-gradient(135deg, #7f1d1d, #dc2626)',
          border: '#dc2626',
          image: '/images/russia_soviet_union/cover_kt2_bolsheviks_1917_24.jpg',
          enquiry: 'How did the Bolsheviks survive Civil War, terror and economic collapse by 1924?',
        },
        {
          id: 'KT3',
          title: 'Key Topic 3: Stalin in Power (1924–41)',
          prefix: 'lesson_3_',
          gradient: 'linear-gradient(135deg, #4b5563, #1f2937)',
          border: '#1f2937',
          image: '/images/russia_soviet_union/cover_kt3_stalin_dictatorship.jpg',
          enquiry: 'How did Stalin outmanoeuvre all rivals and enforce a totalitarian police state?',
        },
        {
          id: 'KT4',
          title: 'Key Topic 4: Economy and Society (1924–41)',
          prefix: 'lesson_4_',
          gradient: 'linear-gradient(135deg, #065f46, #059669)',
          border: '#059669',
          image: '/images/russia_soviet_union/cover_kt4_economy_society.jpg',
          enquiry: 'How far did Five-Year Plans and collectivisation transform Soviet life by 1941?',
        },
      ];
    } else if (
      currentUnitId === 'eee' ||
      (!String(currentUnitId || '').startsWith('igcse_') &&
        !String(currentUnitId || '').startsWith('cie_') &&
        currentUnitData &&
        currentUnitData.title &&
        currentUnitData.title.includes('Elizabeth'))
    ) {
      periods = [
        {
          id: 'KT1',
          title: 'Key Topic 1: Queen, government and religion, 1558–69',
          prefix: 'lesson_1_',
          gradient: 'linear-gradient(135deg, #1e3a8a, #3b82f6)',
          border: '#3b82f6',
          image: '/images/elizabeth_i_in_parliament_1559.jpg',
          bgPos: 'center 25%',
          enquiry: 'How successfully did Elizabeth I secure her throne and settle religious division by 1569?',
        },
        {
          id: 'KT2',
          title: 'Key Topic 2: Challenges to Elizabeth at home and abroad, 1569–88',
          prefix: 'lesson_2_',
          gradient: 'linear-gradient(135deg, #7f1d1d, #dc2626)',
          border: '#dc2626',
          image: '/images/elizabeth_tilbury_speech.jpg',
          bgPos: 'center 22%',
          enquiry: 'Why did Catholic plots and rivalry with Spain culminate in the Armada of 1588?',
        },
        {
          id: 'KT3',
          title: 'Key Topic 3: Elizabethan society in the Age of Exploration, 1558–88',
          prefix: 'lesson_3_',
          gradient: 'linear-gradient(135deg, #4b5563, #1f2937)',
          border: '#1f2937',
          image: '/images/elizabethan_england_saxton_1579_map_auth.jpg',
          bgPos: 'center 35%',
          enquiry: 'How far was the Elizabethan era truly a Golden Age of culture, education, and exploration?',
        },
      ];
    } else if (
      currentUnitId === 'usa' ||
      (!String(currentUnitId || '').startsWith('igcse_') &&
        !String(currentUnitId || '').startsWith('cie_') &&
        currentUnitData &&
        currentUnitData.title &&
        currentUnitData.title.includes('USA'))
    ) {
      periods = [
        {
          id: 'KT1',
          title: 'Key Topic 1: The development of the civil rights movement, 1954–60',
          prefix: 'lesson_1_',
          gradient: 'linear-gradient(135deg, #1e3a8a, #2563eb)',
          border: '#2563eb',
          image: '/units/usa/assets/sources/airborne-little-rock-patrol.jpg',
          bgPos: 'center 35%',
          enquiry:
            'How did legal victories and grassroots action transform the struggle for civil rights?',
        },
        {
          id: 'KT2',
          title: 'Key Topic 2: Protest, progress and radicalism, 1960–75',
          prefix: 'lesson_2_',
          gradient: 'linear-gradient(135deg, #7f1d1d, #dc2626)',
          border: '#dc2626',
          image: '/images/usa/kt2/usa_1963_civil_rights_march_police_line_loc.jpg',
          bgPos: 'center 30%',
          enquiry:
            'How did the civil rights movement evolve from non-violent protest to Black Power?',
        },
        {
          id: 'KT3',
          title: 'Key Topic 3: US involvement in the Vietnam War, 1954–75',
          prefix: 'lesson_3_',
          gradient: 'linear-gradient(135deg, #064e3b, #059669)',
          border: '#059669',
          image: '/units/usa/assets/sources/us-soldier-patrolling-swamp.jpg',
          bgPos: 'center 30%',
          enquiry:
            'Why did the USA become militarily entangled in Vietnam, and why were US tactics unable to defeat the Vietcong?',
        },
        {
          id: 'KT4',
          title:
            'Key Topic 4: Reactions to, and the end of, US involvement in the Vietnam War, 1964–75',
          prefix: 'lesson_4_',
          gradient: 'linear-gradient(135deg, #312e81, #6366f1)',
          border: '#6366f1',
          image: '/units/usa/assets/sources/antiwar-pentagon-protest-1967.jpg',
          bgPos: 'center 30%',
          enquiry:
            'Why did domestic opposition force the USA to withdraw, and what was the consequence of the fall of Saigon?',
        },
      ];
    } else if (
      currentUnitId === 'richard_and_john' ||
      (currentUnitData && currentUnitData.title && currentUnitData.title.includes('Richard I and King John'))
    ) {
      periods = [
        {
          id: 'KT1',
          title: 'Key Topic 1: Life and Government in England, 1189–1216',
          prefix: 'KT 1',
          gradient: 'linear-gradient(135deg, #7f1d1d, #b91c1c)',
          border: '#dc2626',
          image: '/images/richard_and_john/l01_banner_canterbury_cathedral_quire.jpg',
          bgPos: 'center 35%',
          enquiry: 'How did the feudal system, royal administration, towns, and antisemitism shape Angevin England between 1189 and 1216?',
        },
        {
          id: 'KT2',
          title: 'Key Topic 2: Involvements Overseas, 1189–1204',
          prefix: 'KT 2',
          gradient: 'linear-gradient(135deg, #1e3a8a, #2563eb)',
          border: '#2563eb',
          image: '/images/richard_and_john/l06_banner_acre_crusader_walls.jpg',
          bgPos: 'center 35%',
          enquiry: 'Why did Richard fight the Third Crusade, how did his ransom strain England, and why did John lose Normandy in 1204?',
        },
        {
          id: 'KT3',
          title: 'Key Topic 3: King John’s Downfall, 1205–16',
          prefix: 'KT 3',
          gradient: 'linear-gradient(135deg, #0f766e, #0d9488)',
          border: '#0d9488',
          image: '/images/richard_and_john/l11_banner_lincoln_magna_carta_cathedral.jpg',
          bgPos: 'center 35%',
          enquiry: 'How did the Papal Interdict, military defeat at Bouvines, Magna Carta, and the First Barons’ War bring John’s reign to collapse?',
        },
      ];
    } else if (
      currentUnitId === 'henry_viii_ministers' ||
      (currentUnitData && currentUnitData.title && currentUnitData.title.includes('Henry VIII and his Ministers'))
    ) {
      periods = [
        {
          id: 'KT1',
          title: 'Key Topic 1: Henry VIII and Wolsey, 1509–29',
          prefix: 'KT 1',
          gradient: 'linear-gradient(135deg, #7f1d1d, #b91c1c)',
          border: '#dc2626',
          image: '/images/henry_viii_ministers/unit_cover_field_of_cloth_of_gold_1520.jpg',
          bgPos: 'center 35%',
          enquiry: 'How did Cardinal Wolsey rise to dominate Tudor government and foreign policy, and why did the Great Matter destroy him by 1529?',
        },
        {
          id: 'KT2',
          title: 'Key Topic 2: Henry VIII and Cromwell, 1529–40',
          prefix: 'KT 2',
          gradient: 'linear-gradient(135deg, #1e3a8a, #2563eb)',
          border: '#2563eb',
          image: '/images/henry_viii_ministers/l05_banner_whitehall_westminster_hollar.jpg',
          bgPos: 'center 35%',
          enquiry: 'How did Thomas Cromwell reshape royal finance, Parliament, and the king’s marriages before falling in 1540?',
        },
        {
          id: 'KT3',
          title: 'Key Topic 3: The Reformation and its Impact, 1529–40',
          prefix: 'KT 3',
          gradient: 'linear-gradient(135deg, #0f766e, #0d9488)',
          border: '#0d9488',
          image: '/images/henry_viii_ministers/l06_banner_tower_of_london_white_tower.jpg',
          bgPos: 'center 35%',
          enquiry: 'How did the Break with Rome, the Dissolution of the Monasteries, and the 1536 Pilgrimage of Grace transform England?',
        },
      ];
    } else if (
      currentUnitId === 'anglo_saxon_norman' ||
      (currentUnitData && currentUnitData.title && currentUnitData.title.includes('Anglo-Saxon and Norman'))
    ) {
      periods = [
        {
          id: 'KT1',
          title: 'Key Topic 1: Anglo-Saxon England and the Norman Conquest, 1060–66',
          prefix: 'KT 1',
          gradient: 'linear-gradient(135deg, #7f1d1d, #b91c1c)',
          border: '#dc2626',
          image: '/images/anglo_saxon_norman/l04_banner_bayeux_scene50_charge.jpg',
          bgPos: 'center 35%',
          enquiry: 'How was Anglo-Saxon England governed, and why did William of Normandy win the Battle of Hastings in 1066?',
        },
        {
          id: 'KT2',
          title: 'Key Topic 2: William in Power: Securing the Kingdom, 1066–87',
          prefix: 'KT 2',
          gradient: 'linear-gradient(135deg, #1e3a8a, #2563eb)',
          border: '#2563eb',
          image: '/images/anglo_saxon_norman/l05_banner_bayeux_hastings_motte.jpg',
          bgPos: 'center 35%',
          enquiry: 'How did castles, the Harrying of the North, and land forfeiture crush Anglo-Saxon and Norman resistance?',
        },
        {
          id: 'KT3',
          title: 'Key Topic 3: Norman England, 1066–88',
          prefix: 'KT 3',
          gradient: 'linear-gradient(135deg, #0f766e, #0d9488)',
          border: '#0d9488',
          image: '/images/anglo_saxon_norman/l11_banner_great_domesday_book.jpg',
          bgPos: 'center 35%',
          enquiry: 'How did the feudal system, Church reform, Norman government, Domesday Book, and the 1088 succession reshape England?',
        },
      ];
    } else if (
      currentUnitId === 'spain_new_world' ||
      (currentUnitData && currentUnitData.title && currentUnitData.title.includes('Spain and the'))
    ) {
      periods = [
        {
          id: 'KT1',
          title: 'Key Topic 1: Spain and the ‘New World’, c1490–1512',
          prefix: 'KT 1',
          gradient: 'linear-gradient(135deg, #7c2d12, #c2410c)',
          border: '#ea580c',
          image: '/images/spain_new_world/unit_cover_spain_new_world.jpg',
          bgPos: 'center 35%',
          enquiry: 'Why did Queen Isabella sponsor Columbus, and how did Caribbean contact reshape Indigenous life and Spanish rule by 1512?',
        },
        {
          id: 'KT2',
          title: 'Key Topic 2: The Conquistadors, 1511–1528',
          prefix: 'KT 2',
          gradient: 'linear-gradient(135deg, #1e3a8a, #2563eb)',
          border: '#2563eb',
          image: '/images/spain_new_world/l07_banner_fall_tenochtitlan.jpg',
          bgPos: 'center 35%',
          enquiry: 'How did Cuba, Balboa, Magellan, and Cortés’s Tlaxcalan alliance topple the Aztec Empire and build New Spain?',
        },
        {
          id: 'KT3',
          title: 'Key Topic 3: The Spanish Empire, 1528–c1555',
          prefix: 'KT 3',
          gradient: 'linear-gradient(135deg, #065f46, #0d9488)',
          border: '#0d9488',
          image: '/images/spain_new_world/l11_banner_potosi_cerro_rico.jpg',
          bgPos: 'center 35%',
          enquiry: 'How did Pizarro conquer Peru, why did the 1542 New Laws spark revolt, and how did Potosí silver transform Spain?',
        },
      ];
    } else if (
      currentUnitId === 'british_america' ||
      (currentUnitData && currentUnitData.title && currentUnitData.title.includes('British America'))
    ) {
      periods = [
        {
          id: 'KT1',
          title: 'Key Topic 1: British settlement in North America, 1713–41',
          prefix: 'KT 1',
          gradient: 'linear-gradient(135deg, #0c4a6e, #0369a1)',
          border: '#0284c7',
          image: '/images/british_america/cover_british_america.jpg',
          bgPos: 'center 35%',
          enquiry: 'How did immigration, Atlantic trade, piracy suppression, slavery, and revolts shape British North America to 1741?',
        },
        {
          id: 'KT2',
          title: 'Key Topic 2: A disrupted society, 1742–64',
          prefix: 'KT 2',
          gradient: 'linear-gradient(135deg, #78350f, #b45309)',
          border: '#d97706',
          image: '/images/british_america/l09_banner_quebec_1759.jpg',
          bgPos: 'center 35%',
          enquiry: 'How did religious revival, Enlightenment ideas, imperial war, Pontiac, and the Sugar Act disrupt colonial loyalty?',
        },
        {
          id: 'KT3',
          title: 'Key Topic 3: The loss of an empire, 1765–83',
          prefix: 'KT 3',
          gradient: 'linear-gradient(135deg, #7f1d1d, #991b1b)',
          border: '#b91c1c',
          image: '/images/british_america/l15_banner_yorktown_1781.jpg',
          bgPos: 'center 35%',
          enquiry: 'How did tax resistance escalate into independence, Saratoga, Yorktown, and Loyalist exile by 1783?',
        },
      ];
    } else if (
      currentUnitId === 'american_west' ||
      (currentUnitData && currentUnitData.title && currentUnitData.title.includes('American West'))
    ) {
      periods = [
        {
          id: 'KT1',
          title: 'Key Topic 1: The Early Settlement of the West, c. 1835–1862',
          prefix: 'KT 1',
          gradient: 'linear-gradient(135deg, #78350f, #b45309)',
          border: '#d97706',
          image: '/images/american_west/l04_banner_fort_laramie_miller.jpg',
          bgPos: 'center 35%',
          enquiry: 'How did Plains nations thrive, and why did mass migration fracture the Permanent Indian Frontier by 1862?',
        },
        {
          id: 'KT2',
          title: 'Key Topic 2: Development of the Plains, c. 1862–1876',
          prefix: 'KT 2',
          gradient: 'linear-gradient(135deg, #1e3a8a, #2563eb)',
          border: '#2563eb',
          image: '/images/american_west/unit_cover_promontory_1869.jpg',
          bgPos: 'center 35%',
          enquiry: 'How did railroads, homesteading, and the cattle boom transform the Plains and ignite wars from 1862 to 1876?',
        },
        {
          id: 'KT3',
          title: 'Key Topic 3: Later Developments in the West, c. 1876–1895',
          prefix: 'KT 3',
          gradient: 'linear-gradient(135deg, #0f766e, #0d9488)',
          border: '#0d9488',
          image: '/images/american_west/l09_banner_oklahoma_land_rush.jpg',
          bgPos: 'center 35%',
          enquiry: 'How did dry farming, range wars, Little Bighorn, buffalo extermination, and the Dawes Act close the frontier by 1895?',
        },
      ];
    } else if (
      currentUnitId === 'gcse_cold_war' ||
      (!String(currentUnitId || '').startsWith('igcse_') &&
        !String(currentUnitId || '').startsWith('cie_') &&
        currentUnitData &&
        currentUnitData.title &&
        currentUnitData.title.includes('Superpower'))
    ) {
      periods = [
        {
          id: 'KT1',
          title: 'Key Topic 1: The origins of the Cold War, 1941–58',
          prefix: 'KT 1',
          gradient: 'linear-gradient(135deg, #1e3a8a, #2563eb)',
          border: '#2563eb',
          image: '/images/cold_war/yalta_conference_1945.jpg',
          bgPos: 'center 25%',
          enquiry: 'How did the wartime Grand Alliance fracture into two rival nuclear blocs by 1958?',
        },
        {
          id: 'KT2',
          title: 'Key Topic 2: Cold War crises, 1958–70',
          prefix: 'KT 2',
          gradient: 'linear-gradient(135deg, #7f1d1d, #dc2626)',
          border: '#dc2626',
          image: '/images/checkpoint_charlie_tanks_1961.jpg',
          bgPos: 'center 35%',
          enquiry: 'Why did superpower confrontation peak in Berlin, Cuba, and Czechoslovakia?',
        },
        {
          id: 'KT3',
          title: 'Key Topic 3: The end of the Cold War, 1970–91',
          prefix: 'KT 3',
          gradient: 'linear-gradient(135deg, #064e3b, #10b981)',
          border: '#10b981',
          image: '/images/upgraded/gcse-cw-cme/cw_l12_berlin_wall_mauerfall_nov_1989.jpg',
          bgPos: 'center 30%',
          enquiry: 'How did Détente collapse into the Second Cold War before Gorbachev and 1989 ended Soviet rule?',
        },
      ];
    } else if (currentUnitId === 'ocr_persian_empire') {
      periods = [
        {
          id: 'KT1',
          title: 'Key Topic 1: The Rise of the Persian Empire under Cyrus the Great, 559–530 BC',
          prefix: 'KT 1',
          gradient: 'linear-gradient(135deg, #7c2d12, #c2410c)',
          border: '#ea580c',
          image: '/images/ocr_ancient/persia_cover_cyrus_tomb.jpg',
          bgPos: 'center 35%',
          enquiry: 'How did Cyrus conquer the Medes, Lydia, and Babylon while ruling through royal tolerance and propaganda?',
        },
        {
          id: 'KT2',
          title: 'Key Topic 2: Cambyses II, Bardiya and the Crisis of 522 BC, 530–522 BC',
          prefix: 'KT 2',
          gradient: 'linear-gradient(135deg, #78350f, #b45309)',
          border: '#d97706',
          image: '/images/ocr_ancient/persia_bisitun_relief_darius.jpg',
          bgPos: 'center 35%',
          enquiry: 'Was Cambyses II a mad despot in Egypt or a shrewd Persian pharaoh slandered by rival priests, and how did Darius seize the throne?',
        },
        {
          id: 'KT3',
          title: 'Key Topic 3: Darius the Great — Organising and Expanding the Empire, 522–486 BC',
          prefix: 'KT 3',
          gradient: 'linear-gradient(135deg, #1e3a8a, #0284c7)',
          border: '#38bdf8',
          image: '/images/ocr_ancient/persia_persepolis_apadana_tribute.jpg',
          bgPos: 'center 40%',
          enquiry: 'How did satrapies, Persepolis, the Royal Road, and Marathon shape Achaemenid imperial power under Darius?',
        },
        {
          id: 'KT4',
          title: 'Key Topic 4: Xerxes I and the Invasion of Greece, 486–465 BC',
          prefix: 'KT 4',
          gradient: 'linear-gradient(135deg, #4c1d95, #7c3aed)',
          border: '#a78bfa',
          image: '/images/ocr_ancient/persia_xerxes_gate_all_nations.jpg',
          bgPos: 'center 30%',
          enquiry: 'Why did Xerxes invade mainland Greece in 480 BC, and did Salamis and Plataea truly weaken the Persian Empire?',
        },
      ];
    } else if (currentUnitId === 'ocr_alexander') {
      periods = [
        {
          id: 'KT1',
          title: 'Key Topic 1: Youth, Accession, Character & Beliefs, 356–334 BC',
          prefix: 'KT 1',
          gradient: 'linear-gradient(135deg, #7c2d12, #b45309)',
          border: '#f59e0b',
          image: '/images/ocr_ancient/alex_vergina_larnax.jpg',
          bgPos: 'center 55%',
          enquiry: 'How did Olympias, Philip II, Aristotle, divine lineage, and the Macedonian army forge Alexander before Asia?',
        },
        {
          id: 'KT2',
          title: 'Key Topic 2: Granicus, Tyre, Egypt, Gaugamela & Persepolis, 334–330 BC',
          prefix: 'KT 2',
          gradient: 'linear-gradient(135deg, #7f1d1d, #dc2626)',
          border: '#f87171',
          image: '/images/ocr_ancient/alexander_cover_mosaic.jpg',
          bgPos: 'center 30%',
          enquiry: 'How did combined-arms tactics, siege engineering at Tyre, Gaugamela, and the burning of Persepolis topple Persia?',
        },
        {
          id: 'KT3',
          title: 'Key Topic 3: Central Asia, Persian Customs, Conspiracies & India, 330–325 BC',
          prefix: 'KT 3',
          gradient: 'linear-gradient(135deg, #312e81, #4f46e5)',
          border: '#818cf8',
          image: '/images/ocr_ancient/alex_ptolemy_elephant_obv.jpg',
          bgPos: 'center 40%',
          enquiry: 'Why did Cleitus’ murder, Persian court dress, Callisthenes’ arrest, and the Hyphasis mutiny strain Alexander’s army?',
        },
        {
          id: 'KT4',
          title: 'Key Topic 4: Return to Babylon, Susa, Hephaestion & Alexander’s Death, 325–323 BC',
          prefix: 'KT 4',
          gradient: 'linear-gradient(135deg, #134e4a, #0d9488)',
          border: '#2dd4bf',
          image: '/images/ocr_ancient/alex_pella_lion_hunt.jpg',
          bgPos: 'center 35%',
          enquiry: 'What do the Gedrosian march, Susa weddings, Hephaestion’s death, and our set sources reveal about Alexander’s final years?',
        },
      ];
    } else if (currentUnitId === 'ocr_foundations_of_rome') {
      periods = [
        {
          id: 'KT1',
          title: 'Key Topic 1: The Legendary Kings — Origins of Rome, 753–616 BC',
          prefix: 'KT 1',
          gradient: 'linear-gradient(135deg, #7c2d12, #c2410c)',
          border: '#ea580c',
          image: '/images/ocr_ancient/rome_cover_capitoline_wolf.jpg',
          bgPos: 'center 35%',
          enquiry: 'How do Livy and Dionysius’ foundation myths of Aeneas, Romulus, Numa, Tullus, and Ancus compare with Palatine archaeology?',
        },
        {
          id: 'KT2',
          title: 'Key Topic 2: The Etruscan Kings, 616–509 BC',
          prefix: 'KT 2',
          gradient: 'linear-gradient(135deg, #7f1d1d, #b91c1c)',
          border: '#ef4444',
          image: '/images/ocr_ancient/rome_etruscan_spouses.jpg',
          bgPos: 'center 30%',
          enquiry: 'How did Tarquinius Priscus’ building programme, Servius Tullius’ reforms, and Superbus’ tyranny transform archaic Rome?',
        },
        {
          id: 'KT3',
          title: 'Key Topic 3: Origins of the Republic, 509–494 BC',
          prefix: 'KT 3',
          gradient: 'linear-gradient(135deg, #1e3a8a, #2563eb)',
          border: '#60a5fa',
          image: '/images/ocr_ancient/rome_capitoline_brutus.jpg',
          bgPos: 'center 25%',
          enquiry: 'How did the infant Republic create the consulship and survive Silva Arsia, Lars Porsena, Lake Regillus, and plebeian debt?',
        },
        {
          id: 'KT4',
          title: 'Key Topic 4: Securing the Republic, 494–440 BC',
          prefix: 'KT 4',
          gradient: 'linear-gradient(135deg, #064e3b, #059669)',
          border: '#34d399',
          image: '/images/ocr_ancient/rome_rostra_forum.jpg',
          bgPos: 'center 45%',
          enquiry: 'How did the First Secession, Volero Publilius, the Twelve Tables, and the Valerio-Horatian Laws reshape Roman government?',
        },
      ];
    } else if (currentUnitId === 'ocr_cleopatra') {
      periods = [
        {
          id: 'KT1',
          title: 'Key Topic 1: Ptolemaic Egypt, Upbringing & Julius Caesar, 69–47 BC',
          prefix: 'KT 1',
          gradient: 'linear-gradient(135deg, #78350f, #d97706)',
          border: '#fbbf24',
          image: '/images/ocr_ancient/cleo_caesar_tusculum.jpg',
          bgPos: 'center 25%',
          enquiry: 'How did Ptolemaic dynastic crisis, Roman clientage, and Julius Caesar’s arrival in Alexandria secure Cleopatra’s throne?',
        },
        {
          id: 'KT2',
          title: 'Key Topic 2: Queen of Egypt, Isis Persona & Reception in Rome, 47–44 BC',
          prefix: 'KT 2',
          gradient: 'linear-gradient(135deg, #7f1d1d, #dc2626)',
          border: '#f87171',
          image: '/images/ocr_ancient/cleo_dendera_turin_cc0.jpg',
          bgPos: 'center 55%',
          enquiry: 'How did Cleopatra promote Isis-Hathor kingship in Egypt and why did her 46–44 BC stay in Rome provoke Republican outrage?',
        },
        {
          id: 'KT3',
          title: 'Key Topic 3: Cleopatra, Mark Antony & the Donations of Alexandria, 44–32 BC',
          prefix: 'KT 3',
          gradient: 'linear-gradient(135deg, #4c1d95, #7c3aed)',
          border: '#a78bfa',
          image: '/images/ocr_ancient/cleo_tarsus_gate.jpg',
          bgPos: 'center 40%',
          enquiry: 'How did Tarsus, Eastern territorial expansion, and the 34 BC Donations of Alexandria shatter peace between Antony and Octavian?',
        },
        {
          id: 'KT4',
          title: 'Key Topic 4: War with Octavian, Actium & the Deaths in Alexandria, 32–30 BC',
          prefix: 'KT 4',
          gradient: 'linear-gradient(135deg, #0f172a, #0284c7)',
          border: '#38bdf8',
          image: '/images/ocr_ancient/cleo_praeneste_bireme.jpg',
          bgPos: 'center 40%',
          enquiry: 'Why did Agrippa and Octavian triumph at Actium, and how do Roman poets and historians frame the suicides in Alexandria?',
        },
      ];
    } else if (currentUnitId === 'aqa_germany') {
      periods = [
        {
          id: 'KT1',
          title: 'Part 1: Germany and the Growth of Democracy, 1890–1929',
          prefix: 'KT 1',
          gradient: 'linear-gradient(135deg, #1e3a8a, #2563eb)',
          border: '#3b82f6',
          image: '/images/aqa_germany/l01_banner_imperial_reichstag_1900.jpg',
          bgPos: 'center 35%',
          enquiry: 'How did Kaiser Wilhelm II’s empire, World War One, and the Weimar Republic reshape German democracy?',
        },
        {
          id: 'KT2',
          title: 'Part 2: Germany and the Depression, 1929–1934',
          prefix: 'KT 2',
          gradient: 'linear-gradient(135deg, #7f1d1d, #dc2626)',
          border: '#ef4444',
          image: '/images/aqa_germany/l08_banner_reichstag_fire_chamber_1933.jpg',
          bgPos: 'center 40%',
          enquiry: 'How did economic collapse and political intrigue carry Hitler from Chancellor to absolute dictator?',
        },
        {
          id: 'KT3',
          title: 'Part 3: The Experiences of Germans under the Nazis, 1933–1945',
          prefix: 'KT 3',
          gradient: 'linear-gradient(135deg, #0f172a, #475569)',
          border: '#64748b',
          image: '/images/aqa_germany/l12_banner_august_landmesser_1936.jpg',
          bgPos: 'center 35%',
          enquiry: 'How did economic control, social policy, racial persecution, war, and resistance reshape daily life under Nazi rule?',
        },
      ];
    } else if (currentUnitId === 'aqa_america_opportunity') {
      periods = [
        {
          id: 'KT1',
          title: 'Part 1: American People and the ‘Boom’, 1920–1929',
          prefix: 'KT 1',
          gradient: 'linear-gradient(135deg, #1e3a8a, #2563eb)',
          border: '#3b82f6',
          image: '/images/aqa_america_opportunity/l01_banner_ford_assembly_line.jpg',
          bgPos: 'center 35%',
          enquiry: 'Who shared in the 1920s consumer ‘Boom’, and how did Prohibition and intolerance divide American society?',
        },
        {
          id: 'KT2',
          title: 'Part 2: Bust — Depression and New Deal, 1929–1945',
          prefix: 'KT 2',
          gradient: 'linear-gradient(135deg, #7f1d1d, #dc2626)',
          border: '#ef4444',
          image: '/images/aqa_america_opportunity/l05_banner_wall_street_crash_1929.jpg',
          bgPos: 'center 40%',
          enquiry: 'How did the Wall Street Crash shatter the USA, and how effective were FDR’s New Deal and WWII in reshaping lives?',
        },
        {
          id: 'KT3',
          title: 'Part 3: Post-War America, 1945–1973',
          prefix: 'KT 3',
          gradient: 'linear-gradient(135deg, #0f172a, #475569)',
          border: '#64748b',
          image: '/images/aqa_america_opportunity/l10_banner_march_washington_1963.jpg',
          bgPos: 'center 35%',
          enquiry: 'How did consumer affluence, McCarthyism, Civil Rights, Black Power, the Great Society, and feminism transform America?',
        },
      ];
    } else if (currentUnitId === 'aqa_conflict_ww1') {
      periods = [
        {
          id: 'KT1',
          title: 'Part 1: Causes of WWI, 1894–1914',
          prefix: 'KT 1',
          gradient: 'linear-gradient(135deg, #1e3a8a, #2563eb)',
          border: '#3b82f6',
          image: '/images/aqa_conflict_ww1/l04_banner_sarajevo_arrest_1914.jpg',
          bgPos: 'center 30%',
          enquiry: 'How did rival alliances, naval race, and Balkan crises turn Sarajevo into European war in August 1914?',
        },
        {
          id: 'KT2',
          title: 'Part 2: Stalemate, 1914–1917',
          prefix: 'KT 2',
          gradient: 'linear-gradient(135deg, #7f1d1d, #dc2626)',
          border: '#ef4444',
          image: '/images/aqa_conflict_ww1/l06_banner_aerial_trenches_loos_1917.jpg',
          bgPos: 'center 35%',
          enquiry: 'Why did the Schlieffen Plan fail into trench attrition at Verdun, Somme, Passchendaele, and Gallipoli?',
        },
        {
          id: 'KT3',
          title: 'Part 3: Ending the War, 1917–1918',
          prefix: 'KT 3',
          gradient: 'linear-gradient(135deg, #065f46, #0d9488)',
          border: '#14b8a6',
          image: '/images/aqa_conflict_ww1/l12_banner_kiel_mutiny_1918.jpg',
          bgPos: 'center 30%',
          enquiry: 'How did US entry, 1918 combined arms, the blockade, and revolution force the November Armistice?',
        },
      ];
    } else if (currentUnitId === 'aqa_conflict_interwar') {
      periods = [
        {
          id: 'KT1',
          title: 'Part 1: Peacemaking, 1918–1919',
          prefix: 'KT 1',
          gradient: 'linear-gradient(135deg, #1e3a8a, #2563eb)',
          border: '#3b82f6',
          image: '/images/aqa_conflict_interwar/l01_banner_big_four_paris_1919.jpg',
          bgPos: 'center 30%',
          enquiry: 'Why did the Big Three clash at Paris, and how far did the Treaty of Versailles satisfy anyone?',
        },
        {
          id: 'KT2',
          title: 'Part 2: The League of Nations and International Peace, 1920–1936',
          prefix: 'KT 2',
          gradient: 'linear-gradient(135deg, #065f46, #0d9488)',
          border: '#14b8a6',
          image: '/images/aqa_conflict_interwar/l05_banner_league_assembly_geneva_1920.jpg',
          bgPos: 'center 35%',
          enquiry: 'Why did collective security survive the 1920s yet collapse in Manchuria and Abyssinia?',
        },
        {
          id: 'KT3',
          title: 'Part 3: The Origins and Outbreak of the Second World War, 1933–1939',
          prefix: 'KT 3',
          gradient: 'linear-gradient(135deg, #7f1d1d, #dc2626)',
          border: '#ef4444',
          image: '/images/aqa_conflict_interwar/l11_banner_munich_conference_1938.jpg',
          bgPos: 'center 30%',
          enquiry: 'How did Hitler’s foreign policy, appeasement at Munich, and the Nazi-Soviet Pact lead Europe to war?',
        },
      ];
    } else if (currentUnitId === 'aqa_cold_war') {
      periods = [
        {
          id: 'KT1',
          title: 'Part 1: The origins of the Cold War, 1945–1949',
          prefix: 'KT 1',
          gradient: 'linear-gradient(135deg, #1e3a8a, #2563eb)',
          border: '#3b82f6',
          image: '/images/aqa_cold_war/unit_cover_cold_war_potsdam_1945.jpg',
          bgPos: 'center 30%',
          enquiry: 'How did ideological rivalry, Yalta and Potsdam, atomic tension, Tito’s Yugoslavia, Containment, and the Berlin Airlift divide Europe by 1949?',
        },
        {
          id: 'KT2',
          title: 'Part 2: The development of the Cold War, 1949–1960',
          prefix: 'KT 2',
          gradient: 'linear-gradient(135deg, #065f46, #0d9488)',
          border: '#14b8a6',
          image: '/images/aqa_cold_war/l05_banner_mao_prc_1949.jpg',
          bgPos: 'center 30%',
          enquiry: 'How did China’s 1949 revolution, Korea, Vietnam, the Arms and Space Races, Hungary 1956, and the 1960 U-2 Crisis reshape the Cold War?',
        },
        {
          id: 'KT3',
          title: 'Part 3: Transformation of the Cold War, 1961–1972',
          prefix: 'KT 3',
          gradient: 'linear-gradient(135deg, #7f1d1d, #dc2626)',
          border: '#ef4444',
          image: '/images/aqa_cold_war/l12_banner_nixon_brezhnev_salt1_1972.jpg',
          bgPos: 'center 30%',
          enquiry: 'How did the Berlin Wall, Cuba, Prague Spring, Soviet human rights dissidents, and Nixon–Brezhnev Détente lead to SALT I in May 1972?',
        },
      ];
    } else if (currentUnitId === 'aqa_conflict_asia') {
      periods = [
        {
          id: 'KT1',
          title: 'Part 1: Conflict in Korea, 1950–1953',
          prefix: 'KT 1',
          gradient: 'linear-gradient(135deg, #1e3a8a, #2563eb)',
          border: '#3b82f6',
          image: '/images/aqa_conflict_asia/l02_banner_inchon_landing_1950.jpg',
          bgPos: 'center 30%',
          enquiry: 'Why did the Korean War break out in 1950, escalate through Inchon and China’s intervention, and settle into the 1953 armistice?',
        },
        {
          id: 'KT2',
          title: 'Part 2: Escalation of conflict in Vietnam, 1954–1968',
          prefix: 'KT 2',
          gradient: 'linear-gradient(135deg, #7f1d1d, #dc2626)',
          border: '#ef4444',
          image: '/images/aqa_conflict_asia/l08_banner_tet_hue_marines_1968.jpg',
          bgPos: 'center 30%',
          enquiry: 'How did Dien Bien Phu, Diem’s fall, the Gulf of Tonkin, guerrilla tactics, Tet Offensive, and My Lai deepen America’s Vietnam War?',
        },
        {
          id: 'KT3',
          title: 'Part 3: The ending of conflict in Vietnam, 1969–1975',
          prefix: 'KT 3',
          gradient: 'linear-gradient(135deg, #065f46, #0d9488)',
          border: '#14b8a6',
          image: '/images/aqa_conflict_asia/l11_banner_frequent_wind_1975.jpg',
          bgPos: 'center 30%',
          enquiry: 'Why did Nixon’s Vietnamisation, anti-war protest, Kent State, and the Paris Peace Accords end in the 1975 Fall of Saigon?',
        },
      ];
    } else if (currentUnitId === 'aqa_health_people') {
      periods = [
        {
          id: 'KT1',
          title: 'Part 1: Medicine Stands Still (c1000–c1500)',
          prefix: 'KT 1',
          gradient: 'linear-gradient(135deg, #78350f, #b45309)',
          border: '#d97706',
          image: '/images/aqa_health_people/cover_era1_medieval.jpg',
          bgPos: 'center 30%',
          enquiry: 'Why did ancient Greek and Roman ideas dominate medieval British medicine, and how did monasteries, towns, and the 1348 Black Death test them?',
        },
        {
          id: 'KT2',
          title: 'Part 2: The Beginnings of Change (c1500–c1800)',
          prefix: 'KT 2',
          gradient: 'linear-gradient(135deg, #1e3a8a, #2563eb)',
          border: '#3b82f6',
          image: '/images/aqa_health_people/cover_unit_health_people.jpg',
          bgPos: 'center 30%',
          enquiry: 'How did Vesalius, Paré, Harvey, John Hunter, and Edward Jenner challenge ancient authority while everyday cures changed far more slowly?',
        },
        {
          id: 'KT3',
          title: 'Part 3: A Revolution in Medicine (c1800–c1900)',
          prefix: 'KT 3',
          gradient: 'linear-gradient(135deg, #065f46, #0d9488)',
          border: '#14b8a6',
          image: '/images/aqa_health_people/cover_era3_nineteenth.jpg',
          bgPos: 'center 30%',
          enquiry: 'How did Germ Theory, Simpson’s chloroform, Lister’s antiseptics, John Snow, and the 1875 Act transform Victorian surgery and public health?',
        },
        {
          id: 'KT4',
          title: 'Part 4: Modern Medicine & the NHS (c1900–Present)',
          prefix: 'KT 4',
          gradient: 'linear-gradient(135deg, #4c1d95, #7c3aed)',
          border: '#8b5cf6',
          image: '/images/aqa_health_people/cover_era4_modern.jpg',
          bgPos: 'center 30%',
          enquiry: 'How did penicillin, two world wars, modern technology, Beveridge, and the 1948 NHS transform British healthcare across AQA’s seven factors?',
        },
      ];
    } else if (currentUnitId === 'aqa_power_people') {
      periods = [
        {
          id: 'KT1',
          title: 'Part 1: Challenging authority and feudalism (c1170–1381)',
          prefix: 'KT 1',
          gradient: 'linear-gradient(135deg, #78350f, #b45309)',
          border: '#d97706',
          image: '/images/aqa_power_people/cover_unit_power_people.jpg',
          bgPos: 'center 30%',
          enquiry: 'How did Thomas Becket, King John’s Magna Carta, Simon de Montfort’s Parliament, and the 1381 Peasants’ Revolt challenge medieval feudal kingship?',
        },
        {
          id: 'KT2',
          title: 'Part 2: Challenging royal authority (c1500–c1800)',
          prefix: 'KT 2',
          gradient: 'linear-gradient(135deg, #1e3a8a, #2563eb)',
          border: '#3b82f6',
          image: '/images/aqa_power_people/cover_era2_royal_authority.jpg',
          bgPos: 'center 30%',
          enquiry: 'How did the Pilgrimage of Grace, the English Revolution, the Putney Debates, and the American Revolution redefine royal sovereignty and representation?',
        },
        {
          id: 'KT3',
          title: 'Part 3: Reform and reformers (1789–1900)',
          prefix: 'KT 3',
          gradient: 'linear-gradient(135deg, #065f46, #0d9488)',
          border: '#14b8a6',
          image: '/images/aqa_power_people/cover_era3_reform.jpg',
          bgPos: 'center 30%',
          enquiry: 'How did Peterloo, the 1832 Reform Act, Chartism, Anti-Slavery, the Tolpuddle Martyrs, and New Unionism widen democracy and workers’ campaigning?',
        },
        {
          id: 'KT4',
          title: 'Part 4: Equality and rights (c1900–Present)',
          prefix: 'KT 4',
          gradient: 'linear-gradient(135deg, #4c1d95, #7c3aed)',
          border: '#8b5cf6',
          image: '/images/aqa_power_people/cover_era4_equality.jpg',
          bgPos: 'center 30%',
          enquiry: 'How did Suffragettes, the 1918–28 votes, Ford Dagenham, the 1926 General Strike, Bristol Bus Boycott, and 1981 Brixton Scarman reshape modern equality?',
        },
      ];
    } else if (currentUnitId === 'aqa_migration_empires') {
      periods = [
        {
          id: 'KT1',
          title: 'Part 1: Conquered and conquerors (c790–c1500)',
          prefix: 'KT 1',
          gradient: 'linear-gradient(135deg, #78350f, #b45309)',
          border: '#d97706',
          image: '/images/aqa_migration_empires/l01_banner_viking_longship.jpg',
          bgPos: 'center 35%',
          enquiry: 'How did Viking raids, Cnut and Emma’s North Sea Empire, 1066, Ireland, and the Hundred Years’ War forge an English identity by 1453?',
        },
        {
          id: 'KT2',
          title: 'Part 2: Looking west (c1500–c1800)',
          prefix: 'KT 2',
          gradient: 'linear-gradient(135deg, #1e3a8a, #2563eb)',
          border: '#3b82f6',
          image: '/images/aqa_migration_empires/l06_banner_mayflower_plymouth_harbor.jpg',
          bgPos: 'center 35%',
          enquiry: 'How did Atlantic slavery, sugar, North American colonies, US independence, Huguenots, and the Clearances transform Britain and empire?',
        },
        {
          id: 'KT3',
          title: 'Part 3: Expansion and empire (c1800–c1900)',
          prefix: 'KT 3',
          gradient: 'linear-gradient(135deg, #065f46, #0d9488)',
          border: '#14b8a6',
          image: '/images/aqa_migration_empires/l11_banner_suez_canal_1869.jpg',
          bgPos: 'center 35%',
          enquiry: 'How did British rule reshape India, fuel the Scramble for Africa, and trigger Victorian Irish, Jewish, and Australian migrations?',
        },
        {
          id: 'KT4',
          title: 'Part 4: Britain in the 20th century (c1900–Present)',
          prefix: 'KT 4',
          gradient: 'linear-gradient(135deg, #4c1d95, #7c3aed)',
          border: '#8b5cf6',
          image: '/images/aqa_migration_empires/l14_banner_windrush_arrival_1948.jpg',
          bgPos: 'center 30%',
          enquiry: 'How did colonial wars, decolonisation, Empire Windrush, Bristol and Grunwick, the Falklands, and Europe reshape modern Britain?',
        },
      ];
    } else if (currentUnitId === 'aqa_elizabethan_england') {
      periods = [
        {
          id: 'KT1',
          title: 'Part 1: Elizabeth’s Court & Parliament, c1568–1603',
          prefix: 'KT 1',
          gradient: 'linear-gradient(135deg, #2d0c18, #6b1d2f)',
          border: '#b45309',
          image: '/images/aqa_elizabethan_england/l01_banner_hampton_court.jpg',
          bgPos: 'center 35%',
          enquiry: 'How did Elizabeth I use her court, Privy Council, Parliament, marriage diplomacy, and patronage to maintain authority from 1568 to 1603?',
        },
        {
          id: 'KT2',
          title: 'Part 2: Life in Elizabethan Times',
          prefix: 'KT 2',
          gradient: 'linear-gradient(135deg, #064e3b, #047857)',
          border: '#10b981',
          image: '/images/aqa_elizabethan_england/l05_banner_hardwick_hall.jpg',
          bgPos: 'center 35%',
          enquiry: 'Was Elizabeth’s reign really a ‘Golden Age’ across gentry houses, London theatres, rising poverty, the 1601 Poor Law, and ocean voyages?',
        },
        {
          id: 'KT3',
          title: 'Part 3: Troubles at Home & Abroad, c1568–1603',
          prefix: 'KT 3',
          gradient: 'linear-gradient(135deg, #0f172a, #1e3a5f)',
          border: '#3b82f6',
          image: '/images/aqa_elizabethan_england/l12_banner_spanish_armada.jpg',
          bgPos: 'center 35%',
          enquiry: 'How did Elizabeth I survive Catholic and Puritan challenges, Mary Queen of Scots’s conspiracies, and the 1588 Spanish Armada?',
        },
        {
          id: 'KT4',
          title: 'Part 4: Historic Environment Rotating Sites (2027 · 2028 · 2029)',
          prefix: 'KT 4',
          gradient: 'linear-gradient(135deg, #78350f, #b45309)',
          border: '#f59e0b',
          image: '/images/aqa_elizabethan_england/he_2028_kenilworth_castle_aerial.jpg',
          bgPos: 'center 40%',
          enquiry: 'Master the 16-mark Question 4 specified site study: 2027 The Spanish Armada, 2028 Kenilworth Castle, and 2029 Lord Burghley’s Almshouses.',
        },
      ];
    } else if (currentUnitId === 'aqa_norman_england') {
      periods = [
        {
          id: 'KT1',
          title: 'Part 1: The Normans: Conquest & Control, c1066–c1100',
          prefix: 'KT 1',
          gradient: 'linear-gradient(135deg, #0f172a, #1e3a8a)',
          border: '#3b82f6',
          image: '/images/aqa_norman_england/l03_cliffords_tower_york.jpg',
          bgPos: 'center 35%',
          enquiry: 'How did William of Normandy claim, win, and hold England from 1066 through castles, Harrying of the North, and William II Rufus to c1100?',
        },
        {
          id: 'KT2',
          title: 'Part 2: Life Under the Normans',
          prefix: 'KT 2',
          gradient: 'linear-gradient(135deg, #78350f, #b45309)',
          border: '#f59e0b',
          image: '/images/aqa_norman_england/l06_great_domesday_book.jpg',
          bgPos: 'center 35%',
          enquiry: 'How did feudalism, trial by battle, Forest laws, the 1086 Domesday Book, rural village continuity, and towns reshape English society?',
        },
        {
          id: 'KT3',
          title: 'Part 3: The Norman Church & Monasticism, c1066–c1100',
          prefix: 'KT 3',
          gradient: 'linear-gradient(135deg, #2d0c18, #6b1d2f)',
          border: '#dc2626',
          image: '/images/aqa_norman_england/l10_durham_cathedral_nave.jpg',
          bgPos: 'center 35%',
          enquiry: 'How did Archbishop Lanfranc, Romanesque cathedrals, Rockingham (1095), Anselm, and Cluniac monasteries transform English religion?',
        },
        {
          id: 'KT4',
          title: 'Part 4: Historic Environment Rotating Sites (2027 · 2028 · 2029)',
          prefix: 'KT 4',
          gradient: 'linear-gradient(135deg, #064e3b, #047857)',
          border: '#10b981',
          image: '/images/aqa_norman_england/he_2028_white_tower_exterior.jpg',
          bgPos: 'center 40%',
          enquiry: 'Master the 16-mark Question 4 specified site study: 2027 Battle of Hastings, 2028 The White Tower, and 2029 Castle Acre Priory.',
        },
      ];
    } else if (currentUnitId === 'cie_20c_core') {
      periods = [
        {
          id: 'KT1',
          title: 'Key Topic 1: Were the peace treaties of 1919–23 fair?',
          prefix: 'KT 1',
          gradient: 'linear-gradient(135deg, #0f766e, #0d9488)',
          border: '#14b8a6',
          image: '/images/aqa_conflict_interwar/l01_banner_big_four_paris_1919.jpg',
          bgPos: 'center 25%',
          enquiry: 'Why did the Big Three compromise at Paris, and could the Treaty of Versailles be justified?',
        },
        {
          id: 'KT2',
          title: 'Key Topic 2: To what extent was the League of Nations a success?',
          prefix: 'KT 2',
          gradient: 'linear-gradient(135deg, #0369a1, #0284c7)',
          border: '#38bdf8',
          image: '/images/aqa_conflict_interwar/l05_banner_league_assembly_geneva_1920.jpg',
          bgPos: 'center 30%',
          enquiry: 'How effective were the League’s 1920s peacekeeping, humanitarian agencies, and 1930s crisis responses?',
        },
        {
          id: 'KT3',
          title: 'Key Topic 3: Why had international peace collapsed by 1939?',
          prefix: 'KT 3',
          gradient: 'linear-gradient(135deg, #92400e, #b45309)',
          border: '#f59e0b',
          image: '/images/aqa_conflict_interwar/l11_banner_munich_conference_1938.jpg',
          bgPos: 'center 25%',
          enquiry: 'How did Hitler’s foreign policy, Appeasement, Munich, and the Nazi–Soviet Pact lead to war in 1939?',
        },
        {
          id: 'KT4',
          title: 'Key Topic 4: Who was to blame for the Cold War?',
          prefix: 'KT 4',
          gradient: 'linear-gradient(135deg, #3730a3, #4338ca)',
          border: '#818cf8',
          image: '/images/aqa_cold_war/l01_banner_yalta_conference_1945.jpg',
          bgPos: 'center 30%',
          enquiry: 'How did wartime alliance turn into rivalry across Yalta, Potsdam, Truman, Marshall, and Berlin?',
        },
        {
          id: 'KT5',
          title: 'Key Topic 5: How effectively did the USA contain the spread of Communism?',
          prefix: 'KT 5',
          gradient: 'linear-gradient(135deg, #1e3a8a, #1d4ed8)',
          border: '#60a5fa',
          image: '/images/aqa_cold_war/l10_banner_excomm_1962.jpg',
          bgPos: 'center 30%',
          enquiry: 'Compare US containment outcomes across the Korean War, Cuban Missile Crisis, and Vietnam War.',
        },
        {
          id: 'KT6',
          title: 'Key Topic 6: How secure was the USSR’s control over Eastern Europe, 1948–c.1989?',
          prefix: 'KT 6',
          gradient: 'linear-gradient(135deg, #7f1d1d, #b91c1c)',
          border: '#f87171',
          image: '/images/gcse_cold_war/kt3/cw_l12_banner_brandenburg_gate_wall_1989.jpg',
          bgPos: 'center 35%',
          enquiry: 'How did Hungary, the Berlin Wall, Prague, Solidarity, and Gorbachev reshape Eastern Europe by 1989?',
        },
      ];
    } else if (currentUnitId === 'igcse_edexcel_germany') {
      periods = [
        { id: 'KT1', title: 'KT1: Establishment of the Weimar Republic (1918–1923)', prefix: 'KT 1', gradient: 'linear-gradient(135deg, #1e3a8a, #1d4ed8)', border: '#60a5fa', image: '/images/aqa_germany/l02_banner_berlin_revolution_1918.jpg', bgPos: 'center 25%', enquiry: 'Revolution, Armistice, Constitution, Versailles, uprisings, Ruhr crisis, and hyperinflation.' },
        { id: 'KT2', title: 'KT2: The Recovery of Germany (1924–1929)', prefix: 'KT 2', gradient: 'linear-gradient(135deg, #0f766e, #0d9488)', border: '#14b8a6', image: '/images/aqa_germany/l04_banner_locarno_treaties_1925.jpg', bgPos: 'center 30%', enquiry: 'Dawes Plan, Young Plan, Locarno Pact, League entry, and Weimar culture.' },
        { id: 'KT3', title: 'KT3: Rise of Hitler & the Nazis to January 1933', prefix: 'KT 3', gradient: 'linear-gradient(135deg, #92400e, #b45309)', border: '#f59e0b', image: '/images/aqa_germany/l05_banner_berlin_bank_run_1931.jpg', bgPos: 'center 30%', enquiry: 'Early NSDAP, 25-Point Programme, Munich Putsch, Great Depression, and Chancellor 1933.' },
        { id: 'KT4', title: 'KT4: Nazi Germany (1933–1939)', prefix: 'KT 4', gradient: 'linear-gradient(135deg, #7f1d1d, #991b1b)', border: '#ef4444', image: '/images/aqa_germany/l08_banner_reichstag_fire_chamber_1933.jpg', bgPos: 'center 35%', enquiry: 'Dictatorship, police state, propaganda, churches, society, Nuremberg Laws, and Kristallnacht.' },
        { id: 'KT5', title: 'KT5: Germany & Occupied Territories in WWII (1939–1945)', prefix: 'KT 5', gradient: 'linear-gradient(135deg, #0f172a, #334155)', border: '#94a3b8', image: '/images/aqa_germany/l09_b5_allied_bombing_dresden_1945.jpg', bgPos: 'center 40%', enquiry: 'Rationing, bombing, Total War, White Rose, Edelweiss Pirates, July Plot, forced labour, and Final Solution.' },
      ];
    } else if (currentUnitId === 'igcse_edexcel_cold_war') {
      periods = [
        { id: 'KT1', title: 'KT1: Reasons for the Cold War (1943–1945)', prefix: 'KT 1', gradient: 'linear-gradient(135deg, #1e3a8a, #1d4ed8)', border: '#60a5fa', image: '/images/upgraded/ks3-modern/cw_l1_banner_elbe_day_torgau_1945.jpg', bgPos: 'center 25%', enquiry: 'Ideology, Tehran, Yalta, Potsdam, and rival aims of Truman and Stalin.' },
        { id: 'KT2', title: 'KT2: Early Developments in the Cold War (1945–1949)', prefix: 'KT 2', gradient: 'linear-gradient(135deg, #0f766e, #0d9488)', border: '#14b8a6', image: '/images/aqa_cold_war/l04_banner_berlin_airlift_tempelhof_1948.jpg', bgPos: 'center 30%', enquiry: 'Soviet satellite states, Iron Curtain, Truman Doctrine, Marshall Plan, Berlin Airlift, and NATO.' },
        { id: 'KT3', title: 'KT3: The Cold War in the 1950s (1949–1958)', prefix: 'KT 3', gradient: 'linear-gradient(135deg, #92400e, #b45309)', border: '#f59e0b', image: '/images/upgraded/gcse-cw-cme/cw_l4_budapest_kossuth_square_1956.jpg', bgPos: 'center 30%', enquiry: 'Nuclear arms race, Khrushchev’s peaceful coexistence, Warsaw Pact, and Hungarian Uprising.' },
        { id: 'KT4', title: 'KT4: Three Crises: Berlin, Cuba & Czechoslovakia (1958–1968)', prefix: 'KT 4', gradient: 'linear-gradient(135deg, #7f1d1d, #991b1b)', border: '#ef4444', image: '/images/upgraded/gcse-cw-cme/cw_l6_excomm_cabinet_room_oct_1962.jpg', bgPos: 'center 35%', enquiry: 'Berlin Wall (1961), Cuban Missile Crisis (1962), Prague Spring (1968), and Brezhnev Doctrine.' },
        { id: 'KT5', title: 'KT5: The Thaw & Moves Towards Détente (1963–1972)', prefix: 'KT 5', gradient: 'linear-gradient(135deg, #0f172a, #334155)', border: '#94a3b8', image: '/images/aqa_cold_war/l12_banner_nixon_brezhnev_salt1_1972.jpg', bgPos: 'center 30%', enquiry: 'Hotline, Test Ban Treaty, Non-Proliferation Treaty, Nixon in China, and SALT 1 (1972).' },
      ];
    } else if (currentUnitId === 'igcse_edexcel_ussr') {
      periods = [
        { id: 'KT1', title: 'KT1: The leadership struggle, 1924–29', prefix: 'KT 1', gradient: 'linear-gradient(135deg, #1e3a8a, #1d4ed8)', border: '#60a5fa', image: '/images/russia_soviet_union/cover_kt3_stalin_dictatorship.jpg', bgPos: 'center 25%', enquiry: 'Lenin’s death, Trotsky, Kamenev, Zinoviev, Bukharin, and Stalin’s victory by 1929.' },
        { id: 'KT2', title: 'KT2: Five-Year Plans and collectivisation', prefix: 'KT 2', gradient: 'linear-gradient(135deg, #92400e, #b45309)', border: '#f59e0b', image: '/images/russia_soviet_union/cover_kt4_economy_society.jpg', bgPos: 'center 30%', enquiry: 'Collectivisation, kulaks, Kolkhoz, Great Famine, Gosplan, and Stakhanovites.' },
        { id: 'KT3', title: 'KT3: Purges, show trials, and cult of Stalin', prefix: 'KT 3', gradient: 'linear-gradient(135deg, #7f1d1d, #991b1b)', border: '#ef4444', image: '/images/interwar_ww2/l01_b3_cult_of_stalin_parade.jpg', bgPos: 'center 30%', enquiry: 'Kirov murder, Great Purges, Show Trials, NKVD, Gulags, and rewriting history.' },
        { id: 'KT4', title: 'KT4: Life in the Soviet Union, 1924–41', prefix: 'KT 4', gradient: 'linear-gradient(135deg, #0f766e, #0d9488)', border: '#14b8a6', image: '/images/cold_war/soviet_consumer_goods_shortage_shoes.jpg', bgPos: 'center 30%', enquiry: 'Towns vs countryside, education, youth, women, religion, and ethnic minorities.' },
        { id: 'KT5', title: 'KT5: The Second World War and after, 1941–53', prefix: 'KT 5', gradient: 'linear-gradient(135deg, #0f172a, #334155)', border: '#94a3b8', image: '/images/interwar_ww2/l04_banner_stalingrad_ruins_1942.jpg', bgPos: 'center 25%', enquiry: 'Barbarossa, Stalingrad, total war, reconstruction, 1949 A-bomb, and Stalin’s death.' },
      ];
    } else if (currentUnitId === 'igcse_edexcel_usa') {
      periods = [
        { id: 'KT1', title: 'KT1: The Roaring Twenties', prefix: 'KT 1', gradient: 'linear-gradient(135deg, #92400e, #b45309)', border: '#f59e0b', image: '/images/aqa_america_opportunity/l01_banner_ford_assembly_line.jpg', bgPos: 'center 30%', enquiry: 'Mass production, car industry, credit, consumer boom, women, flappers, and cinema.' },
        { id: 'KT2', title: 'KT2: Increased social tensions in the 1920s', prefix: 'KT 2', gradient: 'linear-gradient(135deg, #7f1d1d, #991b1b)', border: '#ef4444', image: '/images/aqa_america_opportunity/l03_banner_pouring_liquor_prohibition.jpg', bgPos: 'center 30%', enquiry: 'Farmers, Black Americans, Red Scare, KKK, immigration quotas, Prohibition, and crime.' },
        { id: 'KT3', title: 'KT3: The USA in Depression, 1929–33', prefix: 'KT 3', gradient: 'linear-gradient(135deg, #0f172a, #334155)', border: '#94a3b8', image: '/images/aqa_america_opportunity/l05_banner_wall_street_crash_1929.jpg', bgPos: 'center 25%', enquiry: 'Wall Street Crash, unemployment, Hoovervilles, Bonus Marchers, and 1932 election.' },
        { id: 'KT4', title: 'KT4: Roosevelt and the New Deal, 1933–41', prefix: 'KT 4', gradient: 'linear-gradient(135deg, #0f766e, #0d9488)', border: '#14b8a6', image: '/images/aqa_america_opportunity/l06_banner_fdr_inauguration_1933.jpg', bgPos: 'center 25%', enquiry: 'Hundred Days, AAA, CCC, NRA, TVA, WPA, Social Security Act, and recovery.' },
        { id: 'KT5', title: 'KT5: Opposition to the New Deal', prefix: 'KT 5', gradient: 'linear-gradient(135deg, #1e3a8a, #1d4ed8)', border: '#60a5fa', image: '/images/aqa_america_opportunity/l07_b5_supreme_court_1937.jpg', bgPos: 'center 35%', enquiry: 'Supreme Court, Liberty League, Huey Long, Father Coughlin, and Francis Townsend.' },
      ];
    } else if (currentUnitId === 'igcse_edexcel_medicine') {
      periods = [
        { id: 'KT1', title: 'KT1: Progress in the mid-nineteenth century', prefix: 'KT 1', gradient: 'linear-gradient(135deg, #1e3a8a, #1d4ed8)', border: '#60a5fa', image: '/images/edexcel_medicine/kt3/med_kt3_l3_banner_nightingale_scutari_arrival.jpg', bgPos: 'center 25%', enquiry: 'Miasma, chloroform (Simpson), Nightingale, Chadwick, 1848 Act, and John Snow.' },
        { id: 'KT2', title: 'KT2: Discovery and development, 1860–75', prefix: 'KT 2', gradient: 'linear-gradient(135deg, #065f46, #047857)', border: '#34d399', image: '/images/edexcel_medicine/kt3/med_kt3_l1_banner_pasteur_lab.jpg', bgPos: 'center 25%', enquiry: 'Pasteur’s Germ Theory, Koch’s bacteriology, and Lister’s carbolic acid.' },
        { id: 'KT3', title: 'KT3: Accelerating change, 1875–1905', prefix: 'KT 3', gradient: 'linear-gradient(135deg, #92400e, #b45309)', border: '#f59e0b', image: '/images/aqa_health_people/l12_banner_thames_embankment_sewer.jpg', bgPos: 'center 30%', enquiry: 'Vaccines, Paul Ehrlich, magic bullets, 1875 Public Health Act, and slum clearance.' },
        { id: 'KT4', title: 'KT4: Government action and war, 1905–20', prefix: 'KT 4', gradient: 'linear-gradient(135deg, #7f1d1d, #991b1b)', border: '#ef4444', image: '/images/edexcel_medicine/kt5/med_kt5_l55_banner_ccs_operating_theatre_l0030464.jpg', bgPos: 'center 25%', enquiry: 'Liberal reforms (1906–14), X-rays, blood banks, Thomas splint, and plastic surgery.' },
        { id: 'KT5', title: 'KT5: Advances in medicine, surgery, and public health, 1920–48', prefix: 'KT 5', gradient: 'linear-gradient(135deg, #0f172a, #334155)', border: '#94a3b8', image: '/images/med_banner_kt4_4_penicillin_mass_prod.jpg', bgPos: 'center 30%', enquiry: 'Penicillin (Fleming, Florey, Chain), WWII factories, immunisation, and the 1948 NHS.' },
      ];
    } else if (currentUnitId === 'igcse_edexcel_ww1') {
      periods = [
        { id: 'KT1', title: 'KT1: The alliance system and international rivalry, 1905–14', prefix: 'KT 1', gradient: 'linear-gradient(135deg, #1e3a8a, #1d4ed8)', border: '#60a5fa', image: '/images/aqa_conflict_ww1/l01_banner_triple_entente_1914.jpg', bgPos: 'center 25%', enquiry: 'Triple Alliance, Triple Entente, imperial rivalry, and Dreadnought naval race.' },
        { id: 'KT2', title: 'KT2: The growth of tension in Europe, 1905–14', prefix: 'KT 2', gradient: 'linear-gradient(135deg, #92400e, #b45309)', border: '#f59e0b', image: '/images/aqa_conflict_ww1/l03_banner_algeciras_1906.jpg', bgPos: 'center 25%', enquiry: 'Moroccan crises, Bosnian crisis, Balkan Wars, and Sarajevo assassination.' },
        { id: 'KT3', title: 'KT3: The Schlieffen Plan and outbreak of war', prefix: 'KT 3', gradient: 'linear-gradient(135deg, #7f1d1d, #991b1b)', border: '#ef4444', image: '/images/aqa_conflict_ww1/l05_banner_battle_marne_1914.jpg', bgPos: 'center 30%', enquiry: 'Schlieffen Plan, Belgian resistance, Battle of the Marne, and trench stalemate.' },
        { id: 'KT4', title: 'KT4: The course of the war on land and sea', prefix: 'KT 4', gradient: 'linear-gradient(135deg, #0f766e, #0d9488)', border: '#14b8a6', image: '/images/aqa_conflict_ww1/l07_banner_somme_ginchy_1916.jpg', bgPos: 'center 25%', enquiry: 'Trenches, weapons, Verdun, Somme, Passchendaele, Jutland, U-boats, and convoys.' },
        { id: 'KT5', title: 'KT5: The defeat of Germany', prefix: 'KT 5', gradient: 'linear-gradient(135deg, #0f172a, #334155)', border: '#94a3b8', image: '/images/aqa_conflict_ww1/l12_banner_kiel_mutiny_1918.jpg', bgPos: 'center 25%', enquiry: 'Home front, Russian exit, US entry, Spring Offensive, Hundred Days, and Armistice.' },
      ];
    } else if (currentUnitId === 'cie_germany') {
      periods = [
        {
          id: 'KT1',
          title: 'Focus 1: Was the Weimar Republic doomed from the start? (1918–1929)',
          prefix: 'KT 1',
          gradient: 'linear-gradient(135deg, #0f766e, #0d9488)',
          border: '#14b8a6',
          image: '/images/aqa_germany/l02_banner_berlin_revolution_1918.jpg',
          bgPos: 'center 25%',
          enquiry: 'From defeat, constitution, Versailles, and hyperinflation to Stresemann’s recovery and Golden Twenties.',
        },
        {
          id: 'KT2',
          title: 'Focus 2: Why was Hitler able to dominate Germany by 1934?',
          prefix: 'KT 2',
          gradient: 'linear-gradient(135deg, #92400e, #b45309)',
          border: '#f59e0b',
          image: '/images/aqa_germany/l08_banner_reichstag_fire_chamber_1933.jpg',
          bgPos: 'center 35%',
          enquiry: 'Early NSDAP, Munich Putsch, Great Depression, backstairs intrigue, Enabling Act, and Night of the Long Knives.',
        },
        {
          id: 'KT3',
          title: 'Focus 3: How effectively did the Nazis control Germany, 1933–45?',
          prefix: 'KT 3',
          gradient: 'linear-gradient(135deg, #7f1d1d, #991b1b)',
          border: '#ef4444',
          image: '/images/aqa_germany/l11_banner_aachen_synagogue_1938.jpg',
          bgPos: 'center 30%',
          enquiry: 'SS, Gestapo, courts, churches, propaganda, escalating antisemitism, the Holocaust, and resistance.',
        },
        {
          id: 'KT4',
          title: 'Focus 4: What was it like to live in Nazi Germany? (1933–1945)',
          prefix: 'KT 4',
          gradient: 'linear-gradient(135deg, #1e293b, #4338ca)',
          border: '#818cf8',
          image: '/images/aqa_germany/l09_b5_allied_bombing_dresden_1945.jpg',
          bgPos: 'center 40%',
          enquiry: 'Hitler Youth, education, women, workers, living standards, Total War, bombing, and collapse in May 1945.',
        },
      ];
    } else if (currentUnitId === 'cie_russia') {
      periods = [
        {
          id: 'KT1',
          title: 'Focus 1: Why did the Tsarist regime collapse in 1917? (1905–1917)',
          prefix: 'KT 1',
          gradient: 'linear-gradient(135deg, #1e1b4b, #1e3a8a)',
          border: '#60a5fa',
          image: '/images/russia_soviet_union/cover_kt1_1917_revolution.jpg',
          bgPos: 'center 25%',
          enquiry: 'Autocracy, 1905 Revolution, Stolypin’s reforms, First World War, Rasputin, and abdication of Nicholas II.',
        },
        {
          id: 'KT2',
          title: 'Focus 2: How did the Bolsheviks gain and consolidate power? (1917–1924)',
          prefix: 'KT 2',
          gradient: 'linear-gradient(135deg, #7f1d1d, #b91c1c)',
          border: '#f87171',
          image: '/images/russia_soviet_union/cover_kt2_bolsheviks_1917_24.jpg',
          bgPos: 'center 25%',
          enquiry: 'Dual Power, April Theses, November 1917, Brest-Litovsk, Civil War, War Communism, Kronstadt, and NEP.',
        },
        {
          id: 'KT3',
          title: 'Focus 3: How did Stalin gain and hold on to power? (1924–1941)',
          prefix: 'KT 3',
          gradient: 'linear-gradient(135deg, #450a0a, #991b1b)',
          border: '#ef4444',
          image: '/images/russia_soviet_union/cover_kt3_stalin_dictatorship.jpg',
          bgPos: 'center 25%',
          enquiry: 'Succession struggle, Great Purges, Moscow Show Trials, NKVD terror, Gulags, cult, and 1936 Constitution.',
        },
        {
          id: 'KT4',
          title: 'Focus 4: What was the impact of Stalin’s economic policies? (1928–1941)',
          prefix: 'KT 4',
          gradient: 'linear-gradient(135deg, #78350f, #b45309)',
          border: '#fbbf24',
          image: '/images/russia_soviet_union/cover_kt4_economy_society.jpg',
          bgPos: 'center 30%',
          enquiry: 'Collectivisation, Holodomor famine, Five-Year Plans, Magnitogorsk, Moscow Metro, women, and minorities.',
        },
      ];
    } else if (currentUnitId === 'cie_ww1') {
      periods = [
        {
          id: 'KT1',
          title: 'Focus 1: Why did the war on the Western Front become stalemated? (1914–1917)',
          prefix: 'KT 1',
          gradient: 'linear-gradient(135deg, #450a0a, #7f1d1d)',
          border: '#fca5a5',
          image: '/images/aqa_conflict_ww1/l07_banner_somme_ginchy_1916.jpg',
          bgPos: 'center 35%',
          enquiry: 'Schlieffen Plan, Marne, trench warfare, weapons, Verdun, Somme, and Passchendaele.',
        },
        {
          id: 'KT2',
          title: 'Focus 2: How important were the other fronts & global war? (1914–1918)',
          prefix: 'KT 2',
          gradient: 'linear-gradient(135deg, #134e4a, #0f766e)',
          border: '#5eead4',
          image: '/images/aqa_conflict_ww1/l08_banner_anzac_cove_1915.jpg',
          bgPos: 'center 35%',
          enquiry: 'Eastern Front, Brest-Litovsk, Gallipoli, Middle East, imperial troops, Jutland, and convoys.',
        },
        {
          id: 'KT3',
          title: 'Focus 3: How important were the home fronts? (1914–1918)',
          prefix: 'KT 3',
          gradient: 'linear-gradient(135deg, #78350f, #b45309)',
          border: '#fbbf24',
          image: '/images/great_war_part2/gw2_l4_b1_ministry_of_munitions_shells_q30013.jpg',
          bgPos: 'center 30%',
          enquiry: 'DORA, conscription, women’s war work, Turnip Winter, propaganda, and conscientious objectors.',
        },
        {
          id: 'KT4',
          title: 'Focus 4: Why did Germany ask for an armistice in 1918? (1917–1918)',
          prefix: 'KT 4',
          gradient: 'linear-gradient(135deg, #0f172a, #1e3a8a)',
          border: '#93c5fd',
          image: '/images/aqa_conflict_ww1/l12_b5_compiegne_armistice_1918.jpg',
          bgPos: 'center 30%',
          enquiry: 'US entry, Zimmermann Telegram, Spring Offensive, Hundred Days, Kiel Mutiny, and 11 Nov Armistice.',
        },
      ];
    } else if (currentUnitId === 'cie_usa') {
      periods = [
        {
          id: 'KT1',
          title: 'Focus 1: How far did the US economy boom in the 1920s? (1919–1929)',
          prefix: 'KT 1',
          gradient: 'linear-gradient(135deg, #134e4a, #0f766e)',
          border: '#5eead4',
          image: '/images/aqa_america_opportunity/l01_banner_ford_assembly_line.jpg',
          bgPos: 'center 30%',
          enquiry: 'Republican laissez-faire, tariffs, hire purchase, Henry Ford’s Model T assembly line, and who missed out.',
        },
        {
          id: 'KT2',
          title: 'Focus 2: How far did US society change in the 1920s? (1919–1929)',
          prefix: 'KT 2',
          gradient: 'linear-gradient(135deg, #78350f, #b45309)',
          border: '#fbbf24',
          image: '/images/aqa_america_opportunity/l03_banner_pouring_liquor_prohibition.jpg',
          bgPos: 'center 25%',
          enquiry: 'Jazz Age, cinema, flappers, Prohibition, Al Capone, Red Scare, quotas, KKK revival, and 1925 Monkey Trial.',
        },
        {
          id: 'KT3',
          title: 'Focus 3: What were the causes and consequences of the Wall Street Crash? (1929–1933)',
          prefix: 'KT 3',
          gradient: 'linear-gradient(135deg, #7f1d1d, #991b1b)',
          border: '#f87171',
          image: '/images/aqa_america_opportunity/l05_banner_wall_street_crash_1929.jpg',
          bgPos: 'center 30%',
          enquiry: 'Black Tuesday, bank collapses, Hoovervilles, Dust Bowl, Okie migration, Bonus Army, and FDR’s 1932 landslide.',
        },
        {
          id: 'KT4',
          title: 'Focus 4: How successful was the New Deal? (1933–1941)',
          prefix: 'KT 4',
          gradient: 'linear-gradient(135deg, #1e3a8a, #1d4ed8)',
          border: '#60a5fa',
          image: '/images/aqa_america_opportunity/l06_banner_fdr_inauguration_1933.jpg',
          bgPos: 'center 25%',
          enquiry: 'Hundred Days, fireside chats, Alphabet Agencies, Second New Deal, Court clash, social groups, and Lend-Lease.',
        },
      ];
    }

    periods.forEach((p) => {
      lessonsHTML += `
        <div class="premium-banner" id="kt-section-${p.id}">
          <div class="premium-banner-bg" style="background-image: url('${p.image}'); background-position: ${p.bgPos || 'center'};"></div>
          <div class="premium-banner-overlay-1"></div>
          <div class="premium-banner-overlay-2" style="background: ${p.gradient};"></div>
          <div class="premium-banner-glow" style="background: radial-gradient(circle, ${p.border} 0%, transparent 70%);"></div>
          <div class="premium-banner-content" style="border-left: 5px solid ${p.border}; flex: 1; min-width: 240px;">
            <h3 class="premium-banner-title">${p.title}</h3>
            <p class="premium-banner-enquiry">${p.enquiry}</p>
          </div>
        </div>
      `;

      const matchedLessons = [];
      unitData.lessons.forEach((lesson, index) => {
        const ktNormalized = lesson.key_topic
          ? String(lesson.key_topic).toUpperCase().replace(/\s+/g, '')
          : '';
        let isMatch =
          (lesson.id && lesson.id.startsWith(p.prefix)) ||
          (lesson.title && lesson.title.startsWith(p.prefix)) ||
          (lesson.key_topic &&
            (ktNormalized === p.id ||
              ktNormalized.startsWith(`${p.id}.`) ||
              ktNormalized.startsWith(`${p.id}:`) ||
              ktNormalized.includes(`(${p.id})`))) ||
          (lesson.id && p.id && lesson.id.startsWith(`lesson_${p.id.replace('KT', '')}_`));

        if (!isMatch && currentUnitId === 'cme_new') {
          if (p.id === 'KT1') {
            isMatch =
              (lesson.title && /KT\s*1\b/i.test(lesson.title)) ||
              (lesson.id &&
                (lesson.id.startsWith('lesson_1_') ||
                  ['lesson_0', 'lesson_1', 'lesson_2', 'lesson_3'].includes(lesson.id))) ||
              index < 4;
          } else if (p.id === 'KT2') {
            isMatch =
              (lesson.title && /KT\s*2\b/i.test(lesson.title)) ||
              (lesson.id &&
                (lesson.id.startsWith('lesson_2_') ||
                  [
                    'lesson_4',
                    'lesson_5',
                    'lesson_6',
                    'lesson_7',
                    'lesson_8',
                  ].includes(lesson.id))) ||
              (index >= 4 && index < 9);
          } else if (p.id === 'KT3') {
            isMatch =
              (lesson.title && /KT\s*3\b/i.test(lesson.title)) ||
              (lesson.id &&
                (lesson.id.startsWith('lesson_3_') ||
                  ['lesson_9', 'lesson_10', 'lesson_11'].includes(lesson.id))) ||
              index >= 9;
          }
        }

        if (isMatch) {
          matchedLessons.push({ lesson, index });
        }
      });

      lessonsHTML += `<div class="compact-lessons-grid" data-count="${matchedLessons.length}">`;

      const foundAny = matchedLessons.length > 0;
      matchedLessons.forEach(({ lesson, index }) => {
          let displayTitle = (lesson.title || '')
            .replace(/^(?:Enquiry|Lesson)\s*\d+:\s*/i, '')
            .trim();
          let shortCode = `Lesson ${index + 1}`;
          let overlayBadge = `LESSON ${index + 1}`;
          const ktMatch = displayTitle.match(/^(KT\s*\d+\.\d+)\s*(?:Enquiry)?:\s*(.*)$/i);
          if (ktMatch) {
            if (currentUnitId === 'cme_new' || lesson.id === 'lesson_0' || ktMatch[1] === 'KT 1.0') {
              if (index === 0 || lesson.id === 'lesson_0' || ktMatch[1] === 'KT 1.0') {
                shortCode = `${ktMatch[1]} • Intro`;
                overlayBadge = `INTRO • ${ktMatch[1]}`;
              } else {
                shortCode = `${ktMatch[1]} • Lesson ${index}`;
                overlayBadge = `LESSON ${index}`;
              }
            } else {
              shortCode = `${ktMatch[1]} • Lesson ${index + 1}`;
              overlayBadge = `LESSON ${index + 1}`;
            }
            displayTitle = ktMatch[2].trim();
          } else if (currentUnitId === 'cme_new' && (index === 0 || lesson.id === 'lesson_0')) {
            shortCode = `Intro Lesson`;
            overlayBadge = `INTRO`;
          } else if (lesson.key_topic && /^KT\s*\d+\.\d+/i.test(String(lesson.key_topic).trim())) {
            shortCode = `${String(lesson.key_topic).trim()} • Lesson ${index + 1}`;
          }

          const topMediaHTML = renderLessonCardMediaHTML(lesson, currentUnitId, overlayBadge, p.border || '#1e3a8a');

          const displayEnquiry = getLessonEnquiryQuestion(lesson);

          lessonsHTML += `
            <div class="homepage-lesson-card" data-action="view-lesson-detail" data-index="${index}" style="--card-accent: ${p.border || '#2563eb'};">
              <div class="homepage-lesson-card-layout">
              ${topMediaHTML}
              <div class="homepage-lesson-card-body">
                <div>
                  <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; margin-bottom: 5px; gap: 4px 6px;">
                    <span style="font-size: 0.68rem; font-weight: 700; color: ${p.border === '#3b82f6' ? '#1d4ed8' : p.border === '#65a30d' ? '#3f6212' : p.border || '#1d4ed8'}; text-transform: uppercase; letter-spacing: 0.04em; white-space: nowrap; flex-shrink: 0;">
                      ${shortCode}
                    </span>
                    <span style="display: inline-flex; align-items: center; gap: 5px; flex-wrap: wrap; justify-content: flex-end;">
                    ${renderCardStatusBadge(lesson, index)}
                    ${(() => {
                      const cnt = typeof window !== 'undefined' && window.getLessonInfographicCount ? window.getLessonInfographicCount(currentUnitId, lesson.id || index) : 0;
                      if (!cnt || cnt === 0) return '';
                      const items = typeof window !== 'undefined' && window.getLessonInfographicsSync ? window.getLessonInfographicsSync(currentUnitId, lesson.id || index) : [];
                      const posterItems = Array.isArray(items) ? items.filter(it => it && it.image && it.image.trim().length > 0) : [];
                      const isKs2Card = currentUnitId === 'ks2_ww2' || String(currentUnitId || '').startsWith('ks2');
                      if (posterItems.length > 0) {
                        const label = isKs2Card
                          ? (posterItems.length > 1 ? `Storytime Cinema (${posterItems.length})` : 'Storytime Cinema')
                          : (posterItems.length > 1 ? `2-Min Stories (${posterItems.length})` : '2-Min Story');
                        return `<button type="button" class="btn-card-infographic-pill" onclick="event.stopPropagation(); if(window.openLessonInfographicModal){window.openLessonInfographicModal('${lesson.id || index}', '${currentUnitId}');}" title="Open Lesson ${isKs2Card ? 'Storytime Cinema' : '2-Min Story'}" style="padding: 2px 6px; font-size: 0.66rem; font-weight: 700; background: #e0f2fe; color: #0284c7; border: 1px solid #bae6fd; border-radius: 4px; display: inline-flex; align-items: center; gap: 3px; cursor: pointer;"><i class="fa-solid fa-image" style="font-size: 0.65rem;"></i> <span>${label}</span></button>`;
                      }
                      const storyItems = Array.isArray(items) ? items.filter(it => it && it.type === 'visual_story_sheet' && it.interactiveUrl) : [];
                      if (storyItems.length > 0) {
                        return `<button type="button" class="btn-card-infographic-pill" onclick="event.stopPropagation(); if(window.openLessonInfographicModal){window.openLessonInfographicModal('${lesson.id || index}', '${currentUnitId}', { initialMode: 'interactive' });}" title="Open ${isKs2Card ? 'Storytime Cinema' : '2-Min Story'} with Studio Voice" style="padding: 2px 6px; font-size: 0.66rem; font-weight: 700; background: #fef3c7; color: #b45309; border: 1px solid #fde68a; border-radius: 4px; display: inline-flex; align-items: center; gap: 3px; cursor: pointer;"><i class="fa-solid fa-diagram-project" style="font-size: 0.63rem; color: #d97706;"></i> <span>${isKs2Card ? 'Storytime Cinema' : '2-Min Story'}</span></button>`;
                      }
                      if (isKs2Card && items && items.some(it => it.interactiveUrl)) {
                        return `<button type="button" class="btn-card-infographic-pill" onclick="event.stopPropagation(); if(window.openLessonInfographicModal){window.openLessonInfographicModal('${lesson.id || index}', '${currentUnitId}', { initialMode: 'interactive' });}" title="Open Storytime Cinema" style="padding: 2px 6px; font-size: 0.66rem; font-weight: 700; background: #fef3c7; color: #b45309; border: 1px solid #fde68a; border-radius: 4px; display: inline-flex; align-items: center; gap: 3px; cursor: pointer;"><i class="fa-solid fa-wand-magic-sparkles" style="font-size: 0.65rem; color: #d97706;"></i> <span>Storytime Cinema</span></button>`;
                      }
                      return '';
                    })()}
                    ${typeof window !== 'undefined' && window.hasRapidMapUnit && window.hasRapidMapUnit(currentUnitId)
                      ? `<button type="button" class="btn-card-rapid-map-pill" onclick="event.stopPropagation(); if(window.openRapidMapModal){window.openRapidMapModal('${currentUnitId}', '${lesson.id || index}');}" title="Open 1-Min Recap (3 Key Points + Verdict)" style="padding: 2px 6px; font-size: 0.66rem; font-weight: 700; background: #ecfdf5; color: #047857; border: 1px solid #a7f3d0; border-radius: 4px; display: inline-flex; align-items: center; gap: 3px; cursor: pointer;"><i class="fa-solid fa-bolt" style="font-size: 0.63rem; color: #059669;"></i> <span>1-Min Recap</span></button>`
                      : ''}
                    </span>
                  </div>
                  <h3 style="margin: 0 0 5px 0; color: #0f172a; font-size: 0.96rem; font-weight: 700; line-height: 1.3; font-family: var(--font-display, 'Outfit', 'Inter', sans-serif);">
                    ${displayTitle}
                  </h3>
                  ${
                    displayEnquiry
                      ? `
                    <p class="lesson-enquiry-clamp" style="margin: 0; color: #475569; font-weight: 400; font-size: 0.81rem; line-height: 1.42; font-style: italic;">
                      ${displayEnquiry}
                    </p>
                  `
                      : ''
                  }
                </div>
              </div>
              </div>
            </div>
          `;
      });

      if (!foundAny) {
        lessonsHTML += `<p style="color: #64748b; font-style: italic; margin-left: 10px;">No lessons found for this period.</p>`;
      }
      lessonsHTML += '</div>';
    });
  } else {
    const isKs2UnitCards =
      unitData?.id === 'ks2_ww2' ||
      currentUnitId === 'ks2_ww2' ||
      Boolean(unitData?.is_ks2) ||
      Boolean(currentUnitData && currentUnitData.id === 'ks2_ww2');
    const totalLessonsCount = Array.isArray(unitData.lessons) ? unitData.lessons.length : 0;
    lessonsHTML +=
      `<h2 style="font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); font-size: 1.3rem; color: #0f172a; border-bottom: 2px solid #e2e8f0; padding-bottom: 8px; margin-top: 22px; margin-bottom: 16px;">${isKs2UnitCards ? `Enquiry Lessons (1–${totalLessonsCount || 11})` : `Enquiry Lessons (${totalLessonsCount})`}</h2><div class="compact-lessons-grid" data-count="${totalLessonsCount}" data-layout="flat">`;
    if (unitData.lessons) {
      unitData.lessons.forEach((lesson, index) => {
        const cardBadge = `Lesson ${index + 1}`;
        const overlayBadge = `LESSON ${index + 1}`;

        const topMediaHTML = renderLessonCardMediaHTML(lesson, currentUnitId || unitData?.id || '', overlayBadge, '#1e3a8a');

        const displayTitle = (lesson.title || '')
          .replace(/^(?:Enquiry|Lesson)\s*\d+:\s*/i, '')
          .trim();
        const displayEnquiry = getLessonEnquiryQuestion(lesson);

        lessonsHTML += `
          <div class="homepage-lesson-card" data-action="view-lesson-detail" data-index="${index}" style="--card-accent: #2563eb;">
            <div class="homepage-lesson-card-layout">
            ${topMediaHTML}
            <div class="homepage-lesson-card-body">
              <div>
                <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; margin-bottom: 5px; gap: 4px 6px;">
                  <span style="font-size: 0.68rem; font-weight: 700; color: #2563eb; text-transform: uppercase; letter-spacing: 0.04em; white-space: nowrap; flex-shrink: 0;">
                    ${cardBadge}
                  </span>
                  <span style="display: inline-flex; align-items: center; gap: 5px; flex-wrap: wrap; justify-content: flex-end;">
                  ${renderCardStatusBadge(lesson, index)}
                  ${(() => {
                    const cnt = typeof window !== 'undefined' && window.getLessonInfographicCount ? window.getLessonInfographicCount(currentUnitId, lesson.id || index) : 0;
                    if (!cnt || cnt === 0) return '';
                    const items = typeof window !== 'undefined' && window.getLessonInfographicsSync ? window.getLessonInfographicsSync(currentUnitId, lesson.id || index) : [];
                    const posterItems = Array.isArray(items) ? items.filter(it => it && it.image && it.image.trim().length > 0) : [];
                    if (posterItems.length > 0) {
                      const label = isKs2UnitCards
                        ? (posterItems.length > 1 ? `Storytime Cinema (${posterItems.length})` : 'Storytime Cinema')
                        : (posterItems.length > 1 ? `2-Min Stories (${posterItems.length})` : '2-Min Story');
                      return `<button type="button" class="btn-card-infographic-pill" onclick="event.stopPropagation(); if(window.openLessonInfographicModal){window.openLessonInfographicModal('${lesson.id || index}', '${currentUnitId}');}" title="Open Lesson ${isKs2UnitCards ? 'Storytime Cinema' : '2-Min Story'}" style="padding: 2px 6px; font-size: 0.66rem; font-weight: 700; background: #e0f2fe; color: #0284c7; border: 1px solid #bae6fd; border-radius: 4px; display: inline-flex; align-items: center; gap: 3px; cursor: pointer;"><i class="fa-solid fa-image" style="font-size: 0.65rem;"></i> <span>${label}</span></button>`;
                    }
                    const storyItems = Array.isArray(items) ? items.filter(it => it && it.type === 'visual_story_sheet' && it.interactiveUrl) : [];
                    if (storyItems.length > 0) {
                      return `<button type="button" class="btn-card-infographic-pill" onclick="event.stopPropagation(); if(window.openLessonInfographicModal){window.openLessonInfographicModal('${lesson.id || index}', '${currentUnitId}', { initialMode: 'interactive' });}" title="Open ${isKs2UnitCards ? 'Storytime Cinema' : '2-Min Story'} with Studio Voice" style="padding: 2px 6px; font-size: 0.66rem; font-weight: 700; background: #fef3c7; color: #b45309; border: 1px solid #fde68a; border-radius: 4px; display: inline-flex; align-items: center; gap: 3px; cursor: pointer;"><i class="fa-solid fa-diagram-project" style="font-size: 0.63rem; color: #d97706;"></i> <span>${isKs2UnitCards ? 'Storytime Cinema' : '2-Min Story'}</span></button>`;
                    }
                    if (isKs2UnitCards && items && items.some(it => it.interactiveUrl)) {
                      return `<button type="button" class="btn-card-infographic-pill" onclick="event.stopPropagation(); if(window.openLessonInfographicModal){window.openLessonInfographicModal('${lesson.id || index}', '${currentUnitId}', { initialMode: 'interactive' });}" title="Open Storytime Cinema" style="padding: 2px 6px; font-size: 0.66rem; font-weight: 700; background: #fef3c7; color: #b45309; border: 1px solid #fde68a; border-radius: 4px; display: inline-flex; align-items: center; gap: 3px; cursor: pointer;"><i class="fa-solid fa-wand-magic-sparkles" style="font-size: 0.65rem; color: #d97706;"></i> <span>Storytime Cinema</span></button>`;
                    }
                    return '';
                  })()}
                  ${typeof window !== 'undefined' && window.hasRapidMapUnit && window.hasRapidMapUnit(currentUnitId)
                    ? `<button type="button" class="btn-card-rapid-map-pill" onclick="event.stopPropagation(); if(window.openRapidMapModal){window.openRapidMapModal('${currentUnitId}', '${lesson.id || index}');}" title="Open 1-Min Recap (3 Key Points + Verdict)" style="padding: 2px 6px; font-size: 0.66rem; font-weight: 700; background: #ecfdf5; color: #047857; border: 1px solid #a7f3d0; border-radius: 4px; display: inline-flex; align-items: center; gap: 3px; cursor: pointer;"><i class="fa-solid fa-bolt" style="font-size: 0.63rem; color: #059669;"></i> <span>1-Min Recap</span></button>`
                    : ''}
                  </span>
                </div>
                <h3 style="margin: 0 0 5px 0; color: #0f172a; font-size: 0.96rem; font-weight: 700; line-height: 1.3; font-family: var(--font-display, 'Outfit', 'Inter', sans-serif);">
                  ${displayTitle}
                </h3>
                ${
                  displayEnquiry
                    ? `
                  <p class="${isKs2UnitCards ? '' : 'lesson-enquiry-clamp'}" style="margin: 0; color: #475569; font-weight: 400; font-size: 0.81rem; line-height: 1.42; font-style: italic;">
                    ${displayEnquiry}
                  </p>
                `
                    : ''
                }
              </div>
            </div>
            </div>
          </div>
        `;
      });
    }
    lessonsHTML += '</div>';
  }

  return lessonsHTML;
}
