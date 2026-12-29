/**
 * KS2 World War II & The Home Front ("The Home Front Escape: 1939–1945")
 * Calm Single-Plate Museum Archival Evidence Desk
 *
 * Design Standard:
 *  - Strictly ONE large, uncropped archival photograph or official wartime diagram visible at a time
 *    (`object-fit: contain`, zero 4-photo collages, zero duplicate task buttons on the left).
 *  - Where a stage compares two historical records, a clean 2-pill Source Toggle (`Source A` / `Source B`)
 *    switches the single museum frame calmly without screen clutter.
 */

import { renderGlossaryTermHTML } from './escape_room_brand.js';

function escapeAttr(str) {
  return String(str || '').replace(/"/g, '&quot;');
}

function renderSingleMuseumFrameHTML({
  deskKey = 'stage',
  plates = [],
  activeIdx = 0,
  statusPill = '',
  statusTone = 'green', // 'green' | 'amber'
  witnessButtons = [],
  extraClass = '',
}) {
  const safeIdx = Math.max(0, Math.min(plates.length - 1, Number(activeIdx) || 0));
  const cur = plates[safeIdx] || plates[0];
  if (!cur) return '';

  const tabsHTML =
    plates.length > 1
      ? `
      <div class="ww2-source-tabs" role="tablist" aria-label="Historical Source Views">
        ${plates
          .map(
            (p, idx) => `
          <button type="button"
                  role="tab"
                  aria-selected="${idx === safeIdx ? 'true' : 'false'}"
                  class="ww2-source-tab ${idx === safeIdx ? 'is-active' : ''}"
                  data-desk-key="${deskKey}"
                  data-desk-plate="${idx}">
            <span>${p.tabIcon || '📷'}</span>
            <span>${p.tabLabel}</span>
          </button>
        `,
          )
          .join('')}
      </div>
    `
      : '';

  const witnessHTML =
    witnessButtons.length > 0
      ? `
      <div class="ww2-desk-witness-row">
        ${witnessButtons
          .map(
            (w) => `
          <button type="button"
                  class="ww2-witness-btn ${w.done ? 'is-found' : ''}"
                  ${w.dataAttr}
                  ${w.hzKey ? `data-hz-key="${w.hzKey}"` : ''}>
            ${w.label} ${w.done ? '✓' : '🔊'}
          </button>
        `,
          )
          .join('')}
      </div>
    `
      : '';

  return `
    <div class="ww2-evidence-desk ${extraClass}">
      ${tabsHTML}
      <div class="ww2-single-plate-frame">
        <img src="${cur.img}" alt="${escapeAttr(cur.alt)}" class="ww2-single-plate-img" />
      </div>
      <div class="ww2-single-plate-meta">
        <div class="ww2-single-plate-head">
          <span class="ww2-desk-hero-badge">${cur.badgeIcon || '📷'} ${cur.badge}</span>
          ${
            statusPill
              ? `<span class="ww2-desk-status-pill ${statusTone === 'amber' ? 'is-amber' : ''}">${statusPill}</span>`
              : ''
          }
        </div>
        <p class="ww2-single-plate-caption">${cur.caption}</p>
      </div>
      ${witnessHTML}
    </div>
  `;
}

/**
 * STAGE 1A (beat0:pack): Platform Four — Single IWM 1939 Evacuation Photograph
 */
export function renderPlatformEvidenceDeskHTML({
  packedItems = new Set(),
  stationExtrasFound = new Set(),
} = {}) {
  const allPacked = packedItems.size >= 4;
  return renderSingleMuseumFrameHTML({
    deskKey: 'beat0',
    activeIdx: 0,
    statusPill: `${packedItems.size}/4 Suitcase Items Packed`,
    statusTone: allPacked ? 'green' : 'amber',
    plates: [
      {
        img: '/units/ks2_ww2/assets/evacuees_railway_1939.jpg',
        alt: 'September 1939 Imperial War Museums photograph of a policeman checking an evacuee toddler’s coat label beside a railway luggage carriage while older children wait with suitcases and gas-mask boxes',
        badge: 'Imperial War Museums • Operation Pied Piper (1 Sept 1939)',
        caption:
          `<strong>1 September 1939:</strong> Under ${renderGlossaryTermHTML('Operation Pied Piper', 'The plan that moved 1.5 million children, mothers, and teachers out of British cities in three days.')}, over <strong>1.5 million</strong> people left target cities. Every ten-year-old wore a brown coat label and carried their own bag.`,
      },
    ],
    witnessButtons: [
      {
        label: '🎙️ Hear Guard Mr Higgins',
        dataAttr: 'data-b0-extra="guard"',
        hzKey: 'b0_guard',
        done: stationExtrasFound.has('guard'),
      },
      {
        label: '🚂 Hear Carriage Window Memory',
        dataAttr: 'data-b0-extra="carriage"',
        hzKey: 'b0_carriage',
        done: stationExtrasFound.has('carriage'),
      },
    ],
  });
}

/**
 * STAGE 2 (beat1): Country Billet vs Kindertransport — 1-at-a-time Source A / Source B Toggle
 */
export function renderCountryBilletDeskHTML({
  billetSpotsFound = new Set(),
  activePlateIdx = 0,
} = {}) {
  return renderSingleMuseumFrameHTML({
    deskKey: 'beat1',
    activeIdx: activePlateIdx,
    statusPill: activePlateIdx === 0 ? 'Source A of 2' : 'Source B of 2',
    statusTone: 'green',
    plates: [
      {
        tabIcon: '🌾',
        tabLabel: 'Source A: British Farm Billet',
        img: '/units/ks2_ww2/assets/evacuee_feeding_farm_pigs_devon_1941.jpg',
        alt: '1941 Imperial War Museums photograph of a British evacuee boy tipping a bucket to feed white pigs inside a rural Devon farm barn',
        badge: 'IWM Archive • British Evacuee on a Devon Farm (1941)',
        caption:
          `<strong>British Evacuees:</strong> ${renderGlossaryTermHTML('Billeting', 'Finding a safe village home for an evacuee child to stay in during the war.')} placed city children in quiet country homes. Few bombs fell in the first winter (the <strong>‘Phoney War’</strong>), so thousands went home before the 1940 Blitz.`,
      },
      {
        tabIcon: '🏷️',
        tabLabel: 'Source B: Kindertransport Arrival',
        img: '/units/ks2_ww2/assets/kindertransport_harwich_dec1938.jpg',
        alt: 'December 1938 photograph of three Jewish Kindertransport refugee girls wearing numbered landing tags around their necks and carrying rolled blankets at Harwich docks',
        badge: 'Harwich Docks (Dec 1938) • Kindertransport Child Refugees',
        caption:
          `<strong>The ${renderGlossaryTermHTML('Kindertransport', 'Rescue trains from Dec 1938 to Sept 1939 that brought nearly 10,000 mostly Jewish children to safety in Britain alone.')} (Dec 1938 – Sept 1939):</strong> Nearly <strong>10,000</strong> mostly Jewish child refugees fled Nazi danger <strong>alone without their parents</strong>. Most could not return home.`,
      },
    ],
    witnessButtons: [
      {
        label: '🌾 Hear Farmer Mr Oakley',
        dataAttr: 'data-billet-spot="farmer"',
        hzKey: 'b1_farmer',
        done: billetSpotsFound.has('farmer'),
      },
      {
        label: '🧸 Hear Lotte (Refugee from Prague)',
        dataAttr: 'data-billet-spot="lotte"',
        hzKey: 'b1_lotte',
        done: billetSpotsFound.has('lotte'),
      },
    ],
  });
}

/**
 * STAGE 3 (beat2): 1940 Blitz Shelters — 1-at-a-time Source A (Garden Anderson) / Source B (Indoor Morrison)
 */
export function renderBlitzEvidenceDeskHTML({
  blitzChecks = new Set(),
  blackoutShut = false,
  activePlateIdx = 0,
} = {}) {
  return renderSingleMuseumFrameHTML({
    deskKey: 'beat2',
    activeIdx: activePlateIdx,
    extraClass: blackoutShut ? 'is-blackout-sealed' : 'is-blackout-alert',
    statusPill: blackoutShut ? '🔒 Blackout Sealed ✓' : `⚠️ Blackout Leaking (${blitzChecks.size}/4)`,
    statusTone: blackoutShut ? 'green' : 'amber',
    plates: [
      {
        tabIcon: '🏡',
        tabLabel: 'Source A: Garden Anderson Shelter',
        img: '/units/ks2_ww2/assets/anderson_shelter_family.jpg',
        alt: '1940 Imperial War Museums photograph of a boy carrying his cardboard gas-mask box stepping out of a curved corrugated-steel garden Anderson shelter',
        badge: 'IWM Archive • Outdoor Garden Anderson Shelter (1940)',
        caption:
          `<strong>Black Saturday (7 Sept 1940):</strong> Over 300 bombers attacked London, starting the Blitz. Councils gave out <strong>over 2 million</strong> steel Anderson shelters. At night, every ${renderGlossaryTermHTML('ARP Warden', 'Air Raid Precautions volunteer who checked blackout curtains and helped keep streets safe during air raids.')} checked blackout curtains.`,
      },
      {
        tabIcon: '📐',
        tabLabel: 'Source B: Home Shelter Choice',
        badgeIcon: '📐',
        img: '/units/ks2_ww2/assets/morrison_shelter_indoor_1941.jpg',
        alt: '1941 Ministry of Information cutaway diagram showing a father lifting the wire-mesh side of a rectangular steel-topped indoor Morrison table shelter in a living room',
        badge: 'Ministry of Information (1941) • Indoor Morrison Table Shelter',
        caption:
          '<strong>For Flats with NO Garden:</strong> City families slept inside a steel-topped <strong>Morrison Shelter</strong> cage indoors (a dinner table by day!). In London, over 150,000 people also sheltered deep on <strong>Tube station platforms</strong>.',
      },
    ],
  });
}

/**
 * STAGE 4 (beat3): 1941 Ration Shop — 1-at-a-time Source A (Grocer Counter) / Source B (Dig for Victory Poster)
 */
export function renderRationEvidenceDeskHTML({
  rationBasket = new Set(),
  rationExtrasFound = new Set(),
  activePlateIdx = 0,
} = {}) {
  return renderSingleMuseumFrameHTML({
    deskKey: 'beat3',
    activeIdx: activePlateIdx,
    statusPill: `${rationBasket.size}/5 Parcels Sorted`,
    statusTone: rationBasket.size >= 5 ? 'green' : 'amber',
    plates: [
      {
        tabIcon: '⚖️',
        tabLabel: 'Source A: 1941 Grocer’s Counter',
        img: '/units/ks2_ww2/assets/housewife_ration_book_grocer_1941.jpg',
        alt: '1941 Imperial War Museums photograph of a British shopper and grocer beside brass balance scales and tins of Bird’s Egg Substitute Powder',
        badge: 'IWM Archive (1941) • Ration Counter & Egg Powder',
        caption:
          `<strong>Fair Shares (Jan 1940 – July 1954):</strong> Britain imported <strong>over half to two-thirds</strong> of its food by ship. Every ${renderGlossaryTermHTML('ration book', 'A small paper booklet of coupons that gave each person a fair weekly share of scarce food.')} allowed <strong>1 egg</strong>, <strong>2 oz (~57g) butter</strong>, <strong>4 oz (~113g) bacon</strong>, and <strong>8 oz (~227g) sugar</strong> per adult each week.`,
      },
      {
        tabIcon: '🥕',
        tabLabel: 'Source B: ‘Dig for Victory’ Poster',
        badgeIcon: '🎨',
        img: '/units/ks2_ww2/assets/dig_for_victory_poster.jpg',
        alt: 'Official British Ministry of Agriculture Dig for Victory poster showing a child carrying a garden hoe and spade',
        badge: 'Ministry of Agriculture • Official ‘Dig for Victory’ Poster',
        caption:
          '<strong>Zero Coupons Needed:</strong> Fresh home-grown British vegetables like <strong>carrots, potatoes, and cabbages were NEVER rationed</strong>—millions dug up parks, lawns, and school fields to bake wartime Woolton Pie!',
      },
    ],
    witnessButtons: [
      {
        label: '🎙️ Hear Grocer Rules',
        dataAttr: 'data-b3-extra="grocer"',
        hzKey: 'b3_grocer',
        done: rationExtrasFound.has('grocer'),
      },
      {
        label: '📻 BBC ‘Kitchen Front’ Wireless',
        dataAttr: 'data-b3-extra="wireless"',
        hzKey: 'b3_wireless',
        done: rationExtrasFound.has('wireless'),
      },
    ],
  });
}

/**
 * STAGE 5 (beat4): Bletchley Park Hut 8 — 1-at-a-time Source A (Women Codebreakers) / Source B (Bombe Machine)
 */
export function renderBletchleyEvidenceDeskHTML({
  bletchleySpotsFound = new Set(),
  solvedCount = 0,
  activePlateIdx = 0,
} = {}) {
  return renderSingleMuseumFrameHTML({
    deskKey: 'beat4',
    activeIdx: activePlateIdx,
    statusPill: `${solvedCount}/3 Enigma Steps Cracked`,
    statusTone: solvedCount >= 3 ? 'green' : 'amber',
    plates: [
      {
        tabIcon: '🔐',
        tabLabel: 'Source A: Women Codebreakers',
        img: '/units/ks2_ww2/assets/bletchley_park_wrens.jpg',
        alt: 'Wartime archival photograph of women codebreakers and clerks working at wooden cipher desks inside Bletchley Park',
        badge: 'Bletchley Park Archive • Cipher Room Staff',
        caption:
          `<strong>Secret Listeners:</strong> Around <strong>75% (7,500) of Bletchley Park’s 10,000 staff were women</strong>. Each ${renderGlossaryTermHTML('cipher', 'A secret code system that swaps or scrambles letters so enemies cannot read a message.')} team signed the ${renderGlossaryTermHTML('Official Secrets Act', 'A strict British law banning workers from telling anyone—even family—about secret war jobs.')} and kept silent for about <strong>30 years until the 1970s</strong>.`,
      },
      {
        tabIcon: '⚙️',
        tabLabel: 'Source B: Bombe Rotor Machine',
        badgeIcon: '⚙️',
        img: '/units/ks2_ww2/assets/bombe_bletchley_park.jpg',
        alt: 'Electromechanical Turing-Welchman Bombe cabinet with rows of coloured rotating codebreaking drums at Bletchley Park',
        badge: 'Bletchley Park Archive • Turing-Welchman Bombe Drums',
        caption:
          `<strong>Cracking ${renderGlossaryTermHTML('Enigma', 'A German machine that scrambled radio messages into secret codes using rotating wheels.')}:</strong> <strong>Polish codebreakers</strong> shared vital early clues with Britain. <strong>Alan Turing</strong> helped build the Bombe machine so morning weather clues revealed daily settings and protected food ships.`,
      },
    ],
    witnessButtons: [
      {
        label: '🎙️ Hear Wren Miss Bennett',
        dataAttr: 'data-bletchley-spot="wren"',
        hzKey: 'b4_wren',
        done: bletchleySpotsFound.has('wren'),
      },
      {
        label: '⚙️ Hear Bombe Machine Brief',
        dataAttr: 'data-bletchley-spot="bombe"',
        hzKey: 'b4_bombe',
        done: bletchleySpotsFound.has('bombe'),
      },
    ],
  });
}
