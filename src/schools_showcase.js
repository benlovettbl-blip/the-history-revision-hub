/**
 * HistoryStep — Teachers & Schools Hub (/schools/ & /international/)
 * Research-backed 4-band free-teacher-utility layout:
 *   Band 1: Calm split hero (Browse All / Copy Link for Colleagues) + "Hear HistoryStep in 10 Seconds" R2 audio card
 *   (Optional IGCSE course strip shown directly when on /international/)
 *   Band 2: 1-row Key Stage / Exam Board Jumper (7 pills) + 3-column "Teach One Lesson Tomorrow" strip
 *   Band 3: Clean 3×3 grid of free tools & collections beyond the lesson
 *   Band 4: Collapsed 84-course directory (<details>) + compact colleagues, DPO & share pill strip
 */

import './schools_showcase.css';
import { SEO_UNIT_ROUTES, getCourseDirectoryCounts, isInternationalPathname } from './data/seo_routes.js';
import { resolveAudioUrl, resolvePdfUrl } from './engine/assets.js';
import { renderTeacherHubSubnav } from './ks3_pathway_planner.js';

const VERIFIED_STATS = {
  lessons: 841,
  postcards: 296,
  museumCloseLooks: 330,
  libraryStories: 212,
  registeredSources: 9973,
  stepIntoTrips: 4,
  galleryArtworks: 74,
  escapeRooms: 10,
  trioUnits: 43,
  trioCards: 621,
};

const SHARE_FOR_COLLEAGUES_SCHOOLS =
  'Free UK History lessons, British studio audio & printable single-lesson sheets (KS1–GCSE & IGCSE, zero student logins): https://historystep.co.uk/schools/';
const SHARE_FOR_COLLEAGUES_INTL =
  'Free International GCSE History (Cambridge 0470/0977 & Edexcel 4HI1) with British studio audio for EAL learners & zero student logins: https://historystep.co.uk/international/';

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderCoursePills(routes) {
  return routes
    .map(
      (r) => `
      <a
        href="/${escapeHtml(r.slug)}/"
        class="schools-course-pill"
        onclick="if(window.switchView){event.preventDefault();window.switchView('lessons','${escapeHtml(r.unitId)}');}"
      >
        <span class="schools-course-board">${escapeHtml(r.examBoard)}</span>
        <span class="schools-course-name">${escapeHtml(r.heading)}</span>
      </a>`,
    )
    .join('');
}

function wireTabGroup(root, { tablistSelector }) {
  const tablist = root.querySelector(tablistSelector);
  if (!tablist) return null;
  const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
  if (!tabs.length) return null;
  const panelIds = new Set(tabs.map((t) => t.dataset.panelId).filter(Boolean));
  const panels = Array.from(root.querySelectorAll('[role="tabpanel"]')).filter((p) =>
    panelIds.has(p.id),
  );

  const activateTab = (nextTab, { focusTab = false } = {}) => {
    if (!nextTab) return;
    const targetPanelId = nextTab.dataset.panelId;
    tabs.forEach((t) => {
      const isSelected = t === nextTab;
      t.setAttribute('aria-selected', isSelected ? 'true' : 'false');
      t.tabIndex = isSelected ? 0 : -1;
    });
    panels.forEach((panel) => {
      if (panel.id === targetPanelId) {
        panel.removeAttribute('hidden');
        panel.tabIndex = 0;
        panel.querySelectorAll('audio').forEach((m) => {
          if (m.preload === 'none') {
            m.preload = 'metadata';
            if (m.readyState === 0) {
              try {
                m.load();
              } catch {
                // ignore
              }
            }
          }
        });
      } else {
        panel.hidden = 'until-found';
        panel.removeAttribute('tabindex');
        panel.querySelectorAll('audio, video').forEach((m) => {
          try {
            m.pause();
          } catch {
            // ignore
          }
        });
      }
    });
    if (focusTab) nextTab.focus();
  };

  tabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => activateTab(tab));
    tab.addEventListener('keydown', (e) => {
      let targetIdx = null;
      if (e.key === 'ArrowRight') targetIdx = (idx + 1) % tabs.length;
      else if (e.key === 'ArrowLeft') targetIdx = (idx - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') targetIdx = 0;
      else if (e.key === 'End') targetIdx = tabs.length - 1;
      if (targetIdx !== null) {
        e.preventDefault();
        activateTab(tabs[targetIdx], { focusTab: true });
      }
    });
  });

  panels.forEach((panel) => {
    panel.addEventListener('beforematch', () => {
      const matchTab = tabs.find((t) => t.dataset.panelId === panel.id);
      if (matchTab) activateTab(matchTab);
    });
  });

  return { tabs, activateTab };
}

async function copyTextToClipboard(text) {
  let copied = false;
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      copied = true;
    }
  } catch {
    copied = false;
  }
  if (!copied) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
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
  return copied;
}

function wireCopyButton(btn, { text, copiedLabel, origIconClass, resetMs = 2200 }) {
  btn.addEventListener('click', async () => {
    const labelEl = btn.querySelector('span');
    const iconEl = btn.querySelector('i');
    const origLabel = btn.dataset.origLabel || labelEl?.textContent || 'Copy';
    btn.dataset.origLabel = origLabel;
    const copied = await copyTextToClipboard(text);
    btn.classList.toggle('is-copied', copied);
    if (labelEl) labelEl.textContent = copied ? copiedLabel : text;
    if (iconEl) iconEl.className = copied ? 'fa-solid fa-check' : origIconClass;
    clearTimeout(btn._hhCopyTimer);
    btn._hhCopyTimer = setTimeout(() => {
      btn.classList.remove('is-copied');
      if (labelEl) labelEl.textContent = origLabel;
      if (iconEl) iconEl.className = origIconClass;
    }, resetMs);
  });
}

function wireShowcaseInteractions(root, { isIntlActive }) {
  if (!root) return;

  // 1. Smooth in-page anchor links
  root.querySelectorAll('a[href^="#schools-"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = (anchor.getAttribute('href') || '').slice(1);
      const targetEl = targetId ? document.getElementById(targetId) : null;
      if (!targetEl) return;
      e.preventDefault();
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  // 1b. Deep-link scroll for #schools-revision-trio or ?for=revision|recap|trio|shorts
  try {
    const forParam = (new URLSearchParams(window.location.search).get('for') || '').trim().toLowerCase();
    const wantsTrio =
      window.location.hash === '#schools-revision-trio' ||
      ['revision', 'recap', 'trio', 'shorts'].includes(forParam);
    if (wantsTrio) {
      const trioEl = root.querySelector('#schools-revision-trio');
      if (trioEl) {
        setTimeout(() => {
          trioEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 80);
      }
    }
  } catch {
    // ignore
  }

  // 2. Hero "Hear HistoryStep in 10 Seconds" accessible audio tabs
  wireTabGroup(root, { tablistSelector: '#schools-try-tablist' });

  // 3. Stage Jumper & "Browse All Courses" live dashboard filter routing
  root.querySelectorAll('[data-stage-jump]').forEach((link) => {
    link.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      const stageMode = link.getAttribute('data-stage-jump') || 'all';
      if (typeof window.switchView !== 'function') return;
      e.preventDefault();
      Promise.resolve(window.switchView('dashboard')).then(() => {
        if (typeof window.__hhApplyDashboardStageFilter === 'function') {
          window.__hhApplyDashboardStageFilter(stageMode);
        }
      });
    });
  });

  // 4. One-click copy link for colleagues / Teams (zero server/storage/cookie footprint)
  const shareText = isIntlActive ? SHARE_FOR_COLLEAGUES_INTL : SHARE_FOR_COLLEAGUES_SCHOOLS;
  root.querySelectorAll('[data-copy-share]').forEach((btn) => {
    wireCopyButton(btn, {
      text: shareText,
      copiedLabel: 'Copied for Teams / Email!',
      origIconClass: 'fa-solid fa-share-nodes',
      resetMs: 2400,
    });
  });

  // 5. One-click copy email button (zero server/storage/cookie footprint)
  root.querySelectorAll('[data-copy-email]').forEach((btn) => {
    const addr = btn.getAttribute('data-copy-email') || 'contact@historystep.co.uk';
    wireCopyButton(btn, {
      text: addr,
      copiedLabel: 'Copied',
      origIconClass: 'fa-regular fa-copy',
      resetMs: 2200,
    });
  });

  // 6. Lazy-populate "Take your pupils to real UK museums" drawer on open (zero initial bundle bloat)
  const ukMuseumsDetails = root.querySelector('#schools-uk-museums');
  const ukMuseumsGrid = root.querySelector('#schools-uk-museums-grid');
  if (ukMuseumsDetails && ukMuseumsGrid) {
    let loaded = false;
    ukMuseumsDetails.addEventListener('toggle', async () => {
      if (!ukMuseumsDetails.open || loaded) return;
      loaded = true;
      try {
        const { buildSeeItRealCatalog } = await import('./engine/see_it_real_hub.js');
        const catalog = buildSeeItRealCatalog({ ks1Only: false, ks2Only: false });
        const topVenues = catalog.venues.slice(0, 12);
        ukMuseumsGrid.innerHTML = topVenues
          .map(
            (v) => `
            <a
              href="/?view=museum&amp;tab=uk&amp;venue=${encodeURIComponent(v.id)}"
              class="schools-course-pill"
              onclick="if(window.hhOpenSeeItReal){event.preventDefault();window.hhOpenSeeItReal({venueId:'${escapeHtml(v.id)}'});}"
            >
              <span class="schools-course-board">${escapeHtml(v.city || v.region)}${v.isFree ? ' &middot; Free entry' : ''} &middot; ${v.objectCount} ${v.objectCount === 1 ? 'item' : 'items'}</span>
              <span class="schools-course-name">${escapeHtml(v.name)}</span>
            </a>`,
          )
          .join('');
      } catch {
        ukMuseumsGrid.innerHTML =
          '<p class="schools-section-lead">Open the interactive UK Museum Map below to browse all free-entry venues and print A4 Spotter Trails.</p>';
      }
    });
  }
}

export function renderSchoolsShowcase(options = {}) {
  const container = document.getElementById('main-content');
  if (!container) return;

  const ks1Routes = SEO_UNIT_ROUTES.filter((r) => r.keyStage.startsWith('Key Stage 1'));
  const ks2Routes = SEO_UNIT_ROUTES.filter((r) => r.keyStage.startsWith('Key Stage 2'));
  const primaryRoutes = [...ks1Routes, ...ks2Routes];
  const ks3Routes = SEO_UNIT_ROUTES.filter((r) => r.keyStage.startsWith('Key Stage 3'));
  const gcseRoutes = SEO_UNIT_ROUTES.filter((r) => r.keyStage.startsWith('GCSE'));
  const igcseRoutes = SEO_UNIT_ROUTES.filter((r) => r.keyStage.startsWith('IGCSE'));
  const edexcelRoutes = gcseRoutes.filter((r) => r.examBoard.includes('Edexcel'));
  const aqaRoutes = gcseRoutes.filter((r) => r.examBoard.includes('AQA'));
  const ocrRoutes = gcseRoutes.filter((r) => r.examBoard.includes('OCR'));
  const igcseCieCount = igcseRoutes.filter((r) => !r.examBoard.includes('Edexcel')).length;
  const igcseEdexcelCount = igcseRoutes.filter((r) => r.examBoard.includes('Edexcel')).length;
  const totalCourses = getCourseDirectoryCounts().total;

  const isIntlActive = Boolean(
    options?.internationalRoute ||
      options?.initialRoleOverride === 'international' ||
      (!options?.forceSchoolsPath &&
        typeof window !== 'undefined' &&
        isInternationalPathname(window.location.pathname)),
  );

  // Open-access institutional PDFs ONLY (zero Staff-Passkey-locked full-unit PDFs)
  const wholeSchoolOverviewPdf = resolvePdfUrl('/pdfs/historystep_whole_school_course_catalogue.pdf');
  const hodBriefPdf = resolvePdfUrl('/pdfs/historystep_teacher_hod_brief.pdf');
  const dpoSummaryPdf = resolvePdfUrl('/pdfs/historystep_school_dpo_safeguarding_summary.pdf');

  // Evergreen live R2 audio samples ($0.00 new TTS)
  const audioSamples = [
    {
      id: 'gallery',
      tabTitle: 'Two-Voice Gallery',
      tabTag: 'Armada Portrait (1588)',
      badge: 'The Gallery • Two-Voice Dialogue',
      title: 'The Armada Portrait of Queen Elizabeth I',
      desc: 'Painter’s Eye and Historian unpack fireships, wreckage, and Tudor image-making.',
      thumb: '/images/eee/iconic/elizabeth_i_armada_portrait_woburn_hires.jpg',
      thumbAlt: 'George Gower’s Armada Portrait of Queen Elizabeth I, c. 1588',
      src: resolveAudioUrl('/audio/source_tours/masterpiece_armada_portrait_v8.mp3'),
      ctaLabel: 'Open Gallery Tour',
      ctaHref: '/?view=gallery&piece=gower_armada_portrait_1588',
      transcript: [
        'Painter’s Eye: Look through the top-left window: calm golden skies, English fireships driving the mighty Spanish Armada straight out of Calais.',
        'Painter’s Eye: Now snap hard across to the right-hand window — pitch-black waves smashing Spanish galleons onto jagged rocks. Two different weeks, two different seas, stitched together inside one staged room.',
        'Historian: Hold on — before you take this image at face value, zoom straight into her face. How old do you think she looks here?',
        'Historian: Twenty-five? Porcelain skin, fiery curls, zero wrinkles. In 1588 Elizabeth was fifty-five, scarred by smallpox, with blackened teeth from Tudor sugar. This is sixteenth-century airbrushing — the official Mask of Youth.',
        'Painter’s Eye: Now drop down to her right hand. She isn’t touching England — her fingers press straight over the Americas, challenging Spain’s grip on the New World while that closed imperial crown gleams right above it.',
        'Painter’s Eye: Even her chair arm is a carved golden mermaid — quietly warning Europe’s kings that Elizabeth commands the seas themselves.',
        'Historian: England had barely scraped past an invasion thanks to Atlantic gales, yet this canvas sold the myth of an unstoppable empire. Modern political image-making is still running Elizabeth’s 1588 playbook.',
      ],
    },
    {
      id: 'lesson',
      tabTitle: 'KS2 Lesson Audio',
      tabTag: 'Ancient Egypt',
      badge: 'KS2 Primary • British Studio Narration',
      title: 'Four River Cradles & The Gift of Black Silt',
      desc: 'Clear British narration alongside the exact lesson prose for mixed-ability and EAL classes.',
      thumb: '/images/upgraded/ks2-world/egypt_l6_blk3_philae_temple_of_isis.jpg',
      thumbAlt: 'Sandstone pylons of the Temple of Isis at Philae beside the River Nile',
      src: resolveAudioUrl('/audio/lessons/ks2_ancient_egypt/lesson_1_b1.mp3'),
      ctaLabel: 'Open KS2 Lesson',
      ctaHref: '/ks2-ancient-egypt/',
      unitId: 'ks2_ancient_egypt',
      transcript: [
        'Around 3500 BC, four early civilisations grew beside great rivers in Africa and Asia. Farmers built cities in Ancient Sumer between the Tigris and Euphrates rivers, and in the Indus Valley. China’s Shang Dynasty rose by the Yellow River, while Ancient Egypt grew along the River Nile.',
        'Without river water, dry sand would cover Egypt! Each summer, southern rains brought a flood called the inundation [in-un-DAY-shun]. Falling waters left fertile black mud called Kemet [KEM-et], the Black Land, beside Deshret [DESH-ret], the Red Land desert.',
      ],
    },
    {
      id: 'blurt',
      tabTitle: '1-Min Hide & Blurt',
      tabTag: 'GCSE Weimar',
      badge: 'GCSE Edexcel 1HI0 • Active Recall',
      title: 'Why Was Weimar Weak From Birth? (1918–19)',
      desc: 'Crisp 60-second audio recall across all 43 GCSE & IGCSE units for starters and revision.',
      thumb: '/images/aqa_germany/l02_b5_weimar_assembly_1919.jpg',
      thumbAlt: 'Deputies meeting inside the Weimar National Assembly in 1919',
      src: resolveAudioUrl('/audio/rapid_recap/weimar_nazi_germany/rapid_map_lesson_1_1.mp3'),
      ctaLabel: 'Try Hide & Blurt',
      ctaHref: '/weimar-nazi-germany/?recap=lesson_1_1',
      transcript: [
        'Why was the Weimar Republic weak from birth?',
        'First, Kaiser Wilhelm II abdicated before the 11 November 1918 Armistice, and nationalists spread the stab-in-the-back myth branding Weimar’s leaders November Criminals.',
        'Second, proportional representation let many small parties enter the Reichstag, forcing rival groups into weak coalitions that made it hard to pass laws.',
        'Third, Article 48 let the Reich President bypass the Reichstag and rule by emergency decree, leaving Weimar’s new constitution open to future abuse.',
        'Verdict: defeat poisoned legitimacy first. Let’s weigh all three.',
        'Most decisively, point one, defeat tainted Weimar’s leaders as traitors from day one.',
        'On point two, proportional representation slowed government, yet moderate parties still held seats.',
        'On point three, Article 48 left a dangerous loophole, yet only proved fatal once abused.',
        'Or argue: Proportional Representation broke coalitions first, leaving Article 48 as the backup.',
      ],
    },
  ];

  const stagePills = [
    { label: 'KS1', count: ks1Routes.length, href: '/#ks1-section', jumpMode: 'ks1' },
    { label: 'KS2', count: ks2Routes.length, href: '/#ks2-section', jumpMode: 'ks2' },
    { label: 'KS3', count: ks3Routes.length, href: '/#ks3-section', jumpMode: 'ks3' },
    { label: 'Edexcel 1HI0', count: edexcelRoutes.length, href: '/#gcse-section', jumpMode: 'gcse' },
    { label: 'AQA 8145', count: aqaRoutes.length, href: '/#aqa-gcse-section', jumpMode: 'aqa-gcse' },
    { label: 'OCR J198', count: ocrRoutes.length, href: '/#ocr-ancient-section', jumpMode: 'ocr-ancient' },
    {
      label: 'IGCSE',
      count: igcseRoutes.length,
      href: '/international/',
      onclick:
        "if(window.switchView){event.preventDefault();window.switchView('schools', null, false, { internationalRoute: true, role: 'international' });}",
    },
  ];

  const workflowSteps = [
    {
      icon: 'fa-chalkboard-user',
      title: '1. Project & Teach',
      tag: 'No password',
      desc: 'Toggle Teacher Mode top-right (desktop & whiteboard) for Projector Mode, Whiteboard Spotlight, non-specialist Subject Primers, common misconceptions & 50-min lesson plans.',
    },
    {
      icon: 'fa-link',
      title: '2. Share One Link',
      tag: 'Teams & Classroom',
      desc: 'Zero student logins and zero ads — pupils open British studio audio, 2-page on-screen Digital Flipbooks, Easy Read & self-marking quizzes on any device.',
    },
    {
      icon: 'fa-print',
      title: '3. Print Today’s Sheet',
      tag: 'Free B&W PDF',
      desc: 'Download free B&W 2-page single-lesson worksheets, A5 glue-in slips, and museum Praise Postcards straight from every lesson or unit.',
    },
  ];

  const freeTools = [
    {
      title: 'KS3 → GCSE Planner',
      count: `${ks3Routes.length} KS3 units`,
      icon: 'fa-route',
      desc: `Pick your GCSE papers to map all ${ks3Routes.length} KS3 units into a coherent Year 7–9 Spiral Mastery plan.`,
      href: '/planner/',
      onclick: "if(window.switchView){event.preventDefault();window.switchView('planner');}",
    },
    {
      id: 'schools-revision-trio',
      title: '1-Min Hide & Blurt',
      count: `${VERIFIED_STATS.trioUnits} units`,
      icon: 'fa-headphones',
      desc: `${VERIFIED_STATS.trioCards} sixty-second British audio recall cards across Edexcel, AQA, OCR, Cambridge 0470 & Edexcel 4HI1 — pick any unit in one click.`,
      href: '/recaps/',
      onclick: "if(window.switchView){event.preventDefault();window.switchView('recaps');}",
    },
    {
      title: 'Praise Postcards',
      count: `${VERIFIED_STATS.postcards} plates`,
      icon: 'fa-award',
      desc: 'Pick any KS1–GCSE topic and print A4 4-up duplex museum postcards with audio-story QRs in seconds — no accounts.',
      href: '/praise-postcards/',
    },
    {
      title: 'The Museum',
      count: `${VERIFIED_STATS.museumCloseLooks} close-looks`,
      icon: 'fa-building-columns',
      desc: 'Interactive artefact collection across 76 units, with 100+ free-entry UK museum objects & printable A4 Spotter Trails.',
      href: '/?view=museum',
      onclick: "if(window.switchView){event.preventDefault();window.switchView('museum');}",
    },
    {
      title: 'The Gallery',
      count: `${VERIFIED_STATS.galleryArtworks} artworks`,
      icon: 'fa-palette',
      desc: 'Two-voice Painter’s Eye & Historian audio dialogues on iconic world masterpieces.',
      href: '/?view=gallery',
      onclick: "if(window.switchView){event.preventDefault();window.switchView('masterpiece');}",
    },
    {
      title: 'The Library',
      count: `${VERIFIED_STATS.libraryStories} stories`,
      icon: 'fa-book-open-reader',
      desc: 'British-voiced KS2 & KS3 read-aloud companions and classic eyewitness stories.',
      href: '/library/',
      onclick: "if(window.switchView){event.preventDefault();window.switchView('library');}",
    },
    {
      title: 'Step Into Field Trips',
      count: `${VERIFIED_STATS.stepIntoTrips} journeys`,
      icon: 'fa-street-view',
      desc: 'Narrated then-and-now journeys through 1666 London, Wartime London, Ypres & Divided Berlin.',
      href: '/step-into/',
      onclick: "if(window.switchView){event.preventDefault();window.switchView('step-into');}",
    },
    {
      title: 'Escape Rooms',
      count: `${VERIFIED_STATS.escapeRooms} missions`,
      icon: 'fa-key',
      desc: 'Evidence-grounded interactive history mysteries for KS2, KS3 & GCSE classrooms.',
      href: '/escape-rooms/',
      onclick: "if(window.switchView){event.preventDefault();window.switchView('escape-rooms');}",
    },
    {
      title: 'Catch the AI',
      count: 'Evidence Lab',
      icon: 'fa-scale-balanced',
      desc: 'Source-backed claim-checking lab built for historical and media literacy.',
      href: '/research-labs/evidence-audit/',
      onclick: "if(window.switchView){event.preventDefault();window.switchView('research-labs',null,false,{lab:'audit'});}",
    },
  ];

  const heroEyebrow = isIntlActive
    ? '100% Free • Cambridge 0470/0977 & Edexcel 4HI1 • Zero Student Logins'
    : '100% Free • Built by a UK Teacher • Zero Student Logins';

  const heroTitle = isIntlActive
    ? 'Free International GCSE History — built for global classrooms &amp; EAL learners'
    : 'Free history lessons, studio audio, and classroom tools — KS1 to GCSE &amp; IGCSE';

  const heroLead = isIntlActive
    ? `<strong>${igcseRoutes.length} complete IGCSE courses</strong> (${igcseCieCount} Cambridge 0470/0977 &amp; ${igcseEdexcelCount} Edexcel 4HI1) with British studio narration for EAL cohorts, on-screen Digital Flipbooks, free single-lesson sheets, and 1-Min Hide &amp; Blurt audio.`
    : `<strong>${totalCourses} complete courses</strong> (${VERIFIED_STATS.lessons.toLocaleString()} lessons) with British studio narration, on-screen Digital Flipbooks, free single-lesson printable sheets, and curated museum archives — open straight in the browser with no student accounts or ads.`;

  const heroActionsHtml = isIntlActive
    ? `
              <a
                href="/cambridge-igcse-20th-century-core-1919-1989/"
                class="schools-btn schools-btn-primary"
                onclick="if(window.switchView){event.preventDefault();window.switchView('lessons','cie_20c_core');}"
              >
                <i class="fa-solid fa-globe" aria-hidden="true"></i>
                <span>Open Cambridge 0470 Core</span>
              </a>
              <a
                href="/edexcel-igcse-germany-1918-1945/"
                class="schools-btn schools-btn-glass"
                onclick="if(window.switchView){event.preventDefault();window.switchView('lessons','igcse_edexcel_germany');}"
              >
                <i class="fa-solid fa-book-open" aria-hidden="true"></i>
                <span>Open Edexcel 4HI1 Germany</span>
              </a>`
    : `
              <a
                href="/"
                class="schools-btn schools-btn-primary"
                data-stage-jump="all"
              >
                <i class="fa-solid fa-compass" aria-hidden="true"></i>
                <span>Browse All ${totalCourses} Courses</span>
              </a>
              <button
                type="button"
                class="schools-btn schools-btn-glass schools-copy-share-btn"
                data-copy-share="true"
                aria-label="Copy Link for Colleagues — link and short summary"
              >
                <i class="fa-solid fa-share-nodes" aria-hidden="true"></i>
                <span>Copy Link for Colleagues</span>
              </button>`;

  const intlCourseStripHtml = isIntlActive
    ? `
      <section class="schools-band-card schools-intl-section" aria-labelledby="schools-intl-courses-heading">
        <div class="schools-section-header-row">
          <div>
            <h2 id="schools-intl-courses-heading" class="schools-section-heading">
              All ${igcseRoutes.length} International GCSE Courses
            </h2>
            <p class="schools-section-lead">
              ${igcseCieCount} Cambridge 0470/0977 units and ${igcseEdexcelCount} Pearson Edexcel 4HI1 units — free to open with no student accounts.
            </p>
          </div>
        </div>
        <div class="schools-courses-grid">
          ${renderCoursePills(igcseRoutes)}
        </div>
      </section>`
    : '';

  const stageBarHtml = isIntlActive
    ? ''
    : `
        <nav class="schools-stage-bar" aria-label="Jump to courses by Key Stage or exam board">
          ${stagePills
            .map(
              (pill) => `
          <a
            href="${escapeHtml(pill.href)}"
            class="schools-stage-pill"${pill.jumpMode ? ` data-stage-jump="${escapeHtml(pill.jumpMode)}"` : ''}${pill.onclick ? ` onclick="${pill.onclick}"` : ''}
          >
            <span>${escapeHtml(pill.label)}</span>
            <span class="schools-stage-count">${pill.count}</span>
          </a>`,
            )
            .join('')}
        </nav>`;

  container.innerHTML = `
    <article
      class="schools-showcase-wrap"
      data-page-mode="${isIntlActive ? 'international' : 'schools'}"
      aria-labelledby="schools-hero-heading"
    >
      ${renderTeacherHubSubnav(isIntlActive ? 'international' : 'schools')}

      <!-- BAND 1: Calm Split Hero + Compact "Hear HistoryStep in 10 Seconds" Audio Card -->
      <section class="schools-hero">
        <div class="schools-hero-grid">
          <div class="schools-hero-copy">
            <div class="schools-hero-eyebrow">
              <i class="fa-solid ${isIntlActive ? 'fa-globe' : 'fa-chalkboard-user'}" aria-hidden="true"></i>
              <span>${heroEyebrow}</span>
            </div>
            <h1 id="schools-hero-heading" class="schools-hero-title">
              ${heroTitle}
            </h1>
            <p class="schools-hero-lead">
              ${heroLead}
            </p>
            <div class="schools-hero-actions">
              ${heroActionsHtml}
            </div>
          </div>

          <div class="schools-try-card" aria-label="Hear HistoryStep live audio samples">
            <div class="schools-try-head">
              <span class="schools-try-eyebrow">
                <i class="fa-solid fa-headphones" aria-hidden="true"></i>
                <span>Hear HistoryStep in 10 Seconds</span>
              </span>
              <span class="schools-try-sub">Real studio audio &bull; No sign-up</span>
            </div>

            <div id="schools-try-tablist" class="schools-try-tablist" role="tablist" aria-label="Choose a live audio sample">
              ${audioSamples
                .map((s, idx) => {
                  const selected = idx === 0;
                  return `
                <button
                  type="button"
                  role="tab"
                  id="try-tab-${escapeHtml(s.id)}"
                  class="schools-try-tab"
                  data-panel-id="try-panel-${escapeHtml(s.id)}"
                  aria-selected="${selected ? 'true' : 'false'}"
                  tabindex="${selected ? '0' : '-1'}"
                >
                  <span class="schools-try-tab-title">${escapeHtml(s.tabTitle)}</span>
                  <span class="schools-try-tab-tag">${escapeHtml(s.tabTag)}</span>
                </button>`;
                })
                .join('')}
            </div>

            <div class="schools-try-panels">
              ${audioSamples
                .map((s, idx) => {
                  const selected = idx === 0;
                  const ctaOnclick = s.unitId
                    ? ` onclick="if(window.switchView){event.preventDefault();window.switchView('lessons','${escapeHtml(s.unitId)}');}"`
                    : '';
                  return `
                <div
                  role="tabpanel"
                  id="try-panel-${escapeHtml(s.id)}"
                  aria-labelledby="try-tab-${escapeHtml(s.id)}"
                  class="schools-try-panel"
                  ${selected ? 'tabindex="0"' : 'hidden="until-found"'}
                >
                  <div class="schools-try-panel-inner">
                    <div class="schools-try-visual">
                      <img
                        src="${escapeHtml(s.thumb)}"
                        alt="${escapeHtml(s.thumbAlt)}"
                        class="schools-try-thumb"
                        width="104"
                        height="72"
                        loading="${selected ? 'eager' : 'lazy'}"
                      />
                      <div class="schools-try-meta">
                        <span class="schools-try-badge">${escapeHtml(s.badge)}</span>
                        <h2 class="schools-try-title">${escapeHtml(s.title)}</h2>
                        <p class="schools-try-desc">${escapeHtml(s.desc)}</p>
                      </div>
                    </div>
                    <audio
                      controls
                      preload="${selected ? 'metadata' : 'none'}"
                      src="${escapeHtml(s.src)}"
                      class="schools-try-audio"
                      aria-label="${escapeHtml(s.tabTitle)}: ${escapeHtml(s.title)}"
                      aria-details="try-transcript-${escapeHtml(s.id)}"
                    ></audio>
                    <div class="schools-try-foot">
                      <details id="try-transcript-${escapeHtml(s.id)}" class="schools-try-transcript">
                        <summary>
                          <i class="fa-solid fa-align-left" aria-hidden="true"></i>
                          <span>Transcript</span>
                        </summary>
                        <div class="schools-try-transcript-body">
                          ${s.transcript.map((line) => `<p>${escapeHtml(line)}</p>`).join('')}
                        </div>
                      </details>
                      <a href="${escapeHtml(s.ctaHref)}" class="schools-btn schools-btn-primary schools-try-launch"${ctaOnclick}>
                        <span>${escapeHtml(s.ctaLabel)} &rarr;</span>
                      </a>
                    </div>
                  </div>
                </div>`;
                })
                .join('')}
            </div>
          </div>
        </div>
      </section>

      ${intlCourseStripHtml}

      <!-- BAND 2: Stage Jumper + Teach One Lesson Tomorrow Strip -->
      <section id="schools-start" class="schools-band-card schools-start-band" aria-labelledby="schools-start-heading">
        <span id="schools-role-lens" class="schools-anchor-alias" aria-hidden="true"></span>
        <span id="schools-try-tomorrow" class="schools-anchor-alias" aria-hidden="true"></span>
        <span id="schools-sample-pack" class="schools-anchor-alias" aria-hidden="true"></span>

        <div class="schools-section-header-row">
          <div>
            <h2 id="schools-start-heading" class="schools-section-heading">
              ${isIntlActive ? 'How to teach one lesson tomorrow (zero prep)' : 'Jump straight to your Key Stage or exam board'}
            </h2>
            <p class="schools-section-lead">
              ${isIntlActive ? 'Everything needed to run a single lesson with EAL cohorts &mdash; no student accounts, no overseas shipping.' : 'Pick your stage to open its courses immediately, or use any single lesson tomorrow with zero setup.'}
            </p>
          </div>
        </div>

        ${stageBarHtml}

        <div class="schools-workflow-grid${isIntlActive ? '' : ' has-stage-bar'}" aria-label="How to use a free HistoryStep lesson tomorrow">
          ${workflowSteps
            .map(
              (step) => `
          <div class="schools-workflow-item">
            <div class="schools-workflow-head">
              <span class="schools-workflow-title">
                <i class="fa-solid ${escapeHtml(step.icon)}" aria-hidden="true"></i>
                <span>${escapeHtml(step.title)}</span>
              </span>
              <span class="schools-workflow-tag">${escapeHtml(step.tag)}</span>
            </div>
            <p>${escapeHtml(step.desc)}</p>
          </div>`,
            )
            .join('')}
        </div>
      </section>

      <!-- BAND 3: Free Tools & Collections Beyond the Lesson (3×3 Grid) -->
      <section id="schools-demos" class="schools-band-card" aria-labelledby="schools-tools-heading">
        <div class="schools-section-header-row">
          <div>
            <h2 id="schools-tools-heading" class="schools-section-heading">
              Free tools &amp; collections beyond the lesson
            </h2>
            <p class="schools-section-lead">
              Curriculum planning, 60-second revision, museum tours, and praise rewards &mdash; all free with zero student accounts.
            </p>
          </div>
        </div>

        <div class="schools-tools-grid" aria-label="Free HistoryStep tools and collections">
          ${freeTools
            .map(
              (tool) => `
          <a
            ${tool.id ? `id="${escapeHtml(tool.id)}" ` : ''}href="${escapeHtml(tool.href)}"
            class="schools-tool-card"${tool.onclick ? ` onclick="${tool.onclick}"` : ''}
          >
            <div class="schools-tool-card-head">
              <span class="schools-tool-card-title">
                <i class="fa-solid ${escapeHtml(tool.icon)}" aria-hidden="true"></i>
                <span>${escapeHtml(tool.title)}</span>
              </span>
              <span class="schools-tool-count">${escapeHtml(tool.count)}</span>
            </div>
            <p>${escapeHtml(tool.desc)}</p>
          </a>`,
            )
            .join('')}
        </div>
      </section>

      <!-- BAND 4: Collapsed UK Museums Drawer + Collapsed Course Directory + Compact Colleagues, DPO & Share Strip -->
      <details id="schools-uk-museums" class="schools-directory-details">
        <summary class="schools-directory-summary">
          <span class="schools-directory-summary-title">
            <i class="fa-solid fa-map-location-dot" aria-hidden="true"></i>
            <span>Take your pupils to real UK museums</span>
          </span>
          <span class="schools-directory-summary-meta">
            <span>Free-entry venues &amp; printable A4 Spotter Trails</span>
            <i class="fa-solid fa-chevron-down schools-directory-chevron" aria-hidden="true"></i>
          </span>
        </summary>
        <div class="schools-directory-body">
          <div class="schools-directory-bar" style="flex-wrap:wrap;gap:10px;">
            <span>Over 100 HistoryStep objects and paintings live in free-entry UK museums — ideal for school trips or family weekend visits.</span>
            <a
              href="/?view=museum&amp;tab=uk"
              class="schools-btn schools-btn-primary schools-uk-map-cta"
              onclick="if(window.hhOpenSeeItReal){event.preventDefault();window.hhOpenSeeItReal();}"
            >
              <span>Open UK Museum Map &amp; Spotter Trails &rarr;</span>
            </a>
          </div>
          <div id="schools-uk-museums-grid" class="schools-courses-grid" style="margin-top:12px;">
            <span class="schools-section-lead">Loading UK venues&hellip;</span>
          </div>
        </div>
      </details>

      <details id="schools-directory" class="schools-directory-details">
        <summary class="schools-directory-summary">
          <span class="schools-directory-summary-title">
            <i class="fa-solid fa-list-check" aria-hidden="true"></i>
            <span>Browse all ${totalCourses} courses</span>
          </span>
          <span class="schools-directory-summary-meta">
            <span>${primaryRoutes.length} Primary &bull; ${ks3Routes.length} KS3 &bull; ${gcseRoutes.length} GCSE &bull; ${igcseRoutes.length} IGCSE</span>
            <i class="fa-solid fa-chevron-down schools-directory-chevron" aria-hidden="true"></i>
          </span>
        </summary>

        <div class="schools-directory-body">
          <div class="schools-directory-bar">
            <span>Printable overview:</span>
            <a href="${escapeHtml(wholeSchoolOverviewPdf)}" target="_blank" rel="noopener" class="schools-inline-link">Course Catalogue (3p PDF)</a>
            <span>&middot;</span>
            <span>${VERIFIED_STATS.lessons.toLocaleString()} enquiry lessons across KS1&ndash;IGCSE</span>
          </div>

          <div class="schools-directory-section" aria-label="Complete course directory">
            <div>
              <h2 class="schools-directory-heading">
                Primary History: KS1 (${ks1Routes.length} Units) &amp; KS2 (${ks2Routes.length} Units)
              </h2>
              <div class="schools-courses-grid">
                ${renderCoursePills(primaryRoutes)}
              </div>
            </div>

            <div>
              <h2 class="schools-directory-heading">
                Key Stage 3: UK National Curriculum (${ks3Routes.length} Courses)
              </h2>
              <div class="schools-courses-grid">
                ${renderCoursePills(ks3Routes)}
              </div>
            </div>

            <div>
              <h2 class="schools-directory-heading">
                Key Stage 4: GCSE (9&ndash;1) &mdash; Edexcel (${edexcelRoutes.length}), AQA (${aqaRoutes.length}) &amp; OCR Ancient History (${ocrRoutes.length})
              </h2>
              <div class="schools-courses-grid">
                ${renderCoursePills(gcseRoutes)}
              </div>
            </div>

            <div>
              <h2 class="schools-directory-heading">
                International GCSE (IGCSE) &mdash; Cambridge 0470/0977 (${igcseCieCount}) &amp; Edexcel 4HI1 (${igcseEdexcelCount})
              </h2>
              <div class="schools-courses-grid">
                ${renderCoursePills(igcseRoutes)}
              </div>
            </div>
          </div>
        </div>
      </details>

      <section id="schools-approval-pack" class="schools-band-card schools-docs-strip" aria-labelledby="schools-docs-heading">
        <div class="schools-docs-head">
          <h2 id="schools-docs-heading" class="schools-docs-title">
            Sharing with colleagues or your DPO?
          </h2>
          <p class="schools-docs-lead">
            Zero student logins, zero ads, strict KS1&ndash;KS2 separation, and ${VERIFIED_STATS.registeredSources.toLocaleString()} registered museum &amp; archive sources. Every document below opens freely.
          </p>
        </div>

        <div class="schools-docs-links" aria-label="Share link, printable overview, privacy documents, and contact links">
          <button
            type="button"
            class="schools-doc-pill schools-doc-pill-share schools-copy-share-btn"
            data-copy-share="true"
            aria-label="Copy link for Teams / Email — link and short summary"
          >
            <i class="fa-solid fa-share-nodes" aria-hidden="true"></i>
            <span>Copy link for Teams / Email</span>
          </button>
          <a href="${escapeHtml(wholeSchoolOverviewPdf)}" target="_blank" rel="noopener" class="schools-doc-pill">
            <i class="fa-solid fa-file-pdf" aria-hidden="true"></i>
            <span>Course Catalogue (3p PDF)</span>
          </a>
          <a href="${escapeHtml(hodBriefPdf)}" target="_blank" rel="noopener" class="schools-doc-pill">
            <i class="fa-solid fa-file-pdf" aria-hidden="true"></i>
            <span>1-Page Dept Guide (PDF)</span>
          </a>
          <a href="${escapeHtml(dpoSummaryPdf)}" target="_blank" rel="noopener" class="schools-doc-pill">
            <i class="fa-solid fa-shield-halved" aria-hidden="true"></i>
            <span>1-Page DPO Summary (PDF)</span>
          </a>
          <a href="/master_rights_register.html" class="schools-doc-pill">
            <i class="fa-solid fa-scale-balanced" aria-hidden="true"></i>
            <span>Master Rights Register</span>
          </a>
          <a href="/privacy" class="schools-doc-pill">
            <i class="fa-solid fa-lock" aria-hidden="true"></i>
            <span>Privacy</span>
          </a>
          <a href="/terms" class="schools-doc-pill">
            <i class="fa-solid fa-file-lines" aria-hidden="true"></i>
            <span>Terms</span>
          </a>
          <a href="https://www.youtube.com/@historystep" target="_blank" rel="noopener noreferrer" class="schools-doc-pill">
            <i class="fa-brands fa-youtube" style="color: #dc2626;" aria-hidden="true"></i>
            <span>YouTube</span>
          </a>
          <a href="mailto:contact@historystep.co.uk" class="schools-doc-pill">
            <i class="fa-solid fa-envelope" aria-hidden="true"></i>
            <span>contact@historystep.co.uk</span>
          </a>
          <button
            type="button"
            class="schools-doc-pill schools-copy-email-btn"
            data-copy-email="contact@historystep.co.uk"
            aria-label="Copy email address contact@historystep.co.uk"
          >
            <i class="fa-regular fa-copy" aria-hidden="true"></i>
            <span>Copy email</span>
          </button>
        </div>
      </section>
    </article>
  `;

  wireShowcaseInteractions(container, { isIntlActive });
}
