/**
 * Paper 2 Option P3 (1HI0/P3): The American West, c1835–c1895
 * 3-Era Interactive Chronological Frontier Atlas, Dual-Naming Guide & Living Timeline Launcher
 *
 * Built with 10m Natural Earth & 20m US Census d3-geo Conic Equal-Area cartography.
 * Auto-syncs to the active lesson (KT1: Lessons 1–4, KT2: Lessons 5–8, KT3: Lessons 9–12),
 * supports smooth drag-to-pan, wheel/button zoom, keyboard shortcuts ('M', '+', '-', '0', 'Esc'),
 * Dual-Naming Indigenous & US federal place-name cards, and a 1-click Living Timeline launcher.
 */

import { getAssetUrl } from './engine/assets.js';

export const AW_ERA_ORDER = [
  'kt1_early_settlement',
  'kt2_development_plains',
  'kt3_conflicts_conquest',
];

export const AW_LESSON_ERA_MAP = {
  0: 'kt1_early_settlement',
  1: 'kt1_early_settlement',
  2: 'kt1_early_settlement',
  3: 'kt1_early_settlement',
  4: 'kt2_development_plains',
  5: 'kt2_development_plains',
  6: 'kt2_development_plains',
  7: 'kt2_development_plains',
  8: 'kt3_conflicts_conquest',
  9: 'kt3_conflicts_conquest',
  10: 'kt3_conflicts_conquest',
  11: 'kt3_conflicts_conquest',
};

export const AW_ATLAS_ERAS = {
  kt1_early_settlement: {
    id: 'kt1_early_settlement',
    pillLabel: 'KT 1: c1835–1862',
    shortTag: 'Early Settlement & Trails',
    lessonIndex: 0,
    title: 'Key Topic 1: Indigenous Homelands, Overland Trails & the 1851 Treaties (c1835–c1862)',
    subtitle: 'Permanent Indian Frontier (95°W), Oregon/Mormon/California Trails, 1849 Gold Rush & First Fort Laramie Treaty (1851)',
    image: '/images/american_west/atlas/aw_atlas_era_1_early_settlement_1835_62.svg',
    scaleInsight:
      'Spanning over 2,000 miles from Independence, Missouri to Oregon and California, overland wagon trails sliced directly across semi-arid Plains buffalo hunting lands once promised behind the 1834 Permanent Indian Frontier.',
    dualNamingNote:
      'Pahá Sápa ("The Heart of Everything That Is" / Black Hills) • Indian Territory (Oklahoma) • Platte River ("Nebraskier" / Flat Water)',
    flashpoints: [
      {
        badge: 'c1835–1850',
        title: 'Plains Homelands & Permanent Indian Frontier',
        detail: 'Lakota Sioux, Cheyenne, Arapaho, Crow, and Pawnee bands followed seasonal buffalo migrations west of the 95th meridian line set in 1834.',
      },
      {
        badge: '1836–1849',
        title: 'Oregon Trail, South Pass & Sutter’s Mill',
        detail: 'Following the 1837 financial crash and 1848 California gold strike, over 300,000 migrants Funnelled through South Pass in the Rockies.',
      },
      {
        badge: '1846–1847',
        title: 'Donner Pass Disaster vs Salt Lake Valley',
        detail: 'Hastings Cutoff trapped the Donner Party in Sierra snows, while Brigham Young’s disciplined Mormon companies irrigated the Great Salt Lake.',
      },
      {
        badge: 'Feb & Sept 1851',
        title: 'Fort Laramie Treaty & Appropriations Act',
        detail: 'Mapped fixed tribal territories and $50,000 annuities in return for safe trail corridors while funding bounded reservations.',
      },
    ],
    discussion: 'Why did annexing Oregon (1846) and California (1848) immediately turn the Great Plains from a "Permanent Indian Frontier" into a transit corridor?',
  },
  kt2_development_plains: {
    id: 'kt2_development_plains',
    pillLabel: 'KT 2: c1862–1876',
    shortTag: 'Railroads, Cattle & Wars',
    lessonIndex: 4,
    title: 'Key Topic 2: Transcontinental Railroads, Cattle Trails & Plains Wars (c1862–c1876)',
    subtitle: '1869 Promontory Link, Goodnight-Loving & Chisholm Trails, Abilene, Sand Creek (1864), Red Cloud’s War & 1868 Treaty',
    image: '/images/american_west/atlas/aw_atlas_era_2_development_plains_1862_76.svg',
    scaleInsight:
      'Linking Omaha and Sacramento at Promontory Point in May 1869 shrank a six-month wagon journey to seven days, turned Kansas railheads like Abilene into cattle boomtowns, and split Plains buffalo herds in two.',
    dualNamingNote:
      'Big Sandy Creek (Sand Creek Massacre, Nov 1864) • Pahá Sápa / Black Hills (Great Sioux Reservation, 1868) • Powder River Country (Bozeman Trail)',
    flashpoints: [
      {
        badge: '1862 & May 1869',
        title: 'Homestead Act & Promontory Summit',
        detail: '160-acre Homestead plots and 45m acres of Union/Central Pacific railroad land grants drew hundreds of thousands of farmers onto the Plains.',
      },
      {
        badge: '1866–1872',
        title: 'Goodnight-Loving, Chisholm Trail & Abilene',
        detail: 'Texas Longhorns trailed north to Joseph McCoy’s Abilene railhead and John Iliff’s Colorado open range, bringing marshals Smith and Hickok.',
      },
      {
        badge: '1862 & Nov 1864',
        title: 'Minnesota Dakota War & Big Sandy Creek (Sand Creek)',
        detail: 'Starvation sparked Little Crow’s 1862 uprising; in Colorado, Colonel Chivington massacred over 150 peaceful Cheyenne at Sand Creek.',
      },
      {
        badge: '1866–1868',
        title: 'Bozeman Trail, Red Cloud’s War & 1868 Treaty',
        detail: 'Red Cloud’s siege forced the US Army to abandon three Bozeman forts and recognise the Great Sioux Reservation including Pahá Sápa.',
      },
    ],
    discussion: 'How did the intersection of east–west railroads and north–south cattle trails transform both white settlement and Indigenous survival between 1862 and 1876?',
  },
  kt3_conflicts_conquest: {
    id: 'kt3_conflicts_conquest',
    pillLabel: 'KT 3: c1876–1895',
    shortTag: 'Conquest & Frontier Closure',
    lessonIndex: 8,
    title: 'Key Topic 3: Little Bighorn to Wounded Knee, Range Wars & Closure of the Frontier (c1876–c1895)',
    subtitle: 'Greasy Grass / Little Bighorn (1876), 1879 Exodusters, Buffalo Extermination (1883), Dawes Act (1887), Wounded Knee (1890) & Oklahoma (1893)',
    image: '/images/american_west/atlas/aw_atlas_era_3_conflicts_conquest_1876_95.svg',
    scaleInsight:
      'Between 1876 and 1893, extermination of the northern buffalo herd, winter army campaigns, Dawes individual allotments, and the Oklahoma Land Runs shattered reservations into small islands and closed the frontier.',
    dualNamingNote:
      'Greasy Grass / Little Bighorn (25 June 1876) • Čhaŋkpé Ópi / Wounded Knee Creek (29 Dec 1890) • Unassigned Lands & Cherokee Outlet / Oklahoma (1889–93)',
    flashpoints: [
      {
        badge: '25 June 1876',
        title: 'Greasy Grass / Battle of the Little Bighorn',
        detail: 'Following the 1874 Black Hills gold rush, Sitting Bull and Crazy Horse wiped out Custer’s split 7th Cavalry detachment—triggering ruthless US winter retaliation.',
      },
      {
        badge: '1879 & 1886–87',
        title: 'Kansas Exodusters & End of the Open Range',
        detail: '40,000 Black Exodusters migrated to Kansas (Nicodemus), while the -55°C winter of 1886–87 ended open-range ranching ahead of the 1892 Johnson County War.',
      },
      {
        badge: '1883 & Feb 1887',
        title: 'Buffalo Extermination & Dawes Allotment Act',
        detail: 'Hide hunters destroyed the northern herd by 1883; the 1887 Dawes Act broke tribal reservations into 160-acre individual plots and sold off "surplus" land.',
      },
      {
        badge: 'Dec 1890 & 1893',
        title: 'Čhaŋkpé Ópi (Wounded Knee) & Oklahoma Land Rush',
        detail: '7th Cavalry Hotchkiss guns killed 250+ Lakota Ghost Dancers in Dec 1890, and 100,000 settlers raced into the Cherokee Outlet in Sept 1893.',
      },
    ],
    discussion: 'Why did Indigenous tactical victory at Greasy Grass (Little Bighorn) in 1876 accelerate total military, economic, and legal dispossession by 1893?',
  },
};

let currentEraKey = 'kt1_early_settlement';
let currentZoom = 1;
let panX = 0;
let panY = 0;
let isDragging = false;
let startX = 0;
let startY = 0;
let startPanX = 0;
let startPanY = 0;

function resolveAwAtlasEra(opts = {}) {
  if (opts.eraKey && AW_ATLAS_ERAS[opts.eraKey]) return opts.eraKey;
  const idx =
    typeof opts.lessonIndex === 'number'
      ? opts.lessonIndex
      : typeof window !== 'undefined' && typeof window.currentLessonIndex === 'number'
        ? window.currentLessonIndex
        : 0;
  return AW_LESSON_ERA_MAP[idx] || 'kt1_early_settlement';
}

function injectAwAtlasStyles() {
  if (document.getElementById('aw-frontier-atlas-styles')) return;
  const style = document.createElement('style');
  style.id = 'aw-frontier-atlas-styles';
  style.textContent = `
    .aw-atlas-pill-bar {
      display: flex;
      align-items: center;
      gap: 8px;
      overflow-x: auto;
      scrollbar-width: thin;
      padding-bottom: 2px;
    }
    .aw-era-pill-btn {
      background: #1c1917;
      color: #e7e5e4;
      border: 1.2px solid #44403c;
      border-radius: 7px;
      padding: 6px 12px;
      font-family: 'Inter', -apple-system, sans-serif;
      font-size: 0.77rem;
      font-weight: 800;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 7px;
      white-space: nowrap;
      transition: all 0.15s ease;
    }
    .aw-era-pill-btn:hover {
      border-color: #f59e0b;
      color: #ffffff;
    }
    .aw-era-pill-btn.is-active {
      background: #b45309;
      border-color: #fcd34d;
      color: #ffffff;
      box-shadow: 0 2px 10px rgba(180, 83, 9, 0.45);
    }
    .aw-era-pill-tag {
      font-size: 0.68rem;
      font-weight: 700;
      opacity: 0.95;
      background: rgba(12, 10, 9, 0.4);
      padding: 1px 6px;
      border-radius: 4px;
    }
    .aw-atlas-body-grid {
      flex: 1;
      min-height: 0;
      display: grid;
      grid-template-columns: minmax(0, 1fr) 355px;
      overflow: hidden;
      background: #0c0a09;
    }
    @media (max-width: 1024px) {
      .aw-atlas-body-grid {
        grid-template-columns: 1fr;
        grid-template-rows: minmax(240px, 1fr) 255px;
      }
    }
    .aw-fp-card {
      background: #1c1917;
      border: 1px solid #292524;
      border-left: 3.5px solid #f59e0b;
      border-radius: 7px;
      padding: 8px 10px;
      margin-bottom: 8px;
    }
  `;
  document.head.appendChild(style);
}

function renderAwEraPillsHTML() {
  return AW_ERA_ORDER.map((key) => {
    const era = AW_ATLAS_ERAS[key];
    const active = key === currentEraKey;
    return `
      <button type="button" role="tab" aria-selected="${active ? 'true' : 'false'}"
        class="aw-era-pill-btn${active ? ' is-active' : ''}"
        data-aw-era="${key}"
        onclick="window.switchAwFrontierAtlasEra('${key}');">
        <span>${era.pillLabel}</span>
        <span class="aw-era-pill-tag">${era.shortTag}</span>
      </button>`;
  }).join('');
}

function renderAwSidebarHTML(era) {
  return `
    <div style="background: rgba(180,83,9,0.16); border: 1px solid rgba(251,191,36,0.35); border-radius: 7px; padding: 8px 10px; margin-bottom: 8px;">
      <div style="font-size: 0.66rem; font-weight: 900; text-transform: uppercase; letter-spacing: 0.5px; color: #fbbf24; margin-bottom: 3px;">
        <i class="fa-solid fa-compass"></i> Continental Geography &amp; Scale
      </div>
      <div style="font-size: 0.78rem; line-height: 1.42; color: #f5f5f4; font-weight: 600;">
        ${era.scaleInsight}
      </div>
    </div>
    <div style="background: rgba(13,148,136,0.15); border: 1px solid rgba(45,212,191,0.35); border-radius: 7px; padding: 7px 10px; margin-bottom: 10px;">
      <div style="font-size: 0.65rem; font-weight: 900; text-transform: uppercase; letter-spacing: 0.45px; color: #5eead4; margin-bottom: 2px;">
        <i class="fa-solid fa-feather-pointed"></i> Indigenous &amp; Federal Dual-Naming
      </div>
      <div style="font-size: 0.74rem; line-height: 1.38; color: #ccfbf1;">
        ${era.dualNamingNote}
      </div>
    </div>
    <div style="font-size: 0.68rem; font-weight: 900; text-transform: uppercase; letter-spacing: 0.5px; color: #a8a29e; margin-bottom: 6px;">
      Key Frontier Flashpoints (${era.pillLabel})
    </div>
    ${era.flashpoints
      .map(
        (fp) => `
      <div class="aw-fp-card">
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 6px; margin-bottom: 2px;">
          <strong style="font-size: 0.81rem; color: #fafaf9;">${fp.title}</strong>
          <span style="font-size: 0.65rem; font-weight: 800; color: #fcd34d; background: rgba(245,158,11,0.18); padding: 1px 6px; border-radius: 4px; white-space: nowrap;">${fp.badge}</span>
        </div>
        <div style="font-size: 0.75rem; line-height: 1.42; color: #d6d3d1;">${fp.detail}</div>
      </div>`,
      )
      .join('')}
    <div style="background: rgba(245,158,11,0.12); border-left: 3.5px solid #f59e0b; border-radius: 6px; padding: 8px 10px; margin-top: 8px;">
      <div style="font-size: 0.66rem; font-weight: 900; text-transform: uppercase; letter-spacing: 0.45px; color: #fbbf24; margin-bottom: 2px;">
        Class Discussion
      </div>
      <div style="font-size: 0.77rem; line-height: 1.42; color: #fde68a; font-style: italic;">
        ${era.discussion}
      </div>
    </div>
  `;
}

function updateAwMapTransform() {
  const stage = document.getElementById('aw-map-stage');
  const zoomLbl = document.getElementById('aw-map-zoom-level');
  if (stage) {
    stage.style.transform = `translate(${panX}px, ${panY}px) scale(${currentZoom})`;
  }
  if (zoomLbl) {
    zoomLbl.textContent = `${Math.round(currentZoom * 100)}%`;
  }
}

function ensureAwAtlasModalInDOM() {
  injectAwAtlasStyles();
  let modal = document.getElementById('aw-frontier-atlas-modal');
  if (modal) return modal;

  const initialEra = AW_ATLAS_ERAS[currentEraKey] || AW_ATLAS_ERAS.kt1_early_settlement;

  modal = document.createElement('div');
  modal.id = 'aw-frontier-atlas-modal';
  modal.style.cssText =
    'display: none; position: fixed; inset: 0; z-index: 100050; background: rgba(12, 10, 9, 0.92); backdrop-filter: blur(8px); align-items: center; justify-content: center; padding: 10px; box-sizing: border-box; font-family: "Inter", -apple-system, BlinkMacSystemFont, sans-serif;';

  modal.innerHTML = `
    <div style="background: #141210; border: 1.5px solid #292524; border-radius: 12px; width: 98vw; max-width: 1580px; height: 95vh; display: flex; flex-direction: column; overflow: hidden; box-shadow: 0 25px 60px -12px rgba(0,0,0,0.88); color: #fafaf9;">
      <div style="padding: 9px 16px 8px; background: #0c0a09; border-bottom: 1px solid #292524; display: flex; flex-direction: column; gap: 8px;">
        <div style="display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap;">
          <div style="display: flex; align-items: center; gap: 10px; min-width: 0; flex: 1;">
            <div style="background: #b45309; color: #ffffff; width: 32px; height: 32px; border-radius: 7px; display: flex; align-items: center; justify-content: center; font-size: 0.95rem; flex-shrink: 0;">
              <i class="fa-solid fa-compass"></i>
            </div>
            <div style="min-width: 0;">
              <div style="display: flex; align-items: center; gap: 8px; min-width: 0;">
                <h3 id="aw-atlas-title" style="margin: 0; font-size: 0.98rem; font-weight: 800; color: #ffffff; min-width: 0;">
                  ${initialEra.title}
                </h3>
                <span style="background: #78350f; color: #fef3c7; font-size: 0.64rem; font-weight: 800; padding: 2px 7px; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.5px; flex-shrink: 0;">3-Era Frontier Atlas (1HI0/P3)</span>
              </div>
              <div id="aw-atlas-subtitle" style="font-size: 0.72rem; color: #a8a29e; margin-top: 1px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                ${initialEra.subtitle}
              </div>
            </div>
          </div>

          <div style="display: flex; align-items: center; gap: 8px; flex-shrink: 0; flex-wrap: wrap;">
            <div style="display: flex; align-items: center; gap: 4px; background: #1c1917; padding: 2px 4px; border-radius: 6px; border: 1px solid #44403c;">
              <button type="button" onclick="window.zoomAwFrontierAtlas(0.25);" style="background: #292524; color: #fff; border: 1px solid #57534e; width: 27px; height: 27px; border-radius: 4px; cursor: pointer; font-weight: 900;" title="Zoom In (+)">+</button>
              <button type="button" onclick="window.zoomAwFrontierAtlas(-0.25);" style="background: #292524; color: #fff; border: 1px solid #57534e; width: 27px; height: 27px; border-radius: 4px; cursor: pointer; font-weight: 900;" title="Zoom Out (-)">−</button>
              <button type="button" onclick="window.resetAwFrontierAtlasZoom();" style="background: #292524; color: #e7e5e4; border: 1px solid #57534e; padding: 0 8px; height: 27px; border-radius: 4px; cursor: pointer; font-size: 0.71rem; font-weight: 700;" title="Reset View (0)">Reset ↺</button>
              <span id="aw-map-zoom-level" style="font-size: 0.72rem; font-weight: 700; color: #fbbf24; min-width: 42px; text-align: center;">100%</span>
            </div>

            <button type="button" onclick="window.launchAwTimelineFromAtlas();" style="background: linear-gradient(135deg, #b45309 0%, #7c2d12 100%); color: #ffffff; border: 1px solid #fcd34d; padding: 0 11px; height: 29px; border-radius: 6px; cursor: pointer; font-size: 0.73rem; font-weight: 800; display: inline-flex; align-items: center; gap: 6px;" title="Open Chronological &amp; 4-Strand Thematic Living Timeline (c1835–c1895)">
              <i class="fa-solid fa-clock-rotate-left"></i> <span>Chronological + Thematic Timeline &rarr;</span>
            </button>

            <button type="button" aria-label="Close Frontier Atlas" onclick="window.closeAwFrontierAtlasModal();" style="background: #1c1917; color: #d6d3d1; border: 1px solid #44403c; width: 32px; height: 32px; border-radius: 6px; cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 1.2rem;" title="Close Atlas (Esc)">
              &times;
            </button>
          </div>
        </div>

        <div id="aw-atlas-pill-bar" class="aw-atlas-pill-bar" role="tablist" aria-label="American West Key Topic Eras">
          ${renderAwEraPillsHTML()}
        </div>
      </div>

      <div class="aw-atlas-body-grid">
        <div id="aw-map-viewport" style="position: relative; overflow: hidden; background: #0c0a09; cursor: grab; display: flex; align-items: center; justify-content: center; user-select: none; padding: 10px;">
          <div id="aw-map-stage" style="transform-origin: center center; transition: transform 0.08s linear;">
            <img id="aw-atlas-img" src="${getAssetUrl(initialEra.image)}" alt="${initialEra.title}" style="max-height: calc(95vh - 156px); max-width: 100%; width: auto; height: auto; object-fit: contain; display: block; border-radius: 6px; background: #f8fafc; box-shadow: 0 12px 42px rgba(0,0,0,0.85); pointer-events: none;" draggable="false"/>
          </div>
        </div>

        <aside id="aw-atlas-sidebar" style="background: #0c0a09; border-left: 1px solid #292524; overflow-y: auto; padding: 12px 13px;">
          ${renderAwSidebarHTML(initialEra)}
        </aside>
      </div>

      <div style="padding: 7px 16px; background: #0c0a09; border-top: 1px solid #292524; font-size: 0.72rem; color: #a8a29e; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px;">
        <span><strong>American West Era Atlas (c1835–c1895):</strong> Switch across KT1, KT2 &amp; KT3 to trace Indigenous homelands, trails, railroads &amp; reservations &bull; Drag to pan &bull; Scroll or +/− to zoom</span>
        <span style="color: #fbbf24; font-weight: 700;">Press <kbd style="background:#1c1917;padding:1px 4px;border-radius:3px;border:1px solid #44403c;">M</kbd> or <kbd style="background:#1c1917;padding:1px 4px;border-radius:3px;border:1px solid #44403c;">Esc</kbd> to toggle</span>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  const viewport = modal.querySelector('#aw-map-viewport');
  if (viewport) {
    viewport.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return;
      isDragging = true;
      startX = e.clientX;
      startY = e.clientY;
      startPanX = panX;
      startPanY = panY;
      viewport.style.cursor = 'grabbing';
    });
    window.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      panX = startPanX + (e.clientX - startX);
      panY = startPanY + (e.clientY - startY);
      updateAwMapTransform();
    });
    window.addEventListener('mouseup', () => {
      if (isDragging) {
        isDragging = false;
        const vp = document.getElementById('aw-map-viewport');
        if (vp) vp.style.cursor = 'grab';
      }
    });
    viewport.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        const delta = e.deltaY < 0 ? 0.18 : -0.18;
        currentZoom = Math.min(Math.max(0.65, parseFloat((currentZoom + delta).toFixed(2))), 4.0);
        updateAwMapTransform();
      },
      { passive: false },
    );
  }

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeAwFrontierAtlasModal();
  });

  return modal;
}

export function switchAwFrontierAtlasEra(eraKey) {
  if (!AW_ATLAS_ERAS[eraKey]) return;
  currentEraKey = eraKey;
  currentZoom = 1;
  panX = 0;
  panY = 0;
  const era = AW_ATLAS_ERAS[eraKey];

  const titleEl = document.getElementById('aw-atlas-title');
  const subEl = document.getElementById('aw-atlas-subtitle');
  const imgEl = document.getElementById('aw-atlas-img');
  const pillBar = document.getElementById('aw-atlas-pill-bar');
  const sidebar = document.getElementById('aw-atlas-sidebar');

  if (titleEl) titleEl.textContent = era.title;
  if (subEl) subEl.textContent = era.subtitle;
  if (imgEl) {
    imgEl.src = getAssetUrl(era.image);
    imgEl.alt = era.title;
  }
  if (pillBar) pillBar.innerHTML = renderAwEraPillsHTML();
  if (sidebar) sidebar.innerHTML = renderAwSidebarHTML(era);
  updateAwMapTransform();
}

export function openAwFrontierAtlasModal(opts) {
  currentEraKey = resolveAwAtlasEra(opts);
  ensureAwAtlasModalInDOM();
  switchAwFrontierAtlasEra(currentEraKey);
  const modal = document.getElementById('aw-frontier-atlas-modal');
  if (modal) {
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
  }
}

export function closeAwFrontierAtlasModal() {
  const modal = document.getElementById('aw-frontier-atlas-modal');
  if (modal) {
    modal.style.display = 'none';
    document.body.style.overflow = '';
  }
}

export function zoomAwFrontierAtlas(delta) {
  currentZoom = Math.min(Math.max(0.65, parseFloat((currentZoom + delta).toFixed(2))), 4.0);
  updateAwMapTransform();
}

export function resetAwFrontierAtlasZoom() {
  currentZoom = 1;
  panX = 0;
  panY = 0;
  updateAwMapTransform();
}

export function launchAwTimelineFromAtlas() {
  closeAwFrontierAtlasModal();
  if (typeof window.saveUnitReturnOrigin === 'function') window.saveUnitReturnOrigin();
  if (typeof window.switchView === 'function') {
    window.switchView('timeline', 'american_west');
  } else if (typeof window.navigateTo === 'function') {
    window.navigateTo('timeline');
  }
}

export function initAwFrontierAtlasHotkeys() {
  if (typeof window === 'undefined' || window._awAtlasHotkeysAttached) return;
  window._awAtlasHotkeysAttached = true;

  window.addEventListener('keydown', (e) => {
    const active = document.activeElement;
    if (
      active &&
      (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.isContentEditable)
    ) {
      return;
    }
    const modal = document.getElementById('aw-frontier-atlas-modal');
    const isVisible = modal && modal.style.display === 'flex';

    if (e.key === 'm' || e.key === 'M') {
      if (isVisible) {
        closeAwFrontierAtlasModal();
        return;
      }
      if (window.currentUnitId === 'american_west') {
        openAwFrontierAtlasModal({ lessonIndex: window.currentLessonIndex });
      }
      return;
    }

    if (isVisible) {
      if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        zoomAwFrontierAtlas(0.25);
      } else if (e.key === '-' || e.key === '_') {
        e.preventDefault();
        zoomAwFrontierAtlas(-0.25);
      } else if (e.key === '0') {
        e.preventDefault();
        resetAwFrontierAtlasZoom();
      } else if (e.key === 'Escape') {
        closeAwFrontierAtlasModal();
      }
    }
  });
}

if (typeof window !== 'undefined') {
  window.openAwFrontierAtlasModal = openAwFrontierAtlasModal;
  window.closeAwFrontierAtlasModal = closeAwFrontierAtlasModal;
  window.switchAwFrontierAtlasEra = switchAwFrontierAtlasEra;
  window.zoomAwFrontierAtlas = zoomAwFrontierAtlas;
  window.resetAwFrontierAtlasZoom = resetAwFrontierAtlasZoom;
  window.launchAwTimelineFromAtlas = launchAwTimelineFromAtlas;
}
