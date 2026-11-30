import { appStore } from './store.js';
import { renderKeyTopicLessonsHTML } from '../lesson_cards.js';
import { renderCoverSourcesHTML } from '../cover_sources.js';
import { renderUnitSynopsis } from '../unit_synopses.js';
import { getAssetUrl } from './assets.js';
import { renderHeroCurricularLaunchpad } from './hero_launchpad.js';

export function renderHomepage() {
  const unitData = appStore.state.activeUnitData;
  const activeUnitId =
    window.currentUnitId || appStore.state.currentUnitId || appStore.state.activeUnitData?.id;
  const launchpadHTML = renderHeroCurricularLaunchpad(activeUnitId, appStore.state.activeUnitData);

  let lessonsHTML = renderKeyTopicLessonsHTML(
    unitData,
    activeUnitId,
    window.currentUnitData || unitData,
  );

  let topSectionHTML = '';

  if (appStore.state.activeUnitData.type === 'trip') {
    const coverImage = appStore.state.activeUnitData.cover_image
      ? getAssetUrl(appStore.state.activeUnitData.cover_image)
      : '';

    let prepLessonIndex = -1;
    let prepLesson = null;
    if (appStore.state.activeUnitData.lessons) {
      appStore.state.activeUnitData.lessons.forEach((l, i) => {
        if (l.id === 'day_0') {
          prepLessonIndex = i;
          prepLesson = l;
        }
      });
    }

    topSectionHTML = `
        <div style="display: flex; flex-wrap: wrap; gap: 20px; align-items: stretch;">
          <div style="flex: 1.2; min-width: 300px; padding: 40px;">
            <h1 style="font-family: 'Playfair Display', serif; font-size: 2.8rem; color: #1a237e; margin: 0 0 10px 0; line-height: 1.1;">
              ${appStore.state.activeUnitData.title || 'Featured Battlefield Tour'}
            </h1>
            <h2 style="font-size: 1.3rem; color: #64748b; font-weight: 400; margin: 0 0 30px 0;">
              ${appStore.state.activeUnitData.enquiry_question || appStore.state.activeUnitData.enquiry || 'Join the expedition'}
            </h2>
            
            ${prepLesson
        ? `
            <div style="background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; padding: 25px; margin-top: 20px;">
              <h3 style="margin: 0 0 10px 0; color: #334155; font-size: 1.2rem; display: flex; align-items: center; gap: 8px;">
                <i class="fa-solid fa-suitcase-rolling" style="color: #f59e0b;"></i> Final Preparations
              </h3>
              <p style="margin: 0 0 15px 0; color: #475569; font-size: 0.95rem;">
                ${prepLesson.enquiry || 'What to Pack & Logistics'}
              </p>
              <button class="btn-pedagogy-primary" data-action="render-lesson" data-index="${prepLessonIndex}" style="background: #2563eb; color: white; padding: 10px 20px; border-radius: 6px; font-weight: 600; border: none; cursor: pointer; transition: background 0.2s; box-shadow: 0 4px 6px rgba(37,99,235,0.2);" onmouseover="this.style.background='#1d4ed8'" onmouseout="this.style.background='#2563eb'">
                View Prep Pack
              </button>
            </div>
            `
        : ''
      }

          </div>
          
          <!-- Right Column -->
          <div style="flex: 1; min-width: 300px; padding: 20px;">
             <div style="width: 100%; height: 100%; min-height: 300px; background-image: url('${coverImage}'); background-size: cover; background-position: center; border-radius: 12px; box-shadow: 0 8px 25px rgba(0,0,0,0.15);"></div>
          </div>
        </div>
      `;
  } else {
    let heroImage =
      appStore.state.activeUnitData.homepage_background ||
      (typeof appStore.state.activeUnitData.cover_image === 'string'
        ? appStore.state.activeUnitData.cover_image
        : null);

    let heroImageUrl = '';
    if (heroImage) {
      heroImageUrl = getAssetUrl(heroImage);
    } else if (
      Array.isArray(appStore.state.activeUnitData.cover_image) &&
      appStore.state.activeUnitData.cover_image.length > 0
    ) {
      heroImageUrl = getAssetUrl(appStore.state.activeUnitData.cover_image[0]);
    } else if (
      appStore.state.activeUnitData.cover_sources &&
      appStore.state.activeUnitData.cover_sources.length > 0
    ) {
      heroImageUrl = getAssetUrl(appStore.state.activeUnitData.cover_sources[0].image);
    }

    if (heroImageUrl) {
      const positionFallbacks = {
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
        first_british_empire: 'center 35%',
        eee: 'center 10%',
        crime_punishment: 'center 25%',
        edexcel_medicine: 'center 32%',
        cme_new: 'center 20%',
        great_war_part2: 'center 18%',
        australia: 'center 70%',
        weimar_nazi_germany: 'center 20%',
        usa: 'center 25%',
      };
      const heroBgPos =
        appStore.state.activeUnitData.cover_image_position ||
        positionFallbacks[appStore.state.currentUnitId] ||
        positionFallbacks[appStore.state.activeUnitData.id] ||
        'center';
      const isKs2Hero =
        String(appStore.state.currentUnitId || '').startsWith('ks2_') ||
        String(appStore.state.activeUnitData.id || '').startsWith('ks2_') ||
        appStore.state.activeUnitData.is_ks2;
      const heroOverlay = isKs2Hero
        ? 'linear-gradient(to bottom, rgba(15,23,42,0.46) 0%, rgba(15,23,42,0.58) 60%, rgba(15,23,42,0.82) 100%)'
        : 'linear-gradient(to bottom, rgba(15,23,42,0.85) 0%, rgba(15,23,42,0.7) 60%, rgba(15,23,42,0.9) 100%)';
      const rawUnitCoverCap =
        appStore.state.activeUnitData.cover_caption ||
        appStore.state.activeUnitData.banner_caption ||
        appStore.state.activeUnitData.title ||
        'Historical Unit Cover Artwork';
      const safeUnitCoverCap = String(rawUnitCoverCap)
        .replace(/<[^>]+>/g, ' ')
        .replace(/\*\*([^*]+)\*\*/g, '$1')
        .replace(/\*([^*]+)\*/g, '$1')
        .replace(/\s+/g, ' ')
        .trim()
        .replace(/"/g, '&quot;');
      topSectionHTML = `
          <div class="hero-container" data-action="open-modal" data-src="${heroImageUrl}" data-caption="${safeUnitCoverCap}" data-banner-clue="${safeUnitCoverCap}" style="background: ${heroOverlay}, url('${heroImageUrl}') ${heroBgPos}/cover no-repeat; cursor: zoom-in;">
            <h1 class="hero-title">${appStore.state.activeUnitData.enquiry_question || appStore.state.activeUnitData.enquiry || 'Unit Enquiry'}</h1>
            <h2 class="hero-subtitle">
              ${appStore.state.activeUnitData.title}
            </h2>
            ${launchpadHTML}
            <div class="hero-banner-inspect-wrap no-print">
              <div class="lesson-banner-tooltip hero-unit-tooltip" role="tooltip">${safeUnitCoverCap}</div>
            </div>
            ${appStore.state.activeUnitData.cover_caption ? `<p class="hero-caption">${appStore.state.activeUnitData.cover_caption}</p>` : ''}
          </div>
          ${renderCoverSourcesHTML(appStore.state.activeUnitData, true) ? `<div style="padding: 20px 30px 0 30px; background: white;">${renderCoverSourcesHTML(appStore.state.activeUnitData, true)}</div>` : ''}
        `;
    } else {
      topSectionHTML = `
          <div style="text-align: center; padding-bottom: 50px;">
            <h1 class="enquiry-title" style="font-family: 'Playfair Display', serif; font-size: clamp(1.65rem, 5.2vw, 2.7rem); line-height: 1.25; color: #1a237e; margin-bottom: 12px; hyphens: none; -webkit-hyphens: none; word-break: normal; overflow-wrap: normal; text-wrap: balance;">${appStore.state.activeUnitData.enquiry_question || appStore.state.activeUnitData.enquiry || 'Unit Enquiry'}</h1>
            <h2 style="font-size: clamp(1.05rem, 3.5vw, 1.35rem); color: #475569; font-weight: 500; margin-top: 0; margin-bottom: 24px;">
              ${appStore.state.activeUnitData.title}
            </h2>
            ${launchpadHTML}
            ${renderCoverSourcesHTML(appStore.state.activeUnitData)}
            
            ${appStore.state.activeUnitData.cover_caption ? `<p style="margin-top: 5px; margin-bottom: 20px; font-style: italic; color: #64748b; font-size: 0.95rem; text-align: center; max-width: 800px; margin-left: auto; margin-right: auto;">${appStore.state.activeUnitData.cover_caption}</p>` : ''}
          </div>
        `;
    }
  }

  const isTripUnit =
    appStore.state.activeUnitData.type === 'trip' ||
    window.currentUnitId === 'trip_ypres' ||
    (unitData && unitData.type === 'trip');

  let medicineVisualGuideBannerHTML = '';
  if (window.currentUnitId === 'great_war') {
    medicineVisualGuideBannerHTML = `
      <div class="gw-assessment-hub-card" style="margin: 28px 0 20px 0; background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 60%, #1e293b 100%); border-radius: 14px; padding: 24px 28px; color: #ffffff; box-shadow: 0 10px 30px -5px rgba(30, 58, 138, 0.4); display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 20px; border: 1.5px solid rgba(255,255,255,0.15); position: relative; overflow: hidden;">
        <div style="position: absolute; right: -20px; top: -30px; font-size: 13rem; color: rgba(255, 255, 255, 0.03); pointer-events: none; z-index: 0;">
          <i class="fa-solid fa-graduation-cap"></i>
        </div>
        <div style="flex: 1; min-width: 290px; position: relative; z-index: 1;">
          <div style="display: inline-flex; align-items: center; gap: 8px; background: rgba(59, 130, 246, 0.25); border: 1px solid rgba(147, 197, 253, 0.4); padding: 4px 12px; border-radius: 20px; font-size: 0.75rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 10px; color: #93c5fd;">
            <i class="fa-solid fa-star"></i> Key Stage 3 Formal Assessment &bull; 30 Mins &bull; 12 Marks
          </div>
          <h3 style="margin: 0 0 6px 0; font-family: 'Playfair Display', Georgia, serif; font-size: 1.6rem; font-weight: 800; color: #ffffff; line-height: 1.25;">
            "Why Did War Break Out in 1914?" Masterclass &amp; Scaffolding Hub
          </h3>
          <p style="margin: 0 0 12px 0; color: #cbd5e1; font-size: 0.94rem; line-height: 1.45; max-width: 680px;">
            Targeted PEEL scaffolding for your formal written assessment: 1-page A4 revision notes templates, differentiated sentence frames, model answers, revision gateways to Lessons 1–5, and printed quiz booklet shortcuts.
          </p>
          <div style="display: flex; gap: 8px; flex-wrap: wrap; font-size: 0.76rem;">
            <span style="background: rgba(255,255,255,0.12); padding: 3px 8px; border-radius: 4px; border: 1px solid rgba(255,255,255,0.18);"><i class="fa-regular fa-clock" style="color: #38bdf8;"></i> 30m Assessment</span>
            <span style="background: rgba(255,255,255,0.12); padding: 3px 8px; border-radius: 4px; border: 1px solid rgba(255,255,255,0.18);"><i class="fa-solid fa-file-lines" style="color: #fbbf24;"></i> 1 Side A4 Notes Permitted</span>
            <span style="background: rgba(255,255,255,0.12); padding: 3px 8px; border-radius: 4px; border: 1px solid rgba(255,255,255,0.18);"><i class="fa-solid fa-pen-nib" style="color: #a78bfa;"></i> 3 PEEL Paragraphs</span>
            <span style="background: rgba(255,255,255,0.12); padding: 3px 8px; border-radius: 4px; border: 1px solid rgba(255,255,255,0.18);"><i class="fa-solid fa-book-open" style="color: #34d399;"></i> Quiz Booklet Shortcut (Q1–3)</span>
          </div>
        </div>
        <div style="display: flex; flex-direction: column; gap: 10px; flex-shrink: 0; position: relative; z-index: 1;">
          <button class="btn" onclick="document.querySelectorAll('.lesson-link').forEach(l => l.classList.remove('active')); window.renderLessonByIndex(5); (document.getElementById('content-area') || window).scrollTo({ top: 0, behavior: 'smooth' });" style="background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); color: #ffffff; padding: 12px 22px; border-radius: 8px; font-weight: 700; font-size: 0.95rem; border: none; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 8px; box-shadow: 0 4px 15px rgba(37, 99, 235, 0.4); transition: all 0.2s;" onmouseover="this.style.transform='translateY(-2px)';" onmouseout="this.style.transform='none';">
            <i class="fa-solid fa-rocket"></i> Launch Assessment Masterclass
          </button>
        </div>
      </div>
    `;
  }

  let cmeRevisionGuideBannerHTML = '';
  if (activeUnitId === 'cme_new' || activeUnitId === 'gcse_middle_east_1945_1995') {
    cmeRevisionGuideBannerHTML = `
      <div class="cme-revision-guide-banner" style="margin: 24px 0 20px 0; background: linear-gradient(135deg, #091322 0%, #0f2744 50%, #0a192f 100%); border-radius: 14px; padding: 22px 28px; color: #ffffff; box-shadow: 0 10px 28px -4px rgba(10, 25, 47, 0.4); display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 20px; border: 1.5px solid rgba(45, 212, 191, 0.35); position: relative; overflow: hidden;">
        <div style="position: absolute; right: -15px; top: -25px; font-size: 11rem; color: rgba(45, 212, 191, 0.04); pointer-events: none; z-index: 0;">
          <i class="fa-solid fa-book-bookmark"></i>
        </div>
        <div style="flex: 1; min-width: 290px; position: relative; z-index: 1;">
          <div style="display: inline-flex; align-items: center; gap: 8px; background: rgba(13, 148, 136, 0.25); border: 1px solid rgba(45, 212, 191, 0.5); padding: 3px 10px; border-radius: 20px; font-size: 0.73rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 8px; color: #2dd4bf;">
            <i class="fa-solid fa-star"></i> Sole Official GCSE Revision Guide &bull; 14 Pages A4
          </div>
          <h3 style="margin: 0 0 6px 0; font-family: 'Playfair Display', Georgia, serif; font-size: 1.5rem; font-weight: 800; color: #ffffff; line-height: 1.25;">
            Conflict in the Middle East (1945–1995): Ultra-Condensed Revision Guide
          </h3>
          <p style="margin: 0 0 10px 0; color: #cbd5e1; font-size: 0.88rem; line-height: 1.45; max-width: 720px;">
            The definitive visual revision guide across all 12 lessons: Master Timeline &amp; RAG checklist (p.1), 1 page per lesson with bold dates/stats and causal flow strips (pp.2–13), and Key Treaties &amp; Historical Figures summary (p.14). Pure high-density notes &bull; zero model answers &bull; zero exam lines.
          </p>
          <div style="display: flex; gap: 8px; flex-wrap: wrap; font-size: 0.74rem;">
            <span style="background: rgba(255,255,255,0.08); padding: 3px 8px; border-radius: 4px; border: 1px solid rgba(255,255,255,0.15);"><i class="fa-solid fa-file-pdf" style="color: #2dd4bf; margin-right: 4px;"></i>14 Pages A4 Portrait</span>
            <span style="background: rgba(255,255,255,0.08); padding: 3px 8px; border-radius: 4px; border: 1px solid rgba(255,255,255,0.15);"><i class="fa-solid fa-book-open" style="color: #38bdf8; margin-right: 4px;"></i>12 Condensed Lessons</span>
            <span style="background: rgba(255,255,255,0.08); padding: 3px 8px; border-radius: 4px; border: 1px solid rgba(255,255,255,0.15);"><i class="fa-solid fa-timeline" style="color: #fbbf24; margin-right: 4px;"></i>40 Timeline Milestones</span>
            <span style="background: rgba(255,255,255,0.08); padding: 3px 8px; border-radius: 4px; border: 1px solid rgba(255,255,255,0.15);"><i class="fa-solid fa-scale-balanced" style="color: #a78bfa; margin-right: 4px;"></i>14 Treaties &amp; Accords</span>
            <span style="background: rgba(255,255,255,0.08); padding: 3px 8px; border-radius: 4px; border: 1px solid rgba(255,255,255,0.15);"><i class="fa-solid fa-users" style="color: #f472b6; margin-right: 4px;"></i>8 Key Figure Dossiers</span>
          </div>
        </div>
        <div style="display: flex; flex-direction: column; gap: 8px; flex-shrink: 0; position: relative; z-index: 1;">
          <button type="button" class="btn" onclick="if(window.openCurricularPillar){window.openCurricularPillar('/units/cme_new/revision_guide.html', 'Conflict in the Middle East Condensed Revision Guide', '/pdfs/cme_new_revision_guide.pdf', 'REVISION_GUIDE');}else{window.open('/units/cme_new/revision_guide.html','_blank');}" style="background: linear-gradient(135deg, #0d9488 0%, #0f766e 100%); color: #ffffff; padding: 10px 18px; border-radius: 8px; font-weight: 700; font-size: 0.88rem; border: 1px solid #2dd4bf; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 8px; box-shadow: 0 4px 14px rgba(13, 148, 136, 0.35); transition: all 0.2s;" onmouseover="this.style.transform='translateY(-1px)';" onmouseout="this.style.transform='none';">
            <i class="fa-solid fa-book-open-reader"></i> Read Online
          </button>
          <a href="/pdfs/cme_new_revision_guide.pdf" target="_blank" download="Conflict_Middle_East_Condensed_Revision_Guide.pdf" style="background: rgba(255,255,255,0.1); color: #ffffff; padding: 10px 18px; border-radius: 8px; font-weight: 700; font-size: 0.88rem; border: 1px solid rgba(255,255,255,0.25); text-decoration: none; display: inline-flex; align-items: center; justify-content: center; gap: 8px; transition: all 0.2s;" onmouseover="this.style.background='rgba(255,255,255,0.18)';" onmouseout="this.style.background='rgba(255,255,255,0.1)';">
            <i class="fa-solid fa-file-pdf" style="color: #f87171;"></i> Download PDF (A4)
          </a>
        </div>
      </div>
    `;
  }

  contentArea.innerHTML = `
      <div>
        ${topSectionHTML}
        ${renderUnitSynopsis(appStore.state.activeUnitData, activeUnitId)}
        ${cmeRevisionGuideBannerHTML}
        ${medicineVisualGuideBannerHTML}
        ${isTripUnit ? '' : ['crime_punishment', 'edexcel_medicine', 'cme_new', 'american_west', 'anglo_saxon_norman', 'henry_viii_ministers', 'migrants_britain', 'weimar_nazi_germany', 'eee', 'usa', 'gcse_cold_war'].includes(activeUnitId) || String(activeUnitId || '').startsWith('ocr_') || String(activeUnitId || '').startsWith('aqa_') ? `<h2 style="margin-top: 40px; text-align: left; color: #0f172a; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px;">Key Topic Lessons</h2>` : ''}
        ${lessonsHTML}
      </div>
    `;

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
      '<i class="fa-solid fa-gamepad" style="color: #38bdf8; margin-right: 8px;"></i> Revision Arcade (7 Games)';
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
    ['crime_punishment', 'edexcel_medicine', 'anglo_saxon_norman', 'henry_viii_ministers', 'migrants_britain', 'eee', 'american_west', 'gcse_cold_war', 'cme_new', 'weimar_nazi_germany', 'usa'].includes(activeSelId) ||
    activeSelId.startsWith('ocr_') ||
    activeSelId.startsWith('aqa_');
  if (!isGcseActiveUnit && appStore.state.activeUnitData.guided_reading) {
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
