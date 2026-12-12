/**
 * Unit-Specific Museum Exhibition Archives & Ethical Guardrails
 * HistoryStep (historystep.co.uk)
 *
 * Active Exhibition Units:
 *  - medieval_england (Medieval Realms, KS3)
 *  - monarchy_religion_power (Crown, King & Parliament, KS3)
 *  - edexcel_medicine (Medicine in Britain, GCSE Edexcel)
 *  - weimar_nazi_germany (Weimar & Nazi Germany, GCSE Edexcel)
 *  - eee (Early Elizabethan England, GCSE Edexcel)
 *  - cme_new (Conflict in the Middle East, GCSE Edexcel)
 *  - water_and_sanitation (Water & Sanitation Through Time, KS3)
 *  - first_british_empire (The First British Empire, KS3)
 *  - industrialisation_and_empire (The Industrial Revolution, KS3)
 *  - second_british_empire (The Second British Empire, KS3)
 *  - australia (The History of Australia, KS3)
 *  - great_war (Causes of the Great War, KS3)
 *  - great_war_part2 (The Great War: Western Front & Aftermath, KS3)
 *  - ks2_ww2 (World War II & The Home Front, KS2 Primary Pilot — KS2-fenced)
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

const getCorrect = (stats) => Math.max(0, Number(stats?.correctAnswered ?? stats?.cardsAnswered) || 0);

function buildSequentialTiers({
  t1Correct,
  t2Correct,
  t3Correct,
  t4Correct,
  t5Correct,
  t6Correct,
}) {
  return [
    {
      tier: 1,
      requirement: `Complete 1 round (60%+) or get ${t1Correct} correct answers in this unit.`,
      check: (stats) =>
        ((Number(stats?.runs) || 0) >= 1 && (Number(stats?.bestAccuracy) || 0) >= 60) ||
        getCorrect(stats) >= t1Correct,
      progress: (stats) => {
        const correct = getCorrect(stats);
        const cur = Math.min(t1Correct, correct);
        return {
          current: cur,
          target: t1Correct,
          label: `${cur}/${t1Correct} correct (or 60%+ round)`,
        };
      },
    },
    {
      tier: 2,
      requirement: `Answer ${t2Correct} retrieval questions correctly in this unit.`,
      check: (stats) => getCorrect(stats) >= t2Correct,
      progress: (stats) => {
        const cur = Math.min(t2Correct, getCorrect(stats));
        return { current: cur, target: t2Correct, label: `${cur}/${t2Correct} correct` };
      },
    },
    {
      tier: 3,
      requirement: `Get ${t3Correct} correct answers and hit 75%+ accuracy in a round.`,
      check: (stats) => getCorrect(stats) >= t3Correct && (Number(stats?.bestAccuracy) || 0) >= 75,
      progress: (stats) => {
        const correct = getCorrect(stats);
        if (correct < t3Correct) {
          return { current: correct, target: t3Correct, label: `${correct}/${t3Correct} correct` };
        }
        const bestAcc = Math.min(75, Number(stats?.bestAccuracy) || 0);
        return { current: bestAcc, target: 75, label: `Best: ${bestAcc}% / 75%` };
      },
    },
    {
      tier: 4,
      requirement: `Get ${t4Correct} correct answers across at least 3 rounds in this unit.`,
      check: (stats) => getCorrect(stats) >= t4Correct && (Number(stats?.runs) || 0) >= 3,
      progress: (stats) => {
        const correct = getCorrect(stats);
        if (correct < t4Correct) {
          return { current: correct, target: t4Correct, label: `${correct}/${t4Correct} correct` };
        }
        const runs = Math.min(3, Number(stats?.runs) || 0);
        return { current: runs, target: 3, label: `${runs}/3 rounds` };
      },
    },
    {
      tier: 5,
      requirement: `Get ${t5Correct} correct answers and hit 80%+ accuracy in a round.`,
      check: (stats) => getCorrect(stats) >= t5Correct && (Number(stats?.bestAccuracy) || 0) >= 80,
      progress: (stats) => {
        const correct = getCorrect(stats);
        if (correct < t5Correct) {
          return { current: correct, target: t5Correct, label: `${correct}/${t5Correct} correct` };
        }
        const bestAcc = Math.min(80, Number(stats?.bestAccuracy) || 0);
        return { current: bestAcc, target: 80, label: `Best: ${bestAcc}% / 80%` };
      },
    },
    {
      tier: 6,
      requirement: `Get ${t6Correct} correct answers across at least 5 rounds to complete the archive.`,
      check: (stats) => getCorrect(stats) >= t6Correct && (Number(stats?.runs) || 0) >= 5,
      progress: (stats) => {
        const correct = getCorrect(stats);
        if (correct < t6Correct) {
          return { current: correct, target: t6Correct, label: `${correct}/${t6Correct} correct` };
        }
        const runs = Math.min(5, Number(stats?.runs) || 0);
        return { current: runs, target: 5, label: `${runs}/5 rounds` };
      },
    },
  ];
}

export const UNIT_RELIC_TIERS = buildSequentialTiers({
  t1Correct: 8,
  t2Correct: 20,
  t3Correct: 35,
  t4Correct: 55,
  t5Correct: 75,
  t6Correct: 100,
});

export const KS2_UNIT_RELIC_TIERS = buildSequentialTiers({
  t1Correct: 5,
  t2Correct: 12,
  t3Correct: 22,
  t4Correct: 35,
  t5Correct: 50,
  t6Correct: 65,
});

export function getUnitRelicTiersForCollection(collection) {
  return String(collection?.keyStage || '').toUpperCase() === 'KS2'
    ? KS2_UNIT_RELIC_TIERS
    : UNIT_RELIC_TIERS;
}

export const UNIT_RELIC_COLLECTIONS = {
  medieval_england: {
    unitId: 'medieval_england',
    title: 'Medieval Realms',
    era: '1066–1485',
    keyStage: 'KS3',
    curatorDebate: {
      title: 'Settle the Historian’s Debate: Who Really Shaped Medieval England?',
      prompt:
        'Using the six physical objects above rather than royal chronicles, pair one object that supports each interpretation below—then compare your verdict with the Historian’s Synthesis.',
      claimA: {
        label: 'Claim A · Power From Above',
        text: 'Medieval England was shaped mainly from the top down—by kings, royal tax collectors, church shrines, and laws passed in Westminster.',
      },
      claimB: {
        label: 'Claim B · Everyday Life From Below',
        text: 'Ordinary villagers, merchants, spinners, and rebellious workers shaped Medieval England just as powerfully through daily trade, belief, and defiance.',
      },
      synthesis:
        'Top-down laws and royal armies rarely tell the whole story. Even Edward the Confessor’s silver coins only worked because ordinary market traders trusted and snipped them into small change, while a single spindle whorl or pilgrim flask reveals an economy and spiritual life built by women and villagers whom royal monks seldom bothered to name.',
    },
    exhibits: [
      {
        id: 'med_eng_01',
        tier: 1,
        lessonIndex: 0,
        name: 'Cut Silver Halfpenny of Edward the Confessor',
        date: 'AD 1044–1046',
        lessonLink: 'Lesson 1 · 1066 & Hastings',
        accreditationCue: 'Complete Lesson 1 Quick Check (60%+) or Gap Fill',
        image: 'images/medieval_england/museum_01_cut_silver_halfpenny.jpg',
        archive: 'Portable Antiquities Scheme (PAS FindID 987793)',
        mysteryClues: [
          { label: 'Material', value: 'Thin hammered silver' },
          { label: 'Form', value: 'Snipped straight down the middle' },
          { label: 'Find-spot', value: 'Ploughsoil in Suffolk, England' },
        ],
        mysteryPrompt:
          'This coin has not snapped by accident. Why would someone take shears and deliberately cut a king’s silver penny cleanly in two?',
        hypotheses: [
          {
            id: 'a',
            text: 'Clipped by a thief shaving off spare silver',
            isMatch: false,
            note: 'Coin clippers pared tiny strips around the outer rim rather than cutting cleanly down the centre cross.',
          },
          {
            id: 'b',
            text: 'Snipped on purpose to make smaller change',
            isMatch: true,
            note: 'Spot on — before low-value copper coins existed, shoppers and traders snipped silver pennies along the reverse cross to make halfpennies and farthings.',
          },
          {
            id: 'c',
            text: 'Broken in half as a good-luck battle token',
            isMatch: false,
            note: 'Medieval people sometimes bent coins as solemn vows, but a straight shear cut along the cross lines was everyday market currency.',
          },
        ],
        placard:
          'Struck at Norwich by a moneyer named Godwine two decades before 1066, this silver penny of Edward the Confessor was deliberately snipped down its cross to turn one penny into two halfpennies. Before small copper coins existed, ordinary market shoppers needed tiny denominations to buy bread, ale, or salt—so traders cut official silver pennies along the reverse cross lines.',
        revealHeading: 'What 1066 Battle Chronicles Miss',
        revealsWhatChroniclesMiss:
          'Pre-1066 England was no backwards “Dark Age”: its tightly regulated silver coinage reached village markets and made the kingdom rich enough for three rivals to fight over in 1066.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'We cannot tell from a cut coin lost in Suffolk ploughsoil who snipped it—a wealthy tax collector, a baker giving change, or a traveller.',
        whyItMatters:
          'Proves pre-1066 England ran a busy, trustworthy silver economy down to everyday halfpenny purchases.',
      },
      {
        id: 'med_eng_02',
        tier: 2,
        lessonIndex: 1,
        name: 'Split Wooden Exchequer Tally Sticks',
        date: 'Medieval',
        lessonLink: 'Lesson 2 · Norman Control & Taxation',
        accreditationCue: 'Complete Lesson 2 Quick Check (60%+) or Gap Fill',
        image: 'images/medieval_england/museum_02_exchequer_tally_sticks.jpg',
        archive: 'Winchester City Council Museums',
        mysteryClues: [
          { label: 'Material', value: 'Split timber with square peg-hole' },
          { label: 'Markings', value: 'Sharp edge notches and faded Latin ink' },
          { label: 'Origin', value: 'Hampshire museum collection' },
        ],
        mysteryPrompt:
          'Look closely at the top edge and the flat face. Why cut notches into a stick and drill a square hole if clerks could already write?',
        hypotheses: [
          {
            id: 'a',
            text: 'A carpenter’s wooden measuring ruler',
            isMatch: false,
            note: 'Good eye on the regular notches, yet splitting the timber lengthways into matching halves was done for security, not measuring.',
          },
          {
            id: 'b',
            text: 'A tamper-proof wooden receipt for royal taxes',
            isMatch: true,
            note: 'Spot on — each notch width stood for a different sum of money, and splitting the wood lengthways meant forged halves could never match the natural grain.',
          },
          {
            id: 'c',
            text: 'A calendar stick counting church feast days',
            isMatch: false,
            note: 'Medieval villagers did carve wooden calendars, but matched split halves inked in Latin were official financial receipts.',
          },
        ],
        placard:
          'For centuries after the Norman Conquest, English tax collectors and landlords recorded payments by cutting different-sized notches across a wooden stick, writing the details in ink along the flat side, and splitting the wood lengthways down the middle. The sheriff took the long “stock” while the Treasury kept the shorter “foil”; neither half could be forged without failing to match the natural wood grain.',
        revealHeading: 'What Parchment Tax Rolls Miss',
        revealsWhatChroniclesMiss:
          'Shows how royal officials collected cash taxes reliably across a kingdom where most ordinary people could not read parchment charters.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Worn ink and broken wood tips do not tell us whether the person paying felt fair relief or deep resentment at Norman taxation.',
        whyItMatters:
          'Reveals the clever, tamper-proof wooden receipt system behind medieval English finance—still remembered in the phrase “stock market”.',
      },
      {
        id: 'med_eng_03',
        tier: 3,
        lessonIndex: 2,
        name: 'Crushed Lead Pilgrim Ampulla',
        date: 'c. AD 1350–1538',
        lessonLink: 'Lesson 3 · Popular Faith & Pilgrimage',
        accreditationCue: 'Complete Lesson 3 Quick Check (60%+) or Gap Fill',
        image: 'images/medieval_england/museum_03_pilgrim_ampulla.jpg',
        archive: 'Salisbury Museum / Portable Antiquities Scheme (FindID 767278)',
        mysteryClues: [
          { label: 'Material', value: 'Soft cast lead alloy (36.7 g)' },
          { label: 'Size', value: '5.2 cm tall · flattened pocket flask' },
          { label: 'Find-spot', value: 'Rural field in Wiltshire' },
        ],
        mysteryPrompt:
          'Notice the crushed top rim and tiny relief patterns on the belly. What liquid might sit inside a pocket flask found out in farmland, nowhere near a church?',
        hypotheses: [
          {
            id: 'a',
            text: 'A soldier’s miniature gunpowder flask',
            isMatch: false,
            note: 'Smart deduction from the flask shape, but thin soft lead moulded with a heart and flower came from pilgrimage shrines, not battlefields.',
          },
          {
            id: 'b',
            text: 'A noblewoman’s pocket bottle of perfume',
            isMatch: false,
            note: 'Wealthy nobles used glass, ivory, or silver vials — cheap cast lead flasks were mass-produced souvenirs for ordinary travellers.',
          },
          {
            id: 'c',
            text: 'A shrine flask of holy water opened in the fields',
            isMatch: true,
            note: 'Spot on — pilgrims carried blessed shrine water home and squeezed or sliced the lead neck open over crops or sick livestock.',
          },
        ],
        placard:
          'Pilgrims bought miniature lead flasks like this—showing a cross-hatched heart and flower relief—at major English shrines such as Bromholm Priory to carry home a drop of holy shrine water. Many surviving ampullae have been squeezed, bitten open, or sliced across the neck right out in the countryside, likely so farmers could sprinkle blessed water across sick livestock or newly ploughed fields.',
        revealHeading: 'What Cathedral Chronicles Miss',
        revealsWhatChroniclesMiss:
          'Chroniclers wrote about bishops and kings fighting over church power, yet excavated ampullae prove ordinary villagers blended Christian shrine relics directly into everyday survival and farming.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Without an inscription inside the soft lead, archaeologists cannot be sure which individual pilgrim carried it or exactly what crisis drove them to open it.',
        whyItMatters:
          'Uncovers how ordinary villagers carried medieval church devotion out of the cathedrals and straight into their fields.',
      },
      {
        id: 'med_eng_04',
        tier: 4,
        lessonIndex: 3,
        name: 'Merchant’s Double-Ended Personal Seal Matrix',
        date: 'c. AD 1350–1500',
        lessonLink: 'Lesson 4 · Law, Charters & Identity',
        accreditationCue: 'Complete Lesson 4 Quick Check (60%+) or Gap Fill',
        image: 'images/medieval_england/museum_04_personal_seal_matrix.jpg',
        archive: 'St Albans Museum / Portable Antiquities Scheme (FindID 568494)',
        mysteryClues: [
          { label: 'Material', value: 'Dark copper alloy (15 g)' },
          { label: 'Size', value: '2.3 cm tall · tiny star carved near base' },
          { label: 'Detail', value: 'Two engraved stamp faces + cord hole' },
        ],
        mysteryPrompt:
          'Why does a miniature brass weight the size of a thimble have a hole drilled through its waist and a tiny star scratched beside its wide foot?',
        hypotheses: [
          {
            id: 'a',
            text: 'A trader’s pocket stamp for sealing wax contracts',
            isMatch: true,
            note: 'Spot on — Juriaen Sadelqwe hung it on a cord and used the tiny incised star to stamp his backwards name right-way-up in hot wax.',
          },
          {
            id: 'b',
            text: 'An apothecary balance weight for measuring spices',
            isMatch: false,
            note: 'At 15 grams it looks just like a trade weight, yet the mirror-image lettering cut into both ends was carved to press into soft wax.',
          },
          {
            id: 'c',
            text: 'A decorative chess pawn lost from a tavern board',
            isMatch: false,
            note: 'The upright handle resembles a chess piece, but the neck-cord hole and personal merchant’s mark show it was a working legal stamp.',
          },
        ],
        placard:
          'Look at the red wax test impression beside this tiny bronze stamp: its main face bears a double-M merchant’s mark and backwards lettering reading “Seal of Juriaen Sadelqwe”, likely a Dutch-born trader working in England. He wore it on a cord around his neck and used the tiny incised star on the foot like an arrow so every wax contract or bale seal stamped the right way up.',
        revealHeading: 'What Royal Charter Stories Miss',
        revealsWhatChroniclesMiss:
          'Textbooks focus on King John’s giant royal Great Seal at Runnymede, yet archaeologists find thousands of small personal seals showing written legal identity had reached everyday merchants and craftsmen.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A lost seal matrix tells us Juriaen Sadelqwe traded near Hertfordshire, but leaves zero clue about his family life or whether his business prospered.',
        whyItMatters:
          'Proves legal signatures and sealed agreements filtered far below monarchs and barons into ordinary townsfolk’s daily trade.',
      },
      {
        id: 'med_eng_05',
        tier: 5,
        lessonIndex: 4,
        name: 'Long-Toed Leather Shoe (Poulaine)',
        date: '15th Century',
        lessonLink: 'Lesson 5 · Black Death to Defiance',
        accreditationCue: 'Complete Lesson 5 Quick Check (60%+) or Gap Fill',
        image: 'images/medieval_england/museum_05_poulaine_shoe.jpg',
        archive: 'Museum für Angewandte Kunst, Frankfurt (Inv. Nr. 6076)',
        mysteryClues: [
          { label: 'Material', value: 'Dark stitched calfskin & leather thongs' },
          { label: 'Form', value: 'Pointed toe stretching well past the toes' },
          { label: 'Condition', value: 'Preserved on a shaped wooden form' },
        ],
        mysteryPrompt:
          'Why on earth would medieval shoemakers stitch leather into a stiff, impractical spike that made walking up stairs awkward?',
        hypotheses: [
          {
            id: 'a',
            text: 'A status fashion proving you avoided muddy manual labour',
            isMatch: true,
            note: 'Spot on — stuffed with moss to hold its beak, it broadcast wealth and leisure, triggering noble panic and strict 1363 sumptuary laws.',
          },
          {
            id: 'b',
            text: 'A reinforced battle boot for kicking through armour',
            isMatch: false,
            note: 'Knights wore steel sabatons with pointed toes on horseback, but this soft calfskin shoe stuffed with moss was pure civilian fashion.',
          },
          {
            id: 'c',
            text: 'A stirrup-hook shoe worn only by royal messengers',
            isMatch: false,
            note: 'Long toes did echo horse-riding fashion, yet urban artisans and gentry wore them mainly to flaunt rising wealth and rank.',
          },
        ],
        placard:
          'Extreme pointed shoes known as poulaines (or crakows) exploded across late-medieval Europe as status symbols stuffed with moss or wool to hold their sharp beak. After the Black Death wiped out a third of workers, surviving peasants and artisans suddenly had higher wages to buy bright clothes and pointed shoes—panicking noblemen into passing strict “sumptuary laws” from 1363 to ban lower ranks from dressing like lords.',
        revealHeading: 'What Law Codes & Chronicles Miss',
        revealsWhatChroniclesMiss:
          'Explains why social tension rose before the Peasants’ Revolt: rising wages gave ordinary people confidence in what they wore and bought, frightening an elite determined to keep them visibly “in their place”.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Museum leather survives mainly in waterlogged towns or aristocratic collections, so we know less about how often poorer rural villagers actually wore such dramatic toes.',
        whyItMatters:
          'Turns a bizarre fashion craze into physical proof of the social upheaval and status anxiety that followed the Black Death.',
      },
      {
        id: 'med_eng_06',
        tier: 6,
        lessonIndex: null,
        isSynthesisExhibit: true,
        name: 'Lead Spindle Whorl from Haxey',
        date: 'c. AD 1450–1550',
        lessonLink: 'Hidden History · What Chronicles Left Out',
        accreditationCue: 'Settle the Curator’s Debate below or finish a unit retrieval round',
        image: 'images/medieval_england/museum_06_spindle_whorl.jpg',
        archive: 'North Lincolnshire Museum / Portable Antiquities Scheme (FindID 453875)',
        mysteryClues: [
          { label: 'Material', value: 'Grey patinated lead (10.7 g)' },
          { label: 'Size', value: '1.6 cm wide · 8.3 mm central hole' },
          { label: 'Find-spot', value: 'Found near Haxey, Lincolnshire' },
        ],
        mysteryPrompt:
          'Tiny lead discs like this turn up in almost every medieval village dig—far more often than swords. What daily tool could a 10-gram perforated weight make work?',
        hypotheses: [
          {
            id: 'a',
            text: 'A heavy metal button from a knight’s cloak',
            isMatch: false,
            note: 'Good visual comparison, yet its wide 8.3 mm tapered centre hole was shaped to grip a wooden shaft rather than stitched thread.',
          },
          {
            id: 'b',
            text: 'A fishing sinker tied to a river net',
            isMatch: false,
            note: 'River net weights were usually folded lead strips — balanced discs like this turn up on dry farmland across almost every medieval village.',
          },
          {
            id: 'c',
            text: 'A spinning flywheel twisting raw fleece into woollen yarn',
            isMatch: true,
            note: 'Spot on — slipped onto a wooden spindle, this 10-gram flywheel kept raw wool twisting smoothly in the hands of medieval working women.',
          },
        ],
        placard:
          'Slipped onto the bottom of a wooden hand-spindle like a miniature flywheel, this 1.6 cm lead bead kept the stick spinning smoothly so a spinner could twist raw fleece into continuous woollen yarn while walking, minding livestock, or sitting by the hearth. Excavations recover huge numbers of spindle whorls across rural England, marking the ceaseless skilled work of medieval women.',
        revealHeading: 'What Monastic Chronicles Leave Out',
        revealsWhatChroniclesMiss:
          'Monastic chronicles obsess over kings, battles, and rebels while barely mentioning peasant women—yet English wool spun with cheap lead whorls like this bankrolled England’s castles, cathedrals, and royal armies.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Archaeology rarely preserves the wooden shaft, the woven cloth, or the individual spinner’s name—only the heavy metal flywheel left behind in the soil.',
        whyItMatters:
          'Gives physical voice to medieval working women whose daily textile labour underpinned the entire English economy.',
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

  weimar_nazi_germany: {
    unitId: 'weimar_nazi_germany',
    title: 'Weimar & Nazi Germany',
    era: '1918–1939',
    keyStage: 'GCSE',
    exhibits: [
      {
        id: 'wng_01',
        tier: 1,
        name: 'Official Booklet of the Weimar Constitution',
        date: '11 August 1919',
        image: 'images/weimar_constitution_1919_document.jpg',
        archive: 'German Federal Archives (Bundesarchiv), Berlin',
        placard:
          'Printed with the democratic black-and-gold republican eagle on its cream cover, this official booklet sets out the Weimar Constitution signed into law in August 1919. It granted universal suffrage to men and women over twenty and proportional representation in the Reichstag—while also inserting Article 48 emergency presidential powers.',
        whyItMatters:
          'Shows both the ambitious democratic ideals of the new German republic and the constitutional loopholes that weakened parliamentary rule.',
      },
      {
        id: 'wng_02',
        tier: 2,
        name: 'Overprinted One-Billion-Mark Hyperinflation Banknote',
        date: '1923',
        image: 'images/weimar_hyperinflation_note.jpg',
        archive: 'German Federal Archives (Bundesarchiv) Numismatic Collection',
        placard:
          'Originally engraved in December 1922 as a 1,000-Mark note (“Eintausend Mark”), this Reichsbanknote was urgently overprinted in bright red Gothic script with “Eine Milliarde Mark” (one billion Marks) as prices spiralled out of control during the 1923 Ruhr crisis. Printing presses could no longer keep pace with collapsing confidence in the currency.',
        whyItMatters:
          'Captures how hyperinflation wiped out middle-class savings and left lasting political bitterness against the Weimar Republic.',
      },
      {
        id: 'wng_03',
        tier: 3,
        name: 'One-Rentenmark Stabilisation Banknote',
        date: '1 November 1923',
        image: 'images/weimar_rentenmark_1923.jpg',
        archive: 'German Federal Archives (Bundesarchiv) Numismatic Collection',
        placard:
          'Issued by the newly created Deutsche Rentenbank under the 15 October 1923 decree, this strictly limited note replaced the worthless Papiermark at a rate of one trillion old Marks to one Rentenmark. Backed by mortgages on German agricultural and industrial land, it swiftly halted runaway inflation.',
        whyItMatters:
          'Demonstrates how Gustav Stresemann’s currency reform pulled the republic back from economic collapse in late 1923.',
      },
      {
        id: 'wng_04',
        tier: 4,
        name: 'Dawes Plan $1,000 German External Loan Gold Bond',
        date: '15 October 1924',
        image: 'images/weimar_dawes_bond_1924.jpg',
        archive: 'Federal Reserve Bank of New York Historical Archives',
        placard:
          'Printed in parallel English and German columns and sealed with the red Weimar eagle of the Reichsschuldenverwaltung, this 7% Gold Bond formed part of the $110 million US loan raised under the 1924 Dawes Plan. American capital restarted German factories and eased annual reparations instalments.',
        whyItMatters:
          'Illustrates both the engine of Weimar’s mid-1920s recovery and its dangerous dependence on US loans exposed by the 1929 Wall Street Crash.',
      },
      {
        id: 'wng_05',
        tier: 5,
        name: 'The Bauhaus Design School Complex in Dessau',
        date: '1925–1926',
        image: 'images/bauhaus_dessau.jpg',
        archive: 'Bauhaus-Archiv Museum für Gestaltung, Berlin',
        placard:
          'Designed by Walter Gropius with sleek curtain walls of steel and glass and bold vertical sans-serif lettering, the Dessau Bauhaus united art, architecture, and everyday industrial design. Its stripped-back geometric style became an international emblem of Weimar modernism before the regime forced its closure in 1933.',
        whyItMatters:
          'Highlights the cultural experimentation of the Weimar Golden Years—and why conservative and Nazi critics attacked modernist art as un-German.',
      },
      {
        id: 'wng_06',
        tier: 6,
        name: 'Camouflaged Reclam “Tarnschrift” Resistance Booklet',
        date: '1935',
        image: 'images/reclam_tarnschrift_1935.jpg',
        archive: 'Reclam-Museum Leipzig',
        placard:
          'Side by side with an ordinary orange Reclams Universal-Bibliothek pamphlet, this near-identical underground “Tarnschrift” (camouflage booklet) disguised banned anti-Nazi essays behind an innocent-looking front cover. Secret printers distributed thousands of disguised booklets across Germany at huge personal risk to evade Gestapo censorship.',
        whyItMatters:
          'Provides tangible evidence of quiet, organised political opposition surviving under the 1930s police state.',
      },
    ],
  },

  eee: {
    unitId: 'eee',
    title: 'Early Elizabethan England',
    era: '1558–1588',
    keyStage: 'GCSE',
    exhibits: [
      {
        id: 'eee_01',
        tier: 1,
        name: 'Elizabethan Book of Common Prayer Title Page',
        date: '1562 (1559 Settlement Edition)',
        image: 'images/book_of_common_prayer_1559_authentic.png',
        archive: 'British Library, London',
        placard:
          'Printed in London by royal printers Richard Jugge and John Cawood under the 1559 Act of Uniformity, this woodcut-framed title page opened the single English service book required in every parish church. Its carefully blended communion wording aimed to keep moderate Protestants and conservative parishioners worshipping under one roof.',
        whyItMatters:
          'Embodies Elizabeth I’s “Middle Way” (via media) religious settlement and how print enforced parish uniformity across England.',
      },
      {
        id: 'eee_02',
        tier: 2,
        name: 'Intercepted Babington Plot Cipher & Key Sheet',
        date: 'September 1586',
        image: 'images/babington_cipher_postscript.jpg',
        archive: 'The National Archives, Kew',
        placard:
          'This spycraft sheet pairs lines of coded symbols with the substitution alphabet, dummy “null” signs, and code words smuggled in beer barrels to Chartley Hall. Signed at the foot by Anthony Babington on 1 September 1586, the decoded letters gave Sir Francis Walsingham the proof he needed to convict Mary, Queen of Scots.',
        whyItMatters:
          'Shows how Walsingham’s codebreaker Thomas Phelippes turned intelligence and cryptography into the decisive weapon against Catholic plots.',
      },
      {
        id: 'eee_03',
        tier: 3,
        name: 'The Woburn Abbey “Armada Portrait” of Elizabeth I',
        date: 'c. 1588',
        image: 'images/eee/iconic/elizabeth_i_armada_portrait_woburn_hires.jpg',
        archive: 'Woburn Abbey Collection / Royal Museums Greenwich',
        placard:
          'Painted to celebrate the defeat of Philip II’s 1588 invasion fleet, this royal portrait frames Elizabeth between sunlit English fireships on the left and Spanish galleons wrecked on stormy rocks on the right. Her right hand rests firmly over the Americas on a terrestrial globe beside an imperial crown.',
        whyItMatters:
          'Reveals how royal portraiture broadcast naval victory, Protestant legitimacy, and England’s growing oceanic ambitions.',
      },
      {
        id: 'eee_04',
        tier: 4,
        name: 'Tudor Wooden Hornbook Primer',
        date: 'Late 16th century',
        image: 'images/tudor_wooden_hornbook_alphabet.jpg',
        archive: 'The National Archives, Kew / Historic Collection',
        placard:
          'Carved like a small wooden paddle, this school primer protected a printed sheet of the alphabet, simple vowel-consonant syllables (“ab eb ib ob ub”), and the Lord’s Prayer beneath a thin translucent pane of cow horn tacked down with brass strips. Petty-school pupils carried hornbooks on their belts to learn basic reading.',
        whyItMatters:
          'Illustrates the expansion of Elizabethan literacy and how early schooling combined basic reading with Protestant religious instruction.',
      },
      {
        id: 'eee_05',
        tier: 5,
        name: 'John White’s Watercolour Map of Virginia (“La Virginea Pars”)',
        date: '1585',
        image: 'images/john_white_roanoke_map_1585_authentic.jpg',
        archive: 'British Museum, London',
        placard:
          'Painted on site by artist-colonist John White during Sir Walter Raleigh’s 1585 expedition, this detailed watercolour chart maps the Outer Banks and Roanoke Island alongside Sir Walter Raleigh’s coat of arms, a compass rose, and English ships flying the St George’s Cross.',
        whyItMatters:
          'Documents England’s first organised attempt to plant an Atlantic colony in Virginia and the logistical challenges facing Roanoke.',
      },
      {
        id: 'eee_06',
        tier: 6,
        name: 'Cast Brass Mariner’s Astrolabe',
        date: '1603 (Elizabethan Design)',
        image: 'images/mariners_astrolabe_1603.jpg',
        archive: 'The National Archives / Maritime Museum Collection',
        placard:
          'Cast in heavy open-wheel brass so Atlantic winds passed cleanly through its frame, this navigational instrument carries a rotating alidade with sighting vanes and an engraved degree scale stamped 1603 at the base. Tudor captains suspended it vertically to measure the midday sun or Pole Star and calculate their latitude at sea.',
        whyItMatters:
          'Explains the practical navigational technology that enabled Francis Drake’s circumnavigation and Elizabethan oceanic voyages.',
      },
    ],
  },

  cme_new: {
    unitId: 'cme_new',
    title: 'Conflict in the Middle East',
    era: '1945–1995',
    keyStage: 'GCSE',
    exhibits: [
      {
        id: 'cme_01',
        tier: 1,
        name: 'The Sykes–Picot Partition Map',
        date: '8 May 1916',
        image: 'images/cme_sykes_picot_1916_map.jpg',
        archive: 'The National Archives, Kew',
        placard:
          'Drawn onto a Royal Geographical Society map of Ottoman Syria and Mesopotamia and signed in the bottom right corner by François Georges-Picot and Sir Mark Sykes, this secret wartime agreement divided the region into French (Zone A, blue), British (Zone B, red/pink), and an international Palestine zone (yellow).',
        whyItMatters:
          'Shows how conflicting First World War imperial pledges shaped the long-term territorial disputes inherited by the British Mandate.',
      },
      {
        id: 'cme_02',
        tier: 2,
        name: 'The Balfour Declaration Original Letter',
        date: '2 November 1917',
        image: 'images/cme_balfour_declaration_1917.jpg',
        archive: 'British Library, London',
        placard:
          'Typed on Foreign Office notepaper and signed by Arthur James Balfour to Lord Walter Rothschild, this short 1917 letter stated that the British government viewed with favour “the establishment in Palestine of a national home for the Jewish people”, while adding that nothing should prejudice the civil and religious rights of existing non-Jewish communities.',
        whyItMatters:
          'Captures the foundational diplomatic text—and built-in dual promise—that framed Zionist hopes and Palestinian Arab opposition throughout the Mandate.',
      },
      {
        id: 'cme_03',
        tier: 3,
        name: 'UNRWA Archival Record of Displaced Families at Khan Yunis',
        date: '1948–1949',
        image: 'images/nakba_unrwa_khan_younis_1948.jpg',
        archive: 'United Nations Relief and Works Agency (UNRWA) Archives',
        placard:
          'Photographed in the open sand dunes of Khan Yunis in southern Gaza, this UNRWA archival record shows a Palestinian mother and young child standing beside a canvas emergency tent following the 1948–49 war. Over 700,000 Palestinians were displaced during al-Nakba, creating refugee camps that remained at the heart of every later peace negotiation.',
        whyItMatters:
          'Grounds the human dimension of the 1948 refugee crisis alongside statehood and diplomacy, central to every later peace initiative.',
      },
      {
        id: 'cme_04',
        tier: 4,
        name: 'UN Security Council Resolution 242 (Bilingual Record)',
        date: '22 November 1967',
        image: 'images/un_resolution_242_document_1967.jpg',
        archive: 'United Nations Dag Hammarskjöld Library, New York',
        placard:
          'Printed in side-by-side English and French columns after the Six-Day War, Resolution 242 established the “land for peace” principle—linking Israeli withdrawal with secure, recognised boundaries and a just refugee settlement. Its deliberate wording gap between English (“from territories occupied”) and French (“des territoires occupés”) sparked decades of diplomatic dispute.',
        whyItMatters:
          'Remains the key international legal blueprint cited across Camp David, Oslo, and post-1967 Middle East diplomacy.',
      },
      {
        id: 'cme_05',
        tier: 5,
        name: 'Egypt–Israel Peace Treaty Sinai Withdrawal Map',
        date: 'March 1979',
        image: 'images/cme_sinai_withdrawal_zones_cia_1979.jpg',
        archive: 'U.S. National Archives (NARA) / Perry-Castañeda Library',
        placard:
          'Issued in March 1979 as Map 1 of the Egypt–Israel Peace Treaty following the Camp David Accords, this official boundary chart divides the Sinai Peninsula into phased security and limited-force Zones A, B, C, and D with designated UN peacekeeping strips along the Gulf of Aqaba and international border.',
        whyItMatters:
          'Documents the first historic peace treaty between Israel and an Arab state, trading full return of Sinai for diplomatic recognition.',
      },
      {
        id: 'cme_06',
        tier: 6,
        name: 'Oslo Accords White House Lawn Signing Ceremony',
        date: '13 September 1993',
        image: 'images/cme_oslo_handshake_1993.jpg',
        archive: 'William J. Clinton Presidential Library, Little Rock',
        placard:
          'Captured on the South Lawn of the White House after months of secret Norwegian-brokered talks, this official photograph shows Israeli Prime Minister Yitzhak Rabin and PLO Chairman Yasser Arafat shaking hands alongside US President Bill Clinton upon signing the Declaration of Principles (Oslo I).',
        whyItMatters:
          'Marks the first mutual recognition between Israel and the PLO and the creation of the Palestinian Authority, while leaving final-status issues unresolved.',
      },
    ],
  },

  water_and_sanitation: {
    unitId: 'water_and_sanitation',
    title: 'Water & Sanitation Through Time',
    era: 'c. 43–Present',
    keyStage: 'KS3',
    exhibits: [
      {
        id: 'was_01',
        tier: 1,
        name: 'Roman Lead Water Pipe (Fistula) at Aquae Sulis',
        date: '1st–2nd century AD',
        image: 'images/roman_lead_water_pipe_bath.jpg',
        archive: 'Roman Baths Museum, Bath / Historic England',
        placard:
          'Laid inside carved stone floor channels at the Roman thermal baths of Aquae Sulis (Bath), this folded and soldered sheet-lead pipe (fistula) carried hot mineral spring water smoothly across the bath complex. Roman hydraulic engineers built gravity-fed conduits and drains across Britain to supply towns and forts.',
        whyItMatters:
          'Shows the scale and durability of Roman public health engineering centuries before comparable urban water mains returned to Britain.',
      },
      {
        id: 'was_02',
        tier: 2,
        name: 'Roman Bronze Strigils and Oil Vessel',
        date: '1st–3rd century AD',
        image: 'images/roman_strigils.jpg',
        archive: 'British Museum, London',
        placard:
          'Threaded onto a twisted bronze carrying ring beside a lidded cylindrical oil vessel, these curved bronze scrapers (strigils) were everyday tools at Roman bathhouses. Instead of soap, bathers rubbed olive oil over their skin after exercise and scraped away sweat and dust before plunging into heated pools.',
        whyItMatters:
          'Illustrates how personal cleanliness was woven into daily civic and social life across Roman Britain.',
      },
      {
        id: 'was_03',
        tier: 3,
        name: 'Canterbury Cathedral Priory Waterworks Plan',
        date: 'c. 1165',
        image: 'images/canterbury_waterworks_plan_1165.jpg',
        archive: 'Trinity College Library, Cambridge (Eadwine Psalter)',
        placard:
          'Drawn across a double parchment spread in the Eadwine Psalter, this colour-coded diagram maps Prior Wibert’s piped water system at Christ Church Priory, Canterbury. Red and green conduits carry spring water through settling tanks to the wash-house, infirmary, fishpond, and monastic latrine block (necessarium).',
        whyItMatters:
          'Proves why medieval monasteries enjoyed far higher hygiene standards than overcrowded medieval towns.',
      },
      {
        id: 'was_04',
        tier: 4,
        name: 'Excavated Hollowed-Out Elm Water Main Pipe',
        date: '17th–18th century',
        image: 'images/ks3_was/was_l3_b2_wooden_water_pipe_trunk.jpg',
        archive: 'Historic Archaeology Collection (Accession eth 36405)',
        placard:
          'Before cast-iron mains became affordable in the nineteenth century, early modern water companies bored straight through whole elm tree trunks and tapered one end to slot tightly into the next. Buried under cobbled streets, wooden mains leaked heavily and often sat metres away from overflowing cesspits.',
        whyItMatters:
          'Explains both the ingenuity and the severe limits of early modern urban water supply during rapid city growth.',
      },
      {
        id: 'was_05',
        tier: 5,
        name: 'Dr John Snow’s Broad Street Cholera Spot Map',
        date: '1854',
        image: 'images/ks3_was/was_l5_s0_snow_cholera_spot_map_1854.jpg',
        archive: 'Wellcome Collection, London',
        placard:
          'Compiled street by street in Soho during the deadly 1854 outbreak, John Snow’s map stacked black bars at each doorway where a resident died of cholera. The dense cluster centred squarely on the Broad Street water pump—while nearby brewery workers drinking beer escaped—shattering the miasma theory of bad air.',
        whyItMatters:
          'Marks the birth of modern epidemiology, proving through mapped evidence that cholera spread through contaminated water.',
      },
      {
        id: 'was_06',
        tier: 6,
        name: 'Louis Pasteur’s Original Glass Swan-Neck Flask',
        date: '1861',
        image: 'images/pasteur_actual_flask.jpg',
        archive: 'Institut Pasteur Museum / Wellcome Collection',
        placard:
          'Blown with a long, S-curved glass neck, Pasteur’s famous laboratory flask allowed fresh air to reach sterilised nutrient broth while trapping airborne dust and microbes in the lower bend. Because the broth stayed completely clear until tilted into the bend, Pasteur disproved spontaneous generation and established Germ Theory.',
        whyItMatters:
          'Provided the scientific explanation for why clean water, sewers, and the 1875 Public Health Act conquered epidemic disease.',
      },
    ],
  },

  first_british_empire: {
    unitId: 'first_british_empire',
    title: 'The First British Empire',
    era: '1600–1838',
    keyStage: 'KS3',
    curatorDebate: {
      title: 'Settle the Historian’s Debate: Who Really Built—and Broke—the First British Empire?',
      prompt:
        'Using the six physical objects across this unit rather than official charters alone, pair one object that supports each claim below—then write your own Curator’s Plaque.',
      claimA: {
        label: 'Claim A · Crown, Parliament & Company Power',
        text: 'The First British Empire was driven mainly from the top down—by royal charters, trading monopolies, tax laws, and Westminster statutes.',
      },
      claimB: {
        label: 'Claim B · Everyday Consumers, Workers & Resistance',
        text: 'Ordinary people shaped and broke the empire from below—through boycotts, household shopping choices, colonial defiance, and enslaved resistance.',
      },
      synthesis:
        'Charters and parliamentary laws built the framework of empire, yet everyday objects tell a wider story. Crown-stamped gold guineas and Company cottons depended on millions of buyers, while American “Stamp Act Repeal’d” teapots, Continental chain-link banknotes, and cobalt-blue abolitionist sugar bowls show how boycotts, wartime resistance, and kitchen-table protest reshaped the Atlantic world.',
    },
    exhibits: [
      {
        id: 'fbe_01',
        tier: 1,
        lessonIndex: 0,
        name: 'Indian Painted Cotton Palampore (Tree of Life Chintz)',
        date: '18th century',
        lessonLink: 'Enquiry 1 · Bengal & East India Company',
        accreditationCue: 'Complete Enquiry 1 Quick Check (60%+) or Gap Fill',
        image: 'images/first_british_empire/museum_01_indian_palampore_chintz_met.jpg',
        archive: 'Metropolitan Museum of Art, New York (Accession 17.98)',
        mysteryClues: [
          { label: 'Material', value: 'Hand-painted & resist-dyed Indian cotton' },
          { label: 'Design', value: 'Flowering crimson & indigo Tree of Life with corner vases' },
          { label: 'Rule', value: 'British Calico Acts tried to ban imports in 1700 & 1721' },
        ],
        mysteryPrompt:
          'English weavers hated patterned Indian cotton cloths like this so much that Parliament passed laws banning British shoppers from wearing them. What made Indian chintz so desirable—and so threatening to Britain?',
        hypotheses: [
          {
            id: 'a',
            text: 'Woven as cheap woollen blankets to keep sailors warm at sea',
            isMatch: false,
            note: 'Look closely at the crisp crimson blossoms and indigo leaves—this is fine, feather-light Indian cotton, not rough sea wool.',
          },
          {
            id: 'b',
            text: 'Colourfast hand-painted cotton that outshone heavy British wool and drove East India trade',
            isMatch: true,
            note: 'Spot on — Indian weavers mastered vivid natural dyes that stayed bright after washing, sparking huge British demand and East India Company fortunes.',
          },
          {
            id: 'c',
            text: 'A royal treaty flag signed by Mughal emperors in Delhi',
            isMatch: false,
            note: 'It uses luxury Coromandel Coast textile art rather than official state script—hanging in prosperous homes across Europe and India.',
          },
        ],
        placard:
          'Hand-painted and resist-dyed by Coromandel Coast artisans in crimson, indigo, and cream, large cotton palampores like this hung in wealthy parlours and bedrooms across Europe. Because Indian weavers produced washable, vivid textiles that British mills could not yet copy, East India Company ships sailed straight into Bengal and coastal trading ports to feed global demand.',
        revealHeading: 'What Company Battle Treaties Miss',
        revealsWhatChroniclesMiss:
          'Before Clive ever fought at Plassey, Indian textile craftsmen led the world in cotton dyeing—and Britain seized Bengal’s trade partly to dominate and undercut superior Asian cloth.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A luxury hanging preserved in a museum rarely records the names, wages, or working conditions of the Indian weavers and dyers whose skill created it.',
        whyItMatters:
          'Shows that skilled Asian textile craftsmanship—not British factory supremacy—first pulled English merchants into India.',
      },
      {
        id: 'fbe_02',
        tier: 2,
        lessonIndex: 1,
        name: 'James II Gold Guinea Coin (Elephant & Castle Mark)',
        date: '1686',
        lessonLink: 'Enquiry 2 · Transatlantic Slave Trade',
        accreditationCue: 'Complete Enquiry 2 Quick Check (60%+) or Gap Fill',
        image: 'images/ks3_fbe/fbe_l2_s2_rac_elephant_castle_guinea_1686.jpg',
        archive: 'Royal Mint / Numismatic Archive (1686)',
        mysteryClues: [
          { label: 'Metal', value: 'Struck in London from 22-carat gold' },
          { label: 'Detail', value: 'Tiny elephant carrying a castle under the King’s chin' },
          { label: 'Date', value: 'Struck in 1686 under King James II' },
        ],
        mysteryPrompt:
          'Stamped right beneath the British King’s portrait sits a tiny elephant with a castle on its back. Why did the Royal Mint put a trading company’s African emblem onto an everyday British gold coin?',
        hypotheses: [
          {
            id: 'a',
            text: 'A souvenir coin struck only for zoo visitors in London',
            isMatch: false,
            note: 'This was full legal tender worth 21 shillings, circulating in shops, banks, and pockets across Britain.',
          },
          {
            id: 'b',
            text: 'Minted from West African gold shipped by the Royal African Company, which held a royal slave-trade monopoly',
            isMatch: true,
            note: 'Spot on — James II chaired the Royal African Company himself, so coins struck from its gold carried the company’s elephant-and-castle badge (and even gave us the word “guinea”).',
          },
          {
            id: 'c',
            text: 'French pirate treasure captured off the coast of Jamaica',
            isMatch: false,
            note: 'The Latin inscription names King James II, and the Tower of London Royal Mint struck it legally for Crown merchants.',
          },
        ],
        placard:
          'Struck at the Tower of London in 1686, this gold coin pairs King James II’s Latin title (“IACOBVS II DEI GRATIA”) with a miniature elephant-and-castle stamp beneath his bust. That emblem belonged to the Royal African Company, which mined West African gold and trafficked tens of thousands of captive Africans under royal protection—giving the British “guinea” coin its very name.',
        revealHeading: 'What Courtroom Law Books Miss',
        revealsWhatChroniclesMiss:
          'British slavery was no distant private scandal—its wealth flowed straight through the monarchy, the Royal Mint, and everyday gold coins spent on London streets.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A gold coin stamped with royal coats of arms erases the violence of the forts along the Gold Coast and the lives of captives sold alongside bullion.',
        whyItMatters:
          'Demonstrates how royal institutions and ordinary British money were directly built upon the transatlantic trade.',
      },
      {
        id: 'fbe_03',
        tier: 3,
        lessonIndex: 2,
        name: 'Georgian Silver Scissor Sugar Tongs',
        date: 'Mid-18th century',
        lessonLink: 'Enquiry 3 · Plantations & Resistance',
        accreditationCue: 'Complete Enquiry 3 Quick Check (60%+) or Gap Fill',
        image: 'images/first_british_empire/museum_03_georgian_sugar_tongs_lacma.jpg',
        archive: 'Los Angeles County Museum of Art (LACMA M.62.46.13)',
        mysteryClues: [
          { label: 'Metal', value: 'Hallmarked English sterling silver' },
          { label: 'Design', value: 'Scissor rings leading to fluted shell-shaped nippers' },
          { label: 'Setting', value: 'Used beside teacups in 1750s British drawing rooms' },
        ],
        mysteryPrompt:
          'Eighteenth-century British shops did not sell loose granulated sugar in paper bags—sugar came in rock-hard cones called loaves. Why did gentle silver table tongs like these depend on deadly armed repression in Jamaica?',
        hypotheses: [
          {
            id: 'a',
            text: 'Surgical forceps packed inside British army medicine chests',
            isMatch: false,
            note: 'Notice the decorative shell bowls at the tip—these were polished table tools, not battlefield instruments.',
          },
          {
            id: 'b',
            text: 'Dining-table tongs built to grip sugar lumps cut from Caribbean estates powered by enslaved labour',
            isMatch: true,
            note: 'Spot on — Britain’s boom in sweet tea filled drawing rooms with silver sugar tongs while planters in Jamaica forced enslaved gangs—and battled Maroon fighters—to feed that appetite.',
          },
          {
            id: 'c',
            text: 'Spinning scissors used in Yorkshire woollen cottages',
            isMatch: false,
            note: 'The fluted shell tips clamp and lift lumps rather than slicing thread—made specifically for Georgian tea tables.',
          },
        ],
        placard:
          'Fashioned from sterling silver in mid-eighteenth-century England with twin ring handles and shell-shaped jaws, scissor tongs like these sat neatly beside porcelain teacups. As British sugar consumption soared fivefold, refined loaves from Jamaican estates turned an elite spice into a daily British habit—directly financing harsh slave codes against plantation workers and Queen Nanny’s Maroons.',
        revealHeading: 'What Plantation Ledgers Miss',
        revealsWhatChroniclesMiss:
          'Polite tea-table manners in Britain were inseparable from forced sugar labour in the Caribbean: every silver nip of sugar in a British parlour came from contested Jamaican cane fields.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Gleaming Georgian silver reflects polite British consumers’ tastes—it leaves zero physical trace of cane-hole digging, boiling-house burns, or Maroon treaties in the Blue Mountains.',
        whyItMatters:
          'Connects everyday British domestic habits straight to the violence and resistance of eighteenth-century Jamaican sugar estates.',
      },
      {
        id: 'fbe_04',
        tier: 4,
        lessonIndex: 3,
        name: 'Colonial Boycott Creamware Teapot (“Stamp Act Repeal’d”)',
        date: 'c. 1766',
        lessonLink: 'Enquiry 4 · Thirteen Colonies & Taxation',
        accreditationCue: 'Complete Enquiry 4 Quick Check (60%+) or Gap Fill',
        image: 'images/first_british_empire/stamp_act_repeal_teapot_1766.jpg',
        archive: 'Peabody Essex Museum, Salem, Massachusetts (PEM 121493)',
        mysteryClues: [
          { label: 'Material', value: 'Cream-glazed earthenware with crimson enamel' },
          { label: 'Words', value: 'Hand-painted floral wreath framing a 1766 tax victory' },
          { label: 'Maker', value: 'Potted in England, shipped across the Atlantic to sell' },
        ],
        mysteryPrompt:
          'Oddly enough, this anti-tax protest teapot was NOT made in Boston—it was potted in English factories and shipped across the ocean to sell to Americans! Why would British potters celebrate an American victory over Parliament’s tax?',
        hypotheses: [
          {
            id: 'a',
            text: 'English potters wanted to sell more goods by pleasing angry colonial boycotters once Parliament backed down',
            isMatch: true,
            note: 'Spot on — American non-importation boycotts hit British factory owners’ wallets so hard that merchants lobbied Parliament to repeal the Stamp Act—and immediately rushed “Repeal’d” teapots to port.',
          },
          {
            id: 'b',
            text: 'Sent as an official royal gift from King George III to Boston harbour',
            isMatch: false,
            note: 'King George III resented bowing to colonial rioters; this was commercial consumer ware chasing North American customers.',
          },
          {
            id: 'c',
            text: 'Used by tax collectors to brew tea inside British customs houses',
            isMatch: false,
            note: 'No British tax official would serve tea from a pot cheering the defeat of Parliament’s own tax!',
          },
        ],
        placard:
          'Potted in English creamware for the North American market and hand-painted in crimson inside a wreath, this teapot cheers Parliament’s 1766 repeal of the Stamp Act. Before a single shot was fired at Lexington, ordinary household shoppers on both sides of the Atlantic turned teapots, ribbons, and boycotts into weapons over “no taxation without representation”.',
        revealHeading: 'What Parliamentary Debates Miss',
        revealsWhatChroniclesMiss:
          'Before tea was dumped in Boston Harbour, tea-tables across America and workshops in Derbyshire fought a battle of pockets and consumer power.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A celebratory 1766 teapot shows brief hope that Britain and the colonies had made peace—it cannot explain why compromise shattered seven years later in 1773–1774.',
        whyItMatters:
          'Captures how everyday trade boycotts forced Britain into an early U-turn—yet could not heal the deeper dispute over who ruled.',
      },
      {
        id: 'fbe_05',
        tier: 5,
        lessonIndex: 4,
        name: 'Continental Currency Half-Dollar Note (“We Are One”)',
        date: '1776',
        lessonLink: 'Enquiry 5 · American Independence',
        accreditationCue: 'Complete Enquiry 5 Quick Check (60%+) or Gap Fill',
        image: 'images/first_british_empire/museum_05_continental_currency_1776.jpg',
        archive: 'Missouri History Museum, St. Louis (Resource 187435)',
        mysteryClues: [
          { label: 'Medium', value: 'Pocket-sized rag paper printed in Philadelphia (1776)' },
          { label: 'Motif', value: '13 interlocking chain links encircling “WE ARE ONE”' },
          { label: 'Printers', value: 'Hall & Sellers for the American Congress' },
        ],
        mysteryPrompt:
          'Look closely at the 13 linked rings around the sunburst reading “WE ARE ONE”. In 1776, why was persuading ordinary farmers and soldiers to accept paper slips printed by rebel leaders almost as hard as fighting Redcoats?',
        hypotheses: [
          {
            id: 'a',
            text: 'A ration ticket issued by British generals inside besieged New York',
            isMatch: false,
            note: 'Look at the thirteen colony names inked into each chain link—British army notes never celebrated “AMERICAN CONGRESS”.',
          },
          {
            id: 'b',
            text: 'Emergency rebel money with no gold backing—built to hold 13 shaky states together in war',
            isMatch: true,
            note: 'Spot on — Congress lacked King George III’s gold reserves, so Hall & Sellers printed unity slogans onto paper dollars to keep rebel armies fed until French aid arrived (though runaway inflation still made “not worth a Continental” a catchphrase).',
          },
          {
            id: 'c',
            text: 'A French naval pass handed to Admiral de Grasse in 1781',
            isMatch: false,
            note: 'Dated 1776 in English by Philadelphia printers, two full years before France officially entered the war.',
          },
        ],
        placard:
          'Printed by Hall & Sellers in Philadelphia in 1776 for “HALF A DOLLAR”, this pocket-sized Continental Currency slip binds thirteen named colony links around an “AMERICAN CONGRESS / WE ARE ONE” sunburst. Without King George III’s gold coins or British credit, rebels gambled their survival on paper unity and wartime endurance until Saratoga brought France into the war.',
        revealHeading: 'What Victory Paintings Miss',
        revealsWhatChroniclesMiss:
          'Winning independence was no effortless parade—behind famous battles lay fragile finances, soaring prices, and a desperate gamble to keep thirteen rival colonies united.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A celebratory slogan saying “WE ARE ONE” hides deep divisions: Loyalists refused rebel money, and thousands of enslaved Black Loyalists backed Britain instead to win freedom in 1783.',
        whyItMatters:
          'Reveals both the fragile home-front struggle to fund rebel survival and the gap between “all united for liberty” slogans and divided wartime loyalties.',
      },
      {
        id: 'fbe_06',
        tier: 6,
        lessonIndex: null,
        isSynthesisExhibit: true,
        name: 'Cobalt-Blue Glass Boycott Sugar Bowl (“East India Sugar Not Made by Slaves”)',
        date: 'c. 1820–1830',
        lessonLink: 'Hidden History · Kitchen-Table Abolition',
        accreditationCue: 'Settle the Curator’s Debate or finish a unit retrieval round',
        image: 'images/first_british_empire/museum_06_east_india_sugar_bowl_bm.jpg',
        archive: 'The British Museum, London (2002,0904.1)',
        mysteryClues: [
          { label: 'Material', value: 'Deep cobalt-blue blown glass (11 cm tall)' },
          { label: 'Detail', value: 'Bold gilt slogan painted across a dining-table bowl' },
          { label: 'Origin', value: 'Probably Bristol glassworks, 1820s' },
        ],
        mysteryPrompt:
          'Crafted in a famous British slave-trading port yet designed for an ordinary family dining table—how did a blue glass sugar bowl turn everyday tea-drinking into a political protest against Caribbean slavery?',
        hypotheses: [
          {
            id: 'a',
            text: 'A navy rum glass distributed by Royal Navy anti-slavery cruisers',
            isMatch: false,
            note: 'Its wide rounded profile with no stem was shaped to hold sugar lumps beside family teacups, not shipboard rum.',
          },
          {
            id: 'b',
            text: 'A consumer boycott bowl signalling the household bought Indian sugar instead of slave-grown Caribbean cane',
            isMatch: true,
            note: 'Spot on — painted in gold “EAST INDIA SUGAR / not made by / SLAVES”, bowls like this let British women and families—barred from voting or sitting in Parliament—wage a public moral boycott at every meal.',
          },
          {
            id: 'c',
            text: 'An advertisement made by Jamaican sugar planters to boost sales',
            isMatch: false,
            note: 'West Indian plantation owners fought fiercely against rival Indian sugar tariffs; this slogan directly targeted their estates.',
          },
        ],
        placard:
          'Probably blown in Bristol in the 1820s—just decades after Bristol ships dominated the Atlantic trade—this deep cobalt-blue glass bowl bears bold gold-leaf lettering: “EAST INDIA SUGAR / not made by / SLAVES”. As 300,000+ households boycotted slave-grown Caribbean sugar and Caribbean fighters like Sam Sharpe shook the estates, kitchen-table politics kept pressure squarely on Westminster until 1833–1838.',
        revealHeading: 'What Westminster Speeches Miss',
        revealsWhatChroniclesMiss:
          'Long before women could vote in Britain, abolitionist households turned sugar bowls, teapots, and daily shopping lists into engines of mass political protest.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Even Indian sugar had harsh conditions of its own—and a Bristol boycott bowl cannot tell us how enslaved workers in Jamaica forced Westminster’s hand directly through strikes and arson, nor explain the £20 million compensation paid to enslavers in 1833.',
        whyItMatters:
          'Unites Enquiries 1–7 into one object: East India Company sugar used by ordinary British families to challenge plantation slavery in the Caribbean.',
      },
    ],
  },

  industrialisation_and_empire: {
    unitId: 'industrialisation_and_empire',
    title: 'The Industrial Revolution',
    era: '1750–1872',
    keyStage: 'KS3',
    exhibits: [
      {
        id: 'ind_01',
        tier: 1,
        name: 'James Watt’s Rotative Steam Engine Diagram',
        date: '1782',
        image: 'images/ks3_ind/ind_l1_b1_watt_rotative_diagram_1782.jpg',
        archive: 'Birmingham Engineering Archive / Museums Victoria',
        placard:
          'This cross-section engineering drawing shows James Watt’s double-acting condensing steam engine fitted with a flywheel, centrifugal governor, and sun-and-planet gearing. By turning up-and-down piston strokes into smooth rotary motion, steam engines could power cotton mills, ironworks, and workshops anywhere coal could reach.',
        whyItMatters:
          'Explains how rotary steam power freed British industry from remote fast-flowing rivers and triggered rapid urban factory growth.',
      },
      {
        id: 'ind_02',
        tier: 2,
        name: 'Philip James de Loutherbourg’s “Coalbrookdale by Night”',
        date: '1801',
        image: 'images/ks3_ind/ind_l1_s0_coalbrookdale_by_night_1801.jpg',
        archive: 'Science Museum, London',
        placard:
          'Painted in Shropshire’s Severn Gorge where Abraham Darby pioneered coke-fired iron smelting, de Loutherbourg’s dramatic canvas captures towering orange furnace flames lighting the night sky above horse-drawn carts and cast-iron cylinders strewn across the roadside.',
        whyItMatters:
          'Captures contemporaries’ awe and alarm as coal and iron transformed Britain’s rural landscape into the world’s first industrial economy.',
      },
      {
        id: 'ind_03',
        tier: 3,
        name: '“Hunt and Liberty” Peterloo Commemorative Beaker',
        date: '1819',
        image: 'images/ks3_ind/ind_l4_cameo_henry_hunt_cup_1819.jpg',
        archive: 'British Museum, London',
        placard:
          'Rimmed in pink lustreware and printed with a portrait of radical speaker Henry “Orator” Hunt above the slogan “HUNT AND LIBERTY”, Staffordshire beakers like this were bought by working-class families in solidarity after cavalry charged peaceful parliamentary-reform crowds at St Peter’s Field, Manchester, in August 1819.',
        whyItMatters:
          'Reveals how ordinary men and women expressed political defiance and kept the memory of Peterloo alive in everyday homewares.',
      },
      {
        id: 'ind_04',
        tier: 4,
        name: 'Thomas Allom’s “Powerloom Weaving in a Cotton Mill”',
        date: '1835',
        image: 'images/ks3_ind/ind_l2_s0_allom_powerloom_weaving_1835.jpg',
        archive: 'British Museum / Science Museum, London',
        placard:
          'Published in Edward Baines’s 1835 History of the Cotton Manufacture, this detailed engraving looks down a vast Lancashire weaving shed filled with iron powerlooms driven by overhead leather belts and line-shafts, tended almost entirely by women and young operatives under a male overlooker.',
        whyItMatters:
          'Demonstrates how mechanised factory discipline replaced home handloom weaving and reshaped working-class family labour.',
      },
      {
        id: 'ind_05',
        tier: 5,
        name: 'Daguerreotype of the Great Chartist Meeting, Kennington Common',
        date: '10 April 1848',
        image: 'images/ks3_ind/ind_l5_s3_chartist_kennington_common_1848.jpg',
        archive: 'Royal Collection Trust, Windsor Castle',
        placard:
          'Captured on a silvered copper plate by William Edward Kilburn on 10 April 1848, this pioneering photograph—notice the mirror-reversed number “2” on the crowd banner—records tens of thousands of working-class Chartists gathering beneath factory chimneys to back the Six Points of the People’s Charter.',
        whyItMatters:
          'Preserves one of the earliest photographic records of mass British protest demanding universal male suffrage and democratic reform.',
      },
      {
        id: 'ind_06',
        tier: 6,
        name: 'Pontefract Secret Ballot Box and Wax Seal Stamp',
        date: '15 August 1872',
        image: 'images/ks3_ind/ind_l5_s4_pontefract_secret_ballot_box_1872.jpg',
        archive: 'Pontefract Museum (Wakefield Museums & Castles)',
        placard:
          'Used during the Pontefract parliamentary by-election—Britain’s very first vote under the 1872 Ballot Act—this locked wooden box still bears traces of the red wax seals stamped with a local liquorice-cake die to prove nobody had tampered with the votes inside.',
        whyItMatters:
          'Marks the decisive moment when secret voting freed working-class electors from landlord and employer intimidation at open hustings.',
      },
    ],
  },

  second_british_empire: {
    unitId: 'second_british_empire',
    title: 'The Second British Empire',
    era: '1783–1914',
    keyStage: 'KS3',
    exhibits: [
      {
        id: 'sbe_01',
        tier: 1,
        name: 'Hand-Woven Dhaka Muslin Jamdani Sari',
        date: '19th century',
        image: 'images/ks3_sbe/sbe_l2_s1_dhaka_muslin_jamdani_sari_met.jpg',
        archive: 'Metropolitan Museum of Art, New York',
        placard:
          'Woven by master Bengali artisans from sheer hand-spun cotton inlaid with intricate indigo floral and paisley patterns, Dhaka muslin was prized across Europe and Asia for centuries. Under British rule, discriminatory tariffs and cheap Lancashire mill cloth devastated Bengal’s once-dominant handloom industry.',
        whyItMatters:
          'Highlights the world-leading craftsmanship of pre-colonial India and the economic reversal known as colonial deindustrialisation.',
      },
      {
        id: 'sbe_02',
        tier: 2,
        name: 'The Crystal Palace at the Great Exhibition',
        date: '1851',
        image: 'images/great_exhibition_1851.jpg',
        archive: 'British Museum, London',
        placard:
          'This hand-coloured lithograph shows Joseph Paxton’s soaring iron-and-glass Crystal Palace in Hyde Park, where six million visitors inspected industrial machinery alongside raw materials and treasures shipped from India, Canada, Australia, and West Africa.',
        whyItMatters:
          'Captures mid-Victorian confidence in Britain as the “workshop of the world” sitting at the centre of a global trading empire.',
      },
      {
        id: 'sbe_03',
        tier: 3,
        name: 'Archival Broadside Photograph of HMS Warrior',
        date: '1860',
        image: 'images/ks3_sbe/sbe_l1_b3_hms_warrior_ironclad_1860.jpg',
        archive: 'National Museum of the Royal Navy, Portsmouth',
        placard:
          'Combining twin steam funnels with full three-masted sails and an iron-armoured hull, HMS Warrior was the most powerful warship afloat when launched in 1860. Ironclads and global coaling stations let the Royal Navy police sea lanes from Portsmouth to Suez and Singapore.',
        whyItMatters:
          'Demonstrates how industrial naval technology underpinned Britain’s global trade dominance during the nineteenth century.',
      },
      {
        id: 'sbe_04',
        tier: 4,
        name: 'Laying the Transatlantic Telegraph Cable on SS Great Eastern',
        date: '1866',
        image: 'images/great_eastern_telegraph_cable.jpg',
        archive: 'Metropolitan Museum of Art, New York',
        placard:
          'Painted on board by Robert Charles Dudley, this watercolour looks inside the vast circular hold of Brunel’s giant iron steamship SS Great Eastern as crewmen uncoil thousands of miles of guttapercha-insulated submarine telegraph cable into the Atlantic.',
        whyItMatters:
          'Shows how undersea telegraph networks—the “All-Red Line”—cut imperial communication from months by sail to minutes.',
      },
      {
        id: 'sbe_05',
        tier: 5,
        name: 'Portrait of King Cetshwayo kaMpande in London',
        date: '1882',
        image: 'images/cetshwayo_king_of_zulus.jpg',
        archive: 'National Portrait Gallery, London',
        placard:
          'Photographed by Alexander Bassano during King Cetshwayo’s diplomatic mission to London after the 1879 Anglo-Zulu War, the Zulu monarch wears both a dark diplomatic coat and his traditional royal headring (isicoco). His personal appeal to Queen Victoria forced the British government to reconsider his exile.',
        whyItMatters:
          'Foregrounds African royal diplomacy and agency in challenging imperial conquest during the Scramble for Africa.',
      },
      {
        id: 'sbe_06',
        tier: 6,
        name: 'Walter Crane’s “Imperial Federation” World Map',
        date: '24 July 1886',
        image: 'images/ks3_sbe/sbe_l1_s0_imperial_federation_map_1886.jpg',
        archive: 'Norman B. Leventhal Map Center / British Library',
        placard:
          'Published as a colour supplement to The Graphic in 1886, this famous map shades British territories across every continent in imperial pink, tracing steamship routes while framing the globe with Britannia and banners proclaiming “Freedom, Fraternity, Federation”.',
        whyItMatters:
          'Provides a classic primary artefact for interrogating Victorian imperial propaganda against the lived realities of colonised peoples.',
      },
    ],
  },

  australia: {
    unitId: 'australia',
    title: 'The History of Australia',
    era: '1770–1901',
    keyStage: 'KS3',
    exhibits: [
      {
        id: 'aus_01',
        tier: 1,
        name: 'Tupaia’s Chart of the Pacific Ocean',
        date: '1769',
        image: 'images/tupaia_map_1769.jpg',
        archive: 'British Library, London',
        placard:
          'Drawn in collaboration with Raiatean high priest and master navigator Tupaia aboard HMS Endeavour, this remarkable manuscript charts over seventy Pacific islands radiating from Raiatea and Tahiti. It bridges centuries of Indigenous Polynesian wayfinding with European cartography.',
        whyItMatters:
          'Challenges Eurocentric myths of “discovery” by showing how Cook’s voyage relied directly on Indigenous Pacific geographical knowledge.',
      },
      {
        id: 'aus_02',
        tier: 2,
        name: 'The Gweagal Bark Shield of Kamay (Botany Bay)',
        date: '1770',
        image: 'images/ks3_aus/aus_l1_b2_gweagal_bark_shield_botany_bay_1770.jpg',
        archive: 'British Museum, London (Oc1978,Q.839)',
        placard:
          'Carved from red-mangrove wood and still carrying faint traces of white pipeclay pigment and a small central hole, this shield is associated with the first April 1770 encounter at Kamay (Botany Bay), when two Gweagal warriors stood on the beach to resist the landing of Cook’s crew.',
        whyItMatters:
          'Stands as a powerful physical witness to First Nations sovereignty and resistance—and to ongoing debates over museum repatriation.',
      },
      {
        id: 'aus_03',
        tier: 3,
        name: 'Surgeon Arthur Bowes Smyth’s First Fleet Journal',
        date: 'March 1787',
        image: 'images/ks3_aus/aus_l2_s1_arthur_bowes_smyth_journal_1787.jpg',
        archive: 'Mitchell Library, State Library of New South Wales',
        placard:
          'Written in neat ink aboard the transport ship Lady Penrhyn anchored at the Mother Bank off Portsmouth, Surgeon Arthur Bowes Smyth lists all eleven vessels of the First Fleet—noting “109 female convicts & 8 children” aboard his ship bound for New South Wales.',
        whyItMatters:
          'Preserves an intimate eyewitness ledger of the convict women, children, and sailors who endured the eight-month voyage to Sydney Cove.',
      },
      {
        id: 'aus_04',
        tier: 4,
        name: 'Raffaello Carboni’s £2 Colony of Victoria Gold Licence',
        date: '17 October 1854',
        image: 'images/victoria_gold_licence_1854.jpg',
        archive: 'Public Record Office Victoria, Melbourne',
        placard:
          'Numbered 134 and signed by Commissioner G. A. Amos on 17 October 1854, this three-month £2 gold licence belonged to Italian writer and Ballarat digger Raffaello Carboni. Miners had to pay the steep fee whether they struck gold or not and produce the paper on demand during harsh police “licence hunts”.',
        whyItMatters:
          'Pinpoints the exact everyday tax and policing grievance that ignited the Ballarat miners’ protest in late 1854.',
      },
      {
        id: 'aus_05',
        tier: 5,
        name: 'The Original Eureka Flag (Flag of the Southern Cross)',
        date: 'December 1854',
        image: 'images/ks3_aus/aus_l5_b2_eureka_flag_southern_cross_1854.jpg',
        archive: 'Art Gallery of Ballarat / Eureka Centre',
        placard:
          'Stitched from dark blue wool and white cotton stars representing the Southern Cross, this conserved surviving banner flew above the Ballarat diggers’ stockade on 3 December 1854 as miners swore “to stand truly by each other, and fight to defend our rights and liberties”.',
        whyItMatters:
          'Became an enduring emblem of Australian working-class democracy, accelerating abolition of the licence fee and the vote for miners.',
      },
      {
        id: 'aus_06',
        tier: 6,
        name: 'Day of Mourning & Protest Official Resolution Flyer',
        date: '26 January 1938',
        image: 'images/aus_day_of_mourning.jpg',
        archive: 'State Library of New South Wales, Sydney',
        placard:
          'Distributed by Aborigines Progressive Association leaders Jack Patten and William Ferguson on the 150th anniversary of the First Fleet landing, this flyer summoned Indigenous delegates to the Australian Hall in Sydney to protest 150 years of dispossession and demand “full citizen status and equality within the community”.',
        whyItMatters:
          'Connects the colonial history of 1770–1901 to the organised First Nations civil rights movement challenging exclusion under Federation.',
      },
    ],
  },

  great_war: {
    unitId: 'great_war',
    title: 'Causes of the Great War',
    era: '1870–1914',
    keyStage: 'KS3',
    exhibits: [
      {
        id: 'gw1_01',
        tier: 1,
        name: 'Proclamation of the German Empire at Versailles',
        date: '18 January 1871',
        image: 'units/great_war/assets/werner_versailles_1871_highres.jpg',
        archive: 'Bismarck Museum, Friedrichsruh',
        placard:
          'Painted by Anton von Werner, this scene captures German princes and generals cheering Wilhelm I in the Hall of Mirrors at the Palace of Versailles while Chancellor Otto von Bismarck stands in white uniform at the centre. Proclaiming a unified German Empire inside defeated France’s royal palace sparked lasting Franco-German bitterness.',
        whyItMatters:
          'Establishes the 1871 shift in Europe’s balance of power that shaped forty years of rival alliances before 1914.',
      },
      {
        id: 'gw1_02',
        tier: 2,
        name: 'Albert Bettannier’s “La Tache Noire” (The Black Spot)',
        date: '1887',
        image: 'units/great_war/assets/la_tache_noire_1887.jpg',
        archive: 'Musée de la Cour d’Or, Metz Métropole',
        placard:
          'In this famous French classroom painting, a schoolmaster points his cane at Alsace-Lorraine—shaded black on the wall map—while a young pupil dressed in a miniature school-battalion uniform looks on intently. French schools taught a whole generation never to forget the provinces lost to Germany in 1871.',
        whyItMatters:
          'Illustrates how French revanchism and nationalist memory kept Franco-German hostility alive for decades.',
      },
      {
        id: 'gw1_03',
        tier: 3,
        name: 'HMS Dreadnought Engineering Profile & Deck Plan',
        date: '1906',
        image: 'units/great_war/assets/was_dreadnought_blueprint.png',
        archive: 'National Maritime Museum, Greenwich (Brassey’s Naval Annual)',
        placard:
          'This technical blueprint details the revolutionary 490-foot, 17,900-ton battleship HMS Dreadnought—armed with ten 12-inch heavy guns and driven at 21.8 knots by steam turbines. By rendering every older battleship obsolete overnight, its 1906 launch triggered a fierce Anglo-German naval arms race.',
        whyItMatters:
          'Shows how militarism and industrial shipbuilding drove Britain and Germany into expensive, escalating rivalry at sea.',
      },
      {
        id: 'gw1_04',
        tier: 4,
        name: 'Punch Cartoon: “The Boiling Point”',
        date: '2 October 1912',
        image: 'images/great_war/gw1_l4_s3_punch_boiling_point_1912.jpg',
        archive: 'Punch Magazine Archive / British Cartoon Archive',
        placard:
          'Drawn by Leonard Raven-Hill on the eve of the First Balkan War, this satirical cartoon shows the five European Great Powers sitting precariously on the lid of a steaming cauldron labelled “BALKAN TROUBLES”. Even two years before 1914, observers feared the Balkans could explode into general European war.',
        whyItMatters:
          'Captures why rival Slavic nationalism and collapsing Ottoman power turned the Balkans into the “powder keg of Europe”.',
      },
      {
        id: 'gw1_05',
        tier: 5,
        name: 'Archduke Franz Ferdinand Boarding His Motorcar in Sarajevo',
        date: '28 June 1914',
        image: 'images/great_war/gw1_l5_b0_franz_ferdinand_sarajevo_car_1914.jpg',
        archive: 'Historical Museum of Bosnia and Herzegovina (Photo: Walter Tausch)',
        placard:
          'Photographed by Walter Tausch outside Sarajevo Town Hall, Archduke Franz Ferdinand and Duchess Sophie step into their open-top Gräf & Stift motorcar after narrowly surviving an earlier morning bomb. Minutes later, a confused driver took a wrong turn onto Franz Joseph Street—stopping directly in front of Gavrilo Princip.',
        whyItMatters:
          'Preserves the exact historical moment that lit the fuse of the July Crisis and ended Europe’s long nineteenth-century peace.',
      },
      {
        id: 'gw1_06',
        tier: 6,
        name: 'Nelson Harding’s “A Threatening Situation” (Chain of Friendship)',
        date: 'July 1914',
        image: 'images/great_war/gw1_l6_b4_chain_of_friendship_1914.jpg',
        archive: 'Brooklyn Public Library (Brooklyn Daily Eagle)',
        placard:
          'Published during the July Crisis, this iconic cartoon lines up Serbia, Austria-Hungary, Russia, Germany, France, and Britain—each tapping the shoulder ahead with “If you hit him, I’ll—”. Within five weeks of Sarajevo, interlocking treaty promises and rigid mobilisation timetables dragged a whole continent into war.',
        whyItMatters:
          'Sums up how the Alliance System turned a regional Balkan assassination into a global industrial conflict.',
      },
    ],
  },

  great_war_part2: {
    unitId: 'great_war_part2',
    title: 'The Great War: Western Front & Aftermath',
    era: '1914–1919',
    keyStage: 'KS3',
    exhibits: [
      {
        id: 'gw2_01',
        tier: 1,
        name: 'Alfred Leete’s Lord Kitchener Recruitment Poster',
        date: '1914',
        image: 'images/great_war_part2/gw2_l1_b0_kitchener_wants_you_leete_1914.jpg',
        archive: 'Imperial War Museums, London',
        placard:
          'Originally drawn for the cover of London Opinion magazine, Alfred Leete’s bold illustration of Secretary of State for War Field Marshal Lord Kitchener pointing directly at the viewer urged volunteers to “Join Your Country’s Army!”. Over two million British men enlisted voluntarily before conscription began in 1916.',
        whyItMatters:
          'Demonstrates the power of wartime visual propaganda and civic duty during the mass recruitment wave of 1914–15.',
      },
      {
        id: 'gw2_02',
        tier: 2,
        name: 'British War Office Standard Fire-Trench Diagram',
        date: '1914',
        image: 'images/great_war_part2/gw2_l2_s0_war_office_fire_trench_diagram_1914.jpg',
        archive: 'British War Office Field Manual (Field Entrenchments, Fig. 29)',
        placard:
          'Printed in the War Office engineering handbook, this cross-section illustrates the textbook 6½-foot-deep fire trench with its sandbagged parapet, 4½-foot fire step, and slight rear drainage slope. In reality, Flanders clay, heavy rain, and relentless artillery fire swiftly reduced neat diagrams to waist-deep mud.',
        whyItMatters:
          'Contrasts military theory with the grim physical realities of stalemate and trench warfare on the Western Front.',
      },
      {
        id: 'gw2_03',
        tier: 3,
        name: 'Riflemen of the 39th Garhwal Rifles in France',
        date: '1915',
        image: 'images/great_war_part2/gw2_gr2_garhwal_riflemen_france_1915.jpg',
        archive: 'British Library, London (India Office Records)',
        placard:
          'Photographed kneeling beside a brick wall near the Estaires–La Bassée road in 1915, four soldiers of the 39th Garhwal Rifles wear broad-brimmed slouch hats and carry Lee-Enfield rifles. Over 1.3 million Indian soldiers and labourers served across Europe, East Africa, and the Middle East during the First World War.',
        whyItMatters:
          'Highlights the vital, global contribution of Indian, Caribbean, African, and Dominion troops often overlooked in older accounts.',
      },
      {
        id: 'gw2_04',
        tier: 4,
        name: 'Ministry of Food Child’s Ration Book (Weymouth)',
        date: '28 October 1918',
        image: 'images/gw_ration_book.jpg',
        archive: 'Dorset History Centre / Historic Home Front Archive',
        placard:
          'Stamped in purple ink by the Weymouth Rural Food Office on 28 October 1918 and filled out in cursive ink for “Gwendoline M. E. Bourne, 4 Baytree Cottages, Wyke Regis”, this cardboard booklet restricted weekly purchases of meat, butter, margarine, sugar, and tea during Germany’s U-boat blockade.',
        whyItMatters:
          'Shows how Total War reached every British kitchen table through state controls under DORA and compulsory rationing.',
      },
      {
        id: 'gw2_05',
        tier: 5,
        name: 'Next-of-Kin Bronze Memorial Plaque (“Dead Man’s Penny”)',
        date: 'c. 1919',
        image: 'images/great_war_part2/gw2_l3_b4_memorial_plaque_dead_mans_penny.jpg',
        archive: 'First World War Remembrance Collection',
        placard:
          'Cast in solid bronze and inscribed around the rim “HE DIED FOR FREEDOM AND HONOVR”, over 1.3 million individual plaques like this—named here for Robert Blakeley—were posted to bereaved families across Britain and the Empire showing Britannia holding a laurel wreath above the British lion.',
        whyItMatters:
          'Reflects the staggering human cost of the Great War and how mass bereavement transformed public remembrance.',
      },
      {
        id: 'gw2_06',
        tier: 6,
        name: 'Official HMSO Printed Cover of the Treaty of Versailles',
        date: '28 June 1919',
        image: 'images/great_war_part2/gw2_l5_b2_treaty_of_versailles_english_cover_1919.jpg',
        archive: 'The National Archives, Kew / HMSO',
        placard:
          'Published by His Majesty’s Stationery Office for 21 shillings, this bound volume set out the full 440 articles signed at Versailles on 28 June 1919—including German territorial losses, military limits, reparations, the League of Nations Covenant, and Article 231 war guilt.',
        whyItMatters:
          'Bridges the end of the First World War directly to the political and economic tensions of interwar Europe.',
      },
    ],
  },

  ks2_ww2: {
    unitId: 'ks2_ww2',
    title: 'World War II & The Home Front',
    era: '1939–1945',
    keyStage: 'KS2',
    exhibits: [
      {
        id: 'ks2ww2_01',
        tier: 1,
        name: 'British Civilian Gas Mask and Filter Tin',
        date: '1939',
        image: 'units/ks2_ww2/assets/gas_mask_box_1939.jpg',
        archive: 'UK Wartime Civil Defence Collection',
        placard:
          'In 1939, the British government gave every child and adult a rubber gas mask with a clear plastic window and a green metal filter tin. Children carried theirs everywhere in a small cardboard box on a string and practised putting them on in school playground drills.',
        whyItMatters:
          'Shows how families and schools prepared to keep everyone safe on the British Home Front at the start of the war.',
      },
      {
        id: 'ks2ww2_02',
        tier: 2,
        name: 'Helga Beck’s UK Kindertransport Identity Card',
        date: '1939',
        image: 'images/upgraded/ks2-ww2/l05_src1_kindertransport_uk_id_permit_1939.jpg',
        archive: 'Kindertransport Archival Collection (Document No. 5218)',
        placard:
          'Stamped by the British Foreign Office and marked “THIS DOCUMENT REQUIRES NO VISA”, this travel card allowed nine-year-old Helga Beck from Vienna to travel safely to Britain on a Kindertransport rescue train. Nearly 10,000 refugee children escaped danger thanks to volunteers and British foster families.',
        whyItMatters:
          'Tells the real human story of courage, kindness, and rescue during the Kindertransport of 1938–39.',
      },
      {
        id: 'ks2ww2_03',
        tier: 3,
        name: 'Indoor Steel Morrison Table Shelter Drawing',
        date: '1941',
        image: 'units/ks2_ww2/assets/morrison_shelter_indoor_1941.jpg',
        archive: 'Imperial War Museums, London',
        placard:
          'Designed for families who did not have a garden for an Anderson shelter, the steel-topped Morrison shelter doubled as a kitchen table by day and a sturdy wire-meshed sleeping cage by night. In this Ministry of Information drawing, a father lifts the side mesh so his son can climb safely onto the mattress inside.',
        whyItMatters:
          'Shows clever wartime engineering that protected families indoors during the night air raids of the Blitz.',
      },
      {
        id: 'ks2ww2_04',
        tier: 4,
        name: 'Wartime “Dig for Victory” Gardening Poster',
        date: 'c. 1942',
        image: 'units/ks2_ww2/assets/dig_for_victory_poster.jpg',
        archive: 'The National Archives, Kew / Imperial War Museums',
        placard:
          'Adapted from Mary Tunbridge’s prize-winning artwork, this bright poster shows a young gardener marching out with a hoe and spade. Because enemy submarines threatened food ships crossing the Atlantic, families turned back gardens, school fields, and town parks into vegetable allotments.',
        whyItMatters:
          'Explains how growing potatoes, carrots, and cabbages at home helped feed Britain alongside food rationing.',
      },
      {
        id: 'ks2ww2_05',
        tier: 5,
        name: 'Women’s Land Army Tractor Driver Photograph',
        date: 'c. 1943',
        image: 'units/ks2_ww2/assets/land_girl_tractor_ww2.jpg',
        archive: 'Imperial War Museums, London',
        placard:
          'Taken in original wartime colour, this photograph shows a “Land Girl” of the Women’s Land Army in her green wool jumper and beret perched on a farm tractor. With millions of men serving overseas, over 80,000 women worked on British farms ploughing fields, driving tractors, and bringing in the harvest.',
        whyItMatters:
          'Celebrates how women stepped into vital farming, factory, and flying jobs that kept Britain running throughout the war.',
      },
      {
        id: 'ks2ww2_06',
        tier: 6,
        name: 'Turing–Welchman Bombe Codebreaking Machine',
        date: '1940–1945',
        image: 'images/upgraded/ks2-ww2/l09_src1_bombe_bletchley_park_hires.jpg',
        archive: 'Bletchley Park Museum, Buckinghamshire',
        placard:
          'Built to the designs of mathematicians Alan Turing and Gordon Welchman and operated day and night by Women’s Royal Naval Service (WRNS) teams at Bletchley Park, this giant wall of spinning colour-coded drums tested thousands of secret Enigma cipher settings every hour.',
        whyItMatters:
          'Reveals how teamwork, maths, and secret codebreaking at Bletchley Park saved countless lives and helped shorten the war.',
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

export function getLessonMuseumExhibit(unitId, lessonIndex) {
  const col = getUnitRelicCollection(unitId);
  if (!col || !Array.isArray(col.exhibits)) return null;
  const idx = Number(lessonIndex);
  if (!Number.isInteger(idx) || idx < 0) return null;
  const match = col.exhibits.find(
    (ex) =>
      typeof ex.lessonIndex === 'number' &&
      ex.lessonIndex === idx &&
      Array.isArray(ex.mysteryClues) &&
      ex.mysteryClues.length > 0,
  );
  if (!match) return null;
  return {
    ...match,
    unitId: col.unitId,
    unitTitle: col.title,
    era: col.era,
    keyStage: col.keyStage,
  };
}
