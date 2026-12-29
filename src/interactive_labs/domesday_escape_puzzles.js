/**
 * 1086 Domesday Time-Travel Escape Room — Archival Desks & Historical Puzzles (v4 Gold Standard)
 *
 * Replaces non-historical tile-swap jigsaws with 100% disciplinary source-analysis mechanics:
 *  - Room 1 (Lock #1): 1086 Royal Charter Authentication Desk (spot the anachronism slip)
 *  - Room 2 (Lock #2): Fareham Watermills, Pannage & 10 Enslaved Servi + 3-Dial Tax Vault
 *  - Room 4: Winchester Royal Assize Witness Interrogation Desk
 *  - Room 5: Stubbington Household #3 Census Decoder
 *
 * All primary source cards render as live selectable HTML with semantic (non-nested)
 * Studio Read-Aloud buttons and inline glossary tooltips.
 */

import {
  renderGlossaryTermHTML,
  renderSourceReadAloudButtonHTML,
} from './escape_room_brand.js';

export const CHARTER_AUTH_SLIPS = [
  {
    id: 'slip_trigger',
    isFake: false,
    icon: '⛵',
    badge: 'Writ Clause A • Christmas 1085',
    ks3Body: () =>
      `Fear of a Viking invasion by <strong>King Cnut IV of Denmark</strong> forced William to call his council at Gloucester. He ordered this audit to raise ${renderGlossaryTermHTML('geld', 'An old English land tax paid in silver pennies to fund armies and royal rule.')} tax for hired soldiers.`,
    gcseBody: () =>
      `In 1085 <strong>King Knut IV of Denmark</strong> threatened invasion, forcing William to billet French mercenaries across England. At Gloucester (Christmas 1085), William ordered the survey to maximise ${renderGlossaryTermHTML('geld', 'An Anglo-Saxon national land tax calculated by hides and collected in silver.')} tax.`,
    genuineNote:
      'Genuine 1086 governance! King Cnut IV (Knut IV) of Denmark really did trigger the Gloucester council order at Christmas 1085.',
  },
  {
    id: 'slip_anachronism',
    isFake: true,
    icon: '📜',
    badge: 'Writ Clause B • Record Method',
    ks3Body: () =>
      `Royal inspectors handed out <strong>printed paper survey books</strong> guarded by <strong>Tudor musketeers</strong>. Every village manor got a factory-printed receipt stamp in London.`,
    gcseBody: () =>
      `Royal commissioners distributed <strong>printed paper registers</strong> escorted by <strong>Tudor musketeers</strong>. Local sheriffs mailed stamped forms straight to the printing press at Winchester.`,
    fakeNote:
      'Anachronism caught! In 1086 England, printing presses (1476) and Tudor muskets (1500s) did not exist. Domesday was hand-written in Latin on sheepskin parchment.',
  },
  {
    id: 'slip_jury',
    isFake: false,
    icon: '⚖️',
    badge: 'Writ Clause C • Sworn Inquiry',
    ks3Body: () =>
      `Commissioners questioned each village’s priest, ${renderGlossaryTermHTML('reeve', 'A local manor manager who oversaw farm work, rents, and village accounts for the lord.')}, and villagers on oath. They checked each manor’s ${renderGlossaryTermHTML('hide', 'A medieval land-tax unit used to measure roughly how much wealth a farm could pay.')} count and farm tools.`,
    gcseBody: () =>
      `At public hundred courts, sworn juries of priests, ${renderGlossaryTermHTML('reeve', 'A manor official appointed to manage estates, labour, and tax tallies for the lord.')}s, three Frenchmen, and three Englishmen verified ${renderGlossaryTermHTML('hide', 'A traditional tax-assessment unit of land, often around 120 acres depending on soil quality.')}s, ploughs, and land disputes.`,
    genuineNote:
      'Genuine 1086 governance! Mixed local juries swore on sacred relics to confirm manor wealth and settle ownership claims.',
  },
];

/**
 * ROOM 1 ESCAPE LOCK #1: 1086 Royal Charter Authentication Desk (Anachronism Redactor)
 * Pupils inspect Bayeux Tapestry Scene 38 + 3 concise statement slips and flag the 1 fake anachronism.
 */
export function renderCharterAuthDeskHTML({
  stageMode = 'ks3',
  wrongSlipIds = [],
  solved = false,
  fieldNote1Found = false,
  cooldownLocked = false,
  cooldownHTML = '',
} = {}) {
  const isGcse = stageMode === 'gcse';
  const wrongSet = new Set(Array.isArray(wrongSlipIds) ? wrongSlipIds : []);

  return `
    <div class="dst-escape-box ${solved ? 'is-unlocked' : ''}">
      <div class="dst-escape-head">
        <div>
          <div class="dst-escape-kicker">📜 ESCAPE LOCK #1 • 1086 ROYAL CHARTER AUTHENTICATION DESK</div>
          <div class="dst-escape-sub">
            <span style="display:inline-block;margin-right:6px;padding:1px 6px;border-radius:4px;background:rgba(180,83,9,0.28);border:1px solid rgba(251,191,36,0.45);font-size:0.7rem;font-weight:700;color:#fde68a;">Classroom Forgery Exercise • Composite Voices</span>
            ${
              solved
                ? '✅ Forged anachronism removed! Now tap 2 coastal places on the Solent Map to unlock Room 2.'
                : 'Read the 3 writ clauses below. Tap the <strong>1 FAKE anachronism</strong> that could NOT happen in 1086!'
            }
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
          <span class="dst-lock-badge ${solved ? 'is-open' : ''}">${solved ? '🔓 CHARTER AUTHENTICATED' : '🔒 FIND 1 ANACHRONISM'}</span>
        </div>
      </div>

      <div class="dst-charter-auth-frame">
        <img src="/images/ks3_med7/med7_l1_card_bayeux_norman_fleet_scene38.jpg"
             alt="Bayeux Tapestry Scene 38 showing Norman ships carrying knights and horses across the English Channel in 1066"
             class="archival-image dst-charter-auth-img" />
        <div class="dst-charter-auth-cap">
          🏛️ <strong>Bayeux Tapestry, Scene 38 (c. 1070s)</strong> — William’s cross-Channel invasion fleet brought Norman rule to England. Twenty years later, fear of another fleet led by <strong>${isGcse ? 'Knut IV' : 'King Cnut IV'} of Denmark</strong> sparked the 1086 Domesday Survey.
        </div>
      </div>

      <div class="dst-charter-slips-list" role="group" aria-label="1086 Royal Writ Clauses">
        ${CHARTER_AUTH_SLIPS.map((slip) => {
          const isWrong = wrongSet.has(slip.id);
          const isSolvedHit = solved && slip.isFake;
          const isVerifiedGenuine = solved && !slip.isFake;
          const bodyHTML = isGcse ? slip.gcseBody() : slip.ks3Body();
          return `
            <div class="dst-charter-slip ${isSolvedHit ? 'is-fake-caught' : ''} ${isVerifiedGenuine ? 'is-genuine-ok' : ''} ${isWrong ? 'is-wrong-slip' : ''}">
              <div class="dst-charter-slip-top">
                <span class="dst-slip-title">${slip.icon} ${slip.badge}</span>
                <button type="button"
                        class="dst-charter-flag-btn ${isSolvedHit ? 'is-done' : ''}"
                        data-charter-slip="${slip.id}"
                        ${solved || cooldownLocked ? 'disabled' : ''}>
                  ${
                    isSolvedHit
                      ? '✓ Fake Flagged'
                      : isVerifiedGenuine
                        ? '✓ Real 1086'
                        : isWrong
                          ? 'Real 1086!'
                          : 'Flag as Fake'
                  }
                </button>
              </div>
              <div class="dst-slip-body">${bodyHTML}</div>
              ${
                isSolvedHit
                  ? `<div class="dst-slip-feedback is-ok">✅ ${slip.fakeNote}</div>`
                  : isWrong && !cooldownLocked
                    ? `<div class="dst-slip-feedback is-warn">💡 ${slip.genuineNote}</div>`
                    : ''
              }
            </div>
          `;
        }).join('')}
      </div>

      ${cooldownHTML ? `<div data-dst-cooldown-slot="beat0">${cooldownHTML}</div>` : '<div data-dst-cooldown-slot="beat0"></div>'}

      <div class="dst-escape-guide-strip">
        <button type="button" class="dst-witness-pill ${fieldNote1Found ? 'is-found' : ''}" id="dst-swamp-bennet">
          📜 Field Note #1: Unrecorded Solent Coast
        </button>
        <button type="button" class="dst-witness-pill" id="dst-swamp-portchester">
          🏛️ Field Note: Portchester Roman Fort
        </button>
        <button type="button" class="dst-witness-pill" id="dst-swamp-mill">
          ⚙️ Field Note: Fareham Creek Mills
        </button>
      </div>
    </div>
  `;
}

/**
 * ROOM 2 ARCHIVAL PLATE + EVIDENCE SLIPS (Fareham Watermills, Pannage & 10 Enslaved Servi)
 */
export function renderFarehamArchivalVaultLeftHTML({
  stageMode = 'ks3',
  subMode = 'hunt',
  foundAssets = new Set(),
  foundExtras = new Set(),
  bennetFound = false,
} = {}) {
  const isServi = subMode === 'servi';
  const isGcse = stageMode === 'gcse';
  const heroImg = isServi
    ? '/images/medieval_england/tres_riches_heures_ox_plough_f3v.jpg'
    : '/images/medieval_england/luttrell_psalter_watermill_detail_f181r.jpg';
  const heroBadge = isServi
    ? 'Très Riches Heures (c. 1412–16 • Later Medieval Illumination) • Ox-Plough'
    : 'Luttrell Psalter (c. 1330s • BL Add MS 42130, f. 181r) • Medieval Watermill';
  const heroCap = isServi
    ? 'Heavy medieval ploughs needed eight oxen to slice wet Hampshire clay—worked from dawn till dusk by Fareham’s 10 enslaved servi.'
    : '14th-century English manuscript showing a lord’s watermill and wicker eel-traps. Peasants were banned from grinding grain at home.';

  return `
    <div class="dst-escape-box">
      <div class="dst-plate-hero">
        <img src="${heroImg}" alt="${heroBadge}" class="archival-image dst-plate-hero-img" />
        <div class="dst-plate-hero-badge">🏛️ ${heroBadge}</div>
      </div>
      <p class="dst-plate-hero-cap">
        ${heroCap}
        ${
          isGcse
            ? ` Checking real estate outputs let clerks cancel wrongful tax breaks and set full ${renderGlossaryTermHTML('geld', 'Royal land tax paid in silver pennies based on each manor’s hide rating.')} rates.`
            : ''
        }
      </p>

      <div class="dst-escape-kicker" style="margin-bottom:6px;">📜 1086 FAREHAM EVIDENCE SLIPS (CHECK ALL 3 TO UNLOCK THE VAULT):</div>
      <div class="dst-clue-slips-grid">
        <div class="dst-clue-slip dst-slip-card ${foundAssets.has('mills') ? 'is-found' : ''}">
          <div class="dst-slip-card-head">
            <span class="dst-slip-title">⚙️ Slip A: Millrace Toll</span>
            ${renderSourceReadAloudButtonHTML({
              text: 'Reeve Odo swore there were only two mills, yet Bishop Walkelin’s tally shows five watermills earning 41 shillings a year.',
              audioUrl: '/audio/labs/domesday/beat1_mills_spot.mp3',
              label: 'Listen',
            })}
          </div>
          <div class="dst-slip-body">
            The ${renderGlossaryTermHTML('reeve', 'Local estate manager who ran daily village farm work and answered tax inspectors.')} swore there were only two mills. Yet Bishop Walkelin’s tally shows 5 watermills earning 41 shillings a year!
          </div>
          <button type="button" class="dst-slip-log-btn ${foundAssets.has('mills') ? 'is-found' : ''}" data-b1-spot="mills">
            ${foundAssets.has('mills') ? '✓ Logged Slip A' : '📌 Log Slip A'}
          </button>
        </div>

        <div class="dst-clue-slip dst-slip-card ${foundAssets.has('pigs') ? 'is-found' : ''}">
          <div class="dst-slip-card-head">
            <span class="dst-slip-title">🐷 Slip B: Oak-Wood Tax</span>
            ${renderSourceReadAloudButtonHTML({
              text: 'Domesday Folio 40v records Fareham’s woodland as yielding 13 pigs in pannage rent for acorn grazing.',
              audioUrl: '/audio/labs/domesday/beat1_pigs_spot.mp3',
              label: 'Listen',
            })}
          </div>
          <div class="dst-slip-body">
            Domesday Folio 40v (Hampshire 2,15) records Fareham’s woodland as yielding 13 pigs in ${renderGlossaryTermHTML('pannage', 'The rent paid in pigs for letting herds graze on acorns and beech mast in a lord’s forest.')} rent for acorn grazing!
          </div>
          <button type="button" class="dst-slip-log-btn ${foundAssets.has('pigs') ? 'is-found' : ''}" data-b1-spot="pigs">
            ${foundAssets.has('pigs') ? '✓ Logged Slip B' : '📌 Log Slip B'}
          </button>
        </div>

        <div class="dst-clue-slip dst-slip-card ${foundAssets.has('church_meadow') ? 'is-found' : ''}">
          <div class="dst-slip-card-head">
            <span class="dst-slip-title">⛪ Slip C: Church &amp; Servi</span>
            ${renderSourceReadAloudButtonHTML({
              text: 'Alongside one stone church and 41 meadow acres, Fareham lists 10 enslaved servi written beside the plough-oxen.',
              audioUrl: '/audio/labs/domesday/beat1_church_spot.mp3',
              label: 'Listen',
            })}
          </div>
          <div class="dst-slip-body">
            Alongside 1 stone church and 41 meadow acres, Fareham lists 10 enslaved ${renderGlossaryTermHTML('servi', 'Enslaved men and women in 1086 England who owned no land, received no wages, and were listed beside livestock.')} right beside the plough-oxen.
          </div>
          <button type="button" class="dst-slip-log-btn ${foundAssets.has('church_meadow') ? 'is-found' : ''}" data-b1-spot="church_meadow">
            ${foundAssets.has('church_meadow') ? '✓ Logged Slip C' : '📌 Log Slip C'}
          </button>
        </div>

        <div class="dst-clue-slip dst-slip-card ${bennetFound ? 'is-found' : ''}">
          <div class="dst-slip-card-head">
            <span class="dst-slip-title">📜 Slip D: Unrecorded Cottagers</span>
          </div>
          <div class="dst-slip-body">
            Landless cottagers with no oxen or plough-shares were omitted from Folio 40v—log this note to see who Domesday left out.
          </div>
          <button type="button" class="dst-slip-log-btn ${bennetFound ? 'is-found' : ''}" data-b1-spot="bennet">
            ${bennetFound ? '✓ Logged Note #2' : '📜 Log Field Note #2'}
          </button>
        </div>
      </div>

      <div class="dst-escape-guide-strip">
        <button type="button" class="dst-witness-pill ${foundExtras.has('odo') ? 'is-found' : ''}" data-b1-spot="odo">⚖️ Question Reeve Odo</button>
        <button type="button" class="dst-witness-pill ${foundExtras.has('relic') ? 'is-found' : ''}" data-b1-spot="relic">✝️ St Swithin’s Oath</button>
        <button type="button" class="dst-witness-pill" id="dst-btn-hear-gyrth">⚖️ Hear Gyrth (Enslaved Ploughman)</button>
      </div>
    </div>
  `;
}

/**
 * ROOM 2 RIGHT PANEL: 3-Dial Brass Tax-Audit Combination Lock
 */
export function renderTaxVaultDialHTML({
  dials = [2, 0, 0],
  vaultUnlocked = false,
  vaultFeedback = '',
  cooldownLocked = false,
  cooldownHTML = '',
} = {}) {
  const specs = [
    { idx: 0, label: 'WATERMILLS', target: 5, min: 0, max: 20 },
    { idx: 1, label: 'WOODLAND PIGS', target: 13, min: 0, max: 25 },
    { idx: 2, label: 'ENSLAVED SERVI', target: 10, min: 0, max: 20 },
  ];

  return `
    <div class="dst-vault-panel ${vaultUnlocked ? 'is-unlocked' : ''}">
      <div class="dst-escape-kicker">🔐 ESCAPE LOCK #2 • REEVE ODO’S TAX COMBINATION LOCK</div>
      <p style="margin:4px 0 10px;font-size:0.84rem;color:#e7e5e4;line-height:1.42;">
        Reeve Odo lied to dodge royal tax! Read <strong>Fareham Evidence Slips A–C</strong> on the left and set each dial to the true 1086 figure:
      </p>
      <div class="dst-dial-grid">
        ${specs
          .map((sp) => {
            const val = dials[sp.idx] ?? 0;
            const lockedOk = vaultUnlocked || val === sp.target;
            return `
              <div class="dst-dial-slot ${vaultUnlocked ? 'is-locked' : ''}">
                <div class="dst-dial-label">${sp.label}</div>
                <button type="button" class="dst-dial-btn" data-vault-dial="${sp.idx}" data-vault-dir="1" ${vaultUnlocked || cooldownLocked ? 'disabled' : ''} aria-label="Increase ${sp.label}">▲</button>
                <div class="dst-dial-val">${val}</div>
                <button type="button" class="dst-dial-btn" data-vault-dial="${sp.idx}" data-vault-dir="-1" ${vaultUnlocked || cooldownLocked ? 'disabled' : ''} aria-label="Decrease ${sp.label}">▼</button>
                <div class="dst-dial-hint">${vaultUnlocked ? '✓ MATCHED' : lockedOk ? '•' : '•'}</div>
              </div>
            `;
          })
          .join('')}
      </div>

      ${
        !vaultUnlocked
          ? `<button type="button" class="dst-start-cta" id="dst-btn-test-vault" ${cooldownLocked ? 'disabled' : ''} style="width:100%;margin-top:10px;min-height:42px;font-size:0.86rem;">
               🔓 TEST TAX COMBINATION (${dials[0]} – ${dials[1]} – ${dials[2]})
             </button>`
          : `<div style="margin-top:10px;padding:9px 11px;border-radius:9px;background:rgba(20,83,45,0.42);border:1.5px solid #22c55e;font-size:0.83rem;color:#dcfce7;font-weight:800;">
               🔓 VAULT UNLOCKED! Reeve Odo’s tax dodge is exposed!
             </div>`
      }

      <div data-dst-cooldown-slot="beat1">
        ${
          cooldownHTML ||
          (vaultFeedback
            ? `<div style="margin-top:8px;padding:7px 10px;border-radius:8px;background:rgba(220,38,38,0.22);border:1px solid #ef4444;font-size:0.8rem;color:#fecaca;">
                 ${vaultFeedback}
               </div>`
            : '')
        }
      </div>
    </div>
  `;
}

/**
 * ROOM 4 ARCHIVAL PLATE + WITNESS INTERROGATION DESK (Winchester Royal Assize)
 */
export function renderAssizeArchivalDeskHTML({
  heardSet = new Set(),
  stageMode = 'ks3',
} = {}) {
  const isGcse = stageMode === 'gcse';
  const witnesses = [
    { id: 'villager', icon: '🌾', name: 'Wulf of Fareham', sub: 'Pleads £16 true value vs £20 rent' },
    { id: 'shield', icon: '🛡️', name: 'Viking Raid Tax Break', sub: '30 hides cut to 20 "on the sea"' },
    { id: 'clerk', icon: '🪶', name: 'Royal Clerk Sir Guy', sub: 'Demands full 30-hide tax' },
    { id: 'hugh', icon: '⚔️', name: 'Sheriff Hugh de Port', sub: 'Norman baron holding 54 manors' },
    { id: 'bishop_monk', icon: '⛪', name: 'Bishop Walkelin’s Bailiff', sub: 'Needs £20 for Winchester Cathedral' },
  ];
  return `
    <div class="dst-escape-box">
      <div class="dst-plate-hero">
        <img src="/images/medieval_england/source_a_bayeux_harold_oath.jpg"
             alt="Bayeux Tapestry Scene 23 — Solemn medieval oath sworn upon sacred reliquaries before an enthroned Norman lord"
             class="archival-image dst-plate-hero-img" />
        <div class="dst-plate-hero-badge">🏛️ Bayeux Tapestry Scene 23 • Sworn Testimony on Sacred Reliquaries</div>
      </div>
      <p class="dst-plate-hero-cap">
        ${
          isGcse
            ? 'In hundred courts, mixed French and English juries heard land and tax disputes (<em>clamores</em>) on oath. Interrogate the witnesses below before ruling—Domesday’s written verdict allowed zero appeal.'
            : 'Interrogate the witnesses below to hear both sides of Fareham’s real 1086 tax dispute before slamming the royal gavel!'
        }
      </p>
      <div class="dst-witness-cards-grid">
        ${witnesses
          .map((w) => {
            const seen = heardSet.has(w.id);
            return `
              <button type="button" class="dst-clue-slip ${seen ? 'is-found' : ''}" data-assize-spot="${w.id}">
                <div class="dst-slip-title">${w.icon} ${w.name} ${seen ? '✓' : '🔊'}</div>
                <div class="dst-slip-body">${w.sub}</div>
              </button>
            `;
          })
          .join('')}
      </div>
    </div>
  `;
}

/**
 * ROOM 5 ARCHIVAL PLATE + STUBBINGTON HOUSEHOLD CENSUS DECODER
 */
export function renderStubbingtonArchivalDeskHTML({
  hutPeopleGroups = new Set(),
  foundPets = false,
  bennetFound = false,
} = {}) {
  const cards = [
    { id: 'edith', icon: '🥣', name: 'Edith of Stubbington (+1)', sub: 'Wife running the household—unlisted in Domesday', done: hutPeopleGroups.has('edith') },
    { id: 'five_kids', icon: '👨‍👩‍👧‍👦', name: '5 Uncounted Children (+5)', sub: 'Zero children ever named in King William’s tax book', done: hutPeopleGroups.has('five_kids') },
    { id: 'grandma', icon: '🧶', name: 'Grandma Eadgyth (+1)', sub: 'Remembers Viking raids under King Cnut—uncounted', done: hutPeopleGroups.has('grandma') },
    { id: 'untaxed_pets', icon: '🐔', name: 'Untaxed Hens & Farm Dog', sub: 'Brother Aldwin exaggerated—small poultry paid no geld', done: foundPets },
    { id: 'stumps_bennet', icon: '📜', name: 'Place-Name Clue: "Stubitone"', sub: 'Old English "Stubb-tun" (Tree-Stump Farm) • Unrecorded cottagers', done: bennetFound },
  ];

  return `
    <div class="dst-escape-box">
      <div class="dst-plate-hero">
        <img src="/images/medieval_england/tres_riches_heures_peasant_hearth_f2v.jpg"
             alt="Très Riches Heures folio 2v — Cutaway medieval peasant cottage hearth, sheepfold, farmyard hens, and woodcutter among tree stumps"
             class="archival-image dst-plate-hero-img" />
        <div class="dst-plate-hero-badge">🏛️ Très Riches Heures (Musée Condé MS 65, f. 2v) • Medieval Peasant Hearth</div>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap;margin:7px 2px 10px;">
        <p class="dst-plate-hero-cap" style="margin:0;flex:1 1 200px;">
          Domesday writes just <strong>"9 households"</strong> for Stubbington. Interview every uncounted member of Cottage #3 below to find the true population!
        </p>
        ${renderSourceReadAloudButtonHTML({
          text: 'In my chronicle I complained that not one ox, cow, or pig was left out of William’s book. Interview Stubbington Cottage Three to count who the scribes really missed.',
          audioUrl: '/audio/labs/domesday/beat4_monk_myth.mp3',
          label: 'Read Clue',
        })}
      </div>
      <div class="dst-witness-cards-grid">
        ${cards
          .map(
            (c) => `
            <button type="button" class="dst-clue-slip ${c.done ? 'is-found' : ''}" data-b4-spot="${c.id}">
              <div class="dst-slip-title">${c.icon} ${c.name} ${c.done ? '✓' : '🔊'}</div>
              <div class="dst-slip-body">${c.sub}</div>
            </button>
          `,
          )
          .join('')}
      </div>
    </div>
  `;
}
