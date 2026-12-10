/**
 * Unit-Specific Museum Exhibition Archives & Ethical Guardrails
 * The History Revision Hub (historyrevisionhub.co.uk)
 *
 * Pilot Units:
 *  - medieval_england (Medieval Realms, KS3)
 *  - monarchy_religion_power (Crown, King & Parliament, KS3)
 *  - edexcel_medicine (Medicine in Britain, GCSE Edexcel)
 *
 * Ethical & Provenance Guardrails:
 *  1. Zero Atrocity Gamification: EXCLUDED_MUSEUM_UNITS (e.g. `the_shoah`) never display or unlock artefacts.
 *  2. Zero Perpetrator / Hate / Torture Imagery: every exhibit represents civic life, culture, governance, science, or resilience.
 *  3. 100% Commercial-Cleared Authentic Museum Photography (verified via Eyes-First inspection & master_rights_database.json).
 */

export const EXCLUDED_MUSEUM_UNITS = new Set(['the_shoah']);

export function isMuseumExcludedUnit(unitId) {
  const clean = String(unitId || '').trim().toLowerCase();
  return EXCLUDED_MUSEUM_UNITS.has(clean);
}

export const UNIT_RELIC_TIERS = [
  {
    tier: 1,
    requirement: 'Complete 1 Solo Blitz or Quiz round in this unit.',
    check: (stats) => (Number(stats?.runs) || 0) >= 1,
    progress: (stats) => ({
      current: Math.min(1, Number(stats?.runs) || 0),
      target: 1,
      label: `${Math.min(1, Number(stats?.runs) || 0)}/1 round`,
    }),
  },
  {
    tier: 2,
    requirement: 'Answer 15 retrieval questions in this unit.',
    check: (stats) => (Number(stats?.cardsAnswered) || 0) >= 15,
    progress: (stats) => {
      const cur = Math.min(15, Number(stats?.cardsAnswered) || 0);
      return { current: cur, target: 15, label: `${cur}/15 Qs` };
    },
  },
  {
    tier: 3,
    requirement: 'Hit 80%+ accuracy in a round for this unit.',
    check: (stats) => (Number(stats?.bestAccuracy) || 0) >= 80,
    progress: (stats) => {
      const cur = Math.min(80, Number(stats?.bestAccuracy) || 0);
      return { current: cur, target: 80, label: `Best: ${cur}% / 80%` };
    },
  },
  {
    tier: 4,
    requirement: 'Reach a 5x Blitz combo or complete 3 rounds in this unit.',
    check: (stats) => (Number(stats?.bestCombo) || 0) >= 5 || (Number(stats?.runs) || 0) >= 3,
    progress: (stats) => {
      const combo = Number(stats?.bestCombo) || 0;
      const runs = Number(stats?.runs) || 0;
      if (combo >= runs) {
        const cur = Math.min(5, combo);
        return { current: cur, target: 5, label: `Combo: ${cur}/5x` };
      }
      const cur = Math.min(3, runs);
      return { current: cur, target: 3, label: `${cur}/3 rounds` };
    },
  },
  {
    tier: 5,
    requirement: 'Answer 40 cumulative retrieval questions in this unit.',
    check: (stats) => (Number(stats?.cardsAnswered) || 0) >= 40,
    progress: (stats) => {
      const cur = Math.min(40, Number(stats?.cardsAnswered) || 0);
      return { current: cur, target: 40, label: `${cur}/40 Qs` };
    },
  },
  {
    tier: 6,
    requirement: 'Score 100% in a round (5+ Qs) or answer 75+ questions in this unit.',
    check: (stats) => Boolean(stats?.hasPerfectRound) || (Number(stats?.cardsAnswered) || 0) >= 75,
    progress: (stats) => {
      if (stats?.hasPerfectRound) {
        return { current: 75, target: 75, label: '100% achieved' };
      }
      const cur = Math.min(75, Number(stats?.cardsAnswered) || 0);
      return { current: cur, target: 75, label: `${cur}/75 Qs or 100%` };
    },
  },
];

export const UNIT_RELIC_COLLECTIONS = {
  medieval_england: {
    unitId: 'medieval_england',
    title: 'Medieval Realms',
    era: '1066–1485',
    keyStage: 'KS3',
    exhibits: [
      {
        id: 'med_eng_01',
        tier: 1,
        name: 'Silver Penny of King Harold II',
        date: '1066',
        image: 'images/medieval_england/harold_godwinson_penny.jpg',
        archive: 'Yorkshire Museum / British Museum',
        placard:
          'Struck during Harold Godwinson’s brief nine-month reign in 1066, this silver penny shows the crowned Anglo-Saxon king in profile holding a royal sceptre. Minting coins carrying his own portrait and title was one of the fastest ways a new medieval monarch proved his authority across the shires.',
        whyItMatters:
          'Demonstrates how Anglo-Saxon kings relied on royal coinage and administrative control even under immediate threat of invasion in 1066.',
      },
      {
        id: 'med_eng_02',
        tier: 2,
        name: 'Great Seal of William the Conqueror',
        date: 'c. 1070–1080',
        image: 'images/medieval_england/william_conqueror_seal.jpg',
        archive: 'British Library / Archives Nationales de France',
        placard:
          'This double-sided royal wax seal authenticated King William I’s official charters after the Norman Conquest. On one side William rides armoured on horseback as Duke of Normandy; on the reverse he sits enthroned with sword and orb as King of England.',
        whyItMatters:
          'Captures the dual cross-Channel power of the Norman monarchy and how royal writs enforced conquest across England.',
      },
      {
        id: 'med_eng_03',
        tier: 3,
        name: 'Becket Limoges Enamel Reliquary Casket',
        date: 'c. 1190–1200',
        image: 'images/medieval_england/becket_limoges_chasse.jpg',
        archive: 'British Museum / V&A, London',
        placard:
          'Crafted in gilded copper and vibrant blue Limoges enamel within thirty years of 1170, this casket depicts the attack on Archbishop Thomas Becket beside the altar at Canterbury Cathedral on the lower panel and his burial above. Dozens of similar caskets spread Becket’s fame across medieval Europe.',
        whyItMatters:
          'Shows how the clash between Henry II and Becket became an international cautionary tale about the limits of royal power over the Church.',
      },
      {
        id: 'med_eng_04',
        tier: 4,
        name: 'Magna Carta Manuscript',
        date: '15 June 1215',
        image: 'images/medieval_england/source_b_magna_carta_1215.jpg',
        archive: 'British Library, London',
        placard:
          'Written in dense Latin script on sheepskin parchment at Runnymede in June 1215, this surviving engrossment records the settlement forced on King John by rebellious barons. Its famous clauses promised that no free man would be imprisoned or dispossessed except by lawful judgement or the law of the land.',
        whyItMatters:
          'Marks a turning point in medieval kingship by establishing in writing that even the monarch was subject to the law.',
      },
      {
        id: 'med_eng_05',
        tier: 5,
        name: 'Luttrell Psalter Watermill Illumination',
        date: 'c. 1325–1335',
        image: 'images/medieval_england/luttrell_psalter_watermill_detail_f181r.jpg',
        archive: 'British Library, London',
        placard:
          'Painted in the lower margin of a richly illuminated Lincolnshire psalm book, this miniature shows a timber-framed watermill with its spoked wheel turning in a blue stream fitted with woven eel traps. Commissioned by landowner Sir Geoffrey Luttrell, the manuscript preserves rare eyewitness detail of rural manor life.',
        whyItMatters:
          'Reveals the everyday labour, technology, and manorial economy that sustained medieval England long before the Black Death.',
      },
      {
        id: 'med_eng_06',
        tier: 6,
        name: 'Canterbury Pilgrim Badge of St Thomas Becket',
        date: 'c. 1300–1350',
        image: 'images/medieval_england/source_d_becket_pilgrim_badge.jpg',
        archive: 'Metropolitan Museum of Art, New York',
        placard:
          'Cast cheaply in pewter-lead alloy and sold outside Canterbury Cathedral, this badge depicts Becket’s jewelled golden shrine raised on Gothic arches while a pilgrim kneels beside it. Travellers pinned badges like this to their hats or cloaks as visible proof of a completed pilgrimage.',
        whyItMatters:
          'Illustrates the central role of medieval faith, pilgrimage, and popular devotion in ordinary people’s lives.',
      },
    ],
  },

  monarchy_religion_power: {
    unitId: 'monarchy_religion_power',
    title: 'Crown, King & Parliament',
    era: '1509–1689',
    keyStage: 'KS3',
    exhibits: [
      {
        id: 'mrp_01',
        tier: 1,
        name: 'Ruins of Fountains Abbey',
        date: '1539 Dissolution',
        image: 'images/monarchy_religion_power/fountains_abbey_ruins.jpg',
        archive: 'Historic England / National Trust',
        placard:
          'Founded by Cistercian monks in 1132, Fountains Abbey in Yorkshire was one of the richest monasteries in England until Henry VIII’s commissioners suppressed it in November 1539. Stripped of its lead roofs and stone, the skeleton of its vast church and cloister still dominates the valley.',
        whyItMatters:
          'Provides physical proof of how Henry VIII’s Reformation shattered centuries of monastic wealth, charity, and Catholic worship.',
      },
      {
        id: 'mrp_02',
        tier: 2,
        name: 'Elizabeth I’s Armada Victory Medal',
        date: '1588',
        image: 'images/monarchy_religion_power/armada_victory_medal_1588.jpg',
        archive: 'Metropolitan Museum of Art, New York',
        placard:
          'Struck in bronze to commemorate the defeat of the Spanish Armada in 1588, this medal shows a ship riding stormy seas beneath rays bursting from clouds, surrounded by a Latin motto praising God for scattering the fleet. Medals like this acted as portable royal propaganda for Elizabeth’s Protestant settlement.',
        whyItMatters:
          'Highlights how Elizabeth I turned naval survival into a defining triumph of English Protestant identity and monarchy.',
      },
      {
        id: 'mrp_03',
        tier: 3,
        name: 'Engraving of the Battle of Naseby',
        date: '1645',
        image: 'images/monarchy_religion_power/battle_of_naseby_1645.jpg',
        archive: 'Yale Center for British Art',
        placard:
          'This historical engraving depicts the decisive clash of 14 June 1645 in Northamptonshire where Parliament’s disciplined New Model Army broke King Charles I’s main field army. Clouds of black-powder smoke roll over charging cavalry and fallen artillery pieces.',
        whyItMatters:
          'Marks the military turning point of the English Civil War that ended Charles I’s hopes of winning by force of arms.',
      },
      {
        id: 'mrp_04',
        tier: 4,
        name: 'Death Warrant of King Charles I',
        date: '29 January 1649',
        image: 'images/monarchy_religion_power/death_warrant_charles_i_1649.jpg',
        archive: 'UK Parliamentary Archives, London',
        placard:
          'Handwritten on parchment and sealed with fifty-nine dark red wax impressions and signatures—including Oliver Cromwell’s in the third column—this warrant ordered the execution of Charles I outside Whitehall Palace on 30 January 1649. It charged the king as a traitor against the people of England.',
        whyItMatters:
          'Documents the unprecedented regicide that temporarily abolished the English monarchy and established a Commonwealth republic.',
      },
      {
        id: 'mrp_05',
        tier: 5,
        name: 'Frontispiece of Thomas Hobbes’s Leviathan',
        date: '1651',
        image: 'images/monarchy_religion_power/hobbes_leviathan_frontispiece_1651.jpg',
        archive: 'British Library, Rare Books Collections',
        placard:
          'Engraved in 1651 after years of civil war, this famous title page shows a giant crowned sovereign rising over a peaceful countryside and walled city, wielding a sword in one hand and a bishop’s crozier in the other. Looking closely, the sovereign’s torso and arms are built entirely out of hundreds of individual citizens.',
        whyItMatters:
          'Captures the birth of modern political theory—asking where state authority comes from when divine right collapses.',
      },
      {
        id: 'mrp_06',
        tier: 6,
        name: 'Trial of the Seven Bishops',
        date: '1688',
        image: 'images/monarchy_religion_power/trial_of_seven_bishops_1688.jpg',
        archive: 'UK Parliamentary Art Collection / British Museum',
        placard:
          'In June 1688, seven Anglican bishops led by Archbishop Sancroft were tried in Westminster Hall for refusing to read King James II’s Declaration of Indulgence in church. When the jury found them not guilty, crowds cheered across London—a collapse in royal support that led directly to the Glorious Revolution.',
        whyItMatters:
          'Explains how resistance to royal suspending power paved the way for the 1689 Bill of Rights and parliamentary sovereignty.',
      },
    ],
  },

  edexcel_medicine: {
    unitId: 'edexcel_medicine',
    title: 'Medicine in Britain',
    era: 'c.1250–present',
    keyStage: 'GCSE',
    exhibits: [
      {
        id: 'edmed_01',
        tier: 1,
        name: 'Medieval Physician Inspecting a Urine Flask',
        date: '15th century',
        image: 'images/edexcel_medicine/kt12/med_l1_2_physician_urine_flask_wellcome.jpg',
        archive: 'Bibliothèque nationale de France / Wellcome Collection',
        placard:
          'Dressed in long scholarly robes, a medieval physician holds a clear glass urine flask (matula) up to the light while injured and unwell patients wait before him. Using uroscopy charts, doctors judged the colour, smell, and sediment of urine to diagnose imbalances in the Four Humours.',
        whyItMatters:
          'Illustrates how medieval diagnosis rested on Galenic theory of the Four Humours rather than physical dissection or germ science.',
      },
      {
        id: 'edmed_02',
        tier: 2,
        name: 'Robert Hooke’s Micrographia Flea Engraving',
        date: '1665',
        image: 'images/edexcel_medicine/kt12/med_l2_1_s4_hooke_micrographia_flea_1665_wellcome.jpg',
        archive: 'Wellcome Collection, London',
        placard:
          'Published by the Royal Society in 1665, Robert Hooke’s fold-out copperplate engraving revealed the armoured plates, bristles, and claws of a common flea magnified through a compound microscope. For the first time, readers could see intricate structures completely invisible to the naked eye.',
        whyItMatters:
          'Demonstrates how Renaissance technology and the Royal Society transformed direct scientific observation.',
      },
      {
        id: 'edmed_03',
        tier: 3,
        name: 'Deptford Smallpox Vaccination Certificate',
        date: '2 December 1817',
        image: 'images/edexcel_medicine/kt3/med_kt3_l2_smallpox_inoculation_cert_1817.jpg',
        archive: 'Wellcome Collection, London',
        placard:
          'Printed in Deptford and filled in by hand for "Sarah Grovenor, aged 5 years" on 2 December 1817, this numbered medical certificate confirms that she was vaccinated and passed safely through the mild cowpox reaction. Documents like this helped reassure hesitant parents after Edward Jenner’s 1798 discovery.',
        whyItMatters:
          'Shows how Jenner’s vaccination spread into everyday public health practice decades before germs were understood.',
      },
      {
        id: 'edmed_04',
        tier: 4,
        name: 'Florence Nightingale’s Rose Diagram of Mortality',
        date: '1858',
        image: 'images/edexcel_medicine/kt3/med_kt3_l3_s2_nightingale_coxcomb_1858.jpg',
        archive: 'Wellcome Collection, London',
        placard:
          'Designed by Florence Nightingale in 1858, this colour-coded polar area chart compared British soldiers’ deaths at Scutari hospital across 1854–56. The vast outer blue wedges represent preventable epidemic diseases, dwarfing the small red wedges for battle wounds—and plummeting after sanitation reforms.',
        whyItMatters:
          'Proves how Nightingale used rigorous hospital statistics, not just nursing care, to force government sanitation reform.',
      },
      {
        id: 'edmed_05',
        tier: 5,
        name: 'John Snow’s Portable Chloroform Inhaler',
        date: 'c. 1847–1853',
        image: 'images/edexcel_medicine/kt3/med_kt3_l4_snow_chloroform_inhaler_wellcome.jpg',
        archive: 'Wellcome Collection, London',
        placard:
          'Before John Snow engineered regulated inhalers like this metal-and-leather device, surgeons often poured raw chloroform onto a folded handkerchief—risking fatal overdoses. Snow’s water-bath chamber kept the vapour at a steady temperature so patients received a controlled, safer dose during operations and childbirth.',
        whyItMatters:
          'Shows how precision anaesthetic engineering solved the pain barrier in nineteenth-century surgery.',
      },
      {
        id: 'edmed_06',
        tier: 6,
        name: 'Oxford Penicillin Glass Fermentation Vessel',
        date: '1940–1945',
        image: 'images/edexcel_medicine/kt4/med_kt4_4_b1_oxford_fermentation_vessel_wellcome.jpg',
        archive: 'Science Museum Group / Wellcome Collection, London',
        placard:
          'Designed by Howard Florey and Ernst Chain’s Oxford team during the Second World War, these flat ceramic and glass culture vessels grew wrinkled green-brown mats of Penicillium notatum mould on nutrient broth. Hundreds of vessels were needed just to extract tiny quantities of pure penicillin for early clinical trials.',
        whyItMatters:
          'Captures the vital wartime leap from Alexander Fleming’s 1928 observation to mass-produced life-saving antibiotics.',
      },
    ],
  },
};

export const ALL_PILOT_UNIT_IDS = Object.keys(UNIT_RELIC_COLLECTIONS);

const EXHIBIT_BY_ID = new Map();
for (const col of Object.values(UNIT_RELIC_COLLECTIONS)) {
  for (const ex of col.exhibits) {
    EXHIBIT_BY_ID.set(ex.id, {
      ...ex,
      unitId: col.unitId,
      unitTitle: col.title,
      era: col.era,
      keyStage: col.keyStage,
    });
  }
}

export function getUnitRelicCollection(unitId) {
  const clean = String(unitId || '').trim();
  if (!clean || isMuseumExcludedUnit(clean)) return null;
  return UNIT_RELIC_COLLECTIONS[clean] || null;
}

export function getExhibitById(exhibitId) {
  return EXHIBIT_BY_ID.get(String(exhibitId || '').trim()) || null;
}

export function getAllExhibitIds() {
  return Array.from(EXHIBIT_BY_ID.keys());
}
