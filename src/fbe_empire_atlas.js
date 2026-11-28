/**
 * The First British Empire (1600–1838)
 * 7-Era Interactive Historical Atlas, Flashpoint Dispatch & Living Timeline Launcher
 *
 * Built with 10m & 50m Natural Earth d3-geo vector cartography across all 7 enquiries.
 * Auto-syncs to the active lesson (Enquiry 1..7), supports smooth drag-to-pan,
 * wheel/pinch zoom, keyboard shortcuts ('M', '+', '-', '0', 'Esc'), and interactive
 * Flashpoint Dispatch Cards alongside a 1-click Living Timeline launcher.
 */

import { getAssetUrl } from './engine/assets.js';

export const FBE_ERA_ORDER = [
  '1600_bengal',
  '1672_atlantic',
  '1739_jamaica',
  '1763_colonies',
  '1783_loyalists',
  '1807_haiti',
  '1838_emancipation',
];

export const FBE_LESSON_ERA_MAP = {
  0: '1600_bengal',
  1: '1672_atlantic',
  2: '1739_jamaica',
  3: '1763_colonies',
  4: '1783_loyalists',
  5: '1807_haiti',
  6: '1838_emancipation',
};

export const FBE_ATLAS_ERAS = {
  '1600_bengal': {
    id: '1600_bengal',
    pillLabel: '1600–1765',
    shortTag: 'Enq 1 • Bengal',
    lessonIndex: 0,
    title: 'East India Company Factories, Mughal India & The Diwani of Bengal (1600–1765)',
    subtitle: 'Cape of Good Hope Monopoly Route, Armed Presidency Forts, Battle of Plassey (1757) & 20m Bengali Taxpayers',
    image: '/images/ks3_fbe/atlas/fbe_atlas_era_1_bengal.svg',
    scaleInsight:
      'In 1700, Mughal India produced roughly 25% of all manufactured goods on Earth and governed 100 million people—twenty times England’s population.',
    flashpoints: [
      {
        badge: '31 Dec 1600',
        title: 'London Royal Charter',
        detail: 'Queen Elizabeth I granted 218 London merchants a commercial monopoly on all English trade east of the Cape of Good Hope.',
      },
      {
        badge: '1612–1690',
        title: 'Surat, Madras, Bombay & Calcutta',
        detail: 'Operating at first by Mughal imperial permission, the Company fortified coastal warehouses ("factories") guarded by hired Indian sepoys.',
      },
      {
        badge: '23 June 1757',
        title: 'Plassey & Mir Jafar’s Pact',
        detail: 'Robert Clive bribed commander Mir Jafar and allied with Jagat Seth bankers to overthrow Nawab Siraj ud-Daulah during a monsoon battle.',
      },
      {
        badge: 'August 1765',
        title: 'Treaty of Allahabad (The Diwani)',
        detail: 'Mughal Emperor Shah Alam II granted the Company legal right to collect land taxes across Bengal, Bihar, and Orissa—funding a 200,000-strong army.',
      },
    ],
    discussion: 'Why was seizing the 1765 Diwani tax scroll even more transformative than winning the Battle of Plassey?',
  },
  '1672_atlantic': {
    id: '1672_atlantic',
    pillLabel: '1672–1783',
    shortTag: 'Enq 2 • Middle Passage',
    lessonIndex: 1,
    title: 'The Atlantic Triangular System, Middle Passage & The 1783 Zong Trial (1672–1783)',
    subtitle: 'Liverpool & Bristol Slave Ships, West African Coastal Forts, British Runaway Notices & Chattel Insurance Law',
    image: '/images/ks3_fbe/atlas/fbe_atlas_era_2_triangular_trade.svg',
    scaleInsight:
      'Between 1640 and 1807, British ships forcibly carried roughly 3.1 million African men, women, and children across the Atlantic; around 400,000 died at sea.',
    flashpoints: [
      {
        badge: '1672 & 1713',
        title: 'Royal African Co. & Spanish Asiento',
        detail: 'Backed by King Charles II, the Duke of York, and the 1713 Treaty of Utrecht Asiento, the British state made human trafficking official policy.',
      },
      {
        badge: 'Leg 1 → Leg 2',
        title: 'Cape Coast Castle, Ouidah & Biafra',
        detail: 'British ships traded Birmingham muskets, iron bars, and cloth for captives held in coastal barracoons before the 6–12 week Middle Passage.',
      },
      {
        badge: '1700–1780',
        title: 'Slavery & Flight Inside Mainland Britain',
        detail: 'Over 800 British newspaper "runaway" notices prove captives were held in London, Bristol, Liverpool, and Portsmouth—and resisted on British soil.',
      },
      {
        badge: '1781–1783',
        title: 'The Slave Ship Zong Scandal',
        detail: 'West of Jamaica, Captain Collingwood drowned 133 chained captives so Liverpool owners could claim £30 per person in marine cargo insurance.',
      },
    ],
    discussion: 'How does mapping all three Atlantic legs disprove the claim that slavery only enriched distant Caribbean planters?',
  },
  '1739_jamaica': {
    id: '1739_jamaica',
    pillLabel: '1655–1740',
    shortTag: 'Enq 3 • Jamaica Relief',
    lessonIndex: 2,
    title: 'Jamaica’s Physical Geography: Sugar Lowlands vs Maroon Strongholds (1655–1740)',
    subtitle: 'Coastal Cane Estates, Cockpit Country Sinkholes, Queen Nanny’s 2,256m Blue Mountains & 1739 Sovereignty Treaties',
    image: '/images/ks3_fbe/atlas/fbe_atlas_era_3_jamaica_maroons.svg',
    scaleInsight:
      'Terrain shaped survival: flat alluvial plains bred brutal sugar estates, whereas impenetrable 2,000m rainforest ridges shielded free Maroon towns.',
    flashpoints: [
      {
        badge: '1655–1730',
        title: 'Spanish Town, Kingston & Montego Bay',
        detail: 'After Cromwell seized Jamaica from Spain in 1655, coastal plains were stripped into monoculture sugar estates worked under the brutal gang system.',
      },
      {
        badge: 'East Interior',
        title: 'Nanny Town (Blue Mountains)',
        detail: 'High in rain-soaked 2,000m ravines, Queen Nanny’s Windward Maroons used leafy camouflage and abeng horn signals to ambush British columns.',
      },
      {
        badge: 'West Interior',
        title: 'Cudjoe’s Town & Cockpit Country',
        detail: 'Jagged limestone sinkholes in western Jamaica sheltered Captain Cudjoe’s Leeward Maroons from heavily armed redcoat expeditions.',
      },
      {
        badge: '1739–1740',
        title: 'Sovereign Land & Difficult Compromise',
        detail: 'Exhausted by casualties and ruined estates, British governors signed treaties recognising Maroon freedom and 1,500+ acres in exchange for returning future runaways.',
      },
    ],
    discussion: 'How did Jamaica’s mountain relief turn Britain’s regular military drill from a strength into a weakness?',
  },
  '1763_colonies': {
    id: '1763_colonies',
    pillLabel: '1763–1773',
    shortTag: 'Enq 4 • 13 Colonies',
    lessonIndex: 3,
    title: 'The 1763 Proclamation Line, Indigenous Lands & Thirteen Colonies (1763–1773)',
    subtitle: 'Appalachian Watershed Boundary, £133m Seven Years’ War Debt, Stamp Act Boycotts & Boston Harbour (342 Tea Chests)',
    image: '/images/ks3_fbe/atlas/fbe_atlas_era_4_thirteen_colonies.svg',
    scaleInsight:
      'Defeating France in 1763 doubled Britain’s North American map on paper—yet left Westminster £133m in debt and trapped between settlers and Indigenous nations.',
    flashpoints: [
      {
        badge: 'Oct 1763',
        title: 'Appalachian Proclamation Line',
        detail: 'Following Pontiac’s War, King George III barred colonial settlers and speculators like George Washington from buying Indigenous land west of the Appalachians.',
      },
      {
        badge: '1765–1766',
        title: 'New York & Williamsburg Boycotts',
        detail: 'Colonists without Westminster MPs rejected the Stamp Act ("No taxation without representation"), cutting British port imports until repeal.',
      },
      {
        badge: 'Dec 1773',
        title: 'Boston Harbour & 342 EIC Chests',
        detail: 'When the 1773 Tea Act granted the East India Company a colonial monopoly, Sons of Liberty dumped £10,000 of tea into Boston Harbour.',
      },
      {
        badge: 'Spring 1774',
        title: 'The Coercive ("Intolerable") Acts',
        detail: 'Closing Boston’s port and imposing military rule united twelve colonies behind Massachusetts rather than isolating it.',
      },
    ],
    discussion: 'Why did winning Quebec and the Ohio Valley in 1763 destabilise rather than secure British rule in America?',
  },
  '1783_loyalists': {
    id: '1783_loyalists',
    pillLabel: '1775–1783',
    shortTag: 'Enq 5 • Black Loyalists',
    lessonIndex: 4,
    title: 'American Independence, Yorktown & The Black Loyalist Diaspora (1775–1792)',
    subtitle: 'Dunmore’s Proclamation (1775), French Blockade at Yorktown (1781) & 3,000 Evacuees in the 1783 Book of Negroes',
    image: '/images/ks3_fbe/atlas/fbe_atlas_era_5_revolution_loyalists.svg',
    scaleInsight:
      'For tens of thousands of enslaved Africans—including people held at Jefferson’s Monticello and Washington’s Mount Vernon—liberty lay with British evacuation ships, not 1776.',
    flashpoints: [
      {
        badge: 'Nov 1775',
        title: 'Virginia & Dunmore’s Proclamation',
        detail: 'Royal Governor Lord Dunmore offered freedom to captives fleeing Patriot enslavers; hundreds fought in the Ethiopian Regiment wearing "Liberty to Slaves" sashes.',
      },
      {
        badge: 'Oct 1781',
        title: 'Siege of Yorktown & Chesapeake Blockade',
        detail: 'Admiral de Grasse’s French fleet sealed off Chesapeake Bay while Franco-American armies forced Cornwallis’s 8,000 troops to surrender.',
      },
      {
        badge: 'Nov 1783',
        title: 'New York → Birchtown, Nova Scotia',
        detail: 'Refusing Washington’s demand to return escaped captives, British officers recorded 3,000 Black Loyalists in the Book of Negroes bound for Nova Scotia and London.',
      },
      {
        badge: 'Jan 1792',
        title: 'Halifax → Freetown, Sierra Leone',
        detail: 'Denied promised farms in freezing Nova Scotia, 1,196 Black Loyalists led by Thomas Peters and Boston King sailed across the Atlantic to establish Freetown.',
      },
    ],
    discussion: 'What does the 1783–1792 route from Virginia to Nova Scotia and Sierra Leone reveal about the limits of both American and British promises?',
  },
  '1807_haiti': {
    id: '1807_haiti',
    pillLabel: '1787–1807',
    shortTag: 'Enq 6 • Haiti & 1807',
    lessonIndex: 5,
    title: 'Revolutionary Saint-Domingue (Haiti) & The 1807 Slave Trade Ban (1787–1807)',
    subtitle: 'Toussaint Louverture, 40,000 British Casualties, Clarkson’s Dockside Evidence, 300k Boycotters & March 1807',
    image: '/images/ks3_fbe/atlas/fbe_atlas_era_6_haiti_1807.svg',
    scaleInsight:
      'Saint-Domingue lies just 180km across the Windward Passage from British Jamaica—making Haiti’s victory an immediate geopolitical shockwave in London.',
    flashpoints: [
      {
        badge: '1787–1792',
        title: 'London, Bristol, Liverpool & 519 Petitions',
        detail: 'Clarkson’s 35,000-mile evidence tour, the Brookes stowage print, Equiano’s 1789 memoir, and 300,000 sugar-boycotting households mobilised Britain.',
      },
      {
        badge: 'Aug 1791',
        title: 'Bois Caïman & Le Cap Uprising',
        detail: 'Half a million enslaved people in French Saint-Domingue—source of 40% of Europe’s sugar—rose up and forged a disciplined army under Toussaint Louverture.',
      },
      {
        badge: '1793–1798',
        title: 'Môle-Saint-Nicolas: Britain’s Disaster',
        detail: 'Prime Minister Pitt invaded Saint-Domingue to seize its sugar plantations; Louverture’s forces and yellow fever inflicted ~40,000 British casualties.',
      },
      {
        badge: '1804 & 1807',
        title: 'Free Haiti & The 1807 Ship Ban',
        detail: 'After Haiti defeated Napoleon in 1804, Westminster banned British slave ships in March 1807—though 700,000 people in British colonies stayed enslaved.',
      },
    ],
    discussion: 'How did events in the Windward Passage between Haiti and Jamaica change minds in Westminster that speeches alone had not?',
  },
  '1838_emancipation': {
    id: '1838_emancipation',
    pillLabel: '1807–1838',
    shortTag: 'Enq 7 • £20m & 1838',
    lessonIndex: 6,
    title: 'West Africa Patrols, Sam Sharpe’s Baptist War, £20m Payout & 1838 Freedom',
    subtitle: 'HMS Black Joke, Demerara (1823), Jamaica (1831–32), UCL T71 Slaveholder Claims & Midnight on 1 August 1838',
    image: '/images/ks3_fbe/atlas/fbe_atlas_era_7_emancipation_1838.svg',
    scaleInsight:
      'Parliament borrowed £20 million (40% of annual state spending) to pay 46,000 British slaveholders—only finished paying off by UK taxpayers in 2015—while freed people received £0.',
    flashpoints: [
      {
        badge: '1808–1860',
        title: 'Freetown & West Africa Squadron',
        detail: 'Warships like HMS Black Joke intercepted illegal slavers and freed 160,000 captives at sea—yet chattel slavery inside British colonies continued.',
      },
      {
        badge: '1816, 1823 & 1831',
        title: 'Barbados, Demerara & Jamaican Baptist War',
        detail: 'Major uprisings—culminating in Deacon Samuel Sharpe’s 60,000-strong Christmas 1831 strike across 200 Jamaican estates—proved slavery could no longer be held down by force.',
      },
      {
        badge: '1833–1837',
        title: 'UCL T71 Ledger: £20m Across Britain',
        detail: 'Compensation flowed not just to magnates like John Gladstone (£106,769) and Harewood (£26,309), but to vicars, widows, and naval families in Bath, Bristol, and Hampshire—fuelling British railways.',
      },
      {
        badge: '1 Aug 1838',
        title: 'Apprenticeship Ended Early',
        detail: 'After Jamaican teen James Williams exposed prison-treadmill brutality in 1837 and women sent 500,000 more signatures, 800,000 people won unconditional legal freedom.',
      },
    ],
    discussion: 'Look at the purple T71 compensation vector returning to Britain: how did Caribbean slavery help finance Victorian industrial Britain?',
  },
};

let currentEraKey = '1600_bengal';
let currentZoom = 1;
let panX = 0;
let panY = 0;
let isDragging = false;
let startX = 0;
let startY = 0;
let startPanX = 0;
let startPanY = 0;

export function resolveFbeAtlasEra(opts) {
  if (opts && typeof opts === 'string' && FBE_ATLAS_ERAS[opts]) return opts;
  if (opts && typeof opts === 'object') {
    if (opts.era && FBE_ATLAS_ERAS[opts.era]) return opts.era;
    if (typeof opts.lessonIndex === 'number' && FBE_LESSON_ERA_MAP[opts.lessonIndex]) {
      return FBE_LESSON_ERA_MAP[opts.lessonIndex];
    }
  }
  if (
    typeof window !== 'undefined' &&
    typeof window.currentLessonIndex === 'number' &&
    FBE_LESSON_ERA_MAP[window.currentLessonIndex]
  ) {
    return FBE_LESSON_ERA_MAP[window.currentLessonIndex];
  }
  return '1600_bengal';
}

function injectFbeAtlasStyles() {
  if (document.getElementById('fbe-empire-atlas-styles')) return;
  const style = document.createElement('style');
  style.id = 'fbe-empire-atlas-styles';
  style.textContent = `
    .fbe-atlas-pill-bar {
      display: flex;
      align-items: center;
      gap: 6px;
      overflow-x: auto;
      scrollbar-width: thin;
      padding-bottom: 2px;
    }
    .fbe-era-pill-btn {
      background: #0f172a;
      color: #cbd5e1;
      border: 1.2px solid #334155;
      border-radius: 7px;
      padding: 5px 10px;
      font-family: 'Inter', -apple-system, sans-serif;
      font-size: 0.75rem;
      font-weight: 800;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      white-space: nowrap;
      transition: all 0.15s ease;
    }
    .fbe-era-pill-btn:hover {
      border-color: #38bdf8;
      color: #ffffff;
    }
    .fbe-era-pill-btn.is-active {
      background: #0284c7;
      border-color: #7dd3fc;
      color: #ffffff;
      box-shadow: 0 2px 10px rgba(2, 132, 199, 0.4);
    }
    .fbe-era-pill-tag {
      font-size: 0.67rem;
      font-weight: 700;
      opacity: 0.9;
      background: rgba(15, 23, 42, 0.35);
      padding: 1px 6px;
      border-radius: 4px;
    }
    .fbe-atlas-body-grid {
      flex: 1;
      min-height: 0;
      display: grid;
      grid-template-columns: minmax(0, 1fr) 335px;
      overflow: hidden;
      background: #030712;
    }
    @media (max-width: 1024px) {
      .fbe-atlas-body-grid {
        grid-template-columns: 1fr;
        grid-template-rows: minmax(240px, 1fr) 245px;
      }
    }
    .fbe-fp-card {
      background: #0f172a;
      border: 1px solid #1e293b;
      border-left: 3.5px solid #38bdf8;
      border-radius: 7px;
      padding: 8px 10px;
      margin-bottom: 8px;
    }
  `;
  document.head.appendChild(style);
}

function renderEraPillsHTML() {
  return FBE_ERA_ORDER.map((key) => {
    const era = FBE_ATLAS_ERAS[key];
    const active = key === currentEraKey;
    return `
      <button type="button" role="tab" aria-selected="${active ? 'true' : 'false'}"
        class="fbe-era-pill-btn${active ? ' is-active' : ''}"
        data-fbe-era="${key}"
        onclick="window.switchFbeEmpireAtlasEra('${key}');">
        <span>${era.pillLabel}</span>
        <span class="fbe-era-pill-tag">${era.shortTag}</span>
      </button>`;
  }).join('');
}

function renderSidebarHTML(era) {
  return `
    <div style="background: rgba(2,132,199,0.14); border: 1px solid rgba(56,189,248,0.35); border-radius: 7px; padding: 8px 10px; margin-bottom: 10px;">
      <div style="font-size: 0.66rem; font-weight: 900; text-transform: uppercase; letter-spacing: 0.5px; color: #38bdf8; margin-bottom: 3px;">
        <i class="fa-solid fa-compass"></i> Geopolitical Scale
      </div>
      <div style="font-size: 0.79rem; line-height: 1.42; color: #e2e8f0; font-weight: 600;">
        ${era.scaleInsight}
      </div>
    </div>
    <div style="font-size: 0.68rem; font-weight: 900; text-transform: uppercase; letter-spacing: 0.5px; color: #94a3b8; margin-bottom: 6px;">
      Key Theatre Flashpoints (${era.pillLabel})
    </div>
    ${era.flashpoints
      .map(
        (fp) => `
      <div class="fbe-fp-card">
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 6px; margin-bottom: 2px;">
          <strong style="font-size: 0.81rem; color: #f8fafc;">${fp.title}</strong>
          <span style="font-size: 0.65rem; font-weight: 800; color: #fbbf24; background: rgba(245,158,11,0.16); padding: 1px 6px; border-radius: 4px; white-space: nowrap;">${fp.badge}</span>
        </div>
        <div style="font-size: 0.75rem; line-height: 1.42; color: #cbd5e1;">${fp.detail}</div>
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

function updateFbeMapTransform() {
  const stage = document.getElementById('fbe-map-stage');
  const zoomLbl = document.getElementById('fbe-map-zoom-level');
  if (stage) {
    stage.style.transform = `translate(${panX}px, ${panY}px) scale(${currentZoom})`;
  }
  if (zoomLbl) {
    zoomLbl.textContent = `${Math.round(currentZoom * 100)}%`;
  }
}

function ensureFbeAtlasModalInDOM() {
  injectFbeAtlasStyles();
  let modal = document.getElementById('fbe-empire-atlas-modal');
  if (modal) return modal;

  const initialEra = FBE_ATLAS_ERAS[currentEraKey] || FBE_ATLAS_ERAS['1600_bengal'];

  modal = document.createElement('div');
  modal.id = 'fbe-empire-atlas-modal';
  modal.style.cssText =
    'display: none; position: fixed; inset: 0; z-index: 100050; background: rgba(7, 11, 20, 0.92); backdrop-filter: blur(8px); align-items: center; justify-content: center; padding: 10px; box-sizing: border-box; font-family: "Inter", -apple-system, BlinkMacSystemFont, sans-serif;';

  modal.innerHTML = `
    <div style="background: #0b1120; border: 1.5px solid #1e293b; border-radius: 12px; width: 98vw; max-width: 1580px; height: 95vh; display: flex; flex-direction: column; overflow: hidden; box-shadow: 0 25px 60px -12px rgba(0,0,0,0.88); color: #f8fafc;">
      <!-- Header + Era Pills -->
      <div style="padding: 9px 16px 8px; background: #070d19; border-bottom: 1px solid #1e293b; display: flex; flex-direction: column; gap: 8px;">
        <div style="display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap;">
          <div style="display: flex; align-items: center; gap: 10px; min-width: 0; flex: 1;">
            <div style="background: #0284c7; color: #ffffff; width: 32px; height: 32px; border-radius: 7px; display: flex; align-items: center; justify-content: center; font-size: 0.95rem; flex-shrink: 0;">
              <i class="fa-solid fa-earth-americas"></i>
            </div>
            <div style="min-width: 0;">
              <div style="display: flex; align-items: center; gap: 8px; min-width: 0;">
                <h3 id="fbe-atlas-title" style="margin: 0; font-size: 0.98rem; font-weight: 800; color: #ffffff; min-width: 0;">
                  ${initialEra.title}
                </h3>
                <span style="background: #0369a1; color: #e0f2fe; font-size: 0.64rem; font-weight: 800; padding: 2px 7px; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.5px; flex-shrink: 0;">7-Era Empire Atlas</span>
              </div>
              <div id="fbe-atlas-subtitle" style="font-size: 0.72rem; color: #94a3b8; margin-top: 1px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                ${initialEra.subtitle}
              </div>
            </div>
          </div>

          <div style="display: flex; align-items: center; gap: 8px; flex-shrink: 0; flex-wrap: wrap;">
            <div style="display: flex; align-items: center; gap: 4px; background: #0f172a; padding: 2px 4px; border-radius: 6px; border: 1px solid #334155;">
              <button type="button" onclick="window.zoomFbeEmpireAtlas(0.25);" style="background: #1e293b; color: #fff; border: 1px solid #475569; width: 27px; height: 27px; border-radius: 4px; cursor: pointer; font-weight: 900;" title="Zoom In (+)">+</button>
              <button type="button" onclick="window.zoomFbeEmpireAtlas(-0.25);" style="background: #1e293b; color: #fff; border: 1px solid #475569; width: 27px; height: 27px; border-radius: 4px; cursor: pointer; font-weight: 900;" title="Zoom Out (-)">−</button>
              <button type="button" onclick="window.resetFbeEmpireAtlasZoom();" style="background: #1e293b; color: #cbd5e1; border: 1px solid #475569; padding: 0 8px; height: 27px; border-radius: 4px; cursor: pointer; font-size: 0.71rem; font-weight: 700;" title="Reset View (0)">Reset ↺</button>
              <span id="fbe-map-zoom-level" style="font-size: 0.72rem; font-weight: 700; color: #38bdf8; min-width: 42px; text-align: center;">100%</span>
            </div>

            <button type="button" onclick="window.launchFbeTimelineFromAtlas();" style="background: linear-gradient(135deg, #0369a1 0%, #1e40af 100%); color: #ffffff; border: 1px solid #7dd3fc; padding: 0 11px; height: 29px; border-radius: 6px; cursor: pointer; font-size: 0.73rem; font-weight: 800; display: inline-flex; align-items: center; gap: 6px;" title="Open interactive 1600–1838 Living Timeline">
              <i class="fa-solid fa-clock-rotate-left"></i> <span>Full Living Timeline &rarr;</span>
            </button>

            <button type="button" aria-label="Close Empire Atlas" onclick="window.closeFbeEmpireAtlasModal();" style="background: #1e293b; color: #cbd5e1; border: 1px solid #334155; width: 32px; height: 32px; border-radius: 6px; cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 1.2rem;" title="Close Atlas (Esc)">
              &times;
            </button>
          </div>
        </div>

        <div id="fbe-atlas-pill-bar" class="fbe-atlas-pill-bar" role="tablist" aria-label="First British Empire Historical Eras">
          ${renderEraPillsHTML()}
        </div>
      </div>

      <!-- Main Body: Vector Map Viewport + Right Historical Dispatch Rail -->
      <div class="fbe-atlas-body-grid">
        <div id="fbe-map-viewport" style="position: relative; overflow: hidden; background: #030712; cursor: grab; display: flex; align-items: center; justify-content: center; user-select: none; padding: 10px;">
          <div id="fbe-map-stage" style="transform-origin: center center; transition: transform 0.08s linear;">
            <img id="fbe-atlas-img" src="${getAssetUrl(initialEra.image)}" alt="${initialEra.title}" style="max-height: calc(95vh - 156px); max-width: 100%; width: auto; height: auto; object-fit: contain; display: block; border-radius: 6px; background: #f8fafc; box-shadow: 0 12px 42px rgba(0,0,0,0.85); pointer-events: none;" draggable="false"/>
          </div>
        </div>

        <aside id="fbe-atlas-sidebar" style="background: #070d19; border-left: 1px solid #1e293b; overflow-y: auto; padding: 12px 13px;">
          ${renderSidebarHTML(initialEra)}
        </aside>
      </div>

      <!-- Footer -->
      <div style="padding: 7px 16px; background: #070d19; border-top: 1px solid #1e293b; font-size: 0.72rem; color: #94a3b8; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px;">
        <span><strong>First British Empire Atlas (1600–1838):</strong> Switch across all 7 enquiries to trace oceans, rebellions &amp; abolition &bull; Drag to pan &bull; Scroll or +/− to zoom</span>
        <span style="color: #38bdf8; font-weight: 700;">Press <kbd style="background:#1e293b;padding:1px 4px;border-radius:3px;border:1px solid #334155;">M</kbd> or <kbd style="background:#1e293b;padding:1px 4px;border-radius:3px;border:1px solid #334155;">Esc</kbd> to toggle</span>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  const viewport = modal.querySelector('#fbe-map-viewport');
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
      updateFbeMapTransform();
    });
    window.addEventListener('mouseup', () => {
      if (isDragging) {
        isDragging = false;
        const vp = document.getElementById('fbe-map-viewport');
        if (vp) vp.style.cursor = 'grab';
      }
    });
    viewport.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        const delta = e.deltaY < 0 ? 0.18 : -0.18;
        currentZoom = Math.min(Math.max(0.65, parseFloat((currentZoom + delta).toFixed(2))), 4.0);
        updateFbeMapTransform();
      },
      { passive: false },
    );
  }

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeFbeEmpireAtlasModal();
  });

  return modal;
}

export function switchFbeEmpireAtlasEra(eraKey) {
  if (!FBE_ATLAS_ERAS[eraKey]) return;
  currentEraKey = eraKey;
  currentZoom = 1;
  panX = 0;
  panY = 0;
  const era = FBE_ATLAS_ERAS[eraKey];

  const titleEl = document.getElementById('fbe-atlas-title');
  const subEl = document.getElementById('fbe-atlas-subtitle');
  const imgEl = document.getElementById('fbe-atlas-img');
  const pillBar = document.getElementById('fbe-atlas-pill-bar');
  const sidebar = document.getElementById('fbe-atlas-sidebar');

  if (titleEl) titleEl.textContent = era.title;
  if (subEl) subEl.textContent = era.subtitle;
  if (imgEl) {
    imgEl.src = getAssetUrl(era.image);
    imgEl.alt = era.title;
  }
  if (pillBar) pillBar.innerHTML = renderEraPillsHTML();
  if (sidebar) sidebar.innerHTML = renderSidebarHTML(era);
  updateFbeMapTransform();
}

export function openFbeEmpireAtlasModal(opts) {
  currentEraKey = resolveFbeAtlasEra(opts);
  ensureFbeAtlasModalInDOM();
  switchFbeEmpireAtlasEra(currentEraKey);
  const modal = document.getElementById('fbe-empire-atlas-modal');
  if (modal) {
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
  }
}

export function closeFbeEmpireAtlasModal() {
  const modal = document.getElementById('fbe-empire-atlas-modal');
  if (modal) {
    modal.style.display = 'none';
    document.body.style.overflow = '';
  }
}

export function zoomFbeEmpireAtlas(delta) {
  currentZoom = Math.min(Math.max(0.65, parseFloat((currentZoom + delta).toFixed(2))), 4.0);
  updateFbeMapTransform();
}

export function resetFbeEmpireAtlasZoom() {
  currentZoom = 1;
  panX = 0;
  panY = 0;
  updateFbeMapTransform();
}

export function launchFbeTimelineFromAtlas() {
  closeFbeEmpireAtlasModal();
  if (typeof window.saveUnitReturnOrigin === 'function') window.saveUnitReturnOrigin();
  if (typeof window.switchView === 'function') {
    window.switchView('timeline', 'first_british_empire');
  } else if (typeof window.navigateTo === 'function') {
    window.navigateTo('timeline');
  }
}

export function initFbeEmpireAtlasHotkeys() {
  if (typeof window === 'undefined' || window._fbeAtlasHotkeysAttached) return;
  window._fbeAtlasHotkeysAttached = true;

  window.addEventListener('keydown', (e) => {
    const active = document.activeElement;
    if (
      active &&
      (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.isContentEditable)
    ) {
      return;
    }
    const modal = document.getElementById('fbe-empire-atlas-modal');
    const isVisible = modal && modal.style.display === 'flex';

    if (e.key === 'm' || e.key === 'M') {
      if (isVisible) {
        closeFbeEmpireAtlasModal();
        return;
      }
      if (window.currentUnitId === 'first_british_empire') {
        openFbeEmpireAtlasModal({ lessonIndex: window.currentLessonIndex });
      }
      return;
    }

    if (isVisible) {
      if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        zoomFbeEmpireAtlas(0.25);
      } else if (e.key === '-' || e.key === '_') {
        e.preventDefault();
        zoomFbeEmpireAtlas(-0.25);
      } else if (e.key === '0') {
        e.preventDefault();
        resetFbeEmpireAtlasZoom();
      } else if (e.key === 'Escape') {
        closeFbeEmpireAtlasModal();
      }
    }
  });
}

if (typeof window !== 'undefined') {
  window.openFbeEmpireAtlasModal = openFbeEmpireAtlasModal;
  window.closeFbeEmpireAtlasModal = closeFbeEmpireAtlasModal;
  window.switchFbeEmpireAtlasEra = switchFbeEmpireAtlasEra;
  window.zoomFbeEmpireAtlas = zoomFbeEmpireAtlas;
  window.resetFbeEmpireAtlasZoom = resetFbeEmpireAtlasZoom;
  window.launchFbeTimelineFromAtlas = launchFbeTimelineFromAtlas;
}
